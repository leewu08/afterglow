// SVG 원문은 오프라인 실행본에 포함하되, 사용하는 그림만 URL로 변환한다.
const { catalog, images, presets } = studioData;
const imageCache = new Map();
function artUrl(path) {
  if (!imageCache.has(path))
    imageCache.set(
      path,
      "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(images[path])
          .replaceAll("'", "%27")
          .replaceAll("(", "%28")
          .replaceAll(")", "%29"),
    );
  return imageCache.get(path);
}
const spaceKeys = ["walls", "floors", "ceilings"];
const moduleKeys = (r) => Object.keys(r.wall).filter((k) => /^m\d+$/.test(k));
const assetOf = (o) => catalog[o?.asset];
const isModule = (o) => !!assetOf(o) || Number.isInteger(o?.product);
const moduleName = (o) => assetOf(o)?.name || items[o.product] || "재료";
const aspectOf = (o) =>
  o.ratio || (assetOf(o) ? assetOf(o).height / assetOf(o).width : 1.36);
const isParent = (o) => !!(assetOf(o)?.storage || assetOf(o)?.surfaceY != null);
const canPlace = (o) =>
  isModule(o) &&
  !isParent(o) &&
  (!["windows", "lighting"].includes(assetOf(o)?.category) ||
    ["candle", "desk-lamp"].includes(assetOf(o)?.id));
const lightDefaults = (color = "#ffc778") => ({
  on: true,
  color,
  power: 78,
  range: 180,
  opacity: 62,
});
const moduleWidths = {
  windows: 480,
  fridges: 380,
  cabinets: 620,
  counters: 1120,
  decor: 180,
  menus: 325,
  utility: 385,
  lighting: 240,
  electronics: 205,
  tools: 115,
};
function moduleBounds(r, o) {
  if (o.seated) return fitCounter(r, o);
  const ratio = aspectOf(o),
    H = wallHeight(r);
  o.w = clampRoom(Math.round(o.w), 36, Math.min(2900, Math.floor(H / ratio)));
  o.x = clampRoom(Math.round(o.x), -wallOrigin, wallSpan - wallOrigin - o.w);
  o.y = clampRoom(Math.round(o.y), 0, H - o.w * ratio);
}
function createModule(r, data) {
  const id = "m" + (r.nextModule = (r.nextModule || 0) + 1);
  const def = assetOf(data);
  const o = (r.wall[id] = {
    z: Math.max(10, ...moduleKeys(r).map((k) => r.wall[k].z)) + 1,
    ...data,
  });
  if (def?.category === "lighting") o.light ??= lightDefaults();
  moduleBounds(r, o);
  return id;
}
function rowInfo(parent, index) {
  const a = assetOf(parent),
    s = a.storage;
  if (!s)
    return {
      left: 0.04,
      right: 0.96,
      bottom: a.surfaceY / a.height,
      height: 0.52,
    };
  const y =
    s.shelfY[Math.min(index, s.shelfY.length - 1)] + (a.shelfOffset || 0);
  const top = index
    ? s.shelfY[index - 1] + 9
    : a.id === "fridge"
      ? 32
      : a.id === "liquor-cabinet"
        ? 52
        : 22;
  return {
    left: s.x[0] / a.width,
    right: s.x[1] / a.width,
    bottom: y / a.height,
    height: Math.max(15, y - top) / a.height,
  };
}
// 연결 정보만 부모의 비율로 저장한다. x,y,w는 인벤토리와 독립적인 화면 계산값이다.
function connectChild(r, key, parentKey, row = 0, u = 0.5, scale) {
  const o = r.wall[key],
    p = r.wall[parentKey];
  if (!canPlace(o) || !isParent(p)) return;
  const { left, right, height } = rowInfo(p, row);
  const fraction = Math.min(
    scale ?? o.w / p.w,
    (right - left) * 0.95,
    (height * aspectOf(p) * 0.94) / aspectOf(o),
  );
  o.link = {
    parent: parentKey,
    row,
    u: clampRoom(u, left + fraction / 2, right - fraction / 2),
    scale: fraction,
  };
  syncChild(r, o);
}
function syncChild(r, o) {
  const { parent, row, u, scale } = o.link,
    p = r.wall[parent];
  if (!isParent(p)) {
    delete o.link;
    return;
  }
  o.w = p.w * scale;
  o.x = p.x + p.w * (p.flip ? 1 - u : u) - o.w / 2;
  o.y = p.y + p.w * aspectOf(p) * rowInfo(p, row).bottom - o.w * aspectOf(o);
}
function childrenOf(r, key) {
  return moduleKeys(r).filter((k) => r.wall[k].link?.parent === key);
}
function targetAt(r, o) {
  const x = o.x + o.w / 2,
    y = o.y + o.w * aspectOf(o) * 0.8;
  return renderKeys(r)
    .filter(
      (k) => isParent(r.wall[k]) && !r.wall[k].hidden && !r.wall[k].locked,
    )
    .sort((a, b) => r.wall[b].z - r.wall[a].z)
    .find((k) => {
      const p = r.wall[k],
        h = p.w * aspectOf(p);
      return (
        x >= p.x &&
        x <= p.x + p.w &&
        y > p.y - (assetOf(p).storage ? 0 : p.seated ? 40 : p.w * 0.18) &&
        y <= p.y + h
      );
    });
}
function dropModule(r, key) {
  const o = r.wall[key];
  if (!canPlace(o)) return;
  const target = targetAt(r, o);
  if (!target) return;
  const p = r.wall[target],
    a = assetOf(p),
    u = (o.x + o.w / 2 - p.x) / p.w;
  const rows = a.storage?.shelfY || [a.surfaceY];
  const y = ((o.y + o.w * aspectOf(o) - p.y) / p.w) * a.width;
  const row = rows.reduce(
    (best, v, i) => (Math.abs(y - v) < Math.abs(y - rows[best]) ? i : best),
    0,
  );
  connectChild(r, key, target, row, p.flip ? 1 - u : u);
}
function stockModules(r, parent, ids) {
  const p = r.wall[parent],
    a = assetOf(p),
    rows = a.storage.shelfY.length;
  const cols = Math.min(8, Math.max(4, Math.ceil(ids.length / rows)));
  for (const [i, product] of ids.slice(0, rows * cols).entries()) {
    const row = Math.floor(i / cols),
      s = rowInfo(p, row),
      width = (s.right - s.left) / cols;
    const k = createModule(r, { product, x: 0, y: 0, w: 60 });
    connectChild(
      r,
      k,
      parent,
      row,
      s.left + ((i % cols) + 0.5) * width,
      width * 0.86,
    );
  }
}
function applyStudioPreset(r, index, bag) {
  const p = presets[index];
  for (const k of moduleKeys(r)) delete r.wall[k];
  for (const [k, o] of Object.entries(r.wall)) {
    if (o.asset) delete r.wall[k];
    else o.hidden = true;
  }
  Object.assign(r.wall, { ...wallPreset(0), ...r.wall });
  prepareWall(r);
  for (const o of Object.values(r.wall)) o.hidden = true;
  r.theme = p.theme;
  r.space = { ...p.space, preset: index, plain: true };
  if (p.name === "월넛 홈 칵테일룸") r.space.home = true;
  const keys = p.objects.map(({ parentIndex, u, ...spec }) =>
    createModule(r, {
      ...spec,
      light:
        catalog[spec.asset].category === "lighting"
          ? { ...lightDefaults(p.color), ...spec.light }
          : undefined,
    }),
  );
  p.objects.forEach((spec, i) => {
    if (spec.parentIndex != null)
      connectChild(r, keys[i], keys[spec.parentIndex], 0, spec.u);
    const a = catalog[spec.asset];
    if (a.storage)
      stockModules(
        r,
        keys[i],
        bag.filter(
          (k) => storeOf(k) === (a.category === "fridges" ? "fridge" : "shelf"),
        ),
      );
  });
  return keys.find((k) => assetOf(r.wall[k])?.category === "cabinets");
}
// One clean room baseline; inventory is never reset.
function minimalHomeRoom(r) {
  r.wall = wallPreset(0);
  prepareWall(r);
  for (const o of Object.values(r.wall)) o.hidden = true;
  r.theme = 0;
  r.space = {plain:true, home:true, minimal:1};
  r.integrated = true;
  r.nextModule = 0;
  delete r.previousFurniture;
  const specs = {
    cabinet: {asset:"cabinets/liquor-cabinet.svg", x:-280,y:240,w:950},
    pantry: {asset:"cabinets/low.svg",x:-760,y:873,w:480},
    fridge: {asset:"fridges/undercounter.svg",x:670,y:730,w:475},
    counter: {asset:"counters/compact.svg",x:-280,y:818,w:950},
  };
  for (const [key,spec] of Object.entries(specs)) {
    r.wall[key] = {...spec,z:10,hidden:false};
    moduleBounds(r,r.wall[key]);
  }
  return r;
}
function prepareHomeRoom(r) {
  if (!r.space?.minimal) return minimalHomeRoom(r);
  return prepareWall(r);
}
function copyModule(r, key) {
  const o = r.wall[key],
    dup = structuredClone(o);
  delete dup.z;
  dup.locked = false;
  dup.x += 60;
  dup.y += 35;
  if (zones[key]) return key;
  delete dup.seated;
  const id = createModule(r, dup);
  if (dup.link)
    connectChild(
      r,
      id,
      dup.link.parent,
      dup.link.row,
      dup.link.u + 0.15,
      dup.link.scale,
    );
  for (const child of childrenOf(r, key)) {
    const item = structuredClone(r.wall[child]);
    delete item.z;
    item.link.parent = id;
    syncChild(r, r.wall[createModule(r, item)]);
  }
  return id;
}
function eraseModule(r, key) {
  for (const k of childrenOf(r, key)) delete r.wall[k];
  delete r.wall[key];
}
function moduleImages(r) {
  return renderKeys(r)
    .filter((key) => showBarPiece(r, key))
    .map((key) => {
      const o = r.wall[key],
        a = assetOf(o);
      const src = a?.layers?.[0] || o.asset;
      const action =
        key === "pantry"
          ? "openStorage('pantry')"
          : {
              menus: "expand('all')",
              counters: "enterMix()",
              fridges: "openStorage('fridge')",
            }[a?.category];
      const interactive =
        !layout && (action || (!a && S.bag.includes(o.product)));
      const content = a
        ? '<img draggable="false" src="' +
          (o.ratio
            ? artUrl(src).replace(
                "%3Csvg%20",
                "%3Csvg%20preserveAspectRatio%3D%22none%22%20",
              )
            : artUrl(src)) +
          '" alt="">'
        : graphic(o.product);
      const label = escapeText(moduleName(o));
      const front = a?.layers
        ? '<img class="glassLayer" data-glass="' +
          key +
          '" alt="" draggable="false" src="' +
          artUrl(a.layers.at(-1)) +
          '">'
        : "";
      return (
        '<div class="studioObject" data-piece="' +
        key +
        '" ' +
        (zones[key] ? 'data-drop="' + zones[key] + '" ' : "") +
        (o.product != null ? 'data-slot="' + o.product + '" ' : "") +
        'title="' +
        label +
        '">' +
        (o.light ? '<i class="aura"></i>' : "") +
        (interactive
          ? '<button aria-label="' +
            label +
            '" onclick="' +
            (action || "pickBottle(" + o.product + ")") +
            '">' +
            content +
            "</button>"
          : content) +
        (a?.category === "menus"
          ? '<span class="functionTag">제작 가능 ' +
            available(S.bag) +
            "종</span>"
          : key === "counter"
            ? '<span class="functionTag">자유 제조</span>'
            : ["fridge", "pantry"].includes(key)
              ? '<span class="functionTag">' +
                storageNames[key] +
                " " +
                storedIn(key).length +
                "</span>"
              : "") +
        "</div>" +
        front
      );
    })
    .join("");
}
function spaceLayers(r) {
  return spaceKeys
    .map((k) => {
      const file = r.space?.[k];
      return catalog[file]
        ? '<div class="texture ' +
            k +
            '" style="background-image:url(' +
            artUrl(file) +
            ')"></div>'
        : "";
    })
    .join("");
}
function paintModule(r, key, el) {
  const o = r.wall[key],
    p = r.wall[o.link?.parent],
    a = assetOf(o);
  const base = p || o;
  el.hidden ||=
    !!p?.hidden || (o.product != null && !S.bag.includes(o.product));
  el.style.aspectRatio = "1/" + aspectOf(o);
  el.classList.toggle("tokyoCounter", a?.id === "tokyo" && a.category === "counters");
  const selected = layout && (wallDrag?.moved || p) && wallKey === key;
  const z =
    layout &&
    wallDrag?.moved &&
    (o.link?.parent === wallKey || (selected && isParent(o)))
      ? 80000000
      : base.seated
        ? 60000000
        : base.z * 10000;
  el.style.zIndex =
    selected && !isParent(o) ? 99999999 : z + (p ? 1 + (o.z % 9000) : 0);
  el.style.setProperty("--reflect", !!o.flip !== !!p?.flip ? -1 : 1);
  const glass = el.parentElement.querySelector('[data-glass="' + key + '"]');
  if (glass) {
    glass.hidden = el.hidden;
    Object.assign(glass.style, {
      left: el.style.left,
      top: el.style.top,
      width: el.style.width,
      zIndex: z + 9999,
      transform: o.flip ? "scaleX(-1)" : "",
    });
  }
  if (o.light) {
    const l = o.light,
      glow = el.querySelector(".aura");
    let [x, y] = a.lightAnchor || [a.width / 2, a.height / 2];
    Object.assign(glow.style, {
      left: (o.flip ? 100 - (x / a.width) * 100 : (x / a.width) * 100) + "%",
      top: (y / a.height) * 100 + "%",
      width: l.range + "%",
      opacity: l.on ? l.opacity / 100 : 0,
      background:
        "radial-gradient(closest-side," +
        l.color +
        Math.round(l.power * 2.55)
          .toString(16)
          .padStart(2, "0") +
        ",transparent)",
    });
    el.classList.toggle("unlit", !l.on);
    const tokyo = presets[r.space?.preset]?.name.startsWith("Tokyo");
    if (tokyo && a.id === "pendant") {
      glow.style.height = l.range * 1.65 + "%";
      glow.style.transform = "translate(-50%, 0)";
      glow.style.borderRadius = "0";
      glow.style.clipPath = "polygon(43% 0,57% 0,100% 100%,0 100%)";
      glow.style.background = `linear-gradient(${l.color}${Math.round(l.power * 2.55).toString(16).padStart(2,"0")}, transparent 85%)`;
    }
    if (a.id === "light-glow") el.querySelector("img").style.opacity = 0;
  }
}
