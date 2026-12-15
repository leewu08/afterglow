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
