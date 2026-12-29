/* earth_landforms_2｜實驗台 st「流水槽」實景畫面（只換畫圖；流程、計時沿用頁面的 f／fan／flow／loupe／lk）。
   墊高一端的透明水槽，從斜上方往下看：沙層是真的高度場，水頭走到哪裡，溝就從哪裡開始往下切；下端流進水池，扇形堆積跟著 fan 長大。
   高度場只在 f 或 fan 改變時重算（一張 960×420 的離屏圖），其餘時間只畫水流、沙粒和標籤。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.st || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, C = W5.COL, CYAN = '#7fe3ff';
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  /* 水槽：X 沿水槽（上端 → 下端）、z 前 0 → 後 1；Y 是前緣高度的螢幕座標 */
  const XA = 128, XB = 934, CX = 531, CV = 0.1, DZ = 212, GH = 120, SAND = 88, WY = 364, XS = 178, XM = 706, LEN = XM - XS, IH = 420;
  const base = X => 433 + 0.078 * (X - 480), land = X => base(X) - SAND;
  const sx = (X, z) => CX + (X - CX) * (1 - CV * z);
  const P = (X, y, z) => [sx(X, z), y - z * DZ];
  const U = X => clamp01((X - XS) / LEN);
  const zc = X => 0.5 + (0.012 + 0.095 * U(X)) * Math.sin((X - XS) / 60);           /* 河道中線 */
  const hw = X => lerp(0.082, 0.15, Math.pow(U(X), 1.2)), dep = X => lerp(29, 10, Math.pow(U(X), 0.75));
  const carve = (u, f) => f <= 0 ? 0 : (0.3 * clamp01((f * 1.05 - u) / 0.05) + 0.7 * ease((f * 1.4 - u) / 0.4)), wetAt = (u, f) => f <= 0 ? 0 : clamp01((f * 1.03 - u) / 0.03);
  const wd = X => lerp(11.5, 6.5, U(X));                                                /* 水深 */
  const surf = (X, f) => { const u = U(X); return land(X) + dep(X) * carve(u, f) - wd(X) * carve(u, f) * wetAt(u, f); };

  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const line = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
  const grad = (c, a, b, st, h) => { const g = h ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const T = (c, s, x, y, col, z, m, al) => W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al);
  const pill = (c, s, x, y, col, z, m, al) => W5.pill(c, s, x, y, col, fit(c, s, z, (m || 900) - 28), al);
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp01(a); f(); c.restore(); };
  const layer = (w, h, f) => { const m = document.createElement('canvas'); m.width = w * 2; m.height = h * 2; const g = m.getContext('2d'); g.scale(2, 2); f(g); return (c, x, y) => c.drawImage(m, x || 0, y || 0, w, h); };
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ease(x - i), g = ease(y - j), h = (a, b) => hash(a * 1.37 + b * 57.31); return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  /* 有稜角的石頭 */
  function rock(c, x, y, r, k, tone) {
    const n = 6 + Math.floor(hash(k) * 2), p = []; for (let i = 0; i < n; i++) { const a = (i + 0.6 * hash(k + i * 3.1)) / n * TAU, q = r * (0.78 + 0.34 * hash(k + i * 7.7)); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.82]); }
    const b = tone || ['#a7a59d', '#8f8c86', '#b3a996', '#7f8488'][Math.floor(hash(k + 5) * 4)];
    c.fillStyle = b; poly(c, p); c.fill(); c.save(); c.clip();
    const m = [x - r * 0.12, y - r * 0.1]; c.fillStyle = 'rgba(255,250,235,0.38)'; for (let i = 0; i < n; i++) { const q = p[i], w = p[(i + 1) % n], up = (q[1] + w[1]) / 2 < y - r * 0.15; c.fillStyle = up ? 'rgba(255,250,235,0.36)' : (q[0] + w[0]) / 2 > x ? 'rgba(36,28,22,0.34)' : 'rgba(36,28,22,0.12)'; poly(c, [m, q, w]); c.fill(); }
    c.restore(); c.strokeStyle = 'rgba(44,34,26,0.7)'; c.lineWidth = Math.max(0.8, r * 0.07); poly(c, p); c.stroke();
  }
  /* 混合均勻的沙土剖面 */
  function soil(g, x, y, w, h, s, n) {
    g.fillStyle = grad(g, y, y + h, [[0, '#c69c66'], [1, '#9a7446']]); g.fillRect(x, y, w, h);
    for (let i = 0; i < n; i++) { const q = hash(i + 4); g.fillStyle = q < 0.4 ? 'rgba(96,66,38,0.5)' : q < 0.75 ? 'rgba(240,214,164,0.6)' : 'rgba(150,104,62,0.6)'; g.beginPath(); g.ellipse(x + hash(i + 900) * w, y + hash(i + 1700) * h, s * (0.4 + hash(i + 8)), s * (0.35 + 0.6 * hash(i + 9)), 0, 0, TAU); g.fill(); }
    for (let i = 0; i < n / 22; i++) rock(g, x + hash(i + 60) * w, y + hash(i + 260) * h, s * (2.4 + 2.4 * hash(i + 33)), i + 41);
  }

  /* ═══ 高度場的固定資料 ═══ */
  const NR = 300, W = 960, N = W * NR, H0 = new Float32Array(N), CR = new Float32Array(N), CG = new Float32Array(N), CB = new Float32Array(N);
  const Q = new Float32Array(N), RN = new Float32Array(N), RD = new Float32Array(N), BR = new Float32Array(N), BUMP = new Float32Array(N), GA = new Float32Array(N), LAG = new Uint8Array(N), XX = new Float32Array(N), i0 = new Int16Array(NR), i1 = new Int16Array(NR);
  (function () {
    const ZM = zc(XM), sandY = X => land(X) + 78 * sm(XM - 12, 850, X) + 0.02 * Math.max(0, X - 850);
    for (let j = 0; j < NR; j++) {
      const z = j / (NR - 1), k = 1 - CV * z; i0[j] = Math.ceil(sx(XA, z)); i1[j] = Math.floor(sx(XB, z));
      for (let i = i0[j]; i <= i1[j]; i++) {
        const p = j * W + i, X = CX + (i - CX) / k, n = n2(X / 26, z * 8), m = hash(i * 3.7 + j * 91.3), e = hash(i * 1.9 + j * 17.1 + 5);
        XX[p] = X; H0[p] = sandY(X) + (n - 0.5) * 3 + (n2(X / 7, z * 30) - 0.5) * 1.4;
        const s = 0.88 + 0.16 * n + (m < 0.13 ? -0.24 : m > 0.88 ? 0.16 : (e - 0.5) * 0.1);
        CR[p] = 206 * s; CG[p] = 166 * s; CB[p] = 112 * s;
        Q[p] = X >= XS - 8 && X < XM + 26 ? (z - zc(X)) / hw(X) * (1 + 0.24 * (n2(X / 13, 4 + (z > zc(X) ? 9 : 0)) - 0.5)) : 9;
        const dx = X - XM, dy = (z - ZM) * DZ, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy); RD[p] = r * (0.9 + 0.25 * n2(X / 34 + 5, z * 7));
        RN[p] = r / ((0.6 + 0.4 * Math.pow(Math.max(0, Math.cos(a)), 0.65)) * (0.95 + 0.045 * Math.sin(a * 6 + 0.6) + 0.02 * Math.sin(a * 13))) + Math.max(0, XM + 4 - X) * 3;
        let b = 0; [-0.72, 0.04, 0.66].forEach((q, w) => { b = Math.max(b, clamp01(1.5 - Math.abs(a - q * Math.min(1, r / 34) - 0.07 * Math.sin(r / 11 + w * 2)) * r / (5.2 - r * 0.014))); }); BR[p] = dx > -6 ? b : 0;
      }
    }
    /* 礫石：均勻分布；LAG＝溝往下切才露出來的（只在上端） */
    const stone = (X, z, r, lag, k) => {
      const J = z * (NR - 1), kz = NR / DZ, n = 5 + Math.floor(hash(k) * 3), a0 = hash(k + 1) * TAU, g = (lag ? 176 : 146) + 44 * hash(k + 2), w = 6 * (hash(k + 3) - 0.3), x0 = sx(X, z);
      for (let j = Math.max(1, Math.floor(J - r * kz)); j <= Math.min(NR - 2, J + r * kz); j++) for (let i = Math.floor(x0 - r); i <= x0 + r; i++) {
        if (i <= i0[j] || i >= i1[j]) continue; const dx = i - x0, dy = (j - J) / kz * 1.15; let d = 0; for (let q = 0; q < n; q++) { const a = a0 + (q + 0.5 * hash(k + q)) / n * TAU; d = Math.max(d, dx * Math.cos(a) + dy * Math.sin(a)); }
        d /= r * 0.86; if (d > 1) continue; const p = j * W + i, h = r * (lag ? 1.35 : 0.7) * Math.min(1, (1 - d) * 2.1); if (h < BUMP[p]) continue;
        BUMP[p] = h; GA[p] = g + w + 10 * hash(i + j * 7); LAG[p] = lag;
      }
    };
    for (let a = 0; a < 26; a++) for (let b = 0; b < 7; b++) { const k = a * 7 + b, X = XA + 14 + (a + 0.15 + 0.7 * hash(k + 500)) * 22, z = (b + 0.15 + 0.7 * hash(k + 800)) / 7; if (X < XM - 20 && hash(k + 70) < 0.62) stone(X, z, 3 + 3.6 * hash(k + 30), 0, k); }
    for (let a = 0; a < 22; a++) { const X = XS + 12 + a * 11.5; stone(X, zc(X) + (hash(a + 21) - 0.5) * hw(X) * 0.9, 5 + 2.6 * hash(a + 11), 1, a + 300); }
  })();

  /* ═══ 高度場 → 畫面 ═══ */
  const HC = document.createElement('canvas'); HC.width = W; HC.height = IH; const HG = HC.getContext('2d'), IMG = HG.createImageData(W, IH), D = IMG.data;
  const YB = new Int16Array(W), pa = new Float32Array(W), cW = new Float32Array(W), cK = new Float32Array(W); let key = '';
  function field(f, fan) {
    const k2 = f + '|' + fan; if (k2 === key) return; key = k2;
    D.fill(0); YB.fill(IH - 1);
    const k = fan > 0 ? kEase(fan) : 0, R = k > 0 ? 12 + 106 * Math.pow(k, 0.7) : 0, MR = 30 + 190 * Math.pow(k, 0.8);
    for (let j = 0; j < NR; j++) {
      const z = j / (NR - 1), a = i0[j], b = i1[j]; let last = 0;
      for (let i = a; i <= b; i++) {
        const p = j * W + i, X = XX[p], q = Q[p] < 0 ? -Q[p] : Q[p]; let y = H0[p], r = CR[p], g = CG[p], bl = CB[p], bump = LAG[p] ? 0 : BUMP[p], water = 0, mud = 0, wy = 0;
        if (f > 0 && q < 1.5) {
          const u = X <= XS ? 0 : X >= XM ? 1 : (X - XS) / LEN, kc = carve(u, f);
          if (kc > 0) {
            const up = 1 - u, dp = dep(X), head = X < XS ? clamp01((X - XS + 8) / 8) : 1;
            if (q < 1) {
              const v = 1 - q, sh = lerp(Math.min(1, v * 2.4), Math.min(1, v * 1.25), up);          /* 上端 V 形、下端寬而淺 */
              y += dp * kc * head * sh; const wt = 1 - kc * sh * lerp(0.16, 0.44, up); r *= wt; g *= wt * 0.98; bl *= wt * 0.95;
              if (X < 440) { if (LAG[p]) bump = BUMP[p] * kc; else bump *= 1 - 0.8 * kc; } else bump *= 1 - kc * clamp01((X - 440) / 50);
              const w = wetAt(u, f); wy = land(X) + dp * kc - wd(X) * kc * w; if (w > 0 && head > 0.5) water = w;
              mud = clamp01(u * 1.35);
            } else { const wt = 1 - 0.22 * kc * (1.5 - q) * 2; r *= wt; g *= wt; bl *= wt; }
          }
        }
        if (bump > 0) { const s = Math.min(1, bump / 1.2), G = GA[p]; y -= bump; r += (G - r) * s; g += (G * 0.985 - g) * s; bl += (G * 0.93 - bl) * s; }
        if (X > XM - 14) {
          if (R > 0) {
            const rn = RN[p], yf = rn < R ? WY - 7 + 7 * Math.pow(rn / R, 2) : WY + 1.5 * Math.min(rn - R, 6) * (rn - R) / 6 + Math.max(0, rn - R - 6) * 1.1;
            if (yf < y) { y = yf; const s = 0.98 + (CR[p] / 206 - 1) * 0.6; r = 232 * s; g = 194 * s; bl = 134 * s; if (rn > R) { const q2 = Math.min(1, (rn - R) / 60); r -= 40 * q2; g -= 38 * q2; bl -= 30 * q2; } const br = BR[p] * clamp01((R - rn) / 10 + 0.5); if (br > 0) { r += (150 - r) * br * 0.75; g += (138 - g) * br * 0.75; bl += (112 - bl) * br * 0.75; y += 1.6 * br; } water = 0; }
            else if (y > WY + 8) { const s = clamp01(1.1 - RD[p] / MR) * k * 0.8; r += (112 - r) * s; g += (84 - g) * s; bl += (56 - bl) * s; }      /* 細泥：薄薄一層，鋪得比較遠 */
          }
        }
        let dx = i > a ? y - last : 0, dz = j > 0 ? pa[i] - y : 0; last = y; pa[i] = y;
        dx = dx > 5 ? 5 : dx < -5 ? -5 : dx; dz = dz > 5 ? 5 : dz < -5 ? -5 : dz;
        let l = 0.93 - dx * 0.13 - dz * 0.16 - 0.06 * (1 - z); l = l < 0.4 ? 0.4 : bump > 0 && l < 0.62 ? 0.62 : l > 1.22 ? 1.22 : l; r *= l; g *= l; bl *= l;
        if (water > 0 && y > wy) {                                                                     /* 河道裡的水：越往下越混濁 */
          const d = y - wy, o = (0.5 + 0.38 * Math.min(1, d / 7)) * water; r += (lerp(78, 158, mud) - r) * o; g += (lerp(172, 130, mud) - g) * o; bl += (lerp(222, 88, mud) - bl) * o; y = wy;
        }
        if (X > XM - 14 && y > WY) {                                                                  /* 水池 */
          const d = y - WY, tr0 = Math.exp(-d / 30), m = k > 0 ? clamp01(1.12 - RD[p] / MR) * k * 0.72 : 0, o = 0.24 + 0.76 * (1 - tr0);
          const br = lerp(38, 166, m), bg = lerp(126, 128, m), bb = lerp(184, 84, m), oo = Math.min(1, o + m * 0.3); r += (br - r) * oo; g += (bg - g) * oo; bl += (bb - bl) * oo; y = WY;
          if (d < 0.8) { const e = (1 - d / 0.8) * 0.45; r += (240 - r) * e; g += (250 - g) * e; bl += (250 - bl) * e; }
        }
        let ys = Math.round(y - z * DZ), e = YB[i]; if (j === 0) e = Math.min(IH - 1, ys + 2); if (ys < 0) ys = 0;
        if (ys < e) { for (let v = ys; v < e; v++) { const o = (v * W + i) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = bl; D[o + 3] = 255; } YB[i] = ys; }
      }
    }
    HG.putImageData(IMG, 0, 0);
  }

  /* ═══ 桌面、墊高的木塊、水桶、水槽後半（靜態） ═══ */
  const back = layer(960, 540, g => {
    g.fillStyle = grad(g, 0, 130, [[0, '#10271f'], [1, '#1e4135']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = grad(g, 122, 540, [[0, '#553c27'], [0.45, '#6d4e33'], [1, '#46311f']]); g.fillRect(0, 122, 960, 418); g.fillStyle = 'rgba(255,226,180,0.25)'; g.fillRect(0, 122, 960, 2);
    for (let i = 0; i < 120; i++) { const y = 128 + 412 * Math.pow(hash(i), 0.9), x = hash(i + 50) * 960, w = 90 + hash(i + 90) * 300; g.strokeStyle = `rgba(32,20,11,${0.1 + 0.14 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 5 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
    /* 水槽的影子：上端離桌面比較高 */
    g.fillStyle = 'rgba(18,11,6,0.42)'; poly(g, [[XA - 2, 476], [XB + 12, 476], [sx(XB, 1) + 12, 262], [sx(XA, 1), 262]]); g.fill();
    /* 墊高的木塊 */
    const wood = (x, y, w, h, d) => { g.fillStyle = grad(g, x, x + w, [[0, '#c4935a'], [1, '#a87843']], 1); g.fillRect(x, y, w, h); g.fillStyle = '#ddb27a'; poly(g, [[x, y], [x + w, y], [x + w + d * 0.3, y - d], [x + d * 0.3, y - d]]); g.fill(); g.strokeStyle = 'rgba(90,56,26,0.5)'; g.lineWidth = 1.4; for (let i = 1; i < 4; i++) line(g, [[x, y + h * i / 4 + 2 * hash(i)], [x + w, y + h * i / 4 - 2 * hash(i + 2)]]); g.strokeStyle = 'rgba(70,42,18,0.7)'; g.strokeRect(x, y, w, h); };
    g.fillStyle = 'rgba(18,11,6,0.5)'; g.fillRect(XA + 4, 470, 94, 10);
    wood(XA + 6, base(XA) + 6, 84, 472 - base(XA) - 6, 6);
    /* 放水桶的高木架 */
    g.fillStyle = 'rgba(18,11,6,0.5)'; g.beginPath(); g.ellipse(66, 404, 60, 12, 0, 0, TAU); g.fill();
    [[20, 0], [98, 0]].forEach(([x]) => { g.fillStyle = grad(g, x, x + 14, [[0, '#b98850'], [1, '#855c30']], 1); g.fillRect(x, 148, 14, 254); });
    g.fillStyle = '#96693a'; g.fillRect(34, 290, 64, 12); wood(10, 146, 112, 16, 18);
    /* 水槽：底板、後壁、側壁 */
    const F = (X, h, z) => P(X, base(X) - h, z);
    g.fillStyle = 'rgba(198,230,238,0.20)'; poly(g, [F(XA, 0, 0), F(XB, 0, 0), F(XB, 0, 1), F(XA, 0, 1)]); g.fill();
    g.fillStyle = 'rgba(190,228,238,0.20)'; poly(g, [F(XA, 0, 1), F(XB, 0, 1), F(XB, GH, 1), F(XA, GH, 1)]); g.fill();
    g.strokeStyle = 'rgba(222,244,250,0.8)'; g.lineWidth = 3; line(g, [F(XA, 0, 1), F(XA, GH, 1), F(XB, GH, 1), F(XB, 0, 1)]);
  });
  let WF;
  /* 前面：剖面的沙層、玻璃 */
  const front = layer(960, 540, g => {
    const Y0 = X => H0[Math.round(X)] || land(X), top = []; for (let X = XA; X <= XB; X += 2) top.push([X, Y0(Math.min(XB, Math.max(i0[0], X))) - 0.5]);
    g.save(); poly(g, [[XA, base(XA)], ...top, [XB, base(XB)]]); g.clip(); g.translate(0, 0); g.transform(1, 0.078, 0, 1, 0, -0.078 * 480); soil(g, XA, 433 - SAND - 4, XB - XA, SAND + 8, 1.7, 2600);
    g.restore();
    /* 前面的水 */
    const w = top.filter(p => p[1] > WY); WF = [[w[0][0], WY], [XB, WY], ...w.slice().reverse()]; g.fillStyle = grad(g, WY, 470, [[0, 'rgba(70,164,214,0.92)'], [1, 'rgba(22,92,150,0.94)']]); poly(g, [[w[0][0], WY], [XB, WY], ...w.slice().reverse()]); g.fill();
    g.strokeStyle = '#d8f4ff'; g.lineWidth = 2.5; line(g, [[w[0][0], WY], [XB, WY]]);
    g.strokeStyle = 'rgba(255,232,190,0.6)'; g.lineWidth = 1.6; line(g, top.filter(p => p[1] <= WY));
    const F = (X, h, z) => P(X, base(X) - h, z);
    [XA, XB].forEach(X => { g.fillStyle = 'rgba(200,234,244,0.13)'; poly(g, [F(X, 0, 0), F(X, GH, 0), F(X, GH, 1), F(X, 0, 1)]); g.fill(); g.strokeStyle = 'rgba(222,244,250,0.75)'; g.lineWidth = 3; line(g, [F(X, GH, 0), F(X, GH, 1)]); });
    g.fillStyle = 'rgba(214,240,248,0.09)'; poly(g, [F(XA, 0, 0), F(XB, 0, 0), F(XB, GH, 0), F(XA, GH, 0)]); g.fill();
    g.strokeStyle = 'rgba(230,248,253,0.92)'; g.lineWidth = 4.5; g.lineJoin = 'round'; poly(g, [F(XA, -2, 0), F(XB, -2, 0), F(XB, GH, 0), F(XA, GH, 0)]); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.10)'; [[590, 34], [640, 12]].forEach(([X, q]) => { poly(g, [F(X + 40, GH - 3, 0), F(X + 40 + q, GH - 3, 0), F(X + q, 2, 0), F(X, 2, 0)]); g.fill(); });
  });

  /* ═══ 水桶、開關、出水口 ═══ 水從出口水平流出，只往下掉（x 等速、y 加速），落在河道的起點 */
  const TAP = [146, 121], HIT = P(XS + 8, land(XS) + 13, 0.5), fall = s => [lerp(TAP[0], HIT[0], s), lerp(TAP[1], HIT[1], s * s)];
  const LAND = 0.4;                                                                       /* flow 到 0.4 水柱落到沙面；draw 裡的 f 從那時才開始算，溝頭不會比水先出現 */
  function stream(c, t, f) {
    const e = clamp01(f / LAND); if (e <= 0) return; const n = 22, a = [], b = [];
    for (let i = 0; i <= n; i++) { const s = e * i / n, [x, y] = fall(s), dx = HIT[0] - TAP[0], dy = 2 * s * (HIT[1] - TAP[1]), d = Math.hypot(dx, dy), w = lerp(5.2, 3.2, Math.sqrt(s)) + 0.35 * s * Math.sin(s * 26 - t * 17); a.push([x - dy / d * w, y + dx / d * w]); b.push([x + dy / d * w, y - dx / d * w]); }
    c.save(); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = grad(c, TAP[1], HIT[1], [[0, 'rgba(120,206,242,0.95)'], [1, 'rgba(150,218,246,0.88)']]); poly(c, [...a, ...b.reverse()]); c.fill(); b.reverse();
    c.strokeStyle = 'rgba(40,118,168,0.55)'; c.lineWidth = 1.2; line(c, a); c.strokeStyle = 'rgba(244,253,255,0.95)'; c.lineWidth = 1.8; line(c, b);
    for (let i = 0; i < 4; i++) { const s = (t * 1.9 + i / 4) % 1; if (s + 0.07 > e) continue; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.8; line(c, [fall(s), fall(s + 0.035), fall(s + 0.07)]); }
    if (e >= 1) {                                                                          /* 落點：漣漪和小水花 */
      for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3) % 1; c.strokeStyle = `rgba(240,252,255,${0.85 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(HIT[0], HIT[1], 4 + 13 * u, 2 + 5.5 * u, 0, 0, TAU); c.stroke(); }
      c.fillStyle = 'rgba(246,253,255,0.9)'; c.beginPath(); c.ellipse(HIT[0], HIT[1], 6, 2.8, 0, 0, TAU); c.fill();
      for (let i = 0; i < 8; i++) { const u = (t * 2.3 + hash(i + 71)) % 1, v = (hash(i + 81) - 0.5) * 30; c.globalAlpha = 1 - u * u; c.beginPath(); c.arc(HIT[0] + v * u, HIT[1] - (3 + 4 * hash(i + 91)) * 4 * u * (1 - u), 1.5, 0, TAU); c.fill(); }
    }
    c.restore();
  }
  function bucket(c, t, L) {
    const f = L.flow;
    const x = 66, y0 = 40, y1 = 138, [tx, ty] = TAP, h = 7.5;
    /* 桶身 */
    const body = [[x - 48, y0], [x + 48, y0], [x + 39, y1], [x - 39, y1]];
    c.fillStyle = grad(c, x - 48, x + 48, [[0, '#2a86a8'], [0.3, '#7fd0e6'], [0.6, '#4aa9c8'], [1, '#1f6582']], 1); poly(c, body); c.fill(); c.beginPath(); c.ellipse(x, y1, 39, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#1b566e'; c.beginPath(); c.ellipse(x, y0, 48, 15, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y0, 46, 13.5, 0, 0, TAU); c.clip(); c.fillStyle = '#7cd3f5'; c.beginPath(); c.ellipse(x, y0 + 5 + 8 * L.f, 44, 11, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#c9f0fa'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y0, 48, 15, 0, 0, TAU); c.stroke();
    /* 桶子下側的短出水口：水從管口流出 */
    const brass = [[0, '#f0d58a'], [0.4, '#c8a24a'], [1, '#7c5e22']]; c.strokeStyle = '#5f4718'; c.lineWidth = 1.5;
    c.fillStyle = grad(c, ty - h, ty + h, brass); c.fillRect(104, ty - h, tx - 104, h * 2); c.strokeRect(104, ty - h, tx - 104, h * 2);
    c.fillStyle = grad(c, ty - 12, ty + 12, brass); W5.rr(c, 101, ty - 12, 8, 24, 3); c.fill(); c.stroke(); W5.rr(c, 117, ty - 10, 16, 20, 4); c.fill(); c.stroke();
    c.fillStyle = '#e4c673'; c.beginPath(); c.ellipse(tx, ty, 3.4, h, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4a3614'; c.beginPath(); c.ellipse(tx + 0.4, ty, 2.2, h - 2, 0, 0, TAU); c.fill();
    stream(c, t, f);
    /* 開關把手：直立＝關，順著管子＝開 */
    c.save(); c.translate(125, ty - 11); c.rotate(Math.PI / 2 * clamp01(f / LAND * 1.4)); c.fillStyle = '#ef5b4a'; W5.rr(c, -4, -23, 8, 26, 3.5); c.fill(); c.strokeStyle = '#8e2a20'; c.lineWidth = 1.5; c.stroke(); c.restore();
    c.fillStyle = '#d9b864'; c.beginPath(); c.arc(125, ty - 11, 3.4, 0, TAU); c.fill();
    T(c, L_('水桶', 'Bucket'), x, 92, C.white, 26, 88);
  }

  /* ═══ 水流、被帶走的沙泥 ═══ */
  const uAt = q => (1 - Math.exp(-0.72 * q)) / 0.72, QM = -Math.log(1 - 0.72) / 0.72;       /* 上端快、下端慢 */
  function flow(c, t, L, f) {
    if (L.flow <= 0 || f <= 0) return; const at = (u, o) => { const X = XS + LEN * u; return P(X, surf(X, f), zc(X) + o * hw(X)); };
    c.save(); c.globalAlpha *= L.flow; c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {                                                       /* 水紋：越往下越短、越慢 */
      const q = (t * 0.42 + hash(i + 3)) % 1 * QM, u = uAt(q), u2 = uAt(q + 0.06); if (u2 > f || u2 > 1) continue;
      const o = (hash(i + 40) - 0.5) * lerp(0.36, 1.05, u); c.strokeStyle = `rgba(${u > 0.5 ? '250,232,204' : '240,252,255'},${0.85 * Math.min(1, q * 8)})`; c.lineWidth = 1.8; line(c, [at(u, o), at((u + u2) / 2, o), at(u2, o)]);
    }
    for (let i = 0; i < 70; i++) {                                                       /* 沙粒 */
      const q0 = hash(i + 200) * 0.9, q = q0 + (t * 0.3 + hash(i + 210)) % 1 * (QM - q0), u = uAt(q); if (u > f) continue;
      const [x, y] = at(u, (hash(i + 220) - 0.5) * lerp(0.4, 1.15, u)); c.fillStyle = hash(i) < 0.5 ? '#f3d79c' : '#6e4b2a'; c.beginPath(); c.arc(x, y, 1.3 + 0.9 * hash(i + 5), 0, TAU); c.fill();
    }
    if (f < 1) { const [x, y] = at(Math.max(0, f - 0.004), 0); c.fillStyle = 'rgba(245,252,255,0.85)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(x - 3 + 8 * hash(i), y + (hash(i + 9) - 0.5) * hw(XS + LEN * f) * DZ * 1.3, 3, 2, 0, 0, TAU); c.fill(); } }
    if (L.fan > 0) {                                                                      /* 進了水池：沙在扇形邊緣停下，細泥飄遠 */
      const k = kEase(L.fan), R = 12 + 106 * Math.pow(k, 0.7), M = P(XM, WY, zc(XM));
      for (let i = 0; i < 46; i++) {
        const mud = i % 2, p = (t * (mud ? 0.1 : 0.2) + hash(i + 320)) % 1, a = (hash(i + 330) - 0.5) * (mud ? 2.1 : 1.7), far = mud ? 40 + 165 * Math.pow(k, 0.8) * (0.55 + 0.45 * hash(i + 6)) : R * 0.95, r = far * (1 - Math.pow(1 - p, 1.6)), x = M[0] + Math.cos(a) * r, y = M[1] - Math.sin(a) * r * (mud ? 0.8 : 0.66);
        if (x > 886 || y < WY - DZ + 14 || y > WY - 12) continue; c.fillStyle = mud ? `rgba(116,82,48,${0.75 * Math.sin(Math.PI * p)})` : `rgba(255,232,178,${0.95 * Math.min(1, (1 - p) * 5, p * 8)})`; c.beginPath(); c.arc(x, y, mud ? 1.3 : 1.9, 0, TAU); c.fill();
      }
    }
    c.restore();
  }
  function ripples(c, t) {
    c.save(); poly(c, [P(752, WY, 0), P(XB - 3, WY, 0), P(XB - 3, WY, 1), P(752, WY, 1)]); c.clip(); c.lineCap = 'round';
    for (let i = 0; i < 15; i++) { const X = 756 + hash(i + 6) * 160, z = 0.05 + 0.9 * hash(i + 16), a = 0.22 + 0.2 * Math.sin(t * 1.2 + i * 1.7), [x, y] = P(X, WY, z), w = 9 + 13 * hash(i + 26); c.strokeStyle = `rgba(224,246,255,${a})`; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 3, x + w, y); c.stroke(); }
    c.restore();
  }

  /* ═══ 放大鏡 ═══ */
  const LR = 146, LS = LR * 2;
  /* 上端：橫切過溝的剖面 */
  const VL = [[84, 78], [96, 116], [109, 158], [122, 200], [135, 226]], VR = [[161, 226], [172, 198], [186, 154], [198, 114], [210, 78]], cut = VL.concat(VR);
  const lensUp = layer(LS, LS, g => {
    g.fillStyle = grad(g, 0, 90, [[0, '#17362c'], [1, '#2a5445']]); g.fillRect(0, 0, LS, LS);
    /* 往後延伸的沙面與溝壁 */
    g.fillStyle = grad(g, 42, 80, [[0, '#b18a58'], [1, '#d9b27a']]); g.fillRect(0, 44, LS, 40);
    for (let i = 0; i < 90; i++) { g.fillStyle = hash(i) < 0.5 ? 'rgba(96,66,38,0.45)' : 'rgba(246,222,176,0.6)'; g.fillRect(hash(i + 20) * LS, 45 + hash(i + 50) * 32, 3, 2); }
    for (let i = 0; i < 9; i++) rock(g, 12 + hash(i + 66) * 270, 52 + 18 * hash(i + 76), 5 + 4 * hash(i), i + 500);
    g.fillStyle = grad(g, 44, 226, [[0, '#8a6239'], [1, '#4a321d']]); poly(g, [[126, 44], [170, 44], [210, 78], ...VR.slice().reverse().slice(1), ...VL.slice().reverse()]); g.fill();
    g.fillStyle = 'rgba(28,17,9,0.42)'; poly(g, [[126, 44], [148, 150], [148, 226], [135, 226], [122, 200], [109, 158], [96, 116], [84, 78]]); g.fill();
    /* 切面 */
    g.save(); g.beginPath(); g.moveTo(0, 78); cut.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(LS, 78); g.lineTo(LS, LS); g.lineTo(0, LS); g.closePath(); g.clip(); soil(g, 0, 78, LS, LS - 78, 3.4, 1100); g.restore();
    g.strokeStyle = '#ffe6b4'; g.lineWidth = 3; line(g, [[0, 78], ...cut, [LS, 78]]);
  });
  function upLens(c, t) {
    lensUp(c);
    c.save(); poly(c, cut); c.clip(); c.fillStyle = grad(c, 172, 226, [[0, 'rgba(120,206,242,0.88)'], [1, 'rgba(58,140,190,0.92)']]); c.fillRect(80, 172, 140, 60); c.fillStyle = '#e6f8ff'; c.fillRect(80, 170.5, 140, 3.5);
    for (let i = 0; i < 9; i++) { const p = (t * 0.9 + hash(i)) % 1; c.fillStyle = `rgba(250,222,166,${Math.sin(Math.PI * p)})`; c.beginPath(); c.arc(124 + 48 * hash(i + 4), 178 + 22 * p, 1 + 2.2 * p, 0, TAU); c.fill(); }
    c.restore();
    [[141, 215, 11], [157, 214, 11], [148, 199, 12]].forEach(([x, y, r], i) => rock(c, x, y, r, i + 612, ['#b4b2aa', '#9c9a94', '#c0b8a6'][i]));
    W5.arrow(c, 148, 92, 148, 156, C.yellow, 7, 22);
  }
  /* 下端：順著水流的剖面 */
  const sandTop = x => x < 96 ? 116 + 0.05 * x : 121 + 128 * Math.pow(sm(96, 222, x), 1.05), floor = x => 150 + 84 * sm(0, 170, x) + 0.05 * Math.max(0, x - 170), mudTop = x => floor(x) - 17 * sm(150, 200, x) + 9 * sm(215, LS, x);
  const lensDown = layer(LS, LS, g => {
    const X = []; for (let x = 0; x <= LS; x += 3) X.push(x); X.push(LS);
    g.fillStyle = grad(g, 0, 90, [[0, '#17362c'], [1, '#2a5445']]); g.fillRect(0, 0, LS, LS);
    g.fillStyle = grad(g, 104, 250, [[0, '#8fb0a8'], [0.4, '#5f94a4'], [1, '#2f6f96']]); g.fillRect(0, 106, LS, LS);
    g.fillStyle = grad(g, 60, 250, [[0, 'rgba(172,130,82,0.75)'], [1, 'rgba(172,130,82,0.22)']], 1); g.fillRect(0, 106, LS, LS);
    g.fillStyle = grad(g, 116, 230, [[0, '#f0d298'], [1, '#d2a866']]); poly(g, [...X.map(x => [x, Math.min(sandTop(x), floor(x))]), ...X.slice().reverse().map(x => [x, floor(x)])]); g.fill(); g.save(); g.clip();
    g.strokeStyle = 'rgba(140,98,52,0.5)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); for (let x = 0; x <= 230; x += 4) { const y = sandTop(x + 14 + i * 17); x ? g.lineTo(x, y + 3) : g.moveTo(x, y + 3); } g.stroke(); }
    for (let i = 0; i < 520; i++) { g.fillStyle = hash(i) < 0.5 ? 'rgba(130,90,48,0.55)' : 'rgba(255,240,205,0.75)'; g.beginPath(); g.arc(hash(i + 30) * 230, 112 + hash(i + 60) * 125, 1.3 + 1.1 * hash(i + 2), 0, TAU); g.fill(); } g.restore();
    g.fillStyle = '#6f4e30'; poly(g, [...X.filter(x => x >= 147).map(x => [x, mudTop(x)]), ...X.filter(x => x >= 147).reverse().map(x => [x, floor(x) + 1])]); g.fill();
    g.save(); poly(g, [...X.map(x => [x, floor(x)]), [LS, LS], [0, LS]]); g.clip(); soil(g, 0, 150, LS, LS - 150, 3, 800); g.fillStyle = 'rgba(60,38,20,0.32)'; g.fillRect(0, 140, LS, LS); g.restore();
    g.strokeStyle = '#fff0cc'; g.lineWidth = 3; line(g, X.filter(x => sandTop(x) < mudTop(x)).map(x => [x, sandTop(x)])); g.fillStyle = '#e6f8ff'; g.fillRect(0, 104, LS, 3.5);
  });
  function downLens(c, t) {
    lensDown(c);
    for (let i = 0; i < 26; i++) {                                                       /* 沙：一離開出口就沉下去 */
      const p = (t * 0.32 + hash(i + 70)) % 1, x1 = 96 + 92 * hash(i + 72), x = lerp(0, x1, Math.min(1, p * 1.5)), y1 = sandTop(x1) - 3, y = p < 0.42 ? Math.min(111 + 3 * hash(i), sandTop(x) - 3) : Math.min(lerp(112, y1, ease((p - 0.42) / 0.5)), sandTop(x) - 3);
      c.fillStyle = `rgba(255,226,160,${Math.min(1, p * 10, (1 - p) * 10)})`; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); c.strokeStyle = 'rgba(110,72,34,0.6)'; c.lineWidth = 0.8; c.stroke();
    }
    for (let i = 0; i < 34; i++) {                                                       /* 細泥：飄得遠，慢慢沉 */
      const p = (t * 0.13 + hash(i + 170)) % 1, x = 90 + p * (120 + 90 * hash(i + 171)), y = Math.min(114 + 30 * hash(i + 172) + 84 * p * p * (0.6 + 0.5 * hash(i + 173)), Math.min(sandTop(x), mudTop(x)) - 2);
      c.fillStyle = `rgba(78,50,26,${0.9 * Math.min(1, p * 6, (1 - p) * 8)})`; c.beginPath(); c.arc(x, y, 1.5, 0, TAU); c.fill();
    }
    W5.arrow(c, 20, 88, 86, 88, CYAN, 6, 18);
    const z = (s, x, y) => { c.font = W5.font(26); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(56,34,16,0.92)'; c.strokeText(s, x, y); c.fillStyle = C.white; c.fillText(s, x, y); };
    z(L_('沙', 'Sand'), 84, 156); c.strokeStyle = C.white; c.lineWidth = 2.5; line(c, [[236, 200], [230, 228]]); z(L_('泥', 'Mud'), 236, 184);
  }
  function lens(c, k, ox, oy, tx, ty, paint) {
    const a = Math.atan2(ty - oy, tx - ox), d = Math.hypot(tx - ox, ty - oy); c.save(); c.globalAlpha *= k;
    if (d > LR) { const b = Math.acos(clamp01((LR - 16) / d)); c.fillStyle = 'rgba(255,240,190,0.20)'; poly(c, [[ox + LR * Math.cos(a - b), oy + LR * Math.sin(a - b)], [tx + 16 * Math.cos(a - b), ty + 16 * Math.sin(a - b)], [tx + 16 * Math.cos(a + b), ty + 16 * Math.sin(a + b)], [ox + LR * Math.cos(a + b), oy + LR * Math.sin(a + b)]]); c.fill(); }
    c.strokeStyle = C.yellow; c.lineWidth = 3.5; c.beginPath(); c.arc(tx, ty, 17, 0, TAU); c.stroke();
    c.save(); c.beginPath(); c.arc(ox, oy, LR, 0, TAU); c.clip(); c.translate(ox - LR, oy - LR); paint(); c.restore();
    c.strokeStyle = '#2c3b36'; c.lineWidth = 10; c.beginPath(); c.arc(ox, oy, LR, 0, TAU); c.stroke(); c.strokeStyle = C.white; c.lineWidth = 5; c.stroke(); c.restore();
  }

  /* ═══ 組合 ═══ */
  function draw(c, t, dt, L) {
    const n = L.cur && L.cur.n, want = n === 'up' || n === 'down';
    L.loupe = clamp01(L.loupe + (want ? 2.5 : -2.5) * dt);
    const lk = L.loupe > 0 && L.lk, free = 1 - clamp01(L.loupe * 1.6), f = clamp01((L.f - 0.044) / 0.956);
    c.save(); back(c); field(f, L.fan); c.drawImage(HC, 0, 0); ripples(c, t); flow(c, t, L, f); front(c);
    if (L.fan > 0) { c.fillStyle = grad(c, 700, 934, [[0, `rgba(166,124,78,${0.42 * kEase(L.fan)})`], [1, `rgba(166,124,78,${0.1 * kEase(L.fan)})`]], 1); poly(c, WF); c.fill(); }
    bucket(c, t, L);
    /* 位置的名稱（水槽前面的桌面） */
    T(c, L_('上端（墊高）', 'Top end (raised)'), 226, 506, C.white, 28, 220);
    T(c, L_('水往低處流 →', 'Water runs downhill →'), 494, 506, '#dfeee8', 26, 290);
    T(c, L_('下端：一灘水（像海或湖）', 'Bottom: like a sea or lake'), 794, 506, CYAN, 28, 306);
    fade(c, 1 - f * 8, () => { pill(c, L_('沙層：礫石、粗沙、細沙、泥，混合均勻', 'Gravel, coarse & fine sand, mud: evenly mixed'), 410, 390, C.white, 26, 540); });
    /* 流速：上端快、下端慢 */
    if (L.flow > 0 && f > 0.3) fade(c, free * L.flow, () => {
      [[262, 118, 0, L_('流速快', 'Fast')], [508, 74, 0.52, L_('變慢', 'Slower')], [802, 36, 0.93, L_('很慢', 'Slow')]].forEach(([X, w, u, s], i) => fade(c, (f - Math.max(0.3, u)) * 30, () => {
        const y = [122, 142, 164][i]; W5.arrow(c, X - w / 2, y, X + w / 2, y + w * 0.07, CYAN, 8, 21); T(c, s, X, y - 28, CYAN, 30, 200); }));
    });
    /* 看到的作用：跟觀察紀錄同時出現 */
    fade(c, free, () => {
      if (L.seen.cut) pill(c, L_('侵蝕', 'Erosion'), 262, 284, C.yellow, 30, 200);
      if (L.seen.carry) pill(c, L_('搬運', 'Transport'), 508, 306, C.yellow, 30, 200);
      if (L.fan > 0.3) pill(c, L.seen.fan ? L_('沉積：扇形堆積', 'Deposition: a fan') : L_('扇形堆積', 'Fan deposit'), 792, 334, C.yellow, 30, 270);
    });
    if (lk === 'up') {
      const X = 262, q = P(X, surf(X, f), zc(X)); lens(c, L.loupe, 778, 192, q[0], q[1], () => upLens(c, t));
      fade(c, L.loupe * 2 - 1, () => {
        T(c, L_('剖面：又窄又深', 'Cross-section: narrow, deep'), 378, 34, C.white, 34, 480); T(c, L_('向下侵蝕', 'Cutting down'), 378, 76, C.yellow, 30, 420);
        c.strokeStyle = C.yellow; c.lineWidth = 3; line(c, [[604, 330], [774, 268]]); W5.ball(c, 774, 265, 5, C.yellow);
        pill(c, L_('有稜角的大礫石留在溝底', 'Big angular gravel stays on the floor'), 420, 330, C.yellow, 28, 420);
      });
    }
    if (lk === 'down') {
      const q = P(XM + 30, WY, zc(XM)); lens(c, L.loupe, 306, 196, q[0], q[1], () => downLens(c, t));
      fade(c, L.loupe * 2 - 1, () => { T(c, L_('沙先沉積、堆得厚', 'Sand settles first, thick'), 690, 36, C.yellow, 32, 460); T(c, L_('細泥飄得比較遠', 'Fine mud drifts further'), 690, 84, C.white, 30, 460); });
    }
    c.restore();
  }
  field(0, 0);
  const cfg = LABS.st.cfg; cfg.draw = draw;
  cfg.flow[1].zone = { x: 10, y: 14, w: 150, h: 138 };     /* 水桶、開關、出水口 */
  cfg.flow[2].zone = { x: 200, y: 176, w: 126, h: 80 };    /* 上端的溝 */
  cfg.flow[3].zone = { x: 680, y: 168, w: 168, h: 138 };   /* 出口的扇形堆積 */
})();
