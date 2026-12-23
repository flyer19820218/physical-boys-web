/* ==================================================================
   kinematics_2_qiang_1223_v1.js ｜ 小強的 x-t 圖：山峰、谷底就是掉頭（qiang）
   5 步：1 0～3 秒往 ＋ 走　2 第一次掉頭（t＝3）　3 第二次（t＝6）　4 第三次（t＝9）　5 回到原點（t＝12），共 3 次
   依賴：W5 → M3 → K2 → AnimBar。左圖的點與右邊立起來的路共用同一個縱軸換算，高度永遠對齊；位置、圖線都由同一個 t 算出。
   顏色：x 線、位置 青｜掉頭 黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [10, 12, 13, 13, 14], STARTS = [0, 10, 22, 35, 48], TOTAL = 62;
  const XT = [[0, 0], [3, 3], [6, -3], [9, 3], [12, 0]], TURN = [3, 6, 9], TX = 806;
  const BOX = { x: 76, y: 136, w: 520, h: 294 };
  if (window.M3) M3.preload(['running']);

  /* 每一步 [u, t] 的時間表：掉頭那一刻停住，讓老師講 */
  const KEYS = [[[1, 0], [5.5, 3]], [[0, 3], [4, 3], [7, 4.5]], [[0.8, 4.5], [3.8, 6], [6.4, 6], [9, 7.5]], [[0.8, 7.5], [3.8, 9], [6.4, 9], [9, 10.5]], [[0.8, 10.5], [4, 12]]];
  const FLIP = [99, 1.2, 4.4, 4.4, 99];                /* 這一步第幾秒轉身 */
  const walked = t => t <= 3 ? t : t <= 9 ? 3 + 2 * (t - 3) : 15 + (t - 9);

  function dash(c, x0, y0, x1, y1, col, w) {
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  function badge(c, n, a, pop) {
    K2.withA(c, a, () => {
      c.fillStyle = '#17332a'; W5.rr(c, 396, 32, 224, 46, 12); c.fill(); c.strokeStyle = W5.rgba(C.key, 0.6); c.lineWidth = 2; c.stroke();
      T(c, L('掉頭次數', 'Turns'), 414, 56, { align: 'left' }); T(c, String(n), 596, 56, { align: 'right', size: 34 + 8 * pop, color: C.key });
    });
  }

  W5.register('qiang', {
    canvas: 'cvs-qiang', steps: STEPS,
    draw(c, s) {
      const u = s.u, n = s.n, i = n - 1, t = K2.at(KEYS[i], u), x = K2.at(XT, t), turned = u >= FLIP[i], a = n === 1 ? s.k : 1;
      const cnt = n === 1 ? 0 : n === 5 ? 3 : n - 2 + (turned ? 1 : 0), down = cnt % 2 === 1, moving = K2.at(KEYS[i], u + 0.02) > t;
      const m = K2.axes(c, BOX, { xmax: 12, ymin: -3, ymax: 3, yt: [-3, -2, -1, 0, 1, 2, 3], a });
      K2.withA(c, a, () => {
        T(c, L('位置 x (m)', 'Position x (m)'), 68, 60, { align: 'left', size: 22, color: C.x });
        [3, 6, 9, 12].forEach(q => T(c, String(q), m.X(q), m.Y(0) + 20, { size: 22, color: C.muted }));
        T(c, 't (s)', m.X(12) + 22, m.Y(0) + 20, { align: 'left', size: 22 });
        T(c, L('把直路立起來看', 'Road stood upright'), TX, 46, { size: 22, color: C.muted });
        K2.vtrack(c, TX, m.Y, [-3, -2, -1, 0, 1, 2, 3]);
      });
      if (t > 0) K2.plot(c, m, XT, { color: C.x, to: t, dot: false });

      /* 掉頭標記：圓圈＋次序；第 5 步依序點名 */
      TURN.forEach((q, j) => {
        if (j >= cnt) return;
        const y = m.Y(K2.at(XT, q)), now = n === 5 ? Math.max(0, 1 - Math.abs(u - (5 + j * 0.9)) / 0.5) : (j === n - 2 ? Math.max(0, 1 - (u - FLIP[i]) / 0.7) : 0);
        c.strokeStyle = C.key; c.lineWidth = 4; c.beginPath(); c.arc(m.X(q), y, 13 + 7 * now, 0, TAU); c.stroke();
        T(c, L('掉頭 ', 'Turn ') + (j + 1), m.X(q), y + (j === 1 ? 32 : -32), { color: C.key, size: 24 });
      });

      /* 同一個高度：圖上的點 ── 路上的人 */
      K2.withA(c, a, () => {
        dash(c, m.X(t), m.Y(x), TX, m.Y(x), C.x, 3);
        K2.climber(c, TX, m.Y(x), { down, phase: walked(t) * 3.14 });
        c.fillStyle = C.x; [m.X(t), TX].forEach(px => { c.beginPath(); c.arc(px, m.Y(x), 9, 0, TAU); c.fill(); });
        if (moving) { const y = m.Y(x), d = down ? 1 : -1; W5.arrow(c, 906, y - 26 * d, 906, y + 26 * d, C.white, 6, 20); }
      });
      const pop = n > 1 && n < 5 && turned ? Math.max(0, 1 - (u - FLIP[i]) / 0.6) : 0;
      badge(c, cnt, a, pop);

      const say = (zh, en, from, to) => K2.withA(c, fin(u, from) * (to ? 1 - fin(u, to) : 1), () => T(c, L(zh, en), 348, 508, { size: L(28, 25), color: C.key }));
      if (n === 1) { say('線往上：往 ＋ 方向走', 'Line goes up: moving in +', 1.6, 6.2); say('到了山峰，接下來呢？', 'At the peak: what happens next?', 6.8); }
      if (n === 2) say('山峰：從往 ＋ 變成往 −，掉頭', 'Peak: + becomes −, he turns back', 1.6);
      if (n === 3) say('谷底：從往 − 變成往 ＋，也是掉頭', 'Valley: − becomes +, he turns again', 4.8);
      if (n === 4) say('又一個山峰，又掉頭一次', 'Another peak, another turn', 4.8);
      if (n === 5) { say('t＝12 秒，回到原點', 't = 12 s: back at 0', 3.6, 7); say('山峰、谷底＝掉頭，共 3 次', 'Peaks and valleys = 3 turns', 7.6); }
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
