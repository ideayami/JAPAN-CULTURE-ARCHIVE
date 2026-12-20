import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const CATEGORIES = ['文化財','歴史','建造物','伝統芸能','祭り','工芸','食文化','美術','音楽','文学','民俗','産業遺産','資料','施設','人物','地域活動'];

const SOURCES = [
  { name: '文化庁', url: 'https://www.bunka.go.jp/', note: '文化財・文化政策の公式情報' },
  { name: '文化遺産オンライン', url: 'https://bunka.nii.ac.jp/', note: '文化財情報の公式検索' },
  { name: '国立国会図書館', url: 'https://www.ndl.go.jp/', note: '資料・デジタルアーカイブ' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '地域統計' },
];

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
    <p>開発・運用は完全無料です。出典・権利・公開条件を明確にします。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公式情報と一般投稿、自己申告と確認済み情報を区別します。公開されている資料でも自由に転載できるとは限らないため、許諾がない資料は説明情報と公式閲覧先へのリンクを掲載します。');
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
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本の文化と記憶を、次世代へ'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['文化資源検索', '文化分類・キーワードで検索', '#/search'],
    ['文化分類一覧', '文化財・祭り・工芸・食文化など', '#/categories'],
    ['ブックマーク', '気になる文化資源を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別文化情報', '47都道府県の文化資源', '#/regions'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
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

function renderSearch(): void {
  const page = el('section', '');
  page.append(el('h1', '', '全国文化資源検索'), notice(),
    el('p', '', '公的データの自動取得は利用条件確認後に段階実装します。開催日や中止・変更情報は公式発表と確認日時を表示し、古い情報を現在の開催情報として扱いません。'));
  const search = el('input', 'input');
  search.placeholder = '文化分類・キーワードで検索';
  search.setAttribute('aria-label', '文化分類・キーワードで検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const category of CATEGORIES.filter((c) => !q || c.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', category), el('p', '', '文化資源情報：未取得（公式ページで確認）'), el('p', 'meta', '出典・権利・公開条件は未確認。公式情報で確認してください。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する文化分類がありません。'));
  };
  const sources = sourceCards();
  const drawAll = () => {
    draw();
    const q = search.value.trim();
    // 公式情報カードも検索語で絞り込む（該当なしのときは残さない）
    for (const card of Array.from(sources.children) as HTMLElement[]) {
      card.style.display = !q || (card.textContent ?? '').includes(q) ? '' : 'none';
    }
  };
  search.addEventListener('input', drawAll);
  drawAll();
  page.append(search, list, sources);
  root.replaceChildren(page);
}

function renderCategories(): void {
  const page = el('section', '');
  page.append(el('h1', '', '文化分類一覧'), notice());
  const grid = el('div', 'card-grid');
  for (const category of CATEGORIES) {
    const card = el('article', 'card');
    card.append(el('h3', '', category), el('p', '', '文化財の保護上、位置情報を公開できない場合は位置を粗く表示するか非公開にします。'));
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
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
  page.append(el('h1', '', '地域別文化情報'), notice(),
    el('p', '', '地域の祭り・伝統芸能・工芸・食文化を記録し、消失の危機にある地域文化の継承を支援します。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '文化財・祭り・工芸・食文化情報：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '文化庁、文化遺産オンライン、国立文化財機構、国立国会図書館、自治体の文化財データベースなどを優先して調査します。無断スクレイピングや著作権のある資料の無断転載は行いません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージは禁止し、無料枠を超えた場合は処理を停止します。'),
    el('p', '', 'AIは資料の整理・解説・翻訳・検索を補助します。歴史上の事実、推定、伝承、学説を区別し、AI生成画像を実際の歴史資料と誤認させません。'),
    el('p', '', '著作権・肖像権・個人情報・文化財保護を厳守します。宗教的・儀礼的に非公開の文化情報を無断掲載しません。'));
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
