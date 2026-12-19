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
