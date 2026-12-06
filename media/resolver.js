function createNousMedia(options={}){
  const win=options.window||globalThis, LIMIT={text:524288,data:2097152,encoded:2800000,refs:256,nodes:5000};
  const wait=()=>new Promise(resolve=>win.setTimeout(resolve,0)),privateCache=new WeakMap(),referenceKeys=new WeakMap();
  const mimeFormat=mime=>/mpegurl/i.test(mime)?'m3u8':/dash\+xml/i.test(mime)?'mpd':({quicktime:'mov','x-matroska':'mkv','x-msvideo':'avi','3gpp':'3gp',mp2t:'ts','iso.segment':'m4s'})[mime.replace(/^video\//i,'')]||(/^video\//i.test(mime)?mime.slice(6).split(';')[0]:'');
  function address(value,base){try{if(typeof value!=='string'||!value.trim()||value.length>6000&&!/^data:/i.test(value))return '';const url=new URL(value,base);return /^(https?:|blob:|data:)$/.test(url.protocol)?url.href:'';}catch{return '';}}
  function literal(value){return String(value).replace(/\\(?:u([0-9a-f]{4})|x([0-9a-f]{2})|([\\/"'])|[\r\n])/gi,(_,unicode,hex,char)=>unicode||hex?String.fromCharCode(parseInt(unicode||hex,16)):char||'');}
  function privateElement(el){
    const chain=[];let found=false;
    for(let node=el,depth=0;node&&depth++<64;node=node.parentElement||node.getRootNode?.().host){
      if(privateCache.has(node)){found=privateCache.get(node);break;}chain.push(node);
      if(node.id==='nous-bookmarklet'||node.matches?.('input,textarea,[contenteditable]:not([contenteditable="false"]),[data-private],[data-privacy="private"]')||/(?:^|[\s_-])(?:private-chat|chat-drawer|chat-window|direct-message|modmail|inbox|account-menu|session-info)(?:$|[\s_-])/i.test([node.id,node.getAttribute?.('class'),node.getAttribute?.('data-testid')].join(' '))){found=true;break;}
      if(depth>=64)found=true;
    }
    for(const node of chain)privateCache.set(node,found);return found;
  }
  function privateDocument(doc,url){
    try{return /^\/(?:messages?|inbox|modmail|chats?|account|settings|login|oauth)(?:\/|$)/i.test(new URL(url).pathname)||!!doc.querySelector?.('[data-private-page="true"],main[data-requires-auth],main[data-authenticated-content],html[data-private],body[data-private]');}catch{return false;}
  }
  function state(el){
    const scope=el?.ownerDocument?.defaultView||win;let object;
    try{object=el?.srcObject;for(const name of ['mediaSource','__mediaSource','blob'])object=object||Object.getOwnPropertyDescriptor(el,name)?.value;}catch{}
    const objectKind=object&&scope.MediaSource&&object instanceof scope.MediaSource?'MediaSource':object&&scope.Blob&&object instanceof scope.Blob?'Blob':'unknown';
    return {objectKind,observed:!!el?.currentSrc&&el.readyState>=2&&!el.error,pagePlaying:!!el?.currentSrc&&!el.paused&&el.readyState>=2&&!el.error};
  }
  function describe(raw,base,mime='',context=false,extra={}){
    if(typeof raw!=='string'||!raw.trim()||raw.includes('$'+'{'))return null;
    let value=raw.trim(),encoded=false;
    if(/^[{[]/.test(value))return null;
    if(!context&&!mime&&!extra.encoded&&extra.role!=='player'&&!/^(?:blob:|data:)|\.(?:mp4|m4v|mov|webm|ogv|ogg|mkv|avi|3gp|mpeg|mpg|m3u8|mpd|m4s|ts|cmfv)(?:[?#]|$)|(?:youtube(?:-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|dailymotion\.com\/embed\/)/i.test(value))return null;
    if(extra.encoded&&!/^(?:https?:|blob:|data:|\/|\.)/i.test(value)){
      if(value.length<=16384)try{const decoded=win.atob(value.replace(/-/g,'+').replace(/_/g,'/'));if(/^(?:https?:|data:video\/)/i.test(decoded)){value=decoded;encoded=true;}}catch{}
      if(!encoded){if(/^video\//i.test(mime)&&/^[a-z0-9+/=\s]+$/i.test(value)){value='data:'+mime.split(';')[0]+';base64,'+value;encoded=true;}else return null;}
    }
    const url=address(value,base);if(!url)return null;
    const inline=/^data:/i.test(url),session=/^blob:/i.test(url);
    if(inline){mime=url.slice(5,url.indexOf(',')).split(';')[0].toLowerCase();if(!/^(?:video\/|application\/(?:x-mpegurl|vnd\.apple\.mpegurl|dash\+xml|ogg))/i.test(mime))return null;}
    const path=inline||session?'':new URL(url).pathname,ext=path.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase()||'',format=/^(m3u8|mpd|m4s|ts|cmfv)$/.test(ext)?ext:mimeFormat(mime.split(';')[0].trim().toLowerCase())||(/^(mp4|m4v|mov|webm|ogv|ogg|mkv|avi|3gp|mpeg|mpg)$/.test(ext)?ext:'');
    if(/^audio\//i.test(mime)||/^(vtt|srt|jpg|jpeg|png|webp|gif|json|mp3|m4a|aac|wav|flac)$/.test(ext))return null;
    const segment=/^(m4s|ts|cmfv)$/.test(format)||! /^(m3u8|mpd)$/.test(format)&&/(?:^|[\/_-])(?:init|segment|fragment|chunk)[\w.-]*\.mp4$/i.test(path);
    const player=extra.role==='player'||/text\/html/i.test(mime)||/^https?:\/\/(?:[^/]+\.)?(?:youtube(?:-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|dailymotion\.com\/embed\/)/i.test(url);
    const manifest=/^(m3u8|mpd)$/.test(format);
    if(!segment&&!player&&!manifest&&!inline&&!session&&!/^(mp4|m4v|mov|webm|ogv|ogg|mkv|avi|3gp|mpeg|mpg)$/.test(ext)&&!/^video\//i.test(mime)&&!context)return null;
    if(session&&!context&&!extra.observed)return null;
    const mediaKind=segment?'segment':player?'player':manifest?'manifest':'file';
    return {value:url,format:player?'':format,mime,mediaKind,manifest,session,inline,encoded,observed:!!extra.observed,objectKind:extra.objectKind||'unknown',confidence:extra.observed?'high':mime||ext?'medium':'low'};
  }
  function label(info){
    const kind={file:'Direct video candidate',manifest:'Manifest · compatible player required',segment:'Media segment · not a complete video',player:'Embedded player address · not a media file'}[info.mediaKind];
    return kind+(info.format?' · '+info.format.toUpperCase():'')+(info.declaration?' · '+info.declaration:'')+' · '+(info.session?'Session only':info.observed?'Observed in page':'Playback unverified');
  }
  async function data(url,signal){
    url=url.split('#',1)[0];
    const comma=url.indexOf(','),header=url.slice(5,comma),payload=url.slice(comma+1);
    if(comma<0||url.length>LIMIT.encoded)throw Error('Embedded media exceeds the 2 MiB decode limit.');
    if(signal?.aborted)throw Error('Cancelled');
    const mime=header.split(';')[0].toLowerCase();if(!/^(?:video\/|audio\/|application\/(?:x-mpegurl|vnd\.apple\.mpegurl|dash\+xml|ogg))/i.test(mime))throw Error('This data MIME type is not media.');
    let bytes;
    if(/;base64(?:;|$)/i.test(header)){
      const compact=payload.replace(/\s/g,'');if(!/^[a-z0-9+/]*={0,2}$/i.test(compact)||compact.length%4===1)throw Error('Malformed base64 media.');
      let binary;try{binary=win.atob(compact);}catch{throw Error('Malformed base64 media.');}
      if(binary.length>LIMIT.data)throw Error('Embedded media exceeds the 2 MiB decode limit.');
      bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++){bytes[i]=binary.charCodeAt(i);if(i&&i%65536===0){await wait();if(signal?.aborted)throw Error('Cancelled');}}
    }else{
      const output=new Uint8Array(Math.min(payload.length,LIMIT.data)),encoder=new TextEncoder();let size=0,nextYield=65536;
      for(let i=0;i<payload.length;i++){
        if(i>=nextYield){await wait();if(signal?.aborted)throw Error('Cancelled');nextYield=i+65536;}
        if(payload[i]==='%'){const hex=payload.slice(i+1,i+3);if(!/^[0-9a-f]{2}$/i.test(hex))throw Error('Malformed percent-encoded media.');if(size>=output.length)throw Error('Embedded media exceeds the decode limit.');output[size++]=parseInt(hex,16);i+=2;}
        else{const point=payload.codePointAt(i);if(point<128){if(size>=output.length)throw Error('Embedded media exceeds the decode limit.');output[size++]=point;}else{const part=encoder.encode(String.fromCodePoint(point));if(size+part.length>output.length)throw Error('Embedded media exceeds the decode limit.');output.set(part,size);size+=part.length;if(point>65535)i++;}}
      }
      bytes=output.slice(0,size);
    }
    return {bytes,mime,size:bytes.length,container:sniff(bytes)};
  }
  function sniff(bytes){
    const text=String.fromCharCode(...bytes.slice(0,16));return text.slice(4,8)==='ftyp'?(text.slice(8,12)==='qt  '?'MOV':'MP4'):bytes[0]===26&&bytes[1]===69&&bytes[2]===223&&bytes[3]===163?'WebM':text.startsWith('OggS')?'Ogg':bytes[0]===71&&bytes[188]===71?'MPEG-TS':'unverified';
  }
  async function read(url,signal,blob=false){
    const response=await (options.fetch||win.fetch.bind(win))(url,{credentials:'same-origin',mode:'cors',referrerPolicy:'no-referrer',signal,...(blob?{headers:{Range:'bytes=0-4095'}}:{})});
    if(!response.ok)throw Error('HTTP '+response.status+' · unavailable, expired or access restricted.');
    const mime=response.headers.get('content-type')||'',transferSize=Number(response.headers.get('content-length'))||null;
    const size=blob?Number(response.headers.get('content-range')?.match(/\/(\d+)$/)?.[1])||transferSize:transferSize;
    if(!blob&&size>LIMIT.text){await response.body?.cancel();throw Error('Manifest exceeds 512 KiB inspection limit.');}
    if(blob&&transferSize>4096){await response.body?.cancel();return {mime,size,url:response.url||url,objectKind:'Blob',container:'unverified'};}
    const reader=response.body?.getReader();if(!reader)throw Error('Browser cannot read this response with a memory bound.');
    const decoder=new TextDecoder();let length=0,text='',prefix=new Uint8Array();
    try{while(true){const next=await reader.read();if(next.done)break;if(signal?.aborted)throw Error('Cancelled');length+=next.value.length;
      if(blob){prefix=next.value.slice(0,4096);break;}
      if(length>LIMIT.text)throw Error('Manifest exceeds 512 KiB inspection limit.');text+=decoder.decode(next.value,{stream:true});
    }if(!blob)text+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
    return {text,mime,size:size||(blob?null:length),url:response.url||url,objectKind:blob?'Blob':undefined,container:blob?sniff(prefix):undefined};
  }
  function result(kind,url){const out={kind,url,refs:[],encryption:[],warnings:[],partial:false,segmentCount:0};referenceKeys.set(out,new Map());return out;}
  function warning(out,message){out.partial=true;if(!out.warnings.includes(message)&&out.warnings.length<16)out.warnings.push(message);}
  function ref(out,raw,base,details){
    if(out.refs.length>=LIMIT.refs){out.partial=true;warning(out,'Reference list limited to 256 declarations.');return;}
    const url=address(raw,base);if(!url||url.length>6000||!/^https?:/i.test(url)){warning(out,'A reference is oversized, has an unsupported scheme or no hierarchical base.');return;}
    const key=JSON.stringify([url,details]),seen=referenceKeys.get(out);if(seen.has(key)){const previous=seen.get(key);previous.declarations=(previous.declarations||1)+1;return;}const item={...details,url};seen.set(key,item);out.refs.push(item);
  }
  const attributes=text=>Object.fromEntries(Array.from(text.matchAll(/([A-Z0-9-]+)=("(?:[^"]*)"|[^,]*)/g),match=>[match[1],match[2].replace(/^"|"$/g,'')]));
  async function hls(text,url,signal){
    if(text.length>LIMIT.text)throw Error('Manifest exceeds 512 KiB inspection limit.');
    if(!text.replace(/^\uFEFF/,'').trimStart().startsWith('#EXTM3U'))throw Error('Not an HLS manifest (#EXTM3U missing).');
    const out=result('HLS',url),lines=text.replace(/^\uFEFF/,'').split(/\r?\n/);let variant=null,duration=null,range='';out.tracks=[];
    out.live=true;
    for(let i=0;i<Math.min(lines.length,10000);i++){
      if(i&&i%256===0){await wait();if(signal?.aborted)throw Error('Cancelled');}
      const line=lines[i].trim();if(!line)continue;
      if(line.startsWith('#EXT-X-STREAM-INF:'))variant=attributes(line.slice(line.indexOf(':')+1));
      else if(/^#EXT-X-(?:MEDIA|I-FRAME-STREAM-INF|PART|MAP):/.test(line)){
        const a=attributes(line.slice(line.indexOf(':')+1)),tag=line.slice(0,line.indexOf(':'));
        if(tag.endsWith('MEDIA')){if(out.tracks.length<64)out.tracks.push({type:a.TYPE,name:a.NAME,language:a.LANGUAGE,group:a['GROUP-ID'],instreamId:a['INSTREAM-ID'],channels:a.CHANNELS,default:a.DEFAULT});else warning(out,'Track declarations limited to 64.');}
        if(a.URI)ref(out,a.URI,url,{kind:tag.endsWith('MEDIA')?(a.TYPE||'track').toLowerCase():tag.endsWith('MAP')?'initialization':tag.endsWith('PART')?'segment':'trick-play',name:a.NAME,language:a.LANGUAGE,group:a['GROUP-ID'],default:a.DEFAULT,bandwidth:a.BANDWIDTH,codecs:a.CODECS,duration:a.DURATION,range:a.BYTERANGE});
        if(tag.endsWith('PART'))out.segmentCount++;
      }else if(/^#EXT-X-(?:SESSION-)?KEY:/.test(line)){
        const a=attributes(line.slice(line.indexOf(':')+1));out.encryption.push({method:a.METHOD,keyFormat:a.KEYFORMAT||'identity',uri:a.URI?address(a.URI,url)||a.URI:'',iv:a.IV});
        if(out.encryption.length>32){out.encryption.length=32;out.partial=true;warning(out,'Encryption declarations limited to 32.');}
      }else if(line.startsWith('#EXTINF:'))duration=parseFloat(line.slice(8));
      else if(line.startsWith('#EXT-X-BYTERANGE:'))range=line.slice(17);
      else if(line==='#EXT-X-ENDLIST')out.live=false;
      else if(line.startsWith('#EXT-X-MEDIA-SEQUENCE:'))out.mediaSequence=line.slice(22);
      else if(line.startsWith('#EXT-X-TARGETDURATION:'))out.targetDuration=Number(line.slice(22));
      else if(!line.startsWith('#')){
        if(variant){ref(out,line,url,{kind:'variant',bandwidth:variant.BANDWIDTH,resolution:variant.RESOLUTION,frameRate:variant['FRAME-RATE'],codecs:variant.CODECS,audioGroup:variant.AUDIO,subtitleGroup:variant.SUBTITLES});variant=null;}
        else{out.segmentCount++;ref(out,line,url,{kind:'segment',duration:Number.isFinite(duration)?duration:undefined,range});duration=null;range='';}
      }
    }
    if(variant)warning(out,'A variant has no following URI.');
    if(lines.length>10000){out.partial=true;warning(out,'Manifest limited to 10,000 lines.');}
    if(!out.refs.length)warning(out,'No usable media references were declared.');
    return out;
  }
  const seconds=value=>{const m=String(value||'').match(/^P(?:(\d+(?:\.\d+)?)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/);return m?Number(m[1]||0)*86400+Number(m[2]||0)*3600+Number(m[3]||0)*60+Number(m[4]||0):0;};
  async function dash(text,url,signal){
    if(text.length>LIMIT.text)throw Error('Manifest exceeds 512 KiB inspection limit.');
    if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('DTD/entity declarations are not inspected.');
    const doc=new win.DOMParser().parseFromString(text,'application/xml'),root=doc.documentElement;
    if(root.localName!=='MPD'||doc.getElementsByTagName('parsererror').length)throw Error('Malformed MPEG-DASH XML.');
    if(doc.getElementsByTagName('*').length>LIMIT.nodes)throw Error('MPD exceeds 5,000 XML elements.');
    const children=(node,name)=>Array.from(node.children||[]).filter(el=>el.localName===name),out=result('DASH',url),seenProtection=new Set();
    out.live=root.getAttribute('type')==='dynamic';out.duration=seconds(root.getAttribute('mediaPresentationDuration'));out.representations=[];
    const baseFor=node=>{const chain=[];for(let el=node;el&&el.nodeType===1;el=el.parentElement)chain.unshift(el);let base=/^https?:/i.test(url)?url:'';for(const el of chain){const xml=el.getAttribute('xml:base');if(xml){base=address(xml,base);if(!base){warning(out,'Unsupported or oversized XML base.');return '';}}const first=children(el,'BaseURL')[0];if(first){base=address(first.textContent.trim(),base);if(!base){warning(out,'Unsupported or oversized BaseURL.');return '';}}if(children(el,'BaseURL').length>1)warning(out,'Only the first BaseURL at each level is resolved.');}return base;};
    const inherited=(node,name)=>{for(let el=node;el&&el.nodeType===1;el=el.parentElement){const value=el.getAttribute(name)||(name==='lang'?el.getAttribute('xml:lang'):'');if(value){if(value.length>512){warning(out,'Oversized representation attribute omitted.');return '[oversized declaration]';}return value;}}return '';};
    const nearest=(node,name)=>{for(let el=node;el&&el.nodeType===1;el=el.parentElement){const child=children(el,name)[0];if(child)return child;}return null;};
    const nodes=Array.from(doc.getElementsByTagNameNS('*','Representation'));
    for(let index=0;index<Math.min(nodes.length,128);index++){
      if(index%8===0){await wait();if(signal?.aborted)throw Error('Cancelled');}
      const node=nodes[index],base=baseFor(node),id=node.getAttribute('id')||'',mime=inherited(node,'mimeType'),role=inherited(node,'contentType')||mime.split('/')[0]||'unknown';
      let period=node;while(period&&period.localName!=='Period')period=period.parentElement;
      const periodStart=seconds(period?.getAttribute('start')),periodDuration=seconds(period?.getAttribute('duration'))||Math.max(0,out.duration-periodStart);
      const item={id,index:index+1,kind:'representation',role,mime,codecs:inherited(node,'codecs'),bandwidth:inherited(node,'bandwidth'),width:inherited(node,'width'),height:inherited(node,'height'),frameRate:inherited(node,'frameRate'),language:inherited(node,'lang'),baseUrl:base,period:period?.getAttribute('id')||'',periodStart,periodDuration};
      for(let el=node;el&&el.nodeType===1;el=el.parentElement)for(const protection of children(el,'ContentProtection')){item.protected=true;const scheme=protection.getAttribute('schemeIdUri')||'unknown',key=scheme+'|'+protection.getAttribute('value');if(!seenProtection.has(key)&&out.encryption.length<32){seenProtection.add(key);out.encryption.push({scheme,value:protection.getAttribute('value')||'',defaultKid:protection.getAttribute('cenc:default_KID')||''});}}
      const template=nearest(node,'SegmentTemplate'),list=nearest(node,'SegmentList'),segmentBase=nearest(node,'SegmentBase');
      if(template){
        const chain=[];for(let el=node;el&&el.nodeType===1;el=el.parentElement){const inherited=children(el,'SegmentTemplate')[0];if(inherited)chain.unshift(inherited);}
        const a={};for(const inherited of chain)for(const attr of inherited.attributes){if(attr.value.length<=6000)a[attr.name]=attr.value;else warning(out,'Oversized SegmentTemplate attribute omitted.');}
        const scale=Number(a.timescale)||1,start=Number(a.startNumber)||1;if(!(scale>0)||!Number.isSafeInteger(start)||!Number.isFinite(scale)){warning(out,'Invalid template scale or start number.');continue;}
        item.segmentTemplate=a;
        if(!id&&/\$RepresentationID\$/.test((a.media||'')+(a.initialization||''))){warning(out,'Template requires an undeclared representation ID.');out.representations.push(item);continue;}
        const substitute=(value,number,time)=>String(value||'').replace(/\$\$|\$(RepresentationID|Bandwidth|Number|Time)(?:%0(\d+)d)?\$/g,(all,key,width)=>{if(Number(width)>64)throw Error('DASH number padding exceeds inspection bound.');return all==='$$'?'$':String(key==='RepresentationID'?id:key==='Bandwidth'?item.bandwidth:key==='Time'?time:number).padStart(Number(width)||0,'0');});
        if(a.initialization)ref(out,substitute(a.initialization,start,0),base,{kind:'initialization',representationId:id});
        const timeline=chain.slice().reverse().map(el=>children(el,'SegmentTimeline')[0]).find(Boolean),segments=timeline?children(timeline,'S'):[];let time=0,number=start;
        if(segments.length)for(let i=0;i<segments.length;i++){
          const segment=segments[i],d=Number(segment.getAttribute('d')),t=segment.getAttribute('t'),r=Number(segment.getAttribute('r'))||0;if(t!==null)time=Number(t);
          if(!Number.isFinite(time)||!(d>0)){warning(out,'Invalid SegmentTimeline timing.');continue;}
          let count=r+1;if(r<0){const next=segments[i+1]?.getAttribute('t'),until=next!==null&&next!==undefined?Number(next):periodDuration*scale+Number(a.presentationTimeOffset||0);count=until>time?Math.ceil((until-time)/d):LIMIT.refs;warning(out,'Open-ended timeline is bounded; samples do not imply full live coverage.');}
          if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(time+count*d)){warning(out,'Unsafe timeline repeat or timestamp omitted.');continue;}
          out.segmentCount+=count;
          for(let j=0;j<Math.min(count,LIMIT.refs);j++){ref(out,substitute(a.media,number+j,time+j*d),base,{kind:'segment',representationId:id,time:time+j*d});if(out.refs.length>=LIMIT.refs)break;}
          time+=count*d;number+=count;
        }else if(a.media){const count=a.duration&&periodDuration?Math.ceil(periodDuration*scale/Number(a.duration)):1;if(!Number.isSafeInteger(count)||count<1){warning(out,'Invalid segment duration/count.');continue;}out.segmentCount+=count;for(let j=0;j<Math.min(count,LIMIT.refs);j++)ref(out,substitute(a.media,start+j,j*Number(a.duration||0)),base,{kind:'segment',representationId:id});if(!periodDuration)warning(out,'Duration unknown; template shows an example, not every segment.');}
      }else if(list){
        const init=children(list,'Initialization')[0];if(init?.getAttribute('sourceURL'))ref(out,init.getAttribute('sourceURL'),base,{kind:'initialization',representationId:id,range:init.getAttribute('range')});
        const segments=children(list,'SegmentURL');out.segmentCount+=segments.length;for(const segment of segments)ref(out,segment.getAttribute('media'),base,{kind:'segment',representationId:id,range:segment.getAttribute('mediaRange')});
      }else if(segmentBase){item.segmentBase={indexRange:segmentBase.getAttribute('indexRange')||'',initialization:children(segmentBase,'Initialization')[0]?.getAttribute('range')||''};}
      else if(/^https?:/i.test(base)&&base!==url&&!new URL(base).pathname.endsWith('/')){item.url=base;item.singleFile=true;ref(out,base,url,{...item,kind:role==='audio'?'audio':'file'});}
      else warning(out,'A representation has no addressable file or segment declaration.');
      out.representations.push(item);
    }
    if(nodes.length>128){out.partial=true;warning(out,'Representations limited to 128.');}
    if(!nodes.length)warning(out,'No representations were declared.');
    return out;
  }
  async function parse(text,url,format,signal){return /^\uFEFF?\s*#EXTM3U/.test(text)?hls(text,url,signal):format==='mpd'||/^\s*(?:<\?xml[^>]*>\s*)?<(?:(?:\w+):)?MPD[\s>]/.test(text)?dash(text,url,signal):hls(text,url,signal);}
  function native(format){const media=win.document?.createElement('video');return format==='m3u8'?!!(media?.canPlayType('application/vnd.apple.mpegurl')||media?.canPlayType('application/x-mpegURL')):format==='mpd'?!!media?.canPlayType('application/dash+xml'):true;}
  return {LIMIT,address,literal,describe,label,state,privateElement,privateDocument,data,read,parse,native,sniff};
}
