function nousTapGeometry(){
  function box(r){const left=Number(r.left),top=Number(r.top),right=Number(r.right??left+r.width),bottom=Number(r.bottom??top+r.height);return {left,top,right,bottom,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};}
  function clip(a,b){return box({left:Math.max(a.left,b.left),top:Math.max(a.top,b.top),right:Math.max(Math.max(a.left,b.left),Math.min(a.right,b.right)),bottom:Math.max(Math.max(a.top,b.top),Math.min(a.bottom,b.bottom))});}
  function edge(a,b){
    const axis=(lowA,highA,lowB,highB)=>highA<lowB?[highA,lowB]:highB<lowA?[lowA,highB]:[(Math.max(lowA,lowB)+Math.min(highA,highB))/2,(Math.max(lowA,lowB)+Math.min(highA,highB))/2];
    const x=axis(a.left,a.right,b.left,b.right),y=axis(a.top,a.bottom,b.top,b.bottom);return {distance:Math.hypot(x[1]-x[0],y[1]-y[0]),from:{x:x[0],y:y[0]},to:{x:x[1],y:y[1]}};
  }
  function nearby(items,{gap=8,pairs=256,comparisons=20000,related=()=>false}={}){
    const ordered=items.slice().sort((a,b)=>a.rect.left-b.rect.left),found=new Map();let checks=0,limited=false;
    outer:for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
      const a=ordered[i],b=ordered[j];if(b.rect.left-a.rect.right>=gap)break;if(++checks>comparisons){limited=true;break outer;}
      if(a.key===b.key||b.rect.top-a.rect.bottom>=gap||a.rect.top-b.rect.bottom>=gap||related(a,b))continue;
      const distance=edge(a.rect,b.rect);if(distance.distance<gap){const pairKey=a.key<b.key?a.key+'|'+b.key:b.key+'|'+a.key,old=found.get(pairKey);if(!old||distance.distance<old.distance)found.set(pairKey,{a,b,...distance});if(found.size>=pairs){limited=true;break outer;}}
    }
    return {pairs:[...found.values()],comparisons:checks,limited};
  }
  const transparent=color=>!color||color==='transparent'||/^(?:rgba|hsla)\([^)]*(?:,|\/)\s*0(?:\.0*)?\s*\)$/i.test(color)||/\/\s*0(?:\.0*)?\s*\)$/.test(color);
  const size=r=>String(r.width)+'×'+String(r.height);
  return {box,clip,edge,nearby,transparent,size,passes:r=>r.width>=48&&r.height>=48};
}
