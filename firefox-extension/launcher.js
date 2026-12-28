'use strict';
const status=document.getElementById('status'),help=document.getElementById('help'),details=document.getElementById('details'),errorText=document.getElementById('error'),retry=document.getElementById('retry');
let running=false;
function fail(message,detail=''){status.textContent=message;help.hidden=false;details.hidden=!detail;errorText.textContent=detail;retry.hidden=false;}
async function launch(){
  if(running)return;running=true;retry.disabled=true;retry.hidden=true;help.hidden=true;details.hidden=true;
  try{
    const [tab]=await browser.tabs.query({active:true,currentWindow:true});
    if(!tab||!Number.isInteger(tab.id)){fail('No active webpage is available.');return;}
    if(!/^https?:\/\//i.test(tab.url||'')){fail('Nous opens on HTTP and HTTPS webpages.');return;}
    if(new URL(tab.url).hostname==='addons.mozilla.org'){fail('Firefox protects its add-on store from extensions.');return;}
    const results=await browser.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',files:['nous.js']});
    if(!results?.[0]?.result?.ok){fail('Firefox did not confirm that Nous changed state.',results?.[0]?.result?.error||'Check website access before retrying; no second injection was attempted.');return;}
    status.textContent=results[0].result.opened?'Nous is open. Close this panel if it remains visible.':'Nous closed.';window.close();
  }catch(error){fail('Firefox could not run Nous on this page.',String(error?.message||error));}
  finally{running=false;retry.disabled=false;}
}
retry.addEventListener('click',launch);launch();
