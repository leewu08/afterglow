// 손님 쪽 카운터는 뒤쪽 가구와 별개의 평면에 있다.
// 높이는 화면에서 상판 위쪽까지 보이는 전면의 비율이다.
function fitCounter(r, o) {
  const H = wallHeight(r);
  o.w = clampRoom(Math.round(o.w), 720, wallSpan);
  o.x = clampRoom(Math.round(o.x), -wallOrigin, wallSpan - wallOrigin - o.w);
  o.y = clampRoom(Math.round(o.y), Math.round(0.55 * H), Math.round(0.81 * H));
  o.ratio = (H * 0.5) / o.w;
}
function seatView(r) {
  const c = r.wall.counter,
    H = wallHeight(r);
  if (c.seated) return;
  const original = !c.asset;
  const stock = original && c.w === 1000 && c.y >= upperHeight(r);
  const preset = r.space?.plain && c.w === 940;
  const center = c.x + c.w / 2;
  c.asset ??= "counters/bar-counter.svg";
  c.seated = true;
  c.z ??= 10;
  // 초기 프리셋의 좌우 연장판만 통합한다. 추가 가구와 직접 옮긴 가구는 남긴다.
  const sideItems = [];
  if (preset)
    for (const id of moduleKeys(r)) {
      const o = r.wall[id];
      if (
        o.asset === c.asset &&
        o.y === 1120 &&
        o.w === 940 &&
        [-890, 950].includes(o.x) &&
        !o.locked
      ) {
        for (const key of childrenOf(r, id)) {
          const item = r.wall[key];
          sideItems.push({ key, x: item.x + item.w / 2, w: item.w });
        }
        delete r.wall[id];
      }
    }
  const previous = c.w;
  c.w = stock || preset ? wallSpan : Math.max(900, c.w);
  c.x = center - c.w / 2;
  c.y = stock || preset ? H * 0.675 : c.y;
  fitCounter(r, c);
  for (const id of childrenOf(r, "counter")) {
    const v = r.wall[id].link;
    v.scale *= previous / c.w;
  }
  for (const { key, x, w } of sideItems)
    connectChild(r, key, "counter", 0, (x - c.x) / c.w, w / c.w);
  if (stock) {
    const home = workDefaults(r);
    for (const k of ["fridge", "pantry", "menu"]) {
      const o = r.wall[k];
      if (!o.locked && o.y === home[k].y)
        o.y = Math.round(c.y - o.w * pieceRatio(r, k) + 25);
    }
    const b = r.wall.cabinet;
    if (!b.locked && b.y === 330 && b.w === 860) {
      b.w = Math.floor(Math.min(790, (c.y - 500) / pieceRatio(r, "cabinet")));
      b.x = center - b.w / 2;
      b.y = 279;
    }
    if (!r.wall.logo.locked && r.wall.logo.y === 230) r.wall.logo.y = 174;
    for (const [asset, u, w] of [
      ["tools/shaker.svg", 0.397, 144],
      ["tools/jigger.svg", 0.438, 83],
      ["tools/mixing-glass.svg", 0.613, 128],
    ]) {
      const id = createModule(r, { asset, x: 0, y: 0, w });
      connectChild(r, id, "counter", 0, u, w / c.w);
    }
  }
}
function pieceRatio(r, k) {
  const o = r.wall[k];
  if (isModule(o)) return aspectOf(o);
  return (
    {
      cabinet: r.height / 720,
      fridge: o.tall ? 1.48 : 0.78,
      pantry: o.tall ? 1.48 : 0.78,
      menu: 0.78,
      window: 48 / 180,
      logo: 0.17,
      lamp: 1.2,
      plant: 1.2,
    }[k] ?? (k.startsWith("pendant") ? 0.6 : 1)
  );
}
function support(r, k) {
  const o = r.wall[k],
    a = assetOf(o),
    id = a?.id;
  if (k === "counter") return r.space?.home ? "바닥" : "전면";
  if (a?.category === "lighting") {
    if (
      [
        "pendant",
        "dome",
        "cone",
        "globe",
        "cage",
        "chandelier",
        "lantern",
        "track",
        "spotlight",
      ].includes(id)
    )
      return "천장";
    if (id === "floor-lamp") return "바닥";
    if (["desk-lamp", "candle"].includes(id)) return "상판";
    return "벽";
  }
  if (k.startsWith("pendant")) return "천장";
  if (
    k === "fridge" ||
    a?.category === "utility" ||
    a?.category === "counters" ||
    ["tall", "ladder", "corner", "open-metal", "rug", "umbrella"].includes(id)
  )
    return "바닥";
  if (k === "cabinet" || k === "pantry") return "벽·바닥";
  if (
    o.product != null ||
    a?.category === "tools" ||
    a?.category === "electronics" ||
    id === "tabletop-menu" ||
    [
      "plant",
      "fern",
      "cactus",
      "vase",
      "basket",
      "books",
      "sculpture",
      "figurine",
      "globe",
      "tray",
      "coaster",
      "bottle-crate",
      "lantern-decor",
      "trophy",
    ].includes(id)
  )
    return "상판";
  return "벽";
}
function floorLine(r) {
  return Math.round(wallHeight(r) * 0.733);
}
function obstacle(r, k) {
  return (
    !r.wall[k].hidden &&
    !r.wall[k].link &&
    ["바닥", "벽·바닥"].includes(support(r, k))
  );
}
// 후면 가구만 충돌을 검사한다. 전면 카운터는 가구를 가릴 수 있다.
function settle(r, k) {
  const o = r.wall[k];
  if (!o || o.hidden || o.locked || k === "counter" || r.freePlace) return true;
  if (o.link) return fitSlot(r, k);
  const type = support(r, k),
    h = o.w * pieceRatio(r, k),
    floor = floorLine(r);
  if (type === "상판") {
    const c = r.wall.counter;
    if (c.hidden || c.locked) return false;
    const pos = (o.x + o.w / 2 - c.x) / c.w;
    connectChild(r, k, "counter", 0, c.flip ? 1 - pos : pos);
    return !!o.link && fitSlot(r, k);
  }
  if (type === "천장") o.y = Math.min(o.y, Math.round(wallHeight(r) * 0.34));
  if (type === "바닥" || (type === "벽·바닥" && o.y + h >= floor - 50))
    o.y = Math.max(0, Math.round(floor - h));
  if (!obstacle(r, k)) return true;
  const others = Object.keys(r.wall)
    .filter((j) => j !== k && obstacle(r, j))
    .filter((j) => {
      const b = r.wall[j];
      return o.y + h > b.y + 1 && b.y + b.w * pieceRatio(r, j) > o.y + 1;
    })
    .map((j) => r.wall[j]);
  const edges = others.flatMap((b) => [
    Math.floor(b.x - o.w - 6),
    Math.ceil(b.x + b.w + 6),
  ]);
  const valid = (x) =>
    x >= -wallOrigin &&
    x + o.w <= wallSpan - wallOrigin &&
    others.every((b) => x + o.w <= b.x || x >= b.x + b.w);
  const best = edges
    .filter(valid)
    .sort((x, y) => Math.abs(x - o.x) - Math.abs(y - o.x))[0];
  if (valid(o.x)) {
    if (!r.noSnap && Math.abs(best - o.x) < 25) o.x = best;
    return true;
  }
  if (best === undefined) return false;
  o.x = best;
  return true;
}
function adjustCounter(field, value) {
  const c = layout.wall.counter;
  if (c.locked) return;
  if (field === "width") {
    const w = (wallSpan * value) / 100;
    c.x += (c.w - w) / 2;
    c.w = w;
  } else c.y = wallHeight(layout) * (0.983 - value / 100);
  if (layout.space?.home) moduleBounds(layout, c);
  else fitCounter(layout, c);
  placeWall(layout);
}
function counterControls(r) {
  const c = r.wall.counter;
  return view("components/counter-controls", {
    width: Math.round((c.w / wallSpan) * 100),
    height: Math.round((0.983 - c.y / wallHeight(r)) * 100),
    disabled: c.locked ? "disabled" : "",
  });
}
function placementOption(key) {
  remember();
  layout[key] = !layout[key];
  rack();
}
function counterInput(input, key) {
  if (!input.dataset.edit) {
    remember();
    input.dataset.edit = "1";
  }
  adjustCounter(key, +input.value);
  input.nextElementSibling.value = input.value + "%";
  $("#roomUndo").disabled = false;
  $("#roomRedo").disabled = true;
}
// 같은 선반의 다른 물건과 겹치면 가장 가까운 빈 칸으로 옮긴다.
function fitSlot(r, key) {
  const o = r.wall[key],
    l = o.link;
  if (!l || r.freePlace) return true;
  const p = r.wall[l.parent],
    s = rowInfo(p, l.row),
    half = l.scale / 2;
  const taken = childrenOf(r, l.parent)
    .filter((j) => j !== key && !r.wall[j].hidden)
    .map((j) => r.wall[j].link)
    .filter((v) => v.row === l.row);
  const candidates = [
    l.u,
    s.left + half,
    s.right - half,
    ...taken.flatMap((v) => [
      v.u - v.scale / 2 - half - 0.002,
      v.u + v.scale / 2 + half + 0.002,
    ]),
  ];
  const x = candidates
    .filter(
      (x) =>
        x >= s.left + half - 1e-6 &&
        x <= s.right - half + 1e-6 &&
        taken.every((v) => Math.abs(v.u - x) >= (v.scale + l.scale) / 2 - 1e-6),
    )
    .sort((a, b) => Math.abs(a - l.u) - Math.abs(b - l.u))[0];
  if (x == null) return false;
  l.u = x;
  syncChild(r, o);
  return true;
}
