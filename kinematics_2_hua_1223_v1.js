/* ==================================================================
   kinematics_2_hua_1223_v1.js ｜ 小華的 v-t 圖：v 穿過 0 才掉頭，山峰谷底是走最快（hua）
   5 步：1 看紅色 v 線　2 畫藍色 x 線、人同步走　3 t＝3、6、9 穿 0 才掉頭　4 v 的山峰谷底沒掉頭　5 共 3 次
   依賴：W5 → M3 → K2 → AnimBar。x 是 v 的積分（二次曲線）；圖線、人的位置與方向、v 箭頭都由同一個 t 算出。
   左圖兩條線共用同一個縱軸數字（v 讀 m/s、x 讀 m），右邊立起來的路用同一個換算，藍點與人永遠同高。
   顏色：v 珊瑚紅｜x 青藍｜掉頭 黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [12, 14, 17, 17, 16], STARTS = [0, 12, 26, 43, 60], TOTAL = 76;
  const VT = [[0, 0], [1.5, 3], [4.5, -3], [7.5, 3], [10.5, -3], [12, 0]], ZERO = [3, 6, 9], TX = 806;
  const BOX = { x: 76, y: 130, w: 520, h: 328 };
  const velo = t => K2.at(VT, t);
  /* v 的積分，週期 6 秒：t² → 6t − t² − 4.5 → (6 − t)² */
  const pos = t => { const q = t >= 12 ? 0 : t % 6; return q <= 1.5 ? q * q : q <= 4.5 ? 6 * q - q * q - 4.5 : (6 - q) * (6 - q); };
  const walked = t => { const k = Math.floor(t / 3), x = pos(t); return k * 4.5 + (k % 2 ? 4.5 - x : x); };
  if (window.M3) M3.preload(['running']);

  /* 每一步 [u, t] 的時間表：重點時刻停住 */
  const K3 = [[0.8, 0], [2.8, 3], [5.4, 3], [7.2, 6], [9.2, 6], [10.8, 9], [12.4, 9], [13.6, 12]];
  const K4 = [[0.8, 0], [2.2, 1.5], [4.8, 1.5], [6.6, 4.5], [9, 4.5], [10.6, 7.5], [11.6, 7.5], [13, 10.5], [14, 10.5]];
  const K5 = [[0.8, 0], [8, 12]];

  function dash(c, x0, y0, x1, y1, col, w) {
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  function axes(c, a) {
    const m = K2.axes(c, BOX, { xmax: 12, ymin: -3, ymax: 5, yt: [-3, -2, -1, 0, 1, 2, 3, 4, 5], a });
    K2.withA(c, a, () => {
      ZERO.concat(12).forEach(q => {
        c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m.X(q), BOX.y); c.lineTo(m.X(q), BOX.y + BOX.h); c.stroke();
        T(c, String(q), m.X(q), BOX.y + BOX.h + 20, { size: 22, color: C.muted });
      });
      T(c, 't (s)', m.X(12) + 22, BOX.y + BOX.h + 20, { align: 'left', size: 22 });
      T(c, L('速度 v (m/s)', 'Velocity v (m/s)'), 48, 56, { align: 'left', size: 22, color: C.v });
    });
    return m;
  }
  function xCurve(c, m, t) {
    if (t <= 0) return;
    c.strokeStyle = C.x; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(m.X(0), m.Y(0));
    const n = Math.ceil(t / 0.05); for (let i = 1; i <= n; i++) { const q = t * i / n; c.lineTo(m.X(q), m.Y(pos(q))); }
    c.stroke();
  }
  function badge(c, n, a) {
    K2.withA(c, a, () => {
      c.fillStyle = '#17332a'; W5.rr(c, 442, 32, 198, 46, 12); c.fill(); c.strokeStyle = W5.rgba(C.key, 0.6); c.lineWidth = 2; c.stroke();
      T(c, L('掉頭次數', 'Turns'), 458, 56, { align: 'left' }); T(c, String(n), 622, 56, { align: 'right', size: 34, color: C.key });
    });
  }
  const say = (c, u, zh, en, from, to) => K2.withA(c, fin(u, from) * (to ? 1 - fin(u, to) : 1), () => T(c, L(zh, en), 348, 514, { size: L(28, 25), color: C.key }));

  /* 步驟 1：只看紅線，軸上方往 ＋、軸下方往 − */
  function red(c, s) {
    const u = s.u, m = axes(c, s.k);
    K2.withA(c, s.k * fin(u, 4.6), () => {
      c.fillStyle = W5.rgba(C.v, 0.13); c.fillRect(BOX.x, m.Y(3), BOX.w, m.Y(0) - m.Y(3));
      c.fillStyle = W5.rgba('#f472b6', 0.13); c.fillRect(BOX.x, m.Y(0), BOX.w, m.Y(-3) - m.Y(0));
    });
    if (u > 1) K2.plot(c, m, VT, { color: C.v, to: 12 * seg(u, 1, 4.6) });
    const card = (y, at, w1, w2, d) => K2.withA(c, fin(u, at), () => {
      c.fillStyle = '#17332a'; W5.rr(c, 650, y, 270, 100, 14); c.fill(); c.strokeStyle = W5.rgba(C.v, 0.6); c.lineWidth = 2; c.stroke();
      T(c, w1, 670, y + 32, { align: 'left', color: C.v }); T(c, w2, 670, y + 70, { align: 'left', size: L(28, 25) });
      W5.arrow(c, 892, y + 50 + 28 * d, 892, y + 50 - 28 * d, C.white, 6, 20);
    });
    card(150, 5, L('線在軸上方', 'Above the axis'), L('往 ＋ 方向走', 'moving in +'), 1);
    card(318, 6, L('線在軸下方', 'Below the axis'), L('往 − 方向走', 'moving in −'), -1);
    say(c, u, '他在什麼時候掉頭？', 'When does he turn around?', 7.4);
  }

  /* 步驟 2～5 共用：兩條線、立起來的路、March、v 箭頭 */
  function run(c, s, t, full) {
    const u = s.u, x = pos(t), v = velo(t), m = axes(c, 1), a = s.n === 2 ? s.k : 1, cnt = ZERO.filter(q => t >= q).length;
    T(c, L('位置 x (m)', 'Position x (m)'), 246, 56, { align: 'left', size: 22, color: C.x, a });
    K2.plot(c, m, VT, { color: C.v, dot: false }); xCurve(c, m, full ? 12 : t);
    K2.withA(c, a, () => {
      T(c, L('把直路立起來看', 'Road stood upright'), TX, 46, { size: 22, color: C.muted }); K2.vtrack(c, TX, m.Y, [0, 1, 2, 3, 4, 5]);
      dash(c, m.X(t), m.Y(x), TX, m.Y(x), C.x, 3);
      K2.climber(c, TX, m.Y(x), { down: cnt % 2 === 1, phase: walked(t) * 3.14 });
      dot(c, m.X(t), m.Y(x), 9, C.x); dot(c, TX, m.Y(x), 9, C.x); dot(c, m.X(t), m.Y(v), 9, C.v);
      const y = m.Y(x), len = v * 26;
      if (Math.abs(len) > 14) W5.arrow(c, 906, y, 906, y - len, C.v, 7, Math.min(20, Math.abs(len) * 0.6)); else dot(c, 906, y, 6, C.v);
      T(c, 'v', 906, v >= 0 ? y + 22 : y - 24, { size: 24, color: C.v });
    });
    return { m, cnt };
  }
  function turns(c, m, n) {
    ZERO.forEach((q, j) => {
      if (j >= n) return;
      dash(c, m.X(q), m.Y(0), m.X(q), m.Y(pos(q)), C.key, 3);
      c.strokeStyle = C.key; c.lineWidth = 4; [0, pos(q)].forEach(p => { c.beginPath(); c.arc(m.X(q), m.Y(p), 13, 0, TAU); c.stroke(); });
      T(c, L('掉頭 ', 'Turn ') + (j + 1), m.X(q), j === 1 ? m.Y(2.5) : m.Y(4.5) - 30, { size: 24, color: C.key });
    });
  }

  W5.register('hua', {
    canvas: 'cvs-hua', steps: STEPS,
    draw(c, s) {
      const u = s.u, n = s.n;
      if (n === 1) red(c, s);
      else if (n === 2) {
        run(c, s, 12 * seg(u, 1.4, 9.4), false);
        say(c, u, '藍線是位置：和右邊的人一樣高', 'Blue = position, level with him', 1.6, 9.8);
        say(c, u, '他掉頭時，紅線在哪裡？', 'When he turns, where is red?', 10.4);
      } else if (n === 3) {
        const r = run(c, s, K2.at(K3, u), true); turns(c, r.m, r.cnt); badge(c, r.cnt, 1);
        say(c, u, 'v＝0，藍線在最高點：他掉頭', 'v = 0, blue at its top: he turns', 3, 6.6);
        say(c, u, 'v＝0，藍線在最低點：又掉頭', 'v = 0, blue at its bottom: turns again', 7.2, 10.2);
        say(c, u, '紅線穿過 0，才是掉頭', 'He turns only when red crosses 0', 11);
      } else if (n === 4) {
        const t = K2.at(K4, u), { m } = run(c, s, t, true);
        [1.5, 4.5, 7.5, 10.5].forEach((q, j) => {
          if (t < q) return; const p = j % 2 === 0;
          c.strokeStyle = C.white; c.lineWidth = 4; c.beginPath(); c.arc(m.X(q), m.Y(velo(q)), 14, 0, TAU); c.stroke();
          T(c, L('最快', 'max'), m.X(q) - (p ? 20 : 0), p ? m.Y(3) - 34 : m.Y(-1.3), { size: 24 });
        });
        say(c, u, '紅線山峰：往 ＋ 走最快，沒有掉頭', 'Red peak: fastest in +, no turn', 2.4, 6);
        say(c, u, '紅線谷底：往 − 走最快，沒有掉頭', 'Red valley: fastest in −, no turn', 6.8, 10.2);
        say(c, u, 'v-t 圖的山峰、谷底：沒有掉頭', 'Peaks and valleys on v-t: no turn', 11);
      } else {
        const r = run(c, s, K2.at(K5, u), true); turns(c, r.m, r.cnt); badge(c, r.cnt, 1);
        say(c, u, '數一數：紅線穿過 0 幾次？', 'Count: how often does red cross 0?', 0.6, 8);
        say(c, u, '穿過 0 三次，掉頭 3 次', 'Crosses 0 three times: 3 turns', 8.6);
      }
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
