const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {chromium}=require('playwright'),repo=path.join(__dirname,'..'),root=process.env.NOUS_MEASURE_ROOT||repo;
const code=['content/adapters/reddit.js','content/engine.js'].map(file=>fs.readFileSync(root+'/'+file,'utf8')).join('\n');
const source=fs.readFileSync(root+'/Nous_Source.js','utf8'),bookmarklet='javascript:'+source.split('\n').map(line=>line.trim()).join(' ').trim()+'\n';
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const client=await page.context().newCDPSession(page);await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  const fixture=fs.readFileSync(repo+'/tests/fixtures/accuracy/wikipedia.html','utf8');await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:fixture}));await page.goto('https://en.wikipedia.org/wiki/Browser_preservation');
  await page.evaluate(()=>{const frag=document.createDocumentFragment();for(let i=0;i<4200;i++){const p=document.createElement('p');p.id='large-'+i;p.innerHTML='Public encyclopedic paragraph '+i+' with <a href="https://reference.example/'+i+'">a public reference</a>.';frag.append(p);}document.querySelector('#large-content').append(frag);});
  await page.evaluate('(()=>{'+code+';window.factory=createNousContent;window.adapter=nousRedditAdapter;})()');
  const results=[];
  for(let i=0;i<7;i++)results.push(await page.evaluate(async()=>{
   window.core=factory({window,adapters:[adapter()],getContext:()=>({doc:document,url:location.href})});core.setLimits({records:12000,bytes:4000000});const start=performance.now();core.scan(true);const initialMs=performance.now()-start,initialRecords=core.records().length;
   if(core.whenIdle)await core.whenIdle();const totalMs=performance.now()-start,state=core.state(),rows=core.records();
   const common=rows.filter(row=>row.kind==='text'&&row.sourceElement.includes('#large-')).slice(0,500),formats=Object.fromEntries(['json','text','markdown','csv','tsv'].map(format=>[format,new TextEncoder().encode(core.exportData(common,format)).length]));
   const exportMilliseconds={};for(const format of Object.keys(formats)){const begin=performance.now();formats[format]=new TextEncoder().encode(core.exportData(common,format)).length;exportMilliseconds[format]=performance.now()-begin;}
   const capture=core.capture(),collectionBytes=new TextEncoder().encode(JSON.stringify(core.collection())).length;
   core.destroy();return {initialMs,totalMs,initialRecords,records:rows.length,lastParagraph:rows.some(row=>row.value.startsWith('Public encyclopedic paragraph 4199')),nodes:state.stats.nodes,batches:state.stats.batches||1,maxSliceMs:state.stats.maxSliceMs||initialMs,complete:state.stats.complete??!state.stats.limited,formats,exportMilliseconds,commonRecords:common.length,collectionBytes,storedRecords:capture.records.length};
  }));
  const incremental=await page.evaluate(async()=>{
   window.core=factory({window,adapters:[adapter()],getContext:()=>({doc:document,url:location.href})});core.setActive(true);if(core.whenIdle)await core.whenIdle();const previous=core.records().find(row=>row.sourceElement.includes('#large-100'));const start=performance.now();document.querySelector('#large-100').firstChild.textContent='Changed public paragraph with ';
   await new Promise((resolve,reject)=>{const until=performance.now()+10000;function check(){if(core.records().some(row=>row.value.startsWith('Changed public paragraph'))){resolve();return;}if(performance.now()>until){reject(Error('Incremental timeout'));return;}setTimeout(check,20);}check();});
   if(core.whenIdle)await core.whenIdle();const elapsed=performance.now()-start,state=core.state();const stableId=core.records().find(row=>row.value.startsWith('Changed public paragraph')).id===previous.id;core.destroy();return {settleMs:elapsed,scannedNodes:state.stats.nodes,stableId};
  });
  const samples=results.slice(2),last=results.at(-1);console.log(JSON.stringify({method:'Desktop Chromium, 390x844 mobile/touch emulation, 4x CPU throttle; 2 warmups and 5 measured factory/full scans on 4200 paragraphs plus public links. Wall time includes cooperative yields; maximum slice is instrumented in 2.1 and synchronous call in 2.0. Export timings are medians for 500 selected text records; capture statistics are from the final sample. Not physical iPhone/Safari or heap measurements.',node:process.version,browser:await browser.version(),sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),sourceBytes:Buffer.byteLength(source),bookmarkletBytes:Buffer.byteLength(bookmarklet),bookmarkletGzipBytes:zlib.gzipSync(bookmarklet).length,initialMedianMs:median(samples.map(row=>row.initialMs)),totalMedianMs:median(samples.map(row=>row.totalMs)),maxSliceMedianMs:median(samples.map(row=>row.maxSliceMs)),...Object.fromEntries(['initialRecords','records','lastParagraph','nodes','batches','complete','formats','commonRecords','collectionBytes','storedRecords'].map(key=>[key,last[key]])),exportMedianMs:Object.fromEntries(Object.keys(last.formats).map(format=>[format,median(samples.map(row=>row.exportMilliseconds[format]))])),incremental},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
