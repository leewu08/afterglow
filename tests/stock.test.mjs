import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const code = ["state", "groups", "matching", "stock", "interior"]
  .map((name) =>
    readFileSync(new URL("../src/js/" + name + ".js", import.meta.url), "utf8"),
  )
  .join("\n");
function run(expression) {
  const old = {
    bag: [5],
    prices: { 5: { value: 12000 } },
    nick: { 5: "우리 진" },
    room: { theme: 2 },
    layout: [[5]],
    storage: { 5: "fridge" },
    menuPrices: { fizz: 9000 },
    fav: [1],
    notes: { 2: ["기록"] },
  };
  return runInNewContext(code + "\n" + expression, {
    items: ["럼", "레몬", "라임", "보드카", "진저비어", "진"],
    alcohol: new Set(),
    localStorage: { afterglow1: JSON.stringify(old) },
  });
}
test("기존 재고와 배치는 첫 바에 남고 개인 기록은 두 바에서 유지", () => {
  assert.ok(
    run(`
    S.bars.push({name:"새 바",data:{}});
    selectStockBar(1);
    if (S.bag.length || S.room || S.storage || S.prices[5] || S.fav[0]!==1) throw Error();
    S.bag.push(2);
    S.room={theme:1};
    save();
    S=JSON.parse(localStorage.afterglow1);
    selectStockBar(0);
    S.room.theme===2 && S.bag[0]===5 && S.storage[5]==="fridge" && S.layout[0][0]===5 &&
    S.prices[5].value===12000 && S.menuPrices.fizz===9000 && S.nick[5]==="우리 진" &&
    S.bars[1].data.bag[0]===2 && S.notes[2][0]==="기록"
  `),
  );
});
test("스톡 명령어와 초성, 별명, 역순 조합", () => {
  assert.ok(
    run(`
    const q=stockQuery("/missing /ㄹ /r",0);
    q.tab===1 && q.reverse && stockMatch(1,q) && !stockMatch(3,q) &&
    stockMatch(5,stockQuery("/owned 우리진",1)) && stockQuery("/all",1).tab===2
  `),
  );
});
test("직접 만든 재료는 선택한 분류에 추가하고 기본 레시피 대체 판정과 분리", () => {
  assert.ok(
    run(`
    const k=registerIngredient({name:"테스트 럼",group:0});
    groups[0][1].includes(k) && alcohol.has(k) && !recipeSpirits.includes(k)
  `),
  );
});
test("기존 배경을 읽고 바별 인테리어를 독립 유지", () => {
  assert.ok(
    run(`
    if(interiorOf()!==2) throw Error();
    S.bars.push({name:"해변",data:{}});
    selectStockBar(1);
    if(interiorOf()!==0) throw Error();
    activeBar().interior=3;
    selectStockBar(0);
    activeBar().interior=1;
    save();
    S=JSON.parse(localStorage.afterglow1);
    interiorOf()===1 && interiorOf(S.bars[1])===3 && S.room.theme===2
  `),
  );
});
test('STOCK 메뉴는 기존 부족 재료 판정에 따라 제조 가능과 하나만 더를 분리', () => {
  const source = readFileSync(new URL('../src/js/inventory.js', import.meta.url), 'utf8');
  const fn = source.slice(source.indexOf('function stockRecipeGroups('), source.indexOf('let stockRecipeTab'));
  assert.ok(runInNewContext(fn + `\nconst result=stockRecipeGroups(); result.ready.length===1 && result.ready[0].i===0 && result.near.length===1 && result.near[0].key===2`, {
    D:[{i:0,k:[1]},{i:1,k:[1,2]},{i:2,k:[2,3]}], miss:d=>d.k.filter(k=>k!==1)
  }));
});
