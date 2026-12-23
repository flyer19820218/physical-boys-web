/* kinematics_dx2_1223_v1.js ｜ kdx2：地圖上 P(1,1)→Q(4,5)，左右 3 格、上下 4 格，斜邊 5 格＝500 m */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp } = W5, K = KN;
  const U = 68, MX = 58, MY = 82, X = m => MX + m * U, Y = m => MY + (6 - m) * U;       /* 7×6 格 */
  const PX = 566, PW = 366;

  function line(c, y, a, color, t, z) { K.alpha(c, a, () => label(c, t, PX + 22, y, color, z || 26, 'left')); }
  function tag(c, x, y, t, side) { K.dot(c, x, y, 12); pill(c, t, x + 18 * side, y + 27, K.POS, 24, side > 0 ? 'left' : 'right', true); }

  W5.register('kdx2', {
    canvas: 'cvs-kdx2', steps: [4.5, 5, 5, 7.5],
    draw(c, s) {
      const n = s.n, u = s.u;
      K.map(c, MX, MY, 7, 6, U);
      c.save(); c.fillStyle = 'rgba(13,32,26,0.30)'; c.fillRect(MX, MY, 7 * U, 6 * U); c.restore();
      for (let m = 0; m <= 6; m++) label(c, '' + m, X(m), MY + 6 * U + 22, COL.dim, 22, 'center', true);
      for (let m = 1; m <= 6; m++) label(c, '' + m, MX - 14, Y(m), COL.dim, 22, 'right', true);
      K.panel(c, PX, MY - 4, PW, 6 * U + 34, COL.dim);
      const caps = [['從 P 走到 Q，直線距離有多遠？', 'From P to Q: how far in a straight line?'], ['先看左右：4 − 1 = 3 格', 'Across first: 4 − 1 = 3 squares'],
        ['再看上下：5 − 1 = 4 格', 'Then up: 5 − 1 = 4 squares'], ['直角三角形的斜邊，就是位移大小', 'The hypotenuse is the size of the displacement']][n - 1];
      K.cap(c, s, caps[0], caps[1]);

      const qx = n === 1 ? 0 : n === 2 ? ease(seg(u, 0.7, 2.2)) : 1, qy = n < 3 ? 0 : n === 3 ? ease(seg(u, 0.7, 2.4)) : 1;
      const h = n === 4 ? ease(seg(u, 0.8, 2.2)) : 0;
      if (h > 0) K.alpha(c, h, () => { c.fillStyle = W5.rgba(K.DISP, 0.20); c.beginPath(); c.moveTo(X(1), Y(1)); c.lineTo(X(4), Y(1)); c.lineTo(X(4), Y(5)); c.closePath(); c.fill(); });
      if (qx > 0.03) W5.arrow(c, X(1), Y(1), X(lerp(1, 4, qx)), Y(1), COL.coral, 9, Math.min(24, 3 * U * qx));
      if (qy > 0.03) W5.arrow(c, X(4), Y(1), X(4), Y(lerp(1, 5, qy)), COL.pink, 9, Math.min(24, 4 * U * qy));
      if (qy > 0) { c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; c.strokeRect(X(4) - 20, Y(1) - 20, 20, 20); c.restore(); }
      const k2 = n === 2 ? seg(u, 2.3, 2.8) : n > 2 ? 1 : 0, k3 = n === 3 ? seg(u, 2.5, 3) : n > 3 ? 1 : 0;
      K.alpha(c, k2, () => label(c, tr('3 格', '3 sq.'), X(2.95), Y(1) + 27, COL.coral, 26));
      K.alpha(c, k3, () => label(c, tr('4 格', '4 sq.'), X(4) + 16, Y(3), COL.pink, 26, 'left'));
      if (h > 0) K.disp(c, X(1), Y(1), X(lerp(1, 4, h)), Y(lerp(1, 5, h)), 10);
      K.alpha(c, n === 4 ? seg(u, 4, 4.5) : 0, () => pill(c, tr('5 格', '5 sq.'), X(2.5) - 52, Y(3) - 22, K.DISP, 26));
      K.dot(c, X(1), Y(1), 12); pill(c, 'P (1, 1)', MX + 5, Y(1) + 29, K.POS, 24, 'left', true); tag(c, X(4), Y(5), 'Q (4, 5)', 1);
      K.avatar(c, X(lerp(1, 4, qx)), Y(lerp(1, 5, qy)), 21, 1);

      /* 右側說明 */
      line(c, 112, 1, COL.white, tr('比例：1 格 = 100 m', 'Scale: 1 square = 100 m'), 26);
      if (n === 1) {
        line(c, 178, seg(u, 0.8, 1.3), K.POS, tr('起點 P (1, 1)', 'Start P (1, 1)'), 30);
        line(c, 226, seg(u, 1.4, 1.9), K.POS, tr('終點 Q (4, 5)', 'Finish Q (4, 5)'), 30);
        line(c, 300, seg(u, 2.2, 2.7), COL.white, tr('把位置的變化拆成', 'Split the change into'));
        line(c, 340, seg(u, 2.2, 2.7), COL.coral, tr('左右 Δx', 'across, Δx'), 28); line(c, 380, seg(u, 2.2, 2.7), COL.pink, tr('上下 Δy', 'up, Δy'), 28);
      } else {
        line(c, 170, n === 2 ? seg(u, 1.8, 2.3) : 1, COL.coral, tr('Δx = 4 − 1 = 3 格', 'Δx = 4 − 1 = 3 squares'), 28);
        if (n > 2) line(c, 218, n === 3 ? seg(u, 2, 2.5) : 1, COL.pink, tr('Δy = 5 − 1 = 4 格', 'Δy = 5 − 1 = 4 squares'), 28);
        if (n === 4) {
          line(c, 284, seg(u, 2.2, 2.7), COL.white, tr('位移大小', 'Size of displacement'), 26);
          line(c, 330, seg(u, 2.8, 3.3), COL.white, '√(3² + 4²) = √25', 30);
          line(c, 378, seg(u, 3.6, 4.1), K.DISP, tr('= 5 格', '= 5 squares'), 30);
          K.alpha(c, seg(u, 4.8, 5.3), () => pill(c, '5 × 100 = 500 m', PX + PW / 2, 452, K.DISP, 30));
        }
      }
    }
  });
})();
