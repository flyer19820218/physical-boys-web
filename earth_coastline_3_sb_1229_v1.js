/* earth_coastline_3｜sbDraw：泥沙收支，海岸線往哪裡移？（只重畫；模型、按鈕、快轉推進沿用頁面的 SB／SBS／sbCoast／sbTick）
   左：從海上空中斜看臺灣西南部式的沙岸——山區水庫 → 河 → 平原（稻田、魚塭、村子、木麻黃防風林）→ 沙灘 → 海
       地面座標就是模型座標 (x, m)：m 往海變大，海岸線＝sbCoast(x)，用同一個鏡頭投影，所以前進、後退的位置和模型一致
   右：海岸線位置—時間（同 SBS.hist；一條橫格線＝1 格＝10）
   掛載：放在頁面主程式之後即可（v5Loop 每格都重新讀全域 sbDraw）。不依賴 W5。畫布 960×460。 */
(function () {
  'use strict';
  if (typeof SB === 'undefined' || typeof SBS === 'undefined') return;
  const W = 614, H = 460, TAU = Math.PI * 2, L = (zh, en) => tr(zh, en);
  const COL = { bg: '#0d201a', white: '#f6f3ea', yellow: '#ffe066', cyan: '#8fe3ff', coral: '#ff8040', sand: '#ffcf8a', pink: '#ff9fc4' };
  const hash = labH, cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8, a = RT[r | p], d = RT[s | p], u = a + (RT[r | q] - a) * f; return u + (d + (RT[s | q] - d) * f - u) * g; };
  const fbm = (x, y, o) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y); t += a; x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s / t; };
  let F1 = 0, FI = 0, FX = 0, FY = 0;
  const vor = (x, y) => { const ci = Math.floor(x), cj = Math.floor(y); F1 = 9;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const k = ((j & 255) << 8) | (i & 255), dx = x - i - 0.1 - 0.8 * RT[k], dy = y - j - 0.1 - 0.8 * RT[(k + 7717) & 65535], d = dx * dx + dy * dy; if (d < F1) { F1 = d; FI = RT[(k + 991) & 65535]; FX = dx; FY = dy; } } };

  /* ═══ 鏡頭：在海上 230 高，水平看向陸地 ═══ */
  const HZ = 62, F = 396, CX = 305, CH = 230, Z0 = 646, Y0 = SB.Y0, RX = SB.RX;
  const P = (x, m, y) => { const z = Z0 - m, k = F / z; return [CX + (x - CX) * k, HZ + (CH - (y || 0)) * k, k]; };
  const wig = x => 7 * (n2(x / 70 + 3, 5) - 0.5) + 3 * (n2(x / 19, 9) - 0.5);          /* 海岸線天然的小彎曲（前後都一樣） */
  const coast = x => sbCoast(x) + wig(x);
  const DM = -180, RESY = 44;                                                           /* 水壩位置、水庫水面高 */
  const rx = m => RX + 14 * Math.sin(m / 40) - 205 * sm(0, 180, -m) - (m < DM ? 0.24 * (DM - m) : 0);
  const rw = m => 11 + 5 * sm(60, 240, m);

  /* ═══ 地形高度（平原＝0，水壩兩側和後面是山） ═══ */
  function hgt(x, m) {
    if (m > -70) return 0;
    const dx = Math.abs(x - rx(m)), up = sm(70, 620, -m), nz = fbm(x / 210 + 5, m / 210, 5), rg = 1 - Math.abs(2 * n2(x / 260 + 40, m / 330) - 1);
    let h = up * (120 + 250 * nz + 150 * rg * rg) * sm(20, 230, dx);
    h += 175 * Math.exp(-(((m - DM + 45) / 85) ** 2)) * sm(84, 215, dx) * (0.75 + 0.5 * nz);
    const b = Math.hypot(dx / 185, (m - DM + 250) / 265) + 0.5 * (nz - 0.5);            /* 水庫的盆地 */
    if (m < DM) h = lerp(18, Math.max(h, 66), sm(0.78, 1.12, b));
    return h;
  }
  /* ═══ 平原的顏色 ═══ */
  const O = [0, 0, 0], set = (r, g, b) => { O[0] = r; O[1] = g; O[2] = b; };
  const mix = (r, g, b, k) => { O[0] += (r - O[0]) * k; O[1] += (g - O[1]) * k; O[2] += (b - O[2]) * k; };
  const ROAD = [128, 137];
  function plain(x, m) {
    const g = fbm(x / 34, m / 34, 4), f = n2(x * 0.9, m * 0.9), k = 0.86 + 0.28 * f, dry = sm(150, 235, m);
    set(lerp(98, 150, g) * k, lerp(142, 172, g) * k, lerp(62, 84, g) * k); mix(168 * k, 164 * k, 100 * k, dry * 0.55);
    const dx = x - rx(m), ad = Math.abs(dx);
    if (ad > 44 && m < 118 && m > -120) {                                                /* 稻田 */
      const u = (x + 0.18 * m) / 52, v = (m - 0.10 * x) / 27, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, h = RT[((j & 255) << 8) | (i & 255)], e = Math.min(fu * 52, (1 - fu) * 52, fv * 27, (1 - fv) * 27);
      if (e > 1.7) { const row = 0.93 + 0.10 * Math.sin((x + 0.18 * m) * 1.5); h < 0.18 ? set(178 * k * row, 164 * k * row, 92 * k) : h < 0.32 ? set(120 * k, 150 * k, 128 * k) : set(lerp(84, 128, h) * k * row, lerp(146, 178, h) * k * row, lerp(58, 74, h) * k * row); }
      else mix(142, 138, 92, 0.7);
    }
    if (dx > 58 && m > 28 && m < 196 && !(m > ROAD[0] - 6 && m < ROAD[1] + 6)) {          /* 魚塭 */
      const mm = m < ROAD[0] ? m - 28 : m - ROAD[1] - 6, v = mm / (m < ROAD[0] ? 31.3 : 26.5), j = Math.floor(v), u = (x - RX - 62 + 3 * j) / 62, i = Math.floor(u), fu = (u - i) * 62, fv = (v - j) * 27, e = Math.min(fu, 62 - fu, fv, 27 - fv), h = RT[(((j + (m < ROAD[0] ? 0 : 9)) & 255) << 8) | (i & 255)];
      if (i >= 0) { if (e < 3.2) { set(172 * k, 160 * k, 122 * k); if (e < 1.2) mix(120, 140, 80, 0.6); }
        else { const s = 0.94 + 0.12 * n2(x * 0.5, m * 1.6); set(lerp(74, 104, h) * s, lerp(136, 158, h) * s, lerp(140, 158, h) * s); if (fv < 8) mix(178, 214, 222, 0.30); if (e < 5) mix(48, 84, 78, 0.55);
          const q = Math.hypot(fu - 31, (fv - 14) * 1.4); if (q < 5.5 && n2(x * 1.7, m * 2.1) > 0.35) mix(244, 250, 250, 0.85); } }
    }
    const vl = sm(16, 0, Math.max(Math.abs(x - 118) - 118, Math.abs(m - 84) - 32)); if (vl > 0) mix(176 * k, 170 * k, 146 * k, vl * 0.72);     /* 村子的水泥地 */
    if (m > ROAD[0] && m < ROAD[1]) { set(122 * (0.95 + 0.1 * f), 126, 126); if (Math.abs(m - 132.5) < 0.6 && ((x / 9) & 1)) set(236, 232, 210); if (m < ROAD[0] + 1 || m > ROAD[1] - 1) mix(206, 204, 190, 0.7); }
    const w = rw(m), on = m > ROAD[0] && m < ROAD[1];
    if (ad < w + 9 && !on) {                                                              /* 河和河灘 */
      if (ad > w) mix(196 * k, 176 * k, 128 * k, sm(w + 9, w + 5, ad)); else riv(x, m, ad, w);
      if (ad < w && m >= ROAD[1] && m < ROAD[1] + 5) mix(26, 58, 72, 0.6);
    } else if (ad < w + 9 && on) mix(214, 212, 200, 0.55);
  }
  function riv(x, m, ad, w) { const s = 0.94 + 0.14 * n2(x * 0.45, m * 0.13), e = sm(w - 5, w, ad); set(lerp(82, 134, e) * s, lerp(144, 158, e) * s, lerp(166, 146, e) * s); }

  /* ═══ 不會動的底圖：天空、山、水庫、平原（每一直行由近往遠掃，越過前面的才看得到） ═══ */
  const N = W * H, YD = 214, D0 = YD * W, img = new ImageData(W, H), px = new Uint32Array(img.data.buffer), buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bg = buf.getContext('2d');
  const A = new Float32Array(N - D0), G = new Float32Array(N - D0), XX = new Float32Array(N - D0), RD = new Float32Array(N - D0), NN = new Float32Array(N - D0), LC = new Uint8Array((N - D0) * 3), SP = new Float32Array(N - D0);
  const MM = new Float32Array(H), pack = (r, g, b) => (255 << 24 | (b > 255 ? 255 : b < 0 ? 0 : b) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r)) >>> 0;
  function forest(x, m, z) {                                                               /* 山上的樹林：一棵棵樹冠 */
    const e = 5, h = hgt(x, m), hx = (hgt(x + e, m) - h) / e, hm = (hgt(x, m + e) - h) / e, l = Math.hypot(hx, 1, hm), s = z > 1050 ? 10 : 8; vor(x / s, m / s);
    const dome = Math.max(0, 1 - F1 * 1.5), dif = Math.max(0, (0.62 * hx + 0.62 - 0.42 * hm) / l), li = (0.42 + 0.78 * dif) * (0.52 + 0.55 * dome - 0.45 * FX - 0.10 * FY), t = 0.45 * n2(x / 60, m / 60) + 0.55 * FI;
    set(lerp(62, 118, t) * li, lerp(116, 158, t) * li, lerp(54, 66, t) * li);
    if (l > 1.9 && n2(x / 14, m / 14) > 0.66) mix(150 * dif + 30, 134 * dif + 28, 104 * dif + 24, 0.7);
    if (Math.abs(h - RESY) < 7 && m < DM) mix(186, 164, 118, 0.8);
    return h;
  }
  function* build() {
    for (let y = 0; y < H; y++) MM[y] = y > HZ + 1 ? Z0 - F * CH / (y - HZ) : -1e5;
    for (let y = 0; y < 150; y++) for (let x = 0; x < W; x++) { const v = y / 90, cn = sm(0.52, 0.80, fbm(x / 120 + 3, y / 26 + 8, 5)) * 0.85; px[y * W + x] = pack(lerp(lerp(84, 196, v), 250, cn), lerp(lerp(158, 222, v), 251, cn), lerp(lerp(206, 232, v), 252, cn)); }
    for (let x = 0; x < W; x++) {
      if ((x & 7) === 7) yield;
      let top = YD + 4, m = MM[YD + 3], z = Z0 - m, py = top;
      while (z < 1720 && top > 0) {
        const wx = CX + (x + 0.5 - CX) * z / F; m = Z0 - z; let h = hgt(wx, m), wat = 0; if (m < DM - 4 && h < RESY) { h = RESY; wat = 1; }
        const sy = HZ + (CH - h) * F / z, yi = Math.max(0, Math.ceil(sy));
        if (yi < top) {
          if (wat) { const s = 0.92 + 0.16 * n2(wx / 9, m / 3); set(72 * s, 148 * s, 172 * s); mix(188, 220, 224, 0.42 * sm(-360, -680, m)); }
          else if (h > 0.6) { forest(wx, m, z); if (m > -150 && h < 22) { const r = O[0], g = O[1], b = O[2], k = sm(3, 22, h); plain(wx, m); mix(r, g, b, k); } }
          else plain(wx, m);
          const fog = sm(700, 1750, z) * 0.62; mix(176, 208, 218, fog); const c = pack(O[0], O[1], O[2]); for (let y = top - 1; y >= yi; y--) px[y * W + x] = c; top = yi;
        }
        z += Math.max(0.6, z * z / (F * CH) * (h > 0.6 ? 0.45 : 0.9));
      }
    }
    for (let y = YD; y < H; y++) {
      if ((y & 3) === 3) yield; const m = MM[y], z = Z0 - m;
      for (let x = 0; x < W; x++) { const i = y * W + x - D0, wx = CX + (x + 0.5 - CX) * z / F, gg = Math.exp(-(((wx - RX) / 170) ** 2)); XX[i] = wx; A[i] = m - Y0 - wig(wx); G[i] = 0.45 + 0.55 * gg; RD[i] = Math.abs(wx - rx(m)); NN[i] = fbm(wx / 13, m / 9, 3); SP[i] = n2(wx * 1.4, m * 1.4);
        if (m < 262) { plain(wx, m); LC[i * 3] = Math.min(255, O[0]); LC[i * 3 + 1] = Math.min(255, O[1]); LC[i * 3 + 2] = Math.min(255, O[2]); } else { const k = 0.85 + 0.3 * SP[i]; LC[i * 3] = 158 * k; LC[i * 3 + 1] = 166 * k; LC[i * 3 + 2] = 98 * k; } }
    }
    return true;
  }
  let job = null, ready = false;
  function finish() { if (ready) return; if (!job) job = build(); while (!job.next().done); ready = true; }
  (function idle() { if (ready) return; if (!job) job = build(); const t0 = performance.now(); while (performance.now() - t0 < 10) if (job.next().done) { ready = true; return; } setTimeout(idle, 4); })();

  /* ═══ 會動的部分：沙灘、海（每格逐像素） ═══ */
  const SEA = new Uint8Array(512 * 3); { const K = [[0, 176, 196, 172], [14, 120, 184, 178], [45, 66, 152, 172], [110, 38, 116, 156], [230, 26, 88, 132], [511, 22, 76, 118]]; for (let i = 0; i < 512; i++) { let j = 0; while (j < 4 && K[j + 1][0] < i) j++; const k = cl((i - K[j][0]) / (K[j + 1][0] - K[j][0])); for (let q = 0; q < 3; q++) SEA[i * 3 + q] = lerp(K[j][q + 1], K[j + 1][q + 1], k); } }
  const WV = new Float32Array(1024), WS = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const a = i / 1024 * TAU; WV[i] = Math.pow(0.5 + 0.5 * Math.cos(a), 5); } for (let i = 0; i < 1024; i++) WS[i] = (WV[(i + 26) & 1023] - WV[(i - 26) & 1023]) * 2.2;
  const EX = new Float32Array(512); for (let i = 0; i < 512; i++) EX[i] = Math.exp(-i / 100);
  function ground(t) {
    const D = SBS.D, R = SBS.R, S = SBS.S, back = D < 0, bw = back ? 34 - 15 * cl(-D / 100) : 34, amp = 0.55 + 0.30 * R, zone = 16 + 13 * R, mud = 0.30 + 0.22 * S, o1 = (t * 7) | 0, o2 = (t * 5) | 0, sw = 2.2 + 1.1 * R;
    for (let y = YD, i = 0; y < H; y++) { const m = MM[y], tr1 = ((((m * 2.6 + t * 9) | 0) & 255) << 8), tr2 = ((((m * 1.7 - t * 4) | 0) & 255) << 8);
      for (let x = 0; x < W; x++, i++) {
        const g = G[i], s = A[i] - D * g, nn = NN[i], X = XX[i]; let r, gg, b;
        if (s < -4) {                                                                       /* 陸地 */
          const e = back ? s + bw + (nn - 0.5) * 7 : A[i] + 34 - 0.30 * D * g + (nn - 0.5) * (14 + 0.12 * D), i3 = i * 3;
          if (e < 0) { r = LC[i3]; gg = LC[i3 + 1]; b = LC[i3 + 2]; if (back && D < -4 && e > -4) { r = r * 0.62; gg = gg * 0.52; b = b * 0.5; } }
          else { const k = 0.90 + 0.13 * nn + 0.07 * SP[i], wet = s > -13 ? (s + 13) / 9 : 0; r = 236 * k; gg = 212 * k; b = 160 * k; if (nn > 0.71 && s < -16) { r *= 0.90; gg *= 0.88; b *= 0.84; }
            if (e < 9) { const q = (1 - e / 9) * (nn > 0.45 ? 0.75 : 0.25); r += (150 - r) * q; gg += (160 - gg) * q; b += (92 - b) * q; }
            if (wet > 0) { const q = wet > 1 ? 1 : wet; r *= 1 - 0.24 * q; gg *= 1 - 0.22 * q; b *= 1 - 0.16 * q; } }
          const w = rw(m) * (1 + 0.9 * (s > -40 ? (s + 40) / 40 : 0) ** 2), rd = RD[i];
          if (rd < w + 3 && m > 140) { const q = rd < w ? 1 : (w + 3 - rd) / 3, d = rd > w - 5 ? 1 : 0, l = 0.93 + 0.14 * RT[((((m * 0.5 - t * 14) | 0) & 255) << 8) | ((X * 0.35 | 0) & 255)]; r += ((d ? 128 : 92) * l + mud * 40 - r) * q; gg += ((d ? 156 : 142) * l - gg) * q; b += ((d ? 150 : 154) * l - mud * 26 - b) * q; }
        } else {                                                                            /* 海 */
          const a = s < 0 ? 0 : s, si = (a > 510 ? 510 : a | 0) * 3, ph = ((a / 27 + t * 0.34 + (nn - 0.5) * 0.45 + 0.25 * RT[((X / 90 | 0) & 255)] * 0) * 1024 | 0) & 1023, near = 1 - (a > 170 ? 1 : a / 170) * 0.45, sl = WS[ph] * amp * near;
          const x1 = (X * 1.5 + o1) | 0, tx = RT[tr1 | (x1 & 255)] + RT[tr2 | (((X * 0.9 | 0) - o2) & 255)] - 1, li = 1 + 0.17 * sl + 0.05 * tx;
          r = SEA[si] * li; gg = SEA[si + 1] * li; b = SEA[si + 2] * li;
          let q = (X - RX - a * 0.42) / (38 + a * 0.50); q = q * q * 100; if (q < 511) { const u = EX[q | 0] * EX[a * 0.8 > 511 ? 511 : a * 0.8 | 0] * mud * 1.05; if (u > 0.01) { r += (186 - r) * u; gg += (158 - gg) * u; b += (112 - b) * u; } }     /* 河口的混水 */
          if (a < zone * 1.5) { const u = (1 - a / (zone * 1.5)) * (0.10 + 0.09 * R); r += (206 - r) * u; gg += (184 - gg) * u; b += (138 - b) * u; }                       /* 浪把沙攪起來 */
          let f = 0; if (a < zone) { const h = WV[ph]; f = h * (1.25 - 0.5 * a / zone) * (0.45 + 1.1 * nn); f = f > 0.42 ? (f - 0.42) * 2.6 : 0; if (f < 0.35) { const h2 = WV[(ph - 150) & 1023]; const g2 = h2 * (nn > 0.5 ? 0.55 : 0.12) * (SP[i] + 0.3); if (g2 > f) f = g2; } }
          else if (R > 1 && a < 210) { const h = WV[ph] * nn; if (h > 0.76 - 0.05 * R) f = (h - 0.76 + 0.05 * R) * 4; }
          const ed = sw + 2.2 * Math.sin(t * 2.1 + X * 0.045) - s; if (ed > 0 && s > -4) { const u = ed > 3 ? 1 : ed / 3; if (u * 0.9 > f) f = u * 0.9; }
          if (s < 0) { const u = -s / 4; if (f < 0.4) { r += (176 - r) * u; gg += (160 - gg) * u; b += (126 - b) * u; } }
          if (f > 0) { if (f > 0.95) f = 0.95; r += (248 - r) * f; gg += (252 - gg) * f; b += (250 - b) * f; }
        }
        px[D0 + i] = (255 << 24 | (b > 255 ? 255 : b) << 16 | (gg > 255 ? 255 : gg) << 8 | (r > 255 ? 255 : r)) >>> 0;
      } }
  }

  /* ═══ 立體小物：房舍、水壩、防風林 ═══ */
  const store = {}, layer = (k, w, h, f) => { if (store[k]) return store[k]; const m = store[k] = document.createElement('canvas'); m.width = w * 2; m.height = h * 2; const g = m.getContext('2d'); g.scale(2, 2); f(g); return m; };
  const poly = (g, pts, col, st) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = 0.8; g.stroke(); } };
  const sh = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * k))).join(',')})`; };
  function house(g, x, m, w, d, h, wall, roof, flat) {                                      /* m＝靠海那面牆 */
    const s = x + w / 2 < CX ? 1 : -1, xs = s > 0 ? x + w : x, q = (a, b, y) => P(a, b, y);
    poly(g, [q(x + w, m, 0), q(x + w + h * 0.7, m - 3, 0), q(x + w + h * 0.7, m - d, 0), q(x + w, m - d, 0)], 'rgba(30,48,40,0.30)');
    poly(g, [q(xs, m, 0), q(xs, m - d, 0), q(xs, m - d, h), q(xs, m, h)], sh(wall, s > 0 ? 0.66 : 0.9));
    poly(g, [q(x, m, 0), q(x + w, m, 0), q(x + w, m, h), q(x, m, h)], sh(wall, 0.96));
    const n = Math.max(2, Math.round(w / 11)), fl = Math.max(1, Math.round(h / 12)); for (let j = 0; j < fl; j++) for (let i = 0; i < n; i++) { const a = x + w * (i + 0.28) / n, b = x + w * (i + 0.74) / n, y0 = h * (j + 0.28) / fl, y1 = h * (j + 0.76) / fl, dr = !j && i === (n >> 1); poly(g, [q(a, m, dr ? 0 : y0), q(b, m, dr ? 0 : y0), q(b, m, y1), q(a, m, y1)], dr ? '#7a5238' : '#4f7486'); }
    if (flat) { poly(g, [q(x - 1, m + 1, h), q(x + w + 1, m + 1, h), q(x + w + 1, m - d, h), q(x - 1, m - d, h)], roof); poly(g, [q(x - 1, m + 1, h), q(x + w + 1, m + 1, h), q(x + w + 1, m + 1, h + 2.4), q(x - 1, m + 1, h + 2.4)], sh(wall, 1.12));
      const tx = x + w * 0.7, k = P(tx, m - d * 0.5, h); g.fillStyle = '#c9d2d4'; g.fillRect(k[0] - 2.6, k[1] - 7, 5.2, 7); g.fillStyle = '#eef3f3'; g.fillRect(k[0] - 2.6, k[1] - 7, 2, 7); }
    else { const r = h + d * 0.42, mm = m - d / 2; poly(g, [q(xs, m, h), q(xs, m - d, h), q(xs, mm, r)], sh(wall, s > 0 ? 0.7 : 0.94)); poly(g, [q(x - 2, m + 2, h - 1), q(x + w + 2, m + 2, h - 1), q(x + w + 2, mm, r), q(x - 2, mm, r)], roof);
      g.strokeStyle = 'rgba(80,30,20,0.35)'; g.lineWidth = 0.6; for (let i = 1; i < w / 3; i++) { const a = q(x + i * 3, m + 2, h - 1), b = q(x + i * 3, mm, r); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } const a = q(x - 2, mm, r), b = q(x + w + 2, mm, r); g.strokeStyle = sh('#e08a62', 1.1); g.lineWidth = 1.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  }
  const bush = (g, x, m, r) => { const p = P(x, m), k = p[2] * r; g.fillStyle = 'rgba(28,48,34,0.35)'; g.beginPath(); g.ellipse(p[0] + k * 0.5, p[1], k * 1.2, k * 0.4, 0, 0, TAU); g.fill(); for (let i = 0; i < 16; i++) { const a = hash(i + x) * TAU, d = hash(i + m) * k * 0.7, v = i / 16; g.fillStyle = `rgb(${50 + 62 * v | 0},${96 + 62 * v | 0},${46 + 22 * v | 0})`; g.beginPath(); g.arc(p[0] + Math.cos(a) * d - v * k * 0.2, p[1] - k * 0.85 + Math.sin(a) * d * 0.8 - v * k * 0.3, k * 0.45, 0, TAU); g.fill(); } };
  const HS = [[18, 66, 34, 20, 12, '#e6dcc4', '#b9553c', 0], [64, 64, 26, 20, 26, '#d9dfe0', '#aeb6b6', 1], [100, 66, 30, 18, 12, '#ead9bd', '#c0603f', 0], [142, 62, 28, 20, 34, '#e9d3bf', '#b9b2a4', 1], [182, 68, 32, 18, 12, '#e8e2d2', '#a94c38', 0], [-10, 104, 30, 22, 24, '#dfe4da', '#b3bab6', 1], [34, 110, 44, 20, 13, '#efe4cc', '#bb553a', 0], [92, 108, 28, 22, 36, '#dcdcd2', '#aab2b2', 1], [132, 111, 40, 20, 13, '#ecd9c0', '#c4633f', 0], [184, 106, 26, 20, 24, '#e2d6c8', '#b7b0a6', 1]];
  function village(g) { HS.forEach((h, i) => { if (i === 5) [[6, 82], [58, 84], [130, 84], [168, 86], [214, 80]].forEach(b => bush(g, b[0], b[1], 10)); house(g, ...h); }); [[24, 122, 8], [84, 121, 9], [124, 122, 8], [176, 122, 9], [222, 116, 10], [-24, 118, 10]].forEach(b => bush(g, ...b)); [[246, 60], [352, 20], [240, 6], [348, 84], [225, -40], [330, -60], [380, 4], [450, 6], [540, 8], [620, 4], [700, 8]].forEach(b => bush(g, b[0], b[1], 11)); }
  /* 水壩：壩頂高 54，洩水道三道 */
  const DX = rx(DM);
  function dam(g, S) {
    const q = (a, m, y) => P(DX + a, m, y), w = 112, T = 54, f = DM + 40;
    poly(g, [q(-w, DM, T), q(w, DM, T), q(w * 0.70, f, 0), q(-w * 0.70, f, 0)], '#b9bdb4'); g.save(); poly(g, [q(-w, DM, T), q(w, DM, T), q(w * 0.70, f, 0), q(-w * 0.70, f, 0)]); g.clip();
    for (let i = 0; i < 90; i++) { const a = hash(i + 5) * 240 - 120, y = hash(i + 95) * T, p = q(a, lerp(f, DM, y / T), y); g.fillStyle = hash(i + 7) > 0.5 ? 'rgba(90,96,90,0.16)' : 'rgba(240,240,228,0.18)'; g.fillRect(p[0], p[1], 2 + 3 * hash(i), 5 * hash(i + 60)); }
    g.strokeStyle = 'rgba(80,90,86,0.35)'; g.lineWidth = 0.7; for (let y = 13; y < T; y += 13) { const m = lerp(f, DM, y / T), a = q(-w, m, y), b = q(w, m, y); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.restore();
    poly(g, [q(-w, DM - 12, T), q(w, DM - 12, T), q(w, DM, T), q(-w, DM, T)], '#e6e6dc'); poly(g, [q(-w, DM, T), q(w, DM, T), q(w, DM, T - 6), q(-w, DM, T - 6)], '#8d948e');
    [-38, 0, 38].forEach(a => { poly(g, [q(a - 9, DM, T - 6), q(a + 9, DM, T - 6), q(a * 0.75 + 7, f, 0), q(a * 0.75 - 7, f, 0)], ['', '#9fc9cf', '#b5c2b0', '#cbb68c'][S]); poly(g, [q(a - 11, DM, T + 13), q(a + 11, DM, T + 13), q(a + 11, DM, T - 6), q(a - 11, DM, T - 6)], '#7f8a88'); poly(g, [q(a - 13, DM, T + 18), q(a + 13, DM, T + 18), q(a + 13, DM, T + 12), q(a - 13, DM, T + 12)], '#c9684a'); });
  }
  /* 水庫裡積的沙：河流帶到下游越少，表示留在水庫的越多 */
  function silt(g, S) {
    const k = [0, 1, 0.62, 0.28][S], c0 = DM - 14, ring = (sc, col) => { const p = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, n = 0.86 + 0.30 * n2(3 + 2.2 * Math.cos(a), 3 + 2.2 * Math.sin(a)), m = c0 - 150 * k * sc + Math.sin(a) * 145 * k * sc * n; p.push(P(rx(Math.min(m, DM)) + Math.cos(a) * (34 + 74 * k) * sc * n, m, RESY)); } poly(g, p, col); };
    ring(1.18, 'rgba(196,164,108,0.45)'); ring(1, '#c9a468'); ring(0.72, '#dcbd84');
    for (let i = 0; i < 70 * k; i++) { const a = hash(i + 4) * TAU, d = Math.sqrt(hash(i + 44)) * 0.8, m = c0 - 150 * k + Math.sin(a) * 140 * k * d, p = P(rx(m) + Math.cos(a) * (34 + 74 * k) * d, m, RESY); g.fillStyle = hash(i) > 0.5 ? '#a67f48' : '#efd6a4'; g.fillRect(p[0], p[1], 1.4, 1); }
  }
  /* 木麻黃：下垂的細枝 */
  function casu(g, sd) {
    g.strokeStyle = '#5d4a36'; g.lineCap = 'round'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(20, 58); g.quadraticCurveTo(19, 36, 21, 8); g.stroke();
    for (let i = 0; i < 230; i++) { const v = i / 230, y = 48 - 44 * hash(i + sd), w = 3 + 13 * Math.sin(Math.PI * cl((54 - y) / 56)) ** 0.8 * (0.7 + 0.5 * hash(Math.floor(y / 6) + sd)), x = 20 + (hash(i + sd + 9) * 2 - 1) * w, l = cl(0.5 - (x - 20) / 30 + (0.5 - y / 60) * 0.7) * (0.55 + 0.45 * v); g.strokeStyle = `rgb(${lerp(34, 134, l) | 0},${lerp(66, 164, l) | 0},${lerp(42, 88, l) | 0})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (x - 20) * 0.12, y + 2, x + (x - 20) * 0.2 + 1, y + 6); g.stroke(); }
  }
  const TREES = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 38; i++) { const x = -60 + i * 20 + r * 9 + 7 * hash(i + r * 40), m = 191 + r * 11 + 5 * hash(i + 70 + r * 40); if (Math.abs(x - rx(m)) > 36) TREES.push([x, m, 34 + 9 * hash(i + 17 + r * 40), i % 4]); }
  TREES.sort((a, b) => a[1] - b[1]);
  function trees(c, t) {
    for (const [x, m, h, v] of TREES) { const s = m - coast(x), p = P(x, m), k = p[2] * h / 56; if (s > 9) continue; const q = sm(-9, 3, s), a = q * 1.45 * (v & 1 ? 1 : -1) + 0.02 * Math.sin(t * 1.3 + x), al = 1 - sm(4, 9, s); const spr = layer('t' + v, 40, 62, g => casu(g, v * 31 + 2));     /* 海水淘空樹腳：傾斜、倒下、被帶走 */
      if (q < 0.4) { c.fillStyle = 'rgba(28,48,34,0.30)'; c.beginPath(); c.ellipse(p[0] + 8 * k, p[1], 15 * k, 4 * k, 0, 0, TAU); c.fill(); }
      c.save(); c.globalAlpha = al; c.translate(p[0], p[1]); c.rotate(a); c.drawImage(spr, -20 * k, -58 * k, 40 * k, 62 * k); c.restore(); }
  }

  /* ═══ 文字 ═══ */
  const FT = s => `bold ${s}px "Noto Sans TC", "JetBrains Mono"`, tw = (c, s, z) => { c.font = FT(z); return c.measureText(s).width; };
  const boxes = [];                                                                          /* 檢查用：這一格畫了哪些字 */
  function T(c, s, x, y, col, z, al) { c.font = FT(z); c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(13,32,26,0.9)'; c.lineWidth = z * 0.2; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); const w = c.measureText(s).width, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; boxes.push([s, x0, y - z / 2, x0 + w, y + z / 2]); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
  function pill(c, a, b, x, y, col, z) { const wa = tw(c, a, z), w = wa + tw(c, b, z + 4) + 28; c.fillStyle = 'rgba(13,32,26,0.80)'; e_rr(c, x, y - 21, w, 42, 12); c.fill(); T(c, a, x + 14, y, COL.white, z); T(c, b, x + 14 + wa, y, col, z + 4); return w; }
  function arrow(c, x0, y0, x1, y1, col, w) { const a = Math.atan2(y1 - y0, x1 - x0), h = w * 2.6, q = Math.cos(a), s = Math.sin(a), go = (g, k) => { c.strokeStyle = g; c.fillStyle = g; c.lineCap = 'round'; c.lineWidth = w + k; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - q * h, y1 - s * h); c.stroke(); c.beginPath(); c.moveTo(x1 + q * k, y1 + s * k); c.lineTo(x1 - q * (h + k / 2) - s * (h * 0.62 + k), y1 - s * (h + k / 2) + q * (h * 0.62 + k)); c.lineTo(x1 - q * (h + k / 2) + s * (h * 0.62 + k), y1 - s * (h + k / 2) - q * (h * 0.62 + k)); c.closePath(); c.fill(); }; go('rgba(13,32,26,0.8)', 4); go(col, 0); c.lineCap = 'butt'; }

  /* ═══ 泥沙 ═══ 兩邊的顆數都跟模型的「帶來」「帶走」成正比，而且用同一個比例 */
  const grain = (c, p, r, al, col) => { if (al <= 0.02) return; r *= p[2]; c.globalAlpha = al; c.fillStyle = 'rgba(70,40,16,0.75)'; c.beginPath(); c.arc(p[0], p[1], r + 0.9, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.globalAlpha = 1; };
  function sands(c, t) {
    const nS = SB.LV[SBS.S] * 12, nR = SB.LV[SBS.R] * 12, me = coast(RX) + 46;
    for (let i = 0; i < nS; i++) { const u = (t * 0.13 + hash(i + 3)) % 1, m = lerp(DM + 44, me, u), o = m - me + 46, sp = o > 0 ? (hash(i + 5) - 0.35) * o * 2.2 : 0, z = 646 - m; if (m > ROAD[0] - 1 && m < ROAD[1]) continue; grain(c, P(rx(m) + (hash(i + 4) - 0.5) * rw(m) * 1.4 + sp, m), Math.min(2.5, 1.5 * z / F), Math.min(1, u * 12, (1 - u) * 6), i % 3 ? '#ffb45e' : '#ffd99a'); }
    for (let i = 0; i < nR; i++) { const u = (t * 0.16 + hash(i + 30)) % 1, x0 = -20 + hash(i + 131) * 560, x = x0 + u * 130, off = 3 + (10 + 78 * hash(i + 77)) * u; grain(c, P(x, coast(x) + off), 2.3, Math.min(1, u * 9, (1 - u) * 4), i % 3 ? '#ffe2a6' : '#ffc67a'); }
  }

  /* ═══ 右側圖表 ═══ */
  function chart(c) {
    const X = W, g = { x: 722, y: 92, w: 212, h: 300 }, V = 150, gx = v => g.x + v / SB.T * g.w, gy = v => g.y + g.h / 2 - v / V * (g.h / 2), my = gy(0);
    c.fillStyle = COL.bg; c.fillRect(X, 0, 960 - X, H); c.fillStyle = 'rgba(246,243,234,0.35)'; c.fillRect(X, 0, 2, H);
    T(c, L('海岸線的位置', 'Coastline position'), 787, 30, COL.white, 26, 'center'); T(c, L(`第 ${Math.floor(SBS.t + 1e-6)} 年`, `Year ${Math.floor(SBS.t + 1e-6)}`), 787, 66, COL.yellow, 28, 'center');
    c.fillStyle = 'rgba(255,207,138,0.15)'; c.fillRect(g.x, g.y, g.w, g.h / 2); c.fillStyle = 'rgba(77,210,255,0.15)'; c.fillRect(g.x, my, g.w, g.h / 2);
    c.lineWidth = 1; c.strokeStyle = 'rgba(246,243,234,0.13)'; c.beginPath(); for (let v = -V; v <= V; v += 10) { c.moveTo(g.x, gy(v)); c.lineTo(g.x + g.w, gy(v)); } for (let v = 10; v <= 30; v += 10) { c.moveTo(gx(v), g.y); c.lineTo(gx(v), g.y + g.h); } c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.42)'; c.lineWidth = 1.2; c.beginPath(); [100, -100].forEach(v => { c.moveTo(g.x, gy(v)); c.lineTo(g.x + g.w, gy(v)); }); c.stroke();
    T(c, L('10 格', '10 squares'), g.x + 8, gy(100), 'rgba(246,243,234,0.8)', 22); T(c, L('10 格', '10 squares'), g.x + 8, gy(-100), 'rgba(246,243,234,0.8)', 22);
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x, g.y + g.h); c.lineTo(g.x + g.w, g.y + g.h); c.stroke(); e_dash(c, g.x, my, g.x + g.w, my, COL.pink, 2.5, [8, 6]);
    T(c, L('往海', 'To sea'), g.x - 10, g.y + 24, COL.sand, L(24, 22), 'right'); T(c, L('原本', 'Start'), g.x - 10, my, COL.pink, L(24, 22), 'right'); T(c, L('往陸', 'To land'), g.x - 10, g.y + g.h - 24, COL.cyan, L(24, 22), 'right');
    [0, 10, 20, 30].forEach(v => T(c, String(v), gx(v), g.y + g.h + 18, COL.white, 22, 'center')); T(c, L('時間（年）', 'Time (years)'), g.x + g.w / 2, 443, COL.white, 22, 'center');
    const h = SBS.hist, e = h[h.length - 1], x1 = gx(e[0]), y1 = gy(e[1]);
    if (h.length > 1) { c.beginPath(); h.forEach(([a, d], i) => (i ? c.lineTo(gx(a), gy(d)) : c.moveTo(gx(a), gy(d)))); c.lineTo(x1, my); c.lineTo(g.x, my); c.closePath(); c.fillStyle = e[1] > 0 ? 'rgba(255,207,138,0.35)' : 'rgba(77,210,255,0.32)'; c.fill(); }
    c.strokeStyle = COL.yellow; c.lineWidth = 4.5; c.lineJoin = 'round'; c.beginPath(); h.forEach(([a, d], i) => (i ? c.lineTo(gx(a), gy(d)) : c.moveTo(gx(a), gy(d)))); c.stroke();
    c.fillStyle = COL.bg; c.beginPath(); c.arc(x1, y1, 9, 0, TAU); c.fill(); c.fillStyle = COL.yellow; c.beginPath(); c.arc(x1, y1, 6.5, 0, TAU); c.fill();
  }

  /* ═══ 主畫面 ═══ */
  function draw(c, t, dt) {
    sbTick(dt); finish(); boxes.length = 0; const S = SBS.S, R = SBS.R, D = SBS.D;
    ground(t); bg.putImageData(img, 0, 0);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.drawImage(buf, 0, 0);
    c.drawImage(layer('up' + S, W, 200, g => { silt(g, S); dam(g, S); }), 0, 0, W, 200); c.drawImage(layer('vil', W, 260, village), 0, 0, W, 260);
    /* 壩面流下來的水 */
    c.lineWidth = 1; for (let i = 0; i < 18; i++) { const u = (t * 0.7 + hash(i)) % 1, a = [-38, 0, 38][i % 3], q = v => P(DX + a * (1 - 0.25 * v) + (hash(i + 8) - 0.5) * 10, lerp(DM, DM + 40, v), 50 * (1 - v)), p0 = q(u), p1 = q(Math.min(1, u + 0.16)); c.strokeStyle = 'rgba(250,253,252,0.8)'; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); }
    trees(c, t); sands(c, t);
    /* 原本的海岸線 */
    [['rgba(60,16,36,0.55)', 6], [COL.pink, 3]].forEach(([k, w]) => { c.strokeStyle = k; c.lineWidth = w; c.setLineDash([12, 8]); c.beginPath(); for (let x = -4; x <= 616; x += 8) { const p = P(x, Y0 + wig(x)); x < 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); } c.stroke(); c.setLineDash([]); });
    /* 海岸線移動的方向與距離 */
    const ax = 214, a = P(ax, Y0 + wig(ax)), b = [a[0], P(ax, coast(ax))[1]]; for (let i = 0; i < 4; i++) b[1] = P(0, coast(CX + (a[0] - CX) * (CH / (b[1] - HZ))))[1]; if (Math.abs(b[1] - a[1]) > 16) { arrow(c, a[0], a[1], b[0], b[1], COL.yellow, 6); }
    const mv = sm(24, 34, Math.abs(D)); if (mv > 0) { c.globalAlpha = mv; if (D > 0) T(c, L('陸地往海長', 'Land grows'), a[0] - 20, a[1] + 26, COL.yellow, 26, 'right'); else T(c, L('海岸線後退', 'Sea moves in'), a[0] - 20, a[1] + 26, COL.yellow, 26, 'right'); c.globalAlpha = 1; }
    T(c, L('原本的海岸線', 'Original coastline'), 604, 312, COL.pink, L(24, 22), 'right');
    /* 沿岸流：粗細跟「帶走」成正比 */
    const cy = 396; arrow(c, 450, cy, 450 + 36 + 34 * R, cy, COL.cyan, 4 + 3 * R); T(c, L('沿岸流', 'Longshore drift'), 604, cy + 38, COL.cyan, 22, 'right');
    T(c, L('水庫攔沙：', 'Trapped by dam: ') + [0, L('多', 'lots'), L('中', 'medium'), L('少', 'little')][S], 14, 24, COL.white, L(24, 22));
    pill(c, L('河流帶來：', 'River brings: '), [0, L('少', 'little'), L('中', 'medium'), L('多', 'lots')][S], Math.min(330, 562 - tw(c, L('河流帶來：中', 'River brings: medium'), 26)), 172, COL.sand, 24);
    pill(c, L('海浪、海流帶走：', 'Waves take: '), [0, L('弱', 'weak'), L('中', 'medium'), L('強', 'strong')][R], 12, 434, COL.cyan, 24);
    c.restore(); chart(c);
  }
  draw.boxes = boxes; draw.ready = () => ready;
  window.sbDraw = draw;
})();
