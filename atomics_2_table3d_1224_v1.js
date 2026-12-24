/* 立體週期表（atomics_2 分頁 3 第二關）
   元素名稱：assets/atomics/elements_1224_v1.js（window.ELEMENTS）
   原子量：IUPAC 標準原子量（iupac.qmul.ac.uk/AtWt，2023 表＋2024 修訂的 Gd、Lu、Zr），取五位有效數字；
           沒有標準原子量的元素用 [ ] 標該表所列同位素的質量數。已與 mendeleev 1.4.0 逐一比對。
   說明文字：全表、同週期（第 3 週期）、同族（第 1、17 族）沿用頁面原本的 directionData。
   內容：資料 → 樣式與版面 → 3D 場景 → 元素大卡 → 主迴圈 → 操作 */
import * as THREE from './assets/vendor/three/three.module.js';

const root = document.getElementById('pt3-root');
if (root && window.ELEMENTS) boot();

function boot() {
const EL = window.ELEMENTS;
const isEn = () => { try { return currentLang === 'en'; } catch (e) { return document.documentElement.lang === 'en'; } };
const tr = (z, e) => (isEn() ? e : z);
const zoomOf = () => window.__tvZoom || 1;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ═════════ 資料 ═════════ */
const WT = [''].concat('1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180 22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.95 39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.222 92.906 95.95 [97] 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29 132.91 137.33 138.91 140.12 140.91 144.24 [145] 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 204.38 207.2 208.98 [209] [210] [222] [223] [226] [227] 232.04 231.04 238.03 [237] [244] [243] [247] [247] [251] [252] [257] [258] [259] [262] [267] [270] [269] [270] [270] [278] [281] [281] [285] [286] [289] [289] [293] [293] [294]'.split(' '));
const START = [0, 1, 3, 11, 19, 37, 55, 87, 119];
const NOBLE = new Set([2, 10, 18, 36, 54, 86]);
const NONMETAL = new Set([1, 5, 6, 7, 8, 9, 14, 15, 16, 17, 33, 34, 35, 52, 53, 85]);
const GAS = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]);
const LIQUID = new Set([35, 80]);
/* 週期、族、表上的位置（r 8、9 是下方兩列；鑭系、錒系不標族） */
function place(Z) {
  let p = 1; while (Z >= START[p + 1]) p++;
  const k = Z - START[p];
  if (p === 1) return { p, g: Z === 1 ? 1 : 18, r: 1, c: Z === 1 ? 1 : 18 };
  if (p <= 3) { const g = k < 2 ? k + 1 : k + 11; return { p, g, r: p, c: g }; }
  if (p <= 5) return { p, g: k + 1, r: p, c: k + 1 };
  if (k < 2) return { p, g: k + 1, r: p, c: k + 1 };
  if (k < 17) return { p, g: 0, r: p + 2, c: k + 1 };
  return { p, g: k - 13, r: p, c: k - 13 };
}
/* 109 號以後的化學性質還沒確定；砈、鍅、100 號以後沒有做出看得見的量，狀態不宣稱 */
const kindOf = Z => (Z >= 109 ? 'unk' : NOBLE.has(Z) ? 'noble' : NONMETAL.has(Z) ? 'non' : 'metal');
const stateOf = Z => (Z >= 100 || Z === 85 || Z === 87 ? 'unk' : GAS.has(Z) ? 'gas' : LIQUID.has(Z) ? 'liquid' : 'solid');
function famOf(Z) {
  const g = place(Z).g;
  if (Z === 1) return 'main';
  if (g === 1) return 'alkali'; if (g === 2) return 'earth';
  if (g === 17 && Z < 109) return 'halogen'; if (g === 18 && Z < 109) return 'noble';
  return g >= 13 ? 'main' : 'trans';
}
const shellsOf = Z => { const s = []; let n = Z; for (const m of [2, 8, 8, 2]) { if (n <= 0) break; s.push(Math.min(n, m)); n -= m; } return s; };
const COLORS = {
  fam: { alkali: ['#f2c230', '鹼金族', 'Alkali metals'], earth: ['#2fb888', '鹼土金族', 'Alkaline earths'], halogen: ['#f2789f', '鹵素', 'Halogens'], noble: ['#39b9ee', '鈍氣', 'Noble gases'], main: ['#e9e2cd', '其他 A 族', 'Other A groups'], trans: ['#3a6379', 'B 族', 'B groups'] },
  kind: { metal: ['#d9a441', '金屬', 'Metal'], non: ['#33cc99', '非金屬', 'Non-metal'], noble: ['#39b9ee', '鈍氣', 'Noble gas'], unk: ['#56655f', '性質未確定', 'Not established'] },
  state: { solid: ['#c99a5b', '固態', 'Solid'], liquid: ['#2a5fd8', '液態', 'Liquid'], gas: ['#a8f0dc', '氣態', 'Gas'], unk: ['#56655f', '未知', 'Unknown'] }
};
const CLS = { fam: famOf, kind: kindOf, state: stateOf };
/* 較少見的字，裝置沒有字型時改寫成部件 */
const PARTS = { '𨧀': '金＋杜', '𨭎': '金＋喜', '𨨏': '金＋波', '𨭆': '金＋黑', '䥑': '金＋麥', '鿬': '石＋田', '鿫': '气＋奧' };
const FONT = "'Noto Sans TC','PingFang TC','Noto Sans CJK TC',sans-serif", MONO = "'JetBrains Mono','Noto Sans TC',monospace";
const noGlyph = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 40; const x = cv.getContext('2d', { willReadFrequently: true }), memo = {};
  const print = s => { x.clearRect(0, 0, 40, 40); x.font = `32px ${FONT}`; x.textBaseline = 'middle'; x.fillText(s, 2, 21); const d = x.getImageData(0, 0, 40, 40).data; let h = 0; for (let i = 3; i < d.length; i += 4) h = (h * 31 + d[i]) | 0; return h; };
  return ch => (ch in memo ? memo[ch] : (memo[ch] = [String.fromCodePoint(0x10FFFD), String.fromCodePoint(0x2FFFD), String.fromCodePoint(0x2EBEF), ''].some(t => print(t) === print(ch))));
})();
const zhName = Z => { const n = EL[Z][1]; return PARTS[n] && noGlyph(n) ? '' : n; };

/* ═════════ 樣式與版面 ═════════ */
const css = document.createElement('style');
css.textContent = `
#pt3-root{margin:18px -14px 22px;color:#f6f3ea;font-family:${FONT}}
#pt3-root *{box-sizing:border-box}
#pt3-root button{font-family:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#pt3-root button:focus-visible{outline:3px solid #ffe066;outline-offset:2px}
#pt3-root .pt3-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:0 0 12px}
#pt3-root .pt3-row[hidden]{display:none}
#pt3-root .pt3-row .action-btn{margin:0;padding:8px 14px}
#pt3-root .pt3-lab{font-size:22px;font-weight:700;color:#ffe066;margin-right:4px}
#pt3-root .pt3-chip{min-width:44px;min-height:46px;padding:4px 10px;font-size:22px;font-weight:700;line-height:1.15;color:#f6f3ea;background:linear-gradient(#2b5747,#1b3b30);border:1.5px solid rgba(246,243,234,.35);border-bottom-width:4px;border-radius:11px;cursor:pointer}
#pt3-root .pt3-chip.on{color:#11261f;background:linear-gradient(#fff0a8,#ffd23f);border-color:#b98a16}
#pt3-root .pt3-chip:active{transform:translateY(2px);border-bottom-width:2px}
#pt3-root .pt3-stage{position:relative;width:100%;height:clamp(500px,min(calc(100vh / var(--tvz,1) - 96px),calc(62vw / var(--tvz,1))),640px);border-radius:18px;overflow:hidden;background:#0f211c;border:2px solid rgba(255,224,102,.38);box-shadow:0 14px 36px rgba(5,14,11,.6);touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#pt3-root .pt3-stage:active{cursor:grabbing}
#pt3-root .pt3-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;margin:0;max-width:none;border:0;border-radius:0;background:none;aspect-ratio:auto;box-shadow:none}
#pt3-root .pt3-front{position:absolute;left:12px;bottom:12px;z-index:2;min-height:48px;box-shadow:0 6px 16px rgba(5,14,11,.6)}
#pt3-root .pt3-x{position:absolute;right:12px;bottom:12px;z-index:4;min-height:52px;padding:6px 18px;font-size:24px;box-shadow:0 6px 16px rgba(5,14,11,.6)}
#pt3-root .pt3-front[hidden],#pt3-root .pt3-x[hidden],#pt3-root .pt3-bohr[hidden]{display:none}
#pt3-root .pt3-bohr{position:absolute;z-index:3;bottom:72px;text-align:center;font-size:22px;line-height:1.35;pointer-events:none;color:#f6f3ea}
#pt3-root .pt3-bohr b{color:#ffe066}
#pt3-root .pt3-bohr .n{display:block;font:700 34px/1.25 ${MONO};color:#4dd2ff}
#pt3-root .pt3-bohr .n i{font-style:normal;color:#ffe066}
#pt3-root .pt3-bohr small{display:block;font-size:22px;color:#a3b8b0}
#pt3-root .pt3-hint{margin:10px 0 0;font-size:22px;line-height:1.4;text-align:center;color:#a3b8b0}
#pt3-root .pt3-note{margin:12px 0 0;padding:12px 18px;font-size:22px;line-height:1.55;text-align:left;border-left:6px solid #33cc99;border-radius:10px;background:rgba(17,38,31,.8)}
#pt3-root .pt3-note[hidden]{display:none}
#pt3-root .pt3-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#pt3-root .pt3-swipe{display:none}
/* 手機：18 族擠不進畫面，整張表放寬、用手指左右滑；點開元素卡時改回畫面寬度 */
@media (max-width:600px){#pt3-root .pt3-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:14px}
 #pt3-root .pt3-wrap .pt3-stage{width:720px;height:460px;touch-action:pan-x pan-y}
 #pt3-root .pt3-wrap.open .pt3-stage{width:100%}
 #pt3-root .pt3-swipe{display:block;margin:0 0 6px;font-size:17px;text-align:center;color:#ffe066}
 #pt3-root .pt3-wrap.open + .pt3-swipe{display:none}
 #pt3-root .pt3-bohr{font-size:15px}#pt3-root .pt3-bohr .n{font-size:22px}#pt3-root .pt3-bohr small{font-size:14px}}
#pt3-root #directionBoard{margin-top:14px}
#pt3-root .pt3-err{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:30px;font-size:24px;text-align:center}
`;
document.head.appendChild(css);
const $ = s => root.querySelector(s), stage = $('.pt3-stage'), board = $('#directionBoard');
const T = (el, z, e) => { el.dataset.zh = z; el.dataset.en = e; el.innerHTML = tr(z, e); return el; };
const mk = (tag, cls, parent, z, e) => { const n = document.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button'; if (z !== undefined) T(n, z, e); parent.appendChild(n); return n; };
const wrap = document.createElement('div'); wrap.className = 'pt3-wrap'; stage.before(wrap); wrap.appendChild(stage);
const swipe = document.createElement('p'); swipe.className = 'pt3-swipe'; wrap.after(swipe);
swipe.dataset.zh = '👈 左右滑動看整張週期表 👉'; swipe.dataset.en = '👈 Swipe to see the whole table 👉'; swipe.textContent = typeof currentLang !== 'undefined' && currentLang === 'en' ? swipe.dataset.en : swipe.dataset.zh;
const pickRow = $('.pt3-pick'), colorRow = $('.pt3-colors'), note = $('.pt3-note');
const frontBtn = mk('button', 'pt3-chip pt3-front', stage, '↺ 回到正面', '↺ Front view'); frontBtn.hidden = true;
const closeBtn = mk('button', 'pt3-chip pt3-x on', stage, '✕ 收回卡片', '✕ Put card back'); closeBtn.hidden = true;
const bohrCap = mk('div', 'pt3-bohr', stage); bohrCap.hidden = true;
const live = mk('div', 'pt3-sr', root); live.setAttribute('aria-live', 'polite');

const S = { mode: 'all', p: 3, g: 0, color: 'fam' };           // g 0＝預設的第 1、17 族
const colorBtns = {};
mk('span', 'pt3-lab', colorRow, '塗色：', 'Colours:');
[['fam', '家族', 'Families'], ['kind', '金屬／非金屬', 'Metal / non-metal'], ['state', '常溫狀態', 'State at room temp.']].forEach(([k, z, e]) => { const b = colorBtns[k] = mk('button', 'pt3-chip', colorRow, z, e); b.addEventListener('click', () => { S.color = k; closeCard(); apply(); }); });

/* ═════════ 說明文字 ═════════ */
const chem = s => `<span class='chem'>${s}</span>`;
const ez = Z => chem(`${EL[Z][0]}(${Z})`);
const L2 = (z, e) => ({ zh: z, en: e });
function rowText(p) {
  const D = directionData.row; if (p === 3) return D;
  const a = START[p], b = START[p + 1] - 1, seq = p === 1 ? `${ez(1)} &rarr; ${ez(2)}` : `${ez(a)} &rarr; ${ez(a + 1)} &rarr; … &rarr; ${ez(b)}`;
  const t = { title: L2(`➡️ 第 ${p} 週期（由左而右）：原子序每次加 1`, `➡️ Period ${p} (left to right): atomic number goes up by 1`) };
  const low = p === 6 ? ['；鑭系 57～71 號排在下方', '; lanthanides 57–71 sit below the table'] : p === 7 ? ['；錒系 89～103 號排在下方', '; actinides 89–103 sit below the table'] : ['', ''];
  t.p1 = L2(`• <b>原子序（質子數）：</b>${seq}${low[0]}。`, `• <b>Atomic number (protons):</b> ${seq}${low[1]}.`);
  if (p === 1) {
    t.p2 = L2('• <b>最外層電子數：</b>從 1 個到 2 個。第一層最多只能放 2 個，所以這一列只有兩個元素。', '• <b>Outer electrons:</b> 1, then 2. The first shell holds only 2, so this row has just two elements.');
    t.p3 = L2('• <b>化學性質：</b>氫是可燃的非金屬，氦是非常安定的鈍氣。', '• <b>Chemical properties:</b> hydrogen is a flammable non-metal; helium is a very stable noble gas.');
  } else if (p === 2) { t.p2 = D.p2; t.p3 = D.p3; } else {
    t.p2 = L2('• <b>最外層電子數：</b>左右兩側的 A 族由 1 個逐漸增加到 8 個；中間的 B 族不照這個規則。', '• <b>Outer electrons:</b> rise from 1 to 8 across the A groups on both sides; the B groups in the middle do not follow this rule.');
    t.p3 = p < 7 ? D.p3 : L2('• <b>化學性質：</b>這一列都有放射性；109 號以後的元素產量極少，化學性質還沒確定。', '• <b>Chemical properties:</b> every element here is radioactive; beyond 108, too few atoms have been made to establish their chemistry.');
  }
  return t;
}
function colText(g) {
  const D = directionData.col; if (!g) return D;
  const zs = []; for (let Z = 1; Z <= 118; Z++) if (place(Z).g === g) zs.push(Z);
  const list = zs.map(ez).join(' &rarr; '), n = g % 10, A = g < 3 || g > 12;
  const t = {};
  t.title = g === 18 ? L2('⬇️ 第 18 族（由上而下）：最外層都填滿了', '⬇️ Group 18 (top to bottom): full outer shells') : A ? L2(`⬇️ 第 ${g} 族（由上而下）：最外層都是 ${n} 個電子`, `⬇️ Group ${g} (top to bottom): ${n} outer electron${n > 1 ? 's' : ''} each`) : L2(`⬇️ 第 ${g} 族（由上而下）：過渡元素（B 族）`, `⬇️ Group ${g} (top to bottom): transition elements (B groups)`);
  t.p1 = L2(`• <b>成員：</b>${list}。`, `• <b>Members:</b> ${list}.`);
  const X = {
    1: ['氫例外：它也有 1 個外層電子，卻是非金屬，不算鹼金族；其他成員性質極為相似。', 'Hydrogen is the exception: it has 1 outer electron too, but it is a non-metal and not an alkali metal. The others are highly similar.', '鹼金屬越往下越容易失去外層電子，反應越劇烈（鉀 > 鈉 > 鋰）。', 'Going down, alkali metals lose their outer electron more easily and react more violently (K > Na > Li).'],
    2: ['都是金屬，化學性質相似。', 'All are metals with similar chemical properties.', '越往下越容易失去外層電子，反應越劇烈（鈣 > 鎂）。', 'Going down, outer electrons are lost more easily and reactions get stronger (Ca > Mg).'],
    13: ['硼在階梯線右邊，是非金屬；鋁、鎵、銦、鉈都是金屬。', 'Boron, right of the staircase line, is a non-metal; Al, Ga, In and Tl are metals.'],
    14: ['由上而下，從非金屬（碳、矽）變成金屬（鍺、錫、鉛）。', 'Going down, it changes from non-metals (C, Si) to metals (Ge, Sn, Pb).'],
    15: ['由上而下，從非金屬（氮、磷、砷）變成金屬（銻、鉍）。', 'Going down, it changes from non-metals (N, P, As) to metals (Sb, Bi).'],
    16: ['由上而下，從非金屬（氧、硫、硒、碲）變成金屬（釙）。', 'Going down, it changes from non-metals (O, S, Se, Te) to a metal (Po).'],
    17: ['都是活性大的非金屬，容易和金屬化合成鹽類。', 'Reactive non-metals that readily combine with metals to form salts.', '越往下反應性越小（氟 > 氯 > 溴 > 碘），和鹼金族相反。', 'Reactivity decreases going down (F > Cl > Br > I), the opposite of the alkali metals.'],
    18: ['氦只有 2 個外層電子，其他有 8 個；第一層放 2 個就滿了，所以氦也是填滿的。', 'Helium has only 2 outer electrons and the others have 8, but the first shell is full with 2.', '都非常安定，幾乎不和別的物質反應；118 號的性質還沒確定。', 'All are very stable and hardly react; the properties of element 118 are not yet established.'],
    3: ['鑭系（57～71）和錒系（89～103）本來要插在這一族的位置，太寬了，所以拉到下面另外排。', 'The lanthanides (57–71) and actinides (89–103) belong at this position; they are drawn below to save width.'],
    11: ['銅、銀、金都是電的良導體。', 'Copper, silver and gold are all good conductors of electricity.'],
    12: ['汞是常溫下唯一的液態金屬。', 'Mercury is the only metal that is liquid at room temperature.']
  }[g];
  if (A) { t.p2 = L2(`• <b>化學性質：</b>${X[0]}`, `• <b>Chemical properties:</b> ${X[1]}`); if (X[2]) t.p3 = L2(`• <b>反應活潑性：</b>${X[2]}`, `• <b>Reactivity:</b> ${X[3]}`); }
  else { t.p2 = L2('• <b>外層電子：</b>B 族的電子排列比較複雜，不能用「第幾族」直接看出外層有幾個電子。', '• <b>Outer electrons:</b> electron arrangements here are more complicated; the group number does not tell you the outer electrons.'); t.p3 = L2(`• <b>化學性質：</b>同族仍然相似，都是金屬${g > 8 ? '（第 7 週期那一格還沒確定）' : ''}。${X ? X[0] : ''}`, `• <b>Chemical properties:</b> still similar within the group; all are metals${g > 8 ? ' (the period 7 member is not yet established)' : ''}. ${X ? X[1] : ''}`); }
  return t;
}
const NOTES = {
  kind: L2('<b>金色的階梯線</b>左下方是金屬，右上方是非金屬。氫（H）排在最左邊，但它是非金屬。階梯線旁的矽、鍺、砷等，性質介於兩者之間，也叫<b>類金屬</b>。', '<b>Gold staircase line:</b> metals lie to the lower left, non-metals to the upper right. Hydrogen (H) sits on the far left but is a non-metal. Elements beside the line, such as Si, Ge and As, have in-between properties and are also called <b>metalloids</b>.'),
  state: L2('常溫（25 °C）下，<b>液態只有溴（Br）和汞（Hg）</b>。標「未知」的元素，做出來的量太少，還沒有實際測量過。', 'At room temperature (25 °C) <b>only bromine (Br) and mercury (Hg) are liquid</b>. For elements marked “unknown”, too little has been made to measure.')
};
function paintBoard() {
  const t = S.mode === 'row' ? rowText(S.p) : S.mode === 'col' ? colText(S.g) : directionData.all;
  board.innerHTML = '';
  const h = mk('div', 'detail-title', board, t.title.zh, t.title.en); h.style.color = 'var(--chalk-yellow)';
  ['p1', 'p2', 'p3'].forEach(k => { if (t[k]) mk('p', '', board, t[k].zh, t[k].en); });
  board.style.borderColor = S.mode === 'col' ? 'var(--chalk-cyan)' : 'var(--chalk-yellow)';
  const n = NOTES[S.color]; note.hidden = !n; if (n) T(note, n.zh, n.en);
}
function paintButtons() {
  root.querySelectorAll('[data-mode]').forEach(b => { const on = b.dataset.mode === S.mode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  Object.keys(colorBtns).forEach(k => { colorBtns[k].classList.toggle('on', k === S.color); colorBtns[k].setAttribute('aria-pressed', k === S.color); });
  if (pickRow.dataset.for !== S.mode) {
    pickRow.dataset.for = S.mode; pickRow.innerHTML = ''; pickRow.hidden = S.mode === 'all';
    const chip = (v, z, e, set) => { const b = mk('button', 'pt3-chip', pickRow, z, e); b.dataset.v = v; b.addEventListener('click', () => { set(); closeCard(); apply(); }); };
    if (S.mode === 'row') { mk('span', 'pt3-lab', pickRow, '第幾週期：', 'Period:'); for (let p = 1; p <= 7; p++) chip(p, p, p, () => { S.p = p; }); }
    if (S.mode === 'col') { mk('span', 'pt3-lab', pickRow, '第幾族：', 'Group:'); chip(0, '1 和 17', '1 &amp; 17', () => { S.g = 0; }); for (let g = 1; g <= 18; g++) chip(g, g, g, () => { S.g = g; }); }
  }
  const cur = S.mode === 'row' ? S.p : S.g;
  pickRow.querySelectorAll('.pt3-chip').forEach(b => { const on = +b.dataset.v === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}

/* ═════════ 3D 場景 ═════════ */
const PX = 1.08, PY = 1.24, DEP = 0.42, BEV = 0.05, FACE = DEP + BEV * 2;
const colX = c => (c - 9.1) * PX, rowY = r => (r === 0 ? 5.66 : 6.0 - r * PY - (r > 7 ? 0.42 : 0));
const AC = 12, AR = 13, CW = 160, CH = 180;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), c1 = new THREE.Color(), ray = new THREE.Raycaster();
const ID = new THREE.Quaternion(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const CREAM = new THREE.Color('#fffaf0'), INK = new THREE.Color('#11261f'), DIM = new THREE.Color('#1c3d33');
let R = null, W = 0, H = 0;

/* 118 個元素＋2 個「57–71、89–103」佔位磚 */
const tiles = [];
for (let Z = 1; Z <= 118; Z++) tiles.push({ Z, ...place(Z) });
tiles.push({ ph: '57–71', p: 6, g: 3, r: 6, c: 3 }, { ph: '89–103', p: 7, g: 3, r: 7, c: 3 });
tiles.forEach(t => { t.x = colX(t.c); t.y = rowY(t.r); t.z = 0; t.v = 0; t.to = 0; t.wait = 0; t.col = new THREE.Color(); t.colT = new THREE.Color(); t.ink = new THREE.Color(); t.inkT = new THREE.Color(); t.glow = 0; t.glowT = 0; t.in = calm ? 1 : 0; });
/* 標號：18 個族、7 個週期、左上角「週期」 */
const heads = [];
for (let g = 1; g <= 18; g++) heads.push({ g, x: colX(g), y: g === 1 || g === 18 ? rowY(0) : rowY(g === 2 || g > 12 ? 2 : 4) + 0.9 });
for (let p = 1; p <= 7; p++) heads.push({ p, x: colX(0) - 0.16, y: rowY(p) });
heads.push({ corner: 1, x: colX(0) - 0.1, y: rowY(0) });

function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
/* 圓角立體磚：w、h 是含倒角的外框尺寸，背面在 z＝0 */
function slabGeo(w, h, d, r, b, hole) {
  const s = rrShape(w - b * 2, h - b * 2, r); if (hole) s.holes.push(new THREE.Path(rrShape(hole[0], hole[1], hole[2]).getPoints(6)));
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, b); return g;
}
const rrPath = (x, X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
function canvasTex(w, h, srgb = true) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, x: cv.getContext('2d'), t }; }
function fitFont(x, text, weight, size, max, fam) { do { x.font = `${weight} ${size}px ${fam}`; if (x.measureText(text).width <= max) break; size -= 2; } while (size > 8); return size; }

function paintAtlas() {
  const { x, cv, t } = R.atlas; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#fff';
  const en = isEn();
  const at = (i, f) => { x.save(); x.translate((i % AC) * CW, Math.floor(i / AC) * CH); x.beginPath(); x.rect(0, 0, CW, CH); x.clip(); f(); x.restore(); };
  x.textBaseline = 'middle';
  tiles.forEach((k, i) => at(i, () => {
    x.textAlign = 'center';
    if (k.ph) { const [a, b] = k.ph.split('–'); x.font = `700 50px ${MONO}`; x.fillText(a + '～', CW / 2, en ? 58 : 34); x.fillText(b, CW / 2, en ? 116 : 80); if (!en) { x.font = `700 52px ${FONT}`; x.fillText(k.p === 6 ? '鑭系' : '錒系', CW / 2, 138); } return; }
    const [s] = EL[k.Z], n = zhName(k.Z);
    x.textAlign = 'left'; x.font = `700 50px ${MONO}`; x.fillText(k.Z, 13, 27);
    x.textAlign = 'center';
    if (en) { x.font = `700 ${s.length > 1 ? 92 : 102}px ${FONT}`; x.fillText(s, CW / 2, 110); }
    else { x.font = `700 68px ${FONT}`; x.fillText(s, CW / 2, 84); x.font = `700 52px ${FONT}`; if (n) x.fillText(n, CW / 2, 140); }
  }));
  heads.forEach((h, i) => at(tiles.length + i, () => { x.textAlign = 'center'; if (h.corner) { fitFont(x, en ? 'Period' : '週期', 700, 58, 150, FONT); x.fillText(en ? 'Period' : '週期', CW / 2, CH / 2); } else { x.font = `700 72px ${MONO}`; x.fillText(h.g || h.p, CW / 2, CH / 2); } }));
  t.needsUpdate = true;
}
/* 表格上方凹谷裡的立體標題板：目前看的是什麼＋圖例 */
function paintPlaque() {
  const { x, cv, t } = R.plaque, w = cv.width, h = cv.height, u = w / R.plaqueW, px = u / Math.max(20, R.ppu || 45);   // px：畫面 1 CSS px 在貼圖上的大小
  x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
  const zs = S.mode === 'row' ? [START[S.p], START[S.p + 1] - 1] : null;
  const title = S.mode === 'row' ? tr(`第 ${S.p} 週期　${zs[0]} → ${zs[1]} 號`, `Period ${S.p}:  ${zs[0]} → ${zs[1]}`) : S.mode === 'col' ? (S.g ? tr(`第 ${S.g} 族　由上而下 ↓`, `Group ${S.g}  ↓`) : tr('第 1 族、第 17 族 ↓', 'Groups 1 and 17  ↓')) : tr('元素週期表', 'Periodic Table');
  const f = fitFont(x, title, 700, Math.round(Math.min(38, (R.ppu || 45) * 0.9) * px), w * 0.92, FONT);
  x.shadowColor = 'rgba(5,14,11,.8)'; x.shadowBlur = 10 * px; x.fillStyle = S.mode === 'col' ? '#8fe6ff' : '#ffe066'; x.fillText(title, w / 2, h * 0.2 + 4); x.shadowBlur = 0;
  const items = Object.values(COLORS[S.color]), fs = Math.round(Math.min(22, (R.ppu || 45) * 0.47) * px), sw = fs * 0.95, gap = fs * 0.9;
  x.font = `700 ${fs}px ${FONT}`; x.textAlign = 'left';
  const lines = [[]]; let lw = 0;
  items.forEach(it => { const iw = sw + fs * 0.35 + x.measureText(tr(it[1], it[2])).width; if (lw + iw > w * 0.96 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([it, iw]); lw += iw + gap; });
  const lh = fs * 1.5, y0 = h * 0.2 + f * 0.7 + (h * 0.8 - f * 0.7) / 2 - (lines.length - 1) * lh / 2;
  lines.forEach((ln, i) => { let X = (w - ln.reduce((a, b) => a + b[1], 0) - gap * (ln.length - 1)) / 2; const Y = y0 + i * lh; ln.forEach(([it, iw]) => { x.fillStyle = it[0]; rrPath(x, X, Y - sw / 2, sw, sw, sw * 0.22); x.fill(); x.lineWidth = Math.max(1, px * 1.5); x.strokeStyle = 'rgba(246,243,234,.7)'; x.stroke(); x.fillStyle = '#f6f3ea'; x.fillText(tr(it[1], it[2]), X + sw + fs * 0.35, Y + 2); X += iw + gap; }); });
  t.needsUpdate = true;
}
function stoneTex() {
  const { cv, x, t } = canvasTex(512, 512); x.fillStyle = '#8fa89c'; x.fillRect(0, 0, 512, 512);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { const g = 105 + rnd() * 95 | 0; x.fillStyle = `rgba(${g},${g + 14},${g + 6},${0.1 + rnd() * 0.2})`; const r = 0.6 + rnd() * 3; x.fillRect(rnd() * 512, rnd() * 512, r, r); }
  x.lineWidth = 1.2; for (let i = 0; i < 12; i++) { let a = rnd() * 512, b = rnd() * 512; x.strokeStyle = `rgba(214,232,222,${0.08 + rnd() * 0.14})`; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) { a += (rnd() - 0.4) * 60; b += (rnd() - 0.5) * 50; x.lineTo(a, b); } x.stroke(); }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function glowTex(square) {
  const { cv, x, t } = canvasTex(128, 128);
  if (square) { x.filter = 'none'; for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(255,255,255,${0.012 + 0.075 * Math.pow(i / 25, 2)})`; x.lineWidth = 52 - i * 2; rrPath(x, 27, 27, 74, 74, 14); x.stroke(); } }
  else { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  return t;
}

function init3D() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.3; renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  stage.insertBefore(renderer.domElement, stage.firstChild); renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  renderer.domElement.addEventListener('webglcontextrestored', () => { R.renderer.shadowMap.needsUpdate = true; wake(); });
  const scene = new THREE.Scene(), over = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 4, 90);
  R = { renderer, scene, over, cam };
  const es = new THREE.Scene(); es.background = new THREE.Color('#1b332b');
  const pan = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan('#fff1d0', 7, -5, 8, 3, 6, 2); pan('#8fe9ff', 3.5, 9, 2, 1, 1.6, 7); pan('#ffcf8a', 2.5, 0, -8, 3, 7, 2); pan('#fff6e0', 2.2, -9, 1, 1, 1.2, 6);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(es, 0.04).texture; pm.dispose();
  [scene, over].forEach(s => { s.environment = env; s.environmentIntensity = 0.8; });
  /* 背景 */
  { const { cv, x, t } = canvasTex(1024, 640); let g = x.createRadialGradient(512, 270, 30, 512, 320, 640); g.addColorStop(0, '#2c5c4c'); g.addColorStop(0.55, '#17332a'); g.addColorStop(1, '#0c1c17'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(255,236,180,${0.1 + rnd() * 0.45})`; x.beginPath(); x.arc(rnd() * 1024, rnd() * 640, 0.4 + rnd() * 1.1, 0, 7); x.fill(); } scene.background = t; }

  const key = new THREE.DirectionalLight('#fff6e6', 3.0); key.position.set(-7, 11, 17); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 2, far: 42 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 3; key.shadow.intensity = 0.62;
  const rim = new THREE.DirectionalLight('#6fd8ff', 0.8); rim.position.set(12, -3, 6);
  scene.add(key, rim, new THREE.HemisphereLight('#cfeee2', '#20332b', 0.55));
  const k2 = new THREE.DirectionalLight('#fff2dc', 2.6); k2.position.set(-6, 9, 14); const r2 = new THREE.DirectionalLight('#6fd8ff', 1.4); r2.position.set(9, -2, 3); over.add(k2, r2, new THREE.HemisphereLight('#cfeee2', '#20332b', 0.6));

  const tb = R.table = new THREE.Group(); tb.position.y = 0.2; scene.add(tb);
  const gold = R.gold = new THREE.MeshStandardMaterial({ color: '#ffd069', metalness: 0.8, roughness: 0.32 });
  /* 石板與金框 */
  const st = stoneTex(); st.repeat.set(0.11, 0.11);
  const slab = new THREE.Mesh(slabGeo(21.1, 12.75, 0.5, 0.5, 0.08), new THREE.MeshStandardMaterial({ color: '#2f5749', map: st, bumpMap: st, bumpScale: 1.2, roughness: 0.78, metalness: 0.05 })); slab.position.set(0, -0.2, -0.66); slab.receiveShadow = true; tb.add(slab);
  const fr = new THREE.Mesh(slabGeo(21.5, 13.15, 0.62, 0.6, 0.08, [20.9, 12.55, 0.5]), gold); fr.position.set(0, -0.2, -0.62); fr.castShadow = fr.receiveShadow = true; tb.add(fr);
  const studG = new THREE.SphereGeometry(0.2, 18, 12), studs = new THREE.InstancedMesh(studG, gold, 4); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b], i) => studs.setMatrixAt(i, m1.makeTranslation(a * 10.45, b * 6.27 - 0.2, 0.12))); tb.add(studs);
  /* 磚、字、光暈：各一次繪製 */
  const n = tiles.length, all = n + heads.length;
  const inst = (g, m, k) => { const o = new THREE.InstancedMesh(g, m, k); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < k; i++) { o.setMatrixAt(i, ZERO); o.setColorAt(i, CREAM); } o.instanceColor.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; tb.add(o); return o; };
  R.geo = slabGeo(1, 1.16, DEP, 0.13, BEV);
  R.body = inst(R.geo, new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.12, roughness: 0.34 }), n); R.body.castShadow = R.body.receiveShadow = true;
  R.atlas = canvasTex(AC * CW, AR * CH); 
  const pg = new THREE.PlaneGeometry(1, 1.125), off = new Float32Array(all * 2); for (let i = 0; i < all; i++) { off[i * 2] = (i % AC) / AC; off[i * 2 + 1] = 1 - (Math.floor(i / AC) + 1) / AR; }
  pg.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2));
  const im = new THREE.MeshBasicMaterial({ map: R.atlas.t, transparent: true, depthWrite: false, toneMapped: false });
  im.onBeforeCompile = s => { s.vertexShader = 'attribute vec2 aOff;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = uv * vec2(${(1 / AC).toFixed(6)}, ${(1 / AR).toFixed(6)}) + aOff;`); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map, vMapUv).a;'); };
  R.ink = inst(pg, im, all); R.ink.renderOrder = 3;
  R.halo = inst(new THREE.PlaneGeometry(1.95, 2.2), new THREE.MeshBasicMaterial({ map: glowTex(true), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), n); R.halo.renderOrder = 1;
  heads.forEach((h, i) => { R.ink.setMatrixAt(n + i, m1.makeTranslation(h.x, h.y, 0.03)); });
  /* 標題板 */
  R.plaqueW = 10.3; R.plaque = canvasTex(1236, 396);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(10.3, 3.3), new THREE.MeshBasicMaterial({ map: R.plaque.t, transparent: true, depthWrite: false, toneMapped: false })); pl.position.set(colX(7.5), 4.15, 0.05); pl.renderOrder = 2; tb.add(pl);
  /* 鑭系、錒系連到佔位磚的金線 */
  const strip = (x, y, w, h, m = gold, z = 0.04, d = 0.08) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  tb.add(strip((colX(3) + colX(17)) / 2, (rowY(7) + rowY(8)) / 2, colX(17) - colX(3) + 1, 0.05));
  /* 階梯線：硼左側 → 砈下方 */
  R.stairM = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb400', emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.3 });
  R.stair = new THREE.Group(); tb.add(R.stair);
  const th = 0.11, zc = 0.42; for (let r = 2; r <= 6; r++) { const c = r + 11, X = colX(c) - PX / 2, Y = rowY(r) - PY / 2; R.stair.add(strip(X, rowY(r), th, PY + th, R.stairM, zc, 0.95), strip(colX(c), Y, PX + th, th, R.stairM, zc, 0.95)); }
  R.stair.visible = false;

  /* —— 大卡所在的前景 —— */
  R.veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#0c1c17', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); R.veil.position.z = 1; over.add(R.veil);
  R.card = new THREE.Group(); over.add(R.card);
  R.cardM = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.35, roughness: 0.3 });
  R.card.add(new THREE.Mesh(slabGeo(0.8, 1, 0.05, 0.05, 0.014), R.cardM));
  R.face = canvasTex(896, 1120); R.back = canvasTex(448, 560);
  const plane = (tx, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.768, 0.96), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.6 })); m.position.z = z; m.rotation.y = ry; R.card.add(m); return m; };
  plane(R.face.t, 0.081, 0); plane(R.back.t, -0.003, Math.PI);
  R.aura = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.95), new THREE.MeshBasicMaterial({ map: glowTex(true), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.8 })); R.aura.position.z = -0.03; R.card.add(R.aura);
  R.card.visible = false;
  /* 波耳模型 */
  const B = R.bohr = new THREE.Group(); over.add(B); B.visible = false; R.spin = new THREE.Group(); B.add(R.spin);
  R.ringM = new THREE.MeshStandardMaterial({ color: '#8fd8ee', metalness: 0.3, roughness: 0.4, transparent: true, opacity: 0.6 });
  R.ringOut = new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffc400', emissiveIntensity: 0.9, roughness: 0.4 });
  R.eM = new THREE.MeshStandardMaterial({ color: '#4dd2ff', roughness: 0.22, emissive: '#0f6f9a', emissiveIntensity: 0.55 });
  R.eOut = new THREE.MeshStandardMaterial({ color: '#7fe2ff', roughness: 0.18, emissive: '#25b4ea', emissiveIntensity: 0.9 });
  R.haloM = new THREE.SpriteMaterial({ map: glowTex(false), color: '#ffd23f', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  R.nuc = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), new THREE.MeshStandardMaterial({ color: '#ff8040', roughness: 0.3, emissive: '#a33c0c', emissiveIntensity: 0.45 })); B.add(R.nuc);
  R.nucT = canvasTex(256, 128); R.nucL = new THREE.Sprite(new THREE.SpriteMaterial({ map: R.nucT.t, transparent: true, depthTest: false, toneMapped: false })); R.nucL.scale.set(0.36, 0.18, 1); R.nucL.renderOrder = 9; B.add(R.nucL);
  R.eGeo = new THREE.SphereGeometry(1, 24, 16);
  /* 亮片 */
  const N = 70; R.sp = { p: new Float32Array(N * 3), v: [], life: 0 }; const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(R.sp.p, 3));
  R.sp.m = new THREE.Points(sg, new THREE.PointsMaterial({ map: glowTex(false), color: '#ffe066', size: 0.34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); R.sp.m.frustumCulled = false; R.sp.m.visible = false; over.add(R.sp.m);
  paintAtlas();
}
function resize() {
  if (!R) return; const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;   // clientWidth 是 CSS px，不受電視模式 zoom 影響
  const pr = Math.min(2, (window.devicePixelRatio || 1) * zoomOf()); if (w === W && h === H && pr === R.pr) return;
  W = w; H = h; R.pr = pr; R.renderer.setPixelRatio(pr); R.renderer.setSize(w, h, false);
  R.ppu = Math.min(w / 21.9, h / 13.5); const tn = Math.tan(R.cam.fov * Math.PI / 360); R.D = h / (2 * tn * R.ppu);
  R.cam.aspect = w / h; R.cam.position.set(0, 0, R.D); R.cam.lookAt(0, 0, 0); R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld();
  R.cz = 6; R.ppc = h / (2 * tn * (R.D - R.cz)); layoutCard(); paintPlaque(); R.renderer.shadowMap.needsUpdate = true; dirty = true;
}

/* ═════════ 塗色、抬起 ═════════ */
const lum = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const isOn = t => (S.mode === 'row' ? t.p === S.p : S.mode === 'col' ? (S.g ? t.g === S.g : t.g === 1 || t.g === 17) : true);
function apply(first) {
  paintButtons(); paintBoard(); if (!R) return;
  const focus = S.mode !== 'all';
  tiles.forEach(t => {
    const on = isOn(t), k = CLS[S.color]; t.on = focus && on;
    t.colT.set(t.ph ? '#2b4d42' : COLORS[S.color][k(t.Z)][0]);
    t.inkT.copy(lum(t.colT) > 0.2 ? INK : CREAM);
    if (focus && !on) { t.colT.lerp(DIM, 0.8); t.inkT.set('#7f988e'); }
    if (S.color === 'state' && !focus && t.Z) t.to = { gas: 0.45, liquid: 0.62, solid: 0, unk: 0 }[stateOf(t.Z)];
    else if (focus) t.to = on ? 1.05 : 0;
    else t.to = S.color === 'fam' && t.Z && t.g && (t.g < 3 || t.g > 12) ? 0.3 : 0;      // A 族隆起、B 族凹下
    if (t.ph && S.mode === 'col' && on) t.to = 1.05;
    t.seq = S.mode === 'row' ? (t.ph ? 2 : t.Z ? t.Z - START[t.p] : 0) * Math.min(1, 9 / (START[t.p + 1] - START[t.p])) : t.r;
    t.wait = first || !focus ? 0 : on ? 0.12 + t.seq * 0.08 : 0; t.glowT = t.on ? 1 : (S.color === 'state' && !focus && t.Z && stateOf(t.Z) === 'liquid' ? 0.9 : 0);
    if (!focus) t.glowC = '#6fa8ff'; else t.glowC = S.mode === 'row' ? '#ffd23f' : '#4dd2ff';
  });
  heads.forEach((h, i) => { const hot = (S.mode === 'row' && h.p === S.p) || (S.mode === 'col' && h.g && (S.g ? h.g === S.g : h.g === 1 || h.g === 17)); R.ink.setColorAt(tiles.length + i, c1.set(hot ? (S.mode === 'row' ? '#ffe066' : '#6fdcff') : h.corner ? '#a3b8b0' : '#cfe0d8')); });
  R.stair.visible = S.color === 'kind'; paintPlaque(); hopT = -1.4; settle = 0; wake();
}

/* ═════════ 元素大卡 ═════════ */
let card = null;                       // {Z, i, k:0~1, dir, t}
const KIND = { metal: ['金屬', 'Metal'], non: ['非金屬', 'Non-metal'], noble: ['非金屬（鈍氣）', 'Non-metal (noble gas)'], unk: ['還沒確定', 'Not established'] };
const STATE = { solid: ['固態', 'Solid'], liquid: ['液態', 'Liquid'], gas: ['氣態', 'Gas'], unk: ['未知（還沒實測）', 'Unknown (not measured)'] };
function factsOf(Z) {
  const { p, g } = place(Z);
  return [[tr('原子量', 'Atomic weight'), WT[Z]], [tr('位置', 'Position'), g ? tr(`第 ${p} 週期・第 ${g} 族`, `Period ${p}, Group ${g}`) : tr(`第 ${p} 週期・${p === 6 ? '鑭系' : '錒系'}`, `Period ${p}, ${p === 6 ? 'lanthanide' : 'actinide'}`)], [tr('分類', 'Type'), tr(...KIND[kindOf(Z)])], [tr('常溫', 'At 25 °C'), tr(...STATE[stateOf(Z)])]];
}
function paintCard() {
  if (!card || !R) return; const Z = card.Z, { x, cv, t } = R.face, w = cv.width, h = cv.height, col = COLORS[S.color][CLS[S.color](Z)][0], hi = '#' + c1.set(col).lerp(CREAM, lum(c1) > 0.2 ? 0.25 : 0.55).getHexString();
  R.cardM.color.set(col); R.aura.material.color.set(col);
  x.clearRect(0, 0, w, h); rrPath(x, 0, 0, w, h, 50); const g = x.createLinearGradient(0, 0, w * 0.5, h); g.addColorStop(0, '#' + c1.set(col).lerp(INK, 0.72).getHexString()); g.addColorStop(0.55, '#17332a'); g.addColorStop(1, '#11261f'); x.fillStyle = g; x.fill();
  const rg = x.createRadialGradient(w / 2, 330, 20, w / 2, 330, 420); rg.addColorStop(0, col + '66'); rg.addColorStop(1, col + '00'); x.fillStyle = rg; x.fill();
  x.lineWidth = 6; x.strokeStyle = '#e8b548'; rrPath(x, 18, 18, w - 36, h - 36, 38); x.stroke();
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#ffe066'; x.font = `700 118px ${MONO}`; x.fillText(Z, 58, 108); const nw = x.measureText(Z).width;
  x.font = `700 50px ${FONT}`; x.fillStyle = '#a3b8b0'; x.fillText(tr('原子序', 'Atomic number'), 58 + nw + 26, 120);
  const nm = zhName(Z), alt = PARTS[EL[Z][1]];
  x.textAlign = 'center'; x.fillStyle = hi; x.shadowColor = 'rgba(5,14,11,.7)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.font = `700 330px ${FONT}`; x.fillText(EL[Z][0], w / 2, 318); x.shadowBlur = 0; x.shadowOffsetY = 0;
  /* 中英名並列 */
  x.fillStyle = '#f6f3ea'; const zt = nm || `（${alt}）`; let fz = 116; x.font = `700 ${fz}px ${FONT}`; let zw = x.measureText(zt).width; if (!nm) { fz = 70; x.font = `700 ${fz}px ${FONT}`; zw = x.measureText(zt).width; }
  let fe = 72; x.font = `700 ${fe}px ${FONT}`; const room = w - 120 - zw - 34; while (x.measureText(EL[Z][2]).width > room && fe > 46) { fe -= 2; x.font = `700 ${fe}px ${FONT}`; } const ew = x.measureText(EL[Z][2]).width, X0 = (w - zw - 34 - ew) / 2;
  x.textAlign = 'left'; x.fillStyle = '#d5e4dc'; x.fillText(EL[Z][2], X0 + zw + 34, 566); x.fillStyle = '#fffaf0'; x.font = `700 ${fz}px ${FONT}`; x.fillText(zt, X0, 556);
  x.fillStyle = '#e8b548'; x.fillRect(60, 640, w - 120, 4);
  const br = WT[Z][0] === '[', F = factsOf(Z), step = br ? 88 : 104, y0 = br ? 700 : 712;
  F.forEach(([a, b], i) => { const y = y0 + i * step; x.fillStyle = '#a3b8b0'; x.textAlign = 'left'; x.font = `500 52px ${FONT}`; x.fillText(a, 66, y); const aw = x.measureText(a).width; x.fillStyle = i ? '#fffaf0' : '#ffb37f'; x.textAlign = 'right'; fitFont(x, b, 700, i ? 56 : 66, w - 132 - aw - 24, i ? FONT : MONO); x.fillText(b, w - 66, y); if (i < 3) { x.fillStyle = 'rgba(246,243,234,.16)'; x.fillRect(66, y + step / 2, w - 132, 2); } });
  if (br) { const s = tr('[ ] 是一種同位素的質量數', '[ ] = mass number of one isotope'); x.fillStyle = '#ffb37f'; x.textAlign = 'center'; fitFont(x, s, 500, 48, w - 120, FONT); x.fillText(s, w / 2, 1048); }
  t.needsUpdate = true;
  { const { x: b, cv: c, t: bt } = R.back; b.clearRect(0, 0, c.width, c.height); rrPath(b, 0, 0, c.width, c.height, 25); b.fillStyle = '#17332a'; b.fill(); b.strokeStyle = '#e8b548'; b.lineWidth = 4; rrPath(b, 14, 14, c.width - 28, c.height - 28, 18); b.stroke(); b.lineWidth = 3; [60, 100, 140, 180].forEach(r => { b.beginPath(); b.ellipse(c.width / 2, c.height / 2, r, r * 0.42, r, 0, 7); b.stroke(); }); b.fillStyle = '#ff8040'; b.beginPath(); b.arc(c.width / 2, c.height / 2, 24, 0, 7); b.fill(); bt.needsUpdate = true; }
  const sh = shellsOf(Z), o = sh[sh.length - 1], full = Z === 2 || o === 8;
  if (Z <= 20) T(bohrCap, `<span class="n">${sh.slice(0, -1).map(k => k + ', ').join('')}<i>${o}</i></span>最外層 <b>${o} 個電子</b>${full ? '，很安定' : '（黃色那一圈）'}<small>示意圖，大小和距離不照比例</small>`, `<span class="n">${sh.slice(0, -1).map(k => k + ', ').join('')}<i>${o}</i></span><b>${o} outer electron${o > 1 ? 's' : ''}</b>${full ? ', very stable' : ' (yellow ring)'}<small>Schematic, not to scale</small>`);
  live.textContent = `${EL[Z][0]} ${tr(EL[Z][1], EL[Z][2])}。` + F.map(f => f.join(' ')).join('，') + (Z <= 20 ? '。' + bohrCap.textContent : '');
}
function buildBohr(Z) {
  R.spin.children.slice().forEach(g => { g.traverse(o => { if (o.isMesh && o.geometry !== R.eGeo) o.geometry.dispose(); }); R.spin.remove(g); });
  const sh = shellsOf(Z);
  sh.forEach((n, i) => { const out = i === sh.length - 1, r = 0.4 + i * 0.2, g = new THREE.Group(); g.userData.w = (0.55 - i * 0.09);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, out ? 0.0095 : 0.006, 10, 128), out ? R.ringOut : R.ringM); g.add(ring);
    for (let k = 0; k < n; k++) { const a = Math.PI / 2 + k / n * Math.PI * 2, e = new THREE.Mesh(R.eGeo, out ? R.eOut : R.eM); e.scale.setScalar(out ? 0.052 : 0.038); e.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); g.add(e); if (out) { const s = new THREE.Sprite(R.haloM); s.scale.setScalar(0.24); s.position.copy(e.position); g.add(s); } }
    R.spin.add(g); });
  const { x, cv, t } = R.nucT; x.clearRect(0, 0, 256, 128); x.fillStyle = '#fffaf0'; x.strokeStyle = '#5a2008'; x.lineWidth = 12; x.lineJoin = 'round'; x.font = `700 92px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('+' + Z, 128, 68); x.fillText('+' + Z, 128, 68); t.needsUpdate = true;
}
function layoutCard() {
  if (!R || !card) return; const pair = card.Z <= 20, u = 1 / R.ppc;
  const ch = Math.min(H - 44, pair ? (W * 0.52 - 24) / 0.8 : W * 0.9 / 0.8), cw = ch * 0.8;
  card.s = ch * u; card.x = pair ? (-W / 2 + 22 + cw / 2 + Math.max(0, (W - cw - H) * 0.12)) * u : 0; 
  if (pair) { const l = W / 2 + card.x / u + cw / 2, mid = (l + W) / 2, rw = W - l, top = 18, bot = 206, r = Math.min(rw / 2 - 16, (H - top - bot) / 2 / 0.86); card.bs = r * u; R.bohr.position.set((mid - W / 2) * u, (H / 2 - top - (H - top - bot) / 2) * u, R.cz); bohrCap.style.left = l + 8 + 'px'; bohrCap.style.width = rw - 16 + 'px'; }
}
function openCard(i) {
  const Z = tiles[i].Z; if (!Z || (card && card.dir > 0)) return; if (card) endCard();
  card = { Z, i, k: 0, dir: 1, yaw: 0, pit: 0, burst: false }; rotBack(); buildBohr(Z); layoutCard(); paintCard(); bq.setFromEuler(new THREE.Euler(-0.62, 0.34, 0));
  wrap.classList.add('open'); wrap.scrollLeft = 0; R.card.visible = true; closeBtn.hidden = false; bohrCap.hidden = Z > 20; bohrCap.style.opacity = 0; wake();
}
function closeCard() { if (card && card.dir > 0) { card.dir = -1; closeBtn.hidden = true; bohrCap.hidden = true; live.textContent = ''; wake(); } }
function endCard() { wrap.classList.remove('open'); card = null; R.card.visible = R.bohr.visible = false; R.veil.material.opacity = 0; closeBtn.hidden = true; bohrCap.hidden = true; frontBtn.hidden = !turned(); dirty = true; }
const bq = new THREE.Quaternion();
const ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
function updateCard(dt) {
  const c = card, wasFlying = c.k < 1; c.k = clamp(c.k + c.dir * dt / (calm ? 0.25 : 0.95), 0, 1);
  const t = tiles[c.i], e = ease(c.k);
  v1.set(t.x, t.y, t.z).applyMatrix4(R.table.matrixWorld); v2.set(c.x, 0, R.cz);
  R.card.position.lerpVectors(v1, v2, e); R.card.position.y += Math.sin(e * Math.PI) * 1.6; R.card.position.z += Math.sin(e * Math.PI) * 2;
  R.card.scale.setScalar(THREE.MathUtils.lerp(1.16, c.s, e));
  if (!drag) { c.yaw *= Math.exp(-dt * 3); c.pit *= Math.exp(-dt * 3); }
  clock += dt; const sway = c.k === 1 && !calm ? 1 : 0;
  R.card.rotation.set(c.pit + sway * Math.sin(clock * 0.9) * 0.03, (calm ? 0 : (1 - e) * -Math.PI * 2) + (sway ? Math.sin(clock * 0.7) * 0.07 : 0) + c.yaw + (c.Z <= 20 ? 0.1 * e : 0), 0);
  R.aura.material.opacity = 0.4 * e; R.veil.material.opacity = 0.93 * e;
  const b = c.Z <= 20 && c.k > 0.72; R.bohr.visible = b;
  if (b) { const q = clamp((c.k - 0.72) / 0.28, 0, 1); R.bohr.scale.setScalar(c.bs * (0.3 + 0.7 * q)); R.spin.quaternion.copy(bq); R.spin.children.forEach(g => { g.rotation.z += dt * g.userData.w * (calm ? 0 : 1); }); const s = 0.22 + 0.045 * Math.sin(clock * 3.4); R.spin.children[R.spin.children.length - 1].children.forEach(o => { if (o.isSprite) o.scale.setScalar(s); }); bohrCap.style.opacity = q; }
  if (c.k === 1 && wasFlying && !calm) { const sp = R.sp; sp.life = 1; sp.v = []; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, w = c.s * 0.4, h = c.s * 0.5, f = Math.max(Math.abs(Math.cos(a)) , Math.abs(Math.sin(a))); sp.p.set([c.x + Math.cos(a) / f * w, Math.sin(a) / f * h, R.cz + 0.1], i * 3); const k = 1.2 + Math.random() * 2.6; sp.v.push([Math.cos(a) * k, Math.sin(a) * k + 0.8, Math.random() * 1.5]); } sp.m.visible = true; }
  if (c.k === 0 && c.dir < 0) endCard();
}

/* ═════════ 主迴圈：只有一個 requestAnimationFrame，看不到或畫面靜止就停 ═════════ */
let raf = 0, last = 0, hold = false, dead = false, dirty = true, inView = true, settle = 0, hopT = 0, clock = 0, drag = null, intro = 0;
const HOME = { yaw: 0, pit: 0.16 }, rot = { yaw: 0, pit: 0.16, ty: 0, tp: 0.16 };
const panel = root.closest('.panel') || root;
const visible = () => !document.hidden && panel.classList.contains('active') && inView;
const turned = () => Math.abs(rot.ty - HOME.yaw) + Math.abs(rot.tp - HOME.pit) > 0.03;
function rotBack() { rot.ty = HOME.yaw; rot.tp = HOME.pit; frontBtn.hidden = true; }
function update(dt) {
  let moving = false, shadow = false; intro += dt; hopT += dt;
  const f = 1 - Math.exp(-dt * 10);
  if (Math.abs(rot.ty - rot.yaw) + Math.abs(rot.tp - rot.pit) > 0.0004) { rot.yaw += (rot.ty - rot.yaw) * f; rot.pit += (rot.tp - rot.pit) * f; moving = shadow = true; }
  R.table.rotation.set(rot.pit, rot.yaw, 0); R.table.scale.setScalar(1 - 0.33 * Math.abs(Math.sin(rot.yaw)) - 0.12 * Math.abs(Math.sin(rot.pit - HOME.pit)));   // 轉開時退後一點，近的那一邊才不會超出畫面
  R.table.updateMatrixWorld();
  const hopping = S.mode !== 'all' && !calm; if (hopT > 3.6) hopT = 0;
  tiles.forEach((t, i) => {
    const d = (Math.abs(t.x) * 0.05 + (6 - t.y) * 0.045); if (t.in < 1) { t.in = clamp((intro - d) / 0.55, 0, 1); moving = shadow = true; }
    if (t.wait > 0) { t.wait -= dt; moving = true; } else {
      const a = (t.to - t.z) * 150 - t.v * 15; t.v += a * dt; t.z += t.v * dt; if (Math.abs(t.v) > 0.004 || Math.abs(t.to - t.z) > 0.002) moving = shadow = true; else { t.z = t.to; t.v = 0; }
      t.col.lerp(t.colT, f); t.ink.lerp(t.inkT, f); t.glow += (t.glowT - t.glow) * f; }
    let hop = 0; if (hopping && t.on && hopT > 0) { const u = (hopT - t.seq * 0.16) / 0.2; hop = Math.exp(-u * u); if (hop > 0.01) shadow = true; }
    const gone = card && card.i === i, e = 1 - Math.pow(1 - t.in, 3), s = gone ? 0 : e;
    const z = t.z + hop * 0.38 + (1 - e) * 7;
    m1.makeScale(s, s, s).setPosition(t.x, t.y, z); R.body.setMatrixAt(i, m1);
    m1.setPosition(t.x, t.y, z + FACE * s + 0.006); R.ink.setMatrixAt(i, m1);
    R.body.setColorAt(i, c1.copy(t.col).multiplyScalar(1 + hop * 0.35)); R.ink.setColorAt(i, t.ink);
    m1.makeScale(s, s, s).setPosition(t.x, t.y, Math.max(0.03, z - 0.04)); R.halo.setMatrixAt(i, t.glow > 0.02 ? m1 : ZERO); R.halo.setColorAt(i, c1.set(t.glowC || '#ffd23f').multiplyScalar(t.glow * (0.8 + hop * 0.8)));
  });
  [R.body, R.ink, R.halo].forEach(o => { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; });
  if (card) { updateCard(dt); moving = true; }
  if (R.sp.life > 0) { const sp = R.sp; sp.life -= dt; for (let i = 0; i < 70; i++) { sp.p[i * 3] += sp.v[i][0] * dt; sp.p[i * 3 + 1] += (sp.v[i][1] -= dt * 2.2) * dt; sp.p[i * 3 + 2] += sp.v[i][2] * dt; } sp.m.geometry.attributes.position.needsUpdate = true; sp.m.material.opacity = clamp(sp.life, 0, 1); sp.m.visible = sp.life > 0; moving = true; }
  if (shadow || dirty) R.renderer.shadowMap.needsUpdate = true;
  settle = moving || dirty ? 0 : settle + dt; dirty = false;
  return hopping || settle < 0.8;
}
function draw() { const r = R.renderer; r.clear(); r.render(R.scene, R.cam); if (card || R.sp.m.visible) { r.clearDepth(); r.render(R.over, R.cam); } }
function frame(now) { raf = 0; if (!R || hold || !visible()) return; const dt = Math.min(1 / 30, (now - last) / 1000 || 0.016); last = now; const go = update(dt); draw(); if (go) raf = requestAnimationFrame(frame); }
function wake() {
  if (dead) return; if (!visible()) { if (raf) { cancelAnimationFrame(raf); raf = 0; } return; }
  if (!R) { try { init3D(); } catch (e) { dead = true; R = null; console.warn('[立體週期表] WebGL', e); mk('div', 'pt3-err', stage, '這台裝置無法顯示 3D 畫面，請換一台裝置或更新瀏覽器。', 'This device cannot show the 3-D table. Please try another device or update the browser.'); return; } resize(); apply(true); tiles.forEach(t => { t.col.copy(t.colT); t.ink.copy(t.inkT); t.z = t.to; }); return; }
  resize(); if (!raf && !hold) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
function relang() { if (R) { paintAtlas(); paintPlaque(); paintCard(); dirty = true; settle = 0; wake(); } }
if ('ResizeObserver' in window) new ResizeObserver(() => { settle = 0; wake(); }).observe(stage);
if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[es.length - 1].isIntersecting; settle = 0; wake(); }, { rootMargin: '80px' }).observe(stage);
window.addEventListener('resize', () => { settle = 0; wake(); }); window.addEventListener('pb:tab', () => { settle = 0; dirty = true; wake(); }); document.addEventListener('visibilitychange', () => { settle = 0; wake(); }); window.addEventListener('pb:lang', relang);
if (document.fonts) { Promise.all([document.fonts.load(`700 40px 'Noto Sans TC'`, '氫週期'), document.fonts.load(`700 40px 'JetBrains Mono'`, '0123')]).then(relang, () => {}); document.fonts.ready.then(relang); }

/* ═════════ 操作 ═════════ */
function hit(cx, cy) {
  const b = stage.getBoundingClientRect(); v1.set((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2, 0); ray.setFromCamera(v1, R.cam); R.table.updateMatrixWorld();
  R.body.boundingSphere = R.ink.boundingSphere = null;
  const a = ray.intersectObject(R.body, false)[0]; if (a) return { tile: a.instanceId };
  const h = ray.intersectObject(R.ink, false).find(q => q.instanceId >= tiles.length); return h ? { head: heads[h.instanceId - tiles.length] } : null;
}
function tap(cx, cy) {
  if (!R) return; if (card) { closeCard(); return; }
  const h = hit(cx, cy); if (!h) return;
  if (h.head) { if (h.head.p) { S.mode = 'row'; S.p = h.head.p; } else if (h.head.g) { S.mode = 'col'; S.g = h.head.g; } else return; apply(); return; }
  const t = tiles[h.tile]; if (t.ph) { S.mode = 'row'; S.p = t.p; apply(); return; }
  openCard(h.tile);
}
root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.mode; closeCard(); apply(); }));
closeBtn.addEventListener('click', closeCard); frontBtn.addEventListener('click', () => { rotBack(); settle = 0; wake(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && card) closeCard(); });
stage.addEventListener('pointerdown', e => { if (e.target.closest('button') || !e.isPrimary || e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now() }; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* 舊瀏覽器 */ } });
stage.addEventListener('pointermove', e => {
  if (!drag || !R || e.pointerId !== drag.id) return; const z = zoomOf(), dx = (e.clientX - drag.x) / z, dy = (e.clientY - drag.y) / z; drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy); if (drag.d < 8) return;
  if (card) { if (card.k === 1) { card.yaw = clamp(card.yaw + dx * 0.006, -0.9, 0.9); card.pit = clamp(card.pit + dy * 0.006, -0.6, 0.6); bq.premultiply(q1.setFromAxisAngle(v1.set(0, 1, 0), dx * 0.008)).premultiply(q1.setFromAxisAngle(v1.set(1, 0, 0), dy * 0.008)).normalize(); } }
  else { rot.ty = clamp(rot.ty + dx * 0.005, -1.15, 1.15); rot.tp = clamp(rot.tp + dy * 0.005, -0.75, 0.85); frontBtn.hidden = !turned(); }
  settle = 0; wake();
});
stage.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.d < 8 && performance.now() - d.t < 700) tap(e.clientX, e.clientY); });
['pointercancel', 'lostpointercapture'].forEach(n => stage.addEventListener(n, () => { drag = null; }));

apply(); wake();
/* 測試用掛勾：hold 停住畫面迴圈、adv 手動推進時間、shot 畫一張 */
window.__pt3 = {
  S, tiles, WT, place, kindOf, stateOf, shellsOf, noGlyph, rot, apply, open: Z => openCard(Z - 1), close: closeCard, get card() { return card; }, get running() { return !!raf; }, get ppu() { return R && R.ppu; }, get info() { return R && { ...R.renderer.info.render, w: W, h: H, pr: R.pr, ppc: R.ppc }; },
  hold(b) { hold = b; if (!b) wake(); }, adv(sec, h = 1 / 30) { let go; for (let t = 0; t < sec; t += h) go = update(h); return go; }, shot() { draw(); return R.renderer.domElement.width; },
  at(i) { const t = tiles[i]; v1.set(t.x, t.y, t.z + FACE).applyMatrix4(R.table.matrixWorld).project(R.cam); const b = stage.getBoundingClientRect(); return [b.left + (v1.x + 1) / 2 * b.width, b.top + (1 - v1.y) / 2 * b.height]; }
};
}
