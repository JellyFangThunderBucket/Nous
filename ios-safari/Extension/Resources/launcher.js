'use strict';
const status=document.getElementById('status'),help=document.getElementById('help'),details=document.getElementById('details'),errorText=document.getElementById('error'),retry=document.getElementById('retry');
const extensionAPI=globalThis.browser||globalThis.chrome;
let running=false;
function fail(message,detail=''){status.textContent=message;help.hidden=false;details.hidden=!detail;errorText.textContent=detail;retry.hidden=false;}
function unsupportedWorld(error){return /(?:unknown|unexpected|unrecognized|unsupported)\s+(?:property|argument|key|parameter)[^\n]*\bworld\b|\bworld\b[^\n]*(?:not supported|unsupported|invalid enum|not a valid enum)|(?:invalid value|unexpected value)[^\n]*(?:property|parameter)[^\n]*\bworld\b/i.test(String(error?.message||error));}
async function inject(tabId){
  const options={target:{tabId},files:['nous.js']};
  try{return {results:await extensionAPI.scripting.executeScript({...options,world:'MAIN'}),isolated:false};}
  catch(error){
    // Retry only an explicit unsupported-argument error, never a permission,
    // execution or unknown-result failure that could have already toggled Nous.
    if(!unsupportedWorld(error))throw error;
    return {results:await extensionAPI.scripting.executeScript(options),isolated:true};
  }
}
async function launch(){
  if(running)return;running=true;retry.disabled=true;retry.hidden=true;help.hidden=true;details.hidden=true;status.textContent='Opening Nous…';
  try{
    if(!extensionAPI?.tabs?.query||!extensionAPI?.scripting?.executeScript){fail('This Safari version cannot run the extension.','Nous requires Safari Web Extensions with the scripting API (iOS 15.4 or newer).');return;}
    const [tab]=await extensionAPI.tabs.query({active:true,currentWindow:true});
    if(!tab||!Number.isInteger(tab.id)){fail('No active webpage is available.');return;}
    if(!tab.url){fail('Allow Nous on this website in Safari, then try again.');return;}
    if(!/^https?:\/\//i.test(tab.url)){fail('Nous opens on HTTP and HTTPS webpages.');return;}
    const {results,isolated}=await inject(tab.id),result=results?.[0]?.result;
    if(!result?.ok){fail('Safari did not confirm that Nous changed state.',result?.error||'If Nous is already visible, close this panel. Otherwise check website access before retrying.');return;}
    status.textContent=result.opened?'Nous is open. Dismiss this panel if Safari keeps it visible.':'Nous closed.';
    if(isolated){status.textContent+=' This Safari uses an isolated script context; page-defined player globals may be unavailable.';retry.hidden=true;}
    else {try{window.close();}catch{ /* Safari may keep its popover open. */ }}
  }catch(error){fail('Safari could not run Nous on this page.',String(error?.message||error));}
  finally{running=false;retry.disabled=false;}
}
retry.addEventListener('click',launch);
launch();
