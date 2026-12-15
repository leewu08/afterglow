const cabinets = ["술 진열장", "과일 · 허브", "향신료 · 시럽", "음료 · 크림"];
const shelfColors = ["#ff91c4", "#97edaf", "#ffc37a", "#80dfef"];
let undoRoomData,
  undoZones = null,
  layout = null,
  held = -1,
  dragItem = null,
  autoFrame = 0;
function homeFor(k) {
  if (alcohol.has(k)) return 0;
  if ([2, 6, 11, 16, 31, 48, 98, 115].includes(k)) return 1;
  if (groups[4][1].includes(k) || [99, 121, 141].includes(k)) return 2;
  return 3;
}
function fitted(saved = S.layout) {
  const seen = new Set(),
    out = cabinets.map(() => []);
  if (Array.isArray(saved))
    out.forEach((l, n) => {
      for (const k of saved[n] || [])
        if (S.bag.includes(k) && !seen.has(k)) {
          l.push(k);
          seen.add(k);
        }
    });
  for (const k of S.bag)
    if (!seen.has(k)) {
      out[homeFor(k)].push(k);
      seen.add(k);
    }
  return out;
}
const furniture = {
  board: "선반",
  plant: "화분",
  lamp: "조명",
  sign: "네온 간판",
};
const clampRoom = (x, l, h) => Math.max(l, Math.min(x, h));
let undoRoom = [],
  redoRoom = [],
  showTags = true,
  roomSeq = 0,
  roomList = false;
S.nick ??= {};
function displayItem(k) {
  return escPrice(S.nick[k] || items[k]);
}
function makeProp(type, x, y, w, h, zone = -1) {
  return { id: "p" + Date.now() + "a" + ++roomSeq, type, x, y, w, h, zone };
}
function stockPiece(k, x, y) {
  return { id: "i" + k, k, type: "stock", x, y, w: 72, h: 99 };
}
function autoRoom() {
  let parts = [
      makeProp("sign", 245, 15, 230, 54),
      makeProp("plant", 35, 7, 64, 72),
      makeProp("lamp", 618, 6, 58, 74),
    ],
    y = 191;
  for (const [z, zoneKeys] of fitted().entries()) {
    const keys = zoneKeys.filter((k) => storeOf(k) === "shelf");
    for (let a = 0; a < keys.length; a += 8) {
      parts.push(makeProp("board", 15, y, 690, 18, z));
      keys
        .slice(a, a + 8)
        .forEach((k, i) => parts.push(stockPiece(k, 27 + i * 85, y - 99)));
      y += 138;
    }
  }
  if (parts.length === 3)
    parts.push(
      makeProp("board", 15, 191, 690, 18, 0),
      makeProp("board", 15, 329, 690, 18, 1),
    );
  return { parts, height: Math.max(440, y - 82), theme: 0 };
}
// 예전 자유 배치의 하부 재료 좌표는 저장본에 남기고, 상단 렌더링에서만 제외한다.
function keepPositions(room) {
  const hidden =
    S.room?.parts.filter(
      (o) =>
        o.type === "stock" && S.bag.includes(o.k) && storeOf(o.k) !== "shelf",
    ) || [];
  return { ...room, parts: [...room.parts, ...hidden] };
}
function roomData() {
  if (!S.room) return autoRoom();
  const room = structuredClone(S.room);
  room.parts = room.parts.filter(
    (o) =>
      o.type !== "stock" || (S.bag.includes(o.k) && storeOf(o.k) === "shelf"),
  );
  for (const k of storedIn("shelf")) {
    if (room.parts.some((o) => o.k === k)) continue;
    let pos = null;
    for (const b of room.parts.filter(
      (o) =>
        o.type === "board" &&
        (o.zone === homeFor(k) || o.zone === -2) &&
        o.y >= 100,
    )) {
      for (let x = b.x + 12; x + 72 <= b.x + b.w; x += 85) {
        if (
          !room.parts.some(
            (o) =>
              o.type !== "board" &&
              o.x < x + 72 &&
              o.x + o.w > x &&
              o.y < b.y &&
              o.y + o.h > b.y - 99,
          )
        ) {
          pos = stockPiece(k, x, b.y - 99);
          break;
        }
      }
      if (pos) break;
    }
    if (!pos) {
      const y = room.height + 100;
      room.parts.push(makeProp("board", 15, y, 690, 18, homeFor(k)));
      pos = stockPiece(k, 27, y - 99);
      room.height = y + 56;
    }
    room.parts.push(pos);
  }
  return room;
}
function pieceFace(o) {
  if (o.type === "board") return "<span class=plank></span>";
  if (o.type === "sign")
    return (
      '<span class=neon style="font-size:' + o.w / 62 + 'cqw">AFTERGLOW</span>'
    );
  if (o.type === "plant")
    return '<svg viewBox="0 0 40 48" shape-rendering="crispEdges"><path fill="#52bd98" d="M19 33V13H9V8H2v10h6v5h9v10zm3-4V12h6V6h10v12h-7v5h-6v8z"/><path fill="#afe285" d="M17 20V4h4V0h4v15h-4v6zM5 14h6v4h5v4H9v-4H5z"/><path fill="#d26a8b" d="M7 29h26v6h-3v12H10V35H7z"/><path fill="#ffa899" d="M7 29h26v3H7zm6 7h3v8h-3z"/></svg>';
  if (o.type === "lamp")
    return '<svg viewBox="0 0 40 48" shape-rendering="crispEdges"><path fill="#a66b94" d="M18 22h4v20h10v4H8v-4h10z"/><path fill="#ffbe66" d="M12 5h16v6h4v7h4v6H4v-6h4v-7h4z"/><path fill="#fff5af" d="M4 20h32v4H4zm12 4h8v4h-8z"/></svg>';
  return graphic(o.k);
}
function geom(o, h) {
  return (
    "left:" +
    o.x / 7.2 +
    "%;top:" +
    (o.y / h) * 100 +
    "%;width:" +
    o.w / 7.2 +
    "%;height:" +
    (o.h / h) * 100 +
    "%"
  );
}
function roomPiece(o, h, order) {
  const stock = o.type === "stock",
    text = stock ? displayItem(o.k) : furniture[o.type],
    selected = layout ? held === o.id : stock && bottleKey === o.k;
  const tag =
    stock && showTags && !inRoom() && !editingWall
      ? "<span class=nametag>" + text + "</span>"
      : "";
  return view("components/room-piece", {
    type: o.type,
    selected: selected ? "chosenThing" : "",
    id: o.id,
    slot: stock ? 'data-slot="' + o.k + '"' : "",
    position: geom(o, h),
    layer: o.type === "board" ? 1 : 10 + order,
    name: text,
    disabled: !layout && (!stock || draft) ? "disabled" : "",
    itemId: o.k ?? -1,
    face: pieceFace(o),
    tag,
  });
}
function arrange() {
  $(".moveNote")?.remove();
  document.querySelector(".added")?.remove();
  layout = inRoom() && !S.room ? defaultCase() : roomData();
  layout.theme = interiorOf();
  prepareWall(layout);
  editingWall = true;
  wallKey = layout.space?.plain
    ? moduleKeys(layout).find(
        (k) => assetOf(layout.wall[k])?.category === "cabinets",
      ) ||
      moduleKeys(layout)[0] ||
      "cabinet"
    : "cabinet";
  held = -1;
  undoRoom = [];
  redoRoom = [];
  bottleKey = -1;
  bagSearch = "";
  render();
  scrollTo(0, 0);
}
function endArrange(commit) {
  resetDrag();
  if (commit) {
    const oldRoom = S.room,
      oldTheme = activeBar().interior;
    activeBar().interior = layout.theme;
    S.room = keepPositions(layout);
    if (!save()) {
      S.room = oldRoom;
      activeBar().interior = oldTheme;
      return alert("배치를 저장하지 못했어요.");
    }
  }
  layout = null;
  held = -1;
  roomList = false;
  render();
  scrollTo(0, 0);
}
function snapshot() {
  return { data: structuredClone(layout), key: held, wallKey };
}
function remember() {
  undoRoom.push(snapshot());
  if (undoRoom.length > 30) undoRoom.shift();
  redoRoom = [];
}
function travel(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  const prev = from.pop();
  layout = prev.data;
  held = prev.key;
  wallKey = prev.wallKey;
  rack();
}
function selectedObj() {
  return layout?.parts.find((o) => o.id === held);
}
function roomCmd(action) {
  if (!layout) return;
  const o = selectedObj();
  if (action === "undo") return travel(undoRoom, redoRoom);
  if (action === "redo") return travel(redoRoom, undoRoom);
  remember();
  if (action === "reset") {
    layout = {
      ...layout,
      ...autoRoom(),
      theme: layout.theme,
      wall: layout.wall,
    };
    held = -1;
  } else if (action === "extend") layout.height += 138;
  else if (action === "shorten")
    layout.height = Math.max(
      360,
      layout.height - 138,
      ...layout.parts.map((p) => p.y + p.h + 25),
    );
  else if (furniture[action]) {
    const bb = $(".room").getBoundingClientRect(),
      y = clampRoom(
        ((innerHeight * 0.56 - bb.top) * 720) / bb.width,
        45,
        layout.height - 110,
      );
    const [w, h] = {
      board: [320, 20],
      plant: [72, 84],
      lamp: [70, 84],
      sign: [245, 60],
    }[action];
    const p = makeProp(action, 360 - w / 2, Math.round(y), w, h);
    layout.parts.push(p);
    held = p.id;
  } else if (o) {
    if (action === "delete" && o.type !== "stock") {
      layout.parts.splice(layout.parts.indexOf(o), 1);
      held = -1;
    }
    if (action === "front" || action === "back") {
      layout.parts.splice(layout.parts.indexOf(o), 1);
      layout.parts[action === "front" ? "push" : "unshift"](o);
    }
    if (action === "grow" || action === "shrink") {
      const nw = clampRoom(
        o.w + (action === "grow" ? 1 : -1) * (o.type === "board" ? 45 : 12),
        o.type === "board" ? 90 : o.type === "sign" ? 108 : 36,
        o.type === "board" ? 720 : o.type === "sign" ? 480 : 185,
      );
      const nh = o.type === "board" ? o.h : Math.round((nw * o.h) / o.w);
      o.x = clampRoom(o.x + (o.w - nw) / 2, 0, 720 - nw);
      o.y = clampRoom(o.y + o.h - nh, 0, layout.height - nh);
      o.w = nw;
      o.h = nh;
    }
  }
  rack();
}
function layoutPage() {
  return view("views/layout", { wall: editingWall, shelf: !editingWall });
}
function toolsRoom() {
  $("#roomUndo").disabled = !undoRoom.length;
  $("#roomRedo").disabled = !redoRoom.length;
  if (editingWall) return wallTools();
  const o = selectedObj(),
    button = (fn, label, off = false) =>
      `<button ${off ? "disabled" : ""} onclick="roomCmd('${fn}')">${label}</button>`;
  $("#palette").innerHTML = view("components/layout-tools", {
    board: button("board", "＋ 선반"),
    plant: button("plant", "화분"),
    lamp: button("lamp", "조명"),
    sign: button("sign", "간판"),
    outside: o && o.type !== "board" ? "" : "disabled",
    options: insideParts(layout)
      .map(
        (p, i) =>
          `<option value="${p.id}" ${p.id === held ? "selected" : ""}>${p.type === "stock" ? displayItem(p.k) : furniture[p.type] + " " + (i + 1)}</option>`,
      )
      .join(""),
    shrink: button("shrink", "−", !o),
    grow: button("grow", "＋", !o),
    front: button("front", "맨 앞", !o || o.type === "board"),
    back: button("back", "맨 뒤", !o || o.type === "board"),
    remove: button("delete", "삭제", !o || o.type === "stock"),
  });
}
