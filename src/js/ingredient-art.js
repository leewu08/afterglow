// v0.6.0 · 재료 번호 → 병형, 윗단, 반폭, 유리/내용물, 마개, 라벨, 문양, 장식
// 화면 표시 전용. 재료 번호나 저장 상태에 디자인 정보를 섞지 않는다.
const glassArt = {
  0: "block 8 12 65daca d29554 ivory agave cork",
  1: "tall 3 9 bceaff ff802f orange sun",
  3: "tall 2 10 a1dfec d73e56 ivory sail",
  5: "arch 2 10 55ccee 244572 navy sprig",
  7: "orb 10 14 d17637 f0b85e dark crown cork",
  8: "block 4 10 f52e52 2368a5 navy star ribs",
  9: "wine 3 10 ab3451 d74749 ivory moon",
  10: "soda 4 9 69d7f6 50cdeb blue fizz bubbles",
  13: "cola 6 10 743648 c83947 red wave",
  14: "fizz 1 10 76ac62 9adccf ivory star foil",
  15: "arch 5 11 ff722d 427ab9 blue sun",
  17: "pour 2 9 c8eff4 bac4df ivory drop",
  18: "wine 1 9 b6dd76 409975 green moon",
  19: "block 8 13 f19839 864033 dark star cork",
  21: "small 15 8 a46535 ffda38 paper sprig",
  22: "flask 6 11 9bdffc c6f6ff blue drop",
  23: "flask 5 11 d88a3c 4f995c green grain",
  25: "soda 5 10 e7c451 76ba68 green bolt bubbles",
  26: "arch 4 11 8bc93f dfb84d ivory cross seal",
  27: "tall 1 9 76b371 d12f47 straw cherry wrap",
  28: "orb 8 12 ff9b46 c2633e ivory fruit",
  29: "fizz 0 11 427c59 ffcb72 dark crown foil",
  30: "bell 6 12 a477ef 7144a1 lilac bloom",
  32: "cone 7 11 ffc369 5cd4ba teal agave",
  35: "pour 3 10 f33159 eb3e56 red fruit",
  36: "tall 0 8 c1e5fa b8c4de ice peak",
  37: "flask 7 11 87473e d99653 ivory bean",
  38: "bell 5 12 743b38 ea4343 gold sun",
  40: "arch 8 11 bd723e ffdf93 gold bolt",
  43: "tall 1 9 c3e8ee f4cd49 gold fruit",
  44: "block 9 12 b9592a e57831 ivory sash",
  47: "cone 6 11 bcebe2 459555 green cane",
  49: "arch 4 10 efa340 b04439 ivory grain cork",
  50: "orb 6 13 d67a36 b03e4b red crown seal",
  51: "block 9 11 804937 c79762 dark bean",
  53: "block 7 10 f5dbbc d8a871 ivory bean",
  54: "bell 4 10 40d78c 30996b green sprig",
  55: "bell 3 9 b9f4eb 6fd5bf ice sprig",
  56: "wine 1 10 d4d675 d8a059 ivory grape",
  57: "cone 5 11 813b87 a94781 lilac grape",
  58: "block 10 13 e59e4b cb7848 gold cross cork",
  59: "flask 9 12 90bfab bc7652 dark agave cork",
  60: "arch 4 10 f3d93d 639147 gold cross seal",
  61: "bell 7 13 926038 c23d3e ivory cross seal",
  62: "small 13 8 eb3752 e44849 ivory heart",
  63: "block 2 10 388be0 375192 ice crown",
  64: "tall 3 10 59414e 439479 dark sprig",
  65: "cone 3 10 78dec3 afc5dc teal sprig",
  66: "pour 5 10 f5ae39 e68f37 gold bee",
  67: "orb 7 12 68bfa9 c39851 dark cat cork",
  68: "small 16 9 ff912e f69830 orange sun",
  69: "orb 9 13 e89641 7aaf4c green fruit cork",
  70: "arch 6 11 f44836 50964d green fruit",
  71: "tall 5 9 794338 ca6528 orange wave wrap",
  72: "small 12 8 ed492d 43a657 diamond bolt",
  75: "orb 8 11 753569 67367f lilac grape",
  76: "orb 6 14 c3723c b4453c ivory star cork",
  77: "bell 6 11 308fea d6ca86 blue fruit",
  78: "small 14 9 9c513a 7e4163 dark bloom",
  79: "tall 4 9 a6e0db 5ccbbd teal sun",
  81: "wine 4 10 d9e28f 8eb34c green sail",
  82: "pour 3 9 e73779 c94278 pink grape",
  84: "arch 3 10 efcd72 d74140 ivory bloom",
  85: "cone 1 11 69df84 36495c dark eye",
  86: "orb 10 13 6a3738 30314d dark sail",
  87: "bell 6 12 f7ac36 45997b gold palm",
  88: "flask 4 10 edb85f e2514b red sail",
  89: "pour 4 10 ffad35 903c87 lilac fruit",
  90: "tall 2 9 49334c 3b7bc1 blue peak seal",
  91: "block 11 13 c66034 683a36 ivory nut ribs",
  92: "orb 11 14 b52263 fecd76 gold grape belt",
  93: "bell 5 13 b66438 d63241 ivory sash seal",
  94: "arch 7 11 eb9a4f ae6540 teal sail cork",
  95: "flask 7 12 9f542f ac3548 red star",
  96: "flask 6 12 67424a 383148 dark wave",
  97: "monk 5 12 a65c33 67322f ivory nut rope",
  100: "block 6 11 96d2c0 d19358 teal agave cork",
  101: "tall 1 10 c5e9db cb3738 gold palm",
  102: "arch 5 11 9b913c 57995a green heart",
  105: "bell 8 13 563040 3e2d47 dark cross cork",
  106: "pour 5 9 ba6233 a55338 dark cane",
  107: "cone 6 12 e7c05f d7a054 ivory agave cork",
  108: "flask 3 10 bee9f8 5eabe7 blue sail",
  109: "bell 7 11 de7631 c34730 orange palm",
  110: "block 8 11 985535 b78045 dark cane",
  111: "bell 5 11 ff8a2a ffbc53 orange fruit",
  112: "pour 3 11 f2d9af bd9069 ivory nut",
  113: "orb 7 13 ffa061 ed9772 pink fruit",
  116: "wine 0 10 80314f cd455a dark grape",
  117: "orb 9 14 b26232 b78751 gold sail cork",
  118: "block 5 10 d78b34 c44535 red sash",
  119: "arch 5 12 756330 c7a462 ivory peak cork",
  120: "cone 2 9 b2e5e9 c69354 ivory sun cork",
  122: "arch 6 12 c67732 348e5c green palm",
  124: "tall 0 9 efe7d0 d6a961 ivory bloom",
  125: "orb 5 12 ffaf32 854799 lilac sun",
  127: "bell 9 12 9e4a39 b09658 dark grape cork",
  129: "wine 3 9 b13646 eb5650 red moon",
  130: "arch 6 10 694244 b5343b red sprig",
  131: "small 9 9 cbeefa ec9537 ivory bloom",
  132: "small 15 10 79453a 6e423d gold bloom",
  133: "tall 4 10 ac354d d43844 red cherry",
  134: "fizz 2 10 91b05e d993c6 pink fizz foil",
  135: "flask 4 11 ffae84 de6670 pink heart",
  136: "wine 4 10 cd853b b98549 gold grape",
  137: "wine 5 10 a35d37 673943 ivory cross",
  138: "arch 5 10 8b2645 be3449 dark cherry",
  139: "tall 3 10 c3d990 578f66 green bloom",
  140: "pour 1 9 f3ac29 342a48 ivory bee",
  142: "cone 4 11 aedfa3 41985c green cane cork",
  143: "block 7 12 c07838 ac3e35 gold star cork",
  144: "flask 5 10 813f39 862943 ivory bloom",
  145: "spire 0 9 c6e8fc 94b6d8 ice grape",
  147: "tall 5 9 f6da73 fdce51 gold bloom",
  148: "orb 10 12 633343 ca9636 gold palm cork",
  149: "flask 5 11 f5b53b e0494b red sun",
  150: "block 9 13 8b4935 cda860 gold cane ribs",
  152: "tall 2 10 489967 2764af gold star",
};
const artLabels = {
  ivory: "ffe4b6 743745",
  dark: "30223e ffc462",
  orange: "ff933d 682f40",
  navy: "283761 89eaff",
  blue: "346aba fff1d9",
  green: "276451 d3f79c",
  red: "bc2947 fff2ca",
  gold: "ffcd59 803747",
  lilac: "ebc9fb 783b87",
  pink: "ffb4b5 992653",
  ice: "ecfaff 5374a4",
  teal: "216979 93ffe1",
  paper: "fff4d6 754050",
  straw: "efc273 9c3142",
  diamond: "fff6c9 389754",
};
// 5×5 비트맵 문장
const artMarks = {
  agave: [4, 21, 21, 14, 4],
  sun: [21, 14, 31, 14, 21],
  sail: [4, 6, 23, 31, 14],
  sprig: [1, 19, 14, 12, 20],
  crown: [21, 31, 14, 0, 14],
  star: [4, 31, 14, 10, 17],
  moon: [6, 12, 12, 13, 6],
  fizz: [3, 19, 0, 12, 12],
  wave: [0, 9, 22, 0, 0],
  drop: [4, 4, 14, 14, 4],
  grain: [5, 22, 13, 6, 4],
  bolt: [6, 12, 31, 6, 12],
  cross: [4, 31, 4, 4, 4],
  cherry: [6, 5, 10, 27, 27],
  fruit: [2, 14, 31, 27, 14],
  bloom: [4, 27, 14, 27, 4],
  peak: [4, 10, 17, 21, 31],
  bean: [6, 13, 27, 22, 12],
  bee: [17, 14, 0, 14, 4],
  cat: [17, 31, 21, 31, 14],
  grape: [7, 31, 14, 14, 4],
  heart: [10, 31, 31, 14, 4],
  eye: [0, 14, 21, 14, 0],
  nut: [4, 14, 22, 22, 12],
  palm: [10, 31, 21, 4, 4],
  cane: [5, 22, 4, 14, 4],
  sash: [1, 3, 6, 12, 24],
};
function artPen() {
  let svg = "";
  function p(x, y, w, h, color, alpha = 1) {
    if (w > 0 && h > 0)
      svg +=
        '<path fill="#' +
        color +
        '"' +
        (alpha === 1 ? "" : ' opacity="' + alpha + '"') +
        ' d="M' +
        x +
        " " +
        y +
        "h" +
        w +
        "v" +
        h +
        "h-" +
        w +
        'Z"/>';
  }
  p.mark = (name, x, y, c, size = 1) =>
    artMarks[name].forEach((bits, j) => {
      for (let i = 0; i < 5; i++)
        if (bits & (16 >> i)) p(x + i * size, y + j * size, size, size, c);
    });
  p.end = (box) =>
    '<svg viewBox="0 0 ' +
    box +
    '" aria-hidden="true" shape-rendering="crispEdges">' +
    svg +
    "</svg>";
  return p;
}
// 병목에서 바닥까지 [높이, 반폭] 순으로 쌓는다. 몸통과 바닥은 같은 기준선에 맞춘다.
function bottle(k) {
  const [shape, t, b, tone, cap, style, symbol, trim] = glassArt[k].split(" ");
  const top = +t,
    w = +b,
    p = artPen(),
    light = "fff9dc",
    shade = "211432",
    gold = "ffd477";
  const [paper, ink] = artLabels[style].split(" ");
  const neck =
    shape === "pour" || shape === "spire"
      ? 2
      : shape === "small" || shape === "wine"
        ? 3
        : 4;
  const shoulder =
    top +
    ({
      tall: 13,
      wine: 15,
      fizz: 15,
      spire: 22,
      pour: 15,
      small: 10,
      orb: 10,
      cola: 11,
      soda: 12,
      monk: 8,
    }[shape] || 9);
  const rows = [[shoulder, neck]];
  function step(y, r) {
    rows.push([y, r]);
  }
  switch (shape) {
    case "block":
      step(shoulder + 2, w - 2);
      step(49, w);
      break;
    case "orb":
      step(shoulder + 3, 6);
      step(shoulder + 5, w - 4);
      step(shoulder + 9, w - 2);
      step(43, w);
      step(47, w - 2);
      step(49, w - 4);
      break;
    case "bell":
      step(shoulder + 3, 6);
      step(shoulder + 7, w - 2);
      step(34, w - 3);
      step(40, w - 1);
      step(49, w);
      break;
    case "cone":
    case "spire":
      step(shoulder + 4, 5);
      step(shoulder + 8, 6);
      step(33, w - 3);
      step(39, w - 2);
      step(44, w - 1);
      step(49, w);
      break;
    case "soda":
    case "cola":
      step(shoulder + 3, 5);
      step(shoulder + 6, 7);
      step(31, w);
      step(36, w - 1);
      step(41, w - 2);
      step(45, w - 1);
      step(49, w);
      break;
    case "flask":
      step(shoulder + 2, 6);
      step(shoulder + 4, w - 2);
      step(41, w);
      step(47, w - 1);
      step(49, w - 2);
      break;
    case "fizz":
    case "wine":
      step(shoulder + 4, 5);
      step(shoulder + 7, 7);
      step(shoulder + 9, w - 1);
      step(49, w);
      break;
    case "monk":
      step(shoulder + 3, 7);
      step(shoulder + 9, 9);
      step(33, 8);
      step(40, 10);
      step(49, w);
      break;
    default:
      step(shoulder + 2, neck + 2);
      step(shoulder + 4, w - 2);
      step(shoulder + 7, w - 1);
      step(49, w);
  }
  step(51, rows.at(-1)[1] - 1);
  p(16 - w, 51, 2 * w, 2, "100a21", 0.75);
  let y = top + 3;
  for (const [end, r] of rows) {
    const x = 16 - r,
      h = end - y;
    p(x, y, 2 * r, h, tone);
    p(x + r, y, r, h, shade, 0.18);
    p(15 + r, y, 1, h, shade, 0.55);
    p(x + 1, y, r > 6 ? 2 : 1, h, "ffffff", 0.44);
    if (y >= shoulder) p(x + 3, y, 1, h, light, 0.18);
    if (y < shoulder) p(x, y, 2 * r, h, "cbe9ff", 0.28);
    y = end;
  }
  const base = rows.at(-1)[1];
  p(16 - base, 49, 2 * base, 2, shade, 0.44);
  p(17 - base, 49, base, 1, light, 0.78);
  p(16 - neck, shoulder, 2 * neck, 1, light, 0.8);
  p(16 - neck - 1, top, neck * 2 + 2, 5, cap);
  p(16 - neck - 1, top, neck * 2 + 2, 1, light, 0.84);
  p(15 + neck, top + 1, 2, 4, shade, 0.42);
  p(16 - neck, top + 6, neck * 2, 2, trim === "cork" ? cap : gold);
  if (trim === "foil" || trim === "wrap") {
    p(12, top + 3, 8, shoulder - top, cap);
    p(13, top + 3, 2, shoulder - top, light, 0.48);
    p(11, shoulder, 10, 2, gold);
  }
  if (trim === "cork") {
    p(10, top, 12, 4, cap);
    p(11, top, 9, 1, gold);
    p(11, top + 5, 10, 2, gold);
    p(11, top + 6, 10, 1, shade, 0.5);
  }
  if (shape === "pour") {
    p(13, top, 6, 6, cap);
    p(14, top, 7, 2, light);
    p(12, top + 6, 8, 3, cap);
  }
  if (trim === "bubbles")
    for (const [x, a] of [
      [11, 24],
      [16, 19],
      [19, 23],
      [14, 43],
      [19, 46],
    ])
      p(x, a, 2, 2, light);
  if (trim === "ribs" || trim === "wrap")
    for (let a = 25; a < 49; a += 4)
      p(17 - w, a, w * 2 - 2, 2, trim === "wrap" ? gold : light, 0.45);
  const cy =
    shape === "small" ? 37 : shape === "soda" || shape === "cola" ? 30 : 35;
  let r = Math.min(
    w - 2,
    shape === "cone" || shape === "spire" || shape === "bell" ? 7 : 10,
  );
  if (style === "paper") r = 12;
  if (shape === "cola" || shape === "soda") r = 8;
  const label = (a, b, h, c) => p(16 - a, cy + b, 2 * a, h, c);
  if (style === "diamond") {
    for (let j = -4; j <= 4; j++) label(9 - 2 * Math.abs(j), j * 2, 2, paper);
  } else if (style === "paper") {
    label(r, -10, 22, paper);
    label(r, -8, 2, "638cb0");
    label(r, 7, 1, ink);
    label(r, 9, 1, "638cb0");
    for (let i = -4; i <= 4; i += 2) label(9, i, 1, "d0aca0");
    label(5, -5, 11, paper);
  } else if (["dark", "gold", "lilac", "teal"].includes(style)) {
    label(r, -5, 11, paper);
    label(r - 2, -7, 15, paper);
    label(r - 4, -9, 19, paper);
    label(r - 3, -7, 1, ink);
    label(r - 3, 7, 1, ink);
  } else {
    label(r, -7, 15, paper);
    label(r, -7, 1, ink);
    label(r, 6, 2, ink);
    if (style === "ivory") label(r - 3, -9, 2, paper);
  }
  if (trim === "belt" || trim === "rope") label(w, -1, 2, gold);
  const scale = r >= 6 ? 2 : 1;
  p.mark(
    symbol,
    16 - Math.floor(2.5 * scale),
    cy - Math.floor(2.5 * scale),
    ink,
    scale,
  );
  if (trim === "seal") {
    p(17, 20, 6, 7, gold);
    p(18, 21, 4, 5, "bc2640");
    p(19, 26, 2, 5, "bc2640");
  }
  if (trim === "rope") {
    p(8, 28, 16, 2, gold);
    p(20, 29, 2, 14, gold);
    p(19, 42, 4, 3, gold);
  }
  return p.end("32 54");
}
// 원물과 포장재는 기존 정사각형 슬롯을 사용한다.
function pantryArt(k) {
  const p = artPen(),
    milk = "fff5dd",
    ice = "c2d6ed",
    shadow = "625077",
    leaf = "57af64",
    lime = "aff074",
    gold = "ffcb55",
    brown = "8c453a";
  function disc(x, y, r, c) {
    const cut = Math.ceil(r * 0.36);
    p(x - r + cut, y - r, 2 * (r - cut), 2 * r, c);
    p(x - r, y - r + cut, r * 2, 2 * (r - cut), c);
    if (r >= 5) p(x - r + 1, y - r + 1, 2 * r - 2, 2 * r - 2, c);
  }
  function stamp(x, y, c, rows) {
    rows.forEach((row, j) =>
      row.replace(/#+/g, (run, i) => {
        p(x + i, y + j, run.length, 1, c);
        return run;
      }),
    );
  }
  function cap(y, w, c) {
    p(12 - w, y, w * 2, 4, c);
    p(12 - w, y, w * 2, 1, milk, 0.72);
    p(11 + w, y + 1, 1, 3, shadow, 0.5);
    for (let i = 14 - w; i < 12 + w; i += 3) p(i, y + 1, 1, 2, shadow, 0.32);
  }
  function carton(y, c, mark, ink) {
    p(5, y, 13, 2, c);
    p(5, y, 11, 1, milk);
    for (let i = 0; i < 4; i++) p(5, y + 2 + i, 13 + i, 1, i < 2 ? ice : milk);
    p(5, y + 6, 11, 16 - y, milk);
    p(16, y + 6, 5, 16 - y, c);
    p(16, y + 6, 2, 16 - y, shadow, 0.4);
    p(5, y + 6, 11, 2, c);
    p(5, 19, 11, 3, c);
    p(6, y + 8, 9, 11 - y, c, 0.24);
    p.mark(mark, 8, Math.floor((y + 22) / 2), ink);
    p(7, y + 3, 4, 2, c);
  }
  function jar(y, w, c, lid, mark, ink) {
    const x = 12 - w;
    p(x + 2, y + 3, w * 2 - 4, 19 - y, ice);
    p(x, y + 5, w * 2, 16 - y, ice);
    p(x + 1, y + 6, w * 2 - 2, 15 - y, c);
    p(x + 2, y + 6, 2, 13 - y, milk, 0.6);
    p(10 + w, y + 5, 2, 16 - y, shadow, 0.39);
    p(x + 1, 20, w * 2 - 2, 1, shadow, 0.45);
    cap(y, w - 1, lid);
    if (mark) {
      p(8, 12, 9, 7, milk);
      p.mark(mark, 10, 13, ink);
    }
  }
  function pack(y, c, mark) {
    p(6, y, 12, 3, c);
    p(6, y + 1, 11, 1, milk);
    p(5, y + 3, 14, 18 - y, milk);
    p(4, y + 6, 16, 16 - y, ice);
    p(4, y + 5, 13, 15 - y, milk);
    p(4, 18, 13, 3, c);
    p(4, y + 5, 13, 2, c);
    p(17, y + 4, 3, 17 - y, c, 0.58);
    p.mark(mark, 8, Math.floor((y + 19) / 2), c);
  }
  switch (k) {
    case 2:
    case 6:
    case 16: {
      const c = k === 2 ? "87d848" : k === 6 ? "ffe065" : "ff983e",
        dark = k === 2 ? "429854" : k === 6 ? "eba334" : "dc5338";
      p(10, 3, 2, 5, leaf);
      p(12, 2, 6, 3, leaf);
      p(14, 2, 4, 1, lime);
      disc(10, 13, 8, dark);
      disc(9, 12, 7, c);
      if (k === 6) {
        p(1, 11, 3, 4, c);
        p(16, 10, 4, 4, c);
      }
      p(5, 8, 4, 2, milk);
      p(4, 10, 2, 2, milk);
      if (k !== 16) {
        disc(16, 16, 7, dark);
        disc(16, 16, 6, milk);
        disc(16, 16, 5, k === 2 ? lime : gold);
        p(15, 11, 1, 10, milk);
        p(11, 16, 10, 1, milk);
        for (let i = -3; i <= 3; i++) {
          p(16 + i, 16 + i, 1, 1, milk);
          p(16 - i, 16 + i, 1, 1, milk);
        }
      } else {
        p(16, 12, 2, 6, dark);
        p(9, 19, 6, 2, dark);
        p(12, 14, 1, 1, dark);
      }
      break;
    }
    case 11:
    case 31: {
      const basil = k === 31;
      p(11, 6, 2, 17, leaf);
      for (const [x, y, dir] of basil
        ? [
            [3, 9, 1],
            [13, 3, -1],
          ]
        : [
            [3, 12, 1],
            [13, 9, -1],
            [3, 4, 1],
            [12, 1, -1],
          ]) {
        if (basil) {
          disc(x + 4, y + 5, 5, "35885d");
          disc(x + 4, y + 4, 4, leaf);
        } else
          stamp(x, y, leaf, [
            "###",
            "######",
            "#######",
            ".#######",
            ".######",
            "..######",
            "....####",
          ]);
        for (let i = 0; i < 4; i++)
          p(
            x + (dir === 1 ? 1 + i * 2 : 6 - i * 2),
            y + 1 + i * 2,
            2,
            2,
            basil ? "8cd765" : lime,
          );
      }
      break;
    }
    case 115:
      stamp(3, 0, leaf, [
        "....##..##",
        ".....##.##...##",
        "##...#####..##",
        ".###.####..###",
        "..###########",
        "...#########",
        ".....######",
        "......####",
      ]);
      p(10, 3, 2, 6, lime);
      p(7, 5, 2, 3, lime);
      disc(12, 15, 8, "d47938");
      disc(11, 14, 7, gold);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 3; i++)
          p(6 + 4 * i + (j % 2) * 2, 10 + j * 3, 2, 2, "db8838");
      p(7, 9, 3, 1, milk);
      break;
    case 99:
      for (const [x, y, r] of [
        [6, 17, 4],
        [9, 12, 4],
        [7, 8, 4],
        [12, 14, 4],
        [16, 11, 4],
        [18, 6, 3],
        [18, 17, 3],
      ]) {
        disc(x, y, r, "bc6f40");
        disc(x - 1, y - 1, r - 1, "f2b65a");
        p(x - 2, y - 2, 2, 1, milk);
      }
      break;
    case 141:
      stamp(2, 6, "fa424b", [
        "............######",
        "...........#######",
        "..........########",
        "..........########",
        ".........#########",
        ".........########",
        "........#########",
        ".......#########",
        "......#########",
        ".....#########",
        "....#########",
        "...########",
        "..#######",
        ".######",
        "####",
      ]);
      p(16, 4, 5, 3, leaf);
      p(19, 1, 2, 4, lime);
      p(14, 8, 2, 3, "ffb471");
      p(12, 11, 2, 2, "ffb471");
      break;
    case 121:
      for (const [x, y, d] of [
        [5, 9, 1],
        [12, 5, 0],
        [19, 10, -1],
      ]) {
        for (let i = 0; i < 6; i++) p(x - 1 + d * i, y + i * 2, 2, 2, "bd7952");
        disc(x, y, 3, brown);
        p(x - 2, y - 2, 3, 2, "eba466");
        p(x - 3, y + 2, 6, 1, "e5a15b");
      }
      break;
    case 20:
      for (const [x, y] of [
        [3, 14],
        [13, 14],
        [8, 6],
      ]) {
        p(x, y, 8, 8, ice);
        p(x, y, 6, 6, milk);
        p(x, y, 8, 2, "ffffff");
        p(x + 2, y + 3, 1, 1, ice);
      }
      break;
    case 4:
      pack(3, "629fea", "fizz");
      break;
    case 12:
      pack(1, "47976b", "cane");
      break;
    case 104:
      pack(4, "e1678e", "heart");
      break;
    case 126:
      pack(6, "a45c38", "bloom");
      break;
    case 24:
      jar(4, 8, milk, "ee95ab", "star", "bb5c84");
      break;
    case 33:
    case 73:
      jar(
        6,
        6,
        k === 33 ? milk : "c5d28c",
        k === 33 ? "90b4d7" : leaf,
        k === 33 ? null : "sprig",
        leaf,
      );
      if (k === 33) {
        p(7, 14, 10, 4, "5a90d5");
        p(9, 15, 6, 1, milk);
      }
      p(9, 5, 6, 2, ice);
      for (let i = 9; i <= 15; i += 3) p(i, 6, 1, 1, shadow);
      break;
    case 74:
      disc(12, 8, 6, "985339");
      p(10, 1, 4, 2, ice);
      p(8, 10, 8, 9, "b5633c");
      p(6, 17, 12, 5, brown);
      p(6, 12, 12, 2, gold);
      p(9, 5, 2, 4, "eead6f");
      p(9, 14, 2, 6, "e69757");
      break;
    case 34:
    case 45:
      p(5, 4, 14, 17, ice);
      p(6, 3, 12, 19, milk);
      p(5, 6, 14, 14, k === 34 ? "ff7394" : "54cbbb");
      p(6, 6, 2, 14, milk, 0.52);
      p(17, 6, 2, 14, shadow, 0.45);
      p(6, 3, 12, 1, ice);
      disc(12, 13, 5, k === 34 ? milk : brown);
      disc(12, 13, 3, k === 34 ? "fa5858" : milk);
      if (k === 34) {
        p(12, 10, 1, 6, milk);
        p(9, 13, 6, 1, milk);
      } else p(9, 9, 6, 3, leaf);
      break;
    case 39:
    case 103: {
      const espresso = k === 39,
        y = espresso ? 12 : 8,
        c = espresso ? milk : "ed8276";
      p(15, y + 1, 7, 7, c);
      p(16, y + 3, 4, 3, "30213d");
      p(3, y, 14, 18 - y, c);
      p(5, 18, 10, 2, c);
      p(5, y, 10, 3, espresso ? "ab592c" : "6b3540");
      p(6, y, 7, 1, "ecaa69");
      p(4, y + 3, 2, 14 - y, "ffffff", 0.65);
      p(1, 20, 19, 2, ice);
      for (const x of [7, 12]) {
        p(x, y - 5, 1, 3, ice);
        p(x + 1, y - 7, 1, 2, milk);
      }
      break;
    }
    case 41:
      carton(1, "b32c58", "grape", "ac2041");
      break;
    case 42:
      carton(2, "ff877c", "sun", "ca5246");
      break;
    case 46:
      carton(1, gold, "palm", leaf);
      break;
    case 52:
      carton(4, "6ca6ef", "drop", "467ccb");
      break;
    case 83:
      carton(3, ice, "drop", shadow);
      break;
    case 123:
      carton(2, "90c969", "cane", "318567");
      break;
    case 128:
      carton(3, "ffb443", "fruit", "f48428");
      break;
    case 48:
      jar(7, 9, "ffb195", "fc8162", "fruit", "d95664");
      break;
    case 80:
      jar(6, 10, "ffa637", "ca7530", "bee", brown);
      break;
    case 98:
      jar(8, 9, "ffb431", "a44a93");
      for (let i = 0; i < 6; i++) p(6 + i * 2, 15 + ((i * 2) % 5), 1, 2, brown);
      break;
    case 114:
      jar(5, 7, gold, "f79937", "drop", brown);
      break;
    case 146:
      jar(6, 8, "edaa3c", leaf, "bloom", "dc8b27");
      break;
    case 151:
      jar(3, 7, "ffab76", brown, "wave", brown);
      break;
    default:
      pack(4, shadow, "star");
  }
  return p.end("24 24");
}
const artCache = new Map();
function graphic(k) {
  if (k >= baseItemCount)
    k = customIcons[S.customItems[k - baseItemCount].group];
  if (!artCache.has(k))
    artCache.set(
      k,
      view("components/ingredient-icon", {
        svg: glassArt[k] ? bottle(k) : pantryArt(k),
      }),
    );
  return artCache.get(k);
}
