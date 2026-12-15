import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const code = ["layout", "wall", "fixtures"]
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
test("기존 방의 배치와 장식을 보존하고 작업 가구만 초기화", () => {
  assert.ok(
    run(`
    const r={height:701,wall:wallPreset(1)};
    r.wall.decor1={kind:"cat",x:400,y:30,w:150};
    const saved=JSON.stringify(r.wall);
    prepareWall(r);
    const clone=JSON.parse(JSON.stringify(r.wall));
    for(const k of [...workKeys,...pendants]) delete clone[k];
    const before=r.wall.pantry.x;
    r.wall.fridge.x=-700;
    r.wall.counter.w=2050;
    prepareWall(r);
    JSON.stringify(clone)===saved && r.wall.fridge.x===-700 && r.wall.pantry.x===before &&
    r.wall.counter.w===2050 && fixedFunction("counter") && !fixedFunction("fridge")
  `),
  );
});
test("작업 가구는 이동과 확대 후에도 방 안에 유지", () => {
  assert.ok(
    run(`
    const r=prepareWall({height:701});
    workKeys.every(k=>{
      const o=r.wall[k];
      Object.assign(o,{x:2000,y:2100,w:3000});
      fitWall(r,k);
      return o.x+o.w===2000 && o.y+o.w*(k==="counter"?.165:.78)<=wallHeight(r);
    })
  `),
  );
});
test("펜던트별 좌표를 보존하고 월넛 테마 전용 조명을 구분", () => {
  assert.ok(
    run(`
    const r=prepareWall({height:701,theme:1});
    r.wall.pendant2.x=763;
    prepareWall(r);
    const jazz=pendants.filter(k=>lightVisible(r,k)).length;
    r.theme=0;
    r.wall.pendant2.x===763 && r.wall.pendant1.x!==763 && jazz===6 &&
      pendants.filter(k=>lightVisible(r,k)).length===4
  `),
  );
});
test("꺼낸 병과 소품은 선반에 중복 표시하지 않고 제자리에 복원", () => {
  assert.ok(
    run(`
    const r={parts:[{id:"i5",type:"stock",x:123},{id:"light",type:"lamp"},{id:"b",type:"board"}],wall:{out_i5:{x:-450},out_light:{x:75}}};
    if(insideParts(r).length!==1 || outsideParts(r).length!==2)throw Error();
    delete r.wall.out_i5;
    insideParts(r)[0].x===123 && outsideParts(r).length===1
  `),
  );
});
test("4단 가구의 전체 높이가 벽에 들어오도록 조정", () => {
  assert.ok(
    run(`
    const r=prepareWall({height:701});
    const o=r.wall.fridge;
    o.tall=true;o.y=1900;fitWall(r,"fridge");
    o.y+o.w*1.48<=wallHeight(r)
  `),
  );
});
