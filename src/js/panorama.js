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
  const full = overview ?? wide;
  port.parentElement.classList.toggle("fullWall", full);
  const limit = wide
    ? Math.max(
        145,
        innerHeight - (layout ? 55 : innerHeight <= 540 ? 132 : 255),
      )
    : Infinity;
  const unit = full
    ? Math.min(port.clientWidth / 3, limit / 1.19)
    : Math.min(
        port.clientWidth,
        wide
          ? Math.max(245, (limit / 1.19) * 1.5)
          : Math.max(310, innerHeight * 0.68 - 145),
      );
  wall.style.width = unit * 3 + "px";
  $(".zoomWall").textContent = full ? "가까이 보기" : "전체 보기";
  port.onscroll = panState;
  centerOn(r.wall[layout ? wallKey : "cabinet"]);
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
  const buttons = $(".wallNav").children;
  buttons[0].disabled = port.scrollLeft < 2;
  buttons[2].disabled =
    port.scrollLeft + port.clientWidth > port.scrollWidth - 2;
}
function panBy(n) {
  const port = $(".wallPort");
  port.scrollLeft += n * port.clientWidth * 0.75;
}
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
