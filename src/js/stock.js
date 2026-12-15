// 활성 바의 필드는 기존 저장 형식을 유지하고 나머지 바만 별도로 보관한다.
const barFields = [
  "products",
  "shoppingList",
  "bag",
  "layout",
  "room",
  "storage",
  "prices",
  "menuPrices",
  "nick",
];
S.bars ??= [{ name: "내 홈바" }];
S.activeBar ??= 0;
const activeBar = () => S.bars[S.activeBar];
function selectStockBar(index) {
  if (index === S.activeBar || !S.bars[index]) return;
  const next = S.bars[index];
  const current = activeBar();
  current.data = {};
  for (const field of barFields) {
    current.data[field] = S[field];
    S[field] = next.data[field];
  }
  delete next.data;
  S.activeBar = index;
  S.bag ??= [];
  S.nick ??= {};
  S.prices ??= {};
  S.menuPrices ??= {};
}
const baseItemCount = items.length;
const customIcons = [5, 9, 10, 2, 17, 8];
S.customItems ??= [];
function registerIngredient({ name, group, deleted }) {
  const id = items.push(name) - 1;
  if(deleted) return id;
  groups[group][1].push(id);
  if ([0, 1, 5].includes(group)) alcohol.add(id);
  return id;
}
S.customItems.forEach(registerIngredient);
function activeIngredient(k){return !!items[k] && !S.customItems[k-baseItemCount]?.deleted;}
const stockKey = (s) => s.toLowerCase().replace(/\s/g, "");
function stockDialog(title, body) {
  const modal = document.createElement("dialog");
  modal.className = "pricebox stockModal";
  modal.innerHTML = view("components/stock-dialog", { title, body });
  document.body.append(modal);
  modal.onclose = () => modal.remove();
  modal.showModal();
  return modal;
}
function openBars() {
  const modal = stockDialog(
    "바 관리",
    view("views/bars", {
      bars: S.bars
        .map((b, i) =>
          view("components/bar-choice", {
            name: b.name,
            theme:
              presets[(b.data || S).room?.space?.preset]?.name ??
              interiors[interiorOf(b)],
            count: (b.data || S).bag.length,
            index: i,
            active: i === S.activeBar,
          }),
        )
        .join(""),
    }),
  );
  const form = modal.querySelector("form");
  const input = form.elements.barName;
  let editing = -1;
  function commit(i) {
    const old = structuredClone(S);
    if (editing >= 0) S.bars[editing].name = input.value.trim();
    else if (i === S.bars.length)
      S.bars.push({ name: input.value.trim(), data: {} });
    selectStockBar(i);
    if (!save()) {
      S = old;
      return alert("저장 공간을 확인해 주세요. 변경을 취소했어요.");
    }
    modal.close();
    waiting.clear();
    $(".added")?.remove();
    mix = [];
    mixDone = false;
    bagUndo = null;
    go(2);
  }
  modal.querySelectorAll(".barChoice").forEach((row, i) => {
    row.querySelector("button").onclick = () => {
      editing = -1;
      commit(i);
    };
    row.querySelector(".rename").onclick = () => {
      editing = i;
      input.value = S.bars[i].name;
      form.querySelector("button").textContent = "이름 저장";
      input.select();
    };
    row.querySelector(".share").onclick = () => shareStock(i);
    const del=row.querySelector('.deleteBar');del.disabled=S.bars.length===1;
    del.onclick=()=>{if(!confirm(S.bars[i].name+' 홈바와 해당 재고를 삭제할까요?'))return;
      const old=structuredClone(S);if(i===S.activeBar)selectStockBar(i===0?1:0);
      S.bars.splice(i,1);if(S.activeBar>i)S.activeBar--;
      if(!save()){S=old;alert('저장 실패');return;}modal.close();waiting.clear();mix=[];mixDone=false;bagUndo=null;go(2);};
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const key = stockKey(input.value);
    if (
      !key ||
      S.bars.some((b, i) => i !== editing && stockKey(b.name) === key)
    )
      return alert("중복되지 않는 바 이름을 입력해 주세요.");
    commit(editing < 0 ? S.bars.length : S.activeBar);
  };
}
function shareStock(i) {
  const b = S.bars[i],
    data = b.data || S;
  const text = [
    b.name + " · 보유 " + data.bag.length + "종",
    ...data.bag.map((k) => [data.nick?.[k] || items[k], ...(data.products||[]).filter(p=>p.ingredientId===k).map(p=>"  · "+p.name)].join("\n")),
  ].join("\n");
  const modal = stockDialog(
    "재고 목록 공유",
    view("components/share-stock", { text }),
  );
  const box = modal.querySelector("textarea");
  modal.querySelector(".copy").onclick = async (e) => {
    const btn = e.currentTarget;
    box.select();
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "복사 완료";
    } catch {
      btn.textContent = document.execCommand("copy")
        ? "복사 완료"
        : "선택한 글을 복사해 주세요";
    }
  };
  const send = modal.querySelector(".send");
  send.hidden = !navigator.share;
  send.onclick = async () => {
    try {
      await navigator.share({ text });
    } catch (e) {
      if (e.name !== "AbortError") alert("목록을 복사해 주세요.");
    }
  };
}
function newIngredient() {
  const modal = stockDialog(
    "내 재료 만들기",
    view("views/new-ingredient", {
      options: order
        .map((i) => '<option value="' + i + '">' + groups[i][0] + "</option>")
        .join(""),
    }),
  );
  const form = modal.querySelector("form");
  form.elements.title.value = bagSearch.startsWith("/")
    ? ""
    : bagSearch.slice(0, 32);
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = form.elements.title.value.trim(),
      group = +form.elements.group.value;
    if (!name || /[<>&"']/.test(name))
      return alert("재료 이름을 문자와 숫자 위주로 입력해 주세요.");
    if (items.some((n,k) => activeIngredient(k) && stockKey(n) === stockKey(name)))
      return alert("이미 등록된 재료예요. 검색해서 추가해 주세요.");
    const item = { name, group };
    const old = structuredClone(S);
    S.customItems.push(item);
    const k = registerIngredient(item);
    if (!applyBag([...S.bag, k])) {
      S = old;
      items.pop();
      groups[group][1].pop();
      alcohol.delete(k);
      return;
    }
    modal.close();
    if(page===9){render();return;}
    setBagTab(0);
    bagSearch = name;
    $("#bagq").value = name;
    bagList();
  };
}
function stockQuery(search, tab) {
  let reverse = false,
    prefix = "";
  const words = [];
  for (const word of search.toLowerCase().trim().split(/\s+/)) {
    if (word === "/r") reverse = true;
    else if (["/owned", "/missing", "/all"].includes(word))
      tab = ["/owned", "/missing", "/all"].indexOf(word);
    else if (/^\/[a-z가-힣ㄱ-ㅎ]$/.test(word)) prefix = word[1];
    else words.push(word);
  }
  return { tab, reverse, prefix, term: words.join("") };
}
// Search metadata is descriptive only. It must not participate in recipe matching.
function ingredientSearchNames(k) {
  const row = typeof ingredientCatalog !== "undefined" ? ingredientCatalog[k] : null;
  const type = row && typeof ingredientTypes !== "undefined" ? ingredientTypes[row.typeId] : null;
  return [items[k], S.nick?.[k] || "", ...(S.products||[]).filter(p=>p.ingredientId===k).flatMap(p=>[p.name,p.brand,p.barcode]), ...(row?.aliases || []), ...(type ? [type.name] : [])];
}
function stockMatch(k, q) {
  const names = (q.term ? ingredientSearchNames(k) : [items[k], S.nick?.[k] || ""]).map(stockKey);
  return names.some((n) => {
    const initial = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"[
      Math.floor((n.charCodeAt(0) - 44032) / 588)
    ];
    return (
      n.includes(q.term) &&
      (!q.prefix || n.startsWith(q.prefix) || initial === q.prefix)
    );
  });
}
function stockHelp() {
  const modal = stockDialog("재료 검색", view("components/stock-help", {}));
  for (const btn of modal.querySelectorAll(".chip"))
    btn.onclick = () => {
      modal.close();
      bagSearch = btn.textContent;
      $("#bagq").value = bagSearch;
      bagList();
    };
}
function showAllStock() {
  bagTab = 2;
  bagSearch = bagSearch.replace(/\/(owned|missing)\b/gi, "").trim();
  $("#bagq").value = bagSearch;
  bagList();
}
