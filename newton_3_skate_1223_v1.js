/* newton_3 ｜ n3skate 滑板拉繩（4 步）：甲 40 kg（左）、乙 80 kg（右），滑板不計摩擦，甲拉繩 160 N
   a甲＝160÷40＝4、a乙＝160÷80＝2 m/s²；等加速度 x＝½at²，任何時刻位移都是 2：1。
   力的比例尺 0.75 px/N（160 N → 120 px）；加速度箭頭 26 px／(m/s²)（104：52）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease } = N3;
  const GY = 432, HA = 236, HB = 296, XA = 150, XB = 810, CLOSE = 462, F = 160 * 0.75;

  function gym(c) {
    N3.room(c, 404, { floor: '#9db4b8', floor2: '#4d6469' });
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, GY + 3, 960, 3);
    /* 中線旗 */
    N3.line(c, [[480, 414], [480, 470]], C.white, 3, [8, 7]);
  }
  /* da、db＝已走 px */
  function rig(c, da, db, o) {
    o = o || {}; gym(c); const xa = XA + da, xb = XB - db;
    const ta = N3.board(c, xa + 10, GY, 146, da, '#3fa7c9'), tb = N3.board(c, xb - 12, GY, 172, -db, '#d8a93a');
    const a = N3.tug(c, xa, ta, HA, { lean: (o.pull || 0) * 0.07 }), b = N3.tug(c, xb, tb, HB, { flip: true, lean: 0 });
    N3.rope(c, a.hx - 6, a.hy, b.hx + 6, b.hy, { th: 7, sag: o.sag || 0 }); return { a, b, xa, xb };
  }
  const tag = (c, r, a) => { P(c, a, L('甲 40 kg', 'Jia 40 kg'), r.xa, 154, C.me, 24); P(c, a, L('乙 80 kg', 'Yi 80 kg'), r.xb, 98, C.it, 24); };
  const force = (c, r, a) => { N3.force(c, r.a.hx - 26, r.a.hy - 30, F, 0, C.me, { a }); N3.force(c, r.b.hx + 26, r.b.hy - 30, -F, 0, C.it, { a }); };

  function step1(c, s) {
    const u = s.u, k = ease((u - 1.6) / 0.8), r = rig(c, 0, 0, { pull: k, sag: 26 * (1 - k) }); tag(c, r, 1);
    P(c, fin(u, 1.4), L('只有甲用力拉', 'Only Jia pulls'), 330, 216, C.ext, 24); P(c, fin(u, 2.4), L('乙只抓住繩子', 'Yi just holds on'), 616, 216, C.white, 24);
    N3.title(c, 1, L('兩人都站在光滑的滑板上', 'Both stand on frictionless skateboards'));
    N3.cap(c, fin(u, 3.6), L('猜猜看：會動的只有乙嗎？', 'Guess: will only Yi move?'));
  }
  function step2(c, s) {
    const u = s.u, r = rig(c, 0, 0, { pull: 1 }), a = fin(u, 0.6); tag(c, r, 1); force(c, r, a);
    P(c, fin(u, 1.2), L('繩拉甲 160 N', 'on Jia: 160 N'), 342, 200, C.me, 24); P(c, fin(u, 1.2), L('繩拉乙 160 N', 'on Yi: 160 N'), 610, 178, C.it, 24);
    P(c, fin(u, 2.4), L('受力者不同，但兩支箭頭一樣長', 'Different people, same arrow length'), 480, 356, C.white, 24);
    N3.title(c, 1, L('甲用 160 N 拉繩子', 'Jia pulls the rope with 160 N'));
    N3.cap(c, fin(u, 3.6), L('只有甲在拉，兩人受的力卻一樣大', 'Only Jia pulls, yet both feel the same force'));
  }
  function step3(c, s) {
    const u = s.u, t = Math.max(0, u - 1), q = 1.15 * t * t / 2, r = rig(c, 4 * q, 2 * q, { pull: 1 }), a = fin(u, 0.6), b = fin(u, 1.8); force(c, r, 1);
    P(c, a, 'a = 160 ÷ 40 = 4 m/s²', 24, 96, C.me, 24, 'left'); P(c, b, 'a = 160 ÷ 80 = 2 m/s²', 936, 96, C.it, 24, 'right');
    N3.motion(c, r.xa - 40, 144, 104, C.g, a); N3.motion(c, r.xb - 66, 144, -52, C.g, b);
    P(c, fin(u, 3), L('加速度 2：1', 'Acceleration 2 : 1'), 480, 178, C.g, 26);
    P(c, 1, L('甲 40 kg', 'Jia 40 kg'), r.xa + 20, 466, C.me, 22); P(c, 1, L('乙 80 kg', 'Yi 80 kg'), r.xb - 20, 466, C.it, 22);
    N3.title(c, 1, L('力一樣大，輕的人加速比較快', 'Same force: the lighter one accelerates more'));
    N3.cap(c, fin(u, 4), L('甲質量是乙的一半，加速度就是乙的兩倍', 'Half the mass, twice the acceleration'), C.g, 515);
  }
  function step4(c, s) {
    const u = s.u, TT = 4.2, t = Math.max(0, Math.min(TT, u - 0.8)), q = t * t / (TT * TT), da = CLOSE * 2 / 3 * q, db = CLOSE / 3 * q, r = rig(c, da, db, { pull: t < TT ? 1 : 0.2 }); tag(c, r, 1 - fin(u, 4.9, 0.4));
    const y = 478, on = t < TT;
    if (on && u > 0.4) force(c, r, 1 - seg(q, 0.55, 0.75));
    /* 走過的距離 */
    if (da > 14) { N3.force(c, XA, y - 10, da, 0, C.me, { w: 6, head: 16 }); N3.force(c, XB, y - 10, -db, 0, C.it, { w: 6, head: 16 }); }
    N3.line(c, [[XA, y - 24], [XA, y + 4]], C.me, 4); N3.line(c, [[XB, y - 24], [XB, y + 4]], C.it, 4);
    const f = fin(u, 5.2); P(c, f, L('甲走 2 份', 'Jia: 2 parts'), 130, 300, C.me, 24); P(c, f, L('乙走 1 份', 'Yi: 1 part'), 850, 300, C.it, 24);
    const mx = (r.xa + r.xb) / 2; A(c, f, () => { N3.line(c, [[mx, 112], [mx, 452]], C.g, 4, [12, 9]); }); P(c, f, L('在這裡相遇', 'They meet here'), mx, 90, C.g, 24);
    N3.title(c, 1, L('放手讓他們動，看在哪裡相遇', 'Let them go: where do they meet?'));
    N3.cap(c, fin(u, 6), L('時間一樣，位移也是 2：1，所以靠近乙那一側', 'Same time, distances 2 : 1, so they meet nearer Yi'), C.it, 513);
  }
  W5.register('n3skate', { canvas: 'cvs-n3skate', steps: [6.5, 7, 8, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
