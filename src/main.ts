import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const CATEGORIES = ['文化財','歴史','建造物','伝統芸能','祭り','工芸','食文化','美術','音楽','文学','民俗','産業遺産','資料','施設','人物','地域活動'];
const DATA_DATE = '2026-12-20';

const SOURCES = [
  { name: '文化庁 国指定文化財等データベース', url: 'https://kunishitei.bunka.go.jp/', note: '国が指定・登録・選定した文化財等の公式データベース。文字情報は出典を記載の上、自由に利用できると利用規約に明記されています（画像は個別許諾が必要なため掲載していません）。' },
  { name: 'Wikidata', url: 'https://www.wikidata.org/', note: '構造化データはCC0で公開されています。日本国内の文化財指定等（heritage designation）を持つ項目を取得しました。' },
  { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', note: '© OpenStreetMap contributors。データはODbLで公開されています。全国の博物館・資料館・美術館・ギャラリー（tourism=museum / gallery、名称あり）を取得しました。' },
  { name: '文化遺産オンライン', url: 'https://bunka.nii.ac.jp/', note: '文化財情報の公式検索（リンクのみ。利用条件を確認した範囲外のデータは取り込んでいません）' },
  { name: '国立国会図書館', url: 'https://www.ndl.go.jp/', note: '資料・デジタルアーカイブ（リンクのみ）' },
];

// 実データ: [名称, 分類index, 都道府県index(-1=未確認), 所在地, 補足(種別・時代・指定日等), リンク, 出典index]
type CultureRecord = [string, number, number, string, string, string, number];
interface CultureMeta {
  generated: string;
  total: number;
  categories: string[];
  prefectures: string[];
  sources: string[];
  sourceCounts: number[];
  chunks: string[];
}
interface CultureData { meta: CultureMeta; records: CultureRecord[] }

let dataPromise: Promise<CultureData> | null = null;
function loadData(): Promise<CultureData> {
  if (!dataPromise) {
    dataPromise = (async () => {
      const base = './';
      const metaRes = await fetch(`${base}data/culture-meta.json`);
      if (!metaRes.ok) throw new Error('データの読み込みに失敗しました');
      const meta = (await metaRes.json()) as CultureMeta;
      const chunkData = await Promise.all(meta.chunks.map(async (chunk) => {
        const res = await fetch(`${base}data/${chunk}`);
        if (!res.ok) throw new Error('データの読み込みに失敗しました');
        return (await res.json()) as CultureRecord[];
      }));
      return { meta, records: chunkData.flat() };
    })();
  }
  return dataPromise;
}

interface Bookmark { title: string; category: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN CULTURE ARCHIVE</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/search">文化資源検索</a>
        <a href="#/categories">文化分類</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/regions">地域別</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN CULTURE ARCHIVE — 全国文化・歴史・芸術・伝統文化アーカイブ</p>
    <p>データ出典：文化庁 国指定文化財等データベース（文字情報は出典記載の上で利用）／Wikidata（CC0）／© OpenStreetMap contributors（ODbL）。取得日：${DATA_DATE}</p>
    <p>開発・運用は完全無料です。出典・権利・公開条件を明確にします。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公式情報と一般投稿、自己申告と確認済み情報を区別します。公開されている資料でも自由に転載できるとは限らないため、許諾がない資料は説明情報と公式閲覧先へのリンクを掲載します。脆弱な文化財の詳細な位置（座標・番地）は掲載しません。');
}

function attribution(): HTMLElement {
  const box = el('div', 'card notice');
  box.append(
    el('h3', '', '実データの出典・利用条件'),
    el('p', '', `取得日：${DATA_DATE}。文化庁 国指定文化財等データベースの文字情報（出典記載の上で自由利用可、画像は未掲載）、Wikidata（CC0）、OpenStreetMap（© OpenStreetMap contributors、ODbL）の3出典を、出典ごとに区別して表示します。出典が異なるため、同じ文化財が複数件表示されることがあります。都道府県が判定できないものは「未確認」と表示し、推測で埋めていません。`),
  );
  return box;
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-culture-archive:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), link);
    grid.append(card);
  }
  return grid;
}

function statCard(value: string, label: string): HTMLElement {
  const card = el('article', 'card stat-card');
  card.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
  return card;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本の文化と記憶を、次世代へ'), notice());
  const stats = el('div', 'card-grid');
  stats.append(statCard('読み込み中', '実データ件数'));
  page.append(stats, attribution());
  void loadData().then(({ meta }) => {
    stats.replaceChildren(
      statCard(meta.total.toLocaleString('ja-JP'), `実データ総件数（${DATA_DATE}取得）`),
      statCard((meta.sourceCounts[0] ?? 0).toLocaleString('ja-JP'), '文化庁 公式CSV（14分類）'),
      statCard((meta.sourceCounts[1] ?? 0).toLocaleString('ja-JP'), 'Wikidata 文化財指定等（CC0）'),
      statCard((meta.sourceCounts[2] ?? 0).toLocaleString('ja-JP'), 'OpenStreetMap 博物館・美術館等（ODbL）'),
    );
  }).catch(() => {
    stats.replaceChildren(statCard('未取得', '実データの読み込みに失敗しました'));
  });
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['文化資源検索', '国宝・重要文化財・史跡・博物館等を名称・分類・都道府県・出典で検索', '#/search'],
    ['文化分類一覧', '実データの分類別件数（国宝、史跡、博物館・資料館など）', '#/categories'],
    ['ブックマーク', '気になる文化資源を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別文化情報', '47都道府県別の実データ件数', '#/regions'],
    ['データソース', '出典・利用条件・取得日・未取得の範囲', '#/sources'],
    ['運用方針', '権利管理と無料運用', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function parseHashQuery(): URLSearchParams {
  const hash = location.hash;
  const idx = hash.indexOf('?');
  return new URLSearchParams(idx >= 0 ? hash.slice(idx + 1) : '');
}

function renderSearch(): void {
  const params = parseHashQuery();
  const page = el('section', '');
  page.append(el('h1', '', '全国文化資源検索（実データ）'), notice(), attribution());
  const status = el('p', 'meta', '実データを読み込み中…');
  page.append(status);
  root.replaceChildren(page);

  void loadData().then(({ meta, records }) => {
    const categoryCounts = new Map<number, number>();
    for (const rec of records) categoryCounts.set(rec[1], (categoryCounts.get(rec[1]) ?? 0) + 1);

    const filters = el('div', 'filters');
    const search = el('input', 'input');
    search.placeholder = '名称・所在地・種別などで検索（例：姫路城、祭り、陶磁器）';
    search.setAttribute('aria-label', 'キーワード検索');
    search.value = params.get('q') ?? '';

    const sourceSelect = el('select', 'input');
    sourceSelect.setAttribute('aria-label', '出典で絞り込み');
    const allSource = el('option', '', `すべての出典（${meta.total.toLocaleString('ja-JP')}件）`);
    allSource.value = '';
    sourceSelect.append(allSource);
    meta.sources.forEach((name, i) => {
      const opt = el('option', '', `${name}（${(meta.sourceCounts[i] ?? 0).toLocaleString('ja-JP')}件）`);
      opt.value = String(i);
      sourceSelect.append(opt);
    });
    sourceSelect.value = params.get('src') ?? '';

    const categorySelect = el('select', 'input');
    categorySelect.setAttribute('aria-label', '分類で絞り込み');
    const allCat = el('option', '', 'すべての分類');
    allCat.value = '';
    categorySelect.append(allCat);
    meta.categories.forEach((name, i) => {
      const opt = el('option', '', `${name}（${(categoryCounts.get(i) ?? 0).toLocaleString('ja-JP')}件）`);
      opt.value = String(i);
      categorySelect.append(opt);
    });
    const catParam = params.get('cat');
    if (catParam) {
      const idx = meta.categories.indexOf(catParam);
      if (idx >= 0) categorySelect.value = String(idx);
    }

    const prefSelect = el('select', 'input');
    prefSelect.setAttribute('aria-label', '都道府県で絞り込み');
    const allPref = el('option', '', 'すべての都道府県');
    allPref.value = '';
    prefSelect.append(allPref);
    PREFECTURES.forEach((name, i) => {
      const opt = el('option', '', name);
      opt.value = String(i);
      prefSelect.append(opt);
    });
    const unknownPref = el('option', '', '都道府県 未確認');
    unknownPref.value = '-1';
    prefSelect.append(unknownPref);
    const prefParam = params.get('pref');
    if (prefParam) {
      const idx = PREFECTURES.indexOf(prefParam);
      if (idx >= 0) prefSelect.value = String(idx);
    }
    filters.append(search, sourceSelect, categorySelect, prefSelect);

    const resultInfo = el('p', 'meta', '');
    const tableWrap = el('div', 'table-wrap');
    const table = el('table', 'data-table');
    const thead = el('thead');
    const headRow = el('tr');
    for (const label of ['名称', '分類', '都道府県', '所在地・種別・時代・指定日など', '出典']) {
      headRow.append(el('th', '', label));
    }
    thead.append(headRow);
    const tbody = el('tbody');
    table.append(thead, tbody);
    tableWrap.append(table);

    const pager = el('div', 'row pager');
    const prev = el('button', 'button secondary', '前へ');
    prev.type = 'button';
    const next = el('button', 'button secondary', '次へ');
    next.type = 'button';
    const pageInfo = el('span', 'meta', '');
    pager.append(prev, pageInfo, next);

    const PAGE_SIZE = 50;
    let pageNo = 0;
    let filtered: CultureRecord[] = records;

    const draw = () => {
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (pageNo >= totalPages) pageNo = totalPages - 1;
      if (pageNo < 0) pageNo = 0;
      resultInfo.textContent = `該当 ${filtered.length.toLocaleString('ja-JP')}件（全${meta.total.toLocaleString('ja-JP')}件中）／取得日 ${meta.generated}`;
      tbody.replaceChildren();
      const start = pageNo * PAGE_SIZE;
      for (const rec of filtered.slice(start, start + PAGE_SIZE)) {
        const row = el('tr');
        const nameCell = el('td');
        if (rec[5]) {
          const link = el('a', '', rec[0]);
          link.href = rec[5];
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          nameCell.append(link);
        } else {
          nameCell.textContent = rec[0];
        }
        const detail = [rec[3], rec[4]].filter(Boolean).join('／');
        row.append(
          nameCell,
          el('td', '', meta.categories[rec[1]] ?? '未確認'),
          el('td', '', rec[2] >= 0 ? (PREFECTURES[rec[2]] ?? '未確認') : '未確認'),
          el('td', '', detail || '未確認'),
          el('td', '', meta.sources[rec[6]] ?? '未確認'),
        );
        tbody.append(row);
      }
      if (!filtered.length) {
        const row = el('tr');
        const cell = el('td', '', '該当する文化資源がありません。検索条件を変えてください。');
        cell.colSpan = 5;
        row.append(cell);
        tbody.append(row);
      }
      pageInfo.textContent = `${pageNo + 1} / ${totalPages} ページ`;
      prev.disabled = pageNo <= 0;
      next.disabled = pageNo >= totalPages - 1;
    };

    const apply = () => {
      const q = search.value.trim().toLowerCase();
      const src = sourceSelect.value;
      const cat = categorySelect.value;
      const pref = prefSelect.value;
      filtered = records.filter((rec) => {
        if (src !== '' && rec[6] !== Number(src)) return false;
        if (cat !== '' && rec[1] !== Number(cat)) return false;
        if (pref !== '' && rec[2] !== Number(pref)) return false;
        if (q) {
          const haystack = `${rec[0]} ${meta.categories[rec[1]] ?? ''} ${rec[2] >= 0 ? PREFECTURES[rec[2]] ?? '' : ''} ${rec[3]} ${rec[4]}`.toLowerCase();
          if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
        }
        return true;
      });
      pageNo = 0;
      draw();
    };

    search.addEventListener('input', apply);
    sourceSelect.addEventListener('change', apply);
    categorySelect.addEventListener('change', apply);
    prefSelect.addEventListener('change', apply);
    prev.addEventListener('click', () => { pageNo -= 1; draw(); });
    next.addEventListener('click', () => { pageNo += 1; draw(); });

    status.remove();
    page.append(filters, resultInfo, tableWrap, pager,
      el('p', 'meta', '名称のリンクは公式詳細ページ・公式サイト等への外部リンクです。営業時間・料金・開催日は古くなるため掲載していません。公式情報で確認してください。未取得の分類（国宝・重要文化財（建造物／美術工芸品）の公式CSV全件など）はデータソースページに明記しています。'));
    apply();
  }).catch(() => {
    status.textContent = '実データの読み込みに失敗しました（未取得）。時間をおいて再読み込みしてください。';
  });
}

function renderCategories(): void {
  const page = el('section', '');
  page.append(el('h1', '', '文化分類一覧（実データ件数）'), notice(), attribution());
  const status = el('p', 'meta', '実データを読み込み中…');
  page.append(status);
  root.replaceChildren(page);
  void loadData().then(({ meta, records }) => {
    const counts = new Map<number, number>();
    for (const rec of records) counts.set(rec[1], (counts.get(rec[1]) ?? 0) + 1);
    const grid = el('div', 'card-grid');
    meta.categories.forEach((name, i) => {
      const count = counts.get(i) ?? 0;
      if (!count) return;
      const card = el('article', 'card');
      const link = el('a', 'button secondary', 'この分類を検索');
      link.href = `#/search?cat=${encodeURIComponent(name)}`;
      card.append(el('h3', '', name), el('p', '', `${count.toLocaleString('ja-JP')}件`), link);
      grid.append(card);
    });
    status.remove();
    page.append(grid, el('p', 'meta', `分類は出典側の指定区分・施設種別をそのまま使っています。テーマ分類（${CATEGORIES.join('、')}）での横断整理は今後の課題です。`));
  }).catch(() => { status.textContent = '実データの読み込みに失敗しました（未取得）。'; });
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・文化メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。著作権のある資料や個人情報は登録しないでください。'));
  const key = 'japan-culture-archive:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／分類：${item.category}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '文化資源の名称';
  const category = el('select', 'input');
  for (const c of CATEGORIES) { const opt = el('option', '', c); opt.value = c; category.append(opt); }
  const note = el('input', 'input'); note.placeholder = 'メモ・公式URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, category, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), category: category.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別文化情報（実データ件数）'), notice(), attribution());
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const status = el('p', 'meta', '実データを読み込み中…');
  const list = el('div', 'card-grid');
  page.append(search, status, list);
  root.replaceChildren(page);
  void loadData().then(({ records }) => {
    const counts = new Array<number>(47).fill(0);
    let unknown = 0;
    for (const rec of records) {
      if (rec[2] >= 0 && rec[2] < 47) counts[rec[2]] = (counts[rec[2]] ?? 0) + 1;
      else unknown += 1;
    }
    const draw = () => {
      list.replaceChildren();
      PREFECTURES.forEach((pref, i) => {
        if (!pref.includes(search.value.trim())) return;
        const card = el('article', 'card');
        const link = el('a', 'button secondary', 'この都道府県を検索');
        link.href = `#/search?pref=${encodeURIComponent(pref)}`;
        card.append(el('h3', '', pref), el('p', '', `実データ ${(counts[i] ?? 0).toLocaleString('ja-JP')}件`), link);
        list.append(card);
      });
      if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
    };
    search.addEventListener('input', draw);
    draw();
    status.textContent = `都道府県が判定できず「未確認」のもの：${unknown.toLocaleString('ja-JP')}件（推測で割り当てていません）。都道府県の判定には出典側の所在地情報と、座標から都道府県を特定する処理（Natural Earthのパブリックドメイン境界データ）を使い、座標自体は掲載していません。`;
  }).catch(() => { status.textContent = '実データの読み込みに失敗しました（未取得）。'; });
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(), attribution());
  const detail = el('div', 'card');
  detail.append(
    el('h3', '', `取得済み実データ（取得日：${DATA_DATE}）`),
    el('p', '', '文化庁 国指定文化財等データベース 公式CSV出力：2,008件。取得した14分類は、世界遺産、重要伝統的建造物群保存地区、重要有形民俗文化財、登録有形民俗文化財、重要無形民俗文化財、登録無形民俗文化財、記録作成等の措置を講ずべき無形の民俗文化財、重要無形文化財、登録無形文化財、記録作成等の措置を講ずべき無形文化財、選定保存技術、登録記念物、重要文化的景観、登録美術品です。名称・分類・種別・時代・指定年月日・都道府県・所在地（市区町村程度まで）・保管施設・公式詳細ページへのリンクのみを掲載し、所有者名・管理者名・座標・画像は掲載していません。利用条件：文字情報は出典を記載の上、自由に利用可（同データベース利用規約）。'),
    el('p', '', 'Wikidata（CC0）：5,988件。日本国内で文化財指定等（heritage designation）を持つ項目の名称・指定区分・種別・所在地・成立年・公式サイト等を取得しました。国宝・重要文化財・史跡・名勝・天然記念物・登録有形文化財・世界遺産構成資産などを含みます。座標は都道府県判定にのみ使い、掲載していません。'),
    el('p', '', 'OpenStreetMap（© OpenStreetMap contributors、ODbL）：7,112件。全国の博物館・資料館・美術館・ギャラリー（tourism=museum / gallery、名称あり）の名称・分野・運営者・市区町村・公式サイト等を取得しました。元データの時刻は2026-12-20T07:32:43Zです。都道府県判定にNatural Earth（パブリックドメイン）の境界データを使い、座標は掲載していません。'),
    el('h3', '', '未取得・未確認の範囲'),
    el('p', '', '文化庁公式CSVのうち、国宝・重要文化財（建造物）、国宝・重要文化財（美術工芸品）、登録有形文化財（建造物）、登録有形文化財（美術工芸品）、史跡名勝天然記念物は、公式CSV出力の2,000件上限等により全件を未取得です。これらはWikidata側の指定区分データで一部を補っていますが、公式全件ではありません。公式情報は文化庁データベースで確認してください。'),
    el('p', '', '都道府県が判定できない910件は「未確認」と表示しています。営業時間・料金・開催日・中止情報は古くなるため掲載せず、公式発表で確認する形にしています。利用条件が確認できないデータは取り込まず、公式リンクに留めています。'),
  );
  page.append(detail, sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージは禁止し、無料枠を超えた場合は処理を停止します。'),
    el('p', '', 'AIは資料の整理・解説・翻訳・検索を補助します。歴史上の事実、推定、伝承、学説を区別し、AI生成画像を実際の歴史資料と誤認させません。'),
    el('p', '', '著作権・肖像権・個人情報・文化財保護を厳守します。宗教的・儀礼的に非公開の文化情報を無断掲載しません。許諾のない資料本文・画像は転載せず、説明情報と公式リンクのみを掲載します。'),
    attribution());
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/search')) renderSearch();
  else if (hash.startsWith('#/categories')) renderCategories();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
