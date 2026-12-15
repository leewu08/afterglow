const names = ["단맛", "산미", "쓴맛", "술맛", "탄산감"];
const $ = (s) => document.querySelector(s),
  sample = [
    0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
    22, 36, 41, 42, 38, 39, 7,
  ];
let S = { bag: [], ratings: {}, fav: [], log: [] },
  page = 2,
  tab = 0,
  query = "",
  stack = [],
  idx = 0,
  step = 0;
try {
  Object.assign(S, JSON.parse(localStorage.afterglow1 || "{}"));
} catch {}
function save() {
  try {
    localStorage.afterglow1 = JSON.stringify(S);
    return true;
  } catch {
    $("#local").textContent = "임시 모드";
    return false;
  }
}
function toggle(a, i) {
  let pos = positions();
  a.includes(i) ? a.splice(a.indexOf(i), 1) : a.push(i);
  save();
  render();
  restore(pos);
}
