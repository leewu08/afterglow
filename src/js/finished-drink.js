// Glass Asset Lab coordinates are in a 512-square frame. Keep a single
// renderer for menu cards, recipe details and the transparent bar sprite.
const finishedDrink = (() => {
  const {assets,pairs,sheets,globalOpacity} = reviewedDrinkArt;
  const glasses = new Map(assets.slice(0,19).map(a=>[a.name,a]));
  const byId = new Map(assets.map(a=>[a.id,a]));
  const iceRecords = __ICE_RECORDS__;
  const iceChoices = {
  "모히토": [
    "g2:i1",
    "g2:i4"
  ],
  "쿠바 리브레": [
    "g2:i1",
    "g2:i4"
  ],
  "존 콜린스": [
    "g2:i1",
    "g2:i4"
  ],
  "홀스 넥": [
    "g2:i1",
    "g2:i4"
  ],
  "팔로마": [
    "g2:i1",
    "g2:i4"
  ],
  "데킬라 선라이즈": [
    "g2:i1",
    "g2:i4"
  ],
  "시 브리즈": [
    "g2:i1",
    "g2:i4"
  ],
  "가리발디": [
    "g2:i1",
    "g2:i4"
  ],
  "다크 앤 스토미": [
    "g2:i1",
    "g2:i4"
  ],
  "롱 아일랜드 아이스티": [
    "g2:i1",
    "g2:i4"
  ],
  "러시안 스프링 펀치": [
    "g2:i1",
    "g2:i4"
  ],
  "섹스 온 더 비치": [
    "g2:i1",
    "g2:i4"
  ],
  "샤르트뢰즈 스위즐": [
    "g2:i6"
  ],
  "좀비": [
    "g2:i6"
  ],
  "네그로니": [
    "g3:i2",
    "g3:i3",
    "g3:i4",
    "g3:i5"
  ],
  "아메리카노": [
    "g3:i2",
    "g3:i3",
    "g3:i4",
    "g3:i5"
  ],
  "올드 패션드": [
    "g3:i2",
    "g3:i3",
    "g3:i4",
    "g3:i5"
  ],
  "블랙 러시안": [
    "g3:i2",
    "g3:i3",
    "g3:i4",
    "g3:i5"
  ],
  "러스티 네일": [
    "g3:i2",
    "g3:i3",
    "g3:i4",
    "g3:i5"
  ],
  "스프리츠": [
    "g4:i4",
    "g4:i5"
  ],
  "위스키 사워": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "토미스 마가리타": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "카지노": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "페르난디토": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "프렌치 커넥션": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "그랜드 마가리타": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "정글 버드": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "마이 타이": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "뉴욕 사워": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "페니실린": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "라부 지 갈루": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "베엔토": [
    "g8:i2",
    "g8:i3",
    "g8:i4",
    "g8:i5"
  ],
  "브램블": [
    "g8:i6"
  ],
  "칸찬차라": [
    "g8:i6"
  ],
  "민트 줄렙": [
    "g9:i6"
  ],
  "셰리 코블러": [
    "g9:i6"
  ],
  "모스코 뮬": [
    "g10:i4",
    "g10:i5"
  ],
  "카이피리냐": [
    "g13:i6"
  ],
  "돈스 스페셜 다이키리": [
    "g14:i6"
  ],
  "미셔너리스 다운폴": [
    "g14:i6"
  ],
  "쓰리 도츠 앤 어 대시": [
    "g14:i6"
  ],
  "IBA 티키": [
    "g15:i6"
  ],
  "서퍼링 배스터드": [
    "g19:i1"
  ]
};
  function servingIce(d,g){
    const name=D[d.source??d.i]?.n??d.n;
    const choices=iceChoices[name]?.filter(k=>k.startsWith(g.id+':'));
    if(!choices?.length)return null;
    const preferred=/올드 패션드|러스티 네일|프렌치 커넥션|페니실린/.test(name)?3:
      /스프리츠|모스코 뮬|마이 타이|페르난디토/.test(name)?5:
      /모히토|아메리카노|정글 버드|시 브리즈/.test(name)?4:0;
    const key=choices.find(k=>k.endsWith(':i'+preferred))??choices[0];
    return {record:iceRecords[key],index:Number(key.split(':i')[1])-1};
  }
  function drawIce(ctx,ice,cw,ch,progress=1,agitation=0){
    const im=images[sheets.length+ice.index],p=ice.record;
    const z=Math.min(155/cw,180/ch),scale=p.scale/Math.max(im.width,im.height);
    ctx.save();
    // Map the lab's bottom-centred glass to the normalized bowl.
    ctx.scale(100/(cw*z),100/(ch*z));
    ctx.translate(cw*z/2-128+p.x+agitation*1.5,ch*z-218+p.y-(1-progress)*ch*z);
    ctx.rotate((p.rotation+agitation*2)*Math.PI/180);
    ctx.scale(p.flip?-scale:scale,scale);
    ctx.globalAlpha=p.opacity/100*progress;
    ctx.drawImage(im,-im.width/2,-im.height/2);
    ctx.restore();
  }
  const images = sheets.concat(__ICE_PNGS__).map(src=>{const im=new Image();im.src=src;return im});
  let loaded=false;
  const ready=Promise.all(images.map(im=>im.decode())).then(()=>{
    loaded=true;
    draw();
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
  const rimProfiles=[[34, 12, 30, 8], [25, 10, 21, 6], [31, 11, 27, 7], [26, 9, 15, 5], [19, 7, 12, 4], [21, 9, 18, 5], [39, 12, 35, 8], [31, 12, 27, 7], [33, 12, 29, 8], [34, 11, 25, 7], [44, 12, 39, 8], [38, 10, 24, 6], [35, 12, 31, 8], [31, 10, 21, 6], [29, 10, 24, 6], [29, 11, 25, 7], [35, 12, 31, 8], [25, 9, 20, 5], [22, 9, 18, 5]];
  const ids={mint:26,lime:1,half:11,orange:10,zest:8,peel:13,lemon:5,
    olive:32,cherry:16,bean1:35,straw:36,pine:19,leaf:25,celery:28,
    berry:23,passion:22,green:4,ginger:30,black:24,chili:29,trio:17,grape:18};
  const specific={0:[1],1:[26,3],8:[3],10:[7],20:[9],31:[3],37:[12],
    53:[14],59:[3],66:[10,21],77:[14,16],95:[20,17]};
  function decorations(d){
    const i=d.source??d.i;
    return specific[i]??(garnishes[i]||[]).map(t=>ids[t]).filter(Boolean);
  }
  function effects(d){
    const i=d.source??d.i, guide=d.g||[], ice=guide[1]||'', text=guide.slice(2).join(' ');
    const types=garnishes[i]||[];
    return {i, rim:i===0?'halfSalt':i===64?'seaSalt':i===53?'sugar':null,
      ice: /서빙.*(?:없이|없음)|얼음 없이|얼음 없음|셰이커용|믹싱 글라스용|혼합용|블렌더용|얼음 선택/.test(ice)?null:/깬|부순|알얼음/.test(ice)?'crushed':/얼음/.test(ice)?'cube':null,
      bubbles: /탄산수|탄산이|콜라|진저에일|진저 비어|자몽 소다|프로세코|샴페인|스파클링 와인/.test(text)&&i!==83,
      foam:[30,57,81,86].includes(i), cream:i===68, spice:types.includes('spice'),oil:types.includes('oil'),drops:types.includes('drops'),
      coating:i===54?'honey':[87,89].includes(i)?'rinse':null};
  }
  function detail(ctx,d,cx,top,end,r,phase){
    const e=effects(d), span=end-top, rx=r[0];
    const pixel=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const dot=(x,y,a,c)=>{ctx.beginPath();ctx.arc(x,y,a,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()};
    if(phase==='body'){
      if([28,52,59,77,79].includes(e.i)){
        const gr=ctx.createLinearGradient(0,top,0,end);
        const colors={28:['#ffb13e','#ffb13e','#e94747'],52:['#8d315b','#f2e399','#f2e399'],59:['#713523','#e6be64','#e6be64'],77:['#971c48','#edc378','#edc378'],79:['#b88b47','#e9c77d','#e9c77d']}[e.i];
        gr.addColorStop(0,colors[0]);gr.addColorStop(.35,colors[1]);gr.addColorStop(1,colors[2]);pixel(0,top,100,span,gr);
      }
      if(e.coating){ctx.strokeStyle=e.coating==='honey'?'#dba44788':'#e8fff344';ctx.lineWidth=3;ctx.stroke();}
      if(e.bubbles)for(let j=0;j<24;j++)dot(cx-rx+3+(j*13%(rx*2-6)),top+4+(j*11%Math.max(1,span-4)),.5+j%3*.25,'#ffffff99');
      if(e.cream)pixel(0,top,100,span*.24,'#fbe8cd');
      if(e.foam)pixel(0,top,100,e.i===86?span*.25:span*.12,e.i===30?'#e3b48e':'#fff4da');
    }else if(phase==='surface'){
      if(e.foam||e.cream){ctx.beginPath();ctx.ellipse(cx,top,rx,3,0,0,Math.PI*2);ctx.fillStyle=e.i===30?'#e3b48e':'#fff4da';ctx.fill();}
      if(e.spice||e.oil||e.drops){const n=e.drops?3:17;for(let j=0;j<n;j++){const x=cx+(e.drops?(j-1)*rx*.32:((j*13%23)-11)*rx/13),y=top+((j*7%5)-2)*.65;dot(x,y,e.drops?1.1:.55,e.drops?'#aa3931':e.oil?'#ffed82':'#945133');}}
    }
  }
  function paintRim(ctx,d,g,glass,z){
    const kind=effects(d).rim;if(!kind)return;
    const [cx,cy,rx,ry]=rimProfiles[Number(g.id.slice(1))-1];
    const [,,w,h]=g.crop;
    ctx.save();ctx.translate(glass.x-w*z/2,glass.y-h*z/2);ctx.scale(z,z);
    const half=kind==='halfSalt', n=half?48:96;
    // Front-left half remains visible even when a garnish covers the right rim.
    for(let j=0;j<n;j++){
      const a=half?Math.PI/2+Math.PI*j/(n-1):Math.PI*2*j/n;
      const x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
      const size=kind==='sugar'?1.15:kind==='seaSalt'?1.8:2.0;
      ctx.fillStyle='#b9b9a5';ctx.fillRect(x-size/2,y-size/2,size,size+0.8);
      ctx.fillStyle=kind==='sugar'?'#fff1d9':'#fffef4';
      ctx.fillRect(x-size/2,y-size/2-0.8-(j%3)*.45,size,size);
    }ctx.restore();
  }

  function glassSpec(d){
    const g=glasses.get(d.g?.[0]);
    if(!g)return null;
    const list=decorations(d).map(n=>pairs[g.id+':a'+n])
      .filter(r=>r?.status==='approved').map(r=>r.composite);
    const glass=list[0]?.glass??{x:256,y:290,scale:100};
    const [,,cw,ch]=g.crop,z=Math.min(280/cw,300/ch)*glass.scale/100;
    return {g,list,glass,cw,ch,z,w:cw*z,h:ch*z};
  }
  // Actual glass body within the transparent card canvas.
  function glassLayout(d){
    const spec=glassSpec(d);
    if(!spec)return null;
    const {glass,w,h}=spec;
    return {x:55+(glass.x-256)*.217,bottom:81+(glass.y+h/2-440)*.217,w:w*.217,h:h*.217};
  }
  function liquidSpec(d,g,stage={}){
    const id=Number(g.id.slice(1)),ice=stage.ice===false?null:servingIce(d,g);
    const [cx,lip,end,...r]=bowls[id-1];
    // Visual serving capacities in ml, ordered like bowls. Allow for dilution and ice.
    const capacity=[120,300,200,350,150,250,120,225,250,300,120,300,200,350,300,200,130,350,300][id-1];
    const ml=Object.values(d.r||{}).reduce((sum,v)=>sum+(Number(v)||0),0);
    const finalIce=servingIce(d,g);
    const displacement=finalIce?(finalIce.index===5 ? .50:.36):0;
    const minimum=finalIce ? .72:([3,8].includes(id) ? .46:.76);
    const fill=Math.min(finalIce ? .94:.91,Math.max(minimum,ml*1.15/capacity+displacement))*Math.max(0,Math.min(1,stage.fill??1));
    const top=end-(end-lip)*fill;
    const pos=(1-fill)*(r.length-1),i=Math.min(r.length-2,Math.floor(pos));
    const radius=r[i]+(r[i+1]-r[i])*(pos-i);
    return {ice,cx,lip,end,r,fill,top,radius};
  }
  function guideLayout(d,stage={}){
    const spec=glassSpec(d);if(!spec)return null;
    const box=glassLayout(d), liquid=liquidSpec(d,spec.g,stage);
    const x=box.x-box.w/2+box.w*liquid.cx/100,top=box.bottom-box.h;
    return {x,glassTop:top,rim:top+box.h*liquid.lip/100,surface:top+box.h*liquid.top/100,
      halfWidth:box.w*Math.min(liquid.r[0],Math.max(liquid.radius,liquid.r[0]*.5))/100,
      rimHalfWidth:box.w*liquid.r[0]/100,
      height:box.h*(liquid.end-liquid.lip)/100,ice:!!liquid.ice};
  }
  function paint(ctx,d,stage={}){
    const spec=glassSpec(d);
    if(!loaded||!spec)return false;
    const {g,list,glass,cw,ch,z,w,h}=spec;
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
    const parts=stage.garnish===false?[]:list.flatMap(b=>b.garnishes);
    function layer(depth){
      for(const p of parts.filter(p=>p.depth===depth)){
        const a=byId.get(p.id),inner=depth==='bottom'||depth==='inside';
        const index=parts.indexOf(p), progress=stage.garnishProgress??1;
        const u=Math.max(0,Math.min(1,progress*parts.length-index));
        if(u===0)continue;
        // Keep the approved final position/scale/rotation unchanged. The
        // guide's garnish travels down into place, rather than fading in.
        const fall=stage.garnishProgress==null?0:(1-u*u)*h*1.15;
        sprite(a,glass.x+(inner?0:w*.36)+p.x,
          glass.y+h*(depth==='bottom' ? .15:depth==='inside'?-.10:-.43)+p.y-fall,
          p.scale/Math.max(a.crop[2],a.crop[3]),{...p,opacity:globalOpacity});
      }
    }
    layer('behind');
    const {ice,cx,lip,end,r,fill,top,radius}=liquidSpec(d,g,stage);
    ctx.save();ctx.translate(glass.x-w/2,glass.y-h/2);ctx.scale(w/100,h/100);
    ctx.beginPath();
    const y=j=>lip+(end-lip)*j/(r.length-1);
    r.forEach((v,j)=>ctx.lineTo(cx-v,y(j)));
    for(let j=r.length-1;j>=0;j--)ctx.lineTo(cx+r[j],y(j));
    ctx.closePath();ctx.clip();if(fill>0){ctx.fillStyle=d.c;ctx.fillRect(0,top,100,end-top);
    const shade=ctx.createLinearGradient(0,top,0,end);
    shade.addColorStop(0,'#ffffff18');shade.addColorStop(1,'#1a0f3955');
    ctx.fillStyle=shade;ctx.fillRect(0,top,100,end-top);
    if(stage.details!==false)detail(ctx,d,cx,top,end,[radius],"body");}
    if(ice&&(stage.iceProgress??1)>0)drawIce(ctx,ice,cw,ch,stage.iceProgress??1,stage.iceAgitation??0);
    ctx.restore();
    ctx.save();ctx.translate(glass.x-w/2,glass.y-h/2);ctx.scale(w/100,h/100);
    if(fill>0){ctx.beginPath();ctx.ellipse(cx,top,radius,3,0,0,Math.PI*2);
    ctx.fillStyle=d.c;ctx.fill();ctx.fillStyle='#ffffff55';ctx.fill();if(stage.details!==false)detail(ctx,d,cx,top,end,[radius],'surface');}ctx.restore();
    layer('bottom');layer('inside');sprite(g,glass.x,glass.y,z);
    if(stage.rim!==false)paintRim(ctx,d,g,glass,z);
    layer('front');ctx.restore();return true;
  }
  // A glass has one local bottom-centred drawing rectangle and grip anchor.
  // The shelf, pickup and tray all use these dimensions.
  function emptyLayout(slot){
    const a=byId.get(slot.glassId);
    if(!a)return null;
    const [,,w,h]=a.crop, k=Math.min((slot.row===2?12:15)/w,22/h);
    return {asset:a,w:w*k,h:h*k,gripY:-h*k*.5,angle:slot.row===0?Math.PI:0};
  }
  function drawEmpty(ctx,slot){
    const box=emptyLayout(slot);
    if(!loaded || !box)return;
    ctx.save();
    ctx.translate(slot.x,slot.y);
    ctx.rotate(box.angle);
    ctx.drawImage(images[box.asset.sheet],...box.asset.crop,-box.w/2,-box.h,box.w,box.h);
    ctx.restore();
  }
  return {ready,paint,decorations,effects,servingIce,drawEmpty,emptyLayout,glassLayout,guideLayout};
})();
