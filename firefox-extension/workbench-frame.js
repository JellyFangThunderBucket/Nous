/* Local typography; fonts are loaded only while Pixel is selected. */
function createNousPixelTheme(win,dock){
  const doc=win.document,life=new win.AbortController();let face=null,loaded=null,dead=false;
  function refresh(){
    dock.dataset.pageHidden=String(doc.hidden);
    if(dead||dock.dataset.theme!=='pixel'){if(face)doc.fonts?.delete(face);return;}
    if(!win.FontFace||!doc.fonts)return;
    if(!face){const source=win.getComputedStyle(dock).getPropertyValue('--pixel-font-source').trim();if(source.length>20000||!/^url\([\"']?data:font\/woff2;base64,[A-Za-z0-9+/=]+[\"']?\)$/.test(source))return;
      try{face=new win.FontFace('NousPixel',source,{weight:'600',display:'swap'});loaded=face.load();loaded.catch(()=>{});}catch{face=null;loaded=null;return;}
    }
    loaded.then(()=>{if(!dead&&dock.isConnected&&dock.dataset.theme==='pixel')doc.fonts.add(face);}).catch(()=>{});
  }
  doc.addEventListener('visibilitychange',refresh,{signal:life.signal});
  return {refresh,destroy(){dead=true;life.abort();if(face)doc.fonts?.delete(face);face=null;loaded=null;}};
}

/* One native control, kept in its original DOM location and event path. */
function nousFocusEditorDefault(win){
  const nav=win.navigator||{},mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
  return mobile||!!win.matchMedia?.('(pointer: coarse)').matches;
}
function createNousFocusEditor(options){
  const win=options.window,doc=win.document,root=options.root,dock=options.dock,life=new win.AbortController();
  let session=null,frame=0,blurTimer=0,dismissTimer=0,rotationTimer=0,rotationUntil=0,remote=null,destroyed=false,sequence=0,completionPointer=null,completionClick=null;
  const viewport=win.visualViewport,orientation=()=>win.screen?.orientation?.type?.startsWith('landscape')||typeof win.orientation==='number'&&Math.abs(win.orientation)===90?'landscape':'portrait',idle=new Map();
  const chrome=doc.createElement('section'),heading=doc.createElement('header'),label=doc.createElement('strong');
  chrome.className='nous-focus-editor';chrome.hidden=true;chrome.setAttribute('role','dialog');chrome.setAttribute('aria-modal','true');
  label.id='nous-focus-label';chrome.setAttribute('aria-labelledby',label.id);
  const cancel=doc.createElement('button'),done=doc.createElement('button');
  for(const [button,text]of [[cancel,'Cancel'],[done,'Done']]){button.type='button';button.textContent=text;button.className='actionpill';}
  cancel.setAttribute('aria-label','Cancel editing');done.setAttribute('aria-label','Done editing');heading.append(label,cancel,done);chrome.append(heading);dock.append(chrome);
  const on=(node,type,fn,extra={})=>node?.addEventListener(type,fn,{...extra,signal:life.signal});
  const activeElement=()=>{let node=root.activeElement||doc.activeElement;while(node?.shadowRoot?.activeElement)node=node.shadowRoot.activeElement;return node;};
  const value=node=>'value'in node?node.value:node.textContent;
  const selection=node=>{try{return {start:node.selectionStart,end:node.selectionEnd,direction:node.selectionDirection};}catch{return {};}};
  const select=(node,range)=>{try{if(range.start!==null&&range.start!==undefined)node.setSelectionRange(range.start,range.end,range.direction||'none');}catch{}};
  const restoreAttr=(node,name,old)=>old===null?node.removeAttribute(name):node.setAttribute(name,old);
  function metrics(){
    const v=viewport,w=Math.max(1,v?.width||win.innerWidth),h=Math.max(1,v?.height||win.innerHeight),scale=v?.scale||1;
    const key=orientation(),saved=idle.get(key),baseline=saved&&Math.abs(saved.scale-scale)<.01?saved.height:Math.max(h,win.innerHeight/scale,doc.documentElement.clientHeight/scale);
    return {width:w,height:h,top:v?.offsetTop||0,left:v?.offsetLeft||0,scale,baseline,orientation:key};
  }
  function eligible(node){
    if(!node?.matches||!dock.contains(node)||chrome.contains(node)||node.disabled||node.readOnly||node.closest('[inert]'))return false;
    if(node.matches('textarea'))return true;
    if(node.matches('input'))return ['text','search','url','tel','email','password','number'].includes(node.type);
    return node.matches('[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]');
  }
  function target(event){return (event.composedPath?.()||[event.target]).find(eligible);}
  function describe(node){
    const aria=node.getAttribute('aria-label'),ids=node.getAttribute('aria-labelledby')?.split(/\s+/),byId=ids?.map(id=>root.getElementById?.(id)?.textContent||'').join(' ').trim();
    const labels=Array.from(node.labels||[]).map(item=>Array.from(item.childNodes).filter(child=>child!==node).map(child=>child.textContent||'').join(' ')).join(' ').trim();
    return (aria||byId||labels||node.getAttribute('placeholder')||node.getAttribute('title')||node.name||'Edit text').replace(/\s+/g,' ').trim().slice(0,160);
  }
  function saveStyle(node,property,next){const old=node.style.getPropertyValue(property),priority=node.style.getPropertyPriority(property);node.style.setProperty(property,next,'important');return()=>{if(node.style.getPropertyValue(property)!==next||node.style.getPropertyPriority(property)!=='important')return;old?node.style.setProperty(property,old,priority):node.style.removeProperty(property);};}
  function lockPage(){
    const x=win.scrollX,y=win.scrollY,undo=[],nodes=[doc.documentElement,doc.body].filter(Boolean),empty=nodes.filter(node=>!node.hasAttribute('style'));
    for(const node of nodes)for(const [key,next]of [['overflow','hidden'],['overscroll-behavior','none']])undo.push(saveStyle(node,key,next));
    return {x,y,restore(){for(const fn of undo.reverse())fn();for(const node of empty)if(!node.style.length)node.removeAttribute('style');if(win.scrollX!==x||win.scrollY!==y)win.scrollTo(x,y);}};
  }
  function schedule(){if(!frame&&!destroyed)frame=win.requestAnimationFrame(paint);}
  function settleRotation(){rotationUntil=Date.now()+700;idle.delete(orientation());if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}if(session){session.keyboardSeen=false;session.keyboardMin=undefined;}if(rotationTimer)win.clearTimeout(rotationTimer);rotationTimer=win.setTimeout(()=>{rotationTimer=0;schedule();},720);schedule();}
  function observeKeyboard(m){
    if(!session||session.external||Math.abs(m.scale-session.scale)>.05||Date.now()<rotationUntil)return;
    const gap=Math.max(64,m.baseline*.18),reduced=m.height<m.baseline-gap;
    if(reduced){session.keyboardSeen=true;session.keyboardMin=Math.min(session.keyboardMin??Infinity,m.height);if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}}
    else if(session.keyboardSeen&&m.height-session.keyboardMin>=gap&&!dismissTimer){
      const current=session;dismissTimer=win.setTimeout(()=>{dismissTimer=0;if(session===current&&session.keyboardSeen&&!session.composing&&Date.now()>=rotationUntil)finish(true);},100);
    }
  }
  function paint(){
    frame=0;const m=metrics();if(!session){if(Date.now()>=rotationUntil){const previous=idle.get(m.orientation);idle.set(m.orientation,{height:previous&&Math.abs(previous.scale-m.scale)<.01?Math.max(previous.height,m.height):m.height,scale:m.scale});}return;}
    if(!session.node.isConnected){session.composing=false;finish(true);return;}
    options.geometry?.(m,session.external);
    if(options.host){const host=options.host;for(const [key,next]of Object.entries({top:m.top,left:m.left,width:m.width,height:m.height}))host.style.setProperty(key,next+'px','important');}
    chrome.classList.toggle('nous-focus-tight',m.height<160);
    dock.classList.toggle('nous-focus-tight',m.height<160);
    const header=session.external?0:heading.getBoundingClientRect().height,style=dock.style,padding=win.getComputedStyle(chrome),gap=m.height<160?4:12;
    const fieldTop=(parseFloat(padding.paddingTop)||0)+header+gap,room=Math.max(1,m.height-fieldTop-(parseFloat(padding.paddingBottom)||0));
    for(const [key,next]of Object.entries({left:m.left,top:m.top,width:m.width,height:m.height,header,fieldTop,room}))style.setProperty('--nous-focus-'+key,next+'px');
    if(!session.external&&(!options.externalViewport||remote))observeKeyboard(remote||m);
  }
  function activate(node,external=false){
    if(destroyed||session?.node===node||!external&&(!options.enabled()||!eligible(node)))return;
    if(session)finish(true,{keepFocus:true});
    const m=metrics(),computed=win.getComputedStyle(node),font=computed.fontFamily,size=Math.max(16,parseFloat(computed.fontSize)||16),paths=[];for(let parent=node.parentElement;parent&&parent!==dock;parent=parent.parentElement){paths.push([parent,parent.getAttribute('data-nous-focus-path')]);parent.setAttribute('data-nous-focus-path','');}
    const scroll=Array.from(dock.querySelectorAll('*')).filter(el=>el.scrollTop||el.scrollLeft).map(el=>[el,el.scrollTop,el.scrollLeft]);
    const fieldAttr=node.getAttribute('data-nous-focus-field'),frameAttr=node.getAttribute('data-nous-focus-frame'),id=node.getAttribute('id');
    session={node,external,original:value(node),range:selection(node),paths,scroll,fieldAttr,frameAttr,id,lock:lockPage(),scale:m.scale,keyboardSeen:false,composing:false};
    dock.classList.add('nous-focus-active');node.setAttribute(external?'data-nous-focus-frame':'data-nous-focus-field','');
    if(!external){
      if(!node.id)node.id='nous-focus-control-'+(++sequence);chrome.setAttribute('aria-owns',node.id);label.textContent=describe(node);chrome.hidden=false;
      const technical=/mono/i.test(font)||/regex|flags|capture group|selector|xpath|json|html|css|javascript|attribute|pattern|source material|pasted|url/i.test(label.textContent);
      dock.style.setProperty('--nous-focus-font',technical?'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace':font);
      dock.style.setProperty('--nous-focus-size',size+'px');
      dock.classList.toggle('nous-focus-multiline',node.matches('textarea,[contenteditable]'));
    }
    observer.observe(dock,{childList:true,subtree:true});options.change?.(true,external);paint();
  }
  function finish(commit=true,{keepFocus=false}={}){
    const current=session;if(!current)return;const node=current.node;
    if(current.composing&&!keepFocus){current.completion=commit;node.blur();return;}
    if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}
    const finalRange=commit?selection(node):current.range;
    if(!commit&&!current.external&&node.isConnected&&value(node)!==current.original){
      if('value'in node)node.value=current.original;else node.textContent=current.original;
      node.dispatchEvent(new win.Event('input',{bubbles:true,composed:true}));
    }
    if(!keepFocus&&!current.external&&activeElement()===node)node.blur();
    session=null;observer.disconnect();remote=null;chrome.hidden=true;chrome.removeAttribute('aria-owns');dock.classList.remove('nous-focus-active','nous-focus-multiline','nous-focus-tight');
    restoreAttr(node,'data-nous-focus-field',current.fieldAttr);restoreAttr(node,'data-nous-focus-frame',current.frameAttr);restoreAttr(node,'id',current.id);
    for(const [parent,old]of current.paths)restoreAttr(parent,'data-nous-focus-path',old);
    for(const [el,top,left]of current.scroll)if(el.isConnected){el.scrollTop=top;el.scrollLeft=left;}
    if(!current.external&&node.isConnected)select(node,finalRange);current.lock.restore();options.change?.(false,current.external);schedule();
  }
  function prevent(event){if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();}
  function buttonFor(event){return (event.composedPath?.()||[event.target]).find(node=>node===cancel||node===done);}
  on(root,'pointerdown',event=>{const node=target(event);if(node&&!session&&options.enabled()&&event.button===0){activate(node);node.focus({preventScroll:true});if(session?.node===node)select(node,session.range);if(event.cancelable)event.preventDefault();}},{capture:true});
  if(!win.PointerEvent)on(root,'touchstart',event=>{const node=target(event);if(node&&!session&&options.enabled()){activate(node);node.focus({preventScroll:true});if(session?.node===node)select(node,session.range);}},{capture:true,passive:true});
  on(root,'focusin',event=>{const node=target(event);if(node&&options.enabled())activate(node);},{capture:true});
  on(root,'focusout',()=>{if(blurTimer)win.clearTimeout(blurTimer);const current=session;blurTimer=win.setTimeout(()=>{blurTimer=0;if(session===current&&current&&!current.external&&!chrome.contains(activeElement())&&activeElement()!==current.node)finish(true);},0);},{capture:true});
  on(root,'compositionstart',()=>{if(session)session.composing=true;},{capture:true});
  on(root,'compositionend',()=>{if(!session)return;session.composing=false;if(session.completion!==undefined)finish(session.completion);else schedule();},{capture:true});
  on(root,'keydown',event=>{completionClick=null;if(!session||session.external)return;if(event.isComposing||session.composing){if(event.key==='Enter'||event.key==='Escape')event.stopImmediatePropagation();return;}if(event.key==='Escape'){prevent(event);finish(false);}else if(event.key==='Enter'&&(event.composedPath?.()||[event.target]).includes(session.node)&&!session.node.matches('textarea,[contenteditable]')){prevent(event);finish(true);}},{capture:true});
  /* Capture completion controls before Notes' outside-click handler or page scrolling. */
  on(win,'pointerdown',event=>{if(event.isPrimary!==false)completionClick=null;const button=session&&buttonFor(event);if(button){if(event.isPrimary!==false&&event.button===0)completionPointer={id:event.pointerId,button,session};prevent(event);}},{capture:true});
  /* WebKit can omit the compatibility click after a prevented touch press. */
  on(win,'pointerup',event=>{const pending=completionPointer;if(!pending||pending.id!==event.pointerId||event.button!==0)return;completionPointer=null;completionClick={...pending,x:event.clientX,y:event.clientY,until:Date.now()+500};prevent(event);if(session!==pending.session)return;const r=pending.button.getBoundingClientRect();if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)finish(pending.button===done);},{capture:true});
  on(win,'pointercancel',event=>{if(completionPointer?.id===event.pointerId)completionPointer=null;},{capture:true});
  on(win,'touchstart',event=>{if(session&&buttonFor(event))prevent(event);},{capture:true,passive:false});
  if(!win.PointerEvent){on(win,'mousedown',event=>{if(session&&buttonFor(event))prevent(event);},{capture:true});on(win,'touchend',event=>{const button=session&&buttonFor(event);if(button){prevent(event);finish(button===done);}},{capture:true,passive:false});}
  on(win,'click',event=>{const previous=completionClick;completionClick=null;if(previous&&Date.now()<=previous.until){const owned=(event.composedPath?.()||[]).includes(previous.button)&&(!session||session===previous.session||event.detail>0),near=Math.abs(event.clientX-previous.x)<12&&Math.abs(event.clientY-previous.y)<12;if(owned||near){prevent(event);return;}}if(!session)return;const button=buttonFor(event);if(button){prevent(event);finish(button===done);}},{capture:true});
  on(win,'touchmove',event=>{if(!session)return;const path=event.composedPath?.()||[];if(!path.includes(session.node))event.preventDefault();},{capture:true,passive:false});
  on(win,'wheel',event=>{if(session&&!(event.composedPath?.()||[]).includes(session.node))event.preventDefault();},{capture:true,passive:false});
  on(win,'scroll',()=>{if(!session)return;if(win.scrollX!==session.lock.x||win.scrollY!==session.lock.y)win.scrollTo(session.lock.x,session.lock.y);schedule();},{passive:true});
  on(viewport,'scroll',()=>{if(session)schedule();},{passive:true});on(viewport,'resize',schedule,{passive:true});on(win,'resize',schedule,{passive:true});
  on(win,'orientationchange',()=>{remote=null;settleRotation();},{passive:true});
  on(win,'pagehide',()=>{if(session){session.composing=false;finish(true);}});
  const observer=new win.MutationObserver(()=>{if(session&&!session.node.isConnected){session.composing=false;finish(true);}});
  idle.set(orientation(),{height:metrics().height,scale:metrics().scale});
  return {active:()=>!!session,field:()=>session?.node||null,external:()=>!!session?.external,geometry:metrics,openFrame:node=>activate(node,true),finish,layout:schedule,remoteViewport(value){remote=value||null;if(session&&remote){if(remote.orientation!==session.remoteOrientation){if(session.remoteOrientation)settleRotation();else if(options.externalViewport)session.scale=remote.scale;session.remoteOrientation=remote.orientation;session.keyboardSeen=false;if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}}observeKeyboard(remote);}},refresh(){if(session&&!options.enabled())finish(true);},destroy(){if(destroyed)return;if(session){session.composing=false;finish(true);}destroyed=true;completionPointer=null;completionClick=null;life.abort();observer.disconnect();if(frame)win.cancelAnimationFrame(frame);if(blurTimer)win.clearTimeout(blurTimer);if(dismissTimer)win.clearTimeout(dismissTimer);if(rotationTimer)win.clearTimeout(rotationTimer);chrome.remove();}};
}

function nousRedditAdapter(){
  const parent=el=>el.parentElement||el.getRootNode?.().host;
  const container=el=>{for(let node=parent(el);node;node=parent(node))if(node.matches?.('shreddit-post,shreddit-comment,.thing.link,.thing.comment,[data-testid="post-container"],[data-testid="comment"]'))return node;return null;};
  function address(value,doc){try{const url=new URL(value,doc.baseURI);return /(^|\.)reddit\.com$/i.test(url.hostname)&&/^\/(?:r\/[^/]+\/)?comments\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)?url.href:'';}catch{return '';}}
  const postId=value=>{try{return new URL(value).pathname.match(/\/comments\/([a-z0-9]+)/i)?.[1]||'';}catch{return '';}};
  return {
    name:'Reddit',
    matches:doc=>{try{return /(^|\.)reddit\.com$/i.test(new URL(doc.URL||doc.baseURI).hostname);}catch{return false;}},
    firstParty:host=>/(^|\.)(?:reddit\.com|redd\.it|redditstatic\.com|redditmedia\.com)$/i.test(host),
    restrictedDocument:doc=>/^\/(?:user|u)\/[^/]+\/(?:saved|hidden|upvoted|downvoted|history|settings)(?:\/|$)/i.test(new URL(doc.URL).pathname)||!!doc.querySelector('[data-community-type="private"],shreddit-subreddit-header[subreddit-type="private"]'),
    canonical(doc,declared){
      const current=address(doc.URL,doc);if(!current)return null;
      const valid=address(declared,doc);if(valid&&postId(valid)===postId(current))return {url:valid,declared,postIdentity:postId(current),confidence:'medium',explanation:'Declared Reddit canonical matches this rendered post; ownership and public availability are unverified.'};
      const og=address(doc.querySelector('meta[property="og:url"]')?.getAttribute('content'),doc);
      return {url:og&&postId(og)===postId(current)?og:current,declared,postIdentity:postId(current),confidence:og?'medium':'low',explanation:'Rejected an absent, homepage or different-post canonical. Used matching Open Graph/current document evidence without a request.'};
    },
    identity:el=>el.getAttribute('thingid')||el.getAttribute('data-fullname')||(/^t[13]_[\w]+$/.test(el.id)?el.id:''),
    parentIdentity:el=>el.getAttribute('parentid')||el.getAttribute('data-parent-id')||'',
    permalink(el,kind){
      if(!['post','comment'].includes(kind))return '';
      const doc=el.ownerDocument;
      for(const name of ['permalink','data-permalink','data-url']){const value=el.getAttribute(name);if(value){const url=address(value,doc);if(url)return url;}}
      for(const link of el.querySelectorAll('a[slot="created-timestamp"],a[slot="permalink"],a.bylink,a[data-testid="comment_timestamp"],a[rel~="bookmark"]')){
        if(container(link)!==el)continue;const url=address(link.getAttribute('href'),doc);if(url)return url;
      }
      const identity=this.identity(el),current=address(doc.URL,doc);
      if(kind==='comment'&&/^t1_[a-z0-9]+$/i.test(identity)&&current){
        const url=new URL(current),match=url.pathname.match(/^(.*\/comments\/[a-z0-9]+\/[^/]*\/)/i);
        if(match){url.pathname=match[1]+identity.slice(3)+'/';url.search='';url.hash='';return url.href;}
      }
      return '';
    },
    identify(el){
      if(el.matches('shreddit-comment,.thing.comment,[data-testid="comment"]'))return {kind:'comment',category:'User-generated content'};
      if(el.matches('shreddit-post,.thing.link,[data-testid="post-container"]'))return {kind:'post',category:'User-generated content'};
      return null;
    },
    field(el){
      if(el.closest('nav,[role="navigation"],button,[role="button"],.avatar,.profile-avatar,[slot*="avatar"]'))return null;
      const owner=container(el);
      if(owner&&el.matches('a.author,a[slot="authorName"],a[slot="commentAuthorLink"],a[data-testid="comment_author_link"],.tagline a[href*="/user/"]'))return 'author';
      if(owner&&el.matches('a[href*="/r/"]')&&!/\/comments\//.test(el.getAttribute('href')||''))return 'community';
      if(owner&&el.matches('.score,[slot="score"],[data-testid="score"],faceplate-number'))return 'score';
      if(owner&&el.matches('[slot="title"],.title,[data-testid="post-title"]'))return 'post-title';
      if(owner&&el.matches('[slot="comment"],[slot="text-body"],.usertext-body,[data-testid="comment-body"],[data-testid="post-content"]'))return 'body';
      if(el.matches('[data-testid="profile-description"],[slot="profile-description"]'))return 'profile-description';
      return null;
    }
  };
}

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
      return JSON.stringify({app:'Nous',version:'2.6.6',schema:'nous-records-v2.1',capturedAt:now(),sourcePageUrl:config.sourcePageUrl?redactURL(config.sourcePageUrl):sourcePages.length===1?sourcePages[0]:rows.length?'':publicPageURL(),canonicalUrl:canonicalPages.length===1?canonicalPages[0]:'',sourcePages,canonicalPages,stats:sanitize(stats),references,entries:rows.map(leanRecord)});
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

function nousWorkbenchDefinitions(){
  const limits=Object.freeze({input:524288,value:20000,results:1000,resultChars:524288,nodes:5000,jsonNodes:50000,pattern:2048,stages:12,timeout:2500,configBytes:524288,rules:100,pipelines:50,documents:24});
  const methods=['regex','css','jsonpath','xpath'],sources=['visible','html','selection','links','resources','content','json','metadata','collections','pasted','file'];
  const operations=['trim','lowercase','uppercase','urlDecode','base64Decode','replace','prefix','suffix','domain','dedupe','sort','group','urlNormalize','save','export','fieldFilter','jsonField'];
  const presets=[];
  function add(id,name,method,pattern,source='pasted',extra={}){presets.push({id:'builtin.'+id,name,category:'Patterns',method,pattern,source,flags:method==='regex'?'g':'',output:'text',attribute:'',group:'',stages:[],...extra});}
  add('urls','HTTP / HTTPS URLs','regex','https?:\\/\\/[^\\s<>"\\x60]+','pasted',{category:'URLs',flags:'gi'});
  add('github','GitHub URLs (web and API)','regex','https?:\\/\\/(?:api\\.)?github\\.com(?:\\/[^\\s<>"\\x60]*)?','pasted',{category:'URLs',flags:'gi'});
  add('github-repos','GitHub repository URLs','regex','https?:\\/\\/github\\.com\\/[^\\s/?#]+\\/[^\\s/?#]+','pasted',{category:'URLs',flags:'gi'});
  add('domains','Domain names from HTTP URLs','regex','https?:\\/\\/([^\\s/:?#]+)','pasted',{category:'URLs',flags:'gi',group:'1'});
  add('email','Email addresses','regex','[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,63}','pasted',{category:'Identifiers',flags:'gi'});
  add('ipv4','IPv4 candidates','regex','\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b','pasted',{category:'Identifiers'});
  add('uuid','UUIDs','regex','\\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\b','pasted',{category:'Identifiers',flags:'gi'});
  add('iso','ISO timestamps','regex','\\b\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:?\\d{2})\\b','pasted',{category:'Identifiers'});
  add('numbers','Numeric values','regex','\\b\\d+(?:\\.\\d+)?\\b','pasted',{category:'Identifiers'});
  add('jsonld','JSON-LD blocks','css','script[type="application/ld+json"]','html',{category:'Metadata',output:'json'});
  add('opengraph','Open Graph metadata','css','meta[property^="og:"]','html',{category:'Metadata',output:'attribute',attribute:'content'});
  add('canonical','Canonical URLs','css','link[rel~="canonical"]','html',{category:'Metadata',output:'link'});
  add('images','Image URLs','css','img[src],img[data-src],source[srcset]','html',{category:'Media',output:'image'});
  add('video','Video URLs (scanner)','jsonpath','$[*]','resources',{category:'Media',stages:[{op:'fieldFilter',value:'type',to:'Video'},{op:'jsonField',value:'value'}]});
  add('hls','HLS manifest URLs','regex','https?:\\/\\/[^\\s<>"\\x60]*\\.m3u8(?:[?#][^\\s<>"\\x60]*)?','resources',{category:'Media',flags:'gi'});
  add('fonts','Font file URLs (scanner)','jsonpath','$[*]','resources',{category:'Media',stages:[{op:'fieldFilter',value:'font',to:'true'},{op:'jsonField',value:'value'}]});
  add('markdown','Markdown links','regex','\\[(?<label>[^\\]\\n]+)\\]\\((?<url>https?:\\/\\/[^\\s)]+)\\)','pasted',{category:'Markup'});
  add('headings','HTML headings','css','h1,h2,h3,h4,h5,h6','html',{category:'Markup'});
  add('scripts','Script sources','css','script[src]','html',{category:'Markup',output:'attribute',attribute:'src'});
  add('stylesheets','Stylesheet references','css','link[rel~="stylesheet"]','html',{category:'Markup',output:'link'});
  add('data','HTML data attributes','css','*','html',{category:'Markup',output:'data'});
  add('json-values','JSON values and original paths','jsonpath','$.*','json',{category:'Structured'});
  add('xpath-headings','XPath headings','xpath','//h1 | //h2 | //h3','html',{category:'Markup'});
  const own=(value)=>value&&typeof value==='object'&&!Array.isArray(value);
  function bounded(value,name,max,empty=true){if(typeof value!=='string'||value.length>max||!empty&&!value.trim())throw Error(name+' must be '+(empty?'a string':'nonempty')+' of at most '+max+' characters.');return value;}
  function keys(value,allowed,name){if(!own(value))throw Error(name+' must be an object.');for(const key of Object.keys(value))if(!allowed.includes(key))throw Error('Unsupported '+name+' field: '+key);}
  function stage(value){
    keys(value,['op','value','to','flags','regex','group','descending','subdomains'],'stage');
    if(!operations.includes(value.op))throw Error('Unsupported pipeline operation: '+value.op);
    const out={op:value.op};
    for(const key of ['value','to','flags','group'])if(value[key]!==undefined)out[key]=bounded(key==='group'&&typeof value[key]==='number'&&Number.isFinite(value[key])?String(value[key]):value[key],'Stage '+key,key==='flags'?10:4096);
    for(const key of ['regex','descending','subdomains'])if(value[key]!==undefined){if(typeof value[key]!=='boolean')throw Error('Stage '+key+' must be boolean.');out[key]=value[key];}
    if(['prefix','suffix','domain'].includes(out.op)&&!out.value?.trim())throw Error(out.op+' needs a filter value.');
    if(out.op==='replace'&&!out.value)throw Error('Find/replace needs nonempty search text.');
    if(out.op==='export'&&!['json','text','markdown','csv','tsv','html'].includes(out.value))throw Error('Choose a supported export format.');
    if(out.flags!==undefined&&(/[^dgimsuvy]/.test(out.flags)||new Set(out.flags).size!==out.flags.length))throw Error('Stage flags must be unique supported regex flag letters.');
    return out;
  }
  function stages(value){if(!Array.isArray(value)||value.length>limits.stages)throw Error('A pipeline supports at most '+limits.stages+' stages.');return value.map(stage);}
  function rule(value){
    keys(value,['id','name','category','method','source','pattern','flags','output','attribute','group','stages','description'],'rule');
    if(!methods.includes(value.method))throw Error('Unsupported extraction method.');
    if(!sources.includes(value.source))throw Error('Unsupported source type.');
    const out={id:bounded(value.id,'Rule ID',100,false),name:bounded(value.name,'Rule name',120,false),category:bounded(value.category===undefined?'Personal':value.category,'Category',80,false),method:value.method,source:value.source,pattern:bounded(value.pattern,'Pattern',value.method==='regex'?limits.pattern:1024,false),flags:bounded(value.flags===undefined?'':value.flags,'Flags',10),output:value.output===undefined?'text':value.output,attribute:bounded(value.attribute===undefined?'':value.attribute,'Attribute',120),group:bounded(value.group===undefined?'':typeof value.group==='number'&&Number.isFinite(value.group)?String(value.group):value.group,'Group',80),stages:stages(value.stages===undefined?[]:value.stages)};
    if(!['text','innerHTML','outerHTML','attribute','link','image','data','json'].includes(out.output))throw Error('Unsupported DOM output.');
    if(out.output==='attribute'&&!/^[a-z_:][\w:.-]*$/i.test(out.attribute))throw Error('Enter a valid attribute name.');
    if(/[^dgimsuvy]/.test(out.flags)||new Set(out.flags).size!==out.flags.length)throw Error('Flags must be unique supported JavaScript regex flag letters.');
    if(value.description!==undefined)out.description=bounded(value.description,'Description',500);
    return out;
  }
  function pipeline(value){keys(value,['id','name','category','stages'],'pipeline');return {id:bounded(value.id,'Pipeline ID',100,false),name:bounded(value.name,'Pipeline name',120,false),category:bounded(value.category===undefined?'Personal':value.category,'Category',80,false),stages:stages(value.stages===undefined?[]:value.stages)};}
  function configuration(input){
    const text=typeof input==='string'?input:JSON.stringify(input);if(text.length>limits.configBytes)throw Error('Configuration exceeds 512 KiB.');
    let value;try{value=JSON.parse(text);}catch{throw Error('Configuration is not valid JSON.');}
    keys(value,['schema','version','rules','pipelines'],'configuration');
    if(value.schema!=='nous-extraction-config'||value.version!==1)throw Error('Unsupported extraction configuration schema/version.');
    if(!Array.isArray(value.rules)||value.rules.length>limits.rules||!Array.isArray(value.pipelines)||value.pipelines.length>limits.pipelines)throw Error('Configuration library limits exceeded.');
    const out={schema:value.schema,version:1,rules:value.rules.map(rule),pipelines:value.pipelines.map(pipeline)},ids=new Set();
    for(const item of [...out.rules,...out.pipelines]){if(!/^user[.-][\w.-]+$/.test(item.id)||ids.has(item.id))throw Error('Imported IDs must be distinct user.* IDs; built-ins cannot be overwritten.');ids.add(item.id);}
    return out;
  }
  const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
  return {limits,methods,sources,operations,presets:freeze(presets.map(rule)),rule,stage,stages,pipeline,configuration};
}

/*! JSONPath-Plus 11.3.0, MIT, 576a21df; path-only Nous adapter.
MIT License

Copyright (c) 2011-2019 Stefan Goessner, Subbu Allamaraju, Mike Brevoort,
Robert Krahn, Brett Zamir, Richard Schneider

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function nousWorkbenchJsonPath(){const hasOwn=(value,key)=>Object.prototype.hasOwnProperty.call(value,key);const toStringTag=value=>Object.prototype.toString.call(value).slice(8,-1);const getSafeProperty=(obj,prop)=>hasOwn(obj,prop)?obj[prop]:undefined;const scriptCache=new Map();const pathCache=new Map();function push(arr,item){arr=arr.slice();arr.push(item);return arr;}
function unshift(item,arr){arr=arr.slice();arr.unshift(item);return arr;}
function JSONPath(opts,expr,obj,callback,otherTypeCallback){try{if(opts&&typeof opts==='object'){return new JSONPathClass(opts);}
return new JSONPathClass(opts,expr,(obj),(callback),(otherTypeCallback));}catch(e){if(new.target){throw e;}
if(e&&typeof e==='object'&&'value'in e){return(e).value;}
throw e;}}
class JSONPathClass{constructor(opts,expr,obj,callback,otherTypeCallback){if(typeof opts==='string'){otherTypeCallback=(callback);callback=(obj);obj=expr;expr=opts;opts=null;}
const optObj=opts&&typeof opts==='object';opts||=({});this.currResultType=undefined;this.currEval=undefined;this.currOtherTypeCallback=undefined;this.currCustomTypes=undefined;this.currSandbox=undefined;this._hasParentSelector=false;this.json=opts.json||obj;this.path=opts.path||expr;this.resultType=opts.resultType||'value';this.flatten=hasOwn(opts,'flatten')&&opts.flatten;this.wrap=!hasOwn(opts,'wrap')||opts.wrap;this.sandbox=opts.sandbox||{};this.eval=false;this.ignoreEvalErrors=(typeof opts.ignoreEvalErrors!=='undefined')&&opts.ignoreEvalErrors;this.parent=hasOwn(opts,'parent')?opts.parent:null;this.parentProperty=hasOwn(opts,'parentProperty')?opts.parentProperty:null;this.callback=opts.callback||(callback)||null;this.otherTypeCallback=opts.otherTypeCallback||otherTypeCallback||function(){throw new TypeError('You must supply an otherTypeCallback callback option '+'with the @other() operator.');};this.customTypes=opts.customTypes||{};if(opts.autostart===false){return;}
const args=({path:(optObj?opts.path:expr)});if(!optObj&&obj!==undefined){args.json=obj;}else if('json'in opts){args.json=opts.json;}
const ret=this.evaluate(args);if(!ret||typeof ret!=='object'){const err=(new Error('JSONPath should not be called with "new" (it '+'prevents return of (unwrapped) scalar values)'));err.value=ret;throw err;}
return ret;}
evaluate(expr,json,callback,otherTypeCallback){let currParent=this.parent,currParentProperty=this.parentProperty;let{flatten,wrap}=this;this.currResultType=this.resultType;this.currEval=this.eval;this.currSandbox=this.sandbox;callback||=this.callback;this.currOtherTypeCallback=otherTypeCallback||this.otherTypeCallback;this.currCustomTypes=this.customTypes;if(expr&&typeof expr==='object'&&!Array.isArray(expr)){const exprObj=expr;if(!exprObj.path&&exprObj.path!==''){throw new TypeError('You must supply a "path" property when providing an '+'object argument to JSONPath.evaluate().');}
if(!(hasOwn(exprObj,'json'))){throw new TypeError('You must supply a "json" property when providing an '+'object argument to JSONPath.evaluate().');}
({json}=exprObj);flatten=hasOwn(exprObj,'flatten')?exprObj.flatten:flatten;this.currResultType=hasOwn(exprObj,'resultType')?exprObj.resultType:this.currResultType;this.currSandbox=hasOwn(exprObj,'sandbox')?exprObj.sandbox:this.currSandbox;wrap=hasOwn(exprObj,'wrap')?exprObj.wrap:wrap;this.currEval=hasOwn(exprObj,'eval')?exprObj.eval:this.currEval;callback=hasOwn(exprObj,'callback')?exprObj.callback:callback;this.currOtherTypeCallback=hasOwn(exprObj,'otherTypeCallback')?exprObj.otherTypeCallback:this.currOtherTypeCallback;this.currCustomTypes=hasOwn(exprObj,'customTypes')?exprObj.customTypes:this.currCustomTypes;currParent=hasOwn(exprObj,'parent')?exprObj.parent:currParent;currParentProperty=hasOwn(exprObj,'parentProperty')?exprObj.parentProperty:currParentProperty;expr=exprObj.path;}else{json||=this.json;expr||=this.path;}
currParent||=null;currParentProperty||=null;if(Array.isArray(expr)){expr=JSONPath.toPathString(expr);}
if(!json||(!expr&&expr!=='')){return undefined;}
const exprList=JSONPath.toPathArray((expr));if(exprList[0]==='$'&&exprList.length>1){exprList.shift();}
this._hasParentSelector=false;const traceResult=this._trace(exprList,json,['$'],currParent,currParentProperty,callback??undefined,undefined);const result=(Array.isArray(traceResult)?traceResult:[traceResult]).filter((ea)=>{return ea&&!ea.isParentSelector;});if(!result.length){return wrap?[]:undefined;}
if(!wrap&&result.length===1&&!result[0].hasArrExpr){const preferredOutput=this._getPreferredOutput(result[0]);return preferredOutput;}
const reduced=result.reduce((rslt,ea)=>{const valOrPath=this._getPreferredOutput(ea);if(flatten&&Array.isArray(valOrPath)){rslt=rslt.concat(valOrPath);}else{rslt.push(valOrPath);}
return rslt;},([]));return reduced;}
_getPreferredOutput(ea){const resultType=this.currResultType;switch(resultType){case'all':{const path=Array.isArray(ea.path)?ea.path:JSONPath.toPathArray(ea.path);ea.pointer=JSONPath.toPointer((path));ea.path=typeof ea.path==='string'?ea.path:JSONPath.toPathString((ea.path));return ea;}case'value':case'parent':case'parentProperty':return(ea[resultType]);case'path':if(typeof ea.path==='string'){return ea.path;}
return JSONPath.toPathString((ea.path));case'pointer':{const pathArray=Array.isArray(ea.path)?ea.path:JSONPath.toPathArray(ea.path);return JSONPath.toPointer((pathArray));}
default:throw new TypeError('Unknown result type');}}
_handleCallback(fullRetObj,callback,type){if(!callback){return;}
const preferredOutput=this._getPreferredOutput(fullRetObj);if(Array.isArray(fullRetObj.path)){fullRetObj.path=JSONPath.toPathString((fullRetObj.path));}
callback(preferredOutput,type,fullRetObj);}
_trace(expr,val,path,parent,parentPropName,callback,hasArrExpr,literalPriority){let retObj;if(!expr.length){retObj={path,value:val,parent,parentProperty:parentPropName,hasArrExpr};this._handleCallback(retObj,callback,'value');return retObj;}
const loc=(expr[0]),x=expr.slice(1);const ret=[];function addRet(elems){if(Array.isArray(elems)){elems.forEach((t)=>{ret.push(t);});}else{ret.push(elems);}}
if(val&&(typeof loc!=='string'||literalPriority)&&hasOwn(val,(loc))){const valObj=(val);addRet(this._trace(x,valObj[(loc)],push(path,loc),val,(loc),callback,hasArrExpr));}else if(loc==='*'){this._walk(val,(m)=>{const valObj=(val);addRet(this._trace(x,valObj[m],push(path,m),val,m,callback,true,true));});}else if(loc==='..'){addRet(this._trace(x,val,path,parent,parentPropName,callback,hasArrExpr));this._walk(val,(m)=>{const valObj=(val);if(typeof valObj[m]==='object'){addRet(this._trace(expr.slice(),valObj[m],push(path,m),val,m,callback,true));}});}else if(loc==='^'){this._hasParentSelector=true;return({path:path.slice(0,-1),expr:x,isParentSelector:true,value:undefined,parent:undefined,parentProperty:null});}else if(loc==='~'){retObj={path:push(path,loc),value:parentPropName,parent,parentProperty:null};this._handleCallback(retObj,callback,'property');return retObj;}else if(loc==='$'){addRet(this._trace(x,val,path,null,null,callback,hasArrExpr));}else if((/^(-?\d*):(-?\d*):?(-?\d*)$/u).test(loc)){const sliceResult=this._slice(loc,x,val,path,parent,parentPropName,callback);if(sliceResult){addRet(sliceResult);}}else if(loc.indexOf('?(')===0){if(this.currEval===false){throw new Error('Eval [?(expr)] prevented in JSONPath expression.');}
const safeLoc=loc.replace(/^\?\((.*?)\)$/u,'$1');const nested=(/@.?([^?]*)[\['](\??\(.*?\))(?!.\)\])[\]']/gu).exec(safeLoc);if(nested){this._walk(val,(m)=>{const npath=[nested[2]];const valObj2=(val);const nvalue=(nested[1]?getSafeProperty((valObj2[m]),nested[1]):valObj2[m]);const filterResults=this._trace(npath,nvalue,path,parent,parentPropName,callback,true);const filterArray=Array.isArray(filterResults)?filterResults:[filterResults];if(filterArray.length>0){addRet(this._trace(x,valObj2[m],push(path,m),val,m,callback,true));}});}else{const valObj3=(val);this._walk(val,(m)=>{if(this._eval(safeLoc,valObj3[m],m,path,parent,parentPropName)){addRet(this._trace(x,valObj3[m],push(path,m),val,m,callback,true));}});}}else if(loc[0]==='('){if(this.currEval===false){throw new Error('Eval [(expr)] prevented in JSONPath expression.');}
const evalResult=this._eval((loc),val,(path.at(-1)),path.slice(0,-1),parent,parentPropName);const exprToUse=(evalResult!==undefined?evalResult:'');addRet(this._trace(unshift(exprToUse,x),val,path,parent,parentPropName,callback,hasArrExpr));}else if(loc[0]==='@'){let addType=false;const parenthIndex=loc.indexOf('(');const valueType=(loc).slice(1,parenthIndex);const lastParenth=loc.lastIndexOf(')');const argRaw=loc.slice(parenthIndex+1,lastParenth);const arg=argRaw?JSON.parse(argRaw):undefined;switch(valueType){case'scalar':addType=!val||!(['object','function'].includes(typeof val));break;case'boolean':case'string':case'undefined':case'function':addType=typeof val===valueType;break;case'integer':addType=Number.isFinite(val)&&!((val)%1);break;case'number':addType=Number.isFinite(val);break;case'nonFinite':addType=typeof val==='number'&&!Number.isFinite(val);break;case'object':addType=Boolean(val)&&typeof val===valueType;break;case'array':addType=Array.isArray(val);break;case'other':addType=(this.currOtherTypeCallback)(val,path,parent,parentPropName,arg)||false;break;case'null':addType=val===null;break;case'symbol':addType=typeof val==='symbol';break;case'BigInt':addType=typeof val==='bigint';break;case'Promise':addType=toStringTag(val)==='Promise';break;case'jsonReference':addType=Boolean(val)&&typeof val==='object'&&hasOwn((val),'$ref');break;default:if(this.currCustomTypes&&hasOwn(this.currCustomTypes,valueType)){addType=this.currCustomTypes[valueType](val,path,parent,parentPropName,arg)||false;}else{throw new TypeError('Unknown value type '+valueType);}}
if(addType){retObj={path,value:val,parent,parentProperty:parentPropName};this._handleCallback(retObj,callback,'value');return retObj;}}else if(val&&loc[0]==='`'&&hasOwn(val,loc.slice(1))){const locProp=loc.slice(1);const valObj=(val);addRet(this._trace(x,valObj[locProp],push(path,locProp),val,locProp,callback,hasArrExpr,true));}else if(loc[0]==="'"||loc[0]==='"'){for(const[,single,double]of loc.matchAll(/'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/gu)){const prop=(single??double).replaceAll(/\\(['"\\])/gu,'$1');if(!val||!hasOwn(val,prop)){continue;}
const valObj=(val);addRet(this._trace(x,valObj[prop],push(path,prop),val,prop,callback,true));}}else if(loc.includes(',')){const parts=loc.split(',');for(const part of parts){addRet(this._trace(unshift(part,x),val,path,parent,parentPropName,callback,true));}}else if(!literalPriority&&val&&hasOwn(val,loc)){const valObj=(val);addRet(this._trace(x,valObj[loc],push(path,loc),val,loc,callback,hasArrExpr,true));}
if(this._hasParentSelector){for(let t=0;t<ret.length;t++){const rett=ret[t];if(!rett||!rett.isParentSelector){continue;}
const exprToUse=(rett.expr);const pathToUse=(rett.path);const tmp=this._trace(exprToUse,val,pathToUse,parent,parentPropName,callback,hasArrExpr);if(Array.isArray(tmp)){ret[t]=tmp[0];const tl=tmp.length;for(let tt=1;tt<tl;tt++){t++;ret.splice(t,0,tmp[tt]);}}else{ret[t]=tmp;}}}
return ret;}
_walk(val,f){if(Array.isArray(val)){const n=val.length;for(let i=0;i<n;i++){f(i);}}else if(val&&typeof val==='object'){Object.keys(val).forEach((m)=>{f(m);});}}
_slice(loc,expr,val,path,parent,parentPropName,callback){if(!Array.isArray(val)){return undefined;}
const len=val.length,parts=loc.split(':'),step=parts[2]?Number(parts[2]):1;const ret=[];if(step===0){return ret;}
const normalize=(index)=>(index<0?index+len:index);const start=normalize(parts[0]?Number(parts[0]):(step>0?0:len-1)),end=normalize(parts[1]?Number(parts[1]):(step>0?len:-len-1));const[from,to]=step>0?[Math.min(Math.max(start,0),len),Math.min(Math.max(end,0),len)]:[Math.min(Math.max(start,-1),len-1),Math.min(Math.max(end,-1),len-1)];for(let i=from;step>0?i<to:i>to;i+=step){const tmp=this._trace(unshift(i,expr),val,path,parent,parentPropName,callback,true);const tmpArray=Array.isArray(tmp)?tmp:[tmp];tmpArray.forEach((t)=>{ret.push(t);});}
return ret;}
_eval(){throw new Error('JSONPath script and filter expressions are disabled in Nous.');}}
JSONPath.prototype=JSONPathClass.prototype;JSONPath.clearCache=function(){pathCache.clear();scriptCache.clear();};JSONPath.toPathString=function(pathArr){const x=pathArr,n=x.length;let p='$';for(let i=1;i<n;i++){if(!(/^(~|\^|@.*?\(\))$/u).test(x[i])){p+=(/^[0-9*]+$/u).test(x[i])?('['+x[i]+']'):("['"+String(x[i]).replaceAll(/['\\]/gu,String.raw`\$&`)+"']");}}
return p;};JSONPath.toPointer=function(pointer){const x=pointer,n=x.length;let p='';for(let i=1;i<n;i++){if(!(/^(~|\^|@.*?\(\))$/u).test(x[i])){p+='/'+x[i].toString().replaceAll('~','~0').replaceAll('/','~1');}}
return p;};JSONPath.toPathArray=function(expr){if(pathCache.has(expr)){return(pathCache.get(expr)).concat();}
const subx=[];const normalized=expr.replaceAll(/@[\w$\-]+\([^\)]*\)/gu,';$&;').replaceAll(/[\['](\??\(.*?\))[\]'](?!.\])/gu,function($0,$1){return'[#'+
(subx.push($1)-1)+']';}).replaceAll(/\[\s*((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")(?:\s*,\s*(?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"))*)\s*\]/gu,function($0,$1){if(!(/[,\\]/u).test($1)){return $0;}
return'[#'+(subx.push($1)-1)+']';}).replaceAll(/\[['"]([^'\]]*)['"]\]/gu,function($0,prop){return"['"+prop.replaceAll('.','%@%').replaceAll('~','%%@@%%')+"']";}).replaceAll('~',';~;').replaceAll(/['"]?\.['"]?(?![^\[]*\])|\[['"]?/gu,';').replaceAll('%@%','.').replaceAll('%%@@%%','~').replaceAll(/(?:;)?(\^+)(?:;)?/gu,function($0,ups){return';'+ups.split('').join(';')+';';}).replaceAll(/;;;|;;/gu,';..;').replaceAll(/;$|'?\]|'$/gu,'');const exprList=normalized.split(';').map(function(exp){const match=exp.match(/#(\d+)/u);return!match||!match[1]?exp:subx[Number(match[1])];});pathCache.set(expr,exprList);return(pathCache.get(expr)).concat();};return function(json,path,callback){if(typeof path!=='string')throw new Error('JSONPath must be a string.');path=path.trim();if(!path.startsWith('$')||path.endsWith('.'))throw new Error('A JSONPath must start with $ and end in a selector.');let bracket=0,quote='',escaped=false;for(const char of path){if(quote){if(escaped)escaped=false;else if(char==='\\')escaped=true;else if(char===quote)quote='';continue;}if(char==="'"||char==='"'){quote=char;continue;}if(char==='['){if(++bracket>32)throw new Error('JSONPath nesting bound reached.');}else if(char===']'){if(--bracket<0)throw new Error('Unbalanced JSONPath brackets.');}else if('?()@^~'.includes(char))throw new Error('JSONPath script/filter expressions and type/parent operators are disabled. Use path selectors and pipeline filters.');}
if(quote||bracket)throw new Error('Unbalanced JSONPath quotes/brackets.');JSONPath.clearCache();return JSONPath({path,json,eval:false,resultType:'all',callback:(value,type,detail)=>callback(detail.value,detail.path),wrap:true});};}

function nousWorkbenchCompute(job,jsonpath){
  const {rule,source,limits:L}=job,warnings=[],actions=[],stages=[];let weighted=0,serial=0;
  const warn=text=>{if(!warnings.includes(text)&&warnings.length<16)warnings.push(text);};
  const stringify=value=>typeof value==='string'?value:JSON.stringify(value)??'';
  const type=value=>value===null?'null':Array.isArray(value)?'array':typeof value;
  const hash=value=>{let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
  const truncate=value=>{if(value.length>L.value){warn('A result value was truncated to '+L.value+' characters.');return value.slice(0,L.value);}return value;};
  function row(value,doc,details={}){
    let originIndex=details.jsonPath?.match(/^\$\[(\d+)\]/)?.[1];
    if(originIndex===undefined&&details.matchOffset!==undefined&&doc.ranges){let low=0,high=doc.ranges.length-1;while(low<=high){const mid=(low+high)>>1,range=doc.ranges[mid];if(details.matchOffset<range[0])high=mid-1;else if(details.matchOffset>=range[1])low=mid+1;else{if(details.endOffset<=range[1])originIndex=mid;break;}}}
    const origin=originIndex!==undefined?doc.origins?.[Number(originIndex)]:null;
    if(origin)doc={...doc,...doc.contexts?.[origin.context],url:doc.contexts?.[origin.context]?.sourceDocumentUrl||doc.url,sourceElement:origin.sourceElement,attribution:{...doc.contexts?.[origin.context]?.attribution,evidence:origin.evidence?.length?origin.evidence:[origin.sourceElement]}};
    const text=stringify(value),bounded=truncate(text),id='w-'+hash(doc.id+'|'+rule.id+'|'+JSON.stringify(details)+'|'+serial++)+'-'+hash(text.slice(0,L.value));
    const result={...(doc.sourceState?{sourceState:doc.sourceState}:{}),id,value:bounded,originalValue:bounded,valueType:type(value),valueTruncated:text.length>L.value,sourcePageUrl:doc.sourcePageUrl||source.pageUrl,sourceDocumentUrl:doc.url||'',sourceType:doc.type,sourceName:doc.name||source.name,sourceId:doc.id,sourceElement:doc.sourceElement||'',capturedAt:doc.capturedAt||source.capturedAt,rule:{id:rule.id,name:rule.name,method:rule.method,pattern:rule.pattern,flags:rule.flags},category:doc.category||'Primary page content',attribution:{classification:'User-defined extraction',confidence:'medium',explanation:'Rule match against '+doc.type+'. This establishes a match and source, not identity or ownership.',subject:null},sourceAttribution:doc.attribution||undefined,...(origin?{sourceRecordId:origin.sourceRecordId,sourceParentId:origin.sourceParentId}:{}),...details};
    result.attribution.subject=null;const weight=bounded.length*2+JSON.stringify(details).length;
    if(weighted+weight>L.resultChars){warn('Result character budget reached; extraction is incomplete.');return null;}weighted+=weight;return result;
  }
  function mark(rows){const seen=new Map();return rows.map(item=>{const key=item.valueType+'|'+item.value,first=seen.get(key);if(!first)seen.set(key,item.id);return {...item,duplicate:!!first,duplicateOf:first||''};});}
  function parseJSON(text){let value;try{value=JSON.parse(text);}catch(e){throw Error('Malformed JSON source: '+e.message);}
    const stack=[{value,depth:0}];let count=0;while(stack.length){const item=stack.pop();if(++count>(L.jsonNodes||L.nodes)||item.depth>48)throw Error('JSON exceeds the '+(L.jsonNodes||L.nodes)+'-node / 48-level query bound.');if(item.value&&typeof item.value==='object')for(const key of Object.keys(item.value)){stack.push({value:item.value[key],depth:item.depth+1});}}return value;
  }
  let rows=[];if(job.prepared)for(const item of job.prepared){const value=row(item.value,item.doc,item.details);if(value)rows.push(value);if(rows.length>=L.results)break;}
  if(!job.prepared)for(const doc of source.documents){
    if(rows.length>=L.results)break;
    if(rule.method==='regex'){
      let captureCount=0,escaped=false,inClass=false;for(let i=0;i<rule.pattern.length;i++){const char=rule.pattern[i];if(escaped){escaped=false;continue;}if(char==='\\'){escaped=true;continue;}if(char==='[')inClass=true;else if(char===']')inClass=false;else if(!inClass&&char==='('&&(rule.pattern[i+1]!=='?'||rule.pattern[i+2]==='<'&&!['=','!'].includes(rule.pattern[i+3])))captureCount++;}if(captureCount>32)throw Error('Use at most 32 capturing groups per regex.');
      let expression;try{let flags=rule.flags;try{new RegExp('','d');if(!flags.includes('d'))flags+='d';}catch{}expression=new RegExp(rule.pattern,flags);}catch(e){throw Error('Regex syntax/flags: '+e.message);}
      const text=doc.text;let match;
      while((match=expression.exec(text))){
        const captures=Array.from(match).slice(0,33).map(value=>value===undefined?null:String(value).slice(0,2000)),named=Object.create(null);for(const [key,value]of Object.entries(match.groups||{}).slice(0,32))named[key]=value===undefined?null:String(value).slice(0,2000);
        const key=String(rule.group||''),value=key?( /^\d+$/.test(key)?match[Number(key)]:match.groups?.[key]):match[0];if(key&&value===undefined)throw Error('Capture group '+key+' is absent in this match.');
        const selectedRange=key?( /^\d+$/.test(key)?match.indices?.[Number(key)]:match.indices?.groups?.[key]):match.indices?.[0];
        const result=row(value??'',doc,{offset:selectedRange?.[0]??match.index,endOffset:selectedRange?.[1]??match.index+match[0].length,offsetScope:selectedRange?'extracted value':'full match',matchOffset:match.index,groupOffsets:match.indices?.slice(0,33),namedGroupOffsets:match.indices?.groups,groupLengths:Array.from(match).slice(0,33).map(value=>value?.length??0),namedGroupLengths:Object.fromEntries(Object.entries(match.groups||{}).slice(0,32).map(([key,value])=>[key,value?.length??0])),offsetUnit:'UTF-16 code units in this source snapshot',fullMatch:match[0].slice(0,L.value),groups:captures,namedGroups:named,groupsTruncated:match.length>33||Array.from(match).some(value=>value?.length>2000),context:{before:text.slice(Math.max(0,match.index-80),match.index),match:match[0].slice(0,2000),after:text.slice(match.index+match[0].length,match.index+match[0].length+80)}});
        if(!result)break;if(result.groupsTruncated)warn('Capture group previews are bounded; use source offsets for complete data.');rows.push(result);if(rows.length>=L.results){warn('Result limit reached; more matches may exist.');break;}
        if(!expression.global&&!expression.sticky)break;
        if(match[0]===''){const index=expression.lastIndex;expression.lastIndex=index+((expression.unicode||expression.unicodeSets)&&text.codePointAt(index)>65535?2:1);}
      }
    }else if(rule.method==='jsonpath'){
      if(doc.format!=='json')throw Error('JSONPath requires a JSON source. Choose structured content/JSON, or paste valid JSON.');
      let data;try{data=parseJSON(doc.text);}catch(error){if(source.documents.length===1)throw error;warn('Skipped malformed JSON at '+doc.name+': '+error.message);continue;}const stop=Error('NOUS_RESULT_LIMIT');
      try{jsonpath(data,rule.pattern,(value,path)=>{if(rows.length>=L.results)throw stop;const result=row(value,doc,{jsonPath:path});if(!result)throw stop;rows.push(result);});}
      catch(error){if(error===stop||error.message==='NOUS_RESULT_LIMIT')warn('Result limit reached; query output is incomplete.');else throw error;}
    }else throw Error('DOM extraction must be prepared by the captured-document adapter.');
  }
  rows=mark(rows);stages.push({index:0,name:'Extract',input:source.characters,output:rows.length,rows});
  function safeURL(value){try{const url=new URL(value,source.baseUrl);return /^https?:$/.test(url.protocol)&&!url.username&&!url.password?url:null;}catch{return null;}}
  function change(item,value,operation,valueType='string',extra={}){return {...item,value:truncate(String(value)),valueTruncated:item.valueTruncated||String(value).length>L.value,valueType,transformations:[...(item.transformations||[]),operation],...extra};}
  function field(item,key){if(item.valueTruncated||!['object','array'].includes(item.valueType))return undefined;const object=JSON.parse(item.value);return Object.prototype.hasOwnProperty.call(object,key)&&!['__proto__','constructor','prototype'].includes(key)?object[key]:undefined;}
  for(const [index,stage]of rule.stages.entries()){
    const input=rows.length;let errors=0;
    if(stage.op==='save'||stage.op==='export')actions.push({op:stage.op,format:stage.value||'json',stage:index+1});
    else if(stage.op==='sort')rows=rows.slice().sort((a,b)=>(a.value<b.value?-1:a.value>b.value?1:0)*(stage.descending?-1:1));
    else if(stage.op==='dedupe'){
      const seen=new Map(),out=[];for(const item of rows){const key=item.valueType+'|'+item.value,old=seen.get(key);if(!old){const first={...item,origins:[{id:item.id,sourcePageUrl:item.sourcePageUrl,sourceDocumentUrl:item.sourceDocumentUrl,sourceElement:item.sourceElement,jsonPath:item.jsonPath,offset:item.offset,capturedAt:item.capturedAt}],duplicateCount:0};seen.set(key,first);out.push(first);}else{old.duplicateCount++;if(old.origins.length<8)old.origins.push({id:item.id,sourcePageUrl:item.sourcePageUrl,sourceDocumentUrl:item.sourceDocumentUrl,sourceElement:item.sourceElement,jsonPath:item.jsonPath,offset:item.offset,capturedAt:item.capturedAt});else old.omittedOrigins=(old.omittedOrigins||0)+1;}}rows=out;
    }else{
      let replacement=null;if(stage.op==='replace'&&stage.regex){try{replacement=new RegExp(stage.value,stage.flags??'g');}catch(error){throw Error('Stage '+(index+1)+' regex syntax/flags: '+error.message);}}
      const out=[];for(const item of rows){try{
        let value=item.value,next=item;
        if(stage.op==='trim')value=value.trim();
        else if(stage.op==='lowercase')value=value.toLowerCase();
        else if(stage.op==='uppercase')value=value.toUpperCase();
        else if(stage.op==='urlDecode')value=decodeURIComponent(value);
        else if(stage.op==='base64Decode'){const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/'));value=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));}
        else if(stage.op==='urlNormalize'){const url=safeURL(value);if(!url)throw Error('Only HTTP(S) URLs without credentials can be normalized.');value=url.href;}
        else if(stage.op==='prefix'){if(!value.startsWith(stage.value))continue;}
        else if(stage.op==='suffix'){if(!value.endsWith(stage.value))continue;}
        else if(stage.op==='domain'){const url=safeURL(value),domain=String(stage.value).trim().toLowerCase().replace(/^\.+/,'');if(!url||!(url.hostname===domain||stage.subdomains!==false&&url.hostname.endsWith('.'+domain)))continue;}
        else if(stage.op==='fieldFilter'){const current=field(item,stage.value);if(current===undefined||stringify(current)!==stage.to)continue;}
        else if(stage.op==='jsonField'){const current=field(item,stage.value);if(current===undefined)continue;next=change(item,stringify(current),stage.op,type(current),{jsonPath:(item.jsonPath||'$')+'['+JSON.stringify(stage.value)+']'});out.push(next);continue;}
        else if(stage.op==='group'){const key=String(stage.group||stage.value||'0'),numeric=/^\d+$/.test(key),range=numeric?item.groupOffsets?.[Number(key)]:item.namedGroupOffsets?.[key],group=numeric?item.groups?.[Number(key)]:item.namedGroups?.[key],length=numeric?item.groupLengths?.[Number(key)]:item.namedGroupLengths?.[key];if(group===undefined||group===null)throw Error('Capture group '+key+' is unavailable.');const doc=source.documents.find(doc=>doc.id===item.sourceId);if(range&&doc){value=doc.text.slice(range[0],Math.min(range[1],range[0]+L.value));next={...item,offset:range[0],endOffset:range[1],offsetScope:'extracted capture group',valueTruncated:item.valueTruncated||range[1]-range[0]>L.value};}else if(key==='0')value=item.fullMatch;else{if(length>2000)throw Error('Group preview is sampled; use the rule group selector for complete extraction on this browser.');value=group;}}
        else if(stage.op==='replace'){
          const expression=replacement;if(expression)expression.lastIndex=0;let output='',position=0,match;
          if(expression){while((match=expression.exec(value))){const part=String(stage.to||'').replace(/\$\$|\$&|\$(\d{1,2})|\$<([^>]+)>/g,(token,n,name)=>token==='$$'?'$':token==='$&'?match[0]:String(n?match[Number(n)]??'':match.groups?.[name]??''));output+=(value.slice(position,match.index)+part).slice(0,L.value-output.length);position=match.index+match[0].length;if(output.length>=L.value){warn('Replacement value reached its bound.');break;}if(!expression.global)break;if(match[0]===''){const at=expression.lastIndex;expression.lastIndex=at+((expression.unicode||expression.unicodeSets)&&value.codePointAt(at)>65535?2:1);}}output+=value.slice(position,position+L.value-output.length);value=output;}
          else{while(position<value.length){const found=value.indexOf(stage.value,position);if(found<0){output+=value.slice(position,position+L.value-output.length);break;}output+=(value.slice(position,found)+String(stage.to||'')).slice(0,L.value-output.length);position=found+stage.value.length;if(output.length>=L.value){warn('Replacement value reached its bound.');break;}}value=output;}
        }
        out.push(change(next,value,stage.op,['prefix','suffix','domain','fieldFilter'].includes(stage.op)?item.valueType:'string'));
      }catch(error){errors++;out.push({...item,error:'Stage '+(index+1)+': '+error.message});}}rows=out;
    }
    rows=mark(rows);let size=0;rows=rows.filter(item=>{size+=item.value.length+item.originalValue.length;if(size>L.resultChars){warn('Pipeline result character budget reached.');return false;}return true;});
    stages.push({index:index+1,name:stage.op,input,output:rows.length,errors,rows});if(errors)warn('Stage '+(index+1)+' retained '+errors+' unchanged result(s) with errors.');
  }
  return {rows,stages,warnings,partial:warnings.length>0,actions,rule,source:{id:source.id,name:source.name,type:source.type,pageUrl:source.pageUrl,capturedAt:source.capturedAt,characters:source.characters,privacyRedacted:!!source.privacyRedacted},counts:{results:rows.length,duplicates:rows.filter(row=>row.duplicate).length}};
}
function nousWorkbenchWorker(){
  const query=nousWorkbenchJsonPath();self.onmessage=event=>{try{self.postMessage({ok:true,result:nousWorkbenchCompute(event.data,query)});}catch(error){self.postMessage({ok:false,error:error.message||String(error)});}};self.postMessage({ready:true});
}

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
        if(options.workerURL)worker=new win.Worker(options.workerURL);else{const code=nousWorkbenchJsonPath.toString()+'\n'+nousWorkbenchCompute.toString()+'\n('+nousWorkbenchWorker.toString()+')();';url=win.URL.createObjectURL(new win.Blob([code],{type:'text/javascript'}));worker=new win.Worker(url);}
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

function createNousWorkbenchStorage(options={}){
  const spec=options.spec||nousWorkbenchDefinitions(),win=options.window||window,platform=options.platform||null,KEY='__nous_extraction_config_v1';
  let data={schema:'nous-extraction-config',version:1,rules:[],pipelines:[]},loaded=false,error='',revision=-1,scope=platform?'global':'site',destroyed=false;
  const listeners=new Set(),clone=value=>JSON.parse(JSON.stringify(value));
  function notify(){if(!destroyed)for(const listener of listeners)listener(state());}
  function adopt(value){if(!value||value.schema!=='nous-rule-library'||value.version!==1||!Number.isSafeInteger(value.revision)||value.revision<0)throw Error('Unsupported or damaged global rule storage; the previous library was retained.');if(value.revision<revision)return;const valid=spec.configuration(value.config);data=valid;revision=value.revision;scope='global';error='';}
  function load(){if(loaded)return;loaded=true;
    if(platform){const snapshot=platform.snapshot();try{if(snapshot.value)adopt(snapshot.value);if(snapshot.error){error=snapshot.error;scope=snapshot.value?'global':'memory';}}catch(reason){error=reason.message;scope='memory';}return;}
    try{const raw=win.localStorage.getItem(KEY);if(raw)data=spec.configuration(raw);}catch(reason){scope='memory';error='Rule library unavailable: '+reason.message;}
  }
  function state(){load();return {...clone(data),error,scope,revision};}
  function persist(next,command){
    if(platform)return platform.commit(command).then(value=>{adopt(value);notify();return state();},reason=>{error='Global save was not confirmed; your editor draft was retained. '+reason.message;notify();throw reason;});
    data=spec.configuration(next);try{win.localStorage.setItem(KEY,JSON.stringify(data));scope='site';error='';}catch(reason){scope='memory';error='Rules remain in memory; export configuration before leaving. '+reason.message;}notify();return state();
  }
  function save(kind,item,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');const valid=kind==='rules'?spec.rule(item):spec.pipeline(item),next=clone(data),index=next[kind].findIndex(row=>row.id===valid.id);if(index<0)next[kind].push(valid);else next[kind][index]=valid;return persist(next,{op:'save',kind,item:valid,base:base===undefined?(index<0?null:data[kind][index]):base});}
  function remove(kind,id,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');if(typeof id!=='string'||!/^user[.-][\w.-]+$/.test(id))throw Error('Built-in definitions are read-only.');return persist({...data,[kind]:data[kind].filter(row=>row.id!==id)},{op:'remove',kind,id,base:base===undefined?data[kind].find(item=>item.id===id)||null:base});}
  function importConfig(raw){load();const incoming=spec.configuration(raw);if(platform)return persist(data,{op:'import',config:incoming});const next=clone(data);for(const kind of ['rules','pipelines'])for(const item of incoming[kind]){const index=next[kind].findIndex(row=>row.id===item.id);if(index>=0&&JSON.stringify(next[kind][index])!==JSON.stringify(item))throw Error('Conflicting imported ID: '+item.id+'. Duplicate or rename the source item first.');if(index<0)next[kind].push(item);}return persist(next,{op:'import',config:incoming});}
  load();
  const unsubscribe=platform?platform.subscribe(update=>{try{if(update.value)adopt(update.value);if(update.error)error=update.error;}catch(reason){error=reason.message;}notify();}):null;
  const siteChange=event=>{if(event.key!==KEY||platform||!event.newValue)return;try{data=spec.configuration(event.newValue);error='';scope='site';}catch(reason){error='Site library update rejected: '+reason.message;}notify();};
  if(!platform)win.addEventListener?.('storage',siteChange);
  const ready=platform?(async()=>{try{let raw;try{raw=win.localStorage.getItem(KEY);}catch{error='Global rules loaded. Legacy site storage is inaccessible; import a configuration file to migrate it.';notify();return;}if(!raw)return;const incoming=spec.configuration(raw);if(!incoming.rules.length&&!incoming.pipelines.length)return;const value=await platform.commit({op:'migrate',config:incoming});adopt(value);try{if(win.localStorage.getItem(KEY)===raw)win.localStorage.removeItem(KEY);else error='Rules migrated globally; the site copy changed and will be checked on next launch.';}catch{error='Rules migrated globally, but the old site-local copy could not be removed.';}notify();}catch(reason){error='Legacy rules were retained on this site; migration was not completed. '+reason.message;notify();}})():Promise.resolve();
  return {state,save,remove,importConfig,ready,subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},destroy(){destroyed=true;unsubscribe?.();listeners.clear();win.removeEventListener?.('storage',siteChange);},exportConfig:()=>{load();return JSON.stringify(data,null,2);},id:()=> 'user.'+Date.now().toString(36)+'.'+Math.random().toString(36).slice(2,9)};
}

function createNousWorkbenchInterchange(options){
  const core=()=>options.core();
  const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const cell=value=>{let text=String(value??'');if(/^\s*[=+\-@]|^[\t\r]/.test(text))text="'"+text;return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
  function records(rows){
    return rows.map(row=>core().sanitize({...row,kind:'extraction',parentId:'',category:core().categories.includes(row.category)?row.category:'Unknown or unattributed resources',sourcePageUrl:core().redactURL(row.sourcePageUrl||options.getContext().url),sourceDocumentUrl:core().redactURL(row.sourceDocumentUrl||''),canonicalUrl:'',permalink:'',availability:'recorded',extractionMethod:row.rule?.method||'user rule',...(row.valueType==='object'||row.valueType==='array')&&!row.valueTruncated?{structured:JSON.parse(row.value)}:{}}));
  }
  async function save(rows,result){
    if(!rows.length)throw Error('Select at least one result.');
    const entries=records(rows),url=entries[0].sourcePageUrl;if(!/^https?:\/\//i.test(url))throw Error('Native collections need an HTTP(S) inspector origin. Export these results instead.');
    const capturedAt=new Date().toISOString(),capture={id:'workbench-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),sourcePageUrl:url,canonicalUrl:'',capturedAt,records:entries,stats:{diagnostics:{state:'saved-extraction',method:'Extraction Workbench',source:result.source,matchingRule:result.rule,results:entries.length,message:'Saved user-defined extraction results; inspect each result for original source and rule provenance.'},scope:'extraction-workbench',complete:!result.partial,status:result.partial?'partial':'complete',reasons:result.warnings||[],source:result.source,rule:result.rule,stages:result.stages.map(({rows,...stage})=>stage)}};
    await core().importCollection(JSON.stringify({version:2,captures:[capture]}));return {id:capture.id,count:entries.length,error:core().history().error};
  }
  function exportResults(rows,format='json',includeAttribution=true,result={}){
    const clean=records(rows),stats={complete:!result.partial,pending:false,reasons:result.warnings||[],scope:'extraction-workbench'};
    if(includeAttribution&&['text','markdown','csv','tsv'].includes(format))return core().exportData(clean,format,{includeTechnical:true,stats});
    if(format==='json')return JSON.stringify(core().sanitize({schema:'nous-extraction-results',version:1,attributionIncluded:includeAttribution,capturedAt:new Date().toISOString(),stats,...(includeAttribution?{source:result.source,rule:result.rule,stages:result.stages?.map(({rows,...stage})=>stage),entries:JSON.parse(core().exportData(clean,'json',{includeTechnical:true,stats})).entries}:{values:clean.map(row=>({value:row.value,type:row.valueType,duplicate:row.duplicate,truncated:row.valueTruncated,error:row.error}))})}),null,2);
    if(format==='html'){
      const title='Nous extraction results',body=clean.map(row=>'<tr><td><pre>'+escape(row.value)+'</pre></td>'+(includeAttribution?'<td>'+escape(row.sourceType)+'<br>'+escape(row.sourceDocumentUrl||row.sourcePageUrl)+'<br>'+escape(row.sourceElement||row.jsonPath||'')+'</td>':'')+'</tr>').join('');
      return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+title+'</title><style>body{font:14px system-ui;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd6d0;padding:6px;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}</style><h1>'+title+'</h1><p>'+clean.length+' results; '+(stats.complete?'captured scope complete':'partial/unverified scope')+'</p><table><thead><tr><th>Value</th>'+(includeAttribution?'<th>Provenance</th>':'')+'</tr></thead><tbody>'+body+'</tbody></table>';
    }
    if(format==='csv'||format==='tsv'){const separator=format==='csv'?',':'\t',quote=value=>format==='csv'?cell(value):cell(value).includes('\t')&&!cell(value).startsWith('"')?'"'+cell(value)+'"':cell(value);return [['value','type'],...clean.map(row=>[row.value,row.valueType])].map(row=>row.map(quote).join(separator)).join('\r\n');}
    if(format==='markdown')return clean.map(row=>'- '+row.value.replace(/[\\\x60*_[\]<>]/g,'\\$&')).join('\n');
    if(format==='text')return clean.map(row=>row.value).join('\n');
    throw Error('Unsupported extraction export format.');
  }
  return {records,save,exportResults};
}

/* Private isolated-world transport. Never send rules through webpage messages. */
function createNousExtensionPlatform(api,{mediaEvidence=true}={}){
  const listeners=new Set();let initial=null,error='',closed=false,media=[],refresh=null;
  function request(command){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Extension storage did not respond. Your draft remains in the editor.')),8000);Promise.resolve(api.runtime.sendMessage({channel:'nous-rule-library-v1',...command})).then(reply=>{clearTimeout(timer);if(!reply?.ok)reject(Error(reply?.error||'Extension storage unavailable.'));else resolve(reply.value);},reason=>{clearTimeout(timer);reject(reason);});});}
  function changed(changes,area){if(closed||area!=='local'||!changes['nous.rule-library.v1'])return;const value=changes['nous.rule-library.v1'].newValue;if(value===undefined)error='Global rule storage was cleared outside Nous. Reopen before saving; the loaded copy is available for export.';else{if(!initial||!Number.isSafeInteger(initial.revision)||value.revision>=initial.revision)initial=value;error='';}for(const listener of listeners)listener({value:initial,error});}
  async function refreshEvidence(){if(refresh)return refresh;refresh=request({op:'evidence'}).then(value=>{if(!closed&&Array.isArray(value))media=value;}).catch(()=>{}).finally(()=>refresh=null);return refresh;}
  return {privateUI:true,api,workerURL:api.runtime.getURL('workbench-worker.js'),async initialize(){if(!api.storage?.onChanged?.addListener){error='Extension storage is unavailable in this browser. Rules remain session-only; use configuration import/export.';if(mediaEvidence)await refreshEvidence();return;}api.storage.onChanged.addListener(changed);await Promise.all([request({op:'read'}).then(value=>{if(!initial||value.revision>=initial.revision)initial=value;}).catch(reason=>error=reason.message),mediaEvidence?refreshEvidence():Promise.resolve()]);},snapshot:()=>({value:initial,error}),subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},async commit(command){const value=await request(command);initial=value;error='';return value;},refreshEvidence,evidence:()=>media,destroy(){closed=true;listeners.clear();api.storage?.onChanged?.removeListener(changed);initial=null;media=[];}};
}

/* Trusted extension document. Host pages cannot read its DOM or keyboard events. */
(async()=>{
  const api=globalThis.browser||globalThis.chrome,identity=JSON.parse(decodeURIComponent(location.hash.slice(1)));
  if(typeof identity.session!=='string'||!Number.isInteger(identity.tabId)||!Number.isInteger(identity.frameId))throw Error('Open Extract from Nous on a webpage.');
  const platformContext=createNousExtensionPlatform(api,{mediaEvidence:false});await platformContext.initialize();
  const relay=(action,payload)=>api.runtime.sendMessage({channel:'nous-rule-library-v1',op:'workbench',...identity,action,payload}).then(reply=>{if(!reply?.ok)throw Error(reply?.error||'The source inspection is unavailable. Reopen Nous on that page.');return reply.value;});
  let focusEditor=null,pixelTheme=null,frameView=await relay('context'),preferences={interfaceMode:frameView.mode,theme:frameView.theme},workbenchOpen=true,workbenchController=null,workbenchLibrary=createNousWorkbenchStorage({window,spec:nousWorkbenchDefinitions(),platform:platformContext}),contentOpen=false,settingsOpen=false,sourcesOpen=false,elementsOpen=false,previewActive=false,currentScan=null,peekFrame=null,inspectedFrame=null,mainHeight=innerHeight,full=true,previewHeight=0,revealSession=null,contentSelection='',contentTechnical=false,contentRendered=[],records=[];
  const root=document,controller=new AbortController(),timers=new Set(),downloads=new Set(),$=selector=>document.querySelector(selector),later=(fn,delay)=>{const timer=setTimeout(()=>{timers.delete(timer);fn();},delay);timers.add(timer);return timer;},on=(node,type,fn,options={})=>node.addEventListener(type,fn,{...options,signal:controller.signal}),interfaceVisible=id=>!['ruleEditor','pipelines','diagnostics','technical'].includes(id)||preferences.interfaceMode==='developer',contentContext=()=>({url:frameView.url,doc:null}),baseCore=createNousContent({window,getContext:contentContext}),contentCore=()=>baseCore;
  let collectionError='';baseCore.importCollection=async text=>{const result=await relay('collection',{text});collectionError=result.error||'';};baseCore.history=()=>({error:collectionError});
  const localSources=createNousWorkbenchSources;
  createNousWorkbenchSources=options=>{const local=localSources(options);return {...local,selection:()=>null,async capture(kind,input,signal){if(['pasted','file'].includes(kind))return local.capture(kind,input,signal);if(signal?.aborted)throw new DOMException('Source capture cancelled','AbortError');const requestId=crypto.randomUUID(),cancel=()=>relay('cancel',{requestId}).catch(()=>{});signal?.addEventListener('abort',cancel,{once:true});try{return await relay('source',{kind,format:input.format,requestId});}finally{signal?.removeEventListener('abort',cancel);}}};};
  function contentDownload(text,format,name){const url=URL.createObjectURL(new Blob([text],{type:format==='json'?'application/json;charset=utf-8':'text/plain;charset=utf-8'})),anchor=document.createElement('a');downloads.add(url);anchor.href=url;anchor.download=name+'.'+({text:'txt',markdown:'md'}[format]||format);document.body.append(anchor);anchor.click();anchor.remove();later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);}
  async function copyText(text){try{await navigator.clipboard.writeText(text);}catch{const box=document.createElement('textarea');box.value=text;box.setAttribute('aria-label','Copy text');document.body.append(box);box.focus();box.select();const ok=document.execCommand('copy');if(ok)box.remove();else{const close=document.createElement('button');close.textContent='Close copy field';close.onclick=()=>{box.remove();close.remove();};document.body.append(close);}}}
  const createNousMedia=()=>({describe:()=>null}),showPreview=entry=>relay('peek',{url:entry.value}),setWorkbenchView=()=>{},setContentView=()=>{},refreshContentHistory=()=>{},renderContent=()=>relay('capture',{id:contentSelection}),setElementsView=()=>{},setSettingsView=()=>{},setSourcesView=()=>{},closePreview=()=>{},endReveal=()=>{},render=()=>{},layout=()=>{},vh=()=>innerHeight,inspectionHistory=[];
  function view(value){if(!value)return;let warning=$('#wb-migration-warning');if(!warning){warning=document.createElement('p');warning.id='wb-migration-warning';warning.className='contentnote';$('#wb-storage-status').after(warning);}warning.textContent=value.migrationWarning||'';warning.hidden=!value.migrationWarning;frameView=value;preferences.interfaceMode=value.mode;preferences.theme=value.theme;const dock=$('.dock');dock.dataset.interface=value.mode;dock.dataset.theme=value.theme;dock.dataset.accent=value.accent||'mint';dock.dataset.density=value.density||'compact';if(Number.isFinite(value.textSize))dock.style.setProperty('--resource-size',value.textSize+'px');dock.style.colorScheme=['light','pixel'].includes(value.theme)?'light':'dark';pixelTheme?.refresh();workbenchController?.setMode(value.mode);focusEditor?.refresh();focusEditor?.remoteViewport(value.focusViewport);}
  /* A fragment is only a refresh hint. Always read through the authenticated
     extension RPC with the original identity, never values from the hint. */
  let viewEpoch=0,viewFrame=0,viewBusy=false,viewPending=false;
  function refreshView(){
    if(controller.signal.aborted)return;viewEpoch++;viewPending=true;if(viewFrame||viewBusy)return;
    viewFrame=requestAnimationFrame(async()=>{viewFrame=0;if(controller.signal.aborted)return;viewPending=false;viewBusy=true;const epoch=viewEpoch;
      try{const next=await relay('context');if(!controller.signal.aborted&&epoch===viewEpoch)view(next);}catch{}
      finally{viewBusy=false;if(viewPending&&!controller.signal.aborted)refreshView();}
    });
  }
  on(window,'hashchange',refreshView);on(window,'focus',refreshView);
  on(document,'visibilitychange',()=>{if(!document.hidden)refreshView();});
  on(window,'resize',()=>{if(focusEditor?.active())refreshView();},{passive:true});
  const systemAppearance=window.matchMedia?.('(prefers-color-scheme: dark)');if(systemAppearance?.addEventListener)on(systemAppearance,'change',refreshView);
    function initializePressFeedback(){
    let target=null,timer=0;on(root,'click',event=>{
      const button=event.target.closest?.('button');if(controller.signal.aborted||!button||button.disabled||!button.matches('.iconbutton,.actionpill,.tool,.copyitem,.more,.elements-menu>button')||button.hasAttribute('aria-pressed')||button.hasAttribute('aria-expanded'))return;
      target?.classList.remove('press-feedback');if(timer){clearTimeout(timer);timers.delete(timer);}target=button;target.classList.add('press-feedback');timer=later(()=>{target?.classList.remove('press-feedback');target=null;timer=0;},150);
    },{capture:true});
  }
  function quickActions(){
    const action=(id,label,group,run,available=()=>true)=>({id,label,group,run,available});
    const button=(id,label,available=()=>true)=>action(id,label,'Navigate',()=>{const node=$('#'+id);node.focus({preventScroll:true});node.click();},available);
    return [
      ...categories.filter(name=>(name==='All'||preferences.visibility[name])&&(!['Scripts','Frames','Metadata','Network'].includes(name)||interfaceVisible('technical'))).map(name=>action('resources-'+name,name==='All'?'All resources':name+' resources','Resources',()=>{const node=tabs.get(name).button;node.focus({preventScroll:true});node.click();})),
      button('contenttab','Content captures'),button('workbenchtab','Extract data'),
      button('elementstab','Elements inspector',()=>interfaceVisible('elements')&&preferences.visibility.elementstab),button('sourcestab','Page sources',()=>interfaceVisible('sources')&&preferences.visibility.sourcestab),button('settingstab','Settings'),
      button('notes-toggle','Nous Notes',()=>interfaceVisible('notes')),
      {...action('rescan','Rescan current page','Actions',()=>$('#scan').click(),()=>preferences.visibility.scan),disabled:$('#scan').disabled},
      action('copy-list','Copy current results','Actions',()=>$('#copy').click(),()=>preferences.visibility.copy&&!workbenchOpen&&!elementsOpen&&!sourcesOpen),
      action('export-json','Export current results as JSON','Actions',()=>$('#save').click(),()=>preferences.visibility.save&&!workbenchOpen&&!elementsOpen&&!sourcesOpen),
      ...[['light','Light'],['dark','Dark'],['dracula','Dracula'],['pixel','Pixel'],['system','Device']].map(([theme,label])=>action('theme-'+theme,label+' theme','Appearance',()=>{changePreference('theme',theme);syncSettings();savePreferences();}))
    ];
  }
  function createWorkbenchController(adapters={}){
    const spec=nousWorkbenchDefinitions(),core=contentCore(),state={spec,core,store:workbenchLibrary,engine:createNousWorkbench({window,spec,workerURL:platformContext?.workerURL}),source:null,result:null,selection:null,stages:[],selected:new Set(),ruleId:'builtin.urls',standardRuleId:'builtin.urls',mode:preferences.interfaceMode,sourceFormat:'',pipelineId:'',generation:0,debounce:0,abort:null,limit:60,savedCapture:'',fileName:'',view:null,sourceRevision:0,draftDirty:false,pipelineDirty:false,ruleBase:null,pipelineBase:null};
    state.sources=createNousWorkbenchSources({window,spec,core:()=>core,getContext:contentContext,resources:()=>records});
    state.io=createNousWorkbenchInterchange({core:()=>core,getContext:contentContext});
    const q=id=>$('#wb-'+id);
    function status(text,type='info'){
      const labels={info:'Info',success:'Success',warning:'Warning',error:'Error'},circle='M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0',symbols={info:circle+'M10 9v5m0-8h.01',success:circle+'M6 10l3 3 5-6',warning:'M10 2L19 18H1ZM10 7v5m0 3h.01',error:circle+'M10 6v5m0 3h.01'};
      q('status').dataset.status=type;q('status-label').textContent=labels[type]+':';q('status-symbol').setAttribute('d',symbols[type]);q('status-message').textContent=text;
    }
    function safe(action){try{const value=action();if(value&&typeof value.catch==='function')return value.catch(error=>status(error.message||String(error),'error'));return value;}catch(error){status(error.message||String(error),'error');}}
    function download(text,format,name='nous-extraction'){if(format==='html'){const url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));downloads.add(url);const a=document.createElement('a');a.href=url;a.download=name+'.html';root.append(a);a.click();a.remove();later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);}else contentDownload(text,format,name);}
    const names={visible:'Visible page text',html:'Page HTML (DOM snapshot)',selection:'Selected page text',links:'Discovered links',resources:'Resource URLs / observations',content:'Captured structured Content',json:'Available JSON documents',metadata:'Embedded metadata',collections:'Existing capture collections',pasted:'Manually pasted text',file:'Imported local file'};
    for(const preset of spec.presets){const option=document.createElement('option');option.value=preset.id;option.textContent=preset.name;q('preset').append(option);}
    for(const value of spec.sources){const option=document.createElement('option');option.value=value;option.textContent=names[value];q('source').append(option);}
    for(const value of spec.methods){const option=document.createElement('option');option.value=value;option.textContent={regex:'Regex',css:'CSS selectors',jsonpath:'JSONPath',xpath:'XPath'}[value];q('method').append(option);}
    for(const [value,label]of [['text','Element text'],['innerHTML','Inner HTML'],['outerHTML','Outer HTML'],['attribute','Attribute value'],['link','Resolved link'],['image','Resolved image source'],['data','Data attributes'],['json','Parse selected JSON']]){const option=document.createElement('option');option.value=value;option.textContent=label;q('output').append(option);}
    function library(){
      const data=state.store.state(),current=q('library').value; q('library').replaceChildren();
      const groups=new Map();for(const rule of [...spec.presets,...data.rules]){const category=rule.id.startsWith('builtin.')?'Presets · '+rule.category:rule.category;if(!groups.has(category)){const group=document.createElement('optgroup');group.label=category;groups.set(category,group);q('library').append(group);}const option=document.createElement('option');option.value=rule.id;option.textContent=rule.name;groups.get(category).append(option);}q('library').value=current||state.ruleId;
      q('pipeline-library').replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='Current pipeline';q('pipeline-library').append(empty);for(const pipeline of data.pipelines){const option=document.createElement('option');option.value=pipeline.id;option.textContent=pipeline.name;q('pipeline-library').append(option);}q('pipeline-library').value=state.pipelineId;
      q('storage-status').textContent=(data.scope==='global'?'Global · extension library':data.scope==='site'?'Site-local · this website only':'Session only · not saved')+(data.error?' · '+data.error:'');q('storage-status').dataset.scope=data.scope;
      q('storage-status').title=data.scope==='global'?'Private extension-owned storage; shared across this browser profile.':data.scope==='site'?'Website scripts can access site-local storage. Export/import configuration to move rules between sites.':platformContext?'Extension storage is unavailable; drafts stay in the isolated interface. Export a configuration backup.':'Browser storage is unavailable; export configuration before closing.';
      if(data.error)status(data.error,'warning');
    }
    function sourceUI(){const kind=q('source').value;q('input').hidden=kind!=='pasted'&&kind!=='file';q('file-button').hidden=kind!=='file';q('input').setAttribute('aria-label',kind==='file'?'Imported file content':'Pasted extraction source');}
    function methodUI(){const regex=q('method').value==='regex',dom=['css','xpath'].includes(q('method').value);q('flags-label').hidden=!regex;q('group-label').hidden=!regex;q('output').hidden=!dom;q('attribute').hidden=!dom||q('output').value!=='attribute';}
    function readRule(){if(!interfaceVisible('ruleEditor'))return spec.rule({...spec.presets.find(rule=>rule.id===state.standardRuleId),source:q('source').value,stages:[]});return spec.rule({...(state.ruleDescription===undefined?{}:{description:state.ruleDescription}),id:state.ruleId||state.store.id(),name:q('name').value||'Untitled rule',category:q('category').value||'Personal',method:q('method').value,source:q('source').value,pattern:q('pattern').value,flags:q('flags').value,output:q('output').value,attribute:q('attribute').value,group:q('group').value,stages:state.stages});}
    function apply(rule){state.ruleDescription=rule.description;const persisted=state.store.state().rules.find(item=>item.id===rule.id);state.ruleBase=persisted?JSON.parse(JSON.stringify(persisted)):null;state.ruleId=rule.id;q('name').value=rule.name;q('category').value=rule.category;q('source').value=rule.source;q('method').value=rule.method;q('pattern').value=rule.pattern;q('flags').value=rule.flags;q('output').value=rule.output;q('attribute').value=rule.attribute;q('group').value=rule.group;state.stages=JSON.parse(JSON.stringify(rule.stages));q('rule-delete').disabled=rule.id.startsWith('builtin.');q('library').value=rule.id;state.source=null;sourceUI();methodUI();renderStages();changed(false);state.draftDirty=false;const warning=state.store.state().error;if(warning)status(warning,'warning');}
    function stop(message='Cancelled.'){state.generation++;state.abort?.abort();state.abort=null;state.engine.cancel();if(state.debounce){window.clearTimeout(state.debounce);timers.delete(state.debounce);state.debounce=0;}q('cancel').disabled=true;q('run').disabled=false;q('run').setAttribute('aria-busy','false');if(message)status(message);}
    function changed(clearSource=false){state.draftDirty=true;state.pipelineDirty=true;state.stale=true;q('count').textContent='Previous run; rule/source changed. Run to update.';stop('Rule/source changed. Run to refresh results.');if(clearSource)state.source=null;if(q('live').checked)state.debounce=later(()=>{state.debounce=0;execute(false);},350);}
    function renderStages(){
      if(typeof focusEditor!=='undefined'&&focusEditor?.active()&&q('stages').contains(focusEditor.field())){state.pendingStages=true;return;}
      q('stages').replaceChildren();q('pipeline-count').textContent=state.stages.length+' stages';
      for(const [index,stage]of state.stages.entries()){
        const row=document.createElement('div');row.className='wb-stage';const label=document.createElement('span');label.textContent=String(index+1);row.append(label);
        const select=document.createElement('select');select.setAttribute('aria-label','Stage '+(index+1)+' operation');for(const op of spec.operations){const option=document.createElement('option');option.value=op;option.textContent=op;select.append(option);}select.value=stage.op;select.onchange=()=>{state.stages[index]={op:select.value,...(select.value==='export'?{value:'json'}:{})};renderStages();changed();};row.append(select);
        const needsValue=['replace','prefix','suffix','domain','group','export','fieldFilter','jsonField'].includes(stage.op);
        if(needsValue){const input=document.createElement('input');input.value=stage.value||stage.group||'';input.placeholder=stage.op==='domain'?'example.com':stage.op==='group'?'Group number/name':stage.op==='export'?'json / text / csv / html':'Value';input.setAttribute('aria-label','Stage '+(index+1)+' value');input.oninput=()=>{stage.value=input.value;changed();};row.append(input);}
        if(stage.op==='replace'||stage.op==='fieldFilter'){const input=document.createElement('input');input.value=stage.to||'';input.placeholder=stage.op==='replace'?'Replacement':'Equals';input.setAttribute('aria-label','Stage '+(index+1)+' replacement');input.oninput=()=>{stage.to=input.value;changed();};row.append(input);}
        if(stage.op==='replace'){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=!!stage.regex;box.onchange=()=>{stage.regex=box.checked;changed();};label.append(box,document.createTextNode('Regex'));row.append(label);const flags=document.createElement('input');flags.value=stage.flags??'g';flags.placeholder='Flags';flags.setAttribute('aria-label','Stage '+(index+1)+' flags');flags.oninput=()=>{stage.flags=flags.value;changed();};row.append(flags);}
        const counts=document.createElement('span');counts.className='wb-stage-count';const actual=!state.stale&&state.result?.stages[index+1];counts.textContent=actual?actual.input+' → '+actual.output:'';row.append(counts);
        for(const [text,fn]of [['↑',()=>{if(index){[state.stages[index-1],state.stages[index]]=[stage,state.stages[index-1]];renderStages();changed();}}],['↓',()=>{if(index<state.stages.length-1){[state.stages[index+1],state.stages[index]]=[stage,state.stages[index+1]];renderStages();changed();}}],['×',()=>{state.stages.splice(index,1);renderStages();changed();}],['Inspect',()=>{q('stage-view').value=String(index+1);state.limit=60;state.selected=new Set(viewRows().map(row=>row.id));renderResults();}]]){
          const button=document.createElement('button');button.textContent=text;button.setAttribute('aria-label',text+' stage '+(index+1));button.onclick=fn;row.append(button);
        }q('stages').append(row);
      }
    }
    function viewRows(){if(!state.result)return [];const stage=Number(q('stage-view').value);return stage<0?state.result.rows:state.result.stages[stage]?.rows||[];}
    function filteredRows(){
      const query=q('search').value.trim().toLowerCase();let rows=viewRows().filter(row=>(!q('unique').checked||!row.duplicate)&&(!query||[row.value,row.sourcePageUrl,row.sourceDocumentUrl,row.sourceElement,row.jsonPath,row.rule.name].join(' ').toLowerCase().includes(query)));
      const sort=q('sort').value;if(sort!=='source')rows=rows.slice().sort((a,b)=>sort==='value'?a.value.localeCompare(b.value):sort==='url'?a.sourcePageUrl.localeCompare(b.sourcePageUrl):(a.offset??Infinity)-(b.offset??Infinity));return rows;
    }
    function selectedRows(){return viewRows().filter(row=>state.selected.has(row.id)&&(!q('unique').checked||!row.duplicate));}
    function url(value){try{const target=new URL(value);return /^https?:$/.test(target.protocol)&&!target.username&&!target.password?target.href:'';}catch{return '';}}
    async function save(rows=selectedRows()){if(!state.result)throw Error('Run extraction first.');const saved=await state.io.save(rows,state.result);state.savedCapture=saved.id;q('open-capture').hidden=false;status(saved.error||'Saved '+saved.count+' results to Content captures.'+(state.result.partial?' Extraction scope is partial.':state.result.warnings.length?' Extraction has warnings.':''),saved.error||state.result.partial||state.result.warnings.length?'warning':'success');return saved;}
    function exportRows(format=q('export-format').value,rows=selectedRows(),result=state.result){if(!result)throw Error('Run extraction first.');if(!rows.length)throw Error('Select at least one result.');download(state.io.exportResults(rows,format,q('attribution').checked,result),format);}
    function renderResults(){
      const rows=filteredRows(),list=q('results');list.replaceChildren();q('count').textContent=rows.length+' shown / '+viewRows().length+' results · '+selectedRows().length+' selected · '+viewRows().filter(row=>row.duplicate).length+' duplicates';$('#total').textContent=viewRows().length+' results';
      if(!rows.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=state.result?'No matching extracted values. Check source, rule, stage or result filter.':'Capture a source and Run a rule. Results remain local.';list.append(empty);return;}
      for(const row of rows.slice(0,state.limit)){
        const detail=document.createElement('details');detail.className='wb-row';detail.dataset.resultId=row.id;
        const summary=document.createElement('summary'),check=document.createElement('input');check.type='checkbox';check.checked=state.selected.has(row.id);check.setAttribute('aria-label','Select extracted value');check.onclick=event=>event.stopPropagation();check.onchange=()=>{check.checked?state.selected.add(row.id):state.selected.delete(row.id);q('count').textContent=rows.length+' shown / '+viewRows().length+' results · '+selectedRows().length+' selected';};summary.append(check);
        const href=url(row.value),value=document.createElement(href?'a':'span');value.className='wb-value';value.textContent=(row.value.slice(0,240)+(row.value.length>240?'…':''))||'(empty string)';if(href){value.href=href;value.target='_blank';value.rel='noopener noreferrer';value.onclick=event=>event.stopPropagation();}summary.append(value);
        const small=document.createElement('small');small.textContent=row.valueType+' · '+row.rule.method+(row.duplicate?' · duplicate':'')+(row.valueTruncated?' · truncated':'')+(row.error?' · '+row.error:'');summary.append(small);detail.append(summary);
        const tools=document.createElement('div');tools.className='contentactions';
        function action(label,fn){const button=document.createElement('button');button.className='actionpill';button.textContent=label;button.onclick=()=>safe(fn);tools.append(button);}
        action('Copy',()=>copyText(core.redactText(row.value)));action('Save',()=>save([row]));
        if(href)action('Peek',()=>{const existing=records.find(record=>record.value===href),described=createNousMedia().describe(href,sourceContextURL(),'',false);return showPreview(existing||{type:described?'Video':'Links',value:href,url:true,label:'Extracted URL',source:'Extraction rule · '+row.rule.name,...described},tools);});
        detail.append(tools);
        detail.addEventListener('toggle',()=>{if(!detail.open||detail.dataset.loaded)return;detail.dataset.loaded='true';const basic=document.createElement('div');basic.dataset.nousFeature='basicDetails';const full=document.createElement('div');full.className='contentvalue';full.textContent=row.value;const provenance=document.createElement('p');provenance.className='contentnote';provenance.textContent=row.rule.name+' · '+row.capturedAt+' · '+(row.sourceDocumentUrl||row.sourcePageUrl);basic.append(full,provenance);detail.append(basic);const data=document.createElement('pre');data.className='contentvalue';data.dataset.nousFeature='diagnostics';data.textContent=JSON.stringify(row,null,2);detail.append(data);const address=url(row.sourceDocumentUrl||row.sourcePageUrl);if(address){const a=document.createElement('a');a.textContent='Open source';a.href=address;a.target='_blank';a.rel='noopener noreferrer';detail.append(a);}});
        list.append(detail);
      }
      if(rows.length>state.limit){const more=document.createElement('button');more.className='more';more.textContent='Show '+Math.min(60,rows.length-state.limit)+' more';more.onclick=()=>{state.limit+=60;renderResults();};list.append(more);}
    }
    function sourceContextURL(){return state.source?.baseUrl||contentContext().url;}
    async function captureSource(signal){
      const method=readRule().method,format=method==='jsonpath'?'json':['css','xpath'].includes(method)?'html':undefined;
      const kind=q('source').value;if(kind==='file'&&!state.fileName)throw Error('Load a local text/HTML/JSON file first.');const input={text:q('input').value,name:kind==='file'?state.fileName+(state.fileEdited?' (edited)':''):'Pasted text',selection:state.selection,format};
      state.source=await state.sources.capture(kind,input,signal);state.sourceFormat=format;q('source-note').textContent=state.source.name+' · '+state.source.characters+' characters · '+state.source.documents.length+' document(s) · '+state.source.capturedAt+(state.source.privacyRedacted?' · sensitive values redacted':'')+'. '+(state.source.warnings.join(' ')||'Snapshot only; no assets fetched.');
      q('source-data').textContent=state.source.documents.map(doc=>'SOURCE: '+doc.name+'\n'+doc.text).join('\n\n').slice(0,10000)+(state.source.characters>10000?'\n[Preview limited to 10,000 characters]':'');return state.source;
    }
    async function execute(manual=true,refresh=false){
      stop('Preparing extraction…');const generation=state.generation,abort=new AbortController();state.abort=abort;q('run').disabled=true;q('run').setAttribute('aria-busy','true');q('cancel').disabled=false;
      try{const rule=readRule(),format=rule.method==='jsonpath'?'json':['css','xpath'].includes(rule.method)?'html':undefined;if(refresh||!state.source||state.sourceFormat!==format)await captureSource(abort.signal);const result=await state.engine.run(rule,state.source,{signal:abort.signal});if(generation!==state.generation||!workbenchOpen)return;
        state.result=result;state.stale=false;state.selected=new Set(result.rows.map(row=>row.id));state.limit=60;
        q('stage-view').replaceChildren();for(const [value,label]of [[-1,'Final results'],...result.stages.map(stage=>[stage.index,stage.name+' · '+stage.input+' → '+stage.output])]){const option=document.createElement('option');option.value=String(value);option.textContent=label;q('stage-view').append(option);}q('stage-view').value='-1';
        renderStages();renderResults();const resultStatus=result.partial||result.warnings.length?'warning':result.counts.results?'success':'info';status(result.counts.results+' extracted values · '+result.counts.duplicates+' duplicates'+(result.partial?' · partial':'')+(result.warnings.length?' · '+result.warnings.join(' '):''),resultStatus);
        if(manual)for(const action of result.actions){const rows=result.stages[action.stage].rows,atStage={...result,stages:result.stages.slice(0,action.stage+1)};if(action.op==='save'){const saved=await state.io.save(rows,atStage);state.savedCapture=saved.id;q('open-capture').hidden=false;status(saved.error||'Saved '+saved.count+' results to Content captures.'+(state.result.partial?' Extraction scope is partial.':state.result.warnings.length?' Extraction has warnings.':''),saved.error||state.result.partial||state.result.warnings.length?'warning':'success');}else if(action.op==='export')exportRows(action.format,rows,atStage);}else if(result.actions.length)status('Live results updated. Save/export pipeline actions wait for explicit Run.'+(result.warnings.length?' '+result.warnings.join(' '):''),resultStatus==='warning'?'warning':'info');
      }catch(error){if(generation===state.generation)status(error.name==='AbortError'?'Cancelled.':error.message||String(error),error.name==='AbortError'?'info':'error');}
      finally{if(generation===state.generation){q('run').disabled=false;q('run').setAttribute('aria-busy','false');q('cancel').disabled=true;state.abort=null;}}
    }
    on(q('preset'),'change',()=>{const preset=spec.presets.find(rule=>rule.id===q('preset').value);if(!preset)return;state.standardRuleId=preset.id;q('source').value=preset.source==='pasted'?'visible':preset.source;sourceUI();changed(true);});
    on(q('source'),'change',()=>{sourceUI();changed(true);});
    for(const id of ['name','category','pattern','flags','group','attribute'])on(q(id),'input',()=>changed());
    on(q('method'),'change',()=>{methodUI();changed(true);});on(q('output'),'change',()=>{methodUI();changed();});
    on(q('input'),'input',()=>{if(q('source').value==='file')state.fileEdited=true;changed(true);});on(q('live'),'change',()=>{if(q('live').checked)changed();else stop('Live evaluation paused.');});
    on(q('run'),'click',()=>execute(true));on(q('refresh'),'click',async()=>{stop('Capturing source…');state.stale=true;q('count').textContent='Previous run; source refreshing. Run to update.';q('run').disabled=true;q('run').setAttribute('aria-busy','true');const generation=state.generation,abort=new AbortController();state.abort=abort;q('cancel').disabled=false;try{await captureSource(abort.signal);if(generation===state.generation){status('Source snapshot captured. Run a rule to extract values.'+(state.source.warnings.length?' '+state.source.warnings.join(' '):''),state.source.warnings.length?'warning':'success');if(q('live').checked)execute(false);}}catch(error){if(generation===state.generation)status(error.message,error.name==='AbortError'?'info':'error');}finally{if(generation===state.generation){state.abort=null;q('cancel').disabled=true;q('run').disabled=false;q('run').setAttribute('aria-busy','false');}}});on(q('cancel'),'click',()=>stop());on(q('source-preview'),'click',()=>{q('source-data').hidden=!q('source-data').hidden;});
    on(q('library'),'change',()=>safe(()=>{const rule=[...spec.presets,...state.store.state().rules].find(rule=>rule.id===q('library').value);if(rule)apply(rule);}));
    on(q('new'),'click',()=>apply({...spec.presets[0],id:state.store.id(),name:'New rule',category:'Personal',pattern:'',source:q('source').value,stages:[]}));
    on(q('rule-save'),'click',()=>safe(async()=>{const rule=readRule();if(rule.id.startsWith('builtin.'))rule.id=state.store.id();await state.store.save('rules',rule,state.ruleBase);state.ruleBase=JSON.parse(JSON.stringify(rule));state.draftDirty=false;state.ruleId=rule.id;library();q('library').value=rule.id;q('rule-delete').disabled=false;status(state.store.state().error||(state.store.state().scope==='global'?'Rule saved globally.':'Rule saved for this website only.'),state.store.state().error?'warning':'success');}));
    on(q('rule-copy'),'click',()=>safe(async()=>{const rule=readRule();rule.id=state.store.id();rule.name+=' copy';await state.store.save('rules',rule,null);library();apply(rule);}));
    on(q('rule-delete'),'click',()=>safe(async()=>{await state.store.remove('rules',state.ruleId,state.ruleBase);library();apply(spec.presets[0]);}));
    on(q('stage-add'),'click',()=>{if(state.stages.length>=spec.limits.stages){status('Pipeline stage limit reached.','warning');return;}state.stages.push({op:'trim'});renderStages();changed();});
    on(q('pipeline-library'),'change',()=>{const pipeline=state.store.state().pipelines.find(item=>item.id===q('pipeline-library').value);if(pipeline){state.pipelineId=pipeline.id;state.pipelineBase=JSON.parse(JSON.stringify(pipeline));state.stages=JSON.parse(JSON.stringify(pipeline.stages));q('pipeline-name').value=pipeline.name;renderStages();changed();state.pipelineDirty=false;}});
    on(q('pipeline-name'),'input',()=>{state.pipelineDirty=true;});
    async function savePipeline(duplicate=false){const item={id:!duplicate&&state.pipelineId||state.store.id(),name:(q('pipeline-name').value||'Pipeline')+(duplicate?' copy':''),category:q('category').value||'Personal',stages:state.stages};await state.store.save('pipelines',item,duplicate?null:state.pipelineBase);state.pipelineBase=JSON.parse(JSON.stringify(item));state.pipelineDirty=false;state.pipelineId=item.id;library();status(state.store.state().error||(state.store.state().scope==='global'?'Pipeline saved globally.':'Pipeline saved for this website only.'),state.store.state().error?'warning':'success');}
    on(q('pipeline-save'),'click',()=>safe(()=>savePipeline()));on(q('pipeline-copy'),'click',()=>safe(()=>savePipeline(true)));on(q('pipeline-delete'),'click',()=>safe(async()=>{await state.store.remove('pipelines',state.pipelineId,state.pipelineBase);state.pipelineId='';state.stages=[];library();renderStages();changed();}));
    on(q('config-import'),'click',()=>q('config-file').click());on(q('config-export'),'click',()=>download(state.store.exportConfig(),'json','nous-extraction-rules'));on(q('config-copy'),'click',()=>copyText(state.store.exportConfig()));
    on(q('config-file'),'change',async()=>{const file=q('config-file').files?.[0];if(!file)return;try{if(file.size>spec.limits.configBytes)throw Error('Configuration exceeds 512 KiB.');await state.store.importConfig(await file.text());library();status(state.store.state().error||'Rules and pipelines imported.',state.store.state().error?'warning':'success');}catch(error){status(error.message,error.name==='AbortError'?'info':'error');}finally{q('config-file').value='';}});
    on(q('file-button'),'click',()=>q('file').click());on(q('file'),'change',async()=>{const file=q('file').files?.[0];if(!file)return;try{if(file.size>spec.limits.input)throw Error('Local file exceeds 512 KiB.');state.fileName=file.name;state.fileEdited=false;const text=await file.text();if(text.includes('\u0000'))throw Error('Binary files are unsupported; import UTF-8 text/HTML/JSON.');q('input').value=text;changed(true);status('File loaded locally. Run to extract.','success');}catch(error){status(error.message,error.name==='AbortError'?'info':'error');}finally{q('file').value='';}});
    for(const id of ['search','unique','sort'])on(q(id),id==='search'?'input':'change',()=>{state.limit=60;renderResults();});
    on(q('stage-view'),'change',()=>{state.selected=new Set(viewRows().map(row=>row.id));state.limit=60;renderResults();});on(q('select-all'),'click',()=>{for(const row of filteredRows())state.selected.add(row.id);renderResults();});on(q('select-none'),'click',()=>{state.selected.clear();renderResults();});
    on(q('copy'),'click',()=>safe(()=>{if(!selectedRows().length)throw Error('Select at least one result.');copyText(state.io.exportResults(selectedRows(),'text',false,state.result));}));on(q('save'),'click',()=>safe(()=>save()));on(q('export'),'click',()=>safe(()=>exportRows()));
    on(q('open-capture'),'click',()=>{if(adapters.openCapture)return safe(()=>adapters.openCapture(state.savedCapture));setWorkbenchView(false,false);setContentView(true);contentSelection=state.savedCapture;contentTechnical=true;$('#content-technical').checked=true;refreshContentHistory();$('#content-history').value=state.savedCapture;$('#content-category').value='all';renderContent();});
    on(document,'visibilitychange',()=>{if(document.hidden&&workbenchOpen)stop('Paused while document is hidden.');});
    state.setMode=mode=>{if(mode===state.mode)return;state.mode=mode;stop(null);q('preset').value=state.standardRuleId;status('Results and draft retained. Run '+(mode==='standard'?q('preset').selectedOptions[0].textContent:'the current rule')+' to update.');};
    const unsubscribeLibrary=state.store.subscribe(()=>{library();const saved=state.store.state().rules.find(rule=>rule.id===state.ruleId);if(saved&&!state.draftDirty&&JSON.stringify(saved)!==JSON.stringify(state.ruleBase)){apply(saved);status('Saved rule updated from another Nous instance.');}else if(!saved&&state.ruleBase&&!state.draftDirty){apply(spec.presets[0]);status('Rule removed in another Nous instance.');}const pipeline=state.store.state().pipelines.find(item=>item.id===state.pipelineId);if(pipeline&&!state.pipelineDirty&&JSON.stringify(pipeline)!==JSON.stringify(state.pipelineBase)){state.pipelineBase=JSON.parse(JSON.stringify(pipeline));state.stages=JSON.parse(JSON.stringify(pipeline.stages));q('pipeline-name').value=pipeline.name;renderStages();}else if(!pipeline&&state.pipelineId&&!state.pipelineDirty){state.pipelineId='';state.pipelineBase=null;state.stages=[];renderStages();}});
    state.resumeFocus=()=>{if(state.pendingStages){state.pendingStages=false;renderStages();}};
    state.stop=stop;state.render=renderResults;state.destroy=()=>{unsubscribeLibrary();stop(null);state.engine.destroy();state.source=null;state.result=null;state.selection=null;q('input').value='';q('source-data').textContent='';};state.execute=execute;
    library();apply(spec.presets[0]);if(!interfaceVisible('ruleEditor')){q('source').value='visible';sourceUI();}return state;
  }

  pixelTheme=createNousPixelTheme(window,$('.dock'));view(frameView);initializePressFeedback();workbenchController=createWorkbenchController({openCapture:id=>relay('capture',{id})});
  const embedded=window.top!==window;let focusRequest=0;
  focusEditor=createNousFocusEditor({window,root,dock:$('.dock'),externalViewport:embedded,enabled:()=>frameView.focusEditor??nousFocusEditorDefault(window),change(active){const request=++focusRequest;if(!active)workbenchController.resumeFocus();if(embedded)relay('focus',{active}).then(geometry=>{if(request===focusRequest&&active&&focusEditor.active())focusEditor.remoteViewport(geometry);}).catch(()=>{});}});
  const total=$('#total'),counts=new MutationObserver(()=>relay('count',{count:parseInt(total.textContent)||0}).catch(()=>{}));counts.observe(total,{childList:true,characterData:true,subtree:true});
  function receive(message,sender){if(sender?.id!==api.runtime.id||message?.channel!=='nous-private-workbench-view'||message.session!==identity.session)return false;viewEpoch++;if(message.event==='pause'||message.event==='closed')workbenchController.stop('Source inspection paused; saved rules remain available.');view(message.view);return false;}
  on(document,'keydown',event=>{if(event.key==='Escape'&&!event.isComposing){event.preventDefault();relay('escape').catch(()=>{});}});
  api.runtime.onMessage.addListener(receive);view(await relay('context'));addEventListener('pagehide',()=>{viewEpoch++;if(viewFrame)cancelAnimationFrame(viewFrame);focusEditor.destroy();pixelTheme.destroy();counts.disconnect();api.runtime.onMessage.removeListener(receive);workbenchController.destroy();workbenchLibrary.destroy();platformContext.destroy();baseCore.destroy();controller.abort();for(const timer of timers)clearTimeout(timer);for(const url of downloads)URL.revokeObjectURL(url);},{once:true});
})().catch(error=>{const note=document.createElement('p');note.textContent=error.message;document.body.replaceChildren(note);});
