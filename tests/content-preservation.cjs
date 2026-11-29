const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
if(!process.env.NOUS_BASELINE){console.log('Content resource-preservation comparison skipped; set NOUS_BASELINE to the pre-2.0 source.');process.exit(0);}
const versions=[fs.readFileSync(process.env.NOUS_BASELINE,'utf8'),fs.readFileSync(path.join(__dirname,'..','Nous_Source.js'),'utf8')];
function scanner(code){const context=vm.createContext({URL,Set,Map});vm.runInContext(code.slice(code.indexOf('  function scanDocument('),code.indexOf('  function livePage(')),context);return context.scanDocument;}
const scans=versions.map(scanner);
for(const count of [1000,2600]){
 const links=Array.from({length:count},(_,index)=>({tagName:'A',textContent:'Resource '+index,getAttribute:name=>name==='href'?'/asset/'+index+'?query=a%2Bb#part':null}));
 const doc={baseURI:'https://example.test/base/',URL:'https://example.test/page',title:'Preservation',querySelector:()=>null,querySelectorAll:name=>name==='a[href],area[href]'?links:[]};
 const results=scans.map(scan=>scan(doc,doc.URL,null));
 const project=record=>({type:record.type,label:record.label,value:record.value,source:record.source,url:record.url});
 assert.equal(JSON.stringify(results[0].records.map(project)),JSON.stringify(results[1].records.map(project)));
 assert.equal(results[0].skipped,results[1].skipped);assert(results[1].records.every(record=>record.attribution&&record.attribution.subject===null));
}
console.log('Passed baseline resource URL/order/category/copy-value/cap preservation with new provenance added.');
