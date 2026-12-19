import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const labs = new URL('../labs/', import.meta.url);
const { entries, defaultId } = JSON.parse(readFileSync(new URL('versions.json', labs)));

test('시뮬레이터 최신판은 하나이고 보관본마다 고유한 ID와 실행 경로가 있다', () => {
  assert.equal(new Set(entries.map(e => e.id)).size, entries.length);
  assert.equal(new Set(entries.map(e => e.path)).size, entries.length);
  assert.equal(entries.find(e => e.id === defaultId)?.path, 'current.html');
  for (const e of entries) {
    const url = new URL(e.path, labs);
    if (e.id !== defaultId) assert.ok(url.href.startsWith(new URL('archive/', labs).href));
    assert.ok(statSync(url).isFile(), e.path);
  }
});

test('시뮬레이터의 로컬 PNG와 모듈 경로가 유효하다', () => {
  for (const e of entries) {
    const url = new URL(e.path, labs);
    const html = readFileSync(url, 'utf8');
    for (const [, path] of html.matchAll(/["'](\.{1,2}\/[^"'\s]+\.(?:png|mjs))["']/g)) {
      const file = new URL(path, url);
      assert.ok(statSync(file).isFile(), path);
      if (path.endsWith('.png')) {
        assert.ok(file.href.startsWith(new URL('../assets/', labs).href));
        assert.equal(readFileSync(file).toString('hex', 0, 8), '89504e470d0a1a0a');
      }
    }
  }
});

import { runInNewContext } from 'node:vm';

test('짬통은 선택한 ID만 숨기고 재방문과 복원을 지원한다', async () => {
  const html = readFileSync(new URL('simulator.html', labs), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const saved = new Map();
  async function visit(search = '') {
    const controls = {};
    runInNewContext(script, {
      URL, URLSearchParams, location: new URL('https://example.org/labs/simulator.html' + search),
      localStorage: {getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v)},
      history: {replaceState() {}},
      fetch: async () => ({ok: true, json: () => ({entries, defaultId})}),
      Option: class { constructor(label, value) { this.value = value; } },
      document: {getElementById: id => controls[id] ??= {
        replaceChildren(...items) { this.items = items; this.value = items[0]?.value; }
      }}
    });
    await new Promise(resolve => setImmediate(resolve));
    return controls;
  }
  const old = entries.find(e => e.id !== defaultId);
  let ui = await visit('?archive=1&v=' + old.id);
  assert.equal(ui.version.items.length, entries.length);
  assert.equal(ui.version.value, old.id);
  ui.move.onclick();
  ui = await visit();
  assert.equal(ui.version.items.length, entries.length - 1);
  assert.equal(ui.version.value, defaultId);
  ui.toggle.onclick();
  assert.equal(ui.version.items.length, 1);
  assert.equal(ui.version.value, old.id);
  ui.move.onclick();
  assert.equal(ui.version.value, old.id);
  ui = await visit();
  assert.equal(ui.version.items.length, entries.length);
  ui.move.onclick();
  assert.notEqual((await visit()).version.value, defaultId);
  ui = await visit('?trash=1');
  assert.equal(ui.version.value, defaultId);
  ui.move.onclick();
  ui.toggle.onclick();
  assert.equal(ui.move.disabled, true);
  assert.equal(ui.preview.src, 'about:blank');
});
