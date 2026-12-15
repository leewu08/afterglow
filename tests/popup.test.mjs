import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const code=readFileSync(new URL("../src/js/rack.js",import.meta.url),"utf8");
const fn=runInNewContext(code.slice(code.indexOf("function popupPosition"),code.indexOf("function positionBottlePopup"))+"\npopupPosition");
test("floating panel fits viewport edges",()=>{
 for(const [x,y] of [[0,0],[799,599],[400,300]]) {
 const [a,b]=fn(x,y,340,360,800,600);
 assert.ok(a>=8 && b>=8 && a+340<=792 && b+360<=592);
 }
});
test('hover follows, leaves, pins on click and ignores touch',()=>{
 const panel={classList:{add(){}}};
 const ctx={bottlePopup:null,bottleKey:-1,bottleHover:false,bottlePoint:null,layout:null,draft:null,carry:null,inRoom:()=>true,S:{bag:[1,2]},document:{querySelector:()=>null},positionBottlePopup(){},showBottlePopup(k){ctx.bottleKey=k;ctx.bottlePopup=panel},closeBottlePopup(){ctx.bottlePopup=null;ctx.bottleKey=-1;ctx.bottleHover=false}};
 const f=runInNewContext(code.slice(code.indexOf('function pickBottle('),code.indexOf('document.addEventListener("pointerover", hoverBottle)'))+'\n({hoverBottle,pickBottle})',ctx);
 const event=(k,x=20,pointerType='mouse')=>({pointerType,buttons:0,clientX:x,clientY:30,detail:1,target:{closest:()=>k===null?null:{dataset:{slot:k}}}});
 f.hoverBottle(event(1)); assert.equal(ctx.bottleKey,1); assert.equal(ctx.bottleHover,true);
 f.hoverBottle(event(1,40)); assert.equal(ctx.bottlePoint.x,40);
 f.hoverBottle(event(2)); assert.equal(ctx.bottleKey,2);
 f.hoverBottle(event(null)); assert.equal(ctx.bottlePopup,null);
 f.hoverBottle(event(1,20,'touch')); assert.equal(ctx.bottlePopup,null);
 f.hoverBottle(event(1)); f.pickBottle(1,event(1)); assert.equal(ctx.bottleHover,false);
 f.hoverBottle(event(null)); assert.equal(ctx.bottlePopup,panel);
});
