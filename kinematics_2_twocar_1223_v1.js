/* ==================================================================
   kinematics_2_twocar_1223_v1.js ｜ 兩車比快慢：x-t 圖看斜率、v-t 圖看高低（twocar）
   4 步：1 兩車起跑（每秒記一次位置）　2 同步畫 x-t 圖　3 同樣 1 秒比上升多少（斜率）　4 同步畫 v-t 圖
   依賴：W5 → K2 → AnimBar。甲 20 m/s、乙 10 m/s，同時從 0 m 出發，跑 4 秒。
   車的位置、時間讀數、表格、圖線都由同一個時間 t（秒）算出。
   顏色：甲 綠｜乙 青｜時間、斜率三角形、重點 黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [12, 13, 14, 14], STARTS = [0, 12, 25, 39], TOTAL = 53;
  const END = 4, R0 = 1, R1 = 6.5, run = u => END * seg(u, R0, R1);             /* 每次都用 5.5 秒播完 4 秒 */
  const A = { zh: '甲', en: 'A', v: 20, col: C.a, y: 92 }, B = { zh: '乙', en: 'B', v: 10, col: C.b, y: 154 }, CARS = [A, B];
  const PX = m => 160 + 6 * m, BOX = { x: 104, y: 254, w: 430, h: 236 }, M = 764;  /* 跑道刻度、圖框、右側文字中心 */
  const name = q => L(q.zh + '車', 'Car ' + q.en);

  function panel(c, x, y, w, h, col) {
    c.fillStyle = '#17332a'; W5.rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = col ? W5.rgba(col, 0.6) : 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
  }
  function dash(c, x0, y0, x1, y1, col) {
    c.save(); c.setLineDash([6, 6]); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  /* 上方：兩條跑道、公尺刻度、時間讀數 */
  function tracks(c, t, a) {
    K2.withA(c, a, () => {
      dash(c, PX(0), 40, PX(0), B.y, 'rgba(246,243,234,0.45)');
      CARS.forEach(q => {
        const x = PX(q.v * t);
        K2.road(c, q.y, { x0: 40, x1: 750 }); T(c, name(q), 40, q.y - 24, { align: 'left', color: q.col });
        if (t > 0) { c.strokeStyle = q.col; c.lineWidth = 6; c.beginPath(); c.moveTo(PX(0), q.y + 7); c.lineTo(x, q.y + 7); c.stroke(); }
        K2.car(c, x, q.y, { color: q.col, sc: 0.72 });
        T(c, Math.round(q.v * t) + ' m', x + 46, q.y - 24, { align: 'left', size: 26, color: q.col });
      });
      [0, 20, 40, 60, 80].forEach(m => {
        c.strokeStyle = C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(PX(m), B.y + 14); c.lineTo(PX(m), B.y + 22); c.stroke();
        T(c, m + ' m', PX(m), B.y + 37, { size: 22, color: C.muted });
      });
      panel(c, 772, 46, 148, 122);
      T(c, L('時間', 'Time'), 846, 76, { color: C.muted }); T(c, (t < END ? t.toFixed(1) : END) + L(' 秒', ' s'), 846, 126, { size: 38, color: C.key });
    });
  }

  /* 步驟 1：每過 1 秒，把兩車的位置記進表格 */
  function start(c, s) {
    const u = s.u, t = run(u), cx = i => 300 + 138 * i, ys = [252, 308, 364];
    tracks(c, t, s.k);
    K2.withA(c, s.k, () => {
      panel(c, 40, 222, 880, 172);
      c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 2; [280, 336].forEach(y => { c.beginPath(); c.moveTo(58, y); c.lineTo(902, y); c.stroke(); });
      T(c, L('時間', 'Time'), 64, ys[0], { align: 'left', color: C.muted });
      CARS.forEach((q, j) => T(c, L(q.zh + '車位置', 'Car ' + q.en + ' at'), 64, ys[j + 1], { align: 'left', size: 26, color: q.col }));
      for (let i = 0; i <= END; i++) {
        const on = t >= i - 1e-9;
        T(c, i + L(' 秒', ' s'), cx(i), ys[0], { size: 26, color: on ? C.key : C.muted });
        if (on) CARS.forEach((q, j) => T(c, q.v * i + ' m', cx(i), ys[j + 1], { size: 30, color: q.col }));
      }
    });
    T(c, L('每過 1 秒：甲車多 20 m，乙車多 10 m', 'Each second: A gains 20 m, B gains 10 m'), 480, 440, { size: 32, a: fin(u, 7) });
    T(c, L('同樣的時間，甲車跑得比較遠，甲車快', 'Same time, A goes farther: A is faster'), 480, 494, { size: 32, color: C.key, a: fin(u, 8.4) });
  }

  function chart(c, vt, a) {
    return K2.axes(c, BOX, { xmax: END, ymax: vt ? 25 : 80, xt: [0, 1, 2, 3, 4], yt: vt ? [0, 10, 20] : [0, 20, 40, 60, 80], a,
      xlab: L('時間 t (s)', 'Time t (s)'), ylab: vt ? L('速度 v (m/s)', 'Velocity v (m/s)') : L('位置 x (m)', 'Position x (m)') });
  }
  /* 兩條圖線畫到時間 t；線尾寫車名 */
  function lines(c, m, t, vt, guide) {
    CARS.forEach(q => {
      const pts = vt ? [[0, q.v], [END, q.v]] : [[0, 0], [END, q.v * END]], e = K2.plot(c, m, pts, { color: q.col, to: t });
      if (guide && t > 0 && t < END) dash(c, BOX.x, e.y, e.x, e.y, q.col);
      T(c, L(q.zh, q.en), e.x + 24, e.y, { size: 26, color: q.col, a: vt ? 1 : clamp01((t - 0.9) / 0.2) });   /* x-t 線分開到字不會疊才寫車名 */
    });
  }
  function say(c, u, rows) { rows.forEach(r => T(c, r[0], M, r[1], { size: r[2], color: r[3], a: fin(u, r[4]) })); }

  function drawXT(c, s) {
    const u = s.u, t = run(u);
    tracks(c, t, 1); const m = chart(c, false, s.k); if (u > R0) lines(c, m, t, false, true);
    say(c, u, [
      [L('車開到哪裡', 'As each car moves,'), 256, L(30, 28), C.white, 1.2], [L('圖上的點就跟到哪裡', 'its dot moves too'), 298, L(30, 28), C.white, 1.2],
      [L('兩條都是斜直線', 'Both are straight lines'), 366, L(30, 28), C.white, 7], [L('兩車都是等速度', 'Both velocities are constant'), 408, L(30, 24), C.white, 7.8],
      [L('甲車的線比較陡', 'A’s line is steeper'), 474, L(36, 32), C.a, 9]
    ]);
  }

  /* 步驟 3：都取第 2 秒到第 3 秒，向右走 1 s，再看上升幾公尺 */
  function slope(c, s) {
    const u = s.u; tracks(c, END, 1); const m = chart(c, false, 1); lines(c, m, END, false);
    CARS.forEach((q, i) => {
      const a = 1 + i * 3, x0 = m.X(2), x1 = m.X(3), y0 = m.Y(2 * q.v), y1 = m.Y(3 * q.v), h = ease(seg(u, a, a + 0.8)), v = ease(seg(u, a + 0.9, a + 1.7));
      if (v >= 1) { c.fillStyle = W5.rgba(C.key, 0.22); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill(); }
      c.strokeStyle = C.key; c.lineWidth = 4; c.lineCap = 'round';
      if (h > 0) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * h, y0); if (v > 0) c.lineTo(x1, y0 + (y1 - y0) * v); c.stroke(); }
      T(c, '1 s', (x0 + x1) / 2, y0 + 18, { size: 22, color: C.key, a: fin(u, a + 0.4) });
      T(c, q.v + ' m', x1 + 10, (y0 + y1) / 2 + (i ? 7 : 4), { size: 24, align: 'left', color: C.key, a: fin(u, a + 1.3) });
      K2.withA(c, fin(u, a + 1.7), () => {
        const y = 222 + i * 104; panel(c, 600, y, 328, 92, q.col);
        T(c, L(q.zh + '車：1 秒上升 ' + q.v + ' m', 'Car ' + q.en + ': up ' + q.v + ' m in 1 s'), M, y + 27, { size: 25, color: q.col });
        T(c, L('斜率 ', 'Slope ') + q.v + ' ÷ 1 = ' + q.v + ' m/s', M, y + 65, { size: 26 });
      });
    });
    say(c, u, [[L('斜率就是速度', 'Slope = velocity'), 456, 30, C.white, 7.6], [L('線越陡，車越快', 'Steeper means faster'), 502, L(38, 30), C.key, 8.8]]);
  }

  function drawVT(c, s) {
    const u = s.u, t = run(u);
    tracks(c, t, 1); const m = chart(c, true, s.k); if (u > R0) lines(c, m, t, true);
    say(c, u, [
      [L('速度一直沒變', 'Velocity never changes,'), 256, L(30, 27), C.white, 1.2], [L('所以畫出水平線', 'so the lines are level'), 298, L(30, 27), C.white, 1.2],
      [L('甲 20 m/s，乙 10 m/s', 'A: 20 m/s, B: 10 m/s'), 356, 28, C.white, 7], [L('線越高，車越快', 'Higher means faster'), 408, L(38, 32), C.key, 8],
      [L('x-t 圖比陡，v-t 圖比高', 'x-t: compare steepness'), L(474, 460), L(28, 27), C.white, 9.6], [L('', 'v-t: compare height'), 498, 27, C.white, 9.6]
    ]);
  }

  W5.register('twocar', {
    canvas: 'cvs-twocar', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) start(c, s); else if (s.n === 2) drawXT(c, s); else if (s.n === 3) slope(c, s); else drawVT(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
