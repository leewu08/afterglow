// Immediate menu selection. Session only; does not modify ratings or inventory.
const nextGroups = [
  ['맛', [
    {id:'sweet-low',label:'덜 달게',absolute:'달지 않게',axis:0,dir:-1},
    {id:'sweet-high',label:'더 달게',absolute:'달콤하게',axis:0,dir:1},
    {id:'sour-low',label:'덜 시게',absolute:'신맛 적게',axis:1,dir:-1},
    {id:'sour-high',label:'더 새콤하게',absolute:'새콤하게',axis:1,dir:1},
    {id:'bitter-low',label:'덜 쓰게',absolute:'쓰지 않게',axis:2,dir:-1},
    {id:'bitter-high',label:'더 쌉쌀하게',absolute:'쌉쌀하게',axis:2,dir:1},
  ]],
  ['느낌', [
    {id:'light',label:'가볍게',axis:3,dir:-1},
    {id:'strong',label:'묵직하게',axis:3,dir:1},
    {id:'fresh',label:'청량하게',axis:4,dir:1},
    {id:'smooth',label:'부드럽게',axes:[1,2,3]},
  ]],
  ['향', [
    {id:'fruit',label:'과일향',tags:['과일','라임','시트러스','오렌지향','레몬','살구','체리','자몽','베리','트로피컬','코코넛','복숭아','사과']},
    {id:'herb',label:'허브향',tags:['허브','민트']},
    {id:'flower',label:'꽃향',tags:['플로럴']},
    {id:'smoke',label:'스모키향',tags:['스모키']},
    {id:'coffee',label:'커피·초콜릿향',tags:['커피','초콜릿']},
  ]],
  ['변화', [
    {id:'similar',label:'비슷한 느낌',similar:true},
    {id:'different',label:'완전히 다른 느낌',similar:false},
  ]],
];
const nextCriteria = Object.fromEntries(nextGroups.flatMap(([,rows])=>rows.map(c=>[c.id,c])));
const nextOpposites = [['sweet-low','sweet-high'],['sour-low','sour-high'],['bitter-low','bitter-high'],['light','strong'],['smooth','strong'],['similar','different']];
let nextReference=null, nextSelected=[];
function nextLabel(c,reference){return reference?c.label:c.absolute||c.label;}
function nextChoice(selected,id,reference){
  const c=Object.hasOwn(nextCriteria,id)?nextCriteria[id]:null;
  if(!c || ('similar' in c && !reference))return selected.slice();
  if(selected.includes(id))return selected.filter(k=>k!==id);
  return [...selected.filter(k=>!nextOpposites.some(pair=>pair.includes(id)&&pair.includes(k))),id];
}
function nextSimilarity(d,reference){
  // Taste, tag and ingredient overlap, bounded even for custom recipes.
  const overlap=(a,b)=>{const union=new Set([...a,...b]);return union.size?[...new Set(a)].filter(x=>b.includes(x)).length/union.size:0;};
  return .65*(1-d.v.reduce((s,x,i)=>s+Math.abs(x-reference.v[i]),0)/25)+.25*overlap(d.t,reference.t)+.1*overlap(d.k,reference.k);
}
function nextMeasure(d,c,reference){
  if(c.tags){const found=c.tags.filter(t=>d.t.includes(t));return {ok:found.length>0,value:found.length?1:0,reason:found.join(' · ')};}
  if('similar' in c){const similarity=nextSimilarity(d,reference);return {ok:c.similar?similarity>=.65:similarity<=.4,value:c.similar?similarity:1-similarity,reason:'맛·향·재료 유사도 '+Math.round(similarity*100)+'점'};}
  if(c.axes){const avg=c.axes.reduce((s,i)=>s+d.v[i],0)/c.axes.length;return {ok:avg<=2,value:1-avg/5,reason:'산미·쓴맛·술맛 평균 '+avg.toFixed(1)+'/5'};}
  const current=d.v[c.axis], previous=reference?.v[c.axis];
  const relative=reference && c.axis<4;
  const ok=relative?c.dir*(current-previous)>0:c.dir>0?current>=4:current<=2;
  return {ok,value:c.dir>0?current/5:1-current/5,reason:names[c.axis]+' '+(relative?previous+' → ':'')+current+'/5'};
}
function recommendNext({recipes=D,bag=S.bag,prefs=S.preferences||{},reference=null,selected=[],take=3}={}){
  const criteria=[...new Set(selected)].filter(id=>Object.hasOwn(nextCriteria,id)).map(id=>nextCriteria[id]).filter(c=>reference||!('similar' in c));
  const candidates=recipes.filter(d=>d&&d.i!==reference?.i&&Array.isArray(d.v)&&d.v.length===5&&missingFor(d,bag,prefs).length===0);
  if(!criteria.length)return {available:candidates.length,full:0,rows:[]};
  const ranked=candidates.map(d=>{
    const checks=criteria.map(c=>({id:c.id,label:nextLabel(c,reference),...nextMeasure(d,c,reference)}));
    return {d,checks,count:checks.filter(c=>c.ok).length,strength:checks.reduce((s,c)=>s+c.value,0)};
  }).sort((a,b)=>b.count-a.count||b.strength-a.strength||a.d.i-b.d.i);
  const full=ranked.filter(r=>r.count===criteria.length).length;
  return {available:candidates.length,full,rows:ranked.filter(r=>r.count>0).slice(0,take)};
}
function nextOpen(id=null){
  nextReference=Number.isInteger(id)&&D[id]?id:null;
  nextSelected=[];
  menuOpen('next');
}
function nextToggle(id){
  nextSelected=nextChoice(nextSelected,id,D[nextReference]);
  // Update in place to retain keyboard focus and scroll position.
  document.querySelectorAll('[data-next-choice]').forEach(b=>b.setAttribute('aria-pressed',String(nextSelected.includes(b.dataset.nextChoice))));
  $('#nextResults').innerHTML=nextOutput();
  draw();
}
function nextReset(){nextSelected=[];render();}
function nextOutput(){
  const reference=D[nextReference]||null;
  const result=recommendNext({reference,selected:nextSelected});
  const summary=`<p class="nextSummary">즉시 제작 가능 ${result.available}종 · 선택 ${nextSelected.length}개</p>`;
  if(!nextSelected.length)return summary+'<p>원하는 기호를 하나 이상 선택하면 바로 추천합니다.</p>';
  if(!result.available)return summary+'<p>현재 재료로 제작 가능한 다른 메뉴가 없습니다.</p><button class="chip" onclick="go(2)">보유 재료 관리</button>';
  if(!result.rows.length)return summary+'<p>선택 조건을 충족하는 메뉴가 없습니다. 기호를 바꿔 보세요.</p>';
  return summary+`<p>${result.full?'모든 조건 충족 '+result.full+'종':'모든 조건을 충족하는 메뉴가 없어 일부 조건을 충족하는 메뉴를 표시합니다.'}</p>`+
    result.rows.map(r=>`<article class="nextResult"><div class="nextArt">${art(r.d)}</div><div class="nextInfo"><button class="nextTitle" onclick="openD(${r.d.i})">${escapeText(r.d.n)}　›</button><small>조건 ${r.count}/${r.checks.length} 충족 · 제작 가능</small>${r.checks.map(c=>`<div class="nextReason ${c.ok?'nextMet':'nextUnmet'}">${c.ok?'✓':'−'} ${escapeText(c.label)}${c.reason?' · '+escapeText(c.reason):''}${c.ok?'':' (미충족)'}</div>`).join('')}</div></article>`).join('');
}
function nextDrinkView(){
  const reference=D[nextReference]||null;
  return menuGroup('지금 원하는 느낌',`<p>${reference?'기준 메뉴: '+escapeText(reference.n)+' · 맛 비교':'기준 메뉴 없음 · 맛의 강도 기준'}</p><p>원하는 항목만 선택하세요. 결과는 즉시 갱신되며 내 취향 기록에는 영향을 주지 않습니다.</p>`+
    nextGroups.filter(([n])=>reference||n!=='변화').map(([n,criteria])=>`<div class="nextGroup"><h3>${escapeText(n)}</h3><div class="nextChips">${criteria.map(c=>`<button class="chip" data-next-choice="${c.id}" aria-pressed="${nextSelected.includes(c.id)}" onclick="nextToggle('${c.id}')">${escapeText(nextLabel(c,reference))}</button>`).join('')}</div></div>`).join('')+
    '<button class="chip nextReset" onclick="nextReset()">선택 초기화</button><p>술맛은 등록된 감각 수치이며 실제 도수가 아닙니다. 향은 등록된 태그를 기준으로 합니다.</p>')+
    menuGroup('추천 메뉴 · 최대 3종','<div id="nextResults" aria-live="polite">'+nextOutput()+'</div>');
}
