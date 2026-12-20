"""Synthetic release-validation regressions, not native compilation/signing tests."""
import hashlib, json, os, pathlib, shutil, subprocess, tempfile, unittest, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]

class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.out=pathlib.Path(self.temp.name)/'platforms';self.out.mkdir()
        for file in (ROOT/'platforms/dist').glob('*'):shutil.copyfile(file,self.out/file.name)
        report={'schemaVersion':1,'version':json.loads((ROOT/'chrome-extension/manifest.json').read_text())['version'],'source':json.loads((ROOT/'chrome-extension/source.json').read_text()),'assets':[]}
        for name in ['Nous-Android-unsigned.apk','Nous-Android-debug.apk']:
            with zipfile.ZipFile(self.out/name,'w') as z:z.writestr('fixture-only','Not a compiled APK. Tests validator routing only.')
            data=(self.out/name).read_bytes();digest=hashlib.sha256(data).hexdigest();(self.out/(name+'.sha256')).write_text(digest+'  '+name+'\n');report['assets'].append({'name':name,'bytes':len(data),'sha256':digest})
        (self.out/'Nous-Android-build.json').write_text(json.dumps(report))
    def tearDown(self):self.temp.cleanup()
    def verify(self,success=True):
        result=subprocess.run(['python3',str(ROOT/'platforms/release-assets.py'),'--verify',str(self.out),'--tag','v'+json.loads((ROOT/'chrome-extension/manifest.json').read_text())['version']],capture_output=True,text=True)
        self.assertEqual(result.returncode==0,success,result.stdout+result.stderr)
    def test_matching_reports_and_checksums(self):self.verify()
    def test_corrupt_asset_is_rejected(self):
        with (self.out/'Nous_Universal_Bookmarklet.txt').open('ab') as f:f.write(b'changed')
        self.verify(False)
    def test_corrupt_checksum_is_rejected(self):
        (self.out/'Nous-Android-debug.apk.sha256').write_text('0'*64+'  Nous-Android-debug.apk\n');self.verify(False)
    def test_mismatched_engine_is_rejected(self):
        file=self.out/'Nous-Android-build.json';data=json.loads(file.read_text());data['source']['sha256']='0'*64;file.write_text(json.dumps(data));self.verify(False)
    def test_stale_ipa_report_is_rejected(self):
        (self.out.parent/'Nous-build.json').write_text(json.dumps({'version':'0.0.0','sourceSHA256':'0'*64}));self.verify(False)
    def test_report_bytes_are_checked(self):
        file=self.out/'Nous-Android-build.json';data=json.loads(file.read_text());data['assets'][0]['bytes']=0;file.write_text(json.dumps(data));self.verify(False)
    def test_unsigned_apk_cannot_be_fabricated_from_a_zip(self):
        result=subprocess.run(['python3',str(ROOT/'android/package.py'),'--input',str(self.out/'Nous-Android-unsigned.apk'),'--name','Nous-Android-unsigned.apk'],capture_output=True);self.assertNotEqual(result.returncode,0)
    def test_optional_signing_missing_or_partial(self):
        names=['ANDROID_SIGNING_KEYSTORE_B64','ANDROID_KEY_ALIAS','ANDROID_KEYSTORE_PASSWORD','ANDROID_KEY_PASSWORD'];env={k:v for k,v in os.environ.items() if k not in names}
        self.assertEqual(subprocess.run(['python3',str(ROOT/'android/sign.py')],env=env,capture_output=True).returncode,0)
        env['ANDROID_KEY_ALIAS']='fixture';self.assertNotEqual(subprocess.run(['python3',str(ROOT/'android/sign.py')],env=env,capture_output=True).returncode,0)

if __name__=='__main__':unittest.main(verbosity=2)
