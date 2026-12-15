import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const defaultPack=JSON.parse(readFileSync(new URL('../src/data/bartender-default.json',import.meta.url),'utf8'));
const code=readFileSync(new URL('../src/js/bartender.js',import.meta.url),'utf8');
function run(expr,initial={}){const store=new Map(Object.entries(initial));return runInNewContext(code+'\n'+expr,{bundledBartenderArt:defaultPack,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},wallSpan:3000,wallOrigin:1000,wallHeight:r=>1610,assetOf:o=>o.asset?{category:o.asset}:null,layout:null});}
test('신규 및 기존 사용자에게 기본 이미지와 기본 설정을 표시한다',()=>assert.ok(run('bartenderArt===BARTENDER_DEFAULT_ART&&validBartenderPack(bartenderArt)&&bartenderConfig.visible&&bartenderConfig.x===50&&bartenderConfig.scale===100')));
test('PNG 형식 및 여섯 표정만 유효한 팩으로 인정한다',()=>assert.ok(run(`const p={format:'afterglow-bartender',version:1,frames:Object.fromEntries(bartenderMoods.map(k=>[k,'data:image/png;base64,YQ==']))};validBartenderPack(p)&&!validBartenderPack({...p,version:2})&&!validBartenderPack({...p,frames:{...p.frames,neutral:'javascript:alert(1)'}})`)));
test('위치 및 크기 제한과 손상된 설정 복구',()=>assert.ok(run(`const p=bartenderOptions({visible:false,x:-500,scale:300});!p.visible&&p.x===15&&p.scale===150&&bartenderOptions({x:'foo',scale:NaN}).x===50`)));
test('카운터 위치와 너비에 맞춘 스프라이트, 숨긴 카운터 제외',()=>assert.ok(run(`const r={wall:{counter:{x:160,y:1090,w:600}}};const a=bartenderGeometry(r),b=bartenderGeometry(r,{visible:true,x:85,scale:60});a.width>b.width&&b.left>a.left&&a.height>60&&a.height<70&&bartenderGeometry({wall:{counter:{...r.wall.counter,hidden:true}}})===null`)));
test('개인 이미지 제거 상태 보존 및 별도 설정 저장',()=>assert.ok(run(`bartenderArt===null&&bartenderStoreConfig({visible:false,x:30,scale:120})&&JSON.stringify(readBartenderLocal(bartenderSettingsKey))==='{"visible":false,"x":30,"scale":120}'`,{'afterglow-bartender-art':'false'})));

test('기존 개인 팩 우선, 손상된 팩은 기본 이미지로 복구',()=>{const p={...defaultPack,frames:{...defaultPack.frames,neutral:'data:image/png;base64,YQ=='}};assert.ok(run('bartenderArt!==BARTENDER_DEFAULT_ART&&bartenderArt.frames.neutral==="data:image/png;base64,YQ=="',{'afterglow-bartender-art':JSON.stringify(p)}));assert.ok(run('bartenderArt===BARTENDER_DEFAULT_ART',{'afterglow-bartender-art':'{broken'}));});

test('숨긴 기본 카운터 대신 모듈 카운터에 배치한다',()=>assert.ok(run(`const r={wall:{counter:{x:160,y:1090,w:600,hidden:true},m1:{x:300,y:1000,w:400,asset:'counters'}}};bartenderCounter(r)[0]==='m1'&&Math.abs(bartenderGeometry(r).height-100*1000/1610)<1e-8`)));
test('가로 화면 경계를 벗어나지 않는다',()=>assert.ok(run(`const r={wall:{counter:{x:5000,y:1090,w:600}}};const g=bartenderGeometry(r);g.left>=0&&g.left+g.width<=100.000001`)));
test('가구 보정 후 좌표 및 카운터 레이어를 갱신한다',()=>assert.ok(run(`const r={wall:{counter:{x:160,y:1090,w:600}}};const stage={style:{},hidden:true},front={dataset:{piece:'counter'},style:{zIndex:'100000'},hidden:false};const wall={querySelector:()=>stage,querySelectorAll:s=>s==='[data-piece]'?[front]:[]};placeBartender(r,wall);const first=stage.style.height;r.wall.counter.y=800;placeBartender(r,wall);!stage.hidden&&stage.style.height!==first&&+front.style.zIndex>=60000000`)));
test('카운터가 없어도 바텐더를 중앙에 표시한다',()=>assert.ok(run(`const r={wall:{counter:{x:160,y:1090,w:600,hidden:true}}};const stage={style:{},hidden:true};placeBartender(r,{querySelector:()=>stage,querySelectorAll:()=>[]});!stage.hidden&&parseFloat(stage.style.width)>0`)));
