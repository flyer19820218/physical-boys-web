/* ==================================================================
   earth_strata_3 分頁五「跨地區岩層對比」寫實重畫（2026-12-29）
   只換畫面：三地的岩層順序、厚度、岩石顏色、哪一層有哪種化石，都直接讀原檔的 CR.COL；
   按鈕、狀態（CR.sel）、文字都沿用原檔；畫錯時自動退回原本的 crDraw。
   風景、岩壁、化石只算一次（每一種選擇存成一張圖），每一格只畫連線和閃光；不另外開 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || !A.trilobite || typeof CR === 'undefined' || typeof crDraw !== 'function') return;
  const { clamp, lerp, smooth, hash, tone, cached } = A;
  const W = 960, H = 540, HZ = 332, B = CR.B, BAR = 507, YEL = '#ffe066', WHT = '#f6f3ea', BG = 'rgba(16,34,32,0.88)', KEYS = ['tri', 'fern', 'shell'];
  /* 三座岩壁在畫面上的左右位置：f0～f1＝正面，s＝看得到的側面在哪一邊（1 右、−1 左、0 沒有） */
  const SITE = [{ f0: 30, f1: 214, s: 1 }, { f0: 388, f1: 572, s: 0 }, { f0: 746, f1: 930, s: -1 }], FW = 27, PK = 0.11, GH = [112, 154];
  const layer = (key, fn, w, h) => cached('cr' + key, () => { const s = A.canvas(w || W, h || H); fn(s.getContext('2d'), s); return s; });
  const N = (x, y, a, b, sd) => A.noise(x + 4096, y + 2048, a, b, 8192, 4096, sd);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const LY = CR.COL.map(C => crLayers(C)), find = (ci, k) => LY[ci].find(o => o.l[3] === k) || null;
  /* 層面自然的小起伏（最上面的地表另外算） */
  const wob = (u, i, ci) => 1.5 * Math.sin(u * 0.045 + i * 2.1 + ci) + 0.8 * Math.sin(u * 0.13 + i * 1.3);
  /* 每種岩石多耐風化：硬的突出來，軟的凹進去 */
  const HARD = { ss: 3.6, ls: 5, cg: 4.2, sh: 0.4, md: 1.2 };
  const at = (ci, u, y) => { const L = LY[ci]; let i = 0; while (i < L.length - 1 && y < L[i].y1 + wob(u, i, ci)) i++; return i; };
  const kindAt = (ci, y) => { const L = LY[ci]; for (const o of L) if (y >= o.y1) return o.l[1]; return L[L.length - 1].l[1]; };
  const jag = (ci, y, sd) => { const h = (HARD[kindAt(ci, y - 2)] + HARD[kindAt(ci, y + 2)]) / 2; return h * 0.9 - 3.5 + N(sd * 300, y, 9, 15, 61 + sd) * 10 + N(sd * 300, y, 9, 52, 65 + sd) * 9 + N(sd * 300, y, 9, 4, 71 + sd) * 2.6 + 9 * smooth(B - 40, B + 8, y); };
  const eL = (ci, y) => SITE[ci].f0 - jag(ci, y, ci * 2), eR = (ci, y) => SITE[ci].f1 + jag(ci, y, ci * 2 + 1);

  /* ══════════ 岩壁 ══════════ */
  const cliff = ci => layer('cliff' + ci, (c, S) => {
    const s = SITE[ci], L = LY[ci], w = S.width, h = S.height, x0 = s.f0 - 45, y0 = CR.COL[ci].top - 26, im = c.createImageData(w, h), D = im.data;
    const tiles = L.map(o => { const T = A.rock(o.l[1] === 'cg' ? 'ss' : o.l[1], o.l[2]); return T.getContext('2d').getImageData(0, 0, T.width, T.height).data; });
    const Hh = new Float32Array(w * h).fill(-99), U = new Float32Array(w * h), Y = new Float32Array(w * h), I = new Int8Array(w * h).fill(-1), K = new Float32Array(w * h), Dp = new Float32Array(w * h);
    const surf = u => CR.COL[ci].top + 1.6 * Math.sin(u * 0.05 + ci) + 0.9 * Math.sin(u * 0.17) + N(u, ci * 50, 12, 12, 35) * 3;
    for (let y = 0; y < h; y++) { const py = y + y0, l = eL(ci, py), r = eR(ci, py);
      for (let x = 0; x < w; x++) { const px = x + x0, k = y * w + x; let u = px, d = 0;
        if (px < l) { if (s.s >= 0) continue; d = (l - px) / FW; u = l - d * 80; } else if (px > r) { if (s.s <= 0) continue; d = (px - r) / FW; u = r + d * 80; }
        if (d > 1 + N(700, py, 9, 9, 81) * 0.16) continue; const sy = HZ + (py - HZ) * (1 + PK * d); if (sy < surf(u) || py > B + 1 + N(px, 60, 9, 9, 37) * 9) continue;
        const i = at(ci, u, sy), o = L[i], kd = o.l[1], yt = o.y1 + wob(u, i, ci), yb = i ? L[i - 1].y1 + wob(u, i - 1, ci) : B + 30, up = i < L.length - 1 ? HARD[L[i + 1].l[1]] : HARD[kd], dn = i ? HARD[L[i - 1].l[1]] : HARD[kd];
        let q = HARD[kd]; q = lerp((q + up) / 2, q, clamp((sy - yt) / 2.5, 0, 1)); q = lerp((q + dn) / 2, q, clamp((yb - sy) / 2.5, 0, 1));
        q += -7 * Math.pow(1 - clamp(Math.abs(N(u, sy, 54, 240, 11 + ci)) * 7, 0, 1), 2) + N(u, sy, 30, 90, 13 + ci) * 9 + N(u, sy, 11, 9, 15) * 3 + N(u, sy, 4, 3.4, 17) * 1.2;
        let cr = 0; if (kd === 'ss' || kd === 'ls' || kd === 'cg') { /* 塊狀：節理和層面切成一塊一塊 */
          const bh = kd === 'cg' ? 26 : kd === 'ls' ? 17 : 15, n = Math.max(1, Math.round((yb - yt) / bh)), v = (sy - yt) / (yb - yt) * n + N(u, sy, 40, 30, 21) * 0.3, row = Math.floor(v), bw = 30 + 22 * hash(row * 3.1 + i * 7 + ci), g = (u + N(u, sy, 14, 12, 23) * 9) / bw + hash(row * 5.3 + i), cl = Math.floor(g), ex = Math.min(g - cl, 1 - g + cl) * bw, ey = Math.min(v - row, 1 - v + row) * bh;
          q += (hash(cl * 2.7 + row * 9.1 + i * 4) - 0.5) * 2.2; if (hash(cl * 6.1 + row * 2.2) > 0.3) cr = Math.max(cr, 1 - ex / 1.5); if (row > 0 && row < n) cr = Math.max(cr, (1 - ey / 1.4) * clamp(0.75 + N(u, sy, 24, 9, 25) * 2, 0, 1)); q -= Math.max(0, cr) * 2;
        } else if (kd === 'md') q += N(u, sy, 8, 46, 27) * 3.4; else q += N(u, sy, 60, 3.4, 29) * 2.6;
        q -= 5 * Math.pow(1 - clamp((px - l) / 9, 0, 1), 2) * (d ? 0 : 1) * (s.s < 0 ? 0.3 : 1) + 6 * Math.pow(1 - clamp((r - px) / 10, 0, 1), 2) * (d ? 0 : 1) * (s.s > 0 ? 0.3 : 1);
        /* 突出的硬岩層在下面軟岩層上投下的影子 */
        let sh = 1; if (up > HARD[kd] + 1.5) sh = 1 - 0.34 * smooth(9, 0, sy - yt - N(u, sy, 14, 20, 31) * 6); if (up !== HARD[kd] || i === L.length - 1) sh *= 1 - 0.3 * clamp(1 - Math.abs(sy - yt) / 1.6, 0, 1);
        sh *= 1 - Math.max(0, cr) * 0.36; sh *= 1 - 0.34 * smooth(B - 26, B + 6, sy);
        Hh[k] = q; U[k] = u; Y[k] = sy; I[k] = i; K[k] = sh; Dp[k] = d; } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (I[k] < 0) continue; const f = j => j < 0 || j >= w * h || Hh[j] < -90 ? Hh[k] : Hh[j];
      const a = clamp((f(k + 1) - f(k - 1)) * 0.45, -1.6, 1.6), b = clamp((f(k + w) - f(k - w)) * 0.45, -1.6, 1.6), d = Dp[k];
      const df = Math.max(0, (a * 0.5 + b * 0.62 + 0.72) / Math.sqrt(1 + a * a + b * b)), T = tiles[I[k]], tx = ((Math.floor(U[k] + ci * 137 + I[k] * 71) % 512) + 512) % 512, ty = ((Math.floor(Y[k]) % 256) + 256) % 256, q = (ty * 512 + tx) * 4;
      const st = 1 - 0.24 * smooth(0.12, 0.4, N(U[k], Y[k], 9, 130, 33 + ci)), m = (0.4 + 0.8 * df) * K[k] * st * (d ? (s.s > 0 ? 0.6 - 0.1 * d : 1.08) : 1), kk = k * 4;
      D[kk] = clamp(T[q] * m * 1.02, 16, 250); D[kk + 1] = clamp(T[q + 1] * m, 14, 246); D[kk + 2] = clamp(T[q + 2] * m * 0.97, 12, 240); D[kk + 3] = 255; }
    c.putImageData(im, 0, 0); c.translate(-x0, -y0);
    /* 礫岩裡的礫石：圓圓的、大小不一 */
    L.forEach((o, i) => { if (o.l[1] !== 'cg') return; const P = []; for (let k = 0; k < 900; k++) { const r = 1.8 + 5.4 * Math.pow(hash(k * 1.9), 2.2), x = s.f0 - 2 + hash(k * 2.7) * (s.f1 - s.f0 + FW), y = lerp(o.y1 + 9 + r, o.y0 - 2 - r, hash(k * 4.3)); if (P.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + r) * 0.98)) continue; P.push([x, y, r]);
        const fl = x > s.f1 + 3, rx = r * (fl ? 0.5 : 1.12); if (x + rx > s.f1 + FW - 3 || x - rx < eL(ci, y) - 1.5) continue; const col = ['#a99a88', '#8a7a6c', '#c7ab86', '#94614a', '#d8cdb8', '#6f7168'][Math.floor(hash(k * 7.3) * 6)], dk = fl ? -0.4 : 0;
        c.save(); c.translate(x, y); c.rotate((hash(k * 3.3) - 0.5) * 0.9); c.fillStyle = 'rgba(44,28,18,0.6)'; c.beginPath(); c.ellipse(0.7, 1, rx + 0.7, r * 0.84 + 0.6, 0, 0, 7); c.fill();
        const g = c.createRadialGradient(-rx * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.25); g.addColorStop(0, tone(col, 0.18 + dk)); g.addColorStop(0.6, tone(col, -0.08 + dk)); g.addColorStop(1, tone(col, -0.5 + dk * 0.6)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, r * 0.82, 0, 0, 7); c.fill(); c.restore(); } });
    /* 化石 */
    L.forEach((o, i) => { if (o.l[3]) [0.18, 0.5, 0.82].forEach((f, j) => fossil(c, o.l[3], ...fpos(ci, o, j), o.y0 - o.y1, i * 3 + j + ci * 5)); });
    /* 土壤：上黑下褐，黏在岩壁最上面，草根往下垂 */
    c.globalCompositeOperation = 'source-atop'; const X1 = s.f1 + 45; const top = x => { const d = s.s > 0 ? clamp((x - s.f1) / FW, 0, 1) : s.s < 0 ? clamp((s.f0 - x) / FW, 0, 1) : 0; return HZ + (surf(x) - HZ) / (1 + PK * d); };
    for (const [q, col] of [[9, '#6f4e34'], [4.8, '#453324']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); for (let x = x0; x <= X1; x += 2) c.lineTo(x, top(x) + q + 2.6 * Math.sin(x * 0.09 + q) + 2.4 * (hash(x * 1.7) - 0.5)); c.lineTo(X1, y0); c.fill(); }
    c.strokeStyle = 'rgba(58,40,26,0.75)'; c.lineWidth = 0.8; c.beginPath(); for (let k = 0; k < 46; k++) { const x = lerp(s.f0, s.f1, hash(k * 3.7 + ci)), y = top(x) + 6; c.moveTo(x, y); c.quadraticCurveTo(x + 3 * (hash(k) - 0.5), y + 5, x + 6 * (hash(k * 2.2) - 0.5), y + 5 + 7 * hash(k * 5.1)); } c.stroke(); c.globalCompositeOperation = 'source-over';
    /* 岩壁頂上的草和灌木 */
    const a0 = s.f0 - (s.s < 0 ? FW - 3 : 0), a1 = s.f1 + (s.s > 0 ? FW - 3 : 0), mid = (s.f0 + s.f1) / 2;
    for (let k = 0; k < 9; k++) { const x = lerp(a0 + 6, a1 - 6, (k + 0.2 + 0.6 * hash(k * 3 + ci)) / 9), e = Math.abs(x - mid) / 92; bush(c, x, top(x) + 2, lerp(3.2, 8.4, smooth(0.45, 0.85, e)) * (0.85 + 0.3 * hash(k * 7 + ci)), k + ci * 20); }
    grass(c, a0, a1, top, 5.5, ci);
  }, SITE[ci].f1 - SITE[ci].f0 + 90, B + 20 - CR.COL[ci].top + 26);
  const cliffXY = ci => [SITE[ci].f0 - 45, CR.COL[ci].top - 26];
  const fpos = (ci, o, j) => [lerp(SITE[ci].f0, SITE[ci].f1, [0.18, 0.5, 0.82][j]), (o.y0 + o.y1) / 2 + [-2, 2, -1][j]];

  /* ══════════ 植物、碎石 ══════════ */
  function grass(c, x0, x1, f, h, sd) { [['#3f5f2c', 0], ['#5f8a3a', 0.6], ['#a0b45c', 1.3]].forEach(([col, o]) => { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = x0 + o; x < x1; x += 2) { const y = f(x) + 1.6; c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.5, x + (hash(x * 3.1 + sd) - 0.4) * 5, y - h * (0.45 + 0.8 * hash(x * 1.7 + sd + o))); } c.stroke(); }); }
  function bush(c, x, y, r, sd) {
    c.strokeStyle = '#4a3826'; c.lineWidth = Math.max(1, r * 0.13); c.beginPath(); for (const q of [-0.4, 0, 0.45]) { c.moveTo(x + q, y); c.lineTo(x + q * r, y - r * 0.9); } c.stroke(); const n = Math.round(26 + r * 7);
    for (let i = 0; i < n; i++) { const p = i / n, a = hash(i * 2.3 + sd) * 6.283, q = Math.sqrt(hash(i * 5.9 + sd)), lx = Math.cos(a) * q, ly = Math.sin(a) * q * 0.8, l = clamp(0.5 - lx * 0.32 - ly * 0.62 + (hash(i * 7.7) - 0.5) * 0.5, 0, 1) * (0.45 + 0.55 * p); const s = r * (0.15 + 0.12 * hash(i * 3.1)); c.fillStyle = `rgb(${Math.round(lerp(34, 138, l))},${Math.round(lerp(52, 160, l))},${Math.round(lerp(30, 76, l))})`; c.beginPath(); c.ellipse(x + lx * r * (1 + 0.2 * Math.sin(a * 3 + sd)), y - r * 0.95 + ly * r, s * 1.25, s * 0.8, a, 0, 7); c.fill(); }
  }
  /* 一塊有稜有角的落石：上面受光、右下暗 */
  function stone(c, x, y, r, col, sd) {
    const n = 7, P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (hash(sd + i) - 0.5) * 0.55, q = r * (0.82 + 0.3 * hash(sd * 1.7 + i)); P.push([x + Math.cos(a) * q * 1.18, y + Math.sin(a) * q * 0.74]); }
    const m = [x - r * 0.12 + r * 0.3 * (hash(sd * 3) - 0.5), y - r * 0.12]; c.fillStyle = 'rgba(30,24,16,0.45)'; c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.5, r * 1.3, r * 0.42, 0, 0, 7); c.fill();
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], a = Math.atan2((p[1] + q[1]) / 2 - y, (p[0] + q[0]) / 2 - x), l = Math.cos(a + 2.1); c.fillStyle = c.strokeStyle = tone(col, l * 0.33 - 0.12 + 0.1 * (hash(sd + i * 5) - 0.5)); c.lineWidth = 0.6; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.lineTo(...m); c.closePath(); c.fill(); c.stroke(); }
    if (r > 3) for (let i = 0; i < r * 2.5; i++) { c.fillStyle = i % 2 ? 'rgba(255,248,228,0.22)' : 'rgba(36,26,18,0.25)'; c.fillRect(x + (hash(sd + i * 2.1) - 0.5) * r * 1.4, y + (hash(sd + i * 3.7) - 0.5) * r * 0.8, 1, 1); }
  }
  function talus(c, ci) {
    const s = SITE[ci], cols = LY[ci].map(o => o.l[2]), a = s.f0 - (s.s < 0 ? FW : 0), b = s.f1 + (s.s > 0 ? FW : 0), T = [];
    const g = c.createLinearGradient(0, B - 12, 0, B + 24); g.addColorStop(0, 'rgba(120,98,70,0)'); g.addColorStop(0.45, 'rgba(122,100,72,0.95)'); g.addColorStop(1, 'rgba(126,112,72,0)'); c.fillStyle = g; c.beginPath(); c.ellipse((a + b) / 2, B + 6, (b - a) / 2 + 30, 17, 0, 0, 7); c.fill();
    for (let k = 0; k < 230; k++) { const u = hash(k * 1.37 + ci * 9), x = lerp(a - 24, b + 24, u), e = smooth(26, -20, Math.min(x - a, b - x)), v = hash(k * 2.9 + ci), y = lerp(B - 5 - 9 * e * (x < a - 8 || x > b + 8 ? 0.2 : 1), B + 15, v), r = (1 + 6.2 * Math.pow(hash(k * 4.7 + ci), 3.2)) * (0.75 + 0.5 * v); T.push([x, y, r, cols[Math.floor(hash(k * 6.1) * cols.length)], k + ci * 300]); }
    T.sort((p, q) => p[1] - q[1]).forEach(p => stone(c, ...p));
    for (let k = 0; k < 7; k++) { const x = lerp(a - 26, b + 26, hash(k * 5.3 + ci * 3)); bush(c, x, B + 13 + 6 * hash(k), 3.5 + 3.5 * hash(k * 2.7 + ci), k * 3 + ci); }
  }

  /* ══════════ 化石（放大畫好，再縮小嵌進岩石） ══════════ */
  /* 蕨葉：羽狀複葉壓成的碳質薄膜，中軸、羽片、小羽片一層一層分開 */
  const fernPic = () => layer('fern', c => {
    const F = (dx, dy, col, w) => { c.save(); c.translate(dx, dy); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round'; const R = u => [16 + u * 366, 126 - 46 * Math.sin(u * 1.9) + 14 * u];
      for (let i = 0; i < 60; i++) { const p = R(i / 60), q = R((i + 1) / 60); c.lineWidth = lerp(6, 1.4, i / 60) + w; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
      for (let i = 0; i < 16; i++) for (const sd of [-1, 1]) { const u = 0.13 + (i + (sd > 0 ? 0.45 : 0)) / 16 * 0.85, p = R(u), q = R(u + 0.01), an = Math.atan2(q[1] - p[1], q[0] - p[0]) + sd * lerp(1.18, 0.75, u), l = 92 * Math.min(1, 0.55 + u * 1.5) * Math.pow(1 - u, 0.72) * (0.94 + 0.12 * hash(i * 3 + sd)) + 5;
        c.save(); c.translate(...p); c.rotate(an); c.lineWidth = 1.8 + w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -sd * 2, l, sd * -5); c.stroke(); const n = Math.max(3, Math.round(l / 8.6));
        for (let j = 0; j < n; j++) { const v = (j + 0.6) / n, x = v * l, L = 10.4 * (1 - v * 0.78) * Math.min(1, l / 55) + 1.6, y = -sd * 5 * v * v; for (const e of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(e * 1.08); c.beginPath(); c.moveTo(0, -2.6 - w * 0.4); c.quadraticCurveTo(L * 0.8, -3 - w * 0.4, L + w * 0.5, 0); c.quadraticCurveTo(L * 0.8, 3 + w * 0.4, 0, 2.6 + w * 0.4); c.fill(); c.restore(); } } c.restore(); }
      c.restore(); };
    F(0, 0, 'rgba(70,52,30,0.28)', 5); F(3.6, 4.2, 'rgba(255,246,218,0.75)', 0); F(-2, -2.4, 'rgba(38,28,18,0.6)', 0.6); F(0, 0, '#3b3e2a', 0);
    c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 700; i++) { c.fillStyle = i % 3 ? 'rgba(112,104,66,0.28)' : 'rgba(20,20,14,0.3)'; c.fillRect(hash(i * 1.3) * 400, hash(i * 2.9) * 200, 5, 3); }
  }, 400, 200);
  /* 二枚貝的一片殼：殼頂偏一邊、放射肋＋一圈一圈的生長線，用高低起伏打光 */
  const clamPic = () => layer('clam', c => {
    const w = 260, h = 220, cx = 118, cy = 42, im = c.createImageData(w, h), Z = new Float32Array(w * h).fill(-1), R = new Float32Array(w * h);
    const rim = a => { const q = a - Math.PI / 2, m = q < 0 ? 1.1 : 0.93; return 138 * Math.pow(Math.max(0, Math.cos(clamp(q / m * 0.8, -1.57, 1.57))), 0.72); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - cx) / 1.22, dy = y - cy, r = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a < -Math.PI / 2) a += 6.2832; const q = r / Math.max(1, rim(a)), um = Math.hypot(dx * 0.9 - 1, dy + 1) / 20; if (q > 1 && um > 1) continue;
      const p = clamp(q, 0, 1), k = y * w + x, rib = Math.cos((a - 1.57) * 21) * 2.1 * smooth(0.12, 0.45, p) * (1 - 0.4 * p), gr = Math.pow(0.5 + 0.5 * Math.sin(Math.pow(p, 1.35) * 46 + 0.6 * Math.sin(a * 5)), 3) * 1.5, st = [0.42, 0.66, 0.85].reduce((v, g) => v - 3.2 * Math.exp(-Math.pow((p - g) / 0.014, 2)), 0);
      Z[k] = 62 * Math.pow(Math.max(0, 1 - Math.pow(p, 2.3)), 0.62) * lerp(0.62, 1, smooth(0, 0.3, p)) + 17 * Math.sqrt(Math.max(0, 1 - um * um)) + rib - gr + st; R[k] = p; }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (Z[k] < -0.9 && !R[k]) continue; const f = j => Z[j] === -1 ? Z[k] - 1.5 : Z[j], a = clamp((f(k + 1) - f(k - 1)) / 2, -2, 2), b = clamp((f(k + w) - f(k - w)) / 2, -2, 2), df = Math.max(0, (a * 0.5 + b * 0.55 + 0.68) / Math.sqrt(1 + a * a + b * b)), m = N(x, y, 26, 18, 41), g = hash(x * 1.7 + y * 31.3) - 0.5, bd = N(R[k] * 260, 9, 16, 9, 43), s = (0.3 + 0.85 * df) * (1 + g * 0.12 + m * 0.2);
      im.data[k * 4] = clamp((186 + bd * 50) * s, 20, 246); im.data[k * 4 + 1] = clamp((158 + bd * 48) * s, 18, 240); im.data[k * 4 + 2] = clamp((120 + bd * 40) * s, 14, 230); im.data[k * 4 + 3] = 255; }
    c.putImageData(im, 0, 0);
  }, 260, 220);
  /* 嵌在岩石裡：周圍一圈剝開的凹痕（左上暗、右下亮），再放上化石 */
  function pit(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0.6, 0, 0, 1.15); g.addColorStop(0, 'rgba(48,34,22,0.5)'); g.addColorStop(0.55, 'rgba(48,34,22,0.32)'); g.addColorStop(1, 'rgba(48,34,22,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.15, 0, 7); c.fill(); c.restore(); c.save(); c.translate(x + 1, y + 1.2); c.rotate(a); c.strokeStyle = 'rgba(255,246,224,0.42)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, 0, rx * 1.04, ry * 1.04, 0, -0.5 - a, 1.7 - a); c.stroke(); c.restore(); }
  function fossil(c, k, x, y, th, sd) {
    const r = hash(sd * 3.7 + 1) - 0.5;
    if (k === 'tri') { const l = Math.min(50, th * 1.06), yaw = [0.26, 0.26 + Math.PI, -0.3][sd % 3]; pit(c, x, y, l * 0.54, l * 0.37, yaw); A.trilobite(c, x, y, l, { kind: 'stone', yaw, pitch: 1.3 }); }
    else if (k === 'fern') { const w = Math.min(59, th * 1.2) + 3 * r, S = A.shrink('crFern', fernPic(), Math.round(w * 2)); c.save(); c.translate(x, y); c.rotate([-0.36, 0.2, -0.24][sd % 3]); if (sd % 2) c.scale(-1, 1); c.drawImage(S, -w / 2, -w / 4, w, w / 2); c.restore(); }
    else { const w = Math.min(43, th * 0.86), S = A.shrink('crClam', clamPic(), Math.round(w * 2)), a = [-0.3, 0.42, 2.7][sd % 3], hh = w * 220 / 260; pit(c, x, y, w * 0.5, w * 0.42, a); c.save(); c.translate(x, y); c.rotate(a); c.drawImage(S, -w * 0.47, -hh * 0.48, w, hh); c.restore(); }
  }

  /* ══════════ 風景 ══════════ */
  function range(c, base, hh, sd, near, far, haze) {
    const y0 = base - hh - 10, h = hh + 14, S = A.canvas(W, h), g = S.getContext('2d'), im = g.createImageData(W, h), [r0, g0, b0] = rgb(near), [r1, g1, b1] = rgb(far);
    const E = (x, y) => N(x, y, 150, 150, sd) * 1 + N(x, y, 62, 62, sd + 1) * 0.5 - Math.abs(N(x, y, 30, 44, sd + 2)) * 0.42 - Math.abs(N(x, y, 13, 20, sd + 3)) * 0.2 - Math.abs(N(x, y, 6, 8, sd + 4)) * 0.08;
    for (let x = 0; x < W; x++) { const top = 8 + hh * (0.06 + 0.9 * smooth(-0.25, 1.15, 0.42 - E(x, 0) * 1.05)); for (let y = Math.floor(top); y < h; y++) { const d = y - top, v = E(x + d * 0.25, d), s = clamp((E(x + 2 + d * 0.25, d) - v) * 9, -1, 1), l = clamp(0.5 + s * 0.42 + v * 0.35, 0, 1), k = (y * W + x) * 4, z = haze * smooth(hh * 0.2, hh, y); im.data[k] = lerp(lerp(r0, r1, l), 196, z); im.data[k + 1] = lerp(lerp(g0, g1, l), 212, z); im.data[k + 2] = lerp(lerp(b0, b1, l), 208, z); im.data[k + 3] = 255 * clamp(y - top + 1, 0, 1); } }
    g.putImageData(im, 0, 0); c.drawImage(S, 0, y0);
  }
  const land = () => layer('land', c => {
    c.drawImage(A.sky(W, 350, 346), 0, 0); range(c, HZ + 4, 118, 101, '#6d8794', '#b9c6c6', 0.62); range(c, HZ + 8, 62, 121, '#4f6a52', '#94a57a', 0.42);
    /* 平原：越近草越粗 */
    const h = BAR - HZ + 2, S = A.canvas(W, h), g = S.getContext('2d'), im = g.createImageData(W, h); for (let y = 0; y < h; y++) { const s = 0.08 + 0.92 * y / h, z = 120 / s; for (let x = 0; x < W; x++) { const X = (x - 480) / s, n = N(X, z * 3, 90, 90, 51), m = N(X, z * 3, 17, 17, 53), f = N(X, z * 3, 4, 7, 55), gr = hash(x * 1.3 + y * 91.7) - 0.5, d = smooth(-0.12, 0.22, n + m * 0.5), v = 0.95 + m * 0.24 + f * 0.4 * s + gr * 0.2 * s, a = Math.pow(1 - s, 2.4) * 0.62, k = (y * W + x) * 4;
      im.data[k] = lerp(lerp(108, 172, d) * v, 190, a); im.data[k + 1] = lerp(lerp(128, 154, d) * v, 204, a); im.data[k + 2] = lerp(lerp(66, 104, d) * v, 186, a); im.data[k + 3] = 255; } } g.putImageData(im, 0, 0); c.drawImage(S, 0, HZ);
    for (let i = 0; i < 150; i++) { const p = Math.pow(hash(i * 1.9), 1.7), y = HZ + 5 + p * 118, r = 1.4 + p * 7 * (0.6 + 0.6 * hash(i * 3.7)), x = hash(i * 2.3) * W; c.fillStyle = 'rgba(34,44,24,0.3)'; c.beginPath(); c.ellipse(x + r * 0.6, y + 0.5, r * 1.4, r * 0.32, 0, 0, 7); c.fill(); bush(c, x, y + 1, r, i); }
    [1, 0, 2].forEach(ci => hill(c, ci));
  });
  /* 岩壁後面的山坡：岩壁是山坡被切開的地方，兩邊慢慢降到平地 */
  function hill(c, ci) {
    const s = SITE[ci], a = s.f0 + 8, b = s.f1 - 8 + (s.s > 0 ? FW - 8 : 0), a1 = s.s < 0 ? a - FW + 8 : a, TW = 104, top = CR.COL[ci].top + 5, base = B - 6, x0 = Math.max(0, Math.floor(a1 - TW)), x1 = Math.min(W, Math.ceil(b + TW)), w = x1 - x0, h = base - top + 20, S = A.canvas(w, h), g = S.getContext('2d'), im = g.createImageData(w, h), P = [];
    const f = x => { const d = clamp(Math.max(a1 - x, x - b, 0) / TW, 0, 1); return base - (base - top) * Math.pow(1 - d, 2.5) + (N(x, ci * 90, 26, 26, 141) * 30 + N(x, ci * 90, 7, 7, 143) * 6) * Math.min(1, d * 9); };
    for (let x = x0; x < x1; x++) { const y0 = f(x), rt = x > (a1 + b) / 2; for (let y = Math.max(0, Math.floor(y0 - top + 10)); y < h; y++) { const py = y + top - 10, d = py - y0, n = N(x, py * 0.6, 26, 26, 145 + ci), m = N(x, py, 7, 9, 147), gl = Math.abs(N(x + (rt ? -d : d) * 0.35, py * 0.3, 17, 26, 149)), gr = hash(x * 1.9 + py * 57.1) - 0.5, soil = smooth(0.02, 0.24, n + m * 0.35 - 0.06), v = (rt ? 0.7 : 0.98) + n * 0.24 + m * 0.34 + gr * 0.2 - 0.3 * Math.pow(1 - Math.min(1, gl * 8), 2), k = (y * w + x - x0) * 4;
      im.data[k] = lerp(104, 160, soil) * v; im.data[k + 1] = lerp(126, 134, soil) * v; im.data[k + 2] = lerp(64, 92, soil) * v; im.data[k + 3] = 255 * clamp(d + 1, 0, 1) * smooth(h, h - 22, y + N(x, py, 14, 9, 151) * 14); } }
    g.putImageData(im, 0, 0); c.drawImage(S, x0, top - 10);
    for (let k = 0; k < 64; k++) { const x = lerp(x0, x1, hash(k * 2.9 + ci * 7)); if (x > a1 - 4 && x < b + 4) continue; const y = lerp(f(x), base - 4, k % 3 ? hash(k * 5.1 + ci) : 0.01); P.push([x, y + 2, 2.6 + 4.4 * hash(k * 1.7 + ci) * (0.6 + 0.4 * (y - top) / (base - top)), k + 40 * ci]); }
    P.sort((p, q) => p[1] - q[1]).forEach(p => bush(c, ...p));
  }
  /* 某一層在岩壁上的範圍（正面＋側面） */
  function band(c, ci, o) {
    const s = SITE[ci], i = LY[ci].indexOf(o), top = x => i === LY[ci].length - 1 ? o.y1 : o.y1 + wob(x, i, ci), bot = x => i ? LY[ci][i - 1].y1 + wob(x, i - 1, ci) : o.y0, pv = y => HZ + (y - HZ) / (1 + PK), l = y => eL(ci, y) - 1, r = y => eR(ci, y) + 1;
    c.beginPath(); if (s.s < 0) c.moveTo(s.f0 - FW - 3, pv(o.y1)); for (let x = s.f0; x <= s.f1; x += 4) c.lineTo(x === s.f0 ? l(o.y1 + 2) : x, top(x)); c.lineTo(r(o.y1 + 2), top(s.f1)); if (s.s > 0) c.lineTo(s.f1 + FW + 3, pv(o.y1)), c.lineTo(s.f1 + FW + 3, pv(o.y0)); else for (let y = o.y1 + 4; y < o.y0; y += 4) c.lineTo(r(y), y);
    for (let x = s.f1; x >= s.f0; x -= 4) c.lineTo(x === s.f1 ? r(o.y0 - 2) : x, bot(x)); c.lineTo(l(o.y0 - 2), bot(s.f0)); if (s.s < 0) c.lineTo(s.f0 - FW - 3, pv(o.y0)); else for (let y = o.y0 - 4; y > o.y1; y -= 4) c.lineTo(l(y), y); c.closePath();
  }
  const pick = sel => sel === 'all' ? KEYS : sel ? [sel] : [];
  /* 一種選擇一張圖：沒選到的岩層稍微變暗 */
  const scene = sel => layer('scene' + sel, c => {
    c.drawImage(land(), 0, 0); const ks = pick(sel);
    if (ks.length) { c.fillStyle = 'rgba(20,38,40,0.3)'; c.fillRect(0, 0, W, BAR); }
    SITE.forEach((s, ci) => { const [x, y] = cliffXY(ci), S = cliff(ci), b = s.f1 + (s.s > 0 ? FW : 0);
      const g = c.createLinearGradient(b - 10, 0, b + 62, 0); g.addColorStop(0, 'rgba(30,34,22,0.62)'); g.addColorStop(1, 'rgba(30,34,22,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(b - 12, B + 14); c.lineTo(b - 12, B - 34); c.lineTo(b + 62, B - 14); c.lineTo(b + 46, B + 12); c.fill();
      if (!ks.length) { c.drawImage(S, x, y); talus(c, ci); return; }
      const T = A.canvas(S.width, S.height), q = T.getContext('2d'); q.drawImage(S, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(20,34,36,0.44)'; q.fillRect(0, 0, T.width, T.height); c.drawImage(T, x, y); talus(c, ci);
      ks.forEach(k => { const o = find(ci, k); if (!o) return; c.save(); band(c, ci, o); c.clip(); c.drawImage(S, x, y); c.restore(); }); });
    c.fillStyle = '#0f211c'; c.fillRect(0, BAR, W, H - BAR); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, BAR, W, 1.5);
  });

  /* ══════════ 每一格 ══════════ */
  function plate(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const width = (c, s, z) => { c.save(); c.font = `bold ${z}px "Noto Sans TC", "JetBrains Mono"`; const w = c.measureText(s).width; c.restore(); return w; };
  const fit = (c, s, m) => { for (let z = 26; z > 22; z--) if (width(c, s, z) <= m) return z; return 22; };
  /* 兩地之間的一段帶子：f、g＝上緣和下緣的（起點 y、終點 y） */
  function link(c, x0, x1, u, d, col, t) {
    const m = (x0 + x1) / 2, L = q => { c.moveTo(x0, q[0]); c.bezierCurveTo(m, q[0], m, q[1], x1, q[1]); };
    c.beginPath(); L(u); c.lineTo(x1, d[1]); c.bezierCurveTo(m, d[1], m, d[0], x0, d[0]); c.closePath(); c.fillStyle = tone(col, 0, 0.36); c.fill();
    c.beginPath(); L(u); L(d); c.setLineDash([]); c.strokeStyle = 'rgba(16,30,28,0.72)'; c.lineWidth = 5; c.stroke(); c.setLineDash([10, 6]); c.lineDashOffset = -t * 24; c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
  }
  const pv = y => HZ + (y - HZ) / (1 + PK);
  function draw(c, t) {
    const sel = CR.sel, ks = pick(sel); c.drawImage(scene(sel), 0, 0);
    /* 連線：同一種化石的岩層 */
    ks.forEach(k => { const P = LY.map((_, ci) => find(ci, k)), col = CR.F[k][2], xa = SITE[0].f1 + FW + 1, xc = SITE[2].f0 - FW - 1, a = [pv(P[0].y1), pv(P[0].y0)], q = [pv(P[2].y1), pv(P[2].y0)];
      const b = P[1] ? [P[1].y1, P[1].y0] : GH, bl = P[1] ? SITE[1].f0 : SITE[1].f0 - 52, br = P[1] ? SITE[1].f1 : SITE[1].f1 + 52;
      link(c, xa, bl, [a[0], b[0]], [a[1], b[1]], col, t); link(c, br, xc, [b[0], q[0]], [b[1], q[1]], col, t);
      if (!P[1]) { link(c, bl, br, [b[0], b[0]], [b[1], b[1]], col, t); A.label(c, tr('B 地這一層被侵蝕掉了', 'This layer is eroded away at B'), 480, 141, col, 'center', { bg: BG }); }
      P.forEach((o, ci) => { if (!o) return; band(c, ci, o); c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,30,28,0.6)'; c.lineWidth = 6; c.stroke(); c.save(); c.globalAlpha *= 0.8 + 0.2 * Math.sin(t * 4); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.restore(); }); });
    /* 化石閃一閃（提示這裡有化石） */
    if (!sel) CR.COL.forEach((C, ci) => LY[ci].forEach((o, i) => { if (!o.l[3]) return; const a = Math.pow(0.5 + 0.5 * Math.sin(t * 3 + ci * 1.7 + i), 2), [x, y] = fpos(ci, o, 1), X = x + 17, Y = y - 13, r = 8; c.save(); c.globalAlpha *= a; c.fillStyle = '#ffffff'; c.beginPath(); for (let j = 0; j < 8; j++) { const q = j * Math.PI / 4, d = j % 2 ? r * 0.2 : r; c.lineTo(X + Math.cos(q) * d, Y + Math.sin(q) * d); } c.closePath(); c.fill(); c.restore(); }));
    /* 地名 */
    CR.COL.forEach((C, ci) => A.label(c, tr(...C.n), (SITE[ci].f0 + SITE[ci].f1) / 2, C.top - 15, YEL, 'center', { bg: BG }));
    /* 相距很遠 */
    [[tr('相距約 300 公里', 'about 300 km apart'), 0], [tr('相距約 400 公里', 'about 400 km apart'), 1]].forEach(([s, i]) => { const x = i ? 647 : 313, w = width(c, s, 22) / 2 + 12; c.save(); c.strokeStyle = 'rgba(16,34,32,0.85)'; c.fillStyle = WHT; for (const d of [-1, 1]) { const x0 = x + d * w, x1 = x + d * (w + 24); for (const [lw, col] of [[6, 'rgba(16,34,32,0.8)'], [2.4, WHT]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, 489); c.lineTo(x1, 489); c.moveTo(x1 - d * 7, 483); c.lineTo(x1, 489); c.lineTo(x1 - d * 7, 495); c.stroke(); } } c.restore(); A.label(c, s, x, 497, WHT, 'center', { bg: BG }); });
    /* 說明 */
    const s = !sel ? tr('按下面的按鈕，選一種化石來對比', 'Press a button below and pick a fossil to compare') : sel === 'all' ? tr('三種化石的順序在三地都一樣 → 可以把三地的岩層對起來', 'The three fossils come in the same order everywhere → the layers line up') : tr(`有${CR.F[sel][0]}化石的岩層：形成時期相近`, `Layers with ${CR.F[sel][1].toLowerCase()} fossils formed at about the same time`);
    A.label(c, s, 480, 33, sel ? YEL : WHT, 'center', { bg: BG, size: fit(c, s, 900) });
    /* 圖例 */
    const E = KEYS.map(k => [k, tr(CR.F[k][0], CR.F[k][1])]), ws = E.map(e => 44 + width(c, e[1], 22)), tot = ws[0] + ws[1] + ws[2] + 44; let x = 480 - tot / 2; c.fillStyle = BG; plate(c, x - 12, 46, tot + 24, 38, 8); c.fill();
    E.forEach(([k, n], i) => { const on = ks.includes(k); c.save(); if (ks.length && !on) c.globalAlpha *= 0.55; c.fillStyle = '#d8c49a'; plate(c, x - 2, 49, 42, 32, 6); c.fill(); c.drawImage(icon(k), x - 2, 49); A.label(c, n, x + 47, 73, CR.F[k][2], 'left', { plate: false }); c.restore(); x += ws[i] + 22; });
    const f = tr('示意圖不依比例；岩石種類和厚度可以不一樣，看的是化石', 'Not to scale; rock types and thicknesses can differ — look at the fossils'); A.label(c, f, 480, 532, '#c3d0ca', 'center', { plate: false });
  }
  const icon = k => layer('icon' + k, c => fossil(c, k, 21, 16, 34, { tri: 0, fern: 0, shell: 0 }[k]), 42, 32);

  /* 打開頁面後在背景一張一張先算好，切到這一頁才不會卡 */
  const jobs = [() => A.trilobitePic('stone', 0.26, 1.3), () => A.trilobitePic('stone', 0.26 + Math.PI, 1.3), () => A.trilobitePic('stone', -0.3, 1.3), fernPic, clamPic, () => cliff(0), () => cliff(1), () => cliff(2), land, ...[null, 'tri', 'fern', 'shell', 'all'].map(k => () => scene(k)), ...KEYS.map(k => () => icon(k))];
  (function next() { const j = jobs.shift(); if (!j) return; setTimeout(() => { try { j(); } catch (e) { jobs.length = 0; return; } next(); }, 80); })();

  const old = window.crDraw; let bad = false;
  window.crDraw = function (c, t) {
    if (bad) return old(c, t);
    c.save(); try { draw(c, t); c.restore(); } catch (e) { bad = true; console.warn('correl redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.setLineDash([]); old(c, t); }
  };
})();
