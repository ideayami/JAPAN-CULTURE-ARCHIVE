import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const meta = JSON.parse(readFileSync(new URL('../public/data/culture-meta.json', import.meta.url), 'utf8'));
test('未確認と未取得の表示がある', () => {
  assert.match(main, /未確認/);
  assert.match(main, /未取得/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /bunka\.go\.jp/);
  assert.match(main, /ndl\.go\.jp/);
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
test('実データが1万件以上あり出典が明記されている', () => {
  assert.ok(meta.total >= 10000, `total=${meta.total}`);
  assert.equal(meta.sourceCounts.reduce((a, b) => a + b, 0), meta.total);
  assert.match(main, /文化庁 国指定文化財等データベース/);
  assert.match(main, /Wikidata（CC0）/);
  assert.match(main, /OpenStreetMap contributors/);
  assert.match(main, /ODbL/);
});
test('データチャンクの件数がメタと一致する', () => {
  let count = 0;
  for (const chunk of meta.chunks) {
    const records = JSON.parse(readFileSync(new URL(`../public/data/${chunk}`, import.meta.url), 'utf8'));
    count += records.length;
    for (const rec of records.slice(0, 5)) assert.equal(rec.length, 7);
  }
  assert.equal(count, meta.total);
});
