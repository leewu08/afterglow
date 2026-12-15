const recipeSpirits = groups[0][1].slice();
const K = (n) => items.indexOf(n);
const oldOptions = (d, k) =>
  k === 19 &&
  ["올드 패션드", "불바디에"].includes(
    d.source == null ? d.n : originalRecipes[d.source].n,
  )
    ? [19, 23]
    : [k, ...({ 5: [63, 65, 67], 65: [63], 1: [44], 37: [38] }[k] || [])];
const memo = new Map();
function options(d, k) {
  let id = d.i + ":" + k;
  if (!memo.has(id)) memo.set(id, compute(d, k));
  return memo.get(id);
}
function compute(d, k) {
  let keys = oldOptions(d, k);
  if (
    (d.source == null ? d.slug : originalRecipes[d.source].slug) ===
      "new-york-sour" &&
    k === 23
  )
    keys.push(19);
  if (
    (d.source == null ? d.slug : originalRecipes[d.source].slug) ===
      "old-cuban" &&
    k === 14
  )
    keys.push(29);
  if (
    (d.source == null ? d.slug : originalRecipes[d.source].slug) ===
      "suffering-bastard" &&
    k === 7
  )
    keys.push(K("브랜디"));
  if (items[k] === "럼")
    keys.push(...recipeSpirits.filter((x) => items[x].endsWith("럼")));
  const children = {
    "화이트 럼": [3, K("자메이카 오버프루프 화이트 럼")],
    "쿠바 럼": [3],
    "자메이카 럼": recipeSpirits.filter((x) => items[x].startsWith("자메이카")),
    브랜디: [7],
    데킬라: [0],
    퀴라소: [K("오렌지 퀴라소")],
    "아로마틱 비터스": [21],
    "스파클링 와인": [14, 29],
    설탕: [4, 12],
    페르넷: [K("페르넷 브랑카")],
    "스카치 위스키": [K("블렌디드 스카치"), K("라가불린 16년")],
    메스칼: [K("에스파딘 메스칼")],
    심플시럽: [],
    "꿀 시럽": [K("모닌 꿀 시럽")],
    "스위트 레드 베르무트": [K("친자노 로쏘")],
  };
  return [...new Set([...keys, ...(children[items[k]] || [])])];
}
const has = (d, k, bag = S.bag) => options(d, k).some((x) => bag.includes(x));
// Only explicitly classified recipe ingredients are optional or decorative.
const baseRoles = {51:{72:'optional',73:'optional',74:'optional'},64:{33:'garnish'}};
function ingredientRole(d,k) { return d.roles?.[k] ?? S.roleOverrides?.[d.i]?.[k] ?? baseRoles[d.source ?? d.i]?.[k] ?? 'main'; }
function matchKeys(d,prefs=S.preferences||{}) { return d.k.filter(k=>{const role=ingredientRole(d,k); return !(role==='garnish' && prefs.ignoreGarnishes || role==='optional' && prefs.ignoreOptionalIngredients);}); }
function missingFor(d,bag=S.bag,prefs=S.preferences||{}) {return matchKeys(d,prefs).filter(k=>!has(d,k,bag));}
function matchPercent(d,bag=S.bag,prefs=S.preferences||{}) {const keys=matchKeys(d,prefs);return keys.length?100*(keys.length-missingFor(d,bag,prefs).length)/keys.length:100;}
const miss = (d) => missingFor(d),
  shared = (a, b) => a.filter((v) => b.includes(v));
function sim(a, b) {
  return (
    0.65 * (1 - a.v.reduce((s, x, i) => s + Math.abs(x - b.v[i]), 0) / 25) +
    (0.25 * shared(a.t, b.t).length) / 3 +
    (0.1 * shared(a.k, b.k).length) / Math.max(a.k.length, b.k.length)
  );
}
function matches(d) {
  return D.filter((a) => a !== d).sort((a, b) => sim(d, b) - sim(d, a));
}
function weight(d) {
  return (S.ratings[d.i] || 3) - 3 + (S.fav.includes(d.i) ? 0.6 : 0);
}
function score(d) {
  return D.reduce((s, a) => s + weight(a) * (sim(d, a) - 0.48), 0);
}
function reason(d) {
  let a = D.filter((a) => a !== d && weight(a) > 0).sort(
    (a, b) => sim(d, b) - sim(d, a),
  )[0];
  if (a && sim(a, d) > 0.56)
    return (
      a.n +
      "와 비슷한 " +
      (shared(a.t, d.t)[0] || "맛의 균형") +
      (shared(a.t, d.t).length ? " 풍미" : "")
    );
  return S.ratings[d.i] ? "내 평점 ★ " + S.ratings[d.i] : "";
}
function recipeReady(d, bag = S.bag, prefs=S.preferences||{}) {
  return matchPercent(d,bag,prefs) >= (S.matchThreshold ?? 100);
}
function available(bag) { return D.filter(d=>recipeReady(d,bag)).length; }
