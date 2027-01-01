/* ==================================================================
   生命的尺度｜分頁4 觀察工具（2027-01-01）
   ① 五步動畫：同一對點越靠越近，三種工具各放大到一樣大來看 → 分得開，還是糊成一團。
   ② 操作畫布 #toolsCanvas：跟著學生選的目標與工具，畫出構造、光或電子的路徑、看到的樣子（示意，不是實拍）。
   模糊程度由「工具的分辨極限 ÷ 兩點距離」算出，不是隨便畫的。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.ScaleArt, L = root.LifeScale, R = root.ScaleScenes, { COL, S, TAU, tr, clamp, lerp, es, seg, frac, hash, wob, fade, line, sphere } = A, H = 600;
  const TOOL = [{ n: ['肉眼', 'Unaided eye'], r: 1e-4, lim: ['0.1 mm', '0.1 mm'], col: '#fde047' }, { n: ['一般光學', 'Light microscope'], r: 2e-7, lim: ['0.2 μm', '0.2 μm'], col: '#7ee08f' }, { n: ['電子顯微', 'Electron microscope'], r: 5e-9, lim: ['幾 nm', 'a few nm'], col: '#4dd2ff' }];

  /* ═════════ ① 兩個點分不分得開 ═════════ */
  function dots(c, x, y, r, gap, T, gray) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const g = c.createRadialGradient(x, y, 5, x, y, r); g.addColorStop(0, gray ? '#4b5256' : '#f3f4d8'); g.addColorStop(1, gray ? '#272d30' : '#b9c7a0'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    const d = r * 0.84, q = T.r / gap, rad = r * 0.17, sig = Math.min(0.5, q * 0.42) * d, vis = clamp(1 - Math.log10(Math.max(q, 1) / 12) / 0.75, 0, 1), R0 = Math.hypot(rad, sig * 1.5) * 1.25, one = es(q, 1, 3), amp = clamp(Math.pow(rad / R0, 0.9) * 1.25, 0.46, 1) * vis * (1 - 0.35 * one), edge = clamp(1 - sig / rad * 1.4, 0, 0.94), rgb = gray ? '235,240,242' : '40,58,84';
    for (const s of [-1, 1]) { const px = x + s * d / 2 * (1 - es(q, 1, 3)), f = c.createRadialGradient(px, y, 0, px, y, R0); f.addColorStop(0, `rgba(${rgb},${amp})`); if (edge > 0.05) f.addColorStop(edge, `rgba(${rgb},${amp})`); else for (const k of [0.25, 0.5, 0.75]) f.addColorStop(k, `rgba(${rgb},${amp * Math.exp(-k * k * 3.4) * (1 - k * 0.15)})`); f.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = f; c.beginPath(); c.arc(px, y, R0, 0, TAU); c.fill(); }
    c.restore(); c.strokeStyle = '#6d7f7a'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.stroke(); c.strokeStyle = T.col; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 7, 0, TAU); c.stroke();
  }
  const GX = v => 40 + (-2 - Math.log10(v)) * 880 / 7;
  function board(c, gap, t, verdict) {
    const z = A.zoom(); A.bg(c, H); A.pill(c, tr('兩個點相距 ', 'Two dots, ') + A.sizeText(Number(gap.toPrecision(2))) + tr('', ' apart'), 480, 62, COL.yellow, 30);
    TOOL.forEach((T, i) => { const x = 170 + i * 310, ok = gap >= T.r * 0.999; icon(c, i, x - 112, 250, t); A.text(c, tr(...T.n), x + 20, 62 + 58 + 4 * z, T.col, 27, 'center', 270); dots(c, x + 38, 246, 86, gap, T, i === 2); fade(c, verdict, () => A.text(c, ok ? tr('✓ 看得出兩個點', '✓ Two dots') : gap < T.r / 50 ? tr('✕ 看不到', '✕ Nothing visible') : tr('✕ 糊成一團', '✕ One blur'), x + 32, 246 + 86 + 20 + 16 * z, ok ? COL.green : COL.red, 26, 'center', 300)); });
    /* 距離軌道：三條色帶＝各工具分得開的範圍 */
    const y0 = 400, h = 28 + 6 * z; TOOL.forEach((T, i) => { const y = y0 + i * (h + 4), w = GX(T.r) - 40, ok = gap >= T.r * 0.999; c.fillStyle = 'rgba(246,243,234,0.07)'; A.rr(c, 40, y, 880, h, 7); c.fill(); fade(c, ok ? 1 : 0.5, () => { c.fillStyle = T.col; A.rr(c, 40, y, w, h, 7); c.fill(); }); if (i) A.text(c, tr(T.n[0] + '到' + (i === 1 ? ' ' : '') + T.lim[0], ['', 'Light to ', 'Electron to '][i] + T.lim[1]), 184, y + h / 2 + 1, COL.ink, 23, 'left', 226, true); else { A.text(c, tr('肉眼到', 'Eye to'), 48, y + h / 2 + 1, COL.ink, 23, 'left', 108, true); A.text(c, T.lim[0], 284, y + h / 2 + 1, COL.ink, 23, 'right', 108, true); } });
    const yb = y0 + 3 * (h + 4) + 8; c.strokeStyle = COL.dim; c.lineWidth = 3; c.beginPath(); c.moveTo(40, yb); c.lineTo(920, yb); for (let e = 2; e <= 9; e++) { const x = GX(10 ** -e); c.moveTo(x, yb - 7); c.lineTo(x, yb + 7); } c.stroke();
    [[1e-2, '1 cm', 'left', 30], [1e-3, '1 mm'], [1e-6, '1 μm'], [1e-7, '0.1 μm'], [1e-9, '1 nm', 'right', 930]].forEach(p => A.text(c, p[1], p[3] || GX(p[0]), yb + 12 + 14 * z, COL.dim, 23, p[2] || 'center'));
    const x = GX(gap); c.strokeStyle = COL.ink; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y0 - 6); c.lineTo(x, yb + 4); c.stroke(); c.strokeStyle = COL.white; c.lineWidth = 4; c.stroke(); c.fillStyle = COL.white; c.beginPath(); c.moveTo(x, y0 + 4); c.lineTo(x - 11, y0 - 14); c.lineTo(x + 11, y0 - 14); c.closePath(); c.fill();
  }
  /* 小圖示：眼睛、光學顯微鏡、電子顯微鏡鏡筒 */
  function icon(c, i, x, y, t) { c.save(); c.translate(x, y); if (i === 0) { c.scale(0.42, 0.42); eyeball(c, 0, 10, 62, t); } else if (i === 1) { c.scale(0.29, 0.29); light(c, -130, -290, t, true); } else { c.scale(0.3, 0.3); tem(c, -130, -290, t, true); } c.restore(); }
  const G = [2e-3, 1e-3, 1e-5, 1e-6, 1e-7, 1e-8], mk = (i, n, cap) => ({ d: 7.5, n, cap, draw(c, u) { const q = es(u, 0.6, 3.6); board(c, 10 ** lerp(Math.log10(G[i]), Math.log10(G[i + 1]), q), u + 8 * i, es(u, 3.6, 4.2)); } });
  const steps = [
    mk(0, ['相距 1 毫米', '1 mm apart'], ['兩個點相距 1 毫米，肉眼就看得出是兩個點。肉眼大約能分辨相距 0.1 毫米的兩個點。', 'With dots 1 mm apart, your eyes can tell there are two. Unaided eyes can separate dots about 0.1 mm apart.']),
    mk(1, ['相距 10 微米', '10 μm apart'], ['靠近到 10 微米，肉眼看到的只剩模糊一團。換成光學顯微鏡，兩個點又分開了。', 'At 10 μm apart, the eye sees only one blur. Switch to a light microscope and the two dots separate again.']),
    mk(2, ['相距 1 微米', '1 μm apart'], ['相距 1 微米，接近細菌的寬度。一般光學顯微鏡還分得開，它的極限大約是 0.2 微米。', 'One micrometer is close to the width of a bacterium. A light microscope still separates the dots; its limit is about 0.2 μm.']),
    mk(3, ['相距 0.1 微米', '0.1 μm apart'], ['相距 0.1 微米，也就是 100 奈米，和病毒差不多。一般光學顯微鏡放得再大，也只是把模糊的影像放大。', 'At 0.1 μm, or 100 nm, about the size of a virus, a light microscope fails: more magnification only enlarges the blur.']),
    mk(4, ['相距 10 奈米', '10 nm apart'], ['只有電子顯微鏡還分得開。能不能看清楚，要看工具能分辨多近的兩個點，不是只看放大倍率。', 'Only the electron microscope still separates them. Seeing clearly depends on how close two points can be and still be told apart, not on magnification alone.'])
  ];
  R.tours[3] = { title: ['越靠越近的兩個點：哪一種工具還分得開？', 'Two dots move closer: which tool still separates them?'], note: ['原創示意動畫：三個圓都把兩點放大到一樣大，只比清不清楚；不是顯微鏡實拍。', 'Original teaching animation: each circle enlarges the two dots to the same size so only clarity differs. Not real micrographs.'], H, steps };

  /* ═════════ ② 構造圖 ═════════ */
  const metal = (c, x, w, a, b) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a || '#8fa0a6'); g.addColorStop(0.3, '#eef4f4'); g.addColorStop(1, b || '#4c5b62'); return g; };
  const box = (c, x, y, w, h, r, f) => { A.rr(c, x, y, w, h, r); c.fillStyle = f || metal(c, x, w); c.fill(); c.strokeStyle = '#26343a'; c.lineWidth = 2; c.stroke(); };
  function beam(c, P, col, t, w) { const N = P.length; for (let i = 0; i < N - 1; i++) { const a = P[i], b = P[i + 1]; c.fillStyle = col; c.globalAlpha = 0.34; c.beginPath(); c.moveTo(a[0] - a[2], a[1]); c.lineTo(a[0] + a[2], a[1]); c.lineTo(b[0] + b[2], b[1]); c.lineTo(b[0] - b[2], b[1]); c.closePath(); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 16; i++) { const q = frac(i / 16 + t * 0.32), p = A.along(P, q); let k = 0; while (k < N - 2 && (p[1] - P[k + 1][1]) * (P[k + 1][1] - P[k][1]) > 0) k++; const s = clamp((p[1] - P[k][1]) / (P[k + 1][1] - P[k][1] || 1), 0, 1), ww = lerp(P[k][2], P[k + 1][2], s); c.fillStyle = col; c.beginPath(); c.arc(p[0] + (hash(i) * 2 - 1) * ww * 0.8, p[1], w || 4.5, 0, TAU); c.fill(); } }
  function eyeball(c, x, y, r, t) {   /* 眼球：瞳孔朝上迎著光 */
    sphere(c, x, y, r, '#ffffff', '#eceae2', '#a8a294'); c.fillStyle = 'rgba(168,222,240,0.75)'; c.beginPath(); c.ellipse(x, y - r * 0.86, r * 0.46, r * 0.3, 0, Math.PI, TAU); c.fill(); c.strokeStyle = '#dff6ff'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#6b4a2c'; c.beginPath(); c.ellipse(x, y - r * 0.84, r * 0.48, r * 0.14, 0, 0, TAU); c.fill(); c.fillStyle = '#14222a'; c.beginPath(); c.ellipse(x, y - r * 0.85, r * 0.2, r * 0.07, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(205,92,82,0.5)'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.86, y + r * 0.2); c.quadraticCurveTo(x + s * r * 0.6, y, x + s * r * 0.62, y - r * 0.28); c.stroke(); }
  }
  function light(c, x, y, t, plain) {   /* 光軸在 x+130；鏡臂在左邊 */
    const X = x + 130; c.lineCap = 'round'; c.strokeStyle = '#2f4650'; c.lineWidth = 46; c.beginPath(); c.moveTo(x + 42, y + 500); c.bezierCurveTo(x - 20, y + 380, x - 8, y + 250, x + 96, y + 214); c.stroke(); c.strokeStyle = '#6f8b96'; c.lineWidth = 32; c.stroke();
    box(c, x - 6, y + 496, 262, 36, 14, metal(c, x - 6, 262, '#6f8b96', '#2f4650')); box(c, X - 40, y + 462, 80, 36, 8); c.fillStyle = '#fff6b0'; c.beginPath(); c.ellipse(X, y + 463, 28, 8, 0, 0, TAU); c.fill();
    beam(c, [[X, y + 460, 24], [X, y + 372, 7], [X, y + 330, 9], [X, y + 200, 15], [X, y + 70, 10], [X, y + 20, 7]], '#fde047', t);
    box(c, x + 24, y + 378, 216, 20, 5, metal(c, x + 24, 216, '#3f545d', '#1f2d33')); c.fillStyle = 'rgba(255,249,190,0.95)'; c.fillRect(X - 15, y + 378, 30, 20);
    c.fillStyle = 'rgba(205,240,250,0.95)'; c.fillRect(X - 84, y + 369, 168, 8); c.fillStyle = '#6fc24a'; c.beginPath(); c.ellipse(X, y + 367, 21, 4.5, 0, 0, TAU); c.fill();
    c.globalAlpha = 0.93; box(c, X - 25, y + 296, 50, 42, 5); c.fillStyle = '#8fd6f5'; c.fillRect(X - 13, y + 338, 26, 9); box(c, X - 35, y + 276, 70, 22, 8); box(c, X - 32, y + 122, 64, 156, 8); box(c, X - 25, y + 72, 50, 52, 6, metal(c, X - 25, 50, '#3f545d', '#1f2d33')); c.globalAlpha = 1; c.fillStyle = '#8fd6f5'; c.beginPath(); c.ellipse(X, y + 72, 20, 6, 0, 0, TAU); c.fill();
    c.globalAlpha = 0.5; c.fillStyle = '#fde047'; c.fillRect(X - 9, y + 124, 18, 214); c.globalAlpha = 1; for (let i = 0; i < 6; i++) { const q = frac(i / 6 + t * 0.5); c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(X, y + 338 - q * 262, 5, 0, TAU); c.fill(); }
    sphere(c, x + 20, y + 342, 27, '#eef4f4', '#8fa0a6', '#37474e');
  }
  const coil = (c, X, y, r) => { for (const s of [-1, 1]) { box(c, X + s * r - 19, y - 18, 38, 36, 5, metal(c, X + s * r - 19, 38, '#c98a4a', '#6b3f1a')); c.strokeStyle = '#6b3f1a'; c.lineWidth = 2; c.beginPath(); for (let i = -10; i <= 10; i += 7) { c.moveTo(X + s * r - 17, y + i); c.lineTo(X + s * r + 17, y + i); } c.stroke(); } };
  const tube = (c, X, y, h, r) => { c.globalAlpha = 0.9; box(c, X - r, y, 2 * r, h, 14, metal(c, X - r, 2 * r, '#66787f', '#2b3a41')); c.globalAlpha = 1; box(c, X - r + 13, y + 12, 2 * r - 26, h - 24, 8, '#12242b'); };
  const gun = (c, X, y) => { box(c, X - 32, y, 64, 42, 8, metal(c, X - 32, 64, '#3f545d', '#1f2d33')); c.fillStyle = COL.electron; c.beginPath(); c.moveTo(X - 9, y + 40); c.lineTo(X + 9, y + 40); c.lineTo(X, y + 56); c.fill(); };
  function tem(c, x, y, t) { const X = x + 130; tube(c, X, y + 62, 420, 76); gun(c, X, y + 32); beam(c, [[X, y + 88, 3], [X, y + 160, 17], [X, y + 246, 7], [X, y + 318, 15], [X, y + 380, 5], [X, y + 456, 34]], COL.electron, t); coil(c, X, y + 160, 41); coil(c, X, y + 318, 41); c.fillStyle = '#dfe8ea'; c.fillRect(X - 46, y + 244, 92, 5); c.fillStyle = '#ffad5c'; c.fillRect(X - 9, y + 242, 18, 8); c.fillStyle = '#b8f5c4'; c.beginPath(); c.ellipse(X, y + 460, 46, 9, 0, 0, TAU); c.fill(); box(c, X - 92, y + 482, 184, 40, 10, metal(c, X - 92, 184, '#6f8b96', '#2f4650')); }
  function sem(c, x, y, t) { const X = x + 130, sx = X + 24 * Math.sin(t * 2.6); tube(c, X, y + 62, 420, 90); gun(c, X, y + 32); beam(c, [[X, y + 88, 3], [X, y + 160, 17], [X, y + 270, 13], [sx, y + 404, 1.5]], COL.electron, t); coil(c, X, y + 160, 44); coil(c, X, y + 270, 44); box(c, X - 46, y + 420, 92, 30, 5); c.fillStyle = '#b9c0c0'; for (const d of [-24, 0, 24]) { c.beginPath(); c.ellipse(X + d, y + 413, 15, 8, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(X + 60, y + 352); c.rotate(0.7); box(c, -13, -17, 26, 34, 5, metal(c, -13, 26, '#c9a95c', '#6b5220')); c.restore(); for (let i = 0; i < 6; i++) { const q = frac(i / 6 + t * 0.9); c.fillStyle = '#a9e9ff'; c.beginPath(); c.arc(lerp(sx, X + 52, q), lerp(y + 402, y + 362, q) - 12 * Math.sin(q * Math.PI), 3.6, 0, TAU); c.fill(); } box(c, X - 102, y + 482, 204, 40, 10, metal(c, X - 102, 204, '#6f8b96', '#2f4650')); }

  /* ═════════ 看到的樣子（400×400 畫好再模糊一次，存起來） ═════════ */
  const cache = {}, N = 400;
  function view(task, m) {
    const key = task + '-' + m; if (cache[key]) return cache[key]; const n = A.canvas(N, N), c = n.getContext('2d'); let b = 0; const fill = (a, d) => { const g = c.createRadialGradient(200, 190, 10, 200, 200, 215); g.addColorStop(0, a); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, N, N); };
    const at = (i, x, y, L0, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); A.organism(c, i, -L0 / 2, 0, L0, 1); c.restore(); };
    if (task === 0) {
      if (m === 0) { fill('#e9f3ea', '#b9cfc0'); c.strokeStyle = '#4c8a3a'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(204, 404); c.quadraticCurveTo(190, 200, 210, -4); c.stroke(); [330, 250, 170, 90, 20].forEach((y, k) => { for (const s of [-1, 0, 1]) { const a = s * 1.05 + 0.12 * (k % 2 ? 1 : -1); c.save(); c.translate(199, y); c.rotate(a + (s ? 0 : 0.2)); const g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#8fce5f'); g.addColorStop(1, '#3f8430'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-27, -28, -21, -92, 0, -124); c.bezierCurveTo(21, -92, 27, -28, 0, 0); c.fill(); c.strokeStyle = 'rgba(214,240,180,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -108); c.stroke(); c.restore(); } }); }
      if (m === 1) { fill('#f7fbe6', '#d3dfb6'); for (let r = -1; r < 4; r++) for (let k = -1; k < 3; k++) { const x = k * 210 + (r % 2 ? 96 : 0) - 12, y = r * 112 + 6; A.rr(c, x + 3, y + 3, 204, 106, 12); c.fillStyle = 'rgba(206,232,166,0.85)'; c.fill(); c.strokeStyle = '#6f9a55'; c.lineWidth = 6; c.stroke(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, ex = clamp(Math.cos(a) * 118, -80, 80), ey = clamp(Math.sin(a) * 60, -34, 34), px = x + 105 + ex + 9 * hash(i + r * 9 + k), py = y + 56 + ey + 7 * hash(i + 40 + r * 7); c.fillStyle = '#3f8f2f'; c.beginPath(); c.ellipse(px, py, 14, 10, hash(i) * 3, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,214,96,0.75)'; c.beginPath(); c.ellipse(px - 3, py - 3, 7, 4, hash(i) * 3, 0, TAU); c.fill(); } } b = 2; }
      if (m === 2) { fill('#c3c7c8', '#8f9697'); c.save(); c.translate(200, 200); c.rotate(-0.16); const E = (rx, ry, f, s, w) => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fillStyle = f; c.fill(); c.strokeStyle = s; c.lineWidth = w; c.stroke(); }; E(182, 100, '#b2b8b9', '#34393b', 4); E(173, 91, '#989fa0', '#34393b', 3.5); c.lineWidth = 2.6; c.strokeStyle = '#4a5052'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(-155, i * 13); c.quadraticCurveTo(0, i * 20, 155, i * 13); c.stroke(); } for (const g of [[-112, 4, 7], [-58, -34, 8], [-46, 32, 7], [8, -4, 10], [62, -38, 8], [66, 32, 8], [116, 0, 7]]) for (let i = 0; i < g[2]; i++) { c.strokeStyle = '#232829'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(g[0] - 21, g[1] + (i - g[2] / 2) * 6); c.lineTo(g[0] + 21, g[1] + (i - g[2] / 2) * 6); c.stroke(); } c.restore(); }
    } else if (task === 1) {
      if (m === 0) fill('#e6efe2', '#b4c6b6');
      if (m === 1) { fill('#f4f2ea', '#cfd2c4'); for (let i = 0; i < 16; i++) { const x = 50 + 100 * (i % 4) + 34 * (hash(i * 3) - 0.5), y = 50 + 100 * (i >> 2) + 34 * (hash(i * 3 + 1) - 0.5), a = hash(i * 3 + 2) * 3; line(c, [[x - 19 * Math.cos(a), y - 19 * Math.sin(a)], [x + 19 * Math.cos(a), y + 19 * Math.sin(a)]], 17, '#b04a7a'); } b = 7; }
      if (m === 2) { fill('#3a3f41', '#1c2022'); const rod = (x, y, l, w, a) => { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, '#f2f4f4'); g.addColorStop(0.3, '#b9bfc0'); g.addColorStop(1, '#3f4547'); A.rr(c, -l / 2, -w / 2, l, w, w / 2); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 170; i++) { const px = (hash(i + x) - 0.5) * l, py = (hash(i + 300 + y) - 0.5) * w; c.fillStyle = i % 2 ? 'rgba(255,255,255,0.3)' : 'rgba(30,35,37,0.28)'; c.beginPath(); c.ellipse(px, py, 7, 3.2, hash(i + 7) * 3, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = 'rgba(245,248,248,0.85)'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = 'rgba(215,220,220,0.7)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const px = (i / 15 - 0.5) * l * 0.8; c.beginPath(); c.moveTo(px, -w / 2); c.quadraticCurveTo(px + 6, -w / 2 - 9, px + 9 * wob(i, 2), -w / 2 - 18); c.stroke(); } c.restore(); }; rod(120, 306, 220, 78, 0.35); rod(216, 168, 290, 100, -0.28); b = 0; }
    } else if (task === 2) {
      if (m === 0) fill('#e9ece6', '#bcc7bd');
      if (m === 1) { fill('#eef0e6', '#c3cbbb'); for (const p of [[150, 160], [250, 225], [175, 275]]) { c.fillStyle = 'rgba(96,110,120,0.55)'; c.beginPath(); c.arc(p[0], p[1], 34, 0, TAU); c.fill(); } b = 46; }
      if (m === 2) { fill('#aeb4b6', '#787f82'); for (const p of [[128, 132, 84], [284, 176, 92], [166, 300, 88]]) { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; line(c, [[p[0] + Math.cos(a) * p[2] * 0.78, p[1] + Math.sin(a) * p[2] * 0.78], [p[0] + Math.cos(a) * p[2], p[1] + Math.sin(a) * p[2]]], 4.5, '#e6eaea'); } sphere(c, p[0], p[1], p[2] * 0.8, '#6a7174', '#4e5558', '#2b3032'); c.strokeStyle = '#eef2f2'; c.lineWidth = 3.5; c.beginPath(); c.arc(p[0], p[1], p[2] * 0.8, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05, q = i ? p[2] * 0.4 : 0; c.fillStyle = '#9aa2a4'; c.beginPath(); c.ellipse(p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, 6, 13, a, 0, TAU); c.fill(); } } b = 0.9; }
    } else {
      if (m === 0) { const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, '#5fb6d6'); g.addColorStop(1, '#0f4564'); c.fillStyle = g; c.fillRect(0, 0, N, N); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(214,244,255,0.09)'; c.beginPath(); c.moveTo(40 + i * 66, 0); c.lineTo(70 + i * 66, 0); c.lineTo(20 + i * 78, N); c.lineTo(-50 + i * 78, N); c.fill(); } at(6, 200, 205, 350, -0.05); } else fill(m === 1 ? '#f4f2e2' : '#565d60', m === 1 ? '#cdd2bb' : '#2c3235');
    }
    return (cache[key] = { sharp: A.blur(n, b), rough: A.blur(n, Math.max(38, b)) });
  }
  const NOPE = { '1-0': ['看不到', 'Nothing visible'], '2-0': ['看不到', 'Nothing visible'], '2-1': ['只有模糊影子', 'Only a blur'], '3-1': ['整隻放不進來', 'Whale too big'], '3-2': ['整隻放不進來', 'Whale too big'] };
  const Q = { key: '', t: 0, clock: 0 };
  function drawTools(c, dt) {
    const st = L.getState().state, m = st.tool, z = A.zoom(), key = st.task + '-' + m; if (key !== Q.key) { Q.key = key; Q.t = 0; } Q.t += dt; Q.clock += dt; const t = Q.clock; A.bg(c, H);
    if (m === null) {
      A.text(c, tr('選一種工具，看構造和看到的樣子', 'Choose a tool to see how it works'), 480, 54, COL.yellow, 30, 'center', 900);
      c.save(); c.translate(160, 300); eyeball(c, 0, 20, 84, t); c.restore(); c.save(); c.translate(372, 96); c.scale(0.76, 0.76); light(c, 0, 0, t); c.restore(); c.save(); c.translate(694, 96); c.scale(0.76, 0.76); tem(c, 0, 0, t); c.restore();
      TOOL.forEach((T, i) => A.text(c, tr(T.n[0], ['Eye', 'Light', 'Electron'][i]), [160, 476, 793][i], 540, T.col, 28)); return;
    }
    const T = TOOL[m], tag = (zh, en, y, tx, ty) => A.leader(c, tr(zh, en), 276, y, tx, ty, COL.white, 1, 'left', 204);
    const sub = [['肉眼直接看', 'Looking directly'], ['光學顯微鏡', 'Light microscope'], st.task === 1 ? ['掃描式電子顯微鏡', 'Scanning electron'] : ['穿透式電子顯微鏡', 'Transmission electron']][m]; A.text(c, tr(...sub), 205, 42, T.col, 27, 'center', 390);
    if (m === 0) {
      const X = 130; if (st.task === 3) A.organism(c, 6, 20, 150, 240, t); else { A.fade(c, 1, () => { if (st.task === 0) { c.save(); c.translate(X, 150); c.rotate(-0.5); O_leaf(c); c.restore(); } else { c.fillStyle = 'rgba(205,240,250,0.9)'; A.rr(c, X - 95, 140, 190, 14, 4); c.fill(); c.fillStyle = 'rgba(214,232,190,0.8)'; c.beginPath(); c.ellipse(X, 138, 50, 9, 0, 0, TAU); c.fill(); } }); }
      beam(c, [[X, st.task === 3 ? 172 : st.task ? 155 : 158, 46], [X, 372, 9]], '#fde047', t, 5); eyeball(c, X, 452, 78, t); tag(...[['葉片', 'Leaf'], ['玻片上的細菌', 'Bacteria'], ['玻片上的病毒', 'Viruses'], ['藍鯨', 'Whale']][st.task], 212, X + 34, st.task === 3 ? 168 : 158); tag('光', 'Light', 290, X + 26, 290); tag('眼睛', 'Eye', 420, X + 62, 420);
    } else if (m === 1) { light(c, 22, 62, t); tag('目鏡', 'Eyepiece', 142, 178, 152); tag('鏡筒', 'Tube', 240, 184, 240); tag('物鏡', 'Objective', 356, 178, 376); tag('標本', 'Specimen', 430, 228, 434); tag('光源', 'Lamp', 520, 190, 538); }
    else if (st.task === 1) { sem(c, 0, 50, t); tag('電子槍', 'Gun', 102, 160, 102); tag('電磁透鏡', 'Lens', 214, 190, 210); tag('電子束', 'Beam', 300, 140, 352); tag('偵測器', 'Detector', 388, 202, 398); tag('標本', 'Specimen', 470, 170, 463); }
    else { tem(c, 0, 50, t); tag('電子槍', 'Gun', 102, 160, 102); tag('電磁透鏡', 'Lens', 214, 188, 210); tag('標本', 'Specimen', 294, 178, 296); tag('電磁透鏡', 'Lens', 372, 188, 368); tag('螢幕', 'Screen', 484, 172, 508); }
    /* 右：看到的樣子 */
    const cx = 712, cy = 282, r = 196, v = view(st.task, m), q = es(Q.t, 0.35, 1.9), no = NOPE[key];
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); c.drawImage(v.rough, cx - r, cy - r, 2 * r, 2 * r); c.globalAlpha = q; c.drawImage(v.sharp, cx - r, cy - r, 2 * r, 2 * r); c.globalAlpha = 1;
    if (st.task === 1 && m === 2) { const y = cy - r + frac(t / 2.4) * 2 * r; c.fillStyle = 'rgba(77,210,255,0.4)'; c.fillRect(cx - r, y, 2 * r, 4); } c.restore();
    c.strokeStyle = '#5d706b'; c.lineWidth = 14; c.beginPath(); c.arc(cx, cy, r + 5, 0, TAU); c.stroke(); c.strokeStyle = T.col; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, r + 11, 0, TAU); c.stroke();
    if (no) A.pill(c, tr(...no), cx, key === '2-1' ? cy + 120 : cy, COL.orange, 29, 'center', q, 340);
    A.text(c, tr('看到的樣子', 'What you see'), cx, 42, COL.white, 27, 'center', 440); A.pill(c, tr('示意圖，不是實拍', 'Drawing, not a photo'), cx, 522, COL.teal, 25, 'center', 1, 440); A.text(c, tr('大約能分辨', 'Resolves about') + (m === 2 && tr("z", "") ? '' : ' ') + tr(...T.lim), cx, 570, T.col, 25, 'center', 470);
  }
  function O_leaf(c) { const g = c.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, '#a6dc72'); g.addColorStop(1, '#3f8430'); c.fillStyle = g; c.beginPath(); c.moveTo(-88, 0); c.bezierCurveTo(-50, -38, 40, -36, 90, 0); c.bezierCurveTo(40, 36, -50, 38, -88, 0); c.fill(); c.strokeStyle = '#d6f0b4'; c.lineWidth = 3; c.beginPath(); c.moveTo(-84, 0); c.lineTo(82, 0); c.stroke(); }
  R.live.toolsCanvas = { tab: 3, H, live: true, draw: drawTools, enter() { Q.key = ''; } };
})(window);
