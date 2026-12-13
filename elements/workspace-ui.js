function createNousWorkspaceUI(options){
  const {q,on,core,getSelection,onApplied,onDownload}=options;let binding=null,target=null,opened=false,dirty=false;
  const message=(text,type='info')=>{q('lw-status').dataset.status=type;q('lw-status').textContent=text;};
  const safe=action=>{try{return action();}catch(error){message(error.message||String(error),'error');return null;}};
  const workspace=options.workspace;
  function history(){
    const state=workspace.state();q('lw-count').textContent=state.applied+' active · '+state.changes+' changes · '+state.conflicts+' conflicts';q('lw-undo').disabled=!state.undo||getSelection().saved;q('lw-redo').disabled=!state.redo||getSelection().saved;q('lw-reset').disabled=!state.applied||getSelection().saved;q('lw-export').disabled=!state.changes&&!state.events;
    if(!q('lw-history').open)return;const list=q('lw-history-list');list.replaceChildren();for(const row of workspace.history().changes.slice(-30).reverse()){const detail=document.createElement('details'),summary=document.createElement('summary'),data=document.createElement('pre');summary.textContent=row.kind+' · '+row.state+' · '+row.sourceElement+(row.conflict?' · conflict':'');data.textContent=JSON.stringify(row,null,2);detail.append(summary,data);list.append(detail);}if(state.changes>30){const p=document.createElement('p');p.textContent='Showing the latest 30 changes; export includes all recorded changes.';list.append(p);}
  }
  function controls(){
    const current=getSelection(),same=current.node===target&&!current.readOnly&&workspace.canEdit(target);q('lw-apply').disabled=!binding||!same;q('lw-duplicate').disabled=!same;q('lw-remove-node').disabled=!same;
    q('lw-attribute').hidden=q('lw-type').value!=='attribute';q('lw-value').disabled=!binding;history();
  }
  function load(){
    const selection=getSelection();target=selection.node;binding=null;dirty=false;q('lw-target').textContent=selection.label||'Select a live element';
    if(selection.readOnly||!target){q('lw-value').value='';message(selection.reason||'Saved captures, virtual nodes and unavailable selections are read-only.','warning');controls();return;}
    safe(()=>{binding=workspace.inspect(target,q('lw-type').value,q('lw-attribute-name').value);q('lw-value').value=binding.value;message('Ready. Apply changes only this live page; saved observations are unchanged.');});controls();
  }
  function sync(){
    if(!opened)return;const selection=getSelection();if(selection.node!==target||selection.readOnly){if(dirty){binding=null;message('Selection changed. Load selection to replace the unsaved editor draft.','warning');}else load();}controls();
  }
  function apply(kind){safe(()=>{
    const selection=getSelection();if(selection.readOnly||selection.node!==target)throw Error('Selection changed; load the selection before applying.');
    const result=workspace.apply({target,kind:kind||q('lw-type').value,name:q('lw-attribute-name').value,value:q('lw-value').value,remove:q('lw-remove-attribute').checked,binding:kind?null:binding});dirty=false;onApplied(result);load();message(result.unchanged?'No change; original nodes and listeners retained.':result.record.conflict||'Applied locally. Undo/Reset checks for newer page changes.',result.record?.conflict?'warning':'success');history();
  });}
  function restore(method){const result=safe(()=>workspace[method]());if(!result)return;onApplied({node:target});binding=null;dirty=false;load();message(result.changed+' changes restored'+(result.conflicts?' · '+result.conflicts+' conflicts; newer page state was left intact.':'.'),result.conflicts?'warning':'success');history();}
  on(q('lw-type'),'change',load);on(q('lw-attribute-name'),'change',load);on(q('lw-value'),'input',()=>{dirty=true;});on(q('lw-load'),'click',load);on(q('lw-apply'),'click',()=>apply());on(q('lw-duplicate'),'click',()=>apply('duplicate'));on(q('lw-remove-node'),'click',()=>apply('remove'));
  on(q('lw-undo'),'click',()=>restore('undo'));on(q('lw-redo'),'click',()=>restore('redo'));on(q('lw-reset'),'click',()=>restore('reset'));on(q('lw-export'),'click',()=>onDownload(JSON.stringify(workspace.history(),null,2)));on(q('lw-history'),'toggle',history);
  return {open(){opened=true;if(binding&&getSelection().node===target)controls();else if(dirty)sync();else load();},hide(){opened=false;},sync,update:history,destroy(){binding=null;target=null;opened=false;}};
}
