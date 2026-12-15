let barMode = true;
const inRoom = () => page === 2 && barMode && !draft && !layout;
function barHome() {
  return `<div class="barActions"><button onclick="go(2)">☰　재료 ${S.bag.length}</button><button onclick="arrange()">배치 편집</button><button onclick="editBag()">＋ 재료 추가</button></div><div id="rack"></div>`;
}
function defaultCase() {
  const keys = fitted()
      .flat()
      .filter((k) => storeOf(k) === "shelf"),
    rows = Math.max(4, Math.ceil(keys.length / 8)),
    parts = [];
  for (let i = 0; i < rows; i++) {
    const y = 168 + i * 172;
    parts.push(makeProp("board", 0, y, 720, 17, -2));
    keys
      .slice(i * 8, i * 8 + 8)
      .forEach((k, j) => parts.push(stockPiece(k, 26 + j * 85, y - 94)));
  }
  return { height: rows * 172 + 13, parts, theme: 0 };
}
function cooler(keys) {
  const order = [
    ...keys.filter((k) => defaultStore(k) !== "fridge"),
    ...storageSections.fridge.flatMap(([, ids]) =>
      ids.filter((k) => keys.includes(k)),
    ),
  ];
  return `<div class="storeGrid coldRack">${order.map((k) => `<button data-item="${k}" title="${displayItem(k)}" aria-label="${displayItem(k)}" aria-pressed="false" onclick="inspectStored(this)">${graphic(k)}</button>`).join("")}${"<i></i>".repeat(Math.max(28, Math.ceil(keys.length / 7) * 7) - keys.length)}</div><div class="bins"><i></i><i></i></div>`;
}
const dockIcons = [
  "M4 4h16L12 13zM12 13v7M7 20h10",
  "M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15",
  "M7 2h4v6l2 3v10H5V11l2-3zM16 10h5v11h-5z",
  "M4 3h16v18H4zM8 8h8M8 12h8M8 16h5",
  "M3 21V5h18v16M3 14h18M7 14V9h3v5M15 14V7h2v7M1 21h22",
];
function dock() {
  return [2, 8, 0, 1, 3]
    .map(
      (id, i) =>
        `<button class="${(inRoom() ? 8 : page) === id ? "on" : ""}" onclick="go(${id})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${dockIcons[id === 8 ? 4 : id]}"/></svg>${["재료", "바", "추천", "도감", "기록"][i]}</button>`,
    )
    .join("");
}
