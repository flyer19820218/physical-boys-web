/* kinematics_5 ｜ k5g 每秒多 9.8 m/s（4 步）：1 每秒拍一張　2 速度每秒多 9.8　3 畫出 v-t 圖　4 每秒落多遠
   由靜止放開、忽略空氣阻力、向下為正：v＝9.8t，d＝4.9t²。左邊的高度比例 PM（px／m）四步都一樣，球以實際速度落下。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, { ease, lerp, rr, clamp01, hash } = W5, TAU = Math.PI * 2;
  const G = 9.8, D = t => 0.5 * G * t * t, PM = 8.8, Y0 = 64, Y = d => Y0 + d * PM, BX = 236, R = 14, GY = Y(44.1) + R;
  const one = v => v.toFixed(1);

  function ball(c, x, y, r, a) { A(c, a == null ? 1 : a, () => W5.ball(c, x, y, r, '#fb923c')); }
  function scene(c, op) {
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, 'rgba(60,110,140,0.20)'); g.addColorStop(1, 'rgba(110,170,160,0.16)'); c.fillStyle = g; c.fillRect(0, 10, 500, GY - 10);
    /* 遠方樓群 */
    for (let i = 0; i < 9; i++) { const h = 40 + 70 * hash(i + 2), x = 100 + i * 45; c.fillStyle = 'rgba(28,58,56,0.75)'; c.fillRect(x, GY - h, 38, h); }
    /* 高塔（與球同比例） */
    const w = c.createLinearGradient(0, 0, 98, 0); w.addColorStop(0, '#3c4f58'); w.addColorStop(0.75, '#61767f'); w.addColorStop(1, '#2f3f47'); c.fillStyle = w; c.fillRect(0, 40, 98, GY - 40);
    for (let f = 0; f < 13; f++) for (let k = 0; k < 3; k++) { const x = 11 + k * 28, y = 58 + f * 31; c.fillStyle = hash(f * 3 + k) > 0.62 ? '#f0cf84' : '#22343c'; c.fillRect(x, y, 17, 19); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x, y, 17, 2); }
    c.fillStyle = '#8c9fa8'; c.fillRect(0, 34, 104, 8);
    /* 放球的橫臂與夾子 */
    c.fillStyle = '#9fb1bb'; rr(c, 60, 24, BX - 52, 7, 3); c.fill(); c.fillStyle = '#6c7f8a'; c.fillRect(66, 28, 8, 8); c.fillRect(BX - 3, 28, 6, 12); rr(c, BX - 11, 36, 22, 8, 3); c.fill();
    c.save(); c.strokeStyle = '#c9d5db'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; [-1, 1].forEach(s => { c.save(); c.translate(BX + s * 9, 43); c.rotate(-s * op * 0.7); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 6, 9); c.lineTo(s * 4, 17); c.stroke(); c.restore(); }); c.restore();
    /* 尺：從放手處往下量 */
    c.fillStyle = '#d9b36a'; c.fillRect(112, Y(0), 12, Y(44.1) - Y(0)); c.strokeStyle = '#4a3413';
    for (let m = 0; m <= 44; m += 2) { c.lineWidth = m % 10 ? 1.2 : 2.4; c.beginPath(); c.moveTo(124, Y(m)); c.lineTo(m % 10 ? 118 : 112, Y(m)); c.stroke(); }
    [0, 10, 20, 30, 40].forEach(m => T(c, 1, m + ' m', 131, Y(m), C.x, 20, 'left'));
    c.fillStyle = '#2f5a4a'; c.fillRect(0, GY, 500, 14); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, GY, 500, 2);
  }
  const vArr = (c, x, y, v, a) => A(c, a == null ? 1 : a, () => { const l = v * 2.6; if (l > 6) W5.arrow(c, x, y - l, x, y, C.v, 5, Math.min(15, l * 0.8)); });

  /* 1 每秒拍一張 */
  function step1(c, s) {
    const u = s.u, T0 = 1.4, t = Math.max(0, Math.min(3, u - T0)); scene(c, ease((u - T0) / 0.2));
    for (let k = 0; k <= 3; k++) {
      const uk = T0 + k, a = u >= uk ? 1 : 0;
      if (!a) continue; const fl = Math.max(0, 1 - (u - uk) / 0.3);
      ball(c, BX, Y(D(k)), R, 0.62); if (fl > 0) W5.glow(c, BX, Y(D(k)), 60, '#ffffff', 0.7 * fl);
      T(c, fin(u, uk, 0.25), 't ＝ ' + k + ' s', 264, Y(D(k)), C.white, 22, 'left'); T(c, fin(u, uk, 0.25), (k ? one(D(k)) : '0') + ' m', 352, Y(D(k)), C.x, 22, 'left');
    }
    ball(c, BX, Y(D(t)), R);
    /* 相片 */
    T(c, 1, L('高速相機：每隔 1 秒拍一張', 'Camera: one photo every second'), 730, 40, C.white, 24);
    for (let k = 0; k <= 3; k++) {
      const x = 520 + k * 106, y = 80, w = 98, h = 316, a = fin(u, T0 + k + 0.1, 0.35), fl = Math.max(0, 1 - Math.abs(u - T0 - k - 0.05) / 0.3);
      if (a < 1) { c.fillStyle = 'rgba(163,184,176,0.10)'; rr(c, x, y, w, h, 5); c.fill(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); }
      A(c, a, () => { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); c.translate(-x - w / 2, -y - h / 2);
        c.fillStyle = '#f3efe2'; rr(c, x, y, w, h, 5); c.fill(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#234752'); g.addColorStop(1, '#3c6d66'); c.fillStyle = g; c.fillRect(x + 6, y + 6, w - 12, h - 12);
        const py = m => y + 28 + m * 5.72; c.fillStyle = '#6b808a'; c.fillRect(x + 6, y + 14, 15, h - 20); c.fillStyle = '#2f5a4a'; c.fillRect(x + 6, py(44.1) + 9, w - 12, y + h - 6 - py(44.1) - 9);
        for (let j = 0; j < k; j++) line(c, [[x + 24, py(D(j))], [x + w - 10, py(D(j))]], 'rgba(255,255,255,0.28)', 1.5, [4, 5]);
        ball(c, x + 56, py(D(k)), 9); c.restore(); });
      A(c, fl, () => { c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, x, y, w, h, 5); c.fill(); });
      T(c, a, k + ' s', x + w / 2, 416, C.white, 24); T(c, a, (k ? one(D(k)) : '0') + ' m', x + w / 2, 448, C.x, 24);
    }
    T(c, 1, L('球以實際速度落下', 'Real-time fall'), 390, 26, C.dim, 22);
    K4.cap(c, fin(u, T0 + 3.7, 0.5), L('間隔一段比一段大：球越落越快', 'The gaps keep growing: the ball speeds up'), C.key, 510);
  }

  /* 2 速度每秒多 9.8：每到整數秒停格，右邊並排長出同一秒的速度箭頭（長度成比例） */
  const HOLD = 1.0, T2 = 0.9;
  function clock2(u) { let q = u - T2; if (q < 0) return 0; for (let k = 1; k <= 3; k++) { if (q < 1) return k - 1 + q; q -= 1; if (q < HOLD) return k; q -= HOLD; } return 3; }
  const hit = k => T2 + k + (k - 1) * HOLD;
  function step2(c, s) {
    const u = s.u, t = clock2(u); scene(c, ease((u - T2) / 0.2));
    for (let k = 0; k <= 3; k++) { if (t < k) continue; ball(c, BX, Y(D(k)), R, 0.55); if (k) vArr(c, 268, Y(D(k)), G * k, 0.85); }
    ball(c, BX, Y(D(t)), R); if (t % 1) vArr(c, 268, Y(D(t)), G * t);
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 420, 30, C.white, 24); P(c, 1, 'v ＝ ' + one(G * t) + ' m/s', 408, 100, C.v, 24);
    T(c, 1, L('整數秒停格', 'with pauses'), 408, 142, C.dim, 22);
    T(c, 1, L('每過 1 秒的速度', 'Velocity after each second'), 730, 34, C.white, 24);
    const SV = 9.4, y0 = 96, X = k => 562 + k * 106;
    line(c, [[520, y0], [945, y0]], 'rgba(246,243,234,0.6)', 2.5);
    [0, 1, 2, 3].forEach(k => {
      T(c, 1, k + ' s', X(k), 72, C.white, 22);
      if (!k) { K4.dot(c, X(0), y0, 6, { col: C.v }); T(c, 1, '0', X(0), y0 + 26, C.v, 24); return; }
      const m = ease((u - hit(k) - 0.1) / 0.7); if (u < hit(k) + 0.1) return;
      const l = G * k * SV * m;
      if (l > 12) W5.arrow(c, X(k), y0, X(k), y0 + l, C.v, 8, 18); T(c, fin(u, hit(k) + 0.7, 0.3), one(G * k), X(k), y0 + G * k * SV + 22, C.v, 24);
      const g = fin(u, hit(k) + 0.8, 0.35), yb = y0 + G * k * SV, ya = yb - G * SV;
      A(c, g, () => { if (k > 1) line(c, [[X(k - 1) + 14, ya], [X(k) + 2, ya]], 'rgba(76,217,100,0.7)', 2, [6, 6]); W5.arrow(c, X(k) - 26, ya + 2, X(k) - 26, yb - 2, C.a, 4.5, 13); T(c, 1, '+9.8', X(k) - 34, (ya + yb) / 2 + (k === 1 ? 0 : 0), C.a, 22, 'right'); });
    });
    T(c, fin(u, hit(3) + 0.7, 0.3), L('單位：m/s', 'unit: m/s'), 520, 440, C.white, 22, 'left');
    K4.cap(c, fin(u, hit(3) + 1.3, 0.5), L('每過 1 秒，速度就多 9.8 m/s', 'Every second adds 9.8 m/s'), C.a, 510);
  }

  /* 3 v-t 圖：球落下與畫線同步 */
  function step3(c, s) {
    const u = s.u, T0 = 1.0, t = Math.max(0, Math.min(3, u - T0)); scene(c, ease((u - T0) / 0.2));
    [0, 1, 2, 3].forEach(k => { if (t >= k) ball(c, BX, Y(D(k)), R, 0.5); }); ball(c, BX, Y(D(t)), R); vArr(c, 268, Y(D(t)), G * t);
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 420, 30, C.white, 24); P(c, 1, 'v ＝ ' + one(G * t) + ' m/s', 408, 100, C.v, 24);
    const gx = 612, gy = 424, X = v => gx + v * 92, YV = v => gy - v * 10.6;
    K4.axes(c, { x0: gx, y0: gy, w: 324, h: 348, X, Y: YV, xt: [0, 1, 2, 3], yt: [9.8, 19.6, 29.4], xf: String, yl: 'v (m/s)', ylx: 556, yc: C.v, xl: 't (s)', xlx: 948, sz: 22 });
    T(c, 1, L('向下為正', 'down is +'), 940, 58, C.dim, 22, 'right');
    line(c, [[X(0), YV(0)], [X(t), YV(G * t)]], C.v, 6);
    [1, 2, 3].forEach(k => { const a = fin(u, T0 + k, 0.15) * (1 - 0.7 * fin(u, 4.9, 0.4)); A(c, a, () => { line(c, [[X(k), gy], [X(k), YV(G * k)]], C.v, 2.5, [6, 6]); }); if (t >= k) W5.ball(c, X(k), YV(G * k), 7, C.v); });
    W5.ball(c, X(t), YV(G * t), 9, C.v);
    [0, 1, 2].forEach(k => A(c, fin(u, 4.7 + k * 0.5, 0.35), () => { const x0 = X(k), x1 = X(k + 1), y0 = YV(G * k), y1 = YV(G * (k + 1)); c.fillStyle = 'rgba(76,217,100,0.16)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.fill(); line(c, [[x0, y0], [x1, y0]], C.white, 2.5); W5.arrow(c, x1, y0, x1, y1 + 4, C.a, 4, 12); }));
    T(c, fin(u, 5.2, 0.35), '1 s', X(1.5), YV(G) + 18, C.white, 22); T(c, fin(u, 5.2, 0.35), '+9.8', X(2) + 10, YV(G * 1.5) + 14, C.a, 22, 'left');
    K4.cap(c, fin(u, 6.6, 0.5), L('過原點的斜直線，斜率 ＝ 9.8 m/s² ＝ g', 'Straight line through 0, slope = 9.8 m/s² = g'), C.a, 510);
  }

  /* 4 每秒落多遠：把三段距離搬到右邊，用 4.9 m 當一格 */
  function step4(c, s) {
    const u = s.u, T0 = 0.8, t = Math.max(0, Math.min(3, u - T0)); scene(c, ease((u - T0) / 0.2));
    [0, 1, 2, 3].forEach(k => { if (t >= k) ball(c, BX, Y(D(k)), R, 0.55); }); ball(c, BX, Y(D(t)), R);
    T(c, 1, L('每 1 秒內落下的距離', 'Distance fallen in each second'), 730, 40, C.white, 24);
    const base = 392, UH = 4.9 * PM, X = k => 562 + (k - 1) * 134, colr = ['#8ecbff', '#5fb0ff', '#3f8fe6'];
    line(c, [[520, base + 1], [945, base + 1]], 'rgba(246,243,234,0.6)', 2.5);
    [1, 2, 3].forEach(k => {
      const n = 2 * k - 1, y0 = Y(D(k - 1)), y1 = Y(D(k)), a = fin(u, T0 + k, 0.3), q0 = 4.3 + (k - 1) * 1.1;
      A(c, a, () => { [y0, y1].forEach(y => line(c, [[BX + 20, y], [284, y]], C.x, 2)); K4.span(c, 274, y0 + 2, 274, y1 - 2, C.x, 3); });
      T(c, a, L('第 ' + k + ' 秒', 'Second ' + k), 292, (y0 + y1) / 2, C.white, 22, 'left'); T(c, a, one(D(k) - D(k - 1)) + ' m', L(376, 402), (y0 + y1) / 2, C.x, 22, 'left');
      for (let i = 0; i < n; i++) { const m = ease((u - q0 - i * 0.08) / 0.6); if (u < q0) continue; const x = lerp(268, X(k), m), y = lerp(y0 + i * UH, base - (n - i) * UH, m);
        A(c, 0.25 + 0.75 * m, () => { c.fillStyle = colr[k - 1]; rr(c, x, y + 1.5, lerp(12, 78, m), UH - 3, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x + 4, y + 4, lerp(4, 70, m), 3); }); }
      const b = fin(u, q0 + 0.9, 0.3); T(c, b, one(4.9 * n) + ' m', X(k) + 39, base + 24, C.x, 24); T(c, b, L(n + ' 格', n + (n > 1 ? ' blocks' : ' block')), X(k) + 39, base - n * UH - 20, C.key, 24);
    });
    T(c, fin(u, 5.2, 0.3), L('1 格 ＝ 4.9 m', '1 block = 4.9 m'), 520, 92, C.white, 22, 'left');
    P(c, fin(u, 7.8, 0.4), '4.9 : 14.7 : 24.5 ＝ 1 : 3 : 5', 732, 456, C.key, 24);
    K4.cap(c, fin(u, 8.3, 0.5), L('每一秒落得比前一秒多 9.8 m', 'Each second it falls 9.8 m farther than the last'), C.key, 510);
  }
  W5.register('k5g', { canvas: 'cvs-k5g', steps: [7.5, 9, 9, 10.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
