/* ==================================================================
   kinematics_2_threecar_1223_v1.js ｜ 三車比斜率：x-t 圖轉成 v-t 圖，再實際賽跑（threecar）
   4 步：1 三條 x-t 線比陡　2 在 t＝3 s 比位移　3 位移 ÷ 時間，畫成 v-t 圖　4 三車賽跑，兩張圖同步畫
   依賴：W5 → K2 → AnimBar。乙 2、丙 1.2、甲 0.6（m/s），時間 3 秒；所有位置、圖線都由同一個 t 算出。
   顏色沿用題目的圖：乙 綠｜丙 珊瑚｜甲 青；時間、重點 黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [11, 13, 15, 14], STARTS = [0, 11, 24, 39], TOTAL = 53, END = 3;
  const CARS = [{ zh: '乙', en: 'B', v: 2, d: 6, col: C.a }, { zh: '丙', en: 'C', v: 1.2, d: 3.6, col: C.c }, { zh: '甲', en: 'A', v: 0.6, d: 1.8, col: C.b }];   /* 由快到慢 */
  const nm = q => L(q.zh, q.en), name = q => L(q.zh + '車', 'Car ' + q.en), M = 752;
  const BIG = { x: 92, y: 84, w: 430, h: 392 };

  function panel(c, x, y, w, h, col) {
    c.fillStyle = '#17332a'; W5.rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = col ? W5.rgba(col, 0.6) : 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
  }
  function dash(c, x0, y0, x1, y1, col, w) {
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  /* 時間軸名稱寫在 t＝3 的左邊，不壓到鉛直線；圖很矮時（box.out）改寫在圖外右下 */
  function axes(c, box, o) { T(c, L('時間 t (s)', 'Time t (s)'), box.x + box.w + (box.out ? 18 : -12), box.y + box.h + (box.out ? 20 : -20), { align: box.out ? 'left' : 'right', size: 22, a: o.a }); return K2.axes(c, box, o); }
  const xtAxes = (c, box, a, yt) => axes(c, box, { xmax: END, ymax: 6, xt: [1, 2, 3], yt: yt || [0, 1, 2, 3, 4, 5, 6], a, ylab: L('位置 x (m)', 'Position x (m)') });
  const vtAxes = (c, box, a) => axes(c, box, { xmax: END, ymax: 2.2, xt: [1, 2, 3], yt: [0, 0.6, 1.2, 2], a, ylab: L('速度 v (m/s)', 'Velocity v (m/s)') });
  /* 線尾車名等三條線分開、字不會疊了才出現 */
  function xLine(c, m, q, t) { const e = K2.plot(c, m, [[0, 0], [END, q.d]], { color: q.col, to: t }); T(c, nm(q), e.x + 24, e.y, { size: 26, color: q.col, a: clamp01((0.6 * t * m.box.h / 6 - 26) / 5) }); return e; }
  function vLine(c, m, q, t) { const e = K2.plot(c, m, [[0, q.v], [END, q.v]], { color: q.col, to: t }); if (t > 0.2) T(c, nm(q), e.x + 24, e.y, { size: 26, color: q.col }); }

  /* 步驟 1：三條線一起畫，再由陡到緩點名 */
  function three(c, s) {
    const u = s.u, t = END * seg(u, 1, 4.6), m = xtAxes(c, BIG, s.k);
    if (u > 1) CARS.forEach(q => xLine(c, m, q, t));
    T(c, L('三車同時從 0 m 出發', 'All start together at 0 m'), M, 96, { size: L(30, 28), a: fin(u, 0.4) });
    [L('最陡', 'steepest'), L('第二陡', 'middle'), L('最緩', 'flattest')].forEach((w, i) => K2.withA(c, fin(u, 5 + i * 0.8), () => {
      const q = CARS[i], y = 146 + i * 84, x = 606, sl = Math.atan2(q.v * BIG.h / 6, BIG.w / 3), dx = Math.cos(sl) * 34, dy = Math.sin(sl) * 34;
      panel(c, 584, y, 336, 70, q.col);
      c.strokeStyle = q.col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 36 - dx, y + 35 + dy); c.lineTo(x + 36 + dx, y + 35 - dy); c.stroke();
      T(c, L(q.zh + '車的線', 'Line ' + q.en), 698, y + 36, { align: 'left', size: 26, color: q.col }); T(c, w, 902, y + 36, { align: 'right', size: L(30, 26) });
    }));
    T(c, L('陡，代表什麼？', 'What does steep mean?'), M, 456, { size: L(36, 30), color: C.key, a: fin(u, 8) });
  }

  /* 步驟 2：畫鉛直線 t＝3 s，每條線的交點對到位置軸，右邊用長條比位移 */
  function same(c, s) {
    const u = s.u, m = xtAxes(c, BIG, 1), g = ease(seg(u, 0.8, 1.8));
    CARS.forEach(q => xLine(c, m, q, END));
    if (g > 0) { c.strokeStyle = C.key; c.lineWidth = 4; c.beginPath(); c.moveTo(m.X(3), m.Y(0)); c.lineTo(m.X(3), m.Y(0) - (BIG.h + 14) * g); c.stroke(); }
    T(c, 't = 3 s', m.X(3), 50, { size: 26, color: C.key, a: fin(u, 1.6) });
    T(c, L('都看第 3 秒，比位移', 'At 3 s, compare displacement'), M, 96, { size: L(30, 25), a: fin(u, 1.8) });
    [L('跑最遠', 'Farthest'), L('居中', 'Middle'), L('最近', 'Nearest')].forEach((w, i) => {
      const q = CARS[i], a = 2.8 + i * 1.5, y = 164 + i * 88, h = ease(seg(u, a, a + 0.7)), b = ease(seg(u, a + 0.5, a + 1.2));
      if (h > 0) { dash(c, m.X(3), m.Y(q.d), m.X(3) - BIG.w * h, m.Y(q.d), q.col, 3); c.fillStyle = q.col; c.beginPath(); c.arc(m.X(3), m.Y(q.d), 10, 0, Math.PI * 2); c.fill(); }
      T(c, name(q), 596, y, { align: 'left', size: 26, color: q.col, a: fin(u, a + 0.3) });
      T(c, w, 920, y, { align: 'right', size: 26, a: fin(u, a + 1) });
      if (b > 0) { c.fillStyle = q.col; W5.rr(c, 596, y + 20, 38 * q.d * b, 28, 5); c.fill(); }
      T(c, q.d + ' m', 596 + 38 * q.d + 12, y + 35, { align: 'left', size: 28, color: q.col, a: fin(u, a + 0.9) });
    });
    T(c, L('同樣 3 秒，跑得遠就是快', 'Same 3 s: farther = faster'), M, 440, { size: L(30, 26), a: fin(u, 7.8) });
    T(c, L('線越陡，速度越大', 'Steeper = higher velocity'), M, 490, { size: L(36, 27), color: C.key, a: fin(u, 9) });
  }

  /* 步驟 3：左邊取一條線，下方算出速度，右邊畫出同色水平線 */
  function turn(c, s) {
    const u = s.u, m = xtAxes(c, { x: 84, y: 82, w: 320, h: 250 }, s.k, [0, 2, 4, 6]), n = vtAxes(c, { x: 560, y: 82, w: 320, h: 250 }, s.k);
    K2.withA(c, s.k, () => CARS.forEach(q => xLine(c, m, q, END)));
    CARS.forEach((q, i) => {
      const a = 1.2 + i * 2.4, x = 40 + i * 300;
      const on = fin(u, a) * (1 - fin(u, a + 2.2));
      K2.withA(c, on, () => { c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.arc(m.X(3), m.Y(q.d), 13, 0, Math.PI * 2); c.stroke(); });
      K2.withA(c, fin(u, a), () => {
        panel(c, x, 380, 280, 80, q.col); T(c, L(nm(q) + '車：位移 ÷ 時間', 'Car ' + q.en + ': displ. ÷ time'), x + 140, 402, { size: 22, color: q.col });
      });
      T(c, q.d + ' ÷ 3 = ' + q.v + ' m/s', x + 140, 437, { size: 27, a: fin(u, a + 0.6) });
      if (u > a + 1.2) vLine(c, n, q, END * ease(seg(u, a + 1.2, a + 2.1)));
    });
    K2.withA(c, fin(u, 1.2), () => W5.arrow(c, 446, 207, 490, 207, C.key, 7, 20));
    T(c, L('x-t 圖上越陡，v-t 圖上就越高', 'Steeper on x-t becomes higher on v-t'), 480, 500, { size: L(34, 30), color: C.key, a: fin(u, 9) });
  }

  /* 步驟 4：三車賽跑，x-t 與 v-t 同時畫 */
  function race(c, s) {
    const u = s.u, t = END * seg(u, 1.2, 7.2), PX = d => 160 + 80 * d;
    K2.withA(c, s.k, () => {
      dash(c, PX(0), 40, PX(0), 176, 'rgba(246,243,234,0.45)');
      CARS.forEach((q, i) => {
        const y = 80 + i * 48, x = PX(q.v * t);
        K2.road(c, y, { x0: 40, x1: 750 }); T(c, name(q), 40, y - 20, { align: 'left', color: q.col });
        if (t > 0) { c.strokeStyle = q.col; c.lineWidth = 6; c.beginPath(); c.moveTo(PX(0), y + 6); c.lineTo(x, y + 6); c.stroke(); }
        K2.car(c, x, y, { color: q.col, sc: 0.56 }); T(c, (q.v * t).toFixed(1) + ' m', x + 36, y - 19, { align: 'left', size: 24, color: q.col });
      });
      [0, 1, 2, 3, 4, 5, 6].forEach(d => T(c, d + ' m', PX(d), 206, { size: 22, color: C.muted }));
      panel(c, 772, 44, 148, 122); T(c, L('時間', 'Time'), 846, 74, { color: C.muted }); T(c, (t < END ? t.toFixed(1) : END) + L(' 秒', ' s'), 846, 124, { size: 38, color: C.key });
      const m = xtAxes(c, { x: 84, y: 276, w: 330, h: 166, out: true }, 1, [0, 2, 4, 6]), n = vtAxes(c, { x: 560, y: 276, w: 330, h: 166 }, 1);
      if (u > 1.2) CARS.forEach(q => { xLine(c, m, q, t); vLine(c, n, q, t); });
    });
    T(c, L('跑在前面的車：x-t 線最陡，v-t 線最高', 'The leader: steepest on x-t, highest on v-t'), 480, 506, { size: L(32, 30), color: C.key, a: fin(u, 7.8) });
  }

  W5.register('threecar', {
    canvas: 'cvs-threecar', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) three(c, s); else if (s.n === 2) same(c, s); else if (s.n === 3) turn(c, s); else race(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
