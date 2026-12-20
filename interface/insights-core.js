/* Local draft tools. No network, persistence, page-code execution or credential validation. */
function createNousInsights(){
  const limits=Object.freeze({characters:524288,findings:200,records:6000,changes:200});
  const lessons={
    p:['Paragraph','Represents a paragraph of text.','Its place in the DOM helps identify which article, comment or interface region contains it.'],
    div:['Generic block container','Groups content without assigning a specific semantic role.','Its class, attributes and surrounding elements provide site-specific context.'],
    span:['Generic inline container','Groups a span of inline content without a specific semantic role.','CSS and scripts may use its attributes; a span alone does not identify an author or title.'],
    heading:['Heading','Marks a section heading; h1 through h6 express levels.','Heading markup does not guarantee that the text is the primary article title.'],
    button:['Button','An interactive control activated by tapping, clicking or keyboard input.','Its label and event handlers determine the site-specific action; markup alone may not expose it.'],
    styles:['Stylesheet reference','Declares CSS that may style the page or define fonts.','A reference or recorded load does not prove which rules affected a particular element.'],
    video:['Video element','Creates a browser video player. Media may be declared in src or nested source elements.','A declared URL does not establish playback or downloadability.'],
    audio:['Audio element','Creates a browser audio player. Its source may be a file or a stream.','Browser format support and current access determine playback.'],
    source:['Media source','Declares an alternative source, often with a MIME type.','The browser chooses a supported source; other declarations may remain unloaded.'],
    img:['Image element','Displays an image. srcset can offer different sizes or resolutions.','A declaration may differ from the image the browser actually selected.'],
    script:['Script element','Declares executable code or a data block, depending on its type.','A script URL alone cannot explain what its code does. Nous does not execute extracted code.'],
    jsonld:['JSON-LD metadata','Machine-readable data published by the page, often describing an article, product or person.','It describes what the page declares; it is not independently verified.'],
    font:['Font declaration or resource','@font-face connects a family, weight or style to a font file; a font preload requests an early load.','Neither a declaration nor a timing entry proves that the font rendered.'],
    meta:['Page metadata','A name/property and content value describing the document, such as its description or Open Graph title.','Metadata is declared information and can differ from visible content.'],
    link:['Link declaration','An anchor links to another address. A link element can declare stylesheets, preloads or a canonical URL.','Its rel and surrounding markup establish which role it has.'],
    iframe:['Embedded frame','Embeds another document inside this page.','A player address is not necessarily a video file. Cross-origin contents may be inaccessible.'],
    href:['href attribute','Specifies a linked address, resolved against the document base URL.','Query strings and fragments can matter; signed URLs can stop working if changed.'],
    src:['src attribute','Specifies a resource address for an element such as an image, video or script.','A referenced resource is not proof that it loaded or belongs to the page subject.'],
    class:['class attribute','Assigns reusable names used by CSS selectors and often by JavaScript.','Class names do not establish a site-specific meaning by themselves.'],
    id:['id attribute','Identifies an element within a document and can be used by selectors or fragment links.','An element ID is usually public markup, not a credential.'],
    data:['data-* attribute','Stores site-defined data on an HTML element.','Its meaning depends on the site; values may be content, configuration or identifiers.'],
    token:['Potentially sensitive value','A value that resembles a credential, session parameter or request token.','A pattern or field name does not prove confidentiality or validity. Public client IDs also exist.'],
    timing:['Resource timing','Browser-recorded information about a resource request.','It does not prove rendering, ownership, response contents or successful acquisition.'],
    confidence:['Attribution confidence','Describes how strongly the available observation supports a classification.','Confidence is not proof of authorship, ownership or factual accuracy.'],
    captures:['Saved capture','A bounded local record of observations and available source information at a capture time.','Missing or inaccessible data cannot be recovered by comparing or interpreting it later.']
  };
  function explain(input){
    const term=String(input||'').slice(0,2000),lower=term.toLowerCase();let key='';
    if(/ld\+json|json-ld/.test(lower))key='jsonld';else if(/@font-face|as=["']?font|\.(woff2?|ttf|otf|ttc|otc|eot)\b|\bfont\b/.test(lower))key='font';else if(/token|password|secret|credential|authorization/.test(lower))key='token';else if(/resource timing|\bnetwork\b/.test(lower))key='timing';else if(/capture|comparison/.test(lower))key='captures';else if(/confidence|attribution/.test(lower))key='confidence';else if(/data-/.test(lower))key='data';else key=lower.match(/<\/?([a-z][a-z0-9-]*)\b/)?.[1]||lower.trim();
    key=({a:'link',paragraph:'p',h1:'heading',h2:'heading',h3:'heading',h4:'heading',h5:'heading',h6:'heading',images:'img',scripts:'script',links:'link',metadata:'meta',frames:'iframe',network:'timing'})[key]||key;
    const value=lessons[key];return value?{term:key,title:value[0],meaning:value[1],context:value[2],certainty:key==='token'?'Heuristic; validity unknown':'Standard meaning; site-specific behavior may differ'}:{term,title:'Meaning not established',meaning:'No reviewed explanation is available for this selection.',context:'A name or source fragment alone cannot establish what arbitrary site code does.',certainty:'Unknown'};
  }
  async function audit(input,{signal}={}){
    const original=String(input||''),text=original.slice(0,limits.characters),rows=[],seen=new Set(),lineStarts=[0];let capped=false;
    for(let i=0;i<text.length;i++)if(text[i]==='\n')lineStarts.push(i+1);
    function add(category,title,value,start,reason,sample=false){if(rows.length>=limits.findings){capped=true;return;}sample=!!sample||value.length>=200&&/[A-Za-z0-9_+%./=-]/.test(text[start+value.length]||'');const key=category+'|'+start+'|'+value;if(seen.has(key))return;seen.add(key);let low=0,high=lineStarts.length;while(low+1<high){const mid=(low+high)>>1;if(lineStarts[mid]<=start)low=mid;else high=mid;}rows.push({category,title,value,start,end:start+value.length,line:low+1,column:start-lineStarts[low]+1,reason,sample,context:text.slice(Math.max(0,start-70),Math.min(text.length,start+value.length+70))});}
    const patterns=[
      ['Potentially sensitive values','Credential or session field',/["']?\b(password|passwd|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|authorization|secret|session[_-]?id|csrf[_-]?token)["']?\s*[:=]\s*(["'])([^\r\n"'<>]{1,512})\2/gi,m=>[m[3],m.index+m[0].lastIndexOf(m[3]),'Field name '+m[1]+' suggests a sensitive value. It may be public configuration; validity is unknown.']],
      ['Potentially sensitive values','Known credential-shaped string',/\b(?:gh[pousr]_[A-Za-z0-9]{20,255}|github_pat_[A-Za-z0-9_]{20,255}|AKIA[A-Z0-9]{16}|sk_(?:live|test)_[A-Za-z0-9]{16,255}|sk-[A-Za-z0-9_-]{20,255})\b/g,m=>[m[0],m.index,'Matches a known credential-shaped format. No service was contacted; validity and intended visibility are unknown.']],
      ['Potentially sensitive values','JWT-shaped token',/\beyJ[A-Za-z0-9_-]{1,2048}\.[A-Za-z0-9_-]{1,4096}\.[A-Za-z0-9_-]{1,2048}\b/g,m=>[m[0],m.index,'Three JWT-shaped segments. No decoding, signature verification or credential testing is performed.']],
      ['Potentially sensitive values','Sensitive-looking URL parameter',/[?&](?:amp;)?(token|access_token|session|sessionid|signature|sig|x-amz-signature|key)=([^\s"'<>&#]{1,512})/gi,m=>[m[2],m.index+m[0].lastIndexOf(m[2]),'URL parameter '+m[1]+' may carry access/session information. Some parameters are public; meaning and validity are unknown.']],
      ['Page data','JSON-LD block',/<script\b[^>]{0,2048}type\s*=\s*["']application\/ld\+json["'][^>]{0,2048}>[\s\S]{0,32768}?<\/script\s*>/gi,m=>[m[0],m.index,'Declared structured metadata. Retained exactly as source text; no embedded code is executed.']],
      ['Page data','Embedded JSON block',/<script\b[^>]{0,2048}type\s*=\s*["']application\/json["'][^>]{0,2048}>[\s\S]{0,32768}?<\/script\s*>/gi,m=>[m[0],m.index,'A declared JSON data block. Values may include content or application configuration.']],
      ['Page data','Metadata declaration',/<meta\b[^>]{0,2048}>/gi,m=>[m[0],m.index,'Metadata declared by the page; not independent verification.']],
      ['Resources','Resource declaration',/<(?:script|link|img|video|audio|source|iframe)\b[^>]{0,2048}>/gi,m=>[m[0],m.index,'Markup-shaped source reference; it may be inside data, a comment or an example. No resource is fetched by this audit.']],
      ['Resources','HTTP(S) reference',/https?:\/\/[^\s"'<>]{1,2048}/gi,m=>[m[0],m.index,'A source-text URL reference; availability, rendering and ownership are unverified.']],
      ['Identifiers','Email-shaped address',/\b[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}\b/g,m=>[m[0],m.index,'Email-shaped text; ownership and deliverability are unknown.']],
      ['Identifiers','Analytics/container ID',/\b(?:G-[A-Z0-9]{6,20}|UA-\d{3,20}-\d{1,5}|GTM-[A-Z0-9]{3,20})\b/g,m=>[m[0],m.index,'Common public analytics/container identifier format; this alone is not a secret.']],
      ['Unrecognized data','Encoded-looking sample',/\b[A-Za-z0-9+/]{160,512}={0,2}/g,m=>[m[0],m.index,'Opaque or encoded-looking text sample. Its format, purpose and sensitivity are not established.',true]]
    ];
    for(const [category,title,pattern,read]of patterns){if(signal?.aborted)throw Error('Audit cancelled.');for(const match of text.matchAll(pattern)){const [value,start,reason,sample]=read(match);add(category,title,value,start,reason,sample);if(capped)break;}if(capped)break;await new Promise(resolve=>setTimeout(resolve,0));}
    if(signal?.aborted)throw Error('Audit cancelled.');rows.sort((a,b)=>a.start-b.start);return {version:1,scope:'Exact currently displayed source text; no live form values, cookies, storage or response bodies are acquired',rows,characters:text.length,totalCharacters:original.length,limited:capped||original.length>text.length,counts:rows.reduce((out,row)=>(out[row.category]=(out[row.category]||0)+1,out),{}),limits};
  }
  function stable(value,ancestors=new Set(),depth=0){if(depth>40)throw Error('Comparison structure exceeds the depth bound.');if(!value||typeof value!=='object')return JSON.stringify(value);if(ancestors.has(value))throw Error('Cannot compare cyclic data.');ancestors.add(value);const result=Array.isArray(value)?'['+value.map(v=>stable(v,ancestors,depth+1)).join(',')+']':'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k],ancestors,depth+1)).join(',')+'}';ancestors.delete(value);return result;}
  function compare(before,after){
    if(!before||!after||before.id===after.id)throw Error('Choose two different saved captures.');
    const page=value=>{try{const u=new URL(value);u.hash='';return u.href;}catch{return value;}};
    if(page(before.sourcePageUrl)!==page(after.sourcePageUrl))throw Error('Choose captures of the same source page. Query strings identify different pages.');
    if(Date.parse(before.capturedAt)>Date.parse(after.capturedAt))throw Error('The earlier capture must precede the later capture.');
    const left=(before.records||[]).slice(0,limits.records),right=(after.records||[]).slice(0,limits.records),used=new Set(),changes=[],counts={changed:0,newlyObserved:0,notObservedLater:0,unchanged:0};
    const identity=row=>row.sourceId||row.id,location=row=>row.sourceElement?JSON.stringify([row.sourceDocumentUrl||row.sourcePageUrl,row.sourceElement,row.kind,row.property||'']):null;
    const index=(rows,key)=>{const map=new Map();rows.forEach((r,i)=>{const k=key(r);if(k){const group=map.get(k)||[];group.push(i);map.set(k,group);}});return map;};
    const ids=index(left,identity),nextIds=index(right,identity),places=index(left,location),nextPlaces=index(right,location);
    const fields=['value','structured','href','permalink','username','displayName','datetime','parentId','availability','category','kind','property','sourceState','sourceElement','sourceDocumentUrl'];
    const add=(type,a,b,via)=>{counts[type]++;if(changes.length<limits.changes)changes.push({type,matchedBy:via,before:a||null,after:b||null,fields:a&&b?fields.filter(key=>stable(a[key])!==stable(b[key])):[]});};
    for(let i=0;i<left.length;i++){const a=left[i];let j=-1,via='record identity';const id=identity(a),loc=location(a);if(ids.get(id)?.length===1&&nextIds.get(id)?.length===1)j=nextIds.get(id)[0];else if(loc&&places.get(loc)?.length===1&&nextPlaces.get(loc)?.length===1){j=nextPlaces.get(loc)[0];via='unique source location';}if(j<0||used.has(j)){add('notObservedLater',a,null,'unmatched or ambiguous');continue;}used.add(j);const b=right[j];if(fields.some(key=>stable(a[key])!==stable(b[key])))add('changed',a,b,via);else counts.unchanged++;}
    right.forEach((row,i)=>{if(!used.has(i))add('newlyObserved',null,row,'unmatched or ambiguous');});
    const complete=c=>c.stats?.complete===true&&!c.omitted&&!c.stats?.limited&&!c.stats?.pending&&c.fidelity?.diagnostics?.complete!==false;
    return {version:1,sourcePageUrl:before.sourcePageUrl,before:{id:before.id,capturedAt:before.capturedAt},after:{id:after.id,capturedAt:after.capturedAt},scope:'Original saved observations; no live page access and no interpretations compared',counts,changes,incomplete:!complete(before)||!complete(after),limited:left.length<(before.records||[]).length||right.length<(after.records||[]).length||changes.length<counts.changed+counts.newlyObserved+counts.notObservedLater,message:'Newly/not observed describes captured evidence, not proven insertion or deletion. Incomplete, unloaded, restricted or ambiguous content may explain differences.'};
  }
  return Object.freeze({version:1,limits,audit,compare,explain,lessons:Object.keys(lessons)});
}
