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
  function stream(c,x,y,bottom,color,alpha){
    if(alpha<=0||bottom<=y)return;
    c.save();c.globalAlpha=alpha;c.fillStyle=color;
    c.fillRect(x-1,y,3,bottom-y);c.fillStyle="#fff8";c.fillRect(x-1,y,1,bottom-y);c.restore();
  }
  function pour(c,a,t,rim,color){
    if(!loaded)return false;
    const p=presence(t),mouthY=Math.max(5,rim-19),angle=-1.12*p;
    // Straining is conveyed by the strainer and a stream from above it.
    // No false pouring animation from the sealed shaker.
    if(a==="strain"){
      stream(c,110,Math.max(2,mouthY-12),rim+5,color,p);
      draw(c,"strainer",110,Math.max(4,rim-4)-(1-p)*16,42,-1.12,[.5,.29],p);
    }else{
      stream(c,110,mouthY,rim+5,color,p);
      draw(c,"jigger",110,mouthY-(1-p)*16,35,angle,[.5,.065],p);
    }
    return true;
  }
  function overlay(c,a,t,rim,height,color){
    if(!loaded)return false;
    if(["add","fill","top","strain","serve","steam","soda","float","layer","cream","load","mix"].includes(a))
      return pour(c,a,t,rim,color);
    const p=presence(t),tip=rim+height*.65-(1-p)*height;
    if(["soft","stir","spoon"].includes(a)){
      draw(c,"barspoon",110+Math.sin(t*20)*4*p,tip,Math.min(84,height+27),-.1*Math.sin(t*20),[.5,.95],p);
      return true;
    }
    if(["muddle","crush","ginger"].includes(a)){
      draw(c,"muddler",110,tip-6*Math.abs(Math.sin(t*18))*p,Math.min(75,height+20),.03,[.5,.96],p);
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
      const fill=a==="mix"?.62*(1-(1-t)**3):a==="stir"?.62:.17;
      const bottom=103,top=bottom-55*fill;
      c.save();c.beginPath();c.moveTo(110-w*.38,top);c.lineTo(110+w*.36,top);
      c.lineTo(110+w*.31,bottom);c.lineTo(110-w*.31,bottom);c.closePath();c.clip();
      c.globalAlpha=.52;c.fillStyle=color;c.fillRect(110-w/2,top,w,bottom-top);c.restore();
      overlay(c,a,t,rim,h,color);return true;
    }
    return false;
  }
  return {ready,draw,pour,overlay,scene};
})();
