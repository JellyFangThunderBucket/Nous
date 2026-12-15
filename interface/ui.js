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
  function initializeInterface(){
    on($('#notes-toggle'),'click',()=>notes().toggle());on($('#inspection-lock'),'click',()=>setInspectionLock(!inspectionLock?.active()));
    on($('#developer-mode'),'change',event=>changeInterfaceMode(event.target.checked?'developer':'standard'));
  }
