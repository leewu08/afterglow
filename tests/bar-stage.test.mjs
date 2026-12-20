import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {build} from '../build.mjs';

test('BAR uses saved furniture, carries ingredients, shakes 16 frames and finishes without consuming stock',async()=>{
  const html=build(), art=JSON.parse(html.match(/const stageSprites = (.*);/)[1]);
  const studioData=JSON.parse(html.match(/const studioData=(.*);/)[1]);
  const draws=[], bar={}, S={bag:[0,44,2]};
  const ctx=new Proxy({drawImage:(...a)=>draws.push(a),getImageData:()=>({data:[]})},
    {get:(o,k)=>o[k]??(()=>{})});
  const elements={}, $=s=>elements[s]??={
    options:[],selectedIndex:0,add(o){this.options.push(o)},isConnected:true,
    classList:{toggle(){}},setAttribute(){},querySelector:()=>canvas,
  };
  const canvas={getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:270}),setPointerCapture(){}};
  let next,saved;
  const env={$,view:()=>'',S,activeBar:()=>bar,save:()=>{saved=structuredClone(bar);return true},
    Image:class{async decode(){assert.match(this.src,/^data:image\/(png;base64,|svg\+xml;charset=utf-8,%3Csvg)/)}},
    Option:class{constructor(text){this.text=text}},structuredClone,document:{createElement:()=>canvas},
    performance:{now:()=>0},requestAnimationFrame:fn=>{next=fn;return 1},cancelAnimationFrame:()=>{next=null},
    stageSprites:art,studioData,displayItem:String,items:['a','b','c'],mixColor:()=>'#ffeedd',
    D:[{n:'test',k:[0,1,2],i:0,c:'#ff3333'}],options:(d,k)=>k===1?[1,44]:[k],
    has:()=>true,storeOf:k=>k===2?'fridge':'shelf',host:{querySelector:()=>null}};
  $("#stagePart").value="rack"; $("#stageSettings").hidden=true;
  const src=readFileSync(new URL('../src/js/bar-stage.js',import.meta.url),'utf8');
  runInNewContext(src+'\nmountBarStage(host)',env);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal($('#stagePlay').disabled,false);
  $('#stageEdit').onclick();
  canvas.onpointerdown({pointerId:1,clientX:720,clientY:180});
  canvas.onpointermove({pointerId:1,clientX:620,clientY:180});
  canvas.onlostpointercapture({pointerId:1});
  assert.equal(saved.stageLayout.counter.x,550);
  $('#stagePlay').onclick();
  const labels=new Set(), frames=[];
  for(let t=0;next&&t<30000;t+=15){
    const fn=next;next=null;draws.length=0;fn(t);
    labels.add($('#stageStatus').textContent);
    for(const [im,sx,,,,x] of draws){
      const sheet=art.indexOf(im.src);
      if(sheet===3||sheet===4){
        assert.equal(x,601);
        const key=(sheet-3)*4+sx/96;
        if(frames.at(-1)!==key)frames.push(key);
      }
    }
  }
  assert.deepEqual(frames,[0,1,2,3,0,1,2,3,4,5,6,7,4,5,6,7]);
  assert.ok(labels.has('44 배치'));
  assert.equal($('#stageStatus').textContent,'test 완성');
  assert.deepEqual(S.bag,[0,44,2]);
});
