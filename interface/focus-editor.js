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
