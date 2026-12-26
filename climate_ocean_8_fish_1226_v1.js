/* climate_ocean_8 ｜海底下的養分電梯（n8fish，5 步）：秘魯外海近岸的水下特寫，右邊是海岸
   ①深層冷水帶營養鹽湧升 ②浮游藻類大量增加 ③鯷魚聚集（海鳥、漁船）④聖嬰：暖水蓋上來，養分上不來 ⑤藻類少、魚離開、空網
   顆粒大小、數量都是示意（浮游藻類其實要用顯微鏡看） */
(function () {
  'use strict';
  const { ease, seg, lerp, hash, clamp01, rgba } = W5, N = N8, TAU = Math.PI * 2, W = 960, H = 540;
  const SY = 136, LIGHT = 306;                                                /* 海面、陽光照得到的下界 */
  const coast = y => 846 - 190 * Math.pow(clamp01((y - SY) / 404), 1.15);

  /* ── 靜態：天空、海岸 ── */
  function back() {
    return N.once('fsky', W, H, c => {
      const g = c.createLinearGradient(0, 0, 0, SY); g.addColorStop(0, '#2a6d95'); g.addColorStop(1, '#cfe6dc'); c.fillStyle = g; c.fillRect(0, 0, W, SY + 20);
      N.mountain(c, 640, W, SY + 6, x => 142 - 98 * Math.pow(clamp01((x - 640) / 320), 1.2) - (N.fbm(x * 0.04, 4) - 0.5) * 34 * clamp01((x - 640) / 60), [[150, 150, 136], [150, 146, 140], [166, 166, 168], [206, 212, 218]], 58);
    });
  }
  function shore() {
    return N.once('fshore', W, H, c => {
      const p = () => { c.beginPath(); c.moveTo(W + 30, SY - 16); c.quadraticCurveTo(880, SY - 12, coast(SY), SY + 2); for (let y = SY; y <= H + 8; y += 8) c.lineTo(coast(y) + (N.vn(y * 0.06, 2) - 0.5) * 20 * clamp01((y - SY) / 30), y); c.lineTo(W + 30, H + 30); c.closePath(); };
      N.rock(c, p, 7); c.save(); p(); c.clip();
      let g = c.createLinearGradient(0, SY - 16, 0, SY + 14); g.addColorStop(0, '#ecd49a'); g.addColorStop(1, 'rgba(220,186,124,0)'); c.fillStyle = g; c.fillRect(780, SY - 20, 180, 40);
      g = c.createLinearGradient(0, SY, 0, H); g.addColorStop(0, 'rgba(20,70,90,0.12)'); g.addColorStop(1, 'rgba(6,30,58,0.72)'); c.fillStyle = g; c.fillRect(600, SY, 360, 420);
      c.lineWidth = 16; c.strokeStyle = 'rgba(255,236,190,0.16)'; p(); c.stroke(); c.restore();
      /* 坡上的石頭與海藻 */
      for (let i = 0; i < 34; i++) { const y = 176 + hash(i * 2.7) * 350, x = coast(y) + 6 + hash(i * 5.9) * 40, r = 4 + Math.pow(hash(i * 1.3), 2) * 15, k = 1 - (y - 176) / 700, q = c.createRadialGradient(x - r * 0.4, y - r * 0.5, 1, x, y, r * 1.1); q.addColorStop(0, 'rgb(' + [176, 160, 132].map(v => Math.round(v * k)).join(',') + ')'); q.addColorStop(1, 'rgb(' + [66, 60, 56].map(v => Math.round(v * k)).join(',') + ')'); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, r * 1.15, r * 0.75, 0.5, 0, TAU); c.fill(); }
    });
  }

  /* ── 鯷魚：六格游泳 ── */
  function fish(f) {
    return N.once('fish' + f, 96, 40, c => {
      const ph = f / 6 * TAU, bend = x => Math.sin(ph + x * 0.055) * 4.2 * Math.pow(x / 80, 1.5), hw = x => x < 26 ? 1.5 + 6.6 * Math.sin(Math.pow(x / 26, 0.75) * Math.PI / 2) : 8.1 * Math.pow(Math.cos((x - 26) / 46 * Math.PI / 2 * 0.86), 0.85);
      const X = x => 90 - x, up = [], dn = []; for (let x = 0; x <= 70; x += 2) { up.push([X(x), 20 + bend(x) - hw(x) * 0.95]); dn.push([X(x), 20 + bend(x) + hw(x)]); }
      const e = 20 + bend(70), t = 20 + bend(86); c.fillStyle = '#5f8ea6'; c.beginPath(); c.moveTo(X(68), e - 1.5); c.quadraticCurveTo(X(78), t - 5, X(88), t - 11); c.quadraticCurveTo(X(80), t, X(88), t + 11); c.quadraticCurveTo(X(78), t + 5, X(68), e + 1.5); c.fill();
      c.beginPath(); c.moveTo(X(36), 20 + bend(36) - 7); c.lineTo(X(46), 20 + bend(46) - 13); c.lineTo(X(49), 20 + bend(49) - 6); c.moveTo(X(44), 20 + bend(44) + 6); c.lineTo(X(52), 20 + bend(52) + 11); c.lineTo(X(54), 20 + bend(54) + 4); c.fill();
      c.beginPath(); up.concat(dn.reverse()).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      const g = c.createLinearGradient(0, 10, 0, 30); g.addColorStop(0, '#1c5470'); g.addColorStop(0.32, '#4f95b4'); g.addColorStop(0.5, '#e9f5f8'); g.addColorStop(0.75, '#c3d6de'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(12,44,62,0.6)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = 'rgba(30,70,90,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(14), 20 + bend(18), 6.5, 2.1, 4.2); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X(9), 18, 3, 0, TAU); c.fill(); c.fillStyle = '#10242f'; c.beginPath(); c.arc(X(8.6), 18, 1.7, 0, TAU); c.fill();
    });
  }
  function drawFish(c, x, y, s, dir, rot, ph, a) { if (a <= 0.02) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s * dir, s); c.drawImage(fish(((Math.floor(ph) % 6) + 6) % 6), -48, -20); c.restore(); }

  /* ── 浮游藻類：四種樣子（放大示意） ── */
  function algae(k) {
    return N.once('alg' + k, 44, 44, c => {
      c.translate(22, 22); const G = (r) => { const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r); g.addColorStop(0, '#f0ffb8'); g.addColorStop(0.45, '#8fdc5a'); g.addColorStop(1, '#2f8a45'); return g; };
      c.strokeStyle = '#d9ffb0'; c.lineWidth = 1.6;
      if (k === 0) { for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(9, 0); c.lineTo(16, 0); c.stroke(); } c.fillStyle = G(11); c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.stroke(); }
      if (k === 1) { c.rotate(0.5); for (let i = -1; i <= 1; i++) { c.save(); c.translate(i * 11, 0); c.fillStyle = G(8); W5.rr(c, -5, -8, 10, 16, 4); c.fill(); c.stroke(); c.restore(); } }
      if (k === 2) { c.rotate(-0.6); c.fillStyle = G(15); c.beginPath(); c.ellipse(0, 0, 16, 6.5, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); }
      if (k === 3) { c.fillStyle = G(12); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; i ? c.lineTo(Math.cos(a) * 12, Math.sin(a) * 12) : c.moveTo(12, 0); } c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.stroke(); }
    });
  }
  /* 營養鹽：亮黃小晶粒 */
  const salt = () => N.once('salt', 26, 26, c => { W5.glow(c, 13, 13, 12, '#ffe066', 0.5); c.translate(13, 13); c.rotate(0.6); const g = c.createLinearGradient(-5, -5, 5, 5); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#f0b428'); c.fillStyle = g; c.strokeStyle = '#7a5410'; c.lineWidth = 1; c.beginPath(); c.rect(-4.6, -4.6, 9.2, 9.2); c.fill(); c.stroke(); });

  /* ── 海鳥 ── */
  function bird(c, x, y, s, ph, dir) {
    const f = Math.sin(ph) * 0.8; c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = '#f4f3ec'; c.strokeStyle = '#3c4a55'; c.lineWidth = 1.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-3, -1); c.quadraticCurveTo(-10, -13 * f - 5, -25, -16 * f); c.quadraticCurveTo(-13, -6 * f + 1, 3, 3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-4, -6, 9, -3); c.quadraticCurveTo(15, -5, 17, -1); c.lineTo(24, 1.5); c.lineTo(16, 2.6); c.quadraticCurveTo(4, 7, -17, 0); c.fill(); c.stroke(); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(16.5, -0.8); c.lineTo(24, 1.5); c.lineTo(16, 2.6); c.fill();
    c.fillStyle = '#dfe6e6'; c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(4, -15 * f - 5, 16 - 24, -24 * f); c.quadraticCurveTo(-6, -6 * f + 1, -5, 1); c.fill(); c.stroke();
    c.fillStyle = '#20303a'; c.beginPath(); c.arc(13, -1.6, 1.1, 0, TAU); c.fill(); c.restore();
  }

  /* ── 漁船（原點＝水線中央） ── */
  function boat() {
    return N.once('boat', 240, 150, c => {
      c.translate(120, 118); c.lineJoin = 'round'; c.lineWidth = 1.6; c.strokeStyle = 'rgba(16,34,44,0.8)';
      c.strokeStyle = '#6d5a45'; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, -30); c.lineTo(-26, -100); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-26, -88); c.lineTo(-84, -52); c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(240,240,230,0.7)'; c.beginPath(); c.moveTo(-26, -100); c.lineTo(88, -30); c.moveTo(-26, -100); c.lineTo(-84, -52); c.stroke();
      c.fillStyle = '#e4574c'; c.beginPath(); c.moveTo(-26, -100); c.lineTo(-6, -94); c.lineTo(-26, -88); c.fill();
      let g = c.createLinearGradient(0, -66, 0, -26); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9d4d4'); c.fillStyle = g; c.strokeStyle = 'rgba(16,34,44,0.7)'; c.lineWidth = 1.6; W5.rr(c, 4, -64, 46, 40, 5); c.fill(); c.stroke();
      c.fillStyle = '#c2533f'; W5.rr(c, 0, -70, 54, 8, 3); c.fill(); c.stroke();
      [[10, 14], [30, 14]].forEach(q => { const w = c.createLinearGradient(0, -56, 0, -42); w.addColorStop(0, '#9fe0f0'); w.addColorStop(1, '#2d6f88'); c.fillStyle = w; W5.rr(c, q[0], -57, q[1], 15, 2); c.fill(); c.stroke(); });
      g = c.createLinearGradient(0, -30, 0, 20); g.addColorStop(0, '#3f9fc4'); g.addColorStop(0.45, '#22688c'); g.addColorStop(0.62, '#b9473a'); g.addColorStop(1, '#6d2620'); c.fillStyle = g;
      c.beginPath(); c.moveTo(-92, -26); c.quadraticCurveTo(0, -16, 104, -38); c.quadraticCurveTo(92, 4, 68, 18); c.lineTo(-74, 18); c.quadraticCurveTo(-88, 2, -92, -26); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#f3efdf'; c.lineWidth = 4; c.beginPath(); c.moveTo(-91, -22); c.quadraticCurveTo(0, -12, 101, -34); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2; [-8, -1, 6].forEach(y => { c.beginPath(); c.moveTo(-86, y - 4); c.quadraticCurveTo(0, y + 4, 90, y - 10); c.stroke(); });
      [[-60, -8], [70, -14]].forEach(q => { c.fillStyle = '#30363a'; c.beginPath(); c.arc(q[0], q[1], 7, 0, TAU); c.fill(); c.fillStyle = '#7b8489'; c.beginPath(); c.arc(q[0], q[1], 3, 0, TAU); c.fill(); });
    });
  }
  /* 漁網：從吊桿垂到水裡；full 0 扁扁的空網～1 鼓起 */
  const NET = { x: 0 };
  function net(c, bx, by, dep, full, t) {
    if (dep <= 0.02) return; const x0 = bx - 84, y0 = by - 52, sw = Math.sin(t * 0.8) * 4, wT = 26 + 26 * full, wB = 20 + 44 * full, y1 = by + 26, y2 = by + 26 + (72 + 26 * full) * dep, cx = x0 + sw;
    c.save(); c.strokeStyle = '#e8e2cc'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(cx - wT, y1); c.moveTo(x0, y0); c.lineTo(cx + wT, y1); c.stroke();
    const p = () => { c.beginPath(); c.moveTo(cx - wT, y1); c.bezierCurveTo(cx - wT - wB * 0.5, lerp(y1, y2, 0.5), cx - wB, y2, cx, y2 + 4); c.bezierCurveTo(cx + wB, y2, cx + wT + wB * 0.5, lerp(y1, y2, 0.5), cx + wT, y1); c.closePath(); };
    p(); c.fillStyle = 'rgba(10,40,50,0.04)'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(246,240,214,0.6)'; c.lineWidth = 1; for (let i = -9; i < 18; i++) { c.beginPath(); c.moveTo(cx - 150 + i * 17, y1); c.quadraticCurveTo(cx - 100 + i * 17, (y1 + y2) / 2 + 8, cx - 60 + i * 17, y2 + 10); c.moveTo(cx + 150 - i * 17, y1); c.quadraticCurveTo(cx + 100 - i * 17, (y1 + y2) / 2 + 8, cx + 60 - i * 17, y2 + 10); c.stroke(); } c.restore();
    p(); c.strokeStyle = '#f4ecd0'; c.lineWidth = 2.6; c.stroke(); for (let i = 0; i <= 4; i++) W5.ball(c, lerp(cx - wT, cx + wT, i / 4), y1, 4.5, '#ff8040'); c.restore();
  }

  /* ── 水的顏色：lid 0..1＝暖水蓋從外海（左）推進來；green＝藻類讓表層變綠 ── */
  const FW = 96, FH = 54; let fc, fi;
  const lidY = (x, k) => 210 * ease(clamp01(k * 1.9 - (x / 900) * 0.9));
  function water(c, k, green) {
    if (!fc) { fc = N.mk(FW, FH); fi = fc.getContext('2d').createImageData(FW, FH); }
    for (let i = 0; i < FW; i++) for (let j = 0; j < FH; j++) {
      const x = (i + 0.5) * 10, y = lerp(SY - 12, H, (j + 0.5) / FH), d = y - SY, L = lidY(x, k), w = L > 2 ? N.sig((L - d) / 9) : 0;
      const base = N.ramp(lerp(0.5, 0.05, Math.pow(clamp01(d / 330), 0.75))), hot = N.ramp(0.87 - d * 0.0004), g = green * Math.exp(-Math.pow(Math.max(0, d - 20) / 120, 2)) * 0.5, o = (j * FW + i) * 4;
      const G = [70, 160, 96]; for (let q = 0; q < 3; q++) fi.data[o + q] = lerp(lerp(base[q], G[q], g), hot[q], w); fi.data[o + 3] = 255;
    }
    fc.getContext('2d').putImageData(fi, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(fc, 0, SY - 12, W, H - SY + 12);
  }
  const wave = (x, t) => SY + Math.sin(x * 0.03 + t * 1.5) * 2.4 + Math.sin(x * 0.013 - t) * 2;

  /* 養分走的路：平常上到表層再往外海；聖嬰時只在暖水底下打轉 */
  const PA = [[430, 472], [600, 456], [712, 372], [768, 262], [738, 190], [560, 176], [330, 184], [90, 190]], PB = [[430, 472], [570, 464], [654, 428], [676, 396], [600, 386], [450, 392], [290, 400], [90, 404]];

  W5.register('n8fish', {
    canvas: 'cvs-n8fish', steps: [8, 8, 9, 8, 9],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t;
      const lid = n < 4 ? 0 : n > 4 ? 1 : ease(seg(u, 0.4, 5.4)), front = n > 1 ? 1.05 : ease(seg(u, 0.5, 6.8)) * 1.05;
      const grow = n < 2 ? 0 : n > 2 ? 1 : seg(u, 0.4, 6.6), die = n < 4 ? 0 : n === 4 ? 0.45 * ease(seg(u, 4, 7.6)) : lerp(0.45, 0.93, ease(seg(u, 0.2, 4)));
      const come = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 0.3, 5)), go = n < 5 ? 0 : ease(seg(u, 1.8, 7));
      const green = ease(grow) * (1 - die);
      c.drawImage(back(), 0, 0); N.sun(c, t, 60, 56, 0.8);
      /* 水 */
      c.save(); c.beginPath(); c.moveTo(0, wave(0, t)); for (let x = 12; x <= W; x += 12) c.lineTo(x, wave(x, t)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.clip(); water(c, lid, green);
      for (let i = 0; i < 9; i++) { const x = 60 + i * 96 + Math.sin(t * 0.35 + i * 1.7) * 20, w = 20 + hash(i) * 30, g = c.createLinearGradient(0, SY, 0, LIGHT + 30); g.addColorStop(0, 'rgba(255,255,224,0.26)'); g.addColorStop(1, 'rgba(255,255,224,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, SY - 8); c.lineTo(x + w, SY - 8); c.lineTo(x + w - 50, LIGHT + 30); c.lineTo(x - 90, LIGHT + 30); c.closePath(); c.fill(); }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.6; c.beginPath(); for (let x = 0; x <= 856; x += 10) x ? c.lineTo(x, wave(x, t)) : c.moveTo(0, wave(0, t)); c.stroke();
      /* 湧升流箭頭 */
      const mixP = (a, b) => a.map((p, i) => [lerp(p[0], b[i][0], lid), lerp(p[1], b[i][1], lid)]), PM = mixP(PA, PB), path = N.curve(PM);
      N.flow(c, PM.slice(0, 5), '#8fe3ff', lerp(20, 11, lid), n === 1 ? ease(seg(u, 0.3, 4.4)) : 1, t * lerp(1, 0.5, lid), lerp(0.62, 0.5, lid));
      /* 營養鹽 */
      const NS = 54, sp = salt(); for (let i = 0; i < NS; i++) {
        const f = (i / NS + t * 0.05) % 1; if (f > front) continue; const p = path[Math.floor(f * (path.length - 1))], q = 0.3 + 0.7 * Math.min(1, f * 4), ox = (hash(i * 2.3) - 0.5) * 60 * q, oy = (hash(i * 4.1) - 0.5) * lerp(f > 0.6 ? 84 : 48, 44, lid) * q + (f > 0.6 ? 34 * (1 - lid) : 0);
        let X = p[0] + ox, Y = p[1] + oy; X = Math.min(X, coast(Y) - 12); const eaten = 1 - 0.75 * ease(grow) * ease(seg(f, 0.62, 0.95)) * (1 - lid);
        c.save(); c.globalAlpha = Math.min(1, Math.min(f * 9, (1 - f) * 8)) * eaten; c.drawImage(sp, X - 13, Y - 13); c.restore();
      }
      /* 浮游藻類：每一個都從已經有的那一個分裂出來 */
      const NA = 76, ap = i => [90 + ((i * 0.7549 + 0.13) % 1) * 640, 164 + ((i * 0.5698 + 0.4) % 1) * 126];
      for (let i = 0; i < NA; i++) {
        const a0 = i < 4 ? 0 : 0.06 + 0.86 * Math.sqrt(i / NA), g = ease(clamp01((grow - a0) / 0.12)); if (g <= 0 || grow === 0) continue; const o = ((i * 37) % NA) / NA, al = 1 - ease(clamp01((die * 1.12 - o) / 0.12)); if (al <= 0) continue;
        const A = ap(i), B = i < 4 ? A : ap(i >> 1), k = 13 + hash(i) * 8, X = lerp(B[0], A[0], g) + Math.sin(t * 0.6 + i) * 6, Y = lerp(B[1], A[1], g) + Math.cos(t * 0.7 + i * 1.3) * 5; c.save(); c.globalAlpha = al * Math.min(1, g * 2.5); c.translate(X, Y); c.rotate(Math.sin(t * 0.4 + i) * 0.5); c.drawImage(algae(i % 4), -k, -k, k * 2, k * 2); c.restore();
      }
      c.drawImage(shore(), 0, 0);
      /* 海鳥與漁船 */
      const bIn = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 1.2, 5)), bx = lerp(-150, 640, bIn), by = SY + 1 + Math.sin(t * 1.3) * 2.5;
      const dep = n < 3 ? 0 : n === 3 ? ease(seg(u, 4.6, 6.8)) : n === 4 ? 1 : 1 - 0.0 * u, full = n === 3 ? ease(seg(u, 6, 8.4)) : n === 4 ? 1 - ease(seg(u, 0, 1.6)) : 0, nx = bx - 84;
      if (n >= 3 && n < 5 && full > 0) for (let i = 0; i < 17; i++) { const q = Math.sqrt((i + 0.5) / 17), X = nx + Math.cos(i * 2.4) * q * 34, Y = by + 74 + Math.sin(i * 2.4) * q * 38; drawFish(c, lerp(X - 90, X, ease(full)), Y + Math.sin(t * 3 + i) * 2, 0.52, i % 3 ? 1 : -1, 0.25 * Math.sin(t * 2 + i), t * 9 + i, full); }
      net(c, bx, by, dep, full, t);
      if (bIn > 0) { c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 1.1) * 0.018); c.drawImage(boat(), -120, -118); c.restore(); }
      const NB = 5; for (let i = 0; i < NB; i++) { const inn = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 1.6 + i * 0.3, 4.6 + i * 0.3)), out = i === 0 ? 0 : go; if (inn <= 0 || out >= 1) continue; const X = lerp(-60, 130 + i * 84, inn) - out * 640, Y = 66 + ((i * 2) % 3) * 17 + Math.sin(t * 0.9 + i) * 6; bird(c, X, Y, 0.86, t * 6 + i * 1.4, out > 0.02 ? -1 : 1); }
      /* 鯷魚群 */
      if (n >= 3) {
        const NF = 58, cx = lerp(-330, 262, come), cy = 246 + Math.sin(t * 0.7) * 6;
        for (let i = NF - 1; i >= 0; i--) {
          const an = i * 2.39996, r = Math.sqrt((i + 0.5) / NF), stay = i % 12 === 0, lag = 0.7 + 0.3 * hash(i * 1.9), G = stay ? 0 : ease(clamp01(go * 1.3 - (1 - lag)));
          const X = cx + Math.cos(an) * r * 196 + Math.sin(t * 0.9 + i) * 9 - G * 760, Y = cy + Math.sin(an) * r * 66 + Math.sin(t * 1.3 + i * 0.8) * 5 + G * 170, dir = G > 0.01 ? -1 : 1;
          drawFish(c, X, Y, 0.56 + 0.14 * hash(i * 3.3), dir, Math.sin(t * 1.2 + i) * 0.06 + (dir < 0 ? -0.2 : 0), t * (dir < 0 ? 12 : 8) + i * 1.7, 1);
        }
      }
      /* 文字 */
      const A = (a, b) => ease(seg(u, a, b)), L = '#dff6ff';
      if (n === 1) { N.txt(c, '有陽光的表層', 'Sunlit surface water', 24, 176, '#fff6c8', 24, 'left'); N.txt(c, '深層冷水', 'Cold deep water', 250, 440, '#bfeaff', 26, 'center'); N.txt(c, '營養鹽', 'Nutrients', 640, 350, '#ffe066', 26, 'center', A(2.4, 3.4)); }
      if (n === 2) { N.txt(c, '浮游藻類（放大）', 'Plankton (enlarged)', 330, 334, '#d6ffb0', 26, 'center', A(2, 3)); N.txt(c, '營養鹽', 'Nutrients', 610, 420, '#ffe066', 24); }
      if (n === 3) { N.txt(c, '鯷魚', 'Anchovies', 330, 346, L, 26, 'center', A(4, 5)); }
      if (n === 4) { N.txt(c, '暖水', 'Warm water', 600, 314, '#fff1d6', 26, 'center', A(3, 4.2)); N.txt(c, '營養鹽上不來', 'Nutrients stay below', 330, 446, '#ffe066', 26, 'center', A(4.6, 5.8)); }
      if (n === 5) { N.txt(c, '空網', 'Empty net', 690, 222, '#fff1d6', 26, 'center', A(5.4, 6.6)); N.txt(c, '魚往別處去了', 'Most fish have left', 330, 376 - 26, '#fff1d6', 26, 'center', A(6, 7.4)); }
      N.cap(c, ['湧升流把深層的營養鹽帶上來', '有養分、有陽光，藻類大量增加', '食物多，魚群、海鳥、漁船都來了', '聖嬰年：厚厚的暖水蓋在上面', '養分少 → 食物少 → 魚變少'][n - 1],
        ['Upwelling lifts nutrients from the deep', 'Nutrients plus sunlight: plankton bloom', 'Plenty of food: fish, birds and boats gather', 'El Niño: a thick warm lid covers the sea', 'Fewer nutrients → less food → fewer fish'][n - 1], s.k);
    }
  });
})();
