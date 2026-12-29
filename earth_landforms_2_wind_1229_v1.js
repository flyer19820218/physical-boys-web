/* earth_landforms_2｜W5 動畫 ewWind「風的作用」野外實景 3 步（風一律由左往右吹）
   1 風吹起沙子（細塵懸浮、沙粒貼地跳躍、礫石留在原地）　2 遇阻堆成沙丘（迎風坡緩、背風坡陡，順風前移）　3 沙粒磨岩石：風稜石
   地面、沙丘、岩石都是高度場逐像素打光的離屏圖（只算一次）；每格只搬圖、畫沙粒與文字，draw 是純函式。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix } = W5, TAU = Math.PI * 2, C = W5.COL, W = 960, H = 540;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  const STEPS = [9.5, 10, 10];

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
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
  const windSign = (c, x, y, a) => { if (a <= 0.01) return; c.save(); c.globalAlpha = a; Tx(c, L_('風', 'Wind'), x, y, C.teal, 34, 'left'); const w = W5.tw(c, L_('風', 'Wind'), 34); arr(c, x + w + 16, y, x + w + 100, y, C.teal); c.restore(); };
  const shadowE = (c, x, y, rx, ry, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(38,28,26,' + a + ')'); g.addColorStop(0.6, 'rgba(38,28,26,' + a * 0.7 + ')'); g.addColorStop(1, 'rgba(38,28,26,0)'); c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };

  /* ═══ 背景：0 乾燥荒原　1 沙岸　2 岩石海岬 ═══ */
  const set = (o, c, k) => { o.r = c[0] * k; o.g = c[1] * k; o.b = c[2] * k; };
  const BG = [
    { sky: ['#4a8fb8', '#b4d2d2', '#f2dfb8'], far: ['#b3958a', '#a97f62'], amp: [64, 44], base: [236, 268], g: ['#dcb67e', '#c0945c', '#ecd09c'], hz: 284 },
    { sky: ['#3f8dbb', '#a4d0dc', '#eaf1e2'], far: ['#7f9ea4', '#6f9476'], amp: [66, 0], base: [262, 999], g: ['#e2c08a', '#cfa66c', '#efd6a4'], hz: 306, sea: 264 },
    { sky: ['#4d8fae', '#afcfd4', '#e8ede0'], far: ['#7c9a94', '#5f8a62'], amp: [120, 0], base: [262, 999], g: ['#d3b588', '#a98d68', '#e4cb9c'], hz: 340, sea: 268 }];
  const back = i => big('bg' + i);
  [0, 1, 2].forEach(i => { GEN['bg' + i] = () => { const P = BG[i], S = P.sky.map(h3), F = P.far.map(h3), G = P.g.map(h3), X = 1201, r0 = [], r1 = [];
    for (let e = 0; e < X; e++) { const x = e / 1.25, m = i === 0 ? 1 : i === 1 ? ease((x - 520) / 420) : ease((x - 380) / 520); r0.push(i ? P.sea + 3 - P.amp[0] * m * (0.35 + 0.9 * fbm(x / 120 + i * 11, 3.3, 5)) : P.base[0] - P.amp[0] * (fbm(x / 150 + 4, 3.3, 5) * 2 - 0.62)); r1.push(i ? 9999 : P.base[1] - P.amp[1] * (fbm(x / 110 + 40, 8.3, 5) * 2 - 0.62)); }
    const shore = tab(x => P.hz + (i ? 7 * (fbm(x / 80, 2.2 + i, 3) - 0.5) * 2 : 0), 0, W + 2);
    return reliefG({ x: 0, y: 0, w: W, h: H, sc: 1.25 }, (x, y, o) => { const e = Math.min(X - 1, Math.round(x * 1.25)), hz = shore(x);
      if (y > hz) { const z = 90 / (y - P.hz + 16), wx = (x - 480) * z, rp = Math.sin((wx + 9 * fbm(wx / 14, z * 14, 3)) * 1.15 + z * 9); o.h = (1.5 * (fbm(wx / 9, z * 40, 4) - 0.5) + 0.34 * rp * clamp01(1.15 - z * 1.3) * clamp01(1.25 - Math.abs(x - 480) / 560) * (0.35 + 0.9 * n2(wx / 30, z * 12))) / Math.max(0.42, z); o.by = -0.5; }
      else if (P.sea && y > P.sea && y > r0[e]) { o.h = 1.6 * (fbm(x / 26, y * 0.7, 3) - 0.5); o.by = -0.3; }
      else if (y > r1[e]) { o.h = 24 * (fbm(x / 26, y / 40, 4) - 0.5) * clamp01((y - r1[e]) / 9); o.by = -0.15; } else if (y > r0[e]) { o.h = (i ? 12 : 34) * (fbm(x / 34 + i * 3 + (y - r0[e]) / 60, y / 60, 4) - 0.5) * clamp01((y - r0[e]) / 9); o.by = -0.12; } else o.h = 0; },
    (x, y, o) => { const e = Math.min(X - 1, Math.round(x * 1.25)), hz = shore(x); let c, k = 1;
      if (y > hz) { const z = 90 / (y - P.hz + 16), wx = (x - 480) * z, v = clamp01((fbm(wx / 26, z * 15, 4) - 0.5) * 4 + 0.5); c = G[1].map((q, j) => lerp(q, G[0][j], v)); const s = clamp01((fbm(wx / 40 + 9, z * 9, 4) - 0.55) * 7); c = c.map((q, j) => lerp(q, G[2][j], s)); k = (0.92 + 0.16 * lat(x * 1.25 | 0, y * 1.25 | 0)) * lerp(1.04, 0.92, (y - hz) / (H - hz)); const f = clamp01(1 - (y - hz) / 46) * 0.4; if (!i) c = c.map((q, j) => lerp(q, F[1][j], f)); else if (y < hz + 9) c = c.map((q, j) => lerp([150, 120, 84][j], q, (y - hz) / 9)); }
      else if (P.sea && y > P.sea && y > r0[e]) { const v = (y - P.sea) / (hz - P.sea); c = [0, 1, 2].map(j => lerp([40, 112, 146][j], [104, 184, 186][j], v)); const w = clamp01((fbm(x / lerp(14, 46, v) + i * 9, y / lerp(1.3, 3.2, v), 3) - 0.6 + 0.03 * v) * 9); c = c.map(q => lerp(q, 246, w * (0.4 + 0.4 * v))); if (hz - y < 4) c = [240, 246, 240]; k = 1.02; }
      else if (y > r1[e]) { c = F[1].map((q, j) => lerp(q, S[2][j], 0.18 + 0.3 * clamp01((y - r1[e]) / 60))); }
      else if (y > r0[e]) { c = F[i ? 1 : 0]; if (i) k = 0.82 + 0.36 * n2(x / 5, y / 4); c = c.map((q, j) => lerp(q, S[2][j], (i ? 0.26 : 0.36) + 0.28 * clamp01((y - r0[e]) / 90))); }
      else { const v = clamp01(y / 280); c = v < 0.5 ? S[0].map((q, j) => lerp(q, S[1][j], v * 2)) : S[1].map((q, j) => lerp(q, S[2][j], v * 2 - 1)); const cl = clamp01((fbm(x / 210 + i * 5, y / 44 + i, 5) - 0.53) * 5) * (i ? 0.7 : 0.4) * (1 - v * 0.5); c = c.map(q => lerp(q, 250, cl)); k = 1 / 1.02; }
      set(o, c, k); }); }; });

  /* ═══ 礫石：圓鈍的石頭小圖 ═══ */
  const ROCK = [['#a89e92', '#8b8278'], ['#9a7a62', '#7d5f4a'], ['#8f979a', '#6f787c'], ['#b9a68a', '#94805f'], ['#8a5f4e', '#a87a62']].map(p => p.map(h3));
  const peb = i => get('peb' + i, () => relief({ x: -34, y: -27, w: 68, h: 54, sc: 2 }, (x, y, o) => { const a = Math.atan2(y / 21, x / 28), r = Math.hypot(x / 28, y / 21) / (0.84 + 0.34 * (fbm(Math.cos(a) * 1.2 + i * 7 + 4, Math.sin(a) * 1.2 + 4, 2) - 0.35)); o.a = clamp01((1 - r) * 16); o.h = 21 * Math.sqrt(Math.max(0, 1 - r * r)) + 2.6 * fbm(x / 7 + i * 9, y / 7, 4) + 5 * fbm(x / 20 + i * 5, y / 16, 2); o.k = 0.72 + 0.28 * clamp01((18 - y) / 24); },
    (x, y, o) => { const P = ROCK[i % 5], v = clamp01((fbm(x / 9 + i * 3, y / 9, 4) - 0.35) * 3.4), k = o.k * (0.9 + 0.2 * lat(x * 2 | 0, y * 2 | 0)); set(o, P[0].map((q, j) => lerp(q, P[1][j], v)), 1.06); o.k = k; }));
  /* bury：0 全露出、1 幾乎全埋；沙面降低＝剪裁線往下移 */
  function stone(c, i, x, y, r, bury) { const k = r / 28; c.save(); c.translate(x, y); shadowE(c, r * 0.45, r * 0.52, r * 1.15, r * 0.34, 0.5 * (1 - bury * 0.8)); const cut = lerp(r * 0.80, -r * 0.42, bury); c.beginPath(); c.moveTo(-r * 1.5, -r * 1.5); c.lineTo(r * 1.5, -r * 1.5); c.lineTo(r * 1.5, cut - r * 0.22); c.quadraticCurveTo(0, cut + r * 0.28, -r * 1.5, cut - r * 0.22); c.clip(); c.scale(k, k); put(c, peb(i % 10)); c.restore(); }
  /* 沙被吹走後露出來的滿地小礫石 */
  const lag = () => get('lag', () => { const [m, g] = cvs(W, H, 1.25), L = []; for (let i = 0; i < 520; i++) L.push([hash(i + 11) * W, 300 + 236 * Math.pow(hash(i + 612), 1.25), i]); L.sort((a, b) => a[1] - b[1]); L.forEach(([x, y, i]) => stone(g, i, x, y, (1.6 + 5.6 * hash(i + 77)) * (0.45 + 0.9 * (y - 290) / 250), 0.12 + 0.2 * hash(i + 5))); return { m, x: 0, y: 0, w: W, h: H, sc: 1.25 }; });

  /* ═══ 沙粒、塵、風 ═══ */
  const GC = ['#a8713a', '#8f5a2c', '#f6e0ae', '#c08a4a'];
  function grain(c, x, y, r, i, light) { c.fillStyle = light ? ['#ffe9bb', '#f2cd8c'][i % 2] : GC[i % 4]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  const wt = (u, t0) => { const v = Math.max(0, u - t0); return v < 1 ? v * v / 2 : v - 0.5; };              /* 風速由 0 漸增後穩定：走過的時間 */
  /* 跳躍：起跳陡、被風加速、落地角度小。回傳 [x, 離地高, 是否剛落地] */
  const hop = (i, w, Lh, Hh, T) => { const v = w / T + hash(i + 40), k = Math.floor(v), e = v - k, q = 0.6 + 0.8 * hash(i * 3 + 7), wx = Lh * q; return [hash(i + 1) * 1100 + (k - hash(i + 40)) * wx + wx * Math.pow(e, 1.55), Hh * q * 4 * e * (1 - e) * (1.25 - 0.5 * e)]; };
  const wrap = x => ((x + 70) % 1100 + 1100) % 1100 - 70;
  const puff = () => get('puff', () => { const [m, g] = cvs(128, 128, 1), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(226,188,128,0.8)'); q.addColorStop(0.5, 'rgba(228,192,136,0.36)'); q.addColorStop(1, 'rgba(236,208,158,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return m; });
  function streaks(c, w, a, ys) { if (a <= 0.01) return; c.save(); c.lineCap = 'round'; ys.forEach((y0, i) => { const sp = 330 + 120 * hash(i + 3), x = ((w * sp + hash(i + 60) * 1400) % 1400) - 220, l = 130 + 80 * hash(i + 9), f = v => y0 + 7 * Math.sin((v + i * 90) / 74), g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + 0.62 * a + ')'); c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); for (let e = 0; e <= l; e += 10) e ? c.lineTo(x + e, f(x + e)) : c.moveTo(x, f(x)); c.stroke(); }); c.restore(); }
  function dryTuft(c, x, y, k, i, w, a) { c.lineCap = 'round'; for (let j = 0; j < 11; j++) { const s = (0.45 + 0.13 * Math.sin(w * 9 + j * 0.7 + i)) * a, t = (j - 5) * 0.15 + s, l = (26 + 18 * hash(i * 5 + j)) * k; c.strokeStyle = ['#8d7538', '#b99c55', '#6f5b2c'][j % 3]; c.lineWidth = 2.2 * k; c.beginPath(); c.moveTo(x + (j - 5) * 1.8 * k, y); c.quadraticCurveTo(x + (j - 5) * 1.8 * k + l * 0.2 * t, y - l * 0.6, x + (j - 5) * 1.8 * k + Math.sin(t) * l * 1.1, y - Math.cos(t) * l); c.stroke(); } c.lineCap = 'butt'; }

  /* ═══ 1 風吹起沙子 ═══ */
  const STN = [[96, 356, 13], [330, 342, 10], [640, 350, 13], [876, 338, 11], [34, 400, 20], [512, 394, 18], [752, 408, 24], [58, 470, 32], [384, 462, 38], [620, 474, 31], [902, 470, 40], [208, 508, 30], [500, 516, 24], [770, 518, 27]];
  function s1(c, u, tx) {
    const w = wt(u, 0.6), on = sm(0.5, 1.5, u), low = sm(1.4, 8.2, u); put(c, back(0)); if (low > 0) { c.save(); c.globalAlpha = low; put(c, lag()); c.restore(); }
    /* 塵：飄起、升高、往遠方去 */
    const dust = near => { for (let i = 0; i < 64; i++) { if ((i % 3 === 0) !== near) continue; const T = 4.2 + 2 * hash(i + 21), v = w / T - hash(i + 80) * 0.9; if (v < 0) continue; const e = v % 1, x = hash(i + 5) * 960 - 240 + 640 * e, y = lerp(330 + 110 * hash(i + 9), 90 + 170 * hash(i + 33), Math.pow(e, 0.8)), r = lerp(40, 150, e); c.globalAlpha = Math.min(1, e * 6) * Math.pow(1 - e, 0.7) * 0.95 * (near ? 0.7 : 1); c.drawImage(puff(), x - r, y - r * 0.62, r * 2, r * 1.24); } c.globalAlpha = 1; };
    dust(false); dryTuft(c, 566, 366, 0.8, 1, w, on); dryTuft(c, 836, 442, 1.15, 2, w, on);
    STN.forEach(([x, y, r], i) => stone(c, i, x, y, r, lerp(0.72 - 0.2 * hash(i), 0.12, low)));
    /* 懸浮的細粒 */
    for (let i = 0; i < 230; i++) { const T = 4 + 2.4 * hash(i + 320), v = w / T - hash(i + 480) * 0.8; if (v < 0) continue; const e = v % 1, x = hash(i + 7) * 1000 - 260 + 720 * e, y = lerp(330 + 130 * hash(i + 210), 80 + 220 * hash(i + 60), Math.pow(e, 0.75)) + 7 * Math.sin(e * 16 + i); c.globalAlpha = Math.min(1, e * 8, (1 - e) * 3) * 0.9; c.fillStyle = i % 3 ? '#7d5a34' : '#fff0cf'; c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1;
    dust(true);
    /* 沙粒：貼近地面一跳一跳 */
    for (let i = 0; i < 260; i++) { const z = Math.pow(hash(i + 700), 0.8), yg = lerp(318, 532, z), k = lerp(0.35, 1.1, z), T = 0.62 * (0.8 + 0.4 * hash(i + 90)), [x, h] = hop(i, w, 118 * k, 44 * k, T), X = wrap(x), r = lerp(1.3, 3.7, z) * (0.8 + 0.4 * hash(i)); c.fillStyle = 'rgba(70,45,24,0.28)'; c.beginPath(); c.ellipse(X + 2, yg + 1, r * 1.2, r * 0.5, 0, 0, TAU); c.fill(); grain(c, X, yg - r * 0.6 - h * on, r, i); }
    streaks(c, w, on, [138, 176, 214, 262, 306, 352, 420]); if (!tx) return;
    windSign(c, 40, 142, sm(0.7, 1.1, u));
    /* 挑一顆前景沙粒，畫出它跳的路徑 */
    const a2 = sm(3.7, 4.2, u); if (a2 > 0) { c.save(); c.globalAlpha = a2 * 0.95; c.setLineDash([7, 7]); for (const [s, l] of [['rgba(13,32,26,0.7)', 6], [C.yellow, 3]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); for (let k = 0; k < 3; k++) for (let e = 0; e <= 1.001; e += 0.05) { const x = 78 + 128 * (k + Math.pow(e, 1.55)), y = 436 - 52 * 4 * e * (1 - e) * (1.25 - 0.5 * e); e || k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.setLineDash([]); const v = Math.max(0, u - 3.7) / 0.62 % 3, k = Math.floor(v), e = v - k; c.fillStyle = 'rgba(13,32,26,0.8)'; const gx = 78 + 128 * (k + Math.pow(e, 1.55)), gy = 432 - 52 * 4 * e * (1 - e) * (1.25 - 0.5 * e); c.beginPath(); c.arc(gx, gy, 9, 0, TAU); c.fill(); W5.ball(c, gx, gy, 7, '#f0b45c'); c.restore(); }
    note(c, sm(2.1, 2.6, u), 690, 124, L_('細塵', 'Fine dust'), L_('飄在空中，吹得很遠', 'Floats, carried far'), '#ffdca0', null);
    note(c, a2, 60, 262, L_('沙粒', 'Sand grains'), L_('貼著地面跳躍前進', 'Hop along the ground'), C.yellow, 206 + 56, 382);
    note(c, sm(5.4, 5.9, u), 540, 296, L_('礫石', 'Gravel'), L_('太重，留在原地', 'Too heavy, stays put'), C.coral, 752, 398);
    const s = u < 2.1 ? [L_('地面乾燥、植物很少', 'Dry ground with few plants'), C.white] : u < 7 ? [L_('越小越輕，被風帶得越遠', 'Smaller grains travel farther'), C.white] : [L_('沙和塵被帶走，留下礫石', 'Sand and dust leave; gravel remains'), '#ffb07a'];
    head(c, '風吹起沙子', 'Wind lifts sand', s[0], s[1]);
  }

  /* ═══ 2 沙丘：真的立體高度場。x 順風、z 往遠處、高 h；斜上方看下去 ═══ */
  const DH = 182, ZH = 270, KZ = 0.33, KH = 0.94;
  const dp = m => ({ H: DH * lerp(0.62, 1, m), lee: lerp(0.32, 0.66, m), Lw: lerp(330, 470, m), hn: lerp(30, 130, m) });
  /* 回傳 [高度, 稜線 x, 迎風坡腳 x, 這一剖面的稜線高] */
  const duneAt = (P, x, z) => { const q = z / ZH, r = 1 - q * q; if (r <= 0) return [0, 0, 0, 0]; const Hc = P.H * Math.pow(r, 1.15), xb = P.hn * q * q + 16 * Math.sin(z / 62) * r, xt = xb - P.Lw * Math.sqrt(r) * (1 - 0.25 * q * q); let h;
    if (x <= xt) h = 0; else if (x < xb) { const v = (x - xt) / (xb - xt); h = Hc * (1 - Math.pow(1 - v, 1.55)) * (0.5 + 0.5 * ease(v / 0.5)); } else { h = Math.max(0, Hc - (x - xb) * P.lee); const f = 14; if (h < f) h = h * h / (2 * f) + h * 0.5; } return [h, xb, xt, Hc]; };
  const NS = 6, DS = Array.from({ length: NS }, (_, k) => ({ m: k / (NS - 1), s: [0.2, 0.34, 0.5, 0.67, 0.84, 1][k] })), BOX = { x: -490, y: -275, w: 900, h: 375 };
  function* duneG(k) {
    const P = dp(DS[k].m), sc = Math.max(0.6, 1.5 * DS[k].s), NW = Math.ceil(BOX.w * sc), NH = Math.ceil(BOX.h * sc), m = document.createElement('canvas'); m.width = NW; m.height = NH; const g = m.getContext('2d'), im = g.createImageData(NW, NH), d = im.data, l0 = Math.hypot(0.72, 0.46, 0.42), LX = -0.72 / l0, LU = 0.46 / l0, LT = 0.42 / l0, dz = 0.8 / (sc * KZ), hh = (x, z) => duneAt(P, x, z)[0], S0 = h3('#e3bf88'), S1 = h3('#cf9f62');
    for (let e = 0; e < NW; e++) { const x = BOX.x + e / sc; let yb = NH;
      for (let z = -ZH - 25; z < ZH + 25; z += dz) { const [h, xb] = duneAt(P, x, z), y = Math.floor((-(z * KZ + h * KH) - BOX.y) * sc); if (y >= yb) continue; const y1 = Math.max(0, y);
        const lee = x > xb && h > 0; let gx = (hh(x + 1.2, z) - hh(x - 1.2, z)) / 2.4, gz = (hh(x, z + 1.2) - hh(x, z - 1.2)) / 2.4;
        let sh = 0; if (h > 0 || x > 0) for (let s = 6; s < 350; s += 7 + s * 0.05) { if (h + 0.8 + s * 0.46 / 0.8335 > P.H) break; const v = hh(x - s * 0.8638, z - s * 0.5039) - h - 0.8 - s * 0.552; if (v > 0) { sh = Math.max(sh, clamp01(v / 18)); if (sh === 1) break; } }
        const wz = 15 * fbm(x / 46, z / 60 + k, 3), rp = Math.cos((x + wz * 1.6) / 1.75) * (lee ? 0 : 0.13 * clamp01(h / 16)), st = lee ? 0.10 * (n2(z / 3.2, x / 40) - 0.5) : 0; gx += rp + 0.10 * (fbm(x / 34, z / 34, 3) - 0.5); gz += st + 0.10 * (fbm(x / 34 + 40, z / 34, 3) - 0.5);
        const nl = Math.sqrt(gx * gx + gz * gz + 1), D = Math.max(0, (-gx * LX + LU + gz * LT) / nl) * (1 - sh), v = clamp01(fbm(x / 70, z / 70 + 9, 3) * 1.4 - 0.2), n = 0.93 + 0.14 * lat(e, (z * 1.7) | 0), al = clamp01(h / 7), bounce = lee ? 0.1 : 0;
        const col = [0, 1, 2].map(j => lerp(S0[j], S1[j], v) * n * ([0.44, 0.46, 0.54][j] + bounce + [0.95, 0.88, 0.76][j] * D)), A = al + (1 - al) * 0.4 * sh, f = al / Math.max(1e-3, A);
        for (let q = y1; q < yb; q++) { const t = (q * NW + e) * 4; d[t] = lerp(52, col[0], f); d[t + 1] = lerp(40, col[1], f); d[t + 2] = lerp(46, col[2], f); d[t + 3] = 255 * A; } yb = y1; if (!yb) break; }
      yield; }
    g.putImageData(im, 0, 0); return Object.assign({ m, sc }, BOX);
  }
  for (let k = 0; k < NS; k++) GEN['du' + k] = () => duneG(k);
  const AX = 312, AY = 408, BR = 508, MOVE = 96;                                    /* 植物位置（沙從這裡開始堆）、長成時稜線 x */
  const dState = u => { const g = sm(1.1, 5.1, u), s = lerp(0.08, 1, Math.pow(g, 0.8)), mv = MOVE * sm(6.4, 9.3, u); let k = 0; while (k < NS - 2 && s > DS[k + 1].s) k++; const f = clamp01((s - DS[k].s) / (DS[k + 1].s - DS[k].s)), m = lerp(DS[k].m, DS[k + 1].m, f), ox = lerp(AX + 18, BR, g) + mv; return { g, s, mv, k, f, m, ox, P: dp(m) }; };
  const duneXY = (D, x, z) => [D.ox + x * D.s, AY - (z * KZ + duneAt(D.P, x, z)[0] * KH) * D.s];
  function duneDraw(c, D) { const one = (k, a) => { if (a <= 0.004) return; const s = big('du' + k); c.save(); c.globalAlpha *= a; c.translate(D.ox, AY); c.scale(D.s, D.s); put(c, s); c.restore(); }, vis = clamp01(D.g * 12); if (vis <= 0) return; c.save(); c.globalAlpha = vis; one(D.k, D.f < 0.5 ? 1 : 2 - 2 * D.f); one(D.k + 1, Math.min(1, 2 * D.f)); c.restore(); }
  /* 遠近各剖面裡最高的輪廓線（畫虛線、斜坡標線用） */
  const sil = D => { const o = []; for (let x = -470; x <= 330; x += 10) { let y = 1e9; for (let z = -ZH; z <= ZH; z += 4) { const h = duneAt(D.P, x, z)[0]; if (h > 2) y = Math.min(y, AY - (z * KZ + h * KH) * D.s); } if (y < 1e8) o.push([D.ox + x * D.s, y]); } return o; };
  /* 海邊矮灌木 */
  const shrub = () => get('shrub', () => { const [m, g] = cvs(170, 110, 2); g.translate(80, 104); g.lineCap = 'round';
    for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i - 7) * 0.15, l = 48 + 26 * hash(i + 3); g.strokeStyle = i % 2 ? '#6b4c30' : '#8a6844'; g.lineWidth = 3.4 - 1.5 * hash(i); g.beginPath(); g.moveTo((i - 7) * 1.3, 0); g.quadraticCurveTo(Math.cos(a) * l * 0.4, Math.sin(a) * l * 0.7, Math.cos(a) * l + 9, Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 820; i++) { const a = -Math.PI * hash(i + 90), r = Math.sqrt(hash(i + 1900)), x = Math.cos(a) * 60 * r + 10 * r, y = -22 + Math.sin(a) * 58 * r - 8 * r + 14 * hash(i + 6), li = clamp01(0.5 - x / 140 - (y + 48) / 95 + (hash(i + 5) - 0.5) * 0.5); g.fillStyle = mix('#2f5a34', '#a9c667', li); g.beginPath(); g.ellipse(x, y, 5, 2.3, hash(i + 33) * 3.1, 0, TAU); g.fill(); } return { m, x: -80, y: -104, w: 170, h: 110, sc: 2 }; });
  function s2(c, u, tx) {
    const w = u + 3, D = dState(u); put(c, back(1));
    dryTuft(c, 60, 330, 0.55, 3, w, 1); dryTuft(c, 900, 326, 0.5, 4, w, 1);
    shadowE(c, AX + 34, AY + 2, 78, 12, 0.45); c.save(); c.translate(AX, AY + 4); c.transform(1, 0, -0.16 - 0.03 * Math.sin(w * 7), 1, 0, 0); put(c, shrub()); c.restore();
    duneDraw(c, D);
    /* 稜線上飄起的沙煙 */
    if (D.s > 0.5) for (let i = 0; i < 16; i++) { const e = (w / 1.3 + hash(i + 6)) % 1, z = (hash(i + 14) * 1.3 - 0.45) * ZH, q = duneXY(D, duneAt(D.P, 0, z)[1], z), r = (16 + 40 * e) * D.s; c.globalAlpha = 0.75 * Math.min(1, e * 5) * (1 - e) * sm(0.5, 0.8, D.s); c.drawImage(puff(), q[0] + 74 * e - r, q[1] - 4 + 10 * e - r * 0.4, r * 2, r * 0.8); } c.globalAlpha = 1;
    /* 平地上的沙：一跳一跳過來；遇到植物或沙丘就停下 */
    for (let i = 0; i < 230; i++) { const zz = hash(i + 700), yg = lerp(326, 532, zz), z = (AY - yg) / KZ, k = lerp(0.4, 1.05, zz), [x, h] = hop(i, w, 112 * k, 34 * k, 0.6 * (0.8 + 0.4 * hash(i + 90))), X = wrap(x), q = duneAt(D.P, (X - D.ox) / D.s, z / D.s), inZ = Math.abs(z / D.s) < ZH;
      let a = 1; if (inZ && D.g > 0.02) { const tx0 = D.ox + q[2] * D.s; a = X > tx0 ? 0 : clamp01((tx0 - X) / 26); } else if (Math.abs(yg - AY) < 26) a = X > AX - 14 && X < AX + 190 ? 0 : 1; if (a <= 0) continue; const r = lerp(1.3, 3.3, zz) * (0.8 + 0.4 * hash(i)); c.globalAlpha = a; grain(c, X, yg - r * 0.6 - h, r, i); } c.globalAlpha = 1;
    /* 沙丘上的沙：沿迎風坡爬上去，翻過稜線，從背風坡滑下 */
    if (D.g > 0.04) for (let i = 0; i < 300; i++) { const z = (hash(i + 33) * 1.55 - 0.85) * ZH, T = 2.9 + 1.2 * hash(i + 8), e = (w / T + hash(i + 77)) % 1, q = duneAt(D.P, 0, z), v0 = 0.55 * hash(i + 21), up = 0.66; let x, h = 0, a = 1, li = 0;
      if (e < up) { const v = v0 + (1 - v0) * (e / up), hp = v * 9 % 1; x = lerp(q[2], q[1], v); h = 13 * 4 * hp * (1 - hp) * D.s; a = Math.min(1, e * 12); } else { const v = (e - up) / (1 - up); x = q[1] + q[3] / D.P.lee * Math.pow(v, 1.4) * 0.96; a = Math.min(1, (1 - v) * 5); li = 1; }
      const p = duneXY(D, x, z); if (li && z < -0.25 * ZH) { const f = duneXY(D, duneAt(D.P, 0, z)[1], z); if (p[1] < f[1] - 2) continue; } c.globalAlpha = a * clamp01(D.g * 6); grain(c, p[0], p[1] - h - 1, (1.5 + 1.3 * hash(i + 2)) * lerp(0.7, 1, D.s), li ? i : (i % 5 ? 1 : 2), li); } c.globalAlpha = 1;
    streaks(c, w, 1, [148, 186, 226, 480]); if (!tx) return;
    windSign(c, 40, 146, sm(0.3, 0.7, u) );
    /* 原來的位置：虛線 */
    const gh = sm(6.4, 6.9, u); if (gh > 0) { c.save(); c.globalAlpha = gh; c.setLineDash([10, 8]); const S = get('silF', () => sil(dState(6))); for (const [s, l] of [['rgba(13,32,26,0.65)', 6], [C.white, 3]]) { c.strokeStyle = s; c.lineWidth = l; path(c, S); c.stroke(); } c.restore(); }
    /* 坡度標線：貼著中央剖面 */
    const sl = sm(4.9, 5.4, u); if (sl > 0) { const ln = (x0, x1, col, dy) => { c.save(); c.globalAlpha = sl; c.lineCap = 'round'; for (const [s, l] of [['rgba(13,32,26,0.8)', 11], [col, 6]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = duneXY(D, lerp(x0, x1, i / 40), 0); i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy); } c.stroke(); } c.restore(); };
      ln(-440, -14, C.green, 0); ln(6, 262, C.coral, 0); const t1 = L_('迎風坡：緩', 'Windward: gentle'), t2 = L_('背風坡：陡', 'Lee side: steep');
      Tx(c, t1, D.ox - 262, 452, '#7df0c4', 34, 'center', 300, sl); const w2 = W5.tw(c, t2, 34); Tx(c, t2, Math.min(944 - w2 / 2, D.ox + 236), 268, '#ffb07a', 34, 'center', 300, sl); }
    const mv = Math.min(sm(6.5, 6.9, u), 1); if (mv > 0) { c.save(); c.globalAlpha = mv; arr(c, 640, 172, 780, 172, C.yellow); Tx(c, L_('沙丘慢慢前移', 'Dune creeps forward'), 710, 134, C.yellow, 32, 'center', 440); c.restore(); }
    Tx(c, L_('臺灣：桃園草漯沙丘、恆春風吹砂', 'Taiwan: Caota dunes; Fengchuisha, Hengchun'), 480, 512, C.white, 28, 'center', 900, sm(7.6, 8.1, u));
    const s = u < 1.6 ? [L_('植物擋住風，風變慢', 'Plants slow the wind'), C.white] : u < 5 ? [L_('沙停下來，越堆越高', 'Sand drops and piles up'), C.white] : u < 6.4 ? [L_('沙爬上緩坡，從陡坡滑下', 'Sand climbs, then slides down'), C.white] : [L_('整座沙丘順著風向移動', 'The whole dune moves downwind'), '#ffb07a'];
    head(c, '堆成沙丘', 'Sand piles into dunes', s[0], s[1]);
  }

  /* ═══ 3 風稜石：岩石被「迎風平面」一點一點切進去 ═══ */
  const RX = 520, RY = 452, NR = 15, PN = [-0.66, -0.47, 0.586], dOf = p => p > 0 ? lerp(224, 92, Math.pow(p, 1.5)) : 240;
  const rk = tab(v => { const a = v / 50; return 0.9 + 0.36 * (fbm(Math.cos(a) * 1.5 + 9, Math.sin(a) * 1.5 + 5, 3) - 0.38); }, -158, 158);
  const body = (x, y) => { const X = (x - RX) / 236, Y = (y - RY) / 272, r = Math.pow(Math.pow(Math.abs(X), 2.3) + Math.pow(Math.abs(Y), 2.3), 1 / 2.3) / rk(Math.atan2(Y, X) * 50); return r >= 1 ? -1 : 200 * Math.sqrt(1 - r * r); };
  const plane = (x, y, p) => (dOf(p) - PN[0] * (x - RX) - PN[1] * (y - RY)) / PN[2];
  const rockG = p => { let F = 0, Fp = new Map(); return reliefG({ x: 262, y: 172, w: 520, h: 318, sc: 1.4 }, (x, y, o) => { const b = body(x, y), btm = 480 + 5 * n2(x / 13, 4); if (b < 0 || y > btm) { o.a = 0; return; } vor(x / 74 + 0.7 * fbm(x / 50, y / 50, 3), y / 62 + 0.7 * fbm(x / 50 + 9, y / 50, 3)); const j = clamp01(1 - (F2 - F1) * 14), rough = b + 20 * (fbm(x / 26, y / 26, 5) - 0.5) + 15 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 5) - 0.5)) - 3.5 * j, q = plane(x, y, p) + 1.7 * (fbm(x / 70, (y - x * 0.2) / 5, 3) - 0.5);
      o.a = Math.min(1, b / 14, btm - y); if (q < rough) { o.h = q; o.a = Math.min(o.a, clamp01(q / 3)); if (o.a <= 0) return; F = 1; } else { o.h = rough; F = 0; } o.k = (F ? 1 : (1 - 0.3 * j) * 0.94) * (0.72 + 0.28 * clamp01((482 - y) / 56)); Fp.set(Math.round((x - 262) * 1.4) + Math.round((y - 172) * 1.4) * 1000, F ? clamp01((rough - q) / 5) : 0); },
    (x, y, o) => { const k = o.k, f = Fp.get(Math.round((x - 262) * 1.4) + Math.round((y - 172) * 1.4) * 1000) || 0, v = clamp01((fbm(x / 30 + 3, y / 44, 4) - 0.42) * 4), s = lat(x * 1.4 | 0, y * 1.4 | 0); vor(x / 5, y / 5); const sp = FI > 0.86 && F1 < 0.42 ? 0.3 : 0, sk = [0, 1, 2].map(j => lerp([140, 116, 94][j], [108, 90, 78][j], v)), fr = [0, 1, 2].map(j => lerp([164, 164, 160][j], [146, 147, 146][j], v)); set(o, [0, 1, 2].map(j => lerp(lerp(sk[j], fr[j], f), 226, sp * (0.4 + 0.6 * f))), 0.93 + 0.14 * s); o.k = k; }, { amb: [0.38, 0.41, 0.47], dif: [0.86, 0.81, 0.72] }); };
  for (let k = 0; k < NR; k++) GEN['rk' + k] = () => rockG(k / (NR - 1));
  /* 迎風面上被沙打到的點（每個階段先挑好） */
  const hits = k => get('hit' + k, () => { const o = []; for (let i = 0; i < 9000 && o.length < 90; i++) { const x = 262 + 420 * hash(i + 3), y = 476 - 270 * Math.pow(hash(i + 7000), 1.5), b = body(x, y); if (b > 8 && y < 474) { const q = plane(x, y, k / (NR - 1)); if (k < 4 ? x < 430 - 0.25 * (y - 200) && q > 0 : q > 6 && q < b) o.push([x, y]); } } return o.length ? o : [[340, 420]]; });
  const oldEdge = () => get('oe', () => { const o = []; for (let a = -Math.PI; a <= 0.001; a += 0.05) { let r = 330; while (r > 20 && body(RX + Math.cos(a) * r, RY + Math.sin(a) * r) < 6) r -= 1.5; o.push([RX + Math.cos(a) * r, RY + Math.sin(a) * r]); } return o.filter(q => q[0] < 640); });
  /* 磨平面與沒磨到的部分交界＝稜角線 */
  const ridge = () => get('rdg', () => { const o = []; for (let y = 200; y < 474; y += 4) { let q = null; for (let x = 700; x > 300; x -= 2) { const b = body(x, y); if (b > 6 && plane(x, y, 1) < b) { q = [x, y]; break; } } if (q) o.push(q); } return o; });
  const rockP = u => sm(1.4, 7.4, u);
  function rockDraw(c, p) { const v = p * (NR - 1), k = Math.min(NR - 2, Math.floor(v)), f = v - k; c.save(); const a = c.globalAlpha; c.globalAlpha = a * (f < 0.5 ? 1 : 2 - 2 * f); put(c, big('rk' + k)); if (f > 0) { c.globalAlpha = a * Math.min(1, 2 * f); put(c, big('rk' + (k + 1))); } c.restore(); }
  const mini = (c, x, y, s, p) => { c.save(); shadowE(c, x + 40 * s, y, 270 * s, 34 * s, 0.5); c.translate(x, y); c.scale(s, s * 0.86); c.translate(-RX, -478); rockDraw(c, p); c.restore(); };
  function s3(c, u, tx) {
    const w = u + 5, p = rockP(u); put(c, back(2)); mini(c, 846, 398, 0.3, p); mini(c, 150, 376, 0.2, p);
    /* 遠側的沙 */
    const sand = (n0, n1, z0, z1) => { for (let i = n0; i < n1; i++) { const z = lerp(z0, z1, hash(i + 700)), yg = lerp(352, 534, z), k = lerp(0.45, 1.05, z), [x, h] = hop(i, w, 130 * k, 70 * k * Math.pow(hash(i + 44), 1.6) + 10, 0.55 * (0.8 + 0.4 * hash(i + 90))), r = lerp(1.4, 3.4, z) * (0.8 + 0.4 * hash(i)); grain(c, wrap(x), yg - r * 0.6 - h, r, i); } };
    sand(0, 120, 0, 0.62);
    shadowE(c, RX + 58, 480, 300, 26, 0.6); rockDraw(c, p);
    /* 岩腳的薄沙 */
    c.save(); const fl = tab(x => 478 - 7 * fbm(x / 34, 6, 3), 250, 800); c.beginPath(); c.moveTo(276, 498); for (let x = 276; x <= 790; x += 6) { const e = Math.min(1, (x - 276) / 40, (790 - x) / 60); c.lineTo(x, lerp(490, fl(x), e)); } c.lineTo(790, 498); c.closePath(); c.fillStyle = vg(c, 470, 498, [[0, 'rgba(206,172,122,1)'], [0.45, 'rgba(204,170,120,0.85)'], [1, 'rgba(204,170,120,0)']]); c.fill(); c.restore();
    /* 打在迎風面上的沙：飛來、撞上、彈開，濺出一點石粉 */
    const HK = hits(Math.round(p * (NR - 1))), cont = 1 - 0.45 * sm(8.2, 8.8, u);
    for (let i = 0; i < 120 * cont; i++) { const T = 0.95 + 0.5 * hash(i + 12), v = w / T + hash(i + 31), n = Math.floor(v), e = v - n, q = HK[Math.floor(hash(i * 7 + n * 13) * HK.length) % HK.length], r = 1.9 + 1.5 * hash(i + 4), ht = 0.6;
      if (e < ht) { const f = 1 - e / ht, x = q[0] - 430 * f, y = q[1] - 70 * f * (1 - f) * (0.4 + hash(i)) - 6 * f; c.globalAlpha = Math.min(1, e * 10); c.strokeStyle = 'rgba(255,240,205,0.5)'; c.lineWidth = r * 0.8; path(c, [[x - 15, y - 2 * (1 - 2 * f)], [x, y]]); c.stroke(); grain(c, x, y, r, i); }
      else { const f = (e - ht) / (1 - ht); c.globalAlpha = 1 - f; grain(c, q[0] - 34 * f + 60 * f * f, q[1] - 40 * f + 44 * f * f, r, i); if (f < 0.75) for (let j = 0; j < 3; j++) { const a = -2.4 - j * 0.5 + hash(i + n + j); c.fillStyle = 'rgba(250,246,232,' + (0.9 - f * 1.2 > 0 ? 0.9 - f * 1.2 : 0).toFixed(2) + ')'; c.beginPath(); c.arc(q[0] + Math.cos(a) * 26 * f, q[1] + Math.sin(a) * 22 * f, 1.5, 0, TAU); c.fill(); } } } c.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const e = (w / 2.4 + hash(i + 6)) % 1, r = 60 + 50 * hash(i + 2); c.globalAlpha = 0.42 * Math.sin(Math.PI * e); c.drawImage(puff(), -120 + 1100 * e - r, 440 + 70 * hash(i + 9) - r * 0.4, r * 2, r * 0.8); } c.globalAlpha = 1;
    sand(120, 230, 0.72, 1); streaks(c, w, 1, [150, 196, 244, 300, 372]); if (!tx) return;
    windSign(c, 40, 146, sm(0.3, 0.7, u));
    const a = sm(7.5, 8, u); if (a > 0) { c.save(); c.globalAlpha = a; c.setLineDash([10, 8]); for (const [s, l] of [['rgba(13,32,26,0.65)', 6], [C.white, 3]]) { c.strokeStyle = s; c.lineWidth = l; path(c, oldEdge()); c.stroke(); } c.setLineDash([]); c.lineCap = c.lineJoin = 'round'; for (const [s, l] of [['rgba(13,32,26,0.7)', 9], [C.coral, 5]]) { c.strokeStyle = s; c.lineWidth = l; path(c, ridge()); c.stroke(); } c.restore();
      Tx(c, L_('原來的形狀', 'Original shape'), 268, 214, C.white, 28, 'center', 240, a); Tx(c, L_('磨平的面', 'Flat face'), 470, 400, '#7df0c4', 34, 'center', 200, a); Tx(c, L_('稜角', 'Sharp edge'), 690, 236, '#ffb07a', 34, 'left', 240, a);
      Tx(c, L_('臺灣：新北富貴角的風稜石', 'Taiwan: ventifacts at Fuguei Cape, New Taipei'), 480, 514, C.white, 28, 'center', 900, a); }
    const s = u < 2.2 ? [L_('風帶著沙粒，不斷撞擊岩石', 'Wind-blown sand keeps hitting the rock'), C.white] : u < 7.4 ? [L_('迎風的一面慢慢被磨平', 'The windward side is worn flat'), C.white] : [L_('很久以後：磨出平面和稜角', 'After ages: a flat face and a sharp edge'), '#ffb07a'];
    head(c, '磨出風稜石', 'Sand carves a ventifact', s[0], s[1]);
  }

  /* ═══ 主程式：每步開頭 0.5 秒由上一步最後的畫面淡入 ═══ */
  const SC = [s1, s2, s3];
  const last = n => get('last' + n, () => { const [m, g] = cvs(W, H, 1); SC[n - 1](g, STEPS[n - 1], false); return m; });
  function draw(c, s) {
    c.imageSmoothingQuality = 'high'; SC[s.n - 1](c, s.u, true);
    if (s.n > 1 && s.u < 0.5) { c.save(); c.globalAlpha = 1 - ease(s.u / 0.5); c.drawImage(last(s.n - 1), 0, 0); c.restore(); }
  }
  W5.register('ewWind', { canvas: 'windCanvas', steps: STEPS, draw });
  /* 頁面載入後，趁空檔依序把圖算好（每次只算十幾毫秒），點開分頁時不會卡住 */
  const JOBS = ['bg0', lag, 'bg1', shrub, 'du0', 'du1', 'du2', 'du3', 'du4', 'du5', 'bg2'].concat(Array.from({ length: NR }, (_, k) => 'rk' + k), Array.from({ length: NR }, (_, k) => () => hits(k)), [oldEdge, ridge]);
  const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 40);
  function warm() {
    const t0 = performance.now();
    while (JOBS.length && performance.now() - t0 < 12) { const k = JOBS[0]; if (typeof k !== 'string') { JOBS.shift(); k(); break; }
      if (store[k]) { JOBS.shift(); continue; } const it = live[k] || (live[k] = GEN[k]()), q = it.next(); if (q.done) { delete live[k]; store[k] = q.value; JOBS.shift(); } }
    if (JOBS.length) later(warm);
  }
  const go = () => setTimeout(() => later(warm), 1500); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
