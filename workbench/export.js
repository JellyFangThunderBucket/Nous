function createNousWorkbenchInterchange(options){
  const core=()=>options.core();
  const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const cell=value=>{let text=String(value??'');if(/^\s*[=+\-@]|^[\t\r]/.test(text))text="'"+text;return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
  function records(rows){
    return rows.map(row=>core().sanitize({...row,kind:'extraction',parentId:'',category:core().categories.includes(row.category)?row.category:'Unknown or unattributed resources',sourcePageUrl:core().redactURL(row.sourcePageUrl||options.getContext().url),sourceDocumentUrl:core().redactURL(row.sourceDocumentUrl||''),canonicalUrl:'',permalink:'',availability:'recorded',extractionMethod:row.rule?.method||'user rule',...(row.valueType==='object'||row.valueType==='array')&&!row.valueTruncated?{structured:JSON.parse(row.value)}:{}}));
  }
  async function save(rows,result){
    if(!rows.length)throw Error('Select at least one result.');
    const entries=records(rows),url=entries[0].sourcePageUrl;if(!/^https?:\/\//i.test(url))throw Error('Native collections need an HTTP(S) inspector origin. Export these results instead.');
    const capturedAt=new Date().toISOString(),capture={id:'workbench-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),sourcePageUrl:url,canonicalUrl:'',capturedAt,records:entries,stats:{diagnostics:{state:'saved-extraction',method:'Extraction Workbench',source:result.source,matchingRule:result.rule,results:entries.length,message:'Saved user-defined extraction results; inspect each result for original source and rule provenance.'},scope:'extraction-workbench',complete:!result.partial,status:result.partial?'partial':'complete',reasons:result.warnings||[],source:result.source,rule:result.rule,stages:result.stages.map(({rows,...stage})=>stage)}};
    await core().importCollection(JSON.stringify({version:2,captures:[capture]}));return {id:capture.id,count:entries.length,error:core().history().error};
  }
  function exportResults(rows,format='json',includeAttribution=true,result={}){
    const clean=records(rows),stats={complete:!result.partial,pending:false,reasons:result.warnings||[],scope:'extraction-workbench'};
    if(includeAttribution&&['text','markdown','csv','tsv'].includes(format))return core().exportData(clean,format,{includeTechnical:true,stats});
    if(format==='json')return JSON.stringify(core().sanitize({schema:'nous-extraction-results',version:1,attributionIncluded:includeAttribution,capturedAt:new Date().toISOString(),stats,...(includeAttribution?{source:result.source,rule:result.rule,stages:result.stages?.map(({rows,...stage})=>stage),entries:JSON.parse(core().exportData(clean,'json',{includeTechnical:true,stats})).entries}:{values:clean.map(row=>({value:row.value,type:row.valueType,duplicate:row.duplicate,truncated:row.valueTruncated,error:row.error}))})}),null,2);
    if(format==='html'){
      const title='Nous extraction results',body=clean.map(row=>'<tr><td><pre>'+escape(row.value)+'</pre></td>'+(includeAttribution?'<td>'+escape(row.sourceType)+'<br>'+escape(row.sourceDocumentUrl||row.sourcePageUrl)+'<br>'+escape(row.sourceElement||row.jsonPath||'')+'</td>':'')+'</tr>').join('');
      return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+title+'</title><style>body{font:14px system-ui;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd6d0;padding:6px;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}</style><h1>'+title+'</h1><p>'+clean.length+' results; '+(stats.complete?'captured scope complete':'partial/unverified scope')+'</p><table><thead><tr><th>Value</th>'+(includeAttribution?'<th>Provenance</th>':'')+'</tr></thead><tbody>'+body+'</tbody></table>';
    }
    if(format==='csv'||format==='tsv'){const separator=format==='csv'?',':'\t',quote=value=>format==='csv'?cell(value):cell(value).includes('\t')&&!cell(value).startsWith('"')?'"'+cell(value)+'"':cell(value);return [['value','type'],...clean.map(row=>[row.value,row.valueType])].map(row=>row.map(quote).join(separator)).join('\r\n');}
    if(format==='markdown')return clean.map(row=>'- '+row.value.replace(/[\\\x60*_[\]<>]/g,'\\$&')).join('\n');
    if(format==='text')return clean.map(row=>row.value).join('\n');
    throw Error('Unsupported extraction export format.');
  }
  return {records,save,exportResults};
}
