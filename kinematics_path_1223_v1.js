/* kinematics_path_1223_v1.js ｜ kpath：向右 12 m、折返 8 m → 路徑長 20 m，位移 +4 m */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp, tw } = W5, K = KN;
  const X = m => 95 + 55 * m, GY = 232, RB = 396, L1 = 296, L2 = 366, NY = 420, H = 132;

  function lanes(c) {                                        /* 兩條跑道：去程在後、回程在前 */
    c.save(); c.fillStyle = 'rgba(168,84,58,0.55)'; c.fillRect(0, 262, 960, 126);
    c.fillStyle = 'rgba(246,243,234,0.75)'; [262, 324, 386].forEach(y => c.fillRect(0, y, 960, 3)); c.restore();
  }
  /* 路徑線段；text 放在線的下方跑道內 */
  function leg(c, a, b, y, txt, k) {
    K.trail(c, [[X(a), y], [X(b), y]], 9);
    if (txt) K.alpha(c, k, () => pill(c, txt, X((a + b) / 2), y - 34, K.PATH, 26, 'center', true));
  }

  W5.register('kpath', {
    canvas: 'cvs-kpath', steps: [4, 5.5, 5.5, 5.5, 7],
    draw(c, s) {
      const n = s.n, u = s.u;
      K.street(c, GY, RB); lanes(c);
      K.numline(c, { X, y: NY, from: 0, to: 14, step: 2 });

      const p1 = n === 1 ? 0 : n === 2 ? ease(seg(u, 0.6, 3.6)) : 1, p2 = n < 3 ? 0 : n === 3 ? ease(seg(u, 0.9, 3.4)) : 1;
      const x = p2 > 0 ? 12 - 8 * p2 : 12 * p1;
      const turn = n === 3 ? ease(seg(u, 0.4, 0.9)) : n > 3 ? 1 : 0, foot = lerp(L1, L2, turn);
      K.flag(c, X(0), L1 - 12, 96 + 84 * (n < 3 ? 1 - ease(x / 2) : 0), 'O', s.t);
      if (p1 > 0) leg(c, 0, 12 * p1, L1, p1 === 1 ? '12 m' : null, n === 2 ? seg(u, 3.6, 4.1) : 1);
      if (turn > 0) { K.dash(c, X(12), L1, X(12), foot, W5.rgba(K.PATH, 0.6), 3); if (p2 > 0) K.trail(c, [[X(12), foot], [X(x), foot]], 9); }
      if (p2 === 1) K.alpha(c, n === 3 ? seg(u, 3.5, 4) : 1, () => pill(c, '8 m', X(8), L2 - 23, K.PATH, 26, 'center', true));

      const moving = (n === 2 && p1 > 0 && p1 < 1) || (n === 3 && p2 > 0 && p2 < 1);
      if (moving) K.run(c, X(x), foot, H, n === 3 ? -1 : 1, x); else K.stand(c, X(x), foot, H + 6, turn > 0 ? -1 : 1);
      K.dot(c, X(x), NY, 9);

      if (n < 4) {
        K.cap(c, s, ['從原點 0 出發', '往右跑 12 公尺，黃線是跑過的路', '折返，往左跑 8 公尺'][n - 1],
          ['Start at the origin, 0', 'Run 12 m right; yellow marks the path', 'Turn back and run 8 m left'][n - 1]);
        const lx = Math.min(X(x), 836);
        const v = moving ? x.toFixed(1) : (x === 0 ? '0' : K.sgn(Math.round(x)));
        pill(c, 'x = ' + v + ' m', Math.max(110, lx), 494, K.POS, 28, 'center', true);
        return;
      }
      /* 上方比較板：同一把尺，30 px＝1 m */
      const five = n === 5, bx = 236, k = 27;
      K.cap(c, s, five ? '位移只看起點到終點' : '路徑長：跑過的每一段都要加', five ? 'Displacement: start to finish only' : 'Path length: add every leg of the run');
      const ph = lerp(68, 116, five ? ease(seg(u, 0.2, 0.8)) : 0);
      K.panel(c, 60, 74, 840, ph, COL.dim);
      const a = five ? 1 : ease(seg(u, 0.7, 1.7)), b = five ? 1 : ease(seg(u, 1.9, 2.8));
      label(c, tr('路徑長', 'Path'), 82, 108, K.PATH, 26, 'left');
      K.bar(c, bx, 90, 12 * k * a, 36, K.PATH); K.bar(c, bx + 12 * k + 3, 90, 8 * k * b, 36, K.PATH);
      const txt = (str, px, al) => K.alpha(c, al, () => { c.font = W5.font(24, true); c.fillStyle = COL.deep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, px, 109); });
      txt('12 m', bx + 6 * k, a * 3 - 2); txt('+ 8 m', bx + 16 * k + 3, b * 3 - 2);
      K.alpha(c, five ? 1 : seg(u, 3, 3.5), () => label(c, '20 m', 880, 108, K.PATH, 32, 'right', true));
      if (!five) K.alpha(c, seg(u, 3, 3.5), () => pill(c, tr('路徑長 = 12 + 8 = 20 m', 'Path length = 12 + 8 = 20 m'), 480, 494, K.PATH, 30));
      else {
        const g = ease(seg(u, 1, 2));
        c.save(); [0, 4].forEach(m => K.dash(c, X(m), NY + 48, X(m), NY + 92, COL.green, 2)); c.restore();
        K.disp(c, X(0), 495, X(4 * g), 495, 9);
        K.alpha(c, seg(u, 2, 2.5), () => pill(c, tr('位移 = 4 − 0 = +4 m', 'Displacement = 4 − 0 = +4 m'), X(4) + 28, 495, K.DISP, 28, 'left'));
        K.alpha(c, seg(u, 2.8, 3.3), () => { label(c, tr('位移', 'Displ.'), 82, 158, K.DISP, 26, 'left'); K.disp(c, bx, 158, bx + 4 * k, 158, 11); label(c, '+4 m', 880, 158, K.DISP, 32, 'right', true); });
        K.alpha(c, seg(u, 3.8, 4.3), () => label(c, tr('來回相消，只前進 4 公尺', 'back cancels forward'), bx + 4 * k + 24, 158, COL.white, 24, 'left'));
      }
    }
  });
})();
