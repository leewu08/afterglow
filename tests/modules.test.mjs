import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { buildLibrary } from "../assets.mjs";

const studioData = buildLibrary();
const code = [
  "layout",
  "wall",
  "fixtures",
  "modules",
  "designs",
  "placement",
  "studio",
]
  .map((name) =>
    readFileSync(new URL("../src/js/" + name + ".js", import.meta.url), "utf8"),
  )
  .join("\n");
function check(expr) {
  const env = {
    studioData,
    structuredClone,
    S: { bag: [1, 2, 3, 4] },
    storeOf: (k) => (k === 1 ? "fridge" : "shelf"),
    storedIn: (zone) =>
      zone === "shelf" ? [2, 3, 4] : zone === "fridge" ? [1] : [],
    document: { addEventListener() {} },
    rack() {},
    escapeText: String,
    items: [],
    graphic: k => `<i>product${k}</i>`,
    available: () => 0,
  };
  runInNewContext(
    code +
      `
 const r=layout={height:701,parts:[],wall:wallPreset(0)};
 const cab=wallKey=applyStudioPreset(r,0,S.bag);
 const child=childrenOf(r,cab)[0],p=r.wall[cab],o=r.wall[child];
 const find=cat=>moduleKeys(r).find(k=>assetOf(r.wall[k])?.category===cat);
 ` +
      expr,
    { ...env, assert },
  );
}
test("등록된 13개 분류와 그림, 유리 레이어", () => {
  const counts = {};
  for (const a of Object.values(studioData.catalog)) {
    counts[a.category] = (counts[a.category] || 0) + 1;
    for (const key of [a.file, ...(a.layers || [])])
      if (key !== "items") assert.match(studioData.images[key], /<svg/);
    if (a.category === "fridges") assert.equal(a.layers[1], "items");
    if (a.storage)
      assert.ok(
        a.storage.shelfY.every(
          (v, i, arr) => v > 0 && v < a.height && (!i || v > arr[i - 1]),
        ),
      );
  }
  assert.deepEqual(counts, {
    walls: 10,
    floors: 8,
    ceilings: 5,
    windows: 6,
    fridges: 5,
    cabinets: 11,
    counters: 9,
    lighting: 15,
    tools: 15,
    electronics: 8,
    decor: 25,
    menus: 5,
    utility: 10,
  });
});
test("테마 9종을 번갈아 적용하고 광원과 재고를 독립 유지", () =>
  check(`
 assert.equal(presets.length,9);
 for(const i of presets.keys()){
 const key=applyStudioPreset(r,i,S.bag);
 assert.equal(r.space.preset,i);assert.equal(childrenOf(r,key).length,3);
 const l=r.wall[find('lighting')].light;l.on=false;
 assert.ok(moduleKeys(r).some(k=>r.wall[k].light?.on));
 for(const k of moduleKeys(r))if(r.wall[k].link)assert.ok(isParent(r.wall[r.wall[k].link.parent]));
 assert.equal(S.bag.join(), "1,2,3,4");
 }`));
test("가구 이동·확대·반전과 직렬화 후 선반 복원", () =>
  check(`
 const {x,y,w}=o;p.x+=12;p.y+=19;syncChild(r,o);
 assert.ok(Math.abs(o.x-x-12)<.01&&Math.abs(o.y-y-19)<.01);
 p.flip=true;p.w*=1.25;
 const next=JSON.parse(JSON.stringify(r));const item=next.wall[child];syncChild(next,item);
 assert.ok(Math.abs(item.w-w*1.25)<.01);assert.ok(item.x>p.x+p.w/2);
 `));
test("선반에서 다른 냉장고, 카운터, 방으로 이동", () =>
  check(`
 for(const cat of ['fridges','counters']){
 const k=find(cat),dest=r.wall[k];
 delete o.link;o.x=dest.x+dest.w/2;o.y=dest.y+30;dropModule(r,child);
 assert.equal(o.link.parent,k);
 }
 delete o.link;o.x=-990;o.y=0;dropModule(r,child);assert.ok(!o.link);
 assert.equal(S.bag.join(),"1,2,3,4");`));
test("복제와 삭제는 연결된 인스턴스에만 적용", () =>
  check(`
 const id=copyModule(r,cab);assert.equal(childrenOf(r,id).length,3);eraseModule(r,cab);
 assert.equal(childrenOf(r,id).length,3);assert.ok(!r.wall[child]);assert.equal(S.bag.join(),"1,2,3,4");`));
test("잠금, 순서 바꾸기, 실행 취소와 다시 실행", () =>
  check(`
 const z=p.z;moduleEdit('lock');moduleEdit('delete');assert.ok(r.wall[cab]);moduleEdit('lock');
 moduleEdit('front');assert.ok(p.z>z);roomCmd('undo');assert.equal(layout.wall[cab].z,z);
 roomCmd('redo');assert.equal(layout.wall[cab].z,p.z);`));
test("테마 전환마다 진열장과 냉장고 및 수납장을 한 개씩 유지", () =>
  check(`
for(const i of presets.keys()){
 applyStudioPreset(r,i,S.bag);integrateRoom(r,true);syncDisplays(r);
 for(const k of Object.keys(zones)){
 assert.ok(assetOf(r.wall[k]).storage);
 const dup=copyModule(r,k);assert.notEqual(dup,k);eraseModule(r,dup);
 }
 assert.equal(renderKeys(r).filter(k=>assetOf(r.wall[k])?.storage).length,3);
 assert.equal(childrenOf(r,'cabinet').length,3);
 assert.equal(childrenOf(r,'fridge').length,1);
}
`));
test("외형을 교체해도 내부 배치와 제품 식별자를 보존", () =>
  check(`
 integrateRoom(r,true);syncDisplays(r);
 const id=childrenOf(r,"cabinet")[0];
 const old=structuredClone(r.wall[id].link),asset=r.wall.cabinet.asset;
 for(const a of Object.values(catalog).filter(a=>a.category==="cabinets")){
 changeDesign(r,"cabinet",a.file);syncDisplays(r);
 assert.equal(childrenOf(r,"cabinet").length,3);
 assert.equal(r.wall[id].link.parent,"cabinet");
 }
 changeDesign(r,"cabinet",asset);
 assert.equal(JSON.stringify(old),JSON.stringify(r.wall[id].link));
 assert.equal(S.bag.join(),"1,2,3,4");
`));
test("이전 버전의 중복 냉장고는 자식과 함께 보관", () =>
  check(`
 const extra=copyModule(r,find("fridges"));
 integrateRoom(r);syncDisplays(r);
 assert.ok(r.previousFurniture[extra]);
 assert.equal(renderKeys(r).filter(k=>assetOf(r.wall[k])?.category==="fridges").length,1);
`));
test("전면 카운터 폭과 높이는 독립적이고 하단은 화면 밖에 위치", () =>
  check(`
 integrateRoom(r,true);seatView(r);
 const c=r.wall.counter,y=c.y;
 assert.equal(c.w,3000);
 c.w=1500;fitCounter(r,c);assert.equal(c.y,y);
 c.y-=90;fitCounter(r,c);assert.equal(c.w,1500);
 assert.ok(c.y+c.w*aspectOf(c)>wallHeight(r));
 const id=childrenOf(r,"counter")[0],linkedProp=r.wall[id];
 syncChild(r,linkedProp);const x=linkedProp.x,t=linkedProp.y;c.x+=30;c.y+=20;fitCounter(r,c);syncChild(r,linkedProp);
 assert.ok(Math.abs(linkedProp.x-x-30)<.01&&Math.abs(linkedProp.y-t-20)<.01);
 `));
test("냉장고는 바닥 및 충돌 보정 없이 배치", () =>
  check(`
 integrateRoom(r,true);seatView(r);
 const f=r.wall.fridge,b=r.wall.cabinet;f.x=b.x;f.y=10;
 assert.ok(settle(r,"fridge"));
 assert.equal(f.y,10);
 assert.equal(f.x,b.x);
 r.freePlace=true;f.y=40;settle(r,"fridge");assert.equal(f.y,40);
 `));
test("도구 겹침 허용 및 잠금 유지", () =>
  check(`
 integrateRoom(r,true);seatView(r);
 const ids=[1,2].map(()=>createModule(r,{asset:"tools/shaker.svg",x:420,y:100,w:110}));
 ids.forEach(id=>assert.ok(settle(r,id)));
 const [a,b]=ids.map(id=>r.wall[id]);
 assert.equal(a.link,undefined);assert.equal(a.x,b.x);
 a.locked=true;const x=a.x;settle(r,ids[0]);assert.equal(a.x,x);
 `));
test("천장, 벽면 및 지지대 분류", () =>
  check(`
 for(const [asset,place] of [["lighting/pendant.svg","천장"],["decor/clock.svg","벽"],["tools/jigger.svg","상판"],["lighting/floor-lamp.svg","바닥"]]){
 const key=createModule(r,{asset,x:0,y:1050,w:120});assert.equal(support(r,key),place);
 if(place==="천장"){settle(r,key);assert.equal(r.wall[key].y,1050)}
 }`));

test("일반 바에서는 보관 가구와 연결 소품만 숨긴다", () => {
  check(`
    r.wall.m999={link:{parent:"fridge"}};
    assert.equal(showBarPiece(r,"fridge"),true);
    layout=null;
    assert.equal(showBarPiece(r,"fridge"),false);
    assert.equal(showBarPiece(r,"pantry"),false);
    assert.equal(showBarPiece(r,"m999"),false);
    assert.equal(showBarPiece(r,"cabinet"),true);
    assert.ok(r.wall.fridge);
  `);
});
test("홈바 프리셋은 보관함을 표시하고 전면 착석 카운터를 사용하지 않는다", () => check(`
 applyStudioPreset(r,presets.length-1,S.bag); integrateRoom(r,true); syncDisplays(r);
 assert.equal(r.space.home,true); assert.equal(r.wall.menu.hidden,true);
 assert.equal(r.wall.counter.seated,undefined);
 layout=null; assert.equal(showBarPiece(r,'fridge'),true); assert.equal(showBarPiece(r,'pantry'),true);
 assert.equal(childrenOf(r,'cabinet').length,3);
`));
test("최소 홈바 이전 및 초기화는 기존 테마와 장식을 제거하고 재고를 유지한다", () => check(`
 applyStudioPreset(r,0,S.bag); integrateRoom(r,true);
 const clean=prepareHomeRoom(r); syncDisplays(clean);
 assert.equal(clean.space.minimal,1); assert.equal(clean.space.walls,undefined);
 assert.equal(clean.theme,0); assert.equal(clean.wall.menu.hidden,true);
 assert.equal(childrenOf(clean,'cabinet').length,3);
 assert.equal(childrenOf(clean,'fridge').length,1);
 clean.wall.cabinet.x=123; assert.equal(prepareHomeRoom(clean).wall.cabinet.x,123);
 minimalHomeRoom(clean); syncDisplays(clean);
 assert.equal(clean.wall.cabinet.x,160); assert.equal(S.bag.length,4);
`));

test("가구 본체 대신 작은 버튼만 열고 제품 클릭은 유지", () => {
  check(`
    minimalHomeRoom(r); syncDisplays(r); layout=null;
    const html=moduleImages(r);
    for(const action of ["openStorage('shelf')", "openStorage('pantry')", "openStorage('fridge')", "enterMix()"])
      assert.ok(html.includes('onclick="'+action+'"'));
    assert.equal((html.match(/class="moduleAction"/g)||[]).length,4);
    assert.ok(html.includes('onclick="pickBottle('));
    assert.ok(!/<button[^>]*class="moduleAction"[^>]*><img/.test(html));
    layout=r; assert.ok(!moduleImages(r).includes('onclick='));
  `);
});

test("기본 홈바 네 가구는 겹치지 않고 하단 가구는 바닥선에 맞는다", () => check(`
 minimalHomeRoom(r); syncDisplays(r);
 const keys=['cabinet','pantry','fridge','counter'];
 for(const k of keys.slice(1)) assert.ok(Math.abs(r.wall[k].y+r.wall[k].w*aspectOf(r.wall[k])-1320.2)<0.01);
 for(let i=0;i<keys.length;i++) for(let j=i+1;j<keys.length;j++) {
  const a=r.wall[keys[i]],b=r.wall[keys[j]];
  assert.ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.w*aspectOf(a)<=b.y || b.y+b.w*aspectOf(b)<=a.y);
 }
 assert.equal(childrenOf(r,'cabinet').length,3);
`));
