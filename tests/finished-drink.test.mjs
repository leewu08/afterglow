import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Reviewed glasses, garnish pairs and transparent bar drawings',async()=>{
  const html=read('index.html');
  const calls=[];
  const ctx=new Proxy({}, {get:(o,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):(...args)=>{if(k==='drawImage')calls.push(args)}});
  const el={dataset:{},getContext:()=>ctx};
  const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
  const {D,art,renderer,paint,bar}=runInNewContext([
    cut('const {items,D','const studioData='),
    cut('const garnishes =','function finishDrink()'),
    cut('const reviewedDrinkArt','function city()'),
    cut('const finishedArt=new Map();','function bottleArt('),
    '({D,art:reviewedDrinkArt,renderer:finishedDrink,paint:paintRecipeCard,bar:drawFinishedCocktail})'
  ].join('\n'),{ctx,Image:class{async decode(){}},document:{querySelectorAll:()=>[],createElement:()=>el}});
  await renderer.ready;
  assert.equal(Object.keys(art.pairs).length,684);
  const ice=D.map(d=>renderer.servingIce(d,art.assets.find(a=>a.name===d.g[0]))).filter(Boolean);
  assert.equal(ice.length,43);
  assert.ok(ice.every(x=>x.record.status==="approved"));
  assert.equal(new Set(ice.map(x=>x.index)).size,6);
  for(const d of D){
    const g=art.assets.find(a=>a.name===d.g[0]);
    assert.ok(g);
    const ids=renderer.decorations(d);
    for(const n of ids)assert.equal(art.pairs[g.id+':a'+n].status,'approved');
    calls.length=0;el.dataset.art=d.i;paint(el);
    const crops=calls.map(a=>a.slice(1,5));
    assert.ok(crops.length>=1+ids.length);
    calls.length=0;bar(d,100,100);
    assert.deepEqual(calls.slice(0,-1).map(a=>a.slice(1,5)),crops);
    assert.equal(calls.at(-1)[0],el);
  }
});
