const fs=require('node:fs');
let source=fs.readFileSync(__dirname+'/Nous_Source.js','utf8');
for(const marker of ['NOUS_CONTENT_MODULE_START','NOUS_CONTENT_MODULE_END','NOUS_CONTENT_STYLE_START','NOUS_CONTENT_STYLE_END','NOUS_CONTENT_PANEL_START','NOUS_CONTENT_PANEL_END'])if(!source.includes(marker))throw Error('Missing build marker: '+marker);
const modules=['content/adapters/reddit.js','content/engine.js','content/ui.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
source=source.replace(/  \/\* NOUS_CONTENT_MODULE_START \*\/[\s\S]*?  \/\* NOUS_CONTENT_MODULE_END \*\//,()=> '  /* NOUS_CONTENT_MODULE_START */\n'+modules+'  /* NOUS_CONTENT_MODULE_END */');
source=source.replace(/    \/\* NOUS_CONTENT_STYLE_START \*\/[\s\S]*?    \/\* NOUS_CONTENT_STYLE_END \*\//,()=>fs.readFileSync(__dirname+'/content/panel.css','utf8').trimEnd());
source=source.replace(/      <!-- NOUS_CONTENT_PANEL_START -->[\s\S]*?      <!-- NOUS_CONTENT_PANEL_END -->/,()=>fs.readFileSync(__dirname+'/content/panel.html','utf8').trimEnd());
fs.writeFileSync(__dirname+'/Nous_Source.js',source);
const bookmarklet='javascript:'+source.split('\n').map(line=>line.trim()).join(' ').trim();
new (require('node:vm').Script)(bookmarklet.slice(11),{filename:'Nous_Bookmarklet.txt'});
fs.writeFileSync(__dirname+'/Nous_Bookmarklet.txt',bookmarklet+'\n');
let html=fs.readFileSync(__dirname+'/Nous_Preview.html','utf8');
for(const [name,value] of [['code',source],['text',bookmarklet]]){
  const pattern=new RegExp('const '+name+'=("(?:\\\\.|[^"\\\\])*");');
  if(!pattern.test(html))throw Error('Missing preview payload: '+name);
  html=html.replace(pattern,()=> 'const '+name+'='+JSON.stringify(value)+';');
}
fs.writeFileSync(__dirname+'/Nous_Preview.html',html);

require('./chrome-extension/build.cjs');
