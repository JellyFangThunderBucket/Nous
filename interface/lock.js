/* Interaction shield, not a security boundary or a pause of the host's scripts. */
function createNousInspectionLock(options){
  const win=options.window,shield=options.shield,host=options.host;let life=null,locked=false;
  const owns=event=>{const path=event.composedPath();return path.includes(host)&&!path.includes(shield);};
  function block(event){if(!locked||owns(event))return;if(event.type==='keydown'&&event.key==='Escape')set(false);if(options.isPicking?.()&&((win.PointerEvent&&event.type==='pointerdown')||(!win.PointerEvent&&event.type==='touchstart'))){const touch=event.touches?.[0]||event;options.pick?.(targetAtPoint(touch.clientX,touch.clientY));}if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();if(locked&&['focusin','keydown','beforeinput'].includes(event.type))options.focus?.();}
  function targetAtPoint(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y))return null;let doc=win.document,node=doc.elementsFromPoint(x,y).find(n=>n!==host);for(let depth=0;node&&depth<8;depth++){
      const shadow=node.shadowRoot;let deeper;try{deeper=shadow?.elementFromPoint?.(x,y);}catch{}if(deeper&&deeper!==node){node=deeper;continue;}
      if(!/^(iframe|frame)$/.test(node.localName))break;let inner;try{inner=node.contentDocument;}catch{}if(!inner?.documentElement)break;const r=node.getBoundingClientRect(),scaleX=node.offsetWidth?r.width/node.offsetWidth:1,scaleY=node.offsetHeight?r.height/node.offsetHeight:1;x=(x-r.left)/scaleX-node.clientLeft;y=(y-r.top)/scaleY-node.clientTop;node=inner.elementsFromPoint(x,y)[0]||node;doc=inner;
    }return node;
  }
  function set(value){value=!!value;if(value===locked)return;locked=value;shield.hidden=!locked;life?.abort();life=null;if(locked){life=new win.AbortController();for(const type of ['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove','click','dblclick','contextmenu','wheel','keydown','keyup','beforeinput','dragstart','selectstart','focusin'])win.addEventListener(type,block,{capture:true,passive:false,signal:life.signal});}options.onChange?.(locked);}
  return {set,active:()=>locked,destroy(){set(false);life?.abort();life=null;}};
}
  let inspectionLock=null;
  function setInspectionLock(active){
    if(active&&!interfaceVisible('inspectionLock'))return;
    if(!inspectionLock)inspectionLock=createNousInspectionLock({window,host,shield:$('#inspection-shield'),focus:()=>$('#inspection-lock').focus({preventScroll:true}),isPicking:()=>elementsController?.isPicking(),pick:node=>elementsController?.pickLocked(node),onChange:locked=>{const button=$('#inspection-lock');button.setAttribute('aria-pressed',String(locked));button.setAttribute('aria-label',locked?'Unlock page interaction':'Lock page interaction');button.title=locked?'Inspection lock on · tap to unlock':'Inspection lock · block page interaction';button.innerHTML=icon(locked?'lock':'unlock');$('.dock').classList.toggle('page-locked',locked);}});
    inspectionLock.set(active);if(active)$('#inspection-lock').focus({preventScroll:true});
  }
