function lowerBar() {
  return view("components/counter", {
    mixAction:
      "<button " +
      (layout ? "disabled" : 'onclick="enterMix()"') +
      ">자유 제조</button>",
  });
}
function workUnits() {
  const cold = storedIn("fridge").length;
  return view("components/work-units", {
    lock: layout ? "disabled" : "",
    cold,
    coldDisplay: String(cold).padStart(2, "0"),
    dry: storedIn("pantry").length,
    count: available(S.bag),
  });
}
function openStorage(zone, focusKey) {
  $(".moveNote")?.remove();
  const modal = document.createElement("dialog"),
    title = storageNames[zone],
    keys = storedIn(zone);
  modal.className = "storeView " + zone;
  modal.setAttribute("aria-label", title);
  const extra = keys.filter((k) => defaultStore(k) !== zone);
  const sections =
    zone === "fridge"
      ? cooler(keys)
      : [["직접 옮긴 재료", extra], ...storageSections[zone]]
          .map(([name, ids]) => {
            const owned = ids.filter((k) => keys.includes(k));
            if (!owned.length) return "";
            return view("views/pantry", {
              title: name,
              items: owned
                .map((k) =>
                  view("components/pantry-item", {
                    id: k,
                    icon: graphic(k),
                    name: displayItem(k),
                  }),
                )
                .join(""),
            });
          })
          .join("");
  modal.innerHTML = view("components/storage-dialog", {
    title,
    count: keys.length,
    contents:
      sections ||
      view("components/empty-storage", {
        title,
        particle: zone === "fridge" ? "가" : "이",
        examples: zone === "fridge" ? "과일, 주스, 크림" : "설탕, 소금, 향신료",
      }),
    zone,
  });
  modal.onclose = () => {
    if (carry?.modal === modal) stopCarry();
    modal.remove();
  };
  modal.onclick = (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        modal.close();
    }
  };
  document.body.append(modal);
  modal.showModal();
  if (focusKey !== undefined) {
    const btn = modal.querySelector('[data-item="' + focusKey + '"]');
    if (btn) {
      inspectStored(btn);
      btn.focus({ preventScroll: true });
    }
  }
}
function inspectStored(btn) {
  const modal = btn.closest("dialog"),
    k = +btn.dataset.item,
    on = btn.getAttribute("aria-pressed") === "true";
  modal.querySelector(".storeInfo")?.remove();
  modal
    .querySelectorAll("[data-item]")
    .forEach((b) => b.setAttribute("aria-pressed", "false"));
  if (on) return;
  btn.setAttribute("aria-pressed", "true");
  const info = document.createElement("div");
  info.className = "storeInfo";
  info.innerHTML = view("components/stored-item", {
    name: displayItem(k),
    original: S.nick[k] ? " · " + items[k] : "",
    id: k,
    moves: moveChoices(k),
    cost: costLine(k),
    drinks:
      relatedDrinks(k)
        .map(
          (d) =>
            `<button class="row line wide" onclick="this.closest('dialog').close();openD(${d.i})">${escapeText(d.n)}${statusText(d)}</button>`,
        )
        .join("") || "<p>관련 레시피가 없어.</p>",
  });
  const peers = [
    ...btn.parentElement.querySelectorAll(":scope > [data-item],:scope > i"),
  ];
  const cols = getComputedStyle(btn.parentElement).gridTemplateColumns.split(
    " ",
  ).length;
  peers[
    Math.min(peers.length, Math.ceil((peers.indexOf(btn) + 1) / cols) * cols) -
      1
  ].after(info);

  const body = modal.querySelector(".storeBody");
  body.scrollTop +=
    btn.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
}
function editStorage(zone) {
  editBag(zone);
  opened = new Set(
    groups.flatMap(([, ids], i) =>
      ids.some((k) => storeOf(k) === zone) ? [i] : [],
    ),
  );
  bagList();
  $("#bags").scrollIntoView({ block: "start" });
}
function relatedDrinks(k) {
  return D.filter((d) => d.k.some((id) => options(d, id).includes(k))).sort(
    (a, b) => miss(a).length - miss(b).length,
  );
}
