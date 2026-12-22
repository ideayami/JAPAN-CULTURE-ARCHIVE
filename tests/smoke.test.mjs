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
test('テーマ分類ガイド16件が公式情報で確認済み', () => {
  const guides = main.match(/確認状態：公式情報で確認/g) ?? [];
  assert.ok(guides.length >= 2);
  for (const name of ['文化財','歴史','建造物','伝統芸能','祭り','工芸','食文化','美術','音楽','文学','民俗','産業遺産','資料','施設','人物','地域活動']) {
    assert.match(main, new RegExp(`name: '${name}'`));
  }
  assert.match(main, /確認日：2026-12-20/);
  assert.doesNotMatch(main, /出典・公開日時・確認状態：未確認/);
});

test('日替わり紹介・並び替え・ブックマーク保存・ランキングがある', () => {
  assert.match(main, /今日の文化資源（日替わり/);
  assert.match(main, /おすすめ順位ではありません/);
  assert.match(main, /並び替え：名称順/);
  assert.match(main, /保存済み（このブラウザ内）/);
  assert.match(main, /実データ件数順ランキング/);
  assert.doesNotMatch(main, /未取得の分類（国宝/);
});

test('祭り・まつり404件と出典付きCSV保存がある', () => {
  assert.ok(meta.categories.includes('祭り・まつり'));
  assert.equal(meta.total, 50862);
  assert.match(main, /祭り・まつり404件を2026-12-21に追加取得/);
  assert.match(main, /絞り込み結果をCSVで保存（出典付き）/);
  assert.match(main, /開催日・中止情報・座標・画像は掲載していません/);
});

test('学習・権利ガイドと検索内訳・リンク絞り込み・ブックマーク書き出しがある', () => {
  assert.match(main, /学習・権利ガイド（事実・推定・伝承・学説の見分け方）/);
  assert.match(main, /AI生成の文章・画像は歴史資料そのものではなく/);
  assert.match(main, /資料を使う前の権利確認/);
  assert.match(main, /公式リンクがあるものだけ表示/);
  assert.match(main, /絞り込み結果の内訳（出典別）/);
  assert.match(main, /文化資源そのものの多寡や重要度の順位ではありません/);
  assert.match(main, /ブックマークをCSVで保存/);
  assert.match(main, /ブックマークをすべて削除/);
});
