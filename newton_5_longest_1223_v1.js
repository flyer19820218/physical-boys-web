/* newton_5 ｜ n5longest 最長力臂（4 步，同一顆球）：1 水平推球心 d＝R−h　2 水平推頂端 d＝2R−h　3 推尖角正對面、垂直直徑 d＝2R　4 台階更高
   h＝0.4R。力臂一律由 N5.foot 算；剛好推得動的力 F＝W×重力力臂÷d，箭頭與右側長條都是 W＝WP px 的同一把尺。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease } = N5;
  const GY = 452, WP = 120, g = N5.stepGeo(296, GY, 130, 52);
  /* 三種推法：E 著力點、u 力的方向 */
  function way(q, k) {
    const nx = (q.G[0] - q.Q[0]) / q.R, ny = (q.G[1] - q.Q[1]) / q.R;
    const E = k === 1 ? [q.cx - q.R, q.cy] : k === 2 ? [q.cx, q.cy - q.R] : [q.cx + nx * q.R, q.cy + ny * q.R], u = k === 3 ? [-ny, nx] : [1, 0], f = N5.foot(q.Q, E, u[0], u[1]);
    return { E, u, f, d: f.d, F: q.a / f.d };
  }
  const WAY = [0, 1, 2, 3].map(k => (k ? way(g, k) : null));
  function hand(c, k, w, cm) { if (k === 1) N5.hand(c, 'push', w.E[0], w.E[1], cm); else N5.hand(c, 'press', w.E[0], w.E[1], cm, { rot: Math.atan2(w.u[1], w.u[0]) }); }
  function draw(c, k, u, a4) {
    const w = WAY[k], f = w.f, lo = Math.min(0, f.t) - 50, hi = Math.max(w.F * WP, f.t) + 50;
    N5.bg(c); N5.ground(c, 0, 960, GY, 540); N5.stair(c, g, 960); N5.bigBall(c, g.cx, g.cy, g.R, 0); N5.center(c, g);
    N5.dash(c, fin(u, 1.4), w.E[0] + w.u[0] * lo, w.E[1] + w.u[1] * lo, w.E[0] + w.u[0] * hi, w.E[1] + w.u[1] * hi);
    hand(c, k, w, 5); N5.arm(c, fin(u, 2.2), g.Q[0], g.Q[1], f.x, f.y, ease((u - 2.2) / 1)); if (k === 3) N5.center(c, g);
    N5.force(c, w.E[0], w.E[1], w.u[0] * w.F * WP, w.u[1] * w.F * WP, C.f, { a: fin(u, 0.6) });
    N5.right(c, fin(u, 3.2), f.x, f.y, Math.atan2(g.Q[1] - f.y, g.Q[0] - f.x), Math.atan2(w.u[1], w.u[0]) + (k === 3 ? 0 : Math.PI), 15);
    N5.pivot(c, g.Q[0], g.Q[1]); T(c, 1, L('支點', 'Pivot'), g.Q[0] + 24, g.Q[1] + 30, C.piv, 24, 'left');
    T(c, 1, L('h ＝ 0.4R，W ＝ 球重', 'h = 0.4R, W = ball weight'), 938, g.Q[1] + 30, C.white, 22, 'right');
  }
  /* 右側比較表：三列，長條＝剛好推得動的力 */
  const PX = 580, PW = 364;
  function table(c, k, u) {
    N5.panel(c, 1, PX, 72, PW, 306); T(c, 1, L('剛好推得動，要多大的力？', 'Force needed to lift it'), PX + PW / 2, 96, C.white, 24);
    [[L('推球心：d ＝ R－h', 'Center: d = R - h'), '1.33 W'], [L('推頂端：d ＝ 2R－h', 'Top: d = 2R - h'), '0.50 W'], [L('正對面：d ＝ 2R', 'Opposite: d = 2R'), '0.40 W']].forEach((r, i) => {
      const n = i + 1, a = n < k ? 1 : n === k ? fin(u, 3.6) : 0, y = 134 + i * 84, w = WAY[n].F * WP; T(c, a, r[0], PX + 22, y, n === k ? C.arm : C.dim, 24, 'left');
      A(c, a, () => { c.fillStyle = C.f; W5.rr(c, PX + 22, y + 20, w, 24, 4); c.fill(); }); T(c, a, r[1], PX + 22 + w + 14, y + 33, C.f, 24, 'left');
    });
  }
  const armTxt = (c, a, str, x, y, al) => T(c, a, str, x, y, C.arm, 24, al);

  function step1(c, s) {
    const u = s.u, f = WAY[1].f; draw(c, 1, u); table(c, 1, u); armTxt(c, fin(u, 3), 'R－h', f.x + 16, (f.y + g.Q[1]) / 2 + 4, 'left');
    P(c, 1, L('推法一：對著球心，水平推', 'Way 1: push level, through the center'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.4), L('力臂只有 R－h，很費力', 'The lever arm is only R - h: hard work'));
  }
  function step2(c, s) {
    const u = s.u, f = WAY[2].f; draw(c, 2, u); table(c, 2, u); armTxt(c, fin(u, 3), '2R－h', f.x + 16, (f.y + g.Q[1]) / 2 - 10, 'left');
    P(c, 1, L('推法二：在球的頂端，水平推', 'Way 2: push level, at the top'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.4), L('力臂變成 2R－h，省力多了', 'The arm is now 2R - h: much easier'));
  }
  function step3(c, s) {
    const u = s.u; draw(c, 3, u); table(c, 3, u); armTxt(c, fin(u, 3), '2R', g.cx + 14, g.cy - 26, 'left');
    P(c, 1, L('推法三：尖角的正對面，垂直直徑推', 'Way 3: opposite the corner, at 90° to the diameter'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.4), L('整條直徑都是力臂：d ＝ 2R 最長，最省力', 'The whole diameter is the arm: 2R, the longest'));
  }
  const LO = N5.stepGeo(150, 440, 96, 0.4 * 96), HI = N5.stepGeo(630, 440, 96, 0.8 * 96);
  function step4(c, s) {
    const u = s.u; N5.bg(c);
    [[LO, 20, 0.6, L('台階 h ＝ 0.4R', 'Step h = 0.4R')], [HI, 500, 1.6, L('台階更高 h ＝ 0.8R', 'Higher step h = 0.8R')]].forEach((q, i) => {
      const e = q[0], w = way(e, 3), x = q[1], a = fin(u, q[2] - 0.6), b = fin(u, 2.6 + i * 0.8), v = fin(u, 4.2 + i * 0.6); N5.panel(c, a, x, 68, 440, 402);
      A(c, a, () => {
        N5.ground(c, x + 3, x + 437, 440, 466); N5.stair(c, e, x + 437); N5.bigBall(c, e.cx, e.cy, e.R, 0); hand(c, 3, w, 3.8);
        N5.arm(c, 1, e.Q[0], e.Q[1], w.E[0], w.E[1]); N5.right(c, 1, w.E[0], w.E[1], Math.atan2(e.Q[1] - w.E[1], e.Q[0] - w.E[0]), Math.atan2(w.u[1], w.u[0]), 12);
        N5.force(c, w.E[0], w.E[1], w.u[0] * w.F * WP, w.u[1] * w.F * WP, C.f, { head: 20 }); N5.center(c, e);
      });
      A(c, b, () => { N5.line(c, [[e.cx, e.cy], [e.cx, e.gy - 2]], C.w, 3, [8, 7]); N5.line(c, [[e.cx, e.Q[1]], [e.Q[0], e.Q[1]]], 'rgba(9,24,19,0.8)', 10); N5.line(c, [[e.cx, e.Q[1]], [e.Q[0], e.Q[1]]], C.w, 5); });
      A(c, a, () => N5.pivot(c, e.Q[0], e.Q[1], 9));
      T(c, a, q[3], x + 220, 94, C.white, 24); T(c, a, L('推力力臂：2R', 'Push arm: 2R'), x + 424, 142, C.arm, 24, 'right'); T(c, b, L('重力力臂：', 'Weight arm: ') + (i ? '0.98R' : '0.80R'), x + 424, 182, C.w, 24, 'right'); T(c, v, L('推力：', 'Push: ') + (i ? '0.49 W' : '0.40 W'), x + 424, 222, C.f, 24, 'right');
    });
    P(c, 1, L('同樣用最省力的推法，台階變高會怎樣？', 'Same best push, but on a higher step?'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 5.6), L('推力力臂還是 2R，重力力臂變長，所以要更大的力', 'Push arm is still 2R; weight arm grows, so push harder'));
  }
  W5.register('n5longest', { canvas: 'cvs-n5longest', steps: [7, 7, 7.5, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
