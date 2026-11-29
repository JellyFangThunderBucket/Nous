function nousRedditAdapter(){
  const parent=el=>el.parentElement||el.getRootNode?.().host;
  const container=el=>{for(let node=parent(el);node;node=parent(node))if(node.matches?.('shreddit-post,shreddit-comment,.thing.link,.thing.comment,[data-testid="post-container"],[data-testid="comment"]'))return node;return null;};
  function address(value,doc){try{const url=new URL(value,doc.baseURI);return /(^|\.)reddit\.com$/i.test(url.hostname)&&/^\/(?:r\/[^/]+\/)?comments\/[a-z0-9]+(?:\/|$)/i.test(url.pathname)?url.href:'';}catch{return '';}}
  const postId=value=>{try{return new URL(value).pathname.match(/\/comments\/([a-z0-9]+)/i)?.[1]||'';}catch{return '';}};
  return {
    name:'Reddit',
    matches:doc=>{try{return /(^|\.)reddit\.com$/i.test(new URL(doc.URL||doc.baseURI).hostname);}catch{return false;}},
    firstParty:host=>/(^|\.)(?:reddit\.com|redd\.it|redditstatic\.com|redditmedia\.com)$/i.test(host),
    restrictedDocument:doc=>/^\/(?:user|u)\/[^/]+\/(?:saved|hidden|upvoted|downvoted|history|settings)(?:\/|$)/i.test(new URL(doc.URL).pathname)||!!doc.querySelector('[data-community-type="private"],shreddit-subreddit-header[subreddit-type="private"]'),
    canonical(doc,declared){
      const current=address(doc.URL,doc);if(!current)return null;
      const valid=address(declared,doc);if(valid&&postId(valid)===postId(current))return {url:valid,declared,postIdentity:postId(current),confidence:'medium',explanation:'Declared Reddit canonical matches this rendered post; ownership and public availability are unverified.'};
      const og=address(doc.querySelector('meta[property="og:url"]')?.getAttribute('content'),doc);
      return {url:og&&postId(og)===postId(current)?og:current,declared,postIdentity:postId(current),confidence:og?'medium':'low',explanation:'Rejected an absent, homepage or different-post canonical. Used matching Open Graph/current document evidence without a request.'};
    },
    identity:el=>el.getAttribute('thingid')||el.getAttribute('data-fullname')||(/^t[13]_[\w]+$/.test(el.id)?el.id:''),
    parentIdentity:el=>el.getAttribute('parentid')||el.getAttribute('data-parent-id')||'',
    permalink(el,kind){
      if(!['post','comment'].includes(kind))return '';
      const doc=el.ownerDocument;
      for(const name of ['permalink','data-permalink','data-url']){const value=el.getAttribute(name);if(value){const url=address(value,doc);if(url)return url;}}
      for(const link of el.querySelectorAll('a[slot="created-timestamp"],a[slot="permalink"],a.bylink,a[data-testid="comment_timestamp"],a[rel~="bookmark"]')){
        if(container(link)!==el)continue;const url=address(link.getAttribute('href'),doc);if(url)return url;
      }
      const identity=this.identity(el),current=address(doc.URL,doc);
      if(kind==='comment'&&/^t1_[a-z0-9]+$/i.test(identity)&&current){
        const url=new URL(current),match=url.pathname.match(/^(.*\/comments\/[a-z0-9]+\/[^/]*\/)/i);
        if(match){url.pathname=match[1]+identity.slice(3)+'/';url.search='';url.hash='';return url.href;}
      }
      return '';
    },
    identify(el){
      if(el.matches('shreddit-comment,.thing.comment,[data-testid="comment"]'))return {kind:'comment',category:'User-generated content'};
      if(el.matches('shreddit-post,.thing.link,[data-testid="post-container"]'))return {kind:'post',category:'User-generated content'};
      return null;
    },
    field(el){
      if(el.closest('nav,[role="navigation"],button,[role="button"],.avatar,.profile-avatar,[slot*="avatar"]'))return null;
      const owner=container(el);
      if(owner&&el.matches('a.author,a[slot="authorName"],a[slot="commentAuthorLink"],a[data-testid="comment_author_link"],.tagline a[href*="/user/"]'))return 'author';
      if(owner&&el.matches('a[href*="/r/"]')&&!/\/comments\//.test(el.getAttribute('href')||''))return 'community';
      if(owner&&el.matches('.score,[slot="score"],[data-testid="score"],faceplate-number'))return 'score';
      if(owner&&el.matches('[slot="title"],.title,[data-testid="post-title"]'))return 'post-title';
      if(owner&&el.matches('[slot="comment"],[slot="text-body"],.usertext-body,[data-testid="comment-body"],[data-testid="post-content"]'))return 'body';
      if(el.matches('[data-testid="profile-description"],[slot="profile-description"]'))return 'profile-description';
      return null;
    }
  };
}
