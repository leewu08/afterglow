function art(d) {
  return (
    `<div class="art" style="--glow:` +
    d.c +
    `45"><canvas width="110" height="92" data-art="` +
    d.i +
    `"></canvas><span class="num">N° ` +
    String(d.i + 1).padStart(2, "0") +
    `</span></div>`
  );
}
function paint(el) {
  let i = +el.dataset.art,
    d = D[i],
    ctx = el.getContext("2d"),
    r = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    },
    disk = (x, y, a, c) => {
      for (let j = -a; j <= a; j++) {
        let l = Math.floor(Math.sqrt(a * a - j * j));
        r(x - l, y + j, l * 2 + 1, 1, c);
      }
    };
  for (let j = 0; j < 25; j++)
    r((j * 43 + 3) % 110, (j * j * 13 + 17) % 79, 1, 1, "#fff6");
  for (let j = 0; j < 4; j++) r(26 + j * 7, 82 + j, 58 - 14 * j, 1, d.c + "40");
  let rocks = /패션드|록스|뮬 컵/.test(d.g[0]),
    high = /하이볼|줄렙|텀블러|콜린스|티키|내열|허리케인/.test(d.g[0]),
    round = /와인|고블릿/.test(d.g[0]),
    thin = /플루트/.test(d.g[0]),
    stem = !rocks && !high,
    y0 = rocks ? 37 : high ? 15 : thin ? 9 : 20,
    end = stem ? 54 : 79;
  if (stem) {
    r(53, 51, 4, 29, "#b4b5ec");
    r(54, 51, 1, 29, "white");
    r(40, 80, 30, 2, "#978ac8");
    r(45, 79, 20, 1, "#eee");
  }
  for (let y = y0; y <= end; y++) {
    let j = y - y0,
      w = Math.round(
        rocks
          ? 24 - j * 0.09
          : high
            ? 16 - j * 0.04
            : thin
              ? 10 - j * j * 0.004
              : round
                ? 18 + 7 * Math.sin(j * 0.13) - j * 0.24
                : 33 - j * 0.91,
      );
    r(55 - w, y, 2 * w, 1, j < 5 ? "#e3eeff26" : d.c);
    if (j >= 5) {
      r(
        55 - w,
        y,
        2 * w,
        1,
        "#47104a" + (30 + Math.floor(j * 0.95)).toString(16),
      );
      r(55 - w, y, Math.floor(w * 0.38), 1, "#fff2");
    }
    r(55 - w, y, 1, 1, "#ffefff");
    r(54 + w, y, 1, 1, "#b6acf5");
    if (j > 5 && j < 17) r(59 - w, y, 2, 1, "#fffb");
    if (!j || j === 5 || y === end) r(55 - w, y, 2 * w, 1, "#fff9");
  }
  if (high || rocks) r(rocks ? 35 : 41, 80, rocks ? 40 : 28, 2, "#aea9da");
  if (d.n === "데킬라 선라이즈")
    for (let j = 0; j < 28; j++)
      r(42, 50 + j, 26, 1, "rgba(220,20,60," + j / 28 + ")");
  if (d.n === "에스프레소 마티니") {
    r(27, 25, 56, 3, "#e3b484");
    for (let j = 0; j < 3; j++) disk(50 + j * 5, 25 + (j % 2), 2, "#451e1a");
  }
  if ((rocks || high || i === 3) && !d.g[1].includes("없이"))
    for (let j = 0; j < 3; j++) {
      let x = 47 + 9 * (j % 2),
        y = y0 + 8 + j * 9;
      r(x, y, 9, 8, "#fff5");
      r(x, y, 9, 1, "#fff9");
      r(x, y, 1, 7, "#fff9");
    }
  if (i >= 50 && d.k.includes(52)) r(43, y0 + 5, 24, 4, "#ffefd8");
  if (d.v[4])
    for (let j = 0; j < 13; j++)
      r(50 + ((j * 7) % 11), y0 + 7 + ((j * 11) % 30), 1, 2, "#fffc");
  if ([0, 1, 2, 3, 7, 8, 10].includes(i) || /슬라이스|웨지/.test(d.g[4])) {
    let x = high ? 67 : 75,
      y = y0 - 1,
      lime = d.k.includes(2);
    disk(x, y, 10, lime ? "#64c145" : "#ff8b32");
    disk(x, y, 8, "#fff6bd");
    disk(x, y, 7, lime ? "#bcdc50" : "#ffbd44");
    for (let j = -7; j <= 7; j++) {
      r(x + j, y, 1, 1, "#fff9");
      r(x, y + j, 1, 1, "#fff9");
      if (Math.abs(j) < 6) r(x + j, y + j, 1, 1, "#fff9");
    }
  }
  if (i === 1 || d.k.includes(31) || d.k.includes(11)) {
    disk(42, 12, 6, "#469845");
    disk(50, 8, 5, "#9ddd43");
    r(46, 12, 2, 9, "#8ad14a");
  }
  if (!i) for (let j = 0; j < 33; j++) r(23 + j, 18 + (j % 3), 1, 2, "#fff");
}
function city() {
  let ctx = $("#sky").getContext("2d"),
    r = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    },
    seed = 13,
    rnd = (n) => {
      seed = (seed * 16807) % 2147483647;
      return Math.floor((seed / 2147483647) * n);
    },
    g = ctx.createLinearGradient(0, 0, 0, 90);
  ["#221855", "#7947aa", "#ef639f", "#2a194c"].forEach((c, i) =>
    g.addColorStop(i / 3, c),
  );
  r(0, 0, 480, 96, g);
  for (let j = 0; j < 130; j++) r(rnd(480), rnd(46), 1, 1, "#fff8");
  for (let j = -18; j <= 18; j++) {
    let w = Math.floor(Math.sqrt(324 - j * j));
    if (j < 3 || j % 4) r(335 - w, 28 + j, 2 * w, 1, "#ffdbac");
  }
  for (let k = 0; k < 3; k++)
    for (let x = 0; x < 480;) {
      let w = 8 + rnd(19),
        y = 24 + k * 13 + rnd(31) + (Math.abs(x - 330) < 36 ? 19 : 0),
        c = ["#603579", "#38215c", "#191433"][k];
      r(x, y, w, 96, c);
      r(x + 3, y - 4, 4, 4, c);
      r(x + 4, y - 10, 1, 10, c);
      r(x + 4, y - 11, 1, 1, "#ff6186");
      for (let a = x + 2; a < x + w - 2; a += 4)
        for (let b = y + 3; b < 94; b += 5)
          if (rnd(3))
            r(a, b, 2, 2, ["#ff889d", "#8a5ac2", "#46cec9", "#554193"][rnd(4)]);
      x += w + 1;
    }
  r(395, 11, 22, 59, "#17102c");
  r(397, 13, 18, 55, "#ff5fa9");
  r(398, 14, 16, 53, "#421439");
  ctx.font = "bold 13px monospace";
  ctx.fillStyle = "#ffb6e3";
  [..."BAR"].forEach((v, i) => ctx.fillText(v, 402, 29 + i * 16));
  for (let j = 0; j < 3; j++)
    for (let x = 250; x < 480; x++)
      r(
        x,
        Math.floor(4 + j * 3 + 15 * Math.sin((x - 243) / 52)),
        1,
        1,
        "#19112a",
      );
  r(0, 89, 480, 8, "#100e21");
  for (let j = 0; j < 60; j++)
    r(rnd(480), 90 + rnd(6), rnd(14), 1, "#cf65b855");
}
function card(d, note = "") {
  return `<div class=card><button onclick="openD(${d.i})">${art(d)}<div class=info><small>${d.e}</small><h3>${d.n}</h3><p>${d.t.join(" · ")}</p>${statusText(d)}${note ? "<p>" + note + "</p>" : ""}</div></button><button class=heart aria-label="즐겨찾기" onclick="toggle(S.fav,${d.i})">${S.fav.includes(d.i) ? "♥" : "♡"}</button></div>`;
}
function statusText(d) {
  return miss(d).length
    ? "<span class=no>◇ " +
        (miss(d).length === 1
          ? miss(d)[0] === 19 && options(d, 19).length > 1
            ? "버번 또는 라이"
            : items[miss(d)[0]]
          : miss(d).length + "개") +
        " 부족</span>"
    : "<span class=ok>✓ 제작 가능</span>";
}
function draw() {
  $$("canvas[data-art]").forEach(paint);
}
const $$ = (s) => document.querySelectorAll(s);
let baseFilter = "",
  expanded = "";
function positions() {
  return Object.fromEntries([...$$(".rail")].map((r) => [r.id, r.scrollLeft]));
}
function restore(p) {
  for (let r of $$(".rail")) {
    r.scrollLeft = p[r.id] || 0;
    sync(r);
  }
}
function sync(r) {
  r.classList.toggle("canMove", r.scrollWidth > r.clientWidth + 1);
  let [l, u] = r.parentElement.querySelectorAll(".move");
  l.disabled = r.scrollLeft < 2;
  u.disabled = r.scrollWidth - r.clientWidth - r.scrollLeft < 2;
}
window.addEventListener("resize", () => $$(".rail").forEach(sync));
let gesture = null;
document.addEventListener("pointerdown", (e) => {
  gesture = null;
  const r = e.target.closest(".rail");
  if (
    !r ||
    !e.isPrimary ||
    e.pointerType === "touch" ||
    e.button !== 0 ||
    r.scrollWidth <= r.clientWidth + 1
  )
    return;
  gesture = {
    r,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    start: r.scrollLeft,
    active: false,
  };
});
document.addEventListener("pointermove", (e) => {
  const g = gesture;
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x,
    dy = e.clientY - g.y;
  if (!g.active) {
    if (Math.abs(dx) < 6) return;
    if (Math.abs(dx) < Math.abs(dy)) {
      gesture = null;
      return;
    }
    g.active = true;
    g.r.setPointerCapture(g.id);
    g.r.classList.add("drag");
  }
  e.preventDefault();
  g.r.scrollLeft = g.start - dx;
});
function endDrag(e) {
  const g = gesture;
  if (!g || e.pointerId !== g.id) return;
  gesture = null;
  if (!g.active) return;
  const r = g.r,
    delta = r.scrollLeft - g.start;
  const stride = r.children[1].offsetLeft - r.children[0].offsetLeft;
  let dest = r.scrollLeft;
  if (Math.abs(delta) > 18 && Math.abs(delta) < stride / 2)
    dest = g.start + Math.sign(delta) * stride;
  r.classList.remove("drag");
  r.scrollTo({ left: dest, behavior: "smooth" });
  const block = (ev) => {
    if (ev.detail) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  };
  r.addEventListener("click", block, true);
  setTimeout(() => r.removeEventListener("click", block, true), 0);
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  document.addEventListener(type, endDrag);
function moveRail(id, sign) {
  let r = document.getElementById(id);
  r.scrollBy({
    left:
      sign *
      (r.children[1].offsetLeft - r.children[0].offsetLeft) *
      Math.max(
        1,
        Math.floor(r.clientWidth / (r.children[0].offsetWidth + 14)) - 1,
      ),
    behavior: "smooth",
  });
}
const menus = {
  all: ["내 홈바 메뉴", (d) => true],
  ready: ["지금 만들 수 있어요", (d) => !miss(d).length],
  almost: ["재료 하나만 더", (d) => miss(d).length === 1],
  spark: ["탄산이 있는 칵테일", (d) => d.v[4] >= 3],
  lime: ["새콤한 시트러스", (d) => d.v[1] >= 4],
  dessert: [
    "커피와 크림",
    (d) => d.t.includes("커피") || d.t.includes("크리미한"),
  ],
  recent: ["최근 본 칵테일", (d) => S.recent?.includes(d.i)],
};
let menuBase = "",
  menuIds = [],
  menuLeft = 0;
function expand(id) {
  $(".moveNote")?.remove();
  if (id === "almost") {
    go(1);
    tab = 2;
    render();
    return;
  }
  stack.push([page, idx, scrollY, positions()]);
  menuBase = "";
  menuLeft = 0;
  expanded = id;
  page = 6;
  menuIds =
    id === "recent"
      ? [...(S.recent || [])]
      : D.filter(menus[id][1])
          .sort(
            (a, b) => miss(a).length - miss(b).length || score(b) - score(a),
          )
          .map((d) => d.i);
  menuIds = menuIds.filter((i) => D[i] && !miss(D[i]).length);
  render();
  scrollTo(0, 0);
}
const menuKeys = [
  0, 3, 5, 14, 3, 5, 7, 9, 3, 14, 5, 3, 5, 5, 5, 19, 19, 23, 19, 19, 7, 5, 5, 5,
  5, 5, 0, 0, 0, 36, 36, 36, 36, 43, 3, 47, 14, 8, 49, 7, 53, 7, 56, 19, 59, 7,
  63, 63, 65, 67, 5, 36, 5, 76, 79, 29, 26, 5, 5, 86, 87, 90, 7, 36, 0, 94, 95,
  100, 102, 105, 36, 36, 109, 63, 108, 108, 65, 23, 117, 118, 120, 120, 122,
  124, 127, 47, 5, 23, 36, 7, 36, 136, 5, 124, 7, 142, 102, 21, 67, 145, 5, 148,
];
const familyNames = [
  "진",
  "럼",
  "위스키",
  "보드카",
  "데킬라 · 메스칼",
  "코냑",
  "와인 · 샴페인",
  "기타",
];
function family(d) {
  const k = menuKeys[d.i];
  if ([59, 60, 66].includes(d.i)) return "럼";
  return Object.keys(baseKeys).find((n) => baseKeys[n].includes(k)) || "기타";
}
function menuEntry(d) {
  return `<div class=menurow><button class=entry onclick="openD(${d.i})"><canvas data-art="${d.i}" width=110 height=92></canvas><span class=entrytext><span class=entrytitle><strong class=kn>${d.n}</strong><i></i></span><span class=en>${d.e}</span><span class=taste>${d.t.join(" · ")}</span></span></button><button type=button class=sale id="sale${d.i}" aria-label="${d.n} 가격 편집" onclick="editSale(${d.i})">${won(sale(d))}</button></div>`;
}
function menu() {
  menuIds =
    expanded === "recent"
      ? [...(S.recent || [])]
      : D.filter(menus[expanded][1])
          .sort((a, b) => score(b) - score(a))
          .map((d) => d.i);
  menuIds = menuIds.filter((i) => D[i] && !miss(D[i]).length);
  if (menuBase && !menuIds.some((i) => family(D[i]) === menuBase))
    menuBase = "";
  const data = menuIds.map((i) => D[i]).filter((d) => d && !miss(d).length),
    groupsHere = familyNames.filter((n) => data.some((d) => family(d) === n));
  const rows = menuBase ? data.filter((d) => family(d) === menuBase) : data;
  return `<div class=menubar><button onclick="back()">‹　돌아가기</button><span>${menus[expanded][0]}　<b>${rows.length}종</b></span></div>
 <article class=book><div class=mast><div class=orn>✦　 A F T E R G L O W 　✦</div><div class=script>Cocktail Menu</div><div class=orn>◆</div></div>
 <p class=salehint>홈바 메뉴 · 한 잔 기준　/　가격을 눌러 수정</p><div class=genres>${["", ...groupsHere].map((n) => `<button aria-pressed="${menuBase === n}" onclick="pickBase('${n}')">${n || "전체"}</button>`).join("")}</div>
 ${rows.length ? `<div class=entries>${rows.map(menuEntry).join("")}</div>` : `<div class="menunone"><p>필수 재료가 모두 있는 칵테일만 여기에 표시돼.</p><button class=primary onclick="go(2);editBag()">＋ 재료 추가</button></div>`}
 <div class=orn>✦</div><button class=toplink onclick="window.scrollTo(0,0)">메뉴판 맨 위로 ↑</button></article>`;
}
function pickBase(n) {
  menuLeft = $(".genres").scrollLeft;
  menuBase = n;
  render();
  scrollTo(0, 0);
  $(".genres [aria-pressed=true]").scrollIntoView({
    block: "nearest",
    inline: "nearest",
  });
}
function shelf(id, title, arr) {
  if (!arr.length || (expanded && expanded !== id)) return "";
  let all = expanded === id;
  return `<section class=shelf id="s${id}"><div class=row><h2>${title} <small>${arr.length}</small></h2><div class=row><button class=chip onclick="expand('${id}')">${id === "almost" ? "도감 보기" : "전체 보기"}</button>${all ? "" : [-1, 1].map((x, j) => `<button class=move aria-label="${title} ${j ? "다음" : "이전"}" onclick="moveRail('${id}',${x})">${j ? "›" : "‹"}</button>`).join("")}</div></div><div id="${id}" class="${all ? "grid" : "rail"}" ${all ? "" : 'tabindex="0" onscroll="sync(this)"'}>${arr.map((d) => card(d, id === "ready" ? reason(d) : "")).join("")}</div></section>`;
}
function list() {
  let q = query.trim().toLowerCase().replaceAll(" ", ""),
    arr = D.filter((d) =>
      [
        d.n,
        d.e,
        d.slug.replaceAll("-", ""),
        ...d.t,
        ...d.k.map((k) => items[k]),
      ]
        .join("")
        .toLowerCase()
        .replaceAll(" ", "")
        .includes(q),
    );
  if (page === 0)
    arr = arr.sort(
      (a, b) => miss(a).length - miss(b).length || score(b) - score(a),
    );
  if (page === 1)
    arr = arr
      .filter((d) => !series || d.series === series)
      .filter(
        (d) => !baseFilter || baseKeys[baseFilter].some((k) => d.k.includes(k)),
      )
      .filter(
        (d) =>
          [
            true,
            !miss(d).length,
            miss(d).length === 1,
            d.v[4] >= 3,
            d.v[1] >= 4,
            d.v[2] >= 3,
          ][tab],
      );
  if (page === 3)
    arr = arr.filter(
      (d) => [S.fav.includes(d.i), !!S.ratings[d.i], S.log.includes(d.i)][tab],
    );
  if (page === 0 && !q) {
    const home = $("#list");
    home.className = "";
    const ready = arr.filter((d) => !miss(d).length);
    home.innerHTML =
      shelf(
        "ready",
        "지금 만들 수 있어요",
        arr.filter((d) => !miss(d).length),
      ) +
      shelf(
        "almost",
        "재료 하나만 더",
        arr.filter((d) => miss(d).length === 1),
      ) +
      shelf(
        "spark",
        "탄산이 있는 칵테일",
        ready.filter((d) => d.v[4] >= 3),
      ) +
      shelf(
        "lime",
        "새콤한 시트러스",
        ready.filter((d) => d.v[1] >= 4),
      ) +
      shelf(
        "dessert",
        "커피와 크림",
        ready.filter((d) => d.t.includes("커피") || d.t.includes("크리미한")),
      ) +
      shelf(
        "recent",
        "최근 본 칵테일",
        (S.recent || []).map((i) => D[i]).filter((d) => d && !miss(d).length),
      );
    if (!arr.some((d) => !miss(d).length) && !expanded)
      home.insertAdjacentHTML(
        "afterbegin",
        '<div class=box><b>내 홈바를 채워봐.</b><p>재료만 고르면 만들 수 있는 칵테일이 메뉴판에 나타나. 가격은 나중에 입력해도 돼.</p><button class=chip onclick="go(2);editBag()">＋ 재료 추가</button></div>',
      );
    draw();
    $$(".rail").forEach(sync);
    return;
  }
  $("#list").className = "grid";
  $("#list").innerHTML =
    arr.map((d) => card(d, page === 0 ? reason(d) : "")).join("") ||
    "<p>해당하는 칵테일이 없어.</p>";
  draw();
}
const baseKeys = {
  진: [5, 63, 65, 67],
  럼: [3],
  위스키: [19, 23, 49],
  보드카: [36, 43],
  "데킬라 · 메스칼": [0, 59],
  코냑: [7],
  "와인 · 샴페인": [14, 29, 56],
};
for (let k = 69; k < items.length; k++) {
  let n = items[k];
  if (n.endsWith("럼")) baseKeys["럼"].push(k);
  if (/스카치|위스키|라가불린/.test(n)) baseKeys["위스키"].push(k);
  if (n.includes("보드카")) baseKeys["보드카"].push(k);
  if (/메스칼|데킬라/.test(n)) baseKeys["데킬라 · 메스칼"].push(k);
  if (/와인|셰리|친자노|릴레/.test(n)) baseKeys["와인 · 샴페인"].push(k);
}
let series = "";
function library() {
  let count = D.filter((d) => !miss(d).length).length;
  if (page === 0)
    return `<div class=hero><canvas id=sky width=480 height=96></canvas><span class=label>MY HOME BAR　/　01</span><h1>지금 만들 수 있는 칵테일 <b>${count}종</b></h1><button class=primary onclick="go(2)">내 재료 ${S.bag.length}개 관리　→</button></div><div class=homeSearch><input id=q placeholder="⌕　이름, 재료, 향으로 검색" oninput="expanded='';query=this.value;window.list()"><small>카드를 좌우로 드래그　/　별점과 하트로 맞춤 추천</small><button class=menuopen onclick="expand('all')">내 메뉴판 ${count}종</button></div><div id=list></div>`;
  return (
    (page === 1
      ? "<h1>칵테일 도감 <b>" +
        D.length +
        '종</b></h1><select id=series class=chip onchange="series=this.value;list()"><option value="">IBA 전체 분류</option><option>The unforgettables</option><option>Contemporary Classics</option><option>New Era</option></select>'
      : "<h1>내 기록</h1>") +
    `<div class=tools><div class=chips>${(page === 1 ? ["전체", "제작 가능", "1개 부족", "탄산", "새콤한", "쌉쌀한"] : page === 3 ? ["즐겨찾기", "평가한 술", "만들어 본 술"] : []).map((t, i) => `<button class="chip ${tab === i ? "on" : ""}" onclick="tab=${i};render()">${t}</button>`).join("")}</div><input id=q placeholder="⌕　이름, 재료, 향으로 검색" oninput="query=this.value;window.list()"></div>${page === 0 ? "<p>재료가 갖춰진 순서로 보여줘. 같은 조건에선 별점과 하트를 반영해.</p>" : ""}${page === 1 ? `<div class=chips style="margin-bottom:18px">${["", ...Object.keys(baseKeys)].map((k) => `<button class="chip ${k === baseFilter ? "on" : ""}" onclick="baseFilter='${k}';render()">${k || "모든 기주"}</button>`).join("")}</div>` : ""}<div class=grid id=list></div>`
  );
}
