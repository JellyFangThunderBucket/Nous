function createNousTapXray(options={}){
  const win=options.window||window,doc=options.document||win.document,G=nousTapGeometry(),SELECTOR='a[href],button,input,select,textarea,[role="button"],[onclick],[tabindex]:not([tabindex="-1"])';
  if(!doc.documentElement||!doc.defaultView)throw Error('X-Ray needs an accessible live document.');
  const owned=!options.host,host=options.host||doc.createElement('div');
  if(owned){const previous=doc.getElementById('nous-tap-xray');if(previous){previous.dispatchEvent(new win.Event('nous:xray:close'));return {destroy(){},toggle(){},state:()=>({active:false})};}host.id='nous-tap-xray';host.attachShadow({mode:'open'});}
  const savedStyle=host.style.cssText,root=options.root||host.shadowRoot,parent=options.parent||root;
  if(!root||parent.getRootNode()!==root&&parent!==root)throw Error('X-Ray needs its own Shadow DOM surface.');
  host.style.cssText='all:initial!important;display:block!important;position:fixed!important;inset:0!important;width:auto!important;height:auto!important;pointer-events:none!important;z-index:2147483647!important;';
  const style=doc.createElement('style');style.textContent=NOUS_TAP_XRAY_STYLE;
  const layer=doc.createElement('div');layer.className='nous-xray';layer.setAttribute('aria-label','Hit-Box and Tap-Trap X-Ray');
  const audit=doc.createElement('canvas'),effects=doc.createElement('canvas');for(const canvas of [audit,effects])canvas.setAttribute('aria-hidden','true');layer.append(audit,effects);
  const summary=doc.createElement('div');summary.className='nous-xray-summary';summary.setAttribute('role','status');summary.setAttribute('aria-live','polite');
  const toast=doc.createElement('div');toast.className='nous-xray-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
  const bar=doc.createElement('div');bar.className='nous-xray-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Tap target audit controls');
  layer.append(summary,toast,bar);parent.append(style,layer);if(owned)doc.documentElement.append(host);
  const flags={targets:true,overlaps:true,taps:true},buttons={},contexts=new Map(),roots=new Map(),ids=new WeakMap(),removers=[],timers=new Set(),limits=new Set();
  const MAX={nodes:20000,candidates:3000,visible:400,fragments:8,boxes:800,frames:8,roots:80,probes:100};
  let active=true,raf=0,rescanTimer=0,job=null,pendingScan=false,serial=0,records=[],styles=new WeakMap(),dirty=true,ripples=[],latest={targets:[],ghosts:[],pairs:[],partial:false},stats={framesBlocked:0},frameCount=0,view={left:0,top:0,width:1,height:1},pixelScale=1,paintCount=0;
  const now=()=>win.performance?.now?.()||Date.now(),parentOf=el=>el?.parentElement||el?.getRootNode?.().host||null;
  const ours=node=>{for(let n=node,depth=0;n&&depth++<80;n=parentOf(n))if(n===host||n===root||n===layer)return true;return node===root;};
  const contains=(a,b)=>{for(let n=b,depth=0;n&&depth++<80;n=parentOf(n))if(n===a)return true;return false;};
  const related=(a,b)=>contains(a,b)||contains(b,a);
  function css(el){if(!styles.has(el))styles.set(el,el.ownerDocument.defaultView.getComputedStyle(el));return styles.get(el);}
  const explicit=el=>!!el?.matches?.(SELECTOR);
  function owner(el){
    let fallback=null,chain=css(el).cursor==='pointer';for(let n=el,depth=0;n&&depth++<64;n=parentOf(n)){if(ours(n))return null;if(explicit(n))return n;if(chain&&css(n).cursor==='pointer')fallback=n;else chain=false;}return fallback;
  }
  function name(el){if(!el)return 'unavailable';const id=el.id?'#'+el.id.slice(0,80):'',classes=(el.getAttribute('class')||'').trim().split(/\s+/).filter(Boolean).slice(0,2).map(c=>'.'+c.slice(0,40)).join('');return '<'+el.localName+(id||classes)+'>';}
  const key=el=>{if(!ids.has(el))ids.set(el,++serial);return ids.get(el);};
  function listen(target,event,fn,config,bucket=removers){const remove=target.removeEventListener.bind(target);target.addEventListener(event,fn,config);const off=()=>{try{remove(event,fn,config);}catch{}};bucket.push(off);return off;}
  function later(fn,ms){const id=win.setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;}
  function request(){if(active&&!doc.hidden&&!raf)raf=win.requestAnimationFrame(tick);}
  function invalidate(){dirty=true;request();}
  function queueScan(){dirty=true;if(!rescanTimer)rescanTimer=later(()=>{rescanTimer=0;if(job)pendingScan=true;else begin();},120);request();}
  function setupContext(page,frames){
    let c=contexts.get(page);if(c){c.frames=frames;c.seen=true;return c;}
    c={doc:page,win:page.defaultView,frames,seen:true,visible:new Set(),known:new WeakSet(),observed:new Set(),off:[],tapOff:null,io:null,ro:null,pointerType:page.defaultView.PointerEvent?'pointerdown':'touchstart'};contexts.set(page,c);
    try{if(c.win.IntersectionObserver)c.io=new c.win.IntersectionObserver(entries=>{for(const e of entries){c.known.add(e.target);e.isIntersecting?c.visible.add(e.target):c.visible.delete(e.target);}invalidate();},{rootMargin:'200px'});}catch{}
    try{if(c.win.ResizeObserver){c.ro=new c.win.ResizeObserver(invalidate);c.ro.observe(page.documentElement);if(page.body)c.ro.observe(page.body);}}catch{}
    listen(c.win,'scroll',invalidate,{capture:true,passive:true},c.off);listen(c.win,'resize',queueScan,{passive:true},c.off);listen(page,'load',queueScan,{capture:true,passive:true},c.off);
    if(c.win.visualViewport)for(const event of ['scroll','resize'])listen(c.win.visualViewport,event,event==='resize'?queueScan:invalidate,{passive:true},c.off);
    if(page===doc){listen(page,'visibilitychange',()=>{if(doc.hidden){if(raf)win.cancelAnimationFrame(raf);raf=0;ripples=[];}else queueScan();},{passive:true},c.off);listen(c.win,'pagehide',()=>destroy('pagehide'),{once:true,passive:true},c.off);}
    setTap(c);return c;
  }
  function watchRoot(scope,c){
    let item=roots.get(scope);if(item){item.seen=true;return;}
    item={seen:true,observer:null,off:[]};roots.set(scope,item);
    if(c.win.MutationObserver){item.observer=new c.win.MutationObserver(changes=>{if(changes.some(change=>!ours(change.target)&&(change.type==='attributes'||Array.from(change.addedNodes).concat(Array.from(change.removedNodes)).some(n=>n.nodeType===1&&!ours(n)))))queueScan();});item.observer.observe(scope,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden','href','role','onclick','tabindex','disabled','type']});}
    if(scope.nodeType===11)listen(scope,'scroll',invalidate,{capture:true,passive:true},item.off);
  }
  function setTap(c){if(c.tapOff){c.tapOff();c.tapOff=null;}if(flags.taps){const event=c.pointerType,fn=e=>tap(e,c),remove=c.doc.removeEventListener.bind(c.doc);c.doc.addEventListener(event,fn,{capture:true,passive:true});c.tapOff=()=>{try{remove(event,fn,{capture:true});}catch{}};}}
  function discardContext(c){c.tapOff?.();c.off.forEach(fn=>fn());c.io?.disconnect();c.ro?.disconnect();c.observed.clear();c.visible.clear();}
  function begin(){
    if(!active)return;limits.clear();stats={framesBlocked:0,nodes:0};frameCount=0;for(const c of contexts.values())c.seen=false;for(const r of roots.values())r.seen=false;
    const c=setupContext(doc,[]);job={queue:[{root:doc.documentElement,c}],scopes:1,walker:null,current:null,scope:null,records:[]};watchRoot(doc.documentElement,c);request();
  }
  function addRecord(el,c,kind){if(job.records.length>=MAX.candidates){limits.add('candidate limit');return;}job.records.push({el,c,kind,key:key(el)});}
  function scanSlice(){
    const until=now()+4;let steps=0;
    while(job&&(steps++<100&&now()<until)){
      if(!job.walker){const scope=job.queue.shift();if(!scope){finishScan();break;}job.scope=scope;job.walker=scope.c.doc.createTreeWalker(scope.root,1);job.current=scope.root.nodeType===1?scope.root:job.walker.nextNode();watchRoot(scope.root,scope.c);}
      const el=job.current;if(!el){job.walker=null;continue;}
      if(++stats.nodes>MAX.nodes){limits.add('node limit');job.queue=[];finishScan();break;}
      if(!ours(el))try{
        const s=css(el);if(explicit(el)||s.cursor==='pointer'&&owner(el)===el)addRecord(el,job.scope.c,'target');
        else if(s.pointerEvents!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'&&Number.parseFloat(s.zIndex)>0&&(Number(s.opacity)===0||G.transparent(s.backgroundColor)))addRecord(el,job.scope.c,'ghost');
        if(el.shadowRoot){if(job.scopes>=MAX.roots)limits.add('root limit');else{job.scopes++;job.queue.push({root:el.shadowRoot,c:job.scope.c});}}
        if(el.matches('iframe,frame')&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0){if(frameCount++>=MAX.frames)limits.add('frame limit');else{let child;try{child=el.contentDocument;}catch{}if(child?.documentElement&&child.defaultView){const c=setupContext(child,[...job.scope.c.frames,el]);job.queue.push({root:child.documentElement,c});}else stats.framesBlocked++;}}
      }catch{limits.add('inaccessible element');}
      job.current=job.walker.nextNode();
    }
  }
  function finishScan(){
    if(!job)return;records=job.records;job=null;const perContext=new Map();for(const r of records){if(!perContext.has(r.c))perContext.set(r.c,new Set());perContext.get(r.c).add(r.el);}
    for(const [page,c]of contexts){if(!c.seen){discardContext(c);contexts.delete(page);continue;}const next=perContext.get(c)||new Set();for(const el of c.observed)if(!next.has(el)){c.io?.unobserve(el);c.ro?.unobserve(el);c.visible.delete(el);}for(const el of next)if(!c.observed.has(el)){c.io?.observe(el);c.ro?.observe(el);}c.observed=next;}
    for(const [scope,r]of roots)if(!r.seen){r.observer?.disconnect();r.off.forEach(fn=>fn());roots.delete(scope);}dirty=true;if(pendingScan){pendingScan=false;queueScan();}
  }
  function visibility(el,allowTransparent){
    const own=css(el);if(own.visibility==='hidden'||own.visibility==='collapse')return false;
    let depth=0;for(let n=el;n;n=parentOf(n)){if(++depth>64){limits.add('ancestry limit');return false;}const s=css(n);if(s.display==='none'||s.contentVisibility==='hidden'||n.hasAttribute('hidden')||!allowTransparent&&Number(s.opacity)===0)return false;}return true;
  }
  function localClip(el,r,allowTransparent){
    if(!visibility(el,allowTransparent))return null;let out=r;
    for(let p=parentOf(el),depth=0;p&&depth++<64;p=parentOf(p)){const s=css(p);if(/hidden|clip|auto|scroll/.test(s.overflowX+' '+s.overflowY)){const b=p.getBoundingClientRect(),sx=p.offsetWidth?b.width/p.offsetWidth:1,sy=p.offsetHeight?b.height/p.offsetHeight:1,clip={left:/hidden|clip|auto|scroll/.test(s.overflowX)?b.left+(p.clientLeft||0)*sx:-Infinity,right:/hidden|clip|auto|scroll/.test(s.overflowX)?b.left+((p.clientLeft||0)+p.clientWidth)*sx:Infinity,top:/hidden|clip|auto|scroll/.test(s.overflowY)?b.top+(p.clientTop||0)*sy:-Infinity,bottom:/hidden|clip|auto|scroll/.test(s.overflowY)?b.top+((p.clientTop||0)+p.clientHeight)*sy:Infinity};out=G.clip(out,clip);}}
    return out.width&&out.height?out:null;
  }
  function globalBox(el,r,c,allowTransparent=false){
    let out=localClip(el,G.box(r),allowTransparent);if(!out)return null;const childView={left:0,top:0,right:c.win.innerWidth,bottom:c.win.innerHeight};out=G.clip(out,childView);
    for(const frame of c.frames.slice().reverse()){out=G.clip(out,{left:0,top:0,right:frame.clientWidth,bottom:frame.clientHeight});const b=frame.getBoundingClientRect(),sx=frame.offsetWidth?b.width/frame.offsetWidth:1,sy=frame.offsetHeight?b.height/frame.offsetHeight:1;out=G.box({left:b.left+(frame.clientLeft||0)*sx+out.left*sx,top:b.top+(frame.clientTop||0)*sy+out.top*sy,right:b.left+(frame.clientLeft||0)*sx+out.right*sx,bottom:b.top+(frame.clientTop||0)*sy+out.bottom*sy});out=localClip(frame,out,allowTransparent);if(!out)return null;}
    out=G.clip(out,{left:view.left,top:view.top,right:view.left+view.width,bottom:view.top+view.height});return out.width>0&&out.height>0?out:null;
  }
  function stackAt(x,y,page=doc,depth=0,seen=new Set()){
    if(depth>6){limits.add('hit-stack depth limit');return [];}if(typeof page.elementsFromPoint!=='function')limits.add('hit-stack API unavailable');let list=[];try{list=page.elementsFromPoint?.(x,y)||[page.elementFromPoint?.(x,y)];}catch{return [];}
    const out=[];for(const el of list){if(!el||ours(el)||seen.has(el))continue;seen.add(el);
      try{if(el.shadowRoot?.elementsFromPoint)out.push(...stackAt(x,y,el.shadowRoot,depth+1,seen));if(el.matches('iframe,frame')){const child=el.contentDocument,b=el.getBoundingClientRect(),sx=el.offsetWidth?b.width/el.offsetWidth:1,sy=el.offsetHeight?b.height/el.offsetHeight:1;if(child)out.push(...stackAt((x-b.left)/sx-(el.clientLeft||0),(y-b.top)/sy-(el.clientTop||0),child,depth+1,seen));}}catch{}
      out.push(el);if(out.length>=64)break;
    }return out.slice(0,64);
  }
  function updateGeometry(){
    for(const reason of ['visible target limit','box limit','proximity limit','overlay probe limit','overlay limit','overlay candidate limit','inaccessible geometry','ancestry limit','fragment limit'])limits.delete(reason);
    const targets=[],ghosts=[];let boxes=0,visible=0;
    for(const r of records){if(!r.el.isConnected||r.c.io&&r.c.known.has(r.el)&&!r.c.visible.has(r.el))continue;try{
      if(r.kind==='target'){
        if(visible>=MAX.visible){limits.add('visible target limit');continue;}
        const s=css(r.el);if(!explicit(r.el)&&!(s.cursor==='pointer'&&owner(r.el)===r.el))continue;
        let rects=r.el.getClientRects(),range;if(!rects.length&&s.display==='contents'){range=r.c.doc.createRange();range.selectNodeContents(r.el);rects=range.getClientRects();}if(rects.length>MAX.fragments)limits.add('fragment limit');
        const fragments=[];for(let i=0;i<Math.min(rects.length,MAX.fragments);i++){const rect=globalBox(r.el,rects[i],r.c);if(rect&&!fragments.some(f=>f.left===rect.left&&f.top===rect.top&&f.width===rect.width&&f.height===rect.height))fragments.push(rect);}range?.detach?.();
        if(fragments.length){if(++visible>MAX.visible){limits.add('visible target limit');continue;}for(const rect of fragments){if(++boxes>MAX.boxes){limits.add('box limit');break;}targets.push({...r,rect,pass:G.passes(rect)});}}
      }else{if(ghosts.length>=128){limits.add('overlay candidate limit');continue;}const s=css(r.el);if(explicit(r.el)||s.cursor==='pointer'||s.pointerEvents==='none'||Number.parseFloat(s.zIndex)<=0||!(Number(s.opacity)===0||G.transparent(s.backgroundColor)))continue;const rect=globalBox(r.el,r.el.getBoundingClientRect(),r.c,true);if(rect)ghosts.push({...r,rect});}
    }catch{limits.add('inaccessible geometry');}}
    const near=flags.overlaps?G.nearby(targets,{related:(a,b)=>related(a.el,b.el)}):{pairs:[],limited:false};if(near.limited)limits.add('proximity limit');
    const overlays=[];let probes=0;
    if(flags.overlaps)for(const ghost of ghosts){const coverage=ghost.rect.width*ghost.rect.height/(view.width*view.height);let trapped=null;
      if(coverage<=.25&&probes<MAX.probes)for(const target of targets){const intersection=G.clip(ghost.rect,target.rect);if(!intersection.width||!intersection.height||related(ghost.el,target.el))continue;if(++probes>MAX.probes){limits.add('overlay probe limit');break;}const stack=stackAt(intersection.left+intersection.width/2,intersection.top+intersection.height/2),a=stack.findIndex(el=>contains(ghost.el,el)),b=stack.findIndex(el=>contains(target.el,el));if(a>=0&&b>=0&&a<b){trapped=target;break;}}
      if(probes>=MAX.probes)limits.add('overlay probe limit');if(coverage>.25||trapped)overlays.push({...ghost,coverage,trapped});if(overlays.length>=64){limits.add('overlay limit');break;}
    }
    latest={targets,ghosts:overlays,pairs:near.pairs,partial:limits.size>0||stats.framesBlocked>0,comparisons:near.comparisons||0};
    const n=new Set(targets.map(t=>t.key)).size,small=new Set(targets.filter(t=>!t.pass).map(t=>t.key)).size,text=(job?'Scanning · ':'')+n+' targets · '+small+' small · '+near.pairs.length+' near · '+overlays.length+' overlays'+(latest.partial?' · partial':'')+(stats.framesBlocked?' · '+stats.framesBlocked+' frames inaccessible':'');if(summary.textContent!==text)summary.textContent=text;summary.title=[...limits].join(', ');options.onUpdate?.(state());
  }
  function resize(){
    const viewport=win.visualViewport;view={left:viewport?.offsetLeft||0,top:viewport?.offsetTop||0,width:viewport?.width||win.innerWidth,height:viewport?.height||win.innerHeight};
    const b=host.getBoundingClientRect();layer.style.left=(view.left-b.left)+'px';layer.style.top=(view.top-b.top)+'px';layer.style.width=view.width+'px';layer.style.height=view.height+'px';
    pixelScale=Math.min(win.devicePixelRatio||1,2,Math.sqrt(2097152/(view.width*view.height)));
    for(const c of [audit,effects]){const width=Math.max(1,Math.round(view.width*pixelScale)),height=Math.max(1,Math.round(view.height*pixelScale));if(c.width!==width||c.height!==height){c.width=width;c.height=height;dirty=true;}}
  }
  const local=p=>({x:p.x-view.left,y:p.y-view.top});
  function outline(ctx,r,color,dash=[]){ctx.strokeStyle=color;ctx.fillStyle=color+'18';ctx.lineWidth=1.5;ctx.setLineDash(dash);ctx.fillRect(r.left-view.left,r.top-view.top,r.width,r.height);ctx.strokeRect(r.left-view.left+.75,r.top-view.top+.75,Math.max(0,r.width-1.5),Math.max(0,r.height-1.5));}
  function label(ctx,text,r,color){ctx.font='9px -apple-system,BlinkMacSystemFont,sans-serif';const w=Math.min(view.width-4,ctx.measureText(text).width+6),x=Math.max(2,Math.min(r.left-view.left,view.width-w-2)),y=Math.max(2,Math.min(r.top-view.top-13,view.height-14));ctx.setLineDash([]);ctx.fillStyle='#102d25ed';ctx.fillRect(x,y,w,12);ctx.fillStyle=color;ctx.fillText(text,x+3,y+9);}
  function drawAudit(){const ctx=audit.getContext('2d');if(!ctx)return;ctx.setTransform(pixelScale,0,0,pixelScale,0,0);ctx.clearRect(0,0,view.width,view.height);
    if(flags.targets)for(const t of latest.targets){const color=t.pass?'#23a766':Math.min(t.rect.width,t.rect.height)<24?'#ef5968':'#db951e';outline(ctx,t.rect,color);if(!t.pass)label(ctx,G.size(t.rect),t.rect,t.pass?'#b8f7ce':'#ffdb98');}
    if(flags.overlaps){const marked=new Set();for(const pair of latest.pairs){for(const item of [pair.a,pair.b])if(!marked.has(item)){marked.add(item);outline(ctx,item.rect,'#ef5968',[3,3]);}const a=local(pair.from),b=local(pair.to);ctx.strokeStyle='#ef5968';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}for(const ghost of latest.ghosts){outline(ctx,ghost.rect,'#da60f5',[5,3]);label(ctx,'Overlay? '+name(ghost.el),ghost.rect,'#f1bbff');}}
    ctx.setLineDash([]);paintCount++;
  }
  function drawRipples(time){const ctx=effects.getContext('2d');if(!ctx)return;ctx.setTransform(pixelScale,0,0,pixelScale,0,0);ctx.clearRect(0,0,view.width,view.height);ripples=ripples.filter(r=>time-r.at<550);for(const r of ripples){const progress=Math.min(1,(time-r.at)/550),p=local(r);ctx.beginPath();ctx.strokeStyle='rgba(255,85,106,'+(1-progress)+')';ctx.lineWidth=2;ctx.arc(p.x,p.y,8+28*progress,0,Math.PI*2);ctx.stroke();}}
  function tick(){raf=0;if(!active||doc.hidden)return;styles=new WeakMap();resize();if(job)scanSlice();if(dirty){dirty=false;updateGeometry();drawAudit();}if(ripples.length)drawRipples(now());if(job||ripples.length)request();}
  function tap(event,c){
    if(!active||!flags.taps||event.composedPath?.().some(ours))return;const point=event.touches?.[0]||event;if(!Number.isFinite(point.clientX)||!Number.isFinite(point.clientY))return;
    let x=point.clientX,y=point.clientY;for(const frame of c.frames.slice().reverse()){const b=frame.getBoundingClientRect(),sx=frame.offsetWidth?b.width/frame.offsetWidth:1,sy=frame.offsetHeight?b.height/frame.offsetHeight:1;x=b.left+((frame.clientLeft||0)+x)*sx;y=b.top+((frame.clientTop||0)+y)*sy;}
    styles=new WeakMap();const stack=stackAt(x,y),actual=event.composedPath?.().find(n=>n?.nodeType===1&&!ours(n))||event.target,top=actual?.nodeType===1?actual:stack[0];if(!top||ours(top))return;
    let topOwner=null;try{topOwner=owner(top);}catch{}let under=null;for(const el of stack){let target;try{target=owner(el);}catch{}if(target&&target!==topOwner&&!related(top,target)){under=target;break;}}
    const z=el=>{try{return css(el).zIndex;}catch{return 'unavailable';}};toast.textContent='Hit '+name(top)+' · z-index '+z(top)+(topOwner&&topOwner!==top?'\nTarget '+name(topOwner):'')+(under?'\nUnder '+name(under)+' · z-index '+z(under):typeof doc.elementsFromPoint==='function'?'\nUnder: no other interactive target exposed':'\nUnder: unavailable (hit-stack API)');toast.dataset.trap=String(!!under);toast.dataset.visible='true';
    const px=Math.max(8,Math.min(x-view.left+12,view.width-180)),py=y-view.top<view.height/2?Math.min(view.height-110,y-view.top+24):Math.max(8,y-view.top-86);toast.style.left=px+'px';toast.style.top=py+'px';
    if(toast._timer){win.clearTimeout(toast._timer);timers.delete(toast._timer);}toast._timer=later(()=>{toast.dataset.visible='false';},2600);
    dirty=true;ripples.push({x,y,at:now()});if(ripples.length>6)ripples.shift();layer.dataset.lastX=String(x);layer.dataset.lastY=String(y);request();
  }
  function toggle(flag){if(!Object.prototype.hasOwnProperty.call(flags,flag)){destroy('toggle');return;}flags[flag]=!flags[flag];buttons[flag].setAttribute('aria-pressed',String(flags[flag]));if(flag==='taps'){for(const c of contexts.values())setTap(c);if(!flags.taps){ripples=[];effects.getContext('2d')?.clearRect(0,0,effects.width,effects.height);toast.dataset.visible='false';}}dirty=true;if(flags[flag]&&flag!=='taps')queueScan();request();}
  for(const [flag,text]of [['targets','Targets'],['overlaps','Overlaps'],['taps','Tap X-Ray'],['close','Close']]){const button=doc.createElement('button');button.type='button';button.textContent=text;button.dataset.action=flag;if(flag!=='close')button.setAttribute('aria-pressed','true');listen(button,'click',event=>{event.stopPropagation();flag==='close'?destroy('close'):toggle(flag);});bar.append(button);buttons[flag]=button;}
  for(const event of ['pointerdown','touchstart'])listen(bar,event,e=>e.stopPropagation(),{passive:true});
  listen(doc,'keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();destroy('close');}},{capture:true});listen(host,'nous:xray:close',()=>destroy('toggle'));
  function state(){return {active,flags:{...flags},scanning:!!job,targets:new Set(latest.targets.map(t=>t.key)).size,small:new Set(latest.targets.filter(t=>!t.pass).map(t=>t.key)).size,pairs:latest.pairs.length,overlays:latest.ghosts.length,partial:limits.size>0||stats.framesBlocked>0,reasons:[...limits],...stats,paintCount,boxes:latest.targets.map(t=>({key:t.key,name:name(t.el),...t.rect,pass:t.pass})),ghosts:latest.ghosts.map(t=>({name:name(t.el),...t.rect,coverage:t.coverage,trapped:t.trapped?name(t.trapped.el):''})),connections:latest.pairs.map(p=>({a:p.a.key,b:p.b.key,distance:p.distance,from:p.from,to:p.to}))};}
  function destroy(reason='close'){
    if(!active)return;active=false;if(raf)win.cancelAnimationFrame(raf);raf=0;timers.forEach(id=>win.clearTimeout(id));timers.clear();for(const c of contexts.values())discardContext(c);contexts.clear();for(const r of roots.values()){r.observer?.disconnect();r.off.forEach(fn=>fn());}roots.clear();removers.forEach(fn=>fn());removers.length=0;job=null;records=[];ripples=[];latest={targets:[],ghosts:[],pairs:[]};styles=new WeakMap();for(const canvas of [audit,effects])canvas.width=canvas.height=0;layer.remove();style.remove();if(owned)host.remove();else host.style.cssText=savedStyle;options.onDestroy?.(reason);
  }
  try{resize();begin();buttons.targets.focus({preventScroll:true});return {destroy,toggle,refresh:queueScan,invalidate,state};}catch(error){destroy('initialization-error');throw error;}
}
