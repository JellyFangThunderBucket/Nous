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
