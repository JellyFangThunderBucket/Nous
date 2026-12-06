const fs=require('node:fs');
let source=fs.readFileSync(__dirname+'/Nous_Source.js','utf8');
for(const marker of ['NOUS_CONTENT_MODULE_START','NOUS_CONTENT_MODULE_END','NOUS_CONTENT_STYLE_START','NOUS_CONTENT_STYLE_END','NOUS_CONTENT_PANEL_START','NOUS_CONTENT_PANEL_END'])if(!source.includes(marker))throw Error('Missing build marker: '+marker);
const modules=['content/adapters/reddit.js','content/engine.js','content/ui.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
source=source.replace(/  \/\* NOUS_CONTENT_MODULE_START \*\/[\s\S]*?  \/\* NOUS_CONTENT_MODULE_END \*\//,()=> '  /* NOUS_CONTENT_MODULE_START */\n'+modules+'  /* NOUS_CONTENT_MODULE_END */');
source=source.replace(/    \/\* NOUS_CONTENT_STYLE_START \*\/[\s\S]*?    \/\* NOUS_CONTENT_STYLE_END \*\//,()=>fs.readFileSync(__dirname+'/content/panel.css','utf8').trimEnd());
source=source.replace(/      <!-- NOUS_CONTENT_PANEL_START -->[\s\S]*?      <!-- NOUS_CONTENT_PANEL_END -->/,()=>fs.readFileSync(__dirname+'/content/panel.html','utf8').trimEnd());
for(const [marker,file] of [['CORE','resolver'],['UI','ui']]){
  const pattern=new RegExp('  /\\* NOUS_MEDIA_'+marker+'_START \\*/[\\s\\S]*?  /\\* NOUS_MEDIA_'+marker+'_END \\*/');
  if(!pattern.test(source))throw Error('Missing media build marker: '+marker);
  source=source.replace(pattern,()=> '  /* NOUS_MEDIA_'+marker+'_START */\n'+fs.readFileSync(__dirname+'/media/'+file+'.js','utf8')+'  /* NOUS_MEDIA_'+marker+'_END */');
}
for(const marker of ['MODULE','STYLE','PANEL'])for(const edge of ['START','END'])if(!source.includes('NOUS_WORKBENCH_'+marker+'_'+edge))throw Error('Missing workbench build marker: '+marker+' '+edge);
const workbenchFiles=['workbench/rules.js','workbench/vendor/jsonpath.js','workbench/compute.js','workbench/sources.js','workbench/engine.js','workbench/storage.js','workbench/export.js','workbench/ui.js'];
source=source.replace(/  \/\* NOUS_WORKBENCH_MODULE_START \*\/[\s\S]*?  \/\* NOUS_WORKBENCH_MODULE_END \*\//,()=> '  /* NOUS_WORKBENCH_MODULE_START */\n'+workbenchFiles.map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n')+'  /* NOUS_WORKBENCH_MODULE_END */');
source=source.replace(/    \/\* NOUS_WORKBENCH_STYLE_START \*\/[\s\S]*?    \/\* NOUS_WORKBENCH_STYLE_END \*\//,()=>fs.readFileSync(__dirname+'/workbench/panel.css','utf8').trimEnd());
source=source.replace(/      <!-- NOUS_WORKBENCH_PANEL_START -->[\s\S]*?      <!-- NOUS_WORKBENCH_PANEL_END -->/,()=>fs.readFileSync(__dirname+'/workbench/panel.html','utf8').trimEnd());
for(const marker of ['NOUS_XRAY_MODULE_START','NOUS_XRAY_MODULE_END'])if(!source.includes(marker))throw Error('Missing X-Ray build marker: '+marker);
const xray=['xray/geometry.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n')+'\nconst NOUS_TAP_XRAY_STYLE='+JSON.stringify(fs.readFileSync(__dirname+'/xray/style.css','utf8'))+';\n'+['xray/controller.js','xray/ui.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
source=source.replace(/  \/\* NOUS_XRAY_MODULE_START \*\/[\s\S]*?  \/\* NOUS_XRAY_MODULE_END \*\//,()=> '  /* NOUS_XRAY_MODULE_START */\n'+xray+'  /* NOUS_XRAY_MODULE_END */');
fs.writeFileSync(__dirname+'/Nous_Source.js',source);
const compactSource=source.split('\n').map(line=>line.trim()).join(' ').trim();
const bookmarklet='javascript:'+compactSource.replace(/%/g,'%25').replace(/#/g,'%23');
const decodedSource=decodeURIComponent(new URL(bookmarklet).href.slice(11));
if(decodedSource!==compactSource)throw Error('Bookmarklet URL normalization changed the source.');
new (require('node:vm').Script)(decodedSource,{filename:'Nous_Bookmarklet.txt'});
fs.writeFileSync(__dirname+'/Nous_Bookmarklet.txt',bookmarklet+'\n');
let html=fs.readFileSync(__dirname+'/Nous_Preview.html','utf8');
for(const [name,value] of [['code',source],['text',bookmarklet]]){
  const pattern=new RegExp('const '+name+'=("(?:\\\\.|[^"\\\\])*");');
  if(!pattern.test(html))throw Error('Missing preview payload: '+name);
  html=html.replace(pattern,()=> 'const '+name+'='+JSON.stringify(value)+';');
}
fs.writeFileSync(__dirname+'/Nous_Preview.html',html);

require('./chrome-extension/build.cjs');
