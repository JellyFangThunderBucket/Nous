/* Existing full-interface regressions explicitly opt into Developer mode.
   Dedicated interface-modes tests exercise the new default without this helper. */
module.exports=script=>`(()=>{try{const key='__nous_preferences_v1',saved=JSON.parse(localStorage.getItem(key)||'null');localStorage.setItem(key,JSON.stringify({...saved,interfaceMode:'developer'}));}catch{}})();\n${script}`;
