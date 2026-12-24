/* atomics_1 第二分頁「煉丹家密語」：看隱名和歐洲煉金符號猜元素，點卡片揭曉。2026-12-24。
 * 中國隱名取自唐代梅彪《石藥爾雅》卷上「釋諸藥隱名」（原文的「元」是避諱字，即「玄」）；鉛的「金公」另見後世丹經通稱。
 * 鐵、錫沒有查到可靠的隱名原文，留白不編造。歐洲符號是七種「行星金屬」的傳統配對，硫是煉金術的硫符號。 */
(() => {
  'use strict';
  const panel = document.querySelectorAll('.panel')[1]; if (!panel) return;
  const P = (zh, en) => [zh, en];
  const en = () => document.documentElement.lang === 'en' || document.body.classList.contains('lang-en');
  /* 手刻符號：100×100 的線條圖 */
  const G = {
    sun: '<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="4" class="dot"/>',
    moon: '<path d="M62 18 A34 34 0 1 0 62 82 A44 44 0 0 1 62 18 Z"/>',
    mercury: '<path d="M32 10 C34 30 66 30 68 10"/><circle cx="50" cy="42" r="18"/><path d="M50 60 V92 M36 76 H64"/>',
    venus: '<circle cx="50" cy="34" r="22"/><path d="M50 56 V92 M34 74 H66"/>',
    mars: '<circle cx="42" cy="58" r="24"/><path d="M59 41 L82 18 M62 17 H83 V38"/>',
    jupiter: '<path d="M22 30 C26 8 58 12 50 36 C44 52 30 62 22 68 H82 M66 30 V92"/>',
    saturn: '<path d="M32 10 V72 M18 24 H48 M32 46 C46 28 74 34 68 56 C64 70 52 74 62 86 C68 93 76 88 78 82"/>',
    sulfur: '<path d="M50 8 L78 56 H22 Z"/><path d="M50 56 V94 M32 76 H68"/>',
  };
  const CARDS = [
    { g: 'sun', sym: 'Au', name: P('金', 'Gold'), sky: P('太陽', 'the Sun'), code: P('庚辛・天真・東南陽日', '“Geng-Xin”, “Heavenly Truth”, “Sun of the South-East”'), note: P('不容易生鏽，古人把它和太陽配在一起。', 'It hardly tarnishes; alchemists paired it with the Sun.') },
    { g: 'moon', sym: 'Ag', name: P('銀', 'Silver'), sky: P('月亮', 'the Moon'), code: P('山凝・西北墮月', '“Mountain Frost”, “Moon Fallen in the North-West”'), note: P('銀白色像月光。銀是導電性最好的金屬。', 'White like moonlight. Silver conducts electricity best of all metals.') },
    { g: 'mercury', sym: 'Hg', name: P('汞（水銀）', 'Mercury'), sky: P('水星', 'the planet Mercury'), code: P('河上姹女・長生子・玄明龍膏', '“Maiden on the River”, “Child of Long Life”, “Dark Bright Dragon Cream”'), note: P('常溫下唯一的液態金屬。蒸氣有毒，不可接觸。', 'The only metal that is liquid at room temperature. Its vapour is poisonous.') },
    { g: 'venus', sym: 'Cu', name: P('銅', 'Copper'), sky: P('金星', 'Venus'), code: P('丹陽・赤銅', '“Cinnabar Sun”, “Red Copper”'), note: P('紅色的金屬，電線最常用它。', 'A red metal, the usual choice for electric wires.') },
    { g: 'mars', sym: 'Fe', name: P('鐵', 'Iron'), sky: P('火星', 'Mars'), code: null, note: P('火星的土壤偏紅，正是因為含有鐵的氧化物。', 'Mars looks red because its soil holds iron oxides.') },
    { g: 'jupiter', sym: 'Sn', name: P('錫', 'Tin'), sky: P('木星', 'Jupiter'), code: null, note: P('熔點低，常用來做銲錫。', 'It melts easily and is used in solder.') },
    { g: 'saturn', sym: 'Pb', name: P('鉛', 'Lead'), sky: P('土星', 'Saturn'), code: P('金公', '“Lord Metal”'), note: P('又重又軟。鉛有毒。', 'Heavy and soft. Lead is poisonous.') },
    { g: 'sulfur', sym: 'S', name: P('硫', 'Sulfur'), sky: null, code: P('黃英・石亭脂・山不住', '“Yellow Bloom”, “Stone Resin”, “Cannot Stay in the Mountain”'), note: P('黃色固體，是非金屬元素。', 'A yellow solid and a non-metal.') },
    { g: null, sym: 'HgS', name: P('硫化汞（丹砂）', 'Mercury sulfide (cinnabar)'), sky: null, code: P('日精・赤帝髓・朱雀', '“Essence of the Sun”, “Marrow of the Red Emperor”, “Vermilion Bird”'), note: P('陷阱題！它由汞和硫兩種元素組成，是<b>化合物</b>，不是元素。', 'A trick card! It is made of mercury and sulfur: a <b>compound</b>, not an element.'), trap: true },
  ];
  const style = document.createElement('style');
  style.textContent = `.alc{margin-top:24px;border:2px solid var(--chalk-yellow);border-radius:16px;background:rgba(9,20,16,.4);padding:18px 20px}
.alc h3{margin:0 0 6px;font-size:28px;color:var(--chalk-yellow)}.alc>p{font-size:22px;margin:6px 0 14px}
.alc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.alc-card{font:inherit;color:var(--chalk-white,#f6f3ea);text-align:center;background:#14322a;border:2px solid var(--rule-color);border-radius:14px;padding:12px 10px;cursor:pointer;min-height:248px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;font-size:22px;line-height:1.5;overflow-wrap:anywhere}
.alc-card svg{width:92px;height:92px;fill:none;stroke:#ffd966;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}.alc-card svg .dot{fill:#ffd966;stroke:none}
.alc-card .alc-seal{width:92px;height:92px;border:4px solid #ff8a75;border-radius:14px;color:#ff8a75;font-size:44px;font-weight:700;display:flex;align-items:center;justify-content:center}
.alc-code{font-weight:700;color:#ffd966}.alc-ask{color:var(--chalk-muted,#b8c7bf)}.alc-sym{font-size:40px;font-weight:800;color:#7fe0c3;line-height:1.2}
.alc-card.open{border-color:#7fe0c3;background:#173c33}.alc-card.open.trap{border-color:#ff8a75}
.alc-all{font:inherit;font-size:22px;min-height:44px;margin-top:14px;padding:6px 18px;border-radius:10px;border:2px solid var(--chalk-yellow);background:transparent;color:var(--chalk-yellow);cursor:pointer}
@media(max-width:760px){.alc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){.alc-grid{grid-template-columns:1fr}.alc{padding:14px 10px}}`;
  document.head.append(style);

  const box = document.createElement('section'); box.className = 'alc';
  const open = new Set();
  function draw() {
    const i = en() ? 1 : 0, t = p => p[i];
    box.replaceChildren();
    const h = document.createElement('h3'); h.textContent = t(P('🧪 煉丹家密語：你猜得出是哪個元素嗎？', '🧪 Alchemists’ code: which element is it?'));
    const p = document.createElement('p'); p.textContent = t(P('古代煉丹家怕秘方外洩，替藥材取了隱名；歐洲煉金術士則用天上的星球當符號。先猜，再點卡片揭曉。', 'Chinese alchemists hid their recipes behind code names; European alchemists drew metals with planet signs. Guess first, then tap a card.'));
    const grid = document.createElement('div'); grid.className = 'alc-grid';
    CARDS.forEach((c, n) => {
      const b = document.createElement('button'); b.type = 'button'; const on = open.has(n);
      b.className = 'alc-card' + (on ? ' open' : '') + (c.trap ? ' trap' : ''); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const pic = c.g ? `<svg viewBox="0 0 100 100" aria-hidden="true">${G[c.g]}</svg>` : `<span class="alc-seal" aria-hidden="true">${t(P('丹', '?'))}</span>`;
      const code = c.code ? `<span class="alc-code">${t(c.code)}</span>` : `<span class="alc-ask">${t(P('中國隱名：沒查到可靠原文，留白', 'Chinese code name: no reliable source found'))}</span>`;
      b.innerHTML = pic + code + (on
        ? `<span class="alc-sym">${c.sym}</span><span><b>${t(c.name)}</b>${c.sky ? '｜' + t(c.sky) : ''}</span><span>${t(c.note)}</span>`
        : `<span class="alc-ask">${t(P('👆 點我揭曉', '👆 Tap to reveal'))}</span>`);
      b.addEventListener('click', () => { open.has(n) ? open.delete(n) : open.add(n); draw(); box.querySelectorAll('.alc-card')[n].focus({ preventScroll: true }); });
      grid.append(b);
    });
    const all = document.createElement('button'); all.type = 'button'; all.className = 'alc-all';
    const full = open.size === CARDS.length;
    all.textContent = t(full ? P('全部蓋回去', 'Hide all') : P('全部揭曉', 'Reveal all'));
    all.addEventListener('click', () => { if (full) open.clear(); else CARDS.forEach((_, n) => open.add(n)); draw(); });
    const src = document.createElement('p'); src.className = 'alc-ask'; src.textContent = t(P('隱名出處：唐・梅彪《石藥爾雅》；鉛的「金公」是丹書常見稱呼。', 'Code names: Mei Biao, Shiyao Erya (Tang dynasty); “Lord Metal” for lead is common in alchemy texts.'));
    box.append(h, p, grid, all, src);
  }
  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const notes = panel.querySelector('.v5-notes'); if (notes) notes.before(box); else panel.append(box);
})();
