const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),crypto=require('node:crypto');
if(!process.env.NOUS_BASELINE){console.log('SKIP launch comparison: set NOUS_BASELINE to a known working Nous 2.0 source.');process.exit(0);}
const sources=[fs.readFileSync(process.env.NOUS_BASELINE,'utf8'),fs.readFileSync(path.join(__dirname,'..','Nous_Source.js'),'utf8')],median=list=>list.slice().sort((a,b)=>a-b)[Math.floor(list.length/2)];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><title>Launch comparison</title><main>'+Array.from({length:1000},(_,i)=>'<a href="/resource/'+i+'">Resource '+i+'</a>').join('')+'</main>'}));await page.goto('https://launch.test/');
  const times=[[],[]];
  for(let round=0;round<20;round++)for(const index of round%2?[1,0]:[0,1]){
   const elapsed=await page.evaluate(code=>{document.querySelector('#nous-bookmarklet')?.dispatchEvent(new Event('nous:close'));const start=performance.now();(0,eval)(code);document.querySelector('#nous-bookmarklet').getBoundingClientRect();return performance.now()-start;},sources[index]);
   if(round>=5)times[index].push(elapsed);
  }
  await page.evaluate(()=>document.querySelector('#nous-bookmarklet').dispatchEvent(new Event('nous:close')));
  console.log(JSON.stringify({method:'Headless desktop Chromium, mobile/touch viewport 390x844; 5 warmups, 15 alternating warmed samples on 1000 links, synchronous layout included, Content unopened, no CPU throttle. Baseline is known working 2.0 e8cdb7b because current-main bootstrap is broken. Not physical iPhone, cold launch or heap measurements.',baselineMedianMs:median(times[0]),currentMedianMs:median(times[1]),baselineSha256:crypto.createHash('sha256').update(sources[0]).digest('hex'),currentSha256:crypto.createHash('sha256').update(sources[1]).digest('hex')},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
