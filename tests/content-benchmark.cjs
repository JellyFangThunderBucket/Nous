const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),source=fs.readFileSync(root+'/Nous_Source.js','utf8');
const baseline=process.env.NOUS_BASELINE?fs.readFileSync(process.env.NOUS_BASELINE,'utf8'):null;
const engine=['content/adapters/reddit.js','content/engine.js'].map(name=>fs.readFileSync(root+'/'+name,'utf8')).join('\n');
const flatten=text=>'javascript:'+text.split('\n').map(line=>line.trim()).join(' ').trim();
const size=text=>({sourceBytes:Buffer.byteLength(text),bookmarkletBytes:Buffer.byteLength(flatten(text))+1,bookmarkletGzipBytes:zlib.gzipSync(flatten(text)+'\n').length});
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  let fixture='<!doctype html><link rel="icon" href="data:,"><title>Local benchmark</title><main>'+Array.from({length:1000},(_,i)=>'<a href="/resource/'+i+'">Resource '+i+'</a>').join('')+'</main>';
  await page.route('https://content-benchmark.test/**',route=>route.fulfill({contentType:'text/html',body:fixture}));await page.goto('https://content-benchmark.test/');
  const sources=baseline?[baseline,source]:[source],launch=sources.map(()=>[]);
  for(let round=0;round<20;round++)for(const index of round%2?sources.map((_,i)=>i).reverse():sources.map((_,i)=>i)){
   const elapsed=await page.evaluate(code=>{document.querySelector('#nous-bookmarklet')?.dispatchEvent(new Event('nous:close'));const start=performance.now();(0,eval)(code);document.querySelector('#nous-bookmarklet').getBoundingClientRect();return performance.now()-start;},sources[index]);
   if(round>=5)launch[index].push(elapsed);
  }
  await page.evaluate(()=>document.querySelector('#nous-bookmarklet').dispatchEvent(new Event('nous:close')));
  const scans=[];
  for(const count of [1000,5000]){
   fixture='<!doctype html><link rel="icon" href="data:,"><title>Local content benchmark</title><main><article id="article"><h1>Public notes</h1>'+Array.from({length:count},(_,i)=>'<p id="p'+i+'">Public paragraph '+i+' with a preserved relationship.</p>').join('')+'</article></main>';
   await page.reload();await page.evaluate('(()=>{'+engine+';window.contentBenchmark=createNousContent({window,getContext:()=>({doc:document,url:location.href})});})()');
   const result=await page.evaluate(()=>{const times=[];let state;for(let round=0;round<14;round++){const start=performance.now();state=contentBenchmark.scan(true);const elapsed=performance.now()-start;if(round>=5)times.push(elapsed);}return {times,nodes:state.stats.nodes,records:state.records.length,limited:state.stats.limited};});
   let incremental=null;
   if(count===1000){
    await page.evaluate(()=>contentBenchmark.setActive(true));
    const times=[],nodes=[];
    for(let round=0;round<5;round++){
     const start=await page.evaluate(round=>{window.benchmarkRevision=contentBenchmark.state().stats.revision;const start=performance.now();document.querySelector('#p500').textContent='Public incremental paragraph '+round;return start;},round);
     await page.waitForFunction(()=>contentBenchmark.state().stats.revision>window.benchmarkRevision);
     const result=await page.evaluate(start=>({elapsed:performance.now()-start,nodes:contentBenchmark.state().stats.nodes}),start);times.push(result.elapsed);nodes.push(result.nodes);
    }
    incremental={medianDebouncedSettleMs:median(times),medianScannedNodes:median(nodes),samples:times.length};
   }
   await page.evaluate(()=>contentBenchmark.destroy());
   scans.push({fixtureParagraphs:count,medianFullScanMs:median(result.times),scannedNodes:result.nodes,records:result.records,limited:result.limited,incremental});
  }
  console.log(JSON.stringify({method:'Headless desktop Chromium at 390x844. Launch: 5 warmups, 15 alternating warmed samples, 1000 links, synchronous layout included, Content unopened. Extraction: 5 warmups, 9 samples. Incremental time includes the intentional 250ms debounce and browser wait scheduling; nodes indicate work visited. Not first-load, heap, iPhone or Safari measurements.',baseline:baseline?size(baseline):null,current:size(source),launchMedianMs:baseline?{baseline:median(launch[0]),current:median(launch[1])}:{current:median(launch[0])},scans},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
