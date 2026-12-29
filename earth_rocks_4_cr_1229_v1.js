/* earth_rocks_4｜實驗台 cr「冷卻快慢與結晶大小」實景畫面（只換畫圖；流程、步驟、狀態沿用頁面的 CR／crInit／flow 與 L.drop／pw／pc／tau／rk／lk／loupe）
   前三步：熱水浴裡熔化的水楊酸苯酯 → 滴到溫水、冰水上的玻片 → 放大鏡同時看兩滴凝固（玻片上的那一滴用的是同一張結晶圖）。
   第四步：兩片結晶移到下排，和花岡岩、玄武岩標本並排；上半部是地下岩漿庫與噴出地表的熔岩剖面。
   晶核位置與長滿的時間（冰水 0.3、溫水 0.92）沿用頁面 crSeeds／crTex，外形改成有平直晶面的晶體。沒有畫手。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.cr || typeof CR === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', warm: '#ffc08a', cold: '#9fe6ff', dim: '#d5ddd6' };
  const L_ = (zh, en) => tr(zh, en), cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const h2 = (i, j, k) => RT[((i * 73 + j * 1931 + k * 8191) % 65536 + 65536) & 65535];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };
  const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };

  /* ═══ 位置 ═══ */
  const HX = 104, TX = 118, WX = 370, CX = 740, BASE = 468, TOP = 316, RX = 92, RY = 31, LR = 120, LY = 131;
  const mapX = x => x < 430 ? lerp(TX, WX, (x - 130) / 300) : lerp(WX, CX, (x - 430) / 290);
  const mapY = y => y <= 250 ? 262 + (y - 250) : y <= 296 ? lerp(262, 270, (y - 250) / 46) : lerp(270, 405, (y - 296) / 102);

  /* ═══ 結晶：每一格屬於最早長到它的那顆晶體；晶面平直（長六邊形），碰到鄰居就停 ═══ */
  const GN = 250;
  function crystals(kind) {
    const S = crSeeds(kind), M = S.length, asp = kind === 'warm' ? 0.5 : 0.55, N = GN, tm = new Float32Array(N * N), own = new Uint8Array(N * N), fc = new Uint8Array(N * N), wv = new Float32Array(N * N), co = S.map(q => Math.cos(q[2])), si = S.map(q => Math.sin(q[2])); let mx = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1; if (x * x + y * y > 1.03) continue; let b = 1e9, bk = 0, bf = 0, bw = 0;
      for (let k = 0; k < M; k++) { const dx = x - S[k][0], dy = y - S[k][1], u = dx * co[k] + dy * si[k], w = (dy * co[k] - dx * si[k]) / asp, p = u < 0 ? -u : u, q = w < 0 ? -w : w, e = 0.84 * p + 0.5 * q, m = q > e ? q : e, t = S[k][3] + m; if (t < b) { b = t; bk = k; bf = (q > e ? 0 : u < 0 ? 1 : 2) + (w < 0 ? 3 : 0); bw = m; } }
      const n = j * N + i; tm[n] = b; own[n] = bk; fc[n] = bf; wv[n] = bw; if (x * x + y * y <= 1 && b > mx) mx = b;
    }
    const end = kind === 'warm' ? 0.92 : 0.3, col = new Uint8ClampedArray(N * N * 3), all = [], sh = [1.0, 0.8, 0.9, 0.7, 0.62, 0.76];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const n = j * N + i, x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1; if (x * x + y * y > 1.03) continue; tm[n] = tm[n] / mx * end; if (x * x + y * y <= 1) all.push(tm[n]);
      const k = own[n], e1 = (i && own[n - 1] !== k) || (j && own[n - N] !== k), e2 = !e1 && ((i > 1 && own[n - 2] !== k) || (j > 1 && own[n - 2 * N] !== k)), fe = !e1 && ((i && fc[n - 1] !== fc[n]) || (j && fc[n - N] !== fc[n]));
      let v = sh[(fc[n] + (k & 1 ? 3 : 0)) % 6] * (0.78 + 0.27 * RT[k * 37 + 5]); v += 0.035 * Math.sin(wv[n] * (kind === 'warm' ? 95 : 130)) + 0.05 * (n2(x * 9 + k * 7, y * 9) - 0.5); if (fe) v += 0.1; if (e2) v += 0.14; if (e1) v = 0.3;
      col[n * 3] = 232 * v; col[n * 3 + 1] = 244 * v; col[n * 3 + 2] = 250 * v + (e1 ? 12 : 4);
    }
    all.sort((a, b) => a - b); const cv = mk(N, N), g = cv.getContext('2d');
    return { tm, col, all, cv, g, im: g.createImageData(N, N), last: -1 };
  }
  const XT = { warm: crystals('warm'), cold: crystals('cold') };
  function frac(kind, tau) { const s = XT[kind].all; let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] <= tau) lo = m + 1; else hi = m; } return lo / s.length; }
  /* 液體＝淡黃透明；凝固的前緣有一圈亮邊 */
  function grown(kind, tau) {
    const X = XT[kind]; if (X.last === tau) return X.cv; X.last = tau; const d = X.im.data, T = X.tm, K = X.col, on = tau > 0;
    for (let n = 0; n < GN * GN; n++) { const q = T[n]; if (!q) { d[n * 4 + 3] = 0; continue; } const a = on ? cl((tau - q) * 160) : 0, r = a > 0 && tau < 1 ? cl(1 - (tau - q) * 70) * 50 : 0; d[n * 4] = K[n * 3] + r; d[n * 4 + 1] = K[n * 3 + 1] + r; d[n * 4 + 2] = K[n * 3 + 2] + r; d[n * 4 + 3] = a * 248; }
    X.g.putImageData(X.im, 0, 0); return X.cv;
  }

  /* ═══ 岩石：花岡岩＝石英（灰、半透明）、長石（肉紅、乳白）、黑雲母；玄武岩＝肉眼看不出顆粒的深灰，帶氣孔 ═══ */
  const Q = [0, 0, 0];
  function granite(x, y) {
    x += (n2(x * 2.1, y * 2.1) - 0.5) * 0.35; y += (n2(x * 2.1 + 40, y * 2.1) - 0.5) * 0.35;
    const ci = Math.floor(x), cj = Math.floor(y); let a = 9, b = 9, p = 0, q = 0, ty = 0;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const r = h2(i, j, 3), t = r < 0.17 ? 3 : r < 0.46 ? 0 : r < 0.72 ? 1 : 2, an = h2(i, j, 4) * 3.14, dx = x - i - 0.15 - 0.7 * h2(i, j, 1), dy = y - j - 0.15 - 0.7 * h2(i, j, 2), u = dx * Math.cos(an) + dy * Math.sin(an), w = dy * Math.cos(an) - dx * Math.sin(an), d = Math.hypot(u, w * (t ? 1.45 : 1.05)) + (t === 3 ? 0.16 : 0); if (d < a) { b = a; a = d; p = i; q = j; ty = t; } else if (d < b) b = d; }
    const e = sm(0, 0.07, b - a), s = 0.88 + 0.2 * h2(p, q, 6), an = h2(p, q, 4) * 3.14, cv = Math.sin((x * Math.cos(an) + y * Math.sin(an)) * 34), m = n2(x * 5, y * 5) - 0.5; let v = s * (0.62 + 0.38 * e);
    if (ty === 0) { v *= 1 + m * 0.3; Q[0] = 158 * v; Q[1] = 166 * v; Q[2] = 170 * v; } else if (ty === 1) { v *= 1 + cv * 0.03 + m * 0.1; Q[0] = 226 * v; Q[1] = 166 * v; Q[2] = 144 * v; } else if (ty === 2) { v *= 1 + cv * 0.03 + m * 0.1; Q[0] = 238 * v; Q[1] = 232 * v; Q[2] = 216 * v; } else { v *= 1 + cv * 0.25; Q[0] = 46 * v; Q[1] = 43 * v; Q[2] = 40 * v; }
    return Q;
  }
  function basalt(x, y) { const r = n2(x * 11, y * 11), s = n2(x * 23 + 9, y * 23), v = 46 + 30 * r + 26 * (s - 0.5) + (s > 0.86 ? 40 : 0) + 8 * n2(x, y); Q[0] = v; Q[1] = v + 3; Q[2] = v + 5; return Q; }
  const pores = [[-0.42, -0.36, 0.1], [0.36, 0.3, 0.13], [-0.1, 0.55, 0.075], [0.55, -0.42, 0.07], [0.05, -0.08, 0.05], [-0.62, 0.2, 0.06], [0.18, -0.62, 0.055]];
  function pore(g, x, y, r) { const a = g.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r); a.addColorStop(0, '#101415'); a.addColorStop(0.75, '#1d2324'); a.addColorStop(1, '#3a4243'); g.fillStyle = a; g.beginPath(); g.ellipse(x, y, r, r * 0.86, 0.3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(178,188,188,0.6)'; g.lineWidth = Math.max(0.6, r * 0.1); g.beginPath(); g.ellipse(x, y, r, r * 0.86, 0.3, 0.3, 2.5); g.stroke(); }
  const GU = 38;                                                                 /* 放大鏡裡一顆花岡岩礦物約 38 px；標本上是它的四分之一 */
  function rockZoom(kind) { const N = 200, cv = mk(N, N), g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, f = kind === 'g' ? granite : basalt; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = f(i / GU + 7, j / GU + 3), n = (j * N + i) * 4; d[n] = c[0]; d[n + 1] = c[1]; d[n + 2] = c[2]; d[n + 3] = 255; } g.putImageData(im, 0, 0);
    if (kind === 'b') { g.lineCap = 'round'; for (let k = 0; k < 420; k++) { const x = RT[k * 5] * N, y = RT[k * 5 + 1] * N, a = RT[k * 5 + 2] * 3.14, l = 1.2 + RT[k * 5 + 3] * 2; g.strokeStyle = `rgba(190,198,196,${0.25 + 0.35 * RT[k * 5 + 4]})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } pores.forEach(p => pore(g, 100 + p[0] * 100, 100 + p[1] * 100, p[2] * 100)); } return cv; }
  /* 標本：一塊有斷面的石頭（多個平面切出來的凸多面體） */
  function specimen(kind) {
    const W = 150, H = 130, S = 2, cv = mk(W * S, H * S), g = cv.getContext('2d'), im = g.createImageData(W * S, H * S), d = im.data, f = kind === 'g' ? granite : basalt, pl = [], sd = kind === 'g' ? 11 : 57;
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + RT[sd + k] * 0.45, z = 0.12 + 0.3 * RT[sd + 20 + k]; pl.push([Math.cos(a), Math.sin(a), z, 50 + 9 * RT[sd + 40 + k]]); }
    pl.push([0.1, -0.74, 0.66, 43], [-0.5, 0.16, 0.85, 45], [0.42, 0.3, 0.85, 47]);
    for (let j = 0; j < H * S; j++) for (let i = 0; i < W * S; i++) {
      const x = i / S - W / 2, y = (j / S - H / 2) * 1.12, xx = (x + (n2(x / 7, y / 7 + sd) - 0.5) * 4) * 0.86, yy = y + (n2(x / 7 + 30, y / 7) - 0.5) * 4; let z = 1e9, h = 0; for (let k = 0; k < pl.length; k++) { const p = pl[k], q = (p[3] - p[0] * xx - p[1] * yy) / p[2]; if (q < z) { z = q; h = k; } } if (z <= 0) continue;
      const p = pl[h], l = Math.hypot(p[0], p[1], p[2]), bx = (n2(x / 3 + 5, y / 3) - 0.5) * 0.35, by = (n2(x / 3, y / 3 + 50) - 0.5) * 0.35, li = Math.max(0, (-0.5 * p[0] - 0.72 * p[1] + 0.62 * p[2]) / l + bx + by), c = f(i / S * 4 / GU + 2, j / S * 4 / GU + 5), v = 0.42 + 0.72 * li, n = (j * W * S + i) * 4; d[n] = c[0] * v; d[n + 1] = c[1] * v; d[n + 2] = c[2] * v; d[n + 3] = 255 * cl(z / 3);
    }
    g.putImageData(im, 0, 0); if (kind === 'b') { g.scale(S, S); for (let k = 0; k < 22; k++) { const a = RT[k * 3 + 700] * TAU, r = Math.sqrt(RT[k * 3 + 701]) * 40; pore(g, 75 + Math.cos(a) * r, 65 + Math.sin(a) * r * 0.85, 1.4 + 2.4 * RT[k * 3 + 702]); } } return cv;
  }
  const ZG = rockZoom('g'), ZB = rockZoom('b'), SG = specimen('g'), SB = specimen('b');

  /* ═══ 背景：深綠牆＋實驗桌 ═══ */
  function bench(y0) { const v = mk(960, 540), g = v.getContext('2d'); let a = g.createLinearGradient(0, 0, 0, y0); a.addColorStop(0, '#0d201a'); a.addColorStop(1, '#1b3a31'); g.fillStyle = a; g.fillRect(0, 0, 960, y0); a = g.createRadialGradient(520, 190, 20, 520, 190, 520); a.addColorStop(0, 'rgba(120,190,165,0.16)'); a.addColorStop(1, 'rgba(120,190,165,0)'); g.fillStyle = a; g.fillRect(0, 0, 960, y0);
    a = g.createLinearGradient(0, y0, 0, 540); a.addColorStop(0, '#43342a'); a.addColorStop(0.35, '#352920'); a.addColorStop(1, '#1d1813'); g.fillStyle = a; g.fillRect(0, y0, 960, 540 - y0); for (let k = 0; k < 90; k++) { const y = y0 + 4 + Math.pow(RT[k * 4 + 90], 1.4) * (536 - y0), x = RT[k * 4 + 91] * 960, w = 120 + RT[k * 4 + 92] * 340; g.strokeStyle = k % 3 ? 'rgba(20,12,8,0.22)' : 'rgba(210,170,125,0.07)'; g.lineWidth = 1 + RT[k * 4 + 93]; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w / 3, y + 3, x + w / 3, y - 3, x + w, y); g.stroke(); } g.fillStyle = 'rgba(235,200,160,0.28)'; g.fillRect(0, y0, 960, 2); return v; }
  const BG = bench(404);

  /* 剖面圖：左＝地下深處的岩漿庫，右＝火山與流到地表的熔岩 */
  const GH = 246, GEO = (() => {
    const v = bench(GH), g = v.getContext('2d'); g.save(); g.beginPath(); g.rect(0, 0, 960, GH); g.clip();
    let a = g.createLinearGradient(0, 0, 0, 110); a.addColorStop(0, '#16384c'); a.addColorStop(1, '#5b8a97'); g.fillStyle = a; g.fillRect(0, 0, 960, GH);
    const ground = x => { const m = Math.abs(x - 610), cone = m < 16 ? 58 + (16 - m) * 0.35 : 58 + 50 * (1 - Math.exp(-(m - 16) / 52)); return Math.min(112, cone + 1) + 2.4 * (n2(x / 22, 4) - 0.5) * (m < 20 ? 0 : 1); };
    const path = dy => { g.beginPath(); g.moveTo(0, GH); for (let x = 0; x <= 960; x += 3) g.lineTo(x, ground(x) + dy); g.lineTo(960, GH); g.closePath(); };
    path(0); a = g.createLinearGradient(0, 60, 0, GH); a.addColorStop(0, '#75665a'); a.addColorStop(0.35, '#5c5048'); a.addColorStop(1, '#3a3330'); g.fillStyle = a; g.fill(); g.save(); g.clip();
    for (let k = 0; k < 2600; k++) { const x = RT[k * 4 + 3000] * 960, y = 60 + RT[k * 4 + 3001] * 190; g.fillStyle = RT[k * 4 + 3002] < 0.5 ? 'rgba(24,18,16,0.3)' : 'rgba(214,190,166,0.16)'; g.fillRect(x, y, 1 + RT[k * 4 + 3003] * 3, 1.4); }
    [30, 62, 100].forEach((d, i) => { g.strokeStyle = 'rgba(30,22,18,0.35)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 960; x += 8) { const y = 112 + d + 7 * Math.sin(x / 120 + i); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }); g.restore();
    g.strokeStyle = '#6fa05e'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 500; x += 4) x ? g.lineTo(x, ground(x)) : g.moveTo(x, ground(x)); g.stroke();
    /* 岩漿庫：中間還是熱的，外圈已經慢慢結晶成花岡岩 */
    const blob = k => { g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * TAU, r = 1 + 0.12 * Math.sin(q * 3 + 1) + 0.06 * Math.sin(q * 5), x = 236 + Math.cos(q) * 196 * r * k, y = 198 + Math.sin(q) * 36 * r * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    g.shadowColor = '#ff7a30'; g.shadowBlur = 26; blob(1); g.fillStyle = '#8f5a44'; g.fill(); g.shadowBlur = 0; g.save(); blob(1); g.clip(); g.globalAlpha = 0.95; g.drawImage(ZG, 0, 0, 200, 200, 20, 150, 110, 100); for (let x = 20; x < 460; x += 100) g.drawImage(ZG, x, 150, 100, 100); g.globalAlpha = 1; g.restore();
    blob(0.8); a = g.createRadialGradient(236, 198, 8, 236, 198, 165); a.addColorStop(0, '#ffd86a'); a.addColorStop(0.45, '#ff8a34'); a.addColorStop(1, '#c2421e'); g.fillStyle = a; g.shadowColor = '#ff8a40'; g.shadowBlur = 12; g.fill(); g.shadowBlur = 0;
    /* 火山通道與熔岩流 */
    a = g.createLinearGradient(0, 60, 0, GH); a.addColorStop(0, '#ffce5a'); a.addColorStop(1, '#e65a24'); g.fillStyle = a; g.shadowColor = '#ff8a40'; g.shadowBlur = 16; g.beginPath(); g.moveTo(600, 62); g.bezierCurveTo(606, 120, 596, 180, 592, GH); g.lineTo(626, GH); g.bezierCurveTo(620, 180, 612, 120, 620, 62); g.closePath(); g.fill();
    g.shadowBlur = 0; const flow = (up, dn, c) => { g.beginPath(); for (let x = 604; x <= 880; x += 4) g.lineTo(x, ground(x) - up * sm(604, 640, x) * (1 - sm(850, 880, x)) - 1 + 1.5 * (n2(x / 9, 8) - 0.5)); for (let x = 880; x >= 604; x -= 4) g.lineTo(x, ground(x) + dn); g.closePath(); g.fillStyle = c; g.fill(); };
    flow(15, 3, '#2b2a2b'); flow(8, 2, '#ff7a2c'); flow(4, 1, '#ffc552'); for (let k = 0; k < 46; k++) { const x = 650 + RT[k * 3 + 5000] * 215, y = ground(x) - 11 + RT[k * 3 + 5001] * 7; g.fillStyle = RT[k * 3 + 5002] < 0.65 ? '#343233' : '#ff8a3a'; g.beginPath(); g.ellipse(x, y, 3 + 4 * RT[k * 3 + 5002], 2, 0.1, 0, TAU); g.fill(); }
    g.restore(); g.fillStyle = 'rgba(246,243,234,0.5)'; g.fillRect(0, GH - 1, 960, 2); return v;
  })();

  /* ═══ 工具 ═══ */
  let boxes = [];
  function T(c, s, x, y, col, size, maxW) {
    size = Math.max(22, size); const F = z => `bold ${z}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; c.save(); c.font = F(size); let w = c.measureText(s).width; while (maxW && w > maxW && size > 22) { size--; c.font = F(size); w = c.measureText(s).width; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(9,24,19,0.88)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); if (c.globalAlpha > 0.5) boxes.push([s, x - w / 2, y - size * 0.55, x + w / 2, y + size * 0.55, size]);
  }
  const ell = (c, x, y, a, b, s, e) => { c.beginPath(); c.ellipse(x, y, a, b, 0, s || 0, e === undefined ? TAU : e); };
  /* 燒杯／杯子（稍微俯視）：先畫後半與水，內容物，再畫前面的玻璃 */
  function cupBack(c, x, top, rx, ry, wy, c1, c2, c3) {
    c.fillStyle = 'rgba(8,8,6,0.42)'; ell(c, x + 14, BASE + 1, rx * 1.12, ry * 0.8); c.fill();
    c.fillStyle = 'rgba(190,225,225,0.07)'; c.beginPath(); c.ellipse(x, top, rx, ry, 0, Math.PI, 0); c.lineTo(x + rx, BASE - ry * 0.5); c.ellipse(x, BASE - ry * 0.5, rx, ry * 0.8, 0, 0, Math.PI); c.closePath(); c.fill();
    const a = c.createLinearGradient(x - rx, 0, x + rx, 0); a.addColorStop(0, c2); a.addColorStop(0.3, c1); a.addColorStop(0.75, c1); a.addColorStop(1, c2); c.fillStyle = a; c.beginPath(); c.ellipse(x, wy, rx - 4, ry * 0.94, 0, Math.PI, 0, true); c.lineTo(x + rx - 4, BASE - ry * 0.5 - 4); c.ellipse(x, BASE - ry * 0.5 - 4, rx - 4, ry * 0.76, 0, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = c3; ell(c, x, wy, rx - 4, ry * 0.94); c.fill(); c.strokeStyle = 'rgba(235,250,255,0.55)'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(225,242,242,0.6)'; c.lineWidth = 2.5; ell(c, x, top, rx, ry, Math.PI, TAU); c.stroke();
  }
  function cupFront(c, x, top, rx, ry, wy) {
    c.strokeStyle = 'rgba(228,244,244,0.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - rx, top); c.lineTo(x - rx, BASE - ry * 0.5); c.ellipse(x, BASE - ry * 0.5, rx, ry * 0.8, 0, Math.PI, 0, true); c.lineTo(x + rx, top); c.stroke();
    c.strokeStyle = 'rgba(240,252,252,0.9)'; c.lineWidth = 3.5; ell(c, x, top, rx, ry, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(235,250,255,0.6)'; c.lineWidth = 1.5; ell(c, x, wy, rx - 4, ry * 0.94, 0, Math.PI); c.stroke();
    const a = c.createLinearGradient(x - rx + 8, 0, x - rx + 30, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(0.4, 'rgba(255,255,255,0.4)'); a.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = a; c.fillRect(x - rx + 8, top + ry * 0.8, 22, BASE - top - ry * 1.5); c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(x + rx - 20, top + ry, 8, BASE - top - ry * 1.9);
  }
  function ice(c, x, y, s, a) {
    c.save(); c.translate(x, y); const u = [Math.cos(a) * s, Math.sin(a) * s * 0.42], v = [-Math.sin(a) * s, Math.cos(a) * s * 0.42], h = s * 0.95, P = [[-u[0] - v[0], -u[1] - v[1]], [u[0] - v[0], u[1] - v[1]], [u[0] + v[0], u[1] + v[1]], [-u[0] + v[0], -u[1] + v[1]]]; c.lineJoin = 'round';
    const f = (q, col) => { c.fillStyle = col; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.strokeStyle = 'rgba(250,255,255,0.75)'; c.lineWidth = 1.5; c.stroke(); };
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; if (p[0] > q[0]) f([p, q, [q[0], q[1] + h], [p[0], p[1] + h]], (p[0] + q[0]) < 0 ? 'rgba(196,232,246,0.72)' : 'rgba(140,196,224,0.72)'); }
    f(P, 'rgba(232,248,255,0.88)'); c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, 0, 0, s * 0.42, s * 0.15); c.fill(); c.restore();
  }
  function slide(c, x, y) {
    const w = 121, d = 19, k = 13; c.fillStyle = 'rgba(206,236,240,0.34)'; c.beginPath(); c.moveTo(x - w + k, y - d); c.lineTo(x + w - k, y - d); c.lineTo(x + w, y + d); c.lineTo(x - w, y + d); c.closePath(); c.fill(); c.strokeStyle = 'rgba(240,253,253,0.9)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#a9dcd6'; c.fillRect(x - w, y + d, w * 2, 4.5); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x - w, y + d, w * 2, 1.3);
    c.fillStyle = 'rgba(246,250,248,0.5)'; c.beginPath(); c.moveTo(x - w + k, y - d); c.lineTo(x - w + k + 33, y - d); c.lineTo(x - w + 36, y + d); c.lineTo(x - w, y + d); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(x + 62, y - d); c.lineTo(x + 82, y - d); c.lineTo(x + 70, y + d); c.lineTo(x + 46, y + d); c.closePath(); c.fill();
  }
  /* 玻片上的那一滴：俯視是圓的一灘，凝固後就是放大鏡裡同一張結晶 */
  function puddle(c, x, y, k, kind, tau) {
    if (k <= 0) return; const s = Math.sqrt(k), a = 50 * s, b = 16.5 * s; c.fillStyle = 'rgba(10,30,30,0.35)'; ell(c, x + 3, y + 4, a, b); c.fill();
    const g = c.createLinearGradient(0, y - b, 0, y + b); g.addColorStop(0, '#cfc083'); g.addColorStop(1, '#f7edbd'); c.fillStyle = g; c.globalAlpha = 0.9; ell(c, x, y, a, b); c.fill(); c.globalAlpha = 1;
    if (tau > 0) { c.save(); ell(c, x, y, a, b); c.clip(); c.drawImage(grown(kind, tau), x - a, y - b, a * 2, b * 2); c.restore(); }
    c.strokeStyle = 'rgba(255,253,235,0.85)'; c.lineWidth = 1.6; ell(c, x, y, a, b); c.stroke(); c.fillStyle = `rgba(255,255,255,${0.75 * (1 - 0.8 * frac(kind, tau))})`; ell(c, x - a * 0.42, y - b * 0.4, a * 0.2, b * 0.14); c.fill();
  }
  function dropper(c, x, y, sq, lv) {
    const lq = 'rgba(247,235,178,0.95)', top = y - 150; c.save(); c.lineJoin = 'round';
    const body = () => { c.beginPath(); c.moveTo(x - 2.5, y); c.lineTo(x - 3.5, y - 34); c.quadraticCurveTo(x - 7.5, y - 42, x - 7.5, y - 52); c.lineTo(x - 7.5, top + 40); c.lineTo(x + 7.5, top + 40); c.lineTo(x + 7.5, y - 52); c.quadraticCurveTo(x + 7.5, y - 42, x + 3.5, y - 34); c.lineTo(x + 2.5, y); c.closePath(); };
    body(); c.fillStyle = 'rgba(215,240,240,0.2)'; c.fill(); c.save(); c.clip(); c.fillStyle = lq; c.fillRect(x - 10, y - 14 - 66 * cl(lv), 20, 14 + 66 * cl(lv)); c.restore(); body(); c.strokeStyle = 'rgba(235,250,250,0.9)'; c.lineWidth = 1.8; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - 5, top + 44, 2, 50);
    const w = 12 - 4.5 * sq, g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#8c2f22'); g.addColorStop(0.35, '#e4705a'); g.addColorStop(1, '#7a261c'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 9, top + 42); c.lineTo(x - 9, top + 34); c.bezierCurveTo(x - w - 2, top + 26, x - w - 1, top, x, top); c.bezierCurveTo(x + w + 1, top, x + w + 2, top + 26, x + 9, top + 34); c.lineTo(x + 9, top + 42); c.closePath(); c.fill(); c.restore();
  }
  function lens(c, x, y, r, k, paint, hand) {
    if (k <= 0.01) return; c.save(); c.globalAlpha *= k; if (hand) { const a = 0.42, p = q => [x + Math.cos(a) * q, y + Math.sin(a) * q], A = p(r + 4), B = p(r + 16), D = p(r + 62); c.lineCap = 'round'; c.strokeStyle = '#c9d2cf'; c.lineWidth = 9; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); c.strokeStyle = '#5a3a22'; c.lineWidth = 17; c.beginPath(); c.moveTo(...B); c.lineTo(...D); c.stroke(); c.strokeStyle = '#a87446'; c.lineWidth = 6; c.beginPath(); c.moveTo(B[0] + 1, B[1] - 3); c.lineTo(D[0], D[1] - 4); c.stroke(); }
    c.save(); ell(c, x, y, r, r); c.fillStyle = '#17332b'; c.fill(); c.clip(); paint(c); const g = c.createRadialGradient(x, y, r * 0.75, x, y, r); g.addColorStop(0, 'rgba(8,20,16,0)'); g.addColorStop(1, 'rgba(8,20,16,0.42)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
    c.strokeStyle = '#87948f'; c.lineWidth = 8; ell(c, x, y, r + 2, r + 2); c.stroke(); c.strokeStyle = '#f0f4f0'; c.lineWidth = 3; ell(c, x, y, r + 3, r + 3); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.lineCap = 'round'; ell(c, x, y, r - 9, r - 9, 3.6, 4.4); c.stroke(); c.restore();
  }
  const salol = (kind, tau, x, y, r) => c => { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#8d8457'); g.addColorStop(0.5, '#6d6a48'); g.addColorStop(1, '#8f875c'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.drawImage(grown(kind, tau), x - r, y - r, r * 2, r * 2); };
  /* 從小地方連到放大鏡的光錐 */
  function cone(c, px, py, pr, x, y, r, k) { const d = Math.hypot(x - px, y - py), a = Math.atan2(y - py, x - px), b = Math.acos(cl((r - pr) / d)); c.save(); c.globalAlpha *= k; c.fillStyle = 'rgba(255,240,170,0.13)'; c.strokeStyle = 'rgba(255,224,102,0.65)'; c.lineWidth = 1.8; const p = [1, -1].map(s => { const q = a + s * (Math.PI - b); return [px + Math.cos(q) * pr, py + Math.sin(q) * pr, x + Math.cos(q) * r, y + Math.sin(q) * r]; }); c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[0][2], p[0][3]); c.lineTo(p[1][2], p[1][3]); c.lineTo(p[1][0], p[1][1]); c.closePath(); c.fill(); p.forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }); c.restore(); }
  function arrow(c, x0, y0, x1, y1, col) { const a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.lineCap = 'round'; [['rgba(9,24,19,0.8)', 9], [col, 4.5]].forEach(([s, w]) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x1 - Math.cos(a - 0.55) * 14, y1 - Math.sin(a - 0.55) * 14); c.lineTo(x1, y1); c.lineTo(x1 - Math.cos(a + 0.55) * 14, y1 - Math.sin(a + 0.55) * 14); c.stroke(); }); c.restore(); }

  function labScene(c, t, L) {
    const n = L.cur ? L.cur.n : '', dx = mapX(L.drop.x), dy = mapY(L.drop.y);
    c.drawImage(BG, 0, 0);
    /* 熱水浴：溫度計、試管（裡面是熔化的水楊酸苯酯）、滴管 */
    const ht = 312, wy = 340, rx = 82, ry = 27; cupBack(c, HX, ht, rx, ry, wy, 'rgba(74,150,176,0.5)', 'rgba(40,104,130,0.62)', 'rgba(150,212,222,0.42)');
    c.fillStyle = 'rgba(228,244,244,0.4)'; e_rr(c, 53, 258, 11, 178, 5); c.fill(); c.strokeStyle = 'rgba(240,250,250,0.85)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#e2452f'; ell(c, 58.5, 431, 6, 7); c.fill(); c.fillRect(57, 316, 3, 114); c.fillStyle = 'rgba(20,40,36,0.8)'; for (let y = 274; y < 412; y += 11) c.fillRect(60.5, y, 3.5, 1.2);
    const tube = () => { c.beginPath(); c.moveTo(TX - 17, 282); c.lineTo(TX - 17, 431); c.arc(TX, 431, 17, Math.PI, 0, true); c.lineTo(TX + 17, 282); }; tube(); c.fillStyle = 'rgba(210,238,240,0.12)'; c.fill(); c.save(); tube(); c.clip(); const g = c.createLinearGradient(TX - 17, 0, TX + 17, 0); g.addColorStop(0, '#b7a665'); g.addColorStop(0.4, '#f8edb8'); g.addColorStop(1, '#c4b26e'); c.fillStyle = g; c.fillRect(TX - 18, 378, 36, 72); c.fillStyle = '#fff7d2'; ell(c, TX, 378, 16, 4.5); c.fill(); c.restore();
    const home = L.drop.y > 250.5 && L.drop.x < 131; if (home) dropper(c, dx, dy, L.drop.sq, L.drop.lv);
    tube(); c.strokeStyle = 'rgba(238,251,251,0.9)'; c.lineWidth = 2.2; c.stroke(); ell(c, TX, 282, 18.5, 5); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(TX - 12, 296, 3, 128);
    cupFront(c, HX, ht, rx, ry, wy);
    for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1, x = HX - 46 + i * 36 + Math.sin(t * 1.1 + i * 2 + u * 3) * 7, y = 316 - u * 72; c.fillStyle = 'rgba(235,245,242,1)'; c.save(); c.globalAlpha = 0.1 * Math.sin(Math.PI * u); ell(c, x, y, 13 + 14 * u, 17 + 12 * u); c.fill(); c.restore(); }
    /* 溫水杯、冰水杯，玻片架在杯口上 */
    cupBack(c, WX, TOP, RX, RY, 366, 'rgba(92,160,176,0.45)', 'rgba(48,112,134,0.58)', 'rgba(168,218,222,0.4)'); cupFront(c, WX, TOP, RX, RY, 366);
    cupBack(c, CX, TOP, RX, RY, 366, 'rgba(82,164,210,0.52)', 'rgba(36,104,160,0.66)', 'rgba(160,220,244,0.45)'); [[-46, 366, 21, 0.5], [44, 362, 22, 0.95], [-2, 374, 23, 0.2], [-22, 396, 17, 1.1], [30, 399, 17, 0.4]].forEach(q => ice(c, CX + q[0], q[1], q[2], q[3])); cupFront(c, CX, TOP, RX, RY, 366);
    for (let k = 0; k < 34; k++) { const x = CX - 84 + RT[k * 3 + 900] * 168, y = 374 + RT[k * 3 + 901] * 80; c.fillStyle = 'rgba(232,248,255,0.5)'; ell(c, x, y, 1.2 + RT[k * 3 + 902] * 1.4, 1.6 + RT[k * 3 + 902] * 1.8); c.fill(); }   /* 杯外的小水珠 */
    slide(c, WX, TOP); slide(c, CX, TOP); puddle(c, WX, TOP, L.pw, 'warm', L.tau); puddle(c, CX, TOP, L.pc, 'cold', L.tau);
    if (n === 'dripW' || n === 'dripC') { const k = n === 'dripW' ? L.pw : L.pc; if (k > 0 && k < 1) for (let i = 0; i < 2; i++) { const u = (t * 2.4 + i / 2) % 1, y = lerp(dy + 5, TOP - 4, u * u); c.fillStyle = '#fbf0c0'; c.beginPath(); c.moveTo(dx, y - 8); c.quadraticCurveTo(dx + 6, y, dx, y + 4.5); c.quadraticCurveTo(dx - 6, y, dx, y - 8); c.fill(); } }
    if (!home) dropper(c, dx, dy, L.drop.sq, L.drop.lv);
    if (L.rk > 0) return;                                                        /* 換場時先收掉文字，免得兩場的字疊在一起 */
    T(c, L_('熱水約 60 °C', 'Hot, ~60 °C'), HX, 505, C.dim, 22); T(c, L_('溫水：冷得慢', 'Warm water: cools slowly'), WX, 505, C.warm, 28, 262); T(c, L_('冰水：冷得快', 'Ice water: cools fast'), CX, 505, C.cold, 28, 262); T(c, L_('玻片', 'Slide'), 555, 318, C.dim, 22);
    if (home && L.drop.y > 390) { T(c, L_('熔化的', 'Melted'), TX - 4, 196, C.yellow, 22); T(c, L_('水楊酸苯酯', 'salol'), TX - 4, 225, C.yellow, 22); }
  }
  /* 第四步：剖面＋標本＋放大鏡 */
  const SAL = [[76, 384], [554, 384]], LEN = [[374, 382], [852, 382]], SPC = [[214, 392], [692, 392]], SR = 62, RR = 92;
  function rockScene(c, L, k) {
    c.drawImage(GEO, 0, 0); arrow(c, 214, 238, 214, 322, C.warm); arrow(c, 752, 116, 704, 322, C.cold);
    [[SG, SPC[0]], [SB, SPC[1]]].forEach(([im, p]) => { c.fillStyle = 'rgba(8,8,6,0.5)'; ell(c, p[0] + 6, p[1] + 50, 62, 12); c.fill(); c.drawImage(im, p[0] - 75, p[1] - 65, 150, 130); });
    const z = L.lk === 'rock' ? L.loupe : 0; [[ZG, 0], [ZB, 1]].forEach(([im, i]) => { cone(c, SPC[i][0] + 18, SPC[i][1] - 4, 22, LEN[i][0], LEN[i][1], RR, z); lens(c, LEN[i][0], LEN[i][1], RR, z, g => g.drawImage(im, LEN[i][0] - RR, LEN[i][1] - RR, RR * 2, RR * 2)); });
    if (k > 0.97) {
      T(c, L_('地下深處：慢慢冷卻', 'Deep underground: cools slowly'), 236, 138, C.warm, 27, 400); T(c, L_('噴出地表：很快冷卻', 'Erupted: cools fast'), 818, 34, C.cold, 27, 262);
      T(c, L_('溫水結晶', 'Warm slide'), SAL[0][0], 478, C.dim, 22); T(c, L_('冰水結晶', 'Ice slide'), SAL[1][0], 478, C.dim, 22);
      T(c, z > 0.5 ? L_('花岡岩：顆粒大', 'Granite: large grains') : L_('花岡岩', 'Granite'), z > 0.5 ? 318 : SPC[0][0], 510, C.warm, 30, 300); T(c, z > 0.5 ? L_('玄武岩：顆粒小', 'Basalt: tiny grains') : L_('玄武岩', 'Basalt'), z > 0.5 ? 796 : SPC[1][0], 510, C.cold, 30, 300);
      if (z > 0.5) T(c, L_('冷得越慢，結晶越大', 'Slower cooling, larger crystals'), 262, 38, C.yellow, 34, 480);
    }
  }
  function draw(c, t, dt, L) {
    boxes = []; window.CR_ART_1229.boxes = boxes; c.save(); c.setLineDash([]);
    L.loupe = cl(L.loupe + (L.lk ? dt : -dt) * 2.5); const n = L.cur ? L.cur.n : '', rock = L.rk > 0, k = rock ? sm(0, 0.75, L.rk) : 0, e = rock ? kEase(cl(L.rk)) : 0;
    if (k < 1) labScene(c, t, L);
    if (rock) { c.save(); c.globalAlpha = k; rockScene(c, L, k); c.restore(); }
    /* 兩片結晶的放大：第三步在杯子上方，第四步縮小移到標本旁邊 */
    const g = rock ? 1 : L.loupe; if (g > 0) ['warm', 'cold'].forEach((kind, i) => { const x0 = i ? CX : WX, x = lerp(x0, SAL[i][0], e), y = lerp(LY, SAL[i][1], e), r = lerp(LR, SR, e); if (!rock) cone(c, x0, TOP - 2, 15, x, y, r, g); lens(c, x, y, r, g, salol(kind, L.tau, x, y, r), !rock); });
    if (!rock && L.loupe > 0.5) {
      const f = kind => { const v = frac(kind, L.tau); return v >= 1 ? null : L_(`凝固了 ${Math.floor(v * 100)}%`, `${Math.floor(v * 100)}% solid`); };
      T(c, f('warm') || L_('晶體少、顆粒大', 'Few, large crystals'), WX, 279, C.yellow, 27, 250); T(c, f('cold') || L_('晶體多、顆粒小', 'Many, small crystals'), CX, 279, C.yellow, 27, 250);
      if (n === 'grow') T(c, L_('時間快轉', 'Sped up'), 112, 60, C.dim, 24);
    } else if (!rock) {
      let s, col = C.white; if (L.i > 0) { s = L_('哪一片的晶體會比較大？', 'Which slide grows bigger crystals?'); col = C.yellow; } else if (n === 'dripW' || n === 'dW') s = L_('溫水上：像岩漿在地下深處', 'On warm water: like magma deep down'); else if (n === 'dripC' || n === 'dC') s = L_('冰水上：像岩漿噴出地表', 'On ice water: like erupted magma'); else s = L_('用熔化的水楊酸苯酯模擬岩漿', 'Melted salol stands in for magma');
      T(c, s, 540, 40, col, 34, 780);
    }
    c.restore();
  }
  window.CR_ART_1229 = { boxes };
  const cfg = LABS.cr.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: 14, y: 248, w: 182, h: 234 };       /* 熱水浴與滴管 */
  cfg.flow[2].zone = { x: 240, y: 288, w: 628, h: 58 };       /* 兩片玻片 */
  cfg.flow[3].zone = { x: 240, y: 296, w: 628, h: 178 };      /* 兩個杯子與玻片 */
})();
