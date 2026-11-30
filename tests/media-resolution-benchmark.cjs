const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),{chromium}=require('playwright');
if(!process.env.NOUS_BASELINE_ROOT){console.log('SKIP media comparison: set NOUS_BASELINE_ROOT to the pre-media repository.');process.exit(0);}
const root=path.join(__dirname,'..'),old=process.env.NOUS_BASELINE_ROOT,sources=[old,root].map(base=>fs.readFileSync(base+'/Nous_Source.js','utf8'));
const median=list=>list.slice().sort((a,b)=>a-b)[Math.floor(list.length/2)];
const scanners=sources.map(source=>source.slice(source.indexOf('  function scanDocument('),source.indexOf('  function livePage(')));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),client=await page.context().newCDPSession(page);await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><title>Media benchmark</title><main>'+Array.from({length:1000},(_,i)=>'<a href="/resource/'+i+'">Public link '+i+'</a>').join('')+'</main>'}));
  await page.goto('https://media-benchmark.test/');
  const launch=[[],[]];
  for(let round=0;round<16;round++)for(const index of round%2?[1,0]:[0,1]){
   const time=await page.evaluate(source=>{document.querySelector('#nous-bookmarklet')?.dispatchEvent(new Event('nous:close'));const start=performance.now();(0,eval)(source);document.querySelector('#nous-bookmarklet').getBoundingClientRect();return performance.now()-start;},sources[index]);if(round>=5)launch[index].push(time);
  }
  await page.evaluate(()=>document.querySelector('#nous-bookmarklet').dispatchEvent(new Event('nous:close')));
  await page.evaluate(({scanners})=>{window.scanVersions=scanners.map(code=>new Function(code+';return scanDocument;')());const fragment=document.createDocumentFragment();for(let i=0;i<100;i++){const video=document.createElement('video');video.preload='none';video.setAttribute('data-src','/video/'+i+'.mp4?sig=a%2Bb#t=1');fragment.append(video);}for(let i=0;i<30;i++){const script=document.createElement('script');script.type='application/json';script.textContent=JSON.stringify({sources:[{file:'/hls/'+i+'.m3u8',type:'application/vnd.apple.mpegurl'}]});fragment.append(script);}document.querySelector('main').append(fragment);},{scanners});
  const scan=[[],[]],counts=[];
  for(let round=0;round<16;round++)for(const index of round%2?[1,0]:[0,1]){
   const value=await page.evaluate(index=>{const start=performance.now(),result=scanVersions[index](document,location.href,null);return {milliseconds:performance.now()-start,records:result.records.length,video:result.records.filter(row=>row.type==='Video').length};},index);if(round>=5)scan[index].push(value.milliseconds);counts[index]=value;
  }
  const module=fs.readFileSync(root+'/media/resolver.js','utf8');await page.evaluate('(()=>{'+module+';window.mediaCore=createNousMedia();})()');
  const parsed=[];
  for(let round=0;round<9;round++)parsed.push(await page.evaluate(async()=>{
   const hls='#EXTM3U\n'+Array.from({length:2000},(_,i)=>'#EXTINF:2,\nseg-'+i+'.ts').join('\n'),start=performance.now(),out=await mediaCore.parse(hls,'https://media-benchmark.test/live/index.m3u8','m3u8');return {milliseconds:performance.now()-start,refs:out.refs.length,segments:out.segmentCount,partial:out.partial};
  }));
  const capabilities=await page.evaluate(()=>{const video=document.createElement('video');return {mp4:video.canPlayType('video/mp4'),webm:video.canPlayType('video/webm'),mov:video.canPlayType('video/quicktime'),hls:mediaCore.native('m3u8'),dash:mediaCore.native('mpd'),mediaSource:!!window.MediaSource};});
  const sizes=[old,root].map(base=>Object.fromEntries(['Nous_Source.js','Nous_Bookmarklet.txt','Nous_Preview.html','chrome-extension/nous.js','chrome-extension/Nous-Chrome.zip'].map(file=>[file,fs.statSync(base+'/'+file).size])));
  console.log(JSON.stringify({method:'Headless Chromium, 390x844 mobile/touch emulation, 4x CPU throttle. Launch/scan: 5 warmups, 11 alternating measured samples. Launch includes synchronous layout, Content unopened, 1000 links; richer scan adds 100 deferred videos and 30 JSON player configurations. Parser: 2 warmups, 7 samples, 2000 HLS segments. No network assets read by the benchmark; not physical Safari, cold startup or a heap measurement.',node:process.version,browser:await browser.version(),beforeSourceSha256:crypto.createHash('sha256').update(sources[0]).digest('hex'),afterSourceSha256:crypto.createHash('sha256').update(sources[1]).digest('hex'),launchMedianMs:launch.map(median),richScanMedianMs:scan.map(median),richCounts:counts,hlsParseMedianMs:median(parsed.slice(2).map(row=>row.milliseconds)),hlsParseResult:parsed.at(-1),sizes,bookmarkletGzipBytes:[old,root].map(base=>zlib.gzipSync(fs.readFileSync(base+'/Nous_Bookmarklet.txt')).length),capabilities},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
