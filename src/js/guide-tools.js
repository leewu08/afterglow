// Independent, unmodified tool crops supplied by the user. Guide only.
// Shared visual-flow and liquid-rise window. Straining has a distinct
// seated hold before pouring and a second hold before tool removal.
const guidePourWindow=a=>a==="strain"?[.35,.78]:[.20,.78];
const guidePourProgress=(t,a)=>{
  const [start,end]=guidePourWindow(a);
  return Math.max(0,Math.min(1,(t-start)/(end-start)));
};
const guideTools=(()=>{
  const images=Object.fromEntries(Object.entries(__GUIDE_TOOL_PNGS__).map(([id,src])=>{
    const im=new Image();im.src=src;return [id,im];
  }));
  let loaded=false;
  const ready=Promise.all(Object.values(images).map(im=>im.decode())).then(()=>{loaded=true})
    .catch(err=>console.warn("제조 도구 아트 로딩 실패",err));
  const presence=t=>Math.max(0,Math.min(1,t/.18,(1-t)/.2));
  // A pose's x/y is the world position of its normalized pivot, not the
  // top-left of the source image, so mouth/tip contacts survive rotation.
  function draw(c,id,x,y,h,angle=0,pivot=[.5,1],alpha=1){
    if(!loaded||alpha<=0)return false;
    const im=images[id],w=h*im.width/im.height;
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;
    c.imageSmoothingEnabled=false;
    c.drawImage(im,-w*pivot[0],-h*pivot[1],w,h);c.restore();return true;
  }
  const clamp=t=>Math.max(0,Math.min(1,t));
  // Show tool placement first, then flow; stop the stream before retracting.
  const pourProgress=guidePourProgress;
  function stream(c,from,to,color,flow,t,soda=false,strain=false){
    if(flow<=0||to.y<=from.y)return;
    const midY=from.y+(to.y-from.y)*.52;
    const sway=Math.sin(t*16)*.35,midX=from.x+(to.x-from.x)*.22+sway;
    const width=soda?1.15+.5*flow:strain?.8+.4*flow:.45+.35*flow;
    c.save();c.globalAlpha=(soda?.86:.64)*flow;
    const gradient=c.createLinearGradient(from.x,from.y,to.x,to.y);
    gradient.addColorStop(0,soda?"#e9fcff":color);
    gradient.addColorStop(.7,soda?"#a1e3f6":color);
    gradient.addColorStop(1,soda?"#effdff":"#e9d0ba");
    c.fillStyle=gradient;c.beginPath();
    c.moveTo(from.x-width,from.y);
    c.quadraticCurveTo(midX-width*.45,midY,to.x-width*.72,to.y);
    c.lineTo(to.x+width*.72,to.y);
    c.quadraticCurveTo(midX+width*.45,midY,from.x+width,from.y);
    c.closePath();c.fill();
    c.globalAlpha=(soda?.8:.25)*flow;c.strokeStyle=soda?"#ffffff":"#fff1db";c.lineWidth=soda?.8:.45;
    c.beginPath();c.moveTo(from.x-width*.35,from.y);c.quadraticCurveTo(midX,midY,to.x,to.y);c.stroke();
    if(soda){
      // Small bright impact ripples and moving carbonation glints.
      c.globalAlpha=.68*flow;c.strokeStyle="#e7fcff";c.lineWidth=.6;
      c.beginPath();c.ellipse(to.x,to.y,2.1+1.3*Math.sin(t*36)**2,.8,0,0,Math.PI*2);c.stroke();
      c.fillStyle="#f3ffff";
      for(let i=0;i<3;i++){const u=(t*9+i/3)%1;
        c.beginPath();c.arc(to.x+(i-1)*(1+u*2),to.y-1.5-u*3,.45,0,Math.PI*2);c.fill();}
    }
    c.restore();
  }
  function geometry(rim,height=60,options={}){
    return {x:options.x??110,rim,glassTop:options.glassTop??rim,surface:options.surface??rim+Math.min(18,height*.3),
      halfWidth:options.halfWidth??Math.min(20,height*.25),rimHalfWidth:options.rimHalfWidth??options.halfWidth??Math.min(20,height*.25),height,ice:!!options.ice};
  }
  function pourPose(a,t,g){
    const p=presence(t),flow=clamp((t-.20)/.09)*clamp((.80-t)/.10);
    const x=g.x+(g.ice&&a!=="strain"?g.halfWidth*.42:-Math.min(3,g.halfWidth*.12)),y=a==="soda"?Math.max(5,(g.glassTop??g.rim)-13):Math.max(5,g.rim-18);
    if(a==="strain"){
      // The supplied side-view mesh spans source x=27..168; its
      // centre is x=97. Anchor the entire spring underside above the
      // outer glass silhouette, not the lower internal liquid rim.
      const scale=.72*Math.min((g.rimHalfWidth??g.halfWidth)*2.14/141,(218-g.x)/261,g.x/97);
      const seated=clamp(Math.min(t/.24,(1-t)/.16));
      const [start,end]=guidePourWindow(a);
      const strainFlow=clamp((t-start)/.055)*clamp((end-t)/.06);
      const seat=(g.glassTop??g.rim)-2-(1-seated)*12;
      return {id:"strainer-horizontal",x:g.x,y:seat,h:51*scale,angle:0,
        pivot:[97/358,1],p:seated,flow:strainFlow,from:{x:g.x,y:Math.max(2,seat-51*scale-9)},
        to:{x:g.x,y:g.surface}};
    }
    const h=35,w=h*images.jigger.width/images.jigger.height,angle=-1.12*p;
    // The low lip edge of the tilted jigger is the stream origin.
    const edgeX=-w*.43,edgeY=-h*.018;
    const dx=edgeX*Math.cos(angle)-edgeY*Math.sin(angle),dy=edgeX*Math.sin(angle)+edgeY*Math.cos(angle);
    return {id:"jigger",x:x-dx,y:y-dy-(1-p)*16,h,angle,pivot:[.5,.065],p,flow,
      from:{x,y:y-(1-p)*16},to:{x:x+2,y:g.surface}};
  }
  function pour(c,a,t,rim,color,options={},phase="both"){
    if(!loaded)return false;
    const g=geometry(rim,options.height??60,options),q=pourPose(a,t,g);
    // Soda needs to be visible above the glass artwork, including the
    // ice and opaque liquid. Paint it once in the front/tool pass.
    const soda=a==="soda",strain=a==="strain";
    // Strained liquid must also remain visible on the glass foreground;
    // the strainer is painted over the stream to preserve its silhouette.
    if(soda||strain?phase!=="stream":phase!=="tool")stream(c,q.from,q.to,color,q.flow,t,soda,strain);
    if(phase!=="stream")draw(c,q.id,q.x,q.y,q.h,q.angle,q.pivot,q.p);
    return true;
  }
  function overlay(c,a,t,rim,height,color,options={},phase="both"){
    if(!loaded)return false;
    if(["add","fill","top","strain","serve","steam","soda","float","layer","cream","load","mix"].includes(a))
      return pour(c,a,t,rim,color,{...options,height},phase);
    if(phase==="tool")return false;
    const p=presence(t),g=geometry(rim,height,options),wave=Math.sin(t*20)*p;
    const tip=g.ice?Math.max(rim+3,g.surface+3)-(1-p)*height:
      rim+height*.65-(1-p)*height;
    if(["soft","stir","spoon"].includes(a)){
      // Keep a shallow spoon near the wall when a large ice cube occupies
      // the centre. The glass/ice is painted in front of the submerged tip.
      const x=g.x-(g.ice?g.halfWidth*.67:0)+wave*(g.ice?1.5:4);
      draw(c,"barspoon",x,tip,Math.min(84,height+27),-(g.ice?.045:.10)*wave,[.5,.95],p);
      return true;
    }
    if(["muddle","crush","ginger"].includes(a)){
      draw(c,"muddler",g.x,tip-6*Math.abs(Math.sin(t*18))*p,Math.min(75,height+20),.03,[.5,.96],p);
      return true;
    }
    return false;
  }
  // The original 100×147 crop includes a spout on its left side. Its
  // actual bowl is centred at source x=56, not the PNG centre x=50.
  // Outline points are measured just inside the transparent wall and foot.
  const mixingBowl={cx:56,lip:23,bottom:128,wall:[
    [20,23],[91,23],[91,108],[90,115],[87,121],[80,125],
    [70,128],[42,128],[31,125],[24,121],[21,115],[20,108]
  ]};
  function mixingLayout(fill){
    const h=72,w=h*images["mixing-glass"].width/images["mixing-glass"].height;
    const left=110-w/2,top=111-h,s=h/147;
    const {cx,lip,bottom}=mixingBowl;
    const level=bottom-(bottom-lip)*clamp(fill);
    return {left,top,s,level,x:left+cx*s,rim:top+lip*s,surface:top+level*s,
      halfWidth:35*s,height:(bottom-lip)*s,ice:false};
  }
  function mixingLiquid(c,g,color,fill){
    if(fill<=0)return;
    c.save();c.translate(g.left,g.top);c.scale(g.s,g.s);
    const {cx,bottom,wall}=mixingBowl;
    const radius=Math.min(35,Math.max(9,35-(g.level-112)*1.2));
    c.beginPath();wall.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
    // Elliptical meniscus matches the glass's cylindrical perspective;
    // don't tint the spout, outer highlights or thick foot.
    c.globalAlpha=.48;c.fillStyle=color;
    c.beginPath();c.moveTo(cx-radius,g.level);
    c.ellipse(cx,g.level,radius,5,0,Math.PI,0);
    c.lineTo(91,bottom);c.lineTo(20,bottom);c.closePath();c.fill();
    c.globalAlpha=.24;c.fillStyle=color;
    c.beginPath();c.ellipse(cx,g.level,radius,5,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.30;c.strokeStyle="#fff4";c.lineWidth=1;
    c.beginPath();c.ellipse(cx,g.level,radius,5,0,0,Math.PI);c.stroke();c.restore();
  }
  function scene(c,a,t,color){
    if(!loaded)return false;
    if(a==="shake"||a==="dry"){
      const p=presence(t),wave=Math.sin(t*35)*p;
      draw(c,"shaker",110+12*wave,70+5*wave,78,.24*p+.28*wave,[.5,.5]);
      return true;
    }
    if(["mix","stir","ginger","spoon"].includes(a)){
      const fill=a==="mix"?.62*pourProgress(t):a==="stir"?.62:.17;
      const g=mixingLayout(fill);
      draw(c,"mixing-glass",110,111,72);
      overlay(c,a,t,g.rim,g.height,color,g,"stream");
      mixingLiquid(c,g,color,fill);
      overlay(c,a,t,g.rim,g.height,color,g,"tool");return true;
    }
    return false;
  }
  return {ready,draw,pour,overlay,scene,pourProgress,pourPose,mixingLayout};
})();
