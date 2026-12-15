function bar() {
  return view("views/inventory", {
    editAction: draft
      ? '<button class=chip onclick="doneBag(false)">되돌리기</button>'
      : '<button class=primary onclick="editBag()">＋ 재료 추가 · 편집</button>',
    mixAction: draft
      ? ""
      : '<button class=mixLink onclick="enterMix()"><small>✦ MIX LAB</small>한 잔 만들기 →</button>',
    saveAction: draft
      ? '<button class=primary onclick="doneBag(true)">완료</button>'
      : '<button class=showall onclick="expand(&quot;all&quot;)">내 메뉴판 →</button>',
    tabs: draft
      ? ""
      : view("components/inventory-tabs", {
          buttons: ["보유 재료", "하나만 더 있으면"]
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
      : bagTab
        ? "부족한 재료 검색"
        : "전체 재료 검색 · 바로 추가",
    rack:
      draft && storageFilter
        ? view("components/storage-filter", {
            title: storageNames[storageFilter],
          })
        : !bagTab
          ? "<div id=rack></div>"
          : "",
    hint: draft
      ? "재료를 누르면 바로 저장돼. 다시 누르면 해제돼."
      : bagTab
        ? "구매가 입력 없이 바로 추가할 수 있어."
        : "검색해서 바로 추가하고 − 버튼으로 뺄 수 있어. 가격은 선택 사항이야.",
    bulk:
      draft && !storageFilter
        ? view("components/bulk-actions", {})
        : "<p>과일은 생즙으로 쓸 수 있다고 봐. 얼음·도구·장식과 남은 용량은 제외해.</p>",
  });
}
