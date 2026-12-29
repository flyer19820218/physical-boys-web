/* ==================================================================
   earth_strata_3 分頁五「化石怎麼形成」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（f1、f2、cut、ex、tb）和各層的時間（fsTops、fsSL、fsCut）都沿用原檔；畫錯時自動退回原本的 fsDraw。
   ① 三葉蟲變化石（f2＝0）用海底近景；② 時間繼續走，鏡頭拉遠成整個剖面。
   生物、岩石、海底都只算一次、存起來（一打開頁面就在背景分批算好）；不另外開 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || !A.trilobite || typeof LABS === 'undefined' || !LABS.fs) return;
  const { clamp, lerp, smooth, hash, tone, cached } = A;
  const W = 960, H = 540, HZ = 126, YEL = '#ffe066', WHT = '#f6f3ea', CYA = '#7ff0ff', TX = 440, YAW = 0.26, PIT = 0.88;
  const COL = { pc: '#6f6b60', pz: '#8c9a86', mz: '#d8b272', cz: '#b08768' }, MUD = '#9aa48c';
  const DINO = [343, 252], MAM = [668, 224], AMM = [582, 264, 14.5];
  const layer = (key, fn, w, h) => cached('fs' + key, () => { const s = A.canvas(w || W, h || H); fn(s.getContext('2d'), s); return s; });
  const wob = x => 0.9 * Math.sin(x * 0.027) + 0.6 * Math.sin(x * 0.071 + 1) + 0.4 * Math.sin(x * 0.19 + 2);
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  /* 疊層石：藻類一層一層往上長的圓頂 */
  function stroma(c, x, y, w, h) {
    c.save(); for (let i = 0; i < 9; i++) { const k = 1 - i * 0.105; c.beginPath(); for (let j = 0; j <= 20; j++) { const a = Math.PI + j / 20 * Math.PI, r = 1 + 0.05 * Math.sin(j * 1.9 + x + i * 0.3); c.lineTo(x + Math.cos(a) * w * k * r, y + Math.sin(a) * h * k * r); } c.closePath(); c.fillStyle = i % 2 ? '#8b8a72' : '#5b6250'; c.fill(); }
    c.strokeStyle = 'rgba(36,34,26,0.65)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y, w * 1.03, h * 1.03, 0, Math.PI, 0); c.stroke(); c.restore();
  }

  /* ══════════ 近景：古生代的海底 ══════════ */
  /* 海底的地面：越遠越小、越藍（最上面一列＝遠方，最下面一列＝剖面的邊緣） */
  const FH = 150;
  const floor = () => layer('floor', c => { const im = c.createImageData(W, FH), D = im.data;
    for (let y = 0; y < FH; y++) { const s = 0.1 + 0.9 * y / FH, z = 150 / s; for (let x = 0; x < W; x++) {
      const X = (x - 480) / s + 6000, n = (sc, q) => A.noise(X, z * 2.2, sc, sc, 16384, 8192, q), f = 1 - s, rp = Math.sin(z * 0.19 + n(120, 3) * 9 + X * 0.012) * 0.5, g = hash(x * 1.31 + y * 77.7) - 0.5;
      const v = 0.92 + rp * 0.13 * s + n(26, 5) * 0.3 + n(5, 7) * 0.26 * s + g * 0.16 * s, a = Math.pow(f, 1.5), k = (y * W + x) * 4, e = 1 + 0.12 * smooth(FH - 10, FH, y);
      D[k] = clamp(lerp(172, 44, a) * v * e, 0, 255); D[k + 1] = clamp(lerp(168, 112, a) * v * e, 0, 255); D[k + 2] = clamp(lerp(136, 142, a) * v * e, 0, 255); D[k + 3] = 255 * smooth(0, 16, y); } }
    c.putImageData(im, 0, 0);
    for (let i = 0; i < 90; i++) { const p = Math.pow(hash(i * 1.7), 0.7), y = 26 + p * (FH - 30), s = 0.1 + 0.9 * y / FH, x = hash(i * 2.9) * W, r = (1.5 + 4 * hash(i * 4.1)) * s; c.fillStyle = 'rgba(40,46,40,0.4)'; c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.45, r * 1.25, r * 0.55, 0, 0, 7); c.fill(); c.fillStyle = tone(['#8d8a78', '#a59a82', '#73786c'][i % 3], -0.35 * (1 - s)); c.beginPath(); c.ellipse(x, y, r * 1.15, r * 0.7, hash(i) - 0.5, 0, 7); c.fill(); }
  }, W, FH);
  /* 海百合：一節一節的莖、杯狀的身體、羽毛狀的腕 */
  const crinoid = i => layer('cri' + i, c => { const r = q => hash(q + i * 17.3), col = ['#c9826a', '#cfae74', '#b8788a'][i % 3]; c.translate(60, 236); c.lineCap = 'round';
    const X = u => Math.sin(u * 2.1 + i) * 9 * u; for (let k = 0; k <= 64; k++) { const u = k / 64, x = X(u), y = -u * 128, w = 5.2 - u * 1.4; c.fillStyle = tone('#a89878', k % 2 ? 0.12 : -0.28); c.fillRect(x - w / 2, y - 2.2, w, 2.3); c.fillStyle = 'rgba(40,30,24,0.35)'; c.fillRect(x + w * 0.16, y - 2.2, w * 0.34, 2.3); }
    const tx = X(1), ty = -128; for (let j = 0; j < 9; j++) { const u = j / 8 - 0.5, sd = (j * 5) % 9 / 8; const f = b => [tx + u * 16 * (1 - b * 0.2) + u * 74 * Math.pow(b, 1.4) + Math.sin(b * 3 + j) * 3, ty - 9 - b * (78 - 46 * u * u + 8 * r(j))];
      for (const [o, k, w] of [[1, -0.45, 3.4], [0, lerp(-0.15, 0.2, sd), 2.4]]) { c.strokeStyle = tone(col, k); for (let q = 0; q < 14; q++) { const p = f(q / 14), n = f((q + 1) / 14); c.lineWidth = w * (1.1 - q * 0.055); c.beginPath(); c.moveTo(p[0] + o, p[1]); c.lineTo(n[0] + o, n[1]); c.stroke(); } }
      c.lineWidth = 0.8; c.strokeStyle = tone(col, 0.1, 0.9); c.beginPath(); for (let q = 2; q < 30; q++) { const p = f(q / 30), l = 7.5 * (1 - q / 42), s = q % 2 ? 1 : -1; c.moveTo(p[0], p[1]); c.lineTo(p[0] + s * l, p[1] - l * 0.75); } c.stroke(); }
    const g = c.createLinearGradient(tx - 10, 0, tx + 10, 0); g.addColorStop(0, tone(col, 0.2)); g.addColorStop(1, tone(col, -0.5)); c.fillStyle = g; c.beginPath(); c.moveTo(tx - 3, ty + 1); c.quadraticCurveTo(tx - 12, ty - 5, tx - 10, ty - 14); c.lineTo(tx + 10, ty - 14); c.quadraticCurveTo(tx + 12, ty - 5, tx + 3, ty + 1); c.fill();
  }, 120, 240);
  /* 四射珊瑚：牛角形的骨骼，口朝上 */
  const horn = () => layer('horn', c => { for (const [x, y, s, a] of [[34, 74, 1, -0.3], [62, 76, 0.8, 0.25], [82, 77, 0.55, 0.5]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const g = c.createLinearGradient(-15, 0, 16, 0); g.addColorStop(0, '#cdbb94'); g.addColorStop(1, '#6d5c44'); c.fillStyle = g; c.beginPath(); c.moveTo(-3, 2); c.quadraticCurveTo(-8, -24, -15, -46); c.lineTo(15, -46); c.quadraticCurveTo(10, -20, 3, 2); c.fill(); c.strokeStyle = 'rgba(70,56,38,0.5)'; c.lineWidth = 1; for (let i = 1; i < 9; i++) { const y1 = -i * 5; c.beginPath(); c.moveTo(-3 - i * 1.3, y1); c.quadraticCurveTo(0, y1 + 3, 3 + i * 1.3, y1); c.stroke(); }
      c.fillStyle = '#d9c8a2'; c.beginPath(); c.ellipse(0, -46, 15, 5.4, 0, 0, 7); c.fill(); c.fillStyle = '#6a553e'; c.beginPath(); c.ellipse(0, -45.6, 11.5, 3.6, 0, 0, 7); c.fill(); c.strokeStyle = '#c0a980'; c.lineWidth = 0.8; for (let i = 0; i < 18; i++) { const q = i * 0.35; c.beginPath(); c.moveTo(Math.cos(q) * 4, -45.6 + Math.sin(q) * 1.3); c.lineTo(Math.cos(q) * 13, -46 + Math.sin(q) * 4.6); c.stroke(); } c.restore(); } }, 100, 84);
  const LIFE = [['c', 108, 356, 0.86, 0], ['c', 168, 330, 0.62, 1], ['c', 64, 318, 0.46, 2], ['h', 236, 372, 0.8], ['c', 640, 316, 0.46, 1], ['c', 700, 338, 0.66, 2], ['h', 604, 356, 0.6], ['c', 858, 350, 0.8, 1], ['c', 910, 322, 0.5, 0], ['h', 772, 376, 0.85], ['s', 300, 386, 9], ['s', 560, 384, 8], ['s', 662, 390, 10], ['s', 196, 392, 8], ['s', 836, 390, 9]];
  /* 泥 → 岩石（剖面正面）；老岩石在最下面 */
  const faceMud = () => layer('fmud', c => { const im = c.createImageData(W, 300), D = im.data; for (let y = 0; y < 300; y++) for (let x = 0; x < W; x++) { const l = A.noise(x, y, 260, 5, W, 300, 11), m = A.noise(x, y, 30, 12, W, 300, 13), g = hash(x * 1.7 + y * 53.1) - 0.5, s = 0.97 + l * 0.28 + m * 0.12 + g * 0.17, k = (y * W + x) * 4; D[k] = 150 * s; D[k + 1] = 153 * s; D[k + 2] = 126 * s; D[k + 3] = 255; } c.putImageData(im, 0, 0); }, W, 300);
  const faceRock = () => layer('frock', c => { c.drawImage(A.rock('sh', COL.pz, W, 300), 0, 0); c.lineWidth = 1; for (let i = 0; i < 26; i++) { const y = 8 + i * 11.4 + 5 * hash(i), x = hash(i * 3.7) * W, l = 130 + 330 * hash(i * 5.1); for (const [o, q] of [[0, 'rgba(34,40,34,0.4)'], [1.3, 'rgba(240,246,228,0.22)']]) { c.strokeStyle = q; c.beginPath(); for (let j = 0; j <= 20; j++) c.lineTo(x + l * (j / 20 - 0.5), y + o + 1.6 * Math.sin(j * 0.6 + i)); c.stroke(); } } }, W, 300);
  const base = () => layer('base', c => { c.drawImage(A.rock('sh', COL.pc, W, 150), 0, 0); [[130, 34, 36, 25], [206, 38, 22, 15], [724, 34, 40, 26], [806, 38, 24, 16]].forEach(q => stroma(c, ...q)); const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, 'rgba(22,18,14,0)'); g.addColorStop(1, 'rgba(22,18,14,0.4)'); c.fillStyle = g; c.fillRect(0, 0, W, 150); }, W, 150);
  const E0 = 430;
  const edge = f1 => f1 <= 0.28 ? E0 : f1 <= 0.52 ? lerp(E0, 232, smooth(0.28, 0.52, f1)) : lerp(232, 176, seg(f1, 0.7, 1));
  /* 三葉蟲的位置：先爬到這裡 → 死掉 */
  const tri = (f1, t) => { const x = lerp(368, TX, seg(f1, 0, 0.18)); return { x, y: 346 }; };
  function near(c, L, t) {
    const f1 = L.f1, E = edge(f1), fh = lerp(FH, 104, seg(E0 - E, 0, 254)), ed = x => E + 2.2 * Math.sin(x * 0.021) + 1.2 * Math.sin(x * 0.06 + 1), T = tri(f1, t);
    c.drawImage(A.water(W, 460), 0, 0, W, 460, 0, -30, W, 460);
    c.globalAlpha = 0.4; c.drawImage(A.caustics(), (t * 7) % 512 - 512, 0, 1536, 130); c.globalAlpha = 1;
    /* 遠方的海底丘陵（淡淡的） */
    [[26, '#2b7896', 1.2], [14, '#2f7590', 3.4]].forEach(([h, col, s]) => { A.path(c, 0, W, x => E - fh + 12 - h * (0.6 + 0.4 * Math.sin(x * 0.008 + s) + 0.12 * Math.sin(x * 0.031 + s)), E - fh + 34, 8); c.fillStyle = col; c.globalAlpha = 0.5; c.fill(); }); c.globalAlpha = 1;
    c.drawImage(floor(), 0, E - fh, W, fh + 4);
    /* 海底的生物：泥沙堆上來就一起被埋住 */
    c.save(); A.path(c, 0, W, ed, -10, 8); c.clip();
    LIFE.forEach(([k, x, y, s, i], n) => { y += 26; const g = y - (E0 - E) * 1.3, sink = y - g, h = 236 * s, gone = 1 - seg(f1, 0.42, 0.52); if (gone <= 0) return; if (k === 's') { if (sink < 6) A.shell(c, x, y + 0, s, hash(n * 3.1) * 2 - 1); return; }
      const hh = k === 'c' ? h : 84 * s; if (sink > hh) return; c.save(); c.beginPath(); c.rect(0, 0, W, g); c.clip();
      if (k === 'c') { c.fillStyle = 'rgba(30,46,46,0.35)'; c.beginPath(); c.ellipse(x + 8 * s, g - 1, 16 * s, 3.4 * s, 0, 0, 7); c.fill(); c.translate(x, y); c.rotate(Math.sin(t * 0.8 + n) * 0.025); c.globalAlpha = gone * (0.45 + 0.55 * s); c.drawImage(crinoid(i), -60 * s, -236 * s, 120 * s, 240 * s); }
      else { c.globalAlpha = gone * (0.6 + 0.4 * s); c.drawImage(horn(), x - 50 * s, y - 76 * s, 100 * s, 84 * s); } c.restore(); });
    c.restore();
    /* 剖面正面 */
    c.save(); A.path(c, 0, W, ed, H, 6); c.clip(); const rk = smooth(0.66, 1, f1);
    c.drawImage(faceMud(), 0, E - 6, W, 300); if (rk > 0) { c.globalAlpha = rk; c.drawImage(faceRock(), 0, E - 6); c.globalAlpha = 1; }
    c.drawImage(base(), 0, E0 + 2); c.strokeStyle = 'rgba(30,26,20,0.6)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, E0 + 2 + wob(x)); c.stroke();
    c.restore();
    /* 還活著：貼在海底；被蓋住以後：剖面切開，看得到埋在泥裡的樣子 */
    const bury = seg(f1, 0.28, 0.44), film = Math.sin(Math.PI * seg(f1, 0.3, 0.6)) * 0.42, walk = f1 < 0.17 ? 1 : 1 - seg(f1, 0.17, 0.2), soft = 1 - seg(f1, 0.52, 0.7), kind = f1 < 0.52 ? 'live' : 'shell';
    const o = { yaw: YAW, pitch: PIT, soft: Math.max(0, soft), walk, t: f1 < 0.18 ? t : 0, shadow: 0.9 };
    if (f1 < 0.7) { o.kind = 'live'; o.to = 'shell'; o.k = seg(f1, 0.5, 0.7); } else { o.kind = 'shell'; o.to = 'stone'; o.k = smooth(0.72, 1, f1); }
    c.save(); const live = f1 < 0.18; A.trilobite(c, T.x, T.y - (live ? Math.abs(Math.sin(t * 3.5)) * 0.8 : 0), 212, o); c.restore();
    if (soft < 1 && soft > 0) { /* 軟的部分腐爛：變黑、冒出小氣泡 */ for (let i = 0; i < 26; i++) { const a = hash(i * 1.9) * 6.283, q = (hash(i * 3.1) + t * 0.22) % 1; c.globalAlpha = Math.sin(Math.PI * soft) * 0.8 * (1 - q); c.strokeStyle = '#f0f2dc'; c.lineWidth = 1.2; c.beginPath(); c.arc(T.x + Math.cos(a) * 100 + Math.sin(q * 9 + i) * 2, T.y + Math.sin(a) * 52 - q * 34, 1.6 + 1.8 * hash(i * 7), 0, 7); c.stroke(); } c.globalAlpha = 1; }
    if (film > 0.01) { c.save(); A.path(c, 0, W, ed, E0 + 2, 6); c.clip(); c.globalAlpha = film; c.drawImage(faceMud(), 0, E - 6, W, 300); c.restore(); }
    if (f1 > 0.7 && f1 < 1) { /* 地下水裡的礦物往殼裡跑 */ c.save(); for (let i = 0; i < 80; i++) { const a = hash(i * 1.3) * 6.283, q = (hash(i * 2.9) + t * 0.24) % 1, r = lerp(1.75, 0.72, q); c.globalAlpha = Math.sin(Math.PI * q) * Math.min(1, (f1 - 0.7) * 14, (1 - f1) * 10); c.fillStyle = i % 3 ? '#fff6d8' : '#ffd77a'; const s = 1.6 + 1.6 * hash(i * 5.3); c.fillRect(T.x + Math.cos(a) * 104 * r, T.y - 4 + Math.sin(a) * 58 * r, s, s); } c.restore(); }
    A.path(c, 0, W, ed, undefined, 8); c.strokeStyle = bury > 0 || f1 < 0.28 ? 'rgba(236,234,206,0.65)' : WHT; c.lineWidth = 1.5; if (f1 >= 0.44) c.stroke();
    /* 泥沙快速落下來 */
    const m = Math.min(1, seg(f1, 0.26, 0.31), 1 - seg(f1, 0.5, 0.56)), m2 = Math.min(1, seg(f1, 0.7, 0.74), 1 - seg(f1, 0.96, 1));
    if (m > 0) { c.save(); c.globalAlpha = 0.5 * m; const g = c.createLinearGradient(0, E - 190, 0, E); g.addColorStop(0, 'rgba(150,150,120,0)'); g.addColorStop(1, 'rgba(150,150,120,0.95)'); c.fillStyle = g; c.fillRect(0, E - 190, W, 190); c.restore(); A.sediment(c, 0, W, 0, ed, t * 1.7, MUD, 520, m); }
    else if (m2 > 0) A.sediment(c, 0, W, 0, ed, t, MUD, 260, m2); 
    else if (f1 < 0.28) { c.fillStyle = 'rgba(232,240,216,0.5)'; for (let i = 0; i < 40; i++) c.fillRect((hash(i) * W + t * 5 * (0.4 + hash(i * 3))) % W, (hash(i * 2.3) * 390 + Math.sin(t * 0.5 + i) * 6), 1.5, 1.5); }
  }
  /* 放大鏡：殼的邊緣，看得到腳、殼的表面，最後長出礦物結晶 */
  function lens(c, L, t, T) {
    const f1 = L.f1, a = Math.min(1, (f1 - 0.18) * 8), X = 800, Y = 124, R = 92; if (a <= 0) return;
    labLoupe(c, X, Y, R, a, cc => { cc.drawImage(f1 < 0.66 ? faceMud() : faceRock(), 200, 40, 200, 200, X - R, Y - R, R * 2, R * 2); if (f1 < 0.36) { cc.globalAlpha = a * (1 - seg(f1, 0.3, 0.36)); cc.drawImage(floor(), 300, 90, 160, 60, X - R, Y - R, R * 2, R * 2); cc.globalAlpha = a; }
      const o = { yaw: YAW, pitch: PIT, soft: 1 - seg(f1, 0.52, 0.7), walk: 0, t: 0, shadow: 0.8 }; if (f1 < 0.7) { o.kind = 'live'; o.to = 'shell'; o.k = seg(f1, 0.5, 0.7); } else { o.kind = 'shell'; o.to = 'stone'; o.k = smooth(0.72, 1, f1); }
      A.trilobite(cc, X - 24, Y - 104, 470, o);
      const k = seg(f1, 0.72, 1); if (k > 0) for (let i = 0; i < 90; i++) { if (hash(i * 7.7) > k) continue; const x = X + (hash(i * 1.3) * 2 - 1) * R, y = Y - R + hash(i * 2.1) * R * 1.3, s = (1 + 2.1 * hash(i * 3.9)) * Math.min(1, (k - hash(i * 7.7)) * 6), q = hash(i * 4.7) * 3; cc.save(); cc.translate(x, y); cc.rotate(q); cc.fillStyle = i % 3 ? 'rgba(214,206,182,0.8)' : 'rgba(190,164,112,0.85)'; cc.fillRect(-s, -s * 0.7, s * 2, s * 1.4); cc.fillStyle = 'rgba(70,60,46,0.55)'; cc.fillRect(-s, s * 0.3, s * 2, s * 0.4); cc.restore(); } });
  }

  /* ══════════ 恐龍、猛獁象 ══════════ */
  const DG = '#76805a', DU = '#8f9068';
  function sauropod(key, down, ph) {
    const s = Math.sin(ph || 0), B = [], leg = (x, off, z, col, r) => { if (down) { B.push([x, -9, r * 1.1, x + 10, -4, r * 0.8, z, col], [x + 10, -4, r * 0.8, x + 19, -3, r * 0.6, z, col]); return; } const a = Math.sin((ph || 0) + off), li = Math.max(0, Math.cos((ph || 0) + off)) * 2.4, kx = x + a * 2.6 + 1, fx = x + a * 5.4; B.push([x, -27, r * 1.5, kx, -15 - li * 0.6, r * 0.95, z, col], [kx, -15 - li * 0.6, r * 0.95, fx, -4 - li, r * 0.78, z, col], [fx, -4 - li, r * 0.82, fx + 1, -2.4 - li, r * 0.95, z, col]); };
    const y = down ? 17 : 0; leg(-16, 0, -6, DG, 4.4); leg(15, Math.PI, -6, DG, 3.9);
    B.push([-15, -32 + y, 9.6, 2, -31 + y, 12.4, 0, DG], [2, -31 + y, 12.4, 15, -33 + y, 10, 0, DG], [-15, -32 + y, 9.6, -27, -31.5 + y, 6.2, 0, DG]);
    if (down) B.push([15, -16, 9, 30, -8, 5, 0, DG], [30, -8, 5, 46, -4, 3.2, 0, DG], [46, -4, 3.2, 58, -3, 2.4, 0, DG], [58, -3.2, 2.7, 65, -2.2, 1.7, 0, DU], [-27, -14, 6, -44, -5, 3.6, 0, DG], [-44, -5, 3.6, -64, -2, 1.7, 0, DG], [-64, -2, 1.7, -84, -1.4, 0.7, 0, DG]);
    else { const n = s * 0.9; B.push([15, -34, 9.4, 25, -42, 5.6, 0, DG], [25, -42, 5.6, 36, -53, 3.9, 0, DG], [36, -53, 3.9, 46, -64 + n, 3, 0, DG], [46, -64 + n, 3, 51, -68 + n, 2.6, 0, DG], [51, -68.4 + n, 3, 58, -66.4 + n, 1.9, 0, DU], [-27, -31.5, 6.2, -42, -28, 3.9, 0, DG], [-42, -28, 3.9, -58, -23 + s, 2.3, 0, DG], [-58, -23 + s, 2.3, -74, -19 + s * 2, 1.2, 0, DG], [-74, -19 + s * 2, 1.2, -88, -18 + s * 3, 0.6, 0, DG]); }
    leg(-14, Math.PI * 0.75, 5, DU, 4.7); leg(17, Math.PI * 1.75, 5, DU, 4);
    return A.creature(key, B, { x0: -92, y0: -76, w: 164, h: 80, sc: 3, soft: 5, after: c => { const n = s * 0.9; c.fillStyle = '#1d1a14'; c.beginPath(); if (down) c.arc(59.5, -4.2, 0.55, 0, 7); else c.arc(52.6, -69.3 + n, 0.62, 0, 7); c.fill(); } });
  }
  const MF = '#7a5233', MD = '#5d3d27', ML = '#8d6440';
  function tusk(c, pts, w, col, dk) { const f = b => { const n = 1 - b; return [0, 1].map(m => n * n * n * pts[0][m] + 3 * n * n * b * pts[1][m] + 3 * n * b * b * pts[2][m] + b * b * b * pts[3][m]); }; c.lineCap = 'round'; for (const [q, k, o] of [[dk, 1.35, 0.25], [col, 1, 0]]) { c.strokeStyle = q; for (let i = 0; i < 14; i++) { const p = f(i / 14), n = f((i + 1) / 14); c.lineWidth = w * k * (1.08 - i * 0.055); c.beginPath(); c.moveTo(p[0], p[1] + o); c.lineTo(n[0], n[1] + o); c.stroke(); } } }
  function mammoth(key, down, ph) {
    const B = [], hair = [], leg = (x, off, z, col, r) => { if (down) { B.push([x, -9, r, x + 12, -4, r * 0.8, z, col], [x + 12, -4, r * 0.8, x + 19, -3.6, r * 0.75, z, col]); return; } const a = Math.sin((ph || 0) + off), li = Math.max(0, Math.cos((ph || 0) + off)) * 2.2, fx = x + a * 4.6; B.push([x, -24, r * 1.35, x + a * 2, -13 - li * 0.5, r, z, col], [x + a * 2, -13 - li * 0.5, r, fx, -4 - li, r * 0.86, z, col], [fx, -4 - li, r * 0.9, fx + 1, -2.8 - li, r * 0.95, z, col]); };
    const y = down ? 20 : 0; leg(-16, 0, -7, MD, 4.6); leg(14, Math.PI, -7, MD, 4.8);
    B.push([-17, -34 + y, 11.5, 0, -37 + y, 13.4, 0, MF], [0, -37 + y, 13.4, 12, -43 + y, 14, 0, MF], [-24, -32 + y, 7, -17, -30 + y, 10, 0, MF], [-29, -36 + y, 1.6, -31, -26 + y, 1, 0, MD]);
    if (down) B.push([14, -20, 11, 28, -12, 9, 2, MF], [28, -16, 8, 30, -18, 6, 2, ML], [34, -8, 4.4, 44, -4, 3, 2, MF], [44, -4, 3, 56, -2.6, 1.7, 2, MF]);
    else B.push([14, -46, 11, 27, -47, 9.6, 2, MF], [26, -52, 8, 27, -56, 6.4, 2, ML], [30, -45, 7.4, 35, -40, 5.6, 2, MF], [35, -40, 5, 38, -28, 3.8, 2, MF], [38, -28, 3.8, 39, -15, 2.7, 2, MF], [39, -15, 2.7, 43, -8 + Math.sin(ph || 0), 1.8, 2, MF]);
    leg(-14, Math.PI * 0.75, 6, MF, 5); leg(15, Math.PI * 1.75, 6, MF, 5.2); if (!down) B.push([20, -48, 3.6, 18.6, -43, 2.6, 9.6, MD]);
    return A.creature(key, B, { x0: -36, y0: -66, w: 104, h: 70, sc: 3.4, soft: 4, fur: 1, after: c => { c.lineCap = 'round';
      for (let i = 0; i < 230; i++) { const u = hash(i * 1.7), x = lerp(-25, 24, u), yb = down ? -5 : -22 + 2 * Math.sin(u * 7), l = 5 + 5 * hash(i * 2.9); c.strokeStyle = tone([MF, MD, ML][i % 3], -0.25 + 0.3 * hash(i * 5.1), 0.8); c.lineWidth = 0.55; c.beginPath(); c.moveTo(x, yb - 4 - 5 * hash(i * 3.3)); c.quadraticCurveTo(x - 0.6, yb, x - 1.6, Math.min(-1, yb - 3 + l)); c.stroke(); }
      if (down) { tusk(c, [[36, -9], [46, -3], [56, -4], [58, -14]], 2.1, '#efe4c8', '#8f7c58'); c.fillStyle = '#1b1510'; c.beginPath(); c.arc(32.6, -14, 0.7, 0, 7); c.fill(); }
      else { tusk(c, [[34.5, -37], [40, -20], [55, -18], [55, -36]], 2.3, '#f0e6cc', '#8f7c58'); c.fillStyle = '#1b1510'; c.beginPath(); c.arc(31.4, -47.6, 0.75, 0, 7); c.fill(); } } });
  }
  function put(c, S, x, y, k, fl) { c.save(); c.translate(x, y); if (fl) c.scale(-1, 1); if (k) c.scale(k, k); c.drawImage(S.cv, S.x0, S.y0, S.w, S.h); c.restore(); }
  const POSE = 8, dinoW = i => sauropod('dW' + i, false, i / POSE * Math.PI * 2), mamW = i => mammoth('mW' + i, false, i / POSE * Math.PI * 2);

  /* 骨頭：兩端膨大的長骨 */
  function bone(c, x0, y0, x1, y1, w, P) { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; for (const [o, col] of [[0.55, P[0]], [0, P[1]]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w + o * 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); for (const [x, y] of [[x0, y0], [x1, y1]]) for (const s of [-1, 1]) { c.beginPath(); c.arc(x + nx * w * 0.42 * s, y + ny * w * 0.42 * s, w * 0.62 + o * 0.7, 0, 7); c.fill(); } } c.strokeStyle = P[2]; c.lineWidth = w * 0.3; c.beginPath(); c.moveTo(x0 + nx * -w * 0.2, y0 - ny * w * 0.2); c.lineTo(x1 + nx * -w * 0.2, y1 - ny * w * 0.2); c.stroke(); }
  /* 脊椎：沿著曲線一節一節 */
  function spine(c, pts, n, w0, w1, P, up) { const N = pts.length - 1, at = u => { const q = clamp(u * N, 0, N - 1e-4), i = Math.floor(q), f = q - i, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(N, i + 2)]; return [0, 1].map(m => 0.5 * (2 * b[m] + (d[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * f * f + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * f * f * f)); };
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = at(u), q = at(u + 0.004), a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = lerp(w0, w1, u) * (up && u > up[0] && u < up[1] ? 1.25 : 1), l = Math.hypot(at((i + 1) / n)[0] - at(i / n)[0], at((i + 1) / n)[1] - at(i / n)[1]) * 0.8; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.fillStyle = P[0]; c.fillRect(-l / 2 - 0.3, -w * 1.35, l * 0.5, w * 1.2); c.fillRect(-l / 2 - 0.35, -w * 0.62, l + 0.7, w * 1.3); c.fillStyle = P[1]; c.fillRect(-l / 2, -w * 0.5, l, w); c.fillRect(-l * 0.36, -w * 1.2, l * 0.26, w * 0.8); c.fillStyle = P[2]; c.fillRect(-l / 2, -w * 0.5, l, w * 0.28); c.restore(); } return at; }
  const PAL = k => k ? ['#2e221a', '#6f533c', '#8c6d50'] : ['#54402a', '#efe4c8', '#fdf7e6'];
  /* 恐龍骨骼：側躺、脖子往後彎（化石很常見的姿勢） */
  const dinoSk = k => layer('dSk' + k, c => { const P = PAL(k); c.scale(4, 4); c.translate(72, 32);
    bone(c, -14, -11, -23, -4, 1.9, P); bone(c, -23, -4, -14, 0, 1.5, P); bone(c, 17, -11, 9, -3.4, 1.6, P); bone(c, 9, -3.4, 17, 0, 1.3, P);
    const at = spine(c, [[-68, -2], [-50, -5], [-32, -10], [-14, -14], [2, -16], [17, -15], [30, -12], [42, -11], [51, -16], [54, -23]], 62, 0.7, 1.5, P, [0.3, 0.6]);
    for (let i = 0; i < 11; i++) { const p = at(0.36 + i * 0.0185), l = 12.5 * Math.sin(Math.PI * (0.22 + i * 0.062)); for (const [q, w] of [[P[0], 1.5], [P[1], 0.85]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1] + 0.6); c.bezierCurveTo(p[0] + 3.2, p[1] + l * 0.35, p[0] + 2.4, p[1] + l * 0.8, p[0] - 1.6, p[1] + l); c.stroke(); } }
    c.fillStyle = P[0]; c.beginPath(); c.ellipse(-15, -12.4, 6.4, 3.4, -0.25, 0, 7); c.fill(); c.fillStyle = P[1]; c.beginPath(); c.ellipse(-15, -12.6, 5.7, 2.7, -0.25, 0, 7); c.fill(); c.fillStyle = P[0]; c.beginPath(); c.arc(-14.4, -11.6, 1.1, 0, 7); c.fill();
    c.save(); c.translate(17, -11); c.rotate(-0.9); c.fillStyle = P[0]; c.fillRect(-1.6, -1.7, 9.4, 3.4); c.fillStyle = P[1]; c.fillRect(-1, -1.1, 8.2, 2.2); c.restore();
    bone(c, -13, -11, -5, -3.6, 2, P); bone(c, -5, -3.6, -9, 1.6, 1.5, P); bone(c, 18, -10, 25, -3.8, 1.7, P); bone(c, 25, -3.8, 21, 1.4, 1.3, P);
    for (const [x, y, a] of [[-9, 2, 2.6], [21, 2, 2.7], [-14, 0.6, 0.2], [17, 0.6, 0.2]]) for (let i = -1; i <= 1; i++) { c.strokeStyle = P[1]; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + i * 0.35) * 4, y + Math.sin(a + i * 0.35) * 2.4); c.stroke(); }
    c.save(); c.translate(54, -24); c.rotate(2.75); c.fillStyle = P[0]; c.beginPath(); c.moveTo(-3, -3); c.quadraticCurveTo(3, -4.6, 9, -0.6); c.lineTo(8.6, 1.6); c.lineTo(-2, 2.8); c.closePath(); c.fill(); c.fillStyle = P[1]; c.beginPath(); c.moveTo(-2.4, -2.4); c.quadraticCurveTo(3, -3.9, 8.2, -0.4); c.lineTo(7.9, 0.5); c.lineTo(-1.6, 1.4); c.closePath(); c.fill(); c.fillStyle = P[0]; c.beginPath(); c.arc(1, -1.2, 0.95, 0, 7); c.arc(4.4, -0.9, 0.6, 0, 7); c.fill(); c.restore();
  }, 560, 152);
  /* 猛獁象骨骼：側躺，頭骨高、一對大彎牙（頭朝左，和活著時一樣） */
  const mamSk = k => layer('mSk' + k, c => { const P = PAL(k); c.scale(4, 4); c.translate(50, 38); c.scale(-1, 1); 
    bone(c, -22, -17, -26, -6, 2.6, P); bone(c, -26, -6, -18, 0, 2, P); bone(c, 6, -15, 1, -5, 2.4, P); bone(c, 1, -5, 9, 0, 1.9, P);
    const at = spine(c, [[-38, -6], [-32, -13], [-23, -21], [-8, -25], [6, -28], [14, -25], [20, -21]], 32, 0.8, 2, P, [0.35, 0.8]);
    for (let i = 0; i < 11; i++) { const p = at(0.4 + i * 0.038), l = 18 * Math.sin(Math.PI * (0.3 + i * 0.045)); for (const [q, w] of [[P[0], 1.8], [P[1], 1.05]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1] + 1); c.bezierCurveTo(p[0] - 3.4, p[1] + l * 0.3, p[0] - 3.4, p[1] + l * 0.8, p[0] + 0.8, p[1] + l); c.stroke(); } }
    c.fillStyle = P[0]; c.beginPath(); c.ellipse(-23, -19, 7.4, 4.8, -0.7, 0, 7); c.fill(); c.fillStyle = P[1]; c.beginPath(); c.ellipse(-23, -19.2, 6.6, 4, -0.7, 0, 7); c.fill(); c.fillStyle = P[0]; c.beginPath(); c.arc(-22, -17, 1.4, 0, 7); c.fill();
    c.fillStyle = P[0]; c.beginPath(); c.moveTo(4, -28); c.lineTo(13, -25); c.lineTo(9, -14); c.closePath(); c.fill(); c.fillStyle = P[1]; c.beginPath(); c.moveTo(5, -27.2); c.lineTo(12, -24.7); c.lineTo(9, -15.4); c.closePath(); c.fill();
    bone(c, -21, -17, -13, -7, 2.8, P); bone(c, -13, -7, -16, 1, 2.1, P); bone(c, 9, -15, 14, -6, 2.5, P); bone(c, 14, -6, 12, 1.4, 2, P);
    for (const [x, y] of [[-16, 1.6], [12, 2], [-18, 0.6], [9, 0.6]]) for (let i = 0; i < 3; i++) { c.fillStyle = P[0]; c.fillRect(x - 1.8 + i * 1.7, y - 0.6, 1.9, 2.4); c.fillStyle = P[1]; c.fillRect(x - 1.6 + i * 1.7, y - 0.4, 1.4, 1.9); }
    const sk = o => { c.beginPath(); c.moveTo(19 - o, -21); c.quadraticCurveTo(18 - o, -33 - o, 27, -33 - o); c.quadraticCurveTo(32 + o, -31, 31 + o, -23); c.lineTo(35 + o, -13 + o); c.lineTo(30, -11.6 + o); c.quadraticCurveTo(26, -13 + o, 24, -15 + o); c.closePath(); };
    sk(0.7); c.fillStyle = P[0]; c.fill(); sk(0); c.fillStyle = P[1]; c.fill(); c.fillStyle = P[0]; c.beginPath(); c.ellipse(28.6, -20.6, 1.7, 1.9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(30, -27, 1.1, 1.8, 0.2, 0, 7); c.fill();
    c.fillStyle = P[0]; c.beginPath(); c.moveTo(22, -14); c.quadraticCurveTo(21, -7, 31, -7.4); c.lineTo(31, -9.8); c.quadraticCurveTo(26, -10, 26, -13); c.closePath(); c.fill(); c.fillStyle = P[1]; c.beginPath(); c.moveTo(22.8, -13.4); c.quadraticCurveTo(22, -8, 30.4, -8); c.lineTo(30.4, -9.4); c.quadraticCurveTo(25.4, -9.6, 25.2, -13); c.closePath(); c.fill();
    tusk(c, [[33, -13], [36, -1], [47, -1], [46, -15]], 2.4, k ? '#93785a' : '#f7eed6', P[0]);
  }, 400, 166);

  /* ══════════ 遠景：整個剖面 ══════════ */
  const strip = () => A.strata('fossil', [{ z0: 560, z1: 330, kind: 'sh', col: COL.pc }, { z0: 330, z1: 280, kind: 'sh', col: COL.pz }, { z0: 280, z1: 225, kind: 'ss', col: COL.mz }, { z0: 225, z1: 168, kind: 'md', col: COL.cz }], { w: W, zTop: 168, zBot: 560, wob });
  const rock = () => layer('rock', c => { c.drawImage(strip().cv, 0, 168); [[112, 366, 30, 22], [168, 372, 20, 15], [760, 372, 30, 22], [884, 368, 26, 19]].forEach(q => stroma(c, ...q)); [[60, 300], [252, 312], [690, 304], [812, 314], [900, 298], [352, 306]].forEach(([x, y], i) => A.shell(c, x, y, 4.4, i * 1.3)); let g = c.createLinearGradient(0, 250, 0, 520); g.addColorStop(0, 'rgba(26,18,16,0)'); g.addColorStop(1, 'rgba(26,18,16,0.34)'); c.fillStyle = g; c.fillRect(0, 168, W, H); });
  /* 陸地的遠景：中生代（針葉樹、蘇鐵、河）／新生代（雪山、寒冷的草原） */
  const land = kd => layer('land' + kd, c => { const ice = kd === 1, r = hash;
    if (ice) { /* 雪山：山脊往下分岔，向光面亮、背光面偏藍，下面露出岩石 */
      const im = c.createImageData(W, HZ + 24), n = (x, k, q) => A.noise(x + 700, 40, k, 40, 4096, 80, q), top = x => HZ + 6 - 66 * Math.pow(1 - Math.min(1, Math.abs(n(x, 150, 3)) * 2.2), 1.5) * (0.65 + n(x, 260, 9)) - 13 * (1 - Math.abs(n(x, 34, 5)) * 3) - n(x, 9, 7) * 6;
      for (let x = 0; x < W; x++) { const y0 = top(x); for (let y = Math.max(0, Math.floor(y0)); y < HZ + 24; y++) { const d = y - y0, q = A.noise(x + d * 0.5, d * 0.7, 26, 60, 960, 960, 13) + A.noise(x - d * 0.4, d, 11, 24, 960, 960, 15) * 0.6, q2 = A.noise(x + 3 + d * 0.5, d * 0.7, 26, 60, 960, 960, 13) + A.noise(x + 3 - d * 0.4, d, 11, 24, 960, 960, 15) * 0.6, l = smooth(-0.09, 0.09, q2 - q), rk = smooth(18, 44, d + q * 46) * 0.85, k = (y * W + x) * 4, fog = smooth(HZ - 30, HZ + 14, y) * 0.55;
        for (let m = 0; m < 3; m++) im.data[k + m] = lerp(lerp(lerp([158, 180, 206][m], [246, 249, 252][m], l), lerp([92, 104, 118][m], [142, 146, 146][m], l), rk), [186, 206, 212][m], fog); im.data[k + 3] = 255 * Math.min(1, y + 1 - y0); } }
      c.putImageData(im, 0, 0); A.hills(c, 0, W, HZ + 16, 20, '#8ba18f', 2.2); }
    else { A.hills(c, 0, W, HZ + 10, 50, '#8fb2b8', 0.7); A.hills(c, 0, W, HZ + 14, 32, '#6f9a86', 3.1); }
    let g = c.createLinearGradient(0, HZ, 0, 290); (ice ? ['#a3b08c', '#b9b683', '#a59d63'] : ['#7fa276', '#829b58', '#8f9a56']).forEach((q, i) => g.addColorStop(i / 2, q)); A.path(c, 0, W, x => HZ + 8 + 2 * Math.sin(x * 0.013), H); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 2600; i++) { const p = Math.pow(r(i * 1.9), 1.4), y = HZ + 9 + p * 150; c.fillStyle = r(i * 3.3) < 0.55 ? 'rgba(54,70,34,0.22)' : ice ? 'rgba(250,244,206,0.26)' : 'rgba(206,214,132,0.24)'; c.fillRect(r(i * 2.7) * W, y, 3 + 14 * p * r(i * 5.7), 0.7 + 1.8 * p); }
    /* 遠遠流過來的河 */ g = c.createLinearGradient(0, HZ, 0, 270); g.addColorStop(0, '#cfe4ea'); g.addColorStop(1, '#5e9db4'); c.fillStyle = g; const cx = y => 520 + 90 * Math.sin((y - HZ) * 0.045 + (ice ? 2 : 0.4)), hw = y => 2 + Math.pow((y - HZ) / 14, 1.75); c.beginPath(); for (let y = HZ + 9; y < 300; y += 3) c.lineTo(cx(y) - hw(y), y); for (let y = 299; y >= HZ + 9; y -= 3) c.lineTo(cx(y) + hw(y), y); c.fill(); c.restore();
    const Q = []; for (let i = 0; i < (ice ? 60 : 170); i++) { const p = Math.pow(r(i * 4.3 + kd), 1.8), y = HZ + 9 + p * 92, x = r(i * 7.9) * W; if (Math.abs(x - cx(y)) < hw(y) + 6 + 14 * p) continue; Q.push([y, x, p, i]); }
    Q.sort((a, b) => a[0] - b[0]).forEach(([y, x, p, i]) => { const s = 0.16 + p * 0.84; c.fillStyle = 'rgba(30,42,26,0.3)'; c.beginPath(); c.ellipse(x + 5 * s, y, 11 * s, 2.4 * s, 0, 0, 7); c.fill();
      if (ice) { for (let j = 0; j < 9; j++) { c.strokeStyle = tone('#a39a58', (j % 3) * 0.16 - 0.24); c.lineWidth = 1.2 * s + 0.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (j - 4) * 1.2 * s, y - 9 * s, x + (j - 4) * 3 * s, y - (13 - Math.abs(j - 4)) * s); c.stroke(); } return; }
      if (i % 3) { const h = (46 + 26 * r(i * 2.2)) * s; c.strokeStyle = '#4c3a2a'; c.lineWidth = Math.max(0.7, 3.2 * s); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * 0.8); c.stroke(); for (let j = 0; j < 7; j++) { const u = j / 6, w = (13 * (1 - u) + 2.5) * s, yy = y - h * (0.28 + 0.7 * u); c.fillStyle = tone('#3d6544', -0.22 + 0.06 * j + 0.1 * r(i + j)); c.beginPath(); c.moveTo(x, yy - 9 * s); c.quadraticCurveTo(x + w * 0.5, yy - s, x + w, yy + 3 * s); c.quadraticCurveTo(x, yy + 1.2 * s, x - w, yy + 3 * s); c.quadraticCurveTo(x - w * 0.5, yy - s, x, yy - 9 * s); c.fill(); } }
      else { c.fillStyle = '#5b4732'; c.fillRect(x - 2.4 * s, y - 9 * s, 4.8 * s, 9 * s); for (let j = 0; j < 9; j++) { const a = -2.9 + j * 0.33; c.strokeStyle = tone('#5d8a45', (j % 2) * 0.2 - 0.12); c.lineWidth = 1.8 * s + 0.3; c.beginPath(); c.moveTo(x, y - 9 * s); c.quadraticCurveTo(x + Math.cos(a) * 9 * s, y - 13 * s + Math.sin(a) * 10 * s, x + Math.cos(a) * 17 * s, y - 9 * s + Math.sin(a) * 7 * s); c.stroke(); } } });
  }, W, 330);
  const cut = (L, x) => { const q = L.cut; if (q <= 0) return -1e9; const d = x - FS.XV, v = lerp(170, 350, q) - FS.KV * Math.abs(d); return v + 1.6 * Math.sin(x * 0.31) + 1.1 * Math.sin(x * 0.73 + 1); };
  const topY = L => { let v = null; fsTops(L).forEach(y => { if (y !== null) v = y; }); return v; };
  const surfF = L => { const Y = topY(L); return x => Math.max(Y + wob(x), cut(L, x)); };
  /* 河谷往遠方延伸：一段一段往後縮小，兩邊的岩壁看得到同樣的岩層 */
  function canyon(c, L) {
    const yb = lerp(170, 350, L.cut), VY = 146, done = L.cut >= 1, q = done ? 1 : 3, X0 = 350, w = 300 / q, h = Math.ceil((yb - VY) / q) + 1, D0 = yb - VY;
    const make = () => { const S = done || !CV ? A.canvas(w, 210 / q + 1) : CV, k = S.getContext('2d'), im = k.createImageData(S.width, S.height), D = im.data, B = [[330, 118, 113, 102], [280, 146, 162, 140], [225, 222, 184, 118], [0, 184, 142, 110]]; if (!done) CV = S;
      const surf = (px, py) => { let dx = px - FS.XV, s = (Math.abs(dx) * FS.KV + py - VY) / D0, d = dx; for (let i = 0; i < 9; i++) { const z = 1 / clamp(s, 0.15, 1) - 1; d = dx - 34 * Math.sin(z * 0.9) * (1 - 1 / (1 + z)); s = lerp(s, (Math.abs(d) * FS.KV + py - VY) / D0, 0.6); } return [s, d]; };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const px = X0 + i * q, py = VY + j * q, [s, d] = surf(px, py); if (s <= 0.15 || s > 1.03) continue; const y = VY + (py - VY) / s, z = 1 / s - 1; if (y < 176) continue; const Z = z * 190, o = (j * S.width + i) * 4, fog = 1 - 1 / (1 + z * 0.4); let C, v;
        if (y > yb - 9) { C = [104, 172, 196]; v = 0.95 + A.noise(px * 3, Z, 14, 5, 4096, 4096, 21) * 0.5; }
        else { C = B.find(b => y > b[0]).slice(1); const f = Z + (y - 200) * 0.35 + A.noise(Z, y, 46, 30, 4096, 4096, 29) * 34, r1 = A.noise(f, y, 40, 60, 4096, 4096, 23), r2 = A.noise(f + 6, y, 40, 60, 4096, 4096, 23), b1 = A.noise(f, y, 13, 17, 4096, 4096, 25), b2 = A.noise(f + 3, y, 13, 17, 4096, 4096, 25), lm = A.noise(Z, y, 300, 5, 4096, 4096, 27), g = hash(i * 1.7 + j * 71.3) - 0.5; v = (d < 0 ? 0.62 : 0.92) + clamp((r2 - r1) * 1.1 + (b2 - b1) * 0.6, -0.2, 0.2) * (d < 0 ? 1 : -1) + lm * 0.16 + g * 0.1 - 0.2 * smooth(yb - 45, yb - 9, y); for (const e of [330, 280, 225]) if (Math.abs(y - e) < 1.6) v *= 0.72; }
        for (let m = 0; m < 3; m++) D[o + m] = clamp(lerp(C[m] * v, [178, 200, 208][m], fog), 0, 250); D[o + 3] = 255 * smooth(0.15, 0.3, s); }
      k.putImageData(im, 0, 0); return S; };
    const S = done ? cached('fsCanyon', make) : make(); c.drawImage(S, X0, VY, S.width * q, S.height * q);
  }
  let CV = null;
  function far(c, L, t) {
    const f2 = L.f2, SL = fsSL(L), f = surfF(L), Y = topY(L), sky = A.sky(W, 330, HZ), dry = smooth(0.3, 0.38, f2), ice = smooth(0.6, 0.68, f2);
    c.drawImage(sky, 0, 0); 
    if (dry > 0) { if (ice < 1) { c.globalAlpha = dry * (1 - smooth(0.6, 1, ice)); c.drawImage(land(0), 0, 0); } if (ice > 0) { c.globalAlpha = ice; c.drawImage(land(1), 0, 0); } c.globalAlpha = 1; }
    if (SL < 330) A.sea(c, 0, W, SL, f, 320);
    const col = Y > 279 ? COL.pz : Y > 224 ? COL.mz : COL.cz, back = A.topFace(c, 0, W, x => Y + wob(x), 20, () => col, 4);
    if (SL < 300) { c.save(); c.globalAlpha = 0.5 * (1 - dry); A.path(c, 0, W, x => back(x) - 2); for (let x = W; x >= 0; x -= 4) c.lineTo(x, f(x)); c.closePath(); c.fillStyle = '#1c6a88'; c.fill(); c.restore(); }
    if (L.cut > 0) canyon(c, L);
    c.save(); A.path(c, 0, W, f, H, 3); c.clip(); c.drawImage(rock(), 0, 0);
    /* 岩層裡的化石 */
    A.trilobite(c, TX, 321, 54, { kind: 'stone', yaw: YAW, pitch: PIT, shadow: 0.35 });
    if (f2 >= 0.2) A.ammonite(c, AMM[0], AMM[1], AMM[2], { kind: 'live', to: 'stone', k: seg(f2, 0.3, 0.62), a: -0.5 });
    const sk = (pic, P, x0, y0, w, h, a, k) => { if (a <= 0) return; c.globalAlpha = a; if (k < 1) c.drawImage(pic(0), P[0] + x0, P[1] + y0, w, h); c.globalAlpha = a * k; if (k > 0) c.drawImage(pic(1), P[0] + x0, P[1] + y0, w, h); c.globalAlpha = 1; };
    sk(dinoSk, DINO, -72, -32, 140, 38, seg(f2, 0.54, 0.6), seg(f2, 0.66, 0.95)); sk(mamSk, MAM, -50, -38, 100, 41.5, seg(f2, 0.84, 0.91), seg(f2, 0.93, 1) * 0.55 + 0.45 * smooth(0, 0.3, L.cut));
    c.restore();
    A.path(c, 0, W, x => f(x) + 2, undefined, 3); c.strokeStyle = 'rgba(40,26,18,0.32)'; c.lineWidth = 3; c.stroke(); A.path(c, 0, W, f, undefined, 3); c.strokeStyle = 'rgba(255,246,222,0.7)'; c.lineWidth = 1.2; c.stroke();
    if (SL < 330) A.seaLive(c, 0, W, SL, f, t);
    /* 陸地上的草和樹（河谷切開的地方沒有） */
    const veg = L.cut > 0 ? smooth(0, 0.35, L.cut) : 0; if (veg > 0) { const hw = (lerp(170, 350, L.cut) - Y) / FS.KV + 4, g = x => Y + wob(x); if (hw > 6) { A.land(c, 0, FS.XV - hw, g, back, veg); A.land(c, FS.XV + hw, W, g, back, veg); } else A.land(c, 0, W, g, back, veg); }
    if (L.cut > 0.03) { const yb = lerp(170, 350, L.cut), hw = 9 / FS.KV + 5; c.fillStyle = '#5aa6c4'; c.beginPath(); c.moveTo(FS.XV - hw, yb - 9); c.lineTo(FS.XV + hw, yb - 9); c.lineTo(FS.XV + 2, yb + 1); c.lineTo(FS.XV - 2, yb + 1); c.fill(); c.strokeStyle = 'rgba(240,250,255,0.9)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 5; i++) { const x = FS.XV - hw + 2 + ((i * 5.1 + t * 14) % (hw * 2 - 6)); c.moveTo(x, yb - 8 + (i % 3)); c.lineTo(x + 4, yb - 8 + (i % 3)); } c.stroke(); }
    /* 剛切下來的碎石 */
    if (L.cut > 0 && L.cut < 1) for (let i = 0; i < 50; i++) { const sd = i % 2 ? 1 : -1, yb = lerp(170, 350, L.cut), u = (hash(i * 1.7) + t * 0.6) % 1, y = lerp(Y, yb - 6, u); c.fillStyle = tone([COL.cz, COL.mz, COL.pz][i % 3], -0.1 + 0.3 * hash(i)); c.fillRect(FS.XV + sd * ((yb - y) / FS.KV - 3 - 3 * Math.abs(Math.sin(t * 7 + i))), y, 2.6, 2.2); }

    /* 沉積中的泥沙 */
    if (f2 > 0.19 && f2 < 0.31) A.sediment(c, 0, W, SL, f, t, COL.mz, 340, Math.min(1, (f2 - 0.19) * 40, (0.31 - f2) * 40));
    /* 活的菊石：游過來 → 死後沉到海底 */
    if (f2 > 0 && f2 < 0.2) { const s = seg(f2, 0, 0.12), k = seg(f2, 0.12, 0.2); A.ammonite(c, lerp(300, AMM[0], s), lerp(206, AMM[1], k * k) + Math.sin(t * 1.6) * 3 * (1 - k), AMM[2], { kind: 'live', arms: 1 - seg(f2, 0.17, 0.2), t: k > 0 ? 0 : t, a: lerp(0, -0.5, k) }); }
    const shadow = (x, y, w) => { c.fillStyle = 'rgba(34,30,20,0.32)'; c.beginPath(); c.ellipse(x, y, w, 3.4, 0, 0, 7); c.fill(); };
    /* 恐龍：走到河邊 → 倒下 → 洪水帶來泥沙 */
    if (f2 >= 0.38 && f2 < 0.6) { const x = lerp(230, DINO[0], seg(f2, 0.38, 0.46)), d = seg(f2, 0.465, 0.495), g = f(x) + 1, a = seg(f2, 0.38, 0.4) * (1 - seg(f2, 0.55, 0.6)), i = f2 < 0.46 ? Math.floor((f2 - 0.38) / 0.08 * 3 * POSE) % POSE : 0; c.save(); c.globalAlpha = a; shadow(x - 4, g, 40); if (d < 1) { c.globalAlpha = a * (1 - smooth(0.5, 1, d)); put(c, dinoW(i), x, g + d * 12, 1); } if (d > 0) { c.globalAlpha = a * smooth(0.3, 0.8, d); put(c, sauropod('dDown', true), x, 251, 1); } c.restore(); }
    if (f2 >= 0.62 && f2 < 0.89) { const x = lerp(850, MAM[0], seg(f2, 0.62, 0.72)), d = seg(f2, 0.725, 0.755), g = f(x) + 1, a = seg(f2, 0.62, 0.64) * (1 - seg(f2, 0.84, 0.89)), i = f2 < 0.72 ? Math.floor((f2 - 0.62) / 0.1 * 4 * POSE) % POSE : 0; c.save(); c.globalAlpha = a; shadow(x, Math.max(g, 225), 32); if (d < 1) { c.globalAlpha = a * (1 - smooth(0.5, 1, d)); put(c, mamW(i), x, g + d * 14, 1, true); } if (d > 0) { c.globalAlpha = a * smooth(0.3, 0.8, d); put(c, mammoth('mDown', true), x, 226, 1, true); } c.restore(); }
    /* 洪水：混濁的泥水漫過來 */
    const fl = Math.max(Math.sin(Math.PI * seg(f2, 0.49, 0.64)), Math.sin(Math.PI * seg(f2, 0.76, 1))); if (fl > 0.01 && f2 < 1) { c.save(); const h = x => f(x) - 17 * fl - 2.2 * Math.sin(x * 0.035 - t * 3) - 1.3 * Math.sin(x * 0.09 - t * 5); A.path(c, 0, W, h, undefined, 6); for (let x = W; x >= 0; x -= 6) c.lineTo(x, f(x) + 1); c.closePath(); c.globalAlpha = Math.min(1, fl * 2) * 0.8; const g = c.createLinearGradient(0, Y - 22, 0, Y); g.addColorStop(0, '#c2aa80'); g.addColorStop(1, '#94764e'); c.fillStyle = g; c.fill(); c.clip(); for (let i = 0; i < 110; i++) { const x = (hash(i * 1.3) * W + t * (80 + 70 * hash(i))) % W; c.fillStyle = i % 2 ? 'rgba(244,228,192,0.75)' : 'rgba(84,60,36,0.6)'; c.fillRect(x, f(x) - 15 * fl * hash(i * 3.1) - 1, 2 + 9 * hash(i * 2.2), 1.5); } c.restore(); }
  }

  /* ══════════ 字、框 ══════════ */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lead(c, x0, y0, x1, y1, col) { c.save(); c.strokeStyle = 'rgba(22,30,28,0.75)'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.stroke(); c.restore(); }
  /* 地質年代的兩條時間軸（年代、比例同原檔；下面那條拉到一樣寬，字才放得下 22px） */
  function timeBar(c, L) {
    const X = ma => 40 + 880 * (4600 - ma) / 4600, Z = ma => 40 + 880 * (539 - ma) / 539, P = { plate: false }, y1 = 14, h = 30, y2 = 92, INK = '#1f1a12', DIM = '#dbe5df';
    c.fillStyle = 'rgba(14,31,28,0.93)'; rr(c, 22, 6, 916, 154, 10); c.fill();
    c.fillStyle = 'rgba(255,240,200,0.13)'; c.beginPath(); c.moveTo(X(539), y1 + h); c.lineTo(920, y1 + h); c.lineTo(920, y2); c.lineTo(40, y2); c.closePath(); c.fill();
    const col = ['#a39d8b', '#a3b29c', COL.mz, '#c79c7c']; FS.ERA.forEach(([, , ma], i) => { const end = i < 3 ? FS.ERA[i + 1][2] : 0; c.fillStyle = col[i]; c.fillRect(X(ma), y1, X(end) - X(ma), h); if (i) c.fillRect(Z(ma), y2, Z(end) - Z(ma), h); });
    c.strokeStyle = WHT; c.lineWidth = 1.5; c.strokeRect(40, y1, 880, h); c.strokeRect(40, y2, 880, h); c.save(); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(246,243,234,0.75)'; c.beginPath(); c.moveTo(X(539), y1 + h); c.lineTo(40, y2); c.moveTo(920, y1 + h); c.lineTo(920, y2); c.stroke(); c.restore();
    A.label(c, tr('前寒武紀（約占地球歷史的 88%）', 'Precambrian (about 88% of Earth\'s history)'), 428, y1 + 23, INK, 'center', P);
    [['古生代', 'Paleozoic', 539, 252], ['中生代', 'Mesozoic', 252, 66], ['新生代', 'Cenozoic', 66, 0]].forEach(([z, e, a, b]) => A.label(c, tr(z, e), (Z(a) + Z(b)) / 2, y2 + 23, INK, 'center', P));
    A.label(c, tr('46 億年前', '4.6 billion yrs ago'), 40, 68, DIM, 'left', P); A.label(c, tr('現在', 'now'), 912, 68, DIM, 'right', P);
    A.label(c, tr('5.39 億年前', '539 million yrs ago'), 40, 147, DIM, 'left', P); A.label(c, tr('2.52 億', '252 million'), Z(252), 147, DIM, 'center', P); A.label(c, tr('6600 萬', '66 million'), Z(66) - 4, 147, DIM, 'center', P); A.label(c, tr('現在', 'now'), 920, 147, DIM, 'right', P);
    c.fillStyle = '#ff5a52'; [Z(252), Z(66), 560].forEach((x, i) => { const y = i < 2 ? y2 : 71; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y - 14); c.lineTo(x + 8, y - 14); c.closePath(); c.fill(); }); A.label(c, tr('生物大量滅絕', 'Mass extinction'), 576, 73, '#ffb9b4', 'left', { bg: 'rgba(24,42,38,0.96)' });
  }
  function fit(c, s, max) { let z = 25; c.save(); do { c.font = `bold ${z}px "Noto Sans TC", "JetBrains Mono"`; } while (c.measureText(s).width > max && --z > 22); c.restore(); return z; }

  function draw(c, t, dt, L) {
    const f1 = L.f1, f2 = L.f2, fos = L.cut > 0.6, bg = { bg: 'rgba(28,28,24,0.8)' }, SAND = '#fff4dd';
    if (f2 <= 0) near(c, L, t);
    else { /* 近景淡出 → 鏡頭拉遠，接到整個剖面 */
      const z = smooth(0.015, 0.085, f2), a = 1 - smooth(0, 0.028, f2); if (z >= 1) far(c, L, t); else { const s = Math.pow(4.2, 1 - z); c.save(); c.translate(TX, lerp(346, 321, z)); c.scale(s, s); c.translate(-TX, -321); far(c, L, t); c.restore(); }
      if (a > 0) { c.globalAlpha = a; c.drawImage(snap(), 0, 0); c.globalAlpha = 1; } }
    const zoomed = f2 > 0 && f2 < 0.085;

    /* 名字 */
    if (f2 <= 0) { const T = tri(f1); A.label(c, tr('三葉蟲', 'Trilobite'), T.x, 254, SAND, 'center', bg); lens(c, L, t); }
    else if (!zoomed) {
      const en = currentLang === 'en', n = (z, e) => fos ? tr(z + '化石', e + ' fossil') : tr(z, e); 
      A.label(c, n('三葉蟲', 'Trilobite'), TX - 34, 318, SAND, 'right', bg);
      const s = seg(f2, 0, 0.12), k = seg(f2, 0.12, 0.2); if (!(en && L.tb > 0)) A.label(c, n('菊石', 'Ammonite'), f2 < 0.2 ? lerp(300, AMM[0], s) + 30 : AMM[0] + 28, (f2 < 0.2 ? lerp(206, AMM[1], k * k) : AMM[1]) + 8, SAND, 'left', bg);
      if (f2 >= 0.4) { const w = f2 < 0.5, x = lerp(230, DINO[0], seg(f2, 0.38, 0.46)); A.label(c, n('恐龍', 'Dinosaur'), w ? x - 64 : DINO[0] - 82, w ? 212 : 254, SAND, 'right', bg); }
      if (f2 >= 0.64) { const w = f2 < 0.8, x = lerp(850, MAM[0], seg(f2, 0.62, 0.72)); A.label(c, n('猛獁象', 'Mammoth'), w ? x : MAM[0] - 62, w ? 150 : 211, SAND, w ? 'center' : 'right', bg); }
    }
    /* 露出來的化石：圈起來＋放大看岩壁裡的三葉蟲化石 */
    if (L.ex > 0) { const pu = 1.5 * Math.sin(t * 4); c.save(); c.globalAlpha = L.ex; for (const [w, col] of [[5, 'rgba(40,30,10,0.5)'], [2.6, YEL]]) { c.strokeStyle = col; c.lineWidth = w; [[TX, 320, 31, 19], [AMM[0], AMM[1], 20, 20], [DINO[0] - 2, 238, 74, 22], [MAM[0], 206, 54, 24]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a + pu, b + pu, 0, 0, 7); c.stroke(); }); } c.restore();
      const X = 252, Y = 394, R = 62; c.save(); c.globalAlpha = L.ex; lead(c, TX - 27, 331, X + R - 4, Y - 20, YEL); c.restore();
      labLoupe(c, X, Y, R, L.ex, cc => { cc.drawImage(faceRock(), 300, 60, 150, 150, X - R, Y - R, R * 2, R * 2); A.trilobite(cc, X, Y - 2, 110, { kind: 'stone', yaw: YAW, pitch: 1.05, shadow: 1 }); for (let i = 0; i < 60; i++) { cc.fillStyle = i % 2 ? 'rgba(240,240,220,0.35)' : 'rgba(40,44,36,0.4)'; cc.fillRect(X + (hash(i) * 2 - 1) * R, Y + (hash(i * 2.7) * 2 - 1) * R, 2, 1.4); } }); }
    /* 地質年代 */
    if (L.tb > 0) { c.save(); c.globalAlpha = L.tb; timeBar(c, L);
      const two = (y, a, b, col) => { c.save(); c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; const w = Math.max(c.measureText(a).width, c.measureText(b).width); c.restore(); c.fillStyle = bg.bg; rr(c, 930 - w, y - 21, w + 16, 54, 6); c.fill(); A.label(c, a, 938, y, col, 'right', { plate: false }); A.label(c, b, 938, y + 25, col, 'right', { plate: false }); }, en = currentLang === 'en';
      two(199, tr('新生代：', 'Cenozoic:'), tr('哺乳類（猛獁象）', 'mammals (mammoth)'), '#f0cdb2');
      if (en) two(257, 'Mesozoic:', 'dinosaurs, ammonites', '#f7dfae'); else A.label(c, '中生代：恐龍、菊石', 938, 262, '#f7dfae', 'right', bg);
      A.label(c, tr('古生代：三葉蟲', 'Paleozoic: trilobites'), 938, 317, '#d9e6d0', 'right', bg); A.label(c, tr('前寒武紀：藻類（疊層石）', 'Precambrian: algae (stromatolites)'), 938, 414, '#e2dccb', 'right', bg);
      c.save(); c.lineCap = 'butt'; for (const [w, col] of [[7, 'rgba(22,30,28,0.8)'], [3.4, SAND]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(38, 452); c.lineTo(38, 198); c.stroke(); const q = w > 5 ? 3 : 0; c.beginPath(); c.moveTo(38, 184 - q * 1.6); c.lineTo(28 - q, 202 + q * 0.6); c.lineTo(48 + q, 202 + q * 0.6); c.fill(); } c.restore();
      A.label(c, tr('越下面越老', 'Older downward'), 60, 212, SAND, 'left', bg); c.restore(); }

    /* 下面的說明（文字同原檔） */
    const chips = f1 > 0 && f2 <= 0, cap = L.tb > 0 ? ['越下面的岩層越老：用化石對照地質年代', 'Lower layers are older: match the fossils with geologic time'] : L.cut > 0 ? ['地殼抬升，河流往下切 → 化石露出來', 'Uplift, and a river cuts down → the fossils are exposed']
      : f2 > 0.62 ? ['又過了很久：猛獁象死後被河流的泥沙蓋住', 'Much later: a mammoth dies and is buried by river mud'] : f2 > 0.3 ? ['海水退去變成陸地：恐龍死在河邊，被洪水的泥沙蓋住', 'The sea retreats: a dinosaur dies by a river and floods bury it'] : f2 > 0 ? ['後來：菊石死後沉到海底，被泥沙蓋住', 'Later: an ammonite dies, sinks and is buried'] : null;
    const y0 = chips || cap ? 462 : 507; c.fillStyle = 'rgba(15,33,28,0.96)'; c.fillRect(0, y0, W, H - y0); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, y0, W, 1.5);
    if (chips) { const ph = f1 < 0.28 ? 0 : f1 < 0.52 ? 1 : f1 < 0.7 ? 2 : f1 < 1 ? 3 : 4;
      [['① 死亡', '1 Dies'], ['② 很快被泥沙蓋住', '2 Buried quickly'], ['③ 軟的部分腐爛', '3 Soft parts rot'], ['④ 礦物取代 → 化石', '4 Turns to stone']].forEach(([zh, en], i) => { const x = 14 + i * 235, on = i === ph && f1 > 0.18, done = i < ph; rr(c, x, 470, 227, 34, 8); c.fillStyle = on ? 'rgba(255,224,102,0.22)' : done ? 'rgba(48,164,186,0.35)' : 'rgba(16,34,32,0.9)'; c.fill(); c.strokeStyle = on ? YEL : done ? CYA : 'rgba(246,243,234,0.4)'; c.lineWidth = 2; c.stroke(); A.label(c, tr(zh, en), x + 113.5, 495, on ? YEL : done ? '#ffffff' : '#c3d0ca', 'center', { plate: false }); }); }
    else if (cap) { const s = tr(cap[0], cap[1]); A.label(c, s, 480, 495, YEL, 'center', { plate: false, size: fit(c, s, 920) }); }
    A.label(c, tr('示意圖不依比例；每一層都代表很長很長的時間', 'Not to scale; each layer stands for a very long time'), 480, 531, '#b9c9c2', 'center', { plate: false });
  }
  /* 拉遠時用的近景（第一步結束的樣子，只算一次） */
  const snap = () => layer('snap', c => near(c, { f1: 1, f2: 0, cut: 0 }, 0));

  /* 打開頁面後在背景一張一張先算好，切到這一頁才不會卡 */
  const jobs = ['live', 'shell', 'stone'].map(k => () => A.trilobitePic(k, YAW, PIT)).concat(floor, faceMud, faceRock, base, horn, () => A.water(W, 460), () => A.caustics(), ...[0, 1, 2].map(i => () => crinoid(i)), snap, rock, () => A.sky(W, 330, HZ), () => A.water(W, 320), () => A.ammonitePic('live'), () => A.ammonitePic('stone'), () => land(0), () => land(1), ...Array.from({ length: POSE }, (_, i) => () => dinoW(i)), ...Array.from({ length: POSE }, (_, i) => () => mamW(i)), () => sauropod('dDown', true), () => mammoth('mDown', true), () => { dinoSk(0); dinoSk(1); }, () => { mamSk(0); mamSk(1); }, () => A.trilobitePic('stone', YAW, 1.05));
  (function next() { const j = jobs.shift(); if (!j) return; setTimeout(() => { try { j(); } catch (e) { jobs.length = 0; return; } next(); }, 60); })();

  const old = LABS.fs.cfg.draw; let bad = false;
  LABS.fs.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('fossil redraw fallback', e); c.setTransform(1, 0, 0, 1, 0, 0); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; old(c, t, dt, L); }
  };
})();
