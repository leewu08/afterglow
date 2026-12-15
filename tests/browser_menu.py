# Optional Playwright smoke test; uses set_content and simulated localStorage.
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
import os
html=(Path(__file__).resolve().parents[1] / 'index.html').read_text()
errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 def create(w=1280,h=800,state=None):
  page=b.new_page(viewport={'width':w,'height':h},has_touch=w<500,is_mobile=w<500)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('dialog',lambda d:d.accept())
  page.evaluate('''data=>{const store=new Map(Object.entries(data||{}));const ls={getItem:k=>store.get(String(k))??null,setItem:(k,v)=>store.set(String(k),String(v)),removeItem:k=>store.delete(String(k)),clear:()=>store.clear(),key:i=>[...store.keys()][i]??null,get length(){return store.size}};Object.defineProperty(window,'localStorage',{value:new Proxy(ls,{get:(o,k)=>k in o?o[k]:store.get(k),set:(o,k,v)=>(store.set(k,String(v)),true)})});window.testStore=store;}''',state or {})
  page.set_content(html,wait_until='domcontentloaded')
  return page
 def check(label,val=True):
  assert val,label
  print('PASS',label,flush=True)
 page=create()
 page.get_by_role('button',name='메뉴',exact=True).click();check('메뉴 진입',page.get_by_role('heading',name='메뉴',exact=True).is_visible())
 page.get_by_role('button',name='내 재료',exact=False).click();page.get_by_role('button',name='재료 만들기').click();page.locator('dialog input[name=title]').fill('테스트 자몽청');page.locator('dialog select[name=group]').select_option('4');page.locator('dialog button.primary').click();check('사용자 재료 생성',page.evaluate('S.customItems.length===1 && S.bag.includes(153)'))
 page.get_by_role('button',name='편집',exact=True).click();page.locator('dialog input[name=title]').fill('새 자몽청');page.locator('dialog button.primary').click();check('사용자 재료 이름 변경',page.evaluate('items[153]==="새 자몽청"'))
 page.evaluate("menuOpen('packs')");page.get_by_role('button',name='새 컬렉션').click();page.locator('dialog input[name=title]').fill('집 레시피');page.locator('dialog button.primary').click();check('컬렉션 생성',page.evaluate('S.recipePacks[1].name==="집 레시피"'))
 page.get_by_role('button',name='새 레시피 만들기').click();f=page.locator('dialog form');f.locator('input[name=title]').fill('내 테스트');f.locator('textarea[name=description]').fill('내가 만든 레시피');f.locator('#addPart').click();f.locator('.editPart select').first.select_option('153');f.locator('.editPart input').fill('30');f.locator('select[name=method]').select_option('0');f.locator('input[name=tags]').fill('상큼, 달콤한');f.locator('input[name=taste0]').fill('4');f.locator('button.primary').click();check('사용자 레시피 생성 및 상세',page.evaluate('page===4 && D[102].n==="내 테스트" && D[102].k[0]===153 && S.recipePackAssignments[102]===1 && D[102].v[0]===4'))
 page.get_by_role('button',name='← 이전').click();check('컬렉션 돌아오기',page.get_by_text('내 테스트',exact=True).is_visible());page.get_by_role('button',name='전체 선택').click();page.locator('select').last.select_option('0');page.get_by_role('button',name='선택 이동').click();check('컬렉션 이동',page.evaluate('S.recipePackAssignments[102]===0'));page.locator('select').first.select_option('0');page.get_by_role('button',name='전체 선택').click();page.get_by_role('button',name='선택 삭제').click();check('레시피 삭제 ID 보존',page.evaluate('!D[102] && !S.edits[102] && S.nextRecipeId===103'))
 page.evaluate('go(0);openRecipeFilters()');check('삭제 뒤 레시피 필터 열기',page.locator('dialog.recipeDialog').is_visible());page.locator('dialog').evaluate('(el)=>el.close()')
 page.evaluate("menuOpen('custom');applyBag([]);render()");page.get_by_role('button',name='전체 선택').click();page.get_by_role('button',name='선택 삭제').click();check('미사용 재료 삭제',page.evaluate('S.customItems[0].deleted && !activeIngredient(153) && items.length===154'))
 page.evaluate('go(2)');page.locator('#bagq').fill('Kahlua');check('STOCK 영문 별칭 검색',page.get_by_text('깔루아',exact=True).first.is_visible());page.locator('#bagq').fill('커피 리큐르');check('STOCK 유형 검색',page.get_by_text('깔루아',exact=True).first.is_visible());
 page.evaluate("menuOpen('shopping')");page.locator('.settingsSearch').fill('커피 리큐르');check('구매 목록 유형 검색',page.locator('#shopResults button').filter(has_text='깔루아').is_visible());page.locator('.settingsSearch').fill('진');page.locator('#shopResults button').first.click();check('구매 목록 추가',page.evaluate('shopping().length===1'));page.locator('.settingsGroup').first.locator('input[type=checkbox]').check();check('구매 완료 자동 재고 등록',page.evaluate('shopping()[0].checked && S.bag.includes(shopping()[0].id)'))
 page.evaluate("menuOpen('max')");page.get_by_role('button',name='계산',exact=False).last.click();check('Maximizer 계산',page.evaluate('maxCalculated && maximizerRows().length>0'))
 page.evaluate("menuOpen('scoring');menuSet('ignoreGarnishes',true);menuSet('ignoreOptionalIngredients',true);menuThreshold(95)");check('역할 및 기준 설정',page.evaluate('matchKeys(D[64]).length===D[64].k.length-1 && S.matchThreshold===95'))
 page.evaluate("menuOpen('appearance');menuSet('theme','light');menuSet('textSize',135)");check('라이트 테마 적용',page.evaluate('document.body.dataset.uiTheme==="light" && document.body.style.fontSize==="20.25px"'))
 page.evaluate("menuOpen('');openBars()");page.locator('dialog input[name=barName]').fill('새 바');page.locator('dialog form button').click();check('복수 바 생성',page.evaluate('S.bars.length===2&&S.activeBar===1&&S.bag.length===0&&shopping().length===0'));page.evaluate('openBars()');page.locator('dialog .barChoice').last.locator('.deleteBar').click();check('홈바 삭제/이전 재고 복원',page.evaluate('S.bars.length===1 && S.activeBar===0 && shopping().length===1 && S.bag.length===1'))
 page.evaluate("menuOpen('general');menuSet('barShortcut','shopping');go(8)");check('홈바 바로가기',page.get_by_role('button',name='구매 목록',exact=True).is_visible());page.get_by_role('button',name='구매 목록',exact=True).click();check('바 바로가기 연결',page.get_by_role('heading',name='구매 목록').is_visible())
 page.evaluate("menuOpen('general');menuSet('pro',true)");check('Pro UI 바 숨김',page.locator('nav button').count()==3);page.evaluate('go(8)');check('Pro UI 레시피 이동',page.evaluate('page===0'))
 page.evaluate("menuOpen('general');menuSet('pro',false);menuSet('theme','dark')");check('저장 스키마 검증',page.evaluate("validateBackup({format:'afterglow-state',version:2,state:S,photos:{}}).state.bars.length===1"));stored=page.evaluate('Object.fromEntries(testStore)');check('저장 기록 존재','afterglow1' in stored)
 page.close();page=create(390,844,stored);check('새 문서에서 저장 데이터 복원(저장소 모의)',page.evaluate('S.bars.length===1&&S.customItems[0].deleted&&S.nextRecipeId===103&&S.matchThreshold===95'));page.evaluate("menuOpen('packs');render()");check('모바일 가로 넘침',page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'));page.evaluate('go(0);openRecipeFilters()');check('모바일 필터',page.locator('dialog').is_visible());page.locator('dialog').evaluate('(el)=>el.close()');page.evaluate('go(2)');check('모바일 STOCK',page.locator('.stockRecipePanel,#stockRecipePanel').is_visible());page.close()
 for width in (320,390,1280):
  page=create(width,844,stored)
  for scale in (100,140):
   page.evaluate(f"menuOpen('max');menuSet('textSize',{scale});maxCalculated=true;render()")
   check(f'Maximizer 옵션 줄바꿈 {width}px / {scale}%',page.evaluate('''()=>[...document.querySelectorAll('.settingsRow>input[type=checkbox]')].length===2 && [...document.querySelectorAll('.settingsRow>input[type=checkbox]')].every(c=>c.getBoundingClientRect().width<=24 && c.previousElementSibling.getBoundingClientRect().width>=150 && c.parentElement.getBoundingClientRect().height<100) && document.documentElement.scrollWidth<=innerWidth+2'''))
   page.evaluate("menuOpen('shopping')")
   check(f'구매 목록 옵션 줄바꿈 {width}px / {scale}%',page.evaluate('''()=>[...document.querySelectorAll('.settingsRow>input[type=checkbox]')].every(c=>c.getBoundingClientRect().width<=24 && c.parentElement.getBoundingClientRect().height<100) && document.documentElement.scrollWidth<=innerWidth+2'''))
  page.close()
 page=create(390,844,{'afterglow1':json.dumps({'bag':[63],'ratings':{},'fav':[],'log':[],'nick':{'63':'기존 진'}})})
 page.evaluate('go(2)');page.locator('.productLink').click();page.get_by_role('button',name='＋ 제품 등록').click();f=page.locator('dialog.productEditor form');f.locator('[name=title]').fill('비피터');f.locator('[name=capacity]').fill('700');f.locator('[name=remaining]').fill('500');f.locator('[name=price]').fill('30000');f.locator('[name=barcode]').fill('001234');f.locator('button[type=submit]').click();check('모바일 제품 생성 및 재료 ID 보존',page.evaluate('S.products.length===1&&S.products[0].ingredientId===63&&S.bag.length===1&&S.nick[63]==="기존 진"'))
 page.get_by_role('button',name='＋ 제품 등록').click();f=page.locator('dialog.productEditor form');f.locator('[name=title]').fill('탱커레이');f.locator('button[type=submit]').click();check('동일 재료 두 제품 등록',page.evaluate('S.products.length===2&&S.products[0].id!==S.products[1].id&&S.bag.length===1'))
 check('모바일 제품 목록 가로 넘침 없음',page.evaluate('''()=>{const d=document.querySelector('dialog.productModal');return d.scrollWidth<=d.clientWidth+2&&document.documentElement.scrollWidth<=innerWidth+2}'''))
 page.locator('dialog.productModal .productRow').first.get_by_role('button',name='편집').click();f=page.locator('dialog.productEditor form');f.locator('[name=remaining]').fill('300');check('모바일 제품 폼 가로 넘침 없음',page.evaluate('''()=>{const d=document.querySelector('dialog.productEditor');return d.scrollWidth<=d.clientWidth+2}'''));f.locator('button[type=submit]').click();check('제품 수정',page.evaluate('S.products[0].remainingMl===300'))
 page.locator('dialog.productModal button[aria-label="닫기"]').click();page.locator('#bagq').fill('탱커레이');check('제품명으로 STOCK 검색',page.locator('.ownedrow').count()==1);page.locator('.removeone').click();check('제품 있는 재료 삭제 보호',page.evaluate('S.bag.includes(63)&&S.products.length===2'))
 page.evaluate("menuOpen('products')");check('MENU 내 제품',page.get_by_text('탱커레이',exact=True).is_visible());page.locator('.productRow').last.get_by_role('button',name='편집').click();page.get_by_role('button',name='제품 삭제').click();check('개별 제품 삭제',page.evaluate('S.products.length===1&&S.bag.includes(63)'))
 check('제품 백업 스키마',page.evaluate("validateBackup({format:'afterglow-state',version:2,state:S,photos:{}}).state.products.length===1"));stored=page.evaluate('Object.fromEntries(testStore)');page.close();page=create(1280,800,stored);check('제품 새 문서 저장 복원',page.evaluate('S.products[0].remainingMl===300&&S.products[0].barcode==="001234"&&S.nick[63]==="기존 진"'));page.evaluate('go(2);productManager()');check('PC 제품 목록',page.locator('dialog.productModal .productRow').count()==1);page.close()
 b.close()
 check('브라우저 예외 없음',not errors);print('errors=',errors)
