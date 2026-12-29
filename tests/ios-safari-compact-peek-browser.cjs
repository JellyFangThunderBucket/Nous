const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),playwright=require('playwright');
const inline=require('./developer-interface.cjs').inline,root=path.join(__dirname,'..'),kind=process.env.NOUS_BROWSER||'chromium',before=!!process.env.NOUS_BASELINE;
const code=fs.readFileSync(process.env.NOUS_BASELINE||root+'/ios-safari/Extension/Resources/nous.js','utf8'),checks=[],measurements=[];
const url='https://peek.test/destination?signature=public-a%2Bb&quality=hd#chapter';
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Compact Peek</title><style>body{margin:0;min-height:2000px;font:16px system-ui}main{padding:16px}a{display:block}</style><main><h1>Resource inspection</h1><a href="'+url+'">Destination resource</a><img src="/poster.svg" alt="Poster resource">'+Array.from({length:100},(_,i)=>'<a href="/item-'+i+'">Item '+i+'</a>').join('')+'</main>';
async function check(name,fn){await fn();checks.push(name);console.log('PASS '+name);}
(async()=>{const browser=await playwright[kind].launch(kind==='chromium'?{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']}:{headless:true});try{
 for(const [width,height]of before?[[390,844]]:[[320,568],[390,844],[844,390]])for(const theme of before?['light']:['light','dark','dracula'])for(const mode of before?['developer']:['standard','developer']){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));
  await page.context().route('https://peek.test/**',r=>r.fulfill({contentType:r.request().url().includes('.svg')?'image/svg+xml':'text/html',body:r.request().url().includes('.svg')?'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect width="120" height="60" fill="#70cfb8"/></svg>':r.request().url().includes('/destination')?'<!doctype html><title>Destination page</title><main style="min-height:2000px;padding:16px"><h1>Previewed document</h1><p>The preview gets the recovered header space.</p><a href="/inside">Inside destination link</a></main>':fixture}));
  await page.goto('https://peek.test/');await page.evaluate(prefs=>{localStorage.setItem('__nous_preferences_v1',JSON.stringify(prefs));Object.defineProperty(navigator,'clipboard',{value:{writeText:text=>{window.copied=text;return Promise.resolve();}}});},{theme,interfaceMode:mode,focusEditor:false});await page.evaluate(inline(code));
  const q=s=>page.locator('#nous-bookmarklet '+s);await q('#find').fill('Destination resource');await q('.resource').first().click();await q('#previewcanvas iframe').waitFor();
  const frame=await(await q('#previewcanvas iframe').elementHandle()).contentFrame();await frame.waitForLoadState();
  const measure=await q('#viewer').evaluate(v=>{const b=v.getBoundingClientRect(),c=v.querySelector('#previewcanvas').getBoundingClientRect();return{headerPixels:c.y-b.y,canvasPixels:c.height,viewerPixels:b.height,children:[...v.children].map(n=>({id:n.id,cls:n.className,height:n.getBoundingClientRect().height,hidden:n.hidden}))};});measurements.push({width,height,theme,mode,...measure});
  if(process.env.NOUS_ARTIFACT_DIR&&width===390&&theme==='light'&&mode==='developer'){fs.mkdirSync(process.env.NOUS_ARTIFACT_DIR,{recursive:true});await page.screenshot({path:path.join(process.env.NOUS_ARTIFACT_DIR,before?'peek-before.png':'peek-after.png')});}
  if(before){await page.close();continue;}
  await check(width+' '+theme+'/'+mode+': compact strip and comfortable actions fit',async()=>{
   assert(measure.headerPixels<=52,JSON.stringify(measure));assert(await q('#previewdetails').isHidden());
   for(const id of ['#previewinfo','#previewcopy','#previewopen','#inspectpage','#previewclose']){const b=await q(id).boundingBox();assert(b&&b.width>=44&&b.height>=44&&b.x>=0&&b.x+b.width<=width+1,JSON.stringify({id,b,width}));}
   assert.equal(await q('#previewaddress').innerText(),url);assert.equal(await q('#inspectpage').getAttribute('aria-label'),'Inspect this page');
  });
  await check(width+' '+theme+'/'+mode+': exact copying and optional source evidence',async()=>{
   await q('#previewcopy').click();assert.equal(await page.evaluate(()=>window.copied),url);
   await q('#previewinfo').tap();assert.equal(await q('#previewinfo').getAttribute('aria-expanded'),'true');assert(await q('#previewdetails').isVisible());assert.equal(await q('#previewfulladdress').innerText(),url);assert.match(await q('#previewkind').innerText(),/Links.*Destination resource/);assert.match(await q('#previewprovenance').innerText(),/confidence/);
   const details=await q('#previewdetails').boundingBox(),close=await q('#previewclose').boundingBox();assert(details.y+details.height<=height+1);assert(close.y+close.height<=height+1);
   await q('#previewinfo').press('Escape');assert(await q('#previewdetails').isHidden());assert(await q('#viewer').isVisible());assert.equal(await q('#previewinfo').getAttribute('aria-expanded'),'false');
  });
  if(width===390&&theme==='light'&&mode==='developer'){
   await check('Compact header retains Open, inspection, resizing, independent scrolling and selection',async()=>{
    const popup=page.waitForEvent('popup');await q('#previewopen').click();const opened=await popup;await opened.waitForLoadState();assert.equal(opened.url(),url);await opened.close();
    const h=await q('#viewer').evaluate(n=>n.clientHeight);await q('#previewgrab').press('ArrowUp');assert((await q('#viewer').evaluate(n=>n.clientHeight))>h);
    await q('#find').fill('');await q('#items').evaluate(n=>n.scrollTop=120);const top=await q('#items').evaluate(n=>n.scrollTop);await frame.evaluate(()=>scrollTo(0,120));assert.equal(await q('#items').evaluate(n=>n.scrollTop),top);assert((await frame.evaluate(()=>scrollY))>0);
    await q('#previewinfo').click();await q('#find').fill('Poster resource');await q('.resource').filter({hasText:'Poster resource'}).click();assert(await q('#previewdetails').isHidden());assert(await q('#inspectpage').isHidden());assert(await q('.imagestage img').isVisible());
    await q('#find').fill('Destination resource');await q('.resource').first().click();await q('#inspectpage').click();await q('#inspectback').waitFor();assert(await q('#inspectback').isVisible());assert(await q('.resource').filter({hasText:'Inside destination link'}).isVisible());await q('#inspectback').click();assert(await q('#inspectback').isHidden());assert.equal(await q('#find').inputValue(),'Destination resource');
   });
  }
  await q('#previewclose').click();assert(await q('#viewer').isHidden());await q('.resource').first().click();assert(await q('#previewdetails').isHidden());await q('#close').click();assert.equal(await page.locator('#nous-bookmarklet').count(),0);assert.deepEqual(errors,[]);await page.close();
 }
 console.log(JSON.stringify({before,browser:kind,passed:checks.length,measurements,limits:'Touch/viewport emulation; physical iPhone Safari layout, keyboard and gesture validation remain separate.'},null,2));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
