// 기존 0~1000 구간의 양옆으로 한 구간씩 확장한다.
const wallSpan = 3000,
  wallOrigin = 1000;
// 진열장 내부는 별도의 720 좌표계를 유지한다.
let editingWall = false,
  wallKey = "cabinet",
  wallDrag = null;
const wallItems = {
  cabinet: ["진열장", 320, 1400],
  fridge: ["냉장고", 230, 620],
  pantry: ["수납장", 230, 620],
  menu: ["메뉴판", 230, 620],
  counter: ["바 카운터", 550, 2400],
  logo: ["간판", 290, 1000],
  window: ["풍경", 300, 1000],
  lamp: ["조명", 60, 280],
  plant: ["화분", 60, 280],
};
function wallPreset(n) {
  const side = n !== 0,
    left = n === 1;
  const piece = (x, y, w, hidden = false) => ({ x, y, w, hidden });
  return {
    cabinet: side ? piece(left ? 25 : 355, 390, 620) : piece(70, 330, 860),
    window: side ? piece(left ? 60 : 240, 30, 700) : piece(70, 0, 860),
    logo: piece(245, 230, 510),
    lamp: piece(left ? 760 : 90, 413, 130, !side),
    plant: piece(left ? 707 : 54, 744, 218, !side),
  };
}
const workKeys = ["fridge", "pantry", "menu", "counter"];
function fixedFunction(key) {
  return ["cabinet", "menu", "counter"].includes(key) || key.startsWith("out_");
}
function workDefaults(r) {
  const y = upperHeight(r);
  const center = clampRoom(r.wall.cabinet.x + r.wall.cabinet.w / 2, -500, 1500);
  return {
    fridge: { x: center - 455, y, w: 292 },
    pantry: { x: center - 150, y, w: 300 },
    menu: { x: center + 163, y, w: 292 },
    counter: { x: center - 500, y: y + 248, w: 1000 },
  };
}
function prepareWall(r) {
  r.wall ??= wallPreset(0);
  prepareLights(r);
  const defaults = workDefaults(r);
  for (const key of workKeys) r.wall[key] ??= defaults[key];
  return r;
}
function wallHeight(r) {
  return r.space?.plain ? 1610 : upperHeight(r) + 420;
}
function upperHeight(r) {
  return Math.max(1000, Math.ceil((r.height * 0.86) / 0.72) + 350);
}
function fitWall(r, key) {
  if (r.wall[key].asset || /^m\d+$/.test(key)) {
    const m = r.wall[key];
    if (m.link) syncChild(r, m);
    else moduleBounds(r, m);
    return;
  }
  const o = r.wall[key],
    [, min, max] =
      wallItems[key] ||
      (key.startsWith("pendant") ? ["펜던트", 85, 320] : ["장식", 65, 450]),
    height = wallHeight(r);
  o.w = clampRoom(
    o.w,
    min,
    Math.min(
      max,
      key === "cabinet" ? Math.floor((height * 720) / r.height) : max,
    ),
  );
  const ratio =
    {
      cabinet: r.height / 720,
      fridge: o.tall ? 1.48 : 0.78,
      pantry: o.tall ? 1.48 : 0.78,
      menu: 0.78,
      counter: 0.165,
      window: 48 / 180,
      logo: 0.17,
      lamp: 1.2,
      plant: 1.2,
    }[key] ?? (key.startsWith("pendant") ? 0.6 : 1);
  o.x = clampRoom(Math.round(o.x), -wallOrigin, wallSpan - wallOrigin - o.w);
  o.y = clampRoom(Math.round(o.y), 0, Math.floor(height - o.w * ratio));
}
function placeWall(r) {
  const wall = $(".backWall");
  if (!wall) return;
  const cabinet = r.wall.cabinet;
  wall.classList.toggle("showGrid", !!layout && !!r.grid);
  wall.style.setProperty("--cell", 5000 / wallHeight(r) + "%");
  if (r.wall.counter.seated) fitCounter(r, r.wall.counter);
  wall.querySelector(".west").classList.toggle("occupied", cabinet.x < -120);
  wall
    .querySelector(".east")
    .classList.toggle("occupied", cabinet.x + cabinet.w > 1120);
  for (const key of moduleKeys(r))
    if (!r.wall[key].link) moduleBounds(r, r.wall[key]);
  for (const el of wall.querySelectorAll("[data-piece]")) {
    const key = el.dataset.piece,
      o = r.wall[key];
    fitWall(r, key);
    el.hidden = o.hidden || (key === "window" && !r.theme && !o.asset);
    el.classList.toggle("suspended", !!o.asset && support(r, key) === "천장");
    if (key.startsWith("pendant") || el.classList.contains("suspended"))
      el.style.setProperty("--cord", (100 * o.y) / o.w + "cqw");
    el.style.left = ((o.x + wallOrigin) * 100) / wallSpan + "%";
    el.style.top = (o.y / wallHeight(r)) * 100 + "%";
    el.style.width = (o.w * 100) / wallSpan + "%";
    const picked = !!layout && wallKey === key;
    el.classList.toggle("wallPicked", picked);
    if (isModule(o)) paintModule(r, key, el);
    let grip = el.querySelector(".sizeGrip");
    if (!picked || o.locked || key === "counter") grip?.remove();
    if (picked && !o.locked && key !== "counter") {
      if (!grip) {
        grip = document.createElement("span");
        grip.className = "sizeGrip";
        grip.title = "끌어서 크기 조절";
        grip.textContent = "⤡";
        el.append(grip);
      }
      updateWidth();
    }
  }
}
function updateWidth() {
  const out = $("#pieceSize");
  if (out) out.hidden = wallKey === "counter";
  if (out) out.textContent = Math.round(layout.wall[wallKey].w / 10) + "%";
}
// 일반 바에서는 보관 가구와 그에 연결된 소품만 렌더링하지 않는다.
function showBarPiece(r, key) {
  if (layout || r.space?.home) return true;
  const seen = new Set();
  while (key && !seen.has(key)) {
    if (key === "fridge" || key === "pantry") return false;
    seen.add(key);
    key = r.wall[key]?.link?.parent;
  }
  return true;
}
function wallScene(r) {
  const fields = {
    height: wallHeight(r),
    span: wallSpan,
    studio: r.space?.plain ? "plainStudio" + (r.space.home ? " homeStudio" : "") : "",
    surfaces: spaceLayers(r),
    modules: moduleImages(r),
    decor: renderDecor(r),
    wings: view("components/back-bar"),
    units:
      ["fridge", "pantry"]
        .filter((k) => showBarPiece(r, k))
        .map((k) => (r.wall[k].asset ? "" : displayCase(k, r)))
        .join("") + (r.wall.menu.asset ? "" : workUnits()),
    pendants: drawPendants(r),
    loose: drawLoose(r),
    caseHeight: r.height,
    theme: r.theme,
    variant: r.parts.some((p) => p.zone === -2) ? "standard" : "",
    pieces: insideParts(r)
      .map((o, i) => roomPiece(o, r.height, i))
      .join(""),
    lamp: pieceFace({ type: "lamp" }),
    plant: pieceFace({ type: "plant" }),
    counter: lowerBar(),
  };
  fields.lampFace = r.wall.lamp.asset
    ? ""
    : view("components/original-lamp", fields);
  fields.counterFace = r.wall.counter.asset
    ? ""
    : view("components/original-counter", fields);
  fields.windowFace = r.wall.window.asset
    ? ""
    : view("components/original-window", fields);
  fields.cabinetFace = r.wall.cabinet.asset
    ? ""
    : view("components/original-cabinet", fields);
  const html = view("components/wall", fields);
  return layout
    ? '<p class="wallHint">빈 곳을 밀어 둘러보고, 민트색 모서리를 끌어 크기를 바꿔봐.</p><div class="atBar wallPreview">' +
        html +
        "</div>"
    : html;
}
function switchEdit(wall) {
  resetDrag();
  editingWall = wall;
  held = -1;
  render();
  scrollTo(0, 0);
}
function wallTools() {
  if (
    !layout.wall[wallKey] ||
    !lightVisible(layout, wallKey) ||
    (wallKey === "window" && !layout.theme && !layout.wall.window.asset)
  )
    wallKey = "cabinet";
  const options = (entries, key) =>
    entries
      .map(
        ([k, label]) =>
          '<option value="' +
          k +
          '" ' +
          (k === key ? "selected" : "") +
          ">" +
          label +
          "</option>",
      )
      .join("");
  const picked = layout.wall[wallKey],
    modular = isModule(picked);
  $("#palette").innerHTML = view("components/wall-tools", {
    studioBar: view("components/studio-panel", {
      current: presets[layout.space?.preset]?.name || interiors[layout.theme],
    }),
    counterTools: wallKey === "counter" ? counterControls(layout) : "",
    mode: layout.freePlace ? "자유 배치" : support(layout, wallKey),
    grid: String(!!layout.grid),
    snap: String(!layout.noSnap),
    free: String(!!layout.freePlace),
    change:
      !layout.space?.minimal && designGroup(wallKey) && !picked.locked
        ? '<button class="designChange" onclick="designPicker()">디자인 변경 · ' +
          escapeText(
            assetOf(picked)?.name || wallItems[wallKey]?.[0] || "펜던트",
          ) +
          "</button>"
        : "",
    moduleTools: modular ? moduleTools(picked) : "",
    legacy: modular ? "hidden" : "",
    widthLabel: modular ? "" : "<output id=pieceSize></output>",

    objects: options(
      Object.entries(wallItems)
        .concat(
          moduleKeys(layout).map((k) => [
            k,
            [
              moduleName(layout.wall[k]) +
                " · " +
                k.slice(1) +
                (layout.wall[k].locked ? " 🔒" : ""),
            ],
          ]),
        )
        .concat(
          pendants
            .filter((k) => lightVisible(layout, k))
            .map((k) => [k, ["펜던트 " + k.slice(-1)]]),
        )
        .concat(
          outsideParts(layout).map((p) => [
            "out_" + p.id,
            ["꺼냄 · " + partLabel(p)],
          ]),
        )
        .concat(
          decorKeys(layout).map((k) => [
            k,
            [decorCatalog[layout.wall[k].kind][0] + " " + k.slice(5)],
          ]),
        )
        .filter(
          ([k]) => layout.space?.minimal ? (Object.hasOwn(zones,k) || k === "counter" || /^m\d+$/.test(k) || k.startsWith("out_")) : (k !== "window" || layout.theme || layout.wall.window.asset),
        )
        .map(([k, [name]]) => [
          k,
          name +
            (wallItems[k] && layout.wall[k].asset
              ? " · " + moduleName(layout.wall[k])
              : "") +
            (layout.wall[k].hidden ? " · 숨김" : ""),
        ]),
      wallKey,
    ),
    shelfAction: wallKey.startsWith("out_")
      ? "진열장에 넣기"
      : "진열장에서 꺼내기",
    extraAction: ["fridge", "pantry"].includes(wallKey)
      ? '<button onclick="wallChange(&quot;shape&quot;)">' +
        (layout.wall[wallKey].tall ? "2단으로" : "4단으로") +
        "</button>"
      : '<button onclick="removeDecor()" ' +
        (decorKeys(layout).includes(wallKey) ? "" : "disabled") +
        ">장식 삭제</button>",
    disabled: fixedFunction(wallKey) || picked.locked ? "disabled" : "",
    toggle: layout.wall[wallKey].hidden ? "표시" : "숨김",
  });
  if (picked.locked)
    for (const el of document.querySelectorAll("#palette .wallOptions button"))
      el.disabled = true;
  updateWidth();
}
function selectWall(key) {
  wallKey = key;
  placeWall(layout);
  toolsRoom();
}
function wallChange(action, value) {
  if (!layout || !editingWall || layout.wall[wallKey].locked) return;
  remember();
  const o = layout.wall[wallKey];
  if (action === "shape" && ["fridge", "pantry"].includes(wallKey)) {
    o.y += Math.round((o.tall ? 0.7 : -0.7) * o.w);
    o.tall = !o.tall;
    o.hidden = false;
  }

  if (action === "preset") {
    for (const [k, v] of Object.entries(wallPreset(value)))
      if (!layout.wall[k].locked) Object.assign(layout.wall[k], v);
    wallKey = "cabinet";
  }
  if (o.link && (action === "move" || action === "size")) {
    const p = layout.wall[o.link.parent],
      l = o.link;
    const rows = assetOf(p).storage?.shelfY.length || 1;
    connectChild(
      layout,
      wallKey,
      l.parent,
      clampRoom(l.row + Math.sign(value[1] || 0), 0, rows - 1),
      l.u + (value[0] || 0) / p.w,
      Math.max(0.025, l.scale + (action === "size" ? value / 5 / p.w : 0)),
    );
    if (!fitSlot(layout, wallKey)) {
      roomCmd("undo");
      return;
    }
    rack();
    return;
  }
  if (action === "move") {
    o.x += value[0];
    o.y += value[1];
    o.hidden = false;
  }
  if (action === "toggle" && !fixedFunction(wallKey)) o.hidden = !o.hidden;
  if (action === "size") {
    const before = o.w;
    o.w += value;
    fitWall(layout, wallKey);
    o.x += (before - o.w) / 2;
    o.hidden = false;
  }
  if (["move", "size", "shape"].includes(action) && !settle(layout, wallKey)) {
    roomCmd("undo");
    return;
  }
  rack();
}
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".wallPreview [data-piece]");
  if (!layout || !editingWall || !el || !e.isPrimary || e.button !== 0) return;
  selectWall(el.dataset.piece);
  if (layout.wall[wallKey].locked) return;
  el.setPointerCapture(e.pointerId);
  const o = layout.wall[wallKey];
  wallDrag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    resizing: e.target.classList.contains("sizeGrip"),
    before: structuredClone(o),
    startW: o.w,
    startX: o.x,
    startY: o.y,
    scale: wallSpan / el.parentElement.getBoundingClientRect().width,
    scroll: $(".wallPort").scrollLeft,
  };
});
document.addEventListener("pointermove", (e) => {
  const d = wallDrag;
  if (!d || d.id !== e.pointerId || !layout) return;
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  if (!d.moved) {
    if (Math.hypot(dx, dy) < 3) return;
    remember();
    if (!d.resizing) delete layout.wall[wallKey].link;
    d.moved = true;
    if (!d.resizing) requestAnimationFrame(edgePan);
    toolsRoom();
  }
  const o = layout.wall[wallKey];
  d.clientX = e.clientX;
  if (d.resizing) {
    const amount = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    if (o.link) {
      const l = o.link;
      connectChild(
        layout,
        wallKey,
        l.parent,
        l.row,
        l.u,
        Math.max(
          0.025,
          (d.startW + amount * d.scale) / layout.wall[l.parent].w,
        ),
      );
      placeWall(layout);
      return;
    }
    o.w = Math.round(d.startW + amount * d.scale);
    o.x = d.startX;
    o.y = d.startY;
    placeWall(layout);
    return;
  }
  o.x = d.startX + (dx + $(".wallPort").scrollLeft - d.scroll) * d.scale;
  o.y = d.startY + dy * d.scale;
  if (!layout.freePlace && !layout.noSnap && wallKey !== "counter") {
    const mid = o.x + o.w / 2;
    if (Math.abs(mid - 500) < 16) o.x = 500 - o.w / 2;
    if (layout.grid) {
      o.x = Math.round(o.x / 50) * 50;
      o.y = Math.round(o.y / 50) * 50;
    }
  }
  placeWall(layout);
  const picked = $(".wallPicked");
  if (picked) {
    const draft = { ...layout, wall: { ...layout.wall, [wallKey]: { ...o } } };
    if (!layout.freePlace && support(draft, wallKey) === "상판")
      dropModule(draft, wallKey);
    const valid = settle(draft, wallKey);
    picked.classList.toggle("blocked", !valid);
    const ghost = draft.wall[wallKey],
      wall = picked.parentElement;
    let guide = wall.querySelector(".placeGuide");
    if (!guide) {
      guide = document.createElement("i");
      guide.className = "placeGuide";
      wall.append(guide);
    }
    guide.hidden = !valid || layout.freePlace || wallKey === "counter";
    Object.assign(guide.style, {
      left: ((ghost.x + wallOrigin) / wallSpan) * 100 + "%",
      top: (ghost.y / wallHeight(draft)) * 100 + "%",
      width: (ghost.w / wallSpan) * 100 + "%",
      height:
        ((ghost.w * pieceRatio(draft, wallKey)) / wallHeight(draft)) * 100 +
        "%",
    });
  }
});
for (const event of ["pointerup", "lostpointercapture", "pointercancel"])
  document.addEventListener(event, (e) => {
    if (e.pointerId !== wallDrag?.id) return;
    const d = wallDrag;
    wallDrag = null;
    if (layout && d.moved) {
      const key = wallKey,
        o = layout.wall[key];
      if (
        !layout.freePlace &&
        !d.resizing &&
        event === "pointerup" &&
        support(layout, key) === "상판"
      )
        dropModule(layout, key);
      if (event !== "pointerup" || !settle(layout, key))
        layout.wall[key] = d.before;
      $(".wallPicked")?.classList.remove("blocked");
      $(".placeGuide")?.remove();
      placeWall(layout);
      toolsRoom();
    }
  });
// 편집 중 가구를 끄는 동작만 브라우저의 관성 스크롤과 분리한다.
document.addEventListener(
  "touchmove",
  (e) => {
    if (wallDrag && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener("keydown", (e) => {
  if (
    !layout ||
    !editingWall ||
    wallDrag ||
    document.querySelector("dialog[open]") ||
    e.target.closest("select,input,textarea")
  )
    return;
  const delta = {
    ArrowLeft: [-10, 0],
    ArrowRight: [10, 0],
    ArrowUp: [0, -10],
    ArrowDown: [0, 10],
  }[e.key];
  if (delta) {
    e.preventDefault();
    wallChange("move", delta);
  }
});
