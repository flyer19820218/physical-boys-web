/* kinematics_3｜accel：v0＝0、a＝2 m/s²、0～5 s 的等加速度運動。同一段運動依序畫出 v-t、a-t、x-t，最後排成九宮格。
   位置 x＝½at²＝t²（m）、速度 v＝2t（m/s），全部由 K3.x／K3.v 算。
   九宮格三欄用真的數值：靜止停在 10 m、等速度 4 m/s、等加速度 2 m/s²；同一列同一把尺。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, A = 2, TT = 5, T0 = 0.9, RY = 146, X0 = 90, PX = 27;
  const XC = COL.green, VC = K3.VEL, AC = K3.ACC, X = q => X0 + q * PX;
  const xf = t => K3.x(0, A, t), vf = t => K3.v(0, A, t);
  const GR = [
    { x: 66, ymax: 10, ystep: 2, zh: '速度 v (m/s)', en: 'Velocity v (m/s)', col: VC, f: vf },
    { x: 374, ymax: 4, ystep: 1, zh: '加速度 a (m/s²)', en: 'Acceleration a (m/s²)', col: AC, f: () => A },
    { x: 686, ymax: 25, ystep: 5, zh: '位置 x (m)', en: 'Position x (m)', col: XC, f: xf }
  ];

  function lane(c, s, t) {
    K3.road(c, 0, 960, RY, { h: 16 });
    const n = s.n, x = X(xf(t)), age = k => (n > 3 ? 9 : s.u - T0 - k);
    if (n === 3) for (let k = 0; k <= TT; k++) {                      /* 每秒一點，和前一點的距離 1、3、5、7、9 m */
      if (t < k) break;
      K3.dot(c, X(xf(k)), RY + 8, K3.RED, { pop: age(k) / 0.4 });
      if (k) K3.withA(c, W5.ease(age(k) / 0.4), () => {
        const a = X(xf(k - 1)), b = X(xf(k)); c.strokeStyle = COL.white; c.lineWidth = 2;
        c.beginPath(); c.moveTo(a + 2, RY + 24); c.lineTo(a + 2, RY + 31); c.lineTo(b - 2, RY + 31); c.lineTo(b - 2, RY + 24); c.stroke();
        K3.T(c, 1, (xf(k) - xf(k - 1)) + ' m', (a + b) / 2, RY + 46, COL.white, 22);
      });
    }
    K3.car(c, x, RY, { len: 96, col: K3.RED, dist: xf(t) * PX });
    K3.vec(c, x, RY - 48, vf(t) * 10, 0, VC, { lw: 6 });
    if (n < 3) {                                                      /* 圖例與目前速度 */
      K3.T(c, 1, L('速度 v ＝ ', 'Velocity v = ') + K3.num(vf(t), 1) + ' m/s', 30, RY + 40, VC, 24, 'left');
      if (n === 2) { K3.vec(c, 500, RY + 40, A * 20, 0, AC, { lw: 6 }); K3.T(c, 1, L('加速度 a ＝ 2 m/s²（固定）', 'Acceleration a = 2 m/s² (fixed)'), 552, RY + 40, AC, 24, 'left'); }
    }
  }

  /* 每一步各張圖的 [左端 x, 寬]：一張大圖 → 兩張 → 三張 */
  const LAY = [[[190, 560]], [[66, 330], [530, 330]], GR.map(g => [g.x, 190])];

  function three(c, s, t) {
    const n = s.n, now = LAY[n - 1], old = n > 1 ? LAY[n - 2] : now;
    GR.forEach((g, i) => {
      if (n < i + 1) return;
      const from = old[i] || now[i], gx = W5.lerp(from[0], now[i][0], s.k), gw = W5.lerp(from[1], now[i][1], s.k);
      const T = n > i + 1 ? TT : t, done = K3.fin(s, i + 1, 5.6);
      K3.withA(c, n === i + 1 && i ? K3.fin(s, n, 0.62, 0.4) : 1, () => {
        const G = K3.graph(c, { x: gx, y: 440, w: gw, h: 162, tmax: TT, tstep: 1, ymax: g.ymax, ystep: g.ystep, yl: L(g.zh, g.en), xl: 't (s)', xlab: 'end' });
        if (i === 0) for (let k = 1; k <= TT; k++) {                  /* 每秒 +2 的階梯 */
          K3.withA(c, n > 1 ? 1 : W5.ease((s.u - T0 - k) / 0.4), () => {
            c.strokeStyle = AC; c.lineWidth = 2.5; c.beginPath(); c.moveTo(G.X(k - 1), G.Y(vf(k - 1))); c.lineTo(G.X(k), G.Y(vf(k - 1))); c.lineTo(G.X(k), G.Y(vf(k))); c.stroke();
            K3.T(c, 1, '+2', G.X(k) + 6, G.Y(vf(k) - 0.85), AC, 22, 'left');
          });
        }
        K3.plot(c, G, g.f, 0, T, g.col, { lw: 6 });
        if (i === 1) K3.T(c, done, L('水平線', 'Flat line'), G.X(2.5), G.Y(A) - 22, AC, 22);
        if (i === 2) for (let k = 1; k <= TT; k++) if (T >= k) {
          const p = (s.u - T0 - k) / 0.4, up = k < 3;
          K3.pt(c, G, k, xf(k), XC, { r: 6, pop: p });
          K3.T(c, W5.ease(p), String(xf(k)), G.X(k) + (up ? -4 : 11), G.Y(xf(k)) + (up ? -20 : 15), COL.white, 22, up ? 'center' : 'left', true);
        }
        if (n === i + 1) K3.pt(c, G, T, g.f(T), K3.RED, { r: 7 });
      });
    });
  }

  /* 九宮格：三欄運動 × 三列圖 */
  const COLS = [
    { zh: '靜止', en: 'At rest', x: 172, fx: () => 10, fv: () => 0, fa: () => 0, tag: [['水平線', 'Flat', 2.5, 3.5], ['貼著橫軸', 'On the axis', 2.5, 2.4], ['貼著橫軸', 'On the axis', 2.5, 1]] },
    { zh: '等速度', en: 'Constant v', x: 438, fx: t => K3.x(4, 0, t), fv: () => 4, fa: () => 0, tag: [['斜直線', 'Sloped', 3.8, 4.5], ['水平線', 'Flat', 2.5, 1.7], ['貼著橫軸', 'On the axis', 2.5, 1]] },
    { zh: '等加速度', en: 'Constant a', x: 704, fx: xf, fv: vf, fa: () => A, tag: [['拋物線', 'Parabola', 1.6, 17], ['斜直線', 'Sloped', 3.8, 1.9], ['水平線', 'Flat', 2.5, 0.85]] }
  ];
  const ROWS = [{ k: 'fx', q: 'x', zh: '位置', en: 'Position', ymax: 25, st: 5, col: XC }, { k: 'fv', q: 'v', zh: '速度', en: 'Velocity', ymax: 10, st: 2, col: VC }, { k: 'fa', q: 'a', zh: '加速度', en: 'Accel.', ymax: 4, st: 1, col: AC }];
  function nine(c, s, a) {
    const W = 194, H = 84, t = TT * W5.ease((s.u - 0.8) / 2.2), hi = K3.fin(s, 4, 4.6), tg = K3.fin(s, 4, 3.1);
    K3.withA(c, a, () => {
      COLS.forEach((m, j) => {
        const last = j === 2;
        K3.panel(c, m.x - 32, 70, 258, 408, { a: 0.8, fill: 'rgba(23,51,42,0.55)' });
        if (last) K3.panel(c, m.x - 32, 70, 258, 408, { a: hi, col: AC, lw: 4, fill: 'rgba(255,224,102,0.13)' });
        K3.T(c, 1, L(m.zh, m.en), m.x + W / 2, 91, last && hi > 0.5 ? AC : COL.white, 24);
        ROWS.forEach((r, i) => {
          const y = 208 + i * 125;
          const G = K3.graph(c, { x: m.x, y, w: W, h: H, tmax: TT, tstep: 1, ymax: r.ymax, ystep: r.st, ticks: false });
          K3.T(c, 1, r.q, m.x - 15, y - H - 4, r.col, 22); K3.T(c, 1, 't', m.x + W + 14, y - 17, COL.white, 22);
          K3.plot(c, G, m[r.k], 0, t, r.col, { lw: 6 });
          const o = m.tag[i]; K3.T(c, tg, L(o[0], o[1]), G.X(o[2]), G.Y(o[3]), r.col, 22);
        });
      });
      ROWS.forEach((r, i) => { const y = 166 + i * 125; K3.T(c, 1, L(r.zh, r.en), 68, y - 14, r.col, 22); K3.T(c, 1, r.q + '-t', 68, y + 14, r.col, 22); });
    });
  }

  W5.register('k3accel', {
    canvas: 'cvs-k3accel', steps: [8, 8, 8.5, 9],
    draw(c, s) {
      K3.board(c);
      const n = s.n, t = K3.run(s, n, T0, TT);
      if (n < 4) { lane(c, s, t); three(c, s, t); K3.clock(c, 826, 42, t, { max: 10 }); K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left'); }
      else nine(c, s, s.k);
      K3.title(c, 1, [L('等加速度：每秒多 2 m/s', 'Constant acceleration: +2 m/s each second'), L('加速度一直是 2 m/s²', 'Acceleration is always 2 m/s²'), L('每秒走的距離越來越長', 'Each second covers more distance'), L('三種運動 × 三種圖', 'Three motions × three graphs')][n - 1]);
      const C = [[6, '速度每秒增加一樣多 → v-t 圖是斜直線', 'Velocity rises evenly → v-t is a sloped line'], [6, '加速度固定不變 → a-t 圖是水平線', 'Acceleration is fixed → a-t is a flat line'],
        [6.3, '越走越快，x-t 圖越來越陡 → 拋物線', 'Faster and faster: x-t gets steeper → a parabola'], [4.8, '等加速度：x-t 拋物線、v-t 斜直線、a-t 水平線', 'Constant a: x-t parabola, v-t sloped, a-t flat']][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), L(C[1], C[2]), COL.yellow, n === 4 ? 509 : null);
    }
  });
})();
