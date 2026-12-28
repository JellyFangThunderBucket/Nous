/* Extension APIs only: no webpage postMessage, DOM events or external messaging. */
(() => {
  const api=globalThis.browser||globalThis.chrome,repository=createNousRuleRepository({storage:api.storage.local});
  api.runtime.onMessage.addListener((message,sender,respond)=>{
    if(sender?.id!==api.runtime.id||message?.channel!=='nous-rule-library-v1')return false;
    const job=message.op==='evidence'?evidence(sender):repository.run(message);
    job.then(value=>respond({ok:true,value}),error=>respond({ok:false,error:String(error?.message||error)}));return true;
  });
  async function evidence(sender){
    if(!Number.isInteger(sender.tab?.id))return [];
    try{const results=await api.scripting.executeScript({target:{tabId:sender.tab.id},world:'MAIN',files:['page-evidence.js']});return results?.[0]?.result||[];}catch{return [];}
  }
})();
