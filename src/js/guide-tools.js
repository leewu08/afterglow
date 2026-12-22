// Independent, unmodified tool crops supplied by the user. Guide only.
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
  const pourProgress=t=>clamp((t-.20)/.58);
  function stream(c,from,to,color,flow,t){
    if(flow<=0||to.y<=from.y)return;
    const midY=from.y+(to.y-from.y)*.52;
    const sway=Math.sin(t*16)*.35,midX=from.x+(to.x-from.x)*.22+sway;
    const width=.45+.35*flow;
    c.save();c.globalAlpha=.64*flow;
    const gradient=c.createLinearGradient(from.x,from.y,to.x,to.y);
    gradient.addColorStop(0,color);gradient.addColorStop(.7,color);gradient.addColorStop(1,"#e9d0ba");
    c.fillStyle=gradient;c.beginPath();
    c.moveTo(from.x-width,from.y);
    c.quadraticCurveTo(midX-width*.45,midY,to.x-width*.72,to.y);
    c.lineTo(to.x+width*.72,to.y);
    c.quadraticCurveTo(midX+width*.45,midY,from.x+width,from.y);
    c.closePath();c.fill();
    c.globalAlpha=.25*flow;c.strokeStyle="#fff1db";c.lineWidth=.45;
    c.beginPath();c.moveTo(from.x-width*.35,from.y);c.quadraticCurveTo(midX,midY,to.x,to.y);c.stroke();
    c.restore();
  }
  function geometry(rim,height=60,options={}){
    return {x:options.x??110,rim,surface:options.surface??rim+Math.min(18,height*.3),
      halfWidth:options.halfWidth??Math.min(20,height*.25),height,ice:!!options.ice};
  }
  function pourPose(a,t,g){
    const p=presence(t),flow=clamp((t-.20)/.09)*clamp((.80-t)/.10);
    const x=g.x+(g.ice&&a!=="strain"?g.halfWidth*.42:-Math.min(3,g.halfWidth*.12)),y=Math.max(5,g.rim-18);
    if(a==="strain"){
      return {id:"strainer",x,y:Math.max(4,g.rim-4)-(1-p)*16,h:42,angle:-1.12,
        pivot:[.5,.29],p,flow,from:{x,y:Math.max(2,y-12)},to:{x:x+1,y:g.surface}};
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
    if(phase!=="tool")stream(c,q.from,q.to,color,q.flow,t);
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
  function scene(c,a,t,color){
    if(!loaded)return false;
    if(a==="shake"||a==="dry"){
      const p=presence(t),wave=Math.sin(t*35)*p;
      draw(c,"shaker",110+12*wave,70+5*wave,78,.24*p+.28*wave,[.5,.5]);
      return true;
    }
    if(["mix","stir","ginger","spoon"].includes(a)){
      const rim=39,h=72,w=h*images["mixing-glass"].width/images["mixing-glass"].height;
      draw(c,"mixing-glass",110,111,h);
      // A translucent liquid layer within the actual mixing-glass walls.
      // This is explanatory fill, not a physical measurement.
      const fill=a==="mix"?.62*pourProgress(t):a==="stir"?.62:.17;
      const bottom=103,top=bottom-55*fill;
      c.save();c.beginPath();c.moveTo(110-w*.38,top);c.lineTo(110+w*.36,top);
      c.lineTo(110+w*.31,bottom);c.lineTo(110-w*.31,bottom);c.closePath();c.clip();
      c.globalAlpha=.52;c.fillStyle=color;c.fillRect(110-w/2,top,w,bottom-top);c.restore();
      overlay(c,a,t,rim,h,color,{surface:top,halfWidth:w*.38});return true;
    }
    return false;
  }
  return {ready,draw,pour,overlay,scene,pourProgress,pourPose};
})();
