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
