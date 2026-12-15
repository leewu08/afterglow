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
          amt = portion(d.r[k]);
        return view("components/ingredient", {
          state: ok ? "have" : "",
          recipeId: d.i,
          itemId: k,
          icon: graphic(ok ? owned : k),
          label: recipeLabel(d, k)+(ingredientRole(d,k)==="main"?"":ingredientRole(d,k)==="garnish"?" (장식)":" (선택)"),
          amount: amt,
          replacement: ok && owned !== k ? " · " + items[owned] + " 보유" : "",
          action: ok ? "✓ 보유" : alt ? "＋ 선택" : "＋ 추가",
        }) + (!ok ? `<button class="shopRecipeAdd" onclick="shopAdd(${k})">구매 목록 +</button>` : "");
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
  mod.innerHTML = view("components/add-dialog", {
    name: items[k],
    choices: opt
      .map(
        (x) =>
          `<button class=ingredient data-key="${x}">${graphic(x)}<span class=iname>${items[x]}</span><span class=addmark>${S.bag.includes(x) ? "보유 해제" : "＋ 추가"}</span></button>`,
      )
      .join(""),
  });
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
  modal.innerHTML = view("components/sale-dialog", {
    name: d.n,
    estimate: won(house[id] * 1000),
    price: sale(d),
  });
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
  return view("views/detail", {
    journal: journal(d.i),
    servings,
    unit: S.unit === "oz" ? "oz" : S.unit === "original" ? "원본" : "ml",
    match: ingredientMatch(d),
    steps: d.g
      .slice(2)
      .map((t) => "<li>" + escapeText(t) + "</li>")
      .join(""),
    art: art(d),
    description: d.q,
    stars: [1, 2, 3, 4, 5]
      .map((i) =>
        view("components/rating-star", {
          active: S.ratings[idx] >= i ? "lit" : "",
          score: i,
        }),
      )
      .join(""),
    english: d.e.toUpperCase(),
    status: statusText(d),
    series: (d.custom ? "" : "IBA · ") + d.series,
    name: d.n,
    tags: d.t.map((label) => view("components/flavor-tag", { label })).join(""),
    taste: names
      .map((n, j) =>
        view("components/taste-meter", {
          label: n,
          percent: d.v[j] * 20,
          score: d.v[j],
        }),
      )
      .join(""),
    ingredients: ingredients(d),
    glass: d.g[0],
    ice: d.g[1],
    sourceLink: originalRecipes[d.source ?? d.i] ? `<a href="https://iba-world.com/iba-cocktail/${escapeText(originalRecipes[d.source ?? d.i].slug)}/" target="_blank" rel="noopener">IBA 원문 ↗</a>` : "사용자 레시피",
    similar: matches(d)
      .slice(0, 4)
      .map((a) =>
        card(
          a,
          (shared(d.t, a.t).join(" · ") || "비슷한 맛의 균형") +
            " / " +
            (items[menuKeys[a.i]] || "기타"),
        ),
      )
      .join(""),
  });
}
