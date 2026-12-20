/* Injected only on a native Nous toolbar tap. No global network interception. */
(() => {
  const host=document.getElementById('nous-bookmarklet');
  if(!host||!host.shadowRoot)return;
  const channelToken="NOUS_ANDROID_CHANNEL_TOKEN";
  let port=null,busy=false,pending=null,closed=false;
  const limit=16*1024*1024;
  const receive=event=>{
    /* Android native messages have an opaque source origin. Native delivery is
       constrained to the exact main-frame origin; this nonce correlates launches,
       and is not a confidentiality boundary against the inspected page. */
    const pageSource=event.source===window&&event.origin===location.origin;
    const nativeSource=event.source===null&&['','null',location.origin].includes(event.origin);
    if((!pageSource&&!nativeSource)||typeof event.data!=='string'||event.data.length>512||!event.ports[0]||port)return;
    let message;try{message=JSON.parse(event.data);}catch{return;}
    if(message.type!=='nous-native-port'||message.token!==channelToken)return;
    port=event.ports[0];port.onmessage=event=>{if(pending){const resolve=pending;pending=null;resolve(JSON.parse(event.data));}};port.start();host.dataset.nousNativeSave='ready';
  };
  const request=data=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending=null;reject(Error('Native save timed out'));},120000);
    pending=value=>{clearTimeout(timer);if(value.error)reject(Error(value.error));else resolve(value);};port.postMessage(JSON.stringify(data));
  });
  const click=async event=>{
    const anchor=event.target.closest&&event.target.closest('a[download]');if(!anchor||!port)return;
    const url=anchor.href;if(!/^(https?:|blob:|data:)/i.test(url))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(busy){alert('A Nous file save is already in progress.');return;}
    busy=true;
    try{
      if(/^https?:/i.test(url)){await request({type:'url',url,name:anchor.download});return;}
      /* Local object reads only. Remote assets are never fetched through this adapter. */
      if(/^data:/i.test(url)&&url.length>Math.ceil(limit*4/3)+1024)throw Error('Embedded file exceeds the 16 MiB save limit.');
      const response=await fetch(url),reader=response.body&&response.body.getReader();
      if(!reader)throw Error('This WebView cannot stream local downloads. Copy the result instead.');
      const declared=Number(response.headers.get('content-length')||0);if(declared>limit){await reader.cancel();throw Error('Local file save is limited to 16 MiB. Use Open for larger videos.');}
      try{
        await request({type:'begin',name:anchor.download,mime:response.headers.get('content-type')||'application/octet-stream'});
        let total=0;
        while(!closed){const next=await reader.read();if(next.done)break;total+=next.value.length;if(total>limit)throw Error('Local file exceeds the 16 MiB save limit.');
          for(let offset=0;offset<next.value.length;offset+=65536){const chunk=next.value.subarray(offset,offset+65536);let binary='';for(let i=0;i<chunk.length;i++)binary+=String.fromCharCode(chunk[i]);await request({type:'chunk',data:btoa(binary)});}}
        if(closed)throw Error('The inspector closed before saving completed.');await request({type:'finish'});
      }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
    }catch(error){if(port)port.postMessage(JSON.stringify({type:'cancel'}));if(!closed)alert('Nous: '+error.message);}finally{busy=false;}
  };
  const observer=new MutationObserver(()=>{if(!host.isConnected){closed=true;observer.disconnect();host.shadowRoot.removeEventListener('click',click,true);window.removeEventListener('message',receive);const active=port;port=null;if(pending){const finish=pending;pending=null;finish({error:'Inspector closed before saving completed'});}if(active){active.postMessage(JSON.stringify({type:'closed'}));active.close();}delete host.dataset.nousNativeSave;}});
  observer.observe(host.parentNode,{childList:true});host.shadowRoot.addEventListener('click',click,true);window.addEventListener('message',receive);
})();
