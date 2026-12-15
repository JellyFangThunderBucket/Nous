function createNousContent(options={}){
  const C=['Primary page content','User-generated content','Navigation','Metadata','Media','External references','Advertisements','Interface elements','Background application resources','Authenticated-session infrastructure','Unknown or unattributed resources'];
  let sanitizeWarnings=new Set();
  const TECH=new Set(C.slice(8)), KEY='__nous_content_captures_v2';
  const MAX={nodes:15000,records:3000,chars:600000,text:20000,frames:20,roots:64};
  const secret=/^_*(?:awsaccesskeyid|googleaccessid|hdnts|hdntl|clientsecret|client_secret|jwt(?:token)?|samlresponse|sso[_-]?token|code[_-]?verifier|requestverificationtoken|cf[_-]?(?:clearance|authorization)|gclid|fbclid|msclkid|dclid|twclid|yclid|mc_eid|ga|gid|x[-_]?(?:csrf|xsrf).*|access[_-]?token|refresh[_-]?token|id[_-]?token|token|auth|auth[_-]?token|oauth[_-]?token|authenticity[_-]?token|authorization|nonce|api[_-]?key|csrf.*|xsrf.*|session.*|.*sessionid|sid|phpsessid|jsessionid|cookie|password|passwd|secret|signature|sig|policy|key-pair-id|x-amz-.+|x-goog-.+|chat[_-]?id|conversation[_-]?id|sync[_-]?(?:id|token|guid)|sse[_-]?token|private[_-]?chat.*)$/i;
  const sessionURL=/^(?:https?:\/\/[^/]+)?\/(?:api\/(?:v\d+\/)?|backend-api\/)?(?:chats?|conversations?|messages?|sync|sessions?|oauth|auth|login|logout|modmail|inbox|account|settings)(?:[/?#]|$)|[?&#](?:access_token|sessionid|csrf|sync_token|conversation_id)=/i;
  const normalize=value=>String(value??'').replace(/\s+/g,' ').trim();
  const hash=value=>{let n=2166136261;for(const char of String(value)){n^=char.charCodeAt(0);n=Math.imul(n,16777619);}return (n>>>0).toString(36);};
  const technical=record=>TECH.has(record.category)||record.kind==='resource';
  function safeURL(value,base){if(typeof value!=='string'||!value.trim())return '';try{const url=new URL(value,base);return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}}
  function publicLink(value,base){try{if(typeof value!=='string'||!value.trim())return '';const url=new URL(value,base);return /^(https?:|mailto:|tel:|ftp:)$/i.test(url.protocol)?url.href:'';}catch{return '';}}
  function decodedKey(value){let key=String(value);for(let pass=0;pass<4;pass++){try{const next=decodeURIComponent(key.replace(/\+/g,' '));if(next===key)break;key=next;}catch{break;}}return key;}
  const sensitiveKey=key=>secret.test(decodedKey(key))||/(?:^|[._-])(?:session[-_]?token|csrf[-_]?token|auth[-_]?token)(?:$|[._-])/i.test(decodedKey(key));
  function encodedValue(value,clean,depth=0){
    let decoded=value,layers=0;
    for(;layers<5;layers++){
      if(/^(?:https?|ftp):\/\/|^\/[^/]/i.test(decoded)||/^[{[]/.test(decoded)){
        let result=decoded;
        if(/^[{[]/.test(decoded)){if(decoded.length>200000)return '[REDACTED oversized nested value]';try{const data=JSON.parse(decoded),safe=sanitize(data);if(JSON.stringify(safe)!==JSON.stringify(data))result=JSON.stringify(safe);}catch{return value;}}
        else result=clean(decoded,depth+1);
        if(result===decoded)return value;for(let pass=0;pass<layers;pass++)result=encodeURIComponent(result);return result;
      }
      try{const next=decodeURIComponent(decoded);if(next===decoded)return value;decoded=next;}catch{return value;}
    }
    return /(?:token|secret|signature|session|authorization)/i.test(decoded)?'[REDACTED nested value]':value;
  }
  function redactURL(value,session=false,depth=0){
    if(depth>6)return '[REDACTED nested value]';
    let text=String(value).replace(/^((?:https?|ftp):\/\/)[^/@\s]+@/i,'$1');
    const privateContext=session||sessionURL.test(text);
    text=text.replace(/([?&#;])([^=&#;\s]+)=([^&#;\s"'<>]*)/g,(all,separator,key,part)=>{
      const decoded=decodedKey(key);
      if(sensitiveKey(decoded)||(privateContext&&/^(?:id|thread|thread_id|uuid|device|device_id|client|conversation|chat|channel|channel_id|room_id|sync|user|user_id|username|email|uid|client_id|code|state|_id)$/i.test(decoded)))return separator+key+'=[REDACTED]';
      const inner=encodedValue(part,(value,nested)=>redactURL(value,privateContext,nested),depth);
      return inner===part?all:separator+key+'='+inner;
    });
    if(privateContext)text=text.replace(/(\/(?:chats?|conversations?|sessions?|messages?|inbox|modmail|sync|tokens?|account|settings|oauth|auth|login|logout))(?:\/[^?#]*)?/gi,'$1/[REDACTED]');
    return text;
  }
  function redactText(value,session=false){
    let text=String(value);
    if(/^[{[]/.test(text)&&text.length<=200000){try{const data=JSON.parse(text),clean=sanitize(data);if(JSON.stringify(clean)!==JSON.stringify(data))text=JSON.stringify(clean);}catch{}}
    text=text.replace(/\b(?:https?|ftp)%[^\s<>"']+/gi,value=>encodedValue(value,(url,depth)=>redactURL(url,session,depth)));
    return redactURL(text.replace(/(?:https?|ftp):\/\/[^\s<>"']+/gi,url=>redactURL(url,session))
      .replace(/\bBearer\s+[A-Za-z0-9._~+\/-]+/gi,'Bearer [REDACTED]')
      .replace(/\b(?:Authorization|Proxy-Authorization)\s*:\s*(?:Basic|Token)\s+[A-Za-z0-9+/=._-]+/gi,'Authorization: [REDACTED]')
      .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\b/g,'[REDACTED]')
      .replace(/\b(access[_ -]?token|refresh[_ -]?token|api[_ -]?key|csrf[_ -]?token|session[_ -]?id)(\s*[:=]\s*)["']?[^\s"'<>&]+/gi,(_,name,separator)=>name+separator+'[REDACTED]'),session);
  }
  function sanitize(value,key='',session=false,depth=0){
    if(depth>64){sanitizeWarnings.add('structured-depth-limit');return '[Depth limit]';}
    if(sensitiveKey(key)||session&&depth>1&&/^(?:id|thread_id|device_id|channel_id|room_id|client_id|user_id|username|email|uid)$/i.test(decodedKey(key)))return '[REDACTED]';
    if(typeof value==='string')return /^(?:blob:|data:(?:video\/|audio\/|application\/(?:x-mpegurl|vnd\.apple\.mpegurl|dash\+xml)))/i.test(value)?'[REDACTED session/inline media URL]':redactText(value,session);
    if(Array.isArray(value)){if(value.length>20000)sanitizeWarnings.add('structured-array-limit');return value.slice(0,20000).map(item=>sanitize(item,'',session,depth+1));}
    if(value&&typeof value==='object'){
      const result={};
      for(const [name,item] of Object.entries(value))if(!['__proto__','constructor','prototype'].includes(name))result[name]=sanitize(item,name,session,depth+1);
      return result;
    }
    return value;
  }
  function localModificationData(value){
    if(!value)return null;
    if(value.schema!=='nous-live-workspace'||value.version!==1||typeof value.workspaceId!=='string'||value.workspaceId.length>120||value.scope!=='locally-modified-live-dom'||!Number.isInteger(value.changes)||value.changes<1||value.changes>1000000)throw Error('Invalid live modification provenance');
    return {schema:'nous-live-workspace',version:1,workspaceId:value.workspaceId,revision:Math.max(0,Math.min(1000000000,Number(value.revision)||0)),scope:value.scope,changes:value.changes,priorEdits:!!value.priorEdits,historyAvailable:!!value.historyAvailable,notice:'Captured after local Nous edits; this is not an unmodified original page.'};
  }
  function cleanRecord(record){
    const session=record.category===C[9], cleaned=sanitize(record,'',session);
    if(session&&record.kind==='resource'&&!/^https?:/i.test(record.value||''))cleaned.value='[REDACTED]';
    if(session){cleaned.sourceElement='[REDACTED session selector]';cleaned.observations=[];if(cleaned.captures)cleaned.captures=cleaned.captures.map(item=>({sourcePageUrl:redactURL(item.sourcePageUrl||'',true),capturedAt:item.capturedAt,sourceElement:'[REDACTED]'}));if(cleaned.attribution)cleaned.attribution.evidence=[];}
    if(record.privatePage){for(const key of ['sourcePageUrl','sourceDocumentUrl','canonicalUrl','permalink']){try{cleaned[key]=new URL(record[key]||record.sourcePageUrl).origin+'/[REDACTED]';}catch{cleaned[key]='[REDACTED]';}}}
    if(session)for(const key of ['value','sourcePageUrl','canonicalUrl','permalink'])if(typeof cleaned[key]==='string')cleaned[key]=redactURL(cleaned[key],true);
    return cleaned;
  }
  const win=options.window||window, adapters=options.adapters||[];
  let entries=new Map(),nodeIds=new WeakMap(),siblingCache=new WeakMap(),indexedNodes=0,nextNode=0,context=null,pageKey='',active=false,live=true,destroyed=false;
  let observers=[],listeners=[],restores=[],timer=0,idle=0,dirty=new Set(),roots=new Set(),frameSeen=new Set(),frameWatching=new Set(),frameRemovers=new Map(),documentFrames=new WeakMap(),pass=0;
  let visibleCache=new WeakMap(),privateCache=new WeakMap(),styleCache=new WeakMap(),exclusionReason=new WeakMap(),depthCache=new WeakMap(),permalinkCache=new WeakMap(),canonicalCache=new WeakMap(),categoryCache=new WeakMap(),assistiveCache=new WeakMap(),loaded=false;
  let reservedIds=new Map(),ownerSlots=new WeakMap(),elementSlots=new WeakMap(),emittedFields=new WeakMap();
  let jobs=[],continuation=0,waiters=[],visited=new WeakSet(),nodeRecords=new WeakMap(),frameRecords=new WeakMap(),recordLimit=MAX.records,needsPrune=false,lastPublished=0;
  let resourceCache=null,resourceVersion=0,resourceIdentities=new Map(),resourceSerial=0,rowOrigins=new WeakMap(),exportRestrictions=new WeakMap();
  let truncations=new WeakMap();
  const clock=()=>win.performance?.now?.()??Date.now();
  let fidelityRuntime=null,fidelityRequest=null;
  let historyRevision=0,captureSerial=0,captures=[],limits={pages:10,records:5000,bytes:1500000},storageError='',lastStats={},lastUpdate={};
  let recordWrites=0,captureStatus={status:'not-saved',attempts:0,failures:0,code:'no-saved-captures',message:'Live observations are not saved automatically. Use Capture page to save this page.'};
  const now=()=>new Date().toISOString();
  const parent=el=>el?.parentElement||el?.getRootNode?.().host||null;
  const ours=el=>{for(let node=el;node;node=parent(node))if(node===options.host||node.id==='nous-bookmarklet')return true;return false;};
  const selector=el=>{
    const parts=[];let node=el;
    for(let depth=0;node?.nodeType===1&&depth<6;depth++,node=parent(node)){
      const tag=node.localName||'element';let part=tag;
      if(node.id&&/^[\w-]{1,80}$/.test(node.id)){parts.unshift(tag+'#'+node.id);break;}
      const owner=node.parentElement||(node.parentNode?.nodeType===11?node.parentNode:null);if(owner){if(!siblingCache.has(owner))siblingCache.set(owner,{indices:new WeakMap(),counts:new Map(),next:owner.firstElementChild});
        const cache=siblingCache.get(owner);
        while(cache.next&&!cache.indices.has(node)){if(indexedNodes++>=MAX.nodes){lastStats.limited=true;break;}const child=cache.next,count=(cache.counts.get(child.localName)||0)+1;cache.counts.set(child.localName,count);cache.indices.set(child,count);cache.next=child.nextElementSibling;}
        const index=siblingCache.get(owner).indices.get(node);if(index)part+=':nth-of-type('+index+')';else lastStats.selectorWarning='Some selectors omit sibling positions because indexing reached its bound.';}
      if(node.getRootNode?.().host)part='::shadow '+part;
      parts.unshift(part);
    }
    return parts.join(' > ');
  };
  function styleOf(el){if(!styleCache.has(el))styleCache.set(el,el.ownerDocument.defaultView?.getComputedStyle(el));return styleCache.get(el);}
  function privateRegion(el){
    if(!el)return false;
    if(privateCache.has(el))return privateCache.get(el);
    let value=false,baseDepth=0;const chain=[];
    for(let node=el;node;node=parent(node)){
      if(chain.length>=64){privateCache.set(el,true);exclusionReason.set(el,'ancestry');return true;}
      if(node!==el&&privateCache.has(node)){value=privateCache.get(node);baseDepth=depthCache.get(node)||0;if(exclusionReason.get(node)==='ancestry')exclusionReason.set(el,'ancestry');break;}
      chain.push(node);
      if(node.matches?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-private],[data-privacy="private"]')){value=true;break;}
      const label=[node.getAttribute?.('aria-label'),node.getAttribute?.('data-testid'),node.id,node.getAttribute?.('class')].filter(Boolean).join(' ');
      if(/(?:^|[\s_-])(?:private-chat|chat-drawer|chat-window|chat-container|direct-messages?|modmail|inbox|account-menu|login-form|session-info)(?:$|[\s_-])/i.test(label)){value=true;break;}
    }
    if(baseDepth+chain.length>64){privateCache.set(el,true);exclusionReason.set(el,'ancestry');return true;}
    for(let index=chain.length-1;index>=0;index--){const node=chain[index];depthCache.set(node,++baseDepth);privateCache.set(node,value);}return value;
  }
  function visible(el){
    if(visibleCache.has(el))return visibleCache.get(el);
    let value=false;for(const rect of el?.getClientRects?.()||[])if(rect.width>0&&rect.height>0){value=true;break;}
    if(value){
      const style=styleOf(el);
      if(style?.visibility==='hidden'||style?.visibility==='collapse')value=false;
      for(let node=el;value&&node;node=parent(node)){
        const css=styleOf(node);
        if(node.hasAttribute('hidden')||node.getAttribute('aria-hidden')==='true'||css&&(css.display==='none'||Number(css.opacity)===0||css.contentVisibility==='hidden'))value=false;
      }
    }
    visibleCache.set(el,value);return value;
  }
  function text(el){
    const walker=el.ownerDocument.createTreeWalker(el,4);let value='',visited=0,previousBlock=null;const includeAssistive=assistive(el),blocks='p,li,blockquote,pre,dt,dd,h1,h2,h3,h4,h5,h6,figcaption';
    for(let node=walker.nextNode();node&&visited++<2000;node=walker.nextNode()){
      const owner=node.parentElement;
      if(owner&&!ours(owner)&&!privateRegion(owner)&&visible(owner)&&(includeAssistive||!assistive(owner))&&!owner.closest('script,style,noscript,template')&&(!el.matches(blocks)||owner.closest(blocks)===el)){const block=owner.closest('p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,div,section');if(value&&block!==previousBlock&&!/\s$/.test(value))value+=' ';value+=node.nodeValue;previousBlock=block;}
      if(value.length>=MAX.text)break;
    }
    if(value.length>=MAX.text||visited>=2000){truncations.set(el,'Text limited to 20,000 characters or 2,000 text nodes');lastStats.limited=true;lastStats.textTruncated=(lastStats.textTruncated||0)+1;}
    return (el.localName==='pre'?value.trimEnd():normalize(value)).slice(0,MAX.text);
  }
  function protectedDocument(doc){
    return !!doc?.querySelector('main[data-access-blocked="true"],body[data-access-blocked="true"]')||/^(?:just a moment|access denied|attention required|verify (?:that )?you are human|security check|request blocked|robot check)(?:\b|\s*[.!…])/i.test(doc?.title?.trim()||'')&&!!doc?.querySelector('#challenge-form,#cf-challenge-running,#cf-challenge-stage');
  }
  function rejection(reason){lastStats.elementsRejected=(lastStats.elementsRejected||0)+1;const reasons=lastStats.rejections||(lastStats.rejections={});reasons[reason]=(reasons[reason]||0)+1;}
  function extractionError(error){lastStats.errors=(lastStats.errors||0)+1;lastStats.limited=true;lastStats.reasons?.add('extraction-error');const samples=lastStats.errorSamples||(lastStats.errorSamples=[]);if(samples.length<3)samples.push(redactText(String(error?.message||error)).slice(0,180));}
  function renderedFallback(el,frames,adapter){
    if(hasRecordedText(el)||el.childNodes.length===el.children.length)return;
    if(ours(el)||privateRegion(el)||assistive(el)||el.closest('head,script,style,noscript,template,canvas,iframe,object,svg title,svg desc'))return;
    for(let owner=parent(el);owner;owner=parent(owner))for(const id of nodeRecords.get(owner)||[]){const record=entries.get(id)?.record;if(record&&textKinds.has(record.kind)&&record.kind!=='text-fragment'&&record.extractionMethod!=='rendered-text-fallback')return;}
    const css=styleOf(el);if(css?.visibility==='hidden'||css?.visibility==='collapse')return;
    for(let owner=el;owner;owner=parent(owner)){const style=styleOf(owner);if(owner.hasAttribute('hidden')||owner.getAttribute('aria-hidden')==='true'||style&&(style.display==='none'||Number(style.opacity)===0||style.contentVisibility==='hidden'))return;}
    const parts=[],positions=[];let chars=0,index=0;
    for(const node of el.childNodes){
      if(index>=MAX.nodes||chars>=MAX.text){lastStats.limited=true;lastStats.reasons.add('fallback-text-limit');break;}
      const position=index++;if(node.nodeType!==3||!normalize(node.nodeValue.slice(0,MAX.text)))continue;
      lastStats.fallbackTextNodes=(lastStats.fallbackTextNodes||0)+1;
      const range=el.ownerDocument.createRange();let rendered=false;
      try{range.setStart(node,0);range.setEnd(node,Math.min(node.length,MAX.text));rendered=Array.from(range.getClientRects()).some(rect=>rect.width>0&&rect.height>0);}finally{range.detach?.();}
      if(!rendered)continue;if(node.nodeValue.length>MAX.text-chars){lastStats.limited=true;lastStats.reasons.add('fallback-text-limit');truncations.set(el,'Rendered text limited to 20,000 characters');}const value=node.nodeValue.slice(0,MAX.text-chars);parts.push(value);positions.push(position);chars+=value.length;
    }
    const value=normalize(parts.join(' '));if(value)make(el,'rendered-text',value,categoryOf(el,adapter),frames,{extractionMethod:'rendered-text-fallback',sourceTextNodes:positions,attribution:{classification:'Rendered text fallback',confidence:'medium',explanation:'Visible text-node ranges not covered by structured extraction. DOM provenance is retained; semantic meaning and authorship are unverified.',evidence:[selector(el)],subject:null}});
  }
  function fallbackVisible(el,positions){
    if(privateRegion(el)||ours(el)||assistive(el))return false;
    const css=styleOf(el);if(css?.visibility==='hidden'||css?.visibility==='collapse')return false;
    for(let owner=el;owner;owner=parent(owner)){const style=styleOf(owner);if(owner.hasAttribute('hidden')||owner.getAttribute('aria-hidden')==='true'||style&&(style.display==='none'||Number(style.opacity)===0||style.contentVisibility==='hidden'))return false;}
    for(let index=0;index<Math.min(positions?.length||0,MAX.nodes);index++){const node=el.childNodes[positions[index]];if(node?.nodeType===3&&normalize(node.nodeValue.slice(0,MAX.text))){const range=el.ownerDocument.createRange();try{range.setStart(node,0);range.setEnd(node,Math.min(node.length,MAX.text));if(Array.from(range.getClientRects()).some(rect=>rect.width>0&&rect.height>0))return true;}finally{range.detach?.();}}}return false;
  }
  function bodyHasContent(body){let count=0;for(let node=body.firstChild;node;node=node.nextSibling){if(++count>128)return true;if(node.nodeType===3?normalize(node.nodeValue.slice(0,MAX.text)):node.nodeType===1&&!ours(node)&&!node.matches('script,style,template,noscript'))return true;}return false;}
  function extractionDiagnostics(rows=[]){
    let characters=0,primaryCharacters=0,fallback=0,structured=0;
    for(const row of rows)if(textKinds.has(row.kind)&&row.category!==C[3]&&(row.availability==='visible'||row.availability==='assistive')){characters+=row.value.length;if(row.category!==C[2]&&row.category!==C[6]&&row.category!==C[7]&&row.availability==='visible')primaryCharacters+=row.value.length;if(row.extractionMethod==='rendered-text-fallback')fallback++;else structured++;}
    const doc=context?.doc,readiness={readyState:doc?.readyState||'unavailable',documentElement:!!doc?.documentElement,body:!!doc?.body,renderingContext:!!doc?.defaultView,hidden:!!doc?.hidden};
    const waiting=!!doc&&(!readiness.documentElement||!readiness.body||readiness.readyState==='loading');
    let state='rendered',message=characters+' rendered characters extracted.';
    if(lastStats.protectedPage){state='protected';message='An access challenge or blocked-page marker is present. Protected content was not read; use the website normally.';}
    else if(lastStats.restrictedPage){state='restricted';message='Private/session document excluded. No protected text was read.';}
    else if(!doc||!readiness.renderingContext){state='inaccessible';message='No accessible rendered document is available. Metadata or HTML source alone does not establish rendered content.';}
    else if(waiting){state='waiting-for-document';message='The document is still loading or has no body. Live observes readiness and inserted content; rescan after it renders.';}
    else if(!characters){const excluded=lastStats.hiddenContent||lastStats.restricted||lastStats.reasons?.has('inaccessible-frame');const body=doc.body,empty=body&&!bodyHasContent(body);state=empty?'empty-rendered-body':excluded?'excluded-content':'no-rendered-text';message=excluded&&!empty?'No rendered text passed the filters. Hidden/private regions or inaccessible frames were excluded.':empty?'The accessible body is empty at this observation. Dynamic content may arrive later; keep Live on or Rescan.':'Only metadata, structural elements or non-text media were found. No accessible rendered text was extracted; content may be unloaded or drawn outside the text DOM.';}
    else if(!primaryCharacters){state='interface-only';message='Rendered navigation/interface text was found, but no primary page text. Content may still be unloaded.';}
    if(fallback)message+=' Rendered-text fallback preserved '+fallback+' uncovered text element'+(fallback===1?'':'s')+'.';
    return {state,message,documentReadiness:readiness,elementsDiscovered:lastStats.nodes||0,elementsAccepted:lastStats.elementsAccepted||0,elementsRejected:lastStats.elementsRejected||0,rejectionReasons:{...lastStats.rejections},charactersExtracted:characters,primaryCharactersExtracted:primaryCharacters,method:fallback?(structured?'structured-dom + rendered-text-fallback':'rendered-text-fallback'):structured?'structured-dom':rows.some(row=>row.availability==='declared')?'declared-metadata-only':'none',fallbackTextNodes:lastStats.fallbackTextNodes||0,errors:lastStats.errors||0,errorSamples:lastStats.errorSamples||[],countsScope:'Current extraction pass; pruned descendants are not counted. Character totals describe retained rendered records.',capture:{...captureStatus,savedCaptures:captures.length},storageError};
  }
  function adapterFor(doc){return adapters.find(adapter=>adapter.matches(doc))||null;}
  function restrictedDocument(doc,url){
    const path=new URL(url).pathname;
    return /^\/(?:messages?|inbox|modmail|chats?|account|settings|login|oauth|notifications)(?:\/|$)/i.test(path)||!!doc?.querySelector('[data-private-page="true"],main[data-requires-auth],article[data-requires-auth],main[data-authenticated-content],html[data-private],body[data-private]')||!!(doc&&adapterFor(doc)?.restrictedDocument?.(doc));
  }
  function publicPageURL(url=context?.url||'',doc=context?.doc){
    try{return (restrictedDocument(doc,url)||doc?.URL&&restrictedDocument(doc,doc.URL))?new URL(url).origin+'/[REDACTED]':redactURL(url);}catch{return redactURL(url);}
  }
  function semantic(el,adapter){
    const special=adapter?.identify(el);if(special)return special;
    if(el.matches('[itemtype*="Comment"],.comment,[data-comment-id],[data-testid="comment"]'))return {kind:'comment',category:C[1]};
    if(el.matches('[data-post-id],.forum-post,.post-content'))return {kind:'post',category:C[1]};
    if(el.matches('article,[role="article"],[itemtype*="Article"]'))return {kind:'article',category:C[0]};
    if(el.matches('figure'))return {kind:'figure',category:C[4]};
    if(el.matches('nav,[role="navigation"]'))return {kind:'navigation',category:C[2]};
    if(el.matches('main,[role="main"]'))return {kind:'main',category:C[0]};
    if(el.matches('section,[role="region"]'))return {kind:'section',category:C[0]};
    return null;
  }
  function assistive(el){
    if(!assistiveCache.has(el)){
      const css=styleOf(el),label=String(el.className||'');
      assistiveCache.set(el,/\b(?:sr-only|screen-reader-text|visually-hidden|mw-visually-hidden)\b/i.test(label)||!!(css&&(css.clipPath==='inset(50%)'||/^rect\(0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?\)$/.test(css.clip||''))));
    }
    return assistiveCache.get(el);
  }
  function categoryOf(el,adapter){
    if(categoryCache.has(el))return categoryCache.get(el).category;
    const chain=[];let node=el,flags={ad:false,nav:false,ui:false,primary:false,ugc:false};
    while(node&&!categoryCache.has(node)&&chain.length<64){chain.push(node);node=parent(node);}
    if(node&&categoryCache.has(node))flags={...categoryCache.get(node)};
    for(const item of chain.reverse()){
      flags={...flags};const kind=semantic(item,adapter);
      if(item.matches('[data-ad],[data-ad-slot],[aria-label="Advertisement" i],.advertisement,.sponsored,.promotedlink,shreddit-ad-post,[data-promoted="true"],[is-promoted="true"]'))flags.ad=true;
      if(item.matches('nav,[role="navigation"],.navbox,.vector-toc,.toc'))flags.nav=true;
      if(item.matches('button,[role="button"],label,form,[role="dialog"],.mw-editsection,.vector-page-tools,.avatar,.profile-avatar')||assistive(item))flags.ui=true;
      if(kind&&['main','article','post','comment'].includes(kind.kind)){flags.primary=true;if(kind.category===C[1])flags.ugc=true;}
      if(!flags.primary&&item.matches('header,footer,aside,[role="banner"],[role="contentinfo"]'))flags.shell=true;
      flags.category=flags.ad?C[6]:flags.nav?C[2]:flags.ui?C[7]:flags.ugc?C[1]:flags.primary?C[0]:flags.shell?C[7]:C[0];categoryCache.set(item,flags);
    }
    return categoryCache.get(el)?.category||C[10];
  }
  function firstParty(host,doc){
    try{const site=new URL(doc.URL).hostname;return host===site||!!adapterFor(doc)?.firstParty?.(host)||/(^|\.)wikipedia\.org$/i.test(site)&&/(^|\.)(?:wikipedia\.org|wikimedia\.org|wikimediafoundation\.org)$/i.test(host);}catch{return false;}
  }
  function canonicalInfo(doc){
    if(!canonicalCache.has(doc)){
      const declared=safeURL(doc.querySelector('link[rel~="canonical"]')?.getAttribute('href'),doc.baseURI);
      canonicalCache.set(doc,adapterFor(doc)?.canonical?.(doc,declared)||{url:declared,declared,confidence:'medium',explanation:'Document-declared canonical; not independently verified.'});
    }
    const evidence=canonicalCache.get(doc);if(evidence.declared&&evidence.url!==evidence.declared)lastStats.reasons?.add('canonical-declaration-rejected');return evidence;
  }
  function canonical(doc){return canonicalInfo(doc).url||'';}
  function token(el){if(!nodeIds.has(el))nodeIds.set(el,new Map());return nodeIds.get(el);}
  function pageIdentity(value){try{const url=new URL(redactURL(value));url.hash='';return url.href;}catch{return redactURL(value);}}
  function idFor(el,kind){
    const ids=token(el),cached=ids.get(kind);
    const adapter=adapterFor(el.ownerDocument),frames=documentFrames.get(el.ownerDocument)||[];
    const evidence=adapter?canonicalInfo(el.ownerDocument):null,frameScope=frames.map(frame=>selector(frame)).join('|');
    const documentKey=evidence?.postIdentity?adapter.name+':post:'+evidence.postIdentity+'|'+frameScope:el.ownerDocument===context?.doc?pageKey:pageIdentity(el.ownerDocument.URL)+'|'+frameScope;
    let owner=el,scope='';
    while(owner){scope=adapter?.identity?.(owner)||owner.getAttribute?.('data-comment-id')||owner.getAttribute?.('data-post-id')||'';if(scope)break;owner=parent(owner);}
    const identity=scope+'|'+(adapter?.identity?.(el)||el.getAttribute?.('data-comment-id')||el.getAttribute?.('data-post-id')||el.id||selector(el)),identityKey=documentKey+'|'+identity+'|'+kind;
    if(cached?.key===identityKey&&(!reservedIds.has(cached.id)||reservedIds.get(cached.id)===el)){reservedIds.set(cached.id,el);return cached.id;}
    const key=documentKey+'|'+identity+'|'+kind,base='n-'+hash(key)+'-'+hash(key.split('').reverse().join(''));let id=base,suffix=0;
    while(reservedIds.has(id)&&reservedIds.get(id)!==el)id=base+'~'+(++suffix);
    if(suffix){lastStats.identityWarning='Ambiguous repeated DOM identifiers were disambiguated; identity across replacement is uncertain.';lastStats.reasons?.add('ambiguous-dom-identity');}
    reservedIds.set(id,el);ids.set(kind,{id,key:identityKey});return id;
  }
  function duplicateKey(el,kind,adapter,record){
    if(record.semanticIdentity)return '';
    let owner=parent(el);while(owner&&!adapter?.identity?.(owner))owner=parent(owner);if(!owner)return '';
    if(!elementSlots.has(el))elementSlots.set(el,new Map());const slots=elementSlots.get(el);
    if(!slots.has(kind)){if(!ownerSlots.has(owner))ownerSlots.set(owner,new Map());const counts=ownerSlots.get(owner),index=(counts.get(kind)||0)+1;counts.set(kind,index);slots.set(kind,index);}
    return JSON.stringify([record.sourceDocumentUrl,record.framePath,adapter.identity(owner),kind,slots.get(kind),record.category,record.value,record.permalink,record.href||'',record.property||'']);
  }
  function permalink(el){
    const doc=el.ownerDocument,adapter=adapterFor(doc),pending=[];let depth=0;
    if(el.matches?.('a[href]'))return safeURL(el.getAttribute('href'),doc.baseURI)||canonical(doc)||safeURL(doc.URL);
    for(let node=el;node&&depth++<32;node=parent(node)){
      if(permalinkCache.has(node)){const address=permalinkCache.get(node);for(const item of pending)permalinkCache.set(item,address);return address;}
      const info=semantic(node,adapter);if(!info)continue;pending.push(node);
      const platform=adapter?.permalink?.(node,info.kind);if(platform){for(const item of pending)permalinkCache.set(item,platform);return platform;}
      const links=node.querySelectorAll('a[rel~="bookmark"],a.bylink,a[slot="permalink"],a[data-testid="comment_timestamp"],a[itemprop="url"]');let address='';
      for(const link of Array.from(links).slice(0,40)){let owner=parent(link),steps=0;while(owner&&!semantic(owner,adapter)&&steps++<32)owner=parent(owner);if(owner===node){address=safeURL(link.getAttribute('href'),doc.baseURI);if(address)break;}}
      if(!address&&info.kind==='comment'&&node.id&&/^[\w-]{1,100}$/.test(node.id))address=safeURL('#'+node.id,doc.URL);
      if(address){for(const item of pending)permalinkCache.set(item,address);return address;}
    }
    const address=canonical(doc)||safeURL(doc.URL);for(const item of pending)permalinkCache.set(item,address);permalinkCache.set(el,address);return address;
  }
  function parentId(el,adapter){
    let depth=0;for(let node=parent(el);node&&depth++<64;node=parent(node)){const info=semantic(node,adapter);if(info)return idFor(node,info.kind);}
    return '';
  }
  function make(el,kind,value,category,frames=[],extra={}){
    const adapter=adapterFor(el.ownerDocument), capturedAt=lastStats.capturedAt||now();documentFrames.set(el.ownerDocument,frames);
    const record={id:idFor(el,kind),parentId:parentId(el,adapter),kind,category,value:String(value||'').slice(0,MAX.text),sourcePageUrl:context.url,canonicalUrl:canonical(el.ownerDocument),capturedAt,
      sourceDocumentUrl:el.ownerDocument.URL||context.url,framePath:frames.map(frame=>({sourceElement:selector(frame),sourceDocumentUrl:frame.ownerDocument.URL,href:safeURL(frame.getAttribute('src'),frame.ownerDocument.baseURI)})),sourceElement:selector(el),permalink:permalink(el),availability:'visible',
      attribution:{classification:'Rendered document content',confidence:'high',explanation:'Read from this rendered element; public availability and authorship are not independently verified.',evidence:[selector(el)],subject:null},...extra};
    record.extractionMethod=extra.extractionMethod||(kind==='availability'?'availability-diagnostic':record.availability==='declared'||kind==='page-title'?'declared-metadata':'structured-dom');
    if(!record.value&&kind!=='resource')return;
    if(truncations.has(el)||String(value||'').length>MAX.text){record.truncation=truncations.get(el)||'Value limited to 20,000 characters';lastStats.limited=true;lastStats.reasons.add('text-limit');}
    if(record.availability==='visible'&&assistive(el)){record.contextRole='accessibility';record.availability='assistive';}
    const previous=entries.get(record.id);
    const payload=record.value.length+(record.structured?JSON.stringify(record.structured).length:0),size=payload-(previous?.size||0);
    if(!previous&&entries.size>=recordLimit||lastStats.characters+size>MAX.chars){lastStats.omitted++;lastStats.limited=true;lastStats.reasons.add(entries.size>=recordLimit?'record-budget':'character-budget');return;}
    recordWrites++;lastStats.characters+=size;entries.set(record.id,{record,element:el,frames,size:payload,duplicateKey:duplicateKey(el,kind,adapter,record)});
    if(!nodeRecords.has(el))nodeRecords.set(el,new Set());nodeRecords.get(el).add(record.id);
    for(const frame of frames){if(!frameRecords.has(frame))frameRecords.set(frame,new Set());frameRecords.get(frame).add(record.id);}return record;
  }
  function hasFieldOwner(el,adapter){for(let node=parent(el);node;node=parent(node)){if(emittedFields.has(node))return true;if(semantic(node,adapter))break;}return false;}
  const textKinds=new Set(['text','text-fragment','rendered-text','heading','post-title','author','body','community','score','engagement','timestamp','caption','interface','link','microdata','profile-description']);
  function hasRecordedText(el,metadata=true){for(const id of nodeRecords.get(el)||[]){const kind=entries.get(id)?.record.kind;if(textKinds.has(kind)&&(metadata||kind!=='microdata'))return true;}return false;}
  function hasBlockOwner(el){
    if(assistive(el))return false;
    for(let node=parent(el);node;node=parent(node)){if(hasRecordedText(node,false))return true;if(semantic(node,adapterFor(el.ownerDocument)))break;}
    return false;
  }
  function changedTextScope(el){
    const adapter=adapterFor(el.ownerDocument);let scope=el;
    for(let node=el;node;node=parent(node)){if(node!==el&&semantic(node,adapter))break;if(hasRecordedText(node))scope=node;}
    return scope;
  }
  function inspect(el,frames,adapter){
    if(ours(el))return false;
    const info=semantic(el,adapter);
    if(privateRegion(el)){
      if(exclusionReason.get(el)==='ancestry'){lastStats.limited=true;make(el,'availability','DOM ancestry limit reached; content not read',C[10],frames,{availability:'unavailable'});return false;}
      if(!privateRegion(parent(el))){lastStats.restricted=(lastStats.restricted||0)+1;make(el,'availability','Restricted or session region excluded',C[9],frames,{availability:'restricted',attribution:{classification:'Session or private interface',confidence:'medium',explanation:'Private/session structural markers; text and form values were not read.',evidence:[selector(el)],subject:null}});}
      return false;
    }
    if(!visible(el)){
      const before=recordWrites;renderedFallback(el,frames,adapter);if(recordWrites>before)return true;
      lastStats.hidden++;if(!el.matches('html,head,body,meta,link,script,style,title,template,noscript'))lastStats.hiddenContent=(lastStats.hiddenContent||0)+1;
      if(info?.kind==='comment'||info?.kind==='post')make(el,info.kind,'Hidden '+info.kind+'; text not extracted',info.category,frames,{availability:'hidden'});
      const css=styleOf(el);
      return !el.hasAttribute('hidden')&&el.getAttribute('aria-hidden')!=='true'&&!!css&&css.display!=='none'&&Number(css.opacity)!==0&&css.contentVisibility!=='hidden';
    }
    const category=categoryOf(el,adapter), tag=el.localName;
    if(info)make(el,info.kind,el.getAttribute('aria-label')||info.kind,category,frames,{adapter:adapter?.name||'Generic',semanticIdentity:adapter?.identity?.(el)||'',declaredParent:adapter?.parentIdentity?.(el)||''});
    let field=adapter?.field(el)||'';
    if(!field&&el.matches('[itemprop="author"],.author,a[rel="author"]'))field='author';
    if(!field&&el.matches('[itemprop="interactionCount"],.engagement-count,[data-public-metric]'))field='engagement';
    if(!field&&el.matches('[itemprop="about"],.community-name,.category-name'))field='community';
    if(field){for(let ancestor=parent(el);ancestor;ancestor=parent(ancestor)){if(emittedFields.get(ancestor)===field||adapter?.field(ancestor)===field){field='';break;}if(semantic(ancestor,adapter))break;}}
    const authorContext=field!=='author'||category!==C[2]&&category!==C[7]&&!!parentId(el,adapter)&&!el.matches('button,[role="button"],img')&&!el.closest('.avatar,.profile-avatar,[slot*="avatar"]')&&!!text(el);
    if(field==='author'&&!authorContext)field='';
    if(field==='body'&&el.querySelector('p,li,blockquote,pre,h1,h2,h3,h4,h5,h6'))field='';
    if(field==='score'&&!/\d/.test(text(el)))field='';
    if(field){const value=text(el)||el.getAttribute('aria-label')||'';let fieldCategory=category;if(value){const profile=field==='author'&&el.localName==='a'?safeURL(el.getAttribute('href'),el.ownerDocument.baseURI):'';let username='';if(profile){try{const match=new URL(profile).pathname.match(/^\/(?:user|users|u)\/([^/]+)\/?$/);if(match)username=decodeURIComponent(match[1]);}catch{username='';}}if(make(el,field,value,fieldCategory,frames,field==='author'?{username,displayName:value,profileUrl:profile,href:profile}:{}))emittedFields.set(el,field);}}
    if(field){}
    else if(/^h[1-6]$/.test(tag))make(el,'heading',text(el),category,frames,{level:Number(tag[1])});
    else if(tag==='time')make(el,'timestamp',text(el)||el.getAttribute('datetime')||'',category,frames,{datetime:el.getAttribute('datetime')||''});
    else if(tag==='a'&&el.hasAttribute('href')){
      const href=publicLink(el.getAttribute('href'),el.ownerDocument.baseURI);
      if(href){const external=new URL(href).origin!==new URL(el.ownerDocument.URL).origin;make(el,'link',text(el)||el.getAttribute('aria-label')||href,category===C[0]&&external?C[5]:category,frames,{href,permalink:/^https?:/i.test(href)?href:canonical(el.ownerDocument)||safeURL(el.ownerDocument.URL)});}
    }else if(/^(img|video|audio)$/.test(tag)){
      const raw=el.currentSrc||el.getAttribute('src')||el.getAttribute('data-src')||el.querySelector?.('source[src]')?.getAttribute('src')||'';
      const href=safeURL(raw,el.ownerDocument.baseURI),caption=el.getAttribute('alt')||el.getAttribute('aria-label')||'';
      let availability='visible';if(tag==='img'&&!el.naturalWidth)availability=!el.currentSrc&&!el.getAttribute('src')&&el.getAttribute('data-src')?'unloaded':el.complete?'unavailable':'unloaded';
      make(el,'media',caption||href||tag,[C[6],C[7],C[2]].includes(category)?category:C[4],frames,{href,availability,mediaType:tag,caption,attribution:{classification:'Embedded media reference',confidence:'high',explanation:'The element references this URL; availability does not prove playback, rendering, identity or ownership.',evidence:[selector(el)],subject:null}});
    }else if(tag==='figcaption')make(el,'caption',text(el),C[4],frames);
    else if(/^(p|li|blockquote|pre|dt|dd)$/.test(tag))make(el,'text',text(el),category,frames);
    else if(/^(button|label)$/.test(tag)||el.getAttribute('role')==='button')make(el,'interface',text(el)||el.getAttribute('aria-label')||'',C[7],frames);
    else if(!field&&!info&&!hasFieldOwner(el,adapter)&&/^(div|span|section)$/.test(tag)&&!Array.from(el.children).some(child=>/^(div|section|article|p|ul|ol|li|h[1-6]|blockquote|pre|table|button)$/.test(child.localName))){
      const value=text(el);if(value&&!hasBlockOwner(el)&&el.parentElement?.children.length!==1)make(el,'text',value,category,frames);
      else if(value&&!el.children.length&&!hasBlockOwner(el))make(el,'text',value,category,frames);
    }
    if(/^(article|main|section|div)$/.test(tag)&&Array.from(el.children).some(child=>/^(p|div|section|article|ul|ol|h[1-6])$/.test(child.localName))){const direct=normalize(Array.from(el.childNodes).filter(node=>node.nodeType===3).map(node=>node.nodeValue).join(' '));if(direct)make(el,'text-fragment',direct,category,frames);}
    if(el.hasAttribute('itemprop')&&!field){const value=el.getAttribute('content')||text(el);if(value)make(el,'microdata',value,C[3],frames,{property:el.getAttribute('itemprop'),schemaType:el.closest('[itemscope]')?.getAttribute('itemtype')||''});}
    renderedFallback(el,frames,adapter);
    return true;
  }
  function metadata(doc,frames){
    const root=doc.documentElement;if(!root)return;
    make(doc.querySelector('title')||root,'page-title',doc.title||'No page title declared',C[3],frames,{availability:doc.title?'declared':'unavailable',attribution:{classification:'Page-declared title',confidence:'high',explanation:'Read from the document title; its claims are not independently verified.',evidence:['title'],subject:null}});
    const address=canonical(doc),canonicalEvidence=canonicalInfo(doc);if(address)make(doc.querySelector('link[rel~="canonical"]')||root,'canonical',address,C[3],frames,{availability:'declared',href:address,declaredCanonicalUrl:canonicalEvidence.declared,attribution:{classification:'Canonical URL evidence',confidence:canonicalEvidence.confidence,explanation:canonicalEvidence.explanation,evidence:['link[rel=canonical]'],subject:null}});
    let count=0;
    for(const el of doc.querySelectorAll('meta[name],meta[property],meta[itemprop],script[type="application/ld+json"]')){
      if(++count>200){lastStats.limited=true;lastStats.reasons.add('metadata-declaration-limit');break;}
      if(privateRegion(el))continue;
      if(el.localName==='meta'){
        const name=el.getAttribute('property')||el.getAttribute('name')||el.getAttribute('itemprop')||'';
        if(sensitiveKey(name))continue;
        const value=el.getAttribute('content')||'';if(value)make(el,'metadata',value,C[3],frames,{property:name,availability:'declared',attribution:{classification:'Page-declared metadata',confidence:'medium',explanation:'Declared by this document, not independently verified or assumed to be rendered.',evidence:[selector(el)],subject:null}});
      }else jobs.unshift({root:el,doc,frames,metadata:el});
    }
  }
  function readMetadata(el,frames){
    if(privateRegion(el))return;
    const raw=el.textContent||'';if(raw.length>200000){lastStats.limited=true;lastStats.reasons.add('metadata-size-limit');make(el,'availability','JSON-LD exceeds the metadata input limit',C[3],frames,{availability:'unavailable'});return;}
    let data;try{data=JSON.parse(raw);}catch{lastStats.malformed++;lastStats.limited=true;lastStats.reasons.add('malformed-metadata');make(el,'availability','Malformed JSON-LD; structured content unavailable',C[3],frames,{availability:'unavailable'});return;}
    const previous=sanitizeWarnings;sanitizeWarnings=new Set();const safe=sanitize(data,'',false,40),warnings=[...sanitizeWarnings];sanitizeWarnings=previous;
    if(warnings.length){lastStats.limited=true;for(const warning of warnings)lastStats.reasons.add(warning);}
    make(el,'json-ld',normalize(data?.headline||data?.name||'Page-declared JSON-LD'),C[3],frames,{availability:'declared',structured:safe,...(warnings.length?{truncation:warnings.join(', ')}:{}),attribution:{classification:'Page-declared JSON-LD',confidence:'medium',explanation:'Parsed as bounded data without execution; claims are not independently verified.',evidence:[selector(el)],subject:null}});
  }
  function inside(scope,entry){
    if(scope.nodeType===9&&entry.element.ownerDocument===scope)return true;
    for(let node=entry.element;node;node=parent(node))if(node===scope)return true;
    return entry.frames.some(frame=>frame===scope||scope.contains?.(frame));
  }
  function currentFrameContext(frames,doc){
    if(!frames?.length)return true;
    try{return frames.every(frame=>frame.isConnected)&&frames[frames.length-1].contentDocument===doc;}catch{return false;}
  }
  function watchRoot(root){
    if(!root)return;
    const tree=root.nodeType===9?root:root.getRootNode();root=tree.nodeType===9?tree.documentElement:tree;
    if(!active||!live||observers.some(item=>item.root===root)||observers.length>=MAX.roots)return;
    if(!win.MutationObserver){lastStats.watchWarning='Live DOM observation unavailable; use Rescan.';return;}
    const observer=new win.MutationObserver(changes=>{
      for(const change of changes)if(change.type==='childList'&&Array.from(change.addedNodes).concat(Array.from(change.removedNodes)).some(node=>node.nodeType===1)){siblingCache.delete(change.target);if(change.removedNodes.length)needsPrune=true;}
      for(const change of changes){if(ours(change.target))continue;resourceVersion++;if(/^(?:data-private(?:-page)?|data-privacy|data-requires-auth|data-authenticated-content|data-community-type|subreddit-type)$/.test(change.attributeName||'')){cancelWork();dirty.clear();dirty.add(context.doc);break;}let node=change.target.nodeType===1?change.target:change.target.parentElement;if(!node)continue;
        while(parent(node)&&!node.matches('article,section,div,span,p,li,blockquote,figure,img,video,audio,a,time,button,h1,h2,h3,shreddit-comment,shreddit-post,.comment,[data-comment-id]'))node=parent(node);
        node=changedTextScope(node);dirty.add(node);if(dirty.size>32){dirty.clear();dirty.add(context.doc);break;}
      }
      if(dirty.size)schedule();
    });
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','src','srcset','href','loading','datetime','content','slot','data-testid','data-private','data-private-page','data-privacy','data-requires-auth','data-authenticated-content','data-community-type','subreddit-type','name','property','itemprop','rel','role','aria-label','alt','title','thingid','data-fullname','parentid','data-parent-id','permalink','data-permalink','data-comment-id','data-post-id','post-id']});
    const loaded=event=>{const target=event.target;if(target?.matches?.('link[rel~="stylesheet"]')){dirty.add(target.ownerDocument);schedule();}else if(target?.matches?.('img,video,audio,source')&&!ours(target)&&!privateRegion(target)){dirty.add(target);schedule();}};
    root.addEventListener('load',loaded,true);root.addEventListener('error',loaded,true);
    observers.push({root,observer,removeLoad:()=>{root.removeEventListener('load',loaded,true);root.removeEventListener('error',loaded,true);}});
  }
  function walk(root,frames=[],depth=0){
    if(depth>6){lastStats.limited=true;lastStats.reasons.add('depth-limit');return;}
    const doc=root.ownerDocument||root,walker=doc.createTreeWalker(root,1);documentFrames.set(doc,frames);
    watchRoot(root.nodeType===9?root.documentElement:root);
    const cursor=root.nodeType===1?root:walker.nextNode();if(cursor)jobs.unshift({root,doc,walker,cursor,frames,depth,adapter:adapterFor(doc)});
  }
  function removeEntry(id){
    const item=entries.get(id);if(!item)return;entries.delete(id);lastStats.characters-=item.size||0;
    nodeRecords.get(item.element)?.delete(id);for(const frame of item.frames)frameRecords.get(frame)?.delete(id);
  }
  function invalidateScope(scope){
    const stack=[scope];let count=0;
    while(stack.length){
      const root=stack.pop(),doc=root.ownerDocument||root,walker=doc.createTreeWalker(root,1);let el=root.nodeType===1?root:walker.nextNode();
      while(el&&count++<MAX.nodes){
        emittedFields.delete(el);for(const id of nodeRecords.get(el)||[])removeEntry(id);
        if(el.shadowRoot)stack.push(el.shadowRoot);
        for(const id of frameRecords.get(el)||[])removeEntry(id);
        el=walker.nextNode();
      }
      if(count>=MAX.nodes){entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats.characters=0;lastStats.limited=true;lastStats.reasons.add('invalidation-limit');break;}
    }
  }
  function visit(el,job){
    if(visited.has(el))return false;visited.add(el);lastStats.nodes++;
    const before=recordWrites;let allowed=true;
    try{allowed=inspect(el,job.frames,job.adapter);}catch(error){extractionError(error);try{renderedFallback(el,job.frames,job.adapter);}catch{}}
    let reason='';if(!allowed||recordWrites===before)try{reason=ours(el)?'inspector':privateRegion(el)?exclusionReason.get(el)==='ancestry'?'ancestry-limit':'private-or-editable':!visible(el)&&recordWrites===before?'hidden-or-no-rendered-range':recordWrites===before?el.matches('script,style,template,noscript,head,meta,link,title')?'non-content-element':'no-owned-text-or-semantic-record':'';}catch{reason='element-inspection-error';}
    if(reason)rejection(reason);else lastStats.elementsAccepted=(lastStats.elementsAccepted||0)+1;
    if(allowed&&el.shadowRoot&&!roots.has(el.shadowRoot)){
      if(roots.size<MAX.roots){roots.add(el.shadowRoot);walk(el.shadowRoot,job.frames,job.depth+1);}
      else{lastStats.limited=true;lastStats.reasons.add('shadow-root-limit');}
    }
    if(allowed&&el.matches('iframe,frame')&&!frameSeen.has(el)){
      frameSeen.add(el);
      if(!visible(el)){make(el,'availability','Hidden embedded document; no content read',C[10],job.frames,{availability:'hidden'});return allowed;}
      if(frameSeen.size>MAX.frames||job.frames.length>=3){lastStats.limited=true;lastStats.reasons.add('frame-limit');make(el,'availability','Frame inspection limit reached; no content read',C[10],job.frames,{availability:'unavailable'});return allowed;}
      let child;try{child=el.contentDocument;}catch{}
      if(child?.documentElement&&(sessionURL.test(child.URL)||restrictedDocument(child,child.URL)||protectedDocument(child)))make(el,'availability','Session/private or protected frame excluded',C[9],job.frames,{availability:'restricted'});
      else if(child?.documentElement){documentFrames.set(child,[...job.frames,el]);metadata(child,[...job.frames,el]);walk(child,[...job.frames,el],job.depth+1);}
      else{lastStats.limited=true;lastStats.reasons.add('inaccessible-frame');make(el,'availability','Frame unavailable or restricted; no content read',C[10],job.frames,{availability:'restricted'});}
      if(active&&live&&!frameWatching.has(el)){frameWatching.add(el);const handler=()=>{dirty.add(el);needsPrune=true;schedule();};el.addEventListener('load',handler);frameRemovers.set(el,()=>el.removeEventListener('load',handler));}
    }
    return allowed;
  }
  function cancelWork(settle=false){
    if(continuation)win.clearTimeout(continuation);continuation=0;
    lastStats.pending=false;if(jobs.length){lastStats.limited=true;lastStats.complete=false;lastStats.status='paused';lastStats.reasons?.add('interrupted');}jobs=[];
    if(lastUpdate.stats)Object.assign(lastUpdate.stats,{pending:false,complete:!!lastStats.complete,status:lastStats.status,reasons:Array.from(lastStats.reasons||[])});
    if(settle){const pending=waiters;waiters=[];for(const resolve of pending)resolve(lastUpdate);}
  }
  function processJobs(){
    continuation=0;if(destroyed)return;
    let current;try{current=options.getContext();}catch{scan(true);return;}if(!current?.doc||current.doc!==context.doc||current.url!==context.url){scan(true);return;}
    privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();const checkedDocs=new Map();
    const start=clock();let count=0;
    while(jobs.length&&count<256&&(count===0||clock()-start<8)){
      if(lastStats.nodes>=MAX.nodes||entries.size>=recordLimit||lastStats.characters>=MAX.chars){
        lastStats.limited=true;lastStats.omitted++;lastStats.reasons.add(lastStats.nodes>=MAX.nodes?'node-budget':entries.size>=recordLimit?'record-budget':'character-budget');jobs=[];break;
      }
      const job=jobs[0];if(!currentFrameContext(job.frames,job.doc)||job.root.nodeType!==9&&!job.root.isConnected){jobs.shift();continue;}
      if(!checkedDocs.has(job.doc))checkedDocs.set(job.doc,restrictedDocument(job.doc,job.doc.URL)||protectedDocument(job.doc));
      if(checkedDocs.get(job.doc)){if(job.doc===context.doc){scan(true);return;}for(const id of frameRecords.get(job.frames[job.frames.length-1])||[])removeEntry(id);jobs=jobs.filter(item=>item.doc!==job.doc);lastStats.limited=true;lastStats.reasons.add('restricted-frame');continue;}
      if(job.metadata){jobs.shift();try{readMetadata(job.metadata,job.frames);}catch(error){extractionError(error);}count++;continue;}
      const el=job.cursor;if(!el){jobs.shift();continue;}
      const allowed=visit(el,job);count++;
      if(allowed)job.cursor=job.walker.nextNode();
      else{let next=job.walker.nextSibling();while(!next&&job.walker.parentNode())next=job.walker.nextSibling();job.cursor=next;}
      if(!job.cursor){const index=jobs.indexOf(job);if(index>=0)jobs.splice(index,1);}
    }
    lastStats.batches++;if(!jobs.length)lastStats.completedAt=now();lastStats.pending=jobs.length>0;lastStats.complete=!jobs.length&&!lastStats.limited&&!lastStats.incomplete;lastStats.status=jobs.length?'extracting':lastStats.complete?'complete':'partial';
    lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);
    if(lastStats.batches===1||!jobs.length||!lastUpdate.records?.length||clock()-lastPublished>=100){publish();lastPublished=clock();}
    lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);if(lastUpdate.stats)lastUpdate.stats.maxSliceMs=lastStats.maxSliceMs;
    if(jobs.length)continuation=win.setTimeout(processJobs,0);
    else{reservedIds=new Map(Array.from(entries,([id,item])=>[id,item.element]));if(dirty.size)schedule();else settleWaiters();}
    return lastUpdate;
  }
  function settleWaiters(){const pending=waiters;waiters=[];for(const resolve of pending)resolve(lastUpdate);}
  function whenIdle(){return jobs.length||dirty.size||timer||idle?new Promise(resolve=>waiters.push(resolve)):Promise.resolve(lastUpdate);}
  function graphCycles(rows,repair=false){
    const byId=new Map(rows.map(row=>[row.id,row])),done=new Set();let warnings=0;
    for(const row of rows){
      if(done.has(row.id))continue;const path=[],local=new Set();let node=row;
      while(node&&!done.has(node.id)){
        if(local.has(node.id)){
          if(!repair)return true;
          node.unresolvedParent=node.parentId;node.parentId='';node.parentStatus='cyclic-declaration';warnings++;break;
        }
        local.add(node.id);path.push(node.id);node=byId.get(node.parentId);
      }
      for(const id of path)done.add(id);
    }
    return repair?warnings:false;
  }
  function records(){
    const result=[],seen=new Map(),aliases=new Map();let duplicates=0;
    for(const {record,duplicateKey,element} of entries.values()){
      const key=record.semanticIdentity?JSON.stringify([record.kind,record.semanticIdentity,record.sourceDocumentUrl,record.framePath,record.value,record.permalink]):duplicateKey||record.id;
      const previous=seen.get(key);
      if(previous){duplicates++;previous.duplicateCount++;if(previous.observations.length<8)previous.observations.push({sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl});aliases.set(record.id,previous.id);}
      else{const copy={...record,duplicateCount:0,observations:[{sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl}]};rowOrigins.set(copy,element);seen.set(key,copy);result.push(copy);}
    }
    const identities=new Map(result.filter(row=>row.semanticIdentity).map(row=>[row.sourceDocumentUrl+'|'+row.semanticIdentity,row.id])),available=new Set(result.map(row=>row.id));
    for(const record of result){
      if(aliases.has(record.parentId))record.parentId=aliases.get(record.parentId);
      if(record.declaredParent){const declared=identities.get(record.sourceDocumentUrl+'|'+record.declaredParent);if(declared&&declared!==record.id){record.parentId=declared;record.parentStatus='resolved';}else{record.parentStatus='unavailable';record.unresolvedParent=record.declaredParent;}}
      if(record.parentId&&!available.has(record.parentId)){record.unresolvedParent=record.parentId;record.parentId='';record.parentStatus='unavailable';}
    }
    const cycles=graphCycles(result,true);
    lastStats.reasons?.delete('cyclic-parent-declaration');lastStats.reasons?.delete('unavailable-parent');
    lastStats.relationshipWarnings=result.filter(row=>row.parentStatus==='unavailable').length+cycles;
    lastStats.incomplete=lastStats.relationshipWarnings>0;
    if(cycles)lastStats.reasons?.add('cyclic-parent-declaration');
    if(lastStats.relationshipWarnings>cycles)lastStats.reasons?.add('unavailable-parent');
    lastStats.duplicates=duplicates;return result;
  }
  function disconnect(){
    cancelWork();
    for(const item of observers){item.observer.disconnect();item.removeLoad();}observers=[];
    for(const remove of frameRemovers.values())remove();frameRemovers.clear();
    for(const remove of listeners)remove();listeners=[];frameWatching.clear();
    for(const restore of restores)restore();restores=[];
    if(timer)win.clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;dirty.clear();
  }
  function bindNavigation(){
    if(!active||!live||!context?.doc)return;
    const page=context.doc.defaultView;if(!page)return;
    const change=()=>{dirty.add(context.doc);schedule();};
    for(const event of ['popstate','hashchange']){page.addEventListener(event,change);listeners.push(()=>page.removeEventListener(event,change));}
    for(const event of ['DOMContentLoaded','readystatechange']){page.document.addEventListener(event,change);listeners.push(()=>page.document.removeEventListener(event,change));}
    for(const event of ['load','pageshow','resize']){page.addEventListener(event,change);listeners.push(()=>page.removeEventListener(event,change));}
    for(const name of ['pushState','replaceState']){
      const original=page.history[name];function wrapped(...args){const result=Reflect.apply(original,this,args);if(active&&live&&!destroyed)change();return result;}
      try{page.history[name]=wrapped;restores.push(()=>{if(page.history[name]===wrapped)page.history[name]=original;});}catch{lastStats.watchWarning='History API observation unavailable; DOM events and Rescan remain available.';}
    }
    const visibility=()=>{if(page.document.hidden){cancelWork(true);for(const item of observers)item.observer.disconnect();if(timer)win.clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;}else{dirty.add(page.document);schedule();}};page.document.addEventListener('visibilitychange',visibility);listeners.push(()=>page.document.removeEventListener('visibilitychange',visibility));
  }
  function publish(){
    /* records() supplies fresh rows registered in rowOrigins; retain identity for export privacy rechecks. */
    const modifications=localModificationData(context?.liveWorkspace),extracted=records();if(modifications){for(const row of extracted)row.sourceState='locally-modified-live-dom';lastStats.localModifications=modifications;}else delete lastStats.localModifications;lastStats.restricted=extracted.reduce((count,record)=>count+(record.kind==='availability'&&record.category===C[9]&&record.availability==='restricted'?1+record.duplicateCount:0),0);
    const diagnostics=extractionDiagnostics(extracted);for(const reason of ['document-loading','no-rendered-text'])lastStats.reasons?.delete(reason);
    if(diagnostics.state==='waiting-for-document')lastStats.reasons?.add('document-loading');
    if(['no-rendered-text','excluded-content','interface-only'].includes(diagnostics.state))lastStats.reasons?.add('no-rendered-text');
    lastStats.complete=!lastStats.pending&&!lastStats.limited&&!lastStats.incomplete&&!lastStats.unavailable&&!lastStats.restrictedPage&&!lastStats.protectedPage&&!lastStats.reasons?.has('document-loading')&&!lastStats.reasons?.has('no-rendered-text');
    lastStats.status=lastStats.protectedPage?'protected':lastStats.restrictedPage?'restricted':lastStats.unavailable?'unavailable':lastStats.pending?'extracting':lastStats.complete?'complete':'partial';
    lastUpdate={records:extracted,stats:{...lastStats,diagnostics,reasons:Array.from(lastStats.reasons||[]),records:extracted.length,live:active&&live&&observers.length>0&&!context?.doc?.hidden},url:context?.url||'',canonicalUrl:context?.doc?canonical(context.doc):'',capturedAt:now()};options.onUpdate?.(lastUpdate);return lastUpdate;
  }
  function scan(full=true){
    if(destroyed)return lastUpdate;
    resourceCache=null;const start=clock();let next,contextError='';try{next=options.getContext();}catch(error){contextError=redactText(String(error.message||error)).slice(0,180);}
    if(!next?.doc){disconnect();context=next;entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats={nodes:0,characters:0,omitted:0,malformed:0,hidden:0,unavailable:true,complete:false,status:'unavailable',errorSamples:contextError?[contextError]:[],reasons:new Set([contextError?'context-access-error':'no-live-document'])};publish();cancelWork(true);return lastUpdate;}
    const changedPage=!context||context.doc!==next.doc||pageIdentity(context.url)!==pageIdentity(next.url);
    if(changedPage||context?.url!==next.url||Array.from(dirty).some(scope=>scope===next.doc||scope===next.doc.documentElement||scope===next.doc.head)||jobs.length)full=true;
    const previousIds=new Map(Array.from(entries,([id,item])=>[id,item.element]).filter(([,el])=>el.isConnected));
    let scopes=full?[next.doc]:Array.from(dirty);
    context=next;if(changedPage){nodeIds=new WeakMap();nextNode=0;resourceIdentities.clear();resourceSerial=0;}
    if(full){disconnect();entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();documentFrames=new WeakMap();siblingCache=new WeakMap();indexedNodes=0;pageKey=pageIdentity(publicPageURL(next.url,next.doc));ownerSlots=new WeakMap();elementSlots=new WeakMap();emittedFields=new WeakMap();}
    dirty.clear();cancelWork();reservedIds=changedPage?new Map():previousIds;
    observers=observers.filter(item=>{const doc=item.root.ownerDocument;const keep=(!item.root.host||item.root.host.isConnected)&&currentFrameContext(documentFrames.get(doc),doc);if(!keep){item.observer.disconnect();item.removeLoad();}return keep;});
    for(const [frame,remove] of frameRemovers)if(!frame.isConnected||!currentFrameContext(documentFrames.get(frame.ownerDocument),frame.ownerDocument)){for(const id of frameRecords.get(frame)||[])removeEntry(id);remove();frameRemovers.delete(frame);frameWatching.delete(frame);}
    if(needsPrune){for(const [id,entry] of entries)if(!entry.element.isConnected||!currentFrameContext(entry.frames,entry.element.ownerDocument))removeEntry(id);needsPrune=false;}
    visibleCache=new WeakMap();privateCache=new WeakMap();styleCache=new WeakMap();exclusionReason=new WeakMap();depthCache=new WeakMap();permalinkCache=new WeakMap();canonicalCache=new WeakMap();categoryCache=new WeakMap();assistiveCache=new WeakMap();truncations=new WeakMap();roots=new Set();frameSeen=new Set();visited=new WeakSet();
    const previous=lastStats;lastStats={capturedAt:now(),nodes:0,characters:Array.from(entries.values()).reduce((sum,item)=>sum+item.size,0),omitted:0,malformed:full?0:previous.malformed||0,hidden:0,limited:!full&&!!previous.limited,incremental:!full,revision:++pass,batches:0,maxSliceMs:0,pending:true,complete:false,status:'extracting',reasons:new Set(full?[]:previous.reasons||[])};
    loadHistory();recordLimit=Math.max(MAX.records,limits.records);
    if(restrictedDocument(next.doc,next.url)||protectedDocument(next.doc)){
      entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats.characters=0;lastStats.protectedPage=protectedDocument(next.doc);lastStats.restrictedPage=!lastStats.protectedPage;lastStats.pending=false;lastStats.status=lastStats.protectedPage?'protected':'restricted';lastStats.reasons.add(lastStats.protectedPage?'access-challenge':'restricted-page');if(next.doc.documentElement)make(next.doc.documentElement,'availability',lastStats.protectedPage?'Access challenge/protected page; content not read':'Session/private page excluded from content capture',C[9],[],{availability:'restricted',privatePage:true});publish();cancelWork(true);return lastUpdate;
    }
    /* Coalesce overlapping dirty scopes before invalidation. */
    scopes=scopes.filter((scope,index)=>!scopes.some((other,otherIndex)=>otherIndex!==index&&other!==scope&&inside(other,{element:scope,frames:documentFrames.get(scope.ownerDocument)||[]})));
    if(!full)for(const scope of scopes)invalidateScope(scope);
    for(const scope of scopes.slice().reverse()){
      const doc=scope.ownerDocument||scope,frames=documentFrames.get(doc)||[];if(!currentFrameContext(frames,doc))continue;
      if(scope.nodeType===9||scope===doc.documentElement||scope===doc.head)metadata(doc,frames);
      if(scope.isConnected||scope.nodeType===9)walk(scope,frames,0);
    }
    if(full){const main=next.doc.querySelector('main,[role="main"],article,.mw-parser-output');if(main)walk(main,[],0);bindNavigation();}
    const result=processJobs();lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);if(result?.stats)result.stats.maxSliceMs=lastStats.maxSliceMs;return result;
  }
  function schedule(){
    if(!active||!live||destroyed||timer||idle||context?.doc?.hidden||jobs.length)return;
    timer=win.setTimeout(()=>{timer=0;const run=()=>{idle=0;if(active&&live&&!destroyed)scan(false);};if(win.requestIdleCallback)idle=win.requestIdleCallback(run,{timeout:600});else run();},250);
  }
  function setActive(value){active=!!value;if(!active){disconnect();cancelWork(true);if(lastUpdate.stats)lastUpdate.stats.live=false;return;}scan(true);}
  function setLive(value){live=!!value;if(active){disconnect();scan(true);}return live;}
  function trackerResource(entry,value,nodes){
    if(!['Network','Scripts','Images'].includes(entry.type))return false;
    if(nodes.some(node=>node.localName==='a'&&visible(node)))return false;
    try{const url=new URL(value);return /(^|\.)(?:google-analytics\.com|doubleclick\.net|googletagmanager\.com)$|^(?:analytics|tracking|telemetry)\./i.test(url.hostname)||/^\/(?:(?:api|g)\/)?(?:collect|beacon|tracking|pixel)(?:[./_-]|$)/i.test(url.pathname);}catch{return false;}
  }
  function resourceRecords(resources,sourceContext=options.getContext()){
    const doc=sourceContext?.doc,url=sourceContext?.url||'',sourceURL=sourceContext?.resourceSourceUrl||url,capturedAt=now(),refs=new Map();let visited=0;
    if(active&&live&&resourceCache?.resources===resources&&resourceCache.doc===doc&&resourceCache.url===url&&resourceCache.sourceURL===sourceURL&&resourceCache.version===resourceVersion)return resourceCache.rows;
    visibleCache=new WeakMap();styleCache=new WeakMap();privateCache=new WeakMap();categoryCache=new WeakMap();assistiveCache=new WeakMap();
    if(url&&restrictedDocument(doc,url))return [];
    for(const {record,element} of entries.values())if(record.href&&element.isConnected){if(!refs.has(record.href))refs.set(record.href,[]);if(!refs.get(record.href).includes(element)&&refs.get(record.href).length<4)refs.get(record.href).push(element);}
    if(doc?.documentElement&&doc.createTreeWalker){
      const walker=doc.createTreeWalker(doc.documentElement,1);
      for(let el=walker.currentNode;el&&visited++<10000;el=walker.nextNode()){
        if(ours(el))continue;
        for(const name of ['src','href','poster','data-src']){
          const value=name==='href'?publicLink(el.getAttribute(name),doc.baseURI):safeURL(el.getAttribute(name),doc.baseURI);if(!value)continue;
          if(!refs.has(value))refs.set(value,[]);if(refs.get(value).length<4)refs.get(value).push(el);
        }
      }
    }
    const rows=resources.map((entry,index)=>{
      const value=entry.value||'',nodes=refs.get(value)||[],el=nodes.find(node=>visible(node)&&!privateRegion(node)&&![C[7],C[2]].includes(categoryOf(node,adapterFor(doc))))||nodes.find(node=>visible(node))||nodes[0],selectorValue=el?selector(el):entry.source||'',a=adapterFor(doc||{URL:url||'https://unknown.invalid'});
      let category=C[10],classification='Unknown ownership',confidence='low',explanation='No reliable content or ownership evidence; a URL or filename is not an identity.';
      if(entry.inline||/^blob:/i.test(value)||sessionURL.test(url)||el&&privateRegion(el)||sessionURL.test(value)||sensitiveKey(entry.label||'')||redactURL(value)!==value||/[?&#](?:[^=&#]*(?:token|signature|session|api[_-]?key)[^=&#]*)=/i.test(value)){category=C[9];classification='Session-shaped infrastructure';confidence='medium';explanation='Session/authentication-shaped endpoint or parameters; this does not establish a signed-in user or a page subject.';}
      else if(trackerResource(entry,value,nodes)||nodes.some(node=>categoryOf(node,a)===C[6])){category=C[6];classification='Advertising or analytics infrastructure';confidence='medium';explanation='Advertising markers or analytics-shaped URL; heuristic relationship, not subject attribution.';}
      else if(el){
        const group=categoryOf(el,a),interfaceMedia=/avatar|icon|community|logo/i.test([el.className,el.getAttribute('alt'),el.getAttribute('src')].join(' '));
        if(/^(script|link|style|meta)$/.test(el.localName)){const external=!firstParty(new URL(value,doc.baseURI).hostname,doc);category=external?C[5]:C[8];classification=external?'Third-party dependency':'First-party infrastructure';confidence='medium';explanation='A technical DOM declaration; hosting origin is not subject identity or authorship.';}
        else if(!visible(el)){category=C[10];classification='DOM declaration';confidence='high';explanation='Declared in the DOM, but its element is hidden or has no rendered box.';}
        else if(interfaceMedia||group===C[7]||group===C[2]){category=group===C[2]?C[2]:C[7];classification='Website/interface reference';confidence='medium';explanation='Interface, navigation, avatar or icon context; no subject identity or ownership is inferred.';}
        else if(!/^(script|link|meta)$/.test(el.localName)){category=el.localName==='a'?C[5]:C[4];classification='Directly embedded in page content';confidence='high';explanation='A rendered page element explicitly references the URL. Embedding does not establish authorship, ownership or identity.';}
      }
      if(category===C[10]&&classification==='Unknown ownership'&&/^https?:/i.test(value)){
        const external=!firstParty(new URL(value).hostname,doc||{URL:url});
        if(entry.type==='Network'||/Performance API/i.test(entry.source||'')){category=C[8];classification='Background network observation';explanation='Recorded by the browser timing API; no rendered content association or ownership is established.';}
        else if(/^(Scripts|Styles|Frames)$/.test(entry.type)){category=external?C[5]:C[8];classification=external?'Third-party dependency':'First-party infrastructure';confidence='medium';explanation=external?'Different-origin dependency; hostname does not establish identity or ownership.':'Website-associated declaration or known platform host; ownership and page-subject relevance are unverified.';}
      }
      if(entry.type==='Metadata'&&category!==C[9]){category=C[3];classification='Page-declared metadata';confidence='medium';explanation='Document metadata, not independently verified.';}
      if(sourceURL!==url)explanation+=' Resource snapshot belongs to a prior inspection URL; current references do not establish when it was requested.';
      const redacted=category===C[9]&&!/^https?:/i.test(value)?'[REDACTED]':redactURL(value,category===C[9]),urlRedacted=redacted!==value;
      const publicKey=publicPageURL(sourceURL,doc)+'|'+entry.type+'|'+redacted,base='resource-'+hash(publicKey)+'-'+hash(publicKey.split('').reverse().join(''));
      let id=base;if(urlRedacted){const originalKey=sourceURL+'|'+entry.type+'|'+value;if(!resourceIdentities.has(originalKey)){if(resourceIdentities.size>=20000)resourceIdentities.clear();resourceIdentities.set(originalKey,base+'~'+(++resourceSerial));}id=resourceIdentities.get(originalKey);}
      return cleanRecord({...entry,...(sourceContext?.liveWorkspace?{sourceState:'locally-modified-live-dom'}:{}),id,urlRedacted: urlRedacted||undefined,identityScope:urlRedacted?'inspection':undefined,parentId:'',kind:'resource',category,value,sourcePageUrl:sourceURL,referencePageUrl:sourceURL!==url?url:undefined,canonicalUrl:doc&&sourceURL===url?canonical(doc):'',capturedAt,sourceDocumentUrl:el?.ownerDocument.URL||url,sourceElement:selectorValue,permalink:'',availability:'recorded',attribution:{classification,confidence,explanation,evidence:nodes.map(selector),subject:null}});
    });
    if(active&&live)resourceCache={resources,doc,url,sourceURL,version:resourceVersion,rows};return rows;
  }
  function validLimits(input={}){
    const number=(key,fallback,min,max)=>Number.isFinite(Number(input[key]))?Math.round(Math.max(min,Math.min(max,Number(input[key])))):fallback;
    return {pages:number('pages',10,1,50),records:number('records',5000,10,20000),bytes:number('bytes',1500000,10000,4000000)};
  }
  function trimHistory(){
    while(captures.length>limits.pages)captures.shift();
    while(captures.reduce((sum,capture)=>sum+capture.records.length,0)>limits.records&&captures.length>1)captures.shift();
    if(captures[0]?.records.length>limits.records){captures[0].omitted=(captures[0].omitted||0)+captures[0].records.length-limits.records;captures[0].records=captures[0].records.slice(0,limits.records);}
    if(JSON.stringify(packedHistory()).length*2>limits.bytes&&captures.some(c=>c.interpretations?.length))captures=captures.map(c=>{
      if(!c.interpretations?.length)return c;const versions={...(c.stats?.interpretationRetention?.versions||{})};for(const run of c.interpretations)for(const [name,version]of Object.entries(run.interpreterVersions||{}))versions[name]=[...new Set([...(versions[name]||[]),version])].slice(-16);
      return {...c,interpretations:[],stats:{...c.stats,interpretationRetention:{omitted:(c.stats?.interpretationRetention?.omitted||0)+c.interpretations.length,versions,message:'Derived results evicted for storage; original source is retained when it fits.'}}};
    });
    while(JSON.stringify(packedHistory()).length*2>limits.bytes&&captures.length>1)captures.shift();
    if(captures.length&&JSON.stringify(packedHistory()).length*2>limits.bytes){
      const capture=captures[0],all=capture.records,originalOmitted=capture.omitted||0;let low=0,high=all.length;
      while(low<high){const middle=Math.ceil((low+high)/2);capture.records=all.slice(0,middle);capture.omitted=originalOmitted+all.length-middle;if(JSON.stringify(packedHistory()).length*2<=limits.bytes)low=middle;else high=middle-1;}
      capture.records=all.slice(0,low);capture.omitted=originalOmitted+all.length-low;
      if(JSON.stringify(packedHistory()).length*2>limits.bytes)captures=[];
    }
    for(const capture of captures)if(capture.omitted){capture.stats={...capture.stats,complete:false,limited:true,status:'partial',reasons:[...new Set([...(capture.stats?.reasons||[]),'capture-retention'])]};}
  }
  function packCaptures(input){
    return input.map(capture=>{
      const defaults={sourcePageUrl:capture.sourcePageUrl,canonicalUrl:capture.canonicalUrl,capturedAt:capture.capturedAt,sourceDocumentUrl:capture.sourcePageUrl},attributions=[],seen=new Map(),contexts=[],contextKeys=new Map();
      const rows=capture.records.map(record=>{
        const row={...record};for(const [key,value] of Object.entries(defaults))if(row[key]===value)delete row[key];
        if(row.attribution){const {evidence,...attribution}=row.attribution;if(!(evidence?.length===1&&evidence[0]===record.sourceElement))row.attributionEvidence=evidence||[];const value=JSON.stringify(attribution),key=seen.get(value)??attributions.length;if(!seen.has(value)){seen.set(value,key);attributions.push(attribution);}delete row.attribution;row.attributionRef=key;}
        if(primaryObservationOnly(record))delete row.observations;
        if(row.framePath?.length===0)delete row.framePath;if(row.duplicateCount===0)delete row.duplicateCount;
        const context={};for(const key of ['parentId','kind','category','availability','framePath','attributionRef','contextRole','observedAt'])if(row[key]!==undefined){context[key]=row[key];delete row[key];}
        const contextKey=JSON.stringify(context),contextRef=contextKeys.get(contextKey)??contexts.length;if(!contextKeys.has(contextKey)){contextKeys.set(contextKey,contextRef);contexts.push(context);}row.contextRef=contextRef;return row;
      });
      return {...capture,defaults,contexts,attributions,records:rows};
    });
  }
  function unpackCaptures(data){
    if(data.version===2)return data.captures;
    if(![3,4].includes(data.version))throw Error('Unsupported collection format');
    return data.captures.map(capture=>({...capture,records:capture.records.map(packed=>{
      if(packed.contextRef!==undefined&&(!Number.isInteger(packed.contextRef)||!capture.contexts?.[packed.contextRef]))throw Error('Invalid context reference');
      const {contextRef,...fields}=packed,row={...(capture.contexts?.[contextRef]||{}),...fields};
      if(!Number.isInteger(row.attributionRef)||!capture.attributions?.[row.attributionRef])throw Error('Invalid attribution reference');
      const {attributionRef,attributionEvidence,...record}=row;return {...capture.defaults,...record,attribution:{...capture.attributions[attributionRef],evidence:attributionEvidence||[record.sourceElement]}};
    })}));
  }
  function packedHistory(){return {version:captures.some(c=>c.fidelity||c.interpretations?.length)?4:3,limits,captures:packCaptures(captures)};}
  function loadHistory(){
    if(loaded)return;loaded=true;
    try{const raw=win.localStorage.getItem(KEY);if(!raw)return;if(raw.length>4000000)throw Error('Stored collection exceeds safety limit');const data=JSON.parse(raw);if(![2,3,4].includes(data.version)||!Array.isArray(data.captures))throw Error('Unsupported collection');limits=validLimits(data.limits);captures=validateCaptures(unpackCaptures(data));trimHistory();}
    catch(error){storageError='Saved captures could not be read: '+error.message;}
  }
  function persist(){historyRevision++;trimHistory();try{win.localStorage.setItem(KEY,JSON.stringify(packedHistory()));storageError='';}catch(error){storageError='Capture storage unavailable; export the collection before navigating: '+error.message;}}
  function validateCaptures(input){
    const result=[];
    for(const item of input.slice(-50)){
      if(!item||!safeURL(item.sourcePageUrl)||!Array.isArray(item.records)||!Number.isFinite(Date.parse(item.capturedAt)))throw Error('Invalid capture');
      const rows=[],ids=new Set();
      for(const record of item.records.slice(0,20000)){
        if(!record||!C.includes(record.category)||typeof record.value!=='string'||!safeURL(record.sourcePageUrl)||!Number.isFinite(Date.parse(record.capturedAt||item.capturedAt)))throw Error('Invalid capture record');
        if(String(record.id||'').length>150||String(record.parentId||'').length>150||String(record.kind||'').length>80||String(record.sourceElement||'').length>2000)throw Error('Record identifier or selector exceeds its safety limit');
        const recordId=String(record.id||'import-'+rows.length);if(ids.has(recordId))throw Error('Duplicate record IDs in collection');ids.add(recordId);
        if(record.structured){if(JSON.stringify(record.structured).length>200000)throw Error('Structured record exceeds its safety limit');const previousWarnings=sanitizeWarnings;sanitizeWarnings=new Set();sanitize(record.structured,'',false,40);const invalid=sanitizeWarnings.size;sanitizeWarnings=previousWarnings;if(invalid)throw Error('Structured metadata exceeds its nesting or array limit');}
        const bounded=sanitize(record);
        rows.push(cleanRecord({...bounded,id:recordId,parentId:String(record.parentId||'').slice(0,150),kind:String(record.kind||'imported'),truncation:record.value.length>MAX.text?'Imported value limited to 20,000 characters':record.truncation,category:record.category,value:record.value.slice(0,MAX.text),sourcePageUrl:record.sourcePageUrl,canonicalUrl:safeURL(record.canonicalUrl)||'',capturedAt:String(record.capturedAt||item.capturedAt).slice(0,50),sourceDocumentUrl:typeof record.sourceDocumentUrl==='string'?record.sourceDocumentUrl:record.sourcePageUrl,framePath:Array.isArray(record.framePath)?sanitize(record.framePath.slice(0,3)):[],sourceElement:String(record.sourceElement||''),permalink:safeURL(record.permalink)||'',href:publicLink(record.href)||'',attribution:{classification:String(record.attribution?.classification||'Imported; unverified').slice(0,200),confidence:['high','medium','low'].includes(record.attribution?.confidence)?record.attribution.confidence:'low',explanation:String(record.attribution?.explanation||'Imported observation; provenance not verified.').slice(0,2000),evidence:Array.isArray(record.attribution?.evidence)?sanitize(record.attribution.evidence.slice(0,20000)):[],subject:null},observations:Array.isArray(record.observations)?sanitize(record.observations.slice(0,20000)):[{sourceElement:record.sourceElement||'',sourceDocumentUrl:record.sourceDocumentUrl||record.sourcePageUrl}]}));
      }
      if(graphCycles(rows))throw Error('Cyclic parent relationships in collection');
      result.push({id:String(item.id||'capture-'+hash(item.sourcePageUrl+item.capturedAt)).slice(0,150),sourcePageUrl:redactURL(item.sourcePageUrl),canonicalUrl:redactURL(safeURL(item.canonicalUrl)||''),capturedAt:String(item.capturedAt||'').slice(0,50),stats:sanitize(item.stats||{complete:false,status:'unknown',reasons:['legacy-capture']}),...(item.localModifications?{localModifications:localModificationData(item.localModifications)}:{}),records:rows,omitted:Number(item.omitted)||0,...(item.fidelity?{fidelity:fidelityCore().validate(item.fidelity)}:{}),...(item.interpretations?{interpretations:validateInterpretations(item.interpretations,item.id,item)}:{})});
    }
    return result;
  }
  function refreshCaptureDiagnostics(){if(lastUpdate.stats){lastUpdate.stats.diagnostics=extractionDiagnostics(lastUpdate.records);options.onUpdate?.(lastUpdate);}}
  function captureFailure(code,message){captureStatus={...captureStatus,status:'failed',failures:captureStatus.failures+1,code,message:redactText(String(message)).slice(0,300),at:now()};refreshCaptureDiagnostics();return captureStatus;}
  function capture(resources=[],preserved=null){
    captureStatus={...captureStatus,attempts:captureStatus.attempts+1};
    try{return saveCapture(resources,preserved);}catch(error){captureFailure(error.code||'capture-error',error.message||error);throw error;}
  }
  function saveCapture(resources=[],preserved=null){
    const fail=(code,message)=>{const error=Error(message);error.code=code;throw error;};
    if(destroyed)throw Error('Inspector is closed');
    loadHistory();const snapshot=lastUpdate.records?lastUpdate:scan(true),capturedAt=now();privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();exportRestrictions=new WeakMap();
    if(jobs.length||dirty.size||timer||idle)fail('extraction-pending','Extraction or queued DOM changes are still progressing; wait for the current pass.');
    if(snapshot.stats?.unavailable||!context?.doc?.defaultView)fail('inaccessible-document','A live, accessible rendered document is required to capture content.');
    if(!safeURL(snapshot.url))fail('unsupported-source','Capture collections require an HTTP or HTTPS source page.');
    if(snapshot.stats?.protectedPage)fail('protected-document','An access challenge/protected page cannot be captured. Use the website normally; no restrictions are bypassed.');
    if(snapshot.stats?.restrictedPage||snapshot.records?.length&&snapshot.records.every(record=>record.category===C[9]))fail('restricted-document','Session/private pages cannot be captured.');
    if(snapshot.stats?.diagnostics?.state==='waiting-for-document'&&!snapshot.stats?.diagnostics?.charactersExtracted)fail('document-loading','The document has not rendered content yet. Keep Live on or rescan after it loads.');
    let current;try{current=options.getContext();}catch{fail('inaccessible-document','The current document is no longer accessible.');}
    if(current?.doc!==context.doc||current?.url!==snapshot.url)fail('source-changed','The source changed after extraction. Rescan the current page before capturing.');
    const captureId='capture-'+hash(redactURL(snapshot.url)+capturedAt+'|'+captures.length+'|'+(++captureSerial));
    const record={id:captureId,sourcePageUrl:redactURL(snapshot.url),canonicalUrl:redactURL(snapshot.canonicalUrl),capturedAt,stats:{...snapshot.stats},...(current.liveWorkspace?{localModifications:localModificationData(current.liveWorkspace)}:{}),records:[...snapshot.records.map(currentExportRecord),...resourceRecords(resources)].map(row=>cleanRecord({...row,...(current.liveWorkspace?{sourceState:'locally-modified-live-dom'}:{}),id:row.id,parentId:row.parentId,observedAt:row.capturedAt,capturedAt})),omitted:snapshot.stats.omitted||0,...(preserved?{fidelity:fidelityCore().validate(preserved)}:{})};
    record.stats.diagnostics={...extractionDiagnostics(record.records),capture:{status:'saved',at:capturedAt}};
    if(record.records.some(row=>row.currentSourceChanged))record.stats={...record.stats,complete:false,status:'partial',reasons:[...new Set([...(record.stats.reasons||[]),'changed-source-boundary'])]};
    if(!record.records.some(row=>['visible','assistive','declared','recorded'].includes(row.availability)))fail('empty-document','No rendered content or declared metadata is available to save. See extraction diagnostics.');
    const previous=captures.slice();captures.push(record);trimHistory();
    if(!captures.some(item=>item.id===record.id&&item.records.length)){captures=previous;fail('retention-limit','Capture limits could not retain this page and its provenance. Previous captures were preserved; increase the storage limit.');}
    captureStatus={...captureStatus,status:'saved',code:record.stats.diagnostics.charactersExtracted?'saved':'saved-metadata-only',message:record.stats.diagnostics.charactersExtracted?'Page captured locally.':'Saved declared metadata only; no rendered text was extracted. See extraction diagnostics.',at:capturedAt};
    persist();if(storageError){captureStatus={...captureStatus,status:'memory-only',failures:captureStatus.failures+1,code:'storage-unavailable',message:storageError};}
    publish();return record;
  }
  function fidelityClean(value){
    const walk=(input,key='',depth=0)=>{if(depth>40)return '[Depth limit]';if(/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature/i.test(key))return '[REDACTED]';if(typeof input==='string')return redactText(input).replace(/((?:password|passwd|cookie|authorization|secret)\s*[:=]\s*)["']?[^\s"'<>&,}]+/gi,'$1[REDACTED]');if(Array.isArray(input))return input.slice(0,20000).map(v=>walk(v,'',depth+1));if(input&&typeof input==='object'){const out={};for(const [name,v]of Object.entries(input))if(!['__proto__','prototype','constructor'].includes(name))out[name]=walk(v,name,depth+1);return out;}return input;};return sanitize(walk(value));
  }
  function fidelityCore(){
    if(!fidelityRuntime){if(typeof createNousFidelity!=='function')throw Error('Capture preservation module unavailable; use a complete Nous build.');fidelityRuntime=createNousFidelity({win,privacy:{sanitize:fidelityClean,redactText,redactURL,session:value=>sessionURL.test(value),begin:beginWorkbenchRead,access:workbenchAccess,selector,canonical}});}return fidelityRuntime;
  }
  function validateInterpretations(input,captureId,parent){
    if(!Array.isArray(input)||input.length>3)throw Error('Invalid interpretation history');
    return input.map(value=>{if(value?.schema!=='nous-capture-interpretation'||value.version!==1||value.captureId!==captureId||!Array.isArray(value.records)||value.records.length>6000||!Array.isArray(value.inventory)||value.inventory.length>2500||JSON.stringify(value).length>2000000)throw Error('Invalid saved interpretation');const records=validateCaptures([{id:captureId,sourcePageUrl:parent.sourcePageUrl,canonicalUrl:parent.canonicalUrl,capturedAt:parent.capturedAt,records:value.records}])[0].records;return {...fidelityClean(value),records};});
  }
  async function capturePreserved(resources=[],config={}){
    if(fidelityRequest)throw Error('A source capture is already progressing.');const request=new win.AbortController();fidelityRequest=request;const abort=()=>request.abort();config.signal?.addEventListener('abort',abort,{once:true});if(config.signal?.aborted)abort();
    try{const source=options.getContext(),revision=lastUpdate.stats?.revision;const saved=await fidelityCore().capture(source,{signal:request.signal,resources:resourceRecords(resources,source)});if(destroyed||request.signal.aborted)throw new DOMException('Capture cancelled','AbortError');const current=options.getContext();if(current.doc!==source.doc||current.url!==source.url||lastUpdate.stats?.revision!==revision||JSON.stringify(current.liveWorkspace)!==JSON.stringify(source.liveWorkspace))throw Error('Source changed while preserving capture. Rescan and retry.');const stored=capture(resources,source.liveWorkspace?{...saved,diagnostics:{...saved.diagnostics,localModifications:localModificationData(source.liveWorkspace)}}:saved);try{await interpretCapture(stored.id,{signal:request.signal});}catch(error){if(error.name==='AbortError')throw error;captureStatus={...captureStatus,message:'Source captured; interpretation unavailable: '+redactText(error.message)};}return captures.find(c=>c.id===stored.id)||stored;}catch(error){captureFailure(error.name==='AbortError'?'capture-cancelled':'source-preservation-failed',error.message);throw error;}finally{config.signal?.removeEventListener('abort',abort);fidelityRequest=null;}
  }
  async function interpretCapture(id,config={}){
    loadHistory();const capture=captures.find(c=>c.id===id);if(!capture)throw Error('Choose one saved capture to reinterpret.');
    const original=await fidelityCore().interpret(capture,config),modifications=capture.localModifications||capture.stats?.localModifications,result=modifications?{...original,records:original.records.map(row=>({...row,sourceState:'locally-modified-live-dom'})),inventory:original.inventory.map(row=>({...row,sourceState:'locally-modified-live-dom'}))}:original;if(destroyed||!captures.includes(capture))throw Error('Capture changed or inspector closed during interpretation.');
    const previous=capture.interpretations||[],existing=previous.find(r=>r.id===result.id);if(existing)return existing;
    const next={...capture,interpretations:[...previous,result].slice(-3)},proposed=captures.map(c=>c===capture?next:c);
    if(JSON.stringify({version:4,limits,captures:packCaptures(proposed)}).length*2>limits.bytes)throw Error('Interpretation exceeds capture storage limit. Originals and previous results were preserved; export or adjust storage first.');
    captures=proposed;persist();return result;
  }
  function captureIntegrity(id){
    loadHistory();const capture=captures.find(c=>c.id===id);if(!capture)return {state:'not-saved',message:'Capture page to preserve bounded source structure and interpret it later.'};
    const last=capture.interpretations?.at(-1),raw=capture.fidelity;return {state:raw?'source-preserved':'observations-only',sourceSchema:raw?{schema:raw.schema,version:raw.version}:null,localModifications:capture.localModifications||null,message:raw?(capture.localModifications?'Locally modified source. ':'')+'Original observations and source snapshot retained separately from derived interpretations.':'Legacy/extraction capture: original DOM was not preserved. Only saved observations can be reinterpreted.',source:raw?.diagnostics||{},interpretations:(capture.interpretations||[]).map(r=>({id:r.id,at:r.interpretedAt,versions:r.interpreterVersions})),report:last?.report||null,originalRecords:capture.records.length,retentionOmitted:capture.omitted||0};
  }
  async function capturePackage(ids,config={}){
    loadHistory();const selected=captures.filter(c=>ids.includes(c.id));if(!selected.length)throw Error('Select saved captures before exporting a capture package.');const interpreted=[],runs=[];
    for(const capture of selected){const original=capture.interpretations?.at(-1)||await fidelityCore().interpret(capture,config),result=capture.localModifications?{...original,records:original.records.map(row=>({...row,sourceState:'locally-modified-live-dom'})),inventory:original.inventory.map(row=>({...row,sourceState:'locally-modified-live-dom'}))}:original;interpreted.push({...capture,records:result.records});runs.push(result);}
    const rows=combined(interpreted).records,stats=selectionStats(selected),data=fidelityClean({version:4,limits,captures:packCaptures(selected)}),inventory=runs.flatMap(run=>run.inventory.map(row=>({...row,captureId:run.captureId})));
    return nousCapturePackage({'captures.json':JSON.stringify(data),'inventory.json':JSON.stringify(fidelityClean({schema:'nous-resource-inventory',version:1,inventory})),'integrity.json':JSON.stringify(runs.map(r=>({captureId:r.captureId,id:r.id,interpretedAt:r.interpretedAt,report:r.report}))),'normalized.json':exportData(rows,'json',{includeTechnical:true,stats}),'content.md':exportData(rows,'markdown',{stats}),'content.html':exportData(rows,'html',{stats}),'content.txt':exportData(rows,'text',{stats})},{window:win,signal:config.signal});
  }
  function combined(selected=captures){
    const variants=new Map(),shapeKeys=new Map(),bundles=[];
    const sourceId=row=>row.sourceId||row.id.replace(/^capture-[^:]+:/,'');
    function digest(tuple){
      const base=hash(tuple)+'-'+hash(tuple.split('').reverse().join(''));let key=base,index=0;
      while(shapeKeys.has(key)&&shapeKeys.get(key)!==tuple)key=base+'~'+(++index);
      shapeKeys.set(key,tuple);return key;
    }
    for(const capture of selected){
      const parents=new Map(capture.records.map(row=>[row.id,row])),fingerprints=new Map();
      for(const row of capture.records){
        const chain=[],local=new Set();let current=row;
        while(current&&!fingerprints.has(current.id)&&!local.has(current.id)){local.add(current.id);chain.push(current);current=parents.get(current.parentId);}
        for(const record of chain.reverse()){
          const tuple=JSON.stringify([record.kind,record.category,record.value,record.permalink||'',record.href||'',record.structured||null,record.parentId.replace(/^capture-[^:]+:/,''),fingerprints.get(record.parentId)||'unavailable']);
          fingerprints.set(record.id,digest(tuple));
        }
      }
      for(const record of capture.records){const id=sourceId(record);if(!variants.has(id))variants.set(id,new Set());variants.get(id).add(fingerprints.get(record.id));}
      bundles.push({capture,parents,fingerprints});
    }
    const result=[],seen=new Map(),relations=[];let duplicates=0;
    for(const {capture,parents,fingerprints} of bundles){
      const mapping=new Map();
      for(const record of capture.records){
        const identity=sourceId(record),fingerprint=fingerprints.get(record.id);
        const key=record.kind==='resource'?JSON.stringify([record.kind,record.type,record.category,record.value,record.attribution?.classification,record.urlRedacted?identity:'']):JSON.stringify([identity,record.permalink||record.canonicalUrl||record.sourcePageUrl,fingerprint]);
        let row=seen.get(key);const observation={captureId:capture.id,recordId:record.id,sourcePageUrl:record.sourcePageUrl,capturedAt:record.capturedAt,sourceElement:record.sourceElement,...(record.sourceDocumentUrl!==record.sourcePageUrl?{sourceDocumentUrl:record.sourceDocumentUrl}:{}),...(record.framePath?.length?{framePath:record.framePath}:{})};
        if(row){
          const changes={},absent=[],contextFields=new Set(['id','parentId','sourceId','captures','sourcePageUrl','sourceDocumentUrl','sourceElement','framePath','capturedAt']);
          for(const key of new Set([...Object.keys(row),...Object.keys(record)])){
            if(contextFields.has(key)||JSON.stringify(stableData(row[key]))===JSON.stringify(stableData(record[key])))continue;
            if(record[key]===undefined)absent.push(key);else changes[key]=record[key];
          }
          if(Object.keys(changes).length)observation.recordChanges=changes;
          if(absent.length)observation.absentRecordFields=absent;
          duplicates++;mapping.set(record.id,row.id);row.captures.push(observation);
        }
        else{
          row={...record,id:variants.get(identity).size>1?identity+'@'+fingerprint:identity,sourceId:identity,captures:[observation]};
          seen.set(key,row);result.push(row);mapping.set(record.id,row.id);relations.push({row,parent:record.parentId,mapping});
        }
      }
    }
    for(const item of relations)if(item.parent)item.row.parentId=item.mapping.get(item.parent)||item.parent;
    const ids=new Set(result.map(row=>row.id));for(const row of result)if(row.parentId&&!ids.has(row.parentId)){row.parentStatus='unavailable';row.unresolvedParent=row.parentId;}
    return {records:result,duplicates};
  }
  function selectionStats(selected){
    const reasons=new Set();let complete=selected.length>0,limited=false;
    for(const capture of selected){if(!capture.stats?.complete||capture.omitted)complete=false;if(capture.omitted){limited=true;reasons.add('capture-retention');}for(const reason of capture.stats?.reasons||['legacy-capture'])reasons.add(reason);limited=limited||!!capture.stats?.limited;}
    if(!selected.length)reasons.add('no-captures');
    return {complete,status:complete?'complete':'partial',limited,pending:false,reasons:Array.from(reasons),captures:selected.length,records:selected.reduce((n,capture)=>n+capture.records.length,0),diagnostics:selected.length===1?selected[0].stats?.diagnostics:{state:'saved-collection',message:selected.length?'Combined saved observations; no current page was fetched.':'No saved captures selected. Use Capture page to save live observations.',method:'saved observations',savedCaptures:selected.length}};
  }
  function collection(){loadHistory();return sanitize({...packedHistory(),diagnostics:{...extractionDiagnostics(lastUpdate.records),collectionMessage:captures.length?captures.length+' saved captures.':'No saved captures for this origin. Live observations are separate; use Capture page. Clear, retention or unavailable storage can also leave this collection empty.'}});}
  function stableData(value){if(Array.isArray(value))return value.map(stableData);if(value&&typeof value==='object'){const out={};for(const key of Object.keys(value).sort())if(value[key]!==undefined)out[key]=stableData(value[key]);return out;}return value;}
  function importCollection(raw){
    loadHistory();if(typeof raw!=='string'||raw.length>4000000)throw Error('Collection exceeds 4 MB limit');
    const data=JSON.parse(raw);if(![2,3,4].includes(data.version)||!Array.isArray(data.captures))throw Error('Unsupported collection format');
    const incoming=validateCaptures(unpackCaptures(data)),existing=new Map(captures.map(capture=>[capture.id,capture])),pending=[];
    for(const item of incoming){
      const previous=existing.get(item.id);
      if(previous){if(JSON.stringify(stableData(validateCaptures([previous])[0]))!==JSON.stringify(stableData(item)))throw Error('Capture ID conflict; existing history was not changed.');}
      else{pending.push(item);existing.set(item.id,item);}
    }
    captures.push(...pending);persist();captureStatus={...captureStatus,status:storageError?'memory-only':'imported',code:storageError?'storage-unavailable':'collection-imported',message:storageError||captures.length+' saved captures available after import.'};refreshCaptureDiagnostics();return captures.length;
  }
  const columns=['sourcePageUrl','canonicalUrl','capturedAt','category','value','sourceElement','permalink','attributionClassification','confidence','id','parentId','kind','type','label','availability','sourceDocumentUrl','framePath','href','username','displayName','datetime','property','structured','observations','attributionExplanation','details'];
  function primaryObservationOnly(row){
    const observation=row.observations?.[0];
    return row.observations?.length===1&&observation&&Object.keys(observation).every(key=>key==='sourceElement'||key==='sourceDocumentUrl')&&observation.sourceElement===row.sourceElement&&observation.sourceDocumentUrl===row.sourceDocumentUrl;
  }
  function leanRecord(row){
    const copy={...row};
    if(primaryObservationOnly(row))delete copy.observations;
    if(copy.framePath?.length===0)delete copy.framePath;if(copy.duplicateCount===0)delete copy.duplicateCount;
    return copy;
  }
  function currentExportRecord(record){
    const el=rowOrigins.get(record);if(!el||record.kind==='availability')return record;
    const metadata=record.availability==='declared',name=el.getAttribute?.('property')||el.getAttribute?.('name')||'',doc=el.ownerDocument;
    if(!exportRestrictions.has(doc)){const frames=documentFrames.get(doc)||[];exportRestrictions.set(doc,restrictedDocument(doc,doc.URL)||protectedDocument(doc)||!currentFrameContext(frames,doc)||frames.some(frame=>!visible(frame)||privateRegion(frame)));}
    if(privateRegion(el)||exportRestrictions.get(doc)||el.localName==='meta'&&sensitiveKey(name)||!metadata&&!visible(el)&&!(record.extractionMethod==='rendered-text-fallback'&&fallbackVisible(el,record.sourceTextNodes))){
      return {id:record.id,parentId:record.parentId,kind:'availability',category:C[9],value:'Current source became hidden, restricted or session-related; content omitted',sourcePageUrl:record.sourcePageUrl,canonicalUrl:'',sourceDocumentUrl:record.sourceDocumentUrl,capturedAt:record.capturedAt,sourceElement:'[REDACTED]',permalink:'',availability:'restricted',currentSourceChanged:true,attribution:{classification:'Changed source boundary',confidence:'high',explanation:'The current DOM no longer supports exporting the previous rendered value; saved historical captures are separate observations.',evidence:[],subject:null}};
    }
    return record;
  }
  function exportData(input,format='json',config={}){
    if(!['json','text','markdown','html','csv','tsv'].includes(format))throw Error('Unsupported export format');
    privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();exportRestrictions=new WeakMap();
    const selected=new Set(config.categories||C),rows=input.filter(record=>selected.has(record.category)&&(config.includeTechnical||!technical(record))).map(currentExportRecord).map(cleanRecord);
    const stats={...(config.stats||{...lastStats,diagnostics:extractionDiagnostics(rows),reasons:Array.from(lastStats.reasons||[])})};if(rows.some(row=>row.currentSourceChanged)){stats.complete=false;stats.reasons=[...new Set([...(stats.reasons||[]),'changed-source-boundary'])];stats.diagnostics={...extractionDiagnostics(rows),state:'source-changed',message:'Current source boundaries changed; prior hidden/private values were omitted.'};}const ids=new Set(rows.map(row=>row.id)),references=[...new Set(rows.filter(row=>row.parentId&&!ids.has(row.parentId)).map(row=>row.parentId))].map(id=>({id,status:'not-in-selection-or-unavailable'}));
    if(format==='json'){
      const sourcePages=[...new Set(rows.map(row=>row.sourcePageUrl).filter(Boolean))],canonicalPages=[...new Set(rows.map(row=>row.canonicalUrl).filter(Boolean))];
      return JSON.stringify({app:'Nous',version:'2.6.2',schema:'nous-records-v2.1',capturedAt:now(),sourcePageUrl:config.sourcePageUrl?redactURL(config.sourcePageUrl):sourcePages.length===1?sourcePages[0]:rows.length?'':publicPageURL(),canonicalUrl:canonicalPages.length===1?canonicalPages[0]:'',sourcePages,canonicalPages,stats:sanitize(stats),references,entries:rows.map(leanRecord)});
    }
    if(format==='csv'||format==='tsv'){
      const separator=format==='csv'?',':'\t',cell=value=>{
        let text=typeof value==='object'&&value!==null?JSON.stringify(value):String(value??'');
        if(/^\s*[=+\-@]|^[\t\r]/.test(text))text="'"+text;
        return text.includes(separator)||/["\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;
      };
      const output=rows.map(original=>{
        const row=leanRecord(original),details={};for(const [key,value] of Object.entries(row))if(!columns.includes(key)&&!['attribution','captures'].includes(key))details[key]=value;
        if(row.attribution?.evidence?.length&&!(row.attribution.evidence.length===1&&row.attribution.evidence[0]===row.sourceElement))details.attributionEvidence=row.attribution.evidence;
        if(row.parentId&&!ids.has(row.parentId))details.parentStatus='not-in-selection-or-unavailable';
        if(!stats.complete||stats.pending)details.extraction={complete:!!stats.complete,pending:!!stats.pending,reasons:stats.reasons||[]};
        return columns.map(key=>key==='attributionClassification'?row.attribution?.classification:key==='confidence'?row.attribution?.confidence:key==='attributionExplanation'?row.attribution?.explanation:key==='observations'?row.observations?.length||row.captures?.length?{observations:row.observations||[],captures:row.captures||[]}:undefined:key==='details'?Object.keys(details).length?details:undefined:row[key]);
      });
      return [columns,...output].map(row=>row.map(cell).join(separator)).join('\r\n');
    }
    if(format==='html'){const escape=value=>String(value).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));return '<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src \'none\'; style-src \'unsafe-inline\'\"><title>Nous capture</title><style>body{font:14px system-ui;margin:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><pre>'+escape(exportData(input,'text',config))+'</pre>';}
    const markdown=format==='markdown',escape=value=>String(value??'').replace(/[\\\u0060*_\[\]<>]/g,'\\$&'),contexts=[],contextKeys=new Map();
    const recordsText=rows.map(original=>{
      const row=leanRecord(original),context={sourcePageUrl:row.sourcePageUrl,canonicalUrl:row.canonicalUrl,capturedAt:row.capturedAt,sourceDocumentUrl:row.sourceDocumentUrl,attribution:row.attribution?.classification,confidence:row.attribution?.confidence,explanation:row.attribution?.explanation,framePath:row.framePath||[]},key=JSON.stringify(context);
      let index=contextKeys.get(key);if(index===undefined){index=contexts.length;contextKeys.set(key,index);contexts.push(context);}
      const fields=[['Record',row.id],['Context','S'+(index+1)],['Category',row.category],['Element',row.sourceElement],['Permalink',row.permalink],['Parent',row.parentId],['Availability',row.availability],['Username',row.username],['Display name',row.displayName],['Profile',row.profileUrl],['Resource URL',row.href],['Declared time',row.datetime]];
      const extras={};for(const [key,value] of Object.entries(row))if(!['id','kind','value','structured','sourcePageUrl','sourceDocumentUrl','canonicalUrl','capturedAt','category','sourceElement','permalink','parentId','availability','username','displayName','profileUrl','href','datetime','attribution','framePath'].includes(key))extras[key]=value;
      if(row.attribution?.evidence?.length&&!(row.attribution.evidence.length===1&&row.attribution.evidence[0]===row.sourceElement))extras.attributionEvidence=row.attribution.evidence;
      if(Object.keys(extras).length)fields.push(['Details',JSON.stringify(extras)]);
      const value=row.structured?JSON.stringify(row.structured,null,2):row.value;
      return (markdown?'## '+escape(row.kind)+'\n\n'+escape(value):row.kind.toUpperCase()+'\n'+value)+'\n\n'+fields.filter(([,value])=>value!==undefined&&value!=='').map(([key,value])=>markdown?'- **'+key+':** '+escape(value):key+': '+value).join('\n');
    });
    const contextText=contexts.map((row,index)=>'S'+(index+1)+'\n'+[['Source',row.sourcePageUrl],['Canonical',row.canonicalUrl],['Captured',row.capturedAt],['Document',row.sourceDocumentUrl],['Attribution',row.attribution],['Confidence',row.confidence],['Explanation',row.explanation],['Frame path',row.framePath.length?JSON.stringify(row.framePath):'']].filter(([,value])=>value).map(([key,value])=>key+': '+(markdown?escape(value):value)).join('\n')).join('\n\n');
    return 'Nous 2.4\nExtraction: '+(stats.pending?'in progress':stats.complete?'complete within accessible scope':'incomplete or unverified')+'\nReasons: '+(stats.reasons?.join(', ')||'none recorded')+'\n'+(references.length?'Unavailable/omitted parent references: '+references.map(item=>item.id).join(', ')+'\n':'')+'\n'+contextText+'\n\n'+recordsText.join('\n\n'+(markdown?'---\n\n':''));
  }
  let workbenchDocuments=new WeakMap();
  function workbenchAccess(node,rendered=false){
    const el=node?.nodeType===3?node.parentElement:node,doc=el?.ownerDocument;if(!el||!doc?.defaultView||ours(el)||privateRegion(el))return false;
    if(!workbenchDocuments.has(doc))workbenchDocuments.set(doc,restrictedDocument(doc,doc.URL)||protectedDocument(doc));if(workbenchDocuments.get(doc))return false;
    if(!rendered)return true;if(el.closest('head,script,style,template,noscript,canvas,iframe,object'))return false;
    if(node.nodeType===3){const index=Array.prototype.indexOf.call(el.childNodes,node);return fallbackVisible(el,[index]);}return visible(el);
  }
  function beginWorkbenchRead(){workbenchDocuments=new WeakMap();assistiveCache=new WeakMap();privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();depthCache=new WeakMap();exclusionReason=new WeakMap();}
  return {categories:C,technical,workbenchAccess,elementLocator:selector,beginWorkbenchRead,scan,records:()=>lastUpdate.records||[],state:()=>lastUpdate,setActive,setLive,whenIdle,resourceRecords,canonicalURL:doc=>doc?canonical(doc):'',publicPageURL,redactURL,redactText,sanitize,exportData,capture,capturePreserved,interpretCapture,captureIntegrity,capturePackage,captureFailure,collection,combined,selectionStats,importCollection,
    history:()=>{loadHistory();return {captures,limits:{...limits},revision:historyRevision,error:storageError,capture:{...captureStatus}};},setLimits:value=>{loadHistory();const previous=captures.length;limits=validLimits(value);persist();if(previous&&!captures.length)captureStatus={...captureStatus,status:'retention-cleared',code:'retention-limit',message:'Configured limits could not retain saved provenance; no saved captures remain.'};refreshCaptureDiagnostics();return limits;},clearHistory:()=>{loadHistory();captures=[];persist();captureStatus={...captureStatus,status:'cleared',code:'captures-cleared',message:'Saved captures cleared for this origin; live observations are separate.'};refreshCaptureDiagnostics();},destroy:()=>{destroyed=true;fidelityRequest?.abort();fidelityRuntime=null;active=false;disconnect();cancelWork(true);entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastUpdate={};context=null;captures=[];nodeIds=new WeakMap();siblingCache=new WeakMap();styleCache=new WeakMap();privateCache=new WeakMap();permalinkCache=new WeakMap();resourceCache=null;rowOrigins=new WeakMap();exportRestrictions=new WeakMap();resourceIdentities.clear();reservedIds.clear();ownerSlots=new WeakMap();elementSlots=new WeakMap();emittedFields=new WeakMap();waiters=[];dirty.clear();roots.clear();frameSeen.clear();jobs=[];lastStats={};options.onUpdate=null;options.host=null;options.getContext=()=>null;}};
}
