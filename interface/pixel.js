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
