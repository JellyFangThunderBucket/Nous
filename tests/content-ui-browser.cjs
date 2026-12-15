const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),mode=process.env.NOUS_ENTRY||'source';
let code=fs.readFileSync(root+'/Nous_Source.js','utf8');
if(mode==='bookmarklet')code=decodeURIComponent(fs.readFileSync(root+'/Nous_Bookmarklet.txt','utf8').trim().slice(11));
if(mode==='preview')code=JSON.parse(fs.readFileSync(root+'/Nous_Preview.html','utf8').match(/const code=("(?:\\.|[^"\\])*");/)[1]);
if(mode==='chrome')code=fs.readFileSync(root+'/chrome-extension/nous.js','utf8');
const requests=[];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://test');requests.push(url.pathname+url.search);
 if(url.pathname==='/public.svg'){res.setHeader('Content-Type','image/svg+xml');res.end('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="70"><rect width="140" height="70" fill="#25745b"/></svg>');return;}
 const file=url.pathname==='/frame.html'?'frame':url.pathname==='/discussion.html'?'discussion':'article';
 if(url.pathname.startsWith('/api/')){res.setHeader('Content-Type','application/json');res.end('{}');return;}
 res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(root+'/tests/fixtures/content/'+file+'.html','utf8').replace('PORT',server.address().port));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const address='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});let checks=0;
 try{
  for(const [width,height,theme] of [[390,844,'light'],[320,640,'dark'],[1440,900,'light']]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto(address+'/article.html',{waitUntil:'networkidle'});
   await page.evaluate(theme=>{localStorage.setItem('__nous_preferences_v1',JSON.stringify({theme}));Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.contentCopied=text}});const Native=MutationObserver;window.contentObservers=0;window.contentObserverUpdates=0;window.MutationObserver=class extends Native{constructor(callback){super((...args)=>{if(this.fixtureNous)window.contentObserverUpdates++;callback(...args);});}observe(target,options){if(options.attributeFilter?.includes('datetime')&&!this.fixtureNous){this.fixtureNous=true;window.contentObservers++;}super.observe(target,options);}};},theme);
   const before=requests.length;await page.evaluate(code);const q=selector=>page.locator('#nous-bookmarklet '+selector);
   assert.equal(await page.evaluate(()=>window.contentObservers),0,'Content does not observe at launch');checks++;
   await q('#find').fill('public.svg');const resourceCount=await q('#items .item').count();await q('#contenttab').click();await q('#content-stats').filter({hasText:/records/}).waitFor();assert.equal(await q('#find').inputValue(),'');assert(await q('#contentpanel').isVisible());assert(await page.evaluate(()=>window.contentObservers)>0);checks++;
   const observerCount=await page.evaluate(()=>window.contentObservers);assert.equal(requests.length,before,'Content must not initiate network requests');assert.equal(await q('#find').getAttribute('aria-label'),'Search content');assert.match(await q('#total').innerText(),/records$/);
   await q('#find').fill('first public');assert.equal(await q('.contentrecord').count(),1);await q('.contentrecord summary').click();await q('.contentrecord .contentvalue').waitFor();const id=await q('.contentrecord').getAttribute('data-record-id');await q('.contentrecord button').filter({hasText:'Copy record'}).click();const copied=JSON.parse(await page.evaluate(()=>window.contentCopied));assert.equal(copied.version,'2.6.1');assert(copied.entries[0].parentId);assert.equal(copied.entries[0].value,'The first public paragraph with a cited source.');assert(copied.entries[0].sourceElement.includes('#first'));checks++;
   await page.evaluate(()=>document.querySelector('#first').textContent='The first public paragraph changed.');await q('.contentvalue').filter({hasText:'The first public paragraph changed.'}).waitFor();assert.equal(await q('.contentrecord').getAttribute('data-record-id'),id);assert(await q('.contentrecord').evaluate(el=>el.open));assert.equal(await page.evaluate(()=>window.contentObservers),observerCount,'Incremental updates reuse document/shadow observers');checks++;
   await q('#find').fill('');await q('#content-category').selectOption('Media');assert(await q('.contentrecord').count()>0);await q('#content-copy').click();assert((await page.evaluate(()=>window.contentCopied)).includes('Category: Media'));checks++;
   await q('#content-category').selectOption('all');
   for(const format of ['json','text','markdown','csv','tsv']){
    await q('#content-export').click();const dialog=q('.contentexport');await q('#content-export-format').selectOption(format);
    const downloaded=page.waitForEvent('download');await q('#content-export-download').click();const download=await downloaded,output=fs.readFileSync(await download.path(),'utf8');
    assert.equal(download.suggestedFilename(),'nous-content.'+({text:'txt',markdown:'md'}[format]||format));assert(!output.includes('TEST_CSRF_SECRET'));assert(!output.includes('TEST_JSONLD_SECRET'));assert(!output.includes('PRIVATE_CHAT_BODY'));assert(!output.includes('TEST_AUTH_SECRET'));assert(output.includes('public paragraph'));assert(await dialog.count()===0);checks++;
   }
   await q('#content-export').click();await q('#content-export-technical').check();const allDownload=page.waitForEvent('download');await q('#content-export-download').click();const all=JSON.parse(fs.readFileSync(await (await allDownload).path(),'utf8'));assert(all.entries.some(row=>row.kind==='resource'));assert(!JSON.stringify(all).includes('PRIVATE_SYNC_123'));assert(!JSON.stringify(all).includes('TEST_AUTH_SECRET'));checks++;
   await q('#content-capture').click();await q('#notice').filter({hasText:/captured locally/}).waitFor();await q('.contentcollection summary').click();const saved=page.waitForEvent('download');await q('#content-collection').click();const savedFile=await saved,collection=fs.readFileSync(await savedFile.path(),'utf8');assert.equal(JSON.parse(collection).captures.length,1);assert(!collection.includes('TEST_AUTH_SECRET'));checks++;
   await q('#content-history').selectOption('combined');assert(await q('.contentrecord').count()>0);await q('#content-clear').click();assert.equal(await q('#content-history option').count(),2);await q('#content-file').setInputFiles({name:'collection.json',mimeType:'application/json',buffer:Buffer.from(collection)});await q('#notice').filter({hasText:/saved captures available/}).waitFor();assert.equal(await q('#content-history option').count(),3);checks++;
   await q('#content-pages').fill('1');await q('#content-limit').fill('10');await q('#content-bytes').fill('0.1');await q('#content-limits-save').click();const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('__nous_content_captures_v2')));assert(stored.captures[0].records.length<=10);checks++;
   await q('.contentcollection summary').click();await q('#content-history').selectOption('current');await q('#content-live').uncheck();await page.evaluate(()=>document.querySelector('#first').textContent='Manual rescan public paragraph.');await q('#content-rescan').click();await q('#content-records').filter({hasText:/Manual rescan public paragraph/}).waitFor();checks++;
   if(process.env.NOUS_ARTIFACT_DIR&&width===390)await page.screenshot({path:path.join(process.env.NOUS_ARTIFACT_DIR,'content-'+mode+'.png')});
   await q('#contenttab').click();assert.equal(await q('#find').inputValue(),'public.svg');assert.equal(await q('#find').getAttribute('aria-label'),'Search resources');assert.match(await q('#total').innerText(),/found$/);assert.equal(await q('#items .item').count(),resourceCount);assert(await q('#items').isVisible());checks++;
   await q('#contenttab').click();await q('#content-export').click();await page.keyboard.press('Escape');assert.equal(await q('.contentexport').count(),0);assert(await q('#contentpanel').isVisible());await q('#settingstab').click();assert(await q('#contentpanel').isHidden());await q('#settingstab').click();assert(await q('#items').isVisible());checks++;
   await q('#contenttab').click();const closeRevision=await page.evaluate(()=>window.contentObserverUpdates);await q('#close').click();await page.evaluate(()=>document.querySelector('#first').textContent='After closing inspector');await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>window.contentObserverUpdates),closeRevision);assert.deepEqual(errors,[]);checks++;
   await page.close();
  }
  console.log('Passed '+checks+' Content UI checks ('+mode+') at mobile/desktop sizes: lazy activation, search/category/record copy, stable live expansion, all exports/redaction, history/import/limits, rescan, filters/settings restoration and cleanup.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
