from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,tempfile,subprocess,base64,zlib,struct
root=Path(__file__).resolve().parents[1]
work=tempfile.TemporaryDirectory();tmp=Path(work.name)
def chunk(kind,data):return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',32,48,8,6,0,0,0))+chunk(b'IDAT',zlib.compress((b'\0'+b'\x80\x40\xc0\xff'*32)*48))+chunk(b'IEND',b'')
pack=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else tmp/'test-pack.json'
if len(sys.argv)==1:pack.write_text(json.dumps({'format':'afterglow-bartender','version':1,'frames':{k:'data:image/png;base64,'+base64.b64encode(png).decode() for k in ['neutral','happy','surprised','thinking','content','recommend']}}))
subprocess.run(['node','build-private.mjs',str(pack),str(tmp/'private.html')],cwd=root,check=True)
html=(tmp/'private.html').read_text();public=(root/'index.html').read_text()
errors=[]; count=0
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 def check(name,val):
  global count
  assert val,name
  count+=1; print('PASS',name,flush=True)
 def create(w,h,src=html,stored=None):
  pg=b.new_page(viewport={'width':w,'height':h},has_touch=w<500,is_mobile=w<500)
  pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept())
  initial={'afterglow1':json.dumps({'bag':list(range(24)),'ratings':{},'fav':[],'log':[],'tasted':[2]})};initial.update(stored or {})
  pg.evaluate('''data=>{const store=new Map(Object.entries(data));const ls={getItem:k=>store.get(String(k))??null,setItem:(k,v)=>store.set(String(k),String(v)),removeItem:k=>store.delete(String(k))};Object.defineProperty(window,'localStorage',{value:new Proxy(ls,{get:(o,k)=>k in o?o[k]:store.get(k),set:(o,k,v)=>(store.set(k,String(v)),true)})});window.testStore=store;}''',initial)
  pg.set_content(src,wait_until='domcontentloaded');return pg
 for w,h in [(390,844),(1280,800),(880,360)]:
  pg=create(w,h);pg.locator('.bartenderSprite img').wait_for();pg.wait_for_function('document.querySelector(".bartenderSprite img").naturalWidth>0');check(f'캐릭터 표시 {w}x{h}',pg.locator('.bartenderSprite').is_visible());check(f'카운터 앞면 넘지 않음 {w}',pg.evaluate('''()=>{const a=document.querySelector('.bartenderSprite').getBoundingClientRect(),c=document.querySelector('[data-piece=counter]').getBoundingClientRect();return Math.abs(a.bottom-c.top)<2}'''))
  pg.get_by_role('button',name='바텐더와 대화').click();check(f'터치 대화 {w}',pg.locator('dialog.bartenderTalk').is_visible());check(f'미소 이미지 {w}',pg.evaluate('document.querySelector(".bartenderTalkArt img").src===bartenderArt.frames.happy'))
  pg.get_by_role('button',name='네그로니 시음 피드백').click();check(f'Next Drink 질문 {w}',pg.locator('#nextPrompt').inner_text()=='음료가 썼나요?' and pg.evaluate('document.querySelector(".bartenderQuestionArt").src===bartenderArt.frames.thinking'))
  pg.locator('[data-next-answer="0"]').click();pg.locator('[data-next-answer="1"]').click();check(f'추천 표정 {w}',pg.locator('#nextResults').is_visible() and pg.evaluate('document.querySelector(".bartenderQuestionArt").src===bartenderArt.frames.recommend'))
  pg.evaluate('go(8);bartenderSetup()');pg.evaluate("bartenderUpdate('x',75);bartenderUpdate('scale',125)");check(f'위치 크기 적용 {w}',pg.evaluate('bartenderConfig.x===75&&bartenderConfig.scale===125'));pg.evaluate("bartenderUpdate('visible',false)");check(f'숨기기 {w}',pg.locator('.bartenderSprite').count()==0);stored=pg.evaluate('Object.fromEntries(testStore)');pg.close();pg=create(w,h,stored=stored);check(f'새로고침 설정 유지 {w}',pg.evaluate('!bartenderConfig.visible&&bartenderConfig.x===75&&bartenderConfig.scale===125'));pg.close()
 pg=create(390,844,public);pg.wait_for_function('document.querySelector(".bartenderSprite img")?.naturalWidth>0');check('공개본 기본 이미지 자동 표시',pg.locator('.bartenderSprite').is_visible() and pg.evaluate('bartenderArt===BARTENDER_DEFAULT_ART'));pg.evaluate('bartenderSetup()');pg.locator('dialog.bartenderSetup input[type=file]').set_input_files(str(pack));pg.wait_for_function('bartenderArt!==BARTENDER_DEFAULT_ART&&document.querySelector(".bartenderSprite img")?.naturalWidth>0');check('개인 JSON 파일 등록',pg.evaluate('validBartenderPack(bartenderArt)&&bartenderArt!==BARTENDER_DEFAULT_ART'));pg.locator('dialog.bartenderSetup button[aria-label=닫기]').click();pg.evaluate('arrange()');check('꾸미기 미리보기',pg.locator('.wallPreview .bartenderSprite').is_visible() and pg.get_by_role('button',name='바텐더 설정').is_visible());pg.evaluate('endArrange(false);bartenderSetup()');pg.get_by_role('button',name='이미지 제거').click();check('개인 이미지 제거',pg.evaluate('bartenderArt===null&&localStorage.getItem(bartenderArtKey)==="false"'));stored=pg.evaluate('Object.fromEntries(testStore)');pg.close();pg=create(390,844,public,stored);check('명시적 제거 새로고침 유지',pg.evaluate('bartenderArt===null'));pg.evaluate('bartenderSetup()');pg.get_by_role('button',name='기본 캐릭터 복원').click();pg.wait_for_function('document.querySelector(".bartenderSprite img")?.naturalWidth>0');check('기본 캐릭터 복원',pg.evaluate('bartenderArt===BARTENDER_DEFAULT_ART&&localStorage.getItem(bartenderArtKey)===null'));pg.close();b.close();check('예외 없음',not errors);print('count',count,'errors',errors)
