function bar() {
  return view("views/inventory", {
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
    tabs: draft
      ? ""
      : view("components/inventory-tabs", {
          buttons: ["보유", "미보유", "전체", "하나만 더"]
            .map(
              (s, i) =>
                `<button class="${i === bagTab ? "chosen" : ""}" onclick="setBagTab(${i})">${s}</button>`,
            )
            .join(""),
        }),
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
        : "<p>과일은 생즙으로 쓸 수 있다고 봐. 얼음·도구·장식과 남은 용량은 제외해.</p>",
  });
}
