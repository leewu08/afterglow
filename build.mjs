import { buildLibrary } from "./assets.mjs";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
const styles = [
  "base",
  "stock",
  "inventory",
  "menu",
  "details",
  "layout",
  "mix",
  "furniture",
  "storage",
  "bar",
  "recipes",
  "interior",
  "wall",
  "panorama",
  "decor",
  "workstation",
  "fixtures",
  "studio",
  "journal",
  "settings",
  "bartender",
  "bar-stage",
];
// 기존 인라인 이벤트 핸들러가 참조하는 함수의 이름과 초기화 순서를 유지한다.
const scripts = [
  "view",
  "state",
  "groups",
  "matching",
  "navigation",
  "reviewed-drink-art",
  "finished-drink",
  "browse",
  "recipes",
  "inventory",
  "ingredient-art",
  "layout",
  "storage",
  "furniture",
  "rack",
  "inventory-page",
  "stock",
  "products",
  "details",
  "guide-tools",
  "guide",
  "mix",
  "bar",
  "interior",
  "wall",
  "panorama",
  "decor",
  "journal",
  "camera",
  "recipe-tools",
  "fixtures",
  "modules",
  "designs",
  "placement",
  "studio",
  "settings",
  "maximizer",
  "next-drink",
  "bartender",
  "bar-stage",
  "app",
];

function byId(rows, label) {
  if (!Array.isArray(rows) || !rows.length) throw Error(label + " 데이터 없음");
  const sorted = [...rows].sort((a, b) => a.id - b.id);
  sorted.forEach((row, id) => {
    if (row.id !== id || !row.name?.trim())
      throw Error(label + " 번호 중복·누락 또는 빈 이름 (예상 ID " + id + ")");
  });
  return sorted;
}
export function compileIngredientCatalog(ingredients, types) {
  if (!Array.isArray(types) || !types.length) throw Error("재료 유형 데이터 없음");
  const index = Object.create(null);
  for (const t of types) {
    if (!/^t(?:[0-9]+|-[a-z0-9-]+)$/.test(t.id) || Object.hasOwn(index,t.id) ||
        typeof t.name !== "string" || !t.name.trim() || !/^[a-z][a-z0-9-]*$/.test(t.family))
      throw Error("재료 유형 중복 또는 필드 오류: " + t.id);
    index[t.id] = t;
  }
  for (const t of types) {
    const visited = new Set([t.id]);
    let node = t;
    while (node.parentId != null) {
      const parent = index[node.parentId];
      if (!parent || parent.family !== t.family || visited.has(parent.id))
        throw Error("잘못된 재료 유형 상위 관계: " + t.id);
      visited.add(parent.id);
      node = parent;
    }
  }
  const catalog = byId(ingredients,"재료").map(row => {
    if (!Object.hasOwn(index,row.typeId) || !["type","product-reference"].includes(row.kind) ||
        (row.kind === "type" && row.name !== index[row.typeId].name) ||
        (row.aliases != null && (!Array.isArray(row.aliases) || !row.aliases.every(a=>typeof a==="string" && a.trim()))))
      throw Error("재료 유형 연결 오류: " + row.id);
    return {id:row.id,typeId:row.typeId,kind:row.kind,aliases:row.aliases??[],
      ...(row.reviewNote?{reviewNote:row.reviewNote}:{})};
  });
  return {ingredientCatalog:catalog,ingredientTypes:index};
}
export function compileData(ingredients, recipes) {
  const items = byId(ingredients, "재료").map((x) => x.name);
  const slugs = new Set();
  const D = byId(recipes, "레시피").map(
    ({
      id: i,
      name: n,
      english: e,
      slug,
      series,
      color: c,
      tags: t,
      taste: v,
      amounts: r,
      description: q,
      guide: g,
    }) => {
      if (!slug || slugs.has(slug)) throw Error(n + " slug 중복 또는 누락");
      slugs.add(slug);
      if (
        ![e, series, c, q].every((x) => typeof x === "string" && x.trim()) ||
        !Array.isArray(t) ||
        !Array.isArray(g) ||
        g.length !== 5 ||
        !Array.isArray(v) ||
        v.length !== 5 ||
        !v.every((x) => Number.isInteger(x) && x >= 0 && x <= 5)
      )
        throw Error(n + " 레시피 필드 확인 필요");
      if (
        !r ||
        typeof r !== "object" ||
        Array.isArray(r) ||
        !Object.keys(r).length
      )
        throw Error(n + " 분량 누락");
      const k = Object.keys(r).map((key) => {
        if (!/^([0-9]|[1-9][0-9]+)$/.test(key) || !items[key])
          throw Error(n + " 잘못된 재료 번호 " + key);
        return Number(key);
      });
      return { n, e, c, t, v, r, q, g, i, k, slug, series };
    },
  );
  const catalog = compileIngredientCatalog(ingredients, JSON.parse(read("src/data/ingredient-types.json")));
  return { items, D, ...catalog };
}
export function loadTemplates() {
  const templates = {};
  for (const dir of ["views", "components"]) {
    for (const name of readdirSync(file("src/" + dir)).sort()) {
      if (!name.endsWith(".html")) continue;
      const key = dir + "/" + name.slice(0, -5);
      const html = read("src/" + key + ".html").trim();
      const rest = html.replace(/\{\{\{\w+\}\}\}|\{\{\w+\}\}/g, "");
      if (!html || rest.includes("{{") || rest.includes("}}"))
        throw Error("템플릿 형식 오류 " + key);
      templates[key] = html;
    }
  }
  return templates;
}
export function build(bartenderPack = JSON.parse(read("src/data/bartender-default.json"))) {
  const moods = ["neutral", "happy", "surprised", "thinking", "content", "recommend"];
  if (bartenderPack?.format !== "afterglow-bartender" || bartenderPack.version !== 1 ||
      !moods.every(k => typeof bartenderPack.frames?.[k] === "string" && bartenderPack.frames[k].length <= 150000 && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(bartenderPack.frames[k])))
    throw Error("Invalid character pack");
  const defaultArt = {format:bartenderPack.format,version:1,frames:Object.fromEntries(moods.map(k=>[k,bartenderPack.frames[k]]))};
  const version = JSON.parse(read("package.json")).version;
  const data = compileData(
    ...["ingredients", "recipes"].map((name) =>
      JSON.parse(read("src/data/" + name + ".json")),
    ),
  );
  const boot =
    "const APP_VERSION = " +
    JSON.stringify(version) +
    ";\nconst {items,D,ingredientCatalog,ingredientTypes} = " +
    JSON.stringify(data).replaceAll("<", "\\u003c") +
    ";";
  const css = styles
    .map((name) => read("src/styles/" + name + ".css"))
    .join("\n");
  const templates = loadTemplates();
  const js = [
    "const templates = " +
      JSON.stringify(templates).replaceAll("<", "\\u003c") +
      ";",
    boot,
    "const studioData=" +
      JSON.stringify(buildLibrary()).replaceAll("<", "\\u003c") +
      ";",
    "const appConfig = " +
      JSON.stringify(JSON.parse(read("src/config.json"))) +
      ";",
    "const bundledBartenderArt = " + JSON.stringify(defaultArt) + ";",
    "const stageSprites = " + JSON.stringify(["shared/walk-v010", "current/poses", "current/props", "shared/shake-high-4px", "shared/shake-left-4px", "shared/tray-r1/poses", "shared/tray-r1/tray-pickup-01", "shared/tray-r1/tray-pickup-02", "shared/tray-r1/tray-pickup-03", "shared/tray-r1/tray-rest", "shared/wash-r1/poses"].map(name => "data:image/png;base64," + readFileSync(file("assets/" + name + ".png")).toString("base64"))) + ";",
    ...scripts.map(
      (name) => "// src/js/" + name + ".js\n" + read("src/js/" + name + ".js")
        .replace("__GUIDE_TOOL_PNGS__",()=>JSON.stringify(Object.fromEntries(["jigger","shaker","mixing-glass","barspoon","muddler","strainer","strainer-horizontal"].map(id=>[id,"data:image/png;base64,"+readFileSync(file(id==="strainer-horizontal"?"assets/shared/guide-tools-r2/strainer-horizontal.png":"assets/shared/guide-tools-r1/"+id+".png")).toString("base64")]))))
        .replace("__ICE_RECORDS__",()=>JSON.stringify(JSON.parse(read("assets/ice-r2/afterglow-ice-r2.json")).records))
        .replace("__ICE_PNGS__",()=>JSON.stringify([1,2,3,4,5,6].map(i=>"data:image/png;base64,"+readFileSync(file("assets/ice-r2/i"+i+".png")).toString("base64")))),
    ),
  ].join("\n;\n");
  for (const [, key] of js.matchAll(/\bview\(\s*["']([^"']+)["']/g)) {
    if (!Object.hasOwn(templates, key)) throw Error("템플릿 없음 " + key);
  }
  new Script(js);
  if (/<\/script/i.test(js) || /<\/style/i.test(css))
    throw Error("닫는 태그 확인 필요");
  return read("src/template.html")
    .replace("{{styles}}", () => css)
    .replace("{{scripts}}", () => js);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const html = build();
  writeFileSync(file("index.html"), html);
  console.log("index.html 생성 완료");
}
