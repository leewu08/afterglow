function go(p,section="") {
  if(p===8 && typeof menuPrefs!=="undefined" && menuPrefs().pro)p=0;
  if(p===9)menuSection=section;
  barMode = p === 8;
  if (barMode) p = 2;
  stopCarry();
  $(".moveNote")?.remove();
  resetDrag();
  layout = null;
  held = -1;
  bottleKey = -1;
  draft = null;
  bagSearch = "";
  bagTab = S.bag.length ? 0 : 2;
  opened.clear();
  expanded = "";
  page = p;
  stack = [];
  tab = 0;
  query = "";
  render();
  scrollTo(0, 0);
}
function openD(i) {
  if(!D[i])return;
  $(".moveNote")?.remove();
  if (page === 6) menuLeft = $(".genres").scrollLeft;
  stack.push([page, idx, scrollY, positions()]);
  S.recent = [i, ...(S.recent || []).filter((x) => x !== i)].slice(0, 8);
  save();
  page = 4;
  idx = i;
  servings = 1;
  render();
  scrollTo(0, 0);
}
function back() {
  if (page === 6) expanded = "";
  let a = stack.pop();
  if (!a) return go(0);
  [page, idx] = a;
  render();
  restore(a[3]);
  scrollTo(0, a[2]);
}
