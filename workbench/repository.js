/* Privileged, serialized rule repository. Configuration interchange stays v1. */
function createNousRuleRepository({storage,spec=nousWorkbenchDefinitions(),digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),byte=>byte.toString(16).padStart(2,'0')).join('')}){
  const KEY='nous.rule-library.v1',clone=value=>JSON.parse(JSON.stringify(value));let queue=Promise.resolve();
  const empty=()=>({schema:'nous-rule-library',version:1,revision:0,config:{schema:'nous-extraction-config',version:1,rules:[],pipelines:[]},migrations:[]});
  const canonical=value=>{if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';return JSON.stringify(value);};
  const semantic=item=>canonical(Object.fromEntries(Object.entries(item).filter(([key])=>key!=='id')));
  function envelope(raw){
    if(raw===undefined)return empty();
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(key=>!['schema','version','revision','config','migrations'].includes(key))||raw.schema!=='nous-rule-library'||raw.version!==1||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.migrations)||raw.migrations.length>512||raw.migrations.some(value=>typeof value!=='string'||!/^[a-f0-9]{64}$/.test(value)))throw Error('Unsupported or damaged global rule storage. Existing data was retained; export your current configuration before recovery.');
    return {...clone(raw),config:spec.configuration(raw.config)};
  }
  async function read(){return envelope((await storage.get(KEY))[KEY]);}
  function run(command){const task=queue.then(()=>process(command));queue=task.catch(()=>{});return task;}
  async function process(command){
    const current=await read();if(command.op==='read')return current;const next=clone(current),kind=command.kind;
    if(['save','remove'].includes(command.op)){
      if(!['rules','pipelines'].includes(kind))throw Error('Unknown library category.');
      const id=command.op==='save'?command.item?.id:command.id;if(typeof id!=='string'||!/^user[.-][\w.-]+$/.test(id))throw Error('Built-in definitions are read-only. Save a custom copy.');
      const index=next.config[kind].findIndex(item=>item.id===id),existing=index<0?null:next.config[kind][index];
      if(command.base!==undefined&&canonical(existing)!==canonical(command.base)&&!(command.op==='save'&&canonical(existing)===canonical(command.item)))throw Error('This item changed in another Nous instance. Reload it before replacing or deleting it; your draft was retained.');
      if(command.op==='remove'){if(index>=0)next.config[kind].splice(index,1);}
      else{const item=kind==='rules'?spec.rule(command.item):spec.pipeline(command.item);if(index<0)next.config[kind].push(item);else next.config[kind][index]=item;}
    }else if(command.op==='import'||command.op==='migrate'){
      const incoming=spec.configuration(command.config),migration=command.op==='migrate',receipt=migration?await digest(canonical(incoming)):'';
      if(migration&&next.migrations.includes(receipt))return current;
      if(migration&&next.migrations.length>=512)throw Error('Automatic migration receipt limit reached. Export/import configuration explicitly; legacy rules were retained.');
      for(const group of ['rules','pipelines'])for(const item of incoming[group]){
        if(next.config[group].some(row=>semantic(row)===semantic(item)))continue;
        const conflict=next.config[group].find(row=>row.id===item.id)||next.config[group==='rules'?'pipelines':'rules'].find(row=>row.id===item.id);
        if(conflict&&!migration)throw Error('Conflicting imported ID: '+item.id+'. Duplicate or rename the source item first.');
        const copy=clone(item);if(conflict)copy.id='user.migrated.'+(await digest(group+canonical(item))).slice(0,48);
        if(next.config[group].some(row=>row.id===copy.id))throw Error('Migration ID collision; existing data was retained.');
        next.config[group].push(copy);
      }
      if(migration)next.migrations.push(receipt);
    }else throw Error('Unknown library operation.');
    next.config=spec.configuration(next.config);
    if(canonical(next.config)===canonical(current.config)&&canonical(next.migrations)===canonical(current.migrations))return current;
    next.revision=current.revision+1;await storage.set({[KEY]:next});return next;
  }
  return {KEY,read:()=>run({op:'read'}),run,validate:envelope};
}
