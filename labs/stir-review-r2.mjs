// Source-pixel composition; never modify the supplied artwork.
export const W=96,H=128,GLASS={x:226,y:77};
export const names=['칵테일 잔','하이볼 잔','올드 패션드 잔','와인 잔','플루트 잔','길고 얇은 텀블러','마티니 잔','록스 잔','줄렙 컵','뮬 컵','대형 칵테일 잔','대형 고블릿 잔','더블 올드 패션드 잔','고블릿 잔','티키 잔','내열 잔','쿠페 잔','허리케인 잔','콜린스 잔'];
export const bowls=[
[50,18,51,36,29,21,12,3],[49,18,86,40,40,39],[50,21,81,41,41,39],
[50,18,55,35,39,40,36,29,12],[50,16,56,33,36,37,35,29,16],
[49,16,87,39,39,38],[50,18,50,37,28,19,10,3],[50,22,81,41,40,38],
[50,17,80,39,34,29,25],[38,20,85,26,29,30,29,23],
[50,17,51,38,30,20,11,3],[50,18,65,35,40,43,41,37,29,12],
[50,20,84,41,41,40],[50,19,65,34,39,41,39,36,27,12],
[50,17,85,38,37,38],[39,18,65,30,27,25,21,16],
[50,20,45,41,40,36,27,8],[50,16,73,33,27,30,37,39,34,22,6],
[49,16,87,39,39,38]];
export function boxFor(v,images){
  if(v==='lab')return {w:24,h:30,top:52,cx:226,innerTop:56,innerBottom:73,r:[5,5]};
  const im=images[v], k=Math.min(15/im.width,22/im.height),w=im.width*k,h=im.height*k,top=GLASS.y-h;
  const [cx,lip,end,...r]=bowls[Number(v.slice(1))-1];
  return {w,h,top,cx:GLASS.x+w*(cx/100-.5),innerTop:top+h*lip/100,innerBottom:top+h*end/100,r:r.map(n=>n*w/100)};
}
export function radiusAt(b,y){const p=Math.max(0,Math.min(1,(y-b.innerTop)/(b.innerBottom-b.innerTop)))*(b.r.length-1),i=Math.min(b.r.length-2,Math.floor(p));return b.r[i]+(b.r[i+1]-b.r[i])*(p-i)}
export function inside(b,t){return t.y>=b.innerTop&&t.y<=b.innerBottom&&Math.abs(t.x-b.cx)<=radiusAt(b,t.y)}
export function grip(b,hx=0,hy=0){const y=b.innerTop+(b.innerBottom-b.innerTop)*.42;return {x:b.cx+radiusAt(b,y)*.76+hx,y:y+hy}}
const elbow={x:59,y:54}, palm={x:50.5,y:65.5};
const poly=[[55,54],[62,54],[62,58],[60,61],[58,63],[56,66],[55,69],[47,69],[47,65],[50,63],[53,61],[54,58]];
function masked(x,y){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[c,d]=poly[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
export function splitFrames(source,make){
  const original=[],body=[],hand=make(W,H);
  for(let n=0;n<4;n++){
    const c=make(W,H),q=c.getContext('2d');q.imageSmoothingEnabled=false;const cell=source.width/4;
    q.drawImage(source,n*cell+cell*.3125,0,cell*.375,source.height,24,0,48,128);original.push(c);
    const b=make(W,H),z=b.getContext('2d');z.drawImage(c,0,0);const d=z.getImageData(0,0,W,H),a=d.data;
    const hd=hand.getContext('2d').createImageData(W,H);
    for(let y=54;y<69;y++)for(let x=47;x<63;x++)if(masked(x+.5,y+.5)){
      const i=(y*W+x)*4;if(n===0)hd.data.set(a.subarray(i,i+4),i);
      // Reconstruct only the occluded dark vest, from an unchanged area of this frame.
      if(x<=57&&a[i+3]){const s=(y*W+Math.max(40,Math.min(43,96-x)))*4;a.set(a.slice(s,s+4),i)}
      else a.fill(0,i,i+4);
    }
    z.putImageData(d,0,0);body.push(b);if(n===0)hand.getContext('2d').putImageData(hd,0,0);
  }
  return {original,body,hand};
}
export function drawHand(q,hand,x,y,b,hx=0,hy=0){
  const target=grip(b,hx,hy),ex=x+elbow.x,ey=y+elbow.y,dx=target.x-ex,dy=target.y-ey;
  const ax=palm.x-elbow.x,ay=palm.y-elbow.y;
  const angle=Math.atan2(dy,dx)-Math.atan2(ay,ax),s=Math.hypot(dx,dy)/Math.hypot(ax,ay);
  q.save();q.imageSmoothingEnabled=false;q.translate(ex,ey);q.rotate(angle);q.scale(s,s);q.translate(-elbow.x,-elbow.y);q.drawImage(hand,0,0);q.restore();return target;
}
