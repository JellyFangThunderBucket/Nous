const fs=require('node:fs');
let source=fs.readFileSync(__dirname+'/Nous_Source.js','utf8');
for(const marker of ['NOUS_CONTENT_MODULE_START','NOUS_CONTENT_MODULE_END','NOUS_CONTENT_STYLE_START','NOUS_CONTENT_STYLE_END','NOUS_CONTENT_PANEL_START','NOUS_CONTENT_PANEL_END'])if(!source.includes(marker))throw Error('Missing build marker: '+marker);
if(!source.includes('NOUS_DRACULA_STYLE_START'))throw Error('Missing Dracula build marker');
source=source.replace(/    \/\* NOUS_DRACULA_STYLE_START \*\/[\s\S]*?    \/\* NOUS_DRACULA_STYLE_END \*\//,()=> '    /* NOUS_DRACULA_STYLE_START */\n/* Dracula palette.\n'+fs.readFileSync(__dirname+'/themes/DRACULA_LICENSE.txt','utf8')+'*/\n'+fs.readFileSync(__dirname+'/themes/dracula.css','utf8')+'    /* NOUS_DRACULA_STYLE_END */');
const pixelCSS=fs.readFileSync(__dirname+'/themes/pixel.css','utf8').replace('__NOUS_PIXEL_FONT__','data:font/woff2;base64,'+fs.readFileSync(__dirname+'/themes/pixel/pixelify-sans.woff2').toString('base64')).replace('__NOUS_PIXEL_ART__','data:image/png;base64,'+fs.readFileSync(__dirname+'/themes/pixel/dusk.png').toString('base64'));
source=source.replace(/    \/\* NOUS_PIXEL_STYLE_START \*\/[\s\S]*?    \/\* NOUS_PIXEL_STYLE_END \*\//,()=> '    /* NOUS_PIXEL_STYLE_START */\n/* Pixelify Sans.\n'+fs.readFileSync(__dirname+'/themes/pixel/OFL.txt','utf8')+'*/\n'+pixelCSS+'    /* NOUS_PIXEL_STYLE_END */');
if(!source.includes('NOUS_LIGHT_MINT_STYLE_START'))throw Error('Missing Light/Mint build marker');
source=source.replace(/    \/\* NOUS_LIGHT_MINT_STYLE_START \*\/[\s\S]*?    \/\* NOUS_LIGHT_MINT_STYLE_END \*\//,()=> '    /* NOUS_LIGHT_MINT_STYLE_START */\n'+fs.readFileSync(__dirname+'/themes/light-mint.css','utf8')+'    /* NOUS_LIGHT_MINT_STYLE_END */');
for(const [marker,file] of [['FEATURES','features.js'],['UI','ui.js'],['STYLE','panel.css']]){
  const pattern=new RegExp('  /\\* NOUS_INTERFACE_'+marker+'_START \\*/[\\s\\S]*?  /\\* NOUS_INTERFACE_'+marker+'_END \\*/');
  if(!pattern.test(source))throw Error('Missing interface marker: '+marker);
  source=source.replace(pattern,()=> '  /* NOUS_INTERFACE_'+marker+'_START */\n'+(file==='ui.js'?['pixel.js','commands.js','focus-editor.js','notes.js','lock.js','insights-core.js','insights-ui.js','ui.js'].map(name=>fs.readFileSync(__dirname+'/interface/'+name,'utf8')).join('\n'):fs.readFileSync(__dirname+'/interface/'+file,'utf8')+(file==='panel.css'?'\n'+fs.readFileSync(__dirname+'/interface/commands.css','utf8')+'\n'+fs.readFileSync(__dirname+'/interface/focus-editor.css','utf8'):''))+'  /* NOUS_INTERFACE_'+marker+'_END */');
}
const elementsLicense='/* Eruda Elements adaptation.\n'+fs.readFileSync(__dirname+'/elements/ERUDA_LICENSE.txt','utf8')+'*/\n';
const elements=['elements/pseudo.js','elements/model.js','elements/workspace.js','elements/workspace-ui.js','elements/ui.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
for(const marker of ['MODULE','STYLE','PANEL'])for(const edge of ['START','END'])if(!source.includes('NOUS_ELEMENTS_'+marker+'_'+edge))throw Error('Missing Elements marker: '+marker+' '+edge);
source=source.replace(/  \/\* NOUS_ELEMENTS_MODULE_START \*\/[\s\S]*?  \/\* NOUS_ELEMENTS_MODULE_END \*\//,()=> '  /* NOUS_ELEMENTS_MODULE_START */\n'+elementsLicense+elements+'  /* NOUS_ELEMENTS_MODULE_END */');
source=source.replace(/    \/\* NOUS_ELEMENTS_STYLE_START \*\/[\s\S]*?    \/\* NOUS_ELEMENTS_STYLE_END \*\//,()=> '    /* NOUS_ELEMENTS_STYLE_START */\n'+fs.readFileSync(__dirname+'/elements/panel.css','utf8')+'    /* NOUS_ELEMENTS_STYLE_END */');
source=source.replace(/      <!-- NOUS_ELEMENTS_PANEL_START -->[\s\S]*?      <!-- NOUS_ELEMENTS_PANEL_END -->/,()=> '      <!-- NOUS_ELEMENTS_PANEL_START -->\n'+fs.readFileSync(__dirname+'/elements/panel.html','utf8')+'      <!-- NOUS_ELEMENTS_PANEL_END -->');
const fidelity=['fidelity/preservation.js','fidelity/interpreters.js','fidelity/engine.js','fidelity/package.js','fidelity/ui.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
if(!source.includes('NOUS_FIDELITY_MODULE_START'))throw Error('Missing fidelity build marker');
source=source.replace(/  \/\* NOUS_FIDELITY_MODULE_START \*\/[\s\S]*?  \/\* NOUS_FIDELITY_MODULE_END \*\//,()=> '  /* NOUS_FIDELITY_MODULE_START */\n'+fidelity+'  /* NOUS_FIDELITY_MODULE_END */');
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
const workbenchFiles=['workbench/rules.js','workbench/vendor/jsonpath.js','workbench/compute.js','workbench/sources.js','workbench/engine.js','workbench/storage.js','workbench/export.js','workbench/private-host.js','workbench/ui.js'];
source=source.replace(/  \/\* NOUS_WORKBENCH_MODULE_START \*\/[\s\S]*?  \/\* NOUS_WORKBENCH_MODULE_END \*\//,()=> '  /* NOUS_WORKBENCH_MODULE_START */\n'+workbenchFiles.map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n')+'  /* NOUS_WORKBENCH_MODULE_END */');
source=source.replace(/    \/\* NOUS_WORKBENCH_STYLE_START \*\/[\s\S]*?    \/\* NOUS_WORKBENCH_STYLE_END \*\//,()=>fs.readFileSync(__dirname+'/workbench/panel.css','utf8').trimEnd());
source=source.replace(/      <!-- NOUS_WORKBENCH_PANEL_START -->[\s\S]*?      <!-- NOUS_WORKBENCH_PANEL_END -->/,()=>fs.readFileSync(__dirname+'/workbench/panel.html','utf8').trimEnd());
fs.writeFileSync(__dirname+'/Nous_Source.js',source);
const compactSource=source.split('\n').map(line=>line.trim()).join(' ').trim();
const bookmarklet='javascript:'+compactSource.replace(/%/g,'%25').replace(/#/g,'%23');
const decodedSource=decodeURIComponent(new URL(bookmarklet).href.slice(11));
if(decodedSource!==compactSource)throw Error('Bookmarklet URL normalization changed the source.');
new (require('node:vm').Script)(decodedSource,{filename:'Nous_Bookmarklet.txt'});
fs.writeFileSync(__dirname+'/Nous_Bookmarklet.txt',bookmarklet+'\n');
const universalCode='void function(){if(!document.documentElement||!Element.prototype.attachShadow||typeof AbortController==="undefined"){alert("Nous requires a modern browser and an accessible webpage.");return;}'+compactSource+'}()';
const universal='javascript:'+encodeURIComponent(universalCode).replace(/[!'()*]/g,char=>'%'+char.charCodeAt(0).toString(16).toUpperCase());
if(decodeURIComponent(new URL(universal).href.slice(11))!==universalCode)throw Error('Universal bookmarklet transport changed source');
new (require('node:vm').Script)(universalCode);
fs.writeFileSync(__dirname+'/Nous_Universal_Bookmarklet.txt',universal+'\n');
let html=fs.readFileSync(__dirname+'/Nous_Preview.html','utf8');
for(const [name,value] of [['code',source],['text',bookmarklet],['universal',universal]]){
  const pattern=new RegExp('const '+name+'=("(?:\\\\.|[^"\\\\])*");');
  if(!pattern.test(html))throw Error('Missing preview payload: '+name);
  html=html.replace(pattern,()=> 'const '+name+'='+JSON.stringify(value)+';');
}
fs.writeFileSync(__dirname+'/Nous_Preview.html',html);

require('./chrome-extension/build.cjs');

require('./ios-safari/build.cjs');

require('./firefox-extension/build.cjs');
require('./android/build.cjs');
