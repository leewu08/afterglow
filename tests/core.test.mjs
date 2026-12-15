import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { build, compileData } from "../build.mjs";

const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");
const ingredients = JSON.parse(read("src/data/ingredients.json"));
const recipes = JSON.parse(read("src/data/recipes.json"));
const data = compileData(ingredients, recipes);
function run(expression, localStorage = {}) {
  const source = ["state", "groups", "matching"]
    .map((n) => read("src/js/" + n + ".js"))
    .join("\n");
  return runInNewContext(source + "\n" + expression, { ...data, localStorage });
}

test("배포본과 현재 소스 일치", () =>
  assert.equal(
    read("index.html") === build(),
    true,
    "node build.mjs 실행 필요",
  ));
test("파일 순서를 바꿔도 ID와 레시피 유지", () => {
  assert.deepEqual(
    compileData([...ingredients].reverse(), [...recipes].reverse()),
    data,
  );
  assert.equal(data.D[0].slug, "margarita");
  assert.equal(data.items[36], "보드카");
});
test("번호 중복, 없는 재료와 중복 slug 거부", () => {
  assert.throws(
    () => compileData([...ingredients, ingredients[0]], recipes),
    /번호/,
  );
  assert.throws(
    () => compileData(ingredients, [{ ...recipes[0], amounts: { 99999: 1 } }]),
    /재료 번호/,
  );
  assert.throws(
    () => compileData(ingredients, [recipes[0], { ...recipes[0], id: 1 }]),
    /slug/,
  );
});
test("모든 재료에 분류가 하나씩 있고 대체 재료 번호가 유효함", () => {
  assert.equal(
    run("groups.flatMap(g=>g[1]).sort((a,b)=>a-b).join()"),
    ingredients
      .map((x) => x.id)
      .sort((a, b) => a - b)
      .join(),
  );
  assert.ok(run("D.every(d=>d.k.every(k=>options(d,k).every(x=>!!items[x])))"));
});
test("제작 가능, 대체 가능, 재료 부족", () => {
  assert.equal(run("available([])"), 0);
  assert.equal(run("available(sample)"), 23);
  assert.ok(run("D.every(d=>d.k.every(k=>has(d,k,d.k)))"));
  assert.ok(run("has(D[0],1,[44]) && !has(D[0],1,[0,2])"));
});
test("afterglow1 배치와 사용자 기록 보존", () => {
  const state = {
    bag: [36],
    ratings: { 0: 5 },
    fav: [0],
    log: [0],
    storage: { 36: "fridge" },
    nick: { 36: "테스트" },
    room: { height: 440, parts: [] },
  };
  const store = { afterglow1: JSON.stringify(state) };
  run("save()", store);
  assert.deepEqual(JSON.parse(store.afterglow1), state);
});
