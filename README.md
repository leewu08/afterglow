# Afterglow

집에 있는 재료로 어떤 칵테일을 만들 수 있을까? Afterglow는 보유 재료로 만들 수 있는 메뉴를 보여주고, 직접 만든 배합을 저장해 다시 꺼내 볼 수 있는 개인용 홈바 앱이다.

**v0.7.2** · 레시피 102종 · 재료 153개 · 단일 HTML

홈바와 레시피 상세, 자유 제조 화면에서 같은 재료는 같은 픽셀 그림으로 표시된다.

## 처음 시작하기

1. `index.html`을 내려받아 브라우저로 연다. 별도 설치나 서버 설정은 필요 없다.
2. **바 → ＋ 재료 추가**에서 재료를 등록하고 완료를 누른다. 빈 선반에 보유한 재료만 표시된다. **재료** 탭에서 검색과 가격 편집을 할 수 있다.
3. **바 → 오른쪽 아래 내 메뉴판**에서 만들 수 있는 칵테일을 고른다. 메뉴가 적다면 **도감**에서 재료가 하나만 부족한 레시피를 확인한다.
4. 레시피 상세 화면에서 분량을 확인하고 세 단계의 제조 안내를 따라간다.
5. **내 기록**에서 만들어 본 칵테일을 확인한다. 별점과 즐겨찾기를 남기면 취향 추천에 반영된다.

## 진열장 아래 가구 사용하기

- 주류와 시럽은 위쪽 진열장에 놓인다. 아래쪽 냉장고에는 과일·음료·크림 등이, 수납장에는 설탕·향신료·소스 등이 보인다. 앱에서 찾기 쉽게 나눈 분류다.
- 가구를 누르면 내부가 확대된다. 재료를 선택해 관련 레시피와 구매가를 확인하거나 제품명을 바꿀 수 있다. 닫기 버튼이나 Esc로 돌아온다.
- 내부의 **＋ 재료 추가**는 해당 공간의 재료만 보여 준다. 편집은 즉시 저장되며 **되돌리기**로 취소할 수 있다. 전체 목록은 **전체 재료 보기**로 전환한다.
- 오른쪽 **내 메뉴판**은 세 공간의 재료를 모두 사용해 지금 만들 수 있는 메뉴를 보여 준다.
## 재료 옮기기

1. 내 홈바에서 진열장 또는 열린 가구 안의 재료를 마우스로 끈다. 터치 화면에서는 잠시 길게 누른 뒤 끈다.
2. 강조된 목적지에 놓는다. 진열장에서는 냉장고나 수납장 문에 바로 놓을 수도 있다. 영역 밖에 놓으면 취소된다.
3. 끌기 어려울 때는 재료를 누르고 **옮기기** 옆의 목적지를 선택한다. 이동 직후에는 **실행 취소**를 누를 수 있다.

직접 옮긴 재료는 가구 내부의 **직접 옮긴 재료** 칸에 나타난다. 보유 해제 후 재등록해도 지정한 공간을 기억한다. 진열장 안의 세부 위치는 **배치 변경**에서 조정한다. 새 버전을 열 때 기존 기록을 유지하려면 같은 브라우저에서 기존 HTML과 같은 파일명과 경로를 사용한다.

## 나만의 배합 저장하기

**내 홈바 → 자유 제조**에서 재료와 분량을 정하고 제조법과 얼음 여부를 선택한다. 결과 화면에서 비슷한 클래식 레시피와 분량을 비교한 뒤 배합에 이름을 붙여 저장한다. 저장한 배합은 자유 제조 화면에서 다시 불러올 수 있다.

## 알아둘 점

- 제작 가능 여부는 대체 재료를 포함한 보유 상태로 판단한다. 병에 남은 양은 직접 확인해야 한다.
- 자유 제조의 일치 판정은 재료와 비교 가능한 분량을 기준으로 한다. 제조법과 얼음 여부는 제외한다.
- 기록은 현재 브라우저에 저장된다. 다른 기기나 브라우저로 자동 동기화되지 않으며, HTML 파일명이나 경로가 바뀌면 기존 기록이 보이지 않을 수 있다.

## 개발 및 배포

개발용 ZIP을 풀고 Node.js 22 이상에서 프로젝트 루트로 이동한다. 외부 패키지를 설치할 필요가 없다. 앱 사용자는 index.html만 열면 된다.

1. src 안의 원본을 수정한다. index.html은 빌드할 때 덮어쓴다.
2. 배포 버전은 package.json의 version에서 관리한다.
3. `node build.mjs`로 index.html을 생성한 뒤 `npm test`로 확인한다.
4. 브라우저에서 index.html을 열고 변경한 화면을 확인한다. 테스트는 브라우저 화면을 검사하지 않는다.

| 변경 대상 | 원본 |
| --- | --- |
| 재료 이름, 레시피와 분량 | src/data/ingredients.json, recipes.json |
| 분류와 대체 재료 판정 | src/js/groups.js, matching.js |
| 저장 및 복원 | src/js/state.js |
| 첫 화면, 진열장, 가구 | src/js/bar.js, rack.js, furniture.js |
| 배치 편집과 보관 장소 이동 | src/js/layout.js, storage.js |
| 재료 목록과 그림 | src/js/inventory.js, inventory-page.js, ingredient-art.js |
| 추천, 도감, 메뉴판, 상세 | src/js/browse.js, details.js |
| 제조 안내와 자유 제조 | src/js/guide.js, mix.js |
| 화면 전환과 렌더링 | src/js/navigation.js, app.js |
| 화면별 HTML | src/views/ |
| 공통 부품과 팝업 HTML | src/components/ |
| 템플릿에 값 채우기 | src/js/view.js |
| HTML 골격 및 스타일 | src/template.html, src/styles/ |
| 조립 순서와 데이터 검사 | build.mjs |
| 회귀 테스트 | tests/core.test.mjs, tests/templates.test.mjs |

### 화면 수정하기

화면을 바꿀 때는 아래 표에서 해당 HTML을 찾는다. 예를 들어 냉장고 안의 선반은 `src/views/fridge.html`에서, 냉장고와 수납장이 공유하는 상단 제목과 닫기 버튼은 `src/components/storage-dialog.html`에서 수정한다. 브라우저에서는 빌드한 index.html을 연다.

| 화면 | src/views/ 파일 | 관련 src/components/ 파일 |
| --- | --- | --- |
| 홈바, 배치 편집 | bar.html, layout.html | bar-scene.html, counter.html, room-piece.html, layout-tools.html |
| 재료와 보관함 | inventory.html, fridge.html, pantry.html | inventory-group.html, ingredient-icon.html, storage-dialog.html |
| 추천, 도감, 기록 | recommend.html, recipes.html, records.html | filters.html, recipe-card.html, recipe-shelf.html |
| 메뉴판, 상세 | menu.html, detail.html | menu-entry.html, ingredient.html, rating-star.html |
| 제조 안내와 완성 | guide.html, finish.html | ingredient.html |
| 자유 제조 | mix-lab.html, mix-empty.html, mix.html, mix-result.html | mix-line.html, mix-book.html, saved-mix.html |
| 하단 탐색과 버전 표시 | 모든 화면 | nav-button.html, footer.html |

각 폴더 바로 아래에 있는 HTML은 빌드에 자동으로 포함된다. JS에서는 `view("views/bar", { stockCount: S.bag.length })`처럼 확장자를 제외한 경로와 값을 전달한다. 이 경로를 검색하면 호출 위치를 찾을 수 있다.

- `{{stockCount}}`는 특수 문자를 이스케이프해 표시한다. 일반 문구와 따옴표로 감싼 속성에 사용한다.
- `{{{items}}}`는 렌더링을 마친 부품이나 이미 이스케이프한 값을 그대로 넣는다. 사용자 입력을 직접 넣지 않는다.
- 새 필드는 HTML과 호출하는 JS 양쪽에 추가한다. 조건과 목록 생성은 JS에서 처리한다. 동작에 쓰이는 id, class, data 속성을 바꾸면 관련 CSS와 이벤트 코드도 확인한다.
- 서버 요청 없이 빌드 시 모든 템플릿을 포함한다. 개별 템플릿은 독립 실행 페이지가 아니다.

재료와 레시피의 id는 0부터 연속으로 유지한다. 새 항목은 마지막 번호 다음에 추가하고 기존 번호나 slug를 재사용하지 않는다. amounts의 키는 재료 번호다. taste는 단맛·산미·쓴맛·술맛·탄산감 순으로 0~5를 입력한다. guide는 잔, 얼음, 제조 세 단계 순이다. 재료 추가 시 분류, 그림, 보관 위치를 점검한다. 레시피 추가 시 기주별 메뉴와 제조 동작도 확인한다. 예시 재료의 제작 가능 수가 의도적으로 바뀌면 테스트 기대값도 검토한다.

스크립트는 기존 HTML 이벤트와 호환되도록 전역 범위를 공유한다. 파일을 추가할 때 build.mjs의 scripts 또는 styles에 등록하고 전역 이름 충돌을 확인한다.

## 프로젝트 문서

[개발 이력과 저장 구조](DEVLOG.md) · [향후 개발 계획](ROADMAP.md) · [AI 개발 지침](AGENTS.md)
