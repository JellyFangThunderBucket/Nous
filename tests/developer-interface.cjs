/* Legacy flow suites explicitly exercise inline editing. The dedicated Focus Editor
   suite exercises automatic mobile activation and native-field completion. */
const inline=script=>`(()=>{try{const key='__nous_preferences_v1',saved=JSON.parse(localStorage.getItem(key)||'null');localStorage.setItem(key,JSON.stringify({...saved,focusEditor:false}));}catch{}})();\n${script}`;
module.exports=script=>inline(`(()=>{try{const key='__nous_preferences_v1',saved=JSON.parse(localStorage.getItem(key)||'null');localStorage.setItem(key,JSON.stringify({...saved,interfaceMode:'developer'}));}catch{}})();\n${script}`);
module.exports.inline=inline;
