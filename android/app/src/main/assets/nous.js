/* Generated from Nous_Source.js; sha256: e7ca0af6ee78765a3767b5ae75fd328ebbd3607e12ce37a4e86f5a7c22fba8ea. Do not edit. */
(() => {
  const api=globalThis.browser||globalThis.chrome;
/* Private isolated-world transport. Never send rules through webpage messages. */
function createNousExtensionPlatform(api,{mediaEvidence=true}={}){
  const listeners=new Set();let initial=null,error='',closed=false,media=[],refresh=null;
  function request(command){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Extension storage did not respond. Your draft remains in the editor.')),8000);Promise.resolve(api.runtime.sendMessage({channel:'nous-rule-library-v1',...command})).then(reply=>{clearTimeout(timer);if(!reply?.ok)reject(Error(reply?.error||'Extension storage unavailable.'));else resolve(reply.value);},reason=>{clearTimeout(timer);reject(reason);});});}
  function changed(changes,area){if(closed||area!=='local'||!changes['nous.rule-library.v1'])return;const value=changes['nous.rule-library.v1'].newValue;if(value===undefined)error='Global rule storage was cleared outside Nous. Reopen before saving; the loaded copy is available for export.';else{if(!initial||!Number.isSafeInteger(initial.revision)||value.revision>=initial.revision)initial=value;error='';}for(const listener of listeners)listener({value:initial,error});}
  async function refreshEvidence(){if(refresh)return refresh;refresh=request({op:'evidence'}).then(value=>{if(!closed&&Array.isArray(value))media=value;}).catch(()=>{}).finally(()=>refresh=null);return refresh;}
  return {privateUI:true,api,workerURL:api.runtime.getURL('workbench-worker.js'),async initialize(){if(!api.storage?.onChanged?.addListener){error='Extension storage is unavailable in this browser. Rules remain session-only; use configuration import/export.';if(mediaEvidence)await refreshEvidence();return;}api.storage.onChanged.addListener(changed);await Promise.all([request({op:'read'}).then(value=>{if(!initial||value.revision>=initial.revision)initial=value;}).catch(reason=>error=reason.message),mediaEvidence?refreshEvidence():Promise.resolve()]);},snapshot:()=>({value:initial,error}),subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},async commit(command){const value=await request(command);initial=value;error='';return value;},refreshEvidence,evidence:()=>media,destroy(){closed=true;listeners.clear();api.storage?.onChanged?.removeListener(changed);initial=null;media=[];}};
}

  const NOUS_PLATFORM=api?.runtime?.id&&api?.runtime?.sendMessage?createNousExtensionPlatform(api):null;
  const launch=()=>{
  const id='nous-bookmarklet',previous=document.getElementById(id);
  try{
/* NOUS_SOURCE_START */
/* Nous 2.6.6 — Pixel refinement. Follow the thread. Standalone, local resource inspector. */
(() => {
  'use strict';
  const platformContext=typeof NOUS_PLATFORM==='object'?NOUS_PLATFORM:null;
  const ID = 'nous-bookmarklet';
  const existing = document.getElementById(ID);
  if (existing) { existing.dispatchEvent(new Event('nous:close')); return; }
  const legacy = document.getElementById('resource-radar-bookmarklet');
  if (legacy) legacy.remove();
  const previousFocus = document.activeElement;
  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;isolation:isolate!important;';
  const root = host.attachShadow({mode:'open'});
  /* NOUS_INTERFACE_FEATURES_START */
/* Interface exposure is separate from capability availability. All shipped
   capabilities are bundled; modes never change engines, data or export rights. */
function createNousInterfaceFeatures(){
  const modes=Object.freeze(['standard','developer']),catalog=Object.freeze(Object.fromEntries([
    ['discovery',modes],['content',modes],['presets',modes],['copy',modes],['export',modes],['collections',modes],['themes',modes],
    ['notes',['developer']],['inspectionLock',['developer']],['liveWorkspace',['developer']],['elements',['developer']],['sources',['developer']],['ruleEditor',['developer']],['pipelines',['developer']],['diagnostics',['developer']],['technical',['developer']],['customization',['developer']],['presetChooser',['standard']],['basicDetails',['standard']]
  ].map(([id,interfaces])=>[id,Object.freeze({id,interfaces:Object.freeze([...interfaces]),delivery:'bundled'})])));
  const normalize=mode=>modes.includes(mode)?mode:'standard',available=id=>Object.prototype.hasOwnProperty.call(catalog,id);
  return Object.freeze({version:1,modes,catalog,normalize,available,visible:(id,mode)=>available(id)&&catalog[id].interfaces.includes(normalize(mode)),
    css:()=>modes.map(mode=>Object.keys(catalog).filter(id=>!catalog[id].interfaces.includes(mode)).map(id=>'.dock[data-interface="'+mode+'"] [data-nous-feature="'+id+'"]{display:none!important}').join('')).join('\n')});
}
  /* NOUS_INTERFACE_FEATURES_END */
  const interfaceFeatures=createNousInterfaceFeatures();
  const icons = {
    notebook:'<path d="M5 3h14v18H5zM3 7h4M3 12h4M3 17h4M10 7h5M10 11h5"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.7-1.5M12 14v3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    chevron:'<path d="m6 15 6-6 6 6"/>',
    edit:'<path d="m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4"/>',
    settings:'<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 6.1a8 8 0 0 1 13.2 3M17.9 17.9a8 8 0 0 1-13.2-3"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M15 4H7a3 3 0 0 0-3 3v8"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    minimize:'<path d="M6 12h12"/>',
    expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    restore:'<path d="M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5"/>',
    external:'<path d="M14 3h7v7m0-7L10 14M10 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-4"/>',
    arrow:'<path d="m9 5 7 7-7 7"/>',
    back:'<path d="m15 5-7 7 7 7"/>',
    link:'<path d="m10 14 4-4m-6 6-2 2a4.2 4.2 0 0 1-6-6l4-4a4.2 4.2 0 0 1 6 0m2 0 2-2a4.2 4.2 0 0 1 6 6l-4 4a4.2 4.2 0 0 1-6 0" transform="translate(2 0)"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5-8 10M3 16l4-4 4 4"/>',
    video:'<rect x="3" y="4" width="18" height="16" rx="5"/><path d="m10 8 6 4-6 4Z"/>',
    audio:'<path d="M9 17V5l11-2v12M9 8l11-2"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="16.5" cy="16" rx="3.5" ry="3"/>',
    code:'<path d="m7 6-5 6 5 6m10-12 5 6-5 6m-4-15-3 18"/>',
    style:'<path d="M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    frame:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h18M8 9v12"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    network:'<circle cx="12" cy="4" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 6v5m-7 6v-6h14v6"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    thread:'<path d="M4 18V7a3 3 0 0 1 5.3-1.9l6.4 13.8A3 3 0 0 0 21 17V6"/>',
    target:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  };
  const icon = (name, cls='') => '<svg class="icon '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.link)+'</svg>';
  const mark = '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M9 26V11a3 3 0 0 1 5.5-1.7l7 17.4A3 3 0 0 0 27 25V10" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="27" cy="6" r="2" fill="currentColor"/></svg>';
  root.innerHTML = `<style>
    :host{all:initial;color-scheme:light}
    *,*::before,*::after{box-sizing:border-box}
    button,input,a{-webkit-tap-highlight-color:transparent}
    button,input{font:inherit}
    button{border:0;cursor:pointer;touch-action:manipulation}
    button:disabled{opacity:.4;cursor:default}
    button:focus-visible,a:focus-visible,[tabindex]:focus-visible{outline:2px solid #25846c;outline-offset:-3px}
    button:active:not(:disabled){background:#d5ebe3}
    button svg{pointer-events:none}
    [hidden]{display:none!important}
    .icon{display:block;width:18px;height:18px;flex:none}
    .dock{--mint:#85e2ce;--text:#253f37;--muted:#63786f;--line:#cddbd5;position:absolute;inset:0;pointer-events:none;font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;letter-spacing:0;color:var(--text);text-align:left;-webkit-font-smoothing:antialiased}
    .sheet,.preview{position:absolute;pointer-events:auto;left:50%;transform:translateX(-50%);width:min(100%,900px);display:flex;flex-direction:column;min-height:0;overflow:hidden;background:#f0f5f2;border:1px solid #b8cdc3;border-bottom:0;border-radius:12px 12px 0 0;box-shadow:none;color:var(--text)}
    .sheet{bottom:0}
    .preview{bottom:0;z-index:2;background:#edf4ef;border-top-color:#9fbfaf}
    .grab{height:14px;display:flex;align-items:center;justify-content:center;flex:none;touch-action:none;cursor:ns-resize;background:#e5efea}
    .grab::before{content:'';height:3px;width:38px;border-radius:3px;background:#91ada0}
    .bar{display:flex;align-items:center;gap:8px;min-height:39px;padding:0 5px 4px 10px;flex:none;background:#e5efea;border-bottom:1px solid var(--line)}
    .brandmark{display:grid;place-items:center;width:27px;height:27px;flex:none;background:var(--mint);border-radius:8px;color:#16352f}
    .brandmark svg{width:23px;height:23px}
    .brandblock{display:flex;align-items:baseline;gap:7px;flex:1;min-width:0}
    .wordmark{font-size:20px;font-weight:750;line-height:1;letter-spacing:-.9px}
    .brandtag{font-size:10px;color:#637c70;white-space:nowrap}
    .windowtools{display:flex;gap:1px;flex:none}
    .iconbutton{display:grid;place-items:center;width:38px;height:34px;flex:none;border-radius:4px;background:transparent;color:#587165}
    .iconbutton:hover{background:#d8e7df}
    .iconbutton .icon{width:17px;height:17px}
    #close:hover,#previewclose:hover{background:#f2dfdc;color:#8e4f49}
    .pagecontext{display:flex;align-items:center;gap:6px;min-height:27px;padding:4px 11px;background:#f6f9f7;border-bottom:1px solid #dbe4df;color:#637b6f;font-size:10px;flex:none;min-width:0}
    .pagecontext .dot{width:4px;height:4px;background:#31896f;border-radius:50%;flex:none}
    #site{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
    .totalpill{font-size:10px;color:#436e5b;white-space:nowrap;font-variant-numeric:tabular-nums}
    .tools{display:flex;align-items:stretch;flex:none;min-height:36px;overflow-x:auto;scrollbar-width:none;background:#edf3ef;border-bottom:1px solid var(--line)}
    .tools::-webkit-scrollbar{display:none}
    .tool{display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;border:0;border-right:1px solid #d5e1da;background:transparent;border-radius:0;color:#3d6351;font-size:11px;font-weight:550;white-space:nowrap}
    .tool .icon{width:14px;height:14px}
    .tool:hover{background:#dcece2}
    .tabs{display:flex;gap:0;overflow:auto;flex:none;scrollbar-width:none;overscroll-behavior:contain;background:#e7efea;border-bottom:1px solid #bfcec5;min-height:38px;padding:0}
    .tabs::-webkit-scrollbar{display:none}
    .tab{display:flex;align-items:center;justify-content:center;gap:5px;min-height:37px;padding:0 11px;white-space:nowrap;border-radius:0;border:0;border-right:1px solid #d6e0d9;border-bottom:2px solid transparent;color:#60786b;background:transparent;font-size:11px;font-weight:500;flex:none}
    .tab.active{background:#f8fcfa;color:#226c55;border-bottom-color:#329a7a;font-weight:650}
    .tab .num{font-size:9px;font-weight:500;color:#788c80;font-variant-numeric:tabular-nums}
    .tab.active .num{color:#3b8067}
    .tab .icon{height:12px;width:12px}
    .searchline{display:flex;align-items:center;gap:0;padding:6px 9px;flex:none;background:#f7faf8;border-bottom:1px solid #d9e3dc}
    .searchbox{position:relative;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #bfcec5;border-radius:5px;padding:0 9px;min-width:0;flex:1;height:34px;color:#7b9185}
    .searchbox:focus-within{border-color:#479d7c}
    .searchbox .icon{width:15px;height:15px}
    #find{color:#2c4b3c;background:transparent;border:0;outline:none;appearance:none;-webkit-appearance:none;font-size:16px;min-width:0;width:100%;height:100%;padding:0;letter-spacing:-.2px}
    #find::placeholder{color:#7f9487}
    .listhead{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:24px;padding:4px 10px;flex:none;background:#edf3ef;border-bottom:1px solid #dce5df;color:#658073;font-size:9px;font-weight:550;letter-spacing:.25px}
    #hint{font-size:9px;letter-spacing:0;font-weight:400;color:#82968a}
    .items{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0;background:#fff}
    .item{display:flex;align-items:center;gap:0;min-width:0;background:#fff;border:0;border-bottom:1px solid #e0e8e2;border-radius:0;margin:0}
    .item:nth-child(even){background:#f7faf8}
    .item.selected{background:#e1f2e9;border-left:2px solid #42a17e}
    .item:hover{background:#edf6f0}
    .resource{display:flex;align-items:center;gap:8px;flex:1;min-width:0;text-align:left;background:transparent;color:inherit;padding:8px 0 8px 10px;border-radius:0}
    .avatar{display:grid;place-items:center;flex:none;width:21px;height:26px;border-radius:0;color:var(--row-color,#436e99);background:transparent;align-self:flex-start;margin-top:4px}
    .avatar .icon{width:16px;height:16px}
    .itemmain{min-width:0;flex:1}
    .eyebrow{display:flex;align-items:center;gap:5px;color:#7c9083;font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:1px}
    .eyebrow .type{color:var(--row-color,#436e99);font-weight:550}
    .eyebrow .sep{width:2px;height:2px;border-radius:50%;background:#97aa9b;flex:none}
    .label{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;font-size:12px;font-weight:600;color:#2a4a3b;line-height:1.3}
    .val{font-size:10px;color:#587c69;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;line-height:1.35}
    .copyitem{display:grid;place-items:center;width:42px;min-height:53px;align-self:stretch;flex:none;background:transparent;color:#7b9385;border-radius:0}
    .copyitem .icon{width:14px;height:14px}
    .copyitem:hover{color:#257357;background:#dceee1}
    .empty{padding:24px 16px;text-align:center;color:#708777}
    .empty .avatar{margin:0 auto 9px;width:30px;height:30px}
    .empty strong{display:block;color:#365442;font-size:13px;margin-bottom:5px}
    .empty p{margin:0;line-height:1.6;font-size:11px}
    .more{display:block;min-height:36px;padding:8px 16px;margin:9px auto;background:#edf5ef;border:1px solid #c7dace;color:#3e7256;border-radius:4px;font-size:11px}
    .foot{flex:none;border-top:1px solid #c7d6cc;background:#e7efea;padding:5px 10px calc(5px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:25px}
    .sheet.split .foot{padding-bottom:5px}
    .state{display:flex;align-items:center;gap:6px;flex:1;min-width:0}
    .miniicon{display:grid;place-items:center;color:#49806a;flex:none}
    .miniicon .icon{width:13px;height:13px}
    .statecaption{font-size:9px;color:#5c7b68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .footbrand{font-size:9px;color:#748e7d;white-space:nowrap}
    .toast{position:absolute;bottom:calc(35px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);max-width:calc(100% - 24px);padding:8px 12px;border:1px solid #a1c4af;border-radius:5px;background:#e3f4e9;color:#2c674b;font-size:11px;font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;z-index:4}
    .sheet.minimized{width:min(100%,900px);border-radius:10px 10px 0 0;bottom:0!important}
    .sheet.minimized .bar{height:49px;min-height:49px;padding:6px 5px 6px 10px;border-bottom:0}
    .sheet.minimized>.grab,.sheet.minimized>.pagecontext,.sheet.minimized>.tools,.sheet.minimized>.tabs,.sheet.minimized>.searchline,.sheet.minimized>.listhead,.sheet.minimized>.items,.sheet.minimized>.foot{display:none}
    .peekbar{display:flex;align-items:center;gap:7px;min-height:38px;padding:0 5px 4px 10px;flex:none;background:#e5efea;border-bottom:1px solid #cfddd3}
    .peekmark{display:grid;place-items:center;width:22px;height:26px;color:#3d8769;flex:none}
    .peekmark .icon{width:17px;height:17px}
    .peektitle{flex:1;min-width:0}
    .peektitle strong{display:block;font-size:12px;font-weight:650;color:#2d5941}
    .peektitle small{display:block;font-size:9px;color:#708a77;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .peekbar .iconbutton{width:34px;height:32px}
    .actionpill{display:flex;align-items:center;justify-content:center;gap:5px;min-height:31px;padding:0 9px;border:1px solid #b8cfc0;border-radius:4px;background:#f7fbf8;color:#386c4c;font-size:10px;font-weight:600}
    .actionpill .icon{width:12px;height:12px}
    .previewaddress{display:flex;align-items:center;gap:6px;margin:0;padding:5px 10px;background:#f5f9f6;border-bottom:1px solid #d1dfd5;min-height:27px;flex:none}
    .previewaddress>.icon{width:12px;height:12px;color:#66917a}
    .previewaddress span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;color:#658572}
    .previewcanvas{position:relative;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;background:#fff}
    .previewcanvas iframe{display:block;width:100%;height:100%;border:0;background:white}
    .imagestage{height:100%;width:100%;display:flex;align-items:center;justify-content:center;overflow:auto;background:#f0f5f2;padding:8px}
    .imagestage img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:0}
    .sourcespanel .listhead>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .dock[data-theme="dark"] .mediapanel{background:#1f2b23}
    .mediapanel{display:block;width:100%;min-height:0;overflow:auto;padding:9px;background:var(--content-surface,#f0f5f2);color:var(--text)}
    .mediapanel .contentvalue{white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px}
    .previewcanvas .mediapanel video{height:auto;max-height:42vh}
    .mediapanel audio{display:block;width:100%}
    .mediapanel details{margin-top:8px;font-size:11px}
    .mediaref{padding:5px 0;border-bottom:1px solid var(--line)}
    .previewcanvas video{display:block;width:100%;height:100%;background:#111}
    .audiostage{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;background:#edf4ef}
    .audiostage .avatar{width:32px;height:32px;align-self:center;margin:0;color:#3c8764}
    .audiostage audio{max-width:100%;width:320px}
    .plainpreview{padding:12px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;color:#365742;font:12px/1.6 ui-monospace,SFMono-Regular,monospace}
    .previewfoot{display:flex;align-items:center;gap:6px;min-height:24px;padding:5px 10px calc(5px + env(safe-area-inset-bottom,0px));background:#e7efea;border-top:1px solid #c7d6cc;font-size:9px;color:#668370;flex:none}
    .previewfoot .icon{width:12px;height:12px;color:#49866b}
    #previewfoot{min-width:0}
    .copydialog{pointer-events:auto;position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:18px;background:#294c3c55}
    .copycard{width:min(100%,490px);padding:16px;border-radius:10px;background:#f1f7f3;border:1px solid #b4ccbc}
    .copycard header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
    .copycard h2{margin:0;font-size:16px}
    .copycard p{color:#6b8772;font-size:11px;margin:0 0 12px}
    .copycard textarea{width:100%;height:140px;resize:vertical;border-radius:4px;padding:10px;border:1px solid #b4cbba;background:#fff;color:#244d32;font:16px/1.5 ui-monospace,monospace}
    .copycard .actionpill{margin-top:10px;width:100%;height:38px;background:#d9f1e3;color:#2a6240}
    .micro .pagecontext,.micro .foot,.micro .listhead{display:none}
    @media(max-width:359px){.brandtag{display:none}.tool{padding:0 10px}.tab{padding:0 10px}.footbrand{display:none}}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}

    .dock{--accent:#329a7a;--accent-ink:#226c55;--accent-soft:#e1f2e9;--resource-size:12px}
    .dock[data-accent="blue"]{--mint:#b2d0ff;--accent:#4a76bc;--accent-ink:#2f5b99;--accent-soft:#e5efff}
    .dock[data-accent="violet"]{--mint:#cfc1ef;--accent:#8660b5;--accent-ink:#6c478f;--accent-soft:#f0eaf8}
    .dock[data-accent="amber"]{--mint:#f2d59e;--accent:#aa792d;--accent-ink:#815a20;--accent-soft:#fbf0da}
    .grab{height:32px;min-height:32px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
    .grab::before{background:#91ada0;pointer-events:none}
    .grab.held::before{width:52px;background:var(--accent)}
    .bar,.peekbar{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:ns-resize}
    .dragshield{position:absolute;inset:0;z-index:6;pointer-events:auto;touch-action:none;background:transparent;cursor:ns-resize}
    .tabstrip{display:flex;flex:none;min-width:0;background:#e7efea;border-bottom:1px solid #bfcec5}
    .tabstrip>.tabs{flex:1;min-width:0;border-bottom:0}
    .settingstab{border-left:1px solid #bfcec5;border-right:0;gap:5px}
    .settingstab .icon{width:14px;height:14px}
    .tab.active{color:var(--accent-ink);border-bottom-color:var(--accent)}
    .tab.active .num{color:var(--accent-ink)}
    .item.selected{background:var(--accent-soft);border-left-color:var(--accent)}
    .label{font-size:var(--resource-size)}
    .val{font-size:calc(var(--resource-size) - 2px)}
    .eyebrow{font-size:calc(var(--resource-size) - 3px)}
    .dock.wrapurls .val{white-space:normal;overflow-wrap:anywhere;word-break:break-word}
    .dock[data-density="comfortable"] .resource{padding-top:13px;padding-bottom:13px}
    .dock[data-density="comfortable"] .copyitem{min-height:63px}
    .sheet.minimized>.tabstrip,.sheet.minimized>.settingspanel{display:none}
    .sourcespanel{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;background:#fff}
    .dock[data-theme="dark"] .sourcespanel{background:#202b24}
    .sheet.minimized>.sourcespanel{display:none}
    .sourcecode{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;margin:0;padding:8px 10px;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2;color:var(--text);font:11px/1.55 ui-monospace,SFMono-Regular,monospace;user-select:text;-webkit-user-select:text}
    .sourcecode .sourcetag{color:#a02c98}
    .sourcecode .sourceattr{color:#c53b3b}
    .dock[data-theme="dark"] .sourcecode .sourcetag{color:#e0a1dc}
    .dock[data-theme="dark"] .sourcecode .sourceattr{color:#f3a09a}
    .settingspanel{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#fff}
    .settingsgroup{padding:9px 12px 7px;background:#edf3ef;border-bottom:1px solid #d3dfd6;color:#658073;font-size:10px;font-weight:650}
    .settingrow{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:45px;padding:8px 12px;border-bottom:1px solid #e0e8e2;font-size:12px;color:#365442}
    .settingrow select{max-width:52%;min-height:32px;padding:4px 8px;border:1px solid #bfcec5;border-radius:4px;background:#f7faf8;color:var(--text);font-family:inherit;font-size:16px}
    .settingrange{flex-wrap:wrap;gap:4px 10px}
    .settingrange output{font-size:11px;color:var(--accent-ink);font-variant-numeric:tabular-nums}
    .settingrange input{width:100%;height:27px;margin:0;accent-color:var(--accent)}
    .switchwrap{position:relative;display:inline-flex;align-items:center;flex:none;width:38px;height:24px}
    .switchwrap input{position:absolute;inset:0;z-index:1;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
    .switchtrack{display:block;width:36px;height:21px;border-radius:12px;background:#b9c8bf;pointer-events:none}
    .switchtrack::after{content:'';display:block;width:17px;height:17px;margin:2px;border-radius:50%;background:#fff}
    .switchwrap input:checked+.switchtrack{background:var(--accent)}
    .switchwrap input:checked+.switchtrack::after{transform:translateX(15px)}
    .switchwrap input:focus-visible+.switchtrack{outline:2px solid var(--accent-ink);outline-offset:2px}
    .settingsbottom{padding:12px}
    .settingsbottom .actionpill{min-height:36px;font-size:11px}
    .settingsbottom p{margin:9px 0 2px;font-size:10px;color:#708777;line-height:1.5}
    .dock[data-theme="dark"]{color-scheme:dark;--text:#dce9e3;--muted:#a0b3aa;--line:#3c4e44;--accent-ink:var(--mint);--accent-soft:#304539}
    .dock[data-theme="dark"] .previewcanvas{background:#202b24}
    .dock[data-theme="dark"] .sheet,.dock[data-theme="dark"] .preview{background:#242f29;border-color:#506356}
    .dock[data-theme="dark"] .grab,.dock[data-theme="dark"] .bar,.dock[data-theme="dark"] .peekbar{background:#2b3930;border-color:#425348}
    .dock[data-theme="dark"] .brandtag,.dock[data-theme="dark"] .iconbutton,.dock[data-theme="dark"] .pagecontext,.dock[data-theme="dark"] .peektitle small,.dock[data-theme="dark"] .previewaddress span{color:#a1b7a8}
    .dock[data-theme="dark"] .pagecontext,.dock[data-theme="dark"] .searchline,.dock[data-theme="dark"] .previewaddress{background:#26332b;border-color:#425348}
    .dock[data-theme="dark"] .tools,.dock[data-theme="dark"] .tabstrip,.dock[data-theme="dark"] .tabs,.dock[data-theme="dark"] .listhead,.dock[data-theme="dark"] .foot,.dock[data-theme="dark"] .previewfoot{background:#29372d;border-color:#425348}
    .dock[data-theme="dark"] .tool,.dock[data-theme="dark"] .tab{color:#a7bdad;border-right-color:#425348}
    .dock[data-theme="dark"] .settingstab{border-left-color:#425348}
    .dock[data-theme="dark"] .tab.active{background:#202b24;color:var(--accent-ink);border-bottom-color:var(--accent)}
    .dock[data-theme="dark"] .tab .num,.dock[data-theme="dark"] #hint{color:#8ba292}
    .dock[data-theme="dark"] .searchbox,.dock[data-theme="dark"] .copycard textarea{background:#19231d;border-color:#506356}
    .dock[data-theme="dark"] #find,.dock[data-theme="dark"] .label,.dock[data-theme="dark"] .peektitle strong,.dock[data-theme="dark"] .plainpreview,.dock[data-theme="dark"] .copycard textarea{color:#deece2}
    .dock[data-theme="dark"] #find::placeholder{color:#91a799}
    .dock[data-theme="dark"] .items,.dock[data-theme="dark"] .item,.dock[data-theme="dark"] .settingspanel{background:#202b24;border-color:#35483a}
    .dock[data-theme="dark"] .item:nth-child(even){background:#243128}
    .dock[data-theme="dark"] .item.selected{background:var(--accent-soft)}
    .dock[data-theme="dark"] .item:hover,.dock[data-theme="dark"] .iconbutton:hover,.dock[data-theme="dark"] .tool:hover{background:#344a3b}
    .dock[data-theme="dark"] .val,.dock[data-theme="dark"] .eyebrow,.dock[data-theme="dark"] .copyitem,.dock[data-theme="dark"] .statecaption,.dock[data-theme="dark"] .footbrand,.dock[data-theme="dark"] .previewfoot,.dock[data-theme="dark"] .empty,.dock[data-theme="dark"] .settingsbottom p{color:#9fb9a6}
    .dock[data-theme="dark"] .avatar,.dock[data-theme="dark"] .eyebrow .type,.dock[data-theme="dark"] .totalpill,.dock[data-theme="dark"] .miniicon,.dock[data-theme="dark"] .peekmark{color:var(--mint)}
    .dock[data-theme="dark"] .actionpill,.dock[data-theme="dark"] .more{background:#2c3d31;border-color:#506356;color:#b5d6be}
    .dock[data-theme="dark"] .settingsgroup{background:#29372d;border-color:#425348;color:#9fb9a6}
    .dock[data-theme="dark"] .settingrow{color:#dce9e3;border-color:#35483a}
    .dock[data-theme="dark"] .settingrow select{background:#2a3930;border-color:#506356}
    .dock[data-theme="dark"] .imagestage,.dock[data-theme="dark"] .audiostage,.dock[data-theme="dark"] .copycard{background:#26342b;border-color:#506356}
    .dock[data-theme="dark"] .copycard p{color:#a0b8a7}


    #inspectback{display:flex;align-items:center;gap:2px;min-height:28px;margin:-4px 0 -4px -5px;padding:0 5px;color:var(--accent-ink);background:transparent;font-size:11px;white-space:nowrap}
    #inspectback .icon{width:12px;height:12px}
    .sheet.micro.has-history:not(.minimized) .pagecontext{display:flex}
    #inspectpage{white-space:nowrap;min-height:34px;color:var(--accent-ink);background:var(--accent-soft)}
    @media(max-width:359px){.peekbar{gap:4px}.peekbar .iconbutton{width:29px}.peekbar .actionpill{padding:0 6px}}
    .revealitem{width:48px;color:var(--accent-ink);font-size:10px;font-weight:550}
    .dock.revealing .sheet,.dock.revealing:not(.revealing-frame) .preview{visibility:hidden;pointer-events:none}
    .dock.revealing-frame #viewer{display:flex!important;inset:0!important;height:auto!important;width:100%;transform:none;border:0;border-radius:0}
    .dock.revealing-frame .preview>:not(.previewcanvas),.dock.revealing-frame .previewcanvas>:not(.reveal-document){display:none!important}
    .dock.revealing-frame .reveal-document{display:block!important}
    .revealring{position:absolute;z-index:7;pointer-events:none;border:2px solid var(--accent);border-radius:4px;box-shadow:0 0 0 3px var(--accent-soft),0 0 0 9999px #10271e18}
    .revealhud{position:absolute;z-index:8;pointer-events:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(calc(100% - 20px),620px);padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#f5faf7;box-shadow:0 8px 32px #10271e26;color:var(--text)}
    .revealheading,.revealcontrols{display:flex;align-items:center;gap:8px}
    .revealheading strong{flex:1;font-size:12px;color:var(--accent-ink)}
    .revealhud .actionpill{min-height:40px;padding:0 12px}
    #revealagain{width:40px;height:40px;color:var(--accent-ink)}
    #revealurl{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;color:var(--muted);margin:4px 0}
    #revealstatus{font-size:11px;line-height:1.5;overflow-wrap:anywhere;margin:6px 0 10px}
    #revealcount{font-size:11px;font-variant-numeric:tabular-nums;min-width:60px;text-align:center}
    #revealjump{margin-left:auto}
    .dock[data-theme="dark"] .revealhud{background:#242f29}
    @media(max-height:420px){.revealhud{padding:6px 10px}.revealhud .actionpill{min-height:36px}#revealagain{height:32px}#revealurl{display:none}#revealstatus{margin:3px 0 6px;font-size:10px}}
    /* NOUS_ELEMENTS_STYLE_START */
    .elementspanel{display:flex;flex:1;min-height:0;flex-direction:column;overflow:hidden;position:relative;background:var(--surface,#fff);color:var(--text);-webkit-text-size-adjust:100%;text-size-adjust:100%}
    .elements-toolbar{display:flex;align-items:center;gap:0;min-height:36px;padding:0 3px;border-bottom:1px solid var(--line);flex:none;z-index:3}
    .elements-toolbar>.iconbutton,.elements-options>summary{width:32px;height:34px;border-radius:0;background:transparent;color:var(--muted)}.elements-toolbar .icon{width:16px;height:16px}.elements-toolbar [aria-pressed=true]{color:var(--accent-ink);background:var(--accent-soft)}
    .elements-mode{flex:1;min-width:0;padding:0 4px;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted)}
    .elements-options{flex:none;position:static}.elements-options>summary{list-style:none;cursor:pointer}.elements-options>summary::-webkit-details-marker{display:none}.elements-options>summary::marker{content:''}
    .elements-menu{position:absolute;right:3px;top:36px;width:174px;max-height:calc(100% - 36px);overflow:auto;padding:3px;border:1px solid var(--line);background:var(--surface,#fff);box-shadow:0 3px 12px #0002}.elements-menu>button,.elements-menu>label{display:flex;align-items:center;width:100%;min-height:32px;padding:4px 8px;font:11px/1.4 -apple-system,sans-serif;color:var(--text);background:transparent;white-space:nowrap;text-align:left;gap:6px}.elements-menu>button:hover{background:var(--accent-soft)}.elements-menu input{width:14px;height:14px;accent-color:var(--accent)}
    .elementstools{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:3px 5px;border-bottom:1px solid var(--line);flex:none}
    .elementstools input,.elementstools select{font:16px -apple-system,sans-serif;border:1px solid var(--line);border-radius:3px;padding:3px;background:transparent;color:var(--text);min-width:0}.elementstools input{flex:1;width:70px}.elementstools select{width:66px;max-width:90px}.elementstools .actionpill{min-height:30px;padding:0 6px}
    .elements-findbar{flex-wrap:nowrap}.elementsstatus{padding:3px 6px;font-size:10px;color:var(--muted);border-bottom:1px solid var(--line);overflow-wrap:anywhere;flex:none}
    .elementstree{flex:1;min-height:64px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font:12px/18px ui-monospace,SFMono-Regular,monospace;padding:2px 0}
    .elementsrow{display:flex;align-items:flex-start;min-height:22px;width:100%;min-width:0}.elementsrow[aria-selected=true]{background:var(--accent-soft)}
    .elementsrow button{font:inherit;line-height:inherit;color:var(--text);background:transparent;text-align:left;border-radius:0;margin:0}.elementsrow .elements-toggle{width:20px;min-height:22px;flex:none;padding:2px 0;text-align:center;color:var(--accent-ink)}.elementsrow .elements-node{flex:1;min-width:0;padding:2px 3px 2px 0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--accent-ink)}.elementsrow[data-kind=text] .elements-node{color:var(--text)}.elementsrow[data-kind=notice] .elements-node{color:var(--muted)}
    .elementscrumbs{min-height:24px;padding:0 3px;border-top:1px solid var(--line);font:10px/22px ui-monospace,SFMono-Regular,monospace;white-space:nowrap;overflow:auto;flex:none}.elementscrumbs button{background:transparent;color:var(--accent-ink);font:inherit;line-height:22px;padding:0 5px}.elementscrumbs button[aria-current=true]{background:var(--accent-soft)}
    .elementsdetail{padding:3px 6px;border-top:1px solid var(--line);flex:none;max-height:42%;overflow:auto;font-size:10px}.elementsdetail>summary{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;min-height:22px;line-height:22px}.elementsdetail pre{white-space:pre-wrap;overflow-wrap:anywhere;font:10px/1.5 ui-monospace,monospace;margin:3px 0;max-height:140px;overflow:auto}.elementsdetail .elementstools{padding:3px 0}
    .elementshighlight{position:absolute;pointer-events:none;border:2px solid #31a78c;background:#4ccea62b;z-index:4;box-sizing:border-box}.elementspickbar{position:absolute;top:8px;right:8px;pointer-events:auto;z-index:8;padding:5px 8px;border:1px solid var(--line);border-radius:25px;background:var(--accent-soft);color:var(--text);font:12px -apple-system,sans-serif}.elementspickbar button{min-height:40px;background:transparent;color:var(--text);padding:0 10px}
    .dock.elements-picking .sheet,.dock.elements-picking .preview{display:none!important}.dock[data-theme=dark] .elementspanel,.dock[data-theme=dark] .elements-menu{background:#202b24}
    .sheet.minimized>.elementspanel{display:none}
    @media(max-height:520px){.elementspanel{overflow:auto}.elementstree{flex:1;min-height:32px;max-height:none}.elementsdetail{max-height:42%}}
    .elementsstatus[data-status=error]{color:#8b1b31;background:#fff0f2}.elementsstatus[data-status=warning]{color:#725000;background:#fff6d9}.dock[data-theme=dark] .elementsstatus[data-status=error]{color:#ffc1c9;background:#44242c}.dock[data-theme=dark] .elementsstatus[data-status=warning]{color:#ffe2a3;background:#3d341e}

    .elementsworkspace{flex:none;max-height:55%;min-height:100px;overflow:auto;border-top:1px solid var(--line);background:var(--surface,#fff);color:var(--text);font-size:11px}.elementsworkspace .elementstools select{max-width:none;width:auto;flex:1}.elementsworkspace .actionpill{min-height:34px}.workspace-editor{display:block;width:calc(100% - 12px);min-height:80px;max-height:220px;margin:4px 6px;padding:5px;font:16px/1.4 ui-monospace,monospace;color:var(--text);background:transparent;border:1px solid var(--line);border-radius:3px;resize:vertical;user-select:text;-webkit-user-select:text}.elementsworkspace details{padding:4px 6px}.elementsworkspace pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px;max-height:160px;overflow:auto}.elementsworkspace .elementsstatus{flex:1;min-width:120px}.dock[data-theme=dark] .elementsworkspace{background:#202b24}.elementsrow[data-kind=pseudo] .elements-node{color:var(--muted);font-style:italic}.sheet.workspace-active .elementsdetail{max-height:25%}@media(max-height:520px){.elementsworkspace{max-height:none;overflow:visible}.sheet.workspace-active .elementspanel{overflow:auto}.sheet.workspace-active .elementstree{flex:none;max-height:45vh}}

    .liveeditnotice{padding:4px 8px;font-size:10px;color:var(--text);background:var(--accent-soft);border-bottom:1px solid var(--line);flex:none}.sheet.minimized>.liveeditnotice{display:none}

    .elementsworkspace .elementsstatus[data-status=success]{color:#17603b;background:#e6f4eb}.dock[data-theme=dark] .elementsworkspace .elementsstatus[data-status=success]{color:#a9e4be;background:#163b29}.dock[data-theme=dracula] .elementsworkspace .elementsstatus[data-status=success]{color:#50fa7b;background:#253a33}
    /* NOUS_ELEMENTS_STYLE_END */
    /* NOUS_CONTENT_STYLE_START */
    .contentpanel{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;background:#fff}
    .sheet.minimized>.contentpanel{display:none}
    .sheet.content-active>.tools{display:none}
    .contenttools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;border-bottom:1px solid var(--line);flex:none}
    .contenttools select{flex:1;min-width:80px;max-width:100%;font-family:inherit;font-size:16px;line-height:1.2;padding:5px;border:1px solid var(--line);border-radius:4px;background:#f7faf8;color:var(--text)}
    .contenttools .actionpill{min-height:34px;padding:0 8px;white-space:nowrap}
    .contentlive{display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:11px}
    .contentlive input{accent-color:var(--accent)}
    .contenttools label{font-size:11px}
    .contenttools input[type=number]{width:65px;font-size:16px;padding:4px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--text)}
    .contentstats{padding:5px 10px;font-size:10px;background:var(--accent-soft);color:var(--accent-ink);flex:none}
    .contentnote{font-size:10px;color:var(--muted);margin:5px 10px;line-height:1.5;flex:none}
    .contentrecords{overflow:auto;min-height:0;flex:1;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
    .contentdiagnostics{flex:none;font-size:10px;padding:3px 10px;color:var(--muted)}.contentdiagnostics .contentvalue{max-height:160px;font-size:10px;margin:4px 0}
    .contentrecord{border-bottom:1px solid var(--line);padding:8px 10px;font-size:11px}
    .contentrecord:nth-child(even){background:#f7faf8}
    .contentrecord summary{cursor:pointer;color:var(--text);overflow-wrap:anywhere}
    .contentrecord summary small{display:block;color:var(--accent-ink);font-size:9px;margin-bottom:3px}
    .contentvalue{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;font:12px/1.5 ui-monospace,SFMono-Regular,monospace;color:var(--text);margin:10px 0;max-height:320px;overflow:auto}
    .contentrecord dl{margin:8px 0;font-size:10px;overflow-wrap:anywhere}
    .contentrecord dt{font-weight:600;color:var(--accent-ink);margin-top:5px}.contentrecord dd{margin:0;color:var(--muted)}
    .contentactions{display:flex;gap:6px;flex-wrap:wrap}
    .contentcollection{padding:7px 10px;border-top:1px solid var(--line);flex:none;font-size:10px;max-height:45%;overflow:auto}
    .contentcollection summary{cursor:pointer;color:var(--accent-ink)}
    .contentcollection .contenttools{padding:5px 0}.contentcollection .contentnote{margin:6px 0}
    .contentexport{position:absolute;inset:0;z-index:9;background:#294c3c55;display:grid;place-items:center;pointer-events:auto;padding:12px}
    .contentexportcard{width:min(100%,500px);max-height:100%;overflow:auto;padding:14px;background:#f5faf7;border:1px solid var(--line);border-radius:10px;color:var(--text)}
    .contentexportcard header{display:flex;align-items:center;gap:10px;justify-content:space-between;font-size:14px;margin-bottom:10px}
    .contentexportcard fieldset{border:1px solid var(--line);margin:10px 0;padding:7px}
    .contentexportcard fieldset label{display:flex;align-items:center;gap:6px;font-size:11px;padding:3px 0}
    .contentexportcard select{font-size:16px;background:transparent;color:var(--text);border:1px solid var(--line);padding:5px;border-radius:4px}
    .resourceprovenance{padding:5px 10px;font-size:9px;color:var(--accent-ink);background:var(--accent-soft);border-bottom:1px solid var(--line);flex:none;overflow-wrap:anywhere}
    .dock[data-theme="dark"] .contentpanel,.dock[data-theme="dark"] .contentexportcard{background:#202b24}
    .dock[data-theme="dark"] .contentrecord:nth-child(even),.dock[data-theme="dark"] .contenttools select{background:#26332b}
    @media(max-height:520px){.contentpanel{overflow:auto}.contentrecords{flex:none;overflow:visible;min-height:100px}.contentcollection{max-height:none}}
    /* NOUS_CONTENT_STYLE_END */
    /* NOUS_WORKBENCH_STYLE_START */
    .wb-panel{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto;background:#fff;color:var(--text)}
    .wb-status{--wb-status-fg:#40534b;--wb-status-bg:#eef2f0;display:flex;align-items:flex-start;gap:6px;line-height:1.4;border-left:3px solid currentColor;color:var(--wb-status-fg);background:var(--wb-status-bg)}
    .wb-status[data-status="success"]{--wb-status-fg:#17603b;--wb-status-bg:#e6f4eb}
    .wb-status[data-status="warning"]{--wb-status-fg:#734600;--wb-status-bg:#fff1cc}
    .wb-status[data-status="error"]{--wb-status-fg:#9f202a;--wb-status-bg:#fdebed}
    .wb-status-icon{width:14px;height:14px;flex:none}.wb-status-body{min-width:0;overflow-wrap:anywhere}
    .dock[data-theme="dark"] .wb-status{--wb-status-fg:#cfdbd5;--wb-status-bg:#27332d}
    .dock[data-theme="dark"] .wb-status[data-status="success"]{--wb-status-fg:#a9e4be;--wb-status-bg:#163b29}
    .dock[data-theme="dark"] .wb-status[data-status="warning"]{--wb-status-fg:#ffd68a;--wb-status-bg:#49340d}
    .dock[data-theme="dark"] .wb-status[data-status="error"]{--wb-status-fg:#ffb8bd;--wb-status-bg:#47232b}
    .wb-tools{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:4px 8px;border-bottom:1px solid var(--line);flex:none;font-size:10px}
    .wb-tools select,.wb-tools input:not([type=checkbox]){min-width:60px;max-width:100%;flex:1;font:16px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;padding:4px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--text)}
    .wb-tools select option,.wb-tools select optgroup{background:var(--content-surface,#f0f5f2);color:var(--text)}
    .wb-tools label{display:flex;align-items:center;gap:3px;white-space:nowrap}
    .wb-tools label input:not([type=checkbox]){width:80px}.wb-tools .actionpill{min-height:32px;padding:0 7px}
    .wb-editor{display:block;resize:vertical;width:calc(100% - 16px);margin:4px 8px;min-height:64px;max-height:200px;padding:6px;border:1px solid var(--line);border-radius:3px;background:transparent;color:var(--text);font:16px/1.4 ui-monospace,SFMono-Regular,monospace;flex:none}
    .wb-editor-details,.wb-pipeline,.wb-config{flex:none;font-size:11px;border-bottom:1px solid var(--line)}
    .wb-editor-details>summary,.wb-pipeline>summary,.wb-config>summary{padding:5px 8px;cursor:pointer;color:var(--accent-ink)}
    .wb-stage{display:flex;gap:4px;align-items:center;flex-wrap:wrap;padding:4px 8px;border-bottom:1px solid var(--line);font-size:10px}
    .wb-stage input,.wb-stage select{min-width:60px;max-width:100%;flex:1;font:16px/1.2 -apple-system,sans-serif;background:transparent;color:var(--text);border:1px solid var(--line);padding:4px}
    .wb-stage button{font:11px -apple-system,sans-serif;background:var(--accent-soft);color:var(--accent-ink);min-width:28px;min-height:28px;border-radius:3px}
    .wb-results{flex:1;min-height:100px;overflow:auto;overscroll-behavior:contain}
    .wb-row{padding:6px 8px;border-bottom:1px solid var(--line);font-size:11px}.wb-row:nth-child(even){background:#f7faf8}
    .wb-row summary{cursor:pointer;overflow-wrap:anywhere}.wb-row summary>input{vertical-align:middle;margin:0 6px 0 0;accent-color:var(--accent)}
    .wb-row small{display:block;color:var(--muted);margin:2px 0}.wb-row a{color:var(--accent-ink);overflow-wrap:anywhere}
    .wb-row pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:280px;overflow:auto}
    #wb-source-data{flex:none;margin:4px 8px;max-height:180px;font-size:11px}
    .sheet.minimized>.wb-panel{display:none}.dock[data-theme="dark"] .wb-panel{background:#202b24}.dock[data-theme="dark"] .wb-row:nth-child(even){background:#26332b}
    .dock[data-density="comfortable"] .wb-row{padding-top:12px;padding-bottom:12px}
    @media(min-width:650px){.wb-tools input:not([type=checkbox]),.wb-tools select,.wb-stage input,.wb-stage select,.wb-editor{font-size:12px}}
    /* NOUS_WORKBENCH_STYLE_END */
    /* NOUS_DRACULA_STYLE_START */
/* Dracula palette.
The MIT License (MIT)

Copyright (c) 2016 Dracula Theme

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
    .dock[data-theme=dracula]{color-scheme:dark;--surface:#282a36;--text:#f8f8f2;--muted:#b5b9d0;--line:#44475a;--mint:#bd93f9;--accent:#ff79c6;--accent-ink:#bd93f9;--accent-soft:#44475a}
    .dock[data-theme=dracula] .sheet,.dock[data-theme=dracula] .preview,.dock[data-theme=dracula] .items,.dock[data-theme=dracula] .item,.dock[data-theme=dracula] .settingspanel,.dock[data-theme=dracula] .sourcespanel,.dock[data-theme=dracula] .contentpanel,.dock[data-theme=dracula] .contentexportcard,.dock[data-theme=dracula] .wb-panel,.dock[data-theme=dracula] .elementspanel,.dock[data-theme=dracula] .elements-menu,.dock[data-theme=dracula] .mediapanel,.dock[data-theme=dracula] .revealhud{background:#282a36;color:var(--text);border-color:var(--line)}
    .dock[data-theme=dracula] .grab,.dock[data-theme=dracula] .bar,.dock[data-theme=dracula] .peekbar,.dock[data-theme=dracula] .tools,.dock[data-theme=dracula] .tabs,.dock[data-theme=dracula] .tabstrip,.dock[data-theme=dracula] .listhead,.dock[data-theme=dracula] .foot,.dock[data-theme=dracula] .previewfoot,.dock[data-theme=dracula] .settingsgroup{background:#21222c;border-color:var(--line);color:var(--muted)}
    .dock[data-theme=dracula] .previewcanvas,.dock[data-theme=dracula] .pagecontext,.dock[data-theme=dracula] .searchline,.dock[data-theme=dracula] .previewaddress,.dock[data-theme=dracula] .imagestage,.dock[data-theme=dracula] .audiostage,.dock[data-theme=dracula] .copycard,.dock[data-theme=dracula] .plainpreview,.dock[data-theme=dracula] .searchbox{background:#21222c;border-color:var(--line);color:var(--text)}
    .dock[data-theme=dracula] input:not([type=checkbox]):not([type=range]),.dock[data-theme=dracula] textarea,.dock[data-theme=dracula] select,.dock[data-theme=dracula] option,.dock[data-theme=dracula] optgroup{background:#21222c;color:var(--text);border-color:var(--line)}
    .dock[data-theme=dracula] input::placeholder,.dock[data-theme=dracula] textarea::placeholder{color:var(--muted)}
    .dock[data-theme=dracula] button{color:var(--text);border-color:var(--line)}
    .dock[data-theme=dracula] .iconbutton,.dock[data-theme=dracula] .tool,.dock[data-theme=dracula] .tab,.dock[data-theme=dracula] .copyitem,.dock[data-theme=dracula] .resource,.dock[data-theme=dracula] .elementsrow button{background:transparent}
    .dock[data-theme=dracula] .actionpill,.dock[data-theme=dracula] .more{background:#343746;color:#bd93f9;border-color:var(--line)}
    .dock[data-theme=dracula] .item:nth-child(even),.dock[data-theme=dracula] .contentrecord:nth-child(even),.dock[data-theme=dracula] .wb-row:nth-child(even){background:#343746}
    .dock[data-theme=dracula] .tab.active,.dock[data-theme=dracula] .item.selected,.dock[data-theme=dracula] .elementsrow[aria-selected=true],.dock[data-theme=dracula] .elementscrumbs button[aria-current=true],.dock[data-theme=dracula] .elements-toolbar [aria-pressed=true]{background:#44475a}
    .dock[data-theme=dracula] .tab.active{color:#8be9fd;border-bottom-color:#ff79c6}
    .dock[data-theme=dracula] button:hover,.dock[data-theme=dracula] button:active:not(:disabled),.dock[data-theme=dracula] .item:hover{background:#44475a}
    .dock[data-theme=dracula] .brandmark{background:#bd93f9;color:#282a36}.dock[data-theme=dracula] .brandtag,.dock[data-theme=dracula] .val,.dock[data-theme=dracula] .eyebrow,.dock[data-theme=dracula] .statecaption,.dock[data-theme=dracula] .footbrand,.dock[data-theme=dracula] .settingsbottom p,.dock[data-theme=dracula] .peektitle small,.dock[data-theme=dracula] .previewaddress span,.dock[data-theme=dracula] .empty{color:var(--muted)}
    .dock[data-theme=dracula] .label,.dock[data-theme=dracula] .peektitle strong,.dock[data-theme=dracula] .settingrow,.dock[data-theme=dracula] .empty strong{color:var(--text);border-color:var(--line)}
    .dock[data-theme=dracula] .avatar{background:#44475a;color:#bd93f9}.dock[data-theme=dracula] .eyebrow .type,.dock[data-theme=dracula] .totalpill,.dock[data-theme=dracula] .miniicon,.dock[data-theme=dracula] .peekmark,.dock[data-theme=dracula] .copyitem,.dock[data-theme=dracula] a{color:#8be9fd}
    .dock[data-theme=dracula] .grab::before,.dock[data-theme=dracula] .switchtrack{background:#6272a4}.dock[data-theme=dracula] .grab.held::before,.dock[data-theme=dracula] .switchwrap input:checked+.switchtrack,.dock[data-theme=dracula] .pagecontext .dot{background:#ff79c6}
    .dock[data-theme=dracula] :focus-visible{outline-color:#8be9fd}.dock[data-theme=dracula] #hint,.dock[data-theme=dracula] .tab .num{color:var(--muted)}
    .dock[data-theme=dracula] .contentstats:not(.wb-status),.dock[data-theme=dracula] .resourceprovenance{background:#343746;color:var(--text)}
    .dock[data-theme=dracula] .wb-status{--wb-status-fg:#f8f8f2;--wb-status-bg:#343746}.dock[data-theme=dracula] .wb-status[data-status=success]{--wb-status-fg:#50fa7b;--wb-status-bg:#253a33}.dock[data-theme=dracula] .wb-status[data-status=warning]{--wb-status-fg:#f1fa8c;--wb-status-bg:#403b2b}.dock[data-theme=dracula] .wb-status[data-status=error]{--wb-status-fg:#ff6e6e;--wb-status-bg:#3c2832}
    .dock[data-theme=dracula] .elementsstatus[data-status=warning]{color:#f1fa8c;background:#403b2b}.dock[data-theme=dracula] .elementsstatus[data-status=error]{color:#ff6e6e;background:#3c2832}
    .dock[data-theme=dracula] .toast{background:#44475a;color:#50fa7b;border-color:#6272a4}.dock[data-theme=dracula] .copycard p{color:var(--muted)}.dock[data-theme=dracula] .copydialog,.dock[data-theme=dracula] .contentexport{background:#191a2199}
    .dock[data-theme=dracula] .sourcecode .sourcetag,.dock[data-theme=dracula] .elements-syntax-tag{color:#ff79c6}.dock[data-theme=dracula] .sourcecode .sourceattr,.dock[data-theme=dracula] .elements-syntax-attr{color:#50fa7b}.dock[data-theme=dracula] .elements-syntax-value,.dock[data-theme=dracula] .elementsrow[data-kind=text] .elements-node{color:#f1fa8c}
    .dock[data-theme=dracula] .elementsrow .elements-node{color:var(--text)}.dock[data-theme=dracula] .elementsrow[data-kind=notice] .elements-node{color:var(--muted)}.dock[data-theme=dracula] .elementshighlight{border-color:#bd93f9;background:#bd93f92b}
    /* NOUS_DRACULA_STYLE_END */
    /* NOUS_LIGHT_MINT_STYLE_START */
/* Default Light/Mint only. Central surface, line and ink tokens; other palettes retain their values. */
    .dock[data-theme=light][data-accent=mint]{--mint:#70cfb8;--accent:#27876b;--accent-ink:#1e6650;--accent-soft:#d9eee3;--text:#203d32;--muted:#4b6859;--line:#adbfb3;--surface:#fff;--chrome:#e1ebe5;--chrome-deep:#d6e4db;--surface-soft:#f3f7f4;--line-soft:#d4e0d8;--control-line:#9eb5a6;--hover-soft:#e8f2eb}
    .dock[data-theme=light][data-accent=mint] :is(.sheet,.preview){background:var(--surface-soft);border-color:var(--line)}
    .dock[data-theme=light][data-accent=mint] :is(.grab,.bar,.peekbar){background:var(--chrome);border-color:var(--line)}
    .dock[data-theme=light][data-accent=mint] :is(.tools,.tabs,.tabstrip,.listhead,.foot,.previewfoot,.settingsgroup){background:var(--chrome-deep);border-color:var(--line)}
    .dock[data-theme=light][data-accent=mint] :is(.pagecontext,.searchline,.previewaddress,.imagestage,.audiostage){background:var(--surface-soft);border-color:var(--line)}
    .dock[data-theme=light][data-accent=mint] :is(.items,.item,.settingspanel,.sourcespanel,.contentpanel,.wb-panel,.elementspanel,.elements-menu,.previewcanvas){background:var(--surface)}
    .dock[data-theme=light][data-accent=mint] :is(.item:nth-child(even),.contentrecord:nth-child(even),.wb-row:nth-child(even)){background:var(--surface-soft)}
    .dock[data-theme=light][data-accent=mint] :is(.item,.settingrow,.contentrecord,.wb-row,.tool,.tab,.settingstab){border-color:var(--line-soft)}
    .dock[data-theme=light][data-accent=mint] :is(.searchbox,.actionpill,.more,.settingrow select,.notespanel,.copycard,.contentexportcard){border-color:var(--control-line)}
    .dock[data-theme=light][data-accent=mint] :is(.label,.peektitle strong,.settingrow,.empty strong,.plainpreview){color:var(--text)}
    .dock[data-theme=light][data-accent=mint] :is(.brandtag,.iconbutton,.tool,.tab,.pagecontext,.listhead,.searchbox,.previewaddress>.icon,.val,.eyebrow,.statecaption,.footbrand,.settingsgroup,.settingsbottom p,.peektitle small,.previewaddress span,.previewfoot,.empty,#hint,.tab .num){color:var(--muted)}
    .dock[data-theme=light][data-accent=mint] :is(.totalpill,.miniicon,.peekmark,.copyitem,.actionpill,.more){color:var(--accent-ink)}
    .dock[data-theme=light][data-accent=mint] .tab.active{color:var(--accent-ink);background:var(--surface);border-bottom-color:var(--accent)}
    .dock[data-theme=light][data-accent=mint] .item.selected{background:var(--accent-soft);border-left-color:var(--accent)}
    @media(hover:hover){.dock[data-theme=light][data-accent=mint] .item:not(.selected):hover,.dock[data-theme=light][data-accent=mint] :is(button.tool,button.iconbutton):hover:not([aria-pressed=true]):not([aria-expanded=true]):not(.press-feedback){background:var(--hover-soft)}}
    .dock[data-theme=light][data-accent=mint] .grab::before{background:var(--control-line)}
    .dock[data-theme=light][data-accent=mint] .grab.held::before,.dock[data-theme=light][data-accent=mint] .pagecontext .dot{background:var(--accent)}
    .dock[data-theme=light][data-accent=mint] #find{color:var(--text)}.dock[data-theme=light][data-accent=mint] #find::placeholder{color:var(--muted)}
    /* NOUS_LIGHT_MINT_STYLE_END */
    /* NOUS_INTERFACE_STYLE_START */
    .pagecontext{padding:0 9px;min-height:44px}
    .developermode{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex:none;margin-left:auto;min-height:44px;cursor:pointer;white-space:nowrap;font-size:10px;font-weight:600;color:var(--text);touch-action:manipulation}
    .developermode .switchwrap{flex:none}
    .mode-description{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .preset-label{font-weight:600;flex:none}.wb-preset-note{margin:0;font-size:11px;color:var(--muted)}
    .sheet.micro:not(.minimized)>.pagecontext{display:flex}
    .sheet.micro .pagecontext #site,.sheet.micro .pagecontext .dot,.sheet.micro .pagecontext .totalpill{display:none}
    .sheet.micro:not(.has-history):not(.minimized)>.pagecontext{position:absolute;top:14px;right:120px;min-height:44px;padding:0;border:0;background:transparent}
    .sheet.micro:not(.has-history):not(.minimized) .brandblock{visibility:hidden}
    .pagecontext{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:ns-resize;gap:4px}.pagecontext .developermode{margin-left:0}.pagecontext .headerutility{width:34px;height:44px;min-height:44px;color:var(--muted);touch-action:manipulation}.pagecontext .headerutility[aria-pressed=true],.pagecontext .headerutility[aria-expanded=true]{color:var(--accent-ink);background:var(--accent-soft)}
    .sheet{z-index:1}.inspectionshield{position:absolute;inset:0;z-index:0;pointer-events:auto;touch-action:none;background:transparent;-webkit-user-select:none;user-select:none}.grab{position:relative}.grab[data-snap]::after{content:attr(data-snap);position:absolute;right:10px;color:var(--accent-ink);font-size:9px;font-variant-numeric:tabular-nums}.frame-snapping{transition:height .1s ease-out,bottom .1s ease-out}.dock.dragging *{-webkit-user-select:none!important;user-select:none!important}.dock.dragging .sheet,.dock.dragging .preview{pointer-events:none}.dragshield{overscroll-behavior:none;-webkit-user-select:none;user-select:none}
    .notespanel{position:absolute;z-index:5;pointer-events:auto;display:flex;flex-direction:column;min-height:0;overflow:hidden;border:1px solid var(--line);border-radius:6px;background:var(--surface,#f6f9f7);color:var(--text);box-shadow:0 4px 16px #0002;font:11px/1.4 -apple-system,BlinkMacSystemFont,sans-serif}.notesheading{display:flex;align-items:center;gap:6px;padding:0 4px 0 8px;min-height:40px;border-bottom:1px solid var(--line);flex:none}.notesmark{display:grid;place-items:center;width:22px;height:22px;border-radius:5px;background:var(--mint);color:#16352f;flex:none}.notesmark svg{width:20px;height:20px}.notesheading strong{white-space:nowrap}.notesheading small{max-height:40px;overflow:auto;font-size:9px;flex:1;min-width:0;color:var(--muted);line-height:1.25;overflow-wrap:anywhere}.notesheading small[data-status=warning]{color:#805800}.dock[data-theme=dark] .notesheading small[data-status=warning]{color:#ffe2a3}.dock[data-theme=dracula] .notesheading small[data-status=warning]{color:#f1fa8c}.notespanel .iconbutton{width:32px;height:40px;min-height:40px;color:var(--muted)}.notesvolumes,.notespages{display:flex;align-items:center;gap:3px;padding:0 4px;flex:none}.notesvolumes{border-bottom:1px solid var(--line)}.notespages{border-top:1px solid var(--line)}.notespanel input,.notespanel select{font:16px -apple-system,sans-serif;min-width:0;max-width:100%;border:0;color:var(--text);background:var(--surface,#f6f9f7);padding:4px;border-radius:2px}.notesvolumes select,.notesvolumes input{flex:1;width:80px}.notespages select{width:105px;flex:1}.notespages small{color:var(--muted);white-space:nowrap;font-size:9px}.notespanel textarea{display:block;flex:1;min-height:48px;resize:none;width:100%;border:0;margin:0;padding:8px;background:transparent;color:var(--text);font:16px/1.45 -apple-system,sans-serif;outline:none;user-select:text;-webkit-user-select:text;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.notespanel textarea:focus{box-shadow:inset 0 0 0 1px var(--accent)}.notespanel textarea::placeholder{color:var(--muted)}.dock[data-theme=dark] .notespanel,.dock[data-theme=dark] .notespanel select,.dock[data-theme=dark] .notespanel input{background:#202b24}
    .dock[data-interface=developer] .sheet.micro:not(.has-history):not(.minimized)>.pagecontext{top:8px}.dock[data-interface=developer] .sheet.micro .grab{min-height:16px;height:16px}.dock[data-interface=developer] .sheet.micro .elementstree{min-height:0}.dock[data-interface=developer] .sheet.micro>.tools{min-height:30px}.dock[data-interface=developer] .sheet.micro .tool{min-height:30px}
    @media(max-width:389px){.dock[data-interface=developer] .pagecontext .totalpill{display:none}.dock[data-interface=developer] .pagecontext .dot{display:none}}@media(max-height:520px){.notespanel{max-height:calc(100% - 16px)}}

    @media(max-width:359px){.dock[data-interface=developer] .sheet.micro:not(.minimized)>.pagecontext{position:static;min-height:44px;padding:0 5px;border-bottom:1px solid var(--line);background:var(--surface,#f6f9f7)}.dock[data-interface=developer] .sheet.micro:not(.minimized) .brandblock{visibility:visible}.dock[data-interface=developer] .sheet.micro .grab{display:none}.dock[data-interface=developer] .sheet.micro .bar{min-height:34px;padding-bottom:0}.dock[data-interface=developer] .sheet.micro .brandtag{display:none}.dock[data-interface=developer] .sheet.micro .tool{min-height:28px}.dock[data-interface=developer] .sheet.micro>.tools{min-height:28px}.dock[data-interface=developer] .sheet.micro .searchline{padding-top:3px;padding-bottom:3px}.dock[data-interface=developer] .sheet.micro .searchbox{height:32px}.dock[data-interface=developer] .sheet.micro .tab,.dock[data-interface=developer] .sheet.micro .settingstab{min-height:32px}.dock[data-interface=developer] .sheet.micro .tabs{min-height:33px}}

    .dock.page-locked .sheet,.dock.page-locked .preview,.dock.page-locked .notespanel,.dock.page-locked .tools,.dock.page-locked .tabstrip{overscroll-behavior:contain}
    .sheet.peek-controls-collapsed>:is(.pagecontext,.tools,.tabstrip,.searchline,.listhead){display:none!important}#peek-controls .icon{transition:transform .1s ease-out}#peek-controls[aria-expanded=false] .icon{transform:rotate(180deg)}
    .sheet.split.micro:not(.minimized)>.pagecontext{position:static;min-height:44px;padding:0 6px;border-bottom:1px solid var(--line);background:var(--surface,#f6f9f7)}.sheet.split.micro:not(.minimized) .brandblock{visibility:visible}
    .dock[data-theme] :is(.iconbutton,.actionpill,.tool,.elements-menu>button):is([aria-pressed=true],[aria-expanded=true]),.dock[data-theme] .elements-options[open]>summary{background:var(--accent-soft);color:var(--accent-ink)}
    .dock[data-theme] :is(.iconbutton,.actionpill,.tool,.copyitem,.more,.elements-menu>button):is(.press-feedback,:active:not(:disabled)){background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 1px var(--accent)}
    @media(hover:none){.dock[data-theme] button.iconbutton:not([aria-pressed=true]):not([aria-expanded=true]):not(.press-feedback):not(:active),.dock[data-theme] button.copyitem:not(.press-feedback):not(:active){background:transparent}}

    .insightlearn{flex:none;max-height:30%;overflow:auto;padding:6px 9px;border-bottom:1px solid var(--line);background:var(--accent-soft);color:var(--text);font-size:11px}.insightlearn .contentnote{margin:4px 0}.insightlearn small{color:var(--muted)}.insightlearn input,.insightaudit input,.insightaudit select,.insightcompare select{min-width:0;max-width:100%;font:16px -apple-system,sans-serif;color:var(--text);background:var(--surface,#fff);border:1px solid var(--line);border-radius:3px;padding:4px}.insightlearn input{flex:1;width:100px}.insightaudit{flex:none;max-height:60%;overflow:auto;overscroll-behavior:contain;padding:6px 9px;border-bottom:1px solid var(--line);background:var(--surface,#fff)}.insightaudit .contenttools,.insightcompare .contenttools{flex-wrap:wrap}.insightaudit input{width:130px;flex:1}.insightaudit summary,.insightcompare summary{cursor:pointer;color:var(--accent-ink);font-size:11px;padding:5px 0}.insightfinding{border-top:1px solid var(--line);padding:4px 0;overflow-wrap:anywhere}.insightfinding .contentvalue{max-height:180px;overflow:auto;white-space:pre-wrap;user-select:text;-webkit-user-select:text}.insightcompare{padding:7px 10px;border-top:1px solid var(--line);font-size:10px;flex:none;max-height:65%;overflow:auto;overscroll-behavior:contain}.insightcompare select{flex:1;width:125px}.insightaudit .contentnote,.insightcompare .contentnote{overflow-wrap:anywhere}.dock[data-theme=dark] .insightaudit,.dock[data-theme=dark] .insightaudit input,.dock[data-theme=dark] .insightaudit select,.dock[data-theme=dark] .insightcompare select,.dock[data-theme=dark] .insightlearn input{background:#202b24}.dock[data-theme=dracula] .insightaudit,.dock[data-theme=dracula] .insightaudit input,.dock[data-theme=dracula] .insightaudit select,.dock[data-theme=dracula] .insightcompare select,.dock[data-theme=dracula] .insightlearn input{background:#282a36}
    .insightcompare .contenttools{padding:5px 0}.insightcompare .contentnote{margin:6px 0}

    /* One compact Peek strip; source and attribution stay available on demand. */
    #viewer>#previewgrab{height:6px;min-height:6px}#previewgrab::before{width:28px;height:2px}
    #viewer>.peekbar{min-height:44px;height:44px;padding:0 4px;gap:0}
    #viewer>.peekbar .iconbutton{width:44px;height:44px;min-width:44px;min-height:44px;padding:0;flex:none}
    #viewer>.peekbar .iconbutton .icon{width:17px;height:17px}
    #viewer>.peekbar .previewaddress{flex:1;min-width:0;height:44px;min-height:0;padding:0 5px;margin:0;border:0;background:transparent}
    #viewer>.peekbar .previewaddress span{font-size:11px}
    #viewer .peekdetails{flex:0 1 auto;min-height:0;max-height:min(160px,35vh);overflow:auto;overscroll-behavior:contain;padding:8px 12px;background:var(--surface-soft,#f5f9f6);border-bottom:1px solid var(--line);color:var(--text);-webkit-user-select:text;user-select:text}
    #viewer .peekdetails .peektitle small{white-space:normal;overflow-wrap:anywhere}
    #viewer .peekfulladdress{font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:5px}
    #viewer .peekdetails .resourceprovenance{padding:5px 0 0;background:transparent;border:0}
    .dock[data-theme=dark] #viewer .peekdetails{background:#26332b}.dock[data-theme=dracula] #viewer .peekdetails{background:#21222c}

    .commandlayer{position:absolute;inset:0;z-index:8;pointer-events:auto;background:#13251f66;display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));overscroll-behavior:contain;touch-action:none}
    .commandsheet{width:min(100%,520px);max-height:min(560px,100%);min-height:0;display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--text);border:1px solid var(--line);border-radius:6px;overflow:hidden}
    .commandart,.pixel-scene{display:none}
    .commandsheet>header{display:flex;align-items:center;gap:6px;border-bottom:1px solid var(--line);padding:6px 8px;flex:none}
    .commandsheet input{min-width:0;width:100%;height:44px;padding:8px;border:1px solid var(--line);border-radius:3px;background:var(--surface,#fff);color:var(--text);font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;touch-action:auto}
    .commandsheet>header .iconbutton{width:44px;height:44px;min-width:44px;font-size:24px}
    .commandlist{position:relative;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;min-height:0;flex:1;padding:4px 8px}
    .commandgroup{font-size:11px;font-weight:650;color:var(--muted);padding:10px 8px 4px}
    .commandrow{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;text-align:left;padding:8px;color:var(--text);background:transparent;border-radius:3px;font-size:15px}
    .commandrow[aria-selected=true]{background:var(--accent-soft,#e2f1e8);color:var(--accent-ink,#285e45)}
    .commandrow span:first-child{min-width:0;overflow-wrap:anywhere}.commandrow span:last-child{font-size:20px;font-weight:700}
    .commandempty{padding:12px 8px;font-size:12px;color:var(--muted)}
    .commandfoot{flex:none;padding:8px 12px;font-size:10px;color:var(--muted);border-top:1px solid var(--line)}
    .commandshortcut{font:11px ui-monospace,monospace;margin-left:8px;border:1px solid var(--line);padding:2px 4px;background:var(--surface,#fff);color:var(--text)}
    .dock[data-theme=dark] .commandsheet,.dock[data-theme=dark] .commandsheet input{background:#202b24}

.dock .nous-focus-editor{position:fixed!important;inset:auto!important;left:var(--nous-focus-left,0px)!important;top:var(--nous-focus-top,0px)!important;width:var(--nous-focus-width,100%)!important;height:var(--nous-focus-height,100%)!important;background:var(--surface,#fff)!important;color:var(--text)!important;z-index:2147483646!important;pointer-events:auto!important;overflow:hidden!important;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:inherit}
.dock[data-theme=dark] .nous-focus-editor{background:#202b24!important}.dock[data-theme=dracula] .nous-focus-editor{background:#282a36!important}
.dock .nous-focus-editor header{display:flex;gap:8px;align-items:center;min-height:48px;padding-bottom:8px;border-bottom:1px solid var(--line)}
.dock .nous-focus-editor strong{flex:1;min-width:0;font:600 14px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dock .nous-focus-editor button{min-width:64px;min-height:44px;font-size:14px}
.dock.nous-focus-active *{visibility:hidden!important;pointer-events:none!important}
.dock.nous-focus-active [data-nous-focus-path]{transform:none!important;translate:none!important;filter:none!important;backdrop-filter:none!important;perspective:none!important;contain:none!important;content-visibility:visible!important;overflow:visible!important;clip:auto!important;clip-path:none!important;will-change:auto!important;z-index:auto!important;isolation:auto!important;opacity:1!important}
.dock.nous-focus-active .nous-focus-editor,.dock.nous-focus-active .nous-focus-editor *,.dock.nous-focus-active [data-nous-focus-field],.dock.nous-focus-active [data-nous-focus-field] *,.dock.nous-focus-active [data-nous-focus-frame]{visibility:visible!important;pointer-events:auto!important}
.dock.nous-focus-active [data-nous-focus-field]{position:fixed!important;inset:auto!important;left:calc(var(--nous-focus-left,0px) + max(12px,env(safe-area-inset-left)))!important;top:calc(var(--nous-focus-top,0px) + var(--nous-focus-header,56px) + max(8px,env(safe-area-inset-top)) + 12px)!important;width:calc(var(--nous-focus-width,100%) - max(12px,env(safe-area-inset-left)) - max(12px,env(safe-area-inset-right)))!important;min-width:0!important;max-width:none!important;height:52px!important;min-height:0!important;max-height:none!important;z-index:2147483647!important;margin:0!important;padding:12px!important;font-size:16px!important;font-family:var(--nous-focus-font,inherit)!important;line-height:1.5!important;letter-spacing:normal!important;color:var(--text)!important;-webkit-text-fill-color:var(--text)!important;caret-color:var(--text)!important;background:var(--surface,#fff)!important;border:1px solid var(--line)!important;border-radius:5px!important;box-shadow:none!important;resize:none!important;overflow:auto!important;overscroll-behavior:contain!important;touch-action:auto!important;-webkit-user-select:text!important;user-select:text!important;scroll-margin:0!important;-webkit-text-size-adjust:100%}
.dock[data-theme=dark].nous-focus-active [data-nous-focus-field]{background:#202b24!important}.dock[data-theme=dracula].nous-focus-active [data-nous-focus-field]{background:#282a36!important}
.dock.nous-focus-active.nous-focus-multiline [data-nous-focus-field]{height:calc(var(--nous-focus-height,100%) - var(--nous-focus-header,56px) - max(8px,env(safe-area-inset-top)) - max(12px,env(safe-area-inset-bottom)) - 24px)!important}
.dock.nous-focus-active [data-nous-focus-frame]{position:fixed!important;inset:auto!important;left:var(--nous-focus-left,0px)!important;top:var(--nous-focus-top,0px)!important;width:var(--nous-focus-width,100%)!important;height:var(--nous-focus-height,100%)!important;min-height:0!important;max-height:none!important;max-width:none!important;margin:0!important;border:0!important;z-index:2147483647!important;display:block!important}
.dock .nous-focus-editor.nous-focus-tight{padding:max(0px,env(safe-area-inset-top)) 8px max(4px,env(safe-area-inset-bottom))}
.dock .nous-focus-tight header{min-height:44px;padding-bottom:0}.dock .nous-focus-tight strong{font-size:12px}
.dock.nous-focus-active [data-nous-focus-field]{top:calc(var(--nous-focus-top,0px) + var(--nous-focus-fieldTop,68px))!important;height:min(52px,var(--nous-focus-room,52px))!important}
.dock.nous-focus-active.nous-focus-multiline [data-nous-focus-field]{height:var(--nous-focus-room,100%)!important}
.dock.nous-focus-active [data-nous-focus-field]{font-size:var(--nous-focus-size,16px)!important}
.dock.nous-focus-active.nous-focus-tight [data-nous-focus-field]{padding:2px 6px!important;line-height:1.2!important}
  /* NOUS_INTERFACE_STYLE_END */
    /* NOUS_PIXEL_STYLE_START */
/* Pixelify Sans.
Copyright 2021 The Pixelify Sans Project Authors (https://github.com/eifetx/Pixelify-Sans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
*/
    /* Original Nous presentation, with Thalamark's locally bundled font and scene. */
    .dock[data-theme=pixel]{color-scheme:light;--pixel-font-source:url("data:font/woff2;base64,d09GMgABAAAAACAYABAAAAAAXYgAAB+3AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoEMG65WHIU6BmA/U1RBVCoAhGoRCArmGNB4C4NgAAE2AiQDhzIEIAWEdAeGNgwHG+xPNWxblgOD8yCcoK9AjETocYgcLoyidJGOKPj/PybINUTA80OotluNVNLCmn7GySc87nAa2+BOXZCIa57XJZR80YU+XOAKq1JQ6VfrnbUbrBIcQsSQBKkR5W/1Y1+7or4sXHbpdMinhC2eVbQAJ/FP5FGSY9RBPkF54qwqPeSbJ7GP6iM09knuz/Pb/HPfA6TESAT1GV8dvPdAjMLZ2IAxXrivK0pRZ4Bu4y2a7c+fLird71jkr2h90fZ7kSJJituwMYzWYTuBK3b/YzoN8Dxx1N7/e9qC7dZN0iR+nZw1YRNgxBdQgAV82U2RTTZ731oMxFfUeE9Cgu2b97+fk8nJzMmTk8ki/8Hn744p0oBl3X7rldhiOhi7IVT/0vmmkDLRhjrAimQYR05Ydn71u7TZ995KISjRu5rR7iRy0P8A/f8dt6z1WMdFc1cGqWhufVDs+xTqHWtTXCYVlPempyjt8Ln2mLXVVaq6RlSv/jpQt3BuddxBdODcwHdPB86N//9r6agQjkwU8LsvqKLwT+DTRhFIZj27AYJJNKqkrZAVuqeW/n+dr+u7X98BVoidIu9xy5tKe0/XDov0rqSXpxdVtpwc84kTVlwwBB30/wHb/6fAuIYYzt6pY7e0W7eeDtvWYR7r/7v8ZuftUuvxOIzc6mgW5di8JPdkMoXeJN3WvORnpxuH9Qhr8Qbov5Yp7ov4AFwmApUhvsn16tfW4FHEkjNWyrtycR8zIuZ2UqpF55VsSrAiX93XWG/Sf1kzdNPPW3hpmnNdK54VCRLCMMB9f48x68bvIa6whDCleUEBwdQCUAEYpiJGIxASJcIgiwgAEBEUPYycBGoQykwU3uNhjoSvQAQHhDUuEMO8Sx7ufR+I/IlPqXICQNlydBbvkujDUUYA5HJYYVvbLZ2gOt8ZHQAVEQCY3gQAgsHPDoYH4M0daUi66KMExLphJ6H9BcBrQZOSiITIIahZ4qH8TOnhOiZ2Ftr194kAIFKoGDoP5Rolf3sPsb14DzTRenRaWdAfyMJM+HrFgmGsO2ywou3C24O39NAjcIJbEodF7coiSrtEfjRcNVFONE+3FHG0JRZf5DklRyKiSSe0638ODr7yZxN+Jr3Mt7wcKFldFYmVeqT3alaHjc9eLB+J1vDEONRMh2Mg1ejD7WULDBc0Vf53dUsfxnPncWmdF5pDpZpDLd0EvR/5b/FWDoT9hds6oF3su3Giw/TqziyBEaUQgNs008bBmsV96SQGQAPIAZAOQAsgHrLZntjeSTulRzLSfZFs/gVGCptqyWEjJYiA5OtcKVm8uxu4aljsMCCrCjwUuNNSRZshyQQzVxf1ZhKk5KClz9ScWPJXAAy1oGliQjYnDurHsnJdmTHX2vEwUbOtDP6P/EcJiCaai21CIymgFQ8YgLHM29KcyYzSz88gZpVBFCU+TY5BUJMeb8TR/pqwcC8aF+bDT+ob6p1wrlLnDn4wrJG0vVf1cNznrMb1lVOWylnnDc2jNuhNiimUJ+43NX/t4jtlrADKKMgg1ty9Z0ZYHkmMdiiyAP5PSvWREoicglI4lXgJtJKlSEVIR6IZGBUqU6uORSsrG7s27TowOLwus3l49fLpN8JvuRVWWW2tddYL2WqnY4474aSXYGZCEBUZGRU5JVw4FZEIEXCxYonEiYOLF08kQYJYyZJJpUihkCqVFIEgki4dboYZcDo6Unp6IiQSjkKRotGUDAwiGBkpFCqkUKaMmFmVMNWqidWogalVR8yiXqQGDcQatUBatcLY2GDs7MK1aSPXoUM4B4dwHB6my2xy3bqJ9ZgHWWABxMlJzM0N4+Eh1qtXtD59MD4+Mfr1izNgiMSIEXLLLYdbYYUIa62FCwlR2mobmZ12kjnmhCgnnSRzwRSZl7xE5LLLcBgagkSSkwujoBQlnIpUggTRtLQwyZLFSJEiVqpUMunSYUgkDI2GMzCIY2QkV6iQXJky8WrVSWBhodWqVSIrK8TGJpydnUibNmrtOogwGGIcThIeT6LLbIiHB+LlpdGrl4qPT4R+/cRGjBDz81NbbjnMCivIrLJKWEhuHZ2VWe/DAiMM7LCVQlJIyjUrIBuIAFSqKYNKl7IThF6DIlIhkf8ZOPkV+WlbPQ+62Pf5mzfvwxzOzqTsq1s9a5/52XtdaGUsVvy+9mpxYlOhjNCQm9J/9uu9Ptu7xdqumfV3LeeLzMGEjIi97+/gd7lE9mGvWheqQ72829+AVK7lcGytuqqC+d8pUqxUmZol1fCs0XlwvKbyv5cgxd1SyBsKRkkEcaQzA7IZWh0tlDlVx0VtqAMW1YMGWTO6ceLpekM/w4xcjGfL42JFy1pw+fezDKgA0QR93GqM0NvaOVovbIEDvLozOdncxtZKn/nMLcf8Bnefw8yGOcx2oJmVZQOMOCc+uu7glBt4zBtfs76Ihscpe9ObtMno9kQIACF0KtYIsdOmjmYO03O10cU2O160Bp6x3miHR8syD5QSYFNRlbs9HGJ9JHvyNh9jNsXybOBUrjCSPC2sMN1wacRGQz8divC0O+Z4jewUL63wriHk62RRXjwZj8Wwo1d8bjV+txu/m/yUhGOfHbkdi3S2Qd+nKaAf0W4yNXD/nhDfPZNMxZyJjOVM4DWE9NJgYOnK+Kom1jB0z8icJ+J66DA4UkQZkUAQwPNm4WverunR7fCzxitSxNjoFMcPZ7GS03pzKXchGdgqx4IfSEIv/hAJnQ4NWGvbyuAhp7SftbH2XEeU4pITarFiSxfaSmpROv5SUCi0SreHGo3z7DseCvnEsQGRX5DAsFyVXaBapo6GT7St933LvZZqmCxrBW81QzVZWu+dEE+CknNS3qeuvHQZpCiF7o1mrXAPdKO0IUkOyeGQV7e2GtMrBnU5zeauu+TEc9xbhK7+iLkhyWnnPUHoYmu/tjE7u2PdjnNCJ70ugCm/T37NhBIZLuRBoSgVAeJIZwYktBkm+cDRtKKTIeZQHCQYY68Caggxl1s0BGSkeuVpMQAD4NUAejZ4nupKUsEQ7OjMcO8M2T4wJfv5NJepclaMO08K5aeY1G1jqkQpnv0imHFZ5wp2yoaQlzWSx01w2iTnCPrIRqg6jxg8+V0h47GTfC/CTil+H56L5TSfDwDzcdaoeA/J414zOznJBaZOMUVxEJY3gC1HskU3XBg1KSlv6LAbfAk7YEIQhNXAbajmxa04nBXqqY91PhOOioiPsSt9E9q25LTWm0CsNvq43gg/HnpacaLGvqdOFqaeBmtNmF27Lq47jz/BrzxxHNyJI4jj0Le9KJLDZr/fq4/5rpmdnOQCU/1LV4dTGe0R00XXOiHK6ZlIEAnvxWmsOhU5vyqnyOW9NO7yhK9cv9Jqr/L1LtZOOkMdoXqrOkXO3+tW/ar4dt/W0m3O2Vrdjs1X4fK3N+Mr40G16eXEQ0nUWSCjSlAo2dvrXwgNXfnM79tsHVB87nXPBdP54HwfkN0NswAgIgmXpBCmy6Uw0G67LGsLxJpS//vRx1ixRKRQKwr7PRfLkiJRNCUBhheEsVsE02oJXBK8xeC3Q1BKBKS2fZRYk5lyaEVCRO6DO2T9yHdvIUZFYqK+dbV7iNJdYtWrGgqTRJPbgKRW2kiwN7Gb3u2JrbASz6+xDjL01kxhw6viSUj0FlQZZB+MIiMpeidgLPESXy4WFJJbBrHDnCbkoBNYdBkEE4yPhmVjDzPRRbeQOV4XxqpJqUw4gOgbRmo0NuSDvwuBXsUuUNVSnA3YEwxmnABA2PYwRM0dlhhg97MBwF39T6MXJn+7u+ty4AbQhP6QMCcEnkasxOFbny8F+F1pF8AeAICe53EABBwKRAaIbQeg/Q1fHnlGEQAABgEANMBYAAAYABxALBwCEEtUB4B8BJFYBiWWOuSk6TCUW0dfnLfn3YVwES4lPkQSkUKkE1lEKXEy7UmPTo+bngYgGJXa64jTbF+7DPjgijeRSGgDSwbblWM43fQF/r9/1I/s9/vDfpU5AcCH1wTok/rBAT/pR4Tkw+9+08e+BQDoFjwpuspKJ3azXZ5w0CXveNqTTjntgOu2OWarQ7bb4TW3vWqPp14J8dTDRYgVV52qKzrnsPPectKXr5LoYtEw0ysj3r2b6/a/8BkvOesNW+z2sitecdWzvvCcpR7xpud950Wve8Ckr7ztGft8737LPGqTDSbsJYERkRILI6MUI1KUaBqJ1JKopMmSIVOOO9yULV8ukzwl9PpUMCtXZaZK1eq0aNSkmUO7Dp3q3WmeHnMsMNct8w0ZMGihALcxMzg95GEXXPSgKQj63xYBAPwAANArQHMQsQ+iCoAXAL0BAMBg/3cUiUB9nCl2GaNjzQBayhBNmsmDOZjyZpwwWEHN0ieUrragIVzzoMmIxw8SHRSvIwJChLW4LmRWL+CEvUdyMGTquKS0ODOKSAt6pjYgsbRknetARgcHxbEr13Glc2gbBM68mzqBluakPFqJD6F/DsDDoOAJnudC7c/EJqpTIJUj364s49OuS5vRsiDu0vfEHhkyI275T9E0tdHn6hLGHS/CJ5vlCZJNaQgLf3REXi/1uHQS8H82bLwG0/+VT4tuZAWobbdCE4RPXLJ4oZ3FmUlOUcSJAB4bGR7TfzqGe5ThmGnXHk7lQR/ZkgkVW2uCP8QpScb8ZElZj4B0WK3yvAYEj8A1SmwwOYZVZUXLhAeCLtzA5C6uJsalcevQyq3QuhICgjk2KQkaYCN5CyNUVMtCq8GrdT9cLcXYBFwrAMH6VKBczFoc1S8TO/vw1wOMUeuPXgeqrzNFzELzTQAkRstMHr04z3wTQSrKGHEQ0pTpI3wVbTKgtsagsVbR1QQHMVDkWUyI6/Qao7FVgwgzQtSImWVGhcbxESkwaSvj1kOsLMP5C7E5EqXgmAAxBtfyDPaCXAsscQ+JP+yrX2VWon2OHVL0jMPx5IBvxfmOHL0FxREj5sYDZfyzFsmQ5ZaRCc7kWbJ288nuiKl50MSDV6/hur4qlKO4G0Cx3twqAkOphtRAaQxiQi0HE0+XLyRLLCw/h5iRVWmUr7A674Ymz1bO976lPkrxOfjUY61Y9AAbCBi+BoPddBk6J7s+iwrjper35yj2jl3pwkc1z1guGYWkcavmqkNh4L8tz1sTRsNg7cAfzop6tHU4Q0SeJ+m1Ybzx5iTs0SBej/PTQV/3g5YvQRAyiCJR5j5rriSZbYf+THnAXexpG6tqpaT2I8KIXNW9YH9tuPEy2cjmSbbGRK6yjlx/Fzdp48Y1cf1Kn9vPdYfVnE/t5jXE9TrWYTRQrgMu9eLcmL2vuHL97hpITTtN2FEcX3mqF+4Ktd4DiCq0yhT1x3flw1/Hd38DlmtzS262q9yXI+0uZdxs6VYm5nge8k5xgjDkvYtnSpnGZP70esaXKRlZfxxtjPrF35E1/YA5L7yNtV9x+uImlZ/aYWlQkT9wLCGApUFdOmrusl01jnZ31PZ6UsRTa1CoGRt1t5f5ZgEmcR3jZ/r+ye/ho1wFni7CzjPsfHk28EUgOOUGpigvZnFq+PDoRcwH1ykPH3c5RgFnlOXUxYn/B7WISHUODY/uQcthNdmGGd2COK+klI0qelGUl8UZdHFFaMkLjGknSmqkbV5u11HRFo3rPLz4OvoXMtqUyrh4q5Brd356lerXyT1s00WtH0aggKY/iPefRvWg4u9ba14dkNJAIAJPZ1qPLaXNV6Bqo+dzoq5UaAoNyKUlXP2UYPpPxSM/eq+3dnqtd+kJAWKGCOKJKl1Zd7cJOkDzDP6cIYZIWoEbjPPxjANliF+z+BsmA05PCbehuC8i8VDwIHczVV4N3GuuKt27zqrnhnmXboVxgzUha+fjfAj0hmDo5f+v2bwKAAlQehbwjf3q7GcnzcmAiKlDlVcYtKz4s7ofO6tNKPIsdAT7Iv0YMoh9dUv5zvcuaXqXTGjEu0IHiD6UtjfEzC7WU7fsFqE0NIjsBBCVEeIHEQmMasXHZIJx5FQkWVJoq17WXMalQIXY6gXdUvjST6wgDdrP2KL4J9AwqimvkIunOVQvY7yR9+6qe7H3//5DZtNQd2xSIe+a01TItuJQICvr7rXrfs0nGIqaAHbwL/fGefW/8S9h5vMvwB2YB6GXKett1D2e4DlviCLLSHAzTMvuj4jLOPfTed8FQQxS/x+JA3oSTEWwneE4okKmZDuWUlWIEXLoamMrFsqFwnZZL0KueMWNR5SuVZPFCEsyEqnslMQFLxPL8jCWRp0RRShMEeiBtKIc16oHAjAd02LibOBAPigK1OWMLnEfsJw6wTZIFpFW1JE37M0Ti7qLhK6BcsknUWWq9gSladqWOuy6RtKyV66LQLFc8RUsC/PfZ5daFSUWZLP20WGKMaXFOUFPqXay3PQ3f65S93X5RDTCydAYpRLZb+bvQFrCZLAU6T5BCPSUgBXenjzd9g6IQqVDTpM9kU96S4w0Jk898SYZMPsLhqnqE/xKQwxLY14hHc7HO8ZlP6CarNKA33qbNYYQw13AopfOpTIdpmuiiBhx6SBmpmhMau2nkN1XX2PAXKxuH3DQHcZmPIASlveIeco9xr7bEjSdYM5WrtMQh9hO+7y396fvWJzwqc1Qp6By9al3SZ9qM6ScoK9PR+zF0BCmXh3v6EoEoo36pKefknapXvpmwmluX6YuVX1LPs0SI7onfyzndy3+mN1LhO1eekKKylPOpb0+8rs8LuaxgDuQ8xUl3lHMrpYIKGYZO1jC57VrctFkkdyu+8hBETH9fKtmUu2lWgqlSpDyVSCLOo2+/XSR+X/fv3tLBSFs4Y46afzltKB77X233pxtNj5uNK81D8T1TfUbXXVB3WBTH0953j/qH4PwW3p/X53P4fN6Gx1TDSLLW5PWVBJ8NSuJ6U9lDhTROW9vUJ66T/pciHdunaq515rNrN121e6c+8tC1wHxsem/ytN2hkmSGbLX7I6dReQNu2cWKlcbtEc2WOuqydk/xH6CivXUKn1m9dCLNqFTrczpPKWmolmAJXNBPQj34Ej1MKQHBMAUEJ4c7mmeAzmPwzQ1YFWueD6re+weWCga7Pc9v3oQymM8oGSyxC3ZL4GzGGC7tjkzevjF0JCrP42rU9gHIjUj3NwACuytp8CR/hE0exMdFKNE6LBK7ZWcTefhPWE9MlIdWzXwqZQ9UtIcBdmJUVRTqBgSKI3K4d5XUQwCzXcfPbf2pyArOQk2IwItWz0kmd3JSzAYhKShGl/4fUMkBfMD8x6n89TrrkjsyigRzLXnWz+uB0dTXy8xMeRkGDbg9m51T8xT7PIGIyyGO4d5RO2wo0lIac/Mvc7M/vmib95QZjDE9tn1HAamyP6E/h9fzZBTgq1DSA9StpdUlQaIZhpxu7CQjd0OmDfkzEgXF3cyC8bvK4PzRjMC0D65NEVog0qmyJ4w/GewZtRpynkXowZ7/MhS+UjwDyzbyiNa+BX1pY+iR+KF/6/no0V+aKhiqGWocsjZYn4Sjih4/y8wg28ahj9ga6vfK/QCDS6Uzxxr9DiM36nLhABL2kgKzK3ZUvwngoEgeMJyvzHIZ0g7SfrRX55CGBPqnuTZXATm/W8F3uqd+h/nIUv+y3Tf7b99IeROB6ZW2sGyY8+S8aVNyhnuVXKwzPitOzqru9cDA9cM7vtj/n7Ptq898xHLpys/aiKpJops+mT5ZwWNZCRZj4O4kHoXTVp1hg/yoYpf/Jhj0nF7GBp6O8pX9t0nYUzxHYeHb2n1Y8IM6WH+QsixQn8T2+Z/t+0cnuZu01n21Pjt5Awb4s7yr3op217VybgQd4a7LU8lwduiOvk5uOFiOQm3hI8SM8awwYDDLOZyOYmZDQgsCwEXywp+tlzC5rLicoc/yL66Et6tiIXJEoYzcsvQ5fn0ggBfCec/PR+8znkjz4DHUfxZ/tegd+R/pTYL46zOpqNUjgHCuiPf0815fyVliy1h9TY91ZT3VZJZ6O1xxPR10g3tOlJV8EVSXztJghvhCPsKeI4YvoO4j7q2umGGWzYzHMszrCZHWZZLSS4uSSHhtGVQfOEBAAeczDm4NFS5BOC/7XM5ZgQvjDGh1X78RpiGz0DxGlrCB724sDe1Dl0M24llu/AXdnYhpVvggAf+XTghEPIj+iO535BTQsBHPEcyv/z1Ak420FQq8TtBUsR0p5I0mT9MU0SqVZ2ovludvC5ZvVOtGSTy6cpskiI/JZNu0uQUNRaaO2tuWY7Hsrksw62PgzwTFDfbfor2JiCHvdVhONPDywB7HzmqYLgcjs0Tch+xPNL3yCxUumAdXsFpcgZhuF9NPU6pn1XTj9Pqh01nQ6MooFC0KJRtSnlGmixDnaFMu0OuqBMneVm8+u1CPFi5fXx71gKTUl0frUxOU8blwKpkI0U30xQTxVB0K603NiqjWWpd8zqKjVQWKaNaz2LJtiYqSglzUUbGxP3yQhmZE5kZffW2WtvWMPFNz6x1WGZWz7KezjXOsO9fO77mKersgYcuNqm9aqfJZlEZpKXZ0hRe31xv3e4b8D3yoaVlRZ1+vqUefp/g3EX163OZcca2UKu2roPe9PVTwlTsVHCqdJdZGOQusKyOXVfhPkmeMIFjCD8omniGp3iON/Msfzk7z3HlHH9+/HLCcmaO4yiO4Zrg0hOt+gt2n3X34YeOg+f1+YfVwxf0hYOe+yczEOCsx9EpLF69nM9as0JVlxVc7B9mOtkwm/SoMCYE2oNjQQ+Z4fWPtJeUS+BF6ucZjuWlMQXLdEX2uyaYKiGWNTMLXgv9fEy/3z60YWDD0OKhjQMbh/B9P3cPwtEnrhwh48imZUepOAoWXYVoIfQqmP+3t0xhb5cR89RadgrFcfTJg12Mb4upGjcgVBrn3oniDbd2FbAUCNu6ZB0aYyXbAeH/m0ww/jEBOGyL4QFMR5FkWyNJ6Sk71GJ2Uk+TjW1ZVAc1VlBpQFMa4jChfKQWkg0CdGGCX+gg8sryIBpbdoyMIluWHaeiKEBYICcANU83tu6RvinuIw3Juu1k9rd6kgTx/0YJeiEggPJHU8O7ZWFxgQIqwkr9u1iJvq+38ekGZW/SN0d/qqFYt53yuAksCxDoDSTcDafpQ+WG+5XAZmXANqVhWFnwQIcD90oK/4V1AHaELtxlggBMUAZs7mAYlBKUCQVKwKwMqOhgSKwkLDnprllhPgPTm6YzYGKBxkBjoDHQWFnMt8tgyH0AhxLY1iVg50cM9hM6FWzR7ckPAFTWBu40qOKQmUVggKDrwLALbTcF5Ltt+UQB7/Pyhcsunic5s8MCaNrNhsxGYLevmxGYVGB/YH9gf//9lX6246cjUfeGHfnkD1fc/Phj99XM9nw2zi/Xc+5WdBRA+f9vk7jY/u7oxuhoYCQVrSfYEMdneCTXIdNMYtGBhcnOptzs00shNdzjvW95Y4L4wJW+WnXVoPkS0a9xkLSQ54NkN3Op2dYqcchFT0ZMyczDStk5R3csPT385uLwAa9F3y+6XMw+I/WshAAg8OZnPeuZmf9SHP8SAHy0GDb227/Zm7y/3VOHcXEAJDAAAAi8w21QdFFq9rz4DpC7+f11r1mwWcrbVx88is9TAv/lOVDAVId8QFh98O7z5NioH2ZXo5Fn4NWG/TCPd+pF/FggjWSHNoXydvuXgkmfPd+PbxaiMWfwd21m0jFkWctmBJOOZ16zGatXwjzY3WAPH/FwFSbhLf4j/J8oD9F+E7PfywCo/2bRmn2kE7GxghQRQ9N9xlOUtib9WlkgKfubF4eXxRrolJr3zDHXavkHpVYbHAxUrjXgyVuk4elUGNbVGnUHDyRxxB9lOUKX7MqbrA5RM0fCT4M7PaTEWDMZPNDh8/hmghOOpTxpo1yTVzmY/gHgAZgBdVAL8TAbYgCDxH8nScj9SxrmkMxqcWLgkiEAP7CTyCFabIGNN6S0GQ4NZQAwlW50FUL6/yqMyo9X4SqdLRdRh4glyV0loeO7SqVQIY+ET3tllEhKC1mxYSRwfM+YT83Jy81jVAenfl7VBvksYIc8zrkuL5dFCB3mGjDCio1aePZKGRjUm2+YN+GjM6f5r+jlQxs0zM3AxqJFlj1UpwxwhxfDYnywWEjIRTM2Mw1uXcbKxqpuTilAu+fm52uNHXZanRDgNcoXVp3h2DyCiZG9XITOBJyzLMztexQO6uU0v8aq+FV4wqK06jnxJty8j57fPHR3ZlA/w+RkF+c7jzMoN6XsGefOr7Qvaru7dF/g9kr0knlOOem0922WZYFsX8nh9LJLLptBR490xVXXXP8whV3P5WJyw01ut93LGtnhO/kfwLBlr3qNx+tKlCpj9o1ytYC+bes1oN9e0ywG1ftag4Wh2EMfILDpFm8YlWABY+Hg15roUzDw8XlfF1kiaLF9BOd0+F6nWRxCGKylvznLPkBi1771qDsTIwkKg6c9Y5fdYj4QQ/9AhvVqaP2aFMngN78nR28l999EhSJQJDxRokRIluIEkQPS7fecdcJJRKtIdDEinXdBNQWlbnPMVOl5L5hy0YMecsxxT3qKmFwGmfXW2miDu6zSY7UnhCXWGpuLo/KDHz2MkCbV/eY6qKp40iSUmLqkNGlLLqXUiNJMqLHJm97zlre9P9ZQNW/YGXDKvLRvcL6vs705zD/gNZryinBXj0vM4R5vtXz4SFNuQV6fyZcNDjg/PWDYo/wUfPro6hGFyxsQyk89aPyO8iljdcnhM9XmJauM8Z+sz57/URrx5foMNVWdmhfT79LHEn1RWbSljYas3nfKMxa/vEj2PRRVOn+cn4xs7nz/aDUotqn4Cn+mSjbq9S0g1uZ3NBWpIsX0L0ezeHDsYTR94yzcBAA=");--pixel-art:url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAA4CAMAAACcwwdBAAAAh1BMVEX/9M7/6bn/15j71p7s0LDgy7y9v9Hnsp3jrKLYrY23utScqcPSo52xobKmp7aHprLBnambjax/mrh3ma1ujaOrjJt8d5JieZV1b4tXc45WboZSbINGZ4FDZYFwVGNQWoBGWXtAXXU2VG43UW40SHAqQ14mOV4kOVg+NU0pLkkmNVMkL1AgMFJlmGNnAAAEFUlEQVR42u2WDVebMBSGMy1swjZciq0VqUVaq+3+/+8bCUm4CTdfUJ07Z49HCklI3vfem7Tk9z8O+W/gL5FFG0jV5YOg4QbyaN/x5LNn0HRkJMtodAnx1ybH7IIG8iklFLM8DQxBMn0JZeAlmLz7z14mQam69c4QuYTFQGIbLzvoJCOpVx9P0QUMhOXD73cCmXA6zUCU+cSVfBqSjpkllM40ALXO2CDzIO4CTEPrKAcvU1ulhU47Yw9ks6vXKdySvnCD2QUN0NEyWbTQl9iNko8iQ/ZTyPd7Ojyk6jbBRtq4ZkQty6vUaCORujmp2ZFYXhi1U11+pIHOwigoJGhdL+Yb3OJi7wn/RAMBGUiDEuFj8U1i0z87UJElFMk7GBiH8iMMRFQQ9SR/H5yBPF5vihrw7IHruTsQNUAvlIGATRxQRu6ckCdI8nRJFk/58ECNTmUAf5eGLkJ+BQDGu3tNAy5M/cE69DaWgXyKc5zUYoA6w2s+5/jk9wqYgWD7ZqidQ74yFvEBsM7JbgYDYCmCW9RMOrAl7MwR2yq3ba48Jp/uDEw1gIr/Dph9Etx7ILcA2MEbVoycXW5HrBRGxxnSj6ArhNsgvAZ8AxJt0Xzl4YywCiTBGqMN7BT98yqK83mOgxDZOwOvAQOzfHD9V1+urgwHrjJxGNj5ID6Hhpk7H6+v2+2WGeg+3t7ettvXu0CCAj42sAsCm/uTGHjQ+QwG3IoNweSo8TA9IT0nbkDQGzid7uPwGNAVv4OBgc5Ad/1YAzrrcE4CzABjPR1DlNOAYUfMUBQFnLCQlCW79PcnD8v1eimINuDSSFr+UR1bzIDGZuCHximGH1bA/Bs05g27mDpHGais6dgY1HXd30QZ2CCIzEADiIAKbRMZYO6aoxNooCxL8DTHQF2rOGw8BjSk2JY0aDtWRnydrto3Xm4YQKAEDBHzmM2lCI1ty4JMVEYJtd0fWj6PUdz0WHp/upHDWD2JWyz0VQsiTcy4N82xbX0GSsESlckOpVGjqHMeclcERLcYbhhox0cNeoy2URnAQ1mwRBRhaROGZVhgl30jCzMEPT8N5fLcf7wQfS4KQG1kwXxDGWj6s7SBGWjkV0GlWxyyLTehXZEa0MvxFoqrguSrMB/Wg7QhSJd4eO5hkzzH0JWO9mzftKNXmXixpFqWpws5KLuAN+x7wP5dES5Z7c6w4Zo+J7Wc1dif7bBPCVTfaueRQ26IzL64PWP5GHtU1FLIt0ErDTSjRq2EloheOLfchiBitVY5vvgG5c2soMp+jA5+DoeDyPXBTefF0iPMWTsKNYEoQjVAmhOP40JvhVjHz2mwkpzyMAeoyNAH10FeMwxogSYt91KpH3RVJe1NlwqUQFmlgssqjfzWlhCxKeAOrrSz5g9dZF4Kt+IOxQAAAABJRU5ErkJggg==");--pixel-title:NousPixel,ui-monospace,monospace;--pixel-shadow:#b1b49d;--pixel-forest:#285c45;--pixel-sage:#dce8d8;--pixel-pale:#edf3e8;--pixel-lavender:#e9e1ef;--pixel-butter:#f8edc6;--pixel-rose:#f4e0dc;--surface:#fff8f0;--surface-soft:#edf3e8;--chrome:#e9e1ef;--chrome-deep:#dce8d8;--text:#392f5a;--muted:#566252;--line:#8a907e;--mint:#b7d8b7;--accent:#2f6b4f;--accent-ink:#234f3b;--accent-soft:#deebd8;--control-line:#6b7b63;--line-soft:#d3dcca;--hover-soft:#e9efdb}
    .dock[data-theme=pixel] :is(.sheet,.preview,.items,.item,.settingspanel,.sourcespanel,.contentpanel,.contentexportcard,.wb-panel,.elementspanel,.elements-menu,.mediapanel,.copycard,.plainpreview,.revealhud,.notespanel,.commandsheet){background:var(--surface);color:var(--text);border-color:var(--line)}
    .dock[data-theme=pixel] :is(.sheet,.preview,.notespanel,.copycard,.contentexportcard,.commandsheet,.elements-menu){border:2px solid var(--text);border-radius:0;box-shadow:3px 3px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] :is(.grab,.bar,.peekbar,.tools,.tabs,.tabstrip,.listhead,.foot,.previewfoot,.settingsgroup,.commandfoot){background:var(--chrome);border-color:var(--line);color:var(--text)}
    .dock[data-theme=pixel] :is(.previewcanvas,.pagecontext,.searchline,.previewaddress,.imagestage,.audiostage,.searchbox,.peekdetails){background:var(--surface);color:var(--text);border-color:var(--line)}
    .dock[data-theme=pixel] :is(.wordmark,.tab,.settingstab,.settingsgroup,.brandtag,.commandgroup,.commandrow,.commandfoot,.actionpill,.tool,.notesheading strong,.peektitle strong,.nous-focus-editor strong){font-family:var(--pixel-title);font-weight:600;letter-spacing:0}
    .dock[data-theme=pixel] .wordmark{font-size:23px}.dock[data-theme=pixel] :is(.tab,.settingstab,.actionpill,.tool,.commandgroup){font-size:12px}
    .dock[data-theme=pixel] input:not([type=checkbox]):not([type=range]):not([type=file]),.dock[data-theme=pixel] :is(textarea,select){background:var(--surface);color:var(--text);border:1px solid var(--text);border-radius:0;box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] .searchbox{border:1px solid var(--text);border-radius:0;box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] #find{border:0;box-shadow:none;background:transparent;color:var(--text)}
    .dock[data-theme=pixel] :is(input,textarea)::placeholder{color:var(--muted);opacity:1}
    .dock[data-theme=pixel] :is(select,option,optgroup){color:var(--text);background:var(--surface)}
    .dock[data-theme=pixel] :is(.actionpill,.more,.commandshortcut){background:var(--surface);color:var(--accent-ink);border:1px solid var(--text);border-radius:0;box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] :is(.iconbutton,.copyitem,.tool,.tab,.commandrow){border-radius:0}
    .dock[data-theme=pixel] :is(.item:nth-child(even),.contentrecord:nth-child(even),.wb-row:nth-child(even)){background:var(--pixel-pale)}
    .dock[data-theme=pixel] :is(.tab.active,.item.selected,.elementsrow[aria-selected=true],.commandrow[aria-selected=true]){background:var(--accent-soft);color:var(--accent-ink);border-color:var(--accent)}
    .dock[data-theme=pixel] :is(.iconbutton,.actionpill,.tool,.copyitem,.more):is([aria-pressed=true],[aria-expanded=true],.press-feedback,:active:not(:disabled)){background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 1px var(--accent),1px 1px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] :is(.label,.peektitle strong,.settingrow,.empty strong,.plainpreview,.contentvalue){color:var(--text)}
    .dock[data-theme=pixel] :is(.brandtag,.val,.eyebrow,.statecaption,.footbrand,.settingsbottom p,.peektitle small,.previewaddress span,.previewfoot,.empty,#hint,.tab .num,.contentnote){color:var(--muted)}
    .dock[data-theme=pixel] :is(.totalpill,.miniicon,.peekmark,.copyitem,.avatar,a){color:var(--accent-ink)}
    .dock[data-theme=pixel] .avatar{background:var(--accent-soft);border-radius:0}.dock[data-theme=pixel] .brandmark{color:var(--text);background:var(--mint);border-radius:0;box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] .grab::before{background:var(--text);border-radius:0}.dock[data-theme=pixel] .switchtrack{border-radius:2px;background:#c3d4bc;border-color:var(--line)}.dock[data-theme=pixel] .switchtrack::after{border-radius:0}.dock[data-theme=pixel] .switchwrap input:checked+.switchtrack{background:var(--accent);border-color:var(--accent)}
    .dock[data-theme=pixel] :is(.contentstats:not(.wb-status),.resourceprovenance,.insightlearn){color:var(--text);background:var(--surface-soft);border-color:var(--line)}
    .dock[data-theme=pixel] .toast{background:var(--surface);border:2px solid var(--text);border-radius:0;color:#245c42;box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] .wb-status{--wb-status-fg:#392f5a;--wb-status-bg:#f0eaf2}.dock[data-theme=pixel] .wb-status[data-status=success]{--wb-status-fg:#205b3b;--wb-status-bg:#e3f0e1}.dock[data-theme=pixel] .wb-status[data-status=warning]{--wb-status-fg:#784300;--wb-status-bg:#fff0cf}.dock[data-theme=pixel] .wb-status[data-status=error]{--wb-status-fg:#942c40;--wb-status-bg:#fbe7eb}
    .dock[data-theme=pixel] :focus-visible{outline:2px dashed var(--accent);outline-offset:-2px}
    .dock[data-theme=pixel] .commandart,.dock[data-theme=pixel] .pixel-scene{display:block;flex:none;height:48px;background:#26395e var(--pixel-art) center/cover no-repeat;image-rendering:pixelated;border-bottom:2px solid var(--text)}
    .dock[data-theme=pixel] .pixel-scene{margin:8px 10px;height:40px;border:2px solid var(--text);box-shadow:2px 2px 0 var(--pixel-shadow)}
    .dock[data-theme=pixel] .commandsheet{border:2px solid var(--text);clip-path:polygon(0 6px,2px 6px,2px 2px,6px 2px,6px 0,calc(100% - 6px) 0,calc(100% - 6px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 6px,100% 6px,100% calc(100% - 6px),calc(100% - 2px) calc(100% - 6px),calc(100% - 2px) calc(100% - 2px),calc(100% - 6px) calc(100% - 2px),calc(100% - 6px) 100%,6px 100%,6px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 6px),0 calc(100% - 6px))}.dock[data-theme=pixel] :is(.commandsheet>header,.commandfoot){border-style:dotted;border-color:var(--line)}
    .dock[data-theme=pixel] .commandrow[aria-selected=true] span:last-child{color:var(--accent);font-family:var(--pixel-title)}
    .dock[data-theme=pixel] .nous-focus-editor{background:var(--surface)!important}
    .dock[data-theme=pixel] button[aria-busy=true]::after{content:'';display:inline-block;flex:none;width:3px;height:3px;margin:0 8px 3px 4px;background:currentColor;box-shadow:5px 0 0 currentColor,5px 5px 0 currentColor,0 5px 0 transparent;animation:nous-pixel-work .8s steps(4,end) infinite;transform-origin:4px 4px;pointer-events:none}
    .dock[data-theme=pixel][data-page-hidden=true] button[aria-busy=true]::after{animation-play-state:paused}
    @keyframes nous-pixel-work{to{transform:rotate(360deg)}}
    @media(prefers-reduced-motion:reduce){.dock[data-theme=pixel] button[aria-busy=true]::after{animation:none}}

    /* Color has a role: green navigation/actions, plum structure, warm utilities. */
    .dock[data-theme=pixel] :is(.tabs,.tabstrip,.tools,.wb-tools,.wb-stage){background:var(--pixel-sage)}
    .dock[data-theme=pixel] :is(.settingsgroup,.commandgroup){background:var(--pixel-butter);color:var(--text)}
    .dock[data-theme=pixel] :is(.wb-editor-details>summary,.wb-pipeline>summary){background:var(--pixel-lavender);color:var(--text)}
    .dock[data-theme=pixel] .wb-config>summary{background:var(--pixel-butter);color:var(--text)}
    .dock[data-theme=pixel] :is(.iconbutton,.tool,.copyitem){color:var(--accent-ink)}
    .dock[data-theme=pixel] :is(input[type=checkbox],input[type=radio]){accent-color:var(--accent)}
    .dock[data-theme=pixel] :is(#wb-run,#wb-rule-save,#wb-pipeline-save,#content-capture,#commands-open){color:var(--surface);background:var(--pixel-forest);border-color:var(--text)}
    .dock[data-theme=pixel] :is(#wb-refresh,#content-rescan){color:var(--text);background:var(--pixel-butter)}
    .dock[data-theme=pixel] :is(#wb-export,#content-export){color:var(--text);background:var(--pixel-rose)}
    .dock[data-theme=pixel] :is(#wb-run,#wb-rule-save,#wb-pipeline-save,#content-capture,#commands-open):active:not(:disabled){background:#1e4935}
    .dock[data-theme=pixel] .commandlayer{background:#392f5a55}
    /* NOUS_PIXEL_STYLE_END */
    ${interfaceFeatures.css()}
  </style>
  <div class="dock" data-interface="standard">
    <div id="inspection-shield" class="inspectionshield" hidden aria-hidden="true"></div>
    <section class="sheet" role="region" aria-label="Nous resource inspector">
      <div class="grab" id="grab" role="separator" tabindex="0" aria-label="Resize inspector" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" title="Drag or use arrow keys to resize"></div>
      <header class="bar"><span class="brandmark">${mark}</span><div class="brandblock"><div class="wordmark">nous</div><div class="brandtag">mobile inspector</div></div><div class="windowtools"><button type="button" class="iconbutton" id="peek-controls" hidden aria-label="Collapse inspector controls" title="Collapse inspector controls" aria-expanded="true" aria-controls="page-controls action-toolbar category-controls resource-search resource-heading">${icon('chevron')}</button><button class="iconbutton" id="minimize" aria-pressed="false" aria-label="Minimize Nous" title="Minimize">${icon('minimize')}</button><button class="iconbutton" id="maximize" aria-pressed="false" aria-label="Expand inspector" title="Expand">${icon('expand')}</button><button class="iconbutton" id="close" aria-label="Close Nous" title="Close">${icon('close')}</button></div></header>
      <div class="pagecontext" id="page-controls"><button type="button" id="inspectback" hidden aria-label="Previous inspected page">${icon('back')}Back</button><span class="dot"></span><span id="site"></span><span class="totalpill" id="total">0 found</span><button id="notes-toggle" class="iconbutton headerutility" data-nous-feature="notes" aria-label="Nous Notes" title="Nous Notes" aria-controls="notes-panel" aria-expanded="false">${icon('notebook')}</button><button id="inspection-lock" class="iconbutton headerutility" data-nous-feature="inspectionLock" aria-label="Lock page interaction" title="Inspection lock · block page interaction" aria-pressed="false">${icon('unlock')}</button><label class="developermode" title="Off: Standard mode. On: the complete developer interface."><span>Developer mode</span><span class="switchwrap"><input id="developer-mode" type="checkbox" role="switch" aria-describedby="mode-description"><span class="switchtrack" aria-hidden="true"></span></span></label><span id="mode-description" class="mode-description" role="status"></span></div>
      <div id="live-edits-notice" class="liveeditnotice" hidden role="status"></div>
      <div class="tools" id="action-toolbar" role="toolbar" aria-label="Inspector actions"><button class="tool" id="scan" aria-label="Rescan page">${icon('refresh')}Rescan</button><button class="tool" id="copy" aria-label="Copy filtered list">${icon('copy')}Copy list</button><button class="tool" id="save" aria-label="Export filtered list as JSON">${icon('download')}Export JSON</button></div>
      <div class="tabstrip" id="category-controls"><nav class="tabs" id="tabs" aria-label="Resource categories"><button class="tab" id="elementstab" data-nous-feature="elements" aria-controls="elementspanel" aria-pressed="false">Elements</button><button class="tab" id="contenttab" aria-controls="contentpanel" aria-pressed="false">Content <span class="num" id="contentcount"></span></button></nav><button class="tab settingstab" id="settingstab" aria-controls="settingspanel" aria-pressed="false">${icon('settings')}Settings</button><button class="tab settingstab" id="sourcestab" data-nous-feature="sources" aria-controls="sourcespanel" aria-pressed="false">Sources</button></div>
      <div class="searchline" id="resource-search"><label class="searchbox">${icon('search')}<input id="find" type="search" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Search resources…" aria-label="Search resources"></label></div>
      <div class="listhead" id="resource-heading"><span id="count" role="status" aria-live="polite">RESOURCES</span><span id="hint">Tap to peek</span></div>
      <div class="items" id="items" aria-label="Resources"></div>
      <!-- NOUS_ELEMENTS_PANEL_START -->
      <section id="elementspanel" class="elementspanel" hidden aria-label="DOM Elements inspector">
        <div class="elements-toolbar" role="toolbar" aria-label="Elements controls">
          <button id="elements-pick" class="iconbutton" aria-pressed="false" aria-label="Pick element" title="Pick element">${icon('target')}</button><button id="elements-refresh" class="iconbutton" aria-label="Refresh elements" title="Refresh">${icon('refresh')}</button><span id="elements-mode" class="elements-mode">Live DOM</span>
          <button id="elements-find-toggle" class="iconbutton" aria-label="Find elements" title="Find elements" aria-controls="elements-findbar" aria-expanded="false">${icon('search')}</button><button id="elements-copy" class="iconbutton" aria-label="Copy redacted HTML" title="Copy redacted HTML">${icon('copy')}</button><button id="elements-highlight" class="iconbutton" aria-label="Highlight selected element" title="Highlight selected element" aria-pressed="true">${icon('eye')}</button><button id="elements-workspace" class="iconbutton" data-nous-feature="liveWorkspace" aria-label="Live workspace" title="Edit live HTML, text, attributes and inline CSS" aria-controls="elements-workspace-panel" aria-expanded="false">${icon('edit')}</button><button id="elements-inspect" class="iconbutton" aria-label="Inspect selected element" title="Attributes and computed styles" aria-controls="elements-detail" aria-expanded="false">${icon('info')}</button>
          <details id="elements-options" class="elements-options"><summary class="iconbutton" aria-label="Elements options" title="Elements options"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg></summary><div class="elements-menu"><button id="elements-live-page">Live page</button><button id="elements-expand">Expand subtree</button><button id="elements-collapse">Collapse</button><label><input id="elements-text" type="checkbox" checked> Text nodes</label><label><input id="elements-observe" type="checkbox" checked> Live updates</label><label><input id="elements-pseudo" type="checkbox" checked> Pseudo-elements</label><button id="elements-info" aria-pressed="false">Show inspection status</button></div></details>
        </div>
        <div id="elements-findbar" class="elementstools elements-findbar" hidden><select id="elements-find-mode" aria-label="Elements search mode"><option value="css">CSS</option><option value="text">Text</option></select><input id="elements-find" placeholder="Find selector" aria-label="Find elements"><button id="elements-search" class="actionpill">Find</button><button id="elements-next" class="actionpill">Next</button></div>
        <div id="elements-status" class="elementsstatus" role="status" aria-live="polite" hidden></div><div id="elements-tree" class="elementstree" role="tree" aria-label="Expandable DOM tree" tabindex="0"></div>
        <section id="elements-workspace-panel" class="elementsworkspace" data-nous-feature="liveWorkspace" hidden aria-label="Live workspace">
          <div class="elementstools"><strong>Live workspace</strong><span id="elements-lw-count"></span><button id="elements-lw-undo" class="actionpill" disabled>Undo</button><button id="elements-lw-redo" class="actionpill" disabled>Redo</button><button id="elements-lw-reset" class="actionpill" disabled>Reset edits</button><button id="elements-lw-export" class="actionpill" disabled>Export changes</button></div>
          <p class="contentnote">Live page only. Markup/styles can load referenced assets and trigger page callbacks; Undo cannot reverse those effects. Closing Nous keeps page edits but releases this session's undo history. Export before closing; saved captures stay read-only.</p>
          <p id="elements-lw-target" class="contentnote">Select a live element.</p><div class="elementstools"><select id="elements-lw-type" aria-label="Live edit type"><option value="text">Text</option><option value="html">Child HTML</option><option value="attribute">Attribute</option><option value="css">Inline CSS</option></select><button id="elements-lw-load" class="actionpill">Load selection</button><button id="elements-lw-duplicate" class="actionpill">Duplicate</button><button id="elements-lw-remove-node" class="actionpill">Remove</button></div>
          <div id="elements-lw-attribute" class="elementstools" hidden><input id="elements-lw-attribute-name" value="class" aria-label="Attribute name" autocapitalize="none" spellcheck="false"><label><input id="elements-lw-remove-attribute" type="checkbox"> Remove attribute</label></div>
          <textarea id="elements-lw-value" class="workspace-editor" aria-label="Live edit value" rows="4" maxlength="32768" spellcheck="false" autocapitalize="none"></textarea><div class="elementstools"><button id="elements-lw-apply" class="actionpill">Apply</button><span id="elements-lw-status" class="elementsstatus" role="status" aria-live="polite"></span></div>
          <details id="elements-lw-history"><summary>Modification history</summary><div id="elements-lw-history-list"></div></details>
        </section>
        <details id="elements-detail" class="elementsdetail" hidden><summary id="elements-selected">Select an element</summary><div class="elementstools"><button id="elements-locator" class="actionpill">Copy locator</button></div><pre id="elements-attributes"></pre><div class="elementstools"><select id="elements-pseudo-name" aria-label="Pseudo-element"><option>::before</option><option>::after</option><option>::marker</option><option>::first-letter</option><option>::first-line</option><option>::backdrop</option></select><button id="elements-pseudo-inspect" class="actionpill">Inspect pseudo</button></div><details id="elements-computed"><summary>Computed layout and styles</summary><pre id="elements-styles"></pre></details></details><nav id="elements-crumbs" class="elementscrumbs" aria-label="Element ancestors"></nav>
      </section>
      <!-- NOUS_ELEMENTS_PANEL_END -->
      <!-- NOUS_CONTENT_PANEL_START -->
      <section id="contentpanel" class="contentpanel" hidden aria-label="Nous content inspector">
        <div class="contenttools"><select id="content-category" aria-label="Content category"><option value="all">All content categories</option></select><label class="contentlive"><input id="content-live" type="checkbox" checked> Live</label><button class="actionpill" id="content-rescan">Rescan</button><button class="actionpill" id="content-capture">Capture page</button></div>
        <div class="contenttools"><select id="content-history" aria-label="Capture to inspect"><option value="current">Current page</option></select><button class="actionpill" id="content-copy">Copy results</button><button class="actionpill" id="content-export">Export...</button></div>
        <div id="content-stats" class="contentstats" role="status" aria-live="polite"></div>
        <p id="content-health" class="contentnote"></p>
        <details id="content-diagnostics" data-nous-feature="diagnostics" class="contentdiagnostics"><summary>Extraction diagnostics</summary><pre id="content-diagnostic-data" class="contentvalue"></pre></details>
        <details id="fidelity-details" data-nous-feature="diagnostics" class="contentdiagnostics"><summary>Capture integrity</summary><p id="fidelity-status" class="contentnote"></p><div class="contenttools"><select id="fidelity-view" aria-label="Saved interpretation"><option value="original">Original observations</option></select><button class="actionpill" id="fidelity-interpret">Interpret saved capture</button><button class="actionpill" id="fidelity-source">View preserved source</button><button class="actionpill" id="fidelity-elements">View elements</button><button class="actionpill" id="fidelity-package">ZIP capture package</button></div><pre id="fidelity-report" class="contentvalue"></pre></details>
        <div id="content-records" class="contentrecords" aria-label="Extracted content"></div>
        <details class="contentcollection"><summary>Captures and options</summary><label class="contentlive" data-nous-feature="technical"><input id="content-technical" type="checkbox"> Include technical resources</label><p class="contentnote">Stored in this site's local storage, readable by its scripts. Collection files combine manually captured pages across websites.</p><div class="contenttools"><button class="actionpill" id="content-collection">Save collection</button><button class="actionpill" id="content-import">Import collection</button><button class="actionpill" id="content-clear">Clear captures</button><input type="file" id="content-file" accept="application/json,.json" hidden></div><div class="contenttools"><label>Pages <input id="content-pages" type="number" min="1" max="50" value="10"></label><label>Records <input id="content-limit" type="number" min="10" max="20000" value="5000"></label><label>MB <input id="content-bytes" type="number" min="0.01" max="4" step="0.1" value="1.5"></label><button class="actionpill" id="content-limits-save">Save limits</button></div></details>
      </section>
      <!-- NOUS_CONTENT_PANEL_END -->
      <!-- NOUS_WORKBENCH_PANEL_START -->
      <section id="wb-panel" class="wb-panel" hidden aria-label="Nous Extraction Workbench">
        <div class="wb-tools"><select id="wb-source" aria-label="Extraction source"></select><button class="actionpill" id="wb-refresh">Refresh source</button><button class="actionpill" id="wb-file-button" hidden>Load file</button><input id="wb-file" type="file" accept=".txt,.json,.html,.htm,.md,.csv,.tsv,.xml,text/*,application/json" hidden></div>
        <textarea id="wb-input" class="wb-editor" aria-label="Pasted extraction source" placeholder="Paste text, HTML or JSON…" spellcheck="false" hidden></textarea>
        <p id="wb-storage-status" class="contentnote" role="status" aria-live="polite"></p>
        <p id="wb-source-note" class="contentnote"></p>
        <div class="wb-tools" data-nous-feature="presetChooser"><label class="preset-label" for="wb-preset">Find</label><select id="wb-preset" aria-label="Predefined extraction rule"></select><p class="wb-preset-note">Choose a preset, then Run.</p></div>
        <details data-nous-feature="ruleEditor" class="wb-editor-details" open><summary>Rule editor</summary>
          <div class="wb-tools"><select id="wb-library" aria-label="Rule library"></select><button class="actionpill" id="wb-new">New</button><button class="actionpill" id="wb-rule-save">Save rule</button><button class="actionpill" id="wb-rule-copy">Duplicate</button><button class="actionpill" id="wb-rule-delete">Delete</button></div>
          <div class="wb-tools"><input id="wb-name" aria-label="Rule name" placeholder="Rule name"><input id="wb-category" aria-label="Rule category" placeholder="Category"><select id="wb-method" aria-label="Extraction method"></select></div>
          <textarea id="wb-pattern" class="wb-editor" aria-label="Extraction pattern" spellcheck="false"></textarea>
          <div class="wb-tools" id="wb-options"><label id="wb-flags-label">Flags <input id="wb-flags" aria-label="Regex flags" size="8"></label><label id="wb-group-label">Group <input id="wb-group" aria-label="Capture group" placeholder="Full match" size="9"></label><select id="wb-output" aria-label="DOM extraction output"></select><input id="wb-attribute" aria-label="Attribute name" placeholder="Attribute name"></div>
          <details class="wb-config"><summary>Import / export rule library</summary><div class="wb-tools"><button class="actionpill" id="wb-config-import">Import configuration</button><button class="actionpill" id="wb-config-export">Export configuration</button><button class="actionpill" id="wb-config-copy">Copy configuration</button><input id="wb-config-file" type="file" accept="application/json,.json" hidden></div><p class="contentnote">Extension libraries are private to this browser profile and shared across websites. Bookmarklets use site-local storage; export/import configurations to transfer them. Configurations contain rules and pipelines, not source data.</p></details>
        </details>
        <details data-nous-feature="pipelines" class="wb-pipeline"><summary>Pipeline <span id="wb-pipeline-count">0 stages</span></summary><div class="wb-tools"><select id="wb-pipeline-library" aria-label="Saved pipeline"></select><input id="wb-pipeline-name" aria-label="Pipeline name" placeholder="Pipeline name"><button class="actionpill" id="wb-pipeline-save">Save</button><button class="actionpill" id="wb-pipeline-copy">Duplicate</button><button class="actionpill" id="wb-pipeline-delete">Delete</button><button class="actionpill" id="wb-stage-add">Add stage</button></div><div id="wb-stages"></div></details>
        <div class="wb-tools"><label><input id="wb-live" type="checkbox"> Live evaluation</label><button class="actionpill" id="wb-run">Run</button><button class="actionpill" id="wb-cancel" disabled>Cancel</button><button class="actionpill" id="wb-source-preview" data-nous-feature="diagnostics">Inspect source</button><select id="wb-stage-view" data-nous-feature="pipelines" aria-label="Results stage"><option value="-1">Final results</option></select></div>
        <div id="wb-status" class="contentstats wb-status" data-status="info" role="status" aria-live="polite" aria-atomic="true"><svg class="wb-status-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path id="wb-status-symbol" d="M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M10 9v5m0-8h.01"/></svg><span class="wb-status-body"><strong id="wb-status-label">Info:</strong> <span id="wb-status-message">Choose a source and rule.</span></span></div>
        <pre id="wb-source-data" data-nous-feature="diagnostics" class="contentvalue" hidden></pre>
        <div class="wb-tools"><input id="wb-search" aria-label="Search extraction results" placeholder="Search results…"><select id="wb-sort" aria-label="Sort results"><option value="source">Source order</option><option value="value">Value A–Z</option><option value="url">Source URL</option><option value="offset">Character offset</option></select><label><input id="wb-unique" type="checkbox"> Unique</label></div>
        <div class="wb-tools"><button class="actionpill" id="wb-select-all">Select all</button><button class="actionpill" id="wb-select-none">Deselect all</button><button class="actionpill" id="wb-copy">Copy selected</button><button class="actionpill" id="wb-save">Save selected</button><button class="actionpill" id="wb-open-capture" hidden>Inspect saved</button><select id="wb-export-format" aria-label="Extraction export format"><option value="json">JSON</option><option value="text">Plain text</option><option value="csv">CSV</option><option value="tsv">TSV</option><option value="markdown">Markdown</option><option value="html">HTML</option></select><label><input id="wb-attribution" type="checkbox" checked> Attribution</label><button class="actionpill" id="wb-export">Export selected</button></div>
        <div id="wb-count" class="contentnote"></div><div id="wb-results" class="wb-results" aria-label="Extraction results"></div>
      </section>
      <!-- NOUS_WORKBENCH_PANEL_END -->
      <section class="sourcespanel" id="sourcespanel" data-nous-feature="sources" hidden aria-label="Current page HTML">
        <div class="listhead"><span>Current page · live HTML</span><button class="iconbutton" id="sourcecopy" aria-label="Copy page HTML" title="Copy page HTML">${icon('copy')}</button></div>
        <pre class="sourcecode" id="sourcecode" tabindex="0" aria-label="Read-only page HTML"></pre>
      </section>
      <section class="settingspanel" id="settingspanel" hidden aria-label="Nous settings">
        <div class="settingsgroup">Appearance</div>
        <label class="settingrow"><span>Theme</span><select id="setting-theme" aria-label="Theme"><option value="light">Light</option><option value="dark">Dark</option><option value="dracula">Dracula</option><option value="pixel">Pixel</option><option value="system">Device</option></select></label>
        <div class="pixel-scene" aria-hidden="true"></div>
        <div class="settingrow"><span>Quick actions</span><button type="button" class="actionpill" id="commands-open" aria-haspopup="dialog">Open<span class="commandshortcut" aria-hidden="true">⌘ K</span></button></div>
        <label class="settingrow"><span>Accent</span><select id="setting-accent" aria-label="Accent color"><option value="mint">Mint</option><option value="blue">Blue</option><option value="violet">Violet</option><option value="amber">Amber</option></select></label>
        <div class="settingrow settingrange"><label for="setting-textSize">Resource text</label><output id="textSize-value" for="setting-textSize">12 px</output><input id="setting-textSize" type="range" min="11" max="16" step="1" aria-label="Resource text size"></div>
        <label class="settingrow"><span>Row spacing</span><select id="setting-density" aria-label="Row spacing"><option value="compact">Compact</option><option value="comfortable">Comfortable</option></select></label>
        <label class="settingrow"><span>Wrap long URLs</span><span class="switchwrap"><input id="setting-wrapUrls" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Focus Editor</span><span class="switchwrap"><input id="setting-focusEditor" type="checkbox" role="switch" aria-label="Focus Editor"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <div class="settingsgroup">Panels</div>
        <div class="settingrow settingrange"><label for="setting-inspectorHeight">Inspector height</label><output id="inspectorHeight-value" for="setting-inspectorHeight">60%</output><input id="setting-inspectorHeight" type="range" min="25" max="100" step="1" aria-label="Inspector opening height"></div>
        <div class="settingrow settingrange"><label for="setting-previewHeight">Peek height</label><output id="previewHeight-value" for="setting-previewHeight">34%</output><input id="setting-previewHeight" type="range" min="18" max="65" step="1" aria-label="Preview opening height"></div>
        <label class="settingrow"><span>Remember resized panels</span><span class="switchwrap"><input id="setting-rememberSizes" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <div data-nous-feature="customization">
        <div class="settingsgroup">Customize controls</div>
        <div class="settingsgroup">Inspector toolbar</div>
        <label class="settingrow"><span>Rescan</span><span class="switchwrap"><input id="setting-visible-scan" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Copy list</span><span class="switchwrap"><input id="setting-visible-copy" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Export JSON</span><span class="switchwrap"><input id="setting-visible-save" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <div class="settingsgroup">Peek</div>
        <label class="settingrow"><span>Copy resource</span><span class="switchwrap"><input id="setting-visible-previewcopy" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Inspect this page</span><span class="switchwrap"><input id="setting-visible-inspectpage" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <div class="settingsgroup">Navigation</div>
        <label class="settingrow"><span>Elements</span><span class="switchwrap"><input id="setting-visible-elementstab" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Sources</span><span class="switchwrap"><input id="setting-visible-sourcestab" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Minimize</span><span class="switchwrap"><input id="setting-visible-minimize" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Maximize</span><span class="switchwrap"><input id="setting-visible-maximize" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <div class="settingsgroup">Resource categories</div>
        <label class="settingrow"><span>Links</span><span class="switchwrap"><input id="setting-visible-Links" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Images</span><span class="switchwrap"><input id="setting-visible-Images" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Video</span><span class="switchwrap"><input id="setting-visible-Video" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Audio</span><span class="switchwrap"><input id="setting-visible-Audio" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Scripts</span><span class="switchwrap"><input id="setting-visible-Scripts" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Styles</span><span class="switchwrap"><input id="setting-visible-Styles" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Frames</span><span class="switchwrap"><input id="setting-visible-Frames" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Metadata</span><span class="switchwrap"><input id="setting-visible-Metadata" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        <label class="settingrow"><span>Network</span><span class="switchwrap"><input id="setting-visible-Network" type="checkbox" role="switch"><span class="switchtrack" aria-hidden="true"></span></span></label>
        </div>
        <div class="settingsbottom"><button class="actionpill" id="settingsreset">Reset settings</button><p id="settingsnote" role="status">Saved for this website.</p></div>
      </section>

      <footer class="foot"><div class="state"><span class="miniicon">${icon('thread')}</span><span class="statecaption" id="notice">Local · browser-visible resources</span></div><span class="footbrand">Follow the thread.</span></footer>
    </section>
    <section class="preview" id="viewer" hidden role="region" aria-label="Nous Peek preview">
      <div class="grab" id="previewgrab" role="separator" tabindex="0" aria-label="Resize preview" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" title="Drag or use arrow keys to resize"></div>
      <header class="peekbar"><button type="button" class="iconbutton peekmark" id="previewinfo" aria-label="Preview details" title="Preview details" aria-expanded="false" aria-controls="previewdetails">${icon('eye')}</button><div class="previewaddress"><span id="previewaddress"></span></div><button type="button" class="iconbutton" id="previewcopy" aria-label="Copy preview value" title="Copy">${icon('copy')}</button><button type="button" class="iconbutton" id="previewopen" aria-label="Open preview in a new tab" title="Open">${icon('external')}</button><button type="button" class="iconbutton" id="inspectpage" aria-label="Inspect this page" title="Inspect this page" hidden>${icon('search')}</button><button type="button" class="iconbutton" id="previewclose" aria-label="Close preview" title="Close preview">${icon('close')}</button></header>
      <section id="previewdetails" class="peekdetails" aria-label="Preview details" hidden><div class="peektitle"><strong>Peek</strong><small id="previewkind">Follow the thread.</small></div><div id="previewfulladdress" class="peekfulladdress"></div><div id="previewprovenance" class="resourceprovenance" hidden></div></section><div class="previewcanvas" id="previewcanvas"></div><footer class="previewfoot">${icon('thread')}<span id="previewfoot">Drag the handle to find your balance.</span></footer>
    </section>
    <section id="notes-panel" class="notespanel" role="dialog" aria-label="Nous Notes" hidden>
      <header class="notesheading"><span class="notesmark">${mark}</span><strong>Nous Notes</strong><small id="notes-status" role="status" aria-live="polite"></small><button id="notes-close" class="iconbutton" aria-label="Close notes">${icon('close')}</button></header>
      <div class="notesvolumes"><select id="notes-volume" aria-label="Volume"></select><input id="notes-name" aria-label="Volume name" maxlength="80" hidden><button id="notes-rename" class="iconbutton" aria-expanded="false" aria-controls="notes-name" title="Rename volume" aria-label="Rename volume">${icon('edit')}</button><button id="notes-add-volume" class="iconbutton" title="New volume" aria-label="New volume">${icon('plus')}</button></div>
      <textarea id="notes-text" aria-label="Note text" maxlength="32768" placeholder="Follow the thread…" spellcheck="true"></textarea>
      <footer class="notespages"><button id="notes-previous" class="iconbutton" aria-label="Previous note page">${icon('back')}</button><select id="notes-page" aria-label="Note page"></select><small id="notes-count"></small><button id="notes-next" class="iconbutton" aria-label="Next note page">${icon('arrow')}</button><button id="notes-add-page" class="iconbutton" title="New page" aria-label="New note page">${icon('plus')}</button></footer>
    </section>
    <div class="dragshield" id="dragshield" hidden></div>
    <div class="toast" id="toast" hidden role="status" aria-live="polite"></div>
    <div class="copydialog" id="copydialog" hidden role="dialog" aria-modal="true" aria-label="Copy text"><div class="copycard"><header><h2>Take it with you.</h2><button class="iconbutton" id="copydialogclose" aria-label="Close copy dialog">${icon('close')}</button></header><p>Touch and hold the selected text, then choose Copy.</p><textarea id="copytext" readonly aria-label="Text to copy"></textarea><button class="actionpill" id="selecttext">Select all</button></div></div>
  </div>`;
  document.documentElement.appendChild(host);
  const $ = selector => root.querySelector(selector);
  const controller = new AbortController();
  const on = (node, event, fn, options={}) => node.addEventListener(event,fn,{...options,signal:controller.signal});
  const sheet=$('.sheet'), viewer=$('#viewer'), canvas=$('#previewcanvas'), viewport=window.visualViewport;
  const categories=['All','Links','Images','Video','Audio','Scripts','Styles','Frames','Metadata','Network'];
  const categoryIcons={All:'grid',Links:'link',Images:'image',Video:'video',Audio:'audio',Scripts:'code',Styles:'style',Frames:'frame',Metadata:'info',Network:'network'};
  const colors={Links:['#436b9a','#436b9a13'],Images:['#347c5a','#347c5a13'],Video:['#80648e','#80648e13'],Audio:['#947240','#94724013'],Scripts:['#4e709b','#4e709b13'],Styles:['#836e91','#836e9113'],Frames:['#487f89','#487f8913'],Metadata:['#637d6a','#637d6a13'],Network:['#557b59','#557b5913']};
  let focusEditor=null,pixelTheme=null,commandsController=null;
  let records=[], filtered=[], category='All', limit=80, skipped=0, mini=false, full=false, closed=false,frameDragging=false,frameRenderPending=false;
  let currentScan=null, inspectedFrame=null, peekFrame=null, pendingScan=null, pendingScanTimer=null;
  const inspectionHistory=[];
  let previewActive=false, previewEntry=null, previewToken=0, returnFocus=null, toastTimer=0,peekControlsCollapsed=false,peekControlsScroll=null;
  let sourceSnapshot='', sourceReturnScroll=0, sourceSuspension=null, readableRequest=null;
  const timers=new Set();
  const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!closed)fn();},ms);timers.add(id);return id;};
  const downloads=new Set();
  const vh=()=>Math.max(240,viewport?viewport.height:window.innerHeight);
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const DEFAULTS=Object.freeze({interfaceMode:'standard',theme:'light',accent:'mint',textSize:12,density:'compact',inspectorHeight:60,previewHeight:34,wrapUrls:false,rememberSizes:true,focusEditor:nousFocusEditorDefault(window),visibility:Object.freeze({scan:true,copy:true,save:true,previewcopy:true,inspectpage:true,sourcestab:true,elementstab:true,minimize:true,maximize:true,Links:true,Images:true,Video:true,Audio:true,Scripts:true,Styles:true,Frames:true,Metadata:true,Network:true})});
  const PREF_KEY='__nous_preferences_v1';
  function sanitizePreferences(input){
    const p=input&&typeof input==='object'?input:{}, out={...DEFAULTS,visibility:{...DEFAULTS.visibility}};
    for(const [key,allowed] of Object.entries({interfaceMode:['standard','developer'],theme:['light','dark','system','dracula','pixel'],accent:['mint','blue','violet','amber'],density:['compact','comfortable']})){
      if(allowed.includes(p[key]))out[key]=p[key];
    }
    for(const [key,min,max] of [['textSize',11,16],['inspectorHeight',25,100],['previewHeight',18,65]]){
      const n=p[key];if(typeof n==='number'&&Number.isFinite(n))out[key]=Math.max(min,Math.min(max,key==='textSize'?Math.round(n):Math.round(n*100)/100));
    }
    for(const key of ['wrapUrls','rememberSizes','focusEditor'])if(typeof p[key]==='boolean')out[key]=p[key];
    const visibility=p.visibility&&typeof p.visibility==='object'&&!Array.isArray(p.visibility)?p.visibility:{};
    for(const key of Object.keys(DEFAULTS.visibility))if(Object.prototype.hasOwnProperty.call(visibility,key)&&typeof visibility[key]==='boolean')out.visibility[key]=visibility[key];
    return out;
  }
  let storageAvailable=true, savedPreferences=null;
  try{savedPreferences=JSON.parse(window.localStorage.getItem(PREF_KEY));}catch{storageAvailable=false;}
  let preferences=sanitizePreferences(savedPreferences), settingsOpen=false, sourcesOpen=false;
  const colorQuery=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
  function savePreferences(){
    try{window.localStorage.setItem(PREF_KEY,JSON.stringify(preferences));storageAvailable=true;}catch{storageAvailable=false;}
    $('#settingsnote').textContent=storageAvailable?'Saved for this website.':'Settings apply on this page; saving is unavailable here.';
  }
  function applyPreferences(){
    const dock=$('.dock');
    dock.dataset.theme=preferences.theme==='system'?(colorQuery&&colorQuery.matches?'dark':'light'):preferences.theme;
    pixelTheme?.refresh();
    dock.dataset.accent=preferences.accent;dock.dataset.density=preferences.density;
    dock.style.setProperty('--resource-size',preferences.textSize+'px');
    dock.classList.toggle('wrapurls',preferences.wrapUrls);
    applyInterfaceMode();applyVisibility();focusEditor?.refresh();workbenchController?.updateFocusViewport?.();
  }
  function applyVisibility(){
    const visible=preferences.visibility;
    if(!visible.sourcestab&&sourcesOpen)setSourcesView(false);if(!visible.elementstab&&elementsOpen)setElementsView(false);
    if(!visible.minimize&&mini)toggleMini();
    for(const id of ['scan','copy','save','previewcopy','sourcestab','elementstab','minimize','maximize'])$('#'+id).hidden=!visible[id];
    $('#inspectpage').hidden=!visible.inspectpage||!peekFrame;
    $('.tools').hidden=settingsOpen||sourcesOpen||contentOpen||workbenchOpen||elementsOpen||!(visible.scan||visible.copy||visible.save);
    for(const [name,tab] of tabs)tab.button.hidden=name!=='All'&&!visible[name];
    if(category!=='All'&&!visible[category]){category='All';render();}
  }
  function changeVisibility(key,value){
    if(!Object.prototype.hasOwnProperty.call(DEFAULTS.visibility,key)||typeof value!=='boolean')return;
    preferences=sanitizePreferences({...preferences,visibility:{...preferences.visibility,[key]:value}});
    applyVisibility();syncSettings();savePreferences();
  }
  function syncSettings(){
    for(const key of ['theme','accent','textSize','density','inspectorHeight','previewHeight']){
      $('#setting-'+key).value=String(preferences[key]);
    }
    for(const key of ['wrapUrls','rememberSizes','focusEditor'])$('#setting-'+key).checked=preferences[key];
    for(const key of Object.keys(DEFAULTS.visibility))$('#setting-visible-'+key).checked=preferences.visibility[key];
    $('#textSize-value').textContent=preferences.textSize+' px';
    $('#inspectorHeight-value').textContent=preferences.inspectorHeight+'%';
    $('#previewHeight-value').textContent=preferences.previewHeight+'%';
    $('#settingsnote').textContent=storageAvailable?'Saved for this website.':'Settings apply on this page; saving is unavailable here.';
  }
  function setSettingsView(open,redraw=true){
    if(open&&elementsOpen)setElementsView(false);
    if(open&&workbenchOpen)setWorkbenchView(false,false);
    if(open&&contentOpen)setContentView(false,false);
    if(open&&sourcesOpen)setSourcesView(false,false);
    settingsOpen=open;
    if(open&&previewActive)closePreview();
    $('#settingspanel').hidden=!open;$('#items').hidden=open;
    $('.tools').hidden=open||!(preferences.visibility.scan||preferences.visibility.copy||preferences.visibility.save);$('.searchline').hidden=open;$('.listhead').hidden=open;
    $('#settingstab').classList.toggle('active',open);$('#settingstab').setAttribute('aria-pressed',String(open));
    if(open)syncSettings();
    if(redraw)render();
    layout();
  }
  function showSources(source=null){
    insightsController?.clearAudit();
    $('#sourcespanel .listhead span').textContent=source?(source.kind==='capture'?'Preserved capture · ':'Media source · ')+source.url:'Current page · live HTML';
    $('#sourcecopy').setAttribute('aria-label',source?(source.kind==='capture'?'Copy preserved capture':'Copy media source'):'Copy page HTML');
    $('#sourcecopy').title=source?(source.kind==='capture'?'Copy preserved capture':'Copy media source'):'Copy page HTML';
    $('#sourcespanel').setAttribute('aria-label',source?(source.kind==='capture'?'Preserved capture source':'Media source'):'Current page HTML');
    $('#sourcecode').setAttribute('aria-label',source?(source.kind==='capture'?'Preserved DOM data':'Read-only media source'):'Read-only page HTML');
    if(source){sourceSnapshot=source.text;$('#sourcecode').textContent=sourceSnapshot;return;}
    const serializer=new XMLSerializer();
    const serialize=node=>{
      if(node===host)return '';
      if(node.nodeType!==1||!node.contains(host))return node.outerHTML??serializer.serializeToString(node);
      const opening=node.outerHTML.match(/^<(?:[^">]|"[^"]*")*>/)[0];
      return opening+Array.from(node.childNodes,serialize).join('')+'</'+node.localName+'>';
    };
    sourceSnapshot=(document.doctype?serializer.serializeToString(document.doctype)+'\n':'')+serialize(document.documentElement);
    const code=$('#sourcecode');
    code.textContent='';
    /* Bound token creation; the rest remains complete plain text. */
    const highlighted=sourceSnapshot.slice(0,200000);
    let position=0;
    for(const match of highlighted.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>/g)){
      code.append(document.createTextNode(sourceSnapshot.slice(position,match.index)));
      const tag=document.createElement('span');tag.className='sourcetag';
      const name=match[0].match(/^<\/?[^\s>]+/)[0];
      tag.textContent=name;
      const attributes=document.createElement('span');attributes.className='sourceattr';attributes.textContent=match[0].slice(name.length);
      tag.append(attributes);code.append(tag);position=match.index+match[0].length;
    }
    code.append(document.createTextNode(sourceSnapshot.slice(position)));
  }
  function setSourcesView(open,redraw=true,source=null,preserve=false){
    if(open&&!interfaceVisible('sources'))return;
    if(open&&elementsOpen)setElementsView(false);
    if(open&&workbenchOpen)setWorkbenchView(false,false);
    if(open&&contentOpen)setContentView(false,false);
    if(open&&!preferences.visibility.sourcestab)return;
    if(open){
      if(settingsOpen)setSettingsView(false,false);
      sourceReturnScroll=$('#items').scrollTop;
      if(previewActive)closePreview();
    }
    if(!open)insightsController?.clearAudit();
    sourcesOpen=open;
    $('#sourcespanel').hidden=!open;$('#items').hidden=open;
    $('.tools').hidden=open||!(preferences.visibility.scan||preferences.visibility.copy||preferences.visibility.save);$('.searchline').hidden=open;$('.listhead').hidden=open;
    $('#sourcestab').classList.toggle('active',open);$('#sourcestab').setAttribute('aria-pressed',String(open));
    if(open){if(source||sourceSuspension!==currentScan)showSources(source);sourceSuspension=null;}
    else if(preserve)sourceSuspension=currentScan;
    else{insightsController?.clearAudit();sourceSuspension=null;sourceSnapshot='';$('#sourcecode').textContent='';}
    updateLiveWorkspaceNotice();
    if(redraw){render();if(!open)$('#items').scrollTop=sourceReturnScroll;}
    layout();
  }
  function changePreference(key,value){
    preferences=sanitizePreferences({...preferences,[key]:value});
    if(key==='inspectorHeight'){
      const h=vh()*preferences.inspectorHeight/100;
      if(previewActive){previewReturnHeight=h;mainHeight=Math.max(h,vh()*.90);}else mainHeight=h;
      full=false;rememberedHeight=h;layout();
    }
    if(key==='previewHeight'){previewHeight=vh()*preferences.previewHeight/100;layout();}
    applyPreferences();syncSettings();
  }
  function rememberPanelSize(kind){
    if(closed)return;
    if(kind==='main'){
      const selected=previewActive?parseFloat(sheet.style.height):mainHeight;if(!full)rememberedHeight=selected;previewReturnHeight=selected;if(contentOpen){contentReturnHeight=selected;contentReturnFull=full;}if(workbenchController?.view){workbenchController.view.mainHeight=selected;workbenchController.view.full=full;}elementsController?.rememberFrameSize(selected,full);
      if(!preferences.rememberSizes)return;
      preferences=sanitizePreferences({...preferences,inspectorHeight:100*(previewActive?previewReturnHeight:mainHeight)/vh()});
    }else{if(!preferences.rememberSizes)return;preferences=sanitizePreferences({...preferences,previewHeight:100*previewHeight/vh()});}
    savePreferences();if(settingsOpen)syncSettings();
  }

  let mainHeight=Math.round(vh()*preferences.inspectorHeight/100), previewHeight=Math.round(vh()*preferences.previewHeight/100), rememberedHeight=mainHeight, previewReturnHeight=mainHeight;
  const tabs=new Map();
  const note=message=>{
    if(closed)return;
    $('#notice').textContent=message;
    $('#toast').textContent=message;$('#toast').hidden=false;
    clearTimeout(toastTimer);timers.delete(toastTimer);
    toastTimer=later(()=>{$('#toast').hidden=true;},2200);
  };
  function closeNous(){
    if(closed)return;focusEditor?.destroy();commandsController?.destroy();pixelTheme?.destroy();workbenchLibrary?.destroy();platformContext?.destroy();insightsController?.destroy();notesController?.destroy();inspectionLock?.destroy();elementsController?.destroy();workbenchController?.destroy();contentController?.destroy();closeContentExport();endReveal(false);closed=true;controller.abort();
    timers.forEach(id=>clearTimeout(id));downloads.forEach(url=>URL.revokeObjectURL(url));
    releaseMedia();host.remove();
    if(previousFocus&&previousFocus.isConnected&&typeof previousFocus.focus==='function')previousFocus.focus({preventScroll:true});
  }
  on(host,'nous:close',closeNous);
  function releaseMedia(){
    ++previewToken;
    cancelMediaResolution();
    cancelReadablePreview();
    cancelInspection();
    peekFrame=null;
    $('#inspectpage').hidden=true;
    canvas.querySelectorAll('audio,video').forEach(media=>{try{media.pause();media.removeAttribute('src');media.load();}catch{}});
    for(const child of Array.from(canvas.children)){
      if(child===inspectedFrame)child.hidden=true;else child.remove();
    }
  }
  function layout(){
    if(focusEditor?.active()){focusEditor.layout();return;}
    const H=vh(), top=viewport?viewport.offsetTop:0, left=viewport?viewport.offsetLeft:0;
    host.style.setProperty('top',top+'px','important');host.style.setProperty('left',left+'px','important');
    host.style.setProperty('right','auto','important');host.style.setProperty('bottom','auto','important');
    host.style.setProperty('height',H+'px','important');host.style.setProperty('width',(viewport?viewport.width:window.innerWidth)+'px','important');
    const boundedHeight=clamp(mainHeight,Math.min(preferences.interfaceMode==='developer'?180:280,H-12),H-12);
    let upper=boundedHeight;
    if(previewActive&&!mini){
      const available=H-12;
      const minimumUpper=Math.min(260,H*.40);
      const minimumPeek=Math.min(150,H*.35);
      const visiblePeek=clamp(previewHeight,minimumPeek,Math.max(minimumPeek,available-minimumUpper));
      const total=clamp(mainHeight,visiblePeek+minimumUpper,available);
      upper=Math.max(140,total-visiblePeek);
      if(upper+visiblePeek>available)upper=available-visiblePeek;
      viewer.hidden=false;viewer.style.height=visiblePeek+'px';sheet.style.bottom=visiblePeek+'px';
    }else{viewer.hidden=true;sheet.style.bottom='0px';}
    sheet.style.height=mini?'50px':upper+'px';
    sheet.classList.toggle('split',previewActive&&!mini);sheet.classList.toggle('micro',upper<300&&!mini);
    $('#grab').setAttribute('aria-valuenow',String(Math.round((mini?50:upper)/H*100)));
    $('#previewgrab').setAttribute('aria-valuenow',String(Math.round((parseFloat(viewer.style.height)||previewHeight)/H*100)));
    $('#maximize').innerHTML=icon(full?'restore':'expand');
    $('#maximize').setAttribute('aria-label',full?'Restore inspector size':'Expand inspector');
    $('#maximize').setAttribute('aria-pressed',String(full));$('#minimize').setAttribute('aria-pressed',String(mini));syncPeekControls();
    notesController?.position();
  }
  function manualCopy(text){
    $('#copytext').value=text;$('#copydialog').hidden=false;
    $('#copytext').focus();$('#copytext').select();$('#copytext').setSelectionRange(0,text.length);
  }
  function copyText(text){
    const fallback=()=>{
      const field=document.createElement('textarea');field.value=text;
      field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;';
      root.append(field);field.focus();field.select();field.setSelectionRange(0,text.length);
      let ok=false;try{ok=document.execCommand('copy');}catch{}field.remove();
      if(ok)note('Copied. Take it with you.');else manualCopy(text);
    };
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(()=>note('Copied. Take it with you.')).catch(()=>{if(!closed)fallback();});
    else fallback();
  }
  /* NOUS_INTERFACE_UI_START */
/* Local typography; fonts are loaded only while Pixel is selected. */
function createNousPixelTheme(win,dock){
  const doc=win.document,life=new win.AbortController();let face=null,loaded=null,dead=false;
  function refresh(){
    dock.dataset.pageHidden=String(doc.hidden);
    if(dead||dock.dataset.theme!=='pixel'){if(face)doc.fonts?.delete(face);return;}
    if(!win.FontFace||!doc.fonts)return;
    if(!face){const source=win.getComputedStyle(dock).getPropertyValue('--pixel-font-source').trim();if(source.length>20000||!/^url\([\"']?data:font\/woff2;base64,[A-Za-z0-9+/=]+[\"']?\)$/.test(source))return;
      try{face=new win.FontFace('NousPixel',source,{weight:'600',display:'swap'});loaded=face.load();loaded.catch(()=>{});}catch{face=null;loaded=null;return;}
    }
    loaded.then(()=>{if(!dead&&dock.isConnected&&dock.dataset.theme==='pixel')doc.fonts.add(face);}).catch(()=>{});
  }
  doc.addEventListener('visibilitychange',refresh,{signal:life.signal});
  return {refresh,destroy(){dead=true;life.abort();if(face)doc.fonts?.delete(face);face=null;loaded=null;}};
}

/* Fixed local actions only. No commands are read from inspected pages or imports. */
function createNousCommands(options){
  const win=options.window,doc=win.document,root=options.root,dock=options.dock,life=new win.AbortController();
  const layer=doc.createElement('section'),card=doc.createElement('section'),art=doc.createElement('div'),header=doc.createElement('header'),input=doc.createElement('input'),close=doc.createElement('button'),list=doc.createElement('div'),footer=doc.createElement('footer');
  let items=[],selected=-1,returnFocus=null,returnRange=null,dead=false;
  layer.className='commandlayer';layer.hidden=true;layer.tabIndex=-1;layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Nous quick actions');
  card.className='commandsheet';art.className='commandart';art.setAttribute('aria-hidden','true');
  input.type='search';input.maxLength=128;input.autocomplete='off';input.spellcheck=false;input.placeholder='Find an action…';input.setAttribute('aria-label','Find a Nous action');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','nous-command-list');
  close.type='button';close.className='iconbutton';close.textContent='×';close.setAttribute('aria-label','Close quick actions');
  list.id='nous-command-list';list.className='commandlist';list.setAttribute('role','listbox');list.setAttribute('aria-label','Quick actions');
  footer.className='commandfoot';footer.textContent='↑ ↓ Move · Enter Select · Esc Close';header.append(input,close);card.append(art,header,list,footer);layer.append(card);dock.append(layer);
  const on=(node,type,fn,extra={})=>node.addEventListener(type,fn,{...extra,signal:life.signal});
  const active=()=>!layer.hidden;
  const usable=()=>items.map((item,index)=>({item,index})).filter(({item})=>!item.disabled);
  function choose(index){selected=index;for(const node of list.querySelectorAll('[role=option]'))node.setAttribute('aria-selected',String(Number(node.dataset.index)===selected));const row=list.querySelector('[data-index="'+selected+'"]');if(row){input.setAttribute('aria-activedescendant',row.id);if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;}else input.removeAttribute('aria-activedescendant');}
  function syncFocus(){const expanded=active()&&!options.focusEditor()?.active()&&!!items.length;input.setAttribute('aria-expanded',String(expanded));if(!expanded)input.removeAttribute('aria-activedescendant');else if(selected>=0)input.setAttribute('aria-activedescendant','nous-command-'+selected);if(active()&&!options.focusEditor()?.active()&&!layer.contains(root.activeElement))layer.focus({preventScroll:true});}
  function render(){
    const query=input.value.toLowerCase().trim(),previous=items[selected]?.id;
    items=options.actions().filter(item=>!item.available||item.available()).filter(item=>!query||[item.label,item.group,item.keywords||''].join(' ').toLowerCase().includes(query)).slice(0,40);list.replaceChildren();let group='';
    for(const [index,item]of items.entries()){
      if(item.group!==group){group=item.group;const heading=doc.createElement('div');heading.className='commandgroup';heading.textContent=group;heading.setAttribute('role','presentation');list.append(heading);}
      const row=doc.createElement('button'),label=doc.createElement('span'),arrow=doc.createElement('span');row.type='button';row.className='commandrow';row.id='nous-command-'+index;row.dataset.index=String(index);row.setAttribute('role','option');row.tabIndex=-1;row.disabled=!!item.disabled;row.setAttribute('aria-disabled',String(row.disabled));label.textContent=item.label;arrow.textContent='›';arrow.setAttribute('aria-hidden','true');row.append(label,arrow);row.onclick=()=>run(index);row.onfocus=()=>choose(index);row.onpointermove=()=>{if(!row.disabled)choose(index);};list.append(row);
    }
    if(!items.length){const empty=doc.createElement('p');empty.className='commandempty';empty.textContent='No matching actions.';list.append(empty);}
    const prior=items.findIndex(item=>item.id===previous&&!item.disabled);choose(prior>=0?prior:usable()[0]?.index??-1);syncFocus();
  }
  function finish(restore=true){
    if(!active())return;if(options.focusEditor()?.field()===input)options.focusEditor().finish(true);
    input.blur();layer.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
    if(restore&&returnFocus?.isConnected&&(!options.touch()||!returnFocus.matches('input,textarea,[contenteditable]')))returnFocus.focus({preventScroll:true});if(restore&&returnFocus?.isConnected&&returnRange?.start!=null)try{returnFocus.setSelectionRange(returnRange.start,returnRange.end,returnRange.direction||'none');}catch{}returnFocus=null;returnRange=null;
  }
  function run(index){const chosen=items[index];if(dead||!active()||!chosen)return;const item=options.actions().find(action=>action.id===chosen.id);if(!item||item.disabled||item.available&&!item.available()){render();return;}finish(true);item.run();}
  function open(){
    if(dead||!options.visible()||options.focusEditor()?.active())return;
    returnFocus=root.activeElement;try{returnRange={start:returnFocus?.selectionStart,end:returnFocus?.selectionEnd,direction:returnFocus?.selectionDirection};}catch{returnRange=null;}input.value='';items=[];selected=-1;layer.hidden=false;render();list.scrollTop=0;
    if(options.touch())layer.focus({preventScroll:true});else input.focus({preventScroll:true});
  }
  on(layer,'wheel',event=>{if(!(event.composedPath?.()||[]).includes(list)&&event.target!==input)event.preventDefault();},{passive:false});
  on(close,'click',()=>finish());on(input,'input',render);on(layer,'click',event=>{if(event.target===layer)finish();});
  on(root,'keydown',event=>{
    if(event.isComposing||options.focusEditor()?.active())return;
    const path=event.composedPath?.()||[],node=path[0],owned=path.includes(dock);
    if((event.metaKey||event.ctrlKey)&&!event.altKey&&!event.shiftKey&&event.key.toLowerCase()==='k'&&!event.repeat&&owned){event.preventDefault();event.stopImmediatePropagation();active()?finish():open();return;}
    if(!active()||!path.includes(layer))return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();finish();}
    else if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const choices=usable(),at=choices.findIndex(({index})=>index===selected);if(choices.length){choose(choices[(at+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length].index);if(node!==input)list.querySelector('[data-index="'+selected+'"]').focus({preventScroll:true});}}
    else if(event.key==='Enter'&&(node===input||node===layer||node?.closest?.('.commandrow'))){event.preventDefault();event.stopImmediatePropagation();run(selected);}
    else if(event.key==='Tab'){const controls=[input,close,...Array.from(list.querySelectorAll('button:not(:disabled)'))],index=controls.indexOf(root.activeElement),next=index<0?(event.shiftKey?controls.length-1:0):(index+(event.shiftKey?-1:1)+controls.length)%controls.length;event.preventDefault();controls[next].focus({preventScroll:true});}
  },{capture:true});
  return {open,close:finish,active,syncFocus,destroy(){if(dead)return;finish(false);dead=true;life.abort();layer.remove();items=[];}};
}

/* One native control, kept in its original DOM location and event path. */
function nousFocusEditorDefault(win){
  const nav=win.navigator||{},mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
  return mobile||!!win.matchMedia?.('(pointer: coarse)').matches;
}
function createNousFocusEditor(options){
  const win=options.window,doc=win.document,root=options.root,dock=options.dock,life=new win.AbortController();
  let session=null,frame=0,blurTimer=0,dismissTimer=0,rotationTimer=0,rotationUntil=0,remote=null,destroyed=false,sequence=0,completionPointer=null,completionClick=null;
  const viewport=win.visualViewport,orientation=()=>win.screen?.orientation?.type?.startsWith('landscape')||typeof win.orientation==='number'&&Math.abs(win.orientation)===90?'landscape':'portrait',idle=new Map();
  const chrome=doc.createElement('section'),heading=doc.createElement('header'),label=doc.createElement('strong');
  chrome.className='nous-focus-editor';chrome.hidden=true;chrome.setAttribute('role','dialog');chrome.setAttribute('aria-modal','true');
  label.id='nous-focus-label';chrome.setAttribute('aria-labelledby',label.id);
  const cancel=doc.createElement('button'),done=doc.createElement('button');
  for(const [button,text]of [[cancel,'Cancel'],[done,'Done']]){button.type='button';button.textContent=text;button.className='actionpill';}
  cancel.setAttribute('aria-label','Cancel editing');done.setAttribute('aria-label','Done editing');heading.append(label,cancel,done);chrome.append(heading);dock.append(chrome);
  const on=(node,type,fn,extra={})=>node?.addEventListener(type,fn,{...extra,signal:life.signal});
  const activeElement=()=>{let node=root.activeElement||doc.activeElement;while(node?.shadowRoot?.activeElement)node=node.shadowRoot.activeElement;return node;};
  const value=node=>'value'in node?node.value:node.textContent;
  const selection=node=>{try{return {start:node.selectionStart,end:node.selectionEnd,direction:node.selectionDirection};}catch{return {};}};
  const select=(node,range)=>{try{if(range.start!==null&&range.start!==undefined)node.setSelectionRange(range.start,range.end,range.direction||'none');}catch{}};
  const restoreAttr=(node,name,old)=>old===null?node.removeAttribute(name):node.setAttribute(name,old);
  function metrics(){
    const v=viewport,w=Math.max(1,v?.width||win.innerWidth),h=Math.max(1,v?.height||win.innerHeight),scale=v?.scale||1;
    const key=orientation(),saved=idle.get(key),baseline=saved&&Math.abs(saved.scale-scale)<.01?saved.height:Math.max(h,win.innerHeight/scale,doc.documentElement.clientHeight/scale);
    return {width:w,height:h,top:v?.offsetTop||0,left:v?.offsetLeft||0,scale,baseline,orientation:key};
  }
  function eligible(node){
    if(!node?.matches||!dock.contains(node)||chrome.contains(node)||node.disabled||node.readOnly||node.closest('[inert]'))return false;
    if(node.matches('textarea'))return true;
    if(node.matches('input'))return ['text','search','url','tel','email','password','number'].includes(node.type);
    return node.matches('[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]');
  }
  function target(event){return (event.composedPath?.()||[event.target]).find(eligible);}
  function describe(node){
    const aria=node.getAttribute('aria-label'),ids=node.getAttribute('aria-labelledby')?.split(/\s+/),byId=ids?.map(id=>root.getElementById?.(id)?.textContent||'').join(' ').trim();
    const labels=Array.from(node.labels||[]).map(item=>Array.from(item.childNodes).filter(child=>child!==node).map(child=>child.textContent||'').join(' ')).join(' ').trim();
    return (aria||byId||labels||node.getAttribute('placeholder')||node.getAttribute('title')||node.name||'Edit text').replace(/\s+/g,' ').trim().slice(0,160);
  }
  function saveStyle(node,property,next){const old=node.style.getPropertyValue(property),priority=node.style.getPropertyPriority(property);node.style.setProperty(property,next,'important');return()=>{if(node.style.getPropertyValue(property)!==next||node.style.getPropertyPriority(property)!=='important')return;old?node.style.setProperty(property,old,priority):node.style.removeProperty(property);};}
  function lockPage(){
    const x=win.scrollX,y=win.scrollY,undo=[],nodes=[doc.documentElement,doc.body].filter(Boolean),empty=nodes.filter(node=>!node.hasAttribute('style'));
    for(const node of nodes)for(const [key,next]of [['overflow','hidden'],['overscroll-behavior','none']])undo.push(saveStyle(node,key,next));
    return {x,y,restore(){for(const fn of undo.reverse())fn();for(const node of empty)if(!node.style.length)node.removeAttribute('style');if(win.scrollX!==x||win.scrollY!==y)win.scrollTo(x,y);}};
  }
  function schedule(){if(!frame&&!destroyed)frame=win.requestAnimationFrame(paint);}
  function settleRotation(){rotationUntil=Date.now()+700;idle.delete(orientation());if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}if(session){session.keyboardSeen=false;session.keyboardMin=undefined;}if(rotationTimer)win.clearTimeout(rotationTimer);rotationTimer=win.setTimeout(()=>{rotationTimer=0;schedule();},720);schedule();}
  function observeKeyboard(m){
    if(!session||session.external||Math.abs(m.scale-session.scale)>.05||Date.now()<rotationUntil)return;
    const gap=Math.max(64,m.baseline*.18),reduced=m.height<m.baseline-gap;
    if(reduced){session.keyboardSeen=true;session.keyboardMin=Math.min(session.keyboardMin??Infinity,m.height);if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}}
    else if(session.keyboardSeen&&m.height-session.keyboardMin>=gap&&!dismissTimer){
      const current=session;dismissTimer=win.setTimeout(()=>{dismissTimer=0;if(session===current&&session.keyboardSeen&&!session.composing&&Date.now()>=rotationUntil)finish(true);},100);
    }
  }
  function paint(){
    frame=0;const m=metrics();if(!session){if(Date.now()>=rotationUntil){const previous=idle.get(m.orientation);idle.set(m.orientation,{height:previous&&Math.abs(previous.scale-m.scale)<.01?Math.max(previous.height,m.height):m.height,scale:m.scale});}return;}
    if(!session.node.isConnected){session.composing=false;finish(true);return;}
    options.geometry?.(m,session.external);
    if(options.host){const host=options.host;for(const [key,next]of Object.entries({top:m.top,left:m.left,width:m.width,height:m.height}))host.style.setProperty(key,next+'px','important');}
    chrome.classList.toggle('nous-focus-tight',m.height<160);
    dock.classList.toggle('nous-focus-tight',m.height<160);
    const header=session.external?0:heading.getBoundingClientRect().height,style=dock.style,padding=win.getComputedStyle(chrome),gap=m.height<160?4:12;
    const fieldTop=(parseFloat(padding.paddingTop)||0)+header+gap,room=Math.max(1,m.height-fieldTop-(parseFloat(padding.paddingBottom)||0));
    for(const [key,next]of Object.entries({left:m.left,top:m.top,width:m.width,height:m.height,header,fieldTop,room}))style.setProperty('--nous-focus-'+key,next+'px');
    if(!session.external&&(!options.externalViewport||remote))observeKeyboard(remote||m);
  }
  function activate(node,external=false){
    if(destroyed||session?.node===node||!external&&(!options.enabled()||!eligible(node)))return;
    if(session)finish(true,{keepFocus:true});
    const m=metrics(),computed=win.getComputedStyle(node),font=computed.fontFamily,size=Math.max(16,parseFloat(computed.fontSize)||16),paths=[];for(let parent=node.parentElement;parent&&parent!==dock;parent=parent.parentElement){paths.push([parent,parent.getAttribute('data-nous-focus-path')]);parent.setAttribute('data-nous-focus-path','');}
    const scroll=Array.from(dock.querySelectorAll('*')).filter(el=>el.scrollTop||el.scrollLeft).map(el=>[el,el.scrollTop,el.scrollLeft]);
    const fieldAttr=node.getAttribute('data-nous-focus-field'),frameAttr=node.getAttribute('data-nous-focus-frame'),id=node.getAttribute('id');
    session={node,external,original:value(node),range:selection(node),paths,scroll,fieldAttr,frameAttr,id,lock:lockPage(),scale:m.scale,keyboardSeen:false,composing:false};
    dock.classList.add('nous-focus-active');node.setAttribute(external?'data-nous-focus-frame':'data-nous-focus-field','');
    if(!external){
      if(!node.id)node.id='nous-focus-control-'+(++sequence);chrome.setAttribute('aria-owns',node.id);label.textContent=describe(node);chrome.hidden=false;
      const technical=/mono/i.test(font)||/regex|flags|capture group|selector|xpath|json|html|css|javascript|attribute|pattern|source material|pasted|url/i.test(label.textContent);
      dock.style.setProperty('--nous-focus-font',technical?'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace':font);
      dock.style.setProperty('--nous-focus-size',size+'px');
      dock.classList.toggle('nous-focus-multiline',node.matches('textarea,[contenteditable]'));
    }
    observer.observe(dock,{childList:true,subtree:true});options.change?.(true,external);paint();
  }
  function finish(commit=true,{keepFocus=false}={}){
    const current=session;if(!current)return;const node=current.node;
    if(current.composing&&!keepFocus){current.completion=commit;node.blur();return;}
    if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}
    const finalRange=commit?selection(node):current.range;
    if(!commit&&!current.external&&node.isConnected&&value(node)!==current.original){
      if('value'in node)node.value=current.original;else node.textContent=current.original;
      node.dispatchEvent(new win.Event('input',{bubbles:true,composed:true}));
    }
    if(!keepFocus&&!current.external&&activeElement()===node)node.blur();
    session=null;observer.disconnect();remote=null;chrome.hidden=true;chrome.removeAttribute('aria-owns');dock.classList.remove('nous-focus-active','nous-focus-multiline','nous-focus-tight');
    restoreAttr(node,'data-nous-focus-field',current.fieldAttr);restoreAttr(node,'data-nous-focus-frame',current.frameAttr);restoreAttr(node,'id',current.id);
    for(const [parent,old]of current.paths)restoreAttr(parent,'data-nous-focus-path',old);
    for(const [el,top,left]of current.scroll)if(el.isConnected){el.scrollTop=top;el.scrollLeft=left;}
    if(!current.external&&node.isConnected)select(node,finalRange);current.lock.restore();options.change?.(false,current.external);schedule();
  }
  function prevent(event){if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();}
  function buttonFor(event){return (event.composedPath?.()||[event.target]).find(node=>node===cancel||node===done);}
  on(root,'pointerdown',event=>{const node=target(event);if(node&&!session&&options.enabled()&&event.button===0){activate(node);node.focus({preventScroll:true});if(session?.node===node)select(node,session.range);if(event.cancelable)event.preventDefault();}},{capture:true});
  if(!win.PointerEvent)on(root,'touchstart',event=>{const node=target(event);if(node&&!session&&options.enabled()){activate(node);node.focus({preventScroll:true});if(session?.node===node)select(node,session.range);}},{capture:true,passive:true});
  on(root,'focusin',event=>{const node=target(event);if(node&&options.enabled())activate(node);},{capture:true});
  on(root,'focusout',()=>{if(blurTimer)win.clearTimeout(blurTimer);const current=session;blurTimer=win.setTimeout(()=>{blurTimer=0;if(session===current&&current&&!current.external&&!chrome.contains(activeElement())&&activeElement()!==current.node)finish(true);},0);},{capture:true});
  on(root,'compositionstart',()=>{if(session)session.composing=true;},{capture:true});
  on(root,'compositionend',()=>{if(!session)return;session.composing=false;if(session.completion!==undefined)finish(session.completion);else schedule();},{capture:true});
  on(root,'keydown',event=>{completionClick=null;if(!session||session.external)return;if(event.isComposing||session.composing){if(event.key==='Enter'||event.key==='Escape')event.stopImmediatePropagation();return;}if(event.key==='Escape'){prevent(event);finish(false);}else if(event.key==='Enter'&&(event.composedPath?.()||[event.target]).includes(session.node)&&!session.node.matches('textarea,[contenteditable]')){prevent(event);finish(true);}},{capture:true});
  /* Capture completion controls before Notes' outside-click handler or page scrolling. */
  on(win,'pointerdown',event=>{if(event.isPrimary!==false)completionClick=null;const button=session&&buttonFor(event);if(button){if(event.isPrimary!==false&&event.button===0)completionPointer={id:event.pointerId,button,session};prevent(event);}},{capture:true});
  /* WebKit can omit the compatibility click after a prevented touch press. */
  on(win,'pointerup',event=>{const pending=completionPointer;if(!pending||pending.id!==event.pointerId||event.button!==0)return;completionPointer=null;completionClick={...pending,x:event.clientX,y:event.clientY,until:Date.now()+500};prevent(event);if(session!==pending.session)return;const r=pending.button.getBoundingClientRect();if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)finish(pending.button===done);},{capture:true});
  on(win,'pointercancel',event=>{if(completionPointer?.id===event.pointerId)completionPointer=null;},{capture:true});
  on(win,'touchstart',event=>{if(session&&buttonFor(event))prevent(event);},{capture:true,passive:false});
  if(!win.PointerEvent){on(win,'mousedown',event=>{if(session&&buttonFor(event))prevent(event);},{capture:true});on(win,'touchend',event=>{const button=session&&buttonFor(event);if(button){prevent(event);finish(button===done);}},{capture:true,passive:false});}
  on(win,'click',event=>{const previous=completionClick;completionClick=null;if(previous&&Date.now()<=previous.until){const owned=(event.composedPath?.()||[]).includes(previous.button)&&(!session||session===previous.session||event.detail>0),near=Math.abs(event.clientX-previous.x)<12&&Math.abs(event.clientY-previous.y)<12;if(owned||near){prevent(event);return;}}if(!session)return;const button=buttonFor(event);if(button){prevent(event);finish(button===done);}},{capture:true});
  on(win,'touchmove',event=>{if(!session)return;const path=event.composedPath?.()||[];if(!path.includes(session.node))event.preventDefault();},{capture:true,passive:false});
  on(win,'wheel',event=>{if(session&&!(event.composedPath?.()||[]).includes(session.node))event.preventDefault();},{capture:true,passive:false});
  on(win,'scroll',()=>{if(!session)return;if(win.scrollX!==session.lock.x||win.scrollY!==session.lock.y)win.scrollTo(session.lock.x,session.lock.y);schedule();},{passive:true});
  on(viewport,'scroll',()=>{if(session)schedule();},{passive:true});on(viewport,'resize',schedule,{passive:true});on(win,'resize',schedule,{passive:true});
  on(win,'orientationchange',()=>{remote=null;settleRotation();},{passive:true});
  on(win,'pagehide',()=>{if(session){session.composing=false;finish(true);}});
  const observer=new win.MutationObserver(()=>{if(session&&!session.node.isConnected){session.composing=false;finish(true);}});
  idle.set(orientation(),{height:metrics().height,scale:metrics().scale});
  return {active:()=>!!session,field:()=>session?.node||null,external:()=>!!session?.external,geometry:metrics,openFrame:node=>activate(node,true),finish,layout:schedule,remoteViewport(value){remote=value||null;if(session&&remote){if(remote.orientation!==session.remoteOrientation){if(session.remoteOrientation)settleRotation();else if(options.externalViewport)session.scale=remote.scale;session.remoteOrientation=remote.orientation;session.keyboardSeen=false;if(dismissTimer){win.clearTimeout(dismissTimer);dismissTimer=0;}}observeKeyboard(remote);}},refresh(){if(session&&!options.enabled())finish(true);},destroy(){if(destroyed)return;if(session){session.composing=false;finish(true);}destroyed=true;completionPointer=null;completionClick=null;life.abort();observer.disconnect();if(frame)win.cancelAnimationFrame(frame);if(blurTimer)win.clearTimeout(blurTimer);if(dismissTimer)win.clearTimeout(dismissTimer);if(rotationTimer)win.clearTimeout(rotationTimer);chrome.remove();}};
}

/* Plain text, per-origin and outside captures. No HTML interpretation or network. */
function createNousNotebook(win){
  const key='__nous_notes_v1',limits=Object.freeze({volumes:20,pages:100,pageCharacters:32768,totalCharacters:524288,name:80}),fresh=()=>({schema:'nous-notes',version:1,volume:'v1',volumes:[{id:'v1',name:'Volume 1',page:0,pages:['']}]});let data=fresh(),saved=null,dirty=false,blocked='',warning='';
  function validate(value){
    if(!value||value.schema!=='nous-notes'||value.version!==1||!Array.isArray(value.volumes)||!value.volumes.length||value.volumes.length>limits.volumes)throw Error('Unsupported or malformed notebook');
    let chars=0;const ids=new Set(),volumes=value.volumes.map(volume=>{if(!volume||typeof volume.id!=='string'||!/^[\w-]{1,100}$/.test(volume.id)||ids.has(volume.id)||typeof volume.name!=='string'||!volume.name.trim()||volume.name.length>limits.name||!Array.isArray(volume.pages)||!volume.pages.length||volume.pages.length>limits.pages)throw Error('Invalid volume');ids.add(volume.id);const pages=volume.pages.map(text=>{if(typeof text!=='string'||text.length>limits.pageCharacters)throw Error('Invalid note page');chars+=text.length;return text;});if(!Number.isInteger(volume.page)||volume.page<0||volume.page>=pages.length)throw Error('Invalid page number');return {id:volume.id,name:volume.name,page:volume.page,pages};});
    if(chars>limits.totalCharacters||!ids.has(value.volume))throw Error('Notebook exceeds its limits or has an invalid selection');return {schema:'nous-notes',version:1,volume:value.volume,volumes};
  }
  try{saved=win.localStorage.getItem(key);if(saved!==null){if(saved.length>1200000)throw Error('Notebook exceeds the storage bound');data=validate(JSON.parse(saved));}}catch(error){blocked='Saved notes could not be read; this notebook is temporary. '+error.message;}
  const current=()=>data.volumes.find(v=>v.id===data.volume),changed=()=>{dirty=true;warning='';};
  function state(){const volume=current();return {volumes:data.volumes.map(({id,name})=>({id,name})),volume:volume.id,name:volume.name,page:volume.page,pages:volume.pages.length,text:volume.pages[volume.page],dirty,error:blocked||warning,limits};}
  function text(value){value=String(value);const volume=current(),previous=volume.pages[volume.page];if(value===previous)return state();if(value.length>limits.pageCharacters||data.volumes.reduce((sum,v)=>sum+v.pages.reduce((n,p)=>n+p.length,0),0)-previous.length+value.length>limits.totalCharacters)throw Error('Notebook limit reached; the previous saved text is retained.');volume.pages[volume.page]=value;changed();return state();}
  function rename(value){value=String(value).trim();if(!value||value.length>limits.name)throw Error('Use a volume name of 1–80 characters.');if(current().name!==value){current().name=value;changed();}return state();}
  function select(volume,page){const item=data.volumes.find(v=>v.id===volume);if(page===undefined)page=item?.page;if(!item||!Number.isInteger(page)||page<0||page>=item.pages.length)throw Error('That note page is unavailable.');if(data.volume!==volume||item.page!==page){data.volume=volume;item.page=page;changed();}return state();}
  function addVolume(){if(data.volumes.length>=limits.volumes)throw Error('Notebook limit: 20 volumes.');const id='v-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);data.volumes.push({id,name:'Volume '+(data.volumes.length+1),page:0,pages:['']});data.volume=id;changed();return state();}
  function addPage(){const volume=current();if(volume.pages.length>=limits.pages)throw Error('Volume limit: 100 pages.');volume.pages.push('');volume.page=volume.pages.length-1;changed();return state();}
  function flush(){if(!dirty)return state();if(blocked)return state();try{const latest=win.localStorage.getItem(key);if(latest!==saved){warning='Notes changed in another tab. This draft stays here; automatic saving paused to preserve both copies.';return state();}const next=JSON.stringify(data);if(next.length>1200000){warning='Encoded notebook exceeds the storage bound. Shorten or copy notes before leaving.';return state();}win.localStorage.setItem(key,next);saved=next;dirty=false;warning='';}catch{warning='Saving unavailable on this website. Keep this editor open or copy your notes before leaving.';}return state();}
  return {key,limits,state,text,rename,select,addVolume,addPage,flush};
}
  let notesController=null;
  function notes(){if(!notesController)notesController=createNotesController();return notesController;}
  function createNotesController(){
    const book=createNousNotebook(window),q=name=>$('#notes-'+name),panel=q('panel'),button=$('#notes-toggle');let timer=0,returnFocus=null,composing=false,renameDirty=false,unretained=false;
    const status=error=>{const state=book.state();q('status').textContent=error||state.error||(state.dirty?'Saving…':'Saved on this website');q('status').dataset.status=error||state.error?'warning':'info';};
    function flush(){if(timer){clearTimeout(timer);timers.delete(timer);timer=0;}if(composing){status();return;}if(renameDirty&&q('name').value.trim())try{book.rename(q('name').value);renameDirty=false;renderVolume();}catch(error){status(error.message);}if(!unretained)try{book.text(q('text').value);}catch(error){unretained=true;status(error.message);}const state=book.flush();status(unretained?'Note exceeds the notebook limit; this draft is unsaved. Shorten or copy it before leaving.':state.error);}
    function schedule(){if(timer){clearTimeout(timer);timers.delete(timer);}timer=later(()=>{timer=0;flush();},350);}
    function render(){const state=book.state();q('volume').replaceChildren();for(const v of state.volumes){const option=document.createElement('option');option.value=v.id;option.textContent=v.name;q('volume').append(option);}q('volume').value=state.volume;q('name').value=state.name;q('page').replaceChildren();for(let i=0;i<state.pages;i++){const option=document.createElement('option');option.value=String(i);option.textContent='Page '+(i+1);q('page').append(option);}q('page').value=String(state.page);q('previous').disabled=state.page===0;q('next').disabled=state.page===state.pages-1;q('text').value=state.text;q('count').textContent=state.pages+' page'+(state.pages===1?'':'s');unretained=false;status();}
    function position(){if(panel.hidden)return;const r=button.getBoundingClientRect(),h=host.getBoundingClientRect(),width=Math.min(360,h.width-16),below=h.bottom-r.bottom-8,above=r.top-h.top-8,height=Math.min(390,h.height-16);panel.style.width=width+'px';panel.style.left=clamp(r.right-h.left-width,8,h.width-width-8)+'px';panel.style.height=height+'px';panel.style.top=clamp(below>=height||below>=above?r.bottom-h.top+4:r.top-h.top-height-4,8,Math.max(8,h.height-height-8))+'px';}
    function commitName(){if(q('name').hidden)return true;try{book.rename(q('name').value);renameDirty=false;q('name').hidden=true;q('volume').hidden=false;q('rename').setAttribute('aria-expanded','false');renderVolume();flush();return true;}catch(error){status(error.message);return false;}}
    function renderVolume(){const state=book.state();for(const item of q('volume').options)if(item.value===state.volume)item.textContent=state.name;}
    function close(focus=false){if(panel.hidden)return;composing=false;commitName();flush();panel.hidden=true;button.setAttribute('aria-expanded','false');const active=root.activeElement;if(active&&panel.contains(active))active.blur();if(focus&&(returnFocus?.isConnected||button.isConnected))(returnFocus?.isConnected?returnFocus:button).focus({preventScroll:true});}
    function run(action){if(unretained){q('volume').value=book.state().volume;q('page').value=String(book.state().page);status('Shorten or copy the unsaved draft before changing pages.');return false;}if(!commitName())return false;flush();try{action();render();book.flush();status();return true;}catch(error){status(error.message);return false;}}
    on(q('text'),'input',()=>{try{book.text(q('text').value);unretained=false;status();schedule();}catch(error){unretained=true;status(error.message);}});on(q('text'),'compositionstart',()=>{composing=true;});on(q('text'),'compositionend',()=>{composing=false;schedule();});on(q('text'),'blur',()=>{if(!composing)flush();});
    on(q('volume'),'change',()=>{const id=q('volume').value;run(()=>{book.select(id);});});
    on(q('page'),'change',()=>{const page=Number(q('page').value);run(()=>book.select(book.state().volume,page));});for(const [name,delta]of [['previous',-1],['next',1]])on(q(name),'click',()=>run(()=>{const state=book.state();book.select(state.volume,state.page+delta);}));
    on(q('add-page'),'click',()=>run(()=>book.addPage()));on(q('add-volume'),'click',()=>{if(run(()=>book.addVolume()))q('rename').click();});on(q('rename'),'click',()=>{q('name').value=book.state().name;q('name').hidden=false;q('volume').hidden=true;q('rename').setAttribute('aria-expanded','true');renameDirty=false;q('name').focus({preventScroll:true});q('name').select();});on(q('name'),'input',()=>{renameDirty=true;schedule();});on(q('name'),'compositionstart',()=>{composing=true;});on(q('name'),'compositionend',()=>{composing=false;schedule();});on(q('name'),'blur',commitName);on(q('name'),'keydown',event=>{if(event.isComposing){if(event.key==='Escape')event.stopPropagation();return;}if(event.key==='Enter'){event.preventDefault();commitName();q('text').focus({preventScroll:true});}else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();q('name').hidden=true;q('volume').hidden=false;q('rename').setAttribute('aria-expanded','false');renameDirty=false;}});
    on(panel,'keydown',event=>{if(event.key==='Escape'&&event.isComposing)event.stopPropagation();});on(q('close'),'click',()=>close(true));on(document,'pointerdown',event=>{if(!panel.hidden&&!event.composedPath().includes(panel)&&!event.composedPath().includes(button))close();},{capture:true});
    on(window,'pagehide',()=>{composing=false;commitName();flush();});on(document,'visibilitychange',()=>{if(document.hidden){composing=false;commitName();flush();}});
    render();return {toggle(){if(!interfaceVisible('notes'))return;if(!panel.hidden){close(true);return;}returnFocus=root.activeElement;panel.hidden=false;button.setAttribute('aria-expanded','true');position();},close,position,destroy(){close();if(timer){clearTimeout(timer);timers.delete(timer);}book.flush();}};
  }

/* Interaction shield, not a security boundary or a pause of the host's scripts. */
function createNousInspectionLock(options){
  const win=options.window,shield=options.shield,host=options.host;let life=null,locked=false;
  const owns=event=>{const path=event.composedPath();return path.includes(host)&&!path.includes(shield);};
  function canScroll(event){
    const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],PageUp:[0,-1],PageDown:[0,1],Home:[0,-1],End:[0,1],' ':[0,event.shiftKey?-1:1]},[dx,dy]=event.type==='wheel'?(event.shiftKey?[event.deltaY,event.deltaX]:[event.deltaX,event.deltaY]):keys[event.key]||[0,0];
    for(const node of event.composedPath().slice(0,40)){if(node===host)break;if(node?.nodeType!==1)continue;let css;try{css=win.getComputedStyle(node);}catch{return false;}if(dy&&/auto|scroll/.test(css.overflowY)&&(dy<0?node.scrollTop>0:node.scrollTop+node.clientHeight<node.scrollHeight-1))return true;if(dx&&/auto|scroll/.test(css.overflowX)&&(dx<0?node.scrollLeft>0:node.scrollLeft+node.clientWidth<node.scrollWidth-1))return true;}return false;
  }
  function block(event){
    if(!locked)return;if(owns(event)){const target=event.composedPath()[0],tag=target?.localName,editing=tag==='textarea'||tag==='select'||tag==='input'&&!['checkbox','radio','button','submit'].includes(target.type),spaceControl=event.key===' '&&(target?.closest?.('button,[role="button"]')||tag==='input');if((event.type==='wheel'&&!event.ctrlKey&&!canScroll(event))||(event.type==='keydown'&&!editing&&!spaceControl&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' '].includes(event.key)&&!canScroll(event))){if(event.cancelable)event.preventDefault();}return;}
    if(event.type==='keydown'&&event.key==='Escape')set(false);if(options.isPicking?.()&&((win.PointerEvent&&event.type==='pointerdown')||(!win.PointerEvent&&event.type==='touchstart'))){const touch=event.touches?.[0]||event;options.pick?.(targetAtPoint(touch.clientX,touch.clientY));}if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();if(locked&&['focusin','keydown','beforeinput'].includes(event.type))options.focus?.();
  }
  function targetAtPoint(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y))return null;let doc=win.document,node=doc.elementsFromPoint(x,y).find(n=>n!==host);for(let depth=0;node&&depth<8;depth++){
      const shadow=node.shadowRoot;let deeper;try{deeper=shadow?.elementFromPoint?.(x,y);}catch{}if(deeper&&deeper!==node){node=deeper;continue;}
      if(!/^(iframe|frame)$/.test(node.localName))break;let inner;try{inner=node.contentDocument;}catch{}if(!inner?.documentElement)break;const r=node.getBoundingClientRect(),scaleX=node.offsetWidth?r.width/node.offsetWidth:1,scaleY=node.offsetHeight?r.height/node.offsetHeight:1;x=(x-r.left)/scaleX-node.clientLeft;y=(y-r.top)/scaleY-node.clientTop;node=inner.elementsFromPoint(x,y)[0]||node;doc=inner;
    }return node;
  }
  function set(value){value=!!value;if(value===locked)return;locked=value;shield.hidden=!locked;life?.abort();life=null;if(locked){life=new win.AbortController();for(const type of ['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove','click','dblclick','contextmenu','wheel','keydown','keyup','beforeinput','dragstart','selectstart','focusin'])win.addEventListener(type,block,{capture:true,passive:false,signal:life.signal});}options.onChange?.(locked);}
  return {set,active:()=>locked,destroy(){set(false);life?.abort();life=null;}};
}
  let inspectionLock=null;
  function setInspectionLock(active){
    if(active&&!interfaceVisible('inspectionLock'))return;
    if(!inspectionLock)inspectionLock=createNousInspectionLock({window,host,shield:$('#inspection-shield'),focus:()=>(peekControlsCollapsed?$('#peek-controls'):$('#inspection-lock')).focus({preventScroll:true}),isPicking:()=>elementsController?.isPicking(),pick:node=>elementsController?.pickLocked(node),onChange:locked=>{const button=$('#inspection-lock');button.setAttribute('aria-pressed',String(locked));button.setAttribute('aria-label',locked?'Unlock page interaction':'Lock page interaction');button.title=locked?'Inspection lock on · tap to unlock':'Inspection lock · block page interaction';button.innerHTML=icon(locked?'lock':'unlock');$('.dock').classList.toggle('page-locked',locked);}});
    inspectionLock.set(active);if(active)$('#inspection-lock').focus({preventScroll:true});
  }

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

  let insightsController=null;
  function initializeInsights(){
    const core=createNousInsights();let auditRequest=null,auditResult=null,auditLimit=40,learning=false,comparisonIds=null;
    const make=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
    const action=(label,fn)=>{const n=make('button','actionpill',label);n.type='button';n.onclick=fn;return n;};
    const status=(node,text)=>{node.textContent=text;};
    const learnButton=make('button','iconbutton','?');learnButton.id='learn-toggle';learnButton.type='button';learnButton.setAttribute('aria-label','Learn');learnButton.title='Learn · explain selected markup and resources';learnButton.setAttribute('aria-pressed','false');learnButton.setAttribute('aria-controls','learn-panel');$('.windowtools').prepend(learnButton);
    const learnPanel=make('section','insightlearn');learnPanel.id='learn-panel';learnPanel.hidden=true;learnPanel.setAttribute('aria-label','Contextual learning');const learnTools=make('div','contenttools'),term=make('input');term.id='learn-term';term.placeholder='Tag, attribute or concept';term.setAttribute('aria-label','Learn about');const lesson=make('div','insightlesson');lesson.id='learn-explanation';lesson.setAttribute('aria-live','polite');
    function teach(input){const value=core.explain(input);term.value=String(input||'').slice(0,100);lesson.replaceChildren(make('strong','',value.title),make('p','contentnote',value.meaning),make('p','contentnote',value.context),make('small','',value.certainty));}
    learnTools.append(term,action('Explain',()=>teach(term.value)),action('Close',()=>setLearning(false)));learnPanel.append(learnTools,lesson);sheet.insertBefore(learnPanel,$('#page-controls'));
    function setLearning(value){learning=!!value;learnPanel.hidden=!learning;learnButton.setAttribute('aria-pressed',String(learning));if(learning)teach(sourcesOpen?'script':contentOpen?'captures':category==='Video'?'video':'confidence');}
    on(learnButton,'click',()=>setLearning(!learning));on(term,'keydown',event=>{if(event.key==='Enter'){event.preventDefault();teach(term.value);}});
    on(root,'click',event=>{if(!learning||learnPanel.contains(event.target)||event.target.closest?.('#learn-toggle'))return;const target=event.target.closest?.('[data-learn],.sourcetag,.elementsrow,.contentrecord,.resource');if(!target)return;let input=target.dataset.learn||target.textContent;if(target.matches('.resource'))input=(target.querySelector('.eyebrow')?.textContent||input).split(' · ')[0].trim();if(target.matches('.contentrecord'))input=contentRendered.find(row=>row.id===target.dataset.recordId)?.kind||input;teach(input);});
    const auditButton=action('Audit source',runAudit);auditButton.id='source-audit';$('#sourcespanel .listhead').insertBefore(auditButton,$('#sourcecopy'));
    const auditPanel=make('details','insightaudit');auditPanel.id='source-audit-panel';auditPanel.hidden=true;const auditSummary=make('summary','','Source audit'),auditStatus=make('p','contentnote');auditStatus.id='source-audit-status';auditStatus.setAttribute('role','status');const auditTools=make('div','contenttools'),auditCategory=make('select');auditCategory.id='source-audit-category';auditCategory.setAttribute('aria-label','Audit category');for(const label of ['All findings','Page data','Resources','Identifiers','Potentially sensitive values','Unrecognized data']){const option=make('option','',label);option.value=label;auditCategory.append(option);}const auditQuery=make('input');auditQuery.id='source-audit-query';auditQuery.placeholder='Search findings';auditQuery.setAttribute('aria-label','Search audit findings');auditTools.append(auditCategory,auditQuery,action('Close',clearAudit));const auditRows=make('div');auditRows.id='source-audit-results';auditPanel.append(auditSummary,auditStatus,auditTools,auditRows);$('#sourcespanel').insertBefore(auditPanel,$('#sourcecode'));
    function clearAudit(){auditRequest?.abort();auditRequest=null;auditResult=null;auditRows.replaceChildren();auditStatus.textContent='';auditPanel.hidden=true;auditButton.disabled=false;auditQuery.value='';auditCategory.value='All findings';}
    async function runAudit(){
      auditRequest?.abort();const request=new AbortController();auditRequest=request;const snapshot=sourceSnapshot,scope=$('#sourcespanel .listhead span').textContent;auditButton.disabled=true;auditPanel.hidden=false;auditPanel.open=true;status(auditStatus,'Auditing the displayed source locally…');
      try{const result=await core.audit(snapshot,{signal:request.signal});if(closed||request.signal.aborted||auditRequest!==request||sourceSnapshot!==snapshot)return;auditResult={...result,source:scope};auditLimit=40;renderAudit();}catch(error){if(!closed&&!request.signal.aborted)status(auditStatus,error.message);}finally{if(auditRequest===request){auditRequest=null;auditButton.disabled=false;}}
    }
    function locate(row){const code=$('#sourcecode'),walker=document.createTreeWalker(code,NodeFilter.SHOW_TEXT);let node,start=null,end=null,offset=0;while(node=walker.nextNode()){if(!start&&offset+node.length>row.start)start={node,offset:row.start-offset};if(offset+node.length>=row.end){end={node,offset:row.end-offset};break;}offset+=node.length;}if(start&&end){const range=document.createRange();range.setStart(start.node,start.offset);range.setEnd(end.node,end.offset);const selection=root.getSelection?.()||window.getSelection();selection?.removeAllRanges();selection?.addRange(range);}code.focus({preventScroll:true});code.scrollTop=Math.max(0,(row.line-2)*parseFloat(getComputedStyle(code).lineHeight));}
    function renderAudit(){
      if(!auditResult)return;const result=auditResult,query=auditQuery.value.toLowerCase(),rows=result.rows.filter(row=>(auditCategory.value==='All findings'||row.category===auditCategory.value)&&(!query||[row.title,row.value,row.reason].join(' ').toLowerCase().includes(query)));auditRows.replaceChildren();
      auditSummary.textContent='Source audit · '+result.rows.length+' findings';for(const option of auditCategory.options)option.textContent=option.value+' ('+(option.value==='All findings'?result.rows.length:result.counts[option.value]||0)+')';status(auditStatus,result.source+' · '+result.characters+'/'+result.totalCharacters+' source characters audited. '+(result.limited?'Incomplete: audit bound reached. ':'')+'Exact values; local only. Pattern matches, not verified credentials.');
      for(const row of rows.slice(0,auditLimit)){const record=make('details','insightfinding');record.dataset.learn=row.category==='Potentially sensitive values'?'token':row.title.includes('JSON-LD')?'jsonld':row.title==='Metadata declaration'?'meta':row.category==='Resources'?'src':row.title;record.append(make('summary','',row.category+' · '+row.title+' · line '+row.line+':'+row.column));record.ontoggle=()=>{if(!record.open||record.dataset.loaded)return;record.dataset.loaded='true';const value=make('pre','contentvalue',row.value);value.classList.add('audit-exact-value');record.append(value,make('p','contentnote',row.reason+(row.sample?' This finding is a sample; full text remains in Sources.':'')),make('pre','contentvalue',row.context));const tools=make('div','contenttools');tools.append(action('Copy value',()=>copyText(row.value)),action('Locate in source',()=>locate(row)));record.append(tools);};auditRows.append(record);}
      if(!rows.length)auditRows.append(make('p','contentnote','No findings in this selection. This is not proof that the source contains no sensitive data.'));
      if(rows.length>auditLimit)auditRows.append(action('Show more findings',()=>{auditLimit+=40;renderAudit();}));
    }
    on(auditCategory,'change',()=>{auditLimit=40;renderAudit();});on(auditQuery,'input',()=>{auditLimit=40;renderAudit();});
    const comparePanel=make('details','insightcompare');comparePanel.id='capture-compare';comparePanel.append(make('summary','','Compare captures'));const compareTools=make('div','contenttools'),earlier=make('select'),laterCapture=make('select');earlier.id='compare-before';laterCapture.id='compare-after';earlier.setAttribute('aria-label','Earlier capture');laterCapture.setAttribute('aria-label','Later capture');const compareStatus=make('p','contentnote');compareStatus.id='compare-status';compareStatus.setAttribute('role','status');const compareRows=make('div');compareRows.id='compare-results';compareTools.append(earlier,laterCapture,action('Compare',runCompare));comparePanel.append(compareTools,compareStatus,compareRows);$('#contentpanel').insertBefore(comparePanel,$('#content-records'));
    function choices(existing){const captures=[...(existing||contentCore().history().captures)].sort((a,b)=>Date.parse(a.capturedAt)-Date.parse(b.capturedAt));if(comparisonIds&&!comparisonIds.every(id=>captures.some(c=>c.id===id))){compareRows.replaceChildren();comparisonIds=null;status(compareStatus,'A compared capture was cleared or evicted. Choose two saved captures.');}const previous=[earlier.value,laterCapture.value];for(const [index,select]of [earlier,laterCapture].entries()){select.replaceChildren();for(const c of captures){const option=make('option','',c.capturedAt+' · '+c.sourcePageUrl);option.value=c.id;select.append(option);}select.value=captures.some(c=>c.id===previous[index])?previous[index]:captures[index===0?Math.max(0,captures.length-2):captures.length-1]?.id||'';}if(captures.length<2)status(compareStatus,'Save or import two captures of the same page first. Original observations are compared; the live page is not read.');}
    function runCompare(){try{const captures=contentCore().history().captures,result=core.compare(captures.find(c=>c.id===earlier.value),captures.find(c=>c.id===laterCapture.value));comparisonIds=[result.before.id,result.after.id];compareRows.replaceChildren();status(compareStatus,result.before.capturedAt+' → '+result.after.capturedAt+' · '+JSON.stringify(result.counts)+(result.incomplete?' · Incomplete or uncertain capture coverage.':'')+(result.limited?' · Comparison display bounded.':'')+' '+result.message);compareRows.append(action('Copy comparison',()=>copyText(JSON.stringify(contentCore().sanitize(result),null,2))));for(const change of result.changes){const item=make('details','insightfinding'),row=change.after||change.before;item.dataset.learn='captures';item.append(make('summary','',change.type+' · '+row.kind+' · '+String(row.value||'').slice(0,100)));item.ontoggle=()=>{if(!item.open||item.dataset.loaded)return;item.dataset.loaded='true';for(const [label,value]of [['Before',change.before],['After',change.after]])item.append(make('strong','',label),make('pre','contentvalue',value?(value.structured?JSON.stringify(value.structured,null,2):String(value.value||'')):'Not observed in this capture'));item.append(make('p','contentnote',change.matchedBy+' · '+change.fields.join(', ')+' · '+(row.sourceElement||'Location unavailable')));const raw=make('details'),title=make('summary','','Record details');raw.append(title,make('pre','contentvalue',JSON.stringify({before:change.before,after:change.after},null,2)));item.append(raw);};compareRows.append(item);}}catch(error){status(compareStatus,'Comparison not updated: '+error.message+' Previous results, if any, are retained.');}}
    on(comparePanel,'toggle',()=>{if(comparePanel.open)choices();});
    insightsController={clearAudit,refreshComparisons(captures){if(comparisonIds&&!comparisonIds.every(id=>captures.some(c=>c.id===id))){compareRows.replaceChildren();comparisonIds=null;status(compareStatus,'A compared capture was cleared or evicted.');}if(comparePanel.open)choices(captures);},destroy(){clearAudit();compareRows.replaceChildren();learnPanel.replaceChildren();}};
  }

  function interfaceVisible(feature){return interfaceFeatures.visible(feature,preferences.interfaceMode);}
  function applyInterfaceMode(){
    $('.dock').dataset.interface=preferences.interfaceMode;
    $('#developer-mode').checked=preferences.interfaceMode==='developer';
    $('#mode-description').textContent=preferences.interfaceMode==='developer'?'Developer mode: all existing tools are available.':'Standard mode: discovery, content and predefined extraction. Turn on Developer mode for all tools.';
    workbenchController?.setMode(preferences.interfaceMode);
  }
  function changeInterfaceMode(mode){
    const next=interfaceFeatures.normalize(mode);if(next===preferences.interfaceMode)return;
    notesController?.close();if(inspectionLock?.active())setInspectionLock(false);
    preferences=sanitizePreferences({...preferences,interfaceMode:next});
    /* Suspend advanced views through their existing cleanup paths. Records,
       captures, rules and the workbench draft/result objects are never reset. */
    if(!interfaceVisible('elements')&&elementsOpen)setElementsView(false);
    if(!interfaceVisible('sources')&&sourcesOpen)setSourcesView(false,true,null,true);
    if(!interfaceVisible('technical')&&['Scripts','Frames','Metadata','Network'].includes(category)){category='All';render();}
    applyInterfaceMode();layout();savePreferences();
    note((next==='developer'?'Developer mode on. All tools available.':'Standard mode. Advanced controls hidden; data retained.')+(storageAvailable?'':' Preference could not be saved on this website.'));
  }
  function syncPeekControls(){
    const active=previewActive&&!mini,button=$('#peek-controls');button.hidden=!active;sheet.classList.toggle('peek-controls-collapsed',active&&peekControlsCollapsed);button.setAttribute('aria-expanded',String(!peekControlsCollapsed));const label=peekControlsCollapsed?'Restore inspector controls':'Collapse inspector controls';button.setAttribute('aria-label',label);button.title=label;
  }
  function setPeekControlsCollapsed(collapsed){
    const next=!!collapsed&&previewActive;if(next===peekControlsCollapsed)return null;
    const list=$('#items'),top=list.scrollTop;
    const restore=!next&&peekControlsScroll&&Math.abs(top-peekControlsScroll.settled)<1?peekControlsScroll.before:top;
    if(next){notesController?.close();peekControlsScroll={before:top,settled:top};}
    peekControlsCollapsed=next;syncPeekControls();layout();list.scrollTop=restore;if(next)peekControlsScroll.settled=list.scrollTop;else peekControlsScroll=null;return restore;
  }
  function setPreviewDetails(open){$('#previewdetails').hidden=!open;$('#previewinfo').setAttribute('aria-expanded',String(open));}
  function initializePressFeedback(){
    let target=null,timer=0;on(root,'click',event=>{
      const button=event.target.closest?.('button');if(closed||!button||button.disabled||!button.matches('.iconbutton,.actionpill,.tool,.copyitem,.more,.elements-menu>button')||button.hasAttribute('aria-pressed')||button.hasAttribute('aria-expanded'))return;
      target?.classList.remove('press-feedback');if(timer){clearTimeout(timer);timers.delete(timer);}target=button;target.classList.add('press-feedback');timer=later(()=>{target?.classList.remove('press-feedback');target=null;timer=0;},150);
    },{capture:true});
  }
  function quickActions(){
    const action=(id,label,group,run,available=()=>true)=>({id,label,group,run,available});
    const button=(id,label,available=()=>true)=>action(id,label,'Navigate',()=>{const node=$('#'+id);node.focus({preventScroll:true});node.click();},available);
    return [
      ...categories.filter(name=>(name==='All'||preferences.visibility[name])&&(!['Scripts','Frames','Metadata','Network'].includes(name)||interfaceVisible('technical'))).map(name=>action('resources-'+name,name==='All'?'All resources':name+' resources','Resources',()=>{const node=tabs.get(name).button;node.focus({preventScroll:true});node.click();})),
      button('contenttab','Content captures'),button('workbenchtab','Extract data'),
      button('elementstab','Elements inspector',()=>interfaceVisible('elements')&&preferences.visibility.elementstab),button('sourcestab','Page sources',()=>interfaceVisible('sources')&&preferences.visibility.sourcestab),button('settingstab','Settings'),
      button('notes-toggle','Nous Notes',()=>interfaceVisible('notes')),
      {...action('rescan','Rescan current page','Actions',()=>$('#scan').click(),()=>preferences.visibility.scan),disabled:$('#scan').disabled},
      action('copy-list','Copy current results','Actions',()=>$('#copy').click(),()=>preferences.visibility.copy&&!workbenchOpen&&!elementsOpen&&!sourcesOpen),
      action('export-json','Export current results as JSON','Actions',()=>$('#save').click(),()=>preferences.visibility.save&&!workbenchOpen&&!elementsOpen&&!sourcesOpen),
      ...[['light','Light'],['dark','Dark'],['dracula','Dracula'],['pixel','Pixel'],['system','Device']].map(([theme,label])=>action('theme-'+theme,label+' theme','Appearance',()=>{changePreference('theme',theme);syncSettings();savePreferences();}))
    ];
  }
  function initializeInterface(){
    focusEditor=createNousFocusEditor({window,root,dock:$('.dock'),host,enabled:()=>preferences.focusEditor,
      change(active){commandsController?.syncFocus();elementsController?.pauseForFrame(active);if(contentOpen&&!contentCapturing)contentController?.setActive(!active&&!mini&&!document.hidden);if(!active){workbenchController?.resumeFocus?.();if(frameRenderPending){frameRenderPending=false;render();}layout();}},
      geometry(_geometry,external){if(external)workbenchController?.updateFocusViewport?.();}});
    pixelTheme=createNousPixelTheme(window,$('.dock'));pixelTheme.refresh();
    commandsController=createNousCommands({window,root,dock:$('.dock'),actions:quickActions,focusEditor:()=>focusEditor,touch:()=>preferences.focusEditor&&nousFocusEditorDefault(window),visible:()=>!mini&&!closed});
    on($('#commands-open'),'click',()=>commandsController.open());
    initializeInsights();initializePressFeedback();on($('#previewinfo'),'click',()=>setPreviewDetails($('#previewdetails').hidden));on($('#peek-controls'),'click',()=>{setPeekControlsCollapsed(!peekControlsCollapsed);$('#peek-controls').focus({preventScroll:true});});
    on($('#notes-toggle'),'click',()=>notes().toggle());on($('#inspection-lock'),'click',()=>setInspectionLock(!inspectionLock?.active()));
    on($('#developer-mode'),'change',event=>changeInterfaceMode(event.target.checked?'developer':'standard'));
  }
  /* NOUS_INTERFACE_UI_END */
  /* NOUS_ELEMENTS_MODULE_START */
/* Eruda Elements adaptation.
The MIT License (MIT)

Copyright (c) 2016-present liriliri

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

function nousLiveRegistry(win,create=false){
  const key=Symbol.for('nous.live-workspace.provenance.v1');let value;try{value=Object.getOwnPropertyDescriptor(win,key)?.value;if(value){WeakMap.prototype.has.call(value,win);return value;}}catch{}
  if(!create)return null;const map=new WeakMap();try{Object.defineProperty(win,key,{value:map,configurable:true});return map;}catch{return map;}
}
function readNousLiveProvenance(win,doc){try{const map=nousLiveRegistry(win),value=map&&WeakMap.prototype.get.call(map,doc);if(!value||value.schema!=='nous-live-workspace'||value.version!==1||value.scope!=='locally-modified-live-dom'||!/^workspace-[\w-]{1,110}$/.test(value.workspaceId)||!Number.isSafeInteger(value.revision)||value.revision<0||!Number.isSafeInteger(value.changes)||value.changes<1||value.changes>1000000)return null;return {schema:value.schema,version:1,workspaceId:value.workspaceId,revision:value.revision,scope:value.scope,changes:value.changes,priorEdits:!!value.priorEdits,historyAvailable:!!value.historyAvailable,notice:'Captured after local Nous edits; this is not an unmodified original page.'};}catch{return null;}}
/* Local live-DOM transactions. No captured record is an editing target. */
function createNousLiveWorkspace(options){
  const {core,host}=options,win=options.window,limits=Object.freeze({changes:100,nodes:5000,subtree:500,characters:32768,bytes:1048576,events:500});
  const registry=nousLiveRegistry(win,true),prior=new WeakMap(),scopes=new Set();
  const workspaceId='workspace-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),createdAt=new Date().toISOString(),ids=new WeakMap(),commands=new Map(),changes=[],events=[];
  let serial=0,sequence=0,past=[],future=[],retainedNodes=0,retainedBytes=0,omittedEvents=0,revision=0,destroyed=false;
  const blockedTags=/^(?:html|head|body|base|script|style|link|meta|iframe|frame|frameset|object|embed|applet|noscript|template|input|textarea|select|option|form)$/i;
  const sensitive=/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature|^nonce$/i;
  const id=node=>{if(!ids.has(node))ids.set(node,'live-node-'+(++serial));return ids.get(node);};
  const clean=value=>core.redactText(String(value)),publicURL=value=>core.redactURL(String(value)),now=()=>new Date().toISOString();
  function own(node){for(let n=node,depth=0;n&&depth++<100;n=n.parentNode||n.host)if(n===host)return true;return false;}
  function remember(doc){if(!doc||prior.has(doc))return;prior.set(doc,readNousLiveProvenance(win,doc));scopes.add(doc);}
  function rememberScope(doc){try{for(let depth=0;doc&&depth<10;depth++){remember(doc);doc=doc.defaultView?.frameElement?.ownerDocument;}}catch{}}
  function context(node){return {document:node.ownerDocument,url:node.ownerDocument?.URL||'',page:options.getContext().url};}
  function access(node,detached=false,anchor=false){
    if(destroyed)throw Error('The live workspace is closed.');
    if(anchor&&node?.nodeType===11&&node.host){if(node.mode!=='open')throw Error('Closed Shadow DOM is unavailable.');return access(node.host,false,true);}
    if(!node||![1,3].includes(node.nodeType)||!node.ownerDocument||own(node))throw Error('Choose an accessible live HTML element or text node. Virtual nodes and captures are read-only.');
    if(!detached&&!node.isConnected)throw Error('Stale element: it is no longer connected to the live page.');
    const element=node.nodeType===1?node:node.parentElement;
    if(!element||element.namespaceURI&&element.namespaceURI!=='http://www.w3.org/1999/xhtml'||!anchor&&(blockedTags.test(element.localName)||element.localName.includes('-')||element.hasAttribute('is')))throw Error('This root, executable, custom, embedded or form element is read-only.');
    if(element.getRootNode()?.mode==='closed')throw Error('Closed Shadow DOM is unavailable.');
    core.beginWorkbenchRead();if(!core.workbenchAccess(element,false))throw Error('Private, protected or editable content is not an editing target.');
    const doc=node.ownerDocument;try{
      if(doc.defaultView?.document!==doc)throw Error('stale');
      let view=doc.defaultView,depth=0;while(view&&view!==win&&depth++<10){const frame=view.frameElement;if(!frame?.isConnected||frame.contentDocument!==view.document||!core.workbenchAccess(frame,false))throw Error('frame');view=frame.ownerDocument.defaultView;}
      if(view!==win)throw Error('scope');
    }catch{throw Error('The document or frame is stale, inaccessible or protected.');}
    return element;
  }
  function tree(node){
    access(node);const queue=[node];let count=0,chars=0;
    while(queue.length){const current=queue.pop();if(++count>limits.subtree)throw Error('Subtree exceeds 500 nodes; select a smaller target.');
      if(current.nodeType===1){if(current.attributes.length>128)throw Error('Element has more than 128 attributes.');if(own(current)||blockedTags.test(current.localName)||current.localName.includes('-')||current.hasAttribute('is')||!core.workbenchAccess(current,false))throw Error('Subtree contains private, executable, embedded, custom or form content; use a smaller target.');for(const attr of current.attributes){if(sensitive.test(attr.name))throw Error('Subtree contains a sensitive attribute and cannot be structurally edited.');chars+=attr.value.length;}if(count+queue.length+current.childNodes.length>limits.subtree)throw Error('Subtree exceeds 500 nodes; select a smaller target.');queue.push(...Array.from(current.childNodes));}
      else if(current.nodeType===3){if(/\S/.test(current.data)&&!core.workbenchAccess(current,true)&&!(current.parentElement?.localName==='title'&&core.workbenchAccess(current,false)))throw Error('Hidden/private text is not read or structurally edited.');chars+=current.data.length;}
      else if(current.nodeType===8&&current.data.trim())throw Error('Existing comment contents are not exposed by this editor; select a smaller target.');
      else if(current.nodeType!==8)throw Error('Unsupported node in editable subtree.');
      if(chars>limits.characters)throw Error('Editable subtree exceeds 32 KiB; select a smaller target.');
    }return count;
  }
  const serialized=node=>node.nodeType===3?node.data:node.nodeType===8?'<!--'+node.data+'-->':node.outerHTML;
  function fingerprint(node){
    let visited=0;const walk=current=>{if(++visited>limits.subtree)return '[limit]';if(current.nodeType===3||current.nodeType===8)return current.nodeType+':'+(current.data.length>limits.characters?'[limit]':current.data);if(current.nodeType!==1||current.attributes.length>128||current.childNodes.length>limits.subtree)return '[unsupported]';if(blockedTags.test(current.localName)||current.isConnected&&!core.workbenchAccess(current,false))return '[restricted]';const attributes=[];for(const attr of current.attributes){if(sensitive.test(attr.name)||/^data-(?:private|privacy|requires-auth|authenticated)/i.test(attr.name))return '[restricted]';attributes.push([attr.name,attr.value]);}attributes.sort((a,b)=>a[0].localeCompare(b[0]));return JSON.stringify([current.localName,attributes,Array.from(current.childNodes,walk)]);};return walk(node);
  }
  const childState=node=>Array.from(node.childNodes).map(child=>({node:child,text:fingerprint(child)}));
  const sameChildren=(node,expected)=>node.childNodes.length===expected.length&&expected.every((item,i)=>node.childNodes[i]===item.node&&fingerprint(item.node)===item.text);
  function attributeName(name){if(!/^[a-zA-Z_][\w:.-]*$/.test(name)||/^on/i.test(name)||sensitive.test(name)||/^(?:srcdoc|is|xmlns|contenteditable|value|checked|selected|autofocus|autoplay|formaction|action|ping)$/i.test(name)||name.includes(':')||/^data-(?:private|privacy|requires-auth|authenticated|community-type)|^subreddit-type$/i.test(name))throw Error('Executable, sensitive, form-state or unsupported attribute name.');return name.toLowerCase();}
  function attributeValue(name,value,doc){
    if(value.length>limits.characters)throw Error('Attribute exceeds 32 KiB.');
    if(/^(?:href|src|poster|background|cite|data-src|data-original)$/.test(name)&&value.trim()){
      let url;try{url=new URL(value,doc.baseURI);}catch{throw Error('Invalid URL attribute.');}
      if(!['http:','https:'].includes(url.protocol)&&!(name==='href'&&['mailto:','tel:'].includes(url.protocol)))throw Error('Active, inline, file and browser-local URLs are not accepted by this editor.');
    }
    if(name==='srcset')throw Error('Edit individual src URLs; srcset editing is not supported safely.');
    if(name==='style')return css(value,doc);
    return value;
  }
  function css(value,doc){
    if(value.length>limits.characters)throw Error('CSS exceeds 32 KiB.');
    if(/\\|@|expression\s*\(|-moz-binding|behavior\s*:|(?:javascript|vbscript|data|file)\s*:/i.test(value))throw Error('CSS escapes, at-rules and active/inline URL values are not accepted.');
    const probe=doc.createElement('span');probe.style.cssText=value;
    if(value.trim()&&!probe.style.length)throw Error('No supported CSS declarations were parsed.');
    return probe.style.cssText;
  }
  function fragment(value,doc){
    if(value.length>limits.characters)throw Error('HTML exceeds 32 KiB.');
    const template=doc.createElement('template');template.innerHTML=value;const queue=Array.from(template.content.childNodes);let count=0;
    while(queue.length){const node=queue.pop();if(++count>limits.subtree)throw Error('HTML exceeds 500 nodes.');
      if(node.nodeType===1){if(node.attributes.length>128)throw Error('HTML element exceeds 128 attributes.');if(node.namespaceURI!=='http://www.w3.org/1999/xhtml'||blockedTags.test(node.localName)||node.localName.includes('-'))throw Error('HTML contains an executable, embedded, custom or form element.');
        for(const attr of Array.from(node.attributes)){const name=attributeName(attr.name);attributeValue(name,attr.value,doc);}if(/^(video|audio)$/.test(node.localName))node.preload='none';queue.push(...Array.from(node.childNodes));
      }else if(![3,8].includes(node.nodeType))throw Error('Unsupported HTML node.');
    }return {fragment:template.content,nodes:count};
  }
  function attr(node,name){return {present:node.hasAttribute(name),value:node.getAttribute(name)};}
  const sameAttr=(node,name,state)=>node.hasAttribute(name)===state.present&&node.getAttribute(name)===state.value;
  const writeAttr=(node,name,state)=>state.present?node.setAttribute(name,state.value):node.removeAttribute(name);
  function event(type,changeId,message=''){revision++;if(events.length>=limits.events){events.shift();omittedEvents++;}events.push({type,changeId,at:now(),message:clean(message)});}
  function notify(){for(const doc of scopes){const data=provenance(doc);if(data)registry.set(doc,{...data,historyAvailable:true});else registry.delete(doc);}options.onUpdate?.(state());}
  function sourceData(node){const c=context(node);return {elementId:id(node),sourcePageUrl:publicURL(c.page),sourceDocumentUrl:publicURL(c.url),sourceElement:clean(core.elementLocator(node.nodeType===3?node.parentElement:node))};}
  function checkContext(command){
    const c=command.context;access(command.parent||command.target,false,!!command.parent);if(c.document.defaultView?.document!==c.document||c.document.URL.split('#')[0]!==c.url.split('#')[0])throw Error('Document navigation made this edit stale.');
  }
  function inspect(node,kind='text',name=''){
    const element=access(node);let raw='';
    if(kind==='text'||kind==='html'){tree(node);if(kind==='html'&&node.nodeType!==1)throw Error('HTML editing requires an element.');raw=kind==='html'?node.innerHTML:node.textContent;}
    else if(kind==='css'){if(node.nodeType!==1)throw Error('CSS editing requires an element.');raw=node.getAttribute('style')||'';}
    else if(kind==='attribute'){if(node.nodeType!==1)throw Error('Attribute editing requires an element.');attributeName(name);raw=node.getAttribute(name)||'';}
    else throw Error('Unknown editing method.');
    if(raw.length>limits.characters)throw Error('Selection exceeds the 32 KiB editor limit.');
    const sanitized=kind==='attribute'&&/^(href|src|poster)$/.test(name)?publicURL(raw):clean(raw);
    if(sanitized!==raw)throw Error('This value contains sensitive data and cannot be loaded into the editor. Enter a new public attribute value or select a smaller target.');
    return {target:node,element,kind,name,raw,context:context(node),value:raw,source:sourceData(node)};
  }
  function prepare(input){
    const {target,kind}=input,element=access(target),c=context(target),source=sourceData(target);rememberScope(c.document);let nodes=1,bytes=0,before,after,perform,matches,parent=null,selection=target;
    if(input.binding){const b=input.binding;if(b.target!==target||b.kind!==kind||b.name!==(input.name||'')||b.context.document!==c.document||b.context.url.split('#')[0]!==c.url.split('#')[0])throw Error('Selection or document changed. Load the selection again.');const current=inspect(target,kind,input.name||'');if(current.raw!==b.raw)throw Error('The page changed this value. Reload the editor before applying.');}
    if(kind==='attribute'||kind==='css'){
      if(target.nodeType!==1)throw Error('Choose an element for attributes or CSS.');const name=kind==='css'?'style':attributeName(input.name||'');before=attr(target,name);
      const value=kind==='css'?css(String(input.value??''),c.document):attributeValue(name,String(input.value??''),c.document);after=kind==='attribute'&&input.remove||kind==='css'&&!value&&!before.present?{present:false,value:null}:{present:true,value};bytes=2*((before.value?.length||0)+(after.value?.length||0));
      matches=direction=>sameAttr(target,name,direction==='undo'?after:before);perform=direction=>writeAttr(target,name,direction==='undo'?before:after);
      before={name,...before};after={name,...after};
    }else if(kind==='text'&&target.nodeType===3){tree(target);before=target.data;after=String(input.value??'');if(after.length>limits.characters)throw Error('Text exceeds 32 KiB.');bytes=2*(before.length+after.length);matches=direction=>target.data===(direction==='undo'?after:before);perform=direction=>{target.data=direction==='undo'?before:after;};
    }else if(kind==='text'||kind==='html'){
      if(target.nodeType!==1)throw Error('Choose an element.');nodes=tree(target);const original=childState(target);before=target.innerHTML;
      const value=String(input.value??'');if(value.length>limits.characters)throw Error('Input exceeds 32 KiB.');const prepared=kind==='html'?fragment(value,c.document):{fragment:c.document.createDocumentFragment(),nodes:1};if(kind==='text')prepared.fragment.append(c.document.createTextNode(value));
      const replacement=Array.from(prepared.fragment.childNodes),expected=replacement.map(node=>({node,text:fingerprint(node)}));after=replacement.map(serialized).join('');nodes+=prepared.nodes;bytes=2*(before.length+after.length);
      matches=direction=>sameChildren(target,direction==='undo'?expected:original);perform=direction=>target.replaceChildren(...(direction==='undo'?original.map(item=>item.node):replacement));
    }else if(kind==='remove'||kind==='duplicate'){
      nodes=tree(target);parent=target.parentNode;if(!parent||parent.nodeType===9)throw Error('The selected root cannot be changed.');if(parent.nodeType===1&&own(parent))throw Error('The inspector cannot edit itself.');
      const previous=kind==='remove'?target.previousSibling:target,next=target.nextSibling;let changed=target;
      before=serialized(target);if(kind==='duplicate'){if(target.nodeType===3)changed=target.cloneNode();else{const parsed=fragment(before,c.document);changed=parsed.fragment.firstChild;if(parsed.fragment.childNodes.length!==1)throw Error('Duplicate requires one safe root.');}changed.remove();selection=changed;after=serialized(changed);}else{after='';selection=parent.nodeType===1?parent:null;}
      bytes=2*(before.length+after.length);const originalShape=fingerprint(changed);
      const gap=()=>previous?previous.parentNode===parent&&previous.nextSibling===next:parent.firstChild===next;
      const inserted=()=>changed.parentNode===parent&&changed.previousSibling===previous&&changed.nextSibling===next&&fingerprint(changed)===originalShape;
      const detached=()=>!changed.parentNode&&fingerprint(changed)===originalShape&&gap();
      matches=direction=>(kind==='remove'?(direction==='undo'?detached():inserted()):(direction==='undo'?inserted():detached()));
      perform=direction=>{const insert=kind==='remove'?direction==='undo':direction==='redo';if(insert)parent.insertBefore(changed,next);else changed.remove();};
    }else throw Error('Unsupported live edit.');
    return {target,selection,parent,context:c,source,kind,nodes,bytes,before,after,matches,perform};
  }
  function writeAllowed(){if(options.canWrite&&!options.canWrite())throw Error('Live edits require the active Developer Elements workspace.');}
  function apply(input){
    writeAllowed();
    let command;try{
      command=prepare(input);if(!['duplicate','remove'].includes(command.kind)&&JSON.stringify(command.before)===JSON.stringify(command.after)){event('noop','');notify();return {record:null,node:command.target,unchanged:true};}if(changes.length>=limits.changes||retainedNodes+command.nodes>limits.nodes||retainedBytes+command.bytes>limits.bytes)throw Error('Workspace history limit reached (100 edits / 5,000 retained nodes / 1 MiB). Export history, then finish this session.');
      if(!command.matches('redo'))throw Error('The page changed before the edit could be applied.');
      let partialFailure='';try{command.perform('redo');}catch(error){if(command.matches('redo'))throw error;partialFailure='The browser reported an error after the page changed: '+clean(error.message);}
      const record={id:'change-'+(++sequence),kind:command.kind,...command.source,at:now(),before:core.sanitize(command.before),after:core.sanitize(command.after),state:'applied',conflict:partialFailure};
      for(const key of future){const old=commands.get(key);if(old){retainedNodes-=old.nodes;retainedBytes-=old.bytes;commands.delete(key);}changes.find(item=>item.id===key).state='discarded-redo';}future=[];
      commands.set(record.id,command);changes.push(record);past.push(record.id);retainedNodes+=command.nodes;retainedBytes+=command.bytes;
      if(partialFailure)event('partial-failure',record.id,partialFailure);
      if(!command.matches('undo')){record.conflict='The page reacted during the edit; automatic restoration may be unavailable.';event('conflict',record.id,record.conflict);}event('apply',record.id);notify();return {record,node:command.selection};
    }catch(error){event('failure','',error.message);notify();throw error;}
  }
  function move(direction,key){
    const command=commands.get(key),record=changes.find(item=>item.id===key);if(!command||!record)throw Error('History entry is no longer available.');
    try{checkContext(command);if(!command.matches(direction))throw Error('Page changes conflict with this '+direction+'; newer content was left intact.');command.perform(direction);if(!command.matches(direction==='undo'?'redo':'undo'))throw Error('The page reacted during restoration.');record.state=direction==='undo'?'undone':'applied';record.conflict='';event(direction,key);return true;
    }catch(error){record.conflict=clean(error.message);event('conflict',key,error.message);return false;}
  }
  function undo(){writeAllowed();const key=past[past.length-1];if(!key)return {changed:0,conflicts:0};const ok=move('undo',key);if(ok){past.pop();future.push(key);}notify();return {changed:ok?1:0,conflicts:ok?0:1};}
  function redo(){writeAllowed();const key=future[future.length-1];if(!key)return {changed:0,conflicts:0};const ok=move('redo',key);if(ok){future.pop();past.push(key);}notify();return {changed:ok?1:0,conflicts:ok?0:1};}
  function reset(){writeAllowed();let changed=0,conflicts=0;for(const key of [...past].reverse()){if(move('undo',key)){past.splice(past.indexOf(key),1);future.push(key);changed++;}else conflicts++;}event('reset','',changed+' restored; '+conflicts+' conflicts');notify();return {changed,conflicts};}
  function state(){return {workspaceId,changes:changes.length,applied:past.length,undo:past.length,redo:future.length,conflicts:changes.filter(row=>row.conflict).length,retainedNodes,retainedBytes,events:events.length,limits};}
  function provenance(doc){const active=past.filter(key=>{let current=commands.get(key)?.context.document;try{for(let depth=0;current&&depth<10;depth++){if(current.defaultView?.document!==current)return false;if(current===doc)return true;current=current.defaultView?.frameElement?.ownerDocument;}}catch{}return false;});if(!doc)return null;remember(doc);const previous=prior.get(doc);return active.length||previous?{schema:'nous-live-workspace',version:1,workspaceId:active.length?workspaceId:previous.workspaceId,revision:active.length?revision:previous.revision,scope:'locally-modified-live-dom',changes:Math.min(1000000,active.length+(previous?.changes||0)),priorEdits:!!previous,historyAvailable:!!active.length,notice:'Captured after local Nous edits; this is not an unmodified original page.'}:null;}
  function history(){return core.sanitize({schema:'nous-live-workspace-history',version:1,workspaceId,createdAt,exportedAt:now(),lifetime:'Current Nous inspection only; closing keeps page changes but releases undo history.',notice:'Local DOM/inline CSS changes. Page callbacks, network effects and framework state cannot be undone. Saved captures are not edited.',...state(),eventsOmitted:omittedEvents,changes:changes.map(row=>{
      const command=commands.get(row.id);if(command){try{core.beginWorkbenchRead();const live=command.target.isConnected?command.target:command.parent;if(live&&!core.workbenchAccess(live,false))return {...row,before:'[REDACTED: source became private]',after:'[REDACTED: source became private]'};}catch{return {...row,before:'[REDACTED: unavailable]',after:'[REDACTED: unavailable]'};}}return row;}),events});}
  return {limits,inspect,apply,undo,redo,reset,state,history,provenance,canEdit:node=>{try{access(node);return true;}catch{return false;}},destroy(){for(const doc of scopes){const data=provenance(doc);if(data)registry.set(doc,{...data,historyAvailable:false});else registry.delete(doc);}destroyed=true;commands.clear();scopes.clear();past=[];future=[];retainedNodes=0;retainedBytes=0;}};
}

function createNousWorkspaceUI(options){
  const {q,on,core,getSelection,onApplied,onDownload}=options;let binding=null,target=null,opened=false,dirty=false;
  const message=(text,type='info')=>{q('lw-status').dataset.status=type;q('lw-status').textContent=text;};
  const safe=action=>{try{return action();}catch(error){message(error.message||String(error),'error');return null;}};
  const workspace=options.workspace;
  function history(){
    const state=workspace.state();q('lw-count').textContent=state.applied+' active · '+state.changes+' changes · '+state.conflicts+' conflicts';q('lw-undo').disabled=!state.undo||getSelection().saved;q('lw-redo').disabled=!state.redo||getSelection().saved;q('lw-reset').disabled=!state.applied||getSelection().saved;q('lw-export').disabled=!state.changes&&!state.events;
    if(!q('lw-history').open)return;const list=q('lw-history-list');list.replaceChildren();for(const row of workspace.history().changes.slice(-30).reverse()){const detail=document.createElement('details'),summary=document.createElement('summary'),data=document.createElement('pre');summary.textContent=row.kind+' · '+row.state+' · '+row.sourceElement+(row.conflict?' · conflict':'');data.textContent=JSON.stringify(row,null,2);detail.append(summary,data);list.append(detail);}if(state.changes>30){const p=document.createElement('p');p.textContent='Showing the latest 30 changes; export includes all recorded changes.';list.append(p);}
  }
  function controls(){
    const current=getSelection(),same=current.node===target&&!current.readOnly&&workspace.canEdit(target);q('lw-apply').disabled=!binding||!same;q('lw-duplicate').disabled=!same;q('lw-remove-node').disabled=!same;
    q('lw-attribute').hidden=q('lw-type').value!=='attribute';q('lw-value').disabled=!binding;history();
  }
  function load(){
    const selection=getSelection();target=selection.node;binding=null;dirty=false;q('lw-target').textContent=selection.label||'Select a live element';
    if(selection.readOnly||!target){q('lw-value').value='';message(selection.reason||'Saved captures, virtual nodes and unavailable selections are read-only.','warning');controls();return;}
    safe(()=>{binding=workspace.inspect(target,q('lw-type').value,q('lw-attribute-name').value);q('lw-value').value=binding.value;message('Ready. Apply changes only this live page; saved observations are unchanged.');});controls();
  }
  function sync(){
    if(!opened)return;const selection=getSelection();if(selection.node!==target||selection.readOnly){if(dirty){binding=null;message('Selection changed. Load selection to replace the unsaved editor draft.','warning');}else load();}controls();
  }
  function apply(kind){safe(()=>{
    const selection=getSelection();if(selection.readOnly||selection.node!==target)throw Error('Selection changed; load the selection before applying.');
    const result=workspace.apply({target,kind:kind||q('lw-type').value,name:q('lw-attribute-name').value,value:q('lw-value').value,remove:q('lw-remove-attribute').checked,binding:kind?null:binding});dirty=false;onApplied(result);load();message(result.unchanged?'No change; original nodes and listeners retained.':result.record.conflict||'Applied locally. Undo/Reset checks for newer page changes.',result.record?.conflict?'warning':'success');history();
  });}
  function restore(method){const result=safe(()=>workspace[method]());if(!result)return;onApplied({node:target});binding=null;dirty=false;load();message(result.changed+' changes restored'+(result.conflicts?' · '+result.conflicts+' conflicts; newer page state was left intact.':'.'),result.conflicts?'warning':'success');history();}
  on(q('lw-type'),'change',load);on(q('lw-attribute-name'),'change',load);on(q('lw-value'),'input',()=>{dirty=true;});on(q('lw-load'),'click',load);on(q('lw-apply'),'click',()=>apply());on(q('lw-duplicate'),'click',()=>apply('duplicate'));on(q('lw-remove-node'),'click',()=>apply('remove'));
  on(q('lw-undo'),'click',()=>restore('undo'));on(q('lw-redo'),'click',()=>restore('redo'));on(q('lw-reset'),'click',()=>restore('reset'));on(q('lw-export'),'click',()=>onDownload(JSON.stringify(workspace.history(),null,2)));on(q('lw-history'),'toggle',history);
  return {open(){opened=true;if(binding&&getSelection().node===target)controls();else if(dirty)sync();else load();},hide(){opened=false;},sync,update:history,destroy(){binding=null;target=null;opened=false;}};
}

  function updateLiveWorkspaceNotice(){const data=contentContext().liveWorkspace,notice=$('#live-edits-notice');notice.hidden=!data;notice.textContent=data?'Locally modified document · '+data.changes+' recorded edits'+(data.priorEdits||!data.historyAvailable?' (includes earlier inspection; its undo history is unavailable)':'')+'. Saved captures remain unchanged.':'';}
  let liveWorkspace=null;
  function workspaceCore(){if(!liveWorkspace)liveWorkspace=createNousLiveWorkspace({window,host,core:contentCore(),getContext:contentContext,canWrite:()=>interfaceVisible('liveWorkspace')&&elementsOpen&&!mini&&!closed&&!elementsController?.isSaved(),onUpdate:()=>{updateLiveWorkspaceNotice();elementsController?.workspaceChanged();if(contentOpen)queueContentRender();}});return liveWorkspace;}
  let elementsOpen=false,elementsController=null,elementsReturnScroll=0;
  function createElementsController(){
    const q=name=>$('#elements-'+name),tree=q('tree'),limit=1200;let model=null,selected=null,expanded=new Set(),windows=new Map(),windowStarts=new Map(),rowNodes=new Map(),rowList=[],observers=[],offs=[],timer=0,frame=0,picker=[],picking=false,active=false,highlight=true,paused=false,matchIndex=0,matches=[],expandQueue=[],expandSource=null,expansion=0,contextDocument=null,infoOpen=false,workspaceUI=null,workspaceView=null,framePaused=false;
    const ring=document.createElement('div');ring.className='elementshighlight';ring.hidden=true;$('.dock').append(ring);
    const pickbar=document.createElement('div');pickbar.className='elementspickbar';pickbar.hidden=true;const cancel=document.createElement('button');cancel.textContent='Cancel element picker';pickbar.append(cancel);$('.dock').append(pickbar);
    const status=(text,type='info',show=false)=>{q('status').dataset.status=type;q('status').textContent=(type==='error'?'✕ Error: ':type==='warning'?'⚠ Warning: ':'')+text;q('status').hidden=!infoOpen&&type==='info'&&!show;},offAll=()=>{for(const fn of offs)fn();offs=[];for(const o of observers)o.disconnect();observers=[];if(timer){clearTimeout(timer);timer=0;}if(frame){cancelAnimationFrame(frame);frame=0;}};
    function listen(target,type,fn,options,bucket=offs){const remove=target.removeEventListener.bind(target);target.addEventListener(type,fn,options);bucket.push(()=>{try{remove(type,fn,options);}catch{}});}
    function selectedElement(){const el=model?.pseudoHost(selected)||model?.native(selected);return el&&core().workbenchAccess(el,false)?el:null;}
    const core=()=>contentCore();
    function redraw(){frame=0;ring.hidden=true;if(!active||paused||framePaused||document.hidden||!highlight||!selected||model?.snapshot)return;const element=selectedElement();if(!element)return;const frames=[];try{for(let view=element.ownerDocument.defaultView;view&&view!==window&&frames.length<8;view=view.parent){const frame=view.frameElement;if(!frame)return;frames.unshift(frame);}}catch{return;}
      const geometry=revealGeometry({element,frames});if(geometry.state!=='Visible reference'||!geometry.rect)return;const r=geometry.rect,b=host.getBoundingClientRect();ring.style.cssText='left:'+(r.left-b.left)+'px;top:'+(r.top-b.top)+'px;width:'+r.width+'px;height:'+r.height+'px;';ring.hidden=false;
    }
    function drawSoon(){if(active&&!paused&&!document.hidden&&!frame)frame=requestAnimationFrame(redraw);}
    function computed(){
      if(!q('detail').open||!q('computed').open)return;const element=selectedElement();if(!element||model.snapshot){q('styles').textContent='Live layout/style information is unavailable for this selection.';return;}
      if(model.pseudo(selected)){try{q('styles').textContent=JSON.stringify(model.pseudoDetails(selected),null,2);}catch(error){q('styles').textContent=error.message;}return;}
      try{const view=element.ownerDocument.defaultView,css=view.getComputedStyle(element),r=element.getBoundingClientRect(),values={width:r.width,height:r.height,top:r.top,left:r.left};for(const name of ['display','position','z-index','visibility','opacity','color','background-color','font-family','font-size','margin','padding','border','box-sizing','overflow','pointer-events'])values[name]=css.getPropertyValue(name);q('styles').textContent=JSON.stringify(values,null,2);}catch(error){q('styles').textContent=error.message;}
    }
    function detail(){
      const crumbs=q('crumbs');crumbs.replaceChildren();if(!selected||!model){q('selected').textContent='Select an element';q('attributes').textContent='';return;}
      const d=model.describe(selected);q('copy').title=model.pseudo(selected)?'Copy pseudo-element report':'Copy redacted HTML';q('copy').setAttribute('aria-label',q('copy').title);q('highlight').title=model.pseudo(selected)?'Highlight host element; pseudo geometry is unavailable':'Highlight selected element';q('highlight').setAttribute('aria-label',q('highlight').title);q('selected').textContent=model.label(selected,true);q('attributes').textContent=JSON.stringify({source:model.snapshot?'Preserved source structure; reconstructed/sanitized':model.pseudo(selected)?'Virtual CSSOM observation; not a DOM node':(liveWorkspace?.provenance(contextDocument)||readNousLiveProvenance(window,contextDocument))?'Current live DOM; locally modified in Nous':'Current live DOM; sanitized attributes',...(model.pseudo(selected)?{pseudoElement:d.pseudo,generatedEvidence:d.generated,content:d.value,unavailable:d.unavailable}:{} ),locator:d.locator||'',attributes:d.attributes,...d.blocked?{availability:'Private/editable content omitted'}:{},...d.detached?{availability:'Detached node'}:{}},null,2);
      for(const item of model.crumbs(selected)){const button=document.createElement('button'),info=model.describe(item.node);button.textContent=info.kind==='document'?'#document':info.kind==='element'?info.tag+(info.attributes.id?'#'+info.attributes.id:''):info.kind==='text'?'#text':item.label.slice(0,40);button.title=item.label;button.setAttribute('aria-current',String(item.node===selected));button.onclick=()=>select(item.node);crumbs.append(button);}q('pseudo-inspect').disabled=!!model.snapshot||!model.native(selected)||model.pseudo(selected);workspaceUI?.sync();computed();drawSoon();
    }
    function watch(){
      offAll();if(!active||paused||framePaused||model?.snapshot)return;for(const doc of model.documents()){
        if(q('observe').checked&&doc.defaultView?.MutationObserver){const observer=new doc.defaultView.MutationObserver(changes=>{if(changes.some(c=>!modelOwn(c.target))&&!timer)timer=setTimeout(()=>{timer=0;if(active)render();},200);});observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});observers.push(observer);}
        listen(doc,'load',()=>{if(active&&!timer)timer=setTimeout(()=>{timer=0;render();},200);},{capture:true,passive:true});listen(doc.defaultView,'scroll',drawSoon,{capture:true,passive:true});listen(doc.defaultView,'resize',drawSoon,{passive:true});
      }
      for(const scope of model.roots())if(scope.nodeType===11&&scope.host&&q('observe').checked){const observer=new scope.ownerDocument.defaultView.MutationObserver(()=>{if(!timer)timer=setTimeout(()=>{timer=0;if(active)render();},200);});observer.observe(scope,{subtree:true,childList:true,attributes:true,characterData:true});observers.push(observer);}
      if(viewport){listen(viewport,'scroll',drawSoon,{passive:true});listen(viewport,'resize',drawSoon,{passive:true});}
    }
    function modelOwn(node){for(let n=node,depth=0;n&&depth++<80;n=n.parentNode||n.host)if(n===host)return true;return false;}
    const voidTags=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
    function treeLabel(node,d,children){
      if(d.kind==='document')return '#document';
      if(d.kind==='text')return d.blocked?d.label:JSON.stringify(d.value.slice(0,300))+(d.value.length>300?'…':'');
      if(d.kind!=='element')return model.label(node);
      const value=d.tag+Object.entries(d.attributes).filter(([name])=>name!=='style').map(([name,value])=>' '+name+'="'+String(value).replace(/\r?\n/g,' ')+'"').join('');
      return '<'+value.slice(0,500)+(value.length>500?'…':'')+'>'+(d.blocked?' [private/editable content omitted]':!voidTags.has(d.tag)&&(!children.length||!expanded.has(model.key(node)))?(children.length?'…':'')+'</'+d.tag+'>':'');
    }
    function paintTreeLabel(label,text,kind){
      if(kind!=='element'||preferences.theme!=='dracula'){label.textContent=text;return;}
      let offset=0;for(const match of text.matchAll(/<\/?[\w:-]+|[\w:-]+(?==)|"[^"\r\n]*"/g)){
        label.append(document.createTextNode(text.slice(offset,match.index)));const span=document.createElement('span');span.className='elements-syntax-'+(match[0][0]==='<'?'tag':match[0][0]==='"'?'value':'attr');span.textContent=match[0];label.append(span);offset=match.index+match[0].length;
      }label.append(document.createTextNode(text.slice(offset)));
    }
    function render(){
      if(!active||paused||framePaused||!model)return;model.begin();const scroll=tree.scrollTop;tree.replaceChildren();rowNodes.clear();rowList=[];let total=0,partial=false;const queue=model.root?[{node:model.root,depth:0}]:[];
      while(queue.length){const {node,depth}=queue.pop();if(++total>limit||depth>80){partial=true;break;}const id=model.key(node),d=model.describe(node),row=document.createElement('div'),toggle=document.createElement('button'),label=document.createElement('button'),children=model.children(node,q('text').checked,q('pseudo').checked&&(expanded.has(id)||node===selected),node===selected),shown=windows.get(id)||100,start=windowStarts.get(id)||0;
        row.className='elementsrow';row.dataset.nodeId=id;row.dataset.kind=d.kind;row.style.paddingLeft=Math.min(depth,16)*10+'px';row.setAttribute('role','treeitem');row.setAttribute('aria-level',String(depth+1));row.setAttribute('aria-selected',String(node===selected));if(children.length)row.setAttribute('aria-expanded',String(expanded.has(id)));
        toggle.className='elements-toggle';toggle.textContent=children.length?(expanded.has(id)?'▾':'▸'):'';toggle.disabled=!children.length;toggle.setAttribute('aria-label',(expanded.has(id)?'Collapse ':'Expand ')+d.label.slice(0,80));toggle.onclick=()=>{expanded.has(id)?expanded.delete(id):expanded.add(id);render();};
        label.className='elements-node';paintTreeLabel(label,treeLabel(node,d,children),d.kind);label.title=d.locator||label.textContent;label.onclick=()=>select(node,false);row.append(toggle,label);tree.append(row);rowNodes.set(id,{node,row});rowList.push(node);
        if(expanded.has(id)){if(children.length>start+shown)queue.push({node:model.virtual('Show '+Math.min(100,children.length-start-shown)+' more children',()=>{windows.set(id,Math.min(1000,shown+100));if(shown>=1000)windowStarts.set(id,start+100);render();}),depth:depth+1});for(let i=Math.min(children.length,start+shown)-1;i>=start;i--)queue.push({node:children[i],depth:depth+1});if(start)queue.push({node:model.virtual('Previous children',()=>{windowStarts.set(id,Math.max(0,start-100));render();}),depth:depth+1});}
        if(model.more(node)){label.onclick=model.more(node);toggle.hidden=true;}
      }
      if(partial){const more=document.createElement('p');more.className='elementsstatus';more.textContent='Tree display limited to 1,200 rows / 80 levels. Collapse branches or inspect a smaller subtree.';tree.append(more);}
      q('mode').textContent=!model.root?'Unavailable':model.snapshot?'Saved DOM':(liveWorkspace?.provenance(contextDocument)||readNousLiveProvenance(window,contextDocument))?'Live DOM · modified':'Live DOM';q('mode').title=model.root?model.describe(model.root).label:'No accessible document';
      if(!model.root)status('No accessible live DOM for this inspection. Use Live page for the host document.','warning');else status((model.snapshot?'Preserved capture structure · live styles/picking unavailable':'Live DOM · explicit workspace edits available')+' · '+rowList.length+' displayed nodes'+(partial?' · partial':'')+' · hidden/private/executable text is omitted'+(model.pseudoLimited()?' · pseudo discovery bounded; select a host or Inspect pseudo':''));
      tree.scrollTop=scroll;detail();watch();drawSoon();
    }
    function select(node,reveal=true){
      if(!model)return;expansion++;selected=node;const chain=model.crumbs(node);for(let i=0;i<chain.length;i++){const item=chain[i];expanded.add(model.key(item.node));if(i+1<chain.length){const id=model.key(item.node),index=model.children(item.node,q('text').checked).indexOf(chain[i+1].node),start=windowStarts.get(id)||0,shown=windows.get(id)||100;if(index>=0&&(index<start||index>=start+shown)){windowStarts.set(id,Math.max(0,index-50));windows.set(id,100);}}}render();if(reveal)rowNodes.get(model.key(node))?.row.scrollIntoView({block:'nearest'});
    }
    function stopPick(){for(const off of picker)off();picker=[];picking=false;q('pick').setAttribute('aria-pressed','false');pickbar.hidden=true;$('.dock').classList.remove('elements-picking');drawSoon();}
    function pick(){
      if(!model||model.snapshot||!model.root)return;stopPick();picking=true;q('pick').setAttribute('aria-pressed','true');pickbar.hidden=false;$('.dock').classList.add('elements-picking');ring.hidden=true;status('Tap a page element to inspect it. Cancel returns without a selection.','info',true);
      for(const doc of model.documents()){
        const capture=event=>{if(event.composedPath?.().some(modelOwn))return;const node=event.composedPath?.().find(n=>n?.nodeType===1)||event.target;if(modelOwn(node))return;event.preventDefault();event.stopImmediatePropagation();stopPick();select(node);};
        listen(doc,'click',capture,{capture:true,passive:false},picker);listen(doc,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stopPick();}},{capture:true},picker);
      }
    }
    async function expand(){
      if(!model?.root)return;const generation=model,run=++expansion,target=selected||model.root,queue=expandSource===target&&expandQueue.length?expandQueue:[target];expandQueue=[];expandSource=target;let count=0;
      while(queue.length&&count<400&&expanded.size<5000){if(!active||paused||framePaused||document.hidden||model!==generation||run!==expansion)return;const node=queue.shift();expanded.add(model.key(node));const children=model.children(node,q('text').checked);queue.push(...children.slice(0,Math.max(0,5000-queue.length)));if(++count%40===0){render();await new Promise(resolve=>setTimeout(resolve,0));}}
      if(!active||model!==generation||run!==expansion)return;
      expandQueue=expanded.size<5000?queue:[];q('expand').textContent=expandQueue.length?'Continue expansion':'Expand subtree';render();if(queue.length)status(expanded.size>=5000?'Expansion capped at 5,000 branches. Collapse branches to continue.':'Expanded 400 nodes. Continue expansion or inspect individual branches. Display caps remain active.');
    }
    function open(source={}){
      active=true;paused=false;expansion++;const currentDocument=contentContext().doc;if(source.snapshot||source.doc||!model||currentDocument!==contextDocument){model?.destroy();const doc=source.snapshot?null:source.doc||currentDocument;model=createNousElementsModel({window,host,core:core(),document:doc,snapshot:source.snapshot});selected=model.root;matches=[];matchIndex=0;expandQueue=[];expandSource=null;q('expand').textContent='Expand subtree';expanded=new Set();windows=new Map();windowStarts=new Map();if(model.root)expanded.add(model.key(model.root));if(!model.snapshot&&doc?.documentElement){expanded.add(model.key(doc.documentElement));if(doc.body)expanded.add(model.key(doc.body));}}
      contextDocument=currentDocument;q('pseudo').disabled=model.snapshot;q('workspace').disabled=!model.root;if(workspaceUI&&!q('workspace-panel').hidden){workspaceSize(true);workspaceUI.open();}q('pick').disabled=model.snapshot||!model.root||model.root!==document;q('observe').disabled=model.snapshot||!window.MutationObserver;if(!window.MutationObserver)q('observe').checked=false;q('find-mode').value=model.snapshot?'text':'css';q('find-mode').options[0].disabled=model.snapshot;render();
    }
    function workspaceSelection(){const node=model?.target(selected),d=selected&&model?model.describe(selected):null;return {node,saved:!!model?.snapshot,readOnly:!node||!!model?.snapshot,reason:model?.snapshot?'Saved captures are read-only; use Live page to edit the current document.':model?.pseudo(selected)?'Pseudo-elements are virtual CSSOM observations; DOM editing is unavailable.':'Select an accessible live HTML element or text node.',label:selected&&model?model.label(selected,true):'Select a live element'};}
    function workspaceSize(open){if(open&&!workspaceView){workspaceView={mainHeight,full};mainHeight=vh()-12;full=true;}else if(!open&&workspaceView){({mainHeight,full}=workspaceView);workspaceView=null;}layout();}
    on(q('workspace'),'click',()=>{const open=q('workspace-panel').hidden;q('workspace-panel').hidden=!open;q('workspace').setAttribute('aria-expanded',String(open));sheet.classList.toggle('workspace-active',open);workspaceSize(open);if(open){if(!workspaceUI)workspaceUI=createNousWorkspaceUI({q,on,core:core(),workspace:workspaceCore(),getSelection:workspaceSelection,onApplied:result=>{if(result.node?.isConnected)select(result.node);else render();},onDownload:text=>contentDownload(text,'json','nous-modifications')});workspaceUI.open();}else workspaceUI?.hide();});
    on(q('pseudo'),'change',render);on(q('pseudo-inspect'),'click',()=>{try{const element=model?.native(selected);if(!element||model.snapshot)throw Error('Choose a live element for pseudo inspection.');const virtual=model.inspectPseudo(element,q('pseudo-name').value);q('pseudo').checked=true;select(virtual);q('detail').hidden=false;q('detail').open=true;q('computed').open=true;q('inspect').setAttribute('aria-expanded','true');computed();status('Virtual '+q('pseudo-name').value+' · browser styles do not establish exact painted text or geometry.','info',true);}catch(error){status(error.message,'warning',true);}});
    on(q('pick'),'click',pick);on(cancel,'click',()=>{stopPick();render();});on(q('refresh'),'click',()=>{model?.begin();render();});on(q('live-page'),'click',()=>open({doc:document}));on(q('expand'),'click',expand);on(q('collapse'),'click',()=>{expansion++;expandQueue=[];expandSource=null;q('expand').textContent='Expand subtree';expanded.clear();if(model?.root)expanded.add(model.key(model.root));render();});
    on(q('find-toggle'),'click',()=>{const open=q('findbar').hidden;q('findbar').hidden=!open;q('find-toggle').setAttribute('aria-expanded',String(open));if(open)q('find').focus({preventScroll:true});});
    on(q('inspect'),'click',()=>{const open=q('detail').hidden||!q('detail').open;q('detail').hidden=!open;q('detail').open=open;q('inspect').setAttribute('aria-expanded',String(open));});
    on(q('detail'),'toggle',()=>{const open=q('detail').open&&!q('detail').hidden;if(!open)q('detail').hidden=true;q('inspect').setAttribute('aria-expanded',String(open));computed();});
    on(q('info'),'click',()=>{infoOpen=!infoOpen;q('info').setAttribute('aria-pressed',String(infoOpen));q('info').textContent=(infoOpen?'Hide':'Show')+' inspection status';q('status').hidden=!infoOpen&&q('status').dataset.status==='info';});
    on(q('options'),'click',event=>{const button=event.target.closest('button');if(button&&button.id!=='elements-info')q('options').open=false;});
    on(q('options'),'keydown',event=>{if(event.key==='Escape'&&q('options').open){event.preventDefault();event.stopPropagation();q('options').open=false;}});
    on(root,'pointerdown',event=>{if(q('options').open&&!q('options').contains(event.target))q('options').open=false;});
    on(q('text'),'change',render);on(q('observe'),'change',watch);on(q('computed'),'toggle',computed);on(q('highlight'),'click',()=>{highlight=!highlight;q('highlight').setAttribute('aria-pressed',String(highlight));drawSoon();});
    on(q('copy'),'click',()=>{if(!selected||!model)return;core().beginWorkbenchRead();const result=model.markup(selected);copyText(result.text);status(result.partial?'Copied partial sanitized markup; limits noted in the copy.':'Copied sanitized markup'+(model.snapshot?' reconstructed from preserved source.':'.'),'info',true);});on(q('locator'),'click',()=>{if(!selected||!model)return;core().beginWorkbenchRead();copyText(model.describe(selected).locator||model.label(selected,true));status('Copied diagnostic element locator; shadow/frame paths are not a single CSS selector.','info',true);});
    async function find(){if(!model?.root)return;const source=model;q('search').disabled=true;try{core().beginWorkbenchRead();const found=await model.query(q('find').value,q('find-mode').value);if(!active||framePaused||model!==source)return;matches=found;matchIndex=0;if(matches.length)select(matches[0]);status(matches.length+' matches'+(found.limited?' · partial: node/result search limit reached; refine the search':'')+' · search covers accessible loaded scopes',found.limited?'warning':'info',true);}catch(error){status(error.message,'error');}finally{q('search').disabled=false;}}
    on(q('search'),'click',find);on(q('find'),'keydown',e=>{if(e.key==='Enter'){e.preventDefault();find();}});on(q('next'),'click',()=>{if(matches.length){matchIndex=(matchIndex+1)%matches.length;select(matches[matchIndex]);status((matchIndex+1)+' / '+matches.length+' matches','info',true);}});
    on(tree,'keydown',e=>{if(!model||!selected||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const id=model.key(selected);if(e.key==='ArrowRight'){expanded.add(id);render();}else if(e.key==='ArrowLeft'){if(expanded.has(id)){expanded.delete(id);render();}else if(model.parent(selected))select(model.parent(selected));}else{const index=rowList.indexOf(selected),next=rowList[index+(e.key==='ArrowDown'?1:-1)];if(next)select(next);}});
    const sheetWatch=window.MutationObserver?new MutationObserver(()=>{if(!active)return;const next=sheet.classList.contains('minimized');if(next!==paused){paused=next;if(paused){offAll();ring.hidden=true;stopPick();}else render();}}):null;sheetWatch?.observe(sheet,{attributes:true,attributeFilter:['class']});
    on(document,'visibilitychange',()=>{if(document.hidden){offAll();stopPick();ring.hidden=true;}else if(active)render();});
    return {open,pickLocked(node){if(picking&&node&&!modelOwn(node)){stopPick();select(node);}},pauseForFrame(value){framePaused=value;if(value){offAll();ring.hidden=true;q('options').open=false;expansion++;}else if(active&&!paused)render();},rememberFrameSize(height,isFull){if(workspaceView)workspaceView={mainHeight:height,full:isFull};},isSaved:()=>!!model?.snapshot,workspaceChanged(){workspaceUI?.update();if(active&&!model?.snapshot)q('mode').textContent=liveWorkspace?.provenance(contextDocument)?'Live DOM · modified':'Live DOM';},syncContext(){if(active&&!model?.snapshot&&contextDocument!==contentContext().doc)open();},hide(){active=false;workspaceUI?.hide();workspaceSize(false);q('options').open=false;stopPick();offAll();ring.hidden=true;if(model?.snapshot){model.destroy();model=null;selected=null;tree.replaceChildren();rowNodes.clear();rowList=[];matches=[];expandQueue=[];expandSource=null;q('crumbs').replaceChildren();q('selected').textContent='Select an element';q('attributes').textContent='';q('styles').textContent='';}},destroy(){active=false;workspaceUI?.destroy();liveWorkspace?.destroy();liveWorkspace=null;sheetWatch?.disconnect();stopPick();offAll();model?.destroy();model=null;selected=null;matches=[];rowNodes.clear();rowList=[];tree.replaceChildren();ring.remove();pickbar.remove();},isPicking:()=>picking,cancelPick:stopPick};
  }
  function setElementsView(open,source=null){
    if(open&&!interfaceVisible('elements'))return;
    if(open&&!preferences.visibility.elementstab){note('Elements is hidden in Settings.');return;}
    if(open){if(workbenchOpen)setWorkbenchView(false,false);if(contentOpen)setContentView(false,false);if(sourcesOpen)setSourcesView(false,false);if(settingsOpen)setSettingsView(false,false);if(revealSession)endReveal(false);if(previewActive&&(currentScan?.mode==='host'||peekFrame!==inspectedFrame))closePreview();if(!elementsController)elementsController=createElementsController();}
    if(open&&!elementsOpen)elementsReturnScroll=$('#items').scrollTop;
    elementsOpen=open;$('#elementspanel').hidden=!open;$('#elementstab').classList.toggle('active',open);$('#elementstab').setAttribute('aria-pressed',String(open));$('#items').hidden=open;$('.listhead').hidden=open;$('.searchline').hidden=open;$('.tools').hidden=open||!(preferences.visibility.scan||preferences.visibility.copy||preferences.visibility.save);sheet.classList.toggle('elements-active',open);
    if(open){for(const {button}of tabs.values()){button.classList.remove('active');button.setAttribute('aria-pressed','false');}elementsController.open(source||{});}else elementsController?.hide();render();if(!open)$('#items').scrollTop=elementsReturnScroll;layout();
  }
  function initializeElements(){on($('#elementstab'),'click',()=>setElementsView(!elementsOpen));}
  /* NOUS_ELEMENTS_MODULE_END */
  /* NOUS_FIDELITY_MODULE_START */
function nousFidelityAttributes(){
  return new Set('id class role aria-label aria-level href src data-src data-original poster alt title rel as type property name content itemprop itemtype itemscope datetime width height loading preload controls thingid parentid data-fullname data-parent-id permalink data-permalink slot subreddit-prefixed-name'.split(' '));
}
function nousFidelityPreservation(options){
  const {win,privacy}=options,L={nodes:10000,characters:256000,text:8192,documents:12,roots:32,metadata:128,structured:64000};
  const attrs=nousFidelityAttributes();
  const secret=/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature|^nonce$/i;
  const clean=value=>privacy.sanitize(value),text=value=>privacy.redactText(String(value)),url=(value,base)=>{try{const u=new URL(value,base);return /^https?:$/.test(u.protocol)?privacy.redactURL(u.href):'';}catch{return '';}};
  const aborted=signal=>{if(signal?.aborted)throw new DOMException('Capture cancelled','AbortError');};
  const yieldNow=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  async function capture(context,config={}){
    const signal=config.signal,doc=context?.doc;if(!doc?.defaultView||!doc.documentElement)throw Error('Capture requires an accessible live document.');
    const source=url(context.url,context.url);if(!source)throw Error('Capture requires an HTTP(S) source URL.');
    privacy.begin();if(!privacy.access(doc.documentElement,false))throw Error('Protected or private documents cannot be preserved.');
    const diagnostics={complete:true,archiveComplete:false,scope:'Bounded accessible DOM, rendered text, declarations and browser timing; no asset downloads',omitted:{},unavailable:[],unsupported:[],errors:[],acquiredFiles:[],acquisition:'No asset acquisition requested',attributeScope:'Public semantic/resource attributes only; executable attributes and input values excluded',timeScope:'Non-atomic capture interval; the page is not frozen',closedRoots:'Closed Shadow DOM is not observable; its presence cannot be counted.'};
    const raw={schema:'nous-capture-fidelity',version:1,captureEngine:'Nous Content',captureEngineVersion:'2.4',capturedAt:new Date().toISOString(),sourcePageUrl:source,documents:[],resources:[],timing:[],diagnostics};
    let characters=0,total=0,roots=0;const scopes=[],accepted=[],seen=new WeakSet(),ids=new WeakMap();
    const omit=(reason,count=1)=>{diagnostics.complete=false;diagnostics.omitted[reason]=(diagnostics.omitted[reason]||0)+count;};
    const push=(list,value)=>{const length=JSON.stringify(value).length;if(characters+length>L.characters){omit('source-size-limit');return false;}characters+=length;list.push(value);return true;};
    const id=node=>{if(!ids.has(node))ids.set(node,'s'+(++total));return ids.get(node);};
    function addDocument(page,parentId='',frame=null){
      if(seen.has(page))return;if(raw.documents.length>=L.documents){omit('document-limit');return;}seen.add(page);
      const address=/^about:(?:blank|srcdoc)$/.test(page.URL)?page.URL:url(page.URL,source)||source,record={id:'d'+(raw.documents.length+1),url:address,baseUrl:url(page.baseURI,address)||address,canonicalUrl:url(privacy.canonical(page),address),readiness:page.readyState,parentFrame:parentId,sourceElement:frame?text(privacy.selector(frame)):'html',nodes:[],metadata:[],structured:[]};raw.documents.push(record);scopes.push({page,root:page.documentElement,parent:'',record,depth:0});
      try{for(const entry of (page.defaultView?.performance?.getEntriesByType('resource')||[]).slice(0,2500)){
        const address=url(entry.name,record.baseUrl);if(!address||privacy.session(address))continue;
        if(!push(raw.timing,{documentId:record.id,url:address,initiatorType:text(entry.initiatorType||''),startTime:Number(entry.startTime)||0,duration:Number(entry.duration)||0,transferSize:Number.isFinite(entry.transferSize)?entry.transferSize:null,contentType:text(entry.contentType||''),meaning:'Browser recorded a resource; response bytes and rendering are unverified'}))break;
      }}catch(error){diagnostics.errors.push({stage:'timing',documentId:record.id,message:text(error.message).slice(0,200)});diagnostics.complete=false;}
    }
    addDocument(doc);let visited=0;
    while(scopes.length){
      aborted(signal);const task=scopes.pop(),{page,root,parent,record,depth}=task;if(!root)continue;
      if(depth>64){omit('tree-depth-limit');continue;}
      if(++visited>L.nodes){omit('node-limit',scopes.length+1);break;}
      if(visited%100===0){await yieldNow();aborted(signal);}
      if(root.nodeType===3){
        const el=root.parentElement;if(!el||!root.data.trim()||!privacy.access(root,true))continue;
        accepted.push(root);const value=text(root.data),item={id:id(root),parentId:parent,kind:'text',value:value.slice(0,L.text),visible:true};if(value.length>L.text)omit('text-length-limit');push(record.nodes,item);continue;
      }
      if(root.nodeType!==1)continue;
      if(!privacy.access(root,false)){diagnostics.omitted['private-or-inspector-region']=(diagnostics.omitted['private-or-inspector-region']||0)+1;continue;}
      const tag=root.localName,elementId=id(root),visible=privacy.access(root,true),values={};
      if(tag==='meta'&&secret.test(root.getAttribute('name')||root.getAttribute('property')||'')){diagnostics.omitted['sensitive-metadata']=(diagnostics.omitted['sensitive-metadata']||0)+1;continue;}
      accepted.push(root);
      for(const attr of Array.from(root.attributes||[]))if(attrs.has(attr.name)&&!secret.test(attr.name)&&attr.value.length<4000){
        if(['href','src','data-src','data-original','poster','permalink','data-permalink'].includes(attr.name)){const value=url(attr.value,record.baseUrl);if(value&&!privacy.session(value))values[attr.name]=value;}
        else if(!secret.test(attr.name==='name'||attr.name==='property'?attr.value:''))values[attr.name]=text(attr.value).slice(0,500);
      }
      if(!push(record.nodes,{id:elementId,parentId:parent,kind:'element',tag,attributes:values,visible,sourceElement:text(privacy.selector(root)).slice(0,2000)}))continue;
      if(tag==='meta'&&record.metadata.length<L.metadata&&!secret.test(root.getAttribute('name')||root.getAttribute('property')||''))push(record.metadata,{nodeId:elementId,name:text(root.getAttribute('property')||root.getAttribute('name')||root.getAttribute('http-equiv')||'meta'),value:text(root.getAttribute('content')||'').slice(0,8192)});
      if(tag==='script'){
        if(/^application\/ld\+json(?:;|$)/i.test(root.getAttribute('type')||'')){
          if(record.structured.length>=L.metadata){omit('structured-count-limit');continue;}const value=root.textContent||'';
          if(value.length>L.structured){omit('structured-size-limit');push(record.structured,{nodeId:elementId,status:'oversized',message:'JSON-LD exceeds preservation limit; not read into capture'});}
          else try{push(record.structured,{nodeId:elementId,status:'parsed',data:clean(JSON.parse(value))});}catch(error){push(record.structured,{nodeId:elementId,status:'malformed',characters:value.length,error:'Malformed JSON-LD; text excluded because privacy cannot be validated'});diagnostics.unsupported.push({documentId:record.id,nodeId:elementId,reason:'Malformed structured metadata excluded with its size/reason; privacy unverified'});diagnostics.complete=false;}
        }
        continue;
      }
      if(['style','noscript','canvas','object','embed','template'].includes(tag)){if(['template','object','embed','canvas'].includes(tag)){diagnostics.unsupported.push({documentId:record.id,nodeId:elementId,reason:tag+' body not preserved; exposed resource declarations remain in inventory'});diagnostics.complete=false;}continue;}
      if(tag==='iframe'||tag==='frame'){
        let child;try{child=root.contentDocument;}catch{}
        if(child?.documentElement&&privacy.access(child.documentElement,false))addDocument(child,record.id,root);
        else{diagnostics.unavailable.push({documentId:record.id,nodeId:elementId,url:values.src||'',reason:'Frame contents inaccessible, protected or not loaded; no request made'});diagnostics.complete=false;}
        continue;
      }
      if(root.shadowRoot){if(++roots<=L.roots){const children=Array.from(root.shadowRoot.childNodes);for(let i=children.length-1;i>=0;i--)scopes.push({page,root:children[i],parent:elementId,record,depth:depth+1});}else omit('shadow-root-limit');}
      const children=Array.from(root.childNodes||[]);for(let i=children.length-1;i>=0;i--)scopes.push({page,root:children[i],parent:elementId,record,depth:depth+1});
    }
    raw.resources=(config.resources||[]).filter(r=>r.category!=='Authenticated-session infrastructure'&&!privacy.session(r.value||'')).slice(0,2500).map(r=>({recordId:r.id}));
    privacy.begin();for(let i=0;i<accepted.length;i++){if(i%100===0){await yieldNow();aborted(signal);}const node=accepted[i];if(!node.isConnected||!privacy.access(node,node.nodeType===3))throw Error('Source privacy or visibility changed during capture; draft discarded.');}
    for(const key of ['errors','unsupported','unavailable']){raw.diagnostics[key+'Count']=diagnostics[key].length;if(diagnostics[key].length>64){raw.diagnostics[key]=diagnostics[key].slice(0,64);omit(key+'-sample-limit');}}
    raw.completedAt=new Date().toISOString();raw.diagnostics.nodes=visited;raw.diagnostics.characters=characters;raw.diagnostics.resourceCount=raw.resources.length;
    aborted(signal);privacy.begin();if(!privacy.access(doc.documentElement,false)||context.url!==doc.URL&&context.url!==context.sourceUrl)throw Error('Source boundary changed during capture; preserved draft was discarded.');
    return clean(raw);
  }
  return {capture,limits:L};
}

function nousFidelityInterpreters(){
  const version='1.0.0';
  const module=(id,run)=>({id,version,run});
  return [
    module('article',async ctx=>{for(const row of ctx.original)if(row.kind!=='resource'&&row.kind!=='link'&&row.kind!=='json-ld'&&!ctx.thread(row)){ctx.put(row,'article','Saved rendered/declared observation');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.kind==='text'&&node.visible&&!ctx.covered(doc,node)){const value=node.value.trim();if(value)ctx.put(ctx.record(doc,node,'rendered-text',value,'Primary page content'),'article','Preserved rendered text node; semantics unverified');await ctx.cooperate();}
    }),
    module('conversations',async ctx=>{for(const row of ctx.original)if(ctx.thread(row)){ctx.put(row,'conversations','Saved semantic container/field and parent relationship; public availability unverified');await ctx.cooperate();}}),
    module('links',async ctx=>{
      for(const row of ctx.original)if(row.kind==='link'){const origin=ctx.sourceNode(row);ctx.put({...row,...(origin?{surroundingContext:ctx.context(origin.doc,origin.node)}:{}),linkScope:ctx.scope(row.href||row.permalink,row.sourceDocumentUrl)},'links','Saved hyperlink and rendered text');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.tag==='a'&&node.attributes.href&&!ctx.hasReference(node.attributes.href,node.sourceElement)){ctx.put({...ctx.record(doc,node,'link',ctx.text(doc,node)||node.attributes.href,'External references'),href:node.attributes.href,linkScope:ctx.scope(node.attributes.href,doc.url),surroundingContext:ctx.context(doc,node)},'links','Preserved anchor, text and surrounding node context');await ctx.cooperate();}
      await ctx.resources(['Links'],'links');
    }),
    module('images',ctx=>ctx.resources(['Images'],'images')),
    module('media',async ctx=>{
      await ctx.resources(['Video','Audio'],'media');
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.tag==='video'||node.tag==='audio'){
        const refs=ctx.descendants(doc,node).filter(n=>n.tag==='source').map(n=>n.attributes.src||n.attributes['data-src']).concat([node.attributes.src,node.attributes['data-src']]).filter(Boolean);
        if(!refs.length)ctx.unavailable({type:node.tag==='video'?'Video':'Audio',sourceElement:node.sourceElement,sourceDocumentUrl:doc.url,state:'playback-may-be-required',reason:'No media URL exposed in this captured element. Playback might expose one later; this is not established and replay cannot obtain it.'});
      }
    }),
    module('fonts',ctx=>ctx.resources(['Styles'],'fonts',r=>r.font)),
    module('structured-metadata',async ctx=>{
      for(const row of ctx.original)if(row.kind==='json-ld'){ctx.put(row,'structured-metadata','Saved JSON-LD declaration');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const item of doc.structured||[]){const node=doc.nodes.find(n=>n.id===item.nodeId);if(item.status!=='parsed'){ctx.unsupported({documentId:doc.id,nodeId:item.nodeId,reason:item.error||item.message||item.status});continue;}
        const types=Array.isArray(item.data)?item.data.map(v=>v?.['@type']):[item.data?.['@type']],known=types.some(t=>/Article|NewsArticle|BlogPosting|VideoObject|ImageObject|AudioObject|DiscussionForumPosting|Comment|WebPage|Organization|Person|BreadcrumbList/i.test(String(t)));
        if(!known)ctx.unsupported({documentId:doc.id,nodeId:item.nodeId,reason:'Unfamiliar JSON-LD type retained in original snapshot for future interpretation'});
        if(!ctx.hasStructured(doc,node))ctx.put({...ctx.record(doc,node||{id:item.nodeId},'json-ld','Preserved page-declared structured metadata','Metadata'),structured:item.data,availability:'declared'},'structured-metadata','Preserved parsed JSON-LD; declarations are not verified facts');
      }
    }),
    module('embedded-resources',async ctx=>{await ctx.resources(['Frames','Scripts','Styles','Network','Metadata'],'embedded-resources',r=>!r.font);
      for(const item of ctx.raw.diagnostics?.unavailable||[])ctx.unavailable({...item,state:'inaccessible'});
    }),
    module('attribution',async ctx=>{
      for(const row of ctx.rows){await ctx.cooperate();row.attribution=row.attribution||{classification:'Unknown ownership',confidence:'low',explanation:'Preserved evidence does not establish ownership or relevance to the page subject.',evidence:[],subject:null};row.attribution.subject=null;
        if(row.kind==='resource')row.originRelation=ctx.scope(row.value,row.sourcePageUrl);
      }
    })
  ];
}

function createNousFidelity(options){
  const {win,privacy}=options,preservation=nousFidelityPreservation(options),SCHEMA='nous-capture-fidelity',VERSION=1;
  const hash=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}const first=(h>>>0).toString(36);h=2166136261;for(const c of Array.from(String(value)).reverse()){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return first+'-'+(h>>>0).toString(36);};
  const copy=value=>JSON.parse(JSON.stringify(value)),clean=value=>privacy.sanitize(value),now=()=>new Date().toISOString();
  const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const v of Object.values(value))freeze(v);}return value;};
  const bounded=value=>{const serialized=JSON.stringify(value);if(serialized.length>800000)throw Error('Preserved source exceeds 800,000 characters.');return clean(JSON.parse(serialized));};
  function validate(value){
    const raw=bounded(value);if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid preserved capture');
    if(raw.schema!==SCHEMA||raw.version!==VERSION)return raw;
    if(!Array.isArray(raw.documents)||raw.documents.length>12||!Array.isArray(raw.resources)||raw.resources.length>2500||!Array.isArray(raw.timing)||raw.timing.length>2500)throw Error('Invalid preserved capture structure');
    let count=0;const allowedAttributes=nousFidelityAttributes(),documents=new Set();for(const doc of raw.documents){
      if(typeof doc.id!=='string'||documents.has(doc.id)||!Array.isArray(doc.nodes)||!Array.isArray(doc.structured)||!Array.isArray(doc.metadata))throw Error('Invalid preserved document');documents.add(doc.id);
      const ids=new Set();for(const n of doc.nodes){if(++count>10000||!n||typeof n.id!=='string'||ids.has(n.id)||!['element','text'].includes(n.kind)||n.parentId&&!ids.has(n.parentId))throw Error('Invalid preserved DOM graph');ids.add(n.id);
        if(n.kind==='element'&&(!/^[a-z][a-z0-9:_-]{0,100}$/i.test(n.tag)||!n.attributes||typeof n.attributes!=='object'))throw Error('Invalid preserved element');
        if(n.kind==='element'&&Object.entries(n.attributes).some(([name,v])=>!allowedAttributes.has(name)||typeof v!=='string'||v.length>4000))throw Error('Unsupported preserved attribute');
        if(n.kind==='text'&&typeof n.value!=='string')throw Error('Invalid preserved text');
      }
    }return raw;
  }
  async function capture(context,config){const raw=await preservation.capture(context,config);raw.id='fidelity-'+hash(raw.sourcePageUrl+'|'+raw.capturedAt+'|'+JSON.stringify(raw.documents));return validate(raw);}
  async function interpret(capture,config={}){
    const original=clean(copy(capture.records||[])),raw=freeze(validate(capture.fidelity||{schema:SCHEMA,version:VERSION,id:'legacy-'+capture.id,sourcePageUrl:capture.sourcePageUrl,capturedAt:capture.capturedAt,documents:[],timing:[],resources:[],diagnostics:{complete:false,omitted:{'source-not-preserved':1},unsupported:[],unavailable:[],errors:[]}}));
    let operations=0;const cooperate=async()=>{if(config.signal?.aborted)throw new DOMException('Interpretation cancelled','AbortError');if(++operations%64===0)await new Promise(resolve=>win.setTimeout(resolve,0));};
    const unsupportedSchema=raw.schema!==SCHEMA||raw.version!==VERSION,diagnostics=!unsupportedSchema&&raw.diagnostics||{};
    /* Reinterpret direct preserved declarations as well as the original scanner
       inventory. This covers resources inserted after a discovery snapshot. */
    if(!unsupportedSchema){const parser=typeof createNousMedia==='function'?createNousMedia({window:win}):null,seen=new Set(original.filter(r=>r.kind==='resource').map(r=>r.type+'|'+r.value));for(const doc of raw.documents){const parents=new Map(doc.nodes.map(n=>[n.id,n]));for(const node of doc.nodes)if(node.kind==='element'){await cooperate();
      const attr=node.attributes,parent=parents.get(node.parentId),tag=node.tag;let type=tag==='img'?'Images':tag==='audio'||tag==='source'&&parent?.tag==='audio'?'Audio':tag==='video'||tag==='source'&&(parent?.tag==='video'||/^video\//i.test(attr.type||''))?'Video':tag==='iframe'||tag==='frame'?'Frames':tag==='script'?'Scripts':tag==='link'&&/stylesheet/.test(attr.rel||'')?'Styles':tag==='link'&&attr.as==='font'?'Styles':'';
      if(!type)continue;for(const key of ['src','data-src','data-original',...tag==='link'?['href']:[]]){const address=attr[key];if(!address||!/^https?:\/\//i.test(address)||privacy.session(address)||seen.has(type+'|'+address))continue;const described=type==='Video'?parser?.describe(address,doc.baseUrl,attr.type||'',true):null;if(type==='Video'&&!described)continue;seen.add(type+'|'+address);original.push(clean({id:'fi-resource-'+hash(capture.id+'|'+type+'|'+address),parentId:'',kind:'resource',category:['Video','Audio','Images'].includes(type)?'Media':'Background application resources',type,value:address,url:true,label:tag==='link'&&attr.as==='font'?'Font · preserved preload':'Preserved '+tag+' declaration',font:tag==='link'&&attr.as==='font'||undefined,...(described||{}),source:'Preserved DOM declaration',sourcePageUrl:capture.sourcePageUrl,sourceDocumentUrl:doc.url,sourceElement:node.sourceElement,capturedAt:capture.capturedAt,canonicalUrl:capture.canonicalUrl||'',availability:'declared',attribution:{classification:'Preserved DOM reference',confidence:'medium',explanation:'A retained declaration, not proof of ownership, acquisition or playback.',evidence:[doc.id+':'+node.id],subject:null}}));}
    }}}
    const registry=options.interpreters||nousFidelityInterpreters(),rows=[],inventory=[],resourceIds=new Set(),byId=new Map(),errors=[],unsupported=[],unavailable=[],versions={},references=new Set(original.filter(r=>r.href).map(r=>r.href+'|'+r.sourceElement));
    const documentList=unsupportedSchema?[]:raw.documents||[],coverage=new Map();for(const row of original)if(row.kind!=='resource'&&row.sourceElement&&row.value){const key=row.sourceDocumentUrl+'|'+row.sourceElement;if(!coverage.has(key))coverage.set(key,[]);coverage.get(key).push(row.value.replace(/\s+/g,' ').trim());}
    const docs=new Map(documentList.map(d=>[d.id,{nodes:new Map(d.nodes.map(n=>[n.id,n])),children:new Map()}]));
    for(const doc of documentList)for(const n of doc.nodes){const d=docs.get(doc.id);if(!d.children.has(n.parentId))d.children.set(n.parentId,[]);d.children.get(n.parentId).push(n);}
    const descendants=(doc,node)=>{const result=[],queue=[node];for(let i=0;i<queue.length&&i<10000;i++)for(const n of docs.get(doc.id).children.get(queue[i].id)||[]){result.push(n);queue.push(n);}return result;};
    const scope=(value,base)=>{try{return new URL(value,base).origin===new URL(base).origin?'same-origin':'external-origin';}catch{return 'unknown-origin';}};
    const text=(doc,node)=>[node,...descendants(doc,node)].filter(n=>n.kind==='text').map(n=>n.value).join('').trim().slice(0,20000);
    const record=(doc,node,kind,value,category)=>({id:'fi-'+hash(capture.id+'|'+doc.id+'|'+node.id+'|'+kind),parentId:'',kind,category,value,sourcePageUrl:capture.sourcePageUrl,canonicalUrl:capture.canonicalUrl||'',sourceDocumentUrl:doc.url,capturedAt:capture.capturedAt,sourceElement:node.sourceElement||node.id,sourceNodeId:node.id,sourceParentNodeId:node.parentId||'',sourceDocumentId:doc.id,permalink:'',availability:node.visible?'visible':'declared',attribution:{classification:'Preserved source observation',confidence:'medium',explanation:'Derived locally from captured structure; semantics and ownership are unverified.',evidence:[doc.id+':'+node.id],subject:null}});
    const covered=(doc,node)=>{let current=node,steps=0;while(current&&steps++<64){if((coverage.get(doc.url+'|'+current.sourceElement)||[]).some(value=>value.includes(node.value.replace(/\s+/g,' ').trim())))return true;current=docs.get(doc.id).nodes.get(current.parentId);}return false;};
    function put(row,interpreter,method){
      if(row.category==='Authenticated-session infrastructure'||row.kind==='resource'&&privacy.session(row.value||''))return;
      const value=clean({...row,interpreter:{id:interpreter,version:versions[interpreter]||'unknown'},interpretationMethod:method,originalCaptureId:capture.id,attribution:row.attribution?{...row.attribution,subject:null}:undefined});
      if(!byId.has(value.id)){if(rows.length>=6000){if(!unsupported.some(x=>x.reason==='Interpretation record limit'))unsupported.push({reason:'Interpretation record limit'});return;}byId.set(value.id,value);rows.push(value);}
    }
    async function resources(types,interpreter,predicate=()=>true){for(const row of original)if(row.kind==='resource'&&types.includes(row.type)&&predicate(row)){await cooperate();
      if(row.category==='Authenticated-session infrastructure'||privacy.session(row.value||''))continue;
      if(row.type==='Metadata'){if(!original.some(r=>r.kind!=='resource'&&r.value===row.value))put({...row,kind:'metadata',category:'Metadata'},interpreter,'Saved metadata declaration');continue;}
      put(row,interpreter,'Preserved resource discovery and its original provenance');if(resourceIds.has(row.id))continue;resourceIds.add(row.id);
      const source=row.source||'',isMedia=['Video','Audio'].includes(row.type),candidate=!!row.declaration||/Embedded URL|Player configuration|Embedded JSON|Data JSON/i.test(source),recorded=/Performance API/i.test(source)||!!row.observed;
      const state=row.protectedMedia?'protected':row.mediaKind==='segment'?'supporting-segment':row.mediaKind==='player'?'embedded-player':row.manifest?'streaming-manifest':candidate?'candidate':recorded?'browser-recorded':'declared-reference';
      const url=typeof row.value==='string'&&/^https?:\/\//i.test(row.value)?row.value:'';
      inventory.push({recordId:row.id,type:row.type,url,label:row.label||'',mediaKind:row.mediaKind||'',delivery:row.mediaKind==='player'?'embedded-player':row.manifest?'streaming-manifest':row.mediaKind==='segment'?'supporting-segment':['Video','Audio'].includes(row.type)?'direct-file-candidate':'resource-reference',format:row.format||'',font:!!row.font,state,confirmation:candidate||!url?'inferred':'confirmed-reference',downloadVerified:false,acquisition:'not-acquired',originRelation:scope(url,row.sourcePageUrl),sourcePageUrl:row.sourcePageUrl,sourceDocumentUrl:row.sourceDocumentUrl,capturedAt:row.capturedAt,evidence:row.mediaEvidence||[{source:row.source,sourceElement:row.sourceElement}],explanation:isMedia?'URL/declaration evidence only; downloadability, current access, codec and playback are unverified.':recorded?'Browser recorded a request; bytes and rendering are unverified.':'A saved declaration confirms a reference, not ownership, acquisition or rendering.'});
    }}
    const ctx={cooperate,sourceNode:row=>{for(const doc of documentList)if(doc.url===row.sourceDocumentUrl){const node=doc.nodes.find(n=>n.sourceElement===row.sourceElement);if(node)return {doc,node};}return null;},raw,original,rows,record,put,resources,scope,text,descendants,context:(doc,node)=>{const d=docs.get(doc.id),siblings=d.children.get(node.parentId)||[node],index=siblings.findIndex(n=>n.id===node.id),near=siblings.slice(Math.max(0,index-2),index+3);return near.map(n=>n.kind==='text'?n.value:text(doc,n).slice(0,200)).join(' ').slice(0,500);},covered,thread:r=>['post','comment','author','community','score','body','post-title','profile-description'].includes(r.kind)||r.category==='User-generated content',hasReference:(href,selector)=>references.has(href+'|'+selector),hasStructured:(doc,node)=>original.some(r=>r.kind==='json-ld'&&r.sourceDocumentUrl===doc.url&&r.sourceElement===node?.sourceElement),unsupported:v=>unsupported.push(clean(v)),unavailable:v=>unavailable.push(clean(v))};
    for(const interpreter of registry){if(config.signal?.aborted)throw new DOMException('Interpretation cancelled','AbortError');if(!interpreter?.id||typeof interpreter.version!=='string'||typeof interpreter.run!=='function')throw Error('Invalid compiled interpreter');versions[interpreter.id]=interpreter.version;try{if(!unsupportedSchema)await interpreter.run(ctx);else if(interpreter.id==='article')for(const row of original)put(row,'article','Original observations only; preserved source schema unsupported');}catch(error){if(error.name==='AbortError')throw error;errors.push({interpreter:interpreter.id,message:privacy.redactText(error.message).slice(0,200)});}await new Promise(resolve=>win.setTimeout(resolve,0));}
    if(unsupportedSchema)unsupported.push({reason:'Unsupported preserved schema/version retained unchanged; original observations only'});
    const ids=new Set(rows.map(r=>r.id));for(const row of rows)if(row.parentId&&!ids.has(row.parentId)){row.parentStatus='unavailable';row.unresolvedParent=row.parentId;}
    const origins={};for(const r of inventory)try{const origin=new URL(r.url).origin;origins[origin]=(origins[origin]||0)+1;}catch{}
    const report={scope:'Preserved observations only; no current page access or requests',sourceSchema:{schema:raw.schema,version:raw.version},interpreterVersions:versions,resourcesDiscovered:inventory.length,confirmedReferences:inventory.filter(r=>r.confirmation==='confirmed-reference').length,inferredCandidates:inventory.filter(r=>r.confirmation==='inferred').length,confirmationMeaning:'A confirmed reference is not a verified download, acquired file, ownership or rendered asset',contentRecords:rows.filter(r=>r.kind!=='resource').length,origins,acquiredFiles:[],successfullyAcquiredFiles:0,unavailable,unsupported:[...(diagnostics.unsupported||[]),...unsupported],errors:[...(diagnostics.errors||[]),...errors],omitted:{...(diagnostics.omitted||{}),...original.some(r=>r.kind==='resource'&&r.category==='Authenticated-session infrastructure')?{'private-or-session-resource':original.filter(r=>r.kind==='resource'&&r.category==='Authenticated-session infrastructure').length}:{}},complete:!!diagnostics.complete&&capture.stats?.complete!==false&&!capture.omitted&&!unsupported.length&&!unavailable.length&&!errors.length,archiveComplete:false,originalExtraction:capture.stats||{},limitations:['No resource response bodies or binary assets acquired','Closed Shadow DOM and inaccessible frame contents are unavailable','Interpretation cannot recover information never captured']};
    const result=clean({schema:'nous-capture-interpretation',version:1,captureId:capture.id,sourceSnapshotId:raw.id||'',interpretedAt:now(),interpreterVersions:versions,records:rows,inventory,report});result.id='interpretation-'+hash(capture.id+JSON.stringify(versions)+JSON.stringify(rows)+JSON.stringify(inventory));return result;
  }
  return {capture,interpret,validate,limits:preservation.limits,version:VERSION};
}

async function nousCapturePackage(files,options={}){
  const win=options.window||globalThis,encoder=new win.TextEncoder(),chunks=[],directory=[];let offset=0,total=0;
  const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);table[n]=c;}
  const crc=async bytes=>{let value=0xffffffff;for(let i=0;i<bytes.length;i++){value=(value>>>8)^table[(value^bytes[i])&255];if(i&&i%65536===0){await new Promise(resolve=>win.setTimeout(resolve,0));if(options.signal?.aborted)throw new DOMException('Export cancelled','AbortError');}}return (value^0xffffffff)>>>0;};
  const header=(size,values)=>{const bytes=new Uint8Array(size),view=new DataView(bytes.buffer);for(const [at,value,width] of values)width===2?view.setUint16(at,value,true):view.setUint32(at,value,true);return bytes;};
  const manifest={schema:'nous-capture-package',version:1,createdAt:new Date().toISOString(),acquiredFiles:[],meaning:'Local capture data and readable exports; referenced remote assets were not downloaded',files:[]};
  for(const [name,value] of Object.entries(files)){
    if(options.signal?.aborted)throw new DOMException('Export cancelled','AbortError');
    if(!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(name))throw Error('Unsafe capture package filename');
    const bytes=encoder.encode(String(value));total+=bytes.length;if(total>8000000)throw Error('Capture ZIP exceeds the 8 MB local export limit. Select fewer captures.');
    let digest=null;if(win.crypto?.subtle)try{digest=Array.from(new Uint8Array(await win.crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}catch{}
    manifest.files.push({name,bytes:bytes.length,sha256:digest,checksumStatus:digest?'SHA-256':'SHA-256 unavailable; ZIP CRC-32 retained'});
  }
  const input={...files,'manifest.json':JSON.stringify(manifest,null,2)};
  for(const [name,value] of Object.entries(input)){
    if(options.signal?.aborted)throw new DOMException('Export cancelled','AbortError');
    const filename=encoder.encode(name),bytes=encoder.encode(String(value)),checksum=await crc(bytes);
    const local=header(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[14,checksum,4],[18,bytes.length,4],[22,bytes.length,4],[26,filename.length,2]]);
    const central=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[16,checksum,4],[20,bytes.length,4],[24,bytes.length,4],[28,filename.length,2],[42,offset,4]]);
    chunks.push(local,filename,bytes);directory.push(central,filename);offset+=local.length+filename.length+bytes.length;await new Promise(resolve=>win.setTimeout(resolve,0));
  }
  const count=Object.keys(input).length,size=directory.reduce((sum,b)=>sum+b.length,0),end=header(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,size,4],[16,offset,4]]);
  return new win.Blob([...chunks,...directory,end],{type:'application/zip'});
}

  let fidelityView='original';
  function fidelityCaptures(){const history=contentCore().history();return contentSelection==='combined'?history.captures:history.captures.filter(c=>c.id===contentSelection);}
  function fidelityRows(capture){return fidelityView==='original'?capture.records:capture.interpretations?.find(r=>r.id===fidelityView)?.records||capture.records;}
  function renderCaptureIntegrity(){
    const select=$('#fidelity-view'),chosen=fidelityCaptures(),capture=contentSelection!=='combined'&&chosen.length===1?chosen[0]:null;
    select.replaceChildren();const option=(value,label)=>{const el=document.createElement('option');el.value=value;el.textContent=label;select.append(el);};option('original','Original observations');
    for(const revision of capture?.interpretations||[])option(revision.id,'Interpreted · '+revision.interpretedAt);
    if(!Array.from(select.options).some(o=>o.value===fidelityView))fidelityView='original';select.value=fidelityView;select.disabled=!capture;
    $('#fidelity-interpret').disabled=!capture;$('#fidelity-source').disabled=!capture?.fidelity;$('#fidelity-elements').disabled=!capture?.fidelity||capture.fidelity.schema!=='nous-capture-fidelity'||capture.fidelity.version!==1;$('#fidelity-package').disabled=!chosen.length;
    const data=capture?contentCore().captureIntegrity(capture.id):{state:chosen.length?'collection':'not-saved',message:chosen.length?'Select one saved page for its source snapshot and interpretation history. ZIP includes all selected saved captures.':'Capture page to preserve accessible source structure and reinterpret it later.'};
    $('#fidelity-status').textContent=data.message;
    const detail=$('#fidelity-details');detail._report=data;if(detail.open)$('#fidelity-report').textContent=JSON.stringify(data,null,2);
  }
  async function downloadCapturePackage(){
    const ids=fidelityCaptures().map(c=>c.id);if(!ids.length){note('Choose saved captures before exporting a capture package.');return;}
    const button=$('#fidelity-package');button.disabled=true;try{const blob=await contentCore().capturePackage(ids,{signal:controller.signal});if(!closed)contentDownload(blob,'zip','nous-capture-package');}catch(error){if(!closed)note(error.message);}finally{if(!closed)renderCaptureIntegrity();}
  }
  function initializeFidelity(){
    on($('#fidelity-details'),'toggle',()=>{if($('#fidelity-details').open)$('#fidelity-report').textContent=JSON.stringify($('#fidelity-details')._report||{},null,2);});
    on($('#fidelity-view'),'change',()=>{fidelityView=$('#fidelity-view').value;contentLimit=60;renderContent();});
    on($('#fidelity-interpret'),'click',async()=>{const button=$('#fidelity-interpret');button.disabled=true;note('Interpreting saved source locally…');try{const result=await contentCore().interpretCapture(contentSelection,{signal:controller.signal});if(closed)return;fidelityView=result.id;refreshContentHistory();renderContent();note(result.report.errors.length?'Interpretation is partial; see Capture integrity.':contentCore().history().error||'Saved source interpreted. Original observations retained.');}catch(error){if(!closed)note(error.message);}finally{if(!closed)renderCaptureIntegrity();}});
    on($('#fidelity-source'),'click',()=>{const capture=fidelityCaptures()[0];if(capture?.fidelity)setSourcesView(true,true,{kind:'capture',text:JSON.stringify(capture.fidelity,null,2),url:capture.sourcePageUrl+' · preserved DOM data (not original response HTML)'});});
    on($('#fidelity-elements'),'click',()=>{const capture=fidelityCaptures()[0];if(capture?.fidelity)setElementsView(true,{snapshot:capture.fidelity});});
    on($('#fidelity-package'),'click',downloadCapturePackage);
  }
  /* NOUS_FIDELITY_MODULE_END */
  /* NOUS_CONTENT_MODULE_START */
function nousRedditAdapter(){
  const parent=el=>el.parentElement||el.getRootNode?.().host;
  const container=el=>{for(let node=parent(el);node;node=parent(node))if(node.matches?.('shreddit-post,shreddit-comment,.thing.link,.thing.comment,[data-testid="post-container"],[data-testid="comment"]'))return node;return null;};
  function address(value,doc){try{const url=new URL(value,doc.baseURI);return /(^|\.)reddit\.com$/i.test(url.hostname)&&/^\/(?:r\/[^/]+\/)?comments\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)?url.href:'';}catch{return '';}}
  const postId=value=>{try{return new URL(value).pathname.match(/\/comments\/([a-z0-9]+)/i)?.[1]||'';}catch{return '';}};
  return {
    name:'Reddit',
    matches:doc=>{try{return /(^|\.)reddit\.com$/i.test(new URL(doc.URL||doc.baseURI).hostname);}catch{return false;}},
    firstParty:host=>/(^|\.)(?:reddit\.com|redd\.it|redditstatic\.com|redditmedia\.com)$/i.test(host),
    restrictedDocument:doc=>/^\/(?:user|u)\/[^/]+\/(?:saved|hidden|upvoted|downvoted|history|settings)(?:\/|$)/i.test(new URL(doc.URL).pathname)||!!doc.querySelector('[data-community-type="private"],shreddit-subreddit-header[subreddit-type="private"]'),
    canonical(doc,declared){
      const current=address(doc.URL,doc);if(!current)return null;
      const valid=address(declared,doc);if(valid&&postId(valid)===postId(current))return {url:valid,declared,postIdentity:postId(current),confidence:'medium',explanation:'Declared Reddit canonical matches this rendered post; ownership and public availability are unverified.'};
      const og=address(doc.querySelector('meta[property="og:url"]')?.getAttribute('content'),doc);
      return {url:og&&postId(og)===postId(current)?og:current,declared,postIdentity:postId(current),confidence:og?'medium':'low',explanation:'Rejected an absent, homepage or different-post canonical. Used matching Open Graph/current document evidence without a request.'};
    },
    identity:el=>el.getAttribute('thingid')||el.getAttribute('data-fullname')||(/^t[13]_[\w]+$/.test(el.id)?el.id:''),
    parentIdentity:el=>el.getAttribute('parentid')||el.getAttribute('data-parent-id')||'',
    permalink(el,kind){
      if(!['post','comment'].includes(kind))return '';
      const doc=el.ownerDocument;
      for(const name of ['permalink','data-permalink','data-url']){const value=el.getAttribute(name);if(value){const url=address(value,doc);if(url)return url;}}
      for(const link of el.querySelectorAll('a[slot="created-timestamp"],a[slot="permalink"],a.bylink,a[data-testid="comment_timestamp"],a[rel~="bookmark"]')){
        if(container(link)!==el)continue;const url=address(link.getAttribute('href'),doc);if(url)return url;
      }
      const identity=this.identity(el),current=address(doc.URL,doc);
      if(kind==='comment'&&/^t1_[a-z0-9]+$/i.test(identity)&&current){
        const url=new URL(current),match=url.pathname.match(/^(.*\/comments\/[a-z0-9]+\/[^/]*\/)/i);
        if(match){url.pathname=match[1]+identity.slice(3)+'/';url.search='';url.hash='';return url.href;}
      }
      return '';
    },
    identify(el){
      if(el.matches('shreddit-comment,.thing.comment,[data-testid="comment"]'))return {kind:'comment',category:'User-generated content'};
      if(el.matches('shreddit-post,.thing.link,[data-testid="post-container"]'))return {kind:'post',category:'User-generated content'};
      return null;
    },
    field(el){
      if(el.closest('nav,[role="navigation"],button,[role="button"],.avatar,.profile-avatar,[slot*="avatar"]'))return null;
      const owner=container(el);
      if(owner&&el.matches('a.author,a[slot="authorName"],a[slot="commentAuthorLink"],a[data-testid="comment_author_link"],.tagline a[href*="/user/"]'))return 'author';
      if(owner&&el.matches('a[href*="/r/"]')&&!/\/comments\//.test(el.getAttribute('href')||''))return 'community';
      if(owner&&el.matches('.score,[slot="score"],[data-testid="score"],faceplate-number'))return 'score';
      if(owner&&el.matches('[slot="title"],.title,[data-testid="post-title"]'))return 'post-title';
      if(owner&&el.matches('[slot="comment"],[slot="text-body"],.usertext-body,[data-testid="comment-body"],[data-testid="post-content"]'))return 'body';
      if(el.matches('[data-testid="profile-description"],[slot="profile-description"]'))return 'profile-description';
      return null;
    }
  };
}

function createNousContent(options={}){
  const C=['Primary page content','User-generated content','Navigation','Metadata','Media','External references','Advertisements','Interface elements','Background application resources','Authenticated-session infrastructure','Unknown or unattributed resources'];
  let sanitizeWarnings=new Set();
  const TECH=new Set(C.slice(8)), KEY='__nous_content_captures_v2';
  const MAX={nodes:15000,records:3000,chars:600000,text:20000,frames:20,roots:64};
  const secret=/^_*(?:awsaccesskeyid|googleaccessid|hdnts|hdntl|clientsecret|client_secret|jwt(?:token)?|samlresponse|sso[_-]?token|code[_-]?verifier|requestverificationtoken|cf[_-]?(?:clearance|authorization)|gclid|fbclid|msclkid|dclid|twclid|yclid|mc_eid|ga|gid|x[-_]?(?:csrf|xsrf).*|access[_-]?token|refresh[_-]?token|id[_-]?token|token|auth|auth[_-]?token|oauth[_-]?token|authenticity[_-]?token|authorization|nonce|api[_-]?key|csrf.*|xsrf.*|session.*|.*sessionid|sid|phpsessid|jsessionid|cookie|password|passwd|secret|signature|sig|policy|key-pair-id|x-amz-.+|x-goog-.+|chat[_-]?id|conversation[_-]?id|sync[_-]?(?:id|token|guid)|sse[_-]?token|private[_-]?chat.*)$/i;
  const sessionURL=/^(?:https?:\/\/[^/]+)?\/(?:api\/(?:v\d+\/)?|backend-api\/)?(?:chats?|conversations?|messages?|sync|sessions?|oauth|auth|login|logout|modmail|inbox|account|settings)(?:[/?#]|$)|[?&#](?:access_token|sessionid|csrf|sync_token|conversation_id)=/i;
  const normalize=value=>String(value??'').replace(/\s+/g,' ').trim();
  const hash=value=>{let n=2166136261;for(const char of String(value)){n^=char.charCodeAt(0);n=Math.imul(n,16777619);}return (n>>>0).toString(36);};
  const technical=record=>TECH.has(record.category)||record.kind==='resource';
  function safeURL(value,base){if(typeof value!=='string'||!value.trim())return '';try{const url=new URL(value,base);return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}}
  function publicLink(value,base){try{if(typeof value!=='string'||!value.trim())return '';const url=new URL(value,base);return /^(https?:|mailto:|tel:|ftp:)$/i.test(url.protocol)?url.href:'';}catch{return '';}}
  function decodedKey(value){let key=String(value);for(let pass=0;pass<4;pass++){try{const next=decodeURIComponent(key.replace(/\+/g,' '));if(next===key)break;key=next;}catch{break;}}return key;}
  const sensitiveKey=key=>secret.test(decodedKey(key))||/(?:^|[._-])(?:session[-_]?token|csrf[-_]?token|auth[-_]?token)(?:$|[._-])/i.test(decodedKey(key));
  function encodedValue(value,clean,depth=0){
    let decoded=value,layers=0;
    for(;layers<5;layers++){
      if(/^(?:https?|ftp):\/\/|^\/[^/]/i.test(decoded)||/^[{[]/.test(decoded)){
        let result=decoded;
        if(/^[{[]/.test(decoded)){if(decoded.length>200000)return '[REDACTED oversized nested value]';try{const data=JSON.parse(decoded),safe=sanitize(data);if(JSON.stringify(safe)!==JSON.stringify(data))result=JSON.stringify(safe);}catch{return value;}}
        else result=clean(decoded,depth+1);
        if(result===decoded)return value;for(let pass=0;pass<layers;pass++)result=encodeURIComponent(result);return result;
      }
      try{const next=decodeURIComponent(decoded);if(next===decoded)return value;decoded=next;}catch{return value;}
    }
    return /(?:token|secret|signature|session|authorization)/i.test(decoded)?'[REDACTED nested value]':value;
  }
  function redactURL(value,session=false,depth=0){
    if(depth>6)return '[REDACTED nested value]';
    let text=String(value).replace(/^((?:https?|ftp):\/\/)[^/@\s]+@/i,'$1');
    const privateContext=session||sessionURL.test(text);
    text=text.replace(/([?&#;])([^=&#;\s]+)=([^&#;\s"'<>]*)/g,(all,separator,key,part)=>{
      const decoded=decodedKey(key);
      if(sensitiveKey(decoded)||(privateContext&&/^(?:id|thread|thread_id|uuid|device|device_id|client|conversation|chat|channel|channel_id|room_id|sync|user|user_id|username|email|uid|client_id|code|state|_id)$/i.test(decoded)))return separator+key+'=[REDACTED]';
      const inner=encodedValue(part,(value,nested)=>redactURL(value,privateContext,nested),depth);
      return inner===part?all:separator+key+'='+inner;
    });
    if(privateContext)text=text.replace(/(\/(?:chats?|conversations?|sessions?|messages?|inbox|modmail|sync|tokens?|account|settings|oauth|auth|login|logout))(?:\/[^?#]*)?/gi,'$1/[REDACTED]');
    return text;
  }
  function redactText(value,session=false){
    let text=String(value);
    if(/^[{[]/.test(text)&&text.length<=200000){try{const data=JSON.parse(text),clean=sanitize(data);if(JSON.stringify(clean)!==JSON.stringify(data))text=JSON.stringify(clean);}catch{}}
    text=text.replace(/\b(?:https?|ftp)%[^\s<>"']+/gi,value=>encodedValue(value,(url,depth)=>redactURL(url,session,depth)));
    return redactURL(text.replace(/(?:https?|ftp):\/\/[^\s<>"']+/gi,url=>redactURL(url,session))
      .replace(/\bBearer\s+[A-Za-z0-9._~+\/-]+/gi,'Bearer [REDACTED]')
      .replace(/\b(?:Authorization|Proxy-Authorization)\s*:\s*(?:Basic|Token)\s+[A-Za-z0-9+/=._-]+/gi,'Authorization: [REDACTED]')
      .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\b/g,'[REDACTED]')
      .replace(/\b(access[_ -]?token|refresh[_ -]?token|api[_ -]?key|csrf[_ -]?token|session[_ -]?id)(\s*[:=]\s*)["']?[^\s"'<>&]+/gi,(_,name,separator)=>name+separator+'[REDACTED]'),session);
  }
  function sanitize(value,key='',session=false,depth=0){
    if(depth>64){sanitizeWarnings.add('structured-depth-limit');return '[Depth limit]';}
    if(sensitiveKey(key)||session&&depth>1&&/^(?:id|thread_id|device_id|channel_id|room_id|client_id|user_id|username|email|uid)$/i.test(decodedKey(key)))return '[REDACTED]';
    if(typeof value==='string')return /^(?:blob:|data:(?:video\/|audio\/|application\/(?:x-mpegurl|vnd\.apple\.mpegurl|dash\+xml)))/i.test(value)?'[REDACTED session/inline media URL]':redactText(value,session);
    if(Array.isArray(value)){if(value.length>20000)sanitizeWarnings.add('structured-array-limit');return value.slice(0,20000).map(item=>sanitize(item,'',session,depth+1));}
    if(value&&typeof value==='object'){
      const result={};
      for(const [name,item] of Object.entries(value))if(!['__proto__','constructor','prototype'].includes(name))result[name]=sanitize(item,name,session,depth+1);
      return result;
    }
    return value;
  }
  function localModificationData(value){
    if(!value)return null;
    if(value.schema!=='nous-live-workspace'||value.version!==1||typeof value.workspaceId!=='string'||value.workspaceId.length>120||value.scope!=='locally-modified-live-dom'||!Number.isInteger(value.changes)||value.changes<1||value.changes>1000000)throw Error('Invalid live modification provenance');
    return {schema:'nous-live-workspace',version:1,workspaceId:value.workspaceId,revision:Math.max(0,Math.min(1000000000,Number(value.revision)||0)),scope:value.scope,changes:value.changes,priorEdits:!!value.priorEdits,historyAvailable:!!value.historyAvailable,notice:'Captured after local Nous edits; this is not an unmodified original page.'};
  }
  function cleanRecord(record){
    const session=record.category===C[9], cleaned=sanitize(record,'',session);
    if(session&&record.kind==='resource'&&!/^https?:/i.test(record.value||''))cleaned.value='[REDACTED]';
    if(session){cleaned.sourceElement='[REDACTED session selector]';cleaned.observations=[];if(cleaned.captures)cleaned.captures=cleaned.captures.map(item=>({sourcePageUrl:redactURL(item.sourcePageUrl||'',true),capturedAt:item.capturedAt,sourceElement:'[REDACTED]'}));if(cleaned.attribution)cleaned.attribution.evidence=[];}
    if(record.privatePage){for(const key of ['sourcePageUrl','sourceDocumentUrl','canonicalUrl','permalink']){try{cleaned[key]=new URL(record[key]||record.sourcePageUrl).origin+'/[REDACTED]';}catch{cleaned[key]='[REDACTED]';}}}
    if(session)for(const key of ['value','sourcePageUrl','canonicalUrl','permalink'])if(typeof cleaned[key]==='string')cleaned[key]=redactURL(cleaned[key],true);
    return cleaned;
  }
  const win=options.window||window, adapters=options.adapters||[];
  let entries=new Map(),nodeIds=new WeakMap(),siblingCache=new WeakMap(),indexedNodes=0,nextNode=0,context=null,pageKey='',active=false,live=true,destroyed=false;
  let observers=[],listeners=[],restores=[],timer=0,idle=0,dirty=new Set(),roots=new Set(),frameSeen=new Set(),frameWatching=new Set(),frameRemovers=new Map(),documentFrames=new WeakMap(),pass=0;
  let visibleCache=new WeakMap(),privateCache=new WeakMap(),styleCache=new WeakMap(),exclusionReason=new WeakMap(),depthCache=new WeakMap(),permalinkCache=new WeakMap(),canonicalCache=new WeakMap(),categoryCache=new WeakMap(),assistiveCache=new WeakMap(),loaded=false;
  let reservedIds=new Map(),ownerSlots=new WeakMap(),elementSlots=new WeakMap(),emittedFields=new WeakMap();
  let jobs=[],continuation=0,waiters=[],visited=new WeakSet(),nodeRecords=new WeakMap(),frameRecords=new WeakMap(),recordLimit=MAX.records,needsPrune=false,lastPublished=0;
  let resourceCache=null,resourceVersion=0,resourceIdentities=new Map(),resourceSerial=0,rowOrigins=new WeakMap(),exportRestrictions=new WeakMap();
  let truncations=new WeakMap();
  const clock=()=>win.performance?.now?.()??Date.now();
  let fidelityRuntime=null,fidelityRequest=null;
  let historyRevision=0,captureSerial=0,captures=[],limits={pages:10,records:5000,bytes:1500000},storageError='',lastStats={},lastUpdate={};
  let recordWrites=0,captureStatus={status:'not-saved',attempts:0,failures:0,code:'no-saved-captures',message:'Live observations are not saved automatically. Use Capture page to save this page.'};
  const now=()=>new Date().toISOString();
  const parent=el=>el?.parentElement||el?.getRootNode?.().host||null;
  const ours=el=>{for(let node=el;node;node=parent(node))if(node===options.host||node.id==='nous-bookmarklet')return true;return false;};
  const selector=el=>{
    const parts=[];let node=el;
    for(let depth=0;node?.nodeType===1&&depth<6;depth++,node=parent(node)){
      const tag=node.localName||'element';let part=tag;
      if(node.id&&/^[\w-]{1,80}$/.test(node.id)){parts.unshift(tag+'#'+node.id);break;}
      const owner=node.parentElement||(node.parentNode?.nodeType===11?node.parentNode:null);if(owner){if(!siblingCache.has(owner))siblingCache.set(owner,{indices:new WeakMap(),counts:new Map(),next:owner.firstElementChild});
        const cache=siblingCache.get(owner);
        while(cache.next&&!cache.indices.has(node)){if(indexedNodes++>=MAX.nodes){lastStats.limited=true;break;}const child=cache.next,count=(cache.counts.get(child.localName)||0)+1;cache.counts.set(child.localName,count);cache.indices.set(child,count);cache.next=child.nextElementSibling;}
        const index=siblingCache.get(owner).indices.get(node);if(index)part+=':nth-of-type('+index+')';else lastStats.selectorWarning='Some selectors omit sibling positions because indexing reached its bound.';}
      if(node.getRootNode?.().host)part='::shadow '+part;
      parts.unshift(part);
    }
    return parts.join(' > ');
  };
  function styleOf(el){if(!styleCache.has(el))styleCache.set(el,el.ownerDocument.defaultView?.getComputedStyle(el));return styleCache.get(el);}
  function privateRegion(el){
    if(!el)return false;
    if(privateCache.has(el))return privateCache.get(el);
    let value=false,baseDepth=0;const chain=[];
    for(let node=el;node;node=parent(node)){
      if(chain.length>=64){privateCache.set(el,true);exclusionReason.set(el,'ancestry');return true;}
      if(node!==el&&privateCache.has(node)){value=privateCache.get(node);baseDepth=depthCache.get(node)||0;if(exclusionReason.get(node)==='ancestry')exclusionReason.set(el,'ancestry');break;}
      chain.push(node);
      if(node.matches?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-private],[data-privacy="private"]')){value=true;break;}
      const label=[node.getAttribute?.('aria-label'),node.getAttribute?.('data-testid'),node.id,node.getAttribute?.('class')].filter(Boolean).join(' ');
      if(/(?:^|[\s_-])(?:private-chat|chat-drawer|chat-window|chat-container|direct-messages?|modmail|inbox|account-menu|login-form|session-info)(?:$|[\s_-])/i.test(label)){value=true;break;}
    }
    if(baseDepth+chain.length>64){privateCache.set(el,true);exclusionReason.set(el,'ancestry');return true;}
    for(let index=chain.length-1;index>=0;index--){const node=chain[index];depthCache.set(node,++baseDepth);privateCache.set(node,value);}return value;
  }
  function visible(el){
    if(visibleCache.has(el))return visibleCache.get(el);
    let value=false;for(const rect of el?.getClientRects?.()||[])if(rect.width>0&&rect.height>0){value=true;break;}
    if(value){
      const style=styleOf(el);
      if(style?.visibility==='hidden'||style?.visibility==='collapse')value=false;
      for(let node=el;value&&node;node=parent(node)){
        const css=styleOf(node);
        if(node.hasAttribute('hidden')||node.getAttribute('aria-hidden')==='true'||css&&(css.display==='none'||Number(css.opacity)===0||css.contentVisibility==='hidden'))value=false;
      }
    }
    visibleCache.set(el,value);return value;
  }
  function text(el){
    const walker=el.ownerDocument.createTreeWalker(el,4);let value='',visited=0,previousBlock=null;const includeAssistive=assistive(el),blocks='p,li,blockquote,pre,dt,dd,h1,h2,h3,h4,h5,h6,figcaption';
    for(let node=walker.nextNode();node&&visited++<2000;node=walker.nextNode()){
      const owner=node.parentElement;
      if(owner&&!ours(owner)&&!privateRegion(owner)&&visible(owner)&&(includeAssistive||!assistive(owner))&&!owner.closest('script,style,noscript,template')&&(!el.matches(blocks)||owner.closest(blocks)===el)){const block=owner.closest('p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,div,section');if(value&&block!==previousBlock&&!/\s$/.test(value))value+=' ';value+=node.nodeValue;previousBlock=block;}
      if(value.length>=MAX.text)break;
    }
    if(value.length>=MAX.text||visited>=2000){truncations.set(el,'Text limited to 20,000 characters or 2,000 text nodes');lastStats.limited=true;lastStats.textTruncated=(lastStats.textTruncated||0)+1;}
    return (el.localName==='pre'?value.trimEnd():normalize(value)).slice(0,MAX.text);
  }
  function protectedDocument(doc){
    return !!doc?.querySelector('main[data-access-blocked="true"],body[data-access-blocked="true"]')||/^(?:just a moment|access denied|attention required|verify (?:that )?you are human|security check|request blocked|robot check)(?:\b|\s*[.!…])/i.test(doc?.title?.trim()||'')&&!!doc?.querySelector('#challenge-form,#cf-challenge-running,#cf-challenge-stage');
  }
  function rejection(reason){lastStats.elementsRejected=(lastStats.elementsRejected||0)+1;const reasons=lastStats.rejections||(lastStats.rejections={});reasons[reason]=(reasons[reason]||0)+1;}
  function extractionError(error){lastStats.errors=(lastStats.errors||0)+1;lastStats.limited=true;lastStats.reasons?.add('extraction-error');const samples=lastStats.errorSamples||(lastStats.errorSamples=[]);if(samples.length<3)samples.push(redactText(String(error?.message||error)).slice(0,180));}
  function renderedFallback(el,frames,adapter){
    if(hasRecordedText(el)||el.childNodes.length===el.children.length)return;
    if(ours(el)||privateRegion(el)||assistive(el)||el.closest('head,script,style,noscript,template,canvas,iframe,object,svg title,svg desc'))return;
    for(let owner=parent(el);owner;owner=parent(owner))for(const id of nodeRecords.get(owner)||[]){const record=entries.get(id)?.record;if(record&&textKinds.has(record.kind)&&record.kind!=='text-fragment'&&record.extractionMethod!=='rendered-text-fallback')return;}
    const css=styleOf(el);if(css?.visibility==='hidden'||css?.visibility==='collapse')return;
    for(let owner=el;owner;owner=parent(owner)){const style=styleOf(owner);if(owner.hasAttribute('hidden')||owner.getAttribute('aria-hidden')==='true'||style&&(style.display==='none'||Number(style.opacity)===0||style.contentVisibility==='hidden'))return;}
    const parts=[],positions=[];let chars=0,index=0;
    for(const node of el.childNodes){
      if(index>=MAX.nodes||chars>=MAX.text){lastStats.limited=true;lastStats.reasons.add('fallback-text-limit');break;}
      const position=index++;if(node.nodeType!==3||!normalize(node.nodeValue.slice(0,MAX.text)))continue;
      lastStats.fallbackTextNodes=(lastStats.fallbackTextNodes||0)+1;
      const range=el.ownerDocument.createRange();let rendered=false;
      try{range.setStart(node,0);range.setEnd(node,Math.min(node.length,MAX.text));rendered=Array.from(range.getClientRects()).some(rect=>rect.width>0&&rect.height>0);}finally{range.detach?.();}
      if(!rendered)continue;if(node.nodeValue.length>MAX.text-chars){lastStats.limited=true;lastStats.reasons.add('fallback-text-limit');truncations.set(el,'Rendered text limited to 20,000 characters');}const value=node.nodeValue.slice(0,MAX.text-chars);parts.push(value);positions.push(position);chars+=value.length;
    }
    const value=normalize(parts.join(' '));if(value)make(el,'rendered-text',value,categoryOf(el,adapter),frames,{extractionMethod:'rendered-text-fallback',sourceTextNodes:positions,attribution:{classification:'Rendered text fallback',confidence:'medium',explanation:'Visible text-node ranges not covered by structured extraction. DOM provenance is retained; semantic meaning and authorship are unverified.',evidence:[selector(el)],subject:null}});
  }
  function fallbackVisible(el,positions){
    if(privateRegion(el)||ours(el)||assistive(el))return false;
    const css=styleOf(el);if(css?.visibility==='hidden'||css?.visibility==='collapse')return false;
    for(let owner=el;owner;owner=parent(owner)){const style=styleOf(owner);if(owner.hasAttribute('hidden')||owner.getAttribute('aria-hidden')==='true'||style&&(style.display==='none'||Number(style.opacity)===0||style.contentVisibility==='hidden'))return false;}
    for(let index=0;index<Math.min(positions?.length||0,MAX.nodes);index++){const node=el.childNodes[positions[index]];if(node?.nodeType===3&&normalize(node.nodeValue.slice(0,MAX.text))){const range=el.ownerDocument.createRange();try{range.setStart(node,0);range.setEnd(node,Math.min(node.length,MAX.text));if(Array.from(range.getClientRects()).some(rect=>rect.width>0&&rect.height>0))return true;}finally{range.detach?.();}}}return false;
  }
  function bodyHasContent(body){let count=0;for(let node=body.firstChild;node;node=node.nextSibling){if(++count>128)return true;if(node.nodeType===3?normalize(node.nodeValue.slice(0,MAX.text)):node.nodeType===1&&!ours(node)&&!node.matches('script,style,template,noscript'))return true;}return false;}
  function extractionDiagnostics(rows=[]){
    let characters=0,primaryCharacters=0,fallback=0,structured=0;
    for(const row of rows)if(textKinds.has(row.kind)&&row.category!==C[3]&&(row.availability==='visible'||row.availability==='assistive')){characters+=row.value.length;if(row.category!==C[2]&&row.category!==C[6]&&row.category!==C[7]&&row.availability==='visible')primaryCharacters+=row.value.length;if(row.extractionMethod==='rendered-text-fallback')fallback++;else structured++;}
    const doc=context?.doc,readiness={readyState:doc?.readyState||'unavailable',documentElement:!!doc?.documentElement,body:!!doc?.body,renderingContext:!!doc?.defaultView,hidden:!!doc?.hidden};
    const waiting=!!doc&&(!readiness.documentElement||!readiness.body||readiness.readyState==='loading');
    let state='rendered',message=characters+' rendered characters extracted.';
    if(lastStats.protectedPage){state='protected';message='An access challenge or blocked-page marker is present. Protected content was not read; use the website normally.';}
    else if(lastStats.restrictedPage){state='restricted';message='Private/session document excluded. No protected text was read.';}
    else if(!doc||!readiness.renderingContext){state='inaccessible';message='No accessible rendered document is available. Metadata or HTML source alone does not establish rendered content.';}
    else if(waiting){state='waiting-for-document';message='The document is still loading or has no body. Live observes readiness and inserted content; rescan after it renders.';}
    else if(!characters){const excluded=lastStats.hiddenContent||lastStats.restricted||lastStats.reasons?.has('inaccessible-frame');const body=doc.body,empty=body&&!bodyHasContent(body);state=empty?'empty-rendered-body':excluded?'excluded-content':'no-rendered-text';message=excluded&&!empty?'No rendered text passed the filters. Hidden/private regions or inaccessible frames were excluded.':empty?'The accessible body is empty at this observation. Dynamic content may arrive later; keep Live on or Rescan.':'Only metadata, structural elements or non-text media were found. No accessible rendered text was extracted; content may be unloaded or drawn outside the text DOM.';}
    else if(!primaryCharacters){state='interface-only';message='Rendered navigation/interface text was found, but no primary page text. Content may still be unloaded.';}
    if(fallback)message+=' Rendered-text fallback preserved '+fallback+' uncovered text element'+(fallback===1?'':'s')+'.';
    return {state,message,documentReadiness:readiness,elementsDiscovered:lastStats.nodes||0,elementsAccepted:lastStats.elementsAccepted||0,elementsRejected:lastStats.elementsRejected||0,rejectionReasons:{...lastStats.rejections},charactersExtracted:characters,primaryCharactersExtracted:primaryCharacters,method:fallback?(structured?'structured-dom + rendered-text-fallback':'rendered-text-fallback'):structured?'structured-dom':rows.some(row=>row.availability==='declared')?'declared-metadata-only':'none',fallbackTextNodes:lastStats.fallbackTextNodes||0,errors:lastStats.errors||0,errorSamples:lastStats.errorSamples||[],countsScope:'Current extraction pass; pruned descendants are not counted. Character totals describe retained rendered records.',capture:{...captureStatus,savedCaptures:captures.length},storageError};
  }
  function adapterFor(doc){return adapters.find(adapter=>adapter.matches(doc))||null;}
  function restrictedDocument(doc,url){
    const path=new URL(url).pathname;
    return /^\/(?:messages?|inbox|modmail|chats?|account|settings|login|oauth|notifications)(?:\/|$)/i.test(path)||!!doc?.querySelector('[data-private-page="true"],main[data-requires-auth],article[data-requires-auth],main[data-authenticated-content],html[data-private],body[data-private]')||!!(doc&&adapterFor(doc)?.restrictedDocument?.(doc));
  }
  function publicPageURL(url=context?.url||'',doc=context?.doc){
    try{return (restrictedDocument(doc,url)||doc?.URL&&restrictedDocument(doc,doc.URL))?new URL(url).origin+'/[REDACTED]':redactURL(url);}catch{return redactURL(url);}
  }
  function semantic(el,adapter){
    const special=adapter?.identify(el);if(special)return special;
    if(el.matches('[itemtype*="Comment"],.comment,[data-comment-id],[data-testid="comment"]'))return {kind:'comment',category:C[1]};
    if(el.matches('[data-post-id],.forum-post,.post-content'))return {kind:'post',category:C[1]};
    if(el.matches('article,[role="article"],[itemtype*="Article"]'))return {kind:'article',category:C[0]};
    if(el.matches('figure'))return {kind:'figure',category:C[4]};
    if(el.matches('nav,[role="navigation"]'))return {kind:'navigation',category:C[2]};
    if(el.matches('main,[role="main"]'))return {kind:'main',category:C[0]};
    if(el.matches('section,[role="region"]'))return {kind:'section',category:C[0]};
    return null;
  }
  function assistive(el){
    if(!assistiveCache.has(el)){
      const css=styleOf(el),label=String(el.className||'');
      assistiveCache.set(el,/\b(?:sr-only|screen-reader-text|visually-hidden|mw-visually-hidden)\b/i.test(label)||!!(css&&(css.clipPath==='inset(50%)'||/^rect\(0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?[, ]+0(?:px)?\)$/.test(css.clip||''))));
    }
    return assistiveCache.get(el);
  }
  function categoryOf(el,adapter){
    if(categoryCache.has(el))return categoryCache.get(el).category;
    const chain=[];let node=el,flags={ad:false,nav:false,ui:false,primary:false,ugc:false};
    while(node&&!categoryCache.has(node)&&chain.length<64){chain.push(node);node=parent(node);}
    if(node&&categoryCache.has(node))flags={...categoryCache.get(node)};
    for(const item of chain.reverse()){
      flags={...flags};const kind=semantic(item,adapter);
      if(item.matches('[data-ad],[data-ad-slot],[aria-label="Advertisement" i],.advertisement,.sponsored,.promotedlink,shreddit-ad-post,[data-promoted="true"],[is-promoted="true"]'))flags.ad=true;
      if(item.matches('nav,[role="navigation"],.navbox,.vector-toc,.toc'))flags.nav=true;
      if(item.matches('button,[role="button"],label,form,[role="dialog"],.mw-editsection,.vector-page-tools,.avatar,.profile-avatar')||assistive(item))flags.ui=true;
      if(kind&&['main','article','post','comment'].includes(kind.kind)){flags.primary=true;if(kind.category===C[1])flags.ugc=true;}
      if(!flags.primary&&item.matches('header,footer,aside,[role="banner"],[role="contentinfo"]'))flags.shell=true;
      flags.category=flags.ad?C[6]:flags.nav?C[2]:flags.ui?C[7]:flags.ugc?C[1]:flags.primary?C[0]:flags.shell?C[7]:C[0];categoryCache.set(item,flags);
    }
    return categoryCache.get(el)?.category||C[10];
  }
  function firstParty(host,doc){
    try{const site=new URL(doc.URL).hostname;return host===site||!!adapterFor(doc)?.firstParty?.(host)||/(^|\.)wikipedia\.org$/i.test(site)&&/(^|\.)(?:wikipedia\.org|wikimedia\.org|wikimediafoundation\.org)$/i.test(host);}catch{return false;}
  }
  function canonicalInfo(doc){
    if(!canonicalCache.has(doc)){
      const declared=safeURL(doc.querySelector('link[rel~="canonical"]')?.getAttribute('href'),doc.baseURI);
      canonicalCache.set(doc,adapterFor(doc)?.canonical?.(doc,declared)||{url:declared,declared,confidence:'medium',explanation:'Document-declared canonical; not independently verified.'});
    }
    const evidence=canonicalCache.get(doc);if(evidence.declared&&evidence.url!==evidence.declared)lastStats.reasons?.add('canonical-declaration-rejected');return evidence;
  }
  function canonical(doc){return canonicalInfo(doc).url||'';}
  function token(el){if(!nodeIds.has(el))nodeIds.set(el,new Map());return nodeIds.get(el);}
  function pageIdentity(value){try{const url=new URL(redactURL(value));url.hash='';return url.href;}catch{return redactURL(value);}}
  function idFor(el,kind){
    const ids=token(el),cached=ids.get(kind);
    const adapter=adapterFor(el.ownerDocument),frames=documentFrames.get(el.ownerDocument)||[];
    const evidence=adapter?canonicalInfo(el.ownerDocument):null,frameScope=frames.map(frame=>selector(frame)).join('|');
    const documentKey=evidence?.postIdentity?adapter.name+':post:'+evidence.postIdentity+'|'+frameScope:el.ownerDocument===context?.doc?pageKey:pageIdentity(el.ownerDocument.URL)+'|'+frameScope;
    let owner=el,scope='';
    while(owner){scope=adapter?.identity?.(owner)||owner.getAttribute?.('data-comment-id')||owner.getAttribute?.('data-post-id')||'';if(scope)break;owner=parent(owner);}
    const identity=scope+'|'+(adapter?.identity?.(el)||el.getAttribute?.('data-comment-id')||el.getAttribute?.('data-post-id')||el.id||selector(el)),identityKey=documentKey+'|'+identity+'|'+kind;
    if(cached?.key===identityKey&&(!reservedIds.has(cached.id)||reservedIds.get(cached.id)===el)){reservedIds.set(cached.id,el);return cached.id;}
    const key=documentKey+'|'+identity+'|'+kind,base='n-'+hash(key)+'-'+hash(key.split('').reverse().join(''));let id=base,suffix=0;
    while(reservedIds.has(id)&&reservedIds.get(id)!==el)id=base+'~'+(++suffix);
    if(suffix){lastStats.identityWarning='Ambiguous repeated DOM identifiers were disambiguated; identity across replacement is uncertain.';lastStats.reasons?.add('ambiguous-dom-identity');}
    reservedIds.set(id,el);ids.set(kind,{id,key:identityKey});return id;
  }
  function duplicateKey(el,kind,adapter,record){
    if(record.semanticIdentity)return '';
    let owner=parent(el);while(owner&&!adapter?.identity?.(owner))owner=parent(owner);if(!owner)return '';
    if(!elementSlots.has(el))elementSlots.set(el,new Map());const slots=elementSlots.get(el);
    if(!slots.has(kind)){if(!ownerSlots.has(owner))ownerSlots.set(owner,new Map());const counts=ownerSlots.get(owner),index=(counts.get(kind)||0)+1;counts.set(kind,index);slots.set(kind,index);}
    return JSON.stringify([record.sourceDocumentUrl,record.framePath,adapter.identity(owner),kind,slots.get(kind),record.category,record.value,record.permalink,record.href||'',record.property||'']);
  }
  function permalink(el){
    const doc=el.ownerDocument,adapter=adapterFor(doc),pending=[];let depth=0;
    if(el.matches?.('a[href]'))return safeURL(el.getAttribute('href'),doc.baseURI)||canonical(doc)||safeURL(doc.URL);
    for(let node=el;node&&depth++<32;node=parent(node)){
      if(permalinkCache.has(node)){const address=permalinkCache.get(node);for(const item of pending)permalinkCache.set(item,address);return address;}
      const info=semantic(node,adapter);if(!info)continue;pending.push(node);
      const platform=adapter?.permalink?.(node,info.kind);if(platform){for(const item of pending)permalinkCache.set(item,platform);return platform;}
      const links=node.querySelectorAll('a[rel~="bookmark"],a.bylink,a[slot="permalink"],a[data-testid="comment_timestamp"],a[itemprop="url"]');let address='';
      for(const link of Array.from(links).slice(0,40)){let owner=parent(link),steps=0;while(owner&&!semantic(owner,adapter)&&steps++<32)owner=parent(owner);if(owner===node){address=safeURL(link.getAttribute('href'),doc.baseURI);if(address)break;}}
      if(!address&&info.kind==='comment'&&node.id&&/^[\w-]{1,100}$/.test(node.id))address=safeURL('#'+node.id,doc.URL);
      if(address){for(const item of pending)permalinkCache.set(item,address);return address;}
    }
    const address=canonical(doc)||safeURL(doc.URL);for(const item of pending)permalinkCache.set(item,address);permalinkCache.set(el,address);return address;
  }
  function parentId(el,adapter){
    let depth=0;for(let node=parent(el);node&&depth++<64;node=parent(node)){const info=semantic(node,adapter);if(info)return idFor(node,info.kind);}
    return '';
  }
  function make(el,kind,value,category,frames=[],extra={}){
    const adapter=adapterFor(el.ownerDocument), capturedAt=lastStats.capturedAt||now();documentFrames.set(el.ownerDocument,frames);
    const record={id:idFor(el,kind),parentId:parentId(el,adapter),kind,category,value:String(value||'').slice(0,MAX.text),sourcePageUrl:context.url,canonicalUrl:canonical(el.ownerDocument),capturedAt,
      sourceDocumentUrl:el.ownerDocument.URL||context.url,framePath:frames.map(frame=>({sourceElement:selector(frame),sourceDocumentUrl:frame.ownerDocument.URL,href:safeURL(frame.getAttribute('src'),frame.ownerDocument.baseURI)})),sourceElement:selector(el),permalink:permalink(el),availability:'visible',
      attribution:{classification:'Rendered document content',confidence:'high',explanation:'Read from this rendered element; public availability and authorship are not independently verified.',evidence:[selector(el)],subject:null},...extra};
    record.extractionMethod=extra.extractionMethod||(kind==='availability'?'availability-diagnostic':record.availability==='declared'||kind==='page-title'?'declared-metadata':'structured-dom');
    if(!record.value&&kind!=='resource')return;
    if(truncations.has(el)||String(value||'').length>MAX.text){record.truncation=truncations.get(el)||'Value limited to 20,000 characters';lastStats.limited=true;lastStats.reasons.add('text-limit');}
    if(record.availability==='visible'&&assistive(el)){record.contextRole='accessibility';record.availability='assistive';}
    const previous=entries.get(record.id);
    const payload=record.value.length+(record.structured?JSON.stringify(record.structured).length:0),size=payload-(previous?.size||0);
    if(!previous&&entries.size>=recordLimit||lastStats.characters+size>MAX.chars){lastStats.omitted++;lastStats.limited=true;lastStats.reasons.add(entries.size>=recordLimit?'record-budget':'character-budget');return;}
    recordWrites++;lastStats.characters+=size;entries.set(record.id,{record,element:el,frames,size:payload,duplicateKey:duplicateKey(el,kind,adapter,record)});
    if(!nodeRecords.has(el))nodeRecords.set(el,new Set());nodeRecords.get(el).add(record.id);
    for(const frame of frames){if(!frameRecords.has(frame))frameRecords.set(frame,new Set());frameRecords.get(frame).add(record.id);}return record;
  }
  function hasFieldOwner(el,adapter){for(let node=parent(el);node;node=parent(node)){if(emittedFields.has(node))return true;if(semantic(node,adapter))break;}return false;}
  const textKinds=new Set(['text','text-fragment','rendered-text','heading','post-title','author','body','community','score','engagement','timestamp','caption','interface','link','microdata','profile-description']);
  function hasRecordedText(el,metadata=true){for(const id of nodeRecords.get(el)||[]){const kind=entries.get(id)?.record.kind;if(textKinds.has(kind)&&(metadata||kind!=='microdata'))return true;}return false;}
  function hasBlockOwner(el){
    if(assistive(el))return false;
    for(let node=parent(el);node;node=parent(node)){if(hasRecordedText(node,false))return true;if(semantic(node,adapterFor(el.ownerDocument)))break;}
    return false;
  }
  function changedTextScope(el){
    const adapter=adapterFor(el.ownerDocument);let scope=el;
    for(let node=el;node;node=parent(node)){if(node!==el&&semantic(node,adapter))break;if(hasRecordedText(node))scope=node;}
    return scope;
  }
  function inspect(el,frames,adapter){
    if(ours(el))return false;
    const info=semantic(el,adapter);
    if(privateRegion(el)){
      if(exclusionReason.get(el)==='ancestry'){lastStats.limited=true;make(el,'availability','DOM ancestry limit reached; content not read',C[10],frames,{availability:'unavailable'});return false;}
      if(!privateRegion(parent(el))){lastStats.restricted=(lastStats.restricted||0)+1;make(el,'availability','Restricted or session region excluded',C[9],frames,{availability:'restricted',attribution:{classification:'Session or private interface',confidence:'medium',explanation:'Private/session structural markers; text and form values were not read.',evidence:[selector(el)],subject:null}});}
      return false;
    }
    if(!visible(el)){
      const before=recordWrites;renderedFallback(el,frames,adapter);if(recordWrites>before)return true;
      lastStats.hidden++;if(!el.matches('html,head,body,meta,link,script,style,title,template,noscript'))lastStats.hiddenContent=(lastStats.hiddenContent||0)+1;
      if(info?.kind==='comment'||info?.kind==='post')make(el,info.kind,'Hidden '+info.kind+'; text not extracted',info.category,frames,{availability:'hidden'});
      const css=styleOf(el);
      return !el.hasAttribute('hidden')&&el.getAttribute('aria-hidden')!=='true'&&!!css&&css.display!=='none'&&Number(css.opacity)!==0&&css.contentVisibility!=='hidden';
    }
    const category=categoryOf(el,adapter), tag=el.localName;
    if(info)make(el,info.kind,el.getAttribute('aria-label')||info.kind,category,frames,{adapter:adapter?.name||'Generic',semanticIdentity:adapter?.identity?.(el)||'',declaredParent:adapter?.parentIdentity?.(el)||''});
    let field=adapter?.field(el)||'';
    if(!field&&el.matches('[itemprop="author"],.author,a[rel="author"]'))field='author';
    if(!field&&el.matches('[itemprop="interactionCount"],.engagement-count,[data-public-metric]'))field='engagement';
    if(!field&&el.matches('[itemprop="about"],.community-name,.category-name'))field='community';
    if(field){for(let ancestor=parent(el);ancestor;ancestor=parent(ancestor)){if(emittedFields.get(ancestor)===field||adapter?.field(ancestor)===field){field='';break;}if(semantic(ancestor,adapter))break;}}
    const authorContext=field!=='author'||category!==C[2]&&category!==C[7]&&!!parentId(el,adapter)&&!el.matches('button,[role="button"],img')&&!el.closest('.avatar,.profile-avatar,[slot*="avatar"]')&&!!text(el);
    if(field==='author'&&!authorContext)field='';
    if(field==='body'&&el.querySelector('p,li,blockquote,pre,h1,h2,h3,h4,h5,h6'))field='';
    if(field==='score'&&!/\d/.test(text(el)))field='';
    if(field){const value=text(el)||el.getAttribute('aria-label')||'';let fieldCategory=category;if(value){const profile=field==='author'&&el.localName==='a'?safeURL(el.getAttribute('href'),el.ownerDocument.baseURI):'';let username='';if(profile){try{const match=new URL(profile).pathname.match(/^\/(?:user|users|u)\/([^/]+)\/?$/);if(match)username=decodeURIComponent(match[1]);}catch{username='';}}if(make(el,field,value,fieldCategory,frames,field==='author'?{username,displayName:value,profileUrl:profile,href:profile}:{}))emittedFields.set(el,field);}}
    if(field){}
    else if(/^h[1-6]$/.test(tag))make(el,'heading',text(el),category,frames,{level:Number(tag[1])});
    else if(tag==='time')make(el,'timestamp',text(el)||el.getAttribute('datetime')||'',category,frames,{datetime:el.getAttribute('datetime')||''});
    else if(tag==='a'&&el.hasAttribute('href')){
      const href=publicLink(el.getAttribute('href'),el.ownerDocument.baseURI);
      if(href){const external=new URL(href).origin!==new URL(el.ownerDocument.URL).origin;make(el,'link',text(el)||el.getAttribute('aria-label')||href,category===C[0]&&external?C[5]:category,frames,{href,permalink:/^https?:/i.test(href)?href:canonical(el.ownerDocument)||safeURL(el.ownerDocument.URL)});}
    }else if(/^(img|video|audio)$/.test(tag)){
      const raw=el.currentSrc||el.getAttribute('src')||el.getAttribute('data-src')||el.querySelector?.('source[src]')?.getAttribute('src')||'';
      const href=safeURL(raw,el.ownerDocument.baseURI),caption=el.getAttribute('alt')||el.getAttribute('aria-label')||'';
      let availability='visible';if(tag==='img'&&!el.naturalWidth)availability=!el.currentSrc&&!el.getAttribute('src')&&el.getAttribute('data-src')?'unloaded':el.complete?'unavailable':'unloaded';
      make(el,'media',caption||href||tag,[C[6],C[7],C[2]].includes(category)?category:C[4],frames,{href,availability,mediaType:tag,caption,attribution:{classification:'Embedded media reference',confidence:'high',explanation:'The element references this URL; availability does not prove playback, rendering, identity or ownership.',evidence:[selector(el)],subject:null}});
    }else if(tag==='figcaption')make(el,'caption',text(el),C[4],frames);
    else if(/^(p|li|blockquote|pre|dt|dd)$/.test(tag))make(el,'text',text(el),category,frames);
    else if(/^(button|label)$/.test(tag)||el.getAttribute('role')==='button')make(el,'interface',text(el)||el.getAttribute('aria-label')||'',C[7],frames);
    else if(!field&&!info&&!hasFieldOwner(el,adapter)&&/^(div|span|section)$/.test(tag)&&!Array.from(el.children).some(child=>/^(div|section|article|p|ul|ol|li|h[1-6]|blockquote|pre|table|button)$/.test(child.localName))){
      const value=text(el);if(value&&!hasBlockOwner(el)&&el.parentElement?.children.length!==1)make(el,'text',value,category,frames);
      else if(value&&!el.children.length&&!hasBlockOwner(el))make(el,'text',value,category,frames);
    }
    if(/^(article|main|section|div)$/.test(tag)&&Array.from(el.children).some(child=>/^(p|div|section|article|ul|ol|h[1-6])$/.test(child.localName))){const direct=normalize(Array.from(el.childNodes).filter(node=>node.nodeType===3).map(node=>node.nodeValue).join(' '));if(direct)make(el,'text-fragment',direct,category,frames);}
    if(el.hasAttribute('itemprop')&&!field){const value=el.getAttribute('content')||text(el);if(value)make(el,'microdata',value,C[3],frames,{property:el.getAttribute('itemprop'),schemaType:el.closest('[itemscope]')?.getAttribute('itemtype')||''});}
    renderedFallback(el,frames,adapter);
    return true;
  }
  function metadata(doc,frames){
    const root=doc.documentElement;if(!root)return;
    make(doc.querySelector('title')||root,'page-title',doc.title||'No page title declared',C[3],frames,{availability:doc.title?'declared':'unavailable',attribution:{classification:'Page-declared title',confidence:'high',explanation:'Read from the document title; its claims are not independently verified.',evidence:['title'],subject:null}});
    const address=canonical(doc),canonicalEvidence=canonicalInfo(doc);if(address)make(doc.querySelector('link[rel~="canonical"]')||root,'canonical',address,C[3],frames,{availability:'declared',href:address,declaredCanonicalUrl:canonicalEvidence.declared,attribution:{classification:'Canonical URL evidence',confidence:canonicalEvidence.confidence,explanation:canonicalEvidence.explanation,evidence:['link[rel=canonical]'],subject:null}});
    let count=0;
    for(const el of doc.querySelectorAll('meta[name],meta[property],meta[itemprop],script[type="application/ld+json"]')){
      if(++count>200){lastStats.limited=true;lastStats.reasons.add('metadata-declaration-limit');break;}
      if(privateRegion(el))continue;
      if(el.localName==='meta'){
        const name=el.getAttribute('property')||el.getAttribute('name')||el.getAttribute('itemprop')||'';
        if(sensitiveKey(name))continue;
        const value=el.getAttribute('content')||'';if(value)make(el,'metadata',value,C[3],frames,{property:name,availability:'declared',attribution:{classification:'Page-declared metadata',confidence:'medium',explanation:'Declared by this document, not independently verified or assumed to be rendered.',evidence:[selector(el)],subject:null}});
      }else jobs.unshift({root:el,doc,frames,metadata:el});
    }
  }
  function readMetadata(el,frames){
    if(privateRegion(el))return;
    const raw=el.textContent||'';if(raw.length>200000){lastStats.limited=true;lastStats.reasons.add('metadata-size-limit');make(el,'availability','JSON-LD exceeds the metadata input limit',C[3],frames,{availability:'unavailable'});return;}
    let data;try{data=JSON.parse(raw);}catch{lastStats.malformed++;lastStats.limited=true;lastStats.reasons.add('malformed-metadata');make(el,'availability','Malformed JSON-LD; structured content unavailable',C[3],frames,{availability:'unavailable'});return;}
    const previous=sanitizeWarnings;sanitizeWarnings=new Set();const safe=sanitize(data,'',false,40),warnings=[...sanitizeWarnings];sanitizeWarnings=previous;
    if(warnings.length){lastStats.limited=true;for(const warning of warnings)lastStats.reasons.add(warning);}
    make(el,'json-ld',normalize(data?.headline||data?.name||'Page-declared JSON-LD'),C[3],frames,{availability:'declared',structured:safe,...(warnings.length?{truncation:warnings.join(', ')}:{}),attribution:{classification:'Page-declared JSON-LD',confidence:'medium',explanation:'Parsed as bounded data without execution; claims are not independently verified.',evidence:[selector(el)],subject:null}});
  }
  function inside(scope,entry){
    if(scope.nodeType===9&&entry.element.ownerDocument===scope)return true;
    for(let node=entry.element;node;node=parent(node))if(node===scope)return true;
    return entry.frames.some(frame=>frame===scope||scope.contains?.(frame));
  }
  function currentFrameContext(frames,doc){
    if(!frames?.length)return true;
    try{return frames.every(frame=>frame.isConnected)&&frames[frames.length-1].contentDocument===doc;}catch{return false;}
  }
  function watchRoot(root){
    if(!root)return;
    const tree=root.nodeType===9?root:root.getRootNode();root=tree.nodeType===9?tree.documentElement:tree;
    if(!active||!live||observers.some(item=>item.root===root)||observers.length>=MAX.roots)return;
    if(!win.MutationObserver){lastStats.watchWarning='Live DOM observation unavailable; use Rescan.';return;}
    const observer=new win.MutationObserver(changes=>{
      for(const change of changes)if(change.type==='childList'&&Array.from(change.addedNodes).concat(Array.from(change.removedNodes)).some(node=>node.nodeType===1)){siblingCache.delete(change.target);if(change.removedNodes.length)needsPrune=true;}
      for(const change of changes){if(ours(change.target))continue;resourceVersion++;if(/^(?:data-private(?:-page)?|data-privacy|data-requires-auth|data-authenticated-content|data-community-type|subreddit-type)$/.test(change.attributeName||'')){cancelWork();dirty.clear();dirty.add(context.doc);break;}let node=change.target.nodeType===1?change.target:change.target.parentElement;if(!node)continue;
        while(parent(node)&&!node.matches('article,section,div,span,p,li,blockquote,figure,img,video,audio,a,time,button,h1,h2,h3,shreddit-comment,shreddit-post,.comment,[data-comment-id]'))node=parent(node);
        node=changedTextScope(node);dirty.add(node);if(dirty.size>32){dirty.clear();dirty.add(context.doc);break;}
      }
      if(dirty.size)schedule();
    });
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','src','srcset','href','loading','datetime','content','slot','data-testid','data-private','data-private-page','data-privacy','data-requires-auth','data-authenticated-content','data-community-type','subreddit-type','name','property','itemprop','rel','role','aria-label','alt','title','thingid','data-fullname','parentid','data-parent-id','permalink','data-permalink','data-comment-id','data-post-id','post-id']});
    const loaded=event=>{const target=event.target;if(target?.matches?.('link[rel~="stylesheet"]')){dirty.add(target.ownerDocument);schedule();}else if(target?.matches?.('img,video,audio,source')&&!ours(target)&&!privateRegion(target)){dirty.add(target);schedule();}};
    root.addEventListener('load',loaded,true);root.addEventListener('error',loaded,true);
    observers.push({root,observer,removeLoad:()=>{root.removeEventListener('load',loaded,true);root.removeEventListener('error',loaded,true);}});
  }
  function walk(root,frames=[],depth=0){
    if(depth>6){lastStats.limited=true;lastStats.reasons.add('depth-limit');return;}
    const doc=root.ownerDocument||root,walker=doc.createTreeWalker(root,1);documentFrames.set(doc,frames);
    watchRoot(root.nodeType===9?root.documentElement:root);
    const cursor=root.nodeType===1?root:walker.nextNode();if(cursor)jobs.unshift({root,doc,walker,cursor,frames,depth,adapter:adapterFor(doc)});
  }
  function removeEntry(id){
    const item=entries.get(id);if(!item)return;entries.delete(id);lastStats.characters-=item.size||0;
    nodeRecords.get(item.element)?.delete(id);for(const frame of item.frames)frameRecords.get(frame)?.delete(id);
  }
  function invalidateScope(scope){
    const stack=[scope];let count=0;
    while(stack.length){
      const root=stack.pop(),doc=root.ownerDocument||root,walker=doc.createTreeWalker(root,1);let el=root.nodeType===1?root:walker.nextNode();
      while(el&&count++<MAX.nodes){
        emittedFields.delete(el);for(const id of nodeRecords.get(el)||[])removeEntry(id);
        if(el.shadowRoot)stack.push(el.shadowRoot);
        for(const id of frameRecords.get(el)||[])removeEntry(id);
        el=walker.nextNode();
      }
      if(count>=MAX.nodes){entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats.characters=0;lastStats.limited=true;lastStats.reasons.add('invalidation-limit');break;}
    }
  }
  function visit(el,job){
    if(visited.has(el))return false;visited.add(el);lastStats.nodes++;
    const before=recordWrites;let allowed=true;
    try{allowed=inspect(el,job.frames,job.adapter);}catch(error){extractionError(error);try{renderedFallback(el,job.frames,job.adapter);}catch{}}
    let reason='';if(!allowed||recordWrites===before)try{reason=ours(el)?'inspector':privateRegion(el)?exclusionReason.get(el)==='ancestry'?'ancestry-limit':'private-or-editable':!visible(el)&&recordWrites===before?'hidden-or-no-rendered-range':recordWrites===before?el.matches('script,style,template,noscript,head,meta,link,title')?'non-content-element':'no-owned-text-or-semantic-record':'';}catch{reason='element-inspection-error';}
    if(reason)rejection(reason);else lastStats.elementsAccepted=(lastStats.elementsAccepted||0)+1;
    if(allowed&&el.shadowRoot&&!roots.has(el.shadowRoot)){
      if(roots.size<MAX.roots){roots.add(el.shadowRoot);walk(el.shadowRoot,job.frames,job.depth+1);}
      else{lastStats.limited=true;lastStats.reasons.add('shadow-root-limit');}
    }
    if(allowed&&el.matches('iframe,frame')&&!frameSeen.has(el)){
      frameSeen.add(el);
      if(!visible(el)){make(el,'availability','Hidden embedded document; no content read',C[10],job.frames,{availability:'hidden'});return allowed;}
      if(frameSeen.size>MAX.frames||job.frames.length>=3){lastStats.limited=true;lastStats.reasons.add('frame-limit');make(el,'availability','Frame inspection limit reached; no content read',C[10],job.frames,{availability:'unavailable'});return allowed;}
      let child;try{child=el.contentDocument;}catch{}
      if(child?.documentElement&&(sessionURL.test(child.URL)||restrictedDocument(child,child.URL)||protectedDocument(child)))make(el,'availability','Session/private or protected frame excluded',C[9],job.frames,{availability:'restricted'});
      else if(child?.documentElement){documentFrames.set(child,[...job.frames,el]);metadata(child,[...job.frames,el]);walk(child,[...job.frames,el],job.depth+1);}
      else{lastStats.limited=true;lastStats.reasons.add('inaccessible-frame');make(el,'availability','Frame unavailable or restricted; no content read',C[10],job.frames,{availability:'restricted'});}
      if(active&&live&&!frameWatching.has(el)){frameWatching.add(el);const handler=()=>{dirty.add(el);needsPrune=true;schedule();};el.addEventListener('load',handler);frameRemovers.set(el,()=>el.removeEventListener('load',handler));}
    }
    return allowed;
  }
  function cancelWork(settle=false){
    if(continuation)win.clearTimeout(continuation);continuation=0;
    lastStats.pending=false;if(jobs.length){lastStats.limited=true;lastStats.complete=false;lastStats.status='paused';lastStats.reasons?.add('interrupted');}jobs=[];
    if(lastUpdate.stats)Object.assign(lastUpdate.stats,{pending:false,complete:!!lastStats.complete,status:lastStats.status,reasons:Array.from(lastStats.reasons||[])});
    if(settle){const pending=waiters;waiters=[];for(const resolve of pending)resolve(lastUpdate);}
  }
  function processJobs(){
    continuation=0;if(destroyed)return;
    let current;try{current=options.getContext();}catch{scan(true);return;}if(!current?.doc||current.doc!==context.doc||current.url!==context.url){scan(true);return;}
    privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();const checkedDocs=new Map();
    const start=clock();let count=0;
    while(jobs.length&&count<256&&(count===0||clock()-start<8)){
      if(lastStats.nodes>=MAX.nodes||entries.size>=recordLimit||lastStats.characters>=MAX.chars){
        lastStats.limited=true;lastStats.omitted++;lastStats.reasons.add(lastStats.nodes>=MAX.nodes?'node-budget':entries.size>=recordLimit?'record-budget':'character-budget');jobs=[];break;
      }
      const job=jobs[0];if(!currentFrameContext(job.frames,job.doc)||job.root.nodeType!==9&&!job.root.isConnected){jobs.shift();continue;}
      if(!checkedDocs.has(job.doc))checkedDocs.set(job.doc,restrictedDocument(job.doc,job.doc.URL)||protectedDocument(job.doc));
      if(checkedDocs.get(job.doc)){if(job.doc===context.doc){scan(true);return;}for(const id of frameRecords.get(job.frames[job.frames.length-1])||[])removeEntry(id);jobs=jobs.filter(item=>item.doc!==job.doc);lastStats.limited=true;lastStats.reasons.add('restricted-frame');continue;}
      if(job.metadata){jobs.shift();try{readMetadata(job.metadata,job.frames);}catch(error){extractionError(error);}count++;continue;}
      const el=job.cursor;if(!el){jobs.shift();continue;}
      const allowed=visit(el,job);count++;
      if(allowed)job.cursor=job.walker.nextNode();
      else{let next=job.walker.nextSibling();while(!next&&job.walker.parentNode())next=job.walker.nextSibling();job.cursor=next;}
      if(!job.cursor){const index=jobs.indexOf(job);if(index>=0)jobs.splice(index,1);}
    }
    lastStats.batches++;if(!jobs.length)lastStats.completedAt=now();lastStats.pending=jobs.length>0;lastStats.complete=!jobs.length&&!lastStats.limited&&!lastStats.incomplete;lastStats.status=jobs.length?'extracting':lastStats.complete?'complete':'partial';
    lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);
    if(lastStats.batches===1||!jobs.length||!lastUpdate.records?.length||clock()-lastPublished>=100){publish();lastPublished=clock();}
    lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);if(lastUpdate.stats)lastUpdate.stats.maxSliceMs=lastStats.maxSliceMs;
    if(jobs.length)continuation=win.setTimeout(processJobs,0);
    else{reservedIds=new Map(Array.from(entries,([id,item])=>[id,item.element]));if(dirty.size)schedule();else settleWaiters();}
    return lastUpdate;
  }
  function settleWaiters(){const pending=waiters;waiters=[];for(const resolve of pending)resolve(lastUpdate);}
  function whenIdle(){return jobs.length||dirty.size||timer||idle?new Promise(resolve=>waiters.push(resolve)):Promise.resolve(lastUpdate);}
  function graphCycles(rows,repair=false){
    const byId=new Map(rows.map(row=>[row.id,row])),done=new Set();let warnings=0;
    for(const row of rows){
      if(done.has(row.id))continue;const path=[],local=new Set();let node=row;
      while(node&&!done.has(node.id)){
        if(local.has(node.id)){
          if(!repair)return true;
          node.unresolvedParent=node.parentId;node.parentId='';node.parentStatus='cyclic-declaration';warnings++;break;
        }
        local.add(node.id);path.push(node.id);node=byId.get(node.parentId);
      }
      for(const id of path)done.add(id);
    }
    return repair?warnings:false;
  }
  function records(){
    const result=[],seen=new Map(),aliases=new Map();let duplicates=0;
    for(const {record,duplicateKey,element} of entries.values()){
      const key=record.semanticIdentity?JSON.stringify([record.kind,record.semanticIdentity,record.sourceDocumentUrl,record.framePath,record.value,record.permalink]):duplicateKey||record.id;
      const previous=seen.get(key);
      if(previous){duplicates++;previous.duplicateCount++;if(previous.observations.length<8)previous.observations.push({sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl});aliases.set(record.id,previous.id);}
      else{const copy={...record,duplicateCount:0,observations:[{sourceElement:record.sourceElement,sourceDocumentUrl:record.sourceDocumentUrl}]};rowOrigins.set(copy,element);seen.set(key,copy);result.push(copy);}
    }
    const identities=new Map(result.filter(row=>row.semanticIdentity).map(row=>[row.sourceDocumentUrl+'|'+row.semanticIdentity,row.id])),available=new Set(result.map(row=>row.id));
    for(const record of result){
      if(aliases.has(record.parentId))record.parentId=aliases.get(record.parentId);
      if(record.declaredParent){const declared=identities.get(record.sourceDocumentUrl+'|'+record.declaredParent);if(declared&&declared!==record.id){record.parentId=declared;record.parentStatus='resolved';}else{record.parentStatus='unavailable';record.unresolvedParent=record.declaredParent;}}
      if(record.parentId&&!available.has(record.parentId)){record.unresolvedParent=record.parentId;record.parentId='';record.parentStatus='unavailable';}
    }
    const cycles=graphCycles(result,true);
    lastStats.reasons?.delete('cyclic-parent-declaration');lastStats.reasons?.delete('unavailable-parent');
    lastStats.relationshipWarnings=result.filter(row=>row.parentStatus==='unavailable').length+cycles;
    lastStats.incomplete=lastStats.relationshipWarnings>0;
    if(cycles)lastStats.reasons?.add('cyclic-parent-declaration');
    if(lastStats.relationshipWarnings>cycles)lastStats.reasons?.add('unavailable-parent');
    lastStats.duplicates=duplicates;return result;
  }
  function disconnect(){
    cancelWork();
    for(const item of observers){item.observer.disconnect();item.removeLoad();}observers=[];
    for(const remove of frameRemovers.values())remove();frameRemovers.clear();
    for(const remove of listeners)remove();listeners=[];frameWatching.clear();
    for(const restore of restores)restore();restores=[];
    if(timer)win.clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;dirty.clear();
  }
  function bindNavigation(){
    if(!active||!live||!context?.doc)return;
    const page=context.doc.defaultView;if(!page)return;
    const change=()=>{dirty.add(context.doc);schedule();};
    for(const event of ['popstate','hashchange']){page.addEventListener(event,change);listeners.push(()=>page.removeEventListener(event,change));}
    for(const event of ['DOMContentLoaded','readystatechange']){page.document.addEventListener(event,change);listeners.push(()=>page.document.removeEventListener(event,change));}
    for(const event of ['load','pageshow','resize']){page.addEventListener(event,change);listeners.push(()=>page.removeEventListener(event,change));}
    for(const name of ['pushState','replaceState']){
      const original=page.history[name];function wrapped(...args){const result=Reflect.apply(original,this,args);if(active&&live&&!destroyed)change();return result;}
      try{page.history[name]=wrapped;restores.push(()=>{if(page.history[name]===wrapped)page.history[name]=original;});}catch{lastStats.watchWarning='History API observation unavailable; DOM events and Rescan remain available.';}
    }
    const visibility=()=>{if(page.document.hidden){cancelWork(true);for(const item of observers)item.observer.disconnect();if(timer)win.clearTimeout(timer);timer=0;if(idle&&win.cancelIdleCallback)win.cancelIdleCallback(idle);idle=0;}else{dirty.add(page.document);schedule();}};page.document.addEventListener('visibilitychange',visibility);listeners.push(()=>page.document.removeEventListener('visibilitychange',visibility));
  }
  function publish(){
    /* records() supplies fresh rows registered in rowOrigins; retain identity for export privacy rechecks. */
    const modifications=localModificationData(context?.liveWorkspace),extracted=records();if(modifications){for(const row of extracted)row.sourceState='locally-modified-live-dom';lastStats.localModifications=modifications;}else delete lastStats.localModifications;lastStats.restricted=extracted.reduce((count,record)=>count+(record.kind==='availability'&&record.category===C[9]&&record.availability==='restricted'?1+record.duplicateCount:0),0);
    const diagnostics=extractionDiagnostics(extracted);for(const reason of ['document-loading','no-rendered-text'])lastStats.reasons?.delete(reason);
    if(diagnostics.state==='waiting-for-document')lastStats.reasons?.add('document-loading');
    if(['no-rendered-text','excluded-content','interface-only'].includes(diagnostics.state))lastStats.reasons?.add('no-rendered-text');
    lastStats.complete=!lastStats.pending&&!lastStats.limited&&!lastStats.incomplete&&!lastStats.unavailable&&!lastStats.restrictedPage&&!lastStats.protectedPage&&!lastStats.reasons?.has('document-loading')&&!lastStats.reasons?.has('no-rendered-text');
    lastStats.status=lastStats.protectedPage?'protected':lastStats.restrictedPage?'restricted':lastStats.unavailable?'unavailable':lastStats.pending?'extracting':lastStats.complete?'complete':'partial';
    lastUpdate={records:extracted,stats:{...lastStats,diagnostics,reasons:Array.from(lastStats.reasons||[]),records:extracted.length,live:active&&live&&observers.length>0&&!context?.doc?.hidden},url:context?.url||'',canonicalUrl:context?.doc?canonical(context.doc):'',capturedAt:now()};options.onUpdate?.(lastUpdate);return lastUpdate;
  }
  function scan(full=true){
    if(destroyed)return lastUpdate;
    resourceCache=null;const start=clock();let next,contextError='';try{next=options.getContext();}catch(error){contextError=redactText(String(error.message||error)).slice(0,180);}
    if(!next?.doc){disconnect();context=next;entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats={nodes:0,characters:0,omitted:0,malformed:0,hidden:0,unavailable:true,complete:false,status:'unavailable',errorSamples:contextError?[contextError]:[],reasons:new Set([contextError?'context-access-error':'no-live-document'])};publish();cancelWork(true);return lastUpdate;}
    const changedPage=!context||context.doc!==next.doc||pageIdentity(context.url)!==pageIdentity(next.url);
    if(changedPage||context?.url!==next.url||Array.from(dirty).some(scope=>scope===next.doc||scope===next.doc.documentElement||scope===next.doc.head)||jobs.length)full=true;
    const previousIds=new Map(Array.from(entries,([id,item])=>[id,item.element]).filter(([,el])=>el.isConnected));
    let scopes=full?[next.doc]:Array.from(dirty);
    context=next;if(changedPage){nodeIds=new WeakMap();nextNode=0;resourceIdentities.clear();resourceSerial=0;}
    if(full){disconnect();entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();documentFrames=new WeakMap();siblingCache=new WeakMap();indexedNodes=0;pageKey=pageIdentity(publicPageURL(next.url,next.doc));ownerSlots=new WeakMap();elementSlots=new WeakMap();emittedFields=new WeakMap();}
    dirty.clear();cancelWork();reservedIds=changedPage?new Map():previousIds;
    observers=observers.filter(item=>{const doc=item.root.ownerDocument;const keep=(!item.root.host||item.root.host.isConnected)&&currentFrameContext(documentFrames.get(doc),doc);if(!keep){item.observer.disconnect();item.removeLoad();}return keep;});
    for(const [frame,remove] of frameRemovers)if(!frame.isConnected||!currentFrameContext(documentFrames.get(frame.ownerDocument),frame.ownerDocument)){for(const id of frameRecords.get(frame)||[])removeEntry(id);remove();frameRemovers.delete(frame);frameWatching.delete(frame);}
    if(needsPrune){for(const [id,entry] of entries)if(!entry.element.isConnected||!currentFrameContext(entry.frames,entry.element.ownerDocument))removeEntry(id);needsPrune=false;}
    visibleCache=new WeakMap();privateCache=new WeakMap();styleCache=new WeakMap();exclusionReason=new WeakMap();depthCache=new WeakMap();permalinkCache=new WeakMap();canonicalCache=new WeakMap();categoryCache=new WeakMap();assistiveCache=new WeakMap();truncations=new WeakMap();roots=new Set();frameSeen=new Set();visited=new WeakSet();
    const previous=lastStats;lastStats={capturedAt:now(),nodes:0,characters:Array.from(entries.values()).reduce((sum,item)=>sum+item.size,0),omitted:0,malformed:full?0:previous.malformed||0,hidden:0,limited:!full&&!!previous.limited,incremental:!full,revision:++pass,batches:0,maxSliceMs:0,pending:true,complete:false,status:'extracting',reasons:new Set(full?[]:previous.reasons||[])};
    loadHistory();recordLimit=Math.max(MAX.records,limits.records);
    if(restrictedDocument(next.doc,next.url)||protectedDocument(next.doc)){
      entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastStats.characters=0;lastStats.protectedPage=protectedDocument(next.doc);lastStats.restrictedPage=!lastStats.protectedPage;lastStats.pending=false;lastStats.status=lastStats.protectedPage?'protected':'restricted';lastStats.reasons.add(lastStats.protectedPage?'access-challenge':'restricted-page');if(next.doc.documentElement)make(next.doc.documentElement,'availability',lastStats.protectedPage?'Access challenge/protected page; content not read':'Session/private page excluded from content capture',C[9],[],{availability:'restricted',privatePage:true});publish();cancelWork(true);return lastUpdate;
    }
    /* Coalesce overlapping dirty scopes before invalidation. */
    scopes=scopes.filter((scope,index)=>!scopes.some((other,otherIndex)=>otherIndex!==index&&other!==scope&&inside(other,{element:scope,frames:documentFrames.get(scope.ownerDocument)||[]})));
    if(!full)for(const scope of scopes)invalidateScope(scope);
    for(const scope of scopes.slice().reverse()){
      const doc=scope.ownerDocument||scope,frames=documentFrames.get(doc)||[];if(!currentFrameContext(frames,doc))continue;
      if(scope.nodeType===9||scope===doc.documentElement||scope===doc.head)metadata(doc,frames);
      if(scope.isConnected||scope.nodeType===9)walk(scope,frames,0);
    }
    if(full){const main=next.doc.querySelector('main,[role="main"],article,.mw-parser-output');if(main)walk(main,[],0);bindNavigation();}
    const result=processJobs();lastStats.maxSliceMs=Math.max(lastStats.maxSliceMs,clock()-start);if(result?.stats)result.stats.maxSliceMs=lastStats.maxSliceMs;return result;
  }
  function schedule(){
    if(!active||!live||destroyed||timer||idle||context?.doc?.hidden||jobs.length)return;
    timer=win.setTimeout(()=>{timer=0;const run=()=>{idle=0;if(active&&live&&!destroyed)scan(false);};if(win.requestIdleCallback)idle=win.requestIdleCallback(run,{timeout:600});else run();},250);
  }
  function setActive(value){active=!!value;if(!active){disconnect();cancelWork(true);if(lastUpdate.stats)lastUpdate.stats.live=false;return;}scan(true);}
  function setLive(value){live=!!value;if(active){disconnect();scan(true);}return live;}
  function trackerResource(entry,value,nodes){
    if(!['Network','Scripts','Images'].includes(entry.type))return false;
    if(nodes.some(node=>node.localName==='a'&&visible(node)))return false;
    try{const url=new URL(value);return /(^|\.)(?:google-analytics\.com|doubleclick\.net|googletagmanager\.com)$|^(?:analytics|tracking|telemetry)\./i.test(url.hostname)||/^\/(?:(?:api|g)\/)?(?:collect|beacon|tracking|pixel)(?:[./_-]|$)/i.test(url.pathname);}catch{return false;}
  }
  function resourceRecords(resources,sourceContext=options.getContext()){
    const doc=sourceContext?.doc,url=sourceContext?.url||'',sourceURL=sourceContext?.resourceSourceUrl||url,capturedAt=now(),refs=new Map();let visited=0;
    if(active&&live&&resourceCache?.resources===resources&&resourceCache.doc===doc&&resourceCache.url===url&&resourceCache.sourceURL===sourceURL&&resourceCache.version===resourceVersion)return resourceCache.rows;
    visibleCache=new WeakMap();styleCache=new WeakMap();privateCache=new WeakMap();categoryCache=new WeakMap();assistiveCache=new WeakMap();
    if(url&&restrictedDocument(doc,url))return [];
    for(const {record,element} of entries.values())if(record.href&&element.isConnected){if(!refs.has(record.href))refs.set(record.href,[]);if(!refs.get(record.href).includes(element)&&refs.get(record.href).length<4)refs.get(record.href).push(element);}
    if(doc?.documentElement&&doc.createTreeWalker){
      const walker=doc.createTreeWalker(doc.documentElement,1);
      for(let el=walker.currentNode;el&&visited++<10000;el=walker.nextNode()){
        if(ours(el))continue;
        for(const name of ['src','href','poster','data-src']){
          const value=name==='href'?publicLink(el.getAttribute(name),doc.baseURI):safeURL(el.getAttribute(name),doc.baseURI);if(!value)continue;
          if(!refs.has(value))refs.set(value,[]);if(refs.get(value).length<4)refs.get(value).push(el);
        }
      }
    }
    const rows=resources.map((entry,index)=>{
      const value=entry.value||'',nodes=refs.get(value)||[],el=nodes.find(node=>visible(node)&&!privateRegion(node)&&![C[7],C[2]].includes(categoryOf(node,adapterFor(doc))))||nodes.find(node=>visible(node))||nodes[0],selectorValue=el?selector(el):entry.source||'',a=adapterFor(doc||{URL:url||'https://unknown.invalid'});
      let category=C[10],classification='Unknown ownership',confidence='low',explanation='No reliable content or ownership evidence; a URL or filename is not an identity.';
      if(entry.inline||/^blob:/i.test(value)||sessionURL.test(url)||el&&privateRegion(el)||sessionURL.test(value)||sensitiveKey(entry.label||'')||redactURL(value)!==value||/[?&#](?:[^=&#]*(?:token|signature|session|api[_-]?key)[^=&#]*)=/i.test(value)){category=C[9];classification='Session-shaped infrastructure';confidence='medium';explanation='Session/authentication-shaped endpoint or parameters; this does not establish a signed-in user or a page subject.';}
      else if(trackerResource(entry,value,nodes)||nodes.some(node=>categoryOf(node,a)===C[6])){category=C[6];classification='Advertising or analytics infrastructure';confidence='medium';explanation='Advertising markers or analytics-shaped URL; heuristic relationship, not subject attribution.';}
      else if(el){
        const group=categoryOf(el,a),interfaceMedia=/avatar|icon|community|logo/i.test([el.className,el.getAttribute('alt'),el.getAttribute('src')].join(' '));
        if(/^(script|link|style|meta)$/.test(el.localName)){const external=!firstParty(new URL(value,doc.baseURI).hostname,doc);category=external?C[5]:C[8];classification=external?'Third-party dependency':'First-party infrastructure';confidence='medium';explanation='A technical DOM declaration; hosting origin is not subject identity or authorship.';}
        else if(!visible(el)){category=C[10];classification='DOM declaration';confidence='high';explanation='Declared in the DOM, but its element is hidden or has no rendered box.';}
        else if(interfaceMedia||group===C[7]||group===C[2]){category=group===C[2]?C[2]:C[7];classification='Website/interface reference';confidence='medium';explanation='Interface, navigation, avatar or icon context; no subject identity or ownership is inferred.';}
        else if(!/^(script|link|meta)$/.test(el.localName)){category=el.localName==='a'?C[5]:C[4];classification='Directly embedded in page content';confidence='high';explanation='A rendered page element explicitly references the URL. Embedding does not establish authorship, ownership or identity.';}
      }
      if(category===C[10]&&classification==='Unknown ownership'&&/^https?:/i.test(value)){
        const external=!firstParty(new URL(value).hostname,doc||{URL:url});
        if(entry.type==='Network'||/Performance API/i.test(entry.source||'')){category=C[8];classification='Background network observation';explanation='Recorded by the browser timing API; no rendered content association or ownership is established.';}
        else if(/^(Scripts|Styles|Frames)$/.test(entry.type)){category=external?C[5]:C[8];classification=external?'Third-party dependency':'First-party infrastructure';confidence='medium';explanation=external?'Different-origin dependency; hostname does not establish identity or ownership.':'Website-associated declaration or known platform host; ownership and page-subject relevance are unverified.';}
      }
      if(entry.type==='Metadata'&&category!==C[9]){category=C[3];classification='Page-declared metadata';confidence='medium';explanation='Document metadata, not independently verified.';}
      if(sourceURL!==url)explanation+=' Resource snapshot belongs to a prior inspection URL; current references do not establish when it was requested.';
      const redacted=category===C[9]&&!/^https?:/i.test(value)?'[REDACTED]':redactURL(value,category===C[9]),urlRedacted=redacted!==value;
      const publicKey=publicPageURL(sourceURL,doc)+'|'+entry.type+'|'+redacted,base='resource-'+hash(publicKey)+'-'+hash(publicKey.split('').reverse().join(''));
      let id=base;if(urlRedacted){const originalKey=sourceURL+'|'+entry.type+'|'+value;if(!resourceIdentities.has(originalKey)){if(resourceIdentities.size>=20000)resourceIdentities.clear();resourceIdentities.set(originalKey,base+'~'+(++resourceSerial));}id=resourceIdentities.get(originalKey);}
      return cleanRecord({...entry,...(sourceContext?.liveWorkspace?{sourceState:'locally-modified-live-dom'}:{}),id,urlRedacted: urlRedacted||undefined,identityScope:urlRedacted?'inspection':undefined,parentId:'',kind:'resource',category,value,sourcePageUrl:sourceURL,referencePageUrl:sourceURL!==url?url:undefined,canonicalUrl:doc&&sourceURL===url?canonical(doc):'',capturedAt,sourceDocumentUrl:el?.ownerDocument.URL||url,sourceElement:selectorValue,permalink:'',availability:'recorded',attribution:{classification,confidence,explanation,evidence:nodes.map(selector),subject:null}});
    });
    if(active&&live)resourceCache={resources,doc,url,sourceURL,version:resourceVersion,rows};return rows;
  }
  function validLimits(input={}){
    const number=(key,fallback,min,max)=>Number.isFinite(Number(input[key]))?Math.round(Math.max(min,Math.min(max,Number(input[key])))):fallback;
    return {pages:number('pages',10,1,50),records:number('records',5000,10,20000),bytes:number('bytes',1500000,10000,4000000)};
  }
  function trimHistory(){
    while(captures.length>limits.pages)captures.shift();
    while(captures.reduce((sum,capture)=>sum+capture.records.length,0)>limits.records&&captures.length>1)captures.shift();
    if(captures[0]?.records.length>limits.records){captures[0].omitted=(captures[0].omitted||0)+captures[0].records.length-limits.records;captures[0].records=captures[0].records.slice(0,limits.records);}
    if(JSON.stringify(packedHistory()).length*2>limits.bytes&&captures.some(c=>c.interpretations?.length))captures=captures.map(c=>{
      if(!c.interpretations?.length)return c;const versions={...(c.stats?.interpretationRetention?.versions||{})};for(const run of c.interpretations)for(const [name,version]of Object.entries(run.interpreterVersions||{}))versions[name]=[...new Set([...(versions[name]||[]),version])].slice(-16);
      return {...c,interpretations:[],stats:{...c.stats,interpretationRetention:{omitted:(c.stats?.interpretationRetention?.omitted||0)+c.interpretations.length,versions,message:'Derived results evicted for storage; original source is retained when it fits.'}}};
    });
    while(JSON.stringify(packedHistory()).length*2>limits.bytes&&captures.length>1)captures.shift();
    if(captures.length&&JSON.stringify(packedHistory()).length*2>limits.bytes){
      const capture=captures[0],all=capture.records,originalOmitted=capture.omitted||0;let low=0,high=all.length;
      while(low<high){const middle=Math.ceil((low+high)/2);capture.records=all.slice(0,middle);capture.omitted=originalOmitted+all.length-middle;if(JSON.stringify(packedHistory()).length*2<=limits.bytes)low=middle;else high=middle-1;}
      capture.records=all.slice(0,low);capture.omitted=originalOmitted+all.length-low;
      if(JSON.stringify(packedHistory()).length*2>limits.bytes)captures=[];
    }
    for(const capture of captures)if(capture.omitted){capture.stats={...capture.stats,complete:false,limited:true,status:'partial',reasons:[...new Set([...(capture.stats?.reasons||[]),'capture-retention'])]};}
  }
  function packCaptures(input){
    return input.map(capture=>{
      const defaults={sourcePageUrl:capture.sourcePageUrl,canonicalUrl:capture.canonicalUrl,capturedAt:capture.capturedAt,sourceDocumentUrl:capture.sourcePageUrl},attributions=[],seen=new Map(),contexts=[],contextKeys=new Map();
      const rows=capture.records.map(record=>{
        const row={...record};for(const [key,value] of Object.entries(defaults))if(row[key]===value)delete row[key];
        if(row.attribution){const {evidence,...attribution}=row.attribution;if(!(evidence?.length===1&&evidence[0]===record.sourceElement))row.attributionEvidence=evidence||[];const value=JSON.stringify(attribution),key=seen.get(value)??attributions.length;if(!seen.has(value)){seen.set(value,key);attributions.push(attribution);}delete row.attribution;row.attributionRef=key;}
        if(primaryObservationOnly(record))delete row.observations;
        if(row.framePath?.length===0)delete row.framePath;if(row.duplicateCount===0)delete row.duplicateCount;
        const context={};for(const key of ['parentId','kind','category','availability','framePath','attributionRef','contextRole','observedAt'])if(row[key]!==undefined){context[key]=row[key];delete row[key];}
        const contextKey=JSON.stringify(context),contextRef=contextKeys.get(contextKey)??contexts.length;if(!contextKeys.has(contextKey)){contextKeys.set(contextKey,contextRef);contexts.push(context);}row.contextRef=contextRef;return row;
      });
      return {...capture,defaults,contexts,attributions,records:rows};
    });
  }
  function unpackCaptures(data){
    if(data.version===2)return data.captures;
    if(![3,4].includes(data.version))throw Error('Unsupported collection format');
    return data.captures.map(capture=>({...capture,records:capture.records.map(packed=>{
      if(packed.contextRef!==undefined&&(!Number.isInteger(packed.contextRef)||!capture.contexts?.[packed.contextRef]))throw Error('Invalid context reference');
      const {contextRef,...fields}=packed,row={...(capture.contexts?.[contextRef]||{}),...fields};
      if(!Number.isInteger(row.attributionRef)||!capture.attributions?.[row.attributionRef])throw Error('Invalid attribution reference');
      const {attributionRef,attributionEvidence,...record}=row;return {...capture.defaults,...record,attribution:{...capture.attributions[attributionRef],evidence:attributionEvidence||[record.sourceElement]}};
    })}));
  }
  function packedHistory(){return {version:captures.some(c=>c.fidelity||c.interpretations?.length)?4:3,limits,captures:packCaptures(captures)};}
  function loadHistory(){
    if(loaded)return;loaded=true;
    try{const raw=win.localStorage.getItem(KEY);if(!raw)return;if(raw.length>4000000)throw Error('Stored collection exceeds safety limit');const data=JSON.parse(raw);if(![2,3,4].includes(data.version)||!Array.isArray(data.captures))throw Error('Unsupported collection');limits=validLimits(data.limits);captures=validateCaptures(unpackCaptures(data));trimHistory();}
    catch(error){storageError='Saved captures could not be read: '+error.message;}
  }
  function persist(){historyRevision++;trimHistory();try{win.localStorage.setItem(KEY,JSON.stringify(packedHistory()));storageError='';}catch(error){storageError='Capture storage unavailable; export the collection before navigating: '+error.message;}}
  function validateCaptures(input){
    const result=[];
    for(const item of input.slice(-50)){
      if(!item||!safeURL(item.sourcePageUrl)||!Array.isArray(item.records)||!Number.isFinite(Date.parse(item.capturedAt)))throw Error('Invalid capture');
      const rows=[],ids=new Set();
      for(const record of item.records.slice(0,20000)){
        if(!record||!C.includes(record.category)||typeof record.value!=='string'||!safeURL(record.sourcePageUrl)||!Number.isFinite(Date.parse(record.capturedAt||item.capturedAt)))throw Error('Invalid capture record');
        if(String(record.id||'').length>150||String(record.parentId||'').length>150||String(record.kind||'').length>80||String(record.sourceElement||'').length>2000)throw Error('Record identifier or selector exceeds its safety limit');
        const recordId=String(record.id||'import-'+rows.length);if(ids.has(recordId))throw Error('Duplicate record IDs in collection');ids.add(recordId);
        if(record.structured){if(JSON.stringify(record.structured).length>200000)throw Error('Structured record exceeds its safety limit');const previousWarnings=sanitizeWarnings;sanitizeWarnings=new Set();sanitize(record.structured,'',false,40);const invalid=sanitizeWarnings.size;sanitizeWarnings=previousWarnings;if(invalid)throw Error('Structured metadata exceeds its nesting or array limit');}
        const bounded=sanitize(record);
        rows.push(cleanRecord({...bounded,id:recordId,parentId:String(record.parentId||'').slice(0,150),kind:String(record.kind||'imported'),truncation:record.value.length>MAX.text?'Imported value limited to 20,000 characters':record.truncation,category:record.category,value:record.value.slice(0,MAX.text),sourcePageUrl:record.sourcePageUrl,canonicalUrl:safeURL(record.canonicalUrl)||'',capturedAt:String(record.capturedAt||item.capturedAt).slice(0,50),sourceDocumentUrl:typeof record.sourceDocumentUrl==='string'?record.sourceDocumentUrl:record.sourcePageUrl,framePath:Array.isArray(record.framePath)?sanitize(record.framePath.slice(0,3)):[],sourceElement:String(record.sourceElement||''),permalink:safeURL(record.permalink)||'',href:publicLink(record.href)||'',attribution:{classification:String(record.attribution?.classification||'Imported; unverified').slice(0,200),confidence:['high','medium','low'].includes(record.attribution?.confidence)?record.attribution.confidence:'low',explanation:String(record.attribution?.explanation||'Imported observation; provenance not verified.').slice(0,2000),evidence:Array.isArray(record.attribution?.evidence)?sanitize(record.attribution.evidence.slice(0,20000)):[],subject:null},observations:Array.isArray(record.observations)?sanitize(record.observations.slice(0,20000)):[{sourceElement:record.sourceElement||'',sourceDocumentUrl:record.sourceDocumentUrl||record.sourcePageUrl}]}));
      }
      if(graphCycles(rows))throw Error('Cyclic parent relationships in collection');
      result.push({id:String(item.id||'capture-'+hash(item.sourcePageUrl+item.capturedAt)).slice(0,150),sourcePageUrl:redactURL(item.sourcePageUrl),canonicalUrl:redactURL(safeURL(item.canonicalUrl)||''),capturedAt:String(item.capturedAt||'').slice(0,50),stats:sanitize(item.stats||{complete:false,status:'unknown',reasons:['legacy-capture']}),...(item.localModifications?{localModifications:localModificationData(item.localModifications)}:{}),records:rows,omitted:Number(item.omitted)||0,...(item.fidelity?{fidelity:fidelityCore().validate(item.fidelity)}:{}),...(item.interpretations?{interpretations:validateInterpretations(item.interpretations,item.id,item)}:{})});
    }
    return result;
  }
  function refreshCaptureDiagnostics(){if(lastUpdate.stats){lastUpdate.stats.diagnostics=extractionDiagnostics(lastUpdate.records);options.onUpdate?.(lastUpdate);}}
  function captureFailure(code,message){captureStatus={...captureStatus,status:'failed',failures:captureStatus.failures+1,code,message:redactText(String(message)).slice(0,300),at:now()};refreshCaptureDiagnostics();return captureStatus;}
  function capture(resources=[],preserved=null){
    captureStatus={...captureStatus,attempts:captureStatus.attempts+1};
    try{return saveCapture(resources,preserved);}catch(error){captureFailure(error.code||'capture-error',error.message||error);throw error;}
  }
  function saveCapture(resources=[],preserved=null){
    const fail=(code,message)=>{const error=Error(message);error.code=code;throw error;};
    if(destroyed)throw Error('Inspector is closed');
    loadHistory();const snapshot=lastUpdate.records?lastUpdate:scan(true),capturedAt=now();privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();exportRestrictions=new WeakMap();
    if(jobs.length||dirty.size||timer||idle)fail('extraction-pending','Extraction or queued DOM changes are still progressing; wait for the current pass.');
    if(snapshot.stats?.unavailable||!context?.doc?.defaultView)fail('inaccessible-document','A live, accessible rendered document is required to capture content.');
    if(!safeURL(snapshot.url))fail('unsupported-source','Capture collections require an HTTP or HTTPS source page.');
    if(snapshot.stats?.protectedPage)fail('protected-document','An access challenge/protected page cannot be captured. Use the website normally; no restrictions are bypassed.');
    if(snapshot.stats?.restrictedPage||snapshot.records?.length&&snapshot.records.every(record=>record.category===C[9]))fail('restricted-document','Session/private pages cannot be captured.');
    if(snapshot.stats?.diagnostics?.state==='waiting-for-document'&&!snapshot.stats?.diagnostics?.charactersExtracted)fail('document-loading','The document has not rendered content yet. Keep Live on or rescan after it loads.');
    let current;try{current=options.getContext();}catch{fail('inaccessible-document','The current document is no longer accessible.');}
    if(current?.doc!==context.doc||current?.url!==snapshot.url)fail('source-changed','The source changed after extraction. Rescan the current page before capturing.');
    const captureId='capture-'+hash(redactURL(snapshot.url)+capturedAt+'|'+captures.length+'|'+(++captureSerial));
    const record={id:captureId,sourcePageUrl:redactURL(snapshot.url),canonicalUrl:redactURL(snapshot.canonicalUrl),capturedAt,stats:{...snapshot.stats},...(current.liveWorkspace?{localModifications:localModificationData(current.liveWorkspace)}:{}),records:[...snapshot.records.map(currentExportRecord),...resourceRecords(resources)].map(row=>cleanRecord({...row,...(current.liveWorkspace?{sourceState:'locally-modified-live-dom'}:{}),id:row.id,parentId:row.parentId,observedAt:row.capturedAt,capturedAt})),omitted:snapshot.stats.omitted||0,...(preserved?{fidelity:fidelityCore().validate(preserved)}:{})};
    record.stats.diagnostics={...extractionDiagnostics(record.records),capture:{status:'saved',at:capturedAt}};
    if(record.records.some(row=>row.currentSourceChanged))record.stats={...record.stats,complete:false,status:'partial',reasons:[...new Set([...(record.stats.reasons||[]),'changed-source-boundary'])]};
    if(!record.records.some(row=>['visible','assistive','declared','recorded'].includes(row.availability)))fail('empty-document','No rendered content or declared metadata is available to save. See extraction diagnostics.');
    const previous=captures.slice();captures.push(record);trimHistory();
    if(!captures.some(item=>item.id===record.id&&item.records.length)){captures=previous;fail('retention-limit','Capture limits could not retain this page and its provenance. Previous captures were preserved; increase the storage limit.');}
    captureStatus={...captureStatus,status:'saved',code:record.stats.diagnostics.charactersExtracted?'saved':'saved-metadata-only',message:record.stats.diagnostics.charactersExtracted?'Page captured locally.':'Saved declared metadata only; no rendered text was extracted. See extraction diagnostics.',at:capturedAt};
    persist();if(storageError){captureStatus={...captureStatus,status:'memory-only',failures:captureStatus.failures+1,code:'storage-unavailable',message:storageError};}
    publish();return record;
  }
  function fidelityClean(value){
    const walk=(input,key='',depth=0)=>{if(depth>40)return '[Depth limit]';if(/token|password|passwd|authorization|cookie|credential|session|secret|api.?key|signature/i.test(key))return '[REDACTED]';if(typeof input==='string')return redactText(input).replace(/((?:password|passwd|cookie|authorization|secret)\s*[:=]\s*)["']?[^\s"'<>&,}]+/gi,'$1[REDACTED]');if(Array.isArray(input))return input.slice(0,20000).map(v=>walk(v,'',depth+1));if(input&&typeof input==='object'){const out={};for(const [name,v]of Object.entries(input))if(!['__proto__','prototype','constructor'].includes(name))out[name]=walk(v,name,depth+1);return out;}return input;};return sanitize(walk(value));
  }
  function fidelityCore(){
    if(!fidelityRuntime){if(typeof createNousFidelity!=='function')throw Error('Capture preservation module unavailable; use a complete Nous build.');fidelityRuntime=createNousFidelity({win,privacy:{sanitize:fidelityClean,redactText,redactURL,session:value=>sessionURL.test(value),begin:beginWorkbenchRead,access:workbenchAccess,selector,canonical}});}return fidelityRuntime;
  }
  function validateInterpretations(input,captureId,parent){
    if(!Array.isArray(input)||input.length>3)throw Error('Invalid interpretation history');
    return input.map(value=>{if(value?.schema!=='nous-capture-interpretation'||value.version!==1||value.captureId!==captureId||!Array.isArray(value.records)||value.records.length>6000||!Array.isArray(value.inventory)||value.inventory.length>2500||JSON.stringify(value).length>2000000)throw Error('Invalid saved interpretation');const records=validateCaptures([{id:captureId,sourcePageUrl:parent.sourcePageUrl,canonicalUrl:parent.canonicalUrl,capturedAt:parent.capturedAt,records:value.records}])[0].records;return {...fidelityClean(value),records};});
  }
  async function capturePreserved(resources=[],config={}){
    if(fidelityRequest)throw Error('A source capture is already progressing.');const request=new win.AbortController();fidelityRequest=request;const abort=()=>request.abort();config.signal?.addEventListener('abort',abort,{once:true});if(config.signal?.aborted)abort();
    try{const source=options.getContext(),revision=lastUpdate.stats?.revision;const saved=await fidelityCore().capture(source,{signal:request.signal,resources:resourceRecords(resources,source)});if(destroyed||request.signal.aborted)throw new DOMException('Capture cancelled','AbortError');const current=options.getContext();if(current.doc!==source.doc||current.url!==source.url||lastUpdate.stats?.revision!==revision||JSON.stringify(current.liveWorkspace)!==JSON.stringify(source.liveWorkspace))throw Error('Source changed while preserving capture. Rescan and retry.');const stored=capture(resources,source.liveWorkspace?{...saved,diagnostics:{...saved.diagnostics,localModifications:localModificationData(source.liveWorkspace)}}:saved);try{await interpretCapture(stored.id,{signal:request.signal});}catch(error){if(error.name==='AbortError')throw error;captureStatus={...captureStatus,message:'Source captured; interpretation unavailable: '+redactText(error.message)};}return captures.find(c=>c.id===stored.id)||stored;}catch(error){captureFailure(error.name==='AbortError'?'capture-cancelled':'source-preservation-failed',error.message);throw error;}finally{config.signal?.removeEventListener('abort',abort);fidelityRequest=null;}
  }
  async function interpretCapture(id,config={}){
    loadHistory();const capture=captures.find(c=>c.id===id);if(!capture)throw Error('Choose one saved capture to reinterpret.');
    const original=await fidelityCore().interpret(capture,config),modifications=capture.localModifications||capture.stats?.localModifications,result=modifications?{...original,records:original.records.map(row=>({...row,sourceState:'locally-modified-live-dom'})),inventory:original.inventory.map(row=>({...row,sourceState:'locally-modified-live-dom'}))}:original;if(destroyed||!captures.includes(capture))throw Error('Capture changed or inspector closed during interpretation.');
    const previous=capture.interpretations||[],existing=previous.find(r=>r.id===result.id);if(existing)return existing;
    const next={...capture,interpretations:[...previous,result].slice(-3)},proposed=captures.map(c=>c===capture?next:c);
    if(JSON.stringify({version:4,limits,captures:packCaptures(proposed)}).length*2>limits.bytes)throw Error('Interpretation exceeds capture storage limit. Originals and previous results were preserved; export or adjust storage first.');
    captures=proposed;persist();return result;
  }
  function captureIntegrity(id){
    loadHistory();const capture=captures.find(c=>c.id===id);if(!capture)return {state:'not-saved',message:'Capture page to preserve bounded source structure and interpret it later.'};
    const last=capture.interpretations?.at(-1),raw=capture.fidelity;return {state:raw?'source-preserved':'observations-only',sourceSchema:raw?{schema:raw.schema,version:raw.version}:null,localModifications:capture.localModifications||null,message:raw?(capture.localModifications?'Locally modified source. ':'')+'Original observations and source snapshot retained separately from derived interpretations.':'Legacy/extraction capture: original DOM was not preserved. Only saved observations can be reinterpreted.',source:raw?.diagnostics||{},interpretations:(capture.interpretations||[]).map(r=>({id:r.id,at:r.interpretedAt,versions:r.interpreterVersions})),report:last?.report||null,originalRecords:capture.records.length,retentionOmitted:capture.omitted||0};
  }
  async function capturePackage(ids,config={}){
    loadHistory();const selected=captures.filter(c=>ids.includes(c.id));if(!selected.length)throw Error('Select saved captures before exporting a capture package.');const interpreted=[],runs=[];
    for(const capture of selected){const original=capture.interpretations?.at(-1)||await fidelityCore().interpret(capture,config),result=capture.localModifications?{...original,records:original.records.map(row=>({...row,sourceState:'locally-modified-live-dom'})),inventory:original.inventory.map(row=>({...row,sourceState:'locally-modified-live-dom'}))}:original;interpreted.push({...capture,records:result.records});runs.push(result);}
    const rows=combined(interpreted).records,stats=selectionStats(selected),data=fidelityClean({version:4,limits,captures:packCaptures(selected)}),inventory=runs.flatMap(run=>run.inventory.map(row=>({...row,captureId:run.captureId})));
    return nousCapturePackage({'captures.json':JSON.stringify(data),'inventory.json':JSON.stringify(fidelityClean({schema:'nous-resource-inventory',version:1,inventory})),'integrity.json':JSON.stringify(runs.map(r=>({captureId:r.captureId,id:r.id,interpretedAt:r.interpretedAt,report:r.report}))),'normalized.json':exportData(rows,'json',{includeTechnical:true,stats}),'content.md':exportData(rows,'markdown',{stats}),'content.html':exportData(rows,'html',{stats}),'content.txt':exportData(rows,'text',{stats})},{window:win,signal:config.signal});
  }
  function combined(selected=captures){
    const variants=new Map(),shapeKeys=new Map(),bundles=[];
    const sourceId=row=>row.sourceId||row.id.replace(/^capture-[^:]+:/,'');
    function digest(tuple){
      const base=hash(tuple)+'-'+hash(tuple.split('').reverse().join(''));let key=base,index=0;
      while(shapeKeys.has(key)&&shapeKeys.get(key)!==tuple)key=base+'~'+(++index);
      shapeKeys.set(key,tuple);return key;
    }
    for(const capture of selected){
      const parents=new Map(capture.records.map(row=>[row.id,row])),fingerprints=new Map();
      for(const row of capture.records){
        const chain=[],local=new Set();let current=row;
        while(current&&!fingerprints.has(current.id)&&!local.has(current.id)){local.add(current.id);chain.push(current);current=parents.get(current.parentId);}
        for(const record of chain.reverse()){
          const tuple=JSON.stringify([record.kind,record.category,record.value,record.permalink||'',record.href||'',record.structured||null,record.parentId.replace(/^capture-[^:]+:/,''),fingerprints.get(record.parentId)||'unavailable']);
          fingerprints.set(record.id,digest(tuple));
        }
      }
      for(const record of capture.records){const id=sourceId(record);if(!variants.has(id))variants.set(id,new Set());variants.get(id).add(fingerprints.get(record.id));}
      bundles.push({capture,parents,fingerprints});
    }
    const result=[],seen=new Map(),relations=[];let duplicates=0;
    for(const {capture,parents,fingerprints} of bundles){
      const mapping=new Map();
      for(const record of capture.records){
        const identity=sourceId(record),fingerprint=fingerprints.get(record.id);
        const key=record.kind==='resource'?JSON.stringify([record.kind,record.type,record.category,record.value,record.attribution?.classification,record.urlRedacted?identity:'']):JSON.stringify([identity,record.permalink||record.canonicalUrl||record.sourcePageUrl,fingerprint]);
        let row=seen.get(key);const observation={captureId:capture.id,recordId:record.id,sourcePageUrl:record.sourcePageUrl,capturedAt:record.capturedAt,sourceElement:record.sourceElement,...(record.sourceDocumentUrl!==record.sourcePageUrl?{sourceDocumentUrl:record.sourceDocumentUrl}:{}),...(record.framePath?.length?{framePath:record.framePath}:{})};
        if(row){
          const changes={},absent=[],contextFields=new Set(['id','parentId','sourceId','captures','sourcePageUrl','sourceDocumentUrl','sourceElement','framePath','capturedAt']);
          for(const key of new Set([...Object.keys(row),...Object.keys(record)])){
            if(contextFields.has(key)||JSON.stringify(stableData(row[key]))===JSON.stringify(stableData(record[key])))continue;
            if(record[key]===undefined)absent.push(key);else changes[key]=record[key];
          }
          if(Object.keys(changes).length)observation.recordChanges=changes;
          if(absent.length)observation.absentRecordFields=absent;
          duplicates++;mapping.set(record.id,row.id);row.captures.push(observation);
        }
        else{
          row={...record,id:variants.get(identity).size>1?identity+'@'+fingerprint:identity,sourceId:identity,captures:[observation]};
          seen.set(key,row);result.push(row);mapping.set(record.id,row.id);relations.push({row,parent:record.parentId,mapping});
        }
      }
    }
    for(const item of relations)if(item.parent)item.row.parentId=item.mapping.get(item.parent)||item.parent;
    const ids=new Set(result.map(row=>row.id));for(const row of result)if(row.parentId&&!ids.has(row.parentId)){row.parentStatus='unavailable';row.unresolvedParent=row.parentId;}
    return {records:result,duplicates};
  }
  function selectionStats(selected){
    const reasons=new Set();let complete=selected.length>0,limited=false;
    for(const capture of selected){if(!capture.stats?.complete||capture.omitted)complete=false;if(capture.omitted){limited=true;reasons.add('capture-retention');}for(const reason of capture.stats?.reasons||['legacy-capture'])reasons.add(reason);limited=limited||!!capture.stats?.limited;}
    if(!selected.length)reasons.add('no-captures');
    return {complete,status:complete?'complete':'partial',limited,pending:false,reasons:Array.from(reasons),captures:selected.length,records:selected.reduce((n,capture)=>n+capture.records.length,0),diagnostics:selected.length===1?selected[0].stats?.diagnostics:{state:'saved-collection',message:selected.length?'Combined saved observations; no current page was fetched.':'No saved captures selected. Use Capture page to save live observations.',method:'saved observations',savedCaptures:selected.length}};
  }
  function collection(){loadHistory();return sanitize({...packedHistory(),diagnostics:{...extractionDiagnostics(lastUpdate.records),collectionMessage:captures.length?captures.length+' saved captures.':'No saved captures for this origin. Live observations are separate; use Capture page. Clear, retention or unavailable storage can also leave this collection empty.'}});}
  function stableData(value){if(Array.isArray(value))return value.map(stableData);if(value&&typeof value==='object'){const out={};for(const key of Object.keys(value).sort())if(value[key]!==undefined)out[key]=stableData(value[key]);return out;}return value;}
  function importCollection(raw){
    loadHistory();if(typeof raw!=='string'||raw.length>4000000)throw Error('Collection exceeds 4 MB limit');
    const data=JSON.parse(raw);if(![2,3,4].includes(data.version)||!Array.isArray(data.captures))throw Error('Unsupported collection format');
    const incoming=validateCaptures(unpackCaptures(data)),existing=new Map(captures.map(capture=>[capture.id,capture])),pending=[];
    for(const item of incoming){
      const previous=existing.get(item.id);
      if(previous){if(JSON.stringify(stableData(validateCaptures([previous])[0]))!==JSON.stringify(stableData(item)))throw Error('Capture ID conflict; existing history was not changed.');}
      else{pending.push(item);existing.set(item.id,item);}
    }
    captures.push(...pending);persist();captureStatus={...captureStatus,status:storageError?'memory-only':'imported',code:storageError?'storage-unavailable':'collection-imported',message:storageError||captures.length+' saved captures available after import.'};refreshCaptureDiagnostics();return captures.length;
  }
  const columns=['sourcePageUrl','canonicalUrl','capturedAt','category','value','sourceElement','permalink','attributionClassification','confidence','id','parentId','kind','type','label','availability','sourceDocumentUrl','framePath','href','username','displayName','datetime','property','structured','observations','attributionExplanation','details'];
  function primaryObservationOnly(row){
    const observation=row.observations?.[0];
    return row.observations?.length===1&&observation&&Object.keys(observation).every(key=>key==='sourceElement'||key==='sourceDocumentUrl')&&observation.sourceElement===row.sourceElement&&observation.sourceDocumentUrl===row.sourceDocumentUrl;
  }
  function leanRecord(row){
    const copy={...row};
    if(primaryObservationOnly(row))delete copy.observations;
    if(copy.framePath?.length===0)delete copy.framePath;if(copy.duplicateCount===0)delete copy.duplicateCount;
    return copy;
  }
  function currentExportRecord(record){
    const el=rowOrigins.get(record);if(!el||record.kind==='availability')return record;
    const metadata=record.availability==='declared',name=el.getAttribute?.('property')||el.getAttribute?.('name')||'',doc=el.ownerDocument;
    if(!exportRestrictions.has(doc)){const frames=documentFrames.get(doc)||[];exportRestrictions.set(doc,restrictedDocument(doc,doc.URL)||protectedDocument(doc)||!currentFrameContext(frames,doc)||frames.some(frame=>!visible(frame)||privateRegion(frame)));}
    if(privateRegion(el)||exportRestrictions.get(doc)||el.localName==='meta'&&sensitiveKey(name)||!metadata&&!visible(el)&&!(record.extractionMethod==='rendered-text-fallback'&&fallbackVisible(el,record.sourceTextNodes))){
      return {id:record.id,parentId:record.parentId,kind:'availability',category:C[9],value:'Current source became hidden, restricted or session-related; content omitted',sourcePageUrl:record.sourcePageUrl,canonicalUrl:'',sourceDocumentUrl:record.sourceDocumentUrl,capturedAt:record.capturedAt,sourceElement:'[REDACTED]',permalink:'',availability:'restricted',currentSourceChanged:true,attribution:{classification:'Changed source boundary',confidence:'high',explanation:'The current DOM no longer supports exporting the previous rendered value; saved historical captures are separate observations.',evidence:[],subject:null}};
    }
    return record;
  }
  function exportData(input,format='json',config={}){
    if(!['json','text','markdown','html','csv','tsv'].includes(format))throw Error('Unsupported export format');
    privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();exportRestrictions=new WeakMap();
    const selected=new Set(config.categories||C),rows=input.filter(record=>selected.has(record.category)&&(config.includeTechnical||!technical(record))).map(currentExportRecord).map(cleanRecord);
    const stats={...(config.stats||{...lastStats,diagnostics:extractionDiagnostics(rows),reasons:Array.from(lastStats.reasons||[])})};if(rows.some(row=>row.currentSourceChanged)){stats.complete=false;stats.reasons=[...new Set([...(stats.reasons||[]),'changed-source-boundary'])];stats.diagnostics={...extractionDiagnostics(rows),state:'source-changed',message:'Current source boundaries changed; prior hidden/private values were omitted.'};}const ids=new Set(rows.map(row=>row.id)),references=[...new Set(rows.filter(row=>row.parentId&&!ids.has(row.parentId)).map(row=>row.parentId))].map(id=>({id,status:'not-in-selection-or-unavailable'}));
    if(format==='json'){
      const sourcePages=[...new Set(rows.map(row=>row.sourcePageUrl).filter(Boolean))],canonicalPages=[...new Set(rows.map(row=>row.canonicalUrl).filter(Boolean))];
      return JSON.stringify({app:'Nous',version:'2.6.6',schema:'nous-records-v2.1',capturedAt:now(),sourcePageUrl:config.sourcePageUrl?redactURL(config.sourcePageUrl):sourcePages.length===1?sourcePages[0]:rows.length?'':publicPageURL(),canonicalUrl:canonicalPages.length===1?canonicalPages[0]:'',sourcePages,canonicalPages,stats:sanitize(stats),references,entries:rows.map(leanRecord)});
    }
    if(format==='csv'||format==='tsv'){
      const separator=format==='csv'?',':'\t',cell=value=>{
        let text=typeof value==='object'&&value!==null?JSON.stringify(value):String(value??'');
        if(/^\s*[=+\-@]|^[\t\r]/.test(text))text="'"+text;
        return text.includes(separator)||/["\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;
      };
      const output=rows.map(original=>{
        const row=leanRecord(original),details={};for(const [key,value] of Object.entries(row))if(!columns.includes(key)&&!['attribution','captures'].includes(key))details[key]=value;
        if(row.attribution?.evidence?.length&&!(row.attribution.evidence.length===1&&row.attribution.evidence[0]===row.sourceElement))details.attributionEvidence=row.attribution.evidence;
        if(row.parentId&&!ids.has(row.parentId))details.parentStatus='not-in-selection-or-unavailable';
        if(!stats.complete||stats.pending)details.extraction={complete:!!stats.complete,pending:!!stats.pending,reasons:stats.reasons||[]};
        return columns.map(key=>key==='attributionClassification'?row.attribution?.classification:key==='confidence'?row.attribution?.confidence:key==='attributionExplanation'?row.attribution?.explanation:key==='observations'?row.observations?.length||row.captures?.length?{observations:row.observations||[],captures:row.captures||[]}:undefined:key==='details'?Object.keys(details).length?details:undefined:row[key]);
      });
      return [columns,...output].map(row=>row.map(cell).join(separator)).join('\r\n');
    }
    if(format==='html'){const escape=value=>String(value).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));return '<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src \'none\'; style-src \'unsafe-inline\'\"><title>Nous capture</title><style>body{font:14px system-ui;margin:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><pre>'+escape(exportData(input,'text',config))+'</pre>';}
    const markdown=format==='markdown',escape=value=>String(value??'').replace(/[\\\u0060*_\[\]<>]/g,'\\$&'),contexts=[],contextKeys=new Map();
    const recordsText=rows.map(original=>{
      const row=leanRecord(original),context={sourcePageUrl:row.sourcePageUrl,canonicalUrl:row.canonicalUrl,capturedAt:row.capturedAt,sourceDocumentUrl:row.sourceDocumentUrl,attribution:row.attribution?.classification,confidence:row.attribution?.confidence,explanation:row.attribution?.explanation,framePath:row.framePath||[]},key=JSON.stringify(context);
      let index=contextKeys.get(key);if(index===undefined){index=contexts.length;contextKeys.set(key,index);contexts.push(context);}
      const fields=[['Record',row.id],['Context','S'+(index+1)],['Category',row.category],['Element',row.sourceElement],['Permalink',row.permalink],['Parent',row.parentId],['Availability',row.availability],['Username',row.username],['Display name',row.displayName],['Profile',row.profileUrl],['Resource URL',row.href],['Declared time',row.datetime]];
      const extras={};for(const [key,value] of Object.entries(row))if(!['id','kind','value','structured','sourcePageUrl','sourceDocumentUrl','canonicalUrl','capturedAt','category','sourceElement','permalink','parentId','availability','username','displayName','profileUrl','href','datetime','attribution','framePath'].includes(key))extras[key]=value;
      if(row.attribution?.evidence?.length&&!(row.attribution.evidence.length===1&&row.attribution.evidence[0]===row.sourceElement))extras.attributionEvidence=row.attribution.evidence;
      if(Object.keys(extras).length)fields.push(['Details',JSON.stringify(extras)]);
      const value=row.structured?JSON.stringify(row.structured,null,2):row.value;
      return (markdown?'## '+escape(row.kind)+'\n\n'+escape(value):row.kind.toUpperCase()+'\n'+value)+'\n\n'+fields.filter(([,value])=>value!==undefined&&value!=='').map(([key,value])=>markdown?'- **'+key+':** '+escape(value):key+': '+value).join('\n');
    });
    const contextText=contexts.map((row,index)=>'S'+(index+1)+'\n'+[['Source',row.sourcePageUrl],['Canonical',row.canonicalUrl],['Captured',row.capturedAt],['Document',row.sourceDocumentUrl],['Attribution',row.attribution],['Confidence',row.confidence],['Explanation',row.explanation],['Frame path',row.framePath.length?JSON.stringify(row.framePath):'']].filter(([,value])=>value).map(([key,value])=>key+': '+(markdown?escape(value):value)).join('\n')).join('\n\n');
    return 'Nous 2.4\nExtraction: '+(stats.pending?'in progress':stats.complete?'complete within accessible scope':'incomplete or unverified')+'\nReasons: '+(stats.reasons?.join(', ')||'none recorded')+'\n'+(references.length?'Unavailable/omitted parent references: '+references.map(item=>item.id).join(', ')+'\n':'')+'\n'+contextText+'\n\n'+recordsText.join('\n\n'+(markdown?'---\n\n':''));
  }
  let workbenchDocuments=new WeakMap();
  function workbenchAccess(node,rendered=false){
    const el=node?.nodeType===3?node.parentElement:node,doc=el?.ownerDocument;if(!el||!doc?.defaultView||ours(el)||privateRegion(el))return false;
    if(!workbenchDocuments.has(doc))workbenchDocuments.set(doc,restrictedDocument(doc,doc.URL)||protectedDocument(doc));if(workbenchDocuments.get(doc))return false;
    if(!rendered)return true;if(el.closest('head,script,style,template,noscript,canvas,iframe,object'))return false;
    if(node.nodeType===3){const index=Array.prototype.indexOf.call(el.childNodes,node);return fallbackVisible(el,[index]);}return visible(el);
  }
  function beginWorkbenchRead(){workbenchDocuments=new WeakMap();assistiveCache=new WeakMap();privateCache=new WeakMap();styleCache=new WeakMap();visibleCache=new WeakMap();depthCache=new WeakMap();exclusionReason=new WeakMap();}
  return {categories:C,technical,workbenchAccess,elementLocator:selector,beginWorkbenchRead,scan,records:()=>lastUpdate.records||[],state:()=>lastUpdate,setActive,setLive,whenIdle,resourceRecords,canonicalURL:doc=>doc?canonical(doc):'',publicPageURL,redactURL,redactText,sanitize,exportData,capture,capturePreserved,interpretCapture,captureIntegrity,capturePackage,captureFailure,collection,combined,selectionStats,importCollection,
    history:()=>{loadHistory();return {captures,limits:{...limits},revision:historyRevision,error:storageError,capture:{...captureStatus}};},setLimits:value=>{loadHistory();const previous=captures.length;limits=validLimits(value);persist();if(previous&&!captures.length)captureStatus={...captureStatus,status:'retention-cleared',code:'retention-limit',message:'Configured limits could not retain saved provenance; no saved captures remain.'};refreshCaptureDiagnostics();return limits;},clearHistory:()=>{loadHistory();captures=[];persist();captureStatus={...captureStatus,status:'cleared',code:'captures-cleared',message:'Saved captures cleared for this origin; live observations are separate.'};refreshCaptureDiagnostics();},destroy:()=>{destroyed=true;fidelityRequest?.abort();fidelityRuntime=null;active=false;disconnect();cancelWork(true);entries.clear();nodeRecords=new WeakMap();frameRecords=new WeakMap();lastUpdate={};context=null;captures=[];nodeIds=new WeakMap();siblingCache=new WeakMap();styleCache=new WeakMap();privateCache=new WeakMap();permalinkCache=new WeakMap();resourceCache=null;rowOrigins=new WeakMap();exportRestrictions=new WeakMap();resourceIdentities.clear();reservedIds.clear();ownerSlots=new WeakMap();elementSlots=new WeakMap();emittedFields=new WeakMap();waiters=[];dirty.clear();roots.clear();frameSeen.clear();jobs=[];lastStats={};options.onUpdate=null;options.host=null;options.getContext=()=>null;}};
}

  let contentController=null,contentOpen=false,contentCapturing=false,contentLimit=60,contentSelection='current',contentTechnical=false;
  let contentSearchQuery='',contentResourceQuery='',contentResourceScroll=0,contentReturnHeight=0,contentReturnFull=false,contentReturnPreviewHeight=0;
  let contentCombinedKey='',contentCombinedCache=null;
  let contentRenderTimer=0;
  function queueContentRender(){if(contentRenderTimer)return;contentRenderTimer=later(()=>{contentRenderTimer=0;if(!closed&&contentOpen)renderContent();},50);}
  let contentRows=[],contentRendered=[],contentExportDialog=null,contentFocus=null;
  function contentContext(){
    if(currentScan?.mode==='host')return {doc:document,url:location.href,resources:records,resourceSourceUrl:currentScan?.url,liveWorkspace:(liveWorkspace?.provenance(document)||readNousLiveProvenance(window,document))};
    const frame=livePage(inspectedFrame)?inspectedFrame:peekFrame,page=livePage(frame);
    return {doc:page&&frame.getClientRects().length?page.doc:null,url:page?.url||currentScan?.url||location.href,resources:records,resourceSourceUrl:currentScan?.url,liveWorkspace:(liveWorkspace?.provenance(page?.doc)||readNousLiveProvenance(window,page?.doc))};
  }
  function contentCore(){
    if(!contentController)contentController=createNousContent({window,host,adapters:[nousRedditAdapter()],getContext:contentContext,onUpdate:()=>{if(contentOpen)queueContentRender();}});
    return contentController;
  }
  function refreshContentHistory(){
    const core=contentCore(),history=core.history(),select=$('#content-history'),previous=contentSelection;select.replaceChildren();
    function option(value,label){const item=document.createElement('option');item.value=value;item.textContent=label;select.append(item);}
    option('current','Current page');option('combined','Combined saved captures ('+history.captures.length+')');
    for(const capture of history.captures){let address;try{const url=new URL(capture.sourcePageUrl);address=url.host+url.pathname;}catch{address='Saved page';}option(capture.id,address+' · '+capture.capturedAt);}
    contentSelection=previous==='current'||previous==='combined'||history.captures.some(capture=>capture.id===previous)?previous:'current';select.value=contentSelection;
    insightsController?.refreshComparisons(history.captures);
    $('#content-pages').value=history.limits.pages;$('#content-limit').value=history.limits.records;$('#content-bytes').value=history.limits.bytes/1000000;
  }
  function setContentView(open,redraw=true){
    if(open&&elementsOpen)setElementsView(false);
    if(open&&workbenchOpen)setWorkbenchView(false,false);
    if(open){if(settingsOpen)setSettingsView(false,false);if(sourcesOpen)setSourcesView(false,false);if(previewActive&&(currentScan?.mode==='host'||peekFrame!==inspectedFrame))closePreview();if(revealSession)endReveal(false);}
    if(open&&!contentOpen){contentReturnHeight=mainHeight;contentReturnFull=full;contentReturnPreviewHeight=previewHeight;mainHeight=vh()-12;if(previewActive)previewHeight=Math.min(previewHeight,vh()*.18);contentResourceQuery=$('#find').value;contentResourceScroll=$('#items').scrollTop;$('#find').value=contentSearchQuery;}
    if(!open&&contentOpen){mainHeight=contentReturnHeight;full=contentReturnFull;previewHeight=contentReturnPreviewHeight;contentSearchQuery=$('#find').value;$('#find').value=contentResourceQuery;}
    contentOpen=open;sheet.classList.toggle('content-active',open);$('#contentpanel').hidden=!open;$('#items').hidden=open;$('.listhead').hidden=open;
    $('#find').placeholder=open?'Search content…':'Search resources…';$('#find').setAttribute('aria-label',open?'Search content':'Search resources');
    if(!open)$('#total').textContent=records.length.toLocaleString()+' found';
    $('#contenttab').classList.toggle('active',open);$('#contenttab').setAttribute('aria-pressed',String(open));
    if(open){
      const core=contentCore(),select=$('#content-category');
      if(select.options.length===1)for(const name of core.categories){const option=document.createElement('option');option.value=name;option.textContent=name;select.append(option);}
      refreshContentHistory();core.setActive(!frameDragging);for(const {button} of tabs.values()){button.classList.remove('active');button.setAttribute('aria-pressed','false');}
    }else contentController?.setActive(false);
    if(redraw)render();if(!open){$('#items').scrollTop=contentResourceScroll;setScan(currentScan,inspectedFrame);}layout();
  }
  function chosenContentRows(){
    const core=contentCore();let rows=[],duplicates=0;
    if(contentSelection==='current'){
      rows=core.records();duplicates=core.state().stats?.duplicates||0;
      if(contentTechnical)rows=[...rows,...core.resourceRecords(records,contentContext())];
    }else{
      const history=core.history(),selected=contentSelection==='combined'?history.captures:history.captures.filter(capture=>capture.id===contentSelection);
      const key=contentSelection+'|'+history.revision+'|'+fidelityView;if(key!==contentCombinedKey||!contentCombinedCache){contentCombinedCache=core.combined(selected.map(capture=>({...capture,records:fidelityRows(capture)})));contentCombinedKey=key;}rows=contentCombinedCache.records;duplicates=contentCombinedCache.duplicates;
    }
    contentRows=rows;
    const category=$('#content-category').value,query=$('#find').value.trim().toLowerCase();
    const selectedStats=contentSelection==='current'?core.state().stats:core.selectionStats(contentSelection==='combined'?core.history().captures:core.history().captures.filter(capture=>capture.id===contentSelection));
    return {duplicates,stats:selectedStats,rows:rows.filter(row=>(contentTechnical||!core.technical(row))&&(category==='all'||row.category===category)&&(!query||[row.id,row.parentId,row.value,row.sourcePageUrl,row.sourceElement,row.permalink,row.kind,row.category,row.attribution?.classification,row.property,row.structured?JSON.stringify(row.structured):''].join(' ').toLowerCase().includes(query)))};
  }
  function renderContent(){
    if(focusEditor?.active()){frameRenderPending=true;return;}
    if(frameDragging){frameRenderPending=true;return;}if(!contentController)return;
    const core=contentController,result=chosenContentRows(),state=core.state(),history=core.history();contentRendered=result.rows;
    const displayed=contentSelection==='current'?state.url:history.captures.find(capture=>capture.id===contentSelection)?.sourcePageUrl;if(contentSelection==='combined'){$('#site').textContent='Combined saved captures · '+history.captures.length+' pages';$('#site').title=history.captures.map(capture=>capture.sourcePageUrl).join('\n');}else if(displayed){const address=new URL(displayed);$('#site').textContent=address.host+address.pathname+address.search+address.hash;$('#site').title=displayed;}
    const stats=result.stats||{},list=$('#content-records'),scroll=list.scrollTop,expanded=new Set(Array.from(list.querySelectorAll('details[open]'),node=>node.dataset.recordId));list.replaceChildren();
    $('#contentcount').textContent=String(core.records().length);$('#total').textContent=result.rows.length.toLocaleString()+' records';
    $('#content-stats').textContent=result.rows.length+' records · '+result.duplicates+' duplicates · '+(contentSelection==='current'?(stats.live?'live':'paused'):'saved capture')+(stats.pending?' · extracting':stats.complete?' · accessible scope complete':' · incomplete')+(stats.limited?' · partial coverage':'')+(stats.malformed?' · '+stats.malformed+' malformed metadata':'');
    const diagnostics=stats.diagnostics||{state:'not-recorded',message:'Detailed extraction diagnostics were not recorded by this older capture.'};$('#content-diagnostic-data').textContent=JSON.stringify(diagnostics,null,2);
    $('#content-health').textContent=history.error||(history.capture?.status==='failed'?history.capture.message:null)||(stats.pending?'Extraction is progressing in bounded batches. Copies/exports describe the records available so far.':null)||(stats.reasons?.length?'Incomplete/uncertain: '+stats.reasons.join(', ')+'. Rescan or adjust capture limits where appropriate.':null)||stats.watchWarning||stats.selectorWarning||diagnostics.message||(contentSelection==='current'&&stats.restrictedPage?'Session/private page content is excluded from capture.':null)||(contentSelection==='current'&&stats.unavailable?'This inspection has no accessible live document. Open the page and run Nous there.':contentSelection==='current'?'Rendered/declared content; public availability and authorship are unverified. '+(stats.restricted||0)+' private/session regions excluded; editable fields are never read.':'Saved capture; no page was fetched. Import a collection to combine other websites.');
    $('#content-copy').textContent=$('#content-category').value==='all'?'Copy results':'Copy category';
    $('#content-capture').setAttribute('aria-busy',String(contentCapturing));$('#content-capture').disabled=!!state.stats?.pending||!!state.stats?.unavailable||!!state.stats?.restrictedPage||!!state.stats?.protectedPage;
    renderCaptureIntegrity();
    if(!result.rows.length){const empty=document.createElement('div');empty.className='empty';empty.textContent=contentRows.length?'No matching content. Choose another search or category.':contentSelection==='current'?diagnostics.message:'No saved captures selected. Live observations are separate; use Capture page or import a collection.';list.append(empty);return;}
    for(const row of result.rows.slice(0,contentLimit)){
      const detail=document.createElement('details');detail.className='contentrecord';detail.dataset.recordId=row.id;
      const summary=document.createElement('summary'),label=document.createElement('small');label.textContent=row.category+' · '+row.kind+' · '+(row.attribution?.confidence||'low')+' confidence · '+row.availability+(row.sourceState==='locally-modified-live-dom'?' · locally modified source':'');summary.append(label,document.createTextNode(row.value.slice(0,180)));detail.append(summary);
      const populate=()=>{
        if(!detail.open||detail.dataset.loaded)return;detail.dataset.loaded='true';
        const value=document.createElement('pre');value.className='contentvalue';value.textContent=row.structured?JSON.stringify(row.structured,null,2):row.value;detail.append(value);
        const brief=document.createElement('p');brief.className='contentnote';brief.dataset.nousFeature='basicDetails';brief.textContent=(row.permalink||row.sourceDocumentUrl||row.sourcePageUrl)+' · '+row.capturedAt+' · '+(row.attribution?.classification||'Unattributed');detail.append(brief);
        const dl=document.createElement('dl');dl.dataset.nousFeature='diagnostics';
        for(const [key,item] of [['Record',row.id],['Source state',row.sourceState],['Parent',row.parentId],['Parent status',row.parentStatus],['Unresolved parent',row.unresolvedParent],['Truncation',row.truncation],['Declared canonical',row.declaredCanonicalUrl],['Source page',row.sourcePageUrl],['Document',row.sourceDocumentUrl],['Canonical',row.canonicalUrl],['Captured',row.capturedAt],['Element',row.sourceElement],['Username',row.username],['Display name',row.displayName],['Declared time',row.datetime],['Permalink',row.permalink],['Attribution',row.attribution?.classification],['Explanation',row.attribution?.explanation],['Extraction method',row.extractionMethod],['Observations',JSON.stringify(row.observations||[])],['Saved capture links',row.captures?.length?JSON.stringify(row.captures):contentSelection==='current'?'Live observation; use Capture page to save it.':'Saved record; combined view retains capture links.']])if(item){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=item;dl.append(dt,dd);}
        detail.append(dl);const actions=document.createElement('div');actions.className='contentactions';
        const copy=document.createElement('button');copy.className='actionpill';copy.textContent='Copy record';copy.onclick=()=>copyText(core.exportData([row],'json',{includeTechnical:true,stats}));actions.append(copy);
        let address=core.redactURL(row.permalink||row.href||row.sourcePageUrl||'');
        if(/^https?:\/\//i.test(address)&&!address.includes('[REDACTED]')){const open=document.createElement('a');open.className='actionpill';open.textContent='Open source';open.href=address;open.target='_blank';open.rel='noopener noreferrer';actions.append(open);}
        detail.append(actions);
      };
      detail.addEventListener('toggle',populate);if(expanded.has(row.id)){detail.open=true;populate();}
      list.append(detail);
    }
    list.scrollTop=scroll;
    if(result.rows.length>contentLimit){const more=document.createElement('button');more.className='more';more.textContent='Show '+Math.min(60,result.rows.length-contentLimit)+' more';more.onclick=()=>{const scroll=list.scrollTop;contentLimit+=60;renderContent();list.scrollTop=scroll;};list.append(more);}
  }
  function contentDownload(text,format,name='nous-content'){
    const types={zip:'application/zip',html:'text/html',json:'application/json',text:'text/plain',markdown:'text/markdown',csv:'text/csv',tsv:'text/tab-separated-values'},extensions={text:'txt',markdown:'md'};
    const url=URL.createObjectURL(new Blob([text],{type:(types[format]||'text/plain')+(format==='zip'?'':';charset=utf-8')}));downloads.add(url);
    const link=document.createElement('a');link.href=url;link.download=name+'.'+(extensions[format]||format);root.append(link);link.click();link.remove();
    later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);note('Exported locally; authentication/session values redacted.');
  }
  function closeContentExport(){if(!contentExportDialog)return;contentExportDialog.remove();contentExportDialog=null;if(contentFocus?.isConnected)contentFocus.focus({preventScroll:true});}
  function openContentExport(){
    closeContentExport();contentFocus=root.activeElement;const core=contentCore(),dialog=document.createElement('section');dialog.className='contentexport';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Export content');
    const card=document.createElement('div');card.className='contentexportcard';const header=document.createElement('header'),title=document.createElement('strong'),close=document.createElement('button');title.textContent='Export content';close.className='actionpill';close.textContent='Close';close.onclick=closeContentExport;header.append(title,close);card.append(header);
    const format=document.createElement('select');format.id='content-export-format';format.setAttribute('aria-label','Export format');for(const [value,label] of [['text','Plain text'],['markdown','Markdown'],['html','HTML'],['zip','ZIP capture package'],['json','JSON'],['csv','CSV'],['tsv','TSV']]){const option=document.createElement('option');option.value=value;option.textContent=label;format.append(option);}format.value='json';card.append(format);
    const techLabel=document.createElement('label'),tech=document.createElement('input');tech.type='checkbox';tech.id='content-export-technical';tech.checked=contentTechnical;techLabel.append(tech,document.createTextNode(' Include technical resources'));card.append(techLabel);
    const fieldset=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Categories';fieldset.append(legend);const boxes=[];
    for(const category of core.categories){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.value=category;box.checked=$('#content-category').value==='all'||$('#content-category').value===category;label.append(box,document.createTextNode(category));fieldset.append(label);boxes.push(box);}card.append(fieldset);
    const explanation=document.createElement('p');explanation.className='contentnote';explanation.textContent='Exports redact authentication/session identifiers and signed authentication parameters. Such URLs may no longer be playable. Category selection can omit referenced parent records.';card.append(explanation);
    const save=document.createElement('button');save.className='actionpill';save.id='content-export-download';save.textContent='Download';save.onclick=()=>{if(format.value==='zip'){downloadCapturePackage();closeContentExport();return;}
      const categorySelection=boxes.filter(box=>box.checked).map(box=>box.value);if(!categorySelection.length){note('Select at least one export category.');return;}
      let rows=contentSelection==='current'?core.records():contentRows;
      if(tech.checked&&contentSelection==='current')rows=[...rows,...core.resourceRecords(records,contentContext())];
      const text=core.exportData(rows,format.value,{categories:categorySelection,includeTechnical:tech.checked,stats:chosenContentRows().stats});contentDownload(text,format.value);closeContentExport();
    };format.onchange=()=>{fieldset.disabled=format.value==='zip';tech.disabled=format.value==='zip';explanation.textContent=format.value==='zip'?'ZIP includes all selected saved captures, their sanitized original source, interpretation history, inventory and readable exports. Category filters do not apply.':'Exports redact authentication/session identifiers and signed authentication parameters. Such URLs may no longer be playable.';};card.append(save);dialog.append(card);$('.dock').append(dialog);contentExportDialog=dialog;on(dialog,'keydown',event=>{if(event.key!=='Tab')return;const controls=Array.from(dialog.querySelectorAll('button,select,input')).filter(control=>!control.disabled);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&root.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&root.activeElement===last){event.preventDefault();first.focus();}});format.focus({preventScroll:true});
  }
  function contentAction(action){try{action();}catch(error){note(error.message||String(error));}}
  function rescanContent(){
    const context=contentContext();contentSelection='current';$('#content-history').value='current';
    if(context.doc){const mode=currentScan?.mode==='host'?'host':'live';setScan({...scanDocument(context.doc,context.url,context.doc.defaultView?.performance),mode},mode==='host'?null:inspectedFrame);}
    contentCore().scan(true);note(context.doc?'Current rendered page rescanned.':'No accessible rendered document. Open the page and launch Nous there.');
  }
  function initializeContent(){
    initializeFidelity();
    on($('#contenttab'),'click',()=>setContentView(!contentOpen));
    on($('#content-category'),'change',()=>{contentLimit=60;if(contentCore().categories.slice(8).includes($('#content-category').value)){contentTechnical=true;$('#content-technical').checked=true;}renderContent();});
    on($('#content-history'),'change',()=>{fidelityView='original';contentSelection=$('#content-history').value;contentLimit=60;renderContent();});
    on($('#content-technical'),'change',()=>{contentTechnical=$('#content-technical').checked;renderContent();});
    on($('#content-rescan'),'click',rescanContent);
    on($('#content-live'),'change',()=>contentCore().setLive($('#content-live').checked));
    on($('#content-copy'),'click',()=>copyText(contentCore().exportData(contentRendered,'text',{includeTechnical:contentTechnical,stats:chosenContentRows().stats})));
    on($('#content-export'),'click',openContentExport);
    on($('#content-capture'),'click',async()=>{const core=contentCore();let timeout=0;try{contentCapturing=true;$('#content-capture').setAttribute('aria-busy','true');$('#content-capture').disabled=true;const current=contentContext();if(current.doc){const mode=currentScan?.mode==='host'?'host':'live';setScan({...scanDocument(current.doc,current.url,current.doc.defaultView?.performance),mode},mode==='host'?null:inspectedFrame);}core.scan(true);await Promise.race([core.whenIdle(),new Promise((_,reject)=>{timeout=later(()=>{const error=Error('Capture timed out while page changes were still pending. Pause Live, then Rescan and retry.');core.captureFailure('capture-timeout',error.message);reject(error);},12000);})]);if(closed)return;core.setActive(false);try{await core.capturePreserved(records,{signal:controller.signal});}finally{if(!closed&&contentOpen&&!frameDragging)core.setActive(true);}if(closed)return;refreshContentHistory();renderContent();note(core.history().error||core.history().capture.message);}catch(error){if(!closed){renderContent();note(error.message);}}finally{contentCapturing=false;$('#content-capture').setAttribute('aria-busy','false');if(timeout){window.clearTimeout(timeout);timers.delete(timeout);}if(!closed)$('#content-capture').disabled=!!core.state().stats?.pending||!!core.state().stats?.unavailable||!!core.state().stats?.restrictedPage||!!core.state().stats?.protectedPage;}});
    on($('#content-collection'),'click',()=>contentDownload(JSON.stringify(contentCore().collection(),null,2),'json','nous-captures'));
    on($('#content-clear'),'click',()=>{contentCore().clearHistory();contentSelection='current';refreshContentHistory();renderContent();note('Saved captures cleared for this website.');});
    on($('#content-import'),'click',()=>$('#content-file').click());
    on($('#content-file'),'change',async()=>{
      const input=$('#content-file'),file=input.files?.[0];if(!file)return;
      try{if(file.size>4000000)throw Error('Collection exceeds the 4 MB import limit.');const count=contentCore().importCollection(await file.text());refreshContentHistory();renderContent();note(contentCore().history().error||count+' saved captures available.');}catch(error){note('Import failed: '+error.message);}finally{input.value='';}
    });
    on($('#content-limits-save'),'click',()=>contentAction(()=>{contentCore().setLimits({pages:Number($('#content-pages').value),records:Number($('#content-limit').value),bytes:Number($('#content-bytes').value)*1000000});refreshContentHistory();renderContent();note(contentCore().history().error||'Capture limits saved; oldest captures removed when necessary.');}));
  }
  /* NOUS_CONTENT_MODULE_END */
  /* NOUS_WORKBENCH_MODULE_START */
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

function createNousWorkbenchSources(options){
  const win=options.window||window,L=options.spec.limits,core=()=>options.core(),wait=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  const hash=value=>{let h=2166136261;for(let i=0;i<value.length;i++){h=Math.imul(h^value.charCodeAt(i),16777619);}return (h>>>0).toString(36);};
  const check=signal=>{if(signal?.aborted)throw new DOMException('Source capture cancelled','AbortError');};
  const selector=el=>{const parts=[];for(let n=el,depth=0;n?.nodeType===1&&depth<6;n=n.parentElement,depth++){if(n.id&&/^[\w-]{1,80}$/.test(n.id)){parts.unshift((n.localName||'element')+'#'+n.id);break;}const long=n.localName.length>128;let index=1;for(let p=n.previousElementSibling;p;p=p.previousElementSibling)if(long||p.localName===n.localName)index++;parts.unshift((long?'*:nth-child(':n.localName+':nth-of-type(')+index+')');}return parts.join(' > ');};
  function source(kind,documents,context,warnings=[]){
    const modified=!['pasted','file','collections'].includes(kind)&&context.liveWorkspace;if(modified)warnings.push('Source document has local Nous edits; this is not an unmodified original page.');
    let remaining=L.input,privacyRedacted=false;const at=new Date().toISOString(),out=[];
    for(const [index,item]of documents.slice(0,L.documents).entries()){
      const raw=String(item.text||''),text=core().redactText(raw);
      if(text!==raw)privacyRedacted=true;
      if(text.length>remaining){warnings.push('Source character bound reached; this snapshot is incomplete.');if(item.format==='json')break;}
      const bounded=text.slice(0,remaining);remaining-=bounded.length;
      out.push({...(modified?{sourceState:'locally-modified-live-dom'}:{}),type:kind,name:item.name||kind,url:item.url||'',sourcePageUrl:item.sourcePageUrl||context.url,capturedAt:at,baseUrl:item.baseUrl||context.doc?.baseURI||context.url,format:item.format||'text',...item,text:bounded,id:'s-'+hash(kind+'|'+item.url+'|'+index+'|'+bounded)});
      if(!remaining)break;
    }
    if(!out.length)throw Error('This source cannot fit the bounded JSON/input snapshot. Filter it or use a smaller file/capture.');
    if(documents.length>L.documents)warnings.push('Only '+L.documents+' source documents were retained.');
    return Object.freeze({id:'source-'+hash(out.map(doc=>doc.id).join('|')),type:kind,name:({visible:'Rendered text snapshot',html:'Filtered live DOM HTML snapshot',selection:'Selected rendered text',links:'Discovered links reconstructed by Nous',resources:'Resource observations reconstructed by Nous',content:'Structured Content records reconstructed by Nous',json:'Already exposed JSON documents',metadata:'Embedded metadata reconstructed by Nous',collections:'Saved capture records reconstructed by Nous',pasted:'Manually pasted input',file:'Imported local file'})[kind],pageUrl:context.url,baseUrl:context.doc?.baseURI||context.url,capturedAt:at,documents:out,characters:L.input-remaining,privacyRedacted,warnings:[...new Set(warnings)]});
  }
  function rowsDocument(rows,name,ctx,warnings){
    const pieces=[],origins=[],ranges=[],contexts=[],known=new Map();let size=2;
    for(const row of rows){
      const item={};for(const key of ['id','parentId','kind','category','value','type','label','font','format','href','structured','datetime','username','displayName','property','caption','sourcePageUrl','sourceDocumentUrl','sourceState'])if(row[key]!==undefined)item[key]=row[key];
      const text=JSON.stringify(item);if(size+text.length+1>L.input){warnings.push('Record snapshot reached its character bound; '+(rows.length-pieces.length)+' rows were omitted. Filter the source in Content/resources first.');break;}
      const attribution={...row.attribution};delete attribution.evidence;const context={sourcePageUrl:row.sourcePageUrl,sourceDocumentUrl:row.sourceDocumentUrl,capturedAt:row.capturedAt,category:row.category,attribution,...(row.sourceState?{sourceState:row.sourceState}:{})},key=JSON.stringify(context);let ref=known.get(key);if(ref===undefined){if(contexts.length>=512){warnings.push('Source provenance context bound reached.');break;}ref=contexts.length;known.set(key,ref);contexts.push(context);}
      ranges.push([size-1,size-1+text.length]);pieces.push(text);size+=text.length+1;origins.push({context:ref,sourceElement:row.sourceElement||'',sourceRecordId:row.id,sourceParentId:row.parentId||'',evidence:row.attribution?.evidence?.filter(value=>value!==row.sourceElement).slice(0,4)||[]});
    }
    return {text:'['+pieces.join(',')+']',format:'json',url:ctx.url,sourceElement:name,origins,ranges,contexts,name};
  }
  async function capture(kind,input={},signal){
    const ctx=options.getContext(),engine=core(),warnings=[];check(signal);
    if(kind==='pasted'||kind==='file'){
      const text=String(input.text||'');if(text.length>L.input)throw Error('Input exceeds '+L.input+' characters. Use a smaller capture/file.');
      let format='text';if(input.format==='json'||/^\s*[\[{]/.test(text))format='json';else if(input.format==='html'||/^\s*(?:<!doctype|<html|<[a-z][\s>])/i.test(text))format='html';
      return source(kind,[{text,format,name:input.name||(kind==='file'?'Local file':'Pasted text'),url:kind==='file'?'local-file:'+String(input.name||'input'):'',sourceElement:kind==='file'?'local file':'manual input'}],ctx);
    }
    if(kind==='resources'||kind==='links'){
      const resources=options.resources(),rows=engine.resourceRecords(kind==='links'?resources.filter(row=>row.type==='Links'):resources,ctx);
      return source(kind,[rowsDocument(rows,'Nous resource record summary',ctx,warnings)],ctx,warnings);
    }
    if(kind==='collections'){
      const rows=engine.combined(engine.history().captures).records;if(!rows.length)throw Error('No saved captures for this origin. Capture/import pages in Content first.');
      return source(kind,[rowsDocument(rows,'Nous saved capture record summary',ctx,warnings)],ctx,warnings);
    }
    if(kind==='content'){
      engine.scan(true);await engine.whenIdle();check(signal);
      const data=JSON.parse(engine.exportData(engine.records(),'json',{includeTechnical:true}));
      if(!data.stats.complete)warnings.push('Content extraction reports incomplete or unavailable scope.');return source(kind,[rowsDocument(data.entries,'Nous structured Content record summary',ctx,warnings)],ctx,warnings);
    }
    if(!ctx.doc?.defaultView||!ctx.doc.documentElement)throw Error('No accessible live document. Choose saved captures, pasted text or a local file.');
    engine.beginWorkbenchRead();
    if(!engine.workbenchAccess(ctx.doc.documentElement))throw Error('The document is protected, private or inaccessible; it is excluded from capture.');
    const documents=[],queue=[{root:ctx.doc,url:ctx.url}],selection=input.selection||null;let nodes=0,characters=0,frames=0;
    if(kind==='selection'&&!selection?.range)throw Error('No page selection captured. Select page text, then open Workbench; selections inside Nous are excluded.');
    if(kind==='selection'&&selection?.range?.commonAncestorContainer.ownerDocument!==ctx.doc)throw Error('The selection belongs to a previous document. Select current page text again.');
    while(queue.length&&documents.length<L.documents){
      const scope=queue.shift(),doc=scope.root.ownerDocument||scope.root,walker=doc.createTreeWalker(scope.root,5),clones=new WeakMap(),fragment=doc.implementation.createHTMLDocument('Nous inert snapshot'),holder=fragment.createElement('div'),chunks=[],metadata=[];let node=scope.root.nodeType===1?scope.root:walker.nextNode(),count=0;
      while(node){
        check(signal);if(++nodes>L.nodes){warnings.push('Source DOM node limit reached; snapshot is incomplete.');queue.length=0;break;}
        if(++count%80===0){await wait();engine.beginWorkbenchRead();check(signal);}
        if(node.nodeType===1){
          if(!engine.workbenchAccess(node)){let next=walker.nextSibling();while(!next&&walker.parentNode())next=walker.nextSibling();node=next;continue;}
          if(node.shadowRoot&&queue.length+documents.length<L.documents)queue.push({root:node.shadowRoot,url:scope.url,name:'Open Shadow DOM at '+selector(node)});
          if(node.matches('iframe,frame')&&engine.workbenchAccess(node,true)&&frames++<8){let child;try{child=node.contentDocument;}catch{}if(child?.documentElement)queue.push({root:child,url:child.URL,name:'Accessible embedded document'});else warnings.push('An embedded document was inaccessible; no body was read.');}
          if(kind==='html'){
            characters+=node.localName.length*2+5;if(characters>=L.input){warnings.push('HTML source character bound reached.');queue.length=0;break;}
            const copy=fragment.createElement(node.localName==='html'?'div':node.localName);let attributes=0;for(const attr of node.attributes){if(++attributes>128){warnings.push('HTML attributes were limited to 128 per element.');break;}if(!/^on|^srcdoc$/i.test(attr.name)&&!/(?:password|csrf|token|session)/i.test(attr.name))try{const available=Math.max(0,Math.min(6000,L.input-characters-attr.name.length-4));if(attr.value.length>available)warnings.push('An oversized HTML attribute/source was truncated.');if(!available)break;const value=attr.value.slice(0,available);copy.setAttribute(attr.name,value);characters+=attr.name.length+value.length+4;}catch{}}
            const parent=clones.get(node.parentNode)||holder;parent.append(copy);clones.set(node,copy);
          }
          if((kind==='json'||kind==='metadata')&&node.matches('script[type="application/json"],script[type="application/ld+json"]')){if(metadata.length+documents.length>=L.documents)warnings.push('Embedded JSON/metadata document bound reached.');else{const text=node.textContent||'';if(text.length>0&&text.length<=L.input-characters){characters+=text.length;metadata.push({text,format:'json',url:scope.url,sourceElement:selector(node),name:node.type+' at '+selector(node)});}else if(text.length)warnings.push('Oversized embedded JSON omitted from the bounded snapshot.');}}
          if(kind==='metadata'&&node.matches('meta[name],meta[property],link[rel~="canonical"],title')){if(metadata.length>=1000)warnings.push('Metadata item bound reached.');else{const raw=node.getAttribute('content')||node.getAttribute('href')||node.textContent||'',remaining=L.input-characters,value=raw.slice(0,remaining);characters+=value.length;if(value.length<raw.length)warnings.push('Metadata value/source truncated.');metadata.push({name:node.getAttribute('name')||node.getAttribute('property')||node.localName,value,sourceElement:selector(node)});}}
        }else if(node.nodeType===3){
          const owner=node.parentElement;
          if(kind==='html'){const parent=clones.get(owner);if(parent){const text=node.nodeValue.slice(0,L.input-characters);characters+=text.length;parent.append(fragment.createTextNode(text));}}
          else if((kind==='visible'||kind==='selection')&&engine.workbenchAccess(node,true)){
            let text=node.nodeValue;
            if(kind==='selection'){if(!selection.range.intersectsNode(node)){node=walker.nextNode();continue;}const start=node===selection.range.startContainer?selection.range.startOffset:0,end=node===selection.range.endContainer?selection.range.endOffset:text.length;text=text.slice(start,end);}
            if(text.trim()){text=text.slice(0,L.input-characters);characters+=text.length;chunks.push(text);}
          }
        }
        if(characters>=L.input){warnings.push('Source character limit reached; snapshot is incomplete.');queue.length=0;break;}node=walker.nextNode();
      }
      if(kind==='html')documents.push({text:holder.innerHTML,format:'html',url:scope.url,baseUrl:doc.baseURI,name:scope.name||'Live DOM snapshot',sourceElement:'document'});
      else if(kind==='json')documents.push(...metadata.filter(item=>item.format==='json'));
      else if(kind==='metadata')documents.push({text:JSON.stringify(metadata),format:'json',url:scope.url,name:scope.name||'Embedded metadata'});
      else documents.push({text:chunks.join('\n'),format:'text',url:scope.url,name:scope.name||'Rendered text',sourceElement:kind==='selection'?'Selection':'Rendered text nodes'});
    }
    if(!documents.length||!documents.some(doc=>doc.text.trim()))throw Error(kind==='json'?'No JSON document/response body is already exposed here. Timing entries expose URLs, not response bodies. Paste/import a response JSON file.':'No readable text/data in this accessible scope. Unloaded, hidden or protected content was not retrieved.');
    return source(kind,documents,ctx,warnings);
  }
  function selection(){core().beginWorkbenchRead();const selected=(options.getContext().doc?.defaultView||win).getSelection?.();if(!selected?.rangeCount||selected.isCollapsed)return null;const range=selected.getRangeAt(0).cloneRange(),node=range.commonAncestorContainer,element=node.nodeType===1?node:node.parentElement;if(!element||element.getRootNode?.().host?.id==='nous-bookmarklet'||!core().workbenchAccess(element))return null;return {range};}
  return {capture,selection,selector};
}

function createNousWorkbench(options={}){
  const win=options.window||window,spec=options.spec||nousWorkbenchDefinitions(),L=spec.limits;
  let current=null,query=null,task=null,destroyed=false;
  function cancel(){task?.abort();task=null;if(current){current.cancel();current=null;}}
  const delay=()=>new Promise(resolve=>win.setTimeout(resolve,0));
  const aborted=()=>new DOMException('Extraction cancelled','AbortError');
  async function dom(rule,source,signal){
    const prepared=[];let nodes=0,limited=false;
    for(const captured of source.documents){
      if(captured.format!=='html')throw Error('CSS and XPath require captured HTML. Choose Page HTML or paste/import HTML.');
      const doc=win.document.implementation.createHTMLDocument('Nous inert query'),template=doc.createElement('template');template.innerHTML=captured.text;doc.body.append(template.content);
      const walker=doc.createTreeWalker(doc.body,1),remove=[];let node=walker.nextNode();while(node){if(++nodes>L.nodes){remove.push(node);limited=true;}if(nodes%160===0){await delay();if(signal?.aborted)throw aborted();}node=walker.nextNode();}for(const node of remove)node.remove();
      let matches=[];
      if(rule.method==='css'){try{matches=doc.querySelectorAll(rule.pattern);}catch(error){throw Error('CSS selector syntax: '+error.message);}}
      else{
        if(typeof doc.evaluate!=='function')throw Error('XPath is unavailable in this browser. Use CSS or JSONPath.');
        try{const value=doc.evaluate(rule.pattern,doc,null,win.XPathResult.ANY_TYPE,null);if(value.resultType===win.XPathResult.STRING_TYPE||value.resultType===win.XPathResult.NUMBER_TYPE||value.resultType===win.XPathResult.BOOLEAN_TYPE){const primitive=value.resultType===2?value.stringValue:value.resultType===1?value.numberValue:value.booleanValue;prepared.push({value:primitive,doc:captured,details:{xpath:rule.pattern,sourceElement:'XPath scalar'}});continue;}let item;while((item=value.iterateNext())&&matches.length<L.results)matches.push(item);}catch(error){throw Error('XPath syntax/evaluation: '+error.message);}
      }
      if(matches.length>L.results-prepared.length)limited=true;for(const [index,el]of Array.from(matches).slice(0,L.results-prepared.length).entries()){
        if(index%80===0){await delay();if(signal?.aborted)throw aborted();}
        let value,element=el.nodeType===1?el:el.parentElement;
        if(el.nodeType===2)value=el.value;
        else if(el.nodeType!==1)value=el.nodeValue||el.textContent||'';
        else if(rule.output==='innerHTML')value=el.innerHTML;
        else if(rule.output==='outerHTML')value=el.outerHTML;
        else if(rule.output==='attribute'){if(!el.hasAttribute(rule.attribute))continue;value=el.getAttribute(rule.attribute);}
        else if(rule.output==='link'||rule.output==='image'){const raw=rule.output==='link'?el.getAttribute('href')||el.getAttribute('src'):el.getAttribute('src')||el.getAttribute('data-src')||el.getAttribute('srcset')?.split(/,\s*/)[0]?.split(/\s+/)[0];if(!raw)continue;try{value=new URL(raw,captured.baseUrl||source.baseUrl).href;}catch{value=raw;}}
        else if(rule.output==='data'){const data=Object.create(null);for(const attr of el.attributes)if(attr.name.startsWith('data-'))data[attr.name]=attr.value;if(!Object.keys(data).length)continue;value=data;}
        else if(rule.output==='json'){try{value=JSON.parse(el.textContent);}catch(error){throw Error('Malformed selected JSON at '+element.localName+': '+error.message);}}
        else value=el.textContent||'';
        const parts=[];for(let p=element,depth=0;p&&p!==doc.body&&depth<6;p=p.parentElement,depth++){let position=1;for(let n=p.previousElementSibling;n;n=n.previousElementSibling)if(n.localName===p.localName)position++;parts.unshift(p.localName+':nth-of-type('+position+')');}
        prepared.push({value,doc:captured,details:{sourceElement:parts.join(' > '),...(rule.method==='xpath'?{xpath:rule.pattern}:{}),...(rule.output==='attribute'?{attribute:rule.attribute}:{})}});
      }
    }
    return {rows:prepared,limited};
  }
  function isolated(job,signal){
    return new Promise((resolve,reject)=>{
      let worker,url,timer=0,finished=false;
      const end=(error,value)=>{if(finished)return;finished=true;win.clearTimeout(timer);signal?.removeEventListener('abort',stop);worker?.terminate();if(url)win.URL.revokeObjectURL(url);if(current?.end===end)current=null;error?reject(error):resolve(value);};
      const stop=()=>end(aborted());current={end,cancel:stop};
      try{
        if(typeof win.Worker!=='function'||!win.Blob||!win.URL?.createObjectURL)throw Error('Worker isolation is unavailable.');
        if(options.workerURL)worker=new win.Worker(options.workerURL);else{const code=nousWorkbenchJsonPath.toString()+'\n'+nousWorkbenchCompute.toString()+'\n('+nousWorkbenchWorker.toString()+')();';url=win.URL.createObjectURL(new win.Blob([code],{type:'text/javascript'}));worker=new win.Worker(url);}
        worker.onmessage=event=>{if(event.data.ready){if(url){win.URL.revokeObjectURL(url);url=null;}worker.postMessage(job);}else if(event.data.ok)end(null,event.data.result);else end(Error(event.data.error));};
        worker.onerror=()=>end(Object.assign(Error('Worker execution was blocked or failed. Check browser/CSP support; no regex ran on the UI thread.'),{workerUnavailable:true}));
        timer=win.setTimeout(()=>end(Object.assign(Error('Extraction timed out after '+L.timeout+' ms; worker terminated.'),{code:'timeout'})),L.timeout);
        signal?.addEventListener('abort',stop,{once:true});if(signal?.aborted)stop();
      }catch(error){end(Object.assign(Error(error.message+' Custom regex requires a terminable worker.'),{workerUnavailable:true}));}
    });
  }
  async function run(inputRule,source,{signal:externalSignal}={}){
    if(destroyed)throw Error('Workbench is closed.');cancel();const controller=new win.AbortController();task=controller;const signal=controller.signal,abort=()=>controller.abort();externalSignal?.addEventListener('abort',abort,{once:true});if(externalSignal?.aborted)abort();try{const rule=spec.rule(inputRule);
    if(signal?.aborted)throw aborted();if(!source?.documents?.length)throw Error('Capture a source first.');
    if(source.characters>L.input)throw Error('Source exceeds its input bound.');
    const domResult=rule.method==='css'||rule.method==='xpath'?await dom(rule,source,signal):null,prepared=domResult?.rows,job={rule,source,limits:L,...(prepared?{prepared}:{})};
    if(signal.aborted)throw aborted();let result;
    try{result=await isolated(job,signal);}catch(error){
      if(!error.workerUnavailable)throw error;
      if(rule.method==='regex'||rule.stages.some(stage=>stage.op==='replace'&&stage.regex))throw error;
      if(rule.method==='jsonpath'&&(rule.pattern.includes('..')||/[?():@^~]/.test(rule.pattern)))throw Error('This JSONPath needs worker isolation. Basic child, index and wildcard paths remain available.');
      if(signal?.aborted)throw aborted();await delay();if(rule.method==='jsonpath'&&source.characters>65536)throw Error('Large JSON queries require worker isolation in this browser.');query=query||nousWorkbenchJsonPath();result=nousWorkbenchCompute({...job,limits:{...L,jsonNodes:5000}},query);result.warnings.push('Worker unavailable: bounded DOM/basic-JSON/literal transforms ran locally.');result.degraded=true;
    }
    result.warnings=[...new Set([...(source.warnings||[]),...(domResult?.limited?['Captured DOM/result bounds reached; this output is incomplete.']:[]),...result.warnings])];result.partial=result.partial||source.warnings?.length>0||!!domResult?.limited;return result;}finally{externalSignal?.removeEventListener('abort',abort);if(task===controller)task=null;}
  }
  return {run,cancel,capabilities:()=>({worker:typeof win.Worker==='function',xpath:typeof win.document?.evaluate==='function',jsonpath:'JSONPath-Plus path selectors; script/filter expressions disabled',limits:{...L}}),destroy:()=>{destroyed=true;cancel();query=null;}};
}

function createNousWorkbenchStorage(options={}){
  const spec=options.spec||nousWorkbenchDefinitions(),win=options.window||window,platform=options.platform||null,KEY='__nous_extraction_config_v1';
  let data={schema:'nous-extraction-config',version:1,rules:[],pipelines:[]},loaded=false,error='',revision=-1,scope=platform?'global':'site',destroyed=false;
  const listeners=new Set(),clone=value=>JSON.parse(JSON.stringify(value));
  function notify(){if(!destroyed)for(const listener of listeners)listener(state());}
  function adopt(value){if(!value||value.schema!=='nous-rule-library'||value.version!==1||!Number.isSafeInteger(value.revision)||value.revision<0)throw Error('Unsupported or damaged global rule storage; the previous library was retained.');if(value.revision<revision)return;const valid=spec.configuration(value.config);data=valid;revision=value.revision;scope='global';error='';}
  function load(){if(loaded)return;loaded=true;
    if(platform){const snapshot=platform.snapshot();try{if(snapshot.value)adopt(snapshot.value);if(snapshot.error){error=snapshot.error;scope=snapshot.value?'global':'memory';}}catch(reason){error=reason.message;scope='memory';}return;}
    try{const raw=win.localStorage.getItem(KEY);if(raw)data=spec.configuration(raw);}catch(reason){scope='memory';error='Rule library unavailable: '+reason.message;}
  }
  function state(){load();return {...clone(data),error,scope,revision};}
  function persist(next,command){
    if(platform)return platform.commit(command).then(value=>{adopt(value);notify();return state();},reason=>{error='Global save was not confirmed; your editor draft was retained. '+reason.message;notify();throw reason;});
    data=spec.configuration(next);try{win.localStorage.setItem(KEY,JSON.stringify(data));scope='site';error='';}catch(reason){scope='memory';error='Rules remain in memory; export configuration before leaving. '+reason.message;}notify();return state();
  }
  function save(kind,item,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');const valid=kind==='rules'?spec.rule(item):spec.pipeline(item),next=clone(data),index=next[kind].findIndex(row=>row.id===valid.id);if(index<0)next[kind].push(valid);else next[kind][index]=valid;return persist(next,{op:'save',kind,item:valid,base:base===undefined?(index<0?null:data[kind][index]):base});}
  function remove(kind,id,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');if(typeof id!=='string'||!/^user[.-][\w.-]+$/.test(id))throw Error('Built-in definitions are read-only.');return persist({...data,[kind]:data[kind].filter(row=>row.id!==id)},{op:'remove',kind,id,base:base===undefined?data[kind].find(item=>item.id===id)||null:base});}
  function importConfig(raw){load();const incoming=spec.configuration(raw);if(platform)return persist(data,{op:'import',config:incoming});const next=clone(data);for(const kind of ['rules','pipelines'])for(const item of incoming[kind]){const index=next[kind].findIndex(row=>row.id===item.id);if(index>=0&&JSON.stringify(next[kind][index])!==JSON.stringify(item))throw Error('Conflicting imported ID: '+item.id+'. Duplicate or rename the source item first.');if(index<0)next[kind].push(item);}return persist(next,{op:'import',config:incoming});}
  load();
  const unsubscribe=platform?platform.subscribe(update=>{try{if(update.value)adopt(update.value);if(update.error)error=update.error;}catch(reason){error=reason.message;}notify();}):null;
  const siteChange=event=>{if(event.key!==KEY||platform||!event.newValue)return;try{data=spec.configuration(event.newValue);error='';scope='site';}catch(reason){error='Site library update rejected: '+reason.message;}notify();};
  if(!platform)win.addEventListener?.('storage',siteChange);
  const ready=platform?(async()=>{try{let raw;try{raw=win.localStorage.getItem(KEY);}catch{error='Global rules loaded. Legacy site storage is inaccessible; import a configuration file to migrate it.';notify();return;}if(!raw)return;const incoming=spec.configuration(raw);if(!incoming.rules.length&&!incoming.pipelines.length)return;const value=await platform.commit({op:'migrate',config:incoming});adopt(value);try{if(win.localStorage.getItem(KEY)===raw)win.localStorage.removeItem(KEY);else error='Rules migrated globally; the site copy changed and will be checked on next launch.';}catch{error='Rules migrated globally, but the old site-local copy could not be removed.';}notify();}catch(reason){error='Legacy rules were retained on this site; migration was not completed. '+reason.message;notify();}})():Promise.resolve();
  return {state,save,remove,importConfig,ready,subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},destroy(){destroyed=true;unsubscribe?.();listeners.clear();win.removeEventListener?.('storage',siteChange);},exportConfig:()=>{load();return JSON.stringify(data,null,2);},id:()=> 'user.'+Date.now().toString(36)+'.'+Math.random().toString(36).slice(2,9)};
}

function createNousWorkbenchInterchange(options){
  const core=()=>options.core();
  const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const cell=value=>{let text=String(value??'');if(/^\s*[=+\-@]|^[\t\r]/.test(text))text="'"+text;return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
  function records(rows){
    return rows.map(row=>core().sanitize({...row,kind:'extraction',parentId:'',category:core().categories.includes(row.category)?row.category:'Unknown or unattributed resources',sourcePageUrl:core().redactURL(row.sourcePageUrl||options.getContext().url),sourceDocumentUrl:core().redactURL(row.sourceDocumentUrl||''),canonicalUrl:'',permalink:'',availability:'recorded',extractionMethod:row.rule?.method||'user rule',...(row.valueType==='object'||row.valueType==='array')&&!row.valueTruncated?{structured:JSON.parse(row.value)}:{}}));
  }
  async function save(rows,result){
    if(!rows.length)throw Error('Select at least one result.');
    const entries=records(rows),url=entries[0].sourcePageUrl;if(!/^https?:\/\//i.test(url))throw Error('Native collections need an HTTP(S) inspector origin. Export these results instead.');
    const capturedAt=new Date().toISOString(),capture={id:'workbench-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),sourcePageUrl:url,canonicalUrl:'',capturedAt,records:entries,stats:{diagnostics:{state:'saved-extraction',method:'Extraction Workbench',source:result.source,matchingRule:result.rule,results:entries.length,message:'Saved user-defined extraction results; inspect each result for original source and rule provenance.'},scope:'extraction-workbench',complete:!result.partial,status:result.partial?'partial':'complete',reasons:result.warnings||[],source:result.source,rule:result.rule,stages:result.stages.map(({rows,...stage})=>stage)}};
    await core().importCollection(JSON.stringify({version:2,captures:[capture]}));return {id:capture.id,count:entries.length,error:core().history().error};
  }
  function exportResults(rows,format='json',includeAttribution=true,result={}){
    const clean=records(rows),stats={complete:!result.partial,pending:false,reasons:result.warnings||[],scope:'extraction-workbench'};
    if(includeAttribution&&['text','markdown','csv','tsv'].includes(format))return core().exportData(clean,format,{includeTechnical:true,stats});
    if(format==='json')return JSON.stringify(core().sanitize({schema:'nous-extraction-results',version:1,attributionIncluded:includeAttribution,capturedAt:new Date().toISOString(),stats,...(includeAttribution?{source:result.source,rule:result.rule,stages:result.stages?.map(({rows,...stage})=>stage),entries:JSON.parse(core().exportData(clean,'json',{includeTechnical:true,stats})).entries}:{values:clean.map(row=>({value:row.value,type:row.valueType,duplicate:row.duplicate,truncated:row.valueTruncated,error:row.error}))})}),null,2);
    if(format==='html'){
      const title='Nous extraction results',body=clean.map(row=>'<tr><td><pre>'+escape(row.value)+'</pre></td>'+(includeAttribution?'<td>'+escape(row.sourceType)+'<br>'+escape(row.sourceDocumentUrl||row.sourcePageUrl)+'<br>'+escape(row.sourceElement||row.jsonPath||'')+'</td>':'')+'</tr>').join('');
      return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+title+'</title><style>body{font:14px system-ui;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd6d0;padding:6px;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}</style><h1>'+title+'</h1><p>'+clean.length+' results; '+(stats.complete?'captured scope complete':'partial/unverified scope')+'</p><table><thead><tr><th>Value</th>'+(includeAttribution?'<th>Provenance</th>':'')+'</tr></thead><tbody>'+body+'</tbody></table>';
    }
    if(format==='csv'||format==='tsv'){const separator=format==='csv'?',':'\t',quote=value=>format==='csv'?cell(value):cell(value).includes('\t')&&!cell(value).startsWith('"')?'"'+cell(value)+'"':cell(value);return [['value','type'],...clean.map(row=>[row.value,row.valueType])].map(row=>row.map(quote).join(separator)).join('\r\n');}
    if(format==='markdown')return clean.map(row=>'- '+row.value.replace(/[\\\x60*_[\]<>]/g,'\\$&')).join('\n');
    if(format==='text')return clean.map(row=>row.value).join('\n');
    throw Error('Unsupported extraction export format.');
  }
  return {records,save,exportResults};
}

/* The inspected document never renders private rule values or edits. */
function createPrivateWorkbenchController(){
  const api=platformContext.api,session=Array.from(crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,'0')).join(''),panel=$('#wb-panel'),frame=document.createElement('iframe'),message=document.createElement('p'),open=document.createElement('button');
  frame.title='Nous private Extract';frame.style.cssText='width:100%;height:100%;min-height:260px;border:0;flex:1';frame.allow='clipboard-write';message.className='contentnote';message.textContent='Loading private extension library…';open.className='actionpill';open.hidden=true;open.textContent='Open private Extract';open.title='Use an extension page if this website blocks embedded extension frames.';panel.replaceChildren(message,open,frame);
  const sources=createNousWorkbenchSources({window,spec:nousWorkbenchDefinitions(),core:()=>contentCore(),getContext:contentContext,resources:()=>records});let url='',frameIdentity=null,lastAppearance='',appearanceRevision=0,gone=false,ready=false,pendingCapture=null;
  const view=()=>({url:contentContext().url,theme:preferences.theme==='system'?(colorQuery?.matches?'dark':'light'):preferences.theme,accent:preferences.accent,textSize:preferences.textSize,mode:preferences.interfaceMode,density:preferences.density,focusEditor:preferences.focusEditor,focusViewport:focusEditor?.external()?focusEditor.geometry():null,migrationWarning:workbenchLibrary?.state().error||''});
  function notify(event='view'){
    if(gone)return;const current=view();api.runtime.sendMessage({channel:'nous-private-workbench-view',session,event,view:current}).catch(()=>{});
    const appearance=JSON.stringify([current.url,current.theme,current.mode,current.accent,current.textSize,current.density,current.focusEditor]);
    if(ready&&frameIdentity&&appearance!==lastAppearance){lastAppearance=appearance;const address=url.split('#')[0]+'#'+encodeURIComponent(JSON.stringify({...frameIdentity,viewRevision:++appearanceRevision}));try{frame.contentWindow.location.replace(address);}catch{}}
  }
  const unsubscribeLibrary=workbenchLibrary.subscribe(()=>notify()),viewObserver=new MutationObserver(()=>notify());viewObserver.observe($('.dock'),{attributes:true,attributeFilter:['data-theme','data-accent','data-density']});
  const state={selection:null,sources,view:null,setMode:()=>notify(),render:()=>notify(),updateFocusViewport:()=>notify(),stop:()=>notify('pause'),destroy(){gone=true;viewObserver.disconnect();unsubscribeLibrary();pendingCapture?.abort();api.runtime.onMessage.removeListener(receive);api.runtime.sendMessage({channel:'nous-private-workbench-view',session,event:'closed'}).catch(()=>{});frame.remove();}};
  async function handle(action,payload={}){
    if(action==='context'){ready=true;message.hidden=true;open.hidden=true;return view();}
    if(action==='focus'){if(typeof payload.active!=='boolean')throw Error('Invalid Focus Editor state.');if(payload.active&&preferences.focusEditor)focusEditor?.openFrame(frame);else if(focusEditor?.field()===frame)focusEditor.finish(true);notify();return view().focusViewport;}
    if(action==='cancel'){if(pendingCapture?.id===payload.requestId)pendingCapture.abort();return true;}
    if(action==='source'){if(!nousWorkbenchDefinitions().sources.includes(payload.kind))throw Error('Unsupported source.');pendingCapture?.abort();const request=new AbortController();request.id=payload.requestId;pendingCapture=request;const stop=()=>request.abort();controller.signal.addEventListener('abort',stop,{once:true});try{const input={format:['html','json'].includes(payload.format)?payload.format:undefined,selection:state.selection};return await sources.capture(payload.kind,input,request.signal);}finally{controller.signal.removeEventListener('abort',stop);if(pendingCapture===request)pendingCapture=null;}}
    if(action==='collection'){if(typeof payload.text!=='string'||payload.text.length>2000000)throw Error('Invalid result collection.');contentCore().importCollection(payload.text);return {error:contentCore().history().error};}
    if(action==='peek'){if(typeof payload.url!=='string'||!/^https?:\/\//i.test(payload.url)||payload.url.length>20000)throw Error('Unsupported preview URL.');const record=records.find(row=>row.value===payload.url);const described=createNousMedia().describe(payload.url,contentContext().url,'',false);showPreview(record||{type:described?'Video':'Links',url:true,value:payload.url,label:'Extracted URL',source:'User-selected extraction result',...described},panel);return true;}
    if(action==='capture'){if(typeof payload.id!=='string')throw Error('Invalid saved capture.');setWorkbenchView(false,false);setContentView(true);contentSelection=payload.id;contentTechnical=true;$('#content-technical').checked=true;refreshContentHistory();$('#content-history').value=payload.id;$('#content-category').value='all';renderContent();return true;}
    if(action==='escape'){root.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true;}
    if(action==='count'){if(Number.isInteger(payload.count)&&payload.count>=0&&payload.count<=1000)$('#total').textContent=payload.count+' results';return true;}
    throw Error('Unsupported private workbench action.');
  }
  function receive(request,sender,respond){if(sender?.id!==api.runtime.id||request?.channel!=='nous-private-workbench-host'||request.session!==session||gone)return false;handle(request.action,request.payload).then(value=>respond({ok:true,value}),reason=>respond({ok:false,error:reason.message}));return true;}
  api.runtime.onMessage.addListener(receive);
  api.runtime.sendMessage({channel:'nous-rule-library-v1',op:'identity'}).then(reply=>{if(!reply?.ok||gone)return;const {tabId,frameId}=reply.value;frameIdentity={session,tabId,frameId};url=api.runtime.getURL('workbench.html')+'?v='+encodeURIComponent(api.runtime.getManifest?.().version||'2.6.6')+'#'+encodeURIComponent(JSON.stringify(frameIdentity));frame.src=url;message.textContent='Private extension frame · if blocked by this page, use Open private Extract.';});
  later(()=>{if(!gone&&!ready){message.textContent='This page may block private extension frames. Open Extract in an extension page.';message.hidden=false;open.hidden=false;}},5000);
  on(open,'click',event=>{if(event.isTrusted&&url)api.runtime.sendMessage({channel:'nous-rule-library-v1',op:'open-workbench',url}).catch(()=>{});});
  return state;
}

  let workbenchOpen=false,workbenchController=null,workbenchLibrary=null;
  function initializeWorkbench(){
    workbenchLibrary=createNousWorkbenchStorage({window,spec:nousWorkbenchDefinitions(),platform:platformContext});if(platformContext)workbenchController=createPrivateWorkbenchController();
    const button=document.createElement('button');button.id='workbenchtab';button.className='tab';button.textContent='Extract';button.title='Extraction Workbench';button.setAttribute('aria-controls','wb-panel');button.setAttribute('aria-pressed','false');$('#tabs').insertBefore(button,$('#contenttab').nextSibling);
    on(button,'pointerdown',()=>{if(!workbenchController)workbenchController=createWorkbenchController();workbenchController.selection=workbenchController.sources.selection();});
    on(button,'click',()=>setWorkbenchView(!workbenchOpen));
  }
  function createWorkbenchController(adapters={}){
    const spec=nousWorkbenchDefinitions(),core=contentCore(),state={spec,core,store:workbenchLibrary,engine:createNousWorkbench({window,spec,workerURL:platformContext?.workerURL}),source:null,result:null,selection:null,stages:[],selected:new Set(),ruleId:'builtin.urls',standardRuleId:'builtin.urls',mode:preferences.interfaceMode,sourceFormat:'',pipelineId:'',generation:0,debounce:0,abort:null,limit:60,savedCapture:'',fileName:'',view:null,sourceRevision:0,draftDirty:false,pipelineDirty:false,ruleBase:null,pipelineBase:null};
    state.sources=createNousWorkbenchSources({window,spec,core:()=>core,getContext:contentContext,resources:()=>records});
    state.io=createNousWorkbenchInterchange({core:()=>core,getContext:contentContext});
    const q=id=>$('#wb-'+id);
    function status(text,type='info'){
      const labels={info:'Info',success:'Success',warning:'Warning',error:'Error'},circle='M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0',symbols={info:circle+'M10 9v5m0-8h.01',success:circle+'M6 10l3 3 5-6',warning:'M10 2L19 18H1ZM10 7v5m0 3h.01',error:circle+'M10 6v5m0 3h.01'};
      q('status').dataset.status=type;q('status-label').textContent=labels[type]+':';q('status-symbol').setAttribute('d',symbols[type]);q('status-message').textContent=text;
    }
    function safe(action){try{const value=action();if(value&&typeof value.catch==='function')return value.catch(error=>status(error.message||String(error),'error'));return value;}catch(error){status(error.message||String(error),'error');}}
    function download(text,format,name='nous-extraction'){if(format==='html'){const url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));downloads.add(url);const a=document.createElement('a');a.href=url;a.download=name+'.html';root.append(a);a.click();a.remove();later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);}else contentDownload(text,format,name);}
    const names={visible:'Visible page text',html:'Page HTML (DOM snapshot)',selection:'Selected page text',links:'Discovered links',resources:'Resource URLs / observations',content:'Captured structured Content',json:'Available JSON documents',metadata:'Embedded metadata',collections:'Existing capture collections',pasted:'Manually pasted text',file:'Imported local file'};
    for(const preset of spec.presets){const option=document.createElement('option');option.value=preset.id;option.textContent=preset.name;q('preset').append(option);}
    for(const value of spec.sources){const option=document.createElement('option');option.value=value;option.textContent=names[value];q('source').append(option);}
    for(const value of spec.methods){const option=document.createElement('option');option.value=value;option.textContent={regex:'Regex',css:'CSS selectors',jsonpath:'JSONPath',xpath:'XPath'}[value];q('method').append(option);}
    for(const [value,label]of [['text','Element text'],['innerHTML','Inner HTML'],['outerHTML','Outer HTML'],['attribute','Attribute value'],['link','Resolved link'],['image','Resolved image source'],['data','Data attributes'],['json','Parse selected JSON']]){const option=document.createElement('option');option.value=value;option.textContent=label;q('output').append(option);}
    function library(){
      const data=state.store.state(),current=q('library').value; q('library').replaceChildren();
      const groups=new Map();for(const rule of [...spec.presets,...data.rules]){const category=rule.id.startsWith('builtin.')?'Presets · '+rule.category:rule.category;if(!groups.has(category)){const group=document.createElement('optgroup');group.label=category;groups.set(category,group);q('library').append(group);}const option=document.createElement('option');option.value=rule.id;option.textContent=rule.name;groups.get(category).append(option);}q('library').value=current||state.ruleId;
      q('pipeline-library').replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='Current pipeline';q('pipeline-library').append(empty);for(const pipeline of data.pipelines){const option=document.createElement('option');option.value=pipeline.id;option.textContent=pipeline.name;q('pipeline-library').append(option);}q('pipeline-library').value=state.pipelineId;
      q('storage-status').textContent=(data.scope==='global'?'Global · extension library':data.scope==='site'?'Site-local · this website only':'Session only · not saved')+(data.error?' · '+data.error:'');q('storage-status').dataset.scope=data.scope;
      q('storage-status').title=data.scope==='global'?'Private extension-owned storage; shared across this browser profile.':data.scope==='site'?'Website scripts can access site-local storage. Export/import configuration to move rules between sites.':platformContext?'Extension storage is unavailable; drafts stay in the isolated interface. Export a configuration backup.':'Browser storage is unavailable; export configuration before closing.';
      if(data.error)status(data.error,'warning');
    }
    function sourceUI(){const kind=q('source').value;q('input').hidden=kind!=='pasted'&&kind!=='file';q('file-button').hidden=kind!=='file';q('input').setAttribute('aria-label',kind==='file'?'Imported file content':'Pasted extraction source');}
    function methodUI(){const regex=q('method').value==='regex',dom=['css','xpath'].includes(q('method').value);q('flags-label').hidden=!regex;q('group-label').hidden=!regex;q('output').hidden=!dom;q('attribute').hidden=!dom||q('output').value!=='attribute';}
    function readRule(){if(!interfaceVisible('ruleEditor'))return spec.rule({...spec.presets.find(rule=>rule.id===state.standardRuleId),source:q('source').value,stages:[]});return spec.rule({...(state.ruleDescription===undefined?{}:{description:state.ruleDescription}),id:state.ruleId||state.store.id(),name:q('name').value||'Untitled rule',category:q('category').value||'Personal',method:q('method').value,source:q('source').value,pattern:q('pattern').value,flags:q('flags').value,output:q('output').value,attribute:q('attribute').value,group:q('group').value,stages:state.stages});}
    function apply(rule){state.ruleDescription=rule.description;const persisted=state.store.state().rules.find(item=>item.id===rule.id);state.ruleBase=persisted?JSON.parse(JSON.stringify(persisted)):null;state.ruleId=rule.id;q('name').value=rule.name;q('category').value=rule.category;q('source').value=rule.source;q('method').value=rule.method;q('pattern').value=rule.pattern;q('flags').value=rule.flags;q('output').value=rule.output;q('attribute').value=rule.attribute;q('group').value=rule.group;state.stages=JSON.parse(JSON.stringify(rule.stages));q('rule-delete').disabled=rule.id.startsWith('builtin.');q('library').value=rule.id;state.source=null;sourceUI();methodUI();renderStages();changed(false);state.draftDirty=false;const warning=state.store.state().error;if(warning)status(warning,'warning');}
    function stop(message='Cancelled.'){state.generation++;state.abort?.abort();state.abort=null;state.engine.cancel();if(state.debounce){window.clearTimeout(state.debounce);timers.delete(state.debounce);state.debounce=0;}q('cancel').disabled=true;q('run').disabled=false;q('run').setAttribute('aria-busy','false');if(message)status(message);}
    function changed(clearSource=false){state.draftDirty=true;state.pipelineDirty=true;state.stale=true;q('count').textContent='Previous run; rule/source changed. Run to update.';stop('Rule/source changed. Run to refresh results.');if(clearSource)state.source=null;if(q('live').checked)state.debounce=later(()=>{state.debounce=0;execute(false);},350);}
    function renderStages(){
      if(typeof focusEditor!=='undefined'&&focusEditor?.active()&&q('stages').contains(focusEditor.field())){state.pendingStages=true;return;}
      q('stages').replaceChildren();q('pipeline-count').textContent=state.stages.length+' stages';
      for(const [index,stage]of state.stages.entries()){
        const row=document.createElement('div');row.className='wb-stage';const label=document.createElement('span');label.textContent=String(index+1);row.append(label);
        const select=document.createElement('select');select.setAttribute('aria-label','Stage '+(index+1)+' operation');for(const op of spec.operations){const option=document.createElement('option');option.value=op;option.textContent=op;select.append(option);}select.value=stage.op;select.onchange=()=>{state.stages[index]={op:select.value,...(select.value==='export'?{value:'json'}:{})};renderStages();changed();};row.append(select);
        const needsValue=['replace','prefix','suffix','domain','group','export','fieldFilter','jsonField'].includes(stage.op);
        if(needsValue){const input=document.createElement('input');input.value=stage.value||stage.group||'';input.placeholder=stage.op==='domain'?'example.com':stage.op==='group'?'Group number/name':stage.op==='export'?'json / text / csv / html':'Value';input.setAttribute('aria-label','Stage '+(index+1)+' value');input.oninput=()=>{stage.value=input.value;changed();};row.append(input);}
        if(stage.op==='replace'||stage.op==='fieldFilter'){const input=document.createElement('input');input.value=stage.to||'';input.placeholder=stage.op==='replace'?'Replacement':'Equals';input.setAttribute('aria-label','Stage '+(index+1)+' replacement');input.oninput=()=>{stage.to=input.value;changed();};row.append(input);}
        if(stage.op==='replace'){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=!!stage.regex;box.onchange=()=>{stage.regex=box.checked;changed();};label.append(box,document.createTextNode('Regex'));row.append(label);const flags=document.createElement('input');flags.value=stage.flags??'g';flags.placeholder='Flags';flags.setAttribute('aria-label','Stage '+(index+1)+' flags');flags.oninput=()=>{stage.flags=flags.value;changed();};row.append(flags);}
        const counts=document.createElement('span');counts.className='wb-stage-count';const actual=!state.stale&&state.result?.stages[index+1];counts.textContent=actual?actual.input+' → '+actual.output:'';row.append(counts);
        for(const [text,fn]of [['↑',()=>{if(index){[state.stages[index-1],state.stages[index]]=[stage,state.stages[index-1]];renderStages();changed();}}],['↓',()=>{if(index<state.stages.length-1){[state.stages[index+1],state.stages[index]]=[stage,state.stages[index+1]];renderStages();changed();}}],['×',()=>{state.stages.splice(index,1);renderStages();changed();}],['Inspect',()=>{q('stage-view').value=String(index+1);state.limit=60;state.selected=new Set(viewRows().map(row=>row.id));renderResults();}]]){
          const button=document.createElement('button');button.textContent=text;button.setAttribute('aria-label',text+' stage '+(index+1));button.onclick=fn;row.append(button);
        }q('stages').append(row);
      }
    }
    function viewRows(){if(!state.result)return [];const stage=Number(q('stage-view').value);return stage<0?state.result.rows:state.result.stages[stage]?.rows||[];}
    function filteredRows(){
      const query=q('search').value.trim().toLowerCase();let rows=viewRows().filter(row=>(!q('unique').checked||!row.duplicate)&&(!query||[row.value,row.sourcePageUrl,row.sourceDocumentUrl,row.sourceElement,row.jsonPath,row.rule.name].join(' ').toLowerCase().includes(query)));
      const sort=q('sort').value;if(sort!=='source')rows=rows.slice().sort((a,b)=>sort==='value'?a.value.localeCompare(b.value):sort==='url'?a.sourcePageUrl.localeCompare(b.sourcePageUrl):(a.offset??Infinity)-(b.offset??Infinity));return rows;
    }
    function selectedRows(){return viewRows().filter(row=>state.selected.has(row.id)&&(!q('unique').checked||!row.duplicate));}
    function url(value){try{const target=new URL(value);return /^https?:$/.test(target.protocol)&&!target.username&&!target.password?target.href:'';}catch{return '';}}
    async function save(rows=selectedRows()){if(!state.result)throw Error('Run extraction first.');const saved=await state.io.save(rows,state.result);state.savedCapture=saved.id;q('open-capture').hidden=false;status(saved.error||'Saved '+saved.count+' results to Content captures.'+(state.result.partial?' Extraction scope is partial.':state.result.warnings.length?' Extraction has warnings.':''),saved.error||state.result.partial||state.result.warnings.length?'warning':'success');return saved;}
    function exportRows(format=q('export-format').value,rows=selectedRows(),result=state.result){if(!result)throw Error('Run extraction first.');if(!rows.length)throw Error('Select at least one result.');download(state.io.exportResults(rows,format,q('attribution').checked,result),format);}
    function renderResults(){
      const rows=filteredRows(),list=q('results');list.replaceChildren();q('count').textContent=rows.length+' shown / '+viewRows().length+' results · '+selectedRows().length+' selected · '+viewRows().filter(row=>row.duplicate).length+' duplicates';$('#total').textContent=viewRows().length+' results';
      if(!rows.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=state.result?'No matching extracted values. Check source, rule, stage or result filter.':'Capture a source and Run a rule. Results remain local.';list.append(empty);return;}
      for(const row of rows.slice(0,state.limit)){
        const detail=document.createElement('details');detail.className='wb-row';detail.dataset.resultId=row.id;
        const summary=document.createElement('summary'),check=document.createElement('input');check.type='checkbox';check.checked=state.selected.has(row.id);check.setAttribute('aria-label','Select extracted value');check.onclick=event=>event.stopPropagation();check.onchange=()=>{check.checked?state.selected.add(row.id):state.selected.delete(row.id);q('count').textContent=rows.length+' shown / '+viewRows().length+' results · '+selectedRows().length+' selected';};summary.append(check);
        const href=url(row.value),value=document.createElement(href?'a':'span');value.className='wb-value';value.textContent=(row.value.slice(0,240)+(row.value.length>240?'…':''))||'(empty string)';if(href){value.href=href;value.target='_blank';value.rel='noopener noreferrer';value.onclick=event=>event.stopPropagation();}summary.append(value);
        const small=document.createElement('small');small.textContent=row.valueType+' · '+row.rule.method+(row.duplicate?' · duplicate':'')+(row.valueTruncated?' · truncated':'')+(row.error?' · '+row.error:'');summary.append(small);detail.append(summary);
        const tools=document.createElement('div');tools.className='contentactions';
        function action(label,fn){const button=document.createElement('button');button.className='actionpill';button.textContent=label;button.onclick=()=>safe(fn);tools.append(button);}
        action('Copy',()=>copyText(core.redactText(row.value)));action('Save',()=>save([row]));
        if(href)action('Peek',()=>{const existing=records.find(record=>record.value===href),described=createNousMedia().describe(href,sourceContextURL(),'',false);return showPreview(existing||{type:described?'Video':'Links',value:href,url:true,label:'Extracted URL',source:'Extraction rule · '+row.rule.name,...described},tools);});
        detail.append(tools);
        detail.addEventListener('toggle',()=>{if(!detail.open||detail.dataset.loaded)return;detail.dataset.loaded='true';const basic=document.createElement('div');basic.dataset.nousFeature='basicDetails';const full=document.createElement('div');full.className='contentvalue';full.textContent=row.value;const provenance=document.createElement('p');provenance.className='contentnote';provenance.textContent=row.rule.name+' · '+row.capturedAt+' · '+(row.sourceDocumentUrl||row.sourcePageUrl);basic.append(full,provenance);detail.append(basic);const data=document.createElement('pre');data.className='contentvalue';data.dataset.nousFeature='diagnostics';data.textContent=JSON.stringify(row,null,2);detail.append(data);const address=url(row.sourceDocumentUrl||row.sourcePageUrl);if(address){const a=document.createElement('a');a.textContent='Open source';a.href=address;a.target='_blank';a.rel='noopener noreferrer';detail.append(a);}});
        list.append(detail);
      }
      if(rows.length>state.limit){const more=document.createElement('button');more.className='more';more.textContent='Show '+Math.min(60,rows.length-state.limit)+' more';more.onclick=()=>{state.limit+=60;renderResults();};list.append(more);}
    }
    function sourceContextURL(){return state.source?.baseUrl||contentContext().url;}
    async function captureSource(signal){
      const method=readRule().method,format=method==='jsonpath'?'json':['css','xpath'].includes(method)?'html':undefined;
      const kind=q('source').value;if(kind==='file'&&!state.fileName)throw Error('Load a local text/HTML/JSON file first.');const input={text:q('input').value,name:kind==='file'?state.fileName+(state.fileEdited?' (edited)':''):'Pasted text',selection:state.selection,format};
      state.source=await state.sources.capture(kind,input,signal);state.sourceFormat=format;q('source-note').textContent=state.source.name+' · '+state.source.characters+' characters · '+state.source.documents.length+' document(s) · '+state.source.capturedAt+(state.source.privacyRedacted?' · sensitive values redacted':'')+'. '+(state.source.warnings.join(' ')||'Snapshot only; no assets fetched.');
      q('source-data').textContent=state.source.documents.map(doc=>'SOURCE: '+doc.name+'\n'+doc.text).join('\n\n').slice(0,10000)+(state.source.characters>10000?'\n[Preview limited to 10,000 characters]':'');return state.source;
    }
    async function execute(manual=true,refresh=false){
      stop('Preparing extraction…');const generation=state.generation,abort=new AbortController();state.abort=abort;q('run').disabled=true;q('run').setAttribute('aria-busy','true');q('cancel').disabled=false;
      try{const rule=readRule(),format=rule.method==='jsonpath'?'json':['css','xpath'].includes(rule.method)?'html':undefined;if(refresh||!state.source||state.sourceFormat!==format)await captureSource(abort.signal);const result=await state.engine.run(rule,state.source,{signal:abort.signal});if(generation!==state.generation||!workbenchOpen)return;
        state.result=result;state.stale=false;state.selected=new Set(result.rows.map(row=>row.id));state.limit=60;
        q('stage-view').replaceChildren();for(const [value,label]of [[-1,'Final results'],...result.stages.map(stage=>[stage.index,stage.name+' · '+stage.input+' → '+stage.output])]){const option=document.createElement('option');option.value=String(value);option.textContent=label;q('stage-view').append(option);}q('stage-view').value='-1';
        renderStages();renderResults();const resultStatus=result.partial||result.warnings.length?'warning':result.counts.results?'success':'info';status(result.counts.results+' extracted values · '+result.counts.duplicates+' duplicates'+(result.partial?' · partial':'')+(result.warnings.length?' · '+result.warnings.join(' '):''),resultStatus);
        if(manual)for(const action of result.actions){const rows=result.stages[action.stage].rows,atStage={...result,stages:result.stages.slice(0,action.stage+1)};if(action.op==='save'){const saved=await state.io.save(rows,atStage);state.savedCapture=saved.id;q('open-capture').hidden=false;status(saved.error||'Saved '+saved.count+' results to Content captures.'+(state.result.partial?' Extraction scope is partial.':state.result.warnings.length?' Extraction has warnings.':''),saved.error||state.result.partial||state.result.warnings.length?'warning':'success');}else if(action.op==='export')exportRows(action.format,rows,atStage);}else if(result.actions.length)status('Live results updated. Save/export pipeline actions wait for explicit Run.'+(result.warnings.length?' '+result.warnings.join(' '):''),resultStatus==='warning'?'warning':'info');
      }catch(error){if(generation===state.generation)status(error.name==='AbortError'?'Cancelled.':error.message||String(error),error.name==='AbortError'?'info':'error');}
      finally{if(generation===state.generation){q('run').disabled=false;q('run').setAttribute('aria-busy','false');q('cancel').disabled=true;state.abort=null;}}
    }
    on(q('preset'),'change',()=>{const preset=spec.presets.find(rule=>rule.id===q('preset').value);if(!preset)return;state.standardRuleId=preset.id;q('source').value=preset.source==='pasted'?'visible':preset.source;sourceUI();changed(true);});
    on(q('source'),'change',()=>{sourceUI();changed(true);});
    for(const id of ['name','category','pattern','flags','group','attribute'])on(q(id),'input',()=>changed());
    on(q('method'),'change',()=>{methodUI();changed(true);});on(q('output'),'change',()=>{methodUI();changed();});
    on(q('input'),'input',()=>{if(q('source').value==='file')state.fileEdited=true;changed(true);});on(q('live'),'change',()=>{if(q('live').checked)changed();else stop('Live evaluation paused.');});
    on(q('run'),'click',()=>execute(true));on(q('refresh'),'click',async()=>{stop('Capturing source…');state.stale=true;q('count').textContent='Previous run; source refreshing. Run to update.';q('run').disabled=true;q('run').setAttribute('aria-busy','true');const generation=state.generation,abort=new AbortController();state.abort=abort;q('cancel').disabled=false;try{await captureSource(abort.signal);if(generation===state.generation){status('Source snapshot captured. Run a rule to extract values.'+(state.source.warnings.length?' '+state.source.warnings.join(' '):''),state.source.warnings.length?'warning':'success');if(q('live').checked)execute(false);}}catch(error){if(generation===state.generation)status(error.message,error.name==='AbortError'?'info':'error');}finally{if(generation===state.generation){state.abort=null;q('cancel').disabled=true;q('run').disabled=false;q('run').setAttribute('aria-busy','false');}}});on(q('cancel'),'click',()=>stop());on(q('source-preview'),'click',()=>{q('source-data').hidden=!q('source-data').hidden;});
    on(q('library'),'change',()=>safe(()=>{const rule=[...spec.presets,...state.store.state().rules].find(rule=>rule.id===q('library').value);if(rule)apply(rule);}));
    on(q('new'),'click',()=>apply({...spec.presets[0],id:state.store.id(),name:'New rule',category:'Personal',pattern:'',source:q('source').value,stages:[]}));
    on(q('rule-save'),'click',()=>safe(async()=>{const rule=readRule();if(rule.id.startsWith('builtin.'))rule.id=state.store.id();await state.store.save('rules',rule,state.ruleBase);state.ruleBase=JSON.parse(JSON.stringify(rule));state.draftDirty=false;state.ruleId=rule.id;library();q('library').value=rule.id;q('rule-delete').disabled=false;status(state.store.state().error||(state.store.state().scope==='global'?'Rule saved globally.':'Rule saved for this website only.'),state.store.state().error?'warning':'success');}));
    on(q('rule-copy'),'click',()=>safe(async()=>{const rule=readRule();rule.id=state.store.id();rule.name+=' copy';await state.store.save('rules',rule,null);library();apply(rule);}));
    on(q('rule-delete'),'click',()=>safe(async()=>{await state.store.remove('rules',state.ruleId,state.ruleBase);library();apply(spec.presets[0]);}));
    on(q('stage-add'),'click',()=>{if(state.stages.length>=spec.limits.stages){status('Pipeline stage limit reached.','warning');return;}state.stages.push({op:'trim'});renderStages();changed();});
    on(q('pipeline-library'),'change',()=>{const pipeline=state.store.state().pipelines.find(item=>item.id===q('pipeline-library').value);if(pipeline){state.pipelineId=pipeline.id;state.pipelineBase=JSON.parse(JSON.stringify(pipeline));state.stages=JSON.parse(JSON.stringify(pipeline.stages));q('pipeline-name').value=pipeline.name;renderStages();changed();state.pipelineDirty=false;}});
    on(q('pipeline-name'),'input',()=>{state.pipelineDirty=true;});
    async function savePipeline(duplicate=false){const item={id:!duplicate&&state.pipelineId||state.store.id(),name:(q('pipeline-name').value||'Pipeline')+(duplicate?' copy':''),category:q('category').value||'Personal',stages:state.stages};await state.store.save('pipelines',item,duplicate?null:state.pipelineBase);state.pipelineBase=JSON.parse(JSON.stringify(item));state.pipelineDirty=false;state.pipelineId=item.id;library();status(state.store.state().error||(state.store.state().scope==='global'?'Pipeline saved globally.':'Pipeline saved for this website only.'),state.store.state().error?'warning':'success');}
    on(q('pipeline-save'),'click',()=>safe(()=>savePipeline()));on(q('pipeline-copy'),'click',()=>safe(()=>savePipeline(true)));on(q('pipeline-delete'),'click',()=>safe(async()=>{await state.store.remove('pipelines',state.pipelineId,state.pipelineBase);state.pipelineId='';state.stages=[];library();renderStages();changed();}));
    on(q('config-import'),'click',()=>q('config-file').click());on(q('config-export'),'click',()=>download(state.store.exportConfig(),'json','nous-extraction-rules'));on(q('config-copy'),'click',()=>copyText(state.store.exportConfig()));
    on(q('config-file'),'change',async()=>{const file=q('config-file').files?.[0];if(!file)return;try{if(file.size>spec.limits.configBytes)throw Error('Configuration exceeds 512 KiB.');await state.store.importConfig(await file.text());library();status(state.store.state().error||'Rules and pipelines imported.',state.store.state().error?'warning':'success');}catch(error){status(error.message,error.name==='AbortError'?'info':'error');}finally{q('config-file').value='';}});
    on(q('file-button'),'click',()=>q('file').click());on(q('file'),'change',async()=>{const file=q('file').files?.[0];if(!file)return;try{if(file.size>spec.limits.input)throw Error('Local file exceeds 512 KiB.');state.fileName=file.name;state.fileEdited=false;const text=await file.text();if(text.includes('\u0000'))throw Error('Binary files are unsupported; import UTF-8 text/HTML/JSON.');q('input').value=text;changed(true);status('File loaded locally. Run to extract.','success');}catch(error){status(error.message,error.name==='AbortError'?'info':'error');}finally{q('file').value='';}});
    for(const id of ['search','unique','sort'])on(q(id),id==='search'?'input':'change',()=>{state.limit=60;renderResults();});
    on(q('stage-view'),'change',()=>{state.selected=new Set(viewRows().map(row=>row.id));state.limit=60;renderResults();});on(q('select-all'),'click',()=>{for(const row of filteredRows())state.selected.add(row.id);renderResults();});on(q('select-none'),'click',()=>{state.selected.clear();renderResults();});
    on(q('copy'),'click',()=>safe(()=>{if(!selectedRows().length)throw Error('Select at least one result.');copyText(state.io.exportResults(selectedRows(),'text',false,state.result));}));on(q('save'),'click',()=>safe(()=>save()));on(q('export'),'click',()=>safe(()=>exportRows()));
    on(q('open-capture'),'click',()=>{if(adapters.openCapture)return safe(()=>adapters.openCapture(state.savedCapture));setWorkbenchView(false,false);setContentView(true);contentSelection=state.savedCapture;contentTechnical=true;$('#content-technical').checked=true;refreshContentHistory();$('#content-history').value=state.savedCapture;$('#content-category').value='all';renderContent();});
    on(document,'visibilitychange',()=>{if(document.hidden&&workbenchOpen)stop('Paused while document is hidden.');});
    state.setMode=mode=>{if(mode===state.mode)return;state.mode=mode;stop(null);q('preset').value=state.standardRuleId;status('Results and draft retained. Run '+(mode==='standard'?q('preset').selectedOptions[0].textContent:'the current rule')+' to update.');};
    const unsubscribeLibrary=state.store.subscribe(()=>{library();const saved=state.store.state().rules.find(rule=>rule.id===state.ruleId);if(saved&&!state.draftDirty&&JSON.stringify(saved)!==JSON.stringify(state.ruleBase)){apply(saved);status('Saved rule updated from another Nous instance.');}else if(!saved&&state.ruleBase&&!state.draftDirty){apply(spec.presets[0]);status('Rule removed in another Nous instance.');}const pipeline=state.store.state().pipelines.find(item=>item.id===state.pipelineId);if(pipeline&&!state.pipelineDirty&&JSON.stringify(pipeline)!==JSON.stringify(state.pipelineBase)){state.pipelineBase=JSON.parse(JSON.stringify(pipeline));state.stages=JSON.parse(JSON.stringify(pipeline.stages));q('pipeline-name').value=pipeline.name;renderStages();}else if(!pipeline&&state.pipelineId&&!state.pipelineDirty){state.pipelineId='';state.pipelineBase=null;state.stages=[];renderStages();}});
    state.resumeFocus=()=>{if(state.pendingStages){state.pendingStages=false;renderStages();}};
    state.stop=stop;state.render=renderResults;state.destroy=()=>{unsubscribeLibrary();stop(null);state.engine.destroy();state.source=null;state.result=null;state.selection=null;q('input').value='';q('source-data').textContent='';};state.execute=execute;
    library();apply(spec.presets[0]);if(!interfaceVisible('ruleEditor')){q('source').value='visible';sourceUI();}return state;
  }
  function setWorkbenchView(open,redraw=true){
    if(open&&elementsOpen)setElementsView(false);
    if(open===workbenchOpen)return;
    if(open){if(contentOpen)setContentView(false,false);if(settingsOpen)setSettingsView(false,false);if(sourcesOpen)setSourcesView(false,false);if(previewActive&&(currentScan?.mode==='host'||peekFrame!==inspectedFrame))closePreview();if(revealSession)endReveal(false);if(!workbenchController)workbenchController=createWorkbenchController();workbenchController.selection=workbenchController.sources.selection()||workbenchController.selection;workbenchController.view={mainHeight,full,previewHeight};mainHeight=vh()-12;if(previewActive)previewHeight=Math.min(previewHeight,vh()*.18);full=true;}
    else{workbenchController?.stop('Workbench paused. Captured source remains in memory.');if(workbenchController?.view){({mainHeight,full,previewHeight}=workbenchController.view);}}
    workbenchOpen=open;$('#wb-panel').hidden=!open;$('#items').hidden=open;$('.listhead').hidden=open;$('.searchline').hidden=open;$('.tools').hidden=open||!(preferences.visibility.scan||preferences.visibility.copy||preferences.visibility.save);$('#workbenchtab').classList.toggle('active',open);$('#workbenchtab').setAttribute('aria-pressed',String(open));sheet.classList.toggle('workbench-active',open);if(open){for(const {button}of tabs.values()){button.classList.remove('active');button.setAttribute('aria-pressed','false');}workbenchController.render();}
    if(redraw)render();layout();
  }
  /* NOUS_WORKBENCH_MODULE_END */
  function scanDocument(doc,url,resourceTiming,base=doc.baseURI,depth=0,budget={data:0,inline:0,config:0,nodes:0,frames:0,roots:0,limited:false}){
    const records=[], seen=new Set(), discoveries=new Map(), media=createNousMedia(), restrictedMedia=media.privateDocument(doc.host?.ownerDocument||doc,url);
    let skipped=0;if(!budget.pageUrl)budget.pageUrl=url;
    function resourceAttribution(type,value,label,source){
      let classification='Unknown ownership',confidence='low',explanation='No subject ownership is established by a URL or filename.',category='Unknown or unattributed resources';
      if(/^(?:https?:\/\/[^/]+)?\/(?:api\/(?:v\d+\/)?|backend-api\/)?(?:chats?|conversations?|messages?|sync|sessions?|oauth|auth|login|logout|modmail|inbox|account|settings)(?:[/?#]|$)|[?&#](?:access_token|sessionid|conversation_id|sync_token)=/i.test(value)||/^(?:csrf.*|xsrf.*|session(?:id|[-_].*)?|auth(?:[-_]?token|orization)?|token)$/i.test(label||'')){
        classification='Session-shaped infrastructure';category='Authenticated-session infrastructure';confidence='medium';explanation='Session-shaped endpoint or metadata; this does not identify a user or prove an authenticated session.';
      }else if(/^(Network|Scripts|Images)$/.test(type)&&(/https?:\/\/(?:[^/]+\.)?(?:google-analytics\.com|doubleclick\.net|googletagmanager\.com)(?:\/|$)|https?:\/\/(?:analytics|tracking|telemetry)\.[^/]+\//i.test(value)||/https?:\/\/[^/]+\/(?:(?:api|g)\/)?(?:collect|beacon|tracking|pixel)(?:[./_-]|$)/i.test(value))){
        classification='Advertising or analytics infrastructure';category='Advertisements';confidence='medium';explanation='Heuristic analytics/ad URL evidence, not a relationship to the page subject.';
      }else if(type==='Metadata'){
        classification='Page-declared metadata';category='Metadata';confidence='medium';explanation='Declared by the document; not independently verified.';
      }else if(type==='Network'||/Performance API/i.test(source||'')){
        classification='Background network observation';category='Background application resources';explanation='Resource timing records loading, not content relevance, authorship or identity.';
      }else if(/^(Scripts|Styles|Frames)$/.test(type)){
        let external=false;try{const asset=new URL(value),page=new URL(url),related=/(^|\.)wikipedia\.org$/i.test(page.hostname)&&/(^|\.)(?:wikipedia\.org|wikimedia\.org|wikimediafoundation\.org)$/i.test(asset.hostname)||/(^|\.)reddit\.com$/i.test(page.hostname)&&/(^|\.)(?:reddit\.com|redd\.it|redditstatic\.com|redditmedia\.com)$/i.test(asset.hostname);external=asset.origin!==page.origin&&!related;}catch{}
        classification=external?'Third-party dependency':'First-party infrastructure';category=external?'External references':'Background application resources';confidence='medium';explanation='Technical declaration and hosting origin; ownership and page-subject relevance are unverified.';
      }else if(source){
        classification='DOM resource declaration';category=/^(Images|Video|Audio)$/.test(type)?'Media':'External references';confidence='medium';explanation='Declared in page markup or DOM state; visibility, ownership and subject relevance require supporting evidence.';
      }
      return {category,attribution:{classification,confidence,explanation,evidence:source?[source]:[],subject:null}};
    }
    function add(type,value,label,source,asText=false){
      if(value==null)return;value=String(value).trim();if(!value||value.length>6000&&!(type==='Video'&&/^data:/i.test(value)&&value.length<=media.LIMIT.encoded))return;
      if(!asText){
        if(/^javascript:/i.test(value)||/^data:/i.test(value)&&type!=='Video')return;
        try{value=new URL(value,base).href;}catch{return;}
      }
      const key=type+'\u0000'+value;if(seen.has(key))return;
      if(records.length>=2500){skipped++;return;}
      seen.add(key);
      records.push({type,label:String(label||type).trim().replace(/\s+/g,' ').slice(0,150),value,source:source||'',url:!asText,...resourceAttribution(type,value,label,source)});
    }
    function discovered(type,value,label,source,details={},relativeTo=base){
      if(!value)return;
      try{value=new URL(String(value).trim(),relativeTo).href;}catch{return;}
      if(!/^https?:\/\//i.test(value)&&!(type==='Video'&&(details.session&&/^blob:/i.test(value)||details.inline&&/^data:/i.test(value))))return;
      const key=type+'\u0000'+value, previous=discoveries.get(key);
      if(previous){
        if(!previous.source.split(' · ').includes(source))previous.source+=' · '+source;
        if(details.mediaEvidence){previous.mediaEvidence=previous.mediaEvidence||[];for(const item of details.mediaEvidence)if(previous.mediaEvidence.length<8&&!previous.mediaEvidence.some(old=>old.source===item.source&&old.sourceDocumentUrl===item.sourceDocumentUrl))previous.mediaEvidence.push(item);}
        if(details.mediaKind){if(!previous.format||details.manifest){for(const key of ['mediaKind','format','mime','manifest','confidence'])if(details[key])previous[key]=details[key];}if(details.objectKind&&details.objectKind!=='unknown')previous.objectKind=details.objectKind;previous.label=media.label({...previous,observed:previous.observed||details.observed});}
        if(details.observed){previous.observed=true;previous.label=previous.label.replace('Playback unverified','Observed in page');}
        return;
      }
      if(details.inline){if(budget.inline>=8||budget.data+value.length>media.LIMIT.encoded){budget.limited=true;return;}budget.inline++;budget.data+=value.length;}
      const count=records.length;add(type,value,label,source);
      if(records.length>count){Object.assign(records[count],details);discoveries.set(key,records[count]);}
    }
    function video(value,source,mime='',context=false,observed=false,extra={},relativeTo=base){
      if(restrictedMedia)return;
      const info=media.describe(value,relativeTo,mime,context,{...extra,observed});if(!info||extra.element&&media.privateElement(extra.element))return;
      if(extra.declaration)info.declaration=extra.declaration;
      if(info.inline&&info.value.length>media.LIMIT.encoded){budget.limited=true;return;}
      const {value:address,...details}=info;
      discovered('Video',address,media.label(info),source,{...details,mediaEvidence:[{source,sourceDocumentUrl:url,mime,context:!!context,observed:!!observed}],mediaDocumentUrl:url,mediaPageUrl:budget.pageUrl});
    }
    function font(value,source,description='',format='',relativeTo=base){
      let path;try{path=new URL(value,relativeTo).pathname;}catch{return;}
      format=format||path.match(/\.(woff2?|ttf|otf|ttc|otc|eot)$/i)?.[1]||'';
      discovered('Styles',value,'Font'+(format?' · '+format.toUpperCase():'')+(description?' · '+description:''),source,{font:true,format},relativeTo);
    }
    const all=(selector,fn)=>doc.querySelectorAll(selector).forEach(fn);
    const attrs=(el,type,fields,label)=>fields.forEach(field=>{const value=el.getAttribute(field);if(value)add(type,value,label||el.tagName.toLowerCase(),el.tagName.toLowerCase()+'['+field+']');});
    all('a[href],area[href]',el=>attrs(el,'Links',['href'],el.textContent.trim()||el.getAttribute('aria-label')||'Link'));
    all('form[action]',el=>attrs(el,'Links',['action'],'Form action'));
    all('img',el=>{attrs(el,'Images',['src','data-src','data-original'],el.alt||'Image');if(el.currentSrc)add('Images',el.currentSrc,el.alt||'Image','img.currentSrc');});
    function addSrcset(el,attribute,source){
      const set=el.getAttribute(attribute)||'';
      let position=0;
      while(position<set.length){
        while(position<set.length&&/[\s,]/.test(set[position]))position++;
        const start=position;while(position<set.length&&!/\s/.test(set[position]))position++;
        let url=set.slice(start,position);
        if(/,$/.test(url))url=url.replace(/,+$/,'');
        else while(position<set.length&&set[position]!==',')position++;
        if(url)add('Images',url,'Responsive image',source);
      }
    }
    all('img[srcset],source[srcset]',el=>addSrcset(el,'srcset','srcset'));
    all('video',el=>{const state=media.state(el),active=media.address(el.currentSrc||el.getAttribute('src'),base);['src','data-src'].forEach(name=>{const value=el.getAttribute(name),selected=!!value&&media.address(value,base)===active;video(value,'video['+name+']',el.getAttribute('type')||'',true,state.observed&&selected,{element:el,objectKind:selected?state.objectKind:'unknown'});});attrs(el,'Images',['poster'],'Video poster');video(el.currentSrc,'video.currentSrc','',true,state.observed,{element:el,...state});});
    all('audio',el=>{attrs(el,'Audio',['src','data-src'],'Audio');if(el.currentSrc)add('Audio',el.currentSrc,'Audio','audio.currentSrc');});
    all('source[src]',el=>{if(el.closest('video'))video(el.getAttribute('src'),'video source',el.getAttribute('type')||'',true,false,{element:el});else attrs(el,el.closest('audio')?'Audio':'Images',['src'],'Source');});
    /* Code examples and deferred templates expose declarations even when their
       sandboxed output is inaccessible or the video has never loaded. Parsing
       stays in detached template contents: no execution, upgrades or requests. */
    all('pre,code,template',el=>{
      if(restrictedMedia||media.privateElement(el)||el.tagName.toLowerCase()==='code'&&el.closest('pre'))return;
      const text=el.tagName.toLowerCase()==='template'?el.innerHTML:el.textContent||'';
      if(!/<(?:video|source)\b/i.test(text))return;
      if(text.length>131072||(budget.markup||0)+text.length>524288||(budget.samples||0)>=32){budget.limited=true;return;}
      budget.markup=(budget.markup||0)+text.length;budget.samples=(budget.samples||0)+1;
      const owner=doc.ownerDocument||doc;if(!owner.createElement)return;
      const template=owner.createElement('template');template.innerHTML=text;
      let sourceBase=base;const declared=template.content.querySelector('base[href]')?.getAttribute('href');
      if(declared)try{const resolved=new URL(declared,base);if(/^https?:$/.test(resolved.protocol))sourceBase=resolved.href;}catch{}
      const declaration=el.tagName.toLowerCase()==='template'?'Template declaration':'Code example declaration',nodes=template.content.querySelectorAll('video,source');
      if(nodes.length>128)budget.limited=true;
      Array.from(nodes).slice(0,128).forEach(node=>{
        if(node.closest('audio')||media.privateElement(node))return;
        const context=node.tagName.toLowerCase()==='video'||!!node.closest('video');
        for(const attr of Array.from(node.attributes||[]))if(/^(?:src|data-(?:src|source|video|url|original|lazy-src|video-src|source-src))$/i.test(attr.name)&&!/^\s*blob:/i.test(attr.value))video(attr.value,declaration,node.getAttribute('type')||'',context,false,{element:el,declaration},sourceBase);
      });
    });
    all('script[src]',el=>attrs(el,'Scripts',['src'],'JavaScript'));
    const linkElements=doc.querySelectorAll('link[href],link[imagesrcset]');
    linkElements.forEach(el=>{const rel=el.rel||'link';add(/stylesheet/i.test(rel)?'Styles':/icon|image/i.test(rel)?'Images':/modulepreload/i.test(rel)?'Scripts':'Links',el.getAttribute('href'),rel,'link[rel]');});
    all('iframe[src],frame[src],embed[src],object[data]',el=>attrs(el,'Frames',el.tagName.toLowerCase()==='object'?['data']:['src'],el.title||'Embedded content'));
    all('[style]',el=>{for(const match of (el.getAttribute('style')||'').matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi))add('Images',match[2],'Inline background','style=url()');});
    all('meta[content]',el=>add('Metadata',el.content,el.getAttribute('property')||el.getAttribute('name')||el.getAttribute('http-equiv')||'meta','meta',true));
    add('Metadata',doc.title||doc.querySelector('title')?.textContent||'(untitled)','Page title','document.title',true);
    add('Metadata',url,'Page address','location',true);
    if(resourceTiming?.getEntriesByType)resourceTiming.getEntriesByType('resource').forEach(entry=>add('Network',entry.name,entry.initiatorType||'Resource','Performance API'));
    if(records.length<2500){
      const preloadTypes={image:'Images',script:'Scripts',style:'Styles',video:'Video',audio:'Audio'};
      linkElements.forEach(el=>{
        const rel=el.rel||'', as=(el.getAttribute('as')||'').toLowerCase();
        if(!/(?:^|\s)preload(?:\s|$)/i.test(rel)||!Object.prototype.hasOwnProperty.call(preloadTypes,as))return;
        if(as==='video')video(el.getAttribute('href'),'Video preload',el.getAttribute('type')||'',true,false,{element:el});else add(preloadTypes[as],el.getAttribute('href'),rel,'link[rel]');
        if(as==='image')addSrcset(el,'imagesrcset','link[imagesrcset]');
      });
    }
    if(records.length<2500){
      /* Read declarations only; inaccessible CSSOM rules are isolated per sheet. */
      const sheets=new Set();
      function readSheet(sheet,parentBase=base){
        if(!sheet||sheets.has(sheet))return;sheets.add(sheet);
        const sheetBase=sheet.href||parentBase;
        let rules;try{rules=sheet.cssRules;}catch{return;}
        readRules(rules,sheetBase);
      }
      function readRules(rules,sheetBase){
        for(const rule of Array.from(rules||[])){
          if(records.length>=2500)break;
          if(rule.styleSheet)readSheet(rule.styleSheet,sheetBase);
          if(rule.type===5&&rule.style){
            const style=rule.style, description=['font-family','font-weight','font-style'].map(key=>style.getPropertyValue(key)).filter(Boolean).join(' · ');
            for(const match of style.getPropertyValue('src').matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)\s*(?:format\(\s*['"]?([^)'"\s]+)['"]?\s*\))?/gi))font(match[1]||match[2]||match[3],'@font-face',description,match[4]||'',sheetBase);
          }else if(rule.cssRules)readRules(rule.cssRules,sheetBase);
        }
      }
      Array.from(doc.styleSheets||[]).forEach(sheet=>readSheet(sheet));
      linkElements.forEach(el=>{
        const href=el.getAttribute('href'), mime=el.getAttribute('type')||'';
        if(/(?:^|\s)preload(?:\s|$)/i.test(el.rel||'')&&((el.getAttribute('as')||'').toLowerCase()==='font'||/font|woff|opentype/i.test(mime)))font(href,'Font preload','',mime.replace(/^(?:font\/|application\/(?:x-font-|font-)?)/i,'').replace(/^vnd.ms-fontobject$/i,'eot'));
        video(href,'Link',mime,(el.getAttribute('as')||'')==='video',false,{element:el});
      });
      const elements=doc.querySelectorAll('*'),scannedRoots=new WeakSet();
      function readShadow(el){
        if(!el.shadowRoot||scannedRoots.has(el.shadowRoot)||media.privateElement(el))return;
        scannedRoots.add(el.shadowRoot);
        if(budget.roots++<32){const nested=scanDocument(el.shadowRoot,url,null,base,depth,budget);nested.records.filter(row=>row.type==='Video'||row.font).forEach(row=>discovered(row.type,row.value,row.label,'Open Shadow DOM · '+row.source,row));}
        else budget.limited=true;
      }
      /* Reserve the existing shadow budget for exposed media/source declarations
         before decorative controls can exhaust it. Never open a closed root. */
      for(let i=0;i<Math.min(elements.length,15000);i++){const el=elements[i];if(el.shadowRoot&&!media.privateElement(el)&&el.shadowRoot.querySelector('video,source,pre,code,template'))readShadow(el);}
      elements.forEach(el=>{
        if(records.length>=2500)return;
        if(++budget.nodes>15000){budget.limited=true;return;}
        readShadow(el);
        for(const attr of Array.from(el.attributes||[])){
          if(/^data-/.test(attr.name)&&!/src|url|href|file|stream|hls|dash|manifest|base64|encoded|source|lazy|original/i.test(attr.name)&&!/^(?:https?:|blob:|data:|\/|\.\.?\/|[{[])/i.test(attr.value))continue;
          if(/^(?:href|src|data-)/i.test(attr.name)){
            const context=(el.tagName.toLowerCase()==='video'||!!el.closest('video')||/video|movie|hls|dash|manifest/i.test(attr.name))&&! /poster|thumb|subtitle|audio/i.test(attr.name);
            if(el.tagName.toLowerCase()!=='audio'&&!el.closest('audio')&&!/poster|thumb|subtitle|audio/i.test(attr.name))video(attr.value,el.tagName.toLowerCase()+'['+attr.name+']',el.getAttribute('type')||'',context,false,{element:el,encoded:/base64|encoded/i.test(attr.name)});
            if(/^data-/i.test(attr.name)&&/^[\[{]/.test(attr.value.trim())&&!media.privateElement(el))readJSON(attr.value,'Data JSON');
          }
        }
      });
      function readJSON(text,source){
        if(text.length>1000000||budget.config+text.length>2000000){budget.limited=true;return;}budget.config+=text.length;
        let data;try{data=JSON.parse(text);}catch{return;}
        let visited=0;
        function walk(value,context=false,depth=0){
          if(++visited>10000||depth>20||records.length>=2500){budget.limited=true;return;}
          if(Array.isArray(value)){value.forEach(item=>walk(item,context,depth+1));return;}
          if(!value||typeof value!=='object')return;
          const mime=typeof value.type==='string'?value.type:typeof value.mimeType==='string'?value.mimeType:typeof value.encodingFormat==='string'?value.encodingFormat:'';
          const player=context||/^video\//i.test(mime)||/VideoObject/i.test(value['@type']||'');
          for(const [key,item] of Object.entries(value)){
            if(/poster|thumb|subtitle|caption|audio|image|track|license|authorization|token|password|secret|^@/i.test(key))continue;
            const next=player||/video|movie|sources|playlist|hls|dash|manifest/i.test(key);
            if(typeof item==='string'&&(/^(?:https?:|blob:|data:|\/|\.\/|\.\.\/)/i.test(item)||/\.(?:mp4|m3u8|mpd|webm)(?:[?#]|$)/i.test(item)||next&&/base64|encoded/i.test(key)))video(item,source,/url|src|file|contentUrl|video|hls|dash|manifest|base64|encoded/i.test(key)?mime:'',next&&/url|src|file|contentUrl|video|hls|dash|manifest|base64|encoded/i.test(key),false,{role:/embedUrl|playerUrl/i.test(key)?'player':'',encoded:/base64|encoded/i.test(key)});
            else if(typeof item==='object')walk(item,next,depth+1);
          }
        }
        walk(data);return true;
      }
      all('script:not([src])',el=>{
        if(media.privateElement(el))return;
        const text=el.textContent||'';if(readJSON(text,'Embedded JSON'))return;
        if(text.length>1000000||budget.config>2000000)return;
        const assigned=text.match(/(?:^|[;\n])\s*(?:(?:var|let|const)\s+|window\.)?[\w.$]+\s*=\s*([\s\S]*?)\s*;?\s*$/);if(assigned&&readJSON(assigned[1],'Player configuration'))return;
        for(const match of text.matchAll(/(["'])((?:\\[\s\S]|(?!\1)[^\\])*)\1/g)){
          const prefix=text.slice(Math.max(0,match.index-120),match.index),key=prefix.match(/(?:["']?)([\w-]+)(?:["']?)\s*[:=]\s*$/)?.[1]||'',context=/video|player|sources|playlist|hls|dash|manifest/i.test(prefix)&&/src|url|file|video|hls|dash|manifest|encoded|base64/i.test(key);
          if(/poster|thumb|audio|subtitle|caption|track|image/i.test(key))continue;
          video(media.literal(match[2]),'Embedded URL','',context,false,{encoded:/base64|encoded/i.test(key)});
        }
      });
      all('meta[content]',el=>{
        const key=el.getAttribute('property')||el.getAttribute('name')||'',value=el.getAttribute('content');
        if(/^(?:og:video(?::(?:url|secure_url))?|twitter:player(?::stream)?)$/i.test(key))video(value,'Video metadata',doc.querySelector('meta[property="og:video:type"]')?.getAttribute('content')||'',true,false,{element:el,role:/^twitter:player$/i.test(key)?'player':''});
      });
      all('[itemprop="contentUrl"],[itemprop="embedUrl"]',el=>{if(el.closest('[itemtype*="VideoObject"]'))video(el.getAttribute('content')||el.getAttribute('href')||el.getAttribute('src'),'Video microdata','',true,false,{element:el,role:el.getAttribute('itemprop')==='embedUrl'?'player':''});});
      all('iframe[src],frame[src]',el=>{const src=el.getAttribute('src')||'';if(/(?:\/embed\/|\/player(?:[/?]|$)|player\.|youtube(?:-nocookie)?\.com|vimeo\.com)/i.test(src)||/video|player/i.test(el.getAttribute('title')||''))video(src,'Embedded player address','text/html',true,false,{element:el,role:'player'});});
      all('video,[data-player],[data-video]',el=>{if(media.privateElement(el))return;for(const name of ['playerConfig','__playerConfig']){const descriptor=Object.getOwnPropertyDescriptor(el,name);if(descriptor?.value&&typeof descriptor.value==='object'){try{let visits=0,serialized=0;const visited=new WeakSet(),clean=(value,depth=0)=>{serialized+=typeof value==='string'?value.length*6+64:64;if(++visits>10000||depth>12||serialized>1000000){budget.limited=true;return;}if(!value||typeof value!=='object'){if(typeof value==='string'&&value.length>1000000){budget.limited=true;return;}return typeof value==='function'?undefined:value;}if(visited.has(value))return;visited.add(value);const out=Array.isArray(value)?[]:{},keys=Array.isArray(value)?Array.from({length:Math.min(256,value.length)},(_,i)=>String(i)):['sources','source','playlist','video','videos','streams','stream','urls','url','src','file','contentUrl','embedUrl','type','mimeType','hls','dash','manifest','mp4','webm','base64','encodedVideo'];for(const key of keys){const desc=Object.getOwnPropertyDescriptor(value,key);if(desc&&'value' in desc)out[key]=clean(desc.value,depth+1);}return out;};readJSON(JSON.stringify(clean(descriptor.value)),'Accessible player configuration');}catch{}}}});
      if(depth===0&&typeof platformContext!=='undefined'&&platformContext?.evidence)for(const item of platformContext.evidence()){if(item.url===url)readJSON(JSON.stringify(item.config),'Accessible player configuration · isolated collector');}
      if(resourceTiming?.getEntriesByType)resourceTiming.getEntriesByType('resource').forEach(entry=>{
        video(entry.name,'Performance API',entry.contentType||'');
        if(/\.(?:woff2?|ttf|otf|ttc|otc|eot)(?:[?#]|$)/i.test(entry.name)||/font|woff|opentype/i.test(entry.contentType||''))font(entry.name,'Performance API (recorded resource; rendering unverified)','',(entry.contentType||'').replace(/^(?:font\/|application\/(?:x-font-|font-)?)/i,''));
      });
    }
    if(depth<2&&records.length<2500){
      Array.from(doc.querySelectorAll('iframe,frame')).slice(0,20).forEach(frame=>{
        if(++budget.frames>20){budget.limited=true;return;}
        let child,timing;try{child=frame.contentDocument;if(!child||! /^(?:https?:|blob:|about:(?:blank|srcdoc)$)/i.test(child.URL))return;timing=frame.contentWindow?.performance;}catch{return;}
        const scan=scanDocument(child,child.URL,timing,child.baseURI,depth+1,budget);
        scan.records.filter(entry=>entry.type==='Video'||entry.font).forEach(entry=>discovered(entry.type,entry.value,entry.label,'Embedded player · '+entry.source,entry));
      });
    }
    return {url,records,skipped,mediaLimited:budget.limited};
  }
  /* NOUS_MEDIA_CORE_START */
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
  /* NOUS_MEDIA_CORE_END */
  function livePage(frame){
    if(!frame?.isConnected)return null;
    try{
      const doc=frame.contentDocument;
      if(!doc||doc.readyState==='loading'||! /^(https?:|blob:)/i.test(doc.URL))return null;
      if(!/^(text\/html|application\/xhtml\+xml)$/i.test(doc.contentType))return null;
      return {doc,url:doc.URL,timing:frame.contentWindow.performance};
    }catch{return null;}
  }
  function previewUrl(){
    return livePage(peekFrame)?.url||previewEntry?.value||'';
  }
  function updatePreviewAddress(url){
    const address=$('#previewaddress');
    address.textContent=url;
    address.title=url;$('#previewfulladdress').textContent=url;
    $('#previewopen').disabled=!/^https?:\/\//i.test(url);
  }
  function setScan(scan,frame=null){
    if(inspectedFrame&&inspectedFrame!==frame&&inspectedFrame!==peekFrame)inspectedFrame.remove();
    inspectedFrame=frame;
    currentScan=scan;
    records=scan.records;
    skipped=scan.skipped;
    const url=new URL(scan.url);
    const site=$('#site');
    site.textContent=url.protocol==='blob:'?'Local preview':url.host+(url.pathname==='/'?'':url.pathname)+url.search+url.hash;
    site.title=scan.url;
    $('#total').textContent=records.length.toLocaleString()+' found';
    $('#inspectback').hidden=!inspectionHistory.length;
    sheet.classList.toggle('has-history',inspectionHistory.length>0);
  }
  function collect(){
    const initial=!currentScan;
    setScan({...scanDocument(document,location.href,performance),mode:'host'});
    if(!initial&&typeof platformContext!=='undefined'&&platformContext){const url=location.href;platformContext.refreshEvidence().then(()=>{if(!closed&&currentScan?.mode==='host'&&location.href===url){setScan({...scanDocument(document,url,performance),mode:'host'});render();}});}
  }
  function scanMessage(mode,action){
    const html=mode==='html';
    const onlyDetails=records.every(entry=>entry.source==='document.title'||entry.source==='location');
    return (html?'HTML ':'Live ')+action+' complete · '+(onlyDetails?'page details only':records.length+' found')+'.'+(html?' No live network data.':'');
  }
  function waitForPeek(frame,signal){
    if(!frame||frame.dataset.loading!=='true'||signal.aborted)return Promise.resolve();
    return new Promise(resolve=>{
      const timeout=setTimeout(finish,2500);
      function finish(){
        clearTimeout(timeout);
        frame.removeEventListener('load',finish);
        signal.removeEventListener('abort',finish);
        resolve();
      }
      frame.addEventListener('load',finish,{once:true});
      signal.addEventListener('abort',finish,{once:true});
    });
  }
  async function loadInspection(url,frame,signal){
    const live=livePage(frame);
    if(live?.url===url){
      return {scan:{...scanDocument(live.doc,live.url,live.timing),mode:'live'},frame};
    }
    if(!/^https?:\/\//i.test(url))throw new Error('Page unavailable');
    const response=await fetch(url,{credentials:'same-origin',referrerPolicy:'no-referrer',signal});
    if(!response.ok||! /^(text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(response.headers.get('content-type')||'')){
      throw new Error('HTML unavailable');
    }
    const requested=new URL(url), fetched=new URL(response.url||url);
    requested.hash='';fetched.hash='';
    if(response.redirected||requested.href!==fetched.href)throw new Error('unverified-redirect');
    const html=await response.text();
    const template=document.createElement('template');
    template.innerHTML=html;
    const doc=template.content;
    const address=url;
    let base=address;
    const declaredBase=doc.querySelector('base[href]')?.getAttribute('href');
    if(declaredBase)try{
      const resolved=new URL(declaredBase,address);
      if(/^https?:$/.test(resolved.protocol))base=resolved.href;
    }catch{}
    return {scan:{...scanDocument(doc,address,null,base),mode:'html'},frame:null};
  }
  function cancelInspection(){
    if(pendingScanTimer!==null)clearTimeout(pendingScanTimer);
    pendingScanTimer=null;
    if(pendingScan)pendingScan.abort();
    pendingScan=null;
    $('#inspectpage').disabled=false;$('#inspectpage').setAttribute('aria-busy','false');$('#scan').setAttribute('aria-busy','false');
    $('#scan').disabled=false;
  }
  async function runInspection(read,apply,failure){
    cancelInspection();
    const request=new AbortController();
    pendingScan=request;
    $('#inspectpage').disabled=true;$('#inspectpage').setAttribute('aria-busy','true');$('#scan').setAttribute('aria-busy','true');
    $('#scan').disabled=true;
    pendingScanTimer=setTimeout(()=>{
      if(pendingScan===request&&!closed){
        cancelInspection();
        failure(new Error('timeout'));
      }
    },12000);
    try{
      const result=await read(request.signal);
      if(pendingScan!==request||request.signal.aborted||closed)return;
      apply(result);
    }catch(error){
      if(pendingScan===request&&!closed)failure(error);
    }finally{
      if(pendingScan===request)cancelInspection();
    }
  }
  function inspectPreview(){
    const frame=peekFrame;
    if(!frame)return;
    return runInspection(async signal=>{
      await waitForPeek(frame,signal);
      if(signal.aborted)throw new Error('Cancelled');
      const url=previewUrl();
      updatePreviewAddress(url);
      return loadInspection(url,frame,signal);
    },({scan,frame:sourceFrame})=>{
      const samePage=scan.url===currentScan.url;
      const scroll=$('#items').scrollTop;
      if(!samePage){
        inspectionHistory.push({scan:currentScan,category,query:$('#find').value,limit,scroll:$('#items').scrollTop});
        if(inspectionHistory.length>5)inspectionHistory.shift();
      }
      setScan(scan,sourceFrame);
      if(!samePage){
        category='All';
        limit=80;
        $('#find').value='';
        $('#tabs').scrollLeft=0;
      }
      render();
      $('#items').scrollTop=samePage?scroll:0;
      const message=scanMessage(scan.mode,'scan');
      $('#previewfoot').textContent=message;
      note(message);
    },error=>{
      const redirected=error?.message==='unverified-redirect';
      const timedOut=error?.message==='timeout';
      $('#previewfoot').textContent=redirected?'Redirect destination could not be verified. Open the page and run Nous there.':timedOut?'Inspection timed out. Open the page and run Nous there.':'Browser access blocked or page unavailable. Open it and run Nous there.';
      note(redirected?'Could not verify redirect.':timedOut?'Inspection timed out.':'Could not inspect this page.');
    });
  }
  function rescanCurrent(){
    const url=currentScan.url;
    const report=message=>{
      if(peekFrame&&previewUrl()===url)$('#previewfoot').textContent=message;
      note(message);
    };
    if(currentScan.mode==='host'){
      cancelInspection();
      const scroll=$('#items').scrollTop;
      collect();
      render();
      $('#items').scrollTop=scroll;
      report(scanMessage('live','rescan'));
      return;
    }
    const frame=livePage(inspectedFrame)?.url===url?inspectedFrame:peekFrame;
    return runInspection(signal=>loadInspection(url,frame,signal),({scan,frame:sourceFrame})=>{
      const scroll=$('#items').scrollTop;
      setScan(scan,sourceFrame);
      render();
      $('#items').scrollTop=scroll;
      report(scanMessage(scan.mode,'rescan'));
    },error=>report(error?.message==='unverified-redirect'?'Could not verify redirect.':error?.message==='timeout'?'Rescan timed out.':'Rescan unavailable. Open the page and run Nous there.'));
  }
  function backInspection(){
    const previous=inspectionHistory.pop();
    if(!previous)return;
    cancelInspection();
    const frame=livePage(peekFrame)?.url===previous.scan.url?peekFrame:null;
    setScan(previous.scan,frame);
    category=previous.category;
    limit=previous.limit;
    $('#find').value=previous.query;
    render();
    $('#items').scrollTop=previous.scroll;
    if(peekFrame)$('#previewfoot').textContent='Tap Inspect this page to scan this preview.';
    note('Returned to previous inspection.');
  }

  function domain(entry){try{return new URL(entry.value).hostname.replace(/^www\./,'')||entry.source;}catch{return entry.source;}}
  function revealReferences(el,url){
    const methods=[];
    const same=value=>{try{return !!value&&new URL(value,el.ownerDocument.baseURI).href===url;}catch{return false;}};
    const tag=el.localName;
    if(/^(img|video|audio)$/.test(tag)&&same(el.currentSrc))methods.push('currentSrc');
    for(const attr of el.attributes){
      if(attr.value.length>6000)continue;
      if(/^(href|src|action|poster|data)$/.test(attr.name)||(/^data-/.test(attr.name)&&(/src|url|href|poster|video|image|movie|file|stream|background|original|lazy/i.test(attr.name)||/^(https?:|blob:|\/|\.\.?\/)/i.test(attr.value)))){
        if(same(attr.value))methods.push(tag==='source'?'source['+attr.name+']':attr.name);
      }
      if(/^(srcset|data-srcset)$/.test(attr.name)){
        /* Use the scanner's srcset token boundaries, including data URL exclusion. */
        let position=0;
        while(position<attr.value.length){
          while(position<attr.value.length&&/[\s,]/.test(attr.value[position]))position++;
          const start=position;while(position<attr.value.length&&!/\s/.test(attr.value[position]))position++;
          let value=attr.value.slice(start,position);
          if(/,$/.test(value))value=value.replace(/,+$/,'');else while(position<attr.value.length&&attr.value[position]!==',')position++;
          if(same(value)){methods.push(tag==='source'?'source['+attr.name+']':attr.name);break;}
        }
      }
      if(attr.name==='style')for(const match of attr.value.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi))if(same(match[2])){methods.push('style url()');break;}
    }
    return methods;
  }
  function revealElement(el){
    if(el.localName==='source')return el.closest('video,audio')||el.closest('picture')?.querySelector('img')||el;
    return el;
  }
  function findRevealMatches(doc,url,frames=[]){
    const matches=[],seen=new Map();let visited=0,frameCount=0,limited=false;
    function walk(page,chain,depth){
      const walker=page.createTreeWalker(page.documentElement,1);
      for(let el=walker.currentNode;el;el=walker.nextNode()){
        if(++visited>20000||matches.length>=100){limited=true;break;}
        if(el===host)continue;
        const methods=revealReferences(el,url);
        if(methods.length){
          const element=revealElement(el),previous=seen.get(element);
          if(previous)previous.references.push(el);
          else{const match={element,references:[el],frames:chain};seen.set(element,match);matches.push(match);}
        }
        if(/^(iframe|frame)$/.test(el.localName)&&depth<2&&frameCount<20){
          let child;try{child=el.contentDocument;}catch{continue;}
          if(child?.documentElement){frameCount++;walk(child,[...chain,el],depth+1);}
        }else if(/^(iframe|frame)$/.test(el.localName))limited=true;
      }
    }
    walk(doc,frames,0);return {matches,limited};
  }
  function revealGeometry(match){
    const el=match.element;
    if(!el.isConnected)return {state:'Removed from page'};
    if(/^(script|style|link|meta|head|base|source)$/.test(el.localName))return {state:'Declaration only'};
    function bounds(node){
      if(!node.getClientRects().length)return null;
      let {left,top,right,bottom}=node.getBoundingClientRect();
      if(right<=left||bottom<=top)return null;
      for(let parent=node;parent;parent=parent.parentElement){
        const style=parent.ownerDocument.defaultView.getComputedStyle(parent);
        if(style.visibility==='hidden'||style.visibility==='collapse'||Number(style.opacity)===0||style.contentVisibility==='hidden')return null;
        if(parent!==node&&/hidden|clip|scroll|auto/.test(style.overflowX+' '+style.overflowY)){
          const rect=parent.getBoundingClientRect(),sx=parent.offsetWidth?rect.width/parent.offsetWidth:1,sy=parent.offsetHeight?rect.height/parent.offsetHeight:1;
          const x=rect.left+parent.clientLeft*sx,y=rect.top+parent.clientTop*sy;
          if(/hidden|clip|scroll|auto/.test(style.overflowX)){left=Math.max(left,x);right=Math.min(right,x+parent.clientWidth*sx);}
          if(/hidden|clip|scroll|auto/.test(style.overflowY)){top=Math.max(top,y);bottom=Math.min(bottom,y+parent.clientHeight*sy);}
        }
      }
      return {left,top,right,bottom};
    }
    const box=bounds(el),frameBoxes=match.frames.map(bounds);
    if(!box||frameBoxes.some(box=>!box))return {state:'Hidden'};
    let {left,top,right,bottom}=box;
    for(let index=match.frames.length-1;index>=0;index--){
      const frame=match.frames[index],clip=frameBoxes[index];
      const rect=frame.getBoundingClientRect(),sx=frame.offsetWidth?rect.width/frame.offsetWidth:1,sy=frame.offsetHeight?rect.height/frame.offsetHeight:1;
      const x=rect.left+frame.clientLeft*sx,y=rect.top+frame.clientTop*sy;
      left=x+left*sx;right=x+right*sx;top=y+top*sy;bottom=y+bottom*sy;
      left=Math.max(left,x,clip.left);top=Math.max(top,y,clip.top);right=Math.min(right,x+frame.clientWidth*sx,clip.right);bottom=Math.min(bottom,y+frame.clientHeight*sy,clip.bottom);
    }
    const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
    left=Math.max(left,x);top=Math.max(top,y);right=Math.min(right,x+host.clientWidth);bottom=Math.min(bottom,y+vh());
    return right>left&&bottom>top?{state:'Visible reference',left:left-x,top:top-y,width:right-left,height:bottom-top}:{state:'Off screen or clipped'};
  }
  let revealSession=null;
  function ensureRevealUI(){
    if($('#revealhud'))return;
    const content=document.createElement('div');content.innerHTML=`<div class="revealring" id="revealring" hidden aria-hidden="true"></div>
    <section class="revealhud" id="revealhud" hidden role="region" aria-label="Reveal on page">
      <header class="revealheading"><strong>Reveal on page</strong><button type="button" class="iconbutton" id="revealagain" aria-label="Highlight again" title="Highlight again">${icon('target')}</button><button type="button" class="actionpill" id="revealdone">Done</button></header>
      <span id="revealurl"></span><div id="revealstatus" role="status" aria-live="polite"></div>
      <div class="revealcontrols"><button type="button" class="actionpill" id="revealprev" aria-label="Previous reference">${icon('back')}</button><span id="revealcount"></span><button type="button" class="actionpill" id="revealnext" aria-label="Next reference">${icon('arrow')}</button><button type="button" class="actionpill" id="revealjump" hidden>Scroll to</button></div>
    </section>
`;
    $('.dock').append(...content.childNodes);
    on($('#revealdone'),'click',()=>endReveal());
    on($('#revealprev'),'click',()=>showRevealMatch(-1));on($('#revealnext'),'click',()=>showRevealMatch(1));
    on($('#revealagain'),'click',()=>showRevealMatch());on($('#revealjump'),'click',jumpReveal);
    on($('#revealhud'),'keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();showRevealMatch(event.key==='ArrowLeft'?-1:1);}});
  }
  function stopRevealHighlight(){
    if(!revealSession)return;
    clearTimeout(revealSession.timer);revealSession.tracking?.abort();
    if(revealSession.raf)cancelAnimationFrame(revealSession.raf);
    revealSession.raf=0;$('#revealring').hidden=true;
  }
  function endReveal(focus=true){
    if(!revealSession)return;
    const session=revealSession;stopRevealHighlight();session.controller.abort();revealSession=null;
    session.frame?.classList.remove('reveal-document');$('.dock').classList.remove('revealing','revealing-frame');
    $('#revealhud').hidden=true;
    if(focus&&session.trigger?.isConnected)session.trigger.focus({preventScroll:true});
  }
  function paintReveal(){
    const session=revealSession;if(!session)return;
    const match=session.matches[session.index],ring=$('#revealring');ring.hidden=true;
    if(!match)return;
    const evidence=(match.element.isConnected?revealReferences(match.element,session.entry.value):[]).concat(match.references.filter(el=>el.isConnected&&revealElement(el)===match.element).flatMap(el=>revealReferences(el,session.entry.value)));
    const geometry=evidence.length?revealGeometry(match):{state:match.element.isConnected?'Reference changed':'Removed from page'};
    const methods=[...new Set(evidence)];
    $('#revealstatus').textContent=geometry.state+' · <'+match.element.localName+'>'+(methods.length?' · '+methods.join(', '):'');
    $('#revealjump').hidden=geometry.state!=='Off screen or clipped';
    if(geometry.width){
      ring.style.cssText='left:'+geometry.left+'px;top:'+geometry.top+'px;width:'+geometry.width+'px;height:'+geometry.height+'px;';ring.hidden=false;
    }
  }
  function showRevealMatch(step=0){
    const session=revealSession;if(!session)return;
    stopRevealHighlight();
    if(session.matches.length)session.index=(session.index+step+session.matches.length)%session.matches.length;
    $('#revealcount').textContent=session.matches.length?(session.index+1)+' / '+session.matches.length+(session.limited?' (limit)':''):'0 references';
    for(const id of ['revealprev','revealnext'])$('#'+id).disabled=session.matches.length<2;
    $('#revealagain').disabled=!session.matches.length;
    $('#revealjump').hidden=true;
    if(!session.matches.length){$('#revealstatus').textContent=session.limited?'No element match in the bounded search.':'No element match · it may be declared, timing-only or in a restricted frame.';return;}
    paintReveal();
    session.tracking=new AbortController();
    const update=()=>{if(!session.raf)session.raf=requestAnimationFrame(()=>{session.raf=0;if(revealSession===session)paintReveal();});};
    for(const win of new Set([window,...session.matches[session.index].frames.map(frame=>frame.ownerDocument.defaultView),session.matches[session.index].element.ownerDocument.defaultView])){
      win.addEventListener('scroll',update,{capture:true,passive:true,signal:session.tracking.signal});
      win.addEventListener('resize',update,{passive:true,signal:session.tracking.signal});
      if(win.visualViewport)for(const event of ['resize','scroll'])win.visualViewport.addEventListener(event,update,{passive:true,signal:session.tracking.signal});
    }
    session.timer=setTimeout(stopRevealHighlight,2400);
  }
  function startReveal(entry,trigger){
    if(closed)return;
    endReveal(false);
    let page=document,frame=null;
    if(currentScan.mode!=='host'){
      frame=inspectedFrame;
      const live=livePage(frame);
      if(!live||live.url!==currentScan.url){note('Reveal needs the live page. Open it and run Nous there.');return;}
      page=live.doc;
    }
    ensureRevealUI();cancelInspection();
    const found=findRevealMatches(page,entry.value,frame?[frame]:[]);
    revealSession={...found,entry,trigger,frame,index:0,controller:new AbortController()};
    $('.dock').classList.add('revealing');$('.dock').classList.toggle('revealing-frame',!!frame);frame?.classList.add('reveal-document');
    $('#revealhud').hidden=false;$('#revealurl').textContent=entry.value;$('#revealurl').title=entry.value;
    const visible=found.matches.findIndex(match=>revealGeometry(match).width);if(visible>=0)revealSession.index=visible;
    for(const win of new Set([window,page.defaultView,...found.matches.flatMap(match=>match.frames.map(parent=>parent.ownerDocument.defaultView))])){
      win.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();endReveal();}},{capture:true,signal:revealSession.controller.signal});
      win.addEventListener('pagehide',()=>endReveal(false),{once:true,signal:revealSession.controller.signal});
    }
    for(const parent of new Set(found.matches.flatMap(match=>match.frames)))parent.addEventListener('load',()=>endReveal(),{once:true,signal:revealSession.controller.signal});
    showRevealMatch();$('#revealdone').focus({preventScroll:true});
  }
  function jumpReveal(){
    const match=revealSession?.matches[revealSession.index];if(!match)return;
    paintReveal();if($('#revealjump').hidden)return;
    for(const el of [...match.frames,match.element])el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    showRevealMatch();
  }
  function render(){
    if(frameDragging){frameRenderPending=true;return;}
    if(elementsOpen){elementsController?.syncContext();return;}
    if(workbenchOpen){if(typeof platformContext!=='undefined'&&platformContext)workbenchController?.render();return;}
    if(contentOpen){renderContent();return;}
    if(revealSession)endReveal(false);
    if(category!=='All'&&!preferences.visibility[category])category='All';
    const q=$('#find').value.toLowerCase().trim();
    filtered=records.filter(entry=>(category==='All'||entry.type===category)&&(!q||((entry.inline?entry.value.slice(0,6000):entry.value)+' '+entry.label+' '+entry.source).toLowerCase().includes(q)));
    $('#count').textContent=(q?filtered.length+' MATCH'+(filtered.length===1?'':'ES'):category==='All'?'ALL RESOURCES':category.toUpperCase()+' · '+filtered.length)+(skipped?' · LIMIT 2,500':'')+(currentScan?.mediaLimited?' · MEDIA LIMIT':'');
    const counts=new Map();for(const entry of records)counts.set(entry.type,(counts.get(entry.type)||0)+1);
    for(const c of categories){const tab=tabs.get(c);tab.button.hidden=c!=='All'&&!preferences.visibility[c];tab.button.classList.toggle('active',c===category&&!settingsOpen&&!sourcesOpen);tab.button.setAttribute('aria-pressed',String(c===category&&!settingsOpen&&!sourcesOpen));tab.count.textContent=String(c==='All'?records.length:counts.get(c)||0);}
    const list=$('#items');list.replaceChildren();
    if(!filtered.length){
      const empty=document.createElement('div');empty.className='empty';empty.innerHTML='<span class="avatar">'+icon('search')+'</span><strong>No threads here yet.</strong><p>Try a shorter search, another category, or rescan after the page loads.</p>';list.append(empty);return;
    }
    const fragment=document.createDocumentFragment();
    for(const entry of filtered.slice(0,limit)){
      const row=document.createElement('div');row.className='item';row.classList.toggle('selected',!!previewEntry&&entry.type===previewEntry.type&&entry.value===previewEntry.value);
      const color=colors[entry.type]||colors.Links;row.style.setProperty('--row-color',color[0]);row.style.setProperty('--row-bg',color[1]);
      const button=document.createElement('button');button.type='button';button.className='resource';button.setAttribute('aria-label','Peek: '+entry.label);button.setAttribute('aria-pressed',String(row.classList.contains('selected')));
      const avatar=document.createElement('span');avatar.className='avatar';avatar.innerHTML=icon(categoryIcons[entry.type]);
      const main=document.createElement('span');main.className='itemmain';
      const eyebrow=document.createElement('span');eyebrow.className='eyebrow';
      const type=document.createElement('span');type.className='type';type.textContent=entry.type;
      const sep=document.createElement('span');sep.className='sep';
      const origin=document.createElement('span');origin.textContent=entry.url?domain(entry):entry.source;
      eyebrow.append(type,sep,origin);
      const label=document.createElement('span');label.className='label';label.textContent=entry.label;
      const value=document.createElement('div');value.className='val';if(entry.font||entry.type==='Video')value.style.cssText='white-space:normal;overflow-wrap:anywhere;';value.textContent=entry.inline?entry.value.slice(0,100)+'… [embedded media; Copy keeps the full URL]':entry.value;value.title=value.textContent;
      main.append(eyebrow,label,value);button.append(avatar,main);button.onclick=()=>showPreview(entry,button);
      const copy=document.createElement('button');copy.type='button';copy.className='copyitem';copy.innerHTML=icon('copy');copy.setAttribute('aria-label','Copy '+entry.label);copy.onclick=()=>copyText(entry.value);
      row.append(button,copy);
      if(entry.url&&/^(https?:|blob:)/i.test(entry.value)){
        const reveal=document.createElement('button');reveal.type='button';reveal.className='copyitem revealitem';reveal.textContent='Reveal';reveal.title='Reveal on page';reveal.setAttribute('aria-label','Reveal on page: '+entry.label);reveal.onclick=()=>startReveal(entry,reveal);row.append(reveal);
      }
      fragment.append(row);
    }
    list.append(fragment);
    if(filtered.length>limit){const more=document.createElement('button');more.className='more';more.textContent='Show '+Math.min(80,filtered.length-limit)+' more';more.onclick=()=>{const position=list.scrollTop;limit+=80;render();list.scrollTop=position;};list.append(more);}
  }
  for(const c of categories){
    const button=document.createElement('button');button.type='button';button.className='tab';if(['Scripts','Frames','Metadata','Network'].includes(c))button.dataset.nousFeature='technical';button.innerHTML=c==='All'?icon('grid'):'';
    const title=document.createElement('span');title.textContent=c;const count=document.createElement('span');count.className='num';button.append(title,count);
    button.onclick=()=>{if(elementsOpen)setElementsView(false);if(workbenchOpen)setWorkbenchView(false,false);if(contentOpen)setContentView(false,false);if(settingsOpen)setSettingsView(false,false);if(sourcesOpen)setSourcesView(false,false);if(c==='Video'&&currentScan?.mode==='host')collect();category=c;limit=80;render();$('#items').scrollTop=0;button.scrollIntoView({block:'nearest',inline:'nearest'});};
    $('#tabs').append(button);tabs.set(c,{button,count});
  }
  $('#tabs').insertBefore($('#contenttab'),tabs.get('Links').button);
  function updateSelected(){
    const shown=filtered.slice(0,limit);$('#items').querySelectorAll('.item').forEach((row,i)=>{const entry=shown[i];const selected=!!entry&&!!previewEntry&&entry.type===previewEntry.type&&entry.value===previewEntry.value;row.classList.toggle('selected',selected);row.querySelector('.resource').setAttribute('aria-pressed',String(selected));});
  }
  /* NOUS_MEDIA_UI_START */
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
  /* NOUS_MEDIA_UI_END */
  function cancelReadablePreview(){
    if(!readableRequest)return;
    clearTimeout(readableRequest.timer);readableRequest.controller.abort();readableRequest=null;
  }
  async function readablePreview(frame,url,token,blocked=false){
    if(closed||token!==previewToken||peekFrame!==frame||pendingScan||frame.dataset.textPreview)return;
    if($('#previewfoot').textContent!==frame.dataset.previewStatus)return;
    let sameOrigin=false;
    try{sameOrigin=new URL(url).origin===location.origin&&/^https?:/.test(url);}catch{}
    if(!sameOrigin){if(blocked)$('#previewfoot').textContent='This site blocks the embedded preview. Use Open.';return;}
    if(!blocked){
      try{if(frame.contentDocument&&frame.contentDocument.URL!=='about:blank')return;}catch{}
    }
    frame.dataset.textPreview='true';
    cancelReadablePreview();
    const request={controller:new AbortController(),timer:null,timedOut:false};
    readableRequest=request;
    const message='Reading text preview…';$('#previewfoot').textContent=message;
    const current=()=>!closed&&token===previewToken&&peekFrame===frame&&readableRequest===request&&!pendingScan&&$('#previewfoot').textContent===message;
    request.timer=setTimeout(()=>{request.timedOut=true;request.controller.abort();},12000);
    try{
      const response=await fetch(url,{credentials:'same-origin',mode:'same-origin',redirect:'error',referrerPolicy:'no-referrer',signal:request.controller.signal});
      if(!response.ok||!/^text\/html(?:\s*;|$)/i.test(response.headers.get('content-type')||''))throw Error('unavailable');
      const maximum=2*1024*1024;
      if(Number(response.headers.get('content-length'))>maximum)throw Error('too-large');
      const reader=response.body.getReader(),decoder=new TextDecoder();
      let bytes=0,html='';
      try{
        while(true){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>maximum)throw Error('too-large');html+=decoder.decode(chunk.value,{stream:true});}
        html+=decoder.decode();
      }finally{await reader.cancel();}
      if(!current())return;
      const template=document.createElement('template');template.innerHTML=html;
      const title=template.content.querySelector('title')?.textContent||'';
      template.content.querySelectorAll('script,style,noscript,template,svg,canvas,iframe,object,embed').forEach(node=>node.remove());
      const page=template.content.querySelector('main,[role="main"],article')||template.content;
      const text=page.textContent.trim();if(!text)throw Error('unavailable');
      const preview=document.createElement('div');preview.className='plainpreview';
      preview.textContent=(title?title+'\n\n':'')+text.slice(0,100000);
      if(!current())return;
      frame.hidden=true;canvas.append(preview);
      $('#previewfoot').textContent=text.length>100000?'Read-only text preview · shortened. Use Open for the full page.':'Read-only text preview · use Open for the full page.';
    }catch(error){
      if(current())$('#previewfoot').textContent=request.timedOut?'Text preview timed out. Use Open.':error.message==='too-large'?'Page too large for a text preview. Use Open.':'Preview blocked or unavailable. Use Open.';
    }finally{clearTimeout(request.timer);request.controller.abort();if(readableRequest===request)readableRequest=null;}
  }
  function closePreview(focus=false){
    setPreviewDetails(false);
    const controlsScroll=peekControlsCollapsed?setPeekControlsCollapsed(false):null;
    if(previewActive)mainHeight=previewReturnHeight;
    previewActive=false;previewEntry=null;releaseMedia();if(contentOpen){mainHeight=vh()-12;contentController?.scan(true);}layout();if(controlsScroll!==null)$('#items').scrollTop=controlsScroll;updateSelected();
    if(focus&&returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});
  }
  function showPreview(entry,trigger){
    setPreviewDetails(false);
    if(!previewActive){previewReturnHeight=mainHeight;mainHeight=Math.max(mainHeight,vh()*.90);}
    previewEntry=entry;previewActive=true;returnFocus=trigger||returnFocus;releaseMedia();
    const token=previewToken, url=entry.value, web=/^https?:\/\//i.test(url), blob=/^blob:/i.test(url);
    const image=entry.type==='Images'||/\.(?:png|jpe?g|gif|webp|avif|bmp|svg)(?:[?#]|$)/i.test(url);
    const video=entry.type==='Video'||/\.(?:mp4|m4v|webm|mov|ogv)(?:[?#]|$)/i.test(url);
    const audio=entry.type==='Audio'||/\.(?:mp3|m4a|ogg|wav|aac|flac)(?:[?#]|$)/i.test(url);
    $('#previewaddress').textContent=entry.inline?url.slice(0,100)+'… [embedded media]':url;$('#previewaddress').title=$('#previewaddress').textContent;$('#previewfulladdress').textContent=$('#previewaddress').textContent;
    $('#previewkind').textContent=entry.type+' · '+entry.label;
    const attribution=entry.attribution;$('#previewprovenance').hidden=!attribution;$('#previewprovenance').textContent=attribution?attribution.classification+' · '+attribution.confidence+' confidence · '+attribution.explanation:'';
    $('#previewopen').disabled=!web;
    const status=text=>{if(!closed&&token===previewToken)$('#previewfoot').textContent=text;};
    const discovery=[
      'a[href]','area[href]','form[action]','img[src]','img[data-src]','img[data-original]',
      'img.currentSrc','srcset','video[src]','video[data-src]','video[poster]','video.currentSrc',
      'audio[src]','audio[data-src]','audio.currentSrc','source[src]','script[src]','link[rel]',
      'link[imagesrcset]','iframe[src]','frame[src]','embed[src]','object[data]','style=url()',
      'meta','document.title','location','Performance API'
    ].some(source=>(typeof entry.source==='string'?entry.source:'').split(' · ').includes(source))?'Discovered via '+entry.source:'';
    if(entry.mediaKind&&entry.url){showMediaResolution(entry,token,status);layout();updateSelected();return;}
    if((web||blob)&&entry.url){
      if(image){
        const stage=document.createElement('div');stage.className='imagestage';const img=document.createElement('img');img.alt=entry.label||'Image preview';img.src=url;img.referrerPolicy='no-referrer';
        img.onerror=()=>status('Image unavailable here. Try Open.');stage.append(img);canvas.append(stage);status(discovery||'Image preview · drag the handle for more room.');
      }else if(video||audio){
        const media=document.createElement(video?'video':'audio');media.controls=true;media.preload='metadata';media.src=url;
        media.onerror=()=>status('This source cannot play here. Try Open.');
        if(video){media.playsInline=true;canvas.append(media);}else{const stage=document.createElement('div');stage.className='audiostage';stage.innerHTML='<span class="avatar">'+icon('audio')+'</span>';stage.append(media);canvas.append(stage);}
        status(entry.manifest?'Manifest preview · requires a compatible player; playback unverified.':discovery?discovery+' · May not play.':(video?'Video':'Audio')+' preview · playback depends on the source.');
      }else if(web||blob){
        const frame=document.createElement('iframe');frame.title='Peek: '+entry.label;
        frame.setAttribute('sandbox','allow-scripts allow-forms allow-same-origin');frame.referrerPolicy='no-referrer';frame.src=url;
        peekFrame=frame;
        frame.dataset.loading='true';
        frame.addEventListener('load',()=>{
          frame.dataset.loading='false';
          if(peekFrame===frame){updatePreviewAddress(previewUrl());readablePreview(frame,url,token);}
        });
        canvas.append(frame);
        $('#inspectpage').hidden=!preferences.visibility.inspectpage;
        status(discovery?discovery+' · If blocked, use Open.':'Some sites block embedded previews. Use Open if this stays blank.');
        frame.dataset.previewStatus=$('#previewfoot').textContent;
        frame.addEventListener('error',()=>readablePreview(frame,url,token,true));
      }else{const p=document.createElement('div');p.className='plainpreview';p.textContent=url;canvas.append(p);status('This resource is available to copy.');}
    }else{
      const p=document.createElement('div');p.className='plainpreview';p.textContent=url;canvas.append(p);status(entry.url?'Link scheme shown as text. Copy it to use elsewhere.':(discovery||'Metadata · a small detail, a little more context.'));
    }
    layout();updateSelected();
  }
  function openExternal(){
    const url=previewUrl();
    if(!/^https?:\/\//i.test(url))return;
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';root.append(a);a.click();a.remove();
  }
  function toggleMini(){
    notesController?.close();if(inspectionLock?.active())setInspectionLock(false);
    mini=!mini;sheet.classList.toggle('minimized',mini);
    if(mini)closePreview();
    $('#minimize').innerHTML=icon(mini?'eye':'minimize');$('#minimize').setAttribute('aria-label',mini?'Restore Nous':'Minimize Nous');layout();
  }
  function toggleFull(){
    if(mini)toggleMini();
    full=!full;if(full){rememberedHeight=mainHeight;mainHeight=vh()-12;}else mainHeight=rememberedHeight;layout();rememberPanelSize('main');
  }
  function setFrameDragging(active){
    frameDragging=active;if(active)notesController?.close();elementsController?.pauseForFrame(active);
    if(contentOpen&&!contentCapturing&&!closed)contentController?.setActive(!active&&!mini&&!document.hidden);
    if(!active&&!closed&&frameRenderPending){frameRenderPending=false;render();}
  }
  function resizeHandle(handle,kind,titlebar){
    let active=false,moved=false,startY=0,startHeight=0,initial=null,pointerId=null,touchId=null,dragController=null,frame=0,pending=null;
    const consume=event=>{if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();};
    const blocked=event=>{const target=event.composedPath?.()[0]||event.target;return target?.closest?.('button,input,select,a,textarea,label,summary,[role="button"],[contenteditable]:not([contenteditable="false"])');};
    const peek=()=>previewActive&&!mini?(parseFloat(viewer.style.height)||previewHeight):0;
    function bounds(){const H=vh(),other=kind==='main'?peek():Math.min(260,H*.40),min=kind==='preview'?Math.min(150,H*.35):peek()?Math.min(260,H*.40):Math.min(preferences.interfaceMode==='developer'?180:280,H-12),max=H-12-other;return {min:Math.min(min,max),max};}
    const shown=()=>parseFloat((kind==='preview'?viewer:sheet).style.height)||(kind==='preview'?previewHeight:mainHeight);
    function assign(value){const b=bounds(),next=clamp(value,b.min,b.max);if(kind==='preview')previewHeight=next;else{mainHeight=next+peek();full=false;}}
    function snap(value){const b=bounds(),H=vh(),marks=[...[25,50,75].map(n=>({height:H*n/100,label:n+'%'})),{height:b.max,label:'Max'}].filter(mark=>mark.height>=b.min&&mark.height<=b.max),nearest=marks.sort((a,b)=>Math.abs(a.height-value)-Math.abs(b.height-value))[0];return nearest&&Math.abs(nearest.height-value)<=Math.min(14,Math.max(6,H*.012))?nearest:null;}
    function paint(){frame=0;if(!active||pending===null)return;assign(pending);const mark=snap(shownDesired());if(mark)handle.dataset.snap=mark.label;else delete handle.dataset.snap;layout();}
    function shownDesired(){return kind==='preview'?previewHeight:mainHeight-peek();}
    function moveTo(y,event){
      if(!active||!Number.isFinite(y))return;consume(event);if(!moved&&Math.abs(startY-y)<4)return;moved=true;pending=startHeight+startY-y;
      if(!frame)frame=window.requestAnimationFrame(paint);
    }
    function finish(cancelled=false){
      if(!active)return;if(frame){window.cancelAnimationFrame(frame);frame=0;}
      if(cancelled){mainHeight=initial.main;previewHeight=initial.preview;full=initial.full;}
      else if(moved){assign(pending);const mark=snap(shownDesired());if(mark){assign(mark.height);sheet.classList.add('frame-snapping');viewer.classList.add('frame-snapping');later(()=>{sheet.classList.remove('frame-snapping');viewer.classList.remove('frame-snapping');},130);}}
      active=false;dragController?.abort();dragController=null;
      try{if(pointerId!==null)handle.releasePointerCapture(pointerId);}catch{}pointerId=null;touchId=null;pending=null;
      handle.classList.remove('held');delete handle.dataset.snap;$('.dock').classList.remove('dragging');$('#dragshield').hidden=true;
      if(!closed){layout();if(moved&&!cancelled)rememberPanelSize(kind);}setFrameDragging(false);
    }
    function watch(name,fn){window.addEventListener(name,fn,{capture:true,passive:false,signal:dragController.signal});}
    function begin(y,event,id,touch){
      if(active||frameDragging||mini||blocked(event)||!Number.isFinite(y))return false;
      sheet.classList.remove('frame-snapping');viewer.classList.remove('frame-snapping');active=true;moved=false;initial={main:mainHeight,preview:previewHeight,full};startY=y;startHeight=shown();pointerId=id;touchId=touch;dragController=new AbortController();consume(event);setFrameDragging(true);
      handle.classList.add('held');$('.dock').classList.add('dragging');$('#dragshield').hidden=false;if(id!==null)try{handle.setPointerCapture(id);}catch{}
      for(const type of ['wheel','selectstart','contextmenu','dragstart','click'])watch(type,consume);
      if(window.PointerEvent)watch('touchmove',consume);
      watch('keydown',event=>{consume(event);if(event.key==='Escape')finish(true);});watch('blur',()=>finish(true));watch('pagehide',()=>finish(true));watch('pointerdown',consume);
      return true;
    }
    function pointerStart(event){
      if(event.isPrimary===false||(event.pointerType==='mouse'&&event.button!==0)||!begin(event.clientY,event,event.pointerId,null))return;
      watch('pointermove',event=>{if(event.pointerId===pointerId)moveTo(event.clientY,event);else consume(event);});watch('pointerup',event=>{if(event.pointerId===pointerId){moveTo(event.clientY,event);finish();}else consume(event);});watch('pointercancel',event=>{if(event.pointerId===pointerId){consume(event);finish(true);}});
    }
    function touchStart(event){
      if(event.touches?.length!==1||!event.changedTouches?.length)return;const t=event.changedTouches[0];if(!begin(t.clientY,event,null,t.identifier))return;
      const find=list=>Array.from(list||[]).find(t=>t.identifier===touchId);watch('touchmove',event=>{const t=find(event.touches);if(t)moveTo(t.clientY,event);});watch('touchend',event=>{const t=find(event.changedTouches);if(t){moveTo(t.clientY,event);finish();}});watch('touchcancel',event=>{consume(event);finish(true);});
    }
    function mouseStart(event){if(event.button!==0||!begin(event.clientY,event,null,null))return;watch('mousemove',event=>moveTo(event.clientY,event));watch('mouseup',event=>{moveTo(event.clientY,event);finish();});}
    for(const target of [handle,titlebar,...(kind==='main'?[$('.pagecontext')]:[])]){
      if(window.PointerEvent)on(target,'pointerdown',pointerStart,{capture:true,passive:false});else{on(target,'touchstart',touchStart,{capture:true,passive:false});on(target,'mousedown',mouseStart,{capture:true});}
      on(target,'selectstart',event=>{if(!blocked(event))event.preventDefault();});
    }
    on(handle,'keydown',event=>{
      if(mini||active||!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const b=bounds(),height=shown(),marks=[b.min,...[25,50,75].map(n=>vh()*n/100),b.max].filter(n=>n>=b.min&&n<=b.max).sort((a,b)=>a-b);
      const value=event.key==='Home'?b.min:event.key==='End'?b.max:event.key==='PageUp'?marks.find(n=>n>height+1)??b.max:event.key==='PageDown'?[...marks].reverse().find(n=>n<height-1)??b.min:height+(event.key==='ArrowUp'?28:-28);assign(value);layout();rememberPanelSize(kind);
    });
    controller.signal.addEventListener('abort',()=>finish(true),{once:true});
  }
  resizeHandle($('#grab'),'main',$('.bar'));resizeHandle($('#previewgrab'),'preview',$('.peekbar'));

  on($('#settingstab'),'click',()=>setSettingsView(!settingsOpen));
  on($('#sourcestab'),'click',()=>setSourcesView(!sourcesOpen));
  on($('#sourcecopy'),'click',()=>copyText(sourceSnapshot));
  on(window,'securitypolicyviolation',event=>{
    if(!peekFrame||!previewEntry||!['frame-src','child-src'].includes(event.effectiveDirective))return;
    try{if(new URL(event.blockedURI).href.split('#')[0]===new URL(previewEntry.value).href.split('#')[0])readablePreview(peekFrame,previewEntry.value,previewToken,true);}catch{}
  });
  for(const key of ['theme','accent','density'])on($('#setting-'+key),'change',event=>{changePreference(key,event.target.value);savePreferences();});
  for(const key of ['textSize','inspectorHeight','previewHeight']){
    on($('#setting-'+key),'input',event=>changePreference(key,Number(event.target.value)));
    on($('#setting-'+key),'change',savePreferences);
  }
  for(const key of ['wrapUrls','rememberSizes','focusEditor'])on($('#setting-'+key),'change',event=>{changePreference(key,event.target.checked);savePreferences();});
  for(const key of Object.keys(DEFAULTS.visibility))on($('#setting-visible-'+key),'change',event=>changeVisibility(key,event.target.checked));
  on($('#settingsreset'),'click',()=>{
    preferences={...DEFAULTS};mainHeight=vh()*.60;previewHeight=vh()*.34;
    rememberedHeight=mainHeight;previewReturnHeight=mainHeight;full=false;
    applyPreferences();syncSettings();savePreferences();layout();note('Settings reset.');
  });
  if(colorQuery&&colorQuery.addEventListener)on(colorQuery,'change',applyPreferences);

  initializeContent();initializeWorkbench();initializeElements();initializeInterface();
  on($('#find'),'input',()=>{if(contentOpen){contentLimit=60;renderContent();$('#content-records').scrollTop=0;}else{limit=80;render();$('#items').scrollTop=0;}});
  on($('#scan'),'click',()=>contentOpen?rescanContent():rescanCurrent());
  on($('#inspectpage'),'click',inspectPreview);
  on($('#inspectback'),'click',backInspection);
  on($('#copy'),'click',()=>{const core=contentCore();copyText(contentOpen?core.exportData(contentRendered,'text',{includeTechnical:contentTechnical}):core.exportData(core.resourceRecords(filtered,contentContext()),'tsv',{includeTechnical:true}));});
  function resourceExportPayload(input){
    const core=contentCore(),context=contentContext(),source=currentScan.url,rows=core.resourceRecords(input,context),publicSource=core.publicPageURL(source,context.doc),restricted=publicSource.endsWith('/[REDACTED]');
    return core.sanitize({app:'Nous',version:'2.6.6',page:core.publicPageURL(source,context.doc),sourcePageUrl:core.publicPageURL(source,context.doc),canonicalUrl:core.publicPageURL(core.canonicalURL(context.doc),context.doc),capturedAt:new Date().toISOString(),stats:{scope:'resources',complete:!skipped&&!currentScan.mediaLimited&&!restricted&&rows.length===input.length,limited:!!skipped||!!currentScan.mediaLimited,omitted:input.length-rows.length,reasons:[...(skipped?['resource-budget']:[]),...(currentScan.mediaLimited?['media-budget']:[]),...(restricted?['restricted-source']:[])]},entries:rows});
  }
  function downloadExport(data,filename){
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));downloads.add(url);
    const a=document.createElement('a');a.href=url;a.download=filename;root.append(a);a.click();a.remove();
    later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);
  }
  on($('#save'),'click',()=>{downloadExport(resourceExportPayload(filtered),'nous-resources.json');note('Your threads, exported with session parameters redacted.');});
  on($('#previewclose'),'click',()=>closePreview(true));on($('#previewcopy'),'click',()=>{if(previewEntry)copyText(previewUrl());});on($('#previewopen'),'click',openExternal);
  on($('#close'),'click',closeNous);on($('#minimize'),'click',toggleMini);on($('#maximize'),'click',toggleFull);
  const closeCopy=()=>{$('#copydialog').hidden=true;$('#find').focus({preventScroll:true});};
  on($('#copydialogclose'),'click',closeCopy);on($('#selecttext'),'click',()=>{$('#copytext').focus();$('#copytext').select();$('#copytext').setSelectionRange(0,$('#copytext').value.length);});
  on(root,'keydown',event=>{if(event.key==='Escape'){event.preventDefault();if(notesController&&!$('#notes-panel').hidden)notesController.close(true);else if(inspectionLock?.active())setInspectionLock(false);else if(contentExportDialog)closeContentExport();else if(!$('#copydialog').hidden)closeCopy();else if(settingsOpen)setSettingsView(false);else if(sourcesOpen)setSourcesView(false);else if(previewActive&&!$('#previewdetails').hidden){setPreviewDetails(false);$('#previewinfo').focus({preventScroll:true});}else if(previewActive)closePreview(true);else if(workbenchOpen)setWorkbenchView(false);else if(elementsOpen)setElementsView(false);else closeNous();}});
  on(window,'resize',layout,{passive:true});
  if(viewport){on(viewport,'resize',layout,{passive:true});on(viewport,'scroll',layout,{passive:true});}
  applyPreferences();syncSettings();collect();render();layout();updateLiveWorkspaceNotice();
})();

/* NOUS_SOURCE_END */
    const opened=!!document.getElementById(id);
    if(opened===!!previous)throw new Error('The inspector did not change state. Reload this page before trying again.');
    return {ok:true,opened};
  }catch(error){
    const created=document.getElementById(id);
    if(!previous&&created)created.remove();
    return {ok:false,error:error instanceof Error?error.message:String(error)};
  }
  };
  return NOUS_PLATFORM?NOUS_PLATFORM.initialize().then(launch):launch();
})();
