function nousLiveRegistry(win,create=false){
  const key=Symbol.for('nous.live-workspace.provenance.v1');let value;try{value=Object.getOwnPropertyDescriptor(win,key)?.value;if(value){WeakMap.prototype.has.call(value,win);return value;}}catch{}
  if(!create)return null;const map=new WeakMap();try{Object.defineProperty(win,key,{value:map,configurable:true});return map;}catch{return map;}
}
function readNousLiveProvenance(win,doc){try{const map=nousLiveRegistry(win),value=map&&WeakMap.prototype.get.call(map,doc);if(!value||value.schema!=='nous-live-workspace'||value.version!==1||value.scope!=='locally-modified-live-dom'||!/^workspace-[\w-]{1,110}$/.test(value.workspaceId)||!Number.isSafeInteger(value.revision)||value.revision<0||!Number.isSafeInteger(value.changes)||value.changes<1||value.changes>1000000)return null;return {schema:value.schema,version:1,workspaceId:value.workspaceId,revision:value.revision,scope:value.scope,changes:value.changes,priorEdits:!!value.priorEdits,historyAvailable:!!value.historyAvailable,notice:'Captured after local Nous edits; this is not an unmodified original page.'};}catch{return null;}}
/* Local live-DOM transactions. No captured record is an editing target. */
function createNousLiveWorkspace(options){
  const {core,host}=options,win=options.window,limits=Object.freeze({changes:100,nodes:5000,subtree:500,characters:32768,bytes:1048576,events:500});
  const registry=nousLiveRegistry(win,true),prior=new WeakMap(),scopes=new Set();
  const workspaceId='workspace-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),createdAt=new Date().toISOString(),ids=new WeakMap(),commands=new Map(),changes=[],events=[];
  let serial=0,sequence=0,past=[],future=[],retainedNodes=0,retainedBytes=0,omittedEvents=0,revision=0,destroyed=false;
  const blockedTags=/^(?:html|head|body|base|script|style|link|meta|iframe|frame|frameset|object|embed|applet|noscript|template|input|textarea|select|option|form)$/i;
  const sensitive=/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature|^nonce$/i;
  const id=node=>{if(!ids.has(node))ids.set(node,'live-node-'+(++serial));return ids.get(node);};
  const clean=value=>core.redactText(String(value)),publicURL=value=>core.redactURL(String(value)),now=()=>new Date().toISOString();
  function own(node){for(let n=node,depth=0;n&&depth++<100;n=n.parentNode||n.host)if(n===host)return true;return false;}
  function remember(doc){if(!doc||prior.has(doc))return;prior.set(doc,readNousLiveProvenance(win,doc));scopes.add(doc);}
  function rememberScope(doc){try{for(let depth=0;doc&&depth<10;depth++){remember(doc);doc=doc.defaultView?.frameElement?.ownerDocument;}}catch{}}
  function context(node){return {document:node.ownerDocument,url:node.ownerDocument?.URL||'',page:options.getContext().url};}
  function access(node,detached=false,anchor=false){
    if(destroyed)throw Error('The live workspace is closed.');
    if(anchor&&node?.nodeType===11&&node.host){if(node.mode!=='open')throw Error('Closed Shadow DOM is unavailable.');return access(node.host,false,true);}
    if(!node||![1,3].includes(node.nodeType)||!node.ownerDocument||own(node))throw Error('Choose an accessible live HTML element or text node. Virtual nodes and captures are read-only.');
    if(!detached&&!node.isConnected)throw Error('Stale element: it is no longer connected to the live page.');
    const element=node.nodeType===1?node:node.parentElement;
    if(!element||element.namespaceURI&&element.namespaceURI!=='http://www.w3.org/1999/xhtml'||!anchor&&(blockedTags.test(element.localName)||element.localName.includes('-')||element.hasAttribute('is')))throw Error('This root, executable, custom, embedded or form element is read-only.');
    if(element.getRootNode()?.mode==='closed')throw Error('Closed Shadow DOM is unavailable.');
    core.beginWorkbenchRead();if(!core.workbenchAccess(element,false))throw Error('Private, protected or editable content is not an editing target.');
    const doc=node.ownerDocument;try{
      if(doc.defaultView?.document!==doc)throw Error('stale');
      let view=doc.defaultView,depth=0;while(view&&view!==win&&depth++<10){const frame=view.frameElement;if(!frame?.isConnected||frame.contentDocument!==view.document||!core.workbenchAccess(frame,false))throw Error('frame');view=frame.ownerDocument.defaultView;}
      if(view!==win)throw Error('scope');
    }catch{throw Error('The document or frame is stale, inaccessible or protected.');}
    return element;
  }
  function tree(node){
    access(node);const queue=[node];let count=0,chars=0;
    while(queue.length){const current=queue.pop();if(++count>limits.subtree)throw Error('Subtree exceeds 500 nodes; select a smaller target.');
      if(current.nodeType===1){if(current.attributes.length>128)throw Error('Element has more than 128 attributes.');if(own(current)||blockedTags.test(current.localName)||current.localName.includes('-')||current.hasAttribute('is')||!core.workbenchAccess(current,false))throw Error('Subtree contains private, executable, embedded, custom or form content; use a smaller target.');for(const attr of current.attributes){if(sensitive.test(attr.name))throw Error('Subtree contains a sensitive attribute and cannot be structurally edited.');chars+=attr.value.length;}if(count+queue.length+current.childNodes.length>limits.subtree)throw Error('Subtree exceeds 500 nodes; select a smaller target.');queue.push(...Array.from(current.childNodes));}
      else if(current.nodeType===3){if(/\S/.test(current.data)&&!core.workbenchAccess(current,true)&&!(current.parentElement?.localName==='title'&&core.workbenchAccess(current,false)))throw Error('Hidden/private text is not read or structurally edited.');chars+=current.data.length;}
      else if(current.nodeType===8&&current.data.trim())throw Error('Existing comment contents are not exposed by this editor; select a smaller target.');
      else if(current.nodeType!==8)throw Error('Unsupported node in editable subtree.');
      if(chars>limits.characters)throw Error('Editable subtree exceeds 32 KiB; select a smaller target.');
    }return count;
  }
  const serialized=node=>node.nodeType===3?node.data:node.nodeType===8?'<!--'+node.data+'-->':node.outerHTML;
  function fingerprint(node){
    let visited=0;const walk=current=>{if(++visited>limits.subtree)return '[limit]';if(current.nodeType===3||current.nodeType===8)return current.nodeType+':'+(current.data.length>limits.characters?'[limit]':current.data);if(current.nodeType!==1||current.attributes.length>128||current.childNodes.length>limits.subtree)return '[unsupported]';if(blockedTags.test(current.localName)||current.isConnected&&!core.workbenchAccess(current,false))return '[restricted]';const attributes=[];for(const attr of current.attributes){if(sensitive.test(attr.name)||/^data-(?:private|privacy|requires-auth|authenticated)/i.test(attr.name))return '[restricted]';attributes.push([attr.name,attr.value]);}attributes.sort((a,b)=>a[0].localeCompare(b[0]));return JSON.stringify([current.localName,attributes,Array.from(current.childNodes,walk)]);};return walk(node);
  }
  const childState=node=>Array.from(node.childNodes).map(child=>({node:child,text:fingerprint(child)}));
  const sameChildren=(node,expected)=>node.childNodes.length===expected.length&&expected.every((item,i)=>node.childNodes[i]===item.node&&fingerprint(item.node)===item.text);
  function attributeName(name){if(!/^[a-zA-Z_][\w:.-]*$/.test(name)||/^on/i.test(name)||sensitive.test(name)||/^(?:srcdoc|is|xmlns|contenteditable|value|checked|selected|autofocus|autoplay|formaction|action|ping)$/i.test(name)||name.includes(':')||/^data-(?:private|privacy|requires-auth|authenticated|community-type)|^subreddit-type$/i.test(name))throw Error('Executable, sensitive, form-state or unsupported attribute name.');return name.toLowerCase();}
  function attributeValue(name,value,doc){
    if(value.length>limits.characters)throw Error('Attribute exceeds 32 KiB.');
    if(/^(?:href|src|poster|background|cite|data-src|data-original)$/.test(name)&&value.trim()){
      let url;try{url=new URL(value,doc.baseURI);}catch{throw Error('Invalid URL attribute.');}
      if(!['http:','https:'].includes(url.protocol)&&!(name==='href'&&['mailto:','tel:'].includes(url.protocol)))throw Error('Active, inline, file and browser-local URLs are not accepted by this editor.');
    }
    if(name==='srcset')throw Error('Edit individual src URLs; srcset editing is not supported safely.');
    if(name==='style')return css(value,doc);
    return value;
  }
  function css(value,doc){
    if(value.length>limits.characters)throw Error('CSS exceeds 32 KiB.');
    if(/\\|@|expression\s*\(|-moz-binding|behavior\s*:|(?:javascript|vbscript|data|file)\s*:/i.test(value))throw Error('CSS escapes, at-rules and active/inline URL values are not accepted.');
    const probe=doc.createElement('span');probe.style.cssText=value;
    if(value.trim()&&!probe.style.length)throw Error('No supported CSS declarations were parsed.');
    return probe.style.cssText;
  }
  function fragment(value,doc){
    if(value.length>limits.characters)throw Error('HTML exceeds 32 KiB.');
    const template=doc.createElement('template');template.innerHTML=value;const queue=Array.from(template.content.childNodes);let count=0;
    while(queue.length){const node=queue.pop();if(++count>limits.subtree)throw Error('HTML exceeds 500 nodes.');
      if(node.nodeType===1){if(node.attributes.length>128)throw Error('HTML element exceeds 128 attributes.');if(node.namespaceURI!=='http://www.w3.org/1999/xhtml'||blockedTags.test(node.localName)||node.localName.includes('-'))throw Error('HTML contains an executable, embedded, custom or form element.');
        for(const attr of Array.from(node.attributes)){const name=attributeName(attr.name);attributeValue(name,attr.value,doc);}if(/^(video|audio)$/.test(node.localName))node.preload='none';queue.push(...Array.from(node.childNodes));
      }else if(![3,8].includes(node.nodeType))throw Error('Unsupported HTML node.');
    }return {fragment:template.content,nodes:count};
  }
  function attr(node,name){return {present:node.hasAttribute(name),value:node.getAttribute(name)};}
  const sameAttr=(node,name,state)=>node.hasAttribute(name)===state.present&&node.getAttribute(name)===state.value;
  const writeAttr=(node,name,state)=>state.present?node.setAttribute(name,state.value):node.removeAttribute(name);
  function event(type,changeId,message=''){revision++;if(events.length>=limits.events){events.shift();omittedEvents++;}events.push({type,changeId,at:now(),message:clean(message)});}
  function notify(){for(const doc of scopes){const data=provenance(doc);if(data)registry.set(doc,{...data,historyAvailable:true});else registry.delete(doc);}options.onUpdate?.(state());}
  function sourceData(node){const c=context(node);return {elementId:id(node),sourcePageUrl:publicURL(c.page),sourceDocumentUrl:publicURL(c.url),sourceElement:clean(core.elementLocator(node.nodeType===3?node.parentElement:node))};}
  function checkContext(command){
    const c=command.context;access(command.parent||command.target,false,!!command.parent);if(c.document.defaultView?.document!==c.document||c.document.URL.split('#')[0]!==c.url.split('#')[0])throw Error('Document navigation made this edit stale.');
  }
  function inspect(node,kind='text',name=''){
    const element=access(node);let raw='';
    if(kind==='text'||kind==='html'){tree(node);if(kind==='html'&&node.nodeType!==1)throw Error('HTML editing requires an element.');raw=kind==='html'?node.innerHTML:node.textContent;}
    else if(kind==='css'){if(node.nodeType!==1)throw Error('CSS editing requires an element.');raw=node.getAttribute('style')||'';}
    else if(kind==='attribute'){if(node.nodeType!==1)throw Error('Attribute editing requires an element.');attributeName(name);raw=node.getAttribute(name)||'';}
    else throw Error('Unknown editing method.');
    if(raw.length>limits.characters)throw Error('Selection exceeds the 32 KiB editor limit.');
    const sanitized=kind==='attribute'&&/^(href|src|poster)$/.test(name)?publicURL(raw):clean(raw);
    if(sanitized!==raw)throw Error('This value contains sensitive data and cannot be loaded into the editor. Enter a new public attribute value or select a smaller target.');
    return {target:node,element,kind,name,raw,context:context(node),value:raw,source:sourceData(node)};
  }
  function prepare(input){
    const {target,kind}=input,element=access(target),c=context(target),source=sourceData(target);rememberScope(c.document);let nodes=1,bytes=0,before,after,perform,matches,parent=null,selection=target;
    if(input.binding){const b=input.binding;if(b.target!==target||b.kind!==kind||b.name!==(input.name||'')||b.context.document!==c.document||b.context.url.split('#')[0]!==c.url.split('#')[0])throw Error('Selection or document changed. Load the selection again.');const current=inspect(target,kind,input.name||'');if(current.raw!==b.raw)throw Error('The page changed this value. Reload the editor before applying.');}
    if(kind==='attribute'||kind==='css'){
      if(target.nodeType!==1)throw Error('Choose an element for attributes or CSS.');const name=kind==='css'?'style':attributeName(input.name||'');before=attr(target,name);
      const value=kind==='css'?css(String(input.value??''),c.document):attributeValue(name,String(input.value??''),c.document);after=kind==='attribute'&&input.remove||kind==='css'&&!value&&!before.present?{present:false,value:null}:{present:true,value};bytes=2*((before.value?.length||0)+(after.value?.length||0));
      matches=direction=>sameAttr(target,name,direction==='undo'?after:before);perform=direction=>writeAttr(target,name,direction==='undo'?before:after);
      before={name,...before};after={name,...after};
    }else if(kind==='text'&&target.nodeType===3){tree(target);before=target.data;after=String(input.value??'');if(after.length>limits.characters)throw Error('Text exceeds 32 KiB.');bytes=2*(before.length+after.length);matches=direction=>target.data===(direction==='undo'?after:before);perform=direction=>{target.data=direction==='undo'?before:after;};
    }else if(kind==='text'||kind==='html'){
      if(target.nodeType!==1)throw Error('Choose an element.');nodes=tree(target);const original=childState(target);before=target.innerHTML;
      const value=String(input.value??'');if(value.length>limits.characters)throw Error('Input exceeds 32 KiB.');const prepared=kind==='html'?fragment(value,c.document):{fragment:c.document.createDocumentFragment(),nodes:1};if(kind==='text')prepared.fragment.append(c.document.createTextNode(value));
      const replacement=Array.from(prepared.fragment.childNodes),expected=replacement.map(node=>({node,text:fingerprint(node)}));after=replacement.map(serialized).join('');nodes+=prepared.nodes;bytes=2*(before.length+after.length);
      matches=direction=>sameChildren(target,direction==='undo'?expected:original);perform=direction=>target.replaceChildren(...(direction==='undo'?original.map(item=>item.node):replacement));
    }else if(kind==='remove'||kind==='duplicate'){
      nodes=tree(target);parent=target.parentNode;if(!parent||parent.nodeType===9)throw Error('The selected root cannot be changed.');if(parent.nodeType===1&&own(parent))throw Error('The inspector cannot edit itself.');
      const previous=kind==='remove'?target.previousSibling:target,next=target.nextSibling;let changed=target;
      before=serialized(target);if(kind==='duplicate'){if(target.nodeType===3)changed=target.cloneNode();else{const parsed=fragment(before,c.document);changed=parsed.fragment.firstChild;if(parsed.fragment.childNodes.length!==1)throw Error('Duplicate requires one safe root.');}changed.remove();selection=changed;after=serialized(changed);}else{after='';selection=parent.nodeType===1?parent:null;}
      bytes=2*(before.length+after.length);const originalShape=fingerprint(changed);
      const gap=()=>previous?previous.parentNode===parent&&previous.nextSibling===next:parent.firstChild===next;
      const inserted=()=>changed.parentNode===parent&&changed.previousSibling===previous&&changed.nextSibling===next&&fingerprint(changed)===originalShape;
      const detached=()=>!changed.parentNode&&fingerprint(changed)===originalShape&&gap();
      matches=direction=>(kind==='remove'?(direction==='undo'?detached():inserted()):(direction==='undo'?inserted():detached()));
      perform=direction=>{const insert=kind==='remove'?direction==='undo':direction==='redo';if(insert)parent.insertBefore(changed,next);else changed.remove();};
    }else throw Error('Unsupported live edit.');
    return {target,selection,parent,context:c,source,kind,nodes,bytes,before,after,matches,perform};
  }
  function writeAllowed(){if(options.canWrite&&!options.canWrite())throw Error('Live edits require the active Developer Elements workspace.');}
  function apply(input){
    writeAllowed();
    let command;try{
      command=prepare(input);if(!['duplicate','remove'].includes(command.kind)&&JSON.stringify(command.before)===JSON.stringify(command.after)){event('noop','');notify();return {record:null,node:command.target,unchanged:true};}if(changes.length>=limits.changes||retainedNodes+command.nodes>limits.nodes||retainedBytes+command.bytes>limits.bytes)throw Error('Workspace history limit reached (100 edits / 5,000 retained nodes / 1 MiB). Export history, then finish this session.');
      if(!command.matches('redo'))throw Error('The page changed before the edit could be applied.');
      let partialFailure='';try{command.perform('redo');}catch(error){if(command.matches('redo'))throw error;partialFailure='The browser reported an error after the page changed: '+clean(error.message);}
      const record={id:'change-'+(++sequence),kind:command.kind,...command.source,at:now(),before:core.sanitize(command.before),after:core.sanitize(command.after),state:'applied',conflict:partialFailure};
      for(const key of future){const old=commands.get(key);if(old){retainedNodes-=old.nodes;retainedBytes-=old.bytes;commands.delete(key);}changes.find(item=>item.id===key).state='discarded-redo';}future=[];
      commands.set(record.id,command);changes.push(record);past.push(record.id);retainedNodes+=command.nodes;retainedBytes+=command.bytes;
      if(partialFailure)event('partial-failure',record.id,partialFailure);
      if(!command.matches('undo')){record.conflict='The page reacted during the edit; automatic restoration may be unavailable.';event('conflict',record.id,record.conflict);}event('apply',record.id);notify();return {record,node:command.selection};
    }catch(error){event('failure','',error.message);notify();throw error;}
  }
  function move(direction,key){
    const command=commands.get(key),record=changes.find(item=>item.id===key);if(!command||!record)throw Error('History entry is no longer available.');
    try{checkContext(command);if(!command.matches(direction))throw Error('Page changes conflict with this '+direction+'; newer content was left intact.');command.perform(direction);if(!command.matches(direction==='undo'?'redo':'undo'))throw Error('The page reacted during restoration.');record.state=direction==='undo'?'undone':'applied';record.conflict='';event(direction,key);return true;
    }catch(error){record.conflict=clean(error.message);event('conflict',key,error.message);return false;}
  }
  function undo(){writeAllowed();const key=past[past.length-1];if(!key)return {changed:0,conflicts:0};const ok=move('undo',key);if(ok){past.pop();future.push(key);}notify();return {changed:ok?1:0,conflicts:ok?0:1};}
  function redo(){writeAllowed();const key=future[future.length-1];if(!key)return {changed:0,conflicts:0};const ok=move('redo',key);if(ok){future.pop();past.push(key);}notify();return {changed:ok?1:0,conflicts:ok?0:1};}
  function reset(){writeAllowed();let changed=0,conflicts=0;for(const key of [...past].reverse()){if(move('undo',key)){past.splice(past.indexOf(key),1);future.push(key);changed++;}else conflicts++;}event('reset','',changed+' restored; '+conflicts+' conflicts');notify();return {changed,conflicts};}
  function state(){return {workspaceId,changes:changes.length,applied:past.length,undo:past.length,redo:future.length,conflicts:changes.filter(row=>row.conflict).length,retainedNodes,retainedBytes,events:events.length,limits};}
  function provenance(doc){const active=past.filter(key=>{let current=commands.get(key)?.context.document;try{for(let depth=0;current&&depth<10;depth++){if(current.defaultView?.document!==current)return false;if(current===doc)return true;current=current.defaultView?.frameElement?.ownerDocument;}}catch{}return false;});if(!doc)return null;remember(doc);const previous=prior.get(doc);return active.length||previous?{schema:'nous-live-workspace',version:1,workspaceId:active.length?workspaceId:previous.workspaceId,revision:active.length?revision:previous.revision,scope:'locally-modified-live-dom',changes:Math.min(1000000,active.length+(previous?.changes||0)),priorEdits:!!previous,historyAvailable:!!active.length,notice:'Captured after local Nous edits; this is not an unmodified original page.'}:null;}
  function history(){return core.sanitize({schema:'nous-live-workspace-history',version:1,workspaceId,createdAt,exportedAt:now(),lifetime:'Current Nous inspection only; closing keeps page changes but releases undo history.',notice:'Local DOM/inline CSS changes. Page callbacks, network effects and framework state cannot be undone. Saved captures are not edited.',...state(),eventsOmitted:omittedEvents,changes:changes.map(row=>{
      const command=commands.get(row.id);if(command){try{core.beginWorkbenchRead();const live=command.target.isConnected?command.target:command.parent;if(live&&!core.workbenchAccess(live,false))return {...row,before:'[REDACTED: source became private]',after:'[REDACTED: source became private]'};}catch{return {...row,before:'[REDACTED: unavailable]',after:'[REDACTED: unavailable]'};}}return row;}),events});}
  return {limits,inspect,apply,undo,redo,reset,state,history,provenance,canEdit:node=>{try{access(node);return true;}catch{return false;}},destroy(){for(const doc of scopes){const data=provenance(doc);if(data)registry.set(doc,{...data,historyAvailable:false});else registry.delete(doc);}destroyed=true;commands.clear();scopes.clear();past=[];future=[];retainedNodes=0;retainedBytes=0;}};
}
