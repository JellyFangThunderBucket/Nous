"""Optional owner signing. Secrets stay in runner temp; no key enters an artifact."""
import base64, hashlib, json, os, pathlib, subprocess, tempfile
root=pathlib.Path(__file__).resolve().parent
names=['ANDROID_SIGNING_KEYSTORE_B64','ANDROID_KEY_ALIAS','ANDROID_KEYSTORE_PASSWORD','ANDROID_KEY_PASSWORD']
if not any(os.environ.get(name) for name in names):
    print('Owner signing not configured; unsigned release and development-signed debug APK only.');raise SystemExit(0)
assert all(os.environ.get(name) for name in names), 'All four Android signing secrets must be configured together'
sdk=pathlib.Path(os.environ.get('ANDROID_HOME',os.environ.get('ANDROID_SDK_ROOT','/missing')))
tools=sorted((sdk/'build-tools').glob('35.*'))[-1]
with tempfile.TemporaryDirectory(dir=os.environ.get('RUNNER_TEMP')) as directory:
    key=pathlib.Path(directory)/'owner.keystore';key.write_bytes(base64.b64decode(os.environ[names[0]],validate=True));key.chmod(0o600)
    aligned=pathlib.Path(directory)/'aligned.apk';signed=pathlib.Path(directory)/'Nous-Android.apk'
    subprocess.run([str(tools/'zipalign'),'-P','16','-f','4',str(root/'dist/Nous-Android-unsigned.apk'),str(aligned)],check=True)
    subprocess.run([str(tools/'apksigner'),'sign','--ks',str(key),'--ks-key-alias',os.environ[names[1]],'--ks-pass','env:ANDROID_KEYSTORE_PASSWORD','--key-pass','env:ANDROID_KEY_PASSWORD','--out',str(signed),str(aligned)],check=True)
    subprocess.run([str(tools/'apksigner'),'verify','--verbose',str(signed)],check=True)
    subprocess.run(['python3',str(root/'package.py'),'--input',str(signed),'--name','Nous-Android.apk'],check=True)
    reportPath=root/'dist/Nous-Android-build.json';report=json.loads(reportPath.read_text());data=signed.read_bytes();report['assets'].append({'name':'Nous-Android.apk','sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'applicationId':'com.jellyfangthunderbucket.nous.android','signed':True});reportPath.write_text(json.dumps(report,indent=2)+'\n')
