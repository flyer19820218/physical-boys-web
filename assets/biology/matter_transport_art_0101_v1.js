/* ==================================================================
   生命的材料與細胞膜｜共用畫法（2027-01-01）  window.MatterArt
   ・分子造型全課一致：水＝粉紅氧＋兩顆白氫（約 104.5°）、氧氣＝兩顆粉紅氧、
     葡萄糖＝橘色六角形、胺基酸＝彩色圓珠、磷脂質＝圓頭＋兩條尾巴。
   ・這裡只有「怎麼畫」，沒有動畫迴圈；唯一的 requestAnimationFrame 在 matter_transport_v5.js。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, TAU = Math.PI * 2;
  const COL = { bg: '#0d201a', white: '#f6f3ea', dim: '#b6c9bf', yellow: '#fde047', teal: '#55e9ff', orange: '#ffad5c', green: '#7ee08f', red: '#ff8f95' };
  const tr = (zh, en) => ((doc.documentElement.lang || '').toLowerCase().startsWith('en') ? en : zh);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  /* 平滑的不規則漂動（約 -1～1），不重複、不抖動 */
  const wob = (i, t) => (Math.sin(t * (0.9 + 0.5 * hash(i)) + 9 * hash(i + 11)) + 0.7 * Math.sin(t * (1.9 + hash(i + 23)) + 7 * hash(i + 31)) + 0.4 * Math.sin(t * (3.7 + hash(i + 41)) + 5 * hash(i + 53))) / 1.7;

  /* ───────── 畫布：依顯示大小與螢幕像素決定解析度；內部座標固定 ───────── */
  const info = new WeakMap();
  function begin(cv, W, H) {
    let s = info.get(cv);
    if (!s) {
      s = { dirty: true, z: 1 }; info.set(cv, s);
      if (root.ResizeObserver) new root.ResizeObserver(() => { s.dirty = true; if (root.MatterTransport.wake) root.MatterTransport.wake(); }).observe(cv);
    }
    if (s.dirty || s.dpr !== root.devicePixelRatio) {
      const css = cv.getBoundingClientRect().width || W; s.dpr = root.devicePixelRatio; s.dirty = false;
      const k = clamp(Math.round(css * (s.dpr || 1) / W * 8) / 8, 1, 2.25);
      if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
      s.k = k; s.z = clamp(22 / (26 * css / W), 1, 1.3);       /* 畫布被縮小時，字反而放大 */
    }
    const c = cv.getContext('2d'); c.setTransform(s.k, 0, 0, s.k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); Z = s.z; return c;
  }
  let Z = 1;

  /* ───────── 文字 ───────── */
  const font = z => '700 ' + z + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  function text(c, str, x, y, col, size, al, max) {
    let z = (size || 26) * Z; c.save(); c.font = font(z); if (max) while (z > 23 * Z && c.measureText(str).width > max) c.font = font(--z);
    c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(11,26,21,0.88)'; c.strokeText(str, x, y);
    c.fillStyle = col || COL.white; c.fillText(str, x, y); const w = c.measureText(str).width; c.restore(); return w;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function pill(c, str, x, y, col, size, al, a) {
    a = a == null ? 1 : a; if (a <= 0.01) return 0; const z = (size || 26) * Z; c.save(); c.globalAlpha *= a; c.font = font(z);
    const w = c.measureText(str).width + 30, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
    c.fillStyle = 'rgba(11,26,21,0.86)'; rr(c, l, y - z / 2 - 8, w, z + 16, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
    c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(str, l + 15, y + 1); c.restore(); return w;
  }
  /* 引線標籤：字在 (x,y) 靠左，線從字尾拉到 (tx,ty) */
  function leader(c, str, x, y, tx, ty, col, a, al) {
    a = a == null ? 1 : a; if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.font = font(26 * Z); const w = c.measureText(str).width, sx = tx < x ? x - 8 : x + w + 8;
    c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, y); c.lineTo(tx, ty); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx, y); c.lineTo(tx, ty); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 5, 0, TAU); c.fill();
    text(c, str, x, y, col, 26, al || 'left'); c.restore();
  }

  /* ───────── 立體球：先畫好存起來，之後直接貼，光永遠從左上來 ───────── */
  const PAL = {
    O: ['#ffe0ee', '#f472b6', '#8f1f55'], H: ['#ffffff', '#f2ecd9', '#9a937f'], C: ['#b9c6cc', '#56656d', '#1d272b'], N: ['#cfdcff', '#5d7df0', '#22307e'],
    proton: ['#ffe2cf', '#ff8040', '#9a3c10'], neutron: ['#f1f4f2', '#a9b5b0', '#55615c'], electron: ['#e2fbff', '#4dd2ff', '#12628a'],
    solute: ['#ffe9c9', '#fb923c', '#9a4a0c'], dye: ['#ffd9de', '#f2607a', '#94203b'], head: ['#e6fff7', '#86d3c1', '#2c6a5d'], headBack: ['#b4ddd2', '#5fa797', '#235449'],
    hb: ['#ffc9c9', '#d83f4c', '#7a1622'], a0: ['#f0e6ff', '#b394ea', '#57358f'], a1: ['#d8fff0', '#4fc8a0', '#176a50'], a2: ['#fff3c4', '#eabf3c', '#8a6410'], a3: ['#ffdccd', '#ef8a6a', '#8e3a20'], a4: ['#d5ecff', '#5aaeea', '#1f5788']
  };
  const cache = {};
  function ball(c, x, y, r, kind, a) {
    if (r < 0.3) return; const b = r <= 8 ? 24 : r <= 24 ? 64 : 200, key = kind + b; let s = cache[key];
    if (!s) {
      s = cache[key] = doc.createElement('canvas'); s.width = s.height = 2 * b + 4; const g = s.getContext('2d'), p = PAL[kind], q = b + 2;
      const f = g.createRadialGradient(q - b * 0.36, q - b * 0.4, b * 0.04, q - b * 0.08, q - b * 0.1, b * 1.12); f.addColorStop(0, p[0]); f.addColorStop(0.36, p[1]); f.addColorStop(1, p[2]);
      g.fillStyle = f; g.beginPath(); g.arc(q, q, b, 0, TAU); g.fill();
      const h = g.createRadialGradient(q - b * 0.38, q - b * 0.45, 0, q - b * 0.38, q - b * 0.45, b * 0.34); h.addColorStop(0, 'rgba(255,255,255,0.85)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(0, 0, s.width, s.height);
    }
    const o = c.globalAlpha; if (a != null) c.globalAlpha = o * clamp(a, 0, 1);
    const d = r * (2 * b + 4) / (2 * b); c.drawImage(s, x - d, y - d, 2 * d, 2 * d); c.globalAlpha = o;
  }
  const HOH = 104.5 * Math.PI / 360;
  /* 全課唯一的水分子：r＝氧的半徑；rot＝轉動 */
  function water(c, x, y, r, rot, a) {
    const d = r * 1.22; for (const s of [-1, 1]) { const q = (rot || 0) + s * HOH; ball(c, x + Math.sin(q) * d, y - Math.cos(q) * d, r * 0.6, 'H', a); }
    ball(c, x, y, r, 'O', a);
  }
  function oxygen(c, x, y, r, rot, a) { const dx = Math.cos(rot) * r * 0.72, dy = Math.sin(rot) * r * 0.72; ball(c, x - dx, y - dy, r, 'O', a); ball(c, x + dx, y + dy, r, 'O', a); }
  /* 葡萄糖單元：有厚度的六角片 */
  function hex(c, x, y, r, rot, a) {
    const key = 'hex'; let s = cache[key];
    if (!s) {
      s = cache[key] = doc.createElement('canvas'); s.width = 160; s.height = 176; const g = s.getContext('2d');
      const path = (oy, k) => { g.beginPath(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](80 + Math.cos(q) * k, 80 + oy + Math.sin(q) * k); } g.closePath(); };
      g.lineJoin = 'round'; for (let o = 13; o > 0; o--) { path(o, 70); g.fillStyle = '#8f4d15'; g.fill(); }
      path(0, 70); const f = g.createLinearGradient(30, 14, 126, 146); f.addColorStop(0, '#ffe2ad'); f.addColorStop(0.45, '#f6a445'); f.addColorStop(1, '#cf7422'); g.fillStyle = f; g.fill();
      g.strokeStyle = '#ffe3b8'; g.lineWidth = 5; g.stroke(); path(0, 50); g.strokeStyle = 'rgba(130,66,14,0.4)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(58, 42, 22, 8, -0.5, 0, TAU); g.fill();
    }
    c.save(); if (a != null) c.globalAlpha *= clamp(a, 0, 1); c.translate(x, y); c.rotate(rot || 0); const k = r / 70; c.drawImage(s, -80 * k, -80 * k, 160 * k, 176 * k); c.restore();
  }
  const AA = ['a0', 'a1', 'a2', 'a0', 'a3', 'a4', 'a1', 'a0', 'a2', 'a4', 'a3', 'a1'];
  const rope = (c, x1, y1, x2, y2, w, col, hi) => { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); if (hi) { c.strokeStyle = hi; c.lineWidth = w * 0.35; c.beginPath(); c.moveTo(x1, y1 - w * 0.18); c.lineTo(x2, y2 - w * 0.18); c.stroke(); } };
  /* 摺疊的蛋白質：一條胺基酸長鏈彎折成緊密的一團。先用彈簧（相鄰相連）＋互斥＋往中心聚攏算出形狀，只算一次 */
  const folds = {};
  function foldShape(n) {
    if (folds[n]) return folds[n]; const P = [], H = Math.cbrt(n) * 0.5;
    for (let i = 0; i < n; i++) { const q = i * 1.15, y = (i / (n - 1) - 0.5) * 2 * H; P.push([Math.cos(q) * H * (0.5 + hash(i)), y + hash(i + 9) - 0.5, Math.sin(q) * H * (0.5 + hash(i + 4))]); }
    for (let it = 0; it < 260; it++) {
      const F = P.map(p => [-p[0] * 0.02, -p[1] * 0.02, -p[2] * 0.02]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = [0, 1, 2].map(k => P[j][k] - P[i][k]), l = Math.hypot(d[0], d[1], d[2]) || 0.01, f = j === i + 1 ? (l - 1) * 0.3 : l < 1.12 ? (l - 1.12) * 0.3 : 0; if (f) for (let k = 0; k < 3; k++) { F[i][k] += d[k] / l * f; F[j][k] -= d[k] / l * f; } }
      P.forEach((p, i) => { for (let k = 0; k < 3; k++) p[k] += F[i][k]; });
    }
    const m = Math.max(...P.map(p => Math.hypot(p[0], p[1], p[2]))); return (folds[n] = { P: P.map(p => p.map(v => v / m)), m });
  }
  function foldAt(i, n, R, spin) { const p = foldShape(n).P[i], a = Math.cos(spin), b = Math.sin(spin); return { x: R * (p[0] * a + p[2] * b), y: R * p[1], z: p[2] * a - p[0] * b }; }
  function beads(c, P, r) {       /* P:[{x,y,z,k}] 依前後順序畫珠子與連線 */
    const L = P.map((p, i) => ({ z: p.z, i })).concat(P.slice(1).map((p, i) => ({ z: (p.z + P[i].z) / 2 - 0.12, e: i }))).sort((a, b) => a.z - b.z);
    for (const o of L) if (o.e != null) { const p = P[o.e], q = P[o.e + 1]; if (q.link === false) continue; rope(c, p.x, p.y, q.x, q.y, r * 0.75, '#b9a6d8', 'rgba(255,255,255,0.4)'); } else { const p = P[o.i], s = r * (1 + 0.16 * p.z); ball(c, p.x, p.y, s, p.k || AA[o.i % AA.length]); if (p.z < 0) { c.fillStyle = 'rgba(16,34,40,' + 0.32 * Math.min(1, -p.z) + ')'; c.beginPath(); c.arc(p.x, p.y, s, 0, TAU); c.fill(); } }
  }
  function protein(c, x, y, R, t) { const n = 48, sp = 0.5 * Math.sin(t * 0.35) + 0.4, P = []; for (let i = 0; i < n; i++) { const p = foldAt(i, n, R, sp); p.x += x; p.y += y; P.push(p); } beads(c, P, R * 0.46 / foldShape(n).m); }
  /* 支鏈澱粉的一小段 */
  function starch(c, x, y, k, t) {
    const main = []; for (let i = 0; i < 17; i++) main.push([(i - 8) * 13.4, 14 + Math.sin(i * 0.62 + 0.4) * 8 + Math.sin(t * 0.8 + i * 0.3) * 1.6]);
    const paths = [main]; [3, 7, 11, 15].forEach((at, b) => { const s = main[at], p = [s]; for (let i = 1; i <= 5; i++) p.push([s[0] + i * 7.4, s[1] - i * 11.4 + Math.sin(t * 0.9 + b + i * 0.5) * i * 0.35]); paths.unshift(p); });
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(0.05 * Math.sin(t * 0.5));
    for (const p of paths) for (let i = 1; i < p.length; i++) rope(c, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 5, '#d99a4d');
    for (const p of paths) p.forEach((q, i) => { if (p !== main && !i) return; hex(c, q[0], q[1], 7.6, 0.3 * Math.sin(i * 1.7)); }); c.restore();
  }

  /* ───────── 磷脂雙層 ───────── */
  const ripple = (x, t) => 3.2 * Math.sin(x * 0.013 + t * 0.8) + 2 * Math.sin(x * 0.027 - t * 0.6);
  /* o = {x0,x1,yT,yB,t,skip(x),rows,step,r,gather(i,leaf)->{dx,dy,rot,a}} */
  function bilayer(c, o) {
    const st = o.step || 24, r = o.r || 10.5, t = o.t, mid = (o.yT + o.yB) / 2, rows = o.rows == null ? 3 : o.rows, skip = o.skip || (() => false);
    if (!o.gather) {
      c.beginPath(); for (let x = o.x0 - 20; x <= o.x1 + 20; x += 20) c.lineTo(x, o.yT + ripple(x, t)); for (let x = o.x1 + 20; x >= o.x0 - 20; x -= 20) c.lineTo(x, o.yB + ripple(x, t)); c.closePath();
      const g = c.createLinearGradient(0, o.yT, 0, o.yB); g.addColorStop(0, '#38584c'); g.addColorStop(0.5, '#1d362f'); g.addColorStop(1, '#38584c'); c.fillStyle = g; c.fill();
      for (let q = rows; q > 0; q--) for (let x = o.x0 + (q % 2) * st / 2; x <= o.x1; x += st) { const xx = x; if (o.skipBack ? o.skipBack(xx, q) : skip(xx)) continue; ball(c, xx, o.yT - q * r * 0.85 + ripple(xx + q * 15, t), r * (1 - q * 0.05), 'headBack', 1); }
    }
    let i = 0;
    for (let x = o.x0; x <= o.x1; x += st, i++) {
      if (skip(x)) continue;
      for (const s of [1, -1]) {
        const g = o.gather ? o.gather(i, s) : null, hx = x + (g ? g.dx : 0), hy = (s > 0 ? o.yT : o.yB) + ripple(x, t) + (g ? g.dy : 0), len = (mid - o.yT) - r * 0.6;
        c.save(); if (g) c.globalAlpha *= g.a; c.translate(hx, hy); if (g) c.rotate(g.rot); c.scale(1, s); c.lineCap = 'round';
        for (const pass of [['rgba(70,52,18,0.75)', 5.4], ['#e2c98a', 3]]) { c.strokeStyle = pass[0]; c.lineWidth = pass[1] * r / 10.5; c.beginPath(); for (const e of [-1, 1]) { const q = Math.sin(t * 1.9 + i * 0.9 + e) * 2.4; c.moveTo(e * r * 0.36, r * 0.6); c.bezierCurveTo(e * r * 0.6 + q, len * 0.4, e * r * 0.3 - q, len * 0.7, e * r * 0.5 + q * 0.7, len); } c.stroke(); }
        c.restore(); c.save(); if (g) c.globalAlpha *= g.a; ball(c, hx, hy, r, 'head'); c.restore();
      }
    }
  }
  function bg(c, W, H, a, b) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a || '#1b443c'); g.addColorStop(1, b || '#0c1f1a'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.4, W * 0.6); v.addColorStop(0, 'rgba(150,230,215,0.12)'); v.addColorStop(1, 'rgba(150,230,215,0)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
  const shadow = (c, x, y, w, k) => { c.save(); c.translate(x, y); c.scale(1, k || 0.2); const g = c.createRadialGradient(0, 0, w * 0.1, 0, 0, w); g.addColorStop(0, 'rgba(8,14,10,0.55)'); g.addColorStop(1, 'rgba(8,14,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); };
  function arrow(c, x1, y1, x2, y2, w, col, a) {
    const d = Math.hypot(x2 - x1, y2 - y1), h = w * 1.9; c.save(); if (a != null) c.globalAlpha *= a; c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(d - h, -w / 2); c.lineTo(d - h, -w * 1.1); c.lineTo(d, 0); c.lineTo(d - h, w * 1.1); c.lineTo(d - h, w / 2); c.lineTo(0, w / 2); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  }
  root.MatterArt = { TAU, COL, tr, clamp, lerp, ease, seg, hash, wob, begin, font, text, rr, pill, leader, ball, water, HOH, oxygen, hex, AA, rope, foldAt, beads, protein, starch, ripple, bilayer, bg, shadow, arrow, zoom: () => Z };
})(window);
