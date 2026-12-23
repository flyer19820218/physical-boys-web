/* kinematics_pos2_1223_v1.js ｜ kpos2：平面座標——先左右、再上下 */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp, tw } = W5, K = KN;
  const U = 60, MX = 24, MY = 88, X = m => MX + (m + 4) * U, Y = m => MY + (4 - m) * U;   /* x −4～4、y −3～4 */
  const PX = 572, PW = 364;

  function axes(c, p, q) {                                    /* p：x 軸長出來 0..1；q：y 軸 */
    if (p > 0) W5.arrow(c, lerp(X(0), X(-4) + 4, p), Y(0), lerp(X(0), X(4) + 16, p), Y(0), COL.white, 5, 16);
    if (q > 0) W5.arrow(c, X(0), lerp(Y(0), Y(-3) - 4, q), X(0), lerp(Y(0), Y(4) - 14, q), COL.white, 5, 16);
    for (let m = -3; m <= 3; m++) if (m) K.alpha(c, p * 3 - 2, () => label(c, K.num(m), X(m), Y(0) + (m < 0 ? -21 : 21), COL.white, 22, 'center', true));
    for (let m = -2; m <= 3; m++) if (m) K.alpha(c, q * 3 - 2, () => label(c, K.num(m), X(0) - 13, Y(m), COL.white, 22, 'right', true));
    K.alpha(c, p * 3 - 2, () => label(c, 'x', X(4) + 6, Y(0) - 24, COL.white, 26, 'center', true));
    K.alpha(c, q * 3 - 2, () => label(c, 'y', X(0) + 26, Y(4) + 4, COL.white, 26, 'center', true));
  }
  function line(c, i, a, color, t, z) { K.alpha(c, a, () => label(c, t, PX + 24, 130 + i * 46, color, z || 26, 'left')); }
  function badge(c, x, y, t, low) { K.dot(c, x, y, 11); if (low) pill(c, t, MX + 8, y + 36, K.POS, 24, 'left', true); else pill(c, t, x + 27, y - 28, K.POS, 22, 'left', true); }

  /* 讀一個點：先左右 qx（0..1）、再上下 qy */
  function read(c, x, y, qx, qy) {
    const px = X(0) + (X(x) - X(0)) * qx, py = Y(0) + (Y(y) - Y(0)) * qy;
    if (qx > 0.05) W5.arrow(c, X(0), Y(0), px, Y(0), COL.coral, 9, Math.min(22, Math.abs(px - X(0))));
    if (qy > 0.05) W5.arrow(c, X(x), Y(0), X(x), py, COL.pink, 9, Math.min(22, Math.abs(py - Y(0))));
  }

  W5.register('kpos2', {
    canvas: 'cvs-kpos2', steps: [5, 5, 5, 7],
    draw(c, s) {
      const n = s.n, u = s.u;
      K.map(c, MX, MY, 8, 7, U);
      c.save(); c.fillStyle = 'rgba(13,32,26,0.30)'; c.fillRect(MX, MY, 8 * U, 7 * U); c.restore();
      K.panel(c, PX, MY - 4, PW, 7 * U + 8, COL.dim);
      const caps = [['地圖上定位：畫出兩條軸和原點', 'Locating on a map: draw two axes and an origin'],
        ['讀 C 點：先看左右', 'Reading point C: across first'], ['讀 C 點：再看上下', 'Reading point C: then up'],
        ['讀 D 點：方法一樣，先左右、再上下', 'Point D works the same way: across, then up or down']][n - 1];
      K.cap(c, s, caps[0], caps[1]);
      if (n === 1) {
        axes(c, ease(seg(u, 0.4, 1.4)), ease(seg(u, 1.5, 2.5)));
        K.alpha(c, seg(u, 2.8, 3.2), () => { K.dot(c, X(0), Y(0), 11); pill(c, '(0, 0)', X(0) + 18, Y(0) - 30, COL.coral, 24, 'left', true); });
        const W = COL.white;
        line(c, 0, seg(u, 0.9, 1.4), COL.coral, tr('x 軸：左右', 'x axis: left–right'), 28);
        line(c, 1, seg(u, 1.1, 1.6), W, tr('往右是 ＋，往左是 −', 'right is +, left is −'));
        line(c, 2.6, seg(u, 2, 2.5), COL.pink, tr('y 軸：上下', 'y axis: up–down'), 28);
        line(c, 3.6, seg(u, 2.2, 2.7), W, tr('往上是 ＋，往下是 −', 'up is +, down is −'));
        line(c, 5.2, seg(u, 3, 3.5), COL.white, tr('原點 O 的坐標', 'Origin O sits at'), 28);
        K.alpha(c, seg(u, 3, 3.5), () => label(c, '(0, 0)', PX + 24, 130 + 6.3 * 46, COL.white, 34, 'left', true));
        return;
      }
      axes(c, 1, 1); K.dot(c, X(0), Y(0), 8);
      const D = n === 4, x = D ? -3 : 2, y = D ? -2 : 3, nm = D ? 'D' : 'C';
      if (D) badge(c, X(2), Y(3), 'C (2, 3)');
      const qx = n === 3 ? 1 : ease(seg(u, 1, 2)), qy = n === 2 ? 0 : D ? ease(seg(u, 3, 4)) : ease(seg(u, 0.9, 2.1));
      read(c, x, y, qx, qy);
      const done = n === 2 ? 0 : D ? seg(u, 4.4, 4.9) : seg(u, 2.5, 3);
      K.alpha(c, 1 - done, () => { badge(c, X(x), Y(y), nm, D); });
      K.alpha(c, done, () => badge(c, X(x), Y(y), nm + (D ? ' (−3, −2)' : ' (2, 3)'), D));
      K.avatar(c, lerp(X(0), X(x), qx), lerp(Y(0), Y(y), qy), 20, D ? -1 : 1);
      const ax = n === 3 ? 1 : seg(u, 1.8, 2.3), ay = D ? seg(u, 3.8, 4.3) : seg(u, 1.9, 2.4), k = n === 3 ? 1 : seg(u, 0.4, 0.8);
      line(c, 0, k, COL.coral, tr('① 先看左右', '1. Across'), 28);
      line(c, 1, ax, COL.white, D ? tr('往左 3 格', '3 squares left') : tr('往右 2 格', '2 squares right'));
      K.alpha(c, ax, () => label(c, D ? 'x = −3' : 'x = +2', PX + 24, 130 + 2.05 * 46, COL.coral, 32, 'left', true));
      const half = n === 2 ? seg(u, 2.6, 3.1) : D ? Math.min(seg(u, 2.2, 2.6), 1 - done) : 1 - done;
      K.alpha(c, half, () => pill(c, D ? 'D (−3, ?)' : 'C (2, ?)', PX + PW / 2, 130 + 7.2 * 46, COL.dim, 32, 'center', true));
      if (n > 2) {
        line(c, 3.5, D ? seg(u, 2.6, 3) : seg(u, 0.4, 0.8), COL.pink, D ? tr('② 再看上下', '2. Up or down') : tr('② 再看上下', '2. Then up'), 28);
        line(c, 4.5, ay, COL.white, D ? tr('往下 2 格', '2 squares down') : tr('往上 3 格', '3 squares up'));
        K.alpha(c, ay, () => label(c, D ? 'y = −2' : 'y = +3', PX + 24, 130 + 5.55 * 46, COL.pink, 32, 'left', true));
        K.alpha(c, done, () => pill(c, nm + (D ? ' (−3, −2)' : ' (2, 3)'), PX + PW / 2, 130 + 7.2 * 46, K.POS, 32, 'center', true));
      }
    }
  });
})();
