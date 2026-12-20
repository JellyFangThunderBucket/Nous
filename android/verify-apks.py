"""Validate actual compiled Android identities, permissions, assets and signatures."""
import hashlib, json, os, pathlib, subprocess
root=pathlib.Path(__file__).resolve().parent
sdk=pathlib.Path(os.environ.get('ANDROID_HOME',os.environ.get('ANDROID_SDK_ROOT','/missing')))
tools=sorted((sdk/'build-tools').glob('35.*'))[-1]
def run(*args): return subprocess.run([str(a) for a in args],capture_output=True,text=True,check=True).stdout
version=dict(line.split('=',1) for line in (root/'nous-version.properties').read_text().splitlines())['name']
report={'schemaVersion':1,'version':version,'source':json.loads((root/'app/src/main/assets/source.json').read_text()),'assets':[]}
for name,identity,signed in [('Nous-Android-unsigned.apk','com.jellyfangthunderbucket.nous.android',False),('Nous-Android-debug.apk','com.jellyfangthunderbucket.nous.android.debug',True)]:
    file=root/'dist'/name
    badging=run(tools/'aapt','dump','badging',file)
    assert "name='"+identity+"'" in badging and "versionName='"+version+"'" in badging,badging
    permissions=run(tools/'aapt','dump','permissions',file)
    assert [line for line in permissions.splitlines() if line.startswith('uses-permission:')] == ["uses-permission: name='android.permission.INTERNET'"]
    signature=subprocess.run([str(tools/'apksigner'),'verify',str(file)],capture_output=True)
    assert (signature.returncode==0)==signed, 'Unexpected APK signature state'
    report['assets'].append({'name':name,'bytes':file.stat().st_size,'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'applicationId':identity,'signed':signed})
(root/'dist/Nous-Android-build.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
