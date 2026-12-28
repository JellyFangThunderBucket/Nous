/* Read-only public player evidence. This MAIN-world helper never receives rules. */
(() => {
  const rows=[],seen=new WeakSet(),keys=['sources','source','playlist','video','videos','streams','stream','urls','url','src','file','contentUrl','embedUrl','type','mimeType','hls','dash','manifest','mp4','webm','base64','encodedVideo'];let visits=0,chars=0,nodes=0;
  function privateElement(el){for(let step=0;el&&step<10;step++,el=el.getRootNode?.().host)if(el.closest?.('#nous-bookmarklet,[contenteditable],input,textarea,[data-private],[data-sensitive]'))return true;return false;}
  function clean(value,depth=0){if(++visits>10000||depth>12||chars>524288)return;if(typeof value==='string'){chars+=value.length;if(chars>524288)return;return value;}if(value===null||typeof value==='number'||typeof value==='boolean')return value;if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);const output=Array.isArray(value)?[]:{};for(const key of Array.isArray(value)?Array.from({length:Math.min(value.length,256)},(_,i)=>String(i)):keys){try{const descriptor=Object.getOwnPropertyDescriptor(value,key);if(descriptor&&'value' in descriptor){const next=clean(descriptor.value,depth+1);if(next!==undefined)output[key]=next;}}catch{}}return output;}
  const scopes=[{root:document,url:document.URL}],visited=new Set();while(scopes.length&&rows.length<128&&chars<524288&&visited.size<52){const scope=scopes.shift(),root=scope.root;if(visited.has(root))continue;visited.add(root);try{
    for(const el of Array.from(root.querySelectorAll('video,[data-player],[data-video]')).slice(0,256)){
      if(privateElement(el))continue;
      for(const name of ['playerConfig','__playerConfig']){try{const descriptor=Object.getOwnPropertyDescriptor(el,name);if(descriptor&&'value' in descriptor&&descriptor.value&&typeof descriptor.value==='object'){const value=clean(descriptor.value);if(value)rows.push({url:scope.url,config:value});}}catch{}}
    }
    const doc=root.ownerDocument||root,walker=doc.createTreeWalker(root,1);let el;
    while(nodes++<15000&&(el=walker.nextNode())){if(privateElement(el))continue;if(el.shadowRoot&&scopes.length+visited.size<52)scopes.push({root:el.shadowRoot,url:scope.url});if(/^(IFRAME|FRAME)$/.test(el.tagName)&&scopes.length+visited.size<52){try{if(el.contentDocument&&el.contentWindow.location.origin===location.origin)scopes.push({root:el.contentDocument,url:el.contentDocument.URL});}catch{}}}
  }catch{}}
  return rows.slice(0,128);
})();
