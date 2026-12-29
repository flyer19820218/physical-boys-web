/* ==================================================================
   earth_interior_1 分頁四「瀝青滴漏實驗」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（gog、ham、brk、snip、cut、year、days、n、grow、fall、ac、earth）、時間都沿用原檔；
   畫錯時自動退回原本的 pfDraw。
   多一個放大圈（把同一個場景放大再畫一次）：敲的時候看瀝青塊，剪開以後看漏斗口。
   不畫手（跟原本一樣）：槌子自己敲、剪鉗自己伸進來。
   瀝青＝又黑又亮：用「反射窗戶」的方式上色（gloss），碎塊的斷面是好幾個凹下去的貝殼狀曲面。
   新增 EI1Art.gloss、glossRev、hammer，之後的動畫可以借用。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art, A = window.ES3Art; if (!E || !A || typeof LABS === 'undefined' || !LABS.pf || typeof PF === 'undefined') return;
  const { clamp, lerp, smooth, hash, label, glow, canvas, cached } = E, W = 960, H = 540, TAU = Math.PI * 2, YEL = '#ffe066', WHT = '#f6f3ea', GRY = '#cfdad5', ICE = '#bfefff', NP = { plate: false };
  const F = PF.F, S = PF.STAND, K = PF.BK, X0 = PF.BLK.x, GY = 440, SH = '#1a100a';
  const n2 = (x, y, s, sd) => A.noise(x + 300, y + 300, s, s, 960, 960, sd);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const grad = (c, x0, y0, x1, y1, P) => { const G = c.createLinearGradient(x0, y0, x1, y1); P.forEach(([p, k]) => G.addColorStop(p, k)); return G; };
  const poly = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  /* 目前這個動作做到哪裡（0～1）；只讀，不改狀態 */
  const prog = (L, n) => L.cur && L.cur.n === n && L.cur.t0 !== undefined ? clamp((L.t_ - L.cur.t0) / L.cur.d, 0, 1) : -1;

  /* ══════════ 黑亮的瀝青：法線 (x,y,z) → 顏色。反射左上方的窗戶、右邊的藥品架、下面的木桌 ══════════ */
  const box = (v, a, b, e) => smooth(a - e, a + e, v) * smooth(b + e, b - e, v);
  function gloss(nx, ny, nz, o) {
    const rx = 2 * nz * nx, ry = 2 * nz * ny, q = 1 + Math.max(-0.98, 2 * nz * nz - 1), px = rx / q, py = ry / q;
    const win = (box(px, -0.72, -0.47, 0.03) + box(px, -0.42, -0.17, 0.03)) * (box(py, -0.8, -0.5, 0.03) + 0.85 * box(py, -0.45, -0.16, 0.03));
    const side = box(px, 0.5, 0.68, 0.07) * box(py, -0.7, 0.25, 0.12) * 0.3, wood = smooth(0.3, 0.75, py) * 0.05, sky = smooth(0.5, -1.0, py) * 0.15, f = Math.pow(1 - clamp(nz, 0, 1), 3), d = Math.max(0, -nx * 0.5 - ny * 0.6 + nz * 0.6), k = o || 1;
    return [18 + 13 * d + (win * 214 + side * 150 + sky * 96 + wood * 205 + f * 26) * k, 17 + 12 * d + (win * 224 + side * 170 + sky * 132 + wood * 138 + f * 32) * k, 18 + 11 * d + (win * 228 + side * 178 + sky * 146 + wood * 92 + f * 34) * k];
  }
  /* 高度圖 → 圖（z＝高度，m＝遮罩 0～1）；一次算 q 倍大，再縮成兩張小的 */
  function shade(w, h, q, Z, M, tint) {
    const n = Math.round(w * q), m = Math.round(h * q), T = canvas(n, m), c = T.getContext('2d'), im = c.createImageData(n, m), D = im.data;
    for (let j = 1; j < m - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i, a = M[o]; if (a <= 0) continue;
      let nx = -(Z[o + 1] - Z[o - 1]) * q / 2, ny = -(Z[o + n] - Z[o - n]) * q / 2, l = Math.hypot(nx, ny, 1), C = gloss(nx / l, ny / l, 1 / l), e = tint ? tint(i / q, j / q) : 0, t = o * 4;
      D[t] = clamp(C[0] + e * 78, 14, 255); D[t + 1] = clamp(C[1] + e * 40, 13, 255); D[t + 2] = clamp(C[2] + e * 14, 13, 255); D[t + 3] = 255 * a; }
    c.putImageData(im, 0, 0); const P = [T]; for (let i = 0; i < 2; i++) { const p = P[i], R = canvas(p.width / 2, p.height / 2), k = R.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(p, 0, 0, R.width, R.height); P.push(R); } P.shift(); return P;
  }

  /* ══════════ 瀝青塊：原點＝底部中央；整塊與碎塊共用同一個外形 ══════════ */
  const Q = 5, BX = 66, BT = 60, BW = BX * 2, BH = 66;
  function lumpZ(x, y) { /* 圓圓鈍鈍、熔過的表面；> 0 才是瀝青 */
    const wx = x + n2(x, y, 30, 201) * 9 + n2(x, y, 10, 203) * 1.4, wy = y + n2(x, y, 26, 205) * 6 + n2(x, y, 9, 207) * 1, u = Math.abs(wx / 58), v = (wy + 22) / (wy < -22 ? 29 : 24), f = Math.pow(u, 2.15) + Math.pow(Math.abs(v), wy < -22 ? 2.05 : 3);
    let z = 36 * (f < 1 ? Math.sqrt(1 - f) : -(f - 1)); if (f < 1) { z += n2(x, y, 24, 209) * 4.2 + n2(x, y, 11, 211) * 0.9;
      /* 幾個鈍鈍的大面，交界是圓的稜：像一塊敲下來、放久了的瀝青 */
      const px = x + n2(x, y, 19, 213) * 5, py = y + n2(x, y, 17, 215) * 5; for (const [a, b, h, gx, gy] of [[-24, -34, 25, 0.4, 0.5], [-30, -10, 25, 0.34, -0.16], [2, -12, 27.5, -0.06, -0.3], [16, -36, 24, -0.14, 0.62], [36, -16, 21, -0.52, -0.12], [-52, -20, 13, 0.9, 0.1]]) { const dx = px - a, dy = py - b, q = h + gx * dx + gy * dy + (dx * dx + dy * dy) * 0.0022, m = clamp(0.5 + (z - q) / 5, 0, 1); z = lerp(z, q, m) - m * (1 - m) * 2.5; } } return [z, f];
  }
  const each = f => { const n = BW * Q, m = BH * Q, Z = new Float32Array(n * m), M = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) f(j * n + i, i / Q - BX, j / Q - BT, Z, M); return [Z, M]; };
  const lumpPic = () => cached('pfLump', () => { const [Z, M] = each((o, x, y, Z, M) => { const [z, f] = lumpZ(x, y); Z[o] = z; M[o] = clamp((1 - f) * 28, 0, 1); }); return shade(BW, BH, Q, Z, M); });
  /* 碎塊：種子點決定裂成哪幾塊；[x, y, 落地後的 x, 轉幾度, 落地的 y] */
  const SEED = [[-47, -13, -94, -0.55, 438], [-20, -14, -50, -0.2, 443], [-33, -39, -70, -1.3, 434], [6, -9, 3, 0.12, 441], [-4, -41, -18, 2.4, 432], [31, -21, 47, 0.34, 443], [15, -37, 27, 1.0, 433], [51, -14, 92, 0.75, 440], [42, -40, 70, 1.9, 433]];
  const cell = (x, y) => { const wx = x + n2(x, y, 17, 221) * 9 + n2(x, y, 4.5, 223) * 1.2, wy = y + n2(x, y, 17, 225) * 9 + n2(x, y, 4.5, 227) * 1.2; let a = 1e9, b = 1e9, id = 0; SEED.forEach((s, i) => { const d = Math.hypot(wx - s[0], (wy - s[1]) * 0.8); if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d; }); return [id, b - a]; };
  function shards() {
    return cached('pfShards', () => {
      const n = BW * Q, m = BH * Q, ID = new Int8Array(n * m).fill(-1), Z = new Float32Array(n * m), M = new Float32Array(n * m), G = new Float32Array(n * m), B = SEED.map(() => [n, 0, m, 0]);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const o = j * n + i, x = i / Q - BX, y = j / Q - BT, [z0, f] = lumpZ(x, y); if (f >= 1.02) { continue; } const [id, gap] = cell(x, y), s = SEED[id]; ID[o] = id; const b = B[id]; b[0] = Math.min(b[0], i); b[1] = Math.max(b[1], i); b[2] = Math.min(b[2], j); b[3] = Math.max(b[3], j);
        /* 貝殼狀斷口：幾個凹下去的碗，取最低的那一個；兩個碗相交的地方就是尖銳的稜；碗裡有一圈一圈的波紋 */
        let z = 40, rp = 0; for (let k = 0; k < 6; k++) { const h1 = hash(id * 13.1 + k * 3.7), a = k / 6 * TAU + h1 * 1.1 + id, R = 13 + 15 * hash(id * 7.7 + k * 5.3), cx = s[0] + Math.cos(a) * R, cy = s[1] + Math.sin(a) * R * 0.8, dd = Math.hypot(x - cx, (y - cy) * 1.1), v = 9 + 6 * hash(id * 3.9 + k * 9.1) - (R - dd) * 0.62 + dd * dd * 0.011 + (R - 13) * 0.35, r2 = Math.sin(dd * dd * 0.085 + n2(x, y, 9, 231 + k) * 2.4) * 0.05 * smooth(3, 9, dd) * smooth(26, 14, dd); if (v < z) { z = v; rp = r2; } }
        z = Math.min(z + rp, z0 + 3) + n2(x, y, 6, 229) * 0.22; Z[o] = z - 3.6 * Math.exp(-gap / 0.8) - 2.4 * smooth(0.94, 1.02, f); M[o] = clamp((1.0 - f) * 28, 0, 1); G[o] = Math.min(gap, (1 - f) * 40);
      }
      return SEED.map((s, id) => {
        const [i0, i1, j0, j1] = B[id], p = 3, w = i1 - i0 + 1 + p * 2, h = j1 - j0 + 1 + p * 2, z = new Float32Array(w * h), a = new Float32Array(w * h), g = new Float32Array(w * h); let sx = 0, sy = 0, k = 0, R = [];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const I = clamp(i + i0 - p, 0, n - 1), J = clamp(j + j0 - p, 0, m - 1), o = J * n + I, q = j * w + i; z[q] = Z[o]; if (ID[o] === id && M[o] > 0) { a[q] = M[o]; g[q] = G[o]; const x = I / Q - BX, y = J / Q - BT; sx += x; sy += y; k++; if (G[o] < 0.5) R.push([x, y]); } }
        for (let q = 0; q < w * h; q++) if (a[q] <= 0) z[q] = z[q] || 0;
        sx /= k; sy /= k; const cs = Math.cos(s[3]), sn = Math.sin(s[3]), low = Math.max(...R.map(([x, y]) => (x - sx) * sn + (y - sy) * cs)), wd = Math.max(...R.map(([x, y]) => Math.abs((x - sx) * cs - (y - sy) * sn)));
        /* 很薄的邊緣會透出一點點深褐色 */
        return { P: shade(w / Q, h / Q, Q, z, a, (x, y) => 0.75 * smooth(1.5, 0, g[Math.round(y * Q) * w + Math.round(x * Q)])), ox: (i0 - p) / Q - BX - sx, oy: (j0 - p) / Q - BT - sy, w: w / Q, h: h / Q, x: sx, y: sy, tx: s[2], ty: s[4] - GY - low + 1, rot: s[3], g: s[4] - GY, wd };
      }).sort((a, b) => a.g - b.g);
    });
  }
  /* 尖尖的小碎片 */
  const CHIP = Array.from({ length: 30 }, (_, i) => { const s = i % 2 ? 1 : -1, r = hash(i * 3.3 + 1); return { x: -8 + s * (10 + r * 98), y: -9 + 16 * hash(i * 5.9), h: 30 + 62 * hash(i * 7.3), r: 1.1 + 3.4 * Math.pow(hash(i * 9.7), 2.4), a: (hash(i * 11.9) - 0.5) * 1.1, w: s * TAU * (1 + Math.floor(hash(i * 2.1) * 2)), l: 1 + 0.9 * hash(i * 4.7), id: i }; });
  function chip(c, q, x, y, a) {
    const r = q.r, l = q.l, h = k => hash(q.id * 3.1 + k); c.save(); c.translate(x, y); c.rotate(a); const P = [[-r * l, r * (0.1 + 0.4 * h(1))], [-r * (0.7 - 0.5 * h(2)), -r * (0.4 + 0.5 * h(3))], [r * (0.1 + 0.6 * h(4)), -r * (0.3 + 0.4 * h(5))], [r * l, r * (0.5 * h(6))], [r * (0.5 - 0.6 * h(7)), r * 0.62]], m = [r * (h(8) - 0.5) * 0.7, -r * 0.05]; poly(c, P); c.fillStyle = '#1c1a1b'; c.fill();
    poly(c, [P[0], P[1], m]); c.fillStyle = h(9) > 0.5 ? '#9fb3b9' : '#4b565b'; c.fill(); poly(c, [P[1], P[2], m]); c.fillStyle = h(9) > 0.5 ? '#3c4448' : '#b6c8cd'; c.fill(); poly(c, [P[3], P[4], m]); c.fillStyle = '#2a211d'; c.fill(); c.restore();
  }
  const mip = (P, z) => P[z > 1.4 ? 0 : 1];
  function lump(c, L, z) {
    c.save(); c.translate(X0, GY);
    if (L.brk <= 0) { glow(c, SH, 8, 1, 70, 8, 0.85); glow(c, SH, 0, -1, 58, 5, 0.8); c.drawImage(mip(lumpPic(), z), -BX, -BT, BW, BH); c.restore(); return; }
    const p = clamp(L.brk, 0, 1), k = 1 - Math.pow(1 - p, 2.4), SHD = shards();
    for (const s of SHD) { const x = lerp(s.x, s.tx, k), up = clamp((lerp(s.y, s.ty, p * p) - s.ty) / -40, 0, 1); glow(c, SH, x + 4, s.g + 1, s.wd + 7, 5, 0.95 * (1 - up * 0.6)); }
    CHIP.forEach((q, i) => { if (q.y < 0) one(q, i); });
    for (const s of SHD) { const y = lerp(s.y, s.ty, p * p) - Math.sin(Math.PI * p) * (s.y < -28 ? 13 : 3); c.save(); c.translate(lerp(s.x, s.tx, k), y); c.rotate(s.rot * smooth(0, 1, p)); c.drawImage(mip(s.P, z), s.ox, s.oy, s.w, s.h); c.restore(); }
    CHIP.forEach((q, i) => { if (q.y >= 0) one(q, i); });
    function one(q) { const x = lerp(-8, q.x, k), y = lerp(-46, q.y, p * p) - Math.sin(Math.PI * Math.pow(p, 0.8)) * q.h * 0.8; if (p >= 1) glow(c, SH, x + 1, q.y + 1.5, q.r * q.l + 2.5, 2.2, 0.9); chip(c, q, x, y, q.a + q.w * p); }
    if (p < 0.35) { const a = 1 - p / 0.35; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, '#ffe9b8', -8, -47, 40 + 40 * p, 24 + 20 * p, 0.55 * a); c.strokeStyle = `rgba(255,244,214,${0.8 * a})`; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const g = Math.PI + (i + 0.5) / 9 * Math.PI, r0 = 16 + 60 * p, r1 = r0 + 12 * a; c.beginPath(); c.moveTo(-8 + Math.cos(g) * r0, -46 + Math.sin(g) * r0 * 0.8); c.lineTo(-8 + Math.cos(g) * r1, -46 + Math.sin(g) * r1 * 0.8); c.stroke(); } c.restore(); }
    c.restore();
  }

  /* ══════════ 淺色的厚木板 ══════════ */
  const boardPic = () => cached('pfBoard', () => {
    const w = 290, h = 50, q = 2, T = canvas(w * q, h * q), c = T.getContext('2d'); c.scale(q, q); c.translate(15 - PF.BOARD.x0, 8 - 420); const a = PF.BOARD.x0, b = PF.BOARD.x1, top = () => { c.beginPath(); c.moveTo(a + 14, 422); c.lineTo(b - 14, 422); c.lineTo(b, 447); c.lineTo(a, 447); c.closePath(); };
    top(); c.fillStyle = grad(c, a, 0, b, 0, [[0, '#e6c491'], [0.5, '#d6ae76'], [1, '#b98c55']]); c.fill(); c.save(); c.clip(); for (let i = 0; i < 46; i++) { const y = 421 + hash(i * 3.1) * 28; c.strokeStyle = i % 3 ? `rgba(122,78,36,${0.1 + 0.2 * hash(i)})` : 'rgba(255,236,196,0.3)'; c.lineWidth = 0.4 + hash(i * 1.7) * 0.8; c.beginPath(); c.moveTo(a, y); c.bezierCurveTo(a + 90, y + (hash(i * 5) - 0.5) * 6, b - 90, y + (hash(i * 7) - 0.5) * 6, b, y + (hash(i * 9) - 0.5) * 2); c.stroke(); } c.restore();
    c.beginPath(); c.rect(a, 447, b - a, 9); c.fillStyle = grad(c, 0, 447, 0, 456, [[0, '#b0824c'], [1, '#6f4a26']]); c.fill(); c.fillStyle = 'rgba(74,44,18,0.35)'; for (let i = 0; i < 40; i++) c.fillRect(a + hash(i * 2.7) * (b - a), 447, 0.8, 9 * hash(i * 4.1)); c.strokeStyle = 'rgba(255,240,208,0.85)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(a, 447); c.lineTo(b, 447); c.stroke(); return T;
  });

  /* ══════════ 槌子：木柄＋鋼製槌頭（下端平的敲擊面、上端圓頭）；o＝握把位置與角度，跟原檔一樣 ══════════ */
  const hammerPic = () => cached('pfHam', () => {
    const q = 4, w = 172, h = 76, T = canvas(w * q, h * q), c = T.getContext('2d'), N = PF.HAM.len; c.scale(q, q); c.translate(30, 38); c.lineJoin = 'round';
    const hd = () => { c.beginPath(); c.moveTo(-18, -5); c.quadraticCurveTo(-20, 0, -18, 5); c.bezierCurveTo(4, 9.4, 26, 7.4, 44, 4.6); c.bezierCurveTo(66, 3.2, 84, 4, N + 8, 5); c.lineTo(N + 8, -5); c.bezierCurveTo(84, -4, 66, -3.2, 44, -4.6); c.bezierCurveTo(26, -7.4, 4, -9.4, -18, -5); c.closePath(); };
    hd(); c.fillStyle = grad(c, 0, -8, 0, 8, [[0, '#a8703a'], [0.22, '#f0cb92'], [0.5, '#d39a58'], [0.8, '#9a6330'], [1, '#6b3f1a']]); c.fill(); c.save(); c.clip(); for (let i = 0; i < 24; i++) { const y = (hash(i * 3.7) - 0.5) * 16; c.strokeStyle = `rgba(96,54,20,${0.12 + 0.24 * hash(i)})`; c.lineWidth = 0.35 + hash(i * 2) * 0.5; c.beginPath(); c.moveTo(-20, y); c.bezierCurveTo(20, y * 1.1 + 1, 60, y * 0.5, N, y * 0.7); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(58,32,12,0.8)'; c.lineWidth = 0.7; hd(); c.stroke();
    const ST = (a, r) => grad(c, a - r, 0, a + r, 0, [[0, '#5b656a'], [0.14, '#b4bfc4'], [0.27, '#f8fbfc'], [0.42, '#a9b4b9'], [0.66, '#6c777d'], [0.86, '#a3aeb3'], [1, '#434c51']]), part = f => { c.beginPath(); f(); c.closePath(); c.fillStyle = ST(N, 11.5); c.fill(); c.strokeStyle = 'rgba(30,38,42,0.75)'; c.lineWidth = 0.6; c.stroke(); };
    part(() => { c.moveTo(N - 6, -14); c.lineTo(N - 7, -16); c.bezierCurveTo(N - 12, -19, N - 9, -28, N, -28); c.bezierCurveTo(N + 9, -28, N + 12, -19, N + 7, -16); c.lineTo(N + 6, -14); });
    part(() => { c.moveTo(N - 6, -14.5); c.quadraticCurveTo(N - 6, -9, N - 10, -8); c.lineTo(N - 10, 7); c.quadraticCurveTo(N - 6.5, 9, N - 7.5, 13); c.lineTo(N + 7.5, 13); c.quadraticCurveTo(N + 6.5, 9, N + 10, 7); c.lineTo(N + 10, -8); c.quadraticCurveTo(N + 6, -9, N + 6, -14.5); });
    part(() => { c.moveTo(N - 9.5, 12.5); c.lineTo(N - 11, 14.5); c.lineTo(N - 11, 21.4); c.lineTo(N - 9.6, 23); c.lineTo(N + 9.6, 23); c.lineTo(N + 11, 21.4); c.lineTo(N + 11, 14.5); c.lineTo(N + 9.5, 12.5); });
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(N - 10.6, 14.8); c.lineTo(N + 10.6, 14.8); c.stroke(); c.strokeStyle = 'rgba(28,36,40,0.6)'; c.beginPath(); c.moveTo(N - 10.6, 21.2); c.lineTo(N + 10.6, 21.2); c.stroke();
    /* 鐵楔、木柄穿出來的端面 */
    c.fillStyle = '#c08a4e'; c.beginPath(); c.ellipse(N + 11, -0.5, 1.6, 4.6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(58,32,12,0.8)'; c.lineWidth = 0.5; c.stroke(); return T;
  });
  function hammer(c, o) { c.save(); c.translate(o.x, o.y); c.rotate(o.a || 0); c.drawImage(hammerPic(), -30, -38, 172, 76); c.restore(); }
  function hammerShadow(c, o) { const N = PF.HAM.len, a = o.a || 0, hx = o.x + N * Math.cos(a), hy = o.y + N * Math.sin(a) + 24, u = clamp((452 - hy) / 170, 0, 1), v = clamp((448 - o.y) / 170, 0, 1); glow(c, SH, hx + 3 + u * 26, 443 + u * 6, 26 + u * 26, 6 + u * 4, 0.9 * Math.pow(1 - u, 2)); glow(c, SH, (hx + o.x) / 2 + 2, 443, 66, 6, 0.75 * Math.pow(1 - v, 2)); }

  /* ══════════ 旋轉體（漏斗裡的瀝青、往下垂的那一滴、燒杯裡的一堆）：每一列查表上色 ══════════
     r(y)＝那個高度的半徑；k＝解析度 */
  const NS = 65, lut = () => cached('pfLut', () => { const w = 128, T = canvas(w, NS), c = T.getContext('2d'), im = c.createImageData(w, NS); for (let j = 0; j < NS; j++) for (let i = 0; i < w; i++) { const th = (j / (NS - 1) * 2 - 1) * 1.5, u = clamp((i + 0.5) / w * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u), C = gloss(u * Math.cos(th), -Math.sin(th), z * Math.cos(th)), o = (j * w + i) * 4; for (let e = 0; e < 3; e++) im.data[o + e] = clamp(C[e], 14, 255); im.data[o + 3] = 255; } c.putImageData(im, 0, 0); return T; });
  function glossRev(c, x, y0, y1, r, k, T) {
    k = k || 3; const n = Math.ceil((y1 - y0) * k); if (n <= 0) return; let R = 1; for (let i = 0; i <= n; i += 2) R = Math.max(R, r(y0 + i / k)); const w = Math.ceil(R * k) * 2 + 4;
    if (!T) T = canvas(w, n); else if (T.width < w || T.height < n) { T.width = Math.max(w, T.width); T.height = Math.max(n, T.height); } const q = T.getContext('2d'); q.clearRect(0, 0, T.width, T.height); const U = lut(), m = w / 2;
    for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) / k, a = r(y); if (a < 0.15) continue; const s = Math.atan((r(y + 0.6) - r(y - 0.6)) / 1.2), j = clamp(Math.round((s / 1.5 + 1) / 2 * (NS - 1)), 0, NS - 1); q.drawImage(U, 0, j, 128, 1, m - a * k, i, a * 2 * k, 1); }
    c.drawImage(T, 0, 0, w, n, x - m / k, y0, w / k, n / k);
  }
  Object.assign(E, { gloss, glossRev, hammer });

  /* ══════════ 鐵架、漏斗、燒杯 ══════════ */
  const hwAt = y => y <= F.apex ? lerp(F.rw, 6, (y - F.rim) / (F.apex - F.rim)) : 6, ryAt = r => r * 0.13;
  /* 轉折處磨圓一點的漏斗內壁 */
  const inR = y => { let s = 0; for (let i = -2; i <= 2; i++) s += hwAt(y + i * 2.4); return s / 5 - 1.7; };
  const standPic = () => cached('pfStand', () => {
    const q = 2, T = canvas(240 * q, 350 * q), c = T.getContext('2d'); c.scale(q, q); c.translate(-530, -115); c.lineJoin = c.lineCap = 'round'; const a = 548, b = 738;
    poly(c, [[a + 12, 432], [b - 12, 432], [b, 449], [a, 449]]); c.fillStyle = grad(c, a, 432, b, 449, [[0, '#7d8a90'], [0.4, '#56636a'], [1, '#39444a']]); c.fill(); c.fillStyle = grad(c, 0, 449, 0, 457, [[0, '#4d595f'], [1, '#20282c']]); rr(c, a, 449, b - a, 8, 2); c.fill(); c.strokeStyle = 'rgba(214,228,232,0.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a + 1, 449); c.lineTo(b - 1, 449); c.stroke();
    glow(c, '#12181a', S.x + 3, 439, 12, 4, 0.9); c.fillStyle = grad(c, S.x - 4, 0, S.x + 4, 0, [[0, '#4a555a'], [0.3, '#f2f7f8'], [0.55, '#a2adb2'], [1, '#434d52']]); rr(c, S.x - 3.6, S.y0, 7.2, 439 - S.y0, 3); c.fill();
    c.fillStyle = grad(c, 0, S.clampY - 11, 0, S.clampY + 11, [[0, '#8d999e'], [0.4, '#59656b'], [1, '#2c363a']]); rr(c, S.x - 9, S.clampY - 11, 19, 22, 3); c.fill(); c.strokeStyle = 'rgba(20,28,32,0.7)'; c.lineWidth = 0.8; c.stroke(); /* 夾頭與旋鈕 */
    c.fillStyle = grad(c, 0, S.clampY - 6, 0, S.clampY + 6, [[0, '#dfe7e9'], [0.5, '#8c979c'], [1, '#4b565b']]); rr(c, S.x - 22, S.clampY - 5.5, 12, 11, 3); c.fill(); c.stroke(); rr(c, S.x + 10, S.clampY - 3, F.x - hwAt(S.clampY) - 5 - S.x - 10, 6, 1); c.fill(); return T;
  });
  function ring(c, front) { const r = hwAt(S.clampY) + 4, y = S.clampY; c.save(); c.lineCap = 'butt'; for (const [w, col, o] of [[5.4, '#39444a', 0], [4, '#98a5ab', 0], [1.4, '#f4f9fa', -0.9]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(F.x, y + o, r, 5.6, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.stroke(); } c.restore(); }
  /* 漏斗裡的瀝青（貼圖一張；液面高度每滴一滴降一點點） */
  const conePic = () => cached('pfCone', () => { const k = 4, T = canvas(2 * 56 * k, 130 * k), c = T.getContext('2d'); c.scale(k, k); glossRev(c, 56, 0, 122, y => { const Y = y + 152; return Y < F.stemEnd - 14 ? inR(Y) : lerp(inR(Y), Math.min(inR(Y), 3.5), smooth(F.stemEnd - 14, F.stemEnd, Y)); }, k);
    /* 斜斜的錐面上，窗戶的反光拉成長條 */
    c.lineCap = 'round'; for (const [u, w, a] of [[-0.6, 4.6, 0.6], [-0.42, 2.2, 0.4], [0.72, 1.6, 0.3]]) { c.strokeStyle = grad(c, 0, 12, 0, 82, [[0, 'rgba(214,234,239,0)'], [0.15, `rgba(214,234,239,${a})`], [0.75, `rgba(200,224,230,${a * 0.75})`], [1, 'rgba(200,224,230,0)']]); c.lineWidth = w; c.beginPath(); c.moveTo(56 + u * inR(166), 14); c.lineTo(56 + u * inR(230), 78); c.stroke(); } return T; });
  function funnel(c, L) {
    const surf = F.rim + 12 + L.n * 0.4, end = L.cut ? F.stemEnd : F.tip - 3, r = inR(surf), ry = ryAt(r); ring(c, false);
    /* 玻璃：後緣 */
    c.save(); c.lineJoin = c.lineCap = 'round'; const R = F.rw + 2, Ry = ryAt(R), side = m => { c.moveTo(F.x + m * R, F.rim); c.lineTo(F.x + m * 7.4, F.apex - 3); c.quadraticCurveTo(F.x + m * 6.3, F.apex, F.x + m * 6.3, F.apex + 5); c.lineTo(F.x + m * 6, L.cut ? F.stemEnd : F.tip - 6); };
    c.beginPath(); side(-1); if (L.cut) c.lineTo(F.x + 6, F.stemEnd); else c.arc(F.x, F.tip - 6, 6, Math.PI, 0, true); c.lineTo(F.x + 6.3, F.apex + 5); c.quadraticCurveTo(F.x + 6.3, F.apex, F.x + 7.4, F.apex - 3); c.lineTo(F.x + R, F.rim); c.ellipse(F.x, F.rim, R, Ry, 0, 0, Math.PI, true); c.closePath(); c.fillStyle = grad(c, F.x - R, 0, F.x + R, 0, [[0, 'rgba(224,244,247,0.34)'], [0.4, 'rgba(210,236,240,0.12)'], [1, 'rgba(24,52,58,0.3)']]); c.fill();
    c.strokeStyle = 'rgba(232,247,249,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(F.x, F.rim, R, Ry, 0, Math.PI, TAU); c.stroke(); c.restore();
    /* 瀝青：錐體＋細管，再蓋上平滑發亮的表面 */
    c.save(); c.beginPath(); c.rect(F.x - 60, surf, 120, end - surf); c.clip(); c.drawImage(conePic(), F.x - 56, 152, 112, 130); c.restore();
    c.save(); c.beginPath(); c.ellipse(F.x, surf, r, ry, 0, 0, TAU); c.fillStyle = grad(c, F.x - r, surf - ry, F.x + r * 0.6, surf + ry, [[0, '#1c1c1e'], [0.3, '#59686d'], [0.42, '#232528'], [1, '#161516']]); c.fill(); c.clip(); c.fillStyle = 'rgba(224,240,244,0.88)'; for (const [a, b] of [[-0.62, -0.38], [-0.33, -0.09]]) { c.beginPath(); c.moveTo(F.x + r * a, surf - ry * 0.6); c.lineTo(F.x + r * b, surf - ry * 0.72); c.lineTo(F.x + r * (b + 0.1), surf + ry * 0.24); c.lineTo(F.x + r * (a + 0.08), surf + ry * 0.3); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = 'rgba(196,214,218,0.5)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(F.x, surf, r - 0.3, ry, 0, 0.1, Math.PI - 0.1); c.stroke();
    /* 玻璃：前面、兩側的亮邊、窗戶反光 */
    c.save(); c.lineJoin = c.lineCap = 'round'; for (const m of [-1, 1]) for (const [w, col] of [[3.6, 'rgba(26,54,60,0.55)'], [2.2, 'rgba(206,232,237,0.9)'], [0.8, 'rgba(255,255,255,0.95)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); side(m); c.stroke(); }
    c.strokeStyle = 'rgba(206,232,237,0.9)'; c.lineWidth = 1.7; c.beginPath(); if (L.cut) c.ellipse(F.x, F.stemEnd, 6, 1.3, 0, 0, Math.PI); else c.arc(F.x, F.tip - 6, 6, Math.PI, 0, true); c.stroke();
    c.strokeStyle = 'rgba(245,253,254,0.96)'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(F.x, F.rim, R, Ry, 0, 0, Math.PI); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,255,255,0.38)'; c.beginPath(); c.moveTo(F.x - R * 0.72, F.rim + 13); c.lineTo(F.x - R * 0.3, F.apex - 26); c.stroke(); c.restore();
    ring(c, true);
  }
  /* 往下垂的一滴：從漏斗口慢慢長大、拉出細頸 */
  const dropGeo = g => { const rb = 3 + 12 * Math.pow(g, 0.8), neck = 4 + 26 * g * g * g; return { rb, cy: neck + rb * 0.9 }; };
  const TD = canvas(120, 220), TF = canvas(120, 180), TP = canvas(320, 170);
  const dropR = (g, D) => { const rn = lerp(3.3, 0.55, Math.pow(g, 2.2)), ys = Math.max(0.5, D.cy - D.rb * 1.75); return y => { if (y > D.cy) return Math.sqrt(Math.max(0, D.rb * D.rb - (y - D.cy) * (y - D.cy))); const nk = rn + (3.5 - rn) * Math.exp(-Math.max(0, y) / (3 + 5 * g)), v = clamp((y - ys) / (D.cy - ys), 0, 1); return nk + (D.rb - nk) * Math.pow(0.5 - 0.5 * Math.cos(Math.PI * v), 0.86); }; };
  const pileH = n => n > 0 ? 4 + 3.2 * n : 0, pileW = n => n > 0 ? 12 + 3.4 * n : 0;
  function drip(c, L) {
    if (!L.cut) return; const y0 = F.stemEnd - 0.5;
    if (L.grow > 0) { const D = dropGeo(L.grow); glossRev(c, F.x, y0, y0 + 0.5 + D.cy + D.rb, (f => y => f(y - F.stemEnd))(dropR(L.grow, D)), 3, TD); }
    else glossRev(c, F.x, y0, y0 + 3, y => 3.5 * Math.sqrt(Math.max(0, 1 - Math.pow((y - y0) / 3, 2))), 3, TD);
    if (L.fall >= 0) { const u = L.fall, bot = K.base - 1.5 - pileH(L.n), cy = lerp(F.stemEnd + 43.5, bot - 9, u * u), rb = 14 - u * 0.6, v = rb * (1 + 0.16 * Math.sin(Math.min(1, u * 2) * Math.PI / 2)), tail = 12 + 10 * u, t0 = cy - v - tail; /* 斷掉的細絲：上面縮回去、下面跟著掉 */
      const up = 16 * (1 - smooth(0, 0.5, u)); if (up > 1) glossRev(c, F.x, F.stemEnd + 2, F.stemEnd + 2 + up, y => 1.5 * (1 - (y - F.stemEnd - 2) / up) + 0.2, 3, TP);
      glossRev(c, F.x, t0, cy + v, y => { if (y > cy) return rb * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / v, 2))); const k = clamp((y - t0) / (cy - t0), 0, 1); return 0.35 + k * 0.9 + (rb - 1.25) * Math.pow(0.5 - 0.5 * Math.cos(Math.PI * clamp((k - 0.28) / 0.72, 0, 1)), 0.86); }, 3, TF); }
  }
  /* 燒杯裡的一堆：剛掉下來的那一滴還是圓的，之後慢慢攤平、融進去 */
  function pile(c, L) {
    if (L.n <= 0) return; const s = L.n >= 9 ? 0.55 : L.fall >= 0 ? 1 : smooth(0, 0.62, L.grow), n = L.n - 1 + s, w = pileW(n), h = pileH(n), b = K.base + 1, lump = 1 - s, top = b - h, ly = top + lerp(-7, 13, s), lr = 12.6 * Math.pow(lump, 0.25); glow(c, '#0f1a1c', K.x + 3, b - 1, w + 9, 7, 0.75);
    const f = y => { const v = (b - y) / Math.max(1, h), base = v < 1 ? w * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, v), 1.9)), 0.62) * (1 - 0.06 * Math.pow(Math.max(0, 1 - v * 5), 2)) : 0, q = (y - ly) / Math.max(0.1, lr), a = Math.abs(q) < 1 ? lr * Math.sqrt(1 - q * q) : 0; return Math.pow(Math.pow(base, 3) + Math.pow(a, 3), 1 / 3); };
    glossRev(c, K.x, Math.min(top, ly - lr), b, f, 3, TP); c.save(); c.beginPath(); c.ellipse(K.x, b - 0.2, w * 0.94, Math.min(5.5, w * 0.13), 0, 0, Math.PI); c.fillStyle = '#19181a'; c.fill(); c.strokeStyle = 'rgba(176,140,104,0.45)'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(K.x, b - 0.8, w * 0.92, Math.min(5.2, w * 0.13), 0, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
  }
  const bk = () => E.vessel('pfBk', { hw: K.hw, H: K.H, ry0: 6.5, ry1: 6, dir: 1 });
  function apparatus(c, L) {
    glow(c, SH, 650, 455, 118, 9, 0.85); c.drawImage(standPic(), 530, 115, 240, 350); glow(c, '#12181a', K.x + 10, K.base + 2, 62, 8, 0.7);
    const O = { x: K.x, y: K.base }; E.vdraw(c, bk(), 'bk', O); pile(c, L); if (L.fall >= 0) drip(c, L); E.vdraw(c, bk(), 'fr', O); if (L.fall < 0) drip(c, L); funnel(c, L);
  }
  /* 剪鉗：刀口剛好夾住漏斗下端；剪下來的封口小玻璃管夾在刀口上帶走 */
  function snips(c, L) {
    const s = L.snip; if (s.y < -100) return; const op = 0.05 + 0.3 * s.open;
    if (L.cut) { c.save(); c.translate(s.x - 2, s.y); c.rotate(-0.1); const g = Math.min(1, (F.tip - 6 - s.y) / 60); c.rotate(-0.5 * g); c.fillStyle = '#1b1a1b'; rr(c, -3.6, -2, 7.2, 10, 3.6); c.fill(); c.strokeStyle = 'rgba(222,242,246,0.95)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-6, 6); c.arc(0, 6, 6, Math.PI, 0, true); c.lineTo(6, -2); c.stroke(); c.restore(); }
    c.save(); c.translate(s.x, s.y); c.rotate(-0.75); c.translate(27, 0); c.lineJoin = c.lineCap = 'round';
    for (const g of [-1, 1]) { c.save(); c.rotate(-g * op * 0.62); c.scale(1, g);
      c.beginPath(); c.moveTo(7, -4); c.lineTo(-3, -5); c.lineTo(-22, 0); c.lineTo(-34, 0.2); c.quadraticCurveTo(-31, 6.5, -20, 9.5); c.quadraticCurveTo(-8, 12, 4, 8); c.lineTo(13, 6); c.closePath(); c.fillStyle = grad(c, 0, -4, 0, 11, [[0, '#f2f6f7'], [0.35, '#a9b4b9'], [0.8, '#5f6a70'], [1, '#3e484d']]); c.fill(); c.strokeStyle = 'rgba(26,34,38,0.85)'; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-33, 0.6); c.lineTo(-21, 0.8); c.stroke();
      const hd = () => { c.beginPath(); c.moveTo(7, 3); c.bezierCurveTo(26, 5, 44, 17, 92, 13); }; for (const [w, k] of [[10.5, '#5e1712'], [8.6, '#c43a2c'], [2.4, '#f28a78']]) { c.strokeStyle = k; c.lineWidth = w; c.save(); if (w < 3) c.translate(0, -g * 2.2); hd(); c.stroke(); c.restore(); } c.restore(); }
    c.fillStyle = grad(c, -5, -5, 5, 5, [[0, '#f4f8f9'], [1, '#606b71']]); c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(26,34,38,0.8)'; c.lineWidth = 0.8; c.stroke(); c.beginPath(); c.moveTo(-2.4, 2.4); c.lineTo(2.4, -2.4); c.stroke(); c.restore();
  }

  /* ══════════ 護目鏡：掛在鉤子上；戴上時往上移、淡出（跟原本一樣） ══════════ */
  function goggles(c, L) {
    const { x: hx, y: hy } = PF.GOG, e = smooth(0, 1, L.gog); c.fillStyle = '#c7d0d2'; c.beginPath(); c.arc(hx, hy, 4.5, 0, TAU); c.fill(); c.fillStyle = '#5b676b'; c.beginPath(); c.arc(hx + 0.8, hy + 1, 2.2, 0, TAU); c.fill(); if (L.gog >= 1) return;
    c.save(); c.globalAlpha *= 1 - e; c.translate(hx, hy + 44 - e * 90); c.lineCap = c.lineJoin = 'round'; for (const m of [-1, 1]) for (const [w, k] of [[7, '#1f2a2e'], [4.6, '#46565c'], [1.2, '#8b9ba0']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(0, -44 + e * 60); c.quadraticCurveTo(m * 50, -34, m * 45, 0); c.stroke(); }
    const P = () => { c.beginPath(); c.moveTo(-46, -12); c.bezierCurveTo(-40, -22, 40, -22, 46, -12); c.bezierCurveTo(51, 6, 42, 21, 24, 20); c.bezierCurveTo(12, 19, 8, 9, 0, 9); c.bezierCurveTo(-8, 9, -12, 19, -24, 20); c.bezierCurveTo(-42, 21, -51, 6, -46, -12); c.closePath(); };
    P(); c.fillStyle = 'rgba(150,212,232,0.42)'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.5)'; for (const [a, w] of [[-34, 11], [-18, 4], [14, 9]]) { poly(c, [[a, -24], [a + w, -24], [a + w - 15, 24], [a - 15, 24]]); c.fill(); } c.restore();
    for (const [w, k] of [[6, '#2c3a3f'], [3.8, '#dfe9ec'], [1.2, '#ffffff']]) { c.strokeStyle = k; c.lineWidth = w; P(); c.stroke(); } c.fillStyle = '#7d8d92'; for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(m * (12 + i * 9), -18.6 + i * i * 0.35, 1.3, 0, TAU); c.fill(); } c.restore();
  }

  /* ══════════ 放大圈 ══════════ */
  const LX = 388, LY0 = 168, LR = 104; let la = 0, lb = 0;
  function lens(c, a, z, cx, cy, tx, ty, ld, paint) {
    if (a <= 0.01) return; c.save(); c.globalAlpha *= a; const dx = tx - LX, dy = ty - LY0, d = Math.hypot(dx, dy); if (ld > 0) { c.save(); c.globalAlpha *= ld; c.setLineDash([6, 5]); for (const [w, k] of [[4.4, 'rgba(18,26,28,0.55)'], [2, YEL]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(LX + dx / d * LR, LY0 + dy / d * LR); c.lineTo(tx, ty); c.stroke(); } c.restore(); }
    glow(c, '#0c1416', LX + 6, LY0 + 11, LR * 1.22, LR * 1.22, 0.6); c.save(); c.beginPath(); c.arc(LX, LY0, LR, 0, TAU); c.clip(); c.translate(LX - cx * z, LY0 - cy * z); c.scale(z, z); paint(c); c.restore();
    c.fillStyle = (() => { const G = c.createRadialGradient(LX - LR * 0.3, LY0 - LR * 0.4, LR * 0.4, LX, LY0, LR); G.addColorStop(0, 'rgba(255,255,255,0.05)'); G.addColorStop(0.8, 'rgba(10,20,22,0)'); G.addColorStop(1, 'rgba(10,20,22,0.45)'); return G; })(); c.beginPath(); c.arc(LX, LY0, LR, 0, TAU); c.fill();
    c.strokeStyle = '#33291a'; c.lineWidth = 9; c.stroke(); c.strokeStyle = grad(c, LX - LR, LY0 - LR, LX + LR, LY0 + LR, [[0, '#fbf3dc'], [0.35, '#b9a477'], [0.6, '#efe2bd'], [1, '#7d6a45']]); c.lineWidth = 6; c.stroke(); c.restore();
  }
  const bg = () => cached('pfBg', () => { const T = canvas(W, H), q = T.getContext('2d'); q.drawImage(E.lab(W, H, 396), 0, 0); q.fillStyle = grad(q, 0, 456, 0, 480, [[0, 'rgba(14,20,20,0)'], [1, 'rgba(14,20,20,0.7)']]); q.fillRect(0, 456, W, H - 456); return T; });
  function left(c, L, z) { glow(c, SH, 192, 456, 150, 9, 0.8); c.drawImage(boardPic(), PF.BOARD.x0 - 15, 412, 290, 50); hammerShadow(c, L.ham); lump(c, L, z); hammer(c, L.ham); }
  function lenses(c, dt, L) {
    const off = L.earth > 0, A1 = L.i < 2 && !off, B1 = L.i >= 2 && !off, st = v => (v ? dt : -dt) * 4; la = clamp(la + st(A1 && lb <= 0), 0, 1); lb = clamp(lb + st(B1 && la <= 0), 0, 1); if (off) { la = 0; }
    const fade = 1 - smooth(0, 0.35, L.earth); if (off) lb = Math.min(lb, fade);
    if (la > 0) lens(c, la, 1.75, X0 + 2, 412, X0 + 52, 388, L.cur ? 0 : 1, q => { q.drawImage(bg(), 0, 0); left(q, L, 2); });
    if (lb > 0) lens(c, lb, 2.75, F.x, 293, F.x - 12, F.stemEnd + 2, L.cur && /^snip/.test(L.cur.n) ? 0 : 1, q => { q.fillStyle = grad(q, F.x - 40, 255, F.x + 40, 331, [[0, '#8fb0b2'], [1, '#4c6f74']]); q.fillRect(F.x - 60, 230, 120, 130); drip(q, L); funnel(q, L); snips(q, L); });
  }

  /* ══════════ 時間：時鐘、年份、滴落紀錄 ══════════ */
  function clock(c, x, y, r, a) {
    glow(c, '#0c1416', x + 3, y + 5, r * 1.25, r * 1.25, 0.6); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = grad(c, x - r, y - r, x + r, y + r, [[0, '#fffdf4'], [1, '#d9d6c6']]); c.fill(); c.strokeStyle = '#3a474b'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#c3cfd2'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#3a474b';
    for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; c.lineWidth = i % 3 ? 1.1 : 2.2; c.beginPath(); c.moveTo(x + Math.sin(g) * r * 0.84, y - Math.cos(g) * r * 0.84); c.lineTo(x + Math.sin(g) * r * (i % 3 ? 0.73 : 0.66), y - Math.cos(g) * r * (i % 3 ? 0.73 : 0.66)); c.stroke(); }
    c.lineCap = 'round'; for (const [g, l, w, k] of [[a / 12 + 5.2, 0.44, 3, '#2c383c'], [a, 0.68, 2, '#c0392b']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(g) * r * l, y - Math.cos(g) * r * l); c.stroke(); } c.fillStyle = '#2c383c'; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); c.lineCap = 'butt';
  }
  function time(c, L) {
    if (!L.cut) { const V = E.wrap(c, tr('1927 年：加熱倒進漏斗，|等 3 年冷卻', '1927: melted into the funnel,|cooled 3 years'), 400); E.lines(c, V, V[0].length > 20 ? F.x + 30 : F.x, 88, GRY, 'center'); return; }
    const yx = 862, run = L.cur && (L.cur.n === 'grow' || L.cur.n === 'fall'), w = prog(L, 'wait'), en = tr('', 'e') === 'e';
    c.save(); clock(c, 722, 62, 30, w >= 0 ? w * TAU * 3 : (L.year - PF.START) * TAU / 2.5); c.restore();
    label(c, L.days ? (L.days === 1 ? tr('過了 1 天', '1 day later') : tr('過了 1 個月', '1 month later')) : tr(`${Math.floor(L.year)} 年`, `Year ${Math.floor(L.year)}`), yx, 70, YEL, 'center', { size: L.days ? (en ? 26 : 30) : 34 });
    if (L.days) { label(c, tr('看不出在動', 'No visible change'), yx, 112, WHT, 'center'); return; }
    if (run) label(c, tr('快轉中', 'Fast-forward'), yx, 107, GRY, 'center', NP);
    if (!L.n) return; const last = L.n >= 9 && !(L.cur && L.cur.n === 'grow'), V = last ? E.wrap(c, tr('第 10 滴還在等…', 'Still waiting for|drop 10…'), 230) : [], x = 712, y = L.ac ? 116 : 143, dy = 27, r0 = 171; E.panel(c, x, y, 240, r0 + (L.n - 1 + V.length) * dy + 13 - y);
    if (L.ac) label(c, tr('裝了冷氣：滴得更慢', 'Air-con: slower drips'), x + 120, 142, ICE, 'center', NP);
    for (let i = 0; i < L.n; i++) { const [a, m] = PF.DROPS[i], col = i >= 7 ? ICE : WHT, Y = r0 + i * dy; label(c, tr(`第 ${i + 1} 滴`, `Drop ${i + 1}:`), x + 14, Y, col, 'left', NP); label(c, tr(`${a} 年 ${m} 月`, `${a}-${String(m).padStart(2, '0')}`), x + 226, Y, col, 'right', NP); }
    V.forEach((s, i) => label(c, s, x + 14, r0 + (9 + i) * dy, YEL, 'left', NP));
  }

  /* ══════════ 跟地球比一比 ══════════ */
  const QX = 28, QW = 136, QD = 20, Q0 = 78, Q1 = 168, Q2 = 292;
  const blockPic = () => cached('pfEarth', () => { /* 立體的一塊：上＝岩石圈（地殼＋地函最上部，冷、硬），下＝軟流圈 */
    const q = 2, T = canvas(190 * q, 250 * q), c = T.getContext('2d'); c.scale(q, q); c.translate(-14, -54); const a = QX, b = QX + QW, e = QD, u = 12;
    const paint = (x0, dark) => { c.drawImage(E.tile('crust', 200, 30), x0, Q0 - 12); c.save(); c.beginPath(); c.rect(x0, Q0 + 18, 200, Q1 - Q0 - 18); c.clip(); c.drawImage(E.tile('unknown', 200, 100, { k0: 0, k1: 0.35 }), x0, Q0 + 18); c.fillStyle = 'rgba(176,92,62,0.3)'; c.fillRect(x0, Q0, 200, 200); c.restore(); c.save(); c.beginPath(); c.rect(x0, Q1, 200, Q2 - Q1); c.clip(); c.drawImage(E.tile('mantle', 200, 130, { k0: 0.35, k1: 0.95 }), x0, Q1); c.restore(); if (dark) { c.fillStyle = `rgba(24,12,10,${dark})`; c.fillRect(x0, Q0 - 12, 200, 260); } };
    c.save(); c.beginPath(); c.rect(a, Q0, QW, Q2 - Q0); c.clip(); paint(a); c.restore(); c.save(); c.transform(e / QW, -u / QW, 0, 1, b, 0); c.beginPath(); c.rect(0, Q0, QW, Q2 - Q0); c.clip(); paint(0, 0.36); c.restore();
    poly(c, [[a, Q0], [a + e, Q0 - u], [b + e, Q0 - u], [b, Q0]]); c.fillStyle = grad(c, a, Q0 - u, b, Q0, [[0, '#f0dcae'], [1, '#c4a570']]); c.fill();
    c.strokeStyle = 'rgba(255,246,222,0.75)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(a, Q0); c.lineTo(b, Q0); c.lineTo(b, Q2); c.moveTo(b, Q0); c.lineTo(b + e, Q0 - u); c.stroke();
    /* 交界、斷裂 */
    c.strokeStyle = 'rgba(255,240,206,0.95)'; c.lineWidth = 2; c.setLineDash([7, 4]); c.beginPath(); c.moveTo(a, Q1); c.lineTo(b, Q1); c.lineTo(b + e, Q1 - u); c.stroke(); c.setLineDash([]);
    const cr = [[a + 74, Q0 - u + 1], [a + 66, Q0], [a + 72, Q0 + 20], [a + 62, Q0 + 38], [a + 71, Q0 + 58], [a + 64, Q1 - 2]], wd = [1, 3.2, 3.6, 3, 2.2, 0.4]; poly(c, [...cr.map((p, i) => [p[0] - wd[i], p[1]]), ...cr.map((p, i) => [p[0] + wd[i], p[1]]).reverse()]); c.fillStyle = '#231a17'; c.fill(); c.strokeStyle = 'rgba(255,236,206,0.75)'; c.lineWidth = 1; c.beginPath(); cr.forEach((p, i) => i ? c.lineTo(p[0] + wd[i] + 0.5, p[1]) : c.moveTo(p[0] + 1.5, p[1])); c.stroke();
    c.strokeStyle = 'rgba(35,24,20,0.85)'; c.lineWidth = 1.4; for (const P of [[[a + 72, Q0 + 20], [a + 86, Q0 + 30], [a + 90, Q0 + 42]], [[a + 62, Q0 + 38], [a + 48, Q0 + 45], [a + 42, Q0 + 60]]]) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } return T;
  });
  function earth(c, t, L) {
    const k = L.earth; if (k <= 0) return; const cx = 279, tx = 192, tw = 350, lh = 24, R = [];
    const row = (title, a, b, col) => { const o = []; E.wrap(c, title, tw).forEach(s => o.push([s, col])); E.wrap(c, a, tw).forEach(s => o.push([s, WHT])); E.wrap(c, b, tw).forEach(s => o.push([s, GRY])); R.push(o); };
    row(tr('岩石圈：像敲碎的瀝青', 'Lithosphere: like the shattered pitch'), tr('溫度較低、堅硬，受力會斷裂', 'Cooler and rigid; breaks under stress'), tr('（地殼＋地函最上部，約\u00a0100\u00a0km）', '(crust + uppermost|mantle, ~100 km)'), '#f0e3c8');
    row(tr('軟流圈：像漏斗裡的瀝青', 'Asthenosphere: like the funnel pitch'), tr('接近熔點，固態但有可塑性', 'Near melting point; solid but plastic'), tr('每年大約流動數公分', 'flows a few centimetres a year'), '#ffb38a');
    const end = E.wrap(c, tr('瀝青：冷一點流得更慢；軟流圈：夠熱才流得動', 'Pitch flows slower when cooler;|the asthenosphere flows because it is hot'), 520), zh = R[0].length <= 3, h = zh ? 340 : 372;
    c.save(); c.globalAlpha *= clamp(k * 1.4, 0, 1); E.panel(c, 10, 6, 538, h); c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2; rr(c, 10, 6, 538, h, 12); c.stroke(); label(c, tr('跟地球比一比', 'Compare with the Earth'), cx, zh ? 37 : 34, YEL, 'center', { plate: false, size: 24 });
    c.drawImage(blockPic(), 14, 54, 190, 250);
    /* 軟流圈：極緩慢地流動（紋路和箭頭往右） */
    c.save(); c.beginPath(); c.rect(QX, Q1 + 1, QW, Q2 - Q1 - 1); c.clip(); c.globalCompositeOperation = 'lighter'; E.flow(c, QX, Q1, QW, Q2 - Q1, t, 0.13, 6, 0); c.globalCompositeOperation = 'source-over'; c.lineJoin = 'round';
    for (let i = 0; i < 3; i++) for (let j = -1; j < 3; j++) { const x = QX + (((t * 8 + i * 30 + j * 68) % 204) + 204) % 204 - 34, y = Q1 + 28 + i * 34, a = smooth(QX - 14, QX + 8, x) * smooth(QX + QW - 10, QX + QW - 34, x); if (a <= 0) continue; c.save(); c.globalAlpha *= a; c.translate(x, y); c.beginPath(); c.moveTo(0, -2.2); c.lineTo(19, -2.2); c.lineTo(19, -7); c.lineTo(31, 0); c.lineTo(19, 7); c.lineTo(19, 2.2); c.lineTo(0, 2.2); c.closePath(); c.fillStyle = '#ffe3bd'; c.strokeStyle = 'rgba(82,26,12,0.8)'; c.lineWidth = 1.4; c.stroke(); c.fill(); c.restore(); } c.restore();
    const put = (o, y, d) => o.forEach(([s, col], i) => label(c, s, tx, y + i * d, col, 'left', NP)); if (zh) { put(R[0], 92, 30); put(R[1], 206, 30); } else { put(R[0], 62, lh); put(R[1], 62 + R[0].length * lh + 7, lh); }
    end.forEach((s, i) => label(c, s, cx, h - 8 - (end.length - 1 - i) * 26, YEL, 'center', NP)); c.restore();
  }

  function draw(c, t, dt, L) {
    L.t_ = t; c.drawImage(bg(), 0, 0); left(c, L, 1); apparatus(c, L); lenses(c, dt, L); snips(c, L);
    goggles(c, L); if (L.gog >= 1 && L.earth <= 0) label(c, tr('已戴上護目鏡', 'Goggles on'), PF.GOG.x, PF.GOG.y + 34, ICE, 'center');
    label(c, L.brk > 0 ? tr('碎掉的瀝青', 'Shattered pitch') : tr('一塊瀝青', 'A lump of pitch'), X0, 486, GRY, 'center', NP); label(c, tr('槌子', 'Hammer'), PF.HAM.rest.x + 62, 486, GRY, 'center', NP); label(c, tr('漏斗裡的瀝青、下面接燒杯', 'Pitch in a funnel, beaker below'), F.x + 4, 486, GRY, 'center', NP);
    time(c, L); earth(c, t, L);
  }
  /* 先趁空檔把貼圖算好，切到這一頁才不會卡一下 */
  const warm = [lumpPic, shards, () => { hammerPic(); boardPic(); standPic(); lut(); conePic(); bk(); }, bg, blockPic]; warm.forEach((f, i) => setTimeout(() => { try { f(); } catch (e) { } }, 2800 + i * 350));
  const old = LABS.pf.cfg.draw; let bad = false;
  LABS.pf.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('pitch redraw fallback', e); for (let i = 0; i < 12; i++) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, PF.B), 0, 0); old(c, t, dt, L); }
  };
})();
