/* Firefox is a platform shell around the identical shared extension engine. */
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),chrome=path.join(root,'chrome-extension');
fs.mkdirSync(path.join(__dirname,'icons'),{recursive:true});
for(const name of ['workbench.html','workbench-frame.js','workbench-frame.css','workbench-worker.js','nous.js','background.js','page-evidence.js','source.json','THIRD_PARTY_NOTICES.txt','launcher.html','launcher.css',...['16','32','48','128'].map(size=>'icons/'+size+'.png')])fs.copyFileSync(path.join(chrome,name),path.join(__dirname,name));
const manifest=JSON.parse(fs.readFileSync(path.join(chrome,'manifest.json')));
delete manifest.minimum_chrome_version;delete manifest.version_name;delete manifest.commands;
manifest.background={scripts:['background.js']};
manifest.browser_specific_settings={gecko:{id:'nous@jellyfangthunderbucket.github.io',strict_min_version:'140.0',data_collection_permissions:{required:['none']}},gecko_android:{strict_min_version:'142.0'}};
fs.writeFileSync(path.join(__dirname,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
