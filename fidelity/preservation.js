function nousFidelityAttributes(){
  return new Set('id class role aria-label aria-level href src data-src data-original poster alt title rel as type property name content itemprop itemtype itemscope datetime width height loading preload controls thingid parentid data-fullname data-parent-id permalink data-permalink slot subreddit-prefixed-name'.split(' '));
}
function nousFidelityPreservation(options){
  const {win,privacy}=options,L={nodes:10000,characters:256000,text:8192,documents:12,roots:32,metadata:128,structured:64000};
  const attrs=nousFidelityAttributes();
  const secret=/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature|^nonce$/i;
  const clean=value=>privacy.sanitize(value),text=value=>privacy.redactText(String(value)),url=(value,base)=>{try{const u=new URL(value,base);return /^https?:$/.test(u.protocol)?privacy.redactURL(u.href):'';}catch{return '';}};
  const aborted=signal=>{if(signal?.aborted)throw new DOMException('Capture cancelled','AbortError');};
  const yieldNow=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  async function capture(context,config={}){
    const signal=config.signal,doc=context?.doc;if(!doc?.defaultView||!doc.documentElement)throw Error('Capture requires an accessible live document.');
    const source=url(context.url,context.url);if(!source)throw Error('Capture requires an HTTP(S) source URL.');
    privacy.begin();if(!privacy.access(doc.documentElement,false))throw Error('Protected or private documents cannot be preserved.');
    const diagnostics={complete:true,archiveComplete:false,scope:'Bounded accessible DOM, rendered text, declarations and browser timing; no asset downloads',omitted:{},unavailable:[],unsupported:[],errors:[],acquiredFiles:[],acquisition:'No asset acquisition requested',attributeScope:'Public semantic/resource attributes only; executable attributes and input values excluded',timeScope:'Non-atomic capture interval; the page is not frozen',closedRoots:'Closed Shadow DOM is not observable; its presence cannot be counted.'};
    const raw={schema:'nous-capture-fidelity',version:1,captureEngine:'Nous Content',captureEngineVersion:'2.4',capturedAt:new Date().toISOString(),sourcePageUrl:source,documents:[],resources:[],timing:[],diagnostics};
    let characters=0,total=0,roots=0;const scopes=[],accepted=[],seen=new WeakSet(),ids=new WeakMap();
    const omit=(reason,count=1)=>{diagnostics.complete=false;diagnostics.omitted[reason]=(diagnostics.omitted[reason]||0)+count;};
    const push=(list,value)=>{const length=JSON.stringify(value).length;if(characters+length>L.characters){omit('source-size-limit');return false;}characters+=length;list.push(value);return true;};
    const id=node=>{if(!ids.has(node))ids.set(node,'s'+(++total));return ids.get(node);};
    function addDocument(page,parentId='',frame=null){
      if(seen.has(page))return;if(raw.documents.length>=L.documents){omit('document-limit');return;}seen.add(page);
      const address=/^about:(?:blank|srcdoc)$/.test(page.URL)?page.URL:url(page.URL,source)||source,record={id:'d'+(raw.documents.length+1),url:address,baseUrl:url(page.baseURI,address)||address,canonicalUrl:url(privacy.canonical(page),address),readiness:page.readyState,parentFrame:parentId,sourceElement:frame?text(privacy.selector(frame)):'html',nodes:[],metadata:[],structured:[]};raw.documents.push(record);scopes.push({page,root:page.documentElement,parent:'',record,depth:0});
      try{for(const entry of (page.defaultView?.performance?.getEntriesByType('resource')||[]).slice(0,2500)){
        const address=url(entry.name,record.baseUrl);if(!address||privacy.session(address))continue;
        if(!push(raw.timing,{documentId:record.id,url:address,initiatorType:text(entry.initiatorType||''),startTime:Number(entry.startTime)||0,duration:Number(entry.duration)||0,transferSize:Number.isFinite(entry.transferSize)?entry.transferSize:null,contentType:text(entry.contentType||''),meaning:'Browser recorded a resource; response bytes and rendering are unverified'}))break;
      }}catch(error){diagnostics.errors.push({stage:'timing',documentId:record.id,message:text(error.message).slice(0,200)});diagnostics.complete=false;}
    }
    addDocument(doc);let visited=0;
    while(scopes.length){
      aborted(signal);const task=scopes.pop(),{page,root,parent,record,depth}=task;if(!root)continue;
      if(depth>64){omit('tree-depth-limit');continue;}
      if(++visited>L.nodes){omit('node-limit',scopes.length+1);break;}
      if(visited%100===0){await yieldNow();aborted(signal);}
      if(root.nodeType===3){
        const el=root.parentElement;if(!el||!root.data.trim()||!privacy.access(root,true))continue;
        accepted.push(root);const value=text(root.data),item={id:id(root),parentId:parent,kind:'text',value:value.slice(0,L.text),visible:true};if(value.length>L.text)omit('text-length-limit');push(record.nodes,item);continue;
      }
      if(root.nodeType!==1)continue;
      if(!privacy.access(root,false)){diagnostics.omitted['private-or-inspector-region']=(diagnostics.omitted['private-or-inspector-region']||0)+1;continue;}
      const tag=root.localName,elementId=id(root),visible=privacy.access(root,true),values={};
      if(tag==='meta'&&secret.test(root.getAttribute('name')||root.getAttribute('property')||'')){diagnostics.omitted['sensitive-metadata']=(diagnostics.omitted['sensitive-metadata']||0)+1;continue;}
      accepted.push(root);
      for(const attr of Array.from(root.attributes||[]))if(attrs.has(attr.name)&&!secret.test(attr.name)&&attr.value.length<4000){
        if(['href','src','data-src','data-original','poster','permalink','data-permalink'].includes(attr.name)){const value=url(attr.value,record.baseUrl);if(value&&!privacy.session(value))values[attr.name]=value;}
        else if(!secret.test(attr.name==='name'||attr.name==='property'?attr.value:''))values[attr.name]=text(attr.value).slice(0,500);
      }
      if(!push(record.nodes,{id:elementId,parentId:parent,kind:'element',tag,attributes:values,visible,sourceElement:text(privacy.selector(root)).slice(0,2000)}))continue;
      if(tag==='meta'&&record.metadata.length<L.metadata&&!secret.test(root.getAttribute('name')||root.getAttribute('property')||''))push(record.metadata,{nodeId:elementId,name:text(root.getAttribute('property')||root.getAttribute('name')||root.getAttribute('http-equiv')||'meta'),value:text(root.getAttribute('content')||'').slice(0,8192)});
      if(tag==='script'){
        if(/^application\/ld\+json(?:;|$)/i.test(root.getAttribute('type')||'')){
          if(record.structured.length>=L.metadata){omit('structured-count-limit');continue;}const value=root.textContent||'';
          if(value.length>L.structured){omit('structured-size-limit');push(record.structured,{nodeId:elementId,status:'oversized',message:'JSON-LD exceeds preservation limit; not read into capture'});}
          else try{push(record.structured,{nodeId:elementId,status:'parsed',data:clean(JSON.parse(value))});}catch(error){push(record.structured,{nodeId:elementId,status:'malformed',characters:value.length,error:'Malformed JSON-LD; text excluded because privacy cannot be validated'});diagnostics.unsupported.push({documentId:record.id,nodeId:elementId,reason:'Malformed structured metadata excluded with its size/reason; privacy unverified'});diagnostics.complete=false;}
        }
        continue;
      }
      if(['style','noscript','canvas','object','embed','template'].includes(tag)){if(['template','object','embed','canvas'].includes(tag)){diagnostics.unsupported.push({documentId:record.id,nodeId:elementId,reason:tag+' body not preserved; exposed resource declarations remain in inventory'});diagnostics.complete=false;}continue;}
      if(tag==='iframe'||tag==='frame'){
        let child;try{child=root.contentDocument;}catch{}
        if(child?.documentElement&&privacy.access(child.documentElement,false))addDocument(child,record.id,root);
        else{diagnostics.unavailable.push({documentId:record.id,nodeId:elementId,url:values.src||'',reason:'Frame contents inaccessible, protected or not loaded; no request made'});diagnostics.complete=false;}
        continue;
      }
      if(root.shadowRoot){if(++roots<=L.roots){const children=Array.from(root.shadowRoot.childNodes);for(let i=children.length-1;i>=0;i--)scopes.push({page,root:children[i],parent:elementId,record,depth:depth+1});}else omit('shadow-root-limit');}
      const children=Array.from(root.childNodes||[]);for(let i=children.length-1;i>=0;i--)scopes.push({page,root:children[i],parent:elementId,record,depth:depth+1});
    }
    raw.resources=(config.resources||[]).filter(r=>r.category!=='Authenticated-session infrastructure'&&!privacy.session(r.value||'')).slice(0,2500).map(r=>({recordId:r.id}));
    privacy.begin();for(let i=0;i<accepted.length;i++){if(i%100===0){await yieldNow();aborted(signal);}const node=accepted[i];if(!node.isConnected||!privacy.access(node,node.nodeType===3))throw Error('Source privacy or visibility changed during capture; draft discarded.');}
    for(const key of ['errors','unsupported','unavailable']){raw.diagnostics[key+'Count']=diagnostics[key].length;if(diagnostics[key].length>64){raw.diagnostics[key]=diagnostics[key].slice(0,64);omit(key+'-sample-limit');}}
    raw.completedAt=new Date().toISOString();raw.diagnostics.nodes=visited;raw.diagnostics.characters=characters;raw.diagnostics.resourceCount=raw.resources.length;
    aborted(signal);privacy.begin();if(!privacy.access(doc.documentElement,false)||context.url!==doc.URL&&context.url!==context.sourceUrl)throw Error('Source boundary changed during capture; preserved draft was discarded.');
    return clean(raw);
  }
  return {capture,limits:L};
}
