import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileData} from '../build.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data=compileData(JSON.parse(read('src/data/ingredients.json')),JSON.parse(read('src/data/recipes.json')));
function run(expr,extra={}){return runInNewContext(['state','groups','matching','settings'].map(n=>read('src/js/'+n+'.js')).join('\n')+'\n'+expr,{...structuredClone(data),localStorage:{},structuredClone,originalRecipes:data.D,baseItemCount:data.items.length,render(){},alert(){},applyBag(){throw Error('unexpected inventory change')},...extra})}
test('기존 기준과 변경 기준',()=>assert.ok(run('available(sample)===23 && (S.matchThreshold=50,available(sample)>=23)')));
test('최적화 증가량 및 재고 불변',()=>assert.ok(run('S.bag=sample.slice(); const before=JSON.stringify(S.bag); maximizerRows().every(x=>x.ids.length===available([...S.bag,x.k])-available(S.bag)) && before===JSON.stringify(S.bag)')));
test('구매 예정 재료 제외 및 중복 방지',()=>assert.ok(run('S.bag=sample.slice(); const k=maximizerRows()[0].k; shopAdd(k);shopAdd(k); S.preferences={includeShoppingListItems:false}; shopping().length===1 && !maximizerRows().some(x=>x.k===k)')));
test('명시한 재료 역할만 제외하고 필수 재료는 항상 유지',()=>assert.ok(run(`
 S.bag=D[64].k.filter(k=>k!==33); const before=matchPercent(D[64]);
 S.preferences={ignoreGarnishes:true,ignoreOptionalIngredients:true};
 before<100 && recipeReady(D[64]) && matchKeys(D[64]).length===D[64].k.length-1 && matchKeys(D[51]).length===D[51].k.length-3 && matchKeys(D[0]).length===D[0].k.length
`)));
test('Maximizer 장식 설정은 독립 적용하고 현재 재고는 불변',()=>assert.ok(run(`
 const d=D[64];S.bag=d.k.filter(k=>k!==33);S.preferences={ignoreGarnishes:true,includeGarnishes:true};
 const add=maximizerRows(S.bag,[d],[33]);S.preferences.includeGarnishes=false;
 add.length===1&&add[0].ids[0]===d.i&&maximizerRows(S.bag,[d],[33]).length===0&&!S.bag.includes(33)
`)));
test('구매 완료 옵션 네 조합과 반복 체크, 해제',()=>assert.ok(run(`
 applyBag=next=>{S.bag=[...new Set(next)];return save();};
 [false,true].every(erase=>[false,true].every(add=>{
 S.bag=[];S.shoppingList=[];S.preferences={eraseOnCheck:erase,addToBarOnCheck:add};
 shopAdd(5);shopCheck(5,true);shopCheck(5,true);shopCheck(5,false);
 return S.bag.length===Number(add)&&S.shoppingList.length===Number(!erase)&&(!erase?S.shoppingList[0].checked===false:true);
 }))
`)));
test('백업은 구버전 필드 보존, 사용자 재료 참조 및 잘못된 구조를 검증',()=>assert.ok(run(`
 const data={format:'afterglow-state',version:1,state:{bag:[5],fav:[0],log:[],ratings:{0:4},customItems:[{name:'자몽청',group:4}],bars:[{name:'홈바'},{name:'별채',data:{bag:[153]}}],activeBar:0,preferences:{textSize:120}}};
 const valid=validateBackup(data).state;let rejected=0;
 for(const mutation of [x=>x.state.bag=[999],x=>x.state.room={parts:[]},x=>x.state.notes={0:[{id:"'x",day:'2026-12-16',text:''}]},x=>x.state.customItems[0].deleted=true,x=>{x.version=2;x.state.notes={0:[{id:'id',day:'2026-12-16',text:'메모',photo:'old'}]};x.photos={};}]){const wrong=structuredClone(data);mutation(wrong);try{validateBackup(wrong)}catch{rejected++;}}
 valid.bars[1].data.bag[0]===153&&valid.preferences.textSize===120&&valid.ratings[0]===4&&rejected===5
`)));
test('사진 백업 복원 시 충돌하지 않는 새 키 사용',async()=>assert.ok(await run(`
 (async()=>{const state={bag:[],fav:[],log:[],ratings:{},notes:{0:[{id:'id',day:'2026-12-16',text:'메모',photo:'old'}]}};
 const backup=validateBackup({format:'afterglow-state',version:2,state,photos:{old:'data:image/jpeg;base64,AAAA'}});
 const restored=await restoreBackupData(backup);return restored.notes[0][0].photo==='fresh'&&JSON.parse(localStorage.afterglow1).notes[0][0].photo==='fresh';})()
`,{localStorage:{setItem(k,v){this[k]=v;}},journalId:()=> 'fresh',photoStore:async()=>{}})));
test('복원 저장 실패 시 새 사진만 제거, 이전 상태 유지',async()=>{const calls=[];const store={afterglow1:'old-state',setItem(){throw Error('quota');}};assert.ok(await run(`
 (async()=>{try{await restoreBackupData({state:{notes:{0:[{photo:'old'}]}},photos:{old:'data:image/jpeg;base64,AAAA'}})}catch{return localStorage.afterglow1==='old-state';}return false;})()
`,{localStorage:store,journalId:()=> 'fresh',photoStore:async(...args)=>calls.push(args)}));assert.deepEqual(calls,[['put','fresh','data:image/jpeg;base64,AAAA'],['delete','fresh']]);});
