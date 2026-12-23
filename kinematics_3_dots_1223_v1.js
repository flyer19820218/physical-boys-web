/* kinematics_3｜dots：四台車每秒打一點。四台都是 4 秒走 24 m（同一比例尺），只有打點的樣子不同。數值為示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, PX = 28, X0 = 232, T0 = 1.0, TT = 4;
  const ROW = [
    { v0: 6, a: 0, col: COL.green, zh: '甲 等速', en: 'A steady' },
    { v0: 2, a: 2, col: K3.RED, zh: '乙 加速', en: 'B faster' },
    { v0: 10, a: -2, col: COL.orange, zh: '丙 減速', en: 'C slower' },
    { v0: 6, a: 0, col: COL.pink, zh: '丁 轉彎', en: 'D turning' }
  ];
  /* 每一步各排的路面高度（新的一排出現時，舊的往上讓） */
  const LAY = [[270], [190, 350], [146, 268, 390], [108, 188, 268]];
  const dist = (r, t) => K3.x(r.v0, r.a, t) * PX;

  function straight(c, s, i, y) {
    const r = ROW[i], n = i + 1, t = K3.run(s, n, T0, TT);
    K3.road(c, 172, 960, y, { h: 16 });
    K3.P(c, 1, L(r.zh, r.en), 16, y - 12, r.col, 22, 'left');
    for (let k = 0; k <= TT; k++) {
      if (t < k) break;
      const age = s.n > n ? 9 : s.u - T0 - k, x = X0 + dist(r, k);
      K3.dot(c, x, y + 8, r.col, { pop: age / 0.4 });
      if (k) K3.gap(c, X0 + dist(r, k - 1), x, y + 31, K3.num(K3.x(r.v0, r.a, k) - K3.x(r.v0, r.a, k - 1)) + ' m', { a: W5.ease(age / 0.4) });
    }
    K3.car(c, X0 + dist(r, t), y, { len: 94, col: r.col, dist: dist(r, t), brake: i === 2 ? (s.n > n ? 1 : K3.fin(s, n, T0 - 0.3, 0.3)) : 0 });
  }

  /* 丁：圓弧，弧長＝走的距離（和甲一樣每秒 6 m） */
  const HALF = 0.6, ARC = 24 * PX, R = ARC / (2 * HALF), CX = X0 + R * Math.sin(HALF), CY = 346 + R;
  const on = (d, rr) => { const th = d / R - HALF; return { x: CX + rr * Math.sin(th), y: CY - rr * Math.cos(th), h: th }; };
  function curve(c, s) {
    const r = ROW[3], t = K3.run(s, 4, T0, TT), a = s.k;
    K3.withA(c, a, () => {
      const arc = () => { c.beginPath(); c.arc(CX, CY, R, -Math.PI / 2 - HALF - 0.06, -Math.PI / 2 + HALF + 0.06); };
      arc(); c.lineWidth = 42; c.strokeStyle = '#aeb9bb'; c.stroke(); arc(); c.lineWidth = 38; c.strokeStyle = '#465156'; c.stroke();
      K3.P(c, 1, L(r.zh, r.en), 16, 384, r.col, 22, 'left');
      K3.T(c, 1, L('（俯視）', '(top view)'), 22, 420, COL.dim, 22, 'left');
    });
    const p = on(dist(r, t), R); K3.carTop(c, p.x, p.y, p.h, { len: 62, col: r.col, a });
    for (let k = 0; k <= TT; k++) {
      if (t < k) break;
      const age = s.u - T0 - k, q = on(dist(r, k), R); K3.dot(c, q.x, q.y, r.col, { pop: age / 0.4 });
      if (k) { const m = on(dist(r, k - 0.5), R - 42); K3.T(c, W5.ease(age / 0.4), '6 m', m.x, m.y, COL.white, 22); }
    }
  }

  W5.register('k3dots', {
    canvas: 'cvs-k3dots', steps: [7, 7, 7, 9],
    draw(c, s) {
      K3.board(c);
      const now = LAY[s.n - 1], old = s.n > 1 ? LAY[s.n - 2] : now;
      for (let i = 0; i < Math.min(3, s.n); i++) {
        const fresh = i === s.n - 1, y = fresh ? now[i] : W5.lerp(old[i], now[i], s.k);
        K3.withA(c, fresh && i > 0 ? s.k : 1, () => straight(c, s, i, y));
      }
      if (s.n === 4) curve(c, s);
      K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left');
      K3.title(c, 1, L('每 1 秒打 1 點', 'One dot every second'));
      K3.clock(c, 836, 42, K3.run(s, s.n, T0, TT), { max: 10 });
      const cap = [
        L('間距都相等 → 快慢不變', 'Equal gaps → steady speed'),
        L('間距越來越大 → 越來越快', 'Gaps grow → speeding up'),
        L('間距越來越小 → 越來越慢', 'Gaps shrink → slowing down'),
        L('間距相等但路線彎了：丁有加速度，只有甲是等速度', 'D: equal gaps but curved → accelerating. Only A is constant v')
      ][s.n - 1];
      K3.caption(c, K3.fin(s, s.n, 5.2), cap);
    }
  });
})();
