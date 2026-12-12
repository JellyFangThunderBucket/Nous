"""Synthetic packaging regression tests, never a substitute for an Xcode build."""
import importlib.util
import json
from pathlib import Path
import plistlib
import shutil
import struct
import tempfile
import unittest
import zipfile

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('nous_ios_package',ROOT/'ios-safari/package.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

def binary(platform=2):
    return struct.pack('<IIIIIIII',0xfeedfacf,0x100000c,0,2,1,24,0,0)+struct.pack('<IIIIII',0x32,24,platform,0xf0400,0x120000,0)

class PackagingTests(unittest.TestCase):
    def setUp(self):
        self.temporary=tempfile.TemporaryDirectory();self.base=Path(self.temporary.name);self.app=self.base/'Nous.app';self.extension=self.app/'PlugIns/NousSafariExtension.appex';self.extension.mkdir(parents=True)
        for name,ext in [(self.app,False),(self.extension,True)]:
            info={'CFBundleIdentifier':'com.example.nous'+('.SafariExtension' if ext else ''),'CFBundleExecutable':'NousSafariExtension' if ext else 'Nous','CFBundlePackageType':'XPC!' if ext else 'APPL','CFBundleVersion':'1','CFBundleShortVersionString':'2.4.0','MinimumOSVersion':'15.4'}
            if ext:info['NSExtension']={'NSExtensionPointIdentifier':'com.apple.Safari.web-extension','NSExtensionPrincipalClass':'NousSafariExtension.SafariWebExtensionHandler'}
            (name/'Info.plist').write_bytes(plistlib.dumps(info));executable=name/info['CFBundleExecutable'];executable.write_bytes(binary());executable.chmod(0o755)
        for child in (ROOT/'ios-safari/Extension/Resources').iterdir():
            if child.is_dir():shutil.copytree(child,self.extension/child.name)
            else:shutil.copyfile(child,self.extension/child.name)
    def tearDown(self):self.temporary.cleanup()
    def edit(self,fn):
        info=module.read_info(self.extension);fn(info);(self.extension/'Info.plist').write_bytes(plistlib.dumps(info))
    def test_payload_keeps_embedded_extension_and_executable_permissions(self):
        output=self.base/'Nous.ipa';report=module.package(self.app,output);self.assertTrue(report['requiresSigning']);self.assertEqual(report['architectures']['Nous.app'],'arm64')
        with zipfile.ZipFile(output) as z:
            self.assertIsNone(z.testzip());self.assertIn('Payload/Nous.app/PlugIns/NousSafariExtension.appex/manifest.json',z.namelist());self.assertTrue(z.getinfo('Payload/Nous.app/Nous').external_attr>>16&0o111)
        self.assertTrue(output.with_suffix('.ipa.sha256').is_file())
    def test_identifier_prefix_is_required(self):
        self.edit(lambda i:i.update(CFBundleIdentifier='com.unrelated.extension'))
        with self.assertRaisesRegex(ValueError,'prefix-match'):module.validate(self.app)
    def test_extension_point_is_required(self):
        self.edit(lambda i:i['NSExtension'].update(NSExtensionPointIdentifier='com.apple.share-services'))
        with self.assertRaisesRegex(ValueError,'Not a Safari'):module.validate(self.app)
    def test_simulator_binary_is_rejected(self):
        (self.extension/'NousSafariExtension').write_bytes(binary(7))
        with self.assertRaisesRegex(ValueError,'simulator'):module.validate(self.app)
    def test_host_permissions_are_rejected(self):
        file=self.extension/'manifest.json';m=json.loads(file.read_text());m['host_permissions']=['<all_urls>'];file.write_text(json.dumps(m))
        with self.assertRaisesRegex(ValueError,'broad Safari'):module.validate(self.app)
    def test_missing_engine_is_rejected(self):
        (self.extension/'nous.js').unlink()
        with self.assertRaisesRegex(ValueError,'Missing or unsafe'):module.validate(self.app)
    def test_external_symlink_is_rejected(self):
        (self.app/'external').symlink_to(self.base)
        with self.assertRaisesRegex(ValueError,'Symlink escapes'):module.validate(self.app)
    def test_signing_material_is_not_shipped(self):
        signatures=self.extension/'_CodeSignature';signatures.mkdir();(signatures/'CodeResources').write_text('fixture');(self.app/'embedded.mobileprovision').write_text('fixture')
        output=self.base/'unsigned.ipa';module.package(self.app,output)
        with zipfile.ZipFile(output) as z:self.assertFalse(any('_CodeSignature/' in n or n.endswith('embedded.mobileprovision') for n in z.namelist()))

if __name__=='__main__':unittest.main(verbosity=2)
