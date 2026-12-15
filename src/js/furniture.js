function lowerBar() {
  if (draft)
    return "<p class=pricehelp>편집을 완료하면 냉장고와 수납장이 다시 보여.</p>";
  const cold = storedIn("fridge").length,
    dry = storedIn("pantry").length,
    count = available(S.bag);
  return `<div class="lowerBar">
 <div class="barTop">
 <svg viewBox="0 0 360 30" shape-rendering="crispEdges">
 <path fill="#170f27" d="M0 22h360v8H0z"/><path fill="#a16077" d="M1 20h358v5H1z"/><path fill="#ffd1b6" d="M2 20h356v1H2z"/><path fill="#633450" d="M2 23h356v4H2z"/>
 <path fill="#462645" d="M11 17h42v3H11zM14 14h37v3H14z"/><path fill="#ffe09e" d="M14 15h35v1H14zM11 18h39v1H11z"/>
 <path fill="#bfcbe5" d="M275 6h16v5h-1v5h-1v4h-12v-4h-1v-5h-1zM277 4h12v2h-12zM280 0h6v4h-6z"/>
 <path fill="#695885" d="M285 7h5v4h-1v5h-1v4h-3zM280 3h6v1h-6zM275 8h16v1h-16z"/>
 <path fill="#fff6d3" d="M278 7h2v11h-2zM281 1h2v2h-2z"/>
 <path fill="#d38961" d="M294 10h10v2h-2v2h-1v3h2v3h-8v-3h2v-3h-1v-2h-2z"/>
 <path fill="#ffdd90" d="M294 10h10v1h-10zM295 19h8v1h-8z"/>
 <path fill="#405176" d="M310 13h32v7h-32zM313 10h26v3h-26z"/>
 <path fill="#73e6cd" d="M311 13h30v2h-30zM314 10h24v1h-24z"/>
 </svg>${inRoom() ? '<button onclick="enterMix()">자유 제조</button>' : ""}</div>
 <div class="under">
 <button class="iceDoor" data-drop="fridge" aria-haspopup="dialog" aria-label="냉장고 열기 · ${cold}종" onclick="openStorage('fridge')">
 <i class="iceUnit">✳</i><span class="grip"></span><span class="iceRead">${String(cold).padStart(2, "0")}</span>
 <span class="unitLabel">냉장고</span><i class="vents"></i></button>
 <button class="woodDoor" data-drop="pantry" aria-haspopup="dialog" aria-label="수납장 열기 · ${dry}종" onclick="openStorage('pantry')">
 <i></i><i></i><span class="unitLabel">수납장 <b>${dry}</b></span></button>
 <button class="slate" aria-label="내 메뉴판 · 제작 가능 ${count}종" onclick="expand('all')">
 <svg viewBox="0 0 44 22" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#ff89be" d="M10 3h24v2H10zM12 5h20v2H12zM14 7h16v2H14zM16 9h12v2H16zM18 11h8v2h-8zM21 13h2v6h-2zM16 19h12v2H16z"/>
 <path fill="#fff3d2" d="M10 3h24v1H10zM13 5h2v2h-2zM15 7h2v2h-2zM5 8h2v6H5zM3 10h6v2H3zM37 13h2v4h-2zM36 14h4v2h-4z"/>
 <path fill="#96ecab" d="M29 0h6v2h-6zM27 2h10v3H27zM29 5h6v2h-6z"/></svg>
 <span>내 메뉴판</span><small>제작 가능 <b>${count}</b>종</small></button>
 </div></div>`;
}
function openStorage(zone, focusKey) {
  $(".moveNote")?.remove();
  const modal = document.createElement("dialog"),
    title = storageNames[zone],
    keys = storedIn(zone);
  modal.className = "storeView " + zone;
  modal.setAttribute("aria-label", title);
  const extra = keys.filter((k) => defaultStore(k) !== zone);
  const sections =
    zone === "fridge"
      ? cooler(keys)
      : [["직접 옮긴 재료", extra], ...storageSections[zone]]
          .map(([name, ids]) => {
            const owned = ids.filter((k) => keys.includes(k));
            if (!owned.length) return "";
            return `<section><h3>${name}</h3><div class="storeGrid">${owned
              .map(
                (k) =>
                  `<button data-item="${k}" aria-pressed="false" onclick="inspectStored(this)">${graphic(k)}<span>${displayItem(k)}</span></button>`,
              )
              .join("")}</div></section>`;
          })
          .join("");
  modal.innerHTML = `<div class="storeHead"><b>${title} <em>${keys.length}종</em></b><button aria-label="닫기" class="chip" autofocus onclick="this.closest('dialog').close()">닫기 ✕</button></div>
 <div class="storeBody"><div class="storeLight"></div>${sections || `<div class="vacant"><b>${title}${zone === "fridge" ? "가" : "이"} 비어 있어.</b><p>${zone === "fridge" ? "과일, 주스, 크림" : "설탕, 소금, 향신료"} 등을 추가하면 여기에 보여.</p></div>`}</div>
 <div class="storeFoot"><span>길게 눌러 옮기기</span><button class="chip" onclick="this.closest('dialog').close();editStorage('${zone}')">＋ 재료 추가</button></div>`;
  modal.onclose = () => {
    if (carry?.modal === modal) stopCarry();
    modal.remove();
  };
  modal.onclick = (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        modal.close();
    }
  };
  document.body.append(modal);
  modal.showModal();
  if (focusKey !== undefined) {
    const btn = modal.querySelector('[data-item="' + focusKey + '"]');
    if (btn) {
      inspectStored(btn);
      btn.focus({ preventScroll: true });
    }
  }
}
function inspectStored(btn) {
  const modal = btn.closest("dialog"),
    k = +btn.dataset.item,
    on = btn.getAttribute("aria-pressed") === "true";
  modal.querySelector(".storeInfo")?.remove();
  modal
    .querySelectorAll("[data-item]")
    .forEach((b) => b.setAttribute("aria-pressed", "false"));
  if (on) return;
  btn.setAttribute("aria-pressed", "true");
  const info = document.createElement("div");
  info.className = "storeInfo";
  info.innerHTML = `<div class=row><b>${displayItem(k)}${S.nick[k] ? " · " + items[k] : ""}</b><button class=chip onclick="this.closest('dialog').close();renameProduct(${k})">제품명</button></div>
 ${moveChoices(k)}<button class=rackcost onclick="this.closest('dialog').close();moneyDialog(${k})">${costLine(k)}<span class=chip>구매가 편집</span></button>
 ${
   relatedDrinks(k)
     .map(
       (d) =>
         `<button class="row line wide" onclick="this.closest('dialog').close();openD(${d.i})">${d.n}${statusText(d)}</button>`,
     )
     .join("") || "<p>관련 레시피가 없어.</p>"
 }`;
  const peers = [
    ...btn.parentElement.querySelectorAll(":scope > [data-item],:scope > i"),
  ];
  const cols = getComputedStyle(btn.parentElement).gridTemplateColumns.split(
    " ",
  ).length;
  peers[
    Math.min(peers.length, Math.ceil((peers.indexOf(btn) + 1) / cols) * cols) -
      1
  ].after(info);

  const body = modal.querySelector(".storeBody");
  body.scrollTop +=
    btn.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
}
function editStorage(zone) {
  editBag(zone);
  opened = new Set(
    groups.flatMap(([, ids], i) =>
      ids.some((k) => storeOf(k) === zone) ? [i] : [],
    ),
  );
  bagList();
  $("#bags").scrollIntoView({ block: "start" });
}
function relatedDrinks(k) {
  return D.filter((d) => d.k.some((id) => options(d, id).includes(k))).sort(
    (a, b) => miss(a).length - miss(b).length,
  );
}
