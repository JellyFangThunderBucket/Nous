/* Read-only public player evidence. This MAIN-world helper never receives rules. */
(() => {
  const rows=[],seen=new WeakSet(),keys=['sources','source','playlist','video','videos','streams','stream','urls','url','src','file','contentUrl','embedUrl','type','mimeType','hls','dash','manifest','mp4','webm','base64','encodedVideo'];let visits=0,chars=0;
  function clean(value,depth=0){if(++visits>10000||depth>12||chars>524288)return;if(typeof value==='string'){chars+=value.length;if(chars>524288)return;return value;}if(value===null||typeof value==='number'||typeof value==='boolean')return value;if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);const output=Array.isArray(value)?[]:{};for(const key of Array.isArray(value)?Array.from({length:Math.min(value.length,256)},(_,i)=>String(i)):keys){try{const descriptor=Object.getOwnPropertyDescriptor(value,key);if(descriptor&&'value' in descriptor){const next=clean(descriptor.value,depth+1);if(next!==undefined)output[key]=next;}}catch{}}return output;}
  const docs=[document],visited=new Set();while(docs.length&&rows.length<128&&chars<524288){const doc=docs.shift();if(visited.has(doc))continue;visited.add(doc);try{
    for(const el of Array.from(doc.querySelectorAll('video,[data-player],[data-video]')).slice(0,256)){
      if(el.closest('#nous-bookmarklet,[contenteditable],input,textarea,[data-private],[data-sensitive]'))continue;
      for(const name of ['playerConfig','__playerConfig']){try{const descriptor=Object.getOwnPropertyDescriptor(el,name);if(descriptor&&'value' in descriptor&&descriptor.value&&typeof descriptor.value==='object'){const value=clean(descriptor.value);if(value)rows.push({url:doc.URL,config:value});}}catch{}}
    }
    if(visited.size<20)for(const frame of Array.from(doc.querySelectorAll('iframe,frame')).slice(0,20)){try{if(frame.contentDocument&&frame.contentWindow.location.origin===location.origin)docs.push(frame.contentDocument);}catch{}}
  }catch{}}
  return rows.slice(0,128);
})();
