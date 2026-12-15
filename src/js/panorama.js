// 화면 크기와 확대 상태는 저장 데이터에 반영하지 않는다.
const wideRoom = () => innerWidth > innerHeight;
let overview = null,
  lastWide = null;
function sizePanorama(r) {
  const port = $(".wallPort"),
    wall = $(".backWall"),
    wide = wideRoom();
  if (lastWide !== wide) overview = null;
  lastWide = wide;
  const full = overview ?? (r.space?.home ? false : wide);
  port.parentElement.classList.toggle("fullWall", full);
  const limit = wide
    ? Math.max(145, innerHeight - (layout ? 55 : innerHeight <= 540 ? 45 : 135))
    : Infinity;
  const unit = full
    ? Math.min(port.clientWidth / 3, limit / 1.61)
    : Math.min(
        port.clientWidth,
        wide
          ? Math.max(245, (limit / 1.61) * 1.5)
          : Math.max(310, innerHeight * 0.68 - 145),
      );
  const homeUnit = r.space?.home && !full && !layout ? Math.min(unit, port.clientWidth / 1.34) : unit;
  // Fit the scene to the actual remaining viewport on desktop only.
  const desktop = !layout && inRoom() && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const mainBox = desktop ? $("main") : null;
  const nav = $(".wallNav");
  const navHeight = desktop && getComputedStyle(nav).position !== "absolute"
    ? nav.offsetHeight + parseFloat(getComputedStyle(nav).marginTop || 0) : 0;
  const available = desktop ? Math.max(1, mainBox.clientHeight
    - parseFloat(getComputedStyle(mainBox).paddingBottom || 0)
    - $(".barActions").offsetHeight - navHeight - 4) : Infinity;
  wall.style.width = Math.min(homeUnit * 3, available * wallSpan / wallHeight(r)) + "px";
  $(".zoomWall").textContent = full ? "가까이 보기" : "전체 보기";
  port.onscroll = panState;
  const main = moduleKeys(r).find(
    (k) => assetOf(r.wall[k])?.category === "cabinets" && !r.wall[k].hidden,
  );
  centerOn(
    r.space?.home && !layout ? {x:-220,w:1240} : r.wall[layout ? wallKey : r.wall.cabinet.hidden && main ? main : "cabinet"],
  );
  panState();
}
function focusPiece() {
  if (layout && editingWall) centerOn(layout.wall[wallKey]);
}
function centerOn(o) {
  const port = $(".wallPort");
  port.scrollLeft =
    ((wallOrigin + o.x + o.w / 2) *
      $(".backWall").getBoundingClientRect().width) /
      wallSpan -
    port.clientWidth / 2;
}
function panState() {
  const port = $(".wallPort");
  if (!port) return;
  const nav = $(".wallNav");
  nav.style.setProperty(
    "--panStart",
    (100 * port.scrollLeft) / port.scrollWidth + "%",
  );
  nav.style.setProperty(
    "--panEnd",
    (100 * (port.scrollLeft + port.clientWidth)) / port.scrollWidth + "%",
  );
}
// 터치에서는 브라우저의 관성 스크롤을 그대로 사용한다.
let mousePan = null;
document.addEventListener("pointerdown", (e) => {
  const port = e.target.closest(".wallPort");
  if (
    !port ||
    e.pointerType !== "mouse" ||
    e.button !== 0 ||
    e.target.closest(".wallPreview [data-piece],.thing[data-slot],button")
  )
    return;
  mousePan = { port, id: e.pointerId, x: e.clientX, left: port.scrollLeft };
  port.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (mousePan?.id === e.pointerId)
    mousePan.port.scrollLeft = mousePan.left + mousePan.x - e.clientX;
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  document.addEventListener(event, (e) => {
    if (mousePan?.id === e.pointerId) mousePan = null;
  });
function toggleView() {
  overview = !$(".panorama").classList.contains("fullWall");
  rack();
}
function edgePan() {
  const d = wallDrag;
  if (!layout || !d?.moved) return;
  const port = $(".wallPort"),
    bounds = port.getBoundingClientRect();
  const dir =
    d.clientX < bounds.left + 32 ? -1 : d.clientX > bounds.right - 32 ? 1 : 0;
  if (dir) {
    port.scrollLeft += dir * 5;
    layout.wall[wallKey].x =
      d.startX + (d.clientX - d.x + port.scrollLeft - d.scroll) * d.scale;
    placeWall(layout);
  }
  requestAnimationFrame(edgePan);
}
