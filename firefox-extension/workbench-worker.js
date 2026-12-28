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

nousWorkbenchWorker();
