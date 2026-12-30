"""Read-only per-platform eligibility and reuse/audit of an existing build."""
import argparse
import base64
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('nous_release_assets', ROOT/'platforms/release-assets.py')
assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)
ios = assets.ios


def plan(repository, run_id):
    if not re.fullmatch(r'[1-9]\d*', run_id):
        raise ValueError('An existing source run ID is required')
    run = ios.api(repository, 'actions/runs/'+run_id)
    if run.get('status') != 'completed' or run.get('head_repository', {}).get('full_name') != repository or run.get('event') not in ('push', 'workflow_dispatch') or run.get('path', '').split('@')[0] != '.github/workflows/ios-safari.yml':
        raise ValueError('Expected a completed, same-repository Nous build')
    def content(path):
        return json.loads(base64.b64decode(ios.api(repository, 'contents/'+path+'?ref='+run['head_sha'])['content']))
    version = content('ios-safari/Extension/Resources/manifest.json')['version']
    source = content('ios-safari/Extension/Resources/source.json')['sha256']
    tag = 'v'+version
    ios.tag_version(tag)
    result = {'runId': run_id, 'tag': tag, 'commit': run['head_sha'], 'sourceSHA256': source, 'platforms': {}}
    for platform in ios.PLATFORMS:
        try:
            ios.validate_origin(repository, run_id, tag, {'sourceSHA256': source}, platform=platform)
            result['platforms'][platform] = {'eligible': True, 'reason': 'Successful platform job, matching tag/commit and artifact'}
        except ValueError as error:
            result['platforms'][platform] = {'eligible': False, 'reason': str(error)}
    if not any(item['eligible'] for item in result['platforms'].values()):
        raise ValueError('No eligible platform artifacts: '+json.dumps(result['platforms']))
    return result


def audit(result, directory):
    """Download/validate only: this path never creates/edits/uploads a release."""
    directory.mkdir(parents=True, exist_ok=True)
    metadata = assets.state(result['tag'])
    existing = {item['name']: item for item in metadata['assets']} if metadata else {}
    checked = []
    for platform, status in result['platforms'].items():
        if not status['eligible']:
            print(platform+': NOT ELIGIBLE — '+status['reason'], flush=True)
            continue
        target = directory/platform
        subprocess.run(['gh', 'run', 'download', result['runId'], '--repo', os.environ['GH_REPO'], '--name', ios.PLATFORMS[platform][1], '--dir', str(target)], check=True)
        # Recheck provenance in the real validator, not just the planning output.
        subprocess.run(['python3', str(ROOT/'platforms/release-assets.py'), '--verify', str(target), '--platform', platform, '--tag', result['tag'], '--run-id', result['runId']], check=True)
        files, _ = assets.validate(target, platform, result['tag'], check_source=False)
        published = [file for file in files if file.name in existing]
        # A package/checksum pair is indivisible in the public audit.
        for file in published:
            partner = file.name[:-7] if file.name.endswith('.sha256') else file.name+'.sha256'
            if file.name not in assets.REPORTS.values() and partner not in existing:
                raise ValueError('Published asset/checksum pair is incomplete: '+file.name)
            item = existing[file.name]
            if item.get('digest') and item['digest'] != 'sha256:'+assets.digest(file):
                raise ValueError('Public asset digest differs: '+file.name)
        assets.verify_downloads(result['tag'], published, direct=True)
        checked.extend(file.name for file in published)
        print(platform+': artifact verified; public downloads verified: '+', '.join(file.name for file in published), flush=True)
    unverified = sorted(set(existing)-set(checked))
    if unverified:
        raise ValueError('Public files lack matching eligible build evidence: '+', '.join(unverified))
    print('READ_ONLY_RELEASE_AUDIT_PASS: '+result['tag']+'; '+str(len(checked))+' public files; no release writes', flush=True)


def diagnostics(run_id, directory):
    # Optional forensic evidence; never use a diagnostics artifact as a publishable APK.
    entries = ios.pages(os.environ['GH_REPO'], 'actions/runs/'+run_id+'/artifacts', 'artifacts')
    if not any(item['name'] == 'Nous-Android-diagnostics' and not item.get('expired') for item in entries):
        return
    target = directory/'diagnostics'
    subprocess.run(['gh', 'run', 'download', run_id, '--repo', os.environ['GH_REPO'], '--name', 'Nous-Android-diagnostics', '--dir', str(target)], check=True)
    for file in target.rglob('emulator-logcat.txt'):
        lines = file.read_text(errors='replace').splitlines()
        selected = set()
        for index, line in enumerate(lines):
            if re.search(r'MainActivity|ActivityThread|relaunch|configuration|configChanges|NousLifecycle|FATAL EXCEPTION', line, re.I):
                selected.update(range(max(0, index-2), min(len(lines), index+3)))
        print('ANDROID_FORENSIC_LOG_BEGIN', flush=True)
        print('\n'.join(lines[index] for index in sorted(selected)[:250]), flush=True)
        print('ANDROID_FORENSIC_LOG_END', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run-id', required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--audit', type=Path)
    args = parser.parse_args()
    result = plan(os.environ['GH_REPO'], args.run_id)
    args.output.write_text(json.dumps(result, indent=2)+'\n')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as stream:
            stream.write('tag='+result['tag']+'\n')
            for platform, status in result['platforms'].items():
                stream.write(platform+'='+str(status['eligible']).lower()+'\n')
    print(json.dumps(result, indent=2), flush=True)
    if args.audit:
        audit(result, args.audit)
        diagnostics(args.run_id, args.audit)


if __name__ == '__main__':
    main()
