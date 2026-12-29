/* ==================================================================
   earth_taiwan_quake_4 分頁三「震源、震央、震源深度」寫實重畫（2026-12-30）
   只換畫面：地震資料 FC.EQ、測站 FC.ST、投影 FC.M、剖面 FC.S／fcSX／fcSY（水平、垂直同比例）、步驟、按鈕、狀態欄位（L.f／wv／ep／seg／ms／rp）、點擊區、節奏全部沿用原檔；畫錯時自動退回原本的 fcDraw。
   地圖：做法跟分頁一、二相同（海岸線＝原檔 Natural Earth；山與海底的起伏是示意，不是實測網格）。
   剖面：切開的立體岩塊，正面＝北緯 24.74° 的剖面，上面＝往北約 55 公里的地表（取自同一張起伏圖），右面＝側面；岩層的花紋與斷層是示意，不代表這次地震實測的構造或斷層種類。
   地震波：波前半徑照原檔 esWaves 的公式（8 + p × 320），以震源為球心；地表、側面的波紋＝同一個球面跟地表、側面的交線，所以會先到震央，再往外擴散。
   ================================================================== */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.fc || typeof FC === 'undefined' || typeof TQ === 'undefined' || typeof fcSX !== 'function' || typeof fcSY !== 'function' || typeof tqKm !== 'function') return;
  const W = FC.W, H = FC.H, YB = FC.B, TAU = Math.PI * 2;
  const WHT = '#f6f3ea', YEL = '#ffe066', PNK = '#ff9ad0', CYAN = '#55e9ff', RED = '#ffd0d0', DIM = '#cfdad5';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, p) => a + (b - a) * p;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s; };
  const en = () => tr('zh', 'en') === 'en';
  const RT = new Float32Array(65536); for (let i = 0, s = 71993; i < 65536; i++) { s = s * 16807 % 2147483647; RT[i] = s / 2147483647; }
  function nz(x, y, sd) {   /* 平滑雜訊，-0.5～0.5 */
    const ix = Math.floor(x), iy = Math.floor(y); let a = x - ix, b = y - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const o = iy * 7919 + sd * 1013, p = ix * 157, v0 = RT[(p + o) & 65535], v1 = RT[(p + 157 + o) & 65535], v2 = RT[(p + o + 7919) & 65535], v3 = RT[(p + o + 8076) & 65535];
    return (v0 + (v1 - v0) * a) * (1 - b) + (v2 + (v3 - v2) * a) * b - 0.5;
  }
  const fbm = (x, y, sd) => nz(x, y, sd) + nz(x * 2.1, y * 2.1, sd + 1) * 0.5 + nz(x * 4.3, y * 4.3, sd + 2) * 0.25;
  const ramp = (S, v, o) => { let i = 0; while (i < S.length - 2 && v > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); o[0] = a[1] + (b[1] - a[1]) * k; o[1] = a[2] + (b[2] - a[2]) * k; o[2] = a[3] + (b[3] - a[3]) * k; };

  /* 雨滴侵蝕：水往低處流，陡的地方帶走土石、緩的地方堆下來 → 樹枝狀河谷 */
  function* erode(E, NX, NZ, nd, seed, ok) {
    let sd = seed; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let d = 0; d < nd; d++) {
      if (d % 1500 === 1499) yield;
      let x = 1 + rnd() * (NX - 3), z = 1 + rnd() * (NZ - 3), dx = 0, dz = 0, v = 1, w = 1, sed = 0; if (ok && !ok[(z | 0) * NX + (x | 0)]) continue;
      for (let k = 0; k < 34; k++) {
        const i = x | 0, j = z | 0, a = x - i, b = z - j, o = j * NX + i, h0 = E[o], h1 = E[o + 1], h2 = E[o + NX], h3 = E[o + NX + 1], hh = (h0 * (1 - a) + h1 * a) * (1 - b) + (h2 * (1 - a) + h3 * a) * b;
        dx = dx * 0.08 - ((h1 - h0) * (1 - b) + (h3 - h2) * b) * 0.92; dz = dz * 0.08 - ((h2 - h0) * (1 - a) + (h3 - h1) * a) * 0.92; const l = Math.hypot(dx, dz); if (l < 1e-5) break; dx /= l; dz /= l;
        const X = x + dx, Z = z + dz; if (X < 1 || Z < 1 || X >= NX - 2 || Z >= NZ - 2) break;
        const p = (Z | 0) * NX + (X | 0), A = X - (X | 0), B = Z - (Z | 0), nh = (E[p] * (1 - A) + E[p + 1] * A) * (1 - B) + (E[p + NX] * (1 - A) + E[p + NX + 1] * A) * B, dh = nh - hh, cap = Math.max(-dh, 0.02) * v * w * 3; let q;
        if (dh > 0 || sed > cap) q = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3; else q = -Math.min((cap - sed) * 0.24, -dh);
        sed -= q; E[o] += q * (1 - a) * (1 - b); E[o + 1] += q * a * (1 - b); E[o + NX] += q * (1 - a) * b; E[o + NX + 1] += q * a * b;
        v = Math.min(4, Math.sqrt(Math.max(0.05, v * v - dh * 0.5))); w *= 0.97; x = X; z = Z;
      }
    }
  }
  const soften = (E, NX, NZ) => { const S = new Float32Array(E); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; E[o] = S[o] * 0.5 + (S[o - 1] + S[o + 1] + S[o - NX] + S[o + NX]) * 0.125; } };

  /* ══════════ 一、地圖（範圍、投影都照 FC.M／FC.MB）══════════ */
  const M = FC.M, [LO0, LO1, LA0, LA1] = FC.MB, MX = Math.round(M.x(LO0)), MY = Math.round(M.y(LA1)), MW = Math.round(M.x(LO1)) - MX, MH = Math.round(M.y(LA0)) - MY, F = M.k / 72;
  const mx = lo => M.x(lo) - MX, my = la => M.y(la) - MY;
  /* 主要山脈的走向：[經度, 緯度, 約略高度（公尺）]、半寬（度） */
  const RIDGES = [
    [[[121.80, 24.52, 900], [121.60, 24.42, 2300], [121.44, 24.33, 3500], [121.33, 24.12, 3400], [121.25, 23.85, 3300], [121.20, 23.55, 3200], [121.07, 23.25, 3300], [120.93, 22.98, 2700], [120.78, 22.65, 2900], [120.77, 22.42, 1500], [120.82, 22.15, 600]], 0.21],   /* 中央山脈 */
    [[[121.90, 25.03, 450], [121.62, 24.83, 950], [121.38, 24.60, 2000], [121.24, 24.38, 3700], [121.05, 24.15, 2500], [120.93, 23.95, 1500]], 0.19],   /* 雪山山脈 */
    [[[121.00, 23.72, 2300], [120.96, 23.47, 3800], [120.88, 23.25, 2900], [120.72, 23.05, 1500]], 0.15],   /* 玉山山脈 */
    [[[120.80, 23.70, 1500], [120.74, 23.50, 2300], [120.66, 23.28, 1300]], 0.11],   /* 阿里山山脈 */
    [[[121.57, 23.88, 450], [121.45, 23.55, 1000], [121.38, 23.25, 1500], [121.27, 22.98, 1100], [121.21, 22.86, 350]], 0.055],   /* 海岸山脈 */
    [[[121.50, 25.17, 850], [121.60, 25.18, 950]], 0.075]   /* 大屯火山群 */
  ];
  /* 海的深淺（公尺，約略值）：每 0.5 度一格，經度 117.5～124.5、緯度 27～20 */
  const DP = [
    [10, 10, 10, 10, 15, 25, 50, 60, 70, 80, 85, 90, 100, 110, 120], [10, 10, 10, 10, 15, 50, 60, 70, 80, 90, 95, 100, 110, 120, 130], [10, 10, 10, 15, 35, 60, 70, 80, 90, 100, 110, 120, 130, 170, 320],
    [10, 10, 15, 25, 50, 70, 80, 80, 100, 130, 200, 450, 1000, 1600, 1900], [10, 10, 15, 40, 60, 70, 60, 20, 80, 300, 1300, 1600, 1800, 1900, 2000], [10, 15, 20, 50, 60, 60, 30, 20, 200, 1000, 900, 600, 400, 250, 250],
    [15, 30, 40, 60, 60, 50, 20, 20, 700, 2900, 3500, 3300, 3000, 3000, 3000], [30, 40, 40, 50, 60, 60, 20, 100, 2600, 4500, 5300, 5700, 5900, 6000, 6000], [40, 30, 25, 30, 90, 60, 20, 100, 3000, 4700, 5000, 5200, 5600, 5700, 5800],
    [90, 60, 50, 200, 700, 500, 60, 500, 1700, 4600, 4900, 5100, 5500, 5600, 5700], [200, 500, 1000, 1800, 2300, 2300, 1300, 700, 1500, 4500, 4900, 5100, 5400, 5600, 5700], [1200, 1800, 2400, 2800, 3100, 3300, 2900, 1900, 1600, 4200, 4800, 5000, 5300, 5600, 5700],
    [2200, 2600, 2900, 3100, 3400, 3600, 3000, 2700, 1500, 3400, 4700, 4900, 5200, 5500, 5600], [2800, 3100, 3300, 3500, 3700, 3800, 3300, 3000, 1900, 1300, 4500, 4800, 5100, 5400, 5500], [3100, 3400, 3600, 3800, 4000, 4000, 3700, 3100, 2300, 1000, 4300, 4700, 5000, 5400, 5500]];
  const dpAt = (lo, la) => { let a = clamp((lo - 117.5) * 2, 0, 13.999), b = clamp((27 - la) * 2, 0, 13.999); const i = a | 0, j = b | 0; a -= i; b -= j; a = lerp(a, a * a * (3 - 2 * a), 0.45); b = lerp(b, b * b * (3 - 2 * b), 0.45); return lerp(lerp(DP[j][i], DP[j][i + 1], a), lerp(DP[j + 1][i], DP[j + 1][i + 1], a), b); };
  /* 到折線的最近距離（度，經度已乘 cos）與那一點的數值 */
  const near = (P, x, y, o) => { let bd = 1e9, bh = 0; for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0] * TQ_COS, ay = P[i][1], dx = P[i + 1][0] * TQ_COS - ax, dy = P[i + 1][1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1), d = (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2; if (d < bd) { bd = d; bh = P[i][2] + (P[i + 1][2] - P[i][2]) * t; } } o[0] = Math.sqrt(bd); o[1] = bh; };
  const OC = [[0, 118, 188, 196], [40, 92, 170, 190], [100, 72, 152, 184], [250, 54, 130, 172], [1000, 42, 106, 156], [2500, 32, 82, 136], [4200, 25, 62, 114], [5500, 20, 48, 96], [7000, 16, 34, 74]];
  const LC = [[0, 176, 180, 124], [120, 156, 172, 108], [450, 108, 142, 80], [1300, 80, 118, 66], [2500, 84, 108, 66], [3300, 132, 124, 90], [4100, 186, 174, 148]];
  let MAP = null, HGT = null, UU = 1;
  function* buildMap() {
    const N = MW * MH, mc = canvas(MW, MH), m = mc.getContext('2d', { willReadFrequently: true }); m.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? m.lineTo(mx(lo), my(la)) : m.moveTo(mx(lo), my(la)))); m.closePath(); }); m.fillStyle = '#fff'; m.fill('evenodd');
    const A = m.getImageData(0, 0, MW, MH).data, land = new Uint8Array(N), DL = new Float32Array(N), DS = new Float32Array(N); for (let o = 0; o < N; o++) { land[o] = A[o * 4 + 3] > 110 ? 1 : 0; DL[o] = land[o] ? 1e3 : 0; DS[o] = land[o] ? 0 : 1e3; } yield;
    for (const D of [DL, DS]) { for (let j = 1; j < MH; j++) for (let i = 1; i < MW - 1; i++) { const o = j * MW + i; D[o] = Math.min(D[o], D[o - 1] + 1, D[o - MW] + 1, D[o - MW - 1] + 1.41, D[o - MW + 1] + 1.41); } for (let j = MH - 2; j >= 0; j--) for (let i = MW - 2; i > 0; i--) { const o = j * MW + i; D[o] = Math.min(D[o], D[o + 1] + 1, D[o + MW] + 1, D[o + MW + 1] + 1.41, D[o + MW - 1] + 1.41); } yield; }
    const E = new Float32Array(N), q = [0, 0], VAL = TQ_VALLEY.map(p => [p[0], p[1], 0]), U = 0.0105 * F;   /* U：公尺 → 像素高度（起伏誇大） */
    for (let j = 0; j < MH; j++) { if (j % 8 === 7) yield; const la = M.la(j + 0.5 + MY); for (let i = 0; i < MW; i++) {
      const o = j * MW + i, lo = M.lo(i + 0.5 + MX), x = lo * TQ_COS, I = i / F, J = j / F, dl = DL[o] / F, ds = DS[o] / F; let h;
      if (land[o]) {
        const wx = I + nz(I / 13, J / 13, 3) * 9, wy = J + nz(I / 13, J / 13, 5) * 9, rg = (1 - 2 * Math.abs(nz(wx / 17, wy / 21, 7))) * 0.6 + (1 - 2 * Math.abs(nz(wx / 8, wy / 9, 9))) * 0.4;   /* 0～1，尖山脊 */
        if (lo > 119.9 && lo < 122.1 && la < 25.4 && la > 21.8) {
          let s = 0; for (const [P, w] of RIDGES) { near(P, x, la, q); const g = q[1] * Math.exp(-Math.pow(q[0] / w, 2.2)); s += g * g * g; }
          h = Math.cbrt(s); near(VAL, x, la, q); const v = 1 - 0.95 * Math.exp(-((q[0] / 0.034) ** 2)); h = h * (0.6 + 0.66 * rg) * v + 25 + 70 * smooth(0, 40, dl);
        } else if (lo < 120.5) { const inl = smooth(3, 75, dl); h = 30 + inl * (260 + 900 * rg * rg + 700 * (nz((I + J) / 60, (J - I) / 26, 11) + 0.2)) ; h = Math.max(30, h); }
        else h = 90 + 330 * smooth(0, 6, dl) * (0.5 + rg);
        h *= smooth(-1, 3.2, dl);
        E[o] = h * U;
      } else {
        let d = dpAt(lo + nz(I / 34, J / 34, 13) * 0.22, la + nz(I / 34, J / 34, 15) * 0.22);
        const rf = smooth(250, 1800, d); const u = I * 0.81 + J * 0.59 + nz(I / 19, J / 19, 27) * 16, v = J * 0.81 - I * 0.59 + nz(I / 19, J / 19, 29) * 16; d += rf * (fbm(u / 40, v / 24, 21) * 520 + (0.5 - Math.abs(nz(u / 17, v / 10, 25)) * 2) * 130);
        E[o] = -Math.max(6, d) * smooth(-1, d > 700 ? 9 : 5, ds) * U * 0.62;
      } } }
    yield* erode(E, MW, MH, 42000, 5521, land); soften(E, MW, MH); yield;
    const cv = canvas(MW, MH), c = cv.getContext('2d'), im = c.createImageData(MW, MH), D = im.data, K = [0, 0, 0], K2 = [0, 0, 0];
    for (let j = 0; j < MH; j++) { if (j % 40 === 39) yield; for (let i = 0; i < MW; i++) {
      const o = j * MW + i, l = i ? o - 1 : o, r = i < MW - 1 ? o + 1 : o, u = j ? o - MW : o, b = j < MH - 1 ? o + MW : o, La = land[o]; let gx = (E[r] - E[l]) / 2, gy = (E[b] - E[u]) / 2;
      if (!La) { gx = clamp(gx, -1.1, 1.1); gy = clamp(gy, -1.1, 1.1); }
      const n = Math.sqrt(1 + gx * gx * 1.3 + gy * gy * 1.3), sh = (gx * 0.78 + gy * 0.62 + 0.8) / n / 0.8;   /* 光從西北（左上）來 */
      const al = A[o * 4 + 3] / 255; let k;
      ramp(LC, Math.max(0, E[o]) / U + nz(i / 3, j / 3, 31) * 260, K); const kl = 0.36 + 0.66 * clamp(sh, 0, 1.75);
      const dep = E[o] < 0 ? -E[o] / U / 0.62 : 4; ramp(OC, dep, K2); const ks = La ? 1 : 0.6 + 0.4 * clamp(sh, 0, 1.9), gr = 1 + nz(i / 1.3, j / 1.3, 33) * 0.05;
      const m0 = (K2[0] + K2[1] + K2[2]) / 3, m1 = (K[0] + K[1] + K[2]) / 3; for (let e = 0; e < 3; e++) { k = lerp(lerp(K2[e], m0, 0.12) * ks * 0.86, lerp(K[e], m1, 0.3) * kl * 0.88, al) * gr; D[o * 4 + e] = clamp(k, 14, 235); } D[o * 4 + 3] = 255;
    } }
    c.putImageData(im, 0, 0);
    /* 海岸線：細細一道暗邊 */
    c.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.closePath(); }); c.strokeStyle = 'rgba(232,240,226,0.6)'; c.lineWidth = 1; c.stroke(); yield;
    HGT = E; UU = U; yield; MAP = cv;
  }

  /* ══════════ 文字（一律 22px 以上）══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x, y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)), lo = (o.lo || 8) + 7, hi = (o.hi || W - 8) - 7; let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, lo, Math.max(lo, hi - w));
    if (o.plate !== false) { c.fillStyle = 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col; S.forEach((s, i) => { const q = c.measureText(s).width; c.fillText(s, al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14, y: y - sz * 0.93, h: lh * (S.length - 1) + sz * 1.24 };
  }
  function lead(c, x1, y1, x2, y2, col) { c.save(); c.lineCap = 'round'; for (const [k, w] of [['rgba(10,28,34,0.75)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = col; c.strokeStyle = 'rgba(10,28,34,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x2, y2, 4.2, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  const board = c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#122f3b'); g.addColorStop(1, '#0f2530'); c.fillStyle = g; c.fillRect(0, 0, W, H); };


  /* ══════════ 二、立體岩塊 ══════════ */
  const S = FC.S, KP = S.kpx, X0 = S.x, X1 = S.x + S.w, Y0 = S.y, Y1 = Math.round(fcSY(100)), FH = Y1 - Y0;   /* Y0＝海平面（深度 0） */
  const ZM = 55, DX = 48, DY = 50, AX = DX / ZM, AY = DY / ZM, UP = 30, VX = 9;   /* 往北 55 公里：右移 48、上移 50 px；VX：高低 1 公里畫 9 px（放大） */
  const EX = fcSX(FC.EQ.lo), EY = fcSY(FC.EQ.d), TX = fcSX(FC.ST.lo), DEP = FC.EQ.d;
  const BW = S.w + DX, BHT = DY + UP + FH, OY = Y0 - DY - UP;   /* 岩塊貼圖的大小與左上角 */
  /* 岩層：[厚度 px, 顏色]，越深越暗、越紅 */
  const LAY = [[20, 196, 168, 120], [16, 146, 116, 94], [24, 182, 162, 126], [20, 118, 118, 102], [27, 164, 134, 98], [22, 122, 96, 80], [30, 142, 128, 106], [24, 104, 98, 90], [31, 140, 106, 82], [25, 106, 82, 72], [30, 126, 104, 88], [13, 88, 74, 70], [9, 176, 146, 112], [15, 118, 78, 62], [8, 180, 152, 118], [15, 84, 66, 62], [10, 160, 124, 94], [18, 106, 72, 60], [26, 90, 68, 62], [60, 88, 60, 54], [60, 104, 66, 54]];
  const LT = []; { let a = 0; for (const l of LAY) { LT.push(a); a += l[0]; } LT.push(a); }
  const K3 = [0, 0, 0];
  function rock(x, z, d) {   /* x：剖面上的 px、z：往北的公里數、d：離海平面的 px → 顏色 */
    const u = x + z * 1.9, wp = nz(u / 150, 1.5 + z / 60, 301) * 34 + nz(u / 58, 2.5 + z / 30 + d / 240, 303) * 10 + nz(u / 17, d / 30, 305) * 2.4;
    const s = clamp(d + 8 + wp * (0.35 + 0.65 * smooth(0, 90, d)), 0, LT[LT.length - 1] - 1); let i = 0; while (s >= LT[i + 1]) i++; const f = s - LT[i], C = LAY[i];
    const cr = Math.abs(nz(u / 27 + d / 70, d / 33, 307)); let k = 1 + nz(u / 1.4, d / 1.4, 309) * 0.2 + nz(u / 24, s / 1.6, 311) * 0.2 + nz(u / 9, d / 6, 313) * 0.13 + nz(u / 90, d / 60, 315) * 0.2;
    if (cr < 0.01 && nz(u / 40, d / 40, 317) > 0.04) k *= 0.76; if (f < 1.5) k *= 0.6; else if (f < 3.2) k *= 1.1; k *= 0.92 - 0.24 * d / FH;
    K3[0] = C[1] * k; K3[1] = C[2] * k; K3[2] = C[3] * k;
  }
  const TH = new Float32Array((ZM + 1) * (S.w + 1));   /* 地表高低（px）：每公里一列 */
  const topY = (x, z) => { const i = clamp(Math.round(x - X0), 0, S.w), a = clamp(z, 0, ZM), j = Math.min(ZM - 1, a | 0), w = a - j; return Y0 - a * AY - Math.max(0, lerp(TH[j * (S.w + 1) + i], TH[(j + 1) * (S.w + 1) + i], w)); };
  let BLK = null, SLP = null, GLT = null;
  function* buildBlock() {
    const N1 = S.w + 1, sam = (x, z) => { const gx = clamp(mx(S.lo0 + x / S.w * (S.lo1 - S.lo0)), 0, MW - 1.01), gy = clamp(my(FC.EQ.la + z / 111.32), 0, MH - 1.01), i = gx | 0, j = gy | 0, a = gx - i, b = gy - j, o = j * MW + i, e = (HGT[o] * (1 - a) + HGT[o + 1] * a) * (1 - b) + (HGT[o + MW] * (1 - a) + HGT[o + MW + 1] * a) * b; return e > 0 ? e / UU / 1000 : e / UU / 620; };   /* 公里 */
    const KM = new Float32Array((ZM + 1) * N1); for (let j = 0; j <= ZM; j++) { if (j % 14 === 13) yield; for (let i = 0; i < N1; i++) { const h = sam(i, j); KM[j * N1 + i] = h; TH[j * N1 + i] = h > 0 ? Math.max(0.6, h * VX) : h * VX * 0.9; } }
    const cv = canvas(BW, BHT), c = cv.getContext('2d'), im = c.createImageData(BW, BHT), D = im.data, G = [canvas(BW, BHT), canvas(BW, BHT)], gi = G.map(q => q.getContext('2d').createImageData(BW, BHT)), O = DY + UP;   /* O：海平面在貼圖裡的 y */
    const put = (x, y, r, g, b, a) => { const o = (y * BW + x) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = a; };
    /* 上面：由近往遠走，近的擋住遠的 */
    const YI = new Int16Array(BW).fill(O), Ka = [0, 0, 0];
    for (let x = 0; x < BW; x++) YI[x] = x < S.w ? O - Math.max(0, TH[x] | 0) : Math.round(O - (x - S.w) * DY / DX);
    for (let zz = 0; zz <= ZM * 4; zz++) { if (zz % 24 === 23) yield; const z = zz / 4, sh = z * AX, j = Math.min(ZM - 1, z | 0), w = z - j;
      for (let X = Math.ceil(sh); X < Math.min(BW, S.w + sh); X++) {
        const i = clamp(X - sh | 0, 0, S.w - 1), o = j * N1 + i, km = lerp(KM[o], KM[o + N1], w), land = km > 0, h = land ? lerp(Math.max(0, TH[o]), Math.max(0, TH[o + N1]), w) : 0, yf = O - z * AY - h, yn = Math.max(0, Math.ceil(yf)); if (yn >= YI[X]) continue; let r, g, b;
        if (land) { const l = j * N1 + Math.max(0, i - 2), rr = j * N1 + Math.min(S.w, i + 2), gx = (KM[rr] - KM[l]) * 2.6, gz = (KM[o + N1] - KM[o]) * 5, s = clamp(1.02 + gx * 0.9 + gz * 0.5 + nz(i / 3, z / 1.6, 321) * 0.3, 0.5, 1.5); ramp(LC, km * 1000 + nz(i / 4, z / 2, 323) * 240, Ka); r = Ka[0] * s; g = Ka[1] * s; b = Ka[2] * s; }
        else { ramp(OC, -km * 1000 + 30, Ka); const wv = 1 + nz(i / 7, z / 0.9, 325) * 0.26 + nz(i / 2.4, z / 0.5, 327) * 0.12, fo = smooth(0.05, 0, -km) * 0.5; r = lerp(Ka[0] * wv * 0.95, 226, fo); g = lerp(Ka[1] * wv, 240, fo); b = lerp(Ka[2] * wv, 236, fo);
          for (let e = 0; e < 2; e++) { const q = smooth(0.2, 0.4, nz(i / 9 + e * 37, z / 0.8, 329 + e) + nz(i / 50, z / 9, 333) * 0.3); for (let y = yn; y < YI[X]; y++) { const p = (y * BW + X) * 4, d = gi[e].data; d[p] = 232; d[p + 1] = 248; d[p + 2] = 252; d[p + 3] = q * 190; } } }
        for (let y = yn; y < YI[X]; y++) put(X, y, r, g, b, 255); YI[X] = yn;
      } }
    /* 正面（剖面） */
    for (let x = 0; x < S.w; x++) { if (x % 24 === 23) yield; const h = TH[x], land = h > 0, yt = O - h, e1 = land ? 1 : 0;
      for (let y = Math.floor(land ? yt : O); y < BHT; y++) { const yy = y + 0.5; if (!land && yy < yt) { const q = (yy - O) / 9; put(x, y, lerp(78, 26, q), lerp(158, 84, q), lerp(186, 126, q), 255); continue; }
        rock(x, 0, yy - O); let [r, g, b] = K3; const d = yy - yt; if (e1 && d < 3.4) { const q = smooth(1.6, 3.4, d); r = lerp(104, r, q); g = lerp(132, g, q); b = lerp(70, b, q); } else if (!land && d < 1.6) { r = 206; g = 188; b = 146; }
        const ed = Math.min(1, 0.86 + x / 60 * 0.14); put(x, y, r * ed, g * ed, b * ed, 255); } }
    yield;
    /* 右面（往北延伸的側面，背光） */
    for (let x = S.w; x < BW; x++) { if (x % 12 === 11) yield; const z = (x - S.w) / AX, j = Math.min(ZM - 1, z | 0), h = Math.min(0, TH[j * N1 + S.w]), ys = O - z * AY; for (let y = Math.ceil(ys); y < ys + FH && y < BHT; y++) { const d = y + 0.5 - ys; if (d < -h) { const q = d / 9; put(x, y, lerp(52, 18, q), lerp(112, 60, q), lerp(140, 96, q), 255); continue; } rock(S.w, z, d); const k = 0.56 - 0.1 * z / ZM; put(x, y, K3[0] * k, K3[1] * k, K3[2] * k, 255); } }
    c.putImageData(im, 0, 0); G.forEach((q, i) => q.getContext('2d').putImageData(gi[i], 0, 0)); GLT = G; yield;
    /* 稜線：亮邊讓塊體更立體 */
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,244,220,0.45)'; c.beginPath(); c.moveTo(S.w, O); c.lineTo(S.w, BHT); c.moveTo(S.w, O + 0.5); c.lineTo(BW, UP + 0.5); c.stroke();
    /* 震源附近的一小塊：錯動時用 */
    SLP = { src: c.getImageData(EX - X0 - PR | 0, EY - OY - PR | 0, PR * 2, PR * 2).data, cv: canvas(PR * 2, PR * 2), f: -1 }; SLP.im = SLP.cv.getContext('2d').createImageData(PR * 2, PR * 2);
    BLK = cv;
  }
  /* 斷層：通過震源的一段斷裂面；錯動量在震源最大、兩端為 0（放大很多，只表示「突然錯動」，不代表斷層種類） */
  const PR = 83, FL = 72, FA = 50 * Math.PI / 180, UX = Math.cos(FA), UY = -Math.sin(FA), SA = 9;
  const JG = []; for (let i = -10; i <= 10; i++) JG.push([i / 10, i === -10 || i === 10 ? 0 : nz(i * 1.7, 0.5, 351) * 5 * (1 - Math.abs(i) / 14)]);
  function slip(f) {
    if (SLP.f === f) return; SLP.f = f; const n = PR * 2, s = SLP.src, D = SLP.im.data, cx = EX - X0 - (EX - X0 - PR | 0), cy = EY - OY - (EY - OY - PR | 0);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, a = dx * UX + dy * UY, q0 = dx * -UY + dy * UX, t = a / FL, o = (y * n + x) * 4; let m = 0;
      if (t > -1 && t < 1) { const ix = (t + 1) * 10, i = Math.min(19, ix | 0), q = q0 - lerp(JG[i][1], JG[i + 1][1], ix - i); m = (q > 0 ? 1 : -1) * SA * f * Math.sqrt(1 - t * t) * Math.exp(-Math.abs(q) / 34) * smooth(80, 60, Math.hypot(dx, dy) - 2); }
      const X = clamp(x - m * UX, 0, n - 1.01), Y = clamp(y - m * UY, 0, n - 1.01), i = X | 0, j = Y | 0, u = X - i, v = Y - j, p = (j * n + i) * 4, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v; for (let e = 0; e < 3; e++) D[o + e] = s[p + e] * w0 + s[p + 4 + e] * w1 + s[p + n * 4 + e] * w2 + s[p + n * 4 + 4 + e] * w3; D[o + 3] = 255; }
    SLP.cv.getContext('2d').putImageData(SLP.im, 0, 0);
  }
  const crack = (c, k) => { c.beginPath(); let on = false; for (const [s, q] of JG) { if (Math.abs(s) > k + 1e-6) continue; const x = EX + s * FL * UX + q * -UY, y = EY + s * FL * UY + q * UX; on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; } };

  /* ══════════ 三、地震波 ══════════ */
  const rings = k => { const o = []; if (k > 0 && k < 1) for (let i = 0; i < 4; i++) { const p = k * 1.6 - i * 0.18; if (p > 0) o.push({ R: 8 + p * 320, a: (0.95 - 0.4 * Math.min(1, p)) * (1 - smooth(0.88, 1, k)) * smooth(0, 0.06, p) }); } return o; };
  const surfKm = R => { const r = R / KP; return r > DEP ? Math.sqrt(r * r - DEP * DEP) : 0; };   /* 波前跟地表的交線：離震央幾公里 */
  function stroke3(c, a, w) { c.lineJoin = 'round'; for (const [q, col, m] of [[w * 4.5, '255,196,80', 0.2], [w * 2.1, '60,24,8', 0.3], [w, '255,232,130', 1]]) { c.lineWidth = q; c.strokeStyle = `rgba(${col},${a * m})`; c.stroke(); } }
  function waves(c, k) {
    const G = rings(k); if (!G.length) return;
    /* 正面：以震源為中心的圓；波前經過的岩石被推擠（把那一圈貼圖往外推 4 px） */
    c.save(); c.beginPath(); c.rect(X0, Y0, S.w, FH); c.clip();
    const R0 = G[0].R, g = c.createRadialGradient(EX, EY, 4, EX, EY, R0); g.addColorStop(0, `rgba(255,190,90,${0.3 * (1 - k)})`); g.addColorStop(0.75, `rgba(255,170,70,${0.1 * (1 - k)})`); g.addColorStop(1, `rgba(255,214,120,${0.24 * (1 - k)})`); c.fillStyle = g; c.beginPath(); c.arc(EX, EY, R0, 0, TAU); c.fill();
    for (const { R, a } of G) { if (R > 18) { c.save(); c.beginPath(); c.arc(EX, EY, R + 11, 0, TAU); c.arc(EX, EY, Math.max(1, R - 11), 0, TAU, true); c.clip(); const s = 1 + 4 / R; c.globalAlpha = Math.min(1, a * 1.6); c.translate(EX, EY); c.scale(s, s); c.translate(-EX, -EY); c.drawImage(BLK, X0, OY); if (R < PR + 40) c.drawImage(SLP.cv, X0 + (EX - X0 - PR | 0), OY + (EY - OY - PR | 0)); c.restore(); } c.beginPath(); c.arc(EX, EY, R, 0, TAU); stroke3(c, a, 3); }
    c.restore();
    /* 右面、上面：同一個球面切到的線 */
    const dE = (X1 - EX) / KP;
    c.save(); c.beginPath(); c.moveTo(X1, Y0); c.lineTo(X1 + DX, Y0 - DY); c.lineTo(X1 + DX, Y1 - DY); c.lineTo(X1, Y1); c.closePath(); c.clip();
    for (const { R, a } of G) { const q = (R / KP) ** 2 - dE * dE; if (q <= 0) continue; const zr = Math.sqrt(q); for (const sg of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 16; i++) { const z = Math.min(ZM, zr) * i / 16, d = DEP + sg * Math.sqrt(Math.max(0, q - z * z)); c.lineTo(X1 + z * AX, fcSY(d) - z * AY); } stroke3(c, a * 0.8, 2.4); } }
    c.restore();
    c.save(); c.beginPath(); c.moveTo(X0, Y0 + 1); c.lineTo(X1, Y0 + 1); c.lineTo(X1 + DX, Y0 - DY); c.lineTo(X1 + DX, Y0 - DY - 1); c.lineTo(X0 + 210, Y0 - DY - 7); c.lineTo(X0 + DX, Y0 - DY - 1); c.lineTo(X0 + DX, Y0 - DY); c.closePath(); c.clip();
    for (const { R, a } of G) { const r = surfKm(R); if (!r) continue; c.beginPath(); let on = false; for (let i = 0; i <= 60; i++) { const th = Math.PI * i / 60, x = EX + r * Math.cos(th) * KP, z = r * Math.sin(th); if (z > ZM || x < X0 || x > X1) { on = false; continue; } const X = x + z * AX, Y = topY(x, z); on ? c.lineTo(X, Y) : c.moveTo(X, Y); on = true; } stroke3(c, Math.min(1, a * 1.5), 2.6); }
    c.restore();
  }
  function mapWaves(c, k) { const G = rings(k); if (!G.length) return; c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip(); const ky = M.k / 111.32, kx = M.k * TQ_COS / (111.32 * Math.cos(FC.EQ.la * Math.PI / 180)); for (const { R, a } of G) { const r = surfKm(R); if (!r) continue; c.beginPath(); c.ellipse(M.x(FC.EQ.lo), M.y(FC.EQ.la), r * kx, r * ky, 0, 0, TAU); stroke3(c, Math.min(1, a * 1.5), 2.6); } c.restore(); }

  /* 蘭陽平原上的房子（示意，放大很多）：[經度, 往北公里, 寬, 高, 屋頂色]；波到了才搖 */
  const HS = [[121.70, 11, 7, 6, '#b4553c'], [121.745, 12, 6, 8, '#8d99a0'], [121.79, 11, 7, 5, '#b4553c'], [121.725, 7, 8, 6, '#8f4a38'], [121.775, 7, 6, 11, '#7f8d96'], [121.815, 6, 8, 6, '#b4553c'], [121.70, 2.5, 8, 7, '#b4553c'], [121.725, 1, 7, 11, '#8d99a0'], [121.785, 1, 9, 7, '#a24c36'], [121.812, 2, 7, 9, '#7f8d96']];
  function shakeAt(k, km) { let s = 0; for (const { R } of rings(k)) { const d = R / KP - Math.hypot(km, DEP); if (d > -1 && d < 14) s = Math.max(s, 1 - d / 14); } return s; }
  function town(c, t, k) {
    for (const [lo, z, w, h, col] of HS) { const x = fcSX(lo), km = Math.hypot((x - EX) / KP, z), s = shakeAt(k, km), X = x + z * AX, Y = topY(x, z) + 1; c.save(); c.translate(X, Y); if (s) c.transform(1, 0, Math.sin(t * 38 + x) * 0.22 * s, 1, 0, 0);
      c.fillStyle = 'rgba(20,30,20,0.35)'; c.fillRect(-w / 2 + 1, -2, w + 3, 2.6); c.fillStyle = '#efe6d2'; c.fillRect(-w / 2, -h, w, h); c.fillStyle = '#b9ae98'; c.fillRect(w / 2 - 2, -h, 2, h); c.fillStyle = '#4d6472'; for (let y = -h + 2; y < -2; y += 3.4) { c.fillRect(-w / 2 + 1.2, y, 1.6, 1.6); c.fillRect(-w / 2 + 3.6, y, 1.6, 1.6); }
      c.fillStyle = col; if (h < 8) { c.beginPath(); c.moveTo(-w / 2 - 1, -h); c.lineTo(0, -h - 3.6); c.lineTo(w / 2 + 1, -h); c.closePath(); c.fill(); } else c.fillRect(-w / 2 - 0.6, -h - 1.6, w + 1.2, 1.8); c.restore(); }
  }
  function tri(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r * 1.75); c.lineTo(x - r, y); c.lineTo(x + r, y); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,28,36,0.95)'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); }
  function line(c, x1, y1, x2, y2, col, w, dash) { c.save(); c.lineCap = dash ? 'butt' : 'round'; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = 'rgba(10,24,30,0.72)'; c.lineWidth = w + 3; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }

  function drawMap(c, t, L) {
    const E = FC.EQ, ex = M.x(E.lo), ey = M.y(E.la), sx = M.x(FC.ST.lo), sy = M.y(FC.ST.la), B = { lo: MX, hi: MX + MW };
    c.drawImage(MAP, MX, MY); tqLine(c, M, [[S.lo0, E.la], [S.lo1, E.la]], 'rgba(12,28,36,0.6)', 4.6, [8, 5]); tqLine(c, M, [[S.lo0, E.la], [S.lo1, E.la]], YEL, 2.4, [8, 5]);
    mapWaves(c, L.wv); if (L.ep > 0.9) esStar(c, ex, ey, 13, '#ff4d4d'); tri(c, sx, sy + 5, 7);
    c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(MX, MY, MW, MH);
    text(c, tr('宜蘭測站', 'Yilan station'), sx - 14, sy + 36, WHT, 'right', B); text(c, tr('剖面線', 'Section'), MX + MW - 12, ey + 36, YEL, 'right', B);
    if (L.ep > 0.9) text(c, tr('震央', 'Epicentre'), ex + 18, ey - 14, RED, 'left', B);
    text(c, tr('地圖（從上面看）', 'Map (from above)'), MX, 52, DIM, 'left', { plate: false });
  }

  function drawBlock(c, t, L) {
    const E = en(), B = { lo: X0 + 3, hi: X1 + DX }, N = { plate: false };
    text(c, tr('← 西', '← W'), X0, 30, DIM, 'left', N); text(c, tr('剖面（從側面看，北緯 24.74°）', 'Side view along 24.74°N'), (X0 + X1 + DX) / 2, 30, YEL, 'center', N); text(c, tr('東 →', 'E →'), X1 + DX, 30, DIM, 'right', N);
    c.drawImage(BLK, X0, OY); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.4 + 0.35 * Math.sin(t * 1.3 + i * Math.PI); c.drawImage(GLT[i], X0, OY); } c.globalAlpha = 1;
    if (L.f > 0) { slip(L.f); c.drawImage(SLP.cv, X0 + (EX - X0 - PR | 0), OY + (EY - OY - PR | 0)); }
    /* 深度刻度 */
    c.lineWidth = 1; [20, 40, 60, 80].forEach(d => { c.strokeStyle = 'rgba(246,243,234,0.3)'; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(X0, fcSY(d)); c.lineTo(X1, fcSY(d)); c.stroke(); }); c.setLineDash([]);
    waves(c, L.wv); town(c, t, L.wv);
    /* 斷層破裂：從震源往兩端裂開、發光，之後留下裂縫 */
    if (L.f > 0) { const k = smooth(0, 0.8, L.f), hot = L.f < 1 ? 1 : L.wv > 0 ? 1 - smooth(0, 0.55, L.wv) : (L.cur && L.cur.n === 'waves' ? 1 : 0); c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      crack(c, k); c.strokeStyle = 'rgba(30,12,8,0.9)'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = `rgba(255,150,70,${0.55 + 0.45 * hot})`; c.lineWidth = 1.8; c.stroke();
      if (hot > 0) { c.globalCompositeOperation = 'lighter'; const fl = 0.78 + 0.22 * Math.sin(t * 46); for (const [w, a] of [[17, 0.16], [9, 0.3], [3.4, 0.95]]) { crack(c, k); c.strokeStyle = `rgba(255,${w > 5 ? 150 : 236},${w > 5 ? 60 : 170},${a * hot * fl})`; c.lineWidth = w; c.stroke(); } kBlob(c, '#ffd27a', EX, EY, 46 + 44 * L.f, 0.85 * hot * fl); }
      c.restore(); esStar(c, EX, EY, 9 + 5 * L.f, '#ff4d4d'); }
    tri(c, TX, topY(TX, 0) + 1, 7);
    for (const d of [20, 40, 60, 80]) text(c, d + ' km', X0 + 8, fcSY(d) - 6, WHT, 'left', N);
    { const q = text(c, tr('宜蘭測站', 'Yilan station'), X0 + 12, Y0 + 32, WHT, 'left', B); lead(c, q.x + q.w, q.y + 12, TX - 9, Y0 + 1, WHT); }
    text(c, tr('海', 'Sea'), 850, 80, '#e2f6ff', 'center', N);
    if (L.ep > 0) { const y = lerp(EY, Y0, L.ep); line(c, EX, EY - 14, EX, y, '#ffffff', 2.6, [9, 6]);
      if (L.ep < 0.98) { c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(10,24,30,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(EX, y - 11); c.lineTo(EX - 8, y + 4); c.lineTo(EX + 8, y + 4); c.closePath(); c.stroke(); c.fill(); }
      if (L.ep > 0.9) { const p = (t * 0.6) % 1; c.strokeStyle = `rgba(255,96,96,${0.9 * (1 - p)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(EX, Y0, 9 + 22 * p, 4 + 9 * p, 0, 0, TAU); c.stroke(); } }
    if (L.seg > 0) { line(c, TX + 6, Y0 + 6, EX - 6, Y0 + 6, CYAN, 3.2); line(c, EX - 6, EY - 12, TX + 4, Y0 + 5, PNK, 3.2); line(c, EX + 3, EY - 14, EX + 3, Y0 + 3, YEL, 3.6);
      const Q = { size: 24 }; text(c, '①', EX - 18, 208, YEL, 'center', Q); text(c, '②', 588, 236, PNK, 'center', Q); text(c, '③', 619, Y0 + 38, CYAN, 'center', Q); }
    if (L.ep > 0.9) { c.fillStyle = '#ff4d4d'; c.strokeStyle = '#fff4dd'; c.lineWidth = 2; c.beginPath(); c.arc(EX, Y0, 7, 0, TAU); c.fill(); c.stroke(); text(c, tr('震央（在地表）', 'Epicentre (surface)'), EX + 16, Y0 + 32, RED, 'left', B); }
    if (L.f > 0) text(c, tr('震源', 'Focus'), EX + 24, EY + 40, RED, 'left', B);
    if (L.ms > 0) { const y = lerp(Y0, EY, L.ms), d = (y - Y0) / KP; for (let k = 0; k <= 70; k += 10) { if (fcSY(k) > y + 0.5) break; line(c, EX + 3, fcSY(k), EX + 15, fcSY(k), YEL, 2.4); }
      if (L.ms < 1) { c.fillStyle = YEL; c.strokeStyle = 'rgba(10,24,30,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(EX + 6, y); c.lineTo(EX + 21, y - 8); c.lineTo(EX + 21, y + 8); c.closePath(); c.stroke(); c.fill(); }
      const v = L.ms >= 1 ? '76.8' : d.toFixed(0); text(c, tr(`震源深度 ${v} 公里`, `Focal depth ${v} km`), EX + 28, clamp(y + 8, Y0 + 72, 300), YEL, 'left', B);
      if (L.ms >= 1) { const hy = Math.hypot(tqKm(FC.ST.lo, FC.ST.la, FC.EQ.lo, FC.EQ.la), DEP); text(c, E ? ['To Yilan station:', `slant, ${hy.toFixed(0)} km`] : ['到宜蘭測站是', `斜線，約 ${hy.toFixed(0)} 公里`], 634, 336, PNK, 'right', B); } }
    text(c, tr('水平、垂直同一個比例；岩層是示意，錯動放大了', 'One scale both ways; layers sketched, slip enlarged'), (X0 + X1 + DX) / 2, Y1 + 29, DIM, 'center', { plate: false, lo: 374, hi: W });
  }

  function report(c, L) {   /* 一張紙本的地震報告：蓋在地圖下半部 */
    const bw = 364, bh = 214, bx = 8, by = 286 + (1 - smooth(0, 1, L.rp)) * 26; c.save(); c.globalAlpha = L.rp;
    c.fillStyle = 'rgba(6,18,24,0.45)'; e_rr(c, bx + 5, by + 6, bw, bh, 6); c.fill(); const g = c.createLinearGradient(bx, by, bx, by + bh); g.addColorStop(0, '#fbf8ee'); g.addColorStop(1, '#ece5d2'); c.fillStyle = g; e_rr(c, bx, by, bw, bh, 6); c.fill(); c.fillStyle = '#1f5a6e'; e_rr(c, bx, by, bw, 36, 6); c.fill(); c.fillRect(bx, by + 24, bw, 12);
    const E = en(), N = { plate: false, lo: bx, hi: bx + bw }, x = bx + 10, INK = '#1d2b26', HL = '#a3361b', R = E ? [['CWB Report No. 109072', WHT], ['10 Dec 2020  21:19:58.4', INK], ['24.74°N, 122.03°E', INK], ['→ location = epicentre', HL], ['Focal depth: 76.8 km', INK], ['Local magnitude: 6.7', INK], ['→ a number, no level', HL]] : [['中央氣象局地震報告 第 109072 號', WHT], ['109 年 12 月 10 日', INK], ['21 時 19 分 58.4 秒', INK], ['北緯 24.74°、東經 122.03°', INK], ['→ 這個位置＝震央', HL], ['地震深度：76.8 公里（震源深度）', INK], ['芮氏規模：6.7（沒有「級」）', INK]];
    R.forEach(([s, col], i) => text(c, s, x, by + 27 + i * 29 + (i ? 2 : 0), col, 'left', N)); c.restore();
  }

  /* ══════════ 接上原檔（labDraw 每格呼叫 L.cfg.draw）══════════ */
  const L0 = LABS.fc, old = L0.cfg.draw, ST = window.FC2 = { stat: 'wait', err: null };
  const jobs = [buildMap, buildBlock]; let gen = null;
  function step(ms) { const e = performance.now() + ms; while (jobs.length || gen) { if (!gen) gen = jobs.shift()(); const s = performance.now(); if (gen.next().done) gen = null; ST.slice = Math.max(ST.slice || 0, performance.now() - s); if (performance.now() > e) break; } return !gen && !jobs.length; }
  L0.cfg.draw = function (c, t, dt, L) {
    if (ST.err) return old(c, t, dt, L);
    c.save();
    try {
      if (ST.stat !== 'new' && step(9)) ST.stat = 'new';   /* 貼圖分小段算；還沒算好前先用舊畫面 */
      if (ST.stat !== 'new') { c.restore(); return old(c, t, dt, L); }
      board(c); drawMap(c, t, L); drawBlock(c, t, L); if (L.rp > 0) report(c, L);
      text(c, tr('資料：中央氣象局地震報告；海岸線 Natural Earth；山與海底起伏是示意', 'Data: CWB earthquake report; coastlines: Natural Earth; relief is a sketch'), 480, H - 9, DIM, 'center', { plate: false });
      c.restore();
    } catch (e) { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[fc 重畫] 改用舊畫法', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, YB), 0, 0); old(c, t, 0, L); }
  };
})();
