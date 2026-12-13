const developerScript=require('./developer-interface.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.join(__dirname,'..'),fixtures=root+'/tests/fixtures/media',mode=process.env.NOUS_ENTRY||'source';
const source=fs.readFileSync(root+'/Nous_Source.js','utf8'),core=fs.readFileSync(root+'/media/resolver.js','utf8'),content=fs.readFileSync(root+'/content/engine.js','utf8');
const scanner=source.slice(source.indexOf('  function scanDocument('),source.indexOf('  function livePage('));
const entry=mode==='bookmarklet'?decodeURIComponent(fs.readFileSync(root+'/Nous_Bookmarklet.txt','utf8').trim().slice(11)):mode==='preview'?JSON.parse(fs.readFileSync(root+'/Nous_Preview.html','utf8').match(/const code=("(?:\\.|[^"\\])*");/)[1]):mode==='chrome'?fs.readFileSync(root+'/chrome-extension/nous.js','utf8'):source;
const requests=[],checks=[];let address;
const contentType=name=>({mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',m3u8:'application/vnd.apple.mpegurl',mpd:'application/dash+xml',m4s:'video/iso.segment',ts:'video/mp2t'})[path.extname(name).slice(1)]||'application/octet-stream';
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://fixture');requests.push(url.pathname+url.search);
 if(url.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(fixtures+'/discovery.html','utf8').replace('__PORT__',server.address().port));return;}
 if(url.pathname==='/player'||url.pathname==='/blocked-player'){res.setHeader('Content-Type','text/html');res.end('<title>Existing player</title><video preload="none" data-src="/media/frame.mp4"></video>');return;}
 if(url.pathname==='/manifests/expired.m3u8'){res.writeHead(403);res.end('Expired fixture');return;}
 if(url.pathname==='/manifests/slow.m3u8'){setTimeout(()=>{res.setHeader('Content-Type','application/vnd.apple.mpegurl');res.end('#EXTM3U\n#EXTINF:1,\nlate.ts\n');},500);return;}
 if(url.pathname==='/manifests/oversize.m3u8'){res.setHeader('Content-Length',600000);res.end('#EXTM3U\n'+'#'.repeat(599992));return;}
 if(url.pathname==='/media/unsupported.avi'){res.setHeader('Content-Type','video/x-msvideo');res.end('Not a supported media file');return;}
 if(url.pathname.startsWith('/manifests/')||url.pathname.startsWith('/media/')){
  let name=url.pathname.startsWith('/manifests/')?url.pathname.slice(11):url.pathname.slice(7);
  if(['extensionless','deferred','lazy-endpoint','frame.mp4','srcdoc.mp4','timed.webm'].includes(name))name=name==='timed.webm'?'clip.webm':'clip.mp4';
  const file=path.resolve(fixtures,name);
  if(file.startsWith(path.resolve(fixtures)+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile()){
   const bytes=fs.readFileSync(file),range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);res.setHeader('Content-Type',contentType(file));res.setHeader('Accept-Ranges','bytes');
   if(range){const start=Number(range[1]),end=Math.min(bytes.length-1,range[2]?Number(range[2]):bytes.length-1);res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);res.setHeader('Content-Length',end-start+1);res.end(bytes.subarray(start,end+1));}
   else{res.setHeader('Content-Length',bytes.length);res.end(bytes);}return;
  }
 }
 res.writeHead(404);res.end('Unavailable fixture');
});
async function test(name,run){await run();checks.push(name);}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));address='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(address+'/fixture',{waitUntil:'networkidle'});
  await page.evaluate('(()=>{'+core+';window.createNousMedia=createNousMedia;window.mediaCore=createNousMedia();})()');
  const master=fs.readFileSync(fixtures+'/master.m3u8','utf8'),playlist=fs.readFileSync(fixtures+'/media.m3u8','utf8'),mpd=fs.readFileSync(fixtures+'/presentation.mpd','utf8');
  await test('HLS quality, codec, audio/subtitle groups and relative signed URLs',async()=>{
   const result=await page.evaluate(async({text,url})=>mediaCore.parse(text,url,'m3u8'),{text:master,url:address+'/manifests/master.m3u8?sig=parent#fragment'});
   assert.equal(result.refs.filter(row=>row.kind==='variant').length,2);assert(result.refs.some(row=>row.kind==='audio'&&row.language==='en'));assert(result.refs.some(row=>row.kind==='subtitles'));
   assert(result.tracks.some(row=>row.type==='CLOSED-CAPTIONS'&&row.instreamId==='CC1'));
   assert(result.refs.some(row=>row.url===address+'/manifests/variants/low.m3u8?quality=a%2Bb#start'&&row.codecs==='avc1.42E01E,mp4a.40.2'));
   assert(!result.refs.some(row=>row.url.includes('sig=parent')));
  });
  await test('HLS segments, init ranges, encryption declarations and no key reads',async()=>{
   const before=requests.length,result=await page.evaluate(async({text,url})=>mediaCore.parse(text,url,'m3u8'),{text:playlist,url:address+'/manifests/media.m3u8'});
   assert.equal(result.segmentCount,3);assert.equal(result.live,false);assert.equal(result.encryption[0].method,'AES-128');assert.equal(result.encryption[0].uri,address+'/keys/key.bin?sig=PRIVATE_KEY_TOKEN');assert(result.refs.some(row=>row.kind==='initialization'&&row.range==='500@0'));assert.equal(requests.length,before);
  });
  await test('DASH inherited templates, timeline/number formatting, tracks, ranges, DRM and single files',async()=>{
   const result=await page.evaluate(async({text,url})=>mediaCore.parse(text,url,'mpd'),{text:mpd,url:address+'/manifests/presentation.mpd'});
   assert.equal(result.representations.length,5);assert(result.refs.some(row=>row.url===address+'/media/clear/video-v1-00007.m4s?sig=a%2Bb#part'));assert(result.refs.some(row=>row.url===address+'/media/clear/high-1000.m4s'));
   assert(result.refs.some(row=>row.url===address+'/media/clear/init-v2.m4s'));assert(result.refs.some(row=>row.representationId==='a1'&&row.range==='0-100'));assert(result.refs.some(row=>row.kind==='file'&&row.url.includes('/media/clip.mp4?edition=a%2Bb#t=0.1')));
   assert(result.encryption.some(row=>row.scheme.includes('edef8ba9')));assert(result.representations.some(row=>row.segmentBase?.indexRange==='0-200'));
  });
  await test('Malformed manifests, DTD rejection and missing declarations are explicit',async()=>{
   for(const [text,format] of [['<html>Error</html>','m3u8'],['<MPD><Period></MPD>','mpd'],['<!DOCTYPE MPD SYSTEM "https://invalid.test/x"><MPD/>','mpd']])await assert.rejects(page.evaluate(({text,format})=>mediaCore.parse(text,'https://manifest.test/root',format),{text,format}));
   const missing=await page.evaluate(()=>mediaCore.parse('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n','https://manifest.test/root.m3u8','m3u8'));assert(missing.partial&&missing.warnings.some(text=>text.includes('following URI')));
  });
  await test('Segment MIME declarations remain supporting evidence without file extensions',async()=>{
   const values=await page.evaluate(()=>['video/mp2t','video/iso.segment'].map(mime=>mediaCore.describe('/endpoint','https://manifest.test/',mime,false)));assert(values.every(value=>value.mediaKind==='segment'));assert.deepEqual(values.map(value=>value.format),['ts','m4s']);
  });
  await test('Large/live manifests yield and bound reference expansion',async()=>{
   const result=await page.evaluate(async()=>{
    let yielded=false;setTimeout(()=>yielded=true,0);const list='#EXTM3U\n'+Array.from({length:2000},(_,i)=>'#EXTINF:1,\n'+i+'.ts').join('\n');const parsed=await mediaCore.parse(list,'https://manifest.test/live/index.m3u8','m3u8');return {yielded,count:parsed.refs.length,segments:parsed.segmentCount,partial:parsed.partial};
   });assert(result.yielded&&result.partial);assert.equal(result.count,256);assert.equal(result.segments,2000);
   const open=await page.evaluate(()=>mediaCore.parse('<MPD xmlns="urn:mpeg:dash:schema:mpd:2011" type="dynamic"><Period><AdaptationSet><SegmentTemplate media="s-$Time$.m4s"><SegmentTimeline><S d="1" r="-1"/></SegmentTimeline></SegmentTemplate><Representation id="x"/></AdaptationSet></Period></MPD>','https://manifest.test/root.mpd','mpd'));assert(open.partial);assert(open.refs.length<=256);
  });
  await test('Data decoding is exact, bounded, asynchronous and rejects active MIME types',async()=>{
   const result=await page.evaluate(async()=>{
    const a=await mediaCore.data('data:video/mp4,%00%ff+%23#t=1'),b=await mediaCore.data('data:video/mp4;base64,AAAA#t=1');return {a:[...a.bytes],b:[...b.bytes]};
   });assert.deepEqual(result,{a:[0,255,43,35],b:[0,0,0]});
   for(const data of ['data:text/html;base64,PGgxPng8L2gxPg==','data:video/mp4;base64,%%%%','data:video/mp4,%GG','data:video/mp4;base64,'+'A'.repeat(2800000)])await assert.rejects(page.evaluate(data=>mediaCore.data(data),data));
   const yielded=await page.evaluate(async()=>{let tick=false;setTimeout(()=>tick=true,0);const out=await mediaCore.data('data:video/mp4;base64,'+btoa('a'.repeat(140000)));return tick&&out.size===140000;});assert(yielded);
  });
  await test('Streaming reads cancel over-limit bodies and preserve browser credential rules',async()=>{
   const result=await page.evaluate(async(code)=>{
    let cancelled=0,opts;const native=createNousMedia({fetch:async(url,options)=>{opts=options;return {ok:true,url,headers:new Headers(),body:new ReadableStream({start(controller){controller.enqueue(new Uint8Array(500000));controller.enqueue(new Uint8Array(50000));},cancel(){cancelled++;}})};}});
    let error='';try{await native.read('https://manifest.test/large');}catch(value){error=value.message;}return {cancelled,credentials:opts.credentials,mode:opts.mode,error};
   },core);assert.equal(result.cancelled,1);assert.equal(result.credentials,'same-origin');assert.equal(result.mode,'cors');assert(result.error.includes('512 KiB'));
  });
  await test('Blob range inspection reports total size without reading the complete object',async()=>{
   const result=await page.evaluate(async()=>{const bytes=new Uint8Array(20000);bytes.set([0,0,0,16,102,116,121,112,105,115,111,109]);const url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));try{return await mediaCore.read(url,null,true);}finally{URL.revokeObjectURL(url);}});assert.equal(result.objectKind,'Blob');assert.equal(result.size,20000);
  });
  const b64=fs.readFileSync(fixtures+'/clip.mp4').toString('base64');
  await page.evaluate(({b64})=>{
   const bytes=Uint8Array.from(atob(b64),char=>char.charCodeAt(0)),blob=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));window.pageBlob=blob;document.querySelector('#blob').src=blob;
   const dead=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));URL.revokeObjectURL(dead);document.querySelector('#revoked').src=dead;window.deadBlob=dead;
   if(window.MediaSource){const mse=new MediaSource();window.pageMSE=mse;window.mseURL=URL.createObjectURL(mse);document.querySelector('#mse').src=mseURL;document.querySelector('#mse').mediaSource=mse;const opaque=document.createElement('video');opaque.id='opaque-mse';opaque.preload='none';opaque.src=URL.createObjectURL(new MediaSource());opaque.blob=new Blob([bytes]);window.opaqueMSE=opaque.src;document.body.append(opaque);}
   document.querySelector('#inline').setAttribute('data-src','data:video/mp4;base64,'+b64+'#t=0.1');
   document.querySelector('#shadow').attachShadow({mode:'open'}).innerHTML='<video preload="none" data-src="/media/shadow.mp4"></video>';
   const config={sources:[{src:'/media/object-config',type:'video/mp4'}]};Object.defineProperty(config,'url',{get(){window.configGetterExecuted=true;return '/media/UNSAFE.mp4';}});document.querySelector('#object-player').playerConfig=config;
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>window.mediaCopied=value}});
   window.revokedByInspector=[];const revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=url=>{revokedByInspector.push(url);revoke(url);};
  },{b64});
  await page.evaluate(()=>fetch('/media/timed.webm').then(response=>response.arrayBuffer()));
  await test('All discovery sources merge exact URLs without executing configuration',async()=>{
   await page.evaluate('(()=>{'+scanner+';window.mediaScan=scanDocument(document,location.href,performance);})()');
   const rows=await page.evaluate(()=>mediaScan.records.filter(row=>row.type==='Video'));
   for(const suffix of ['/media/clip.webm','/media/clip.mov','/media/lazy-endpoint','/media/deferred?format=mp4','/media/extensionless','/media/frame.mp4','/media/srcdoc.mp4','/media/shadow.mp4','/media/object-config','/media/timed.webm'])assert(rows.some(row=>row.value===address+suffix),suffix);
   assert(rows.some(row=>row.value===address+'/media/clip.mp4?literal=a%2Bb&q=2#t=0.1'));assert(rows.some(row=>row.value==='https://cdn.example/encoded.mp4?sig=a%2Bb#frag'&&row.encoded));
   assert(rows.some(row=>row.inline&&row.value.endsWith('#t=0.1')));assert(rows.some(row=>row.mediaKind==='player'));assert(rows.some(row=>row.mediaKind==='segment'));
   assert(!rows.some(row=>/PRIVATE_|audio-only|schema\.org|poster\.mp4|UNSAFE/.test(row.value)),JSON.stringify(rows.filter(row=>/PRIVATE_|audio-only|schema\.org|poster\.mp4|UNSAFE/.test(row.value))));
   assert.equal(await page.evaluate(()=>!!window.extractedScriptExecuted||!!window.configGetterExecuted),false);
   assert.equal(rows.filter(row=>row.value===address+'/media/clip.mp4?sig=a%2Bb&quality=1#t=0.1').length,1);
  });
  await test('Inline discovery and configuration samples have explicit aggregate limits',async()=>{
   const result=await page.evaluate('(()=>{'+scanner+';const nodes=[];for(let i=0;i<10;i++){const el=document.createElement("video");el.preload="none";el.setAttribute("data-src","data:video/mp4;base64,AAAA#"+i);document.body.append(el);nodes.push(el);}const result=scanDocument(document,location.href,performance);nodes.forEach(node=>node.remove());return {limited:result.mediaLimited,count:result.records.filter(row=>row.inline).length};})()');assert(result.limited);assert(result.count<=8);
  });
  await test('Only the active URL inherits page playback evidence',async()=>{
   const result=await page.evaluate('(()=>{'+scanner+';const video=document.createElement("video");video.preload="none";video.src="/media/active.mp4";video.setAttribute("data-src","/media/inactive.mp4");Object.defineProperty(video,"currentSrc",{value:new URL("/media/active.mp4",location.href).href});Object.defineProperty(video,"readyState",{value:2});document.body.append(video);const rows=scanDocument(document,location.href,performance).records;video.remove();return {active:rows.find(row=>row.type==="Video"&&row.value.endsWith("/active.mp4")).observed,inactive:rows.find(row=>row.type==="Video"&&row.value.endsWith("/inactive.mp4")).observed};})()');assert(result.active);assert.equal(result.inactive,false);
  });
  await test('Player-object sampling bounds serialization before creating JSON text',async()=>{
   const result=await page.evaluate('(()=>{'+scanner+';const el=document.createElement("div");el.setAttribute("data-player","");el.playerConfig={sources:Array.from({length:26},()=>({url:"/"+ "x".repeat(100000)}))};document.body.append(el);const original=JSON.stringify;let largest=0;JSON.stringify=function(...args){const text=original.apply(this,args);largest=Math.max(largest,text.length);return text;};let result;try{result=scanDocument(document,location.href,performance);}finally{JSON.stringify=original;el.remove();}return {largest,limited:result.mediaLimited};})()');assert(result.limited);assert(result.largest<1000000);
  });
  const beforeLaunch=requests.length;await page.evaluate(developerScript(entry));
  const q=selector=>page.locator('#nous-bookmarklet '+selector),tab=name=>q('#tabs .tab').filter({hasText:new RegExp('^'+name+'[0-9]+$')});
  await tab('Video').click();
  async function peek(query){await q('#find').fill(query);await q('#items .resource').first().click();await q('.mediapanel').waitFor();}
  const action=name=>q('.mediapanel>.contenttools .actionpill').filter({hasText:new RegExp('^'+name+'$')});
  await test('Opening and selecting media do not fetch or initiate playback',async()=>{
   await peek('clip.mp4?sig=a%2Bb&quality=1');assert.equal(requests.length,beforeLaunch);assert.equal(await q('video').count(),0);assert.equal(await q('audio').count(),0);
   await q('#previewcopy').click();assert.equal(await page.evaluate(()=>mediaCopied),address+'/media/clip.mp4?sig=a%2Bb&quality=1#t=0.1');
  });
  await test('MP4 native metadata and actual playback, without autoplay',async()=>{
   await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();assert(await q('#media-metadata').innerText().then(text=>text.includes('"width": 96')));assert(await q('video').evaluate(el=>el.paused));
   await q('video').evaluate(el=>el.play());await q('#previewfoot').filter({hasText:/Playback started/}).waitFor();assert(await q('video').evaluate(el=>el.currentTime>=0&&!el.paused));await q('video').evaluate(el=>el.pause());
  });
  await test('WebM and MOV metadata and actual playback',async()=>{
   for(const file of ['clip.webm','clip.mov']){await peek(file);await action('Inspect').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();assert(await q('#media-metadata').innerText().then(text=>text.includes('"height": 64')));await q('video').evaluate(el=>el.play());await q('#media-status').filter({hasText:/Playback started/}).waitFor();await q('video').evaluate(el=>el.pause());}
  });
  await test('Native HLS capability gating and real clear-stream playback when advertised',async()=>{
   await peek('clear/index.m3u8');const advertised=await page.evaluate(()=>createNousMedia().native('m3u8'));assert.equal(await action('Preview').isEnabled(),advertised);
   if(advertised){await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();assert(await q('video').evaluate(el=>el.paused&&el.videoWidth===96));await q('video').evaluate(el=>el.play());await q('#media-status').filter({hasText:/Playback started/}).waitFor();await q('video').evaluate(el=>el.pause());}
  });
  await test('Manifest inspection fetches one manifest and no tracks, segments, keys or licenses',async()=>{
   await peek('master.m3u8?sig');const before=requests.length;await action('Inspect manifest').click();await q('#media-status').filter({hasText:/HLS declarations inspected/}).waitFor();assert.equal(requests.length,before+1);
   await q('#media-references summary').filter({hasText:/Variants/}).click();await q('#media-references .contentvalue').filter({hasText:'variants/low.m3u8'}).waitFor();assert(await q('#media-references .contentvalue').allTextContents().then(values=>values.includes(address+'/manifests/variants/low.m3u8?quality=a%2Bb#start')));
   const link=q('#media-references .mediaref').filter({hasText:'low.m3u8'});await link.getByRole('button',{name:'Copy URL',exact:true}).click();assert.equal(await page.evaluate(()=>mediaCopied),address+'/manifests/variants/low.m3u8?quality=a%2Bb#start');
  });
  await test('Sources displays/copies the selected raw manifest and returns to ordinary HTML',async()=>{
   await action('Sources').click();assert.equal(await q('#sourcecode').innerText(),master);await q('#sourcecopy').click();assert.equal(await page.evaluate(()=>mediaCopied),master);
   await q('#sourcestab').click();await q('#sourcestab').click();assert((await q('#sourcecode').innerText()).includes('Public media preservation'));assert(!(await q('#sourcecode').innerText()).includes('id="nous-bookmarklet"'));await q('#sourcestab').click();await tab('Video').click();
  });
  await test('Segments associate only with exact inspected declarations and cannot preview as full videos',async()=>{
   await peek('manifests/media.m3u8');await action('Inspect manifest').click();await q('#media-status').filter({hasText:/HLS declarations inspected/}).waitFor();
   await action('Copy details').click();assert(!(await page.evaluate(()=>mediaCopied)).includes('PRIVATE_KEY_TOKEN'));
   await peek('clear/chunk-stream0-00001.m4s');assert(await action('Preview').isDisabled());assert((await q('#media-metadata').innerText()).includes('Exact manifest URI declaration'));assert.equal(await q('video').count(),0);
   await peek('opaque-fragment');assert(await action('Preview').isDisabled());assert((await q('#media-metadata').innerText()).includes('Exact manifest URI declaration'));
  });
  await test('DASH representations are inspectable without pretending MSE supplies a DASH player',async()=>{
   await peek('presentation.mpd');await action('Inspect manifest').click();await q('#media-status').filter({hasText:/DASH declarations inspected/}).waitFor();assert((await q('#media-metadata').innerText()).includes('avc1.42E01E'));const advertised=await page.evaluate(()=>createNousMedia().native('mpd'));assert.equal(await action('Preview').isEnabled(),advertised);
   await q('#media-references summary').filter({hasText:/Variants/}).click();const row=q('.mediaref').filter({hasText:'clip.mp4?edition'});await row.getByRole('button',{name:'Peek',exact:true}).click();await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();
  });
  await test('Readable Blob preview is local and page-owned URLs survive closing',async()=>{
   const blob=await page.evaluate(()=>pageBlob);await peek(blob);await action('Inspect').click();await q('#media-status').filter({hasText:/Readable ordinary Blob/}).waitFor();await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();await q('#previewclose').click();assert(await page.evaluate(()=>fetch(pageBlob).then(response=>response.ok)));assert(!await page.evaluate(()=>revokedByInspector.includes(pageBlob)));
  });
  await test('MediaSource and revoked blobs are distinguished conservatively without detaching the page',async()=>{
   const mse=await page.evaluate(()=>window.mseURL);if(mse){await peek(mse);assert(await action('Preview').isDisabled());await action('Inspect').click();await q('#media-status').filter({hasText:/Exposed MediaSource/}).waitFor();assert.equal(await page.evaluate(()=>document.querySelector('#mse').src),mse);}
   await peek(await page.evaluate(()=>deadBlob));await action('Inspect').click();await q('#media-status').filter({hasText:/Opaque blob URL/}).waitFor();assert.equal(await q('video').count(),0);
   const opaque=await page.evaluate(()=>window.opaqueMSE);if(opaque){await peek(opaque);await action('Preview').click();await q('#media-status').filter({hasText:/Opaque blob URL/}).waitFor();assert.equal(await q('video').count(),0);assert.equal(await page.evaluate(()=>document.querySelector('#opaque-mse').src),opaque);}
  });
  await test('Data preview preserves raw Copy, excludes embedded bytes from shared exports and revokes owned URLs',async()=>{
   await peek('data:video/mp4');await q('#previewcopy').click();assert.equal(await page.evaluate(()=>mediaCopied),'data:video/mp4;base64,'+b64+'#t=0.1');await action('Inspect').click();await q('#media-status').filter({hasText:/Embedded media decoded/}).waitFor();
   const exported=await page.evaluate(({content,b64})=>{const make=new Function(content+';return createNousContent;')(),engine=make({getContext:()=>({doc:null,url:location.href})}),inline='data:video/mp4;base64,'+b64,entries=[{type:'Video',value:inline,inline:true,mediaEvidence:[{original:inline}]},{type:'Video',value:pageBlob,session:true,mediaInspection:{local:pageBlob}}],rows=engine.resourceRecords(entries);const out=['json','text','markdown','csv','tsv'].map(format=>engine.exportData(rows,format,{includeTechnical:true}));engine.destroy();return {out,blob:pageBlob};},{content,b64});
   for(const output of exported.out){assert(!output.includes(b64));assert(!output.includes(exported.blob));}
   await action('Copy details').click();assert(!(await page.evaluate(()=>mediaCopied)).includes(b64));await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();const owned=await q('video').getAttribute('src');await q('#previewclose').click();assert(await page.evaluate(url=>revokedByInspector.includes(url.split('#')[0]),owned));assert(!await page.evaluate(url=>fetch(url).then(()=>true,()=>false),owned));
  });
  await test('Local manifests expose declarations without exporting inline payloads or local identifiers',async()=>{
   await page.evaluate(address=>{const text='#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n'+address+'/media/clip.mp4\n';for(const value of ['data:application/vnd.apple.mpegurl;base64,'+btoa(text),URL.createObjectURL(new Blob([text],{type:'application/vnd.apple.mpegurl'}))]){const video=document.createElement('video');video.preload='none';video.setAttribute('data-src',value);video.setAttribute('type','application/vnd.apple.mpegurl');document.body.append(video);}},address);
   await q('#scan').click();
   for(const query of ['data:application/vnd.apple','blob:']){
    if(query==='blob:'){await q('#find').fill('Manifest');const rows=q('#items .item').filter({hasText:'blob:'});await rows.first().locator('.resource').click();}
    else await peek(query);
    await action('Inspect manifest').click();await q('#media-status').filter({hasText:/HLS declarations inspected/}).waitFor();await action('Copy details').click();const copied=await page.evaluate(()=>mediaCopied);assert(!copied.includes('data:application/'));assert(!copied.includes('blob:http'));
   }
  });
  await test('Existing accessible players inspect locally; cross-origin frames stay inaccessible',async()=>{
   await peek(address+'/player');const before=requests.length;await action('Inspect existing player').click();await q('#media-status').filter({hasText:/Read existing accessible player/}).waitFor();assert.equal(requests.length,before);assert((await q('#media-references').innerText()).includes('Variants'));
   await peek('localhost:');await action('Inspect existing player').click();await q('#media-status').filter({hasText:/unavailable or cross-origin/}).waitFor();
  });
  await test('Cross-origin manifest reads respect CORS without credential escalation',async()=>{
   await page.evaluate(port=>{const a=document.createElement('a');a.href='http://localhost:'+port+'/manifests/master.m3u8';a.textContent='CORS manifest';document.body.append(a);},server.address().port);await q('#scan').click();await peek('localhost:'+server.address().port+'/manifests');await action('Inspect manifest').click();await q('#media-status').filter({hasText:/CORS/}).waitFor();assert.equal(await q('video').count(),0);
  });
  await test('Malformed, expired, oversized and unsupported sources have meaningful failures',async()=>{
   for(const [query,pattern] of [['malformed.m3u8',/Not an HLS/],['broken.mpd',/Malformed MPEG-DASH/],['expired.m3u8',/HTTP 403/]]){await peek(query);await action('Inspect manifest').click();await q('#media-status').filter({hasText:pattern}).waitFor();}
   const scanCode='(()=>{'+scanner+';return scanDocument(document,location.href,performance);})()';await page.evaluate(()=>{const a=document.createElement('a');a.href='/manifests/oversize.m3u8';a.textContent='Oversized';document.body.append(a);});await q('#scan').click();await peek('oversize.m3u8');await action('Inspect manifest').click();await q('#media-status').filter({hasText:/512 KiB/}).waitFor();
   await peek('unsupported.avi');await action('Preview').click();await q('#media-status').filter({hasText:/unsupported|unavailable|decode|failure/}).waitFor();
  });
  await test('Selection changes cancel reads and stale native events cannot change the next inspection',async()=>{
   await page.evaluate(()=>{const a=document.createElement('a');a.href='/manifests/slow.m3u8';a.textContent='Slow';document.body.append(a);});await q('#scan').click();await peek('slow.m3u8');await action('Inspect manifest').click();await peek('clip.mp4?sig=a%2Bb&quality=1');await page.waitForTimeout(650);assert(!(await q('#media-status').innerText()).includes('HLS declarations inspected'));assert.equal(await q('video').count(),0);
   await action('Preview').click();await q('#media-status').filter({hasText:/Metadata loaded/}).waitFor();await q('video').evaluate(el=>window.oldPeekMedia=el);await peek('clip.mov');await page.evaluate(()=>oldPeekMedia.dispatchEvent(new Event('loadedmetadata')));assert(!(await q('#media-metadata').innerText()).includes('Native media metadata'));
  });
  await test('No keys/licenses, extracted scripts, getters or unselected assets were executed/read',async()=>{
   assert(!requests.some(url=>/\/keys\/|\/license/.test(url)));assert.equal(await page.evaluate(()=>!!window.extractedScriptExecuted||!!window.configGetterExecuted),false);assert.deepEqual(errors,[]);
   await q('#close').click();assert.equal(await page.locator('#nous-bookmarklet').count(),0);assert(await page.evaluate(()=>fetch(pageBlob).then(response=>response.ok)));
  });
  console.log(JSON.stringify({entry:mode,environment:'Chromium mobile/touch emulation 390x844; not physical iPhone Safari',passed:checks.length,checks},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
