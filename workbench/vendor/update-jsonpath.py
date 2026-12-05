import sys,re,argparse
from pathlib import Path
parser=argparse.ArgumentParser(description='Optional vendoring maintenance; not part of the Nous build.')
parser.add_argument('--upstream',required=True,help='Checkout of JSONPath-Plus at pinned commit 576a21df')
parser.add_argument('--rjsmin',required=True,help='Checkout of ndparker/rjsmin')
args=parser.parse_args()
sys.path.insert(0,args.rjsmin);import rjsmin
root=Path(args.upstream)
import subprocess
if subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()!='576a21dfe4785d5177e46ed63fd6bc41a90ac2b4':raise SystemExit('Wrong upstream commit')
s=(root/'src/jsonpath.js').read_text()
s=re.sub(r'^import .*;\n','',s,flags=re.M)
start=s.index('    _eval (');end=s.index('\n}\n\n/** @type {{safeVm:',start)
s=s[:start]+"    _eval () { throw new Error('JSONPath script and filter expressions are disabled in Nous.'); }\n"+s[end:]
start=s.index('/** @type {{safeVm:');end=s.index('JSONPath.prototype =',start);s=s[:start]+s[end:]
s=s.replace("this.eval = opts.eval === undefined ? 'safe' : opts.eval;",'this.eval = false;')
s=s.replace('export {JSONPath, JSONPathClass};','')
s=re.sub(r'/gv\b','/gu',s);s=re.sub(r'/v\b','/u',s)
s=s.replace('Object.hasOwn(', 'hasOwn(')
prefix="function nousWorkbenchJsonPath(){const hasOwn=(value,key)=>Object.prototype.hasOwnProperty.call(value,key);const toStringTag=value=>Object.prototype.toString.call(value).slice(8,-1);const getSafeProperty=(obj,prop)=>hasOwn(obj,prop)?obj[prop]:undefined;\n"

s=prefix+s+ r'''
return function(json,path,callback){
 if(typeof path!=='string')throw new Error('JSONPath must be a string.');path=path.trim();
 if(!path.startsWith('$')||path.endsWith('.'))throw new Error('A JSONPath must start with $ and end in a selector.');
 let bracket=0,quote='',escaped=false;
 for(const char of path){if(quote){if(escaped)escaped=false;else if(char==='\\')escaped=true;else if(char===quote)quote='';continue;}if(char==="'"||char==='"'){quote=char;continue;}if(char==='['){if(++bracket>32)throw new Error('JSONPath nesting bound reached.');}else if(char===']'){if(--bracket<0)throw new Error('Unbalanced JSONPath brackets.');}else if('?()@^~'.includes(char))throw new Error('JSONPath script/filter expressions and type/parent operators are disabled. Use path selectors and pipeline filters.');}
 if(quote||bracket)throw new Error('Unbalanced JSONPath quotes/brackets.');
 JSONPath.clearCache();return JSONPath({path,json,eval:false,resultType:'all',callback:(value,type,detail)=>callback(detail.value,detail.path),wrap:true});
};}'''

Path('workbench/vendor/jsonpath.js').write_text('/*! JSONPath-Plus 11.3.0, MIT, 576a21df; path-only Nous adapter.\n'+(root/'LICENSE').read_text().strip()+'\n*/\n'+rjsmin.jsmin(s)+'\n')
Path('THIRD_PARTY_NOTICES.txt').write_text('JSONPath-Plus 11.3.0\nhttps://github.com/JSONPath-Plus/JSONPath\nPinned commit: 576a21dfe4785d5177e46ed63fd6bc41a90ac2b4\n\n'+(root/'LICENSE').read_text()+'\nNous modifications: remove all script evaluators and imports; force evaluation off; use Unicode regex syntax compatible with Safari 15.4+; local own-property helper; bounded path-only adapter.\n')
