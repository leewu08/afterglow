if (appConfig.apiBase) $("#local").textContent = "● LOCAL + API";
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
