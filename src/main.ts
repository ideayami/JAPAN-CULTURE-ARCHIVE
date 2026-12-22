import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const CATEGORIES = ['文化財','歴史','建造物','伝統芸能','祭り','工芸','食文化','美術','音楽','文学','民俗','産業遺産','資料','施設','人物','地域活動'];
const DATA_DATE = '2026-12-20（祭り・まつり404件を2026-12-21に追加取得）';

const SOURCES = [
  { name: '文化庁 国指定文化財等データベース', url: 'https://kunishitei.bunka.go.jp/', note: '国が指定・登録・選定した文化財等の公式データベース。文字情報は出典を記載の上、自由に利用できると利用規約に明記されています（画像は個別許諾が必要なため掲載していません）。' },
  { name: 'Wikidata', url: 'https://www.wikidata.org/', note: '構造化データはCC0で公開されています。日本国内の文化財指定等（heritage designation）を持つ項目を取得しました。' },
  { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', note: '© OpenStreetMap contributors。データはODbLで公開されています。全国の博物館・資料館・美術館・ギャラリー（tourism=museum / gallery、名称あり）を取得しました。' },
  { name: '文化遺産オンライン', url: 'https://bunka.nii.ac.jp/', note: '文化財情報の公式検索（リンクのみ。利用条件を確認した範囲外のデータは取り込んでいません）' },
  { name: '国立国会図書館', url: 'https://www.ndl.go.jp/', note: '資料・デジタルアーカイブ（リンクのみ）' },
];


// テーマ分類ガイド（公式情報で確認済み。確認日：2026-12-20）
// 概要・確認した内容は各出典の公式ページで確認できた範囲だけを書き、
// 許諾のない資料本文・画像は転載せず、公式リンクのみを掲載する。
interface ThemeGuide { name: string; overview: string; confirmed: string; sourceName: string; sourceUrl: string; keyword: string }
const BUNKA_TAIKEI = 'https://www.bunka.go.jp/seisaku/bunka_gyosei/shokan_horei/bunkazai/pdf/bunkazaihogo_taikei.pdf';
const BUNKA_MUKEI = 'http://www.bunka.go.jp/seisaku/bunkazai/shokai/mukei/';
const BUNKA_KIHONHO = 'https://www.bunka.go.jp/seisaku/bunka_gyosei/shokan_horei/kihon/geijutsu_shinko/kihonho_kaisei.html';
const KUNISHITEI = 'https://kunishitei.bunka.go.jp/';
const THEME_GUIDES: ThemeGuide[] = [
  { name: '文化財', overview: '有形・無形・民俗・記念物・文化的景観・伝統的建造物群の6類型を文化財保護法が定め、重要なものを国が指定・選定・登録して保護します。', confirmed: '文化庁「文化財保護の体系」で、重要文化財・国宝、史跡・名勝・天然記念物、重要文化的景観、重要伝統的建造物群保存地区などの区分を確認しました。個別の指定内容は国指定文化財等データベースで確認できます。', sourceName: '文化庁「文化財保護の体系」', sourceUrl: BUNKA_TAIKEI, keyword: '国宝' },
  { name: '歴史', overview: '遺跡・城跡・旧宅などの史跡や、歴史資料・古文書などを通じて地域の歩みを伝える分類です。', confirmed: '文化庁の体系では、貝塚・古墳・都城跡・城跡・旧宅等の遺跡は記念物に含まれ、重要なものが史跡、特に重要なものが特別史跡に指定されます。', sourceName: '文化庁「文化財保護の体系」', sourceUrl: BUNKA_TAIKEI, keyword: '史跡' },
  { name: '建造物', overview: '寺社・城郭・民家・近代建築などの建造物と、宿場町・城下町・農漁村などの町並みを扱います。', confirmed: '重要な建造物は重要文化財、特に価値の高いものは国宝に指定され、保存・活用が特に必要なものは登録有形文化財に登録されます。町並みは市町村が保存地区を定め、価値が特に高い地区が重要伝統的建造物群保存地区に選定されます。', sourceName: '文化庁「文化財保護の体系」', sourceUrl: BUNKA_TAIKEI, keyword: '建造物' },
  { name: '伝統芸能', overview: '雅楽・能楽・文楽・歌舞伎・組踊など、人間の「わざ」そのものとして受け継がれる芸能です。', confirmed: '文化庁は、演劇・音楽・工芸技術等のうち重要なものを重要無形文化財に指定し、高度に体現する保持者・保持団体を認定しています。国立劇場では能楽・文楽・歌舞伎等の後継者養成研修も行われています。', sourceName: '文化庁「無形文化財」', sourceUrl: BUNKA_MUKEI, keyword: '重要無形文化財' },
  { name: '祭り', overview: '祭礼・年中行事など、地域の信仰や生活と結びついて継承される行事です。開催日・中止情報は古くなるため掲載せず、主催者・自治体の公式発表で確認してください。', confirmed: '衣食住・生業・信仰・年中行事等に関する風俗慣習は民俗文化財に含まれ、特に重要なものが重要無形民俗文化財に指定されます（例：京都祇園祭の山鉾行事、青森のねぶた、博多祇園山笠行事）。', sourceName: '文化庁「文化財保護の体系」', sourceUrl: BUNKA_TAIKEI, keyword: '祭り・まつり' },
  { name: '工芸', overview: '陶芸・染織・漆芸・金工・木竹工・人形・手漉和紙など、素材と技法を受け継ぐ工芸技術です。', confirmed: '文化庁は工芸技術のうち重要なものを重要無形文化財に指定し、高度に体得した保持者（いわゆる人間国宝を含む）や保持団体を認定して伝承を支援しています。', sourceName: '文化庁「無形文化財」', sourceUrl: BUNKA_MUKEI, keyword: '工芸' },
  { name: '食文化', overview: '郷土料理・伝統食材・食事の作法など、地域の風土と年中行事に根ざした食の慣習です。', confirmed: '「和食；日本人の伝統的な食文化」は2013年12月にユネスコ無形文化遺産に登録されました。文化庁は食文化担当参事官を置き、継承・振興施策を進めています。', sourceName: '文化庁「食文化をめぐる状況等について」', sourceUrl: 'https://www.bunka.go.jp/seisaku/bunkashingikai/seisaku/18/wg/pdf/92508001_03.pdf', keyword: '食' },
  { name: '美術', overview: '絵画・彫刻・工芸品・書跡などの美術工芸品と、美術館・ギャラリーでの展示を扱います。作品画像は権利確認が取れたもの以外掲載しません。', confirmed: '文化芸術基本法第8条は、美術を含む芸術の展示等への支援や、制作等に係る物品の保存への支援を国の施策として定めています。有形文化財の美術工芸品は重要文化財・国宝の指定対象です。', sourceName: '文化庁「文化芸術基本法」', sourceUrl: BUNKA_KIHONHO, keyword: '美術館' },
  { name: '音楽', overview: '雅楽・邦楽などの伝統音楽から、地域に伝わる民俗芸能の音楽までを扱います。', confirmed: '無形文化財には音楽が含まれ、重要なものは重要無形文化財に指定されます。文化芸術基本法第8条でも音楽は振興対象の芸術として明記されています。', sourceName: '文化庁「無形文化財」', sourceUrl: BUNKA_MUKEI, keyword: '音楽' },
  { name: '文学', overview: '典籍・古文書などの書跡資料と、文学作品・作家ゆかりの地を扱います。本文の転載は著作権の確認が取れた資料に限ります。', confirmed: '文化芸術基本法第8条は文学を振興対象の芸術として明記しています。書跡・典籍・古文書は有形文化財（美術工芸品）として重要文化財・国宝の指定対象です。', sourceName: '文化庁「文化芸術基本法」', sourceUrl: BUNKA_KIHONHO, keyword: '文学' },
  { name: '民俗', overview: '衣食住・生業・信仰・年中行事に関する風俗慣習、民俗芸能、民俗技術と、それに用いられる衣服・器具・家屋等です。', confirmed: '特に重要な有形のものは重要有形民俗文化財、無形のものは重要無形民俗文化財に指定されます。記録作成等の措置を講ずべき無形の民俗文化財として選択されるものもあります。', sourceName: '文化庁「文化財保護の体系」', sourceUrl: BUNKA_TAIKEI, keyword: '民俗' },
  { name: '産業遺産', overview: '製鉄・造船・紡績・鉱山・鉄道など、日本の近代化を支えた産業の施設・設備・資料です。', confirmed: '経済産業省は2007年に「近代化産業遺産群33」、2009年に「続33」を認定し、産業史・地域史のストーリーとして関連遺産をまとめました。山形県など自治体が認定内容を公式に紹介しています。', sourceName: '山形県「近代化産業遺産群 続33」', sourceUrl: 'https://www500.pref.yamagata.jp/110001/sangyo/sangyoushinkou/him_top/him_storycat.html', keyword: '産業遺産' },
  { name: '資料', overview: '図書・古典籍・古文書・写真などの資料と、そのデジタルアーカイブを扱います。許諾がない資料は説明情報と公式閲覧先へのリンクのみ掲載します。', confirmed: '国立国会図書館デジタルコレクションでは、著作権保護期間満了が確認できた資料等がインターネット公開され、公開範囲・転載に関する情報が資料ごとに表示されます。', sourceName: '国立国会図書館デジタルコレクション', sourceUrl: 'https://dl.ndl.go.jp/', keyword: '資料館' },
  { name: '施設', overview: '博物館・資料館・美術館・ギャラリーなど、文化資源を収集・保管・展示する施設です。営業時間・料金は古くなるため掲載せず、施設公式サイトで確認してください。', confirmed: '博物館法では、登録を受けた施設が法律上の「博物館」と定義され、登録は都道府県・指定都市の教育委員会が行います。2022年改正で設置者要件が見直され、年間150日以上の開館などが要件です。', sourceName: '文化庁 博物館総合サイト「博物館法とは」', sourceUrl: 'https://museum.bunka.go.jp/museum/act/', keyword: '博物館' },
  { name: '人物', overview: '重要無形文化財の保持者（いわゆる人間国宝）や、文化財の保存技術を担う人々を扱います。個人情報・肖像権に配慮し、公式に公表された範囲のみ掲載します。', confirmed: '文化庁は重要無形文化財の保持者・保持団体を各個認定・総合認定・保持団体認定の3方式で認定し、各個認定の保持者には特別助成金が交付されます。文化財の保存に必要な技術は選定保存技術として選定されます。', sourceName: '文化庁「無形文化財」', sourceUrl: BUNKA_MUKEI, keyword: '選定保存技術' },
  { name: '地域活動', overview: '日本遺産のストーリーづくりや、自治体・地域団体による文化財の保存・活用の取組です。一般投稿と公式情報を区別して表示します。', confirmed: '文化庁は、地域の歴史的魅力や特色を通じて日本の文化・伝統を語るストーリーを「日本遺産」に認定し、構成文化財群の総合的な活用を支援しています。文化芸術基本法は地方公共団体が地域特性に応じた施策を推進することも定めています。', sourceName: '文化庁「日本遺産」パンフレット', sourceUrl: 'https://www.bunka.go.jp/seisaku/bunkazai/nihon_isan/pdf/nihon_isan_pamphlet_2019.pdf', keyword: '日本遺産' },
];

// 実データ分類（出典側の指定区分・施設種別）への説明。
// 区分名そのものと文化庁の保護体系で確認できる制度説明だけを書き、
// 個別件の指定理由などは公式詳細ページへのリンクで確認する形にする。
function categoryGuide(name: string): string {
  if (name === '祭り・まつり') return 'Wikidata（CC0）で「まつり」に分類され、日本国内にある項目です。開催日・中止・会場の詳細は古くなるため掲載せず、主催者・自治体の公式発表で確認してください。都道府県・開催地が判定できないものは「未確認」と表示しています。';
  if (name.includes('博物館') || name.includes('資料館')) return '博物館・資料館等の施設（OpenStreetMap由来）。博物館法上の登録博物館かどうかは都道府県・指定都市教育委員会の登録で決まるため、施設ごとの公式サイトで確認してください。';
  if (name.includes('美術館') || name.includes('ギャラリー')) return '美術館・ギャラリー等の展示施設（OpenStreetMap由来）。開館時間・料金・展示内容は古くなるため掲載せず、施設公式サイトで確認してください。';
  if (name === '国宝' || name.includes('日本国宝')) return '有形文化財のうち、世界文化の見地から特に価値の高いものとして国が指定した区分です。個別の指定内容は文化庁 国指定文化財等データベースで確認できます。';
  if (name.includes('重要文化財')) return '有形文化財（建造物・美術工芸品）のうち重要なものとして国が指定した区分です（国宝を含む場合があります）。';
  if (name.includes('特別史跡') || name.includes('特別名勝') || name.includes('特別天然記念物')) return '史跡・名勝・天然記念物のうち特に重要なものとして国が指定した区分です。脆弱な文化財の詳細位置（座標・番地）は掲載していません。';
  if (name.includes('史跡')) return '貝塚・古墳・都城跡・城跡・旧宅等の遺跡で、歴史上・学術上価値の高いものとして指定された区分です。';
  if (name.includes('名勝')) return '庭園・橋梁・峡谷・海浜・山岳等の名勝地で、芸術上・観賞上価値の高いものとして指定された区分です。';
  if (name.includes('天然記念物')) return '動物・植物・地質鉱物等で、学術上価値の高いものとして指定された区分です。希少種の詳細な生息位置は掲載していません。';
  if (name.includes('重要無形民俗文化財')) return '風俗慣習・民俗芸能・民俗技術のうち特に重要なものとして国が指定した区分です。祭礼・年中行事等を含みます。';
  if (name.includes('重要有形民俗文化財') || name.includes('有形民俗文化財')) return '民俗文化財に用いられる衣服・器具・家具等のうち重要なものとして指定・登録された区分です。';
  if (name.includes('重要無形文化財')) return '演劇・音楽・工芸技術等のうち重要なものとして国が指定し、保持者・保持団体を認定する区分です。';
  if (name.includes('無形')) return '無形の文化財・民俗文化財に関する登録・選択等の区分です。記録作成等の措置を講ずべきものとして選択されたものを含みます。';
  if (name.includes('伝統的建造物群')) return '周囲の環境と一体を成して歴史的風致を形成する伝統的な建造物群の保存地区で、価値が特に高いものとして国が選定した区分です。';
  if (name.includes('文化的景観')) return '地域の生活・生業と風土により形成された景観地（棚田・里山・用水路等）のうち特に重要なものとして国が選定した区分です。';
  if (name.includes('選定保存技術')) return '文化財の保存に必要な材料製作・修理・修復等の技術で、保存の措置を講ずる必要があるものとして国が選定した区分です。';
  if (name.includes('登録')) return '保存と活用のための措置が特に必要なものとして、文化財登録原簿等に登録された区分です。指定とは別の緩やかな保護制度です。';
  if (name.includes('世界遺産') || name.includes('暫定世界遺産')) return 'ユネスコ世界遺産一覧表への記載・暫定一覧表等に関する区分です。構成資産はその一部を成す文化財等を指します。';
  if (name.includes('日本遺産')) return '文化庁が認定した、地域の歴史的魅力や特色を通じて日本の文化・伝統を語るストーリーに関する区分です。';
  if (name.includes('産業遺産') || name.includes('土木遺産') || name.includes('機械遺産') || name.includes('鉄道記念物') || name.includes('かんがい施設遺産') || name.includes('林業遺産')) return '産業・土木・鉄道等の近代化を支えた施設・設備に関する認定・選奨等の区分です。認定主体は区分ごとに異なります。';
  if (name.includes('都道府県指定') || name.includes('県指定') || name.includes('府指定') || name.includes('道指定') || name.includes('東京都指定') || name.includes('景観形成重要建造物')) return '都道府県が条例等に基づき指定・選定した文化財等の区分です。指定内容の公式確認先は各都道府県の文化財担当窓口です。';
  if (name.includes('市町村指定') || name.includes('市指定') || name.includes('町指定') || name.includes('村指定') || name.includes('認定歴史的建造物') || name.includes('指定文化財') || name.includes('選定歴史的建造物')) return '市町村等が条例等に基づき指定・認定した文化財・歴史的建造物等の区分です。指定内容の公式確認先は各市町村の文化財担当窓口です。';
  return '出典側の指定区分・選定名称をそのまま表示しています。文化財保護の体系（指定・登録・選定の区分）は文化庁の公式資料で確認でき、個別件の内容は名称リンク先の公式詳細ページ等で確認してください。';
}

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
        <a href="#/learn">学習・権利ガイド</a>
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
  const daily = el('div', 'card notice');
  daily.append(el('h3', '', '今日の文化資源（日替わり）'), el('p', 'meta', '実データを読み込み中…'));
  page.append(stats, daily, attribution());
  void loadData().then(({ meta, records }) => {
    // 日付から決定的に選ぶ（おすすめ順位ではなく、実データからの日替わり紹介）
    const today = new Date().toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' });
    let seed = 0;
    for (const ch of today) seed = (seed * 31 + ch.codePointAt(0)!) >>> 0;
    const rec = records[seed % records.length];
    if (rec) {
      const name = rec[0].split('\n')[0] ?? rec[0];
      const link = el('a', 'button secondary', '公式詳細ページ・公式サイトを開く');
      link.href = rec[5] || '#/search';
      if (rec[5]) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      const searchLink = el('a', 'button secondary', '検索で探す');
      searchLink.href = `#/search?q=${encodeURIComponent(name)}`;
      daily.replaceChildren(
        el('h3', '', `今日の文化資源（日替わり・${today}）`),
        el('p', '', name),
        el('p', 'meta', `分類：${meta.categories[rec[1]] ?? '未確認'}／都道府県：${rec[2] >= 0 ? (PREFECTURES[rec[2]] ?? '未確認') : '未確認'}／出典：${meta.sources[rec[6]] ?? '未確認'}。日付から機械的に選んだ紹介で、おすすめ順位ではありません。詳細は公式ページで確認してください。`),
        link, searchLink,
      );
    }
    stats.replaceChildren(
      statCard(meta.total.toLocaleString('ja-JP'), `実データ総件数（${DATA_DATE}取得）`),
      statCard((meta.sourceCounts[0] ?? 0).toLocaleString('ja-JP'), '文化庁 公式CSV（全19分類）'),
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
    ['学習・権利ガイド', '事実・推定・伝承・学説の見分け方と、資料利用・現地見学の確認手順', '#/learn'],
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
    const sortSelect = el('select', 'input');
    sortSelect.setAttribute('aria-label', '並び替え');
    for (const [value, label] of [['', '並び替え：出典順（既定）'], ['name', '並び替え：名称順'], ['pref', '並び替え：都道府県順'], ['cat', '並び替え：分類順']] as Array<[string, string]>) {
      const opt = el('option', '', label);
      opt.value = value;
      sortSelect.append(opt);
    }
    const csvBtn = el('button', 'button secondary', '絞り込み結果をCSVで保存（出典付き）');
    csvBtn.type = 'button';
    const linkOnlyWrap = el('label', 'meta');
    const linkOnly = el('input');
    linkOnly.type = 'checkbox';
    linkOnly.setAttribute('aria-label', '公式リンクがあるものだけ表示');
    linkOnlyWrap.append(linkOnly, document.createTextNode(' 公式リンクがあるものだけ表示'));
    filters.append(search, sourceSelect, categorySelect, prefSelect, sortSelect, csvBtn, linkOnlyWrap);

    const resultInfo = el('p', 'meta', '');
    const resultSummary = el('p', 'meta', '');
    const tableWrap = el('div', 'table-wrap');
    const table = el('table', 'data-table');
    const thead = el('thead');
    const headRow = el('tr');
    for (const label of ['名称', '分類', '都道府県', '所在地・種別・時代・指定日など', '出典', '保存']) {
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
      {
        const bySource = new Map<string, number>();
        const byPref = new Map<string, number>();
        for (const rec of filtered) {
          const srcName = meta.sources[rec[6]] ?? '未確認';
          bySource.set(srcName, (bySource.get(srcName) ?? 0) + 1);
          const prefName = rec[2] >= 0 ? (PREFECTURES[rec[2]] ?? '未確認') : '未確認';
          byPref.set(prefName, (byPref.get(prefName) ?? 0) + 1);
        }
        const topPref = [...byPref.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
          .map(([name, count]) => `${name} ${count.toLocaleString('ja-JP')}件`).join('、');
        const srcText = [...bySource.entries()].map(([name, count]) => `${name} ${count.toLocaleString('ja-JP')}件`).join('、');
        resultSummary.textContent = filtered.length
          ? `絞り込み結果の内訳（出典別）：${srcText || '未確認'}／都道府県上位：${topPref || '未確認'}。件数はこのサイトの収録範囲であり、文化資源そのものの多寡や重要度の順位ではありません。`
          : '';
      }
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
        const saveCell = el('td');
        const saveBtn = el('button', 'button secondary', 'ブックマーク');
        saveBtn.type = 'button';
        saveBtn.addEventListener('click', () => {
          const key = 'japan-culture-archive:bookmarks';
          const items = loadBookmarks();
          const title = rec[0].split('\n')[0] ?? rec[0];
          if (!items.some((x) => x.title === title)) {
            items.unshift({ title, category: meta.categories[rec[1]] ?? '未確認', note: rec[5] });
            localStorage.setItem(key, JSON.stringify(items));
          }
          saveBtn.textContent = '保存済み（このブラウザ内）';
          saveBtn.disabled = true;
        });
        saveCell.append(saveBtn);
        row.append(
          nameCell,
          el('td', '', meta.categories[rec[1]] ?? '未確認'),
          el('td', '', rec[2] >= 0 ? (PREFECTURES[rec[2]] ?? '未確認') : '未確認'),
          el('td', '', detail || '未確認'),
          el('td', '', meta.sources[rec[6]] ?? '未確認'),
          saveCell,
        );
        tbody.append(row);
      }
      if (!filtered.length) {
        const row = el('tr');
        const cell = el('td', '', '該当する文化資源がありません。検索条件を変えてください。');
        cell.colSpan = 6;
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
        if (linkOnly.checked && !rec[5]) return false;
        if (q) {
          const haystack = `${rec[0]} ${meta.categories[rec[1]] ?? ''} ${rec[2] >= 0 ? PREFECTURES[rec[2]] ?? '' : ''} ${rec[3]} ${rec[4]}`.toLowerCase();
          if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
        }
        return true;
      });
      const sort = sortSelect.value;
      if (sort === 'name') filtered = [...filtered].sort((a, b) => a[0].localeCompare(b[0], 'ja'));
      else if (sort === 'pref') filtered = [...filtered].sort((a, b) => (a[2] < 0 ? 99 : a[2]) - (b[2] < 0 ? 99 : b[2]) || a[0].localeCompare(b[0], 'ja'));
      else if (sort === 'cat') filtered = [...filtered].sort((a, b) => (meta.categories[a[1]] ?? '').localeCompare(meta.categories[b[1]] ?? '', 'ja') || a[0].localeCompare(b[0], 'ja'));
      pageNo = 0;
      draw();
    };

    csvBtn.addEventListener('click', () => {
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      const lines = [['名称', '分類', '都道府県', '所在地', '補足', 'リンク', '出典', '取得日'].join(',')];
      for (const rec of filtered) {
        lines.push([rec[0], meta.categories[rec[1]] ?? '未確認', rec[2] >= 0 ? (PREFECTURES[rec[2]] ?? '未確認') : '未確認', rec[3] || '未確認', rec[4], rec[5], meta.sources[rec[6]] ?? '未確認', DATA_DATE].map(esc).join(','));
      }
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'japan-culture-archive.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
    search.addEventListener('input', apply);
    sourceSelect.addEventListener('change', apply);
    categorySelect.addEventListener('change', apply);
    prefSelect.addEventListener('change', apply);
    sortSelect.addEventListener('change', apply);
    linkOnly.addEventListener('change', apply);
    prev.addEventListener('click', () => { pageNo -= 1; draw(); });
    next.addEventListener('click', () => { pageNo += 1; draw(); });

    status.remove();
    page.append(filters, resultInfo, resultSummary, tableWrap, pager,
      el('p', 'meta', '名称のリンクは公式詳細ページ・公式サイト等への外部リンクです。営業時間・料金・開催日は古くなるため掲載していません。公式情報で確認してください。文化庁公式CSVは全19分類を取得済みです。取得範囲・未確認の範囲はデータソースページに明記しています。ブックマークはこのブラウザ内にのみ保存されます。'));
    apply();
  }).catch(() => {
    status.textContent = '実データの読み込みに失敗しました（未取得）。時間をおいて再読み込みしてください。';
  });
}

function renderCategories(): void {
  const page = el('section', '');
  page.append(el('h1', '', '文化分類一覧（公式情報で確認済みガイド＋実データ件数）'), notice(), attribution());
  page.append(el('h2', '', 'テーマ分類ガイド（16分類）'),
    el('p', 'meta', '各カードの概要と「確認した内容」は、出典に挙げた公式ページで確認できた範囲だけを書いています。確認日：2026-12-20。確認状態：公式情報で確認。'));
  const themeGrid = el('div', 'card-grid');
  for (const guide of THEME_GUIDES) {
    const card = el('article', 'card');
    const official = el('a', 'button secondary', '出典の公式ページを開く');
    official.href = guide.sourceUrl; official.target = '_blank'; official.rel = 'noopener noreferrer';
    const searchLink = el('a', 'button secondary', '関連する実データを検索');
    searchLink.href = `#/search?q=${encodeURIComponent(guide.keyword)}`;
    card.append(
      el('h3', '', guide.name),
      el('p', '', `概要：${guide.overview}`),
      el('p', '', `確認した内容：${guide.confirmed}`),
      el('p', 'meta', `出典：${guide.sourceName}／確認日：2026-12-20／確認状態：公式情報で確認`),
      official, searchLink,
    );
    themeGrid.append(card);
  }
  page.append(themeGrid);
  page.append(el('h2', '', '実データ分類（出典側の指定区分・施設種別）'));
  const status = el('p', 'meta', '実データを読み込み中…');
  page.append(status);
  root.replaceChildren(page);
  void loadData().then(({ meta, records }) => {
    const counts = new Map<number, number>();
    for (const rec of records) counts.set(rec[1], (counts.get(rec[1]) ?? 0) + 1);
    const grid = el('div', 'card-grid');
    const ordered = meta.categories.map((name, i) => ({ name, i, count: counts.get(i) ?? 0 }))
      .filter((x) => x.count > 0).sort((a, b) => b.count - a.count);
    ordered.forEach(({ name, count }, rank) => {
      const card = el('article', 'card');
      const link = el('a', 'button secondary', 'この分類を検索');
      link.href = `#/search?cat=${encodeURIComponent(name)}`;
      const official = el('a', 'button secondary', '文化庁の公式資料を開く');
      official.href = BUNKA_TAIKEI; official.target = '_blank'; official.rel = 'noopener noreferrer';
      card.append(
        el('h3', '', name),
        el('p', '', `実データ ${count.toLocaleString('ja-JP')}件（全${meta.total.toLocaleString('ja-JP')}件の${(count / meta.total * 100).toFixed(1)}%・件数順${rank + 1}位）`),
        el('p', '', `概要：${categoryGuide(name)}`),
        el('p', 'meta', '出典：文化庁「文化財保護の体系」ほか各出典（実データの出典は検索結果に表示）／確認日：2026-12-20／確認状態：公式情報で確認'),
        link, official,
      );
      grid.append(card);
    });
    status.remove();
    page.append(grid, el('p', 'meta', `実データ分類は出典側の指定区分・施設種別をそのまま使っています。テーマ分類（${CATEGORIES.join('、')}）は上のガイドで横断的に案内し、関連キーワードで実データを検索できます。個別件の指定理由・公開条件は名称リンク先の公式詳細ページで確認してください。`));
  }).catch(() => { status.textContent = '実データの読み込みに失敗しました（未取得）。テーマ分類ガイドは上部に表示されています。'; });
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
  const tools = el('div', 'row');
  const exportBtn = el('button', 'button secondary', 'ブックマークをCSVで保存');
  exportBtn.type = 'button';
  exportBtn.addEventListener('click', () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [['名称', '分類', 'メモ・公式URL'].join(',')];
    for (const item of items) lines.push([item.title, item.category, item.note].map(esc).join(','));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'japan-culture-archive-bookmarks.csv';
    a.click();
    URL.revokeObjectURL(url);
  });
  const clearBtn = el('button', 'button secondary', 'ブックマークをすべて削除');
  clearBtn.type = 'button';
  clearBtn.addEventListener('click', () => {
    if (!items.length) return;
    if (!window.confirm('ブックマークをすべて削除しますか？この操作は取り消せません。')) return;
    items = [];
    localStorage.setItem(key, JSON.stringify(items));
    draw();
  });
  tools.append(exportBtn, clearBtn);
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
  page.append(card, tools, form);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別文化情報（実データ件数順ランキング）'), notice(), attribution());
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
    const total = records.length;
    const ranked = PREFECTURES.map((pref, i) => ({ pref, count: counts[i] ?? 0 }))
      .sort((a, b) => b.count - a.count);
    const draw = () => {
      list.replaceChildren();
      ranked.forEach(({ pref, count }, rank) => {
        if (!pref.includes(search.value.trim())) return;
        const card = el('article', 'card');
        const link = el('a', 'button secondary', 'この都道府県を検索');
        link.href = `#/search?pref=${encodeURIComponent(pref)}`;
        card.append(el('h3', '', `${rank + 1}位 ${pref}`), el('p', '', `実データ ${count.toLocaleString('ja-JP')}件（全体の${(count / total * 100).toFixed(1)}%）`), link);
        list.append(card);
      });
      if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
    };
    search.addEventListener('input', draw);
    draw();
    status.textContent = `都道府県が判定できず「未確認」のもの：${unknown.toLocaleString('ja-JP')}件（推測で割り当てていません）。都道府県の判定には出典側の所在地情報と、座標から都道府県を特定する処理（Natural Earthのパブリックドメイン境界データ）を使い、座標自体は掲載していません。`;
  }).catch(() => { status.textContent = '実データの読み込みに失敗しました（未取得）。'; });
}


function renderLearn(): void {
  const page = el('section', '');
  page.append(el('h1', '', '学習・権利ガイド（事実・推定・伝承・学説の見分け方）'), notice(),
    el('p', 'meta', 'このページは学習のための一般的な確認手順です。個別の文化財・資料の内容や利用条件は、必ず出典の公式ページで確認してください。AI生成の文章・画像は歴史資料そのものではなく、出典で裏付けが取れる範囲だけを事実として扱います。'));
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string]> = [
    ['事実として扱えるもの', '公式データベースの指定区分・名称・所在地（市区町村程度）など、出典と確認日を示せる情報です。本サイトの検索結果は出典ごとに区別して表示し、名称リンク先の公式詳細ページで裏付けを確認できます。'],
    ['推定・学説として扱うもの', '年代や作者の比定、復元案など、研究者の見解が分かれる内容です。「〜と考えられている」「〜説がある」と区別し、確定した事実のように書かないでください。'],
    ['伝承として扱うもの', '地域に語り継がれる由来・物語です。文化的価値はありますが、史料で確認できる事実とは分けて「伝承では」と明記してください。'],
    ['未確認として残すもの', '都道府県・開催日・料金・営業時間など、公式情報で確認できない項目は推測で埋めず「未確認」と表示し、主催者・施設・自治体の公式発表で確認してください。'],
    ['資料を使う前の権利確認', '①出典と権利者を確認する ②利用条件（転載・商用利用・改変の可否）を確認する ③許諾がない本文・画像は転載せず説明情報と公式リンクに留める ④出典・確認日を明記する。公開されている資料でも自由に転載できるとは限りません。'],
    ['現地見学の配慮', '脆弱な文化財や希少な動植物の詳細な位置を広めないでください。立入禁止区域・撮影禁止表示・宗教的儀礼の非公開範囲を守り、所有者・管理者の案内に従ってください。'],
  ];
  for (const [title, text] of cards) {
    const card = el('article', 'card');
    card.append(el('h3', '', title), el('p', '', text));
    grid.append(card);
  }
  page.append(grid, el('h2', '', '公式の確認先'), sourceCards(),
    el('p', 'meta', '学習メモはブックマークページに保存できます（このブラウザ内のみ）。著作権のある資料本文や個人情報は登録しないでください。'));
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(), attribution());
  const detail = el('div', 'card');
  detail.append(
    el('h3', '', `取得済み実データ（取得日：${DATA_DATE}）`),
    el('p', '', '文化庁 国指定文化財等データベース 公式CSV出力：36,039件。取得した全19分類は、国宝・重要文化財（建造物）、国宝・重要文化財（美術工芸品）、登録有形文化財（建造物）、登録有形文化財（美術工芸品）、史跡名勝天然記念物、世界遺産、重要伝統的建造物群保存地区、重要有形民俗文化財、登録有形民俗文化財、重要無形民俗文化財、登録無形民俗文化財、記録作成等の措置を講ずべき無形の民俗文化財、重要無形文化財、登録無形文化財、記録作成等の措置を講ずべき無形文化財、選定保存技術、登録記念物、重要文化的景観、登録美術品です。名称・分類・種別・時代・指定年月日・都道府県・所在地（市区町村程度まで）・保管施設・公式詳細ページへのリンクのみを掲載し、所有者名・管理者名・座標・画像は掲載していません。利用条件：文字情報は出典を記載の上、自由に利用可（同データベース利用規約）。'),
    el('p', '', 'Wikidata（CC0）追加取得（2026-12-21）：「まつり」に分類され日本国内にある404件を分類「祭り・まつり」として追加しました。名称・開催地（市区町村程度まで）・都道府県・説明ページへのリンクのみを掲載し、開催日・中止情報・座標・画像は掲載していません。都道府県・開催地が判定できないものは「未確認」と表示し、推測で埋めていません。'),
    el('p', '', 'Wikidata（CC0）：7,307件。日本国内で文化財指定等（heritage designation）を持つ項目に加え、図書館813件・劇場・ホール506件の名称・所在地・公式サイト等を取得しました。国宝・重要文化財・史跡・名勝・天然記念物・登録有形文化財・世界遺産構成資産などを含みます。座標は都道府県判定にのみ使い、掲載していません。'),
    el('p', '', 'OpenStreetMap（© OpenStreetMap contributors、ODbL）：7,112件。全国の博物館・資料館・美術館・ギャラリー（tourism=museum / gallery、名称あり）の名称・分野・運営者・市区町村・公式サイト等を取得しました。元データの時刻は2026-12-20T07:32:43Zです。都道府県判定にNatural Earth（パブリックドメイン）の境界データを使い、座標は掲載していません。'),
    el('h3', '', '未取得・未確認の範囲'),
    el('p', '', '文化庁公式CSVは、2,000件上限を避けるため都道府県別（東京・京都の美術工芸品は指定区分・時代別）に分割して全19分類を取得しました。公式データベース自体が整備中のため、実際の指定・登録件数と表示件数が異なる場合があります（文化庁の案内による）。最新情報は文化庁データベースで確認してください。'),
    el('p', '', '都道府県が判定できない1,369件は「未確認」と表示しています。営業時間・料金・開催日・中止情報は古くなるため掲載せず、公式発表で確認する形にしています。利用条件が確認できないデータは取り込まず、公式リンクに留めています。'),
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
  else if (hash.startsWith('#/learn')) renderLearn();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
