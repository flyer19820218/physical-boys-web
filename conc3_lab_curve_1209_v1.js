/* ==================================================================
   conc3_lab_curve_1209_v1.js ｜ concerntration_3 tab3「溫度與溶解度曲線」動手做：拖曳水溫讀三條曲線
   依賴：work_5_kit（W5）、chem3_common（C3）、chem3_labkit（C3Lab.make）、
        conc3_curve_1209_v1.js（window.C3Curve：資料、座標、軸線、曲線、取整規則，與上方動畫同一套畫法）。key=curve、tab=tab3。
   為什麼要有這座（AGENTS 3.5）：上方動畫是依序教（硝酸鉀→食鹽→氫氧化鈣→氣體），只停在幾個固定溫度；
     這裡學生自己連續拖曳水溫（0～80°C，每 10°C 一格），任意溫度讀三條曲線的值、互相比較，自己找出
     「哪一種越熱越多、哪一種幾乎不變、哪一種越熱越少」。只讀溶解度數值，不做降溫析出計算（那是 tab4 才教）。
   操作：溫度滑桿畫在曲線圖正下方、畫布內（cfg.pointer＋touchNone），滑桿與橫軸同一比例尺；也可以直接點圖上的位置。
     不放固定溫度快捷鈕。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字（操作鈕無，滑桿在畫布內）。
     畫布左＝曲線圖（x 100～560 ＝ 0～80°C；y 392～92 ＝ 0～180 g），左上角圖例；垂直虛線＝目前水溫，交點發光＋數值膠囊
       （60°C 以下放線的右邊，70°C 以上放左邊；三個膠囊上下錯開至少 34 px，離開交點時畫引線）。
     畫布右＝面板（600～945）：水溫大字、三種物質數值（整數；氫氧化鈣兩位小數）、
       「100 g 水最多溶得下」小杯＋三堆晶體（1 顆 ≈ 5 g，堆數隨數值變）。
   【示意／簡化（黃區）】① 氫氧化鈣曲線放大 100 倍畫（圖例註明），數值寫真實值；② 晶體 1 顆 ≈ 5 g，取最接近的整數顆，
     氫氧化鈣不到 1 顆只畫一粒細粉；③ 垂直線隨滑桿平滑追趕（S.shown 以固定速率靠近目標）；④ 無任何隨機。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || !window.C3Curve) return;
  const Tz = C3Lab.T, lerp = W5.lerp, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const K = window.C3Curve;
  const TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const MINF = 22;
  const KEYS = ['kno3', 'nacl', 'caoh'];
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }

  /* ── 版面 ── */
  const G = K.makeG(100, 560, 92, 392);
  const SL = { x0: G.x0, x1: G.x1, y: 492, r: 17 };
  const slT = x => Math.max(0, Math.min(80, Math.round((x - SL.x0) / (SL.x1 - SL.x0) * 8) * 10));
  const PX = 600, PW = 345, PCX = PX + PW / 2;
  const tCol = t => t >= 50 ? CORAL : t >= 30 ? YEL : TEAL;

  function init() { return { T: 20, shown: 20, drag: false }; }
  /* 晶體堆格位：由下往上，每列中間先放 */
  const PILE = (function () {
    const rows = [10, 9, 8, 7, 5, 3], out = [];
    rows.forEach((cnt, r) => {
      const idx = []; for (let j = 0; j < cnt; j++) idx.push(j);
      const mid = (cnt - 1) / 2; idx.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
      idx.forEach(j => out.push({ x: (j - mid) * 8.6 + (r % 2 ? 1.6 : 0), y: -5 - r * 7.4 }));
    });
    return out;
  })();


  C3Lab.make({
    key: 'curve', tab: 'tab3',
    titleZh: '動手做：拖曳水溫，讀溶解度曲線', titleEn: 'Hands-on: Drag the Temperature, Read the Curves',
    subZh: '拉動圖下方的水溫滑桿，看垂直線碰到三條曲線的位置：在這個溫度，100 g 水最多能溶多少？',
    subEn: 'Drag the temperature slider under the graph and watch where the vertical line meets the three curves: at this temperature, how much can 100 g of water dissolve?',
    tipZh: '拖曳圖下方的水溫滑桿（0～80°C，每 10°C 一格），也可以直接點圖上的位置。藍色虛線（氫氧化鈣）放大 100 倍才看得見，數值寫的是真實值；硝酸鉀、食鹽取整數。',
    tipEn: 'Drag the slider under the graph (0–80°C, in 10°C steps), or tap the graph. The blue dashed Ca(OH)₂ curve is drawn ×100 so you can see it; the numbers are the real values. KNO₃ and NaCl are rounded to whole grams.',
    init,
    touchNone: true,
    controls() { return []; },
    pointer(S, type, x, y) {
      if (type === 'down') {
        const onSlider = Math.abs(y - SL.y) <= 32 && x >= SL.x0 - 34 && x <= SL.x1 + 34;
        const onGraph = x >= G.x0 - 20 && x <= G.x1 + 20 && y >= G.yT - 20 && y <= G.y0 + 10;
        if (!onSlider && !onGraph) return false;
        S.drag = true; S.T = slT(x); return;
      }
      if (type === 'move') { if (!S.drag) return false; S.T = slT(x); return; }
      if (!S.drag) return false;
      S.drag = false;
    },
    step(S, dt) {
      const d = S.T - S.shown;
      if (Math.abs(d) < 0.05) { S.shown = S.T; return S.drag; }
      S.shown += Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * Math.min(1, dt * 8), 60 * dt));
      return true;
    },
    result(S) {
      const v = k => K.fmt(k, K.valAt(k, S.T));
      return `<div class="lw-big">${Tz('水溫', 'Water at')} <span style="color:${tCol(S.T)};font-weight:700">${S.T}°C</span>${Tz('：每 100 g 水最多溶', ': 100 g of water can dissolve at most')}</div>` +
        `<div><span style="color:#33cc99;font-weight:700">${Tz('硝酸鉀', 'KNO₃')} ${v('kno3')} g</span>${Tz('、', ', ')}` +
        `<span style="color:#ffe066;font-weight:700">${Tz('食鹽', 'NaCl')} ${v('nacl')} g</span>${Tz('、', ', ')}` +
        `<span style="color:#4dd2ff;font-weight:700">${Tz('氫氧化鈣', 'Ca(OH)₂')} ${v('caoh')} g</span>${Tz('。', '.')}</div>` +
        `<div>${Tz('拖到別的溫度比一比：哪一種越熱越多？哪一種幾乎不變？哪一種越熱越少？', 'Try other temperatures: which one rises with heat, which barely changes, and which drops?')}</div>`;
    },
    snapshot(S) { const o = { T: S.T, shown: +S.shown.toFixed(1) }; KEYS.forEach(k => { o[k] = K.fmt(k, K.valAt(k, S.T)); }); return o; },
    draw(c, S) { drawLab(c, S); }
  });

  /* ── 畫面 ── */
  function drawLab(c, S) {
    C3.backdrop(c, {});
    const t = S.shown, near = clamp01(1 - Math.abs(S.shown - S.T) / 3);
    K.axes(c, G, 1, { yTitle: 62, xTitle: 446, yTitleW: 440 });
    KEYS.forEach(k => { K.curve(c, G, k, 1, 80, { lw: 4 }); K.dots(c, G, k, 0.9, 80, 5); });
    /* 垂直線（圖例後畫會蓋住圖例的字，所以圖例畫在線上面） */
    const x = G.X(t);
    c.save(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,224,102,0.9)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, G.yT - 6); c.lineTo(x, G.y0); c.stroke(); c.restore();
    legend(c);
    /* 交點 */
    const pts = KEYS.map(k => ({ k, y: G.Y(K.curveVal(k, t)) }));
    pts.forEach(p => {
      W5.glow(c, x, p.y, 30, K.COLR[p.k], 0.7);
      c.save(); c.fillStyle = K.COLR[p.k]; c.strokeStyle = '#0b1a15'; c.lineWidth = 3;
      c.beginPath(); c.arc(x, p.y, 9, 0, TAU); c.fill(); c.stroke(); c.restore();
    });
    /* 數值膠囊：上下錯開，夾在圖裡 */
    const ord = pts.slice().sort((a, b) => a.y - b.y), GAP = 36, lo = G.yT + 18, hi = G.y0 - 20;
    ord.forEach((p, i) => { p.ly = Math.max(p.y, i ? ord[i - 1].ly + GAP : lo); });
    const over = ord[ord.length - 1].ly - hi;
    if (over > 0) ord.forEach(p => { p.ly -= over; });
    for (let i = ord.length - 2; i >= 0; i--) ord[i].ly = Math.min(ord[i].ly, ord[i + 1].ly - GAP);
    const right = S.T <= 60, dx = right ? 18 : -18;
    ord.forEach(p => {
      if (near <= 0.02) return;
      const str = K.fmt(p.k, K.valAt(p.k, S.T)) + ' g';
      if (Math.abs(p.ly - p.y) > 6) C3.withA(c, near, () => {
        c.save(); c.strokeStyle = K.COLR[p.k]; c.lineWidth = 2; c.beginPath(); c.moveTo(x + dx * 0.5, p.y); c.lineTo(x + dx, p.ly); c.stroke(); c.restore();
      });
      c.save(); c.globalAlpha *= near; W5.pill(c, str, x + dx, p.ly, K.COLR[p.k], 24, right ? 'left' : 'right', true); c.restore();
    });
    drawPanel(c, S);
    drawSlider(c, S);
  }

  function legend(c) {
    const x = G.x0 + 22, rows = [
      ['kno3', Tz('硝酸鉀', 'KNO₃')],
      ['nacl', Tz('食鹽', 'NaCl (salt)')],
      ['caoh', Tz('氫氧化鈣（放大 100 倍）', 'Ca(OH)₂ (drawn ×100)')]
    ];
    /* 圖例寬度依字寬量（70°C 時硝酸鉀的數值膠囊在圖例右邊，不能碰到） */
    const tw = Math.max.apply(null, rows.map(r => W5.tw(c, r[1], 22)));
    C3.panel(c, x - 12, G.yT + 4, Math.min(290, tw + 66), 112, { bg: 'rgba(11,26,21,0.82)', r: 10 });
    rows.forEach((r, i) => {
      const y = G.yT + 26 + i * 34;
      c.save(); c.strokeStyle = K.COLR[r[0]]; c.lineWidth = 5; c.lineCap = 'round'; if (r[0] === 'caoh') c.setLineDash([10, 6]);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y); c.stroke(); c.restore();
      T(c, 1, r[1], x + 36, y, K.COLR[r[0]], 22, 'left', false, 236);
    });
  }

  function crystal(c, x, y, seed, col, size) {
    const sz = size || 9;
    c.save(); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = col; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = '#eef6f1'; c.fillRect(-sz / 2, -sz / 2, sz * 0.8, sz * 0.8);
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.32, sz * 0.3);
    c.restore();
  }
  function drawPanel(c, S) {
    C3.panel(c, PX, 22, PW, 500, { bg: 'rgba(11,26,21,0.9)' });
    T(c, 1, Tz('水溫', 'Water temp.'), PCX, 52, DIM, 22, 'center', false, PW - 30);
    T(c, 1, S.T + '°C', PCX, 96, tCol(S.T), 44, 'center', true);
    const rows = [['kno3', Tz('硝酸鉀', 'KNO₃')], ['nacl', Tz('食鹽', 'NaCl')], ['caoh', Tz('氫氧化鈣', 'Ca(OH)₂')]];
    rows.forEach((r, i) => {
      const y = 152 + i * 42, col = K.COLR[r[0]];
      c.save(); c.fillStyle = col; c.beginPath(); c.arc(PX + 30, y, 8, 0, TAU); c.fill(); c.restore();
      T(c, 1, r[1], PX + 48, y, col, 22, 'left', false, 150);
      T(c, 1, K.fmt(r[0], K.valAt(r[0], S.T)) + ' g', PX + PW - 24, y, col, 26, 'right', true);
    });
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(PX + 18, 262); c.lineTo(PX + PW - 18, 262); c.stroke(); c.restore();
    /* 小杯：這杯水 100 g */
    if (typeof ChemGlass !== 'undefined') ChemGlass.beaker(c, { x: PX + 52, y: 336, w: 62, h: 52, level: 0.6, col: S.T >= 50 ? '175,208,236' : '140,205,240', colA: 0.45, ticks: false });
    T(c, 1, Tz('這杯水 100 g', 'This cup: 100 g water'), PX + 98, 290, WHITE, 22, 'left', false, PW - 114);
    T(c, 1, Tz('最多溶得下：', 'can hold at most:'), PX + 98, 322, WHITE, 22, 'left', false, PW - 114);
    T(c, 1, Tz('（1 顆 ≈ 5 g）', '(1 grain ≈ 5 g)'), PCX, 362, DIM, 22, 'center', false, PW - 30);
    /* 三堆晶體 */
    const base = 456, xs = [PX + 62, PX + 174, PX + 286];
    KEYS.forEach((k, i) => {
      const v = K.valAt(k, S.T), n = k === 'caoh' ? 0 : Math.min(PILE.length, Math.round(v / 5)), cx = xs[i], col = K.COLR[k];
      c.save(); c.fillStyle = 'rgba(210,228,236,0.16)'; c.strokeStyle = 'rgba(226,242,248,0.6)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(cx, base + 4, 50, 9, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
      for (let j = 0; j < n; j++) crystal(c, cx + PILE[j].x, base + PILE[j].y, j + i * 50, col, 8.4);
      if (k === 'caoh') {
        c.save(); c.fillStyle = '#eef6f1'; c.beginPath(); c.arc(cx, base - 2, 2.2, 0, TAU); c.fill(); c.restore();
        T(c, 1, Tz('極少', 'a speck'), cx, base - 30, DIM, 22, 'center', false, 104);
      }
      T(c, 1, rows[i][1], cx, base + 34, col, 22, 'center', false, 108);
    });
  }

  function drawSlider(c, S) {
    const xT = G.X(S.T), xs = G.X(S.shown);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(SL.x1, SL.y); c.stroke();
    const g = c.createLinearGradient(SL.x0, 0, SL.x1, 0); g.addColorStop(0, TEAL); g.addColorStop(0.5, YEL); g.addColorStop(1, CORAL);
    c.strokeStyle = g; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(xs, SL.y); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.6)';
    for (let v = 0; v <= 80; v += 10) c.fillRect(G.X(v) - 1, SL.y + 13, 2, 8);
    c.restore();
    T(c, 1, Tz('水溫', 'Temp.'), SL.x0 - 30, SL.y, WHITE, 22, 'right', false, 70);
    T(c, 1, Tz('← 拖曳 →', '← drag →'), (SL.x0 + SL.x1) / 2, 526, DIM, 22, 'center', false, 200);
    W5.glow(c, xT, SL.y, 28, tCol(S.T), S.drag ? 0.75 : 0.4);
    c.fillStyle = tCol(S.T); c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(xT, SL.y, SL.r, 0, TAU); c.fill(); c.stroke();
  }

  /* ── 頁面接線：只在 tab3 啟動；切語言重畫；放在 tab3 最下面（隨堂練習之前） ── */
  const api = window.W5Lab && window.W5Lab.curve;
  function onTab3() { const t = document.getElementById('tab3'); return !!(t && t.classList.contains('active')); }
  function sync() { if (!api) return; if (onTab3()) api.activate(); else api.deactivate(); }
  function place() {
    const tab = document.getElementById('tab3'), d = document.getElementById('lab-curve');
    if (!tab || !d) return;
    const q = tab.querySelector(':scope > .quiz-block');
    if (q) { if (d.nextElementSibling !== q) tab.insertBefore(d, q); }
    else if (d.parentElement !== tab || tab.lastElementChild !== d) tab.appendChild(d);
  }
  function wire() {
    const sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__curveLab) {
      const g = function () { const r = sw.apply(this, arguments); try { sync(); place(); } catch (_) {} return r; };
      g.__curveLab = true; Object.keys(sw).forEach(k => { g[k] = sw[k]; }); window.switchTab = g;
    }
    const sl = window.setLang;
    if (typeof sl === 'function' && !sl.__curveLab) {
      const g = function () { const r = sl.apply(this, arguments); try { if (api) api.relang(); } catch (_) {} return r; };
      g.__curveLab = true; window.setLang = g;
    }
    place(); sync();
  }
  if (document.readyState === 'complete') wire(); else window.addEventListener('load', wire);
  window.addEventListener('load', () => { setTimeout(place, 400); setTimeout(place, 1500); });
})();
