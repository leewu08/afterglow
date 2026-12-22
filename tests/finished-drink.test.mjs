import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Reviewed glasses, garnish pairs and transparent bar drawings',async()=>{
  const html=read('index.html');
  const calls=[],fills=[],moves=[],spriteMoves=[];
  const ctx=new Proxy({}, {get:(o,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):(...args)=>{if(k==='drawImage'){calls.push(args);spriteMoves.push(moves.at(-1));}if(k==='translate')moves.push(args);if(k==='fillRect')fills.push(args)}});
  const el={dataset:{},getContext:()=>ctx};
  const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
  const {D,art,renderer,paint,bar,guideState,plans,sequence,frame}=runInNewContext([
    cut('const {items,D','const studioData='),
    cut('const garnishes =','function finishDrink()'),
    cut('const plans =','const stageName ='),
    cut('const guidePourWindow=','const guideTools='),
    cut('const guideToolActions=','function playStep('),
    cut('const reviewedDrinkArt','function city()'),
    cut('const finishedArt=new Map();','function bottleArt('),
    '({D,art:reviewedDrinkArt,renderer:finishedDrink,paint:paintRecipeCard,bar:drawFinishedCocktail,guideState:guideGlassState,plans,sequence:guideSequence,frame:guideFrame})'
  ].join('\n'),{ctx,Image:class{async decode(){}},document:{querySelectorAll:()=>[],createElement:()=>el}});
  await renderer.ready;
  assert.equal(Object.keys(art.pairs).length,684);
  const ice=D.map(d=>renderer.servingIce(d,art.assets.find(a=>a.name===d.g[0]))).filter(Boolean);
  assert.equal(ice.length,43);
  assert.ok(ice.every(x=>x.record.status==="approved"));
  assert.equal(new Set(ice.map(x=>x.index)).size,6);
  const mojito=D.find(d=>d.n==="모히토");
  assert.deepEqual(Array.from(sequence(mojito)[1]),["soda","herb"]);
  assert.deepEqual(Array.from(sequence(mojito)[2]),["add","soda","soft"]);
  const sodaFirst=guideState(mojito,1,0,1,false);
  assert.ok(sodaFirst.fill>0&&sodaFirst.fill<.3&&!sodaFirst.ice);
  const rum=guideState(mojito,2,0,1,false),sodaBefore=guideState(mojito,2,1,.1,false),sodaAfter=guideState(mojito,2,1,.8,false);
  assert.equal(rum.fill,sodaBefore.fill);assert.equal(sodaAfter.fill,1);
  assert.equal(sodaBefore.iceProgress,1);assert.equal(sodaAfter.iceProgress,1);
  for(const id of [1,3,7,10,14,27,86])assert.ok(sequence(D[id]).flat().includes("soda"));
  const negroni=D.find(d=>d.n==="네그로니"),g=art.assets.find(a=>a.name===negroni.g[0]);
  assert.deepEqual(Array.from(plans[negroni.i]),["ice","fill","soft"]);
  const empty=guideState(negroni,0,0,0,false), iced=guideState(negroni,0,0,1,false);
  assert.equal(empty.fill,0);assert.equal(iced.iceProgress,1);assert.equal(iced.garnish,false);
  calls.length=0;fills.length=0;renderer.paint(ctx,negroni,empty);
  assert.equal(calls.length,1);assert.deepEqual(calls[0].slice(1,5),Array.from(g.crop));assert.equal(fills.length,0);
  calls.length=0;fills.length=0;renderer.paint(ctx,negroni,iced);
  assert.equal(calls.length,2);assert.equal(fills.length,0);
  const incoming=guideState(negroni,1,0,0,false), filled=guideState(negroni,1,0,1,false);
  assert.equal(incoming.iceProgress,1);assert.equal(incoming.fill,0);assert.ok(filled.fill>incoming.fill);
  const stirring=guideState(negroni,2,0,0,true), complete=guideState(negroni,2,0,1,true);
  assert.equal(stirring.fill,filled.fill);assert.equal(complete.fill,1);assert.equal(complete.garnishProgress,1);
  assert.equal(guideState(negroni,1,0,.1,false).fill,0);
  assert.equal(guideState(negroni,1,0,.8,false).fill,filled.fill);
  const midway=guideState(negroni,2,0,.45,true);
  assert.equal(midway.fill,filled.fill);assert.notEqual(midway.iceAgitation,0);
  assert.equal(complete.iceAgitation,0);
  const low=renderer.guideLayout(negroni,incoming),high=renderer.guideLayout(negroni,filled);
  assert.ok(low.surface>high.surface);assert.ok(high.surface>high.rim);assert.equal(high.ice,true);
  const garnish=art.assets.find(a=>a.id==="a"+renderer.decorations(negroni)[0]);
  const garnishY=progress=>{
    calls.length=0; moves.length=0;spriteMoves.length=0;
    renderer.paint(ctx,negroni,{...complete,garnish:true,garnishProgress:progress});
    const i=calls.findIndex(a=>a.slice(1,5).join()===garnish.crop.join());
    return i<0?null:spriteMoves[i][1];
  };
  assert.equal(garnishY(0),null);
  assert.ok(garnishY(.35)<garnishY(.75));assert.ok(garnishY(.75)<garnishY(1));
  calls.length=0;renderer.paint(ctx,negroni,complete);const finalGuide=calls.map(a=>a.slice(1,5));
  calls.length=0;renderer.paint(ctx,negroni);assert.deepEqual(calls.map(a=>a.slice(1,5)),finalGuide);
  for(const d of D){
    for(let s=0;s<plans[d.i].length;s++){
      const seq=sequence(d)[s];
      assert.equal(frame(seq,frame(seq,0).total).index,seq.length-1);
      for(let a=0;a<seq.length;a++)if(seq[a]==="strain"){
        const initial=guideState(d,s,a,0,false).fill;
        const finished=guideState(d,s,a,1,false).fill;
        assert.equal(guideState(d,s,a,.30,false).fill,initial);
        assert.equal(guideState(d,s,a,.35,false).fill,initial);
        assert.equal(guideState(d,s,a,.78,false).fill,finished);
        assert.equal(guideState(d,s,a,.9,false).fill,finished);
      }
      for(let a=0;a<seq.length;a++)for(const t of [0,.5,1]){
        const stage=guideState(d,s,a,t,s===2&&a===seq.length-1);
        assert.ok(stage.fill>=0&&stage.fill<=1);
        if(["add","fill","top","strain","serve","steam","soda","float","layer","cream"].includes(seq[a])){
          assert.equal(stage.iceProgress??0,guideState(d,s,a,0,false).iceProgress??0,"ice cannot fall during a pour");
        }
        if(t<1&&seq[a]!=="garnish")assert.equal(stage.garnish,false,"garnish must wait for action");
        assert.ok(renderer.paint(ctx,d,stage));
      }
    }

    const g=art.assets.find(a=>a.name===d.g[0]);
    assert.ok(g);
    const geometry=renderer.guideLayout(d);
    assert.ok(geometry.glassTop<geometry.rim,"outer sprite top is above interior rim");
    assert.ok(Math.abs(geometry.glassTop-(renderer.glassLayout(d).bottom-renderer.glassLayout(d).h))<1e-8);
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
