/* kinematics_5 ｜ k5rocket 熄火不等於最高點（4 步）：1 點火加速　2 熄火還在上升　3 到最高點　4 落回地面
   向上為正，取 g＝10 m/s²，忽略空氣阻力。0～2 s：a＝+20 → v＝40 m/s、h＝40 m；2～6 s：a＝−10，再升 80 m → 120 m；
   6 s 起自由落下 √24≈4.9 s，落地速率約 49 m/s。高度尺按比例（以火箭底部為準），火箭本身放大畫。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, { ease, lerp, rr, hash } = W5, TAU = Math.PI * 2;
  const TE = 6 + Math.sqrt(24), PM = 3.08, GY = 458, Y = h => GY - h * PM, RX = 206;
  const acc = t => (t < 2 ? 20 : -10), vel = t => (t < 2 ? 20 * t : 40 - 10 * (t - 2)), hgt = t => (t < 2 ? 10 * t * t : 40 + 40 * (t - 2) - 5 * (t - 2) * (t - 2));
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 火箭：底部（噴嘴口）在 (x,y)，k＝1 時高 52 px；fire 0..1 火焰 */
  function rocket(c, x, y, k, fire, u) {
    c.save(); c.translate(x, y); c.scale(k, k);
    if (fire > 0.02) {
      const q = 1 + 0.16 * Math.sin(u * 41) + 0.09 * Math.sin(u * 67 + 1), l = 34 * fire * q;
      W5.glow(c, 0, 6, 30 * fire, '#ffb347', 0.6);
      [['#ff7a2e', 6.5, 1], ['#ffc04d', 4.4, 0.72], ['#fff6d0', 2.4, 0.42]].forEach(f => { c.fillStyle = f[0]; c.beginPath(); c.moveTo(-f[1], -1); c.bezierCurveTo(-f[1] * 1.3, l * f[2] * 0.45, -f[1] * 0.4, l * f[2] * 0.8, 0, l * f[2]); c.bezierCurveTo(f[1] * 0.4, l * f[2] * 0.8, f[1] * 1.3, l * f[2] * 0.45, f[1], -1); c.fill(); });
    }
    c.fillStyle = '#56646e'; c.beginPath(); c.moveTo(-4.5, -6); c.lineTo(4.5, -6); c.lineTo(6.5, 0); c.lineTo(-6.5, 0); c.fill();
    [-1, 1].forEach(s => { const g = c.createLinearGradient(0, 0, s * 17, 0); g.addColorStop(0, '#e2604f'); g.addColorStop(1, '#9c2f25'); c.fillStyle = g; c.beginPath(); c.moveTo(s * 7, -21); c.quadraticCurveTo(s * 15, -14, s * 16, 1); c.lineTo(s * 7, -5); c.fill(); });
    const b = c.createLinearGradient(-9, 0, 9, 0); b.addColorStop(0, '#a9b7bf'); b.addColorStop(0.35, '#ffffff'); b.addColorStop(1, '#8496a1');
    c.fillStyle = b; c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(-10, -22, -7.5, -37); c.lineTo(7.5, -37); c.quadraticCurveTo(10, -22, 7, -5); c.fill();
    const n = c.createLinearGradient(-8, 0, 8, 0); n.addColorStop(0, '#b43c30'); n.addColorStop(0.35, '#ff8a78'); n.addColorStop(1, '#8c2a20'); c.fillStyle = n; c.beginPath(); c.moveTo(-7.5, -37); c.quadraticCurveTo(-5, -48, 0, -53); c.quadraticCurveTo(5, -48, 7.5, -37); c.fill();
    c.fillStyle = '#c94a3c'; c.fillRect(-8.2, -13, 16.4, 2.6); c.fillStyle = '#5a6b75'; c.beginPath(); c.arc(0, -27, 4.6, 0, TAU); c.fill(); c.fillStyle = '#7fd0ea'; c.beginPath(); c.arc(0, -27, 3.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(-1.2, -28.3, 1, 0, TAU); c.fill();
    c.fillStyle = '#d9695a'; c.fillRect(-0.9, -20, 1.8, 16); c.restore();
  }
  /* 煙：在 0～2 s 之間沿途噴出，之後慢慢散開 */
  function smoke(c, t) {
    for (let i = 0; i < 46; i++) { const te = 2 * i / 46; if (t < te) break; const age = t - te, a = 0.42 * Math.exp(-age / 1.5); if (a < 0.02) continue;
      const y = Math.min(GY - 5, Y(hgt(te)) + 16 + 26 * (1 - Math.exp(-age * 2))), sp = (hash(i) - 0.5) * (12 + 46 * (1 - Math.exp(-age)) * (i < 16 ? 2 : 0.8)), r = 6 + 15 * (1 - Math.exp(-age * 1.2)) * (0.6 + 0.7 * hash(i + 50));
      const g = c.createRadialGradient(RX + sp, y, 0, RX + sp, y, r); g.addColorStop(0, 'rgba(226,232,232,' + a + ')'); g.addColorStop(1, 'rgba(226,232,232,0)'); c.fillStyle = g; c.beginPath(); c.arc(RX + sp, y, r, 0, TAU); c.fill(); }
  }
  function scene(c) {
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#0f2440'); g.addColorStop(0.6, '#234a5c'); g.addColorStop(1, '#5b7d70'); c.fillStyle = g; c.fillRect(0, 10, 424, GY - 10);
    for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.4 * hash(i + 3)) + ')'; c.beginPath(); c.arc(424 * hash(i + 7), 16 + 170 * hash(i + 90), 1.2, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(28,62,58,0.8)'; c.beginPath(); c.moveTo(0, GY); for (let i = 0; i <= 17; i++) c.lineTo(i * 25, GY - 22 - 14 * Math.sin(i * 0.8 + 2) - 8 * Math.sin(i * 2.1)); c.lineTo(424, GY); c.fill();
    c.fillStyle = '#3d6b55'; c.fillRect(0, GY, 424, 22); c.fillStyle = '#8b999f'; rr(c, RX - 48, GY, 96, 8, 2); c.fill(); c.fillStyle = '#5b6a72'; c.fillRect(RX - 40, GY + 7, 80, 5);
    /* 發射架 */
    c.strokeStyle = '#9fb0b8'; c.lineWidth = 2; c.beginPath(); c.moveTo(RX - 42, GY); c.lineTo(RX - 42, GY - 62); c.moveTo(RX - 32, GY); c.lineTo(RX - 32, GY - 62); for (let i = 0; i < 6; i++) { c.moveTo(RX - 42, GY - i * 10); c.lineTo(RX - 32, GY - (i + 1) * 10); } c.stroke();
    c.fillStyle = '#d9b36a'; c.fillRect(66, Y(120), 11, 120 * PM); c.strokeStyle = '#4a3413'; for (let m = 0; m <= 120; m += 10) { c.lineWidth = m % 40 ? 1.3 : 2.4; c.beginPath(); c.moveTo(77, Y(m)); c.lineTo(m % 40 ? 71 : 66, Y(m)); c.stroke(); }
    [0, 40, 80, 120].forEach(m => T(c, 1, String(m), 58, Y(m), C.x, 22, 'right')); T(c, 1, L('高度 (m)', 'height (m)'), 12, 36, C.x, 22, 'left');
    T(c, 1, L('火箭放大畫', 'rocket not to scale'), 212, 506, C.dim, 22);
  }
  const mark = (c, a, h, str, col) => { A(c, a, () => line(c, [[80, Y(h)], [412, Y(h)]], col, 2, [7, 6])); T(c, a, str, 414, Y(h) + (h > 100 ? -18 : 18), col, 22, 'right'); };
  const vec = (c, x, y, v, k, col, lw) => { const l = v * k; if (Math.abs(l) > 5) W5.arrow(c, x, y, x, y - l, col, lw, Math.min(lw * 2.8, Math.abs(l) * 0.8)); };

  /* 右側：放大圖（紅 v、綠 a）＋ v-t 圖 */
  function panel(c, t, u, fire, stage, scol, rest) {
    const v = vel(t), a = rest ? 0 : acc(t), cx = 554, cy = 268;
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 514, 68, C.white, 24); P(c, 1, 'v ＝ ' + (v < -0.5 ? '−' : v > 0.5 ? '+' : '') + Math.abs(v).toFixed(0) + ' m/s', 690, 68, C.v, 24); P(c, 1, 'h ＝ ' + Math.max(0, hgt(t)).toFixed(0) + ' m', 866, 68, C.x, 24);
    T(c, 1, L('向上為正　取 g ＝ 10 m/s²　忽略空氣阻力', 'Up is +, g = 10 m/s², no air drag'), 690, 30, C.white, 22);
    c.fillStyle = 'rgba(23,51,42,0.94)'; rr(c, 440, 98, 228, 344, 16); c.fill(); c.strokeStyle = scol; c.lineWidth = 2; c.stroke();
    T(c, 1, stage, cx, 122, scol, 24);
    rocket(c, cx, cy + 58, 2.1, fire, u);
    vec(c, cx + 62, cy, v, 2.15, C.v, 9); vec(c, cx - 62, cy, a, 4.9, C.a, 9); K4.dot(c, cx + 62, cy, 5, { col: C.v }); K4.dot(c, cx - 62, cy, 5, { col: C.a });
    const dir = q => (q > 0.5 ? L('向上', 'up') : q < -0.5 ? L('向下', 'down') : ''); 
    T(c, 1, L('加速度', 'accel.'), cx - 55, 394, C.a, 22); T(c, 1, (dir(a) + ' ' + Math.abs(a)).trim(), cx - 55, 422, C.a, 22); T(c, 1, L('速度', 'velocity'), cx + 56, 394, C.v, 22); T(c, 1, (dir(v) + ' ' + Math.abs(v).toFixed(0)).trim(), cx + 56, 422, C.v, 22);
    const gx = 736, gy = 264, X = q => gx + q * 17.4, YV = q => gy - q * 3.15;
    c.fillStyle = 'rgba(255,179,71,0.16)'; c.fillRect(X(0), YV(44), X(2) - X(0), 94 * 3.15 + 6);
    c.strokeStyle = 'rgba(246,243,234,0.13)'; c.lineWidth = 1.5; [40, 20, -20, -40].forEach(q => { c.beginPath(); c.moveTo(gx, YV(q)); c.lineTo(gx + 198, YV(q)); c.stroke(); });
    W5.arrow(c, gx, YV(-52), gx, YV(46), C.white, 3, 12); W5.arrow(c, gx, gy, gx + 212, gy, C.white, 3, 12);
    [40, 20, 0, -20, -40].forEach(q => T(c, 1, (q < 0 ? '−' : q ? '+' : '') + Math.abs(q), gx - 8, YV(q), C.v, 20, 'right')); T(c, 1, '2', X(2), gy + 18, C.white, 20); T(c, 1, '6', X(6) - 2, gy + 18, C.white, 20); T(c, 1, '10.9', X(TE), gy - 18, C.white, 20);
    T(c, 1, 'v (m/s)', gx + 44, 114, C.v, 22, 'left'); T(c, 1, 't (s)', 952, gy + 20, C.white, 22, 'right');
    const pts = [[X(0), YV(0)]]; if (t > 2) pts.push([X(2), YV(40)]); pts.push([X(t), YV(v)]); line(c, pts, C.v, 5.5); W5.ball(c, X(t), YV(v), 8, C.v);
  }
  function trail(c, t) { for (let k = 1; k <= Math.min(t, 6); k++) K4.dot(c, RX, Y(hgt(k)), 4, { col: 'rgba(255,255,255,0.55)' }); }
  function main(c, t, u, fire) {
    const y = Y(Math.max(0, hgt(t))); rocket(c, RX, y, 1, fire, u);
    if (t > 0) { vec(c, RX + 30, y - 26, vel(t), 1.05, C.v, 5); vec(c, RX - 30, y - 26, acc(t), 2.4, C.a, 5); }
  }

  const S1 = 2, T1 = 1.4, S2 = 1.3;
  function step1(c, s) {
    const u = s.u, t = cl((u - T1) / S1, 0, 2 - 1e-7), rest = u < T1, fire = ease((u - T1 + 0.7) / 0.6);   /* t 停在 2 s 前一瞬：引擎還在推，a 仍向上 */
    scene(c); smoke(c, rest ? 0 : t); if (u < T1 && fire > 0) W5.glow(c, RX, GY, 40 * fire, '#ffd9a0', 0.5); main(c, t, u, fire);
    mark(c, fin(u, T1 + 2 * S1, 0.4), 40, L('2 s：40 m', '2 s: 40 m'), C.key);
    panel(c, t, u, fire, rest ? L('準備點火', 'Ready') : L('引擎推進', 'Engine on'), '#ffb347', rest);
    T(c, fin(u, 5.9, 0.4), 'v ＝ 20 × 2 ＝ 40 m/s　　h ＝ ½ × 20 × 2² ＝ 40 m', 690, 464, C.white, 22);
    slow(c, S1); K4.P(c, fin(u, 6.6, 0.5), L('加速度向上：越飛越快', 'Acceleration up: faster and faster'), 690, 506, C.key, 24);
  }
  const slow = (c, k) => T(c, 1, L('慢動作（' + k + ' 倍）', 'Slow motion (' + k + '×)'), 414, 36, C.white, 22, 'right');
  function step2(c, s) {
    const u = s.u, T0 = 1.6, t = 2 + cl((u - T0) / S2, 0, 3), cut = ease((u - 0.7) / 0.4), fire = 1 - cut;
    scene(c); smoke(c, t); trail(c, t); mark(c, 1, 40, L('熄火 40 m', 'engine off, 40 m'), C.key); main(c, t + (cut > 0.5 ? 1e-6 : -1e-6), u, fire);
    panel(c, t + (cut > 0.5 ? 1e-6 : -1e-6), u, fire, cut > 0.5 ? L('熄火，仍在上升', 'Off, still rising') : L('引擎推進', 'Engine on'), cut > 0.5 ? C.key : '#ffb347');
    T(c, fin(u, 5.4, 0.4), L('兩支箭頭方向相反 → 速度每秒少 10', 'Opposite arrows → loses 10 m/s each second'), 690, 464, C.white, 22);
    slow(c, S2); P(c, fin(u, 6.4, 0.5), L('熄火後：v 向上、a 向下，減速上升', 'Engine off: v up, a down, still rising'), 690, 506, C.key, 24);
  }
  function step3(c, s) {
    const u = s.u, T0 = 0.6, t = 5 + cl((u - T0) / S2, 0, 1), top = T0 + S2;
    scene(c); smoke(c, t); trail(c, t); mark(c, 1, 40, L('熄火 40 m', 'engine off, 40 m'), C.key); mark(c, fin(u, top, 0.4), 120, L('最高 120 m', 'top, 120 m'), C.key); main(c, t, u, 0);
    A(c, fin(u, top + 0.8, 0.5), () => K4.span(c, 266, Y(41), 266, Y(119), C.x, 3)); T(c, fin(u, top + 0.8, 0.5), L('再升 80 m', '80 m more'), 280, Y(80), C.x, 24, 'left');
    panel(c, t, u, 0, t >= 6 ? L('最高點 v ＝ 0', 'Top: v = 0') : L('熄火，仍在上升', 'Off, still rising'), C.key);
    T(c, fin(u, top + 1.4, 0.4), L('40 ÷ 10 ＝ 4 s　　½ × 40 × 4 ＝ 80 m', '40 ÷ 10 = 4 s,   ½ × 40 × 4 = 80 m'), 690, 464, C.white, 22);
    slow(c, S2); P(c, fin(u, top + 2.4, 0.5), L('v 減到 0 才是最高點，加速度仍向下', 'The top is where v = 0; a is still down'), 690, 506, C.key, 24);
  }
  function step4(c, s) {
    const u = s.u, T0 = 0.8, t = 6 + cl((u - T0) / S2, 0, TE - 6), end = T0 + S2 * (TE - 6);
    scene(c); trail(c, 6); mark(c, 1, 120, L('最高 120 m', 'top, 120 m'), C.key); mark(c, 1, 40, L('熄火 40 m', 'engine off, 40 m'), 'rgba(255,224,102,0.55)');
    if (u > end) for (let i = 0; i < 16; i++) { const q = cl((u - end) / 1.4, 0, 1), sd = i % 2 ? 1 : -1, x = RX + sd * (10 + 60 * hash(i) * ease(q * 1.3)), y = GY - 4 - 16 * hash(i + 20) * q, r = 5 + 13 * q, a = 0.5 * (1 - q); if (a < 0.02) continue; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(214,204,180,' + a + ')'); g.addColorStop(1, 'rgba(214,204,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    main(c, t, u, 0);
    panel(c, t, u, 0, t >= TE ? L('落地瞬間', 'At impact') : L('自由落下', 'Free fall'), C.a);
    T(c, fin(u, end + 0.3, 0.4), L('120 ＝ 5 t²，t ≈ 4.9 s　　v ≈ 10 × 4.9 ＝ 49 m/s', '120 = 5t², t ≈ 4.9 s,   v ≈ 10 × 4.9 = 49 m/s'), 690, 464, C.white, 22);
    slow(c, S2); P(c, fin(u, end + 1.2, 0.5), L('v、a 都向下：越落越快，約 49 m/s 落地', 'v and a both down: lands at about 49 m/s'), 690, 506, C.key, 24);
  }
  W5.register('k5rocket', { canvas: 'cvs-k5rocket', steps: [8.5, 8.5, 7.5, 10], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
