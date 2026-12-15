function sceneRoom() {
  if (layout) return layout;
  const room = S.room ? roomData() : defaultCase();
  room.theme = interiorOf();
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
    bagList();
  };
  mod.showModal();
}
function tapThing(id, k) {
  if (layout) chooseId(id, false);
  else if (k >= 0) pickBottle(k);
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
  const bottles = S.bag,
    shown = bottles,
    liquor = bottles.filter((k) => alcohol.has(k)).length;
  watchNew.disconnect();
  if (!bottles.includes(bottleKey)) bottleKey = -1;
  const choices = bottleKey < 0 ? [] : relatedDrinks(bottleKey);
  const scene = inRoom() || (layout && editingWall) ? sceneRoom() : null;
  host.innerHTML =
    cabinetContent(scene) +
    (layout || draft || bottleKey < 0
      ? ""
      : view("components/related", {
          name: displayItem(bottleKey),
          count: choices.length,
          id: bottleKey,
          moves: moveChoices(bottleKey),
          cost: costLine(bottleKey),
          drinks: choices
            .map(
              (d) =>
                `<button class="row line wide" onclick="openD(${d.i})">${escapeText(d.n)}${statusText(d)}</button>`,
            )
            .join(""),
        }));
  if (scene) {
    placeWall(scene);
    sizePanorama(scene);
  }
  drawInterior();
  if (bottleKey >= 0 && $(".related")) $(".barScene").after($(".related"));
  for (const item of host.querySelectorAll("[data-slot]"))
    if (!layout && waiting.has(+item.dataset.slot)) watchNew.observe(item);
}

window.addEventListener("resize", () => {
  if (page === 2 && !dragItem) {
    wallDrag = null;
    rack();
  }
});
function pickBottle(k) {
  bottleKey = bottleKey === k ? -1 : k;
  rack();
  if (bottleKey !== -1) {
    const el = $(".related"),
      gap =
        el.getBoundingClientRect().top +
        Math.min(170, el.offsetHeight) +
        80 -
        innerHeight;
    if (gap > 0) window.scrollBy({ top: gap, behavior: "smooth" });
  }
}
