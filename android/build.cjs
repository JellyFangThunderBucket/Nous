/* Asset generation only: Android consumes the identical extension engine. */
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),assets=path.join(__dirname,'app/src/main/assets');
fs.mkdirSync(assets,{recursive:true});
for(const name of ['nous.js','source.json','THIRD_PARTY_NOTICES.txt'])fs.copyFileSync(path.join(root,'chrome-extension',name),path.join(assets,name));
fs.copyFileSync(path.join(__dirname,'adapter.js'),path.join(assets,'adapter.js'));
const drawable=path.join(__dirname,'app/src/main/res/drawable-nodpi');fs.mkdirSync(drawable,{recursive:true});
fs.copyFileSync(path.join(root,'chrome-extension/icons/128.png'),path.join(drawable,'nous.png'));
const version=JSON.parse(fs.readFileSync(path.join(root,'chrome-extension/manifest.json'))).version;
const parts=version.split('.').map(Number);if(parts.length!==3||parts.some(n=>!Number.isInteger(n)||n<0||n>999))throw Error('Invalid Android version');
const code=parts[0]*1000000+parts[1]*1000+parts[2];if(code>2100000000)throw Error('Android versionCode exhausted');
fs.writeFileSync(path.join(__dirname,'nous-version.properties'),'name='+version+'\ncode='+code+'\n');
