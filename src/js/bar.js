let barMode = true;
const inRoom = () => page === 2 && barMode && !draft && !layout;
function barHome() {
  return view("views/bar", {
    stockCount: S.bag.length,
    cold: storedIn("fridge").length,
    dry: storedIn("pantry").length,
    barName: activeBar().name,
    stageSwitch: classicBar ? "제조 바" : "기존 홈바",
    bartenderAccess: '<button class="bartenderAccess" onclick="'+(bartenderArt&&bartenderConfig.visible?'bartenderTalk()':'bartenderSetup()')+'">바텐더</button>',
    shortcut: typeof menuShortcutHTML==="function" ? menuShortcutHTML():"",
  });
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
  return view("views/fridge", {
    bottles: order
      .map((k) =>
        view("components/fridge-item", {
          id: k,
          label: displayItem(k),
          icon: graphic(k),
        }),
      )
      .join(""),
    emptySlots: "<i></i>".repeat(
      Math.max(28, Math.ceil(keys.length / 7) * 7) - keys.length,
    ),
  });
}
const dockItems = [
  [2, "스톡", "M3 7h18v14H3zM2 3h20v4H2zM9 11h6"],
  [8, "바", "M3 21V5h18v16M3 14h18M7 14V9h3v5M15 14V7h2v7M1 21h22"],
  [0, "레시피", "M4 4h16L12 13zM12 13v7M7 20h10"],
  [9, "메뉴", "M4 3h16v18H4zM8 8h8M8 12h8M8 16h5"],
];
function dock() {
  const activePage =
    page === 2 && !barMode
      ? 2
      : page === 2 || page === 7
        ? 8
        : page === 3 || page === 9
          ? 9
          : 0;
  return dockItems
    .filter(([id])=>id!==8||typeof menuPrefs==="undefined"||!menuPrefs().pro)
    .map(([id, label, icon]) =>
      view("components/nav-button", {
        active: activePage === id ? "on" : "",
        id,
        label,
        icon,
      }),
    )
    .join("");
}
