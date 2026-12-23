/* kinematics_3｜slope：紅車 a＝4、藍車 a＝2 m/s²，都由靜止起跑 0～5 s。上方跑道（每秒一點）與下方 v-t 圖同步。
   位置 x＝½at²、速度 v＝at 全部由 K3.x／K3.v 算；兩條跑道同一把尺，車身放大不照比例。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, TT = 5, T0 = 0.9, X0 = 70, PX = 15.5, AC = K3.ACC;
  const CARS = [
    { a: 4, col: K3.RED, y: 120, n: 2, cy: 218, zh: '紅車', en: 'Red car' },
    { a: 2, col: K3.BLUE, y: 193, n: 3, cy: 346, zh: '藍車', en: 'Blue car' }
  ];
  const X = q => X0 + q * PX;
  /* 第 1 步兩車一起跑；第 2 步重看紅車、第 3 步重看藍車，另一台停在 5 s 的位置 */
  const clockOf = (s, m) => (s.n === 1 || s.n === m.n ? K3.run(s, s.n, T0, TT) : TT);
  const focus = (s, m) => ((s.n === 2 || s.n === 3) && s.n !== m.n ? 0.38 : 1);

  function lane(c, s, m) {
    const t = clockOf(s, m), x = X(K3.x(0, m.a, t)), live = s.n === 1 || s.n === m.n;
    K3.road(c, 0, 960, m.y, { h: 15 });
    K3.withA(c, focus(s, m), () => {
      for (let k = 0; k <= TT; k++) if (t >= k) K3.dot(c, X(K3.x(0, m.a, k)), m.y + 8, m.col, { r: 6, pop: live ? (s.u - T0 - k) / 0.4 : 1 });
      K3.car(c, x, m.y, { len: 92, col: m.col, dist: x - X0 });
      K3.vec(c, x, m.y - 43, K3.v(0, m.a, t) * 4, 0, K3.VEL, { lw: 6 });
    });
  }

  function stairs(c, G, s, m) {
    if (s.n !== m.n) return;
    const f = k => W5.ease((s.u - T0 - k) / 0.4), v = k => K3.v(0, m.a, k);
    for (let k = 1; k <= TT; k++) K3.T(c, f(k), '+' + m.a, G.X(k) + 7, (G.Y(v(k)) + G.Y(v(k - 1))) / 2 + (m.a > 2 ? 3 : 1), AC, 22, 'left');
    for (let k = 1; k <= TT; k++) K3.withA(c, f(k), () => {
      c.strokeStyle = AC; c.lineWidth = 3; c.beginPath(); c.moveTo(G.X(k - 1), G.Y(v(k - 1))); c.lineTo(G.X(k), G.Y(v(k - 1))); c.lineTo(G.X(k), G.Y(v(k))); c.stroke();
    });
  }

  /* 斜率三角形：共用底 Δt＝5 s，高 Δv＝20 與 10 */
  function triangles(c, G, s) {
    const r = K3.fin(s, 4, 0.8), b = K3.fin(s, 4, 3.8), top = G.X(TT);
    K3.under(c, G, t => K3.v(0, 4, t), 0, TT, K3.RED, 0.2 * r);
    K3.under(c, G, t => K3.v(0, 2, t), 0, TT, K3.BLUE, 0.28 * b);
    const leg = (a, x, v) => K3.withA(c, a, () => {
      c.strokeStyle = AC; c.lineWidth = 4; c.beginPath(); c.moveTo(x, G.Y(0)); c.lineTo(x, G.Y(v)); c.moveTo(x - 7, G.Y(v)); c.lineTo(x + 7, G.Y(v)); c.stroke();
    });
    K3.withA(c, r, () => { c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.moveTo(G.X(0), G.Y(0)); c.lineTo(top, G.Y(0)); c.stroke(); });
    K3.T(c, r, 'Δt＝5', G.X(2.9), G.Y(0) - 18, COL.white, 22);
    leg(r, top + 12, 20); K3.T(c, r, 'Δv＝20', top + 28, G.Y(13), AC, 22, 'left');
    leg(b, top, 10); K3.T(c, b, 'Δv＝10', top - 8, G.Y(4.6), AC, 22, 'right');
  }

  function card(c, s, m) {
    const x = 654, y = m.cy, w = 282, t = clockOf(s, m), n = s.n, i = m.n - 2;
    K3.withA(c, n === 2 && i ? 0.45 : 1, () => {
      K3.panel(c, x, y, w, 120, { col: m.col });
      K3.T(c, 1, L(m.zh, m.en), x + 18, y + 26, m.col, 24, 'left');
      if (n < m.n) K3.T(c, 1, 'v ＝ ' + K3.num(K3.v(0, m.a, t)) + ' m/s', x + 18, y + 78, K3.VEL, 32, 'left');
      else if (n < 4) {
        const f = K3.fin(s, m.n, T0 + 1), g = K3.fin(s, m.n, 6);
        K3.T(c, f, L('每 1 秒 +' + m.a + ' m/s', '+' + m.a + ' m/s every second'), x + 18, y + 60, COL.white, 22, 'left');
        K3.T(c, g, 'a ＝ ' + m.a + ' m/s²', x + 18, y + 95, AC, 30, 'left');
      } else {
        const a = K3.fin(s, 4, 1.6 + i * 3), b = K3.fin(s, 4, 2.5 + i * 3);
        K3.T(c, 1, L('斜率', 'slope'), x + w - 18, y + 26, COL.white, 24, 'right');
        let q = x + 18; q += K3.frac(c, a, 'Δv', 'Δt', q, y + 78, COL.white, 26);
        q += K3.math(c, a, '＝', q + 3, y + 78, COL.white, 26) + 6;
        q += K3.frac(c, a, [[String(m.a * TT), AC]], '5', q, y + 78, COL.white, 26);
        q += K3.math(c, b, '＝', q + 3, y + 78, COL.white, 26) + 6;
        K3.T(c, b, m.a + ' m/s²', q, y + 78, AC, 28, 'left');
      }
    });
  }

  W5.register('k3slope', {
    canvas: 'cvs-k3slope', steps: [8, 8, 8, 9],
    draw(c, s) {
      K3.board(c);
      const n = s.n, t = K3.run(s, n, T0, TT);
      CARS.forEach(m => lane(c, s, m));
      const G = K3.graph(c, { x: 80, y: 442, w: 430, h: 196, tmax: TT, tstep: 1, ymax: 20, ystep: 5, yl: L('速度 v (m/s)', 'Velocity v (m/s)'), xl: 't (s)', xlab: 'end' });
      if (n === 4) triangles(c, G, s);
      CARS.forEach(m => stairs(c, G, s, m));
      CARS.forEach(m => {
        const q = clockOf(s, m);
        K3.plot(c, G, k => K3.v(0, m.a, k), 0, q, m.col, { lw: 6, a: focus(s, m) });
        if (n < 4) K3.pt(c, G, q, K3.v(0, m.a, q), m.col, { a: focus(s, m) });
      });
      CARS.forEach(m => card(c, s, m));
      K3.clock(c, 826, 42, n === 4 ? TT : t, { max: 10 });
      K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left');
      K3.title(c, 1, [L('兩台車同時從靜止起跑', 'Two cars start from rest'), L('紅車：速度每秒 +4', 'Red car: +4 every second'), L('藍車：速度每秒 +2', 'Blue car: +2 every second'), L('斜率 ＝ Δv ÷ Δt ＝ 加速度', 'Slope = Δv ÷ Δt = a')][n - 1]);
      const C = [[6.2, '同樣 5 秒，紅車的線比較陡', 'Same 5 s: the red line is steeper'], [6.6, '紅車每秒都增加 4 m/s → 加速度 4 m/s²', 'Red gains 4 m/s each second → a = 4 m/s²'],
        [6.6, '藍車每秒只增加 2 m/s → 加速度 2 m/s²', 'Blue gains only 2 m/s each second → a = 2 m/s²'], [6.8, 'v-t 圖的線越陡，加速度越大', 'The steeper the v-t line, the larger the acceleration']][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), L(C[1], C[2]));
    }
  });
})();
