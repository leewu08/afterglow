function sceneRoom() {
  if (layout) return layout;
  const room = S.room ? roomData() : defaultCase();
  room.theme = 0;
  return prepareHomeRoom(room);
}
function cabinetContent(scene) {
  if (scene) {
    syncDisplays(scene);
    if (!scene.space?.home) seatView(scene);
    if (layout) toolsRoom();
    return wallScene(scene);
  }
  const r = layout || roomData();
  if (layout) toolsRoom();
  const head = layout
    ? "<p class=hint>물건을 끌거나 선택한 뒤 빈 곳을 눌러봐. 선반은 물건과 따로 움직여.</p>"
    : view("components/rack-header", {
        count: storedIn("shelf").length,
        label: showTags ? "이름 숨기기" : "이름 표시",
        edit: draft
          ? ""
          : '<button class="chip arrange" onclick="arrange()">배치 변경</button>',
      });
  const stage = view("components/room", {
    theme: r.theme,
    height: r.height,
    pieces: insideParts(r)
      .map((o, i) => roomPiece(o, r.height, i))
      .join(""),
  });
  const foot = layout
    ? view("components/room-actions", {})
    : draft
      ? ""
      : view("components/stock-list", {
          open: roomList ? "open" : "",
          count: S.bag.length,
          products: S.bag
            .map(
              (k) =>
                `<button onclick="locateItem(${k})">${graphic(k)}<span>${displayItem(k)}${S.nick[k] ? "<small>" + items[k] + "</small>" : ""}</span></button>`,
            )
            .join(""),
        });
  const hint = draft
    ? ""
    : '<p class="moveHint">재료를 끌어 옮기거나 눌러서 보관할 곳을 선택해.</p>';
  return layout
    ? head + stage + foot
    : head +
        foot +
        hint +
        "<div class=barScene>" +
        stage +
        lowerBar() +
        workUnits() +
        "</div>";
}
function findNode(id) {
  return document.querySelector('.thing[data-id="' + id + '"]');
}
function locateItem(k) {
  if (storeOf(k) !== "shelf") return openStorage(storeOf(k), k);
  bottleKey = k;
  bottlePoint = null;
  rack();
  findNode("i" + k)?.scrollIntoView({ block: "center", behavior: "smooth" });
}
function renameProduct(k) {
  const mod = document.createElement("dialog");
  mod.className = "pricebox";
  mod.innerHTML = view("components/rename-dialog", {
    name: items[k],
    value: escPrice(S.nick[k] || ""),
  });
  document.body.append(mod);
  mod.onclose = () => mod.remove();
  mod.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    S.nick[k] = e.target.elements.titleText.value.trim();
    save();
    mod.close();
    if (inRoom()) rack(); else bagList();
  };
  mod.showModal();
}
function tapThing(id, k, e) {
  if (layout) chooseId(id, false);
  else if (k >= 0) pickBottle(k, e);
}
function chooseId(id, focus) {
  held = id || -1;
  document
    .querySelectorAll(".room .chosenThing")
    .forEach((n) => n.classList.remove("chosenThing"));
  const el = findNode(id);
  el?.classList.add("chosenThing");
  toolsRoom();
  if (focus) el?.scrollIntoView({ block: "center" });
}
function positionObj(o, x, y) {
  o.x = clampRoom(Math.round(x), 0, 720 - o.w);
  o.y = clampRoom(Math.round(y), 0, layout.height - o.h);
  const el = findNode(o.id);
  el.style.left = o.x / 7.2 + "%";
  el.style.top = (o.y / layout.height) * 100 + "%";
}
function tapWall(e) {
  const o = selectedObj();
  if (!layout || !o || e.target !== e.currentTarget) return;
  const b = e.currentTarget.getBoundingClientRect();
  remember();
  positionObj(
    o,
    ((e.clientX - b.left) * 720) / b.width - o.w / 2,
    ((e.clientY - b.top) * 720) / b.width - o.h / 2,
  );
  toolsRoom();
}
function resetDrag() {
  cancelAnimationFrame(autoFrame);
  dragItem = null;
  wallDrag = null;
}
function dragFrame() {
  const d = dragItem;
  if (!d?.moving) return;
  const top = $(".sorthead").getBoundingClientRect().bottom;
  if (d.y < top + 15 || d.y > innerHeight - 32)
    scrollBy(0, d.y < top + 15 ? -7 : 7);
  moveNow(d);
  autoFrame = requestAnimationFrame(dragFrame);
}
function moveNow(d) {
  const b = $(".room").getBoundingClientRect();
  positionObj(
    d.o,
    ((d.x - b.left) * 720) / b.width - d.dx,
    ((d.y - b.top) * 720) / b.width - d.dy,
  );
}
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".sorting .thing");
  if (!el || !layout || editingWall || !e.isPrimary || e.button !== 0) return;
  const b = $(".room").getBoundingClientRect(),
    o = layout.parts.find((p) => p.id === el.dataset.id);
  dragItem = {
    el,
    o,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    dx: ((e.clientX - b.left) * 720) / b.width - o.x,
    dy: ((e.clientY - b.top) * 720) / b.width - o.y,
  };
  el.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  const d = dragItem;
  if (!d || d.id !== e.pointerId) return;
  if (!d.moving) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    chooseId(d.o.id, false);
    remember();
    d.moving = true;
    autoFrame = requestAnimationFrame(dragFrame);
  }
  d.x = e.clientX;
  d.y = e.clientY;
  moveNow(d);
});
document.addEventListener("pointerup", (e) => {
  const d = dragItem;
  if (!d || d.id !== e.pointerId) return;
  if (d.moving) {
    d.x = e.clientX;
    d.y = e.clientY;
    moveNow(d);
    toolsRoom();
  }
  resetDrag();
});
for (const t of ["pointercancel", "lostpointercapture"])
  document.addEventListener(t, (e) => {
    if (dragItem?.id === e.pointerId) {
      resetDrag();
      if (layout) toolsRoom();
    }
  });
window.addEventListener("blur", resetDrag);
function rack() {
  stopCarry();
  for (const count of document.querySelectorAll(".storeNav [data-zone]"))
    count.textContent = storedIn(count.dataset.zone).length;
  if (draft && storageFilter) return;
  let host = $("#rack");
  if (!host) return;
  if (inRoom() && !classicBar) return mountBarStage(host);
  const bottles = S.bag,
    shown = bottles,
    liquor = bottles.filter((k) => alcohol.has(k)).length;
  watchNew.disconnect();
  if (!bottles.includes(bottleKey)) bottleKey = -1;
  const scene = inRoom() || (layout && editingWall) ? sceneRoom() : null;
  if (bottleHover) closeBottlePopup(); else closeBottlePopup(false);
  host.innerHTML = cabinetContent(scene);
  if (!layout && !draft && bottleKey >= 0) showBottlePopup(bottleKey);
  if (scene) {
    placeWall(scene);
    sizePanorama(scene);
  }
  drawInterior();
  positionBottlePopup();
  for (const item of host.querySelectorAll("[data-slot]"))
    if (!layout && waiting.has(+item.dataset.slot)) watchNew.observe(item);
}

window.addEventListener("resize", () => {
  if (page === 2 && !dragItem) {
    wallDrag = null;
    rack();
  }
});
let bottlePopup = null, bottlePoint = null, bottleHover = false;
function showBottlePopup(k) {
  closeBottlePopup(false);
  bottleKey = k;
  const choices = relatedDrinks(k);
    const panel = document.createElement("div");
    panel.innerHTML = view("components/related", {
      name: displayItem(bottleKey), count: choices.length, id: bottleKey,
      moves: moveChoices(bottleKey), cost: costLine(bottleKey),
      drinks: choices.map(d => `<button class="row line wide" onclick="openD(${d.i})">${escapeText(d.n)}${statusText(d)}</button>`).join("")
    });
    bottlePopup = panel.firstElementChild;
    bottlePopup.classList.add("bottlePopup");
    document.body.append(bottlePopup);
  positionBottlePopup();
}
function closeBottlePopup(clear = true) {
  bottlePopup?.remove();
  bottlePopup = null;
  if (clear) { bottleKey = -1; bottlePoint = null; bottleHover = false; }
}
function popupPosition(x, y, w, h, vw, vh) {
  const gap = 14, edge = 8;
  return [Math.max(edge, Math.min(x + gap + w <= vw - edge ? x + gap : x - w - gap, vw - w - edge)),
    Math.max(edge, Math.min(y + gap + h <= vh - edge ? y + gap : y - h - gap, vh - h - edge))];
}
function positionBottlePopup() {
  if (!bottlePopup) return;
  const anchor = document.querySelector(`#rack [data-slot="${bottleKey}"]`);
  const rect = anchor?.getBoundingClientRect();
  const point = bottlePoint || {x: rect?.right ?? innerWidth / 2, y: rect?.top ?? innerHeight / 2};
  const [x,y] = popupPosition(point.x, point.y, bottlePopup.offsetWidth, bottlePopup.offsetHeight, innerWidth, innerHeight);
  Object.assign(bottlePopup.style, {left: x + "px", top: y + "px"});
}
function pickBottle(k, e) {
  if (bottleKey === k && !bottleHover) { closeBottlePopup(); return; }
  bottleHover = false;
  bottlePoint = e && e.detail !== 0 ? {x:e.clientX,y:e.clientY} : null;
  showBottlePopup(k);
}
// Hover is a preview; clicking pins the existing interactive panel.
function hoverBottle(e) {
  if (e.pointerType !== "mouse") return;
  if (layout || draft || !inRoom() || e.buttons || carry?.layer || document.querySelector("dialog[open]")) {
    if (bottleHover) closeBottlePopup();
    return;
  }
  const slot = e.target.closest("#rack [data-slot]");
  if (!slot || !S.bag.includes(+slot.dataset.slot)) {
    if (bottleHover) closeBottlePopup();
    return;
  }
  if (bottlePopup && !bottleHover) return;
  const k = +slot.dataset.slot;
  bottleHover = true;
  bottlePoint = {x:e.clientX,y:e.clientY};
  if (!bottlePopup || bottleKey !== k) showBottlePopup(k);
  bottlePopup.classList.add("hoverPreview");
  positionBottlePopup();
}
document.addEventListener("pointerover", hoverBottle);
document.addEventListener("pointermove", hoverBottle);
document.addEventListener("pointerout", e => {
  if (bottleHover && !e.relatedTarget?.closest?.("#rack [data-slot]")) closeBottlePopup();
});
window.addEventListener("blur", () => { if (bottleHover) closeBottlePopup(); });
document.addEventListener("click", e => {
  if (!bottlePopup || e.target.closest(".bottlePopup, #rack [data-slot], dialog")) return;
  closeBottlePopup();
}, true);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && bottlePopup && !document.querySelector("dialog[open]")) closeBottlePopup();
});
