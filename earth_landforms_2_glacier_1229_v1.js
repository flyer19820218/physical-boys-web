/* earth_landforms_2｜W5 動畫 ewGlacier「冰川怎麼刮出 U 形谷」實景 4 步（取代冰塊刮黏土）
   1 冰川往下移動（V 形谷→長滿冰→一排石頭被帶走：中央快、兩側慢）　2 挾著石頭刮磨（剖面由 V 變 U＋冰底放大）
   3 冰融化：U 形谷（和原本 V 形谷虛線對照）　4 大小混雜的堆積（冰退後岩屑原地落下；和河流堆積對照）
   1～3 步是同一座立體山谷：地形高度函式 → 逐列透視投影＋打光，山谷先算成離屏圖；冰面每格用同一套投影即時算
   （冰面花紋真的照「中央快、兩側慢」移動）。前方 y=0 是切開的剖面，剖面和後面的山谷用同一個高度函式。draw 是純函式。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, C = W5.COL, W = 960, H = 540;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  const STEPS = [10, 9.5, 9.5, 10];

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
  const set = (o, c, k) => { o.r = c[0] * k; o.g = c[1] * k; o.b = c[2] * k; };
  const pick = (P, v) => P[Math.min(5, Math.floor(v * 6))];
  const SA = ['#e2c28c', '#d3a768', '#ecd5a6', '#c6935a', '#f1e3c4', '#b98a5c'].map(h3), GR = ['#cfc4b8', '#b9a89a', '#a9a8a6', '#d8d2c8', '#5a5654', '#96958f'].map(h3), GN = ['#6d7478', '#5b6266', '#868d90', '#4c5254', '#59615c', '#7b8488'].map(h3), MU = ['#9a7350', '#87623f', '#a98460', '#75543a', '#b08c66', '#8d6a49'].map(h3);
  const MD = ['#93816a', '#7f6e5a', '#a18f77', '#6f6050', '#ab9a82', '#877662'].map(h3);
  const KIND = { gr: [GR, 2.6], gn: [GN, 2.4], sa: [SA, 2.2], mu: [MU, 3] };

  /* ═══ 文字 ═══ */
  function Tx(c, s, x, y, col, size, al, max, a) { if (a != null && a <= 0.01) return; while (max && size > 22 && W5.tw(c, s, size) > max) size--; c.save(); if (a != null) c.globalAlpha *= a; W5.label(c, s, x, y, col, size, al || 'center'); c.restore(); }
  const head = (c, zh, en, sub, col) => { const w = Math.max(W5.tw(c, L_(zh, en), 36), sub ? Math.min(560, W5.tw(c, sub, 28)) : 0) + 34; c.save(); c.fillStyle = 'rgba(11,26,21,0.72)'; W5.rr(c, 12, 14, w, sub ? 92 : 54, 14); c.fill(); c.restore(); Tx(c, L_(zh, en), 28, 41, C.yellow, 36, 'left', 560); if (sub) Tx(c, sub, 28, 83, col || C.white, 28, 'left', 560); };
  function arr(c, x0, y0, x1, y1, col) { const a = Math.atan2(y1 - y0, x1 - x0), q = Math.cos(a), s = Math.sin(a); W5.arrow(c, x0, y0, x1 + q * 6, y1 + s * 6, 'rgba(13,32,26,0.85)', 14, 33); W5.arrow(c, x0, y0, x1, y1, col, 8, 22); }

  /* ═══ 石頭：k 種類、i 形狀編號、round＝河流磨圓的卵石；大石頭用較高解析度 ═══ */
  const stone = (k, i, round, big_) => get('st' + k + i + (round ? 'r' : 'a') + (big_ ? 'B' : ''), () => { const P = [], [PA, q] = KIND[k];
    for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + hash(i * 9 + j) * 0.7, s = 0.75 + hash(i * 7 + j + 50) * 0.7; P.push([Math.cos(a) * s, Math.sin(a) * s * 1.25, 15 * s + 3 * hash(i + j * 3)]); }
    const ra = 0.72 + 0.22 * hash(i + 71);
    return relief({ x: -26, y: -26, w: 52, h: 52, sc: big_ ? 4 : 1.6 }, (x, y, o) => {
      if (round) { const r = Math.hypot(x / 19, y / (19 * ra)); if (r >= 1) { o.a = 0; return; } o.a = clamp01((1 - r) * 14); o.h = 15 * Math.sqrt(1 - r * r); return; }
      let h = 15 + 3 * hash(i); P.forEach(p => { const v = p[2] - p[0] * x - p[1] * y; if (v < h) h = v; }); o.a = clamp01(h * 1.6); o.h = h + 2.4 * fbm(x / 6 + i * 9, y / 6, big_ ? 5 : 3); o.by = -0.12; },
    (x, y, o) => { const z = big_ ? 0.55 : 1; vor((x + i * 60) / q / z, y / q / z); set(o, pick(PA, FI), 0.95); }); });
  function rock(c, k, i, x, y, r, rot, round, sh) { if (r <= 0) return; const s = stone(k, i % 7, round, r > 22), q = r / 17; c.save(); c.translate(x, y);
    if (sh !== 0) { c.fillStyle = 'rgba(24,22,20,0.38)'; c.beginPath(); c.ellipse(r * 0.22, r * 0.6, r * 1.1, r * 0.34, 0, 0, TAU); c.fill(); } c.rotate(rot || 0); c.scale(q, q * 0.88); put(c, s); c.restore(); }

  /* ═══ 山谷：x 橫向、y 往山谷深處、z 高度；y=0 的剖面上 1 單位＝1 px ═══ */
  const F = 600, HZ = 105, HC = 395, TH = 200, HW = 282, FAR = 5200;           /* TH 冰厚、HW 冰面半寬 */
  const base = y => 0.06 * y, cx = y => 230 * (1 - Math.cos(y / 900));
  const SX = (x, y) => 480 + F * x / (y + F), SY = (z, y) => HZ - F * (z - HC) / (y + F);
  /* e＝0：V 形谷；e＝1：U 形谷。冰面以上兩者完全相同 */
  function height(x, y, e) {
    const X = x - cx(y), a = Math.abs(X), sd = X > 0 ? 0 : 37;
    const nz = (fbm(x / 90 + sd, y / 90, 4) - 0.5) * 70 * clamp01(a / 160);
    let v = 0.709 * (Math.sqrt(a * a + 100) - 10) + nz;
    if (e && a < HW) { const p = a / HW, q = clamp01((p - 0.6) / 0.4), u = -13 + 212.9 * Math.pow(q, 1.9) + nz * Math.pow(p, 5) + 7 * (fbm(x / 60, y / 60, 3) - 0.5); v = Math.min(v, u); }
    if (a > HW) { const R = 430 + 420 * (fbm(y / 520 + sd, sd + 3.3, 3) * 2 - 0.75), t = clamp01((a - HW) / 420), m = Math.abs(fbm(x / 330 + sd, y / 330, 5) * 2 - 1);
      const w = v + t * (240 * (0.42 - m) * 1.7 + 150 * (fbm(x / 140, y / 140 + sd, 4) - 0.5)); v = w < R ? w : R + (w - R) * 0.18; }
    if (y > 3000) v += sm(3000, 4600, y) * 620 * (0.5 + 0.8 * fbm(x / 420 + 8, y / 700, 4));
    return base(y) + v;
  }
  /* 逐列（由近到遠）投影：每一列取樣高度、算法線與陰影，再把螢幕直行往上補滿 */
  function* terrain(U) {
    const sc = 1.25, NW = 1200, NH = 675, NK = 760, m = document.createElement('canvas'); m.width = NW; m.height = NH; const g = m.getContext('2d'), im = g.createImageData(NW, NH), d = im.data;
    const top = new Float32Array(NW).fill(NH), pr = new Float32Array(NW * 3), ps = new Float32Array(NW).fill(NH + 400); let Z0 = new Float32Array(NW), Z1 = new Float32Array(NW), rowZ = (k, Z) => { const y = yk(k), s = (y + F) / F / sc; for (let i = 0; i < NW; i++) Z[i] = height((i - NW / 2) * s, y, U); };
    const yk = k => F * Math.pow((FAR + F) / F, k / NK) - F; rowZ(0, Z0);
    for (let k = 0; k < NK; k++, yield) { rowZ(k + 1, Z1); const y = yk(k), dy = yk(k + 1) - y, dx = (y + F) / F / sc; let sh = -1e9;
      const hz = 0.62 * (1 - Math.exp(-y / 3600));
      for (let i = 0; i < NW; i++) { const z = Z0[i], x = (i - NW / 2) * dx, X = x - cx(y), a = Math.abs(X), zx = (Z0[Math.min(NW - 1, i + 1)] - Z0[Math.max(0, i - 1)]) / (2 * dx), zy = (Z1[i] - z) / dy;
        sh = Math.max(z, sh - dx * 0.95); const inv = 1 / Math.sqrt(1 + zx * zx + zy * zy), D = Math.max(0, (0.55 * zx + 0.42 * zy + 0.72) * inv) * (1 - 0.55 * clamp01((sh - z) / 26));   /* 光從左前上方來 */
        const zr = z - base(y), n = fbm(x / 38 + 5, (y + z) / 38, 3), n5 = n2(x / 7, (y + z * 1.7) / 7);
        let r = 134 + 40 * (n - 0.5) * 2 + 20 * n5, gg = r * 0.94, b = r * 0.88; const st = n2(z / 13 + n * 3, x / 300); r *= 0.82 + 0.3 * st; gg *= 0.82 + 0.3 * st; b *= 0.84 + 0.28 * st;
        if (U && a < HW) { const q = sm(1, 0.9, a / HW), fl = sm(0.72, 0.6, a / HW); r = lerp(r, 160 + 22 * n5, q * 0.7); gg = lerp(gg, 163 + 22 * n5, q * 0.7); b = lerp(b, 166 + 22 * n5, q * 0.7); const t = clamp01((n - 0.42) * 6) * fl; r = lerp(r, 142 + 40 * n5, t); gg = lerp(gg, 124 + 38 * n5, t); b = lerp(b, 98 + 34 * n5, t); }
        else { const gr = clamp01((n - 0.36) * 6) * sm(1.15, 0.7, inv < 0.55 ? 1.2 : a / 330) * (U && a < HW ? 0 : 1) * (a < HW * 1.02 ? 1 : 0.9); r = lerp(r, 92 + 34 * n5, gr); gg = lerp(gg, 118 + 36 * n5, gr); b = lerp(b, 66 + 24 * n5, gr); }
        const sn = Math.max(clamp01(((zr - 300) / 150 + (n - 0.5) * 2.4 + (inv - 0.62) * 2.2) * 2.2) * sm(HW, HW + 60, a), clamp01((y - 2300) / 500 + (n - 0.5))); r = lerp(r, 240, sn); gg = lerp(gg, 246, sn); b = lerp(b, 252, sn);
        const rv = X - (U ? 60 * Math.sin(y / 170) : 6 * Math.sin(y / 60)), wt = y > 2500 ? 0 : clamp01(((U ? 13 : 9) - Math.abs(rv)) / 3); let li = 0.36 + 0.82 * D; if (wt) { r = lerp(r, 120, wt); gg = lerp(gg, 178, wt); b = lerp(b, 200, wt); li = lerp(li, 0.85 + 0.2 * n5, wt); }
        r *= li; gg *= li; b *= li * 1.03 + 0.03; r = lerp(r, 176, hz); gg = lerp(gg, 204, hz); b = lerp(b, 222, hz);
        const s = Math.fround((HZ - F * (z - HC) / (y + F)) * sc), t = top[i]; if (s < t) { const y0 = Math.max(0, Math.ceil(s)), p0 = ps[i], e = i * 3; for (let j = Math.min(NH, Math.ceil(t)) - 1; j >= y0; j--) { const f = k ? clamp01((p0 - j) / Math.max(1e-3, p0 - s)) : 1, q = (j * NW + i) * 4; d[q] = lerp(pr[e], r, f); d[q + 1] = lerp(pr[e + 1], gg, f); d[q + 2] = lerp(pr[e + 2], b, f); d[q + 3] = 255; } top[i] = s; }
        ps[i] = s; pr[i * 3] = r; pr[i * 3 + 1] = gg; pr[i * 3 + 2] = b; }
      const q = Z0; Z0 = Z1; Z1 = q; }
    g.putImageData(im, 0, 0); return { m, x: 0, y: 0, w: W, h: H, sc };
  }
  GEN.tV = () => terrain(0); GEN.tU = () => terrain(1);
  const sky = () => get('sky', () => relief({ x: 0, y: 0, w: W, h: 330, sc: 0.8 }, (x, y, o) => { o.h = 0; }, (x, y, o) => { const v = clamp01(y / 230), c = clamp01((fbm(x / 170, y / 44 + 3, 5) - 0.5) * 5) * 0.8; o.r = lerp(lerp(58, 190, v), 255, c); o.g = lerp(lerp(124, 220, v), 255, c); o.b = lerp(lerp(172, 232, v), 255, c); }, { amb: [0.4, 0.4, 0.4], dif: [0.94, 0.94, 0.94] }));

  /* ═══ 冰面：每格即時投影。先備好每個取樣點的谷底高度 ═══ */
  const NK = 300, YK = i => F * Math.pow(4600 / F, i / NK) - F;
  function* bedG(U) { const Z = new Float32Array(NK * W); for (let k = 0; k < NK; k++, yield) { const y = YK(k), s = (y + F) / F; for (let i = 0; i < W; i++) Z[k * W + i] = height((i - 480) * s, y, U); } return Z; }
  GEN.bV = () => bedG(0); GEN.bU = () => bedG(1);
  /* 冰面花紋（已打光）：橫 -320..320、縱向沿流動方向；冰裂隙、雪、冰磧條帶 */
  const TL = 4600, iceRow = (X, s, q, o) => { const a = Math.abs(X), bow = s + 60 * (X / 300) * (X / 300) , w = 26 * (fbm(X / 80, s / 80, 3) - 0.5);
    const zone = clamp01((fbm(X / 260 + 9, s / 210, 2) - 0.42) * 6), cr = Math.abs((((bow + w * 2.2) / 46) % 1 + 1) % 1 - 0.5) * 46, gate = clamp01((n2(X / 62 + 40, Math.floor((bow + w * 2.2) / 46) * 7.7) - 0.36) * 7) * zone;
    const cw = 4.2 * gate; o.c = cw > 0.3 ? clamp01((cw - cr) / 1.6 + 0.3) * clamp01(cw) : 0;
    o.d = clamp01(1 - Math.abs(X + 74 + 16 * (fbm(s / 240, 2.2, 3) - 0.5)) / 13 + (n2(X / 5, s / 5) - 0.5) * 1.3) * 0.85; o.d = Math.max(o.d, clamp01((a - 236 + 60 * (n2(X / 9, s / 9) - 0.5)) / 40) * 0.8);
    o.h = 24 * fbm(X / 58, s / 58, q > 1.5 ? 3 : 4) + 2.5 * n2(X / 9, s / 9) - 6 * o.c; };
  function* iceTex(q, len) { const nw = Math.round(640 / q), nh = Math.round(len / q), T = new Uint8Array(nw * nh * 3), o = { c: 0, d: 0, h: 0 }; let P = new Float32Array(nw), Q = new Float32Array(nw), cc = new Float32Array(nw), dd = new Float32Array(nw);
    for (let j = 0; j < nh; j++, yield) { for (let i = 0; i < nw; i++) { iceRow(i * q - 320, j * q, q, o); Q[i] = o.h; cc[i] = o.c; dd[i] = o.d; }
      for (let i = 0; i < nw; i++) { const zx = (Q[i] - Q[Math.max(0, i - 1)]) / q, zy = j ? (Q[i] - P[i]) / q : 0, D = clamp01((0.6 * zx + 0.4 * zy + 0.72) / Math.sqrt(1 + zx * zx + zy * zy)), t = (j * nw + i) * 3, l = 0.42 + 0.70 * D, n = Q[i] / 30;
        let r = lerp(196, 246, n), g = lerp(222, 250, n), b = lerp(238, 254, n); r = lerp(r, 104, dd[i]); g = lerp(g, 96, dd[i]); b = lerp(b, 88, dd[i]); r = lerp(r, 34, cc[i] * 0.85); g = lerp(g, 106, cc[i] * 0.85); b = lerp(b, 150, cc[i] * 0.85);
        T[t] = Math.min(255, r * l); T[t + 1] = Math.min(255, g * l); T[t + 2] = Math.min(255, b * l * 1.03); } const z = P; P = Q; Q = z; }
    /* 遠處一個像素涵蓋很長的冰面：沿流動方向先平均成幾級，遠處才不會閃爍 */
    const M = [{ T, nw, nh, q, qs: q }]; for (let e = 0; e < 4; e++, yield) { const a = M[e], h = a.nh >> 1, V = new Uint8Array(nw * h * 3); for (let j = 0; j < h; j++) for (let i = 0, p = j * nw * 6, g = j * nw * 3; i < nw * 3; i++) V[g + i] = (a.T[p + i] + a.T[p + nw * 3 + i]) >> 1; M.push({ T: V, nw, nh: h, q, qs: a.qs * 2 }); }
    return M; }
  GEN.i1 = () => iceTex(1, 1500); GEN.i2 = () => iceTex(2.5, TL);
  const vel = X => { const p = Math.min(1, Math.abs(X) / HW); return 1 - 0.8 * p * p * Math.sqrt(p); };           /* 流速比：中央 1、兩側 0.2 */
  const thick = (y, yf) => Math.sqrt(clamp01((y - yf) / 720)), crown = X => 14 * (1 - (X / HW) * (X / HW));
  const surf = (X, y, yf) => { const t = thick(y, yf); return base(y) - 14 * (1 - t) + (TH - 0 + crown(X)) * t; };
  let IM = null;
  /* yf＝冰舌末端的 y；dis＝中央已移動的距離 */
  function ice(c, U, yf, dis) {
    if (yf > 3800) return; const Z = big(U ? 'bU' : 'bV'), A = big('i1'), B = big('i2'); if (!IM) { const [m, g] = cvs(W, H, 1); IM = { m, g, im: g.createImageData(W, H), top: new Float32Array(W), col: new Float32Array(W * 3), ok: new Uint8Array(W) }; }
    const { im, top, col, ok } = IM, d = im.data; d.fill(0); top.fill(H + 60); ok.fill(0);
    for (let k = 0; k < NK; k++) { const y = YK(k), s = (y + F) / F, t = thick(y, yf), c0 = cx(y), bs = base(y), q = F / (y + F), S0 = y + dis < 1490 && y < 700 ? A : B, fp = (y + F) * (y + F) / 117000 * 0.75, T = S0[Math.max(0, Math.min(4, Math.round(Math.log2(fp / S0[0].q))))], tt = T.T, nw = T.nw, sl = t > 0 && t < 1 ? 100 / (720 * t) : 0, li = 1 - 0.55 * clamp01(sl * 1.3), hz = 0.55 * (1 - Math.exp(-y / 3600)), k0 = k * W;
      for (let i = 0; i < W; i++) { const bed = Z[k0 + i], X = (i - 480) * s - c0; let z = bed, on = 0; if (t > 0 && X > -318 && X < 318) { const v = bs - 14 * (1 - t) + (TH + 14 - 14 * (X / HW) * (X / HW)) * t; if (v > bed) { z = v; on = 1; } }
        const sy = Math.fround(HZ - (z - HC) * q); if (sy >= top[i] && k) { ok[i] = 0; continue; }
        if (on) { const u = (X + 320) / T.q, w = (y + dis * vel(X)) / T.qs, ui = Math.min(nw - 2, u | 0), wi = Math.min(T.nh - 2, w | 0), fu = u - ui, fw = w - wi, p = (wi * nw + ui) * 3, p2 = p + nw * 3, e = i * 3;
          const b0 = (1 - fu) * (1 - fw), b1 = fu * (1 - fw), b2 = (1 - fu) * fw, b3 = fu * fw, dt = clamp01(1 - (z - bed) / 26) * 0.5;
          let r = (tt[p] * b0 + tt[p + 3] * b1 + tt[p2] * b2 + tt[p2 + 3] * b3) * li, g = (tt[p + 1] * b0 + tt[p + 4] * b1 + tt[p2 + 1] * b2 + tt[p2 + 4] * b3) * (li * 0.9 + 0.1), b = (tt[p + 2] * b0 + tt[p + 5] * b1 + tt[p2 + 2] * b2 + tt[p2 + 5] * b3) * (li * 0.8 + 0.2);
          r = lerp(lerp(r, 96, dt), 182, hz); g = lerp(lerp(g, 88, dt), 208, hz); b = lerp(lerp(b, 80, dt), 226, hz);
          const y1 = Math.min(H, Math.ceil(top[i])), y0 = Math.max(0, Math.ceil(sy)), n = y1 - y0, al = clamp01((z - bed) / 5) * 255; for (let j = y0; j < y1; j++) { const f = ok[i] ? (y1 - j) / n : 1, h = (j * W + i) * 4; d[h] = lerp(col[e], r, f); d[h + 1] = lerp(col[e + 1], g, f); d[h + 2] = lerp(col[e + 2], b, f); d[h + 3] = al; }
          col[e] = r; col[e + 1] = g; col[e + 2] = b; ok[i] = 1; } else ok[i] = 0;
        top[i] = sy; } }
    IM.g.putImageData(im, 0, 0); c.drawImage(IM.m, 0, 0);
  }

  /* ═══ 前方剖面（y=0） ═══ */
  const prof = e => get('pf' + e, () => { const a = []; for (let x = 0; x <= W; x += 3) a.push(500 - height(x - 480, 0, e)); return a; });
  const bedY = e => { const A = prof(0), B = prof(1); return A.map((v, i) => [i * 3, lerp(v, B[i], e)]); };
  const at = (P, x) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(x / 3))); return lerp(P[i][1], P[i + 1][1], x / 3 - i); };
  GEN.rockF = () => reliefG({ x: 0, y: 60, w: W, h: 480, sc: 1.25 }, (x, y, o) => { const wx = x + 26 * (fbm(x / 60, y / 60, 3) - 0.5), wy = y + 0.16 * x + 30 * (fbm(x / 70 + 7, y / 70, 3) - 0.5); vor(wx / 92, wy / 56); const j = clamp01(1 - (F2 - F1) * 13); o.h = 15 * fbm(x / 26, y / 26, 5) + 22 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 5) - 0.5)) - 4 * j; o.k = (1 - 0.3 * j) * 0.82; },
    (x, y, o) => { const k = o.k, b = n2((y + 0.16 * x) / 24 + 2 * fbm(x / 120, y / 120, 2), 4.4); vor(x / 2.6, y / 2.6); set(o, pick(GR, FI), 0.72 + 0.16 * b); o.r *= 0.98; o.b *= 0.96; o.k = k; });
  GEN.iceF = () => reliefG({ x: 170, y: 270, w: 620, h: 262, sc: 1.25 }, (x, y, o) => { const b = y + 0.0011 * (x - 480) * (x - 480); vor(x / 58 + fbm(x / 60, y / 60, 2), b / 40); o.h = 9 * fbm(x / 60, b / 9, 4) + 8 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 9) - 0.5)) * 2; },
    (x, y, o) => { const b = y + 0.0011 * (x - 480) * (x - 480), v = clamp01((y - 280) / 230), s = n2(b / 11, x / 260) * 0.6 + n2(b / 4, x / 90) * 0.4, w = clamp01((n2(x / 26, b / 7) - 0.72) * 5) * 0.5; o.r = lerp(lerp(206, 92, v) * (0.86 + 0.22 * s), 236, w); o.g = lerp(lerp(234, 166, v) * (0.9 + 0.15 * s), 246, w); o.b = lerp(lerp(246, 204, v) * (0.93 + 0.1 * s), 252, w); });
  /* 嵌在冰底與兩側的石頭：沿著谷底曲線、往冰裡縮一點 */
  const EMB = Array.from({ length: 64 }, (_, i) => ({ f: 0.045 + 0.91 * (i + 0.5 + 0.6 * (hash(i) - 0.5)) / 64, r: 4 + 11 * Math.pow(hash(i + 60), 2), q: 0.2 + 1.3 * Math.pow(hash(i + 33), 2.2), k: ['gn', 'gr', 'mu'][i % 3], i }));
  function section(c, e, yf, wob) {
    const P = bedY(e), t = thick(0, yf); c.save(); path(c, P.concat([[W, H], [0, H]]), true); c.clip(); put(c, big('rockF')); c.lineJoin = 'round'; path(c, P); c.strokeStyle = 'rgba(30,24,20,0.55)'; c.lineWidth = 15; c.stroke(); c.strokeStyle = 'rgba(236,226,208,0.75)'; c.lineWidth = 4; c.stroke(); c.restore();
    if (t <= 0.02) return; const up = x => 500 - surf(x - 480, 0, yf), T = P.filter(p => up(p[0]) < p[1]); if (T.length < 3) return;
    c.save(); path(c, T.map(p => [p[0], up(p[0])]).concat(T.slice().reverse()), true); c.clip(); put(c, big('iceF'));
    c.lineJoin = 'round'; path(c, T); c.strokeStyle = 'rgba(78,66,54,0.062)'; for (let w = 58; w > 4; w -= 4) { c.lineWidth = w; c.stroke(); }
    const V = P.filter(p => p[0] >= 480 - HW && p[0] <= 480 + HW), A = [0]; for (let i = 1; i < V.length; i++) A.push(A[i - 1] + Math.hypot(3, V[i][1] - V[i - 1][1]));   /* 沿谷壁弧長均勻分布，陡壁上也有石頭 */
    let j = 0; EMB.forEach(s => { const g = s.f * A[A.length - 1]; while (j < A.length - 2 && A[j + 1] < g) j++; const x = lerp(V[j][0], V[j + 1][0], clamp01((g - A[j]) / (A[j + 1] - A[j]))), y = at(P, x), sl = (at(P, x + 6) - at(P, x - 6)) / 12, n = Math.hypot(1, sl), r = s.r, o = r * (0.55 + s.q); rock(c, s.k, s.i, x + sl / n * o, y - o / n, r, s.i + 0.12 * wob * Math.sin(wob * 9 + s.i), 0, 0); });
    path(c, T.map(p => [p[0], up(p[0])])); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 5; c.stroke(); c.restore();
  }
  const dash = (c, P, col, w, d) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; path(c, P); c.setLineDash(d || []); c.strokeStyle = 'rgba(13,32,26,0.8)'; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); };
  const inV = e => bedY(e).filter(p => p[0] >= 480 - HW - 6 && p[0] <= 480 + HW + 6);

  /* ═══ 1 冰川往下移動 ═══ */
  const Y0 = 470, MK = [-246, -190, -128, -64, 0, 64, 128, 190, 246], onIce = (X, y) => [SX(X + cx(y), y), SY(surf(X, y, -720) , y)], T1 = 5.1;
  function s1(c, u, tx) {
    const yf = lerp(3000, -720, ease((u - 1.6) / 3.1)), dis = 76 * u; put(c, sky()); put(c, big('tV')); if (u > 1.6) ice(c, 0, yf, dis); section(c, 0, yf, 0);
    const a = sm(4.7, T1, u); if (a > 0) { const run = 76 * Math.max(0, u - T1); c.save(); c.globalAlpha = a; const L0 = [], L1 = [], pt = X => onIce(X, Y0 - run * vel(X)); for (let X = -256; X <= 256; X += 8) { L0.push(onIce(X, Y0)); L1.push(pt(X)); }
      if (tx) { dash(c, L0, C.white, 3, [9, 9]); dash(c, L1, C.yellow, 4); }
      MK.forEach((X, i) => { const p = pt(X), k = F / (Y0 - run * vel(X) + F); rock(c, i % 2 ? 'mu' : 'gn', i, p[0], p[1] - 5 * k, 15 * k, i); }); c.restore();
      if (tx) { const b = sm(6.0, 6.5, u); if (b > 0) { c.save(); c.globalAlpha = b; [0, -1, 1].forEach(q => { const X = q * 232, p = pt(X), l = q ? 13 : 46; if (!q) arr(c, p[0], p[1] + 15, p[0], p[1] + 15 + l, C.yellow); else { W5.arrow(c, p[0], p[1] + 12, p[0] + q * 5, p[1] + 40, 'rgba(13,32,26,0.85)', 10, 22); W5.arrow(c, p[0], p[1] + 12, p[0] + q * 5, p[1] + 37, C.coral, 5, 15); }; }); c.restore(); } } }
    if (!tx) return;
    const v = Math.min(sm(0.2, 0.6, u), 1 - sm(3.0, 3.4, u)); if (v > 0) { c.save(); c.globalAlpha = v; dash(c, inV(0), C.yellow, 5); c.restore(); Tx(c, L_('V 形谷', 'V-shaped valley'), 480, 262, C.yellow, 40, 'center', 400, v); }
    const g = sm(4.4, 4.8, u); Tx(c, L_('冰川', 'Glacier'), 480, 404, C.white, 38, 'center', 300, g);
    const b = sm(6.0, 6.5, u); Tx(c, L_('中央快', 'Fast'), 480, 344, C.yellow, 32, 'center', 200, b); Tx(c, L_('慢', 'Slow'), 168, 284, C.coral, 32, 'center', 140, b); Tx(c, L_('慢', 'Slow'), 792, 284, C.coral, 32, 'center', 140, b);
    const s = u < 1.8 ? L_('高山上，原本是 V 形谷', 'High mountains: a V-shaped valley') : u < T1 ? L_('厚厚的冰，靠重力慢慢往下流', 'Gravity pulls the thick ice downhill') : L_('一排石頭被冰帶著走：中央比兩側快', 'A row of stones: the middle moves faster');
    head(c, '冰川往下移動', 'Ice creeps downhill', s);
  }

  /* ═══ 2 挾著石頭刮磨 ═══ */
  const PX = 594, PY = 16, PW = 352, PH = 236;
  GEN.pIce = () => reliefG({ x: 0, y: 0, w: 900, h: 240, sc: 1.25 }, (x, y, o) => { vor(x / 74 + fbm(x / 50, y / 50, 2), y / 40); o.h = 9 * fbm(x / 90, (y + 0.05 * x) / 9, 4) + 14 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 9) - 0.5)); }, (x, y, o) => { const v = clamp01(y / 200), s = n2((y + 8 * n2(x / 90, 1)) / 8, x / 200), d = clamp01((n2(x / 6, y / 5) - 0.5 + (y - 150) / 130) * 1.3) * 0.5; o.r = lerp(lerp(206, 118, v) * (0.88 + 0.18 * s), 96, d); o.g = lerp(lerp(232, 180, v) * (0.92 + 0.12 * s), 86, d); o.b = lerp(lerp(246, 210, v), 76, d); });
  GEN.pBed = () => reliefG({ x: 0, y: 140, w: PW, h: 110, sc: 1.5 }, (x, y, o) => { const z = 1 + (y - 140) / 90; o.h = 12 * fbm(x / 24 / z, y / 12 / z, 5); o.by = -0.3; }, (x, y, o) => { vor(x / 3, y / 2.4); set(o, pick(GN, FI), 1.35); });
  const DR = Array.from({ length: 13 }, (_, i) => ({ x: 60 + i * 66 + 24 * hash(i), y: [168, 204, 184, 198, 175, 206, 190][i % 7], r: [15, 24, 12, 19, 10, 27, 14][i % 7], k: ['gr', 'mu', 'gn'][i % 3], i }));
  function panel(c, u, a) {
    const v = 38, mv = v * u; c.save(); c.globalAlpha = a; c.save(); W5.rr(c, PX, PY, PW, PH, 16); c.clip(); c.translate(PX, PY); put(c, big('pBed'));
    /* 擦痕：石頭走過的地方留下 */
    c.lineCap = 'butt'; DR.forEach(s => { const x = s.x - mv, x0 = Math.min(PW + 40, s.x); if (x > PW + 30) return; const w = s.r * 0.36, y = s.y + s.r * 0.72; [[0, 'rgba(38,40,42,0.75)', w], [w * 0.62, 'rgba(236,238,236,0.75)', w * 0.35]].forEach(([o, col, l]) => { c.strokeStyle = col; c.lineWidth = l; path(c, [[Math.max(-20, x), y + o], [x0, y + o]]); c.stroke(); }); });
    const I = big('pIce'); c.save(); c.beginPath(); c.rect(0, 0, PW, 152); c.clip(); c.drawImage(I.m, -mv, 0, I.w, I.h); c.restore(); c.save(); c.globalAlpha = a * 0.34; c.beginPath(); c.rect(0, 152, PW, PH - 152); c.clip(); c.drawImage(I.m, -mv, 0, I.w, I.h); c.restore();
    for (let i = 0; i < 26; i++) { const x = ((hash(i) * 460 + i * 7 - mv) % 460 + 460) % 460 - 40, y = 60 + 100 * Math.pow(hash(i + 9), 0.6); rock(c, ['gr', 'mu', 'gn'][i % 3], i, x, y, 3 + 6 * hash(i + 77), i, 0, 0); }
    DR.forEach(s => { const x = s.x - mv; if (x > PW + 40 || x < -40) return; rock(c, s.k, s.i, x, s.y, s.r, s.i); for (let j = 0; j < 9; j++) { const f = (u * 1.7 + hash(s.i * 9 + j)) % 1; c.fillStyle = 'rgba(244,240,228,' + (0.85 * (1 - f)).toFixed(2) + ')'; c.beginPath(); c.arc(x + s.r * 0.5 + f * 34, s.y + s.r * 0.75 - 9 * Math.sin(f * 3.1) * hash(j + s.i), 1.2 + 1.8 * hash(j), 0, TAU); c.fill(); } });
    c.restore(); W5.rr(c, PX, PY, PW, PH, 16); c.strokeStyle = C.yellow; c.lineWidth = 4; c.stroke(); c.restore();
  }
  const ero = u => ease((u - 1.6) / 6);
  function s2(c, u, tx) {
    const e = ero(u); put(c, sky()); put(c, big('tV')); ice(c, 0, -720, 20 * u); section(c, e, -720, u > 1.6 && u < 7.6 ? u : 0);
    /* 磨下來的石粉 */
    const P = bedY(e), on = Math.min(sm(1.4, 1.9, u), 1 - sm(7.4, 7.9, u)); if (on > 0) for (let i = 0; i < 90; i++) { const f = (u * 1.3 + hash(i + 5)) % 1, x = 480 + (hash(i) * 2 - 1) * 262, y = at(P, x); c.fillStyle = 'rgba(248,238,214,' + (0.9 * on * (1 - f)).toFixed(2) + ')'; c.beginPath(); c.arc(x + (hash(i + 40) - 0.5) * 22 * f, y - 2 - 11 * f, 1.3 + 1.7 * hash(i + 80), 0, TAU); c.fill(); }
    const a = sm(0.4, 0.9, u); 
    if (a > 0) { if (tx) { c.save(); c.globalAlpha = a; let wx = 480; while (wx < 756 && at(P, wx) > 366) wx += 3; const q = [wx - 6, 366]; [['rgba(13,32,26,0.8)', 7], [C.yellow, 3]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; path(c, [[770, PY + PH], [q[0] + (770 - q[0]) * 0.155, q[1] - (q[1] - PY - PH) * 0.155]]); c.stroke(); c.beginPath(); c.arc(q[0], q[1], 17, 0, TAU); c.stroke(); }); c.restore(); } panel(c, u, a); }
    if (!tx) return;
    const v = sm(1.6, 2.2, u); if (v > 0) { c.save(); c.globalAlpha = v; dash(c, inV(0), C.white, 3, [10, 10]); c.restore(); }
    const b = Math.min(sm(1.8, 2.3, u), 1 - sm(7.8, 8.3, u)); if (b > 0) { c.save(); c.globalAlpha = b; const w = 5 * Math.sin(u * 5); [[-1, 0], [1, 0], [0, 1]].forEach(([q, z]) => { if (z) { const y = at(P, 480); arr(c, 480, y - 74 + w * 0.6, 480, y - 26 + w * 0.6, C.coral); } else { const y0 = 432; let x = 480; while (Math.abs(x - 480) < 280 && at(P, x) > y0) x += q * 3; arr(c, x - q * 78 + q * w, y0, x - q * 26 + q * w, y0, C.coral); } }); c.restore(); }
    Tx(c, L_('冰川', 'Glacier'), 480, 350, C.white, 38, 'center', 300);
    Tx(c, L_('放大看：石頭磨岩石', 'Close-up: rock on rock'), PX + PW / 2, PY + 28, C.yellow, 28, 'center', PW - 30, a);
    const s = u < 1.8 ? L_('冰的底部和兩側夾著許多石頭', 'Rocks are frozen into base and sides') : u < 7.4 ? L_('石頭像砂紙，磨刮谷底和谷壁', 'They grind the rock like sandpaper') : L_('山谷被磨得又寬又深', 'The valley is ground wider and deeper');
    head(c, '挾著石頭刮磨', 'Rocks scrape the valley', s);
  }

  /* ═══ 3 冰融化：U 形谷 ═══ */
  function s3(c, u, tx) {
    const yf = lerp(-720, 2100, Math.pow(clamp01((u - 0.5) / 5.2), 1.25)); put(c, sky()); put(c, big('tU')); ice(c, 1, yf, 190 + 8 * u); section(c, 1, yf, 0); if (!tx) return;
    const a = sm(5.0, 5.6, u); if (a > 0) { c.save(); c.globalAlpha = a; dash(c, inV(1), C.yellow, 7); c.restore(); Tx(c, L_('U 形谷', 'U-shaped valley'), 480, 250, C.yellow, 44, 'center', 420, a); }
    const v = sm(6.0, 6.5, u); if (v > 0) { c.save(); c.globalAlpha = v; dash(c, inV(0), C.white, 4, [12, 11]); c.restore(); Tx(c, L_('虛線：原本的 V 形谷', 'Dashed: the old V-valley'), 480, 306, C.white, 28, 'center', 400, v); }
    const w = sm(6.9, 7.4, u); if (w > 0) { c.save(); c.globalAlpha = w; arr(c, 122, 398, 208, 372, C.teal); arr(c, 838, 398, 752, 372, C.teal); arr(c, 480, 420, 480, 484, C.teal); c.restore(); }
    Tx(c, L_('谷壁陡直', 'Steep walls'), 104, 428, C.teal, 32, 'center', 180, w); Tx(c, L_('谷壁陡直', 'Steep walls'), 856, 428, C.teal, 32, 'center', 180, w); Tx(c, L_('谷底寬又平', 'Wide, flat floor'), 480, 396, C.teal, 32, 'center', 300, w);
    head(c, '冰融化：U 形谷', 'Ice melts: U-valley', u < 5 ? L_('氣候變暖，冰慢慢融化、後退', 'The climate warms: ice melts back') : L_('露出被冰川磨寬的山谷', 'The widened valley is revealed'));
  }

  /* ═══ 4 大小混雜的堆積 ═══ */
  const G0 = 420, till = x => G0 - 12 - 34 * Math.exp(-Math.pow((x - 640) / 170, 2)) - 26 * Math.exp(-Math.pow((x - 330) / 120, 2)) - 14 * (n2(x / 38, 3) - 0.5), XE = u => lerp(1040, 170, clamp01((u - 0.3) / 5.6)), uE = xe => 0.3 + 5.6 * (1040 - xe) / 870, iceH = (x, xe) => 300 * Math.pow(clamp01((xe - x) / 640), 0.5);
  GEN.wall = () => { const X = [], X1 = []; for (let i = 0; i <= W; i++) { X.push(150 - 120 * (fbm(i / 210 + 3, 6.1, 5) * 2 - 0.7)); X1.push(330 - 60 * (fbm(i / 160 + 30, 2.1, 4) * 2 - 0.8)); }
    return reliefG({ x: 0, y: 0, w: W, h: 440, sc: 1.25 }, (x, y, o) => { const i = Math.min(W, x | 0); if (y < X[i]) { o.a = 0; return; } o.a = clamp01((y - X[i]) * 1.2); const n = fbm(x / 60 + y / 160, y / 130, 5); o.h = y < X1[i] ? 52 * n : 26 * fbm(x / 40, y / 22, 5); o.by = -0.15; },
      (x, y, o) => { const i = Math.min(W, x | 0), d = y - X[i], n = fbm(x / 30, y / 22, 4), wl = y < X1[i], s = wl ? clamp01((n - 0.42 - (d - 60) / 300) * 6) : 0, t = 0.8 + 0.34 * n2(y / 15 + n * 3, x / 200); let r = (wl ? 128 : 134) * t, g = (wl ? 128 : 126) * t, b = (wl ? 130 : 108) * t; const f = 0.34 - 0.2 * clamp01((y - 200) / 220); o.r = lerp(lerp(r, 240, s), 176, f); o.g = lerp(lerp(g, 246, s), 204, f); o.b = lerp(lerp(b, 250, s), 220, f); }); };
  GEN.gIce = () => reliefG({ x: 0, y: 100, w: W, h: 340, sc: 1.25 }, (x, y, o) => { const b = y - 0.16 * x; vor(x / 70 + fbm(x / 60, y / 60, 2), b / 46); o.h = 11 * fbm(x / 90, b / 10, 4) + 20 * (FX * (FI - 0.5) + FY * (lat(FI * 999 | 0, 9) - 0.5)); o.k = 1 - 0.14 * clamp01(1 - (F2 - F1) * 14); },
    (x, y, o) => { const k = o.k, b = y - 0.16 * x + 14 * fbm(x / 80, y / 80, 2), v = clamp01((y - 150) / 290), s = n2(b / 9, x / 240), d = clamp01((n2(b / 13, x / 170) - 0.6 + v * 0.34) * 3.4) * (0.45 + 0.4 * n2(x / 4, y / 4)); o.r = lerp(lerp(214, 120, v) * (0.88 + 0.18 * s), 104, d); o.g = lerp(lerp(236, 184, v) * (0.92 + 0.12 * s), 92, d); o.b = lerp(lerp(248, 212, v), 78, d); o.k = k; });
  GEN.gRock = () => reliefG({ x: 0, y: 396, w: W, h: 144, sc: 1.25 }, (x, y, o) => { o.h = 12 * fbm(x / 70, y / 9, 5); o.by = -0.2; }, (x, y, o) => { vor(x / 3, y / 2.6); set(o, pick(GN, FI), 1.05); });
  /* 冰磧：泥、沙作底，大大小小有稜角的石頭亂放，沒有分層 */
  GEN.mud = () => reliefG({ x: 0, y: 330, w: W, h: 210, sc: 1.25 }, (x, y, o) => { o.h = 10 * fbm(x / 16, y / 13, 5); }, (x, y, o) => { const n = fbm(x / 34, y / 26, 3), p = n2(x / 1.6, y / 1.6); set(o, pick(p > 0.74 ? SA : MD, n2(x / 2, y / 2 + 50) * 0.99), 0.8 + 0.4 * n); });
  const BIG = [[92, 486, 30, 'gn'], [214, 500, 21, 'gr'], [318, 462, 44, 'gr'], [440, 506, 26, 'gn'], [526, 452, 19, 'mu'], [640, 484, 47, 'gn'], [752, 452, 24, 'gr'], [836, 500, 34, 'mu'], [922, 462, 22, 'gn']];
  const tillImg = () => get('till', () => { const [m, g] = cvs(W, 210, 1.25), M = big('mud'); g.translate(0, -330); put(g, M);
    const S = []; for (let i = 0; i < 620; i++) S.push([hash(i + 11) * W, 350 + 190 * hash(i + 511), 1.8 + 13 * Math.pow(hash(i + 911), 4.2), ['gr', 'gn', 'mu', 'sa'][i % 4], i]); BIG.forEach((b, i) => S.push([b[0], b[1], b[2], b[3], i + 2])); [[470, 474, 10], [452, 470, 8], [487, 478, 7.5], [463, 487, 7], [480, 463, 6.5]].forEach((q, i) => S.push([q[0], q[1], q[2], ['gr', 'gn', 'mu'][i % 3], i])); for (let i = S.length - 1; i >= 0; i--) if (Math.hypot(S[i][0] - 572, S[i][1] - 474) < 24 + S[i][2]) S.splice(i, 1); S.sort((a, b) => a[2] - b[2]); S.forEach(s => rock(g, s[3], s[4], s[0], s[1], s[2], s[4] * 1.7)); return { m, x: 0, y: 330, w: W, h: 210, sc: 1.25 }; });
  const LOAD = Array.from({ length: 130 }, (_, i) => { const x = 60 + 880 * hash(i * 3 + 1), big_ = i < 13, r = big_ ? 17 + 23 * hash(i + 21) : 2.2 + 8 * Math.pow(hash(i + 21), 2), X = big_ ? 120 + 66 * i + 20 * hash(i) : x, h = 14 + (big_ ? 96 : 150) * hash(i + 300), t = uE(X + 640 * Math.pow((h - r * 0.2) / 300, 2)); return { x: X, h, r, t, k: ['gr', 'gn', 'mu', 'gr', 'sa'][i % 5], i, e: X + 10 + 26 * hash(i + 8) }; }).sort((a, b) => a.r - b.r);
  function s4(c, u, tx) {
    const xe = XE(u), top = x => G0 + 6 - iceH(x, xe); put(c, sky()); put(c, big('wall')); put(c, big('gRock'));
    /* 冰退到哪裡，岩屑就堆到哪裡 */
    const g = x => ease((x - xe + 90) / 150), TP = []; for (let x = 0; x <= W; x += 6) TP.push([x, lerp(G0 + 7, till(x), g(x))]);
    c.save(); path(c, TP.concat([[W, H], [0, H]]), true); c.clip(); path(c, [[W, 300], [Math.max(-20, xe - 90), 300]].concat(TP.filter(q => q[0] > xe - 90).map(q => [q[0], lerp(q[1], 552, ease((q[0] - xe + 90) / 230)) + 9 * (n2(q[0] / 13, 5) - 0.5)])).concat([[W, 552]]), true); c.clip(); put(c, tillImg()); path(c, TP); c.strokeStyle = 'rgba(240,220,186,0.35)'; c.lineWidth = 5; c.stroke(); c.restore();
    const fallen = [], held = []; LOAD.forEach(s => (u >= s.t ? fallen : held).push(s));
    if (xe > 4) { const P = [[-4, top(-4)]]; for (let x = 0; x <= Math.min(W, xe); x += 5) P.push([x, top(x) + 5 * (n2(x / 17, 8) - 0.5) * clamp01((xe - x) / 60)]); if (xe < W) for (let q = 0.75; q <= 1; q += 0.05) P.push([lerp(Math.floor(xe / 5) * 5, xe, q), top(lerp(Math.floor(xe / 5) * 5, xe, q))]); const X = Math.min(W, xe);
      const poly = P.concat([[X, G0 + 10], [-4, G0 + 10]]); c.save(); path(c, poly, true); c.clip(); put(c, big('gIce')); held.forEach(s => rock(c, s.k, s.i, s.x, G0 + 6 - s.h, s.r, s.i, 0, 0)); c.lineJoin = 'round'; path(c, P); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 9; c.stroke(); c.restore();
      const gd = c.createLinearGradient(0, G0 - 4, 0, G0 + 24); gd.addColorStop(0, 'rgba(20,20,20,0)'); gd.addColorStop(0.4, 'rgba(20,20,20,0.5)'); gd.addColorStop(1, 'rgba(20,20,20,0)'); c.fillStyle = gd; c.fillRect(0, G0 - 4, X, 28); 
      for (let i = 0; i < 22; i++) { const f = (u * 0.5 + hash(i)) % 1, x = lerp(xe - 420 * (0.2 + 0.8 * hash(i + 30)), xe - 1, f), y = Math.min(G0 + 4, top(x)); if (x < 0 || x > W || u > 6.2) continue; c.fillStyle = 'rgba(150,216,246,0.9)'; c.beginPath(); c.ellipse(x, y, 4.5, 2.2, Math.atan2(top(Math.min(xe, x + 4)) - top(x), 4), 0, TAU); c.fill(); } }
    fallen.forEach(s => { const y0 = G0 + 6 - s.h, y1 = lerp(G0 + 7, till(s.e), ease((s.e - 80) / 150)) + 2 + (s.r > 15 ? -s.r * 0.35 : 10 * hash(s.i + 4)), T = Math.sqrt(Math.max(8, y1 - y0) / 420), k = clamp01((u - s.t) / T); rock(c, s.k, s.i, lerp(s.x, s.e, k), lerp(y0, y1, k * k), s.r, s.i + 1.1 * k, 0, k < 1 ? 0 : 1); });
    if (!tx) return;
    const a = sm(6.3, 6.8, u); 
    const lab = (s, x, y, px, py, al) => { c.save(); c.globalAlpha = a; [['rgba(13,32,26,0.8)', 7], [C.yellow, 3]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; path(c, [[x, y + 18], [px, py]]); c.stroke(); c.beginPath(); c.arc(px, py, 5, 0, TAU); c.stroke(); }); c.restore(); Tx(c, s, x, y, C.yellow, 32, al, 210, a); };
    lab(L_('大石頭', 'Boulders'), 270, 318, 312, 446, 'center'); lab(L_('礫石', 'Gravel'), 440, 318, 470, 470, 'center'); lab(L_('沙、泥', 'Sand, mud'), 610, 318, 574, 474, 'center');
    const b = sm(7.4, 7.9, u); if (b > 0) river(c, b);
    head(c, '大小混雜的堆積', 'Mixed-size deposits', u < 6 ? L_('冰融化，夾帶的岩屑就地落下', 'As ice melts, its debris drops') : L_('大小石頭和沙泥混在一起', 'Big and small, all jumbled together'));
  }
  /* 對照小圖：河流堆積——磨圓、同一層大小相近 */
  const RV = () => get('rv', () => { const [m, g] = cvs(290, 118, 2); put(g, { m: big('mud').m, x: 0, y: -10, w: 960, h: 210 }); g.fillStyle = 'rgba(226,200,150,0.72)'; g.fillRect(0, 0, 290, 118);
    [[112, 15, 25, 0], [92, 14, 24, 1], [76, 7.5, 12, 2], [65, 7, 12, 3], [55, 7, 11.5, 4], [44, 3.2, 5.4, 5], [39, 3, 5, 6], [34, 3, 5, 7]].forEach(([y, r, dx, q]) => { for (let i = -1; i * dx < 320; i++) rock(g, ['gr', 'gn', 'mu', 'sa'][Math.floor(hash(i * 5 + q * 13 + 9) * 4)], i + q + 8, i * dx + (q % 2) * dx / 2 + dx * 0.3 * (hash(i * 3 + q * 7) - 0.5), y + r * 0.5 * (hash(i + q * 30 + 9) - 0.5), r * (0.86 + 0.26 * hash(i + q * 9 + 3)), 0.9 * (hash(i + q + 40) - 0.5), 1); });
    for (let i = 0; i < 1500; i++) { g.fillStyle = ['#e9cf9c', '#c79c62', '#f4e6c6', '#a87e50'][i % 4]; g.fillRect(290 * hash(i + 3), 30 * hash(i + 2003), 1.3, 1.3); } return m; });
  function river(c, a) { c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(11,26,21,0.86)'; W5.rr(c, 632, 14, 316, 238, 16); c.fill(); c.strokeStyle = C.teal; c.lineWidth = 3; c.stroke(); W5.rr(c, 645, 64, 290, 118, 10); c.save(); c.clip(); c.drawImage(RV(), 645, 64, 290, 118); c.restore(); c.restore();
    Tx(c, L_('對照：河流的堆積', 'Compare: river deposit'), 790, 40, C.teal, 30, 'center', 292, a); Tx(c, L_('石頭磨圓、大小分層', 'Rounded, sorted by size'), 790, 218, C.white, 30, 'center', 296, a); }

  /* ═══ 主程式：第 2～4 步開頭 0.5 秒由上一步最後的畫面淡入 ═══ */
  const SC = [s1, s2, s3, s4];
  const last = n => get('last' + n, () => { const [m, g] = cvs(W, H, 1); SC[n - 1](g, STEPS[n - 1], false); return m; });
  function draw(c, s) {
    c.imageSmoothingQuality = 'high'; SC[s.n - 1](c, s.u, true);
    if (s.n > 1 && s.u < 0.5) { c.save(); c.globalAlpha = 1 - ease(s.u / 0.5); c.drawImage(last(s.n - 1), 0, 0); c.restore(); }
  }
  W5.register('ewGlacier', { canvas: 'glCanvas', steps: STEPS, draw });
  /* 頁面載入後趁空檔把圖算好（每次只算十幾毫秒） */
  const JOBS = ['tV', 'rockF', 'bV', 'i1', 'i2', 'iceF', sky, 'pBed', 'pIce', 'tU', 'bU', 'wall', 'gIce', 'gRock', 'mud', tillImg, RV, () => last(1), () => last(2), () => last(3)];
  const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 40);
  function warm() {
    const t0 = performance.now();
    while (JOBS.length && performance.now() - t0 < 12) { const k = JOBS[0]; if (typeof k !== 'string') { JOBS.shift(); k(); break; }
      if (store[k]) { JOBS.shift(); continue; } const it = live[k] || (live[k] = GEN[k]()), q = it.next(); if (q.done) { delete live[k]; store[k] = q.value; JOBS.shift(); } }
    if (JOBS.length) later(warm);
  }
  const go = () => setTimeout(() => later(warm), 1200); if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
