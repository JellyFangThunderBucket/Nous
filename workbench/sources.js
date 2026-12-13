function createNousWorkbenchSources(options){
  const win=options.window||window,L=options.spec.limits,core=()=>options.core(),wait=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  const hash=value=>{let h=2166136261;for(let i=0;i<value.length;i++){h=Math.imul(h^value.charCodeAt(i),16777619);}return (h>>>0).toString(36);};
  const check=signal=>{if(signal?.aborted)throw new DOMException('Source capture cancelled','AbortError');};
  const selector=el=>{const parts=[];for(let n=el,depth=0;n?.nodeType===1&&depth<6;n=n.parentElement,depth++){if(n.id&&/^[\w-]{1,80}$/.test(n.id)){parts.unshift((n.localName||'element')+'#'+n.id);break;}const long=n.localName.length>128;let index=1;for(let p=n.previousElementSibling;p;p=p.previousElementSibling)if(long||p.localName===n.localName)index++;parts.unshift((long?'*:nth-child(':n.localName+':nth-of-type(')+index+')');}return parts.join(' > ');};
  function source(kind,documents,context,warnings=[]){
    const modified=!['pasted','file','collections'].includes(kind)&&context.liveWorkspace;if(modified)warnings.push('Source document has local Nous edits; this is not an unmodified original page.');
    let remaining=L.input,privacyRedacted=false;const at=new Date().toISOString(),out=[];
    for(const [index,item]of documents.slice(0,L.documents).entries()){
      const raw=String(item.text||''),text=core().redactText(raw);
      if(text!==raw)privacyRedacted=true;
      if(text.length>remaining){warnings.push('Source character bound reached; this snapshot is incomplete.');if(item.format==='json')break;}
      const bounded=text.slice(0,remaining);remaining-=bounded.length;
      out.push({...(modified?{sourceState:'locally-modified-live-dom'}:{}),type:kind,name:item.name||kind,url:item.url||'',sourcePageUrl:item.sourcePageUrl||context.url,capturedAt:at,baseUrl:item.baseUrl||context.doc?.baseURI||context.url,format:item.format||'text',...item,text:bounded,id:'s-'+hash(kind+'|'+item.url+'|'+index+'|'+bounded)});
      if(!remaining)break;
    }
    if(!out.length)throw Error('This source cannot fit the bounded JSON/input snapshot. Filter it or use a smaller file/capture.');
    if(documents.length>L.documents)warnings.push('Only '+L.documents+' source documents were retained.');
    return Object.freeze({id:'source-'+hash(out.map(doc=>doc.id).join('|')),type:kind,name:({visible:'Rendered text snapshot',html:'Filtered live DOM HTML snapshot',selection:'Selected rendered text',links:'Discovered links reconstructed by Nous',resources:'Resource observations reconstructed by Nous',content:'Structured Content records reconstructed by Nous',json:'Already exposed JSON documents',metadata:'Embedded metadata reconstructed by Nous',collections:'Saved capture records reconstructed by Nous',pasted:'Manually pasted input',file:'Imported local file'})[kind],pageUrl:context.url,baseUrl:context.doc?.baseURI||context.url,capturedAt:at,documents:out,characters:L.input-remaining,privacyRedacted,warnings:[...new Set(warnings)]});
  }
  function rowsDocument(rows,name,ctx,warnings){
    const pieces=[],origins=[],ranges=[],contexts=[],known=new Map();let size=2;
    for(const row of rows){
      const item={};for(const key of ['id','parentId','kind','category','value','type','label','font','format','href','structured','datetime','username','displayName','property','caption','sourcePageUrl','sourceDocumentUrl','sourceState'])if(row[key]!==undefined)item[key]=row[key];
      const text=JSON.stringify(item);if(size+text.length+1>L.input){warnings.push('Record snapshot reached its character bound; '+(rows.length-pieces.length)+' rows were omitted. Filter the source in Content/resources first.');break;}
      const attribution={...row.attribution};delete attribution.evidence;const context={sourcePageUrl:row.sourcePageUrl,sourceDocumentUrl:row.sourceDocumentUrl,capturedAt:row.capturedAt,category:row.category,attribution,...(row.sourceState?{sourceState:row.sourceState}:{})},key=JSON.stringify(context);let ref=known.get(key);if(ref===undefined){if(contexts.length>=512){warnings.push('Source provenance context bound reached.');break;}ref=contexts.length;known.set(key,ref);contexts.push(context);}
      ranges.push([size-1,size-1+text.length]);pieces.push(text);size+=text.length+1;origins.push({context:ref,sourceElement:row.sourceElement||'',sourceRecordId:row.id,sourceParentId:row.parentId||'',evidence:row.attribution?.evidence?.filter(value=>value!==row.sourceElement).slice(0,4)||[]});
    }
    return {text:'['+pieces.join(',')+']',format:'json',url:ctx.url,sourceElement:name,origins,ranges,contexts,name};
  }
  async function capture(kind,input={},signal){
    const ctx=options.getContext(),engine=core(),warnings=[];check(signal);
    if(kind==='pasted'||kind==='file'){
      const text=String(input.text||'');if(text.length>L.input)throw Error('Input exceeds '+L.input+' characters. Use a smaller capture/file.');
      let format='text';if(input.format==='json'||/^\s*[\[{]/.test(text))format='json';else if(input.format==='html'||/^\s*(?:<!doctype|<html|<[a-z][\s>])/i.test(text))format='html';
      return source(kind,[{text,format,name:input.name||(kind==='file'?'Local file':'Pasted text'),url:kind==='file'?'local-file:'+String(input.name||'input'):'',sourceElement:kind==='file'?'local file':'manual input'}],ctx);
    }
    if(kind==='resources'||kind==='links'){
      const resources=options.resources(),rows=engine.resourceRecords(kind==='links'?resources.filter(row=>row.type==='Links'):resources,ctx);
      return source(kind,[rowsDocument(rows,'Nous resource record summary',ctx,warnings)],ctx,warnings);
    }
    if(kind==='collections'){
      const rows=engine.combined(engine.history().captures).records;if(!rows.length)throw Error('No saved captures for this origin. Capture/import pages in Content first.');
      return source(kind,[rowsDocument(rows,'Nous saved capture record summary',ctx,warnings)],ctx,warnings);
    }
    if(kind==='content'){
      engine.scan(true);await engine.whenIdle();check(signal);
      const data=JSON.parse(engine.exportData(engine.records(),'json',{includeTechnical:true}));
      if(!data.stats.complete)warnings.push('Content extraction reports incomplete or unavailable scope.');return source(kind,[rowsDocument(data.entries,'Nous structured Content record summary',ctx,warnings)],ctx,warnings);
    }
    if(!ctx.doc?.defaultView||!ctx.doc.documentElement)throw Error('No accessible live document. Choose saved captures, pasted text or a local file.');
    engine.beginWorkbenchRead();
    if(!engine.workbenchAccess(ctx.doc.documentElement))throw Error('The document is protected, private or inaccessible; it is excluded from capture.');
    const documents=[],queue=[{root:ctx.doc,url:ctx.url}],selection=input.selection||null;let nodes=0,characters=0,frames=0;
    if(kind==='selection'&&!selection?.range)throw Error('No page selection captured. Select page text, then open Workbench; selections inside Nous are excluded.');
    if(kind==='selection'&&selection?.range?.commonAncestorContainer.ownerDocument!==ctx.doc)throw Error('The selection belongs to a previous document. Select current page text again.');
    while(queue.length&&documents.length<L.documents){
      const scope=queue.shift(),doc=scope.root.ownerDocument||scope.root,walker=doc.createTreeWalker(scope.root,5),clones=new WeakMap(),fragment=doc.implementation.createHTMLDocument('Nous inert snapshot'),holder=fragment.createElement('div'),chunks=[],metadata=[];let node=scope.root.nodeType===1?scope.root:walker.nextNode(),count=0;
      while(node){
        check(signal);if(++nodes>L.nodes){warnings.push('Source DOM node limit reached; snapshot is incomplete.');queue.length=0;break;}
        if(++count%80===0){await wait();engine.beginWorkbenchRead();check(signal);}
        if(node.nodeType===1){
          if(!engine.workbenchAccess(node)){let next=walker.nextSibling();while(!next&&walker.parentNode())next=walker.nextSibling();node=next;continue;}
          if(node.shadowRoot&&queue.length+documents.length<L.documents)queue.push({root:node.shadowRoot,url:scope.url,name:'Open Shadow DOM at '+selector(node)});
          if(node.matches('iframe,frame')&&engine.workbenchAccess(node,true)&&frames++<8){let child;try{child=node.contentDocument;}catch{}if(child?.documentElement)queue.push({root:child,url:child.URL,name:'Accessible embedded document'});else warnings.push('An embedded document was inaccessible; no body was read.');}
          if(kind==='html'){
            characters+=node.localName.length*2+5;if(characters>=L.input){warnings.push('HTML source character bound reached.');queue.length=0;break;}
            const copy=fragment.createElement(node.localName==='html'?'div':node.localName);let attributes=0;for(const attr of node.attributes){if(++attributes>128){warnings.push('HTML attributes were limited to 128 per element.');break;}if(!/^on|^srcdoc$/i.test(attr.name)&&!/(?:password|csrf|token|session)/i.test(attr.name))try{const available=Math.max(0,Math.min(6000,L.input-characters-attr.name.length-4));if(attr.value.length>available)warnings.push('An oversized HTML attribute/source was truncated.');if(!available)break;const value=attr.value.slice(0,available);copy.setAttribute(attr.name,value);characters+=attr.name.length+value.length+4;}catch{}}
            const parent=clones.get(node.parentNode)||holder;parent.append(copy);clones.set(node,copy);
          }
          if((kind==='json'||kind==='metadata')&&node.matches('script[type="application/json"],script[type="application/ld+json"]')){if(metadata.length+documents.length>=L.documents)warnings.push('Embedded JSON/metadata document bound reached.');else{const text=node.textContent||'';if(text.length>0&&text.length<=L.input-characters){characters+=text.length;metadata.push({text,format:'json',url:scope.url,sourceElement:selector(node),name:node.type+' at '+selector(node)});}else if(text.length)warnings.push('Oversized embedded JSON omitted from the bounded snapshot.');}}
          if(kind==='metadata'&&node.matches('meta[name],meta[property],link[rel~="canonical"],title')){if(metadata.length>=1000)warnings.push('Metadata item bound reached.');else{const raw=node.getAttribute('content')||node.getAttribute('href')||node.textContent||'',remaining=L.input-characters,value=raw.slice(0,remaining);characters+=value.length;if(value.length<raw.length)warnings.push('Metadata value/source truncated.');metadata.push({name:node.getAttribute('name')||node.getAttribute('property')||node.localName,value,sourceElement:selector(node)});}}
        }else if(node.nodeType===3){
          const owner=node.parentElement;
          if(kind==='html'){const parent=clones.get(owner);if(parent){const text=node.nodeValue.slice(0,L.input-characters);characters+=text.length;parent.append(fragment.createTextNode(text));}}
          else if((kind==='visible'||kind==='selection')&&engine.workbenchAccess(node,true)){
            let text=node.nodeValue;
            if(kind==='selection'){if(!selection.range.intersectsNode(node)){node=walker.nextNode();continue;}const start=node===selection.range.startContainer?selection.range.startOffset:0,end=node===selection.range.endContainer?selection.range.endOffset:text.length;text=text.slice(start,end);}
            if(text.trim()){text=text.slice(0,L.input-characters);characters+=text.length;chunks.push(text);}
          }
        }
        if(characters>=L.input){warnings.push('Source character limit reached; snapshot is incomplete.');queue.length=0;break;}node=walker.nextNode();
      }
      if(kind==='html')documents.push({text:holder.innerHTML,format:'html',url:scope.url,baseUrl:doc.baseURI,name:scope.name||'Live DOM snapshot',sourceElement:'document'});
      else if(kind==='json')documents.push(...metadata.filter(item=>item.format==='json'));
      else if(kind==='metadata')documents.push({text:JSON.stringify(metadata),format:'json',url:scope.url,name:scope.name||'Embedded metadata'});
      else documents.push({text:chunks.join('\n'),format:'text',url:scope.url,name:scope.name||'Rendered text',sourceElement:kind==='selection'?'Selection':'Rendered text nodes'});
    }
    if(!documents.length||!documents.some(doc=>doc.text.trim()))throw Error(kind==='json'?'No JSON document/response body is already exposed here. Timing entries expose URLs, not response bodies. Paste/import a response JSON file.':'No readable text/data in this accessible scope. Unloaded, hidden or protected content was not retrieved.');
    return source(kind,documents,ctx,warnings);
  }
  function selection(){core().beginWorkbenchRead();const selected=(options.getContext().doc?.defaultView||win).getSelection?.();if(!selected?.rangeCount||selected.isCollapsed)return null;const range=selected.getRangeAt(0).cloneRange(),node=range.commonAncestorContainer,element=node.nodeType===1?node:node.parentElement;if(!element||element.getRootNode?.().host?.id==='nous-bookmarklet'||!core().workbenchAccess(element))return null;return {range};}
  return {capture,selection,selector};
}
