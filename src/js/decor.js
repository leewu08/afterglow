// 16칸 픽셀 도안. 같은 색으로 이어지는 픽셀을 하나의 직사각형으로 그린다.
const decorCatalog = {
  moon: [
    "네온 초승달",
    185,
    ["#783577", "#ff7bc3", "#fff2fb", "#7ffff6"],
    [
      ".....aaaa.......",
      "...aabbba.......",
      "..abbcca....d...",
      ".abcca.....ddd..",
      ".abca.......d...",
      "abcba...........",
      "abca............",
      "abca.....d......",
      "abca............",
      "abcba.........a.",
      ".abca........aba",
      ".abccb.....abca.",
      "..abccbbbbbcba..",
      "...abbccccbba...",
      ".....abbbba.....",
      "................",
    ],
  ],
  record: [
    "LP판",
    190,
    ["#0c0c1b", "#30314b", "#777396", "#fd735f", "#ffdda4"],
    [
      ".....aaaaaa.....",
      "...aabbbbaaaa...",
      "..abbaaaaaabaa..",
      ".abcaabbbbaaaba.",
      ".acaabaaabbaaba.",
      "abcabaaddaaababa",
      "abcaaaddddaaabba",
      "abaaaddeeddaaaba",
      "abaaaddeeddaaaba",
      "abbaaaddddaaacba",
      "ababaaaddaabacba",
      ".abaabbaaabaaca.",
      ".abaaabbbbaacba.",
      "..aabaaaaaabba..",
      "...aaaabbbbaa...",
      ".....aaaaaa.....",
    ],
  ],
  clock: [
    "벽시계",
    165,
    ["#5f323a", "#e9a960", "#ffe4ae", "#372137", "#ca5454"],
    [
      ".....aaaaaa.....",
      "...aabbbbbbaa...",
      "..abbccccccbba..",
      ".abcccdccccccba.",
      ".abcdbdcccbdcba.",
      "abccccdcccccccba",
      "abccccdcccccccba",
      "abcdccdddddcdcba",
      "abccccceccccccba",
      "abccccecccccccba",
      "abccceccccccccba",
      ".abcdccccccdcba.",
      ".abccccdcccccba.",
      "..abbccccccbba..",
      "...aabbbbbbaa...",
      ".....aaaaaa.....",
    ],
  ],
  cactus: [
    "꽃 선인장",
    145,
    [
      "#196254",
      "#54c886",
      "#bcf28c",
      "#ff688c",
      "#ffd65b",
      "#af4b40",
      "#ed9864",
    ],
    [
      ".......d........",
      "......ded.......",
      "......bdd....ba.",
      ".....cbba...cba.",
      "..bb.cbaa...cba.",
      ".cba.cbba...bba.",
      ".cba.cbaa.aabba.",
      ".cba.cbbaabbaa..",
      ".cbbabcbaaaa....",
      "..abbcbaa.......",
      "....acbba.......",
      "...ggggggggg....",
      "...gfffffgff....",
      "....ggggggf.....",
      "....gfggggf.....",
      ".....fffff......",
    ],
  ],
  cat: [
    "치즈 고양이",
    170,
    ["#813e3c", "#dc773d", "#ffb94c", "#fff1ce", "#302032", "#ff8d88"],
    [
      "................",
      "..b......b......",
      "..cc....cb......",
      "..cfccccfb......",
      "..cccbcbcb......",
      ".ccbcccccbb.....",
      ".cceccceccb.....",
      ".ccddfddccb.....",
      "..ccdddddba..bc.",
      "...bcdddcb...bc.",
      "...ccdddccb..bc.",
      "..bccdddccb..bc.",
      "..cccdddccb.ccb.",
      "..bccdddcbcccb..",
      "..cddccddcbbb...",
      "..aaaaaaaaa.....",
    ],
  ],
  tank: [
    "미니 수조",
    260,
    [
      "#212140",
      "#63729b",
      "#6eeced",
      "#358ec8",
      "#255490",
      "#ff9861",
      "#ffedab",
      "#49bb92",
    ],
    [
      "................",
      "................",
      "abbbbbbbbbbbbbba",
      "aaaaaaaaaaaaaaaa",
      "acccccccccccccca",
      "acddddddddddddba",
      "acdddcddddddcdba",
      "acddddddddddddba",
      "acdfdgffdddghdba",
      "abdfgffffddhhdba",
      "abdedgffdeehheba",
      "abehheeeeehehhba",
      "abhheheeghhehhba",
      "abgggbgggbbgggba",
      "aaaaaaaaaaaaaaaa",
      "................",
    ],
  ],
};
function decorArt(kind) {
  const [name, , colors, rows] = decorCatalog[kind];
  const body = rows
    .map((row, y) =>
      Array.from(
        row.matchAll(/([a-z])\1*/g),
        (m) =>
          '<rect x="' +
          m.index +
          '" y="' +
          y +
          '" width="' +
          m[0].length +
          '" height="1" fill="' +
          colors[m[1].charCodeAt(0) - 97] +
          '"/>',
      ).join(""),
    )
    .join("");
  return (
    '<svg class="sprite ' +
    kind +
    '" role="img" aria-label="' +
    name +
    '" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
    body +
    "</svg>"
  );
}
function decorKeys(r) {
  return Object.keys(r.wall).filter(
    (k) => /^decor\d+$/.test(k) && Object.hasOwn(decorCatalog, r.wall[k].kind),
  );
}
function renderDecor(r) {
  return decorKeys(r)
    .map(
      (k) =>
        '<div data-piece="' + k + '">' + decorArt(r.wall[k].kind) + "</div>",
    )
    .join("");
}
function pickDecor() {
  const dlg = document.createElement("dialog");
  dlg.className = "pricebox decorPicker";
  dlg.innerHTML = view("components/decor-picker", {
    choices: Object.entries(decorCatalog)
      .map(
        ([kind, [label]]) =>
          '<button data-kind="' +
          kind +
          '">' +
          decorArt(kind) +
          label +
          "</button>",
      )
      .join(""),
  });
  document.body.append(dlg);
  dlg.onclose = () => dlg.remove();
  dlg.querySelectorAll("[data-kind]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const kind = btn.dataset.kind;
        dlg.close();
        addDecor(kind);
      }),
  );
  dlg.showModal();
}
function addDecor(kind) {
  if (!layout || !editingWall) return;
  const port = $(".wallPort"),
    wall = $(".backWall");
  const center =
    ((port.getBoundingClientRect().left +
      port.clientWidth / 2 -
      wall.getBoundingClientRect().left) *
      wallSpan) /
      wall.getBoundingClientRect().width -
    wallOrigin;
  const w = decorCatalog[kind][1];
  let id = 1;
  while (layout.wall["decor" + id]) id++;
  remember();
  wallKey = "decor" + id;
  const x = center - w / 2;
  let y = wallHeight(layout) * 0.42 - w / 2;
  while (
    decorKeys(layout).some(
      (k) =>
        Math.abs(layout.wall[k].x - x) < 30 &&
        Math.abs(layout.wall[k].y - y) < 30,
    ) &&
    y < wallHeight(layout) - w
  )
    y += 60;
  layout.wall[wallKey] = { kind, x, y, w, hidden: false };
  rack();
}
function removeDecor() {
  if (!layout || !editingWall || !decorKeys(layout).includes(wallKey)) return;
  remember();
  delete layout.wall[wallKey];
  wallKey = "cabinet";
  rack();
}
