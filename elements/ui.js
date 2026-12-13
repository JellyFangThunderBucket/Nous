  let elementsOpen=false,elementsController=null,elementsReturnScroll=0;
  function createElementsController(){
    const q=name=>$('#elements-'+name),tree=q('tree'),limit=1200;let model=null,selected=null,expanded=new Set(),windows=new Map(),windowStarts=new Map(),rowNodes=new Map(),rowList=[],observers=[],offs=[],timer=0,frame=0,picker=[],picking=false,active=false,highlight=true,paused=false,matchIndex=0,matches=[],expandQueue=[],expandSource=null,expansion=0,contextDocument=null,infoOpen=false;
    const ring=document.createElement('div');ring.className='elementshighlight';ring.hidden=true;$('.dock').append(ring);
    const pickbar=document.createElement('div');pickbar.className='elementspickbar';pickbar.hidden=true;const cancel=document.createElement('button');cancel.textContent='Cancel element picker';pickbar.append(cancel);$('.dock').append(pickbar);
    const status=(text,type='info',show=false)=>{q('status').dataset.status=type;q('status').textContent=(type==='error'?'✕ Error: ':type==='warning'?'⚠ Warning: ':'')+text;q('status').hidden=!infoOpen&&type==='info'&&!show;},offAll=()=>{for(const fn of offs)fn();offs=[];for(const o of observers)o.disconnect();observers=[];if(timer){clearTimeout(timer);timer=0;}if(frame){cancelAnimationFrame(frame);frame=0;}};
    function listen(target,type,fn,options,bucket=offs){const remove=target.removeEventListener.bind(target);target.addEventListener(type,fn,options);bucket.push(()=>{try{remove(type,fn,options);}catch{}});}
    function selectedElement(){const el=model?.native(selected);return el&&core().workbenchAccess(el,false)?el:null;}
    const core=()=>contentCore();
    function redraw(){frame=0;ring.hidden=true;if(!active||paused||document.hidden||!highlight||!selected||model?.snapshot)return;const element=selectedElement();if(!element)return;const frames=[];try{for(let view=element.ownerDocument.defaultView;view&&view!==window&&frames.length<8;view=view.parent){const frame=view.frameElement;if(!frame)return;frames.unshift(frame);}}catch{return;}
      const geometry=revealGeometry({element,frames});if(geometry.state!=='Visible reference'||!geometry.rect)return;const r=geometry.rect,b=host.getBoundingClientRect();ring.style.cssText='left:'+(r.left-b.left)+'px;top:'+(r.top-b.top)+'px;width:'+r.width+'px;height:'+r.height+'px;';ring.hidden=false;
    }
    function drawSoon(){if(active&&!paused&&!document.hidden&&!frame)frame=requestAnimationFrame(redraw);}
    function computed(){
      if(!q('detail').open||!q('computed').open)return;const element=selectedElement();if(!element||model.snapshot){q('styles').textContent='Live layout/style information is unavailable for this selection.';return;}
      try{const view=element.ownerDocument.defaultView,css=view.getComputedStyle(element),r=element.getBoundingClientRect(),values={width:r.width,height:r.height,top:r.top,left:r.left};for(const name of ['display','position','z-index','visibility','opacity','color','background-color','font-family','font-size','margin','padding','border','box-sizing','overflow','pointer-events'])values[name]=css.getPropertyValue(name);q('styles').textContent=JSON.stringify(values,null,2);}catch(error){q('styles').textContent=error.message;}
    }
    function detail(){
      const crumbs=q('crumbs');crumbs.replaceChildren();if(!selected||!model){q('selected').textContent='Select an element';q('attributes').textContent='';return;}
      const d=model.describe(selected);q('selected').textContent=model.label(selected,true);q('attributes').textContent=JSON.stringify({source:model.snapshot?'Preserved source structure; reconstructed/sanitized':'Current live DOM; sanitized attributes',locator:d.locator||'',attributes:d.attributes,...d.blocked?{availability:'Private/editable content omitted'}:{},...d.detached?{availability:'Detached node'}:{}},null,2);
      for(const item of model.crumbs(selected)){const button=document.createElement('button'),info=model.describe(item.node);button.textContent=info.kind==='document'?'#document':info.kind==='element'?info.tag+(info.attributes.id?'#'+info.attributes.id:''):info.kind==='text'?'#text':item.label.slice(0,40);button.title=item.label;button.setAttribute('aria-current',String(item.node===selected));button.onclick=()=>select(item.node);crumbs.append(button);}computed();drawSoon();
    }
    function watch(){
      offAll();if(!active||paused||model?.snapshot)return;for(const doc of model.documents()){
        if(q('observe').checked&&doc.defaultView?.MutationObserver){const observer=new doc.defaultView.MutationObserver(changes=>{if(changes.some(c=>!modelOwn(c.target))&&!timer)timer=setTimeout(()=>{timer=0;if(active)render();},200);});observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});observers.push(observer);}
        listen(doc,'load',()=>{if(active&&!timer)timer=setTimeout(()=>{timer=0;render();},200);},{capture:true,passive:true});listen(doc.defaultView,'scroll',drawSoon,{capture:true,passive:true});listen(doc.defaultView,'resize',drawSoon,{passive:true});
      }
      for(const scope of model.roots())if(scope.nodeType===11&&scope.host&&q('observe').checked){const observer=new scope.ownerDocument.defaultView.MutationObserver(()=>{if(!timer)timer=setTimeout(()=>{timer=0;if(active)render();},200);});observer.observe(scope,{subtree:true,childList:true,attributes:true,characterData:true});observers.push(observer);}
      if(viewport){listen(viewport,'scroll',drawSoon,{passive:true});listen(viewport,'resize',drawSoon,{passive:true});}
    }
    function modelOwn(node){for(let n=node,depth=0;n&&depth++<80;n=n.parentNode||n.host)if(n===host)return true;return false;}
    const voidTags=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
    function treeLabel(node,d,children){
      if(d.kind==='document')return '#document';
      if(d.kind==='text')return d.blocked?d.label:JSON.stringify(d.value.slice(0,300))+(d.value.length>300?'…':'');
      if(d.kind!=='element')return model.label(node);
      const value=d.tag+Object.entries(d.attributes).filter(([name])=>name!=='style').map(([name,value])=>' '+name+'="'+String(value).replace(/\r?\n/g,' ')+'"').join('');
      return '<'+value.slice(0,500)+(value.length>500?'…':'')+'>'+(d.blocked?' [private/editable content omitted]':!voidTags.has(d.tag)&&(!children.length||!expanded.has(model.key(node)))?(children.length?'…':'')+'</'+d.tag+'>':'');
    }
    function paintTreeLabel(label,text,kind){
      if(kind!=='element'||preferences.theme!=='dracula'){label.textContent=text;return;}
      let offset=0;for(const match of text.matchAll(/<\/?[\w:-]+|[\w:-]+(?==)|"[^"\r\n]*"/g)){
        label.append(document.createTextNode(text.slice(offset,match.index)));const span=document.createElement('span');span.className='elements-syntax-'+(match[0][0]==='<'?'tag':match[0][0]==='"'?'value':'attr');span.textContent=match[0];label.append(span);offset=match.index+match[0].length;
      }label.append(document.createTextNode(text.slice(offset)));
    }
    function render(){
      if(!active||paused||!model)return;model.begin();const scroll=tree.scrollTop;tree.replaceChildren();rowNodes.clear();rowList=[];let total=0,partial=false;const queue=model.root?[{node:model.root,depth:0}]:[];
      while(queue.length){const {node,depth}=queue.pop();if(++total>limit||depth>80){partial=true;break;}const id=model.key(node),d=model.describe(node),row=document.createElement('div'),toggle=document.createElement('button'),label=document.createElement('button'),children=model.children(node,q('text').checked),shown=windows.get(id)||100,start=windowStarts.get(id)||0;
        row.className='elementsrow';row.dataset.nodeId=id;row.dataset.kind=d.kind;row.style.paddingLeft=Math.min(depth,16)*10+'px';row.setAttribute('role','treeitem');row.setAttribute('aria-level',String(depth+1));row.setAttribute('aria-selected',String(node===selected));if(children.length)row.setAttribute('aria-expanded',String(expanded.has(id)));
        toggle.className='elements-toggle';toggle.textContent=children.length?(expanded.has(id)?'▾':'▸'):'';toggle.disabled=!children.length;toggle.setAttribute('aria-label',(expanded.has(id)?'Collapse ':'Expand ')+d.label.slice(0,80));toggle.onclick=()=>{expanded.has(id)?expanded.delete(id):expanded.add(id);render();};
        label.className='elements-node';paintTreeLabel(label,treeLabel(node,d,children),d.kind);label.title=d.locator||label.textContent;label.onclick=()=>select(node,false);row.append(toggle,label);tree.append(row);rowNodes.set(id,{node,row});rowList.push(node);
        if(expanded.has(id)){if(children.length>start+shown)queue.push({node:model.virtual('Show '+Math.min(100,children.length-start-shown)+' more children',()=>{windows.set(id,Math.min(1000,shown+100));if(shown>=1000)windowStarts.set(id,start+100);render();}),depth:depth+1});for(let i=Math.min(children.length,start+shown)-1;i>=start;i--)queue.push({node:children[i],depth:depth+1});if(start)queue.push({node:model.virtual('Previous children',()=>{windowStarts.set(id,Math.max(0,start-100));render();}),depth:depth+1});}
        if(model.more(node)){label.onclick=model.more(node);toggle.hidden=true;}
      }
      if(partial){const more=document.createElement('p');more.className='elementsstatus';more.textContent='Tree display limited to 1,200 rows / 80 levels. Collapse branches or inspect a smaller subtree.';tree.append(more);}
      q('mode').textContent=!model.root?'Unavailable':model.snapshot?'Saved DOM':'Live DOM';q('mode').title=model.root?model.describe(model.root).label:'No accessible document';
      if(!model.root)status('No accessible live DOM for this inspection. Use Live page for the host document.','warning');else status((model.snapshot?'Preserved capture structure · live styles/picking unavailable':'Live DOM · read-only')+' · '+rowList.length+' displayed nodes'+(partial?' · partial':'')+' · hidden/private/executable text is omitted');
      tree.scrollTop=scroll;detail();watch();drawSoon();
    }
    function select(node,reveal=true){
      if(!model)return;expansion++;selected=node;const chain=model.crumbs(node);for(let i=0;i<chain.length;i++){const item=chain[i];expanded.add(model.key(item.node));if(i+1<chain.length){const id=model.key(item.node),index=model.children(item.node,q('text').checked).indexOf(chain[i+1].node),start=windowStarts.get(id)||0,shown=windows.get(id)||100;if(index>=0&&(index<start||index>=start+shown)){windowStarts.set(id,Math.max(0,index-50));windows.set(id,100);}}}render();if(reveal)rowNodes.get(model.key(node))?.row.scrollIntoView({block:'nearest'});
    }
    function stopPick(){for(const off of picker)off();picker=[];picking=false;pickbar.hidden=true;$('.dock').classList.remove('elements-picking');drawSoon();}
    function pick(){
      if(!model||model.snapshot||!model.root)return;stopPick();picking=true;pickbar.hidden=false;$('.dock').classList.add('elements-picking');ring.hidden=true;status('Tap a page element to inspect it. Cancel returns without a selection.','info',true);
      for(const doc of model.documents()){
        const capture=event=>{if(event.composedPath?.().some(modelOwn))return;const node=event.composedPath?.().find(n=>n?.nodeType===1)||event.target;if(modelOwn(node))return;event.preventDefault();event.stopImmediatePropagation();stopPick();select(node);};
        listen(doc,'click',capture,{capture:true,passive:false},picker);listen(doc,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stopPick();}},{capture:true},picker);
      }
    }
    async function expand(){
      if(!model?.root)return;const generation=model,run=++expansion,target=selected||model.root,queue=expandSource===target&&expandQueue.length?expandQueue:[target];expandQueue=[];expandSource=target;let count=0;
      while(queue.length&&count<400&&expanded.size<5000){if(!active||paused||document.hidden||model!==generation||run!==expansion)return;const node=queue.shift();expanded.add(model.key(node));const children=model.children(node,q('text').checked);queue.push(...children.slice(0,Math.max(0,5000-queue.length)));if(++count%40===0){render();await new Promise(resolve=>setTimeout(resolve,0));}}
      if(!active||model!==generation||run!==expansion)return;
      expandQueue=expanded.size<5000?queue:[];q('expand').textContent=expandQueue.length?'Continue expansion':'Expand subtree';render();if(queue.length)status(expanded.size>=5000?'Expansion capped at 5,000 branches. Collapse branches to continue.':'Expanded 400 nodes. Continue expansion or inspect individual branches. Display caps remain active.');
    }
    function open(source={}){
      active=true;paused=false;expansion++;const currentDocument=contentContext().doc;if(source.snapshot||source.doc||!model||currentDocument!==contextDocument){model?.destroy();const doc=source.snapshot?null:source.doc||currentDocument;model=createNousElementsModel({window,host,core:core(),document:doc,snapshot:source.snapshot});selected=model.root;matches=[];matchIndex=0;expandQueue=[];expandSource=null;q('expand').textContent='Expand subtree';expanded=new Set();windows=new Map();windowStarts=new Map();if(model.root)expanded.add(model.key(model.root));if(!model.snapshot&&doc?.documentElement){expanded.add(model.key(doc.documentElement));if(doc.body)expanded.add(model.key(doc.body));}}
      contextDocument=currentDocument;q('pick').disabled=model.snapshot||!model.root||model.root!==document;q('observe').disabled=model.snapshot||!window.MutationObserver;if(!window.MutationObserver)q('observe').checked=false;q('find-mode').value=model.snapshot?'text':'css';q('find-mode').options[0].disabled=model.snapshot;render();
    }
    on(q('pick'),'click',pick);on(cancel,'click',()=>{stopPick();render();});on(q('refresh'),'click',()=>{model?.begin();render();});on(q('live-page'),'click',()=>open({doc:document}));on(q('expand'),'click',expand);on(q('collapse'),'click',()=>{expansion++;expandQueue=[];expandSource=null;q('expand').textContent='Expand subtree';expanded.clear();if(model?.root)expanded.add(model.key(model.root));render();});
    on(q('find-toggle'),'click',()=>{const open=q('findbar').hidden;q('findbar').hidden=!open;q('find-toggle').setAttribute('aria-expanded',String(open));if(open)q('find').focus({preventScroll:true});});
    on(q('inspect'),'click',()=>{const open=q('detail').hidden||!q('detail').open;q('detail').hidden=!open;q('detail').open=open;q('inspect').setAttribute('aria-expanded',String(open));});
    on(q('detail'),'toggle',()=>{const open=q('detail').open&&!q('detail').hidden;if(!open)q('detail').hidden=true;q('inspect').setAttribute('aria-expanded',String(open));computed();});
    on(q('info'),'click',()=>{infoOpen=!infoOpen;q('info').setAttribute('aria-pressed',String(infoOpen));q('info').textContent=(infoOpen?'Hide':'Show')+' inspection status';q('status').hidden=!infoOpen&&q('status').dataset.status==='info';});
    on(q('options'),'click',event=>{const button=event.target.closest('button');if(button&&button.id!=='elements-info')q('options').open=false;});
    on(q('options'),'keydown',event=>{if(event.key==='Escape'&&q('options').open){event.preventDefault();event.stopPropagation();q('options').open=false;}});
    on(root,'pointerdown',event=>{if(q('options').open&&!q('options').contains(event.target))q('options').open=false;});
    on(q('text'),'change',render);on(q('observe'),'change',watch);on(q('computed'),'toggle',computed);on(q('highlight'),'click',()=>{highlight=!highlight;q('highlight').setAttribute('aria-pressed',String(highlight));drawSoon();});
    on(q('copy'),'click',()=>{if(!selected||!model)return;core().beginWorkbenchRead();const result=model.markup(selected);copyText(result.text);status(result.partial?'Copied partial sanitized markup; limits noted in the copy.':'Copied sanitized markup'+(model.snapshot?' reconstructed from preserved source.':'.'),'info',true);});on(q('locator'),'click',()=>{if(!selected||!model)return;core().beginWorkbenchRead();copyText(model.describe(selected).locator||model.label(selected,true));status('Copied diagnostic element locator; shadow/frame paths are not a single CSS selector.','info',true);});
    async function find(){if(!model?.root)return;const source=model;q('search').disabled=true;try{core().beginWorkbenchRead();const found=await model.query(q('find').value,q('find-mode').value);if(!active||model!==source)return;matches=found;matchIndex=0;if(matches.length)select(matches[0]);status(matches.length+' matches'+(found.limited?' · partial: node/result search limit reached; refine the search':'')+' · search covers accessible loaded scopes',found.limited?'warning':'info',true);}catch(error){status(error.message,'error');}finally{q('search').disabled=false;}}
    on(q('search'),'click',find);on(q('find'),'keydown',e=>{if(e.key==='Enter'){e.preventDefault();find();}});on(q('next'),'click',()=>{if(matches.length){matchIndex=(matchIndex+1)%matches.length;select(matches[matchIndex]);status((matchIndex+1)+' / '+matches.length+' matches','info',true);}});
    on(tree,'keydown',e=>{if(!model||!selected||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const id=model.key(selected);if(e.key==='ArrowRight'){expanded.add(id);render();}else if(e.key==='ArrowLeft'){if(expanded.has(id)){expanded.delete(id);render();}else if(model.parent(selected))select(model.parent(selected));}else{const index=rowList.indexOf(selected),next=rowList[index+(e.key==='ArrowDown'?1:-1)];if(next)select(next);}});
    const sheetWatch=window.MutationObserver?new MutationObserver(()=>{if(!active)return;const next=sheet.classList.contains('minimized');if(next!==paused){paused=next;if(paused){offAll();ring.hidden=true;stopPick();}else render();}}):null;sheetWatch?.observe(sheet,{attributes:true,attributeFilter:['class']});
    on(document,'visibilitychange',()=>{if(document.hidden){offAll();stopPick();ring.hidden=true;}else if(active)render();});
    return {open,syncContext(){if(active&&!model?.snapshot&&contextDocument!==contentContext().doc)open();},hide(){active=false;q('options').open=false;stopPick();offAll();ring.hidden=true;if(model?.snapshot){model.destroy();model=null;selected=null;tree.replaceChildren();rowNodes.clear();rowList=[];matches=[];expandQueue=[];expandSource=null;q('crumbs').replaceChildren();q('selected').textContent='Select an element';q('attributes').textContent='';q('styles').textContent='';}},destroy(){active=false;sheetWatch?.disconnect();stopPick();offAll();model?.destroy();model=null;selected=null;matches=[];rowNodes.clear();rowList=[];tree.replaceChildren();ring.remove();pickbar.remove();},isPicking:()=>picking,cancelPick:stopPick};
  }
  function setElementsView(open,source=null){
    if(open&&!interfaceVisible('elements'))return;
    if(open&&!preferences.visibility.elementstab){note('Elements is hidden in Settings.');return;}
    if(open){if(workbenchOpen)setWorkbenchView(false,false);if(contentOpen)setContentView(false,false);if(sourcesOpen)setSourcesView(false,false);if(settingsOpen)setSettingsView(false,false);if(revealSession)endReveal(false);if(previewActive&&(currentScan?.mode==='host'||peekFrame!==inspectedFrame))closePreview();if(!elementsController)elementsController=createElementsController();}
    if(open&&!elementsOpen)elementsReturnScroll=$('#items').scrollTop;
    elementsOpen=open;$('#elementspanel').hidden=!open;$('#elementstab').classList.toggle('active',open);$('#elementstab').setAttribute('aria-pressed',String(open));$('#items').hidden=open;$('.listhead').hidden=open;$('.searchline').hidden=open;$('.tools').hidden=open||!(preferences.visibility.scan||preferences.visibility.copy||preferences.visibility.save);sheet.classList.toggle('elements-active',open);
    if(open){for(const {button}of tabs.values()){button.classList.remove('active');button.setAttribute('aria-pressed','false');}elementsController.open(source||{});}else elementsController?.hide();render();if(!open)$('#items').scrollTop=elementsReturnScroll;layout();
  }
  function initializeElements(){on($('#elementstab'),'click',()=>setElementsView(!elementsOpen));}
