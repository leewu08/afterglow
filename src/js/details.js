function recipeLabel(d, k) {
  return (
    items[k] +
    ([2, 6, 16].includes(k) && !["카이피리냐", "셰리 코블러"].includes(d.n)
      ? " 생즙"
      : "")
  );
}
function ingredients(d) {
  return (
    "<div class=recipeItems>" +
    d.k
      .map((k) => {
        const opt = options(d, k),
          owned = opt.find((x) => S.bag.includes(x)),
          ok = owned !== undefined;
        const alt = opt.length > 1 && !ok,
          amt = d.r[k] + (typeof d.r[k] === "number" ? " ml" : "");
        return `<button class="ingredient ${ok ? "have" : ""}" onclick="fromRecipe(${d.i},${k})">${graphic(ok ? owned : k)}<span class=iname>${recipeLabel(d, k)}<small>${amt}${ok && owned !== k ? " · " + items[owned] + " 보유" : ""}</small></span><span class=addmark>${ok ? "✓ 보유" : alt ? "＋ 선택" : "＋ 추가"}</span></button>`;
      })
      .join("") +
    "</div>"
  );
}
function fromRecipe(i, k) {
  const opt = options(D[i], k),
    held = opt.find((x) => S.bag.includes(x));
  if (opt.length === 1 && held === undefined) return recipeUpdate(k, true);
  const mod = document.createElement("dialog");
  mod.className = "pricebox choose";
  mod.innerHTML = `<div class=row><b>내 홈바</b><button onclick="this.closest('dialog').close()">닫기</button></div><h2>${items[k]}</h2><p>실제로 갖고 있는 재료를 선택해. 가격은 나중에 입력해도 돼.</p>${opt.map((x) => `<button class=ingredient data-key="${x}">${graphic(x)}<span class=iname>${items[x]}</span><span class=addmark>${S.bag.includes(x) ? "보유 해제" : "＋ 추가"}</span></button>`).join("")}`;
  document.body.append(mod);
  mod.onclose = () => mod.remove();
  mod.querySelectorAll("[data-key]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const x = +btn.dataset.key;
        mod.close();
        recipeUpdate(x, !S.bag.includes(x));
      }),
  );
  mod.showModal();
}
function recipeUpdate(k, yes) {
  const y = scrollY;
  applyBag(yes ? [...S.bag, k] : S.bag.filter((v) => v !== k));
  if (page === 4) render();
  else $(".recipeItems").outerHTML = ingredients(D[idx]);
  scrollTo(0, y);
  if (yes) return;
  $(".added")?.remove();
  const toast = document.createElement("div");
  toast.className = "added";
  toast.setAttribute("role", "status");
  toast.textContent =
    items[k] +
    (yes ? " 추가됨" : " 해제됨") +
    " · 제작 가능 " +
    available(S.bag) +
    "종";
  document.body.append(toast);
  setTimeout(() => toast.remove(), 1800);
}
const house = [
  15, 15, 14, 14, 14, 14, 16, 13, 12, 12, 13, 16, 16, 15, 14, 17, 16, 17, 15,
  16, 15, 18, 14, 19, 17, 16, 16, 15, 14, 12, 16, 14, 13, 15, 14, 15, 14, 13,
  17, 16, 15, 16, 12, 18, 18, 19, 16, 15, 16, 16, 17, 15, 16, 18, 16, 20, 19,
  16, 18, 15, 17, 13, 16, 15, 18, 16, 21, 18, 15, 17, 14, 14, 18, 17, 15, 17,
  16, 17, 19, 19, 18, 16, 15, 20, 16, 17, 20, 18, 16, 18, 14, 17, 18, 17, 16,
  20, 17, 18, 17, 17, 17, 21,
];
S.menuPrices ??= {};
const sale = (d) => S.menuPrices[d.slug] ?? house[d.i] * 1000;
function editSale(id) {
  const d = D[id],
    modal = document.createElement("dialog");
  modal.className = "pricebox";
  modal.innerHTML = `<form><div class=row><span class=label>AFTERGLOW · MENU</span><button type=button onclick="this.closest('dialog').close()">닫기</button></div><h2>${d.n}</h2><p>홈바 놀이용 기본 가격은 ${won(house[id] * 1000)}이야. 원가와 별도로 저장돼.</p><label>한 잔 가격 (원)<input name=cost type=number min=0 max=9999999 required inputmode=numeric value="${sale(d)}"></label><div class="row line"><button type=button class=chip>기본값 복원</button><button class=primary>저장</button></div></form>`;
  document.body.append(modal);
  modal.onclose = () => modal.remove();
  function done() {
    save();
    modal.close();
    document.getElementById("sale" + id).textContent = won(sale(d));
  }
  modal.querySelector(".chip").onclick = () => {
    delete S.menuPrices[d.slug];
    done();
  };
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    S.menuPrices[d.slug] = Number(e.target.elements.cost.value);
    done();
  };
  modal.showModal();
}
function detail(d) {
  return `<div class=row><button onclick="back()">← 이전</button><button class=chip onclick="toggle(S.fav,idx)">${S.fav.includes(idx) ? "♥ 저장됨" : "♡ 즐겨찾기"}</button></div><div class=detail><section>${art(d)}<div class=quote><span class=label>BARTENDER'S NOTE</span><br>${d.q}</div>
<div class=box>내 취향 평가<div class=row><div>${[1, 2, 3, 4, 5].map((i) => `<button class="star ${S.ratings[idx] >= i ? "lit" : ""}" aria-label="${i}점" onclick="S.ratings[idx]=${i};save();render()">★</button>`).join("")}</div><button class=chip onclick="delete S.ratings[idx];save();render()">지우기</button></div><small>별점이 홈 추천에 바로 반영돼.</small></div></section>
<section><div class=row><span class=label>${d.e.toUpperCase()}</span>${statusText(d)}</div><small>IBA · ${d.series}</small><h1>${d.n}</h1><p>#${d.t.join("　#")}</p>${names.map((n, j) => `<div class=row style="margin:6px 0;font-size:13px">${n}<div class=bar><div style="background:#74dece;width:${d.v[j] * 20}%"></div></div>${d.v[j]}/5</div>`).join("")}<h2>한 잔 분량</h2><small>재료를 누르면 내 홈바에 등록할 수 있어.</small>${ingredients(d)}<p>${d.g[0]} · ${d.g[1]}</p><button class="primary wide" onclick="page=5;step=0;render();scrollTo(0,0)">단계별 제조법 보기　→</button><p><a href="https://iba-world.com/iba-cocktail/${d.slug}/" target=_blank rel=noopener>IBA 원문 ↗</a>　풍미·얼음은 앱의 제안이야. 선택 재료는 생략할 수 있어.</p></section></div><h2>비슷한 칵테일</h2><div class=grid>${matches(
    d,
  )
    .slice(0, 4)
    .map((a) =>
      card(
        a,
        (shared(d.t, a.t).join(" · ") || "비슷한 맛의 균형") +
          " / " +
          items[menuKeys[a.i]],
      ),
    )
    .join("")}</div>`;
}
