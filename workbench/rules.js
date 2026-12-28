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
