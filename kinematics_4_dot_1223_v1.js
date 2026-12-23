/* kinematics_4 ｜ k4dot 打點計時器（4 步）：1 固定時間打一點　2 車子拉著紙帶走　3 點記下位置　4 快慢看點距
   慢動作：真實 0.1 s ＝ 畫面 PER 秒。第 k 點位置＝針 x ＋ S(t) − S(k)，第 0 點最靠近車（最右）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, seg } = K4;
  const TX = 150, TH = 40, NUM = 7;

  function slow(c, x, y) { P(c, 1, L('慢動作：打點計時器每 0.1 秒打一下', 'Slow motion: one dot every 0.1 s'), x, y, C.white, 22); }

  /* 一整組：計時器＋紙帶＋車。tau＝已過幾個 0.1 s（可為小數），gap＝每 0.1 s 走的 px */
  function rig(c, y, tau, gap, o) {
    o = o || {};
    const s = o.s || 1, S = tau * gap, off = o.off || 70, end = TX + off + S, n = Math.min(o.max == null ? 99 : o.max, Math.floor(tau + 1e-6));
    K4.table(c, y - 56 * s, y + 44 * s);
    K4.timer(c, TX, y, 0, 'back', s);
    K4.tape(c, 0, end + 12, y, TH * s);
    for (let k = 0; k <= n; k++) {
      const hot = o.first && k === 0;
      K4.dot(c, TX + S - k * gap, y, 6 * s + 0.5, hot ? { ring: C.key } : null);
    }
    K4.timer(c, TX, y, o.lift, 'front', s);
    K4.cart(c, end + 6, y + 24 * s, { s, dist: S, col: o.col, rope: 990 - end });
    K4.clip(c, end + 6, y, TH * s);
    return { end, S };
  }

  function step1(c, s) {
    const u = s.u, PER = 1, y = 300, n = Math.min(5, Math.floor(u / PER)), on = u < 5.3;
    P(c, 1, L('慢動作：每 0.1 秒打一下（10 Hz）', 'Slow motion: one dot every 0.1 s (10 Hz)'), 480, 46, C.white, 22);
    rig(c, y, 0, 0, { lift: on && u > 0.5 ? K4.lift(u, PER) : 1, max: -1 });
    if (n >= 1) K4.dot(c, TX, y, 6.5);
    K4.timer(c, TX, y, on && u > 0.5 ? K4.lift(u, PER) : 1, 'front');
    T(c, 1, L('打點計時器', 'Ticker timer'), 112, 160, C.white, 24);
    T(c, 1, L('紙帶不動', 'Tape at rest'), 460, 372, C.white, 24);
    /* 打點時刻燈號 */
    for (let i = 1; i <= 5; i++) {
      const x = 470 + (i - 1) * 100, lit = n >= i, f = lit ? 1 - seg(u, i * PER, i * PER + 0.5) : 0;
      if (i < 5) K4.line(c, [[x + 16, 120], [x + 84, 120]], n > i ? C.key : 'rgba(246,243,234,0.3)', 3);
      if (f > 0) W5.glow(c, x, 120, 34, C.key, 0.8 * f);
      c.beginPath(); c.arc(x, 120, 13, 0, 7); c.fillStyle = lit ? C.key : '#29473d'; c.fill();
      T(c, lit ? 1 : 0.45, '0.' + i + ' s', x, 156, lit ? C.key : C.white, 22);
    }
    T(c, 1, L('打點時刻', 'Dot times'), 432, 120, C.white, 22, 'right');
    /* 放大鏡 */
    const mx = 330, my = 446, a = fin(u, 1, 0.5);
    A(c, a, () => {
      K4.line(c, [[TX + 8, y + 8], [mx - 42, my - 22]], C.key, 2.5, [7, 6]);
      c.save(); c.beginPath(); c.arc(mx, my, 48, 0, 7); c.fillStyle = '#f3ead3'; c.fill(); c.lineWidth = 5; c.strokeStyle = C.key; c.stroke(); c.restore();
      for (let i = 0; i < n; i++) K4.dot(c, mx, my, 17 + i * 0.6, { col: 'rgba(39,50,74,' + (0.45 + 0.1 * i) + ')' });
    });
    P(c, a, L('打了 ' + n + ' 下，都疊在同一處', n + (n > 1 ? ' hits, all on one spot' : ' hit, on one spot')), mx + 74, my, C.white, 24, 'left');
    P(c, fin(u, 5.6, 0.6), L('紙帶不動，只有一個點', 'Tape at rest: just one dot'), 640, 505, C.key, 26);
  }

  const G = 70, Y2 = 290, PER2 = 0.85;
  function step2(c, s) {
    const u = s.u, tau = Math.min(NUM, Math.max(0, (u - 0.5) / PER2)), run = tau < NUM;
    slow(c, 480, 46);
    const r = rig(c, Y2, tau, G, { first: true, lift: run ? (tau > 0 ? K4.lift(tau, 1) : 0) : 0 });
    T(c, 1, L('打點計時器', 'Ticker timer'), 112, 156, C.white, 24);
    P(c, 1, L('時間 ', 'Time ') + (tau / 10).toFixed(2) + ' s', 480, 112, C.key, 26);
    if (run && tau > 0) W5.arrow(c, r.end + 26, Y2 - 72, r.end + 118, Y2 - 72, C.v, 6, 17);
    T(c, run ? 1 : 0, L('車往右', 'Moving right'), r.end + 72, Y2 - 100, C.v, 24);
    /* 第 0 點跟著車走 */
    const x0 = TX + r.S;
    A(c, fin(u, 0.9, 0.5), () => W5.arrow(c, x0, 384, x0, Y2 + 28, C.key, 3.5, 13));
    T(c, fin(u, 0.9, 0.5), L('最早打的點', 'First dot'), Math.max(x0, 190), 404, C.key, 24);
    A(c, fin(u, 6.7, 0.5), () => W5.arrow(c, TX, 384, TX, Y2 + 28, C.white, 3.5, 13));
    T(c, fin(u, 6.7, 0.5), L('最新打的點', 'Newest dot'), TX, 404, C.white, 24);
    K4.cap(c, fin(u, 7, 0.6), L('最早打的點離車最近，最新的點靠近計時器', 'First dot: nearest the cart. Newest: at the timer'), C.key, 480);
  }

  function step3(c, s) {
    const u = s.u, X = k => TX + (NUM - k) * G;
    rig(c, Y2, NUM, G, { lift: 1 });
    T(c, 1, L('第幾點', 'Dot no.'), 62, 356, C.x, 22);
    for (let k = 0; k <= NUM; k++) {
      const a = fin(u, 0.3 + k * 0.45, 0.35);
      A(c, a, () => K4.dot(c, X(k), Y2, 6.5, { ring: C.x }));
      T(c, a, String(k), X(k), 356, C.x, 28);
      if (k < NUM) {
        const b = fin(u, 0.55 + k * 0.45, 0.35);
        A(c, b, () => K4.brace(c, X(k + 1) + 5, X(k) - 5, 392, 1, C.key, 3));
        T(c, b, '0.1 s', X(k) - G / 2, 424, C.key, 22);
      }
    }
    P(c, fin(u, 0.3, 0.5), L('一個點＝那一刻的位置', 'One dot = position at that moment'), 480, 58, C.x, 26);
    T(c, fin(u, 0.8, 0.5), L('第一點（編號 0）最早打、最靠近車', 'Dot 0: first, nearest the cart'), 620, 180, C.white, 24);
    A(c, fin(u, 0.8, 0.5), () => W5.arrow(c, X(0), 198, X(0), Y2 - 28, C.white, 3, 12));
    A(c, fin(u, 4, 0.5), () => W5.arrow(c, 760, 122, 330, 122, C.key, 4, 15));
    T(c, fin(u, 4, 0.5), L('時間越來越晚', 'Later in time'), 312, 122, C.key, 24, 'right');
    K4.cap(c, fin(u, 4.8, 0.6), L('相鄰兩點，時間都差 0.1 s', 'Neighbouring dots are always 0.1 s apart'));
  }

  function step4(c, s) {
    const u = s.u, PER = 0.72, tau = Math.min(NUM, Math.max(0, (u - 0.4) / PER)), sc = 0.82, l = tau < NUM ? K4.lift(tau, 1) : 0;
    const rows = [[172, 32, C.a, '慢車', 'Slow cart', '點距小：點密', 'Small gaps: dots close'], [378, 76, C.v, '快車', 'Fast cart', '點距大：點疏', 'Big gaps: dots far apart']];
    rows.forEach((r, i) => {
      const q = rig(c, r[0], tau, r[1], { s: sc, off: 60, lift: l, col: i ? '#e8745f' : '#46b86a' });
      T(c, 1, L(r[3], r[4]), 250, r[0] - 72, C.white, 26, 'left');
      if (tau >= NUM) {
        const a = fin(u, 5.6, 0.5), x1 = TX + NUM * r[1];
        A(c, a, () => K4.brace(c, x1 - r[1], x1, r[0] + 24, 1, C.key, 3.5, 12));
        T(c, a, '0.1 s', x1 - r[1] / 2, r[0] + 56, C.key, 22);
        P(c, a, L(r[5], r[6]), 400, r[0] - 72, C.key, 24, 'left');
      }
      return q;
    });
    T(c, tau < NUM ? 1 : 0, L('慢動作，兩車同時打點', 'Slow motion, same timer'), 700, 275, C.white, 22);
    K4.cap(c, fin(u, 6.3, 0.6), L('時間一樣，點距越大，車子越快', 'Same time: bigger gap means faster'), C.key, 500);
  }

  W5.register('k4dot', { canvas: 'cvs-k4dot', steps: [8, 9, 8, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
