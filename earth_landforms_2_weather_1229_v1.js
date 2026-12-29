/* earth_landforms_2｜W5 動畫 ewWeather「風化作用」野外實景 4 步（取代石膏塊實驗台）
   1 熱脹冷縮（乾燥山地的花岡岩）　2 水結冰（高山岩壁的裂縫）　3 樹根撐開（林地砂岩）　4 生鏽（含鐵的玄武岩柱）
   岩石、地面、天空都用高度場打光、逐像素算成離屏圖（只算一次）；每格只搬圖、畫水／冰／根與文字，draw 是純函式。
   物理風化：放大鏡裡兩邊礦物一樣；化學風化：放大鏡裡礦物變成紅褐色氧化鐵。碎屑一律停在岩石腳下（不搬走）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, rgba, mix } = W5, TAU = Math.PI * 2, C = W5.COL, W = 960, H = 540;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a)), seg = W5.seg;
  const STEPS = [10, 10.5, 10, 10];

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261229; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const lat = (i, j) => RT[((j & 255) << 8) | (i & 255)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const a = lat(i, j), b = lat(i + 1, j), d = lat(i, j + 1), e = lat(i + 1, j + 1); return a + (b - a) * f + (d - a + (a - b - d + e) * f) * g; };
  const fbm = (x, y, o) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
  let F1 = 0, F2 = 0, FI = 0, FX = 0, FY = 0;                                       /* vor() 的輸出 */
  const vor = (x, y) => { const ci = Math.floor(x), cj = Math.floor(y); F1 = F2 = 9;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const px = i + 0.1 + 0.8 * lat(i + 31, j + 77), py = j + 0.1 + 0.8 * lat(i + 131, j + 177), d = Math.hypot(px - x, py - y); if (d < F1) { F2 = F1; F1 = d; FI = lat(i + 57, j + 211); FX = x - px; FY = y - py; } else if (d < F2) F2 = d; } };

  const store = {}, get = (k, f) => store[k] || (store[k] = f());
  /* 大圖用產生器逐列算：頁面閒著時一小段一小段先算好；還沒算完就要用，才一口氣補完 */
  const live = {}, GEN = {}, big = k => { if (store[k]) return store[k]; const it = live[k] || (live[k] = GEN[k]()); let q; do q = it.next(); while (!q.done); delete live[k]; return (store[k] = q.value); };
  /* 曲線先列表（每 0.25 px 一格），逐像素查表 */
  const tab = (f, a, b) => { const T = new Float32Array((b - a) * 4 + 2); for (let i = 0; i < T.length; i++) T[i] = f(a + i / 4); return v => T[Math.max(0, Math.min(T.length - 1, Math.round((v - a) * 4)))]; };
  const cvs = (w, h, sc) => { const m = document.createElement('canvas'); m.width = Math.ceil(w * sc); m.height = Math.ceil(h * sc); const g = m.getContext('2d', { willReadFrequently: true }); g.scale(sc, sc); return [m, g]; };
  const h3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const path = (g, p, close) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); };

  /* 高度場打光：geo(x,y,o) 填 o.a 透明度、o.h 高度、o.bx/o.by 基本傾斜、o.k 暗化；alb(x,y,o) 填 o.r/g/b。光從左上方來 */
  const relief = (...a) => { const it = reliefG(...a); let q; do q = it.next(); while (!q.done); return q.value; };
  function* reliefG(b, geo, alb, opt) {
    const { x: ox, y: oy, w, h, sc } = b, q = opt || {}, m = document.createElement('canvas'), NW = m.width = Math.ceil(w * sc), NH = m.height = Math.ceil(h * sc), g = m.getContext('2d', { willReadFrequently: true }), im = g.createImageData(NW, NH), d = im.data;
    const N = NW * NH, HH = new Float32Array(N), A = new Float32Array(N), BX = new Float32Array(N), BY = new Float32Array(N), K = new Float32Array(N), o = { a: 0, h: 0, bx: 0, by: 0, k: 1, r: 0, g: 0, b: 0 };
    for (let j = 0, i = 0; j < NH; j++, yield) for (let e = 0; e < NW; e++, i++) { o.a = 1; o.bx = o.by = 0; o.k = 1; o.h = 0; geo(ox + e / sc, oy + j / sc, o); HH[i] = o.h; A[i] = o.a; BX[i] = o.bx; BY[i] = o.by; K[i] = o.k; }
    const amb = q.amb || [0.40, 0.44, 0.52], dif = q.dif || [0.98, 0.92, 0.82], lx = -0.46, ly = -0.62, lz = 0.64;
    for (let j = 0, i = 0; j < NH; j++, yield) for (let e = 0; e < NW; e++, i++) { if (A[i] <= 0) continue;
      const l = e && A[i - 1] > 0 ? i - 1 : i, r = e < NW - 1 && A[i + 1] > 0 ? i + 1 : i, u = j && A[i - NW] > 0 ? i - NW : i, v = j < NH - 1 && A[i + NW] > 0 ? i + NW : i;
      const nx = BX[i] - (r > l ? (HH[r] - HH[l]) * sc / (r - l) : 0), ny = BY[i] - (v > u ? (HH[v] - HH[u]) * sc / ((v - u) / NW) : 0);
      const D = Math.max(0, (nx * lx + ny * ly + lz) / Math.sqrt(nx * nx + ny * ny + 1)), t = i * 4; o.k = K[i]; alb(ox + e / sc, oy + j / sc, o); const k = o.k;
      d[t] = o.r * k * (amb[0] + dif[0] * D); d[t + 1] = o.g * k * (amb[1] + dif[1] * D); d[t + 2] = o.b * k * (amb[2] + dif[2] * D); d[t + 3] = 255 * Math.min(1, A[i]); }
    g.putImageData(im, 0, 0); return { m, x: ox, y: oy, w, h, sc };
  }
  const put = (c, s) => c.drawImage(s.m, s.x, s.y, s.w, s.h);
  /* 依遮罩把一張圖切成幾塊（f 回傳塊號，負數不要），每塊各自裁成小圖 */
  function cut(s, n, f) {
    const NW = s.m.width, NH = s.m.height, d = s.m.getContext('2d').getImageData(0, 0, NW, NH).data, out = [], id = new Int8Array(NW * NH).fill(-1), bb = Array.from({ length: n }, () => [NW, NH, 0, 0]);
    for (let j = 0, i = 0; j < NH; j++) for (let e = 0; e < NW; e++, i++) { if (!d[i * 4 + 3]) continue; const k = f(s.x + e / s.sc, s.y + j / s.sc); if (k < 0) continue; id[i] = k; const b = bb[k]; if (e < b[0]) b[0] = e; if (j < b[1]) b[1] = j; if (e > b[2]) b[2] = e; if (j > b[3]) b[3] = j; }
    bb.forEach((b, k) => { const w = Math.max(1, b[2] - b[0] + 1), h = Math.max(1, b[3] - b[1] + 1), m = document.createElement('canvas'); m.width = w; m.height = h; const g = m.getContext('2d'), im = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let e = 0; e < w; e++) { const i = (j + b[1]) * NW + e + b[0]; if (id[i] !== k) continue; const p = (j * w + e) * 4; im.data[p] = d[i * 4]; im.data[p + 1] = d[i * 4 + 1]; im.data[p + 2] = d[i * 4 + 2]; im.data[p + 3] = d[i * 4 + 3]; }
      g.putImageData(im, 0, 0); out.push({ m, x: s.x + b[0] / s.sc, y: s.y + b[1] / s.sc, w: w / s.sc, h: h / s.sc, sc: s.sc }); });
    return out;
  }
  const tintOf = (s, col) => { const m = document.createElement('canvas'); m.width = s.m.width; m.height = s.m.height; const g = m.getContext('2d'); g.drawImage(s.m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, m.width, m.height); return Object.assign({}, s, { m }); };

  /* ═══ 岩石的礦物顏色（q＝顆粒大小；放大鏡用同一個函式、只把顆粒放大，所以「一樣」是真的一樣） ═══ */
  const set = (o, c, k) => { o.r = c[0] * k; o.g = c[1] * k; o.b = c[2] * k; };
  const GR = ['#e9d8c4', '#dcb9a0', '#c9c6c0', '#f0e9dc', '#4a4644', '#b4b2ae'].map(h3), SA = ['#e2c28c', '#d3a768', '#ecd5a6', '#c6935a', '#f1e3c4', '#b98a5c'].map(h3), BA = ['#6d7478', '#5b6266', '#868d90', '#4c5254', '#3f4a42', '#747b80'].map(h3), RU = ['#a04e2f', '#8a3d24', '#b46c40', '#70321f', '#aa5a34', '#944629'].map(h3);
  const pick = (P, v) => P[Math.min(5, Math.floor(v * 6))];
  const granite = (x, y, o, q, t) => { vor(x / q, y / q); set(o, pick(GR, FI), 1 - 0.28 * clamp01(1 - (F2 - F1) * 6)); const k = 0.88 + 0.24 * n2(x / 60, y / 60); o.r *= k * t[0]; o.g *= k * t[1]; o.b *= k * t[2]; };
  const sand = (x, y, o, q) => { vor(x / q, y / q); set(o, pick(SA, FI), 1 - 0.3 * clamp01((F1 - 0.38) * 3)); };

  /* ═══ 岩石碎塊小圖 ═══ */
  const TYPES = { gn: (x, y, o) => granite(x, y, o, 2.6, [0.44, 0.42, 0.48]), gr: (x, y, o) => granite(x, y, o, 2.6, [0.95, 0.84, 0.73]), sa: (x, y, o) => { sand(x, y, o, 2.2); }, ru: (x, y, o) => { set(o, pick(RU, n2(x / 3, y / 3) * 0.999), 1.05); } };
  const frag = (type, i) => get('f_' + type + i, () => { const P = []; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + hash(i * 9 + j) * 0.7, s = 0.75 + hash(i * 7 + j + 50) * 0.7; P.push([Math.cos(a) * s, Math.sin(a) * s * 1.25, 15 * s + 3 * hash(i + j * 3)]); }
    return relief({ x: -26, y: -26, w: 52, h: 52, sc: 2 }, (x, y, o) => { let h = 15 + 3 * hash(i); P.forEach(p => { const v = p[2] - p[0] * x - p[1] * y; if (v < h) h = v; }); o.a = clamp01(h * 1.6); o.h = h + 2.2 * fbm(x / 6 + i * 9, y / 6, 3); o.by = -0.12; }, (x, y, o) => TYPES[type](x + i * 60, y, o)); });
  function chip(c, type, i, x, y, r, rot) { const s = frag(type, i % 7), k = r / 17; c.save(); c.translate(x, y); c.fillStyle = 'rgba(24,22,20,0.38)'; c.beginPath(); c.ellipse(r * 0.25, r * 0.62, r * 1.15, r * 0.36, 0, 0, TAU); c.fill(); c.rotate(rot || 0); c.scale(k, k * 0.86); put(c, s); c.restore(); }

  /* ═══ 背景：天空、遠山、地面 ═══ */
  const BG = [
    { sky: ['#3f86b4', '#a9cfd6', '#f1ddb4'], far: ['#b08f86', '#a8775c'], amp: [60, 46], base: [262, 300], g0: '#c79f6c', g1: '#9d7446', g2: '#dcbf8c', hz: 318, snow: 0 },
    { sky: ['#2f6f9f', '#8dbdd2', '#dfeef2'], far: ['#7d95a8', '#5f7484'], amp: [170, 110], base: [280, 330], g0: '#8f9290', g1: '#64696a', g2: '#dfe8ec', hz: 356, snow: 1 },
    { sky: ['#4a93b8', '#a8d3d6', '#e6f0d8'], far: ['#6c8f93', '#4d8463'], amp: [70, 56], base: [270, 318], g0: '#6f9a4a', g1: '#557a38', g2: '#94b35c', hz: 340, snow: 0 },
    { sky: ['#5b8798', '#a3bec2', '#dbe5dd'], far: ['#73898c', '#5d8a68'], amp: [40, 46], base: [286, 322], g0: '#77964e', g1: '#5a7139', g2: '#a08d5c', hz: 340, snow: 0 }];
  const back = i => big('bg' + i); [0, 1, 2, 3].forEach(i => { GEN['bg' + i] = () => { const P = BG[i], S = P.sky.map(h3), F = P.far.map(h3), G = [P.g0, P.g1, P.g2].map(h3), X = 1201, r0 = [], r1 = [];
    for (let e = 0; e < X; e++) { const x = e / 1.25; r0.push(P.base[0] - P.amp[0] * (fbm(x / 150 + i * 11, 3.3, 5) * 2 - 0.62)); r1.push(P.base[1] - P.amp[1] * (fbm(x / 110 + 40 + i * 7, 8.3, 5) * 2 - 0.62)); }
    return reliefG({ x: 0, y: 0, w: W, h: H, sc: 1.25 }, (x, y, o) => { const e = Math.min(X - 1, Math.round(x * 1.25));
      if (y > P.hz) { const z = 90 / (y - P.hz + 14), wx = (x - 480) * z; o.h = (3 * fbm(wx / 18, z * 24, 4)) / Math.max(0.5, z); o.by = -0.5; }
      else if (y > r1[e]) { o.h = (i < 2 ? 24 : 9) * fbm(x / 26 + i, y / 40, 4); o.by = -0.15; } else if (y > r0[e]) { o.h = (i < 2 ? 34 : 15) * fbm(x / 34 + i * 3 + (y - r0[e]) / 60, y / 60, 4); o.by = -0.12; } else o.h = -1; },
    (x, y, o) => { const e = Math.min(X - 1, Math.round(x * 1.25)); let c, k = 1;
      if (y > P.hz) { const z = 90 / (y - P.hz + 14), wx = (x - 480) * z, n = fbm(wx / 26, z * 15, 4), v = clamp01((n - 0.5) * 5 + 0.5); c = [0, 1, 2].map(q => lerp(G[1][q], G[0][q], v)); if (i === 1 || i === 3) { const s = clamp01((fbm(wx / 46 + 9, z * 10, 4) - 0.57) * 9); c = c.map((q, j) => lerp(q, G[2][j], s)); } if (i === 2 || i === 3) k = 0.85 + 0.3 * n2(wx / 1.6, z * 150); k *= lerp(1.06, 0.86, (y - P.hz) / (H - P.hz)); const hz = clamp01(1 - (y - P.hz) / 40) * 0.5; c = c.map((q, j) => lerp(q, F[1][j], hz)); }
      else if (y > r1[e]) { c = F[1]; if (P.snow) { const s = clamp01((n2(x / 14, y / 9) * 0.6 + 0.62 - (y - r1[e]) / 60) * 5); c = c.map((q, j) => lerp(q, [238, 246, 250][j], s)); } else if (i >= 2) k = 0.8 + 0.4 * n2(x / 5, y / 4); const f = 0.18 + 0.3 * clamp01((y - r1[e]) / 60); c = c.map((q, j) => lerp(q, S[2][j], f)); }
      else if (y > r0[e]) { c = F[0]; if (P.snow) { const s = clamp01((n2(x / 16, y / 10) * 0.7 + 0.75 - (y - r0[e]) / 80) * 4); c = c.map((q, j) => lerp(q, [240, 247, 251][j], s)); } if (i >= 2) k = 0.84; const f = (i < 2 ? 0.36 : 0.16) + 0.3 * clamp01((y - r0[e]) / 90); c = c.map((q, j) => lerp(q, S[2][j], f)); }
      else { const v = clamp01(y / 320); c = v < 0.5 ? S[0].map((q, j) => lerp(q, S[1][j], v * 2)) : S[1].map((q, j) => lerp(q, S[2][j], v * 2 - 1)); const cl = clamp01((fbm(x / 190 + i * 5, y / 52 + i, 5) - 0.53 + (i === 3 ? 0.12 : 0)) * 5) * (i === 0 ? 0.35 : 0.75) * (1 - v * 0.5); c = c.map(q => lerp(q, i === 3 ? 226 : 250, cl)); k = 1 / 1.02; }
      set(o, c, k); }); }; });
  const skyMask = () => get('skym', () => { const r = []; for (let x = 0; x <= W; x += 4) r.push([x, Math.min(BG[0].base[0] - BG[0].amp[0] * (fbm(x / 150, 3.3, 5) * 2 - 0.62), BG[0].base[1] - BG[0].amp[1] * (fbm(x / 110 + 40, 8.3, 5) * 2 - 0.62))]); return r; });

  /* 樹：樹幹、枝條、一片片葉子（根部中心在 (0,0)，高約 210） */
  const treeSprite = () => get('tree', () => { const [m, g] = cvs(300, 260, 2); g.translate(150, 250);
    const limb = (x0, y0, x1, y1, w0, w1) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), e = g.createLinearGradient(x0 - w0 / 2, 0, x0 + w0 / 2, 0); e.addColorStop(0, '#a5835c'); e.addColorStop(0.45, '#7b5b3b'); e.addColorStop(1, '#48321f'); g.fillStyle = e; g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.quadraticCurveTo((x0 + x1) / 2 + nx * w1 * 0.6, (y0 + y1) / 2 + ny * w1 * 0.6, x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); g.quadraticCurveTo((x0 + x1) / 2 - nx * w1 * 0.6, (y0 + y1) / 2 - ny * w1 * 0.6, x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.fill(); };
    const blob = [[-64, -120, 42], [58, -126, 44], [-28, -158, 50], [34, -170, 46], [0, -196, 40], [-84, -146, 30], [86, -150, 30], [2, -128, 40]];
    const leaves = (n, dark, sd) => { for (let i = 0; i < n; i++) { const b = blob[Math.floor(hash(i + sd) * 8)], a = hash(i + sd + 900) * TAU, r = b[2] * Math.sqrt(hash(i + sd + 1900)), x = b[0] + Math.cos(a) * r, y = b[1] + Math.sin(a) * r * 0.82, li = clamp01(0.5 - (x - b[0]) / b[2] * 0.3 - (y - b[1]) / b[2] * 0.5 + (hash(i + 5) - 0.5) * 0.35); g.fillStyle = dark ? mix('#1f4527', '#33683a', li) : mix('#3a7a3b', '#b5d56a', li); g.beginPath(); g.ellipse(x, y, 5.4, 2.7, hash(i + sd + 33) * 3.1, 0, TAU); g.fill(); } };
    leaves(1500, 1, 0); limb(0, 4, -4, -96, 44, 22); limb(-4, -88, -58, -132, 17, 6); limb(-3, -92, 52, -136, 17, 6); limb(-4, -94, 4, -178, 18, 6);
    for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(40,26,16,0.45)' : 'rgba(200,170,130,0.25)'; g.lineWidth = 1.1; const x = -17 + hash(i + 3) * 33, y = -4 - hash(i + 40) * 70; g.beginPath(); g.moveTo(x * (1 + y / 200), y); g.lineTo(x * (0.9 + y / 200) - 1, y - 12 - hash(i) * 14); g.stroke(); }
    leaves(2100, 0, 5000); return { m, x: -150, y: -250, w: 300, h: 260, sc: 2 }; });
  const trees = (c, L) => L.forEach(([x, y, k]) => { c.save(); c.translate(x, y); c.fillStyle = 'rgba(20,40,24,0.35)'; c.beginPath(); c.ellipse(16 * k, 0, 90 * k, 14 * k, 0, 0, TAU); c.fill(); c.scale(k, k); put(c, treeSprite()); c.restore(); });
  function tuft(c, x, y, k, i, dry) { c.lineCap = 'round'; for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * 0.2 + (hash(i * 11 + j) - 0.5) * 0.2, l = (13 + 11 * hash(i * 5 + j)) * k; c.strokeStyle = dry ? ['#a98f4e', '#c4aa63', '#8b7a42'][j % 3] : ['#4c7f35', '#7dac4a', '#3c6a2e'][j % 3]; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(x + (j - 4) * 1.5 * k, y); c.quadraticCurveTo(x + (j - 4) * 1.5 * k + Math.cos(a) * l * 0.4, y - l * 0.6, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l); c.stroke(); } c.lineCap = 'butt'; }

  /* ═══ 文字與放大鏡 ═══ */
  function Tx(c, s, x, y, col, size, al, max, a) { if (a != null && a <= 0.01) return; while (max && size > 22 && W5.tw(c, s, size) > max) size--; c.save(); if (a != null) c.globalAlpha *= a; W5.label(c, s, x, y, col, size, al || 'center'); c.restore(); }
  const head = (c, zh, en, sub, col) => { const w = Math.max(W5.tw(c, L_(zh, en), 36), sub ? Math.min(560, W5.tw(c, sub, 28)) : 0) + 34; c.save(); c.fillStyle = 'rgba(11,26,21,0.72)'; W5.rr(c, 12, 14, w, sub ? 92 : 54, 14); c.fill(); c.restore(); Tx(c, L_(zh, en), 28, 41, C.yellow, 36, 'left', 560); if (sub) Tx(c, sub, 28, 83, col || C.white, 28, 'left', 560); };
  const lensTex = (k, off) => get('ln' + k + off, () => relief({ x: 0, y: 0, w: 132, h: 132, sc: 2 }, (x, y, o) => { const X = x + off * 300, Y = y + off * 90; if (k === 'sa') { vor(X / 17, Y / 17); o.h = 9 * Math.sqrt(Math.max(0, 0.5 - F1 * F1)); } else { vor(X / 21, Y / 21); o.h = 3 * clamp01((F2 - F1) * 5) + (k === 'ru' ? 7 * fbm(X / 7, Y / 7, 4) : 1.6 * fbm(X / 9, Y / 9, 3)); if (k === 'ru') o.k = 1 - 0.62 * clamp01(1 - (F2 - F1) * 7); } },
    (x, y, o) => { const X = x + off * 300, Y = y + off * 90; if (k === 'gr') granite(X, Y, o, 21, [1, 0.97, 0.94]); else if (k === 'sa') sand(X, Y, o, 17); else { const K = o.k; vor(X / 21, Y / 21); set(o, pick(k === 'ru' ? RU : BA, FI), k === 'ru' ? 1.12 : 1.15 * (1 - 0.3 * clamp01(1 - (F2 - F1) * 7))); o.k = K; } }, { amb: [0.5, 0.5, 0.52], dif: [0.78, 0.77, 0.74] }));
  function lenses(c, a, kA, kB, pA, pB, lA, lB) {                                    /* 兩個放大鏡：岩石／碎屑，並排比成分 */
    if (a <= 0.01) return; const r = 60, y = 88, P = [[752, pA, kA, 0, lA], [884, pB, kB, 1, lB]], phys = kA === kB, col = phys ? C.green : C.coral;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(11,26,21,0.80)'; W5.rr(c, 674, 14, 276, 268, 18); c.fill();
    P.forEach(([x, p]) => { c.strokeStyle = 'rgba(13,32,26,0.7)'; c.lineWidth = 6; path(c, [[x, y + r], p]); /* 牽引線從面板下緣或左緣出去 */ const s = p[1] > 282 ? [x, 282] : [674, Math.min(262, Math.max(40, p[1]))]; path(c, [s, p]); c.stroke(); c.strokeStyle = C.yellow; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(p[0], p[1], 13, 0, TAU); c.strokeStyle = 'rgba(13,32,26,0.7)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = C.yellow; c.lineWidth = 3; c.stroke(); });
    P.forEach(([x, , k, off]) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.drawImage(lensTex(k, off).m, x - 66, y - 66, 132, 132); c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = C.yellow; c.lineWidth = 4; c.stroke(); });
    P.forEach(([x, , , , l]) => Tx(c, l, x, 170, C.white, 25, 'center', 128));
    Tx(c, phys ? L_('成分不變', 'Same substance') : L_('成分改變', 'New substance'), 812, 210, col, 34, 'center', 262);
    Tx(c, phys ? L_('＝物理風化', '= physical weathering') : L_('＝化學風化', '= chemical weathering'), 812, 252, C.white, 28, 'center', 262); c.restore();
  }
  function arr(c, x0, y0, x1, y1, col) { const a = Math.atan2(y1 - y0, x1 - x0), q = Math.cos(a), s = Math.sin(a); W5.arrow(c, x0, y0, x1 + q * 6, y1 + s * 6, 'rgba(13,32,26,0.85)', 14, 33); W5.arrow(c, x0, y0, x1, y1, col, 8, 22); }
  const stay = (c, x, y, a) => Tx(c, L_('碎屑留在原地', 'Debris stays put'), x, y, C.yellow, 28, 'center', 330, a);
  const shadowE = (c, x, y, rx, ry, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(20,18,20,' + a + ')'); g.addColorStop(0.6, 'rgba(20,18,20,' + a * 0.7 + ')'); g.addColorStop(1, 'rgba(20,18,20,0)'); c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };

  /* ═══ 1 熱脹冷縮 ═══ */
  const BX = 372, BY = 468, SEED = [[215, 215], [305, 165], [410, 150], [520, 195], [600, 280], [600, 385], [480, 300], [355, 275], [235, 330], [180, 420], [340, 400], [480, 420]];
  const bE = tab(v => { const a = v / 50; return 1 + 0.13 * (fbm(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7 + 5, 4) - 0.5) * 2 - 0.02; }, -158, 158);
  const bOut = (x, y) => { const X = (x - BX) / 282, Y = (y - BY) / 326, e = bE(Math.atan2(Y, X) * 50); return Math.pow(Math.pow(Math.abs(X), 2.5) + Math.pow(Math.abs(Y), 2.5), 1 / 2.5) / e; };
  const cell = (x, y) => { const wx = x + 34 * (fbm(x / 46, y / 46, 4) - 0.5), wy = y + 34 * (fbm(x / 46 + 50, y / 46, 4) - 0.5); let a = 1e9, b = 1e9, k = 0; SEED.forEach((s, i) => { const d = Math.hypot(wx - s[0], wy - s[1]); if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; }); return [k, b - a]; };
  const dome = core => reliefG({ x: 70, y: 120, w: 610, h: 362, sc: 1.5 }, (x, y, o) => { const r = bOut(x, y) / (core ? 0.965 : 1); const btm = 474 + 6 * n2(x / 14, 4); if (r >= 1 || y > btm) { o.a = 0; return; } o.a = Math.min(1, (1 - r) * 200, btm - y);
      vor(x / 88 + 0.6 * fbm(x / 60, y / 60, 3), y / 74 + 0.6 * fbm(x / 60 + 9, y / 60, 3)); const j = clamp01(1 - (F2 - F1) * (core ? 9 : 16));
      o.h = 205 * Math.sqrt(1 - r * r) + (core ? 9 : 15) * fbm(x / 24, y / 24, 5) + 14 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 5) - 0.5)) - 3 * j; o.k = (1 - 0.18 * j) * (0.72 + 0.28 * clamp01((476 - y) / 60)); },
    (x, y, o) => { const k = o.k; granite(x, y, o, 2.6, core ? [1.06, 0.98, 0.9] : [0.86, 0.75, 0.64]); if (!core) { const s = clamp01((fbm(x / 40 + 3, y / 90, 4) - 0.48) * 5) * 0.42; o.r = lerp(o.r, 92, s); o.g = lerp(o.g, 72, s); o.b = lerp(o.b, 58, s); } o.k = k; }, { amb: [0.36, 0.39, 0.46], dif: [1.02, 0.94, 0.82] });
  GEN.core = () => dome(true); GEN.shell = () => dome(false);
  /* 裂紋分 6 級，先細後粗 */
  const cracks1 = () => get('ck1', () => { const S1 = big('shell'); const E = []; for (let q = 0; q < 5; q++) E.push(cvs(S1.w, S1.h, 1.5)); const d = E.map(e => e[1].createImageData(e[0].width, e[0].height)), src = S1.m.getContext('2d').getImageData(0, 0, S1.m.width, S1.m.height).data, w = S1.m.width;
    for (let j = 0; j < S1.m.height; j++) for (let e = 0; e < w; e++) { const p = (j * w + e) * 4; if (!src[p + 3]) continue; const x = S1.x + e / 1.5, y = S1.y + j / 1.5, v = cell(x, y)[1]; if (v > 10) continue; const n = fbm(x / 90 + 30, y / 90, 2) * 6 - 2.4; for (let q = 0; q < 5; q++) { const wd = (q + 1) * 1.7 - Math.max(0, n) * (1 - q / 5), al = clamp01(wd - v); if (al > 0) { d[q].data[p] = 40; d[q].data[p + 1] = 28; d[q].data[p + 2] = 24; d[q].data[p + 3] = 235 * al; } } }
    return E.map((e, q) => { e[1].putImageData(d[q], 0, 0); return cut({ m: e[0], x: S1.x, y: S1.y, w: S1.w, h: S1.h, sc: 1.5 }, 12, (x, y) => cell(x, y)[0]); }); });
  const shell = () => get('shp', () => cut(big('shell'), 12, (x, y) => cell(x, y)[0]));
  /*        塊號, 開始掉, 停下位置, 轉角 */
  const FALL = [[3, 4.4, 640, 470, 1.9, 0.62], [4, 5.7, 600, 505, 0.35, 0.6], [2, 6.2, 470, 500, 0.2, 0.55], [6, 6.8, 330, 505, -0.25, 0.55]];
  const ck1on = u => u > 1.1;
  const cyc = u => { const p = u / 2.2; if (p >= 3) return { day: sm(3, 3.14, p), sun: 0.10 + 0.42 * ease((p - 3) / 0.9), moon: -1, heat: 0.75 * sm(3, 3.4, p) }; const f = p % 1, day = p < 0.5 ? 1 - sm(0.46, 0.56, f) : sm(0, 0.08, f) * (1 - sm(0.46, 0.56, f)); return { day, sun: f < 0.54 ? f / 0.54 : -1, moon: f > 0.5 ? (f - 0.5) / 0.5 : -1, heat: sm(0.02, 0.36, f) * (1 - sm(0.52, 0.84, f)) }; };
  function s1(c, u, tx) {
    const q = cyc(u), nt = 1 - q.day, tint = (im, k) => [['hot', '#ff5a1f', 0.24 * q.heat], ['ngt', '#0c163a', 0.56 * nt]].forEach(([n, col, a]) => { if (a > 0.005) { c.save(); c.globalAlpha = a; put(c, get(n + k, () => tintOf(im, col))); c.restore(); } }); put(c, back(0));
    /* 天空：日夜 */
    const M = skyMask(); c.save(); path(c, M.concat([[W, 0], [0, 0]]), true); c.clip(); if (nt > 0.01) { c.globalAlpha = nt; c.fillStyle = vg(c, 0, 320, [[0, '#0f1b3c'], [1, '#3b4a72']]); c.fillRect(0, 0, W, 330); for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,252,235,' + (0.35 + 0.6 * hash(i + 9)) + ')'; c.beginPath(); c.arc(hash(i + 1) * W, hash(i + 300) * 250, 0.8 + 1.1 * hash(i + 70), 0, TAU); c.fill(); } c.globalAlpha = 1; }
    const arc = v => [60 + 840 * v, 250 - 190 * Math.sin(Math.PI * v)]; if (q.sun >= 0) { const [x, y] = arc(q.sun); W5.glow(c, x, y, 130, '#ffd98a', 0.75); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.fill(); } if (q.moon >= 0) { const [x, y] = arc(q.moon); W5.glow(c, x, y, 70, '#cfdcff', 0.45); W5.ball(c, x, y, 21, '#e8ebe6'); } c.restore();
    [[60, 500, 1.1], [905, 470, 1], [30, 440, 0.7], [770, 415, 0.6]].forEach((t, i) => tuft(c, t[0], t[1], t[2], i, 1));
    if (nt > 0.01) { c.save(); path(c, M.concat([[W, H], [0, H]]), true); c.fillStyle = 'rgba(12,22,58,' + (0.56 * nt).toFixed(3) + ')'; c.fill(); c.restore(); }
    /* 岩石（夜裡偏藍暗、白天晒熱偏紅） */
    shadowE(c, BX + 40, 474, 345, 34, 0.62); const sc = 1 + 0.03 * (q.heat - 0.35), core = big('core'), S = shell(), E = ck1on(u) ? cracks1() : null, ck = 5 * (0.16 * sm(1.1, 2.2, u) + 0.34 * sm(3.2, 4.4, u) + 0.5 * sm(5.3, 6.6, u));
    c.save(); c.translate(BX, BY); c.scale(sc, sc); c.translate(-BX, -BY); put(c, core);
    tint(core, 'c');
    S.forEach((s, i) => { const f = FALL.find(e => e[0] === i), op = f ? ease((u - f[1] + 1.3) / 1.3) : 0; if (f && u >= f[1]) return; const dx = (SEED[i][0] - BX) / 280 * 7 * op, dy = (SEED[i][1] - 340) / 200 * 5 * op; if (op > 0) { c.save(); c.globalAlpha = 0.6 * op; c.translate(4 * op, 6 * op); put(c, get('shd' + i, () => tintOf(s, '#241a16'))); c.restore(); } c.save(); c.translate(dx, dy); put(c, s); tint(s, i); if (E) for (let e = 0; e < 5; e++) { const a = clamp01(ck - e); if (a > 0) { c.globalAlpha = a; put(c, E[e][i]); } } c.restore(); });
    c.restore();
    /* 剝落的薄片 */
    FALL.forEach((f, n) => { if (u < f[1]) return; const s = S[f[0]], k = clamp01((u - f[1]) / 0.75), x0 = s.x + s.w / 2, y0 = s.y + s.h / 2, sl = Math.min(1, k * 1.0), x = lerp(x0 + 6, f[2], sl), y = lerp(y0 + 4, f[3], k * k), sq = lerp(1, f[5], ease(k)); if (k > 0.6) shadowE(c, x + 6, y + s.h * 0.2, s.w * 0.55, 15, 0.55 * (k - 0.6) / 0.4);
      const K = lerp(1, 0.8, k); c.save(); c.translate(x, y); c.scale(K, K * sq); c.rotate(f[4] * ease(k)); c.translate(-x0, -y0); for (let i = 5; i > 0; i--) { c.save(); c.translate(i * 0.9 * k, i * 2.1 * k); put(c, get('shd' + f[0], () => tintOf(s, '#241a16'))); c.restore(); } put(c, s); if (nt > 0.01) { c.globalAlpha = 0.56 * nt; put(c, get('ngt' + f[0], () => tintOf(s, '#0c163a'))); } c.restore();
      for (let i = 0; i < 7; i++) { const e = clamp01((u - f[1] - 0.55 - i * 0.03) / 0.5); if (e <= 0) continue; const a = hash(n * 20 + i) * 2 - 1, X = clampX(f[2] + a * (60 + 55 * e)), Y = Math.min(518, f[3] + 6 + hash(n * 9 + i) * 26 - 34 * Math.sin(Math.PI * e)); const R = 6 + 7 * hash(n * 7 + i); chip(c, 'gr', n * 3 + i, X, Y, R, a * 4 * e); if (nt > 0.01) { c.save(); c.globalAlpha = nt; chip(c, 'gn', n * 3 + i, X, Y, R, a * 4 * e); c.restore(); } } });
    if (!tx) return;
    /* 脹／縮箭頭 */
    const ar = (1 - sm(6.5, 6.8, u)), out = u % 2.2 < 1.15, aa = ar * (out ? Math.min(1, sm(0.12, 0.35, u % 2.2), 1 - sm(0.95, 1.13, u % 2.2)) : Math.min(1, sm(1.2, 1.4, u % 2.2), 1 - sm(2.02, 2.19, u % 2.2)));
    if (aa > 0.01) [Math.PI, Math.PI * 1.22, Math.PI * 1.585, Math.PI * 1.8, TAU].forEach(a => { const cx = Math.cos(a), sy = Math.sin(a), r0 = 1.03, r1 = 1.21, f = r => [BX + cx * 300 * r, BY - 60 + sy * 255 * r], A = f(out ? r0 : r1), B = f(out ? r1 : r0); c.save(); c.globalAlpha = aa; arr(c, A[0], A[1], B[0], B[1], out ? C.coral : '#8fc4ff'); c.restore(); });
    const sub = u >= 6.6 ? [L_('反覆很多次：表面裂開、剝落', 'After many cycles: it flakes off'), C.white] : out ? [L_('白天晒熱：岩石膨脹', 'Hot day: rock expands'), '#ffb07a'] : [L_('晚上變冷：岩石收縮', 'Cold night: rock contracts'), '#a9d2ff'];
    head(c, '熱脹冷縮', 'Heating and cooling', sub[0], sub[1]);
    const a = sm(7.7, 8.2, u); lenses(c, a, 'gr', 'gr', [560, 300], [664, 460], L_('岩石', 'Rock'), L_('碎屑', 'Debris')); stay(c, 838, 512, a);
  }
  const clampX = x => Math.max(14, Math.min(946, x));

  /* ═══ 2、3 共用：左邊延伸出畫面的岩壁，右邊一塊被裂縫切開 ═══ */
  function cliff(id, P) {
    const wob = (v, s, a) => a * (fbm(v / s, 3.7 + s, 4) - 0.5) * 2, lip = tab(x => P.yt + wob(x, 60, 9), 0, W), bk = tab(x => lip(x) - P.dp + wob(x + 400, 40, 7), 0, W);
    const cx = tab(y => { const t = clamp01((y - P.yt) / (P.yb - P.yt)); return y < P.yt ? P.cx + (P.yt - y) * 0.35 : P.cx + P.bend * Math.sin(t * 4.4) + wob(y, 26, 8) * Math.min(1, t * 5); }, 0, H);
    const by = tab(x => P.yb + (x - P.cx) * 0.13 + wob(x + 90, 30, 6), 0, W), xr = tab(y => P.xr + wob(y + 200, 34, 12) + (y > P.yt ? (y - P.yt) * 0.05 : (P.yt - y) * 0.3), 0, H), gd = tab(x => 486 + 5 * n2(x / 13, 8), 0, W);
    const geo = cutout => (x, y, o) => { const R = xr(y), g = gd(x); let l = lip(x), b = bk(x), ed = 1e3, top = false;
      if (cutout && x > cx(y) && y < by(x)) { const e = by(x); if (y < e - P.dp * 0.9) { o.a = 0; return; } l = e; b = e - P.dp * 0.9; }
      if (y < b || x > R || y > g) { o.a = 0; return; } o.a = Math.min(1, y - b, R - x, g - y); top = y < l; ed = Math.min(R - x, top ? 1e3 : y - l);
      vor(x / P.sx + 0.5 * fbm(x / 50, y / 50, 3), y / P.sy + 0.5 * fbm(x / 50 + 9, y / 50, 3)); const j = clamp01(1 - (F2 - F1) * 13), f1 = FI, fx = FX, fy = FY;
      o.h = 11 * fbm(x / 20, y / 20 + 40, 5) - 9 * Math.pow(1 - Math.min(1, ed / 14), 2);
      if (top) { o.by = -1.1; o.h *= 0.7; } else { o.h += P.sx * 0.62 * (fx * (f1 - 0.5) + fy * (lat(f1 * 999 | 0, 9) - 0.5) * P.sy / P.sx) - 3.5 * j; if (P.bed) { const v = (y + wob(x, 160, 14)) / P.bed, w = Math.abs(v - Math.round(v)); o.h -= 5 * clamp01(1 - w * 9) ; o.k *= 1 - 0.3 * clamp01(1 - w * 14); } o.by = 0.08; o.k *= (1 - 0.32 * j) * (0.68 + 0.32 * clamp01((g - y) / 60)); } };
    const alb = (x, y, o) => { const k = o.k; P.alb(x, y, o, y < lip(x)); o.k = k; }, box = { x: 0, y: P.yt - P.dp - 34, w: P.xr + 50, h: 500 - (P.yt - P.dp - 34), sc: 1.5 };
    /* 露出的平台只有一小條，另外算 */
    GEN[id + 'full'] = () => reliefG(box, geo(false), alb); const inB = (x, y) => x > cx(y) && y < by(x) ? 0 : -1;
    const ledge = () => relief({ x: P.cx - 24, y: P.yb - P.dp - 14, w: P.xr - P.cx + 70, h: P.dp + 52, sc: 1.5 }, (x, y, o) => { geo(true)(x, y, o); if (!(x > cx(y) && y < by(x))) o.a = 0; }, alb);
    return () => get(id, () => { const full = big(id + 'full'), T = cut(full, 2, (x, y) => (inB(x, y) < 0 ? 1 : 0)); return { rest: T[1], ledge: ledge(), block: T[0], pcs: cut(full, P.n, (x, y) => (inB(x, y) < 0 ? -1 : P.split(x + 16 * (fbm(x / 24, y / 24, 3) - 0.5), y + 16 * (fbm(x / 24 + 7, y / 24, 3) - 0.5)))), cx, by, xr, lip, bk, P }; });
  }
  /* 裂縫張開量：最上面 w，往下到裂尖 tip 變成 0；d＝y 處的位移 */
  const open = (Q, w, tip) => y => w * (y < Q.P.yt ? 1 : Math.pow(clamp01((tip - y) / (tip - Q.P.yt)), 0.75));
  function sheared(c, s, f) { const st = 3, n = Math.ceil(s.h / st); for (let i = 0; i < n; i++) { const y = s.y + i * st, h = Math.min(st, s.h - i * st), sy = i * st * s.sc, sh = Math.min(h * s.sc, s.m.height - sy); if (sh <= 0) continue; c.drawImage(s.m, 0, sy, s.m.width, sh, s.x + f(y), y, s.w, h + 0.5); } }
  const wedge = (Q, f, y0, y1, pad) => { const a = [], b = []; for (let y = y0; ; y = Math.min(y1, y + 4)) { const x = Q.cx(y); a.push([x - (pad || 0), y]); b.push([x + f(y) + (pad || 0), y]); if (y >= y1) break; } return a.concat(b.reverse()); };
  const tailLine = (c, Q, k, w) => { if (k <= 0) return; const x0 = Q.cx(Q.P.yb), x1 = lerp(x0, Q.xr(Q.P.yb), k); c.beginPath(); for (let x = x0; ; x = Math.min(x1, x + 5)) { x === x0 ? c.moveTo(x, Q.by(x)) : c.lineTo(x, Q.by(x)); if (x >= x1) break; } c.strokeStyle = 'rgba(30,24,22,0.92)'; c.lineWidth = w; c.stroke(); };
  const camera = (c, z, fx, fy) => { const hw = 480 / z, hh = 270 / z, X = Math.max(hw, Math.min(W - hw, fx)), Y = Math.max(hh, Math.min(H - hh, fy)); c.translate(480, 270); c.scale(z, z); c.translate(-X, -Y); return (x, y) => [480 + (x - X) * z, 270 + (y - Y) * z]; };

  /* ═══ 2 水結冰 ═══ */
  const Q2 = cliff('q2', { cx: 508, yt: 196, yb: 386, xr: 646, dp: 40, bend: 11, sx: 105, sy: 84, n: 3, split: (x, y) => (y < 276 + (x - 570) * 0.3 ? 0 : x < 584 ? 1 : 2),
    alb: (x, y, o, top) => { granite(x, y, o, 2.6, [0.86, 0.86, 0.88]); const s = top ? clamp01((fbm(x / 46 + 4, y / 13, 4) - lerp(0.40, 0.62, sm(380, 500, x))) * 9) : 0; o.r = lerp(o.r, 232, s); o.g = lerp(o.g, 240, s); o.b = lerp(o.b, 246, s); } });
  function s2(c, u, tx) {
    const Q = Q2(), yt = Q.P.yt, yb = Q.P.yb;
    /* 三次：進水 → 結冰（撐開、變深）→ 融化 */
    const T3 = [[0.3, 1.4, 1.7, 2.5, 3.0, 3.4], [3.3, 3.9, 4.0, 4.8, 5.2, 5.5], [5.4, 5.8, 5.9, 6.7, 7.0, 7.3]], fr = T3.map(t => sm(t[2], t[3], u)), n = u < 3.4 ? 0 : u < 5.5 ? 1 : 2, t = T3[n];
    const ice = fr[n] * (1 - sm(t[4], t[5], u)), w = 7 + 9 * fr[0] + 9 * fr[1] + 11 * fr[2], tip = lerp(lerp(lerp(yt + 74, yt + 122, fr[0]), yt + 162, fr[1]), yb + 2, fr[2]);
    const cold = Math.max(ice, sm(t[1], t[2] + 0.2, u) * (1 - sm(t[4], t[5], u))), fall = clamp01((u - 7.15) / 0.95), z = lerp(1.75, 1, sm(6.2, 7.1, u));
    c.save(); const at = camera(c, z, 556, 290); put(c, back(1)); shadowE(c, 420, 488, 330, 22, 0.55); put(c, Q.rest); put(c, Q.ledge);
    if (fall > 0.75) shadowE(c, 762, 494, 150, 20, 0.6 * (fall - 0.75) / 0.25);
    if (fall <= 0) {
      const f = open(Q, w, tip); c.fillStyle = '#231f22'; path(c, wedge(Q, f, yt - Q.P.dp * 0.9, tip, 0.8), true); c.fill();
      /* 裂縫裡的水／冰 */
      const fill = n === 0 ? sm(t[0], t[1], u) : 1, wy = lerp(tip, yt + 6, n ? sm(t[0] - 0.4, t[1], u) * 0.45 + 0.55 : fill);
      if (fill > 0 && tip - wy > 1) { path(c, wedge(Q, f, wy, tip), true); c.fillStyle = vg(c, yt, tip, [[0, '#5cc4f2'], [1, '#1f77bd']]); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 2; path(c, [[Q.cx(wy), wy], [Q.cx(wy) + f(wy), wy]]); c.stroke(); c.restore(); }
      if (ice > 0) { c.save(); c.globalAlpha = Math.min(1, ice * 1.6); const p = wedge(Q, f, yt - Q.P.dp * 0.85, tip), X = Q.cx(yt); path(c, p, true); c.fillStyle = vg(c, yt - 10, tip, [[0, '#ffffff'], [0.5, '#dcf3fd'], [1, '#a9dcf4']]); c.fill();
        c.beginPath(); c.moveTo(X - 3, yt + 2); c.quadraticCurveTo(X + w / 2, yt - 22 * ice, X + w + 3, yt + 2); c.closePath(); c.fillStyle = '#f7fdff'; c.fill();       /* 冰脹出縫口 */
        c.save(); path(c, p, true); c.clip(); for (let i = 0; i < 26; i++) { const y = lerp(yt, tip, hash(i + 4)), x = Q.cx(y) + f(y) * hash(i + 44), a = hash(i + 70) * TAU, l = 7 + 9 * hash(i + 90); c.strokeStyle = i % 2 ? 'rgba(255,255,255,0.95)' : 'rgba(74,142,186,0.6)'; c.lineWidth = 1; path(c, [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]]); c.stroke(); } c.restore(); c.restore(); }
      sheared(c, Q.block, f); tailLine(c, Q, sm(6.1, 6.7, u), 3);
      /* 融雪水流進縫口 */
      const fl = Math.max(...T3.map(e => Math.min(sm(e[0], e[0] + 0.15, u), 1 - sm(e[1], e[1] + 0.15, u)))); if (fl > 0.01) { c.save(); c.globalAlpha = fl; c.lineCap = 'round'; const P = [[392, Q.lip(392) - 26], [430, Q.lip(430) - 15], [470, Q.lip(470) - 15], [500, Q.lip(500) - 9], [512, yt + 4]]; [['rgba(24,86,130,0.75)', 8], ['#62c5f0', 5.5]].forEach(([k, lw]) => { c.strokeStyle = k; c.lineWidth = lw; path(c, P); c.stroke(); }); c.strokeStyle = 'rgba(245,253,255,0.95)'; c.lineWidth = 1.6; c.setLineDash([7, 11]); c.lineDashOffset = -u * 60; path(c, P); c.stroke(); c.setLineDash([]); for (let i = 0; i < 5; i++) { const e = (u * 1.7 + i / 5) % 1, y = lerp(yt + 4, Math.max(yt + 8, Math.min(tip, wy)), e * e), x = Q.cx(y) + f(y) / 2; c.fillStyle = '#c9eeff'; c.beginPath(); c.ellipse(x, y, 1.8, 3.6, 0, 0, TAU); c.fill(); } c.restore(); }
    } else {
      const k = fall * fall, hit = clamp01((u - 8.0) / 0.3), th = 1.5 * k, px = lerp(646, 664, sm(0.3, 1, fall)), py = lerp(Q.by(646), 488, clamp01((fall - 0.45) / 0.55) ** 2), sh = 1 - sm(0, 0.35, fall), f0 = open(Q, w, yb + 2);
      const OFF = [[24, -2, 0.10], [-6, 0, -0.03], [0, 0, 0]];
      c.save(); c.translate(px, py); c.rotate(th); c.translate(-646, -Q.by(646)); if (sh > 0 && fall < 0.35) sheared(c, Q.block, y => f0(y) * sh);
      else if (hit <= 0) put(c, Q.block); c.restore();
      if (hit > 0) [2, 1, 0].forEach(i => { const s = Q.pcs[i], o = OFF[i], mx = s.x + s.w / 2, my = s.y + s.h / 2, e = ease(hit); c.save(); c.translate(o[0] * e, o[1] * e); c.translate(px, py); c.rotate(th); c.translate(-646, -Q.by(646)); c.translate(mx, my); c.rotate(o[2] * e); c.translate(-mx, -my); put(c, s); c.restore(); });
      for (let i = 0; i < 16; i++) { const e = clamp01((u - 7.95 - 0.01 * i) / 0.45); if (e <= 0) continue; const X = lerp(720 + 60 * hash(i), 672 + 268 * hash(i + 21), e), Y = 494 + 26 * hash(i + 61) - 44 * Math.sin(Math.PI * e) * hash(i + 5); chip(c, 'gr', i, X, Y, 5 + 9 * hash(i + 31), 5 * hash(i + 9) * e); }
    }
    for (let i = 0; i < 12; i++) chip(c, 'gr', i + 2, 40 + i * 52 + 20 * hash(i), 496 + 14 * hash(i + 60), 6 + 7 * hash(i + 80), hash(i) * 3);
    c.restore();
    if (cold > 0.01) { c.fillStyle = 'rgba(28,56,112,' + (0.20 * cold).toFixed(3) + ')'; c.fillRect(0, 0, W, H); }
    if (!tx) return;
    if (fall <= 0) {
      const y = yt + 62, f = open(Q, w, tip)(y), mid = at(Q.cx(y) + f / 2, y), hw = f * z / 2, pa = Math.min(sm(t[2], t[2] + 0.3, u), 1 - sm(t[4] - 0.1, t[4] + 0.1, u));
      if (pa > 0.01) [[-1, 0], [1, 0], [-1, 54], [1, 54]].forEach(([s, d]) => { const yy = mid[1] + d * z / 1.75, X = mid[0] + s * (hw + 8), l = (d ? 48 : 66) * z / 1.75; c.save(); c.globalAlpha = pa; arr(c, X, yy, X + s * l, yy, C.yellow); c.restore(); });
      const m2 = at(Q.cx(yt), yt), wa = Math.min(sm(0.7, 1.1, u), 1 - sm(0, 0.5, cold)) * (1 - sm(6.2, 6.4, u)); Tx(c, L_('水', 'Water'), m2[0] - 24, m2[1] + 46, '#8fdcff', 34, 'right', 120, wa); Tx(c, L_('冰', 'Ice'), m2[0] - 24, m2[1] + 46, '#ffffff', 34, 'right', 120, sm(0.6, 1, ice) * (1 - sm(6.1, 6.4, u)));
    }
    const sub = fall > 0 || u > 7 ? [L_('冰融化後，岩塊崩落', 'Ice melts and the block breaks off'), C.white] : cold > 0.5 ? [n === 2 ? L_('反覆結冰：整塊裂開', 'Again and again: it splits') : L_('結冰體積變大：撐開岩縫', 'Ice takes more space: crack widens'), '#ffffff'] : (n || u > 3.1) && u < 5.9 ? [L_('冰融化，水流得更深', 'Ice melts, water goes deeper'), '#8fdcff'] : [L_('水流進岩縫', 'Water runs into a crack'), '#8fdcff'];
    head(c, '水結冰', 'Freezing water', sub[0], sub[1]);
    const a = sm(8.4, 8.9, u); lenses(c, a, 'gr', 'gr', [430, 330], [746, 420], L_('岩石', 'Rock'), L_('碎屑', 'Debris')); stay(c, 480, 512, a);
  }

  /* ═══ 3 樹根撐開 ═══ */
  const Q3 = cliff('q3', { cx: 470, yt: 238, yb: 418, xr: 640, dp: 36, bend: -10, sx: 150, sy: 62, bed: 47, n: 2, split: (x, y) => (x - 560 > (y - 300) * -0.35 && y < 336 ? 0 : 1),
    alb: (x, y, o, top) => { sand(x, y, o, 2.2); const v = fbm(x / 170, y / 15, 3), k = 0.8 + 0.34 * v; o.r *= k; o.g *= k * 0.97; o.b *= k * 0.92; const s = top ? clamp01((fbm(x / 36 + 14, y / 11, 4) - 0.42) * 7) * 0.85 : clamp01((fbm(x / 34, y / 30 + 60, 4) - 0.62) * 8) * 0.5; o.r = lerp(o.r, 104, s); o.g = lerp(o.g, 136, s); o.b = lerp(o.b, 62, s); } });
  function root(c, pts, w0, w1, sd) {                                              /* 由粗到細的根：外框＋樹皮紋 */
    const n = pts.length; if (n < 2) return; const L = [], R = []; pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)], a = Math.atan2(q[1] - r[1], q[0] - r[0]), h = lerp(w0, w1, Math.pow(i / (n - 1), 0.8)) / 2; L.push([p[0] - Math.sin(a) * h, p[1] + Math.cos(a) * h]); R.push([p[0] + Math.sin(a) * h, p[1] - Math.cos(a) * h]); });
    const poly = L.concat(R.slice().reverse()); path(c, poly, true); c.fillStyle = '#7d5c3b'; c.fill(); c.save(); path(c, poly, true); c.clip();
    [[L, 'rgba(46,30,18,0.55)', 0.30], [R, 'rgba(46,30,18,0.55)', 0.30]].forEach(([P, k, m]) => { c.strokeStyle = k; c.lineWidth = Math.max(1.5, w0 * m); path(c, P); c.stroke(); }); c.strokeStyle = 'rgba(214,180,132,0.6)'; c.lineWidth = Math.max(1, w0 * 0.16); path(c, pts.map((p, i) => [lerp(p[0], (L[i][0] < R[i][0] ? L : R)[i][0], 0.35), p[1]])); c.stroke();
    for (let j = 0; j < 4; j++) { c.strokeStyle = j % 2 ? 'rgba(58,38,22,0.6)' : 'rgba(196,160,112,0.35)'; c.lineWidth = 1; path(c, pts.map((p, i) => { const q = 0.18 + 0.2 * j + 0.08 * Math.sin(i * 0.8 + sd + j); return [lerp(L[i][0], R[i][0], q), lerp(L[i][1], R[i][1], q)]; })); c.stroke(); } c.restore();
  }
  function s3(c, u, tx) {
    const Q = Q3(), yt = Q.P.yt, yb = Q.P.yb, g = lerp(0.05, 1, Math.pow(clamp01((u - 0.5) / 5.9), 0.9)), th = lerp(4, 42, g), dep = lerp(yt + 40, yb + 2, sm(0.02, 0.72, g)), w = th + 3, tail = sm(4.0, 6.0, u), tip = Math.min(yb + 3, dep + 16), f = open(Q, w, tip), br = sm(4.6, 6.0, u), fall = clamp01((u - 6.3) / 0.85), z = lerp(1.4, 1, sm(4.6, 6.2, u));
    c.save(); const at = camera(c, z, 500, 268); put(c, back(2)); trees(c, [[770, 372, 0.36], [905, 380, 0.46], [700, 360, 0.28], [842, 362, 0.3]]); shadowE(c, 420, 490, 320, 22, 0.55); put(c, Q.rest); put(c, Q.ledge);
    c.fillStyle = '#4a3522'; path(c, wedge(Q, f, yt - Q.P.dp * 0.85, tip, 0.8), true); c.fill();
    /* 縫裡的一點土 */
    c.save(); path(c, wedge(Q, f, yt - Q.P.dp * 0.85, tip), true); c.clip(); c.fillStyle = '#5a4128'; c.fillRect(380, yt - 50, 300, 350); for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#7a5b39' : '#3e2c1b'; const y = lerp(yt - 30, tip, hash(i + 3)); c.beginPath(); c.arc(Q.cx(y) + f(y) * hash(i + 60), y, 1.3 + hash(i), 0, TAU); c.fill(); } c.restore();
    /* 右塊：先整塊被推開，再沿內部的裂紋斷成兩塊 */
    if (fall <= 0) sheared(c, get('q3d', () => tintOf(Q.pcs[0], '#2c2018')), f);
    sheared(c, Q.pcs[1], f);
    if (fall <= 0) { sheared(c, Q.pcs[0], y => f(y) + 5 * br); }
    tailLine(c, Q, tail, 3 + 3 * tail);
    /* 根：主根沿裂縫、細根沿側縫，都比縫略窄 */
    const P = []; for (let y = yt - 4; ; y = Math.min(dep, y + 5)) { P.push([Q.cx(Math.max(yt, y)) + f(y) / 2, y]); if (y >= dep) break; }
    if (tail > 0.02) { const x0 = Q.cx(yb) + 1, x1 = lerp(x0, 622, tail), T = [[Q.cx(yb - 16) + f(yb - 16) / 2, yb - 16]]; for (let x = x0; x <= x1; x += 7) T.push([x + 3, Q.by(x)]); root(c, T, 5 + 6 * tail, 2, 4); }
    root(c, P, th, Math.max(2, th * 0.24), 1);
    /* 樹：跟著根一起長大 */
    const X = Q.cx(yt) + w / 2, k = lerp(0.05, 0.98, g); c.save(); c.translate(X, yt + 1); c.scale(k, k); put(c, treeSprite()); c.restore();
    [-1, 1].forEach(s => { const l = th * 1.15; if (th < 9) return; root(c, [[X + s * th * 0.1, yt - th * 0.5], [X + s * th * 0.55, yt - th * 0.16], [X + s * l, yt - 1], [X + s * l * 1.45, yt + 2]], th * 0.42, 2, 7 + s); });
    if (fall > 0) { const s = Q.pcs[0], x0 = s.x + s.w / 2, y0 = s.y + s.h / 2, e = fall, sx = lerp(x0 + w * 0.8 + 5, 752, Math.pow(e, 0.8)), sy = lerp(y0, 452, e * e); if (e > 0.7) shadowE(c, 756, 494, 96, 16, 0.6 * (e - 0.7) / 0.3); c.save(); c.translate(sx, sy); c.rotate(1.35 * ease(e)); c.translate(-x0, -y0); if (e < 0.12) sheared(c, s, y => (f(y) - w * 0.8) * (1 - e / 0.12)); else put(c, s); c.restore();
      for (let i = 0; i < 15; i++) { const q = clamp01((u - 7.0 - 0.012 * i) / 0.45); if (q <= 0) continue; chip(c, 'sa', i, lerp(735, 668 + 250 * hash(i + 21), q), 494 + 24 * hash(i + 61) - 40 * Math.sin(Math.PI * q) * hash(i + 5), 5 + 9 * hash(i + 31), 5 * hash(i + 9) * q); } }
    for (let i = 0; i < 11; i++) tuft(c, 20 + i * 60 + 24 * hash(i), 500 + 14 * hash(i + 6), 0.8 + 0.4 * hash(i + 3), i); c.restore();
    if (!tx) return;
    const pa = Math.min(sm(1.4, 1.8, u), 1 - sm(5.9, 6.2, u)); if (pa > 0.01) [40, 92].forEach((d, i) => { if (yt + d > dep - 6) return; const y = yt + d, F = f(y), m = at(Q.cx(y) + F / 2, y); [-1, 1].forEach(s => { const x = m[0] + s * (F * z / 2 + 8), l = i ? 44 : 60; c.save(); c.globalAlpha = pa; arr(c, x, m[1], x + s * l, m[1], C.yellow); c.restore(); }); });
    const m = at(Q.cx(yt + 66), yt + 66); Tx(c, L_('樹根', 'Root'), m[0] - 34, m[1], '#ffd9a0', 32, 'right', 130, sm(1.0, 1.4, u) * (1 - sm(7.2, 7.5, u)));
    const sub = u < 1.6 ? [L_('種子在岩縫裡發芽', 'A seed sprouts in a crack'), '#b9e58a'] : u < 5.9 ? [L_('根沿著岩縫長粗，撐開岩石', 'Roots push it apart'), '#b9e58a'] : [L_('岩石被撐裂，碎塊掉落', 'The rock splits'), C.white];
    head(c, '樹根撐開', 'Growing roots', sub[0], sub[1]);
    const a = sm(7.7, 8.2, u); lenses(c, a, 'sa', 'sa', [330, 340], [752, 440], L_('岩石', 'Rock'), L_('碎屑', 'Debris')); stay(c, 440, 512, a);
  }

  /* ═══ 4 生鏽：含鐵的玄武岩柱 ═══ */
  const COLS = (() => { const a = []; let x = 34; for (let i = 0; i < 8; i++) { const w = 74 + 16 * hash(i + 2); a.push({ x, w, y: [232, 186, 158, 172, 150, 196, 236, 300][i], i }); x += w; } return a; })();
  const colAt = (x, y) => { const X = x + 5 * (fbm(y / 60, x / 200, 3) - 0.5); for (let i = COLS.length - 1; i >= 0; i--) if (X >= COLS[i].x) return X < COLS[i].x + COLS[i].w ? [COLS[i], (X - COLS[i].x) / COLS[i].w] : null; return null; };
  const hexTop = (q, f) => { const d = 15, lo = f < 0.27 ? lerp(-d * 0.1, d * 0.75, f / 0.27) : f < 0.74 ? d * 0.75 : lerp(d * 0.75, -d * 0.1, (f - 0.74) / 0.26), hi = f < 0.27 ? lerp(-d * 0.1, -d, f / 0.27) : f < 0.74 ? -d : lerp(-d, -d * 0.1, (f - 0.74) / 0.26); return [q.y + hi, q.y + lo]; };
  const jointY = (q, y, f) => { const p = 62 + 14 * hash(q.i + 20), v = (y - q.y - 9 * Math.sin(Math.PI * f) + 30 * hash(q.i)) / p, r = Math.round(v); return Math.abs(v - r) * p; };
  const basalt = rust => reliefG({ x: 20, y: 120, w: 730, h: 374, sc: 1.5 }, (x, y, o) => { const r = colAt(x, y); if (!r) { o.a = 0; return; } const [q, f] = r, [a, b] = hexTop(q, f), g = 486 + 5 * n2(x / 13, 8); if (y < a || y > g) { o.a = 0; return; } o.a = Math.min(1, y - a, g - y);
      const rough = rust ? 13 * fbm(x / 9, y / 9, 5) + 12 * fbm(x / 30, y / 34, 3) : 7 * fbm(x / 15, y / 19, 5); if (y < b) { o.by = -1.0; o.h = rough * 0.6; return; }
      o.bx = f < 0.27 ? -0.62 : f < 0.74 ? 0.02 : 0.85; o.by = 0.06; const e = Math.min(f, 1 - f) * q.w, j = jointY(q, y, f); o.h = rough - 6 * Math.pow(1 - Math.min(1, e / 6), 2) - 6 * Math.pow(1 - Math.min(1, j / 5), 2); o.k = (1 - 0.5 * clamp01(1 - e / 3)) * (1 - 0.42 * clamp01(1 - j / 2.6)) * (0.66 + 0.34 * clamp01((g - y) / 70)); if (rust) o.k *= 0.78 + 0.34 * n2(x / 5, y / 5); },
    (x, y, o) => { const k = o.k; if (rust) { const v = clamp01(fbm(x / 13 + 5, y / 15, 4) * 1.5 - 0.25) * 5, i = Math.min(4, Math.floor(v)), O = [3, 1, 0, 4, 2]; const A = RU[O[i]], B = RU[O[Math.min(4, i + 1)]]; o.r = lerp(A[0], B[0], v - i) * 1.08; o.g = lerp(A[1], B[1], v - i) * 1.08; o.b = lerp(A[2], B[2], v - i) * 1.02; } else { vor(x / 2.4, y / 2.4); set(o, pick(BA, FI), 0.98); const s = 0.82 + 0.36 * fbm(x / 50, y / 70, 3); o.r *= s; o.g *= s; o.b *= s; if (n2(x / 3.3 + 70, y / 3.3) > 0.86) { o.r *= 0.6; o.g *= 0.6; o.b *= 0.6; } } o.k = k; });
  const NL = 14, rustT = (x, y) => { const r = colAt(x, y); if (!r) return 1; const [q, f] = r, e = Math.min(f, 1 - f) * q.w, j = jointY(q, y, f), t = Math.max(0, y - q.y) ; return clamp01(0.06 + Math.min(e / 34, j / 34, t / 60 + 0.05) * 0.62 + (fbm(x / 28 + 8, y / 28, 4) - 0.42) * 1.1); };
  const rustL = () => get('rl', () => cut(big('rusty'), NL, (x, y) => { const t = rustT(x, y); return t > 0.7 ? -1 : Math.min(NL - 1, Math.floor(t / 0.7 * NL)); }));
  const fresh = () => big('fresh'); GEN.fresh = () => basalt(false); GEN.rusty = () => basalt(true);
  /* 變鬆剝落後的凹坑 */
  const PITS = Array.from({ length: 15 }, (_, i) => { const q = COLS[i % 8], f = i % 2 ? 0.08 + 0.12 * hash(i) : 0.8 + 0.12 * hash(i); return { x: q.x + q.w * f, y: q.y + 40 + hash(i + 70) * (420 - q.y - 30), r: 11 + 11 * hash(i + 30), t: 4.9 + 2.0 * hash(i + 11), i }; });
  const pit = i => get('pit' + i, () => { const p = PITS[i], R = p.r * 1.7; return relief({ x: -R, y: -R, w: R * 2, h: R * 2, sc: 1.5 }, (x, y, o) => { const a = Math.atan2(y, x), r = Math.hypot(x, y * 0.72) / (p.r * (0.75 + 0.6 * fbm(Math.cos(a) * 1.6 + i * 5 + 4, Math.sin(a) * 1.6 + 4, 3))); o.a = clamp01((1 - r) * 9); o.h = 12 * r * r + 7 * fbm(x / 5 + i * 9, y / 5, 4); o.k = 0.62 + 0.3 * r; }, (x, y, o) => { const k = o.k; set(o, pick(RU, n2(x / 4 + i, y / 4) * 0.99), 1); o.k = k; }); });
  function s4(c, u, tx) {
    put(c, back(3)); trees(c, [[748, 372, 0.34], [880, 376, 0.42], [815, 362, 0.27], [935, 366, 0.3]]); shadowE(c, 350, 490, 370, 24, 0.6); put(c, fresh());
    const wet = Math.min(sm(0.2, 0.8, u), 1 - sm(4.6, 5.4, u)), pr = clamp01((u - 1.5) / 4.6) * (NL + 2), Ls = rustL(); if (wet > 0) { c.save(); c.globalAlpha = 0.22 * wet; put(c, get('wet', () => tintOf(fresh(), '#16313f'))); c.restore(); }
    for (let i = 0; i < NL; i++) { const a = ease((pr - i) / 2); if (a > 0) { c.globalAlpha = a; put(c, Ls[i]); } } c.globalAlpha = 1;
    /* 變鬆：表面一小片一小片散掉，落在柱腳 */
    PITS.forEach((p, i) => { const a = sm(p.t, p.t + 0.25, u); if (a > 0) { c.save(); c.globalAlpha = a; c.translate(p.x, p.y); put(c, pit(i)); c.restore(); } });
    for (let i = 0; i < 150; i++) { const p = PITS[i % 15], t0 = p.t + 0.02 + 0.3 * hash(i + 400), x0 = p.x + (hash(i) - 0.5) * p.r * 1.5, y0 = p.y + (hash(i + 90) - 0.5) * p.r, y1 = 489 + 21 * hash(i + 200), x1 = x0 + (hash(i + 700) - 0.5) * 56, T = Math.sqrt((y1 - y0) / 640), e = (u - t0) / T; if (e < 0) continue; const k = Math.min(1, e); chip(c, 'ru', i, lerp(x0, x1, k), lerp(y0, y1, k * k), 3.4 + 8 * Math.pow(hash(i + 55), 2.2), hash(i) * 6 * k); }
    [[20, 505, 1.2], [724, 470, 1], [700, 512, 1.2], [926, 480, 1]].forEach((t, i) => tuft(c, t[0], t[1], t[2], i));
    if (wet > 0.01) { c.lineCap = 'round'; for (let i = 0; i < 130; i++) { const z = hash(i + 300), x = hash(i + 5) * 990, L = lerp(330, 500, z), v = (u * lerp(1.3, 1.8, z) + hash(i + 900)) % 1, y = v * L, l = lerp(12, 24, z); c.strokeStyle = 'rgba(222,242,252,' + (lerp(0.3, 0.7, z) * wet).toFixed(3) + ')'; c.lineWidth = lerp(1.2, 2.3, z); path(c, [[x, y], [x - l * 0.16, y + l]]); c.stroke(); } c.lineCap = 'butt'; }
    if (!tx) return;
    /* 水、氧接觸岩石表面 */
    const a1 = Math.min(sm(0.8, 1.2, u), 1 - sm(4.9, 5.3, u)); if (a1 > 0.01) [[L_('水', 'Water'), 252, '#8fdcff'], [L_('空氣中的氧', 'Oxygen in air'), 340, '#ffffff']].forEach(([s, y, k], i) => { c.save(); c.globalAlpha = a1; const x1 = [628, 672][i] + 4 * Math.sin(u * 3); arr(c, 736, y, x1, y, k); Tx(c, s, 748, y, k, 32, 'left', 200); c.restore(); });
    const sub = u < 1.7 ? [L_('含鐵的岩石碰到水和氧', 'Rock with iron meets water and oxygen'), C.white] : u < 5 ? [L_('鐵變成紅褐色的氧化鐵', 'Iron turns into red-brown iron oxide'), '#ffb07a'] : [L_('岩石變鬆，一點一點碎落', 'The rock turns loose and crumbles'), '#ffb07a'];
    head(c, '生鏽（氧化）', 'Rusting (oxidation)', sub[0], sub[1]);
    const a = sm(7.4, 7.9, u); lenses(c, a, 'ba', 'ru', [598, 392], [640, 498], L_('沒生鏽', 'Not rusted'), L_('生鏽後', 'Rusted')); stay(c, 806, 512, a);
  }

  /* ═══ 主程式：每步開頭 0.5 秒由上一步最後的畫面淡入 ═══ */
  const SC = [s1, s2, s3, s4];
  const last = n => get('last' + n, () => { const [m, g] = cvs(W, H, 1); SC[n - 1](g, STEPS[n - 1], false); return m; });
  function draw(c, s) {
    c.imageSmoothingQuality = 'high'; SC[s.n - 1](c, s.u, true);
    if (s.n > 1 && s.u < 0.5) { c.save(); c.globalAlpha = 1 - ease(s.u / 0.5); c.drawImage(last(s.n - 1), 0, 0); c.restore(); }
  }
  W5.register('ewWeather', { canvas: 'fwCanvas', steps: STEPS, draw });
  /* 頁面載入後，趁空檔依序把圖算好（每次只算十幾毫秒），點開分頁時不會卡住 */
  const JOBS = ['bg0', 'core', 'shell', shell, cracks1, 'bg1', 'q2full', Q2, 'bg2', treeSprite, 'q3full', Q3, 'bg3', 'fresh', 'rusty', rustL].concat(['gr0', 'gr1', 'sa0', 'sa1', 'ba0', 'ru1'].map(k => () => lensTex(k.slice(0, 2), +k[2])));
  const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 40);
  function warm() {
    const t0 = performance.now();
    while (JOBS.length && performance.now() - t0 < 12) { const k = JOBS[0]; if (typeof k !== 'string') { JOBS.shift(); k(); break; }
      if (store[k]) { JOBS.shift(); continue; } const it = live[k] || (live[k] = GEN[k]()), q = it.next(); if (q.done) { delete live[k]; store[k] = q.value; JOBS.shift(); } }
    if (JOBS.length) later(warm);
  }
  const go = () => setTimeout(() => later(warm), 1200); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
