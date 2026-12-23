/* ==================================================================
   kinematics_2_area_1223_v1.js ｜ v-t 圖與時間軸圍的面積＝位移（area）
   4 步：1 讀 v-t 圖　2 10～20 秒面積隨時間刷出來、車同步走　3 底 × 高＝100 m　4 軸下方算負（另一個小例子）
   依賴：W5 → M3 → K2 → AnimBar。面積、車（人）的位置、讀數都由同一個 t 算出。
   顏色：v 線 珊瑚｜面積（正）黃｜面積（負）粉紅｜位移 青
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, NEG = '#f472b6';
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [12, 14, 12, 17], STARTS = [0, 12, 26, 38], TOTAL = 55;
  const VT = [[0, 0], [10, 10], [20, 10], [30, 20]], V2 = [[0, 4], [4, 0], [6, -2]];      /* V2：4 秒時停下、之後往回走 */
  if (window.M3) M3.preload(['running']);

  function panel(c, x, y, w, h, col) {
    c.fillStyle = '#17332a'; W5.rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = col ? W5.rgba(col, 0.6) : 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
  }
  function dbl(c, x0, y0, x1, y1, col) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; W5.arrow(c, mx, my, x0, y0, col, 4, 14); W5.arrow(c, mx, my, x1, y1, col, 4, 14); }
  /* 折線與時間軸所夾面積：每一段、每個正負號各畫成一整塊（沒有細條紋） */
  function fill(c, m, pts, t0, t1, o) {
    if (t1 <= t0) return;
    const ts = [t0]; pts.forEach(p => { if (p[0] > t0 && p[0] < t1) ts.push(p[0]); }); ts.push(t1);
    [[1, o.color], [-1, o.neg]].forEach(([k, col]) => {
      if (!col) return;
      c.fillStyle = W5.rgba(col, 0.42); c.beginPath(); c.moveTo(m.X(t0), m.Y(0));
      ts.forEach(t => { const v = K2.at(pts, t); c.lineTo(m.X(t), m.Y(k > 0 ? Math.max(0, v) : Math.min(0, v))); });
      c.lineTo(m.X(t1), m.Y(0)); c.closePath(); c.fill();
    });
  }
  function vtAxes(c, box, a) {
    T(c, L('時間 t (s)', 'Time t (s)'), box.x + box.w - 8, box.y + box.h - 20, { align: 'right', size: 22, a });
    return K2.axes(c, box, { xmax: 30, ymax: 20, xt: [10, 20, 30], yt: [0, 10, 20], a, ylab: L('速度 v (m/s)', 'Velocity v (m/s)') });
  }

  /* 步驟 1：線隨時間畫出來，三段各配一張說明卡 */
  function read(c, s) {
    const u = s.u, t = 30 * seg(u, 1, 7), m = vtAxes(c, { x: 92, y: 84, w: 430, h: 390 }, s.k);
    if (u > 1) K2.plot(c, m, VT, { color: C.v, to: t });
    T(c, L('一段一段看', 'Read it part by part'), 752, 92, { size: 30, a: fin(u, 0.4) });
    [[L('0～10 秒', '0–10 s'), L('越來越快', 'speeding up')], [L('10～20 秒', '10–20 s'), L('速度不變', 'steady')], [L('20～30 秒', '20–30 s'), L('又越來越快', 'speeding up')]].forEach((w, i) => K2.withA(c, fin(u, 1.6 + i * 2), () => {
      const y = 134 + i * 84; panel(c, 576, y, 344, 70, C.v);
      T(c, w[0], 594, y + 36, { align: 'left', color: C.muted }); T(c, w[1], 902, y + 36, { align: 'right', size: 26 });
    }));
    T(c, L('中間 10 秒走多遠？', 'How far in the middle?'), 748, 440, { size: L(34, 28), color: C.key, a: fin(u, 8.2) });
  }

  /* 步驟 2：t 從 10 走到 20，面積刷出來，車在下方同步往前 */
  function shade(c, s) {
    const u = s.u, t = 10 + 10 * seg(u, 1.6, 9.6), d = 10 * (t - 10), m = vtAxes(c, { x: 92, y: 84, w: 500, h: 250 }, 1), X = q => 110 + 7.4 * q;
    fill(c, m, VT, 10, t, { color: C.key });
    K2.plot(c, m, VT, { color: C.v, dot: false });
    if (u > 1) K2.withA(c, fin(u, 1), () => {
      c.strokeStyle = C.key; c.lineWidth = 4; c.beginPath(); c.moveTo(m.X(t), m.Y(0)); c.lineTo(m.X(t), m.Y(10)); c.stroke();
      c.fillStyle = C.v; c.beginPath(); c.arc(m.X(t), m.Y(10), 8, 0, Math.PI * 2); c.fill();
    });
    K2.withA(c, s.k, () => {
      panel(c, 640, 84, 280, 76); T(c, L('時間', 'Time'), 660, 123, { align: 'left', color: C.muted }); T(c, t.toFixed(1) + ' s', 900, 123, { align: 'right', size: 32 });
      panel(c, 640, 176, 280, 76, C.x); T(c, L('走了', 'Moved'), 660, 215, { align: 'left', color: C.muted }); T(c, Math.round(d) + ' m', 900, 215, { align: 'right', size: 36, color: C.x });
      K2.road(c, 434, { x0: 40, x1: 920 });
      if (d > 0) { c.strokeStyle = C.x; c.lineWidth = 6; c.beginPath(); c.moveTo(X(0), 441); c.lineTo(X(d), 441); c.stroke(); }
      [0, 20, 40, 60, 80, 100].forEach(q => { c.strokeStyle = C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(X(q), 434); c.lineTo(X(q), 450); c.stroke(); T(c, q + ' m', X(q), 467, { size: 22, color: C.muted }); });
      K2.car(c, X(d), 434, { color: C.a, sc: 0.9 });
    });
    T(c, L('面積多一塊', 'More area,'), 780, 286, { size: 28, color: C.key, a: fin(u, 3) });
    T(c, L('車就多走一段', 'more distance'), 780, 324, { size: 28, color: C.key, a: fin(u, 3) });
    T(c, L('著色的面積，就是這 10 秒的位移', 'Shaded area = displacement in these 10 s'), 480, 512, { size: 30, color: C.key, a: fin(u, 10) });
  }

  /* 步驟 3：標出底和高，相乘 */
  function mult(c, s) {
    const u = s.u, m = vtAxes(c, { x: 92, y: 84, w: 430, h: 350 }, 1);
    fill(c, m, VT, 10, 20, { color: C.key }); K2.plot(c, m, VT, { color: C.v, dot: false });
    K2.withA(c, fin(u, 0.8), () => { dbl(c, m.X(10), 480, m.X(20), 480, C.white); T(c, L('底 10 s', 'base 10 s'), m.X(15), 510, { size: 26 }); });
    K2.withA(c, fin(u, 2), () => { dbl(c, m.X(10) + 14, m.Y(0) - 3, m.X(10) + 14, m.Y(10) + 3, C.v); T(c, L('高', 'height'), m.X(10) + 30, m.Y(5) - 17, { align: 'left', size: 26 }); T(c, '10 m/s', m.X(10) + 30, m.Y(5) + 17, { align: 'left', size: 26 }); });
    T(c, L('長方形面積＝底 × 高', 'Area = base × height'), 746, 124, { size: L(30, 28), a: fin(u, 3.4) });
    K2.withA(c, fin(u, 4.4), () => { panel(c, 576, 166, 344, 170, C.key); T(c, '10 s × 10 m/s', 748, 212, { size: 34 }); });
    T(c, '= 100 m', 748, 284, { size: 48, color: C.key, a: fin(u, 5.6) });
    T(c, L('這 10 秒的位移是 100 m', 'Displacement: 100 m'), 748, 388, { size: L(28, 28), color: C.x, a: fin(u, 6.8) });
    T(c, L('秒 × 每秒幾公尺＝公尺', 's × m/s = m'), 748, 436, { size: 26, color: C.muted, a: fin(u, 7.8) });
  }

  /* 步驟 4：小例子 v 由 4 降到 0 再到 −2；位置 x＝4t − t²／2，往前 8 m、往回 2 m */
  function sign(c, s) {
    const u = s.u, t = 4 * seg(u, 1.4, 5.8) + 2 * seg(u, 7, 9.6), x = 4 * t - t * t / 2, back = u > 6.4, X = q => 110 + 92 * q, G = 438;
    const box = { x: 92, y: 82, w: 440, h: 222 };
    K2.withA(c, s.k, () => {
      const m = K2.axes(c, box, { xmax: 6, ymin: -2, ymax: 4, yt: [-2, 0, 2, 4], ylab: L('速度 v (m/s)', 'Velocity v (m/s)') });
      T(c, L('時間 t (s)', 'Time t (s)'), box.x + box.w, m.Y(0) - 20, { align: 'right', size: 22 });
      fill(c, m, V2, 0, t, { color: C.key, neg: NEG }); K2.plot(c, m, V2, { color: C.v, to: t });
      [2, 4, 6].forEach(q => T(c, String(q), m.X(q) + (q === 6 ? 16 : 0), m.Y(0) + 20, { size: 22, color: C.muted }));
      T(c, '+', m.X(1.1), m.Y(1.2), { size: 44, color: C.key, a: fin(u, 3.6) }); T(c, '−', m.X(5.55), m.Y(-0.72), { size: 40, color: C.white, a: fin(u, 9.2) });
      K2.road(c, G, { x0: 40, x1: 920 });
      for (let q = 0; q <= 8; q++) { c.strokeStyle = C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(X(q), G); c.lineTo(X(q), G + 15); c.stroke(); T(c, q + ' m', X(q), G + 32, { size: 22, color: C.muted }); }
      c.lineWidth = 6; c.strokeStyle = C.key; c.beginPath(); c.moveTo(X(0), G + 4); c.lineTo(X(Math.min(8, t < 4 ? x : 8)), G + 4); c.stroke();
      if (t > 4) { c.strokeStyle = NEG; c.beginPath(); c.moveTo(X(8), G + 11); c.lineTo(X(x), G + 11); c.stroke(); }
      K2.walker(c, X(x), G, { sc: 0.3, flip: back, phase: (t < 4 ? x : 16 - x) * 3.14 });
    });
    const row = (y, a, w, v, col) => K2.withA(c, fin(u, a), () => { panel(c, 576, y, 344, 58, col); T(c, w, 594, y + 30, { align: 'left', size: L(24, 22) }); T(c, v, 902, y + 30, { align: 'right', size: 30, color: col }); });
    row(66, 6, L('軸上方：往前走', 'Above: forward'), '+8 m', C.key);
    row(134, 9.8, L('軸下方：往回走', 'Below: backward'), '−2 m', NEG);
    row(202, 11, L('位移：8 − 2', 'Sum: 8 − 2'), '6 m', C.x);
    T(c, L('面積帶正負號相加，才是位移', 'Add areas with their signs to get displacement'), 480, 512, { size: L(32, 30), color: C.key, a: fin(u, 12) });
  }

  W5.register('area', {
    canvas: 'cvs-area', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) read(c, s); else if (s.n === 2) shade(c, s); else if (s.n === 3) mult(c, s); else sign(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
