function createNousContent(options={}){
  const C=['Primary page content','User-generated content','Navigation','Metadata','Media','External references','Advertisements','Interface elements','Background application resources','Authenticated-session infrastructure','Unknown or unattributed resources'];
  const TECH=new Set(C.slice(8)), KEY='__nous_content_captures_v2';
  const MAX={nodes:15000,records:3000,chars:600000,text:20000,frames:20,roots:64};
  const secret=/^_*(?:requestverificationtoken|cf[_-]?(?:clearance|authorization)|gclid|fbclid|msclkid|dclid|twclid|yclid|mc_eid|ga|gid|x[-_]?(?:csrf|xsrf).*|access[_-]?token|refresh[_-]?token|id[_-]?token|token|auth|auth[_-]?token|oauth[_-]?token|authenticity[_-]?token|authorization|nonce|api[_-]?key|csrf.*|xsrf.*|session.*|.*sessionid|sid|phpsessid|jsessionid|cookie|password|passwd|secret|signature|sig|policy|key-pair-id|x-amz-.+|x-goog-.+|chat[_-]?id|conversation[_-]?id|sync[_-]?(?:id|token)|private[_-]?chat.*)$/i;
  const sessionURL=/^(?:https?:\/\/[^/]+)?\/(?:api\/(?:v\d+\/)?|backend-api\/)?(?:chats?|conversations?|messages?|sync|sessions?|oauth|auth|login|logout|modmail|inbox|account|settings)(?:[/?#]|$)|[?&#](?:access_token|sessionid|csrf|sync_token|conversation_id)=/i;
  const normalize=value=>String(value??'').replace(/\s+/g,' ').trim();
  const hash=value=>{let n=2166136261;for(const char of String(value)){n^=char.charCodeAt(0);n=Math.imul(n,16777619);}return (n>>>0).toString(36);};
  const technical=record=>TECH.has(record.category)||record.kind==='resource';
  function safeURL(value,base){if(typeof value!=='string'||!value.trim())return '';try{const url=new URL(value,base);return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}}
  function publicLink(value,base){try{if(typeof value!=='string'||!value.trim())return '';const url=new URL(value,base);return /^(https?:|mailto:|tel:|ftp:)$/i.test(url.protocol)?url.href:'';}catch{return '';}}
  function redactURL(value,session=false,depth=0){
    if(depth>4)return '[REDACTED nested value]';
    let text=String(value).replace(/^((?:https?|ftp):\/\/)[^/@\s]+@/i,'$1');
    text=text.replace(/([?&#;])([^=&#;\s]+)=([^&#;\s]*)/g,(all,separator,key,part)=>{
      let decoded=key;for(let pass=0;pass<3;pass++){try{const next=decodeURIComponent(decoded.replace(/\+/g,' '));if(next===decoded)break;decoded=next;}catch{break;}}
      if(secret.test(decoded)||(session&&/^(?:id|thread|thread_id|uuid|device|client|conversation|chat|sync|sync_id|user|user_id|username|email|uid|client_id|code|state|_id)$/i.test(decoded)))return separator+key+'=[REDACTED]';
      let inner;try{inner=decodeURIComponent(part);}catch{return all;}
      if(/^(https?:\/\/|\/[^/])/.test(inner)&&/[?#]/.test(inner)){const cleaned=redactURL(inner,session||sessionURL.test(inner),depth+1);if(cleaned!==inner)return separator+key+'='+encodeURIComponent(cleaned);}
      if(/^[{[]/.test(inner)&&inner.length<20000){try{const data=JSON.parse(inner),cleaned=JSON.stringify(sanitize(data));if(cleaned!==JSON.stringify(data))return separator+key+'='+encodeURIComponent(cleaned);}catch{return all;}}
      return all;
    });
    if(session||sessionURL.test(text))text=text.replace(/(\/(?:chats?|conversations?|sessions?|messages?|inbox|modmail|sync|tokens?|account|settings|oauth|auth|login|logout))(?:\/[^?#]*)?/gi,'$1/[REDACTED]');
    return text;
  }
  function redactText(value,session=false){
    return redactURL(String(value).replace(/(?:https?|ftp):\/\/[^\s<>"']+/gi,url=>redactURL(url,session))
      .replace(/\bBearer\s+[A-Za-z0-9._~+\/-]{8,}/gi,'Bearer [REDACTED]')
      .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\b/g,'[REDACTED]')
      .replace(/\b(access[_ -]?token|refresh[_ -]?token|api[_ -]?key|csrf[_ -]?token|session[_ -]?id)(\s*[:=]\s*)["']?[^\s"'<>&]+/gi,(_,name,separator)=>name+separator+'[REDACTED]'),session);
  }
  function sanitize(value,key='',session=false,depth=0){
    if(depth>24)return '[Depth limit]';
    if(secret.test(key))return '[REDACTED]';
    if(typeof value==='string')return redactText(value,session);
    if(Array.isArray(value))return value.slice(0,20000).map(item=>sanitize(item,'',session,depth+1));
    if(value&&typeof value==='object'){
      const result={};
      for(const [name,item] of Object.entries(value))if(!['__proto__','constructor','prototype'].includes(name))result[name]=sanitize(item,name,session,depth+1);
      return result;
    }
    return value;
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
  let visibleCache=new WeakMap(),privateCache=new WeakMap(),styleCache=new WeakMap(),exclusionReason=new WeakMap(),depthCache=new WeakMap(),permalinkCache=new WeakMap(),canonicalCache=new WeakMap(),loaded=false;
  let historyRevision=0,captureSerial=0,captures=[],limits={pages:10,records:5000,bytes:1500000},storageError='',lastStats={},lastUpdate={};
  const now=()=>new Date().toISOString();
  const parent=el=>el?.parentElement||el?.getRootNode?.().host||null;
  const ours=el=>{for(let node=el;node;node=parent(node))if(node===options.host||node.id==='nous-bookmarklet')return true;return false;};
  const selector=el=>{
    const parts=[];let node=el;
    for(let depth=0;node?.nodeType===1&&depth<6;depth++,node=parent(node)){
      const tag=node.localName||'element';let part=tag;
      if(node.id&&/^[\w-]{1,80}$/.test(node.id)){parts.unshift(tag+'#'+node.id);break;}
      const owner=node.parentElement||(node.parentNode?.nodeType===11?node.parentNode:null);if(owner){if(!siblingCache.has(owner)){const indices=new Map(),counts=new Map();for(const child of owner.children){if(indexedNodes++>=MAX.nodes){lastStats.limited=true;break;}const count=(counts.get(child.localName)||0)+1;counts.set(child.localName,count);indices.set(child,count);}siblingCache.set(owner,indices);}const index=siblingCache.get(owner).get(node);if(index)part+=':nth-of-type('+index+')';else lastStats.selectorWarning='Some selectors omit sibling positions because indexing reached its bound.';}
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
    const walker=el.ownerDocument.createTreeWalker(el,4);let value='',visited=0,previousBlock=null;
    for(let node=walker.nextNode();node&&visited++<2000;node=walker.nextNode()){
      const owner=node.parentElement;
      if(owner&&!ours(owner)&&!privateRegion(owner)&&visible(owner)&&!owner.closest('script,style,noscript,template')){const block=owner.closest('p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,div,section');if(value&&block!==previousBlock&&!/\s$/.test(value))value+=' ';value+=node.nodeValue;previousBlock=block;}
      if(value.length>=MAX.text)break;
    }
    if(value.length>=MAX.text||visited>=2000){lastStats.limited=true;lastStats.textTruncated=(lastStats.textTruncated||0)+1;}
    return (el.localName==='pre'?value.trimEnd():normalize(value)).slice(0,MAX.text);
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
  function categoryOf(el,adapter){
    let category=C[0];
    for(let node=el;node;node=parent(node)){
      if(node.matches?.('[data-ad],[data-ad-slot],[aria-label="Advertisement" i],.advertisement,[class~="sponsored"]'))return C[6];
      if(category===C[0]){
        const kind=semantic(node,adapter);if(kind?.category===C[1]||kind?.category===C[2])category=kind.category;
        else if(node.matches?.('header,footer,aside,[role="banner"],[role="contentinfo"],[role="dialog"],button,[role="button"],label,form'))category=C[7];
      }
    }
    return category;
  }
  function canonical(doc){
    if(!canonicalCache.has(doc))canonicalCache.set(doc,safeURL(doc.querySelector('link[rel~="canonical"]')?.getAttribute('href'),doc.baseURI));
    return canonicalCache.get(doc)||'';
  }
  function token(el){if(!nodeIds.has(el))nodeIds.set(el,++nextNode);return nodeIds.get(el);}
  const idFor=(el,kind)=>'n-'+hash(pageKey)+'-'+token(el)+'-'+kind;
  function permalink(el){
    const doc=el.ownerDocument,adapter=adapterFor(doc),pending=[];let depth=0;
    if(el.matches?.('a[href]'))return safeURL(el.getAttribute('href'),doc.baseURI)||canonical(doc)||safeURL(doc.URL);
    for(let node=el;node&&depth++<32;node=parent(node)){
      if(permalinkCache.has(node)){const address=permalinkCache.get(node);for(const item of pending)permalinkCache.set(item,address);return address;}
      const info=semantic(node,adapter);if(!info)continue;pending.push(node);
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
    const adapter=adapterFor(el.ownerDocument), capturedAt=now();
    const record={id:idFor(el,kind),parentId:parentId(el,adapter),kind,category,value:String(value||'').slice(0,MAX.text),sourcePageUrl:context.url,canonicalUrl:canonical(el.ownerDocument),capturedAt,
      sourceDocumentUrl:el.ownerDocument.URL||context.url,framePath:frames.map(frame=>({sourceElement:selector(frame),sourceDocumentUrl:frame.ownerDocument.URL,href:safeURL(frame.getAttribute('src'),frame.ownerDocument.baseURI)})),sourceElement:selector(el),permalink:permalink(el),availability:'visible',
      attribution:{classification:'Rendered document content',confidence:'high',explanation:'Read from this rendered element; public availability and authorship are not independently verified.',evidence:[selector(el)],subject:null},...extra};
    if(!record.value&&kind!=='resource')return;
    const previous=entries.get(record.id);
    const payload=record.value.length+(record.structured?JSON.stringify(record.structured).length:0),size=payload-(previous?.size||0);
    if(!previous&&entries.size>=MAX.records||lastStats.characters+size>MAX.chars){lastStats.omitted++;lastStats.limited=true;return;}
    lastStats.characters+=size;entries.set(record.id,{record,element:el,frames,size:payload});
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
      lastStats.hidden++;
      if(info?.kind==='comment'||info?.kind==='post')make(el,info.kind,'Hidden '+info.kind+'; text not extracted',info.category,frames,{availability:'hidden'});
      const css=styleOf(el);
      return !el.hasAttribute('hidden')&&el.getAttribute('aria-hidden')!=='true'&&!!css&&css.display!=='none'&&Number(css.opacity)!==0&&css.contentVisibility!=='hidden';
    }
    const category=categoryOf(el,adapter), tag=el.localName;
    if(info)make(el,info.kind,el.getAttribute('aria-label')||info.kind,info.category===C[0]?category:info.category,frames,{adapter:adapter?.name||'Generic'});
    let field=adapter?.field(el)||'';
    if(!field&&adapter)for(let node=parent(el);node;node=parent(node)){const inherited=adapter.field(node);if(['author','community','score','post-title','profile-description'].includes(inherited)){field=inherited;break;}if(semantic(node,adapter))break;}
    if(!field&&el.matches('[itemprop="author"],.author,a[rel="author"]'))field='author';
    if(!field&&el.matches('[itemprop="interactionCount"],.engagement-count,[data-public-metric]'))field='engagement';
    if(!field&&el.matches('[itemprop="about"],.community-name,.category-name'))field='community';
    if(field){const value=text(el)||el.getAttribute('aria-label')||'';let fieldCategory=category;for(let node=parent(el);node;node=parent(node))if(semantic(node,adapter)?.category===C[1]){fieldCategory=C[1];break;}if(value){const profile=field==='author'&&el.localName==='a'?safeURL(el.getAttribute('href'),el.ownerDocument.baseURI):'';let username='';if(profile){try{const match=new URL(profile).pathname.match(/^\/(?:user|users|u)\/([^/]+)\/?$/);if(match)username=decodeURIComponent(match[1]);}catch{username='';}}make(el,field,value,fieldCategory,frames,field==='author'?{username,displayName:value,profileUrl:profile}:{});}}
    if(/^h[1-6]$/.test(tag))make(el,'heading',text(el),category,frames,{level:Number(tag[1])});
    else if(tag==='time')make(el,'timestamp',text(el)||el.getAttribute('datetime')||'',category,frames,{datetime:el.getAttribute('datetime')||''});
    else if(tag==='a'&&el.hasAttribute('href')){
      const href=publicLink(el.getAttribute('href'),el.ownerDocument.baseURI);
      if(href){const external=new URL(href).origin!==new URL(el.ownerDocument.URL).origin;make(el,'link',text(el)||el.getAttribute('aria-label')||href,category===C[0]&&external?C[5]:category,frames,{href,permalink:/^https?:/i.test(href)?href:canonical(el.ownerDocument)||safeURL(el.ownerDocument.URL)});}
    }else if(/^(img|video|audio)$/.test(tag)){
      const raw=el.currentSrc||el.getAttribute('src')||el.getAttribute('data-src')||el.querySelector?.('source[src]')?.getAttribute('src')||'';
      const href=safeURL(raw,el.ownerDocument.baseURI),caption=el.getAttribute('alt')||el.getAttribute('aria-label')||'';
      let availability='visible';if(tag==='img'&&!el.naturalWidth)availability=!el.currentSrc&&!el.getAttribute('src')&&el.getAttribute('data-src')?'unloaded':el.complete?'unavailable':'unloaded';
      make(el,'media',caption||href||tag,category===C[6]?C[6]:C[4],frames,{href,availability,mediaType:tag,caption,attribution:{classification:'Embedded media reference',confidence:'high',explanation:'The element references this URL; availability does not prove playback, rendering, identity or ownership.',evidence:[selector(el)],subject:null}});
    }else if(tag==='figcaption')make(el,'caption',text(el),C[4],frames);
    else if(/^(p|li|blockquote|pre|dt|dd)$/.test(tag))make(el,'text',text(el),category,frames);
    else if(/^(button|label)$/.test(tag)||el.getAttribute('role')==='button')make(el,'interface',text(el)||el.getAttribute('aria-label')||'',C[7],frames);
    else if(!field&&!info&&/^(div|span|section)$/.test(tag)&&!Array.from(el.children).some(child=>/^(div|section|article|p|ul|ol|li|h[1-6]|blockquote|pre|table|button)$/.test(child.localName))){
      const value=text(el);if(value&&el.parentElement?.children.length!==1)make(el,'text',value,category,frames);
      else if(value&&!el.children.length)make(el,'text',value,category,frames);
    }
    if(/^(article|main|section|div)$/.test(tag)&&Array.from(el.children).some(child=>/^(p|div|section|article|ul|ol|h[1-6])$/.test(child.localName))){const direct=normalize(Array.from(el.childNodes).filter(node=>node.nodeType===3).map(node=>node.nodeValue).join(' '));if(direct)make(el,'text-fragment',direct,category,frames);}
    if(el.hasAttribute('itemprop')&&!field){const value=el.getAttribute('content')||text(el);if(value)make(el,'microdata',value,C[3],frames,{property:el.getAttribute('itemprop'),schemaType:el.closest('[itemscope]')?.getAttribute('itemtype')||''});}
    return true;
  }
  function metadata(doc,frames){
    const root=doc.documentElement;if(!root)return;
    make(doc.querySelector('title')||root,'page-title',doc.title||'No page title declared',C[3],frames,{availability:doc.title?'declared':'unavailable',attribution:{classification:'Page-declared title',confidence:'high',explanation:'Read from the document title; its claims are not independently verified.',evidence:['title'],subject:null}});
    const address=canonical(doc);if(address)make(doc.querySelector('link[rel~="canonical"]')||root,'canonical',address,C[3],frames,{availability:'declared',href:address,attribution:{classification:'Page-declared canonical URL',confidence:'medium',explanation:'Declared by this page; no remote verification or ownership inference.',evidence:['link[rel=canonical]'],subject:null}});
    let count=0;
    for(const el of doc.querySelectorAll('meta[name],meta[property],meta[itemprop],script[type="application/ld+json"]')){
      if(++count>200){lastStats.limited=true;break;}
      if(privateRegion(el))continue;
      if(el.localName==='meta'){
        const name=el.getAttribute('property')||el.getAttribute('name')||el.getAttribute('itemprop')||'';
        if(secret.test(name))continue;
        const value=el.getAttribute('content')||'';if(value)make(el,'metadata',value,C[3],frames,{property:name,availability:'declared',attribution:{classification:'Page-declared metadata',confidence:'medium',explanation:'Declared by this document, not independently verified or assumed to be rendered.',evidence:[selector(el)],subject:null}});
      }else{
        const raw=el.textContent||'';if(raw.length>200000){lastStats.limited=true;continue;}
        let data;try{data=JSON.parse(raw);}catch{lastStats.malformed++;continue;}
        make(el,'json-ld',JSON.stringify(sanitize(data)),C[3],frames,{availability:'declared',structured:sanitize(data),attribution:{classification:'Page-declared JSON-LD',confidence:'medium',explanation:'Parsed as data without execution; claims are not independently verified.',evidence:[selector(el)],subject:null}});
      }
    }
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
    const tree=root.nodeType===9?root:root.getRootNode();root=tree.nodeType===9?tree.documentElement:tree;
    if(!active||!live||observers.some(item=>item.root===root)||observers.length>=MAX.roots)return;
    if(!win.MutationObserver){lastStats.watchWarning='Live DOM observation unavailable; use Rescan.';return;}
    const observer=new win.MutationObserver(changes=>{
      for(const change of changes){if(ours(change.target))continue;if(/^(?:data-private(?:-page)?|data-privacy|data-requires-auth|data-authenticated-content|data-community-type|subreddit-type)$/.test(change.attributeName||'')){dirty.clear();dirty.add(context.doc);break;}let node=change.target.nodeType===1?change.target:change.target.parentElement;if(!node)continue;
        while(parent(node)&&!node.matches('article,section,div,span,p,li,blockquote,figure,img,video,audio,a,time,button,h1,h2,h3,shreddit-comment,shreddit-post,.comment,[data-comment-id]'))node=parent(node);
        dirty.add(node);if(dirty.size>32){dirty.clear();dirty.add(context.doc);break;}
      }
      if(dirty.size)schedule();
    });
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','src','srcset','href','loading','datetime','content','slot','data-testid','data-private','data-private-page','data-privacy','data-requires-auth','data-authenticated-content','data-community-type','subreddit-type']});
    const loaded=event=>{const target=event.target;if(target?.matches?.('img,video,audio,source')&&!ours(target)&&!privateRegion(target)){dirty.add(target);schedule();}};
    root.addEventListener('load',loaded,true);root.addEventListener('error',loaded,true);
    observers.push({root,observer,removeLoad:()=>{root.removeEventListener('load',loaded,true);root.removeEventListener('error',loaded,true);}});
  }
  function walk(root,frames=[],depth=0){
    if(depth>6||lastStats.nodes>=MAX.nodes){lastStats.limited=true;return;}
    const doc=root.ownerDocument||root,adapter=adapterFor(doc),walker=doc.createTreeWalker(root,1);documentFrames.set(doc,frames);
    watchRoot(root.nodeType===9?root.documentElement:root);
    function visit(el){
      if(++lastStats.nodes>MAX.nodes){lastStats.limited=true;return false;}
      const allowed=inspect(el,frames,adapter);
      if(allowed&&el.shadowRoot&&!roots.has(el.shadowRoot)&&roots.size<MAX.roots){roots.add(el.shadowRoot);walk(el.shadowRoot,frames,depth+1);}
      if(allowed&&visible(el)&&el.matches('iframe,frame')&&!frameSeen.has(el)&&frameSeen.size<MAX.frames&&frames.length<3){
        frameSeen.add(el);let child;try{child=el.contentDocument;}catch{child=null;}
        if(child?.documentElement&&(sessionURL.test(child.URL)||restrictedDocument(child,child.URL)))make(el,'availability','Session/private frame excluded',C[9],frames,{availability:'restricted'});
        else if(child?.documentElement){metadata(child,[...frames,el]);walk(child,[...frames,el],depth+1);}
        else make(el,'availability','Frame unavailable or restricted; no content read',C[10],frames,{availability:'restricted'});
        if(active&&live&&!frameWatching.has(el)&&frameWatching.size<MAX.frames){frameWatching.add(el);const handler=()=>{dirty.add(el);schedule();};el.addEventListener('load',handler);frameRemovers.set(el,()=>el.removeEventListener('load',handler));}
      }else if(allowed&&el.matches('iframe,frame')&&!visible(el)){make(el,'availability','Hidden embedded document; no content read',C[10],frames,{availability:'hidden'});}
      else if(allowed&&el.matches('iframe,frame')&&!frameSeen.has(el)){lastStats.limited=true;make(el,'availability','Frame inspection limit reached; no content read',C[10],frames,{availability:'unavailable'});}
      if(allowed&&el.shadowRoot&&roots.size>=MAX.roots)lastStats.limited=true;
      return allowed;
    }
    let el=walker.currentNode;if(el.nodeType!==1)el=walker.nextNode();
    while(el&&lastStats.nodes<MAX.nodes&&entries.size<MAX.records){
      if(visit(el)){el=walker.nextNode();continue;}
      let next=walker.nextSibling();while(!next&&walker.parentNode())next=walker.nextSibling();el=next;
    }
    if(lastStats.nodes>=MAX.nodes||el&&entries.size>=MAX.records){lastStats.limited=true;lastStats.omitted++;}
  }
  function records(){
    const result=[],seen=new Map(),aliases=new Map();let duplicates=0;
    for(const {record} of entries.values()){
      const key=JSON.stringify([record.kind,record.category,record.value,record.permalink,aliases.get(record.parentId)||record.parentId,record.href||'',record.property||'',record.structured||null]);
      const previous=seen.get(key);
      if(previous){duplicates++;previous.duplicateCount++;if(previous.observations.length<8)previous.observations.push({sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl});aliases.set(record.id,previous.id);}
      else{const copy={...record,duplicateCount:0,observations:[{sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl}]};seen.set(key,copy);result.push(copy);}
    }
    for(const record of result)if(aliases.has(record.parentId))record.parentId=aliases.get(record.parentId);
    lastStats.duplicates=duplicates;return result;
  }
  function disconnect(){
    for(const item of observers){item.observer.disconnect();item.removeLoad();}observers=[];
    for(const remove of frameRemovers.values())remove();frameRemovers.clear();
    for(const remove of listeners)remove();listeners=[];frameWatching.clear();
    for(const restore of restores)restore();restores=[];
    clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;dirty.clear();
  }
  function bindNavigation(){
    if(!active||!live||!context?.doc)return;
    const page=context.doc.defaultView;if(!page)return;
    const change=()=>{dirty.add(context.doc);schedule();};
    for(const event of ['popstate','hashchange']){page.addEventListener(event,change);listeners.push(()=>page.removeEventListener(event,change));}
    for(const name of ['pushState','replaceState']){
      const original=page.history[name];function wrapped(...args){const result=Reflect.apply(original,this,args);if(active&&live&&!destroyed)change();return result;}
      try{page.history[name]=wrapped;restores.push(()=>{if(page.history[name]===wrapped)page.history[name]=original;});}catch{lastStats.watchWarning='History API observation unavailable; DOM events and Rescan remain available.';}
    }
    const visibility=()=>{if(page.document.hidden){for(const item of observers)item.observer.disconnect();clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;}else{dirty.add(page.document);schedule();}};page.document.addEventListener('visibilitychange',visibility);listeners.push(()=>page.document.removeEventListener('visibilitychange',visibility));
  }
  function publish(){const extracted=records();lastStats.restricted=extracted.reduce((count,record)=>count+(record.kind==='availability'&&record.category===C[9]&&record.availability==='restricted'?1+record.duplicateCount:0),0);lastUpdate={records:extracted,stats:{...lastStats,records:extracted.length,live:active&&live&&observers.length>0},url:context?.url||'',canonicalUrl:context?.doc?canonical(context.doc):'',capturedAt:now()};options.onUpdate?.(lastUpdate);return lastUpdate;}
  function scan(full=true){
    if(destroyed)return lastUpdate;
    const next=options.getContext();
    if(!next?.doc){disconnect();context=next;entries.clear();lastStats={nodes:0,characters:0,omitted:0,malformed:0,hidden:0,unavailable:true};return publish();}
    if(!context||context.doc!==next.doc||context.url!==next.url||Array.from(dirty).some(scope=>scope===next.doc||scope===next.doc.documentElement||scope===next.doc.head))full=true;
    context=next;
    if(full){disconnect();entries.clear();documentFrames=new WeakMap();nodeIds=new WeakMap();nextNode=0;pageKey=publicPageURL(next.url,next.doc);}
    const scopes=full?[next.doc]:Array.from(dirty);dirty.clear();
    observers=observers.filter(item=>{const doc=item.root.ownerDocument;const keep=(!item.root.host||item.root.host.isConnected)&&currentFrameContext(documentFrames.get(doc),doc);if(!keep){item.observer.disconnect();item.removeLoad();}return keep;});
    for(const [frame,remove] of frameRemovers)if(!frame.isConnected||!currentFrameContext(documentFrames.get(frame.ownerDocument),frame.ownerDocument)){remove();frameRemovers.delete(frame);frameWatching.delete(frame);}
    siblingCache=new WeakMap();indexedNodes=0;visibleCache=new WeakMap();privateCache=new WeakMap();styleCache=new WeakMap();exclusionReason=new WeakMap();depthCache=new WeakMap();permalinkCache=new WeakMap();canonicalCache=new WeakMap();roots=new Set();frameSeen=new Set();
    lastStats={nodes:0,characters:Array.from(entries.values()).reduce((sum,item)=>sum+(item.size||item.record.value.length),0),omitted:0,malformed:0,hidden:0,limited:!full&&!!lastStats.limited,incremental:!full,revision:++pass};
    if(restrictedDocument(next.doc,next.url)){
      entries.clear();lastStats.characters=0;lastStats.restrictedPage=true;make(next.doc.documentElement,'availability','Session/private page excluded from content capture',C[9],[],{availability:'restricted',privatePage:true});return publish();
    }
    for(const scope of scopes){
      for(const [id,entry] of entries)if(inside(scope,entry)||!entry.element.isConnected||!currentFrameContext(entry.frames,entry.element.ownerDocument)){lastStats.characters-=entry.size||entry.record.value.length;entries.delete(id);}
      const doc=scope.ownerDocument||scope,frames=documentFrames.get(doc)||[];if(!currentFrameContext(frames,doc))continue;
      if(scope.nodeType===9||scope===doc.documentElement||scope===doc.head)metadata(doc,frames);
      if(scope.isConnected||scope.nodeType===9)walk(scope,frames,0);
    }
    if(full)bindNavigation();
    return publish();
  }
  function schedule(){
    if(!active||!live||destroyed||timer||idle||context?.doc?.hidden)return;
    timer=win.setTimeout(()=>{timer=0;const run=()=>{idle=0;if(active&&live&&!destroyed)scan(false);};if(win.requestIdleCallback)idle=win.requestIdleCallback(run,{timeout:600});else run();},250);
  }
  function setActive(value){active=!!value;if(!active){disconnect();return;}scan(true);}
  function setLive(value){live=!!value;if(active){disconnect();scan(true);}return live;}
  function resourceRecords(resources,sourceContext=options.getContext()){
    const doc=sourceContext?.doc,url=sourceContext?.url||'',capturedAt=now(),refs=new Map();let visited=0;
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
    return resources.map((entry,index)=>{
      const value=entry.value||'',nodes=refs.get(value)||[],el=nodes[0],selectorValue=el?selector(el):entry.source||'',a=adapterFor(doc||{URL:url||'https://unknown.invalid'});
      let category=C[10],classification='Unknown ownership',confidence='low',explanation='No reliable content or ownership evidence; a URL or filename is not an identity.';
      if(/^blob:/i.test(value)||sessionURL.test(url)||el&&privateRegion(el)||sessionURL.test(value)||secret.test(entry.label||'')||/[?&#](?:[^=&#]*(?:token|signature|session|api[_-]?key)[^=&#]*)=/i.test(value)){category=C[9];classification='Session-shaped infrastructure';confidence='medium';explanation='Session/authentication-shaped endpoint or parameters; this does not establish a signed-in user or a page subject.';}
      else if(/(?:google-analytics|doubleclick|googletagmanager|analytics|\/beacon|\/tracking|\/pixel)(?:[./?_-]|$)/i.test(value)||nodes.some(node=>categoryOf(node,a)===C[6])){category=C[6];classification='Advertising or analytics infrastructure';confidence='medium';explanation='Advertising markers or analytics-shaped URL; heuristic relationship, not subject attribution.';}
      else if(el){
        const group=categoryOf(el,a),interfaceMedia=/avatar|icon|community|logo/i.test([el.className,el.getAttribute('alt'),el.getAttribute('src')].join(' '));
        if(/^(script|link|style|meta)$/.test(el.localName)){const external=new URL(value,doc.baseURI).origin!==new URL(url).origin;category=external?C[5]:C[8];classification=external?'Third-party dependency':'Website-associated resource';confidence='medium';explanation='A technical DOM declaration; hosting origin is not subject identity or authorship.';}
        else if(!visible(el)){category=C[10];classification='DOM declaration';confidence='high';explanation='Declared in the DOM, but its element is hidden or has no rendered box.';}
        else if(interfaceMedia||group===C[7]||group===C[2]){category=group===C[2]?C[2]:C[7];classification='Website/interface reference';confidence='medium';explanation='Interface, navigation, avatar or icon context; no subject identity or ownership is inferred.';}
        else if(!/^(script|link|meta)$/.test(el.localName)){category=el.localName==='a'?C[5]:C[4];classification='Directly embedded in page content';confidence='high';explanation='A rendered page element explicitly references the URL. Embedding does not establish authorship, ownership or identity.';}
      }
      if(category===C[10]&&classification==='Unknown ownership'&&/^https?:/i.test(value)){
        const external=new URL(value).origin!==new URL(url).origin;
        if(entry.type==='Network'){category=C[8];classification='Background network observation';explanation='Recorded by the browser timing API; no rendered content association or ownership is established.';}
        else if(/^(Scripts|Styles|Frames)$/.test(entry.type)){category=external?C[5]:C[8];classification=external?'Third-party dependency':'Website-associated resource';confidence='medium';explanation=external?'Different-origin dependency; hostname does not establish identity or ownership.':'Same-origin technical declaration; not evidence of the page subject or author.';}
      }
      if(entry.type==='Metadata'&&category!==C[9]){category=C[3];classification='Page-declared metadata';confidence='medium';explanation='Document metadata, not independently verified.';}
      return cleanRecord({...entry,id:'resource-'+hash(publicPageURL(url,doc)+'|'+entry.type+'|'+redactURL(value,category===C[9])),parentId:'',kind:'resource',category,value,sourcePageUrl:url,canonicalUrl:doc?canonical(doc):'',capturedAt,sourceDocumentUrl:el?.ownerDocument.URL||url,sourceElement:selectorValue,permalink:'',availability:'recorded',attribution:{classification,confidence,explanation,evidence:nodes.map(selector),subject:null}});
    });
  }
  function validLimits(input={}){
    const number=(key,fallback,min,max)=>Number.isFinite(Number(input[key]))?Math.round(Math.max(min,Math.min(max,Number(input[key])))):fallback;
    return {pages:number('pages',10,1,50),records:number('records',5000,10,20000),bytes:number('bytes',1500000,10000,4000000)};
  }
  function trimHistory(){
    while(captures.length>limits.pages)captures.shift();
    while(captures.reduce((sum,capture)=>sum+capture.records.length,0)>limits.records&&captures.length>1)captures.shift();
    if(captures[0]?.records.length>limits.records){captures[0].omitted=(captures[0].omitted||0)+captures[0].records.length-limits.records;captures[0].records=captures[0].records.slice(0,limits.records);}
    while(JSON.stringify({captures,limits}).length*2>limits.bytes&&captures.length>1)captures.shift();
    if(captures.length&&JSON.stringify({captures,limits}).length*2>limits.bytes){
      const capture=captures[0],all=capture.records,originalOmitted=capture.omitted||0;let low=0,high=all.length;
      while(low<high){const middle=Math.ceil((low+high)/2);capture.records=all.slice(0,middle);capture.omitted=originalOmitted+all.length-middle;if(JSON.stringify({captures,limits}).length*2<=limits.bytes)low=middle;else high=middle-1;}
      capture.records=all.slice(0,low);capture.omitted=originalOmitted+all.length-low;
      if(JSON.stringify({captures,limits}).length*2>limits.bytes)captures=[];
    }
  }
  function loadHistory(){
    if(loaded)return;loaded=true;
    try{const raw=win.localStorage.getItem(KEY);if(!raw)return;if(raw.length>4000000)throw Error('Stored collection exceeds safety limit');const data=JSON.parse(raw);if(data.version!==2||!Array.isArray(data.captures))throw Error('Unsupported collection');limits=validLimits(data.limits);captures=validateCaptures(data.captures);trimHistory();}
    catch(error){storageError='Saved captures could not be read: '+error.message;}
  }
  function persist(){historyRevision++;trimHistory();try{win.localStorage.setItem(KEY,JSON.stringify({version:2,limits,captures}));storageError='';}catch(error){storageError='Capture storage unavailable; export the collection before navigating: '+error.message;}}
  function validateCaptures(input){
    const result=[];
    for(const item of input.slice(-50)){
      if(!item||!safeURL(item.sourcePageUrl)||!Array.isArray(item.records)||!Number.isFinite(Date.parse(item.capturedAt)))throw Error('Invalid capture');
      const rows=[],ids=new Set();
      for(const record of item.records.slice(0,20000)){
        if(!record||!C.includes(record.category)||typeof record.value!=='string'||!safeURL(record.sourcePageUrl)||!Number.isFinite(Date.parse(record.capturedAt||item.capturedAt)))throw Error('Invalid capture record');
        const recordId=String(record.id||'import-'+rows.length).slice(0,150);if(ids.has(recordId))throw Error('Duplicate record IDs in collection');ids.add(recordId);
        rows.push(cleanRecord({id:String(record.id||'import-'+rows.length).slice(0,150),parentId:String(record.parentId||'').slice(0,150),kind:String(record.kind||'imported').slice(0,80),type:record.kind==='resource'?String(record.type||'Resource').slice(0,50):undefined,source:String(record.source||'').slice(0,300),structured:record.kind==='json-ld'&&record.structured&&JSON.stringify(record.structured).length<=200000?sanitize(record.structured):undefined,username:String(record.username||'').slice(0,200),displayName:String(record.displayName||'').slice(0,300),profileUrl:safeURL(record.profileUrl)||'',property:String(record.property||'').slice(0,100),datetime:String(record.datetime||'').slice(0,100),category:record.category,value:record.value.slice(0,MAX.text),sourcePageUrl:record.sourcePageUrl,canonicalUrl:safeURL(record.canonicalUrl)||'',capturedAt:String(record.capturedAt||item.capturedAt||'').slice(0,50),sourceDocumentUrl:safeURL(record.sourceDocumentUrl)||record.sourcePageUrl,framePath:Array.isArray(record.framePath)?sanitize(record.framePath.slice(0,3)):[],sourceElement:String(record.sourceElement||'').slice(0,800),permalink:safeURL(record.permalink)||'',availability:String(record.availability||'imported').slice(0,50),href:publicLink(record.href)||'',attribution:{classification:String(record.attribution?.classification||'Imported; unverified').slice(0,200),confidence:['high','medium','low'].includes(record.attribution?.confidence)?record.attribution.confidence:'low',explanation:String(record.attribution?.explanation||'Imported capture; provenance not independently verified.').slice(0,2000),evidence:[],subject:null}}));
      }
      result.push({id:String(item.id||'capture-'+hash(item.sourcePageUrl+item.capturedAt)).slice(0,150),sourcePageUrl:redactURL(item.sourcePageUrl),canonicalUrl:redactURL(safeURL(item.canonicalUrl)||''),capturedAt:String(item.capturedAt||'').slice(0,50),records:rows,omitted:Number(item.omitted)||0});
    }
    return result;
  }
  function capture(resources=[]){
    loadHistory();const snapshot=lastUpdate.records?lastUpdate:scan(true),capturedAt=now();
    if(!safeURL(snapshot.url))throw Error('Capture collections require an HTTP or HTTPS source page.');
    if(snapshot.records?.length&&snapshot.records.every(record=>record.category===C[9]))throw Error('Session/private pages cannot be captured.');
    if(snapshot.stats?.unavailable)throw Error('A live document is required to capture content.');
    const captureId='capture-'+hash(redactURL(snapshot.url)+capturedAt+'|'+captures.length+'|'+(++captureSerial));
    const record={id:captureId,sourcePageUrl:redactURL(snapshot.url),canonicalUrl:redactURL(snapshot.canonicalUrl),capturedAt,records:[...snapshot.records,...resourceRecords(resources)].map(row=>cleanRecord({...row,id:captureId+':'+row.id,parentId:row.parentId?captureId+':'+row.parentId:'',observedAt:row.capturedAt,capturedAt})),omitted:snapshot.stats.omitted||0};
    captures.push(record);persist();return record;
  }
  function combined(selected=captures){
    const result=[],seen=new Map(),aliases=new Map();let duplicates=0;
    for(const capture of selected){const parents=new Map(capture.records.map(record=>[record.id,record]));for(const record of capture.records){
      const parentRecord=parents.get(record.parentId);
      const parentIdentity=parentRecord?(parentRecord.permalink&&parentRecord.permalink!==parentRecord.canonicalUrl&&parentRecord.permalink!==parentRecord.sourcePageUrl?parentRecord.permalink:parentRecord.sourceElement):'';
      const key=record.kind==='resource'?JSON.stringify([record.kind,record.type,record.category,record.value,record.attribution?.classification]):JSON.stringify([record.kind,record.category,record.value,record.permalink||record.canonicalUrl||record.sourcePageUrl,parentIdentity,record.href||'',record.property||'',record.structured||null]);
      if(seen.has(key)){duplicates++;const row=seen.get(key);aliases.set(record.id,row.id);if(row.captures.length<50)row.captures.push({sourcePageUrl:record.sourcePageUrl,capturedAt:record.capturedAt,sourceElement:record.sourceElement});}
      else{const row={...record,captures:[{sourcePageUrl:record.sourcePageUrl,capturedAt:record.capturedAt,sourceElement:record.sourceElement}]};seen.set(key,row);result.push(row);}
    }
    }
    for(const row of result)if(aliases.has(row.parentId))row.parentId=aliases.get(row.parentId);
    return {records:result,duplicates};
  }
  function collection(){loadHistory();return {version:2,limits:{...limits},captures:sanitize(captures)};}
  function importCollection(raw){loadHistory();if(typeof raw!=='string'||raw.length>4000000)throw Error('Collection exceeds 4 MB limit');const data=JSON.parse(raw);if(data.version!==2||!Array.isArray(data.captures))throw Error('Unsupported collection format');const incoming=validateCaptures(data.captures);const ids=new Set(captures.map(capture=>capture.id));for(const item of incoming)if(!ids.has(item.id)){captures.push(item);ids.add(item.id);}persist();return captures.length;}
  const columns=['sourcePageUrl','canonicalUrl','capturedAt','category','value','sourceElement','permalink','attributionClassification','confidence','id','parentId','kind','type','label','availability','sourceDocumentUrl','framePath','href','username','displayName','datetime','property','structured','observations'];
  function exportData(input,format='json',config={}){
    if(!['json','text','markdown','csv','tsv'].includes(format))throw Error('Unsupported export format');
    const selected=new Set(config.categories||C);
    const rows=input.filter(record=>selected.has(record.category)&&(config.includeTechnical||!technical(record))).map(cleanRecord);
    if(format==='json'){const sourcePages=[...new Set(rows.map(row=>row.sourcePageUrl).filter(Boolean))],canonicalPages=[...new Set(rows.map(row=>row.canonicalUrl).filter(Boolean))];return JSON.stringify({app:'Nous',version:'2.0',capturedAt:now(),sourcePageUrl:config.sourcePageUrl?redactURL(config.sourcePageUrl):sourcePages.length===1?sourcePages[0]:rows.length?'':publicPageURL(),canonicalUrl:canonicalPages.length===1?canonicalPages[0]:'',sourcePages,canonicalPages,stats:{...lastStats},entries:rows},null,2);}
    if(format==='csv'||format==='tsv'){
      const separator=format==='csv'?',':'\t',cell=value=>{let text=typeof value==='object'&&value!==null?JSON.stringify(value):String(value??'');if(/^[=+\-@\t\r]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};
      return [columns,...rows.map(row=>columns.map(key=>key==='attributionClassification'?row.attribution?.classification:key==='confidence'?row.attribution?.confidence:key==='observations'?JSON.stringify({observations:row.observations||[],captures:row.captures||[]}):row[key]))].map(row=>row.map(cell).join(separator)).join('\r\n');
    }
    const markdown=format==='markdown',escape=value=>String(value||'').replace(/[\\`*_\[\]<>]/g,'\\$&');
    return rows.map(row=>{
      const fields=[['Record',row.id],['Source',row.sourcePageUrl],['Canonical',row.canonicalUrl],['Captured',row.capturedAt],['Category',row.category],['Element',row.sourceElement],['Permalink',row.permalink],['Attribution',row.attribution?.classification],['Confidence',row.attribution?.confidence],['Parent',row.parentId],['Availability',row.availability],['Username',row.username],['Display name',row.displayName],['Profile',row.profileUrl],['Resource URL',row.href],['Declared time',row.datetime]];
      const value=row.structured?JSON.stringify(row.structured,null,2):row.value;return (markdown?'## '+escape(row.kind)+'\n\n'+escape(value):row.kind.toUpperCase()+'\n'+value)+'\n\n'+fields.filter(([,value])=>value).map(([key,value])=>markdown?'- **'+key+':** '+escape(value):key+': '+value).join('\n');
    }).join('\n\n'+(markdown?'---\n\n':''));
  }
  return {categories:C,technical,scan,records:()=>lastUpdate.records||[],state:()=>lastUpdate,setActive,setLive,resourceRecords,publicPageURL,redactURL,redactText,sanitize,exportData,capture,collection,combined,importCollection,
    history:()=>{loadHistory();return {captures,limits:{...limits},revision:historyRevision,error:storageError};},setLimits:value=>{loadHistory();limits=validLimits(value);persist();return limits;},clearHistory:()=>{loadHistory();captures=[];persist();},destroy:()=>{destroyed=true;active=false;disconnect();entries.clear();lastUpdate={};context=null;captures=[];nodeIds=new WeakMap();siblingCache=new WeakMap();styleCache=new WeakMap();privateCache=new WeakMap();permalinkCache=new WeakMap();options.onUpdate=null;options.host=null;options.getContext=()=>null;}};
}
