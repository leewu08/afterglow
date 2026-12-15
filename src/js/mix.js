let mix = [],
  mixMode = 0,
  mixIce = false,
  mixDone = false,
  mixFilter = "",
  mixSaved = false;
const mixModes = ["빌드", "스터", "셰이크"];
const mixUnits = {
  4: "tsp",
  11: "줄기",
  12: "tsp",
  20: "개",
  21: "대시",
  24: "tsp",
  30: "바스푼",
  31: "장",
  33: "꼬집",
  39: "샷",
  62: "대시",
  68: "대시",
  71: "대시",
  72: "방울",
  73: "꼬집",
  74: "꼬집",
  77: "바스푼",
  78: "대시",
  99: "조각",
  104: "tsp",
  115: "조각",
  121: "개",
  126: "바스푼",
  131: "대시",
  132: "방울",
  141: "조각",
  152: "방울",
};
function mixColor(k) {
  const n = items[k];
  return /민트|라임|바질|그린/.test(n)
    ? "#89ea86"
    : /캄파리|베리|레드|로쏘|그레나딘|토마토|타바스코|고추/.test(n)
      ? "#ee355c"
      : /레몬|파인애플|꿀/.test(n)
        ? "#ffe566"
        : /자몽|오렌지|아페롤|패션/.test(n)
          ? "#ff8c3c"
          : /커피|깔루아|콜라|에스프레소/.test(n)
            ? "#783f42"
            : /버번|위스키|골드|다크|코냑|스카치|브랜디|비터스|진저/.test(n)
              ? "#da803a"
              : /크림|난백|우유/.test(n)
                ? "#fff1d9"
                : /비올레트|뮈르/.test(n)
                  ? "#a875ed"
                  : alcohol.has(k)
                    ? "#accdf6"
                    : "#a6f3ec";
}
function mixWeight({ k, a }) {
  return (
    a *
    ({ 샷: 30, tsp: 5, 바스푼: 5, 방울: 0.2, 꼬집: 0.3, 조각: 5 }[
      mixUnits[k]
    ] || 1)
  );
}
function mixHue() {
  let sum = 0,
    rgb = [0, 0, 0];
  for (const m of mix) {
    const col = mixColor(m.k),
      w = mixWeight(m) * (col === "#accdf6" || col === "#a6f3ec" ? 0.22 : 1);
    sum += w;
    rgb.forEach(
      (_, i) => (rgb[i] += w * parseInt(col.slice(1 + i * 2, 3 + i * 2), 16)),
    );
  }
  return "rgb(" + rgb.map((x) => Math.round(x / (sum || 1))).join(",") + ")";
}
function mixRank() {
  return D.map((d) => {
    let rest = [...mix],
      pairs = [];
    for (const k of [...d.k].sort(
      (a, b) => options(d, a).length - options(d, b).length,
    )) {
      let p =
        rest.find((m) => m.k === k) ||
        rest.find((m) => options(d, k).includes(m.k));
      if (p) {
        pairs.push([p, k]);
        rest.splice(rest.indexOf(p), 1);
      }
    }
    const full = !rest.length && pairs.length === d.k.length;
    const liquids = pairs.filter(
      ([m, k]) => typeof d.r[k] === "number" && !mixUnits[m.k],
    );
    const diff =
      liquids.reduce(
        (s, [m, k]) => s + Math.abs(m.a - d.r[k]) / Math.max(m.a, d.r[k]),
        0,
      ) / Math.max(1, liquids.length);
    return {
      d,
      full,
      score: pairs.length / (d.k.length + rest.length) - diff * 0.08,
      exact:
        full &&
        liquids.length === pairs.length &&
        !diff &&
        pairs.every(([m, k]) => m.k === k),
      count: pairs.length,
    };
  }).sort(
    (a, b) =>
      Number(b.full) - Number(a.full) ||
      Number(b.exact) - Number(a.exact) ||
      b.score - a.score,
  )[0];
}
function labAction(n) {
  if (n === 3) mixIce = !mixIce;
  else mixMode = n;
  document.querySelectorAll(".mMethods button").forEach((btn, i) => {
    const on = i === 3 ? mixIce : i === mixMode;
    btn.classList.toggle("lit", on);
    btn.setAttribute("aria-pressed", on);
  });
  const view = $("#mixView");
  $("#mixCaution").hidden = !(
    mixMode === 2 &&
    mix.some((m) =>
      /탄산|콜라|진저에일|진저 비어|샴페인|스파클링|프로세코|소다/.test(
        items[m.k],
      ),
    )
  );
  view.innerHTML = mixGlass();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const svg = view.querySelector("svg");
  if (n === 3) {
    if (!mixIce) return;
    svg.classList.add("iceFall");
    return;
  }
  if (n === 2) {
    svg.classList.add("coverGlass");
    view.insertAdjacentHTML(
      "beforeend",
      `<svg class="labTool" viewBox="0 0 220 186" aria-hidden="true">
  <defs><linearGradient id="steel"><stop stop-color="#756796"/><stop offset=".21" stop-color="#f1fdff"/><stop offset=".35" stop-color="#9fa5ce"/><stop offset=".67" stop-color="#555074"/><stop offset=".9" stop-color="#efbfea"/><stop offset="1" stop-color="#77618f"/></linearGradient></defs>
  <g class="tin51" fill="url(#steel)" stroke="#f8e9ff" stroke-width="1.5">
  <path d="M70 62H150L139 158H81Z"/><path d="M69 57Q70 38 92 32H128Q150 38 151 57V63H69Z"/>
  <rect x="91" y="15" width="38" height="18" rx="4"/><rect x="68" y="55" width="84" height="7" rx="2"/>
  <path d="M76 88H144L140 119H80Z" fill="#302444" stroke="#fe8ac4"/>
  <text x="110" y="110" text-anchor="middle" fill="#77ffec" stroke="none" font-size="18">✦</text></g></svg>`,
    );
  } else if (n === 1) {
    svg.insertAdjacentHTML(
      "beforeend",
      '<g class="spoon51"><path d="M110 9V114" stroke="#eceaff" stroke-width="4"/><path d="M110 12V110" stroke="#a9a3c6" stroke-dasharray="3 4" stroke-width="4"/><ellipse cx="110" cy="122" rx="7" ry="13" fill="#d7daef"/></g>',
    );
    svg.classList.add("swirl51");
  } else {
    svg.classList.add("build51");
    if (mix.length)
      svg.insertAdjacentHTML(
        "beforeend",
        '<path class="pourMix" stroke="' +
          mixColor(mix.at(-1).k) +
          '" stroke-width="5" d="M111 0V' +
          (150 -
            Math.min(
              111,
              18 + mix.reduce((s, m) => s + mixWeight(m), 0) * 0.58,
            )) +
          '"/>',
      );
  }
}
function classic51(h) {
  const d = h.d;
  if (!h.count) return "<p>이 조합과 겹치는 도감 레시피가 없어.</p>";
  return `<section class="classic51 mSide"><b>${h.full ? "도감 원본" : "비슷한 칵테일 참고용"}　/　${d.e}</b>
 <h2>${d.n} 정석 제조법</h2><div class="classicCols">
 <div><strong>01</strong>　재료와 분량
 <div class="classicAmounts">${d.k.map((k) => `<div class=row><span>${recipeLabel(d, k)}</span><b>${d.r[k]}${typeof d.r[k] === "number" ? " ml" : ""}</b></div>`).join("")}</div>
 <p>추천 잔　${d.g[0]}<br>얼음　${d.g[1]}</p></div>
 <div><strong>02</strong>　만드는 순서<ol>${d.g
   .slice(2)
   .map((s) => "<li>" + s + "</li>")
   .join(
     "",
   )}</ol><button class=chip onclick="openD(${d.i});step=0;page=5;render();scrollTo(0,0)">단계별 애니메이션 보기 →</button></div></div></section>`;
}

function mixGlass(drop, hit) {
  const sum = mix.reduce((s, m) => s + mixWeight(m), 0),
    level = sum ? Math.min(111, 18 + sum * 0.58) : 0;
  let y = 150;
  const layers = mix
    .map((m) => {
      let h = (level * mixWeight(m)) / sum;
      y -= h;
      return (
        '<rect x="55" y="' +
        y +
        '" width="110" height="' +
        (h + 0.4) +
        '" fill="' +
        mixColor(m.k) +
        '"/>'
      );
    })
    .join("");
  const c = hit?.exact ? hit.d.c : mixHue();
  return `<svg class="mixCup ${mixDone ? "served m" + mixMode : ""}" viewBox="0 0 220 186" role="img" aria-label="제조 중인 잔">
 <defs><clipPath id="insideMix"><path d="M62 30H158L148 150H72Z"/></clipPath></defs>
 <ellipse cx="110" cy="163" rx="65" ry="8" fill="#100e22"/><ellipse cx="110" cy="161" rx="56" ry="5" fill="#a06aaa"/>
 <path d="M57 28H163L152 158H68Z" stroke="#ddd8ff" stroke-width="3" fill="#a9d9ff22"/>
 <g clip-path="url(#insideMix)">${mixDone ? '<rect x="57" y="' + y + '" width="110" height="' + level + '" fill="' + c + '"/>' : layers}
 ${
   mixIce
     ? [
         [77, 118, 10],
         [114, 116, -12],
         [94, 86, 23],
       ]
         .map(
           ([x, b, r], i) =>
             `<g class="cube51" style="--i:${i}"><rect x="${x}" y="${b - Math.max(0, level - 65) * 0.75}" width="29" height="29" rx="4" fill="#defaff55" stroke="#e4ffffaa" stroke-width="2" transform="rotate(${r} ${x + 14} ${b - Math.max(0, level - 65) * 0.75 + 14})"/></g>`,
         )
         .join("")
     : ""
 }
 ${mixDone && mixMode === 2 ? '<rect x="55" y="' + (y - 6) + '" width="110" height="9" fill="#ffeeda"/>' : ""}</g>
 <path d="M65 36L74 139M151 42L146 99" stroke="#fff9" stroke-width="4"/>
 ${drop != null ? '<path class="pourMix" d="M111 0V' + y + '" stroke="' + mixColor(drop) + '" stroke-width="6"/>' : ""}
 ${mixDone ? '<path d="M136 60L179 6" stroke="#ffd394" stroke-width="3"/><circle cx="161" cy="28" r="12" fill="#fa4671"/><circle cx="157" cy="24" r="3" fill="#ffe6db"/>' : ""}</svg>`;
}
function mixStock() {
  const box = $("#mixStock");
  if (!box) return;
  const keys = S.bag.filter((k) =>
    ((S.nick[k] || "") + items[k])
      .toLowerCase()
      .replaceAll(" ", "")
      .includes(mixFilter.toLowerCase().replaceAll(" ", "")),
  );
  box.innerHTML =
    keys
      .map(
        (k) =>
          `<button class="${mix.some((m) => m.k === k) ? "used" : ""}" onclick="pourMix(${k})">${graphic(k)}<span>${displayItem(k)}</span></button>`,
      )
      .join("") || "<p>일치하는 재료가 없어.</p>";
}
function pourMix(k) {
  if (mixDone || !S.bag.includes(k)) return;
  let m = mix.find((x) => x.k === k);
  if (!m) {
    m = { k, a: 0 };
    mix.push(m);
  }
  m.a = Math.min(
    999,
    m.a + (mixUnits[k] ? 1 : [2, 6, 17, 35].includes(k) ? 15 : 30),
  );
  refreshMix(k);
  $("#mixLines").scrollTop = $("#mixLines").scrollHeight;
}
function adjustMix(i, delta, val) {
  let m = mix[i];
  if (delta === null) mix.splice(i, 1);
  else
    m.a = Math.max(
      0.1,
      Math.min(
        999,
        Math.round((val ? +val : m.a + delta * (mixUnits[m.k] ? 1 : 5)) * 10) /
          10 || 1,
      ),
    );
  refreshMix();
}
function newMix() {
  mix = [];
  mixMode = 0;
  mixIce = false;
  mixDone = false;
  mixSaved = false;
  mixFilter = "";
  render();
  scrollTo(0, 0);
}
function mixFinish() {
  if (mix.length < 2) return;
  mixDone = true;
  mixSaved = false;
  render();
  scrollTo(0, 0);
}
function refreshMix(drop) {
  const b = $("#mixLines"),
    sy = b.scrollTop;
  b.innerHTML =
    mix
      .map(
        ({ k, a }, i) =>
          `<div class=mLine><span style="border-left:3px solid ${mixColor(k)}">${displayItem(k)}</span><button onclick="adjustMix(${i},-1)" ${a <= (mixUnits[k] ? 1 : 5) ? "disabled" : ""}>−</button><input type=number step=".1" min=".1" max="999" aria-label="${displayItem(k)} 분량" value="${a}" oninput="if(this.valueAsNumber>0){mix[${i}].a=Math.max(.1,Math.min(999,Math.round(this.valueAsNumber*10)/10));document.getElementById('mixView').innerHTML=mixGlass()}" onblur="this.value=mix[${i}]?.a||1" ><small>${mixUnits[k] || "ml"}</small><button onclick="adjustMix(${i},1)">＋</button><button aria-label="빼기" onclick="adjustMix(${i},null)">×</button></div>`,
      )
      .join("") || "<p>홈바에서 재료를 눌러 잔에 담아봐.</p>";
  b.scrollTop = sy;
  $("#mixView").innerHTML = mixGlass(drop);
  $("#mixCaution").hidden = !(
    mixMode === 2 &&
    mix.some((m) =>
      /탄산|콜라|진저에일|진저 비어|샴페인|스파클링|프로세코|소다/.test(
        items[m.k],
      ),
    )
  );
  $("#mixGo").disabled = mix.length < 2;
  $("#mixGo").textContent =
    mix.length < 2
      ? "재료 " + (2 - mix.length) + "종 더 넣기"
      : "한 잔 완성하기";
  mixStock();
}
function mixSummary(list) {
  return list
    .map(({ k, a }) => displayItem(k) + " " + a + (mixUnits[k] || "ml"))
    .join(" · ");
}
function saveMix() {
  if (mixSaved) return;
  const title = $("#mixName").value.trim() || $("#mixName").placeholder;
  S.creations ??= [];
  S.creations.unshift({
    title,
    recipe: structuredClone(mix),
    mode: mixMode,
    ice: mixIce,
  });
  save();
  mixSaved = true;
  render();
}
function replayMix(i) {
  const r = S.creations[i];
  if (!r.recipe.every((m) => S.bag.includes(m.k))) return;
  mix = structuredClone(r.recipe);
  mixMode = r.mode;
  mixIce = r.ice;
  mixDone = false;
  mixSaved = false;
  mixFilter = "";
  render();
  scrollTo(0, 0);
}
function mixBook() {
  return S.creations?.length
    ? `<details class=mBook><summary>나의 레시피 · ${S.creations.length}잔</summary>${S.creations
        .map((r, i) => {
          const missing = r.recipe.filter((m) => !S.bag.includes(m.k));
          return `<div class="box"><div class=row><b>${escPrice(r.title)}</b><button class=chip onclick="replayMix(${i})" ${missing.length ? "disabled" : ""}>불러오기</button></div><p>${mixModes[r.mode]} · ${r.ice ? "얼음 있음" : "얼음 없음"}<br>${mixSummary(r.recipe)}</p>${missing.length ? "부족한 재료 · " + missing.map((m) => items[m.k]).join(", ") : ""}<button onclick="if(confirm('이 레시피를 삭제할까?')){S.creations.splice(${i},1);save();render()}">삭제</button></div>`;
        })
        .join("")}</details>`
    : "";
}
function mixResult() {
  const h = mixRank(),
    d = h.d,
    base = mix.find((m) => groups[0][1].includes(m.k)) || mix[0];
  const title = h.exact
    ? d.n
    : h.full
      ? d.n + " 변주"
      : items[base.k] + " " + ["믹스", "블렌드", "클라우드"][mixMode];
  return `<div class="mixBoard resultMix"><div class=mScene>${mixGlass(null, h)}</div><div class=mSide><b>${h.exact ? "도감 발견 · 재료와 계량 일치" : h.full ? "도감과 재료 구성 일치" : "나만의 창작 칵테일"}</b>
 <h2>${title}</h2><p>${mixModes[mixMode]} · ${mixIce ? "얼음 있음" : "얼음 없음"}<br>${mixSummary(mix)}</p>
 ${h.count ? `<button class=chip onclick="openD(${d.i})">${h.full ? "도감에서 확인" : "가장 가까운 레시피"} · ${d.n} ↗</button>` : ""}
 <p>${h.exact ? d.q : h.full ? "분량이나 대체 재료가 원본과 다를 수 있어." : h.count ? d.n + " 재료 " + d.k.length + "종 중 " + h.count + "종이 겹쳐." : "도감에 없는 조합이야."}</p>
 ${h.exact ? "" : mixNotes()}${mixSaved ? "<b>✓ 나의 레시피에 저장했어</b>" : `<div class=row><input id=mixName placeholder="${title}" maxlength=40 aria-label="한 잔의 이름"><button class=primary onclick="saveMix()">저장</button></div>`}
 <div class="row mixAgain"><button class=chip onclick="mixDone=false;render()">분량 조정</button><button class=primary onclick="newMix()">새 잔 만들기</button></div></div></div>${classic51(h)}`;
}
function mixPage() {
  const top =
    '<div class=row><h1>한 잔 만들기</h1><button class=chip onclick="go(2)">내 홈바 ↗</button></div>';
  if (S.bag.length < 2)
    return (
      top +
      '<div class=box><p>내 홈바에 재료를 두 종류 이상 등록하면 시작할 수 있어.</p><button class=primary onclick="go(2);editBag()">재료 고르기</button></div>' +
      mixBook()
    );
  return (
    "<section class=mLab>" +
    top +
    (mixDone
      ? mixResult()
      : `<div class=mixBoard><div class=mSide><div class=mScene id=mixView></div>
 <div class=mMethods>${mixModes.map((n, i) => `<button class="${mixMode === i ? "lit" : ""}" aria-pressed="${mixMode === i}" onclick="labAction(${i})">${n}</button>`).join("")}<button class="${mixIce ? "lit" : ""}" aria-pressed="${mixIce}" onclick="labAction(3)">❄ 얼음</button></div>
 <p id=mixCaution hidden>탄산 재료는 셰이크가 끝난 뒤 잔에 따로 넣어.</p><div id=mixLines></div><div class=row><button class=chip onclick="newMix()">비우기</button><button class=primary id=mixGo onclick="mixFinish()"></button></div></div>
 <div class=mSide><div class=row><b>내 재료 · ${S.bag.length}종</b><input type=search aria-label="보유 재료 찾기" placeholder="재료 찾기" value="${escPrice(mixFilter)}" oninput="mixFilter=this.value;mixStock()"></div><div id=mixStock></div></div></div>`) +
    mixBook() +
    "<p>가상 제조라 보유 재료는 줄지 않아. 색과 장식은 연출이며 도감 비교는 재료와 ml 계량을 기준으로 해. 실제 제조법은 도감에서 확인해.</p></section>"
  );
}
function enterMix() {
  $(".added")?.remove();
  if (mix.some((m) => !S.bag.includes(m.k))) mixDone = false;
  mix = mix.filter((m) => S.bag.includes(m.k));
  if (mix.length < 2) mixDone = false;
  go(7);
}
function mixNotes() {
  const cues = [
    [/라임|레몬|자몽/, "산미"],
    [/민트|바질|샤르트뢰즈/, "허브 향"],
    [/진저|생강|후추|고추|타바스코/, "알싸한 끝맛"],
    [/캄파리|비터스|아페롤/, "쌉쌀한 여운"],
    [/커피|깔루아|에스프레소/, "커피 향"],
    [/꿀|시럽|설탕|넥타/, "단맛"],
    [/크림|우유|난백/, "부드러운 질감"],
    [/파인애플|패션프루트|코코넛/, "열대 과일 향"],
    [/오렌지|트리플섹|쿠앵트로/, "오렌지 향"],
    [/탄산|콜라|진저|샴페인|스파클링|프로세코|소다/, "탄산감"],
    [/버번|위스키|코냑/, "오크 향"],
    [/^진$|드라이 진/, "주니퍼 향"],
  ];
  const notes = new Set();
  for (const m of [...mix].sort((a, b) => mixWeight(b) - mixWeight(a)))
    for (const [re, n] of cues) if (re.test(items[m.k])) notes.add(n);
  return notes.size
    ? "<p><b>예상 특징</b>　" + [...notes].slice(0, 4).join(" · ") + "</p>"
    : "";
}
