"""Create a deterministic unsigned Firefox desktop/Android XPI; signing is separate."""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile
import io

ROOT = Path(__file__).resolve().parent
FILES = ['manifest.json', 'launcher.html', 'launcher.css', 'launcher.js', 'nous.js',
         'source.json', 'workbench.html','workbench-frame.js','workbench-frame.css','workbench-worker.js', 'background.js', 'page-evidence.js', 'THIRD_PARTY_NOTICES.txt', 'README.md'] + ['icons/'+str(n)+'.png' for n in [16,32,48,128]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    manifest = json.loads((ROOT/'manifest.json').read_text())
    if manifest['permissions'] != ['activeTab', 'scripting', 'storage'] or manifest.get('host_permissions') or manifest.get('content_scripts'):
        raise ValueError('Unexpected Firefox permissions or automatic injection')
    if 'gecko_android' not in manifest.get('browser_specific_settings', {}):
        raise ValueError('Firefox Android declaration is missing')
    if (ROOT/'nous.js').read_bytes() != (ROOT.parent/'chrome-extension/nous.js').read_bytes():
        raise ValueError('Shared engine mismatch; run node build.cjs')
    data = io.BytesIO()
    with zipfile.ZipFile(data,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for name in sorted(FILES):
            record = zipfile.ZipInfo(name, (1980,1,1,0,0,0))
            record.create_system = 3
            record.external_attr = 0o100644 << 16
            record.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(record,(ROOT/name).read_bytes(),compresslevel=9)
    payload = data.getvalue()
    output = ROOT/'Nous-Firefox-unsigned.xpi'
    digest = hashlib.sha256(payload).hexdigest()
    checksum = digest+'  '+output.name+'\n'
    if args.check:
        if output.read_bytes() != payload or output.with_suffix('.xpi.sha256').read_text() != checksum:
            raise ValueError('Firefox XPI/checksum is stale')
    else:
        output.write_bytes(payload)
        output.with_suffix('.xpi.sha256').write_text(checksum)
    with zipfile.ZipFile(io.BytesIO(payload)) as z:
        if z.testzip(): raise ValueError('XPI CRC validation failed')
    print(json.dumps({'file':output.name,'version':manifest['version'],'bytes':len(payload),'sha256':digest,'signing':'Unsigned; regular Firefox installs require Mozilla signing'}))


if __name__ == '__main__':
    main()
