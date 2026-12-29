/* ==================================================================
   earth_taiwan_quake_4 分頁一「臺灣島長出來」寫實重畫（2026-12-30）
   只換畫面：步驟、按鈕、狀態欄位（L.pl／ar／view／Q／now／emg）、點擊區、節奏、投影 TW.M、海岸線與海溝資料、剖面幾何（twTop／twE…）全部沿用原檔；畫錯時自動退回原本的 twDraw。
   地圖：海岸線＝原檔 Natural Earth，海溝＝原檔 Bird (2003)；山的高低、海的深淺是依一般地理知識做的「示意起伏」（主要山脈走向、海峽淺、太平洋側深），不是實測網格。
   剖面：每個像素用原檔的幾何函式判斷屬於哪一塊岩石，再查岩石貼圖；山地先用「雨滴侵蝕」刻出河谷（只算一次），之後只跟著 Q 抬高。
   ================================================================== */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.tw || typeof TW === 'undefined' || typeof twTop !== 'function' || typeof tqProj !== 'function') return;
  const W = TW.W, H = TW.H, X0 = TW.X0, X1 = TW.X1, YT = TW.YT, YS = TW.YS, YB = TW.B, TAU = Math.PI * 2;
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

  /* ══════════ 一、地圖（範圍、投影都照 TW.M／TW.MB）══════════ */
  const M = TW.M, [LO0, LO1, LA0, LA1] = TW.MB, MX = Math.round(M.x(LO0)), MY = Math.round(M.y(LA1)), MW = Math.round(M.x(LO1)) - MX, MH = Math.round(M.y(LA0)) - MY;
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
  let MAP = null, INS = null, BND = null, PLT = null;
  function* buildMap() {
    const N = MW * MH, mc = canvas(MW, MH), m = mc.getContext('2d', { willReadFrequently: true }); m.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? m.lineTo(mx(lo), my(la)) : m.moveTo(mx(lo), my(la)))); m.closePath(); }); m.fillStyle = '#fff'; m.fill('evenodd');
    const A = m.getImageData(0, 0, MW, MH).data, land = new Uint8Array(N), DL = new Float32Array(N), DS = new Float32Array(N); for (let o = 0; o < N; o++) { land[o] = A[o * 4 + 3] > 110 ? 1 : 0; DL[o] = land[o] ? 1e3 : 0; DS[o] = land[o] ? 0 : 1e3; } yield;
    for (const D of [DL, DS]) { for (let j = 1; j < MH; j++) for (let i = 1; i < MW - 1; i++) { const o = j * MW + i; D[o] = Math.min(D[o], D[o - 1] + 1, D[o - MW] + 1, D[o - MW - 1] + 1.41, D[o - MW + 1] + 1.41); } for (let j = MH - 2; j >= 0; j--) for (let i = MW - 2; i > 0; i--) { const o = j * MW + i; D[o] = Math.min(D[o], D[o + 1] + 1, D[o + MW] + 1, D[o + MW + 1] + 1.41, D[o + MW - 1] + 1.41); } yield; }
    const E = new Float32Array(N), q = [0, 0], VAL = TQ_VALLEY.map(p => [p[0], p[1], 0]), MAN = TQ_D.MANILA.map(p => [p[0], p[1], 1]), RYU = TQ_D.RYUKYU.slice(3).map((p, i) => [p[0], p[1], Math.min(1, 0.4 + i * 0.3)]), GAG = [[123.02, 23.05, 0.5], [122.98, 22, 1], [122.95, 20, 1]], U = 0.0105;   /* U：公尺 → 像素高度（起伏誇大） */
    for (let j = 0; j < MH; j++) { if (j % 8 === 7) yield; const la = M.la(j + 0.5 + MY); for (let i = 0; i < MW; i++) {
      const o = j * MW + i, lo = M.lo(i + 0.5 + MX), x = lo * TQ_COS; let h;
      if (land[o]) {
        const wx = i + nz(i / 13, j / 13, 3) * 9, wy = j + nz(i / 13, j / 13, 5) * 9, rg = (1 - 2 * Math.abs(nz(wx / 17, wy / 21, 7))) * 0.6 + (1 - 2 * Math.abs(nz(wx / 8, wy / 9, 9))) * 0.4;   /* 0～1，尖山脊 */
        if (lo > 119.9 && lo < 122.1 && la < 25.4 && la > 21.8) {
          let s = 0; for (const [P, w] of RIDGES) { near(P, x, la, q); const g = q[1] * Math.exp(-Math.pow(q[0] / w, 2.2)); s += g * g * g; }
          h = Math.cbrt(s); near(VAL, x, la, q); const v = 1 - 0.95 * Math.exp(-((q[0] / 0.034) ** 2)); h = h * (0.6 + 0.66 * rg) * v + 25 + 70 * smooth(0, 40, DL[o]);
        } else if (lo < 120.5) { const inl = smooth(3, 75, DL[o]); h = 30 + inl * (260 + 900 * rg * rg + 700 * (nz((i + j) / 60, (j - i) / 26, 11) + 0.2)) ; h = Math.max(30, h); }
        else h = 90 + 330 * smooth(0, 6, DL[o]) * (0.5 + rg);
        h *= smooth(-1, 3.2, DL[o]);
        E[o] = h * U;
      } else {
        let d = dpAt(lo + nz(i / 34, j / 34, 13) * 0.22, la + nz(i / 34, j / 34, 15) * 0.22);
        near(MAN, x, la, q); if (q[1]) d += 750 * Math.exp(-((q[0] / 0.13) ** 2)) * smooth(21.95, 21.5, la);
        near(RYU, x, la, q); d += 900 * q[1] * Math.exp(-((q[0] / 0.12) ** 2)) * smooth(122.2, 122.7, lo);
        near(GAG, x, la, q); d -= 2000 * q[1] * Math.exp(-((q[0] / 0.09) ** 2)) * smooth(23.25, 22.9, la);
        const rf = smooth(250, 1800, d); const u = i * 0.81 + j * 0.59 + nz(i / 19, j / 19, 27) * 16, v = j * 0.81 - i * 0.59 + nz(i / 19, j / 19, 29) * 16; d += rf * (fbm(u / 40, v / 24, 21) * 520 + (0.5 - Math.abs(nz(u / 17, v / 10, 25)) * 2) * 130);
        E[o] = -Math.max(6, d) * smooth(-1, d > 700 ? 9 : 5, DS[o]) * U * 0.62;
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
      for (let e = 0; e < 3; e++) { k = lerp(K2[e] * ks, K[e] * kl, al) * gr; D[o * 4 + e] = clamp(k, 14, 250); } D[o * 4 + 3] = 255;
    } }
    c.putImageData(im, 0, 0);
    /* 海岸線：細細一道暗邊 */
    c.beginPath(); TQ.land.forEach(r => { r.forEach(([lo, la], i) => (i ? c.lineTo(mx(lo), my(la)) : c.moveTo(mx(lo), my(la)))); c.closePath(); }); c.strokeStyle = 'rgba(28,44,40,0.55)'; c.lineWidth = 0.9; c.stroke(); yield;
    /* 小地圖：同一張圖縮小（原檔的小投影：左上 119.6°E、25.6°N，每度 32 px） */
    const I = TW.IN, k = 32 / M.k, im2 = tqProj(I.x + 6, I.y + 6, 119.6, 25.6, 32), sx = mx(im2.lo(I.x)), sy = my(im2.la(I.y)); INS = canvas(I.w * 2, I.h * 2); const ic = INS.getContext('2d'); ic.imageSmoothingQuality = 'high'; ic.drawImage(cv, sx, sy, I.w / k, I.h / k, 0, 0, I.w * 2, I.h * 2);
    /* 板塊顏色（照原檔的範圍）與交界線 */
    PLT = canvas(MW, MH); const p = PLT.getContext('2d'); p.fillStyle = 'rgba(255,170,70,0.2)'; p.fillRect(0, 0, MW, MH); const ring = () => { p.beginPath(); tqPSRing(LO1, LA0).forEach(([lo, la], i) => (i ? p.lineTo(mx(lo), my(la)) : p.moveTo(mx(lo), my(la)))); p.closePath(); }; ring(); p.globalCompositeOperation = 'destination-out'; p.fillStyle = '#fff'; p.fill(); p.globalCompositeOperation = 'source-over'; p.fillStyle = 'rgba(255,120,185,0.36)'; p.fill();
    BND = canvas(MW, MH); const b = BND.getContext('2d'), MM = { x: mx, y: my }, V = TQ_VALLEY, draw = (col, w) => { tqLine(b, MM, [[121.78, 24.26], [121.62, 23.98]], col, w, [6, 5]); tqLine(b, MM, V, col, w + 0.4); tqLine(b, MM, [V[V.length - 1], [120.85, 22.15], TQ_D.MANILA[0]], col, w, [6, 5]); };
    b.shadowColor = 'rgba(14,22,30,0.95)'; b.shadowBlur = 4; for (let i = 0; i < 2; i++) { tqTrench(b, MM, TD_RY(), '#ffffff', -1); tqTrench(b, MM, TQ_D.MANILA, '#ffffff', 1); draw('#ffffff', 2.6); }
    MAP = cv;
  }

  /* ══════════ 二、剖面 ══════════ */
  const CX = W / 2, HZ = 58, KZ = 300, BH = YB - YT;   /* 地平線、遠近比例 */
  const WG = 350, RX = 130, GX = WG + RX, GZ = 540;     /* 山地高度格：前 350 格＝楔形（臺灣），後 130 格＝島弧 */
  const northEnd = Z => 1 - smooth(330, 525, Z);
  const ARC = [0, 118, 262, 455, 690];
  let REL = null, MAN = null, SEA = null, GL = null, TX = null;
  function* buildRelief() {
    const E = new Float32Array(GX * GZ), B0 = new Float32Array(GX), xw = twXw(1), xs = twXs(1); for (let i = 0; i < GX; i++) B0[i] = YS - twTop(1, i < WG ? xw + i : xs + i - WG);
    for (let j = 0; j < GZ; j++) { if (j % 40 === 39) yield; for (let i = 0; i < GX; i++) {
      const wx = i + nz(i / 48, j / 48, 41) * 40, wz = j + nz(i / 48, j / 48, 43) * 40, r = (p, s) => 1 - 2 * Math.abs(nz(wx / p, wz / (p * 1.3), s)), e = clamp((B0[i] + 6) / 120, 0, 1), vl = 1 - 0.9 * Math.exp(-(((i - WG) / 15) ** 2)), side = i > WG ? 0.62 : 1;
      const n = r(58, 45) * r(58, 45) * 0.62 + r(28, 47) * 0.32 + r(13, 49) * 0.12 + nz(i / 110, j / 70, 51) * 0.4; E[j * GX + i] = B0[i] + Math.pow(e, 0.6) * (n - 0.5) * 96 * vl * side;
    } }
    yield* erode(E, GX, GZ, 46000, 33391); 
    for (let it = 0; it < 12; it++) { if (it % 3 === 2) yield; const f = it & 1; for (let jj = 1; jj < GZ - 1; jj++) { const j = f ? GZ - 1 - jj : jj; for (let ii = 1; ii < GX - 1; ii++) { const o = j * GX + (f ? GX - 1 - ii : ii); for (const [n, t] of [[1, 1.6], [-1, 1.6], [GX, 1.25], [-GX, 1.25]]) { const d = E[o] - E[o + n] - t; if (d > 0) { E[o] -= d * 0.24; E[o + n] += d * 0.24; } } } } }
    soften(E, GX, GZ); yield;
    const R = new Float32Array(GX * GZ), SH = new Float32Array(GX * GZ), SL = new Float32Array(GX * GZ), N1 = new Float32Array(GX * GZ);
    for (let j = 0; j < GZ; j++) { if (j % 60 === 59) yield; for (let i = 0; i < GX; i++) {
      const o = j * GX + i, gx = (E[j * GX + Math.min(GX - 1, i + 1)] - E[j * GX + Math.max(0, i - 1)]) / 2, gz = (E[Math.min(GZ - 1, j + 1) * GX + i] - E[Math.max(0, j - 1) * GX + i]) / 2, l = Math.sqrt(1 + gx * gx + gz * gz); let sh = 0; for (let k = 2; k < 24; k += 3) { const I = i - k; if (I < 0) break; const h = E[Math.max(0, j - (k >> 2)) * GX + I] - E[o] - k * 0.92; if (h > sh) sh = h; }
      R[o] = E[o] - B0[i]; SL[o] = 1 - 1 / l; SH[o] = clamp(0.36 + Math.max(0, (gx * 0.86 + gz * 0.2 + 0.55) / l) * (1 - 0.6 * smooth(0, 7, sh)) * 1.0, 0.42, 1.42); N1[o] = nz(i / 7, j / 6, 61) + nz(i / 1.6, j / 1.6, 63) * 0.5;
    } }
    REL = { R, SH, SL, N1 };
  }
  function* buildTex() {
    /* 岩石顆粒（1024 × 256）：g 細顆粒、b 層理 */
    const g = new Float32Array(1024 * 256), b = new Float32Array(1024 * 256); for (let j = 0; j < 256; j++) { if (j % 32 === 31) yield; for (let i = 0; i < 1024; i++) { const o = j * 1024 + i, cr = Math.abs(nz(i / 26 + j / 70, j / 34, 71)); g[o] = nz(i / 1.5, j / 1.4, 73) * 0.15 + nz(i / 6, j / 5, 75) * 0.13 + nz(i / 46, j / 30, 77) * 0.17 - (cr < 0.012 && nz(i / 40, j / 40, 79) > 0.05 ? 0.13 : 0); b[o] = nz(i / 70, j / 2.3, 81) * 0.22 + nz(i / 120, j / 6, 83) * 0.2; } }
    TX = { g, b }; yield;
    /* 地函：固態岩石，平滑底色＋很淡的紋理 */
    const h = YB - YS, S = canvas(W, h), m = S.getContext('2d'), im = m.createImageData(W, h), D = im.data; for (let y = 0; y < h; y++) { if (y % 60 === 59) yield; const p = y / h, C = [lerp(112, 186, p), lerp(46, 88, p), lerp(32, 48, p)]; for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, k = 1 + fbm(x / 130, y / 70, 85) * 0.085 + nz(x / 1.7, y / 1.7, 87) * 0.035; for (let e = 0; e < 3; e++) D[o + e] = C[e] * k; D[o + 3] = 255; } } m.putImageData(im, 0, 0); MAN = S; yield;
    /* 天空與往北延伸的海面 */
    const sh = YS - YT + 4, T = canvas(W, sh), s = T.getContext('2d'), si = s.createImageData(W, sh), Q = si.data, G = [canvas(W, sh), canvas(W, sh)], gi = G.map(c => c.getContext('2d').createImageData(W, sh));
    for (let y = 0; y < sh; y++) { if (y % 40 === 39) yield; const Y = y + YT; for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; let r, gg, bb;
      if (Y < HZ) { const p = (Y - YT) / (HZ - YT); r = lerp(112, 186, p); gg = lerp(168, 214, p); bb = lerp(196, 224, p); }
      else { const q = Math.max(0.004, (Y + 0.5 - HZ) / (YS - HZ)), Z = KZ * (1 / q - 1), X = CX + (x - CX) / q, far = Math.pow(1 - q, 2.4), w = nz(X / 26, Z / 9, 91) * 0.6 + nz(X / 9, Z / 3.4, 93) * 0.5, big = nz(X / 240, Z / 160, 95), sw = smooth(520, -200, X) * 0.55, k = 1 + (w * 0.24 + big * 0.16) * smooth(0.02, 0.35, q);
        r = lerp(lerp(26, 58, sw) * k, 176, far * 0.86); gg = lerp(lerp(98, 142, sw) * k, 208, far * 0.86); bb = lerp(lerp(142, 164, sw) * k, 218, far * 0.86);
        for (let e = 0; e < 2; e++) { const gl = smooth(0.24, 0.42, nz(X / 15 + e * 31, Z / 3.6, 97 + e * 2) + nz(X / 60, Z / 30, 99) * 0.3) * smooth(0.06, 0.4, q); gi[e].data[o] = 226; gi[e].data[o + 1] = 246; gi[e].data[o + 2] = 250; gi[e].data[o + 3] = gl * 105; } }
      Q[o] = r; Q[o + 1] = gg; Q[o + 2] = bb; Q[o + 3] = 255; } }
    s.putImageData(si, 0, 0); G.forEach((c, i) => c.getContext('2d').putImageData(gi[i], 0, 0)); SEA = T; GL = G;
  }

  const BC = canvas(W, BH), bx = BC.getContext('2d', { willReadFrequently: true }); let IM = null, drawn = -1, cost = 0, skip = false;
  const PN = 1100, P0 = new Float32Array(PN), P1 = new Float32Array(PN), PB = -60, TOPF = new Float32Array(W + 1);   /* 原檔的地表剖面：P1 有島弧、P0 沒有島弧 */
  const SED = [[204, 176, 122], [158, 122, 98], [212, 198, 164], [130, 138, 118]];   /* 砂岩、頁岩、石灰岩、粉砂岩（沿用原檔 SED 的色調） */
  function block(Q) {
    if (Q === drawn) return; if (cost > 9 && !skip && drawn >= 0 && Q < 1 && Math.abs(Q - drawn) < 0.02) { skip = true; return; } skip = false; drawn = Q; const t0 = performance.now();
    if (!IM) IM = bx.createImageData(W, BH); const D = IM.data; new Uint32Array(D.buffer).fill(0);
    const xw = twXw(Q), xs = twXs(Q), xa = twXa(Q), yv = twYv(Q), y0 = twPsp(Q, xs), { R, SH, SL, N1 } = REL;
    for (let i = 0; i < PN; i++) { const x = i + PB; P1[i] = twTop(Q, x); P0[i] = x < xs ? P1[i] : kLerp(yv, kLerp(yv, YS + 80, twSS((x - xs - 70) / 90)), twSS((x - xs) / 30)); }
    const aW = clamp((twEu(xw) - twPk(Q)) / (twEu(twXw(1)) - twPk(1)), 0, 1), joined = smooth(0.6, 0.95, Q), WS = WG / (xs - xw), xmax = xa + 88;
    /* ── 往北延伸的陸地：每一欄由近往遠走，近的擋住遠的 ── */
    const seaY = YS - HZ;
    for (let Z = 0.6, Zp = 0, first = true; Z < 860; first = false) {
      if (first) { YI.fill(0); for (let x = X0; x < X1; x++) YI[x] = Math.min(YS, Math.ceil(twTop(Q, x + 0.5))); }
      const q = KZ / (KZ + Z), shx = 0.2 * Z + nz(Z / 70, 1, 101) * 34 - nz(0, 1, 101) * 34, ne = northEnd(Z), zr = 0.12 + 0.88 * smooth(2, 26, Z), hz = 0.5 * smooth(60, 860, Z); let m = 0; for (const a of ARC) m = Math.max(m, Math.exp(-(((Z - a) / 34) ** 2)) * (1 - 0.1 * (a / 200))); m = Math.max(m * (Z > 330 ? 1 - joined : 1), joined * ne * (0.62 + 0.38 * m)); if (Z < 8) m = lerp(1, m, Z / 8);
      const gz = Math.min(GZ - 1, Z | 0) * GX, sl = Math.max(X0, Math.ceil(CX + (xw - 16 + shx - CX) * q)), sr = Math.min(X1 - 1, Math.floor(CX + (xmax + shx - CX) * q)), wob = nz(Z / 24, 5, 103) * 26 * smooth(0, 30, Z);
      const ySea = HZ + seaY * q;
      for (let x = sl; x <= sr; x++) {
        const X = CX + (x + 0.5 - CX) / q - shx; let pf = X - PB + (X < xs ? wob * smooth(xs, xs - 60, X) : 0); if (pf < 0) pf = 0; else if (pf > PN - 2) pf = PN - 2; const i = pf | 0, w = pf - i; let h1 = P1[i] + (P1[i + 1] - P1[i]) * w, gu, am;
        if (X < xs) { gu = (X - xw) * WS; am = aW * zr * Math.min(1, 1.1 / WS); h1 = 262 - (262 - h1) * ne; } else { const h0 = P0[i] + (P0[i + 1] - P0[i]) * w; h1 = h0 + (h1 - h0) * m; h1 = 262 - (262 - h1) * (h1 < YS + 60 && joined > 0 ? lerp(1, ne, joined) : 1); gu = WG + X - xs; am = zr * m; }
        const o = gz + clamp(gu, 0, GX - 1 | 0) | 0; let Y = h1 - R[o] * am; if (Y < 88) Y = 88 - (88 - Y) * 0.3; const dep = Y - YS, vf = Math.exp(-(((gu - WG - 6) / 20) ** 2)) * joined * smooth(46, 26, -dep); let sy, yn;
        if (dep > 0) { sy = ySea; } else sy = HZ + (Y - HZ) * q;
        yn = Math.ceil(sy); if (yn < YT) yn = YT; const yi = YI[x]; if (yn >= yi) continue;
        let r, g, b, a = 255;
        if (dep > 0) { if (dep > 15) { YI[x] = yn; continue; } const k = 1 - dep / 15; r = 120 + 70 * smooth(0.82, 1, k); g = 196 + 26 * smooth(0.82, 1, k); b = 196; a = 215 * k * k; }
        else {
          const el = -dep, n1 = N1[o], st = SL[o], sh = 1 + (SH[o] - 1) * Math.min(1, am * 1.3 + 0.12), fo = smooth(3, 15, el + n1 * 14), ro = clamp(smooth(74, 122, el + n1 * 34) * 0.85 + smooth(0.34, 0.52, st) * smooth(26, 80, el) * 0.55, 0, 1), bc = smooth(3.2, 0.6, el);
          r = lerp(lerp(150, 74, fo), 158, ro); g = lerp(lerp(166, 108, fo), 142, ro); b = lerp(lerp(98, 60, fo), 118, ro); r = lerp(r, 206, bc); g = lerp(g, 192, bc); b = lerp(b, 148, bc); r = lerp(r, 172, vf); g = lerp(g, 184, vf); b = lerp(b, 108, vf); const k = lerp(sh, 1, vf * 0.8) * (1 + n1 * 0.22); r *= k; g *= k; b *= k;
        }
        r = lerp(r, 158, hz); g = lerp(g, 192, hz); b = lerp(b, 206, hz);
        for (let y = yn; y < yi; y++) { const p = ((y - YT) * W + x) * 4; D[p] = r; D[p + 1] = g; D[p + 2] = b; D[p + 3] = a; }
        if (a === 255 && yn > YT) { const p = ((yn - 1 - YT) * W + x) * 4; D[p] = r; D[p + 1] = g; D[p + 2] = b; D[p + 3] = 255 * clamp(yn - sy, 0, 1); }
        YI[x] = yn;
      }
      Zp = Z; Z += 0.9 + Z * 0.0105;
    }
    /* ── 切面 ── */
    const { g: TG, b: TB } = TX, offP = 300 * Q - 200;
    for (let x = X0; x < X1; x++) {
      const xx = x + 0.5, top = twTop(Q, xx), e = twE(Q, xx), ct = twCt(xx), oc = twSS((xx - 250) / 180), ln = xx < xs ? -1e9 : y0 + (xx - xs) / 0.8, pb = Math.min(YS + 168, e - 0.5); TOPF[x] = top;
      /* 海水的正面：看得到水裡慢慢變暗的海底斜坡 */
      if (top > YS) for (let y = YS; y < top; y++) { const q = clamp((y + 0.5 - HZ) / (top - HZ), 0.2, 1), Z = KZ * (1 / q - 1), v = Math.exp(-Z / 46), X = CX + (xx - CX) / q, dy = (y - YS) / 95, n = TG[(Z & 255) * 1024 + ((X + 2048) & 1023)] * 1.6, p = ((y - YT) * W + x) * 4, f = v * 0.62; D[p] = lerp(lerp(46, 16, dy), 128 * (1 + n), f); D[p + 1] = lerp(lerp(124, 56, dy), 134 * (1 + n), f); D[p + 2] = lerp(lerp(158, 94, dy), 118 * (1 + n), f); D[p + 3] = 255; }
      const yA = Math.max(YT, Math.floor(top)), yE = Math.min(YB, Math.ceil(e + 100)), wt = xx < xs ? top : Math.min(e, Math.max(top, ln)), th = Math.max(1, e - wt), sq = clamp(smooth(0.02, 0.7, Q), 0, 1), s = xs - xx;
      for (let y = yA; y < yE; y++) {
        const yy = y + 0.5; let r, g, b, k, a = 255;
        if (yy >= e || xx < xw) {   /* 歐亞板塊：地殼 → 地函頂部的硬岩 */
          const d = yy - e, v = clamp(d * 1.6, 0, 255) | 0, o = v * 1024 + x; if (d < 0) { if (yy < top) continue; }
          if (d < ct) { const f = d / ct; r = lerp(200 - 38 * f, 138, oc); g = lerp(174 - 40 * f, 120, oc); b = lerp(136 - 32 * f, 102, oc); k = 1 + TG[o] * 1.1 + TB[o] * 0.5 * (1 - oc) * (1 - 0.9 * f); if (ct - d < 1.6) k *= 0.62; }
          else { r = 118; g = 100; b = 78; k = 1 + TG[o] * 0.7; k *= 1.04 - 0.2 * (d - ct) / (101 - ct); }
          if (e + 100 - yy < 0) continue; if (e + 100 - yy < 1) a = 255 * (e + 100 - yy); if (d < 1.8) k *= xx > xw ? 0.55 : 1.12;
        } else if (yy < ln) {   /* 菲律賓海板塊 */
          if (yy >= pb) continue; const d = yy - top, u = clamp(xx + offP, 0, 1023) | 0, land = clamp((YS + 78 - top) / 60, 0, 1), o = (clamp(land > 0 ? yy - YT - 90 : d * 1.5, 0, 255) | 0) * 1024 + u;
          if (d < 24) { r = lerp(98, 116, land); g = lerp(118, 108, land); b = lerp(134, 104, land); k = 1 + TG[o] * 1.15 + TB[o] * 0.4 * (1 - land); if (24 - d < 1.6) k *= lerp(0.62, 1, land); } else { const ig = land * smooth(110, 24, d); r = lerp(92, 116, ig); g = lerp(100, 108, ig); b = lerp(92, 104, ig); k = (1 + TG[o] * 0.8) * (1.05 - 0.2 * clamp(d / 170, 0, 1)); }
          if (ln - yy < 2.4) k *= 0.5; if (pb - yy < 1) a = 255 * clamp(pb - yy, 0, 1);
        } else {   /* 臺灣：被擠厚、擠彎的沉積岩 */
          const f0 = clamp((yy - wt) / th, 0, 1), am = Math.min(11 * sq, 0.12 * th), fd = am * (Math.sin(s / 13 + yy / 46) + 0.5 * Math.sin(s / 7.3 + 1.3 - yy / 60)) * 4 * f0 * (1 - f0), f = clamp(f0 + fd / th, 0, 0.9999), Lz = f * 8, L = Lz | 0, C = SED[L & 3], fr = Lz - L, u = clamp(s + 520, 0, 1023) | 0;
          const lam = TB[(f * 250 | 0) * 1024 + u]; r = C[0]; g = C[1]; b = C[2]; k = (1 + TG[(255 - Math.abs(255 - (y - YT))) * 1024 + u] * 1.1 + lam) * (1.05 - 0.2 * f0); if (fr * th / 8 < 1.1 && L) k *= 0.72; if (L > 3) k *= 0.92;
        }
        if (yy - top < 2.2 && top >= YS) k *= 1.14; if (y === yA && top > YT) a = Math.min(a, 255 * clamp(y + 1 - top, 0, 1)) ;
        const p = ((y - YT) * W + x) * 4; if (a < 255 && D[p + 3] > 0) { const w = a / 255, z = 1 - w; D[p] = r * k * w + D[p] * z; D[p + 1] = g * k * w + D[p + 1] * z; D[p + 2] = b * k * w + D[p + 2] * z; if (D[p + 3] < 255) D[p + 3] = Math.max(a, D[p + 3]); } else { D[p] = r * k; D[p + 1] = g * k; D[p + 2] = b * k; D[p + 3] = a; }
      }
    }
    bx.putImageData(IM, 0, 0); cost = cost * 0.8 + (performance.now() - t0) * 0.2; ST.ms = cost; ST.mx = Math.max(ST.mx || 0, performance.now() - t0);   /* 機器較慢時，移動中改成兩格重算一次 */
  }
  const YI = new Int16Array(W + 1);

  function magma(c, Q, t) {   /* 隱沒板塊上方冒上來的岩漿（時機照原檔：Q < 0.9，0.6 起變淡） */
    const k = 1 - clamp((Q - 0.6) / 0.3, 0, 1); if (k <= 0) return; const xs = twXs(Q), x = Math.max(twXa(Q) + 6, xs + (YS + 98 - twPsp(Q, xs)) * 0.8 + 32), yb = Math.min(YB + 10, twE(Q, x) - 6, twPsp(Q, xs) + (x - xs) / 0.8 - 4), yt = YS + 98; if (yb - yt < 4) return; c.save(); c.globalAlpha = k;
    c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff8a3a', x, yt, 30, 0.4); c.globalCompositeOperation = 'source-over';
    c.lineCap = 'round'; for (const [w, col] of [[9, 'rgba(120,34,18,0.55)'], [5, 'rgba(255,128,44,0.75)'], [2, 'rgba(255,214,120,0.8)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 12; i++) { const y = lerp(yb, yt, i / 12), X = x + Math.sin(y / 15 + 1) * 3.2; i ? c.lineTo(X, y) : c.moveTo(X, y); } c.stroke(); }
    const g = c.createRadialGradient(x - 3, yt - 3, 2, x, yt, 17); g.addColorStop(0, '#ffd77a'); g.addColorStop(0.55, '#ff8a36'); g.addColorStop(1, '#b63c1c'); c.fillStyle = g; c.beginPath(); c.ellipse(x, yt, 18, 9, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(80,24,14,0.6)'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1, y = lerp(yb, yt, ph); kBlob(c, '#fff0b0', x + Math.sin(y / 15 + 1) * 3.2, y, 7, 0.95 * Math.min(1, 6 * ph, 6 * (1 - ph))); }
    c.restore();
  }

  /* ══════════ 文字與標示（一律 22px 以上）══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x, y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)), lo = (o.lo || 8) + 7, hi = (o.hi || W - 8) - 7; let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, lo, Math.max(lo, hi - w));
    if (o.plate !== false) { c.fillStyle = 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col; S.forEach((s, i) => { const q = c.measureText(s).width; c.fillText(s, al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14, y: y - sz * 0.93, h: lh * (S.length - 1) + sz * 1.24 };
  }
  function lead(c, x1, y1, x2, y2, col) { c.save(); c.lineCap = 'round'; for (const [k, w] of [['rgba(10,28,34,0.75)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = col; c.strokeStyle = 'rgba(10,28,34,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x2, y2, 4.2, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  function arrow(c, x1, y1, x2, y2, col, w) {   /* 立體感的箭頭：深色外框＋亮面 */
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = w * 2.7; c.save(); c.translate(x1, y1); c.rotate(a); c.beginPath(); c.moveTo(0, -w * 0.42); c.lineTo(L - h, -w * 0.62); c.lineTo(L - h, -w * 1.4); c.lineTo(L, 0); c.lineTo(L - h, w * 1.4); c.lineTo(L - h, w * 0.62); c.lineTo(0, w * 0.42); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,26,32,0.85)'; c.lineWidth = 4; c.stroke(); const g = c.createLinearGradient(0, -w * 1.4, 0, w * 1.4); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.45, col); g.addColorStop(1, e_darken(col, 0.28)); c.fillStyle = g; c.fill(); c.restore();
  }
  const board = c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#122f3b'); g.addColorStop(1, '#0f2530'); c.fillStyle = g; c.fillRect(0, 0, W, H); };

  function drawMap(c, L, t, a) {
    const E = en(); c.save(); c.globalAlpha = 1; c.drawImage(MAP, MX, MY); a = clamp(1 - 3 * (1 - a), 0, 1);   /* 切換時底圖不變暗，字先淡掉 */
    if (L.pl > 0) { c.globalAlpha = L.pl; c.drawImage(PLT, MX, MY); c.drawImage(BND, MX, MY); }
    c.globalAlpha = 1; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(MX, MY, MW, MH); c.globalAlpha = a;
    /* 左邊：高低圖例 */
    const lx = 40, ly = 112, lh = 236, g = c.createLinearGradient(0, ly, 0, ly + lh), st = (p, C, k) => g.addColorStop(p, `rgb(${C.slice(1).map(v => Math.round(v * (k || 1))).join()})`); st(0, LC[6]); st(0.12, LC[5]); st(0.24, LC[3]); st(0.42, LC[1]); st(0.498, LC[0]); st(0.502, OC[0]); st(0.62, OC[2]); st(0.78, OC[5]); st(1, OC[8]); c.fillStyle = g; e_rr(c, lx, ly, 30, lh, 6); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 1.5; c.stroke();
    const N = { plate: false }; text(c, tr('高低圖例', 'Height key'), lx, 88, YEL, 'left', N);
    [[ly + 20, tr('高山', 'High peaks')], [ly + 100, tr('平地', 'Lowland')], [ly + 146, tr('淺海', 'Shallow sea')], [ly + lh - 8, tr('深海', 'Deep sea')]].forEach(([y, s]) => text(c, s, lx + 42, y, WHT, 'left', N));
    text(c, E ? ['Relief is a', 'simplified sketch'] : ['山與海底的', '起伏是示意圖'], lx, ly + lh + 44, '#cfdad5', 'left', N);
    /* 右邊：北方 */
    c.fillStyle = WHT; c.beginPath(); c.moveTo(838, 92); c.lineTo(824, 134); c.lineTo(838, 124); c.closePath(); c.fill(); c.fillStyle = '#8fa9b0'; c.beginPath(); c.moveTo(838, 92); c.lineTo(852, 134); c.lineTo(838, 124); c.closePath(); c.fill(); text(c, tr('北', 'N'), 838, 82, WHT, 'center', N);
    if (L.pl > 0) { c.globalAlpha = a * L.pl; [['rgb(240,168,84)', tr('歐亞板塊', 'Eurasian')], ['rgb(222,120,180)', E ? 'Philippine Sea' : '菲律賓海板塊']].forEach(([col, s], i) => { c.fillStyle = col; e_rr(c, 730, 182 + i * 36, 22, 22, 4); c.fill(); text(c, s, 762, 201 + i * 36, WHT, 'left', N); });
      tqTrench(c, { x: v => v, y: v => v }, [[728, 272], [754, 272]], '#ffffff', 1); text(c, tr('海溝', 'Trench'), 762, 279, WHT, 'left', N); e_ln(c, 728, 308, 754, 308, '#ffffff', 3); text(c, E ? 'Land boundary' : '陸上的交界', 762, 315, WHT, 'left', N); c.globalAlpha = a; }
    const B = { lo: MX, hi: MX + MW };
    if (L.pl > 0.5) {
      c.globalAlpha = a * smooth(0.5, 0.8, L.pl); text(c, tr('歐亞板塊', 'Eurasian Plate'), M.x(118.9), M.y(25.2), ORG, 'center', B); text(c, E ? ['Philippine', 'Sea Plate'] : '菲律賓海板塊', M.x(123.3), E ? (L.now > 0 ? 440 : 408) : M.y(21.1), PNK, 'center', B); text(c, tr('琉球海溝', 'Ryukyu Trench'), M.x(123.6), E ? 226 : M.y(23.95), WHT, 'center', B); text(c, tr('馬尼拉海溝', 'Manila Trench'), M.x(118.92), M.y(20.9), WHT, 'center', B);
      if (!L.now) { const q = text(c, tr('花東縱谷', 'Huadong Valley'), M.x(123.1), E ? 186 : M.y(24.95), WHT, 'center', B); lead(c, q.x + 4, q.y + q.h - 2, M.x(121.45), M.y(23.74), WHT); }
      c.globalAlpha = a;
    }
    if (L.ar > 0 && L.now < 0.5) { const k = L.ar * (1 - 2 * L.now), ph = (t * 0.8) % 1, sx = M.x(123.3), sy = M.y(21.9), ex = M.x(122.25), ey = M.y(22.9); c.globalAlpha = a * k; arrow(c, lerp(sx, ex, ph * 0.2), lerp(sy, ey, ph * 0.2), lerp(sx, ex, 0.8 + ph * 0.2), lerp(sy, ey, 0.8 + ph * 0.2), YEL, 9); text(c, E ? ['about 7–8', 'cm a year'] : ['每年約', '7～8 公分'], MX + MW - 14, 322, YEL, 'right', B); c.globalAlpha = a; }
    if (L.now > 0.5) { c.globalAlpha = a * (L.now - 0.5) * 2; const lab = (s, lo, la, x, y, col, al) => { const q = text(c, s, x, y, col, al, al === 'left' ? B : { lo: 252 }); lead(c, al === 'left' ? q.x : q.x + q.w, y - 7, M.x(lo), M.y(la), col); };
      lab(tr('中央山脈', 'Central Range'), 121.26, 23.92, 424, 232, YEL, 'right'); lab(tr('花東縱谷', 'Huadong Valley'), 121.37, 23.5, 541, 304, WHT, 'left'); lab(tr('海岸山脈', 'Coastal Range'), 121.36, 23.2, 541, 334, CYAN, 'left'); lab(tr('綠島', 'Green Island'), 121.49, 22.66, 541, 364, '#ffd0e0', 'left'); lab(tr('蘭嶼', 'Orchid Island'), 121.55, 22.05, 541, 394, '#ffd0e0', 'left'); }
    c.restore();
  }

  function drawSection(c, L, t, a) {
    const Q = L.Q, E = en(), xs = twXs(Q), xa = twXa(Q), xw = twXw(Q); block(Q); const D = Math.max(0, drawn);
    c.save(); c.globalAlpha = a; c.save(); c.beginPath(); c.rect(X0, YT, X1 - X0, YB - YT); c.clip();
    c.drawImage(MAN, 0, YS); c.drawImage(SEA, 0, YT); for (let i = 0; i < 2; i++) { c.globalAlpha = a * (0.45 + 0.4 * Math.sin(t * 1.3 + i * Math.PI)); c.drawImage(GL[i], Math.sin(t * 0.5 + i * 2) * 3, YT); } c.globalAlpha = a;
    c.drawImage(BC, 0, YT); magma(c, D, t);
    /* 水面線、切面頂端的草 */
    c.lineJoin = 'round'; for (const [w, col, dy] of [[3.4, 'rgba(180,228,240,0.35)', 1], [1.6, 'rgba(236,250,255,0.9)', 0]]) { c.beginPath(); let on = false; for (let x = X0; x < X1; x += 3) { if (TOPF[x] > YS + 1) { const y = YS + dy + Math.sin(x * 0.09 - t * 2) * 1.1; on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; } else on = false; } c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    c.beginPath(); { let on = false; for (let x = X0; x < X1; x += 2) { if (TOPF[x] < YS - 1) { on ? c.lineTo(x, TOPF[x] + 0.6) : c.moveTo(x, TOPF[x] + 0.6); on = true; } else on = false; } } c.strokeStyle = 'rgba(66,84,44,0.9)'; c.lineWidth = 2.6; c.stroke();
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1.5; c.strokeRect(X0, YT, X1 - X0, YB - YT);

    /* 標籤（出現的時機照原檔） */
    a = c.globalAlpha = clamp(3 * a - 2, 0, 1);
    const B = { lo: X0 + 4, hi: X1 - 4 }, grow = L.cur && L.cur.n === 'grow';
    text(c, tr('歐亞板塊', 'Eurasian Plate'), 110, YS + 74, ORG, 'center', B);
    text(c, Q < 1 ? [tr('菲律賓海板塊', 'Philippine Sea Plate'), tr('每年約 7～8 公分', 'about 7–8 cm a year')] : tr('菲律賓海板塊', 'Philippine Sea Plate'), 936, YS + 138, PNK, 'right', B);
    if (Q < 1) { const ph = (t * 20) % 30; arrow(c, 932 - ph * 0.6, YS + 92, 876 - ph * 0.6, YS + 92, '#ffffff', 6.5); }
    text(c, tr('軟流圈', 'Asthenosphere'), 120, YB - 18, '#ffe1cf', 'center', B);
    const s1 = 1 - smooth(0.26, 0.3, Q), s2 = smooth(0.34, 0.4, Q); if (s1 > 0) { c.globalAlpha = a * s1; text(c, tr('海', 'Sea'), 490, YS + 54, CYAN, 'center'); } if (s2 > 0) { c.globalAlpha = a * s2; text(c, tr('海', 'Sea'), 872, YS + 46, CYAN, 'center'); } c.globalAlpha = a;
    if (Q < 0.5) { const s = E ? ['Luzon Arc', '(volcanic islands)'] : '呂宋島弧（火山島）', q = text(c, s, xa, 88, '#ffd0e0', 'center', B); lead(c, xa - 14, q.y + q.h, xa - 14, YS - 32, '#ffd0e0'); }
    if (Q < 0.85 && grow) text(c, E ? ['Subducting', 'Eurasian Plate'] : '隱沒的歐亞板塊', Math.min(820, xa + 90), Math.min(twE(Q, xa + 90) + 52, YB - (E ? 38 : 14)), ORG, 'center', B);
    if (Q >= 0.25) { const xp = lerp(xw, xs, 0.62), yp = Math.min(twWedge(Q, xp), YS), y = Math.max(64, yp - 18), xr = Math.max(xp - 42, 312), q = text(c, Q > 0.6 ? tr('中央山脈', 'Central Range') : tr('臺灣', 'Taiwan'), xr, y, YEL, 'right', B); lead(c, q.x + q.w, y - 6, xp - 3, yp - 1, YEL); if (L.emg > 0 && Q < 0.45) text(c, tr('露出海面了！', 'Above the sea!'), xr, y - 33, YEL, 'right', B); }
    if (Q > 0.75) { c.globalAlpha = a * (Q - 0.75) * 4; let q = text(c, tr('花東縱谷', 'Huadong Valley'), xs + 26, 112, WHT, 'center', B); lead(c, xs + 2, q.y + q.h, xs + 2, twTop(Q, xs + 2) - 3, WHT); q = text(c, tr('海岸山脈', 'Coastal Range'), xa + 106, 150, CYAN, 'left', B); lead(c, q.x, 144, xa + 20, twPsp(Q, xa + 20) - 2, CYAN); c.globalAlpha = a; }
    /* 上緣：方向與時間 */
    const T = Math.round(800 * (1 - Q) / 50) * 50, N = { plate: false };
    text(c, tr('← 西（臺灣海峽）', '← West (Taiwan Strait)'), X0, 29, '#cfdad5', 'left', N); text(c, tr('東（太平洋）→', 'East (Pacific) →'), X1, 29, '#cfdad5', 'right', N);
    text(c, Q >= 1 ? tr('現在', 'Today') : tr(`約 ${T} 萬年前`, `About ${(T / 100).toFixed(1)} million years ago`), 486, 29, YEL, 'center', { plate: false, size: 24 });
    /* 小地圖：剖面的位置 */
    const I = TW.IN, m = tqProj(I.x + 6, I.y + 6, 119.6, 25.6, 32); c.save(); c.beginPath(); c.rect(I.x, I.y, I.w, I.h); c.clip(); c.drawImage(INS, I.x, I.y, I.w, I.h); tqLine(c, m, TW.SEC, 'rgba(20,28,32,0.8)', 5.5); tqLine(c, m, TW.SEC, YEL, 3); c.restore(); c.strokeStyle = YEL; c.lineWidth = 2; c.strokeRect(I.x, I.y, I.w, I.h);
    text(c, tr('剖面位置', 'Section line'), I.x + I.w / 2, I.y + I.h + 25, YEL, 'center', B);
    c.restore();
  }

  /* ══════════ 接上原檔（labDraw 每格呼叫 L.cfg.draw）══════════ */
  const L0 = LABS.tw, old = L0.cfg.draw, ST = window.TW2 = { stat: 'wait', err: null };
  const jobs = [buildMap, buildTex, buildRelief]; let gen = null;
  function step(ms) { const e = performance.now() + ms; while (jobs.length || gen) { if (!gen) gen = jobs.shift()(); const s = performance.now(); if (gen.next().done) gen = null; ST.slice = Math.max(ST.slice || 0, performance.now() - s); if (performance.now() > e) break; } return !gen && !jobs.length; }
  const fail = e => { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[tw 重畫] 改用舊畫法', e); };
  L0.cfg.draw = function (c, t, dt, L) {
    if (ST.err) return old(c, t, dt, L);
    c.save();
    try {
      if (ST.stat !== 'new' && step(L.view > 0 && MAP ? 1e6 : 9)) ST.stat = 'new';   /* 貼圖分小段算；還沒算好前先用舊畫面 */
      if (!MAP) { c.restore(); return old(c, t, dt, L); }
      board(c); if (L.view < 1) drawMap(c, L, t, 1 - L.view); if (L.view > 0) drawSection(c, L, t, L.view);
      const N = { plate: false }; text(c, L.view <= 0 ? tr('海岸線：Natural Earth；海溝：Bird (2003)；板塊交界與方向依課本原圖', 'Coastlines: Natural Earth; trenches: Bird (2003); plate boundary: textbook') : tr('剖面示意圖不依比例：山的高度放大了；真正的板塊每年只移動幾公分', 'Not to scale: heights exaggerated; real plates move only a few cm a year'), 480, H - 9, '#cfdad5', 'center', N);
      c.restore();
    } catch (e) { fail(e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, YB), 0, 0); old(c, t, 0, L); }
  };
})();
