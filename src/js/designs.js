// 기능 가구의 키는 외형이 바뀌어도 동일하다.
const zones = { cabinet: "shelf", fridge: "fridge", pantry: "pantry" };
const designs = {
  cabinet: "cabinets",
  fridge: "fridges",
  pantry: "cabinets",
  counter: "counters",
  menu: "menus",
  lamp: "lighting",
  window: "windows",
};
const renderKeys = (r) =>
  Object.keys(r.wall).filter((k) => isModule(r.wall[k]));
const designGroup = (k) =>
  designs[k] ||
  (k.startsWith("pendant") ? "lighting" : assetOf(layout.wall[k])?.category);
function changeDesign(r, k, file) {
  const o = r.wall[k],
    a = catalog[file];
  if (!a || o.locked) return;
  const prev = assetOf(o),
    oldH = prev
      ? aspectOf(o)
      : {
          fridge: o.tall ? 1.48 : 0.78,
          pantry: o.tall ? 1.48 : 0.78,
          cabinet: r.height / 720,
          menu: 0.78,
          counter: 0.165,
        }[k];
  if (!prev && k === "counter") o.ratio = 0.165;
  const ratio = o.ratio || a.height / a.width;
  if (oldH) {
    const base = o.y + o.w * oldH;
    if (!prev && ["fridge", "pantry", "menu"].includes(k)) {
      const width = Math.min(o.w, (o.w * oldH) / ratio);
      o.x += (o.w - width) / 2;
      o.w = width;
    }
    o.y = base - o.w * ratio;
  }
  o.asset = file;
  o.hidden = false;
  o.z ??=
    k === "counter"
      ? 9
      : k === "window"
        ? 1
        : Math.max(2, ...renderKeys(r).map((j) => r.wall[j].z || 0)) + 1;
  if (a.category === "lighting") o.light ??= lightDefaults();
  moduleBounds(r, o);
  const kids = childrenOf(r, k).sort(
    (x, y) => r.wall[x].y - r.wall[y].y || r.wall[x].x - r.wall[y].x,
  );
  const rows = a.storage?.shelfY.length || 1;
  const reflow = kids.some((j) => r.wall[j].link.row >= rows);
  const cols = Math.ceil(kids.length / rows);
  for (const [i, id] of kids.entries()) {
    const child = r.wall[id],
      l = child.link;
    child.placements ??= {};
    if (prev) child.placements[prev.file] = { ...l };
    const saved = child.placements[file];
    if (saved?.parent === k)
      connectChild(r, id, k, saved.row, saved.u, saved.scale);
    else if (reflow) {
      const row = Math.floor(i / cols),
        s = rowInfo(o, row),
        step = (s.right - s.left) / cols;
      connectChild(
        r,
        id,
        k,
        row,
        s.left + step * ((i % cols) + 0.5),
        Math.min(l.scale, step * 0.9),
      );
    } else connectChild(r, id, k, l.row, l.u, l.scale);
  }
}
function designPicker() {
  const k = wallKey,
    group = designGroup(k),
    o = layout.wall[k];
  if (!group || o.locked) return;
  const list = Object.values(catalog).filter(
    (a) =>
      (a.category === group && (!a.storage || zones[k])) ||
      (k === "pantry" && a.category === "utility" && a.storage),
  );
  const label = wallItems[k]?.[0] || "기물";
  const dlg = stockDialog(
    label + " 디자인 변경",
    '<div class="studioChoices">' +
      list
        .map(
          (a) =>
            '<button aria-pressed="' +
            (o.asset === a.file) +
            '"><i><img loading="lazy" alt="" src="' +
            artUrl(a.file) +
            '"></i><span>' +
            escapeText(a.name) +
            "</span></button>",
        )
        .join("") +
      "</div>",
  );
  dlg.classList.add("assetDialog");
  dlg.querySelectorAll(".studioChoices button").forEach(
    (b, i) =>
      (b.onclick = () => {
        remember();
        changeDesign(layout, k, list[i].file);
        if (!settle(layout, k)) {
          roomCmd("undo");
          return;
        }
        dlg.close();
        rack();
      }),
  );
}
// 기존 테마의 본체와 자식 참조를 고정 키로 옮긴다. 중복 본체는 이전용 사본에 보관한다.
function integrateRoom(r, fresh = false) {
  if (r.integrated && !fresh) return;
  const preset = r.space?.plain;
  for (const [key, cat] of Object.entries(designs)) {
    if (!zones[key] && (!preset || !["counter", "menu"].includes(key)))
      continue;
    if (key === "pantry" && fresh) continue;
    const matches = moduleKeys(r).filter((id) =>
      key === "pantry"
        ? r.wall[id].asset === "utility/rack.svg"
        : assetOf(r.wall[id])?.category === cat,
    );
    if (!matches.length) continue;
    const id =
      key === "counter"
        ? matches.at(-1)
        : matches.find((j) => !r.wall[j].hidden) || matches[0];
    if (zones[key])
      for (const j of childrenOf(r, id)) {
        const c = r.wall[j];
        if (c.product != null && (fresh || storeOf(c.product) !== zones[key]))
          delete r.wall[j];
        else if (c.product != null) c.auto = true;
      }
    r.wall[key] = r.wall[id];
    delete r.wall[id];
    for (const j of moduleKeys(r))
      if (r.wall[j].link?.parent === id) r.wall[j].link.parent = key;
    if (zones[key])
      for (const extra of matches.filter((j) => j !== id)) {
        const ids = [extra, ...childrenOf(r, extra)];
        r.previousFurniture ??= {};
        for (const j of ids) {
          r.previousFurniture[j] = r.wall[j];
          delete r.wall[j];
        }
      }
  }
  if (preset && !r.wall.pantry.asset) {
    r.wall.pantry = { x: 880, y: 902, w: 345, z: 9, asset: "cabinets/low.svg" };
  }
  if (r.space?.home) {
    Object.assign(r.wall.pantry, {x: -760, y: 873, w: 480, hidden: false, asset: "cabinets/low.svg"});
    r.wall.menu.hidden = true;
  }
  r.integrated = true;
}
function syncDisplays(r) {
  integrateRoom(r);
  for (const [key, zone] of Object.entries(zones)) {
    const o = r.wall[key],
      a = assetOf(o);
    if (!a?.storage) continue;
    const ids = storedIn(zone).filter(
      (id) => key !== "cabinet" || !r.wall["out_i" + id],
    );
    const rows = a.storage.shelfY.length;
    const linked = childrenOf(r, key);
    for (const j of linked) {
      const item = r.wall[j];
      if (
        item.product != null &&
        (item.fromZone === zone || item.auto) &&
        !ids.includes(item.product)
      )
        delete r.wall[j];
    }
    const seen = (o.seen ??= []);
    o.seen = seen.filter((id) => ids.includes(id));
    const used = new Set(childrenOf(r, key).map((j) => r.wall[j].product));
    const parts =
      key === "cabinet"
        ? r.parts.filter((p) => p.type === "stock" && ids.includes(p.k))
        : [];
    const levels = [...new Set(parts.map((p) => p.y + p.h))].sort(
      (a, b) => a - b,
    );
    const cols = Math.max(4, Math.ceil(ids.length / rows));
    for (const [i, product] of ids.entries()) {
      const part = parts.find((p) => p.k === product);
      const signature = part ? [part.x, part.y, part.w, part.h].join() : null;
      const existing = linked.find((j) => r.wall[j]?.product === product);
      if (existing && part && r.wall[existing].origin === undefined)
        r.wall[existing].origin = signature;
      const changed = existing && part && r.wall[existing].origin !== signature;
      if (!seen.includes(product)) o.seen.push(product);
      else if (!changed) continue;
      if (
        !changed &&
        (used.has(product) ||
          moduleKeys(r).some(
            (j) => r.wall[j].product === product && r.wall[j].fromZone === zone,
          ))
      )
        continue;
      const id =
        existing ||
        createModule(r, { product, x: 0, y: 0, w: 60, fromZone: zone });
      const mapped = part && levels.length <= rows;
      const row = mapped
        ? levels.indexOf(part.y + part.h)
        : Math.floor(i / cols);
      const s = rowInfo(o, row),
        step = (s.right - s.left) / cols;
      r.wall[id].origin = signature;
      connectChild(
        r,
        id,
        key,
        row,
        mapped
          ? s.left + ((s.right - s.left) * (part.x + part.w / 2)) / 720
          : s.left + step * ((i % cols) + 0.5),
        mapped ? ((s.right - s.left) * part.w) / 720 : step * 0.84,
      );
    }
  }
}
function setRoomTheme(i) {
  remember();
  if (i < 0) {
    if (layout.space?.plain) {
      const old = layout;
      layout = prepareWall({ ...old, wall: wallPreset(0), integrated: true });
    }
    layout.theme = -1 - i;
    delete layout.space;
  } else {
    applyStudioPreset(layout, i, S.bag);
    integrateRoom(layout, true);
    overview = true;
  }
  wallKey = "cabinet";
  rack();
}
