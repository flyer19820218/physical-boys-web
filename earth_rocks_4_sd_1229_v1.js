/* earth_rocks_4｜實驗台 sd「瓶中沉積＋壓密膠結」實景畫面（只換畫圖；流程、步驟、狀態沿用頁面的 SD／sdInit／flow 與 L.cups／pours／settle／plate／cmp／evap／cem／dry／lk／loupe）
   透明瓶裡：每一顆礫石落到自己的位置 → 沙蓋在上面 → 泥讓水混濁、最慢沉，水從上面開始變清；三杯疊成三組「下粗上細」。
   放大鏡：同一批沙粒由鬆到緊（壓密），礦物質從顆粒表面往孔隙裡長滿（膠結）。做完後右邊是野外的沉積岩地層（下老上新）。
   各層最後的厚度、變薄的比例、水面高度都取自頁面的 sdLay／sdShrink／sdWaterH。沒有畫手。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.sd || typeof SD === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#9fe6ff', warm: '#ffc08a', dim: '#d5ddd6' };
  const L_ = (zh, en) => tr(zh, en), cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const RT = new Float32Array(65536); { let s = 20261229; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const h1 = (n, k) => RT[(n * 97 + k * 7919) & 65535];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };
  const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
  const ell = (c, x, y, a, b, s, e, r) => { c.beginPath(); c.ellipse(x, y, a, b, r || 0, s || 0, e === undefined ? TAU : e); };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(q => g.addColorStop(q[0], q[1])); return g; };

  /* ═══ 位置：瓶子（稍微俯視的圓筒）、杯子、放大鏡、地層照片 ═══ */
  const JX = 230, RX = 165, RY = 22, BY = 492, RIM = 148, K = (BY - RIM) / SD.JAR.H, X0 = JX - RX, W = RX * 2;
  const CK = 1.2, CB = 490, HOME = [560, 690, 820], LIP = { x: 345, y: 72 }, LP = { x: 700, y: 256, r: 162 }, PH = { x: 500, y: 76, w: 446, h: 420 };
  const arc = x => { const u = (x - JX) / RX; return RY * Math.sqrt(Math.max(0, 1 - u * u)); };
  const HT = { g: SD.LAY.g * K, s: SD.LAY.s * K, m: SD.LAY.m * K };

  /* ═══ 礫石、沙、泥的材質 ═══ */
  const PC = [[150, 143, 132], [120, 114, 106], [176, 164, 146], [138, 116, 98], [108, 116, 120], [188, 182, 172], [156, 126, 102]];
  function peb(g, x, y, a, b, r, k) {
    const q = PC[k % 7], f = v => `rgb(${q[0] * v | 0},${q[1] * v | 0},${q[2] * v | 0})`, d = g.createRadialGradient(x - a * 0.35, y - b * 0.45, a * 0.1, x, y, a * 1.15); d.addColorStop(0, f(1.32)); d.addColorStop(0.55, f(0.98)); d.addColorStop(1, f(0.5));
    g.fillStyle = d; ell(g, x, y, a, b, 0, TAU, r); g.fill(); g.strokeStyle = 'rgba(38,30,24,0.55)'; g.lineWidth = Math.max(0.6, a * 0.07); g.stroke();
  }
  /* 每一杯的礫石：大的在下、小一點的在上；每顆有自己的位置，也是它落下的終點 */
  const PEB = [0, 1, 2].map(i => {
    const o = []; [[7.4, 13.2, 7], [5, 9.6, 15.6]].forEach(([r, sp, y], w) => { for (let n = 0, x = 3 + 5 * h1(i, 3 + w); x < W; n++) { const k = i * 200 + w * 90 + n, q = r * (0.8 + 0.42 * h1(k, 11)); o.push({ x, y: -(y + (h1(k, 12) - 0.5) * 3), a: q, b: q * (0.72 + 0.2 * h1(k, 13)), r: (h1(k, 14) - 0.5) * 0.8, k: Math.floor(h1(k, 15) * 7) }); x += sp * (0.86 + 0.34 * h1(k, 16)); } });
    const lo = o.filter(p => p.y > -11), hi = o.filter(p => p.y <= -11), mix = a => a.map((p, n) => [h1(n + i * 50, 17), p]).sort((p, q) => p[0] - q[0]).map(q => q[1]); return mix(lo).concat(mix(hi)).map((p, n, A) => { p.t = 0.36 + n / A.length * 1.5; p.d = 0.62 + 0.2 * h1(n + i * 60, 18); p.sp = (h1(n + i * 60, 19) - 0.5) * 9; return p; });
  });
  const PAD = 4;
  function strip(k, i) {
    const H = Math.ceil(HT[k]) + PAD, v = mk(W, H), g = v.getContext('2d');
    if (k === 'g') { g.fillStyle = '#6a5a46'; g.fillRect(0, PAD + 5, W, H); PEB[i].slice().sort((a, b) => a.y - b.y).forEach(p => peb(g, p.x, H + p.y, p.a, p.b, p.r, p.k)); return v; }
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = (y * W + x) * 4, dep = (y - PAD) / (H - PAD), top = PAD - 1.5 + 2.4 * (n2(x / 14 + i * 9, 3) - 0.5) + (RT[(x * 31 + i * 71) & 65535] - 0.5); if (y < top) continue;
      const a = RT[(x * 73 + y * 1931 + i * 400) & 65535], b = RT[((x >> 1) * 57 + (y >> 1) * 977 + i * 90) & 65535]; let s;
      if (k === 's') { s = 0.86 + 0.24 * lerp(a, b, cl(dep)) + 0.1 * (n2(x / 20, y / 3 + i * 5) - 0.5); if (b > 0.93) s *= 0.66; if (a > 0.95) s *= 1.17; d[n] = 208 * s; d[n + 1] = 170 * s; d[n + 2] = 112 * s; }
      else { s = 0.9 + 0.09 * a + 0.16 * (n2(x / 46, y / 1.7 + i * 7) - 0.5); d[n] = 104 * s; d[n + 1] = 80 * s; d[n + 2] = 64 * s; }
      d[n + 3] = 255;
    }
    g.putImageData(im, 0, 0); return v;
  }
  const TX = { g: [0, 1, 2].map(i => strip('g', i)), s: [0, 1, 2].map(i => strip('s', i)), m: [0, 1, 2].map(i => strip('m', i)) };
  /* 混濁的水：雲霧狀的泥 */
  const FOG = (() => { const w = 256, v = mk(w, w), g = v.getContext('2d'), im = g.createImageData(w, w), d = im.data; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const f = (a, b) => 0.55 * n2(a / 34, b / 26) + 0.3 * n2(a / 15 + 9, b / 12) + 0.15 * n2(a / 7, b / 6), u = x / w, q = lerp(f(x + w, y), f(x, y), sm(0, 0.3, u)), k = (y * w + x) * 4; d[k] = 206; d[k + 1] = 172; d[k + 2] = 130; d[k + 3] = 255 * sm(0.42, 0.8, q) * 0.75 * sm(0, 0.12, y / w) * sm(1, 0.88, y / w); } g.putImageData(im, 0, 0); return v; })();
  const PUFF = (() => { const v = mk(64, 64), g = v.getContext('2d'), a = g.createRadialGradient(32, 32, 2, 32, 32, 32); a.addColorStop(0, 'rgba(150,116,82,0.75)'); a.addColorStop(0.5, 'rgba(150,116,82,0.34)'); a.addColorStop(1, 'rgba(150,116,82,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return v; })();
  const MIX = (() => { const v = mk(170, 110), g = v.getContext('2d'); g.fillStyle = '#8e7455'; g.fillRect(0, 0, 170, 110); for (let n = 0; n < 5200; n++) { g.fillStyle = ['#cfa970', '#6e5844', '#e0c48e', '#7c6248', '#b8925c'][n % 5]; g.fillRect(h1(n, 21) * 170, h1(n, 22) * 110, 1.3, 1.3); } for (let n = 0; n < 120; n++) { const r = 2.6 + 3 * h1(n, 25); peb(g, h1(n, 23) * 170, 3 + h1(n, 24) * 107, r, r * 0.8, h1(n, 26) * 3, n); } return v; })();

  /* ═══ 圖例：三種顆粒，同樣的放大倍率 ═══ */
  const KEY = ['g', 's', 'm'].map((k, q) => {
    const r = 74, v = mk(r * 2, r * 2), g = v.getContext('2d'); g.save(); ell(g, r, r, r - 3, r - 3); g.clip(); g.fillStyle = ['#4d443a', '#a47f4c', '#69513f'][q]; g.fillRect(0, 0, 148, 148);
    if (q === 0) for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const n = j * 6 + i, a = 16 + 5 * h1(n, 31); peb(g, i * 30 - 4 + (j % 2) * 15 + 6 * h1(n, 32), j * 27 + 6 * h1(n, 33), a, a * 0.78, h1(n, 34) * 3, Math.floor(h1(n, 35) * 7)); }
    if (q === 1) for (let n = 0; n < 1700; n++) { const x = h1(n, 36) * 148, y = h1(n, 37) * 148, a = 2 + 1.1 * h1(n, 38); g.fillStyle = ['#d9b67c', '#c69c5e', '#ecd3a2', '#b48a50', '#e2c48c'][n % 5]; ell(g, x, y, a, a * 0.82, 0, TAU, n); g.fill(); g.strokeStyle = 'rgba(84,56,26,0.4)'; g.lineWidth = 0.6; g.stroke(); }
    if (q === 2) { for (let n = 0; n < 6000; n++) { g.fillStyle = n % 2 ? 'rgba(130,102,80,0.5)' : 'rgba(58,42,32,0.4)'; g.fillRect(h1(n, 39) * 148, h1(n, 40) * 148, 1, 1); } }
    const a = g.createRadialGradient(r - 18, r - 24, 20, r, r, r); a.addColorStop(0, 'rgba(255,250,230,0.14)'); a.addColorStop(0.7, 'rgba(20,14,10,0)'); a.addColorStop(1, 'rgba(14,16,12,0.5)'); g.fillStyle = a; g.fillRect(0, 0, 148, 148); g.restore(); g.strokeStyle = '#f0f4f0'; g.lineWidth = 3; ell(g, r, r, r - 2, r - 2); g.stroke(); return v;
  });

  /* ═══ 放大鏡裡的沙粒：先疊成鬆的一堆，再算出擠緊後的位置（同一批顆粒） ═══ */
  const GR = (() => {
    const D = 344, o = [], dx = (a, b) => { let d = a - b; if (d > D / 2) d -= D; if (d < -D / 2) d += D; return d; };
    const top = (x, r) => { let y = 205 - r; for (const p of o) { const d = dx(x, p.x), s = r + p.r; if (Math.abs(d) < s) y = Math.min(y, p.y - Math.sqrt(s * s - d * d)); } return y; };
    for (let n = 0; n < 230; n++) { const r = 19 + 10 * h1(n, 41); let x = h1(n, 42) * D, y = top(x, r); for (let k = 0; k < (h1(n, 43) < 0.55 ? 60 : 9); k++) { const a = top(x - 2, r), b = top(x + 2, r); if (a > y && a >= b) { x -= 2; y = a; } else if (b > y) { x += 2; y = b; } else break; } if (y < -430) continue; o.push({ x: ((x % D) + D) % D, y, r }); }
    o.forEach(p => { p.x1 = p.x; p.y1 = p.y; });
    for (let k = 0; k < 170; k++) { for (const p of o) p.y1 = Math.min(205 - p.r * 0.9, p.y1 + 1.1); for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) { const a = o[i], b = o[j], ey = a.y1 - b.y1, s = (a.r + b.r) * 0.9; if (ey > s || ey < -s) continue; const ex = dx(a.x1, b.x1), d = Math.hypot(ex, ey) || 1; if (d >= s) continue; const m = (s - d) / d * 0.5; a.x1 += ex * m; a.y1 += ey * m; b.x1 -= ex * m; b.y1 -= ey * m; } }
    o.forEach((p, n) => {
      const N = 11, P = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, q = p.r * (0.96 + 0.12 * h1(n * 13 + i, 44)); P.push([Math.cos(a) * q, Math.sin(a) * q]); }
      p.path = (g, s) => { g.beginPath(); for (let i = 0; i <= N; i++) { const a = P[i % N], b = P[(i + 1) % N], x = (a[0] + b[0]) / 2 * s, y = (a[1] + b[1]) / 2 * s; i ? g.quadraticCurveTo(a[0] * s, a[1] * s, x, y) : g.moveTo(x, y); } g.closePath(); };
      p.x1 = p.x + dx(((p.x1 % D) + D) % D, p.x); p.rot = (h1(n, 45) - 0.5) * 0.5;
      const v = mk(80, 80), g = v.getContext('2d'); g.translate(40, 40); p.path(g, 1); const q = [[224, 190, 136], [204, 160, 100], [238, 216, 172], [190, 148, 96], [226, 222, 208]][Math.floor(h1(n, 46) * 5)], f = m => `rgb(${Math.min(255, q[0] * m) | 0},${Math.min(255, q[1] * m) | 0},${Math.min(255, q[2] * m) | 0})`, a = g.createRadialGradient(-p.r * 0.35, -p.r * 0.45, 2, 0, 0, p.r * 1.1); a.addColorStop(0, f(1.16)); a.addColorStop(0.55, f(0.97)); a.addColorStop(1, f(0.62)); g.fillStyle = a; g.fill();
      g.save(); g.clip(); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(90,60,28,0.2)' : 'rgba(255,252,238,0.3)'; ell(g, (h1(n * 31 + i, 47) - 0.5) * p.r * 2, (h1(n * 31 + i, 48) - 0.5) * p.r * 2, 1 + 2.2 * h1(n + i, 49), 1.1, 0, TAU, i); g.fill(); } g.restore(); p.path(g, 1); g.strokeStyle = 'rgba(78,50,22,0.75)'; g.lineWidth = 1.4; g.stroke(); p.cv = v;
    });
    o.D = D; return o;
  })();
  const each = (cmp, f) => { for (const p of GR) { const y = lerp(p.y, p.y1, cmp); if (y < -200 || y > 200) continue; let x = ((lerp(p.x, p.x1, cmp) % GR.D) + GR.D) % GR.D - GR.D / 2; f(p, x, y); if (x < -140) f(p, x + GR.D, y); if (x > 140) f(p, x - GR.D, y); } };
  const CR = (() => { const v = mk(330, 330), g = v.getContext('2d'); g.fillStyle = '#efe7cf'; g.fillRect(0, 0, 330, 330); for (let n = 0; n < 1100; n++) { const x = h1(n, 51) * 330, y = h1(n, 52) * 330, s = 3 + 6 * h1(n, 53), a = h1(n, 54) * 3; g.fillStyle = ['rgba(255,255,250,0.75)', 'rgba(214,202,170,0.6)', 'rgba(247,240,220,0.8)'][n % 3]; g.strokeStyle = 'rgba(150,134,100,0.35)'; g.lineWidth = 0.7; g.beginPath(); [[-1, -0.6], [0.5, -0.6], [1, 0.6], [-0.5, 0.6]].forEach(([p, q], i) => { const X = x + (p * Math.cos(a) - q * Math.sin(a)) * s, Y = y + (p * Math.sin(a) + q * Math.cos(a)) * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); g.stroke(); } return v; })();
  const CM = mk(330, 330), CG = CM.getContext('2d'); let cmKey = -1;
  /* 膠結：礦物質從顆粒表面往孔隙裡長，最後填滿 */
  function cement(k) { if (cmKey === k) return CM; cmKey = k; CG.globalCompositeOperation = 'source-over'; CG.clearRect(0, 0, 330, 330); CG.fillStyle = '#fff'; each(1, (p, x, y) => { CG.save(); CG.translate(165 + x, 165 + y); CG.rotate(p.rot); p.path(CG, 1 + 0.02 + 0.6 * k); CG.fill(); CG.restore(); }); if (k > 0.8) { CG.globalAlpha = cl((k - 0.8) / 0.18); CG.fillRect(0, 0, 330, 330); CG.globalAlpha = 1; } CG.globalCompositeOperation = 'source-in'; CG.drawImage(CR, 0, 0); return CM; }

  /* ═══ 野外的地層：礫岩、砂岩、頁岩重複三次，頁岩軟、凹進去 ═══ */
  const TOPY = 74, SET = 106, ROCK = (() => {
    const w = PH.w, h = PH.h, v = mk(w, h), g = v.getContext('2d'); g.fillStyle = lg(g, 0, 0, 0, 90, [[0, '#4e93bb'], [1, '#bcdbe2']]); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.5)'; for (let n = 0; n < 26; n++) { const u = Math.floor(n / 9); ell(g, 90 + u * 150 + (h1(n, 61) - 0.5) * 80, 22 + u * 6 + (h1(n, 62) - 0.5) * 9, 12 + 14 * h1(n, 63), 5 + 4 * h1(n, 64)); g.fill(); }
    const im = g.getImageData(0, 0, w, h), d = im.data, warp = x => 9 * (n2(x / 150, 5) - 0.5) + 4 * (n2(x / 38, 9) - 0.5), edge = x => TOPY - 12 + 9 * (n2(x / 40, 2) - 0.5), foot = x => 396 - 13 * n2(x / 60, 7) - 6 * n2(x / 17, 3);
    const jt = [34, 88, 131, 190, 236, 301, 342, 402, 440], prof = [0.75, 1, 0.12];
    for (let y = 40; y < h; y++) for (let x = 0; x < w; x++) {
      if (y < edge(x)) continue; const n = (y * w + x) * 4, a = RT[(x * 73 + y * 1931) & 65535], yy = y - TOPY - warp(x) - 3 * (n2(x / 11, y / 40) - 0.5); let r, gg, b, s;
      if (yy < 0) { s = 0.7 + 0.3 * n2(x / 5, y / 4) + 0.12 * a; r = 104 * s; gg = 78 * s; b = 50 * s; }
      else {
        const q = yy % SET, st = Math.floor(yy / SET), k = q < 28 ? 2 : q < 69 ? 1 : 0, l0 = k === 2 ? 0 : k === 1 ? 28 : 69, l1 = k === 2 ? 28 : k === 1 ? 69 : 106, up = q - l0, dn = l1 - q, nz = n2(x / 9, y / 7), nb = n2(x / 42 + st * 5, y / 30);
        if (k === 2) { const lam = n2(x / 60, yy / 1.5), fl = n2(x / 9, yy / 3.2); s = 0.62 + 0.42 * lam + 0.2 * fl; s *= 0.62 + 0.38 * sm(0, 13, up); r = 100 * s; gg = 94 * s; b = 88 * s; }
        else if (k === 1) { s = 0.86 + 0.16 * nz + 0.12 * (a - 0.5) + 0.12 * (n2(x / 90, yy / 2.6) - 0.5) + 0.14 * (nb - 0.5); s *= 1 + 0.16 * sm(7, 0, up) - 0.3 * sm(6, 0, dn); r = 214 * s; gg = 176 * s; b = 120 * s; }
        else { s = 0.72 + 0.2 * nz + 0.18 * (a - 0.5); s *= 1 + 0.12 * sm(6, 0, up) - 0.36 * sm(7, 0, dn); r = 158 * s; gg = 130 * s; b = 98 * s; }
        if (k < 2) { let c = 1, bl = 0; for (let m = 0; m < jt.length; m++) { const e = Math.abs(x - jt[m] - 12 * (n2(y / 24, m * 7 + st * 3) - 0.5) - 26 * h1(st * 9 + m, 65)); if (e < c * 2.4) c = Math.min(c, e / 2.4); if (x > jt[m]) bl = m; } const f = (0.35 + 0.65 * c) * (0.93 + 0.14 * h1(bl + st * 9, 66)); r *= f; gg *= f; b *= f; }
      }
      const ft = foot(x); if (y > ft) { s = 0.6 + 0.4 * n2(x / 6, y / 5) + 0.14 * a; r = 128 * s; gg = 110 * s; b = 86 * s; }
      d[n] = r; d[n + 1] = gg; d[n + 2] = b; d[n + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    for (let st = 0; st < 3; st++) for (let n = 0; n < 190; n++) { const x = h1(n + st * 200, 67) * w, q = 0.09 + 0.8 * h1(n + st * 200, 68), a = 2.4 + 4.8 * h1(n + st * 200, 69) * (0.5 + 0.5 * q), y = TOPY + warp(x) + st * SET + 71 + q * 33; if (y < foot(x) - 3) peb(g, x, y, a, a * 0.74, (h1(n, 70) - 0.5) * 0.9, n); }
    for (let n = 0; n < 60; n++) { const x = h1(n, 71) * w, y = foot(x) + 4 + 24 * h1(n, 72), a = 4 + 8 * h1(n, 73); g.fillStyle = 'rgba(20,16,12,0.4)'; ell(g, x + 3, y + a * 0.5, a, a * 0.5); g.fill(); peb(g, x, y, a, a * 0.7, h1(n, 74) - 0.5, [2, 3, 6, 1][n % 4]); }
    for (let n = 0; n < 900; n++) { const x = h1(n, 75) * w, y = edge(x) + 5 * h1(n, 76), l = 5 + 9 * h1(n, 77); g.strokeStyle = ['#4d7a3c', '#6c9a4c', '#3c6432', '#86ae5c'][n % 4]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - l * 0.6, x + (h1(n, 78) - 0.5) * 7, y - l); g.stroke(); }
    g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(255,240,205,0.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(14,18,24,0.26)']]); g.fillRect(0, 0, w, h); return v;
  })();

  /* ═══ 背景 ═══ */
  const BG = (() => { const v = mk(960, 540), g = v.getContext('2d'), y0 = 412; g.fillStyle = lg(g, 0, 0, 0, y0, [[0, '#0d201a'], [1, '#1b3a31']]); g.fillRect(0, 0, 960, y0); const a = g.createRadialGradient(430, 200, 20, 430, 200, 520); a.addColorStop(0, 'rgba(120,190,165,0.17)'); a.addColorStop(1, 'rgba(120,190,165,0)'); g.fillStyle = a; g.fillRect(0, 0, 960, y0);
    g.fillStyle = lg(g, 0, y0, 0, 540, [[0, '#43342a'], [0.35, '#352920'], [1, '#1d1813']]); g.fillRect(0, y0, 960, 540 - y0); for (let k = 0; k < 90; k++) { const y = y0 + 4 + Math.pow(h1(k, 81), 1.4) * 124, x = h1(k, 82) * 960, w = 120 + h1(k, 83) * 340; g.strokeStyle = k % 3 ? 'rgba(20,12,8,0.22)' : 'rgba(210,170,125,0.07)'; g.lineWidth = 1 + h1(k, 84); g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w / 3, y + 3, x + w / 3, y - 3, x + w, y); g.stroke(); } g.fillStyle = 'rgba(235,200,160,0.28)'; g.fillRect(0, y0, 960, 2); return v; })();

  /* ═══ 工具 ═══ */
  let boxes = [];
  function T(c, s, x, y, col, size, maxW, al) {
    const F = z => `bold ${z}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; c.save(); c.font = F(size); let w = c.measureText(s).width; while (maxW && w > maxW && size > 22) { size--; c.font = F(size); w = c.measureText(s).width; }
    if (al === 'left') x += w / 2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(9,24,19,0.88)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); if (c.globalAlpha > 0.5) boxes.push([s, x - w / 2, y - size * 0.55, x + w / 2, y + size * 0.55, size]); c.restore();
  }
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= cl(a); f(); c.restore(); };
  /* 圓筒裡 y1（上）到 y2（下）之間，從正面看到的那一塊 */
  const band = (c, y1, y2) => { c.beginPath(); c.moveTo(X0, y1); c.ellipse(JX, y1, RX, RY, 0, Math.PI, 0, true); c.lineTo(X0 + W, y2); c.ellipse(JX, y2, RX, RY, 0, 0, Math.PI); c.closePath(); };
  const body = (c, y1, y2) => { c.beginPath(); c.moveTo(X0, y1); c.ellipse(JX, y1, RX, RY, 0, Math.PI, TAU); c.lineTo(X0 + W, y2); c.ellipse(JX, y2, RX, RY, 0, 0, Math.PI); c.closePath(); };

  /* ═══ 每一杯沉積的時間（秒）：倒 1.6 → 放回杯子 2.5 → settle。頁面在放回杯子時不更新 settle，這裡接著算，讓顆粒不會停在水裡 ═══ */
  const FALL = 0.36, T1 = 4.1, clock = [0, 0, 0], endT = i => T1 + (i ? 4.5 : 7);
  function times(L, dt) { return [0, 1, 2].map(i => { const P = L.pours[i], s = L.settle[i]; if (P <= 0) clock[i] = 0; else if (P < 1) clock[i] = P * 1.6; else if (s > 0) clock[i] = Math.max(clock[i], T1 + s * (endT(i) - T1)); else clock[i] = Math.min(T1, Math.max(1.6, clock[i] + dt)); return s >= 1 ? 99 : clock[i]; }); }
  const fr = (i, u) => ({ g: cl((u - 1.05) / 1.65), s: cl((u - 2.7) / 2.9), m: u > 90 ? 1 : kEase(cl((u - 4.4) / (endT(i) - 4.4))) });

  /* 沉積物：先疊在平的圖上，再彎成圓筒 */
  const FH = 230, FL = mk(W, FH), FG = FL.getContext('2d'); let flKey = '', bedH = 0; const lay = [];
  function beds(L, us) {
    const key = us.map(u => u.toFixed(3)).join() + L.cmp; if (key === flKey) return; flKey = key; FG.clearRect(0, 0, W, FH); bedH = 0; const q = k => 1 - L.cmp * SD_SQ[k], list = [];
    for (let i = 0; i < 3; i++) { const f = fr(i, us[i]), y0 = bedH; ['g', 's', 'm'].forEach(k => { const h = HT[k] * q(k) * f[k]; if (f[k] > 0) list.push([k, i, bedH, h, f[k], q(k)]); bedH += h; }); lay[i] = [y0, bedH, HT.g * q('g') * f.g, HT.s * q('s') * f.s, HT.m * q('m') * f.m]; }
    for (let n = list.length - 1; n >= 0; n--) { const [k, i, y, h, f, z] = list[n], t = TX[k][i], full = HT[k], base = FH - y;
      if (k === 'g' && f < 1) continue;                                                            /* 還在落下的礫石一顆一顆畫 */
      const sh = PAD + full * f; FG.drawImage(t, 0, t.height - full * f - (f < 1 ? 1 : PAD), W, full * f + (f < 1 ? 1 : PAD), 0, base - h - (f < 1 ? 1 : PAD) * z, W, h + (f < 1 ? 1 : PAD) * z + 0.6); }
  }

  function jar(c, t, L, us) {
    const n = L.cur ? L.cur.n : '', yb = BY - bedH, wh = sdWaterH(L), yw = Math.min(BY - wh * K, yb), wet = yw < yb - 0.6, P = L.plate, py = BY - (SD.base - P.y) * K;
    c.fillStyle = 'rgba(8,8,6,0.45)'; ell(c, JX + 16, BY + 8, RX * 1.1, RY * 1.15); c.fill();
    body(c, RIM, BY); c.fillStyle = 'rgba(190,225,225,0.06)'; c.fill(); c.strokeStyle = 'rgba(225,242,242,0.55)'; c.lineWidth = 3; ell(c, JX, RIM, RX, RY, Math.PI, TAU); c.stroke();
    if (wet) { body(c, yw, yb); c.fillStyle = lg(c, X0, 0, X0 + W, 0, [[0, 'rgba(38,104,134,0.72)'], [0.25, 'rgba(92,168,196,0.5)'], [0.7, 'rgba(92,168,196,0.5)'], [1, 'rgba(34,96,126,0.76)']]); c.fill(); } else if (bedH < 1) { ell(c, JX, BY, RX, RY); c.fillStyle = 'rgba(160,210,215,0.12)'; c.fill(); }
    ell(c, JX, BY, RX - 3, RY - 2); c.strokeStyle = 'rgba(210,238,240,0.3)'; c.lineWidth = 1.5; c.stroke();
    /* 沉積物的上表面與正面 */
    if (bedH > 0.5) {
      let k = 'g', ti = 0; for (let i = 0; i < 3; i++) { const f = fr(i, us[i]); if (f.g >= 1) { k = 'g'; ti = i; } if (f.s > 0.05) k = 's'; if (f.m > 0.12) k = 'm'; }
      const tx = TX[k][ti]; if (us[0] > 2.7) { c.save(); ell(c, JX, yb, RX, RY); c.clip(); c.drawImage(tx, 0, PAD + 2, W, tx.height - PAD - 2, X0, yb - RY - 1, W, RY * 2 + 2); c.fillStyle = 'rgba(255,240,210,0.1)'; c.fillRect(X0, yb - RY, W, RY * 2); c.restore(); }
      for (let x = 0; x < W; x += 2) c.drawImage(FL, x, 0, 2, FH, X0 + x, BY - FH + arc(X0 + x + 1), 2, FH);
    }
    /* 泥：混濁的上緣慢慢往下降，水從上面開始變清 */
    if (wet) for (let i = 0; i < 3; i++) { const u = us[i]; if (u <= 0 || u > 90) continue; const left = 1 - fr(i, u).m, a = left * sm(FALL, 2, u); if (a <= 0.01) continue; const y1 = lerp(yw, yb, sm(3.4, endT(i) - 0.2, u) * 0.92), d = yb - y1;
      c.save(); body(c, yw, yb); c.clip(); c.fillStyle = lg(c, 0, y1 - 14, 0, yb + RY, [[0, 'rgba(140,108,76,0)'], [Math.min(0.5, 34 / (d + 36)), `rgba(140,108,76,${0.56 * a})`], [1, `rgba(120,90,62,${0.86 * a})`]]); c.fillRect(X0, y1 - 14, W, d + RY + 14);
      c.globalAlpha = a * 0.42; const dr = (t * 7) % 256; for (let x = -dr; x < W; x += 256) c.drawImage(FOG, X0 + x, y1 - 4, 256, d + 26); c.globalAlpha = a * 0.3; const d2 = (t * 4 + 90) % 300; for (let x = -300 + d2; x < W; x += 300) c.drawImage(FOG, X0 + x, y1 + d * 0.2, 300, d * 0.8 + 24);
      if (u < 3.4) { const e = sm(3.4, 2.1, u); for (let m = 0; m < 22; m++) { const q = (u - FALL) * 0.62 - m / 22 * 0.95; if (q <= 0) continue; const z = cl(q), r = 16 + 46 * z; c.globalAlpha = 0.6 * e * cl(q * 6); c.drawImage(PUFF, LIP.x - 8 - (30 + 170 * h1(m, 91)) * z * z + 10 * Math.sin(m * 2 + t) * z - r, lerp(yw, yb, Math.min(1, z * 1.05)) - r * 0.8, r * 2, r * 1.6); } }
      c.restore(); }
    /* 正在落下的顆粒 */
    for (let i = 0; i < 3; i++) { const u = us[i]; if (u <= 0 || u > 6.2) continue; const b0 = BY - lay[i][0];
      if (u < 2.7) { c.save(); body(c, RIM, BY); c.clip(); if (u > 1.95) { band(c, b0 - HT.g + 5, b0); c.globalAlpha = sm(1.95, 2.6, u); c.fillStyle = '#6a5a46'; c.fill(); c.globalAlpha = 1; } PEB[i].forEach(p => { const q = (u - p.t) / p.d; if (q <= 0) return; const x1 = X0 + p.x, y1 = b0 + p.y + arc(cl(p.x / W) * W + X0), z = cl(q); peb(c, lerp(LIP.x - 8 + p.sp, x1, Math.pow(z, 1.25)), lerp(yw, y1, z), p.a, p.b, p.r + (1 - z) * 5, p.k); }); c.restore(); }
      for (let m = 0; m < 260; m++) { const w = m + i * 300, te = FALL + h1(w, 92) * 1.55, d = 1.9 + 2 * h1(w, 93), q = (u - te) / d; if (q <= 0 || q >= 1) continue; const x1 = X0 + 5 + h1(w, 94) * (W - 10), y1 = yb + arc(x1) * (2 * h1(w, 95) - 1); c.fillStyle = m % 3 ? '#e2c088' : '#c49a5c'; c.fillRect(lerp(LIP.x - 8 + (h1(w, 96) - 0.5) * 12, x1, Math.pow(q, 0.8)) + 1.6 * Math.sin(u * 3 + m), lerp(yw, y1, q), 2.3, 2.3); } }
    /* 乾溼與膠結：從上面往下，礦物質析出、顏色變淺 */
    if (bedH > 0.5) {
      const cy = yb + bedH * L.cem; if (L.cem < 1 && us[0] > 2.7) { band(c, cy, BY); c.fillStyle = 'rgba(18,46,56,0.2)'; c.fill(); }
      if (L.cem > 0) { c.save(); band(c, yb, cy); c.clip(); c.fillStyle = `rgba(242,235,214,${0.14 + 0.1 * L.dry})`; c.fillRect(X0, yb, W, bedH + RY); c.fillStyle = 'rgba(255,255,248,0.75)'; for (let m = 0; m < 320; m++) c.fillRect(X0 + h1(m, 97) * W, yb + h1(m, 98) * (bedH + RY), 1.5, 1.5); c.restore(); if (L.cem < 1) { c.strokeStyle = 'rgba(255,250,225,0.7)'; c.lineWidth = 2; ell(c, JX, cy, RX - 1, RY, 0.05, Math.PI - 0.05); c.stroke(); } }
      band(c, yb, BY); c.fillStyle = lg(c, X0, 0, X0 + W, 0, [[0, 'rgba(10,12,10,0.6)'], [0.16, 'rgba(10,12,10,0.12)'], [0.34, 'rgba(255,248,225,0.1)'], [0.6, 'rgba(10,12,10,0)'], [1, 'rgba(10,12,10,0.62)']]); c.fill();
      if (L.dry > 0) { c.save(); c.globalAlpha = L.dry; body(c, yb, BY); c.strokeStyle = 'rgba(255,240,190,0.9)'; c.lineWidth = 2.5; c.stroke(); ell(c, JX, yb, RX, RY, 0, Math.PI); c.stroke(); c.restore(); }
    }
    /* 壓的圓板：有小孔，水可以穿過 */
    if (py > -30) { const r = RX - 7, ry = RY - 2; c.fillStyle = lg(c, JX - 7, 0, JX + 7, 0, [[0, '#6d787a'], [0.35, '#eef3f2'], [1, '#6a7577']]); c.fillRect(JX - 7, py - 290, 14, 284);
      c.fillStyle = lg(c, JX - r, 0, JX + r, 0, [[0, '#566163'], [0.3, '#dfe7e6'], [0.65, '#a6b1b1'], [1, '#4d585a']]); c.beginPath(); c.ellipse(JX, py - 12, r, ry, 0, Math.PI, 0, true); c.lineTo(JX + r, py - 1); c.ellipse(JX, py - 1, r, ry, 0, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = lg(c, 0, py - 34, 0, py + 8, [[0, '#b5c0c0'], [1, '#e2e9e8']]); ell(c, JX, py - 12, r, ry); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = 'rgba(44,62,64,0.75)'; for (let a = 0; a < 26; a++) { const o = a < 9, q = o ? a / 9 * TAU : (a - 9) / 17 * TAU, m = o ? 0.42 : 0.78; ell(c, JX + Math.cos(q) * r * m, py - 12 + Math.sin(q) * ry * m, 6, 1.9); c.fill(); }
      c.fillStyle = lg(c, JX - 7, 0, JX + 7, 0, [[0, '#6d787a'], [0.35, '#eef3f2'], [1, '#6a7577']]); c.fillRect(JX - 7, py - 60, 14, 48);
      if (wet && py > yw) { c.save(); body(c, yw, Math.min(yb, py)); c.clip(); c.fillStyle = 'rgba(80,158,188,0.26)'; c.fillRect(X0, yw - RY, W, 400); c.restore(); }
      if (n === 'press') [-88, 88].forEach(x => arrow(c, JX + x, py - 104, JX + x, py - 34, C.yellow)); }
    if (wet) { ell(c, JX, yw, RX - 2, RY - 1); c.fillStyle = 'rgba(190,232,240,0.3)'; c.fill(); c.strokeStyle = 'rgba(236,250,255,0.7)'; c.lineWidth = 1.8; c.stroke(); if (us.some(u => u > FALL && u < 1.6 + FALL)) for (let m = 0; m < 3; m++) { const u = (t * 1.5 + m / 3) % 1; c.strokeStyle = `rgba(245,252,255,${0.8 * (1 - u)})`; ell(c, LIP.x - 6 - 6 * u, yw + 1, 7 + 30 * u, 2 + 8 * u); c.stroke(); } }
    if (n === 'evap') for (let m = 0; m < 7; m++) { const u = (t * 0.32 + m / 7) % 1, x = X0 + 36 + m * 43, y = yw - 8 - u * 90; c.save(); const g = c.createRadialGradient(0, 0, 1, 0, 0, 30); g.addColorStop(0, 'rgba(234,246,246,0.3)'); g.addColorStop(1, 'rgba(234,246,246,0)'); c.globalAlpha = Math.sin(Math.PI * u); c.translate(x + 6 * Math.sin(t * 1.4 + m), y); c.scale(0.7 + 0.5 * u, 1.1); c.fillStyle = g; c.fillRect(-30, -30, 60, 60); c.restore(); }
    /* 玻璃 */
    c.strokeStyle = 'rgba(230,246,246,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X0 - 1.5, RIM); c.lineTo(X0 - 1.5, BY); c.ellipse(JX, BY + 2, RX + 1.5, RY + 1, 0, Math.PI, 0, true); c.lineTo(X0 + W + 1.5, RIM); c.stroke(); c.strokeStyle = 'rgba(242,253,253,0.95)'; c.lineWidth = 4; ell(c, JX, RIM, RX + 1, RY, 0, Math.PI); c.stroke();
    c.fillStyle = lg(c, X0 + 12, 0, X0 + 42, 0, [[0, 'rgba(255,255,255,0)'], [0.4, 'rgba(255,255,255,0.34)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(X0 + 12, RIM + 22, 30, BY - RIM - 24); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(X0 + W - 26, RIM + 20, 9, BY - RIM - 24);
    /* 從杯口落下：每一顆離開杯口後只受重力往下掉（越掉越快）；停止倒之後，最後一批也落進水裡才消失 */
    for (let i = 0; i < 3; i++) { const u = us[i]; if (u <= 0 || u >= 1.6 + FALL) continue; const y0 = LIP.y + 3; for (let m = 0; m < 210; m++) { const te = m / 210 * 1.6, q = (u - te) / FALL; if (q < 0 || q > 1) continue; const x = LIP.x - 3 - 5 * q + (h1(m, 102) - 0.5) * (6 + 4 * q), y = lerp(y0, yw, 0.18 * q + 0.82 * q * q); if (m % 5 === 0) peb(c, x, y, 5, 4, te * 40 + q, m); else { c.fillStyle = m % 2 ? '#d8b47a' : '#7d6550'; c.fillRect(x, y, 2.6, 3.4); } } }
  }
  function arrow(c, x0, y0, x1, y1, col) { const a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; [['rgba(9,24,19,0.85)', 11], [col, 5.5]].forEach(([s, w]) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x1 - Math.cos(a - 0.6) * 16, y1 - Math.sin(a - 0.6) * 16); c.lineTo(x1, y1); c.lineTo(x1 - Math.cos(a + 0.6) * 16, y1 - Math.sin(a + 0.6) * 16); c.stroke(); }); c.restore(); }

  /* 杯子：桌面 → 提起 → 橫移到瓶子旁邊 → 往上 → 杯口到瓶口上方（進度取自頁面的杯子位置），傾斜的角度與剩下的量照頁面 */
  function cupAt(C0, i) {
    const lp = labPt(C0, -SD.CUP.hw, -SD.CUP.H), hx = SD.CUPS[i] - SD.CUP.hw, qx = cl((hx - lp.x) / (hx - SD_LIP.x)), qy = qx > 0.001 ? 1 : cl((SD.base - SD.CUP.H - lp.y) / (SD.base - 120)), s = (qx + qy) / 2;
    const a = HOME[i] - SD.CUP.hw * CK, P = [[a, CB - SD.CUP.H * CK], [a, 316], [410, 316], [410, LIP.y], [LIP.x, LIP.y]], len = P.map((p, k) => k ? Math.hypot(p[0] - P[k - 1][0], p[1] - P[k - 1][1]) : 0), tot = len.reduce((x, y) => x + y, 0);
    const at = d => { d = Math.max(0, Math.min(tot, d)); for (let k = 1; k < 5; k++) { if (d <= len[k] || k === 4) { const u = len[k] ? Math.min(1, d / len[k]) : 1; return [lerp(P[k - 1][0], P[k][0], u), lerp(P[k - 1][1], P[k][1], u)]; } d -= len[k]; } };
    const w = Math.min(26, s * tot, (1 - s) * tot); let x = 0, y = 0; for (let k = -3; k <= 3; k++) { const p = at(s * tot + k / 3 * w); x += p[0] / 7; y += p[1] / 7; } return [x, y, s];
  }
  function cup(c, L, i) {
    const C0 = L.cups[i], [x, y, s] = cupAt(C0, i), a = C0.a || 0, hw = SD.CUP.hw, H = SD.CUP.H, q = labRot(SD_CUPC.lip[0], SD_CUPC.lip[1], a), A = SD_CUPA * C0.fill, e = 6;
    if (s < 0.3) { c.fillStyle = `rgba(8,8,6,${0.45 * (1 - s / 0.3)})`; ell(c, HOME[i] + 7, CB + 5, 38, 9); c.fill(); }
    c.save(); c.translate(x - q.x * CK, y - q.y * CK); c.scale(CK, CK); c.save(); c.rotate(a);
    const sh = () => { c.beginPath(); c.moveTo(-hw + 1, -H); c.lineTo(-hw + 1, -2); c.ellipse(0, -2, hw - 1, e, 0, Math.PI, 0, true); c.lineTo(hw - 1, -H); }; sh(); c.closePath(); c.fillStyle = 'rgba(200,232,234,0.1)'; c.fill(); c.strokeStyle = 'rgba(225,242,242,0.6)'; c.lineWidth = 1.8; ell(c, 0, -H, hw, e, Math.PI, TAU); c.stroke();
    if (A > 0.5) { const Lv = labLevel(SD_CUPC.shape, a, A); c.save(); sh(); c.closePath(); c.clip(); c.rotate(-a); c.drawImage(MIX, -85, Lv); if (Math.abs(a) < 0.1) { c.fillStyle = 'rgba(255,236,200,0.22)'; ell(c, 0, Lv + 3, hw, 4.5); c.fill(); } c.restore(); c.save(); sh(); c.closePath(); c.fillStyle = lg(c, -hw, 0, hw, 0, [[0, 'rgba(10,10,8,0.4)'], [0.3, 'rgba(255,250,235,0.12)'], [1, 'rgba(10,10,8,0.42)']]); c.fill(); c.restore(); }
    sh(); c.strokeStyle = 'rgba(232,247,247,0.85)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(244,253,253,0.95)'; c.lineWidth = 2.4; ell(c, 0, -H, hw, e, 0, Math.PI); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-hw + 6, -H + 10, 3.5, H - 20); c.restore(); c.restore();
  }

  /* 放大鏡：從沙層拉出來 */
  function loupe(c, t, L, k, e) {
    const x = lerp(LP.x, JX, e), y = lerp(LP.y, 236, e), r = lerp(LP.r, 72, e), n = L.cur ? L.cur.n : '', b = lay[1], sy = BY - b[0] - b[2] - b[3] / 2, px = lerp(X0 + W - 34, JX, e), py = sy + arc(px), cem = L.cem;
    c.save(); c.globalAlpha *= k; { const d = Math.hypot(x - px, y - py), a = Math.atan2(y - py, x - px), q = Math.acos(cl((r - 9) / d)), p = [1, -1].map(s => { const w = a + s * (Math.PI - q); return [px + Math.cos(w) * 9, py + Math.sin(w) * 9, x + Math.cos(w) * r, y + Math.sin(w) * r]; }); c.fillStyle = 'rgba(255,240,170,0.13)'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[0][2], p[0][3]); c.lineTo(p[1][2], p[1][3]); c.lineTo(p[1][0], p[1][1]); c.fill(); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 2; p.forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }); ell(c, px, py, 9, 9); c.stroke(); }
    if (e < 0.5) { const p = q => [x + 0.74 * q, y + 0.673 * q], A = p(r + 4), B = p(r + 18), D = p(r + 86); c.save(); c.globalAlpha *= 1 - 2 * e; c.lineCap = 'round'; [['#c9d2cf', 10, A, B], ['#5a3a22', 20, B, D]].forEach(([s, w, a, b]) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); c.strokeStyle = '#a87446'; c.lineWidth = 6; c.beginPath(); c.moveTo(B[0] + 2, B[1] - 4); c.lineTo(D[0], D[1] - 5); c.stroke(); c.restore(); }
    c.save(); ell(c, x, y, r, r); c.clip(); c.translate(x, y); c.scale(r / 162, r / 162); c.fillStyle = lg(c, 0, -162, 0, 162, [[0, '#4fa9d6'], [1, '#2f80b4']]); c.fillRect(-165, -165, 330, 330);
    /* 孔隙裡的水：壓的時候往上被擠出去；溶在水裡的礦物質是看不見的，用小白點代表 */
    if (n === 'press') { c.strokeStyle = 'rgba(232,250,255,0.95)'; c.lineWidth = 3; c.lineCap = 'round'; for (let m = 0; m < 90; m++) { const u = (t * 0.55 + h1(m, 111)) % 1, X = (h1(m, 112) - 0.5) * 330, Y = 170 - u * 340; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 2, Y - 9); c.stroke(); } }
    const ion = L.evap > 0 ? sm(0, 0.3, L.evap) * (1 - cem) : 0; if (ion > 0) { c.fillStyle = `rgba(255,255,248,${0.95 * ion})`; for (let m = 0; m < 420; m++) { ell(c, (h1(m, 113) - 0.5) * 330 + 2 * Math.sin(t + m), (h1(m, 114) - 0.5) * 330 + 2 * Math.cos(t * 0.8 + m * 2), 1.9, 1.9); c.fill(); } }
    if (cem > 0) c.drawImage(cement(cem), -165, -165);
    each(L.cmp, (p, X, Y) => { c.save(); c.translate(X, Y); c.rotate(p.rot * L.cmp); c.drawImage(p.cv, -40, -40); c.restore(); }); c.restore();
    { const g = c.createRadialGradient(x, y, r * 0.74, x, y, r); g.addColorStop(0, 'rgba(8,20,16,0)'); g.addColorStop(1, 'rgba(8,20,16,0.42)'); c.fillStyle = g; ell(c, x, y, r, r); c.fill(); } c.strokeStyle = '#87948f'; c.lineWidth = 8; ell(c, x, y, r + 2, r + 2); c.stroke(); c.strokeStyle = '#f0f4f0'; c.lineWidth = 3; ell(c, x, y, r + 3, r + 3); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.lineCap = 'round'; ell(c, x, y, r - 9, r - 9, 3.6, 4.4); c.stroke(); c.restore();
  }

  function photo(c, k) {
    fade(c, k, () => {
      const { x, y, w, h } = PH; c.fillStyle = 'rgba(6,14,11,0.5)'; c.fillRect(x + 6, y + 8, w, h); c.drawImage(ROCK, x, y); c.strokeStyle = '#f0f4f0'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
      if (k < 0.97) return; const b = y + TOPY + SET * 2; arrow(c, x + 46, b + 66, x + 46, y + TOPY + 48, C.yellow); T(c, L_('較新', 'Newer'), x + 12, y + TOPY + 20, C.yellow, 28, 0, 'left'); T(c, L_('較老', 'Older'), x + 12, b + 90, C.yellow, 28, 0, 'left');
      [['頁岩（泥）', 'Shale (mud)', 14], ['砂岩（沙）', 'Sandstone (sand)', 49], ['礫岩（礫石）', 'Conglomerate (gravel)', 88]].forEach(([z, e, d]) => T(c, L_(z, e), x + 300, y + TOPY + SET + d, C.white, 24, 280));
    });
  }

  function draw(c, t, dt, L) {
    boxes = []; window.SD_ART_1229.boxes = boxes; c.save(); c.setLineDash([]); c.lineCap = 'butt';
    L.loupe = cl(L.loupe + (L.lk ? dt : -dt) * 2.5); const n = L.cur ? L.cur.n : '', us = times(L, dt), e = sm(0, 0.8, L.dry), pk = sm(0.3, 1, L.dry), S = L.settle, busy = !!L.cur;
    c.drawImage(BG, 0, 0); beds(L, us);
    fade(c, 1 - L.loupe, () => {
      KEY.forEach((v, i) => { const x = 556 + i * 160; c.drawImage(v, x - 74, 116); T(c, [L_('礫石', 'Gravel'), L_('沙', 'Sand'), L_('泥', 'Mud')][i], x, 215 + 76, C.white, 28); });
      if (L.pours[2] <= 0) T(c, L_('每一杯：礫石＋沙＋泥（乾的）', 'Each cup: gravel + sand + mud (dry)'), 690, 520, C.dim, 24, 500);
    });
    jar(c, t, L, us);
    fade(c, 1 - L.loupe, () => L.cups.forEach((q, i) => cup(c, L, i)));
    photo(c, pk); if (L.loupe > 0) loupe(c, t, L, L.loupe, e);
    /* 第一杯：三層的名字；三杯都沉好：第幾杯 */
    const rx = X0 + W, tag = (y, s, col, yt) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(rx + 3, y); c.lineTo(rx + 14, yt); c.stroke(); T(c, s, rx + 18, yt, col, 22, 74, 'left'); };
    if (L.pours[1] <= 0 && us[0] > 2.7) { const b = lay[0], f = fr(0, us[0]), y = [BY - b[2] / 2, BY - b[2] - b[3] / 2, BY - b[2] - b[3] - b[4] / 2]; tag(y[0], L_('礫石', 'Gravel'), C.yellow, 488); if (f.s > 0.9) tag(y[1], L_('沙', 'Sand'), C.yellow, 459); if (f.m > 0.9) tag(y[2], L_('泥', 'Mud'), C.yellow, 430); }
    if (S[2] >= 1) for (let i = 0; i < 3; i++) { const y0 = BY - lay[i][0], y1 = BY - lay[i][1]; c.strokeStyle = C.yellow; c.lineWidth = 2.5; c.beginPath(); c.moveTo(rx + 4, y0 - 2); c.lineTo(rx + 11, y0 - 2); c.lineTo(rx + 11, y1 + 3); c.lineTo(rx + 4, y1 + 3); c.stroke(); T(c, L_(`第 ${i + 1} 杯`, `Cup ${i + 1}`), rx + 17, (y0 + y1) / 2, C.yellow, 22, 76, 'left'); }
    /* 壓之前的高度 */
    if (L.cmp > 0.02 && L.dry <= 0) { const y = BY - (HT.g + HT.s + HT.m) * 3; c.strokeStyle = C.warm; c.lineWidth = 2.5; c.setLineDash([8, 6]); ell(c, JX, y, RX + 2, RY, 0, Math.PI); c.stroke(); c.setLineDash([]); T(c, L_('原來', 'Before'), rx + 10, y - 4, C.warm, 22, 84, 'left'); }
    /* 標題與說明 */
    if (L.dry > 0) { if (pk > 0.97) { T(c, L_('沉積岩一層一層：沒翻轉過，越下面越老', 'Layered rock: if not overturned, lower is older'), 480, 36, C.yellow, 34, 900); T(c, L_('硬硬的一塊，看得到層理', 'One hard block, still layered'), JX, 108, C.white, 26, 400); T(c, L_('野外的沉積岩地層', 'Sedimentary layers in the field'), PH.x + PH.w / 2, 519, C.dim, 24, 440); } }
    else if (L.loupe > 0.5) {
      const p = Math.round(sdShrink(L) * 100), a = L.cem > 0 ? [L_('膠結：礦物質填滿孔隙', 'Cementation: minerals fill pores'), L_('水分蒸發，礦物質析出', 'Water evaporates, minerals come out'), L_('把顆粒黏在一起', 'and glue the grains together')]
        : L.evap > 0 ? [L_('水分慢慢蒸發（時間快轉）', 'Water evaporates (sped up)'), L_('孔隙裡的水溶有礦物質', 'Pore water holds dissolved minerals'), L_('（用白點代表）', '(shown as white dots)')]
        : L.cmp > 0 ? [L_('壓密：顆粒擠得更緊', 'Compaction: grains pack closer'), L_('孔隙變小，水被擠出去', 'Pores shrink, water is squeezed out'), L_(`整疊變薄了 ${p}%`, `Pile is ${p}% thinner`)] : [L_('放大看沙層', 'The sand layer, magnified'), L_('顆粒之間的孔隙充滿了水', 'Water fills the pores between grains'), ''];
      T(c, a[0], 700, 44, C.yellow, 34, 500); T(c, a[1], 700, 458, C.white, 28, 440); if (a[2]) T(c, a[2], 700, 500, L.cmp > 0 && L.evap <= 0 ? C.warm : C.white, 28, 440);
    } else if (!L.lk) {
      const i = us[2] > 0 ? 2 : us[1] > 0 ? 1 : 0, u = us[i]; let s, s2 = '', col = C.yellow;
      if (S[2] >= 1) s = L_('一層一層疊起來：層理', 'Layer upon layer: bedding'); else if (u > 90) { s = L_('底下粗、上面細', 'Coarse below, fine above'); }
      else if (u > 5.2) { s = L_('泥最慢：水從上面開始變清', 'Mud is last: clear from the top'); s2 = L_('時間快轉', 'Sped up'); } else if (u > 2.9) s = L_('沙跟著落在礫石上面', 'Sand settles on top of the gravel'); else if (u > 1.15) s = L_('礫石最先沉到底', 'Gravel reaches the bottom first');
      else if (L.i === 0) s = L_('哪一種最先沉到瓶底？', 'Which sinks to the bottom first?'); else { s = i ? L_('再倒一杯，蓋在上面', 'Another cup goes on top') : L_('倒進水裡，看它們怎麼沉', 'Pour it in and watch it settle'); col = C.white; }
      T(c, s, 700, 44, col, 34, 480); if (s2) T(c, s2, 700, 86, C.dim, 24);
    }
    c.restore();
  }
  window.SD_ART_1229 = { boxes };
  const cfg = LABS.sd.cfg; cfg.draw = draw;
  cfg.flow[1].zone = { x: 518, y: 408, w: 84, h: 94 };        /* 第一杯 */
  cfg.flow[2].zone = { x: 648, y: 408, w: 214, h: 94 };       /* 另外兩杯 */
  cfg.flow[3].zone = cfg.flow[4].zone = { x: 54, y: 120, w: 352, h: 402 };   /* 瓶子 */
})();
