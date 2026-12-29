/* Fixed local actions only. No commands are read from inspected pages or imports. */
function createNousCommands(options){
  const win=options.window,doc=win.document,root=options.root,dock=options.dock,life=new win.AbortController();
  const layer=doc.createElement('section'),card=doc.createElement('section'),art=doc.createElement('div'),header=doc.createElement('header'),input=doc.createElement('input'),close=doc.createElement('button'),list=doc.createElement('div'),footer=doc.createElement('footer');
  let items=[],selected=-1,returnFocus=null,returnRange=null,dead=false;
  layer.className='commandlayer';layer.hidden=true;layer.tabIndex=-1;layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Nous quick actions');
  card.className='commandsheet';art.className='commandart';art.setAttribute('aria-hidden','true');
  input.type='search';input.maxLength=128;input.autocomplete='off';input.spellcheck=false;input.placeholder='Find an action…';input.setAttribute('aria-label','Find a Nous action');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','nous-command-list');
  close.type='button';close.className='iconbutton';close.textContent='×';close.setAttribute('aria-label','Close quick actions');
  list.id='nous-command-list';list.className='commandlist';list.setAttribute('role','listbox');list.setAttribute('aria-label','Quick actions');
  footer.className='commandfoot';footer.textContent='↑ ↓ Move · Enter Select · Esc Close';header.append(input,close);card.append(art,header,list,footer);layer.append(card);dock.append(layer);
  const on=(node,type,fn,extra={})=>node.addEventListener(type,fn,{...extra,signal:life.signal});
  const active=()=>!layer.hidden;
  const usable=()=>items.map((item,index)=>({item,index})).filter(({item})=>!item.disabled);
  function choose(index){selected=index;for(const node of list.querySelectorAll('[role=option]'))node.setAttribute('aria-selected',String(Number(node.dataset.index)===selected));const row=list.querySelector('[data-index="'+selected+'"]');if(row){input.setAttribute('aria-activedescendant',row.id);if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;}else input.removeAttribute('aria-activedescendant');}
  function syncFocus(){const expanded=active()&&!options.focusEditor()?.active()&&!!items.length;input.setAttribute('aria-expanded',String(expanded));if(!expanded)input.removeAttribute('aria-activedescendant');else if(selected>=0)input.setAttribute('aria-activedescendant','nous-command-'+selected);if(active()&&!options.focusEditor()?.active()&&!layer.contains(root.activeElement))layer.focus({preventScroll:true});}
  function render(){
    const query=input.value.toLowerCase().trim(),previous=items[selected]?.id;
    items=options.actions().filter(item=>!item.available||item.available()).filter(item=>!query||[item.label,item.group,item.keywords||''].join(' ').toLowerCase().includes(query)).slice(0,40);list.replaceChildren();let group='';
    for(const [index,item]of items.entries()){
      if(item.group!==group){group=item.group;const heading=doc.createElement('div');heading.className='commandgroup';heading.textContent=group;heading.setAttribute('role','presentation');list.append(heading);}
      const row=doc.createElement('button'),label=doc.createElement('span'),arrow=doc.createElement('span');row.type='button';row.className='commandrow';row.id='nous-command-'+index;row.dataset.index=String(index);row.setAttribute('role','option');row.tabIndex=-1;row.disabled=!!item.disabled;row.setAttribute('aria-disabled',String(row.disabled));label.textContent=item.label;arrow.textContent='›';arrow.setAttribute('aria-hidden','true');row.append(label,arrow);row.onclick=()=>run(index);row.onfocus=()=>choose(index);row.onpointermove=()=>{if(!row.disabled)choose(index);};list.append(row);
    }
    if(!items.length){const empty=doc.createElement('p');empty.className='commandempty';empty.textContent='No matching actions.';list.append(empty);}
    const prior=items.findIndex(item=>item.id===previous&&!item.disabled);choose(prior>=0?prior:usable()[0]?.index??-1);syncFocus();
  }
  function finish(restore=true){
    if(!active())return;if(options.focusEditor()?.field()===input)options.focusEditor().finish(true);
    input.blur();layer.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
    if(restore&&returnFocus?.isConnected&&(!options.touch()||!returnFocus.matches('input,textarea,[contenteditable]')))returnFocus.focus({preventScroll:true});if(restore&&returnFocus?.isConnected&&returnRange?.start!=null)try{returnFocus.setSelectionRange(returnRange.start,returnRange.end,returnRange.direction||'none');}catch{}returnFocus=null;returnRange=null;
  }
  function run(index){const chosen=items[index];if(dead||!active()||!chosen)return;const item=options.actions().find(action=>action.id===chosen.id);if(!item||item.disabled||item.available&&!item.available()){render();return;}finish(true);item.run();}
  function open(){
    if(dead||!options.visible()||options.focusEditor()?.active())return;
    returnFocus=root.activeElement;try{returnRange={start:returnFocus?.selectionStart,end:returnFocus?.selectionEnd,direction:returnFocus?.selectionDirection};}catch{returnRange=null;}input.value='';items=[];selected=-1;layer.hidden=false;render();list.scrollTop=0;
    if(options.touch())layer.focus({preventScroll:true});else input.focus({preventScroll:true});
  }
  on(layer,'wheel',event=>{if(!(event.composedPath?.()||[]).includes(list)&&event.target!==input)event.preventDefault();},{passive:false});
  on(close,'click',()=>finish());on(input,'input',render);on(layer,'click',event=>{if(event.target===layer)finish();});
  on(root,'keydown',event=>{
    if(event.isComposing||options.focusEditor()?.active())return;
    const path=event.composedPath?.()||[],node=path[0],owned=path.includes(dock);
    if((event.metaKey||event.ctrlKey)&&!event.altKey&&!event.shiftKey&&event.key.toLowerCase()==='k'&&!event.repeat&&owned){event.preventDefault();event.stopImmediatePropagation();active()?finish():open();return;}
    if(!active()||!path.includes(layer))return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();finish();}
    else if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const choices=usable(),at=choices.findIndex(({index})=>index===selected);if(choices.length){choose(choices[(at+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length].index);if(node!==input)list.querySelector('[data-index="'+selected+'"]').focus({preventScroll:true});}}
    else if(event.key==='Enter'&&(node===input||node===layer||node?.closest?.('.commandrow'))){event.preventDefault();event.stopImmediatePropagation();run(selected);}
    else if(event.key==='Tab'){const controls=[input,close,...Array.from(list.querySelectorAll('button:not(:disabled)'))],index=controls.indexOf(root.activeElement),next=index<0?(event.shiftKey?controls.length-1:0):(index+(event.shiftKey?-1:1)+controls.length)%controls.length;event.preventDefault();controls[next].focus({preventScroll:true});}
  },{capture:true});
  return {open,close:finish,active,syncFocus,destroy(){if(dead)return;finish(false);dead=true;life.abort();layer.remove();items=[];}};
}
