/* kinematics_dx_1223_v1.js ｜ kdx：Δx = x末 − x初；−2 → +6 是 +8 m，走回來是 −8 m，正負號表示方向 */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp } = W5, K = KN;
  const X = m => 336 + 66 * m, GY = 210, RB = 336, FOOT = 296, NY = 362, H = 140, FY = 494;

  /* 立在路邊的位置牌：x初、x末 */
  function sign(c, m, txt, a) {
    K.alpha(c, a, () => {
      const x = X(m), y = GY + 34, w = K.rich(c, txt, 0, 0, 0, 26, true) + 28;
      c.fillStyle = '#7f958c'; c.fillRect(x - 3, y - 70, 6, 72);
      c.fillStyle = '#17332a'; W5.rr(c, x - w / 2, y - 150, w, 46, 9); c.fill(); c.strokeStyle = K.POS; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#7f958c'; c.fillRect(x - 3, y - 104, 6, 36);
      K.rich(c, txt, x - w / 2 + 14, y - 128, K.POS, 26);
    });
  }
  const ini = () => tr('x_初 = ', 'initial '), fin = () => tr('x_末 = ', 'final ');
  /* 整條算式：先寫定義，再把數字帶進去 */
  function formula(c, a, b, ans, k1, k2) {
    const L = tr('Δx = x_末 − x_初 = ', 'Δx = final − initial = '), M = '(' + a + ') − (' + b + ')', R = ' = ' + ans, z = 30;
    c.save(); c.font = W5.font(z); const w1 = K.rich(c, L, 0, 0, 0, z, true), w2 = c.measureText(M).width, w3 = c.measureText(R).width; c.restore();
    const w = w1 + w2 + w3, x = 480 - w / 2;
    K.alpha(c, k1, () => { K.panel(c, x - 26, FY - 30, w + 52, 60, K.DISP); K.rich(c, L, x, FY, COL.white, z); label(c, M, x + w1, FY, K.POS, z, 'left'); });
    K.alpha(c, k2, () => label(c, R, x + w1 + w2, FY, K.DISP, z, 'left'));
  }

  W5.register('kdx', {
    canvas: 'cvs-kdx', steps: [4.5, 5, 5.5, 7, 6.5],
    draw(c, s) {
      const n = s.n, u = s.u;
      K.street(c, GY, RB);
      const caps = [['從 −2 m 的位置出發', 'Where he starts: x = −2 m'], ['跑到 +6 m 的位置停下', 'Where he stops: x = +6 m'],
        ['位移＝後來的位置減原來的位置', 'Displacement = final position minus initial'], ['反方向跑：從 +6 m 回到 −2 m', 'Go the other way: from +6 m back to −2 m'],
        ['一樣是 8 公尺，正負號說的是方向', 'Both are 8 m long; the sign tells the direction']][n - 1];
      K.cap(c, s, caps[0], caps[1]);
      K.numline(c, { X, y: NY, from: -4, to: 8, step: 1, color: v => v === 0 ? COL.coral : COL.white });

      const back = n >= 4;
      const p = n === 1 ? 0 : n === 2 ? ease(seg(u, 0.5, 3)) : n === 3 ? 1 : n === 4 ? 1 - ease(seg(u, 1, 3.4)) : 0;
      const x = -2 + 8 * p, mv = p > 0 && p < 1;
      if (n < 4) { sign(c, -2, ini() + '−2', n === 1 ? seg(u, 1, 1.6) : 1); if (n > 1) sign(c, 6, fin() + '+6', n === 2 ? seg(u, 3.1, 3.6) : 1); }
      else if (n === 4) { sign(c, 6, ini() + '+6', seg(u, 0.3, 0.8)); sign(c, -2, fin() + '−2', seg(u, 3.5, 4)); }
      if (n === 5) {                                        /* 兩個方向並排對照 */
        const q = ease(seg(u, 0.3, 3.4)), a = 2.9 + 2.6 * q, b = 1.1 - 2.6 * q;
        K.run(c, X(a), FOOT, H, 1, a); K.run(c, X(b), FOOT, H, -1, b);
        K.alpha(c, seg(u, 0.5, 1.1), () => pill(c, tr('＋ 向右', '+ right'), X(a), 124, K.DISP, 28));
        K.alpha(c, seg(u, 1.6, 2.2), () => pill(c, tr('－ 向左', '− left'), X(b), 124, K.DISP, 28));
      } else if (mv) K.run(c, X(x), FOOT, H, n === 4 ? -1 : 1, x);
      else K.stand(c, X(x), FOOT, H + 6, n === 4 ? -1 : 1);
      if (n < 5) K.dot(c, X(x), NY, 10);

      const arrows = (from, to, y, a) => {
        K.dash(c, X(-2), NY + 48, X(-2), y + 14, W5.rgba(K.DISP, 0.7), 2); K.dash(c, X(6), NY + 48, X(6), y + 14, W5.rgba(K.DISP, 0.7), 2);
        K.disp(c, X(from), y, X(lerp(from, to, a)), y, 9);
      };
      if (n === 1) pill(c, 'x = −2 m', X(-2), 452, K.POS, 28, 'center', true);
      if (n === 2) pill(c, 'x = ' + (mv ? (x < 0 ? '−' : '+') + Math.abs(x).toFixed(1) : K.sgn(Math.round(x))) + ' m', X(x), 452, K.POS, 28, 'center', true);
      if (n === 3) { arrows(-2, 6, 434, ease(seg(u, 0.6, 1.8))); formula(c, '+6', '−2', '+8 m', seg(u, 1.6, 2.2), seg(u, 2.9, 3.4)); }
      if (n === 4) { arrows(6, -2, 434, ease(seg(u, 3.6, 4.6))); formula(c, '−2', '+6', '−8 m', seg(u, 4.2, 4.7), seg(u, 5.2, 5.7)); }
      if (n === 5) {
        const row = (y, from, to, t, a) => K.alpha(c, a, () => {
          K.disp(c, X(from), y, X(to), y, 10); pill(c, t, X(2), y, K.DISP, 28);
        });
        K.dash(c, X(-2), NY + 48, X(-2), 516, W5.rgba(K.DISP, 0.7), 2); K.dash(c, X(6), NY + 48, X(6), 516, W5.rgba(K.DISP, 0.7), 2);
        row(436, -2, 6, 'Δx = +8 m', seg(u, 0.5, 1.1)); row(496, 6, -2, 'Δx = −8 m', seg(u, 1.6, 2.2));
      }
    }
  });
})();
