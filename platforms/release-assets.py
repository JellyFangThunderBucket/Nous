"""Validate and publish one platform without replacing existing release assets."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('nous_ios_release', ROOT/'ios-safari/release.py')
ios = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ios)
REQUIRED = {
    'browsers': ['Nous_Bookmarklet.txt', 'Nous_Universal_Bookmarklet.txt', 'Nous-Chrome.zip', 'Nous-Firefox-unsigned.xpi'],
    'android': ['Nous-Android-unsigned.apk', 'Nous-Android-debug.apk'],
}
OPTIONAL = {'browsers': ['Nous-Firefox.xpi'], 'android': ['Nous-Android.apk']}
REPORTS = {'browsers': 'Nous-platforms.json', 'android': 'Nous-Android-build.json'}


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def inspect_archive(file, source, version, platform):
    with zipfile.ZipFile(file) as archive:
        entries = archive.infolist()
        if len(entries) > 10000 or sum(item.file_size for item in entries) > 128*1024*1024 or len(entries) != len({item.filename for item in entries}) or archive.testzip() is not None:
            raise ValueError('Invalid package archive: '+file.name)
        prefix = 'assets/' if platform == 'android' else ''
        if json.loads(archive.read(prefix+'source.json')) != source:
            raise ValueError('Packaged source report differs: '+file.name)
        runtime = archive.read(prefix+'nous.js').decode('utf-8')
        start, end = '/* NOUS_SOURCE_START */\n', '\n/* NOUS_SOURCE_END */'
        if start not in runtime or end not in runtime or hashlib.sha256(runtime.split(start, 1)[1].rsplit(end, 1)[0].encode()).hexdigest() != source['sha256']:
            raise ValueError('Packaged engine differs: '+file.name)
        if platform == 'browsers' and json.loads(archive.read('manifest.json'))['version'] != version:
            raise ValueError('Packaged version differs: '+file.name)
        if platform == 'android' and not {'AndroidManifest.xml', 'classes.dex'} <= set(archive.namelist()):
            raise ValueError('Not a compiled APK: '+file.name)


def validate(directory, platform, tag, strict=True, check_source=True):
    version = ios.tag_version(tag)
    if platform == 'ios':
        report = ios.validate_artifact(directory, tag)
        return [directory/'Nous.ipa', directory/'Nous.ipa.sha256'], report
    report = json.loads((directory/REPORTS[platform]).read_text())
    source = report['source']
    if report.get('schemaVersion') != 1 or report['version'] != version or (check_source and source['sha256'] != digest(ROOT/'Nous_Source.js')):
        raise ValueError('Build version/source mismatch')
    known = {item['name']: item for item in report['assets']}
    if len(known) != len(report['assets']):
        raise ValueError('Duplicate asset report')
    files = []
    for name in REQUIRED[platform]+[name for name in OPTIONAL[platform] if (directory/name).exists()]:
        file, checksum = directory/name, directory/(name+'.sha256')
        if file.stat().st_size > 64*1024*1024 or checksum.read_text() != digest(file)+'  '+name+'\n':
            raise ValueError('Invalid checksum: '+name)
        item = known.get(name)
        if item is not None:
            if item['sha256'] != digest(file) or item['bytes'] != file.stat().st_size:
                raise ValueError('Report mismatch: '+name)
        elif name != 'Nous-Firefox.xpi':
            raise ValueError('Missing asset report: '+name)
        if name.endswith(('.zip', '.xpi', '.apk')):
            if strict:
                inspect_archive(file, source, version, platform)
            else:
                with zipfile.ZipFile(file) as archive:
                    if archive.testzip() is not None:
                        raise ValueError('CRC failure: '+name)
        files.extend([file, checksum])
    files.append(directory/REPORTS[platform])
    return files, {'version': version, 'sourceSHA256': source['sha256']}


def run(*arguments):
    return subprocess.run(['gh', *map(str, arguments)], capture_output=True, text=True)


def checked(*arguments):
    result = run(*arguments)
    if result.returncode:
        raise ValueError('GitHub operation failed: '+result.stderr.strip())
    return result.stdout


def state(tag):
    result = run('release', 'view', tag, '--repo', os.environ['GH_REPO'], '--json', 'tagName,isDraft,assets,apiUrl')
    if result.returncode == 0:
        value = json.loads(result.stdout)
        if value['tagName'] != tag:
            raise ValueError('Release tag differs')
        return value
    # A network/permission error must never be mistaken for a missing release.
    if 'release not found' not in result.stderr.lower() and 'http 404' not in result.stderr.lower():
        raise ValueError('Cannot read release: '+result.stderr.strip())
    return None


def downloaded(tag, file, directory):
    checked('release', 'download', tag, '--repo', os.environ['GH_REPO'], '--pattern', file.name, '--dir', directory)
    actual = Path(directory)/file.name
    if not actual.is_file() or actual.read_bytes() != file.read_bytes():
        raise ValueError('Refusing a different release asset: '+file.name)


def verify_downloads(tag, files, direct=False):
    for file in files:
        with tempfile.TemporaryDirectory(prefix='nous-release-check-') as temporary:
            if direct:
                url = 'https://github.com/'+os.environ['GH_REPO']+'/releases/download/'+tag+'/'+file.name
                target = Path(temporary)/file.name
                subprocess.run(['curl', '--fail', '--silent', '--show-error', '--location', '--retry', '3', '--max-time', '120', '--output', str(target), url], check=True)
                if target.read_bytes() != file.read_bytes():
                    raise ValueError('Direct download differs: '+file.name)
            else:
                downloaded(tag, file, temporary)


def publish(tag, files, notes):
    metadata = state(tag)
    if metadata is None:
        result = run('release', 'create', tag, '--repo', os.environ['GH_REPO'], '--verify-tag', '--draft', '--title', 'Nous '+tag, '--notes-file', notes)
        # Another independently validated platform may have created the draft first.
        if result.returncode and not ('already_exists' in result.stderr or 'already exists' in result.stderr.lower()):
            raise ValueError('Cannot create release: '+result.stderr.strip())
        metadata = state(tag)
        if metadata is None:
            raise ValueError('Release creation did not produce a readable release')
    existing = {item['name'] for item in metadata['assets']}
    # Preflight EVERY existing file before uploading any missing file. Never clobber,
    # including draft assets, partially published pairs or another platform's assets.
    for file in files:
        if file.name in existing:
            with tempfile.TemporaryDirectory(prefix='nous-release-existing-') as temporary:
                downloaded(tag, file, temporary)
    for file in files:
        if file.name not in existing:
            result = run('release', 'upload', tag, str(file), '--repo', os.environ['GH_REPO'])
            if result.returncode:
                # A same-asset racing publisher is safe only if its bytes are identical.
                refreshed = state(tag)
                if not refreshed or not any(item['name'] == file.name for item in refreshed['assets']):
                    raise ValueError('Cannot upload asset: '+result.stderr.strip())
        with tempfile.TemporaryDirectory(prefix='nous-release-uploaded-') as temporary:
            downloaded(tag, file, temporary)
    if metadata['isDraft']:
        # GitHub chooses the latest stable semantic version atomically, even if
        # another version finishes concurrently. Never overwrite release notes.
        prefix = 'https://api.github.com/repos/'+os.environ['GH_REPO']+'/releases/'
        if not metadata.get('apiUrl', '').startswith(prefix) or not metadata['apiUrl'][len(prefix):].isdigit():
            raise ValueError('Unexpected release API identity')
        checked('api', '--method', 'PATCH', 'repos/'+os.environ['GH_REPO']+'/releases/'+metadata['apiUrl'][len(prefix):], '-F', 'draft=false', '-f', 'make_latest=legacy')
    verify_downloads(tag, files, direct=True)


def release_notes(tag, run_id):
    return ('Nous '+tag+'. Downloads are published independently after each platform passes its own checks. '
            'Only attached packages are ready; absent platform packages have not been published. '
            '[Platform checks](https://github.com/'+os.environ['GH_REPO']+'/actions/runs/'+run_id+').\n\n'
            'The unsigned iOS app and embedded Safari extension both require compatible signing. '
            '[Installation/signing](https://github.com/'+os.environ['GH_REPO']+'/blob/'+tag+'/ios-safari/README.md).\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    for name in ('verify', 'publish', 'direct'):
        mode.add_argument('--'+name, type=Path)
    parser.add_argument('--platform', choices=['ios', 'browsers', 'android', 'all'], default='all')
    parser.add_argument('--tag', required=True)
    parser.add_argument('--run-id', default='')
    args = parser.parse_args()
    directory = args.verify or args.publish or args.direct
    platforms = ['browsers', 'android'] if args.platform == 'all' else [args.platform]
    if args.platform == 'all' and args.publish:
        parser.error('Publish platforms independently with --platform and --run-id')
    files, reports = [], []
    for platform in platforms:
        package_files, report = validate(directory, platform, args.tag, strict=args.platform != 'all', check_source=not bool(args.run_id))
        files.extend(package_files)
        reports.append(report)
        if args.run_id:
            ios.validate_origin(os.environ['GH_REPO'], args.run_id, args.tag, report, os.environ.get('GITHUB_RUN_ID', ''), os.environ.get('GITHUB_REF_NAME', '') if os.environ.get('GITHUB_REF_TYPE') == 'tag' else '', platform)
    if len({(report['version'], report['sourceSHA256']) for report in reports}) != 1:
        raise ValueError('Platform source/version differs')
    native = directory.parent/'Nous-build.json'
    if native.exists():
        report = json.loads(native.read_text())
        if report['version'] != reports[0]['version'] or report['sourceSHA256'] != reports[0]['sourceSHA256']:
            raise ValueError('IPA source/version differs from platforms')
    if args.publish:
        if not args.run_id:
            parser.error('Publication requires a verified source --run-id')
        notes = directory/'RELEASE_NOTES.md'
        notes.write_text(release_notes(args.tag, args.run_id))
        publish(args.tag, files, notes)
    if args.direct:
        verify_downloads(args.tag, files, direct=True)
    print(json.dumps({'platform': args.platform, 'tag': args.tag, 'files': [file.name for file in files], 'runId': args.run_id, 'verified': True}))


if __name__ == '__main__':
    main()
