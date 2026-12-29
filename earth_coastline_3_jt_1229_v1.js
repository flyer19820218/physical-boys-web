/* earth_coastline_3｜實驗台 jt「造浪槽＋突堤」實景畫面（只換畫圖；流程、模型、讀數沿用頁面的 JT／jtShore 與 L.wave／gt／p／plate／jIn）
   透明水槽從前上方看：後面是沙灘、前面是水，造浪板斜斜橫過水槽，浪往右後方斜著打上沙灘。
   岸線位置一律由 jtShore 算出；紅色沙粒的節奏和浪同步（浪到岸 → 斜斜推上去 → 直直流下來）。
   沙面只在 L.p 改變時重算；每格只替有水的像素上色。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.jt || typeof JT === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#7fe3ff', sand: '#ffcf8a', red: '#ff9a8f' };
  const L_ = (zh, en) => tr(zh, en), hash = labH, cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  /* ═══ 投影：x 沿海岸、y 往海（前面）變大、h 高度（水面＝0） ═══ */
  const W = 960, IH = 500, XA = JT.X0, XB = JT.X1, CX = JT.JX, YK = JT.Y0T, YF = 490, CV = 0.1, WY = 446, DZ = 346, RIM = 40, FR = 22, FL = -54;
  const v_ = y => (YF - y) / (YF - YK), sx = (x, v) => CX + (x - CX) * (1 - CV * v), P = (x, y, h) => { const v = v_(y); return [sx(x, v), WY - h - v * DZ]; };
  /* 浪：波峰線 y ＝ 常數 ＋ SL·x，往右後方前進；一個波長 LM */
  const SL = 0.24, LM = 76, PY0 = 268, pad = x => PY0 + SL * x, U = (x, y) => (x * SL - y) / LM, UP = -PY0 / LM, FQ = 1.6, ST = 30, RUN = 40;
  const swash = f => (f < 0.5 ? Math.sin(f * Math.PI) : 2 - 2 * f), fr = v => v - Math.floor(v);

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };

  /* ═══ 沙面高度 ═══ s＝離岸線多遠（往海為正）；e＝被挖掉的程度（沙灘變陡） */
  const hgt = (s, e) => (s < 0 ? 33 * (1 - Math.exp(s / lerp(46, 17, e))) : -49 * (1 - Math.exp(-s / lerp(88, 60, e))));
  const ero = (p, x) => (x > CX ? p * Math.exp(-(x - CX) / 210) : 0);
  const hAt = (L, x, y) => hgt(y - jtShore(L, x), ero(L.p, x));

  /* ═══ 高度場 → 畫面 ═══ */
  const NR = 400, N = W * NR, i0 = new Int16Array(NR), i1 = new Int16Array(NR), VX = new Float32Array(N), TX = new Float32Array(N), TB = new Float32Array(N);
  for (let j = 0; j < NR; j++) { const v = j / (NR - 1), k = 1 - CV * v, y = YF - v * (YF - YK); i0[j] = Math.ceil(sx(XA, v)); i1[j] = Math.floor(sx(XB, v));
    for (let i = i0[j]; i <= i1[j]; i++) { const p = j * W + i, x = CX + (i - CX) / k, m = RT[(i * 7919 + j * 104729) & 65535], e = RT[(i * 3571 + j * 7867 + 77) & 65535], n = n2(x / 26, y / 15); VX[p] = x; TX[p] = 0.89 + 0.15 * n + (m < 0.12 ? -0.2 : m > 0.89 ? 0.15 : (e - 0.5) * 0.1); TB[p] = (n - 0.5) * 3 + (n2(x / 6, y / 4) - 0.5) * 1.4; } }
  const HC = document.createElement('canvas'); HC.width = W; HC.height = IH; const HG = HC.getContext('2d'), IMG = HG.createImageData(W, IH), px = new Uint32Array(IMG.data.buffer);
  const YB = new Int16Array(W), pa = new Float32Array(W), MX = W * IH, wI = new Int32Array(MX), wK = new Uint8Array(MX), wC = new Float32Array(MX * 3), wS = new Float32Array(MX), wU = new Float32Array(MX), wV = new Float32Array(MX), wA = new Float32Array(MX), wR = new Uint16Array(MX);
  let nw = 0, key = '';
  const pack = (r, g, b) => (255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0;
  function field(L) {
    const k2 = Math.round(L.p * 250) + '|' + L.jIn; if (k2 === key) return; key = k2; px.fill(0); YB.fill(IH - 1); nw = 0;
    const cs = new Float32Array(1024), ce = new Float32Array(1024); for (let x = 0; x < 1024; x++) { cs[x] = jtShore(L, x); ce[x] = ero(L.p, x); }
    for (let j = 0; j < NR; j++) {
      const v = j / (NR - 1), y = YF - v * (YF - YK), a = i0[j], b = i1[j]; let last = 0;
      for (let i = a; i <= b; i++) {
        const p = j * W + i, x = VX[p], xi = x + 0.5 | 0, co = cs[xi], s = y - co, tx = TX[p]; let h = hgt(s, ce[xi]); if (y > JT.JTIP - 10) h = lerp(h, hgt(y - JT.SH, 0), sm(JT.JTIP - 10, JT.JTIP + 50, y)); if (h > 3) h += TB[p] * cl((h - 3) / 8);
        const fresh = x < CX && y > JT.SH - 4 && s < 6 ? cl((co - JT.SH) / 12) * cl((y - JT.SH + 4) / 8) : 0;      /* 新堆的沙：顏色淺一點 */
        let r = (206 + 22 * fresh) * tx, g = (166 + 24 * fresh) * tx, bl = (112 + 26 * fresh) * tx, wat = 0;
        if (h < 0) wat = 1; else if (s > -RUN - 8) { wat = 3; const q = 1 - 0.2 * cl((s + RUN + 8) / 12); r *= q; g *= q; bl *= q; }      /* 浪會沖到的濕沙 */
        let dx = i > a ? h - last : 0, dz = j > 0 ? h - pa[i] : 0; last = h; pa[i] = h; dx = dx > 4 ? 4 : dx < -4 ? -4 : dx; dz = dz > 5 ? 5 : dz < -5 ? -5 : dz;
        let l = 0.97 + dx * 0.13 - dz * 0.1; l = l < 0.45 ? 0.45 : l > 1.2 ? 1.2 : l; r *= l; g *= l; bl *= l;
        let d = 0; if (wat === 1) { d = -h; h = 0; }
        let ys = Math.round(WY - h - v * DZ), e = YB[i]; if (j === 0) e = ys + 1; else if (e === IH - 1) e = ys + 3; if (ys < 0) ys = 0; if (ys >= e) continue;
        if (!wat) { const c = pack(r, g, bl); for (let q = ys; q < e; q++) px[q * W + i] = c; }
        else {
          if (wat === 1) { const t0 = Math.exp(-d / 19), o = 0.24 + 0.76 * (1 - t0); r = lerp(r, lerp(34, 96, t0), o); g = lerp(g, lerp(112, 186, t0), o); bl = lerp(bl, lerp(166, 200, t0), o); }
          let am = cl((pad(x) - y) / 3); if (L.jIn && x > CX) { const w = x - CX - SL * (JT.JTIP - y); if (y < JT.JTIP) am *= lerp(0.35, 1, sm(-12, 40, w)); }      /* 突堤後面浪比較小 */
          for (let q = ys; q < e; q++) { const m = nw++; wI[m] = q * W + i; wK[m] = wat; wC[m * 3] = r; wC[m * 3 + 1] = g; wC[m * 3 + 2] = bl; wS[m] = s; wU[m] = U(x, y); wV[m] = U(x, co); wA[m] = am; wR[m] = ((xi * 1.3 | 0) & 255) << 8 | ((y * 1.7 | 0) & 255); }
        }
        YB[i] = ys;
      }
    }
  }
  const WV = new Float32Array(1024), SW = new Float32Array(1024); for (let i = 0; i < 1024; i++) { WV[i] = Math.pow(0.5 + 0.5 * Math.cos(i / 1024 * TAU), 4); SW[i] = swash(i / 1024); }
  function water(t, F, A) {
    const o1 = (t * 7) | 0;
    for (let m = 0; m < nw; m++) {
      const m3 = m * 3, s = wS[m], a = A * wA[m] * cl((F - wU[m] + UP) * 1.6), n = RT[(wR[m] + o1) & 65535]; let r = wC[m3], g = wC[m3 + 1], b = wC[m3 + 2], f = 0;
      const wash = a > 0.01 && s < 8 ? RUN * a * SW[((F - wV[m] + 64) * 1024 | 0) & 1023] : 0;
      if (wK[m] === 3) { const q = s + wash; if (q > 0 && wash > 0) { const o = 0.42; r = lerp(r, 132, o); g = lerp(g, 196, o); b = lerp(b, 206, o); f = q < 5 ? 0.92 : cl(0.5 - q / 40) * (n > 0.45 ? 1 : 0.35); } else if (s > -2.5) f = 0.45; }
      else {
        let l = 1 + 0.045 * (n - 0.5);
        if (a > 0.01) { const ph = ((wU[m] - F + 64) * 1024 | 0) & 1023, h = WV[ph]; l += a * (0.5 * (WV[(ph + 990) & 1023] - WV[(ph + 60) & 1023]) + 0.16 * h);
          f = a * (s < 34 ? (h * (0.8 + 0.5 * n) - 0.45) * 2 : (h * (0.86 + 0.28 * n) - 0.93) * 3.2); if (s < 26) { const u = (1 - s / 26) * 0.35 * a; r = lerp(r, 204, u); g = lerp(g, 186, u); b = lerp(b, 142, u); } }
        if (s < 2.5) f = Math.max(f, 0.5); r *= l; g *= l; b *= l;
      }
      if (f > 0) { if (f > 0.93) f = 0.93; r += (246 - r) * f; g += (252 - g) * f; b += (250 - b) * f; }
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

  /* ═══ 桌面、水槽後半（靜態） ═══ */
  const back = layer(960, 540, g => {
    g.fillStyle = grad(g, 0, 80, [[0, '#10271f'], [1, '#1b3b30']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = grad(g, 74, 540, [[0, '#553c27'], [0.45, '#6d4e33'], [1, '#46311f']]); g.fillRect(0, 74, 960, 466); g.fillStyle = 'rgba(255,226,180,0.25)'; g.fillRect(0, 74, 960, 2);
    for (let i = 0; i < 120; i++) { const y = 80 + 460 * Math.pow(hash(i), 0.9), x = hash(i + 50) * 960, w = 90 + hash(i + 90) * 300; g.strokeStyle = `rgba(32,20,11,${0.1 + 0.14 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 5 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
    g.fillStyle = 'rgba(18,11,6,0.45)'; poly(g, [[XA - 12, 508], [XB + 12, 508], [sx(XB, 1) + 12, 150], [sx(XA, 1) - 12, 150]]); g.fill();
    g.fillStyle = 'rgba(190,228,238,0.2)'; poly(g, [P(XA, YK, FL), P(XB, YK, FL), P(XB, YK, RIM), P(XA, YK, RIM)]); g.fill();
    g.strokeStyle = 'rgba(222,244,250,0.85)'; g.lineWidth = 3; line(g, [P(XA, YK, 0), P(XA, YK, RIM), P(XB, YK, RIM), P(XB, YK, 0)]);
  });
  /* 前面玻璃裡：水和底下薄薄一層沙 */
  const front = layer(960, 540, g => {
    const y0 = WY, y1 = WY - FL; g.fillStyle = grad(g, y0, y1, [[0, '#3f97c8'], [1, '#1c5f94']]); g.fillRect(XA, y0, XB - XA, y1 - y0);
    g.fillStyle = '#c39a62'; g.beginPath(); g.moveTo(XA, y1); for (let x = XA; x <= XB; x += 8) g.lineTo(x, y1 - 7 - 3 * n2(x / 40, 7)); g.lineTo(XB, y1); g.fill();
    for (let i = 0; i < 500; i++) { g.fillStyle = i & 1 ? 'rgba(96,66,38,0.5)' : 'rgba(250,226,180,0.7)'; g.fillRect(XA + 2 + hash(i) * (XB - XA - 5), y1 - 7 + 6 * hash(i + 600), 1.8, 1.4); }
    g.strokeStyle = '#d8f4ff'; g.lineWidth = 2.6; line(g, [[XA, y0], [XB, y0]]);
    g.fillStyle = 'rgba(214,240,248,0.09)'; g.fillRect(XA, WY - FR, XB - XA, FR - FL); g.fillStyle = 'rgba(255,255,255,0.12)'; [[690, 34], [738, 12]].forEach(([X, q]) => { poly(g, [[X + 26, WY - FR + 2], [X + 26 + q, WY - FR + 2], [X + q, y1 - 2], [X, y1 - 2]]); g.fill(); });
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(222,244,250,0.8)'; g.lineWidth = 3; line(g, [[XA, WY - FR], P(XA, YK, RIM)]); line(g, [[XB, WY - FR], P(XB, YK, RIM)]);
    g.strokeStyle = 'rgba(230,248,253,0.92)'; g.lineWidth = 4.5; g.strokeRect(XA, WY - FR, XB - XA, FR - FL);
  });

  /* ═══ 造浪板：斜斜一整片，沿著浪前進的方向前後推 ═══ */
  function paddle(c, F, A) {
    const k = 5 * A * Math.sin(TAU * (F - UP)), q = (x, h, o) => P(x + (k + o) * 0.25, pad(x) - (k + o) * 0.97, h), a = XA + 6, b = XB - 8, H = 26;
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(40,58,62,0.75)'; c.lineWidth = 1.3;
    c.fillStyle = 'rgba(12,40,58,0.28)'; poly(c, [q(a, 0, 0), q(b, 0, 0), q(b, 0, -14), q(a, 0, -14)]); c.fill();
    c.fillStyle = grad(c, XA, XB, [[0, '#b9c8ca'], [0.5, '#d3dedf'], [1, '#a5b6b9']], 1); poly(c, [q(a, H, 0), q(b, H, 0), q(b, 0, 0), q(a, 0, 0)]); c.fill(); c.stroke();
    c.fillStyle = '#f2f7f6'; poly(c, [q(a, H, 12), q(b, H, 12), q(b, H, 0), q(a, H, 0)]); c.fill(); c.stroke();
    /* 推動造浪板的馬達和連桿（和板子垂直） */
    const x = 214, e = q(x, 14, 0), m = [x - 22, 396]; c.lineCap = 'round'; c.strokeStyle = '#3a4a4d'; c.lineWidth = 11; line(c, [m, e]); c.strokeStyle = '#dfe8e8'; c.lineWidth = 6; line(c, [m, e]); c.lineCap = 'butt';
    c.fillStyle = '#5b6a6d'; c.beginPath(); c.arc(e[0], e[1], 7, 0, TAU); c.fill(); c.strokeStyle = '#26363a'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = grad(c, 380, 416, [[0, '#ffa066'], [0.4, '#ef7a38'], [1, '#a94c1b']]); e_rr(c, m[0] - 46, 382, 92, 34, 8); c.fill(); c.strokeStyle = '#5e2c12'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(94,44,18,0.55)'; for (let i = 0; i < 5; i++) c.fillRect(m[0] - 34 + i * 8, 390, 3, 18);
    c.fillStyle = '#e8eeee'; c.beginPath(); c.arc(m[0] + 26, 399, 11, 0, TAU); c.fill(); c.stroke(); const g = TAU * F; c.fillStyle = '#5b6a6d'; c.beginPath(); c.arc(m[0] + 26 + 6 * Math.cos(g), 399 + 6 * Math.sin(g), 3.4, 0, TAU); c.fill();
  }

  /* ═══ 突堤：塑膠板（平放在沙灘上 → 轉直、立起來 → 插進沙裡） ═══ */
  const PL = JT.JTIP - 56, PH = 44, PT = 14;
  function plate(c, L, t) {
    const q = L.jIn ? 1 : cl((800 - L.plate.x) / (800 - CX)), k = sm(0, 0.75, q), yaw = Math.PI / 2 * (1 - k), rol = Math.PI / 2 * (1 - k), up = 36 * Math.sin(Math.PI * Math.min(1, q)), dn = sm(0.7, 1, q);
    const e1 = [Math.sin(yaw), Math.cos(yaw), 0], n = [Math.cos(yaw), -Math.sin(yaw), 0], cr = Math.cos(rol), sr = Math.sin(rol), e2 = [n[0] * cr, n[1] * cr, sr], e3 = [n[0] * sr, n[1] * sr, cr];
    const cx = lerp(722, CX, k), cy = lerp(88, 56 + PL / 2, k) + 44 * Math.sin(Math.PI * q), ch = lerp(38, PH / 2, dn * 1) + up, hs = [PL / 2, PT / 2, PH / 2];
    const V = (a, b, d) => { const o = [a * hs[0], b * hs[1], d * hs[2]]; return P(cx + o[0] * e1[0] + o[1] * e2[0] + o[2] * e3[0], cy + o[0] * e1[1] + o[1] * e2[1] + o[2] * e3[1], ch + o[1] * e2[2] + o[2] * e3[2]); };
    const Fc = [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2]].map(([s, a]) => { const f = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => V(...(a === 0 ? [s, u, w] : a === 1 ? [u, s, w] : [u, w, s]))), N3 = [e1, e2, e3][a].map(v => v * s); return { f, n: N3, z: N3[1] * 0.55 + N3[2] * 0.8 }; }).filter(o => o.z > 0.02).sort((a, b) => a.z - b.z);
    c.save(); c.lineJoin = 'round';
    if (q < 1) { const o = 8 + up * 0.25, s = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const w = lerp(PT, PH, sr) / 2, x = cx + a * hs[0] * e1[0] + b * w * n[0], y = cy + a * hs[0] * e1[1] + b * w * n[1]; return P(x + o, y + 3, Math.max(0, hAt(L, x, y))); }); c.fillStyle = 'rgba(40,26,14,0.3)'; poly(c, s); c.fill(); }
    else { const w = CX + PT / 2; c.fillStyle = 'rgba(30,24,18,0.3)'; const ys = [60, 100, 140, 180, 220, 260, JT.JTIP]; poly(c, [...ys.map(y => P(w, y, Math.max(0, hAt(L, w, y)))), ...ys.slice().reverse().map(y => P(w + 16, y - 3, Math.max(0, hAt(L, w + 16, y - 3))))]); c.fill();
      const a = P(CX - PT / 2, JT.JTIP, 0), b = P(CX + PT / 2, JT.JTIP, -22); c.fillStyle = 'rgba(70,96,108,0.5)'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    Fc.forEach(o => { const l = cl(0.62 + 0.36 * o.n[2] - 0.12 * o.n[0]); c.fillStyle = `rgb(${lerp(80, 226, l) | 0},${lerp(94, 233, l) | 0},${lerp(104, 236, l) | 0})`; poly(c, o.f); c.fill(); c.strokeStyle = '#3f4d54'; c.lineWidth = 1.6; c.stroke(); });
    if (q >= 1) { const a = P(CX - PT / 2 - 2, JT.JTIP, 0), b = P(CX + PT / 2 + 2, JT.JTIP, 0); c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 2.5 + Math.sin(t * 3) * 0.5; line(c, [a, b]); }
    c.restore();
  }

  /* ═══ 沙粒：斜上、直下，一步一步往右；節奏和到岸的浪同步 ═══ */
  const LIM = JT.JX - PT / 2 - 7;
  const go = f => (f < 0.5 ? Math.sin(f * Math.PI) : 1);
  function pos(L, x0, F) { const p0 = -U(x0, JT.SH), n0 = Math.floor(p0), f0 = p0 - n0; let ps = p0 + F / (1 + ST * SL / LM), x = 0, f = 0;
    for (let i = 0; i < 2; i++) { const b = i ? ps + (jtShore(L, Math.min(x, XB)) - JT.SH) / LM * (L.jIn && x > JT.JX ? 1 : 0) : ps, k = Math.floor(b); f = b - k; x = x0 + ST * (k - n0 + go(f) - go(f0)); } return { x, f }; }
  const NG = 12, RX = i => 72 + i * 33 + 8 * (hash(i + 7) - 0.5), F6 = 6 * FQ, CALM = { p: 0, jIn: 0 }, held = Array.from({ length: NG }, (_, i) => pos(CALM, RX(i), F6).x < LIM);
  function red(L, i, F) { const q = pos(L, RX(i), F); let x = q.x, u = swash(q.f), stop = false; if (L.jIn && held[i] && x > LIM - (i % 4) * 11) { x = LIM - (i % 4) * 11; u = 0.12 + 0.2 * (i % 3); stop = true; } if (F <= 0) u = 0.35; return { x, y: jtShore(L, x) + 2 - (RUN - 4) * u, stop }; }
  const at = (L, x, y) => P(x, y, Math.max(0, hAt(L, x, y)) + 1.5);
  function dot(c, q, r, col, ed, a) { c.globalAlpha = cl(a); c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); c.strokeStyle = ed; c.lineWidth = 1.2; c.stroke(); }
  function grains(c, L, F) {
    c.save();
    /* 一般的沙粒：左邊的走到突堤就停住、堆起來；右邊的一直被帶走，也越來越少 */
    if (F > 0) for (let i = 0; i < 90; i++) { const side = L.jIn && i % 2, x0 = side ? CX + 14 + 180 * hash(i + 200) : XA + 8 + 700 * hash(i + 200) * (L.jIn ? 0.5 : 1), cyc = 9, f = F + cyc * hash(i + 300), n = f % cyc, q = pos(L, x0, n); if (q.x > XB - 8) continue; let x = q.x, a = Math.min(1, n * 2, (cyc - n) * 1.5) * Math.min(1, F); if (L.jIn && !side && x > LIM) x = LIM - 10 * hash(i + 400); if (side) a *= 1 - 0.5 * L.p; const y = jtShore(L, x) + 6 - (RUN - 2) * swash(q.f) * (0.5 + 0.5 * hash(i + 500)); dot(c, at(L, x, y), 2.5, '#ffe3a6', 'rgba(92,56,24,0.85)', a); }
    c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
    if (F > 0) [1, 4, 7, 10].forEach(i => { if (red(L, i, F).stop) return; const p = []; for (let f = Math.max(0.02, F - 2.6); f <= F; f += 0.05) { const q = red(L, i, f); if (q.x > XB - 10) return; p.push(at(L, q.x, q.y)); } if (p.length < 2) return; c.strokeStyle = 'rgba(90,20,14,0.55)'; c.lineWidth = 4.5; line(c, p); c.strokeStyle = '#ffd0c8'; c.lineWidth = 2.2; line(c, p); });
    for (let i = 0; i < NG; i++) { const q = red(L, i, F); if (q.x > XB - 8) continue; const s = at(L, q.x, q.y), a = (XB - 8 - q.x) / 20; dot(c, s, 5.6, '#f0392d', '#ffffff', a); }
    c.restore();
  }
  /* 原本的海岸線（像一條拉直的紅線，不跟著沙面起伏，才好比較） */
  function dash(c) { const p = []; for (let x = XA + 3; x <= XB - 3; x += 4) p.push(P(x, JT.SH, 1)); c.save(); c.setLineDash([11, 8]); c.strokeStyle = 'rgba(70,16,10,0.6)'; c.lineWidth = 6; line(c, p); c.strokeStyle = '#ff4a3d'; c.lineWidth = 3.4; line(c, p); c.restore(); }

  /* ═══ 量寬度 ═══ */
  function measure(c, L, k) {
    fade(c, k, () => { const w0 = (JT.SH - JT.Y0T) / JT.PX;
      JT.MX.forEach((x, i) => { const s = jtShore(L, x), w = (s - JT.Y0T) / JT.PX, d = w - w0, a = P(x, YK, 34), b0 = P(x, s, 2), b = [lerp(a[0], b0[0], k), lerp(a[1], b0[1], k)];
        [['rgba(13,32,26,0.9)', 9], [C.yellow, 4.5]].forEach(([col, lw]) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; line(c, [a, b]); line(c, [[a[0] - 15, a[1]], [a[0] + 15, a[1]]]); line(c, [[b[0] - 15, b[1]], [b[0] + 15, b[1]]]); }); c.lineCap = 'butt';
        const n = Math.abs(d).toFixed(1); T(c, i ? L_(`右邊 ${w.toFixed(1)} cm（－${n}）`, `Right ${w.toFixed(1)} cm (−${n})`) : L_(`左邊 ${w.toFixed(1)} cm（＋${n}）`, `Left ${w.toFixed(1)} cm (+${n})`), i ? 700 : 258, i ? 252 : 268, i ? C.cyan : C.sand, 28, 330, 1); });
      T(c, L_(`原本兩邊都是 ${w0.toFixed(1)} cm`, `Both started at ${w0.toFixed(1)} cm`), 480, 28, C.yellow, 30, 700); });
  }

  /* ═══ 組合 ═══ 沒有在造浪的時候，浪再走完一個波就慢慢停下來（紅色沙粒也停在原地） */
  let A = 0, glide = 0;
  function draw(c, t, dt, L) {
    const cur = L.cur ? L.cur.n : '', run = cur === 'drift' || cur === 'build', F = L.gt * FQ; if (F === 0 && !run) { A = 0; glide = 1; }
    if (run) { glide = 0; A += (L.wave - A) * Math.min(1, dt * 6); } else { glide = Math.min(1, glide + dt / 1.3); A = Math.max(0, Math.min(A, 1) - dt / 1.2); }
    const Fw = F + glide * (2 - glide), meas = cur === 'meas' || L.seen.meas, mk = meas ? (cur === 'meas' ? sm(0, 0.7, t - L.cur.t0) : 1) : 0;
    boxes.length = 0; c.save(); c.drawImage(back, 0, 0, 960, 540); field(L); water(t, Fw, A); c.drawImage(HC, 0, 0);
    dash(c); grains(c, L, F); if (L.jIn || L.plate.x < 800) { plate(c, L, t); paddle(c, Fw, A); } else { paddle(c, Fw, A); plate(c, L, t); }
    c.drawImage(front, 0, 0, 960, 540);
    /* 沙往哪裡走 */
    const sand = (x0, x1, a) => fade(c, a, () => { const g = 6 * Math.sin(t * 3), p = P(x0 + g, 100, 32), q = P(x1 + g, 100, 32); arrow(c, p[0], p[1], q[0], q[1], C.yellow, 13); });
    if (!meas) { if (!L.jIn) sand(150, 420, sm(1.5, 3.5, F)); else { sand(200, 440, 1); sand(570, 810, 1); } }
    if (!meas) fade(c, A, () => { const a = P(640, 392, 0), b = P(640 + 130 * SL, 262, 0); arrow(c, a[0], a[1], b[0], b[1], '#d8f6ff', 14); T(c, L_('浪斜著打上來', 'Slanted waves'), 786, 300, C.cyan, 28, 236, 1); });
    /* 標題 */
    if (meas) measure(c, L, mk);
    else if (!L.jIn) { if (F > 0 && L.plate.x >= 800) fade(c, sm(1.5, 3.5, F), () => T(c, L_('沙沿著海岸，一步一步往右移', 'Sand steps to the right along the coast'), 480, 28, C.yellow, 32, 900)); }
    else { fade(c, sm(0.38, 0.5, L.p), () => T(c, L_('左邊：沙被擋住，變寬', 'Left: sand is blocked, wider'), 244, 28, C.sand, 30, 440)); fade(c, sm(0.58, 0.7, L.p), () => T(c, L_('右邊：沒有沙補充，變窄', 'Right: no new sand, narrower'), 716, 28, C.cyan, 30, 440)); }
    /* 名稱 */
    if (!L.jIn && L.plate.x >= 800) { if (F === 0) T(c, L_('沙灘', 'Beach'), 270, 118, C.white, 30, 200); T(c, L_('突堤（塑膠板）', 'Jetty (plastic plate)'), 712, 128, C.white, 26, 300); }
    else if (L.jIn) T(c, L_('突堤', 'Jetty'), CX + (tr(0, 1) ? 58 : 48), 288, C.white, 28, 110);
    if (A < 0.05 && !meas) T(c, L_('水', 'Water'), 760, 290, C.cyan, 30, 120);
    T(c, L_('造浪板', 'Wave paddle'), 330, 400, C.white, 28, 180);
    T(c, L_('紅色虛線＝原本的海岸線', 'Red dashes = original shoreline'), 480, 521, C.red, 26, 700); c.restore();
  }
  draw.boxes = boxes;
  const cfg = LABS.jt.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: 130, y: 296, w: 296, h: 128 };
  cfg.flow[2].zone = { x: 580, y: 52, w: 242, h: 72 };
  cfg.flow[3].zone = { x: 300, y: 62, w: 360, h: 170 };
  field(LABS.jt);
})();
