import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const code=readFileSync(new URL('../src/js/bartender.js',import.meta.url),'utf8');
function run(expr,initial={}){const store=new Map(Object.entries(initial));return runInNewContext(code+'\n'+expr,{localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},wallSpan:3000,wallOrigin:1000,wallHeight:r=>1610,layout:null});}
test('기존 사용자는 개인 이미지 없이 실행하고 설정 기본값을 사용한다',()=>assert.ok(run('bartenderArt===null&&bartenderConfig.visible&&bartenderConfig.x===50&&bartenderConfig.scale===100')));
test('PNG 형식 및 여섯 표정만 유효한 팩으로 인정한다',()=>assert.ok(run(`const p={format:'afterglow-bartender',version:1,frames:Object.fromEntries(bartenderMoods.map(k=>[k,'data:image/png;base64,YQ==']))};validBartenderPack(p)&&!validBartenderPack({...p,version:2})&&!validBartenderPack({...p,frames:{...p.frames,neutral:'javascript:alert(1)'}})`)));
test('위치 및 크기 제한과 손상된 설정 복구',()=>assert.ok(run(`const p=bartenderOptions({visible:false,x:-500,scale:300});!p.visible&&p.x===15&&p.scale===150&&bartenderOptions({x:'foo',scale:NaN}).x===50`)));
test('카운터 위치와 너비에 맞춘 스프라이트, 숨긴 카운터 제외',()=>assert.ok(run(`const r={wall:{counter:{x:160,y:1090,w:600}}};const a=bartenderGeometry(r),b=bartenderGeometry(r,{visible:true,x:85,scale:60});a.width>b.width&&b.left>a.left&&a.height>60&&a.height<70&&bartenderGeometry({wall:{counter:{...r.wall.counter,hidden:true}}})===null`)));
test('개인 이미지 제거 상태 보존 및 별도 설정 저장',()=>assert.ok(run(`bartenderArt===null&&bartenderStoreConfig({visible:false,x:30,scale:120})&&JSON.stringify(readBartenderLocal(bartenderSettingsKey))==='{"visible":false,"x":30,"scale":120}'`,{'afterglow-bartender-art':'false'})));
