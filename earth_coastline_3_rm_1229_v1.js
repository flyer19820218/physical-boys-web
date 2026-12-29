/* earth_coastline_3｜實驗台 ra、rd「河口沙盤」實景畫面（只換畫圖；流程、模型、讀數沿用頁面的 RM／rmCoast／rmRead 與 L.D／S／R／flow／pile／dam／loupe）
   透明沙盤從斜上方看：左邊是沙（陸地）、河道從左往右流進右邊的水（海），右端是造浪板；前面的玻璃看得到剖面高低。
   模型的 y（往海變大）＝畫面往右，模型的 x＝沙盤的前後；海岸線位置一律由 rmCoast 算出，尺上的位置和讀數一致。
   高度場只在 D／pile／flow 改變時重算；每格只替有水的像素上色。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.ra || !LABS.rd || typeof RM === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#7fe3ff', sand: '#ffcf8a', red: '#ff9a8f' };
  const L_ = (zh, en) => tr(zh, en), hash = labH, cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  /* ═══ 投影：X 沿沙盤（陸 → 海）、h 高度（水面＝0）、z 前 0 → 後 1 ═══ */
  const XA = 120, XB = 900, KX = (XB - XA) / (RM.Y1 - RM.Y0T), CX = 510, CV = 0.1, SH = 60, DZ = 222, WY = 388, RIM = 37, FL = -92, XN = 640, XS = 480, W = 960, IH = 490, PY = RM.Y1 - 14, Y0 = RM.Y0;
  const X_ = y => XA + (y - RM.Y0T) * KX, z_ = x => (XN - x) / XS, sx = (X, z) => CX + (X - CX) * (1 - CV * z) + SH * z;
  const P = (X, h, z) => [sx(X, z), WY - h - z * DZ], M = (x, y, h) => P(X_(y), h, z_(x));

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261229; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };

  /* ═══ 沙面高度 ═══ s＝離海岸線多遠（往海為正，模型單位） */
  const land = y => lerp(30, 14, cl((y - 40) / 180));
  const wig = x => (5 * (n2(x / 34 + 3, 5) - 0.5) + 2.4 * (n2(x / 11, 9) - 0.5)) * (1 - Math.exp(-(((x - RM.RUL.x - 13) / 26) ** 2)));   /* 天然的小彎曲；尺的位置沒有，讀數才準 */
  const prof = (s, y) => s <= -30 ? land(y) : s < 0 ? land(y) * Math.pow(-s / 30, 1.2) : -64 * (1 - Math.exp(-s / 34));
  function hgt(s0, s, D, y) {
    const a = prof(s0, y);
    if (D > 0) { const b = s < 0 ? Math.min(9, -s * 0.5) : -64 * (1 - Math.exp(-s / 17)); return b > a ? b : a; }              /* 新堆出來的低平沙地 */
    if (D < 0) { const b = s < -13 ? 99 : s < 0 ? land(y) * Math.pow(-s / 13, 0.9) : -64 * (1 - Math.exp(-s / 40)); return b < a ? b : a; }   /* 被浪挖出的陡坡 */
    return a;
  }
  const rx = y => RM.RX + 9 * Math.sin((y - 40) / 30), YF = Y0 - 14;                      /* 河道中線、開始分岔的地方 */

  /* ═══ 固定資料 ═══ */
  const NR = 290, N = W * NR, i0 = new Int16Array(NR), i1 = new Int16Array(NR), YY = new Float32Array(N), TX = new Float32Array(N), TB = new Float32Array(N), RQ = new Float32Array(N), XM = new Float32Array(NR), WG = new Float32Array(NR);
  for (let j = 0; j < NR; j++) {
    const z = j / (NR - 1), k = 1 - CV * z, x = XN - z * XS; XM[j] = x; WG[j] = wig(x); i0[j] = Math.ceil(sx(XA, z)); i1[j] = Math.floor(sx(XB, z));
    for (let i = i0[j]; i <= i1[j]; i++) { const p = j * W + i, y = 40 + (CX + (i - CX - SH * z) / k - XA) / KX, n = n2(y / 13, x / 19), m = RT[(i * 7919 + j * 104729) & 65535], e = RT[(i * 3571 + j * 7867 + 77) & 65535];
      YY[p] = y; TX[p] = 0.89 + 0.15 * n + (m < 0.12 ? -0.2 : m > 0.89 ? 0.15 : (e - 0.5) * 0.1); TB[p] = (n - 0.5) * 3 + (n2(y / 3.4, x / 6) - 0.5) * 1.4; RQ[p] = (x - rx(y)) + 5 * (n2(y / 9, x > rx(y) ? 3 : 12) - 0.5); }
  }

  /* ═══ 高度場 → 畫面（沙直接上色；有水的像素存起來，每格再加波光和浪花） ═══ */
  const HC = document.createElement('canvas'); HC.width = W; HC.height = IH; const HG = HC.getContext('2d'), IMG = HG.createImageData(W, IH), px = new Uint32Array(IMG.data.buffer);
  const YB = new Int16Array(W), pa = new Float32Array(W), MX = W * IH, wI = new Int32Array(MX), wK = new Uint8Array(MX), wC = new Float32Array(MX * 3), wS = new Float32Array(MX), wU = new Float32Array(MX), wP = new Float32Array(MX), wX = new Float32Array(MX), wY = new Float32Array(MX);
  let nw = 0, key = ''; const FX = [], FH = [];
  const pack = (r, g, b) => (255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0;
  function field(D, pile, flow) {
    const k2 = D.toFixed(2) + '|' + pile.toFixed(3) + '|' + flow.toFixed(3); if (k2 === key) return; key = k2; px.fill(0); YB.fill(IH - 1); nw = 0; FX.length = FH.length = 0;
    const T = { D }, reach = flow <= 0 ? -99 : 40 + flow * 330, DY = RM.DAM.y;
    for (let j = 0; j < NR; j++) {
      const z = j / (NR - 1), x = XM[j], cy0 = rmCoast(T, x), co = cy0 + WG[j] * (1 + Math.max(0, D) / 40), g0 = Y0 + WG[j], a = i0[j], b = i1[j], mud0 = x - RM.RX; let last = 0;
      for (let i = a; i <= b; i++) {
        const p = j * W + i, y = YY[p], s0 = y - g0, s = y - co, tx = TX[p]; let h = hgt(s0, s, D, y); const g = h; if (h > 3) h += TB[p] * cl((h - 3) / 6);
        const fresh = D > 0 && s0 > -30 && g > prof(s0, y) + 0.6, k = fresh ? 1.07 : 1; let r = 206 * tx * k, gg = 166 * tx * k + (fresh ? 6 : 0), bl = 112 * tx * k + (fresh ? 12 : 0), wat = 0, wh = 0;
        if (g > -2 && s < 2) {                                                              /* 河道 */
          let q = 9, dp = 13, wd = 5;
          const w = 30 + (D <= 1 ? 13 * sm(-34, 0, s) : 0);
          if (y < YF || D <= 1) q = Math.abs(RQ[p]) / w;
          else { const u = y - YF, sp = Math.min(1, D / 12), n = 4 * Math.sin(u / 9); q = Math.min(Math.abs(RQ[p]) / lerp(w, 12, sm(0, 22, u) * sp), Math.abs(RQ[p] - 0.8 * u * sp - n * sp) / 11, Math.abs(RQ[p] + 0.86 * u * sp - n * sp) / 11); const d = sm(0, 24, u); dp = lerp(13, 5, d); wd = lerp(5, 1.6, d); }
          if (q < 1.35) {
            const sh = q < 1 ? Math.min(1, (1 - q) * 2.1) : 0; let bed = h - dp * sh * cl((y - 42) / 6);
            if (pile > 0 && y < DY + 1) { const c0 = DY - 12 - 62 * pile, up = sm(c0 - 10, c0 + 14, y) * Math.min(1, pile * 2.2); bed += up * dp * sh * lerp(1.3, 0.2, sm(0.3, 0.66, q)); if (q < 1) { r = lerp(r, 250 * tx, up * 0.9); gg = lerp(gg, 212 * tx, up * 0.9); bl = lerp(bl, 150 * tx, up * 0.9); } }     /* 擋沙板後面堆起來的沙 */
            const wt = pile > 0.2 && y < DY && q < 0.6 && bed > g - 3 ? 1.08 : 1 - (q < 1 ? 0.12 + 0.16 * sh : 0.12 * (1.35 - q) / 0.35); r *= wt; gg *= wt; bl *= wt * 0.97;
            if (y < reach && q < 1) { wh = Math.max(0, g - wd + (pile > 0 && y < DY ? 3.6 * Math.min(1, pile * 3) : 0)); if (bed < wh) wat = 2; }
            h = bed;
          }
        }
        if (!wat && h < 0) { wat = g > 0 && s < 0 ? 2 : 1; wh = 0; }
        if (!wat && s > -9 && s < 3) { const q = 1 - 0.24 * cl((s + 9) / 5); r *= q; gg *= q; bl *= q; }                     /* 濕沙 */
        let dx = i > a ? h - last : 0, dz = j > 0 ? h - pa[i] : 0; last = h; pa[i] = h; dx = dx > 5 ? 5 : dx < -5 ? -5 : dx; dz = dz > 5 ? 5 : dz < -5 ? -5 : dz;
        let l = 0.94 + dx * 0.15 - dz * 0.13 - 0.05 * (1 - z); l = l < 0.42 ? 0.42 : l > 1.22 ? 1.22 : l; r *= l; gg *= l; bl *= l;
        if (j === 0 && !(i & 1)) { FX.push(i); FH.push(h); }
        let d = 0; if (wat) { d = wh - h; h = wh; }
        let ys = Math.round(WY - h - z * DZ), e = YB[i]; if (j === 0) e = Math.min(IH - 1, ys + 2); if (j > 0 && e === IH - 1) e = ys + 3; if (ys < 0) ys = 0; if (ys >= e) continue;
        if (!wat) { const c = pack(r, gg, bl); for (let v = ys; v < e; v++) px[v * W + i] = c; }
        else {
          let o, cr, cg, cb; if (wat === 1) { const t0 = Math.exp(-d / 26); o = 0.26 + 0.74 * (1 - t0); cr = lerp(40, 96, t0); cg = lerp(118, 186, t0); cb = lerp(170, 200, t0); } else { o = 0.5 + 0.3 * Math.min(1, d / 7); cr = 86; cg = 178; cb = 222; }
          r = lerp(r, cr, o); gg = lerp(gg, cg, o); bl = lerp(bl, cb, o);
          const q = mud0 / (34 + 0.55 * Math.max(0, s)), pl = wat === 2 ? 1 : Math.exp(-q * q - Math.max(0, s) / 62);
          for (let v = ys; v < e; v++) { const m = nw++; wI[m] = v * W + i; wK[m] = wat; wC[m * 3] = r; wC[m * 3 + 1] = gg; wC[m * 3 + 2] = bl; wS[m] = s; wU[m] = y < PY ? (PY - y) / Math.max(20, PY - co) : -1; wP[m] = pl; wX[m] = x; wY[m] = y; }
        }
        YB[i] = ys;
      }
    }
  }
  const NW = 5, FQ = 0.6, WV = new Float32Array(1024); for (let i = 0; i < 1024; i++) WV[i] = Math.pow(0.5 + 0.5 * Math.cos(i / 1024 * TAU), 4);
  const wave = (u, t) => WV[((u * NW - t * FQ + 64000) * 1024 | 0) & 1023];
  function water(t, R, mudD, mudU, flow) {
    const o1 = (t * 8) | 0, a = R / 3, zone = 7 + 9 * R, off = 64000 - t * FQ, dm = RM.DAM.y;
    for (let m = 0; m < nw; m++) {
      const m3 = m * 3, X = wX[m], y = wY[m], s = wS[m]; let r = wC[m3], g = wC[m3 + 1], b = wC[m3 + 2];
      if (wK[m] === 2) {
        const md = y < dm ? mudU : mudD, l = 0.88 + 0.24 * RT[((((X * 0.55) | 0) & 255) << 8) | (((y * 0.42 - t * 17) | 0) & 255)] * flow + 0.06; r = lerp(r, 176, md) * l; g = lerp(g, 138, md) * l; b = lerp(b, 88, md) * l;
      } else {
        const pl = wP[m] * mudD * 0.9; if (pl > 0.01) { r += (182 - r) * pl; g += (152 - g) * pl; b += (104 - b) * pl; }
        const tx = RT[((((X * 1.3) | 0) & 255) << 8) | (((y * 1.6 - o1) | 0) & 255)] - 0.5; let l = 1 + 0.04 * tx, f = 0;
        if (wU[m] >= 0 && a > 0.01) {
          const ph = ((wU[m] * NW + off) * 1024 | 0) & 1023, h = WV[ph]; l += a * (0.72 * (WV[(ph + 70) & 1023] - WV[(ph - 70) & 1023]) + 0.14 * h);
          if (s < zone * 1.7) { const u = (1 - Math.max(0, s) / (zone * 1.7)) * 0.13 * R; r += (204 - r) * u; g += (178 - g) * u; b += (130 - b) * u; }     /* 浪把沙攪起來 */
          if (s < zone) f = (h * (0.75 + 0.6 * (tx + 0.5)) - 0.5) * 2.2; else if (R > 1.8) f = (h * (0.8 + 0.4 * (tx + 0.5)) - 0.98) * (R - 1.8) * 5;
        }
        const ed = 1.2 + 1.1 * R + (0.6 + 0.5 * R) * Math.sin(t * 2.4 + X * 0.07) - s; if (ed > 0) f = Math.max(f, Math.min(0.85, ed * 0.5) * (0.35 + 0.65 * cl(R)));
        r *= l; g *= l; b *= l; if (f > 0) { if (f > 0.93) f = 0.93; r += (246 - r) * f; g += (252 - g) * f; b += (250 - b) * f; }
      }
      px[wI[m]] = pack(r, g, b);
    }
    HG.putImageData(IMG, 0, 0);
  }

  /* ═══ 小工具 ═══ */
  const path = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); }, poly = (c, p) => { path(c, p); c.closePath(); }, line = (c, p) => { path(c, p); c.stroke(); };
  const grad = (c, a, b, st, h) => { const g = h ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= cl(a); f(); c.restore(); };
  const layer = (w, h, f) => { const m = document.createElement('canvas'); m.width = w * 2; m.height = h * 2; const g = m.getContext('2d'); g.scale(2, 2); f(g); return m; };
  const FT = z => `bold ${z}px "Noto Sans TC", "JetBrains Mono", sans-serif`, boxes = [];                 /* boxes：檢查用，這一格畫了哪些字 */
  function T(c, s, x, y, col, z, mw, pl) {
    c.save(); c.font = FT(z); while (z > 22 && mw && c.measureText(s).width > mw) c.font = FT(--z); const w = c.measureText(s).width; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (pl) { c.fillStyle = 'rgba(13,32,26,0.86)'; e_rr(c, x - w / 2 - 12, y - z * 0.72, w + 24, z * 1.44, z * 0.6); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); } else { c.strokeStyle = 'rgba(13,32,26,0.9)'; c.lineWidth = z * 0.22; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y + 1); c.restore(); const e = pl ? 12 : 0; if (c.globalAlpha > 0.05) boxes.push([s, x - w / 2 - e, y - z * (pl ? 0.72 : 0.5), x + w / 2 + e, y + z * (pl ? 0.72 : 0.5), z]);
  }
  function arrow(c, x0, y0, x1, y1, col, w) { const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0), h = Math.min(d * 0.5, 10 + w * 1.3), q = w / 2, v = 5 + w * 0.95; c.save(); c.translate(x0, y0); c.rotate(a); poly(c, [[0, -q], [d - h, -q], [d - h, -v], [d, 0], [d - h, v], [d - h, q], [0, q]]); c.lineJoin = 'round'; c.strokeStyle = 'rgba(13,32,26,0.85)'; c.lineWidth = 5; c.stroke(); c.fillStyle = col; c.fill(); c.restore(); }

  /* ═══ 桌面、木架、沙盤後半（靜態） ═══ */
  const back = layer(960, 540, g => {
    g.fillStyle = grad(g, 0, 130, [[0, '#10271f'], [1, '#1e4135']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = grad(g, 122, 540, [[0, '#553c27'], [0.45, '#6d4e33'], [1, '#46311f']]); g.fillRect(0, 122, 960, 418); g.fillStyle = 'rgba(255,226,180,0.25)'; g.fillRect(0, 122, 960, 2);
    for (let i = 0; i < 120; i++) { const y = 128 + 412 * Math.pow(hash(i), 0.9), x = hash(i + 50) * 960, w = 90 + hash(i + 90) * 300; g.strokeStyle = `rgba(32,20,11,${0.1 + 0.14 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 5 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
    g.fillStyle = 'rgba(18,11,6,0.45)'; poly(g, [[XA - 4, 490], [XB + 16, 490], [sx(XB, 1) + 16, 266], [sx(XA, 1), 266]]); g.fill();
    g.fillStyle = 'rgba(18,11,6,0.5)'; g.beginPath(); g.ellipse(66, 404, 58, 11, 0, 0, TAU); g.fill();
    [18, 94].forEach(x => { g.fillStyle = grad(g, x, x + 14, [[0, '#b98850'], [1, '#855c30']], 1); g.fillRect(x, 148, 14, 254); }); g.fillStyle = '#96693a'; g.fillRect(32, 290, 62, 12);
    g.fillStyle = grad(g, 10, 118, [[0, '#c4935a'], [1, '#a87843']], 1); g.fillRect(10, 146, 106, 16); g.fillStyle = '#ddb27a'; poly(g, [[10, 146], [116, 146], [121, 130], [15, 130]]); g.fill();
    g.fillStyle = 'rgba(190,228,238,0.20)'; poly(g, [P(XA, FL, 1), P(XB, FL, 1), P(XB, RIM, 1), P(XA, RIM, 1)]); g.fill(); poly(g, [P(XA, FL, 0), P(XA, RIM, 0), P(XA, RIM, 1), P(XA, FL, 1)]); g.fill();
    g.strokeStyle = 'rgba(222,244,250,0.8)'; g.lineWidth = 3; line(g, [P(XA, 0, 1), P(XA, RIM, 1), P(XB, RIM, 1), P(XB, 0, 1)]);
  });
  const soil = layer(XB - XA, 150, g => {
    g.fillStyle = grad(g, 0, 150, [[0, '#d0a670'], [1, '#9a7446']]); g.fillRect(0, 0, 780, 150);
    for (let i = 0; i < 2600; i++) { const q = hash(i + 4); g.fillStyle = q < 0.4 ? 'rgba(96,66,38,0.45)' : q < 0.78 ? 'rgba(244,220,172,0.6)' : 'rgba(150,104,62,0.6)'; g.beginPath(); g.arc(hash(i + 900) * 780, hash(i + 1700) * 150, 0.7 + 1.1 * hash(i + 8), 0, TAU); g.fill(); }
    for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(104,72,40,0.28)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 780; x += 12) { const y = 14 + i * 16 + 6 * n2(x / 60, i * 3); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  });

  /* ═══ 前面玻璃：沙的剖面、水的剖面 ═══ */
  function front(c, t, L, R, mud) {
    const n = FX.length, top = FX.map((X, i) => [X, WY - FH[i]]), org = []; for (let i = 0; i < n; i++) org.push([FX[i], WY - prof(YY[FX[i]] - Y0 - WG[0], YY[FX[i]])]);
    top[0] = [XA, top[0][1]]; top[n - 1] = [XB, top[n - 1][1]];
    const surf = X => { const y = 40 + (X - XA) / KX; if (y >= PY) return WY; const u = (PY - y) / (PY - rmCoast(L, XN)); return u > 1.05 ? WY : WY - (0.7 + 2.5 * R) * (wave(u, t) - 0.3) * cl((1.05 - u) * 6); };
    /* 水 */
    const w = top.filter(p => p[1] > WY), wl = []; if (w.length) { for (let X = w[0][0]; X <= XB; X += 3) wl.push([X, surf(X)]); wl.push([XB, WY]);
      c.fillStyle = grad(c, WY, 470, [[0, 'rgba(74,168,216,0.95)'], [1, 'rgba(24,94,152,0.96)']]); poly(c, [...wl, ...w.slice().reverse()]); c.fill();
      if (R > 0.05) { c.save(); c.clip(); c.fillStyle = grad(c, w[0][0], w[0][0] + 60 + 45 * R, [[0, `rgba(196,164,112,${0.18 * R})`], [1, 'rgba(196,164,112,0)']], 1); c.fillRect(w[0][0], WY - 10, 220, 90); c.restore(); }
      c.strokeStyle = '#d8f4ff'; c.lineWidth = 2.8; line(c, wl); }
    /* 沙 */
    c.save(); poly(c, [[XA, WY - FL], ...top, [XB, WY - FL]]); c.clip(); c.drawImage(soil, XA, 338, 780, 150);
    if (L.D > 1) { c.fillStyle = 'rgba(255,226,160,0.55)'; poly(c, [...org.slice(60), [XB, 300], [org[60][0], 300]]); c.fill(); }
    c.restore(); c.strokeStyle = 'rgba(255,236,196,0.85)'; c.lineWidth = 2.2; line(c, top);
    if (Math.abs(L.D) > 6) { c.strokeStyle = C.red; c.lineWidth = 2.5; c.setLineDash([7, 6]); line(c, org.filter((p, i) => Math.abs(p[1] - top[i][1]) > 3.5)); c.setLineDash([]); }        /* 原本的沙面 */
  }
  function glass(c) {
    c.fillStyle = 'rgba(200,234,244,0.13)'; poly(c, [P(XB, 0, 0), P(XB, RIM, 0), P(XB, RIM, 1), P(XB, 0, 1)]); c.fill();
    c.strokeStyle = 'rgba(222,244,250,0.75)'; c.lineWidth = 3; [XA, XB].forEach(X => line(c, [P(X, RIM, 0), P(X, RIM, 1)])); line(c, [P(XB, RIM, 1), P(XB, FL, 1), P(XB, FL, 0)]);
    c.fillStyle = 'rgba(214,240,248,0.09)'; c.fillRect(XA, WY - RIM, XB - XA, RIM - FL);
    c.fillStyle = 'rgba(255,255,255,0.09)'; [[216, 34], [266, 12]].forEach(([X, q]) => { poly(c, [[X + 40, WY - RIM + 3], [X + 40 + q, WY - RIM + 3], [X + q, WY - FL - 2], [X, WY - FL - 2]]); c.fill(); });
    c.strokeStyle = 'rgba(230,248,253,0.92)'; c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeRect(XA, WY - RIM, XB - XA, RIM - FL);
  }

  /* ═══ 造浪板：從前到後一整片，前後推動 ═══ */
  function paddle(c, t, R) {
    const X = X_(PY) + 2 + Math.cos(t * FQ * TAU) * -2.4 * R, h = 40, a = P(X, h, 0.02), b = P(X, h, 0.98), a0 = P(X, 0, 0.02), b0 = P(X, 0, 0.98), w = 9;
    c.fillStyle = grad(c, b[1], a0[1], [[0, '#8fa3a8'], [1, '#c3d0d2']]); poly(c, [[a[0] + w, a[1]], [b[0] + w, b[1]], [b0[0] + w, b0[1]], [a0[0] + w, a0[1]]]); c.fill(); c.strokeStyle = 'rgba(40,58,62,0.7)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#eef4f3'; poly(c, [a, b, [b[0] + w, b[1]], [a[0] + w, a[1]]]); c.fill(); c.stroke();
    return X;
  }
  function paddleFront(c, X) { const [x, y] = P(X, 40, 0.02); c.fillStyle = grad(c, x, x + 9, [[0, '#dfe8e8'], [1, '#93a5a8']], 1); c.fillRect(x, y, 9, 118); c.strokeStyle = 'rgba(40,58,62,0.8)'; c.lineWidth = 1.2; c.strokeRect(x, y, 9, 118); }

  /* ═══ 擋沙板 ═══ (0,0)＝板子底邊中央 */
  const DH = 50, D0 = M(RM.RX + DH, RM.DAM.y, 0), D1 = M(RM.RX - DH, RM.DAM.y, 0), DVX = (D1[0] - D0[0]) / 2, DVY = (D1[1] - D0[1]) / 2, DB = 14, DT = 14, LH = land(RM.DAM.y), REST = [54, 452];
  const HOME = M(RM.RX, RM.DAM.y, LH);
  function board(c, x, y, sunk, t, flow) {
    const H = DB + DT, at = (u, h) => [x + DVX * u, y + DVY * u - h], w = 9, lo = sunk ? 0 : -DB; c.save();
    if (!sunk) { c.fillStyle = 'rgba(18,11,6,0.35)'; c.beginPath(); c.ellipse(x + 8, y + DB + 8, 30, 12, -0.9, 0, TAU); c.fill(); }
    const f = u => { const [a, b] = at(u, DT); return [a + w, b]; }, g = u => { const [a, b] = at(u, lo); return [a + w, b]; };
    c.lineJoin = 'round'; c.strokeStyle = '#5e2c12'; c.lineWidth = 1.8; c.fillStyle = grad(c, y - 60, y + 40, [[0, '#d9743a'], [1, '#f08c4c']]); poly(c, [f(-1), f(1), g(1), g(-1)]); c.fill(); c.stroke();
    c.fillStyle = '#ffc08c'; poly(c, [at(-1, DT), at(1, DT), f(1), f(-1)]); c.fill(); c.stroke();
    c.fillStyle = '#c9632c'; poly(c, [at(-1, DT), f(-1), g(-1), at(-1, lo)]); c.fill(); c.stroke();
    if (sunk && flow > 0) for (let i = 0; i < 4; i++) { const u = -0.36 + i * 0.24, [a, b] = f(u), e = a + 12 + 2 * Math.sin(t * 9 + i * 2); c.strokeStyle = `rgba(196,238,255,${0.95 * flow})`; c.lineWidth = 4; c.beginPath(); c.moveTo(a - 1, b + 6); c.quadraticCurveTo(a + 9, b + 6, e, b + 21); c.stroke(); c.strokeStyle = `rgba(255,255,255,${0.8 * flow})`; c.lineWidth = 1.4; c.setLineDash([5, 4]); c.lineDashOffset = -t * 50; c.stroke(); c.setLineDash([]); }
    else if (!sunk) for (let i = 0; i < 4; i++) { const [a, b] = f(-0.36 + i * 0.24); c.fillStyle = '#5e2c12'; c.beginPath(); c.ellipse(a, b + 9, 1.8, 3, 0, 0, TAU); c.fill(); }
    c.restore();
  }

  /* ═══ 水桶、開關、出水口 ═══ 水從出口水平流出，只往下掉（x 等速、y 加速），落在河道的起點 */
  const TAP = [146, 121], HIT = M(rx(56), 56, land(56) - 5), fall = s => [lerp(TAP[0], HIT[0], s), lerp(TAP[1], HIT[1], s * s)];
  const LAND = 0.4, landed = v => cl((v - LAND) / (1 - LAND));                          /* 開關打開後，水柱先落到沙面，河道才開始有水 */
  function stream(c, t, f) {
    const e = cl(f / LAND); if (e <= 0) return; const n = 22, a = [], b = [];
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
  function bucket(c, t, f) {
    const x = 66, y0 = 40, y1 = 138, [tx, ty] = TAP, h = 7.5;
    /* 桶身 */
    const body = [[x - 48, y0], [x + 48, y0], [x + 39, y1], [x - 39, y1]];
    c.fillStyle = grad(c, x - 48, x + 48, [[0, '#2a86a8'], [0.3, '#7fd0e6'], [0.6, '#4aa9c8'], [1, '#1f6582']], 1); poly(c, body); c.fill(); c.beginPath(); c.ellipse(x, y1, 39, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#1b566e'; c.beginPath(); c.ellipse(x, y0, 48, 15, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y0, 46, 13.5, 0, 0, TAU); c.clip(); c.fillStyle = '#7cd3f5'; c.beginPath(); c.ellipse(x, y0 + 5 + 0, 44, 11, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#c9f0fa'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y0, 48, 15, 0, 0, TAU); c.stroke();
    /* 桶子下側的短出水口：水從管口流出 */
    const brass = [[0, '#f0d58a'], [0.4, '#c8a24a'], [1, '#7c5e22']]; c.strokeStyle = '#5f4718'; c.lineWidth = 1.5;
    c.fillStyle = grad(c, ty - h, ty + h, brass); c.fillRect(104, ty - h, tx - 104, h * 2); c.strokeRect(104, ty - h, tx - 104, h * 2);
    c.fillStyle = grad(c, ty - 12, ty + 12, brass); e_rr(c, 101, ty - 12, 8, 24, 3); c.fill(); c.stroke(); e_rr(c, 117, ty - 10, 16, 20, 4); c.fill(); c.stroke();
    c.fillStyle = '#e4c673'; c.beginPath(); c.ellipse(tx, ty, 3.4, h, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#4a3614'; c.beginPath(); c.ellipse(tx + 0.4, ty, 2.2, h - 2, 0, 0, TAU); c.fill();
    stream(c, t, f);
    /* 開關把手：直立＝關，順著管子＝開 */
    c.save(); c.translate(125, ty - 11); c.rotate(Math.PI / 2 * cl(f / LAND * 1.4)); c.fillStyle = '#ef5b4a'; e_rr(c, -4, -23, 8, 26, 3.5); c.fill(); c.strokeStyle = '#8e2a20'; c.lineWidth = 1.5; c.stroke(); c.restore();
    c.fillStyle = '#d9b864'; c.beginPath(); c.arc(125, ty - 11, 3.4, 0, TAU); c.fill();
    T(c, L_('水桶', 'Bucket'), x, 92, C.white, 26, 88);
  }

  /* ═══ 紅線、尺 ═══ */
  function redLine(c) {
    const X = X_(Y0), a = P(X, 5, 0), b = P(X, 5, 1); c.lineCap = 'round'; c.strokeStyle = 'rgba(60,14,10,0.5)'; c.lineWidth = 6; line(c, [a, b]); c.strokeStyle = '#ff4a3d'; c.lineWidth = 3.5; line(c, [a, b]); c.lineCap = 'butt';
  }
  const RZ = z_(RM.RUL.x + 13), RHt = y => lerp(24, -1, cl((y - 110) / 280));
  function ruler(c, k) {
    const e = 0.062, q = (y, v) => P(X_(y), RHt(y), RZ + v * e), t0 = RM.RUL.top, t1 = t0 + 280; c.save();
    c.fillStyle = `rgba(250,250,240,${0.34 + 0.52 * k})`; poly(c, [q(t0 - 5, -1), q(t1 + 5, -1), q(t1 + 5, 1), q(t0 - 5, 1)]); c.fill(); c.strokeStyle = `rgba(255,255,255,${0.7 + 0.3 * k})`; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#22302c'; for (let mm = 0; mm <= 140; mm += 2) { const y = t0 + mm * 2, l = mm % 10 ? 0.62 : 0.2; c.lineWidth = mm % 10 ? 0.9 : 1.8; line(c, [q(y, -1), q(y, -l)]); }
    c.fillStyle = '#16241f'; c.font = FT(22); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let cm = 0; cm <= 14; cm += 2) { const p = q(t0 + cm * 20, 0.38); c.fillText(String(cm), p[0] + (cm ? 0 : 3), p[1]); }
    c.restore();
  }

  /* ═══ 沙粒：河流帶來的（多少跟 S 成正比）、浪帶走的（跟 R 成正比） ═══ */
  function grain(c, p, a, r) { c.globalAlpha = cl(a); c.fillStyle = '#f7d592'; c.beginPath(); c.arc(p[0], p[1], r || 2.7, 0, TAU); c.fill(); c.strokeStyle = 'rgba(92,56,24,0.85)'; c.lineWidth = 0.9; c.stroke(); }
  function grains(c, t, L, R, fl) {
    c.save(); const cr = rmCoast(L, RM.RX), dam = L.damIn ? 1 : 0, hs = y => Math.max(0, hgt(y - Y0, y - cr, L.D, y) - 4);
    const bank = L.D > 1 ? 0.8 : 0;
    if (fl > 0 && L.S > 0) for (let i = 0; i < L.S * 13; i++) { const u = (t * 0.22 + hash(i + 3)) % 1, end = cr + 6 + 26 * hash(i + 5), y = 56 + u * (end - 56); if (y > 56 + fl * 330) continue; const fan = [0, 1, -1][i % 3] * bank * Math.max(0, y - YF), x = rx(y) + (hash(i + 4) - 0.5) * 24 * (y > YF && bank ? 0.6 : 1) - fan; grain(c, M(x, y, hs(y)), Math.min(u * 12, (1 - u) * 9)); }
    if (dam && L.pile > 0) for (let i = 0; i < 80 * L.pile; i++) { const y = RM.DAM.y - 5 - (10 + 56 * L.pile) * Math.pow(hash(i + 700), 1.3); grain(c, M(rx(y) + (hash(i + 800) - 0.5) * 34, y, land(y) + 1.5), 1, 1.9 + 0.8 * hash(i + 60)); }     /* 停下來的沙粒 */
    if (dam && fl > 0) for (let i = 0; i < 22; i++) { const stop = RM.DAM.y - 8 - 52 * L.pile * hash(i + 93), u = (t * 0.45 + hash(i + 90)) % 1, y = 56 + u * (stop - 56); grain(c, M(rx(y) + (hash(i + 91) - 0.5) * 30, y, land(y) - 4), Math.min(u * 10, (1 - u) * 6)); }
    if (R > 0.05) for (let i = 0; i < 42; i++) { const a = cl(R * 14 - i); if (a <= 0) continue; const u = (t * 0.17 + hash(i + 40)) % 1, x0 = 205 + 390 * hash(i + 41), x = x0 + (hash(i + 42) - 0.5) * 50 * u, y = rmCoast(L, x0) + 4 + u * (70 + 40 * hash(i + 44)); if (y > PY - 8) continue; grain(c, M(Math.max(200, Math.min(600, x)), y, -1), a * Math.min(u * 10, (1 - u) * 2.2), 2.4); }
    c.restore();
  }

  /* ═══ 放大鏡：尺上的海岸線 ═══ */
  const LO = { x: 768, y: 118, r: 106 };
  function lens(c, t, L) {
    const k = L.loupe, yc = rmCoast(L, RM.RUL.x + 13), mid = (yc + Y0) / 2, q = 2.7, X = y => LO.x + (y - mid) * q, tg = P(X_(yc), RHt(yc), RZ), r = LO.r, a = Math.atan2(tg[1] - LO.y, tg[0] - LO.x), d = Math.hypot(tg[0] - LO.x, tg[1] - LO.y), b = Math.acos(cl((r - 16) / d));
    c.save(); c.globalAlpha *= cl(k); c.fillStyle = 'rgba(255,240,190,0.20)'; poly(c, [[LO.x + r * Math.cos(a - b), LO.y + r * Math.sin(a - b)], [tg[0] + 16 * Math.cos(a - b), tg[1] + 16 * Math.sin(a - b)], [tg[0] + 16 * Math.cos(a + b), tg[1] + 16 * Math.sin(a + b)], [LO.x + r * Math.cos(a + b), LO.y + r * Math.sin(a + b)]]); c.fill();
    c.strokeStyle = C.yellow; c.lineWidth = 3.5; c.beginPath(); c.arc(tg[0], tg[1], 19, 0, TAU); c.stroke();
    c.save(); c.beginPath(); c.arc(LO.x, LO.y, r, 0, TAU); c.clip();
    const x0 = LO.x - r, y0 = LO.y - r, yr = LO.y + 10; c.fillStyle = '#d4ab72'; c.fillRect(x0, y0, r * 2, r * 2); for (let i = 0; i < 260; i++) { c.fillStyle = i & 1 ? 'rgba(104,70,38,0.4)' : 'rgba(255,238,198,0.6)'; c.fillRect(x0 + hash(i + 20) * r * 2, y0 + hash(i + 320) * r * 2, 2.4, 2.4); }
    c.fillStyle = grad(c, X(yc), X(yc) + 90, [[0, '#86c6cf'], [1, '#2f86b4']], 1); c.fillRect(X(yc), y0, 260, r * 2); c.strokeStyle = 'rgba(248,253,252,0.95)'; c.lineWidth = 6; c.beginPath(); for (let y = y0; y <= y0 + 2 * r; y += 5) { const x = X(yc) + 3 + 1.4 * Math.sin(y / 9 + t * 3); y > y0 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = 'rgba(250,250,240,0.95)'; c.fillRect(x0, yr, r * 2, 52); c.strokeStyle = '#22302c'; c.fillStyle = '#16241f'; c.font = FT(24); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let mm = 0; mm <= 140; mm++) { const x = X(RM.RUL.top + mm * 2); if (x < x0 || x > x0 + 2 * r) continue; c.lineWidth = mm % 10 ? 1.2 : 2.4; line(c, [[x, yr], [x, yr + (mm % 10 ? (mm % 5 ? 9 : 15) : 21)]]); if (mm % 10 === 0) c.fillText(String(mm / 10), x, yr + 37); }
    c.strokeStyle = '#ff4a3d'; c.lineWidth = 4; line(c, [[X(Y0), y0], [X(Y0), yr + 24]]); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.setLineDash([8, 6]); line(c, [[X(yc), y0], [X(yc), yr + 24]]); c.setLineDash([]);
    if (Math.abs(yc - Y0) > 4) arrow(c, X(Y0) + 4 * Math.sign(yc - Y0), LO.y - 34, X(yc), LO.y - 34, C.yellow, 13);
    c.restore(); c.strokeStyle = '#2c3b36'; c.lineWidth = 10; c.beginPath(); c.arc(LO.x, LO.y, r, 0, TAU); c.stroke(); c.strokeStyle = C.white; c.lineWidth = 5; c.stroke(); c.restore();
    fade(c, k * 2 - 1, () => { const r1 = rmRead(L), r0 = L.read0 === null ? r1 : L.read0, e = r1 - r0;
      T(c, L_(`原本 ${r0.toFixed(1)} cm → 現在 ${r1.toFixed(1)} cm`, `Before ${r0.toFixed(1)} cm → now ${r1.toFixed(1)} cm`), 382, 36, C.white, 32, 500);
      T(c, e > 0.05 ? L_(`往海前進了 ${e.toFixed(1)} cm`, `${e.toFixed(1)} cm out to sea`) : L_(`往陸地退了 ${(-e).toFixed(1)} cm`, `${(-e).toFixed(1)} cm inland`), 382, 82, C.yellow, 34, 500); });
  }

  /* ═══ 組合 ═══ */
  const RR = {};
  function draw(c, t, dt, L) {
    const want = L.cur && L.cur.n === 'meas' ? 1 : 0; L.loupe = cl(L.loupe + (want ? 2.5 : -2.5) * dt);
    const old = RR[L.id] || 0, R = RR[L.id] = L.R === 0 ? 0 : old + (L.R - old) * Math.min(1, dt * 2.6), free = 1 - cl(L.loupe * 2), f = landed(L.flow);     /* 浪慢慢變大，不會突然跳 */
    const mudU = f > 0 ? 0.5 : 0, mudD = f <= 0 ? 0 : L.damIn ? 0.45 * (1 - cl(L.pile * 9)) : 0.14 + 0.15 * L.S;
    boxes.length = 0; c.save(); c.drawImage(back, 0, 0, 960, 540); field(L.D, L.pile, f); water(t, R, mudD, mudU, f);
    c.fillStyle = grad(c, 200, 470, [[0, '#2d7fac'], [1, '#1b5f90']]); poly(c, [P(XB, 0, 0), P(XB, 0, 1), P(XB, FL, 1), P(XB, FL, 0)]); c.fill(); c.drawImage(HC, 0, 0);
    grains(c, t, L, R, f); redLine(c); const X = paddle(c, t, R);
    if (L.kind === 'd') { if (L.damIn) board(c, HOME[0], HOME[1], 1, t, f); }
    front(c, t, L, R); paddleFront(c, X); c.strokeStyle = '#ff4a3d'; c.lineWidth = 3.5; line(c, [[X_(Y0), WY - RIM], [X_(Y0), 490]]); ruler(c, L.loupe); glass(c); bucket(c, t, L.flow);
    if (L.kind === 'd' && !L.damIn) { const p = cl((RM.X1 + 30 - L.dam.x) / (RM.X1 + 30 - RM.RX)); board(c, lerp(REST[0], HOME[0], p), lerp(REST[1], HOME[1], p) - 130 * Math.sin(Math.PI * p) * (1 - 0.3 * p), 0, t, 0); if (p < 0.02) T(c, L_('擋沙板', 'Barrier'), 56, 514, C.sand, 26, 100); }
    /* 桌面上的名稱 */
    T(c, L_('沙（陸地）', 'Sand (land)'), 232, 514, C.white, 26, 160); T(c, L_('紅線＝原本的海岸線', 'Red = original coastline'), X_(Y0), 514, C.red, 26, 320); T(c, L_('水（海）', 'Water (sea)'), 736, 514, C.cyan, 26, 136); T(c, L_('造浪板', 'Paddle'), 876, 514, C.white, 26, 120);
    if (L.damIn) fade(c, free, () => T(c, L.pile > 0.3 ? L_('擋沙板擋住沙', 'Barrier traps sand') : L_('擋沙板', 'Barrier'), 312, 158, C.sand, 26, 190, 1));
    /* 帶來、帶走：箭頭粗細＝沙的多少（跟 S、R 同步） */
    if (f > 0) fade(c, free * f, () => {
      if (L.S > 0) { const w = 5 + 6 * L.S; arrow(c, 366, 206, 486, 206, C.sand, w); T(c, L_('河流帶來的沙：' + ['', '少', '中等', '多'][L.S], 'River brings: ' + ['', 'little', 'medium', 'lots'][L.S]), 424, 160, C.sand, 28, 250); }
      else if (L.pile > 0.06) T(c, L_('流下來的是清水', 'Only clear water'), 428, 202, C.cyan, 26, 200);
      const w = 5 + 6 * R; arrow(c, 668, 206, 788, 206, C.cyan, w); T(c, L_('浪帶走的沙：' + ['', '少', '中等', '多'][L.R], 'Waves take: ' + ['', 'little', 'medium', 'lots'][L.R]), 730, 160, C.cyan, 28, 250);
    });
    if (L.loupe > 0) lens(c, t, L);
    c.restore();
  }
  draw.boxes = boxes; field(0, 0, 0);
  const Zb = { x: 10, y: 14, w: 150, h: 138 }, Zr = (() => { const a = P(X_(108), RHt(110), RZ), b = P(X_(392), RHt(392), RZ); return { x: a[0] - 12, y: a[1] - 24, w: b[0] - a[0] + 24, h: b[1] - a[1] + 48 }; })();
  LABS.ra.cfg.draw = draw; LABS.rd.cfg.draw = draw;
  const A = LABS.ra.cfg.flow, B = LABS.rd.cfg.flow;
  A[1].zone = Zb; A[2].zone = Zr; A[3].zone = { x: 838, y: 118, w: 92, h: 366 }; B[0].zone = Zb; B[2].zone = { x: 8, y: 408, w: 98, h: 124 }; B[3].zone = Zr;
})();
