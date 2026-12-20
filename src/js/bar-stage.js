let classicBar = false;
function openSimulator() {
  const modal = stockDialog("시뮬레이터",
    '<button class="stageLink">가구 배치 · 바텐더 제조</button>' +
    '<a class="stageLink" target="_blank" rel="noopener" href="labs/simulator.html">시뮬레이터 전체 보기 ↗</a>');
  if (location.protocol === "file:") modal.querySelector("a").href = "https://leewu08.github.io/afterglow/labs/simulator.html";
  modal.querySelector(".stageLink").onclick = () => {
    modal.close();
    if (classicBar) { classicBar = false; render(); }
    $("#stageRecipe").focus();
  };
}

function mountBarStage(host) {
  if (host.querySelector("#barStage")) return;
  host.innerHTML = view("views/bar-stage");
  const root = $("#barStage"), canvas = root.querySelector("canvas"), ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const status = $("#stageStatus"), play = $("#stagePlay"), recipe = $("#stageRecipe");
  const edit = $("#stageEdit"), settings = $("#stageSettings"), part = $("#stagePart");
  const face = $("#stageFace"), size = $("#stageSize"), layer = $("#stageLayer");
  const bar = activeBar();
  const loadImage = src => Object.assign(new Image(), {src});
  const [gait, idle, props, high, low] = stageSprites.map(loadImage);
  // Furniture Lab v0.16 projection and layer geometry.
const FURNITURE_DEFS={rack:{label:'진열장',asset:'src/assets/cabinets/liquor-cabinet.svg',sw:360,sh:430,h:145,slots:[124,215,306]},fridge:{label:'냉장고',asset:'src/assets/fridges/fridge-base.svg',sw:240,sh:430,h:142,slots:[113,195,277,359]},cabinet:{label:'수납장',asset:'src/assets/cabinets/low.svg',sw:360,sh:230,h:88,slots:[64,112,160]},counter:{label:'작업대',asset:'src/assets/counters/bar-counter.svg',sw:600,sh:230,h:76,slots:[]}};
const FURNITURE_DEFAULTS={rack:{x:45,size:100,dy:0,access:'front_access'},fridge:{x:235,size:100,dy:0,access:'front_access'},cabinet:{x:425,size:100,dy:0,access:'side_access_left'},counter:{x:650,size:100,dy:0,access:'foreground_access'}};
for(const f of Object.values(FURNITURE_DEFAULTS))f.z=f.access==='foreground_access'?1:-1;
  const furniture = structuredClone(FURNITURE_DEFAULTS), ids = Object.keys(furniture);
  const furnitureImages = {};
  for (const id of ids) {
    const svg = studioData.images[FURNITURE_DEFS[id].asset.slice(11)];
    furnitureImages[id] = loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    const f = bar.stageLayout?.[id];
    if (f && [f.x,f.size,f.dy].every(Number.isFinite) && f.size>=70 && f.size<=125 &&
        [-1,1].includes(f.z) && ["foreground_access", ...Array.from(face.options,o=>o.value)].includes(f.access))
      furniture[id] = {...f};
  }
function geometry(id,f=furniture[id]){const d=FURNITURE_DEFS[id],h=d.h*f.size/100,w=h*d.sw/d.sh,side=f.access==='side_access_left'||f.access==='side_access_right',sign=f.access==='side_access_right'?-1:1,fw=side?w*.54:w,depth=side?Math.min(16,w*.16):0,top=218+f.dy-h-(side?depth:0)+(f.z===1?16:0);return{x:f.x,y:top,z:f.z,h,w:fw,depth,sign,side,extent:fw+(side&&sign===1?12:0),left:f.x-(side&&sign===-1?12:0)}}
function project(id,u,v){const d=FURNITURE_DEFS[id],g=geometry(id);let t=u/d.sw;return{x:g.x+g.w*t,y:g.y+g.h*v/d.sh+(g.side?(g.sign===1?t:1-t)*g.depth:0)}}
function drawFurniture(id){const g=geometry(id),im=furnitureImages[id];ctx.save();if(g.side){ctx.fillStyle='#30252b';let edge=g.sign===1?g.x+g.w:g.x;let edgeY=g.y+g.depth;ctx.beginPath();ctx.moveTo(edge,edgeY);ctx.lineTo(edge+g.sign*12,edgeY-7);ctx.lineTo(edge+g.sign*12,edgeY+g.h-7);ctx.lineTo(edge,edgeY+g.h);ctx.closePath();ctx.fill();ctx.transform(1,g.sign*g.depth/g.w,0,1,g.x,g.y+(g.sign===-1?g.depth:0));ctx.drawImage(im,0,0,g.w,g.h)}else ctx.drawImage(im,g.x,g.y,g.w,g.h);ctx.restore();ctx.fillStyle='#d8c5bd';ctx.font='10px sans-serif';ctx.fillText(FURNITURE_DEFS[id].label,g.x,g.y-5)}
const carryAnchors=[[55,54],[54,55],[55,54],[55,54],[55,54],[55,54],[55,55],[55,54]];
const cellCache=new Map();
const bottlePalette=new Map([['84,123,88',1],['69,102,77',.83],['145,168,121',1.25]]);
const liquidPalette=new Map([['214,174,120',1],['184,139,87',.85],['205,131,108',1],['229,162,139',1.15]]);
function rgb(c){let n=parseInt(c.slice(1),16);return [n>>16,(n>>8)&255,n&255]}
function colored(im,sx,sy,w,h,bottleColor,liquidColor,key,body=true){
 if(cellCache.has(key))return cellCache.get(key);
 const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(im,sx,sy,w,h,0,0,w,h);const img=q.getImageData(0,0,w,h),d=img.data;
 for(let y=body?35:0;y<(body?76:h);y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!d[i+3])continue;const k=[d[i],d[i+1],d[i+2]].join(',');const v=bottleColor&&bottlePalette.has(k)?[bottleColor,bottlePalette.get(k)]:liquidColor&&liquidPalette.has(k)?[liquidColor,liquidPalette.get(k)]:null;if(v)rgb(v[0]).forEach((p,j)=>d[i+j]=Math.min(255,Math.round(p*v[1])));}
 q.putImageData(img,0,0);cellCache.set(key,c);return c;
}
function drawWalk(t){
 const col=t.gaitFrame,row=t.idle?3:t.heldId===null?1:2,dx=Math.round(t.x)-32,flip=t.dir<0;
 if(t.heldId!==null){const [hx,hy]=t.idle?[55,55]:carryAnchors[col];bottleArt(t.heldId,dx+(flip?63-hx:hx),100+hy+8);}
 ctx.save();if(flip){ctx.translate(dx+64,100);ctx.scale(-1,1);ctx.drawImage(gait,col*64,row*128,64,128,0,0,64,128);}else ctx.drawImage(gait,col*64,row*128,64,128,dx,100,64,128);ctx.restore();
}
  function bottleArt(k,x,y) {
    ctx.drawImage(colored(props,0,0,24,30,mixColor(k),null,k,false),Math.round(x)-12,Math.round(y)-25);
  }
  let ready=false, drag=null, frame=0, current, batch;
  const recipes = D.filter(d=>d?.k.length && !d.deleted);
  for (const d of recipes) {
    const preview = d.k.some(k=>!has(d,k));
    recipe.add(new Option(d.n + (preview?" · 미리보기":""),d.i));
  }
  function prepare() {
    current = recipes[recipe.selectedIndex];
    const counts = {};
    batch = current.k.map(k=>{
      const item = options(current,k).find(x=>S.bag.includes(x)) ?? k;
      const id = {shelf:"rack",fridge:"fridge",pantry:"cabinet"}[storeOf(item)];
      const slot = counts[id] || 0;
      counts[id] = slot+1;
      return {item,id,slot};
    });
    paint();
  }
  function source({id,slot}) {
    const {sw,slots} = FURNITURE_DEFS[id];
    return project(id,sw*(.2+.2*Math.floor(slot/slots.length)),slots[slot%slots.length]);
  }
  function target(i) {
    return project("counter",600*(.09+.57*i/Math.max(1,batch.length-1)),24);
  }
  function workX(){return Math.round(project("counter",300,24).x)}
  function paint(state={}) {
    if (!ready) return;
    const {count=0,walk,shake,done,label} = state;
    ctx.clearRect(0,0,900,270);
    const drawLevel = z=>{
      for(const id of ids) {
        if(furniture[id].z!==z) continue;
        drawFurniture(id);
        if(!settings.hidden && id===part.value) {
          const g=geometry(id);
          ctx.strokeStyle="#edbc90";
          ctx.strokeRect(g.left,g.y,g.extent,g.h+g.depth);
        }
        batch.forEach((b,i)=>{
          if(b.id===id && i>=count && !(i===count && walk?.heldId!=null)){
            const p=source(b);
            bottleArt(b.item,p.x,p.y);
          }
        });
      }
    };
    drawLevel(-1);
    if(walk) drawWalk(walk);
    else {
      const sheet=shake==null?idle:shake<8?high:low;
      ctx.drawImage(sheet,((shake||0)%4)*96,0,96,128,workX()-48,100,96,128);
    }
    drawLevel(1);
    batch.slice(0,count).forEach((b,i)=>{
      const p=target(i);
      bottleArt(b.item,p.x,p.y);
    });
    if(done) {
      const p=project("counter",500,24);
      ctx.drawImage(colored(props,96,0,24,30,null,current.c,"glass"+current.c,false),Math.round(p.x)-12,Math.round(p.y)-25);
    }
    status.textContent=label || (settings.hidden?"재료 "+batch.length+"종 · 운반 → 셰이킹 → 완성":"가구를 끌어 옮기면 자동으로 저장돼요.");
  }
  function controls(running) {
    recipe.disabled=edit.disabled=running;
    play.textContent=running?"중지":"제조 시작";
  }
  function run() {
    if(frame) {
      cancelAnimationFrame(frame);
      frame=0;
      controls(false);
      return paint();
    }
    settings.hidden=true;
    sync();
    controls(true);
    const steps=[];
    let x=workX();
    function trip(to,heldId,count,label) {
      const from=x, dir=to<from?-1:1;
      const ms=Math.max(250,Math.abs(to-from)*2.5);
      steps.push({ms,at:t=>({count,label,walk:{heldId,dir,x:from+(to-from)*t/ms,gaitFrame:Math.floor(t/85)%8}})});
      x=to;
    }
    batch.forEach((b,i)=>{
      const p=source(b), q=target(i), sign=q.x<p.x?-1:1;
      const name=displayItem(b.item);
      trip(p.x-23*sign,null,i,FURNITURE_DEFS[b.id].label+" · "+name);
      trip(q.x-23*sign,b.item,i,name+" 운반 중");
      steps.push({ms:250,at:()=>({count:i+1,label:name+" 배치",walk:{x:q.x-23*sign,dir:sign,heldId:null,gaitFrame:0}})});
    });
    const count=batch.length;
    trip(workX(),null,count,"작업대");
    steps.push({ms:16*90,at:t=>({count,shake:Math.floor(t/90),label:"셰이킹"})});
    let start=performance.now();
    function tick(now) {
      if(!root.isConnected) return;
      while(steps.length && now-start>=steps[0].ms) start+=steps.shift().ms;
      if(!steps.length) {
        frame=0;
        controls(false);
        return paint({count,done:true,label:current.n+" 완성"});
      }
      paint(steps[0].at(Math.max(0,now-start)));
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    const f=furniture[part.value];
    root.classList.toggle("editing",!settings.hidden);
    edit.setAttribute("aria-expanded",String(!settings.hidden));
    face.value=f.access==="foreground_access"?"front_access":f.access;
    size.value=f.size;
    layer.textContent=f.z===1?"뒤로 보내기":"앞으로 가져오기";
    paint();
  }
  function change(patch,commit=true) {
    const f=Object.assign(furniture[part.value],patch), g=geometry(part.value);
    f.x=Math.round(Math.max(10+f.x-g.left,Math.min(f.x,890-g.extent)));
    f.dy=Math.round(Math.max(f.dy+20-g.y,Math.min(f.dy,254-218-(f.z===1?16:0))));
    sync();
    if(commit) {
      bar.stageLayout=structuredClone(furniture);
      if(!save()) status.textContent="저장 실패 · 현재 화면에만 적용됐어요.";
    }
  }
  edit.onclick=()=>{settings.hidden=!settings.hidden;sync()};
  part.onchange=sync;
  face.onchange=()=>change({access:face.value});
  size.oninput=()=>change({size:+size.value});
  layer.onclick=()=>change({z:-furniture[part.value].z});
  $("#stageReset").onclick=()=>{
    Object.assign(furniture,structuredClone(FURNITURE_DEFAULTS));
    change({});
  };
  function pointer(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*270/r.height};
  }
  canvas.onpointerdown=e=>{
    if(settings.hidden || drag) return;
    const {x,y}=pointer(e);
    const id=ids.slice().reverse().sort((a,b)=>furniture[b].z-furniture[a].z).find(k=>{
      const g=geometry(k);
      return x>=g.left && x<=g.x+g.extent && y>=g.y && y<=g.y+g.h+g.depth;
    });
    if(!id)return;
    part.value=id;
    drag={x:x-furniture[id].x,y:y-furniture[id].dy,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
    sync();
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const p=pointer(e);
    change({x:p.x-drag.x,dy:p.y-drag.y},false);
  };
  canvas.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=null;change({})}
  };
  recipe.onchange=prepare;
  play.onclick=run;
  Promise.all([gait,idle,props,high,low,...Object.values(furnitureImages)].map(im=>im.decode()))
    .then(()=>{ready=true;prepare();play.disabled=false})
    .catch(err=>{status.textContent="바 로딩 실패 · 기존 홈바를 이용해 주세요.";console.error(err)});
}
