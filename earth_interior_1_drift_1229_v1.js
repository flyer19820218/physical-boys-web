/* ==================================================================
   earth_interior_1 分頁五「把大陸拼回去」寫實重畫（2026-12-29）
   只換畫面：按鈕、狀態（PGS 的 k、to、fos）、速度、投影 pgP、旋轉 pgMove、海岸線的每個轉折點、化石區都沿用原檔；
   畫錯時自動退回原本的 pgDraw。
   兩張貼圖各代表一個板塊，都跟著自己的大陸走：
     非洲那一塊不動（整張底圖）；南美洲那一塊＝南美洲＋它東邊的大西洋海底，用三角網格跟著 pgMove 轉。
   兩塊的交界＝中洋脊。以歐拉極為中心的極座標（θ＝離極多遠、φ＝方位）來算：
     轉 k 之後，中洋脊永遠落在「兩岸轉角的正中間」，所以倒轉時海底從中洋脊一條一條收回去，拼好時剛好收完。
     今天（k＝0）的中洋脊用真實位置（簡化）；越接近拼合，越貼近兩岸海岸線的中線。
   地形（山脈、雨林、沙漠、河）是照今天的位置簡化描出來的。貼圖趁空檔分段算好，之後每格只貼圖。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art, A = window.ES3Art; if (!E || !A || typeof PG === 'undefined' || typeof PGS === 'undefined' || typeof window.pgDraw !== 'function') return;
  const { clamp, lerp, smooth, hash, canvas, cached, label } = E, W = PG.W, H = PG.H, S = PG.S, PI = Math.PI, D = PI / 180, ANG = PG.ANG;
  const YEL = '#ffe066', WHT = '#f6f3ea', NP = { plate: false }, zh = () => tr('zh', 'en') === 'zh';
  const N = (x, y, a, b, s) => A.noise(x + 200, y + 100, a, b, 360, 360, s), mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  /* 轉一個角度再取的雜訊：避免出現橫平豎直的格子感 */
  const RO = [[0.8, 0.6], [0.31, 0.951], [0.956, -0.292], [0.53, -0.848]], NR = (x, y, a, i, s) => { const [p, q] = RO[i]; return N(x * p - y * q, x * q + y * p, a, a, s); };
  const LON0 = PG.C.lon - PG.C.x / S, LAT1 = PG.C.lat + PG.C.y / S; /* 畫面左上角的經緯度 */

  /* ══════════ 以歐拉極為中心的極座標（度） ══════════ */
  const p0 = PG.POLE[1] * D, l0 = PG.POLE[0] * D, sp = Math.sin(p0), cp = Math.cos(p0);
  const inv = (th, ph) => { const a = th * D, b = ph * D, s = sp * Math.cos(a) - cp * Math.sin(a) * Math.cos(b); return [(l0 + Math.atan2(Math.sin(b) * Math.sin(a), cp * Math.cos(a) + sp * Math.sin(a) * Math.cos(b))) / D, Math.asin(clamp(s, -1, 1)) / D]; };
  const tab = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  /* J＝拼好時兩岸的中線；R＝今天的中洋脊，往回轉一半（兩者本來就很接近） */
  const J = [[30, 24], [35.6, 26.5], [39.5, 29], [43.5, 29.5], [45.2, 33], [46.6, 40], [47.6, 46.5], [50.5, 51], [53.3, 53.4], [56.5, 50.6], [62, 49.6], [67, 48], [72, 42.8], [78.7, 41.3], [84.8, 39], [90, 37], [93, 41], [97, 49], [102, 53], [116, 54]];
  const R = [[6, 19], [15.8, -9], [22.3, -6.9], [29, -1.8], [33.4, 3.4], [35.9, 13.5], [39, 27.3], [42.5, 31.9], [43.9, 39], [46.9, 49.7], [51.6, 52.7], [55.2, 50.2], [61, 48.4], [66.3, 48.8], [71.7, 45.7], [77.5, 44], [83.1, 41], [89.1, 40.7], [94.9, 43.5], [101.9, 47.1], [112, 49]];
  /* 轉形斷層的位置：中洋脊在這裡一段一段錯開 */
  const TF = [12, 15, 18.5, 21, 24.5, 27, 30, 32.6, 34.6, 36.6, 38.8, 41, 42.8, 44.2, 45.4, 46.6, 48.2, 50.2, 53, 55.4, 58.2, 61.4, 64, 67.2, 70, 73.2, 76.4, 79.8, 82.6, 86, 89.4, 92.6, 96.4, 99.6, 103.4, 108, 112, 116];
  const phi = (th, k) => lerp(tab(J, th), tab(R, th), smooth(0, 0.32, 1 - k)) - (1 - k) * ANG / 2;
  const P = q => { const p = pgP(q); return [p.x, p.y]; }, XY = (th, ph) => P(inv(th, ph));
  /* 中洋脊的折線；每一段沿著 φ＝固定，段與段之間沿著 θ＝固定（轉形斷層） */
  function ridge(k, i0) { const L = []; for (let i = i0 || 0; i < TF.length - 1; i++) { const a = TF[i], b = TF[i + 1], f = phi((a + b) / 2, k), q = L.length ? L[L.length - 1] : null; if (q) for (let j = 1; j < 3; j++) L.push({ th: a, ph: lerp(q.ph, f, j / 3), t: 1 }); L.push({ th: a, ph: f }, { th: b, ph: f }); } L.forEach(o => { o.p = XY(o.th, o.ph); }); return L; }

  /* ══════════ 海岸線：原本的轉折點全部保留，只在兩點之間加一點自然的小起伏 ══════════ */
  function rough(T, sd) {
    const o = []; T.forEach((a, i) => { const b = T[(i + 1) % T.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / 0.75)), am = Math.min(0.34, l * 0.09); for (let j = 0; j < n; j++) { const u = j / n, w = Math.sin(PI * u) * am * ((hash(i * 9.1 + j * 3.3 + sd) - 0.5) * 1.3 + (hash(i * 5.7 + Math.floor(j / 3) * 7.9 + sd) - 0.5)); o.push([a[0] + dx * u - dy / l * w, a[1] + dy * u + dx / l * w]); } }); return o;
  }
  const CO = { AF: rough(PG.AF, 11), SA: rough(PG.SA, 47) };
  const saAt = k => CO.SA.map(q => P(pgMove(q, k)));
  const trace = (c, L) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };

  /* ══════════ 今天的地形（簡化） ══════════ */
  const dseg = (T, x, y, close) => { let m = 1e9; for (let i = 0, n = T.length - (close ? 0 : 1); i < n; i++) { const a = T[i], b = T[(i + 1) % T.length], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), e = x - a[0] - dx * u, f = y - a[1] - dy * u, q = e * e + f * f; if (q < m) m = q; } return Math.sqrt(m); };
  /* 地貌：[顏色, 經度, 緯度, 半徑, 半徑, 份量] */
  const C = { rain: [38, 92, 48], forest: [66, 112, 56], sav: [142, 144, 76], dry: [178, 154, 96], sand: [222, 188, 126], red: [196, 142, 90], steppe: [160, 142, 106], grass: [120, 142, 72] };
  const LAND = {
    SA: {
      base: C.sav, light: [0.35, 0.94],
      bio: [[C.rain, -65, -3, 13, 8, 5], [C.rain, -55, 0, 7, 5, 3], [C.rain, -76, 5, 3, 4, 3], [C.sav, -66, 8, 5, 2.4, 3], [C.sav, -50, -13, 8, 6, 3], [C.dry, -40, -8, 5, 4.5, 4], [C.forest, -40, -17, 3, 5, 2.4], [C.forest, -50, -26, 5, 4, 3], [C.grass, -60, -34, 6, 5, 4], [C.sav, -61, -23, 5, 5, 2.4], [C.steppe, -68, -44, 4, 7, 5], [C.sand, -70.5, -23, 2.2, 6.5, 9], [C.dry, -78.5, -9, 2.2, 5, 4], [C.steppe, -67, -29, 3, 5, 3], [C.forest, -74, -43, 1.6, 6, 7], [C.forest, -70, -53, 4, 1.6, 4]],
      mt: [[[[-72.5, 9.5], [-74, 6], [-76, 2.5], [-78, -1], [-78.4, -5], [-76.6, -9.5], [-73.8, -13.5], [-70, -16.2], [-67.6, -19.5], [-67.4, -24], [-68.8, -28], [-69.8, -33], [-70.7, -38], [-71.6, -42], [-72.7, -47], [-72.6, -50.5], [-70.4, -52.8]], 1.75, 1.25, 1], [[[-66, 5], [-61, 5], [-57, 3]], 2.2, 0.3, 0], [[[-41, -16], [-43.5, -19.5], [-46, -22.5], [-49.5, -25.5]], 1.9, 0.42, 0], [[[-47, -10], [-48, -16]], 2.4, 0.2, 0]],
      river: [[[-74, -5], [-70, -4], [-65, -3], [-60, -3.2], [-55, -2.2], [-51.6, -1.2], [-49.8, 0.2]], [[-51, -20], [-54, -25], [-58.4, -27.4], [-60, -32], [-57.6, -34.8], [-55.6, -35.4]], [[-63, 5], [-66.5, 5.5], [-66, 7.6], [-60.6, 9.2]], [[-45, -18], [-43.4, -12], [-40.5, -9], [-37, -11]]], lake: [[-69.4, -15.9, 0.5, 0.35]],
      shelf: (x, y) => 0.75 + 5.2 * g2(x + 62, y + 47, 5, 6) + 2 * g2(x + 49, y - 1.5, 4, 3) + 1.3 * g2(x + 46, y + 27, 5, 5) - 0.35 * g2(x + 76, y + 18, 6, 26)
    },
    AF: {
      base: C.sav, light: [0.7, 0.72],
      bio: [[C.sand, 0, 24, 14, 6, 6], [C.sand, 24, 24, 13, 6, 6], [C.sand, 12, 27, 14, 4, 3], [C.dry, 8, 15, 28, 2.4, 3], [C.sav, 5, 10, 26, 3, 3], [C.rain, 20, 0, 9, 4.6, 6], [C.rain, -8, 6, 6, 2, 4], [C.rain, 10, 3, 3, 4, 3], [C.sav, 24, -11, 12, 5, 3], [C.red, 21, -23, 6, 4.5, 4], [C.sand, 14.4, -22, 2, 7, 7], [C.steppe, 21, -31, 5, 2.4, 3], [C.grass, 29, -28, 4, 4, 3], [C.forest, 38, 8, 4, 3.6, 3], [C.dry, 46, 5, 5, 6, 5], [C.dry, 39, 1, 3.4, 3, 2.4], [C.sav, 36, -8, 5, 7, 3], [C.forest, 2, 36, 9, 1.6, 6], [C.sand, 36, 20, 4, 5, 3]],
      mt: [[[[-9, 30.6], [-5.5, 32.8], [-1, 34.2], [4, 35.4], [8.5, 35.8]], 1.3, 0.62, 0], [[[4.5, 22.6], [8, 24]], 2, 0.42, 0], [[[16.5, 20], [19, 22]], 2, 0.48, 0], [[[9.8, 5], [11.8, 7.4]], 1.6, 0.4, 0], [[[37, 13.5], [38.5, 10], [37.5, 7], [40.5, 8.6]], 2.4, 0.72, 0], [[[30, 2], [29.4, -3], [31, -8], [34.6, -11], [35, -15]], 1.5, 0.45, 0], [[[36.4, 2], [36.6, -2.6], [35.4, -7]], 1.6, 0.48, 0], [[[31, -24.4], [29.6, -28.6], [27.6, -31], [22, -32.6]], 1.6, 0.58, 0], [[[15, -13], [16.6, -19], [17, -24]], 1.7, 0.36, 0]],
      river: [[[32.8, 0.6], [31.4, 4], [31, 9.5], [32.5, 15.6], [31, 19], [33, 21.6], [32.4, 25.6], [31, 30.6]], [[27, -8], [26, -1], [22.4, 1.9], [18, 0], [15.6, -4], [12.6, -5.8]], [[-10, 10], [-5, 14.6], [0, 16.8], [3.6, 12], [6.4, 7.4], [6.2, 4.8]], [[24, -14], [26, -17.8], [31, -16], [35.6, -18]], [[28, -29.6], [22, -28.8], [17, -28.6]]],
      lake: [[33, -1.1, 1.35, 1.1], [29.6, -6, 0.32, 2, 0.15], [34.5, -12, 0.3, 1.8, 0.05], [14.2, 13.2, 0.5, 0.4]],
      shelf: (x, y) => 0.8 + 1.7 * g2(x - 21, y + 36, 5, 3) + 0.9 * g2(x + 15, y - 11, 4, 4) + 0.9 * g2(x - 11, y - 34, 5, 3) + 3 * g2(x - 39, y - 19, 3, 6)
    }
  };
  function g2(x, y, a, b) { return Math.exp(-(x * x) / (a * a) - (y * y) / (b * b)); }
  /* 陸地：回傳 [高度, r, g, b]（還沒打光） */
  function land(L, x, y) {
    const wx = x + N(x, y, 5, 5, 3) * 3.4 + N(x, y, 1.6, 1.6, 5) * 1.2, wy = y + N(x, y, 5, 5, 7) * 3.4 + N(x, y, 1.6, 1.6, 9) * 1.2;
    let r = L.base[0], g = L.base[1], b = L.base[2], s = 1; for (const B of L.bio) { const q = B[5] * g2(wx - B[1], wy - B[2], B[3], B[4]); if (q > 0.01) { r += B[0][0] * q; g += B[0][1] * q; b += B[0][2] * q; s += q; } }
    let col = [r / s, g / s, b / s], M = 0, sn = 0;
    for (const T of L.mt) { const d = dseg(T[0], x + N(x, y, 3, 3, 13) * 1.1, y + N(x, y, 3, 3, 15) * 1.1) / T[1]; if (d < 2.4) { const q = T[2] * Math.exp(-d * d); M += q; if (T[3]) sn += Math.exp(-d * d * 1.7); } }
    const ax = x + NR(x, y, 1.1, 1, 25) * 0.9, ay = y + NR(x, y, 1.1, 2, 27) * 0.9, rd = 1 - Math.abs(NR(ax, ay, 1.8, 0, 17) + NR(ax, ay, 0.9, 3, 29) * 0.4) * 3, r2 = 1 - Math.abs(NR(ax, ay, 0.8, 2, 19) + NR(x, y, 0.5, 1, 43) * 0.4) * 3, f = NR(x, y, 0.45, 1, 21) * 0.6 + NR(x, y, 0.33, 3, 45) * 0.6, big = N(x, y, 4, 4, 23);
    const h = M * (0.55 + 0.5 * rd + 0.34 * r2) + 0.1 * rd + 0.07 * r2 + 0.05 * f + big * 0.2;
    col = mix(col, [134, 112, 86], clamp(M * 0.85 - 0.12, 0, 0.72)); if (sn > 0.3) { const w = smooth(1.12, 1.5, M * (0.55 + 0.5 * rd + 0.34 * r2) + (y < -30 ? 0.12 : 0) + (y < -44 ? 0.12 : 0)); col = mix(col, [240, 243, 244], w * 0.92); }
    const v = 1 + f * 0.13 + big * 0.1; return [h, col[0] * v, col[1] * v, col[2] * v];
  }
  /* 海水顏色：0＝大陸棚（淺）→ 1＝深海 */
  const SEA = [[0, [104, 172, 174]], [0.16, [70, 146, 164]], [0.45, [40, 112, 146]], [0.75, [25, 82, 118]], [1, [18, 62, 96]]];
  const sea = k => { for (let i = 1; i < SEA.length; i++) if (k <= SEA[i][0]) return mix(SEA[i - 1][1], SEA[i][1], (k - SEA[i - 1][0]) / (SEA[i][0] - SEA[i - 1][0])); return SEA[4][1]; };

  /* ══════════ 貼圖：一列一列算，可以分段 ══════════ */
  function* build(id, x0, y1, w, h, z) { /* z＝每度幾個像素 */
    const L = LAND[id], K = CO[id], T = K.map(q => [(q[0] - x0) * z, (y1 - q[1]) * z]), mk = () => { const s = canvas(w, h); return [s, s.getContext('2d')]; };
    const [mc, m] = mk(); trace(m, T); m.fillStyle = '#ffffff'; m.fill(); const MA = m.getImageData(0, 0, w, h).data; yield;
    /* 離海岸多遠：先算粗格，再內插 */
    const cs = 0.8, gw = Math.ceil(w / z / cs) + 2, gh = Math.ceil(h / z / cs) + 2, G = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) { for (let i = 0; i < gw; i++) G[j * gw + i] = dseg(PG[id], x0 + i * cs, y1 - j * cs, true); if (j % 6 === 5) yield; }
    const [sc, s] = mk(), [lc, l] = mk(), si = s.createImageData(w, h), li = l.createImageData(w, h), sd = si.data, ld = li.data, hN = new Float32Array(w), oN = new Float32Array(w), CX = new Float32Array(w), SX = new Float32Array(w), sa = id === 'SA';
    for (let i = 0; i < w; i++) { const a = (x0 + i / z) * D - l0; CX[i] = Math.cos(a); SX[i] = Math.sin(a); }
    for (let j = 0; j < h; j++) {
      const y = y1 - j / z, sy = Math.sin(y * D), cy = Math.cos(y * D); let hW = 0, oW = 0;
      for (let i = 0; i < w; i++) {
        const x = x0 + i / z, o = (j * w + i) * 4, al = MA[o + 3];
        if (al) { const q = land(L, x, y), e = clamp((L.light[1] * (q[0] - (hN[i] || q[0])) + L.light[0] * (q[0] - (hW || q[0]))) * (sa ? 2.5 : 2.2), -0.42, 0.5), v = 1.04 + e; hN[i] = hW = q[0]; ld[o] = clamp(q[1] * v, 22, 252); ld[o + 1] = clamp(q[2] * v, 24, 252); ld[o + 2] = clamp(q[3] * v, 20, 252); ld[o + 3] = al; } else { hN[i] = 0; hW = 0; }
        if (al < 255) {
          const u = i / z / cs, v = j / z / cs, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, g = b * gw + a, d = (G[g] * (1 - fu) + G[g + 1] * fu) * (1 - fv) + (G[g + gw] * (1 - fu) + G[g + gw + 1] * fu) * fv;
          const n1 = NR(x, y, 3.2, 0, 31), n2 = NR(x, y, 1.1, 1, 33), n3 = NR(x, y, 0.5, 2, 35) * 0.7 + NR(x, y, 0.36, 3, 47) * 0.5, dd = d + n1 * 0.5 * Math.min(1, d) + n2 * 0.35 * Math.min(1, d), sw = L.shelf(x, y);
          /* 大西洋海底的紋路：平行中洋脊的小丘＋沿著擴張方向的破裂帶 */
          const at = sa ? smooth(-64, -54, x) : (1 - smooth(8, 24, x)) * smooth(-62, -50, x), c0 = sp * sy + cp * cy * CX[i], th = Math.acos(clamp(c0, -1, 1)) / D; let fa = at * smooth(31, 37, th) * smooth(sw, sw + 3.5, d), q = n1 * 0.5 + n2 * 0.34 + n3 * 0.22;
          if (fa > 0.01) { const p1 = Math.atan2(cy * SX[i], sp * cy * CX[i] - cp * sy) / D, ph = p1 + (sa ? ANG : 0); if (!sa) fa *= smooth(-7, -1, p1 - phi(th, 0)); let f = 0; for (const t of TF) { const e = Math.abs(th - t); if (e < 1) f += Math.exp(-e * e / 0.035) * -0.5 + Math.exp(-(e - 0.42) * (e - 0.42) / 0.05) * 0.2; }
            q = lerp(q, n1 * 0.4 + N(ph, th, 0.62, 3.4, 37) * 0.75 + N(ph, th, 9, 0.8, 39) * 0.6 + n3 * 0.22 + f * (0.7 + N(ph, th, 8, 5, 41) * 0.9), fa); }
          /* 南美洲西岸外的海溝 */
          let tr0 = 0; if (sa) { const w0 = smooth(-68, -71, x) * smooth(-46, -40, y) * smooth(5, 1, y); if (w0 > 0) tr0 = w0 * Math.exp(-(d - 1.7) * (d - 1.7) / 0.16); }
          const dp = dd < sw ? 0.16 * smooth(0, sw, dd) : 0.16 + 0.5 * smooth(0, 1.1, dd - sw) + 0.34 * smooth(0.6, 9, dd - sw), e = clamp(((q - (oN[i] || q)) * 0.75 + (q - (oW || q)) * 0.65), -0.5, 0.5) * smooth(0, 1.4, dd - sw * 0.6), k = sea(clamp(dp + tr0 * 0.4 - q * 0.12 * smooth(1, 4, dd), 0, 1)), s1 = 1 + e * 0.95 - tr0 * 0.3; oN[i] = oW = q;
          sd[o] = clamp(k[0] * s1, 10, 240); sd[o + 1] = clamp(k[1] * s1, 28, 240); sd[o + 2] = clamp(k[2] * s1, 50, 240);
          /* 南美洲這一塊的邊緣慢慢淡掉，和底圖接起來 */
          let q0 = 255; if (sa) { const wl = smooth(-66, -70, x), nn = smooth(9, 14, y), ss = smooth(-54, -60, y), lim = Math.max(wl, nn, ss); q0 *= (1 - lim * smooth(sw + 8, sw + 14, d)) * smooth(0, 4, Math.min(x - x0, y1 - y, y - y1 + h / z)); } sd[o + 3] = q0;
        } else { oN[i] = 0; oW = 0; sd[o] = 60; sd[o + 1] = 130; sd[o + 2] = 150; sd[o + 3] = 255; }
      }
      if (j % 3 === 2) yield;
    }
    s.putImageData(si, 0, 0); l.putImageData(li, 0, 0);
    const pt = q => [(q[0] - x0) * z, (y1 - q[1]) * z], u = z / S, path = (c, R) => { c.beginPath(); R.forEach((q, i) => { const p = pt(q); if (!i) c.moveTo(p[0], p[1]); else if (i < R.length - 1) { const n = pt(R[i + 1]); c.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); } else c.lineTo(p[0], p[1]); }); };
    /* 岸邊的淺水、河、湖、海岸線 */
    s.lineJoin = l.lineJoin = l.lineCap = 'round'; for (const [q, a] of [[7, 0.07], [3, 0.2]]) { trace(s, T); s.strokeStyle = `rgba(190,232,224,${a})`; s.lineWidth = q * u; s.stroke(); }
    l.globalCompositeOperation = 'source-atop'; for (const R of L.river) { path(l, R); l.strokeStyle = 'rgba(30,60,60,0.35)'; l.lineWidth = 2.3 * u; l.stroke(); path(l, R); l.strokeStyle = 'rgba(104,168,184,0.95)'; l.lineWidth = 1.2 * u; l.stroke(); }
    for (const q of L.lake) { const p = pt(q); l.beginPath(); l.ellipse(p[0], p[1], q[2] * z, q[3] * z, q[4] || 0, 0, PI * 2); l.fillStyle = '#3f8ca4'; l.fill(); l.strokeStyle = 'rgba(30,60,60,0.5)'; l.lineWidth = 0.8 * u; l.stroke(); }
    trace(l, T); l.strokeStyle = 'rgba(64,50,32,0.55)'; l.lineWidth = 2.4 * u; l.stroke(); l.globalCompositeOperation = 'source-over';
    if (sa) { s.drawImage(lc, 0, 0); trace(s, T); s.strokeStyle = 'rgba(246,243,226,0.8)'; s.lineWidth = 1.1 * u; s.stroke(); return s.canvas; }
    trace(l, T); l.strokeStyle = 'rgba(246,243,226,0.8)'; l.lineWidth = 1.1 * u; l.stroke(); return [sc, lc];
  }
  const SB = { x0: -90, y1: 24, w: 90, h: 88, z: 7.5 }, X = {}; /* 南美洲那一塊的範圍（度） */
  function* job() { X.AF = yield* build('AF', LON0, LAT1, W, H, S); X.SA = yield* build('SA', SB.x0, SB.y1, SB.w * SB.z, SB.h * SB.z, SB.z); yield; X.M = canvas(W, H); X.F = canvas(W, H); X.C = canvas(W, H); X.slab = ['中龍', '犬頭龍', '舌羊齒'].map((n, i) => slab(i)); X.ok = true; }
  let J0 = job(); const work = ms => { const t = performance.now(); while (!X.ok && performance.now() - t < ms) J0.next(); };

  /* ══════════ 南美洲那一塊：網格的每一格都用 pgMove 算出角的位置 ══════════ */
  const CELL = 7.5, MX = SB.w / CELL, MY = Math.ceil(SB.h / CELL);
  function mesh(k, V) {
    const c = X.M.getContext('2d'), z = SB.z, T = X.SA; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    if (k === 0) { const p = P([SB.x0, SB.y1]); c.drawImage(T, p[0], p[1], T.width * S / z, T.height * S / z); return; }
    const G = []; for (let j = 0; j <= MY; j++) for (let i = 0; i <= MX; i++) G.push(P(pgMove([SB.x0 + i * CELL, SB.y1 - j * CELL], k)));
    c.globalCompositeOperation = 'lighter'; const q = CELL * z;
    for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) {
      if (!V[j * MX + i]) continue; const n = MX + 1, a = G[j * n + i], b = G[j * n + i + 1], d = G[(j + 1) * n + i], e = G[(j + 1) * n + i + 1], u = i * q, v = j * q;
      if (Math.max(a[0], b[0], d[0], e[0]) < 0 || Math.min(a[1], b[1], d[1], e[1]) > H) continue;
      for (const f of [0, 1]) { /* 兩個三角形；'lighter' 讓共用的邊剛好補滿、沒有縫 */
        const m0 = f ? [(e[0] - d[0]) / q, (e[1] - d[1]) / q, (e[0] - b[0]) / q, (e[1] - b[1]) / q] : [(b[0] - a[0]) / q, (b[1] - a[1]) / q, (d[0] - a[0]) / q, (d[1] - a[1]) / q], o = f ? e : a, ou = f ? u + q : u, ov = f ? v + q : v;
        c.save(); c.beginPath(); if (f) { c.moveTo(e[0], e[1]); c.lineTo(d[0], d[1]); c.lineTo(b[0], b[1]); } else { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); } c.closePath(); c.clip();
        c.transform(m0[0], m0[1], m0[2], m0[3], o[0] - m0[0] * ou - m0[2] * ov, o[1] - m0[1] * ou - m0[3] * ov); const x = Math.max(0, u - 3), y = Math.max(0, v - 3), w = Math.min(T.width, u + q + 3) - x, h = Math.min(T.height, v + q + 3) - y; c.drawImage(T, x, y, w, h, x, y, w, h); c.restore();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
  /* 哪幾格要畫：太平洋那一側遠離海岸的、非洲那一側（今天的中洋脊以東）的都不用 */
  const need = () => cached('pgV', () => { const V = []; for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) { const x = SB.x0 + (i + 0.5) * CELL, y = SB.y1 - (j + 0.5) * CELL; V.push(!(x < -72 && dseg(PG.SA, x, y, true) > 18) && !(x > -9 && y > -45) && !(x > -26 && y > 12)); } return V; });

  /* ══════════ 中洋脊：越靠近越年輕、越淺 ══════════ */
  function crest(C0, k) {
    const g = 1 - k, w = smooth(0, 0.3, g), n = Math.min(1, g * 1.9), L = ridge(k), i0 = L.findIndex(o => o.th >= 34.5), go = (A0, i1) => { c.beginPath(); for (let i = i1; i < A0.length; i++) i === i1 ? c.moveTo(A0[i].p[0], A0[i].p[1]) : c.lineTo(A0[i].p[0], A0[i].p[1]); c.stroke(); };
    if (w <= 0) return; const c = X.C.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; /* 北大西洋那一段：這張圖沒有畫北美洲，倒轉時淡出 */
    const nf = 1 - smooth(0.04, 0.4, k), al = c.globalAlpha;
    for (const [q, a] of [[136, 0.042], [110, 0.048], [85, 0.056], [61, 0.068], [39, 0.09], [21, 0.12], [9, 0.13]]) { c.strokeStyle = `rgba(112,186,204,${a})`; c.lineWidth = Math.max(2, q * n); c.globalAlpha = al * w; if (nf > 0) { c.globalAlpha = al * w * nf; go(L, 0); if (nf < 1) { c.globalAlpha = al * w * (1 - nf); go(L, i0); } } else go(L, i0); }
    /* 跟著海底一起移動的小丘：越老越不明顯 */
    const B = [[], [], []]; for (let i = 0; i < TF.length - 1; i++) { const a = TF[i], b = TF[i + 1], f = phi((a + b) / 2, k); if (a < 34 && nf < 0.5) continue; const m = Math.max(1, Math.round((b - a) / 1.6));
      for (let s = Math.ceil((g - 0.3) / 0.019); s * 0.019 < g - 0.012; s++) { if (s < 0) continue; const age = g - s * 0.019, e = age * ANG / 2; for (const d of [-1, 1]) for (let j = 0; j < m; j++) { const r = hash(s * 3.7 + i * 11.3 + j * 5.1 + d); if (r < 0.25) continue; const o = (hash(s * 1.9 + i * 7.7 + j * 2.3 + d) - 0.5) * 0.5, t0 = lerp(a, b, (j + 0.06) / m), t1 = lerp(a, b, (j + 0.6 + 0.36 * r) / m); B[age < 0.08 ? 0 : age < 0.18 ? 1 : 2].push(XY(t0, f + d * e + o), XY(t1, f + d * e + o)); } } }
    B.forEach((Q, i) => { for (const [o, q, a] of [[1.3, 1.5, `rgba(12,48,76,${[0.6, 0.42, 0.22][i]})`], [0, 1.2, `rgba(176,226,230,${[0.6, 0.38, 0.18][i]})`]]) { c.globalAlpha = al * w; c.strokeStyle = a; c.lineWidth = q; c.beginPath(); for (let j = 0; j < Q.length; j += 2) { c.moveTo(Q[j][0] + o, Q[j][1] + o * 0.6); c.lineTo(Q[j + 1][0] + o, Q[j + 1][1] + o * 0.6); } c.stroke(); } });
    /* 中央的裂谷 */
    for (const [q, a] of [[5.5, 'rgba(196,238,236,0.55)'], [2.2, 'rgba(14,50,76,0.92)']]) { c.strokeStyle = a; c.lineWidth = q; c.globalAlpha = al * w; if (nf > 0) { c.globalAlpha = al * w * nf; go(L, 0); if (nf < 1) { c.globalAlpha = al * w * (1 - nf); go(L, i0); } } else go(L, i0); } c.restore();
    /* 兩端慢慢淡掉 */
    c.globalCompositeOperation = 'destination-out'; const fade = (p, r, a) => { if (a <= 0) return; const G = c.createRadialGradient(p[0], p[1], r * 0.3, p[0], p[1], r); G.addColorStop(0, `rgba(30,60,80,${a})`); G.addColorStop(1, 'rgba(30,60,80,0)'); c.fillStyle = G; c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); };
    fade(L[L.length - 1].p, 105, 1); fade(L[0].p, 90, 1); fade(L[i0].p, 80, 1 - nf); c.globalCompositeOperation = 'source-over'; C0.drawImage(X.C, 0, 0);
  }

  /* ══════════ 化石區 ══════════ */
  const inside = (T, x, y) => { let r = false; for (let i = 0, j = T.length - 1; i < T.length; j = i++) { const a = T[i], b = T[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  /* 舌羊齒：在「拼好時」的位置種一片整齊的小葉子，兩邊各自分到自己陸地上的 */
  const leaves = () => cached('pgLv', () => { const Z = PG_ZONE.map(z => z.af), SF = PG.SA.map(q => pgMove(q, 1)), o = { AF: [], SA: [] }; let r = 0; for (let y = -42; y < -12; y += 2, r++) for (let x = -12 + (r % 2) * 1.35; x < 42; x += 2.7) { if (!inside(Z[0], x, y) || inside(Z[1], x, y) || inside(Z[2], x, y)) continue; const id = inside(SF, x, y) && dseg(SF, x, y, true) > 0.8 ? 'SA' : inside(PG.AF, x, y) && !inside(SF, x, y) && dseg(PG.AF, x, y, true) > 0.8 ? 'AF' : ''; if (id) o[id].push([[x - 0.45, y - 0.85], [x + 0.45, y + 0.85]]); } return o; });
  const bez = (c, a, b, w) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx + nx, my + ny, b[0], b[1]); c.quadraticCurveTo(mx - nx, my - ny, a[0], a[1]); };
  function fossils(c, id, k, co) {
    const mv = id === 'SA' ? q => P(pgMove(q, k)) : P, mf = id === 'SA' ? q => P(pgMove(q, k - 1)) : P; c.save(); trace(c, co); c.clip();
    c.fillStyle = 'rgba(24,34,30,0.2)'; c.fillRect(0, 0, W, H);
    PG.FOS.forEach((F, i) => { const T = PG_ZONE[i][id === 'SA' ? 'sa' : 'af'].map(mv), dot = F[8] === 'dots'; trace(c, T); c.fillStyle = dot ? 'rgba(74,150,70,0.42)' : F[2]; if (!dot) c.globalAlpha = 0.74; c.fill(); c.globalAlpha = 1;
      trace(c, T); c.strokeStyle = 'rgba(20,34,30,0.6)'; c.lineWidth = 4; c.stroke(); trace(c, T); c.strokeStyle = dot ? '#a9ec96' : A.tone(F[2], 0.55); c.lineWidth = 2; c.stroke();
      if (dot) { const Q = leaves()[id].map(q => [mf(q[0]), mf(q[1])]); c.beginPath(); Q.forEach(q => bez(c, q[0], q[1], 5.4)); c.strokeStyle = 'rgba(16,42,22,0.75)'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#a6f08e'; c.fill(); } }); c.restore();
  }
  /* 拼好時，兩岸之間細細的縫也接上同樣的顏色 */
  function joint(c, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; const T = []; for (let t = 66; t <= 92; t += 2) T.push(XY(t, tab(J, t) - 2.4)); for (let t = 92; t >= 66; t -= 2) T.push(XY(t, tab(J, t) + 2.6)); trace(c, T); c.clip(); PG.FOS.forEach((F, i) => { if (F[8] === 'dots') return; const Z = PG_ZONE[i].af.map(P); trace(c, Z); c.globalAlpha = a * 0.5; c.fillStyle = F[2]; c.fill(); c.globalAlpha = a; c.strokeStyle = A.tone(F[2], 0.55); c.lineWidth = 2; c.stroke(); }); c.restore(); }

  /* 圖例裡的化石：石板上的骨骼、葉子（示意） */
  function slab(i) {
    const w = 132, h = 58, T = canvas(w * 2, h * 2), c = T.getContext('2d'), im = c.createImageData(T.width, T.height), B = [[196, 184, 158], [190, 160, 128], [176, 168, 146]][i];
    for (let y = 0; y < T.height; y++) for (let x = 0; x < T.width; x++) { const f = (a, b) => N(a / 9, b / 9, 0.9, 0.7, 51 + i) * 0.5 + N(a / 9, b / 9, 0.36, 0.3, 53) * 0.4 + N(a / 9, b / 9, 5, 1.6, 55) * 0.4, v = f(x, y), s = 1 + v * 0.26 + (v - f(x - 1, y - 1)) * 0.7, o = (y * T.width + x) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = B[q] * s; im.data[o + 3] = 255; }
    c.putImageData(im, 0, 0); c.scale(2, 2); c.lineCap = c.lineJoin = 'round';
    const bone = f => { for (const [dx, dy, col] of [[1, 1.2, 'rgba(70,48,30,0.5)'], [0, 0, '#5b3f28']]) { c.save(); c.translate(dx, dy); c.strokeStyle = c.fillStyle = col; f(); c.restore(); } }, ln = (w0, ...q) => { c.lineWidth = w0; c.beginPath(); q.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    if (i === 0) { /* 中龍：細長的嘴、長尾巴、划水的腳 */
      const y0 = x => 30 + 5.5 * Math.sin((x - 20) / 19) * smooth(20, 60, x), X1 = 126;
      bone(() => { c.beginPath(); c.moveTo(5, 28.6); c.quadraticCurveTo(17, 27.4, 21, 25); c.quadraticCurveTo(28, 24.6, 29, 30); c.quadraticCurveTo(27, 34.6, 21, 33.6); c.quadraticCurveTo(16, 31.2, 5, 30.4); c.closePath(); c.fill();
        for (let x = 29; x < X1; x += 2.3) { const r = x < 38 ? 1.1 : x < 72 ? 1.5 : lerp(1.4, 0.45, (x - 72) / 54); c.beginPath(); c.arc(x, y0(x), r, 0, PI * 2); c.fill(); if (x > 38 && x < 70) { const q = 8.2 * Math.sin((x - 34) / 40 * PI) + 1.4; for (const s of [-1, 1]) { c.lineWidth = 1.15; c.beginPath(); c.moveTo(x, y0(x)); c.quadraticCurveTo(x + 1.6, y0(x) + s * q * 0.7, x + 4.4, y0(x) + s * q); c.stroke(); } } else if (x >= 74 && x < 112) ln(0.8, [x + 1, y0(x) - 3.4 * (1 - (x - 74) / 44)], [x, y0(x) + 3.4 * (1 - (x - 74) / 44)]); }
        for (const [x, l] of [[39, 9], [71, 13]]) for (const s of [-1, 1]) { const y = y0(x), k = [x + 2, y + s * l * 0.62], f = [x + 8, y + s * l]; ln(1.8, [x, y + s * 1.5], k); ln(1.5, k, f); for (let j = -2; j < 3; j++) ln(0.8, f, [f[0] + 6 - Math.abs(j) * 0.6, f[1] + s * 2.4 + j * 1.5]); } });
      c.fillStyle = '#c4b89e'; c.beginPath(); c.ellipse(22.6, 28.6, 1.5, 1.2, 0, 0, PI * 2); c.fill();
    } else if (i === 1) { /* 犬頭龍：像狗的頭骨、很大的犬齒 */
      c.translate(66, 28); c.scale(1.12, 1.12); bone(() => {
        c.beginPath(); c.moveTo(-31, -2); c.quadraticCurveTo(-31, -8, -24, -9.6); c.quadraticCurveTo(-10, -11, -2, -15.6); c.quadraticCurveTo(8, -20, 19, -18.4); c.quadraticCurveTo(30, -18, 32, -8); c.quadraticCurveTo(30, -2, 24, 1.4); c.quadraticCurveTo(12, 5.4, 4, 3.4); c.lineTo(-29, 3); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-28, 9.6); c.lineTo(4, 9.4); c.quadraticCurveTo(10, 2, 15, -6); c.quadraticCurveTo(22, -6, 23, 2); c.quadraticCurveTo(20, 13, 8, 18); c.quadraticCurveTo(-12, 20, -25, 17); c.quadraticCurveTo(-30, 14, -28, 9.6); c.fill(); });
      c.fillStyle = '#b99a7a'; c.beginPath(); c.ellipse(2, -8, 4.4, 4.6, 0, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(17, -10.4, 7.6, 4.6, 0.12, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(-26.6, -4.6, 1.9, 1.4, 0, 0, PI * 2); c.fill();
      c.fillStyle = '#f1e4c8'; c.strokeStyle = '#4b3220'; c.lineWidth = 0.7; const tooth = (x, y, w, l) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.4, y + l * 0.7, x + w * 0.3, y + l); c.quadraticCurveTo(x + w, y + l * 0.5, x + w, y); c.closePath(); c.fill(); c.stroke(); };
      for (let j = 0; j < 3; j++) tooth(-28.4 + j * 2.7, 2.6, 1.1, 4); tooth(-18, 2.4, 2.1, 10.6); for (let j = 0; j < 6; j++) tooth(-12 + j * 2.9, 2.6, 1.35, 3.8); tooth(-22.4, 10.2, 1.6, -7.4); for (let j = 0; j < 6; j++) tooth(-13.4 + j * 2.9, 10, 1.2, -2.8);
    } else { /* 舌羊齒：像舌頭的葉子，中間一條粗的主脈、兩側網狀細脈 */
      for (const [x, y, a, l, w0] of [[30, 34, -0.16, 54, 9.6], [62, 20, 0.12, 62, 10.4], [54, 47, 0.03, 58, 8.4]]) { c.save(); c.translate(x - 22, y); c.rotate(a); const Q = o => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 0.3, -w0 * 0.7 - o, l * 0.66, -w0 * 1.2 - o, l, 0); c.bezierCurveTo(l * 0.66, w0 * 1.2 + o, l * 0.3, w0 * 0.7 + o, 0, 0); c.closePath(); }; c.save(); c.translate(1.2, 1.4); Q(0); c.fillStyle = 'rgba(60,44,28,0.45)'; c.fill(); c.restore(); const G = c.createLinearGradient(0, -w0, 0, w0); G.addColorStop(0, '#6d6a3e'); G.addColorStop(0.5, '#4c4e2c'); G.addColorStop(1, '#5d5a36'); Q(0); c.fillStyle = G; c.fill(); c.save(); Q(0); c.clip(); c.strokeStyle = 'rgba(214,206,158,0.6)'; for (let j = 1; j < 24; j++) for (const s of [-1, 1]) { c.lineWidth = 0.55; const u = j * l / 24; c.beginPath(); c.moveTo(u - 3, 0); c.quadraticCurveTo(u + 2, s * w0 * 0.4, u + 8, s * w0); c.stroke(); } c.restore(); c.strokeStyle = '#d8cfa2'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, 0.4); c.lineTo(l * 0.95, 0); c.stroke(); Q(0); c.strokeStyle = '#38351e'; c.lineWidth = 0.8; c.stroke(); c.restore(); }
    }
    return T;
  }
  const LG = { x: 12, y: 10, w: 446, h: 141 };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function legend(c) {
    c.fillStyle = 'rgba(12,32,38,0.86)'; rr(c, LG.x, LG.y, LG.w, LG.h, 10); c.fill(); label(c, tr('古生物化石分布', 'Fossil finds'), LG.x + 12, LG.y + 26, YEL, 'left', NP);
    PG.FOS.slice().reverse().forEach(([z, e, col, , , , , , sty], i) => { const x = LG.x + 10 + i * 147, y = LG.y + 36, w = 132, h = 58; c.save(); rr(c, x, y, w, h, 7); c.save(); c.clip(); c.drawImage(X.slab[i], x, y, w, h); c.restore(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); c.restore();
      if (zh()) { const tw = z.length * 22, x0 = x + (w - tw - 34) / 2; chip(c, x0, y + h + 11, col, sty); label(c, z, x0 + 34, y + h + 30, WHT, 'left', NP); } else { c.save(); c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; const m = c.measureText(e).width; c.translate(x + w / 2, 0); if (m > 142) c.scale(142 / m, 1); c.fillStyle = A.tone(col, 0.3); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e, 0, y + h + 30); c.restore(); } });
  }
  function chip(c, x, y, col, sty) { rr(c, x, y, 27, 20, 4); c.fillStyle = sty === 'dots' ? '#33633a' : col; c.fill(); c.strokeStyle = A.tone(col, 0.5); c.lineWidth = 2; c.stroke(); if (sty === 'dots') { c.beginPath(); for (const u of [6, 13.5, 21]) bez(c, [x + u - 2.4, y + 15], [x + u + 2.4, y + 5], 5); c.fillStyle = '#a6f08e'; c.fill(); } }

  /* ══════════ 一整張圖（只有 k 或化石開關改變時才重畫） ══════════ */
  function scene(k, fos) {
    const c = X.F.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const sa = saAt(k), af = cached('pgAf', () => CO.AF.map(P));
    c.drawImage(X.AF[0], 0, 0); mesh(k, need());
    /* 南美洲那一塊只畫到中洋脊為止 */
    const L = ridge(k, TF.indexOf(32.6)), a = L[0].p, b = L[L.length - 1].p; c.save(); c.beginPath(); c.moveTo(-10, -10); c.lineTo(a[0], -10); L.forEach(o => c.lineTo(o.p[0], o.p[1])); c.lineTo(b[0], H + 10); c.lineTo(-10, H + 10); c.closePath(); c.clip(); c.drawImage(X.M, 0, 0); c.restore();
    crest(c, k);
    c.lineWidth = 1; c.strokeStyle = 'rgba(214,240,246,0.13)'; c.beginPath(); for (let l = -105; l <= 75; l += 15) { const x = Math.round(P([l, 0])[0]) + 0.5; c.moveTo(x, 0); c.lineTo(x, H); } for (let l = -60; l <= 45; l += 15) if (l) { const y = Math.round(P([0, l])[1]) + 0.5; c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    const eq = P([0, 0])[1]; c.strokeStyle = 'rgba(236,246,246,0.4)'; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(0, eq); c.lineTo(W, eq); c.stroke(); c.setLineDash([]);
    c.drawImage(X.AF[1], 0, 0); if (fos) fossils(c, 'AF', k, af); c.lineJoin = 'round'; c.strokeStyle = 'rgba(250,246,230,0.8)'; c.lineWidth = 1.1; trace(c, af); c.stroke();
    c.save(); trace(c, sa); c.clip(); c.drawImage(X.M, 0, 0); c.restore(); if (fos) { fossils(c, 'SA', k, sa); joint(c, smooth(0.95, 1, k)); }
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(250,246,230,0.8)'; c.lineWidth = 1.1; trace(c, sa); c.stroke();
    c.drawImage(cached('pgVg', () => { const s = canvas(W, H), q = s.getContext('2d'), G = q.createRadialGradient(W / 2, H * 0.48, 300, W / 2, H * 0.48, 640); G.addColorStop(0, 'rgba(8,24,36,0)'); G.addColorStop(1, 'rgba(8,24,36,0.5)'); q.fillStyle = G; q.fillRect(0, 0, W, H); return s; }), 0, 0);
  }
  let key = '';
  /* 沒有底板的字：加深色邊 */
  function halo(c, s, x, y, col, al, a) { c.save(); c.globalAlpha = a === undefined ? 1 : a; c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,34,50,0.8)'; c.lineWidth = 4.5; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  function draw(c) {
    const k = PGS.k, q = k + '|' + PGS.fos; if (q !== key) { scene(k, PGS.fos); key = q; } c.drawImage(X.F, 0, 0);
    halo(c, tr('赤道', 'Equator'), 14, P([0, 0])[1] - 8, 'rgba(240,246,240,0.9)', 'left');
    const a = P([20, 5]), s = P(pgMove([-58, -12], k)), o = XY(63, phi(63, k)), al = 1 - smooth(0.2, 0.32, k);
    if (al > 0) (zh() ? ['大西洋'] : ['Atlantic', 'Ocean']).forEach((t, i) => halo(c, t, o[0] - 14, o[1] + 6 + i * 27, '#d6f0ff', 'center', al));
    label(c, tr('非洲', 'Africa'), a[0], a[1], '#fff2c8', 'center'); label(c, tr('南美洲', 'South America'), s[0], s[1] - 8, '#fff2c8', 'center');
    if (PGS.fos) legend(c);
    halo(c, tr('簡化的海岸線；南美洲繞著地球上的一個軸轉回去', 'Simplified coastlines; South America is rotated about an axis through the Earth'), 14, H - 6, 'rgba(246,243,234,0.92)', 'left');
    label(c, pgAge(), 938, 36, YEL, 'right');
  }

  const old = window.pgDraw; let bad = false; const idle = () => { if (X.ok || bad) return; try { work(8); } catch (e) { bad = true; } setTimeout(idle, 30); };
  window.addEventListener('load', () => setTimeout(idle, 2600));
  window.pgDraw = function (c, t, dt) {
    if (!bad && !X.ok) try { work(26); } catch (e) { bad = true; console.warn('drift redraw fallback', e); }
    if (bad || !X.ok) return old(c, t, dt); /* 貼圖還沒算好的一兩秒：先用原本的畫法 */
    /* 時間：跟原檔同一行 */
    if (PGS.to !== null) { const d = PGS.to - PGS.k, step = dt * 0.35; PGS.k = Math.abs(d) <= step ? PGS.to : PGS.k + Math.sign(d) * step; if (PGS.k === PGS.to) PGS.to = null; pgUI(); }
    c.save(); try { draw(c); c.restore(); } catch (e) { bad = true; console.warn('drift redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); old(c, t, 0); }
  };
})();
