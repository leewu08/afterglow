let servings = 1;
const originalRecipes = D.slice();
function installRecipe(data, id) {
  const base = originalRecipes[data.source] || {e:"",c:"#cba0ff",t:[],v:[0,0,0,0,0]};
  const copy = id >= originalRecipes.length;
  D[id] = {
    ...base,
    ...data,
    i: id,
    custom: true,
    k: Object.keys(data.r).map(Number),
    series: copy ? "개인 레시피" : "개인 수정본",
    slug: copy ? "local-" + id : base.slug,
  };
  menuKeys[id] = data.source == null ? D[id].k.find(k=>alcohol.has(k)) : menuKeys[data.source];
  plans[id] = data.source == null ? ['load','shake','strain'] : plans[data.source];
  if(data.source == null && data.method===0)plans[id]=['ice','fill','soft'];
  if(data.source == null && data.method===1)plans[id]=['mix','stir','strain'];
  garnishes[id] = garnishes[data.source];
  house[id] = house[data.source] ?? 15;
  memo.clear();
}
for (const [key, data] of Object.entries(S.edits || {}))
  installRecipe(data, Number(key));
function portion(value) {
  const format = (n) => String(Number(n.toFixed(2)));
  if (typeof value === "number")
    return S.unit === "oz"
      ? format((value * servings) / 29.5735295625) + " oz"
      : format(value * servings) + " ml";
  if (servings === 1) return value;
  if (/\d/.test(value))
    return value.replace(/\d+(?:\.\d+)?/g, (n) => format(Number(n) * servings));
  if (/^[½¼]/.test(value))
    return format((value[0] === "½" ? 0.5 : 0.25) * servings) + value.slice(1);
  return value;
}
function setPortion(delta) {
  if (!delta) {
    S.unit = S.unit === "oz" ? "original" : S.unit === "original" ? "ml" : "oz";
    save();
  }
  servings = Math.max(1, Math.min(20, servings + delta));
  const y = scrollY;
  render();
  scrollTo(0, y);
}
function stepRecipe(delta) {
  const rows = groupedRecipes(
    sortRecipes(filterRecipes(recipeFilters, query), recipeFilters),
    recipeFilters.group,
  ).flatMap(([, group]) => group);
  const pool = rows.includes(D[idx]) && rows.length > 1 ? rows : D.filter(Boolean);
  idx = pool[(pool.indexOf(D[idx]) + delta + pool.length) % pool.length].i;
  servings = 1;
  S.recent = [idx, ...(S.recent || []).filter((x) => x !== idx)].slice(0, 8);
  save();
  render();
  scrollTo(0, 0);
}
function zoomRecipe() {
  const d = D[idx],
    box = recipeDialog(
      d.n,
      art(d) +
        ingredients(d) +
        "<ol>" +
        d.g
          .slice(2)
          .map((t) => "<li>" + escapeText(t) + "</li>")
          .join("") +
        "</ol>",
    );
  box.classList.add("bigDrink");
  paint(box.querySelector("canvas"));
  box.querySelectorAll(".ingredient").forEach((b) => (b.disabled = true));
}
function recipeMore() {
  recipeDialog(D[idx].n, view("components/recipe-more"));
}
function closeMore() {
  $(".moreActions")?.closest("dialog").close();
}
function editRecipe(copy, fresh=false, savedMix=null) {
  closeMore();
  const d = fresh ? {n:savedMix?.title||'',q:'',g:['칵테일 잔',savedMix?.ice?'얼음 사용':'얼음 없음','재료를 준비한다.','재료를 혼합한다.','잔에 담는다.'],k:savedMix?.recipe.map(m=>m.k)||[],r:Object.fromEntries((savedMix?.recipe||[]).map(m=>[m.k,mixUnits[m.k]?m.a+' '+mixUnits[m.k]:m.a]))} : D[idx],
    source = fresh ? null : (d.i>=originalRecipes.length ? d.source : idx);
  const dialog = recipeDialog(
    fresh ? "새 레시피" : copy ? "레시피 복제" : "레시피 수정",
    view("components/recipe-editor", {
      name: d.n + (copy && !fresh ? " 복사본" : ""),
      description: d.q,
      glass: d.g[0],
      ice: d.g[1],
      steps: d.g
        .slice(2)
        .map(
          (s, j) =>
            "<label>만들기 " +
            (j + 1) +
            '<textarea required maxlength=600 name="stage' +
            j +
            '">' +
            escapeText(s) +
            "</textarea></label>",
        )
        .join(""),
    }),
  );
  const form = dialog.querySelector("form"),
    fields = form.elements;
  if(source==null){
    const extra=document.createElement('div');extra.className='customRecipeFields';
    extra.innerHTML='<label>영문 이름 (선택)<input name="english" maxlength="60"></label><label>맛·향 키워드 (쉼표로 구분)<input name="tags" maxlength="160"></label><label>제조 방법<select name="method"><option value="0">빌드</option><option value="1">스터</option><option value="2">셰이크</option></select></label><label>음료 색상<input name="color" type="color"></label><div class="customTasteFields">'+names.map((n,j)=>'<label>'+n+'<input name="taste'+j+'" type="number" min="0" max="5" step="1" required></label>').join('')+'</div><small>맛 점수는 직접 설정하는 0~5의 주관적 지표입니다.</small>';
    form.querySelector('.notice').before(extra);fields.english.value=d.e||'';fields.tags.value=(d.t||[]).join(', ');fields.method.value=savedMix?.mode??d.method??2;fields.color.value=d.c||'#cba0ff';names.forEach((_,j)=>fields['taste'+j].value=d.v?.[j]??0);
  }
  function part(k, amount, role="main") {
    const row = document.createElement("div");
    row.className = "editPart";
    row.innerHTML =
      '<select aria-label="재료"></select><input aria-label="분량" required maxlength="30"><select class=roleSelect aria-label="재료 역할"><option value=main>필수</option><option value=garnish>장식</option><option value=optional>선택</option></select><button type="button" aria-label="재료 삭제">×</button>';
    row.querySelector('.roleSelect').value=role;
    const select = row.querySelector("select");
    items.forEach((name, id) => {if(activeIngredient(id))select.add(new Option(name, id));});
    select.value = k;
    row.querySelector("input").value = amount;
    row.querySelector("button").onclick = () => row.remove();
    form.querySelector("#parts").append(row);
  }
  d.k.forEach((k) => part(k, d.r[k],fresh?"main":ingredientRole(d,k)));
  form.querySelector("#addPart").onclick = () => part(0, "");
  const error = (msg) => (form.querySelector(".notice").textContent = msg);
  const restore = form.querySelector("#restoreDrink");
  restore.hidden = copy || !d.custom || idx !== source;
  function commit(data) {
    const id = copy ? Math.max(D.length,S.nextRecipeId||0,originalRecipes.length) : idx;
    S.edits ??= {};
    const old = S.edits[id], oldNext=S.nextRecipeId, oldAssignments=structuredClone(S.recipePackAssignments);
    if(copy){S.nextRecipeId=id+1;S.recipePackAssignments??={};S.recipePackAssignments[id]=typeof menuPack==="number"&&page===9?menuPack:0;}
    if (data) S.edits[id] = data;
    else delete S.edits[id];
    if (!save()) {
      S.nextRecipeId=oldNext;S.recipePackAssignments=oldAssignments;
      if (old) S.edits[id] = old;
      else delete S.edits[id];
      return error("저장 공간을 확인해 주세요.");
    }
    if (data) installRecipe(data, id);
    else {
      D[id] = originalRecipes[id];
      memo.clear();
    }
    dialog.close();
    servings = 1;
    if (copy) openD(id);
    else render();
  }
  restore.onclick = () => {
    if (confirm("이 레시피의 수정 내용을 지우고 원본으로 복원할까요?"))
      commit(null);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const r = {}, roles={};
    for (const row of form.querySelectorAll(".editPart")) {
      const k = row.querySelector("select").value,
        a = row.querySelector("input").value.trim();
      if (k in r) return error("같은 재료는 한 줄로 합쳐 주세요.");
      if (!a || (!isNaN(a) && (!isFinite(a) || +a <= 0)))
        return error("분량을 확인해 주세요.");
      r[k] = isNaN(a) ? a : Number(a);roles[k]=row.querySelector(".roleSelect").value;
    }
    if (!Object.keys(r).length) return error("재료를 추가해 주세요.");
    const get = (key) => fields.namedItem(key).value.trim();
    const n = get("title"),
      q = get("description"),
      g = ["glass", "ice", "stage0", "stage1", "stage2"].map(get);
    if (!n || !q || g.some((x) => !x)) return error("빈 항목을 채워 주세요.");
    commit({ source, n, q, g, r, roles, ...(source==null?{method:+get("method"),e:get("english"),t:[...new Set(get("tags").split(",").map(x=>x.trim()).filter(Boolean))].slice(0,12),v:names.map((_,j)=>+get("taste"+j)),c:get("color")}:{}) });
  };
}
function recipeText(d) {
  return [
    d.n + " · " + servings + "잔",
    ...d.k.map((k) => recipeLabel(d, k) + "  " + portion(d.r[k])),
    d.g[0] + " · " + d.g[1],
    ...d.g.slice(2).map((s, i) => i + 1 + ". " + s),
  ].join("\n");
}
function shareRecipe() {
  closeMore();
  const d = D[idx], sourceRecipe=originalRecipes[d.source ?? idx],
    url = sourceRecipe ? "https://iba-world.com/iba-cocktail/"+sourceRecipe.slug+"/" : "";
  const modal = recipeDialog(
    "레시피 또는 링크 공유",
    "<div class=noteForm><textarea rows=10 readonly></textarea><button class=chip id=copyRecipe>텍스트 복사</button><button class=chip id=copyLink>IBA 원본 링크 복사</button><button class=primary id=nativeShare>공유</button><p role=status></p></div>",
  );
  const text = recipeText(d),
    area = modal.querySelector("textarea"),
    status = modal.querySelector("p");
  area.value = text;
  async function copy(value) {
    area.value = value;
    area.select();
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = "복사했어요.";
    } catch {
      status.textContent = "선택한 내용을 직접 복사해 주세요.";
    }
  }
  modal.querySelector("#copyRecipe").onclick = () => copy(text);
  modal.querySelector("#copyLink").hidden=!url;
  modal.querySelector("#copyLink").onclick = () => copy(url);
  const button = modal.querySelector("#nativeShare");
  button.hidden = !navigator.share;
  button.onclick = () =>
    navigator.share({ title: d.n, text, ...(url?{url}:{}) }).catch((e) => {
      if (e.name !== "AbortError")
        status.textContent = "공유할 수 없어요. 복사를 이용해 주세요.";
    });
}
function shareImage() {
  closeMore();
  const d = D[idx],
    canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = "28px sans-serif";
  const lines = [];
  for (const text of recipeText(d).split("\n")) {
    let line = "";
    for (const ch of text) {
      if (ctx.measureText(line + ch).width > 790) {
        lines.push(line);
        line = "";
      }
      line += ch;
    }
    lines.push(line);
  }
  canvas.width = 900;
  canvas.height = 410 + lines.length * 48;
  ctx.fillStyle = "#19162b";
  ctx.fillRect(0, 0, 900, canvas.height);
  ctx.fillStyle = "#ff94cc";
  ctx.font = "bold 28px monospace";
  ctx.fillText("AFTERGLOW   /   RECIPE", 48, 60);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage($(".detail canvas"), 300, 75, 300, 250);
  lines.forEach((line, j) => {
    ctx.fillStyle = j ? "#f8f4ff" : "#88f0db";
    ctx.font = j ? "28px sans-serif" : "bold 36px sans-serif";
    ctx.fillText(line, 48, 365 + j * 48, 800);
  });
  const modal = recipeDialog(
    "레시피 이미지 공유",
    '<div class=noteForm><img alt="공유 이미지 미리보기"><a download="Afterglow.png">PNG 저장</a><button class=primary hidden>이미지 공유</button></div>',
  );
  modal.querySelector("img").src = modal.querySelector("a").href =
    canvas.toDataURL();
  canvas.toBlob((blob) => {
    if (!blob) return;
    const files = [new File([blob], "Afterglow.png", { type: "image/png" })];
    const btn = modal.querySelector(".noteForm button");
    if (navigator.canShare?.({ files })) {
      btn.hidden = false;
      btn.onclick = () => navigator.share({ files }).catch(() => {});
    }
  });
}
function suggestRecipe() {
  closeMore();
  const d = D[idx];
  const api = appConfig.apiBase.trim().replace(/\/$/, "");
  const dialog = recipeDialog(
    "레시피 제안",
    view("components/suggestion", {
      name: d.n,
      draft: S.suggestions?.[idx] || "",
      status: api ? "" : "서버 연결 전에는 임시 저장만 가능해요.",
    }),
  );
  const form = dialog.querySelector("form"),
    status = form.querySelector(".notice"),
    send = form.querySelector(".primary");
  send.disabled = !api || !originalRecipes[d.source ?? d.i];
  function keep() {
    S.suggestions ??= {};
    S.suggestions[d.i] = form.elements.body.value;
    const ok = save();
    status.textContent = ok
      ? "기기에 임시 저장했어요."
      : "저장 공간을 확인해 주세요.";
    return ok;
  }
  form.querySelector("#keepDraft").onclick = keep;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const message = form.elements.body.value.trim();
    if (!api || !message || send.disabled) return;
    keep();
    send.disabled = true;
    status.textContent = "보내는 중…";
    const input = form.elements.body;
    input.readOnly = true;
    try {
      const res = await fetch(api + "/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipe: originalRecipes[d.source ?? d.i].slug,
          message,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok || !(await res.json()).id) throw Error();
      delete S.suggestions[d.i];
      save();
      status.textContent = "전송 완료";
      form.querySelector("#keepDraft").disabled = true;
    } catch {
      status.textContent =
        "접수 확인에 실패했어요. 내용을 확인하고 다시 시도해 주세요.";
      send.disabled = false;
      input.readOnly = false;
    }
  };
}
