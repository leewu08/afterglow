// Individual inventory records. Legacy ingredient IDs remain the recipe matching keys.
function productList(data=S){return data.products||[];}
function productsFor(k,data=S){return productList(data).filter(p=>p.ingredientId===k);}
function productType(k){const row=ingredientCatalog[k];return row?ingredientTypes[row.typeId]?.name||items[k]:items[k];}
function productValid(p){
  const number=(v,min,max)=>v==null||typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  return activeIngredient(p.ingredientId)&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=100&&
    ['brand','barcode'].every(k=>typeof p[k]==='string'&&p[k].length<=100)&&/^[0-9]*$/.test(p.barcode)&&
    number(p.capacityMl,0.01,1000000)&&number(p.remainingMl,0,1000000)&&
    (p.capacityMl==null||p.remainingMl==null||p.remainingMl<=p.capacityMl)&&number(p.abv,0,100)&&
    number(p.price,0,1000000000)&&(p.price==null||Number.isInteger(p.price))&&['shelf','fridge','pantry'].includes(p.location);
}
function productCommit(id,input){
  if(draft||!productValid(input))return false;
  const old=structuredClone(S), rows=productList();
  const existing=id==null?null:rows.find(p=>p.id===id);
  if(id!=null&&!existing)return false;
  // Editing the association would silently change recipe availability; create a new record instead.
  if(existing&&existing.ingredientId!==input.ingredientId)return false;
  const all=[S,...S.bars.map(b=>b.data).filter(Boolean)].flatMap(productList);
  const next=Math.max(S.nextProductId||1,1,...all.map(p=>p.id+1));
  const {ingredientId,name,brand,barcode,capacityMl,remainingMl,abv,price,location}=input;
  const product={id:existing?existing.id:next,ingredientId,name:name.trim(),brand:brand.trim(),barcode,capacityMl:capacityMl??null,remainingMl:remainingMl??null,abv:abv??null,price:price??null,location};
  S.products=existing?rows.map(p=>p.id===id?product:p):[...rows,product];
  if(!existing)S.nextProductId=next+1;
  const ok=S.bag.includes(product.ingredientId)?save():applyBag([...S.bag,product.ingredientId]);
  if(!ok){S=old;return false;}
  return true;
}
function productDelete(id){
  if(draft||!productList().some(p=>p.id===id))return false;
  return menuSave(()=>{S.products=productList().filter(p=>p.id!==id);});
}
function productSummary(k){const n=productsFor(k).length;return n?`${n}개 제품`:'제품 등록';}
function productRows(k=null){const rows=k==null?productList():productsFor(k);return rows.map(p=>view('components/product-row',{
  id:p.id, name:p.name, brand:p.brand, type:productType(p.ingredientId), ingredient:items[p.ingredientId],
  info:[p.capacityMl==null?'':`${p.capacityMl}ml`,p.remainingMl==null?'':`잔량 ${p.remainingMl}ml`,p.abv==null?'':`${p.abv}%`,p.price==null?'':won(p.price),storageNames[p.location]].filter(Boolean).join(' · '),
})).join('')||'<p class="productEmpty">등록한 제품이 없습니다. 재료만 보유하는 방식도 사용할 수 있어요.</p>';}
function productManager(k=null){
  if(draft)return alert('일괄 편집을 완료한 뒤 제품을 관리해 주세요.');
  closeBottlePopup();
  const modal=stockDialog(k==null?'내 제품':items[k]+' · 제품 관리',view('views/products',{bar:activeBar().name,add:k==null?'productEditor(null,null)':'productEditor('+k+',null)',rows:productRows(k)}));
  modal.classList.add('productModal');
  // A manager can be reopened after an editor saves, keeping the original ingredient filter.
  modal.dataset.productFilter=k==null?'':String(k);
}
function refreshProducts(){if(page===2&&!inRoom()&&$('#bags'))bagList();else render();}
function productEditor(k=null,id=null){
  if(draft)return;
  const existing=id==null?null:productList().find(p=>p.id===id);
  if(id!=null&&!existing)return;
  if(existing)k=existing.ingredientId;
  const parent=document.querySelector('dialog.productModal[open]');
  const filter=parent?parent.dataset.productFilter:null;
  const options=items.map((n,i)=>({n,i})).filter(x=>activeIngredient(x.i)).sort((a,b)=>a.n.localeCompare(b.n,'ko')).map(({n,i})=>`<option value="${i}" ${i===k?'selected':''}>${escapeText(n)}</option>`).join('');
  const p=existing||{name:k==null?'':S.nick?.[k]||'',brand:'',barcode:'',capacityMl:null,remainingMl:null,abv:null,price:null,location:k==null?'shelf':storeOf(k)};
  const modal=stockDialog(existing?'제품 편집':'제품 등록',view('components/product-editor',{options,name:p.name,brand:p.brand,barcode:p.barcode,capacity:p.capacityMl??'',remaining:p.remainingMl??'',abv:p.abv??'',price:p.price??'',remove:existing?'<button type="button" class="chip deleteProduct">제품 삭제</button>':''}));
  modal.classList.add('productEditor');
  const f=modal.querySelector('form'), e=f.elements;
  if(k!=null){e.ingredient.value=String(k);e.ingredient.disabled=true;}
  else e.ingredient.value='';
  e.location.value=p.location;
  e.ingredient.onchange=()=>{if(e.ingredient.value!=='')e.location.value=storeOf(+e.ingredient.value);};
  const finish=()=>{modal.close();if(parent?.open)parent.close();refreshProducts();if(filter!==null)productManager(filter===''?null:+filter);};
  f.onsubmit=ev=>{ev.preventDefault();if(e.ingredient.value==='')return alert('연결할 재료를 선택해 주세요.');const val=n=>e[n].value===''?null:e[n].valueAsNumber;
    const input={ingredientId:+e.ingredient.value,name:e.title.value.trim(),brand:e.brand.value.trim(),barcode:e.barcode.value.trim(),capacityMl:val('capacity'),remainingMl:val('remaining'),abv:val('abv'),price:val('price'),location:e.location.value};
    if(!productValid(input))return alert('제품명과 수량을 확인해 주세요. 잔량은 용량을 넘을 수 없습니다.');
    if(!productCommit(id,input))return alert('제품을 저장하지 못했어요.');finish();};
  if(existing)modal.querySelector('.deleteProduct').onclick=()=>{if(confirm('제품을 삭제할까요? 재료 보유 표시는 유지됩니다.')&&productDelete(id))finish();};
}
