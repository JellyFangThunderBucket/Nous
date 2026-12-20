#!/usr/bin/env python3
"""Copy compiled APKs and verify bundled engine identity; never invent an APK."""
import argparse, hashlib, json, pathlib, shutil, zipfile
ROOT = pathlib.Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--input', required=True, type=pathlib.Path)
parser.add_argument('--name', required=True, choices=['Nous-Android-unsigned.apk', 'Nous-Android-debug.apk', 'Nous-Android.apk'])
args = parser.parse_args()
source = args.input.read_bytes()
with zipfile.ZipFile(args.input) as apk:
    assert apk.testzip() is None, 'APK CRC failure'
    assert 'AndroidManifest.xml' in apk.namelist() and 'classes.dex' in apk.namelist(), 'Not a compiled APK'
    for name in ['nous.js', 'source.json', 'adapter.js', 'THIRD_PARTY_NOTICES.txt']:
        assert apk.read('assets/'+name) == (ROOT/'app/src/main/assets'/name).read_bytes(), 'Stale APK asset: '+name
out=ROOT/'dist';out.mkdir(exist_ok=True)
shutil.copyfile(args.input, out/args.name)
digest=hashlib.sha256(source).hexdigest()
(out/(args.name+'.sha256')).write_text(digest+'  '+args.name+'\n')
print(json.dumps({'file':args.name,'bytes':len(source),'sha256':digest,'engine':json.loads((ROOT/'app/src/main/assets/source.json').read_text())}))
