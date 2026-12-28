/* The inspected document never renders private rule values or edits. */
function createPrivateWorkbenchController(){
  const api=platformContext.api,session=Array.from(crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,'0')).join(''),panel=$('#wb-panel'),frame=document.createElement('iframe'),message=document.createElement('p'),open=document.createElement('button');
  frame.title='Nous private Extract';frame.style.cssText='width:100%;height:100%;min-height:260px;border:0;flex:1';frame.allow='clipboard-write';message.className='contentnote';message.textContent='Loading private extension library…';open.className='actionpill';open.hidden=true;open.textContent='Open private Extract';open.title='Use an extension page if this website blocks embedded extension frames.';panel.replaceChildren(message,open,frame);
  const sources=createNousWorkbenchSources({window,spec:nousWorkbenchDefinitions(),core:()=>contentCore(),getContext:contentContext,resources:()=>records});let url='',gone=false,ready=false,pendingCapture=null;
  const view=()=>({url:contentContext().url,theme:preferences.theme,mode:preferences.interfaceMode,density:preferences.density,migrationWarning:workbenchLibrary?.state().error||''});
  function notify(event='view'){if(gone)return;api.runtime.sendMessage({channel:'nous-private-workbench-view',session,event,view:view()}).catch(()=>{});}
  const unsubscribeLibrary=workbenchLibrary.subscribe(()=>notify());
  const state={selection:null,sources,view:null,setMode:()=>notify(),render:()=>notify(),stop:()=>notify('pause'),destroy(){gone=true;unsubscribeLibrary();pendingCapture?.abort();api.runtime.onMessage.removeListener(receive);api.runtime.sendMessage({channel:'nous-private-workbench-view',session,event:'closed'}).catch(()=>{});frame.remove();}};
  async function handle(action,payload={}){
    if(action==='context'){ready=true;message.hidden=true;open.hidden=true;return view();}
    if(action==='cancel'){if(pendingCapture?.id===payload.requestId)pendingCapture.abort();return true;}
    if(action==='source'){if(!nousWorkbenchDefinitions().sources.includes(payload.kind))throw Error('Unsupported source.');pendingCapture?.abort();const request=new AbortController();request.id=payload.requestId;pendingCapture=request;const stop=()=>request.abort();controller.signal.addEventListener('abort',stop,{once:true});try{const input={format:['html','json'].includes(payload.format)?payload.format:undefined,selection:state.selection};return await sources.capture(payload.kind,input,request.signal);}finally{controller.signal.removeEventListener('abort',stop);if(pendingCapture===request)pendingCapture=null;}}
    if(action==='collection'){if(typeof payload.text!=='string'||payload.text.length>2000000)throw Error('Invalid result collection.');contentCore().importCollection(payload.text);return {error:contentCore().history().error};}
    if(action==='peek'){if(typeof payload.url!=='string'||!/^https?:\/\//i.test(payload.url)||payload.url.length>20000)throw Error('Unsupported preview URL.');const record=records.find(row=>row.value===payload.url);showPreview(record||{type:'Links',url:true,value:payload.url,label:'Extracted URL',source:'User-selected extraction result'},panel);return true;}
    if(action==='capture'){if(typeof payload.id!=='string')throw Error('Invalid saved capture.');setWorkbenchView(false,false);setContentView(true);contentSelection=payload.id;contentTechnical=true;$('#content-technical').checked=true;refreshContentHistory();$('#content-history').value=payload.id;$('#content-category').value='all';renderContent();return true;}
    if(action==='count'){if(Number.isInteger(payload.count)&&payload.count>=0&&payload.count<=1000)$('#total').textContent=payload.count+' results';return true;}
    throw Error('Unsupported private workbench action.');
  }
  function receive(request,sender,respond){if(sender?.id!==api.runtime.id||request?.channel!=='nous-private-workbench-host'||request.session!==session||gone)return false;handle(request.action,request.payload).then(value=>respond({ok:true,value}),reason=>respond({ok:false,error:reason.message}));return true;}
  api.runtime.onMessage.addListener(receive);
  api.runtime.sendMessage({channel:'nous-rule-library-v1',op:'identity'}).then(reply=>{if(!reply?.ok||gone)return;const {tabId,frameId}=reply.value;url=api.runtime.getURL('workbench.html')+'#'+encodeURIComponent(JSON.stringify({session,tabId,frameId}));frame.src=url;message.textContent='Private extension frame · if blocked by this page, use Open private Extract.';});
  later(()=>{if(!gone&&!ready){message.textContent='This page may block private extension frames. Open Extract in an extension page.';message.hidden=false;open.hidden=false;}},5000);
  on(open,'click',event=>{if(event.isTrusted&&url)api.runtime.sendMessage({channel:'nous-rule-library-v1',op:'open-workbench',url}).catch(()=>{});});
  return state;
}
