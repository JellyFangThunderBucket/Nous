"""Validate an existing compiled IPA and its build provenance before publishing."""
import argparse
import base64
import hashlib
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import tempfile
import zipfile
from datetime import datetime

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('nous_ios_package', ROOT/'ios-safari/package.py')
package = importlib.util.module_from_spec(spec)
spec.loader.exec_module(package)


def api(repository, path):
    return json.loads(subprocess.check_output(['gh', 'api', 'repos/'+repository+'/'+path], text=True))


def tag_version(tag):
    if not re.fullmatch(r'v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)', tag):
        raise ValueError('Expected a stable version tag: vMAJOR.MINOR.PATCH')
    return tag[1:]


def validate_artifact(directory, tag):
    version = tag_version(tag)
    ipa = directory/'Nous.ipa'
    report = json.loads((directory/'Nous-build.json').read_text())
    digest = hashlib.sha256(ipa.read_bytes()).hexdigest()
    if (directory/'Nous.ipa.sha256').read_text() != digest+'  Nous.ipa\n':
        raise ValueError('IPA checksum file does not match the compiled IPA')
    if report.get('ipaSHA256') != digest or report.get('ipaBytes') != ipa.stat().st_size:
        raise ValueError('Build metadata does not match the IPA')
    if report.get('version') != version:
        raise ValueError('Version tag and compiled IPA version differ')
    with tempfile.TemporaryDirectory(prefix='nous-release-') as temporary:
        target = Path(temporary)
        with zipfile.ZipFile(ipa) as archive:
            records = archive.infolist()
            if len(records) > 4096 or sum(r.file_size for r in records) > 64*1024*1024:
                raise ValueError('IPA exceeds release validation bounds')
            names = [r.filename for r in records]
            if len(names) != len(set(names)):
                raise ValueError('IPA contains duplicate entries')
            for record in records:
                path = PurePosixPath(record.filename)
                if path.is_absolute() or '..' in path.parts or '\\' in record.filename or not path.parts or path.parts[0] != 'Payload' or stat.S_ISLNK(record.external_attr >> 16):
                    raise ValueError('IPA contains an unsafe archive path')
                if '_CodeSignature' in path.parts or path.name == 'embedded.mobileprovision':
                    raise ValueError('Release requires an unsigned, unprovisioned IPA')
            if archive.testzip() is not None:
                raise ValueError('IPA CRC validation failed')
            archive.extractall(target)
        apps = list((target/'Payload').glob('*.app'))
        if len(apps) != 1 or apps[0].name != 'Nous.app':
            raise ValueError('Expected exactly Payload/Nous.app')
        actual = package.validate(apps[0])
        if any(report.get(key) != value for key, value in actual.items()):
            raise ValueError('Native bundle validation differs from build metadata')
    return report


PLATFORMS = {
    'ios': ('Build unsigned Nous.ipa', 'Nous-unsigned-iOS'),
    'browsers': ('Firefox, universal bookmarklet and browser regressions', 'Nous-browser-distributions'),
    'android': ('Native Android APK and WebView smoke test', 'Nous-Android'),
}


def pages(repository, path, key):
    records = []
    for page in range(1, 11):
        data = api(repository, path+('&' if '?' in path else '?')+'per_page=100&page='+str(page))[key]
        records.extend(data)
        if len(data) < 100:
            return records
    raise ValueError('Release API pagination exceeds validation bounds')


def platform_evidence(repository, run_id, platform):
    label, artifact_name = PLATFORMS[platform]
    jobs = [job for job in pages(repository, 'actions/runs/'+run_id+'/jobs?filter=latest', 'jobs')
            if job['name'] == label or job['name'].endswith(' / '+label)]
    if len(jobs) != 1 or jobs[0].get('status') != 'completed' or jobs[0].get('conclusion') != 'success':
        raise ValueError('A completed successful '+platform+' job is required')
    job = jobs[0]
    artifacts = [item for item in pages(repository, 'actions/runs/'+run_id+'/artifacts', 'artifacts')
                 if item['name'] == artifact_name and not item.get('expired')]
    if len(artifacts) != 1:
        raise ValueError('Expected one unexpired '+platform+' artifact')
    artifact = artifacts[0]
    if str(artifact.get('workflow_run', {}).get('id')) != run_id:
        raise ValueError('Artifact belongs to another build run')
    # A rerun must not consume an artifact left by a different execution of this job.
    stamp = lambda value: datetime.fromisoformat(value.replace('Z', '+00:00'))
    if not stamp(job['started_at']) <= stamp(artifact['created_at']) <= stamp(job['completed_at']):
        raise ValueError('Artifact was not uploaded by the successful platform job')
    return job, artifact


def validate_origin(repository, run_id, tag, report, current_run='', current_tag='', platform='ios'):
    if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repository) or not re.fullmatch(r'[1-9]\d*', run_id):
        raise ValueError('Invalid repository or build run ID')
    run = api(repository, 'actions/runs/'+run_id)
    if run.get('event') not in ('push', 'workflow_dispatch') or run.get('head_repository', {}).get('full_name') != repository:
        raise ValueError('Release artifacts must come from this repository, not a pull request or fork')
    if run.get('path', '').split('@', 1)[0] != '.github/workflows/ios-safari.yml':
        raise ValueError('Build did not use the Nous iOS workflow')
    same_tag_run = current_tag == tag and current_run == run_id
    if same_tag_run:
        if run.get('event') != 'push':
            raise ValueError('Automatic releases require a version-tag push')
    elif run.get('status') != 'completed' or run.get('head_branch') not in ('main', tag):
        raise ValueError('Reused artifacts require a completed main-branch or matching tag build')
    ref = api(repository, 'git/ref/tags/'+tag)['object']
    for _ in range(5):
        if ref['type'] != 'tag':
            break
        ref = api(repository, 'git/tags/'+ref['sha'])['object']
    if ref['type'] != 'commit' or run.get('head_sha') != ref['sha']:
        raise ValueError('Version tag must point to the exact compiled commit')
    comparison = api(repository, 'compare/'+ref['sha']+'...main')
    if comparison.get('status') not in ('identical', 'ahead'):
        raise ValueError('Release commit must belong to main history')
    source = api(repository, 'contents/ios-safari/Extension/Resources/source.json?ref='+ref['sha'])
    source = json.loads(base64.b64decode(source['content']))
    if source.get('sha256') != report['sourceSHA256']:
        raise ValueError('IPA engine hash differs from the tagged source')
    _, artifact = platform_evidence(repository, run_id, platform)
    if artifact.get('workflow_run', {}).get('head_sha') != ref['sha']:
        raise ValueError('Artifact commit differs from the intended tag')
    return ref['sha']


def notes(tag, repository, run_id, report):
    version = tag_version(tag)
    text = (ROOT/'CHANGELOG.md').read_text()
    section = re.search(r'^# Nous '+re.escape(version)+r'(?:\s|$)[^\n]*\n([\s\S]*?)(?=^# Nous |\Z)', text, re.M)
    changes = [re.split(r'\. (?=[A-Z])', line, maxsplit=1)[0].rstrip('.')+'.' for line in section[1].splitlines() if line.startswith('- ')][:3] if section else []
    if not changes:
        changes = ['- Bundled local Nous inspector for Safari, with the existing browser builds preserved.']
    return '\n'.join(changes)+'\n\nUnsigned iOS device build (arm64, iOS '+report['minimumIOS']+'+). '+\
        '**Both the app and embedded Safari extension require compatible signing and provisioning.** '+\
        '[Installation/signing](https://github.com/'+repository+'/blob/'+tag+'/ios-safari/README.md).\n\n'+\
        'SHA-256 (`Nous.ipa`):\n```text\n'+report['ipaSHA256']+'\n```\n\n'+\
        '[Compiled build](https://github.com/'+repository+'/actions/runs/'+run_id+').\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--directory', type=Path, required=True)
    parser.add_argument('--run-id', required=True)
    parser.add_argument('--tag', default='')
    args = parser.parse_args()
    repository = os.environ['GH_REPO']
    tag = args.tag or 'v'+json.loads((args.directory/'Nous-build.json').read_text())['version']
    report = validate_artifact(args.directory, tag)
    commit = validate_origin(repository, args.run_id, tag, report, os.environ.get('GITHUB_RUN_ID', ''), os.environ.get('GITHUB_REF_NAME', '') if os.environ.get('GITHUB_REF_TYPE') == 'tag' else '')
    (args.directory/'RELEASE_TAG').write_text(tag+'\n')
    (args.directory/'RELEASE_NOTES.md').write_text(notes(tag, repository, args.run_id, report))
    print(json.dumps({'tag':tag, 'commit':commit, 'runId':args.run_id, 'ipaBytes':report['ipaBytes'], 'ipaSHA256':report['ipaSHA256']}, indent=2))


if __name__ == '__main__':
    main()
