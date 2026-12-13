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
