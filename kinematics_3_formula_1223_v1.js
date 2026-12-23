/* kinematics_3｜formula：V末＝V初＋at 的由來與兩個例子。
   暖恩 6 m/s、a＝3、5 s → 21 m/s（跑 67.5 m）；俊佑 20 m/s、5 s 停 → a＝−4（滑 50 m）。
   速度與位置由 K3.v／K3.x 算；第 2～4 步的跑道都用同一把尺（10 px＝1 m），人與車放大畫。
   顏色：位置點＝綠、速度＝青、加速度＝黃。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, TT = 5, T0 = 0.9, X0 = 80, PX = 10, TAU = Math.PI * 2;
  const VC = K3.VEL, AC = K3.ACC, POS = COL.green, X = q => X0 + q * PX, KV = 4, KA = 14;
  const NUAN = { v0: 6, a: 3, col: COL.white, zh: '暖恩', en: 'Nuan' }, JUN = { v0: 20, a: -4, col: COL.coral, zh: '俊佑', en: 'Jun' };
  const xt = (m, t) => K3.x(m.v0, m.a, t), vt = (m, t) => K3.v(m.v0, m.a, t);
  const Vf = () => L('V_{末}', 'v_{f}'), Vi = () => L('V_{初}', 'v_{i}');

  /* 側視腳踏車：兩輪中心在 x±31k，y＝著地面；騎士用頭像徽章 */
  function bike(c, x, y, k, dist, o) {
    o = o || {}; const R = 22, col = JUN.col;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
      c.fillStyle = 'rgba(11,26,21,0.5)'; c.beginPath(); c.ellipse(0, 1, 56, 4, 0, 0, TAU); c.fill();
      [-31, 31].forEach(w => {
        c.save(); c.translate(w, -R); c.rotate(dist / (R * k)); c.strokeStyle = '#aeb9bb'; c.lineWidth = 1.3; c.beginPath();
        for (let i = 0; i < 8; i++) { const A = i * TAU / 8; c.moveTo(0, 0); c.lineTo(Math.cos(A) * (R - 3), Math.sin(A) * (R - 3)); } c.stroke();
        c.strokeStyle = '#59646b'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R - 2.5, 0, TAU); c.stroke();
        c.strokeStyle = '#dbe3e6'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, R - 5.5, 0, TAU); c.stroke();
        c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore();
      });
      const path = (st, w, P) => { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
      path(col, 4.5, [[-31, -22], [-3, -20], [-12, -46], [-31, -22]]); path(col, 4.5, [[-3, -20], [21, -47], [-12, -46]]); path(col, 4.5, [[31, -22], [20, -52]]);
      path('#dbe3e6', 3.5, [[20, -52], [19, -57], [29, -58], [32, -53]]); path('#dbe3e6', 3.5, [[-12, -46], [-14, -52]]); path('#2f383d', 6, [[-22, -53], [-6, -53]]);
      if (o.brake) { c.fillStyle = '#ff5a4a'; [-41, 21].forEach(q => { W5.rr(c, q + 5, -46, 10, 5, 2); c.fill(); }); }
      c.fillStyle = '#dbe3e6'; c.beginPath(); c.arc(-3, -20, 6, 0, TAU); c.fill();
      c.save(); c.translate(-3, -20); c.rotate(dist / (R * k * 1.6)); path('#8aa39a', 3, [[-10, 0], [10, 0]]); path('#f6f3ea', 4, [[-14, 0], [-8, 0]]); path('#f6f3ea', 4, [[8, 0], [14, 0]]); c.restore();
      c.restore(); K3.badge(c, x - 8 * k, y - 82 * k, 25 * k, { col });
    });
  }

  function barrier(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#8aa39a'; c.fillRect(6, -56, 5, 56); c.fillRect(45, -56, 5, 56); c.fillRect(0, -4, 17, 4); c.fillRect(39, -4, 17, 4);
    [-58, -32].forEach(q => {
      c.save(); W5.rr(c, 0, q, 56, 18, 3); c.fillStyle = '#f6f3ea'; c.fill(); c.clip(); c.fillStyle = '#fb923c';
      for (let i = -1; i < 4; i++) { c.beginPath(); c.moveTo(i * 20, q + 18); c.lineTo(i * 20 + 10, q + 18); c.lineTo(i * 20 + 22, q); c.lineTo(i * 20 + 12, q); c.closePath(); c.fill(); }
      c.restore();
    });
    c.restore();
  }

  /* 速度箭頭：從身體前緣出發，數字在箭頭上方 */
  const velo = (c, x, y, v, a, up) => K3.withA(c, a, () => { K3.vec(c, x, y, v * KV, 0, VC, { lw: 6 }); K3.T(c, 1, K3.num(v) + ' m/s', x, y - (up || 24), VC, 22, 'left'); });

  function road(c, m, y, t, u0, live, sec) {
    K3.road(c, 0, 960, y, { h: 26 });
    for (let k = 0; k <= TT; k++) if (t >= k) {
      K3.dot(c, X(xt(m, k)), y + 13, POS, { r: 6, pop: live ? (u0 - k) / 0.4 : 1 });
      if (sec) K3.T(c, 1, k + ' s', X(xt(m, k)) + (m === JUN && k > 3 ? (k - 4.5) * 28 : 0), y + 44, COL.white, 22);
    }
  }

  function lone(c, s, m, y) {
    const t = K3.run(s, s.n, T0, TT), x = X(xt(m, t)), jun = m === JUN, end = jun ? K3.fin(s, 3, T0 + TT + 0.1) : 0;
    road(c, m, y, t, s.u - T0, true, true);
    K3.gap(c, 850, 950, y + 44, '10 m', { col: COL.dim });
    K3.T(c, 1, L(m.zh, m.en), 946, y - 18, m.col, 24, 'right');
    if (jun) {
      barrier(c, X(50) + 66, y, 1);
      K3.withA(c, end, () => { bike(c, X0, y, 1, 0, { a: 0.4 }); velo(c, X0 + 60, y - 38, m.v0, 1, 42); K3.vec(c, X0 - 8, y - 122, m.a * KA, 0, AC); K3.T(c, 1, '−4 m/s²', X0 + 2, y - 122, AC, 22, 'left'); });
      bike(c, x, y, 1, x - X0, { brake: true });
      K3.withA(c, 1 - end, () => { velo(c, x + 60, y - 38, vt(m, t), t < 4 ? 1 : 0, 42); K3.vec(c, x - 8, y - 122, m.a * KA, 0, AC); K3.T(c, 1, 'a', x + 2, y - 122, AC, 24, 'left'); });
      K3.T(c, end, L('停下', 'Stopped'), x - 8, y - 122, COL.white, 22);
    } else {
      K3.march(c, 'running', x, y, 112);
      velo(c, x + 48, y - 74, vt(m, t), 1);
      K3.vec(c, x, y - 126, m.a * KA, 0, AC); K3.T(c, 1, 'a', x + m.a * KA + 10, y - 126, AC, 24, 'left');
    }
    return t;
  }

  /* 逐秒速度格：每過 1 秒亮一格，格與格之間標出改變量 */
  function table(c, s, m, t, y) {
    const w = 80, dx = 116, x0 = 212;
    for (let k = 0; k <= TT; k++) {
      const x = x0 + k * dx, f = t >= k ? Math.max(0.25, W5.ease((s.u - T0 - k) / 0.3)) : 0;
      K3.panel(c, x, y, w, 72, { col: f ? VC : null, a: f ? 1 : 0.4 });
      K3.T(c, 1, k + ' s', x + w / 2, y + 19, COL.dim, 22);
      K3.T(c, f, K3.num(vt(m, k)), x + w / 2, y + 50, VC, 30);
      if (k) K3.T(c, f, (m.a > 0 ? '+' : '') + K3.num(m.a), x - (dx - w) / 2, y + 38, AC, 24);
    }
  }

  function example(c, s, m) {
    const y = 214, t = lone(c, s, m, y), g = d => K3.fin(s, s.n, d), S = 30, fy = 428;
    K3.speedo(c, 112, 366, vt(m, t), { r: 62, max: 24, step: 6 });
    table(c, s, m, t, 296);
    K3.T(c, 1, 'm/s', 882, 346, VC, 22, 'left');
    if (m === NUAN) {
      let q = 270; q += K3.math(c, g(1), [[Vf(), VC], [' ＝ '], [Vi(), VC], [' ＋ '], ['a', AC], [' t']], q, fy, COL.white, S) + 34;
      q += K3.math(c, g(6.2), [['＝ '], ['6', VC], [' ＋ '], ['3', AC], [' × 5']], q, fy, COL.white, S) + 14;
      K3.math(c, g(7), [['＝ '], ['21 m/s', VC]], q, fy, COL.white, S);
    } else {
      let q = 230; q += K3.math(c, g(6.2), [['0', VC], [' ＝ '], ['20', VC], [' ＋ '], ['a', AC], [' × 5']], q, fy, COL.white, S) + 30;
      q += K3.math(c, g(7), '→', q, fy, COL.dim, S) + 30;
      K3.math(c, g(7), [['a', AC], [' ＝ (0 − 20) ÷ 5 ＝ '], ['−4 m/s²', AC]], q, fy, COL.white, S);
    }
    return t;
  }

  /* 第 1 步：三列移項，搬動的量會從上一列飛到新位置 */
  function derive(c, s) {
    const S = 40, g = d => K3.fin(s, 1, d), E = 400, Y = [138, 256, 354], wEq = W5.tw(c, '＝', S), w = (str, z) => K3.math(c, 0, str, 0, 0, COL.white, z || S);
    const left = (a, parts, y) => { const W = w(parts); K3.math(c, a, parts, E - 14 - W, y, COL.white, S); return E - 14 - W; };
    const eq = (a, y) => K3.T(c, a, '＝', E, y, COL.white, S, 'left'), R = E + wEq + 14;
    const note = (a, str, y) => K3.T(c, a, str, 700, y, COL.dim, 24, 'left');
    const fly = (u0, str, col, x0, y0, x1, y1) => { const p = W5.ease((s.u - u0) / 0.9); if (p > 0 && p < 1) K3.math(c, 1, str, x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, col, S); };
    /* 第一列：加速度的定義 */
    left(g(0.2), [['a', AC]], Y[0]); eq(g(0.2), Y[0]);
    const fw = K3.frac(c, g(0.2), [[Vf(), VC], [' − '], [Vi(), VC]], 't', R, Y[0], COL.white, S), tx = R + fw / 2 - w('t') / 2;
    note(g(0.6), L('加速度的定義', 'Definition of a'), Y[0]);
    /* 第二列：兩邊同乘 t */
    const lx = E - 14 - w('a t');
    K3.math(c, g(1.9), 'a', lx, Y[1], AC, S); if (s.u >= 2.9) K3.math(c, 1, 't', lx + w('a '), Y[1], COL.white, S); eq(g(1.9), Y[1]);
    fly(2, 't', COL.white, tx, Y[0] + S * 0.78, lx + w('a '), Y[1]);
    const r2 = K3.math(c, g(2.2), [[Vf(), VC], [' − ']], R, Y[1], COL.white, S); K3.math(c, g(2.2), Vi(), R + r2, Y[1], VC, S);
    note(g(2), L('兩邊同乘 t', 'Multiply by t'), Y[1]);
    /* 第三列：V初 移到左邊變成加 */
    const at = w('a t'), pl = w(' ＋ '), x3 = E - 14 - at - pl - w(Vi());
    K3.math(c, g(4.1), [['＋ '], ['a', AC], [' t']], E - 14 - w('＋ a t'), Y[2], COL.white, S); eq(g(4.1), Y[2]); K3.math(c, g(4.1), Vf(), R, Y[2], VC, S);
    if (s.u >= 4.9) K3.math(c, 1, Vi(), x3, Y[2], VC, S);
    fly(4, Vi(), VC, R + r2, Y[1], x3, Y[2]);
    note(g(4), L('兩邊同加初速', 'Add initial velocity'), Y[2]);
    /* 收束：公式框 */
    const f = g(5.8), P = [[Vf(), VC], [' ＝ '], [Vi(), VC], [' ＋ '], ['a', AC], [' t']], W = w(P, 48);
    K3.panel(c, 480 - W / 2 - 34, 404, W + 68, 76, { col: AC, lw: 3, a: f }); K3.math(c, f, P, 480, 440, COL.white, 48, 'center');
  }

  function versus(c, s) {
    const t = K3.run(s, 4, T0, TT), y1 = 150, y2 = 264, u = s.u - T0, g = d => K3.fin(s, 4, d);
    [[NUAN, y1], [JUN, y2]].forEach(p => { road(c, p[0], p[1], t, u, true, false); K3.T(c, 1, L(p[0].zh, p[0].en), 946, p[1] - 16, p[0].col, 24, 'right'); });
    const xn = X(xt(NUAN, t)), xj = X(xt(JUN, t));
    K3.march(c, 'running', xn, y1, 78); velo(c, xn + 34, y1 - 34, vt(NUAN, t), 1);
    barrier(c, X(50) + 52, y2, 0.74); bike(c, xj, y2, 0.74, xj - X0, { brake: true });
    if (t < 4) velo(c, xj + 46, y2 - 30, vt(JUN, t), 1, 32); else K3.T(c, g(T0 + TT), L('停下', 'Stopped'), xj - 50, y2 - 40, COL.white, 22, 'right');
    const G = K3.graph(c, { x: 80, y: 458, w: 420, h: 122, tmax: TT, tstep: 1, ymax: 25, ystep: 5, yl: L('速度 v (m/s)', 'Velocity v (m/s)'), xl: 't (s)', xlab: 'end' });
    [NUAN, JUN].forEach(m => { K3.plot(c, G, q => vt(m, q), 0, t, VC, { lw: 5, dash: m === JUN ? [12, 9] : null }); });
    [NUAN, JUN].forEach(m => K3.pt(c, G, t, vt(m, t), m.col));
    const a = g(T0 + TT + 0.1);
    K3.T(c, a, L('暖恩', 'Nuan'), G.X(3.75), G.Y(21.6), COL.white, 22); K3.T(c, a, L('俊佑', 'Jun'), G.X(3.35), G.Y(3), COL.coral, 22);
    [[NUAN, 306, 6, [['6', VC], [' ＋ '], ['3', AC], [' × 5 ＝ '], ['21 m/s', VC]], L('越來越快', 'speeding up')],
      [JUN, 392, 6.8, [['20', VC], [' ＋ ('], ['−4', AC], [') × 5 ＝ '], ['0 m/s', VC]], L('越來越慢', 'slowing down')]].forEach(q => {
      K3.panel(c, 604, q[1], 334, 78, { col: q[0].col }); K3.T(c, 1, L(q[0].zh, q[0].en), 620, q[1] + 21, q[0].col, 24, 'left');
      K3.T(c, 1, q[4], 922, q[1] + 21, COL.white, 22, 'right'); K3.math(c, g(q[2]), q[3], 620, q[1] + 54, COL.white, 26);
    });
    return t;
  }

  W5.register('k3formula', {
    canvas: 'cvs-k3formula', steps: [8, 9, 9, 9],
    draw(c, s) {
      K3.board(c);
      const n = s.n, t = n === 1 ? 0 : n === 4 ? versus(c, s) : example(c, s, n === 2 ? NUAN : JUN);
      if (n === 1) derive(c, s);
      else { K3.clock(c, 826, 38, t, { max: 10 }); K3.T(c, 1, L('人與車放大畫', 'Figures enlarged'), 14, 28, COL.dim, 22, 'left'); }
      K3.title(c, 1, [L('把加速度的定義移項', 'Rearrange the definition of a'), L('暖恩衝刺：每秒 +3', 'Nuan sprints: +3 each second'), L('俊佑煞車：每秒 −4', 'Jun brakes: −4 each second'), L('同一條式子，兩種運動', 'One formula, two motions')][n - 1]);
      const C = [[6.6, '末速 ＝ 初速 ＋ 加速度 × 時間', 'Final velocity = initial velocity + a × time'], [7.6, '從 6 m/s 開始，5 秒多了 15，末速 21 m/s', 'Start at 6 m/s, gain 15 in 5 s: final velocity 21 m/s'],
        [7.8, '負號代表加速度和速度方向相反', 'The minus sign: a points opposite to the velocity'], [7.6, 'a 為正，線往上；a 為負，線往下', 'Positive a: line goes up. Negative a: line goes down']][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), L(C[1], C[2]), COL.yellow, 511);
    }
  });
})();
