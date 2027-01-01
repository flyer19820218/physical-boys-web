/* ==================================================================
   從一個細胞到一個生命｜分頁2 細胞分工、分頁3 組織（2027-01-01）
   draw(c,u) 是純函式：同一秒一定同一畫面。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.OrgArt, { TAU, COL, tr, clamp, lerp, seg, es, frac, hash, wob } = A;
  const S = (zh, en, d, draw, cz, ce) => ({ n: [zh, en], d, draw, cap: [cz, ce] });
  const say = (c, u, zh, en, a, b, col, y) => A.pill(c, tr(zh, en), 450, y || 496, col || COL.yellow, 27, 'center', Math.min(seg(u, a, a + 0.4), 1 - seg(u, b - 0.3, b)));

  /* ═════════ 分頁2 ═════════ */
  function bone(c, x1, y1, x2, y2, w) { for (const p of [['#8d7c58', w + 5, w * 0.72 + 2.5], ['#efe3c4', w, w * 0.72]]) { A.line(c, [[x1, y1], [x2, y2]], p[1], p[0]); const d = Math.hypot(x2 - x1, y2 - y1), nx = (y2 - y1) / d * w * 0.42, ny = (x1 - x2) / d * w * 0.42; c.fillStyle = p[0]; for (const e of [[x1, y1], [x2, y2]]) for (const s of [-1, 1]) { c.beginPath(); c.arc(e[0] + nx * s, e[1] + ny * s, p[2], 0, TAU); c.fill(); } } const d = Math.hypot(x2 - x1, y2 - y1), ox = -(y2 - y1) / d * w * 0.2, oy = (x2 - x1) / d * w * 0.2; A.line(c, [[x1 + ox, y1 + oy], [x2 + ox, y2 + oy]], w * 0.16, 'rgba(255,255,255,0.6)'); }
  const tendon = (c, x1, y1, x2, y2, w) => { A.line(c, [[x1, y1], [x2, y2]], w + 3, '#a8a088'); A.line(c, [[x1, y1], [x2, y2]], w, '#f0ead6'); };
  function w1(c, u) {
    A.bg(c); const con = es(u, 2, 3.8) * (1 - es(u, 5.8, 7.4)) + es(u, 8.4, 10), th = lerp(-0.08, 0.48, con), J = [766, 442], bx = J[0] - 200 * Math.sin(th), by = J[1] - 200 * Math.cos(th), xr = bx - 92, L = xr - 176, h = 42 * Math.sqrt(526 / L);
    bone(c, 62, 96, 62, 420, 34); A.shadow(c, 420, 436, 300, 0.07);
    const ys = [-1, 0, 1].map(k => 242 + k * (h + 5)); ys.forEach((y, i) => { tendon(c, 66, 242 + (i - 1) * 12, 184, y, 9); tendon(c, xr - 8, y, bx, by + (i - 1) * 5, 9); });
    bone(c, J[0], J[1] - 8, J[0] - 318 * Math.sin(th), J[1] - 318 * Math.cos(th), 30); ys.forEach((y, i) => A.fiber(c, 176, xr, y, h, con * (0.6 + 0.4 * Math.sin(u * 9)) * 0.6, i));
    bone(c, J[0], J[1] + 20, J[0] + 20, J[1] + 190, 34); c.fillStyle = 'rgba(160,214,236,0.5)'; c.beginPath(); c.ellipse(J[0] + 1, J[1] + 2, 27, 9, 0, 0, TAU); c.fill();
    A.leader(c, tr('肌纖維：一條就是一個細胞', 'Muscle fiber: each one is one cell'), 330, 84, 330, 242 - h - 5 - h * 0.3, '#ffc9c0', seg(u, 0.5, 1)); A.leader(c, tr('骨頭', 'Bone'), 852, 250, J[0] - 120 * Math.sin(th) + 8, J[1] - 120 * Math.cos(th), '#efe3c4', seg(u, 0.9, 1.4));
    if (con > 0.02) { A.arrow(c, 300, 372, 380, 372, 13, COL.yellow, con); A.arrow(c, 560, 372, 480, 372, 13, COL.yellow, con); }
    A.pill(c, con > 0.5 ? tr('收縮：變短、變粗，拉動骨頭', 'Contract: short, thick; pulls bone') : tr('放鬆：又細又長', 'Relax: long and thin'), 400, 440, con > 0.5 ? COL.yellow : COL.white, 28, 'center', seg(u, 1, 1.5));
  }
  const DEN = [[[170, 250], [120, 190], [60, 160]], [[120, 190], [112, 130], [84, 96]], [[170, 250], [180, 170], [150, 110]], [[180, 170], [220, 120], [226, 80]], [[170, 250], [100, 270], [36, 262]], [[170, 250], [130, 320], [70, 360]], [[130, 320], [140, 380], [122, 424]], [[170, 250], [212, 320], [226, 388]]].map(p => A.smooth(p, 8));
  const AX = A.smooth([[170, 250], [260, 262], [360, 236], [470, 250], [590, 272]], 14), TERM = [[[590, 272], [640, 220], [692, 176]], [[590, 272], [650, 258], [692, 250]], [[590, 272], [650, 296], [692, 330]]].map(p => A.smooth(p, 8));
  const CYC = 3.4;
  function neuron(c, u) {
    const k = frac(u / CYC) * CYC, all = u > 0.3;
    for (const p of [['#3a2c68', 5], ['#a795e6', 0], ['rgba(232,224,255,0.65)', -99]]) {
      const thin = p[1] === -99; DEN.forEach((d, i) => { const w = (i === 1 || i === 3 || i === 6) ? 6 : 11; for (let j = 1; j < d.length; j++) A.line(c, [d[j - 1], d[j]], thin ? 2 : lerp(w * 1.5, w * 0.45, j / d.length) + p[1], p[0]); });
      A.line(c, AX, thin ? 3 : 13 + p[1], p[0]); TERM.forEach(d => A.line(c, d, thin ? 2 : 8 + p[1], p[0])); if (!thin) TERM.forEach(d => { const e = d[d.length - 1]; c.fillStyle = p[0]; c.beginPath(); c.ellipse(e[0], e[1], 8 + p[1] * 0.5, 16 + p[1] * 0.5, 0, 0, TAU); c.fill(); });
    }
    const g = c.createRadialGradient(150, 226, 4, 170, 250, 58); g.addColorStop(0, '#e9e0ff'); g.addColorStop(0.5, '#a795e6'); g.addColorStop(1, '#5d4a9e'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = 46 + 5 * Math.cos(a * 5 + 0.6); c.lineTo(170 + Math.cos(a) * r, 250 + Math.sin(a) * r * 0.94); } c.fill(); A.nucleus(c, 170, 250, 20, 19);
    if (!all) return; const glow = (p, r, a) => { const q = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], r); q.addColorStop(0, 'rgba(255,250,200,' + a + ')'); q.addColorStop(0.35, 'rgba(253,224,71,' + 0.75 * a + ')'); q.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = q; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); };
    if (k < 0.7) for (const i of [0, 2, 4, 5, 7]) glow(A.along(DEN[i], 1 - k / 0.7), 20, 0.9); if (k > 0.55 && k < 1) glow([170, 250], 74, 0.7 * Math.sin((k - 0.55) / 0.45 * Math.PI));
    if (k > 0.85 && k < 1.95) for (let j = 0; j < 5; j++) glow(A.along(AX, seg(k, 0.85, 1.9) - j * 0.03), 26 - j * 3, 0.9 - j * 0.16); if (k > 1.85 && k < 2.25) TERM.forEach(d => glow(A.along(d, seg(k, 1.85, 2.2)), 20, 0.95));
  }
  function w2(c, u) {
    A.bg(c); const k = frac(u / CYC) * CYC, con = u > 0.3 ? es(k, 2.3, 2.6) * (1 - es(k, 2.9, 3.3)) : 0, h = 82 * (1 + 0.14 * con), L = 176 * (1 - 0.13 * con); neuron(c, u);
    c.save(); c.translate(707 + h / 2, 254); c.rotate(Math.PI / 2); A.fiber(c, -L, L, 0, h, con, 1); c.restore();
    for (const t of TERM) { const e = t[t.length - 1], q = seg(k, 2.1, 2.4); if (u > 0.3 && q > 0 && q < 1) for (let j = 0; j < 5; j++) A.ball(c, lerp(e[0] + 7, e[0] + 18, q), e[1] - 10 + j * 5, 2.6, 'signal', 1 - q * 0.6); }
    A.leader(c, tr('很多短突起：接收訊息', 'Many short branches receive signals'), 262, 62, 226, 104, '#d6ccff', seg(u, 0.6, 1.1), 'left'); A.leader(c, tr('一條長突起：把訊息送到遠處', 'Long extension carries signals'), 250, 396, 420, 248, COL.yellow, seg(u, 2.4, 2.9), 'left'); A.leader(c, tr('肌肉細胞', 'Muscle cell'), 812, 462, 770, 404, '#ffc9c0', seg(u, 3.4, 3.9));
    say(c, u, '訊息一到，肌肉細胞就收縮', 'The signal arrives, and the muscle cell contracts', 5.2, 99, COL.yellow, 506);
  }
  function wall(c, y, s) { for (let x = -40; x < 940; x += 118) { c.save(); A.rr(c, x + 2, y - 8, 114, 16, 8); const g = c.createLinearGradient(0, y - 8, 0, y + 8); g.addColorStop(0, '#f3b8a8'); g.addColorStop(1, '#a8574f'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ffd9cc'; c.lineWidth = 1.5; c.stroke(); c.restore(); A.nucleus(c, x + 60, y + s * 1, 15, 5.5); } }
  function w3(c, u) {
    A.bg(c); c.save(); c.beginPath(); c.rect(0, 30, 900, 174); c.clip(); c.fillStyle = '#2a6a74'; c.beginPath(); c.ellipse(205, 84, 172, 100, 0, 0, TAU); c.fill(); c.strokeStyle = '#f0b7a8'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#ffe0d6'; c.lineWidth = 3; c.stroke(); c.restore();
    for (let i = 0; i < 14; i++) A.o2(c, 100 + (i * 61.8) % 210 + 9 * wob(i, u), 62 + 86 * hash(i + 3) + 7 * wob(i + 20, u), 7, wob(i + 40, u), 0.95);
    const g = c.createLinearGradient(0, 200, 0, 346); g.addColorStop(0, '#6e3030'); g.addColorStop(0.5, '#9a5147'); g.addColorStop(1, '#5c2629'); c.fillStyle = g; c.fillRect(0, 202, 900, 144);
    for (let i = 0; i < 4; i++) { const x = 560 + i * 102; A.rr(c, x - 48, 364, 96, 70, 20); const q = c.createLinearGradient(0, 364, 0, 434); q.addColorStop(0, '#f7cf9f'); q.addColorStop(1, '#a8673f'); c.fillStyle = q; c.fill(); c.strokeStyle = '#ffe6c8'; c.lineWidth = 2; c.stroke(); A.nucleus(c, x + 8, 404, 15, 13); }
    wall(c, 198, 1); wall(c, 350, -1);
    const V = 62, N = 9, span = 1030; for (let i = 0; i < N; i++) {
      const x = ((u * V + i * span / N) % span) - 60, y = 274 + (i % 2 ? 26 : -26) + 5 * wob(i, u), ld = seg(x, 130, 300), ul = seg(x, 580, 780), ox = ld * (1 - 0.8 * ul), rot = 0.25 * wob(i + 4, u * 0.7), tilt = 0.55 + 0.4 * Math.sin(u * 0.8 + i * 1.7); A.rbc(c, x, y, 37, rot, tilt, ox);
      for (let j = 0; j < 3; j++) { const px = x + (j - 1) * 19, py = y + (j === 1 ? 6 : -5), a = seg(x, 130 + j * 45, 190 + j * 45), b = seg(x, 590 + j * 50, 680 + j * 50); if (j === 2 && x > 560 && b > 0) { /* 第三個也卸下 */ } if (a > 0 && a < 1) A.o2(c, lerp(px - 10, px, a), lerp(150, py, A.ease(a)), 7, j + u, Math.min(1, a * 4)); else if (a >= 1 && b <= 0) A.o2(c, px, py, 7, 0.4 * j + rot); else if (b > 0 && b < 1) A.o2(c, px + 8 * b, lerp(py, 396, A.ease(b)), 7, j + u, Math.min(1, (1 - b) * 4)); }
    }
    A.text(c, tr('肺泡：紅血球裝上氧', 'Lung: red cells pick up oxygen'), 400, 76, '#ffb3d9', 28, 'left', 480); A.text(c, tr('身體細胞：得到氧', 'Body cells receive oxygen'), 690, 466, '#ffd9a0', 28, 'center', 400); A.arrow(c, 410, 142, 540, 142, 13, COL.yellow, 0.9); A.text(c, tr('血液流動', 'Blood flow'), 556, 142, COL.yellow, 26, 'left');
    A.fade(c, seg(u, 4, 4.8), () => { A.rbc(c, 74, 424, 42, 0, 0, 1); const x = 190, y = 424; c.beginPath(); c.moveTo(x - 46, y); c.bezierCurveTo(x - 46, y - 24, x - 22, y - 20, x, y - 8); c.bezierCurveTo(x + 22, y - 20, x + 46, y - 24, x + 46, y); c.bezierCurveTo(x + 46, y + 24, x + 22, y + 20, x, y + 8); c.bezierCurveTo(x - 22, y + 20, x - 46, y + 24, x - 46, y); const q = c.createLinearGradient(0, y - 22, 0, y + 22); q.addColorStop(0, '#ff9c8a'); q.addColorStop(1, '#a31d24'); c.fillStyle = q; c.fill(); c.strokeStyle = '#ffc9bd'; c.lineWidth = 2; c.stroke(); A.text(c, tr('正面', 'Front'), 74, 490, COL.white, 26); A.text(c, tr('切開看', 'Cut view'), 190, 490, COL.white, 26); A.text(c, tr('中間凹、', 'Dented,'), 256, 408, COL.yellow, 27, 'left'); A.text(c, tr('沒有細胞核', 'no nucleus'), 256, 444, COL.yellow, 27, 'left'); });
  }
  /* 氣孔：open 0～1；兩個保衛細胞上下相連，靠氣孔的內側細胞壁比較厚 */
  function stoma(c, x, y, k, open, t, hl) {
    const HH = 128, gap = lerp(2, 31, open), wd = lerp(50, 62, open), IN = v => gap * Math.pow(Math.max(0, 1 - v * v), 0.8), OUT = v => IN(v) * 0.75 + wd * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.5)), 0.52); c.save(); c.translate(x, y); c.scale(k, k);
    const hole = []; for (let i = 0; i <= 40; i++) hole.push([IN(-1 + i / 20), HH * (-1 + i / 20) * 0.9]); for (let i = 40; i >= 0; i--) hole.push([-IN(-1 + i / 20), HH * (-1 + i / 20) * 0.9]); A.shape(c, hole); c.fillStyle = '#08201c'; c.fill();
    for (const s of [-1, 1]) {
      const P = []; for (let i = 0; i <= 44; i++) { const v = -1 + i / 22; P.push([s * IN(v), HH * v * 0.96]); } const Q = []; for (let i = 44; i >= 0; i--) { const v = -1 + i / 22; Q.push([s * OUT(v), HH * v]); }
      A.shape(c, P.concat(Q)); const g = c.createLinearGradient(s * -10, 0, s * 95, 0); g.addColorStop(0, '#d9efb0'); g.addColorStop(1, '#7cae6a'); c.fillStyle = g; c.fill(); for (let i = 0; i < 9; i++) { const v = -0.76 + i * 0.19; if (i === 4) continue; const m = lerp(IN(v), OUT(v), i % 2 ? 0.42 : 0.68); A.chloro(c, s * m, HH * v + wob(i, t) * 1.5, 12, 7.5, Math.PI / 2 - s * v * 0.7); } A.nucleus(c, s * lerp(IN(0), OUT(0), 0.58), 0, 11, 13);
      A.line(c, Q, 5, '#cfe8a8'); A.line(c, P, 12, '#3f6b33'); A.line(c, P, hl ? 9 : 8, hl ? '#ffe98a' : '#eaf7c6');
    } c.restore();
  }
  function epidermis(c, x, y, w, h) { c.save(); A.rr(c, x, y, w, h, 18); const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#3f7a5a'); g.addColorStop(1, '#2a5742'); c.fillStyle = g; c.fill(); c.clip(); for (let r = 0; r < 5; r++) { const P = []; for (let i = 0; i <= 50; i++) P.push([x + w * i / 50, y + h * (r + 0.5) / 4.6 + 9 * Math.sin(i * 1.3 + r * 2)]); A.line(c, P, 5, '#8fbf8e'); for (let i = 0; i < 5; i++) { const xx = x + w * (i + (r % 2 ? 0.2 : 0.65)) / 4.6, yy = y + h * (r - 0.5) / 4.6, R = []; for (let j = 0; j <= 14; j++) R.push([xx + 7 * Math.sin(j * 1.3 + i), yy + j / 14 * h / 4.6]); A.line(c, R, 5, '#8fbf8e'); } } c.restore(); }
  const openAt = u => es(u, 1.8, 4.2) * (1 - es(u, 8.6, 10.6));
  function w4(c, u) {
    A.bg(c); epidermis(c, 250, 44, 400, 400); const o = openAt(u); A.shadow(c, 450, 250, 150, 1); stoma(c, 450, 246, 1.25, o, u, u > 5.2 && u < 8.4);
    const win = es(u, 1.2, 1.8) * (1 - es(u, 4, 4.5)), wout = es(u, 8.2, 8.8) * (1 - es(u, 10.4, 11)); if (win > 0) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = frac(u * 0.7 + i / 4); A.drop(c, 450 + s * lerp(182, 92, q), 190 + i * 36, 8, win * Math.min(1, q * 4, (1 - q) * 4)); } if (wout > 0) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = frac(u * 0.7 + i / 4); A.drop(c, 450 + s * lerp(92, 190, q), 190 + i * 36, 8, wout * Math.min(1, q * 4, (1 - q) * 4)); }
    if (o > 0.5) { const a = seg(o, 0.5, 0.9); for (let i = 0; i < 5; i++) { const q = frac(u * 0.33 + i / 5); A.co2(c, lerp(130, 448, q), lerp(150 + i * 16, 246 + (i - 2) * 22, q), 8 * (1 - 0.35 * q), wob(i, u), a * Math.min(1, q * 5, (1 - q) * 6)); const r = frac(u * 0.33 + i / 5 + 0.5); A.o2(c, lerp(452, 776, r), lerp(246 + (i - 2) * 22, 130 + i * 16, r), 8 * (0.65 + 0.35 * r), wob(i + 9, u), a * Math.min(1, r * 6, (1 - r) * 5)); A.drop(c, lerp(452, 786, frac(r + 0.3)), lerp(246 + (i - 2) * 20, 300 + i * 14, frac(r + 0.3)), 7, a * Math.min(1, frac(r + 0.3) * 6, (1 - frac(r + 0.3)) * 5)); } A.fade(c, a, () => { A.text(c, tr('二氧化碳進', 'CO₂ in'), 124, 108, COL.white, 27); A.text(c, tr('氧氣出', 'Oxygen out'), 772, 92, '#ffb3d9', 27); A.text(c, tr('水氣散失', 'Water vapor out'), 772, 404, COL.water, 27); }); }
    A.leader(c, tr('保衛細胞', 'Guard cell'), 124, 330, 402, 300, '#d9efb0', seg(u, 0.5, 1)); A.leader(c, tr('內側的壁比較厚', 'Thicker inner wall'), 130, 410, 450 - lerp(2, 31, o) * 1.25 * 0.72, 330, '#ffe98a', seg(u, 5, 5.5) * (1 - seg(u, 8.3, 8.6)));
    say(c, u, '水充足：吸水鼓起、向外彎，氣孔打開', 'Enough water: cells swell and bend; the pore opens', 1.4, 8.3, COL.green, 498); say(c, u, '缺水時：變軟、靠攏，氣孔關上，減少水分散失', 'Short of water: cells go limp; the pore closes', 8.4, 99, COL.orange, 498);
  }
  function w5(c, u) {
    A.bg(c); const T = [['細長 → 能收縮', 'Long → contracts'], ['有長突起 → 傳訊息', 'Long extension → signals'], ['雙凹圓盤 → 運送氧', 'Dented disc → carries O₂'], ['成對半月形 → 開關氣孔', 'Paired crescents → open pore']], F = [
      () => { const k = 0.5 - 0.5 * Math.cos(u * 2), L = 145 * (1 - 0.2 * k); for (const y of [-27, 27]) A.fiber(c, -L, L, y, 44 * (1 + 0.16 * k), k * 0.5, y > 0 ? 1 : 0); },
      () => { c.scale(0.46, 0.46); c.translate(-378, -256); neuron(c, u); },
      () => { c.beginPath(); A.rr(c, -185, -56, 370, 112, 30); c.fillStyle = '#7d3d3a'; c.fill(); c.strokeStyle = '#f3b8a8'; c.lineWidth = 6; c.stroke(); c.clip(); for (let i = 0; i < 6; i++) { const x = ((u * 50 + i * 76) % 456) - 228, y = i % 2 ? 18 : -18; A.rbc(c, x, y, 30, 0.2 * wob(i, u), 0.5 + 0.4 * Math.sin(u + i), 1); A.o2(c, x - 8, y, 5.5, i); A.o2(c, x + 10, y + 2, 5.5, i + 1); } },
      () => { c.rotate(Math.PI / 2); stoma(c, 0, 0, 0.66, 0.5 - 0.5 * Math.cos(u * 1.3), u); }];
    T.forEach((t, i) => { const x = 232 + (i % 2) * 436, y = 142 + (i > 1 ? 208 : 0), a = es(u, 0.2 + i * 1.1, 0.9 + i * 1.1); A.fade(c, a, () => { A.rr(c, x - 208, y - 96, 416, 196, 16); c.fillStyle = '#1c463c'; c.fill(); c.strokeStyle = 'rgba(85,233,255,0.5)'; c.lineWidth = 2; c.stroke(); c.save(); c.translate(x, y - 24); c.beginPath(); c.rect(-204, -70, 408, 140); c.clip(); F[i](); c.restore(); A.text(c, tr(t[0], t[1]), x, y + 74, COL.yellow, 27, 'center', 396); }); });
    say(c, u, '形狀適合工作；細胞分工，又互相幫忙', 'Shape fits the job; cells divide the work and help each other', 5.2, 99, COL.white, 500);
  }

  /* ═════════ 分頁3 ═════════ */
  const mix = (i, s) => [70 + (i * 173 + s * 97) % 760, 90 + (i * 89 + s * 131) % 290];
  function t1(c, u) {
    A.bg(c); const g = i => es(u, 2.2 + i * 0.12, 4.8 + i * 0.12), fr = es(u, 4.6, 5.6);
    [[160, '#ffd9c2'], [450, '#ffc9c0'], [740, '#ffd98a']].forEach(p => A.fade(c, fr, () => { A.rr(c, p[0] - 138, 110, 276, 262, 22); c.fillStyle = 'rgba(255,255,255,0.05)'; c.fill(); c.strokeStyle = p[1]; c.lineWidth = 2.5; c.stroke(); }));
    A.fade(c, fr, () => { A.rr(c, 740 - 120, 130, 240, 222, 40); c.fillStyle = 'rgba(245,214,120,0.3)'; c.fill(); });
    for (let i = 0; i < 6; i++) {
      let e = g(i), p = mix(i, 0), d = 1 - e; c.save(); c.translate(lerp(p[0] + 8 * wob(i, u), 60 + i * 40, e), lerp(p[1] + 8 * wob(i + 9, u), 241, e)); c.rotate(d * 2 * (hash(i) - 0.5)); A.column(c, 0, 0, 40, 130, u, { gran: 6, lw: 2 }); c.restore();
      e = g(i + 2); p = mix(i, 1); d = 1 - e; c.save(); c.translate(lerp(p[0] + 8 * wob(i + 20, u), 450, e), lerp(p[1] + 8 * wob(i + 29, u), 156 + i * 34, e)); c.rotate(d * 2.4 * (hash(i + 7) - 0.5)); const w = lerp(74, 112, e); A.fiber(c, -w, w, 0, 29, 0, i); c.restore();
      e = g(i + 1); p = mix(i, 2); A.rbc(c, lerp(p[0], 740 + Math.cos(i * 1.05) * (i ? 74 : 0) + 7 * wob(i + 60, u), e), lerp(p[1], 241 + Math.sin(i * 1.05) * (i ? 70 : 0) + 7 * wob(i + 66, u), e), 29, wob(i + 40, u) * 0.3, 0.45 + 0.4 * Math.sin(u + i), 1);
    }
    A.fade(c, fr, () => { A.text(c, tr('皮膜組織', 'Epithelial'), 160, 404, '#ffd9c2', 29); A.text(c, tr('肌肉組織', 'Muscle'), 450, 404, '#ffc9c0', 29); A.text(c, tr('血液', 'Blood'), 740, 404, '#ffd98a', 29); });
    say(c, u, '不同的細胞，形狀和工作都不一樣', 'Different cells have different shapes and jobs', 0.3, 2.6, COL.white, 480); say(c, u, '形狀、功能相似的細胞一起工作＝組織', 'Similar cells working together = a tissue', 5.6, 99, COL.yellow, 480);
  }
  function t2(c, u) {
    A.bg(c); const g = c.createLinearGradient(0, 96, 0, 424); g.addColorStop(0, '#b98d45'); g.addColorStop(0.5, '#e2bd6c'); g.addColorStop(1, '#a87a38'); c.fillStyle = g; c.fillRect(0, 104, 900, 316); wall(c, 100, 1); wall(c, 424, -1);
    for (let i = 0; i < 26; i++) { const x = ((u * 58 + hash(i) * 1000) % 1000) - 50; c.strokeStyle = 'rgba(255,246,210,0.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 116 + 290 * hash(i + 4)); c.lineTo(x - 26, 116 + 290 * hash(i + 4)); c.stroke(); }
    for (let i = 0; i < 24; i++) { const r = i % 4, x = ((u * [50, 58, 58, 50][r] + Math.floor(i / 4) * 176 + [0, 84, 130, 40][r] + 16 * hash(i)) % 1056) - 70, y = [139, 183, 341, 387][r] + 4 * wob(i, u); A.rbc(c, x, y, 28, 0.4 * wob(i + 5, u * 0.6), 0.5 + 0.45 * Math.sin(u * 0.7 + i * 1.3), i % 3 ? 1 : 0.4); }
    for (let i = 0; i < 9; i++) { const x = ((u * 60 + i * 127) % 980) - 40, y = 150 + 230 * hash(i + 30); c.save(); c.translate(x, y); c.rotate(u + i); c.beginPath(); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, r = 9 + 3 * (j % 2); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.6); } c.closePath(); c.fillStyle = '#fff0c8'; c.fill(); c.strokeStyle = '#8a6226'; c.lineWidth = 2; c.stroke(); c.restore(); }
    /* 白血球靠近並吃掉細菌 */
    const wx = lerp(330, 560, es(u, 0, 9)), q = es(u, 5.8, 8.2), bx = lerp(660 - 30 * seg(u, 0, 5.8), wx + 18, q), by = lerp(250, 262, q); A.wbc(c, wx, 262, 46 + 4 * Math.sin(Math.PI * q), u); if (u < 9.4) root.OrgSingle.rod(c, bx, by, 9 * (1 - 0.6 * es(u, 8.4, 9.3)), 0.5 + u * 0.4, 1 - es(u, 8.6, 9.4));
    const L = (i, zh, en, x, y, tx, ty, col) => A.leader(c, tr(zh, en), x, y, tx, ty, col, seg(u, 0.5 + i, 1 + i)); L(0, '血漿：液體', 'Plasma: liquid', 130, 62, 190, 262, '#ffe3a0'); L(3, '白血球：對抗病菌', 'White cell: fights germs', 560, 62, wx + 6, 226, '#dfe2ff');
    A.fade(c, seg(u, 1.5, 2), () => { A.rbc(c, 60, 466, 22, 0, 0.3, 1); A.text(c, tr('紅血球：運送氧', 'Red cell: carries O₂'), 92, 466, '#ffb0a8', 26, 'left', 330); }); A.fade(c, seg(u, 2.5, 3), () => { c.fillStyle = '#fff0c8'; c.beginPath(); c.ellipse(474, 466, 13, 8, 0.3, 0, TAU); c.fill(); A.text(c, tr('血小板：幫助止血', 'Platelet: helps stop bleeding'), 498, 466, '#fff0c8', 26, 'left', 390); });
    A.text(c, tr('細胞散在液體裡，一起工作，也是組織', 'Cells in a liquid, working together: still a tissue'), 450, 512, COL.yellow, 27, 'center', 850) ;
  }
  function weight(c, x, y, w, h, s) { A.rr(c, x - w / 2, y - h, w, h, 10); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#a9b8bd'); g.addColorStop(0.4, '#6d7f86'); g.addColorStop(1, '#3a474c'); c.fillStyle = g; c.fill(); c.strokeStyle = '#d5e0e3'; c.lineWidth = 2; c.stroke(); A.text(c, s, x, y - h / 2, COL.white, 27); }
  function t3(c, u) {
    A.bg(c); const g = c.createLinearGradient(0, 426, 0, 540); g.addColorStop(0, '#6a4b32'); g.addColorStop(1, '#2b2018'); c.fillStyle = g; c.fillRect(0, 426, 900, 114); A.rr(c, 60, 50, 780, 22, 8); c.fillStyle = '#8b9a9f'; c.fill();
    const one = es(u, 1, 2) * (1 - es(u, 3.4, 4.2)), all = es(u, 5, 6.6), shake = one * 1.5 * Math.sin(u * 30);
    /* 一條：拉不動 */
    c.save(); c.translate(230 + shake, 206); c.rotate(Math.PI / 2); tendon(c, -136, 0, -100, 0, 7); tendon(c, 100, 0, 158, 0, 7); A.fiber(c, -106, 106, 0, 36 + 2 * one, one * 0.8, 0); c.restore(); A.shadow(c, 230, 430, 80, 0.16); weight(c, 230, 426, 120, 66, tr('重物', 'Load'));
    /* 一束：一起收縮 */
    const lift = 54 * all, x0 = 640, L = 212 - lift, top = 100, h = 34 * Math.sqrt(212 / L); for (const k of [-3, 3, -2, 2, -1, 1, 0]) { const x = x0 + k * h * 0.93; c.save(); c.translate(x, top); c.rotate(Math.PI / 2); tendon(c, -32, 0, 10, 0, 6); A.fiber(c, 0, L, 0, h, all * 0.5, k + 3); c.restore(); tendon(c, x, top + L - 6, x0 + k * 8, 364 - lift, 6); } A.shadow(c, 640, 430, 80 - 20 * all, 0.16); weight(c, 640, 426 - lift, 120, 66, tr('重物', 'Load'));
    if (all > 0.05) A.arrow(c, 790, 400, 790, 400 - lift - 30 * all, 14, COL.green, all);
    A.text(c, tr('一條肌纖維', 'One fiber'), 64, 232, '#ffc9c0', 27, 'left', 130); A.pill(c, tr('拉不動', 'Cannot lift'), 230, 462, COL.red, 26, 'center', seg(u, 1.6, 2)); A.pill(c, tr('很多條一起收縮，拉起來了', 'Many contract together: lifted!'), 640, 462, COL.green, 26, 'center', seg(u, 6.2, 6.7)); A.text(c, tr('肌肉組織：相似的細胞朝同方向排成一束，一起收縮', 'Muscle tissue: similar fibers in line, contracting together'), 450, 512, COL.yellow, 27, 'center', 860);
  }
  function t4(c, u) {
    A.bg(c, '#3a4a3a', '#14241d'); c.fillStyle = '#7d4a44'; c.fillRect(0, 372, 900, 70); for (let i = 0; i < 20; i++) { const y = 388 + 44 * hash(i); A.line(c, A.smooth([[i * 47 - 20, y], [i * 47 + 20, y + 8 * Math.sin(u * 0.5 + i)], [i * 47 + 60, y - 4]], 6), 3, 'rgba(255,206,190,0.3)'); } A.line(c, [[0, 372], [900, 372]], 7, '#f2cfc2');
    for (let i = 0; i < 11; i++) { const e = es(u, 0.2 + Math.abs(i - 5) * 0.25, 1.4 + Math.abs(i - 5) * 0.25); A.fade(c, e * 2, () => A.column(c, 30 + i * 84, 289 - 190 * (1 - e), 84, 166, u + i, { gran: 9 })); }
    const mu = es(u, 3.6, 5.6); A.fade(c, mu, () => { const P = [[-10, 212]]; for (let x = -10; x <= 910; x += 20) P.push([x, 196 - 20 * mu + 4 * Math.sin(x * 0.03 + u * 1.2)]); P.push([910, 212]); A.shape(c, P); c.fillStyle = 'rgba(200,240,226,0.62)'; c.fill(); A.line(c, P.slice(1, -1), 3, 'rgba(244,255,250,0.85)'); });
    /* 病菌被擋在外面：碰到表面就彈開 */
    for (let i = 0; i < 6; i++) { const t = u * 0.33 + hash(i), q = frac(t), x = 110 + ((i * 157 + Math.floor(t) * 83) % 720), top = 92, surf = lerp(196, 166, mu), y = lerp(top, surf - 10, q < 0.5 ? A.ease(q * 2) : A.ease((1 - q) * 2)); if (u > 2.4) A.fade(c, Math.min(1, q * 6, (1 - q) * 6) * seg(u, 2.4, 3), () => root.OrgSingle.rod(c, x + (q > 0.5 ? (q - 0.5) * 60 : 0), y, 8, wob(i, u) * 1.5)); }
    A.text(c, tr('外面：病菌、灰塵', 'Outside: germs and dust'), 24, 62, COL.white, 27, 'left'); A.leader(c, tr('黏液', 'Mucus'), 820, 110, 800, 184, '#cdf5ec', seg(u, 4.6, 5.1)); A.text(c, tr('裡面：其他組織', 'Inside: other tissues'), 24, 414, COL.white, 27, 'left');
    say(c, u, '細胞一個緊挨一個，排成一層', 'Cells pack side by side into a sheet', 0.4, 3.3, COL.white, 488); say(c, u, '保護裡面，也能分泌黏液等物質', 'It protects what is inside and can secrete mucus', 3.6, 99, COL.yellow, 488);
  }
  function t5(c, u) {
    A.bg(c); const D = [['皮膜組織', 'Epithelial', '緊緊相連', 'Tightly joined', '#ffd9c2', () => { for (let i = 0; i < 5; i++) A.column(c, -96 + i * 48, 8, 48, 130, u + i, { gran: 6, lw: 2 }); }], ['肌肉組織', 'Muscle', '排成一束', 'In a bundle', '#ffc9c0', () => { const k = 0.5 - 0.5 * Math.cos(u * 2), L = 112 * (1 - 0.16 * k); for (let i = 0; i < 4; i++) A.fiber(c, -L, L, (i - 1.5) * 38 * (1 + 0.1 * k), 35 * (1 + 0.1 * k), k * 0.4, i); }], ['血液', 'Blood', '散在液體裡', 'Spread in liquid', '#ffd98a', () => { A.rr(c, -124, -78, 248, 156, 20); c.fillStyle = '#c99a4c'; c.fill(); c.clip(); for (let i = 0; i < 15; i++) { const x = ((u * 26 + Math.floor(i / 3) * 70 + (i % 3) * 27) % 350) - 175, y = -51 + (i % 3) * 51; if (i === 4) A.wbc(c, x, y, 28, u); else A.rbc(c, x, y, 23, 0.3 * wob(i, u), 0.5 + 0.4 * Math.sin(u + i), 1); } }]];
    D.forEach((d, i) => { const x = 156 + i * 294, a = es(u, 0.2 + i * 1.1, 0.9 + i * 1.1); A.fade(c, a, () => { A.rr(c, x - 138, 52, 276, 326, 18); c.fillStyle = '#1c463c'; c.fill(); c.strokeStyle = d[4]; c.lineWidth = 2.5; c.stroke(); A.text(c, tr(d[0], d[1]), x, 88, d[4], 30); c.save(); c.translate(x, 210); d[5](); c.restore(); A.text(c, tr(d[2], d[3]), x, 340, COL.white, 28, 'center', 260); }); });
    A.pill(c, tr('樣子不同，共同點是：相似的細胞一起工作', 'They look different, but in each, similar cells work together'), 450, 424, COL.yellow, 28, 'center', seg(u, 4, 4.6)); A.pill(c, tr('所以，血液雖然會流動，也是組織', 'So blood, although it flows, is a tissue too'), 450, 490, COL.orange, 28, 'center', seg(u, 5.8, 6.4));
  }

  root.OrgWork = { wall, bone, tendon, neuron, stoma, epidermis };
  const SC = root.OrgScenes = root.OrgScenes || [];
  SC[1] = { title: ['看它怎麼工作：形狀不同，任務不同', 'How they work: different shapes, different jobs'], group: 'work', toPick: (k, s) => (s < 4 ? s : -1), fromPick: n => [0, n], clips: [{ name: ['細胞分工', 'Cells at work'], steps: [
    S('肌肉細胞', 'Muscle cell', 11, w1, '骨骼肌的細胞又細又長，叫做肌纖維。它收縮時變短、變粗，把骨頭拉過去；放鬆時再恢復原來的長度。', 'Skeletal muscle cells, called fibers, are long and thin. When they contract they get shorter and thicker and pull the bone; then they relax and return.'),
    S('神經細胞', 'Nerve cell', 10.5, w2, '神經細胞有很多突起：短的接收訊息，長的把訊息送到遠處，再傳給下一個細胞，例如肌肉細胞。', 'Nerve cells have many extensions. Short ones receive signals; a long one carries them far away to the next cell, such as a muscle cell.'),
    S('紅血球', 'Red blood cell', 12, w3, '成熟的紅血球中間凹、沒有細胞核，裡面裝滿血紅素，適合運送氧。從肺到身體細胞，中間會經過心臟，圖中省略。', 'A mature red blood cell is dented and has no nucleus. It is packed with hemoglobin to carry oxygen. The trip passes through the heart, which is left out here.'),
    S('保衛細胞', 'Guard cells', 12, w4, '兩個保衛細胞圍成一個氣孔，靠氣孔的那一側細胞壁比較厚。吸水鼓起時向外彎，氣孔就打開；缺水時靠攏，氣孔就關上。', 'Two guard cells surround a pore, and their inner walls are thicker. When they swell with water they bend outward and the pore opens; short of water, it closes.'),
    S('比一比', 'Compare', 9.5, w5, '肌肉、神經、紅血球在動物身上，保衛細胞在植物身上。每一種細胞的形狀都適合自己的工作，這就是細胞分工。', 'Muscle, nerve and red blood cells are found in animals; guard cells are found in plants. Each cell has a shape that fits its job. This is cell specialization.')] }] };
  SC[2] = { title: ['看它們怎麼合作：相似的細胞組成組織', 'How they cooperate: similar cells form tissues'], group: 'tissues', toPick: (k, s) => (s > 0 && s < 4 ? s - 1 : -1), fromPick: n => [0, n + 1], clips: [{ name: ['組織', 'Tissues'], steps: [
    S('聚在一起', 'Getting together', 9, t1, '形狀和功能相似的細胞聚在一起，共同做一種工作，就叫做組織。', 'Similar cells that come together to do one kind of work form a tissue.'),
    S('血液', 'Blood', 11, t2, '血液裡有紅血球、白血球和血小板，它們散在液體的血漿中，一起運送物質、對抗病菌、幫助止血，所以血液也是組織。', 'Blood has red cells, white cells and platelets in liquid plasma. Together they transport materials, fight germs and help stop bleeding, so blood is a tissue.'),
    S('肌肉組織', 'Muscle tissue', 9, t3, '一條肌纖維的力量很小。很多條肌纖維朝同一個方向排成一束，一起收縮，才拉得動重物。', 'One fiber is weak. Many fibers lined up in the same direction and contracting together can lift a load.'),
    S('皮膜組織', 'Epithelial tissue', 10, t4, '皮膜細胞一個緊挨著一個，蓋在身體表面或器官內面，可以保護裡面，有些還能分泌黏液等物質。', 'Epithelial cells pack side by side to cover the body or line organs. They protect what is inside, and some secrete substances such as mucus.'),
    S('比一比', 'Compare', 9, t5, '組織不一定要黏成一片。判斷的方法是：相似的細胞（和細胞之間的物質）有沒有一起做同一類工作。', 'A tissue need not be a solid sheet. Ask: do similar cells, with the material between them, work together on the same kind of job?')] }] };
})(window);
