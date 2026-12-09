/* ==================================================================
   conc3_curve_1209_v1.js ｜ concerntration_3 tab3「溫度與溶解度曲線」步驟動畫（cvs-curve，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）、
         conc3_sol_1209_v1.js（window.C3Sol：秤量皿、糖堆／皿內格位；同課 tab1，倒晶體畫法一致）。
   資料：沿用頁內 SOL_TEMPS／SOL_DATA（每 100 g 水，0～80°C 每 10°C 一筆；頁面沒有時用同值備份），不改資料本身。
     畫面上硝酸鉀、食鹽一律顯示整數（Math.round），氫氧化鈣顯示兩位小數（先取到千分位再四捨五入，0.185 → 0.19）。
   另匯出 window.C3Curve（座標、資料、軸線、曲線、名稱標籤）給動手做 conc3_lab_curve_1209_v1.js 借用，兩邊畫法一致。
   版面：
     左＝溶解度曲線圖 G（橫軸 x 110～550 ＝ 0～80°C；縱軸 y 450～110 ＝ 0～180 g／100 g 水，每 30 g 一條格線）。
       縱軸標題在軸頂右側（y 96）；橫軸刻度 y 474、標題 y 504。
       曲線名稱固定位置（避開交叉）：硝酸鉀＝50°C、100 g 左邊；食鹽＝10°C 附近、線的上方（此處硝酸鉀在線下方）；
       氫氧化鈣＝右端、食鹽線與藍線之間，寫「放大 100 倍」。
     右＝說明欄（x 615～945），每步內容不同；欄頂 y 100 一行重點。
   五步（steps [12,11,11,12,12]）：
     1 硝酸鉀：越熱溶越多——座標軸淡入，綠色曲線由 0°C 畫到 80°C，點一個一個亮；右邊兩杯 100 g 水（20°C、60°C），
       秤量皿各倒入 30 g（6 顆）、110 g（22 顆）硝酸鉀晶體並溶解（1 顆＝5 g）；圖上 20°C「30 g」、60°C「110 g」兩點發光加虛線。
     2 食鹽：幾乎不變——硝酸鉀變淡；黃色曲線畫成近乎水平線；右卡「0°C 約 36 g、80°C 約 38 g」「溫度對它影響很小」。
     3 氫氧化鈣：越熱越少（補充）——藍色虛線（放大 100 倍）往下；右卡「0°C 約 0.19 g、80°C 約 0.09 g」
       「真實值不到 1 g，曲線放大 100 倍」「少數例外的固體」。
     4 氣體：越熱越少——曲線圖淡出；左邊加熱板上的燒杯＋溫度計，水溫 20→80°C，杯中氣泡越來越多、升到水面跑掉；
       右邊「氣體（如二氧化碳）」下降示意曲線（不標數值），圓點跟著水溫走。
     5 四條曲線總整理——三種固體曲線（真實資料）回到左邊；右上小圖畫氣體示意曲線；右下三張卡片依序出現，對應曲線發光。
   【示意／簡化（黃區）】
     ① 氫氧化鈣真實值只有 0.09～0.19 g，曲線放大 100 倍才看得見（圖上與右卡都註明）。
     ② 氣體曲線只畫「越熱越少」的形狀，不標數值（圖上註明「示意」）；第 4 步加熱板的紅光、氣泡數量都是示意。
     ③ 第 1 步 1 顆晶體＝5 g，溶解時間大幅縮短；水溫 20°C、60°C 的兩杯只示意「最多溶得下」的量。
     ④ 曲線用單調三次內插把 10°C 一筆的資料連成平滑線（不會超出相鄰兩點），只在 10°C 的整數點讀值。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random（W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea', RED = '#ff4d4d';
  const STEPS = [12, 11, 11, 12, 12];
  const MINF = 22;

  /* ══════════════ 文字（寬度超過 maxW 時縮字，但不低於 22px） ══════════════ */
  function fit(c, str, maxW, size, mono) { return maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size, MINF, mono)) : size; }
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = fit(c, str, maxW, size || 22, mono);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function P(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return r;
  }

  /* ══════════════ 資料（沿用頁內 SOL_DATA） ══════════════ */
  /* eslint-disable no-undef */
  const PAGE = (typeof SOL_DATA !== 'undefined' && SOL_DATA) ? SOL_DATA : null;
  const PT = (typeof SOL_TEMPS !== 'undefined' && SOL_TEMPS) ? SOL_TEMPS : null;
  /* eslint-enable no-undef */
  const TEMPS = PT || [0, 10, 20, 30, 40, 50, 60, 70, 80];
  const RAW = {
    kno3: PAGE ? PAGE.kno3.g : [13, 21, 30, 45, 64, 85, 110, 138, 169],
    nacl: PAGE ? PAGE.nacl.g : [35.7, 35.8, 36.0, 36.3, 36.6, 37.0, 37.3, 37.8, 38.4],
    caoh: PAGE ? PAGE.caoh.g : [0.185, 0.176, 0.165, 0.153, 0.141, 0.128, 0.116, 0.105, 0.094]
  };
  const SCALE = { kno3: 1, nacl: 1, caoh: 100 };
  const COLR = { kno3: GREEN, nacl: YEL, caoh: TEAL };
  const NAME = {
    kno3: ['硝酸鉀', 'KNO₃'],
    nacl: ['食鹽', 'NaCl'],
    caoh: ['氫氧化鈣', 'Ca(OH)₂']
  };
  /* 顯示值：硝酸鉀、食鹽取整數；氫氧化鈣兩位小數（先到千分位再四捨五入，避開浮點 0.185 → 0.18） */
  const round2 = v => (Math.round(Math.round(v * 1000) / 10) / 100).toFixed(2);
  const fmt = (key, v) => key === 'caoh' ? round2(v) : String(Math.round(v));
  const idxOf = t => Math.max(0, Math.min(TEMPS.length - 1, Math.round(t / 10)));
  const valAt = (key, t) => RAW[key][idxOf(t)];

  /* 單調三次內插（Fritsch–Carlson）：曲線平滑但不超出相鄰兩點 */
  const SLOPES = {};
  function slopes(key) {
    if (SLOPES[key]) return SLOPES[key];
    const y = RAW[key].map(v => v * SCALE[key]), n = y.length, h = 10, d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / h);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
    }
    return (SLOPES[key] = { y, m });
  }
  /* 曲線上的值（已乘放大倍率） */
  function curveVal(key, t) {
    const { y, m } = slopes(key), n = y.length;
    t = Math.max(0, Math.min(80, t));
    const i = Math.min(n - 2, Math.floor(t / 10)), h = 10, q = (t - i * 10) / h;
    const h00 = 2 * q * q * q - 3 * q * q + 1, h10 = q * q * q - 2 * q * q + q, h01 = -2 * q * q * q + 3 * q * q, h11 = q * q * q - q * q;
    return h00 * y[i] + h10 * h * m[i] + h01 * y[i + 1] + h11 * h * m[i + 1];
  }

  /* ══════════════ 座標圖 ══════════════ */
  function makeG(x0, x1, yT, y0) {
    const G = { x0, x1, yT, y0, gMax: 180 };
    G.X = t => x0 + (x1 - x0) * t / 80;
    G.Y = g => y0 - (y0 - yT) * g / 180;
    return G;
  }
  /* 軸線、格線、刻度、軸標題；o.yTitle 縱軸標題 y、o.xTitle 橫軸標題 y */
  function axes(c, G, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 1;
    for (let g = 30; g <= 180; g += 30) { c.beginPath(); c.moveTo(G.x0, G.Y(g)); c.lineTo(G.x1, G.Y(g)); c.stroke(); }
    for (let t = 10; t <= 80; t += 10) { c.beginPath(); c.moveTo(G.X(t), G.yT); c.lineTo(G.X(t), G.y0); c.stroke(); }
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(G.x0, G.yT - 14); c.lineTo(G.x0, G.y0); c.lineTo(G.x1 + 16, G.y0); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.7)';
    c.beginPath(); c.moveTo(G.x0, G.yT - 24); c.lineTo(G.x0 - 6, G.yT - 12); c.lineTo(G.x0 + 6, G.yT - 12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(G.x1 + 26, G.y0); c.lineTo(G.x1 + 14, G.y0 - 6); c.lineTo(G.x1 + 14, G.y0 + 6); c.closePath(); c.fill();
    c.restore();
    for (let g = 0; g <= 180; g += 30) T(c, a, String(g), G.x0 - 12, G.Y(g), DIM, 22, 'right', true);
    for (let t = 0; t <= 80; t += 10) T(c, a, String(t), G.X(t), G.y0 + 24, DIM, 22, 'center', true);
    T(c, a, L('溶解度（g／100 g 水）', 'Solubility (g / 100 g water)'), G.x0 + 14, o.yTitle || G.yT - 14, WHITE, 22, 'left', false, o.yTitleW || 420);
    T(c, a, L('水溫（°C）', 'Water temperature (°C)'), (G.x0 + G.x1) / 2, o.xTitle || G.y0 + 54, WHITE, 22, 'center', false, 400);
  }
  /* 曲線：畫到溫度 tEnd；o.glow 發光 0..1、o.lw 線寬 */
  function curve(c, G, key, a, tEnd, o) {
    if (a <= 0.02 || tEnd <= 0.05) return;
    o = o || {};
    const col = COLR[key], dash = key === 'caoh' ? [12, 7] : null, lw = o.lw || 5;
    const path = () => {
      c.beginPath();
      const N = Math.max(2, Math.ceil(tEnd * 2));
      for (let i = 0; i <= N; i++) { const t = tEnd * i / N, x = G.X(t), y = G.Y(curveVal(key, t)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    };
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.glow > 0.02) { c.save(); c.globalAlpha *= o.glow; c.shadowColor = col; c.shadowBlur = 22; c.strokeStyle = col; c.lineWidth = lw + 6; c.globalAlpha *= 0.55; path(); c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = lw + 4; if (dash) c.setLineDash(dash); path(); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw; path(); c.stroke();
    c.restore();
  }
  /* 資料點：溫度 ≤ tEnd 的點亮起（剛亮時放大一下） */
  function dots(c, G, key, a, tEnd, r) {
    if (a <= 0.02) return;
    const col = COLR[key]; r = r || 6;
    TEMPS.forEach(t => {
      if (t > tEnd + 0.01) return;
      const pop = 1 + 0.6 * (1 - clamp01((tEnd - t) / 6));
      const x = G.X(t), y = G.Y(RAW[key][t / 10] * SCALE[key]);
      c.save(); c.globalAlpha *= Math.min(1, a);
      c.fillStyle = col; c.strokeStyle = '#0b1a15'; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, r * pop, 0, TAU); c.fill(); c.stroke(); c.restore();
    });
  }
  /* 曲線名稱（位置依資料座標算，所以動畫與動手做兩種大小的圖都對得上） */
  function nameLabel(c, G, key, a, size) {
    if (a <= 0.02) return;
    size = size || 22;
    if (key === 'kno3') T(c, a, L(NAME.kno3[0], NAME.kno3[1]), G.X(50) - 14, G.Y(100), GREEN, size, 'right');
    if (key === 'nacl') T(c, a, L(NAME.nacl[0], NAME.nacl[1]), G.X(4), G.Y(36) - 24, YEL, size, 'left');
    if (key === 'caoh') {
      const yMid = (G.Y(37.6) + G.Y(11)) / 2;
      T(c, a, L('氫氧化鈣（放大 100 倍）', 'Ca(OH)₂ (×100)'), G.X(80) - 4, yMid, TEAL, size, 'right');
    }
  }
  window.C3Curve = { TEMPS, RAW, SCALE, COLR, NAME, fmt, round2, valAt, idxOf, curveVal, makeG, axes, curve, dots, nameLabel };

  /* ══════════════ 版面 ══════════════ */
  const G = makeG(110, 550, 110, 450);
  const RX = 615, RW = 330, RCX = RX + RW / 2;           /* 右欄 */
  const HEADY = 100;

  /* ── 第 1 步：兩杯水（秤量皿倒入硝酸鉀晶體） ── */
  const K = window.C3Sol || null;
  const CUPW = 120, CUPH = 140, CUPY = 392, CRY = CUPW * 0.13;
  const cupGeo = x => { const bot = CUPY - CRY, top = bot - CUPH; return { x, bot, top, lip: top - CRY - 20, surf: bot - 4 - (CUPH - 14) * 0.5 }; };
  const CUPS = [
    { x: 680, t: 20, g: 30, N: 6, pile: [[4, 2], 10, 7], dishR: [[4, 2], 9, 5], col: TEAL,
      dish: { in0: 5.0, in1: 5.4, t0: 5.4, t1: 5.7, r0: 5.6, r1: 6.0, o0: 6.3, o1: 6.8 }, dis: [6.4, 7.4], lab: 7.4, hot: 0 },
    { x: 860, t: 60, g: 110, N: 22, pile: [[7, 6, 5, 3, 1], 9.5, 6.5], dishR: [[8, 7, 5, 2], 8, 4.6], col: CORAL,
      dish: { in0: 7.4, in1: 7.8, t0: 7.8, t1: 8.1, r0: 8.0, r1: 8.9, o0: 9.2, o1: 9.7 }, dis: [9.0, 10.3], lab: 10.2, hot: 1 }
  ];
  CUPS.forEach(cp => {
    if (K) { cp.P = K.pileSlots(cp.pile[0], cp.pile[1], cp.pile[2]); cp.D = K.dishSlots(cp.dishR[0], cp.dishR[1], cp.dishR[2]); }
    else { cp.P = []; cp.D = []; for (let i = 0; i < cp.N; i++) { cp.P.push({ x: (i % 6 - 2.5) * 9, y: -3 - Math.floor(i / 6) * 6 }); cp.D.push({ x: -50 + (i % 8 - 3.5) * 8, y: 11 - Math.floor(i / 8) * 5 }); } }
  });
  const GRAV = 1900, VSINK = 200;
  function xtal(c, x, y, sc, seed, a, size) {
    if (sc <= 0.03 || a <= 0.02) return;
    const sz = (size || 10) * sc;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = '#9fb8ae'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = '#eef6f1'; c.fillRect(-sz / 2, -sz / 2, sz * 0.82, sz * 0.82);
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.34, sz * 0.3);
    c.restore();
  }
  const relT = (cp, j) => lerp(cp.dish.r0, cp.dish.r1, cp.N > 1 ? j / (cp.N - 1) : 0);
  function fallPos(cp, j, u) {
    const g = cupGeo(cp.x), tt = u - relT(cp, j); if (tt < 0) return null;
    const ta = Math.sqrt(2 * (g.surf - g.lip) / GRAV), sl = cp.P[j], sx = g.x + sl.x, sy = g.bot + sl.y, jit = (hash(j * 3.7 + cp.N) - 0.5) * 10, px = g.x + 2;
    if (tt < ta) return { x: px + jit, y: g.lip + 0.5 * GRAV * tt * tt, landed: false };
    const y = Math.min(sy, g.surf + (tt - ta) * VSINK), q = clamp01((y - g.surf) / Math.max(1, sy - g.surf));
    return { x: lerp(px + jit, sx, ease(q)), y, landed: y >= sy - 0.01 };
  }
  const xScale = (cp, j, u) => { const o = cp.N - 1 - j, d = cp.dis, k = (d[1] - d[0]) / cp.N; return 1 - seg(u, d[0] + o * k * 0.7, d[0] + o * k * 0.7 + 0.5); };
  const RANKS = {};
  function rankOf(cp) {
    const key = cp.N; if (RANKS[key]) return RANKS[key];
    const ids = []; for (let i = 0; i < cp.N; i++) ids.push(i);
    ids.sort((a, b) => (cp.D[b].x - cp.D[b].y * 0.6) - (cp.D[a].x - cp.D[a].y * 0.6));
    const r = new Array(cp.N); ids.forEach((id, k) => { r[id] = k; });
    return (RANKS[key] = r);
  }
  function hotGlow(c, x, y, w, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createRadialGradient(x, y, 4, x, y, w * 0.75);
    g.addColorStop(0, 'rgba(255,77,77,0.65)'); g.addColorStop(0.5, 'rgba(255,110,64,0.25)'); g.addColorStop(1, 'rgba(255,77,77,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * 0.75, w * 0.22, 0, 0, TAU); c.fill(); c.restore();
  }
  function cupScene(c, cp, u, a) {
    if (a <= 0.02) return;
    const g = cupGeo(cp.x);
    hotGlow(c, cp.x, CUPY - 2, CUPW, a * cp.hot * (0.85 + 0.15 * Math.sin(u * 4)));
    ChemGlass.beaker(c, {
      x: cp.x, y: CUPY, w: CUPW, h: CUPH, level: 0.5, col: cp.hot ? '175,208,236' : '140,205,240', colA: 0.4, a,
      inner: cc => {
        for (let j = 0; j < cp.N; j++) { const f = fallPos(cp, j, u); if (f) xtal(cc, f.x, f.y, f.landed ? xScale(cp, j, u) : 1, j + cp.N, 1, 10); }
        const dg = seg(u, cp.dis[0], cp.dis[1]);
        if (dg > 0 && dg < 1) W5.glow(cc, cp.x, g.bot - 10, 50, '#ffffff', 0.12 * Math.sin(Math.PI * dg));
      }
    });
    /* 杯口以上的晶體（還在空中） */
    c.save(); c.beginPath(); c.rect(0, 32, 960, g.top - 32); c.clip();
    for (let j = 0; j < cp.N; j++) { const f = fallPos(cp, j, u); if (f && f.y < g.top + 2) xtal(c, f.x, f.y, 1, j + cp.N, 1, 10); }
    c.restore();
    /* 秤量皿 */
    const d = cp.dish, ain = E(u, d.in0, d.in1), aout = E(u, d.o0, d.o1), da = a * ain * (1 - aout);
    if (da > 0.02 && K) {
      const ang = 0.62 * E(u, d.t0, d.t1) * (1 - E(u, d.o0, d.o0 + 0.45)), px = g.x + 2 - (1 - ain) * 120 - aout * 120, rank = rankOf(cp);
      K.dishBody(c, px, g.lip, ang, da, cc => {
        for (let i = 0; i < cp.N; i++) { if (u >= relT(cp, rank[i])) continue; const sl = cp.D[i]; xtal(cc, sl.x, sl.y, 0.75, i + 40, 1, 10); }
      });
    }
    /* 杯下文字 */
    T(c, a, cp.t + '°C', cp.x, 424, cp.col, 26, 'center', true);
    T(c, a, L('100 g 水', '100 g water'), cp.x, 456, DIM, 22, 'center', false, 170);
    T(c, a * E(u, cp.lab, cp.lab + 0.5), L('最多溶 ', 'Max ') + cp.g + ' g', cp.x, 490, YEL, 24, 'center', false, 170);
  }

  /* ── 圖上的「讀值」：點發光＋虛線導引＋數值 ── */
  function readOut(c, key, t, a, side) {
    if (a <= 0.02) return;
    const v = RAW[key][t / 10], x = G.X(t), y = G.Y(v * SCALE[key]), col = COLR[key];
    c.save(); c.globalAlpha *= Math.min(1, a); c.setLineDash([6, 5]); c.strokeStyle = col; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, G.y0); c.moveTo(x, y); c.lineTo(G.x0, y); c.stroke(); c.restore();
    W5.glow(c, x, y, 30, col, 0.6 * a);
    c.save(); c.globalAlpha *= Math.min(1, a); c.fillStyle = col; c.strokeStyle = '#0b1a15'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke(); c.restore();
    const str = fmt(key, v) + ' g';
    if (side === 'up') P(c, a, str, x, y - 34, col, 24, 'center', true);
    else P(c, a, str, x + 18, y + 26, col, 24, 'left', true);
  }
  function ptGlow(c, key, t, a) {
    if (a <= 0.02) return;
    const x = G.X(t), y = G.Y(RAW[key][t / 10] * SCALE[key]);
    W5.glow(c, x, y, 28, COLR[key], 0.55 * a);
    c.save(); c.globalAlpha *= Math.min(1, a); c.strokeStyle = COLR[key]; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 13, 0, TAU); c.stroke(); c.restore();
  }

  /* ── 右欄卡片：標題＋兩行數值＋註記 ── */
  function infoCard(c, a, key, title, rows, note, noteCol) {
    if (a <= 0.02) return;
    const y0 = 126, h = 236;
    C3.panel(c, RX, y0, RW, h, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(COLR[key], 0.6) });
    T(c, a, title, RCX, y0 + 32, COLR[key], 28, 'center', false, RW - 28);
    rows.forEach((r, i) => {
      if (r.a <= 0.02) return;
      const y = y0 + 84 + i * 46;
      T(c, a * r.a, r.t, RX + 24, y, WHITE, 24, 'left', true);
      T(c, a * r.a, r.v, RX + RW - 24, y, COLR[key], 26, 'right', true);
    });
    if (note && note.a > 0.02) {
      const ls = note.lines;
      ls.forEach((s, i) => T(c, a * note.a, s, RCX, y0 + 184 + i * 30 - (ls.length - 1) * 15, noteCol || WHITE, 22, 'center', false, RW - 24));
    }
  }

  /* ── 第 4 步：加熱中的水（燒杯＋溫度計＋氣泡），右邊氣體示意曲線 ── */
  const HB = { x: 250, y: 430, w: 220, h: 220 };
  const HRY = HB.w * 0.13, HBOT = HB.y - HRY, HTOP = HBOT - HB.h, HLEV = 0.6;
  const HSURF = HBOT - 4 - (HB.h - 14) * HLEV;
  const temp4 = u => 20 + 60 * E(u, 1.0, 8.4);
  /* 氣泡出生時間：產生速率隨水溫升高（預先算好的常數表，不是逐格累積） */
  const BUB = (function () {
    const out = []; let acc = 0, u = 0;
    while (u < 12 && out.length < 220) {
      const Tc = temp4(u), rate = 0.6 + 16 * Math.pow(clamp01((Tc - 20) / 60), 1.4);
      acc += rate * 0.01; u += 0.01;
      while (acc >= 1) { acc -= 1; out.push(u); }
    }
    return out;
  })();
  function bubbles(c, u, a) {
    for (let i = 0; i < BUB.length; i++) {
      const t0 = BUB[i]; if (t0 > u) break;
      const age = u - t0, h1 = hash(i * 1.37 + 5), h2 = hash(i * 2.11 + 9), h3 = hash(i * 0.73 + 1);
      const x0 = HB.x + (h1 - 0.5) * (HB.w - 46), y0 = HBOT - 4 - h2 * 16;
      const v = 70 + 60 * h3, y = y0 - (v * age + 40 * age * age);
      const r = 2.2 + 3.2 * clamp01(age / 1.2) + h3 * 1.2;
      const x = x0 + Math.sin(age * 7 + i) * 2.5;
      if (y > HSURF + r) {
        c.save(); c.globalAlpha *= a * 0.95; c.strokeStyle = 'rgba(235,250,255,0.92)'; c.lineWidth = 1.5;
        c.fillStyle = 'rgba(220,245,255,0.22)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); c.fill(); c.restore();
      } else {
        /* 到水面：破掉、氣體往上跑 */
        const tHit = (-v + Math.sqrt(v * v + 160 * Math.max(0, y0 - HSURF))) / 80, after = age - tHit;
        if (after < 0 || after > 1.0) continue;
        c.save(); c.globalAlpha *= a * (1 - after) * 0.8; c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.3;
        c.beginPath(); c.ellipse(x, HSURF, 3 + 14 * after, 1.5 + 3.5 * after, 0, 0, TAU); c.stroke(); c.restore();
      }
    }
  }
  /* 跑出水面的氣體（杯口上方淡淡上升的小圈） */
  function gasOut(c, u, a) {
    for (let i = 0; i < BUB.length; i++) {
      const t0 = BUB[i]; if (t0 > u) break;
      if (i % 2) continue;
      const age = u - t0 - 1.6; if (age < 0 || age > 1.6) continue;
      const x = HB.x + (hash(i * 1.37 + 5) - 0.5) * (HB.w - 60), y = HSURF - 10 - age * 95;
      c.save(); c.globalAlpha *= a * Math.sin(Math.PI * age / 1.6) * 0.55; c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(x + Math.sin(age * 5 + i) * 6, y, 3.5, 0, TAU); c.stroke(); c.restore();
    }
  }
  function hotPlate(c, a, glow) {
    if (a <= 0.02) return;
    const x = HB.x, w = HB.w + 60, y = HB.y - 6;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#2c3f3a'; W5.rr(c, x - w / 2, y, w, 30, 6); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.35)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#1c2d28'; W5.rr(c, x - w / 2 + 10, y + 30, w - 20, 8, 3); c.fill();
    c.restore();
    hotGlow(c, x, y + 2, HB.w * 1.05, a * glow);
    c.save(); c.globalAlpha *= Math.min(1, a) * glow; c.strokeStyle = 'rgba(255,90,70,0.95)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - w / 2 + 14, y + 2); c.lineTo(x + w / 2 - 14, y + 2); c.stroke(); c.restore();
    T(c, a, L('加熱板', 'Hot plate'), x + w / 2 - 14, y + 16, DIM, 22, 'right', false, 120);
  }
  function heatScene(c, u, a) {
    if (a <= 0.02) return;
    const Tc = temp4(u), glow = E(u, 0.4, 1.2) * (0.85 + 0.15 * Math.sin(u * 4));
    hotPlate(c, a, glow);
    /* 溫度計（先畫，燒杯的水蓋在它前面，看起來插在水裡） */
    const thX = HB.x - 58, thTop = HTOP - 70, thH = HB.h + 40;
    C3.thermo(c, thX, thTop, thH, { a, frac: (Tc - 0) / 100, col: RED });
    ChemGlass.beaker(c, {
      x: HB.x, y: HB.y, w: HB.w, h: HB.h, level: HLEV, col: '140,205,240', colA: 0.38, a, t: u,
      inner: () => bubbles(c, u, a)
    });
    gasOut(c, u, a * E(u, 1.5, 2.5));
    /* 水溫讀數 */
    P(c, a, L('水溫 ', 'Water ') + Math.round(Tc) + '°C', thX + 22, HTOP - 60, Tc > 50 ? CORAL : TEAL, 26, 'left', false, 220);
    const ga = a * E(u, 4.0, 4.6);
    T(c, ga, L('氣體跑出', 'Gas'), HB.x + HB.w / 2 + 18, HSURF - 58, WHITE, 22, 'left', false, 200);
    T(c, ga, L('水面', 'escapes'), HB.x + HB.w / 2 + 18, HSURF - 30, WHITE, 22, 'left', false, 200);
    if (ga > 0.02) C3.curveArrow(c, HB.x + HB.w / 2 + 14, HSURF - 44, HB.x + HB.w / 2 - 20, HSURF - 70, HB.x + 70, HSURF - 40, WHITE, { k: E(u, 4.2, 4.9), lw: 3, a: ga });
    const cap = E(u, 5.0, 5.6);
    T(c, a * cap, L('還沒沸騰：冒出的是', 'Not boiling yet: these'), HB.x, 476, DIM, 22, 'center', false, 380);
    T(c, a * cap, L('原本溶在水裡的氣體', 'bubbles were dissolved gas'), HB.x, 506, DIM, 22, 'center', false, 380);
  }
  /* 氣體示意曲線（不標數值）：形狀＝越熱越少 */
  const gasShape = t => 0.12 + 0.8 * Math.exp(-t / 38);
  function gasGraph(c, R, a, tEnd, dotT, o) {
    if (a <= 0.02) return;
    o = o || {};
    const X = t => R.x0 + (R.x1 - R.x0) * t / 80, Y = f => R.y0 - (R.y0 - R.yT) * f;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(R.x0, R.yT - 10); c.lineTo(R.x0, R.y0); c.lineTo(R.x1 + 12, R.y0); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.7)';
    c.beginPath(); c.moveTo(R.x0, R.yT - 20); c.lineTo(R.x0 - 6, R.yT - 8); c.lineTo(R.x0 + 6, R.yT - 8); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(R.x1 + 22, R.y0); c.lineTo(R.x1 + 10, R.y0 - 6); c.lineTo(R.x1 + 10, R.y0 + 6); c.closePath(); c.fill();
    if (tEnd > 0.05) {
      const path = () => { c.beginPath(); const N = Math.ceil(tEnd * 2) + 1; for (let i = 0; i <= N; i++) { const t = tEnd * i / N; i ? c.lineTo(X(t), Y(gasShape(t))) : c.moveTo(X(t), Y(gasShape(t))); } };
      if (o.glow > 0.02) { c.save(); c.globalAlpha *= o.glow * 0.55; c.shadowColor = CORAL; c.shadowBlur = 22; c.strokeStyle = CORAL; c.lineWidth = 11; path(); c.stroke(); c.restore(); }
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 9; c.setLineDash([]); path(); c.stroke();
      c.strokeStyle = CORAL; c.lineWidth = 5; path(); c.stroke();
    }
    c.restore();
    if (dotT != null) {
      const x = X(dotT), y = Y(gasShape(dotT));
      W5.glow(c, x, y, 26, CORAL, 0.6 * a);
      c.save(); c.globalAlpha *= Math.min(1, a); c.fillStyle = CORAL; c.strokeStyle = '#0b1a15'; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.stroke(); c.restore();
    }
    T(c, a, L('溫度 →', 'Temp. →'), R.x1 + 4, R.y0 + 24, WHITE, 22, 'right', false, 160);
    T(c, a, L('溶解度', 'Solubility'), R.x0 + 12, R.yT - 12, WHITE, 22, 'left', false, 160);
    if (o.name) T(c, a * (o.nameA == null ? 1 : o.nameA), o.name, X(o.nameT || 30), Y(gasShape(o.nameT || 30)) - 30, CORAL, 22, 'left', false, o.nameW || 260);
    if (o.note) P(c, a * (o.noteA == null ? 1 : o.noteA), L('示意，不標數值', 'Sketch only, no values'), o.noteX || (R.x0 + R.x1) / 2, o.noteY || (R.yT + 30), DIM, 22, 'center', false, o.noteW || 280);
  }
  const GG4 = { x0: 600, x1: 900, yT: 170, y0: 410 };
  const GG5 = { x0: 640, x1: 910, yT: 132, y0: 262 };

  /* ── 第 5 步：三張總結卡 ── */
  const CARDS = [
    { at: 2.6, col: GREEN, h: ['越熱越多', 'Hotter → more'], s: ['多數固體（如硝酸鉀）', 'Most solids (KNO₃)'] },
    { at: 4.6, col: YEL, h: ['幾乎不變', 'Barely changes'], s: ['少數固體（如食鹽）', 'A few solids (NaCl)'] },
    { at: 6.6, col: CORAL, h: ['越熱越少', 'Hotter → less'], s: ['極少數固體＋所有氣體', 'Rare solids + all gases'] }
  ];
  function summaryCards(c, u, a) {
    CARDS.forEach((cd, i) => {
      const ka = a * E(u, cd.at, cd.at + 0.5); if (ka <= 0.02) return;
      const y = 300 + i * 76, h = 66, dx = (1 - E(u, cd.at, cd.at + 0.5)) * 30;
      c.save(); c.translate(dx, 0);
      C3.panel(c, RX, y, RW, h, { a: ka, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(cd.col, 0.75), r: 12 });
      C3.withA(c, ka, () => { c.fillStyle = cd.col; W5.rr(c, RX + 8, y + 10, 6, h - 20, 3); c.fill(); });
      T(c, ka, L(cd.h[0], cd.h[1]), RX + 26, y + 20, cd.col, 24, 'left', false, RW - 40);
      T(c, ka, L(cd.s[0], cd.s[1]), RX + 26, y + 48, WHITE, 22, 'left', false, RW - 40);
      if (i === 2) {
        /* 第三張卡：藍點（氫氧化鈣）＋珊瑚點（氣體） */
        [[TEAL, RX + RW - 44], [CORAL, RX + RW - 22]].forEach(([cl, x]) => C3.withA(c, ka, () => { c.fillStyle = cl; c.beginPath(); c.arc(x, y + 20, 8, 0, TAU); c.fill(); }));
      }
      c.restore();
    });
  }
  /* 第 5 步：卡片出現時對應曲線發光 2 秒 */
  const glowWin = (u, at) => Math.sin(Math.PI * seg(u, at, at + 2.2));

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['硝酸鉀：越熱溶越多', 'KNO₃: hotter water dissolves more'],
    ['食鹽：幾乎不變', 'NaCl: barely changes'],
    ['氫氧化鈣：越熱越少（補充）', 'Ca(OH)₂: hotter, less (extra)'],
    ['氣體：越熱越少', 'Gases: hotter, less'],
    ['四條曲線總整理', 'All four curves']
  ];

  function draw(c, s) {
    const n = s.n, u = s.u;
    C3.backdrop(c, {});

    /* ── 曲線圖（第 4 步淡出） ── */
    const gA = n === 1 ? E(u, 0, 0.8) : n === 4 ? 1 - E(u, 0, 0.7) : n === 5 ? E(u, 0, 0.8) : 1;
    if (gA > 0.02) {
      axes(c, G, gA, { yTitle: 96, xTitle: 506 });
      /* 硝酸鉀 */
      const kA = gA * (n === 2 || n === 3 ? 1 - 0.55 * E(u, 0, 0.8) : n === 4 ? 0.45 : 1);
      const kT = n === 1 ? 80 * seg(u, 1.0, 5.0) : 80;
      const kGlow = n === 1 ? Math.sin(Math.PI * seg(u, 10.2, 12)) : n === 5 ? glowWin(u, CARDS[0].at) : 0;
      curve(c, G, 'kno3', kA, kT, { glow: kGlow });
      dots(c, G, 'kno3', kA, kT);
      nameLabel(c, G, 'kno3', kA * (n === 1 ? E(u, 4.6, 5.1) : 1));
      /* 食鹽 */
      if (n >= 2) {
        const nA = gA * (n === 3 ? 1 - 0.55 * E(u, 0, 0.8) : n === 4 ? 0.45 : 1);
        const nT = n === 2 ? 80 * seg(u, 0.8, 4.2) : 80;
        const nGlow = n === 2 ? E(u, 6.4, 7.0) * (0.6 + 0.4 * Math.sin(u * 4)) : n === 5 ? glowWin(u, CARDS[1].at) : 0;
        curve(c, G, 'nacl', nA, nT, { glow: nGlow });
        dots(c, G, 'nacl', nA, nT);
        nameLabel(c, G, 'nacl', nA * (n === 2 ? E(u, 3.8, 4.3) : 1));
      }
      /* 氫氧化鈣（放大 100 倍） */
      if (n >= 3) {
        const cT = n === 3 ? 80 * seg(u, 0.8, 4.2) : 80;
        const cGlow = n === 3 ? E(u, 7.2, 7.8) * (0.6 + 0.4 * Math.sin(u * 4)) : n === 5 ? glowWin(u, CARDS[2].at) : 0;
        curve(c, G, 'caoh', gA, cT, { glow: cGlow });
        dots(c, G, 'caoh', gA, cT);
        nameLabel(c, G, 'caoh', gA * (n === 3 ? E(u, 3.8, 4.3) : 1));
      }
      /* 讀值 */
      if (n === 1) { readOut(c, 'kno3', 20, E(u, 7.4, 7.9), 'up'); readOut(c, 'kno3', 60, E(u, 10.2, 10.7), 'right'); }
      if (n === 2) { ptGlow(c, 'nacl', 0, E(u, 4.8, 5.2)); ptGlow(c, 'nacl', 80, E(u, 5.4, 5.8)); }
      if (n === 3) { ptGlow(c, 'caoh', 0, E(u, 4.8, 5.2)); ptGlow(c, 'caoh', 80, E(u, 5.4, 5.8)); }
    }

    /* ── 右欄 ── */
    if (n === 1) {
      const ca = E(u, 0.6, 1.4);
      CUPS.forEach(cp => cupScene(c, cp, u, ca));
      T(c, E(u, 0.8, 1.4), L('冷水少溶、熱水多溶', 'Cold: less · Hot: more'), RCX, HEADY, WHITE, 24, 'center', false, RW);
    }
    if (n === 2) {
      infoCard(c, E(u, 4.2, 4.8), 'nacl', L('食鹽', 'NaCl (salt)'),
        [{ t: '0°C', v: L('約 ', '≈ ') + fmt('nacl', RAW.nacl[0]) + ' g', a: E(u, 4.8, 5.2) },
         { t: '80°C', v: L('約 ', '≈ ') + fmt('nacl', RAW.nacl[8]) + ' g', a: E(u, 5.4, 5.8) }],
        { a: E(u, 6.4, 7.0), lines: [L('溫度對它影響很小', 'Temperature hardly matters')] }, YEL);
      T(c, E(u, 6.4, 7.0), L('曲線幾乎是水平線', 'An almost flat line'), RCX, HEADY, WHITE, 24, 'center', false, RW);
    }
    if (n === 3) {
      infoCard(c, E(u, 4.2, 4.8), 'caoh', L('氫氧化鈣（真實值）', 'Ca(OH)₂ (real values)'),
        [{ t: '0°C', v: L('約 ', '≈ ') + fmt('caoh', RAW.caoh[0]) + ' g', a: E(u, 4.8, 5.2) },
         { t: '80°C', v: L('約 ', '≈ ') + fmt('caoh', RAW.caoh[8]) + ' g', a: E(u, 5.4, 5.8) }],
        { a: E(u, 6.2, 6.8), lines: [L('不到 1 g，所以', 'Under 1 g, so the'), L('曲線放大 100 倍', 'curve is ×100')] }, TEAL);
      P(c, E(u, 7.2, 7.8), L('少數例外的固體', 'A rare exception'), RCX, 400, CORAL, 24, 'center', false, RW);
      T(c, E(u, 0.4, 1.0), L('越熱，溶得越少', 'Hotter, dissolves less'), RCX, HEADY, WHITE, 24, 'center', false, RW);
    }
    if (n === 4) {
      const a = E(u, 0.3, 1.0);
      heatScene(c, u, a);
      const Tc = temp4(u);
      gasGraph(c, GG4, E(u, 0.8, 1.5), Tc, Tc, {
        name: L('氣體（如二氧化碳）', 'Gas (e.g. CO₂)'), nameT: 14, nameA: E(u, 1.5, 2.0), nameW: 300,
        note: true, noteA: E(u, 2.0, 2.5), noteX: 745, noteY: 385, noteW: 300
      });
      T(c, E(u, 8.6, 9.2), L('水越熱，氣體溶得越少', 'Hotter water holds less gas'), 760, HEADY, YEL, 24, 'center', false, 360);
    }
    if (n === 5) {
      const ga = E(u, 0.6, 1.4);
      gasGraph(c, GG5, ga, 80 * seg(u, 1.2, 2.4), null, {
        glow: glowWin(u, CARDS[2].at), name: L('氣體（示意）', 'Gas (sketch)'), nameT: 22, nameA: E(u, 2.0, 2.4), nameW: 220,
        note: false
      });
      summaryCards(c, u, 1);
    }

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('curve', { canvas: 'cvs-curve', steps: STEPS, draw });
})();
