/* ==================================================================
   conc4_o2_1210_v1.js ｜ concerntration_4 tab2「氧氣製備」步驟動畫（cvs-o2，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：背景、原子球、放大鏡、面板、火焰、煙、閃光、✗）、
         assets/chem_glass25d_1207_v1.js（ChemGlass：陰影、圓柱明暗）、assets/chem_pour_rod_1207_v1.js（ChemPour：沿玻璃棒倒液）。
         本檔不改任何共用庫；器材畫法由 conc4_gas_glass_1207_v1.js 抄寫、放大後改寫在本檔內。
   版面（裝置五步都在同一位置、同一比例，不跳位）：
     實驗桌面 y 430。側管錐形瓶 中心 x 200（瓶口 y 150、瓶底 y 427）；薊頭漏斗杯口 y 72、管口 y 388；單孔橡皮塞 y 138～176；
     側管 → 橡皮管（兩端套住玻璃管、切線連續）→ 玻璃導管（越過水槽邊、沿槽底、在 x 600 彎上來，管口 y 396）；
     水槽 x 480～815（水面 y 292）；倒立集氣瓶＝廣口瓶（寬 96、高 208，輪廓同 ChemGlass.wideJar）等候位置 x 728、收集位置 x 600；取出正放在桌面 x 893。
   五步（steps [13,15,15,17,14]）：
     1 藥匙把黑色 MnO₂ 倒進錐形瓶 → 燒杯順時針傾斜、尖嘴貼玻璃棒，水沿棒流下，液面水平上升到剛好蓋過固體。
     2 薊頭漏斗連橡皮塞裝進瓶口，管口沒入液面下；放大鏡先看「✗ 管口在液面上：氣體從漏斗跑掉」，再看「✓ 液封」；
       接橡皮管、水槽、玻璃導管；集氣瓶裝滿水（瓶口蓋玻璃片）倒立放進水槽，在水中抽走玻璃片。
     3 沿玻璃棒把雙氧水倒進薊頭漏斗 → 流下接觸 MnO₂ 立刻冒泡；放大鏡：2 個 H₂O₂ 在 MnO₂ 表面分解成 2 個 H₂O＋1 個 O₂，
       MnO₂ 不變；方程式 2H₂O₂ → 2H₂O + O₂。
     4 先冒出的氣泡（裝置內原有空氣）直接冒出水面排掉 → 氣泡連續均勻後把集氣瓶移到導管口上方 → 氧氣上升、瓶內水面下降
       到瓶口（收滿、瓶口冒泡）→ 在水中蓋上玻璃片 → 取出、翻正放在桌上。氧氣難溶於水。
     5 集氣瓶移到檢驗區、推開玻璃片，點燃的線香伸入：燒得更旺、發亮；旁邊空氣中的線香只有暗紅火星（對照）。
       結論：氧氣有助燃性（氧氣本身不可燃）。
   【示意／簡化】
     ① 器材大小比例只取看得清楚；氧氣無色，集氣瓶內「氣體段」的極淡綠色只是為了看出那一段是氣體（沿用本頁 O₂＝綠）。
     ② 水與雙氧水都是無色液體，畫成淡藍色只為了看得見；雙氧水倒入後瓶內液面上升的量是示意。
     ③ 加二氧化錳畫成藥匙在瓶口上方傾倒、粉粒垂直落下（不畫手）；實際也可用紙槽送入瓶底。
     ④ 冒泡中薊頭漏斗管內液面略高於瓶內液面（瓶內氣體要推開水槽中的水，壓力稍大），只畫高一點點。
     ⑤ 放大鏡中分子為平面示意，大小、間距不按比例；MnO₂ 表面畫成一塊灰黑色晶面，不畫原子排列。
       第 2 步放大鏡裡的氣泡是「假如已經在產生氣體」的示意（此時還沒加雙氧水，實際不會冒泡）。
     ⑥ 第 4 步「取出正放」畫成連玻璃片一起提出水面、翻轉後放到桌上；真實操作時玻璃片由手壓住。
       集氣瓶收集時間大幅縮短；氣泡數量、大小為示意。
     ⑦ 第 5 步線香不畫手，直接移動；氧氣中線香畫成冒出明亮火焰（燒得更旺、發亮），空氣中只有暗紅火星與細煙。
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
  const GREEN = '#4ade80', RED = '#ff5d4d';
  const INK = '#0b1a15';
  const STEPS = [13, 15, 15, 17, 14];
  const MINF = 22;
  const TITLES = [
    ['先放二氧化錳，再加少量水', 'MnO₂ first, then a little water'],
    ['裝薊頭漏斗、接導管', 'Fit the thistle funnel and tubes'],
    ['倒入雙氧水：立刻產生氧氣', 'Add H₂O₂: oxygen forms at once'],
    ['排水集氣法收集氧氣', 'Collect oxygen over water'],
    ['線香檢驗：氧氣有助燃性', 'Splint test: O₂ supports burning']
  ];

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

  /* ══════════════ 二氧化錳（黑色粉末＋顆粒） ══════════════ */
  const NG = 56;
  const GRAIN = (function () {
    const o = [];
    for (let i = 0; i < NG; i++) {
      const dx = (hash(i * 1.37 + 0.2) * 2 - 1) * 80, pile = 1 - (dx / 96) * (dx / 96);
      o.push({ x: FX + dx, y: 412 - hash(i * 2.71 + 0.5) * 13 * pile, r: 4.6 + hash(i * 5.3 + 1.1) * 2.8, rot: hash(i * 7.9) * TAU });
    }
    return o.sort((a, b) => a.y - b.y);
  })();
  function grain(c, x, y, r, rot) {
    c.beginPath();
    for (let j = 0; j < 7; j++) {
      const a = TAU * j / 7 + rot, jit = 0.78 + ((j * 3 + Math.round(rot * 10)) % 3) * 0.11;
      const px = x + Math.cos(a) * r * jit, py = y + Math.sin(a) * r * jit;
      if (j) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0.5, x, y, r * 1.05);
    g.addColorStop(0, '#4b4d52'); g.addColorStop(0.45, '#17181c'); g.addColorStop(1, '#07080a');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(15,23,42,0.9)'; c.lineWidth = 1; c.stroke();
  }
  /* landed(i)：第 i 顆是否已在瓶底；fallPos(i)：正在落下的位置（null＝還在藥匙上） */
  function solids(c, landedN, falling) {
    c.save(); flaskPath(c, 3); c.clip();
    const frac = landedN / NG;
    if (frac > 0.02) {
      c.fillStyle = 'rgba(10,11,14,' + (0.85 * frac) + ')';
      for (let i = 0; i < 60; i++) {
        const x = FX - 82 + hash(i * 3.7 + 9) * 164, y = 414 - hash(i * 1.9 + 3) * 10 * (1 - Math.pow((x - FX) / 96, 2));
        c.beginPath(); c.arc(x, y, 1.3 + (i % 3) * 0.5, 0, TAU); c.fill();
      }
    }
    for (let i = 0; i < NG; i++) if (i < landedN) { const g = GRAIN[i]; grain(c, g.x, g.y, g.r, g.rot); }
    c.restore();
    if (falling) falling.forEach(f => grain(c, f.x, f.y, f.r, f.rot));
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
  function troughBack(c, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    shadow(c, (TR.x0 + TR.x1) / 2, BENCH + 1, TR.x1 - TR.x0 + 30, 0.7);
    c.fillStyle = 'rgba(170,215,235,0.08)'; c.fillRect(TR.x0 + 7, TR.back, TR.x1 - TR.x0 - 14, TR.bot - TR.back - 4);
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(TR.x0 + 7, TR.back); c.lineTo(TR.x1 - 7, TR.back); c.stroke();
    const wg = c.createLinearGradient(0, TR.surf, 0, TR.bot);
    wg.addColorStop(0, 'rgba(85,233,255,0.3)'); wg.addColorStop(1, 'rgba(14,116,144,0.52)');
    c.fillStyle = wg; c.fillRect(TR.x0 + 3, TR.surf - 6, TR.x1 - TR.x0 - 6, TR.bot - TR.surf + 2);
    c.fillStyle = 'rgba(160,240,255,0.22)';
    c.beginPath(); c.moveTo(TR.x0 + 8, TR.surf - 7); c.lineTo(TR.x1 - 8, TR.surf - 7); c.lineTo(TR.x1 - 3, TR.surf + 7); c.lineTo(TR.x0 + 3, TR.surf + 7); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(85,233,255,0.75)'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(TR.x0 + 3, TR.surf + 7); c.lineTo(TR.x1 - 3, TR.surf + 7); c.stroke();
    c.strokeStyle = 'rgba(200,250,255,0.35)'; c.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const x = 515 + i * 100; c.beginPath(); c.moveTo(x, TR.surf - 1 + i); c.lineTo(x + 44, TR.surf - 1 + i); c.stroke(); }
    c.restore();
  }
  function troughFront(c, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,170,210,0.10)'; c.fillRect(TR.x0 + 3, TR.surf + 7, TR.x1 - TR.x0 - 6, TR.bot - TR.surf - 9);
    c.strokeStyle = EDGE; c.lineWidth = 3.2;
    W5.rr(c, TR.x0, TR.front, TR.x1 - TR.x0, TR.bot - TR.front, 8); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2; W5.rr(c, TR.x0 + 4, TR.front + 4, TR.x1 - TR.x0 - 8, TR.bot - TR.front - 8, 6); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(TR.x0 + 1, TR.front + 1); c.lineTo(TR.x0 + 7, TR.back); c.moveTo(TR.x1 - 1, TR.front + 1); c.lineTo(TR.x1 - 7, TR.back); c.stroke();
    const hl = c.createLinearGradient(0, TR.front + 8, 0, TR.bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.25, 'rgba(255,255,255,0.32)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(TR.x0 + 16, TR.front + 10, 5, TR.bot - TR.front - 20);
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(TR.x1 - 24, TR.front + 16, 3, TR.bot - TR.front - 34);
    c.restore();
  }
  const tubePath = c => () => {
    c.beginPath(); c.moveTo(454, 250);
    c.arcTo(505, 250, 505, 300, 16); c.arcTo(505, 414, 560, 414, 14); c.arcTo(TIP.x, 414, TIP.x, 370, 14); c.lineTo(TIP.x, TIP.y);
  };
  /* 橡皮管：套住側管末端 → 套住水槽導管的起點 (454,250)（導管往右走），兩端切線連續 */
  const HOSE_P = hoseJoin(ARM.x1, ARM.y1, ARM.x1 - ARM.x0, ARM.y1 - ARM.y0, 454, 250, 1, 0, 80, 80);

  /* ══════════════ 集氣瓶＝廣口瓶（可旋轉） ══════════════ */
  const JW = 96, JH = 208, JRY = JW * 0.13, JT = 170, JM = 378, JCY = (JT + JM) / 2;
  const JX_WAIT = 728, JX_COL = TIP.x, JX_UP = 886, JCY_UP = BENCH - JH / 2 - JRY;
  const JAR_GAS = '74,222,128', JAR_GA = [0.16, 0.05];        /* 氣體段極淡綠（沿用本頁 O₂＝綠） */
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
  function flaskBubbles(c, t, surf, inten) {
    if (inten <= 0.02) return;
    c.save(); flaskPath(c, 4); c.clip();
    const n = 22;
    for (let i = 0; i < n; i++) {
      if (i >= n * inten) break;
      const sp = 0.42 + (i % 4) * 0.08, cyc = (t * sp + hash(i * 1.3)) % 1;
      const x = FX - 74 + hash(i * 3.3 + 0.7) * 148 + Math.sin(t * 2 + i) * 3, y0 = 400 - hash(i * 4.1) * 8;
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
  function tipBubbles(c, t, topY, a) {
    if (a <= 0.02) return;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const cyc = (t * 0.8 + i / n) % 1, y = TIP.y - 5 - cyc * (TIP.y - 5 - topY);
      if (y > topY + 1) bubble(c, TIP.x + Math.sin(i * 2.4 + t * 3) * 3.5 * cyc, y, 2.8 + (i % 3) * 0.9, a);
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
    if ((st.tubeA || 0) > 0.02) { c.save(); c.globalAlpha *= st.tubeA; glassPipe(c, tubePath(c), 9); c.restore(); }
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
    solids(c, st.landed == null ? NG : st.landed, st.falling);   /* 固體畫在液體色之後，黑色粉末才不會被染成藍灰 */
    flaskBubbles(c, t, st.surf == null ? BASE : st.surf, st.flaskBub || 0);
    const fA = st.fA || 0, dy = st.fDy || 0;
    const stemSurf = st.surf == null ? null : st.surf - (st.stemLift || 0);
    if (fA > 0.02) funnel(c, { dy, a: fA, stemSurf, cup: st.cup, full: st.full });
    if (st.beforeFront) st.beforeFront(c);
    if (fA > 0.02) stopper(c, dy, fA);
    flaskFront(c);
    if (fA > 0.02) { c.save(); c.beginPath(); c.rect(0, 0, 960, STOP.yt + dy); c.clip(); funnel(c, { dy, a: fA, stemSurf, cup: st.cup, full: st.full }); c.restore(); }
    /* 3. 橡皮管 */
    hose(c, HOSE_P, st.rubberA || 0);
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
      c.fillStyle = '#1f2630'; c.beginPath(); c.ellipse(0, -1, 15 * Math.sqrt(load), 4 + 6 * load, 0, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(120,135,150,0.5)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-8 + i * 4, -3 - (i % 2) * 3 * load, 1.4, 0, TAU); c.fill(); }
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

  /* ══════════════ 分子（放大鏡內） ══════════════ */
  function h2o2(c, x, y, r, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const cs = Math.cos(ang), sn = Math.sin(ang), d = r * 0.95;
    const o1 = [x - cs * d, y - sn * d], o2 = [x + cs * d, y + sn * d];
    const h1 = [o1[0] - cs * r * 0.6 + sn * r * 0.9, o1[1] - sn * r * 0.6 - cs * r * 0.9];
    const h2 = [o2[0] + cs * r * 0.6 - sn * r * 0.9, o2[1] + sn * r * 0.6 + cs * r * 0.9];
    C3.atom(c, h1[0], h1[1], 'H', r * 0.62, { label: false });
    C3.atom(c, h2[0], h2[1], 'H', r * 0.62, { label: false });
    C3.atom(c, o1[0], o1[1], 'O', r, { label: true });
    C3.atom(c, o2[0], o2[1], 'O', r, { label: true });
    c.restore();
  }
  function o2mol(c, x, y, r, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const cs = Math.cos(ang), sn = Math.sin(ang), d = r * 0.82;
    C3.atom(c, x - cs * d, y - sn * d, 'O', r, { label: true });
    C3.atom(c, x + cs * d, y + sn * d, 'O', r, { label: true });
    c.restore();
  }
  function water(c, x, y, r, ang, a) { if (a > 0.02) C3.h2o(c, x, y, r, ang, { a, label: true }); }

  /* ══════════════ 第 1 步：裝固體和水 ══════════════ */
  const DROP0 = 1.7, DROP1 = 3.5, FALL = 0.5;
  function grainFall(i, u) {
    const s0 = DROP0 + (i / NG) * (DROP1 - DROP0), k = (u - s0) / FALL;
    if (k < 0) return { state: 0 };
    if (k >= 1) return { state: 2 };
    const g = GRAIN[i], x0 = FX + 4 + (hash(i * 9.3) - 0.5) * 8, y0 = 132;
    const y = lerp(y0, g.y, k * k), sp = seg(y, NB - 10, g.y);
    return { state: 1, x: lerp(x0, g.x, sp * sp), y, r: g.r, rot: g.rot };
  }
  function step1(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    let landed = 0; const falling = [];
    for (let i = 0; i < NG; i++) { const f = grainFall(i, u); if (f.state === 2) landed++; else if (f.state === 1) falling.push(f); }
    const pApp = u < 4.6 ? 0 : u < 9.6 ? E(u, 4.6, 5.4) : 1 - E(u, 9.6, 10.3);
    const pK = seg(u, 5.5, 9.2);
    const surf = pK > 0 ? lerp(BASE + 8, W1, ease(pK)) : null;
    apparatus(c, { t, surf, landed, falling, fA: 0, beforeFront: cc => {
      if (pApp > 0.01) ChemPour.pourAlongRod(cc, { rod: { tx: 182, ty: 106, bx: 216, by: 396 }, u: 0.07, R: 34, H: 80, f0: 0.55, f1: 0.06,
        pour: pK, app: pApp, from: { x: 70, y: 120 }, surfY: surf == null ? BASE : surf, col: POUR_COL, t, rodA: pApp });
    } });
    /* 藥匙：移到瓶口上方 → 傾斜倒出 → 移開 */
    const sIn = E(u, 0.5, 1.4), sOut = E(u, 3.8, 4.5), tilt = 0.42 * E(u, 1.4, 1.8) * (1 - sOut);
    const sx = lerp(lerp(60, FX + 4, sIn), 40, sOut), sy = lerp(lerp(178, 126, sIn), 150, sOut);
    const load = 1 - seg(u, DROP0, DROP1);
    spoon(c, sx, sy, tilt, load, Math.min(E(u, 0.4, 0.9), 1 - sOut));
    /* 標示 */
    const aArm = E(u, 0.6, 1.2);
    T(c, aArm, L('側管錐形瓶', 'Side-arm flask'), 322, 178, WHITE, 22, 'left');
    ptr(c, aArm, 316, 180, 268, 196, WHITE);
    const aS = E(u, 3.3, 3.9);
    T(c, aS, L('二氧化錳 MnO₂（黑色粉末）', 'Manganese dioxide MnO₂ (black)'), 330, 398, YEL, 22, 'left', false, 600);
    ptr(c, aS, 324, 400, 272, 405, YEL);
    const aW = E(u, 9.2, 9.8);
    T(c, aW, L('少量水：剛好蓋過固體', 'A little water: just covers it'), 330, 344, TEAL, 22, 'left', false, 600);
    ptr(c, aW, 324, 348, 286, W1 + 2, TEAL);
    if (u > 5.2 && u < 9.8) T(c, E(u, 5.2, 5.8) * (1 - E(u, 9.3, 9.8)), L('水', 'Water'), 84, 196, TEAL, 22);
    const c1 = E(u, 5.4, 6.0) * (1 - E(u, 9.4, 9.9)), c2 = E(u, 10.2, 10.8);
    caption(c, c1, L('燒杯順時針傾斜、尖嘴貼著玻璃棒，水沿玻璃棒流下', 'Tilt the beaker, spout on the rod: water runs down the rod'), TEAL);
    caption(c, c2, L('先放固體，再加少量水，剛好蓋過固體就好', 'Solid first, then just enough water to cover it'), YEL);
  }

  /* ══════════════ 第 2 步：裝漏斗、接導管（液封） ══════════════ */
  const LP2 = { x: 392, y: 166, r: 76 };
  /* 放大鏡：瓶內管口附近；above＝管口在液面上（✗ 示意） */
  function sealView(c, cx, cy, r, above, t) {
    const sy = cy + 6;                                      /* 液面 */
    const tipY = above ? cy - 26 : cy + 44, sx = cx - 22, sw = 24;
    c.fillStyle = 'rgba(16,44,38,1)'; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    const lg = c.createLinearGradient(0, sy, 0, cy + r);
    lg.addColorStop(0, 'rgba(' + LIQ + ',0.45)'); lg.addColorStop(1, 'rgba(40,120,160,0.55)');
    c.fillStyle = lg; c.fillRect(cx - r, sy, r * 2, r + 10);
    c.strokeStyle = 'rgba(235,250,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - r, sy); c.lineTo(cx + r, sy); c.stroke();
    /* 管子 */
    c.fillStyle = 'rgba(16,44,38,1)'; c.fillRect(sx - sw / 2, cy - r - 4, sw, tipY - (cy - r - 4));
    if (!above) { c.fillStyle = 'rgba(' + LIQ + ',0.5)'; c.fillRect(sx - sw / 2, sy, sw, tipY - sy); }
    c.strokeStyle = EDGE; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx - sw / 2, cy - r - 4); c.lineTo(sx - sw / 2, tipY); c.moveTo(sx + sw / 2, cy - r - 4); c.lineTo(sx + sw / 2, tipY); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx - sw / 2 + 4, cy - r); c.lineTo(sx - sw / 2 + 4, tipY - 4); c.stroke();
    /* 管口標示 */
    c.strokeStyle = above ? CORAL : YEL; c.lineWidth = 2.4; c.setLineDash([5, 4]);
    c.beginPath(); c.moveTo(sx - sw / 2 - 8, tipY); c.lineTo(sx + sw / 2 + 8, tipY); c.stroke(); c.setLineDash([]);
    /* 瓶底的 MnO₂ */
    for (let i = 0; i < 9; i++) { const gx = cx - r + 8 + i * 18, gy = cy + r - 10 - (i % 2) * 5; grain(c, gx, gy, 6.5, i * 0.7); }
    /* 假想氣體的去向 */
    if (above) {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.6 + i / 3) % 1, y = lerp(cy + r - 22, sy + 4, k);
        bubble(c, sx + 34 + Math.sin(i * 2.1 + t * 2.5) * 3, y, 5.5, 1);
      }
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.7 + i / 4) % 1, y = lerp(sy - 6, cy - r - 6, k);
        bubble(c, sx + Math.sin(i * 2 + t * 3) * 2, y, 5.5, 1);
      }
      W5.arrow(c, sx + 30, sy - 8, sx + 4, tipY + 4, CORAL, 3.5, 11);
      W5.arrow(c, sx, tipY - 10, sx, cy - r + 6, CORAL, 3.5, 11);
    } else {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.55 + i / 4) % 1, y = lerp(cy + r - 22, sy + 4, k);
        bubble(c, cx + 26 + Math.sin(i * 2.1 + t * 2.5) * 4, y, 5.5, 1);
      }
      c.strokeStyle = GOOD; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx + 26, sy - 6); c.quadraticCurveTo(cx + 28, sy - 40, cx + 50, sy - 44); c.stroke();
      W5.arrow(c, cx + 46, sy - 44, cx + 66, sy - 44, GOOD, 3.5, 11);
    }
  }
  function step2(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const fA = E(u, 0, 0.8), fDy = -40 * (1 - E(u, 0, 2.4));
    const rubA = E(u, 6.6, 7.4), trA = E(u, 7.2, 8.0), tubeA = E(u, 7.8, 8.6);
    const jA = E(u, 8.6, 9.2), jDrop = E(u, 8.6, 10.4), plOut = E(u, 10.8, 11.8);
    /* 玻璃片在水中往左抽出一小段（停在導管口右邊、不碰槽壁），同時在槽內淡出 */
    const jarSt = jA > 0.02 ? { x: JX_WAIT, y: JCY - 90 * (1 - jDrop), water: 1, plate: 1 - E(u, 11.2, 11.9), plateOff: -52 * plOut, a: jA, inTrough: true } : null;
    apparatus(c, { t, surf: W1, fA, fDy, rubberA: rubA, troughA: trA, tubeA, jar: jarSt });
    /* 標示：漏斗、橡皮管、集氣瓶 */
    const aF = E(u, 1.2, 1.8);
    T(c, aF, L('薊頭漏斗', 'Thistle funnel'), 156, 112, WHITE, 22, 'right');
    T(c, E(u, 7.0, 7.6), L('橡皮管', 'Rubber tube'), 372, 266, WHITE, 22);
    T(c, E(u, 9.6, 10.2), L('集氣瓶裝滿水，倒立在水槽中', 'Jar full of water, upside down in the trough'), 648, 462, TEAL, 22, 'center', false, 600);
    /* 放大鏡：先看 ✗ 再看 ✓ */
    const lk = E(u, 2.6, 3.2), bad = u < 5.4, sw = E(u, 5.2, 5.6);
    if (lk > 0.02) {
      C3.loupe(c, LP2.x, LP2.y, LP2.r, lk, cc => sealView(cc, LP2.x, LP2.y, LP2.r, bad, t), { from: [FX, TIPY - 2], handle: false, rim: bad ? CORAL : YEL });
      if (bad) C3.cross(c, LP2.x + 42, LP2.y - 30, 18, E(u, 3.4, 3.8));
      P(c, lk * (1 - sw), L('若管口在液面上：氣體從漏斗跑掉 ✗', 'Tip above liquid: gas escapes ✗'), 478, 118, CORAL, 22, 'left', false, 470);
      P(c, E(u, 5.6, 6.1), L('管口沒入液面下＝液封 ✓', 'Tip under liquid = seal ✓'), 478, 118, YEL, 22, 'left', false, 470);
    }
    caption(c, E(u, 5.8, 6.4), L('液封：氣體只能從側管出去，不會從漏斗跑掉', 'Liquid seal: gas leaves by the side arm, not up the funnel'), YEL);
  }

  /* ══════════════ 第 3 步：倒入雙氧水＋微觀 ══════════════ */
  const LP3 = { x: 712, y: 236, r: 138 };
  const PAN3 = { x: 474, y: 86, w: 476, h: 352 };
  function micro3(c, u, t) {
    const cx = LP3.x, cy = LP3.y, r = LP3.r, surfTop = cy + 62;
    /* 水溶液背景 */
    const bg = c.createLinearGradient(0, cy - r, 0, cy + r);
    bg.addColorStop(0, 'rgba(40,110,140,0.55)'); bg.addColorStop(1, 'rgba(25,80,110,0.7)');
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    /* MnO₂ 晶面 */
    const g = c.createLinearGradient(0, surfTop, 0, cy + r);
    g.addColorStop(0, '#5b6670'); g.addColorStop(0.25, '#2c343d'); g.addColorStop(1, '#151b22');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - r, surfTop + 6);
    for (let i = 0; i <= 12; i++) c.lineTo(cx - r + i * (r * 2 / 12), surfTop + (i % 2 ? -3 : 4));
    c.lineTo(cx + r, cy + r); c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
    c.fillStyle = 'rgba(150,165,180,0.35)';
    for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(cx - r + hash(i * 2.3) * r * 2, surfTop + 12 + hash(i * 4.1) * 50, 1.6, 0, TAU); c.fill(); }
    const glowS = Math.max(0, 1 - Math.abs(u - 7.0) / 0.8);
    if (glowS > 0) W5.glow(c, cx, surfTop, 90, YEL, 0.45 * glowS);
    /* 反應：2 H₂O₂ → 2 H₂O + O₂ */
    const down = E(u, 5.0, 6.6), fl = Math.max(0, 1 - Math.abs(u - 7.1) / 0.45), out = E(u, 7.3, 9.3);
    const ra = 1 - E(u, 6.95, 7.2), pa = E(u, 6.95, 7.25);
    const jg = u < 6.9 ? C3.jig(3, t, 3) : { x: 0, y: 0 };
    h2o2(c, lerp(cx - 66, cx - 44, down) + jg.x, lerp(cy - 82, surfTop - 22, down) + jg.y, 15, 0.5 + down * 0.6, ra);
    h2o2(c, lerp(cx + 66, cx + 44, down) - jg.x, lerp(cy - 62, surfTop - 22, down) + jg.y, 15, -0.4 - down * 0.6, ra);
    if (fl > 0) C3.flash(c, cx, surfTop - 16, fl, YEL, 34);
    const wob = u > 9.3 ? Math.sin(t * 2) * 3 : 0;
    water(c, lerp(cx - 40, cx - 82, out), lerp(surfTop - 22, cy + 4, out) + wob, 15, -Math.PI / 2 - 0.2, pa);
    water(c, lerp(cx + 40, cx + 82, out), lerp(surfTop - 22, cy + 4, out) - wob, 15, -Math.PI / 2 + 0.2, pa);
    const oy = lerp(surfTop - 24, cy - 70, out);
    if (pa > 0.02 && out > 0.15) {
      c.save(); c.globalAlpha *= E(u, 7.6, 8.4);
      c.fillStyle = 'rgba(240,250,255,0.10)'; c.strokeStyle = 'rgba(242,250,255,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, oy, 34, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(cx - 14, oy - 16, 4, 0, TAU); c.fill();
      c.restore();
    }
    o2mol(c, cx, oy + wob * 0.5, 15, 0, pa);
    /* 鏡內標示 */
    T(c, E(u, 5.0, 5.5) * ra, 'H₂O₂', cx, cy - 116, TEAL, 22, 'center', true);
    const aP = E(u, 9.0, 9.6);
    T(c, aP, 'O₂', cx + 54, cy - 70, GREEN, 22, 'left', true);
    T(c, aP, 'H₂O', cx - 82, cy + 36, TEAL, 22, 'center', true);
    T(c, aP, 'H₂O', cx + 82, cy + 36, TEAL, 22, 'center', true);
    T(c, E(u, 9.4, 10.0), L('MnO₂ 不變', 'MnO₂ unchanged'), cx, surfTop + 28, WHITE, 22, 'center', false, 200);
  }
  function step3(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const pApp = u < 3.4 ? E(u, 0, 0.8) : 1 - E(u, 3.4, 4.0);
    const pK = seg(u, 0.85, 3.2);
    const flowing = pK > 0.01 && pK < 0.995 && pApp > 0.98;
    const cup = flowing ? clamp01(pK * 4) : pK >= 0.995 ? clamp01(1 - (u - 3.2) / 0.5) : 0;
    const rise = ease(seg(u, 1.1, 3.8));
    const surf = lerp(W1, W3, rise);
    const bub = E(u, 1.1, 2.2);
    apparatus(c, { t, surf, fA: 1, cup, full: cup > 0.02, stemLift: 10 * bub, rubberA: 1, troughA: 1, tubeA: 1,
      jar: { x: JX_WAIT, y: JCY, water: 1, inTrough: true }, tipA: E(u, 2.2, 2.8), flaskBub: bub, beforeFront: null });
    if (pApp > 0.01) ChemPour.pourAlongRod(c, { rod: FROD, u: FROD.u, R: 19, H: 44, f0: 0.6, f1: 0.05,
      pour: pK, app: pApp, from: { x: 70, y: 54 }, surfY: CT + 20, col: POUR_COL, t, rodA: pApp });
    T(c, E(u, 0.4, 0.9) * (1 - E(u, 3.6, 4.2)), L('雙氧水 H₂O₂', 'H₂O₂ solution'), 165, 206, TEAL, 22, 'right');
    T(c, E(u, 1.6, 2.1), L('一接觸 MnO₂ 就冒泡！', 'Bubbles on contact!'), 358, 130, YEL, 22, 'center', false, 186);
    /* 微觀面板 */
    const pa = E(u, 4.0, 4.6);
    if (pa > 0.02) {
      C3.panel(c, PAN3.x, PAN3.y, PAN3.w, PAN3.h, { a: pa, bg: '#10251e', col: 'rgba(255,224,102,0.45)' });
      C3.loupe(c, LP3.x, LP3.y, LP3.r, pa, cc => micro3(cc, u, t), { from: [FX + 26, 404], handle: false });
      P(c, E(u, 9.8, 10.4), '2H₂O₂ → 2H₂O + O₂', LP3.x, 408, YEL, 26, 'center', true);
    }
    caption(c, E(u, 10.6, 11.2), L('MnO₂ 是催化劑：讓雙氧水分解變快，本身反應前後不變', 'MnO₂ is a catalyst: it speeds up the reaction and stays unchanged'), YEL);
  }

  /* ══════════════ 第 4 步：排水集氣 ══════════════ */
  /* 取出、翻正（2026-12-10 修：不穿槽壁）：
     A 瓶口朝下、蓋著玻璃片，在槽內往上提（順便往右一點，瓶身始終在兩槽壁之間），直到瓶口高過槽緣；
     B 在水槽上方往右移、同時翻正（最低點始終高於槽緣）；C 移到槽外右側後垂直放到桌面。 */
  function liftPose(k) {
    const x0 = JX_COL + 64, yA = 144, xA = 764, yB = 150;
    if (k < 0.36) { const e = ease(k / 0.36); return { x: lerp(x0, xA, e), y: lerp(JCY, yA, e), ang: 0 }; }
    if (k < 0.74) { const e = ease((k - 0.36) / 0.38); return { x: lerp(xA, JX_UP, e * e), y: lerp(yA, yB, e), ang: Math.PI * e }; }
    const e = ease((k - 0.74) / 0.26); return { x: JX_UP, y: lerp(yB, JCY_UP, e), ang: Math.PI };
  }
  function step4(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const slide = E(u, 4.4, 6.2), aside = E(u, 11.9, 12.5), fill = seg(u, 6.4, 11.0), plateIn = E(u, 12.4, 13.6), lift = seg(u, 14.0, 16.7);
    let J;
    if (lift <= 0.001) {
      J = { x: lerp(JX_WAIT, JX_COL, slide) + 64 * aside, y: JCY, water: 1 - fill, plate: plateIn, plateOff: (1 - plateIn) * 88, inTrough: true, overflow: 0 };   /* 玻璃片從槽內右側滑入（右緣最遠 x≈805，不穿槽壁） */
    } else {
      const p = liftPose(lift);
      J = { x: p.x, y: p.y, ang: p.ang, water: 0, plate: 1, plateOff: 0, inTrough: false };
    }
    const overflow = (fill >= 1 && u < 12.8) ? E(u, 10.9, 11.3) * (1 - E(u, 12.3, 12.8)) : 0;
    apparatus(c, { t, surf: W3, fA: 1, stemLift: 10, rubberA: 1, troughA: 1, tubeA: 1, jar: J, tipA: 1, flaskBub: 1, overflow });
    /* 一開始的空氣：冒出水面 */
    if (u < 4.6) {
      const a = E(u, 0.4, 1.0) * (1 - E(u, 4.0, 4.6));
      T(c, a, L('空氣', 'Air'), TIP.x - 44, TR.surf - 62, CORAL, 22);
      if (a > 0.02) { W5.arrow(c, TIP.x - 28, TR.surf - 48, TIP.x - 6, TR.surf - 8, CORAL, 3, 10); }
    }
    const phases = [
      [0.2, 4.2, L('一開始是裝置內的空氣：先不收集', 'First bubbles are air from the setup: skip them'), CORAL],
      [4.2, 6.5, L('氣泡連續均勻 → 移入集氣瓶', 'Steady bubbles → move the jar over'), GOOD],
      [6.5, 11.0, L('氧氣上升，把瓶內的水排出', 'Oxygen rises and pushes the water out'), GOOD],
      [11.0, 12.4, L('收滿了：瓶口冒出氣泡，移離導管口', 'Full: bubbles escape, move off the tube'), YEL],
      [12.4, 14.0, L('在水中蓋上玻璃片', 'Cover with a glass plate under water'), YEL],
      [14.0, 99, L('取出後正放（氧氣密度比空氣大）', 'Lift out, stand upright (O₂ is denser than air)'), YEL]
    ];
    phases.forEach(ph => {
      const a = E(u, ph[0], ph[0] + 0.4) * (ph[1] > 90 ? 1 : 1 - E(u, ph[1] - 0.25, ph[1]));
      P(c, a, ph[2], 500, 108, ph[3], 22, 'center', false, 560);
    });
    caption(c, E(u, 6.8, 7.4), L('氧氣難溶於水，所以可以用排水集氣法收集', 'Oxygen hardly dissolves in water, so we collect it over water'), YEL);
  }

  /* ══════════════ 第 5 步：線香檢驗 ══════════════ */
  const PAN5 = { x: 318, y: 86, w: 632, h: 342 };
  const J5X = 760, AIRX = 470, AIRY = 330;
  function step5(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    apparatus(c, { t, surf: W3, fA: 1, stemLift: 10, rubberA: 1, troughA: 1, tubeA: 1, jar: null, tipA: 1, flaskBub: 1 });
    const pa = E(u, 0, 0.6);
    C3.panel(c, PAN5.x, PAN5.y, PAN5.w, PAN5.h, { a: pa, bg: '#10251e', col: 'rgba(255,224,102,0.45)' });
    /* 檢驗區的桌面 */
    if (pa > 0.02) {
      c.save(); c.globalAlpha *= pa; c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(PAN5.x + 2, BENCH, PAN5.w - 4, 2); c.restore();
    }
    const jx = lerp(JX_UP, J5X, E(u, 0.6, 2.0));
    const open = E(u, 2.8, 4.2);
    /* 線香（氧氣）：沿自己的軸伸進瓶內 */
    const ang = -Math.PI / 2 - 0.12, ins = E(u, 4.4, 6.4);
    const tipX = 756, tipY = 328, back = (1 - ins) * 150;   /* 從窄瓶口中間伸入，不碰瓶頸 */
    const ox = tipX + Math.cos(ang) * back, oy = tipY + Math.sin(ang) * back;   /* 沿握柄方向往上退＝從瓶口上方放下去 */
    const inside = oy > JCY_UP - JH / 2 + 12;
    const bright = inside ? E(u, 6.0, 7.0) : 0;
    jar(c, jx, JCY_UP, Math.PI, { water: 0, plate: 1, plateOff: open * 88, part: 'back', shadow: 0.9 });
    splint(c, ox, oy, ang, 230, t, E(u, 4.2, 4.6) * (1 - bright), bright, E(u, 4.0, 4.5));
    jar(c, jx, JCY_UP, Math.PI, { water: 0, plate: 1, plateOff: open * 88, part: 'front' });
    if (bright > 0.02) {   /* 瓶內被照亮 */
      c.save(); c.globalAlpha *= 0.35 * bright; W5.glow(c, tipX, tipY - 20, 110, '#fff2b0', 0.5); c.restore();
    }
    /* 線香（空氣）：對照 */
    const aA = E(u, 2.0, 2.6);
    splint(c, AIRX, AIRY, -Math.PI / 2 - 0.42, 210, t, aA, 0, aA);
    C3.smoke(c, AIRX + 2, AIRY - 8, t, { a: aA * 0.8, n: 6, h: 70, spread: 10, r: 4 });
    /* 標示 */
    P(c, E(u, 7.4, 8.0), L('氧氣中：燒得更旺、發亮', 'In O₂: burns brighter'), J5X - 10, 456, YEL, 22, 'center', false, 330);
    P(c, E(u, 2.6, 3.2), L('空氣中：只有暗紅火星', 'In air: dull red glow'), AIRX, 456, CORAL, 22, 'center', false, 300);
    T(c, E(u, 2.8, 3.4), L('推開玻璃片', 'Open the plate'), 862, 162, WHITE, 22, 'center', false, 170);
    caption(c, E(u, 9.0, 9.6), L('結論：氧氣有助燃性（氧氣本身不可燃）', 'Conclusion: oxygen supports burning (oxygen itself does not burn)'), GOOD);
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

  W5.register('o2', { canvas: 'cvs-o2', steps: STEPS, draw });
})();
