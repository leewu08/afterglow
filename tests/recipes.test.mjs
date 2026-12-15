import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { compileData } from "../build.mjs";
const read = (path) =>
  readFileSync(new URL("../src/" + path, import.meta.url), "utf8");
const data = compileData(
  ...["ingredients", "recipes"].map((n) =>
    JSON.parse(read("data/" + n + ".json")),
  ),
);
const source = ["state", "groups", "matching", "browse", "recipes"]
  .map((name) => read("js/" + name + ".js"))
  .join("\n");
function run(code) {
  const stub = { addEventListener() {} };
  return runInNewContext(
    source + "\nS.bag=sample;const f=recipeDefaults;\n" + code,
    { ...data, window: stub, document: stub, localStorage: {} },
  );
}
test("예시 재료로 전체 102종, 제작 가능 23종, 한 개 부족 25종", () => {
  assert.equal(
    run(
      '["all","ready","almost"].map(scope=>filterRecipes({...f,scope},"").length).join()',
    ),
    "102,23,25",
  );
});
test("일치율은 대체 재료를 인정하고 필수 항목을 한 번씩 계산", () => {
  assert.equal(run("S.bag=[0,44,2];ingredientMatch(D[0])"), 100);
  assert.equal(run("S.bag=[0,44];ingredientMatch(D[0])"), 67);
  assert.ok(
    run('filterRecipes({...f,minimum:"100"},"").every(d=>!miss(d).length)'),
  );
});
test("그룹별로 전체 결과를 중복이나 누락 없이 배치", () => {
  assert.ok(
    run(
      "Object.keys(recipeGroups).every(key=>{const all=groupedRecipes(D,key).flatMap(pair=>pair[1]);return all.length===D.length&&new Set(all).size===D.length})",
    ),
  );
});
test("검색, 내 기록, 기주, 태그와 재료명 동시 적용", () => {
  assert.equal(
    run(
      'S.fav=[0];filterRecipes({...f,base:family(D[0]),tag:"라임",ingredient:"라임",history:"fav"},"Margarita")[0].i',
    ),
    0,
  );
});
test("내 평점이 같으면 보조 이름순 사용", () => {
  assert.ok(
    run(
      'S.ratings={0:5,2:5};const a=sortRecipes(D,{first:"stars",second:"name"});a[0].n.localeCompare(a[1].n,"ko")<0 && a.slice(0,2).every(d=>S.ratings[d.i]===5)',
    ),
  );
});

test("일치율 색상은 연속 보간하며 기존 제조 판정 유지", () => {
  assert.equal(run("matchColor(0)"), "rgb(25,25,25)");
  assert.equal(run("matchColor(100)"), "rgb(233,91,148)");
  assert.equal(run("matchColor(65)"), "rgb(213,190,66)");
  assert.equal(run("S.bag=[0,44];matchColor(ingredientMatch(D[0]))"), run("matchColor(67)"));
});
