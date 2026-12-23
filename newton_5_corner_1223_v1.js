/* newton_5 ｜ n5corner 圓球上階梯（4 步，側視）：1 球抵著台階　2 支點是台階尖角　3 重力對尖角的力臂　4 朝尖角推，d＝0
   球半徑 R、台階高 h；尖角 Q ＝（球心 x＋√(R²−(R−h)²)，地面−h），剛好在球面上。力臂與垂足用 N5.foot 算。
   球、台階、幾何的畫法在 common（N5.stepGeo／stair／ground／bigBall），和 n5longest 共用。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease } = N5;

  const GY = 452, g = N5.stepGeo(370, GY, 150, 60), W = 150;       /* R−h＝90、a＝120 ：3-4-5 三角形 */
  const Lx = (g.G[0] + g.Q[0]) / 2;
  function base(c, dx) { N5.bg(c); N5.ground(c, 0, 960, GY, 540); N5.stair(c, g, 960); N5.bigBall(c, g.cx - (dx || 0), g.cy, g.R, -(dx || 0) / g.R); }
  const corner = (c, a) => T(c, a, L('支點：台階尖角', 'Pivot: step corner'), g.Q[0] + 24, g.Q[1] + 30, C.piv, 24, 'left');

  function step1(c, s) {
    const u = s.u, dx = 180 * (1 - ease((u - 0.3) / 2)); base(c, dx); const hx = g.cx - dx - g.R; N5.hand(c, 'push', hx, g.cy, 5.2);
    const a = fin(u, 2.6); N5.dim(c, a, 760, g.Q[1], 760, GY, C.white); T(c, a, L('台階高 h', 'Step height h'), 776, g.Q[1] + g.h / 2, C.white, 24, 'left');
    N5.line(c, [[g.cx - dx, g.cy], [g.cx - dx, g.cy - g.R]], C.white, 2.5, [7, 7]); T(c, 1, 'R', g.cx - dx + 20, g.cy - g.R / 2, C.white, 26); N5.center(c, { cx: g.cx - dx, cy: g.cy });
    P(c, 1, L('球滾到台階前，被擋住了', 'The ball rolls up and is stopped by a step'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 3.4), L('怎麼推，球才翻得上去？', 'How can we push it over the step?'));
  }
  function step2(c, s) {
    const u = s.u, pu = 0.5 + 0.5 * Math.sin(u * 4); base(c); N5.center(c, g); A(c, fin(u, 0.6), () => { W5.glow(c, g.Q[0], g.Q[1], 34 + 8 * pu, C.piv, 0.7); N5.pivot(c, g.Q[0], g.Q[1]); }); corner(c, fin(u, 0.8));
    T(c, fin(u, 2), L('球心不是支點', 'Center: not the pivot'), g.cx, g.cy + 36, C.white, 24);
    /* 翻上去時球繞著尖角轉：球心走的圓弧 */
    const r = Math.hypot(g.G[0] - g.Q[0], g.G[1] - g.Q[1]), a0 = Math.atan2(g.G[1] - g.Q[1], g.G[0] - g.Q[0]); N5.turn(c, g.Q[0], g.Q[1], r, a0 + 0.1, a0 + 0.1 + 0.95 * fin(u, 3, 1.2), C.cw, { a: fin(u, 3), lw: 7, head: 24 }); T(c, fin(u, 4), L('球心繞著尖角轉', 'Center circles the corner'), 532, 218, C.cw, 24, 'left');
    P(c, 1, L('翻上台階時，球繞著哪一點轉？', 'Going over the step: what does it turn about?'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.4), L('支點是台階的尖角，不是球心', 'The pivot is the corner of the step, not the center'), C.piv);
  }
  function step3(c, s) {
    const u = s.u, f = N5.foot(g.Q, g.G, 0, 1); base(c); N5.dash(c, fin(u, 1.4), g.cx, g.cy - 60, g.cx, GY + 14, C.w); N5.force(c, g.cx, g.cy, 0, W, C.w, { a: fin(u, 0.6) }); T(c, fin(u, 0.8), L('重力 W', 'Weight W'), g.cx - 22, g.cy + 40, C.w, 24, 'right');
    N5.arm(c, fin(u, 2), g.Q[0], g.Q[1], f.x, f.y, ease((u - 2) / 1)); N5.right(c, fin(u, 2.9), f.x, f.y, 0, -Math.PI / 2, 15); T(c, fin(u, 3), L('重力的力臂', "W's arm"), Lx + 8, g.Q[1] - 28, C.arm, 22);
    N5.pivot(c, g.Q[0], g.Q[1]); T(c, 1, L('支點', 'Pivot'), g.Q[0] + 24, g.Q[1] + 30, C.piv, 24, 'left');
    N5.turn(c, g.Q[0], g.Q[1], 215, -52 * Math.PI / 180, -84 * Math.PI / 180, C.ccw, { a: fin(u, 3.6), lw: 8 }); P(c, fin(u, 3.8), L('重力的力矩：逆時針，把球壓回去', 'Weight: CCW torque, holds it down'), 936, 126, C.ccw, 24, 'right');
    P(c, 1, L('重力通過球心，鉛直向下', 'Weight acts straight down through the center'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.8), L('要翻上去，推力的力矩必須大過重力的力矩', 'To go over, the push torque must beat the weight torque'));
  }
  function step4(c, s) {
    const u = s.u, ux = (g.Q[0] - g.G[0]) / g.R, uy = (g.Q[1] - g.G[1]) / g.R, E = [g.G[0] - ux * g.R, g.G[1] - uy * g.R]; base(c);
    N5.dash(c, fin(u, 1.6), E[0] - ux * 80, E[1] - uy * 80, g.Q[0] + ux * 60, g.Q[1] + uy * 60); N5.hand(c, 'push', E[0], E[1], 5.2, { rot: Math.atan2(uy, ux) }); N5.force(c, E[0], E[1], ux * 170, uy * 170, C.f, { a: fin(u, 0.8) }); N5.center(c, g); N5.pivot(c, g.Q[0], g.Q[1]); T(c, 1, L('支點', 'Pivot'), g.Q[0] + 34, g.Q[1] + 32, C.piv, 24, 'left');
    P(c, fin(u, 2), L('施力線通過支點', 'Force line hits the pivot'), 720, 190, C.f, 24); P(c, fin(u, 2.8), L('力臂 d ＝ 0，力矩 ＝ 0', 'Arm d = 0, torque = 0'), 720, 244, C.arm, 24);
    P(c, 1, L('朝著台階尖角用力推', 'Push hard, straight at the corner'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 3.8), L('再大的力，也推不上去', 'No matter how hard you push, it will not go over'));
  }
  W5.register('n5corner', { canvas: 'cvs-n5corner', steps: [6.5, 7.5, 8, 7], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
