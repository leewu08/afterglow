function currentView() {
  if (inRoom()) return barHome();
  switch (page) {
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
  document.body.classList.toggle("atBar", inRoom());
  stopCarry();
  $("nav").innerHTML = dock();
  $("main").innerHTML =
    currentView() +
    "<footer>AFTERGLOW　/　LOCAL PROTOTYPE " +
    APP_VERSION +
    "　·　IBA 기반 " +
    D.length +
    "종<br>이 브라우저에만 저장돼. 재료 보유 여부 기준이며 장식과 도구는 별도로 확인해.</footer>";
  if (inRoom() || (page === 2 && layout)) rack();
  else if (page === 2) {
    $("#bagq").value = bagSearch;
    bagList();
  }
  if ($("#sky")) city();
  if (page === 6) $(".genres").scrollLeft = menuLeft;
  if ($("#series")) $("#series").value = series;
  if ($("#list")) {
    $("#q").value = query;
    list();
  } else draw();
  if (page === 5) playStep();
  if ($("#mixLines")) refreshMix();
}
render();
