/* earth_landforms_2｜W5 動畫 ewWave「海浪怎麼雕刻海岸」實景 4 步
   1 海浪拍打岩岸（岩塊掉落）　2 海蝕洞→洞頂崩塌→崖面後退→海蝕平臺　3 海拱（岬角兩側蝕穿；拱頂塌了剩海蝕柱）　4 沙灘、沙洲
   岩石是真的立體形狀（距離函式逐像素光線行進，含影子），每個侵蝕階段先算成一張圖＋深度；
   海面每格用同一個鏡頭即時算，靠深度和岩石互相遮擋，浪一律往岸邊推進。draw 是純函式。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, C = W5.COL, W = 960, H = 540;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  const STEPS = [9.5, 10.5, 10.5, 10];

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261231; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const lat = (i, j) => RT[((j & 255) << 8) | (i & 255)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8, a = RT[r | p], d = RT[s | p], u = a + (RT[r | q] - a) * f; return u + (d + (RT[s | q] - d) * f - u) * g; };
  const fbm = (x, y, o) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
  let F1 = 0, F2 = 0, FI = 0, FX = 0, FY = 0;                                       /* vor() 的輸出 */
  const vor = (x, y) => { const ci = Math.floor(x), cj = Math.floor(y); F1 = F2 = 9;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const px = i + 0.1 + 0.8 * lat(i + 31, j + 77), py = j + 0.1 + 0.8 * lat(i + 131, j + 177), ux = px - x, uy = py - y, d = ux * ux + uy * uy; if (d < F1) { F2 = F1; F1 = d; FI = lat(i + 57, j + 211); FX = x - px; FY = y - py; } else if (d < F2) F2 = d; } F1 = Math.sqrt(F1); F2 = Math.sqrt(F2); };

  const store = {}, get = (k, f) => store[k] || (store[k] = f());
  /* 大圖用產生器逐列算：頁面閒著時一小段一小段先算好；還沒算完就要用，才一口氣補完 */
  const live = {}, GEN = {}, big = k => { if (store[k]) return store[k]; const it = live[k] || (live[k] = GEN[k]()); let q; do q = it.next(); while (!q.done); delete live[k]; return (store[k] = q.value); };
  const cvs = (w, h) => { const m = document.createElement('canvas'); m.width = w; m.height = h; return [m, m.getContext('2d', { willReadFrequently: true })]; };
  const h3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const path = (g, p, close) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(z), k = Math.floor(y); let f = x - i, g = z - j, h = y - k; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); h = h * h * (3 - 2 * h);
    const i0 = (i + k * 37) & 255, i1 = (i0 + 1) & 255, i2 = (i0 + 37) & 255, i3 = (i0 + 38) & 255, j0 = ((j + k * 71) & 255) << 8, j1 = (j0 + 256) & 65280, j2 = (j0 + 18176) & 65280, j3 = (j0 + 18432) & 65280;
    const a = RT[j0 | i0], b = RT[j0 | i1], c = RT[j1 | i0], d = RT[j1 | i1], p = RT[j2 | i2], q = RT[j2 | i3], r = RT[j3 | i2], t = RT[j3 | i3], u = a + (b - a) * f, v = p + (q - p) * f, m = u + (c + (d - c) * f - u) * g; return m + (v + (r + (t - r) * f - v) * g - m) * h; };
  const hyp = (a, b) => Math.sqrt(a * a + b * b);
  const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

  /* ═══ 文字 ═══ */
  function Tx(c, s, x, y, col, size, al, max, a) { if (a != null && a <= 0.01) return; while (max && size > 22 && W5.tw(c, s, size) > max) size--; c.save(); if (a != null) c.globalAlpha *= a; W5.label(c, s, x, y, col, size, al || 'center'); c.restore(); }
  const head = (c, zh, en, sub, col) => { const w = Math.max(W5.tw(c, L_(zh, en), 36), Math.min(560, W5.tw(c, sub, 28))) + 34; c.save(); c.fillStyle = 'rgba(11,26,21,0.72)'; W5.rr(c, 12, 14, w, 92, 14); c.fill(); c.restore(); Tx(c, L_(zh, en), 28, 41, C.yellow, 36, 'left', 560); Tx(c, sub, 28, 83, col || C.white, 28, 'left', 560); };
  /* 兩行說明牌：重點字＋白字；(px,py) 是牽引線指到的東西 */
  function note(c, a, x, y, t1, t2, col, px, py) {
    if (a <= 0.01) return; c.save(); c.globalAlpha = a; const w = Math.max(W5.tw(c, t1, 32), W5.tw(c, t2, 26)) + 30, x0 = Math.min(x, 948 - w);
    if (px != null) { const lx = Math.max(x0 + 14, Math.min(x0 + w - 14, px)), ly = py > y + 40 ? y + 82 : y; [['rgba(13,32,26,0.75)', 7], [col, 3]].forEach(([s, l]) => { c.strokeStyle = s; c.lineWidth = l; path(c, [[lx, ly], [px, py]]); c.stroke(); c.beginPath(); c.arc(px, py, 6, 0, TAU); c.stroke(); }); }
    c.fillStyle = 'rgba(11,26,21,0.80)'; W5.rr(c, x0, y, w, 82, 14); c.fill(); W5.label(c, t1, x0 + 15, y + 24, col, 32, 'left'); W5.label(c, t2, x0 + 15, y + 60, C.white, 26, 'left'); c.restore();
  }
  function arr(c, x0, y0, x1, y1, col) { const a = Math.atan2(y1 - y0, x1 - x0), q = Math.cos(a), s = Math.sin(a); W5.arrow(c, x0, y0, x1 + q * 6, y1 + s * 6, 'rgba(13,32,26,0.85)', 14, 33); W5.arrow(c, x0, y0, x1, y1, col, 8, 22); }

  /* ═══ 三個場景：鏡頭（水平看出去，hz＝海平線，ch＝鏡頭高，f＝焦距）、形狀、海底、顏色。y＝0 是平均海面 ═══ */
  const LG = (() => { const l = [-0.60, 0.60, -0.53], n = Math.hypot(...l); return l.map(v => v / n); })();       /* 陽光：左、上、從鏡頭這側來 */
  const LAY = Array.from({ length: 64 }, (_, i) => [hash(i + 12), hash(i + 90)]);
  const LVT = new Float32Array(6001); for (let i = 0; i <= 6000; i++) { const y = i / 100 - 12; LVT[i] = y / 2.3 + 0.30 * Math.sin(y * 1.15 + 1) + 0.13 * Math.sin(y * 2.3) + 20; } const LV = y => { const v = Math.max(0, Math.min(5998, (y + 12) * 100)), i = v | 0; return LVT[i] + (LVT[i + 1] - LVT[i]) * (v - i); };          /* 岩層編號：有厚有薄 */
  const layer = v => { v = LV(v); const i = Math.floor(v), f = v - i, a = LAY[i & 63][0]; return (f > 0.84 ? lerp(a, LAY[(i + 1) & 63][0], (f - 0.84) / 0.16) - (0.12 + 0.5 * LAY[i & 63][1] * LAY[i & 63][1]) * Math.sin((f - 0.84) / 0.16 * Math.PI) : a) * 0.75; };
  /* 垂直的裂縫（節理）把岩層切成一塊塊 */
  const joint = (u, v) => { const i = Math.floor(LV(v)), w = 4 + 8 * LAY[(i * 7 + 3) & 63][0], q = (u + 1.6 * n2(u / 1.7, v / 1.1)) / w + LAY[(i * 5) & 63][1] * 9, j = Math.floor(q), f = q - j, a = lat(j + 500, i), b = lat(j + 501, i), e = 0.5 / w; return lerp(a, b, ease((f - 1 + e) / e)) * 0.8 - 0.4 - (b > 0.45 && f > 1 - e ? 0.45 * Math.sin((f - 1 + e) / e * Math.PI) * (b - 0.3) : 0); };          /* 硬岩層凸、軟岩層凹、層面有縫 */
  const STR = ['#cfae7e', '#b48d5f', '#dcc294', '#9f8769', '#ab7850', '#c39c6c', '#8f7c69'].map(h3), GRASS = [h3('#6f9a48'), h3('#4f7a38'), h3('#94b05a')];
  const ell = (x, y, z, a, b, c) => (Math.sqrt(x * x / a / a + y * y / b / b + z * z / c / c) - 1) * Math.min(a, b, c);
  let LO = 0;                                                                                                     /* 1＝算影子時省略細節 */
  const rough = (x, y, z) => (n3(x / 7.5, y / 10, z / 7.5) - 0.5) * 4.6 + (LO ? 0 : (n3(x / 2.4 + 9, y / 3, z / 2.4) - 0.5) * 1.5);
  const BN = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + 0.4, y = -0.8 + i * 0.2, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const boul = (x, y, z, r, i) => { const l = Math.sqrt(x * x + y * y + z * z); if (l > r * 2 + 1) return l - r * 1.35; let m = -9; for (let j = 0; j < 9; j++) { const n = BN[j], q = x * n[0] + y * n[1] + z * n[2] - r * (0.72 + 0.4 * lat(i + 9, j)); if (q > m) m = q; } return smax(m, l - r * 1.12, 0.2) ; };
  const BOUL = Array.from({ length: 16 }, (_, i) => [hash(i + 3), hash(i + 33), 0.55 + 1.1 * hash(i + 63) * hash(i + 71)]);
  function rockCol(o, x, y, z, ny, top, wl) {                                                                     /* 岩層顏色＋頂上的草＋浸濕的崖腳 */
    const v = y + 0.07 * x + 0.8 * (n2(x / 9, z / 9) - 0.5), i = Math.floor(LV(v)), q = STR[Math.floor(LAY[i & 63][1] * 6.99)], g = 0.82 + 0.22 * n3(x * 1.6, y * 6, z * 1.6) + 0.14 * n2((x - 0.45 * z) * 6, y * 9), st = 1 - 0.20 * clamp01((n2((x - 0.45 * z) / 1.1, y / 9) - 0.6) * 5);
    let r = q[0] * g * st, G = q[1] * g * st, b = q[2] * g * st; const gr = y < top - 2.8 ? 0 : clamp01((y - top + 1.5 + 1.2 * (n3(x / 1.5, y, z / 1.5) - 0.5)) * 2) * clamp01((ny - 0.25) * 4);
    if (gr > 0) { const w = n2(x / 3, z / 3), h = GRASS[w > 0.6 ? 2 : w > 0.38 ? 0 : 1], k = 0.62 + 0.42 * n2(x * 5, z * 5); r = lerp(r, h[0] * k, gr); G = lerp(G, h[1] * k, gr); b = lerp(b, h[2] * k, gr); }
    const wet = y > wl + 0.7 ? 0 : clamp01((wl - y + 1.3 * (n2(x / 2, z / 2) - 0.5)) / 0.8); if (wet > 0) { const al = clamp01((n3(x / 2, y, z / 2) - 0.45) * 5) * clamp01(1 - y); r *= 1 - 0.32 * wet; G *= 1 - 0.27 * wet; b *= 1 - 0.24 * wet; r = lerp(r, 104, al * 0.55 * wet); G = lerp(G, 122, al * 0.55 * wet); b = lerp(b, 66, al * 0.55 * wet); }
    o[0] = r; o[1] = G; o[2] = b;
  }
  /* A：直線海崖。s 沿岸、d 向海；r＝崖面後退量、c＝洞的大小、nt＝崖腳凹槽 */
  const CA = 19, A_ = { f: 800, hz: 150, ch: 14, z0: 18, z1: 135, top: 21, gx: -90, gz: 14, gs: 0.6, P: 2.4, lam: 13, amp: 1.7 };
  A_.sd = [(X, Z) => 0.8 * X - 0.6 * Z, (X, Z) => 33.6 - 0.6 * X - 0.8 * Z]; A_.xz = (s, d) => [0.8 * s + 0.6 * (33.6 - d), 0.8 * (33.6 - d) - 0.6 * s];
  A_.st = [{ r: 0, c: 0, nt: 0.3 }, { r: 0, c: 0, nt: 1.6, scar: 1, b: 7 }, { r: 0, c: 0.34, nt: 2, scar: 1, b: 5 }, { r: 0, c: 0.56, nt: 2.2, scar: 1, b: 3 }, { r: 0, c: 0.78, nt: 2.4, scar: 1 }, { r: 0, c: 1, nt: 2.6, scar: 1 }, { r: 6.5, c: 0, nt: 1.2, b: 10 }, { r: 11.5, c: 0, nt: 1.4, b: 11 }, { r: 16, c: 0.72, nt: 1.8, b: 5 }];
  const yP = (s, d, r) => 0.45 - 0.075 * (d + r) + 0.5 * (n2(s / 2.2, d / 2.2) - 0.5) - 0.45 * clamp01((n2(s / 1.3 + 50, d / 1.3) - 0.72) * 5);
  A_.sdf = (X, y, Z, p) => { const s = 0.8 * X - 0.6 * Z, d = 33.6 - 0.6 * X - 0.8 * Z, sl = y > 2.5 ? y - 1.4 : Math.max(y - yP(s, d, p.r), d - 1.6 - 3.4 * (n2(s / 4, 7) - 0.5), -42 + 4 * (n2(d / 4, 3) - 0.5) - s);
    let v = d + p.r + 0.09 * y; const v0 = Math.max(v, -40 - s + 0.12 * y, y - 18.4); if (v0 > 5) return Math.min(v0 - 4, sl); const yl = y + 0.07 * s + 0.8 * (n2(s / 9, d / 9) - 0.5), g = rough(s, y, d) + layer(yl) + (LO ? 0 : joint(s + 0.6 * d, yl));
    v = smax(v - g, -40 - s - g + 0.12 * y, 3); if (y > 12.5) v = smax(v, y - 17 - 2.6 * (n2(s / 12, d / 12) - 0.5) - 1.0 * (n2(s / 2.5, d / 2.5) - 0.5), 1.6);
    if (v > sl + 3) return sl; if (y < 2.6) v = Math.max(v, -(hyp((y - 0.8) / 1.5, (d + p.r - 1.4) / (p.nt + 1.4)) - 1) * 1.5);
    if (p.scar && y > 2) v = Math.max(v, -ell(s + 27 + 0.3 * y, y - 8.6, d - 0.8, 5.2, 4.4, 3.2) - 0.5 * (n3(s, y, d) - 0.5));
    if (p.c && y < 8.5) v = Math.max(v, -ell(s + CA, y - 0.3, d + p.r - 1, 4.9 * p.c, 7.6 * p.c, 11 * p.c) - 1.1 * (n3(s / 1.6, y / 1.6, d / 1.6) - 0.5));
    v = Math.min(v, sl); if (p.b && y < 3) for (let i = 0; i < p.b; i++) { const B = BOUL[i], bs = s + 36 - 34 * B[0], bd = d + p.r - 1.2 - 3.4 * B[1], br = v + 1.6 * B[2] + 0.2; if (br > 0 && bs * bs + bd * bd > br * br) continue; const q = boul(s + 36 - 34 * B[0], y - 0.45 - B[2] * 0.3, d + p.r - 1.2 - 3.4 * B[1], B[2] * 1.15, i); if (q < v) v = q + 0.2 * (n3(s * 1.6, y * 1.6, d * 1.6) - 0.5); }
    return v; };
  A_.bed = (X, Z, p) => { const s = 0.8 * X - 0.6 * Z, d = 33.6 - 0.6 * X - 0.8 * Z; return d < 1.6 && s > -42 ? yP(s, d, p.r) : -9; };
  A_.col = (o, X, y, Z, ny) => rockCol(o, 0.8 * X - 0.6 * Z, y, 33.6 - 0.6 * X - 0.8 * Z, ny, 17, 1.7);

  /* B：岬角從右邊伸進海裡，洞的方向是遠近方向。p＝兩側各蝕進多深、w/h＝洞口大小、k＝拱頂塌掉 */
  const BXC = -3.5, B_ = { f: 880, hz: 238, ch: 8.4, z0: 26, z1: 100, top: 24, gx: -90, gz: 14, gs: 0.6, P: 2.4, lam: 12, amp: 1.4 };
  B_.st = [{ p: 0 }, { p: 2.6, w: 2.4, h: 3.4 }, { p: 4.0, w: 3.0, h: 4.6 }, { p: 5.4, w: 3.5, h: 5.6 }, { p: 7.4, w: 3.9, h: 6.4 }, { p: 11, w: 4.4, h: 7.6 }, { p: 18, w: 5.0, h: 8.8 }, { p: 30, w: 5.4, h: 9.8 }, { p: 0, k: 1 }];
  const bT = X => 5.2 + 0.13 * Math.max(0, X + 17), bA = (X, Z) => Math.abs(Z - 47 - 1.2 * Math.sin(X / 9)) - bT(X);
  B_.sdf = (X, y, Z, p) => { const a = bA(X, Z), e = -18 - X, u0 = Math.max(a, e), sl = y > 2 ? y - 0.6 : Math.max(u0 - 2.6 - 2 * (n2(X / 3, Z / 3) - 0.5), y + 0.55 - 0.6 * n2(X / 2, Z / 2)); const v0 = Math.max(a + 0.1 * y, e + 0.14 * y, y - 17 - 0.14 * (X + 18)); if (v0 > 5) return Math.min(v0 - 4, sl);
    const yl = y + 0.07 * (X + 40) + 0.8 * (n2((X + 40) / 9, Z / 9) - 0.5), g = 0.85 * rough(X + 40, y, Z) + layer(yl) + (LO ? 0 : joint(X + 0.6 * Z, yl)); let v = smax(a + 0.1 * y - g, e + 0.14 * y - g, 4); if (y > 10 + 0.14 * (X + 18)) v = smax(v, y - 14.6 - 0.14 * (X + 18) - 2.4 * (n2(X / 7, Z / 7) - 0.5) - (n2(X / 2.2, Z / 2.2) - 0.5), 2.2);
    if (y < 2.4) v = Math.max(v, -(hyp((y - 0.7) / 1.4, Math.max(-6, u0 - 1.2) / 2.4) - 1) * 1.4);
    if (p.p && y < 11 && Math.abs(X - BXC) < 7) { const n = 1.2 * (n3(X / 1.7, y / 1.7, Z / 1.7) - 0.5), t = bT(BXC), z = Z - 47 - 1.2 * Math.sin(BXC / 9); v = Math.max(v, -Math.min(ell(X - BXC, y, z + t + 0.6, p.w, p.h, p.p), ell(X - BXC, y, z - t - 0.6, p.w, p.h, p.p)) - n); }
    if (p.k && Math.abs(X - BXC) < 9) { const n = 1.6 * (n3(X / 2.4, y / 2.4, Z / 2.4) - 0.5); v = Math.max(v, 5.3 + 0.10 * Math.max(0, y - 5) - Math.abs(X - BXC) - n); for (let i = 0; i < 7; i++) { const B = BOUL[i], q = boul(X - BXC + 4.5 - 9 * B[0], y - 0.3, Z - 40.5 - 8 * B[1], B[2] * 1.4, i); if (q < v) v = q + 0.2 * (n3(X * 1.6, y * 1.6, Z * 1.6) - 0.5); } }
    return Math.min(v, sl); };
  B_.bed = (X, Z) => Math.max(bA(X, Z), -18 - X) < 2.6 ? -0.4 : -8;
  B_.col = (o, X, y, Z, ny) => rockCol(o, X + 40, y, Z, ny, 14.6 + 0.14 * (X + 18), 1.5);

  /* C：從空中斜看：左邊岬角、中間海灣、右邊河口。e＝離岸線（正＝陸地） */
  const C_ = { f: 800, hz: 44, ch: 58, z0: 84, z1: 640, top: 74, gx: -330, gz: 80, gs: 1.6, P: 2.6, lam: 11, amp: 0.85, aerial: 1 };
  C_.st = [{ g: 1 }];
  const HL = [[-74, 24, 88], [12, 13, 66]], hl = X => { let m = 0; HL.forEach(([x, w, a]) => { m = Math.max(m, a * Math.exp(-Math.pow(Math.abs(X - x) / w, 2.6))); }); return m; }, shoreZ = X => 208 - hl(X) + 7 * (n2(X / 14, 4) - 0.5) + 0.10 * Math.max(0, X - 40);
  const rivX = Z => 70 + 0.15 * (Z - 205) + 15 * Math.sin((Z - 205) / 34), BAR = [43, 124, 26, 5.6], barQ = (X, Z) => { const x = (X - BAR[0]) / BAR[2], z = (Z - BAR[1] + 7 * x * x - 2 * (n2(X / 7, 2) - 0.5)) / (BAR[3] * (1 + 0.35 * (n2(X / 9, 9) - 0.5))); return x * x + z * z; };
  const beach = X => clamp01(1 - Math.abs(X + 31) / 32), bayW = X => 27 * Math.pow(ease(beach(X) * 1.9), 0.9);
  function ground(X, Z, g) {                                                                                      /* g：沙堆積的程度 0..1 */
    const m = clamp01(hl(X) / 26), e = Z - shoreZ(X), sl = lerp(0.10, 0.5, m); let h;
    if (e < 0) h = Math.max(-7, e * sl - 0.2); else { h = lerp(Math.min(e * 0.12, 3.4), 9 * clamp01(e / 3.5) + Math.min(5, e * 0.12), m) + 40 * ease((e - 34 + 22 * m) / 170) * (0.35 + 1.1 * fbm(X / 60 + 3, Z / 60, 3)); }
    const rv = Math.abs(X - rivX(Z)), rw = 5 + 4 * clamp01(1 - (e + 4) / 30); if (e > -14 && rv < 140) { const k = ease((rv - rw) / (26 + 0.5 * Math.max(0, e - 20))); h = Math.min(h, lerp(-1.3, Math.max(h, 0.6), rv < rw ? 0 : Math.max(k, clamp01((rv - rw) * 0.3) * 0.13))); if (rv < rw) h = Math.min(h, -1.3); }
    if (g > 0) { const bw = bayW(X); if (bw > 1 && e > -bw - 30 && e < 24) h = Math.max(h, lerp(-3.6, 0, g) + 0.085 * Math.min(26, e + bw) * g + (e < -bw ? (e + bw) * 0.04 : 0)); const q = barQ(X, Z); if (q < 4) h = Math.max(h, lerp(-4.2, 1.5, g) - 1.5 * q); }
    return h;
  }
  /* 每 2 單位一格的地面高度上限：離地還遠時直接大步前進，不必細算 */
  const HX = 400, HZ = 300, FX_ = 480, FZ_ = 380, grid = (nx, nz, x0, z0, st) => { const a = new Float32Array(nx * nz); for (let j = 0, n = 0; j < nz; j++) for (let i = 0; i < nx; i++, n++) a[n] = ground(x0 + i * st, z0 + j * st, 1); return a; };
  const bil = (a, nx, u, v) => { const i = u | 0, j = v | 0, f = u - i, g = v - j, n = j * nx + i, p = a[n] + (a[n + 1] - a[n]) * f; return p + (a[n + nx] + (a[n + nx + 1] - a[n + nx]) * f - p) * g; };
  let CT = null, CA_ = null, CF = null; const top = () => { CA_ = grid(HX, HZ, -400, 60, 2); CF = grid(FX_, FZ_, -120, 80, 0.5); const b = new Float32Array(HX * HZ); for (let j = 1; j < HZ - 1; j++) for (let i = 1; i < HX - 1; i++) { let m = -9; for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) m = Math.max(m, CA_[(j + q) * HX + i + r]); b[j * HX + i] = m + 2; } return b; };
  const gnd = (X, Z) => { const u = (X + 120) * 2, v = (Z - 80) * 2; if (u >= 0 && v >= 0 && u < FX_ - 1 && v < FZ_ - 1) return bil(CF, FX_, u, v); const a = (X + 400) / 2, b = (Z - 60) / 2; return a >= 0 && b >= 0 && a < HX - 1 && b < HZ - 1 ? bil(CA_, HX, a, b) : ground(X, Z, 1); };
  C_.sdf = (X, y, Z) => { if (!CT) CT = top(); const ti = ((X + 400) / 2 + 0.5) | 0, tj = ((Z - 60) / 2 + 0.5) | 0; if (ti > 0 && tj > 0 && ti < HX - 1 && tj < HZ - 1) { const m = CT[tj * HX + ti]; if (y > m + 0.6) return Math.max(0.42 * (y - m), 0.5); } let h = gnd(X, Z); if (h > 4.5 && y < h + 2.2) { vor(X / 2.1, Z / 2.1); h += (1.0 - 2 * F1 * F1 + 1.6 * (n2(X / 5, Z / 5) - 0.5)) * clamp01((h - 4.5) / 3); } return (y - h) * (h > 1.5 ? 0.42 : 0.7); };
  C_.bed = (X, Z) => ground(X, Z, 0); C_.bed1 = (X, Z) => ground(X, Z, 1);
  C_.col = (o, X, y, Z, ny) => { const m = clamp01(hl(X) / 26), e = Z - shoreZ(X), n = n2(X / 2, Z / 2), sand = (e < 9 + 14 * n2(X / 7, 6) && bayW(X) > 1 && y < 3.1 + n) || barQ(X, Z) < 4;
    if (sand) { const k = (0.94 + 0.12 * n2(X * 3, Z * 3)) * lerp(0.72, 1, clamp01((y - 0.12) * 2.4)); o[0] = 240 * k; o[1] = 212 * k; o[2] = 160 * k; }
    else if (y > 4.6 && !(m > 0.3 && y < 11 && ny < 0.6)) { vor(X / 2.1, Z / 2.1); const k = 0.74 + 0.22 * FI + 0.28 * n2(X / 6, Z / 6), w = n2(X / 26, Z / 26); o[0] = lerp(62, 108, w) * k; o[1] = lerp(112, 148, w) * k; o[2] = lerp(58, 70, w) * k; }
    else if (m > 0.3 && y < 12) { const q = STR[Math.floor(LAY[(Math.floor(y / 1.6 + n) + 20) & 63][1] * 6.99)], k = (0.8 + 0.4 * n3(X, y * 2, Z)) * (y < 1.3 ? 0.68 : 1); o[0] = q[0] * k; o[1] = q[1] * k; o[2] = q[2] * k; }
    else { const w = clamp01((y - 0.7) * 1.2 + n - 0.5), fd = n2(Math.floor(X / 9) * 3.3, Math.floor(Z / 9) * 5.1), k = 0.88 + 0.24 * n2(X, Z); o[0] = lerp(178, lerp(126, 168, fd), w) * k; o[1] = lerp(158, lerp(164, 182, fd), w) * k; o[2] = lerp(112, lerp(82, 98, fd), w) * k; } };
  const SCN = { A: A_, B: B_, C: C_ };
  const pr = (S, X, y, Z) => [480 + S.f * X / Z, S.hz + S.f * (S.ch - y) / Z];

  /* ═══ 光線行進：算出岩石的圖＋深度 ═══ */
  /* 分兩趟，省掉絕大多數計算：
     lowG　四分之一解析度：找到岩面、算影子和遮蔽（也當作還沒算好時先頂著的圖）
     fullG 0.85 倍解析度（崩塌途中一閃而過的兩張 0.6 倍）：從 lowG 的深度旁邊出發，走幾步就到岩面，只算法線和顏色；影子用 lowG 的內插
     同一處海岸的下一個侵蝕階段（bs）只重算有變動的地方，其餘直接複製前一階段 */
  const L3 = 4, SCL = { A6: 0.6, A7: 0.6 }, LW = W / L3, LH = H / L3, YLO = S => S.aerial ? -1.7 : -3;
  const baseOf = (k, i) => k === 'A' ? (i >= 1 && i <= 5 ? i - 1 : -1) : k === 'B' && i > 0 ? i - 1 : -1;
  const force = (k, i, X, y) => k === 'A' ? i === 1 && y < 4 : i === 8 && Math.abs(X - BXC) < 8.5;                    /* 新加了落石的地方一定重算 */
  const pack = (m, sc, D, NW, NH, S, x) => { const LD = new Float32Array(QW * QH);
    for (let j = 0; j < QH; j++) for (let i = 0; i < QW; i++) { const jj = Math.min(NH - 1, Math.floor((j + 0.5) / QH * NH)), ii = Math.min(NW - 1, Math.floor((i + 0.5) / QW * NW)); let z = D[jj * NW + ii]; if (z > 1e5 && j * 2 > S.hz) for (let b = Math.max(0, jj - 2); b <= Math.min(NH - 1, jj + 2); b++) for (let a = Math.max(0, ii - 2); a <= Math.min(NW - 1, ii + 2); a++) { const q = D[b * NW + a]; if (q < z && S.ch - ((b + 0.5) / sc - S.hz) * q / S.f < (S.aerial ? 2 : -0.5)) z = q; } LD[j * QW + i] = z; }
    return Object.assign({ m, sc, D, LD, NW, NH }, x); };
  const zEnd = (S, dy) => Math.min(S.z1, dy < 0 ? (S.ch - YLO(S)) / -dy : (S.top - S.ch) / Math.max(1e-6, dy));
  const N_ = [0, 0, 0], O_ = [0, 0, 0];
  function normal(S, p, X, y, z, e, v0) { const F = S.sdf; let nx = F(X + e, y, z, p) - v0, ny = F(X, y + e, z, p) - v0, nz = F(X, y, z + e, p) - v0; if (!S.aerial) { const q = 0.7 * e; const u = (X - 0.55 * z) * 3.1, w = y * 4.3; nx += q * (n2(u, w) - 0.5); ny += q * (n2(u + 40, w) - 0.5); } const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; N_[0] = nx / l; N_[1] = ny / l; N_[2] = nz / l; }
  function paint(S, d, t, X, y, z, a, sh, ao) { const nx = N_[0], ny = N_[1], nz = N_[2], dl = Math.max(0, nx * LG[0] + ny * LG[1] + nz * LG[2]) * sh, sk = (0.62 + 0.38 * ny) * ao, r = (S.aerial ? 1.1 : 0.98) * dl, fg = S.aerial ? 0.42 * clamp01((z - 170) / 420) : 0.16 * clamp01((z - 40) / 60), o = O_; S.col(o, X, y, z, ny);
    d[t] = lerp(o[0] * (r + 0.44 * sk + 0.06 * ao), 190, fg); d[t + 1] = lerp(o[1] * (r * 0.95 + 0.48 * sk + 0.055 * ao), 214, fg); d[t + 2] = lerp(o[2] * (r * 0.84 + 0.56 * sk + 0.05 * ao), 224, fg); d[t + 3] = 255 * a; }
  function* lowG(k, i) {
    const S = SCN[k], p = S.st[i], F = S.sdf, bi = baseOf(k, i), P0 = bi < 0 ? null : S.st[bi], B = bi < 0 ? null : big('q' + k + bi), n = LW * LH, E = L3 / S.f, [m, g] = cvs(LW, LH), im = g.createImageData(LW, LH), d = im.data, D = new Float32Array(n).fill(1e6), SH = new Float32Array(n), AO = new Float32Array(n), CH = new Uint8Array(n).fill(1);
    if (B) { d.set(B.px); D.set(B.D); SH.set(B.SH); AO.set(B.AO); }
    for (let j = 0; j < LH; j++) { const dy = -((j + 0.5) * L3 - S.hz) / S.f; let za = S.z0; if (dy > 0 && S.ch + dy * S.z0 > S.top) continue; if (S.ch > S.top && dy < 0) za = Math.max(za, (S.ch - S.top) / -dy); const zb = zEnd(S, dy);
      for (let e = 0; e < LW; e++) { const q = j * LW + e, dx = ((e + 0.5) * L3 - 480) / S.f;
        if (B) { const z = D[q] > 1e5 ? 42 : D[q], X = dx * z, y = S.ch + dy * z; if (!force(k, i, X, y) && (D[q] > 1e5 || Math.abs(F(X, y, z, p) - F(X, y, z, P0)) < 0.02)) { CH[q] = 0; continue; } D[q] = 1e6; d[q * 4 + 3] = 0; }
        const ln = Math.sqrt(1 + dx * dx + dy * dy); let z = za, hit = 0; for (let s = 0; s < 130 && z < zb; s++) { const v = F(dx * z, S.ch + dy * z, z, p); if (v < z * E * 0.3) { hit = 1; break; } z += Math.max(v * 0.72, z * E * 0.3) / ln; } if (!hit && z >= zb) continue;
        const X = dx * z, y = S.ch + dy * z; normal(S, p, X, y, z, z * E * 0.6, F(X, y, z, p)); const nx = N_[0], ny = N_[1], nz = N_[2]; LO = 1; let sh = 1, ao = 0.92;
        for (let t = 0.9, s = 0; s < 9 && t < 20; s++) { const v = F(X + LG[0] * t + nx * 0.2, y + LG[1] * t + ny * 0.2, z + LG[2] * t + nz * 0.2, p); sh = Math.min(sh, 0.62 + 2.6 * v / t); if (sh < 0.02 || y + LG[1] * t > S.top) break; t += Math.max(0.5 + t * 0.16, v * 0.9); } sh = clamp01(sh); if (S.aerial) sh = 0.4 + 0.6 * sh;
        if (!S.aerial) { ao = 0; for (let t = 0.7, w = 0.5; t < 7; t *= 2.4, w *= 0.8) ao += w * clamp01(F(X + nx * t, y + ny * t, z + nz * t, p) / t); ao = clamp01(0.24 + ao / 1.2); const fl = 0.36 * clamp01(ao * 1.6 - 0.6); sh = fl + (1 - fl) * sh; } LO = 0;
        D[q] = z; SH[q] = sh; AO[q] = ao; paint(S, d, q * 4, X, y, z, 1, sh, ao); }
      yield; }
    /* 影子抹平一點，放大後才不會一格一格 */
    const SB = new Float32Array(n); for (let j = 0, q = 0; j < LH; j++) for (let e = 0; e < LW; e++, q++) { const z = D[q]; if (z > 1e5) continue; let a = 0, w = 0; for (let b = Math.max(0, j - 1); b <= Math.min(LH - 1, j + 1); b++) for (let c = Math.max(0, e - 1); c <= Math.min(LW - 1, e + 1); c++) { const r = b * LW + c; if (Math.abs(D[r] - z) < z * 0.03) { a += SH[r]; w++; } } SB[q] = a / w; }
    g.putImageData(im, 0, 0); return pack(m, 1 / L3, D, LW, LH, S, { px: d, SH, SB, AO, CH });
  }
  function* fullG(k, i) {
    const S = SCN[k], p = S.st[i], F = S.sdf, bi = baseOf(k, i), B = bi < 0 ? null : big(k + bi), Q = big('q' + k + i), sc = SCL[k + i] || 0.85, NW = Math.round(W * sc), NH = Math.round(H * sc), E = 1 / (S.f * sc), [m, g] = cvs(NW, NH), im = g.createImageData(NW, NH), d = im.data, D = new Float32Array(NW * NH).fill(1e6), w = [0, 0, 0, 0], id = [0, 0, 0, 0]; let CH = null;
    if (B) { d.set(B.px); D.set(B.D); CH = new Uint8Array(LW * LH); for (let j = 0; j < LH; j++) for (let e = 0; e < LW; e++) if (Q.CH[j * LW + e]) for (let b = Math.max(0, j - 2); b <= Math.min(LH - 1, j + 2); b++) for (let a = Math.max(0, e - 2); a <= Math.min(LW - 1, e + 2); a++) CH[b * LW + a] = 1; }
    for (let j = 0; j < NH; j++) { const dy = -((j + 0.5) / sc - S.hz) / S.f, zb = zEnd(S, dy), lj = (j + 0.5) / sc / L3 - 0.5, j0 = Math.max(0, Math.floor(lj)), j1 = Math.min(LH - 1, j0 + 1), fj = clamp01(lj - j0), jc = ((j + 0.5) / sc / L3) | 0; let did = 0;
      for (let e = 0; e < NW; e++) { if (CH && !CH[jc * LW + (((e + 0.5) / sc / L3) | 0)]) continue; const n = j * NW + e, li = (e + 0.5) / sc / L3 - 0.5, i0 = Math.max(0, Math.floor(li)), i1 = Math.min(LW - 1, i0 + 1), fi = clamp01(li - i0); did = 1;
        id[0] = j0 * LW + i0; id[1] = j0 * LW + i1; id[2] = j1 * LW + i0; id[3] = j1 * LW + i1; let mi = 1e6, mx = 0, miss = 0; for (let q = 0; q < 4; q++) { const z = Q.D[id[q]]; if (z > 1e5) miss++; else { if (z < mi) mi = z; if (z > mx) mx = z; } }
        if (B) { D[n] = 1e6; d[n * 4 + 3] = 0; } if (miss === 4) continue;
        const dx = ((e + 0.5) / sc - 480) / S.f, ln = Math.sqrt(1 + dx * dx + dy * dy); let z = Math.max(S.z0, mi - (mx - mi) * 0.5 - mi * E * 2.5), mn = 9, mz = z, hit = 0, a = 1, vv = 0;
        for (let s = 0; s < 70 && z < zb; s++) { const v = F(dx * z, S.ch + dy * z, z, p), q = v / (z * E); if (q < mn) { mn = q; mz = z; vv = v; } if (q < 0.45) { hit = 1; break; } z += Math.max(v * 0.8, z * E * 0.5) / ln; }
        if (!hit) { if (z < zb && mn < 8) z = mz; else if (mn > 1.1 || S.ch + dy * mz < YLO(S) + 0.5) continue; else { z = mz; a = clamp01(1.25 - mn); } }
        const X = dx * z, y = S.ch + dy * z; w[0] = (1 - fi) * (1 - fj); w[1] = fi * (1 - fj); w[2] = (1 - fi) * fj; w[3] = fi * fj; let sh = 0, ao = 0, ws = 0; for (let q = 0; q < 4; q++) { const r = id[q], zl = Q.D[r]; if (zl > 1e5) continue; const u = (w[q] + 0.001) / (0.02 + Math.pow(Math.abs(zl - z) / (z * 0.012), 2)); sh += u * Q.SB[r]; ao += u * Q.AO[r]; ws += u; }
        normal(S, p, X, y, z, Math.max(0.05, z * E * 0.9), vv); paint(S, d, n * 4, X, y, z, a, sh / ws, ao / ws); if (a > 0.5 || y < -0.5 || S.aerial) D[n] = z; }
      if (did || !(j & 31)) yield; }
    if (B) { B.px = null; if (!['A0', 'A1', 'B7'].includes(k + bi)) B.D = null; }
    g.putImageData(im, 0, 0); return pack(m, sc, D, NW, NH, S, { px: i + 1 < S.st.length && baseOf(k, i + 1) === i ? d : null });
  }
  const QW = 480, QH = 270;                                                                                        /* 海面用的低解析度 */
  Object.keys(SCN).forEach(k => SCN[k].st.forEach((p, i) => { GEN[k + i] = () => fullG(k, i); GEN['q' + k + i] = () => lowG(k, i); GEN['g' + k + i] = () => mapsG(k, i); }));
  /* 還沒算好的階段先用四分之一解析度頂著（很快），算好就換成清楚的 */
  const stage = (k, i) => store[k + i] || big('q' + k + i);
  /* 離岸距離、海底高度的地圖（每階段一份） */
  const GN = 300, maps = (k, i) => big('g' + k + i);
  function* mapsG(k, i) { const S = SCN[k], p = S.st[i], D = new Float32Array(GN * GN), B = new Float32Array(GN * GN), B1 = S.bed1 ? new Float32Array(GN * GN) : null, F = S.aerial ? new Float32Array(GN * GN) : null; let sh = null;
    if (S.aerial) { sh = []; for (let X = -330; X < 330; X += 1.6) sh.push([X, shoreZ(X)]); }
    for (let j = 0, n = 0; j < GN; j++, yield) for (let e = 0; e < GN; e++, n++) { const X = S.gx + e * S.gs, Z = S.gz + j * S.gs; B[n] = S.bed(X, Z, p); if (B1) B1[n] = S.bed1(X, Z);
      if (sh) { let q = 1e9; if (Z < 250) for (let c = Math.max(0, (e - 60)), c1 = Math.min(sh.length, e + 60); c < c1; c++) { const a = sh[c][0] - X, b = sh[c][1] - Z, r = a * a + b * b; if (r < q) q = r; } let v = 60; if (Z < 250) { v = 0; for (let c = Math.max(0, e - 90), c1 = Math.min(sh.length, e + 90); c < c1; c += 2) v += Math.exp(-Math.hypot(sh[c][0] - X, sh[c][1] - Z) / 13); v = -13 * Math.log(v + 1e-9) + 30; } F[n] = v; D[n] = Z > shoreZ(X) ? 0 : Math.min(120, Math.sqrt(q)); } else { const dd = k === 'A' ? Math.max(33.6 - 0.6 * X - 0.8 * Z, -40 - 0.8 * X + 0.6 * Z) : Math.max(bA(X, Z), -18 - X); D[n] = dd > 8 ? dd - 2 : dd < -7 - (p.r || 0) - (p.c || 0) * 11 - (p.p || p.k ? 9 : 0) ? 0 : S.sdf(X, 0.1, Z, p); } }
    const E = sh ? D : D.slice(); if (!sh) for (let j = 0, n = 0; j < GN; j++) for (let e = 0; e < GN; e++, n++) { const X = S.gx + e * S.gs, Z = S.gz + j * S.gs, d = k === 'A' ? A_.sd[1](X, Z) : bA(X, Z), q = k === 'A' ? -40 - A_.sd[0](X, Z) : -18 - X; D[n] = q > 0 ? Math.hypot(Math.max(0, d), q) : k === 'A' ? d : Math.max(0, d); }
    return { D, B, B1, E, F: F || D }; }

  /* ═══ 天空 ═══ */
  const sky = k => get('sky' + k, () => { const S = SCN[k], h = S.hz + 8, [m, g] = cvs(480, Math.ceil(h / 2)), im = g.createImageData(m.width, m.height), A = [h3('#3f86b6'), h3('#9ccbdc'), h3('#e9f1e6')], sd = k.charCodeAt(0) * 7;
    for (let j = 0, t = 0; j < m.height; j++) for (let i = 0; i < 480; i++, t += 4) { const v = clamp01(j * 2 / S.hz), q = v < 0.55 ? 0 : 1, f = q ? (v - 0.55) / 0.45 : v / 0.55, z = 1 / (1.12 - v * 0.95), cl = clamp01((fbm((i - 240) / 90 * z + sd, z * 2.4 + sd, 5) - 0.5) * 5) * (1 - 0.55 * v) * 0.85, ds = 0.9 + 0.1 * fbm((i - 230) / 70 * z + sd, z * 2.5 + sd, 3);
      for (let c = 0; c < 3; c++) im.data[t + c] = lerp(lerp(A[q][c], A[q + 1][c], f), 252 * ds, cl); im.data[t + 3] = 255; }
    g.putImageData(im, 0, 0); if (k !== 'C') { [[0.5, 'rgba(150,180,186,0.9)', 9], [1, 'rgba(112,146,146,0.95)', 0]].forEach(([q, col, o]) => { g.fillStyle = col; g.beginPath(); g.moveTo(-1, h); for (let i = 0; i <= 480; i += 2) { const e = (k === 'A' ? 150 : 330) - i + o * 8; g.lineTo(i, S.hz / 2 - (6 * (1 - q) + 17 * q) * ease(e / 130) * (0.45 + 0.9 * fbm(i / 40 + sd + o, 2, 5)) + (e < 0 ? 9 : 0)); } g.lineTo(481, h); g.fill(); }); }
    return { m, h: m.height * 2 }; });

  /* ═══ 海面 ═══ */
  const LACE = (() => { const n = 256, T = new Uint8Array(n * n), P = 16; const f = (x, y, s, o) => { const ci = Math.floor(x), cj = Math.floor(y); let a = 9, b = 9; for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const u = (i + s) % s, v = (j + s) % s, d = Math.hypot(i + lat(u + o, v) - x, j + lat(u, v + o + 50) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) T[j * n + i] = 255 * clamp01(0.62 * Math.sqrt(f(i / n * P, j / n * P, P, 3)) + 0.45 * Math.sqrt(f(i / n * 38, j / n * 38, 38, 90)) - 0.05); return T; })();
  const RIP = (() => { const n = 256, T = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let q = 0, a = 0.5, p = 16; q < 4; q++, a *= 0.55, p *= 2) { const x = i / n * p, y = j / n * p, I = Math.floor(x), J = Math.floor(y); let f = x - I, g = y - J; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const R = (u, v) => RT[((v % p) + q * 64) % 256 * 256 + u % p]; s += a * lerp(lerp(R(I, J), R(I + 1, J), f), lerp(R(I, J + 1), R(I + 1, J + 1), f), g); } T[j * n + i] = s - 0.5; } return T; })();
  const CRT = new Float32Array(1025); for (let i = 0; i <= 1024; i++) { const v = i / 1024; CRT[i] = v < 0.45 ? Math.pow(Math.cos(v / 0.45 * Math.PI / 2), 1.6) : Math.pow(Math.max(0, Math.cos((1 - v) / 0.26 * Math.PI / 2)) * (v > 0.74 ? 1 : 0), 2); }          /* 浪形：前坡陡、後坡緩 */
  const buf = [0, 1].map(() => { const [m, g] = cvs(QW, QH), im = g.createImageData(QW, QH); return { m, g, im, u: new Uint32Array(im.data.buffer) }; }), HC = new Float32Array(700);
  const smp = (T, x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = (j & 255) << 8, b = ((j + 1) & 255) << 8, p = i & 255, q = (i + 1) & 255, u = T[a | p], v = T[b | p]; return u + (T[a | q] - u) * f + (v - u + (u - T[a | q] - v + T[b | q]) * f) * g; };
  /* 沉積的沙：哪些像素看到的是沙，以及那裡原來／後來的高度 */
  const sandPx = k => { const st = stage(k, 0); return get('spx' + st.sc, () => { const o = []; for (let n = 0; n < QW * QH; n++) { const z = st.LD[n]; if (z > 1e5) continue; const X = ((n % QW) * 2 + 1 - 480) / C_.f * z, a = ground(X, z, 0), b = ground(X, z, 1); if (b - a > 0.02) o.push([n, a, b]); } o.LC = st.LD.slice(); o.forEach(q => { o.LC[q[0]] = 1e6; }); return o; }); };
  function sea(k, i, t, wl, o, i2) {
    const S = SCN[k], M = maps(k, i), LD = stage(k, i).LD, LC = k === 'C' ? sandPx(k).LC : stage(k, i2 == null ? i : i2).LD, U = buf[0].u, V = buf[1].u, ZS = S.zs || (S.zs = (() => { const a = []; for (let r = QH + 14; r > S.hz / 2 + 0.6; r -= r > S.hz / 2 + 26 ? 1 : 0.5) a.push(S.f * S.ch / (r * 2 - S.hz)); return a; })()), g = o && o.g || 0, air = S.aerial, isA = k === 'A', tw = t / S.P, ia = air ? 0.25 : 1, FS = air ? 1.3 : 6, RS = air ? 1.3 : 5;
    U.fill(0); V.fill(0); HC.fill(0); const nz = ZS.length, drift = t * 0.35;
    for (let c = 0; c < QW; c++) { const dx = (c * 2 + 1 - 480) / S.f; let yb = QH, hp = 0, sk = 1, pR = -1, pG = 0, pB = 0;
      for (let q = 0; q < nz; q++) { const z = ZS[q], r0 = Math.round((S.hz + S.f * (S.ch - wl) / z) / 2);
        if (r0 < QH - 5 && r0 > 5 && LC[(r0 - 5) * QW + c] < z - 2 && LC[r0 * QW + c] < z - 2 && LC[(r0 + 4) * QW + c] < z - 2 && LD[r0 * QW + c] < z - 2) { if (r0 - 2 < yb) yb = r0 - 2; sk = 1; HC[q] = 99; continue; }          /* 整個被岩石擋住，不用算 */
        const X = dx * z, gx = (X - S.gx) / S.gs, gz = (z - S.gz) / S.gs; let D = 60, bed = -9, E = 60, F = 60;
        if (gx >= 0 && gz >= 0 && gx < GN - 1.01 && gz < GN - 1.01) { const a = gx | 0, b = gz | 0, n = b * GN + a, fx = gx - a, fz = gz - b, w0 = (1 - fx) * (1 - fz), w1 = fx * (1 - fz), w2 = (1 - fx) * fz, w3 = fx * fz, T = M.D; D = T[n] * w0 + T[n + 1] * w1 + T[n + GN] * w2 + T[n + GN + 1] * w3; if (D < 14) { const G = M.B, I = M.E; bed = G[n] * w0 + G[n + 1] * w1 + G[n + GN] * w2 + G[n + GN + 1] * w3; E = I[n] * w0 + I[n + 1] * w1 + I[n + GN] * w2 + I[n + GN + 1] * w3; } else E = D; F = D; if (air) { const G = M.B, J = M.B1, P = M.F; F = P[n] * w0 + P[n + 1] * w1 + P[n + GN] * w2 + P[n + GN + 1] * w3; bed = G[n] * w0 + G[n + 1] * w1 + G[n + GN] * w2 + G[n + GN + 1] * w3; if (g > 0) bed += (J[n] * w0 + J[n + 1] * w1 + J[n + GN] * w2 + J[n + GN + 1] * w3 - bed) * g; } }
        if (E < 0) E = 0; const Dp = D > 0 ? D : 0, far = clamp01(1 - (z - (air ? 260 : 60)) / (air ? 300 : 170)), wob = (n2(X * ia / 9 + 5, z * ia / 9) - 0.5) * 0.55, ph0 = F / S.lam + tw + wob + 9, ph = ph0 - Math.floor(ph0), shelf = isA ? clamp01((2.6 - D) / 4) : 0;
        const cr = CRT[(ph * 1024) | 0], calm = air ? lerp(1, 0.3, clamp01((z - 138) / 40) * (D < 70 ? 1 : 0)) : 1, amp = S.amp * (0.34 + 0.66 * Math.exp(-Dp * Dp * (air ? 0.004 : 0.006))) * calm * (1 - 0.5 * shelf) * (o && o.k != null ? o.k : 1) * (0.7 + 0.6 * n2(X * ia / 13 + 40, z * ia / 13 + tw * 0.3));
        const r1 = smp(RIP, X * RS * 0.5 + t * 4, z * RS + t * 9), r2 = smp(RIP, X * RS * 0.17 - t * 5 + 90, z * RS * 0.31 - t * 3), h = amp * cr + 0.32 * (r2 + 0.4 * r1) * (air ? 0.6 : 1);
        const ys = (S.hz + S.f * (S.ch - wl - h) / z) / 2, top = Math.max(0, Math.ceil(ys - 0.5)), sx = HC[q] > 50 ? 0 : (h - HC[q]) * S.f / (2 * z), sz = !sk ? (h - hp) / Math.max(0.02, z - ZS[q - 1]) : 0; HC[q] = h; hp = h; sk = 0; if (top >= yb) continue;
        const dep = wl + h - bed;
        /* 泡沫：浪頭翻白、浪過後的泡沫、貼著岩石和淺灘的白邊 */
        const nr = clamp01(1 - (Dp - 1) / 8), edge = Math.exp(-E / (air ? 1.5 : 0.8)), shal = air ? clamp01(1 - dep / 0.7) * clamp01(dep * 6) : 0, trail = Math.exp(-ph * 3.4);
        let fo = (cr * cr * (air ? 1.05 * nr : 1.1 * clamp01(1.1 - Dp / 9)) + trail * nr * (0.62 + 0.25 * shelf) + edge * (air ? 0.5 : 0.34 + 0.3 * trail)) * calm + shal * (0.28 + 0.5 * cr) * (air ? 1 : 0); if (!air) fo += clamp01(cr - 0.9) * 4 * far * clamp01((n2(X / 5 + 9, z / 5 + tw * 0.5) - 0.62) * 6);
        const la = smp(LACE, X * FS - drift * 8, z * FS + drift * 6) / 255, f = clamp01((fo * 1.3 - la * 0.98) * 2.0) * (0.35 + 0.65 * Math.max(far, 0.25));
        const sl = clamp01(0.40 + sz * 0.5 + r1 * 0.55 * far - sx * 0.22 + (air ? 0.3 * cr * calm : 0)), sh = clamp01(1 - dep / 3), gl = clamp01(z / (air ? 620 : 260)) * 0.55, sp = clamp01((r1 + r2 * 0.7 + sx * 0.12 - 0.27) * 5) * 0.5 * (1 - gl);
        let R = lerp(lerp(12, 74, sl), 92, sh * 0.75), G = lerp(lerp(74, 158, sl), 178, sh * 0.75), B = lerp(lerp(104, 184, sl), 168, sh * 0.75); R = lerp(R, 158, gl) + 170 * sp; G = lerp(G, 200, gl) + 120 * sp; B = lerp(B, 214, gl) + 90 * sp;
        const fc = 238 + 16 * cr - 40 * la; R = Math.min(255, lerp(R, fc, f)); G = Math.min(255, lerp(G, fc + 4, f)); B = Math.min(255, lerp(B, fc + 3, f)); if (pR < 0) { pR = R; pG = G; pB = B; }
        const al = Math.round(255 * clamp01(Math.max(f, (air ? 0.25 : 0.36) + dep * (air ? 0.52 : 0.34)) * (air ? 1 : clamp01(dep * 5 + 0.3)))), m = yb - top;
        for (let r = yb - 1, w = 1; r >= top; r--, w++) { const n = r * QW + c, v = w / m, rgb = ((pB + (B - pB) * v) << 16) | ((pG + (G - pG) * v) << 8) | (pR + (R - pR) * v); U[n] = rgb | 0xff000000; if (LD[n] < 1e5 && z < LD[n] + 0.25) V[n] = rgb | (al << 24); } yb = top; pR = R; pG = G; pB = B; }
    }
    if (air) { const P = sandPx(k); for (let q = 0; q < P.length; q++) { const [n, a, b] = P[q], h = a + (b - a) * g - wl; if (h > 0.05) { V[n] = 0; continue; } const v = Math.round(255 * clamp01((0.05 - h) * 2.2) * clamp01(0.62 - h * 0.25)); V[n] = (U[n] & 0xffffff) | (v << 24); } }
    buf.forEach(b => b.g.putImageData(b.im, 0, 0));
  }


  /* ═══ 浪花 ═══ */
  const puff = i => get('pf' + i, () => { const [m, g] = cvs(64, 64), im = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const r = Math.hypot(x - 32, y - 32) / 32, a = clamp01((1 - r) * 1.5 + (fbm(x / 9 + i * 20, y / 9, 4) - 0.62) * 2.6) * clamp01((1 - r) * 5), t = (y * 64 + x) * 4, s = 236 + 19 * clamp01(1 - (x + y - 20) / 90); im.data[t] = s; im.data[t + 1] = s + 3; im.data[t + 2] = s + 4; im.data[t + 3] = 245 * a; } g.putImageData(im, 0, 0); return m; });
  /* pts：崖腳上的點 [X,Z,強度]；一次拍打在 e 秒前 */
  function splash(c, S, pts, e, seed, k, wl) {
    if (e < -0.12 || e > 2.3) return; c.save();
    pts.forEach(([X, Z, w], j) => { const n = Math.round(11 * w * k); for (let i = 0; i < n; i++) { const s = seed * 91 + j * 23 + i, v = (4.5 + 8.5 * Math.pow(hash(s), 1.4)) * Math.sqrt(k) * (0.7 + 0.3 * w), T = e - 0.16 * hash(s + 7) + 0.1; if (T < 0) continue; const y = wl + 0.4 + v * T - 5.6 * T * T; if (y < wl - 0.5) continue;
      const q = pr(S, X + (hash(s + 17) - 0.5) * 3.4 + S.off[0] * T * 1.7 * hash(s + 5), y, Z + S.off[1] * T * 1.7 * hash(s + 5) - 0.5), u = S.f / Z, r = u * (0.55 + 1.0 * T) * (0.6 + 0.8 * hash(s + 27)); c.globalAlpha = clamp01(1.1 - T / 1.25); c.drawImage(puff(s % 5), q[0] - r, q[1] - r, r * 2, r * 2);
      c.fillStyle = '#f4fbfa'; for (let b = 0; b < 3; b++) { const a = hash(s * 3 + b) * TAU, d = r * (0.9 + 1.3 * hash(s * 5 + b)); c.beginPath(); c.arc(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.9 - 2, 0.8 + 1.5 * hash(s + b), 0, TAU); c.fill(); } } }); c.restore();
  }
  A_.off = [-0.6, -0.8]; B_.off = [-0.1, -0.95]; C_.off = [0, -1];
  const footA = r => Array.from({ length: 13 }, (_, i) => { const s = -38 + 3.3 * i, q = A_.xz(s, -r + 1.0); return [q[0], q[1], 0.55 + 0.75 * hash(i + 4)]; }), footB = k => Array.from({ length: 13 }, (_, i) => { const X = -18 + 3.6 * i; return [X, 47 + 1.2 * Math.sin(X / 9) - bT(X) - 0.8, k && Math.abs(X - BXC) < 5 ? 0 : 0.5 + 0.7 * hash(i + 40)]; });
  function impacts(c, S, pts, u, k, wl) { if (k < 0.05) return; const n = Math.floor(u / S.P); [n - 1, n, n + 1].forEach(j => { if (j < 0) return; splash(c, S, pts, u - j * S.P, j + 1, k * (0.8 + 0.4 * hash(j + 60)), wl); }); }

  /* ═══ 崩落：前後兩個階段相差的那一塊岩石，切成碎塊往下掉 ═══ */
  function pieces(k, a, b, n) { const A = stage(k, a), B = stage(k, b), full = store[k + a] && store[k + b], mk = () => { const S = SCN[k], sc = A.sc, w = A.NW, h = A.NH, bx = B.NW / w, src = A.m.getContext('2d').getImageData(0, 0, w, h).data, id = new Int8Array(w * h).fill(-1), sd = [], pt = []; let x0 = w, x1 = 0, y0 = h, y1 = 0;
      for (let j = 0, i = 0; j < h; j++) for (let e = 0; e < w; e++, i++) { const z = A.D[i]; if (z > 1e5 || B.D[Math.min(B.NH - 1, Math.floor(j * bx)) * B.NW + Math.min(B.NW - 1, Math.floor(e * bx))] - z < 0.7) continue; if (S.ch - (j / sc - S.hz) * z / S.f < 1.2) continue; id[i] = 99; pt.push(i); x0 = Math.min(x0, e); x1 = Math.max(x1, e); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
       for (let q = 0; q < n; q++) { const i = pt[Math.floor(hash(q * 3 + a * 17 + 5) * pt.length)]; sd.push([i % w / sc, Math.floor(i / w) / sc]); } const bb = sd.map(() => [w, h, 0, 0, 0, 0]);
      pt.forEach(i => { const X = i % w / sc, Y = Math.floor(i / w) / sc, wx = X + 40 * (fbm(X / 30, Y / 30, 3) - 0.5), wy = Y + 40 * (fbm(X / 30 + 50, Y / 30, 3) - 0.5); let q = 0, m = 1e9; for (let j = 0; j < n; j++) { const d = Math.hypot(wx - sd[j][0], (wy - sd[j][1]) * 1.25); if (d < m) { m = d; q = j; } } id[i] = q; const t = bb[q], e = i % w, j = (i / w) | 0; if (e < t[0]) t[0] = e; if (j < t[1]) t[1] = j; if (e > t[2]) t[2] = e; if (j > t[3]) t[3] = j; t[4] += A.D[i]; t[5]++; });
      const [rm, rg] = cvs(w, h), ri = rg.createImageData(w, h); ri.data.set(src); for (let i = 0; i < w * h; i++) if (id[i] >= 0 || A.D[i] > 1e5) ri.data[i * 4 + 3] = 0; rg.putImageData(ri, 0, 0);
      const L = bb.map((t, q) => { if (t[5] < 60 * sc * sc) return null; const cw = t[2] - t[0] + 1, ch = t[3] - t[1] + 1, [m, g] = cvs(cw, ch), im = g.createImageData(cw, ch); for (let j = 0; j < ch; j++) for (let e = 0; e < cw; e++) { const i = (j + t[1]) * w + e + t[0]; if (id[i] !== q) continue; const p = (j * cw + e) * 4, s = i * 4; im.data[p] = src[s]; im.data[p + 1] = src[s + 1]; im.data[p + 2] = src[s + 2]; im.data[p + 3] = src[s + 3]; } g.putImageData(im, 0, 0); return { m, x: t[0] / sc, y: t[1] / sc, w: cw / sc, h: ch / sc, z: t[4] / t[5], q }; }).filter(Boolean).sort((p, q) => q.z - p.z); L.rest = rm; return L; }; return full ? get('pc' + k + a, mk) : get('pq' + k + a + !!store[k + a] + !!store[k + b], mk); }
  const fallT = (S, p, e) => { const d = e - 0.34 * hash(p.q + 21) - 0.28 * clamp01(1 - (p.y + p.h) / 420); return d; };
  function collapse(c, k, a, b, e, n) {                                                                            /* e：開始崩落後幾秒 */
    if (e < 0 || e > 2.6) return; const S = SCN[k], L = pieces(k, a, b, n), ra = 1 - sm(0.6, 1.3, e); if (ra > 0) { c.save(); c.globalAlpha = ra; c.drawImage(L.rest, 0, 0, W, H); c.restore(); } L.forEach(p => { const d = fallT(S, p, e), wy = S.hz + S.f * S.ch / (p.z - 1), dy = d > 0 ? 0.5 * 11 * d * d * S.f / p.z : 0, x = p.x + p.w / 2, y = p.y + p.h / 2 + dy; if (y - p.h / 2 > wy + 4) return; c.save(); c.beginPath(); c.rect(0, 0, W, wy + 3); c.clip(); const eg = p.x + p.w > W - 3 ? 0 : 1; c.translate(x + (d > 0 ? eg * S.off[0] * d * 24 : 1.2 * Math.sin(e * 60 + p.q)), y); c.rotate(d > 0 ? eg * (hash(p.q + 3) - 0.5) * 0.9 * d : 0); c.drawImage(p.m, -p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }); }
  function collapseSplash(c, k, a, b, e, n) { if (e < 0 || e > 2.5) return; const S = SCN[k]; pieces(k, a, b, n).forEach(p => { const wy = S.hz + S.f * S.ch / (p.z - 1), t = Math.sqrt(Math.max(0, (wy - p.y - p.h * 0.7)) * p.z / S.f * 2 / 11), z = p.z - 1.4, X = (p.x + p.w / 2 - 480) * z / S.f; splash(c, S, [[X, z, 0.55 + Math.min(1.1, p.w / 110)]], fallT(S, p, e) - t, p.q + 40, 0.8, 0); }); }

  /* 組合一格畫面：階段 v 可為小數（中間用淡化過渡）；mid 在海面蓋上去之前畫（崩落的岩塊） */
  function scene(c, k, v, t, wl, o) {
    const S = SCN[k], n = S.st.length, a = Math.min(n - 1, Math.floor(v)), f = v - a, near = f > 0.5 ? a + 1 : a, sk = sky(k); c.drawImage(sk.m, 0, 0, W, sk.h); sea(k, near, t, wl, o, f > 0.004 ? a + 1 : a); c.drawImage(buf[0].m, 0, 0, W, H);
    const im = i => c.drawImage(stage(k, i).m, 0, 0, W, H); if (f > 0.004) { im(a + 1); c.save(); c.globalAlpha = 1 - f; im(a); c.restore(); } else im(a);
    if (o && o.mid) o.mid(); c.drawImage(buf[1].m, 0, 0, W, H);
  }
  const place = (c, zh, en, a, x) => Tx(c, L_(zh, en), x || 480, 512, C.white, 28, 'center', 900, a);
  const dash = (c, pts, a) => { if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.setLineDash([11, 8]); for (const [s, l] of [['rgba(13,32,26,0.7)', 7], [C.white, 3.5]]) { c.strokeStyle = s; c.lineWidth = l; path(c, pts); c.stroke(); } c.restore(); };

  /* ═══ 1 海浪拍打岩岸 ═══ */
  function s1(c, u, tx) {
    const T = 4.95; scene(c, 'A', u < T ? 0 : 1, u, 0, { mid: () => collapse(c, 'A', 0, 1, u - T, 7) }); impacts(c, A_, footA(0), u, 1.08, 0); collapseSplash(c, 'A', 0, 1, u - T, 7); if (!tx) return;
    const a = sm(0.5, 0.9, u) * (1 - sm(4.4, 4.8, u)); if (a > 0.01) { c.save(); c.globalAlpha = a; arr(c, 96, 352, 236, 352, C.teal); Tx(c, L_('海浪', 'Waves'), 166, 312, C.teal, 34); c.restore(); }
    note(c, sm(1.0, 1.4, u) * (1 - sm(4.4, 4.8, u)), 24, 396, L_('挾帶泥、沙、礫石', 'Mud, sand and gravel'), L_('像砂紙一樣磨、撞崖腳', 'grind and batter the cliff foot'), C.yellow, null);
    note(c, sm(6.2, 6.6, u), 24, 380, L_('岩塊掉落', 'Rocks fall'), L_('崖腳也被磨凹了', 'The cliff foot is worn in too'), '#ffb07a', 432, 268);
    const s = u < 5 ? [L_('一波又一波，不停衝擊海崖', 'Wave after wave pounds the cliff'), C.white] : [L_('岩石裂開，掉進海裡', 'Rock breaks off into the sea'), '#ffb07a']; head(c, '海浪拍打岩岸', 'Waves strike the cliff', s[0], s[1]);
  }

  /* ═══ 2 海蝕洞與海蝕平臺 ═══ */
  const edge0 = (r, y) => { const o = []; for (let s = -38; s <= 12; s += 1.5) { const q = A_.xz(s, -r + 1.2 - (y > 5 ? 0.8 : 0)); if (q[1] > 16) o.push(pr(A_, q[0], y, q[1])); } return o; };
  function s2(c, u, tx) {
    const K = [[4.8, 5, 6, 14], [6.0, 6, 7, 12], [7.2, 7, 8, 12]], v = u >= 7.2 ? 8 : u >= 6 ? 7 : u >= 4.8 ? 6 : 1 + 4 * clamp01((u - 0.5) / 3), r = A_.st[Math.floor(v)].r, wl = -1.75 * sm(8.0, 9.1, u), run = u + 0.6;
    scene(c, 'A', v, run, wl, { mid: () => K.forEach(q => collapse(c, 'A', q[1], q[2], u - q[0], q[3])) }); impacts(c, A_, footA(r), run - r * A_.P / A_.lam, 1.0 * (1 - sm(7.6, 8.4, u)), wl); impacts(c, A_, footA(-1.6), run + 0.3, 0.32 * sm(8.2, 9, u), wl); K.forEach(q => collapseSplash(c, 'A', q[1], q[2], u - q[0], q[3])); if (!tx) return;
    const a = sm(8.7, 9.2, u); dash(c, edge0(0, 0).slice(0, 26), a);
    note(c, sm(2.6, 3.0, u) * (1 - sm(4.4, 4.75, u)), 60, 230, L_('海蝕洞', 'Sea cave'), L_('崖腳被掏空成洞', 'The cliff foot is hollowed out'), C.yellow, 548, 370);
    note(c, a, 24, 236, L_('海蝕平臺', 'Wave-cut platform'), L_('崖面後退留下的平坦岩面', 'Flat rock left as the cliff retreats'), C.green, 470, 398);
    Tx(c, L_('海蝕洞', 'Sea cave'), 800, 236, C.yellow, 30, 'center', 200, a); Tx(c, L_('原來的崖腳', 'Old cliff foot'), 250, 462, C.white, 28, 'center', 300, a);
    place(c, '臺灣：新北野柳有海蝕平臺、海蝕洞', 'Taiwan: platforms and caves at Yehliu, New Taipei', a, 372);
    const s = u < 2.4 ? [L_('海浪不斷掏挖崖腳', 'Waves keep digging at the foot'), C.white] : u < 4.6 ? [L_('洞越挖越深，上方失去支撐', 'Deeper cave, weaker roof'), C.white] : u < 8.4 ? [L_('上方崩塌，崖面一次次後退', 'Collapse: the cliff retreats'), '#ffb07a'] : [L_('退潮時，平臺露出海面', 'Low tide exposes the platform'), '#7df0c4'];
    head(c, '海蝕洞與海蝕平臺', 'Sea cave and platform', s[0], s[1]);
  }

  /* ═══ 3 海拱 ═══ */
  function plan(c, a, u) {                                                                                         /* 從上往下看的小圖 */
    if (a <= 0.01) return; const x = 654, y = 404, w = 294, h = 128, m = y + 80; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x, y, w, h, 14); c.fill(); c.save(); c.beginPath(); W5.rr(c, x + 8, y + 36, w - 16, h - 44, 8); c.clip(); c.fillStyle = '#2f86a0'; c.fillRect(x, y, w, h);
    const p = Math.max(0, clamp01((u - 0.7) / 3.5)) * 25, q = x + 128, gap = p > 21.5; c.fillStyle = '#c9a878'; c.strokeStyle = '#6f553a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w, m - 30); c.lineTo(q + 16, m - 23); c.quadraticCurveTo(q, m - 23 + p * 2, q - 16, m - 22); c.quadraticCurveTo(x + 52, m - 20, x + 52, m); c.quadraticCurveTo(x + 52, m + 20, q - 16, m + 22); c.quadraticCurveTo(q, m + 23 - p * 2, q + 16, m + 23); c.lineTo(x + w, m + 30); c.closePath(); c.fill(); c.stroke(); if (gap) { c.fillStyle = '#2f86a0'; const o = (p - 21.5) * 3; c.fillRect(q - o / 2, m - 6, o, 12); }
    const k = 4 * Math.sin(u * TAU / 1.2); W5.arrow(c, q, y + 34 + k, q, m - 18 + k + p * 0.5, C.white, 5, 15); W5.arrow(c, q, y + h - 6 - k, q, m + 18 - k - p * 0.5, C.white, 5, 15); c.restore();
    Tx(c, L_('從上往下看：兩側夾攻', 'From above: both sides'), x + w / 2, y + 19, C.yellow, 24, 'center', w - 14); c.restore(); }
  function s3(c, u, tx) {
    const T = 8.0, v = u < 0.7 ? 0 : u < T ? 7 * Math.min(1, (u - 0.7) / 5.0) : 8, run = u + 0.9;
    scene(c, 'B', v, run, 0, { mid: () => collapse(c, 'B', 7, 8, u - T, 9) }); impacts(c, B_, footB(v > 3), run, 0.72, 0); collapseSplash(c, 'B', 7, 8, u - T, 9); if (!tx) return;
    plan(c, sm(0.4, 0.8, u) * (1 - sm(4.4, 4.8, u)), u); const X = pr(B_, BXC, 5, 42);
    note(c, sm(5.2, 5.6, u) * (1 - sm(7.6, 7.95, u)), 24, 114, L_('海拱', 'Sea arch'), L_('兩側蝕穿，像一道拱門', 'Cut right through, like a gate'), C.yellow, X[0] - 62, 318); place(c, '臺灣：新北石門的石門洞就是海拱', 'Taiwan: Shimen Cave, a sea arch in New Taipei', sm(5.8, 6.2, u) * (1 - sm(7.6, 7.95, u)));
    note(c, sm(9.0, 9.4, u), 24, 400, L_('海蝕柱', 'Sea stack'), L_('拱頂塌了，剩下孤立岩柱', 'Roof gone; a lone pillar stands'), '#ffb07a', 236, 300);
    const s = u < 1.2 ? [L_('岬角伸進海裡', 'A headland juts into the sea'), C.white] : u < 4.6 ? [L_('海浪從兩側掏挖岬角', 'Waves dig in from both sides'), C.white] : u < T ? [L_('兩側的洞打通了', 'The two caves join up'), '#7df0c4'] : [L_('拱頂撐不住，塌進海裡', 'The arch roof falls into the sea'), '#ffb07a'];
    head(c, '海拱', 'Sea arch', s[0], s[1]);
  }

  /* ═══ 4 沙灘、沙洲 ═══ */
  const FLOW = [[[-58, 116], [-50, 132], [-46, 152], [-40, 172], [-34, 188]], [[4, 138], [-4, 150], [-14, 164], [-22, 178], [-28, 190]], [[70, 196], [69, 176], [62, 158], [52, 142], [44, 126]]];
  const along = (P, v) => { v *= P.length - 1; const i = Math.min(P.length - 2, Math.floor(v)), f = v - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
  function s4(c, u, tx) {
    const g = Math.pow(sm(1.2, 7.2, u), 0.8); scene(c, 'C', 0, u, 0, { g });
    /* 被海水搬運的泥沙 */
    const on = sm(0.7, 1.4, u) * (1 - 0.75 * sm(7.4, 8.4, u)); for (let i = 0; i < 330; i++) { const k = i % 3, v = (u / 3.4 + hash(i + 5)) % 1, p = along(FLOW[k], v), sp = (k === 2 ? lerp(5, 26, v * v) : lerp(6, 17, v)), X = p[0] + (hash(i + 55) - 0.5) * 2 * sp, Z = p[1] + (hash(i + 95) - 0.5) * (k === 2 ? lerp(4, 9, v) : 9); if (ground(X, Z, g) > 0.1) continue; const q = pr(C_, X, 0.1, Z), r = (1.4 + 1.4 * hash(i)) * 150 / Z; c.globalAlpha = on * Math.min(1, v * 6, (1 - v) * 6); c.fillStyle = i % 2 ? '#ffe3a0' : '#c98f4e'; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); } c.globalAlpha = 1;
    impacts(c, C_, [[-70, 118, 0.7], [-60, 122, 0.5], [12, 140, 0.6]], u, 0.45, 0); if (!tx) return;
    const e = sm(0.7, 1.1, u) * (1 - sm(4.6, 5, u)); if (e > 0.01) { Tx(c, L_('岬角：浪大', 'Headland: big waves'), L_(118, 172), 452, '#ffb07a', 30, 'center', 330, e); Tx(c, L_('海灣：浪小', 'Bay: gentle waves'), 345, 330, C.teal, 30, 'center', 300, e); Tx(c, L_('河口', 'River mouth'), 800, 196, C.white, 30, 'center', 200, e); }
    note(c, sm(5.2, 5.6, u), 130, 372, L_('沙灘', 'Beach'), L_('泥沙在海灣沉積', 'Sand settles in the bay'), C.yellow, 352, 304); note(c, sm(6.0, 6.4, u), 640, 134, L_('沙洲', 'Sandbar'), L_('在河口、外海堆成', 'Off river mouths and coasts'), C.yellow, 800, 392);
    place(c, '臺灣：雲林、嘉義外海的外傘頂洲', 'Taiwan: Waisanding Sandbar, off Yunlin and Chiayi', sm(7.4, 7.9, u));
    const s = u < 2.6 ? [L_('海水把泥沙搬到海岸附近', 'Seawater carries sand along the coast'), C.white] : [L_('浪小、水流慢，泥沙就沉積', 'Where water slows, sand settles'), '#7df0c4']; head(c, '沙灘、沙洲', 'Beach and sandbar', s[0], s[1]);
  }

  /* ═══ 主程式：每步開頭 0.5 秒由上一步最後的畫面淡入 ═══ */
  const SC = [s1, s2, s3, s4];
  const last = n => get('last' + n + (store[['A1', 'A8', 'B8', 'C0'][n - 1]] ? '' : 'q'), () => { const [m, g] = cvs(W, H); SC[n - 1](g, STEPS[n - 1], false); return m; });
  let cur = 1;
  function draw(c, s) {
    cur = s.n; c.imageSmoothingQuality = 'high'; SC[s.n - 1](c, s.u, true);
    if (s.n > 1 && s.u < 0.5) { c.save(); c.globalAlpha = 1 - ease(s.u / 0.5); c.drawImage(last(s.n - 1), 0, 0); c.restore(); }
  }
  W5.register('ewWave', { canvas: 'waveCanvas', steps: STEPS, draw });
  /* 頁面載入後趁空檔把清楚的圖一段一段算好（每次十幾毫秒）；正在播的那一步優先 */
  const JOBS = [], KS = 'AABC', PC = [['A', 0, 1, 7], ['A', 5, 6, 14], ['A', 6, 7, 12], ['A', 7, 8, 12], ['B', 7, 8, 9]];
  ['q', 'g', ''].forEach(t => Object.keys(SCN).forEach(k => { if (t === 'q') JOBS.push([k, () => sky(k)]); SCN[k].st.forEach((_, i) => JOBS.push([k, t + k + i])); })); PC.forEach(p => JOBS.push([p[0], () => pieces(...p)])); [1, 2, 3].forEach(n => JOBS.push([KS[n - 1], () => last(n)]));
  const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 100 }) : f => setTimeout(f, 30);
  const tidy = () => { Object.keys(SCN).forEach(k => SCN[k].st.forEach((_, i) => { delete store['q' + k + i]; store[k + i].D = null; })); };          /* 全部算好：低解析度和深度資料用不到了 */
  function warm(dl) {
    const t0 = performance.now(), ms = dl && dl.timeRemaining ? Math.max(10, Math.min(40, dl.timeRemaining() - 2)) : 12;          /* 真的閒著就多算一點，正在播動畫就只算 10 毫秒 */
    while (JOBS.length && performance.now() - t0 < ms) { const J = JOBS.find(j => live[j[1]]) || JOBS.find(j => j[0] === KS[cur - 1]) || JOBS[0], k = J[1], drop = () => JOBS.splice(JOBS.indexOf(J), 1); if (typeof k !== 'string') { drop(); k(); break; } if (store[k]) { drop(); continue; } const it = live[k] || (live[k] = GEN[k]()), q = it.next(); if (q.done) { delete live[k]; store[k] = q.value; drop(); } }
    if (JOBS.length) later(warm); else tidy();
  }
  /* 檢查用：一次把所有清楚的圖算完 */
  window.ewWaveReady = () => { while (JOBS.length) { const k = JOBS.shift()[1]; typeof k === 'string' ? big(k) : k(); } tidy(); };
  const go = () => setTimeout(() => later(warm), 1500); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
