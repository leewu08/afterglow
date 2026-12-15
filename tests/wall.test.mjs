import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const code = ["layout", "wall"]
  .map((name) =>
    readFileSync(new URL("../src/js/" + name + ".js", import.meta.url), "utf8"),
  )
  .join("\n");
const run = (expr) =>
  runInNewContext(code + "\n" + expr, {
    S: {},
    document: { addEventListener() {} },
  });
test("방 프리셋과 진열장 내부 좌표는 서로 독립", () => {
  assert.ok(
    run(`
    const a=wallPreset(1),b=wallPreset(2);
    const r={wall:a,height:701,parts:[{x:20,y:90}]};
    a.cabinet.x=300;
    fitWall(r,"cabinet");
    a.cabinet.x===300 && b.cabinet.x===355 && r.parts[0].x===20
  `),
  );
});
test("진열장은 긴 선반과 작은 방에서도 벽 경계를 넘지 않음", () => {
  assert.ok(
    run(`
    [360,701,1875].every(height=>{
      const r={height,wall:wallPreset(0)};
      const o=r.wall.cabinet;
      Object.assign(o,{w:1300,x:-40,y:2000});
      fitWall(r,"cabinet");
      return o.x===-40 && o.w<=1400 && o.y>=0 && o.y+o.w*height/720<=wallHeight(r)
    })
  `),
  );
});
test("기존 가운데 좌표를 보존하고 양 끝까지 진열장 이동 허용", () => {
  assert.ok(
    run(`
    const r={height:701,wall:wallPreset(0)},o=r.wall.cabinet;
    fitWall(r,"cabinet");
    if(o.x!==70) throw Error();
    o.x=-1500;fitWall(r,"cabinet");
    if(o.x!==-1000) throw Error();
    o.x=2400;fitWall(r,"cabinet");
    o.x+o.w===2000 && wallSpan===3000
  `),
  );
});
test("장식 여러 개의 위치와 크기는 독립이고 진열장 크기는 방 높이에 맞춤", () => {
  assert.ok(
    run(`
 const r={height:701,wall:wallPreset(0)};
 r.wall.decor1={x:-200,y:72,w:154,kind:"cat"};
 r.wall.decor2={x:500,y:1500,w:930,kind:"cat"};
 fitWall(r,"decor2");
 r.wall.cabinet.w=1400;
 fitWall(r,"cabinet");
 r.wall.decor1.w===154 && r.wall.decor2.w===450 &&
 r.wall.decor2.y+450<=wallHeight(r) && r.wall.cabinet.w>1000 && r.wall.cabinet.w*701/720<=wallHeight(r)
 `),
  );
});
