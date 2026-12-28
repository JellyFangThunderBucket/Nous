"""Copy the AMO-returned package; verify engine and signature presence, not Mozilla trust."""
import hashlib, pathlib, sys, zipfile
source,out=map(pathlib.Path,sys.argv[1:]);files=list(source.glob('*.xpi'));assert len(files)==1,'Expected one AMO-signed XPI'
data=files[0].read_bytes()
with zipfile.ZipFile(files[0]) as archive:
    assert archive.testzip() is None
    assert any(name.lower().startswith('meta-inf/') and name.lower().endswith('.rsa') for name in archive.namelist()),'No Mozilla signature in returned XPI'
    root=pathlib.Path(__file__).resolve().parents[1]
    for name in ['nous.js','source.json','manifest.json','launcher.js','background.js','page-evidence.js','workbench.html','workbench-frame.js','workbench-frame.css','workbench-worker.js']:
        assert archive.read(name)==(root/'firefox-extension'/name).read_bytes(),'AMO package source mismatch: '+name
name='Nous-Firefox.xpi';(out/name).write_bytes(data);(out/(name+'.sha256')).write_text(hashlib.sha256(data).hexdigest()+'  '+name+'\n')
