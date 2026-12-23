/* newton_4 ｜ n4fall 月球在掉（4 步）：1 想直走　2 引力拉彎　3 一直在掉　4 像繩上的球
   月球等速率繞圓、速度箭頭等長、引力箭頭等長（距離不變）。第 3 步的「掉」＝從切線上該到的位置，（同一段時間走 V·Δt）落到圓上實際位置的真實差距。大小與距離為示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, pos, tan, inw, TAU, D } = N4;
  const EX = 330, EY = 268, R = 172, ER = 50, MR = 22, W = 0.7, V = W * R, VL = 100, GL = 84;
  const note = c => T(c, 1, L('大小和距離沒有照比例', 'not to scale'), 936, 456, C.dim, 22, 'right');
  function sky(c, u) { N4.space(c, u); N4.earth(c, EX, EY, ER, -0.25 * u); note(c); }
  const vel = (c, p, th, a) => { const t = tan(th); N4.vel(c, p[0], p[1], t[0] * VL, t[1] * VL, C.v, { a, w: 8 }); };
  const grav = (c, p, th, a) => { const i = inw(th); N4.force(c, p[0], p[1], i[0] * GL, i[1] * GL, C.w, { a }); };

  function step1(c, s) {
    const u = s.u, th = -0.9, p0 = pos(EX, EY, R, th), t = tan(th), d = Math.max(0, Math.min(V * (u - 1.6), 470)), p = [p0[0] + t[0] * d, p0[1] + t[1] * d]; sky(c, u); N4.ring(c, EX, EY, R, 'rgba(246,243,234,0.2)');
    A(c, fin(u, 0.8), () => N4.line(c, [p0, [p0[0] + t[0] * 640, p0[1] + t[1] * 640]], C.v, 3, [10, 9]));
    for (let k = 0; k * 60 < d; k++) A(c, 0.35, () => N4.moon(c, p0[0] + t[0] * k * 60, p0[1] + t[1] * k * 60, 9));
    vel(c, p, th, 1); N4.moon(c, p[0], p[1], MR);
    P(c, fin(u, 0.8), L('月球本來就有速度', 'the Moon is moving'), 700, 340, C.v, 24); P(c, fin(u, 3), L('越走越遠，再也不回來', 'farther and farther away'), 700, 392, C.white, 22);
    N4.title(c, 1, L('假如地球的引力突然消失', 'Imagine Earth\'s gravity suddenly gone')); N4.cap(c, fin(u, 4.2), L('沒有引力，月球就沿著切線直直飛走', 'Without gravity the Moon flies off along the tangent'));
  }
  function step2(c, s) {
    const u = s.u, th = -0.9 + W * Math.max(0, u - 1), p = pos(EX, EY, R, th), p0 = pos(EX, EY, R, -0.9), t0 = tan(-0.9); sky(c, u); N4.ring(c, EX, EY, R, 'rgba(246,243,234,0.25)');
    N4.line(c, [p0, [p0[0] + t0[0] * 420, p0[1] + t0[1] * 420]], 'rgba(77,210,255,0.55)', 3, [10, 9]);
    c.save(); c.strokeStyle = '#fff3c9'; c.lineWidth = 4; c.beginPath(); c.arc(EX, EY, R, 0.9, 0.9 - Math.min(TAU, th + 0.9), true); if (th > -0.9) c.stroke(); c.restore();
    vel(c, p, th, 1); N4.moon(c, p[0], p[1], MR); grav(c, p, th, fin(u, 0.4));
    P(c, fin(u, 0.4), L('地球的引力', 'Earth\'s gravity'), 730, 330, C.w, 24); P(c, fin(u, 2.6), L('一直指向地球', 'always toward Earth'), 730, 380, C.white, 22);
    N4.title(c, 1, L('把引力加回來', 'Put gravity back')); N4.cap(c, fin(u, 4.6), L('引力一路拉著它轉彎，直線變成了圓', 'Gravity keeps bending its path into a circle'));
  }
  function step3(c, s) {
    const u = s.u, R = 150, EY = 282, st = 40 * D, t0 = 0.6, dt = 0.95, n = 6, q = Math.max(0, (u - t0) / dt), i0 = Math.min(n, Math.floor(q)), f = i0 >= n ? 0 : q - i0, a0 = -75 * D; N4.space(c, u); N4.earth(c, EX, EY, ER, -0.25 * u); note(c); N4.ring(c, EX, EY, R, 'rgba(246,243,234,0.4)');
    /* 每一段：先沿切線到「該到的位置」，再對照圓上實際位置 */
    const seg = (k, a) => { const th = a0 + k * st, p = pos(EX, EY, R, th), t = tan(th), len = R * st, g = [p[0] + t[0] * len, p[1] + t[1] * len], e = pos(EX, EY, R, th + st); A(c, a, () => { N4.line(c, [p, g], C.v, 3, [8, 7]); A(c, 0.4, () => N4.moon(c, g[0], g[1], 12)); }); N4.vel(c, g[0], g[1], e[0] - g[0], e[1] - g[1], C.w, { a, w: 7 }); };
    for (let k = 0; k < i0; k++) seg(k, k === i0 - 1 ? 1 : 0.42); if (f > 0.35) seg(i0, (f - 0.35) / 0.65);
    const th = a0 + Math.min(n, q) * st, p = pos(EX, EY, R, th); N4.moon(c, p[0], p[1], MR);
    P(c, fin(u, 1), L('藍虛線：想走的直線', 'blue: where it would go'), 740, 150, C.v, 22); P(c, fin(u, 1.8), L('橘：往地球掉的部分', 'orange: how far it fell'), 740, 200, C.w, 22);
    P(c, fin(u, 5.4), L('每一刻都在掉', 'falling all the time'), 740, 330, C.white, 24); P(c, fin(u, 6), L('但離地球沒有變近', 'yet never any closer'), 740, 380, C.white, 24);
    N4.title(c, 1, L('比一比：想走的位置和實際的位置', 'Where it would go, and where it really is')); N4.cap(c, fin(u, 7), L('月球一直往地球掉，同時一直往旁邊跑', 'It keeps falling toward Earth while moving sideways'));
  }
  function step4(c, s) {
    const u = s.u, r = 118, cy = 276, th = 0.5 + 0.95 * u, xs = [250, 710], t = tan(th), i = inw(th); N4.floor(c); c.save(); c.beginPath(); c.rect(0, 0, 480, 540); c.clip(); N4.space(c, u); c.restore(); N4.line(c, [[480, 0], [480, 540]], 'rgba(246,243,234,0.4)', 2.5);
    const p = pos(xs[0], cy, r, th), q = pos(xs[1], cy, r, th); N4.ring(c, xs[0], cy, r); N4.ring(c, xs[1], cy, r); N4.earth(c, xs[0], cy, 40, -0.25 * u); N4.string(c, xs[1], cy, q[0], q[1]); N4.peg(c, xs[1], cy, 12);
    N4.vel(c, p[0], p[1], t[0] * 74, t[1] * 74, C.v); N4.vel(c, q[0], q[1], t[0] * 74, t[1] * 74, C.v); N4.moon(c, p[0], p[1], 18); N4.ball(c, q[0], q[1], 17); N4.force(c, p[0], p[1], i[0] * 70, i[1] * 70, C.w); N4.force(c, q[0], q[1], i[0] * 70, i[1] * 70, C.t);
    P(c, 1, L('月球：地球的引力', 'Moon: Earth\'s gravity'), xs[0], 86, C.w, 24); P(c, 1, L('球：繩子的拉力', 'Ball: string tension'), xs[1], 86, C.t, 24);
    P(c, fin(u, 2.4), L('都是向心力，都指向圓心', 'both centripetal, both to the centre'), 480, 456, C.net, 24);
    N4.title(c, 1, L('月球和繩子上的球，哪裡一樣？', 'How is the Moon like a ball on a string?')); N4.cap(c, fin(u, 4), L('引力就像一條看不見的繩子，拉著月球轉彎', 'Gravity is like an invisible string that turns the Moon'), null, 509);
  }
  W5.register('n4fall', { canvas: 'cvs-n4fall', steps: [7, 8.5, 9, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
