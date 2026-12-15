import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { loadTemplates, build } from "../build.mjs";

const templates = loadTemplates();
const view = runInNewContext(
  readFileSync(new URL("../src/js/view.js", import.meta.url), "utf8") +
    "\nview",
  { templates },
);

test("모든 화면과 부품이 배포본의 호출 경로에 연결됨", () => {
  const calls = new Set(
    [...build().matchAll(/\bview\(\s*["']([^"']+)["']/g)].map((m) => m[1]),
  );
  assert.deepEqual([...calls].sort(), Object.keys(templates).sort());
});
test("누락된 화면과 필드에 해당 경로 표시", () => {
  assert.throws(() => view("views/unknown"), /views\/unknown/);
  assert.throws(() => view("views/bar", {barName:"홈바"}), /views\/bar.*stockCount/);
});
test("텍스트는 이스케이프하고 HTML 슬롯은 한 번만 삽입", () => {
  const html = view("views/pantry", {
    title: '<b>"A" & B</b>',
    items: "<span>{{title}}</span>",
  });
  assert.ok(html.includes("&lt;b&gt;&quot;A&quot; &amp; B&lt;/b&gt;"));
  assert.ok(html.includes("<span>{{title}}</span>"));
});
test("사용자 표시명에 포함된 따옴표가 속성을 벗어나지 않음", () => {
  const html = view("components/save-mix", {
    title: '" autofocus onfocus="alert(1)',
  });
  assert.ok(!html.includes('placeholder="" autofocus'));
  assert.ok(html.includes("&quot;"));
});

test("레시피 키워드마다 배경색과 글자색을 지정하고 글자는 안전하게 표시", () => {
  const read = path => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");
  const css = read("styles/recipes.css");
  const tags = new Set(JSON.parse(read("data/recipes.json")).flatMap(d => d.tags));
  for (const label of tags) {
    const selector = '[data-flavor="' + label + '"]';
    const rule = css.split("}").find(part => part.includes(selector));
    assert.ok(rule?.includes("--tag-bg:") && rule.includes("--tag-ink:"), label);
    assert.ok(view("components/flavor-tag", { label }).includes(">" + label + "</span>"));
  }
  assert.ok(!view("components/flavor-tag", { label: "<b>" }).includes("<b>"));
});
