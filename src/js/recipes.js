const recipeDefaults = {
  scope: "all",
  first: "match",
  second: "",
  third: "",
  group: "base",
  history: "",
  base: "",
  taste: "",
  tag: "",
  ingredient: "",
  size: "",
  glass: "",
  series: "",
  minimum: "0",
};
const recipeSorts = {
  match: "재료 일치율 높은 순",
  taste: "취향 추천순",
  name: "이름순",
  stars: "내 평점 높은 순",
  missing: "부족한 재료 적은 순",
  recent: "최근 확인순",
};
const recipeGroups = {
  base: "기주",
  ready: "제작 가능 여부",
  fav: "즐겨찾기",
  tried: "제조 경험",
  stars: "내 평점",
  none: "그룹 없음",
};
const recipeHistory = {
  bookmarks: "북마크",
  tasted: "마셔 봄",
  notes: "시음 노트",
  custom: "내 레시피",
  fav: "즐겨찾기",
  tried: "만들어 본 술",
  new: "아직 안 만든 술",
  rated: "평가한 술",
  recent: "최근 본 술",
};
const recipeTastes = {
  sweet: "달콤한",
  sour: "새콤한",
  bitter: "쌉쌀한",
  strong: "술맛이 강한",
  fizz: "탄산",
  creamy: "커피와 크림",
};
let recipeFilters = { ...recipeDefaults, ...S.recipeFilters };
const recipeMode = () =>
  ["rows", "grid"].includes(S.recipeMode) ? S.recipeMode : "rail";
const compactRecipeText = (value) => value.toLowerCase().replace(/\s/g, "");
function recipeSearch(d, term) {
  return (
    !term ||
    compactRecipeText(
      [
        d.n,
        d.e,
        d.slug.replaceAll("-", ""),
        ...d.t,
        ...d.k.map((k) => items[k]),
      ].join(""),
    ).includes(compactRecipeText(term))
  );
}
function ingredientMatch(d) {
  return Math.round(matchPercent(d));
}
// MIXEL-inspired visual scale; independent of the ready/missing rules.
function matchColor(percent) {
  const stops = [[0, [25,25,25]], [35,[41,41,29]], [60,[182,163,57]], [70,[243,217,75]], [85,[239,166,124]], [100,[233,91,148]]];
  const value = Math.max(0, Math.min(100, percent));
  const i = stops.findIndex(([p]) => p >= value);
  if (i <= 0) return "rgb(" + stops[0][1].join(",") + ")";
  const [a, left] = stops[i-1], [b, right] = stops[i];
  return "rgb(" + left.map((c,j) => Math.round(c + (right[j]-c)*(value-a)/(b-a))).join(",") + ")";
}
function filterRecipes(f, term) {
  return D.filter((d) => {
    if (!recipeSearch(d, term)) return false;
    const missing = miss(d).length;
    if (
      (f.scope === "ready" && !recipeReady(d)) ||
      (f.scope === "almost" && (recipeReady(d) || missing !== 1))
    )
      return false;
    if (
      f.history &&
      !{
        fav: S.fav.includes(d.i),
        bookmarks: S.bookmarks?.includes(d.i),
        tasted: S.tasted?.includes(d.i),
        notes: S.notes?.[d.i]?.length,
        custom: d.custom,
        tried: S.log.includes(d.i),
        new: !S.log.includes(d.i),
        rated: !!S.ratings[d.i],
        recent: S.recent?.includes(d.i),
      }[f.history]
    )
      return false;
    if (
      f.taste &&
      !{
        sweet: d.v[0] >= 4,
        sour: d.v[1] >= 4,
        bitter: d.v[2] >= 3,
        strong: d.v[3] >= 4,
        fizz: d.v[4] >= 3,
        creamy: menus.dessert[1](d),
      }[f.taste]
    )
      return false;
    return (
      (!f.base || family(d) === f.base) &&
      (!f.tag || d.t.includes(f.tag)) &&
      (!f.glass || d.g[0] === f.glass) &&
      (!f.series || d.series === f.series) &&
      (!f.ingredient ||
        d.k.some((k) =>
          compactRecipeText(items[k]).includes(compactRecipeText(f.ingredient)),
        )) &&
      (!f.size || d.k.length === Number(f.size)) &&
      ingredientMatch(d) >= Number(f.minimum)
    );
  });
}
function sortRecipes(rows, f) {
  const keys = [f.first, f.second, f.third].filter(Boolean);
  const values = rows.map((d) => {
    const recent = S.recent?.indexOf(d.i) ?? -1;
    return {
      d,
      match: -ingredientMatch(d),
      taste: keys.includes("taste") ? -score(d) : 0,
      stars: -(S.ratings[d.i] || 0),
      recent: recent < 0 ? Infinity : recent,
      missing: miss(d).length,
    };
  });
  return values
    .sort((a, b) => {
      for (const key of keys) {
        const diff =
          key === "name" ? a.d.n.localeCompare(b.d.n, "ko") : a[key] - b[key];
        if (diff) return diff;
      }
      return a.d.i - b.d.i;
    })
    .map((row) => row.d);
}
function groupedRecipes(rows, group) {
  const names = {
    base: familyNames,
    ready: ["제작 가능", "재료 1개 부족", "재료 2개 이상 부족"],
    fav: ["즐겨찾기", "그 외"],
    tried: ["만들어 본 술", "아직 안 만든 술"],
    stars: ["★ 5", "★ 4", "★ 3", "★ 2", "★ 1", "평가 전"],
    none: ["레시피"],
  }[group];
  const buckets = new Map(names.map((n) => [n, []]));
  for (const d of rows) {
    let key = names[0];
    if (group === "base") key = family(d);
    if (group === "ready") key = names[recipeReady(d)?0:Math.min(miss(d).length, 2)];
    if (group === "fav") key = names[S.fav.includes(d.i) ? 0 : 1];
    if (group === "tried") key = names[S.log.includes(d.i) ? 0 : 1];
    if (group === "stars") key = names[5 - (S.ratings[d.i] || 0)];
    buckets.get(key).push(d);
  }
  return [...buckets].filter(([, entries]) => entries.length);
}
function recipePage() {
  const mode = recipeMode();
  return view("views/recipes", {
    barName: activeBar().name,
    total: D.filter(Boolean).length,
    count: available(S.bag),
    rail: mode === "rail",
    rows: mode === "rows",
    grid: mode === "grid",
  });
}
function changeRecipeMode(btn) {
  S.recipeMode = btn.dataset.mode;
  save();
  for (const b of $$(".recipesMode button"))
    b.setAttribute("aria-pressed", b === btn);
  renderRecipes();
}
function expandRecipeRow(btn) {
  const track = btn.closest(".shelf").lastElementChild;
  const open = track.classList.toggle("grid");
  track.classList.toggle("rail", !open);
  btn.setAttribute("aria-expanded", open);
  btn.textContent = open ? "접기" : "펼치기";
  btn.parentElement
    .querySelectorAll(".move")
    .forEach((el) => (el.hidden = open));
  if (!open) sync(track);
}
function renderRecipes() {
  const f = recipeFilters,
    mode = recipeMode();
  const rows = sortRecipes(filterRecipes(f, query), f);
  const summary = [
    { all: "전체", ready: "제작 가능", almost: "재료 1개 부족" }[f.scope],
    recipeHistory[f.history],
    f.base,
    recipeTastes[f.taste],
    f.tag,
    f.ingredient,
    f.size && f.size + "개 재료",
    f.glass,
    f.series,
    +f.minimum ? f.minimum + "% 이상" : "",
    recipeSorts[f.first],
    recipeSorts[f.second],
    recipeSorts[f.third],
    recipeGroups[f.group],
  ];
  $("#recipeConditions").textContent = summary.filter(Boolean).join(" · ");
  $("#resultCount").textContent = rows.length + "종";
  $("#clearRecipe").hidden =
    !query &&
    Object.keys(recipeDefaults).every((k) => f[k] === recipeDefaults[k]);
  const root = $("#list");
  root.innerHTML =
    groupedRecipes(rows, f.group)
      .map(([title, entries], i) => {
        const id = "recipeRow" + i;
        return view("components/recipe-shelf", {
          title,
          id,
          count: entries.length,
          mode,
          controls:
            mode === "rail"
              ? view("components/rail-controls", { id, title })
              : "",
          scroll: mode === "rail" ? 'tabindex="0" onscroll="sync(this)"' : "",
          cards: entries.map((d) => card(d, reason(d))).join(""),
        });
      })
      .join("") ||
    '<div class="box emptyRecipes">조건에 맞는 레시피가 없어. <button class=chip onclick="clearRecipes()">전체 보기</button></div>';
  draw();
  $$(".rail").forEach(sync);
}
function applyRecipeFilters(next) {
  S.recipeFilters = recipeFilters = { ...recipeDefaults, ...next };
  save();
  renderRecipes();
}
function clearRecipes() {
  query = $("#q").value = "";
  applyRecipeFilters(recipeDefaults);
}
function recipeOptions(values, all = true) {
  return (
    (all ? '<option value="">전체</option>' : "") +
    Object.entries(values)
      .map(
        ([key, label]) =>
          '<option value="' +
          escapeText(key) +
          '">' +
          escapeText(label) +
          "</option>",
      )
      .join("")
  );
}
function openRecipeFilters() {
  const dialog = document.createElement("dialog");
  dialog.className = "recipeDialog";
  dialog.setAttribute("aria-labelledby", "filterTitle");
  const choices = (values) =>
    recipeOptions(
      Object.fromEntries(
        [...new Set(values)]
          .sort((a, b) => a.localeCompare(b, "ko"))
          .map((x) => [x, x]),
      ),
    );
  dialog.innerHTML = view("views/recipe-filters", {
    total: D.filter(Boolean).length,
    ready: available(S.bag),
    almost: D.filter((d) => !recipeReady(d) && miss(d).length === 1).length,
    sort: recipeOptions(recipeSorts, false),
    groups: Object.entries(recipeGroups)
      .map(
        ([key, label]) =>
          '<label><input type=radio name=group value="' +
          key +
          '">' +
          label +
          "</label>",
      )
      .join(""),
    history: recipeOptions(recipeHistory),
    bases: choices(familyNames),
    taste: recipeOptions(recipeTastes),
    tags: choices(D.flatMap((d) => d.t)),
    glasses: choices(D.filter(Boolean).map((d) => d.g[0])),
    series: choices(D.filter(Boolean).map((d) => d.series)),
    sizes: recipeOptions(
      Object.fromEntries(D.filter(Boolean).map((d) => [d.k.length, d.k.length + "개"])),
    ),
  });
  document.body.append(dialog);
  const form = dialog.querySelector("form"),
    fields = form.elements;
  const readDraft = () => Object.fromEntries(
    Object.keys(recipeDefaults).map(key => [key, fields.namedItem(key).value])
  );
  function preview() {
    const draft = readDraft();
    dialog.querySelector("#minRead").textContent = draft.minimum + "% 이상";
    const order = [draft.first, draft.second, draft.third].filter(Boolean);
    const repeated = new Set(order).size !== order.length;
    const apply = dialog.querySelector("#applyFilters");
    apply.disabled = repeated;
    apply.textContent = repeated
      ? "정렬 중복 확인"
      : filterRecipes(draft, query).length + "종 적용";
  }
  function fill(values) {
    for (const key of Object.keys(recipeDefaults))
      fields.namedItem(key).value = values[key];
    preview();
  }
  form.oninput = preview;
  form.onchange = preview;
  form.onsubmit = (e) => {
    e.preventDefault();
    if (dialog.querySelector("#applyFilters").disabled) return;
    const next = readDraft();
    dialog.close();
    applyRecipeFilters(next);
    scrollTo(0, 0);
  };
  dialog.querySelector("#resetFilters").onclick = () => fill(recipeDefaults);
  dialog.onclose = () => dialog.remove();
  fill(recipeFilters);
  dialog.showModal();
}
