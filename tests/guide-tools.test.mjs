import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {build} from "../build.mjs";

test("Guide uses supplied PNG objects with preserved proportions and contact pivots",async()=>{
  const html=build(), start=html.indexOf("const guidePourWindow="),end=html.indexOf("// src/js/guide.js",start);
  const shapes={"jigger":[65,135],"shaker":[76,167],"mixing-glass":[100,147],"barspoon":[29,172],"muddler":[37,169],"strainer":[107,163],"strainer-horizontal":[358,51]};
  const urls=Object.fromEntries(Object.entries(shapes).map(([id,[w,h]])=>{
    const png=readFileSync(new URL("../assets/shared/"+(id==="strainer-horizontal"?"guide-tools-r2/":"guide-tools-r1/")+id+".png",import.meta.url));
    assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
    return [id,"data:image/png;base64,"+png.toString("base64")];
  }));
  const calls=[],rot=[],moves=[],curves=[],paths=[];
  const ctx=new Proxy({drawImage:(...a)=>calls.push(a),rotate:a=>rot.push(a),translate:(...a)=>moves.push(a),createLinearGradient:()=>({addColorStop(){}}),quadraticCurveTo:(...a)=>curves.push(a),moveTo:(...a)=>paths.push(a)},
    {get:(o,k)=>o[k]??(()=>{})});
  const tools=runInNewContext(html.slice(start,end)+"\nguideTools",
    {Image:class{set src(s){this.id=Object.keys(urls).find(k=>urls[k]===s);assert.ok(this.id);[this.width,this.height]=shapes[this.id]}async decode(){}},console});
  await tools.ready;
  for(const [action,expected] of [["shake",["shaker"]],["mix",["mixing-glass","jigger"]],["stir",["mixing-glass","barspoon"]],["ginger",["mixing-glass","muddler"]]]){
    calls.length=0;assert.equal(tools.scene(ctx,action,.5,"#a83b5a"),true);
    assert.deepEqual(calls.map(a=>a[0].id),expected);
    for(const [im,x,y,w,h] of calls)assert.ok(Math.abs(w/h-im.width/im.height)<1e-8);
  }
  for(const [action,id] of [["fill","jigger"],["soda","jigger"],["strain","strainer-horizontal"],["soft","barspoon"],["muddle","muddler"]]){
    calls.length=0;assert.equal(tools.overlay(ctx,action,.5,45,60,"#a83b5a"),true);
    assert.equal(calls.length,1);assert.equal(calls[0][0].id,id);
    for(const t of [0,1]){calls.length=0;tools.overlay(ctx,action,t,45,60,"#a83b5a");assert.equal(calls.length,0);}
  }
  const g={x:110,rim:45,surface:60,halfWidth:15,height:60,ice:true};
  calls.length=0;rot.length=0;moves.length=0;tools.pour(ctx,"fill",.5,g.rim,"#a83b5a",g);
  assert.ok(rot.at(-1)<0);
  const flat=tools.pourPose("strain",.5,{...g,glassTop:34,rimHalfWidth:23});
  assert.equal(flat.id,"strainer-horizontal");
  assert.equal(flat.angle,0);assert.equal(flat.x,g.x);assert.equal(flat.y,32);assert.equal(flat.pivot[1],1);
  for(const width of [8,15,23,40])for(const t of [0,.1,.2,.5,.8,.95,1]){
    const glassTop=29,pose=tools.pourPose("strain",t,{...g,glassTop,rimHalfWidth:width});
    const bottom=pose.y+pose.h*(1-pose.pivot[1]);
    assert.ok(bottom<=glassTop-2,"entire strainer stays above glass throughout motion");
    assert.ok(pose.from.y<pose.y);assert.equal(pose.angle,0);
  }
  const previousH=51*Math.min(23*2.14/141,(218-g.x)/261,g.x/97);
  assert.ok(Math.abs(flat.h-previousH*.72)<1e-8);
  for(const t of [0,.12,.24,.30,.35,.4,.5,.7,.78,.83,.9,1]){
    const pose=tools.pourPose("strain",t,g);
    if(t<=.35||t>=.78)assert.equal(pose.flow,0);
    if(pose.flow>0){assert.equal(pose.p,1);assert.equal(pose.y,g.rim-2);}
    if(t>=.24&&t<=.84)assert.equal(pose.p,1);
  }
  assert.equal(tools.pourProgress(.34,"strain"),0);
  assert.equal(tools.pourProgress(.78,"strain"),1);
  curves.length=0;calls.length=0;
  tools.overlay(ctx,"strain",.5,g.rim,g.height,"#a83b5a",g,"stream");
  assert.equal(curves.length,0);
  tools.overlay(ctx,"strain",.5,g.rim,g.height,"#a83b5a",g,"tool");
  assert.ok(curves.length>=3&&calls.length===1);
  assert.equal(flat.to.x,g.x);assert.equal(flat.from.x,g.x);
  assert.equal(flat.h,tools.pourPose("strain",.7,{...g,halfWidth:8,rimHalfWidth:23}).h);
  assert.equal(tools.pourPose("strain",.1,g).flow,0);
  assert.equal(tools.pourPose("strain",.95,g).flow,0);
  const soda=tools.pourPose("soda",.5,{...g,glassTop:31});
  assert.ok(soda.from.y<31&&soda.to.y===g.surface);
  curves.length=0;calls.length=0;
  tools.overlay(ctx,"soda",.5,g.rim,g.height,"#000000",{...g,glassTop:31},"stream");
  assert.equal(curves.length,0,"soda is not hidden behind the glass");
  tools.overlay(ctx,"soda",.5,g.rim,g.height,"#000000",{...g,glassTop:31},"tool");
  assert.ok(curves.length>=3&&calls.length===1,"soda flows visibly in the foreground");
  curves.length=0;tools.overlay(ctx,"soda",.95,g.rim,g.height,"#000000",g,"tool");
  assert.equal(curves.length,0,"soda stops before tool exits");
  tools.pour(ctx,"fill",.5,g.rim,"#a83b5a",g);
  const q=tools.pourPose("fill",.5,g);
  assert.deepEqual(moves.at(-1),[q.x,q.y]);
  assert.ok(q.from.y<g.rim&&q.to.y===g.surface);
  assert.ok(curves.length>=3);
  const angle=q.angle,h0=q.h,w0=h0*65/135,dx=-w0*.43,dy=-h0*.018;
  assert.ok(Math.abs(q.x+dx*Math.cos(angle)-dy*Math.sin(angle)-q.from.x)<1e-8);
  assert.ok(Math.abs(q.y+dx*Math.sin(angle)+dy*Math.cos(angle)-q.from.y)<1e-8);
  for(const t of [0,.12,.85,1]){curves.length=0;tools.pour(ctx,"fill",t,g.rim,"#a83b5a",g,"stream");assert.equal(curves.length,0);}
  calls.length=0;curves.length=0;tools.pour(ctx,"fill",.5,g.rim,"#a83b5a",g,"stream");assert.equal(calls.length,0);assert.ok(curves.length);
  // Submerged spoon sits near the side, and tip stops just below surface.
  moves.length=0;tools.overlay(ctx,"soft",.5,g.rim,g.height,"#a83b5a",g,"stream");
  assert.ok(moves.at(-1)[0]<g.x-5);assert.equal(moves.at(-1)[1],g.surface+3);
  calls.length=0;tools.pour(ctx,"fill",.5,g.rim,"#a83b5a",g,"tool");
  assert.equal(tools.pourProgress(.1),0);assert.equal(tools.pourProgress(.8),1);
  const [im,x,y,w,h]=calls[0];assert.equal(im.id,"jigger");assert.equal(x,-w*.5);assert.equal(y,-h*.065);
  const mixing=tools.mixingLayout(.62),emptyMix=tools.mixingLayout(0);
  assert.ok(mixing.x>110,"spout must not bias bowl aim");
  assert.ok(Math.abs(mixing.x-(mixing.left+56*mixing.s))<1e-8);
  assert.ok(Math.abs(mixing.rim-(mixing.top+23*mixing.s))<1e-8);
  assert.ok(mixing.surface>mixing.rim&&mixing.surface<emptyMix.surface);
  assert.ok(emptyMix.surface<111,"liquid cannot extend into the foot");
  const mixPour=tools.pourPose("mix",.5,mixing);
  assert.ok(Math.abs(mixPour.to.x-mixing.x)<mixing.halfWidth);
  assert.equal(mixPour.to.y,mixing.surface);
  assert.equal(tools.scene(ctx,"blend",.5,"#fff"),false);
});
