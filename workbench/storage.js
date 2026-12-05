function createNousWorkbenchStorage(options={}){
  const spec=options.spec||nousWorkbenchDefinitions(),win=options.window||window,KEY='__nous_extraction_config_v1';
  let data={schema:'nous-extraction-config',version:1,rules:[],pipelines:[]},loaded=false,error='';
  const clone=value=>JSON.parse(JSON.stringify(value));
  function load(){if(loaded)return;loaded=true;try{const raw=win.localStorage.getItem(KEY);if(raw)data=spec.configuration(raw);}catch(e){error='Rule library unavailable: '+e.message;}}
  function persist(next){const validated=spec.configuration(next);data=validated;try{win.localStorage.setItem(KEY,JSON.stringify(data));error='';}catch(e){error='Rules remain in memory; export configuration before leaving. '+e.message;}return state();}
  function state(){load();return {...clone(data),error};}
  function save(kind,item){load();const valid=kind==='rules'?spec.rule(item):spec.pipeline(item),next=clone(data),index=next[kind].findIndex(row=>row.id===valid.id);if(index<0)next[kind].push(valid);else next[kind][index]=valid;return persist(next);}
  function remove(kind,id){load();if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');return persist({...data,[kind]:data[kind].filter(row=>row.id!==id)});}
  function importConfig(raw){load();const incoming=spec.configuration(raw),next=clone(data);for(const kind of ['rules','pipelines'])for(const item of incoming[kind]){const index=next[kind].findIndex(row=>row.id===item.id);if(index>=0&&JSON.stringify(next[kind][index])!==JSON.stringify(item))throw Error('Conflicting imported ID: '+item.id+'. Duplicate or rename the source rule first.');if(index<0)next[kind].push(item);}return persist(next);}
  return {state,save,remove,importConfig,exportConfig:()=>{load();return JSON.stringify(data,null,2);},id:()=> 'user.'+Date.now().toString(36)+'.'+Math.random().toString(36).slice(2,9)};
}
