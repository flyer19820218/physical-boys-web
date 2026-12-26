// 生3 基因與醫學：兩個動手做（α 基因缺失、CPT1A 路徑）與端粒示意圖
(() => {
  'use strict';
  const L = (zh, en) => (window.tr ? tr(zh, en) : zh);
  const $ = id => document.getElementById(id);
  const txt = (x, y, s, size = 22, fill = '#f6f3ea', anchor = 'middle') =>
    `<text x="${x}" y="${y}" style="font-size:${size}px;fill:${fill}" text-anchor="${anchor}">${s}</text>`;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const Y = '#ffe066', C = '#4dd2ff', G = '#33cc99', R = '#ff8040', M = '#a3b8b0';
  const pressed = (ctl, sel, val) => ctl.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(val !== null && b.dataset[sel.slice(6, -1)] === String(val))));

  /* ── A：拿掉幾個 α 基因 ── */
  const RESULT = [
    {g: 'none', zh: '4 個都在：正常。', en: 'All four present: normal.'},
    {g: 'none', zh: '缺 1 個：典型帶因者，沒有症狀，血球大小接近正常下限。', en: 'One lost: typical carrier, no symptoms.'},
    {g: 'mild', zh: '缺 2 個：輕型，血球偏小、輕微貧血，通常沒有症狀。', en: 'Two lost: mild; small red cells, slight anaemia.'},
    {g: 'mid', zh: '缺 3 個：中型，明顯貧血；多出來的 β 鏈四個抱成一團。', en: 'Three lost: intermediate; spare β chains form tetramers.'},
    {g: 'severe', zh: '缺 4 個：重型，胎兒只能做出 γ 四聚體，無法送氧。', en: 'Four lost: severe; the fetus makes γ tetramers that cannot deliver oxygen.'}
  ];
  let n = 1, guess = null;
  function labA() {
    const show = guess !== null;
    let s = '';
    s += txt(250, 34, L('第 16 號染色體（兩條）', 'Chromosome 16 (two copies)'), 22, M);
    [0, 1].forEach(row => {
      const y = 62 + row * 90;
      s += rect(50, y + 18, 400, 26, '#3a5a50', 'rx="13"');
      [0, 1].forEach(i => {
        const lost = row * 2 + i >= 4 - n;
        const x = 130 + i * 150;
        s += rect(x, y, 90, 62, lost ? 'none' : '#2b7a9e', `rx="10" stroke="${lost ? R : C}" stroke-width="3" ${lost ? 'stroke-dasharray="7 6"' : ''}`);
        s += txt(x + 45, y + 41, lost ? '✕' : 'α', 30, lost ? R : '#fff');
      });
    });
    s += txt(250, 270, L(`還能用的 α 基因：${4 - n} 個`, `Working α genes: ${4 - n}`), 26, Y);
    s += txt(500, 160, '→', 52, M);
    s += txt(730, 34, show ? L('紅血球裡做出的血紅素', 'Haemoglobin made') : L('結果？先猜', 'Guess first'), 22, M);
    if (show) {
      // 一顆血紅素＝四條鏈
      const tet = (cx, cy, a, b, la, lb, cap, col) => {
        let o = '';
        [[-30, -30, a, la], [30, -30, b, lb], [-30, 30, b, lb], [30, 30, a, la]].forEach(([dx, dy, f, l]) => {
          o += `<circle cx="${cx + dx}" cy="${cy + dy}" r="32" fill="${f}"/>` + txt(cx + dx, cy + dy + 9, l, 26, '#11261f');
        });
        return o + txt(cx, cy + 92, cap, 22, col);
      };
      if (n <= 2) s += tet(730, 135, '#ff9bb3', '#ffd166', 'α', 'β', L('HbA（α₂β₂）正常', 'HbA (α₂β₂) normal'), G);
      else if (n === 3) s += tet(640, 135, '#ff9bb3', '#ffd166', 'α', 'β', L('正常的很少', 'little HbA'), M) + tet(830, 135, '#ffd166', '#ffd166', 'β', 'β', L('β 四聚體', 'β tetramer'), R);
      else s += tet(730, 135, '#c9a6ff', '#c9a6ff', 'γ', 'γ', L('γ 四聚體：不能送氧', 'γ tetramer: no delivery'), R);
      s += txt(730, 300, guess === RESULT[n].g ? L('猜對了！', 'Right!') : L('和你猜的不一樣', 'Not what you guessed'), 26, guess === RESULT[n].g ? G : R);
    } else s += txt(730, 170, '？', 90, M);
    $('labA-view').innerHTML = s;
    $('labA-out').textContent = show ? L(RESULT[n].zh, RESULT[n].en) : L('猜猜這個人會怎樣？', 'What will happen to this person?');
    const ctl = $('labA-ctl');
    pressed(ctl, '[data-n]', n);
    pressed(ctl, '[data-guess]', guess);
  }

  /* ── B：CPT1A 路徑 ── */
  const CASES = {
    normal: {on: [1, 1, 1, 1, 1], g: '1', zh: '整條路暢通：乙醯輔酶 A 充足，組蛋白乙醯化，淋巴管基因打開。', en: 'The whole chain runs: acetyl CoA, acetylation, genes on.'},
    block: {on: [1, 0, 0, 0, 0], g: '0', zh: 'CPT1A 停工：乙醯輔酶 A 不足，乙醯化下降，淋巴管長不好（可能淋巴水腫）。', en: 'No CPT1A: little acetyl CoA, little acetylation; lymphatics develop poorly.'},
    rescue: {on: [1, 0, 1, 1, 1], g: '1', zh: 'CPT1A 與 β-氧化仍然缺著，但下游有原料了，基因照樣打開。', en: 'CPT1A and β-oxidation are still missing, but the supply downstream reopens the genes.'}
  };
  let kase = 'normal', gb = null;
  function labB() {
    const c = CASES[kase], show = gb !== null;
    const nodes = [['PROX1', 'PROX1'], ['CPT1A・β-氧化', 'CPT1A · β-ox.'], ['乙醯輔酶 A', 'Acetyl CoA'], ['組蛋白乙醯化', 'Acetylation'], ['淋巴管基因', 'Lymphatic genes']];
    const pos = [[110, 100], [360, 100], [610, 100], [610, 290], [300, 290]];
    let s = '';
    const arrow = (x1, y1, x2, y2, lit) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? Y : '#4a6a60'}" stroke-width="7" marker-end="url(#ah${lit ? 'y' : 'g'})"/>`;
    s += `<defs><marker id="ahy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${Y}"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4a6a60"/></marker></defs>`;
    const seg = [[215, 100, 248, 100], [475, 100, 500, 100], [610, 145, 610, 240], [500, 290, 415, 290]];
    seg.forEach((p, i) => { s += arrow(...p, show && c.on[i] && c.on[i + 1]); });
    nodes.forEach(([zh, en], i) => {
      const [x, y] = pos[i], lit = show && c.on[i];
      s += rect(x - 105, y - 40, 210, 80, lit ? '#1f6f55' : '#17332a', `rx="14" stroke="${lit ? G : M}" stroke-width="3"`);
      s += txt(x, y + 8, L(zh, en), 23);
    });
    s += txt(760, 200, 'p300', 26, C) + txt(760, 232, '＋PROX1', 22, C);
    if (kase !== 'normal') s += txt(360, 40, L('✕ 沒有 CPT1A 作用', '✕ no CPT1A activity'), 24, R);
    if (kase === 'rescue') s += txt(720, 40, L('＋外加', '+ supplied'), 24, G);
    s += txt(480, 396, show ? (gb === c.g ? L('預測正確！', 'Prediction right!') : L('結果和預測相反', 'Opposite of your prediction')) : L('先按「基因表現高」或「低」', 'Predict: genes on or off?'), 24, show ? (gb === c.g ? G : R) : M);
    $('labB-view').innerHTML = s;
    $('labB-out').textContent = show ? L(c.zh, c.en) : L('這樣處理，淋巴管生成基因會怎樣？', 'What happens to the lymphatic genes?');
    const ctl = $('labB-ctl');
    pressed(ctl, '[data-case]', kase);
    pressed(ctl, '[data-guess]', gb);
  }

  /* ── 端粒示意圖（靜態） ── */
  function telo() {
    const el = $('telo-fig');
    if (!el) return;
    let s = '';
    [[L('原本', 'Start'), 7], [L('分裂幾次後', 'Some divisions'), 4], [L('很多次後：停止分裂', 'Many: stops dividing'), 1]].forEach(([name, k], r) => {
      const y = 48 + r * 72;
      s += txt(16, y + 8, name, 22, '#f6f3ea', 'start');
      s += rect(300, y - 14, 330, 28, '#2b7a9e', 'rx="6"') + txt(465, y + 8, L('基因', 'genes'), 22);
      for (let i = 0; i < k; i++) s += rect(634 + i * 34, y - 14, 30, 28, Y, 'rx="5"');
    });
    s += txt(750, 240, L('黃色＝端粒重複序列', 'yellow = telomere repeats'), 22, Y);
    el.innerHTML = s;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('#labA-ctl button, #labB-ctl button');
    if (!b) return;
    if (b.closest('#labA-ctl')) {
      if (b.dataset.n !== undefined) { n = +b.dataset.n; guess = null; } else guess = b.dataset.guess;
      labA();
    } else {
      if (b.dataset.case) { kase = b.dataset.case; gb = null; } else gb = b.dataset.guess;
      labB();
    }
  });
  const all = () => { labA(); labB(); telo(); };
  document.addEventListener('langchange', all);
  all();
})();
