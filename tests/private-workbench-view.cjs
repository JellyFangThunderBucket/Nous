const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');let listener;const opened=[],forwarded=[],id='nous-private-test',base='safari-web-extension://'+id+'/workbench.html';
const api={runtime:{id,getURL:file=>'safari-web-extension://'+id+'/'+file,onMessage:{addListener:fn=>listener=fn}},storage:{local:{}},tabs:{create:async value=>opened.push(value),sendMessage:async(...args)=>{forwarded.push(args);return{ok:true,value:{theme:'pixel'}};}}};
vm.runInNewContext(fs.readFileSync(root+'/extension/background.js','utf8'),{browser:api,URL,createNousRuleRepository:()=>({run:async()=>null})});
const send=(message,sender={id,tab:{id:7}})=>new Promise(resolve=>{if(!listener({channel:'nous-rule-library-v1',...message},sender,resolve))resolve(null);});
(async()=>{
 const url=base+'?v=2.6.6#'+encodeURIComponent(JSON.stringify({session:'private',tabId:7,frameId:0}));
 assert.equal((await send({op:'open-workbench',url})).ok,true);assert.equal(opened[0].url,url);
 for(const invalid of ['https://example.test/workbench.html#id',base.replace(id,'other')+'#id',base+'/child#id',base,base.replace('://','://user:password@')+'#id','javascript:alert(1)'])assert.equal((await send({op:'open-workbench',url:invalid})).ok,false,invalid);
 assert.equal((await send({op:'open-workbench',url},{id})).ok,false);assert.equal(await send({op:'open-workbench',url},{id:'other',tab:{id:7}}),null);assert.equal(opened.length,1);
 console.log('PASS versioned private-page URLs retain strict extension origin/path and sender checks');
 assert.equal((await send({op:'workbench',tabId:7,frameId:0,session:'private',action:'context'},{id,url})).ok,true);assert.equal(forwarded.length,1);assert.equal(forwarded[0][1].session,'private');
 assert.equal((await send({op:'workbench',tabId:7,frameId:0,session:'private',action:'context'},{id,url:'https://source.test/workbench.html'})).ok,false);
 console.log('PASS version queries preserve authenticated context routing without page messaging');
 const sha=crypto.createHash('sha256').update(fs.readFileSync(root+'/Nous_Source.js')).digest('hex').slice(0,16);
 for(const directory of ['chrome-extension','firefox-extension','ios-safari/Extension/Resources']){const html=fs.readFileSync(root+'/'+directory+'/workbench.html','utf8');for(const ext of ['css','js'])assert(html.includes('workbench-frame.'+ext+'?v='+sha),directory+' '+ext);}
 console.log('PASS all protected Extract documents fingerprint their bundled local CSS and JavaScript');
})().catch(error=>{console.error(error);process.exitCode=1;});
