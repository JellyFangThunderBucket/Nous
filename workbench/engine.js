function createNousWorkbench(options={}){
  const win=options.window||window,spec=options.spec||nousWorkbenchDefinitions(),L=spec.limits;
  let current=null,query=null,task=null,destroyed=false;
  function cancel(){task?.abort();task=null;if(current){current.cancel();current=null;}}
  const delay=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  const aborted=()=>new DOMException('Extraction cancelled','AbortError');
  async function dom(rule,source,signal){
    const prepared=[];let nodes=0,limited=false;
    for(const captured of source.documents){
      if(captured.format!=='html')throw Error('CSS and XPath require captured HTML. Choose Page HTML or paste/import HTML.');
      const doc=win.document.implementation.createHTMLDocument('Nous inert query'),template=doc.createElement('template');template.innerHTML=captured.text;doc.body.append(template.content);
      const walker=doc.createTreeWalker(doc.body,1),remove=[];let node=walker.nextNode();while(node){if(++nodes>L.nodes){remove.push(node);limited=true;}if(nodes%160===0){await delay();if(signal?.aborted)throw aborted();}node=walker.nextNode();}for(const node of remove)node.remove();
      let matches=[];
      if(rule.method==='css'){try{matches=doc.querySelectorAll(rule.pattern);}catch(error){throw Error('CSS selector syntax: '+error.message);}}
      else{
        if(typeof doc.evaluate!=='function')throw Error('XPath is unavailable in this browser. Use CSS or JSONPath.');
        try{const value=doc.evaluate(rule.pattern,doc,null,win.XPathResult.ANY_TYPE,null);if(value.resultType===win.XPathResult.STRING_TYPE||value.resultType===win.XPathResult.NUMBER_TYPE||value.resultType===win.XPathResult.BOOLEAN_TYPE){const primitive=value.resultType===2?value.stringValue:value.resultType===1?value.numberValue:value.booleanValue;prepared.push({value:primitive,doc:captured,details:{xpath:rule.pattern,sourceElement:'XPath scalar'}});continue;}let item;while((item=value.iterateNext())&&matches.length<L.results)matches.push(item);}catch(error){throw Error('XPath syntax/evaluation: '+error.message);}
      }
      if(matches.length>L.results-prepared.length)limited=true;for(const [index,el]of Array.from(matches).slice(0,L.results-prepared.length).entries()){
        if(index%80===0){await delay();if(signal?.aborted)throw aborted();}
        let value,element=el.nodeType===1?el:el.parentElement;
        if(el.nodeType===2)value=el.value;
        else if(el.nodeType!==1)value=el.nodeValue||el.textContent||'';
        else if(rule.output==='innerHTML')value=el.innerHTML;
        else if(rule.output==='outerHTML')value=el.outerHTML;
        else if(rule.output==='attribute'){if(!el.hasAttribute(rule.attribute))continue;value=el.getAttribute(rule.attribute);}
        else if(rule.output==='link'||rule.output==='image'){const raw=rule.output==='link'?el.getAttribute('href')||el.getAttribute('src'):el.getAttribute('src')||el.getAttribute('data-src')||el.getAttribute('srcset')?.split(/,\s*/)[0]?.split(/\s+/)[0];if(!raw)continue;try{value=new URL(raw,captured.baseUrl||source.baseUrl).href;}catch{value=raw;}}
        else if(rule.output==='data'){const data=Object.create(null);for(const attr of el.attributes)if(attr.name.startsWith('data-'))data[attr.name]=attr.value;if(!Object.keys(data).length)continue;value=data;}
        else if(rule.output==='json'){try{value=JSON.parse(el.textContent);}catch(error){throw Error('Malformed selected JSON at '+element.localName+': '+error.message);}}
        else value=el.textContent||'';
        const parts=[];for(let p=element,depth=0;p&&p!==doc.body&&depth<6;p=p.parentElement,depth++){let position=1;for(let n=p.previousElementSibling;n;n=n.previousElementSibling)if(n.localName===p.localName)position++;parts.unshift(p.localName+':nth-of-type('+position+')');}
        prepared.push({value,doc:captured,details:{sourceElement:parts.join(' > '),...(rule.method==='xpath'?{xpath:rule.pattern}:{}),...(rule.output==='attribute'?{attribute:rule.attribute}:{})}});
      }
    }
    return {rows:prepared,limited};
  }
  function isolated(job,signal){
    return new Promise((resolve,reject)=>{
      let worker,url,timer=0,finished=false;
      const end=(error,value)=>{if(finished)return;finished=true;win.clearTimeout(timer);signal?.removeEventListener('abort',stop);worker?.terminate();if(url)win.URL.revokeObjectURL(url);if(current?.end===end)current=null;error?reject(error):resolve(value);};
      const stop=()=>end(aborted());current={end,cancel:stop};
      try{
        if(typeof win.Worker!=='function'||!win.Blob||!win.URL?.createObjectURL)throw Error('Worker isolation is unavailable.');
        const code=nousWorkbenchJsonPath.toString()+'\n'+nousWorkbenchCompute.toString()+'\n('+nousWorkbenchWorker.toString()+')();';
        if(options.workerURL)worker=new win.Worker(options.workerURL);else{url=win.URL.createObjectURL(new win.Blob([code],{type:'text/javascript'}));worker=new win.Worker(url);}
        worker.onmessage=event=>{if(event.data.ready){if(url){win.URL.revokeObjectURL(url);url=null;}worker.postMessage(job);}else if(event.data.ok)end(null,event.data.result);else end(Error(event.data.error));};
        worker.onerror=()=>end(Object.assign(Error('Worker execution was blocked or failed. Check browser/CSP support; no regex ran on the UI thread.'),{workerUnavailable:true}));
        timer=win.setTimeout(()=>end(Object.assign(Error('Extraction timed out after '+L.timeout+' ms; worker terminated.'),{code:'timeout'})),L.timeout);
        signal?.addEventListener('abort',stop,{once:true});if(signal?.aborted)stop();
      }catch(error){end(Object.assign(Error(error.message+' Custom regex requires a terminable worker.'),{workerUnavailable:true}));}
    });
  }
  async function run(inputRule,source,{signal:externalSignal}={}){
    if(destroyed)throw Error('Workbench is closed.');cancel();const controller=new win.AbortController();task=controller;const signal=controller.signal,abort=()=>controller.abort();externalSignal?.addEventListener('abort',abort,{once:true});if(externalSignal?.aborted)abort();try{const rule=spec.rule(inputRule);
    if(signal?.aborted)throw aborted();if(!source?.documents?.length)throw Error('Capture a source first.');
    if(source.characters>L.input)throw Error('Source exceeds its input bound.');
    const domResult=rule.method==='css'||rule.method==='xpath'?await dom(rule,source,signal):null,prepared=domResult?.rows,job={rule,source,limits:L,...(prepared?{prepared}:{})};
    if(signal.aborted)throw aborted();let result;
    try{result=await isolated(job,signal);}catch(error){
      if(!error.workerUnavailable)throw error;
      if(rule.method==='regex'||rule.stages.some(stage=>stage.op==='replace'&&stage.regex))throw error;
      if(rule.method==='jsonpath'&&(rule.pattern.includes('..')||/[?():@^~]/.test(rule.pattern)))throw Error('This JSONPath needs worker isolation. Basic child, index and wildcard paths remain available.');
      if(signal?.aborted)throw aborted();await delay();if(rule.method==='jsonpath'&&source.characters>65536)throw Error('Large JSON queries require worker isolation in this browser.');query=query||nousWorkbenchJsonPath();result=nousWorkbenchCompute({...job,limits:{...L,jsonNodes:5000}},query);result.warnings.push('Worker unavailable: bounded DOM/basic-JSON/literal transforms ran locally.');result.degraded=true;
    }
    result.warnings=[...new Set([...(source.warnings||[]),...(domResult?.limited?['Captured DOM/result bounds reached; this output is incomplete.']:[]),...result.warnings])];result.partial=result.partial||source.warnings?.length>0||!!domResult?.limited;return result;}finally{externalSignal?.removeEventListener('abort',abort);if(task===controller)task=null;}
  }
  return {run,cancel,capabilities:()=>({worker:typeof win.Worker==='function',xpath:typeof win.document?.evaluate==='function',jsonpath:'JSONPath-Plus path selectors; script/filter expressions disabled',limits:{...L}}),destroy:()=>{destroyed=true;cancel();query=null;}};
}
