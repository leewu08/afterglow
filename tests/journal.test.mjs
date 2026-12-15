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
