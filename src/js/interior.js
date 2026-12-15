// 인테리어는 진열대 좌표와 별도로 저장한다. 이전 배경 번호도 읽는다.
const interiors = ["클래식 브릭", "월넛 재즈", "네온 시티", "선셋 비치"];
function interiorOf(bar = activeBar()) {
  const theme = bar.interior ?? (bar.data || S).room?.theme ?? 0;
  return interiors[theme] ? theme : 0;
}
function changeInterior(step) {
  const b = activeBar(),
    prev = b.interior;
  b.interior = (interiorOf() + step + interiors.length) % interiors.length;
  if (!save()) {
    b.interior = prev;
    return alert("테마를 저장하지 못했어요. 저장 공간을 확인해 주세요.");
  }
  drawInterior();
}
function drawInterior() {
  const t = layout ? layout.theme : interiorOf();
  document.body.dataset.interior = inRoom() || layout ? String(t) : "";
  const panel = $("#interiorName");
  if (!panel) return;
  panel.textContent = interiors[t];
  const canvas = $("#barView");
  canvas.hidden = !t;
  if (!t) return;
  const g = canvas.getContext("2d");
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const bands = (palette) =>
    palette.forEach((c, i) => rect(0, i * 6, 180, 6, c));
  function disk(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      const dx = Math.round(Math.sqrt(r * r - i * i));
      rect(x - dx, y + i, dx * 2 + 1, 1, c);
    }
  }
  const star = (x, y, c) => {
    rect(x, y, 1, 3, c);
    rect(x - 1, y + 1, 3, 1, c);
  };
  if (t === 1) {
    rect(0, 0, 180, 48, "#301619");
    for (let x = 0; x < 180; x += 6) {
      rect(x, 0, 2, 48, "#552228");
      rect(x + 2, 0, 1, 48, "#7e3530");
      rect(x + 5, 0, 1, 48, "#1a1017");
    }
    for (const x of [20, 160]) {
      rect(x - 1, 0, 2, 16, "#150f18");
      for (let i = 0; i < 21; i++)
        rect(x - 9 - i, 20 + i, 19 + 2 * i, 1, "#ff8f282e");
      for (let i = 0; i < 7; i++)
        rect(x - 3 - i, 13 + i, 7 + 2 * i, 1, i % 2 ? "#a24c27" : "#c77732");
      rect(x - 10, 20, 21, 2, "#ffcb70");
      rect(x - 5, 22, 11, 2, "#fff5b8");
    }
    rect(47, 5, 86, 36, "#ab6539");
    rect(48, 6, 84, 34, "#27131b");
    for (const x of [67, 112]) {
      disk(x, 23, 14, "#0e0c14");
      disk(x, 23, 11, "#2a2026");
      disk(x, 23, 10, "#151117");
      disk(x, 23, 5, "#b3462c");
      disk(x, 23, 2, "#ffcd76");
      for (let j = 0; j < 6; j++) rect(x - 9 + j, 18 - j, 2, 1, "#625058");
    }
    for (let i = 0; i < 8; i++) {
      rect(82 + i * 2, 29 - (i % 4) * 3, 1, 6 + (i % 4) * 3, "#dd9749");
    }
    rect(0, 44, 180, 2, "#b56a35");
    rect(0, 46, 180, 2, "#341518");
  } else if (t === 2) {
    bands([
      "#110e37",
      "#251458",
      "#412078",
      "#652593",
      "#b83796",
      "#ff608c",
      "#612270",
      "#191335",
    ]);
    disk(92, 22, 16, "#ffbc87");
    for (let i = 0; i < 6; i++)
      rect(74, 21 + i * 3, 36, 1 + Math.floor(i / 3), "#ee5192");
    for (let i = 0; i < 41; i++)
      rect((i * 37) % 180, (i * i) % 17, 1, 1, "#ecdfff");
    for (const x of [32, 58, 118, 153]) star(x, x % 13, "#a3faff");
    for (let layer = 0; layer < 2; layer++) {
      let x = 0;
      for (let j = 0; x < 180; j++) {
        const w = 5 + ((j * 7 + layer * 3) % 9);
        const y =
          10 +
          layer * 11 +
          ((j * 13 + layer * 9) % 16) +
          Math.floor((90 - Math.abs(x - 90)) / 6);
        const c = layer ? "#100f28" : "#351b56";
        rect(x, y, w, 48 - y, c);
        rect(x + 2, y - 2, w - 4, 2, c);
        if (j % 3 === 0) {
          rect(x + 3, y - 7, 1, 7, c);
          rect(x + 3, y - 7, 1, 1, "#ff516c");
        }
        for (let a = 1; a < w - 1; a += 3)
          for (let b = y + 2; b < 47; b += 3)
            if ((a * b + j) % 5 < 2)
              rect(x + a, b, 2, 1, (b + j) % 2 ? "#44dae9" : "#f799e6");
        x += w + 1;
      }
    }
    rect(0, 46, 180, 2, "#121434");
  } else {
    bands([
      "#85458a",
      "#cb567d",
      "#fc7774",
      "#ffa65f",
      "#ffd376",
      "#2a9999",
      "#16757f",
      "#125367",
    ]);
    disk(104, 24, 10, "#fff1a2");
    rect(0, 30, 180, 2, "#69d3b3");
    for (let i = 0; i < 76; i++)
      rect((i * 71) % 180, 32 + ((i * 7) % 16), 2 + (i % 7), 1, "#74e3c377");
    for (let i = 0; i < 9; i++)
      rect(98 + (i % 3) * 3, 30 + 2 * i, 16 - i, 1, "#ffd481");
    for (const x of [52, 65, 132]) {
      rect(x, (x % 9) + 9, 3, 1, "#5b3260");
      rect(x + 3, (x % 9) + 10, 1, 1, "#5b3260");
      rect(x + 4, (x % 9) + 9, 3, 1, "#5b3260");
    }
    for (const side of [-1, 1]) {
      const ink = "#122031",
        px = (x, y, w, h) => rect(side === 1 ? x : 180 - x - w, y, w, h, ink);
      const offset = side === 1 ? 0 : 6;
      for (let i = 0; i < 34; i++)
        px(
          26 - Math.floor((i * i) / 75),
          14 + i + offset,
          3 + Math.floor(i / 13),
          1,
        );
      for (const [dx, dy] of [
        [-1, -2],
        [1, -2],
        [-1, 1],
        [1, 1],
        [-1, 3],
        [1, 3],
      ])
        for (let i = 0; i < 20; i++) {
          const y =
            13 + offset + Math.round((i * dy) / 6 + (i - 9) ** 2 / 17 - 4);
          px(27 + i * dx, y, 2, i < 16 ? 3 + (i % 3) : 2);
        }
      for (let i = 0; i < 42; i++) px(i, 39 + Math.floor(i / 5), 1, 10);
    }
  }
}
