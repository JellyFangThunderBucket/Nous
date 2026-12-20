  let mediaResolution=null;
  function cancelMediaResolution(){
    if(!mediaResolution)return;
    mediaResolution.request?.abort();mediaResolution.life.abort();mediaResolution.playerLife?.abort();
    clearTimeout(mediaResolution.timer);clearTimeout(mediaResolution.nativeTimer);
    for(const url of mediaResolution.owned)URL.revokeObjectURL(url);
    mediaResolution=null;
  }
  function mediaDocument(){return currentScan?.mode==='host'?document:livePage(inspectedFrame)?.doc||null;}
  function mediaPlayerDocument(doc,url,depth=0,budget={frames:0}){
    if(!doc||depth>2)return null;
    for(const frame of doc.querySelectorAll('iframe,frame')){
      if(++budget.frames>20)return null;
      if(createNousMedia().privateElement(frame))continue;
      let child;try{child=frame.contentDocument;}catch{}
      const declared=createNousMedia().address(frame.getAttribute('src'),doc.baseURI);
      if(declared===url||child?.URL===url)return child;
      if(child){const match=mediaPlayerDocument(child,url,depth+1,budget);if(match)return match;}
    }
    return null;
  }
  function showMediaResolution(entry,token,status){
    const resolver=createNousMedia(),panel=document.createElement('div');panel.className='mediapanel';canvas.append(panel);
    const work={life:new AbortController(),owned:new Set(),request:null,timer:0,nativeTimer:0,text:'',result:null};mediaResolution=work;
    const current=()=>!closed&&token===previewToken&&mediaResolution===work;
    const actions=document.createElement('div');actions.className='contenttools';panel.append(actions);
    const info=document.createElement('p');info.className='contentnote';info.id='media-status';panel.append(info);
    const metadata=document.createElement('pre');metadata.className='contentvalue';metadata.id='media-metadata';panel.append(metadata);
    const stage=document.createElement('div');stage.className='mediastage';panel.append(stage);
    const declarations=document.createElement('div');declarations.id='media-references';panel.append(declarations);
    function message(text){if(current()){info.textContent=text;status(text);}}
    function details(value){if(current()){metadata.textContent=JSON.stringify(value,null,2);entry.mediaInspection={...value,inspectedAt:new Date().toISOString()};}}
    function button(label,fn){const node=document.createElement('button');node.className='actionpill';node.textContent=label;node.onclick=fn;actions.append(node);return node;}
    function syncDownload(){
      const reason=entry.mediaKind==='segment'?'A segment is not a complete video.':entry.manifest?'A streaming manifest is not a video file.':entry.mediaKind==='player'?'This is an embedded player, not a video file.':entry.objectKind==='MediaSource'?'MediaSource streams cannot be downloaded as a file.':entry.protectedMedia?'Protected media requires its original player.':entry.mediaRole==='audio'?'This is an audio track, not a video file.':entry.session&&entry.objectKind!=='Blob'?'Inspect first to identify a readable ordinary Blob.':! /^(https?:|blob:|data:)/i.test(entry.value)?'No downloadable video URL is available.':'';
      download.disabled=!!reason;download.title=reason||'Download the detected video file';
    }
    const download=button('Download',async()=>{
      if(!current()||download.disabled)return;
      try{
        if(resolver.privateDocument(mediaDocument(),currentScan.url))throw Error('This private/session page is excluded from media downloads.');
        let url=entry.value;
        if(entry.inline){download.disabled=true;const data=await resolver.data(url,work.life.signal);if(!current())return;url=URL.createObjectURL(new Blob([data.bytes],{type:data.mime}));downloads.add(url);const owned=url;later(()=>{URL.revokeObjectURL(owned);downloads.delete(owned);},30000);}
        const link=document.createElement('a');link.href=url;link.download='nous-video'+(/^(mp4|m4v|mov|webm|ogv|ogg|mkv|avi|3gp|mpeg|mpg)$/.test(entry.format)?'.'+entry.format:'');link.target='_blank';link.rel='noopener noreferrer';root.append(link);link.click();link.remove();
        message('Download requested. The browser or server may open the video instead; use its native Save or Share control if needed.');
      }catch(error){if(current())message(error.message||'The browser could not request this download.');}
      finally{if(current())syncDownload();}
    });syncDownload();
    const sourceButton=button('Sources',()=>{if(work.text&&current())setSourcesView(true,true,{text:work.text,url:entry.inline?'Embedded media':work.result?.url||entry.value});});sourceButton.dataset.nousFeature='sources';sourceButton.disabled=true;sourceButton.hidden=!preferences.visibility.sourcestab;
    const copyButton=button('Copy details',()=>{const core=contentCore(),context=contentContext(),url=entry.mediaPageUrl||context.url,rows=core.resourceRecords([entry],{...context,url,doc:context.url===url?context.doc:null,resourceSourceUrl:url});for(const row of rows)row.sourceDocumentUrl=entry.mediaDocumentUrl||row.sourceDocumentUrl;copyText(core.exportData(rows,'json',{includeTechnical:true}));});
    copyButton.title='Copy sanitized inspection details; URL Copy remains exact';
    async function run(control,read){
      work.request?.abort();clearTimeout(work.timer);
      const request=new AbortController();work.request=request;control.disabled=true;work.timer=setTimeout(()=>request.abort(),12000);message('Inspecting selected media…');
      try{if(resolver.privateDocument(mediaDocument(),currentScan.url))throw Error('This private/session page is excluded from media inspection.');const value=await read(request.signal);if(current()&&work.request===request)return value;}
      catch(error){if(current()&&work.request===request)message(request.signal.aborted?'Inspection cancelled or timed out. Tap Inspect to retry.':error.name==='TypeError'?'Browser could not read this response (CORS, network, authentication or URL expiry). Native playback may have different access.':error.message||'Inspection unavailable under browser access rules.');}
      finally{if(work.request===request){clearTimeout(work.timer);work.request=null;}if(current())control.disabled=false;}
    }
    function childEntry(ref){
      const described=resolver.describe(ref.url,entry.value,ref.mime||'',true)||{format:'',mediaKind:'file'};
      const format=ref.kind==='variant'||ref.kind==='audio'&&/\.m3u8(?:[?#]|$)/i.test(ref.url)?'m3u8':described.format;
      const declarationUrl=entry.inline||entry.session?entry.mediaDocumentUrl:work.result?.url||entry.value;
      return {...entry,...described,type:'Video',value:ref.url,url:true,label:[ref.kind,ref.name,ref.resolution,ref.bandwidth,ref.codecs].filter(Boolean).join(' · '),format,mediaKind:format==='m3u8'||format==='mpd'?'manifest':described.mediaKind,manifest:/^(m3u8|mpd)$/.test(format),mediaRole:ref.kind==='audio'||ref.role==='audio'?'audio':'video',protectedMedia:!!ref.protected,source:'Manifest declaration',session:false,inline:false,observed:false,objectKind:'unknown',mediaInspection:undefined,mediaDocumentUrl:declarationUrl,mediaEvidence:[{source:'Manifest declaration',sourceDocumentUrl:declarationUrl}],associations:[]};
    }
    function references(out){
      declarations.replaceChildren();const groups=new Map();
      for(const ref of out.refs||[]){const group=/segment|initialization/.test(ref.kind)?'Segments and initialization':/audio|subtitle|text|caption/.test(ref.kind)?'Audio and subtitles':'Variants and media';if(!groups.has(group))groups.set(group,[]);groups.get(group).push(ref);}
      for(const [label,refs] of groups){
        const section=document.createElement('details'),summary=document.createElement('summary');summary.textContent=label+' · '+refs.length;section.append(summary);declarations.append(section);
        section.ontoggle=()=>{if(!section.open||section.dataset.loaded)return;section.dataset.loaded='true';let offset=0;
          const more=document.createElement('button');more.className='more';more.textContent='Show more declarations';
          const append=()=>{more.remove();for(const ref of refs.slice(offset,offset+32)){
            const row=document.createElement('div');row.className='mediaref';
            const title=document.createElement('p');title.className='contentnote';title.textContent=[ref.kind,ref.name,ref.id,ref.representationId,ref.language,ref.resolution,ref.bandwidth,ref.codecs,ref.range?'range '+ref.range:''].filter(Boolean).join(' · ');row.append(title);
            const url=document.createElement('pre');url.className='contentvalue';url.textContent=ref.url;row.append(url);
            const tools=document.createElement('div');tools.className='contenttools';
            const copy=document.createElement('button');copy.className='actionpill';copy.textContent='Copy URL';copy.onclick=()=>copyText(ref.url);tools.append(copy);
            if(/^(variant|file|audio)$/.test(ref.kind)){const preview=document.createElement('button');preview.className='actionpill';preview.textContent='Peek';preview.onclick=()=>showPreview(childEntry(ref),preview);tools.append(preview);}
            const open=document.createElement('a');open.className='actionpill';open.textContent='Open';open.href=ref.url;open.target='_blank';open.rel='noopener noreferrer';tools.append(open);row.append(tools);section.append(row);
          }offset+=32;if(offset<refs.length)section.append(more);};more.onclick=append;append();
        };
      }
    }
    function resolved(out){
      if(!current())return;
      work.result=out;sourceButton.disabled=!work.text;
      const byURL=new Map((out.refs||[]).filter(ref=>/segment|initialization/.test(ref.kind)).map(ref=>[ref.url,ref]));
      for(const record of records)if(record.type==='Video'&&byURL.has(record.value)){
        record.mediaKind='segment';record.label=resolver.label(record);
        const ref=byURL.get(record.value),association={manifestUrl:entry.inline||entry.session?'':entry.value,resolvedManifestUrl:entry.inline||entry.session?'':out.url,localParent:!!(entry.inline||entry.session),format:out.kind==='HLS'?'m3u8':'mpd',representationId:ref.representationId||'',evidence:'Exact manifest URI declaration'};
        record.associations=record.associations||[];if(record.associations.length<4&&!record.associations.some(old=>old.manifestUrl===entry.value))record.associations.push(association);
      }
      if(out.kind==='HLS'||out.kind==='DASH'){entry.format=out.kind==='HLS'?'m3u8':'mpd';entry.protectedMedia=!!out.encryption?.some(item=>out.kind==='DASH'||item.keyFormat&&item.keyFormat!=='identity');preview.disabled=entry.protectedMedia||!resolver.native(entry.format);preview.title=entry.protectedMedia?'Protected declarations require the original player/key context.':preview.disabled?'Native manifest playback is not advertised.':'';}
      syncDownload();
      details({kind:out.kind,requestedUrl:entry.inline?'Embedded manifest':entry.value,resolvedUrl:entry.inline?'Embedded manifest':out.url,live:out.live,duration:out.duration,representations:out.representations,tracks:out.tracks,declaredSegments:out.segmentCount,encryption:out.encryption?.map(({uri,...item})=>({...item,...(uri?{uri:'Key URI declared; see raw Sources'}:{})})),partial:out.partial,warnings:out.warnings});
      references(out);
      message(out.kind==='player'?'Read existing accessible player declarations; no player was loaded.':(out.partial?'Partial ':'')+out.kind+' declarations inspected. '+(out.encryption?.length?'Encryption declared; no keys or licenses were read. ':'')+(out.warnings?.join(' ')||'Playback remains unverified.'));
    }
    async function inspect(signal){
      if(entry.protectedMedia&&!entry.manifest)throw Error('Protected representation requires its original player and key context. No keys or licenses are requested.');
      if(entry.mediaKind==='player'){
        const doc=mediaPlayerDocument(mediaDocument(),entry.value);
        if(!doc?.documentElement)throw Error('Player contents are unavailable or cross-origin. Use Open or Preview player; browser boundaries are unchanged.');
        if(resolver.privateDocument(doc,doc.URL))throw Error('Private/session player content is excluded.');
        const scan=scanDocument(doc,doc.URL,doc.defaultView?.performance),out={kind:'player',url:doc.URL,refs:scan.records.filter(row=>row.type==='Video').map(row=>({kind:row.mediaKind==='segment'?'segment':row.mediaKind==='player'?'player':'file',url:row.value,mime:row.mime})),warnings:scan.mediaLimited?['Discovery bounds reached.']:[],partial:!!scan.mediaLimited};
        out.refs=out.refs.filter(ref=>/^https?:/i.test(ref.url));resolved(out);return out;
      }
      if(entry.session){
        if(entry.objectKind==='MediaSource'){details({objectKind:'MediaSource',availability:'Attached to page player',playback:'Cannot duplicate or reattach page-owned buffers'});throw Error('Exposed MediaSource stream: use the original page player. Nous will not detach it or read its buffers.');}
        let local;try{local=await resolver.read(entry.value,signal,true);}catch(error){if(signal.aborted)throw error;throw Error('Opaque blob URL: revoked, unavailable or MediaSource. Its type cannot be inferred from a failed read.');}
        entry.objectKind='Blob';entry.blobVerified=true;
        syncDownload();
        if(entry.manifest){const response=await resolver.read(entry.value,signal);if(!current())return;work.text=response.text;sourceButton.disabled=false;resolved(await resolver.parse(response.text,entry.value,entry.format,signal));}
        else{details({objectKind:'Blob',mime:local.mime,byteLength:local.size,container:local.container,playback:'Unverified'});message('Readable ordinary Blob · Session only. Native decoding remains unverified.');}return local;
      }
      if(entry.inline){
        const local=await resolver.data(entry.value,signal);
        if(entry.manifest){work.text=new TextDecoder().decode(local.bytes);sourceButton.disabled=false;const out=await resolver.parse(work.text,entry.value,entry.format,signal);resolved(out);}
        else{details({objectKind:'Embedded data',mime:local.mime,byteLength:local.size,container:local.container,playback:'Unverified'});message('Embedded media decoded within the 2 MiB bound; native decoding remains unverified.');}
        return local;
      }
      if(entry.mediaKind==='segment'){details({kind:'segment',associations:entry.associations||[],playback:'Not a complete video'});message('Supporting media segment. Inspect a declared parent manifest; this fragment is not a complete video.');return;}
      if(entry.manifest){
        const response=await resolver.read(entry.value,signal);if(!current())return;work.text=response.text;sourceButton.disabled=false;
        const out=await resolver.parse(response.text,response.url,entry.format,signal);resolved(out);return out;
      }
      await nativePlayer(entry.value);return;
    }
    async function nativePlayer(url){
      if(!current())return;
      work.playerLife?.abort();work.playerLife=new AbortController();
      stage.querySelectorAll('video,audio').forEach(el=>{el.pause();el.removeAttribute('src');el.load();});stage.replaceChildren();clearTimeout(work.nativeTimer);
      const media=document.createElement(entry.mediaRole==='audio'?'audio':'video');media.controls=true;media.preload='metadata';media.playsInline=true;
      const loaded=()=>{if(!current())return;clearTimeout(work.nativeTimer);details({kind:'Native media metadata',mime:entry.mime||'unverified',duration:Number.isFinite(media.duration)?media.duration:'live or unknown',width:media.videoWidth||undefined,height:media.videoHeight||undefined,readyState:media.readyState,playback:'Metadata loaded; playback unverified'});message('Metadata loaded. Use native controls to play; no autoplay.');};
      media.addEventListener('loadedmetadata',loaded,{signal:work.playerLife.signal});
      media.addEventListener('playing',()=>{if(current()){clearTimeout(work.nativeTimer);entry.playbackStatus='Playback started in Peek';if(entry.mediaInspection){entry.mediaInspection.playback=entry.playbackStatus;metadata.textContent=JSON.stringify(entry.mediaInspection,null,2);}message(entry.playbackStatus);}},{signal:work.playerLife.signal});
      media.addEventListener('error',()=>{if(current()){clearTimeout(work.nativeTimer);message(({1:'Media load aborted.',2:'Media network/load failure; access or URL expiry may be involved.',3:'Native decoder could not decode this media.',4:'Media format, codec or source is unsupported here.'})[media.error?.code]||'Native media is unavailable. Use the original player or Open.');}},{signal:work.playerLife.signal});
      work.nativeTimer=setTimeout(()=>{if(current())message('Metadata is still unavailable. The browser may be waiting, blocked or unable to decode this source.');},12000);
      media.src=url;stage.append(media);message('Loading native metadata. Preload is a browser hint; nothing is played automatically.');
    }
    const inspectButton=button(entry.manifest?'Inspect manifest':entry.mediaKind==='player'?'Inspect existing player':'Inspect',()=>run(inspectButton,inspect));
    const preview=button(entry.mediaKind==='player'?'Preview player':'Preview',()=>run(preview,async signal=>{
      if(entry.mediaKind==='player'){showPreview({...entry,type:'Frames',mediaKind:undefined},preview);return;}
      if(entry.mediaKind==='segment')throw Error('A media fragment is not a complete video. Inspect its manifest.');
      if(entry.protectedMedia)throw Error('Protected media requires the original player and key context.');
      if(entry.manifest&&!resolver.native(entry.format))throw Error('This browser does not advertise native '+(entry.format==='mpd'?'DASH':'HLS')+' playback. Inspect representations/tracks or use the original player; MSE alone is not a manifest player.');
      if(entry.session){const local=entry.blobVerified?{}:await inspect(signal);if(!local||!current())return;}
      let url=entry.value;
      if(entry.inline){const data=await resolver.data(url,signal);work.playerLife?.abort();for(const old of work.owned)URL.revokeObjectURL(old);work.owned.clear();url=URL.createObjectURL(new Blob([data.bytes],{type:data.mime}));work.owned.add(url);url+=new URL(entry.value).hash;}
      if(current())await nativePlayer(url);
    }));
    if(entry.mediaKind==='segment'||entry.objectKind==='MediaSource'||entry.protectedMedia){preview.disabled=true;preview.title=entry.mediaKind==='segment'?'Segments are supporting evidence, not complete videos.':'Use the original page player/key context.';}
    if(entry.manifest&&!resolver.native(entry.format)){preview.disabled=true;preview.title='Native manifest playback is not advertised by this browser.';}
    for(const association of entry.associations||[])if(association.manifestUrl)button('Inspect parent manifest',()=>showPreview({...entry,value:association.manifestUrl,mediaKind:'manifest',manifest:true,format:association.format,session:false,inline:false,associations:[]},inspectButton));
    metadata.textContent=JSON.stringify({kind:entry.mediaKind,format:entry.format||'unknown',mime:entry.mime||'unknown',confidence:entry.confidence||'low',discovery:entry.mediaEvidence||entry.source,objectKind:entry.session?entry.objectKind:undefined,associations:entry.associations},null,2);
    message(entry.mediaKind==='segment'?'Media segment · supporting evidence only. No complete video is established.':entry.session?'Session only. Inspect first; opaque URLs may be revoked or belong to MediaSource.':entry.manifest?(resolver.native(entry.format)?'Native manifest playback is advertised. Inspect declarations or Preview explicitly.':'Native manifest playback is not advertised here. Inspect declarations or use the original player.'):entry.declaration?entry.declaration+'. Source markup exposes this candidate; loading and playback are unverified. Preview or Inspect explicitly.':'Candidate media. Preview or Inspect explicitly; decoding/playback is unverified.');
    if(entry.source)status('Discovered via '+entry.source+' · '+info.textContent);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&current()){work.request?.abort();clearTimeout(work.timer);clearTimeout(work.nativeTimer);}},{signal:work.life.signal});
    actions.insertBefore(preview,download);actions.insertBefore(inspectButton,sourceButton);
  }
