/* ==================================================================
   conc4_lab_o2_1210_v1.js ｜ concerntration_4 tab2「動手做：自己組製氧裝置，收集一瓶氧氣」
   依賴：work_5_kit（W5）、chem3_common（C3）、chem3_labkit（C3Lab.make）、chem_glass25d（ChemGlass）、
        chem_pour_rod（ChemPour：沿玻璃棒倒液）。key=o2、tab=tab2。
   器材畫法（側管錐形瓶、薊頭漏斗、橡皮塞、橡皮管、水槽、玻璃導管、集氣瓶、藥匙、線香）由 conc4_o2_1210_v1.js 抄寫改寫，
     座標與上方動畫相同（桌面 y 430、錐形瓶 x 200、水槽 x 480～815、導管口 (600,396)），不改那個檔。
   為什麼要有這座（AGENTS 3.5）：上方動畫是「照正確步驟看一次」；這裡學生自己決定順序與做法，做錯不擋下，
     畫面照做、看到後果、讀原因、可重來。真正的選擇點：
       ① 二氧化錳放不放、先放還是後放（先倒雙氧水→幾乎不冒泡；之後再放→要拔塞子，劇烈冒泡、氧氣從瓶口跑掉）
       ② 薊頭漏斗管口深入液面下（液封）或太短（氣體從漏斗跑掉、導管口幾乎沒氣泡）
       ③ 集氣瓶先裝滿水或不裝水（瓶裡原本就是空氣）
       ④ 什麼時候開始收集（一冒泡就收→混到裝置內原有空氣；等氣泡連續均勻→幾乎純氧）
       另外：沒接橡皮管與導管→氣體從側管口跑掉；沒塞漏斗就倒雙氧水→從瓶口跑掉。
     收集完蓋片取出正放，用線香檢驗自己這瓶：純氧＝燒得很旺、發亮；混空氣＝只亮一點；幾乎是空氣＝只有暗紅火星。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（兩列，縮小放最下）。
   老師講解：window.C4O2Lab = { reset(), demo(), busy() }；demo() 從頭用正確做法自動做到線香檢驗（約 28 秒）。
     所有動畫時間都由 labkit 迴圈的 rAF dt 累加（暫停時引擎攔住 rAF，進度不跳）；無 Math.random、無 Date.now。
   【示意／簡化】
     ① 氣體量是示意模型：每倒一次雙氧水約可產生 6 瓶氣體；裝置內原有空氣約 1 瓶，被產生的氣體逐漸「沖淡、排出」
        （空氣比例按指數遞減）；瓶內氧氣百分比只是依這個模型算出的示意值，空氣中氧氣取 21%。
     ② 收集速度大幅加快（收滿一瓶約 3～4 秒）；沒放二氧化錳時雙氧水仍會極慢分解，只畫零星氣泡。
     ③ 管口太短時，假設約九成氣體從漏斗跑掉、一成進導管；液面淹過管口後就恢復液封（多倒雙氧水也可能淹過）。
     ④ 水與雙氧水都是無色，畫成淡藍色只為看得見；集氣瓶內的氣體段畫成同一種淡色，不因純度變色（要靠線香檢驗）。
     ⑤ 不畫手：藥匙、燒杯、漏斗、集氣瓶、線香直接移動；集氣瓶「裝滿水→蓋玻璃片→倒立放入→在水中抽走玻璃片」一次做完。
     ⑥ 拔塞子放二氧化錳時，漏斗連橡皮塞一起往上提開再放回原位；放回後裝置內又是空氣。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || typeof ChemPour === 'undefined') return;
  const G = window.ChemGlass || null;
  const Tz = C3Lab.T, lerp = W5.lerp, ease = W5.ease, seg = W5.seg, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const E = (u, a, b) => ease(seg(u, a, b));
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const INK = '#0b1a15';
  const MINF = 22;

  /* ══════════════ 文字（≥22px） ══════════════ */
  let CTX = null;
  function fit(c, str, maxW, size, mono) { return maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size, MINF, mono)) : size; }
  function TX(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = fit(c, str, maxW, size || 22, mono);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function PL(c, a, str, x, y, col, size, align, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, false)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', false);
    c.restore(); return r;
  }

  /* ══════════════ 小工具（抄自 conc4_o2） ══════════════ */
  const EDGE = 'rgba(214,240,250,0.92)';
  const LIQ = '150,210,240';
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
    c.save(); c.globalAlpha *= a == null ? 1 : Math.min(1, a);
    c.fillStyle = 'rgba(240,250,255,0.18)'; c.strokeStyle = 'rgba(242,250,255,0.9)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, Math.max(0.8, r * 0.28), 0, TAU); c.fill();
    c.restore();
  }
  /* 跑進空氣中的氣體（無色，只畫淡色小圈＋方向感） */
  function gasPuffs(c, x, y, dx, dy, t, inten) {
    if (inten <= 0.02) return;
    const n = Math.round(4 + 6 * Math.min(1.5, inten));
    c.save(); c.lineWidth = 1.6;
    for (let i = 0; i < n; i++) {
      const k = (t * (0.9 + (i % 3) * 0.15) + i / n) % 1;
      const px = x + dx * k + Math.sin(i * 2.3 + t * 2) * 8 * k, py = y + dy * k + Math.cos(i * 1.7 + t * 2) * 4 * k;
      c.globalAlpha = Math.min(1, inten) * (1 - k) * 0.9;
      c.strokeStyle = 'rgba(235,248,252,0.9)'; c.fillStyle = 'rgba(235,248,252,0.18)';
      c.beginPath(); c.arc(px, py, 3 + k * 7, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  }

  /* ══════════════ 側管錐形瓶 ══════════════ */
  const BENCH = 430;
  const FX = 200, NT = 150, NB = 236, NR = 26, BY = 398, BR = 104, BASE = 416, BRX = 96, BRY = 11, RIMRY = 6;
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
    c.fillStyle = lg; c.fillRect(FX - BR - 12, surf, 2 * BR + 24, 140);
    const dg = c.createLinearGradient(0, surf, 0, BASE + 8);
    dg.addColorStop(0, 'rgba(14,90,120,0)'); dg.addColorStop(1, 'rgba(14,90,120,0.22)');
    c.fillStyle = dg; c.fillRect(FX - BR - 12, surf, 2 * BR + 24, 140);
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
    glassPipe(c, () => { c.beginPath(); c.moveTo(ARM.x0, ARM.y0); c.lineTo(ARM.x1, ARM.y1); }, 9);
    c.strokeStyle = EDGE; c.lineWidth = 1.4; ell(c, ARM.x1 + 0.5, ARM.y1, 1.8, 4.5); c.stroke();
    c.restore();
  }

  /* ══════════════ 二氧化錳 ══════════════ */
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
  const DROP = 1.0, FALL = 0.5;
  function grainFall(i, tt) {
    const s0 = (i / NG) * DROP, k = (tt - s0) / FALL;
    if (k < 0) return { state: 0 };
    if (k >= 1) return { state: 2 };
    const g = GRAIN[i], x0 = FX + 4 + (hash(i * 9.3) - 0.5) * 8, y0 = 132;
    const y = lerp(y0, g.y, k * k), sp = seg(y, NB - 10, g.y);
    return { state: 1, x: lerp(x0, g.x, sp * sp), y, r: g.r, rot: g.rot };
  }

  /* ══════════════ 薊頭漏斗（管口高度可變）、橡皮塞 ══════════════ */
  const CT = 72, CRX = 36, STEM = 7;
  /* 倒液進薊頭漏斗的玻璃棒（老師 2026-12-10 退回「倒到外面去了」後重定）：上端高出杯口、從上方斜著進杯口
     （穿過杯口平面 y 72 時 x≈197，在杯口 164～236 內、離左緣 33），下端靠在杯內右壁；燒杯尖嘴貼在棒上 y≈46，比杯口高 26；燒杯頂不碰畫布頂的進度條 */
  const FROD = { tx: 152, ty: 30, bx: 222, by: 96, u: 0.242 };
  const TIP_LOW = 388, TIP_HIGH = 296;
  const STOP = { yt: 138, yb: 176 };
  function funnelOutline(c, dy, tip) {
    c.moveTo(FX - CRX, CT + dy);
    c.bezierCurveTo(FX - CRX - 9, CT + 16 + dy, FX - 24, CT + 36 + dy, FX - STEM - 2, CT + 40 + dy); c.quadraticCurveTo(FX - STEM, CT + 42 + dy, FX - STEM, CT + 48 + dy);
    c.lineTo(FX - STEM, tip - 5 + dy); c.quadraticCurveTo(FX, tip + 3 + dy, FX + STEM, tip - 5 + dy);
    c.lineTo(FX + STEM, CT + 48 + dy); c.quadraticCurveTo(FX + STEM, CT + 42 + dy, FX + STEM + 2, CT + 40 + dy); c.bezierCurveTo(FX + 24, CT + 36 + dy, FX + CRX + 9, CT + 16 + dy, FX + CRX, CT + dy);
  }
  function funnelPath(c, dy, tip) { c.beginPath(); funnelOutline(c, dy, tip); c.ellipse(FX, CT + dy, CRX, 8, 0, 0, Math.PI, true); c.closePath(); }
  function cupInner(c, dy, tip) {
    c.beginPath(); c.moveTo(FX - CRX + 3, CT + 1 + dy);
    c.bezierCurveTo(FX - CRX - 5, CT + 16 + dy, FX - 22, CT + 33 + dy, FX - STEM + 1, CT + 38 + dy); c.lineTo(FX - STEM + 2.5, CT + 46 + dy);
    c.lineTo(FX - STEM + 2.5, tip - 2 + dy); c.lineTo(FX + STEM - 2.5, tip - 2 + dy); c.lineTo(FX + STEM - 2.5, CT + 46 + dy);
    c.lineTo(FX + STEM - 1, CT + 38 + dy); c.bezierCurveTo(FX + 22, CT + 33 + dy, FX + CRX + 5, CT + 16 + dy, FX + CRX - 3, CT + 1 + dy); c.closePath();
  }
  function funnel(c, o) {
    const dy = o.dy || 0, a = o.a == null ? 1 : o.a, tip = o.tip; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = cylGrad(c, FX - CRX, FX + CRX, '170,215,235', 0.16); funnelPath(c, dy, tip); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.4; ell(c, FX, CT + dy, CRX, 8, Math.PI, TAU); c.stroke();
    c.save(); cupInner(c, dy, tip); c.clip();
    const lq = c.createLinearGradient(FX - 5, 0, FX + 5, 0); lq.addColorStop(0, 'rgba(' + LIQ + ',0.8)'); lq.addColorStop(0.4, 'rgba(' + LIQ + ',0.5)'); lq.addColorStop(1, 'rgba(' + LIQ + ',0.85)');
    c.fillStyle = lq;
    if (o.stemSurf != null && o.stemSurf < tip + dy) c.fillRect(FX - 12, o.stemSurf, 24, 300);
    if (o.full) c.fillRect(FX - 12, CT + 40 + dy, 24, 340);
    if ((o.cup || 0) > 0.02) {
      const ly = lerp(CT + 40, CT + 16, o.cup) + dy;
      c.fillStyle = 'rgba(' + LIQ + ',0.55)'; c.fillRect(FX - 40, ly, 80, 140);
      const rx = ly < CT + 36 + dy ? 6 + (CT + 36 + dy - ly) * 1.25 : 5;
      c.fillStyle = 'rgba(' + LIQ + ',0.5)'; ell(c, FX, ly, rx, Math.max(1.5, rx * 0.22)); c.fill();
      c.strokeStyle = 'rgba(240,252,255,0.8)'; c.lineWidth = 1.2; ell(c, FX, ly, rx, Math.max(1.5, rx * 0.22), 0, Math.PI); c.stroke();
    }
    c.restore();
    c.strokeStyle = EDGE; c.lineWidth = 2.8; c.beginPath(); funnelOutline(c, dy, tip); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(FX - CRX + 3, CT + 6 + dy); c.quadraticCurveTo(FX - CRX + 2, CT + 20 + dy, FX - 20, CT + 31 + dy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(FX - STEM + 2.6, CT + 52 + dy); c.lineTo(FX - STEM + 2.6, tip - 10 + dy); c.stroke();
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
  function troughBack(c) {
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
  }
  function troughFront(c) {
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,170,210,0.10)'; c.fillRect(TR.x0 + 3, TR.surf + 7, TR.x1 - TR.x0 - 6, TR.bot - TR.surf - 9);
    c.strokeStyle = EDGE; c.lineWidth = 3.2;
    W5.rr(c, TR.x0, TR.front, TR.x1 - TR.x0, TR.bot - TR.front, 8); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2; W5.rr(c, TR.x0 + 4, TR.front + 4, TR.x1 - TR.x0 - 8, TR.bot - TR.front - 8, 6); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(TR.x0 + 1, TR.front + 1); c.lineTo(TR.x0 + 7, TR.back); c.moveTo(TR.x1 - 1, TR.front + 1); c.lineTo(TR.x1 - 7, TR.back); c.stroke();
    const hl = c.createLinearGradient(0, TR.front + 8, 0, TR.bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.25, 'rgba(255,255,255,0.32)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(TR.x0 + 16, TR.front + 10, 5, TR.bot - TR.front - 20);
    c.restore();
  }
  const tubePath = c => () => {
    c.beginPath(); c.moveTo(454, 250);
    c.arcTo(505, 250, 505, 300, 16); c.arcTo(505, 414, 560, 414, 14); c.arcTo(TIP.x, 414, TIP.x, 370, 14); c.lineTo(TIP.x, TIP.y);
  };
  /* 橡皮管：套住側管末端 → 套住水槽導管的起點 (454,250)（導管往右走），兩端切線連續 */
  const HOSE_P = hoseJoin(ARM.x1, ARM.y1, ARM.x1 - ARM.x0, ARM.y1 - ARM.y0, 454, 250, 1, 0, 80, 80);

  /* ══════════════ 集氣瓶＝廣口瓶 ══════════════ */
  const JW = 96, JH = 208, JRY = JW * 0.13, JT = 170, JM = 378, JCY = (JT + JM) / 2;
  const JX_WAIT = 728, JX_COL = TIP.x, JX_UP = 886, JCY_UP = BENCH - JH / 2 - JRY;
  const JAR_GAS = null, JAR_GA = [0.26, 0.12];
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
  /* 水槽 (x0, JCY, 倒立) ⇄ 桌面 (JX_UP, JCY_UP, 正立) 的路徑；k＝0 在水槽、1 在桌面 */
  /* 水槽 ↔ 桌面的路徑（2026-12-10 修：不穿槽壁，與動畫 conc4_o2 相同）：
     槽內先直直往上提到瓶口高過槽緣（瓶身始終在兩槽壁之間）→ 槽上方往右移並翻正 → 槽外右側垂直放到桌面。k＝0 在槽中、1 在桌面 */
  function arcPose(k, x0) {
    const yA = 144, xA = 764, yB = 150;
    if (k < 0.36) { const e = ease(k / 0.36); return { x: lerp(x0, xA, e), y: lerp(JCY, yA, e), ang: 0 }; }
    if (k < 0.74) { const e = ease((k - 0.36) / 0.38); return { x: lerp(xA, JX_UP, e * e), y: lerp(yA, yB, e), ang: Math.PI * e }; }
    const e = ease((k - 0.74) / 0.26); return { x: JX_UP, y: lerp(yB, JCY_UP, e), ang: Math.PI };
  }

  /* ══════════════ 氣泡 ══════════════ */
  function flaskBubbles(c, t, surf, inten) {
    if (inten <= 0.02) return;
    c.save(); flaskPath(c, 4); c.clip();
    const n = Math.min(40, Math.max(1, Math.round(22 * inten)));
    for (let i = 0; i < n; i++) {
      const sp = 0.42 + (i % 4) * 0.08 + (inten > 1.2 ? 0.4 : 0), cyc = (t * sp + hash(i * 1.3)) % 1;
      const x = FX - 74 + hash(i * 3.3 + 0.7) * 148 + Math.sin(t * 2 + i) * 3, y0 = 400 - hash(i * 4.1) * 8;
      bubble(c, x, y0 - cyc * (y0 - surf - 2), 1.9 + (i % 3) * 1.1, 1 - cyc * 0.25);
    }
    c.fillStyle = 'rgba(240,250,255,' + 0.55 * Math.min(1, inten) + ')';
    const m = inten > 1.2 ? 40 : 16;
    for (let i = 0; i < m; i++) {
      const rx = halfW(surf) - 10, x = FX - rx + hash(i * 2.2 + 5) * rx * 2, y = surf - 1 + Math.sin(t * 4 + i) * 1.2 - (inten > 1.2 ? hash(i * 7.1) * 10 : 0);
      c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.6 + (inten > 1.2 ? 1.5 : 0), 0, TAU); c.fill();
    }
    c.restore();
  }
  /* 導管口氣泡；irregular＝斷斷續續 */
  function tipBubbles(c, t, topY, inten, irregular) {
    if (inten <= 0.02) return;
    const n = Math.max(2, Math.round(7 * Math.min(1, inten)));
    for (let i = 0; i < n; i++) {
      const ph = t * 0.8 + i / n, cyc = ph % 1, y = TIP.y - 5 - cyc * (TIP.y - 5 - topY);
      if (irregular && hash(Math.floor(ph) * 3.1 + i * 7.7) < 0.55) continue;
      if (y > topY + 1) bubble(c, TIP.x + Math.sin(i * 2.4 + t * 3) * 3.5 * cyc, y, 2.8 + (i % 3) * 0.9, Math.min(1, inten * 1.5));
    }
  }
  function ripple(c, x, y, t, a) {
    if (a <= 0.02) return;
    const k = (t * 1.5) % 1; c.save(); c.globalAlpha *= Math.min(1, a) * 0.8 * (1 - k); c.strokeStyle = 'rgba(220,250,255,0.9)'; c.lineWidth = 1.4;
    ell(c, x, y, 4 + k * 18, 1.5 + k * 4); c.stroke(); c.restore();
  }

  /* ══════════════ 藥匙、線香（不畫手） ══════════════ */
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
  function splint(c, x, y, ang, len, t, ember, bright, a) {
    if (a <= 0.02) return;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    c.strokeStyle = '#3a2614'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + ux * 6, y + uy * 6); c.lineTo(x + ux * len, y + uy * len); c.stroke();
    c.strokeStyle = '#b07a45'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + ux * 8, y + uy * 8); c.lineTo(x + ux * len, y + uy * len); c.stroke();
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

  /* ══════════════ 模型 ══════════════ */
  const RATE = 0.3, SLOW = 0.006, GPER = 6, VH = 1.0, AIR_O2 = 0.21, HMAX = 1.5;
  const surfOfL = L => L <= 0.001 ? null : L <= 0.5 ? lerp(BASE + 8, 376, L / 0.5) : 376 - (L - 0.5) * 42;
  const tipOf = f => f === 'high' ? TIP_HIGH : TIP_LOW;
  const ACT_D = { mn: 2.6, mnLift: 3.6, water: 3.0, h2o2: 3.0, fun: 1.4, funSwap: 2.2, tube: 1.2, jarFull: 3.6, jarEmpty: 2.4, collect: 1.2, lift: 3.4, test: 2.4 };

  function init() {
    return {
      mn: false, wV: 0, hV: 0, amt: 0, funnel: null, tube: false,
      jar: 'bench', jarKind: null, jarGas: 0, jarAir: 0, jarFlushAir: 0, jarLateAir: 0,
      airIn: VH, burst: 0, tested: false,
      flags: { waterFirst: false, h2NoMn: false, mnLate: false, opened: false },
      vis: { flask: 0, tip: 0, neck: 0, fun: 0, arm: 0, over: 0 }, rate: 0, f: 1, leakNow: false, noTubeNow: false, openNow: false,
      act: null, msg: 'start', t: 0, demo: null, ever: false
    };
  }
  const surfNow = S => surfOfL(S.wV + S.hV);
  function isOpen(S) {
    if (!S.funnel && !(S.act && /^fun/.test(S.act.k))) return true;
    const a = S.act; if (!a) return false;
    if (a.k === 'mn' && a.lifted) return a.t > 0.1 && a.t < a.d - 0.4;
    if (a.k === 'funLow' || a.k === 'funHigh') return a.t < a.d - 0.3;
    return false;
  }
  function isLeak(S) {
    if (!S.funnel) return false;
    const s = surfNow(S);
    return s == null || tipOf(S.funnel) < s - 1;
  }
  const purity = S => S.jarGas > 0.001 ? ((S.jarGas - S.jarAir) + S.jarAir * AIR_O2) / S.jarGas : AIR_O2;

  /* ── 動作 ── */
  function can(S, k) {
    if (S.act) return false;
    switch (k) {
      case 'mn': return !S.mn;
      case 'water': return S.wV < 0.001;
      case 'funLow': return S.funnel !== 'low';
      case 'funHigh': return S.funnel !== 'high';
      case 'tube': return !S.tube;
      case 'h2o2': return S.hV < HMAX - 0.01;
      case 'jarFull': case 'jarEmpty': return S.jar === 'bench';
      case 'collect': return S.jar === 'trough';
      case 'lift': return S.jar === 'col' && S.jarGas >= 0.999;
      case 'test': return S.jar === 'up' && !S.tested;
    }
    return false;
  }
  function start(S, k) {
    if (!can(S, k)) return false;
    S.ever = true;
    const a = { k, t: 0 };
    if (k === 'mn') { a.lifted = !!S.funnel; a.d = a.lifted ? ACT_D.mnLift : ACT_D.mn; a.off = a.lifted ? 0.7 : 0; }
    else if (k === 'water' || k === 'h2o2') {
      a.d = ACT_D.h2o2; a.into = S.funnel ? 'funnel' : 'flask'; a.v0 = k === 'water' ? S.wV : S.hV;
      a.dv = k === 'water' ? 0.5 : Math.min(1, HMAX - S.hV);
      if (k === 'water' && !S.mn) S.flags.waterFirst = true;
      if (k === 'h2o2' && !S.mn) S.flags.h2NoMn = true;
    }
    else if (k === 'funLow' || k === 'funHigh') { a.old = S.funnel; a.d = S.funnel ? ACT_D.funSwap : ACT_D.fun; a.split = S.funnel ? 0.8 : 0; }
    else a.d = ACT_D[k];
    if (k === 'collect') S.jarFlushAir = 0;
    S.act = a;
    return true;
  }
  function actTick(S, a) {
    if (a.k === 'mn') {
      const tt = a.t - a.off - 0.8;
      if (!S.mn && tt >= FALL * 0.9) {
        S.mn = true;
        if (S.amt > 0.02) { S.flags.mnLate = true; S.burst = 2.2; }
      }
    }
    if (a.k === 'water' || a.k === 'h2o2') {
      const p = seg(a.t, a.k === 'h2o2' ? 1.5 : 0.8, 2.5), v = a.v0 + a.dv * p;
      if (a.k === 'water') S.wV = v; else { const add = v - S.hV; if (add > 0) { S.hV = v; S.amt += add; } }
    }
  }
  function finish(S, a) {
    actTick(S, Object.assign({}, a, { t: a.d }));
    const k = a.k;
    if (k === 'mn') { S.mn = true; S.msg = S.flags.mnLate ? 'mnLate' : 'mn'; }
    else if (k === 'water') S.msg = S.mn ? 'water' : 'waterFirst';
    else if (k === 'h2o2') S.msg = 'h2o2';
    else if (k === 'funLow') { S.funnel = 'low'; S.msg = surfNow(S) == null ? 'funLowDry' : 'funLow'; if (a.old) S.flags.opened = true; }
    else if (k === 'funHigh') { S.funnel = 'high'; S.msg = 'funHigh'; if (a.old) S.flags.opened = true; }
    else if (k === 'tube') { S.tube = true; S.msg = 'tube'; }
    else if (k === 'jarFull') { S.jar = 'trough'; S.jarKind = 'full'; S.jarGas = 0; S.jarAir = 0; S.msg = 'jarFull'; }
    else if (k === 'jarEmpty') { S.jar = 'trough'; S.jarKind = 'empty'; S.jarGas = 1; S.jarAir = 1; S.msg = 'jarEmpty'; }
    else if (k === 'collect') { S.jar = 'col'; S.msg = 'collect'; }
    else if (k === 'lift') { S.jar = 'up'; S.msg = 'lift'; }
    else if (k === 'test') { S.tested = true; S.msg = 'test'; }
    S.act = null;
  }
  function doAct(S, k) { S.demo = null; start(S, k); }

  /* ── 自動示範（正確做法） ── */
  const DEMO = [
    { k: 'mn', w: 0.4 }, { k: 'water', w: 0.2 }, { k: 'funLow', w: 0.2 }, { k: 'tube', w: 0.2 }, { k: 'jarFull', w: 0.2 }, { k: 'h2o2', w: 0.2 },
    { k: 'collect', until: S => S.vis.tip > 0.5 && S.airIn / VH < 0.1, w: 0.3 },
    { k: 'lift', until: S => S.jarGas >= 0.999, w: 0.6 },
    { k: 'test', w: 0.3 },
    { k: null, w: 2.6 }
  ];
  function demoTick(S, dt) {
    const D = S.demo; if (!D || S.act) return;
    const it = DEMO[D.i];
    if (!it) { S.demo = null; return; }
    if (it.until && !it.until(S)) { D.w = 0; return; }
    D.w += dt;
    if (D.w < (it.w || 0)) return;
    D.w = 0; D.i++;
    if (it.k) start(S, it.k);
    if (D.i >= DEMO.length) S.demo = null;
  }

  /* ── 每格：化學＋氣體去向 ── */
  function chem(S, dt) {
    let rate = 0;
    if (S.amt > 0.0005) rate = S.mn ? RATE * (S.burst > 0 ? 3.2 : 1) : SLOW;
    S.burst = Math.max(0, S.burst - dt);
    S.amt = Math.max(0, S.amt - rate * dt / GPER);
    const open = isOpen(S), leak = !open && isLeak(S);
    let toTip = 0, neck = 0, fun = 0, arm = 0;
    const f = S.airIn / VH;
    if (open) { neck = rate; S.airIn = VH; if (rate > 0) S.flags.opened = S.flags.opened || S.hV > 0; }
    else {
      S.airIn = Math.max(0, S.airIn - rate * f * dt);
      let rest = rate;
      if (leak) { fun = rate * 0.9; rest = rate * 0.1; }
      if (S.tube) toTip = rest; else arm = rest;
    }
    if (open && S.act && S.act.k === 'mn') S.airIn = VH;
    let over = 0;
    if (toTip > 0 && S.jar === 'col' && !S.act) {
      const room = Math.max(0, 1 - S.jarGas), add = Math.min(room, toTip * dt);
      S.jarGas += add; S.jarAir += add * f; S.jarFlushAir += add * f;
      if (S.jarGas >= 0.999) { S.jarGas = 1; over = toTip; }
    }
    S.rate = rate; S.f = f; S.leakNow = leak && rate > 0; S.noTubeNow = !open && !S.tube && rate > 0; S.openNow = open && rate > 0;
    const n = v => Math.min(1.6, v / RATE), sm = (o, key, tgt) => { o[key] += (tgt - o[key]) * Math.min(1, dt * 3); };
    const V = S.vis;
    sm(V, 'flask', rate > 0 ? Math.max(0.12, n(rate)) : 0);
    sm(V, 'tip', toTip > 0 ? Math.max(0.15, n(toTip)) : 0);
    sm(V, 'neck', neck > 0 ? Math.max(0.2, n(neck)) : 0);
    sm(V, 'fun', fun > 0 ? Math.max(0.2, n(fun)) : 0);
    sm(V, 'arm', arm > 0 ? Math.max(0.2, n(arm)) : 0);
    sm(V, 'over', over > 0 ? 1 : 0);
  }

  /* ══════════════ 文字訊息 ══════════════ */
  const M = {
    start: ['自己決定要先做哪一步', 'Decide for yourself what to do first',
      '目標：組好製氧裝置、倒入雙氧水，找對時機收集一瓶氧氣，最後用線香檢驗你這瓶。', 'Goal: build the setup, add H₂O₂, collect a jar of oxygen at the right moment, then test it with a splint.'],
    mn: ['二氧化錳（黑色粉末）放進瓶底了', 'MnO₂ (black powder) is at the bottom',
      '二氧化錳是催化劑。固體先放，液體後加。', 'MnO₂ is the catalyst. Solid first, liquid after.'],
    mnLate: ['拔開塞子放二氧化錳：一放進去就劇烈冒泡', 'Opened the flask to add MnO₂: it fizzed hard at once',
      '✗ 先倒雙氧水、後放固體：氧氣從打開的瓶口跑掉一大半，裝置裡又混進空氣。所以要先放固體、再加液體。', '✗ H₂O₂ first, solid later: much of the oxygen escaped from the open flask and air got back in. Put the solid in first.'],
    water: ['加少量水，剛好蓋過固體', 'A little water, just covering the solid',
      '先固體、後少量水；有了液面，漏斗管口才能被液體封住。', 'Solid first, then a little water; the liquid can then seal the funnel tip.'],
    waterFirst: ['先加了水（還沒放二氧化錳）', 'Water went in first (no MnO₂ yet)',
      '等一下固體要撒進水裡，容易黏在瓶頸、濺起。正確順序是先固體、後少量水。', 'The solid would have to go into water: it sticks to the neck and splashes. Solid first, then a little water.'],
    funLow: ['薊頭漏斗裝好了：管口在液面下', 'Thistle funnel in: tip under the liquid',
      '杯頭朝上、細長管口深入液面下＝液封：產生的氣體只能從側管出去，不會從漏斗跑掉。', 'Cup up, long tip under the liquid = liquid seal: gas can only leave by the side arm.'],
    funLowDry: ['薊頭漏斗裝好了', 'Thistle funnel in',
      '瓶裡還沒有液體：要等液面淹過管口，才會形成液封。', 'No liquid yet: the seal forms only when the liquid covers the tip.'],
    funHigh: ['薊頭漏斗裝好了（管口比較短）', 'Thistle funnel in (short tip)',
      '管口停在液面上方。這樣會不會有問題？倒雙氧水看看。', 'The tip stops above the liquid. Is that a problem? Add H₂O₂ and see.'],
    tube: ['橡皮管接上側管，玻璃導管伸進水槽', 'Rubber tube on the side arm, glass tube into the trough',
      '橡皮塞、側管和橡皮管都要接緊，不能漏氣。', 'The stopper, side arm and rubber tube must all fit tightly — no leaks.'],
    jarFull: ['集氣瓶裝滿水，倒立放進水槽', 'Jar filled with water, upside down in the trough',
      '裝滿水、蓋玻璃片倒過來，在水中才抽走玻璃片：瓶裡沒有空氣。', 'Full of water, covered, turned over, plate removed under water: no air inside.'],
    jarEmpty: ['集氣瓶沒裝水，直接倒立放進水槽', 'Jar put upside down in the trough without water',
      '瓶裡現在裝的是什麼？等一下檢驗就知道。', 'What is inside the jar now? The test will tell.'],
    h2o2: ['雙氧水倒進去了', 'H₂O₂ is in', '看看瓶裡有沒有冒泡、氣體往哪裡跑。', 'Watch for bubbles and where the gas goes.'],
    collect: ['集氣瓶移到導管口上方', 'Jar moved over the tube tip', '還沒有氣體從導管口冒出來。', 'No gas is coming out of the tube yet.'],
    lift: ['取出正放好了', 'Lifted out and standing upright',
      '在水中蓋玻璃片再取出、正放（氧氣密度比空氣大）。按「線香檢驗」看看你這瓶。', 'Covered under water, lifted out, stood upright (O₂ is denser than air). Press "Splint test".']
  };
  const pick = (zh, en) => Tz(zh, en);
  function info(S) {
    const a = S.act;
    if (S.tested) return testInfo(S);
    if (S.openNow) {
      if (S.flags.mnLate && S.burst > 0) return [M.mnLate[0], M.mnLate[1], M.mnLate[2], M.mnLate[3], 'bad'];
      return ['✗ 瓶口沒塞住，氧氣直接從瓶口跑掉', '✗ The flask is open: oxygen escapes from the mouth',
        '要先裝好薊頭漏斗和橡皮塞，裝置密閉，氣體才會從側管出去。', 'Fit the thistle funnel and stopper first so the gas can only leave by the side arm.', 'bad'];
    }
    if (a) {
      const k = a.k === 'jarFull' || a.k === 'jarEmpty' ? a.k : a.k === 'funLow' ? 'funLow' : a.k === 'funHigh' ? 'funHigh' : a.k;
      const ACT = {
        mn: ['用藥匙放入二氧化錳……', 'Adding MnO₂ with a spatula…'], water: ['沿玻璃棒加少量水……', 'Adding a little water along the rod…'],
        h2o2: ['沿玻璃棒倒入雙氧水……', 'Pouring H₂O₂ along the rod…'], funLow: ['裝上薊頭漏斗……', 'Fitting the thistle funnel…'], funHigh: ['裝上薊頭漏斗……', 'Fitting the thistle funnel…'],
        tube: ['接橡皮管和玻璃導管……', 'Connecting the tubes…'], jarFull: ['集氣瓶裝滿水、蓋玻璃片、倒立放入……', 'Filling the jar, covering, turning it over…'],
        jarEmpty: ['集氣瓶直接倒立放入……', 'Turning the jar over into the trough…'], collect: ['把集氣瓶移到導管口上方……', 'Moving the jar over the tube tip…'],
        lift: ['在水中蓋上玻璃片，取出正放……', 'Covering under water, lifting out…'], test: ['點燃的線香伸進瓶裡……', 'Putting the glowing splint in…']
      }[k];
      const why = { mn: M.mn, water: S.mn ? M.water : M.waterFirst, funLow: M.funLow, funHigh: M.funHigh, tube: M.tube, jarFull: M.jarFull, jarEmpty: M.jarEmpty, lift: M.lift }[k];
      return [ACT[0], ACT[1], why ? why[2] : '', why ? why[3] : '', ''];
    }
    if (S.rate > 0) {
      if (!S.mn) return ['雙氧水幾乎不冒泡', 'Almost no bubbles',
        '瓶裡沒有二氧化錳：雙氧水自己分解得很慢。二氧化錳是催化劑，應該先放進瓶底（先固體、後液體）。', 'No MnO₂: H₂O₂ breaks down very slowly on its own. MnO₂ is the catalyst — it should go in first (solid before liquid).', 'bad'];
      if (S.leakNow) return ['✗ 氣體從薊頭漏斗跑掉了！導管口幾乎沒有氣泡', '✗ Gas escapes up the thistle funnel! Hardly any bubbles at the tube',
        '管口在液面上方，沒有液封。薊頭漏斗杯頭朝上、細長管口要深入液面下，氣體才只能從側管出去。可改裝「漏斗：管口深入」或按「重來」。', 'The tip is above the liquid: no seal. The long tip must reach under the liquid so gas can only leave by the side arm. Refit with "Funnel: deep tip" or Reset.', 'bad'];
      if (S.noTubeNow) return ['✗ 氣體從側管口直接跑進空氣', '✗ Gas escapes straight out of the side arm',
        '還沒接橡皮管和玻璃導管：橡皮管要緊接側管，導管另一端伸進水槽。', 'The tubes are not connected: fit the rubber tube tightly on the side arm, with the glass tube in the trough.', 'bad'];
      if (S.jar === 'col') {
        if (S.jarGas >= 0.999) return ['收滿了！瓶口冒出氣泡', 'Full! Bubbles escape at the mouth',
          '在水中蓋上玻璃片，再取出正放（氧氣密度比空氣大）：按「蓋片取出正放」。', 'Cover it under water, then lift it out and stand it upright (O₂ is denser than air): press "Cover & lift out".', 'ok'];
        return ['收集中：氣體上升，把瓶裡的水排出來', 'Collecting: gas rises and pushes the water out',
          '氧氣難溶於水，所以可以用排水集氣法收集。', 'Oxygen hardly dissolves in water, so we can collect it over water.', ''];
      }
      if (S.f > 0.25) return ['導管口開始冒泡（斷斷續續）', 'Bubbles start at the tube (uneven)',
        '一開始冒出的是裝置內原有的空氣（前半瓶）：先不要收集，等氣泡連續均勻再收集。', 'The first gas out is the air already inside the setup: do not collect it; wait for a steady stream.', ''];
      return ['導管口氣泡連續均勻', 'Steady, even bubbles at the tube',
        S.jar === 'trough' ? '現在冒出的幾乎都是氧氣：可以把集氣瓶移到導管口上方收集了。' : S.jar === 'bench' ? '現在冒出的幾乎都是氧氣：集氣瓶要先裝滿水、倒立放進水槽。' : '現在冒出的幾乎都是氧氣。',
        S.jar === 'trough' ? 'It is now almost pure oxygen: move the jar over the tube.' : S.jar === 'bench' ? 'It is now almost pure oxygen: the jar must first be filled with water and set upside down in the trough.' : 'It is now almost pure oxygen.', 'ok'];
    }
    if (S.jar === 'col' && S.jarGas >= 0.999) return ['收滿了！', 'Full!',
      '在水中蓋上玻璃片，再取出正放：按「蓋片取出正放」。', 'Cover it under water, lift it out and stand it upright: press "Cover & lift out".', 'ok'];
    if (S.hV > 0 && S.amt <= 0.0005 && S.jar === 'col') return ['雙氧水用完了，瓶子還沒收滿', 'The H₂O₂ is used up and the jar is not full',
      '可以再倒一次雙氧水，或按「重來」。', 'Add more H₂O₂, or press Reset.', 'bad'];
    const m = M[S.msg] || M.start;
    return [m[0], m[1], m[2], m[3], S.msg === 'waterFirst' || S.msg === 'mnLate' ? 'bad' : ''];
  }
  function grade(p) { return p >= 0.9 ? 'good' : p >= 0.4 ? 'mid' : 'bad'; }
  function testInfo(S) {
    const p = purity(S), g = grade(p);
    const head = g === 'good' ? ['線香燒得很旺、發亮：幾乎是純氧！', 'The splint blazes up: almost pure oxygen!']
      : g === 'mid' ? ['線香只比在空氣中亮一點：混了不少空氣', 'Only a little brighter than in air: lots of air mixed in']
      : ['線香只有暗紅火星：瓶裡幾乎都是空氣', 'Just a dull red glow: the jar is mostly air'];
    const why = [];
    if (S.jarKind === 'empty') why.push(['集氣瓶沒先裝滿水：瓶裡原本的空氣排不掉，氧氣進不去。', 'The jar was not filled with water first: its air could not be pushed out.']);
    else if (g !== 'good' && S.jarFlushAir > 0.08) why.push(['一冒泡就開始收集：前半瓶是裝置內原有的空氣，應先排掉，等氣泡連續均勻再收。', 'Collecting from the first bubble: the first part is the air from the setup. Let it out first, then collect the steady stream.']);
    if (S.flags.opened && !S.flags.mnLate && g !== 'good' && S.jarKind !== 'empty' && S.jarFlushAir > 0.08) why.push(['（中途打開過瓶塞，空氣又跑進裝置裡。）', '(The flask was opened midway, letting air back in.)']);
    if (S.flags.mnLate) why.push(['先倒雙氧水才放二氧化錳：要拔開塞子，氧氣從瓶口跑掉不少。固體要先放。', 'H₂O₂ went in before MnO₂: the flask had to be opened and much oxygen escaped. Put the solid in first.']);
    if (!why.length) why.push(g === 'good' ? ['集氣瓶先裝滿水，等氣泡連續均勻才收集，收滿在水中蓋玻璃片取出正放：做對了！氧氣有助燃性。', 'Jar filled with water, collected only the steady stream, covered under water and stood upright: well done! Oxygen supports burning.']
      : ['瓶裡混到空氣，氧氣不夠多。', 'Air got mixed in, so there is not enough oxygen.']);
    const pct = Math.round(p * 100);
    return [head[0], head[1], why.map(w => w[0]).join('') + `（示意：瓶內氧氣約 ${pct}%，空氣中約 21%）`, why.map(w => w[1]).join(' ') + ` (Model: about ${pct}% oxygen in the jar; air is about 21%.)`, g === 'good' ? 'ok' : 'bad'];
  }

  /* ══════════════ 實驗台 ══════════════ */
  const api = C3Lab.make({
    key: 'o2', tab: 'tab2',
    titleZh: '動手做：自己組製氧裝置，收集一瓶氧氣', titleEn: 'Hands-on: Build the Oxygen Setup and Collect a Jar',
    subZh: '順序和做法由你決定：先放什麼、漏斗管口伸多深、集氣瓶要不要先裝滿水、什麼時候開始收集。做錯也會照做，看看後果再重來。',
    subEn: 'You decide the order and the method: what goes in first, how deep the funnel tip goes, whether to fill the jar with water, and when to start collecting. Mistakes are carried out too — see what happens, then reset.',
    tipZh: '按鈕可任意順序按；收滿後「蓋片取出正放」，再用「線香檢驗」看你這瓶的成果。',
    tipEn: 'Press the buttons in any order; when the jar is full, cover and lift it out, then do the splint test.',
    init,
    controls(S) {
      const it = (id, zh, en, cls) => ({ id, zh, en, cls, on: () => doAct(S, id), disabled: () => !can(S, id) });
      return [
        { kind: 'buttons', items: [
          it('mn', '放入二氧化錳', 'Add MnO₂', 'teal'), it('water', '加少量水', 'Add water', 'teal'),
          it('funLow', '漏斗：管口深入', 'Funnel: deep tip', 'teal'), it('funHigh', '漏斗：管口較短', 'Funnel: short tip', 'teal'),
          it('tube', '接橡皮管、導管', 'Connect tubes', 'teal'), it('h2o2', '倒入雙氧水', 'Pour H₂O₂', 'teal')
        ] },
        { kind: 'buttons', items: [
          it('jarFull', '集氣瓶先裝滿水', 'Fill jar with water'), it('jarEmpty', '集氣瓶不裝水', 'Jar without water'),
          it('collect', '開始收集', 'Start collecting', 'green'), it('lift', '蓋片取出正放', 'Cover & lift out', 'green'),
          it('test', '線香檢驗', 'Splint test', 'green'),
          { id: 'reset', zh: '重來', en: 'Reset', cls: 'coral', on: () => { Object.assign(S, init()); } }
        ] }
      ];
    },
    step(S, dt) {
      if (S.demo) dt *= 1.3;                       /* 自動示範稍快（約 28 秒） */
      S.t += dt;
      if (S.act) { S.act.t += dt; actTick(S, S.act); if (S.act.t >= S.act.d) finish(S, S.act); }
      chem(S, dt);
      demoTick(S, dt);
      return true;
    },
    result(S) {
      const r = info(S), cls = r[4] === 'bad' ? 'lw-bad' : r[4] === 'ok' ? 'lw-ok' : 'lw-y';
      return `<div class="lw-big ${cls}">${pick(r[0], r[1])}</div><div>${pick(r[2], r[3])}</div>`;
    },
    snapshot(S) {
      return { mn: S.mn, wV: +S.wV.toFixed(2), hV: +S.hV.toFixed(2), amt: +S.amt.toFixed(3), funnel: S.funnel, tube: S.tube, jar: S.jar, jarKind: S.jarKind,
        jarGas: +S.jarGas.toFixed(3), jarAir: +S.jarAir.toFixed(3), purity: +purity(S).toFixed(3), airIn: +S.airIn.toFixed(3), rate: +S.rate.toFixed(3),
        leak: S.leakNow, open: S.openNow, act: S.act ? S.act.k : null, tested: S.tested, demo: !!S.demo, t: +S.t.toFixed(2), msg: S.msg };
    },
    draw(c, S) { CTX = c; drawLab(c, S); }
  });

  /* ══════════════ 畫面 ══════════════ */
  function drawLab(c, S) {
    C3.backdrop(c, { bench: BENCH });
    const t = S.t, a = S.act, at = a ? a.t : 0;
    const surf = surfNow(S);
    /* 漏斗狀態 */
    let fShow = S.funnel, fA = S.funnel ? 1 : 0, fDy = 0;
    if (a && (a.k === 'funLow' || a.k === 'funHigh')) {
      const nk = a.k === 'funLow' ? 'low' : 'high';
      if (a.old && at < a.split) { fShow = a.old; const k = E(at, 0, a.split); fA = 1 - k; fDy = -80 * k; }
      else { fShow = nk; const k = E(at, a.split, a.d); fA = Math.min(1, k * 1.6); fDy = -80 * (1 - k); }
    }
    if (a && a.k === 'mn' && a.lifted) {
      const up = E(at, 0, 0.6) * (1 - E(at, a.d - 0.7, a.d - 0.1));
      fA = 1 - 0.85 * up; fDy = -96 * up;
    }
    /* 倒液 */
    let pour = null, cup = 0;
    if (a && (a.k === 'water' || a.k === 'h2o2')) {
      const app = at < 2.5 ? E(at, 0, 0.6) : 1 - E(at, 2.5, 3.0), pk = seg(at, 0.65, 2.4);
      pour = { app, pk, into: a.into };
      if (a.into === 'funnel') { const flowing = pk > 0.01 && pk < 0.995 && app > 0.98; cup = flowing ? clamp01(pk * 4) : pk >= 0.995 ? clamp01(1 - (at - 2.4) / 0.4) : 0; }
    }
    /* 二氧化錳顆粒 */
    let landed = S.mn ? NG : 0, falling = null;
    if (a && a.k === 'mn') {
      const tt = at - a.off - 0.8; landed = 0; falling = [];
      for (let i = 0; i < NG; i++) { const f = grainFall(i, tt); if (f.state === 2) landed++; else if (f.state === 1) falling.push(f); }
    }
    const V = S.vis;
    const sealed = S.funnel && !isLeak(S) && !isOpen(S);
    const stemSurf = surf == null ? null : surf - (sealed ? 10 * Math.min(1, V.flask) : 0);

    /* 1. 水槽、導管、集氣瓶（在水槽中） */
    troughBack(c);
    const tubeA = S.tube ? 1 : a && a.k === 'tube' ? E(at, 0, a.d) : 0;
    if (tubeA > 0.02) { c.save(); c.globalAlpha *= tubeA; glassPipe(c, tubePath(c), 9); c.restore(); }
    let J = null;                                   /* {x,y,ang,water,plate,plateOff,inTrough,fromBase} */
    if (a && (a.k === 'jarFull' || a.k === 'jarEmpty')) {
      const full = a.k === 'jarFull';
      const fillK = full ? E(at, 0, 0.9) : 0, plK = full ? E(at, 0.9, 1.3) : 0, mv = full ? E(at, 1.3, 3.0) : E(at, 0.2, 2.0), out = full ? E(at, 3.0, 3.6) : 0;
      if (mv < 1) { const p = arcPose(1 - mv, JX_WAIT); J = { x: p.x, y: p.y, ang: p.ang, water: full ? (mv > 0 ? 1 : fillK) : 0, fromBase: mv <= 0, plate: plK, plateOff: 0, inTrough: false }; }
      else J = { x: JX_WAIT, y: JCY, ang: 0, water: full ? 1 : 0, plate: full ? 1 - out : 0, plateOff: -52 * out, inTrough: true };   /* 玻璃片在水中往左抽出一小段並淡出，不碰槽壁 */
    } else if (S.jar === 'bench') J = { x: JX_UP, y: JCY_UP, ang: Math.PI, water: 0, inTrough: false };
    else if (S.jar === 'trough' || S.jar === 'col') {
      let x = S.jar === 'col' ? JX_COL : JX_WAIT, plate = 0, plateOff = 0;
      if (a && a.k === 'collect') x = lerp(JX_WAIT, JX_COL, E(at, 0, a.d));
      if (a && a.k === 'lift') {
        const aside = E(at, 0, 0.5), pl = E(at, 0.5, 1.4), lf = E(at, 1.6, 3.4);
        x = JX_COL + 64 * aside; plate = pl; plateOff = (1 - pl) * 88;
        if (lf > 0) { const p = arcPose(lf, JX_COL + 64); J = { x: p.x, y: p.y, ang: p.ang, water: 0, plate: 1, inTrough: false }; }
      }
      if (!J) J = { x, y: JCY, ang: 0, water: 1 - S.jarGas, plate, plateOff, inTrough: true };
    } else if (S.jar === 'up') J = { x: JX_UP, y: JCY_UP, ang: Math.PI, water: 0, plate: 1, plateOff: 0, inTrough: false, up: true };

    const inT = J && J.inTrough;
    const tipInJar = inT && Math.abs(J.x - TIP.x) < JW * 0.32 - 6;          /* 導管口要在窄瓶口正下方 */
    const jarSurfY = inT ? (J.y + JH / 2) - clamp01(J.water) * (JH - 6) : 0;
    if (inT) jar(c, J.x, J.y, 0, Object.assign({ cover: true, part: 'back' }, J));
    if (V.tip > 0.02) {
      const top = tipInJar ? jarSurfY + 3 : TR.surf + 3;
      const irregular = S.f > 0.25;
      tipBubbles(c, t, top, V.tip, irregular);
      if (tipInJar) ripple(c, TIP.x + 4, jarSurfY, t, V.tip * (J.water > 0.03 ? 1 : 0)); else ripple(c, TIP.x, TR.surf, t, V.tip);
    }
    if (V.over > 0.02 && inT) {
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, cyc = (t * 0.9 + i * 0.27) % 1, y = JM + 6 - cyc * (JM + 6 - TR.surf - 2);
        bubble(c, J.x + side * (wjHalfAt(J.y, y, true) + 6 + cyc * 4), y, 2.8 + (i % 2), V.over);   /* 從瓶口冒出、沿瓶肩瓶身外側上升 */
      }
    }
    if (inT) {
      jar(c, J.x, J.y, 0, Object.assign({ part: 'front' }, J));
      c.save(); c.globalAlpha *= 0.85; c.strokeStyle = 'rgba(160,240,255,0.7)'; c.lineWidth = 1.6;
      ell(c, J.x, TR.surf, JW / 2 + 3, 5, 0, Math.PI); c.stroke(); c.restore();
    }
    troughFront(c);

    /* 2. 錐形瓶 */
    flaskBack(c);
    flaskLiquid(c, surf);
    solids(c, landed, falling);
    flaskBubbles(c, t, surf == null ? BASE : surf, surf == null ? 0 : V.flask);
    const fo = { dy: fDy, a: fA, tip: tipOf(fShow), stemSurf, cup, full: cup > 0.02 };
    if (fShow && fA > 0.02) funnel(c, fo);
    if (pour && pour.into === 'flask' && pour.app > 0.01)
      ChemPour.pourAlongRod(c, { rod: { tx: 182, ty: 106, bx: 216, by: 396 }, u: 0.07, R: 34, H: 80, f0: 0.55, f1: 0.06,
        pour: pour.pk, app: pour.app, from: { x: 70, y: 120 }, surfY: surf == null ? BASE : surf, col: POUR_COL, t, rodA: pour.app });
    if (fShow && fA > 0.02) stopper(c, fDy, fA);
    flaskFront(c);
    if (fShow && fA > 0.02) { c.save(); c.beginPath(); c.rect(0, 0, 960, STOP.yt + fDy); c.clip(); funnel(c, fo); c.restore(); }
    const rubA = S.tube ? 1 : a && a.k === 'tube' ? E(at, 0, a.d * 0.7) : 0;
    hose(c, HOSE_P, rubA);
    if (pour && pour.into === 'funnel' && pour.app > 0.01)
      ChemPour.pourAlongRod(c, { rod: FROD, u: FROD.u, R: 19, H: 44, f0: 0.6, f1: 0.05,
        pour: pour.pk, app: pour.app, from: { x: 70, y: 54 }, surfY: CT + 20, col: POUR_COL, t, rodA: pour.app });

    /* 3. 跑掉的氣體 */
    gasPuffs(c, FX, NT - 8 + (fShow && fA > 0.5 ? fDy : 0), 6, -90, t, V.neck);
    gasPuffs(c, FX, CT - 6, 4, -60, t, V.fun);
    gasPuffs(c, ARM.x1 + 8, ARM.y1, 70, -40, t, V.arm);
    const escA = Math.max(V.neck, V.fun, V.arm);
    if (escA > 0.15) {
      const lbl = Tz('氣體跑掉了 ✗', 'Gas escapes ✗');
      if (V.fun > 0.15) TX(c, Math.min(1, V.fun * 2), lbl, FX + 52, CT - 34, CORAL, 22, 'left', false, 230);
      else if (V.neck > 0.15) TX(c, Math.min(1, V.neck * 2), lbl, FX + 40, NT - 70, CORAL, 22, 'left', false, 230);
      else TX(c, Math.min(1, V.arm * 2), lbl, ARM.x1 + 40, ARM.y1 - 66, CORAL, 22, 'left', false, 200);
    }

    /* 4. 離開水槽的集氣瓶、藥匙、線香 */
    let plateOffUp = 0, testK = 0;
    if (J && J.up) {
      testK = S.tested ? 99 : a && a.k === 'test' ? at : 0;
      plateOffUp = -88 * E(testK, 0, 0.8);   /* 玻璃片整片移離窄瓶口，線香才不會碰到 */
    }
    if (J && !inT) {
      if (J.up && testK > 0) {
        jar(c, J.x, J.y, Math.PI, { water: 0, plate: 1, plateOff: plateOffUp, part: 'back', shadow: 0.9 });
        drawSplint(c, S, testK);
        jar(c, J.x, J.y, Math.PI, { water: 0, plate: 1, plateOff: plateOffUp, part: 'front' });
      } else jar(c, J.x, J.y, J.ang || 0, Object.assign({ shadow: E(J.ang || 0, 2.9, 3.14) }, J));
    }
    if (a && a.k === 'mn') {
      const o = a.off, sIn = E(at, o, o + 0.6), sOut = E(at, o + 1.9, o + 2.4), tilt = 0.42 * E(at, o + 0.6, o + 0.8) * (1 - sOut);
      const sx = lerp(lerp(60, FX + 4, sIn), 40, sOut), sy = lerp(lerp(178, 126 + fDy * 0, sIn), 150, sOut);
      spoon(c, sx, sy, tilt, 1 - seg(at - o - 0.8, 0, DROP), Math.min(E(at, o, o + 0.3), 1 - sOut));
    }

    /* 5. 標示 */
    labels(c, S, surf, J);
    const r = info(S);
    const col = r[4] === 'bad' ? CORAL : r[4] === 'ok' ? GOOD : YEL;
    PL(c, 1, Tz(r[0], r[1]), 480, 500, col, 22, 'center', 920);
  }

  function drawSplint(c, S, k) {
    const ang = -Math.PI / 2 - 0.12, ins = E(k, 0.6, 2.0);
    const tipX = JX_UP - 2, tipY = 336, back = (1 - ins) * 170;   /* 從窄瓶口正中伸入，不碰瓶頸 */
    const ox = tipX + Math.cos(ang) * back, oy = tipY + Math.sin(ang) * back;
    const p = purity(S), target = p >= 0.9 ? 1 : p >= 0.4 ? 0.3 + 0.25 * (p - 0.4) / 0.5 : 0;   /* 純氧＝大火焰；混空氣＝小火苗；幾乎空氣＝只有火星 */
    const inside = k > 1.7;
    const br = inside ? target * E(k, 1.7, 2.3) : 0;
    const em = inside ? Math.max(0.25, 1 - br) : 1;
    splint(c, ox, oy, ang, 220, S.t, em, br, E(k, 0, 0.4));
    if (br > 0.02) { c.save(); c.globalAlpha *= 0.35 * br; W5.glow(c, tipX, tipY - 20, 110, '#fff2b0', 0.5); c.restore(); }
  }

  function labels(c, S, surf, J) {
    const a = S.act;
    TX(c, 1, Tz('側管錐形瓶', 'Side-arm flask'), FX, 456, DIM, 22, 'center', false, 220);
    TX(c, 1, Tz('水槽', 'Trough'), 648, 456, DIM, 22, 'center', false, 200);
    if (S.jar === 'bench' && !a) TX(c, 1, Tz('集氣瓶', 'Gas jar'), JX_UP, 456, DIM, 22, 'center', false, 140);
    if (S.mn && !a) TX(c, 1, Tz('二氧化錳', 'MnO₂'), FX + 112, 412, WHITE, 22, 'left', false, 150);
    if (S.funnel && !a) {
      TX(c, 1, Tz('薊頭漏斗', 'Thistle funnel'), FX - 46, CT + 4, WHITE, 22, 'right', false, 150);
      if (surf != null) {
        const ty = tipOf(S.funnel), sealed = !isLeak(S), col = sealed ? YEL : CORAL;
        c.save(); c.setLineDash([5, 4]); c.strokeStyle = col; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(FX - 18, ty); c.lineTo(FX + 18, ty); c.stroke(); c.setLineDash([]);
        c.lineWidth = 2; c.beginPath(); c.moveTo(96, 252); c.lineTo(FX - 12, ty - 3); c.stroke(); c.restore();
        TX(c, 1, sealed ? Tz('管口在液面下', 'Tip in liquid') : Tz('管口在液面上', 'Tip above liquid'), 8, 236, col, 22, 'left', false, 170);
      }
    }
    if (S.rate >= RATE * 0.5 && S.tube && S.f > 0.25 && !S.leakNow && !S.openNow && S.jar !== 'col') {
      TX(c, 1, Tz('裝置內的空氣', 'Air from the setup'), TIP.x - 10, TR.surf - 58, CORAL, 22, 'center', false, 230);
      W5.arrow(c, TIP.x - 10, TR.surf - 42, TIP.x - 2, TR.surf - 8, CORAL, 3, 10);
    }
    if (S.tested && J) {
      const g = grade(purity(S));
      const s = g === 'good' ? [Tz('燒得很旺！', 'Blazing!'), YEL] : g === 'mid' ? [Tz('只亮一點', 'A bit brighter'), YEL] : [Tz('暗紅火星', 'Dull red glow'), CORAL];
      PL(c, 1, s[0], JX_UP - 30, 150, s[1], 22, 'center', 200);
    }
  }

  /* 頁面通用 canvas 樣式（max-width:750px、邊框、外距）會把實驗台畫布縮小，這裡只對 #lab-o2 還原 */
  if (!document.getElementById('lab-o2-fix-css')) {
    const st = document.createElement('style'); st.id = 'lab-o2-fix-css';
    st.textContent = '#lab-o2 canvas{max-width:none;margin:0;border:0;border-radius:0;box-shadow:none;background:#0d201a}';
    document.head.appendChild(st);
  }

  /* ── 匯出給老師講解 ── */
  window.C4O2Lab = {
    reset() { Object.assign(api.S, init()); api.request(); },
    demo() { Object.assign(api.S, init()); api.S.demo = { i: 0, w: 0 }; api.request(); },
    busy() { return !!api.S.demo; }
  };

  /* ── 頁面接線：只在 tab2 啟動；切語言重畫；放在隨堂練習之前 ── */
  function onTab() { const t = document.getElementById('tab2'); return !!(t && t.classList.contains('active')); }
  function sync() { if (onTab()) api.activate(); else api.deactivate(); }
  function place() {
    const tab = document.getElementById('tab2'), d = document.getElementById('lab-o2');
    if (!tab || !d) return;
    const q = tab.querySelector(':scope > .quiz-block');
    if (q) { if (d.nextElementSibling !== q) tab.insertBefore(d, q); }
    else if (d.parentElement !== tab || tab.lastElementChild !== d) tab.appendChild(d);
  }
  function wire() {
    const sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__o2Lab) {
      const g = function () { const r = sw.apply(this, arguments); try { sync(); place(); } catch (_) {} return r; };
      g.__o2Lab = true; Object.keys(sw).forEach(k => { g[k] = sw[k]; }); window.switchTab = g;
    }
    const sl = window.setLang;
    if (typeof sl === 'function' && !sl.__o2Lab) {
      const g = function () { const r = sl.apply(this, arguments); try { api.relang(); } catch (_) {} return r; };
      g.__o2Lab = true; window.setLang = g;
    }
    place(); sync();
  }
  if (document.readyState === 'complete') wire(); else window.addEventListener('load', wire);
  window.addEventListener('load', () => { setTimeout(place, 400); setTimeout(place, 1500); });
})();
