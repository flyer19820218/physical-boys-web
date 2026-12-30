/* ==================================================================
   earth_taiwan_quake_4 分頁二「真實的臺灣地震地圖」寫實重畫（2026-12-30）
   只換畫面：地震資料 TQ.eq、投影 QM.M／QM.PF、分區 QM.Z、次數 qmCount、中位數 qmMed、步驟、按鈕、狀態欄位（L.yr／zn／pf／pl）、點擊區、節奏全部沿用原檔；畫錯時自動退回原本的 qmDraw。
   底圖：做法跟分頁一（island_1229）相同——海岸線＝原檔 Natural Earth，海溝＝原檔 Bird (2003)；山的高低、海的深淺是「示意起伏」，不是實測網格。底圖刻意調暗，讓地震點看得清楚。
   地震點：顏色＝tqDepthCol(深度) 不變；大小仍隨規模線性變大，只是整體放大一點並加深色外框。
   ================================================================== */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.qm || typeof QM === 'undefined' || typeof TQ === 'undefined' || typeof qmCount !== 'function' || typeof tqTrench !== 'function') return;
  const W = QM.W, H = QM.H, YB = QM.B, TAU = Math.PI * 2;
  const WHT = '#f6f3ea', YEL = '#ffe066', ORG = '#ffd08a', PNK = '#ffc0dc', CYAN = '#bfefff';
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

  /* ══════════ 一、地圖（範圍、投影都照 QM.M／QM.MB）══════════ */
  const M = QM.M, [LO0, LO1, LA0, LA1] = QM.MB, MX = Math.round(M.x(LO0)), MY = Math.round(M.y(LA1)), MW = Math.round(M.x(LO1)) - MX, MH = Math.round(M.y(LA0)) - MY, F = M.k / 72;   /* F：跟分頁一地圖的比例 */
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
  const P = QM.PF, PX = lo => P.x + (lo - P.lo0) / (P.lo1 - P.lo0) * P.w, PY = d => P.y + d / P.d1 * P.h;
  let MAP = null, BND = null, SECT = null, KEY = null;
  function* buildMap() {
    const N = MW * MH, mc = canvas(MW, MH), m = mc.getContext('2d', { willReadFrequently: true }); m.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? m.lineTo(mx(lo), my(la)) : m.moveTo(mx(lo), my(la)))); m.closePath(); }); m.fillStyle = '#fff'; m.fill('evenodd');
    const A = m.getImageData(0, 0, MW, MH).data, land = new Uint8Array(N), DL = new Float32Array(N), DS = new Float32Array(N); for (let o = 0; o < N; o++) { land[o] = A[o * 4 + 3] > 110 ? 1 : 0; DL[o] = land[o] ? 1e3 : 0; DS[o] = land[o] ? 0 : 1e3; } yield;
    for (const D of [DL, DS]) { for (let j = 1; j < MH; j++) for (let i = 1; i < MW - 1; i++) { const o = j * MW + i; D[o] = Math.min(D[o], D[o - 1] + 1, D[o - MW] + 1, D[o - MW - 1] + 1.41, D[o - MW + 1] + 1.41); } for (let j = MH - 2; j >= 0; j--) for (let i = MW - 2; i > 0; i--) { const o = j * MW + i; D[o] = Math.min(D[o], D[o + 1] + 1, D[o + MW] + 1, D[o + MW + 1] + 1.41, D[o + MW - 1] + 1.41); } yield; }
    const E = new Float32Array(N), q = [0, 0], VAL = TQ_VALLEY.map(p => [p[0], p[1], 0]), MAN = TQ_D.MANILA.map(p => [p[0], p[1], 1]), RYU = TQ_D.RYUKYU.slice(3).map((p, i) => [p[0], p[1], Math.min(1, 0.4 + i * 0.3)]), GAG = [[123.02, 23.05, 0.5], [122.98, 22, 1], [122.95, 20, 1]], U = 0.0105 * F;   /* U：公尺 → 像素高度（起伏誇大） */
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
        near(MAN, x, la, q); if (q[1]) d += 750 * Math.exp(-((q[0] / 0.13) ** 2)) * smooth(21.95, 21.5, la);
        near(RYU, x, la, q); d += 900 * q[1] * Math.exp(-((q[0] / 0.12) ** 2)) * smooth(122.2, 122.7, lo);
        near(GAG, x, la, q); d -= 2000 * q[1] * Math.exp(-((q[0] / 0.09) ** 2)) * smooth(23.25, 22.9, la);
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
      const m0 = (K2[0] + K2[1] + K2[2]) / 3, m1 = (K[0] + K[1] + K[2]) / 3; for (let e = 0; e < 3; e++) { k = lerp(lerp(K2[e], m0, 0.12) * ks * 0.74, lerp(K[e], m1, 0.3) * kl * 0.8, al) * gr; D[o * 4 + e] = clamp(k, 14, 235); } D[o * 4 + 3] = 255;
    } }
    c.putImageData(im, 0, 0);
    /* 海岸線：細細一道暗邊 */
    c.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.closePath(); }); c.strokeStyle = 'rgba(232,240,226,0.6)'; c.lineWidth = 1; c.stroke(); yield;
    /* 板塊交界（畫法照原檔） */
    BND = canvas(MW, MH); const b = BND.getContext('2d'), MM = { x: mx, y: my }, V = TQ_VALLEY; b.shadowColor = 'rgba(14,22,30,0.95)'; b.shadowBlur = 4;
    for (let i = 0; i < 2; i++) { tqTrench(b, MM, TQ_D.RYUKYU.slice(1), '#ffffff', -1); tqTrench(b, MM, TQ_D.MANILA, '#ffffff', 1); tqLine(b, MM, [[121.78, 24.26], [121.62, 23.98]], '#ffffff', 2.6, [6, 5]); tqLine(b, MM, V, '#ffffff', 3); tqLine(b, MM, [V[V.length - 1], [120.85, 22.15], TQ_D.MANILA[0]], '#ffffff', 2.6, [6, 5]); }
    /* 剖面的地表：取底圖北緯 23.55～23.75° 的平均高低（公尺；海是負的） */
    const T = new Float32Array(P.w + 1); for (let i = 0; i <= P.w; i++) { const gx = clamp(Math.round(mx(P.lo0 + i / P.w * (P.lo1 - P.lo0))), 0, MW - 1); let s = 0, n = 0; for (let j = Math.round(my(23.75)); j <= my(23.55); j++) { const e = E[j * MW + gx]; s += e > 0 ? e / U : e / U / 0.62; n++; } T[i] = s / n; }
    yield; SECT = rockCut(P.w, P.h, 40, x => T[Math.round(x)], 7.5, P.h / P.d1); yield;
    KEY = rockCut(230, 250, 34, x => T[Math.round(40 + x * 1.25)], 7.5, 2.5); yield;
    MAP = cv;
  }
  /* 切開的地層：上面是地表（山高放大）、海水照剖面的深度比例，下面是岩石（只有質感，不代表實測的地層） */
  function rockCut(w, h, up, top, km, dk) {
    const cv = canvas(w, h + up), c = cv.getContext('2d'), im = c.createImageData(w, h + up), D = im.data;
    for (let x = 0; x < w; x++) {
      const e = top(x) / 1000, e1 = top(Math.min(w - 1, x + 2)) / 1000, land = e > 0.012, yT = up - (land ? Math.max(1.5, e * km + nz(x / 5, 2, 205) * Math.min(4, e * 3)) : e * dk);
      for (let y = 0; y < h + up; y++) {
        const o = (y * w + x) * 4, yy = y + 0.5; let r, g, b, a = 255;
        if (yy < yT) { if (land || y < up) { if (yT - yy < 1 && land) { r = 92; g = 112; b = 66; a = 255 * (1 - yT + yy); } else continue; } else { const q = (yy - up) / 14; r = lerp(64, 22, q); g = lerp(146, 74, q); b = lerp(178, 118, q); } }
        else {
          const d = yy - yT, q = clamp((yy - up) / h, 0, 1), cr = Math.abs(nz(x / 30 + y / 80, y / 38, 211)), k = 1 + nz(x / 1.5, y / 1.5, 213) * 0.16 + nz(x / 7, y / 5, 215) * 0.16 + nz(x / 60, y / 26, 217) * 0.3 - (cr < 0.011 && nz(x / 44, y / 44, 219) > 0.02 ? 0.22 : 0);
          r = lerp(86, 50, q) * k; g = lerp(74, 38, q) * k; b = lerp(62, 40, q) * k;
          if (land && d < 3) { const s = 1 + clamp((e1 - e) * 2.2, -0.3, 0.4); r = lerp(96, r, d / 5) * s; g = lerp(122, g, d / 5) * s; b = lerp(66, b, d / 5) * s; } else if (land && yy < up) { r *= 1.25; g *= 1.25; b *= 1.2; } else if (!land && d < 2.5) { r = 128; g = 120; b = 98; }
        }
        D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = a;
      }
    }
    c.putImageData(im, 0, 0); return cv;
  }

  /* ══════════ 二、地震點 ══════════ */
  const rad = m => 2.1 + (m - 4.5) * 2.1, EDGE = 'rgba(8,18,26,0.9)';
  function dot(c, x, y, r, col) { c.fillStyle = EDGE; c.beginPath(); c.arc(x, y, r + 1, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (r > 3.6) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x - r * 0.32, y - r * 0.34, r * 0.26, 0, TAU); c.fill(); } }
  /* 已經點上去的年份存成一張圖，每格只要貼一次 */
  const DC = canvas(MW, MH), dx = DC.getContext('2d'); let upto = 0;
  function dots(c, yr, t) {
    const E = TQ.eq, Y = yr < 2024 ? Math.floor(yr) : 9999; if (upto > 0 && E[upto - 1].y >= Y) { dx.clearRect(0, 0, MW, MH); upto = 0; }
    while (upto < E.length && E[upto].y < Y && E[upto].y <= yr) { const q = E[upto++]; dot(dx, mx(q.lo), my(q.la), rad(q.m), tqDepthCol(q.d)); }
    c.drawImage(DC, MX, MY); const p = yr - Math.floor(yr);
    for (let i = upto; i < E.length && E[i].y <= yr; i++) { const q = E[i], x = M.x(q.lo), y = M.y(q.la), r = rad(q.m), col = tqDepthCol(q.d); dot(c, x, y, r + 1.5, col); const a = c.globalAlpha; c.globalAlpha = a * 0.9 * (1 - p); c.strokeStyle = col; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, r + 2 + (6 + r * 2) * p, 0, TAU); c.stroke(); c.globalAlpha = a; }
  }
  const prof = TQ.eq.map((q, i) => [q, i]).filter(([q]) => !(q.la < P.la0 || q.la > P.la1 || q.lo < P.lo0 || q.lo > P.lo1 || q.d > P.d1 || q.d === 10 || q.d === 33 || q.d === 35));   /* 篩選條件照原檔 */
  const CNT = qmCount(), MED = qmMed('w');

  /* ══════════ 三、文字與版面（一律 22px 以上）══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x, y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)), lo = (o.lo || 8) + 7, hi = (o.hi || W - 8) - 7; let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, lo, Math.max(lo, hi - w));
    if (o.plate !== false) { c.fillStyle = 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col; S.forEach((s, i) => { const q = c.measureText(s).width; c.fillText(s, al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14, y: y - sz * 0.93, h: lh * (S.length - 1) + sz * 1.24 };
  }
  const board = c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#122f3b'); g.addColorStop(1, '#0f2530'); c.fillStyle = g; c.fillRect(0, 0, W, H); };

  const N = { plate: false }, RX = 412, DEP = [15, 50, 100, 200];

  function drawMap(c, L, t) {
    const E = en(), ZN = QM.ZN; c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip(); c.drawImage(MAP, MX, MY);
    if (L.pf > 0) { c.globalAlpha = L.pf; c.fillStyle = 'rgba(255,224,102,0.13)'; c.fillRect(M.x(P.lo0), M.y(P.la1), M.x(P.lo1) - M.x(P.lo0), M.y(P.la0) - M.y(P.la1)); c.globalAlpha = 1; }
    if (L.yr >= 2000) dots(c, L.yr, t);
    if (L.pl > 0) { c.globalAlpha = L.pl; c.drawImage(BND, MX, MY); c.globalAlpha = 1; }
    const box = (x, y, w, h, r, col, lw, dash, off) => { for (const [k, q] of [['rgba(8,18,26,0.7)', lw + 2.4], [col, lw]]) { c.setLineDash(dash); c.lineDashOffset = off; c.strokeStyle = k; c.lineWidth = q; e_rr(c, x, y, w, h, r); c.stroke(); } c.setLineDash([]); };
    if (L.pf > 0) { c.globalAlpha = L.pf; box(M.x(P.lo0), M.y(P.la1), M.x(P.lo1) - M.x(P.lo0), M.y(P.la0) - M.y(P.la1), 1, YEL, 2.4, [6, 4], 0); c.globalAlpha = 1; }
    if (L.zn > 0) { c.globalAlpha = L.zn; for (const k in QM.Z) { const b = QM.Z[k]; box(M.x(b[0]), M.y(b[3]), M.x(b[1]) - M.x(b[0]), M.y(b[2]) - M.y(b[3]), 12, ZN[k][2], 3, [9, 6], -t * 12); } }
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(MX, MY, MW, MH);
    const B = { lo: MX + 3, hi: MX + MW - 3 };
    if (L.zn > 0) { c.save(); c.globalAlpha = L.zn; text(c, tr(`西部 ${CNT.w}`, `West ${CNT.w}`), M.x(120) + 5, M.y(22.4) + 26, ZN.w[2], 'left', B); text(c, tr(`東部 ${CNT.e}`, `East ${CNT.e}`), M.x(122.6) - 5, M.y(21.9) + 26, ZN.e[2], 'right', B); text(c, tr(`東北部 ${CNT.ne}`, `North-east ${CNT.ne}`), M.x(123.2) - 5, M.y(25.6) - 11, ZN.ne[2], 'right', B); c.restore(); }
    if (L.pl > 0) { c.save(); c.globalAlpha = L.pl; text(c, E ? ['Ryukyu', 'Trench'] : '琉球海溝', M.x(122.95), M.y(23.15) + (E ? 6 : 12), WHT, 'center', B); text(c, E ? ['Manila', 'Trench'] : '馬尼拉海溝', M.x(119.85), M.y(21.7) + (E ? 0 : 8), WHT, 'center', B); c.restore(); }
  }

  /* 開始時的大圖例：左邊切開的地層＝震源深度，右邊＝規模 */
  function bigKey(c, a) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; const x = 440, y = 168;
    text(c, tr('顏色＝震源深度', 'Colour = focal depth'), x, 118, YEL, 'left', N); c.drawImage(KEY, x, y - 34); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1.5; c.strokeRect(x, y, 230, 250);
    DEP.forEach((d, i) => { const Y = y + 42 + i * 56; if (i) { c.strokeStyle = 'rgba(246,243,234,0.22)'; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(x, Y - 28); c.lineTo(x + 230, Y - 28); c.stroke(); c.setLineDash([]); } dot(c, x + 34, Y, 10, tqDepthCol(d)); text(c, ['0～30 km', '30～70 km', '70～150 km', tr('150 km 以上', 'over 150 km')][i], x + 62, Y + 8, WHT, 'left', N); });
    text(c, tr('點越大＝規模越大', 'Bigger dot ='), 706, 118, YEL, 'left', N); if (en()) text(c, 'bigger magnitude', 706, 145, YEL, 'left', N);
    c.fillStyle = 'rgba(8,24,30,0.5)'; e_rr(c, 706, y, 214, 250, 8); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.stroke();
    [4.5, 5.3, 6.1, 7.1].forEach((m, i) => { const Y = y + 42 + i * 56; dot(c, 744, Y, rad(m), '#e6e2d4'); text(c, tr(`規模 ${m}`, `M ${m}`), 776, Y + 8, WHT, 'left', N); });
    c.restore();
  }
  /* 之後的小圖例（兩行） */
  function smallKey(c, a) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; let x = RX; const put = (r, col, s, y) => { dot(c, x + 8, y - 8, r, col); const q = text(c, s, x + 19, y, WHT, 'left', N); x = q.x + q.w + 4; };
    let q = text(c, tr('深度 km', 'Depth km'), x, 88, '#cfdad5', 'left', N); x = q.x + q.w + 6; DEP.forEach((d, i) => put(7, tqDepthCol(d), ['0～30', '30～70', '70～150', tr('150 以上', '150+')][i], 88));
    x = RX; q = text(c, tr('點越大＝規模越大', 'Bigger dot = bigger magnitude'), x, 119, '#cfdad5', 'left', N); x = q.x + q.w + 8; [4.5, 5.5, 6.5].forEach(m => put(rad(m), '#e6e2d4', String(m), 119)); c.restore();
  }
  function bars(c, L, a) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; const mxn = Math.max(CNT.w, CNT.e, CNT.ne), x0 = 548;
    ['e', 'ne', 'w'].forEach((k, i) => { const y = 176 + i * 76, w = 290 * CNT[k] / mxn * Math.min(1, L.zn * 1.4), col = QM.ZN[k][2], g = c.createLinearGradient(0, y, 0, y + 42); g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, col); g.addColorStop(1, e_darken(col, 0.35));
      c.fillStyle = 'rgba(8,24,30,0.55)'; e_rr(c, x0, y, 290, 42, 5); c.fill(); c.fillStyle = g; e_rr(c, x0, y, w, 42, 5); c.fill(); text(c, tr(QM.ZN[k][0], QM.ZN[k][1]), x0 - 12, y + 29, col, 'right', N); text(c, tr(`${CNT[k]} 次`, `${CNT[k]}`), x0 + w + 12, y + 29, WHT, 'left', { plate: false, hi: 960 }); });
    text(c, tr('各區的地震次數（當場從資料數出來）', 'Earthquakes per zone (counted from the data)'), RX, 440, '#cfdad5', 'left', N); c.restore();
  }
  function profile(c, L, a) {
    if (a <= 0) return; const E = en(); c.save(); c.globalAlpha = a;
    const g = c.createLinearGradient(0, P.y - 40, 0, P.y); g.addColorStop(0, 'rgba(120,170,190,0)'); g.addColorStop(1, 'rgba(120,170,190,0.35)'); c.fillStyle = g; c.fillRect(P.x, P.y - 40, P.w, 40); c.drawImage(SECT, P.x, P.y - 40);
    [25, 50, 75].forEach((d, i) => { c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(P.x, PY(d)); c.lineTo(P.x + P.w, PY(d)); c.stroke(); c.setLineDash([]); text(c, `${d} km`, P.x + 6, PY(d) - 6, '#dfe6df', 'left', N); });
    text(c, tr('深度', 'Depth'), P.x + 6, P.y + 25, '#dfe6df', 'left', N); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(P.x, P.y, P.w, P.h);
    c.save(); c.beginPath(); c.rect(P.x, P.y - 6, P.w, P.h + 6); c.clip(); const n = Math.floor(TQ.eq.length * Math.min(1, L.pf * 1.3)); for (const [q, i] of prof) { if (i >= n) break; dot(c, PX(q.lo), PY(q.d), rad(q.m), tqDepthCol(q.d)); } c.restore();
    text(c, tr('← 西', '← West'), P.x + 2, P.y - 14, WHT, 'left', N); text(c, tr('東 →', 'East →'), P.x + P.w - 2, P.y - 14, WHT, 'right', N); text(c, tr('臺灣', 'Taiwan'), E ? 532 : 516, P.y - 14, YEL, 'left', N);
    if (L.pf > 0.8) { c.globalAlpha = a * smooth(0.8, 0.92, L.pf); text(c, tr(`西部中位數 ${MED} km：很淺`, `West median ${MED} km: shallow`), P.x + 10, P.y + P.h - 9, '#ffb347', 'left'); text(c, tr('往東越來越深', 'Deeper to the east'), P.x + P.w - 10, P.y + P.h - 40, '#55c8ff', 'right'); c.globalAlpha = a; }
    const k1 = 1 - smooth(0, 0.45, L.pl), k2 = smooth(0.45, 1, L.pl);   /* 說明：最後一步縮成一行，讓出結論的位置 */
    if (k1 > 0) { c.globalAlpha = a * k1; text(c, E ? ['Quakes without a measured depth (USGS fills', 'in 10, 33 or 35 km) are left out. Heights exaggerated.'] : ['深度沒有精確測定的地震（USGS 先填 10、33', '或 35 km）不畫進剖面；地表的山高是放大的示意'], RX, 446, '#cfdad5', 'left', N); }
    if (k2 > 0) { c.globalAlpha = a * k2; text(c, tr('深度沒測準的（先填 10、33、35 km）不畫；山高放大', 'Unmeasured depths (10, 33, 35 km) left out'), RX, 442, '#cfdad5', 'left', N); text(c, tr('地震集中在兩板塊推擠的交界附近', 'Quakes cluster where the plates collide'), RX, 470, YEL, 'left', N); text(c, tr('推擠方向西北—東南 → 山脈、斷層大多南北向', 'Push is NW–SE → mountains, faults run N–S'), RX, 497, WHT, 'left', N); }
    c.restore();
  }

  function drawAll(c, L, t) {
    board(c); drawMap(c, L, t);
    const n = TQ.eq.length; let k = 0; if (L.yr >= 2000) { k = n; if (L.yr < 2024) { k = 0; while (k < n && TQ.eq[k].y <= L.yr) k++; } }
    text(c, L.yr < 2000 ? tr('2000～2023 年，規模 4.5 以上', '2000–2023, magnitude 4.5+') : tr(`${Math.min(2023, Math.floor(L.yr))} 年　累計 ${k} 次`, `${Math.min(2023, Math.floor(L.yr))}: ${k} so far`), L.zn > 0 ? RX : lerp(440, RX, L.zn), 56, YEL, 'left', { plate: false, size: 26 });
    const z = Math.max(L.zn, L.pf); bigKey(c, 1 - smooth(0, 0.25, z)); smallKey(c, smooth(0.2, 0.45, z)); bars(c, L, smooth(0.2, 0.5, L.zn) * (1 - smooth(0, 0.18, L.pf))); profile(c, L, smooth(0.12, 0.35, L.pf));
    text(c, tr('資料：USGS 地震目錄（2000～2023，規模 4.5 以上）；海岸線 Natural Earth；起伏為示意', 'Data: USGS catalogue (2000–2023, M 4.5+); coastlines: Natural Earth; relief is a sketch'), 480, 526, '#cfdad5', 'center', N);
  }

  /* ══════════ 接上原檔（labDraw 每格呼叫 L.cfg.draw）══════════ */
  const L0 = LABS.qm, old = L0.cfg.draw, ST = window.QM2 = { stat: 'wait', err: null }; let gen = null;
  function step(ms) { const e = performance.now() + ms; if (!gen) gen = buildMap(); for (;;) { const s = performance.now(), r = gen.next(); ST.slice = Math.max(ST.slice || 0, performance.now() - s); if (r.done) return true; if (performance.now() > e) return false; } }
  const fail = e => { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[qm 重畫] 改用舊畫法', e); };
  L0.cfg.draw = function (c, t, dt, L) {
    if (ST.err) return old(c, t, dt, L);
    c.save();
    try {
      if (ST.stat !== 'new' && step(9)) ST.stat = 'new';   /* 底圖分小段算；還沒算好前先用舊畫面 */
      if (ST.stat !== 'new') { c.restore(); return old(c, t, dt, L); }
      drawAll(c, L, t); c.restore();
    } catch (e) { fail(e); for (let i = 0; i < 6; i++) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, YB), 0, 0); old(c, t, 0, L); }
  };
})();
