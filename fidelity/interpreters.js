function nousFidelityInterpreters(){
  const version='1.0.0';
  const module=(id,run)=>({id,version,run});
  return [
    module('article',async ctx=>{for(const row of ctx.original)if(row.kind!=='resource'&&row.kind!=='link'&&row.kind!=='json-ld'&&!ctx.thread(row)){ctx.put(row,'article','Saved rendered/declared observation');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.kind==='text'&&node.visible&&!ctx.covered(doc,node)){const value=node.value.trim();if(value)ctx.put(ctx.record(doc,node,'rendered-text',value,'Primary page content'),'article','Preserved rendered text node; semantics unverified');await ctx.cooperate();}
    }),
    module('conversations',async ctx=>{for(const row of ctx.original)if(ctx.thread(row)){ctx.put(row,'conversations','Saved semantic container/field and parent relationship; public availability unverified');await ctx.cooperate();}}),
    module('links',async ctx=>{
      for(const row of ctx.original)if(row.kind==='link'){const origin=ctx.sourceNode(row);ctx.put({...row,...(origin?{surroundingContext:ctx.context(origin.doc,origin.node)}:{}),linkScope:ctx.scope(row.href||row.permalink,row.sourceDocumentUrl)},'links','Saved hyperlink and rendered text');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.tag==='a'&&node.attributes.href&&!ctx.hasReference(node.attributes.href,node.sourceElement)){ctx.put({...ctx.record(doc,node,'link',ctx.text(doc,node)||node.attributes.href,'External references'),href:node.attributes.href,linkScope:ctx.scope(node.attributes.href,doc.url),surroundingContext:ctx.context(doc,node)},'links','Preserved anchor, text and surrounding node context');await ctx.cooperate();}
      await ctx.resources(['Links'],'links');
    }),
    module('images',ctx=>ctx.resources(['Images'],'images')),
    module('media',async ctx=>{
      await ctx.resources(['Video','Audio'],'media');
      for(const doc of ctx.raw.documents||[])for(const node of doc.nodes)if(node.tag==='video'||node.tag==='audio'){
        const refs=ctx.descendants(doc,node).filter(n=>n.tag==='source').map(n=>n.attributes.src||n.attributes['data-src']).concat([node.attributes.src,node.attributes['data-src']]).filter(Boolean);
        if(!refs.length)ctx.unavailable({type:node.tag==='video'?'Video':'Audio',sourceElement:node.sourceElement,sourceDocumentUrl:doc.url,state:'playback-may-be-required',reason:'No media URL exposed in this captured element. Playback might expose one later; this is not established and replay cannot obtain it.'});
      }
    }),
    module('fonts',ctx=>ctx.resources(['Styles'],'fonts',r=>r.font)),
    module('structured-metadata',async ctx=>{
      for(const row of ctx.original)if(row.kind==='json-ld'){ctx.put(row,'structured-metadata','Saved JSON-LD declaration');await ctx.cooperate();}
      for(const doc of ctx.raw.documents||[])for(const item of doc.structured||[]){const node=doc.nodes.find(n=>n.id===item.nodeId);if(item.status!=='parsed'){ctx.unsupported({documentId:doc.id,nodeId:item.nodeId,reason:item.error||item.message||item.status});continue;}
        const types=Array.isArray(item.data)?item.data.map(v=>v?.['@type']):[item.data?.['@type']],known=types.some(t=>/Article|NewsArticle|BlogPosting|VideoObject|ImageObject|AudioObject|DiscussionForumPosting|Comment|WebPage|Organization|Person|BreadcrumbList/i.test(String(t)));
        if(!known)ctx.unsupported({documentId:doc.id,nodeId:item.nodeId,reason:'Unfamiliar JSON-LD type retained in original snapshot for future interpretation'});
        if(!ctx.hasStructured(doc,node))ctx.put({...ctx.record(doc,node||{id:item.nodeId},'json-ld','Preserved page-declared structured metadata','Metadata'),structured:item.data,availability:'declared'},'structured-metadata','Preserved parsed JSON-LD; declarations are not verified facts');
      }
    }),
    module('embedded-resources',async ctx=>{await ctx.resources(['Frames','Scripts','Styles','Network','Metadata'],'embedded-resources',r=>!r.font);
      for(const item of ctx.raw.diagnostics?.unavailable||[])ctx.unavailable({...item,state:'inaccessible'});
    }),
    module('attribution',async ctx=>{
      for(const row of ctx.rows){await ctx.cooperate();row.attribution=row.attribution||{classification:'Unknown ownership',confidence:'low',explanation:'Preserved evidence does not establish ownership or relevance to the page subject.',evidence:[],subject:null};row.attribution.subject=null;
        if(row.kind==='resource')row.originRelation=ctx.scope(row.value,row.sourcePageUrl);
      }
    })
  ];
}
