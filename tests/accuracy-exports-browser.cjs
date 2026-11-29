const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),source=fs.readFileSync(root+'/Nous_Source.js','utf8');
const signed='https://assets.example/signed-video.mp4?AWSAccessKeyId=LEAK_AWS&hdnts=LEAK_HMAC&quality=a%2Bb#t=2';
const fixture=fs.readFileSync(root+'/tests/fixtures/accuracy/wikipedia.html','utf8').replace('</head>','<meta name="csrf-token" content="LEAK_CSRF"></head>').replace('</main>','<a href="'+signed.replaceAll('&','&amp;')+'">Signed video</a><a href="https://assets.example/public.woff2?weight=700&amp;subset=a%2Cb#font">Public font URL</a></main>');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});let checks=0;
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];let requests=0,downloads=0;page.on('pageerror',error=>errors.push(error.message));page.on('download',()=>downloads++);
   await page.route('**/*',route=>{requests++;route.fulfill({contentType:'text/html',body:fixture});});await page.goto('https://en.wikipedia.org/wiki/Browser_preservation?edition=a%2Bb#part');
   await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}));const before=requests;await page.evaluate(source);
   const q=selector=>page.locator('#nous-bookmarklet '+selector);await q('#find').fill('signed-video.mp4');
   await q('.copyitem').first().click();assert.equal(await page.evaluate(()=>window.copied),signed);checks++;
   await q('#copy').click();assert(!await page.evaluate(()=>window.copied.includes('LEAK_')));checks++;
   let download=page.waitForEvent('download');await q('#save').click();let file=await download,raw=fs.readFileSync(await file.path(),'utf8'),data=JSON.parse(raw);assert.equal(data.version,'2.1');assert.equal(data.entries.length,2);assert(!raw.includes('LEAK_'));assert(data.entries[0].value.includes('quality=a%2Bb#t=2'));assert.equal(data.sourcePageUrl,'https://en.wikipedia.org/wiki/Browser_preservation?edition=a%2Bb#part');checks++;
   await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw Error('Must not call unsupported share');}});});
   download=page.waitForEvent('download');await q('#basecamp').click();file=await download;raw=fs.readFileSync(await file.path(),'utf8');data=JSON.parse(raw);assert.equal(data.transfer.protocol,'nous-basecamp-v1');assert.equal(data.transfer.scope,'all-resources');assert(data.entries.length>1);assert(!raw.includes('LEAK_'));assert(data.entries.some(row=>row.value==='https://assets.example/public.woff2?weight=700&subset=a%2Cb#font'));checks++;
   await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async args=>{window.shared=await args.files[0].text();}});});
   await q('#basecamp').click();await page.waitForFunction(()=>window.shared);const shared=await page.evaluate(()=>window.shared);assert(!shared.includes('LEAK_'));assert.equal(JSON.parse(shared).transfer.protocol,'nous-basecamp-v1');checks++;
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw Error('Fixture share error');}}));download=page.waitForEvent('download');await q('#basecamp').click();file=await download;assert(!fs.readFileSync(await file.path(),'utf8').includes('LEAK_'));checks++;
   await page.evaluate(()=>history.pushState({},'','/messages/private-test'));download=page.waitForEvent('download');await q('#save').click();file=await download;data=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.equal(data.stats.complete,false);assert(data.stats.reasons.includes('restricted-source'));assert.equal(data.entries.length,0);await page.evaluate(()=>history.pushState({},'','/wiki/Browser_preservation?edition=a%2Bb#part'));checks++;
   const count=downloads;await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError');}}));await q('#basecamp').click();await page.waitForTimeout(100);assert.equal(downloads,count);checks++;
   await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:()=>new Promise((resolve,reject)=>window.rejectShare=reject)}));await q('#basecamp').click();await q('#close').click();await page.evaluate(()=>window.rejectShare(Error('Late failure')));await page.waitForTimeout(100);assert.equal(downloads,count);assert.equal(requests,before);assert.deepEqual(errors,[]);checks++;
   await page.evaluate(()=>{document.documentElement.setAttribute('data-private-page','true');document.querySelector('link[rel="canonical"]').href='https://en.wikipedia.org/members/PRIVATE_CANONICAL_ID';history.replaceState({},'','/members/PRIVATE_PAGE_ID');});await page.evaluate(source);
   download=page.waitForEvent('download');await q('#save').click();file=await download;raw=fs.readFileSync(await file.path(),'utf8');data=JSON.parse(raw);assert.equal(data.entries.length,0);assert(!raw.includes('PRIVATE_CANONICAL_ID'));assert(!raw.includes('PRIVATE_PAGE_ID'));checks++;
   await q('#close').click();await page.close();
  }
  console.log('Passed '+checks+' mobile/desktop legacy export and Base Camp checks: raw row Copy preserved, redacted bulk Copy/JSON/all-resource file/share, ordinary encoded URLs, retry/cancellation/close guards and zero discovery requests.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
