// Recipe data stays in src/data; only execution strategy is defined here.
export const strategies = {
  margarita: {method:'shake', order:[0,1,2]},
  'dry-martini': {method:'stir', order:[5,18]},
  'cuba-libre': {method:'build', order:[3,2,13]}
};
export function planRecipe(recipe, ingredients) {
  const strategy=strategies[recipe.slug];
  if(!strategy) throw new Error('지원하지 않는 제조법');
  const ids=Object.keys(recipe.amounts).map(Number);
  if(ids.length!==strategy.order.length || ids.some(id=>!strategy.order.includes(id))) throw new Error('레시피 재료 변경: 제조 순서 검토 필요');
  const target={shake:'shaker',stir:'mix',build:'glass'}[strategy.method];
  const steps=[];
  if(strategy.method==='build') steps.push({action:'ice',target});
  for(const id of strategy.order){
    const ingredient=ingredients.find(i=>i.id===id), amount=recipe.amounts[id];
    if(!ingredient || typeof amount!=='number' || !Number.isFinite(amount) || amount<=0) throw new Error('지원하지 않는 재료 또는 용량: '+id);
    steps.push({action:'ingredient',id,name:ingredient.name,amount,target});
  }
  if(strategy.method!=='build') steps.push({action:'ice',target},{action:strategy.method,target},{action:'strain',target});
  steps.push({action:'serve',target:'glass'});
  return steps;
}
export async function loadRecipes(){
  const load=async path=>{const r=await fetch(new URL(path,import.meta.url));if(!r.ok)throw new Error('데이터 로딩 실패: '+path);return r.json()};
  const [recipes,ingredients]=await Promise.all([load('../../../src/data/recipes.json'),load('../../../src/data/ingredients.json')]);
  return {recipes:recipes.filter(r=>strategies[r.slug]),ingredients};
}
