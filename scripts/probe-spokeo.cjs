// Optional live development probe. Never used by the bookmarklet or extension.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
if(process.env.NOUS_LIVE_SPOKEO!=='1'){console.log('SKIP: set NOUS_LIVE_SPOKEO=1 for ordinary public Spokeo navigation. No login, search or challenge interaction.');process.exit(0);}
const source=fs.readFileSync(path.join(__dirname,'../content/engine.js'),'utf8');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']}),observations=[];
 try{for(const requestedUrl of ['https://www.spokeo.com/','https://www.spokeo.com/about']){const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const observation={requestedUrl,capturedAt:new Date().toISOString()};
  try{const response=await page.goto(requestedUrl,{waitUntil:'domcontentloaded',timeout:20000});observation.httpStatus=response?.status();}
  catch(error){observation.outcome='navigation-unavailable';observation.error=String(error.message).split('\n')[0];observations.push(observation);await page.close();continue;}
  try{await page.evaluate('(()=>{'+source+';window.probe=createNousContent({window,getContext:()=>({doc:document,url:location.href})});probe.setActive(true);})()');await page.waitForTimeout(2000);await page.evaluate(()=>Promise.race([probe.whenIdle(),new Promise(resolve=>setTimeout(resolve,5000))]));
   Object.assign(observation,await page.evaluate(()=>{const state=probe.state(),title=state.records.find(row=>row.kind==='page-title'),before=probe.collection().captures.length;let captureError='';try{probe.capture();}catch(error){captureError=error.code||error.message;}return {outcome:'document-inspected',sourceUrl:location.href,titleProvenance:title?{sourceDocumentUrl:title.sourceDocumentUrl,sourceElement:title.sourceElement}:null,records:state.records.length,diagnostics:probe.collection().diagnostics,capturesBefore:before,capturesAfter:probe.collection().captures.length,captureError};}));}
  catch(error){observation.outcome='inspection-unavailable';observation.error=String(error.message).split('\n')[0];}
  observations.push(observation);await page.close();}}
 finally{await browser.close();}console.log(JSON.stringify({scope:'Ordinary public homepage/about navigation; no login, people searches, profiles, challenge interaction, user-agent spoofing or access-control changes. Aggregate counts/provenance only, no webpage text exported.',browser:'Chromium mobile/touch emulation; not physical Safari',observations},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
