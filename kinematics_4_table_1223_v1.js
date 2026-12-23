/* kinematics_4 ｜ k4table 位置表算加速度（4 步）：1 算每秒位移　2 算平均速度　3 放到中間時刻　4 算出加速度
   x＝0.2t²（m）、v＝0.4t（m/s）。表格的欄位和下方 v-t 圖橫軸對齊：X(t) 同時是表格第 t 秒那一欄的中心，
   每秒的位移、平均速度寫在兩個時刻中間，加速度寫在兩個中間時刻之間。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, clamp01 = W5.clamp01;
  const POS = ['0', '0.2', '0.8', '1.8', '3.2', '5.0'], DX = ['0.2', '0.6', '1.0', '1.4', '1.8'], MID = ['0.5', '1.5', '2.5', '3.5', '4.5'];
  const TX = 24, TY = 18, HW = 276, CW = 106, RH = 38, X = t => TX + HW + CW * (t + 0.5), GY = 474, Y = v => GY - v * 84;
  const rowY = r => TY + RH * (r + 0.5);
  const ROWS = [
    ['時間 (s)', 'Time (s)', C.white], ['位置 (m)', 'Position (m)', C.x], ['每秒位移 (m)', 'Displacement (m)', C.x],
    ['平均速度 (m/s)', 'Average velocity (m/s)', C.v], ['中間時刻 (s)', 'Middle time (s)', C.key], ['加速度 (m/s²)', 'Acceleration (m/s²)', C.a]
  ];

  /* show(r,k) 回傳那一格的透明度；hi＝[[列, 中心 t, 色]…] 要框起來的格子 */
  function table(c, show, hi) {
    c.fillStyle = 'rgba(11,26,21,0.75)'; W5.rr(c, TX, TY, HW + 6 * CW, RH * 6, 10); c.fill();
    c.fillStyle = 'rgba(95,176,255,0.10)'; W5.rr(c, TX, TY, HW - 4, RH * 6, 10); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.6; W5.rr(c, TX, TY, HW + 6 * CW, RH * 6, 10); c.stroke();
    for (let r = 1; r < 6; r++) line(c, [[TX, TY + r * RH], [TX + HW + 6 * CW, TY + r * RH]], 'rgba(246,243,234,0.2)', 1.4);
    (hi || []).forEach(h => { W5.rr(c, X(h[1]) - 34, rowY(h[0]) - 16, 68, 32, 8); c.fillStyle = 'rgba(255,224,102,0.16)'; c.fill(); c.strokeStyle = C.key; c.lineWidth = 2.5; c.stroke(); });
    ROWS.forEach((q, r) => {
      const n = r < 2 ? 6 : r < 5 ? 5 : 4;
      T(c, show(r, 0, true), L(q[0], q[1]), TX + 12, rowY(r), q[2], 22, 'left');
      for (let k = 0; k < n; k++) {
        const v = r === 0 ? String(k) : r === 1 ? POS[k] : r < 4 ? DX[k] : r === 4 ? MID[k] : '0.4', t = r < 2 ? k : r < 5 ? k + 0.5 : k + 1;
        T(c, show(r, k), v, X(t), rowY(r), q[2], 24);
      }
    });
  }
  const upTo = (n, a) => (r, k, head) => (r < n ? 1 : r === n ? (head ? 1 : a(k)) : head ? 0.32 : 0);

  function graph(c) {
    K4.axes(c, { x0: X(0), y0: GY, w: 582, h: 192, X, Y, xt: [0, 1, 2, 3, 4, 5], yt: [0.4, 0.8, 1.2, 1.6, 2], xf: String, sz: 22, yc: C.v });
    T(c, 1, 'v (m/s)', X(0) + 16, 278, C.v, 22, 'left');
    T(c, 1, L('時間 (s)', 'Time (s)'), 944, GY + 46, C.white, 22, 'right');
  }
  const bar = (c, k, a) => A(c, a, () => line(c, [[X(k), Y(0.4 * k + 0.2)], [X(k + 1), Y(0.4 * k + 0.2)]], C.v, 5));
  function dots(c, k, a) { A(c, a, () => { W5.ball(c, X(k + 0.5), Y(0.4 * k + 0.2), 9, C.v); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(X(k + 0.5), Y(0.4 * k + 0.2), 9, 0, 7); c.stroke(); }); }
  /* 左下說明：最多幾行，左對齊 */
  function lines(c, arr, y0) { arr.forEach((q, i) => T(c, q[0], q[1], TX, (y0 || 300) + i * 36, q[2] || C.white, q[3] || 24, 'left')); }

  function step1(c, s) {
    const u = s.u, t = 5 * clamp01((u - 0.6) / 5.4), PX = m => 104 + m * 160, y = 428, k = Math.min(4, Math.max(0, Math.ceil(t) - 1)), full = Math.floor(t + 1e-6);
    table(c, upTo(2, i => fin(t, i + 1, 0.35) || (t >= 5 ? 1 : 0)), [[1, k, 0], [1, k + 1, 0], [2, k + 0.5, 0]]);
    K4.table(c, y - 22, y + 14);
    for (let i = 0; i <= 5 && i <= t + 1e-6; i++) { line(c, [[PX(0.2 * i * i), y - 8], [PX(0.2 * i * i), y + 24]], C.white, 3); T(c, 1, i + (i > 1 ? ' s' : ''), PX(0.2 * i * i), y + 40, C.white, 22); }
    for (let i = 0; i < full; i++) {
      const a = 0.2 * i * i, b = 0.2 * (i + 1) * (i + 1);
      K4.brace(c, PX(a) + 2, PX(b) - 2, 358, -1, C.x, 3.5, 14); T(c, 1, DX[i] + (i > 0 ? ' m' : ''), PX((a + b) / 2), 326, C.x, 24);
    }
    const d = 0.2 * t * t * 160; K4.cart(c, 104 + d - 33, y, { s: 0.5, dist: d });
    P(c, 1, L('後一刻位置－前一刻位置：', 'Later position − earlier position: ') + POS[k + 1] + '－' + POS[k] + '＝' + DX[k] + ' m', 480, 282, C.key, 24);
    K4.cap(c, fin(u, 6.4, 0.6), L('每 1 秒走的距離越來越長', 'The cart covers more distance every second'), C.x, 512);
  }

  function step2(c, s) {
    const u = s.u, at = i => fin(u, 0.6 + i * 1, 0.4), k = Math.min(4, Math.max(0, Math.floor((u - 0.6) / 1)));
    table(c, upTo(3, at), [[2, k + 0.5], [3, k + 0.5]]); graph(c);
    for (let i = 0; i < 5; i++) bar(c, i, at(i));
    lines(c, [[1, L('平均速度', 'Average velocity'), C.v], [1, L('＝位移 ÷ 1 s', '= displ. ÷ 1 s'), C.v], [1, DX[k] + ' m ÷ 1 s', C.key], [1, '＝ ' + DX[k] + ' m/s', C.key],
      [fin(u, 6, 0.5), L('每段 1 秒，', 'Each second'), C.white], [fin(u, 6, 0.5), L('有一個平均速度', 'has one average'), C.white]]);
  }

  function step3(c, s) {
    const u = s.u, at = i => fin(u, 0.6 + i * 0.8, 0.4), k = Math.min(4, Math.max(0, Math.floor((u - 0.6) / 0.8)));
    table(c, upTo(4, at), u < 5 ? [[3, k + 0.5], [4, k + 0.5]] : []); graph(c);
    for (let i = 0; i < 5; i++) {
      bar(c, i, 0.38);
      A(c, at(i), () => line(c, [[X(i + 0.5), Y(0.4 * i + 0.2)], [X(i + 0.5), GY]], C.key, 2.5, [6, 6]));
      dots(c, i, at(i));
    }
    const q = K4.seg(u, 5, 6); if (q > 0) line(c, [[X(0), Y(0)], [X(5 * q), Y(2 * q)]], C.v, 4);
    for (let i = 0; i < 5; i++) if (q > 0) dots(c, i, 1);
    lines(c, [[1, L('0～1 s 的中間', 'Middle of 0-1 s'), C.key], [1, L('就是 0.5 s', 'is 0.5 s'), C.key], [fin(u, 5, 0.5), L('等加速度時：', 'If a is constant:'), C.white],
      [fin(u, 5.4, 0.5), L('平均速度', 'average velocity'), C.v], [fin(u, 5.4, 0.5), L('＝中間時刻的', '= velocity at'), C.v], [fin(u, 5.4, 0.5), L('　瞬時速度', '   middle time'), C.v]], 292);
  }

  function step4(c, s) {
    const u = s.u, at = i => fin(u, 0.6 + i * 1.1, 0.4), k = Math.min(3, Math.max(0, Math.floor((u - 0.6) / 1.1)));
    table(c, upTo(5, at), [[3, k + 0.5], [3, k + 1.5], [4, k + 0.5], [4, k + 1.5], [5, k + 1]]); graph(c);
    line(c, [[X(0), Y(0)], [X(5), Y(2)]], C.v, 4);
    for (let i = 0; i < 4; i++) A(c, at(i), () => line(c, [[X(i + 0.5), Y(0.4 * i + 0.2)], [X(i + 1.5), Y(0.4 * i + 0.2)], [X(i + 1.5), Y(0.4 * i + 0.6)]], C.a, 3.5, [7, 6]));
    for (let i = 0; i < 5; i++) dots(c, i, 1);
    T(c, at(k), '+0.4', X(k + 1.5) + 34, Y(0.4 * k + 0.4) + 6, C.a, 22);
    if (k > 0) T(c, at(k), '1 s', X(k + 1), Y(0.4 * k + 0.2) + 17, C.a, 22);
    lines(c, [[1, L('相鄰速度相減', 'Velocity change'), C.white], [1, DX[k + 1] + '－' + DX[k] + '＝0.4 m/s', C.v], [1, L('時間差', 'Time gap'), C.white], [1, MID[k + 1] + '－' + MID[k] + '＝1 s', C.key],
      [1, 'a ＝ 0.4 ÷ 1', C.a]], 288);
    P(c, fin(u, 5.4, 0.5), 'a ＝ 0.4 m/s²', TX, 482, C.a, 26, 'left');
    T(c, fin(u, 5.8, 0.5), L('每段都相同：等加速度', 'Same every time: constant a'), X(1.4), GY + 46, C.a, 24);
  }

  W5.register('k4table', { canvas: 'cvs-k4table', steps: [8.5, 8, 8, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
