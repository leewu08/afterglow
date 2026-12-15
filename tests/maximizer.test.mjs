import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileData} from '../build.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data=compileData(JSON.parse(read('src/data/ingredients.json')),JSON.parse(read('src/data/recipes.json')));
const run=expr=>runInNewContext(['state','groups','matching','settings','maximizer'].map(n=>read('src/js/'+n+'.js')).join('\n')+'\n'+expr,{...structuredClone(data),localStorage:{},structuredClone,originalRecipes:data.D,render(){},alert(){},priceData:{},family:()=> '기타',plans:[]});
test('단일 추천은 기존 Maximizer 증가량과 동일',()=>assert.ok(run(`S.bag=sample.slice(); const a=maximizerRows(),b=optimizePurchases({take:1000}).results; a.length===b.length && a.every(x=>b.some(y=>y.keys[0]===x.k && y.ids.join(',')===x.ids.join(',')))`)));
test('개별 구매 효과가 없는 재료의 2개 및 3개 조합',()=>assert.ok(run(`const recipe={i:999,k:[5,6,17],t:[]};const opts={recipes:[recipe],candidates:[5,6,17],features:()=>[]}; optimizePurchases({...opts,limit:2}).results.length===0 && optimizePurchases({...opts,limit:3}).results[0].gain===1 && optimizePurchases({...opts,limit:3}).results[0].keys.join(',')==='5,6,17' && S.bag.length===0`)));
test('같은 레시피 중복 방지 및 대체재가 여러 요구를 충족할 때 기존 판정과 일치',()=>assert.ok(run(`const r={i:999,k:[5,65],t:[]},o={recipes:[r],candidates:[5,63,65,67],limit:3,features:()=>[]}; const rows=optimizePurchases(o).results;rows.some(x=>x.keys.join(',')==='63'&&x.gain===1)&&rows.every(x=>x.gain===1&&x.keys.length===1)`)));
test('가격 효율, 개수 효율, 예산, 다양성 정렬 및 가격 미확인 제외',()=>assert.ok(run(`const rs=[{i:900,k:[5],t:['A']},{i:901,k:[6],t:['B']},{i:902,k:[6],t:['C']},{i:903,k:[17],t:['D','E','F']}],o={recipes:rs,candidates:[5,6,17],limit:2,features:d=>d.t,estimate:k=>k===17?null:{value:k===5?1000:5000}};const p=optimizePurchases({...o,mode:'price'}).results,c=optimizePurchases({...o,mode:'count'}).results,b=optimizePurchases({...o,mode:'budget',budget:5000}).results,d=optimizePurchases({...o,mode:'diversity'}).results; p[0].keys.join(',')==='5'&&p.every(x=>x.cost!==null)&&c[0].keys.join(',')==='6'&&b[0].keys.join(',')==='6'&&b.every(x=>x.cost<=5000)&&d[0].keys.join(',')==='6,17'&&d[0].features.length===5`)));
test('전수 탐색 대비 모든 비중복 조합과 레시피 결과 일치: 50/75/100%, 재고/옵션 조합',()=>assert.ok(run(`const cs=[0,1,2,5,6,17,19,23,36,44,63];[50,75,100].every(th=>{S.matchThreshold=th;return [[],sample.slice(0,8),[63,2]].every(bag=>{const prefs={...menuPrefs(),ignoreOptionalIngredients:th===75,includeGarnishes:th!==50};const rules=maxPrefs(prefs),base=new Set(D.filter(d=>recipeReady(d,bag,rules)).map(d=>d.i)),delta=ks=>D.filter(d=>!base.has(d.i)&&recipeReady(d,[...bag,...ks],rules)).map(d=>d.i);const candidates=cs.filter(k=>!bag.includes(k)),want=[];function walk(ks,at){const d=delta(ks);if(ks.length&&d.length&&ks.every((_,j)=>delta(ks.filter((_,i)=>i!==j)).length<d.length))want.push(ks.join(',')+':'+d.join(','));if(ks.length<3)for(let i=at;i<candidates.length;i++)walk([...ks,candidates[i]],i+1);}walk([],0);const actual=optimizePurchases({bag,candidates:cs,prefs,limit:3,take:1000,features:()=>[]}).results.map(x=>x.keys.join(',')+':'+x.ids.join(','));return JSON.stringify(want.sort())===JSON.stringify(actual.sort());});})`)));
test('구매 목록 제외 및 일괄 추가 중복 방지, 실제 재고 불변',()=>assert.ok(run(`S.shoppingList=[{id:5,checked:true}];const o={recipes:[{i:900,k:[5,6],t:[]}],candidates:[5,6],limit:2,features:()=>[]}; const a=optimizePurchases({...o,prefs:{...menuPrefs(),includeShoppingListItems:false}});maxShop([5,6]);maxShop([5,6]);a.results.length===0&&S.shoppingList.length===2&&S.shoppingList.every(x=>!x.checked)&&S.bag.length===0`)));
test('기존 예상 가격대와 직접 입력값 구분, 미확인 재료는 무료가 아님',()=>assert.ok(run(`priceData[5]=['700ml',20000,40000];const first=maxEstimate(5);maxOverrides[5]=22000;first.value===30000&&maxEstimate(5).value===22000&&maxEstimate(6)===null`)));
test('다중 정렬은 1순위 동점일 때만 2순위, 3순위를 적용',()=>assert.ok(run(`
 const recipes=[{i:900,k:[5],t:['A']},{i:901,k:[6],t:['B','C']},{i:902,k:[17],t:['D','E','F']},{i:903,k:[19],t:['G']},{i:904,k:[19],t:['H']}];
 const o={recipes,candidates:[5,6,17,19],features:d=>d.t,estimate:k=>({value:k===17?2000:k===19?9000:1000})};
 const a=optimizePurchases({...o,sort:['gain','cost','diversity']}).results.map(x=>x.keys[0]);const b=optimizePurchases({...o,sort:['gain','diversity','cost']}).results.map(x=>x.keys[0]);
 a.join(',')==='19,6,5,17'&&b.join(',')==='19,17,6,5'
`)));
test('구매 재료 수와 재료당 효율은 별도 기준, 모든 동점도 결정적으로 처리',()=>assert.ok(run(`
 const recipes=[{i:900,k:[5],t:[]},{i:901,k:[5],t:[]},{i:902,k:[6,17],t:[]},{i:903,k:[6,17],t:[]}];const o={recipes,candidates:[5,6,17],limit:2,features:()=>[],estimate:k=>({value:k===5?3000:1000})};
 const a=optimizePurchases({...o,sort:['gain','quantity','cost']}).results;const b=optimizePurchases({...o,sort:['gain','cost','quantity']}).results;const c=optimizePurchases({...o,sort:['count','none','none']}).results;
 a[0].keys.join(',')==='5'&&b[0].keys.join(',')==='6,17'&&c[0].keys.join(',')==='5'&&JSON.stringify(c)===JSON.stringify(optimizePurchases({...o,sort:['count','none','none']}).results)
`)));
test('가격 미확인 조합은 보조 가격 정렬에서 동점 내 뒤, 예산 및 1순위 가성비에서는 제외',()=>assert.ok(run(`
 const o={recipes:[{i:900,k:[5],t:[]},{i:901,k:[6],t:[]},{i:902,k:[17],t:[]},{i:903,k:[17],t:[]}],candidates:[5,6,17],features:()=>[],estimate:k=>k===6?{value:5000}:null};
 const a=optimizePurchases({...o,sort:['gain','price','none']}).results,b=optimizePurchases({...o,sort:['price','gain','none']}).results,c=optimizePurchases({...o,sort:['gain','cost','none'],budget:6000}).results;
 a.map(x=>x.keys[0]).join(',')==='17,6,5'&&b.length===1&&b[0].keys[0]===6&&c.length===1&&c[0].keys[0]===6
`)));
test('정렬 저장, 중복 방지, 비활성 슬롯, 기본값 복원 및 백업 검증',()=>assert.ok(run(`
 const initial=maxSort().join(',');maxSortSet(0,'price');maxSortSet(1,'price');const unique=maxSort().join(',');maxSortSet(1,'none');maxSortSet(2,'diversity');const disabled=maxSort().join(',');const stored=JSON.parse(localStorage.afterglow1);S=stored;const restored=maxSort().join(',');
 const backup={format:'afterglow-state',version:1,state:S};const ok=validateBackup(backup).state.preferences.maxSort.join(',')===disabled;let rejected=false;try{validateBackup({...backup,state:{...S,preferences:{maxSort:['price','price','none']}}})}catch{rejected=true;}maxSortReset();
 initial==='gain,cost,quantity'&&unique==='price,cost,quantity'&&disabled==='price,none,none'&&restored===disabled&&ok&&rejected&&maxSort().join(',')===initial
`)));
