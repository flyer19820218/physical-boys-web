/* ==================================================================
   kinematics_2_roundtrip_1223_v1.js ｜ 台北 ⇄ 機場來回：總位移是 0（roundtrip，接續 airport）
   4 步：1 開到機場（位移 0→60 km）　2 開回起點（位移 60→0、里程 60→120 km）　3 起點＝終點，Δx＝0　4 平均速度 0／平均速率 80
   依賴：W5 → K2 → AnimBar。車的位置、位移箭頭、里程計都由同一個里程 km 算出。
   顏色：位移（數線、速度）青｜路徑長（里程計、速率）黃
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [10.5, 11, 11.5, 14], STARTS = [0, 10.5, 21.5, 33], TOTAL = 47;
  const XA = 210, XB = 740, GY = 346, NY = 432, DRIVE = [1, 6.5];
  const pos = km => km <= 60 ? km : 120 - km, X = p => XA + (XB - XA) * p / 60;      /* 里程 → 位置（台北為 0） */

  /* ── 場景：與 airport 相同的台北 101、航廈＋塔臺、行道樹 ── */
  function taipei(c, x, y) {
    c.fillStyle = '#48675d'; c.fillRect(x - 74, y - 72, 34, 72); c.fillRect(x + 36, y - 92, 32, 92);
    c.fillStyle = '#6fae9a'; c.fillRect(x - 24, y - 56, 48, 56);
    for (let i = 0; i < 6; i++) { const b = y - 56 - i * 19; c.beginPath(); c.moveTo(x - 16, b); c.lineTo(x + 16, b); c.lineTo(x + 23, b - 18); c.lineTo(x - 23, b - 18); c.closePath(); c.fill(); }
    c.fillRect(x - 9, y - 188, 18, 18); c.fillRect(x - 2, y - 212, 4, 24);
    c.fillStyle = 'rgba(255,224,102,0.75)';
    for (let i = 0; i < 4; i++) { c.fillRect(x - 66, y - 62 + i * 15, 7, 7); c.fillRect(x - 54, y - 62 + i * 15, 7, 7); c.fillRect(x + 44, y - 80 + i * 18, 7, 7); c.fillRect(x + 56, y - 80 + i * 18, 7, 7); }
  }
  function airport(c, x, y, u) {
    c.fillStyle = '#48675d'; c.beginPath(); c.moveTo(x - 46, y); c.lineTo(x - 46, y - 40); c.quadraticCurveTo(x + 22, y - 74, x + 92, y - 40); c.lineTo(x + 92, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(77,210,255,0.55)'; for (let i = 0; i < 6; i++) c.fillRect(x - 36 + i * 21, y - 32, 15, 18);
    c.fillStyle = '#6fae9a'; c.beginPath(); c.moveTo(x - 58, y); c.lineTo(x - 54, y - 112); c.lineTo(x - 40, y - 112); c.lineTo(x - 36, y); c.closePath(); c.fill();
    c.fillStyle = C.x; c.beginPath(); c.moveTo(x - 66, y - 136); c.lineTo(x - 28, y - 136); c.lineTo(x - 36, y - 112); c.lineTo(x - 58, y - 112); c.closePath(); c.fill();
    c.fillStyle = '#6fae9a'; c.fillRect(x - 68, y - 142, 42, 7);
    c.save(); c.translate(x + 28 + 6 * Math.sin(u * 0.8), y - 172 - 4 * Math.sin(u * 0.8)); c.rotate(-0.28); c.fillStyle = C.white;
    c.beginPath(); c.ellipse(0, 0, 44, 8, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-42, -2); c.lineTo(-52, -24); c.lineTo(-40, -24); c.lineTo(-26, -4); c.closePath(); c.fill();
    c.fillStyle = C.muted; c.beginPath(); c.moveTo(10, 2); c.lineTo(-20, 24); c.lineTo(-8, 24); c.lineTo(22, 3); c.closePath(); c.fill();
    c.restore();
  }
  function scene(c, t, a) {
    K2.withA(c, a, () => {
      [300, 385, 470, 555, 640].forEach((x, i) => {
        const h = 40 + (i % 2) * 14;
        c.fillStyle = '#5b4a3a'; c.fillRect(x - 3, GY - 22, 6, 22); c.fillStyle = '#2c6650'; c.beginPath(); c.ellipse(x, GY - 16 - h / 2, 17, h / 2, 0, 0, TAU); c.fill();
      });
      taipei(c, 110, GY); airport(c, 842, GY, t); K2.road(c, GY, { x0: 30, x1: 930 });
      T(c, L('台北', 'Taipei'), 110, GY + 38, { size: 26 });
      T(c, L('桃園國際機場', 'Taoyuan Airport'), 842, GY + 38, { size: 24 });
    });
  }

  function meter(c, x, zh, en, val, col) {
    c.fillStyle = '#17332a'; W5.rr(c, x, 38, 400, 80, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
    T(c, L(zh, en), x + 24, 78, { align: 'left', color: C.muted }); T(c, val, x + 376, 79, { align: 'right', size: 46, color: col });
  }
  function meters(c, km, a) {
    K2.withA(c, a, () => { meter(c, 60, '里程計', 'Odometer', Math.round(km) + ' km', C.key); meter(c, 500, '位移', 'Displacement', Math.round(pos(km)) + ' km', C.x); });
  }

  /* 數線（台北＝0）與位移箭頭：箭頭尾巴固定在 0，箭頭尖跟著車 */
  function line(c, km, a) {
    const x = X(pos(km));
    K2.withA(c, a, () => {
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(XA - 50, NY); c.lineTo(XB + 50, NY); c.stroke();
      for (let p = 0; p <= 60; p += 10) {
        c.lineWidth = 3; c.beginPath(); c.moveTo(X(p), NY - 7); c.lineTo(X(p), NY + 7); c.stroke();
        T(c, String(p), X(p), NY + 26, { color: p ? C.muted : C.white, size: 24 });
      }
      T(c, 'km', XB + 72, NY, { color: C.muted, align: 'left' });
      c.save(); c.setLineDash([5, 6]); c.strokeStyle = W5.rgba(C.x, 0.7); c.lineWidth = 2; c.beginPath(); c.moveTo(x, GY + 16); c.lineTo(x, NY - 8); c.stroke(); c.restore();
      if (x - XA > 26) W5.arrow(c, XA, NY - 20, x, NY - 20, C.x, 10, 26);
      else { if (x - XA > 2) { c.strokeStyle = C.x; c.lineWidth = 10; c.beginPath(); c.moveTo(XA, NY - 20); c.lineTo(x, NY - 20); c.stroke(); } c.fillStyle = C.x; c.beginPath(); c.arc(XA, NY - 20, 8, 0, TAU); c.fill(); }
    });
  }
  /* 走過的路：黃色細帶鋪在路面上，回程鋪第二條 */
  function trail(c, km, a) {
    K2.withA(c, a, () => { c.fillStyle = C.key; c.fillRect(XA, GY + 2, X(Math.min(60, km)) - XA, 4); if (km > 60) { const x = X(pos(km)); c.fillRect(x, GY + 9, XB - x, 4); } });
  }

  function drive(c, s, back) {
    const u = s.u, a = back ? 1 : s.k, p = seg(u, DRIVE[0], DRIVE[1]), km = (back ? 60 : 0) + 60 * p, e = DRIVE[1] + 0.3;
    meters(c, km, a); scene(c, s.t, a); trail(c, km, a); line(c, km, a);
    K2.car(c, X(pos(km)), GY, { color: C.a, flip: back, sc: 0.95, a });
    T(c, L('位移＝從起點指到現在位置的箭頭', 'Displacement: arrow from the start to where you are now'), 480, 504, { size: 28, color: C.x, a });
    if (back) {
      T(c, L('位移縮回 0 km', 'Displacement shrinks to 0 km'), 470, 166, { size: 30, color: C.x, a: fin(u, e) });
      T(c, L('里程計卻累加到 120 km', 'but the odometer climbs to 120 km'), 470, 212, { size: 28, color: C.key, a: fin(u, e + 0.8) });
    } else {
      T(c, L('到機場了！', 'At the airport!'), 470, 166, { size: 30, a: fin(u, e) });
      T(c, L('位移 60 km，里程也是 60 km', 'Displacement 60 km, distance 60 km'), 470, 212, { size: 28, color: C.key, a: fin(u, e + 0.8) });
    }
  }

  /* 步驟 3：快速重播整趟，再比較起點和終點 */
  function look(c, s) {
    const u = s.u, km = 120 * seg(u, 0.8, 4), done = u >= 4 || u < 0.8;
    scene(c, s.t, 1); trail(c, u < 0.8 ? 120 : km, 1); line(c, u < 0.8 ? 120 : km, 1);
    meters(c, 120, 1 - ease(seg(u, 0, 0.5)));
    K2.car(c, X(pos(u < 0.8 ? 120 : km)), GY, { color: C.a, flip: done || km > 60, sc: 0.95 });
    T(c, L('總位移 Δx＝終點位置 − 起點位置', 'Total displacement Δx = end − start'), 480, 74, { size: 32, a: fin(u, 0.6) });
    T(c, L('起點', 'Start'), XA - 26, 504, { size: 28, align: 'right', color: C.white, a: fin(u, 0.6) });
    T(c, '=', XA, 504, { size: 30, color: C.key, a: fin(u, 4.9) });
    T(c, L('終點', 'End'), XA + 26, 504, { size: 28, align: 'left', color: C.white, a: fin(u, 4.3) });
    const g = fin(u, 4.3) * (0.55 + 0.45 * Math.cos((u - 4.8) * 3));
    K2.withA(c, g, () => { c.strokeStyle = C.key; c.lineWidth = 4; c.beginPath(); c.arc(XA, NY - 20, 17, 0, TAU); c.stroke(); });
    T(c, L('Δx＝0 − 0＝0 km', 'Δx = 0 − 0 = 0 km'), 480, 140, { size: 46, color: C.x, a: fin(u, 5.6) });
    T(c, L('回到出發的地方，總位移就是 0', 'Back at the start: displacement 0'), 640, 504, { size: 28, color: C.key, a: fin(u, 7) });
  }

  function frac(c, x, y, w, up, dn, col, a) {
    K2.withA(c, a, () => {
      T(c, up, x, y - 24, { size: 26, color: col }); T(c, dn, x, y + 27, { size: 26, color: col });
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
    });
  }
  /* 步驟 4：左右並排。上方小路線同步重播：左邊只看位移箭頭，右邊把走過的路都留下來 */
  function compare(c, s) {
    const u = s.u, km = 120 * seg(u, 1, 5);
    [0, 1].forEach(i => {
      const x0 = i ? 492 : 40, cx = x0 + 214, col = i ? C.key : C.x, xa = x0 + 74, xb = x0 + 354, x = xa + (xb - xa) * pos(km) / 60, y = 166, q = i ? 1.2 : 0;
      K2.withA(c, s.k, () => {
        c.fillStyle = '#17332a'; W5.rr(c, x0, 42, 428, 400, 16); c.fill(); c.strokeStyle = W5.rgba(col, 0.6); c.lineWidth = 2; c.stroke();
        T(c, i ? L('平均速率', 'Average speed') : L('平均速度', 'Average velocity'), cx, 76, { size: 32, color: col });
        K2.road(c, y, { x0: xa - 40, x1: xb + 40 });
        if (i) { if (km > 5) W5.arrow(c, xa, y + 24, km > 60 ? xb : x, y + 24, col, 6, 16); if (km > 65) W5.arrow(c, xb, y + 40, x, y + 40, col, 6, 16); }
        else if (x - xa > 18) W5.arrow(c, xa, y + 28, x, y + 28, col, 8, 20);
        else { c.fillStyle = col; c.beginPath(); c.arc(xa, y + 28, 7, 0, TAU); c.fill(); }
        K2.car(c, x, y, { color: C.a, flip: km > 60, sc: 0.62 });
        T(c, (i ? L('總路徑長 ', 'Distance ') + Math.round(km) : L('總位移 ', 'Displacement ') + Math.round(pos(km))) + ' km', cx, y + 68, { size: 26, color: col });
      });
      const fy = 316, a1 = fin(u, 5.4 + q);
      frac(c, cx - 78, fy, 172, i ? L('總路徑長', 'Distance') : L('總位移', 'Displacement'), L('總時間', 'Total time'), C.white, a1);
      T(c, '=', cx + 32, fy, { size: 30, a: a1 }); frac(c, cx + 114, fy, 120, i ? '120 km' : '0 km', L('1.5 小時', '1.5 hr'), col, a1);
      T(c, (i ? '= 80' : '= 0') + ' km/hr', cx, 404, { size: 44, color: col, a: fin(u, 7.9 + q * 0.7) });
    });
    T(c, L('同一趟路：速度看位移，速率看路徑長', 'Same trip: velocity uses displacement, speed uses distance'), 480, 490, { size: 30, a: fin(u, 9.8) });
  }

  W5.register('roundtrip', {
    canvas: 'cvs-roundtrip', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) drive(c, s, false); else if (s.n === 2) drive(c, s, true); else if (s.n === 3) look(c, s); else compare(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
