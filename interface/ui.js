  function interfaceVisible(feature){return interfaceFeatures.visible(feature,preferences.interfaceMode);}
  function applyInterfaceMode(){
    $('.dock').dataset.interface=preferences.interfaceMode;
    $('#developer-mode').checked=preferences.interfaceMode==='developer';
    $('#mode-description').textContent=preferences.interfaceMode==='developer'?'Developer mode: all existing tools are available.':'Standard mode: discovery, content and predefined extraction. Turn on Developer mode for all tools.';
    workbenchController?.setMode(preferences.interfaceMode);
  }
  function changeInterfaceMode(mode){
    const next=interfaceFeatures.normalize(mode);if(next===preferences.interfaceMode)return;
    notesController?.close();if(inspectionLock?.active())setInspectionLock(false);
    preferences=sanitizePreferences({...preferences,interfaceMode:next});
    /* Suspend advanced views through their existing cleanup paths. Records,
       captures, rules and the workbench draft/result objects are never reset. */
    if(!interfaceVisible('elements')&&elementsOpen)setElementsView(false);
    if(!interfaceVisible('sources')&&sourcesOpen)setSourcesView(false,true,null,true);
    if(!interfaceVisible('technical')&&['Scripts','Frames','Metadata','Network'].includes(category)){category='All';render();}
    applyInterfaceMode();layout();savePreferences();
    note((next==='developer'?'Developer mode on. All tools available.':'Standard mode. Advanced controls hidden; data retained.')+(storageAvailable?'':' Preference could not be saved on this website.'));
  }
  function syncPeekControls(){
    const active=previewActive&&!mini,button=$('#peek-controls');button.hidden=!active;sheet.classList.toggle('peek-controls-collapsed',active&&peekControlsCollapsed);button.setAttribute('aria-expanded',String(!peekControlsCollapsed));const label=peekControlsCollapsed?'Restore inspector controls':'Collapse inspector controls';button.setAttribute('aria-label',label);button.title=label;
  }
  function setPeekControlsCollapsed(collapsed){
    const next=!!collapsed&&previewActive;if(next===peekControlsCollapsed)return null;
    const list=$('#items'),top=list.scrollTop;
    const restore=!next&&peekControlsScroll&&Math.abs(top-peekControlsScroll.settled)<1?peekControlsScroll.before:top;
    if(next){notesController?.close();peekControlsScroll={before:top,settled:top};}
    peekControlsCollapsed=next;syncPeekControls();layout();list.scrollTop=restore;if(next)peekControlsScroll.settled=list.scrollTop;else peekControlsScroll=null;return restore;
  }
  function setPreviewDetails(open){$('#previewdetails').hidden=!open;$('#previewinfo').setAttribute('aria-expanded',String(open));}
  function initializePressFeedback(){
    let target=null,timer=0;on(root,'click',event=>{
      const button=event.target.closest?.('button');if(closed||!button||button.disabled||!button.matches('.iconbutton,.actionpill,.tool,.copyitem,.more,.elements-menu>button')||button.hasAttribute('aria-pressed')||button.hasAttribute('aria-expanded'))return;
      target?.classList.remove('press-feedback');if(timer){clearTimeout(timer);timers.delete(timer);}target=button;target.classList.add('press-feedback');timer=later(()=>{target?.classList.remove('press-feedback');target=null;timer=0;},150);
    },{capture:true});
  }
  function initializeInterface(){
    focusEditor=createNousFocusEditor({window,root,dock:$('.dock'),host,enabled:()=>preferences.focusEditor,
      change(active){elementsController?.pauseForFrame(active);if(contentOpen&&!contentCapturing)contentController?.setActive(!active&&!mini&&!document.hidden);if(!active){workbenchController?.resumeFocus?.();if(frameRenderPending){frameRenderPending=false;render();}layout();}},
      geometry(_geometry,external){if(external)workbenchController?.updateFocusViewport?.();}});
    initializeInsights();initializePressFeedback();on($('#previewinfo'),'click',()=>setPreviewDetails($('#previewdetails').hidden));on($('#peek-controls'),'click',()=>{setPeekControlsCollapsed(!peekControlsCollapsed);$('#peek-controls').focus({preventScroll:true});});
    on($('#notes-toggle'),'click',()=>notes().toggle());on($('#inspection-lock'),'click',()=>setInspectionLock(!inspectionLock?.active()));
    on($('#developer-mode'),'change',event=>changeInterfaceMode(event.target.checked?'developer':'standard'));
  }
