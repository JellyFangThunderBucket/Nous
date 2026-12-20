/* Release-ready browser assets and checksums, without changing engine packaging. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),out=path.join(__dirname,'dist');fs.mkdirSync(out,{recursive:true});
const assets=['Nous_Bookmarklet.txt','Nous_Universal_Bookmarklet.txt','chrome-extension/Nous-Chrome.zip','firefox-extension/Nous-Firefox-unsigned.xpi'];
const report={schemaVersion:1,version:JSON.parse(fs.readFileSync(root+'/chrome-extension/manifest.json')).version,source:JSON.parse(fs.readFileSync(root+'/chrome-extension/source.json')),assets:[]};
for(const relative of assets){const data=fs.readFileSync(path.join(root,relative)),name=path.basename(relative),sha256=crypto.createHash('sha256').update(data).digest('hex');fs.writeFileSync(path.join(out,name),data);fs.writeFileSync(path.join(out,name+'.sha256'),sha256+'  '+name+'\n');report.assets.push({name,bytes:data.length,sha256});}
fs.writeFileSync(path.join(out,'Nous-platforms.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
