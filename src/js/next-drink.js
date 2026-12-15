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
let nextReference=null, nextAnswers=[];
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
  if(c.feedbackTag){const present=d.t.includes(c.feedbackTag),ok=c.keep===present;return {ok,value:ok?1:0,reason:c.feedbackTag+' 태그 '+(present?'있음':'없음')};}
  if(c.feedbackAxis!=null){const previous=reference.v[c.feedbackAxis],current=d.v[c.feedbackAxis],delta=current-previous,ok=c.dir===0?delta===0:delta*c.dir>0;const target=Math.max(0,Math.min(5,previous+c.dir));return {ok,value:1-Math.abs(current-target)/5,reason:names[c.feedbackAxis]+' '+previous+' → '+current+'/5'};}
  if(c.tags){const found=c.tags.filter(t=>d.t.includes(t));return {ok:found.length>0,value:found.length?1:0,reason:found.join(' · ')};}
  if('similar' in c){const similarity=nextSimilarity(d,reference);return {ok:c.similar?similarity>=.65:similarity<=.4,value:c.similar?similarity:1-similarity,reason:'맛·향·재료 유사도 '+Math.round(similarity*100)+'점'};}
  if(c.axes){const avg=c.axes.reduce((s,i)=>s+d.v[i],0)/c.axes.length;return {ok:avg<=2,value:1-avg/5,reason:'산미·쓴맛·술맛 평균 '+avg.toFixed(1)+'/5'};}
  const current=d.v[c.axis], previous=reference?.v[c.axis];
  const relative=reference && c.axis<4;
  const ok=relative?c.dir*(current-previous)>0:c.dir>0?current>=4:current<=2;
  return {ok,value:c.dir>0?current/5:1-current/5,reason:names[c.axis]+' '+(relative?previous+' → ':'')+current+'/5'};
}
function recommendNext({recipes=D,bag=S.bag,prefs=S.preferences||{},reference=null,selected=[],feedback=null,take=3}={}){
  const criteria=feedback??[...new Set(selected)].filter(id=>Object.hasOwn(nextCriteria,id)).map(id=>nextCriteria[id]).filter(c=>reference||!('similar' in c));
  const candidates=recipes.filter(d=>d&&d.i!==reference?.i&&Array.isArray(d.v)&&d.v.length===5&&missingFor(d,bag,prefs).length===0);
  if(!criteria.length)return {available:candidates.length,full:0,rows:[]};
  const ranked=candidates.map(d=>{
    const checks=criteria.map(c=>({id:c.id,label:nextLabel(c,reference),...nextMeasure(d,c,reference)}));
    return {d,checks,count:checks.filter(c=>c.ok).length,strength:checks.reduce((s,c)=>s+c.value,0)};
  }).sort((a,b)=>b.count-a.count||b.strength-a.strength||a.d.i-b.d.i);
  const full=ranked.filter(r=>r.count===criteria.length).length;
  const matched=ranked.filter(r=>r.count>0);
  return {available:candidates.length,full,rows:(feedback&&!matched.length?ranked:matched).slice(0,take)};
}
// One question at a time. Pick the most prominent measured traits, plus at most
// one distinctive tag. Tags describe presence, not intensity.
const nextAxisQuestions=[
  ['음료가 달았나요?','달았어요','좋았어요','슴슴했어요'],
  ['음료가 셨나요?','셨어요','좋았어요','좀 더 새콤했으면'],
  ['음료가 썼나요?','썼어요','좋았어요','좀 더 쌉쌀했으면'],
  ['술맛이 강했나요?','강했어요','좋았어요','좀 더 진했으면'],
  ['탄산감은 어땠나요?','톡 쏘았어요','좋았어요','탄산이 부족했어요'],
];
const nextSignatureTags=['크리미한','민트','스모키','커피','초콜릿','코코넛','우디','플로럴','바닐라','생강','스파이시','너티','아몬드','토마토','감칠맛','짭짤한'];
function nextQuestions(reference){
  if(!reference)return [
    {title:'어떤 맛이 끌리나요?',answers:['달콤하게','새콤하게','쌉쌀하게'],criteria:['sweet-high','sour-high','bitter-high'].map(id=>nextCriteria[id])},
    {title:'술맛은 어느 정도가 좋나요?',answers:['가볍게','상관없어요','묵직하게'],criteria:[nextCriteria.light,null,nextCriteria.strong]},
  ];
  const axes=[0,1,2,3,4].sort((a,b)=>reference.v[b]-reference.v[a]||a-b);
  const tag=nextSignatureTags.find(t=>reference.t.includes(t));
  const count=tag&&reference.v[axes[1]]<3?1:2;
  const chosen=axes.slice(0,count);
  if(!tag&&reference.v[axes[2]]>=4)chosen.push(axes[2]);
  const questions=chosen.map(axis=>{const [title,...answers]=nextAxisQuestions[axis];return {title,answers,criteria:[-1,0,1].map(dir=>({id:'axis-'+axis,label:names[axis]+(dir<0?' 줄이기':dir>0?' 늘리기':' 유지'),feedbackAxis:axis,dir}))};});
  if(tag){const trait=tag==='크리미한'?'크리미한 질감':tag==='짭짤한'?'짭짤한 맛':tag+' 풍미';questions.push({title:trait+(trait.endsWith('풍미')?'는':'은')+' 어땠나요?',answers:['부담스러웠어요','좋았어요','잘 모르겠어요'],criteria:[{id:'tag',label:tag+' 특징 피하기',feedbackTag:tag,keep:false},{id:'tag',label:tag+' 특징 유지',feedbackTag:tag,keep:true},null]});}
  return questions;
}
function nextFeedback(reference,answers){return nextQuestions(reference).slice(0,answers.length).map((q,i)=>q.criteria[answers[i]]).filter(Boolean);}
function nextOpen(id=null){
  nextReference=Number.isInteger(id)&&D[id]?id:null;
  nextAnswers=[];
  menuOpen('next');
}
function nextAnswer(answer,step){
  const questions=nextQuestions(D[nextReference]||null);
  if(step!==nextAnswers.length||step>=questions.length||![0,1,2].includes(answer))return;
  nextAnswers.push(answer);render();scrollTo(0,0);
  $('#nextPrompt')?.focus({preventScroll:true});
}
function nextPrevious(){if(nextAnswers.length){nextAnswers.pop();render();$('#nextPrompt')?.focus({preventScroll:true});}}
function nextReset(){nextAnswers=[];render();scrollTo(0,0);$('#nextPrompt')?.focus({preventScroll:true});}
function nextOutput(reference){
  const feedback=nextFeedback(reference,nextAnswers);
  const result=recommendNext({reference,feedback});
  const summary=`<p class="nextSummary">즉시 제작 가능 ${result.available}종</p>`;
  if(!result.available)return summary+'<p>현재 재료로 제작 가능한 다른 메뉴가 없습니다.</p><button class="chip" onclick="go(2)">보유 재료 관리</button>';
  if(!result.rows.length)return summary+'<p>추천 조건이 없습니다. 다시 답변해 주세요.</p>';
  return summary+`<p>${result.full?'모든 조건 충족 '+result.full+'종':result.rows.some(r=>r.count>0)?'모든 조건을 충족하는 메뉴가 없어 일부 조건을 충족하는 메뉴를 표시합니다.':'조건을 충족하는 메뉴가 없어 가장 가까운 후보를 표시합니다.'}</p>`+
    result.rows.map(r=>`<article class="nextResult"><div class="nextArt">${art(r.d)}</div><div class="nextInfo"><button class="nextTitle" onclick="openD(${r.d.i})">${escapeText(r.d.n)}　›</button><small>조건 ${r.count}/${r.checks.length} 충족 · 제작 가능</small>${r.checks.map(c=>`<div class="nextReason ${c.ok?'nextMet':'nextUnmet'}">${c.ok?'✓':'−'} ${escapeText(c.label)}${c.reason?' · '+escapeText(c.reason):''}${c.ok?'':' (미충족)'}</div>`).join('')}</div></article>`).join('');
}
function nextDrinkView(){
  const reference=D[nextReference]||null,questions=nextQuestions(reference),step=nextAnswers.length;
  const intro=`<p class="nextContext">${reference?'직전 메뉴 · '+escapeText(reference.n):'지금 원하는 메뉴'}</p>`;
  if(step<questions.length){const q=questions[step];return menuGroup('Next Drink',intro+bartenderQuestionArt()+`<div class="nextProgress" aria-label="질문 ${step+1}/${questions.length}">${questions.map((_,i)=>`<span class="${i<=step?'active':''}"></span>`).join('')}</div><p class="nextStep">${step+1} / ${questions.length}</p><h3 id="nextPrompt" tabindex="-1">${escapeText(q.title)}</h3><div class="nextAnswers">${q.answers.map((a,i)=>`<button class="chip" data-next-answer="${i}" onclick="nextAnswer(${i},${step})">${escapeText(a)}</button>`).join('')}</div>${step?'<button class="chip nextReset" onclick="nextPrevious()">이전 질문</button>':''}`);}
  return menuGroup('다음 메뉴 추천',intro+bartenderResultArt()+`<div id="nextResults" aria-live="polite">${nextOutput(reference)}</div><div class="nextActions"><button class="chip" onclick="nextPrevious()">이전 질문</button><button class="chip" onclick="nextReset()">다시 답하기</button></div><p>등록된 맛 수치와 태그를 이용한 추정입니다. 실제 도수나 향의 강도를 측정하지 않으며 취향 기록에는 저장하지 않습니다.</p>`);
}
