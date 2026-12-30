"""Release provenance and IPA validation using synthetic native packaging fixtures."""
import base64
import hashlib
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch
import warnings
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, ROOT/file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


release = load('nous_ios_release', 'ios-safari/release.py')
fixtures = load('nous_ios_fixtures', 'tests/ios-safari-package.py')


class ArtifactTests(unittest.TestCase):
    def setUp(self):
        fixtures.PackagingTests.setUp(self)
        self.ipa = self.base/'Nous.ipa'
        self.report = release.package.package(self.app, self.ipa)

    def tearDown(self):
        fixtures.PackagingTests.tearDown(self)

    def update_digest(self):
        self.report.update(ipaBytes=self.ipa.stat().st_size, ipaSHA256=hashlib.sha256(self.ipa.read_bytes()).hexdigest())
        (self.base/'Nous-build.json').write_text(json.dumps(self.report))
        (self.base/'Nous.ipa.sha256').write_text(self.report['ipaSHA256']+'  Nous.ipa\n')

    def test_valid_ipa_is_not_modified(self):
        before = self.ipa.read_bytes()
        self.assertEqual(release.validate_artifact(self.base, 'v2.6.6'), self.report)
        self.assertEqual(before, self.ipa.read_bytes())

    def test_checksum_failure(self):
        (self.base/'Nous.ipa.sha256').write_text('0'*64+'  Nous.ipa\n')
        with self.assertRaisesRegex(ValueError, 'checksum'):
            release.validate_artifact(self.base, 'v2.6.6')

    def test_metadata_failure(self):
        self.report['ipaBytes'] += 1
        (self.base/'Nous-build.json').write_text(json.dumps(self.report))
        with self.assertRaisesRegex(ValueError, 'metadata'):
            release.validate_artifact(self.base, 'v2.6.6')

    def test_version_mismatch(self):
        with self.assertRaisesRegex(ValueError, 'version differ'):
            release.validate_artifact(self.base, 'v0.0.0')

    def test_unsafe_archive(self):
        with zipfile.ZipFile(self.ipa, 'a') as z:
            z.writestr('../escape', 'unsafe')
        self.update_digest()
        with self.assertRaisesRegex(ValueError, 'unsafe archive'):
            release.validate_artifact(self.base, 'v2.6.6')

    def test_signed_archive(self):
        with zipfile.ZipFile(self.ipa, 'a') as z:
            z.writestr('Payload/Nous.app/embedded.mobileprovision', 'fixture')
        self.update_digest()
        with self.assertRaisesRegex(ValueError, 'unsigned'):
            release.validate_artifact(self.base, 'v2.6.6')

    def test_duplicate_archive_entry(self):
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', UserWarning)
            with zipfile.ZipFile(self.ipa, 'a') as z:
                z.writestr('Payload/Nous.app/Nous', b'duplicate')
        self.update_digest()
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            release.validate_artifact(self.base, 'v2.6.6')

    def test_native_report_mismatch(self):
        self.report['extensionBundleIdentifier'] = 'com.unrelated.extension'
        (self.base/'Nous-build.json').write_text(json.dumps(self.report))
        with self.assertRaisesRegex(ValueError, 'Native bundle'):
            release.validate_artifact(self.base, 'v2.6.6')


class OriginTests(unittest.TestCase):
    def setUp(self):
        self.run = {'path':'.github/workflows/ios-safari.yml', 'head_sha':'a'*40, 'head_branch':'main', 'event':'push', 'status':'completed', 'conclusion':'success'}
        self.run['head_repository'] = {'full_name':'JellyFangThunderBucket/Nous'}
        self.job = {'name':'Build unsigned Nous.ipa', 'status':'completed', 'conclusion':'success', 'started_at':'2026-12-29T10:00:00Z', 'completed_at':'2026-12-29T10:02:00Z'}
        self.artifact = {'name':'Nous-unsigned-iOS', 'expired':False, 'created_at':'2026-12-29T10:01:50Z', 'workflow_run':{'id':1234, 'head_sha':'a'*40}}
        self.ref = {'type':'commit', 'sha':'a'*40}
        self.source = 'b'*64
        self.comparison = 'identical'
        self.report = {'sourceSHA256':self.source}
        self.mock = patch.object(release, 'api', side_effect=self.api)
        self.mock.start()
        self.addCleanup(self.mock.stop)

    def api(self, repository, path):
        if '/jobs?' in path:
            return {'jobs':[self.job]}
        if '/artifacts?' in path:
            return {'artifacts':[self.artifact]}
        if path.startswith('actions/runs/'):
            return self.run
        if path.startswith('git/ref/tags/'):
            return {'object':self.ref}
        if path.startswith('git/tags/'):
            return {'object':{'type':'commit', 'sha':'a'*40}}
        if path.startswith('compare/'):
            return {'status':self.comparison}
        if path.startswith('contents/'):
            return {'content':base64.b64encode(json.dumps({'sha256':self.source}).encode()).decode()}
        self.fail(path)

    def validate(self, **kwargs):
        return release.validate_origin('JellyFangThunderBucket/Nous', '1234', 'v2.6.2', self.report, **kwargs)

    def test_successful_main_build(self):
        self.assertEqual(self.validate(), 'a'*40)

    def test_annotated_tag(self):
        self.ref = {'type':'tag', 'sha':'c'*40}
        self.assertEqual(self.validate(), 'a'*40)

    def test_feature_branch_is_rejected(self):
        self.run['head_branch'] = 'codex/feature'
        with self.assertRaisesRegex(ValueError, 'main-branch'):
            self.validate()

    def test_other_platform_failure_does_not_block_verified_ios(self):
        self.run['conclusion'] = 'failure'
        self.assertEqual(self.validate(), 'a'*40)

    def test_failed_ios_job_is_rejected(self):
        self.job['conclusion'] = 'failure'
        with self.assertRaisesRegex(ValueError, 'successful ios'):
            self.validate()

    def test_stale_artifact_from_previous_attempt_is_rejected(self):
        self.artifact['created_at'] = '2026-12-28T10:01:00Z'
        with self.assertRaisesRegex(ValueError, 'successful platform job'):
            self.validate()

    def test_expired_or_wrong_run_artifact_is_rejected(self):
        self.artifact['expired'] = True
        with self.assertRaisesRegex(ValueError, 'unexpired'):
            self.validate()
        self.artifact['expired'] = False
        self.artifact['workflow_run']['id'] = 999
        with self.assertRaisesRegex(ValueError, 'another build run'):
            self.validate()

    def test_completed_failed_tag_run_can_reuse_its_verified_ios(self):
        self.run.update(head_branch='v2.6.2', conclusion='failure')
        self.assertEqual(self.validate(), 'a'*40)

    def test_fork_or_pull_request_is_rejected(self):
        self.run['head_repository']['full_name'] = 'elsewhere/Nous'
        with self.assertRaisesRegex(ValueError, 'fork'):
            self.validate()
        self.run['head_repository']['full_name'] = 'JellyFangThunderBucket/Nous'
        self.run['event'] = 'pull_request'
        with self.assertRaisesRegex(ValueError, 'pull request'):
            self.validate()

    def test_unrelated_workflow_is_rejected(self):
        self.run['path'] = '.github/workflows/unrelated.yml'
        with self.assertRaisesRegex(ValueError, 'workflow'):
            self.validate()

    def test_tag_commit_mismatch(self):
        self.ref['sha'] = 'c'*40
        with self.assertRaisesRegex(ValueError, 'exact compiled commit'):
            self.validate()

    def test_tag_outside_main_history(self):
        self.comparison = 'diverged'
        with self.assertRaisesRegex(ValueError, 'main history'):
            self.validate()

    def test_source_hash_mismatch(self):
        self.source = 'd'*64
        with self.assertRaisesRegex(ValueError, 'engine hash'):
            self.validate()

    def test_current_tag_run_may_still_be_publishing(self):
        self.run.update(head_branch='v2.6.2', status='in_progress', conclusion=None)
        self.assertEqual(self.validate(current_run='1234', current_tag='v2.6.2'), 'a'*40)

    def test_another_tag_run_cannot_replace_a_main_build(self):
        self.run.update(head_branch='v2.6.2', status='in_progress', conclusion=None)
        with self.assertRaisesRegex(ValueError, 'main-branch'):
            self.validate(current_run='9999', current_tag='v2.6.2')

    def test_tag_validation(self):
        for tag in ['v2.6', '2.6.2', 'v02.6.2', 'v2.6.2;echo unsafe', 'v2.6.2-beta.1']:
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                release.tag_version(tag)
        self.assertEqual(release.tag_version('v2.6.2'), '2.6.2')


if __name__ == '__main__':
    unittest.main(verbosity=2)
