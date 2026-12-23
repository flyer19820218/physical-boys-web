/* kinematics_5 ｜ k5toss 上去與下來（4 步）：1 往上拋　2 最高點　3 落回來　4 上下對稱
   向上為正，取 g＝10 m/s²，忽略空氣阻力，初速 +30 m/s：v＝30−10t，h＝30t−5t²（t＝0～6 s，最高 45 m）。
   球其實走同一條直線；第 3、4 步把下降畫在右邊一欄，方便和上升對照（畫面有註明）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, { ease, lerp, rr, hash } = W5, TAU = Math.PI * 2;
  const V = t => 30 - 10 * t, H = t => 30 * t - 5 * t * t, PM = 8, Y0 = 428, Y = h => Y0 - h * PM, GY = 470, X1 = 176, X2 = 372, R = 13;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  const ball = (c, x, y, r, a) => A(c, a == null ? 1 : a, () => W5.ball(c, x, y, r, '#fb923c'));

  function scene(c, kick) {
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#15304a'); g.addColorStop(0.7, '#2b5963'); g.addColorStop(1, '#5d8070'); c.fillStyle = g; c.fillRect(0, 10, 520, GY - 10);
    c.fillStyle = 'rgba(226,240,244,0.11)'; [[300, 210, 1], [470, 300, 0.7]].forEach(q => { c.beginPath(); [[-34, 4, 26], [0, -6, 34], [36, 5, 24]].forEach(e => { const x = q[0] + e[0] * q[2], y = q[1] + e[1], w = e[2] * q[2] * 1.2; c.moveTo(x + w, y); c.ellipse(x, y, w, e[2] * 0.5 * q[2], 0, 0, TAU); }); c.fill(); });
    c.fillStyle = 'rgba(30,66,60,0.75)'; c.beginPath(); c.moveTo(0, GY); for (let i = 0; i <= 20; i++) c.lineTo(i * 26, GY - 34 - 20 * Math.sin(i * 0.7) - 10 * Math.sin(i * 1.9 + 1)); c.lineTo(520, GY); c.fill();
    [[88, 48], [278, 40]].forEach(q => { const h = q[1], x = q[0]; c.fillStyle = '#5c4430'; c.fillRect(x - h * 0.05, GY - h * 0.45, h * 0.1, h * 0.45); [[0, 0.72, 0.3], [-0.2, 0.55, 0.22], [0.2, 0.56, 0.22]].forEach(e => { const cx = x + e[0] * h, cy = GY - e[1] * h, r = e[2] * h, k = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r); k.addColorStop(0, '#6fb27a'); k.addColorStop(1, '#2c5f46'); c.fillStyle = k; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }); });
    c.fillStyle = '#3d7355'; c.fillRect(0, GY, 520, 15); c.fillStyle = '#7fb98a'; c.fillRect(0, GY, 520, 2.5);
    /* 高度尺：0＝拋出處 */
    c.fillStyle = '#d9b36a'; c.fillRect(56, Y(45), 11, Y0 - Y(45)); c.strokeStyle = '#4a3413'; for (let m = 0; m <= 45; m += 5) { c.lineWidth = m % 10 ? 1.3 : 2.4; c.beginPath(); c.moveTo(67, Y(m)); c.lineTo(m % 10 ? 61 : 56, Y(m)); c.stroke(); }
    [0, 10, 20, 30].forEach(m => T(c, 1, String(m), 48, Y(m), C.x, 20, 'right')); T(c, 1, '45', 48, Y(45), C.x, 20, 'right'); T(c, 1, L('高度 (m)', 'h (m)'), 8, 36, C.x, 20, 'left');
    launcher(c, X1, kick);
  }
  /* 彈簧發球器：口在 Y0；kick 0＝壓縮、1＝彈出 */
  function launcher(c, x, kick) {
    const py = lerp(Y0 + 15, Y0 + R, kick);
    c.fillStyle = 'rgba(4,14,11,0.4)'; c.beginPath(); c.ellipse(x, GY + 4, 34, 5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#dce5e9'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const y = lerp(py + 4, GY - 6, i / 10); c.lineTo(x + (i % 2 ? 9 : -9), y); } c.stroke();
    c.fillStyle = '#ffb347'; rr(c, x - 13, py, 26, 5, 2); c.fill();
    const g = c.createLinearGradient(x - 20, 0, x + 20, 0); g.addColorStop(0, 'rgba(190,210,220,0.85)'); g.addColorStop(0.25, 'rgba(190,210,220,0.25)'); g.addColorStop(0.8, 'rgba(120,140,152,0.25)'); g.addColorStop(1, 'rgba(90,108,120,0.9)'); c.fillStyle = g; c.fillRect(x - 19, Y0 + 2, 38, GY - Y0 - 2);
    c.fillStyle = '#6f828d'; rr(c, x - 22, Y0, 44, 5, 2); c.fill(); c.fillStyle = '#52646e'; rr(c, x - 30, GY - 6, 60, 8, 3); c.fill();
  }
  /* 速度箭頭以球心為中點；加速度箭頭固定長度、一直向下 */
  const vA = (c, x, y, v, a) => A(c, a == null ? 1 : a, () => { const l = v * 2.1; if (Math.abs(l) > 5) W5.arrow(c, x, y + l / 2, x, y - l / 2, C.v, 6, Math.min(16, Math.abs(l) * 0.8)); });
  const aA = (c, x, y, a) => A(c, a == null ? 1 : a, () => W5.arrow(c, x, y - 21, x, y + 21, C.a, 5, 14));
  function head(c, slow) {
    T(c, 1, L('向上為正　取 g ＝ 10 m/s²', 'Up is +,  g = 10 m/s²'), 738, 34, C.white, 22); T(c, 1, slow ? L('慢動作（慢 ' + slow + ' 倍）', 'Slow motion (' + slow + '× slower)') : L('實際速度，忽略空氣阻力', 'Real time, no air drag'), 738, 66, C.dim, 22);
  }
  const live = (c, t, y) => { P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 640, y, C.white, 24); P(c, 1, 'v ＝ ' + sg(+V(t).toFixed(0)) + ' m/s', 836, y, C.v, 24); };

  /* 右側：每秒的速度箭頭並排，綠色＝每秒 −10 */
  function cols(c, u, ks, when, base) {
    const S = 6.6, X = i => 600 + i * 126; line(c, [[546, base], [936, base]], 'rgba(246,243,234,0.55)', 2.5); T(c, 1, '0', 536, base, C.white, 22, 'right');
    ks.forEach((k, i) => {
      const a = fin(u, when(k), 0.35), v = V(k); if (!a) return; const tip = base - v * S;
      A(c, a, () => { if (v) W5.arrow(c, X(i), base, X(i), lerp(base, tip, a), C.v, 9, 20); else K4.dot(c, X(i), base, 7, { col: C.v }); });
      T(c, a, sg(v), X(i) + (i && v > 0 ? 8 : 0), v > 0 ? tip - 20 : tip + 20, C.v, 26); T(c, a, k + ' s', X(i), v > 0 || (v === 0 && ks[ks.length - 1] === k) ? base + 24 : base - 24, C.white, 24);
      if (i) { const pt = base - V(ks[i - 1]) * S, b = fin(u, when(k) + 0.35, 0.35), xx = X(i) - 34; A(c, b, () => { line(c, [[X(i - 1) + 12, pt], [X(i) + 4, pt]], 'rgba(76,217,100,0.65)', 2, [6, 6]); W5.arrow(c, xx, pt, xx, tip, C.a, 5, 14); }); T(c, b, '−10', xx - 10, (pt + tip) / 2 + (v < 0 ? 0 : 6), C.a, 24, 'right'); }
    });
  }

  const S1 = 1.8;
  function step1(c, s) {
    const u = s.u, T0 = 1.3, t = cl((u - T0) / S1, 0, 2), w = k => T0 + k * S1; scene(c, ease((u - T0 + 0.12) / 0.14)); head(c, S1);
    [0, 1, 2].forEach(k => { if (t < k || u < T0) return; if (k < t) { ball(c, X1, Y(H(k)), R, 0.45); vA(c, X1 + 28, Y(H(k)), V(k), 0.6); } T(c, fin(u, w(k), 0.3), 't ＝ ' + k + ' s', X1 + 52, Y(H(k)) - (k ? 0 : 14), C.white, 22, 'left'); T(c, fin(u, w(k), 0.3), sg(V(k)) + ' m/s', X1 + 140, Y(H(k)) - (k ? 0 : 14), C.v, 22, 'left'); T(c, fin(u, w(k), 0.3), H(k) + ' m', X1 + 246, Y(H(k)) - (k ? 0 : 14), C.x, 22, 'left'); });
    ball(c, X1, Y(H(t)) + (u < T0 ? 2 : 0), R); if (u >= T0) { vA(c, X1 + 28, Y(H(t)), V(t)); aA(c, X1 - 28, Y(H(t))); }
    live(c, t, 112); cols(c, u, [0, 1, 2], w, 372);
    T(c, fin(u, T0 + 0.4, 0.4), L('紅：速度　綠：每秒的速度變化', 'Red: velocity, green: change per second'), 738, 438, C.white, 22);
    K4.cap(c, fin(u, w(2) + 1.0, 0.5), L('越飛越慢：每 1 秒速度少 10 m/s', 'Slowing down: 10 m/s less every second'), C.key, 512);
  }

  function step2(c, s) {
    const u = s.u, T0 = 0.6, t = 2 + cl((u - T0) / S1, 0, 1), top = T0 + S1; scene(c, 1); head(c, S1);
    [0, 1, 2].forEach(k => { ball(c, X1, Y(H(k)), R, 0.4); vA(c, X1 + 28, Y(H(k)), V(k), 0.5); });
    line(c, [[70, Y(45)], [X1 - 44, Y(45)]], C.x, 2, [6, 6]); T(c, fin(u, top, 0.3), L('最高 45 m', 'top: 45 m'), X1 + 32, Y(45) - 8, C.x, 24, 'left');
    ball(c, X1, Y(H(t)), R); vA(c, X1 + 28, Y(H(t)), V(t)); aA(c, X1 - 28, Y(H(t)));
    live(c, t, 112);
    A(c, 1 - fin(u, top, 0.35), () => cols(c, 9, [0, 1, 2], () => 0, 372));
    /* 放大看最高點前後 0.1 s */
    const a = fin(u, top + 0.4, 0.5); A(c, a, () => { line(c, [[X1 + 20, Y(45) + 14], [546, 160]], 'rgba(246,243,234,0.35)', 2, [7, 7]); c.fillStyle = 'rgba(23,51,42,0.94)'; rr(c, 546, 146, 396, 262, 16); c.fill(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2; c.stroke(); });
    T(c, a, L('放大看最高點前後', 'Zoom in around the top'), 744, 172, C.white, 24);
    [2.9, 3, 3.1].forEach((q, i) => {
      const b = fin(u, top + 0.9 + i * 0.8, 0.4), x = 618 + i * 126, y = 268, v = +V(q).toFixed(0);
      T(c, b, q.toFixed(1) + ' s', x, 208, C.white, 22);
      A(c, b, () => { W5.ball(c, x, y, 21, '#fb923c'); W5.arrow(c, x - 34, y - 30, x - 34, y + 30, C.a, 6, 17); if (v) W5.arrow(c, x + 34, y + v * 17, x + 34, y - v * 17, C.v, 6, 15); });
      T(c, b, 'v ＝ ' + sg(v), x, 332, C.v, 24); T(c, b, 'a ＝ −10', x, 372, C.a, 24);
    });
    T(c, fin(u, top + 3.4, 0.5), L('0.2 s 內 v 由 +1 變成 −1：加速度一直都在', 'v goes +1 to −1 in 0.2 s: a never stops'), 744, 440, C.white, 22);
    K4.cap(c, fin(u, top + 4.2, 0.5), L('最高點 v ＝ 0，加速度仍是 10 m/s² 向下', 'At the top v = 0, yet a is still 10 m/s² down'), C.a, 512);
  }

  function hop(c, a) { A(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(X1 + 18, Y(45) - 8); c.quadraticCurveTo((X1 + X2) / 2, Y(45) - 34, X2 - 18, Y(45) - 8); c.stroke(); c.setLineDash([]); }); }
  function step3(c, s) {
    const u = s.u, T0 = 1.3, t = 3 + cl((u - T0) / S1, 0, 3), w = k => T0 + (k - 3) * S1; scene(c, 1); head(c, S1); hop(c, 1);
    [0, 1, 2, 3].forEach(k => { ball(c, X1, Y(H(k)), R, 0.35); vA(c, X1 + 28, Y(H(k)), V(k), 0.4); });
    T(c, 1, L('上升', 'up'), X1 - 48, 250, C.dim, 22); T(c, 1, L('下降', 'down'), (X1 + X2) / 2, 250, C.white, 22);
    [4, 5, 6].forEach(k => { if (u < w(k)) return; if (k < t) { ball(c, X2, Y(H(k)), R, 0.45); vA(c, X2 + 28, Y(H(k)), V(k), 0.6); } T(c, fin(u, w(k), 0.3), sg(V(k)) + ' m/s', X2 + 46, Y(H(k)), C.v, 22, 'left'); });
    const m = ease((u - 0.2) / 0.8); ball(c, lerp(X1, X2, m), Y(H(t)) - 14 * Math.sin(m * Math.PI), R); if (m >= 1) { vA(c, X2 + 28, Y(H(t)), V(t)); aA(c, X2 - 28, Y(H(t))); }
    T(c, 1, L('同一條直線，分兩欄比較', 'Same line, shown side by side'), 306, 506, C.dim, 22);
    live(c, t, 112); cols(c, u, [4, 5, 6], w, 190);
    P(c, fin(u, w(6) + 0.6, 0.5), L('越落越快：每 1 秒 v 仍少 10', 'Faster: v still drops 10 each s'), 738, 506, C.key, 24);
  }

  function step4(c, s) {
    const u = s.u, T0 = 0.8, t = cl(u - T0, 0, 6); scene(c, u < T0 - 0.1 ? 0 : 1); head(c, 0); hop(c, fin(u, T0 + 2.6, 0.4));
    [0, 1, 2].forEach(k => {
      const q = 6 - k, y = Y(H(k)), end = 7.0 + (2 - k) * 0.7, on = fin(u, end, 0.4);
      if (t >= k && u >= T0) { ball(c, X1, y, R, 0.45); vA(c, X1 + 28, y, V(k), 0.75); T(c, 1, sg(V(k)), X1 + 42, y - (k === 0 ? 14 : 0), C.v, 22, 'left'); }
      if (t >= q) { ball(c, X2, y, R, t >= 6 && k === 0 ? 1 : 0.45); vA(c, X2 + 28, y, V(q), 0.75); T(c, 1, sg(V(q)), X2 + 44, y, C.v, 22, 'left'); }
      A(c, on, () => { line(c, [[X1 + 86, y], [X2 - 22, y]], C.key, 2.5, [7, 6]); }); 
    });
    if (t < 6) { const down = t > 3, m = ease((t - 2.8) / 0.4), x = lerp(X1, X2, m); ball(c, x, Y(H(t)) - 8 * Math.sin(m * Math.PI), R); vA(c, x + 28, Y(H(t)), V(t)); aA(c, x - 28, Y(H(t))); }
    T(c, 1, L('同一條直線，分兩欄比較', 'Same line, shown side by side'), 306, 506, C.dim, 22);
    const gx = 596, gy = 270, X = v => gx + v * 53, YV = v => gy - v * 4.7;
    A(c, 1, () => { c.strokeStyle = 'rgba(246,243,234,0.12)'; c.lineWidth = 1.5; [30, 20, 10, -10, -20, -30].forEach(v => { c.beginPath(); c.moveTo(gx, YV(v)); c.lineTo(gx + 326, YV(v)); c.stroke(); }); });
    W5.arrow(c, gx, gy + 158, gx, gy - 162, C.white, 3, 13); W5.arrow(c, gx, gy, gx + 346, gy, C.white, 3, 13);
    [30, 20, 10, 0, -10, -20, -30].forEach(v => T(c, 1, sg(v), gx - 10, YV(v), C.v, 20, 'right')); [1, 2, 4, 5, 6].forEach(v => T(c, 1, String(v), X(v), gy + (v < 3 ? 19 : -19), C.white, 20));
    T(c, 1, 'v (m/s)', gx + 14, 108, C.v, 22, 'left'); T(c, 1, 't (s)', 944, gy + 30, C.white, 22, 'right');
    line(c, [[X(0), YV(30)], [X(t), YV(V(t))]], C.v, 6); W5.ball(c, X(t), YV(V(t)), 9, C.v);
    const p = fin(u, T0 + 3, 0.4); A(c, p, () => { c.strokeStyle = C.key; c.lineWidth = 3; c.beginPath(); c.arc(X(3), gy, 13, 0, TAU); c.stroke(); }); T(c, p, L('3 s：最高點', '3 s: the top'), X(3) + 14, gy - 62, C.key, 22, 'left');
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 868, 150, C.white, 22);
    [[0, 3, L('上升 3 s', 'up 3 s')], [3, 6, L('下降 3 s', 'down 3 s')]].forEach(q => { const a = fin(u, 7.0, 0.4); A(c, a, () => { line(c, [[X(q[1]), gy + 48], [X(q[1]), 448]], 'rgba(246,243,234,0.3)', 1.5, [4, 5]); K4.span(c, X(q[0]) + 4, 440, X(q[1]) - 4, 440, C.white, 3); }); T(c, a, q[2], X((q[0] + q[1]) / 2), 464, C.white, 22); });
    P(c, fin(u, 8.6, 0.5), L('同高度速率相同，上升時間＝下降時間', 'Same height, same speed'), 738, 506, C.key, 22);
  }
  W5.register('k5toss', { canvas: 'cvs-k5toss', steps: [7.5, 8.5, 8.5, 11], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
