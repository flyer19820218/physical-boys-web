/* kinematics_xt_1223_v1.js ｜ kxt：上半跑道、下半 x-t 圖同步；0～6 s 跑到 12 m，6～10 s 跑回 4 m */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp } = W5, K = KN;
  const X = m => 70 + 57.5 * m, GY = 98, RB = 176, F1 = 146, F2 = 166, NY = 192;                         /* 跑道 */
  const GX = t => 90 + 50 * t, GYm = m => 486 - 15.6 * m, PX = 680, PW = 256;                    /* 圖 */
  const pos = t => t <= 6 ? 2 * t : 12 - 2 * (t - 6);

  function grid(c, a) {
    c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(23,51,42,0.75)'; c.fillRect(GX(0), GYm(14), GX(10) - GX(0), GYm(0) - GYm(14));
    c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.5;
    for (let t = 0; t <= 10; t++) { c.beginPath(); c.moveTo(GX(t), GYm(0)); c.lineTo(GX(t), GYm(14)); c.stroke(); }
    for (let m = 0; m <= 14; m += 2) { c.beginPath(); c.moveTo(GX(0), GYm(m)); c.lineTo(GX(10), GYm(m)); c.stroke(); }
    c.restore();
  }
  function axes(c, ax, ay) {
    if (ax > 0) { W5.arrow(c, GX(0), GYm(0), lerp(GX(0), GX(10) + 26, ax), GYm(0), COL.white, 4, 15); K.alpha(c, ax * 3 - 2, () => { for (let t = 0; t <= 10; t += 2) label(c, '' + t, GX(t), GYm(0) + 23, COL.white, 22, 'center', true); label(c, 't (s)', GX(10) + 54, GYm(0) - 22, COL.white, 24, 'center'); }); }
    if (ay > 0) { W5.arrow(c, GX(0), GYm(0), GX(0), lerp(GYm(0), GYm(14) - 18, ay), COL.white, 4, 15); K.alpha(c, ay * 3 - 2, () => { for (let m = 4; m <= 12; m += 4) label(c, '' + m, GX(0) - 12, GYm(m), COL.white, 22, 'right', true); label(c, 'x (m)', GX(0) + 16, GYm(14) - 14, COL.white, 24, 'left'); }); }
  }
  function curve(c, t) {                                      /* 位置紀錄線：青（位置）；路徑長、位移另外標 */
    if (t <= 0) return; c.save(); c.lineJoin = c.lineCap = 'round';
    const go = () => { c.beginPath(); c.moveTo(GX(0), GYm(0)); c.lineTo(GX(Math.min(t, 6)), GYm(pos(Math.min(t, 6)))); if (t > 6) c.lineTo(GX(t), GYm(pos(t))); c.stroke(); };
    c.strokeStyle = W5.rgba(K.POS, 0.25); c.lineWidth = 14; go(); c.strokeStyle = K.POS; c.lineWidth = 6; go(); c.restore();
  }
  const row = (c, y, a, color, t, z) => K.alpha(c, a, () => label(c, t, PX + 18, y, color, z || 24, 'left'));

  W5.register('kxt', {
    canvas: 'cvs-kxt', steps: [6, 7.5, 5, 6, 7.5],
    draw(c, s) {
      const n = s.n, u = s.u, e = k => seg(u, k, k + 0.5);
      const t = n === 1 ? 0 : n === 2 ? 6 * seg(u, 0.7, 6) : n === 3 ? 6 : n === 4 ? 6 + 4 * seg(u, 0.8, 4.4) : 10, x = pos(t);
      K.street(c, GY, RB);
      c.save(); c.fillStyle = 'rgba(168,84,58,0.55)'; c.fillRect(0, 122, 960, 52); c.fillStyle = 'rgba(246,243,234,0.6)'; c.fillRect(0, 122, 960, 2); c.restore();
      const caps = [['位置－時間圖：橫看時間，直看位置', 'Position–time graph: time across, position up'], ['向前跑：位置變大，線往上', 'Running forward: x grows, the line rises'],
        ['折返的瞬間：線走到最高點', 'The moment he turns: the top of the line'], ['往回跑：位置變小，線往下', 'Running back: x shrinks, the line falls'],
        ['會讀圖，就知道他怎麼跑', 'Read the graph to know how he ran']][n - 1];
      K.cap(c, s, caps[0], caps[1]);

      /* 跑道 */
      const FOOT = n === 3 ? lerp(F1, F2, ease(seg(u, 0.8, 1.3))) : n > 3 ? F2 : F1;
      if (t > 0) K.trail(c, [[X(0), F1], [X(2 * Math.min(t, 6)), F1]], 6);
      if (t > 6) K.trail(c, [[X(12), F2], [X(x), F2]], 6);
      const mv = (n === 2 && t > 0 && t < 6) || (n === 4 && t > 6 && t < 10);
      K.numline(c, { X, y: NY, from: 0, to: 14, step: 2 });
      if (mv) K.run(c, X(x), FOOT, 82, n === 4 ? -1 : 1, x); else K.stand(c, X(x), FOOT, 84, n === 3 && u > 0.8 || n > 3 ? -1 : 1);
      K.dot(c, X(x), NY, 8);

      /* 圖 */
      const g1 = n === 1 ? ease(seg(u, 0.4, 1.3)) : 1, g2 = n === 1 ? ease(seg(u, 1.8, 2.7)) : 1;
      grid(c, n === 1 ? seg(u, 2.7, 3.4) : 1); axes(c, g1, g2);
      K.panel(c, PX, 246, PW, 276, COL.dim);
      curve(c, t);
      const px = GX(t), py = GYm(x);
      if (n > 1) { if (x > 0.3 && n < 5) { K.dash(c, px, py, px, GYm(0), COL.dim, 2); K.dash(c, px, py, GX(0), py, COL.dim, 2); } }
      if (n >= 3) {
        const q = n === 3 ? ease(seg(u, 0.4, 1)) : 1; const r = 15 + (n === 3 ? 4 * Math.sin(u * 5) * (1 - seg(u, 3.4, 4.4)) : 0);
        c.save(); c.globalAlpha *= q; c.strokeStyle = COL.coral; c.lineWidth = 4; c.beginPath(); c.arc(GX(6), GYm(12), r, 0, W5.TAU); c.stroke(); c.restore();
        K.alpha(c, q, () => label(c, tr('折返', 'turn'), GX(6) + 26, GYm(12) - 14, COL.coral, 24, 'left'));
      }
      if (n > 1 || g2 === 1) K.dot(c, px, py, 9);

      if (n === 1) {
        row(c, 284, e(0.6), COL.white, tr('橫軸：時間 t', 'Across: time t'), 26); row(c, 320, e(0.9), COL.dim, tr('單位：秒', 'in seconds'));
        row(c, 376, e(2), K.POS, tr('縱軸：位置 x', 'Up: position x'), 26); row(c, 412, e(2.3), COL.dim, tr('單位：公尺', 'in metres'));
        row(c, 470, e(3.6), COL.white, tr('起點：0 s，0 m', 'Start: 0 s, 0 m'));
      } else if (n < 5) {
        label(c, 't = ' + (mv ? t.toFixed(1) : Math.round(t)) + ' s', PX + 18, 284, COL.white, 28, 'left', true); label(c, 'x = ' + (mv ? x.toFixed(1) : Math.round(x)) + ' m', PX + 18, 326, K.POS, 28, 'left', true);
        const T = n === 2 ? [['每秒往右 2 m', '2 m right per s'], ['線一路往上', 'line goes up']] : n === 3 ? [['這裡最遠：12 m', 'Farthest: 12 m'], ['接著轉身往回', 'then he turns back']] : [['每秒往左 2 m', '2 m left per s'], ['線一路往下', 'line goes down']];
        const k = n === 3 ? 1.2 : 1; row(c, 398, e(k), COL.white, tr(...T[0])); row(c, 438, e(k + 0.6), n === 3 ? COL.white : COL.yellow, tr(...T[1]));
        if (n === 4) row(c, 490, e(4.6), COL.white, tr('停在 4 m', 'stops at 4 m'));
        if (n === 2) row(c, 490, e(6.1), COL.white, tr('6 s 時到 12 m', 'at 12 m after 6 s'));
      } else {
        K.dash(c, GX(10), GYm(4), GX(0), GYm(4), W5.rgba(K.DISP, 0.8), 2);
        K.alpha(c, e(1.6), () => { K.disp(c, GX(9.35), GYm(0), GX(9.35), GYm(4), 8); label(c, '+4 m', GX(9.35) - 14, GYm(1.7), K.DISP, 24, 'right', true); });
        K.alpha(c, e(3.4), () => { label(c, '12 m', GX(3) - 18, GYm(6) - 20, K.PATH, 24, 'right', true); label(c, '8 m', GX(8) + 16, GYm(8) - 20, K.PATH, 24, 'left', true); });
        row(c, 282, e(0.5), COL.coral, tr('最高點：折返', 'Top: turning point')); 
        row(c, 326, e(1.6), K.DISP, tr('最後高度 4 m', 'Final height 4 m')); row(c, 364, e(2.2), K.DISP, tr('位移 = +4 m', 'Displ. = +4 m'), 28);
        row(c, 420, e(3.4), K.PATH, tr('上升 12，下降 8', 'Up 12, down 8')); row(c, 458, e(4.2), K.PATH, tr('路徑長 = 20 m', 'Path = 20 m'), 28);
        if (n === 5) K.dot(c, px, py, 9);
      }
    }
  });
})();
