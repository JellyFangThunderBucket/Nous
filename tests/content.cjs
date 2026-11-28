const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const state=vm.createContext({URL,console});vm.runInContext(fs.readFileSync(root+'/content/engine.js','utf8'),state);
const storage=new Map(),win={localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}};
state.win=win;vm.runInContext("var core=createNousContent({window:win,getContext:()=>({doc:null,url:'https://public.test/article'})});",state);
const core=state.core;
const bundle=fs.readFileSync(root+'/Nous_Source.js','utf8'),modules=['adapters/reddit.js','engine.js','ui.js'].map(file=>fs.readFileSync(root+'/content/'+file,'utf8')).join('\n');assert.equal(bundle.split('  /* NOUS_CONTENT_MODULE_START */\n')[1].split('  /* NOUS_CONTENT_MODULE_END */')[0],modules,'The installable source must include the current content modules');
for(const key of ['access_token','refresh_token','api_key','_csrf','__RequestVerificationToken','XSRF-TOKEN','conversation_id','X-Amz-Credential','Signature','fbclid','gclid']){
 const value=core.redactURL('https://cdn.test/file.mp4?'+key+'=TEST_SECRET&quality=a%2Bb#t=2');assert(!value.includes('TEST_SECRET'),key);assert(value.includes('quality=a%2Bb#t=2'));
}
for(const url of ['https://public.test/r/chat/comments/p1/?author=Alice&edition=1#comment','https://cdn.test/font.woff2?weight=700&subset=a%2Cb','https://public.test/article?id=42&lang=en'])assert.equal(core.redactURL(url),url);
assert(!core.redactURL('https://a:b@public.test/file').includes('a:b@'));
assert(!core.redactText('Bearer TEST_SECRET_TOKEN_123').includes('TEST_SECRET'));
assert(!core.redactText('/relative?access_token=TEST_SECRET&lang=en').includes('TEST_SECRET'));
assert(!core.redactURL('https://public.test/api/chat/sync/PRIVATE_PATH?id=TEST_SECRET',true).includes('PRIVATE_PATH'));
assert(!core.redactURL('https://public.test/api/chat/sync/PRIVATE_PATH?id=TEST_SECRET',true).includes('TEST_SECRET'));
const nested='https://public.test/return?next='+encodeURIComponent('https://target.test/path?access_token=TEST_NESTED_SECRET&lang=en');assert(!core.redactURL(nested).includes('TEST_NESTED_SECRET'));assert(!decodeURIComponent(core.redactURL(nested)).includes('TEST_NESTED_SECRET'));const ordinary='https://public.test/return?next='+encodeURIComponent('https://target.test/path?q=a%2Bb#part');assert.equal(core.redactURL(ordinary),ordinary);assert(!core.redactURL('https://public.test/path?%2561ccess_token=TEST_DOUBLE_SECRET').includes('TEST_DOUBLE_SECRET'));assert.equal(core.redactURL(core.redactURL(nested)),core.redactURL(nested));
const record={id:'a',parentId:'',kind:'text',category:'Primary page content',value:'=SUM(1,2), "public"\nSecond line',sourcePageUrl:'https://public.test/article',canonicalUrl:'https://public.test/canonical',capturedAt:'2026-11-28T00:00:00Z',sourceElement:'article > p',permalink:'https://public.test/article#paragraph',availability:'visible',attribution:{classification:'Rendered document content',confidence:'high',explanation:'DOM reference',subject:null}};
for(const format of ['json','text','markdown','csv','tsv']){const value=core.exportData([record],format);assert(value.includes('article'));assert(value.includes('paragraph'));assert(value.includes('high'));}
assert(core.exportData([record],'csv').includes("'=SUM(1,2)"));assert(core.exportData([record],'csv').includes('""public""'));
assert.equal(JSON.parse(core.exportData([record],'json',{categories:['Media']})).entries.length,0);
assert.equal(JSON.parse(core.exportData([{...record,kind:'resource'}],'json')).entries.length,0);
assert.equal(JSON.parse(core.exportData([{...record,kind:'resource'}],'json',{includeTechnical:true})).entries.length,1);
assert.throws(()=>core.exportData([record],'unsupported'),/Unsupported/);
assert.throws(()=>core.importCollection('{not JSON'));
assert.throws(()=>core.importCollection(JSON.stringify({version:1,captures:[]})),/Unsupported/);
assert.throws(()=>core.importCollection(JSON.stringify({version:2,captures:[{sourcePageUrl:'javascript:alert(1)',records:[]}]})),/Invalid/);
const capture={id:'capture',sourcePageUrl:record.sourcePageUrl,canonicalUrl:record.canonicalUrl,capturedAt:record.capturedAt,records:[record]};
assert.equal(core.importCollection(JSON.stringify({version:2,captures:[capture]})),1);assert.equal(core.importCollection(JSON.stringify({version:2,captures:[capture]})),1);
assert.equal(core.history().captures.length,1);core.setLimits({pages:1,records:10,bytes:10000});assert.equal(core.history().limits.pages,1);core.clearHistory();assert.equal(core.history().captures.length,0);
const corrupt=state.createNousContent({window:{localStorage:{getItem:()=>'{bad',setItem(){throw Error('Quota denied');}}},getContext:()=>({doc:null,url:record.sourcePageUrl})});assert.match(corrupt.history().error,/could not be read/);corrupt.setLimits({pages:2});assert.match(corrupt.history().error,/unavailable/);
console.log('Passed content export contracts, sensitive/ordinary URL handling, CSV formula/quoting safety, category/resource selection, collection validation/import idempotence, limits and explicit storage errors.');
