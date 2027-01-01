/* ==================================================================
   從一個細胞到一個生命｜共用畫法（2027-01-01）  window.OrgArt
   只有「怎麼畫」，沒有動畫迴圈；唯一的 requestAnimationFrame 在 organization_stage_0101_v1.js。
   畫風與同單元第 1 課（matter_transport_art_0101_v1.js）一致：光從左上來、深綠底、有厚度。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, TAU = Math.PI * 2, W = 900, H = 540;
  const COL = { white: '#f6f3ea', dim: '#b6c9bf', yellow: '#fde047', teal: '#55e9ff', orange: '#ffad5c', green: '#7ee08f', red: '#ff8f95', water: '#7fd4ff', ink: '#11261f' };
  const tr = (zh, en) => ((doc.documentElement.lang || '').toLowerCase().startsWith('en') ? en : zh);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  const es = (u, a, b) => ease(seg(u, a, b)), frac = v => v - Math.floor(v);
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const wob = (i, t) => (Math.sin(t * (0.9 + 0.5 * hash(i)) + 9 * hash(i + 11)) + 0.7 * Math.sin(t * (1.9 + hash(i + 23)) + 7 * hash(i + 31))) / 1.7;

  /* ───────── 畫布：解析度跟著顯示大小；內部座標固定 900×540 ───────── */
  const info = new WeakMap(); let Z = 1;
  function begin(cv, wake) {
    let s = info.get(cv);
    if (!s) { s = { dirty: true }; info.set(cv, s); if (root.ResizeObserver) new root.ResizeObserver(() => { s.dirty = true; wake(); }).observe(cv); }
    if (s.dirty || s.dpr !== root.devicePixelRatio) {
      const px = cv.getBoundingClientRect().width || W, css = px / (root.__tvZoom || 1); s.dpr = root.devicePixelRatio; s.dirty = false;
      s.k = clamp(Math.round(px * (s.dpr || 1) / W * 8) / 8, 1, 2.25);
      if (cv.width !== Math.round(W * s.k)) { cv.width = Math.round(W * s.k); cv.height = Math.round(H * s.k); }
      s.z = clamp(22 / (26 * css / W), 1, 1.3);          /* 畫布被縮小時，字反而放大，維持 22px 以上 */
    }
    const c = cv.getContext('2d'); c.setTransform(s.k, 0, 0, s.k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); Z = s.z; return c;
  }

  /* ───────── 文字 ───────── */
  const font = z => '700 ' + z + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  const fit = (c, str, size, max) => { let z = size * Z; c.font = font(z); if (max) while (z > 22 * Z && c.measureText(str).width > max) c.font = font(--z); return z; };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  function text(c, str, x, y, col, size, al, max) {
    c.save(); fit(c, str, size || 26, max); c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(11,26,21,0.88)'; c.strokeText(str, x, y);
    c.fillStyle = col || COL.white; c.fillText(str, x, y); const w = c.measureText(str).width; c.restore(); return w;
  }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function pill(c, str, x, y, col, size, al, a) {
    fade(c, a == null ? 1 : a, () => {
      const z = fit(c, str, size || 26, 800), w = c.measureText(str).width + 30, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
      c.fillStyle = 'rgba(11,26,21,0.88)'; rr(c, l, y - z / 2 - 8, w, z + 16, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
      c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(str, l + 15, y + 1);
    });
  }
  /* 引線標籤：al＝字的對齊；線從字的邊緣拉到 (tx,ty) */
  function leader(c, str, x, y, tx, ty, col, a, al) {
    fade(c, a == null ? 1 : a, () => {
      c.font = font(26 * Z); const w = c.measureText(str).width, mid = (al || 'center') === 'center', l = mid ? x - w / 2 : al === 'right' ? x - w : x;
      const side = tx < l - 20 ? -1 : tx > l + w + 20 ? 1 : 0, sx = side ? (side < 0 ? l - 8 : l + w + 8) : clamp(tx, l + 12, l + w - 12), sy = side ? y : y + (ty > y ? 1 : -1) * 17 * Z;
      for (const q of [['rgba(11,26,21,0.8)', 5.5], [col, 2.5]]) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke(); }
      c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 5, 0, TAU); c.fill(); text(c, str, x, y, col, 26, al || 'center');
    });
  }

  /* ───────── 基本立體 ───────── */
  const PAL = {
    O: ['#ffe0ee', '#f472b6', '#8f1f55'], C: ['#b9c6cc', '#56656d', '#1d272b'], water: ['#eafaff', '#5cc0f5', '#1b5f8c'], sugar: ['#ffe9c9', '#fb923c', '#9a4a0c'], food: ['#f3e2b8', '#b98d4a', '#5e421c'],
    signal: ['#fffde0', '#fde047', '#c48a10'], acid: ['#f4ffc4', '#b9d83a', '#5f7412'], mucus: ['#f4fffb', '#b9e6da', '#6aa695'], platelet: ['#fff0c8', '#d9b36a', '#8a6226'], nuc: ['#f0d6ff', '#a976cf', '#5a3580'], red: ['#ffd0c4', '#e14b3c', '#7c1710'], bact: ['#d9ffd0', '#6cbf5a', '#245f20']
  }, cache = {};
  function ball(c, x, y, r, kind, a) {
    if (r < 0.3) return; const b = r <= 8 ? 24 : r <= 24 ? 64 : 160, key = kind + b; let s = cache[key];
    if (!s) {
      s = cache[key] = doc.createElement('canvas'); s.width = s.height = 2 * b + 4; const g = s.getContext('2d'), p = PAL[kind], q = b + 2;
      const f = g.createRadialGradient(q - b * 0.36, q - b * 0.4, b * 0.04, q - b * 0.08, q - b * 0.1, b * 1.12); f.addColorStop(0, p[0]); f.addColorStop(0.36, p[1]); f.addColorStop(1, p[2]); g.fillStyle = f; g.beginPath(); g.arc(q, q, b, 0, TAU); g.fill();
    }
    const o = c.globalAlpha; if (a != null) c.globalAlpha = o * clamp(a, 0, 1); const d = r * (2 * b + 4) / (2 * b); c.drawImage(s, x - d, y - d, 2 * d, 2 * d); c.globalAlpha = o;
  }
  const o2 = (c, x, y, r, rot, a) => { const dx = Math.cos(rot) * r * 0.72, dy = Math.sin(rot) * r * 0.72; ball(c, x - dx, y - dy, r, 'O', a); ball(c, x + dx, y + dy, r, 'O', a); };
  const co2 = (c, x, y, r, rot, a) => { const dx = Math.cos(rot) * r * 1.5, dy = Math.sin(rot) * r * 1.5; ball(c, x - dx, y - dy, r, 'O', a); ball(c, x + dx, y + dy, r, 'O', a); ball(c, x, y, r * 1.05, 'C', a); };
  function drop(c, x, y, r, a) { fade(c, a == null ? 1 : a, () => { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.1, r * 0.1, x, y, r * 1.3); g.addColorStop(0, '#e6f8ff'); g.addColorStop(0.5, '#62c3f3'); g.addColorStop(1, '#226e9c'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - r * 1.7); c.bezierCurveTo(x + r * 0.35, y - r, x + r, y - r * 0.5, x + r, y + r * 0.12); c.arc(x, y + r * 0.12, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.35, y - r, x, y - r * 1.7); c.fill(); }); }
  function bg(c, a, b) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a || '#1b443c'); g.addColorStop(1, b || '#0c1f1a'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, W * 0.6); v.addColorStop(0, 'rgba(150,230,215,0.13)'); v.addColorStop(1, 'rgba(150,230,215,0)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
  /* 池水：淡藍綠＋漂浮的小顆粒 */
  function pond(c, t, drift) { bg(c, '#215f64', '#0f2c30'); for (let i = 0; i < 46; i++) { const x = ((hash(i) * 960 - (drift || 0) * (0.5 + hash(i + 9)) + 9600) % 960) - 30, y = 40 + hash(i + 3) * 490; c.fillStyle = 'rgba(214,244,232,' + (0.06 + 0.13 * hash(i + 5)) + ')'; c.beginPath(); c.arc(x + 5 * wob(i, t), y + 5 * wob(i + 70, t), 1.5 + 2.5 * hash(i + 7), 0, TAU); c.fill(); } }
  const shadow = (c, x, y, w, k) => { c.save(); c.translate(x, y); c.scale(1, k || 0.2); const g = c.createRadialGradient(0, 0, w * 0.1, 0, 0, w); g.addColorStop(0, 'rgba(8,14,10,0.55)'); g.addColorStop(1, 'rgba(8,14,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); };
  function arrow(c, x1, y1, x2, y2, w, col, a) { const d = Math.hypot(x2 - x1, y2 - y1), h = Math.min(w * 1.9, d); if (d < 2) return; fade(c, a == null ? 1 : a, () => { c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(d - h, -w / 2); c.lineTo(d - h, -w * 1.1); c.lineTo(d, 0); c.lineTo(d - h, w * 1.1); c.lineTo(d - h, w / 2); c.lineTo(0, w / 2); c.closePath(); c.fillStyle = col; c.fill(); }); }
  const line = (c, P, w, col) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
  const shape = (c, P) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  /* 折線上比例 q 的位置 */
  function along(P, q) { let L = 0; const D = P.slice(1).map((p, i) => { const d = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L += d; return d; }); let s = clamp(q, 0, 1) * L; for (let i = 0; i < D.length; i++) { if (s <= D[i] || i === D.length - 1) { const k = D[i] ? Math.min(1, s / D[i]) : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } s -= D[i]; } return P[0]; }
  /* 通過各點的平滑曲線（取樣） */
  function smooth(P, n) { const o = []; n = n || 10; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; }

  /* ───────── 細胞零件 ───────── */
  function nucleus(c, x, y, rx, ry, rot, a) { fade(c, a == null ? 1 : a, () => { c.translate(x, y); c.rotate(rot || 0); const g = c.createRadialGradient(-rx * 0.35, -ry * 0.4, 1, 0, 0, Math.max(rx, ry) * 1.1); g.addColorStop(0, '#f0d6ff'); g.addColorStop(0.45, '#a976cf'); g.addColorStop(1, '#5a3580'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = '#e6caff'; c.lineWidth = 1.6; c.stroke(); if (ry > 7) { c.fillStyle = '#4c2b6b'; c.beginPath(); c.arc(rx * 0.1, ry * 0.1, Math.min(rx, ry) * 0.33, 0, TAU); c.fill(); } }); }
  function chloro(c, x, y, rx, ry, rot, glow) { c.save(); c.translate(x, y); c.rotate(rot || 0); if (glow) { c.fillStyle = 'rgba(253,240,130,' + 0.35 * glow + ')'; c.beginPath(); c.ellipse(0, 0, rx + 6, ry + 6, 0, 0, TAU); c.fill(); } const g = c.createRadialGradient(-rx * 0.35, -ry * 0.45, 1, 0, 0, rx * 1.05); g.addColorStop(0, '#d2f58f'); g.addColorStop(0.5, '#5fae3b'); g.addColorStop(1, '#2b6323'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = '#2b5c22'; c.lineWidth = 1.2; c.stroke(); if (rx > 9) { c.strokeStyle = 'rgba(25,74,22,0.5)'; c.lineWidth = 1.5; for (const k of [-0.5, -0.15, 0.2, 0.55]) { const h = ry * 0.62 * Math.sqrt(1 - k * k); c.beginPath(); c.moveTo(k * rx, -h); c.lineTo(k * rx, h); c.stroke(); } } c.restore(); }
  /* 紅血球：雙凹圓盤、沒有細胞核；tilt 0＝正面、1＝側面；ox＝帶氧量 */
  function rbc(c, x, y, r, rot, tilt, ox) {
    const k = lerp(1, 0.36, clamp(tilt, 0, 1)); c.save(); c.translate(x, y); c.rotate(rot || 0);
    const A = ox == null || ox > 0.5, q = ox == null ? 1 : ox, mix = (p, s) => 'rgb(' + p.map((v, i) => Math.round(lerp(s[i], v, q))).join(',') + ')';
    c.fillStyle = mix([138, 20, 26], [70, 14, 34]); c.beginPath(); c.ellipse(0, r * 0.2 * tilt, r, r * k, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(-r * 0.3, -r * k * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, mix([255, 138, 120], [186, 84, 104])); g.addColorStop(0.55, mix([224, 54, 50], [140, 36, 62])); g.addColorStop(1, mix([160, 24, 30], [88, 18, 42])); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * k, 0, 0, TAU); c.fill();
    const d = c.createRadialGradient(r * 0.1, r * k * 0.14, 0, 0, 0, r * 0.6); d.addColorStop(0, mix([255, 168, 150], [196, 104, 124])); d.addColorStop(0.5, mix([216, 66, 58], [132, 42, 66])); d.addColorStop(1, mix([196, 38, 40], [116, 28, 52])); c.fillStyle = d; c.beginPath(); c.ellipse(0, 0, r * 0.58, r * k * 0.55, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(110,10,22,0.5)'; c.lineWidth = Math.max(1, r * 0.05); c.beginPath(); c.ellipse(0, 0, r * 0.58, r * k * 0.55, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.restore();
  }
  function wbc(c, x, y, r, t) { const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = r * (1 + 0.05 * Math.sin(a * 5 + t) + 0.04 * Math.sin(a * 3 - t * 1.3)); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } shape(c, P); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r * 1.1); g.addColorStop(0, '#fbfbff'); g.addColorStop(0.6, '#cfd3ea'); g.addColorStop(1, '#8b90b4'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.stroke(); line(c, [[x - r * 0.38, y - r * 0.12], [x, y + r * 0.2], [x + r * 0.36, y - r * 0.16]], r * 0.16, '#6b3f96'); for (const p of [[-0.4, -0.14], [0, 0.24], [0.38, -0.18]]) ball(c, x + p[0] * r, y + p[1] * r, r * 0.27, 'nuc'); }
  /* 骨骼肌纖維（一條＝一個細胞）：橫紋數目固定，所以縮短時橫紋靠得更近；細胞核有很多個、貼在邊緣 */
  function fiber(c, x0, x1, y, h, lit, seed) {
    const n = 26, L = x1 - x0; c.save(); rr(c, x0, y - h / 2, L, h, h * 0.42); const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#f6a59b'); g.addColorStop(0.3, '#e0766d'); g.addColorStop(1, '#8c3038'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 1; i < n; i++) { const x = x0 + L * i / n; c.strokeStyle = 'rgba(112,26,38,0.5)'; c.lineWidth = L / n * 0.36; c.beginPath(); c.moveTo(x, y - h / 2); c.quadraticCurveTo(x + h * 0.1, y, x, y + h / 2); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x0, y - h * 0.36, L, h * 0.12); if (lit) { c.fillStyle = 'rgba(253,224,71,' + 0.28 * lit + ')'; c.fillRect(x0, y - h, L, h * 2); } c.restore();
    for (let i = 0; i < 4; i++) { const s = (i + (seed || 0)) % 2 ? 1 : -1; nucleus(c, x0 + L * (0.15 + i * 0.235), y + s * h * 0.36, Math.min(15, h * 0.3), Math.min(6.4, h * 0.13)); }
    rr(c, x0, y - h / 2, L, h, h * 0.42); c.strokeStyle = '#ffc9c0'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  /* 柱狀的胃皮膜細胞：細胞核靠基部，黏液顆粒靠頂端 */
  function column(c, x, y, w, h, t, o) {
    o = o || {}; const top = y - h / 2, P = () => { c.beginPath(); c.moveTo(x - w / 2 + 3, y + h / 2); c.lineTo(x - w / 2, top + w * 0.16); c.quadraticCurveTo(x - w / 2, top, x - w / 2 + w * 0.16, top); c.quadraticCurveTo(x, top - w * 0.13, x + w / 2 - w * 0.16, top); c.quadraticCurveTo(x + w / 2, top, x + w / 2, top + w * 0.16); c.lineTo(x + w / 2 - 3, y + h / 2); c.closePath(); };
    P(); const g = c.createLinearGradient(x - w / 2, top, x + w / 2, y + h / 2); g.addColorStop(0, '#ffd9c2'); g.addColorStop(0.5, '#f0a184'); g.addColorStop(1, '#b9614f'); c.fillStyle = g; c.fill(); c.save(); c.clip(); const sh = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.8, 'rgba(90,20,20,0)'); sh.addColorStop(1, 'rgba(90,20,20,0.35)'); c.fillStyle = sh; c.fillRect(x - w, top - w, w * 2, h + w * 2);
    const n = o.gran == null ? 12 : o.gran; for (let i = 0; i < n; i++) { const q = frac(hash(i + 3) + t * 0.1), gy = top + h * lerp(0.4, 0.02, q), gx = x + w * 0.36 * (2 * hash(i + 31) - 1) * lerp(0.7, 1, q); ball(c, gx, gy, w * 0.052 * lerp(0.5, 1, q), 'mucus', Math.min(1, q * 4)); }
    c.restore(); nucleus(c, x, y + h * 0.24, w * 0.22, h * 0.1); P(); c.strokeStyle = o.stroke || '#ffe3d3'; c.lineWidth = o.lw || 2.5; c.stroke();
  }
  /* 柵狀葉肉細胞：細胞壁、大液胞、邊緣的葉綠體、細胞核在細胞質裡（不在液胞裡） */
  function palisade(c, x, y, w, h, t, glow, detail) {
    c.save(); rr(c, x - w / 2, y - h / 2, w, h, w * 0.3); c.fillStyle = '#4b6b3c'; c.fill(); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#cfe8b4'); g.addColorStop(1, '#86b877'); const b = w * 0.055; rr(c, x - w / 2 + b, y - h / 2 + b, w - 2 * b, h - 2 * b, w * 0.26); c.fillStyle = g; c.fill();
    const vx = w * 0.235, vy = h / 2 - w * 0.34; rr(c, x - vx, y - vy, vx * 2, vy * 2, vx * 0.8); const v = c.createLinearGradient(x - vx, 0, x + vx, 0); v.addColorStop(0, '#dff3fa'); v.addColorStop(1, '#93bfd2'); c.fillStyle = v; c.fill(); c.strokeStyle = 'rgba(240,252,255,0.8)'; c.lineWidth = w * 0.016; c.stroke();
    const m = Math.max(4, Math.round((h - w * 0.5) / (w * 0.24))), rx = w * 0.105, ry = w * 0.068; for (let i = 0; i < m; i++) for (const s of [-1, 1]) { const yy = y - h / 2 + w * 0.36 + i * (h - w * 0.72) / (m - 1); if (s > 0 && Math.abs(yy - (y + h * 0.16)) < w * 0.19) continue; chloro(c, x + s * w * 0.345, yy + 2 * wob(i + (s > 0 ? 40 : 0), t * 0.6) * w / 130, rx, ry, Math.PI / 2, glow); } for (const s of [-1, 1]) for (const q of [-0.15, 0.15]) chloro(c, x + q * w, y + s * (h / 2 - w * 0.18), rx, ry, 0, glow);
    nucleus(c, x + w * 0.325, y + h * 0.16, w * 0.095, w * 0.125); rr(c, x - w / 2, y - h / 2, w, h, w * 0.3); c.strokeStyle = '#bcdc96'; c.lineWidth = Math.max(2.5, w * 0.05); c.stroke(); c.restore();
  }
  /* 陽光：從左上斜斜照下來 */
  function sun(c, t, a) { fade(c, a == null ? 1 : a, () => { const g = c.createRadialGradient(40, 70, 6, 40, 70, 150); g.addColorStop(0, 'rgba(255,246,170,0.95)'); g.addColorStop(0.3, 'rgba(253,224,71,0.5)'); g.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = g; c.fillRect(0, 30, 200, 200); }); }
  function ray(c, x1, y1, x2, y2, t, a) { fade(c, a == null ? 1 : a, () => { const d = Math.hypot(x2 - x1, y2 - y1), P = []; for (let s = 0; s <= d - 16; s += 4) { const q = Math.sin(s * 0.16 - t * 8) * 5 * Math.min(1, (d - 16 - s) / 20); P.push([s, q]); } c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); line(c, P, 4, '#fde047'); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(d, 0); c.lineTo(d - 18, -9); c.lineTo(d - 18, 9); c.fill(); }); }
  /* 層次階梯：目前走到哪一層 */
  function ladder(c, L, on, k) { const n = L.length, gap = 30, w = (864 - gap * (n - 1)) / n; L.forEach((l, i) => { const x = 18 + i * (w + gap), a = i < on ? 1 : i === on ? k : 0, cur = i === on && k > 0.5; fade(c, 0.35 + 0.65 * a, () => { c.fillStyle = cur ? COL.yellow : '#1d4a40'; rr(c, x, 482, w, 46, 13); c.fill(); c.strokeStyle = a > 0.5 ? COL.yellow : 'rgba(182,201,191,0.6)'; c.lineWidth = 2.5; c.stroke(); const s = tr(l[0], l[1]); fit(c, s, 26, w - 10); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cur ? COL.ink : COL.white; c.fillText(s, x + w / 2, 506); }); if (i < n - 1) arrow(c, x + w + 4, 505, x + w + gap - 4, 505, 7, COL.yellow, i < on ? 1 : 0.25); }); }

  root.OrgArt = { W, H, TAU, COL, tr, clamp, lerp, ease, seg, es, frac, hash, wob, begin, font, fit, fade, text, rr, pill, leader, ball, o2, co2, drop, bg, pond, shadow, arrow, line, shape, along, smooth, nucleus, chloro, rbc, wbc, fiber, column, palisade, sun, ray, ladder, zoom: () => Z };
})(window);
