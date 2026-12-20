import {loadRecipes,planRecipe} from './archive/experiments/recipe-pipeline.mjs'
const ASSETS={props:'../assets/current/props.png',poses:'../assets/current/poses.png'}
const META={props:{"bottle":{"col":0,"bottom":[12,25]},"jigger":{"col":1,"bottom":[12,22]},"shaker":{"col":2,"bottom":[12,26]},"glass":{"col":3,"bottom":[12,25]},"cocktail":{"col":4,"bottom":[12,25]}}}
const $=id=>document.getElementById(id),ctx=$('stage').getContext('2d'),images=Object.fromEntries(Object.keys(ASSETS).map(k=>[k,new Image()]));const gait=new Image();const names={bottle:'술병',jigger:'지거',shaker:'셰이커',glass:'칵테일 잔',cocktail:'완성 잔'};
// ownership is derived from the fixed pose. The only shared held object is the two-handed shaker.
// Fixed v0.20 frames; only data and prop palette differ.
let data=null,stages=[{frame:0,label:'로딩 중',ms:0,mix:'대기',contents:{},jigger:0,glass:0,ingredient:null}],groups=[0];
function mixture(contents,ingredients){
 const rgb=[0,0,0];let weight=0;for(const [id,ml] of Object.entries(contents)){const v=ingredients.find(i=>i.id===+id)?.liquid;if(!v)throw Error('액체 데이터 없음: '+id);const n=parseInt(v.color.slice(1),16),w=ml*v.opacity;[n>>16,(n>>8)&255,n&255].forEach((c,i)=>rgb[i]+=c*w);weight+=w;}
 return weight?'#'+rgb.map(c=>Math.round(c/weight).toString(16).padStart(2,'0')).join(''):'#edf2ed';
}
const WORK_X=175, WORK_SHIFT=100;
const sourceX=i=>22+i*25;
const tableX=i=>21+i*12;
const carryAnchors=[[55,54],[54,55],[55,54],[55,54],[55,54],[55,54],[55,55],[55,54]];
const poseLabels={1:'병·지거 보유',2:'병 기울이기',3:'병 → 지거',4:'병 바로 세우기',5:'병 내려놓기',6:'제조 도구 준비',7:'지거 → 제조 도구',8:'지거 내려놓기',9:'셰이킹',11:'잔 보유',12:'잔에 따르기',13:'서빙',14:'얼음 스쿱 잡기',15:'얼음 추가',16:'스터링'};
const poseKey='afterglow.unfinishedPoses.r10';
let unfinishedPoseFrames=new Set([5,8]);
try{const saved=JSON.parse(localStorage.getItem(poseKey));if(Array.isArray(saved))unfinishedPoseFrames=new Set(saved.filter(n=>Object.hasOwn(poseLabels,n)))}catch{}
const comboKey='afterglow.unfinishedCombos.r10';
let unfinishedCombos=new Set();
try{const a=JSON.parse(localStorage.getItem(comboKey));if(Array.isArray(a))unfinishedCombos=new Set(a.filter(v=>typeof v==='string'))}catch{}
function comboId(st){const p=pose(st,true);return p&&p.some(Boolean)?JSON.stringify([p[0]||null,p[1]||null]):null}
function skipped(st){return unfinishedPoseFrames.has(st.frame)||unfinishedCombos.has(comboId(st))}
function installPoseChecks(rebuild){
 const panel=document.createElement('details');panel.open=true;const summary=document.createElement('summary');panel.append(summary);
 const update=()=>summary.textContent='미완성 자세 체크 ('+unfinishedPoseFrames.size+'개 · 재생 생략)';
 update();
 for(const [id,name] of Object.entries(poseLabels)){
 const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=unfinishedPoseFrames.has(+id);
 input.onchange=()=>{stop();if(input.checked)unfinishedPoseFrames.add(+id);else unfinishedPoseFrames.delete(+id);try{localStorage.setItem(poseKey,JSON.stringify([...unfinishedPoseFrames]))}catch{}update();setupButtons();sync()};
 label.append(input,document.createTextNode(name));panel.append(label);
 }
 const b=document.createElement('button');b.textContent='미완성 자세 JSON 내보내기';b.onclick=()=>{const payload={schemaVersion:2,unfinishedCombinations:[...unfinishedCombos].map(k=>{const [leftArm,rightArm]=JSON.parse(k);return {leftArm,rightArm,status:'unfinished',skipPlayback:true}}),unfinishedPoses:[...unfinishedPoseFrames].sort((a,b)=>a-b).map(frame=>({frame,name:poseLabels[frame],status:'unfinished',skipPlayback:true}))};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='unfinished-poses.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};panel.append(b);$('poseList').replaceChildren(panel);const current=document.createElement('button');current.textContent='현재 자세 미완성 체크 / 해제';current.onclick=()=>{stop();const frame=stages[index].frame;if(!Object.hasOwn(poseLabels,frame))return;const input=panel.querySelectorAll('input')[Object.keys(poseLabels).indexOf(String(frame))];input.checked=!input.checked;input.onchange()};$('status').after(current);
 const combo=document.createElement('button');combo.id='comboCheck';combo.textContent='현재 합성 동작 미완성';combo.onclick=()=>{const k=comboId(stages[index]);if(!k)return;const wasPlaying=playing;if(unfinishedCombos.has(k))unfinishedCombos.delete(k);else unfinishedCombos.add(k);try{localStorage.setItem(comboKey,JSON.stringify([...unfinishedCombos]))}catch{}if(wasPlaying&&skipped(stages[index])){clearTimeout(timer);while(index<stages.length-1&&skipped(stages[index]))index++;setupButtons();sync();schedule(++token)}else{setupButtons();sync()}};$('mix').parentElement.append(combo);combo.style.marginTop='8px';combo.style.width='100%';const save=document.createElement('button');save.textContent='미완성 동작 JSON 저장';save.style.width='100%';save.style.marginTop='6px';save.onclick=b.onclick;combo.after(save);sync();
 const list=document.createElement('div');list.id='comboList';panel.append(list);

}
function createStages(recipe,ingredients){
 const plan=planRecipe(recipe,ingredients);
 const vessel=plan.find(p=>p.action==='ingredient').target
 const tool={mix:'mixing',shaker:'shaker',glass:'glass'}[vessel]

 const items=plan.filter(p=>p.action==='ingredient'),ids=items.map(p=>p.id);
 if(ids.length>3)throw Error('현재 검수용 선반은 3개 병까지 지원합니다.');
 const ss=[],contents={},bottles=Object.fromEntries(ids.map(id=>[id,250])),locations=Object.fromEntries(ids.map(id=>[id,'shelf']));
 let ingredient=null,jigger=0,glass=0,shaker=0,ice=false,stream=null,travel=null,x=WORK_X;
 function push(frame,label,ms,mix,done=false){ss.push({tool,frame,label,ms,mix,done,ingredient,jigger,glass,shaker,ice,stream,bottles:{...bottles},locations:{...locations},ids:[...ids],contents:{...contents},glassColor:recipe.color,travel:travel?{...travel}:null});}
 function walkTo(to,id,label){
   const from=x,dir=to<from?-1:1,dist=Math.abs(to-from),n=Math.ceil(dist/7);
   for(let k=1;k<=n;k++){x=from+dir*Math.min(dist,k*7);travel={x,dir,gaitFrame:(k-1)%8,heldId:id};push(0,label,110,'재료 운반');}
 }
 push(0,'대기',450,'준비');
 for(const [i,p] of items.entries()){
   if(!ingredients.find(it=>it.id===p.id)?.liquid)throw Error('액체 데이터 없음: '+p.name);
   ingredient=p.id;
   walkTo(sourceX(i)+23,null,p.name+' 쪽으로 이동');
   locations[p.id]='hand';travel={x,dir:-1,gaitFrame:0,heldId:p.id,idle:true};
   push(0,p.name+' 집기',350,'재료 운반');
   walkTo(WORK_X,p.id,p.name+' 운반');
   locations[p.id]='table';travel=null;push(0,p.name+' 작업대에 놓기',450,'운반 완료');
 }
 ingredient=null;push(0,'재료 준비 완료',400,'제조 준비');
 for(const p of plan){
  if(p.action==='ingredient'){
   const it=ingredients.find(i=>i.id===p.id);ingredient=p.id;
   for(let rem=p.amount;rem>0;){const ml=Math.min(rem,60);rem-=ml;locations[p.id]='hand';
    push(1,p.name+' · 보유',500,'계량 준비');push(2,'병 기울이기',350,'계량 준비');
    jigger=ml;bottles[p.id]-=ml;stream=it.liquid.color;push(3,p.name+' '+ml+'ml 따르기',Math.round(850*it.liquid.viscosity),'계량');
    stream=null;push(4,'병 바로 세우기',350,'계량 완료');locations[p.id]='table';push(5,'병 내려놓기',350,'지거');

    push(6,names[tool]+' 준비',400,'이동 준비')
    contents[p.id]=(contents[p.id]||0)+ml;shaker+=ml;jigger=0
    if(tool==='glass')glass=shaker
    stream=it.liquid.color;push(7,'지거 → '+names[tool],900,'혼합');stream=null;push(8,'지거 내려놓기',350,'혼합')
   }
  }else if(p.action==='ice'){
    push(14,'얼음 스쿱 잡기',500,'얼음 준비');ice=true;push(15,'얼음 → '+names[tool],850,'얼음 추가')
  }else if(p.action==='stir'){
    for(let i=0;i<32;i++){push(16,'스터링',90,'젓는 중');ss.at(-1).stir=i}
  }  else if(p.action==='shake'){for(let side=0;side<2;side++)for(let repeat=0;repeat<2;repeat++)for(let k=0;k<4;k++){push(9,'셰이킹',90,'혼합 중');ss.at(-1).shakeFrame=side*4+k;}}
  else if(p.action==='strain'){push(11,'잔 보유',550,'따르기 준비');glass=shaker;shaker=0;stream=mixture(contents,ingredients);push(12,'잔에 걸러 따르기',1200,'완성');stream=null;}

  else if(p.action==='serve'){
    push(13,'서빙',1300,'완성')
    for(let i=ids.length-1;i>=0;i--){
      const id=ids[i],name=ingredients.find(it=>it.id===id).name
      ingredient=id;locations[id]='hand';travel={x,dir:-1,gaitFrame:0,heldId:id,idle:true}
      push(0,name+' 작업대에서 집기',350,'정리')
      walkTo(sourceX(i)+23,id,name+' 정리')
      locations[id]='shelf';travel={x,dir:-1,gaitFrame:0,heldId:null,idle:true}
      push(0,name+' 원위치',250,'정리')
      walkTo(WORK_X,null,'작업대 복귀');travel=null
      push(0,'작업대 복귀 완료',250,'정리')
    }
    ingredient=null;push(0,'제조 완료',0,'완성',true)
  }else throw Error('미지원 명령 '+p.action)
 }
 // Unfinished release/placement poses: retain state snapshots, omit visual playback.
 return ss
}
const slots={jigger:{x:59,y:79},shaker:{x:107,y:74},glass:{x:126,y:77}};let index=0,playing=false,ready=false,timer=null,token=0;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}// Palette replacement is limited to explicitly identified prop RGB values, never skin/body.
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
function ingredientFor(id){return data?.ingredients.find(i=>i.id===id);}
function bottleArt(id,x,y){
 const bc=ingredientFor(id)?.liquid?.bottleColor,m=META.props.bottle;
 ctx.drawImage(colored(images.props,0,0,24,30,bc,null,['bottle',id,bc].join('|'),false),Math.round(x-m.bottom[0]),Math.round(y-m.bottom[1]));
}
function drawWalk(t){
 const col=t.gaitFrame,row=t.idle?3:t.heldId===null?1:2,dx=Math.round(t.x)-32,flip=t.dir<0;
 if(t.heldId!==null){const [hx,hy]=t.idle?[55,55]:carryAnchors[col];bottleArt(t.heldId,dx+(flip?63-hx:hx),3+hy+8);}
 ctx.save();if(flip){ctx.translate(dx+64,3);ctx.scale(-1,1);ctx.drawImage(gait,col*64,row*128,64,128,0,0,64,128);}else ctx.drawImage(gait,col*64,row*128,64,128,dx,3,64,128);ctx.restore();
}
const shakeSheets=[new Image(),new Image()];
const shakeReady=Promise.all(shakeSheets.map((im,i)=>new Promise((resolve,reject)=>{im.onload=()=>im.width===384&&im.height===128?resolve():reject(Error('셰이킹 이미지 규격 오류'));im.onerror=()=>reject(Error('셰이킹 이미지 로딩 실패'));im.src='../assets/shared/'+['shake-high-4px.png','shake-left-4px.png'][i];})));
Object.assign(names,{mixing:'믹싱글라스',scoop:'얼음 스쿱'})
const atlas='../assets/shared/arms-r9/',key='afterglow.parts.r10'
let master,parts,preview=null,body=new Image(),sheet=new Image(),motions={}
function pose(st,ignorePreview=false){
 const t=st.tool
 const pairs={1:['bottle_hold','jigger_hold'],2:['bottle_tilt','jigger_receive'],3:['bottle_tilt','jigger_receive'],4:['bottle_hold','jigger_hold'],5:[null,'jigger_hold'],6:[t+'_hold','jigger_hold'],7:[t+'_receive','jigger_tilt'],8:[t+'_hold',null],11:[t+'_hold','glass_hold'],12:[t+'_tilt','glass_receive'],13:[null,'glass_hold'],14:['scoop_hold',t+'_hold'],15:['scoop_tilt',t+'_receive'],16:['mixing_hold',null]}
 if(preview&&!ignorePreview)return preview
 let pair=pairs[st.frame]
 if(st.frame===3)pair=[motions.bottle_to_jigger.leftArm,motions.bottle_to_jigger.rightArm]
 const pour=motions['jigger_to_'+t],ice=motions['scoop_to_'+t],strain=motions[t+'_to_glass']
 if(st.frame===7&&pour)pair=[pour.rightArm,pour.leftArm]
 if(st.frame===15&&ice)pair=[ice.leftArm,ice.rightArm]
 if(st.frame===12&&strain)pair=[strain.leftArm,strain.rightArm]
 return pair
}
function hands(){
 const st=stages[index],p=pose(st)
 if(p)return {left:p[0]?.split('_')[0],right:p[1]?.split('_')[0]}
 const h={left:null,right:null}
 if(st.travel&&st.travel.heldId!=null)h[st.travel.dir<0?'left':'right']='bottle'
 if(st.shakeFrame!=null)h.left=h.right='shaker'
 return h
}
function tableItems(){
 const st=stages[index],held=Object.values(hands())
 const rows=(st.ids||[]).filter(id=>st.locations[id]==='table').map(id=>({kind:'bottle',art:'bottle',id,x:tableX(st.ids.indexOf(id)),y:77}))
 for(let [kind,slot] of Object.entries(slots)){
   if(kind==='shaker'&&st.tool==='glass')continue
   if(kind==='shaker'&&st.tool==='mixing')kind='mixing'
   if(!held.includes(kind))rows.push({kind,art:kind==='glass'&&st.glass?'cocktail':kind,...slot})
 }
 return rows
}
// Tool openings are normalized within the original crop, before flip and rotation.
const tips={bottle_tilt:[.04,.84],jigger_tilt:[.04,.54],scoop_tilt:[.06,.86],mixing_tilt:[.04,.23],shaker_tilt:[.05,.58],jigger_receive:[.84,.53],shaker_receive:[.81,.38],mixing_receive:[.81,.45],glass_receive:[.76,.43],mixing_hold:[.8,.43]}
function actor(st,pair){
 ctx.save();ctx.translate(WORK_X-48,3);ctx.scale(96/444,128/592)
 ctx.drawImage(body,145,0,150,592,145,0,150,592)
 const points=pair.map((id,i)=>{
   if(!id)return
   const p=parts.parts[id],a=p[i?'right':'left'],[x,y,w,h]=p.crop
   const t=a.rotation*Math.PI/180,f=a.flipX?-1:1
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(t);ctx.scale(f,1)
   ctx.drawImage(sheet,x,y,w,h,-w*a.scale/2,-h*a.scale/2,w*a.scale,h*a.scale);ctx.restore()
   if(!tips[id])return
   let [u,v]=tips[id],dx=(u-.5)*w*a.scale*f,dy=(v-.5)*h*a.scale
   return [a.x+dx*Math.cos(t)-dy*Math.sin(t),a.y+dx*Math.sin(t)+dy*Math.cos(t)]
 })
 if(!preview&&(st.stream||st.frame===15)&&points.every(Boolean)){
   let [[x,y],[u,v]]=st.frame===7?points.reverse():points
   if(st.frame===15){for(let k of [.2,.55,.85])rect(x+(u-x)*k-3,y+(v-y)*k-3,7,7,'#c6edff')}
   else{ctx.strokeStyle=st.stream;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 }
 if(!preview&&st.stir!=null){
   const [x,y]=points[0],d=Math.cos(st.stir*Math.PI/4)*8
   ctx.strokeStyle='#d0ced7';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+d,y+10);ctx.lineTo(x+d+17,y-49);ctx.stroke()
 }
 ctx.restore()
}
function draw(){
 if(!ready)return
 const st=stages[index],p=pose(st)
 ctx.setTransform(4,0,0,4,0,0);ctx.imageSmoothingEnabled=false
 rect(0,0,250,132,'#352c3c');rect(0,126,250,6,'#211b28')
 rect(5,35,87,33,'#4c392f');rect(8,38,81,27,'#29232e');rect(5,65,87,4,'#a18063')
 for(const [i,id] of st.ids.entries())if(st.locations[id]==='shelf')bottleArt(id,sourceX(i),65)
 if(p)actor(st,p)
 else if(st.travel)drawWalk(st.travel)
 else if(st.shakeFrame!=null)ctx.drawImage(shakeSheets[st.shakeFrame>>2],(st.shakeFrame%4)*96,0,96,128,127,3,96,128)
 else ctx.drawImage(images.poses,0,0,96,128,127,3,96,128)
 ctx.save();ctx.translate(WORK_SHIFT,0)
 rect(12,67,126,15,'#765849');rect(12,67,126,1,'#b18b6b');rect(12,81,126,3,'#a18063');rect(12,84,126,47,'#4c392f');rect(16,88,118,39,'#594337');rect(16,88,118,1,'#765945')
 for(const a of tableItems().sort((a,b)=>a.y-b.y)){
   rect(a.x-5,a.y,10,1,'#533d32')
   if(a.kind==='bottle'){bottleArt(a.id,a.x,a.y);continue}
   if(a.kind==='mixing'){rect(a.x-5,a.y-14,10,14,'#9dacb9');rect(a.x-4,a.y-13,8,11,'#504357');continue}
   const m=META.props[a.art],lc=a.art==='cocktail'?st.glassColor:null
   ctx.drawImage(colored(images.props,m.col*24,0,24,30,null,lc,['prop',a.art,lc].join('|'),false),a.x-m.bottom[0],a.y-m.bottom[1])
 }
 ctx.restore()
 $('binding').textContent=p?(preview?'검수 미리보기':'r10')+' · '+p.map(k=>parts.parts[k]?.name||'빈손').join('  /  '):st.travel?'운반 · 기존 보행':st.shakeFrame!=null?'셰이킹 · 기존 8프레임':'작업대 · 대기'
}
function sync(){let s=stages[index],h=hands();const cb=$('comboCheck'),cl=$('comboList');if(cb){const k=comboId(s);cb.disabled=!k;cb.textContent=unfinishedCombos.has(k)?'합성 동작 미완성 해제':'현재 합성 동작 미완성';}if(cl){cl.replaceChildren();for(const k of unfinishedCombos){const b=document.createElement('button');b.textContent=JSON.parse(k).map(v=>v||'빈손').join(' / ')+' · 해제';b.onclick=()=>{unfinishedCombos.delete(k);try{localStorage.setItem(comboKey,JSON.stringify([...unfinishedCombos]))}catch{}setupButtons();sync()};cl.append(b)}}$('status').textContent=s.label;$('progress').value=index;$('progress').max=stages.length-1;$('left').textContent=names[h.left]||'빈손';$('right').textContent=names[h.right]||'빈손';$('table').textContent=tableItems().map(i=>i.kind==='bottle'?ingredientFor(i.id)?.name:names[i.art]).join(' · ')||'없음';$('mix').textContent=s.mix;$('liquid').textContent='지거 '+s.jigger+'ml · '+(s.tool==='mixing'?'믹싱글라스':'셰이커')+' '+(s.tool==='glass'?0:s.shaker||0)+'ml · 완성 잔 '+s.glass+'ml'+(s.glass?' · 기존 레시피 색상 '+s.glassColor:'');if(s.stream)$('liquid').textContent+=' · 따르는 액체 '+s.stream;$('liquid').textContent+=' · '+Object.entries(s.bottles||{}).map(([id,ml])=>ingredientFor(+id)?.name+' '+ml+'ml').join(' / ');$('recipe').disabled=!ready||playing;$('play').disabled=!ready||playing;$('pause').disabled=!playing;$('prev').disabled=!ready||playing||index===0;$('next').disabled=!ready||playing||index===stages.length-1;for(const b of $('steps').children){let n=+b.dataset.i;b.disabled=!ready;b.classList.toggle('active',n===groups.filter(g=>g<=index).at(-1));b.classList.toggle('done',n<index);if(b.classList.contains("active")&&playing)$("queue").scrollTop=Math.max(0,b.offsetTop-$("steps").offsetTop-100)}draw()}
function stop(){playing=false;token++;clearTimeout(timer);sync()}function jump(i){preview=null;if(!ready)return;stop();index=Math.max(0,Math.min(stages.length-1,i));sync()}function schedule(t){if(!playing||t!==token)return;if(index===stages.length-1){stop();return}timer=setTimeout(()=>{if(!playing||t!==token)return;do{index++}while(index<stages.length-1&&skipped(stages[index]));sync();schedule(t)},Math.max(20,stages[index].ms/+$('speed').value))}function play(){preview=null;if(!ready||playing)return;if(index===stages.length-1)index=0;while(index<stages.length-1&&skipped(stages[index]))index++;playing=true;sync();schedule(++token)}
function setupButtons(){$('steps').replaceChildren();for(const i of groups){const b=document.createElement('button');b.dataset.i=i;b.textContent=(skipped(stages[i])?'[미완성] ':'')+stages[i].label;b.onclick=()=>jump(i);$('steps').append(b)}}$('play').onclick=play;$('pause').onclick=stop;$('prev').onclick=()=>jump(index-1);$('next').onclick=()=>jump(index+1);$('reset').onclick=()=>jump(0);$('speed').onchange=()=>{if(playing){clearTimeout(timer);schedule(++token)}};
window.mixLab={jump,play,stop,get stages(){return stages},get snapshot(){return {index,frame:stages[index].frame,playing,ready,hands:hands(),table:tableItems(),done:!!stages[index].done,locations:{...stages[index].locations},bottles:{...stages[index].bottles},travel:stages[index].travel,feet:{x:stages[index].travel?.x??WORK_X,y:127}}}};
function valid(d){
 return d?.atlas===master.atlas&&Object.keys(master.parts).every(id=>['left','right'].every(side=>{
  const a=d.parts?.[id]?.[side]
  return a&&[a.x,a.y,a.scale,a.rotation].every(Number.isFinite)&&a.scale>0&&typeof a.flipX==='boolean'&&JSON.stringify(d.parts[id].crop)===JSON.stringify(master.parts[id].crop)
 }))
}
function refresh(d){
 if(ready&&valid(d)){parts=d;sync()}
}
window.addEventListener('storage',e=>{if(e.key===key)refresh(JSON.parse(e.newValue)||master)})
window.addEventListener('message',e=>{
 if(!ready||e.origin!==location.origin||e.source!==$('lab').contentWindow||e.data?.type!=='parts-r10'||!valid(e.data.parts))return
 parts=e.data.parts
 if(!playing&&!$('editor').hidden&&e.data.preview?.some(Boolean)&&e.data.preview.every(k=>!k||Object.hasOwn(parts.parts,k))){const requested=e.data.preview;preview=[...requested]}
 sync()
})
$('toggle').onclick=()=>{
 if(!ready)return
 const opening=$('editor').hidden
 if(opening)stop()
 preview=null;$('editor').hidden=!opening;$('grid').classList.toggle('open',opening)
 $('toggle').textContent=opening?'검수 닫기':'파츠 검수 열기'
 if(opening){
   const pair=pose(stages[index])||['bottle_tilt','jigger_receive']
   if(!$('lab').getAttribute('src'))$('lab').src='parts-r10.html?live=1&pose='+pair.join(',')
   else $('lab').contentWindow.postMessage({type:'follow',pair},location.origin)
 }
 sync()
}
$('focus').onclick=()=>{$('focus').textContent=$('stage').classList.toggle('focus')?'전체 보기':'작업대 확대'}
async function json(path){const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error(path);return r.json()}
async function load(im,path,w,h){im.src=path;await im.decode();if(im.width!==w||im.height!==h)throw Error(path)}
async function boot(){
 const [loaded,base,known]=await Promise.all([loadRecipes(),json('../assets/shared/arms-r10/parts.json'),json(atlas+'motions.json'),shakeReady,load(gait,'../assets/shared/walk-v010.png',512,512),load(images.props,ASSETS.props,120,30),load(images.poses,ASSETS.poses,672,256),load(body,atlas+'body.webp',444,592),load(sheet,atlas+'sheet.webp',1493,640)])
 master=base;parts=base;motions=known;data=loaded
 try{const d=JSON.parse(localStorage.getItem(key));if(valid(d))parts=d}catch{}
 const el=$('recipe');el.replaceChildren()
 for(const r of data.recipes)el.add(new Option(r.name,r.slug))
 function choose(){
  const r=data.recipes.find(r=>r.slug===el.value)
  stages=createStages(r,data.ingredients);groups=stages.map((_,i)=>i).filter(i=>i===0||stages[i].label!==stages[i-1].label)
  index=0;preview=null;$('guide').textContent=r.guide.join(' / ');setupButtons();sync()
 }
 el.onchange=choose;ready=true;choose();installPoseChecks(choose)
}
sync()
boot().catch(e=>{$('status').textContent='로딩 실패 · '+e.message})
