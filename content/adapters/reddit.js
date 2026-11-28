function nousRedditAdapter(){
  return {
    name:'Reddit',
    matches:doc=>{try{return /(^|\.)reddit\.com$/i.test(new URL(doc.URL||doc.baseURI).hostname);}catch{return false;}},
    restrictedDocument:doc=>/^\/(?:user|u)\/[^/]+\/(?:saved|hidden|upvoted|downvoted|history|settings)(?:\/|$)/i.test(new URL(doc.URL).pathname)||!!doc.querySelector('[data-community-type="private"],shreddit-subreddit-header[subreddit-type="private"]'),
    identify(el){
      if(el.matches('shreddit-comment,.thing.comment,[data-testid="comment"]'))return {kind:'comment',category:'User-generated content'};
      if(el.matches('shreddit-post,.thing.link,[data-testid="post-container"]'))return {kind:'post',category:'User-generated content'};
      return null;
    },
    field(el){
      if(el.matches('a.author,a[slot="authorName"],a[slot="commentAuthorLink"],a[href*="/user/"],a[href*="/u/"]'))return 'author';
      if(el.matches('a[href*="/r/"]')&&!/\/comments\//.test(el.getAttribute('href')||''))return 'community';
      if(el.matches('.score,[slot="score"],[data-testid="score"],faceplate-number,[aria-label*="upvote" i]'))return 'score';
      if(el.matches('[slot="title"],.title,[data-testid="post-title"]'))return 'post-title';
      if(el.matches('[slot="comment"],[slot="text-body"],.usertext-body,[data-testid="comment-body"],[data-testid="post-content"]'))return 'body';
      if(el.matches('[data-testid="profile-description"],[slot="profile-description"]'))return 'profile-description';
      return null;
    }
  };
}
