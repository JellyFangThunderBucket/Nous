/* Interface exposure is separate from capability availability. All shipped
   capabilities are bundled; modes never change engines, data or export rights. */
function createNousInterfaceFeatures(){
  const modes=Object.freeze(['standard','developer']),catalog=Object.freeze(Object.fromEntries([
    ['discovery',modes],['content',modes],['presets',modes],['copy',modes],['export',modes],['collections',modes],['themes',modes],
    ['notes',['developer']],['inspectionLock',['developer']],['liveWorkspace',['developer']],['elements',['developer']],['sources',['developer']],['ruleEditor',['developer']],['pipelines',['developer']],['diagnostics',['developer']],['technical',['developer']],['customization',['developer']],['presetChooser',['standard']],['basicDetails',['standard']]
  ].map(([id,interfaces])=>[id,Object.freeze({id,interfaces:Object.freeze([...interfaces]),delivery:'bundled'})])));
  const normalize=mode=>modes.includes(mode)?mode:'standard',available=id=>Object.prototype.hasOwnProperty.call(catalog,id);
  return Object.freeze({version:1,modes,catalog,normalize,available,visible:(id,mode)=>available(id)&&catalog[id].interfaces.includes(normalize(mode)),
    css:()=>modes.map(mode=>Object.keys(catalog).filter(id=>!catalog[id].interfaces.includes(mode)).map(id=>'.dock[data-interface="'+mode+'"] [data-nous-feature="'+id+'"]{display:none!important}').join('')).join('\n')});
}
