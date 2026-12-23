/* kinematics_3｜sign：同一台車 加速 0→12 m/s（4 s，a＝+3）→ 等速 4 s（a＝0）→ 煞車 12→0（3 s，a＝−4）。
   動畫 1 秒＝真實 1 秒；位置與速度由 K3.x／K3.v 分段算（全程 24＋48＋18＝90 m），車身放大不照比例。
   第 3 步車停下後，在煞車起點（t＝8 s）留一台半透明的車，讓停格畫面仍看得到 v、a 方向相反。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, T0 = 0.9, X0 = 62, PX = 8.4, RY = 174, VC = K3.VEL, AC = K3.ACC;
  const SEG = [
    { t0: 0, T: 4, v0: 0, a: 3, zh: '加速', en: 'Speeding up', sg: ['斜率為正', 'Slope positive'], num: '12 − 0' },
    { t0: 4, T: 4, v0: 12, a: 0, zh: '等速度', en: 'Constant velocity', sg: ['斜率為零', 'Slope zero'], num: '12 − 12' },
    { t0: 8, T: 3, v0: 12, a: -4, zh: '煞車', en: 'Braking', sg: ['斜率為負', 'Slope negative'], num: '0 − 12' }
  ];
  SEG.reduce((x, g) => { g.x0 = x; g.x1 = x + K3.x(g.v0, g.a, g.T); return g.x1; }, 0);
  const segAt = t => (t < 4 ? SEG[0] : t < 8 ? SEG[1] : SEG[2]);
  const xf = t => { const g = segAt(t); return g.x0 + K3.x(g.v0, g.a, t - g.t0); };
  const vf = t => { const g = segAt(t); return K3.v(g.v0, g.a, t - g.t0); };
  const X = q => X0 + q * PX;
  const sgn = a => (a > 0 ? '+' : '') + K3.num(a);

  /* 車頂上方的速度箭頭（青）與加速度箭頭（黃），同類箭頭同一把尺 */
  function arrows(c, x, v, a, al) {
    K3.withA(c, al, () => {
      const vx = v * 6, ax = a * 16;
      K3.vec(c, x, RY - 48, vx, 0, VC, { lw: 6 });
      K3.T(c, 1, K3.num(v) + ' m/s', x + vx + 10, RY - 48, VC, 22, 'left');
      if (a) { K3.vec(c, x, RY - 78, ax, 0, AC, { lw: 6 }); K3.T(c, 1, sgn(a) + ' m/s²', x + ax + (a > 0 ? 10 : -10), RY - 78, AC, 22, a > 0 ? 'left' : 'right'); }
      else K3.T(c, 1, 'a ＝ 0', x, RY - 78, AC, 22);
    });
  }

  function track(c, s, t) {
    const n = s.n, g = SEG[n - 1], x = X(xf(t)), stop = n === 3 ? K3.fin(s, 3, T0 + 3.1, 0.4) : 0;
    K3.road(c, 0, 960, RY, { h: 16 });
    for (let k = 0; k <= 11; k++) if (t >= k) K3.dot(c, X(xf(k)), RY + 8, K3.RED, { r: 6, pop: k > g.t0 ? (s.u - T0 - (k - g.t0)) / 0.4 : 1 });
    SEG.forEach((q, i) => { if (i < n) K3.gap(c, X(q.x0) + 3, X(q.x1) - 3, RY + 36, L(q.zh, q.en), { a: i < n - 1 ? 0.6 : s.k }); });
    if (stop) { K3.car(c, X(SEG[2].x0), RY, { len: 96, col: K3.RED, dist: SEG[2].x0 * PX, brake: 1, a: 0.45 * stop }); arrows(c, X(SEG[2].x0), 12, -4, stop); }
    K3.car(c, x, RY, { len: 96, col: K3.RED, dist: xf(t) * PX, brake: n === 3 ? s.k * (1 - 0.6 * stop) : 0 });
    arrows(c, x, vf(t), g.a, n === 3 ? 1 - stop : 1);
    K3.T(c, stop, L('停下', 'Stopped'), x, RY - 78, COL.white, 22);
  }

  /* 斜率三角形：底 Δt、高 Δv */
  function tri(c, G, s, i) {
    const g = SEG[i], a = s.n > i + 1 ? 0.65 : K3.fin(s, i + 1, T0 + g.T + 0.2), v1 = K3.v(g.v0, g.a, g.T), t1 = g.t0 + g.T, m = g.t0 + g.T / 2;
    K3.withA(c, a, () => {
      if (!g.a) { K3.T(c, 1, 'Δv＝0', G.X(m), G.Y(12) + 24, AC, 22); return; }
      c.strokeStyle = COL.white; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(G.X(g.t0), G.Y(g.v0)); c.lineTo(G.X(t1), G.Y(g.v0)); c.stroke(); c.setLineDash([]);
      K3.vec(c, G.X(t1), G.Y(g.v0), 0, G.Y(v1) - G.Y(g.v0), AC, { lw: 4 });
      if (g.a > 0) K3.T(c, 1, '+12', G.X(t1) - 8, G.Y(3.6), AC, 22, 'right');
      else K3.T(c, 1, '−12', G.X(t1) - 8, G.Y(9.4), AC, 22, 'right');
      K3.T(c, 1, K3.num(g.T) + ' s', g.a > 0 ? G.X(2.2) : G.X(m), G.Y(g.v0) - (g.a > 0 ? 17 : 16), COL.white, 22);
    });
  }

  function card(c, s, i) {
    const g = SEG[i], x = 676, y = 226 + i * 82, on = s.n === i + 1, f = K3.fin(s, i + 1, T0 + g.T + 0.7), h = K3.fin(s, i + 1, T0 + g.T + 1.2);
    K3.withA(c, s.n > i ? 1 : 0, () => K3.withA(c, on ? s.k : 1, () => {
      K3.panel(c, x, y, 262, 76, { col: on ? AC : null, lw: on ? 3 : 2 });
      K3.T(c, 1, L(g.sg[0], g.sg[1]), x + 14, y + 21, COL.white, 22, 'left');
      const w = K3.T(c, f, '(' + g.num + ') ÷ ' + g.T + ' ＝ ', x + 14, y + 53, COL.white, 22, 'left');
      K3.T(c, h, sgn(g.a), x + 14 + w, y + 53, AC, 28, 'left');
    }));
  }

  W5.register('k3sign', {
    canvas: 'cvs-k3sign', steps: [8, 8, 8],
    draw(c, s) {
      K3.board(c);
      const n = s.n, g = SEG[n - 1], t = g.t0 + K3.run(s, n, T0, g.T);
      track(c, s, t);
      const G = K3.graph(c, { x: 70, y: 442, w: 528, h: 174, tmax: 11, tstep: 1, ymax: 12, ystep: 3, yl: L('速度 v (m/s)', 'Velocity v (m/s)'), xl: 't (s)', xlab: 'end' });
      for (let i = 0; i < n; i++) tri(c, G, s, i);
      SEG.forEach((q, i) => { if (i < n) K3.plot(c, G, vf, q.t0, Math.min(t, q.t0 + q.T), VC, { lw: 6 }); });
      K3.pt(c, G, t, vf(t), K3.RED);
      for (let i = 0; i < n; i++) card(c, s, i);
      K3.clock(c, 826, 42, t, { max: 11 });
      K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left');
      K3.title(c, 1, [L('踩油門：線往上', 'Throttle: the line goes up'), L('定速：線是水平的', 'Cruising: the line is flat'), L('踩煞車：線往下', 'Braking: the line goes down')][n - 1]);
      const C = [[6.4, '斜率為正 → a ＝ +3 m/s²，和前進方向相同', 'Positive slope → a = +3 m/s², same way as motion'], [6.4, '斜率為零 → a ＝ 0，速度不變', 'Zero slope → a = 0, velocity stays the same'],
        [5.6, '斜率為負 → a ＝ −4 m/s²，和前進方向相反', 'Negative slope → a = −4 m/s², opposite to motion']][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), L(C[1], C[2]), COL.yellow, 508);
    }
  });
})();
