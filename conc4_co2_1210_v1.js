/* ==================================================================
   conc4_co2_1210_v1.js ｜ concerntration_4 tab3「二氧化碳」步驟動畫（cvs-co2，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：背景、原子、離子、CO₂、H₂O、放大鏡、面板、火焰、煙、燒杯）、
         assets/chem_glass25d_1207_v1.js（ChemGlass：陰影、圓柱明暗）、assets/chem_pour_rod_1207_v1.js（ChemPour：沿玻璃棒倒液）。
         本檔不改任何共用庫；裝置（側管錐形瓶、薊頭漏斗、橡皮塞、橡皮管、水槽、導管、集氣瓶、藥匙、線香）
         由 conc4_o2_1210_v1.js 抄寫改寫，外形、位置、比例與氧氣分頁相同（只把 MnO₂ 換成大理石碎塊）。
   版面：實驗桌面 y 430；錐形瓶中心 x 200（瓶口 y 150）；薊頭漏斗管口 y 388；水槽 x 480～815；頂端 0～31px 留給進度條。
   五步（steps [12.5,15,16,16,13]）：
     1 同一套裝置：藥匙把大理石碎塊（CaCO₃）送進錐形瓶 → 燒杯尖嘴貼玻璃棒加少量水蓋過固體 → 裝薊頭漏斗（管口在液面下＝液封）
       → 接橡皮管、導管、水槽；右上小框對照「O₂＝二氧化錳＋雙氧水」「CO₂＝大理石＋稀鹽酸」。
     2 沿玻璃棒把稀鹽酸倒進薊頭漏斗 → 大理石表面冒泡、石塊慢慢變小；放大鏡：CaCO₃＋2HCl → Ca²⁺、2Cl⁻（CaCl₂ 溶在水中）＋H₂O＋CO₂（氣泡）；
       方程式 CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂（兩邊 Ca1 C1 O3 H2 Cl2）。
     3 左右對照：左＝排水集氣法（先讓裝置內原有空氣冒出排掉，再把集氣瓶移到導管口；CO₂ 只略溶於水，可用）；
       右＝向上排氣法（導管伸到瓶底、瓶口向上，CO₂ 從瓶底堆積把空氣往上擠出；瓶口點燃的線香熄滅＝收滿）。
     4 檢驗：移開玻璃片、點燃的線香伸入 → 熄滅；氣體通入澄清石灰水 → 白色混濁（Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O）；
       小卡：CO₂ 溶於水形成碳酸，藍色石蕊試紙變紅（微酸性）；字幕：線香熄滅不能單獨證明（N₂ 也會），石灰水變混濁才能確認。
     5 O₂ vs CO₂ 對照表（製備藥品、收集方法、點燃的線香、澄清石灰水）＋結論：氧氣有助燃性；二氧化碳不可燃也不助燃，可用來滅火。
   【示意／簡化】
     ① 器材大小只取看得清楚；水、稀鹽酸、石灰水都無色，畫成淡藍只為了看得見；CO₂ 無色，瓶內淡粉紅只為標出「CO₂ 在哪裡」（沿用本頁 CO₂＝粉紅）。
     ② 大理石碎塊用藥匙送入、垂直落下（實際多用鑷子或把錐形瓶斜放讓碎塊沿瓶壁滑下，以免打破瓶底）；不畫手。
     ③ 放大鏡中粒子為平面示意，大小不按比例；稀鹽酸實際是 H⁺ 與 Cl⁻ 在水中，這裡畫成 HCl 分子以對應化學式；
       CaCO₃ 畫成一個 Ca＋CO₃ 單位，反應後的 Ca²⁺、Cl⁻ 散在水中表示 CaCl₂ 溶解。
     ④ 石塊變小、冒泡量、收集時間都大幅縮短；CO₂ 也有少部分溶在水中，畫面不表現。
     ⑤ 第 3 步兩種收集法並排比較：左欄導管接發生裝置的橡皮管，右欄導管示意為接同一套發生裝置（不畫第二條橡皮管）；
       向上排氣法的玻璃片蓋住瓶口一部分、留縫給導管。
     ⑥ 第 4 步石灰水用燒杯、直接由發生裝置通氣；石蕊試紙小卡為示意（未畫出 CO₂ 溶液如何製備）。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random、無 Date.now（亂數用 W5.hash）；不開自己的 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const G = window.ChemGlass || null;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const GREEN = '#4ade80', PINK = '#f472b6', RED = '#ff5d4d';
  const INK = '#0b1a15';
  const STEPS = [12.5, 15, 16, 16, 13];
  const TITLES = [
    ['同一套裝置：換成大理石', 'Same setup, now with marble'],
    ['加入稀鹽酸：產生二氧化碳', 'Add dilute HCl: CO₂ forms'],
    ['兩種收集法', 'Two ways to collect CO₂'],
    ['檢驗二氧化碳', 'Testing for CO₂'],
    ['氧氣和二氧化碳比一比', 'O₂ vs CO₂']
  ];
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
  function caption(c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || 508, sz = Math.max(MINF, C3.fitSize(c, str, 884, 22, MINF, false));
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 42;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || YEL; c.stroke();
    W5.label(c, str, 480, yy, col || YEL, sz, 'center', false);
    c.restore();
  }
  /* 指示線：細線＋端點圓點 */
  function ptr(c, a, x0, y0, x1, y1, col) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x1, y1, 4, 0, TAU); c.fill();
    c.restore();
  }

  /* ══════════════ 小工具 ══════════════ */
  const EDGE = 'rgba(214,240,250,0.92)';
  const LIQ = '150,210,240';                       /* 無色水溶液（淡藍只為了看得見） */
  const POUR_COL = 'rgba(150,210,240,0.72)';
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  function cylGrad(c, x0, x1, base, al) {
    if (G && G.cylGrad) return G.cylGrad(c, x0, x1, base, al);
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(' + base + ',' + al * 1.25 + ')'); g.addColorStop(0.32, 'rgba(255,255,255,' + al * 0.9 + ')'); g.addColorStop(1, 'rgba(' + base + ',' + al * 1.35 + ')');
    return g;
  }
  function shadow(c, x, y, w, a) {
    if (G && G.shadow) { G.shadow(c, x, y, w, a); return; }
    c.save(); c.fillStyle = 'rgba(0,10,6,' + 0.3 * a + ')'; ell(c, x, y, w / 2, 7); c.fill(); c.restore();
  }
  /* ── 玻璃導管、橡皮管（2026-12-10 老師指定照 chem1_measure_1205_v1.js 的 glassTube／rubberHose 畫法）──
     玻璃管：外框＋管身＋高光，平頭管口；橡皮管：深色外框 14px＋管身 10px＋高光，兩端箍口沿切線套住玻璃管。
     接點規則：橡皮管起點在玻璃管末端往回 12px（套住玻璃管），第一、最後一個控制點沿玻璃管的方向，切線連續、沒有折角。 */
  const HOSE = '#6f817c', HOSE_D = '#27332f', RUBBER = '#a83a2c', RUB_D = '#5e1d15';
  function glassPipe(c, path, w) {
    const W = w || 9;
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(120,150,165,0.95)'; c.lineWidth = W; path(); c.stroke();
    c.strokeStyle = 'rgba(205,232,245,0.75)'; c.lineWidth = W * 0.61; path(); c.stroke();
    c.translate(-W * 0.22, -W * 0.22); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2; path(); c.stroke();
    c.restore();
  }
  /* 從玻璃管末端 (ex, ey)、方向 (dx, dy) 接出的橡皮管，接到另一段玻璃管起點 (gx, gy)、方向 (ux, uy)（玻璃管往前走的方向）；k1、k2＝兩端切線長 */
  function hoseJoin(ex, ey, dx, dy, gx, gy, ux, uy, k1, k2) {
    const d = Math.hypot(dx, dy) || 1, u = Math.hypot(ux, uy) || 1; dx /= d; dy /= d; ux /= u; uy /= u;
    const S = [ex - dx * 12, ey - dy * 12], Q = [gx + ux * 12, gy + uy * 12];
    return [S, [S[0] + dx * k1, S[1] + dy * k1], [Q[0] - ux * k2, Q[1] - uy * k2], Q];
  }
  function hose(c, P, a) {
    if (a != null && a <= 0.02) return;
    const path = oy => { c.beginPath(); c.moveTo(P[0][0], P[0][1] + oy); c.bezierCurveTo(P[1][0], P[1][1] + oy, P[2][0], P[2][1] + oy, P[3][0], P[3][1] + oy); };
    const collar = (p, q) => { c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(p[1] - q[1], p[0] - q[0])); c.fillStyle = HOSE_D; c.fillRect(-5, -8, 6, 16); c.restore(); };
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a); c.lineCap = 'butt';
    c.strokeStyle = HOSE_D; c.lineWidth = 14; path(0); c.stroke();
    c.strokeStyle = HOSE; c.lineWidth = 10; path(0); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 2.5; path(-2.5); c.stroke();
    collar(P[0], P[1]); collar(P[3], P[2]);
    c.restore();
  }
  function bubble(c, x, y, r, a) {
    if (a != null && a <= 0.02) return;
    c.save(); c.globalAlpha *= a == null ? 1 : a;
    c.fillStyle = 'rgba(240,250,255,0.18)'; c.strokeStyle = 'rgba(242,250,255,0.9)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, Math.max(0.8, r * 0.28), 0, TAU); c.fill();
    c.restore();
  }

  /* ══════════════ 側管錐形瓶 ══════════════ */
  const BENCH = 430;
  const FX = 200, NT = 150, NB = 236, NR = 26, BY = 398, BR = 104, BASE = 416, BRX = 96, BRY = 11, RIMRY = 6;
  const W1 = 376, W3 = 334;                       /* 加水後液面、加雙氧水後液面 */
  const ARM = { x0: FX + NR - 2, y0: 192, x1: 274, y1: 198 };
  const halfW = y => y <= NB ? NR : NR + (Math.min(y, BY) - NB) * (BR - NR) / (BY - NB);
  function flaskPath(c, k) {
    const nr = NR - k;
    c.beginPath();
    c.moveTo(FX - nr, NT + k * 0.5);
    c.lineTo(FX - nr, NB - 5);
    c.quadraticCurveTo(FX - nr, NB + 2, FX - nr - 4, NB + 9);
    c.lineTo(FX - BR + k * 1.1, BY);
    c.quadraticCurveTo(FX - BR - 8 + k * 1.2, BASE - 2 - k * 0.3, FX - BRX + k, BASE - k * 0.2);
    c.ellipse(FX, BASE - k * 0.2, BRX - k, BRY - k * 0.45, 0, Math.PI, 0, true);
    c.quadraticCurveTo(FX + BR + 8 - k * 1.2, BASE - 2 - k * 0.3, FX + BR - k * 1.1, BY);
    c.lineTo(FX + nr + 4, NB + 9);
    c.quadraticCurveTo(FX + nr, NB + 2, FX + nr, NB - 5);
    c.lineTo(FX + nr, NT + k * 0.5);
    c.ellipse(FX, NT + k * 0.5, nr, RIMRY, 0, 0, Math.PI, true);
    c.closePath();
  }
  function flaskBack(c) {
    shadow(c, FX, BENCH, 250, 0.95);
    c.fillStyle = cylGrad(c, FX - BR - 4, FX + BR + 4, '170,215,235', 0.15); flaskPath(c, 0); c.fill();
    c.fillStyle = 'rgba(190,230,245,0.16)'; ell(c, FX, BASE - 3, BRX - 7, BRY - 3); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6; ell(c, FX, NT, NR, RIMRY, Math.PI, TAU); c.stroke();
  }
  function flaskLiquid(c, surf) {
    if (surf == null || surf >= BASE + 4) return;
    c.save(); flaskPath(c, 3); c.clip();
    const lg = c.createLinearGradient(FX - BR, 0, FX + BR, 0);
    lg.addColorStop(0, 'rgba(' + LIQ + ',0.5)'); lg.addColorStop(0.3, 'rgba(' + LIQ + ',0.3)'); lg.addColorStop(0.6, 'rgba(' + LIQ + ',0.34)'); lg.addColorStop(1, 'rgba(' + LIQ + ',0.55)');
    c.fillStyle = lg; c.fillRect(FX - BR - 12, surf, 2 * BR + 24, 120);
    const dg = c.createLinearGradient(0, surf, 0, BASE + 8);
    dg.addColorStop(0, 'rgba(14,90,120,0)'); dg.addColorStop(1, 'rgba(14,90,120,0.22)');
    c.fillStyle = dg; c.fillRect(FX - BR - 12, surf, 2 * BR + 24, 120);
    const rx = halfW(surf) - 4, ry = Math.max(2, rx * 0.14);
    c.fillStyle = 'rgba(' + LIQ + ',0.42)'; ell(c, FX, surf, rx, ry); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; ell(c, FX - rx * 0.2, surf - ry * 0.15, rx * 0.6, ry * 0.5); c.fill();
    c.strokeStyle = 'rgba(235,250,255,0.78)'; c.lineWidth = 1.5; ell(c, FX, surf, rx, ry, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(235,250,255,0.35)'; c.lineWidth = 1; ell(c, FX, surf, rx, ry, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function flaskFront(c) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const outline = k => {
      const nr = NR - k;
      c.beginPath();
      c.moveTo(FX - nr, NT + 1); c.lineTo(FX - nr, NB - 5); c.quadraticCurveTo(FX - nr, NB + 2, FX - nr - 4, NB + 9);
      c.lineTo(FX - BR + k * 1.1, BY); c.quadraticCurveTo(FX - BR - 8 + k * 1.2, BASE - 2 - k * 0.3, FX - BRX + k, BASE - k * 0.2);
      c.ellipse(FX, BASE - k * 0.2, BRX - k, BRY - k * 0.45, 0, Math.PI, 0, true);
      c.quadraticCurveTo(FX + BR + 8 - k * 1.2, BASE - 2 - k * 0.3, FX + BR - k * 1.1, BY);
      c.lineTo(FX + nr + 4, NB + 9); c.quadraticCurveTo(FX + nr, NB + 2, FX + nr, NB - 5); c.lineTo(FX + nr, NT + 1);
    };
    outline(0); c.strokeStyle = EDGE; c.lineWidth = 3.2; c.stroke();
    outline(3.4); c.strokeStyle = 'rgba(214,240,250,0.32)'; c.lineWidth = 1.2; c.stroke();
    const hl = c.createLinearGradient(0, NB, 0, BY);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.2, 'rgba(255,255,255,0.5)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.3)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = hl; c.lineWidth = 6; c.beginPath(); c.moveTo(FX - NR + 4, NB + 18); c.lineTo(FX - BR + 28, BY - 8); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 3; c.beginPath(); c.moveTo(FX + NR - 2, NB + 22); c.lineTo(FX + BR - 28, BY - 10); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.34)'; c.fillRect(FX - NR + 5, NT + 12, 3, NB - NT - 20);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; ell(c, FX, BASE - 1, BRX - 9, BRY - 2, Math.PI * 0.62, Math.PI * 0.86); c.stroke();
    c.strokeStyle = 'rgba(245,250,252,0.55)'; c.lineWidth = 1.4;
    [330, 355, 380].forEach((y, i) => { const w = halfW(y); c.beginPath(); c.moveTo(FX + w * 0.3, y); c.lineTo(FX + w * (i === 1 ? 0.62 : 0.5), y); c.stroke(); });
    c.strokeStyle = EDGE; c.lineWidth = 3.4; ell(c, FX, NT, NR + 2.6, RIMRY + 1, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.6)'; c.lineWidth = 1.5; ell(c, FX, NT, NR + 2.6, RIMRY + 1, Math.PI, TAU); c.stroke();
    /* 側管 */
    glassPipe(c, () => { c.beginPath(); c.moveTo(ARM.x0, ARM.y0); c.lineTo(ARM.x1, ARM.y1); }, 9);
    c.strokeStyle = EDGE; c.lineWidth = 1.4; ell(c, ARM.x1 + 0.5, ARM.y1, 1.8, 4.5); c.stroke();
    c.restore();
  }


  /* ══════════════ 大理石碎塊（主要成分 CaCO₃；白灰色、不規則塊狀） ══════════════
     下層 11 塊鋪在瓶底、上層 4 塊疊在中間；sc＝反應後變小的比例（1＝原本大小） */
  const NM = 15;
  const CHUNK = (function () {
    const o = [];
    for (let i = 0; i < 11; i++) {
      const r = 11 + hash(i * 5.3 + 1.1) * 4.5, dx = ((i + 0.5) / 11 * 2 - 1) * 76 + (hash(i * 1.37 + 0.2) - 0.5) * 6;
      o.push({ x: FX + dx, y: 411 - r * 0.45 - (1 - Math.pow(dx / 90, 2)) * 3, r, rot: hash(i * 7.9) * TAU, seed: i });
    }
    for (let i = 0; i < 4; i++) {
      const r = 10 + hash(i * 3.1 + 7.7) * 3.5, dx = (i - 1.5) * 30 + (hash(i * 2.9 + 4) - 0.5) * 8;
      o.push({ x: FX + dx, y: 394 - r * 0.2, r, rot: hash(i * 4.4 + 2) * TAU, seed: 20 + i });
    }
    return o;
  })();
  function chunk(c, x, y, r, rot, seed) {
    const n = 8;
    c.beginPath();
    for (let j = 0; j < n; j++) {
      const a = TAU * j / n + rot, jit = 0.74 + hash(seed * 13.1 + j * 2.3) * 0.34;
      const px = x + Math.cos(a) * r * jit * 1.12, py = y + Math.sin(a) * r * jit * 0.86;
      if (j) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0.5, x, y, r * 1.15);
    g.addColorStop(0, '#fbf9f3'); g.addColorStop(0.5, '#d8d3c7'); g.addColorStop(1, '#8e897e');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(92,88,80,0.95)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = 'rgba(120,128,132,0.55)';
    for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + (hash(seed * 3 + j) - 0.5) * r, y + (hash(seed * 5 + j * 1.7) - 0.5) * r * 0.8, 1.1, 0, TAU); c.fill(); }
  }
  /* landedN：已落到瓶底的塊數；falling：正在落下的塊；sc：反應後縮小比例 */
  function solids(c, landedN, falling, sc) {
    sc = sc == null ? 1 : sc;
    c.save(); flaskPath(c, 3); c.clip();
    for (let i = 0; i < NM && i < landedN; i++) {
      const h = CHUNK[i], rr = h.r * sc;
      chunk(c, h.x, h.y + (h.r - rr) * 0.7, rr, h.rot, h.seed);
    }
    c.restore();
    if (falling) falling.forEach(f => chunk(c, f.x, f.y, f.r, f.rot, f.seed));
  }

  /* ══════════════ 薊頭漏斗、橡皮塞 ══════════════ */
  const CT = 72, CRX = 36, STEM = 7, TIPY = 388;
  /* 倒液進薊頭漏斗的玻璃棒（老師 2026-12-10 退回「倒到外面去了」後重定）：上端高出杯口、從上方斜著進杯口
     （穿過杯口平面 y 72 時 x≈197，在杯口 164～236 內、離左緣 33），下端靠在杯內右壁；燒杯尖嘴貼在棒上 y≈46，比杯口高 26；燒杯頂不碰畫布頂的進度條 */
  const FROD = { tx: 152, ty: 30, bx: 222, by: 96, u: 0.242 };
  const STOP = { yt: 138, yb: 176 };
  function funnelOutline(c, dy) {
    c.moveTo(FX - CRX, CT + dy);
    c.bezierCurveTo(FX - CRX - 9, CT + 16 + dy, FX - 24, CT + 36 + dy, FX - STEM - 2, CT + 40 + dy); c.quadraticCurveTo(FX - STEM, CT + 42 + dy, FX - STEM, CT + 48 + dy);
    c.lineTo(FX - STEM, TIPY - 5 + dy); c.quadraticCurveTo(FX, TIPY + 3 + dy, FX + STEM, TIPY - 5 + dy);
    c.lineTo(FX + STEM, CT + 48 + dy); c.quadraticCurveTo(FX + STEM, CT + 42 + dy, FX + STEM + 2, CT + 40 + dy); c.bezierCurveTo(FX + 24, CT + 36 + dy, FX + CRX + 9, CT + 16 + dy, FX + CRX, CT + dy);
  }
  function funnelPath(c, dy) { c.beginPath(); funnelOutline(c, dy); c.ellipse(FX, CT + dy, CRX, 8, 0, 0, Math.PI, true); c.closePath(); }
  function cupInner(c, dy) {
    c.beginPath(); c.moveTo(FX - CRX + 3, CT + 1 + dy);
    c.bezierCurveTo(FX - CRX - 5, CT + 16 + dy, FX - 22, CT + 33 + dy, FX - STEM + 1, CT + 38 + dy); c.lineTo(FX - STEM + 2.5, CT + 46 + dy);
    c.lineTo(FX - STEM + 2.5, TIPY - 2 + dy); c.lineTo(FX + STEM - 2.5, TIPY - 2 + dy); c.lineTo(FX + STEM - 2.5, CT + 46 + dy);
    c.lineTo(FX + STEM - 1, CT + 38 + dy); c.bezierCurveTo(FX + 22, CT + 33 + dy, FX + CRX + 5, CT + 16 + dy, FX + CRX - 3, CT + 1 + dy); c.closePath();
  }
  /* o.dy、o.a、o.stemSurf 管內液面 y（null＝空）、o.cup 0～1 杯內液體、o.full 整根流滿 */
  function funnel(c, o) {
    const dy = o.dy || 0, a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = cylGrad(c, FX - CRX, FX + CRX, '170,215,235', 0.16); funnelPath(c, dy); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.4; ell(c, FX, CT + dy, CRX, 8, Math.PI, TAU); c.stroke();
    c.save(); cupInner(c, dy); c.clip();
    const lq = c.createLinearGradient(FX - 5, 0, FX + 5, 0); lq.addColorStop(0, 'rgba(' + LIQ + ',0.8)'); lq.addColorStop(0.4, 'rgba(' + LIQ + ',0.5)'); lq.addColorStop(1, 'rgba(' + LIQ + ',0.85)');
    c.fillStyle = lq;
    if (o.stemSurf != null && o.stemSurf < TIPY + dy) c.fillRect(FX - 12, o.stemSurf, 24, 300);
    if (o.full) c.fillRect(FX - 12, CT + 40 + dy, 24, 340);
    if ((o.cup || 0) > 0.02) {
      const ly = lerp(CT + 40, CT + 16, o.cup) + dy;
      c.fillStyle = 'rgba(' + LIQ + ',0.55)'; c.fillRect(FX - 40, ly, 80, 140);
      const rx = ly < CT + 36 + dy ? 6 + (CT + 36 + dy - ly) * 1.25 : 5;
      c.fillStyle = 'rgba(' + LIQ + ',0.5)'; ell(c, FX, ly, rx, Math.max(1.5, rx * 0.22)); c.fill();
      c.strokeStyle = 'rgba(240,252,255,0.8)'; c.lineWidth = 1.2; ell(c, FX, ly, rx, Math.max(1.5, rx * 0.22), 0, Math.PI); c.stroke();
    }
    c.restore();
    c.strokeStyle = EDGE; c.lineWidth = 2.8; c.beginPath(); funnelOutline(c, dy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(FX - CRX + 3, CT + 6 + dy); c.quadraticCurveTo(FX - CRX + 2, CT + 20 + dy, FX - 20, CT + 31 + dy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(FX - STEM + 2.6, CT + 52 + dy); c.lineTo(FX - STEM + 2.6, TIPY - 10 + dy); c.stroke();
    c.strokeStyle = EDGE; c.lineWidth = 3.2; ell(c, FX, CT + dy, CRX + 1.5, 8.6, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 1.6; ell(c, FX, CT + dy, CRX + 1.5, 8.6, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function stopper(c, dy, a) {
    if (a <= 0.02) return;
    const yt = STOP.yt + dy, yb = STOP.yb + dy;
    c.save(); c.globalAlpha *= a;
    const sg = c.createLinearGradient(FX - 33, 0, FX + 33, 0);
    sg.addColorStop(0, '#6e241b'); sg.addColorStop(0.32, '#c2523f'); sg.addColorStop(0.55, RUBBER); sg.addColorStop(1, RUB_D);   /* 紅橡皮塞（同 chem1_measure） */
    c.fillStyle = sg;
    c.beginPath(); c.moveTo(FX - 33, yt); c.lineTo(FX - 25, yb); c.ellipse(FX, yb, 25, 4.5, 0, Math.PI, 0, true); c.lineTo(FX + 33, yt); c.closePath(); c.fill();
    c.fillStyle = '#c0584a'; ell(c, FX, yt, 33, 6); c.fill();
    c.strokeStyle = 'rgba(255,190,170,0.5)'; c.lineWidth = 1.2; ell(c, FX, yt, 33, 6); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(FX - 26, yt + 5, 4, yb - yt - 7);
    c.fillStyle = '#3a120d'; ell(c, FX, yt, 8.5, 2.4); c.fill();
    c.restore();
  }

  /* ══════════════ 水槽、導管、橡皮管 ══════════════ */
  const TR = { x0: 480, x1: 815, back: 256, front: 270, bot: 428, surf: 292 };
  const TIP = { x: 600, y: 396 };
  function troughBack(c, a, R) {
    R = R || TR;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    shadow(c, (R.x0 + R.x1) / 2, BENCH + 1, R.x1 - R.x0 + 30, 0.7);
    c.fillStyle = 'rgba(170,215,235,0.08)'; c.fillRect(R.x0 + 7, R.back, R.x1 - R.x0 - 14, R.bot - R.back - 4);
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(R.x0 + 7, R.back); c.lineTo(R.x1 - 7, R.back); c.stroke();
    const wg = c.createLinearGradient(0, R.surf, 0, R.bot);
    wg.addColorStop(0, 'rgba(85,233,255,0.3)'); wg.addColorStop(1, 'rgba(14,116,144,0.52)');
    c.fillStyle = wg; c.fillRect(R.x0 + 3, R.surf - 6, R.x1 - R.x0 - 6, R.bot - R.surf + 2);
    c.fillStyle = 'rgba(160,240,255,0.22)';
    c.beginPath(); c.moveTo(R.x0 + 8, R.surf - 7); c.lineTo(R.x1 - 8, R.surf - 7); c.lineTo(R.x1 - 3, R.surf + 7); c.lineTo(R.x0 + 3, R.surf + 7); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(85,233,255,0.75)'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(R.x0 + 3, R.surf + 7); c.lineTo(R.x1 - 3, R.surf + 7); c.stroke();
    c.strokeStyle = 'rgba(200,250,255,0.35)'; c.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const x = R.x0 + 35 + i * (R.x1 - R.x0) * 0.3; c.beginPath(); c.moveTo(x, R.surf - 1 + i); c.lineTo(x + 44, R.surf - 1 + i); c.stroke(); }
    c.restore();
  }
  function troughFront(c, a, R) {
    R = R || TR;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,170,210,0.10)'; c.fillRect(R.x0 + 3, R.surf + 7, R.x1 - R.x0 - 6, R.bot - R.surf - 9);
    c.strokeStyle = EDGE; c.lineWidth = 3.2;
    W5.rr(c, R.x0, R.front, R.x1 - R.x0, R.bot - R.front, 8); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2; W5.rr(c, R.x0 + 4, R.front + 4, R.x1 - R.x0 - 8, R.bot - R.front - 8, 6); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(R.x0 + 1, R.front + 1); c.lineTo(R.x0 + 7, R.back); c.moveTo(R.x1 - 1, R.front + 1); c.lineTo(R.x1 - 7, R.back); c.stroke();
    const hl = c.createLinearGradient(0, R.front + 8, 0, R.bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.25, 'rgba(255,255,255,0.32)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(R.x0 + 16, R.front + 10, 5, R.bot - R.front - 20);
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(R.x1 - 24, R.front + 16, 3, R.bot - R.front - 34);
    c.restore();
  }
  const tubePath = c => () => {
    c.beginPath(); c.moveTo(454, 250);
    c.arcTo(505, 250, 505, 300, 16); c.arcTo(505, 414, 560, 414, 14); c.arcTo(TIP.x, 414, TIP.x, 370, 14); c.lineTo(TIP.x, TIP.y);
  };
  /* 橡皮管：套住側管末端 → 套住水槽導管的起點 (454,250)（導管往右走），兩端切線連續 */
  const ARMD = [ARM.x1 - ARM.x0, ARM.y1 - ARM.y0];
  const HOSE_P = hoseJoin(ARM.x1, ARM.y1, ARMD[0], ARMD[1], 454, 250, 1, 0, 80, 80);

  /* ══════════════ 集氣瓶＝廣口瓶（可旋轉；o.w／o.h 可換大小） ══════════════ */
  const JW = 96, JH = 208, JRY = JW * 0.13, JT = 170, JM = 378, JCY = (JT + JM) / 2;
  const JX_WAIT = 728, JX_COL = TIP.x, JX_UP = 886, JCY_UP = BENCH - JH / 2 - JRY;
  const JAR_GAS = '244,114,182', JAR_GA = [0.26, 0.12];      /* CO₂ 段淡粉紅（本頁 CO₂＝粉紅） */
  /* ══════════════ 廣口瓶（集氣用）：輪廓與 ChemGlass.wideJar 完全相同（2026-12-10 老師指正：排水集氣法用廣口瓶） ══════════════
     wideJar 本身不能倒置、不能分前後兩層，所以照它的同一組 path 在這裡畫（不改 ChemGlass）：
       ry＝0.13w、瓶頸半寬 nr＝0.32w、瓶頸下緣 top＋max(18, 0.13h)、肩膀 top＋max(46, 0.3h)、外翻瓶唇 nr＋5、唇高 7。
     (x, y)＝瓶身中心（瓶口橢圓中心與瓶底橢圓中心的中點）；ang＝0 倒立（瓶口朝下）、ang＝π 正立。
     o.w／o.h 瓶寬、總高；o.water 0～1 從瓶口算起被水佔的長度比例；o.fromBase 正立時水從瓶底往上；o.cover 氣體段加深；
     o.gas 'r,g,b' 氣體淡色；o.plate 0～1 玻璃片（沿瓶口平移 o.plateOff）；o.part 'back'｜'front'｜省略＝全畫；o.shadow 桌面陰影 */
  function wjGeo(w, h) {
    const hh = h / 2, ry = w * 0.13, nr = w * 0.32, nry = ry * nr / (w / 2), top = -hh, bot = hh;
    return { w, h, hh, ry, nr, nry, top, bot, neckBot: top + Math.max(18, h * 0.13), shY: top + Math.max(46, h * 0.3), lr: nr + 5, lry: nry * (nr + 5) / nr };
  }
  /* 正立座標（瓶口 top 在上）高度 yy 處的內半寬 */
  function wjHalf(g, yy) {
    if (yy <= g.neckBot) return g.nr;
    if (yy >= g.shY) return g.w / 2;
    return g.nr + (g.w / 2 - g.nr) * Math.sin((yy - g.neckBot) / (g.shY - g.neckBot) * Math.PI / 2);
  }
  /* 畫面上高度 sy 處（瓶身中心 cy，倒立或正立）的外半寬：給繞瓶外的氣泡、標示用 */
  function wjHalfAt(cy, sy, inverted, w, h) { const g = wjGeo(w || JW, h || JH); return wjHalf(g, inverted ? cy - sy : sy - cy); }
  function wjSide(c, g) {
    const x0 = -g.w / 2, x1 = g.w / 2, nr = g.nr, nb = g.neckBot, sh = g.shY;
    c.beginPath(); c.moveTo(-nr, g.top);
    c.lineTo(-nr, nb); c.bezierCurveTo(-nr - 4, nb + (sh - nb) * 0.45, x0, nb + (sh - nb) * 0.35, x0, sh);
    c.lineTo(x0, g.bot); c.ellipse(0, g.bot, g.w / 2, g.ry, 0, Math.PI, 0, true); c.lineTo(x1, sh);
    c.bezierCurveTo(x1, nb + (sh - nb) * 0.35, nr + 4, nb + (sh - nb) * 0.45, nr, nb);
    c.lineTo(nr, g.top); c.ellipse(0, g.top, nr, g.nry, 0, 0, Math.PI, true); c.closePath();
  }
  function jar(c, x, y, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const g = wjGeo(o.w || JW, o.h || JH), part = o.part || 'all', hw = g.w / 2, wall = 5, nb = g.neckBot, sh = g.shY;
    if (o.shadow && part !== 'front') shadow(c, x, BENCH, g.w * 1.3, o.shadow);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang + Math.PI); c.lineJoin = 'round'; c.lineCap = 'round';
    if (part !== 'front') {
      c.fillStyle = cylGrad(c, -hw, hw, '160,210,225', 0.2); wjSide(c, g); c.fill();
      c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6; ell(c, 0, g.top, g.nr, g.nry, Math.PI, TAU); c.stroke();
      c.strokeStyle = 'rgba(200,235,248,0.22)'; c.lineWidth = 1.4; ell(c, 0, sh, hw - 2, g.ry, Math.PI, TAU); c.stroke();
      const wl = clamp01(o.water || 0), lo = g.top - g.lry - 4, hi = g.bot + g.ry + 2;
      let w0, w1;                                   /* 水佔的範圍（正立座標） */
      if (o.fromBase) { w1 = hi; w0 = wl >= 0.995 ? lo : g.bot - 4 - wl * (g.h - 8); }
      else { w0 = lo; w1 = wl >= 0.995 ? hi : g.top + wl * (g.h - 6); }
      c.save(); wjSide(c, g); c.clip();
      if (wl < 1) {
        const g0 = o.fromBase ? lo : w1, g1 = o.fromBase ? w0 : hi;
        if (o.cover) { c.fillStyle = 'rgba(16,44,38,0.6)'; c.fillRect(-hw - 2, g0, g.w + 4, g1 - g0); }
        const gas = o.gas || JAR_GAS;
        if (gas) {
          const gg = c.createLinearGradient(0, g.bot, 0, g.top);
          gg.addColorStop(0, 'rgba(' + gas + ',' + JAR_GA[0] + ')'); gg.addColorStop(1, 'rgba(' + gas + ',' + JAR_GA[1] + ')');
          c.fillStyle = gg;
        } else c.fillStyle = 'rgba(225,240,245,0.07)';
        c.fillRect(-hw - 2, g0, g.w + 4, g1 - g0);
      }
      if (wl > 0.002) {
        const wg = c.createLinearGradient(-hw, 0, hw, 0);
        wg.addColorStop(0, 'rgba(60,200,240,0.62)'); wg.addColorStop(0.3, 'rgba(85,233,255,0.4)'); wg.addColorStop(0.65, 'rgba(60,200,240,0.46)'); wg.addColorStop(1, 'rgba(10,130,190,0.66)');
        c.fillStyle = wg; c.fillRect(-hw - 2, w0, g.w + 4, w1 - w0);
      }
      c.restore();
      if (wl > 0.01 && wl < 0.99) {
        const sy = o.fromBase ? w0 : w1, rx = wjHalf(g, sy) - 3, ry = Math.max(2, rx * 0.15);
        c.fillStyle = 'rgba(140,235,255,0.32)'; ell(c, 0, sy, rx, ry); c.fill();
        c.strokeStyle = 'rgba(200,250,255,0.85)'; c.lineWidth = 1.6; ell(c, 0, sy, rx, ry, 0, Math.PI); c.stroke();
      }
    }
    if (part !== 'back') {
      const x0 = -hw, x1 = hw, nr = g.nr;
      c.strokeStyle = EDGE; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-nr, g.top); c.lineTo(-nr, nb); c.bezierCurveTo(-nr - 4, nb + (sh - nb) * 0.45, x0, nb + (sh - nb) * 0.35, x0, sh);
      c.lineTo(x0, g.bot); c.ellipse(0, g.bot, hw, g.ry, 0, Math.PI, 0, true); c.lineTo(x1, sh);
      c.bezierCurveTo(x1, nb + (sh - nb) * 0.35, nr + 4, nb + (sh - nb) * 0.45, nr, nb); c.lineTo(nr, g.top); c.stroke();
      c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x0 + wall, sh + 4); c.lineTo(x0 + wall, g.bot - 4); c.moveTo(x1 - wall, sh + 4); c.lineTo(x1 - wall, g.bot - 4);
      c.moveTo(-nr + 4, g.top + 10); c.lineTo(-nr + 4, nb); c.moveTo(nr - 4, g.top + 10); c.lineTo(nr - 4, nb); c.stroke();
      c.strokeStyle = 'rgba(214,240,250,0.4)'; c.lineWidth = 1.4; ell(c, 0, nb + 1, nr + 1, g.nry, 0, Math.PI); c.stroke();
      const hl = c.createLinearGradient(0, sh, 0, g.bot);
      hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.12, 'rgba(255,255,255,0.42)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.fillRect(x0 + g.w * 0.12, sh, Math.max(3, g.w * 0.045), g.bot - sh - 6);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x1 - g.w * 0.16, sh + 8, Math.max(2, g.w * 0.025), g.bot - sh - 22);
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-nr * 0.7, g.top + 10, 3, nb - g.top - 8);
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-nr - 2, nb + 6); c.quadraticCurveTo(x0 + 8, nb + (sh - nb) * 0.4, x0 + 10, sh + 6); c.stroke();
      const lr = g.lr, lry = g.lry, lh = 7;
      c.fillStyle = 'rgba(215,240,250,0.32)';
      c.beginPath(); c.moveTo(-lr, g.top); c.lineTo(-lr, g.top + lh); c.ellipse(0, g.top + lh, lr, lry, 0, Math.PI, 0, true); c.lineTo(lr, g.top); c.ellipse(0, g.top, lr, lry, 0, 0, Math.PI, false); c.closePath(); c.fill();
      c.strokeStyle = EDGE; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-lr, g.top); c.lineTo(-lr, g.top + lh); c.ellipse(0, g.top + lh, lr, lry, 0, Math.PI, 0, true); c.lineTo(lr, g.top); c.stroke();
      ell(c, 0, g.top, lr, lry); c.stroke();
      c.strokeStyle = 'rgba(225,240,245,0.5)'; c.lineWidth = 1.4; ell(c, 0, g.top, nr - 1, g.nry * 0.92); c.stroke();
    }
    c.restore();
    /* 玻璃片：整片蓋住瓶口（外翻瓶唇）橢圓，前後緣都超出瓶唇 */
    const pa = clamp01(o.plate == null ? 0 : o.plate);
    if (part !== 'back' && pa > 0.02) {
      const mx = x - Math.sin(ang) * (g.hh + 2), my = y + Math.cos(ang) * (g.hh + 2), a2 = ang < Math.PI / 2 ? ang : ang - Math.PI;
      const off = o.plateOff || 0, pw = 2 * g.lr + 22, y0 = -g.lry - 6, y1 = g.lry + 6, sk = 7;
      c.save(); c.globalAlpha *= a * pa; c.translate(mx, my); c.rotate(a2); c.translate(off, 0);
      c.fillStyle = 'rgba(205,238,250,0.32)'; c.strokeStyle = 'rgba(225,245,252,0.95)'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(-pw / 2 + sk, y0); c.lineTo(pw / 2 + sk, y0); c.lineTo(pw / 2 - sk, y1); c.lineTo(-pw / 2 - sk, y1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(205,238,250,0.55)'; c.fillRect(-pw / 2 - sk, y1, pw, 4.5);
      c.strokeStyle = 'rgba(225,245,252,0.8)'; c.lineWidth = 1; c.strokeRect(-pw / 2 - sk, y1, pw, 4.5);
      c.restore();
    }
  }

  /* ══════════════ 氣泡群 ══════════════ */
  function flaskBubbles(c, t, surf, inten, sc) {
    sc = sc == null ? 1 : sc;
    if (inten <= 0.02) return;
    c.save(); flaskPath(c, 4); c.clip();
    const n = 26;
    for (let i = 0; i < n; i++) {
      if (i >= n * inten) break;
      const sp = 0.42 + (i % 4) * 0.08, cyc = (t * sp + hash(i * 1.3)) % 1;
      const ch = CHUNK[(i * 7) % NM], x = ch.x + (hash(i * 3.3 + 0.7) - 0.5) * ch.r * 1.4 * sc + Math.sin(t * 2 + i) * 2.5, y0 = ch.y + (ch.r - ch.r * sc) * 0.7 - ch.r * sc * 0.75;
      const y = y0 - cyc * (y0 - surf - 2);
      bubble(c, x, y, 1.9 + (i % 3) * 1.1, 1 - cyc * 0.25);
    }
    /* 液面上的細泡沫 */
    c.fillStyle = 'rgba(240,250,255,' + 0.55 * inten + ')';
    for (let i = 0; i < 16; i++) {
      const rx = halfW(surf) - 10, x = FX - rx + hash(i * 2.2 + 5) * rx * 2, y = surf - 1 + Math.sin(t * 4 + i) * 1.2;
      c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.6, 0, TAU); c.fill();
    }
    c.restore();
  }
  /* 導管口冒出的氣泡，上升到 topY（水槽水面或瓶內水面） */
  function tipBubbles(c, t, topY, a, P) {
    if (a <= 0.02) return;
    P = P || TIP;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const cyc = (t * 0.8 + i / n) % 1, y = P.y - 5 - cyc * (P.y - 5 - topY);
      if (y > topY + 1) bubble(c, P.x + Math.sin(i * 2.4 + t * 3) * 3.5 * cyc, y, 2.8 + (i % 3) * 0.9, a);
    }
  }
  function ripple(c, x, y, t, a) {
    if (a <= 0.02) return;
    const k = (t * 1.5) % 1; c.save(); c.globalAlpha *= a * 0.8 * (1 - k); c.strokeStyle = 'rgba(220,250,255,0.9)'; c.lineWidth = 1.4;
    ell(c, x, y, 4 + k * 18, 1.5 + k * 4); c.stroke(); c.restore();
  }

  /* ══════════════ 整套裝置 ══════════════
     st: surf 瓶內液面、landed 已落底的顆粒數、falling、fA 漏斗透明度、fDy、cup、full、stemLift、
         rubberA、troughA、tubeA、jar {x,y,ang,water,plate,plateOff,a,inTrough}、tipA、flaskBub、t */
  function apparatus(c, st) {
    const t = st.t, J = st.jar;
    const inT = J && J.inTrough;
    /* 1. 水槽後半、導管、導管口氣泡、集氣瓶 */
    troughBack(c, st.troughA || 0);
    if ((st.tubeA || 0) > 0.02) { c.save(); c.globalAlpha *= st.tubeA; glassPipe(c, (st.tubePath || tubePath)(c), 9); c.restore(); }
    const tipInJar = inT && Math.abs(J.x - TIP.x) < JW * 0.32 - 6;          /* 導管口要在窄瓶口正下方 */
    const jarSurfY = inT ? (J.y + JH / 2) - clamp01(J.water) * (JH - 6) : 0;
    if (inT) jar(c, J.x, J.y, 0, Object.assign({ cover: true, part: 'back' }, J));
    if ((st.tipA || 0) > 0.02) {
      const top = tipInJar ? jarSurfY + 3 : TR.surf + 3;
      tipBubbles(c, t, top, st.tipA);
      if (tipInJar) ripple(c, TIP.x + 4, jarSurfY, t, st.tipA * (J.water > 0.03 ? 1 : 0)); else ripple(c, TIP.x, TR.surf, t, st.tipA);
    }
    if (st.overflow > 0.02 && inT) {
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, cyc = (t * 0.9 + i * 0.27) % 1, y = JM + 6 - cyc * (JM + 6 - TR.surf - 2);
        bubble(c, J.x + side * (wjHalfAt(J.y, y, true) + 6 + cyc * 4), y, 2.8 + (i % 2), st.overflow);   /* 從瓶口冒出、沿瓶肩瓶身外側上升 */
      }
    }
    if (inT) {
      jar(c, J.x, J.y, 0, Object.assign({ part: 'front' }, J));
      c.save(); c.globalAlpha *= (J.a == null ? 1 : J.a) * 0.85; c.strokeStyle = 'rgba(160,240,255,0.7)'; c.lineWidth = 1.6;
      ell(c, J.x, TR.surf, JW / 2 + 3, 5, 0, Math.PI); c.stroke(); c.restore();
    }
    troughFront(c, st.troughA || 0);
    /* 2. 錐形瓶、固體、液體、氣泡、漏斗、塞子 */
    flaskBack(c);
    flaskLiquid(c, st.surf);
    solids(c, st.landed == null ? NM : st.landed, st.falling, st.sc);   /* 固體畫在液體色之後，黑色粉末才不會被染成藍灰 */
    flaskBubbles(c, t, st.surf == null ? BASE : st.surf, st.flaskBub || 0, st.sc);
    const fA = st.fA || 0, dy = st.fDy || 0;
    const stemSurf = st.surf == null ? null : st.surf - (st.stemLift || 0);
    if (fA > 0.02) funnel(c, { dy, a: fA, stemSurf, cup: st.cup, full: st.full });
    if (st.beforeFront) st.beforeFront(c);
    if (fA > 0.02) stopper(c, dy, fA);
    flaskFront(c);
    if (fA > 0.02) { c.save(); c.beginPath(); c.rect(0, 0, 960, STOP.yt + dy); c.clip(); funnel(c, { dy, a: fA, stemSurf, cup: st.cup, full: st.full }); c.restore(); }
    /* 3. 橡皮管 */
    hose(c, st.hoseP || HOSE_P, st.rubberA || 0);
    /* 4. 離開水槽的集氣瓶 */
    if (J && !inT) jar(c, J.x, J.y, J.ang || 0, Object.assign({ shadow: E(J.ang || 0, 2.9, 3.14) }, J));
  }

  /* ══════════════ 藥匙（不畫手） ══════════════ */
  function spoon(c, x, y, tilt, load, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(tilt); c.lineCap = 'round';
    c.strokeStyle = '#5b6770'; c.lineWidth = 9; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-150, -22); c.stroke();
    c.strokeStyle = '#c3ccd2'; c.lineWidth = 5.5; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-150, -22); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-18, -5); c.lineTo(-146, -24); c.stroke();
    const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#8e9aa2'); g.addColorStop(0.4, '#e3e8eb'); g.addColorStop(1, '#7c8890');
    c.fillStyle = g; ell(c, 0, 0, 19, 10); c.fill();
    c.strokeStyle = '#4b555c'; c.lineWidth = 1.4; ell(c, 0, 0, 19, 10); c.stroke();
    if (load > 0.03) {
      c.fillStyle = '#dcd7cb'; c.beginPath(); c.ellipse(0, -1, 15 * Math.sqrt(load), 4 + 6 * load, 0, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(110,105,96,0.7)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-8 + i * 4, -3 - (i % 2) * 3 * load, 1.4, 0, TAU); c.fill(); }
    }
    c.restore();
  }

  /* ══════════════ 線香（不畫手） ══════════════
     (x,y)＝燃燒端；ang＝從燃燒端指向握持端的方向；mode 'ember'（暗紅火星）或 'flame'（燒得更旺、發亮） */
  function splint(c, x, y, ang, len, t, ember, bright, a) {
    if (a <= 0.02) return;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    c.strokeStyle = '#3a2614'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + ux * 6, y + uy * 6); c.lineTo(x + ux * len, y + uy * len); c.stroke();
    c.strokeStyle = '#b07a45'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + ux * 8, y + uy * 8); c.lineTo(x + ux * len, y + uy * len); c.stroke();
    c.strokeStyle = 'rgba(255,225,180,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + ux * 10 - uy * 1.5, y + uy * 10 + ux * 1.5); c.lineTo(x + ux * len - uy * 1.5, y + uy * len + ux * 1.5); c.stroke();
    /* 燒過的灰黑端 */
    c.strokeStyle = '#4a4440'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + ux * 14, y + uy * 14); c.stroke();
    if (ember > 0.02) {
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + x);
      W5.glow(c, x, y, 16 + 6 * fl, '#ff4d2a', 0.55 * ember);
      c.fillStyle = W5.mix('#5a1a10', '#ff5a2a', ember * fl); c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill();
    }
    if (bright > 0.02) {
      W5.glow(c, x, y - 10, 70 * bright, '#fff2b0', 0.75 * bright);
      W5.glow(c, x, y, 26 * bright, '#ffffff', 0.9 * bright);
      C3.flame(c, x, y + 4, 54 * bright, t, { a: bright, w: 18 * bright, seed: 3 });
      c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
    }
    c.restore();
  }


  function water(c, x, y, r, ang, a) { if (a > 0.02) C3.h2o(c, x, y, r, ang, { a, label: true }); }
  /* ══════════════ 分子、離子（放大鏡內） ══════════════ */
  /* CaCO₃ 單位：Ca 在左，CO₃ 在右（C 在中、3 個 O 呈三角） */
  function caco3(c, x, y, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const cx = x + 14, d = 27;
    const Os = [[cx, y - d], [cx + d * 0.87, y + d * 0.5], [cx - d * 0.87, y + d * 0.5]];
    Os.forEach(o => C3.bond(c, cx, y, o[0], o[1], { lw: 3 }));
    Os.forEach(o => C3.atom(c, o[0], o[1], 'O', 14, { label: true }));
    C3.atom(c, cx, y, 'C', 14, { label: true });
    C3.atom(c, x - 36, y + 4, 'Ca', 18, { label: true });
    c.restore();
  }
  /* HCl：小 H＋綠 Cl；ang＝H 所在方向 */
  function hcl(c, x, y, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const hx = x + Math.cos(ang) * 20, hy = y + Math.sin(ang) * 20;
    C3.bond(c, x, y, hx, hy, { lw: 3 });
    C3.atom(c, hx, hy, 'H', 10, { label: false });
    C3.atom(c, x, y, 'Cl', 16, { label: true });
    c.restore();
  }

  /* ══════════════ 第 1 步：同一套裝置，換成大理石 ══════════════ */
  const DROP0 = 1.5, DROP1 = 3.2, FALL = 0.5;
  function chunkFall(i, u) {
    const s0 = DROP0 + (i / NM) * (DROP1 - DROP0), k = (u - s0) / FALL;
    if (k < 0) return { state: 0 };
    if (k >= 1) return { state: 2 };
    const h = CHUNK[i], x0 = FX + 4 + (hash(i * 9.3) - 0.5) * 6, y0 = 132;
    const y = lerp(y0, h.y, k * k), sp = seg(y, NB - 10, h.y);
    return { state: 1, x: lerp(x0, h.x, sp * sp), y, r: h.r, rot: h.rot + k * 1.5, seed: h.seed };
  }
  /* 小對照框：氧氣 vs 二氧化碳 用的藥品 */
  function swapBox(c, aBox, a1, a2) {
    C3.panel(c, 500, 84, 440, 92, { a: aBox, bg: 'rgba(11,26,21,0.92)', col: 'rgba(246,243,234,0.3)' });
    T(c, a1, L('氧氣 O₂：二氧化錳＋雙氧水', 'O₂: MnO₂ + H₂O₂ solution'), 520, 108, GREEN, 22, 'left', false, 404);
    T(c, a2, L('二氧化碳 CO₂：大理石＋稀鹽酸', 'CO₂: marble + dilute HCl'), 520, 150, PINK, 22, 'left', false, 404);
  }
  function step1(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    let landed = 0; const falling = [];
    for (let i = 0; i < NM; i++) { const f = chunkFall(i, u); if (f.state === 2) landed++; else if (f.state === 1) falling.push(f); }
    const pApp = u < 4.0 ? 0 : u < 7.9 ? E(u, 4.0, 4.7) : 1 - E(u, 7.9, 8.5);
    const pK = seg(u, 4.8, 7.6);
    const surf = pK > 0 ? lerp(BASE + 8, W1, ease(pK)) : null;
    const fA = E(u, 8.4, 9.0), fDy = -40 * (1 - E(u, 8.4, 9.7));
    const rubA = E(u, 9.5, 10.1), trA = E(u, 9.7, 10.3), tubeA = E(u, 9.9, 10.5);
    apparatus(c, { t, surf, landed, falling, fA, fDy, rubberA: rubA, troughA: trA, tubeA, beforeFront: cc => {
      if (pApp > 0.01) ChemPour.pourAlongRod(cc, { rod: { tx: 182, ty: 106, bx: 216, by: 396 }, u: 0.07, R: 34, H: 80, f0: 0.55, f1: 0.06,
        pour: pK, app: pApp, from: { x: 70, y: 120 }, surfY: surf == null ? BASE : surf, col: POUR_COL, t, rodA: pApp });
    } });
    /* 藥匙：把大理石碎塊送到瓶口上方 → 傾斜倒入 → 移開 */
    const sIn = E(u, 0.4, 1.2), sOut = E(u, 3.4, 4.0), tilt = 0.42 * E(u, 1.2, 1.5) * (1 - sOut);
    const sx = lerp(lerp(60, FX + 4, sIn), 40, sOut), sy = lerp(lerp(178, 126, sIn), 150, sOut);
    spoon(c, sx, sy, tilt, 1 - seg(u, DROP0, DROP1), Math.min(E(u, 0.3, 0.8), 1 - sOut));
    /* 標示 */
    const aM = E(u, 3.0, 3.6);
    T(c, aM, L('大理石碎塊（主要成分 CaCO₃）', 'Marble chips (mainly CaCO₃)'), FX, 458, YEL, 22, 'center', false, 380);
    ptr(c, aM, FX, 445, FX, 414, YEL);
    if (u > 4.6 && u < 8.4) T(c, E(u, 4.6, 5.2) * (1 - E(u, 7.9, 8.4)), L('水', 'Water'), 84, 196, TEAL, 22);
    const aW = E(u, 7.6, 8.1) * (1 - E(u, 9.2, 9.7));
    T(c, aW, L('少量水：剛好蓋過大理石', 'A little water: just covers it'), 330, 344, TEAL, 22, 'left', false, 600);
    ptr(c, aW, 324, 348, 286, W1 + 2, TEAL);
    T(c, E(u, 9.0, 9.5), L('薊頭漏斗', 'Thistle funnel'), 156, 104, WHITE, 22, 'right');
    const aSeal = E(u, 9.8, 10.3);
    T(c, aSeal, L('液封', 'Liquid seal'), 12, 282, YEL, 22, 'left');
    ptr(c, aSeal, 40, 296, FX - 5, TIPY - 4, YEL);
    swapBox(c, E(u, 0.1, 0.7), E(u, 0.1, 0.7), E(u, 1.0, 1.6));
    caption(c, E(u, 4.6, 5.2) * (1 - E(u, 8.6, 9.1)), L('燒杯尖嘴貼著玻璃棒，水沿玻璃棒流下', 'Beaker spout on the rod: water runs down the rod'), TEAL);
    caption(c, E(u, 10.4, 11.0), L('同一套裝置：只把固體和液體換掉', 'Same setup: only the solid and the liquid change'), YEL);
  }

  /* ══════════════ 第 2 步：加入稀鹽酸＋微觀 ══════════════ */
  const LP2 = { x: 712, y: 224, r: 130 };
  const PAN2 = { x: 474, y: 84, w: 476, h: 364 };
  const SC_END = 0.74;                                   /* 反應後大理石縮小到的比例 */
  function micro2(c, u, t) {
    const cx = LP2.x, cy = LP2.y, r = LP2.r, surfTop = cy + 66, sy = surfTop - 20;
    const bg = c.createLinearGradient(0, cy - r, 0, cy + r);
    bg.addColorStop(0, 'rgba(40,110,140,0.55)'); bg.addColorStop(1, 'rgba(25,80,110,0.7)');
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    /* 大理石表面（CaCO₃ 晶體）：白灰色，淡淡的格點 */
    const g = c.createLinearGradient(0, surfTop, 0, cy + r);
    g.addColorStop(0, '#e9e5da'); g.addColorStop(0.3, '#c4bfb2'); g.addColorStop(1, '#9a958a');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - r, surfTop + 4);
    for (let i = 0; i <= 12; i++) c.lineTo(cx - r + i * (r * 2 / 12), surfTop + (i % 2 ? -2 : 3));
    c.lineTo(cx + r, cy + r); c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) {
      const x = cx - r + 10 + i * 22 + (row % 2) * 11, y = surfTop + 14 + row * 18;
      c.fillStyle = (i + row) % 2 ? 'rgba(125,143,156,0.55)' : 'rgba(250,250,245,0.6)';
      c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
    }
    /* 反應：CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂ */
    const down = E(u, 5.0, 6.6), fl = Math.max(0, 1 - Math.abs(u - 7.1) / 0.45), out = E(u, 7.3, 9.3);
    const ra = 1 - E(u, 6.95, 7.2), pa = E(u, 6.95, 7.25);
    const jg = u < 6.9 ? C3.jig(3, t, 3) : { x: 0, y: 0 };
    caco3(c, cx, sy, ra);
    const h1 = [lerp(cx - 92, cx - 54, down) + jg.x, lerp(cy - 76, sy - 46, down) + jg.y];
    const h2 = [lerp(cx + 90, cx + 62, down) - jg.x, lerp(cy - 66, sy - 34, down) + jg.y];
    hcl(c, h1[0], h1[1], -2.4, ra);
    hcl(c, h2[0], h2[1], -0.6, ra);
    T(c, E(u, 4.8, 5.3) * ra, 'HCl', h1[0], h1[1] - 32, WHITE, 22, 'center', true);
    T(c, E(u, 4.8, 5.3) * ra, 'HCl', h2[0] + 6, h2[1] - 32, WHITE, 22, 'center', true);
    if (fl > 0) C3.flash(c, cx, sy - 14, fl, YEL, 36);
    const wob = u > 9.3 ? Math.sin(t * 2) * 3 : 0;
    /* 產物：CO₂ 在氣泡裡上升；H₂O 留在水中；Ca²⁺、Cl⁻ 散開（CaCl₂ 溶在水中） */
    const by = lerp(sy - 20, cy - 70, out), bx = lerp(cx, cx - 18, out);
    if (pa > 0.02 && out > 0.1) {
      c.save(); c.globalAlpha *= E(u, 7.5, 8.3);
      c.fillStyle = 'rgba(240,250,255,0.10)'; c.strokeStyle = 'rgba(242,250,255,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.arc(bx, by, 40, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(bx - 16, by - 20, 4, 0, TAU); c.fill();
      c.restore();
    }
    C3.co2(c, bx, by + wob * 0.5, 13, 0, { a: pa, label: false });
    water(c, lerp(cx - 20, cx - 84, out), lerp(sy - 26, cy + 4, out) + wob, 15, -Math.PI / 2 - 0.2, pa);
    const ions = [[cx - 36, sy + 4, cx + 66, cy - 8, 'Ca'], [h1[0], h1[1], cx + 26, cy + 36, 'Cl'], [h2[0], h2[1], cx + 104, cy + 30, 'Cl']];
    ions.forEach((q, i) => {
      const jj = u > 9.3 ? C3.jig(11 + i, t, 3) : { x: 0, y: 0 };
      C3.ion(c, lerp(q[0], q[2], out) + jj.x, lerp(q[1], q[3], out) + jj.y, q[4] === 'Ca' ? 15 : 13, q[4], { a: pa, tag: out > 0.95 });
    });
    const aP = E(u, 9.0, 9.6);
    T(c, aP, 'CO₂', bx + 48, by - 16, PINK, 22, 'left', true);
    T(c, aP, 'H₂O', cx - 84, cy + 40, TEAL, 22, 'center', true);
    T(c, aP, 'CaCl₂', cx + 66, cy - 40, GREEN, 22, 'center', true);
    T(c, E(u, 4.6, 5.1), L('大理石 CaCO₃', 'Marble CaCO₃'), cx, surfTop + 34, WHITE, 22, 'center', false, 220);
  }
  function step2(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const pApp = u < 3.4 ? E(u, 0, 0.8) : 1 - E(u, 3.4, 4.0);
    const pK = seg(u, 0.85, 3.2);
    const flowing = pK > 0.01 && pK < 0.995 && pApp > 0.98;
    const cup = flowing ? clamp01(pK * 4) : pK >= 0.995 ? clamp01(1 - (u - 3.2) / 0.5) : 0;
    const surf = lerp(W1, W3, ease(seg(u, 1.1, 3.8)));
    const bub = E(u, 1.1, 2.0);
    const sc = lerp(1, SC_END, ease(seg(u, 1.6, 14.0)));
    apparatus(c, { t, surf, sc, fA: 1, cup, full: cup > 0.02, stemLift: 10 * bub, rubberA: 1, troughA: 1, tubeA: 1,
      tipA: E(u, 2.2, 2.8), flaskBub: bub });
    if (pApp > 0.01) ChemPour.pourAlongRod(c, { rod: FROD, u: FROD.u, R: 19, H: 44, f0: 0.6, f1: 0.05,
      pour: pK, app: pApp, from: { x: 70, y: 54 }, surfY: CT + 20, col: POUR_COL, t, rodA: pApp });
    T(c, E(u, 0.4, 0.9) * (1 - E(u, 3.6, 4.2)), L('稀鹽酸', 'Dilute HCl'), 165, 206, TEAL, 22, 'right');
    T(c, E(u, 1.6, 2.1), L('大理石表面冒泡！', 'Fizzing!'), 370, 130, YEL, 22, 'center', false, 190);
    const aS = E(u, 11.4, 12.0);
    T(c, aS, L('大理石慢慢變小', 'The marble slowly shrinks'), FX, 458, YEL, 22, 'center', false, 380);
    ptr(c, aS, FX, 445, FX, 414, YEL);
    const pa = E(u, 4.0, 4.6);
    if (pa > 0.02) {
      C3.panel(c, PAN2.x, PAN2.y, PAN2.w, PAN2.h, { a: pa, bg: '#10251e', col: 'rgba(255,224,102,0.45)' });
      C3.loupe(c, LP2.x, LP2.y, LP2.r, pa, cc => micro2(cc, u, t), { from: [FX + 26, 404], handle: false });
      T(c, E(u, 9.4, 10.0), L('CaCl₂ 溶在水中（變成離子散開）', 'CaCl₂ dissolves (ions spread out)'), LP2.x, 378, GREEN, 22, 'center', false, 456);
      P(c, E(u, 10.0, 10.6), 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', LP2.x, 420, YEL, 22, 'center', true);
    }
    caption(c, E(u, 10.8, 11.4), L('大理石和稀鹽酸反應，產生二氧化碳氣體', 'Marble reacts with dilute HCl and gives off CO₂ gas'), YEL);
  }

  /* ══════════════ 第 3 步：兩種收集法（左右對照） ══════════════ */
  const PL = { x: 326, y: 84, w: 306, h: 392 }, PR = { x: 644, y: 84, w: 306, h: 392 };
  const TL = { x0: 344, x1: 614, back: 262, front: 274, bot: 424, surf: 300 };
  const TIPL = { x: 470, y: 392 };
  const MJW = 70, MJH = 150, LJY = 384 - MJH / 2, LJ_WAIT = 560;   /* 瓶口 y 384：導管口 (y 392) 在窄瓶口正下方 */
  const RJX = 800, RJW = 80, RJH = 176, RJY = BENCH - RJH / 2 - RJW * 0.13, RTX = RJX + 18;   /* 導管貼著窄瓶口右側伸到瓶底，玻璃片蓋住其餘大部分 */
  const RJ_TOP = RJY - RJH / 2, RJ_BOT = RJY + RJH / 2;
  const HOSE3 = hoseJoin(ARM.x1, ARM.y1, ARMD[0], ARMD[1], 332, 196, 1, 0, 26, 26);   /* 套住側管 → 套住左欄導管起點 */
  const tubeL = c => () => {
    c.beginPath(); c.moveTo(332, 196);
    c.arcTo(384, 196, 384, 240, 14); c.arcTo(384, 410, 430, 410, 14); c.arcTo(TIPL.x, 410, TIPL.x, 380, 14); c.lineTo(TIPL.x, TIPL.y);
  };
  const tubeR = c => () => { c.beginPath(); c.moveTo(690, 180); c.arcTo(RTX, 180, RTX, 220, 14); c.lineTo(RTX, RJ_BOT - 14); };
  /* 右欄導管左端：一段橡皮管從面板左緣彎進來，箍口套住玻璃管起點 (690,180)（另一端示意接發生裝置） */
  const HOSE_R = [[PR.x - 20, 236], [PR.x + 26, 236], [690 - 30, 180], [702, 180]];
  /* 右欄玻璃片：平貼瓶唇（上下深度與瓶唇橢圓同一透視、無左右斜切），蓋住瓶口大部分，右緣停在導管左側 */
  function plateR(c, a) {
    if (a <= 0.02) return;
    const nr = RJW * 0.32, lr = nr + 5, lry = (RJW * 0.13) * (nr / (RJW / 2)) * (lr / nr);
    const x0 = RJX - lr - 10, x1 = RTX - 6, y = RJ_TOP - 3, d = lry + 4, th = 5, r = 6;
    const top = () => {                              /* 俯視上表面：深度＝瓶唇橢圓的深度，左緣圓角 */
      c.beginPath(); c.moveTo(x1, y - d); c.lineTo(x0 + r, y - d); c.quadraticCurveTo(x0, y - d, x0, y - d + r);
      c.lineTo(x0, y + d - r); c.quadraticCurveTo(x0, y + d, x0 + r, y + d); c.lineTo(x1, y + d); c.closePath();
    };
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    c.fillStyle = 'rgba(8,24,20,0.35)'; c.fillRect(x0 + 4, y + d + th, x1 - x0 - 4, 3);   /* 片子在瓶唇上的影子 */
    /* 前緣厚度（側面） */
    c.fillStyle = 'rgba(120,178,198,0.95)';
    c.beginPath(); c.moveTo(x0 + r, y + d); c.lineTo(x1, y + d); c.lineTo(x1, y + d + th); c.lineTo(x0 + r, y + d + th); c.quadraticCurveTo(x0, y + d + th, x0, y + d + th - r * 0.6); c.lineTo(x0, y + d - r * 0.4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(225,245,252,0.85)'; c.lineWidth = 1; c.stroke();
    /* 上表面：半透明實體玻璃（下面的瓶唇線只淡淡透出） */
    const g = c.createLinearGradient(0, y - d, 0, y + d);
    g.addColorStop(0, 'rgba(206,234,244,0.9)'); g.addColorStop(1, 'rgba(146,196,214,0.9)');
    c.fillStyle = g; top(); c.fill();
    c.strokeStyle = 'rgba(240,250,255,0.95)'; c.lineWidth = 1.8; top(); c.stroke();
    /* 反光 */
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0 + 10, y - d + 3.5); c.lineTo(x0 + (x1 - x0) * 0.55, y - d + 3.5); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0 + 18, y + 1); c.lineTo(x0 + 30, y - 4); c.stroke();
    c.restore();
  }

  function panelBench(c, P, a) {
    c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(P.x + 2, BENCH, P.w - 4, 2); c.restore();
  }
  function step3(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    apparatus(c, { t, surf: W3, sc: SC_END, fA: 1, stemLift: 10, rubberA: 0, troughA: 0, tubeA: 0, flaskBub: 1 });
    const pa = E(u, 0, 0.6);
    C3.panel(c, PL.x, PL.y, PL.w, PL.h, { a: pa, bg: '#10251e', col: 'rgba(77,210,255,0.5)' });
    C3.panel(c, PR.x, PR.y, PR.w, PR.h, { a: pa, bg: '#10251e', col: 'rgba(255,224,102,0.5)' });
    panelBench(c, PL, pa); panelBench(c, PR, pa);
    /* ── 左：排水集氣法 ── */
    const slide = E(u, 4.4, 5.6), fillL = ease(seg(u, 5.8, 11.4));
    const jx = lerp(LJ_WAIT, TIPL.x, slide), inJar = slide > 0.95;
    const surfJ = LJY + MJH / 2 - (1 - fillL) * (MJH - 6);
    troughBack(c, pa, TL);
    const J = { w: MJW, h: MJH, water: 1 - fillL, cover: true, a: pa };
    jar(c, jx, LJY, 0, Object.assign({ part: 'back' }, J));
    c.save(); c.globalAlpha *= pa; glassPipe(c, tubeL(c), 9); c.restore();
    hose(c, HOSE3);                                  /* 橡皮管畫在面板與玻璃導管上面，箍口套住導管 */
    tipBubbles(c, t, inJar ? surfJ + 3 : TL.surf + 3, pa, TIPL);
    ripple(c, inJar ? TIPL.x + 3 : TIPL.x, inJar ? surfJ : TL.surf, t, pa * (inJar && fillL > 0.98 ? 0 : 1));
    const ovL = fillL >= 1 ? E(u, 11.3, 11.7) : 0;
    if (ovL > 0.02) for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1, cyc = (t * 0.9 + i * 0.27) % 1, y = LJY + MJH / 2 + 6 - cyc * (LJY + MJH / 2 + 6 - TL.surf - 2);
      bubble(c, jx + side * (wjHalfAt(LJY, y, true, MJW, MJH) + 6 + cyc * 4), y, 2.6 + (i % 2), ovL);
    }
    jar(c, jx, LJY, 0, Object.assign({ part: 'front' }, J));
    c.save(); c.globalAlpha *= pa * 0.85; c.strokeStyle = 'rgba(160,240,255,0.7)'; c.lineWidth = 1.6; ell(c, jx, TL.surf, MJW / 2 + 3, 4, 0, Math.PI); c.stroke(); c.restore();
    troughFront(c, pa, TL);
    if (u < 4.8) {
      const a = E(u, 0.8, 1.3) * (1 - E(u, 4.2, 4.8));
      T(c, a, L('空氣', 'Air'), 424, 258, CORAL, 22);
      if (a > 0.02) { c.save(); c.globalAlpha *= a; W5.arrow(c, 436, 272, TIPL.x - 6, TL.surf - 6, CORAL, 3, 10); c.restore(); }
    }
    T(c, pa, L('排水集氣法', 'Over water'), PL.x + PL.w / 2, 112, TEAL, 24, 'center', false, 280);
    T(c, E(u, 0.6, 1.2), L('先排掉空氣，再收集', 'Let the air out first'), PL.x + PL.w / 2, 144, WHITE, 22, 'center', false, 286);
    T(c, E(u, 7.0, 7.6), L('CO₂ 只略溶於水 → 可用', 'Slightly soluble: OK ✓'), PL.x + PL.w / 2, 454, GOOD, 22, 'center', false, 286);
    /* ── 右：向上排氣法 ── */
    const fillR = ease(seg(u, 5.8, 11.6)), lvl = lerp(RJ_BOT - 6, RJ_TOP + 2, fillR);
    const RJ = { w: RJW, h: RJH, water: 0, gas: '246,243,234', plate: 0, a: pa };   /* 玻璃片另外用 plateR 畫 */
    jar(c, RJX, RJY, Math.PI, Object.assign({ part: 'back', shadow: pa }, RJ));
    if (fillR > 0.01) {        /* CO₂ 從瓶底往上堆積 */
      c.save(); c.globalAlpha *= pa; c.translate(RJX, RJY); wjSide(c, wjGeo(RJW, RJH)); c.translate(-RJX, -RJY); c.clip();   /* 依廣口瓶內輪廓 */
      const cg = c.createLinearGradient(0, lvl, 0, RJ_BOT);
      cg.addColorStop(0, 'rgba(244,114,182,0.16)'); cg.addColorStop(1, 'rgba(244,114,182,0.34)');
      c.fillStyle = cg; c.fillRect(RJX - RJW / 2, lvl, RJW, RJ_BOT - lvl + 10); c.restore();
      if (fillR < 0.98) {
        c.save(); c.globalAlpha *= pa; c.setLineDash([6, 5]); c.strokeStyle = 'rgba(244,114,182,0.9)'; c.lineWidth = 2;
        const hwL = wjHalf(wjGeo(RJW, RJH), lvl - RJY) - 4;
        c.beginPath(); c.moveTo(RJX - hwL, lvl); c.lineTo(RJX + hwL, lvl); c.stroke(); c.restore();
      }
    }
    c.save(); c.globalAlpha *= pa; glassPipe(c, tubeR(c), 9);
    c.beginPath(); c.rect(PR.x + 2, PR.y + 2, PR.w - 4, PR.h - 4); c.clip(); hose(c, HOSE_R); c.restore();   /* 橡皮管從面板左緣進來 */
    T(c, pa, L('接發生裝置', 'From setup'), 688, 206, DIM, 22, 'left', false, 116);   /* 導管下方、瓶口左上 */
    /* 導管口：CO₂ 從瓶底流出（小弧） */
    if (u > 5.6) {
      c.save(); c.globalAlpha *= pa * E(u, 5.6, 6.2) * 0.9; c.strokeStyle = PINK; c.lineWidth = 2.2;
      for (let i = 0; i < 2; i++) { const k = (t * 0.9 + i * 0.5) % 1; c.globalAlpha *= 1; ell(c, RTX, RJ_BOT - 12, 6 + k * 22, 2 + k * 5); c.stroke(); }
      c.restore();
    }
    jar(c, RJX, RJY, Math.PI, Object.assign({ part: 'front' }, RJ));
    plateR(c, pa);
    /* 空氣被往上擠出瓶口 */
    const aAir = E(u, 6.0, 6.6) * (1 - E(u, 11.2, 11.8));
    if (aAir > 0.02) {
      c.save(); c.globalAlpha *= aAir;
      for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5) % 1; W5.arrow(c, RJX + 28, RJ_TOP + 6 - k * 14, RJX + 28, RJ_TOP - 22 - k * 14, CORAL, 3, 10); }   /* 從導管右邊的小縫擠出 */
      c.restore();
      T(c, aAir, L('空氣', 'Air'), RJX + 56, RJ_TOP - 30, CORAL, 22);
    }
    /* 收滿後 CO₂ 從瓶口溢出、沿瓶外往下沉 */
    const ov = E(u, 11.4, 12.0);
    if (ov > 0.02) for (let i = 0; i < 4; i++) {
      const k = (t * 0.5 + i / 4) % 1;
      W5.glow(c, RJX + lerp(31, RJW / 2 + 6, Math.min(1, k * 2)) + k * 6, RJ_TOP + k * 60, 11, PINK, 0.32 * ov * (1 - k));   /* 從右邊的縫溢出、沿瓶外下沉 */
    }
    /* 線香在瓶口：收滿時熄滅 */
    const out = E(u, 11.9, 12.6);
    splint(c, RJX + 30, RJ_TOP - 8, -0.6, 100, t, 0, 0.42 * (1 - out), pa);   /* 線香頭放在瓶口的縫上 */
    if (out > 0.02) C3.smoke(c, RJX + 30, RJ_TOP - 16, t, { a: out * 0.9, n: 6, h: 60, spread: 10, r: 4 });
    T(c, pa, L('向上排氣法', 'Upward displacement'), PR.x + PR.w / 2, 112, YEL, 24, 'center', false, 286);
    T(c, E(u, 0.6, 1.2), L('導管伸到瓶底、瓶口向上', 'Tube to bottom, mouth up'), PR.x + PR.w / 2, 144, WHITE, 22, 'center', false, 290);
    T(c, E(u, 8.0, 8.6), L('CO₂ 密度比空氣大', 'CO₂ is denser than air'), PR.x + PR.w / 2, 454, GOOD, 22, 'center', false, 286);
    caption(c, E(u, 0.6, 1.2) * (1 - E(u, 5.4, 5.9)), L('一開始冒出的是裝置裡原有的空氣：先排掉，再收集', 'First bubbles are air from the setup: let them go, then collect'), CORAL);
    caption(c, E(u, 12.6, 13.2), L('瓶口的線香熄滅＝二氧化碳收滿了', 'Splint at the mouth goes out = the jar is full'), YEL);
  }

  /* ══════════════ 第 4 步：檢驗二氧化碳 ══════════════ */
  const LW = { x: 420, bot: 428, w: 104, h: 126 };
  const J4X = 862;
  /* 橡皮管套住側管 → 套住直角彎玻璃導管的水平起點 (352,196)；導管在 LW.x 彎下，伸進石灰水 */
  const HOSE4 = hoseJoin(ARM.x1, ARM.y1, ARMD[0], ARMD[1], 352, 196, 1, 0, 30, 30);
  const tube4 = c => () => { c.beginPath(); c.moveTo(352, 196); c.arcTo(LW.x, 196, LW.x, 240, 14); c.lineTo(LW.x, LW.bot - 14); };
  const CARD = { x: 496, y: 156, w: 282, h: 250 };
  function litmus(c, a, m, t) {
    if (a <= 0.02) return;
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.92)', col: 'rgba(246,243,234,0.3)' });
    c.save(); c.globalAlpha *= a;
    /* 小燒杯：CO₂ 水溶液 */
    const bx = 578, bb = C3.beaker(c, bx, 354, 88, 92, { level: 0.62, liq: 'rgba(150,210,240,0.42)', ticks: false, t });
    for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; bubble(c, bx - 28 + i * 12, lerp(348, bb.surfY + 3, k), 2, 0.8); }
    /* 石蕊試紙：浸到的部分由藍變紅，紅色沿試紙往上吸 */
    const sx = 590, sy0 = 226, sy1 = 344, red = lerp(sy1, 268, m);
    c.fillStyle = '#3b82f6'; c.fillRect(sx - 8, sy0, 16, sy1 - sy0);
    if (m > 0.01) { c.fillStyle = mixC('#3b82f6', '#ef4444', clamp01(m * 1.6)); c.fillRect(sx - 8, red, 16, sy1 - red); }
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 1.4; c.strokeRect(sx - 8, sy0, 16, sy1 - sy0);
    c.restore();
    T(c, a, L('CO₂ 溶於水 → 碳酸', 'In water: carbonic acid'), CARD.x + CARD.w / 2, CARD.y + 26, PINK, 22, 'center', false, 266);
    T(c, a, L('藍色石蕊', 'Blue litmus'), 700, 282, '#7fb2ff', 22, 'center', false, 140);
    T(c, E(m, 0.5, 1), L('試紙變紅', 'turns red'), 700, 314, '#ff7a7a', 22, 'center', false, 140);
    T(c, E(m, 0.7, 1), L('（水溶液呈微酸性）', '(weakly acidic)'), CARD.x + CARD.w / 2, CARD.y + CARD.h - 24, WHITE, 22, 'center', false, 266);
  }
  function mixC(a, b, k) { return C3.mixHex(a, b, k); }
  function step4(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const bubA = E(u, 5.0, 5.6), milk = ease(seg(u, 6.0, 9.4));
    apparatus(c, { t, surf: W3, sc: SC_END, fA: 1, stemLift: 10, rubberA: 0, troughA: 0, tubeA: 0, flaskBub: 1 });
    /* 石灰水燒杯 */
    const bk = C3.beaker(c, LW.x, LW.bot, LW.w, LW.h, { level: 0.68, liq: 'rgba(150,210,240,0.36)', ticks: false, t });
    glassPipe(c, tube4(c), 9);
    hose(c, HOSE4);
    if (bubA > 0.02) for (let i = 0; i < 6; i++) {
      const k = (t * 0.85 + i / 6) % 1, y = lerp(LW.bot - 16, bk.surfY + 3, k);
      bubble(c, LW.x + 8 + Math.sin(i * 2.3 + t * 3) * 4 * k + k * 10, y, 2.6 + (i % 3) * 0.8, bubA);
    }
    if (milk > 0.01) {     /* 白色混濁：CaCO₃ 細小沉澱分散在水中 */
      c.save(); c.beginPath(); c.rect(bk.x0 + 3, bk.surfY + 1, LW.w - 6, LW.bot - bk.surfY - 4); c.clip();
      c.fillStyle = 'rgba(238,238,228,' + (0.78 * milk) + ')'; c.fillRect(bk.x0, bk.surfY, LW.w, LW.bot - bk.surfY);
      c.fillStyle = 'rgba(255,255,250,' + (0.9 * milk) + ')';
      for (let i = 0; i < 40; i++) {
        const x = bk.x0 + 6 + hash(i * 3.1) * (LW.w - 12), y = bk.surfY + 4 + ((hash(i * 7.7) + t * 0.03 * (1 + i % 3)) % 1) * (LW.bot - bk.surfY - 8);
        c.beginPath(); c.arc(x, y, 1.4 + (i % 3) * 0.5, 0, TAU); c.fill();
      }
      c.restore();
    }
    /* 集氣瓶（裝滿 CO₂，正放）＋點燃的線香 */
    const plOff = 34 * E(u, 0.8, 1.8), plA = 1 - E(u, 1.6, 2.2);
    const ang = -Math.PI / 2 - 0.12, ins = E(u, 2.7, 4.0);
    const tipX = J4X - 4, tipY = 330, back = (1 - ins) * 150;
    const ox = tipX + Math.cos(ang) * back, oy = tipY + Math.sin(ang) * back;
    const dieK = E(u, 3.7, 4.3);
    jar(c, J4X, JCY_UP, Math.PI, { water: 0, plate: plA, plateOff: plOff, part: 'back', shadow: 0.9 });
    splint(c, ox, oy, ang, 190, t, 0, 0.62 * (1 - dieK), E(u, 1.7, 2.2));
    if (dieK > 0.02) C3.smoke(c, ox + 2, oy - 6, t, { a: dieK * 0.85, n: 6, h: 64, spread: 10, r: 4 });
    jar(c, J4X, JCY_UP, Math.PI, { water: 0, plate: plA, plateOff: plOff, part: 'front' });
    /* 標示 */
    P(c, E(u, 4.4, 5.0), L('線香熄滅', 'Splint goes out'), 846, 458, CORAL, 22, 'center', false, 200);
    P(c, E(u, 5.0, 5.5) * (1 - E(u, 8.6, 9.0)), L('澄清石灰水', 'Clear limewater'), LW.x, 458, TEAL, 22, 'center', false, 300);
    P(c, E(u, 9.0, 9.5), L('石灰水：澄清 → 白色混濁', 'Limewater: clear → milky'), LW.x, 458, YEL, 22, 'center', false, 330);
    P(c, E(u, 9.6, 10.2), 'Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O', 560, 112, YEL, 22, 'center', true);
    litmus(c, E(u, 10.8, 11.4), ease(seg(u, 11.6, 13.0)), t);
    caption(c, E(u, 4.4, 5.0) * (1 - E(u, 9.0, 9.5)), L('點燃的線香伸入瓶中，立刻熄滅', 'A lit splint goes out in the jar'), CORAL);
    caption(c, E(u, 9.6, 10.2) * (1 - E(u, 13.2, 13.7)), L('二氧化碳使澄清石灰水變白色混濁', 'CO₂ turns clear limewater milky'), YEL);
    caption(c, E(u, 13.6, 14.2), L('線香熄滅不能單獨證明是 CO₂（氮氣也會）；石灰水變混濁才能確認', 'Splint out isn’t proof (N₂ does it too); milky limewater confirms CO₂'), YEL);
  }

  /* ══════════════ 第 5 步：和氧氣比一比 ══════════════ */
  const TB = { x: 40, y: 84, c0: 190, c1: 345, hh: 50, rh: 70 };
  function step5(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c);
    const x0 = TB.x, x1 = x0 + TB.c0, x2 = x1 + TB.c1, x3 = x2 + TB.c1, yH = TB.y, y0 = yH + TB.hh;
    const ah = E(u, 0, 0.6);
    C3.panel(c, x0, yH, x3 - x0, TB.hh + TB.rh * 4, { a: ah, bg: 'rgba(16,37,30,0.94)', col: 'rgba(246,243,234,0.35)', r: 12 });
    c.save(); c.globalAlpha *= ah;
    c.fillStyle = 'rgba(74,222,128,0.10)'; c.fillRect(x1, yH + 2, TB.c1, TB.hh + TB.rh * 4 - 4);
    c.fillStyle = 'rgba(244,114,182,0.13)'; c.fillRect(x2, yH + 2, TB.c1, TB.hh + TB.rh * 4 - 4);
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x1, yH + 6); c.lineTo(x1, y0 + TB.rh * 4 - 6); c.moveTo(x2, yH + 6); c.lineTo(x2, y0 + TB.rh * 4 - 6);
    for (let i = 0; i < 4; i++) { c.moveTo(x0 + 8, y0 + TB.rh * i); c.lineTo(x3 - 8, y0 + TB.rh * i); }
    c.stroke(); c.restore();
    T(c, ah, L('氧氣 O₂', 'Oxygen O₂'), (x1 + x2) / 2, yH + TB.hh / 2, GREEN, 24, 'center');
    T(c, ah, L('二氧化碳 CO₂', 'Carbon dioxide CO₂'), (x2 + x3) / 2, yH + TB.hh / 2, PINK, 24, 'center');
    const rows = [
      [L('製備藥品', 'Reagents'), L('二氧化錳＋雙氧水', 'MnO₂ + H₂O₂ solution'), L('大理石＋稀鹽酸', 'Marble + dilute HCl')],
      [L('收集方法', 'Collecting'), L('排水集氣法', 'Over water'), L('排水集氣法、向上排氣法', 'Over water / upward air')],
      [L('點燃的線香', 'Lit splint'), L('燒得更旺', 'Burns brighter'), L('熄滅', 'Goes out')],
      [L('澄清石灰水', 'Limewater'), L('不變（仍澄清）', 'No change'), L('變白色混濁', 'Turns milky')]
    ];
    rows.forEach((r, i) => {
      const a = E(u, 0.8 + i * 1.5, 1.4 + i * 1.5), cy = y0 + TB.rh * i + TB.rh / 2, icon = i >= 2;
      T(c, a, r[0], x0 + TB.c0 / 2, cy, YEL, 22, 'center', false, TB.c0 - 16);
      T(c, a, r[1], icon ? x1 + 22 : (x1 + x2) / 2, cy, WHITE, 22, icon ? 'left' : 'center', false, icon ? 236 : 320);
      T(c, a, r[2], icon ? x2 + 22 : (x2 + x3) / 2, cy, WHITE, 22, icon ? 'left' : 'center', false, icon ? 236 : 320);
      if (a <= 0.02 || !icon) return;
      c.save(); c.globalAlpha *= a;
      if (i === 2) {
        splint(c, x2 - 62, cy + 18, -0.9, 70, t, 0, 0.62, 1);
        splint(c, x3 - 62, cy + 18, -0.9, 70, t, 0, 0, 1);
        C3.smoke(c, x3 - 62, cy + 12, t, { a: 0.8, n: 5, h: 34, spread: 6, r: 3 });
      } else {
        miniBeaker(c, x2 - 48, cy + 26, false, t);
        miniBeaker(c, x3 - 48, cy + 26, true, t);
      }
      c.restore();
    });
    P(c, E(u, 7.2, 7.8), L('有助燃性', 'Supports burning'), (x1 + x2) / 2, 446, GREEN, 22, 'center', false, 330);
    P(c, E(u, 7.8, 8.4), L('不可燃、也不助燃', 'Neither burns nor supports it'), (x2 + x3) / 2, 446, PINK, 22, 'center', false, 340);
    caption(c, E(u, 8.8, 9.4), L('結論：氧氣有助燃性；二氧化碳不可燃也不助燃，可用來滅火', 'O₂ supports burning; CO₂ can’t burn or support it, so it puts out fires'), YEL, 506);
  }
  function miniBeaker(c, x, bot, milky, t) {
    const b = C3.beaker(c, x, bot, 40, 46, { level: 0.66, liq: 'rgba(150,210,240,0.4)', ticks: false, t, wob: 0.6 });
    if (milky) { c.fillStyle = 'rgba(238,238,228,0.82)'; c.fillRect(b.x0 + 3, b.surfY + 1, 34, bot - b.surfY - 4); }
  }

  function draw(c, s) {
    const n = s.n;
    if (n === 1) step1(c, s);
    else if (n === 2) step2(c, s);
    else if (n === 3) step3(c, s);
    else if (n === 4) step4(c, s);
    else step5(c, s);
    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('co2', { canvas: 'cvs-co2', steps: STEPS, draw });
})();
