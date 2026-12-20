// Coordinates are screen-side, centered on each cropped sprite, in body pixels.
window.ArmRig=async function(root,pack){
 const get=async key=>{if(pack)return pack[key];const r=await fetch(root+key+'.json');if(!r.ok)throw Error(key);return r.json()}
 const [defaults,motions]=await Promise.all(['parts','motions'].map(get))
 const load=async key=>{let img=new Image();img.src=pack?pack[key]:root+defaults[key];await img.decode();return img}
 const [body,sheet]=await Promise.all(['body','sheet'].map(load))
 if(body.width!==444||body.height!==592||sheet.width!==1493||sheet.height!==640)throw Error('이미지 규격')
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const base=canvas(444,592),arms={}
 base.getContext('2d').drawImage(body,145,0,150,592,145,0,150,592)
 for(const [id,{crop:[x,y,w,h]}] of Object.entries(defaults.parts)){
   const c=arms[id]=canvas(w,h),q=c.getContext('2d')
   q.drawImage(sheet,x,y,w,h,0,0,w,h)
   let img=q.getImageData(0,0,w,h)
   for(let i=3;i<img.data.length;i+=4)img.data[i]=img.data[i]<128?0:255
   q.putImageData(img,0,0)
 }
 function draw(c,data,pose,solo){
   if(typeof pose==='string')pose=motions[pose]
   if(!pose)throw Error('동작 ID')
   c.width=444;c.height=592
   let q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(base,0,0)
   for(let side of ['left','right']){
     const id=pose[side+'Arm'];if(!id||solo&&side!==solo)continue
     const a=data.parts[id][side],p=arms[id],w=Math.round(p.width*a.scale),h=Math.round(p.height*a.scale)
     q.save();q.translate(a.x,a.y);q.rotate(a.rotation*Math.PI/180);q.scale(a.flipX?-1:1,1)
     q.drawImage(p,-Math.floor(w/2),-Math.floor(h/2),w,h);q.restore()
   }
   return c
 }
 return {defaults,motions,draw,arms,base}
}
