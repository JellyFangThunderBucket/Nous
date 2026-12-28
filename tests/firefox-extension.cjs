const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../firefox-extension/launcher.js'),'utf8');
async function scenario({url='https://example.org/page',result=[{result:{ok:true,opened:true}}],error,missing=false}={}){
 const nodes=Object.fromEntries(['status','help','details','error','retry'].map(key=>[key,{hidden:false,textContent:'',disabled:false,addEventListener(type,fn){this.click=fn;}}]));let calls=0,closed=false,args;
 vm.runInNewContext(source,{document:{getElementById:key=>nodes[key]},window:{close:()=>closed=true},URL,browser:{tabs:{query:async()=>missing?[]:[{id:1,url}]},scripting:{executeScript:async value=>{calls++;args=value;if(error)throw Error(error);return result;}}}});
 await new Promise(resolve=>setImmediate(resolve));return{nodes,calls,closed,args};
}
(async()=>{
 let value=await scenario();assert.equal(value.calls,1);assert(value.closed);assert.equal(value.args.world,'ISOLATED');assert.deepEqual(Array.from(value.args.files),['nous.js']);
 value=await scenario({result:[{result:{ok:true,opened:false}}]});assert(value.closed);
 for(const url of ['about:config','file:///tmp/page','https://addons.mozilla.org/en-US/firefox/']){value=await scenario({url});assert.equal(value.calls,0);assert(!value.closed);}
 value=await scenario({missing:true});assert.equal(value.calls,0);
 for(const options of [{error:'Missing host permission'},{result:[]},{result:[{result:{ok:false,error:'Fixture failure'}}]}]){value=await scenario(options);assert.equal(value.calls,1);assert(!value.closed);assert(!value.nodes.retry.hidden);assert(!value.nodes.retry.disabled);assert(!value.nodes.details.hidden);}
 console.log('PASS Firefox Promise API launch/toggle, ISOLATED world, restricted pages, missing tab, explicit failures without duplicate injection');
})().catch(error=>{console.error(error);process.exitCode=1;});
