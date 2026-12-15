function bar() {
  return view("views/inventory", {
    mode: draft ? "stockEditing" : "stockDashboard",
    recommendations: draft ? "" : `<aside class="stockRecipes" aria-label="현재 재고로 만들 수 있는 칵테일"><div id="stockRecipePanel"></div></aside>`,
    heading: draft
      ? "<h1>재료 편집</h1>"
      : '<button class=barSelect onclick="openBars()"><small>STOCK　/　바 관리</small><strong>' +
        escapeText(activeBar().name) +
        " ▾</strong></button>",
    tools: draft
      ? "<p class=pricehelp>재료를 누르면 바로 저장돼. 다시 누르면 해제돼.</p>"
      : view("components/stock-tools"),
    editAction: draft
      ? '<button class=chip onclick="doneBag(false)">되돌리기</button>'
      : '<button class=primary onclick="editBag()">일괄 편집</button>',
    mixAction: draft
      ? ""
      : '<button class=mixLink onclick="enterMix()"><small>✦ MIX LAB</small>한 잔 만들기 →</button>',
    saveAction: draft
      ? '<button class=primary onclick="doneBag(true)">완료</button>'
      : '<button class=showall onclick="expand(&quot;all&quot;)">내 메뉴판 →</button>',
    tabs: "",
    placeholder: draft
      ? storageFilter
        ? storageNames[storageFilter] + " 재료 검색"
        : "전체 " + items.length + "개 재료에서 검색"
      : "재료명 또는 별명 검색",
    rack:
      draft && storageFilter
        ? view("components/storage-filter", {
            title: storageNames[storageFilter],
          })
        : "",
    bulk:
      draft && !storageFilter
        ? view("components/bulk-actions", {})
        : "",
  });
}
