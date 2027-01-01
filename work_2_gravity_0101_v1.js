/* ==================================================================
   work_2_gravity_0101_v1.js ｜ 分頁二「抬書包」的畫面（window.W2Gravity.draw）
   依賴：work_2_common_0101_v1.js、work_2_person_0101_v1.js。
   瑪爾斯站在高 h 的木平台上，用繩子把書包等速拉上來（底部升到和平台同高），再從那裡放手。
   只負責畫：高度、速率、U、K、形變量全部由 work_2.html 的 currentH／currentV／curU／curK／squashOffset 給。
   畫布 1000×470，地面 y＝408，每公尺 58 px（書包放大畫）。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.W2A, { COL, TAU, cl, ease, lerp, hash, rr } = A;
  const G = 408, PPM = 58, BX = 462, EDGE = 498, SC = 0.42, BH = 58, BW = 54, HK = 64;   /* HK＝書包底到提把 */

  function backdrop(c) {
    const g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, '#0f2723'); g.addColorStop(1, '#183a32'); c.fillStyle = g; c.fillRect(0, 0, 1000, G);
    c.fillStyle = '#1b3b34'; c.fillRect(205, 238, 160, G - 238); c.fillStyle = '#234a41'; c.fillRect(199, 232, 172, 8);          /* 遠處的教室 */
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(9,24,20,.65)'; c.fillRect(217 + k * 37, 254 + r * 50, 24, 26); c.fillStyle = 'rgba(163,184,176,.14)'; c.fillRect(228 + k * 37, 254 + r * 50, 2, 26); }
    A.tree(c, 178, G, 1.5, 0.75); A.tree(c, 742, G, 1.7, 0.75);
    c.fillStyle = '#33281f'; c.fillRect(0, G, 1000, 470 - G); c.fillStyle = '#2c5a42'; c.fillRect(0, G, 1000, 7); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 60; i++) c.fillRect(hash(i) * 1000, G + 12 + hash(i + 70) * 46, 8 + hash(i + 9) * 12, 2);
  }
  function platform(c, h) {
    const y = G - h * PPM, x0 = EDGE + 8, x1 = 738, n = Math.max(1, Math.round(h / 1.5)), beam = (x, y0, X, Y, w, col) => { c.strokeStyle = '#1d140d'; c.lineWidth = w + 3; c.beginPath(); c.moveTo(x, y0); c.lineTo(X, Y); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    c.save(); c.lineCap = 'butt'; for (let i = 0; i < n; i++) { const a = G - (G - y) * i / n, b = G - (G - y) * (i + 1) / n; beam(x0 + 6, a - 2, x1 - 42, b + 8, 6, '#6d4f34'); beam(x1 - 42, a - 2, x0 + 6, b + 8, 6, '#77583a'); if (i) beam(x0, a, x1 - 36, a, 7, '#8a6845'); }
    [x0 + 6, x1 - 42].forEach(x => beam(x, G, x, y, 12, '#9a764f'));
    beam(x1 - 26, G, x1 - 26, y - 34, 5, '#a9b4b9'); beam(x1 - 4, G, x1 - 4, y - 34, 5, '#a9b4b9'); for (let q = G - 16; q > y - 30; q -= 19) beam(x1 - 26, q, x1 - 4, q, 4, '#8f9aa0');   /* 梯子 */
    c.fillStyle = '#1d140d'; c.fillRect(EDGE - 1, y - 1, x1 - EDGE - 28, 15); c.fillStyle = '#b98d5e'; c.fillRect(EDGE + 1, y, x1 - EDGE - 32, 11); c.fillStyle = '#8a6845'; for (let x = EDGE + 38; x < x1 - 34; x += 40) c.fillRect(x, y, 2, 11); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(EDGE + 1, y, x1 - EDGE - 32, 2); c.restore();
    return y;
  }
  /* 書包：(x, y)＝底部中心；q＝形變 px（壓扁、變寬） */
  function bag(c, x, y, q, name) {
    c.save(); c.translate(x, y); const sx = 1 + q * 0.014, sy = 1 - q / 90; c.scale(sx, sy); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = '#0b1512'; c.lineWidth = 8; const hd = new Path2D('M-9 -56 C-9 -68 9 -68 9 -56'); c.stroke(hd); c.strokeStyle = '#1d5f78'; c.lineWidth = 4.5; c.stroke(hd);
    const b = new Path2D('M-25 -4 C-28 -20 -27 -40 -22 -50 C-18 -59 18 -59 22 -50 C27 -40 28 -20 25 -4 C24 0 -24 0 -25 -4 Z'), g = c.createLinearGradient(-27, 0, 27, 0); g.addColorStop(0, '#3c9cc0'); g.addColorStop(0.45, '#2f86a9'); g.addColorStop(1, '#1d5f78');
    c.fillStyle = '#1b4f64'; c.strokeStyle = '#0b1512'; c.lineWidth = 2.5; [-1, 1].forEach(s => { rr(c, s < 0 ? -33 : 23, -26, 10, 23, 5); c.fill(); c.stroke(); }); c.fillStyle = g; c.fill(b); c.stroke(b);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.6; c.stroke(new Path2D('M-21 -37 C-10 -41 10 -41 21 -37')); c.fillStyle = '#e9c46a'; c.fillRect(13, -41, 3, 7);
    c.fillStyle = '#256f8d'; rr(c, -24, -31, 48, 27, 6); c.fill(); c.strokeStyle = '#0b1512'; c.lineWidth = 1.8; c.stroke(); c.restore();
    A.label(c, name, x, y - 17.5 * sy, COL.white, 22, 'center');
  }

  /* s：{ type, H, v, U, K, Emax, m, h, squash, lifting } */
  function draw(c, s) {
    const tr = root.tr, py = G - s.h * PPM, by = G - s.H * PPM, drop = s.type === 'drop', hy = by - HK; A.clear(c, 1000, 470); backdrop(c);
    /* 零位能參考面 */
    platform(c, s.h); A.dash(c, 14, G, 748, G, COL.yellow, 4, [12, 9]); A.pill(c, tr('零位能參考面 (地面 U = 0)', 'Zero Potential Level (Ground U = 0)'), 16, G + 36, COL.yellow, 22, 'left');
    /* 公尺尺 */
    const RX = 160; c.save(); for (let m = 0; m < 5; m++) { c.fillStyle = m % 2 ? '#dfe6df' : '#5c7a70'; c.fillRect(RX, G - (m + 1) * PPM, 9, PPM); } c.strokeStyle = '#0b1512'; c.lineWidth = 1.5; c.strokeRect(RX, G - 5 * PPM, 9, 5 * PPM); c.restore();
    for (let m = 1; m <= 5; m++) A.label(c, m + ' m', RX + 16, G - m * PPM, COL.dim, 22, 'left');
    if (s.H > 0.05) { A.dash(c, RX - 14, by, BX - 34, by, 'rgba(255,224,102,.55)', 2, [6, 6]); A.arrow(c, RX - 16, G, RX - 16, by, COL.yellow, 5, 15); }
    A.pill(c, 'h = ' + s.H.toFixed(1) + ' m', RX - 24, Math.min(G - 26, (G + by) / 2), COL.yellow, 22, 'right', 4);
    A.pill(c, 'm = ' + s.m + ' kg', 14, 26, COL.white, 22, 'left');
    /* 繩子：手 → 書包提把；拉上來的繩子盤在平台上 */
    const MX = EDGE + 26, U = s.H * PPM, stroke = 30;
    const grip = ph => { const q = (((U / (2 * stroke) + ph) % 1) + 1) % 1, k = q < 0.5 ? q * 2 : 1 - ease((q - 0.5) * 2); return { y: Math.min(hy, py - 50 - stroke * k * 0.72), away: q < 0.5 ? 0 : Math.sin((q - 0.5) * TAU) * 7 }; };
    const pulled = s.H / s.h, a = grip(0), b = grip(0.5), near = ease((U - (s.h * PPM - 34)) / 34);
    c.save(); c.lineCap = 'round'; const coil = drop ? 1 : pulled; for (let i = 0; i < Math.ceil(coil * 4); i++) { c.strokeStyle = '#2a1d12'; c.lineWidth = 6; c.beginPath(); c.ellipse(MX + 62, py - 4 - i * 4, 22, 5, 0, 0, TAU); c.stroke(); c.strokeStyle = '#d9b98a'; c.lineWidth = 3.2; c.stroke(); } c.restore();
    if (!drop) { c.save(); c.lineCap = 'round'; const tp = Math.min(a.y, b.y); const rope = () => { c.beginPath(); c.moveTo(BX, hy + 2); c.lineTo(BX, tp - 4); if (near < 1) c.bezierCurveTo(BX + 6, tp - 16, MX - 4, py - 40, MX + 42, py - 6); c.stroke(); }; c.strokeStyle = '#2a1d12'; c.lineWidth = 6; rope(); c.strokeStyle = '#d9b98a'; c.lineWidth = 3.4; rope(); c.restore(); }
    const fallen = s.h - s.H, shock = drop && s.H <= 0.02;
    /* 撞擊地面 */
    if (s.squash > 1) { c.save(); const k = s.squash / 42; for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1, u = hash(i); c.fillStyle = 'rgba(206,190,160,' + (0.16 + 0.3 * k) + ')'; c.beginPath(); c.arc(BX + sd * (34 + u * 46 * (0.4 + k)), G - 4 - hash(i + 5) * 16 * k, 5 + 9 * hash(i + 3), 0, TAU); c.fill(); } c.strokeStyle = COL.yellow; c.lineWidth = 4; c.lineCap = 'round'; [-1, 1].forEach(q => [[46, -12, 76, -26], [48, -2, 86, -6]].forEach(l => { c.beginPath(); c.moveTo(BX + q * l[0], G + l[1]); c.lineTo(BX + q * lerp(l[0], l[2], k), G + lerp(l[1], l[3], k)); c.stroke(); })); c.restore(); }
    c.save(); c.fillStyle = 'rgba(0,0,0,' + (0.4 - 0.05 * s.H) + ')'; c.beginPath(); c.ellipse(BX, G + 5, 30 + s.squash * 0.5, 5, 0, 0, TAU); c.fill(); c.restore();
    bag(c, BX, by, s.squash, tr('書包', 'Bag'));
    /* 瑪爾斯（面向左，站在平台邊） */
    const hold = drop ? 1 : near, hand = (g, dx) => [BX + (drop ? 0 : g.away) + (drop ? 0 : dx * hold), drop ? py - 64 : g.y];
    root.W2Person.haul(c, { x: MX, y: py, sc: SC, drop, k: ease(fallen / 0.22), near, sway: 0.03 * Math.sin(U / stroke * Math.PI), start: s.H < 0.02, lifting: s.lifting, shock, a: hand(a, 5), b: hand(b, -5) });
    /* 力與速度 */
    const cy = by - 27 * (1 - s.squash / 90), F = 30 + 8 * s.m, tight = s.H < 0.75;
    A.arrow(c, BX - 40, cy, BX - 40, cy + F, COL.orange, 6, 16);
    const mgY = Math.min(cy + F * 0.62 + (drop ? 8 : 4), G + 8);
    A.pill(c, 'mg = ' + (s.m * 9.8).toFixed(1) + ' N', BX - 54, tight ? Math.min(mgY, G - 20) : mgY, COL.orange, 22, 'right', 200);
    if (s.lifting) { A.arrow(c, BX - 40, cy - 2, BX - 40, cy - 2 - F, COL.green, 6, 16); A.pill(c, tr('F (抬升施力)', 'F (Lifting Force)'), BX - 54, cy - F * 0.62 - 8 - (tight ? 12 : 0), COL.green, 22, 'right', 176); }
    if (drop) {
      const v = s.v, vl = Math.min(118, v * 9.5 + 14), vx = BX + 48, vy = Math.max(cy - 14, py + 18);
      if (v > 0.2) A.arrow(c, vx, Math.min(vy, G - vl - 6), vx, Math.min(vy + vl, G - 6), COL.teal, 7, 18);
      const ly = shock ? G - 74 : cl(vy + vl / 2, 0, G - 40); A.pill(c, 'v = ' + v.toFixed(1) + ' m/s', vx + 14, Math.max(ly, py + 36), COL.teal, 22, 'left');
      if (shock) A.pill(c, tr('落地瞬間', 'at impact'), vx + 14, G - 32, COL.yellow, 22, 'left');
    }
    /* 能量長條：U 橘、K 黃、E 綠 */
    const px = 762, bw = 46, base = 344, bh = 232, mx = Math.max(10, s.Emax); A.panel(c, px, 14, 228, 432); A.label(c, tr('能量狀態', 'Energy'), px + 114, 40, COL.white, 24);
    [['U', tr('位能', 'PE'), s.U, COL.U], ['K', tr('動能', 'KE'), s.K, COL.K], ['E', tr('總和', 'Total'), s.U + s.K, COL.E]].forEach((q, i) => {
      const x = px + 40 + i * 74; A.vbar(c, x - bw / 2, base, bw, bh, q[2] / mx, q[3]); A.label(c, Math.round(q[2]) + ' J', x, base - bh - 20, q[3], 22);
      A.label(c, q[0], x, base + 24, q[3], 26); A.label(c, q[1], x, base + 54, COL.white, 22);
    });
    A.label(c, 'E = U + K', px + 114, base + 84, COL.E, 22);
  }
  root.W2Gravity = { draw, H: 470 };
})(window);
