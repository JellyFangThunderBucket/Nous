// The Safari target deliberately embeds the identical tested Chromium wrapper.
// That wrapper contains no Chromium API calls; only its separate launcher does.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),dest=path.join(__dirname,'Extension/Resources'),source=fs.readFileSync(root+'/Nous_Source.js','utf8'),runtime=fs.readFileSync(root+'/chrome-extension/nous.js','utf8');
const embedded=runtime.split('/* NOUS_SOURCE_START */\n')[1]?.split('\n/* NOUS_SOURCE_END */')[0];
if(embedded!==source)throw Error('Run node build.cjs first: shared extension engine is stale.');
const files={...Object.fromEntries(['workbench.html', 'workbench-frame.js', 'workbench-frame.css', 'workbench-worker.js'].map(file=>[file,fs.readFileSync(root+'/chrome-extension/'+file,'utf8')])),'background.js':fs.readFileSync(root+'/chrome-extension/background.js','utf8'),'page-evidence.js':fs.readFileSync(root+'/chrome-extension/page-evidence.js','utf8'),'nous.js':runtime,'source.json':JSON.stringify({source:'Nous_Source.js',sha256:crypto.createHash('sha256').update(source).digest('hex')},null,2)+'\n','THIRD_PARTY_NOTICES.txt':fs.readFileSync(root+'/THIRD_PARTY_NOTICES.txt','utf8')};
for(const [file,text]of Object.entries(files)){
 const name=path.join(dest,file);if(process.argv.includes('--check')){if(!fs.existsSync(name)||fs.readFileSync(name,'utf8')!==text)throw Error('Stale Safari resource: '+file);}else fs.writeFileSync(name,text);
}
