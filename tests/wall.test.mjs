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
      return o.x===0 && o.w<=1000 && o.y>=0 && o.y+o.w*height/720<=wallHeight(r)
    })
  `),
  );
});
