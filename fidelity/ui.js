  let fidelityView='original';
  function fidelityCaptures(){const history=contentCore().history();return contentSelection==='combined'?history.captures:history.captures.filter(c=>c.id===contentSelection);}
  function fidelityRows(capture){return fidelityView==='original'?capture.records:capture.interpretations?.find(r=>r.id===fidelityView)?.records||capture.records;}
  function renderCaptureIntegrity(){
    const select=$('#fidelity-view'),chosen=fidelityCaptures(),capture=contentSelection!=='combined'&&chosen.length===1?chosen[0]:null;
    select.replaceChildren();const option=(value,label)=>{const el=document.createElement('option');el.value=value;el.textContent=label;select.append(el);};option('original','Original observations');
    for(const revision of capture?.interpretations||[])option(revision.id,'Interpreted · '+revision.interpretedAt);
    if(!Array.from(select.options).some(o=>o.value===fidelityView))fidelityView='original';select.value=fidelityView;select.disabled=!capture;
    $('#fidelity-interpret').disabled=!capture;$('#fidelity-source').disabled=!capture?.fidelity;$('#fidelity-elements').disabled=!capture?.fidelity||capture.fidelity.schema!=='nous-capture-fidelity'||capture.fidelity.version!==1;$('#fidelity-package').disabled=!chosen.length;
    const data=capture?contentCore().captureIntegrity(capture.id):{state:chosen.length?'collection':'not-saved',message:chosen.length?'Select one saved page for its source snapshot and interpretation history. ZIP includes all selected saved captures.':'Capture page to preserve accessible source structure and reinterpret it later.'};
    $('#fidelity-status').textContent=data.message;
    const detail=$('#fidelity-details');detail._report=data;if(detail.open)$('#fidelity-report').textContent=JSON.stringify(data,null,2);
  }
  async function downloadCapturePackage(){
    const ids=fidelityCaptures().map(c=>c.id);if(!ids.length){note('Choose saved captures before exporting a capture package.');return;}
    const button=$('#fidelity-package');button.disabled=true;try{const blob=await contentCore().capturePackage(ids,{signal:controller.signal});if(!closed)contentDownload(blob,'zip','nous-capture-package');}catch(error){if(!closed)note(error.message);}finally{if(!closed)renderCaptureIntegrity();}
  }
  function initializeFidelity(){
    on($('#fidelity-details'),'toggle',()=>{if($('#fidelity-details').open)$('#fidelity-report').textContent=JSON.stringify($('#fidelity-details')._report||{},null,2);});
    on($('#fidelity-view'),'change',()=>{fidelityView=$('#fidelity-view').value;contentLimit=60;renderContent();});
    on($('#fidelity-interpret'),'click',async()=>{const button=$('#fidelity-interpret');button.disabled=true;note('Interpreting saved source locally…');try{const result=await contentCore().interpretCapture(contentSelection,{signal:controller.signal});if(closed)return;fidelityView=result.id;refreshContentHistory();renderContent();note(result.report.errors.length?'Interpretation is partial; see Capture integrity.':contentCore().history().error||'Saved source interpreted. Original observations retained.');}catch(error){if(!closed)note(error.message);}finally{if(!closed)renderCaptureIntegrity();}});
    on($('#fidelity-source'),'click',()=>{const capture=fidelityCaptures()[0];if(capture?.fidelity)setSourcesView(true,true,{kind:'capture',text:JSON.stringify(capture.fidelity,null,2),url:capture.sourcePageUrl+' · preserved DOM data (not original response HTML)'});});
    on($('#fidelity-elements'),'click',()=>{const capture=fidelityCaptures()[0];if(capture?.fidelity)setElementsView(true,{snapshot:capture.fidelity});});
    on($('#fidelity-package'),'click',downloadCapturePackage);
  }
