function createNousWorkbenchStorage(options={}){
  const spec=options.spec||nousWorkbenchDefinitions(),win=options.window||window,platform=options.platform||null,KEY='__nous_extraction_config_v1';
  let data={schema:'nous-extraction-config',version:1,rules:[],pipelines:[]},loaded=false,error='',revision=-1,scope=platform?'global':'site',destroyed=false;
  const listeners=new Set(),clone=value=>JSON.parse(JSON.stringify(value));
  function notify(){if(!destroyed)for(const listener of listeners)listener(state());}
  function adopt(value){if(!value||value.schema!=='nous-rule-library'||value.version!==1||!Number.isSafeInteger(value.revision)||value.revision<0)throw Error('Unsupported or damaged global rule storage; the previous library was retained.');if(value.revision<revision)return;const valid=spec.configuration(value.config);data=valid;revision=value.revision;scope='global';error='';}
  function load(){if(loaded)return;loaded=true;
    if(platform){const snapshot=platform.snapshot();try{if(snapshot.value)adopt(snapshot.value);if(snapshot.error){error=snapshot.error;scope=snapshot.value?'global':'memory';}}catch(reason){error=reason.message;scope='memory';}return;}
    try{const raw=win.localStorage.getItem(KEY);if(raw)data=spec.configuration(raw);}catch(reason){scope='memory';error='Rule library unavailable: '+reason.message;}
  }
  function state(){load();return {...clone(data),error,scope,revision};}
  function persist(next,command){
    if(platform)return platform.commit(command).then(value=>{adopt(value);notify();return state();},reason=>{error='Global save was not confirmed; your editor draft was retained. '+reason.message;notify();throw reason;});
    data=spec.configuration(next);try{win.localStorage.setItem(KEY,JSON.stringify(data));scope='site';error='';}catch(reason){scope='memory';error='Rules remain in memory; export configuration before leaving. '+reason.message;}notify();return state();
  }
  function save(kind,item,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');const valid=kind==='rules'?spec.rule(item):spec.pipeline(item),next=clone(data),index=next[kind].findIndex(row=>row.id===valid.id);if(index<0)next[kind].push(valid);else next[kind][index]=valid;return persist(next,{op:'save',kind,item:valid,base:base===undefined?(index<0?null:data[kind][index]):base});}
  function remove(kind,id,base){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');if(typeof id!=='string'||!/^user[.-][\w.-]+$/.test(id))throw Error('Built-in definitions are read-only.');return persist({...data,[kind]:data[kind].filter(row=>row.id!==id)},{op:'remove',kind,id,base:base===undefined?data[kind].find(item=>item.id===id)||null:base});}
  function importConfig(raw){load();const incoming=spec.configuration(raw);if(platform)return persist(data,{op:'import',config:incoming});const next=clone(data);for(const kind of ['rules','pipelines'])for(const item of incoming[kind]){const index=next[kind].findIndex(row=>row.id===item.id);if(index>=0&&JSON.stringify(next[kind][index])!==JSON.stringify(item))throw Error('Conflicting imported ID: '+item.id+'. Duplicate or rename the source item first.');if(index<0)next[kind].push(item);}return persist(next,{op:'import',config:incoming});}
  load();
  const unsubscribe=platform?platform.subscribe(update=>{try{if(update.value)adopt(update.value);if(update.error)error=update.error;}catch(reason){error=reason.message;}notify();}):null;
  const siteChange=event=>{if(event.key!==KEY||platform||!event.newValue)return;try{data=spec.configuration(event.newValue);error='';scope='site';}catch(reason){error='Site library update rejected: '+reason.message;}notify();};
  if(!platform)win.addEventListener?.('storage',siteChange);
  const ready=platform?(async()=>{try{let raw;try{raw=win.localStorage.getItem(KEY);}catch{error='Global rules loaded. Legacy site storage is inaccessible; import a configuration file to migrate it.';notify();return;}if(!raw)return;const incoming=spec.configuration(raw);if(!incoming.rules.length&&!incoming.pipelines.length)return;const value=await platform.commit({op:'migrate',config:incoming});adopt(value);try{if(win.localStorage.getItem(KEY)===raw)win.localStorage.removeItem(KEY);else error='Rules migrated globally; the site copy changed and will be checked on next launch.';}catch{error='Rules migrated globally, but the old site-local copy could not be removed.';}notify();}catch(reason){error='Legacy rules were retained on this site; migration was not completed. '+reason.message;notify();}})():Promise.resolve();
  return {state,save,remove,importConfig,ready,subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},destroy(){destroyed=true;unsubscribe?.();listeners.clear();win.removeEventListener?.('storage',siteChange);},exportConfig:()=>{load();return JSON.stringify(data,null,2);},id:()=> 'user.'+Date.now().toString(36)+'.'+Math.random().toString(36).slice(2,9)};
}
