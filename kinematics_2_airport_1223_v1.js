/* ==================================================================
   kinematics_2_airport_1223_v1.js ｜ 台北 ⇄ 桃園國際機場的平均速率（airport）
   4 步：1 開到機場（0→60 km）　2 開回台北（60→120 km、1.5 小時）　3 加總路徑長　4 除以時間 = 80 km/hr
   依賴：W5 → K2 → AnimBar。去程、回程各畫 0.75 小時；里程、時鐘、車的位置都由同一個進度算出。
   顏色：去程 青｜回程 珊瑚｜重點 黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [10, 10, 10.5, 12.5], STARTS = [0, 10, 20, 30.5], TOTAL = 43;
  const XA = 210, XB = 740, GY = 372, Y1 = 410, Y2 = 466, DRIVE = [1, 6.5];
  const BX = 180, BPX = 5;                      /* 步驟 3、4 的長條：每 km 5 px，共 600 px */

  /* ── 場景：台北 101、航廈＋塔臺、行道樹 ── */
  function taipei(c, x, y) {
    c.fillStyle = '#48675d'; c.fillRect(x - 74, y - 72, 34, 72); c.fillRect(x + 36, y - 92, 32, 92);
    c.fillStyle = '#6fae9a'; c.fillRect(x - 24, y - 56, 48, 56);
    for (let i = 0; i < 6; i++) { const b = y - 56 - i * 19; c.beginPath(); c.moveTo(x - 16, b); c.lineTo(x + 16, b); c.lineTo(x + 23, b - 18); c.lineTo(x - 23, b - 18); c.closePath(); c.fill(); }
    c.fillRect(x - 9, y - 188, 18, 18); c.fillRect(x - 2, y - 218, 4, 30);
    c.fillStyle = 'rgba(255,224,102,0.75)';
    for (let i = 0; i < 4; i++) { c.fillRect(x - 66, y - 62 + i * 15, 7, 7); c.fillRect(x - 54, y - 62 + i * 15, 7, 7); c.fillRect(x + 44, y - 80 + i * 18, 7, 7); c.fillRect(x + 56, y - 80 + i * 18, 7, 7); }
  }
  function airport(c, x, y, u) {
    c.fillStyle = '#48675d'; c.beginPath(); c.moveTo(x - 46, y); c.lineTo(x - 46, y - 40); c.quadraticCurveTo(x + 22, y - 74, x + 92, y - 40); c.lineTo(x + 92, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(77,210,255,0.55)'; for (let i = 0; i < 6; i++) c.fillRect(x - 36 + i * 21, y - 32, 15, 18);
    c.fillStyle = '#6fae9a'; c.beginPath(); c.moveTo(x - 58, y); c.lineTo(x - 54, y - 112); c.lineTo(x - 40, y - 112); c.lineTo(x - 36, y); c.closePath(); c.fill();
    c.fillStyle = C.x; c.beginPath(); c.moveTo(x - 66, y - 136); c.lineTo(x - 28, y - 136); c.lineTo(x - 36, y - 112); c.lineTo(x - 58, y - 112); c.closePath(); c.fill();
    c.fillStyle = '#6fae9a'; c.fillRect(x - 68, y - 142, 42, 7);
    /* 起飛的飛機（慢慢飄） */
    c.save(); c.translate(x + 28 + 6 * Math.sin(u * 0.8), y - 178 - 4 * Math.sin(u * 0.8)); c.rotate(-0.28); c.fillStyle = C.white;
    c.beginPath(); c.ellipse(0, 0, 44, 8, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-42, -2); c.lineTo(-52, -24); c.lineTo(-40, -24); c.lineTo(-26, -4); c.closePath(); c.fill();
    c.fillStyle = C.muted; c.beginPath(); c.moveTo(10, 2); c.lineTo(-20, 24); c.lineTo(-8, 24); c.lineTo(22, 3); c.closePath(); c.fill();
    c.restore();
  }
  function scene(c, u, a) {
    K2.withA(c, a, () => {
      [300, 385, 470, 555, 640].forEach((x, i) => {
        const h = 40 + (i % 2) * 14;
        c.fillStyle = '#5b4a3a'; c.fillRect(x - 3, GY - 22, 6, 22); c.fillStyle = '#2c6650'; c.beginPath(); c.ellipse(x, GY - 16 - h / 2, 17, h / 2, 0, 0, TAU); c.fill();
      });
      taipei(c, 110, GY); airport(c, 842, GY, u); K2.road(c, GY, { x0: 30, x1: 930 });
      T(c, L('台北', 'Taipei'), 110, 414, { size: 26 });
      T(c, L('桃園國際機場', 'Taoyuan Airport'), 846, 414, { size: 24 });
    });
  }

  /* ── 儀表：里程計、時鐘（9:00 出發，指針照實際分鐘走） ── */
  function box(c, x, w) { c.fillStyle = '#17332a'; W5.rr(c, x, 42, w, 86, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke(); }
  function meters(c, km, a) {
    const h = km / 80, full = km >= 120 - 1e-6;
    K2.withA(c, a, () => {
      box(c, 60, 400); T(c, L('里程計', 'Odometer'), 84, 85, { align: 'left', color: C.muted });
      T(c, Math.round(km) + ' km', 436, 86, { align: 'right', size: 46, color: C.key });
      box(c, 500, 400);
      const x = 546, y = 85, m = h * 60, am = TAU * m / 60 - Math.PI / 2, ah = TAU * (9 + h) / 12 - Math.PI / 2;
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 32, 0, TAU); c.stroke();
      for (let i = 0; i < 12; i++) { const g = TAU * i / 12; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 26 * Math.cos(g), y + 26 * Math.sin(g)); c.lineTo(x + 30 * Math.cos(g), y + 30 * Math.sin(g)); c.stroke(); }
      c.fillStyle = C.key; c.globalAlpha *= 0.3; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + Math.min(TAU, TAU * h)); c.closePath(); c.fill(); c.globalAlpha /= 0.3;
      c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 * Math.cos(ah), y + 14 * Math.sin(ah)); c.stroke();
      c.strokeStyle = C.key; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 24 * Math.cos(am), y + 24 * Math.sin(am)); c.stroke();
      T(c, L('時間', 'Time'), 594, 85, { align: 'left', color: C.muted });
      T(c, (full ? '1.5' : h.toFixed(2)) + L(' 小時', ' hr'), 876, 86, { align: 'right', size: 40, color: C.key });
    });
  }

  /* 走過的路線：粗線＋行進端箭頭 */
  function path(c, x0, x1, y, col, a) {
    if (Math.abs(x1 - x0) < 14) return;
    K2.withA(c, a, () => W5.arrow(c, x0, y, x1, y, col, 9, 24));
  }

  function drive(c, s, back) {
    const u = s.u, a = back ? 1 : s.k, p = seg(u, DRIVE[0], DRIVE[1]), km = (back ? 60 : 0) + 60 * p;
    const x = back ? lerp(XB, XA, p) : lerp(XA, XB, p);
    meters(c, km, a); scene(c, s.t, a);
    path(c, XA, back ? XB : x, Y1, C.x, a);
    T(c, L('去程 ', 'Going ') + (back ? 60 : Math.round(km)) + ' km', 475, Y1 + 26, { color: C.x, size: 26, a: a * (back ? 1 : fin(u, 1)) });
    if (back) { path(c, XB, x, Y2, C.c, a); T(c, L('回程 ', 'Return ') + Math.round(km - 60) + ' km', 475, Y2 + 26, { color: C.c, size: 26, a: fin(u, 1) }); }
    K2.car(c, x, GY, { color: C.a, flip: back, sc: 0.95, a });
    const e = fin(u, DRIVE[1] + 0.3);
    if (back) { T(c, L('來回一趟，總時間 1.5 小時', 'Round trip: 1.5 hr in total'), 470, 180, { size: 30, a: e }); T(c, L('里程計多了 120 km', 'The odometer gained 120 km'), 470, 226, { size: 28, color: C.key, a: fin(u, DRIVE[1] + 1) }); }
    else { T(c, L('單程 60 km', 'One way: 60 km'), 470, 180, { size: 30, color: C.key, a: e }); T(c, L('花了 0.75 小時（45 分鐘）', 'It took 0.75 hr (45 min)'), 470, 226, { size: 28, a: fin(u, DRIVE[1] + 1) }); }
  }

  /* 步驟 3：兩段路線從場景移上來、頭尾相接 */
  function add(c, s) {
    const u = s.u, m = ease(seg(u, 0.7, 1.7)), q1 = ease(seg(u, 1.8, 3)), Y = 215, XM = BX + 60 * BPX, XE = BX + 120 * BPX, ov = 1 - ease(seg(u, 0.2, 1));
    scene(c, s.t, ov); K2.car(c, XA, GY, { color: C.a, flip: true, sc: 0.95, a: ov });
    T(c, L('總路徑長＝走過的每一段加起來', 'Total distance = add every part travelled'), 480, 80, { size: 32, color: C.key, a: fin(u, 0.8) });
    path(c, lerp(XA, BX, m), lerp(XB, XM, m), lerp(Y1, Y, m), C.x, 1);
    /* 回程線：先跟著上移，再以機場那端為軸翻過去接在後面（長度不變） */
    const px = lerp(XB, XM, m), py = lerp(lerp(Y2, Y + 34, m), Y, q1), len = lerp(XB - XA, 60 * BPX, m), g = Math.PI * (1 - q1);
    W5.arrow(c, px, py, px + len * Math.cos(g), py + len * Math.sin(g), C.c, 9, 24);
    const b = fin(u, 3.1);
    T(c, L('去程 60 km', 'Going 60 km'), (BX + XM) / 2, Y - 42, { size: 28, color: C.x, a: b });
    T(c, L('回程 60 km', 'Return 60 km'), (XM + XE) / 2, Y - 42, { size: 28, color: C.c, a: b });
    [[BX, '台北', 'Taipei'], [XM, '機場', 'Airport'], [XE, '台北', 'Taipei']].forEach(q => T(c, L(q[1], q[2]), q[0], Y + 38, { color: C.muted, a: b }));
    const y = 360, q = [['60', C.x, 260, 4.1], ['+', C.white, 335, 4.6], ['60', C.c, 410, 4.6], ['=', C.white, 490, 5.3]];
    q.forEach(e => T(c, e[0], e[2], y, { size: 54, color: e[1], a: fin(u, e[3]) }));
    T(c, Math.round(120 * ease(seg(u, 5.3, 6.1))) + ' km', 640, y, { size: 60, color: C.key, a: fin(u, 5.3) });
    T(c, L('去和回都要算進去', 'Count both the trip there and back'), 480, 470, { size: 30, a: fin(u, 6.6) });
  }

  function frac(c, x, y, w, up, dn, cu, cd, size, a) {
    K2.withA(c, a, () => {
      T(c, up, x, y - 26, { size, color: cu }); T(c, dn, x, y + 28, { size, color: cd });
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
    });
  }
  /* 步驟 4：算式，再用長條說明「平均每 1 小時走 80 km」 */
  function divide(c, s) {
    const u = s.u, y = 120, a = s.k;
    T(c, L('平均速率 =', 'Average speed ='), 300, y, { align: 'right', size: 30, a });
    frac(c, 405, y, 186, L('總路徑長', 'Total distance'), L('總時間', 'Total time'), C.white, C.white, 26, a);
    T(c, '=', 524, y, { size: 32, a: fin(u, 1.6) });
    frac(c, 612, y, 130, '120 km', L('1.5 小時', '1.5 hr'), C.key, C.key, 28, fin(u, 1.6));
    T(c, '=', 700, y, { size: 32, a: fin(u, 3) });
    T(c, '80 km/hr', 725, y, { align: 'left', size: 42, color: C.key, a: fin(u, 3) });
    /* 長條：時間與距離同步 */
    const b = fin(u, 4.2), p = seg(u, 4.9, 8.5), km = 120 * p, Y = 340, x = BX + km * BPX, X80 = BX + 80 * BPX, XE = BX + 120 * BPX;
    K2.road(c, Y, { x0: BX - 60, x1: XE + 60, a: b });
    K2.withA(c, b, () => {
      c.fillStyle = C.a; c.fillRect(BX, Y + 3, km * BPX, 9);
      [[BX, '0 km', L('0 小時', '0 hr'), 0], [X80, '80 km', L('1 小時', '1 hr'), 80], [XE, '120 km', L('1.5 小時', '1.5 hr'), 120]].forEach(q => {
        const on = km >= q[3] - 1e-6, key = q[3] === 80 && on;
        c.strokeStyle = key ? C.key : C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(q[0], Y); c.lineTo(q[0], Y + 24); c.stroke();
        T(c, q[2], q[0], Y + 44, { size: 26, color: key ? C.key : on ? C.white : C.muted });
        T(c, q[1], q[0], Y + 78, { size: 26, color: key ? C.key : on ? C.white : C.muted });
      });
    });
    K2.car(c, x, Y, { color: C.a, a: b, sc: 0.95 });
    T(c, Math.round(km) + ' km', x, Y - 78, { size: 30, color: C.key, a: b });
    T(c, L('平均每 1 小時走 80 km', 'On average, 80 km every hour'), 480, 490, { size: 32, color: C.key, a: fin(u, 8.7) });
  }

  W5.register('airport', {
    canvas: 'cvs-airport', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) drive(c, s, false); else if (s.n === 2) drive(c, s, true); else if (s.n === 3) add(c, s); else divide(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
