/* CSSOM observations, not DOM nodes or an assertion of exact painted text. */
function createNousPseudoInspector(options){
  const {core}=options,known=['::before','::after','::marker','::first-letter','::first-line','::backdrop'],nodes=new WeakMap(),virtuals=new WeakSet();let calls=0,limited=false;
  function supported(element,pseudo){
    if(!known.includes(pseudo))return false;const css=element.ownerDocument.defaultView?.CSS;
    try{if(css?.supports)return css.supports('selector('+pseudo+')');}catch{}
    return pseudo==='::before'||pseudo==='::after';
  }
  function read(element,pseudo,force=false){
    if(!element?.isConnected||element.getRootNode()?.mode==='closed'||!core.workbenchAccess(element,true))throw Error('Pseudo-element styles require an accessible rendered live element.');
    if(!supported(element,pseudo))throw Error('This browser does not advertise '+pseudo+' inspection support.');
    if(!force&&calls>=64){limited=true;return null;}calls++;
    const view=element.ownerDocument.defaultView;let css;try{if(view.document!==element.ownerDocument)throw Error('Document changed');css=view.getComputedStyle(element,pseudo);}catch(error){throw Error('Pseudo-element styles unavailable: '+error.message);}
    if(!css)throw Error('The browser returned no pseudo-element styles.');
    const content=css.getPropertyValue('content'),generated=!['none','normal',''].includes(content)&&css.getPropertyValue('display')!=='none';
    let evidence=generated?'generated-content':null;
    if(pseudo==='::marker'){const host=view.getComputedStyle(element);if(host.display==='list-item'&&(host.listStyleType!=='none'||generated))evidence='list-marker';}
    return {css,content,evidence};
  }
  function node(element,pseudo){let map=nodes.get(element);if(!map){map=new Map();nodes.set(element,map);}if(!map.has(pseudo)){const value={element,pseudo,manual:false};map.set(pseudo,value);virtuals.add(value);}return map.get(pseudo);}
  function children(element,force=false){
    if(element?.nodeType!==1)return [];const result=[];
    for(const pseudo of ['::marker','::before','::after'])try{const data=read(element,pseudo,force);if(data?.evidence)result.push(node(element,pseudo));}catch{}
    for(const value of nodes.get(element)?.values()||[])if(value.manual&&!result.includes(value))result.push(value);
    return result;
  }
  function inspect(element,pseudo){read(element,pseudo,true);const value=node(element,pseudo);value.manual=true;return value;}
  function describe(value){
    let data;try{data=read(value.element,value.pseudo,true);}catch(error){return {kind:'pseudo',label:value.pseudo+' (virtual · unavailable)',value:'',attributes:{},virtual:true,unavailable:error.message};}
    return {kind:'pseudo',label:value.pseudo+' (virtual)'+(data.content&&!['none','normal'].includes(data.content)?' '+core.redactText(data.content.slice(0,300)):''),value:core.redactText(data.content.slice(0,2000)),attributes:{},virtual:true,pseudo:value.pseudo,generated:!!data.evidence,locator:core.redactText(core.elementLocator(value.element))+' '+value.pseudo};
  }
  function details(value){
    const data=read(value.element,value.pseudo,true),properties={};let characters=0,count=0,partial=false;
    for(const name of Array.from(data.css)){const text=core.redactText(data.css.getPropertyValue(name).slice(0,2000));if(++count>1000||characters+name.length+text.length>64000){partial=true;break;}properties[name]=text;characters+=name.length+text.length;}
    return {virtual:true,pseudoElement:value.pseudo,sourceElement:core.redactText(core.elementLocator(value.element)),observedAt:new Date().toISOString(),generatedEvidence:data.evidence||'Not established by CSSOM',content:core.redactText(data.content.slice(0,4000)),properties,partial,notice:'Browser-computed pseudo styles; this is not a DOM element. CSS content may contain unresolved counters/attr expressions. Exact painted text and geometry are not exposed. Live editing is unavailable for virtual nodes.'};
  }
  return {known,supported,is:node=>virtuals.has(node),host:node=>virtuals.has(node)?node.element:null,children,inspect,describe,details,begin(){calls=0;limited=false;},limited:()=>limited};
}
