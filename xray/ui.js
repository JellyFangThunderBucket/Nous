  let tapXraySession=null;
  function toggleTapXray(){
    if(tapXraySession){tapXraySession.destroy('toggle');return;}
    if(revealSession)endReveal(false);workbenchController?.stop(null);if(contentOpen)contentController?.setActive(false);cancelInspection();
    const dock=$('.dock');dock.classList.add('tap-xray-active');$('#tapxray').setAttribute('aria-pressed','true');
    try{tapXraySession=createNousTapXray({window,host,root,parent:dock,onDestroy:reason=>{tapXraySession=null;dock.classList.remove('tap-xray-active');$('#tapxray').setAttribute('aria-pressed','false');if(reason==='pagehide'){closeNous();return;}if(reason!=='nous-close'&&!closed){if(contentOpen)contentController?.setActive(true);layout();if(reason==='close'||reason==='toggle')$('#tapxray').focus({preventScroll:true});}}});}
    catch(error){tapXraySession=null;dock.classList.remove('tap-xray-active');$('#tapxray').setAttribute('aria-pressed','false');if(contentOpen)contentController?.setActive(true);note('X-Ray unavailable: '+error.message);layout();}
  }
