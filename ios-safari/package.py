"""Validate a device-built app + Safari .appex, then package an unsigned IPA."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import plistlib
import shutil
import stat
import struct
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent

def macho_device(path):
    data = path.read_bytes()
    if data[:4] in (b'\xca\xfe\xba\xbe', b'\xca\xfe\xba\xbf'):
        fat64 = data[3] == 0xbf
        count = struct.unpack_from('>I', data, 4)[0]
        if count > 20: raise ValueError('Invalid universal binary')
        found = None
        for index in range(count):
            offset = 8 + index * (32 if fat64 else 20)
            cpu, _, start, length = struct.unpack_from('>IIQQ' if fat64 else '>IIII', data, offset)
            if cpu == 0x100000c: found = data[start:start+length]
        if found is None: raise ValueError('Device binary has no arm64 slice: '+str(path))
        data = found
    if data[:4] != b'\xcf\xfa\xed\xfe' or len(data) < 32:
        raise ValueError('Not a 64-bit Mach-O executable: '+str(path))
    cpu, _, kind, count = struct.unpack_from('<IIII', data, 4)
    if cpu != 0x100000c or kind != 2: raise ValueError('Expected arm64 executable: '+str(path))
    offset, platform = 32, None
    for _ in range(count):
        command, size = struct.unpack_from('<II', data, offset)
        if size < 8 or offset + size > len(data): raise ValueError('Invalid Mach-O load command')
        if command == 0x32: platform = struct.unpack_from('<I', data, offset+8)[0]
        offset += size
    if platform != 2: raise ValueError('Not an iOS device binary (simulator is not installable): '+str(path))
    return 'arm64'

def read_info(bundle):
    with (bundle/'Info.plist').open('rb') as stream: return plistlib.load(stream)

def validate(app):
    if not app.is_dir() or app.suffix != '.app': raise ValueError('Expected an Xcode-built .app directory')
    for path in app.rglob('*'):
        if path.is_symlink():
            try: path.resolve(strict=True).relative_to(app.resolve())
            except (ValueError, FileNotFoundError): raise ValueError('Symlink escapes application: '+str(path))
    info = read_info(app)
    if info.get('CFBundlePackageType') != 'APPL': raise ValueError('Containing bundle must be an application')
    extensions = list((app/'PlugIns').glob('*.appex'))
    if len(extensions) != 1: raise ValueError('Expected exactly one embedded Safari .appex')
    extension = extensions[0]
    ext = read_info(extension)
    identifier = info.get('CFBundleIdentifier', '')
    if not identifier or '$' in identifier or ext.get('CFBundleIdentifier') != identifier+'.SafariExtension':
        raise ValueError('The extension identifier must prefix-match its containing app: appID.SafariExtension')
    if ext.get('CFBundlePackageType') != 'XPC!': raise ValueError('Invalid extension package type')
    config = ext.get('NSExtension', {})
    if config.get('NSExtensionPointIdentifier') != 'com.apple.Safari.web-extension': raise ValueError('Not a Safari Web Extension')
    if not config.get('NSExtensionPrincipalClass', '').endswith('.SafariWebExtensionHandler'): raise ValueError('Missing native extension entry point')
    if info.get('MinimumOSVersion') != ext.get('MinimumOSVersion'): raise ValueError('App and extension deployment targets differ')
    if info.get('CFBundleShortVersionString') != ext.get('CFBundleShortVersionString') or info.get('CFBundleVersion') != ext.get('CFBundleVersion'): raise ValueError('App and extension versions differ')
    architectures = {}
    for bundle, metadata in [(app,info),(extension,ext)]:
        executable = metadata.get('CFBundleExecutable', '')
        if not executable or Path(executable).name != executable: raise ValueError('Invalid bundle executable')
        architectures[bundle.name] = macho_device(bundle/executable)
    manifest = json.loads((extension/'manifest.json').read_text())
    if manifest.get('manifest_version') != 3: raise ValueError('Safari target requires Manifest V3')
    if sorted(manifest.get('permissions', [])) != ['activeTab','scripting','storage'] or manifest.get('host_permissions') or manifest.get('content_scripts'):
        raise ValueError('Unexpected broad Safari permissions or automatic content injection')
    if manifest.get('version') != info.get('CFBundleShortVersionString'): raise ValueError('Manifest/native version mismatch')
    paths = ['workbench.html','workbench-frame.js','workbench-frame.css','workbench-worker.js','nous.js','background.js','page-evidence.js','source.json','THIRD_PARTY_NOTICES.txt','launcher.html','launcher.js','launcher.css'] + list(manifest.get('icons', {}).values()) + list(manifest.get('action', {}).get('default_icon', {}).values())
    for value in paths:
        relative = PurePosixPath(value)
        if relative.is_absolute() or '..' in relative.parts or not (extension/value).is_file(): raise ValueError('Missing or unsafe bundled resource: '+value)
    runtime = (extension/'nous.js').read_text()
    source = runtime.split('/* NOUS_SOURCE_START */\n')[1].split('\n/* NOUS_SOURCE_END */')[0]
    source_hash = hashlib.sha256(source.encode()).hexdigest()
    if json.loads((extension/'source.json').read_text()).get('sha256') != source_hash: raise ValueError('Embedded inspector hash mismatch')
    return {'appBundleIdentifier':identifier,'extensionBundleIdentifier':ext['CFBundleIdentifier'],'extensionPoint':config['NSExtensionPointIdentifier'],'minimumIOS':info['MinimumOSVersion'],'version':info['CFBundleShortVersionString'],'build':info['CFBundleVersion'],'architectures':architectures,'sourceSHA256':source_hash,'permissions':manifest['permissions'],'requiresSigning':True,'provisioned':False}

def remove_signatures(app):
    for path in list(app.rglob('_CodeSignature')):
        if path.is_dir(): shutil.rmtree(path)
    for path in app.rglob('embedded.mobileprovision'): path.unlink()
    if sys.platform == 'darwin':
        for path in app.rglob('*'):
            if not path.is_file() or path.is_symlink(): continue
            with path.open('rb') as stream: magic = stream.read(4)
            if magic not in (b'\xcf\xfa\xed\xfe', b'\xca\xfe\xba\xbe', b'\xca\xfe\xba\xbf'): continue
            if subprocess.run(['codesign','-d',str(path)],capture_output=True).returncode == 0:
                subprocess.run(['codesign','--remove-signature',str(path)],check=True,capture_output=True)

def package(app, output):
    report = validate(app)
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='nous-ipa-') as temporary:
        staged = Path(temporary)/'Payload'/'Nous.app'
        shutil.copytree(app,staged,symlinks=True)
        remove_signatures(staged)
        validate(staged)
        with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for file in sorted(staged.rglob('*')):
                if file.is_dir() and not file.is_symlink(): continue
                name = file.relative_to(Path(temporary)).as_posix()
                record = zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
                record.create_system = 3
                record.external_attr = file.lstat().st_mode << 16
                record.compress_type = zipfile.ZIP_DEFLATED
                archive.writestr(record,os.readlink(file).encode() if file.is_symlink() else file.read_bytes())
    with zipfile.ZipFile(output) as archive:
        if archive.testzip() is not None: raise ValueError('IPA CRC verification failed')
        names = archive.namelist()
        if 'Payload/Nous.app/PlugIns/NousSafariExtension.appex/manifest.json' not in names: raise ValueError('Safari extension is not embedded at the expected location')
        if any('_CodeSignature/' in n or n.endswith('embedded.mobileprovision') for n in names): raise ValueError('IPA still contains signing material')
    report.update({'ipaBytes':output.stat().st_size,'ipaSHA256':hashlib.sha256(output.read_bytes()).hexdigest()})
    output.with_suffix('.ipa.sha256').write_text(report['ipaSHA256']+'  '+output.name+'\n')
    (output.parent/'Nous-build.json').write_text(json.dumps(report,indent=2)+'\n')
    return report

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=ROOT/'dist/Nous.ipa')
    args = parser.parse_args()
    print(json.dumps(package(args.app.resolve(),args.output.resolve()),indent=2))
