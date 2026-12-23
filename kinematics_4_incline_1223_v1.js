/* kinematics_4 ｜ k4incline 斜面滾球（5 步）：1 球從靜止滾下　2 每秒記一次位置　3 位移 1:3:5:7:9　4 v-t 圖的斜直線　5 面積就是位移
   a＝2 m/s²：x＝t²（m）、v＝2t（m/s），畫面 1 秒＝真實 1 秒；斜面 25 m＝500 px（MPX px／m）。斜面角度為示意。
   第 5 步填的是斜線下方的梯形（第一塊是三角形），面積＝(前後速度相加)×1÷2。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, clamp01 = W5.clamp01;
  const ANG = 12.5 * Math.PI / 180, CO = Math.cos(ANG), SI = Math.sin(ANG), MPX = 20, RX = 58, RY = 160, R = 15, T0 = 0.6;
  const GX = 646, GY = 428, X = t => GX + t * 52, Y = v => GY - v * 26;
  const SEG = ['#5fb0ff', '#2f86e0', '#5fb0ff', '#2f86e0', '#5fb0ff'];
  const pt = (m, up) => [RX + m * MPX * CO + (up || 0) * SI, RY + m * MPX * SI - (up || 0) * CO];   /* 斜面上 m 公尺處，離面 up px */
  const now = s => Math.min(5, Math.max(0, s.u - T0));

  function scene(c, t, o) {
    o = o || {};
    c.fillStyle = '#234a3d'; c.fillRect(0, 312, 584, 9);
    K4.plank(c, RX - 32 * CO, RY - 32 * SI, ANG, 556, { gy: 312, px: 2 });
    if (o.seg) for (let i = 0; i < 5; i++) {
      const a = Math.min(t, i + 1); if (a <= i) break;
      const p = pt(i * i, 0), q = pt(a * a, 0); c.save(); c.lineCap = 'butt'; c.strokeStyle = SEG[i]; c.lineWidth = 8; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.restore();
      if (t >= i + 1) { const m = pt((i * i + (i + 1) * (i + 1)) / 2, -36); T(c, 1, (2 * i + 1) + ' m', m[0] + [-6, 6, 0, 0, 0][i], m[1], C.x, 22); }
    }
    if (o.marks) for (let k = 0; k <= 5 && k <= t + 1e-6; k++) {
      const p = pt(k * k, 0), q = pt(k * k, -17);
      if (k * k !== t * t) A(c, 0.42, () => { const b = pt(k * k, R); W5.ball(c, b[0], b[1], R, C.cord); });
      line(c, [p, q], C.white, 3);
      if (!o.seg) { const m = pt(k * k, -36); T(c, 1, k * k + (k > 1 ? ' m' : ''), m[0], m[1], C.x, 22); }
      const h = pt(k * k, 48); T(c, 1, k + (k > 1 ? ' s' : ''), h[0], h[1], C.white, 22);
    }
    const b = pt(t * t, R); K4.ball(c, b[0], b[1], R, t * t * MPX / R);
    if (o.vel && t > 0.15) { const l = t * 2 * 9, p = pt(t * t, 52), x0 = Math.min(p[0], 565 - l); W5.arrow(c, x0, p[1] + (x0 - p[0]) * SI / CO, x0 + l * CO, p[1] + (x0 - p[0]) * SI / CO + l * SI, C.v, 6, 16); }
  }

  function graph(c, t, o) {
    o = o || {};
    if (o.area) for (let i = 0; i < 5; i++) {
      const e = Math.min(t, i + 1); if (e <= i) break;
      c.fillStyle = W5.rgba(SEG[i], 0.62); c.beginPath(); c.moveTo(X(i), GY); c.lineTo(X(i), Y(2 * i)); c.lineTo(X(e), Y(2 * e)); c.lineTo(X(e), GY); c.closePath(); c.fill();
      if (e === i + 1) line(c, [[X(e), GY], [X(e), Y(2 * e)]], '#cfe6ff', 2);
    }
    K4.axes(c, { x0: GX, y0: GY, w: 294, h: 288, X, Y, xt: [0, 1, 2, 3, 4, 5], yt: [2, 4, 6, 8, 10], xf: String, sz: 22, yl: 'v (m/s)', ylx: GX - 36, yc: C.v, xl: 't (s)', xlx: 948, xly: GY + 44 });
    if (t > 0) line(c, [[X(0), Y(0)], [X(t), Y(2 * t)]], C.v, 5);
    if (o.pts) for (let k = 0; k <= 5 && k <= t + 1e-6; k++) W5.ball(c, X(k), Y(2 * k), 7.5, C.v);
    W5.ball(c, X(t), Y(2 * t), 8, C.v);
    if (o.area) for (let i = 0; i < 5 && i + 1 <= t; i++) T(c, 1, String(2 * i + 1), X(i) + (i ? 26 : 35), i ? GY - (2 * i + 1) * 13 : GY - 13, C.white, i ? 26 : 22);
  }

  /* 左下小表：rows [[表頭, 色, [6 格]]]，show(k,row) 是否顯示 */
  function grid(c, y, rows) {
    const x0 = 20, hw = 120, cw = 72, rh = 44;
    c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, x0, y, hw + 6 * cw, rh * rows.length, 8); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.32)'; c.lineWidth = 1.6; c.stroke();
    rows.forEach((r, i) => {
      if (i) line(c, [[x0, y + i * rh], [x0 + hw + 6 * cw, y + i * rh]], 'rgba(246,243,234,0.25)', 1.5);
      T(c, 1, r[0], x0 + 10, y + rh * (i + 0.5), r[1], 22, 'left');
      r[2].forEach((v, k) => { if (v !== '') T(c, 1, v, x0 + hw + cw * (k + 0.5 - (r[3] || 0)), y + rh * (i + 0.5), r[1], 24); });
    });
  }

  function step1(c, s) {
    const t = now(s); scene(c, t, { vel: true }); graph(c, t);
    T(c, 1, L('緩斜面（角度為示意）', 'Gentle slope (not to scale)'), 24, 52, C.white, 22, 'left');
    P(c, 1, L('從靜止開始放手', 'Released from rest'), 160, 372, C.white, 24);
    P(c, 1, 't = ' + t.toFixed(1) + ' s', 396, 372, C.key, 26);
    P(c, 1, 'v = ' + (2 * t).toFixed(1) + ' m/s', 396, 428, C.v, 26);
    K4.cap(c, fin(s.u, 5.9, 0.6), L('球越滾越快，速度穩定增加', 'The ball speeds up at a steady rate'));
  }
  function step2(c, s) {
    const t = now(s), on = (k, v) => (k <= t + 1e-6 ? String(v) : ''); scene(c, t, { marks: true }); graph(c, t, { pts: true });
    T(c, 1, L('每隔 1 秒，記下球的位置', 'Mark the ball every 1 second'), 24, 52, C.key, 24, 'left');
    grid(c, 360, [[L('時間 (s)', 'Time (s)'), C.white, [0, 1, 2, 3, 4, 5].map(k => on(k, k))], [L('位置 (m)', 'Pos. (m)'), C.x, [0, 1, 2, 3, 4, 5].map(k => on(k, k * k))]]);
    K4.cap(c, fin(s.u, 5.9, 0.6), L('時間一樣，相鄰位置卻離得越來越遠', 'Equal times, yet positions get farther apart'));
  }
  function step3(c, s) {
    const t = now(s); scene(c, t, { marks: true, seg: true }); graph(c, t, { pts: true });
    T(c, 1, L('相鄰兩個位置相減＝這 1 秒的位移', 'Subtract positions = displacement'), 24, 52, C.key, 24, 'left');
    grid(c, 352, [[L('位置 (m)', 'Pos. (m)'), C.white, [0, 1, 4, 9, 16, 25].map((v, k) => (k <= t + 1e-6 ? String(v) : ''))], [L('位移 (m)', 'Displ. (m)'), C.x, [0, 1, 2, 3, 4].map(k => (t >= k + 1 ? String(2 * k + 1) : '')), -0.5]]);
    K4.cap(c, fin(s.u, 5.9, 0.6), L('每 1 秒的位移比＝1：3：5：7：9', 'Displacement each second = 1 : 3 : 5 : 7 : 9'), C.x);
  }
  function step4(c, s) {
    const t = now(s); scene(c, t, { marks: true }); graph(c, t, { pts: true });
    T(c, 1, L('每秒末的速度，畫成 v-t 圖', 'Plot the speed at each second'), 24, 52, C.key, 24, 'left');
    grid(c, 352, [[L('時間 (s)', 'Time (s)'), C.white, [0, 1, 2, 3, 4, 5].map(k => (k <= t + 1e-6 ? String(k) : ''))], ['v (m/s)', C.v, [0, 1, 2, 3, 4, 5].map(k => (k <= t + 1e-6 ? String(2 * k) : ''))]]);
    for (let k = 0; k < 5; k++) { const a = fin(s.u, 5.7, 0.4); A(c, a, () => { line(c, [[X(k), Y(2 * k)], [X(k + 1), Y(2 * k)], [X(k + 1), Y(2 * k + 2)]], C.a, 3, [6, 5]); }); }
    T(c, fin(s.u, 5.7, 0.4), '+2', X(4) + 26, Y(8) + 18, C.a, 22);
    T(c, fin(s.u, 5.7, 0.4), '+2', X(3) + 26, Y(6) + 18, C.a, 22);
    T(c, fin(s.u, 5.7, 0.4), '+2', X(1) + 26, Y(2) + 18, C.a, 22);
    T(c, fin(s.u, 5.7, 0.4), '+2', X(2) + 26, Y(4) + 18, C.a, 22);
    K4.cap(c, fin(s.u, 6.2, 0.6), L('每 1 秒都多 2 m/s：斜率＝加速度 2 m/s²', '+2 m/s every second: slope = a = 2 m/s²'), C.a);
  }
  function step5(c, s) {
    const u = s.u, t = now(s); scene(c, t, { marks: true, seg: true }); graph(c, t, { pts: true, area: true });
    T(c, 1, L('斜線下方的面積，一秒一塊', 'Area under the line, second by second'), 24, 52, C.key, 24, 'left');
    P(c, t >= 1 ? 1 : 0, L('第 1 秒（三角形）：2×1÷2 ＝ 1 m', '1st s (triangle): 2×1÷2 = 1 m'), 24, 352, C.x, 22, 'left');
    P(c, t >= 2 ? 1 : 0, L('第 2 秒（梯形）：(2＋4)×1÷2 ＝ 3 m', '2nd s (trapezoid): (2+4)×1÷2 = 3 m'), 24, 399, C.x, 22, 'left');
    P(c, fin(u, 5.7, 0.4), L('總面積 1＋3＋5＋7＋9 ＝ 25 m', 'Total: 1+3+5+7+9 = 25 m'), 24, 446, C.key, 22, 'left');
    K4.cap(c, fin(u, 6.3, 0.6), L('v-t 圖每一塊的面積＝那 1 秒的位移', 'Each area on the v-t graph = displacement in that second'), C.key, 507);
  }

  W5.register('k4incline', { canvas: 'cvs-k4incline', steps: [8, 8, 8, 8.5, 9], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
