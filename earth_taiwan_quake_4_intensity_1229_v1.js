/* ==================================================================
   earth_taiwan_quake_4 分頁四「規模 vs 震度」寫實重畫（2026-12-30）
   只換畫面：地震 MG.EQ、測站 MG_ST（距離、估算震度）、抵達時間 mgArr、分級 MG.LV、投影 MG.M、步驟、按鈕、狀態欄位（L.t／mag／lv／en）、點擊區、節奏全部沿用原檔；畫錯時自動退回原本的 mgDraw。
   地圖：做法跟分頁一～三相同（海岸線＝原檔 Natural Earth；山與海底的起伏是示意，不是實測網格）。
   每一站的搖晃：S 波到了（mgArr）才開始。地震儀的振幅跟原檔估算震度用的地動加速度（10^(A − 2 log 震源距離)）成正比，九站同一尺度；吊燈擺角用同一個數值的 0.7 次方，遠的站才看得見。
   全部收到之後，每 5 秒一起重搖一次，方便比較大小（只是重播，不是餘震）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.mg || typeof MG === 'undefined' || typeof MG_ST === 'undefined' || typeof mgArr !== 'function' || typeof TQ === 'undefined' || typeof TQ_VALLEY === 'undefined') return;
  const W = MG.W, H = MG.H, YB = MG.B, TAU = Math.PI * 2;
  const WHT = '#f6f3ea', YEL = '#ffe066', RED = '#ffd0d0', DIM = '#cfdad5', INK = '#1d2b26';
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

  /* ══════════ 一、地圖（範圍、投影都照 MG.M／MG.MB）══════════ */
  const M = MG.M, [LO0, LO1, LA0, LA1] = MG.MB, MX = Math.round(M.x(LO0)), MY = Math.round(M.y(LA1)), MW = Math.round(M.x(LO1)) - MX, MH = Math.round(M.y(LA0)) - MY, F = M.k / 72;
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
  let MAP = null;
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
    yield; MAP = cv;
  }

  /* ══════════ 文字（一律 22px 以上）══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x, y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)), lo = (o.lo || 8) + 7, hi = (o.hi || W - 8) - 7; let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, lo, Math.max(lo, hi - w));
    if (o.plate !== false) { c.fillStyle = 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col; S.forEach((s, i) => { const q = c.measureText(s).width; c.fillText(s, al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14, y: y - sz * 0.93, h: lh * (S.length - 1) + sz * 1.24 };
  }
  const board = c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#122f3b'); g.addColorStop(1, '#0f2530'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const N = { plate: false };
  function stroke3(c, a, w) { c.lineJoin = 'round'; for (const [q, col, m] of [[w * 4.5, '255,196,80', 0.2], [w * 2.1, '60,24,8', 0.3], [w, '255,232,130', 1]]) { c.lineWidth = q; c.strokeStyle = `rgba(${col},${a * m})`; c.stroke(); } }
  const lvName = lv => { const n = MG.LV[lv][0]; return tr(n, n.replace('弱', '−').replace('強', '+')); };
  function badge(c, lv, x, y, w, short) { const col = MG.LV[lv][3], g = c.createLinearGradient(0, y, 0, y + 28); g.addColorStop(0, e_lighten(col, 0.25)); g.addColorStop(0.3, col); g.addColorStop(1, e_darken(col, 0.14)); c.fillStyle = g; e_rr(c, x, y, w, 28, 6); c.fill(); text(c, short ? lvName(lv) : tr(`${lvName(lv)} 級`, `Level ${lvName(lv)}`), x + w / 2, y + 22, lv >= 5 ? '#ffffff' : INK, 'center', { plate: false, lo: -20, hi: 990 }); }

  /* ══════════ 二、每一站搖多大、什麼時候搖 ══════════ */
  const SPD = 100 / 7;   /* 原檔：7 秒播完 100 秒 */
  const ST = MG_ST.map((s, i) => ({ s, i, arr: mgArr(s), g: Math.pow(10, MG.A - 2 * Math.log10(s.hy)) })), GM = Math.max(...ST.map(q => q.g));
  ST.forEach(q => { q.amp = q.g / GM; q.sw = Math.pow(q.amp, 0.7); });
  const env = u => u <= 0 ? 0 : smooth(0, 0.22, u) * Math.exp(-Math.max(0, u - 0.5) / 1.3);   /* u：開始搖之後的秒數（畫面時間） */
  let tEnd = null, tab = 0, tLast = 0;
  const PER = 5, loopU = t => tEnd === null || t - tEnd < 3 ? -1 : (t - tEnd - 3) % PER;
  function shake(q, L, t) { if (L.t < q.arr) return 0; const u = (L.t - q.arr) / SPD + (L.t >= 100 && tEnd !== null ? t - tEnd : 0), v = loopU(t); return v >= 0 ? env(v) : env(u); }

  /* 地震儀紀錄：橫軸＝地震後 0～100 秒；每站的線事先算好 */
  const TN = 400; ST.forEach(q => { q.w = new Float32Array(TN + 1); for (let i = 0; i <= TN; i++) { const s = i / TN * 100, u = s - q.arr; let v = (nz(s * 1.3, q.i * 5.3, 401)) * 0.03; if (u > 0) v += smooth(0, 1.8, u) * Math.exp(-Math.max(0, u - 4) / 9) * q.amp * (Math.sin(u * 2.35 + q.i) * 0.62 + Math.sin(u * 3.9 + q.i * 2) * 0.38) * (0.8 + nz(u / 3, q.i * 3.1, 403) * 0.8); q.w[i] = v; } let m = 0; for (const v of q.w) m = Math.max(m, Math.abs(v)); const k = Math.min(1.6, q.amp / m); for (let i = 0; i <= TN; i++) if (i / TN * 100 > q.arr) q.w[i] *= k; });
  const PAPER = new Map();
  function paper(w, h) { const k = w + 'x' + h; if (PAPER.has(k)) return PAPER.get(k); const p = canvas(w, h), c = p.getContext('2d'), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8cfb6'); g.addColorStop(0.2, '#f3ecd8'); g.addColorStop(0.85, '#ece4cd'); g.addColorStop(1, '#c9bfa4'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(176,110,80,0.28)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 10; i++) { const x = Math.round(w * i / 10) + 0.5; c.moveTo(x, 0); c.lineTo(x, h); } for (const f of [0.25, 0.5, 0.75]) { const y = Math.round(h * f) + 0.5; c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); PAPER.set(k, p); return p; }
  function trace(c, q, L, x, y, w, h) {
    c.drawImage(paper(w, h), x, y); const n = Math.floor(clamp(L.t, 0, 100) / 100 * TN), A = h / 2 - 1.5, m = y + h / 2; if (n < 1) { c.fillStyle = '#8c2f22'; c.fillRect(x, m - 1, 5, 2); return; }
    c.beginPath(); for (let i = 0; i <= n; i++) { const X = x + i / TN * w, Y = m - q.w[i] * A; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.strokeStyle = '#a52a1c'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    if (n < TN) { const X = x + n / TN * w, Y = m - q.w[n] * A; c.strokeStyle = '#38454c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X, Y); c.lineTo(Math.min(X + 13, x + w), y + 1); c.stroke(); c.fillStyle = '#38454c'; c.beginPath(); c.arc(X, Y, 2.2, 0, TAU); c.fill(); }
  }

  /* ══════════ 三、房間（牆、窗、櫃子、地板事先畫好；吊燈和櫃上的東西每格畫）══════════ */
  const CW = 210, CH = 134, SH = 78, PAD = 10, FY = 70, CT = 47, LX = 163;   /* FY 地板、CT 櫃頂、LX 吊燈 */
  let ROOM = null, SHADE = null, GLOW = null, HOUSE = null, TILE = null, MINI = null;
  function room(v) {
    const w = CW + PAD * 2, p = canvas(w, SH + 4), c = p.getContext('2d'), wall = [[196, 178, 146], [168, 178, 164], [190, 164, 146]][v], im = c.createImageData(w, SH + 4), D = im.data;
    for (let y = 0; y < SH + 4; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, dx = (x - PAD - LX) / 105, dy = (y - 40) / 62, li = 0.36 + 0.74 * Math.exp(-(dx * dx + dy * dy)); let r, g, b, k = li * (1 + nz(x / 1.4, y / 1.4, 411) * 0.06 + nz(x / 20, y / 14, 413) * 0.1);
      if (y < FY) { r = wall[0]; g = wall[1]; b = wall[2]; if (y < 4) k *= 0.62; if (y > FY - 6) { r = 226; g = 214; b = 192; k *= y === FY - 6 ? 0.6 : 0.9; } } else { const pl = Math.floor((x + (y - FY) * (x - w / 2) * 0.02) / 26); r = 150; g = 100; b = 60; k *= (0.92 + RT[(pl * 31 + 700) & 65535] * 0.22 + nz(x / 16, y / 1.2, 415) * 0.3) * (y === FY ? 0.5 : 1); }
      D[o] = r * k; D[o + 1] = g * k; D[o + 2] = b * k; D[o + 3] = 255; }
    c.putImageData(im, 0, 0); c.translate(PAD, 0);
    /* 窗外的夜景（那次地震在晚上 9 點多） */
    const wx = 116, wy = 14, ww = 36, wh = 40, g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#0c1b33'); g.addColorStop(1, '#2b3f5e'); c.fillStyle = '#6d5a42'; c.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); c.fillStyle = '#8d7657'; c.fillRect(wx - 3, wy - 3, ww + 6, 1.5); c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); for (let i = 0; i < 6; i++) { const bx = wx + i * 7 - 2, bh = 9 + RT[i * 13 + v * 71] * 17; c.fillStyle = i % 2 ? '#16233a' : '#101b2e'; c.fillRect(bx, wy + wh - bh, 8, bh); c.fillStyle = 'rgba(255,214,130,0.85)'; for (let j = 0; j < 7; j++) if (RT[i * 97 + j * 7 + v * 31] > 0.45) c.fillRect(bx + 1.5 + (j % 2) * 3, wy + wh - bh + 3 + (j >> 1) * 5, 1.6, 2); } c.restore();
    c.fillStyle = '#6d5a42'; c.fillRect(wx + ww / 2 - 1, wy, 2, wh); c.fillRect(wx - 5, wy + wh + 1, ww + 10, 3);
    /* 櫃子 */
    c.fillStyle = 'rgba(20,14,8,0.35)'; c.fillRect(12, FY - 1, 88, 4); let h = c.createLinearGradient(8, 0, 98, 0); h.addColorStop(0, '#4c2f1b'); h.addColorStop(1, '#8a5a34'); c.fillStyle = h; c.fillRect(8, CT, 88, FY - CT); c.fillStyle = '#a8734a'; c.fillRect(5, CT - 1, 94, 3); c.fillStyle = 'rgba(30,16,8,0.5)'; c.fillRect(5, CT + 2, 94, 1.5); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(30,16,8,0.6)'; c.lineWidth = 1; c.strokeRect(11.5 + i * 28, CT + 6.5, 25, FY - CT - 10); c.fillStyle = '#d9c08a'; c.beginPath(); c.arc(24 + i * 28, CT + 13, 1.5, 0, TAU); c.fill(); }
    return p;
  }
  function* buildParts() {
    ROOM = []; for (let i = 0; i < 3; i++) { ROOM.push(room(i)); yield; }
    /* 燈罩（原點＝吊線下端，貼圖中心 24,2） */
    SHADE = canvas(48, 30); let c = SHADE.getContext('2d'), g = c.createLinearGradient(6, 0, 42, 0); g.addColorStop(0, '#2c4a46'); g.addColorStop(0.35, '#7fb0a4'); g.addColorStop(0.6, '#4b7a70'); g.addColorStop(1, '#1f3633'); c.fillStyle = '#b08a4a'; c.fillRect(21, 1, 6, 5); c.fillStyle = g; c.beginPath(); c.moveTo(20, 5); c.quadraticCurveTo(9, 9, 6, 19); c.lineTo(42, 19); c.quadraticCurveTo(39, 9, 28, 5); c.closePath(); c.fill(); c.fillStyle = '#ffe9b0'; c.beginPath(); c.ellipse(24, 19, 18, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(24, 21, 4, 0, TAU); c.fill();
    GLOW = canvas(120, 120); c = GLOW.getContext('2d'); g = c.createRadialGradient(60, 60, 2, 60, 60, 58); g.addColorStop(0, 'rgba(255,226,150,0.62)'); g.addColorStop(0.3, 'rgba(255,206,120,0.22)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(0, 0, 120, 120);
    MINI = canvas(50, 32); c = MINI.getContext('2d'); g = c.createRadialGradient(25, 20, 2, 25, 18, 34); g.addColorStop(0, '#d8bf8e'); g.addColorStop(1, '#5d4f3a'); c.fillStyle = g; c.fillRect(0, 0, 50, 32); c.fillStyle = '#4a3c2a'; c.fillRect(0, 0, 50, 2.5); yield;
    /* 分級表的小房子：[完好, 有裂痕, 嚴重受損] */
    HOUSE = [0, 1, 2].map(d => { const p = canvas(56, 38), q = p.getContext('2d'); let a = q.createLinearGradient(9, 0, 47, 0); a.addColorStop(0, '#f2e6cc'); a.addColorStop(0.68, '#d6c6a4'); a.addColorStop(0.69, '#a8987a'); a.addColorStop(1, '#8f8066'); q.fillStyle = a; q.fillRect(10, 13, 36, 23); q.fillStyle = '#8c3f2c'; q.beginPath(); q.moveTo(6, 14); q.lineTo(16, 3); q.lineTo(40, 3); q.lineTo(50, 14); q.closePath(); q.fill(); q.fillStyle = '#b4583f'; q.beginPath(); q.moveTo(6, 14); q.lineTo(16, 3); q.lineTo(31, 3); q.lineTo(36, 14); q.closePath(); q.fill(); q.strokeStyle = 'rgba(60,20,12,0.4)'; q.lineWidth = 0.8; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(13 - i * 3, 6 + i * 3); q.lineTo(33 + i * 1.3, 6 + i * 3); q.stroke(); }
      q.fillStyle = '#4a3222'; q.fillRect(26, 23, 7, 13); q.fillStyle = '#ffd98a'; q.fillRect(14, 19, 8, 8); q.fillRect(39, 19, 5, 8); q.strokeStyle = '#5b4a36'; q.lineWidth = 1; q.strokeRect(14, 19, 8, 8); q.strokeRect(39, 19, 5, 8);
      if (d) { q.strokeStyle = '#33241a'; q.lineWidth = d === 1 ? 1.2 : 1.8; q.beginPath(); q.moveTo(24, 14); q.lineTo(22, 18); q.lineTo(25, 22); q.lineTo(23, 28); q.lineTo(20, 36); if (d > 1) { q.moveTo(12, 14); q.lineTo(15, 18); q.moveTo(36, 14); q.lineTo(38, 24); q.lineTo(35, 30); q.lineTo(38, 36); } q.stroke(); }
      if (d > 1) { q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.moveTo(20, 0); q.lineTo(24, 8); q.lineTo(28, 6); q.lineTo(32, 10); q.lineTo(35, 0); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#9a8b70'; for (let i = 0; i < 7; i++) q.fillRect(2 + i * 7.4, 34 + RT[i * 9] * 2, 4, 3); }
      return p; });
    /* 能量格：4 × 8 ＝ 32 格一組 */
    TILE = [[255, 214, 82], [255, 160, 62], [255, 104, 178]].map(k => { const p = canvas(32, 64), q = p.getContext('2d'); for (let i = 0; i < 32; i++) { const x = (i % 4) * 8, y = (i >> 2) * 8, a = q.createRadialGradient(x + 3, y + 2.6, 0.4, x + 3.5, y + 3.5, 5); a.addColorStop(0, '#fffbe6'); a.addColorStop(0.4, `rgb(${k})`); a.addColorStop(1, `rgb(${k.map(v => v * 0.62 | 0)})`); q.fillStyle = a; q.fillRect(x, y, 7, 7); } return p; }); yield;
  }
  function lamp(c, x, y, len, a, s, glow) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#241a12'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke(); c.translate(0, len); c.scale(s, s); if (glow) { c.globalCompositeOperation = 'lighter'; c.drawImage(GLOW, -60, -40); c.globalCompositeOperation = 'source-over'; } c.drawImage(SHADE, -24, -2); c.restore(); }
  const swing = (q, t, e) => e * q.sw * 0.52 * Math.sin(t * 7.2 + q.i * 1.7);
  const gnd = (q, t, e) => e * q.sw * 6.5 * (Math.sin(t * 41 + q.i) * 0.6 + Math.sin(t * 27.3 + q.i * 2) * 0.4);
  /* 櫃上的東西：花瓶、書、杯子、罐子；4 級時邊上的杯子掉下來（分級表：部分未固定的物品傾倒掉落） */
  function things(c, q, t, e, fell) {
    const J = k => e * q.sw * Math.sin(t * (33 + k * 5) + k * 2 + q.i), up = k => -Math.abs(J(k)) * 1.6;
    c.save(); c.translate(20 + J(1) * 1.6, CT - 1 + up(1)); c.rotate(J(1) * 0.16); let g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#9fc4d8'); g.addColorStop(0.4, '#e8f4f8'); g.addColorStop(1, '#5c879e'); c.fillStyle = g; c.beginPath(); c.moveTo(-3, 0); c.bezierCurveTo(-8, -5, -6, -10, -2.5, -12); c.lineTo(2.5, -12); c.bezierCurveTo(6, -10, 8, -5, 3, 0); c.closePath(); c.fill(); c.restore();
    [['#a8402f', 15, 5], ['#2f5f7f', 13, 4], ['#d0a23c', 16, 5], ['#4d7a4a', 12, 4]].forEach(([col, h, w], i) => { const x = 34 + i * 5.4; c.save(); c.translate(x + J(2) * 1.2, CT - 1); c.rotate(J(2 + i * 0.12) * 0.13); c.fillStyle = col; c.fillRect(0, -h, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0.6, -h, 1, h); c.fillStyle = 'rgba(255,240,200,0.7)'; c.fillRect(0, -h + 3, w, 1.2); c.restore(); });
    c.save(); c.translate(67 + J(4) * 1.5, CT - 1 + up(4)); c.rotate(J(4) * 0.14); c.fillStyle = 'rgba(190,120,60,0.92)'; c.fillRect(-4, -10, 8, 10); c.fillStyle = 'rgba(255,240,210,0.55)'; c.fillRect(-3, -9, 1.6, 8); c.fillStyle = '#d8d8d0'; c.fillRect(-4.6, -12.5, 9.2, 3); c.restore();
    const p = q.s.lv >= 4 ? fell : 0, x = 85 + (p > 0 ? 22 * p : J(5) * 1.8), y = p > 0 ? CT - 1 + (FY + 1 - CT) * p * p : CT - 1 + up(5); c.save(); c.translate(x, y); c.rotate(p > 0 ? p * 1.62 : J(5) * 0.16); c.fillStyle = '#f0ede2'; c.fillRect(-4.5, -9, 9, 9); c.fillStyle = '#b9b4a4'; c.fillRect(2.4, -9, 2.1, 9); c.strokeStyle = '#e4e0d2'; c.lineWidth = 1.6; c.beginPath(); c.arc(5.4, -4.6, 2.7, -1.5, 1.5); c.stroke(); c.fillStyle = '#c0573f'; c.fillRect(-4.5, -6, 9, 1.8); c.restore();
    if (p >= 1) { c.fillStyle = 'rgba(110,66,34,0.75)'; c.beginPath(); c.ellipse(119, FY + 3, 8, 1.7, 0, 0, TAU); c.fill(); }
  }
  const GX = 304, GY = 66, GPX = 218, GPY = 140;
  function card(c, q, L, t) {
    const s = q.s, x = GX + (q.i % 3) * GPX, y = GY + (q.i / 3 | 0) * GPY, on = L.t >= q.arr, e = shake(q, L, t), G = gnd(q, t, e), col = MG.LV[s.lv][3], v = loopU(t);
    const u = (L.t - q.arr) / SPD + (L.t >= 100 && tEnd !== null ? t - tEnd : 0), fell = !on ? 0 : clamp((u - 0.45) / 0.32, 0, 1);
    c.save(); e_rr(c, x, y, CW, CH, 8); c.fillStyle = '#0b2029'; c.fill(); c.clip();
    c.save(); c.beginPath(); c.rect(x, y, CW, SH); c.clip(); c.drawImage(ROOM[q.i % 3], x - PAD + G, y - 1 + Math.abs(G) * 0.12); c.translate(x + G, y); things(c, q, t, e, fell); lamp(c, LX + 16, 3, 21, swing(q, t, e), 1, true); c.restore();
    trace(c, q, L, x, y + SH, CW, 28); c.restore();
    e_rr(c, x, y, CW, CH, 8); c.strokeStyle = on ? col : 'rgba(200,216,214,0.35)'; c.lineWidth = on ? 2.4 : 1.4; c.stroke();
    text(c, tr(s.zh, s.en), x + 9, y + 24, WHT, 'left', { lo: 0, hi: 990 });
    if (on) { text(c, `${Math.round(s.ep)} km`, x + 10, y + CH - 7, WHT, 'left', N); const w = en() ? 88 : 64; if (s.lv < 9) badgeSm(c, s.lv, x + CW - w - 4, y + CH - 27, w); }
  }
  function badgeSm(c, lv, x, y, w) { c.fillStyle = MG.LV[lv][3]; e_rr(c, x, y, w, 24, 5); c.fill(); text(c, tr(`${lvName(lv)} 級`, `Level ${lvName(lv)}`), x + w / 2, y + 20, lv >= 5 ? '#ffffff' : INK, 'center', { plate: false, hi: 990 }); }

  /* ══════════ 四、比較表、分級、能量 ══════════ */
  const TX = 306, TY = 86, RH = 38;
  function table(c, L, t, kr) {   /* kr：右邊（吊燈＋地震儀）的透明度 */
    const E = en(); text(c, tr('測站', 'Station'), TX, 76, DIM, 'left', N); text(c, tr('離震央', 'km'), E ? 471 : 462, 76, DIM, 'right', N); text(c, tr('規模', 'Magn.'), 510, 76, YEL, 'center', N); text(c, tr('震度', 'Intensity'), 612, 76, DIM, 'center', N);
    ST.forEach((q, i) => { const s = q.s, y = TY + i * RH, on = L.t >= q.arr, hl = L.mag > 0 && (s.k === 'tp' || s.k === 'ks'); c.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.065)'; c.fillRect(TX - 8, y, 368, RH); if (hl) { c.fillStyle = 'rgba(255,224,102,0.2)'; c.fillRect(TX - 8, y, 368, RH); c.fillStyle = YEL; c.fillRect(TX - 8, y, 3, RH); }
      text(c, tr(s.zh, s.en), TX, y + 27, WHT, 'left', N); if (on) { text(c, E ? `${Math.round(s.ep)}` : `${Math.round(s.ep)} km`, E ? 471 : 462, y + 27, WHT, 'right', N); badge(c, s.lv, 566, y + 5, 92); }
      const p = clamp(L.mag * MG_ST.length - i, 0, 1); if (p > 0) { c.save(); c.globalAlpha *= p; text(c, '6.7', 510, y + 28, YEL, 'center', { plate: false, size: 22 + 6 * Math.sin(Math.PI * p) + 2 }); c.restore(); } });
    if (kr > 0) { c.save(); c.globalAlpha *= kr; text(c, tr('搖晃：吊燈和地震儀', 'Lamp, seismograph'), 684, 76, DIM, 'left', N);
      ST.forEach((q, i) => { const y = TY + i * RH + 3, e = shake(q, L, t), G = gnd(q, t, e) * 0.6; c.save(); c.beginPath(); c.rect(684, y, 50, 32); c.clip(); c.drawImage(MINI, 684, y); lamp(c, 709 + G, y + 1, 11, swing(q, t, e), 0.62, false); c.restore(); trace(c, q, L, 738, y, 188, 32); }); c.restore(); }
    if (L.mag >= 1) { c.save(); c.globalAlpha *= 1; text(c, tr('規模一個，震度各地不同', '1 magnitude, many levels'), 470, 472, YEL, 'center', N); c.restore(); }
  }
  const HA = [0, 0.35, 0.8, 1.5, 2.3, 3.2, 4.1, 5, 6, 7.2];
  function scale(c, L, t) {
    text(c, tr('氣象署震度分級', 'CWA intensity scale'), 688, 76, DIM, 'left', N); const v = loopU(t), e = Math.max(0.35, v >= 0 ? env(v) : 0);
    MG.LV.forEach(([n, zh, E], i) => { const p = clamp(L.lv * 12 - i, 0, 1); if (p <= 0) return; const y = TY + i * RH; c.save(); c.globalAlpha *= p; c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(680, y + 1, 270, RH - 2); badge(c, i, 686, y + 5, 60, true); text(c, tr(zh, E), 756, y + 27, WHT, 'left', N);
      const a = HA[i] * e, X = 916 + a * Math.sin(t * 39 + i); c.save(); c.beginPath(); c.rect(882, y, 68, RH); c.clip(); c.translate(X, y + RH - 1); c.transform(1, 0, Math.sin(t * 23 + i * 2) * a * 0.022 + (i === 9 ? 0.2 : 0), 1, 0, 0); c.scale(0.95, 0.95); c.drawImage(HOUSE[i < 5 ? 0 : i < 8 ? 1 : 2], -28, -37); c.restore(); c.restore(); });
  }
  function energy(c, L, t) {
    const k = Math.min(1, Math.max(0, L.en * 1.5 - 0.2)), n2 = Math.round(32 * Math.min(1, k * 3)), n3 = Math.round(1024 * k), y0 = 118, X = [338, 474, 652];   /* 出現的速度照原檔 */
    const tiles = (img, x, y, n) => { if (n >= 32) { c.drawImage(img, x, y); return; } const r = n >> 2; if (r) c.drawImage(img, 0, 0, 32, r * 8, x, y, 32, r * 8); if (n & 3) c.drawImage(img, 0, r * 8, (n & 3) * 8, 8, x, y + r * 8, (n & 3) * 8, 8); };
    const halo = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }, pu = 0.9 + 0.1 * Math.sin(t * 3);
    halo(X[0] + 4, y0 + 4, 18, '255,214,82', 0.5 * pu); if (n2) halo(X[1] + 16, y0 + 32, 62, '255,160,62', 0.45 * n2 / 32 * pu);
    if (n3) { halo(X[2] + 138, y0 + 132, 169, '255,104,178', 0.5 * k * pu); }
    c.drawImage(TILE[0], 0, 0, 8, 8, X[0], y0, 8, 8); tiles(TILE[1], X[1], y0, n2); for (let g = 0; g * 32 < n3; g++) tiles(TILE[2], X[2] + (g % 8) * 35, y0 + (g / 8 | 0) * 67, Math.min(32, n3 - g * 32));
    if (k >= 1) { c.strokeStyle = '#ffb347'; c.lineWidth = 2; c.strokeRect(X[2] - 2, y0 - 2, 35, 67); }
    const C = [X[0] + 4, X[1] + 16, X[2] + 138]; [['規模 5.7', 'M 5.7', YEL], ['規模 6.7', 'M 6.7', '#ffb347'], ['規模 7.7', 'M 7.7', '#ff9ad0']].forEach(([a, b, col], i) => text(c, tr(a, b), C[i], 98, col, 'center', { plate: false, lo: 290 }));
    text(c, tr('1 格', '1 block'), C[0], y0 + (en() ? 62 : 36), WHT, 'center', { plate: false, lo: 290 }); text(c, tr('32 格', '32 blocks'), C[1], y0 + 92, WHT, 'center', N); text(c, tr('（這次地震）', '(this quake)'), C[1], y0 + 119, DIM, 'center', N); text(c, tr('1024 格', '1024 blocks'), C[2], 386 + 22, WHT, 'center', N);
    const ar = (x1, x2, y, a) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = c.fillStyle = WHT; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2 - 8, y); c.stroke(); c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - 11, y - 6); c.lineTo(x2 - 11, y + 6); c.closePath(); c.fill(); text(c, tr('約 32 倍', '≈ 32×'), (x1 + x2) / 2, y + 30, WHT, 'center', N); c.restore(); };
    ar(366, 460, 122, smooth(0.15, 0.33, k)); ar(520, 636, 122, smooth(0.6, 1, k));
    c.fillStyle = 'rgba(8,26,33,0.85)'; e_rr(c, 306, 420, 644, 66, 8); c.fill(); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 1.6; c.stroke();
    text(c, tr('規模每多 1，能量約 32 倍（一格＝規模 5.7 的能量）', 'Each extra unit ≈ 32× the energy (1 block = M 5.7)'), 322, 446, YEL, 'left', N); text(c, tr('規模 7.7 比 5.7 大 2：能量約 32 × 32＝1024 倍', 'M 7.7 is 2 more than 5.7: about 32 × 32 = 1024 times'), 322, 475, WHT, 'left', N);
  }

  /* ══════════ 五、地圖 ══════════ */
  const LB = { yl: [-12, 9, 'right'], hc: [-13, 9, 'right'], tp: [-11, -8, 'right'], tc: [13, 8, 'left'], hl: [0, 33, 'right'], cy: [13, 8, 'left'], tn: [13, 5, 'left'], ks: [13, 14, 'left'], tt: [12, 4, 'left'] };
  function drawMap(c, L, t) {
    const E = MG.EQ, ex = M.x(E.lo), ey = M.y(E.la), B = { lo: MX + 1, hi: MX + MW - 1 }; c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip(); c.drawImage(MAP, MX, MY);
    if (L.t > 0 && L.t < 100) for (let i = 2; i >= 0; i--) { const d = (L.t - i * 3) * MG.VS, R = Math.sqrt(Math.max(0, d * d - E.d * E.d)); if (R > 0) { c.beginPath(); c.arc(ex, ey, R / 111.32 * M.k, 0, TAU); stroke3(c, [1, 0.5, 0.25][i], i ? 2 : 3); } }   /* 最外圈＝原檔的 S 波波前 */
    if (L.t > 0 && L.t * MG.VS < E.d) { const p = L.t * MG.VS / E.d; c.fillStyle = `rgba(255,214,110,${0.35 * p})`; c.beginPath(); c.arc(ex, ey, 6 + 10 * p, 0, TAU); c.fill(); }
    esStar(c, ex, ey, 12, '#ff4d4d'); c.restore(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(MX, MY, MW, MH);
    ST.forEach(q => { const s = q.s, [dx, dy, al] = LB[s.k]; text(c, tr(s.zh, s.en), M.x(s.lo) + dx + (s.k === 'hl' ? (en() ? 82 : 40) : al === 'left' ? 5 : -5), M.y(s.la) + dy, WHT, al, B); }); text(c, tr('震央', 'Epicentre'), MX + MW - 9, ey + 37, RED, 'right', B);
    c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip();
    ST.forEach(q => { const s = q.s, on = L.t >= q.arr, e = shake(q, L, t), x = M.x(s.lo) + e * q.sw * 5 * Math.sin(t * 40 + q.i), y = M.y(s.la), col = MG.LV[s.lv][3]; if (e > 0.03) { c.save(); c.globalAlpha *= 0.55 * e; c.fillStyle = col; c.beginPath(); c.arc(x, y, 8 + 14 * q.sw * e, 0, TAU); c.fill(); c.restore(); } c.fillStyle = 'rgba(8,18,26,0.92)'; c.beginPath(); c.arc(x, y, on ? 9 : 6, 0, TAU); c.fill(); c.fillStyle = on ? col : 'rgba(226,226,216,0.9)'; c.beginPath(); c.arc(x, y, on ? 7 : 4, 0, TAU); c.fill(); });
    c.restore(); text(c, tr('規模 6.7、深度 76.8 公里', 'M 6.7, depth 76.8 km'), MX, 56, YEL, 'left', N);
  }

  function drawAll(c, L, t) {
    if (L.t >= 100) { if (tEnd === null) tEnd = t; } else tEnd = null;
    const want = L.i >= 2 || L.mag > 0 ? 1 : 0, d = Math.min(0.1, Math.max(0, t - tLast)); tLast = t; tab = L.t <= 0 ? 0 : clamp(tab + (want ? d : -d) / 0.5, 0, 1);
    board(c); drawMap(c, L, t); const a = 1 - Math.min(1, L.en * 2);
    if (a > 0) {
      const g = 1 - smooth(0, 0.5, tab), k = smooth(0.5, 1, tab); c.save();
      if (g > 0) { c.globalAlpha = a * g; ST.forEach(q => card(c, q, L, t)); text(c, L.t <= 0 ? tr('九個測站的吊燈，下面是地震儀（九站同一尺度）', 'Nine stations: lamp and seismograph') : L.t < 100 ? tr('地震波到了，才開始搖', 'Shaking starts when the waves arrive') : tr('比一比：哪裡搖得大？哪裡搖得小？', 'Compare: where does it shake harder?'), GX, 52, DIM, 'left', N); }
      if (k > 0) { c.globalAlpha = a * k; const f = smooth(0, 0.12, L.lv); table(c, L, t, 1 - f); if (f > 0) { c.globalAlpha = a * k * f; scale(c, L, t); } } c.restore();
    }
    if (L.en > 0) { c.save(); c.globalAlpha = smooth(0.4, 0.62, L.en); energy(c, L, t); c.restore(); }
    text(c, tr('震度、搖晃：用距離估算的示意，真實震度以氣象署報告為準', 'Intensity and shaking estimated from distance; see CWA reports for real values'), 480, 510, '#b9c9c3', 'center', N);
    text(c, tr('地震：中央氣象局地震報告；震度分級：中央氣象署；地形起伏為示意', 'Quake: CWB report; scale: Central Weather Administration; relief is a sketch'), 480, 535, '#b9c9c3', 'center', N);
  }

  /* ══════════ 接上原檔（labDraw 每格呼叫 L.cfg.draw）══════════ */
  const L0 = LABS.mg, old = L0.cfg.draw, SG = window.MG2 = { stat: 'wait', err: null }; let gen = null;
  function* build() { yield* buildParts(); yield* buildMap(); }
  function step(ms) { const e = performance.now() + ms; if (!gen) gen = build(); for (;;) { const s = performance.now(), r = gen.next(); SG.slice = Math.max(SG.slice || 0, performance.now() - s); if (r.done) return true; if (performance.now() > e) return false; } }
  const fail = e => { SG.err = e; SG.stat = 'old'; if (window.console) console.warn('[mg 重畫] 改用舊畫法', e); };
  L0.cfg.draw = function (c, t, dt, L) {
    if (SG.err) return old(c, t, dt, L);
    c.save();
    try {
      if (SG.stat !== 'new' && step(9)) SG.stat = 'new';   /* 底圖分小段算；還沒算好前先用舊畫面 */
      if (SG.stat !== 'new') { c.restore(); return old(c, t, dt, L); }
      drawAll(c, L, t); c.restore();
    } catch (e) { fail(e); for (let i = 0; i < 8; i++) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, YB), 0, 0); old(c, t, 0, L); }
  };
})();
