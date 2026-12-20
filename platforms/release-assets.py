"""Verify matching build reports and upload actual platform assets to the IPA release."""
import argparse, hashlib, json, os, pathlib, subprocess, tempfile, urllib.request, zipfile
parser=argparse.ArgumentParser()
mode=parser.add_mutually_exclusive_group(required=True)
for name in ['verify','publish','direct']:mode.add_argument('--'+name,type=pathlib.Path)
parser.add_argument('--tag');args=parser.parse_args();directory=args.verify or args.publish or args.direct
reports=[json.loads((directory/name).read_text()) for name in ['Nous-platforms.json','Nous-Android-build.json']]
version=reports[0]['version'];source=reports[0]['source']
assert all(report['version']==version and report['source']==source for report in reports),'Build version/source mismatch'
if args.tag:assert args.tag=='v'+version,'Tag version mismatch'
# Check against checked-out engine as well as the actual IPA build report.
root=pathlib.Path(__file__).resolve().parents[1]
assert source['sha256']==hashlib.sha256((root/'Nous_Source.js').read_bytes()).hexdigest(),'Stale engine'
ipa=directory.parent/'Nous-build.json'
if ipa.exists():
    native=json.loads(ipa.read_text())
    # The existing release validator independently verifies IPA/tag provenance.
    assert native['version']==version and native['sourceSHA256']==source['sha256'],'IPA source/version differs from platforms'
files=[]
required=['Nous_Bookmarklet.txt','Nous_Universal_Bookmarklet.txt','Nous-Chrome.zip','Nous-Firefox-unsigned.xpi','Nous-Android-unsigned.apk','Nous-Android-debug.apk']
optional=['Nous-Firefox.xpi','Nous-Android.apk']
known={item['name']:item for report in reports for item in report['assets']}
for name in required+[name for name in optional if (directory/name).exists()]:
    asset=directory/name;checksum=directory/(name+'.sha256');data=asset.read_bytes();digest=hashlib.sha256(data).hexdigest()
    assert checksum.read_text()==digest+'  '+name+'\n','Invalid checksum: '+name
    if name in known:assert known[name]['sha256']==digest and known[name]['bytes']==len(data),'Report mismatch: '+name
    elif name!='Nous-Firefox.xpi':raise AssertionError('Missing asset report: '+name)
    if name.endswith(('.apk','.zip','.xpi')):
        with zipfile.ZipFile(asset) as archive:assert archive.testzip() is None,'CRC failure: '+name
    files.extend([asset,checksum])
files.extend(directory/name for name in ['Nous-platforms.json','Nous-Android-build.json'])
if args.publish:
    assert args.tag
    metadata=json.loads(subprocess.check_output(['gh','release','view',args.tag,'--json','assets,isDraft'],text=True));existing={asset['name'] for asset in metadata['assets']}
    for file in files:
        if file.name in existing:
            with tempfile.TemporaryDirectory() as temporary:
                subprocess.run(['gh','release','download',args.tag,'--pattern',file.name,'--dir',temporary],check=True)
                assert (pathlib.Path(temporary)/file.name).read_bytes()==file.read_bytes(),'Refusing to replace different release asset: '+file.name
        else:subprocess.run(['gh','release','upload',args.tag,str(file)],check=True)
        with tempfile.TemporaryDirectory() as temporary:
            subprocess.run(['gh','release','download',args.tag,'--pattern',file.name,'--dir',temporary],check=True)
            assert (pathlib.Path(temporary)/file.name).read_bytes()==file.read_bytes(),'Uploaded asset mismatch'
if args.direct:
    assert args.tag
    for file in files:
        url='https://github.com/'+os.environ['GH_REPO']+'/releases/download/'+args.tag+'/'+file.name
        with tempfile.NamedTemporaryFile() as temporary:
            subprocess.run(['curl','--fail','--silent','--show-error','--location','--retry','3','--max-time','120','--output',temporary.name,url],check=True)
            assert hashlib.sha256(pathlib.Path(temporary.name).read_bytes()).digest()==hashlib.sha256(file.read_bytes()).digest(),'Direct URL mismatch'
print('Verified '+str(len(files))+' platform assets; version '+version)
