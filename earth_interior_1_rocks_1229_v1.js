/* ==================================================================
   earth_interior_1 分頁三「秤兩塊岩石」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（r、hand、hold、disp、on、inCyl、read、lp、calc）、質量、體積、密度、時間都沿用原檔；
   水面高度用原檔的 rdLevel（1 mL ＝ 1 px）；畫錯時自動退回原本的 rdDraw。
   前兩步多兩個放大圈（同一塊岩石放大畫一次），看得到花岡岩的粗晶體、玄武岩的細顆粒和小氣孔。
   不畫手：棉線從畫面上方垂下來（跟原本一樣）。
   岩石貼圖 EI1Art.rockPic(kind) 只算一次，之後的動畫也可以借用。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art, A = window.ES3Art; if (!E || !A || typeof LABS === 'undefined' || !LABS.rd) return;
  const { clamp, lerp, smooth, hash, label, glow } = E, W = 960, H = 540, YEL = '#ffe066', WHT = '#f6f3ea', GRY = '#cfdad5', COL = { g: '#ffcf8a', b: '#bfefff' };
  const C = RD.CYL, BAL = RD.BAL, SH = '#1a100a', NP = { plate: false }, FT = s => `bold ${s}px "Noto Sans TC", "JetBrains Mono"`;
  const SIZE = { g: [48, 60], b: [44, 46] }; /* 畫面上的寬、高；高度跟 RD.ROCK 一樣，放到底才會剛好碰到 */

  /* ══════════ 岩石：很多個平面圍成的塊狀（邊角磨鈍）＋表面起伏＋礦物顆粒；光從左上方來 ══════════ */
  const n3 = (x, y, z, s, sd) => A.noise(x + z * 0.83 + 300, y - z * 0.71 + 300, s, s, 960, 960, sd), n2 = (x, y, s, sd) => A.noise(x + 300, y + 300, s, s, 960, 960, sd);
  const PL = { /* [法線 x, y, z, 距離]；y 往下 */
    g: [[-0.08, -0.86, 0.5, 0.9], [0.16, 0.02, 0.98, 0.78], [-0.72, 0.02, 0.69, 0.86], [0.83, 0.12, 0.54, 0.86], [0.02, 0.66, 0.75, 0.93], [-0.62, -0.62, 0.48, 0.97], [0.6, -0.6, 0.53, 0.92], [-1, 0.06, 0.12, 0.96], [1, -0.05, 0.12, 0.97], [0, 1, 0.12, 0.98], [0.04, -1, 0.12, 0.98], [-0.72, 0.7, 0.14, 1.2], [0.74, 0.68, 0.14, 1.15], [0.7, -0.72, 0.14, 1.16], [-0.66, -0.76, 0.14, 1.2]],
    b: [[0.06, -0.84, 0.54, 0.84], [-0.2, 0.1, 0.97, 0.8], [0.74, -0.06, 0.67, 0.86], [-0.84, 0.1, 0.53, 0.9], [0.12, 0.7, 0.7, 0.95], [-0.55, -0.6, 0.58, 0.9], [0.66, -0.58, 0.48, 1.0], [-1, -0.08, 0.12, 0.97], [1, 0.06, 0.12, 0.96], [0, 1, 0.12, 0.98], [-0.05, -1, 0.12, 0.98], [-0.7, 0.72, 0.14, 1.18], [0.68, 0.74, 0.14, 1.2], [0.76, -0.66, 0.14, 1.18], [-0.7, -0.72, 0.14, 1.12]]
  };
  /* 花岡岩：粗大、互相卡在一起的晶體——白色與肉紅色長石、灰色透明感的石英、黑色雲母 */
  function granite(x, y, z) {
    const wx = n2(x, y, 5, 11) * 3, wy = n2(x, y, 5, 13) * 3, cell = (g, sd) => { const u = (x + wx) / g, v = (y + wy) / g, iu = Math.floor(u), iv = Math.floor(v); let d1 = 9, d2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (iu + i) * 57.3 + (iv + j) * 113.9 + sd, d = Math.hypot(iu + i + hash(q) - u, iv + j + hash(q + 7.7) - v); if (d < d1) { d2 = d1; d1 = d; id = q; } else if (d < d2) d2 = d; } return [d2 - d1, id]; };
    const m = cell(4.4, 731), gr = n2(x, y, 0.7, 21), f = hash(m[1] + 9) - 0.5;
    const [d, id] = m, r = hash(id + 5.5); let K, s = 1 + f * 0.16 + gr * 0.16, gl = 0;
    if (r < 0.34) { K = [238, 231, 217]; s += 0.05 * Math.sin((x * Math.cos(id) + y * Math.sin(id)) * 3.2); gl = 0.1; }
    else if (r < 0.58) { K = [222, 172, 148]; s += 0.05 * Math.sin((x * Math.cos(id) + y * Math.sin(id)) * 2.8); gl = 0.1; }
    else if (r < 0.88) { K = [166, 166, 163]; s += n3(x, y, z, 2.2, 23) * 0.24; gl = 0.18; }
    else { K = [50, 46, 44]; s += Math.max(0, Math.sin((x * Math.cos(id) - y * Math.sin(id)) * 4.4)) * 0.4; gl = 0.35; }
    const sm = n2(x, y, 2.3, 25) + n2(x, y, 0.8, 27) * 0.4; if (sm > 0.37) { K = [58, 53, 50]; gl = 0.2; } /* 零星的小片黑雲母 */
    s *= 1 - 0.2 * smooth(0.1, 0, d); return [K, s, gl * (f + 0.5), f * 0.5];
  }
  /* 玄武岩：深灰黑色、顆粒小到幾乎看不見 */
  function basalt(x, y, z) {
    const v = n2(x, y, 0.55, 31) * 0.42 + n2(x, y, 1.3, 33) * 0.22 + n2(x, y, 12, 35) * 0.2, p = n2(x, y, 0.6, 37), f = n2(x, y, 0.8, 39), K = p > 0.41 ? [136, 141, 143] : f > 0.4 ? [92, 96, 84] : [82, 86, 90], s = 1 + v; return [K, s, 0, 0];
  }
  const PIT = [[-9, 17, 2.5], [7, 25, 1.9], [-3, 34, 1.7], [13, 15, 1.4], [3, 13, 1.2], [-14, 28, 1.3], [12, 34, 1.5], [-5, 24, 0.9], [16, 25, 0.9], [2, 39, 0.9]];
  function rockPic(kind) {
    return E.cached('eiRock' + kind, () => {
      const q = 6, [w, h] = SIZE[kind], P = PL[kind], n = Math.ceil(w * 1.24 * q), m = Math.ceil(h * 1.24 * q), Z = new Float32Array(n * m), kk = 0.032, z0 = -0.25;
      const px = i => (i / n * 2 - 1) * 1.2, py = j => (j / m * 2 - 1) * 1.2, U = w / 2, V = h / 2, sd = kind === 'g' ? 41 : 61;
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = px(i), Y = py(j), ax = X * U, ay = Y * V, x = X + n3(ax, ay, 0, 13, sd) * 0.13 + n3(ax, ay, 0, 4, sd + 2) * 0.045, y = Y + n3(ax, ay, 0, 13, sd + 4) * 0.11 + n3(ax, ay, 0, 4, sd + 6) * 0.04; let a = 1e9; for (const p of P) a = Math.min(a, (p[3] - p[0] * x - p[1] * y) / p[2]); let s = 0; for (const p of P) s += Math.exp(-((p[3] - p[0] * x - p[1] * y) / p[2] - a) / kk);
        Z[j * n + i] = a - kk * Math.log(s) + n3(ax, ay, 0, 7, sd + 8) * 0.1 + n3(ax, ay, 0, 2.4, sd + 10) * 0.045 + n3(ax, ay, 0, 0.9, sd + 12) * (kind === 'g' ? 0.018 : 0.012); }
      let i0 = n, i1 = 0, j0 = m, j1 = 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (Z[j * n + i] > z0) { i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
      const sx = w * q / (i1 - i0 + 1), sy = h * q / (j1 - j0 + 1), S = E.canvas(n, m), c = S.getContext('2d'), im = c.createImageData(n, m), D = im.data, ds = 1.2 * 2 / n * 1, L = [-0.52, -0.62, 0.59];
      for (let j = 1; j < m - 1; j++) for (let i = 1; i < n - 1; i++) { const o = j * n + i, z = Z[o], gx = (Z[o + 1] - Z[o - 1]) / 2, gy = (Z[o + n] - Z[o - n]) / 2, g = Math.hypot(gx, gy), al = clamp((z - z0) / (g + 1e-5) + 0.5, 0, 1); if (al <= 0) continue;
        const X = (i - i0) * sx / q - U, Y = (j - j0) * sy / q, zz = z * U; let nx = -gx / ds, ny = -gy / ds, nz = 1, [K, s, gl, tl] = kind === 'g' ? granite(X, Y, zz) : basalt(X, Y, zz), ao = 1; nx += tl * 0.35; ny -= tl * 0.3;
        if (kind === 'b') for (const [a, b, r] of PIT) { const dx = X - a, dy = Y - b, d = Math.hypot(dx * (1 + n3(a, b, 0, 3, 5) * 0.5), dy) / r; if (d < 1.25) { const k = smooth(1.05, 0.8, d); ao *= 1 - 0.62 * k * smooth(1.1, 0.2, d + (dx + dy) / r * 0.3); nx -= dx / r * 1.7 * k; ny -= dy / r * 1.7 * k; if (d > 0.95) s *= 1 + 0.16 * smooth(-0.4, 0.9, (dx + dy) / r); } } /* 小氣孔：凹進去的 */
        const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const df = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sky = 0.5 - 0.5 * ny, bn = Math.max(0, ny) * 0.13, sp = gl * Math.pow(Math.max(0, nx * -0.3 + ny * -0.36 + nz * 0.88), 18), rim = 1 - 0.2 * smooth(0.75, 1, Y / h), T = o * 4;
        const e = s * ao * rim, a = 0.2 + 0.24 * sky, b = df * 0.86; D[T] = clamp(K[0] * e * (a * 0.85 + b * 1.1 + bn * 1.2) + sp * 110, 14, 255); D[T + 1] = clamp(K[1] * e * (a + b + bn * 0.85) + sp * 110, 14, 255); D[T + 2] = clamp(K[2] * e * (a * 1.08 + b * 0.93 + bn * 0.55) + sp * 108, 15, 255); D[T + 3] = 255 * al; }
      c.putImageData(im, 0, 0);
      /* 裁成剛好 w×h，再綁上棉線 */
      const O = E.canvas(w * q, h * q), k = O.getContext('2d'); k.drawImage(S, i0, j0, i1 - i0 + 1, j1 - j0 + 1, 0, 0, w * q, h * q); k.setTransform(q, 0, 0, q, w * q / 2, 0); k.globalCompositeOperation = 'source-atop'; k.lineCap = 'butt';
      const band = f => { for (const [dx, dy, lw, col] of [[0.9, 1, 2.2, 'rgba(24,18,14,0.5)'], [0, 0, 1.7, '#b3a486'], [-0.18, -0.18, 1.15, '#f3ead6']]) { k.save(); k.translate(dx, dy); k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); f(); k.stroke(); k.restore(); } k.save(); k.strokeStyle = 'rgba(128,108,78,0.75)'; k.lineWidth = 1.5; k.setLineDash([0.3, 0.9]); k.beginPath(); f(); k.stroke(); k.restore(); };
      band(() => { k.moveTo(-U, h * 0.5); k.quadraticCurveTo(-U * 0.1, h * 0.64, U, h * 0.47); }); band(() => { k.moveTo(0, -1); k.bezierCurveTo(-2.5, h * 0.25, -3.4, h * 0.7, -1.5, h + 1); });
      k.fillStyle = '#e9dfc8'; k.strokeStyle = 'rgba(110,92,66,0.8)'; k.lineWidth = 0.35; k.beginPath(); k.ellipse(-3, h * 0.568, 1.9, 1.5, 0.4, 0, 6.3); k.fill(); k.stroke();
      /* 縮小版（一半、四分之一），小小一塊時才不會閃爍 */
      const pics = [O]; for (let i = 0; i < 2; i++) { const p = pics[i], T = E.canvas(p.width / 2, p.height / 2); T.getContext('2d').drawImage(p, 0, 0, T.width, T.height); pics.push(T); } return pics;
    });
  }
  E.rockPic = rockPic;
  const rock = (c, k, x, top, z) => { const [w, h] = SIZE[k], s = z || 1; c.drawImage(rockPic(k)[s > 2.2 ? 0 : s > 1.2 ? 1 : 2], x - w * s / 2, top, w * s, h * s); };

  /* ══════════ 棉線 ══════════ 用 24 個點畫，換姿勢時慢慢變過去 */
  const NT = 24;
  const sample = f => Array.from({ length: NT + 1 }, (_, i) => f(i / NT));
  function poly(P) { let L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1]; return sample(u => { const d = u * T; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const f = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; }); }
  const curve = (P, n) => { const O = [], g = (a, b, c2, d, t) => 0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t); for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], e = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) O.push([g(a[0], b[0], e[0], d[0], j / n), g(a[1], b[1], e[1], d[1], j / n)]); } O.push(P[P.length - 1]); return O; };
  /* 提著：拉直；岩石碰到底以後手還往下一點點 → 靠近岩石那一段鬆鬆的 */
  const taut = (R, ex) => sample(u => { const y = lerp(R.top + 1, -10, u), d = clamp((R.top - y) / 90, 0, 1); return [R.x + Math.min(9, ex * 0.6) * Math.sin(Math.PI * d) * (1 - d * 0.4), y]; });
  /* 放在桌上：從頂端搭在岩石右邊，尾巴彎彎地躺在桌面 */
  const lying = (R, k) => { const [w, h] = SIZE[k], x = R.x, b = R.top + h, r = w / 2; return poly(curve([[x, R.top + 1], [x + r * 0.5, R.top + 1.5], [x + r * 0.93, R.top + h * 0.3], [x + r + 2, b - 9], [x + r + 7, b + 2], [x + r + 15, b + 2], [x + r + 20, b - 2], [x + r + 27, b - 1], [x + r + 25, b + 5], [x + r + 15, b + 7]], 6)); };
  /* 岩石在量筒底：棉線往上、從量筒口搭到外面 */
  const rim = (R, i) => { const x = C.xs[i], hw = C.hw; return poly(curve([[R.x, R.top + 1], [R.x + 2, R.top - 40], [x + 6, C.top + 60], [x + hw - 8, C.top + 8], [x + hw + 1, C.top - 3], [x + hw + 5, C.top + 6], [x + hw + 5, C.top + 24], [x + hw + 7, C.top + 38]], 6)); };
  function threadPts(L, k) {
    const R = L.r[k]; if (L.hold === k) return taut(R, Math.max(0, L.hand.y + RD.TL - R.top));
    const rest = R.at && R.at.indexOf('cyl') === 0 ? rim(R, +R.at.slice(3)) : lying(R, k), q = L.cur; if (!q || !q.f) return rest;
    const e = clamp((L.t_ - q.t0) / q.d, 0, 1); let m = 0; if (q.n === 'hDown' && Math.abs(L.hand.x - R.x) < 2) m = smooth(0.1, 1, e); if (q.n === 'hOut' && Math.abs(q.f.x - R.x) < 2) m = 1 - smooth(0, 0.95, e); if (m <= 0) return rest;
    const T = taut(R, 13); return rest.map((p, i) => [lerp(p[0], T[i][0], m), lerp(p[1], T[i][1], m)]);
  }
  function thread(c, P) {
    c.save(); c.lineCap = c.lineJoin = 'round'; const go = (o, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0] + o, p[1]) : c.moveTo(p[0] + o, p[1])); c.stroke(); };
    go(0.5, 2.8, 'rgba(38,30,22,0.55)'); go(0, 2.1, '#e9dfc8'); c.setLineDash([1.4, 2.6]); c.lineCap = 'butt'; go(0.35, 1.5, 'rgba(140,120,90,0.75)'); c.setLineDash([]); go(-0.5, 0.6, 'rgba(255,252,240,0.9)'); c.restore();
  }

  /* ══════════ 電子天平 ══════════ */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  function balancePic() {
    return E.cached('rdBal', () => {
      const S = E.canvas(260 * 2, 90 * 2), c = S.getContext('2d'); c.scale(2, 2); c.translate(130, 26 - BAL.pan + 0); const y = BAL.pan; let G;
      /* 腳、機身上面、正面 */
      c.fillStyle = '#23292b'; rr(c, -80, y + 49, 22, 6, 2); c.fill(); rr(c, 58, y + 49, 22, 6, 2); c.fill();
      c.beginPath(); c.moveTo(-76, y); c.lineTo(76, y); c.quadraticCurveTo(82, y, 85, y + 4); c.lineTo(95, y + 14); c.lineTo(-95, y + 14); c.lineTo(-85, y + 4); c.quadraticCurveTo(-82, y, -76, y); c.closePath(); G = c.createLinearGradient(-95, 0, 95, 0); G.addColorStop(0, '#f4f6f4'); G.addColorStop(0.5, '#d5dbda'); G.addColorStop(1, '#aab3b3'); c.fillStyle = G; c.fill();
      rr(c, -96, y + 12, 192, 40, [3, 3, 9, 9]); G = c.createLinearGradient(0, y + 12, 0, y + 52); G.addColorStop(0, '#eef1ef'); G.addColorStop(0.12, '#d3d9d8'); G.addColorStop(0.8, '#a9b2b2'); G.addColorStop(1, '#7c8687'); c.fillStyle = G; c.fill(); G = c.createLinearGradient(-96, 0, 96, 0); G.addColorStop(0, 'rgba(255,255,255,0.35)'); G.addColorStop(0.5, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(24,34,36,0.32)'); c.fillStyle = G; c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-93, y + 13); c.lineTo(93, y + 13); c.stroke();
      /* 液晶螢幕（數字另外寫）、按鍵 */
      c.fillStyle = '#39464a'; rr(c, -84, y + 16.5, 122, 32, 5); c.fill(); G = c.createLinearGradient(0, y + 19, 0, y + 46); G.addColorStop(0, '#a9c2a4'); G.addColorStop(1, '#cadcbf'); c.fillStyle = G; rr(c, -81, y + 19.5, 116, 26, 3); c.fill(); c.fillStyle = 'rgba(30,50,36,0.28)'; c.fillRect(-81, y + 19.5, 116, 2);
      for (const [x, a, b] of [[54, '#7fc79a', '#3f8a5e'], [78, '#e9edec', '#939d9e']]) { G = c.createLinearGradient(0, y + 24, 0, y + 42); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = 'rgba(32,42,44,0.5)'; rr(c, x - 9.5, y + 25, 19, 18, 5); c.fill(); c.fillStyle = G; rr(c, x - 9, y + 24, 18, 17, 5); c.fill(); }
      /* 秤盤：支柱、不鏽鋼圓盤（俯視看到一點點盤面） */
      glow(c, '#2a3436', 4, y + 5, 66, 7, 0.75); G = c.createLinearGradient(-14, 0, 14, 0); G.addColorStop(0, '#d2dadb'); G.addColorStop(0.4, '#8b9698'); G.addColorStop(1, '#4e595b'); c.fillStyle = G; c.fillRect(-13, y - 5, 26, 10);
      c.beginPath(); c.ellipse(0, y - 4, 64, 8.5, 0, 0, Math.PI); c.lineTo(-64, y - 7); c.ellipse(0, y - 7, 64, 8.5, 0, Math.PI, 0, true); c.closePath(); G = c.createLinearGradient(-64, 0, 64, 0); [[0, '#6d787b'], [0.18, '#eef3f4'], [0.36, '#97a3a6'], [0.62, '#dbe2e4'], [1, '#5a6568']].forEach(([p, k]) => G.addColorStop(p, k)); c.fillStyle = G; c.fill();
      c.beginPath(); c.ellipse(0, y - 7, 64, 8.5, 0, 0, 6.3); G = c.createLinearGradient(-64, y - 14, 64, y); [[0, '#f7fafa'], [0.3, '#c3cccd'], [0.5, '#e6ecec'], [0.75, '#a6b1b3'], [1, '#cfd7d8']].forEach(([p, k]) => G.addColorStop(p, k)); c.fillStyle = G; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(90,104,108,0.35)'; c.lineWidth = 0.7; c.beginPath(); c.ellipse(0, y - 7, 56, 6.8, 0, 0, 6.3); c.stroke();
      return S;
    });
  }
  function balance(c, L) {
    c.drawImage(balancePic(), BAL.x - 130, BAL.pan - 26, 260, 90); c.save(); c.font = 'bold 24px "JetBrains Mono", "Noto Sans TC"'; c.textAlign = 'right'; c.fillStyle = 'rgba(40,62,46,0.22)'; c.fillText(L.disp.toFixed(1) + ' g', BAL.x + 32, BAL.pan + 42.5); c.fillStyle = '#1a2b21'; c.fillText(L.disp.toFixed(1) + ' g', BAL.x + 30.5, BAL.pan + 41); c.restore();
  }

  /* ══════════ 量筒與水 ══════════ 水的顏色比較淡，看得清楚裡面的岩石 */
  if (!E.LIQ.clear) E.LIQ.clear = { strip: ['#2f6d8c', '#6aa9c4', '#d6eef6', '#93c6da', '#aed8e8', '#8fc3d8', '#5b9ab6', '#28607e'], top: '#cfeaf4', edge: '#2f6f90', mid: '#86bfd8', hi: '#f2fbff', glow: '#9fdcf4' };
  const cyl = () => E.vessel('rdC', { hw: C.hw, H: C.H, ry0: 3, ry1: 5, dir: -1, foot: 39 }), ryAt = y => lerp(3, 5, clamp((y - C.top) / C.H, 0, 1));
  function cylinder(c, t, L, i) {
    const x = C.xs[i], v = rdLevel(L, i), surf = C.base - v * C.hpm, V = cyl(), O = { x, y: C.base }, k = L.inCyl[i], q = L.cur;
    E.vdraw(c, V, 'bk', O); E.liquid(c, 'clear', x, C.hw, surf, C.base, ryAt(surf), 5, 0.62);
    E.surface(c, 'clear', x, surf, C.hw, ryAt(surf), 2.4);
    if (k) { const R = L.r[k], [w, h] = SIZE[k], b = R.top + h; if (b > surf) glow(c, '#123040', x + 2, Math.min(C.base, b + 2), w * 0.62, 6, 0.5 * smooth(40, 0, C.base - b)); thread(c, threadPts(L, k)); rock(c, k, R.x, R.top);
      c.save(); c.beginPath(); c.rect(x - C.hw, surf, C.hw * 2, C.base - surf + 8); c.clip(); E.liquid(c, 'clear', x, C.hw, surf, C.base, ryAt(surf), 5, 0.17); c.restore();
      /* 岩石穿過水面：前面的水面線和一圈一圈的波紋 */
      if (R.top < surf && b > surf) { c.strokeStyle = 'rgba(240,252,255,0.95)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, surf, C.hw - 0.6, ryAt(surf), 0, 0.08, Math.PI - 0.08); c.stroke(); }
      if (q && q.n === 'dunk' + i && b > surf - 2) { c.save(); for (let j = 0; j < 2; j++) { const u = (t * 0.9 + j / 2) % 1; c.globalAlpha = 0.55 * (1 - u) * (R.top < surf ? 1 : smooth(60, 10, R.top - surf)); c.strokeStyle = '#f4fcff'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, surf, 5 + u * (C.hw - 6), (5 + u * (C.hw - 6)) * 0.12, 0, 0, 6.3); c.stroke(); } c.restore(); } }
    E.vdraw(c, V, 'fr', O); c.drawImage(scale(), x - 40, C.top - 20, 130, C.H + 40);
  }
  /* 刻度印在右邊、數字寫在旁邊（才不會蓋住岩石） */
  const scale = () => E.cached('rdScale' + document.fonts.status, () => { const S = E.canvas(260, (C.H + 40) * 2), c = S.getContext('2d'); c.scale(2, 2); c.translate(40, C.H + 20); c.font = FT(22); c.lineJoin = 'round'; for (let v = 10; v <= 250; v += 10) { const y = -v * C.hpm, b = v % 50 === 0, l = b ? 15 : 8; for (const [w, col, o] of [[b ? 2.6 : 2, 'rgba(18,40,46,0.4)', 0.7], [b ? 1.7 : 1.1, 'rgba(255,255,255,0.95)', 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(C.hw - 1, y + o); c.lineTo(C.hw - 1 - l, y + o + 0.8); c.stroke(); } if (b) { c.strokeStyle = 'rgba(16,30,34,0.6)'; c.lineWidth = 3; c.strokeText(String(v), C.hw + 11, y + 8); c.fillStyle = WHT; c.fillText(String(v), C.hw + 11, y + 8); } } return S; });

  /* 放大圈的外框 */
  function lens(c, X, Y, R, a, paint) {
    if (a <= 0.01) return; c.save(); c.globalAlpha = a; glow(c, '#0c1416', X + 5, Y + 9, R * 1.24, R * 1.24, 0.6); c.save(); c.beginPath(); c.arc(X, Y, R, 0, 6.3); c.clip(); paint(c); const G = c.createRadialGradient(X - R * 0.35, Y - R * 0.45, R * 0.3, X, Y, R); G.addColorStop(0, 'rgba(255,255,255,0.07)'); G.addColorStop(0.65, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(8,14,18,0.35)'); c.fillStyle = G; c.fillRect(X - R, Y - R, R * 2, R * 2); c.restore();
    const M = c.createLinearGradient(X - R, Y - R, X + R, Y + R); M.addColorStop(0, '#fbf3dc'); M.addColorStop(0.35, '#b9a477'); M.addColorStop(0.6, '#efe2bd'); M.addColorStop(1, '#7d6a45'); c.strokeStyle = '#33291a'; c.lineWidth = 8; c.beginPath(); c.arc(X, Y, R + 1, 0, 6.3); c.stroke(); c.strokeStyle = M; c.lineWidth = 5.5; c.stroke(); c.restore();
  }
  function lead(c, a, x0, y0, x1, y1) { c.save(); c.globalAlpha = a; c.setLineDash([6, 5]); for (const [w, col] of [[4.4, 'rgba(18,26,28,0.55)'], [2, YEL]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.restore(); }
  /* 兩塊岩石放大看：前兩步放著，開始量體積就收起來 */
  const SPEC = { g: [234, 112, 78], b: [506, 112, 78] }; let sa = 0, sl = 0;
  function specimen(c, dt, L) {
    const on = L.i < 2 || (L.i === 2 && !L.cur), ld = on && !L.cur; sa = clamp(sa + (on ? dt : -dt) * 3.5, 0, 1); sl = clamp(sl + (ld ? dt : -dt) * 4, 0, 1); if (sa <= 0) return;
    for (const k of ['g', 'b']) { const [X, Y, R] = SPEC[k], r = L.r[k], z = k === 'g' ? 3.1 : 3.5, [w, h] = SIZE[k]; if (sl > 0 && r.at === 'bench') { const s = k === 'g' ? 1 : -1; lead(c, sl * sa, X + s * R * 0.42, Y + R * 0.94, r.x - s * w * 0.12, r.top - 3); }
      lens(c, X, Y, R, sa, q => { q.fillStyle = '#4b6a6d'; q.fillRect(X - R, Y - R, R * 2, R * 2); q.drawImage(E.lab(W, H, 396), 300, 60, 120, 120, X - R, Y - R, R * 2, R * 2); rock(q, k, X, Y - h * z / 2 + (k === 'g' ? 10 : 4), z); }); }
  }
  /* 讀量筒：凹液面最低處對齊刻度（每 2 mL 一格） */
  function readLens(c, X, Y, R, mL) {
    const m = 9, lv = Y, x0 = X - 96, x1 = X - 2, cx = (x0 + x1) / 2; c.drawImage(E.lab(W, H, 396), 520, 200, 90, 90, X - R, Y - R, R * 2, R * 2);
    let G = c.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, 'rgba(230,246,250,0.2)'); G.addColorStop(1, 'rgba(230,246,250,0.12)'); c.fillStyle = G; c.fillRect(x0, Y - R, x1 - x0, R * 2);
    const men = () => { c.beginPath(); c.moveTo(x0, lv - 15); c.bezierCurveTo(x0 + 8, lv - 1, x0 + 28, lv, cx, lv); c.bezierCurveTo(x1 - 28, lv, x1 - 8, lv - 1, x1, lv - 15); };
    thread(c, [[cx - 6, Y - R - 4], [cx - 9, Y + R + 4]]);
    men(); c.lineTo(x1, Y + R); c.lineTo(x0, Y + R); c.closePath(); G = c.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, 'rgba(60,126,156,0.72)'); G.addColorStop(0.45, 'rgba(150,206,226,0.62)'); G.addColorStop(0.8, 'rgba(120,186,210,0.64)'); G.addColorStop(1, 'rgba(48,110,140,0.78)'); c.fillStyle = G; c.fill(); men(); c.strokeStyle = 'rgba(20,62,82,0.5)'; c.lineWidth = 4; c.stroke(); men(); c.strokeStyle = 'rgba(246,253,255,0.95)'; c.lineWidth = 2; c.stroke();
    G = c.createLinearGradient(x1 - 2, 0, x1 + 9, 0); G.addColorStop(0, 'rgba(24,56,64,0.55)'); G.addColorStop(0.3, 'rgba(214,236,242,0.6)'); G.addColorStop(0.7, 'rgba(180,212,220,0.45)'); G.addColorStop(1, 'rgba(250,254,255,0.95)'); c.fillStyle = G; c.fillRect(x1 - 2, Y - R, 11, R * 2);
    c.save(); c.font = FT(22); c.lineJoin = 'round'; for (let v = mL - 18; v <= mL + 18; v += 2) { const y = lv - (v - mL) / 2 * m, b = v % 10 === 0, l = b ? 26 : 12; c.strokeStyle = 'rgba(16,40,48,0.5)'; c.lineWidth = b ? 3.6 : 2.6; c.beginPath(); c.moveTo(x1, y + 0.8); c.lineTo(x1 - l, y + 0.8); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = b ? 2.2 : 1.3; c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 - l, y); c.stroke(); if (b && Math.abs(y - Y) < 56) { c.strokeStyle = 'rgba(16,30,34,0.75)'; c.lineWidth = 3.4; c.strokeText(String(v), x1 + 12, y + 8); c.fillStyle = v === mL ? YEL : WHT; c.fillText(String(v), x1 + 12, y + 8); } } c.restore();
    c.save(); c.setLineDash([6, 5]); c.strokeStyle = YEL; c.lineWidth = 2; c.beginPath(); c.moveTo(X - R, lv); c.lineTo(x1 + 9, lv); c.stroke(); c.restore();
  }

  /* 上下分式 */
  function frac(c, a, b, x, y, col) { c.save(); c.font = FT(22); const w = Math.max(c.measureText(a).width, c.measureText(b).width) + 10; c.fillStyle = col; c.textAlign = 'center'; c.fillText(a, x + w / 2, y - 7); c.fillText(b, x + w / 2, y + 22); c.fillRect(x, y, w, 2); c.restore(); return w; }
  const tw = (c, s, z) => { c.save(); c.font = FT(z || 22); const w = c.measureText(s).width; c.restore(); return w; };
  /* 算密度的面板 */
  function calc(c, L) {
    if (L.calc <= 0) return; const p = L.calc, X0 = 10, X1 = 540, Y0 = 4, Y1 = 379, tx = 122; c.save(); c.globalAlpha = clamp(p * 1.5, 0, 1); E.panel(c, X0, Y0, X1 - X0, Y1 - Y0); c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2; rr(c, X0, Y0, X1 - X0, Y1 - Y0, 12); c.stroke();
    const s = tr('密度 ＝', 'Density ='), w = tw(c, s); label(c, s, 30, 41, YEL, 'left', NP); frac(c, tr('質量', 'mass'), tr('體積', 'volume'), 38 + w, 33, YEL); label(c, tr('（1 mL ＝ 1 cm³）', '(1 mL = 1 cm³)'), X1 - 18, 41, GRY, 'right', NP);
    const row = (y, k, name, m, v1, V, d, k0) => { const a = smooth(k0, k0 + 0.07, p); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = k === 'g' ? 'rgba(255,207,138,0.09)' : 'rgba(191,239,255,0.08)'; rr(c, X0 + 8, y, X1 - X0 - 16, 111, 8); c.fill(); c.fillStyle = COL[k]; rr(c, X0 + 8, y, 4, 111, 2); c.fill();
      label(c, name, 66, y + 26, COL[k], 'center', NP); rock(c, k, 66, y + (k === 'g' ? 40 : 48), k === 'g' ? 1 : 1.02);
      label(c, tr(`質量 ${m} g`, `mass ${m} g`), tx, y + 24, WHT, 'left', NP); label(c, tr(`體積 ${v1} − 100.0 ＝ ${V} cm³`, `volume ${v1} − 100.0 = ${V} cm³`), tx, y + 50, WHT, 'left', NP);
      const q = tr('密度 ＝', 'density ='), a1 = tx + tw(c, q) + 8; label(c, q, tx, y + 91, WHT, 'left', NP); const f = frac(c, m + ' g', V + ' cm³', a1, y + 83, WHT); label(c, '＝ ' + d + ' g/cm³', a1 + f + 10, y + 93, COL[k], 'left', { plate: false, size: 28 }); c.restore(); };
    row(61, 'g', tr('花岡岩', 'Granite'), '108.0', '140.0', '40.0', '2.7', 0.15); row(174, 'b', tr('玄武岩', 'Basalt'), '90.0', '130.0', '30.0', '3.0', 0.45);
    const a = smooth(0.75, 0.84, p); if (a > 0) axis(c, a, X0, X1); c.restore();
  }
  /* 密度數線：兩塊岩石放在自己的密度上 */
  function axis(c, a, X0, X1) {
    c.save(); c.globalAlpha *= a; const x0 = 40, x1 = 516, y = 341, X = d => x0 + (x1 - x0) * (d - 2.5) / 0.7, G = c.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, '#e9c78f'); G.addColorStop(1, '#6f9fb4'); c.fillStyle = G; rr(c, x0, y - 3, x1 - x0, 6, 3); c.fill();
    for (const d of [2.5, 2.7, 2.9, 3.1]) { c.fillStyle = WHT; c.fillRect(X(d) - 1, y - 6, 2, 12); label(c, d.toFixed(1), X(d), y + 27, GRY, 'center', NP); }
    for (const [d, k, s] of [[2.7, 'g', tr('大陸地殼（花岡岩）', 'Continental (granite)')], [3.0, 'b', tr('海洋地殼（玄武岩）', 'Oceanic (basalt)')]]) { const [w, h] = SIZE[k], z = 0.42; rock(c, k, X(d), y - 3 - h * z, z); const tw2 = tw(c, s), cx = k === 'g' ? Math.min(X(d), X(2.85) - 6 - tw2 / 2) : Math.max(X(d), X(2.85) + 6 + tw2 / 2); label(c, s, cx, y - 32, COL[k], 'center', NP); }
    c.restore();
  }

  function text(c, t, L) {
    label(c, tr('電子天平', 'Balance'), BAL.x, 484, GRY, 'center', NP); label(c, tr('花岡岩', 'Granite'), RD.ROCK.g.home, 484, COL.g, 'center', NP); label(c, tr('玄武岩', 'Basalt'), RD.ROCK.b.home, 484, COL.b, 'center', NP);
    [[tr('量筒 1', 'Cylinder 1'), tr('（花岡岩）', '(granite)')], [tr('量筒 2', 'Cylinder 2'), tr('（玄武岩）', '(basalt)')]].forEach((s, i) => s.forEach((q, j) => label(c, q, C.xs[i], 480 + j * 25, j ? (i ? COL.b : COL.g) : GRY, 'center', NP))); label(c, tr('各裝 100.0 mL 水', 'Each holds 100.0 mL of water'), (C.xs[0] + C.xs[1]) / 2, 531, GRY, 'center', NP);
    if (L.on) { const k = L.on, a = smooth(0.985, 1, L.disp / RD.ROCK[k].m); if (a > 0) { c.save(); c.globalAlpha = a; label(c, k === 'g' ? tr('花岡岩 108.0 g', 'Granite 108.0 g') : tr('玄武岩 90.0 g', 'Basalt 90.0 g'), 206, 352, COL[k], 'left', { size: 30 }); c.restore(); } }
    const looking = L.cur && /^look/.test(L.cur.n), z = { size: 26 };
    for (let i = 0; i < 2; i++) if (L.read[i] && !looking && !(L.cur && /^lp/.test(L.cur.n) && L.lp > 0.02 && i === (L.read[1] ? 1 : 0))) label(c, L.read[i].toFixed(1) + ' mL', C.xs[i], C.top - 20, YEL, 'center', z);
    /* 放大圈讀凹液面 */
    if (L.lp > 0 && L.cur && /^(lp|look)/.test(L.cur.n)) { const i = L.read[1] ? 1 : 0, X = [496, 704][i], Y = 85, R = 75, ly = C.base - L.read[i] * C.hpm; lead(c, L.lp, X + R * 0.5, Y + R * 0.88, C.xs[i] - C.hw - 3, ly); lens(c, X, Y, R, L.lp, q => readLens(q, X, Y, R, L.read[i])); c.save(); c.globalAlpha = smooth(0.4, 1, L.lp); label(c, L.read[i].toFixed(1) + ' mL', i ? X + R + 18 : X - R - 18, Y + 14, YEL, i ? 'left' : 'right', { size: 30 }); c.restore(); }
  }

  function draw(c, t, dt, L) {
    rdFollow(L); L.t_ = t;
    c.drawImage(E.cached('rdBg', () => { const S = E.canvas(W, H), q = S.getContext('2d'), G = q.createLinearGradient(0, 456, 0, 480); q.drawImage(E.lab(W, H, 396), 0, 0); G.addColorStop(0, 'rgba(14,20,20,0)'); G.addColorStop(1, 'rgba(14,20,20,0.7)'); q.fillStyle = G; q.fillRect(0, 456, W, H - 456);
      glow(q, SH, BAL.x + 16, 450, 128, 13, 0.9); glow(q, SH, BAL.x, 452, 104, 8, 0.8); for (const x of C.xs) { glow(q, SH, x + 20, 452, 78, 11, 0.75); glow(q, SH, x, 452, 46, 9, 0.8); q.save(); q.globalCompositeOperation = 'lighter'; glow(q, '#8fd4ee', x + 50, 459, 40, 7, 0.34); q.restore(); } return S; }), 0, 0);
    /* 岩石在桌上、秤盤上的影子：越高越淡、越散 */
    for (const k of ['g', 'b']) { const R = L.r[k], [w, h] = SIZE[k], b = R.top + h, onPan = Math.abs(R.x - BAL.x) < 58; if (onPan || (R.at && R.at !== 'bench') || C.xs.some((x, i) => L.inCyl[i] === k)) continue; const u = clamp((RD.BENCH - b) / 170, 0, 1); glow(c, SH, R.x + 9 + u * 22, RD.BENCH + 1, w * (0.72 + u * 0.5), 9 + u * 5, 0.95 * (1 - u) * (1 - u)); glow(c, SH, R.x + 2, RD.BENCH, w * 0.55, 5, 0.9 * smooth(0.12, 0, u)); }
    balance(c, L);
    specimen(c, dt, L);
    for (const k of ['g', 'b']) { if (L.inCyl[0] === k || L.inCyl[1] === k) continue; const R = L.r[k], [w, h] = SIZE[k], d = BAL.pan - 4 - R.top - h; if (Math.abs(R.x - BAL.x) < 58 && d < 60) glow(c, '#1e2628', R.x + 5 + d * 0.15, BAL.pan - 5, w * 0.66, 5.5, 0.85 * smooth(60, 0, d)); const P = threadPts(L, k); rock(c, k, R.x, R.top); thread(c, P); }
    for (let i = 0; i < 2; i++) cylinder(c, t, L, i);
    text(c, t, L); calc(c, L);
  }
  /* 先趁空檔把岩石貼圖算好，切到這一頁才不會卡一下 */
  setTimeout(() => { try { rockPic('g'); setTimeout(() => { try { rockPic('b'); } catch (e) { } }, 400); } catch (e) { } }, 1800);
  const old = LABS.rd.cfg.draw; let bad = false;
  LABS.rd.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('rocks redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(kBackground(W, H, RD.B), 0, 0); old(c, t, dt, L); }
  };
})();
