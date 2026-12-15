import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const code = ["state", "journal", "recipe-tools"]
  .map((n) =>
    readFileSync(new URL("../src/js/" + n + ".js", import.meta.url), "utf8"),
  )
  .join("\n");
function run(expression) {
  const btn = { dataset: {}, setAttribute() {} };
  return runInNewContext(code + "\n" + expression, {
    btn,
    D: [],
    localStorage: { afterglow1: '{"log":[0],"fav":[0]}' },
  });
}
test("북마크, 마셔 봄, 좋아요와 제조 이력을 독립적으로 저장", () => {
  assert.equal(
    run(`for (const key of ['bookmarks','tasted','fav','tasted']) {btn.dataset.mark=key;markRecipe(btn)}
 const data=JSON.parse(localStorage.afterglow1);JSON.stringify([data.bookmarks,data.tasted,data.fav,data.log])`),
    "[[0],[],[],[0]]",
  );
});
test("시음 노트를 수정해도 다른 레시피의 노트 유지", () => {
  assert.equal(
    run(
      'saveNotes(1,[{text:"레몬"}]);saveNotes(0,[]);JSON.parse(localStorage.afterglow1).notes[1][0].text',
    ),
    "레몬",
  );
});
test("저장 공간 오류 시 기존 메모 유지", () => {
  assert.equal(
    run(
      'saveNotes(0,[{text:"기존"}]); save=()=>false;saveNotes(0,[]);S.notes[0][0].text',
    ),
    "기존",
  );
});
test("잔 수와 액량 온스, 소량 단위 환산", () => {
  assert.equal(
    run(
      'servings=2;[portion(45),portion("½바스푼"),portion("3~4조각"),(S.unit="oz",portion(30))].join()',
    ),
    "90 ml,1바스푼,6~8조각,2.03 oz",
  );
});

test("카메라 입력만 후면 촬영을 요청하고 앨범은 일반 파일 선택 유지",()=>{
 const html=readFileSync(new URL("../src/components/tasting-editor.html",import.meta.url),"utf8");
 assert.match(html,/<input[^>]*name=camera[^>]*capture=environment/);
 assert.doesNotMatch(html.match(/<input[^>]*name=album[^>]*>/)[0],/capture/);
});
test("사진 저장소 사용 불가 시 브라우저 대체 저장과 삭제",async()=>{
 const result=await run(`(async()=>{
 const m=new Map();
 localStorage.getItem=k=>m.get(k);localStorage.setItem=(k,v)=>m.set(k,v);localStorage.removeItem=k=>m.delete(k);
 await photoStore("put","photo","jpeg");
 const value=await photoStore("get","photo");
 await photoStore("delete","photo").catch(()=>{});
 return value==="jpeg" && m.size===0;
 })()`);
 assert.equal(result,true);
});
test("목록에서 누른 카드의 번호를 상세 화면 번호와 구분해 저장", () => {
  assert.equal(
    run(`btn.dataset.mark="fav"; markRecipe(btn,7);
      JSON.stringify(JSON.parse(localStorage.afterglow1).fav)`),
    "[0,7]",
  );
});
