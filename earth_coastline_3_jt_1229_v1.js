/* earth_coastline_3｜實驗台 jt「造浪槽＋突堤」實景畫面（只換畫圖；流程、模型、讀數沿用頁面的 JT／jtShore 與 L.wave／gt／p／plate／jIn）
   透明水槽從前上方看：後面是沙灘、前面是水，造浪板斜斜橫過水槽，浪往右後方斜著打上沙灘。
   岸線位置一律由 jtShore 算出。浪：先解「波前到達時間」（水淺走得慢 → 波長變短、波峰線轉向海岸；繞過堤端 → 繞射），
   再逐格算水面起伏、打光、碎波白沫、沖上沙灘的水舌和濕沙；紅色沙粒跟著同一道水舌（斜斜上去、直直下來）。
   沙面只在 L.p 改變時重算；水面用半解析度算、再放大疊上去。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.jt || typeof JT === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#7fe3ff', sand: '#ffcf8a', red: '#ff9a8f' };
  const L_ = (zh, en) => tr(zh, en), hash = labH, cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  /* ═══ 投影：x 沿海岸、y 往海（前面）變大、h 高度（水面＝0） ═══ */
  const W = 960, IH = 500, XA = JT.X0, XB = JT.X1, CX = JT.JX, YK = JT.Y0T, YF = 490, CV = 0.1, WY = 446, DZ = 346, RIM = 40, FR = 22, FL = -54;
  const v_ = y => (YF - y) / (YF - YK), sx = (x, v) => CX + (x - CX) * (1 - CV * v), P = (x, y, h) => { const v = v_(y); return [sx(x, v), WY - h - v * DZ]; };
  /* 浪：造浪板 y ＝ PY0 ＋ SL·x 斜斜橫過水槽；LM＝造浪板旁的波長；FQ＝每秒幾個波；ST＝沙粒一個波往右走多遠；RUN＝水舌大約衝多高 */
  const SL = 0.24, LM = 84, PY0 = 268, pad = x => PY0 + SL * x, NA = Math.hypot(SL, 1), FQ = 1, ST = 42, RUN = 40, F6 = 6 * FQ, REST = 6;

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };

  /* ═══ 沙面高度 ═══ s＝離岸線多遠（往海為正）；e＝被挖掉的程度（沙灘變陡） */
  const hgt = (s, e) => (s < 0 ? 33 * (1 - Math.exp(s / lerp(46, 17, e))) : -49 * (1 - Math.exp(-s / lerp(88, 60, e))));
  const ero = (p, x) => (x > CX ? p * Math.exp(-(x - CX) / 210) : 0);
  const hAt = (L, x, y) => hgt(y - jtShore(L, x), ero(L.p, x));

  /* ═══ 波前到達時間 TT（單位：波）═══ |∇T|＝1／(波長)；水越淺走得越慢。造浪板是起點，突堤是牆，浪自然繞過堤端 */
  const G = 4, GW = (XB - XA) / G + 1, GH = (YF - YK) / G + 1, GN = GW * GH, JC = (CX - XA) / G;
  function solve(p, jet) {
    const T = new Float32Array(GN).fill(1e3), cost = new Float32Array(GN), fix = new Uint8Array(GN), LL = { p };
    for (let i = 0; i < GW; i++) { const x = XA + i * G, co = jtShore(LL, x), e = ero(p, x);
      for (let j = 0; j < GH; j++) { const y = YK + j * G, m = j * GW + i, d = -hgt(y > JT.JTIP ? lerp(y - co, y - JT.SH, sm(JT.JTIP, JT.JTIP + 40, y)) : y - co, e), c = Math.max(0.58, Math.sqrt(Math.min(1, Math.max(0, d) / 34))), q = (pad(x) - y) / NA; cost[m] = G / (LM * c); if (q < G * 1.5) { T[m] = q / (LM * c); fix[m] = 1; } if (jet && i === JC && y <= JT.JTIP) { T[m] = 1e3; fix[m] = 1; } } }
    for (let s = 0; s < 8; s++) { const ix = s & 1, iy = !(s & 2);
      for (let jj = 0; jj < GH; jj++) { const j = iy ? GH - 1 - jj : jj; for (let ii = 0; ii < GW; ii++) { const i = ix ? GW - 1 - ii : ii, m = j * GW + i; if (fix[m]) continue;
        const a = Math.min(i ? T[m - 1] : 1e3, i < GW - 1 ? T[m + 1] : 1e3), b = Math.min(j ? T[m - GW] : 1e3, j < GH - 1 ? T[m + GW] : 1e3), f = cost[m], d = Math.abs(a - b), t = d >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - d * d)) / 2; if (t < T[m]) T[m] = t; } } }
    if (jet) for (let j = 0; j < GH; j++) { const m = j * GW + JC; if (T[m] > 900) T[m] = T[m - 1]; }
    for (let s = 0; s < 3; s++) { const o = T.slice(); for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) { if (jet && YK + j * G <= JT.JTIP + G && Math.abs(i - JC) <= 1) continue; const m = j * GW + i; T[m] = (o[m] * 4 + (o[m - 1] + o[m + 1] + o[m - GW] + o[m + GW]) * 2 + o[m - GW - 1] + o[m - GW + 1] + o[m + GW - 1] + o[m + GW + 1]) / 16; } }
    return T;
  }
  const NP = 8, T0 = solve(0, 0), TJ = []; for (let i = 0; i <= NP; i++) TJ.push(solve(i / NP, 1));
  function tAt(T, x, y) { let u = (x - XA) / G, v = (y - YK) / G; u = u < 0 ? 0 : u > GW - 1.001 ? GW - 1.001 : u; v = v < 0 ? 0 : v > GH - 1.001 ? GH - 1.001 : v; let i = u | 0; const j = v | 0, f = u - i, g = v - j, m = j * GW + i; return (T[m] * (1 - f) + T[m + 1] * f) * (1 - g) + (T[m + GW] * (1 - f) + T[m + GW + 1] * f) * g; }
  /* 突堤後面（下游側）浪比較小：離堤端的直射範圍越遠越小 */
  const shel = (x, y) => (x < CX || y > JT.JTIP + 30 ? 1 : lerp(1, lerp(0.34, 1, sm(-25, 95, x - CX - SL * (JT.JTIP - y))), sm(JT.JTIP + 30, JT.JTIP - 20, y)));

  /* ═══ 材質：平滑雜訊、水面細紋、網狀泡沫（256×256，可無縫重複） ═══ */
  const NT = new Float32Array(65536), RXx = new Float32Array(65536), RY = new Float32Array(65536), LC = new Float32Array(65536);
  { const oct = (n, o) => { const g = 256 / n, r = new Float32Array(65536); for (let y = 0; y < 256; y++) { let v = y / g; const j = v | 0; v -= j; v = v * v * (3 - 2 * v); const a = (j * 131 + o) & 65535, b = (((j + 1) % n) * 131 + o) & 65535; for (let x = 0; x < 256; x++) { let u = x / g; const i = u | 0, k = (i + 1) % n; u -= i; u = u * u * (3 - 2 * u); r[y << 8 | x] = (RT[(a + i * 7) & 65535] * (1 - u) + RT[(a + k * 7) & 65535] * u) * (1 - v) + (RT[(b + i * 7) & 65535] * (1 - u) + RT[(b + k * 7) & 65535] * u) * v; } } return r; };
    const a = oct(16, 11), b = oct(32, 5003), c = oct(64, 21001), d = oct(128, 40009); for (let i = 0; i < 65536; i++) NT[i] = a[i] * 0.52 + b[i] * 0.28 + c[i] * 0.14 + d[i] * 0.06;
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y << 8 | x, f = q => b[q] * 0.5 + c[q] * 0.35 + d[q] * 0.13; RXx[i] = f(y << 8 | (x + 1) & 255) - f(y << 8 | (x + 255) & 255); RY[i] = f(((y + 1) & 255) << 8 | x) - f(((y + 255) & 255) << 8 | x); }
    /* 泡沫網：每個點到「最近兩個泡泡中心」的距離差，差很小的地方就是泡沫的網線 */
    const cell = (n, o) => { const g = 256 / n, X = new Float32Array(n * n), Y = new Float32Array(n * n), r = new Float32Array(65536); for (let i = 0; i < n * n; i++) { X[i] = RT[(o + i * 2) & 65535]; Y[i] = RT[(o + i * 2 + 1) & 65535]; }
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const wx = x + (b[y << 8 | x] - 0.5) * g * 1.3, wy = y + (b[((y + 90) & 255) << 8 | x] - 0.5) * g * 1.3, u = wx / g, v = wy / g, i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const m = ((j + q + n) % n) * n + (i + p + n) % n, dx = i + p + X[m] - u, dy = j + q + Y[m] - v, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } r[y << 8 | x] = Math.sqrt(d2) - Math.sqrt(d1); } return r; };
    const p = cell(15, 100), q = cell(34, 9000); for (let i = 0; i < 65536; i++) LC[i] = cl(Math.min(p[i] * 1.5, 0.16 + q[i] * 1.5) * 0.75 + (0.62 - a[i]) * 0.9 + 0.1); }

  /* ═══ 波形：a＝波峰經過後過了幾個波。越淺越尖、前坡越陡（4 級） ═══ */
  const PN = 1024, PS = 4, PHt = new Float32Array(PN * PS), PD = new Float32Array(PN * PS);
  for (let q = 0; q < PS; q++) { const k = q / (PS - 1), w = lerp(0.46, 0.17, k), e = lerp(1.15, 2.1, k); let s = 0; for (let i = 0; i < PN; i++) { const a = i / PN, u = a > 1 - w ? (1 - a) / w : a / (1 - w); s += PHt[q * PN + i] = Math.pow(0.5 + 0.5 * Math.cos(Math.PI * u), a > 1 - w ? lerp(1.15, 1.3, k) : e); } s /= PN; for (let i = 0; i < PN; i++) PHt[q * PN + i] -= s; for (let i = 0; i < PN; i++) PD[q * PN + i] = (PHt[q * PN + ((i + 6) & 1023)] - PHt[q * PN + ((i - 6) & 1023)]) * PN / 12; }
  const SP = new Float32Array(1025); for (let i = 0; i < 1025; i++) SP[i] = Math.pow(i / 1024, 60);

  /* ═══ 高度場 → 畫面 ═══ 沙和靜止的水畫在 HC；會動的水（半解析度）另外記下每個點的資料 */
  const NR = 400, N = W * NR, i0 = new Int16Array(NR), i1 = new Int16Array(NR), VX = new Float32Array(N), TX = new Float32Array(N), TB = new Float32Array(N);
  for (let j = 0; j < NR; j++) { const v = j / (NR - 1), k = 1 - CV * v, y = YF - v * (YF - YK); i0[j] = Math.ceil(sx(XA, v)); i1[j] = Math.floor(sx(XB, v));
    for (let i = i0[j]; i <= i1[j]; i++) { const p = j * W + i, x = CX + (i - CX) / k, m = RT[(i * 7919 + j * 104729) & 65535], e = RT[(i * 3571 + j * 7867 + 77) & 65535], n = n2(x / 26, y / 15); VX[p] = x; TX[p] = 0.89 + 0.15 * n + (m < 0.12 ? -0.2 : m > 0.89 ? 0.15 : (e - 0.5) * 0.1); TB[p] = (n - 0.5) * 3 + (n2(x / 6, y / 4) - 0.5) * 1.4; } }
  const cvs = (w, h) => { const m = document.createElement('canvas'); m.width = w; m.height = h; return m; };
  const HC = cvs(W, IH), HG = HC.getContext('2d'), IMG = HG.createImageData(W, IH), px = new Uint32Array(IMG.data.buffer);
  const HW = W / 2, HH = IH / 2, MX = HW * HH, OC = cvs(HW, HH), OG = OC.getContext('2d'), OI = OG.createImageData(HW, HH), ox = new Uint32Array(OI.data.buffer), WET = new Float32Array(MX), OWN = new Int32Array(MX);
  const YB = new Int16Array(W), pa = new Float32Array(W), f32 = () => new Float32Array(MX), a32 = () => new Float32Array(1024);
  /* 兩份資料輪流用：一份在畫面上、一份慢慢算新的岸線（分幾格算完再換上，iPad 才不會卡） */
  const mk = () => ({ nw: 0, y0: HH, y1: 0, wI: new Int32Array(MX), wK: new Uint8Array(MX), wC: new Float32Array(MX * 3), wS: f32(), wT: f32(), wGx: f32(), wGy: f32(), wA: f32(), wSB: f32(), wX: new Int16Array(MX), wY: new Int16Array(MX), cs: a32(), TS: a32(), AS: a32() });
  let D = mk(), B = mk(), job = null, key = ''; const ce = a32();
  const FT_ = a32(), TU = a32(), DR = a32(), KI = new Int32Array(1024), TT = new Float32Array(GN), TX_ = new Float32Array(GN), TY_ = new Float32Array(GN);
  const EX = new Float32Array(4097); for (let i = 0; i < 4097; i++) EX[i] = Math.exp(-i / 256); const ex = v => (v >= 16 ? 0 : EX[v * 256 | 0]);
  const pack = (r, g, b, a) => ((a === undefined ? 255 : a) << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0;
  function field(L) {
    const k2 = Math.round(L.p * 250) + '|' + L.jIn, big = !key || (key.split('|')[1] !== k2.split('|')[1]) || Math.abs(+key.split('|')[0] - L.p * 250) > 25;
    if (big) { start(L); rows(NR); key = k2; return; }
    if (!job) { if (k2 === key) return; key = k2; start(L); }
    rows(56);
  }
  function start(L) {
    const p = L.p, jIn = L.jIn; job = { j: 0, p, jIn }; px.fill(0); YB.fill(IH - 1); OWN.fill(0); B.nw = 0; B.y0 = HH; B.y1 = 0;
    if (jIn) { const q = p * NP, i = Math.min(NP - 1, q | 0), f = q - i, a = TJ[i], b = TJ[i + 1]; for (let m = 0; m < GN; m++) TT[m] = a[m] + (b[m] - a[m]) * f; } else TT.set(T0);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const m = j * GW + i; let a = i ? m - 1 : m, b = i < GW - 1 ? m + 1 : m; if (jIn && YK + j * G <= JT.JTIP + G) { if (i === JC - 1 || i === JC) b = i === JC ? m - 1 : m, a = i === JC ? m - 2 : m - 1; if (i === JC + 1) a = m; } TX_[m] = (TT[b] - TT[a]) / ((b - a) * G); const c = j ? m - GW : m, d = j < GH - 1 ? m + GW : m; TY_[m] = (TT[d] - TT[c]) / ((d - c) / GW * G); }
    const LL = { p, jIn }; for (let x = 0; x < 1024; x++) { const co = B.cs[x] = jtShore(LL, x); ce[x] = ero(p, x); B.TS[x] = tAt(TT, jIn && x >= CX - 5 && x <= CX + 5 ? (x < CX ? CX - 5 : CX + 5) : x, co); B.AS[x] = jIn ? shel(x, co) : 1; }
  }
  function rows(cnt) {
    const { p: pr, jIn } = job, { cs, wI, wK, wC, wS, wT, wGx, wGy, wA, wSB, wX, wY } = B, end = Math.min(NR, job.j + cnt); let nw = B.nw;
    for (let j = job.j; j < end; j++) {
      const v = j / (NR - 1), y = YF - v * (YF - YK), a = i0[j], b = i1[j], hf = y > JT.JTIP - 10 ? hgt(y - JT.SH, 0) : 0, mf = sm(JT.JTIP - 10, JT.JTIP + 50, y), gj = Math.min(GH - 2, (y - YK) / G | 0), gg = (y - YK) / G - gj; let last = 0;
      for (let i = a; i <= b; i++) {
        const p = j * W + i, x = VX[p], xi = x + 0.5 | 0, co = cs[xi], s = y - co, tx = TX[p], ee = ce[xi]; let h = s < 0 ? 33 * (1 - ex(-s / (46 - 29 * ee))) : -49 * (1 - ex(s / (88 - 28 * ee))); if (mf > 0) h += (hf - h) * mf; if (h > 3) h += TB[p] * (h > 11 ? 1 : (h - 3) / 8);
        const fresh = pr > 0 && x < CX && s < 6 && y > JT.SH - 4 ? cl((co - JT.SH) / 12) * cl((y - JT.SH + 4) / 8) : 0;      /* 新堆的沙：顏色淺一點 */
        let r = (206 + 22 * fresh) * tx, g = (166 + 24 * fresh) * tx, bl = (112 + 26 * fresh) * tx, wat = 0;
        if (h < 0) wat = 1; else if (s > -RUN * 1.4) wat = 3; if (s > -14) { const q = 1 - 0.26 * sm(-14, 1, s); r *= q; g *= q; bl *= q; }      /* 水邊的沙本來就濕濕的 */
        let dx = i > a ? h - last : 0, dz = j > 0 ? h - pa[i] : 0; last = h; pa[i] = h; dx = dx > 4 ? 4 : dx < -4 ? -4 : dx; dz = dz > 5 ? 5 : dz < -5 ? -5 : dz;
        let l = 0.97 + dx * 0.13 - dz * 0.1; l = l < 0.45 ? 0.45 : l > 1.2 ? 1.2 : l; r *= l; g *= l; bl *= l;
        let d = 0; if (wat === 1) { d = -h; h = 0; }
        let ys = Math.round(WY - h - v * DZ), e = YB[i]; if (j === 0) e = ys + 1; else if (e === IH - 1) e = ys + 3; if (ys < 0) ys = 0; if (ys >= e) continue; YB[i] = ys;
        if (wat === 1) { const t0 = ex(d / 17), o = (0.2 + 0.8 * (1 - t0)) * (d > 2.25 ? 1 : 0.25 + d / 3); r += (24 + 68 * t0 - r) * o; g += (98 + 86 * t0 - g) * o; bl += (150 + 44 * t0 - bl) * o; }
        const c = pack(r, g, bl); for (let q = ys; q < e; q++) px[q * W + i] = c;
        if (wat && !(i & 1) && y < pad(x) - 5) for (let q = (ys + 1) >> 1; q * 2 < e; q++) { const at = q * HW + (i >> 1); if (OWN[at]) continue; const m = nw++; OWN[at] = 1; if (q < B.y0) B.y0 = q; if (q > B.y1) B.y1 = q; wI[m] = at; wK[m] = wat; wC[m * 3] = r; wC[m * 3 + 1] = g; wC[m * 3 + 2] = bl; wS[m] = s; wX[m] = xi; wY[m] = y;
          if (wat === 1) { let u = (x - XA) / G; if (jIn && y <= JT.JTIP + G) { if (x < CX && u > JC - 1) u = JC - 1; else if (x >= CX && u < JC + 1) u = JC + 1; } const gi = u > GW - 1.001 ? GW - 2 : u | 0, f = u - gi, n = gj * GW + gi, w0 = (1 - f) * (1 - gg), w1 = f * (1 - gg), w2 = (1 - f) * gg, w3 = f * gg; wT[m] = TT[n] * w0 + TT[n + 1] * w1 + TT[n + GW] * w2 + TT[n + GW + 1] * w3; wGx[m] = TX_[n] * w0 + TX_[n + 1] * w1 + TX_[n + GW] * w2 + TX_[n + GW + 1] * w3; wGy[m] = TY_[n] * w0 + TY_[n + 1] * w1 + TY_[n + GW] * w2 + TY_[n + GW + 1] * w3; const am = jIn ? shel(x, y) : 1; wA[m] = am * (s > 36 ? 1 : 0.5 + 0.5 * (s + 4) / 40); wSB[m] = 10 + 38 * am; } }
      }
    }
    job.j = end; B.nw = nw; if (end === NR) { HG.putImageData(IMG, 0, 0); const q = D; D = B; B = q; ox.fill(0); job = null; }
  }

  /* 水舌：up 衝上去（減速）、再直直退回（加速）；adv＝這道水往右帶了多遠 */
  const TP = 0.3, up = f => (f < TP ? 1 - (1 - f / TP) * (1 - f / TP) : 1 - (f - TP) * (f - TP) / ((1 - TP) * (1 - TP))), adv = f => ST * sm(0, 0.56, f);
  const row = (x, k) => { const q = ((x / 2.6) % 256 + 256) % 256, i = q | 0, f = q - i, o = ((k * 53 + 19) & 255) << 8; return NT[o | i] * (1 - f) + NT[o | (i + 1) & 255] * f; };
  /* 這一道浪在 x 這裡最高沖到哪（每一道、每一段都不一樣高） */
  const reach = (x, k) => RUN * (0.62 + 0.46 * cl((row(x * 0.8, k) - 0.22) * 1.75)) * (0.88 + 0.24 * row(x * 2.6 + 40, k + 9));
  const okW = (k, S) => k >= S.F0 && k <= S.Fs;

  function water(t, S, dt) {
    const F = S.F, Q = S.A, dry = Math.exp(-dt / 3.2), o1 = t * 5 | 0, o2 = t * 3.4 | 0, alive = Q > 0.004;
    const { nw, wI, wK, wC, wS, wT, wGx, wGy, wA, wSB, wX, wY, TS, AS, y0, y1 } = D;
    for (let x = XA; x <= XB; x++) { const e = F - TS[x], k = Math.floor(e), f = e - k; TU[x] = f; KI[x] = k; if (alive && okW(k, S)) { DR[x] = adv(f); FT_[x] = reach(x - DR[x], k) * up(f) * AS[x] * Q; } else { FT_[x] = -99; DR[x] = 0; } }
    for (let m = 0; m < nw; m++) {
      const m3 = m * 3, s = wS[m], xi = wX[m], yi = wY[m], at = wI[m], fr_ = FT_[xi]; let r = wC[m3], g = wC[m3 + 1], b = wC[m3 + 2];
      const f0 = TU[xi], sw = fr_ > -50 ? fr_ : 0;
      if (wK[m] === 3) {
        /* —— 沙灘上：濕沙＋水舌 —— */
        let we = WET[at] *= dry; const fine = NT[((yi * 1.6 + 77) & 255) << 8 | ((xi - DR[xi]) * 2.2 & 255)], q = fr_ + s + (fine - 0.5) * 7;
        let al = 0, cr = 0, cg = 0, cb = 0;
        if (q > 0) we = WET[at] = 1;
        if (we > 0.02) { const sh = we * we * (0.12 + 0.3 * NT[((yi * 2) & 255) << 8 | xi & 255]); al = 0.4 * Math.min(1, we * 1.5); cr = lerp(62, 168, sh); cg = lerp(43, 178, sh); cb = lerp(28, 178, sh); }
        if (q > 0) {
          const ret = f0 > TP ? (f0 - TP) / (1 - TP) : 0, th = q > 26 ? 1 : q / 26, af = (0.16 + 0.5 * th) * (1 - 0.6 * ret) * (q < 3 + 16 * ret ? q / (3 + 16 * ret) : 1);
          const lx = (xi - DR[xi]) * 1.5 & 255, ly = ((yi + fr_ * 0.8) * 2.1 + KI[xi] * 73) & 255, lc = LC[ly << 8 | lx], rg = RY[((yi + sw) * 2 & 255) << 8 | (xi * 1.6 & 255)];
          const li = 1 + rg * 1.1; let kr = 128 * li, kg = 178 * li, kb = 182 * li;
          const eg = (1 - ret * 1.35) * (q < 7 ? 1 - q / 7 : 0), cov = 0.8 * (1 - f0) * (1 - f0) + (eg > 0 ? eg * 0.75 : 0); let f = (cov - lc) * 3.2; f = f < 0 ? 0 : f > 0.9 ? 0.9 : f;
          kr = lerp(kr, 238, f); kg = lerp(kg, 246, f); kb = lerp(kb, 244, f); const a2 = af + (1 - af) * f, a3 = a2 + al * (1 - a2); cr = (kr * a2 + cr * al * (1 - a2)) / a3; cg = (kg * a2 + cg * al * (1 - a2)) / a3; cb = (kb * a2 + cb * al * (1 - a2)) / a3; al = a3;
        }
        ox[at] = al > 0.004 ? pack(cr, cg, cb, al * 255 | 0) : 0; continue;
      }
      /* —— 水面 —— */
      const r1 = ((yi * 1.1 + o1) & 255) << 8 | (xi * 0.62 + o2) & 255, r2 = ((yi * 1.7 - o2 + 4096) & 255) << 8 | (xi * 0.95 - o1 + 4096) & 255;
      let e = F - wT[m], h = 0, nx = 0, ny = 0, foam = 0, amp = 0, tq = 0; const rp = alive ? 0.4 + 0.4 * Q : 0.4;
      if (alive && e > S.F0 - 0.5 && e < S.Fs + 1.2) {
        let en = e < S.F0 + 0.35 ? (e - S.F0 + 0.5) / 0.85 : 1; if (e > S.Fs + 0.4) en *= (S.Fs + 1.2 - e) / 0.8;
        const wv = NT[((e * 26 + 8192) & 255) << 8 | (xi * 0.62 + 30 & 255)]; amp = en * Q * wA[m] * (0.62 + 0.76 * wv); e += (wv - 0.5) * 0.13;
        let st = 1 - (s - 12) / 95; st = st < 0 ? 0 : st > 1 ? 1 : st; const lv = st * 2.999, l0 = lv | 0, lf = lv - l0, B0 = l0 * PN, B1 = B0 + PN;
        let a = (e - Math.floor(e)) * PN | 0; h = PHt[B0 + a] * (1 - lf) + PHt[B1 + a] * lf;
        const e1 = e - wGy[m] * amp * (h > 0 ? h : 0) * 11; a = (e1 - Math.floor(e1)) * PN | 0; h = PHt[B0 + a] * (1 - lf) + PHt[B1 + a] * lf; const dh = PD[B0 + a] * (1 - lf) + PD[B1 + a] * lf, sl = -dh * amp * 13; nx = -sl * wGx[m]; ny = -sl * wGy[m];
        /* 碎波：進到碎波帶以後，波峰翻成一團白沫，往後拖出越來越稀的泡沫網 */
        const kk = Math.floor(e1), ag = e1 - kk, sb = wSB[m] * (0.72 + 0.62 * wv); let br = (sb - s) / 11; br = br < 0 ? 0 : br > 1 ? 1 : br;
        if (br > 0 && amp > 0.05) { const ww = s < 30 ? 1 - s / 30 : 0, lc = LC[(((yi + sw * 0.8 * ww) * 2.1 + kk * 73) & 255) << 8 | ((xi - DR[xi] * ww) * 1.5 & 255)]; let cov;
          if (ag > 0.9) { cov = (ag - 0.9) / 0.05; cov = cov > 1.3 ? 1.3 : cov; } else { const g1 = 1 - ag / 0.9; cov = ag < 0.1 ? 1.35 - ag * 3.4 : 1.02 * g1 * g1 * g1; }
          /* 前一道的泡沫還沒散，新的波峰就到了：白沫只從波峰往後長 */
          foam = (cov * br * Math.min(1, amp * 1.6) - lc) * 2.7; foam = foam < 0 ? 0 : foam > 0.95 ? 0.95 : foam; }
        tq = h > 0 ? h * amp * (0.35 + 0.65 * st) : 0;
      }
      nx -= RXx[r1] * rp * 1.1 + RXx[r2] * rp * 0.8; ny -= RY[r1] * rp * 1.3 + RY[r2] * rp * 0.9;
      const iv = 1 / Math.sqrt(1 + nx * nx + ny * ny), df = (0.8 - nx * 0.42 - ny * 0.42) * iv, cv_ = (0.76 + ny * 0.65) * iv; let l = 0.2 + 1.0 * df; if (l < 0.3) l = 0.3;
      r = r * l + 22 * tq; g = g * l + 74 * tq; b = b * l + 60 * tq;
      let fz = 1 - cv_; fz = fz < 0 ? 0 : fz > 1 ? 1 : fz; fz = fz * fz * 0.75; r += (186 - r) * fz; g += (222 - g) * fz; b += (232 - b) * fz;
      const hh = (0.93 - nx * 0.25 + ny * 0.1) * iv * 1.02; if (hh > 0.86) { const q = SP[hh >= 1 ? 1024 : hh * 1024 | 0] * 46 * rp; r += q; g += q; b += q; }
      if (foam > 0) { const lu = (0.8 + 0.34 * df) * (0.9 + 0.2 * NT[((yi * 4) & 255) << 8 | (xi * 3 & 255)]); r += (242 * lu - r) * foam; g += (250 * lu - g) * foam; b += (250 * lu - b) * foam; }
      if (r < 0) r = 0; ox[at] = pack(r, g, b, 255);
    }
    OG.putImageData(OI, 0, 0);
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
    const k = 5 * A * Math.sin(TAU * F), q = (x, h, o) => P(x + (k + o) * 0.25, pad(x) - (k + o) * 0.97, h), a = XA + 6, b = XB - 8, H = 26;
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

  /* ═══ 沙粒：跟著水舌斜上（減速）、直下（加速），一步一步往右 ═══ */
  const LIM = CX - PT / 2 - 7;
  const TSH = (T, L) => { const r = new Float32Array(1024); for (let x = 0; x < 1024; x++) r[x] = tAt(T, L && x >= CX && x < CX + 5 ? CX + 5 : x, jtShore(L || { p: 0 }, x)); return r; };
  const TS0 = TSH(T0), ti = (A, x) => { x = x < XA ? XA : x > XB - 1 ? XB - 1 : x; const i = x | 0; return A[i] + (A[i + 1] - A[i]) * (x - i); };
  /* 從 x0 出發，時鐘走到 F；F0 之後才有浪、Fs 之後不再有新的浪（走完手上這一步就停在水邊）；u＝在水舌裡的高低 0～1 */
  function walk(A, x0, F, F0, Fs) { let x = x0, k = Math.ceil(F0); for (let g = 0; g < 40; g++) { const f = F - k - ti(A, x); if (k > Fs || f <= 0) return { x, u: 0, f: 0 }; if (f < 1) return { x: x + adv(f), u: up(f) * sm(0, 0.12, f), f }; x += ST; k++; } return { x, u: 0, f: 0 }; }
  const NG = 12, RX = i => 72 + i * 33 + 8 * (hash(i + 7) - 0.5), X1 = Array.from({ length: NG }, (_, i) => walk(TS0, RX(i), F6 + REST, 0, F6).x), held = X1.map(x => x < LIM), lo = i => 4 + 7 * hash(i + 31);
  /* 右邊的浪小一點，沙粒也推得低一點 */
  const sy = (L, x, u, i, z) => jtShore(L, x) - lo(i) + 7 - z * (L.jIn ? D.AS[Math.min(1023, Math.max(0, x | 0))] : 1) * u;
  function red(L, i, F, S) { const q = L.jIn ? walk(D.TS, X1[i], F, S.F0, S.Fs) : walk(TS0, RX(i), F, S.F0, S.Fs); let x = q.x, u = q.u, stop = false; if (L.jIn && held[i]) { const m = Math.max(LIM - (i % 4) * 11, X1[i]); if (x > m) { u = lerp(u, 0.12 + 0.2 * (i % 3), sm(0, 16, x - m)); x = m; stop = true; } } return { x, y: sy(L, x, u, i, RUN * 0.8), stop }; }
  const at = (L, x, y) => P(x, y, Math.max(0, hAt(L, x, y)) + 1.5);
  function dot(c, q, r, col, ed, a) { c.globalAlpha = cl(a); c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); if (ed) { c.strokeStyle = ed; c.lineWidth = 1.2; c.stroke(); } }
  function grains(c, L, S) {
    const F = S.F, LF = 5; c.save();
    /* 一般的沙粒：左邊的走到突堤就停住、堆起來；右邊的一直被帶走，也越來越少 */
    if (F > S.F0) for (let i = 0; i < 44; i++) { const side = L.jIn && i % 2, x0 = side ? CX + 14 + 260 * hash(i + 200) : XA + 8 + 780 * hash(i + 200) * (L.jIn ? 0.46 : 1), b = S.F0 + LF * (hash(i + 300) - 1), n = Math.floor((F - b) / LF), e = F - b - n * LF, q = walk(L.jIn ? D.TS : TS0, x0, F, Math.max(S.F0, b + n * LF), S.Fs); if (q.x > XB - 8) continue; let x = q.x, a = Math.min(1, e * 1.6, (LF - e) * 1.6) * Math.min(1, (F - S.F0)) * 0.85; if (L.jIn && !side && x > LIM) x = LIM - 10 * hash(i + 400); if (side) a *= 1 - 0.5 * L.p; dot(c, at(L, x, sy(L, x, q.u * (0.45 + 0.55 * hash(i + 500)), i, RUN * 0.8)), 1.9, '#ffe3a6', 'rgba(92,56,24,0.6)', a); }
    /* 紅色沙粒走過的路：淡淡的、舊的先消失 */
    c.lineCap = c.lineJoin = 'round'; const TL = 2.3, NS = 46;
    if (F > S.F0) [2, 6, 10].forEach(i => { if (red(L, i, F, S).stop) return; let a = null; for (let n = 0; n <= NS; n++) { const f = F - TL + TL * n / NS; if (f < S.F0) continue; const q = red(L, i, f, S); if (q.x > XB - 10 || (L.jIn && held[i] !== q.x < CX)) return; const b = at(L, q.x, q.y); if (a) { c.globalAlpha = 0.6 * (n / NS) * (n / NS); c.strokeStyle = '#ff9d90'; c.lineWidth = 2.4; line(c, [a, b]); } a = b; } });
    for (let i = 0; i < NG; i++) { const q = red(L, i, F, S); if (q.x > XB - 8) continue; dot(c, at(L, q.x, q.y), 5.4, '#f0392d', '#ffffff', (XB - 8 - q.x) / 20); }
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

  /* ═══ 組合 ═══ 一個時鐘 S.F（單位：波）：造浪時跟著 L.gt；停下後板子不動，路上的浪自己走到岸邊、平息 */
  let A = 0, PA = 0, LA = 0, off = REST; const S = { F: 0, F0: 0, Fs: 0, A: 0 };
  function draw(c, t, dt, L) {
    const cur = L.cur ? L.cur.n : '', run = cur === 'drift' || cur === 'build', F = L.gt * FQ; if (F === 0 && !run) { A = PA = LA = 0; off = REST; WET.fill(0); }
    if (run) { off = 0; A = 1; PA += (L.wave - PA) * Math.min(1, dt * 6); LA += (L.wave - LA) * Math.min(1, dt * 6); }
    else { off = Math.min(REST, off + dt * FQ); PA = Math.max(0, PA - dt / 0.5); LA = Math.max(0, LA - dt / 0.8); if (off >= REST) A = 0; else if (cur === 'plateIn' || L.plate.x < 800 && !L.jIn) A = Math.max(0, A - dt / 0.9); else if (cur === 'meas') A = Math.max(0, A - dt / 2.5); }
    S.F0 = L.jIn ? F6 + REST : 0; S.F = F + (L.jIn ? REST : 0) + off; S.Fs = run ? 1e6 : F + (L.jIn ? REST : 0); S.A = A; if (F === 0) S.F = Math.min(S.F, 0);
    const Fw = S.F, meas = cur === 'meas' || L.seen.meas, mk = meas ? (cur === 'meas' ? sm(0, 0.7, t - L.cur.t0) : 1) : 0;
    boxes.length = 0; c.save(); c.drawImage(back, 0, 0, 960, 540); field(L); water(t, S, dt); c.drawImage(HC, 0, 0); c.drawImage(OC, 0, 0, W, IH);
    dash(c); grains(c, L, S); if (L.jIn || L.plate.x < 800) { plate(c, L, t); paddle(c, Fw, PA); } else { paddle(c, Fw, PA); plate(c, L, t); }
    c.drawImage(front, 0, 0, 960, 540);
    /* 沙往哪裡走 */
    const sand = (x0, x1, a) => fade(c, a, () => { const g = 6 * Math.sin(t * 3), p = P(x0 + g, 100, 32), q = P(x1 + g, 100, 32); arrow(c, p[0], p[1], q[0], q[1], C.yellow, 13); });
    if (!meas) { if (!L.jIn) sand(150, 420, sm(1.5, 3.5, F)); else { sand(200, 440, 1); sand(570, 810, 1); } }
    if (!meas) fade(c, LA, () => { const a = P(640, 392, 0), b = P(640 + 130 * SL, 262, 0); arrow(c, a[0], a[1], b[0], b[1], '#d8f6ff', 14); T(c, L_('浪斜著打上來', 'Slanted waves'), 786, 300, C.cyan, 28, 236, 1); });
    /* 標題 */
    if (meas) measure(c, L, mk);
    else if (!L.jIn) { if (F > 0 && L.plate.x >= 800) fade(c, sm(1.5, 3.5, F), () => T(c, L_('沙沿著海岸，一步一步往右移', 'Sand steps to the right along the coast'), 480, 28, C.yellow, 32, 900)); }
    else { fade(c, sm(0.38, 0.5, L.p), () => T(c, L_('左邊：沙被擋住，變寬', 'Left: sand is blocked, wider'), 244, 28, C.sand, 30, 440)); fade(c, sm(0.58, 0.7, L.p), () => T(c, L_('右邊：沒有沙補充，變窄', 'Right: no new sand, narrower'), 716, 28, C.cyan, 30, 440)); }
    /* 名稱 */
    if (!L.jIn && L.plate.x >= 800) { if (F === 0) T(c, L_('沙灘', 'Beach'), 270, 118, C.white, 30, 200); T(c, L_('突堤（塑膠板）', 'Jetty (plastic plate)'), 712, 128, C.white, 26, 300); }
    else if (L.jIn) T(c, L_('突堤', 'Jetty'), CX + (tr(0, 1) ? 58 : 48), 288, C.white, 28, 110);
    if (LA < 0.05 && !meas) T(c, L_('水', 'Water'), 760, 290, C.cyan, 30, 120);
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
