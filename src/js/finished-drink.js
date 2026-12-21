// Glass Asset Lab coordinates are in a 512-square frame. Keep a single
// renderer for menu cards, recipe details and the transparent bar sprite.
const finishedDrink = (() => {
  const {assets,pairs,sheets,globalOpacity} = reviewedDrinkArt;
  const glasses = new Map(assets.slice(0,19).map(a=>[a.name,a]));
  const byId = new Map(assets.map(a=>[a.id,a]));
  const images = sheets.map(src=>{const im=new Image();im.src=src;return im});
  let loaded=false;
  const ready=Promise.all(images.map(im=>im.decode())).then(()=>{
    loaded=true;
    document.querySelectorAll('canvas[data-art]').forEach(el=>paintRecipeCard(el));
  }).catch(err=>console.warn("잔 이미지 로딩 실패",err));

  // Interior widths measured at successive heights, in % of each crop.
  // Stem, handle, foot and the thick bottom remain outside the liquid.
  const bowls=[
    [50,18,51,36,29,21,12,3],[49,18,86,40,40,39],[50,21,81,41,41,39],
    [50,18,55,35,39,40,36,29,12],[50,16,56,33,36,37,35,29,16],
    [49,16,87,39,39,38],[50,18,50,37,28,19,10,3],[50,22,81,41,40,38],
    [50,17,80,39,34,29,25],[38,20,85,26,29,30,29,23],
    [50,17,51,38,30,20,11,3],[50,18,65,35,40,43,41,37,29,12],
    [50,20,84,41,41,40],[50,19,65,34,39,41,39,36,27,12],
    [50,17,85,38,37,38],[39,18,65,30,27,25,21,16],
    [50,20,45,41,40,36,27,8],[50,16,73,33,27,30,37,39,34,22,6],
    [49,16,87,39,39,38]
  ];
  const ids={mint:26,lime:1,half:11,orange:10,zest:8,peel:13,lemon:5,
    olive:32,cherry:16,bean1:35,straw:36,pine:19,leaf:25,celery:28,
    berry:23,passion:22,green:4,ginger:30,black:24,chili:29,trio:17,grape:18};
  const specific={0:[1],1:[26,3],8:[3],10:[7],20:[9],31:[3],37:[12],
    53:[14],59:[3],66:[10,21],77:[14,16],95:[20,17]};
  function decorations(d){
    const i=d.source??d.i;
    return specific[i]??(garnishes[i]||[]).map(t=>ids[t]).filter(Boolean);
  }
  function paint(ctx,d){
    const g=glasses.get(d.g[0]);
    if(!loaded||!g)return false;
    const list=decorations(d).map(n=>pairs[g.id+':a'+n])
      .filter(r=>r?.status==='approved').map(r=>r.composite);
    const glass=list[0]?.glass??{x:256,y:290,scale:100};
    const [,,cw,ch]=g.crop,z=Math.min(280/cw,300/ch)*glass.scale/100;
    const w=cw*z,h=ch*z;
    ctx.save();
    ctx.translate(55,81);ctx.scale(.217,.217);ctx.translate(-256,-440);
    ctx.imageSmoothingEnabled=true;
    function sprite(a,x,y,f,p={}){
      const [,,u,v]=a.crop;
      ctx.save();ctx.translate(x,y);ctx.rotate((p.rotation||0)*Math.PI/180);
      ctx.scale(p.flipX?-1:1,p.flipY?-1:1);
      ctx.globalAlpha=(p.opacity??100)/100;
      ctx.drawImage(images[a.sheet],...a.crop,-u*f/2,-v*f/2,u*f,v*f);ctx.restore();
    }
    const parts=list.flatMap(b=>b.garnishes);
    function layer(depth){
      for(const p of parts.filter(p=>p.depth===depth)){
        const a=byId.get(p.id),inner=depth==='bottom'||depth==='inside';
        sprite(a,glass.x+(inner?0:w*.36)+p.x,
          glass.y+h*(depth==='bottom'?.15:depth==='inside'?-.10:-.43)+p.y,
          p.scale/Math.max(a.crop[2],a.crop[3]),{...p,opacity:globalOpacity});
      }
    }
    layer('behind');
    const [cx,top,end,...r]=bowls[Number(g.id.slice(1))-1];
    ctx.save();ctx.translate(glass.x-w/2,glass.y-h/2);ctx.scale(w/100,h/100);
    ctx.beginPath();
    const y=j=>top+(end-top)*j/(r.length-1);
    r.forEach((v,j)=>ctx.lineTo(cx-v,y(j)));
    for(let j=r.length-1;j>=0;j--)ctx.lineTo(cx+r[j],y(j));
    ctx.closePath();ctx.fillStyle=d.c;ctx.fill();ctx.clip();
    const shade=ctx.createLinearGradient(0,top,0,end);
    shade.addColorStop(0,'#ffffff18');shade.addColorStop(1,'#1a0f3955');
    ctx.fillStyle=shade;ctx.fillRect(0,0,100,100);ctx.restore();
    ctx.save();ctx.translate(glass.x-w/2,glass.y-h/2);ctx.scale(w/100,h/100);
    ctx.beginPath();ctx.ellipse(cx,top,r[0],3,0,0,Math.PI*2);
    ctx.fillStyle=d.c;ctx.fill();ctx.fillStyle='#ffffff55';ctx.fill();ctx.restore();
    layer('bottom');layer('inside');sprite(g,glass.x,glass.y,z);
    if((d.source??d.i)===0){
      ctx.fillStyle='#fff';
      for(let j=0;j<23;j++)ctx.fillRect(glass.x-w*.42+j*w*.018,glass.y-h*.39+j%3*2,4,5);
    }
    layer('front');ctx.restore();return true;
  }
  return {ready,paint,decorations};
})();
