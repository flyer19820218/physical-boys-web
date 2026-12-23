/* newton_3 ｜ n3rocket 水火箭與火箭（4 步）：1 打氣　2 瓶子推水、水推瓶子　3 水量：太少／約三分之一／太多　4 太空中的火箭
   第 3 步的高度只是示意（中間最高），不標公尺；第 2、4 步兩支力箭頭嚴格等長。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease, lerp } = N3;
  const TAU = Math.PI * 2, GY = 440;

  /* 瓶身輪廓（倒立：瓶口朝下在 (0,0)，瓶底在 -230） */
  function bottlePath(c) { c.beginPath(); c.moveTo(-11, 0); c.lineTo(-11, -18); c.bezierCurveTo(-14, -48, -46, -54, -46, -92); c.lineTo(-46, -196); c.quadraticCurveTo(-46, -226, -22, -228); c.lineTo(22, -228); c.quadraticCurveTo(46, -226, 46, -196); c.lineTo(46, -92); c.bezierCurveTo(46, -54, 14, -48, 11, -18); c.lineTo(11, 0); c.closePath(); }
  /* 水火箭：瓶口 (x,y)；fill 水量 0..1（以瓶身高度計）；pr 氣壓 0..1（氣體亮點變密） */
  function bottle(c, x, y, s, fill, pr, u) {
    c.save(); c.translate(x, y); c.scale(s, s);
    /* 尾翼 */
    [[-1], [1]].forEach(q => { c.fillStyle = q[0] < 0 ? '#e8583f' : '#c43d29'; c.beginPath(); c.moveTo(q[0] * 42, -112); c.lineTo(q[0] * 84, -34); c.lineTo(q[0] * 82, -4); c.lineTo(q[0] * 24, -52); c.closePath(); c.fill(); c.strokeStyle = '#6d160f'; c.lineWidth = 2.4; c.stroke(); });
    bottlePath(c); const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, 'rgba(214,240,248,0.55)'); g.addColorStop(0.3, 'rgba(214,240,248,0.16)'); g.addColorStop(1, 'rgba(160,205,222,0.42)'); c.fillStyle = g; c.fill();
    c.save(); bottlePath(c); c.clip();
    if (fill > 0) { const wy = -18 - 206 * fill, w = c.createLinearGradient(0, wy, 0, 0); w.addColorStop(0, '#5cb8f0'); w.addColorStop(1, '#2370b8'); c.fillStyle = w; c.fillRect(-50, wy, 100, -wy + 2); c.fillStyle = 'rgba(220,244,255,0.8)'; c.beginPath(); c.ellipse(0, wy, 46, 5, 0, 0, TAU); c.fill(); }
    const top = -222, bot = -26 - 206 * fill, n = Math.round(6 + 40 * (pr || 0)); if (bot - top > 14) for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(255,240,180,0.9)'; const px = -38 + 76 * N3.hash(i + 3) + 4 * Math.sin((u || 0) * 5 + i * 2), py = top + (bot - top) * N3.hash(i + 77) + 4 * Math.cos((u || 0) * 6 + i); c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill(); }
    c.restore(); bottlePath(c); c.strokeStyle = 'rgba(232,246,250,0.95)'; c.lineWidth = 3.2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, -98); c.lineTo(-34, -190); c.stroke();
    /* 頭錐 */
    const k = c.createLinearGradient(-46, 0, 46, 0); k.addColorStop(0, '#ffd76b'); k.addColorStop(1, '#e08a1e'); c.fillStyle = k; c.beginPath(); c.moveTo(-46, -206); c.quadraticCurveTo(-34, -270, 0, -300); c.quadraticCurveTo(34, -270, 46, -206); c.closePath(); c.fill(); c.strokeStyle = '#7a4710'; c.lineWidth = 2.4; c.stroke();
    c.restore();
  }
  /* 往下噴的水：瓶口 (x,y)，len 長度 */
  function jet(c, x, y, len, w, u, a) {
    A(c, a, () => { const g = c.createLinearGradient(0, y, 0, y + len); g.addColorStop(0, 'rgba(110,200,255,0.95)'); g.addColorStop(1, 'rgba(110,200,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.5, y); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 1.6, y + len); c.lineTo(x - w * 1.6, y + len); c.closePath(); c.fill();
      for (let i = 0; i < 46; i++) { const q = (u * 2.4 + N3.hash(i)) % 1; c.fillStyle = 'rgba(226,246,255,' + 0.95 * (1 - q) + ')'; c.beginPath(); c.arc(x + (N3.hash(i + 9) - 0.5) * w * (1 + 3 * q), y + q * len, 2 + 3 * N3.hash(i + 5), 0, TAU); c.fill(); } });
  }
  function pad(c, x) { c.fillStyle = '#54636c'; W5.rr(c, x - 62, GY - 12, 124, 16, 5); c.fill(); c.strokeStyle = '#27333a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7d8e98'; [-52, 44].forEach(k => c.fillRect(x + k, GY - 58, 8, 48)); c.fillStyle = '#39464f'; W5.rr(c, x - 17, GY - 36, 34, 28, 4); c.fill(); }

  function step1(c, s) {
    const u = s.u, q = Math.min(1, u / 5), ph = u < 5 ? 0.5 - 0.5 * Math.cos(u * TAU / 1.25) : 0, by = GY - 34, px = 716; N3.outdoor(c, GY - 20);
    pad(c, 330); bottle(c, 330, by, 1.05, 1 / 3, q, u);
    /* 打氣筒與軟管 */
    N3.line(c, [[347, GY - 20], [430, GY + 4], [600, GY + 8], [px - 26, GY - 12]], '#26343a', 9); N3.line(c, [[347, GY - 21], [430, GY + 3], [600, GY + 7], [px - 26, GY - 13]], '#e8583f', 4.5);
    const g = c.createLinearGradient(px - 22, 0, px + 22, 0); g.addColorStop(0, '#6bb6d8'); g.addColorStop(1, '#235a78'); c.fillStyle = '#39464f'; W5.rr(c, px - 50, GY - 8, 100, 14, 5); c.fill();
    const hy = GY - 262 + 74 * ph; c.fillStyle = '#cfd9df'; c.fillRect(px - 5, hy, 10, GY - 160 - hy); c.fillStyle = g; W5.rr(c, px - 21, GY - 170, 42, 164, 7); c.fill(); c.strokeStyle = '#173a4e'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2b2018'; W5.rr(c, px - 84, hy - 12, 168, 18, 8); c.fill();
    [-54, 54].forEach(k => N3.hand(c, 'press', px + k, hy - 12, 4.6, { flip: k > 0 }));
    N3.A(c, u < 5 ? 1 : 0, () => { for (let i = 0; i < 3; i++) { const w = (u * 0.8 + i / 3) % 1; c.fillStyle = 'rgba(255,240,180,0.95)'; c.beginPath(); c.arc(lerp(px - 30, 350, w), GY - 12 + 20 * Math.sin(w * Math.PI), 4.5, 0, TAU); c.fill(); } });
    P(c, fin(u, 0.5), L('空氣', 'air'), 440, 246, C.it, 24); N3.A(c, fin(u, 0.5), () => N3.line(c, [[404, 246], [362, 250]], C.it, 3)); P(c, fin(u, 0.5), L('水', 'water'), 448, 336, '#8fd0ff', 24); N3.A(c, fin(u, 0.5), () => N3.line(c, [[412, 336], [362, 336]], '#8fd0ff', 3));
    P(c, 1, L('瓶內氣壓', 'Pressure'), 142, 158, C.white, 22); c.fillStyle = 'rgba(11,26,21,0.8)'; W5.rr(c, 128, 186, 28, 190, 8); c.fill(); c.fillStyle = W5.mix('#5fe08a', '#ff6b5e', q); const h = 20 + 162 * q; W5.rr(c, 132, 372 - h, 20, h, 6); c.fill();
    N3.title(c, 1, L('裝一些水，再把空氣打進去', 'Add some water, then pump in air'));
    N3.cap(c, fin(u, 4.6), L('空氣越擠越緊，等著把水推出去', 'The squeezed air is ready to push the water out'));
  }
  function step2(c, s) {
    const u = s.u, t = Math.max(0, u - 1), F = 104, y = 336 - (t > 0 ? 6 * Math.sin(t * 3) : 0), x = 480, on = fin(u, 1, 0.3), fl = Math.max(0.03, 1 / 3 - 0.045 * t); const dn = Math.min(600, 30 * t * t); N3.outdoor(c, Math.min(700, GY - 90 + dn)); if (dn < 300) { c.save(); c.translate(0, dn - 70); pad(c, x); c.restore(); }
    for (let i = 0; i < 16; i++) { const yy = (N3.hash(i) * 540 + t * 230) % 560 - 10, xx = 960 * N3.hash(i + 33); if (t > 0) N3.line(c, [[xx, yy], [xx, yy + 34]], 'rgba(246,243,234,0.28)', 3); }
    jet(c, x, y, 172, 22, u, on); bottle(c, x, y, 0.92, fl, 0.9, u);
    N3.force(c, x, y - 60, 0, -F, C.me, { a: on }); N3.force(c, x, y + 20, 0, F, C.it, { a: on });
    P(c, on, L('水把瓶子往上推', 'Water pushes bottle up'), 566, y - 128 | 0, C.me, 24, 'left'); P(c, on, L('受力者：瓶子', 'Acts on: bottle'), 566, (y - 84) | 0, C.me, 24, 'left');
    P(c, on, L('瓶子把水往下推', 'Bottle pushes water down'), 566, 372, C.it, 24, 'left'); P(c, on, L('受力者：水', 'Acts on: water'), 566, 416, C.it, 24, 'left');
    P(c, fin(u, 2.6), L('兩支一樣長', 'Same length'), 392, 262, C.white, 24, 'right');
    N3.title(c, 1, L('打開瓶口：水往下噴，瓶子往上衝', 'Release: water shoots down, bottle shoots up'));
    N3.cap(c, fin(u, 3.8), L('推瓶子上去的是噴出去的水，不是地面', 'The ejected water lifts the bottle, not the ground'));
  }
  function step3(c, s) {
    const u = s.u, xs = [180, 480, 780], fl = [0.06, 1 / 3, 0.86], hm = [84, 185, 46], TF = 2.6; N3.outdoor(c, GY - 4);
    const nm = [[L('水太少', 'Too little'), C.ext], [L('約三分之一', 'About 1/3'), C.g], [L('水太多', 'Too much'), C.ext]];
    const t = seg(u, 1.2, 1.2 + TF);
    xs.forEach((x, i) => {
      const q = 1 - (1 - t) * (1 - t), h = hm[i] * q, y = GY - 20 - h, burn = i === 0 ? 0.22 : i === 1 ? 0.55 : 0.8, left = i === 2 ? 0.5 : 0.02, f = fl[i] * (1 - ease(t / burn) * (1 - left));
      c.fillStyle = '#54636c'; W5.rr(c, x - 40, GY - 16, 80, 12, 4); c.fill();
      if (t > 0 && t < burn) jet(c, x, y, Math.min(70, 26 + h), 12, u + i, 1);
      bottle(c, x, y, 0.55, f, t > 0 ? 0.3 : 0.9, u);
      if (t >= 1) { N3.line(c, [[x - 104, GY - 20], [x - 104, y]], nm[i][1], 4); N3.line(c, [[x - 116, y], [x - 60, y]], nm[i][1], 4); N3.line(c, [[x - 114, GY - 20], [x - 94, GY - 20]], nm[i][1], 4); }
      P(c, 1, nm[i][0], x, 462, nm[i][1], 24);
    });
    const e = fin(u, 4.2); T(c, e, L('水噴完得太快', 'water runs out fast'), 186, 160, C.white, 22); T(c, e, L('瓶子太重、空氣太少', 'heavy, too little air'), 788, 198, C.white, 22);
    P(c, e, L('最高！', 'Highest!'), 606, 128, C.g, 26);
    N3.title(c, 1, L('打一樣多的氣，只改變水量（高度為示意）', 'Same pressure, different water (heights are schematic)'));
    N3.cap(c, fin(u, 5.2), L('水量約三分之一時飛得最高', 'About one-third water flies highest'), C.g, 511);
  }
  function step4(c, s) {
    const u = s.u, F = 120, x = 452, y = 256, on = fin(u, 1, 0.3), dr = 40 * u + 9 * u * u;
    const g = c.createLinearGradient(0, 0, 960, 540); g.addColorStop(0, '#0d1b30'); g.addColorStop(1, '#1b2f4b'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 90; i++) { const d = 0.25 + 0.75 * N3.hash(i + 11), sx = ((960 * N3.hash(i) - dr * d) % 970 + 970) % 970; c.fillStyle = 'rgba(246,243,234,' + (0.25 + 0.6 * d) + ')'; c.beginPath(); c.arc(sx, 540 * N3.hash(i + 200), 0.7 + 1.5 * d, 0, TAU); c.fill(); }
    N3.earth(c, 130 - dr * 0.04, 640, 210, 0.3);
    /* 火箭（朝右）：噴嘴在 x-150 */
    const nx = x - 158;
    A(c, on, () => { for (let i = 0; i < 70; i++) { const q = (u * 1.5 + N3.hash(i)) % 1, py = y + (N3.hash(i + 40) - 0.5) * (26 + 120 * q); W5.glow(c, nx - 6 - 230 * q, py, 9 + 20 * q, q < 0.35 ? '#fff0b0' : '#ff9a4a', 0.75 * (1 - q)); } const f = c.createLinearGradient(nx, 0, nx - 120, 0); f.addColorStop(0, 'rgba(255,246,200,0.95)'); f.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = f; c.beginPath(); c.moveTo(nx, y - 17); c.quadraticCurveTo(nx - 60, y - 24, nx - 120 - 8 * Math.sin(u * 30), y); c.quadraticCurveTo(nx - 60, y + 24, nx, y + 17); c.fill(); });
    c.fillStyle = '#6c7a84'; c.beginPath(); c.moveTo(nx, y - 22); c.lineTo(nx + 30, y - 14); c.lineTo(nx + 30, y + 14); c.lineTo(nx, y + 22); c.closePath(); c.fill();
    [-1, 1].forEach(k => { c.fillStyle = k < 0 ? '#e8583f' : '#b93624'; c.beginPath(); c.moveTo(nx + 30, y + k * 30); c.lineTo(nx + 6, y + k * 84); c.lineTo(nx + 42, y + k * 84); c.lineTo(nx + 104, y + k * 40); c.closePath(); c.fill(); c.strokeStyle = '#6d160f'; c.lineWidth = 2; c.stroke(); });
    const b = c.createLinearGradient(0, y - 44, 0, y + 44); b.addColorStop(0, '#ffffff'); b.addColorStop(0.5, '#dbe4e8'); b.addColorStop(1, '#8b9ba6'); c.fillStyle = b; c.beginPath(); c.moveTo(nx + 26, y - 36); c.lineTo(nx + 230, y - 44); c.quadraticCurveTo(nx + 318, y - 34, nx + 352, y); c.quadraticCurveTo(nx + 318, y + 34, nx + 230, y + 44); c.lineTo(nx + 26, y + 36); c.closePath(); c.fill(); c.strokeStyle = '#4b5a64'; c.lineWidth = 2.6; c.stroke();
    c.save(); c.clip(); c.fillStyle = '#e8583f'; c.fillRect(nx + 268, y - 60, 100, 120); c.fillStyle = 'rgba(40,60,70,0.25)'; c.fillRect(nx + 60, y - 60, 4, 120); c.fillRect(nx + 130, y - 60, 4, 120); c.restore();
    c.fillStyle = '#2c6d92'; c.beginPath(); c.arc(nx + 226, y - 8, 18, 0, TAU); c.fill(); c.strokeStyle = '#f0c14a'; c.lineWidth = 5; c.stroke();
    N3.force(c, nx + 56, y, F, 0, C.me, { a: on }); N3.force(c, nx - 26, y, -F, 0, C.it, { a: on });
    P(c, on, L('燃氣推火箭', 'Gas pushes rocket'), 520, 128, C.me, 24); P(c, on, L('受力者：火箭', 'Acts on: rocket'), 520, 172, C.me, 24);
    P(c, on, L('火箭推燃氣', 'Rocket pushes gas'), 172, 128, C.it, 24); P(c, on, L('受力者：燃氣', 'Acts on: gas'), 172, 172, C.it, 24);
    P(c, fin(u, 2.8), L('外面是真空，沒有空氣可以推', 'Vacuum outside: no air to push on'), 700, 392, C.white, 24);
    N3.title(c, 1, L('太空中沒有空氣，火箭照樣加速', 'No air in space, yet the rocket speeds up'));
    N3.cap(c, fin(u, 4.4), L('火箭推的是自己噴出的燃氣，不需要空氣', 'It pushes its own exhaust gas, so no air is needed'));
  }
  W5.register('n3rocket', { canvas: 'cvs-n3rocket', steps: [7, 7.5, 8, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
