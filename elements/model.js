/* Element labels and composed-parent breadcrumbs adapted from Eruda Elements
   util.js / Elements.js, copyright (c) 2016-present liriliri, MIT.
   Full permission notice: elements/ERUDA_LICENSE.txt; embedded below at build. */
function createNousElementsModel(options){
  const {core,host}=options,win=options.window,snapshot=options.snapshot;let serial=0,destroyed=false;
  const ids=new WeakMap(),parents=new WeakMap(),notices=new WeakMap(),savedOwners=new WeakMap(),savedChildren=new WeakMap(),savedParents=new WeakMap(),virtuals=new WeakSet(),wrappers=new WeakSet(),roots=new Set();
  const key=node=>{if(!ids.has(node))ids.set(node,'element-'+(++serial));return ids.get(node);};
  const own=node=>{for(let n=node,depth=0;n&&depth++<80;n=n.parentNode||(n.nodeType===11?n.host:null))if(n===host)return true;return false;};
  const pseudo=createNousPseudoInspector({core});
  const allowedAttributes=nousFidelityAttributes();
  const sensitive=/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature|^nonce$/i;
  const clean=value=>core.redactText(String(value));
  let root=options.document||null;
  if(snapshot){if(snapshot.schema!=='nous-capture-fidelity'||snapshot.version!==1)throw Error('This saved source schema cannot be displayed by this Elements version.');root={savedType:'root',label:'Preserved capture structure',documents:[]};wrappers.add(root);
    for(const doc of snapshot.documents){const wrapper={savedType:'document',label:doc.url,document:doc};wrappers.add(wrapper);root.documents.push(wrapper);savedParents.set(wrapper,root);const nodes=new Map(doc.nodes.map(n=>[n.id,n]));savedChildren.set(wrapper,[]);
      for(const node of doc.nodes){savedOwners.set(node,doc);const parent=nodes.get(node.parentId)||wrapper;savedParents.set(node,parent);if(!savedChildren.has(parent))savedChildren.set(parent,[]);savedChildren.get(parent).push(node);}
    }
  }
  const virtual=(text,more)=>{const node={notice:text,more};virtuals.add(node);return node;};
  const notice=(node,text)=>{if(!notices.has(node))notices.set(node,virtual(text));return notices.get(node);};
  function parent(node){if(pseudo.is(node))return pseudo.host(node);if(snapshot)return savedParents.get(node)||null;return parents.get(node)||node?.parentNode||(node?.nodeType===11?node.host:null)||null;}
  function blocked(node){if(snapshot||virtuals.has(node)||node.nodeType!==1)return false;try{return own(node)||!core.workbenchAccess(node,false)||node.localName==='meta'&&sensitive.test(node.getAttribute('name')||node.getAttribute('property')||'');}catch{return true;}}
  function attributes(node){
    if(snapshot)return node.attributes||{};if(node.nodeType!==1||blocked(node))return {};const result={};
    for(const attr of Array.from(node.attributes||[]))if(allowedAttributes.has(attr.name)&&!sensitive.test(attr.name)&&!/^on/i.test(attr.name))result[attr.name]=/^(?:href|src|data-src|data-original|poster|permalink|data-permalink)$/.test(attr.name)&&/^\s*(?:javascript|vbscript|data|blob):/i.test(attr.value)?'[REDACTED active/session URL]':String(core.sanitize(attr.value.slice(0,4000)));return result;
  }
  function describe(node){
    if(pseudo.is(node))return pseudo.describe(node);
    if(virtuals.has(node))return {kind:'notice',label:node.notice,attributes:{},value:''};
    if(snapshot){if(wrappers.has(node))return {kind:node.savedType,label:node.label,attributes:{},value:''};return {kind:node.kind,tag:node.tag||'',label:node.kind==='text'?'(text) '+node.value:node.tag,attributes:node.attributes||{},value:node.value||'',locator:node.sourceElement||node.id,visible:node.visible};}
    if(node.nodeType===9)return {kind:'document',label:'#document · '+clean(node.URL),attributes:{},value:''};
    if(node.nodeType===10)return {kind:'doctype',label:'<!doctype '+node.name+'>',attributes:{},value:''};
    if(node.nodeType===11)return {kind:'root',label:node.host?'#shadow-root (open)':'#document-fragment',attributes:{},value:''};
    if(node.nodeType===3){let allowed=false;try{allowed=core.workbenchAccess(node,true)||node.parentElement?.localName==='title'&&core.workbenchAccess(node,false);}catch{}return {kind:'text',label:allowed?'(text) '+clean(node.data.slice(0,20000))+(node.data.length>20000?' [truncated]':''):'(text unavailable: hidden, private or editable)',value:allowed?clean(node.data.slice(0,20000)):'',attributes:{},blocked:!allowed};}
    if(node.nodeType===8)return {kind:'notice',label:'<!-- comment (contents omitted) -->',attributes:{},value:''};
    const attrs=attributes(node),isBlocked=blocked(node);return {kind:'element',tag:node.localName,label:node.localName,attributes:attrs,value:'',blocked:isBlocked,locator:isBlocked?'[private/editable element]':clean(core.elementLocator(node)),detached:!node.isConnected};
  }
  function children(node,showText=true,includePseudo=false,forcePseudo=false){
    if(pseudo.is(node)||virtuals.has(node))return [];
    if(snapshot){const values=node===root?root.documents:savedChildren.get(node)||[];return showText?values:values.filter(n=>n.kind!=='text');}
    if(own(node)||blocked(node))return [];
    if(node.nodeType===1&&/^(?:script|style|noscript|textarea|input|select)$/.test(node.localName))return node.childNodes.length?[notice(node,'Inline executable/style/form text omitted; original HTML remains available through Sources.')]:[];
    const values=[],list=node.childNodes||[];for(let i=0;i<Math.min(list.length,10000);i++){const n=list[i];if(!own(n)&&(showText||n.nodeType!==3)&&(n.nodeType!==3||/\S/.test(n.data)))values.push(n);}if(list.length>10000)values.push(notice(node,'Child enumeration limited to 10,000 nodes; use selector search for more specific inspection.'));
    if(node.nodeType===9||node.nodeType===11)roots.add(node);
    if(node.shadowRoot){values.unshift(node.shadowRoot);parents.set(node.shadowRoot,node);}
    if(node.nodeType===1&&node.localName==='template')values.push(notice(node,'Inert template contents: declared media is retained by discovery; live tree contents are not active.'));
    if(node.nodeType===1&&/^(iframe|frame)$/.test(node.localName)){
      let child;try{child=node.contentDocument;}catch{}if(child?.documentElement){values.push(child);parents.set(child,node);}else values.push(notice(node,'Frame contents inaccessible or not loaded; browser access boundary preserved.'));
    }
    if(includePseudo&&node.nodeType===1){const found=pseudo.children(node,forcePseudo),before=found.filter(n=>n.pseudo!=='::after'),after=found.filter(n=>n.pseudo==='::after');values.unshift(...before);values.push(...after);}
    return values;
  }
  function label(node,compact=false){const d=describe(node);if(d.kind!=='element')return d.label.slice(0,300);let value=d.tag;
    if(d.attributes.id)value+='#'+d.attributes.id;if(d.attributes.class)value+='.'+d.attributes.class.trim().split(/\s+/).join('.');
    if(!compact)for(const [name,v]of Object.entries(d.attributes))if(!['id','class','style'].includes(name))value+=' '+name+'="'+v+'"';return '<'+value.slice(0,500)+'>'+(d.blocked?' [private/editable content omitted]':'');
  }
  function crumbs(node){const result=[];for(let n=node,depth=0;n&&depth++<80;n=parent(n))result.push({node:n,label:label(n,true)});return result.reverse();}
  function markup(node){
    if(pseudo.is(node))return {text:JSON.stringify(pseudo.details(node),null,2),partial:false};
    const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),parts=[],queue=[{node}],voids=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));let count=0,length=0,partial=false;
    while(queue.length){const item=queue.pop();if(item.close){parts.push(item.close);continue;}if(++count>500||length>64000){partial=true;break;}const d=describe(item.node);let value='';
      if(d.kind==='text')value=escape(d.value);else if(d.kind==='element'){value='<'+d.tag+Object.entries(d.attributes).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>';if(d.blocked)value+='<!-- private/editable content omitted -->';if(!voids.has(d.tag))queue.push({close:'</'+d.tag+'>'});}else if(d.kind==='doctype')value=d.label;else value='<!-- '+d.label.replace(/--/g,'—')+' -->';parts.push(value);length+=value.length;
      const nodes=children(item.node);for(let i=nodes.length-1;i>=0;i--)queue.push({node:nodes[i]});
    }if(partial)parts.push('<!-- Nous: markup copy truncated at 500 nodes / 64,000 characters -->');return {text:parts.join(''),partial};
  }
  async function query(value,mode='css'){
    if(value.length>1000)throw Error('Search is limited to 1,000 characters.');if(!root)return [];
    if(mode==='css'&&!snapshot){const found=[];for(const scope of roots.size?roots:[root])try{for(const node of scope.querySelectorAll(value))if(!own(node)&&!blocked(node)&&found.length<200)found.push(node);}catch(error){throw Error('CSS selector: '+error.message);}found.limited=found.length>=200;return found;}
    const result=[],queue=[root];let visited=0;while(visited<queue.length&&visited<10000){if(destroyed)return [];if(visited&&visited%100===0)await new Promise(resolve=>win.setTimeout(resolve,0));const node=queue[visited++];if(label(node).toLowerCase().includes(value.toLowerCase())&&result.length<200)result.push(node);for(const child of children(node))if(queue.length<10000)queue.push(child);}result.limited=queue.length>=10000||result.length>=200;return result;
  }
  function native(node){return !node||snapshot||virtuals.has(node)||pseudo.is(node)?null:node.nodeType===1?node:node.parentElement||(node.nodeType===11?node.host:null)||null;}
  function documents(){const result=new Set();if(!snapshot&&root){result.add(root.nodeType===9?root:root.ownerDocument);for(const scope of roots){const doc=scope.nodeType===9?scope:scope.ownerDocument;if(doc)result.add(doc);}}
    for(const doc of Array.from(result))try{for(const frame of Array.from(doc.querySelectorAll('iframe,frame')).slice(0,20))if(frame.contentDocument?.documentElement&&result.size<20){parents.set(frame.contentDocument,frame);result.add(frame.contentDocument);}}catch{}return [...result];
  }
  return {pseudoLimited:pseudo.limited,pseudo:pseudo.is,pseudoHost:pseudo.host,pseudoDetails:pseudo.details,pseudoSupport:pseudo.supported,pseudoNames:pseudo.known,inspectPseudo:(node,name)=>pseudo.inspect(node,name),target:node=>!snapshot&&!virtuals.has(node)&&!pseudo.is(node)&&[1,3].includes(node?.nodeType)?node:null,virtual,more:node=>virtuals.has(node)?node.more:null,root,snapshot:!!snapshot,key,parent,describe,label,children,crumbs,markup,query,native,documents,begin:()=>{roots.clear();pseudo.begin();core.beginWorkbenchRead();},roots:()=>[...roots],destroy:()=>{destroyed=true;roots.clear();root=null;}};
}
