/* kinematics_3｜avg：卡丁車 20 秒從 0 到 100 m/s，平均每秒增加 5 m/s；再和花 40 秒的車比。
   位置 x＝½at²、速度 v＝at 都由公式算（假設穩定加速）；車身放大，不照跑道比例。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, VF = 100, VS = 1.2;                 /* VS：每 1 m/s 畫幾 px，全支相同 */
  const A = { T: 20, a: VF / 20, col: K3.RED }, B = { T: 40, a: VF / 40, col: K3.BLUE };
  const note = c => K3.T(c, 1, L('假設穩定加速', 'Steady speed-up'), 24, 42, COL.dim, 22, 'left');

  function flag(c, x, y, h) {                                        /* 起點／終點旗 */
    c.strokeStyle = '#dbe3e6'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#f6f3ea' : '#33413b'; c.fillRect(x + 2 + i * 10, y - h + j * 10, 10, 10); }
  }

  /* 1 起跑：全程 1000 m */
  function start(c, s) {
    const PX = 0.73, X0 = 84, Y = 232, t = K3.run(s, 1, 0.8, A.T, 4), X = q => X0 + K3.x(0, A.a, q) * PX, v = K3.v(0, A.a, t);
    K3.road(c, 0, 960, Y, { h: 18 }); flag(c, X0, Y, 130); flag(c, X(A.T), Y, 130);
    for (let q = 0; q <= A.T; q += 5) if (t >= q) {
      K3.dot(c, X(q), Y + 8, K3.RED, { pop: (s.u - 0.8 - q / 4) / 0.4 }); K3.T(c, 1, q + ' s', X(q) + (q === 0 ? -8 : q === 5 ? 8 : 0), Y + 36, COL.dim, 22, 'center', true);
    }
    K3.kart(c, X(t), Y, { len: 116, col: K3.RED, dist: X(t) - X0 });
    K3.vec(c, X(t), Y - 74, v * VS, 0, K3.VEL, { lw: 7 });
    K3.speedo(c, 480, 420, v, { r: 96, max: 100, step: 10 });
    const card = (a, x, h, val, col) => K3.withA(c, a, () => { K3.panel(c, x, 326, 250, 108, { col }); K3.T(c, 1, h, x + 125, 354, COL.white, 24); K3.T(c, 1, val, x + 125, 400, col, 34, 'center', true); });
    card(s.k, 60, L('初速度', 'Initial velocity'), '0 m/s', K3.VEL);
    card(K3.fin(s, 1, 5.9), 650, L('末速度', 'Final velocity'), '100 m/s', K3.VEL);
    K3.clock(c, 826, 42, t, { max: 20 });
    K3.title(c, 1, L('卡丁車從起點起跑', 'The kart sets off'));
    K3.caption(c, K3.fin(s, 1, 6.4), L('花了 20 秒，速度從 0 變成 100 m/s', 'In 20 s, velocity goes from 0 to 100 m/s'));
  }

  /* 2 每秒增加：先慢慢看前 5 秒 */
  function perSec(c, s) {
    const PX = 8, X0 = 90, Y = 212, t = K3.run(s, 2, 0.8, 5), X = q => X0 + K3.x(0, A.a, q) * PX, v = K3.v(0, A.a, t);
    K3.road(c, 0, 960, Y, { h: 18 });
    for (let q = 0; q <= 5; q++) if (t >= q) K3.dot(c, X(q), Y + 8, K3.RED, { pop: (s.u - 0.8 - q) / 0.4 });
    K3.kart(c, X(t), Y, { len: 116, col: K3.RED, dist: X(t) - X0 });
    K3.vec(c, X(t), Y - 74, v * VS, 0, K3.VEL, { lw: 7 });
    K3.speedo(c, 840, 160, v, { r: 66, max: 100, step: 20 });
    K3.clock(c, 826, 42, t, { max: 20 });
    K3.panel(c, 30, 256, 900, 214);
    const cx = i => 236 + i * 96, y1 = 366, y2 = 428;
    K3.T(c, 1, L('時間 (s)', 'Time (s)'), 50, y1, COL.white, 22, 'left'); K3.T(c, 1, L('速度 (m/s)', 'Velocity (m/s)'), 50, y2, K3.VEL, 22, 'left');
    c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(48, 397); c.lineTo(912, 397); c.stroke();
    const col = (a, x, h, val) => { K3.T(c, a, h, x, y1, COL.white, 26, 'center', true); K3.T(c, a, val, x, y2, K3.VEL, 30, 'center', true); };
    const hop = (a, x0, x1) => K3.withA(c, a, () => {
      c.strokeStyle = K3.ACC; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 8, 342); c.quadraticCurveTo((x0 + x1) / 2, 304, x1 - 12, 338); c.stroke();
      W5.arrow(c, x1 - 13, 337, x1 - 7, 343, K3.ACC, 3, 11); K3.T(c, 1, '+5', (x0 + x1) / 2, 296, K3.ACC, 26, 'center', true);
    });
    for (let i = 0; i <= 5; i++) { const f = K3.fin(s, 2, 0.8 + i, 0.35); col(f, cx(i), String(i), K3.num(K3.v(0, A.a, i))); if (i) hop(f, cx(i - 1), cx(i)); }
    const e = K3.fin(s, 2, 6.5); col(e, 792, '…', '…'); col(e, 868, '20', K3.num(K3.v(0, A.a, 20)));
    K3.title(c, 1, L('放慢看：前 5 秒', 'Slow look: first 5 s'));
    K3.caption(c, K3.fin(s, 2, 7), L('每過 1 秒，速度就增加 5 m/s', 'Every second, velocity grows by 5 m/s'));
  }

  /* 3 代公式 */
  function formula(c, s) {
    const f = t => K3.fin(s, 3, t), V = K3.VEL, Y = K3.ACC;
    K3.title(c, 1, L('平均加速度 ＝ 速度改變量 ÷ 時間', 'Average acceleration = change in v ÷ time'));
    [[L('初速度', 'Initial'), '0 m/s', V], [L('末速度', 'Final'), '100 m/s', V], [L('時間', 'Time'), '20 s', COL.white]].forEach((q, i) => {
      const x = 40 + i * 300; K3.withA(c, f(0.3 + i * 0.3), () => { K3.panel(c, x, 88, 280, 64, { col: q[2] }); K3.T(c, 1, q[0], x + 18, 120, COL.white, 24, 'left'); K3.T(c, 1, q[1], x + 262, 120, q[2], 30, 'right', true); });
    });
    const y = 250, S = 36; let x = 82;
    x += K3.math(c, f(1.4), [['a', Y], [' ＝ ', COL.white]], x, y, Y, 42);
    x += K3.frac(c, f(1.8), [[L('V_{末}', 'v_{f}'), V], [' − ', COL.white], [L('V_{初}', 'v_{i}'), V]], [['t', COL.white]], x, y, V, S);
    x += K3.math(c, f(3), ' ＝ ', x, y, COL.white, 42);
    x += K3.frac(c, f(3.2), [['100', V], [' − ', COL.white], ['0', V]], [['20', COL.white]], x, y, V, S);
    x += K3.math(c, f(4.4), ' ＝ ', x, y, COL.white, 42);
    K3.P(c, f(4.6), '5 m/s²', x + 4, y, Y, 42, 'left');
    /* 意思：每 1 秒加一塊 5 m/s，20 塊剛好 100 */
    const X0 = 120, w = 36, by = 408, done = s.n === 3 ? Math.max(0, Math.min(20, Math.floor((s.u - 5.2) / 0.11))) : 20;
    K3.T(c, f(5), L('一格＝1 秒增加的速度 5 m/s', 'One block = 5 m/s gained in 1 s'), X0, 352, COL.white, 22, 'left');
    K3.withA(c, f(5), () => {
      for (let i = 0; i < 20; i++) { W5.rr(c, X0 + i * w + 2, by - 32, w - 4, 34, 5); c.fillStyle = i < done ? Y : 'rgba(163,184,176,0.16)'; c.fill(); }
      [0, 5, 10, 15, 20].forEach(i => K3.T(c, 1, K3.num(K3.v(0, A.a, i)), X0 + i * w, by + 26, V, 22, 'center', true));
      K3.T(c, 1, 'm/s', X0 + 20 * w + 30, by + 26, V, 22, 'left', true);
    });
    K3.caption(c, f(7.6), L('平均每 1 秒，速度增加 5 m/s，20 秒剛好增加 100', 'On average +5 m/s each second; 100 m/s in 20 s'));
  }

  /* 4 比快慢：鏡頭跟著各自的車，路旁樁往後退 */
  function lane(c, s, M, y, name, t) {
    const q = Math.min(t, M.T), v = K3.v(0, M.a, q), d = K3.x(0, M.a, q) + VF * (t - q);      /* 到 100 後維持 100 */
    c.save(); c.beginPath(); c.rect(24, y - 146, 372, 180); c.clip();
    K3.panel(c, 24, y - 146, 372, 180, { fill: 'rgba(23,51,42,0.75)' });
    for (let i = -1; i < 4; i++) { const px = 24 + (((i * 130 - d) % 520) + 520) % 520 - 60; c.fillStyle = '#7d8a90'; c.fillRect(px, y - 34, 6, 34); c.fillStyle = '#f6f3ea'; c.fillRect(px, y - 34, 6, 9); }
    K3.road(c, 26, 394, y, { h: 18 });
    c.restore();
    K3.kart(c, 150, y, { len: 128, col: M.col, dist: d }); K3.vec(c, 150, y - 78, v * VS, 0, K3.VEL, { lw: 7 });
    K3.P(c, 1, name, 40, y - 118, M.col, 22, 'left');
    K3.speedo(c, 490, y - 20, v, { r: 66, max: 100, step: 20 });
    const g = K3.fin(s, 4, 0.8 + M.T / 8, 0.4), h = K3.fin(s, 4, 6.4);
    K3.withA(c, s.k, () => K3.panel(c, 584, y - 146, 352, 180, { col: g > 0.5 ? K3.ACC : null }));
    K3.T(c, s.k, L('0 → 100 m/s 花了', '0 → 100 m/s takes'), 604, y - 116, COL.white, 22, 'left');
    K3.T(c, 1, K3.num(q, 0) + ' s', 920, y - 116, g > 0.5 ? COL.white : COL.dim, 26, 'right', true);
    K3.T(c, h, 'a ＝ (100 − 0) ÷ ' + M.T, 604, y - 72, COL.white, 24, 'left');
    K3.T(c, h, '＝ ' + K3.num(M.a, M.a % 1 ? 1 : 0) + ' m/s²', 604, y - 32, K3.ACC, 32, 'left');
    K3.vec(c, 606, y + 10, M.a * 40 * h, 0, K3.ACC, { lw: 8, a: h });
  }
  function compare(c, s) {
    const t = K3.run(s, 4, 0.8, B.T, 8);
    lane(c, s, A, 222, L('甲車', 'Kart A'), t); lane(c, s, B, 430, L('乙車', 'Kart B'), t);
    K3.clock(c, 826, 42, t, { max: 40 });
    K3.title(c, 1, L('同樣到 100 m/s，誰改變得快？', 'Same 100 m/s: who changes faster?'));
    K3.caption(c, K3.fin(s, 4, 7.2), L('花的時間短 → a 大 → 速度改變得快', 'Less time → larger a → velocity changes faster'));
  }

  W5.register('k3avg', { canvas: 'cvs-k3avg', steps: [8, 8.5, 9, 9.5],
    draw(c, s) { K3.board(c); if (s.n !== 3) note(c); [start, perSec, formula, compare][s.n - 1](c, s); } });
})();
