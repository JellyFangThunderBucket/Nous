  let contentController=null,contentOpen=false,contentCapturing=false,contentLimit=60,contentSelection='current',contentTechnical=false;
  let contentSearchQuery='',contentResourceQuery='',contentResourceScroll=0,contentReturnHeight=0,contentReturnFull=false,contentReturnPreviewHeight=0;
  let contentCombinedKey='',contentCombinedCache=null;
  let contentRenderTimer=0;
  function queueContentRender(){if(contentRenderTimer)return;contentRenderTimer=later(()=>{contentRenderTimer=0;if(!closed&&contentOpen)renderContent();},50);}
  let contentRows=[],contentRendered=[],contentExportDialog=null,contentFocus=null;
  function contentContext(){
    if(currentScan?.mode==='host')return {doc:document,url:location.href,resources:records,resourceSourceUrl:currentScan?.url,liveWorkspace:(liveWorkspace?.provenance(document)||readNousLiveProvenance(window,document))};
    const frame=livePage(inspectedFrame)?inspectedFrame:peekFrame,page=livePage(frame);
    return {doc:page&&frame.getClientRects().length?page.doc:null,url:page?.url||currentScan?.url||location.href,resources:records,resourceSourceUrl:currentScan?.url,liveWorkspace:(liveWorkspace?.provenance(page?.doc)||readNousLiveProvenance(window,page?.doc))};
  }
  function contentCore(){
    if(!contentController)contentController=createNousContent({window,host,adapters:[nousRedditAdapter()],getContext:contentContext,onUpdate:()=>{if(contentOpen)queueContentRender();}});
    return contentController;
  }
  function refreshContentHistory(){
    const core=contentCore(),history=core.history(),select=$('#content-history'),previous=contentSelection;select.replaceChildren();
    function option(value,label){const item=document.createElement('option');item.value=value;item.textContent=label;select.append(item);}
    option('current','Current page');option('combined','Combined saved captures ('+history.captures.length+')');
    for(const capture of history.captures){let address;try{const url=new URL(capture.sourcePageUrl);address=url.host+url.pathname;}catch{address='Saved page';}option(capture.id,address+' · '+capture.capturedAt);}
    contentSelection=previous==='current'||previous==='combined'||history.captures.some(capture=>capture.id===previous)?previous:'current';select.value=contentSelection;
    insightsController?.refreshComparisons(history.captures);
    $('#content-pages').value=history.limits.pages;$('#content-limit').value=history.limits.records;$('#content-bytes').value=history.limits.bytes/1000000;
  }
  function setContentView(open,redraw=true){
    if(open&&elementsOpen)setElementsView(false);
    if(open&&workbenchOpen)setWorkbenchView(false,false);
    if(open){if(settingsOpen)setSettingsView(false,false);if(sourcesOpen)setSourcesView(false,false);if(previewActive&&(currentScan?.mode==='host'||peekFrame!==inspectedFrame))closePreview();if(revealSession)endReveal(false);}
    if(open&&!contentOpen){contentReturnHeight=mainHeight;contentReturnFull=full;contentReturnPreviewHeight=previewHeight;mainHeight=vh()-12;if(previewActive)previewHeight=Math.min(previewHeight,vh()*.18);contentResourceQuery=$('#find').value;contentResourceScroll=$('#items').scrollTop;$('#find').value=contentSearchQuery;}
    if(!open&&contentOpen){mainHeight=contentReturnHeight;full=contentReturnFull;previewHeight=contentReturnPreviewHeight;contentSearchQuery=$('#find').value;$('#find').value=contentResourceQuery;}
    contentOpen=open;sheet.classList.toggle('content-active',open);$('#contentpanel').hidden=!open;$('#items').hidden=open;$('.listhead').hidden=open;
    $('#find').placeholder=open?'Search content…':'Search resources…';$('#find').setAttribute('aria-label',open?'Search content':'Search resources');
    if(!open)$('#total').textContent=records.length.toLocaleString()+' found';
    $('#contenttab').classList.toggle('active',open);$('#contenttab').setAttribute('aria-pressed',String(open));
    if(open){
      const core=contentCore(),select=$('#content-category');
      if(select.options.length===1)for(const name of core.categories){const option=document.createElement('option');option.value=name;option.textContent=name;select.append(option);}
      refreshContentHistory();core.setActive(!frameDragging);for(const {button} of tabs.values()){button.classList.remove('active');button.setAttribute('aria-pressed','false');}
    }else contentController?.setActive(false);
    if(redraw)render();if(!open){$('#items').scrollTop=contentResourceScroll;setScan(currentScan,inspectedFrame);}layout();
  }
  function chosenContentRows(){
    const core=contentCore();let rows=[],duplicates=0;
    if(contentSelection==='current'){
      rows=core.records();duplicates=core.state().stats?.duplicates||0;
      if(contentTechnical)rows=[...rows,...core.resourceRecords(records,contentContext())];
    }else{
      const history=core.history(),selected=contentSelection==='combined'?history.captures:history.captures.filter(capture=>capture.id===contentSelection);
      const key=contentSelection+'|'+history.revision+'|'+fidelityView;if(key!==contentCombinedKey||!contentCombinedCache){contentCombinedCache=core.combined(selected.map(capture=>({...capture,records:fidelityRows(capture)})));contentCombinedKey=key;}rows=contentCombinedCache.records;duplicates=contentCombinedCache.duplicates;
    }
    contentRows=rows;
    const category=$('#content-category').value,query=$('#find').value.trim().toLowerCase();
    const selectedStats=contentSelection==='current'?core.state().stats:core.selectionStats(contentSelection==='combined'?core.history().captures:core.history().captures.filter(capture=>capture.id===contentSelection));
    return {duplicates,stats:selectedStats,rows:rows.filter(row=>(contentTechnical||!core.technical(row))&&(category==='all'||row.category===category)&&(!query||[row.id,row.parentId,row.value,row.sourcePageUrl,row.sourceElement,row.permalink,row.kind,row.category,row.attribution?.classification,row.property,row.structured?JSON.stringify(row.structured):''].join(' ').toLowerCase().includes(query)))};
  }
  function renderContent(){
    if(focusEditor?.active()){frameRenderPending=true;return;}
    if(frameDragging){frameRenderPending=true;return;}if(!contentController)return;
    const core=contentController,result=chosenContentRows(),state=core.state(),history=core.history();contentRendered=result.rows;
    const displayed=contentSelection==='current'?state.url:history.captures.find(capture=>capture.id===contentSelection)?.sourcePageUrl;if(contentSelection==='combined'){$('#site').textContent='Combined saved captures · '+history.captures.length+' pages';$('#site').title=history.captures.map(capture=>capture.sourcePageUrl).join('\n');}else if(displayed){const address=new URL(displayed);$('#site').textContent=address.host+address.pathname+address.search+address.hash;$('#site').title=displayed;}
    const stats=result.stats||{},list=$('#content-records'),scroll=list.scrollTop,expanded=new Set(Array.from(list.querySelectorAll('details[open]'),node=>node.dataset.recordId));list.replaceChildren();
    $('#contentcount').textContent=String(core.records().length);$('#total').textContent=result.rows.length.toLocaleString()+' records';
    $('#content-stats').textContent=result.rows.length+' records · '+result.duplicates+' duplicates · '+(contentSelection==='current'?(stats.live?'live':'paused'):'saved capture')+(stats.pending?' · extracting':stats.complete?' · accessible scope complete':' · incomplete')+(stats.limited?' · partial coverage':'')+(stats.malformed?' · '+stats.malformed+' malformed metadata':'');
    const diagnostics=stats.diagnostics||{state:'not-recorded',message:'Detailed extraction diagnostics were not recorded by this older capture.'};$('#content-diagnostic-data').textContent=JSON.stringify(diagnostics,null,2);
    $('#content-health').textContent=history.error||(history.capture?.status==='failed'?history.capture.message:null)||(stats.pending?'Extraction is progressing in bounded batches. Copies/exports describe the records available so far.':null)||(stats.reasons?.length?'Incomplete/uncertain: '+stats.reasons.join(', ')+'. Rescan or adjust capture limits where appropriate.':null)||stats.watchWarning||stats.selectorWarning||diagnostics.message||(contentSelection==='current'&&stats.restrictedPage?'Session/private page content is excluded from capture.':null)||(contentSelection==='current'&&stats.unavailable?'This inspection has no accessible live document. Open the page and run Nous there.':contentSelection==='current'?'Rendered/declared content; public availability and authorship are unverified. '+(stats.restricted||0)+' private/session regions excluded; editable fields are never read.':'Saved capture; no page was fetched. Import a collection to combine other websites.');
    $('#content-copy').textContent=$('#content-category').value==='all'?'Copy results':'Copy category';
    $('#content-capture').setAttribute('aria-busy',String(contentCapturing));$('#content-capture').disabled=!!state.stats?.pending||!!state.stats?.unavailable||!!state.stats?.restrictedPage||!!state.stats?.protectedPage;
    renderCaptureIntegrity();
    if(!result.rows.length){const empty=document.createElement('div');empty.className='empty';empty.textContent=contentRows.length?'No matching content. Choose another search or category.':contentSelection==='current'?diagnostics.message:'No saved captures selected. Live observations are separate; use Capture page or import a collection.';list.append(empty);return;}
    for(const row of result.rows.slice(0,contentLimit)){
      const detail=document.createElement('details');detail.className='contentrecord';detail.dataset.recordId=row.id;
      const summary=document.createElement('summary'),label=document.createElement('small');label.textContent=row.category+' · '+row.kind+' · '+(row.attribution?.confidence||'low')+' confidence · '+row.availability+(row.sourceState==='locally-modified-live-dom'?' · locally modified source':'');summary.append(label,document.createTextNode(row.value.slice(0,180)));detail.append(summary);
      const populate=()=>{
        if(!detail.open||detail.dataset.loaded)return;detail.dataset.loaded='true';
        const value=document.createElement('pre');value.className='contentvalue';value.textContent=row.structured?JSON.stringify(row.structured,null,2):row.value;detail.append(value);
        const brief=document.createElement('p');brief.className='contentnote';brief.dataset.nousFeature='basicDetails';brief.textContent=(row.permalink||row.sourceDocumentUrl||row.sourcePageUrl)+' · '+row.capturedAt+' · '+(row.attribution?.classification||'Unattributed');detail.append(brief);
        const dl=document.createElement('dl');dl.dataset.nousFeature='diagnostics';
        for(const [key,item] of [['Record',row.id],['Source state',row.sourceState],['Parent',row.parentId],['Parent status',row.parentStatus],['Unresolved parent',row.unresolvedParent],['Truncation',row.truncation],['Declared canonical',row.declaredCanonicalUrl],['Source page',row.sourcePageUrl],['Document',row.sourceDocumentUrl],['Canonical',row.canonicalUrl],['Captured',row.capturedAt],['Element',row.sourceElement],['Username',row.username],['Display name',row.displayName],['Declared time',row.datetime],['Permalink',row.permalink],['Attribution',row.attribution?.classification],['Explanation',row.attribution?.explanation],['Extraction method',row.extractionMethod],['Observations',JSON.stringify(row.observations||[])],['Saved capture links',row.captures?.length?JSON.stringify(row.captures):contentSelection==='current'?'Live observation; use Capture page to save it.':'Saved record; combined view retains capture links.']])if(item){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=item;dl.append(dt,dd);}
        detail.append(dl);const actions=document.createElement('div');actions.className='contentactions';
        const copy=document.createElement('button');copy.className='actionpill';copy.textContent='Copy record';copy.onclick=()=>copyText(core.exportData([row],'json',{includeTechnical:true,stats}));actions.append(copy);
        let address=core.redactURL(row.permalink||row.href||row.sourcePageUrl||'');
        if(/^https?:\/\//i.test(address)&&!address.includes('[REDACTED]')){const open=document.createElement('a');open.className='actionpill';open.textContent='Open source';open.href=address;open.target='_blank';open.rel='noopener noreferrer';actions.append(open);}
        detail.append(actions);
      };
      detail.addEventListener('toggle',populate);if(expanded.has(row.id)){detail.open=true;populate();}
      list.append(detail);
    }
    list.scrollTop=scroll;
    if(result.rows.length>contentLimit){const more=document.createElement('button');more.className='more';more.textContent='Show '+Math.min(60,result.rows.length-contentLimit)+' more';more.onclick=()=>{const scroll=list.scrollTop;contentLimit+=60;renderContent();list.scrollTop=scroll;};list.append(more);}
  }
  function contentDownload(text,format,name='nous-content'){
    const types={zip:'application/zip',html:'text/html',json:'application/json',text:'text/plain',markdown:'text/markdown',csv:'text/csv',tsv:'text/tab-separated-values'},extensions={text:'txt',markdown:'md'};
    const url=URL.createObjectURL(new Blob([text],{type:(types[format]||'text/plain')+(format==='zip'?'':';charset=utf-8')}));downloads.add(url);
    const link=document.createElement('a');link.href=url;link.download=name+'.'+(extensions[format]||format);root.append(link);link.click();link.remove();
    later(()=>{URL.revokeObjectURL(url);downloads.delete(url);},30000);note('Exported locally; authentication/session values redacted.');
  }
  function closeContentExport(){if(!contentExportDialog)return;contentExportDialog.remove();contentExportDialog=null;if(contentFocus?.isConnected)contentFocus.focus({preventScroll:true});}
  function openContentExport(){
    closeContentExport();contentFocus=root.activeElement;const core=contentCore(),dialog=document.createElement('section');dialog.className='contentexport';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Export content');
    const card=document.createElement('div');card.className='contentexportcard';const header=document.createElement('header'),title=document.createElement('strong'),close=document.createElement('button');title.textContent='Export content';close.className='actionpill';close.textContent='Close';close.onclick=closeContentExport;header.append(title,close);card.append(header);
    const format=document.createElement('select');format.id='content-export-format';format.setAttribute('aria-label','Export format');for(const [value,label] of [['text','Plain text'],['markdown','Markdown'],['html','HTML'],['zip','ZIP capture package'],['json','JSON'],['csv','CSV'],['tsv','TSV']]){const option=document.createElement('option');option.value=value;option.textContent=label;format.append(option);}format.value='json';card.append(format);
    const techLabel=document.createElement('label'),tech=document.createElement('input');tech.type='checkbox';tech.id='content-export-technical';tech.checked=contentTechnical;techLabel.append(tech,document.createTextNode(' Include technical resources'));card.append(techLabel);
    const fieldset=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Categories';fieldset.append(legend);const boxes=[];
    for(const category of core.categories){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.value=category;box.checked=$('#content-category').value==='all'||$('#content-category').value===category;label.append(box,document.createTextNode(category));fieldset.append(label);boxes.push(box);}card.append(fieldset);
    const explanation=document.createElement('p');explanation.className='contentnote';explanation.textContent='Exports redact authentication/session identifiers and signed authentication parameters. Such URLs may no longer be playable. Category selection can omit referenced parent records.';card.append(explanation);
    const save=document.createElement('button');save.className='actionpill';save.id='content-export-download';save.textContent='Download';save.onclick=()=>{if(format.value==='zip'){downloadCapturePackage();closeContentExport();return;}
      const categorySelection=boxes.filter(box=>box.checked).map(box=>box.value);if(!categorySelection.length){note('Select at least one export category.');return;}
      let rows=contentSelection==='current'?core.records():contentRows;
      if(tech.checked&&contentSelection==='current')rows=[...rows,...core.resourceRecords(records,contentContext())];
      const text=core.exportData(rows,format.value,{categories:categorySelection,includeTechnical:tech.checked,stats:chosenContentRows().stats});contentDownload(text,format.value);closeContentExport();
    };format.onchange=()=>{fieldset.disabled=format.value==='zip';tech.disabled=format.value==='zip';explanation.textContent=format.value==='zip'?'ZIP includes all selected saved captures, their sanitized original source, interpretation history, inventory and readable exports. Category filters do not apply.':'Exports redact authentication/session identifiers and signed authentication parameters. Such URLs may no longer be playable.';};card.append(save);dialog.append(card);$('.dock').append(dialog);contentExportDialog=dialog;on(dialog,'keydown',event=>{if(event.key!=='Tab')return;const controls=Array.from(dialog.querySelectorAll('button,select,input')).filter(control=>!control.disabled);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&root.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&root.activeElement===last){event.preventDefault();first.focus();}});format.focus({preventScroll:true});
  }
  function contentAction(action){try{action();}catch(error){note(error.message||String(error));}}
  function rescanContent(){
    const context=contentContext();contentSelection='current';$('#content-history').value='current';
    if(context.doc){const mode=currentScan?.mode==='host'?'host':'live';setScan({...scanDocument(context.doc,context.url,context.doc.defaultView?.performance),mode},mode==='host'?null:inspectedFrame);}
    contentCore().scan(true);note(context.doc?'Current rendered page rescanned.':'No accessible rendered document. Open the page and launch Nous there.');
  }
  function initializeContent(){
    initializeFidelity();
    on($('#contenttab'),'click',()=>setContentView(!contentOpen));
    on($('#content-category'),'change',()=>{contentLimit=60;if(contentCore().categories.slice(8).includes($('#content-category').value)){contentTechnical=true;$('#content-technical').checked=true;}renderContent();});
    on($('#content-history'),'change',()=>{fidelityView='original';contentSelection=$('#content-history').value;contentLimit=60;renderContent();});
    on($('#content-technical'),'change',()=>{contentTechnical=$('#content-technical').checked;renderContent();});
    on($('#content-rescan'),'click',rescanContent);
    on($('#content-live'),'change',()=>contentCore().setLive($('#content-live').checked));
    on($('#content-copy'),'click',()=>copyText(contentCore().exportData(contentRendered,'text',{includeTechnical:contentTechnical,stats:chosenContentRows().stats})));
    on($('#content-export'),'click',openContentExport);
    on($('#content-capture'),'click',async()=>{const core=contentCore();let timeout=0;try{contentCapturing=true;$('#content-capture').setAttribute('aria-busy','true');$('#content-capture').disabled=true;const current=contentContext();if(current.doc){const mode=currentScan?.mode==='host'?'host':'live';setScan({...scanDocument(current.doc,current.url,current.doc.defaultView?.performance),mode},mode==='host'?null:inspectedFrame);}core.scan(true);await Promise.race([core.whenIdle(),new Promise((_,reject)=>{timeout=later(()=>{const error=Error('Capture timed out while page changes were still pending. Pause Live, then Rescan and retry.');core.captureFailure('capture-timeout',error.message);reject(error);},12000);})]);if(closed)return;core.setActive(false);try{await core.capturePreserved(records,{signal:controller.signal});}finally{if(!closed&&contentOpen&&!frameDragging)core.setActive(true);}if(closed)return;refreshContentHistory();renderContent();note(core.history().error||core.history().capture.message);}catch(error){if(!closed){renderContent();note(error.message);}}finally{contentCapturing=false;$('#content-capture').setAttribute('aria-busy','false');if(timeout){window.clearTimeout(timeout);timers.delete(timeout);}if(!closed)$('#content-capture').disabled=!!core.state().stats?.pending||!!core.state().stats?.unavailable||!!core.state().stats?.restrictedPage||!!core.state().stats?.protectedPage;}});
    on($('#content-collection'),'click',()=>contentDownload(JSON.stringify(contentCore().collection(),null,2),'json','nous-captures'));
    on($('#content-clear'),'click',()=>{contentCore().clearHistory();contentSelection='current';refreshContentHistory();renderContent();note('Saved captures cleared for this website.');});
    on($('#content-import'),'click',()=>$('#content-file').click());
    on($('#content-file'),'change',async()=>{
      const input=$('#content-file'),file=input.files?.[0];if(!file)return;
      try{if(file.size>4000000)throw Error('Collection exceeds the 4 MB import limit.');const count=contentCore().importCollection(await file.text());refreshContentHistory();renderContent();note(contentCore().history().error||count+' saved captures available.');}catch(error){note('Import failed: '+error.message);}finally{input.value='';}
    });
    on($('#content-limits-save'),'click',()=>contentAction(()=>{contentCore().setLimits({pages:Number($('#content-pages').value),records:Number($('#content-limit').value),bytes:Number($('#content-bytes').value)*1000000});refreshContentHistory();renderContent();note(contentCore().history().error||'Capture limits saved; oldest captures removed when necessary.');}));
  }
