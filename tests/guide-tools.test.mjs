import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {build} from "../build.mjs";

test("Guide uses supplied PNG objects with preserved proportions and contact pivots",async()=>{
  const html=build(), start=html.indexOf("const guideTools=(()=>{"),end=html.indexOf("// src/js/guide.js",start);
  const shapes={"jigger":[65,135],"shaker":[76,167],"mixing-glass":[100,147],"barspoon":[29,172],"muddler":[37,169],"strainer":[107,163]};
  const urls=Object.fromEntries(Object.entries(shapes).map(([id,[w,h]])=>{
    const png=readFileSync(new URL("../assets/shared/guide-tools-r1/"+id+".png",import.meta.url));
    assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
    return [id,"data:image/png;base64,"+png.toString("base64")];
  }));
  const calls=[],rot=[],moves=[];
  const ctx=new Proxy({drawImage:(...a)=>calls.push(a),rotate:a=>rot.push(a),translate:(...a)=>moves.push(a)},
    {get:(o,k)=>o[k]??(()=>{})});
  const tools=runInNewContext(html.slice(start,end)+"\nguideTools",
    {Image:class{set src(s){this.id=Object.keys(urls).find(k=>urls[k]===s);assert.ok(this.id);[this.width,this.height]=shapes[this.id]}async decode(){}},console});
  await tools.ready;
  for(const [action,expected] of [["shake",["shaker"]],["mix",["mixing-glass","jigger"]],["stir",["mixing-glass","barspoon"]],["ginger",["mixing-glass","muddler"]]]){
    calls.length=0;assert.equal(tools.scene(ctx,action,.5,"#a83b5a"),true);
    assert.deepEqual(calls.map(a=>a[0].id),expected);
    for(const [im,x,y,w,h] of calls)assert.ok(Math.abs(w/h-im.width/im.height)<1e-8);
  }
  for(const [action,id] of [["fill","jigger"],["strain","strainer"],["soft","barspoon"],["muddle","muddler"]]){
    calls.length=0;assert.equal(tools.overlay(ctx,action,.5,45,60,"#a83b5a"),true);
    assert.equal(calls.length,1);assert.equal(calls[0][0].id,id);
    for(const t of [0,1]){calls.length=0;tools.overlay(ctx,action,t,45,60,"#a83b5a");assert.equal(calls.length,0);}
  }
  calls.length=0;rot.length=0;moves.length=0;tools.pour(ctx,"fill",.5,45,"#a83b5a");
  assert.deepEqual(moves.at(-1),[110,26]);assert.ok(rot.at(-1)<0);
  const [im,x,y,w,h]=calls[0];assert.equal(im.id,"jigger");assert.equal(x,-w*.5);assert.equal(y,-h*.065);
  assert.equal(tools.scene(ctx,"blend",.5,"#fff"),false);
});
