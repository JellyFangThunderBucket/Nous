const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/../interface/features.js','utf8'),api=vm.runInNewContext(code+';createNousInterfaceFeatures()');
for(const id of Object.keys(api.catalog)){
  assert(api.available(id));assert(Object.isFrozen(api.catalog[id]));assert.equal(api.catalog[id].delivery,'bundled');
  for(const mode of ['standard','developer'])assert.equal(api.visible(id,mode),api.catalog[id].interfaces.includes(mode));
}
for(const mode of [null,undefined,'pro','paid',{},true])assert.equal(api.normalize(mode),'standard');
for(const id of ['__proto__','constructor','unknown']){assert(!api.available(id));assert(!api.visible(id,'developer'));}
for(const id of ['elements','sources','ruleEditor','pipelines','diagnostics']){assert(api.visible(id,'developer'));assert(!api.visible(id,'standard'));assert(api.css().includes('[data-nous-feature="'+id+'"]'));}
for(const id of ['discovery','presets','copy','export','content','collections','themes'])for(const mode of api.modes)assert(api.visible(id,mode));
console.log('Passed interface catalog: separate bundled availability and mode exposure, default validation, immutable declarations, unknown capabilities and core parity.');
