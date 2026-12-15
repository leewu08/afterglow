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
    D:[{i:0,k:[1]},{i:1,k:[1,2]},{i:2,k:[2,3]}], recipeReady:d=>d.k.every(k=>k===1), miss:d=>d.k.filter(k=>k!==1)
  }));
});

test("STOCK 추천은 기존 아트와 텍스트 없는 색상 칩을 렌더링하고 캔버스를 그린다", () => {
  const source = readFileSync(new URL('../src/js/inventory.js', import.meta.url), 'utf8');
  const fn = source.slice(source.indexOf('let stockRecipeTab'));
  const recipe = {i:0,n:'김렛',t:['드라이','허브'],k:[0]};
  const canvas = {};
  const list = {scrollTop:12};
  const host = {innerHTML:'',querySelector:()=>list,querySelectorAll:()=>[canvas]};
  let painted = 0;
  runInNewContext(fn+'\nrenderStockRecipes(); setStockRecipeTab(1);', {
    $:()=>host, stockRecipeGroups:()=>({ready:[recipe],near:[{d:recipe,key:0}]}),
    ingredientMatch:()=>67, matchColor:p=>`rgb(${p},0,0)`,
    art:()=>'<canvas data-art="0"></canvas>', escapeText:s=>s, items:['진'],
    paint:el=>{assert.equal(el,canvas); painted++;}
  });
  assert.match(host.innerHTML, /<canvas data-art="0">/);
  assert.match(host.innerHTML, /data-flavor="드라이" title="드라이" aria-label="드라이"><\/span>/);
  assert.match(host.innerHTML, /부족: 진/);
  assert.match(host.innerHTML, /--recipe-match:rgb\(67,0,0\)/);
  assert.equal(painted,2);
  assert.equal(list.scrollTop,12);
});

test('바별 구매 목록 분리 및 전환 후 복원',()=>assert.ok(run(`
 S.shoppingList=[{id:1,checked:false}];S.bars.push({name:'둘째',data:{}});selectStockBar(1);
 if(S.shoppingList)throw Error();S.shoppingList=[{id:2,checked:true}];selectStockBar(0);
 S.shoppingList[0].id===1&&S.bars[1].data.shoppingList[0].id===2
`)));
test('삭제된 사용자 재료 ID는 보존되며 재등록 시 다음 ID 사용',()=>assert.ok(run(`
 S.customItems.push({name:'삭제한 재료',group:4,deleted:true});const id=registerIngredient(S.customItems[0]);
 S.customItems.push({name:'신규 재료',group:4});const next=registerIngredient(S.customItems[1]);
 !activeIngredient(id)&&activeIngredient(next)&&next===id+1&&!groups[4][1].includes(id)&&groups[4][1].includes(next)
`)));
