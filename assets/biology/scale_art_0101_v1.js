/* ==================================================================
   生命的尺度｜共用畫法（2027-01-01）  window.ScaleArt
   ・每個生物都用自己的座標畫：長度（或直徑、身高）一律是 1000，畫的時候再乘比例 → 長度比例不會錯。
   ・這裡只有「怎麼畫」，沒有動畫迴圈；唯一的 requestAnimationFrame 在 scale_stage_0101_v1.js。
   ・球、箭頭、葉綠體等基本立體借用同單元第 2 課的 organization_art_0101_v1.js（OrgArt），畫風一致。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, O = root.OrgArt, { TAU, tr, clamp, lerp, ease, seg, es, frac, hash, wob, fade, rr, ball, arrow, line, shape, smooth } = O;
  const COL = Object.assign({}, O.COL, { electron: '#4dd2ff' }), W = 960;
  let Z = 1;

  /* ───────── 畫布：解析度跟著顯示大小；內部寬固定 960 ───────── */
  const info = new WeakMap();
  function begin(cv, H) {
    let s = info.get(cv);
    if (!s) { s = { dirty: true }; info.set(cv, s); if (root.ResizeObserver) new root.ResizeObserver(() => { s.dirty = true; if (root.ScaleStage) root.ScaleStage.wake(); }).observe(cv); }
    if (s.dirty || s.dpr !== root.devicePixelRatio) {
      const px = cv.getBoundingClientRect().width || W, css = px / (root.__tvZoom || 1); s.dpr = root.devicePixelRatio; s.dirty = false;
      s.k = clamp(Math.round(px * (s.dpr || 1) / W * 8) / 8, 1, 2.25);
      if (cv.width !== Math.round(W * s.k)) { cv.width = Math.round(W * s.k); cv.height = Math.round(H * s.k); }
      s.z = clamp(22.3 / (26 * css / W), 1, 1.36);       /* 畫布被縮小時，字反而放大，維持 22px 以上 */
    }
    const c = cv.getContext('2d'); c.setTransform(s.k, 0, 0, s.k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); Z = s.z; return c;
  }
  function bg(c, H, a, b) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a || '#1b443c'); g.addColorStop(1, b || '#0c1f1a'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, W * 0.6); v.addColorStop(0, 'rgba(150,230,215,0.13)'); v.addColorStop(1, 'rgba(150,230,215,0)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }

  /* ───────── 文字；字串裡的 10^-6 會畫成上標 ───────── */
  const font = z => '700 ' + z + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  const parts = s => { const o = []; String(s).split(/\^(-?\d+)/).forEach((p, i) => { if (p) o.push([i % 2 ? p.replace('-', '−') : p, i % 2]); }); return o; };
  function width(c, s, z) { let w = 0; for (const p of parts(s)) { c.font = font(p[1] ? z * 0.74 : z); w += c.measureText(p[0]).width; } return w; }
  function fitZ(c, s, size, max) { let z = Math.max(26, size) * Z; if (max) while (z > 22 * Z && width(c, s, z) > max) z--; return z; }
  function put(c, s, x, y, z, stroke) { for (const p of parts(s)) { c.font = font(p[1] ? z * 0.74 : z); const yy = p[1] ? y - z * 0.4 : y; if (stroke) c.strokeText(p[0], x, yy); else c.fillText(p[0], x, yy); x += c.measureText(p[0]).width; } }
  function text(c, s, x, y, col, size, al, max, bare) {
    c.save(); const z = fitZ(c, s, size || 26, max), w = width(c, s, z), l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(11,26,21,0.88)'; if (!bare) put(c, s, l, y, z, true); c.fillStyle = col || COL.white; put(c, s, l, y, z); c.restore(); return w;
  }
  function pill(c, s, x, y, col, size, al, a, max) {
    fade(c, a == null ? 1 : a, () => {
      const z = fitZ(c, s, size || 26, max || 890), w = width(c, s, z) + 30, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
      c.fillStyle = 'rgba(11,26,21,0.88)'; rr(c, l, y - z / 2 - 8, w, z + 16, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
      c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; put(c, s, l + 15, y + 1, z);
    });
  }
  function leader(c, s, x, y, tx, ty, col, a, al, max) {
    fade(c, a == null ? 1 : a, () => {
      const z = fitZ(c, s, 26, max), w = width(c, s, z), l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2, sx = tx < l ? l - 8 : tx > l + w ? l + w + 8 : clamp(tx, l + 8, l + w - 8), sy = tx < l || tx > l + w ? y : y + (ty > y ? 1 : -1) * 17 * Z;
      for (const q of [['rgba(11,26,21,0.8)', 5.5], [col, 2.5]]) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke(); }
      c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 5, 0, TAU); c.fill(); text(c, s, x, y, col, 26, al, max);
    });
  }

  /* ───────── 數字 ───────── */
  const clean = (v, p) => String(Number(v.toPrecision(p || 10)));
  function fmt(v, p) { if (v === 0) return '0'; const a = Math.abs(v); if (a >= 1e-6 && a < 1e7) { const s = clean(v, p); if (!s.includes('e')) return s; } const [m, n] = v.toExponential((p || 10) - 1).split('e'); return clean(Number(m), p) + '×10^' + Number(n); }
  const UNIT = { m: 1, cm: 1e-2, mm: 1e-3, 'μm': 1e-6, nm: 1e-9 };
  const autoUnit = m => (m >= 1 ? 'm' : m >= 1e-2 ? 'cm' : m >= 1e-3 ? 'mm' : m >= 1e-6 ? 'μm' : 'nm');
  const sizeText = m => { const u = m >= 1 && m < 2 ? 'cm' : autoUnit(m); return fmt(m / UNIT[u], 3) + ' ' + u; };
  const sizeOf = i => (i === 1 ? '0.2 μm' : sizeText(S[i].m));
  /* 倍數：用學生看得懂的「萬、億」 */
  function times(v) { const r = Number(v.toPrecision(v < 100 ? 2 : 1)); const zh = r >= 1e8 ? clean(r / 1e8) + ' 億' : r >= 1e4 ? clean(r / 1e4) + ' 萬' : clean(r), en = r >= 1e9 ? clean(r / 1e9) + ' billion' : r >= 1e6 ? clean(r / 1e6) + ' million' : Math.round(r).toLocaleString('en-US'); return tr(zh + (/[億萬]/.test(zh) ? '倍' : ' 倍'), en + '×'); }

  /* ═════════ 生物與物體：x 0→1000 是它的長度，y 以 0 為中線 ═════════ */
  const grad = (c, x, y, r, a, b, d, px, py) => { const g = c.createRadialGradient(x + (px == null ? -0.35 : px) * r, y + (py == null ? -0.4 : py) * r, r * 0.03, x, y, r * 1.05); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, d); return g; };
  const sphere = (c, x, y, r, a, b, d) => { c.fillStyle = grad(c, x, y, r, a, b, d); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

  function atomH(c) { sphere(c, 500, 0, 500, '#fffdf6', '#e6e9e4', '#8b9a96'); }
  /* 水：粉紅氧＋兩顆白氫，夾角約 104.5°（和第 1 課相同） */
  function water(c) { const r = 319, q = 52.25 * Math.PI / 180, d = r * 1.22; for (const s of [-1, 1]) sphere(c, 500 + s * Math.sin(q) * d, 105 - r * 0.42 + Math.cos(q) * d, r * 0.6, '#fffdf6', '#e6e9e4', '#8b9a96'); sphere(c, 500, 105 - r * 0.42, r, '#ffe0ee', '#f472b6', '#8f1f55'); }
  /* 流感病毒一類：有棘蛋白的球形病毒，直徑含棘蛋白 */
  function virus(c, t) {
    const n = 34; for (const back of [1, 0]) for (let i = 0; i < n; i++) { const a = (i + back * 0.5) / n * TAU, k = back ? 0.93 : 1, x1 = 500 + Math.cos(a) * 392, y1 = Math.sin(a) * 392, x2 = 500 + Math.cos(a) * 478 * k, y2 = Math.sin(a) * 478 * k; c.strokeStyle = back ? '#8a3d1f' : '#f4a04c'; c.lineWidth = 19; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.fillStyle = back ? '#a34d27' : i % 5 ? '#ffc478' : '#8fe0d2'; c.beginPath(); c.arc(x2, y2, 22, 0, TAU); c.fill(); }
    sphere(c, 500, 0, 400, '#ffd9a8', '#d96a3a', '#6e2414'); c.fillStyle = grad(c, 500, 0, 318, '#5a2a46', '#46203a', '#2a1226', 0.1, 0.1); c.beginPath(); c.arc(500, 0, 312, 0, TAU); c.fill(); c.strokeStyle = '#ffcf9c'; c.lineWidth = 15; c.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 7 * TAU, q = i === 7 ? 0 : 178, x = 500 + Math.cos(a) * q, y = Math.sin(a) * q, w = 0.35 * wob(i, t * 0.6), P = []; for (let k = -6; k <= 6; k++) P.push([x + k * 11 * Math.sin(w) + 20 * Math.cos(w) * Math.sin(k * 1.55), y + k * 15 * Math.cos(w)]); line(c, P, 27, '#5b2c86'); line(c, P, 17, '#d7a8ff'); }
  }
  /* 黴漿菌：沒有細胞壁，外形不固定；只有細胞膜、DNA、核糖體 */
  function myco(c, t) {
    const P = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, x = Math.cos(a), y = Math.sin(a), q = 470 * (1 + 0.035 * Math.sin(a * 3 + t * 0.8) + 0.03 * Math.sin(a * 5 - t)); P.push([500 + clamp(x * q * 1.045, -497, 497), y * q * 0.94]); }
    shape(c, P); c.fillStyle = grad(c, 500, 0, 500, '#ffe9f3', '#d98bb4', '#7b3561'); c.fill(); c.strokeStyle = '#ffd3e6'; c.lineWidth = 34; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = '#8f3f6d'; c.lineWidth = 9; c.stroke();
    const D = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; D.push([500 + Math.cos(a) * 190 + 58 * Math.cos(a * 7 + 1) + 10 * wob(1, t), Math.sin(a) * 150 + 58 * Math.sin(a * 5)]); } line(c, D, 21, '#4c3b93'); line(c, D, 11, '#c9bdff');
    for (let i = 0; i < 34; i++) { const a = hash(i) * TAU, q = 370 * Math.sqrt(0.25 + 0.75 * hash(i + 40)); c.fillStyle = '#6b2850'; c.beginPath(); c.arc(500 + Math.cos(a) * q + 7 * wob(i, t), Math.sin(a) * q * 0.93 + 7 * wob(i + 50, t), 15, 0, TAU); c.fill(); }
  }
  /* 大腸桿菌：桿狀，寬約長的三分之一 */
  function ecoli(c, t) {
    const h = 165; c.strokeStyle = 'rgba(214,244,190,0.75)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = 150 + (i >> 1) * 31, y = s * (h - 8), b = 26 * wob(i, t * 1.2); c.moveTo(x, y); c.quadraticCurveTo(x + b * 0.4, y + s * 24, x + b, y + s * 46); } c.stroke();
    const cap = (k) => { rr(c, k, -h + k, 1000 - 2 * k, 2 * h - 2 * k, h - k); }; cap(0); let g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#dcf7c2'); g.addColorStop(0.45, '#7fbf62'); g.addColorStop(1, '#2f6a2f'); c.fillStyle = g; c.fill(); cap(22); g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#c9efb0'); g.addColorStop(0.5, '#93cf7c'); g.addColorStop(1, '#4d8f48'); c.fillStyle = g; c.fill(); c.strokeStyle = '#eaffd2'; c.lineWidth = 7; c.stroke();
    for (let i = 0; i < 74; i++) { c.fillStyle = 'rgba(38,84,42,0.6)'; c.beginPath(); c.arc(95 + 810 * hash(i) + 5 * wob(i, t), (hash(i + 90) - 0.5) * 210 + 5 * wob(i + 30, t), 7, 0, TAU); c.fill(); }
    const D = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; D.push([500 + Math.cos(a) * 235 + 46 * Math.cos(a * 9), Math.sin(a) * 52 + 40 * Math.sin(a * 11 + 1)]); } line(c, D, 15, '#4c3b93'); line(c, D, 8, '#cfc4ff');
    c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, 110, -h + 34, 720, 26, 13); c.fill();
  }
  /* 葉綠體：雙層膜、葉綠餅（一疊一疊）、餅與餅之間有膜相連 */
  function chloroplast(c, t) {
    const E = (rx, ry) => { c.beginPath(); c.ellipse(500, 0, rx, ry, 0, 0, TAU); }; E(500, 245); c.fillStyle = grad(c, 500, 0, 500, '#c6ec7c', '#5ea23a', '#245a20', -0.3, -0.25); c.fill(); E(474, 220); c.fillStyle = '#2f6f28'; c.fill(); E(456, 203); c.fillStyle = grad(c, 500, 0, 456, '#c9ec92', '#9ad064', '#5d9a3e', -0.2, -0.2); c.fill();
    const S = [[190, 20, 4], [335, -58, 5], [345, 92, 4], [500, 20, 6], [655, -66, 5], [660, 84, 4], [808, 6, 4]]; const link = (a, b) => line(c, smooth([[S[a][0], S[a][1]], [(S[a][0] + S[b][0]) / 2, (S[a][1] + S[b][1]) / 2 + 10], [S[b][0], S[b][1]]], 8), 9, '#2f7a2c');
    [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]].forEach(p => link(p[0], p[1]));
    for (const s of S) for (let k = s[2] - 1; k >= 0; k--) { const y = s[1] + (k - (s[2] - 1) / 2) * 19; c.fillStyle = '#1d5a20'; c.beginPath(); c.ellipse(s[0], y + 6, 54, 15, 0, 0, TAU); c.fill(); c.fillStyle = k === 0 ? '#6fc24a' : '#3f9133'; c.beginPath(); c.ellipse(s[0], y, 54, 14, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { const a = hash(i + 5) * TAU; c.fillStyle = '#f5f3cf'; c.beginPath(); c.arc(500 + Math.cos(a) * 400 * Math.sqrt(hash(i + 70)), Math.sin(a) * 165 * Math.sqrt(hash(i + 71)) + 3 * wob(i, t), 9, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(240,255,205,0.9)'; c.lineWidth = 6; E(497, 242); c.stroke();
  }
  /* 草履蟲：造型照第 2 課（前端朝右） */
  const PARA = (() => { const P = [], n = 150; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a), s = Math.sin(a); let h = 180 * Math.pow(Math.abs(s), x > 0 ? 0.74 : 0.98) * (1 - 0.14 * x); if (s > 0) h -= 27 * Math.exp(-Math.pow((x - 0.34) / 0.26, 2)); P.push([500 + x * 500, Math.sign(s) * h + 17 * Math.sin(x * 2.2)]); } return P; })();
  function paramecium(c, t) {
    const n = PARA.length; c.lineCap = 'round'; c.strokeStyle = 'rgba(232,247,214,0.85)'; c.lineWidth = 4.5; c.beginPath();
    for (let i = 0; i < n; i++) { const p = PARA[i], a = PARA[(i + n - 1) % n], b = PARA[(i + 1) % n]; let nx = b[1] - a[1], ny = a[0] - b[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; const q = (-0.35 + 0.62 * Math.sin(p[0] * 0.03 + t * 9)) * (p[1] < 0 ? 1 : -1), co = Math.cos(q), si = Math.sin(q), L = 34; c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + nx * L * 0.55, p[1] + ny * L * 0.55, p[0] + (nx * co - ny * si) * L, p[1] + (nx * si + ny * co) * L); } c.stroke();
    const g = c.createLinearGradient(0, -180, 0, 180); g.addColorStop(0, '#eef3cb'); g.addColorStop(0.45, '#b9cf9f'); g.addColorStop(1, '#648f78'); shape(c, PARA); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, q = Math.sqrt(hash(i + 60)) * 0.82; c.fillStyle = i % 3 ? 'rgba(70,104,70,0.28)' : 'rgba(255,255,240,0.4)'; c.beginPath(); c.arc(500 + Math.cos(a) * 500 * q + 7 * wob(i, t), Math.sin(a) * 180 * q + 7 * wob(i + 50, t), 4 + 4 * hash(i + 9), 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(940, 70); c.bezierCurveTo(825, 55, 650, 65, 505, 100); c.bezierCurveTo(490, 118, 505, 135, 535, 140); c.bezierCurveTo(675, 165, 825, 155, 940, 70); const o = c.createLinearGradient(0, 60, 0, 165); o.addColorStop(0, '#4f7a66'); o.addColorStop(1, '#9dbd97'); c.fillStyle = o; c.fill(); c.restore();
    line(c, [[520, 115], [480, 100], [440, 70]], 27, '#4f7a66'); line(c, [[520, 115], [480, 100], [440, 70]], 15, '#86a98c');
    O.nucleus(c, 570, -30, 92, 44, 0.08); O.nucleus(c, 450, -55, 20, 17);
    for (const f of [[330, 80, 27], [690, -5, 24], [400, -95, 22]]) { sphere(c, f[0], f[1], f[2], '#fff6d8', '#e5c88c', '#a67e40'); for (let i = 0; i < 4; i++) { const a = i * 1.7; c.fillStyle = '#4f9a44'; c.beginPath(); c.ellipse(f[0] + Math.cos(a) * f[2] * 0.45, f[1] + Math.sin(a) * f[2] * 0.45, f[2] * 0.3, f[2] * 0.16, a, 0, TAU); c.fill(); } }
    [[205, -60, 0], [795, -65, 0.5]].forEach(v => { const p = frac(t / 4.2 + v[2]), r = lerp(10, 37, es(p, 0, 0.72)) * (1 - 0.8 * es(p, 0.84, 0.97)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; c.strokeStyle = 'rgba(190,234,255,0.9)'; c.lineWidth = 7; c.beginPath(); c.moveTo(v[0] + Math.cos(a) * r, v[1] + Math.sin(a) * r); c.lineTo(v[0] + Math.cos(a) * 78, v[1] + Math.sin(a) * 70); c.stroke(); } sphere(c, v[0], v[1], r, '#f4fcff', '#8fd6f5', '#3f97c4'); });
    shape(c, PARA); c.strokeStyle = '#f2f7d6'; c.lineWidth = 8; c.stroke();
  }
  /* 大型藍鯨：嘴尖朝左；x＝0 到 1000 是嘴尖到尾鰭末端 */
  function whale(c, t) {
    const sw = 5 * Math.sin(t * 1.1);
    const tail = (d, dark) => { c.beginPath(); c.moveTo(918, -5 + sw * 0.5); c.quadraticCurveTo(948, d * 10, 1000, d * 42 + sw); c.quadraticCurveTo(985, d * 14 + sw, 974, 4 + sw); c.quadraticCurveTo(945, 6, 918, 5); c.closePath(); c.fillStyle = dark ? '#2c5168' : '#4a7f9c'; c.fill(); c.strokeStyle = '#a7cfe0'; c.lineWidth = 2.5; c.stroke(); };
    tail(-1, true); tail(1, false);
    const B = () => { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(50, -26, 130, -50, 230, -60); c.bezierCurveTo(380, -80, 560, -74, 740, -42); c.quadraticCurveTo(762, -62, 782, -58); c.quadraticCurveTo(778, -42, 800, -33); c.bezierCurveTo(850, -22, 900, -12, 945, -8 + sw * 0.6); c.quadraticCurveTo(966, 1 + sw * 0.6, 945, 10 + sw * 0.6); c.bezierCurveTo(850, 22, 740, 42, 620, 62); c.bezierCurveTo(480, 86, 330, 96, 210, 88); c.bezierCurveTo(110, 80, 30, 50, 0, 6); c.closePath(); };
    B(); const g = c.createLinearGradient(0, -80, 0, 95); g.addColorStop(0, '#7fb2cc'); g.addColorStop(0.4, '#4a7f9c'); g.addColorStop(0.75, '#5e92ab'); g.addColorStop(1, '#a9ccd8'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(200,228,238,0.2)' : 'rgba(30,62,84,0.2)'; c.beginPath(); c.ellipse(190 + 700 * hash(i), -62 + 100 * hash(i + 80), 7 + 9 * hash(i + 20), 4 + 4 * hash(i + 21), 0.3, 0, TAU); c.fill(); }
    for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(36,70,92,0.55)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(22 + i * 9, 24 + i * 8); c.bezierCurveTo(150, 36 + i * 8.5, 300, 36 + i * 8, 500 - i * 8, 40 + i * 6); c.stroke(); } c.restore();
    c.strokeStyle = '#1f4257'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, 7); c.bezierCurveTo(70, 4, 130, 6, 176, 24); c.stroke(); c.fillStyle = '#12283a'; c.beginPath(); c.arc(197, 15, 6, 0, TAU); c.fill(); c.strokeStyle = '#b9dbe8'; c.lineWidth = 2; c.stroke();
    B(); c.strokeStyle = '#b4d8e6'; c.lineWidth = 3; c.stroke();
    const f = 8 * Math.sin(t * 0.9); c.beginPath(); c.moveTo(292, 46); c.bezierCurveTo(330, 74, 392, 108 + f, 436, 124 + f); c.bezierCurveTo(408, 92 + f, 372, 60, 338, 42); c.closePath(); c.fillStyle = '#3a6a86'; c.fill(); c.strokeStyle = '#a7cfe0'; c.lineWidth = 2.5; c.stroke();
  }
  /* 成人：自然站立、雙手垂放；身高＝1000（y −500 頭頂 → 500 腳底），約七個半頭高 */
  function adult(c) {
    const skin = ['#f3cfae', '#d9a57e'], X = 500, limb = (P, w1, w2, a, b) => { const L = [], R = [], n = P.length; P.forEach((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], d = Math.hypot(r[0] - q[0], r[1] - q[1]), nx = (r[1] - q[1]) / d, ny = -(r[0] - q[0]) / d, w = lerp(w1, w2, i / (n - 1)) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); }); shape(c, L.concat(R)); const g = c.createLinearGradient(P[0][0] - w1 / 2, 0, P[0][0] + w1 / 2, 0); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fill(); };
    for (const s of [-1, 1]) {
      /* 腿與鞋 */
      limb(smooth([[X + s * 44, -10], [X + s * 47, 120], [X + s * 48, 250], [X + s * 47, 365], [X + s * 46, 462]], 6), 92, 52, '#4b6f9e', '#2c4568');
      c.fillStyle = '#e9e4d6'; c.beginPath(); c.moveTo(X + s * 22, 500); c.lineTo(X + s * 22, 466); c.quadraticCurveTo(X + s * 46, 452, X + s * 70, 466); c.quadraticCurveTo(X + s * 86, 486, X + s * 84, 500); c.closePath(); c.fill(); c.strokeStyle = '#8c8674'; c.lineWidth = 4; c.stroke();
      /* 手臂自然垂下，手在大腿中段 */
      limb(smooth([[X + s * 113, -285], [X + s * 127, -190], [X + s * 134, -95], [X + s * 135, -10], [X + s * 131, 48]], 6), 54, 30, skin[0], skin[1]);
      c.fillStyle = skin[1]; c.beginPath(); c.ellipse(X + s * 129, 76, 18, 38, s * 0.06, 0, TAU); c.fill(); c.fillStyle = skin[0]; c.beginPath(); c.ellipse(X + s * 114, 64, 8, 22, s * 0.2, 0, TAU); c.fill();
      limb(smooth([[X + s * 106, -296], [X + s * 122, -230], [X + s * 129, -165]], 6), 66, 62, '#7fd0b4', '#3b8c74');
    }
    /* 脖子、上衣、頭 */
    c.fillStyle = skin[1]; c.fillRect(X - 27, -385, 54, 60);
    c.beginPath(); c.moveTo(X - 34, -336); c.quadraticCurveTo(X - 90, -326, X - 124, -298); c.quadraticCurveTo(X - 112, -210, X - 90, -120); c.lineTo(X - 94, 22); c.lineTo(X + 94, 22); c.lineTo(X + 90, -120); c.quadraticCurveTo(X + 112, -210, X + 124, -298); c.quadraticCurveTo(X + 90, -326, X + 34, -336); c.quadraticCurveTo(X, -306, X - 34, -336); c.closePath(); const g = c.createLinearGradient(X - 120, 0, X + 120, 0); g.addColorStop(0, '#9be3cb'); g.addColorStop(0.45, '#5fb99c'); g.addColorStop(1, '#2f7d66'); c.fillStyle = g; c.fill();
    c.fillStyle = grad(c, X, -428, 62, '#fbe0c6', '#edc19c', '#c48f68'); c.beginPath(); c.ellipse(X, -428, 46, 62, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.fillStyle = skin[1]; c.beginPath(); c.ellipse(X + s * 47, -424, 7, 14, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#3a2a24'; c.beginPath(); c.moveTo(X - 49, -426); c.bezierCurveTo(X - 62, -514, X + 62, -514, X + 49, -426); c.quadraticCurveTo(X + 42, -462, X + 14, -468); c.quadraticCurveTo(X - 26, -464, X - 40, -458); c.quadraticCurveTo(X - 46, -444, X - 49, -426); c.fill();
    c.fillStyle = '#33251f'; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 17, -424, 4.5, 0, TAU); c.fill(); } c.strokeStyle = '#a8604c'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(X, -404, 13, 0.35, Math.PI - 0.35); c.stroke();
  }

  /* asp＝高 ÷ 長；col＝極小時的色點 */
  const S = [
    { zh: '病毒', en: 'Virus', m: 1e-7, asp: 1, draw: virus, col: '#e88a4c' }, { zh: '黴漿菌', en: 'Mycoplasma', m: 2e-7, asp: 0.97, draw: myco, col: '#d98bb4' }, { zh: '大腸桿菌', en: 'E. coli', m: 2e-6, asp: 0.42, draw: ecoli, col: '#8fd07a' }, { zh: '葉綠體', en: 'Chloroplast', m: 5e-6, asp: 0.5, draw: chloroplast, col: '#6fb04a' },
    { zh: '草履蟲', en: 'Paramecium', m: 2e-4, asp: 0.42, draw: paramecium, col: '#c8d8a8' }, { zh: '成人身高', en: 'Adult height', m: 1.72, asp: 1, draw: adult, col: '#8fd8c0', up: true }, { zh: '大型藍鯨', en: 'Blue whale', m: 33, asp: 0.24, draw: whale, col: '#7fb2cc' },
    { zh: '水分子', en: 'Water molecule', m: 3e-10, asp: 0.85, draw: water, col: '#f472b6' }, { zh: '氫原子', en: 'Hydrogen atom', m: 1e-10, asp: 1, draw: atomH, col: '#f4f4ee' }
  ];
  /* 左端在 x、中線在 y，長度 px 個畫布單位 */
  function organism(c, i, x, y, px, t) {
    if (px < 0.5) return; const s = S[i]; if (px < 9) { c.fillStyle = s.col; c.beginPath(); if (s.up) c.ellipse(x + px / 2, y, Math.max(0.6, px * 0.13), px / 2, 0, 0, TAU); else c.ellipse(x + px / 2, y, px / 2, Math.max(0.6, px * s.asp / 2), 0, 0, TAU); c.fill(); return; }
    c.save(); c.translate(x, y); c.scale(px / 1000, px / 1000); s.draw(c, t); c.restore();
  }

  /* ───────── 尺：全長 span（公尺）固定占 880 寬；step 可指定大格的最小寬度 ───────── */
  const X0 = 40, RW = 880;
  const nice = v => { const n = Math.floor(Math.log10(v)), f = v / 10 ** n; return (f <= 1.0001 ? 1 : f <= 2.0001 ? 2 : f <= 5.0001 ? 5 : 10) * 10 ** n; };
  function ruler(c, y, h, span, unit, um, o) {
    o = o || {}; const k = RW / span, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f7ecc8'); g.addColorStop(0.2, '#ead9a4'); g.addColorStop(1, '#b99a5c'); rr(c, X0 - 16, y, RW + 32, h, 9); c.fillStyle = 'rgba(8,16,12,0.45)'; c.save(); c.translate(3, 5); c.fill(); c.restore(); c.fillStyle = g; c.fill(); c.strokeStyle = '#6d5526'; c.lineWidth = 2; c.stroke();
    const ux = X0 + RW + 8; c.save(); let z = 26 * Z; const uw = width(c, unit, z); c.textBaseline = 'middle';
    let step = nice(span * (o.min || 128 * Z) / RW); const lab = v => fmt(v / um, 6); while (step / span * RW < width(c, lab(Math.floor(span / step) * step), z) + 22) step = nice(step * 1.9);
    const sub = Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9)) === 2 ? 4 : 5, fine = step * k / (sub * 2) > 7 ? sub * 2 : sub; c.strokeStyle = '#3c2c10';
    for (let i = 0; i * step / fine <= span * 1.00001; i++) { const x = X0 + i * step / fine * k, M = i % fine === 0, mid = i % (fine / sub) === 0; c.lineWidth = M ? 3.5 : 2; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y + h * (M ? 0.42 : mid ? 0.28 : 0.17)); c.stroke(); }
    fade(c, o.a == null ? 1 : o.a, () => { for (let i = 0; i * step <= span * 1.00001; i++) { const s = lab(i * step), w = width(c, s, z), x = clamp(X0 + i * step * k - (i ? w / 2 : 4), X0 - 8, 1e4); if (x + w > ux - uw - 14) break; text(c, s, x, y + h - z * 0.5 - 3, '#2b1f0a', 26, 'left', 0, true); } text(c, unit, ux, y + h - z * 0.5 - 3, '#8c2f14', 26, 'right', 0, true); }); c.restore(); return step;
  }
  /* 尺度軌道：每一大格差十倍，從 100 m 到 0.1 nm；黃色游標＝現在這把尺的全長 */
  const TX = v => 64 + (2 - Math.log10(v)) * 69;
  function track(c, y, span, marks) {
    c.strokeStyle = 'rgba(182,201,191,0.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(TX(100), y); c.lineTo(TX(1e-10), y); c.stroke();
    for (let e = 2; e >= -10; e--) { const x = TX(10 ** e), M = [2, 0, -3, -6, -9].includes(e); c.lineWidth = M ? 4 : 2.5; c.beginPath(); c.moveTo(x, y - (M ? 11 : 7)); c.lineTo(x, y + (M ? 11 : 7)); c.stroke(); }
    [[100, '100 m'], [1, '1 m'], [1e-3, '1 mm'], [1e-6, '1 μm'], [1e-9, '1 nm']].forEach(p => text(c, p[1], TX(p[0]), y + 15 + 14 * Z, COL.dim, 23));
    const x0 = TX(0.1), x1 = TX(0.01); c.strokeStyle = COL.teal; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 + 3, y + 12); c.lineTo(x0 + 3, y + 18); c.lineTo(x1 - 3, y + 18); c.lineTo(x1 - 3, y + 12); c.stroke(); text(c, tr('10 倍', '×10'), (x0 + x1) / 2, y + 18 + 14 * Z, COL.teal, 22);
    for (const i of marks || []) ball(c, TX(S[i].m), y, 7, 'food'); const x = clamp(TX(span), TX(100), TX(1e-10)); c.fillStyle = COL.yellow; c.strokeStyle = COL.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x - 13, y - 22); c.lineTo(x + 13, y - 22); c.closePath(); c.fill(); c.stroke();
  }
  /* 縮放時從左邊往外飛的微粒：讓人感覺「鑽進去／退出來」 */
  function dust(c, log, H, cy) { for (let i = 0; i < 70; i++) { const d = frac(hash(i) * 7.3 - log * 0.8), r = 12 * Math.pow(100, d), a = (hash(i + 200) - 0.5) * 2.6, x = X0 + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (x < 0 || x > W || y < 0 || y > H) continue; c.fillStyle = 'rgba(214,244,232,' + 0.3 * Math.sin(d * Math.PI) + ')'; c.beginPath(); c.arc(x, y, 1 + 3.4 * d, 0, TAU); c.fill(); } }

  /* ───────── 模糊：縮小再放大（不用 ctx.filter，iPad 的 Safari 才看得到） ───────── */
  const canvas = (w, h) => { const n = doc.createElement('canvas'); n.width = Math.max(1, Math.round(w)); n.height = Math.max(1, Math.round(h)); return n; };
  function blur(src, px) { if (px < 0.8) return src; let w = src.width, cur = src; const end = Math.max(5, src.width / (px * 1.1)), sizes = []; const step = to => { const n = canvas(to, to), g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, cur.width, cur.height, 0, 0, n.width, n.height); cur = n; }; while (w / 2 > end) { w /= 2; sizes.push(w); step(w); } step(end); sizes.reverse().forEach(step); step(src.width); return cur; }

  root.ScaleArt = Object.assign({}, O, { W, COL, S, X0, RW, begin, bg, text, pill, leader, width, font, fmt, clean, sizeText, sizeOf, autoUnit, UNIT, times, organism, ruler, track, TX, dust, canvas, blur, sphere, grad, nice, zoom: () => Z });
})(window);
