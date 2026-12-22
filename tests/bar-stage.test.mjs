import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {build} from '../build.mjs';

test('BAR uses the original tray atlas in both walk directions and reaches, returns ingredients and shakes without consuming stock',async()=>{
  const html=build(), art=JSON.parse(html.match(/const stageSprites = (.*);/)[1]);
  const trayFile=readFileSync(new URL('../assets/shared/tray-r1/poses.png',import.meta.url));
  assert.equal(art[5],'data:image/png;base64,'+trayFile.toString('base64'));
  assert.equal(trayFile.readUInt32BE(16),768);
  assert.equal(trayFile.readUInt32BE(20),512);
  for(let i=0;i<3;i++){
    const file=readFileSync(new URL('../assets/shared/tray-r1/tray-pickup-0'+(i+1)+'.png',import.meta.url));
    assert.equal(art[6+i],'data:image/png;base64,'+file.toString('base64'));
  }
  const washFile=readFileSync(new URL('../assets/shared/wash-r1/poses.png',import.meta.url));
  assert.equal(art[10],'data:image/png;base64,'+washFile.toString('base64'));
  assert.equal(washFile.readUInt32BE(16),384);assert.equal(washFile.readUInt32BE(20),128);
  const restFile=readFileSync(new URL('../assets/shared/tray-r1/tray-rest.png',import.meta.url));
  assert.equal(art[9],'data:image/png;base64,'+restFile.toString('base64'));
  const draws=[], transforms=[], outlines=[], bar={}, S={bag:[0,44,2]};
  const ctx=new Proxy({drawImage:(...a)=>draws.push(a),scale:(...a)=>transforms.push(a),strokeRect:(...a)=>outlines.push(a)},
    {get:(o,k)=>o[k]??(()=>{})});
  const elements={};
  const element=()=>({
    style:{},dataset:{},options:[],selectedIndex:0,isConnected:true,
    classList:{toggle(){}},setAttribute(){},append(){},
    replaceChildren(...opts){this.options=opts;this.selectedIndex=0;this.value=opts[0]?.value},
    querySelector:()=>canvas,
  });
  const $=s=>elements[s]??=element();
  const canvas={...element(),getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:270}),setPointerCapture(){}};
  let next,saved;
  const env={$,view:()=>'',S,activeBar:()=>bar,save:()=>{saved=structuredClone(bar);return true},
    Image:class{set src(v){this._src=v;queueMicrotask(()=>this.onload?.())}get src(){return this._src}async decode(){assert.match(this.src,/^data:image\/(png;base64,|svg\+xml[;,])/)}},
    Option:class{constructor(text,value){this.text=text;this.value=String(value)}},structuredClone,document:{createElement:tag=>tag==='canvas'?{...canvas}:element()},
    performance:{now:()=>0},requestAnimationFrame:fn=>{next=fn;return 1},cancelAnimationFrame:()=>{next=null},
    APP_VERSION:JSON.parse(html.match(/const APP_VERSION = (.*);/)[1]),stageSprites:art, displayItem:String,graphic:k=>'<svg viewBox="0 0 32 54"><rect width="32" height="54" fill="red" data-item="'+k+'"/></svg>',
    paintRecipeCard(){},finishedDrink:{ready:Promise.resolve(),drawEmpty(){}},reviewedDrinkArt:{assets:[]},D:[{n:'test',k:[0,1,2],i:0,c:'#ff3333',g:[]}],options:(d,k)=>k===1?[1,44]:[k],
    storeOf:k=>k===2?'fridge':k===44?'pantry':'shelf',host:{querySelector:()=>null},console};
  $("#stagePart").value="rack"; $("#stageSettings").hidden=true;
  const src=readFileSync(new URL('../src/js/bar-stage.js',import.meta.url),'utf8');
  runInNewContext(src+'\nmountBarStage(host); globalThis.remount=()=>mountBarStage(host)',env);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal($('#stagePlay').disabled,false);
  assert.equal($('#stageStatus').textContent,"v"+env.APP_VERSION+" · 집기 → 운반 → 제조 → 서빙 → 잔 회수 → 세척 → 반납 · 재료 3종");

  $('#stageEdit').onclick();
  const sinkURL='data:image/svg+xml;base64,'+readFileSync(new URL('../src/assets/utility/sink.svg',import.meta.url)).toString('base64');
  assert.ok(draws.some(([im])=>im.src===sinkURL));
  $('#stagePart').value="sink";$('#stagePart').onchange();
  assert.deepEqual($('#stageFace').options.map(o=>o.value),['front_access','foreground_access','side_access_left','side_access_right']);
  const point=()=>outlines.findLast(([, ,w,h])=>w===4&&h===4).slice(0,2).map(v=>v+2);
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
  for(const access of ['front_access','foreground_access','side_access_left','side_access_right']){
    $('#stageFace').value=access;$('#stageFace').onchange();
    const f=saved.stageLayout.sink,h=88*f.size/100,w=h*240/230,side=access.startsWith('side_'),depth=side?Math.min(16,w*.16):0;
    const [px,py]=point();
    near(px,f.x+w*(side?.54:1)/2);
    near(py,218+f.dy-h-depth+(f.z===1?16:0)+h*45/230+depth/2);
    assert.equal(f.access,access);
  }
  $('#stageSize').value=120;$('#stageSize').oninput();
  assert.equal(saved.stageLayout.sink.size,120);
  // Drag the sink using its actual projected marker location.
  const [sx,sy]=point(),oldX=saved.stageLayout.sink.x,oldY=saved.stageLayout.sink.dy;
  canvas.onpointerdown({pointerId:2,clientX:sx,clientY:sy});
  canvas.onpointermove({pointerId:2,clientX:sx-20,clientY:sy+6});
  canvas.onlostpointercapture({pointerId:2});
  assert.equal(saved.stageLayout.sink.x,oldX-20);
  assert.equal(saved.stageLayout.sink.dy,oldY+6);
  $('#stageLayer').onclick();assert.equal(saved.stageLayout.sink.z,1);
  const savedSink=structuredClone(saved.stageLayout.sink), savedPoint=point();
  env.remount();await new Promise(resolve=>setImmediate(resolve));
  $('#stagePart').value="sink";$('#stagePart').onchange();
  assert.equal($('#stageFace').value,savedSink.access);
  assert.equal($('#stageSize').value,savedSink.size);
  assert.deepEqual(point(),savedPoint);
  $('#stageReset').onclick();
  assert.equal(saved.stageLayout.sink.x,535);assert.equal(saved.stageLayout.sink.size,100);
  canvas.onpointerdown({pointerId:1,clientX:720,clientY:180});
  canvas.onpointermove({pointerId:1,clientX:620,clientY:180});
  canvas.onlostpointercapture({pointerId:1});
  assert.equal(saved.stageLayout.counter.x,550);
  const trayRest=draws.findLast(([im])=>im.src===art[9]);
  assert.deepEqual(trayRest.slice(5),[632,156,34,16]);
  $('#stagePlay').onclick();
  next(0);
  assert.ok(draws.some(([im,...args])=>im.src===art[6]&&args[1]===62&&args[5]===154));
  $('#stagePlay').onclick();
  assert.equal(next,null);
  $('#stagePlay').onclick();
  const lifts=[];
  let loadedLayout,shakeTime;
  const labels=new Set(), frames=[], dirs=new Set(), reachCells=new Set();
  const serviceLabels=['완성 칵테일 · 쟁반','완성 잔 앞으로 이동','완성 잔에 손 뻗기','완성 잔 집기','칵테일 들어올리기','손님에게 칵테일 운반','손님에게 칵테일 내밀기','칵테일 내려놓기 · 빈손 복귀','작업대로 빈손 복귀'];
  let trayDrink,heldDrink,servedDrink,drinkArt;
  for(let t=0;next&&t<40000;t+=15){
    const fn=next;next=null;draws.length=0;transforms.length=0;fn(t);
    labels.add($('#stageStatus').textContent);
    const status=$('#stageStatus').textContent;
    if(['작업대에 쟁반 내려놓기','재료가 담긴 쟁반 · 작업대','셰이킹','정리할 재료가 담긴 쟁반 들어올리기'].includes(status)){
      const layout=draws.filter(([im])=>im.src?.includes('data-item')).map(([im,x,,w,h])=>[im.src,x,w,h]);
      loadedLayout??=layout;
      assert.deepEqual(layout,loadedLayout);
      assert.equal(layout.length,3);
      for(let i=1;i<layout.length;i++)assert.ok(layout[i-1][1]+layout[i-1][2]<=layout[i][1]);
      if(status==='셰이킹')shakeTime??=t;
    }
    const rest=draws.filter(([im])=>im.src===art[9]);
    if(serviceLabels.includes(status)){
      assert.equal(rest.length,1);
      const drinks=draws.filter(([im])=>im.dataset?.art===0);
      assert.equal(drinks.length,1,status);
      drinkArt??=drinks[0][0];assert.equal(drinks[0][0],drinkArt);
      if(status==='완성 칵테일 · 쟁반')trayDrink??=drinks[0].slice(5);
      if(status==='완성 잔 집기')heldDrink??=drinks[0].slice(5);
      if(status==='칵테일 내려놓기 · 빈손 복귀')servedDrink??=drinks[0].slice(5);
    } else if(status==='셰이킹'||status==='재료가 담긴 쟁반 · 작업대'){
      assert.equal(rest.length,1);
      const bottles=draws.filter(([im])=>im.src?.includes('data-item'));
      assert.equal(new Set(bottles.map(([im])=>im.src)).size,3);
      assert.equal(bottles.length,3);
      for(const [,x,y,w,h] of bottles){
        assert.ok(x>=632 && x+w<=666);
        assert.equal(y+h,168);
      }
    } else if(next) assert.equal(rest.length,0);
    else assert.equal(rest.length,1);
    for(const [im,sx,sy,sw,sh] of draws){
      const sheet=art.indexOf(im.src);
      if(sheet>=6 && sheet<=8 && (sw===undefined || sy===0)){
        const pose=[$('#stageStatus').textContent,sheet-6];
        if(lifts.at(-1)?.join()!==pose.join())lifts.push(pose);
      }
      if(sheet===3||sheet===4){
        const key=(sheet-3)*4+sx/96;
        if(frames.at(-1)!==key)frames.push(key);
      }
      if(sheet===5&&sw===96&&sh===76)for(const [sign,sy] of transforms)if(sy===1&&Math.abs(sign)===1)dirs.add(sign);
      if(sheet===5&&sw===96&&sh===128)reachCells.add(sx/96+sy/128*8);
    }
  }
  assert.ok(labels.has('재료가 담긴 쟁반 · 작업대'));
  assert.ok(serviceLabels.every(l=>labels.has(l)));
  assert.deepEqual(heldDrink,trayDrink);
  assert.notDeepEqual(servedDrink,trayDrink);
  assert.deepEqual(draws.filter(([im])=>im.dataset?.art===0)[0].slice(5),servedDrink);
  assert.equal($('#stageClearServed').disabled,false);
  assert.deepEqual(lifts,[
    ...[0,1,2].map(i=>['빈 쟁반 들어올리기',i]),
    ...[2,1,0].map(i=>['작업대에 쟁반 내려놓기',i]),
    ...[0,1,2].map(i=>['정리할 재료가 담긴 쟁반 들어올리기',i]),
    ...[2,1,0].map(i=>['빈 쟁반 내려놓기',i])
  ]);
  assert.deepEqual(frames,[0,1,2,3,0,1,2,3,4,5,6,7,4,5,6,7]);
  assert.deepEqual([...dirs].sort(),[-1,1]);
  assert.ok(reachCells.size>2);
  assert.ok(labels.has('44 수집 완료'));
  assert.ok(labels.has('쟁반 운반 · 작업대'));
  assert.ok(labels.has('44 정리 완료'));
  assert.equal($('#stageStatus').textContent,'test 완성 · 재료 원위치 정리 완료');
  // Skip all collection frames, then cancel while the tray is still full.
  $('#stagePlay').onclick();
  draws.length=0;
  next(shakeTime);
  assert.deepEqual(draws.filter(([im])=>im.src?.includes('data-item')).map(([im,x,,w,h])=>[im.src,x,w,h]),loadedLayout);
  draws.length=0;
  $('#stagePlay').onclick();
  assert.deepEqual(draws.filter(([im])=>im.src?.includes('data-item')).map(([,x,y,w])=>w).sort((a,b)=>a-b),[14,16,16]);
  assert.deepEqual(S.bag,[0,44,2]);
  assert.equal(draws.filter(([im])=>im.dataset?.art===0).length,1);
  $('#stagePlay').onclick();
  for(let t=0;next&&t<40000;t+=45){const fn=next;next=null;draws.length=0;fn(t);}
  const two=draws.filter(([im])=>im.dataset?.art===0);
  assert.equal(two.length,2);
  assert.notDeepEqual(two[0].slice(5),two[1].slice(5));
  $('#stagePlay').onclick();
  assert.match($('#stageStatus').textContent,/서빙 공간이 가득/);
  assert.equal(next,null);
  draws.length=0;$('#stageClearServed').onclick();
  const washFrames=new Set();let washes=0,wasWashing=false;
  for(let t=0;next&&t<40000;t+=30){
    const fn=next;next=null;draws.length=0;fn(t);
    const isWashing=$('#stageStatus').textContent==='싱크대 · 잔 세척';
    if(isWashing&&!wasWashing)washes++;
    wasWashing=isWashing;
    for(const [im,sx,sy,sw,sh,dx,dy] of draws.filter(([im])=>im.src===art[10])){
      washFrames.add(sx/96);assert.deepEqual([sy,sw,sh],[0,96,128]);
      assert.equal(dx,Math.round(535+88*240/230/2)-48);
      assert.equal(dy,Math.round(218-88+88*45/230-50));
    }
  }
  assert.equal(washes,2);assert.deepEqual([...washFrames].sort(),[0,1,2,3]);
  assert.equal(next,null);assert.match($('#stageStatus').textContent,/잔 세척 · 진열 완료/);
  assert.equal(draws.filter(([im])=>im.dataset?.art===0).length,0);
  assert.equal($('#stageClearServed').disabled,true);
  assert.deepEqual(S.bag,[0,44,2]);
});

// Analyze actual canvas transformations (including inverted stemware and
// nonuniform shelf projection) without depending on a screenshot or GPU.
test('glass pickup preserves the displayed crop, position and size and transfers once into the tray',async()=>{
  const html=build();
  const art=JSON.parse(html.match(/const stageSprites = (.*);/)[1]);
  const src=readFileSync(new URL('../src/js/bar-stage.js',import.meta.url),'utf8');
  const assets=JSON.parse(readFileSync(new URL('../src/js/reviewed-drink-art.js',import.meta.url),'utf8').match(/const reviewedDrinkArt\s*=\s*(\{[\s\S]*\});/)[1]);
  const renderer=html.slice(html.indexOf('const finishedDrink ='),html.indexOf('// src/js/browse.js'));
  for(const [glassId,access,size,dy] of [
    ['g1','front_access',100,0],['g2','side_access_left',85,5],['g3','side_access_right',110,-5],
  ]){
    const target=assets.assets.find(a=>a.id===glassId);
    let matrix=[1,0,0,1,0,0], stack=[], selected=[], drinks=[], next;
    const point=(x,y)=>[matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]];
    const ctx=new Proxy({
      clearRect(x,y,w,h){if(w===900&&h===270){selected=[];drinks=[];}},
      save(){stack.push(matrix.slice())},restore(){matrix=stack.pop()},
      translate(x,y){const [a,b]=point(x,y);matrix[4]=a;matrix[5]=b},
      scale(x,y){matrix[0]*=x;matrix[1]*=x;matrix[2]*=y;matrix[3]*=y},
      rotate(r){const [a,b,c,d,e,f]=matrix,C=Math.cos(r),S=Math.sin(r);matrix=[a*C+c*S,b*C+d*S,c*C-a*S,d*C-b*S,e,f]},
      drawImage(im,...a){
        if(im.dataset?.art===0)drinks.push([im,...a.slice(4)]);
        if(im.src===assets.sheets[target.sheet]&&a.slice(0,4).join()===target.crop.join()){
          const [x,y,w,h]=a.slice(4);selected.push([point(x,y),point(x+w,y+h)]);
        }
      }
    },{get:(o,k)=>o[k]??(()=>{})});
    const elements={};
    const el=()=>({style:{},dataset:{},options:[],selectedIndex:0,isConnected:true,classList:{toggle(){}},setAttribute(){},append(){},replaceChildren(...opts){this.options=opts;this.selectedIndex=0;this.value=opts[0]?.value},querySelector:()=>canvas});
    const $=s=>elements[s]??=el();
    const canvas={...el(),getContext:()=>ctx};
    const bar={stageLayout:{glassRack:{x:380,size,dy,access,z:-1}}};
    const env={$,view:()=>'',S:{bag:[0]},activeBar:()=>bar,save:()=>true,
      Image:class{set src(v){this._src=v;queueMicrotask(()=>this.onload?.())}get src(){return this._src}async decode(){}},
      Option:class{constructor(text,value){this.text=text;this.value=String(value)}},structuredClone,
      document:{createElement:tag=>tag==='canvas'?{...canvas}:el()},draw(){},performance:{now:()=>0},
      requestAnimationFrame:fn=>{next=fn;return 1},cancelAnimationFrame:()=>{next=null},
      APP_VERSION:JSON.parse(html.match(/const APP_VERSION = (.*);/)[1]),stageSprites:art,reviewedDrinkArt:assets,displayItem:String,graphic:()=>'<svg viewBox="0 0 32 54"><rect width="32" height="54"/></svg>',
      paintRecipeCard(){},D:[{n:'test',k:[0],i:0,c:'#ff3333',g:[target.name]}],options:(d,k)=>[k],
      storeOf:()=>'shelf',host:{querySelector:()=>null},console};
    $("#stagePart").value="glassRack";$("#stageSettings").hidden=true;
    runInNewContext(renderer+'\n'+src+'\nmountBarStage(host)',env);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal($('#stagePlay').disabled,false);
    // Repaint and record the exact selected glass drawing while still on the rack.
    selected=[];$('#stageEdit').onclick();$('#stageEdit').onclick();
    assert.equal(selected.length,1);
    const shelf=selected.at(-1);
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${glassId}: ${a} != ${b}`);
    const compare=(a,b)=>a.flat().forEach((x,i)=>near(x,b.flat()[i]));
    $('#stagePlay').onclick();
    let grip=false,transfer=false,rest=false,finished=false,gripTime,completionArt,originDrink,customerDrink;
    for(let t=0;next&&t<30000;t+=10){
      const fn=next;next=null;selected=[];drinks=[];fn(t);
      const label=$('#stageStatus').textContent;
      if(label===target.name+' 손 뻗기'){assert.equal(selected.length,1);compare(selected[0],shelf);}
      if(label===target.name+' 집기'){assert.equal(selected.length,1);compare(selected[0],shelf);grip=true;gripTime??=t;}
      if(label===target.name+' 쟁반에 담기'){assert.equal(selected.length,1);transfer=true;}
      if(label==='재료가 담긴 쟁반 · 작업대'||label==='셰이킹'){
        assert.equal(selected.length,1);assert.ok(selected[0][1][1]>selected[0][0][1]);rest=true;
      }
      if(label==="완성 칵테일 · 쟁반"){
        assert.equal(drinks.length,1);assert.equal(selected.length,0);
        completionArt??=drinks[0][0];originDrink??=drinks[0].slice(1);
      }
      if(label==="완성 잔 집기"){
        assert.equal(drinks.length,1);assert.equal(drinks[0][0],completionArt);
        drinks[0].slice(1).forEach((n,i)=>near(n,originDrink[i]));
      }
      if(label==="칵테일 내려놓기 · 빈손 복귀"){assert.equal(drinks.length,1);customerDrink??=drinks[0].slice(1);}
      if(!next){assert.match(label,/완성/);finished=true;assert.equal(drinks.length,1);
        assert.equal(selected.length,0,"served glass must not reappear on rack");
        assert.deepEqual(drinks[0].slice(1),customerDrink);}

    }
    assert.ok(grip&&transfer&&rest&&finished&&originDrink&&customerDrink,glassId);
    // Already served: the physical source slot stays vacant even on repaint
    // and a second order using it cannot create another copy.
    selected=[];drinks=[];$('#stagePlay').onclick();
    assert.match($('#stageStatus').textContent,/이미 서빙 중/);
    assert.equal(next,null);assert.equal(selected.length,0);assert.equal(drinks.length,1);
    selected=[];drinks=[];$('#stageEdit').onclick();$('#stageEdit').onclick();
    assert.equal(selected.length,0);
    selected=[];drinks=[];$('#stageClearServed').onclick();
    let washed=false;
    for(let t=0;next&&t<40000;t+=15){
      const fn=next;next=null;selected=[];drinks=[];fn(t);
      if($('#stageStatus').textContent==='싱크대 · 잔 세척'){
        washed=true;assert.equal(selected.length,1);assert.equal(drinks.length,0);
        $('#stagePlay').onclick();break;
      }
    }
    assert.ok(washed);assert.equal(next,null);
    assert.equal(selected.length,0);assert.equal(drinks.length,1);
    $('#stageClearServed').onclick();
    for(let t=0;next&&t<40000;t+=15){
      const fn=next;next=null;selected=[];drinks=[];fn(t);
      assert.ok(selected.length+drinks.length<=1,"single physical glass");
    }
    assert.equal(next,null);assert.equal(selected.length,1);compare(selected[0],shelf);assert.equal(drinks.length,0);
    $('#stagePlay').onclick();next(gripTime);selected=[];$('#stagePlay').onclick();
    assert.equal(selected.length,1);compare(selected[0],shelf);
    // Cancel AFTER the transfer to the customer, before ingredient cleanup:
    // already served glass is still occupied, unlike an unfinished pickup.
    $('#stagePlay').onclick();
    for(let t=0;next&&t<30000;t+=15){
      const fn=next;next=null;fn(t);
      if($('#stageStatus').textContent==="칵테일 내려놓기 · 빈손 복귀"){
        $('#stagePlay').onclick();break;
      }
    }
    assert.equal(next,null);assert.equal(selected.length,0);assert.equal(drinks.length,1);
    $('#stageClearServed').onclick();
    for(let t=0;next&&t<40000;t+=15){const fn=next;next=null;selected=[];drinks=[];fn(t);}
    assert.equal(next,null);assert.equal(selected.length,1);compare(selected[0],shelf);assert.equal(drinks.length,0);
    assert.deepEqual(env.S.bag,[0]);
    // A solid rear panel cannot supply an invisible glass.
    $('#stageEdit').onclick();
    $('#stageFace').value='back_access';$('#stageFace').onchange();
    $('#stagePlay').onclick();
    assert.match($('#stageStatus').textContent,/뒷면에서는 잔을 꺼낼 수 없어요/);
    assert.equal(next,null);
  }
});
