const studioGroups = {
  공간: { walls: "벽", floors: "바닥", ceilings: "천장", windows: "창문" },
  가구: {
    counters: "카운터",
    utility: "기타 가구",
  },
  조명: { lighting: "조명" },
  소품: { tools: "바 도구", electronics: "전자제품", decor: "장식품" },
  메뉴판: { menus: "메뉴판" },
  테마: {},
  "보유 재료": {},
};
let studioGroup = "가구";
function openStudio(
  group = Object.keys(studioGroups[studioGroup]).length ? studioGroup : "가구",
) {
  const dialog = stockDialog(
    group === "테마" ? "테마 선택 · 배치 변경 후 실행 취소 가능" : "바 꾸미기",
    view("components/studio-library", {
      tabs: (group === "테마"
        ? []
        : Object.keys(studioGroups).filter((k) => k !== "테마")
      )
        .map((t) => "<button>" + t + "</button>")
        .join(""),
    }),
  );
  dialog.classList.add("assetDialog");
  for (const btn of dialog.querySelectorAll(".studioTabs button"))
    btn.onclick = () => switchGroup(btn.textContent);
  switchGroup(group);
}
function switchGroup(group) {
  studioGroup = group;
  const filters = $(".studioFilter");
  filters.querySelector("input").value = "";
  const select = filters.querySelector("select");
  select.innerHTML =
    '<option value="">전체 분류</option>' +
    Object.entries(studioGroups[group])
      .map(([id, name]) => '<option value="' + id + '">' + name + "</option>")
      .join("");
  select.hidden = select.length <= 2;
  filters.hidden = group === "테마";
  for (const b of document.querySelectorAll(".studioTabs button"))
    b.setAttribute("aria-pressed", b.textContent === group);
  drawChoices();
}
function drawChoices() {
  const box = $(".studioChoices"),
    filter = $(".studioFilter select").value,
    q = stockKey($(".studioFilter input").value);
  const isTheme = studioGroup === "테마",
    inventory = studioGroup === "보유 재료";
  box.classList.toggle("themes", isTheme);
  let options = isTheme
    ? presets.map((p, i) => ({ name: p.name, id: i, preview: previewTheme(p) }))
    : inventory
      ? S.bag.map((k) => ({
          id: k,
          name: S.nick[k] || items[k],
          preview: graphic(k),
        }))
      : Object.values(catalog)
          .filter(
            (a) =>
              !a.storage &&
              a.category in studioGroups[studioGroup] &&
              (!filter || filter === a.category),
          )
          .map((a) => ({
            id: a.file,
            name: a.name,
            preview:
              '<img loading="lazy" decoding="async" alt="" src="' +
              artUrl(a.file) +
              '">',
          }));
  if (isTheme)
    options.push(
      ...interiors.map((name, i) => ({
        id: -i - 1,
        name,
        preview: '<span class="themeSwatch swatch' + i + '">AFTERGLOW</span>',
      })),
    );
  if (studioGroup === "소품" && !filter)
    options.unshift(
      ...Object.entries(decorCatalog).map(([kind, [name]]) => ({
        kind,
        name,
        preview: decorArt(kind),
      })),
    );
  box.innerHTML =
    options
      .map((o, i) =>
        stockKey(o.name + " " + o.id).includes(q)
          ? '<button data-id="' +
            i +
            '"><i>' +
            o.preview +
            "</i><span>" +
            escapeText(o.name) +
            "</span></button>"
          : "",
      )
      .join("") ||
    "<p>" +
      (inventory && !S.bag.length
        ? "스톡에서 재료를 먼저 추가해 주세요."
        : "검색 결과가 없어요.") +
      "</p>";
  box.scrollTop = 0;
  for (const b of box.querySelectorAll("button"))
    b.onclick = () => {
      const id = options[+b.dataset.id].id;
      const choice = options[+b.dataset.id];
      box.closest("dialog").close();
      if (isTheme) setRoomTheme(id);
      else if (choice.kind) addDecor(choice.kind);
      else addStudioItem(inventory ? { product: id } : { asset: id });
    };
}
function previewTheme(p) {
  return (
    '<span class="themeSample" style="background-image:url(' +
    artUrl(p.space.walls) +
    ')">' +
    p.objects
      .map(
        (o) =>
          '<img loading="lazy" alt="" src="' +
          artUrl(o.asset) +
          '" style="left:' +
          (o.x + 1000) / 30 +
          "%;top:" +
          o.y / 16 +
          "%;width:" +
          o.w / 30 +
          '%">',
      )
      .join("") +
    "</span>"
  );
}
function addStudioItem(data) {
  const a = assetOf(data);
  if (
    a?.category === "fridges" ||
    a?.category === "cabinets" ||
    (a?.id === "rack" && a.storage)
  ) {
    const key =
      a.category === "fridges"
        ? "fridge"
        : a.category === "utility" || wallKey === "pantry"
          ? "pantry"
          : "cabinet";
    if (layout.wall[key].locked)
      return alert("먼저 가구 잠금을 해제해 주세요.");
    remember();
    wallKey = key;
    changeDesign(layout, key, a.file);
    rack();
    return;
  }
  remember();
  if (spaceKeys.includes(a?.category)) {
    layout.space ??= {};
    layout.space[a.category] = a.file;
    rack();
    return;
  }
  const port = $(".wallPort").getBoundingClientRect(),
    rect = $(".backWall").getBoundingClientRect();
  const center =
    ((port.left + port.width / 2 - rect.left) / rect.width) * wallSpan -
    wallOrigin;
  const w = moduleWidths[a?.category] || 105;
  const h = w * aspectOf(data);
  let y = wallHeight(layout) * 0.58 - h / 2;
  if (a?.category === "lighting") y = 25;
  if (a?.category === "counters") y = wallHeight(layout) - h - 45;
  const parent = wallKey;
  wallKey = createModule(layout, { ...data, x: center - w / 2, y, w });
  if (
    (!zones[parent] ||
      data.product == null ||
      storeOf(data.product) === zones[parent]) &&
    isParent(layout.wall[parent]) &&
    canPlace(layout.wall[wallKey]) &&
    !layout.wall[parent].locked
  ) {
    if (parent === "counter")
      connectChild(
        layout,
        wallKey,
        parent,
        0,
        (center - layout.wall.counter.x) / layout.wall.counter.w,
      );
    else attachFreeSlot(wallKey, parent);
  }
  if (!settle(layout, wallKey)) {
    roomCmd("undo");
    return;
  }
  rack();
}
function attachFreeSlot(key, parent) {
  const a = assetOf(layout.wall[parent]);
  const links = childrenOf(layout, parent)
    .filter((k) => k !== key)
    .map((k) => layout.wall[k].link);
  const rows = a.storage?.shelfY.length || 1;
  let best;
  for (let row = 0; row < rows; row++) {
    let { left, right } = rowInfo(layout.wall[parent], row);
    const slots = links.filter((l) => l.row === row).sort((a, b) => a.u - b.u);
    for (const l of [...slots, { u: right, scale: 0 }]) {
      const gap = l.u - l.scale / 2 - left;
      if (!best || gap > best.gap) best = { gap, row, u: left + gap / 2 };
      left = Math.max(left, l.u + l.scale / 2);
    }
  }
  connectChild(
    layout,
    key,
    parent,
    best.row,
    best.u,
    Math.min(0.12, Math.max(0.04, best.gap * 0.92)),
  );
}
function resetStudio() {
  if (!confirm("공간과 가구를 기본 배치로 초기화할까요? 재고는 유지돼요."))
    return;
  remember();
  layout = prepareWall(defaultCase());
  wallKey = "cabinet";
  overview = null;
  rack();
}
function moduleTools(o) {
  const disabled = o.locked ? "disabled" : "";
  const context = [];
  if (o.light)
    context.push(
      '<button onclick="lightDialog()" ' + disabled + ">광원 설정</button>",
    );
  if (isParent(o)) {
    if (wallKey === "counter")
      context.push(
        '<button onclick="openStudio(&quot;소품&quot;)">소품 놓기</button>',
      );
    if (!zones[wallKey])
      context.push(
        "<button onclick=\"openStudio('보유 재료')\" " +
          disabled +
          ">안에 놓기</button>",
      );
    if (assetOf(o).storage && !zones[wallKey])
      context.push(
        "<button onclick=\"moduleEdit('fill')\" " +
          disabled +
          ">재고 채우기</button>",
      );
  }
  if (canPlace(o))
    context.push(
      '<button onclick="chooseParent()" ' +
        disabled +
        ">" +
        (o.link ? "다른 곳으로" : "가구에 놓기") +
        "</button>",
    );
  return view("components/module-tools", {
    copy: zones[wallKey] || wallKey === "counter" ? "hidden" : "",
    remove: /^m\d+$/.test(wallKey) ? "" : "hidden",
    lock: o.locked ? "잠금 해제" : "잠금",
    disabled,
    context: context.join(""),
  });
}
function moduleEdit(op) {
  const o = layout.wall[wallKey];
  if (!isModule(o) || (o.locked && op !== "lock")) return;
  remember();
  if (op === "lock") o.locked = !o.locked;
  if (op === "flip") o.flip = !o.flip;
  if (op === "copy" && !zones[wallKey] && wallKey !== "counter") {
    wallKey = copyModule(layout, wallKey);
    if (!settle(layout, wallKey)) {
      roomCmd("undo");
      return;
    }
  }
  if (op === "delete") {
    if (!/^m\d+$/.test(wallKey)) {
      o.hidden = true;
      rack();
      return;
    }
    eraseModule(layout, wallKey);
    wallKey = moduleKeys(layout).at(-1) || "cabinet";
  }
  if (op === "fill") {
    const used = childrenOf(layout, wallKey).map((k) => layout.wall[k].product);
    for (const product of S.bag.filter((k) => !used.includes(k))) {
      if (
        childrenOf(layout, wallKey).length >=
        assetOf(o).storage.shelfY.length * 6
      )
        break;
      attachFreeSlot(
        createModule(layout, { x: 0, y: 0, w: 60, product }),
        wallKey,
      );
    }
  }
  if (op === "front" || op === "back") {
    const keys = renderKeys(layout)
      .filter((k) => layout.wall[k].link?.parent === o.link?.parent)
      .sort((a, b) => layout.wall[a].z - layout.wall[b].z);
    const j = keys.indexOf(wallKey) + (op === "front" ? 1 : -1),
      target = layout.wall[keys[j]];
    if (target) [o.z, target.z] = [target.z, o.z];
  }
  rack();
}
function chooseParent() {
  const o = layout.wall[wallKey];
  const choices = renderKeys(layout).filter(
    (k) =>
      isParent(layout.wall[k]) &&
      !layout.wall[k].locked &&
      !layout.wall[k].hidden,
  );
  const modal = stockDialog(
    "배치 위치",
    '<div class="destinations"><button>방에 따로 놓기</button>' +
      choices
        .map(
          (k) =>
            "<button>" +
            moduleName(layout.wall[k]) +
            " · " +
            (wallItems[k]?.[0] || k.slice(1)) +
            "</button>",
        )
        .join("") +
      "</div>",
  );
  modal.querySelectorAll(".destinations button").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        remember();
        modal.close();
        if (!i) {
          delete o.link;
          o.y -= 85;
          layout.freePlace = true;
        } else {
          attachFreeSlot(wallKey, choices[i - 1]);
          if (!fitSlot(layout, wallKey)) {
            roomCmd("undo");
            return;
          }
        }
        rack();
      }),
  );
}
function lightDialog() {
  const o = layout.wall[wallKey],
    before = structuredClone(o.light);
  const dlg = stockDialog(
    "광원 설정",
    view("components/light-settings", {
      ...before,
      on: before.on ? "checked" : "",
    }),
  );
  dlg.classList.add("lightDialog");
  const form = dlg.querySelector("form"),
    f = form.elements;
  let applied = false;
  form.oninput = () => {
    o.light = {
      on: f.on.checked,
      color: f.color.value,
      power: +f.power.value,
      range: +f.range.value,
      opacity: +f.opacity.value,
    };
    placeWall(layout);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    form.oninput();
    const next = o.light;
    o.light = before;
    remember();
    o.light = next;
    applied = true;
    dlg.close();
    rack();
  };
  dlg.addEventListener("close", () => {
    if (!applied && layout) {
      o.light = before;
      placeWall(layout);
    }
  });
}
