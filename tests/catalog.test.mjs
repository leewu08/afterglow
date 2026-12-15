import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {compileData,compileIngredientCatalog} from '../build.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ingredients=JSON.parse(read('src/data/ingredients.json'));
const recipes=JSON.parse(read('src/data/recipes.json'));
const types=JSON.parse(read('src/data/ingredient-types.json'));
const data=compileData(ingredients,recipes);
test('153개 레거시 재료의 유형 참조가 유효하고 브랜드 요구 사항을 별도 유지',()=>{
 assert.equal(data.items.length,153);
 assert.equal(data.ingredientCatalog.length,153);
 assert.equal(data.ingredientCatalog.filter(x=>x.kind==='product-reference').length,28);
 assert.equal(data.ingredientCatalog[38].typeId,data.ingredientCatalog[37].typeId);
 assert.equal(data.ingredientCatalog[44].typeId,data.ingredientCatalog[1].typeId);
 assert.equal(data.ingredientCatalog[38].kind,'product-reference');
 assert.equal(data.items[38],'깔루아');
 assert.notEqual(data.ingredientCatalog[63].typeId,data.ingredientCatalog[5].typeId);
 assert.notEqual(data.ingredientCatalog[133].typeId,data.ingredientCatalog[138].typeId);
 assert.equal(data.ingredientTypes[data.ingredientCatalog[63].typeId].parentId,data.ingredientCatalog[65].typeId);
});
test('유형 누락, 중복, 상위 순환, 잘못된 계층 및 연결 거부',()=>{
 assert.throws(()=>compileIngredientCatalog(ingredients,[...types,types[0]]),/중복/);
 assert.throws(()=>compileIngredientCatalog(ingredients.map((x,i)=>i===0?{...x,typeId:'t-missing'}:x),types),/연결/);
 assert.throws(()=>compileIngredientCatalog(ingredients,types.map(x=>x.id==='t5'?{...x,parentId:'t63'}:x)),/상위 관계/);
 assert.throws(()=>compileIngredientCatalog(ingredients,types.map(x=>x.id==='t5'?{...x,parentId:'t36'}:x)),/상위 관계/);
});
const code=['state','groups','matching','stock'].map(n=>read('src/js/'+n+'.js')).join('\n');
function run(expr){return runInNewContext(code+'\n'+expr,{...structuredClone(data),alcohol:new Set(),localStorage:{}});}
test('브랜드명, 일반 유형명, 영문 별칭, 사용자 재료를 검색하되 기존 분류 명령을 보존',()=>{
 assert.ok(run(`stockMatch(38,stockQuery('커피 리큐르',2)) && stockMatch(38,stockQuery('Kahlua',2)) && stockMatch(44,stockQuery('트리플섹',2)) && stockMatch(63,stockQuery('London dry gin',2)) && !stockMatch(36,stockQuery('Kahlua',2))`));
 assert.ok(run(`const id=registerIngredient({name:'테스트 재료',group:4}); stockMatch(id,stockQuery('테스트',2)) && stockMatch(38,stockQuery('/ㄲ',2)) && !stockMatch(38,stockQuery('/ㅋ',2))`));
});
test('유형 관계는 새 대체 규칙이 아니며 기존의 비대칭 매칭을 유지',()=>{
 assert.ok(run(`has(D[0],1,[44]) && !has(D[0],44,[1]) && has(D[0],37,[38]) && !has(D[0],38,[37]) && has(D[0],5,[63]) && !has(D[0],63,[5]) && !has(D[0],133,[138]) && available(sample)===23`));
});
