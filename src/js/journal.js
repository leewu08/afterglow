function recipeDialog(title, body) {
  const dialog = document.createElement("dialog");
  dialog.className = "recipeSheet";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML =
    '<div class="row sheetHead"><h2>' +
    escapeText(title) +
    '</h2><button aria-label="닫기" onclick="this.closest(\'dialog\').close()">✕</button></div>' +
    body;
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  return dialog;
}
function recipeMarks(id) {
  return view("components/recipe-marks", {
    id,
    bookmark: !!S.bookmarks?.includes(id),
    tasted: !!S.tasted?.includes(id),
    favorite: S.fav.includes(id),
  });
}
function markRecipe(button, id = idx) {
  const key = button.dataset.mark;
  const previous = S[key] || [];
  const on = !previous.includes(id);
  S[key] = on ? [...previous, id] : previous.filter((n) => n !== id);
  if (!save()) {
    S[key] = previous;
    alert("저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.");
    return;
  }
  button.setAttribute("aria-pressed", on);
  // 필터에서 빠지거나 그룹·추천 순서가 달라질 때만 목록을 다시 그린다.
  const f = page === 0 ? recipeFilters : null;
  const refresh =
    page === 3 ||
    (f &&
      (f.history === key ||
        f.group === key ||
        (key === "fav" && [f.first, f.second, f.third].includes("taste"))));
  if (refresh) {
    const pos = positions(),
      y = scrollY;
    const expandedRows = [...$$('.shelf [aria-expanded="true"]')].map(
      (el) => el.closest(".shelf").lastElementChild.id,
    );
    list();
    for (const row of expandedRows) {
      const btn = document
        .getElementById(row)
        ?.closest(".shelf")
        ?.querySelector("[aria-expanded]");
      if (btn) expandRecipeRow(btn);
    }
    restore(pos);
    scrollTo(0, y);
    document
      .querySelector(
        '.cardMarks[data-recipe="' + id + '"] [data-mark="' + key + '"]',
      )
      ?.focus({ preventScroll: true });
  }
}
function journal(i) {
  const entries = S.notes?.[i] || [];
  return view("components/journal", {
    marks: recipeMarks(i),
    count: entries.length,
    entries:
      entries
        .map((n) =>
          view("components/tasting-entry", {
            id: n.id,
            date: n.day,
            message: n.text,
            photo: n.photo
              ? '<button class="notePhoto" data-photo="' +
                escapeText(n.photo) +
                '" disabled>사진 불러오는 중…</button>'
              : "",
          }),
        )
        .join("") || "<p>이 한 잔이 어땠는지 남겨 보세요.</p>",
  });
}
// 사진은 localStorage 용량을 소모하지 않도록 별도 저장한다.
let photoDB;
async function photoStore(method, key, value) {
  const fallback = "afterglow-photo:" + key;
  if (method === "get") {
    const local = localStorage.getItem(fallback);
    if (local) return local;
  }
  if (method === "delete") localStorage.removeItem(fallback);
  try {
    return await indexedPhoto(method, key, value);
  } catch (error) {
    photoDB = undefined;
    if (method !== "put") throw error;
    localStorage.setItem(fallback, value);
  }
}
function indexedPhoto(method, key, value) {
  if (!photoDB)
    photoDB = new Promise((resolve, reject) => {
      const req = indexedDB.open("afterglow-photos", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("photos");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return photoDB.then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(
          "photos",
          method === "get" ? "readonly" : "readwrite",
        );
        const store = tx.objectStore("photos");
        const request =
          method === "put" ? store.put(value, key) : store[method](key);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
      }),
  );
}
async function resizePhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    bitmap = new Image();
    const url = URL.createObjectURL(file);
    try {
      bitmap.src = url;
      await bitmap.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.85);
}
function hydratePhotos() {
  for (const button of $$(".notePhoto")) {
    photoStore("get", button.dataset.photo)
      .then((url) => {
        if (!url) throw Error();
        const img = new Image();
        img.src = url;
        img.alt = "시음 사진 확대";
        button.replaceChildren(img);
        button.disabled = false;
        button.onclick = () => {
          const box = recipeDialog("시음 사진", "");
          const link = document.createElement("a");
          link.className = "photoExport";
          link.href = url;
          link.download = "Afterglow-" + button.dataset.photo + ".jpg";
          link.textContent = "기기에 사진 저장";
          box.append(img.cloneNode(), link);
        };
      })
      .catch(() => (button.textContent = "사진을 불러올 수 없어요."));
  }
}
function saveNotes(i, rows) {
  S.notes ??= {};
  const old = S.notes[i];
  S.notes[i] = rows;
  if (save()) return true;
  S.notes[i] = old;
  return false;
}
function editTasting(id, source) {
  const i = idx;
  let original = S.notes?.[i]?.find((n) => n.id === id);
  id ||= journalId();
  const modal = recipeDialog(
    original ? "시음 노트 수정" : "시음 노트",
    view("components/tasting-editor"),
  );
  const form = modal.querySelector("form"),
    fields = form.elements;
  const preview = form.querySelector("img"),
    remove = form.querySelector("#removePhoto"),
    erase = form.querySelector("#eraseNote");
  const submit = form.querySelector("[type=submit]"),
    status = form.querySelector(".notice");
  const now = new Date();
  fields.day.value =
    original?.day ||
    new Date(+now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  fields.message.value = original?.text || "";
  let photo = original?.photo || "",
    pending = "",
    generation = 0;
  function show(url) {
    preview.hidden = !url;
    remove.hidden = !url;
    if (url) preview.src = url;
    else preview.removeAttribute("src");
  }
  if (photo) {
    remove.hidden = false;
    photoStore("get", photo)
      .then((url) => {
        if (!generation && url) show(url);
      })
      .catch(() => (status.textContent = "기존 사진을 읽을 수 없어요."));
  }
  remove.onclick = () => {
    generation++;
    photo = pending = "";
    show("");
    status.textContent =
      "사진을 빼려면 메모와 함께 저장하거나 기록을 삭제해 주세요.";
  };
  let busy = false;
  function lock(yes) {
    busy = yes;
    for (const el of modal.querySelectorAll("button,input,textarea"))
      el.disabled = yes;
  }
  modal.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  async function attach(file) {
    if (!file || busy) return;
    generation++;
    lock(true);
    status.textContent = "사진을 저장하고 있어요…";
    try {
      pending = await resizePhoto(file);
      show(pending);
      await commit(false, true);
    } catch {
      status.textContent =
        "사진을 처리할 수 없어요. JPG 또는 PNG로 다시 시도해 주세요.";
    } finally {
      lock(false);
    }
  }
  for (const input of [fields.album, fields.camera]) {
    input.onchange = () => {
      const file = input.files[0];
      input.value = "";
      attach(file);
    };
  }
  const shoot = bindCamera(form, attach);
  async function commit(deleting, auto = false) {
    if (!deleting && !fields.day.value) {
      status.textContent = "날짜를 입력한 뒤 노트 저장을 눌러 주세요.";
      return;
    }
    const text = fields.message.value.trim();
    if (!deleting && !text && !pending && !photo) {
      status.textContent = "메시지를 쓰거나 사진을 추가해 주세요.";
      return;
    }
    lock(true);
    const newKey = pending && !deleting ? journalId() : "";
    try {
      if (newKey) await photoStore("put", newKey, pending);
      const rows = (S.notes?.[i] || []).filter((n) => n.id !== id);
      if (!deleting)
        rows.unshift({
          id,
          day: fields.day.value,
          text,
          photo: newKey || photo,
        });
      rows.sort((a, b) => b.day.localeCompare(a.day));
      if (!saveNotes(i, rows)) throw Error();
    } catch {
      if (newKey) photoStore("delete", newKey).catch(() => {});
      status.textContent =
        "저장하지 못했어요. 브라우저 저장 공간과 권한을 확인해 주세요.";
      lock(false);
      return;
    }
    if (original?.photo && (newKey || deleting || !photo))
      photoStore("delete", original.photo).catch(() => {});
    if (auto) {
      original = S.notes[i].find((n) => n.id === id);
      photo = original.photo;
      pending = "";
      erase.hidden = false;
      status.textContent = "사진 저장 완료 · 창을 닫아도 사진이 남아요.";
    } else modal.close();
    if (page === 4 && idx === i) {
      const y = scrollY;
      render();
      scrollTo(0, y);
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    commit(false);
  };
  erase.hidden = !original;
  erase.onclick = () => {
    if (confirm("이 시음 노트와 첨부 사진을 삭제할까요?")) commit(true);
  };
  if (source === "camera") shoot();
  else if (source === "album") fields.album.click();
  else fields.message.focus();
}
function journalId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
