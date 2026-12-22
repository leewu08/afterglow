import {W,H,grip} from './stir-review-r2.mjs';
const elbow={x:59,y:54}, palm={x:48.5,y:65};
const poly=[[55,54],[62,54],[62,58],[60,61],[57,64],[54,67],[46,68],[46,64],[49,62.8],[52,61],[54,58]];
function masked(x,y){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[c,d]=poly[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
export function splitNewFrames(source,make){
  const original=[],body=[],hand=make(W,H);
  for(let n=0;n<4;n++){
    const c=make(W,H),q=c.getContext('2d');q.imageSmoothingEnabled=false;const cell=source.width/4;
    q.drawImage(source,n*cell+cell*.3125,0,cell*.375,source.height,24,0,48,128);original.push(c);
    const b=make(W,H),z=b.getContext('2d');z.drawImage(c,0,0);const d=z.getImageData(0,0,W,H),a=d.data;
    const hd=hand.getContext('2d').createImageData(W,H);
    for(let y=54;y<69;y++)for(let x=46;x<63;x++)if(masked(x+.5,y+.5)){
      const i=(y*W+x)*4;if(n===0)hd.data.set(a.subarray(i,i+4),i);
      // Reconstruct only the occluded dark vest, from an unchanged area of this frame.
      if(x<=57&&a[i+3]){const s=(y*W+Math.max(39,Math.min(41,96-x)))*4;a.set(a.slice(s,s+4),i)}
      else a.fill(0,i,i+4);
    }
    z.putImageData(d,0,0);body.push(b);if(n===0)hand.getContext('2d').putImageData(hd,0,0);
  }
  return {original,body,hand};
}
export function drawNewHand(q,hand,x,y,b,hx=0,hy=0){
  const target=grip(b,hx,hy),ex=x+elbow.x,ey=y+elbow.y,dx=target.x-ex,dy=target.y-ey;
  const ax=palm.x-elbow.x,ay=palm.y-elbow.y;
  const angle=Math.atan2(dy,dx)-Math.atan2(ay,ax),s=Math.hypot(dx,dy)/Math.hypot(ax,ay);
  q.save();q.imageSmoothingEnabled=false;q.translate(ex,ey);q.rotate(angle);q.scale(s,s);q.translate(-elbow.x,-elbow.y);q.drawImage(hand,0,0);q.restore();return target;
}
