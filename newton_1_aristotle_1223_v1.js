/* newton_1｜aristotle：March 推購物車。步 1 推力＝摩擦力 → 等速；步 2 放手 → 只剩摩擦力，均勻減速；
   步 3 同一初速、三種地面；步 4 有摩擦力會停、沒有摩擦力不會停。x 一律指購物車把手。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, G = 404, H = 236, V = 150, F = 92, VK = 0.62;
  const HX = N1.reach(H);

  function vArrow(c, x, v, a, str) { N1.force(c, x + 100, G - 196, v * VK, 0, N1.VEL, str, { a, ly: -24, lx: v * VK / 2 }); }
  function fric(c, x, a) { N1.force(c, x + 100, G + 26, -F, 0, N1.FRIC, L('摩擦力', 'Friction'), { a, lx: 12, ly: 0, align: 'left' }); }

  function step1(c, s) {
    const t = N1.run(s, 1, 0.3, 4), x = 80 + V * t;
    N1.floor(c, 0, 960, G, { h: 50 });
    for (let i = 0; i <= 4; i++) if (t >= i) N1.dot(c, 180 + V * i, G + 64, N1.VEL, { r: 6, pop: (t - i) / 0.3 });
    N1.pusher(c, x - HX, G, H, { walk: x });
    N1.cart(c, x, G, { dist: x });
    N1.force(c, x + 8, G - 148, F, 0, N1.PUSH, L('推力', 'Push'), { lx: F + 12, ly: 0, align: 'left' });
    fric(c, x, 1); vArrow(c, x, V, 1, L('速度不變', 'Steady speed'));
    N1.T(c, N1.fin(s, 1, 4.4), L('每秒走的距離一樣', 'Same distance every second'), 24, G + 27, COL.white, 22, 'left');
    N1.title(c, 1, L('一直推：車等速前進', 'Keep pushing: steady speed'));
    N1.caption(c, N1.fin(s, 1, 4.6), L('推力和摩擦力一樣大、方向相反', 'Push and friction are equal and opposite'));
  }

  function step2(c, s) {
    const t0 = 1.0, x0 = 120, xr = x0 + V * t0, a = V / 3.8, t = N1.run(s, 2, 0, 4.8);
    const q = N1.slide(V, a, t - t0), x = t < t0 ? x0 + V * t : xr + q.x, v = t < t0 ? V : q.v, xm = Math.min(x, xr), stop = N1.fin(s, 2, 4.9);
    N1.floor(c, 0, 960, G, { h: 50 });
    N1.pusher(c, xm - HX, G, H, { walk: xm, gait: t < t0 ? 1 : Math.max(0, 1 - (t - t0) / 0.25) });
    N1.withA(c, stop, () => { N1.cart(c, xr, G, { dist: xr, a: 0.35 }); vArrow(c, xr, V, 1, L('放手時', 'At release')); });
    N1.cart(c, x, G, { dist: x });
    N1.force(c, x + 8, G - 148, F, 0, N1.PUSH, L('推力', 'Push'), { a: t < t0 ? 1 : 0, lx: F + 12, ly: 0, align: 'left' });
    if (t >= t0) for (let i = 0; i <= 7; i++) if (t - t0 >= i * 0.5) N1.dot(c, xr + 100 + N1.slide(V, a, i * 0.5).x, G + 64, N1.VEL, { r: 6, pop: (t - t0 - i * 0.5) / 0.3 });
    fric(c, stop > 0.02 ? xr : x, stop > 0.02 ? stop : 1);
    if (v > 4) vArrow(c, x, v, 1, t < t0 ? L('速度', 'Speed') : L('越來越慢', 'Slowing'));
    N1.T(c, stop, L('停下', 'Stopped'), x + 110, G - 160, COL.white, 26);
    N1.title(c, 1, L('放手：推力沒了，摩擦力還在', 'Let go: no push, but friction stays'));
    N1.caption(c, N1.fin(s, 2, 5.1), L('摩擦力向後作用，車越來越慢，最後停下', 'Friction acts backward, so the cart slows to a stop'));
  }

  const LANE = [{ y: 176, k: 'rough', d: 130, zh: '粗糙', en: 'Rough' }, { y: 306, k: 'smooth', d: 300, zh: '光滑', en: 'Smooth' }, { y: 436, k: 'slick', d: 600, zh: '更光滑', en: 'Smoother' }];
  function step3(c, s) {
    const v0 = 220, x0 = 150, K = 0.52, t = N1.run(s, 3, 0.7, 6);
    N1.dash(c, x0, 84, x0, 450, COL.dim, { a: 0.7 });
    LANE.forEach(l => {
      const q = N1.slide(v0, v0 * v0 / (2 * l.d), t), x = x0 + q.x, end = clampT(t - q.T);
      N1.floor(c, 0, 960, l.y, { kind: l.k, h: 14 });
      N1.cart(c, x, l.y, { k: K, dist: x });
      N1.T(c, 1, L(l.zh, l.en), 20, l.y - 36, COL.white, 24, 'left');
      if (q.v > 3) N1.vec(c, x + 52, l.y - 84, q.v * 0.4, 0, N1.VEL, { lw: 6 });
      if (end > 0) N1.gap(c, x0, x, l.y + 30, L('滑行距離', 'Distance'), { a: end, col: COL.yellow });
    });
    N1.title(c, 1, L('放手時一樣快，地面不一樣', 'Same speed at release, different floors'));
    N1.caption(c, N1.fin(s, 3, 6.6), L('摩擦力越小，車走得越遠', 'Less friction, longer distance'));
  }
  const clampT = q => Math.max(0, Math.min(1, q / 0.4));

  function step4(c, s) {
    const v0 = 130, K = 0.62, x0 = 60, t = N1.run(s, 4, 0.5, 5.2), A = v0 / 2.8, q = N1.slide(v0, A, t), y1 = 282, y2 = 434;
    [[24, false, '沒人推，車才停', 'It stops because nobody pushes'], [492, true, '有摩擦力，車才停', 'It stops because of friction']].forEach((r, i) => {
      const a = N1.fin(s, 4, 3.6 + i * 0.7);
      N1.panel(c, r[0], 78, 444, 62, { a, col: r[1] ? COL.green : COL.red }); N1.mark(c, r[0] + 34, 109, r[1], 19, a);
      N1.T(c, a, L(r[2], r[3]), r[0] + 66, 109, COL.white, 22, 'left');
    });
    N1.floor(c, 0, 960, y1, { h: 14 }); N1.cart(c, x0 + q.x, y1, { k: K, dist: q.x });
    if (q.v > 3) { N1.vec(c, x0 + q.x + 62, y1 - 106, q.v * 0.6, 0, N1.VEL); N1.vec(c, x0 + q.x + 62, y1 + 26, -50, 0, N1.FRIC); }
    N1.T(c, N1.fin(s, 4, 3.4), L('停下', 'Stopped'), x0 + q.x + 150, y1 - 50, COL.white, 24, 'left');
    N1.T(c, 1, L('有摩擦力', 'With friction'), 936, y1 - 26, N1.FRIC, 24, 'right');
    N1.floor(c, 0, 960, y2, { kind: 'slick', h: 14 }); const x = x0 + v0 * t; N1.cart(c, x, y2, { k: K, dist: x });
    N1.vec(c, x + 62, y2 - 114, v0 * 0.6, 0, N1.VEL);
    N1.T(c, 1, L('假想：沒有摩擦力', 'Imagine: no friction'), 24, y2 + 34, COL.dim, 22, 'left');
    N1.T(c, N1.fin(s, 4, 5.2), L('速度不變', 'Same speed'), x + 52, y2 - 114, N1.VEL, 22, 'right');
    N1.title(c, 1, L('讓車停下來的，是摩擦力', 'Friction is what stops the cart'));
    N1.caption(c, N1.fin(s, 4, 5.6), L('物體運動不需要力來維持', 'Motion needs no force to keep it going'));
  }

  W5.register('n1aristotle', { canvas: 'cvs-n1aristotle', steps: [6.5, 7.5, 8, 8], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
