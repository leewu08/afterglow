// v0.6.1–2 · 보관 구역은 보유 목록에서 파생한다. 판정에는 전체 S.bag를 쓴다.
const storageSections = {
  fridge: [
    ["과일과 허브", [2, 6, 16, 115, 11, 31, 99, 141]],
    ["주스와 퓌레", [41, 42, 46, 70, 123, 48, 98]],
    ["탄산과 음료", [10, 13, 22, 25, 34, 40]],
    ["크림과 달걀", [45, 52, 83, 128]],
  ],
  pantry: [
    ["설탕과 꿀", [4, 12, 20, 24, 104, 126, 80, 114, 146]],
    ["소금과 향신료", [33, 73, 74, 121, 132, 131]],
    ["소스와 커피", [71, 72, 39, 103]],
  ],
};
const storageNames = { shelf: "진열장", fridge: "냉장고", pantry: "수납장" };
const storageMap = new Map();
for (const [zone, sections] of Object.entries(storageSections)) {
  for (const [, keys] of sections)
    for (const k of keys) storageMap.set(k, zone);
}
// 개인별 위치만 저장하고, 보유 여부와 레시피 판정은 기존 S.bag를 사용한다.
function storeOf(k) {
  const zone = S.storage?.[k];
  return ["shelf", "fridge", "pantry"].includes(zone) ? zone : defaultStore(k);
}
function otherStores(k) {
  return Object.keys(storageNames).filter((z) => z !== storeOf(k));
}
function moveChoices(k) {
  return view("components/move-choices", {
    buttons: otherStores(k)
      .map(
        (z) =>
          `<button class="chip" onclick="transfer(${k},'${z}')">${storageNames[z]} →</button>`,
      )
      .join(""),
  });
}
function transfer(k, to, undo = false) {
  if (
    page !== 2 ||
    layout ||
    draft ||
    !S.bag.includes(k) ||
    !otherStores(k).includes(to)
  )
    return;
  const from = storeOf(k);
  $(".storeView[open]")?.close();
  S.storage ??= {};
  if (to === defaultStore(k)) delete S.storage[k];
  else S.storage[k] = to;
  if (S.room) {
    // 이전 자리를 다른 물건이 차지했거나 선반 높이를 줄였다면 빈 자리로 복귀.
    if (to === "shelf") {
      const old = S.room.parts.find((p) => p.type === "stock" && p.k === k);
      if (
        old &&
        (old.y + old.h > S.room.height ||
          S.room.parts.some(
            (o) =>
              o !== old &&
              o.type !== "board" &&
              (o.type !== "stock" || storeOf(o.k) === "shelf") &&
              o.x < old.x + old.w &&
              o.x + o.w > old.x &&
              o.y < old.y + old.h &&
              o.y + o.h > old.y,
          ))
      )
        S.room.parts = S.room.parts.filter((p) => p !== old);
    }
    S.room = keepPositions(roomData());
  }
  bottleKey = -1;
  waiting.delete(k);
  save();
  rack();
  document.querySelectorAll(".moveNote,.added").forEach((n) => n.remove());
  const note = document.createElement("div");
  note.className = "moveNote";
  note.setAttribute("role", "status");
  note.innerHTML = `${graphic(k)}<span>${displayItem(k)}<small>${storageNames[from]} → ${storageNames[to]}</small></span>${undo ? "" : "<button class=chip>실행 취소</button>"}`;
  const button = note.querySelector("button");
  if (button)
    button.onclick = () => {
      note.remove();
      if (storeOf(k) === to) transfer(k, from, true);
    };
  document.body.append(note);
  setTimeout(() => note.remove(), undo ? 2000 : 5500);
}

// 마우스는 이동 거리, 터치는 길게 누르기로 일반 탭 및 스크롤과 구별한다.
let carry = null;
function startCarry(el, x, y, id, touch) {
  if (carry || page !== 2 || layout || draft || !el) return;
  const k = Number(el.dataset.slot ?? el.dataset.item);
  if (!S.bag.includes(k)) return;
  carry = { k, el, x, y, id, touch, modal: el.closest(".storeView") };
  if (touch) carry.timer = setTimeout(showCarry, 330);
}
function showCarry() {
  const d = carry;
  if (!d || d.layer) return;
  if (!d.el.isConnected || page !== 2 || draft || layout) return stopCarry();
  $(".moveNote")?.remove();
  const layer = (d.layer = document.createElement("div"));
  layer.className = "carryLayer";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = view("components/carry-tray", {
    position: d.y > innerHeight * 0.66 ? "high" : "",
    name: items[d.k],
    targets: otherStores(d.k)
      .map((z) => `<span data-drop="${z}">${storageNames[z]}</span>`)
      .join(""),
    icon: graphic(d.k),
  });
  (d.modal || document.body).append(layer);
  d.el.classList.add("inTransit");
  d.ghost = layer.querySelector(".carryGhost");
  d.targets = [...layer.querySelectorAll("[data-drop]")];
  if (!d.modal) {
    const tray = layer.querySelector(".carryTray"),
      r = tray.getBoundingClientRect();
    const overlaps = [
      ...document.querySelectorAll(".backWall [data-drop]"),
    ].some((el) => {
      const bar = el.getBoundingClientRect();
      return (
        bar.top < r.bottom &&
        bar.bottom > r.top &&
        bar.right > r.left &&
        bar.left < r.right
      );
    });
    if (overlaps) tray.classList.add("high");
    d.targets.push(...document.querySelectorAll(".backWall [data-drop]"));
  }
  for (const node of d.targets) node.classList.add("dropReady");
  positionCarry(d.x, d.y);
}
function positionCarry(x, y) {
  const d = carry;
  if (!d.layer) {
    if (Math.hypot(x - d.x, y - d.y) < 7) return;
    if (d.touch) return stopCarry();
    d.el.setPointerCapture(d.id);
    showCarry();
    if (!carry) return;
  }
  d.ghost.style.transform =
    "translate(" +
    Math.round(x - 28) +
    "px," +
    Math.round(y < 72 ? y + 9 : y - 69) +
    "px)";
  d.to = null;
  for (const node of d.targets) {
    const r = node.getBoundingClientRect();
    if (x >= r.left && x < r.right && y >= r.top && y < r.bottom) {
      if (
        node.closest(".backWall") &&
        !node.contains(document.elementFromPoint(x, y))
      )
        continue;
      d.to = node.dataset.drop;
      break;
    }
  }
  for (const node of d.targets)
    node.classList.toggle("dropOver", d.to === node.dataset.drop);
}
function stopCarry() {
  const d = carry;
  if (!d) return;
  carry = null;
  clearTimeout(d.timer);
  d.layer?.remove();
  d.el.classList.remove("inTransit");
  for (const node of d.targets || [])
    node.classList.remove("dropReady", "dropOver");
  if (d.layer) {
    // 취소하거나 같은 곳에 놓았을 때 기존 상세 화면이 열리지 않도록 한다.
    const block = (e) => {
      if (e.detail && d.el.contains(e.target)) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    };
    document.addEventListener("click", block, true);
    setTimeout(() => document.removeEventListener("click", block, true), 420);
  }
}
function finishCarry(x, y) {
  const d = carry;
  if (d.layer) positionCarry(x, y);
  stopCarry();
  if (d.to) transfer(d.k, d.to);
}
function carrySource(e) {
  return e.target.closest(
    ".barScene .thing[data-slot],.barScene .studioObject[data-slot],.storeGrid [data-item]",
  );
}
document.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" && e.isPrimary && e.button === 0)
    startCarry(carrySource(e), e.clientX, e.clientY, e.pointerId, false);
});
document.addEventListener("pointermove", (e) => {
  if (carry && !carry.touch && carry.id === e.pointerId)
    positionCarry(e.clientX, e.clientY);
});
document.addEventListener("pointerup", (e) => {
  if (carry && !carry.touch && carry.id === e.pointerId)
    finishCarry(e.clientX, e.clientY);
});
for (const type of ["pointercancel", "lostpointercapture"])
  document.addEventListener(type, (e) => {
    if (carry && !carry.touch && carry.id === e.pointerId) stopCarry();
  });
document.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length !== 1) return stopCarry();
    const t = e.touches[0];
    startCarry(carrySource(e), t.clientX, t.clientY, t.identifier, true);
  },
  { passive: true },
);
document.addEventListener(
  "touchmove",
  (e) => {
    if (!carry?.touch) return;
    const t = e.touches[0];
    if (!t || e.touches.length !== 1 || t.identifier !== carry.id)
      return stopCarry();
    if (carry.layer && e.cancelable) e.preventDefault();
    positionCarry(t.clientX, t.clientY);
  },
  { passive: false },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!carry?.touch) return;
    const t = e.changedTouches[0];
    if (carry.layer && e.cancelable) e.preventDefault();
    finishCarry(t.clientX, t.clientY);
  },
  { passive: false },
);
document.addEventListener("touchcancel", stopCarry);
document.addEventListener("contextmenu", (e) => {
  if (carry?.touch) e.preventDefault();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && carry) {
    e.preventDefault();
    stopCarry();
  }
});
window.addEventListener("blur", stopCarry);
window.addEventListener("resize", stopCarry);
document.addEventListener("visibilitychange", stopCarry);
function defaultStore(k) {
  return storageMap.get(k) || "shelf";
}
function storedIn(zone) {
  return S.bag.filter((k) => storeOf(k) === zone);
}
