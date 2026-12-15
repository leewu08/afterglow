// 펜던트의 좌표는 전등갓을 기준으로 하고 전선은 천장까지 그린다.
const pendants = [
  "pendant1",
  "pendant2",
  "pendant3",
  "pendant4",
  "pendant5",
  "pendant6",
];
function prepareLights(r) {
  const win = r.wall.window;
  const positions = [-805, -235, 1235, 1805];
  pendants.forEach((key, i) => {
    const w = i < 4 ? 150 : 100;
    const x = i < 4 ? positions[i] : win.x + (win.w * (i === 4 ? 1 : 8)) / 9;
    r.wall[key] ??= { x: x - w / 2, y: i < 4 ? 205 : win.y + win.w * 0.07, w };
  });
}
function lightVisible(r, key) {
  return !["pendant5", "pendant6"].includes(key) || r.theme === 1;
}
function drawPendants(r) {
  return pendants
    .filter((key) => lightVisible(r, key) && !r.wall[key].asset)
    .map((key) => view("components/pendant", { key }))
    .join("");
}
function displayCase(zone, r) {
  const tall = r.wall[zone].tall;
  const keys = storedIn(zone);
  const rows = (tall ? [0, 1, 2, 3] : [0, 1])
    .map(
      (row) =>
        '<div class="caseShelf">' +
        keys
          .slice(row * 5, row * 5 + 5)
          .map(
            (k) =>
              '<span title="' +
              escapeText(items[k]) +
              '">' +
              graphic(k) +
              "</span>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  return view("components/display-case", {
    zone,
    shape: tall ? "tall" : "",
    name: storageNames[zone],
    count: keys.length,
    rows,
  });
}
// 원래 선반 자리는 보존하고 방에 꺼낸 동안에만 표시 위치를 바꾼다.
function outsideParts(r) {
  return r.parts.filter((o) => o.type !== "board" && r.wall?.["out_" + o.id]);
}
function insideParts(r) {
  return r.parts.filter((o) => !r.wall?.["out_" + o.id]);
}
function partLabel(o) {
  return o.type === "stock" ? displayItem(o.k) : furniture[o.type];
}
function drawLoose(r) {
  return outsideParts(r)
    .map((o) => {
      const attr =
        o.type === "stock" && !layout
          ? ' class="looseItem selectable" data-slot="' +
            o.k +
            '" data-id="' +
            o.id +
            '" onclick="pickBottle(' +
            o.k +
            ',event)"'
          : ' class="looseItem"';
      return (
        '<div data-piece="out_' +
        o.id +
        '"><button' +
        attr +
        ' title="' +
        partLabel(o) +
        '" ' +
        (layout || o.type !== "stock" ? "disabled" : "") +
        ">" +
        pieceFace(o) +
        "</button></div>"
      );
    })
    .join("");
}
function shelfPicker() {
  if (wallKey.startsWith("out_")) {
    remember();
    delete layout.wall[wallKey];
    wallKey = "cabinet";
    rack();
    return;
  }
  const candidates = insideParts(layout).filter((p) => p.type !== "board");
  const dialog = stockDialog(
    "진열장에서 꺼내기",
    candidates.length
      ? '<div class="shelfPicker">' +
          candidates
            .map(
              (p, i) =>
                '<button data-pick="' +
                i +
                '"><i>' +
                pieceFace(p) +
                "</i>" +
                partLabel(p) +
                "</button>",
            )
            .join("") +
          "</div>"
      : "<p>진열장 안쪽에 병이나 화분, 조명, 간판을 먼저 놓아 주세요.</p>",
  );
  for (const btn of dialog.querySelectorAll("[data-pick]"))
    btn.onclick = () => {
      dialog.close();
      takeOutside(candidates[+btn.dataset.pick].id);
    };
}
function takeOutside(id) {
  const p = layout.parts.find((o) => o.id === id);
  if (!p || p.type === "board") return;
  remember();
  const c = layout.wall.cabinet;
  wallKey = "out_" + id;
  const w = p.type === "sign" ? 290 : 140;
  const offset = outsideParts(layout).length % 4;
  layout.wall[wallKey] = {
    x: c.x + c.w / 2 - w / 2 + [-1, 1, -2, 2][offset] * 165,
    y: Math.max(0, c.y - 155),
    w,
  };
  switchEdit(true);
}
