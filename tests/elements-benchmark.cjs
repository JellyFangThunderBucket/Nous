// Controlled local measurements, not physical-device timings or frame guarantees.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium}=require('playwright'),root=path.join(__dirname,'..'),source=fs.readFileSync(root+'/Nous_Source.js','utf8');
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),client=await page.context().newCDPSession(page);await client.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Elements benchmark</title><article id="article"><h1>Public document</h1>'+Array.from({length:3000},(_,i)=>'<p id="paragraph-'+i+'">Public paragraph '+i+' <strong>nested text</strong></p>').join('')+'</article>'}));await page.goto('https://elements-benchmark.test/');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>window.copiedMarkup=value}}));const samples=[];
 for(let round=0;round<7;round++){
  await page.evaluate(()=>document.querySelector('#nous-bookmarklet')?.dispatchEvent(new Event('nous:close')));await page.evaluate(source);
  const result=await page.evaluate(async()=>{
   const root=document.querySelector('#nous-bookmarklet').shadowRoot,q=id=>root.querySelector('#elements-'+id),now=()=>performance.now();let start=now();root.querySelector('#elementstab').click();q('tree').getBoundingClientRect();const openMs=now()-start;
   const find=async(value,mode)=>{q('find-mode').value=mode;q('find').value=value;const start=now();await new Promise(resolve=>{const observer=new MutationObserver(()=>{if(!q('search').disabled){observer.disconnect();resolve();}});observer.observe(q('search'),{attributes:true,attributeFilter:['disabled']});q('search').click();});q('tree').getBoundingClientRect();return now()-start;};
   const cssMs=await find('#paragraph-2600','css'),selected=q('selected').textContent,cssRows=q('tree').querySelectorAll('.elementsrow').length;
   start=now();q('copy').click();const copyMs=now()-start,copyCharacters=window.copiedMarkup.length;
   const textMs=await find('paragraph 2000','text'),status=q('status').textContent;
   return {openMs,cssMs,copyMs,textMs,selected,cssRows,copyCharacters,status};
  });assert.match(result.selected,/paragraph-2600/);assert(result.cssRows<=1200);assert(result.copyCharacters>30);assert.match(result.status,/matches/);if(round>=2)samples.push(result);
 }
 console.log(JSON.stringify({method:'Headless Chromium, 390x844 mobile/touch emulation, 4x CPU throttle, 3000 public paragraphs with nested strong elements (over 12000 DOM nodes), 2 warmups and 5 measured passes. Open includes synchronous layout; CSS/text selection includes async completion and layout. Each pass starts a fresh Nous instance. No network acquisition, physical Safari, cold-start or heap claim.',browser:await browser.version(),sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),mediansMs:Object.fromEntries(['openMs','cssMs','copyMs','textMs'].map(key=>[key,median(samples.map(row=>row[key]))])),lastResult:samples.at(-1),samples},null,2));
 await page.evaluate(()=>document.querySelector('#nous-bookmarklet')?.dispatchEvent(new Event('nous:close')));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
