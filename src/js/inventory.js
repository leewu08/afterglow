let draft = null,
  bagSearch = "",
  bagTab = 0,
  opened = new Set(),
  bagUndo = null;
const colors = [
  "#7af0d4",
  "#cba0ff",
  "#78c7ff",
  "#ffa097",
  "#ffd58a",
  "#ff83b8",
];
const order = [0, 5, 1, 2, 3, 4];
function icon(i) {
  const paths = [
    "M9 2h6v3h-1v5l4 4v15H6V14l4-4V5H9Z",
    "M9 1h6v10l2 4v14H7V15l2-4Z",
    "M5 6h14v22H5Z",
    "M10 10H5v3H3v10h3v4h12v-4h3V13h-3v-3h-4V6h5V3h-6v3h-3Z",
    "M8 3h8v6h-1v2l5 3v14H4V14l5-3V9H8Z",
    "M9 3h6v4h-1v4h4v3h3v13h-3v2H6v-2H3V14h3v-3h4V7H9Z",
  ];
  return `<svg aria-hidden="true" viewBox="0 0 24 32" width="25" height="32" style="color:${colors[i]}" shape-rendering="crispEdges"><path d="${paths[i]}" fill="currentColor" fill-opacity=".26" stroke="currentColor" stroke-width="1.5"/><path fill="currentColor" d="${i === 3 ? "M6 14h3v6H6Z" : "M7 17h10v7H7ZM9 4h6v2H9Z"}"/><path fill="#fff" opacity=".8" d="M8 16h2v5H8Z"/></svg>`;
}
function setBagTab(n) {
  bottleKey = -1;
  bagTab = n;
  bagSearch = "";
  opened.clear();
  render();
  scrollTo(0, 0);
}
let storageFilter = "";
function editBag(zone = "") {
  $(".moveNote")?.remove();
  storageFilter = zone;
  bottleKey = -1;
  bagUndo = S.bag.slice();
  undoZones = fitted();
  undoRoomData = S.room;
  draft = S.bag.slice();
  setBagTab(0);
}
let waiting = new Set();
function addedNow(added) {
  if (!added.length) return;
  for (let k of added) if (storeOf(k) === "shelf") waiting.add(k);
  const k = added.at(-1);
  $(".added")?.remove();
  const toast = document.createElement("div");
  toast.className = "added placed";
  toast.setAttribute("role", "status");
  toast.innerHTML =
    graphic(k) +
    "<span>" +
    (added.length > 1 ? added.length + "개 재료" : escapeText(items[k])) +
    " 추가됨<small>" +
    (added.length === 1 ? storageNames[storeOf(k)] + " · " : "") +
    "보유 " +
    S.bag.length +
    "종 · 제작 가능 " +
    available(S.bag) +
    "종</small></span>";
  document.body.append(toast);
  setTimeout(() => toast.remove(), 1750);
}
const watchNew = new IntersectionObserver(
  (list) => {
    for (let e of list) {
      if (!e.isIntersecting || !e.target.isConnected) continue;
      const node = e.target,
        key = +node.dataset.slot;
      watchNew.unobserve(node);
      if (!waiting.has(key)) continue;
      node.classList.add("landed");
      setTimeout(() => {
        if (node.isConnected) {
          waiting.delete(key);
          node.classList.remove("landed");
        }
      }, 950);
    }
  },
  { threshold: 0.2 },
);

function applyBag(next) {
  if((S.products||[]).some(p=>!next.includes(p.ingredientId))){if(draft)draft=S.bag.slice();alert("등록된 제품이 있는 재료입니다. 제품 관리에서 먼저 제품을 삭제해 주세요.");return false;}
  $(".moveNote")?.remove();
  const added = next.filter((k) => !S.bag.includes(k));
  for (const k of waiting) if (!next.includes(k)) waiting.delete(k);

  const previous = { bag: S.bag, layout: S.layout, room: S.room };
  S.bag = [...new Set(next)];
  S.layout = fitted();
  if (S.room) S.room = keepPositions(roomData());
  if (!save()) {
    Object.assign(S, previous);
    if (draft) draft = S.bag.slice();
    alert("저장하지 못했어요. 저장 공간을 확인해 주세요.");
    return false;
  }
  bottleKey = -1;
  if (draft) draft = S.bag.slice();
  addedNow(added);
  $("#barStage")?.refreshStock?.();
  return true;
}
function bulkBag(next) {
  applyBag(next);
  bagList();
}
function quickAdd(k) {
  applyBag([...S.bag, k]);
  bagList();
}
function removeOne(k) {
  applyBag(S.bag.filter((x) => x !== k));
  bagList();
}

function doneBag(apply) {
  if (!apply && bagUndo) {
    S.layout = undoZones;
    S.room = undoRoomData;
    applyBag(bagUndo);
    S.room = undoRoomData;
    save();
  }
  bagUndo = null;
  draft = null;
  setBagTab(0);
}
function changeBag(k, el) {
  const pos = draft.indexOf(k);
  if (pos < 0) draft.push(k);
  else draft.splice(pos, 1);
  if (!applyBag(draft)) return;
  el.setAttribute("aria-pressed", pos < 0);
  updateTotals();
}
function updateTotals() {
  rack();
  const bag = draft || S.bag,
    n = available(bag),
    diff = n - available(draft && bagUndo ? bagUndo : S.bag);
  $("#total").innerHTML =
    `보유 <b>${bag.length}개</b>　·　제작 가능 <b>${n}종</b> ${diff ? "(" + (diff > 0 ? "+" : "") + diff + ")" : ""}`;
  renderStockRecipes();
  if (draft)
    for (let i of order) {
      let el = $("#cnt" + i);
      if (el)
        el.textContent = groups[i][1].filter((k) => draft.includes(k)).length;
    }
}
const priceData = {};
function bands(unit, rows) {
  for (const [ids, lo, hi] of rows)
    for (const k of ids) priceData[k] = [unit, lo * 1000, hi * 1000];
}
bands("700 ml", [
  [[0], 40, 85],
  [[1, 28, 37, 51, 53, 54, 55, 57, 75, 77, 92, 111, 113, 125, 135], 18, 42],
  [[3, 88, 94, 108], 22, 40],
  [[5, 63, 65], 25, 40],
  [[7], 55, 110],
  [[15], 25, 42],
  [[19], 25, 60],
  [[23], 40, 85],
  [[27, 44, 50, 61, 64, 84, 86, 90, 91, 97, 130, 152], 30, 65],
  [[30, 58, 67, 69, 81, 93, 120, 133, 138, 145], 40, 95],
  [[36], 20, 35],
  [[38], 22, 35],
  [[43, 124], 24, 42],
  [[49, 102, 118], 25, 65],
  [[59, 100], 60, 130],
  [[76, 107], 20, 50],
  [[85], 55, 120],
  [[87, 109, 117, 122, 143, 148], 35, 85],
  [[119], 130, 220],
  [[26, 60], 85, 180],
]);
bands("750 ml", [
  [[8], 28, 40],
  [[9, 18, 129], 15, 32],
  [[14], 15, 35],
  [[29], 45, 110],
  [[47], 28, 60],
  [[56, 116, 134], 10, 30],
  [[127, 136], 28, 65],
  [[137], 50, 120],
]);
bands("1개", [
  [[2], 1, 2.5],
  [[6], 0.7, 1.8],
  [[16], 1, 2.5],
  [[115], 4, 9],
]);
bands("1 L", [
  [[17], 10, 18],
  [[35, 66, 82, 89, 106, 112, 139, 140], 12, 25],
  [[41, 42, 70], 3, 7],
  [[46], 5, 13],
  [[22], 0.5, 1.5],
]);
bands("250 ml", [
  [[10], 0.6, 1.6],
  [[13, 25], 0.9, 2],
  [[34, 40], 1.5, 4],
  [[32], 6, 13],
  [[45], 3, 7],
  [[52], 3, 6],
  [[71], 2, 6],
]);
bands("200 ml", [
  [[21], 50, 65],
  [[68, 78], 30, 65],
  [[103], 1, 4],
]);
bands("1 kg", [
  [[4, 104], 2, 5],
  [[12], 3, 8],
  [[48, 98], 14, 32],
]);
bands("10 g", [[[11, 31], 1.5, 4]]);
bands("500 g", [
  [[20], 3, 7],
  [[24, 33], 1, 4],
  [[80], 8, 25],
  [[83], 4, 9],
  [[128], 7, 15],
]);
bands("100 g", [
  [[99, 141], 1, 4],
  [[73, 74, 126], 3, 10],
]);
bands("1샷", [[[39], 0.5, 2]]);
bands("60 ml", [[[72], 3, 6]]);
bands("148 ml", [[[62], 30, 55]]);
const refs = {
  2: ["이마트몰 · 생라임", "https://emart.ssg.com/search.ssg?query=라임"],
  5: [
    "Alcoholic View · 비피터 진 700 ml",
    "https://www.alcoholicview.co.kr/products/비피터%20진%20700ml",
  ],
  8: [
    "데일리샷 · 캄파리",
    "https://dailyshot.co/m/items/117812/sellers?seller=4597",
  ],
  17: [
    "오커피 · 모닌 케인슈가 1 L",
    "https://ohcoffee.co.kr/product/모닌-케인슈가-시럽-1000ml/5403/category/1307/display/1/",
  ],
  21: [
    "데일리샷 · 아로마틱 비터스 200 ml",
    "https://dailyshot.co/m/items/78392/sellers?seller=3783",
  ],
  38: [
    "Alcoholic View · 깔루아 700 ml",
    "https://www.alcoholicview.co.kr/products/깔루아%20700ml",
  ],
};
refs[63] = refs[5];
const won = (x) => x.toLocaleString("ko-KR") + "원";
S.prices ??= {};
const escPrice = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function guidePrice(k) {
  let a = priceData[k];
  return a ? won(a[1]).slice(0, -1) + "~" + won(a[2]) : "가격 미확인";
}
function costLine(k) {
  let mine = S.prices[k],
    a = priceData[k];
  return `<span class="pcost ${mine ? "entered" : ""}">${mine ? "구매가 · " + escPrice(mine.unit) + "<br>" + won(mine.value) : a ? "예상 · " + a[0] + "<br>" + guidePrice(k) : "가격 미확인"}</span>`;
}
function moneyDialog(k) {
  const modal = document.createElement("dialog"),
    a = priceData[k],
    mine = S.prices[k],
    src = refs[k];
  modal.className = "pricebox";
  modal.innerHTML = view("components/price-dialog", {
    name: items[k],
    label: a ? "예상 가격대 · " + a[0] : "참고 가격 없음",
    estimate: guidePrice(k),
    hint: a
      ? "예산을 잡기 위한 추정치야. 브랜드와 매장에 따라 달라질 수 있어. 실시간 시세는 아니야."
      : "직접 산 가격을 입력하면 홈바에 표시돼.",
    link: src
      ? `<a href="${src[1]}" target="_blank" rel="noopener">가격 참고 · ${src[0]} ↗</a>`
      : "",
    unit: escPrice(mine?.unit ?? a?.[0] ?? ""),
    amount: mine?.value ?? "",
    reset: mine
      ? "<button type=button class=chip id=erase>구매가 삭제</button>"
      : "",
  });
  document.body.append(modal);
  modal.onclose = () => modal.remove();
  function commit() {
    if (!save()) {
      if (mine) S.prices[k] = mine; else delete S.prices[k];
      alert("구매가를 저장하지 못했어요.");
      return;
    }
    modal.close();
    if (inRoom()) rack(); else bagList();
  }
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const value = f.amount.valueAsNumber;
    if (!Number.isInteger(value) || value < 0 || !f.unit.value.trim()) return;
    S.prices[k] = { unit: f.unit.value.trim(), value };
    commit();
  };
  if (mine)
    modal.querySelector("#erase").onclick = () => {
      delete S.prices[k];
      commit();
    };
  modal.showModal();
}

function bagList() {
  $(".stock").classList.toggle("searching", !!bagSearch.trim());
  const q = stockQuery(bagSearch, bagSearch.trim() ? 2 : 0),
    term = bagSearch.trim();
  if (draft && !/\/(owned|missing)\b/i.test(term)) q.tab = 2;
  document
    .querySelectorAll(".stock .sections button")
    .forEach((b, i) => b.classList.toggle("chosen", i === q.tab));
  let html = "";
  if (q.tab === 3) {
    const picks = items
      .map((n, k) => [
        k,
        D.filter(
          (d) => miss(d).length === 1 && options(d, miss(d)[0]).includes(k),
        ),
      ])
      .filter(([k, a]) => activeIngredient(k) && a.length && stockMatch(k, q))
      .sort((a, b) => b[1].length - a[1].length);
    if (q.reverse) picks.reverse();
    html = picks
      .map(([k, a]) =>
        view("components/missing-item", {
          icon: graphic(k),
          name: items[k],
          count: a.length,
          price: costLine(k),
          recipes: a.map((d) => d.n).join(" · "),
          id: k,
        }),
      )
      .join("");
  } else {
    const visible = items.map((_, k) => k).filter(k => activeIngredient(k) &&
      (q.tab === 2 || S.bag.includes(k) === (q.tab === 0)) &&
      (!draft || !storageFilter || storeOf(k) === storageFilter) && stockMatch(k, q));
    visible.sort((a,b) => (!draft && term ? Number(S.bag.includes(a))-Number(S.bag.includes(b)) : 0) ||
      (q.reverse ? -1 : 1)*items[a].localeCompare(items[b], "ko"));
    html = `<div class="contents flatStock ${draft ? "selecting" : "inventoryRows"}">` + visible.map(k =>
      draft ? view("components/select-item", {selected:draft.includes(k),id:k,icon:graphic(k),name:items[k]}) :
      S.bag.includes(k) ? view("components/owned-item", {icon:graphic(k),name:displayItem(k),original:S.nick[k] ? " · "+escapeText(items[k]):"",cost:costLine(k),id:k,label:items[k],productSummary:productSummary(k)}) :
      view("components/quick-add", {id:k,icon:graphic(k),name:items[k]})).join("") + "</div>";
    if (!visible.length) html = "";
  }
  $("#bags").innerHTML =
    html ||
    `<p class=box>${q.tab === 3 ? "재료 한 개만 부족한 레시피가 없어." : q.tab === 0 ? "보유 재료가 없어. 검색해서 추가해 봐." : "일치하는 재료가 없어."}</p>`;
  updateTotals();
}
let bottleKey = -1;
const alcohol = new Set([0, 1, 5].flatMap((i) => groups[i][1]));

// 기존 매칭 판정 그대로 사용: 허용 대체와 하위 분류를 별도로 재분류하지 않는다.
function stockRecipeGroups(recipes = D) {
  const ready = [], near = [];
  for (const d of recipes.filter(Boolean)) {
    const missing = miss(d);
    if (recipeReady(d)) ready.push(d);
    else if (missing.length === 1) near.push({ d, key: missing[0] });
  }
  return { ready, near };
}
let stockRecipeTab = 0;
function setStockRecipeTab(tab) {
  stockRecipeTab = tab;
  renderStockRecipes();
}
function renderStockRecipes() {
  const host = $("#stockRecipePanel");
  if (!host) return;
  const {ready, near} = stockRecipeGroups();
  const rows = stockRecipeTab ? near : ready.map(d => ({d}));
  const list = rows.map(({d,key}) => `<button class="stockRecipeRow" style="--recipe-match:${matchColor(ingredientMatch(d))}" onclick="openD(${d.i})"><span class="stockRecipeThumb" aria-hidden="true">${art(d)}</span><span class="stockRecipeName">${escapeText(d.n)}<span class="stockFlavorChips">${d.t.map(label => `<span data-flavor="${escapeText(label)}" title="${escapeText(label)}" aria-label="${escapeText(label)}"></span>`).join("")}</span><small>${escapeText(key === undefined ? (typeof miss==="function"&&miss(d).length?"기준 충족 · 부족: "+miss(d).map(k=>items[k]).join(" · "):d.k.map(k => items[k]).join(" · ")) : "부족: " + items[key])}</small></span><span aria-hidden="true">›</span></button>`).join("");
  const scroll = host.querySelector(".stockRecipeList")?.scrollTop || 0;
  host.innerHTML = `<header class="stockRecipeHead"><div><small>MY MENU</small><h2>지금 만들 수 있는 칵테일</h2></div><strong>${ready.length}<small>종</small></strong></header><div class="stockRecipeTabs"><button aria-pressed="${stockRecipeTab===0}" onclick="setStockRecipeTab(0)">제조 가능 <b>${ready.length}</b></button><button aria-pressed="${stockRecipeTab===1}" onclick="setStockRecipeTab(1)">하나만 더 <b>${near.length}</b></button></div><div class="stockRecipeList">${list || '<p class="stockRecipeEmpty">'+(stockRecipeTab ? '재료 하나만 부족한 칵테일이 없어요.' : '재료를 추가하면 제조 가능한 칵테일이 표시돼요.')+'</p>'}</div>`;
  host.querySelectorAll("canvas[data-art]").forEach(paint);
  host.querySelector(".stockRecipeList").scrollTop = scroll;
}
