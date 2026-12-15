// Default generated character; imported local packs take precedence.
const BARTENDER_DEFAULT_ART = typeof bundledBartenderArt === 'undefined' ? null : bundledBartenderArt;
const bartenderArtKey='afterglow-bartender-art', bartenderSettingsKey='afterglow-bartender-settings';
const bartenderMoods=['neutral','happy','surprised','thinking','content','recommend'];
const bartenderDefaults={visible:true,x:50,scale:100};
function validBartenderPack(p){return p?.format==='afterglow-bartender'&&p.version===1&&p.frames&&typeof p.frames==='object'&&bartenderMoods.every(k=>typeof p.frames[k]==='string'&&p.frames[k].length<=150000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.frames[k]));}
function readBartenderLocal(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function bartenderOptions(p=readBartenderLocal(bartenderSettingsKey)){return {visible:typeof p?.visible==='boolean'?p.visible:true,x:Number.isFinite(p?.x)?Math.max(15,Math.min(85,p.x)):50,scale:Number.isFinite(p?.scale)?Math.max(60,Math.min(150,p.scale)):100};}
let bartenderArt=readBartenderLocal(bartenderArtKey), bartenderConfig=bartenderOptions();
if(!validBartenderPack(bartenderArt))bartenderArt=bartenderArt===false?null:validBartenderPack(BARTENDER_DEFAULT_ART)?BARTENDER_DEFAULT_ART:null;
function bartenderPortrait(mood='neutral',cls='bartenderPortrait'){const src=bartenderArt?.frames[bartenderMoods.includes(mood)?mood:'neutral'];return src?`<img class="${cls}" src="${src}" alt="" draggable="false">`:'';}
function bartenderCounter(r,wall=null){
  const entries=Object.entries(r.wall).filter(([key,c])=>{
    if(!c||c.hidden||!Number.isFinite(c.x)||!Number.isFinite(c.y)||c.y<=0||!Number.isFinite(c.w)||c.w<=0)return false;
    if(key!=='counter'&&assetOf(c)?.category!=='counters')return false;
    if(wall){const el=[...wall.querySelectorAll('[data-piece]')].find(el=>el.dataset.piece===key);if(!el||el.hidden)return false;}
    return true;
  });
  return entries.find(([key])=>key==='counter')||entries[0]||null;
}
function bartenderGeometry(r,p=bartenderConfig,c=bartenderCounter(r)?.[1]){
  if(!c)return null;
  const H=wallHeight(r);
  if(!Number.isFinite(H)||H<=0)return null;
  const w=Math.min(c.w*.86,H*.27*p.scale/100,wallSpan);
  const desired=Math.max(c.x+w/2,Math.min(c.x+c.w-w/2,c.x+c.w*p.x/100));
  const center=Math.max(-wallOrigin+w/2,Math.min(wallSpan-wallOrigin-w/2,desired));
  return {left:100*(wallOrigin+center-w/2)/wallSpan,width:100*w/wallSpan,height:Math.max(0,Math.min(100,c.y/H*100))};
}
function bartenderScene(r){
  if(!bartenderConfig.visible||!bartenderArt)return '';
  return `<div class="bartenderStage" hidden>${layout?`<div class="bartenderSprite">${bartenderPortrait()}</div>`:`<button type="button" class="bartenderSprite" aria-label="바텐더와 대화" onclick="bartenderTalk()">${bartenderPortrait()}</button>`}</div>`;
}
function placeBartender(r,wall){
  const stage=wall.querySelector('.bartenderStage');
  if(!stage)return;
  const active=bartenderCounter(r,wall);
  const H=wallHeight(r);
  const fallback={x:160,y:H*.68,w:600};
  const g=bartenderGeometry(r,bartenderConfig,active?.[1]||fallback);
  if(!g){stage.hidden=true;return;}
  Object.assign(stage.style,{left:g.left+'%',width:g.width+'%',height:g.height+'%'});
  stage.hidden=false;
  if(active){
    const front=[...wall.querySelectorAll('[data-piece]')].find(el=>el.dataset.piece===active[0]);
    if(front)front.style.zIndex=String(Math.max(60000000,Number(front.style.zIndex)||0));
    const glass=[...wall.querySelectorAll('[data-glass]')].find(el=>el.dataset.glass===active[0]);
    if(glass)glass.style.zIndex=String(Math.max(60009999,Number(glass.style.zIndex)||0));
  }
}
function bartenderStoreConfig(p){const next=bartenderOptions(p);try{localStorage.setItem(bartenderSettingsKey,JSON.stringify(next));bartenderConfig=next;return true;}catch{alert('바텐더 설정을 저장하지 못했어요.');return false;}}
function bartenderUpdate(key,value){if(!Object.hasOwn(bartenderDefaults,key))return;if(bartenderStoreConfig({...bartenderConfig,[key]:value})){render();const d=$('dialog.bartenderSetup');if(d){d.querySelector('[data-bartender-x]').textContent=Math.round(bartenderConfig.x)+'%';d.querySelector('[data-bartender-scale]').textContent=Math.round(bartenderConfig.scale)+'%';}}}
function bartenderDialog(cls,html){const d=document.createElement('dialog');d.className=cls;d.innerHTML=html;document.body.append(d);d.onclose=()=>d.remove();d.showModal();return d;}
function bartenderSetup(){const p=bartenderConfig;bartenderDialog('bartenderSetup',`<div class="bartenderHeader"><h2>바텐더 설정</h2><button class="chip" aria-label="닫기" onclick="this.closest('dialog').close()">×</button></div><div class="bartenderSetupPreview">${bartenderPortrait('neutral')}</div><p>${bartenderArt===BARTENDER_DEFAULT_ART&&bartenderArt?'기본 캐릭터를 사용 중이에요.':bartenderArt?'개인 캐릭터를 사용 중이에요.':'캐릭터 이미지가 제거되어 있어요.'}</p><label class="settingsRow"><span>캐릭터 표시</span><input type="checkbox" ${p.visible?'checked':''} onchange="bartenderUpdate('visible',this.checked)"></label><label class="settingsRow"><span>좌우 위치 <b data-bartender-x>${p.x}%</b></span><input type="range" min="15" max="85" step="1" value="${p.x}" onchange="bartenderUpdate('x',+this.value)"></label><label class="settingsRow"><span>크기 <b data-bartender-scale>${p.scale}%</b></span><input type="range" min="60" max="150" step="5" value="${p.scale}" onchange="bartenderUpdate('scale',+this.value)"></label><label class="settingsRow"><span>개인 캐릭터 파일</span><input type="file" accept=".json,application/json" onchange="bartenderImport(this.files[0])"></label><p>이미지와 설정은 이 브라우저에만 저장되며 기존 JSON 백업에는 포함하지 않아요.</p><div class="row"><button class="chip" onclick="bartenderResetSettings()">배치 초기화</button><button class="chip" onclick="bartenderRemove()">이미지 제거</button><button class="chip" onclick="bartenderRestoreDefault()">기본 캐릭터 복원</button></div>`);}
function bartenderRefreshSetup(){const d=$('dialog.bartenderSetup');if(d){d.close();bartenderSetup();}render();}
async function bartenderImport(file){if(!file)return;try{if(file.size>1000000)throw Error('1MB 이하 파일을 선택해 주세요.');const p=JSON.parse(await file.text());if(!validBartenderPack(p))throw Error('지원하지 않는 캐릭터 파일입니다.');const pack={format:p.format,version:1,frames:Object.fromEntries(bartenderMoods.map(k=>[k,p.frames[k]]))};await Promise.all(bartenderMoods.map(k=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.width<=512&&im.height<=512?resolve():reject(Error('이미지가 너무 큽니다.'));im.onerror=()=>reject(Error('손상된 이미지입니다.'));im.src=pack.frames[k];})));localStorage.setItem(bartenderArtKey,JSON.stringify(pack));bartenderArt=pack;bartenderRefreshSetup();}catch(e){alert('캐릭터를 등록하지 못했어요: '+e.message);}}
function bartenderRemove(){try{localStorage.setItem(bartenderArtKey,'false');bartenderArt=null;bartenderRefreshSetup();}catch{alert('캐릭터를 제거하지 못했어요.');}}
function bartenderRestoreDefault(){if(!validBartenderPack(BARTENDER_DEFAULT_ART))return;try{localStorage.removeItem(bartenderArtKey);bartenderArt=BARTENDER_DEFAULT_ART;bartenderRefreshSetup();}catch{alert('기본 캐릭터를 복원하지 못했어요.');}}
function bartenderResetSettings(){if(bartenderStoreConfig(bartenderDefaults))bartenderRefreshSetup();}
function bartenderTalk(){if(!bartenderArt)return bartenderSetup();closeBottlePopup();const last=(S.tasted||[]).slice(-1)[0];const ref=Number.isInteger(last)&&D[last]?last:null;const h=new Date().getHours(),greeting=h<6?'늦은 시간이네요.':h<12?'좋은 아침이에요.':h<18?'반가워요.':'오늘도 찾아왔네요.';bartenderDialog('bartenderTalk',`<div class="bartenderHeader"><h2>바텐더</h2><button class="chip" aria-label="닫기" onclick="this.closest('dialog').close()">×</button></div><div class="bartenderTalkArt">${bartenderPortrait('happy')}</div><div class="bartenderBubble"><strong>JILL</strong><p>${greeting} 무엇을 도와드릴까요?</p></div><div class="bartenderChoices"><button class="chip" onclick="this.closest('dialog').close();nextOpen()">메뉴 추천</button>${ref===null?'':`<button class="chip" onclick="this.closest('dialog').close();nextOpen(${ref})">${escapeText(D[ref].n)} 시음 피드백</button>`}<button class="chip" onclick="this.closest('dialog').close();go(0)">레시피 둘러보기</button><button class="chip" onclick="this.closest('dialog').close();bartenderSetup()">캐릭터 설정</button></div>`);}
function bartenderQuestionArt(){return bartenderConfig.visible?bartenderPortrait('thinking','bartenderQuestionArt'):'';}
function bartenderResultArt(){return bartenderConfig.visible?bartenderPortrait('recommend','bartenderQuestionArt'):'';}
