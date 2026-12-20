$("#local").textContent = "v"+APP_VERSION+" · "+(appConfig.apiBase?"LOCAL + API":"OFFLINE");
$("#local").style.cssText="white-space:nowrap;font-weight:700;color:#ff90ce;cursor:pointer";
$("#local").title="현재 버전 · 클릭하여 최신 페이지 다시 불러오기";
$("#local").onclick=()=>{const u=new URL(location.href);u.searchParams.set("refresh",Date.now());location.href=u.href;};
function currentView() {
  if (inRoom()) return barHome();
  switch (page) {
    case 9: return menuView();
    case 2:
      return layout ? layoutPage() : bar();
    case 4:
      return detail(D[idx]);
    case 5:
      return guide(D[idx]);
    case 6:
      return menu();
    case 7:
      return mixPage();
    default:
      return library();
  }
}
function render() {
  menuAppearance();
  closeBottlePopup();
  document.body.dataset.interior = "";
  document.body.classList.toggle("atBar", inRoom());
  stopCarry();
  $("nav").innerHTML = dock();
  $("main").innerHTML =
    currentView() +
    view("components/footer", {
      version: APP_VERSION,
      count: originalRecipes.length,
    });
  if (inRoom() || (page === 2 && layout)) rack();
  else if (page === 2) {
    $("#bagq").value = bagSearch;
    bagList();
  }
  if ($("#sky")) city();
  if (page === 6) $(".genres").scrollLeft = menuLeft;
  if ($("#list")) {
    $("#q").value = query;
    list();
  } else draw();
  if (page === 4) hydratePhotos();
  if (page === 5) playStep();
  if ($("#mixLines")) refreshMix();
}
if(menuPrefs().pro){page=0;barMode=false;}
document.addEventListener("click",menuFeedback);
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change",menuAppearance);
render();
