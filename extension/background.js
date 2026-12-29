/* Extension APIs only: no webpage postMessage, DOM events or external messaging. */
(() => {
  const api=globalThis.browser||globalThis.chrome,repository=createNousRuleRepository({storage:api.storage.local});
  api.runtime.onMessage.addListener((message,sender,respond)=>{
    if(sender?.id!==api.runtime.id||message?.channel!=='nous-rule-library-v1')return false;
    const job=message.op==='evidence'?evidence(sender):message.op==='identity'?Promise.resolve({tabId:sender.tab?.id,frameId:sender.frameId||0}):message.op==='workbench'?workbench(message,sender):message.op==='open-workbench'?open(message,sender):repository.run(message);
    job.then(value=>respond({ok:true,value}),error=>respond({ok:false,error:String(error?.message||error)}));return true;
  });
  async function workbench(message,sender){
    if(sender.url?.split(/[?#]/)[0]!==api.runtime.getURL('workbench.html')||!Number.isInteger(message.tabId)||!Number.isInteger(message.frameId)||typeof message.session!=='string'||message.session.length>100)throw Error('Invalid workbench source context.');
    const response=await api.tabs.sendMessage(message.tabId,{channel:'nous-private-workbench-host',session:message.session,action:message.action,payload:message.payload},{frameId:message.frameId});if(!response?.ok)throw Error(response?.error||'The original source inspection is closed or unavailable.');return response.value;
  }
  async function open(message,sender){if(!sender.tab||typeof message.url!=='string')throw Error('Invalid private workbench URL.');const requested=new URL(message.url),allowed=new URL(api.runtime.getURL('workbench.html'));if(requested.protocol!==allowed.protocol||requested.host!==allowed.host||requested.pathname!==allowed.pathname||requested.username||requested.password||!requested.hash)throw Error('Invalid private workbench URL.');await api.tabs.create({url:message.url});return true;}
  async function evidence(sender){
    if(!Number.isInteger(sender.tab?.id))return [];
    try{const results=await api.scripting.executeScript({target:{tabId:sender.tab.id},world:'MAIN',files:['page-evidence.js']});return results?.[0]?.result||[];}catch{return [];}
  }
})();
