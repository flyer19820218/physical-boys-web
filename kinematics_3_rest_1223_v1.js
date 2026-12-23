/* kinematics_3｜rest：左欄靜止的車（停在 10 m）、右欄等速度的車（4 m/s），車和 x-t、v-t、a-t 三張圖同步。
   兩欄同列的圖用同一把尺，可以左右直接比。數值為示意；位置一律由 K3.x(v0,a,t) 算。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, TT = 5, T0 = 0.9, RY = 156, PX = 13, GW = 290, GH = 56;
  const XC = COL.green, VC = K3.VEL, AC = K3.ACC, BASE = [268, 354, 440];
  const CAR = [
    { gx: 140, x0: 10, v: 0, col: K3.RED, zh: '靜止的車　v ＝ 0', en: 'Parked car, v = 0' },
    { gx: 590, x0: 0, v: 4, col: K3.BLUE, zh: '等速度的車　v ＝ 4 m/s', en: 'Cruising car, v = 4 m/s' }
  ];
  const ROW = [
    { zh: '位置', en: 'Position', u: 'x (m)', col: XC, ymax: 20, ystep: 10, f: (m, t) => m.x0 + K3.x(m.v, 0, t) },
    { zh: '速度', en: 'Velocity', u: 'v (m/s)', col: VC, ymax: 8, ystep: 4, f: m => m.v },
    { zh: '加速度', en: 'Accel.', u: 'a (m/s²)', col: AC, ymax: 2, ystep: 1, f: () => 0 }
  ];

  /* 圖上的小註解：[欄][列] → [中文, 英文, 時間座標, 相對於線的 dy] */
  const NOTE = [
    [['水平線：位置不變', 'Flat: x stays the same', 2.5, -17], ['貼著橫軸：v ＝ 0', 'On the axis: v = 0', 2.5, -18], ['貼著橫軸：a ＝ 0', 'On the axis: a = 0', 2.5, -18]],
    [['斜直線', 'Sloped line', 1.3, -31], ['水平線：速度不變', 'Flat: v stays the same', 2.5, -17], ['貼著橫軸：a ＝ 0', 'On the axis: a = 0', 2.5, -18]]
  ];

  function lane(c, m, t) {
    const X = q => m.gx + 30 + q * PX, x = X(ROW[0].f(m, t));
    K3.T(c, 1, L(m.zh, m.en), m.gx - 18, 87, m.col, 22, 'left');
    K3.road(c, m.gx - 20, m.gx + 340, RY, { h: 12 });
    [0, 10, 20].forEach(q => {
      c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath(); c.moveTo(X(q), RY + 1); c.lineTo(X(q), RY + 11); c.stroke();
      K3.T(c, 1, q + ' m', X(q), RY + 26, COL.dim, 22, 'center', true);
    });
    K3.car(c, x, RY, { len: 88, col: m.col, dist: m.v * t * PX });
    if (m.v) K3.vec(c, x - 10, RY - 42, m.v * 12, 0, VC, { lw: 5 });
  }

  function box(c, a, g, r, col, dash) {
    K3.withA(c, a, () => { if (dash) c.setLineDash([9, 7]); const l = r === 0 ? 40 : 29; W5.rr(c, CAR[g].gx - l, BASE[r] - GH - 14, GW + l + 5, GH + (r === 2 ? 20 : 28), 10); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); });
  }

  W5.register('k3rest', {
    canvas: 'cvs-k3rest', steps: [8, 8, 8, 9],
    draw(c, s) {
      K3.board(c);
      const n = s.n, t = K3.run(s, n, T0, TT), now = n === 4 ? TT : t;
      /* 每一格圖畫到第幾秒：第 1 步畫左欄三張，第 2 步畫右欄 x-t，第 3 步畫右欄 v-t、a-t */
      const upto = (g, r) => { const w = g === 0 ? 1 : r === 0 ? 2 : 3; return n > w ? TT : n < w ? 0 : t; };
      const dim = n === 1 ? 0.28 : n === 2 ? W5.lerp(0.28, 1, s.k) : 1;
      ROW.forEach((q, r) => { K3.T(c, 1, L(q.zh, q.en), 6, BASE[r] - 42, q.col, 22, 'left'); K3.T(c, 1, q.u, 6, BASE[r] - 15, q.col, 22, 'left'); });
      CAR.forEach((m, g) => K3.withA(c, g ? dim : 1, () => {
        lane(c, m, g === 1 && n === 1 ? 0 : now);
        ROW.forEach((q, r) => {
          const G = K3.graph(c, { x: m.gx, y: BASE[r], w: GW, h: GH, tmax: TT, tstep: 1, ymax: q.ymax, ystep: q.ystep, ticks: false });
          for (let v = 0; v <= q.ymax; v += q.ystep) K3.T(c, 1, K3.num(v), m.gx - 9, G.Y(v), COL.dim, 22, 'right', true);
          if (r === 2) { for (let k = 0; k <= TT; k++) K3.T(c, 1, K3.num(k), G.X(k), BASE[2] + 19, COL.dim, 22, 'center', true); K3.T(c, 1, 't (s)', m.gx + GW + 22, BASE[2], COL.white, 22, 'left'); }
          const T = upto(g, r), w = g === 0 ? 1 : r === 0 ? 2 : 3, f = k => q.f(m, k);
          K3.plot(c, G, f, 0, T, q.col, { lw: 6 });
          if (n === w && T > 0) K3.pt(c, G, T, f(T), m.col, { r: 6 });
          const o = NOTE[g][r]; K3.T(c, K3.fin(s, w, T0 + TT - 0.6), L(o[0], o[1]), G.X(o[2]), G.Y(f(o[2])) + o[3], q.col, 22);
        });
      }));
      if (n === 4) {
        const a1 = K3.fin(s, 4, 0.7), a2 = K3.fin(s, 4, 3.8);
        box(c, a1, 0, 2, COL.pink); box(c, a1, 1, 2, COL.pink); K3.P(c, a1, L('相同', 'Same'), 492, BASE[2] - 36, COL.pink, 22);
        box(c, a2, 0, 0, COL.white, true); box(c, a2, 1, 1, COL.white, true);
        K3.P(c, a2, L('都水平', 'Flat'), 492, 290, COL.white, 22);
      }
      K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left'); K3.clock(c, 826, 42, now, { max: 10 });
      K3.title(c, 1, [L('靜止：時間在走，車沒有動', 'At rest: time runs, the car does not'), L('等速度：每秒前進 4 m', 'Constant velocity: 4 m every second'), L('等速度：速度一直是 4 m/s', 'Constant velocity: always 4 m/s'), L('哪幾張圖一樣？', 'Which graphs match?')][n - 1]);
      const cap = (a, zh, en) => K3.caption(c, a, L(zh, en));
      if (n === 1) cap(K3.fin(s, 1, 6), '靜止：位置不變，速度 0，加速度 0', 'At rest: position fixed, v = 0, a = 0');
      if (n === 2) cap(K3.fin(s, 2, 6), '每秒多走一樣多 → x-t 圖是斜直線', 'Equal distance each second → x-t is a sloped line');
      if (n === 3) cap(K3.fin(s, 3, 6), '速度不變 → v-t 圖水平，加速度是 0', 'Velocity never changes → v-t is flat and a = 0');
      if (n === 4) {
        const w = K3.fin(s, 4, 3.6, 0.3);
        if (w < 0.5) cap(K3.fin(s, 4, 1.2) * (1 - 2 * w), '兩張 a-t 圖一模一樣：加速度都是 0', 'The two a-t graphs are identical: a = 0 for both');
        else cap(2 * w - 1, 'a-t 圖相同（a 都是 0）；同樣是水平線，要先看縱軸', 'Same a-t (a = 0). For flat lines, check the vertical axis first');
      }
    }
  });
})();
