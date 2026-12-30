"""Exercise the real publisher CLI with simulated GitHub/curl transports, never a public write."""
import base64
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('native_fixture', ROOT/'tests/ios-safari-package.py')
fixtures = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fixtures)

TRANSPORT = r'''#!/usr/bin/env python3
import base64, hashlib, json, os, pathlib, sys
file=pathlib.Path(os.environ['FAKE_RELEASE_STATE']);data=json.loads(file.read_text());args=sys.argv[1:];tool=pathlib.Path(sys.argv[0]).name;data['calls'].append([tool]+args)
def done(value='', code=0):
 file.write_text(json.dumps(data))
 if value:print(value,file=sys.stderr if code else sys.stdout)
 sys.exit(code)
def option(name):return args[args.index(name)+1]
if tool=='curl':
 name=args[-1].split('/')[-1];body=base64.b64decode(data['assets'][name]);pathlib.Path(option('--output')).write_bytes(body+(b'corrupt' if data.get('corrupt_direct') else b''));done()
if args[:3]==['api','--method','PATCH']:
 data['draft']=False;done()
if args[0]=='api':
 path=args[1]
 if '/jobs?' in path:done(json.dumps({'jobs':data['jobs']}))
 if '/artifacts?' in path:done(json.dumps({'artifacts':data['artifacts']}))
 if '/actions/runs/' in path:done(json.dumps(data['run']))
 if '/git/ref/tags/' in path:done(json.dumps({'object':{'type':'commit','sha':data['tagCommit']}}))
 if '/compare/' in path:done(json.dumps({'status':'identical'}))
 if '/contents/' in path:done(json.dumps({'content':base64.b64encode(json.dumps(data['source']).encode()).decode()}))
 done('Unexpected API '+path,1)
if args[:2]==['release','view']:
 if set(option('--json').split(','))-{'tagName','isDraft','assets','apiUrl'}:done('Unknown gh release JSON field',1)
 if not data['exists']:done('release not found',1)
 done(json.dumps({'tagName':'v2.6.6','apiUrl':'https://api.github.com/repos/JellyFangThunderBucket/Nous/releases/100','isDraft':data['draft'],'assets':[{'name':name} for name in data['assets']]}))
if args[:2]==['release','create']:
 if data.get('race_create'):
  data['exists']=True;done('release already exists',1)
 data['exists']=True;data['draft']=True;done()
if args[:2]==['release','download']:
 name=option('--pattern');pathlib.Path(option('--dir'),name).write_bytes(base64.b64decode(data['assets'][name]));done()
if args[:2]==['release','upload']:
 asset=pathlib.Path(args[3]);data['assets'][asset.name]=base64.b64encode(asset.read_bytes()).decode();done()
if args[:2]==['release','edit']:
 data['draft']=False;done()
done('Unexpected command',1)
'''


class PublisherTests(unittest.TestCase):
    def setUp(self):
        fixtures.PackagingTests.setUp(self)
        self.directory = self.base/'artifacts'
        self.directory.mkdir()
        fixtures.module.package(self.app, self.directory/'Nous.ipa')
        self.bin = self.base/'bin'
        self.bin.mkdir()
        for name in ('gh', 'curl'):
            file = self.bin/name
            file.write_text(TRANSPORT)
            file.chmod(0o755)
        stamp = {'started_at':'2026-12-30T10:00:00Z', 'completed_at':'2026-12-30T10:03:00Z', 'status':'completed'}
        labels = [('Build unsigned Nous.ipa', 'Nous-unsigned-iOS', 'success'), ('Browser packages / Firefox, universal bookmarklet and browser regressions', 'Nous-browser-distributions', 'success'), ('Android packages / Native Android APK and WebView smoke test', 'Nous-Android', 'failure')]
        source = json.loads((ROOT/'ios-safari/Extension/Resources/source.json').read_text())
        self.data = {'exists':False, 'draft':False, 'assets':{}, 'calls':[], 'tagCommit':'a'*40, 'source':source,
                     'run':{'path':'.github/workflows/ios-safari.yml', 'head_sha':'a'*40, 'head_branch':'v2.6.6', 'event':'push', 'status':'completed', 'conclusion':'failure', 'head_repository':{'full_name':'JellyFangThunderBucket/Nous'}},
                     'jobs':[{**stamp, 'name':name, 'conclusion':result} for name,_,result in labels],
                     'artifacts':[{'name':name, 'expired':False, 'created_at':'2026-12-30T10:02:50Z', 'workflow_run':{'id':1234, 'head_sha':'a'*40}} for _,name,_ in labels]}
        self.state = self.base/'state.json'
        self.env = {**os.environ, 'PATH':str(self.bin)+os.pathsep+os.environ['PATH'], 'FAKE_RELEASE_STATE':str(self.state), 'GH_REPO':'JellyFangThunderBucket/Nous'}
        for key in ('GITHUB_RUN_ID', 'GITHUB_REF_NAME', 'GITHUB_REF_TYPE'):
            self.env.pop(key, None)
        self.save()

    def tearDown(self): fixtures.PackagingTests.tearDown(self)
    def save(self): self.state.write_text(json.dumps(self.data))
    def read(self): return json.loads(self.state.read_text())
    def invoke(self, platform='ios', success=True):
        result = subprocess.run(['python3', str(ROOT/'platforms/release-assets.py'), '--publish', str(self.directory), '--platform', platform, '--tag','v2.6.6','--run-id','1234'],env=self.env,capture_output=True,text=True)
        self.assertEqual(result.returncode==0,success,result.stdout+result.stderr)
        return result
    def attach(self, name, content=None):
        self.data['assets'][name] = base64.b64encode(content if content is not None else (self.directory/name).read_bytes()).decode()
    def writes(self): return [call for call in self.read()['calls'] if call[1:3] in (['release','upload'], ['release','create'], ['release','edit']) or call[1:4]==['api','--method','PATCH']]

    def test_verified_ios_publishes_while_android_failed(self):
        self.invoke()
        self.assertEqual(set(self.read()['assets']), {'Nous.ipa','Nous.ipa.sha256'})
        self.assertFalse(self.read()['draft'])
        self.assertTrue(any(call[0]=='curl' for call in self.read()['calls']))
        self.assertTrue(all('--clobber' not in call for call in self.read()['calls']))

    def test_failed_android_cannot_publish_an_apk(self):
        report={'schemaVersion':1,'version':'2.6.6','source':self.data['source'],'assets':[]}
        for name in ('Nous-Android-unsigned.apk','Nous-Android-debug.apk'):
            with zipfile.ZipFile(self.directory/name,'w') as archive:
                # Synthetic package routing fixture, not a native compile or signing claim.
                archive.writestr('AndroidManifest.xml',b'fixture');archive.writestr('classes.dex',b'fixture')
                for file in ('nous.js','source.json'):archive.write(ROOT/'android/app/src/main/assets'/file,'assets/'+file)
            file=self.directory/name;digest=hashlib.sha256(file.read_bytes()).hexdigest();(self.directory/(name+'.sha256')).write_text(digest+'  '+name+'\n');report['assets'].append({'name':name,'bytes':file.stat().st_size,'sha256':digest})
        (self.directory/'Nous-Android-build.json').write_text(json.dumps(report))
        result=self.invoke('android',False)
        self.assertIn('successful android job is required',result.stderr)
        self.assertEqual(self.writes(),[])

    def test_rerun_does_not_modify_matching_public_assets(self):
        self.invoke();before=self.read()['assets'];self.invoke()
        self.assertEqual(before,self.read()['assets'])
        self.assertEqual(sum(call[1:3]==['release','upload'] for call in self.writes()),2)
        self.assertEqual(sum(call[1:4]==['api','--method','PATCH'] for call in self.writes()),1)

    def test_matching_public_ipa_missing_checksum_is_repaired(self):
        self.data['exists']=True;self.attach('Nous.ipa');self.save();self.invoke()
        self.assertEqual([call[4].split('/')[-1] for call in self.writes() if call[1:3]==['release','upload']],['Nous.ipa.sha256'])
        self.assertFalse(any(call[1:4]==['api','--method','PATCH'] for call in self.writes()))

    def test_different_public_or_draft_asset_is_never_overwritten(self):
        for draft in (False,True):
            self.data.update(exists=True,draft=draft,calls=[]);self.attach('Nous.ipa',b'different existing bytes');self.save()
            self.invoke(success=False);self.assertEqual(self.writes(),[])
            self.assertEqual(base64.b64decode(self.read()['assets']['Nous.ipa']),b'different existing bytes')

    def test_all_existing_files_are_preflighted_before_any_upload(self):
        self.data['exists']=True;self.attach('Nous.ipa.sha256',b'wrong checksum');self.save()
        self.invoke(success=False);self.assertEqual(self.writes(),[])

    def test_publication_uses_semantic_latest_without_replacing_notes(self):
        self.invoke()
        patches=[call for call in self.writes() if call[1:4]==['api','--method','PATCH']]
        self.assertEqual(len(patches),1)
        self.assertIn('make_latest=legacy',patches[0])
        self.assertFalse(any('notes' in part or 'body=' in part for part in patches[0]))

    def test_wrong_tag_build_cannot_publish(self):
        self.data['tagCommit']='b'*40;self.save();self.invoke(success=False);self.assertEqual(self.writes(),[])

    def test_direct_download_corruption_is_reported(self):
        self.data['corrupt_direct']=True;self.save();result=self.invoke(success=False)
        self.assertIn('Direct download differs',result.stderr)

    def test_concurrent_release_creation_is_safe(self):
        self.data['race_create']=True;self.data['draft']=True;self.save();self.invoke()
        self.assertEqual(set(self.read()['assets']),{'Nous.ipa','Nous.ipa.sha256'})


if __name__ == '__main__': unittest.main(verbosity=2)
