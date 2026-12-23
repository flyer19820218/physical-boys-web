/* kinematics_4 ｜ k4angle 斜面角度與加速度（4 步）：1 緩坡 30°　2 陡坡 53°　3 直立 90°　4 比一比加速度
   光滑斜面上的滑車（忽略摩擦與輪子轉動），取 g＝10 m/s²：a＝10·sinθ＝5、8、10 m/s²。
   三個斜面都代表 5 m；全課同一慢放倍率 SLOW（畫面 SLOW 秒＝真實 1 秒）；位置 s＝½at²。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4;
  const SLOW = 3.6, T0 = 0.8, D = 5;
  const Q = [
    { th: Math.PI / 6, a: 5, deg: '30°', col: '#46b8c8', nm: ['緩坡 30°', 'Gentle 30°'] },
    { th: Math.asin(0.8), a: 8, deg: '53°', col: '#f0a04b', nm: ['陡坡 53°', 'Steep 53°'] },
    { th: Math.PI / 2, a: 10, deg: '90°', col: '#e87fb0', nm: ['直立 90°', 'Vertical 90°'] }
  ];
  Q.forEach(q => { q.tf = Math.sqrt(2 * D / q.a); });
  const real = u => Math.max(0, (u - T0) / SLOW);

  /* 一座斜面：(xb,yb)＝斜面底端，pm＝px／m，s＝車的大小 */
  function rampScene(c, q, xb, yb, pm, s, t, o) {
    o = o || {};
    const carL = 132 * s, len = D * pm + carL + 14, co = Math.cos(q.th), si = Math.sin(q.th), x0 = xb - len * co, y0 = yb - len * si;
    const tt = Math.min(t, q.tf), d = 0.5 * q.a * tt * tt * pm, v = t < q.tf ? q.a * tt : 0, up = q.a === 10 ? 7 : 0;
    const at = (m, h) => [x0 + m * co + h * si, y0 + m * si - h * co];
    K4.plank(c, x0, y0, q.th, len, { gy: q.a === 10 ? 0 : yb, px: 6 });
    c.fillStyle = '#315d4e'; c.fillRect(o.gx0, yb, o.gx1 - o.gx0, 11); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(o.gx0, yb, o.gx1 - o.gx0, 2);
    if (q.a === 10) { c.fillStyle = '#4b5f6d'; W5.rr(c, xb - 30, yb - 11, 34, 13, 3); c.fill(); }
    else { c.save(); c.translate(...at(len - 9, 0)); c.rotate(q.th); c.fillStyle = '#b4473a'; W5.rr(c, 0, -22 * s / 0.6, 9, 22 * s / 0.6, 2); c.fill(); c.restore(); }
    /* 5 m 標示（車尾起點 → 車尾終點），斜坡畫在車子上方，直立時畫在板子左側 */
    const k = q.a === 10 ? 30 : -(o.off || 90), p = at(0, -k), r = at(D * pm, -k);
    K4.span(c, p[0], p[1], r[0], r[1], C.x, 3);
    const m = at(D * pm / 2, -k - 24 * Math.sign(k)); T(c, 1, '5 m', m[0], m[1], C.x, 22);
    /* 角度 */
    if (q.a !== 10) { const R = o.arc || 74; c.save(); c.strokeStyle = C.key; c.lineWidth = 3; c.beginPath(); c.arc(xb, yb, R, Math.PI, Math.PI + q.th); c.stroke(); c.restore(); T(c, 1, q.deg, xb - (R + 34) * Math.cos(q.th / 2), yb - (R + 34) * Math.sin(q.th / 2) + 4, C.key, 24); }
    else { line(c, [[xb - 13, yb - 26], [xb - 39, yb - 26], [xb - 39, yb]], C.key, 3); T(c, 1, q.deg, xb - 68, yb - 24, C.key, 24); }
    const b = at(d, up); K4.cart(c, b[0], b[1], { s, ang: q.th, dist: 0, col: q.col, shadow: false });
    if (v > 1.8) { const l = v * (o.vk || 9), h = 64 * s + 20, f = at(d + carL / 2 - l / 2, up + h), g = at(d + carL / 2 + l / 2, up + h); W5.arrow(c, f[0], f[1], g[0], g[1], C.v, 5, 15); }
    return { v: q.a * tt, tt };
  }

  const GX = 620, GY = 358, X = t => GX + t * 190, Y = v => GY - v * 21;
  function single(c, s) {
    const n = s.n, q = Q[n - 1], u = s.u, t = real(u);
    T(c, 1, L('取 g ＝ 10 m/s²，忽略摩擦（慢動作）', 'g = 10 m/s², no friction (slow motion)'), 20, 34, C.white, 22, 'left');
    const r = rampScene(c, q, [450, 390, 200][n - 1], 450, 56, 0.6, t, { gx0: 20, gx1: 540 });
    if (n === 3) { T(c, 1, L('直直落下', 'Straight down:'), 330, 200, C.white, 24, 'left'); T(c, 1, L('＝自由落體', 'free fall'), 330, 236, C.white, 24, 'left'); }
    P(c, 1, L(q.nm[0] + '：a ＝ ' + q.a + ' m/s²', q.nm[1] + ': a = ' + q.a + ' m/s²'), 752, 56, C.a, 26);
    K4.axes(c, { x0: GX, y0: GY, w: 318, h: 234, X, Y, xt: [0, 0.5, 1, 1.5], yt: [5, 8, 10], xf: String, sz: 22, yl: 'v (m/s)', ylx: GX - 40, yc: C.v, xl: 't (s)', xlx: 948, xly: GY + 46 });
    for (let i = 0; i < n; i++) {
      const p = Q[i], e = i === n - 1 ? r.tt : p.tf;
      A(c, i === n - 1 ? 1 : 0.5, () => line(c, [[X(0), Y(0)], [X(e), Y(p.a * e)]], i === n - 1 ? C.v : p.col, i === n - 1 ? 5 : 3.5));
      const a = i === n - 1 ? fin(u, T0 + p.tf * SLOW, 0.4) : 1;
      T(c, a, p.deg, X(p.tf) + [22, 28, 0][i], Y(p.a * p.tf) - [16, 6, 20][i], i === n - 1 ? C.v : p.col, 22);
    }
    W5.ball(c, X(r.tt), Y(r.v), 8, C.v);
    if (r.tt >= 1) { A(c, fin(t, 1, 0.1), () => line(c, [[X(1), GY], [X(1), Y(q.a)], [X(0), Y(q.a)]], C.key, 2.5, [7, 6])); }
    P(c, 1, 't ＝ ' + r.tt.toFixed(2) + ' s', 676, 452, C.white, 24);
    P(c, 1, 'v ＝ ' + r.v.toFixed(1) + ' m/s', 850, 452, C.v, 24);
    const cap = [['每 1 秒，速度多 5 m/s', 'Gains 5 m/s every second'], ['坡變陡，每 1 秒速度多 8 m/s', 'Steeper: gains 8 m/s every second'], ['直立時最大：每 1 秒速度多 10 m/s', 'Vertical is the most: gains 10 m/s every second']][n - 1];
    K4.cap(c, fin(u, 6.1, 0.6), L(...cap), C.a, 508);
  }

  function step4(c, s) {
    const u = s.u, t = real(u);
    T(c, 1, L('同時出發、斜面一樣長（慢動作）', 'Same start, same length (slow motion)'), 20, 34, C.white, 22, 'left');
    T(c, 1, L('取 g ＝ 10 m/s²，忽略摩擦', 'g = 10 m/s², no friction'), 20, 68, C.white, 22, 'left');
    T(c, 1, L('補充：a ＝ g sinθ', 'Extra: a = g sinθ'), 20, 104, K4.C.dim, 22, 'left');
    P(c, 1, 't ＝ ' + Math.min(t, Q[0].tf).toFixed(2) + ' s', 860, 40, C.key, 24);
    [[262, 160], [560, 490], [790, 810]].forEach((g, i) => {
      const q = Q[i], cx = g[1];
      rampScene(c, q, g[0], 336, 36, 0.42, t, { gx0: cx - 140, gx1: cx + 140, off: 68, arc: 46, vk: 6 });
      T(c, 1, L(...q.nm), cx, 368, C.white, 24);
      P(c, fin(u, 0.5, 0.5), 'a ＝ ' + q.a + ' m/s²', cx, 405, C.a, 24);
      T(c, fin(u, T0 + SLOW, 0.4), L('1 秒後 v ＝ ' + q.a + ' m/s', 'after 1 s: v = ' + q.a + ' m/s'), cx, 442, C.v, 24);
      T(c, fin(u, T0 + q.tf * SLOW, 0.4), L('到底約 ' + q.tf.toFixed(2) + ' s', 'reaches end: ' + q.tf.toFixed(2) + ' s'), cx, 473, C.white, 22);
    });
    K4.cap(c, fin(u, 6.6, 0.6), L('坡越陡，加速度越大；直立時最大，等於 g', 'Steeper slope, larger a; at 90° it equals g'), C.a, 512);
  }

  W5.register('k4angle', { canvas: 'cvs-k4angle', steps: [8, 8, 8, 9], draw(c, s) { (s.n < 4 ? single : step4)(c, s); } });
})();
