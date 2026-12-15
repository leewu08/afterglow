// 기존 0~1000 구간의 양옆으로 한 구간씩 확장한다.
const wallSpan = 3000,
  wallOrigin = 1000;
// 진열장 내부는 별도의 720 좌표계를 유지한다.
let editingWall = false,
  wallKey = "cabinet",
  wallDrag = null;
const wallItems = {
  cabinet: ["진열장", 400, 1000],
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
function wallHeight(r) {
  return Math.max(1000, Math.ceil((r.height * 0.86) / 0.72) + 350);
}
function fitWall(r, key) {
  const o = r.wall[key],
    [, min, max] = wallItems[key],
    height = wallHeight(r);
  o.w = clampRoom(
    o.w,
    min,
    Math.min(
      max,
      key === "cabinet" ? Math.floor((height * 720) / r.height) : max,
    ),
  );
  const ratio = {
    cabinet: r.height / 720,
    window: 48 / 180,
    logo: 0.17,
    lamp: 1.2,
    plant: 1.2,
  }[key];
  o.x = clampRoom(Math.round(o.x), -wallOrigin, wallSpan - wallOrigin - o.w);
  o.y = clampRoom(Math.round(o.y), 0, Math.floor(height - o.w * ratio));
}
function placeWall(r) {
  const wall = $(".backWall");
  if (!wall) return;
  const cabinet = r.wall.cabinet;
  wall.querySelector(".west").classList.toggle("occupied", cabinet.x < -120);
  wall
    .querySelector(".east")
    .classList.toggle("occupied", cabinet.x + cabinet.w > 1120);
  for (const el of wall.querySelectorAll("[data-piece]")) {
    const key = el.dataset.piece,
      o = r.wall[key];
    fitWall(r, key);
    el.hidden = o.hidden || (key === "window" && !r.theme);
    el.style.left = ((o.x + wallOrigin) * 100) / wallSpan + "%";
    el.style.top = (o.y / wallHeight(r)) * 100 + "%";
    el.style.width = (o.w * 100) / wallSpan + "%";
    el.classList.toggle("wallPicked", !!layout && wallKey === key);
  }
}
function wallScene(r) {
  const html = view("components/wall", {
    height: wallHeight(r),
    span: wallSpan,
    wings: view("components/lounge"),
    caseHeight: r.height,
    theme: r.theme,
    variant: r.parts.some((p) => p.zone === -2) ? "standard" : "",
    pieces: r.parts.map((o, i) => roomPiece(o, r.height, i)).join(""),
    lamp: pieceFace({ type: "lamp" }),
    plant: pieceFace({ type: "plant" }),
    counter: lowerBar(),
  });
  return layout
    ? '<p class="wallHint">가구를 끌어 옮기거나 빈 벽을 좌우로 밀어봐.</p><div class="atBar wallPreview">' +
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
  if (wallKey === "window" && !layout.theme) wallKey = "cabinet";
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
  $("#palette").innerHTML = view("components/wall-tools", {
    themes: options(
      interiors.map((s, i) => [i, s]),
      layout.theme,
    ),
    objects: options(
      Object.entries(wallItems)
        .filter(([k]) => k !== "window" || layout.theme)
        .map(([k, [name]]) => [
          k,
          name + (layout.wall[k].hidden ? " · 숨김" : ""),
        ]),
      wallKey,
    ),
    disabled: wallKey === "cabinet" ? "disabled" : "",
    toggle: layout.wall[wallKey].hidden ? "표시" : "숨김",
  });
}
function selectWall(key) {
  wallKey = key;
  placeWall(layout);
  toolsRoom();
}
function wallChange(action, value) {
  if (!layout || !editingWall) return;
  remember();
  const o = layout.wall[wallKey];
  if (action === "theme") layout.theme = value;
  if (action === "preset") {
    layout.wall = wallPreset(value);
    wallKey = "cabinet";
  }
  if (action === "move") {
    o.x += value[0];
    o.y += value[1];
    o.hidden = false;
  }
  if (action === "toggle" && wallKey !== "cabinet") o.hidden = !o.hidden;
  if (action === "size") {
    const before = o.w;
    o.w += value;
    fitWall(layout, wallKey);
    o.x += (before - o.w) / 2;
    o.hidden = false;
  }
  rack();
}
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".wallPreview [data-piece]");
  if (!layout || !editingWall || !el || !e.isPrimary || e.button !== 0) return;
  selectWall(el.dataset.piece);
  el.setPointerCapture(e.pointerId);
  const o = layout.wall[wallKey];
  wallDrag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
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
    d.moved = true;
    requestAnimationFrame(edgePan);
    toolsRoom();
  }
  const o = layout.wall[wallKey];
  d.clientX = e.clientX;
  o.x = d.startX + (dx + $(".wallPort").scrollLeft - d.scroll) * d.scale;
  o.y = d.startY + dy * d.scale;
  placeWall(layout);
});
for (const event of ["pointerup", "lostpointercapture", "pointercancel"])
  document.addEventListener(event, (e) => {
    if (e.pointerId === wallDrag?.id) wallDrag = null;
  });
