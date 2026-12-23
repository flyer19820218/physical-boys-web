/* kinematics_5 ｜ k5brake 車速與煞車距離（4 步）：1 時速 36 公里　2 時速 72 公里　3 比 v-t 面積　4 2 倍速、4 倍遠
   煞車減速度大小固定 5 m/s²，不含反應時間：v＝v0−5t，d＝v0 t−2.5t²。10 m/s → 2 s、10 m；20 m/s → 4 s、40 m。
   位置以車頭為準，煞車線＝0 m；路面、車長（4.4 m）用同一比例 PM（px／m）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, { ease, lerp, rr, hash, mix } = W5, TAU = Math.PI * 2, INK = '#0b1a15';
  const AC = 5, PM = 17.6, X0 = 186, X = d => X0 + d * PM, CL = 4.4 * PM, CA = '#f39a3d', CB = '#9d86f0';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* t<0：還沒煞車，等速接近 */
  const mot = (v0, t) => { const te = v0 / AC, q = cl(t, 0, te); return { v: v0 - AC * q, d: t < 0 ? v0 * t : v0 * q - 0.5 * AC * q * q, t: q, te, on: t >= 0, done: t >= te }; };

  /* ── 車（側面，車頭朝右；fx＝車頭 x、y＝路面） ── */
  function wheel(c, x, y, r, ang) {
    c.save(); c.translate(x, y); c.fillStyle = '#20262b'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#4a535a'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#dbe3e6'; c.beginPath(); c.arc(0, 0, r * 0.64, 0, TAU); c.fill(); c.rotate(ang); c.fillStyle = '#59646b';
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(r * 0.16, 0); c.arc(0, 0, r * 0.54, -0.4, 0.4); c.closePath(); c.fill(); }
    c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(0, 0, r * 0.15, 0, TAU); c.fill(); c.restore();
  }
  function car(c, fx, y, len, col, o) {
    const k = len / 200, R = 18, b = o.brake || 0; c.save(); c.translate(fx - len, y); c.scale(k, k); c.translate(0, -72);
    c.fillStyle = 'rgba(11,26,21,0.5)'; c.beginPath(); c.ellipse(100, 72, 98, 5, 0, 0, TAU); c.fill();
    c.save(); c.translate(100, 54); c.rotate(0.022 * (o.dip || 0)); c.translate(-100, -54);          /* 煞車時車頭微微下沉 */
    const g = c.createLinearGradient(0, 4, 0, 62); g.addColorStop(0, mix(col, '#ffffff', 0.38)); g.addColorStop(0.5, col); g.addColorStop(1, mix(col, INK, 0.45));
    c.beginPath(); c.moveTo(5, 58); c.bezierCurveTo(1, 50, 2, 37, 8, 31); c.quadraticCurveTo(24, 27, 40, 26); c.bezierCurveTo(52, 12, 64, 3, 84, 3); c.bezierCurveTo(110, 2, 122, 11, 139, 27); c.bezierCurveTo(163, 29, 185, 33, 193, 41); c.bezierCurveTo(199, 47, 199, 53, 196, 58); c.quadraticCurveTo(194, 61, 188, 61); c.lineTo(12, 61); c.quadraticCurveTo(7, 61, 5, 58); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = mix(col, INK, 0.6); c.lineWidth = 2; c.stroke();
    const gl = c.createLinearGradient(0, 8, 0, 28); gl.addColorStop(0, '#d9f2fa'); gl.addColorStop(1, '#5c8494'); c.fillStyle = gl;
    c.beginPath(); c.moveTo(48, 27); c.bezierCurveTo(58, 14, 68, 9, 85, 9); c.lineTo(87, 27); c.closePath(); c.fill(); c.beginPath(); c.moveTo(93, 9); c.bezierCurveTo(109, 9, 117, 15, 129, 27); c.lineTo(94, 27); c.closePath(); c.fill();
    c.strokeStyle = mix(col, INK, 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(90, 28); c.lineTo(91, 57); c.moveTo(134, 29); c.quadraticCurveTo(138, 44, 130, 57); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(12, 34); c.quadraticCurveTo(100, 28, 184, 38); c.stroke(); c.fillStyle = '#f6f3ea'; c.fillRect(97, 36, 10, 3);
    c.fillStyle = '#fff3b8'; c.beginPath(); c.moveTo(182, 39); c.quadraticCurveTo(193, 41, 196, 49); c.lineTo(185, 47); c.closePath(); c.fill();
    c.fillStyle = mix('#8a2626', '#ff5a4a', b); rr(c, 3, 34, 9, 11, 3); c.fill(); if (b > 0.02) W5.glow(c, 5, 39, 40, '#ff5a4a', 0.85 * b);
    c.fillStyle = INK; [42, 157].forEach(wx => { c.beginPath(); c.arc(wx, 54, R + 4, Math.PI, 0); c.lineTo(wx + R + 4, 61); c.lineTo(wx - R - 4, 61); c.closePath(); c.fill(); }); c.restore();
    [42, 157].forEach(wx => wheel(c, wx, 54, R, (o.dist || 0) / (R * k))); c.restore();
  }
  function road(c, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#4a5559'); g.addColorStop(1, '#343d41'); c.fillStyle = g; c.fillRect(0, y0, 960, y1 - y0);
    c.fillStyle = '#c8d0d0'; c.fillRect(0, y0, 960, 2.5); c.fillRect(0, y1 - 2.5, 960, 2.5); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(240,240,230,0.55)'; c.fillRect(i * 64 + 8, y0 + 11, 34, 3); }
    /* 煞車線 */
    c.fillStyle = C.key; c.fillRect(X0 - 2, y0, 4, y1 - y0);
  }
  function backdrop(c, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#1a3a4d'); g.addColorStop(1, '#4f7a74'); c.fillStyle = g; c.fillRect(0, y0, 960, y1 - y0); c.save(); c.beginPath(); c.rect(0, y0, 960, y1 - y0); c.clip();
    for (let i = 0; i < 20; i++) { const h = (y1 - y0) * (0.25 + 0.3 * hash(i + 4)); c.fillStyle = 'rgba(26,56,60,0.6)'; c.fillRect(i * 49, y1 - h, 44, h); }
    for (let i = 0; i < 12; i++) { const x = 42 + i * 82, h = 38 + 10 * hash(i), yb = y1; c.fillStyle = '#4e3c2c'; c.fillRect(x - 2, yb - h * 0.45, 4, h * 0.45); [[0, 0.72, 0.3], [-0.2, 0.52, 0.22], [0.2, 0.54, 0.22]].forEach(e => { const cx = x + e[0] * h, cy = yb - e[1] * h, r = e[2] * h, k = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r); k.addColorStop(0, '#5f9d70'); k.addColorStop(1, '#28563f'); c.fillStyle = k; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }); }
    c.restore();
  }
  function run(c, m, y, col, v0) {                             /* 煞車痕＋車＋箭頭 */
    if (m.on && m.d > 0.02) [[0.21, 0], [0.785, 0]].forEach(q => { const w = CL * (1 - q[0]); c.strokeStyle = 'rgba(18,22,24,0.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(0) - w, y + 1); c.lineTo(X(m.d) - w, y + 1); c.stroke(); });
    const b = m.on ? 1 : 0; car(c, X(m.d), y, CL, col, { brake: b, dip: b * Math.min(1, m.v / 3), dist: (m.d + 60) * PM });
    const cx = X(m.d) - CL / 2, l = m.v * 5.6; if (l > 6) W5.arrow(c, cx, y - 44, cx + l, y - 44, C.v, 6, Math.min(16, l * 0.8)); if (m.on && !m.done) W5.arrow(c, cx, y - 58, cx - 44, y - 58, C.a, 5, 14);
  }
  /* 路邊的公尺數與已走距離 */
  function meter(c, y, m, col, big) {
    [0, 10, 20, 30, 40].forEach(d => { line(c, [[X(d), y], [X(d), y + 10]], C.x, 2.5); if (big) T(c, 1, d + ' m', X(d), y + 26, C.x, 22); }); line(c, [[X(0), y + 5], [X(40), y + 5]], 'rgba(95,176,255,0.35)', 2);
    if (m.on && m.d > 0) { c.fillStyle = C.x; c.fillRect(X(0), y + 1, m.d * PM, 9); }
  }
  const rule = c => T(c, 1, L('煞車減速度大小固定 5 m/s²，不含反應時間', 'Braking at a steady 5 m/s², no reaction time'), 20, 32, C.a, 22, 'left');

  function single(c, s, v0, col, slow, T0, kmh, str) {
    const u = s.u, m = mot(v0, (u - T0) / slow), end = T0 + slow * v0 / AC, y = 292;
    rule(c); T(c, 1, slow === 1 ? L('實際速度', 'Real time') : L('慢動作（' + slow + ' 倍）', 'Slow motion (' + slow + '×)'), 940, 32, C.white, 22, 'right');
    backdrop(c, 56, 262); road(c, 262, 318);
    /* 路牌 */
    c.fillStyle = '#9fb0b8'; c.fillRect(X0 - 2, 142, 4, 120); P(c, 1, L('開始煞車', 'Brake here'), X0, 128, C.key, 22);
    for (let k = 1; k < v0 / AC; k++) if (m.t >= k) { const d = mot(v0, k).d; A(c, 0.33, () => car(c, X(d), y, CL, col, { brake: 0.6, dip: 0, dist: (d + 60) * PM })); }
    run(c, m, y, col, v0); meter(c, 326, m, col, true);
    for (let k = 1; k <= v0 / AC; k++) { const d = mot(v0, k).d; T(c, fin(u, T0 + k * slow, 0.25), k + ' s', X(d) + (v0 === 10 && k === 2 ? 20 : 0), 204 - (v0 === 10 && k === 1 ? 0 : 0), C.white, 22); }
    P(c, 1, L('時速 ' + kmh + ' 公里 ＝ ' + v0 + ' m/s', kmh + ' km/h = ' + v0 + ' m/s'), 20, 406, col, 26, 'left');
    P(c, 1, 't ＝ ' + m.t.toFixed(1) + ' s', 520, 406, C.white, 24); P(c, 1, 'v ＝ ' + m.v.toFixed(0) + ' m/s', 688, 406, C.v, 24); P(c, 1, 'd ＝ ' + Math.max(0, m.d).toFixed(1) + ' m', 864, 406, C.x, 24);
    T(c, fin(u, end + 0.3, 0.4), str[0], 250, 458, C.white, 24); T(c, fin(u, end + 1.0, 0.4), str[1], 692, 458, C.x, 24);
    K4.cap(c, fin(u, end + 1.8, 0.5), str[2], C.key, 509);
  }
  const step1 = (c, s) => single(c, s, 10, CA, 1.2, 1.5, 36, [L('停下時間：10 ÷ 5 ＝ 2 s', 'Stopping time: 10 ÷ 5 = 2 s'), L('距離：½ × 10 × 2 ＝ 10 m', 'Distance: ½ × 10 × 2 = 10 m'), L('10 m/s：2 s 停住，滑行 10 m', '10 m/s: stops in 2 s and 10 m')]);
  const step2 = (c, s) => single(c, s, 20, CB, 1.2, 1.1, 72, [L('停下時間：20 ÷ 5 ＝ 4 s', 'Stopping time: 20 ÷ 5 = 4 s'), L('距離：½ × 20 × 4 ＝ 40 m', 'Distance: ½ × 20 × 4 = 40 m'), L('20 m/s：4 s 停住，滑行 40 m', '20 m/s: stops in 4 s and 40 m')]);

  /* 3 兩個 v-t 三角形；大三角形剛好放得下 4 個小三角形 */
  function step3(c, s) {
    const u = s.u, y0 = 408, SX = 74, SY = 13, GA = [92, 10, CA], GB = [556, 20, CB], t = cl((u - 0.8) / 0.9, 0, 4);
    T(c, 1, L('v-t 圖線下的面積 ＝ 煞車距離', 'Area under v-t = braking distance'), 480, 32, C.white, 24);
    const tri = (gx, i, j, inv, a, x0) => A(c, a, () => { const w = 2 * SX, h = 10 * SY, x = gx + i * w + (x0 || 0), y = y0 - j * h; c.beginPath(); if (!inv) { c.moveTo(x, y); c.lineTo(x, y - h); c.lineTo(x + w, y); } else { c.moveTo(x + w, y - h); c.lineTo(x + w, y); c.lineTo(x, y - h); } c.closePath(); c.fillStyle = 'rgba(95,176,255,0.42)'; c.fill(); c.strokeStyle = 'rgba(200,228,255,0.9)'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); });
    [GA, GB].forEach((g, i) => {
      const gx = g[0], v0 = g[1], te = v0 / AC, q = Math.min(t, te), v = v0 - AC * q;
      K4.axes(c, { x0: gx, y0, w: 344, h: 306, X: z => gx + z * SX, Y: z => y0 - z * SY, xt: [0, 1, 2, 3, 4], yt: [10, 20], xf: String, yl: 'v (m/s)', ylx: gx - 34, yc: C.v, xl: 't (s)', xlx: gx + 356, xly: y0 + 44, sz: 22 });
      P(c, 1, i ? L('時速 72 公里', '72 km/h') : L('時速 36 公里', '36 km/h'), gx + 236, 92, g[2], 24);
      if (q > 0) { c.fillStyle = 'rgba(95,176,255,0.28)'; c.beginPath(); c.moveTo(gx, y0); c.lineTo(gx, y0 - v0 * SY); c.lineTo(gx + q * SX, y0 - v * SY); c.lineTo(gx + q * SX, y0); c.fill(); }
      line(c, [[gx, y0 - v0 * SY], [gx + q * SX, y0 - v * SY]], C.v, 6); W5.ball(c, gx + q * SX, y0 - v * SY, 8, C.v);
    });
    tri(GA[0], 0, 0, false, fin(u, 3.0, 0.4)); T(c, fin(u, 3.0, 0.4), '10 m', GA[0] + 48, y0 - 38, C.white, 24);
    T(c, fin(u, 3.4, 0.4), '½ × 2 × 10 ＝ 10 m', GA[0] + 222, 206, C.x, 24);
    [[0, 0, false], [0, 0, true], [1, 0, false], [0, 1, false]].forEach((q, i) => { const m = ease((u - 5.2 - i * 0.7) / 0.6); if (m <= 0) return; tri(GB[0], q[0], q[1], q[2], m, (1 - m) * -160); });
    [[48, 38], [98, 92], [196, 38], [48, 168]].forEach((q, i) => T(c, fin(u, 5.7 + i * 0.7, 0.3), '10 m', GB[0] + q[0], y0 - q[1], C.white, 24));
    T(c, fin(u, 4.6, 0.4), '½ × 4 × 20 ＝ 40 m', GB[0] + 236, 168, C.x, 24);
    K4.cap(c, fin(u, 8.6, 0.5), L('大三角形 ＝ 4 個小三角形：40 m 是 10 m 的 4 倍', 'Big triangle = 4 small ones: 40 m is 4 × 10 m'), C.key, 509);
  }

  function step4(c, s) {
    const u = s.u, T0 = 1.1, t = u - T0, a = mot(10, t), b = mot(20, t), ya = 172, yb = 340;
    rule(c); T(c, 1, L('同時開始煞車（實際速度）', 'Brake together (real time)'), 940, 32, C.white, 22, 'right');
    backdrop(c, 54, 146); road(c, 146, 196); backdrop(c, 246, 314); road(c, 314, 364);
    [[a, ya, CA, 10], [b, yb, CB, 20]].forEach(q => run(c, q[0], q[1], q[2], q[3])); meter(c, 202, a, CA, false); meter(c, 370, b, CB, false);
    T(c, fin(u, T0 + 2, 0.3), L('2 s 停住，10 m', 'stops: 2 s, 10 m'), X(10) + 18, 228, C.x, 24, 'left'); T(c, fin(u, T0 + 4, 0.3), L('4 s 停住，40 m', 'stops: 4 s, 40 m'), X(40), 398, C.x, 24, 'right');
    T(c, 1, '36 km/h', 20, 224, CA, 24, 'left'); T(c, 1, '72 km/h', 20, 394, CB, 24, 'left'); P(c, 1, 't ＝ ' + cl(t, 0, 4).toFixed(1) + ' s', 860, 86, C.white, 24);
    /* 用 10 m 當一格去量 */
    [0, 1, 2, 3].forEach(i => { const m = ease((u - 6.0 - i * 0.35) / 0.5); if (m <= 0) return; const x = X(i * 10), y = lerp(203, 371, m), xx = lerp(X(0), x, m); c.fillStyle = 'rgba(255,224,102,' + (0.9 - 0.12 * (i % 2)) + ')'; rr(c, xx + 1.5, y, 10 * PM - 3, 9, 3); c.fill(); });
    [['車速 2 倍', '2× speed', C.v, 6.4], ['時間 2 倍', '2× time', C.white, 7.1], ['煞車距離 4 倍', '4× distance', C.x, 7.8]].forEach((q, i) => P(c, fin(u, q[3], 0.4), L(q[0], q[1]), 230 + i * 250, 448, q[2], 26));
    K4.cap(c, fin(u, 8.5, 0.5), L('煞車距離和車速的平方成正比', 'Braking distance grows with speed squared'), C.key, 509);
  }
  W5.register('k5brake', { canvas: 'cvs-k5brake', steps: [8.5, 9.5, 10.5, 10.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
