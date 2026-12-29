const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'..','Nous_Source.js'),'utf8');
const hash=crypto.createHash('sha256').update(source).digest('hex');
const prefix=`/* Generated from Nous_Source.js; sha256: ${hash}. Do not edit. */
(() => {
  const api=globalThis.browser||globalThis.chrome;
${fs.readFileSync(path.join(__dirname,'../extension/platform.js'),'utf8')}
  const NOUS_PLATFORM=api?.runtime?.id&&api?.runtime?.sendMessage?createNousExtensionPlatform(api):null;
  const launch=()=>{
  const id='nous-bookmarklet',previous=document.getElementById(id);
  try{
/* NOUS_SOURCE_START */
`;
const suffix=`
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
`;
fs.writeFileSync(path.join(__dirname,'nous.js'),prefix+source+suffix);
fs.writeFileSync(path.join(__dirname,'source.json'),JSON.stringify({source:'Nous_Source.js',sha256:hash},null,2)+'\n');

fs.copyFileSync(path.join(__dirname,'..','THIRD_PARTY_NOTICES.txt'),path.join(__dirname,'THIRD_PARTY_NOTICES.txt'));

const background=['workbench/rules.js','workbench/repository.js','extension/background.js'].map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n');
fs.writeFileSync(path.join(__dirname,'background.js'),background);
fs.copyFileSync(path.join(__dirname,'../extension/page-evidence.js'),path.join(__dirname,'page-evidence.js'));

const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const ui=read('workbench/ui.js'),controller=ui.slice(ui.indexOf('  function createWorkbenchController('),ui.indexOf('  function setWorkbenchView('));
const interfaceUI=read('interface/ui.js'),feedback=interfaceUI.slice(interfaceUI.indexOf('  function initializePressFeedback(){'),interfaceUI.indexOf('  function initializeInterface(){')).replace('if(closed||','if(controller.signal.aborted||');
const frame=read('extension/workbench-frame.js').replace('/* NOUS_FRAME_CONTROLLER */',()=>feedback+controller);
const frameFiles=['interface/pixel.js','interface/focus-editor.js','content/adapters/reddit.js','content/engine.js','workbench/rules.js','workbench/vendor/jsonpath.js','workbench/compute.js','workbench/sources.js','workbench/engine.js','workbench/storage.js','workbench/export.js','extension/platform.js'];
fs.writeFileSync(path.join(__dirname,'workbench-frame.js'),frameFiles.map(read).join('\n')+'\n'+frame);
fs.writeFileSync(path.join(__dirname,'workbench-worker.js'),['workbench/vendor/jsonpath.js','workbench/compute.js'].map(read).join('\n')+'\nnousWorkbenchWorker();\n');
const css=source.slice(source.indexOf('root.innerHTML = `<style>')+'root.innerHTML = `<style>'.length,source.indexOf('</style>')).replace('${interfaceFeatures.css()}',new (require('node:vm').Script)(read('interface/features.js')+';createNousInterfaceFeatures().css()').runInNewContext());
fs.writeFileSync(path.join(__dirname,'workbench-frame.css'),css+'\nhtml,body{height:100%;margin:0;overflow:hidden}.dock{position:static!important;display:flex!important;width:100%!important;height:100%!important;min-width:0!important;pointer-events:auto!important}.wb-panel{height:100%;width:100%;overscroll-behavior:contain}#total{display:none}\n');
fs.writeFileSync(path.join(__dirname,'workbench.html'),'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Nous Extract</title><link rel="stylesheet" href="workbench-frame.css?v='+hash.slice(0,16)+'"></head><body><div class="dock" data-theme="light" data-interface="standard"><span id="total"></span>'+read('workbench/panel.html').replace(' hidden aria-label="Nous Extraction Workbench"',' aria-label="Nous Extraction Workbench"')+'</div><script src="workbench-frame.js?v='+hash.slice(0,16)+'"></script></body></html>');
