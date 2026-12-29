/* ==================================================================
   earth_plates_2 分頁二「海底擴張與冰島」寫實重畫（2026-12-29）
   只換畫面：狀態（DVS）、按鈕、dvTick 的節奏、畫布拖曳、狀態文字都沿用原檔；畫錯時自動退回原本的 dvOcean／dvIce。
   海底與地殼切面：每個像素「離中洋脊多遠、多深」只算一次，之後查表上色，所以岩石會跟著 dvOff() 真的往外移，
     年齡條帶照原檔固定在「離中洋脊的距離」（DV.BAND、DV_BANDS），左右對稱。
   地函：一顆一顆的岩石晶粒（熱但仍是固體）沿封閉流線慢慢走，由 DVS.cv 推動；只有中洋脊正下方有少量熔融（亮黃小滴）。
   冰島：年代圖原圖照貼（同樣的裁切、位置、大小），不重畫、不變形。
   ================================================================== */
(function () {
  'use strict';
  if (typeof DV === 'undefined' || typeof DVS === 'undefined' || typeof window.dvDraw !== 'function') return;
  const { CX } = DV, W = DV.W, H = DV.H, PI = Math.PI, TAU = PI * 2;
  const SEA = 50, HZ = 110, FL = 292, MOHO = 352, PMIN = 0.34, RY0 = 146, RY1 = 382;   /* 海面、消失點、遠處海底、地殼底、最遠處的縮小比例、逐點上色的範圍 */
  const WHT = '#f6f3ea', YEL = '#ffe066', ORG = '#fdba74', HOTC = '#ffd166', COLDC = '#b4cbe4', CYAN = '#7fe9fb';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p, mod = (a, n) => ((a % n) + n) % n;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const css = (C, a) => `rgba(${C.map(v => Math.round(clamp(v, 14, 255))).join()},${a === undefined ? 1 : a})`;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = Math.ceil(w); s.height = Math.ceil(h); return s; };
  const CACHE = {}, cached = (k, f) => CACHE[k] || (CACHE[k] = f());
  const en = () => tr('zh', 'en') === 'en';
  /* 可以無縫接續的雜訊（週期 w、h） */
  const RT = new Float32Array(65536); for (let i = 0, s = 20261; i < 65536; i++) { s = s * 16807 % 2147483647; RT[i] = s / 2147483647; }
  function noise(x, y, cx, cy, w, h, sd) {
    const nx = Math.max(1, Math.round(w / cx)), ny = Math.max(1, Math.round(h / cy)), fx = x / w * nx, fy = y / h * ny, ix = Math.floor(fx), iy = Math.floor(fy);
    let a = fx - ix, b = fy - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const x0 = mod(ix, nx), x1 = (x0 + 1) % nx, y0 = mod(iy, ny), y1 = (y0 + 1) % ny, v = (i, j) => RT[(i * 157 + j * 7919 + sd * 1013) & 65535];
    return (v(x0, y0) * (1 - a) + v(x1, y0) * a) * (1 - b) + (v(x0, y1) * (1 - a) + v(x1, y1) * a) * b - 0.5;
  }

  /* ══════════ 地形：海底的高度（中洋脊隆起，中央是有階梯狀崖壁的裂谷） ══════════ */
  const top = d => { d = Math.abs(d); return FL - 48 * Math.exp(-d * d / 24000) + 9 * (1 - smooth(13, 19, d)) + 11 * (1 - smooth(31, 41, d)); };
  const lab = d => MOHO + 1 + 26 * Math.sqrt(clamp(Math.abs(d), 0, 480) / 480);   /* 岩石圈的底：離中洋脊越遠越厚 */

  /* ══════════ 岩石的明暗貼圖（只有明暗，顏色由年齡條帶決定）══════════ */
  const TW = 1024;
  function splat(k, x, y, rx, ry, rot, br, ed) {   /* 一顆石頭：左上亮、右下暗、邊緣有縫；左右無縫 */
    for (const X of x < 30 ? [x, x + TW] : x > TW - 30 ? [x, x - TW] : [x]) {
      const g = k.createRadialGradient(X - rx * 0.35, y - ry * 0.45, 0.5, X, y, Math.max(rx, ry) * 1.05), v = q => { const n = Math.round(clamp(128 * br * q, 8, 250)); return `rgb(${n},${n},${n})`; };
      g.addColorStop(0, v(1.3)); g.addColorStop(0.55, v(1.02)); g.addColorStop(1, v(0.66)); k.fillStyle = g; k.beginPath(); k.ellipse(X, y, rx, ry, rot, 0, TAU); k.fill();
      k.strokeStyle = `rgba(20,24,28,${ed})`; k.lineWidth = 0.9; k.stroke();
    }
  }
  const grab = (S, w, h) => { const D = S.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = D[i * 4] / 128; return L; };
  /* 海底表面：枕狀玄武岩＋平行中洋脊的一條條小丘；四層縮圖，遠處才不會閃 */
  function texFloor() {
    const h = 512, S = canvas(TW, h), k = S.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#4a4a4a'; k.fillRect(0, 0, TW, h); let n = 0;
    for (let j = -1; j < 48; j++) for (let i = 0; i < 74; i++) { n++; splat(k, (i + 0.5 + 0.7 * (hash(n) - 0.5) + (j & 1) * 0.5) * TW / 74 % TW, (j + 0.5 + 0.7 * (hash(n + 0.3) - 0.5)) * h / 47, 8 + 4 * hash(n * 1.7), 6 + 3 * hash(n * 2.3), hash(n * 3.1) - 0.5, 0.82 + 0.36 * hash(n * 4.7), 0.4); }
    const L = grab(S, TW, h), hill = (x, y) => { const X = x + noise(x, y, 60, 60, TW, h, 3) * 26; return (0.5 - Math.abs(noise(X, y, 46, 256, TW, h, 5))) * 1.5 + noise(X, y, 19, 128, TW, h, 7) * 0.7; };
    for (let y = 0; y < h; y++) { let o = hill(-3, y); const q = [0, 0, 0]; for (let x = 0; x < TW; x++) { const v = hill(x, y); q[x % 3] = v; const e = v - (x < 3 ? o : q[(x + 1) % 3]); L[y * TW + x] = clamp((0.72 + 0.4 * L[y * TW + x]) * (1 + clamp(e * 1.5, -0.4, 0.34) + noise(x, y, 150, 120, TW, h, 9) * 0.26), 0.2, 1.7); } }
    const M = [L]; for (let l = 1; l < 5; l++) { const a = M[l - 1], w = TW >> l, hh = h >> l, b = new Float32Array(w * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = y * 2 * w * 2 + x * 2; b[y * w + x] = (a[i] + a[i + 1] + a[i + w * 2] + a[i + w * 2 + 1]) / 4; } M.push(b); }
    const off = []; let t = 0; M.forEach(m => { off.push(t); t += m.length; }); const A = new Float32Array(t); M.forEach((m, i) => A.set(m, off[i])); return { A, off, h };
  }
  /* 切面：上＝枕狀熔岩、中＝一片片直立的岩牆、下＝粗粒的輝長岩；再下面是又冷又硬的地函最上部 */
  const PIL = 19, DIK = 44, FH = 128, LH = 34;
  function texFace() {
    const S = canvas(TW, FH), k = S.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#7a7a7a'; k.fillRect(0, 0, TW, FH); let n = 0;
    for (let j = 0; j < 13; j++) for (let i = 0; i < 114; i++) { n++; splat(k, (i + 0.5 + 0.8 * (hash(n * 1.9) - 0.5) + (j & 1) * 0.5) * TW / 114 % TW, DIK + (j + 0.4 + 0.6 * hash(n * 2.9)) * 7, 5 + 3 * hash(n), 3.6 + 2 * hash(n * 1.3), hash(n * 3.7) * 3, 0.76 + 0.44 * hash(n * 5.1), 0.22); }
    for (let x = 0, i = 0; x < TW; i++) { const w = Math.min(TW - x, 3 + 5 * hash(i * 7.7)), y1 = DIK + 5 * hash(i * 2.1) + 2, v = Math.round(98 + 52 * hash(i * 3.3)), g = k.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgb(${v + 26},${v + 26},${v + 26})`); g.addColorStop(0.3, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v - 34},${v - 34},${v - 34})`); k.fillStyle = g; k.fillRect(x, 0, w + 0.6, y1); x += w; }
    for (let j = 2; j >= 0; j--) for (let i = 0; i < 86; i++) { n++; splat(k, (i + 0.5 + 0.6 * (hash(n) - 0.5) + (j & 1) * 0.5) * TW / 86 % TW, 3 + j * 6.2 + 2 * hash(n * 1.7), 6 + 2.6 * hash(n * 2.7), 4.3 + 1.4 * hash(n * 3.9), 0.4 * (hash(n * 4.1) - 0.5), 0.86 + 0.34 * hash(n * 5.9), 0.6); }
    const Q = canvas(TW, LH), q = Q.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#666'; q.fillRect(0, 0, TW, LH);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 60; i++) { n++; splat(q, (i + 0.5 + 0.7 * (hash(n) - 0.5) + (j & 1) * 0.5) * TW / 60 % TW, (j + 0.3 + 0.5 * hash(n * 1.7)) * 8, 10 + 4 * hash(n * 2.7), 5 + 1.6 * hash(n * 3.9), 0.3 * (hash(n * 4.1) - 0.5), 0.8 + 0.4 * hash(n * 5.9), 0.42); }
    const A = grab(S, TW, FH); for (let y = 0; y < FH; y++) { let m = 0; for (let x = 0; x < TW; x++) m += A[y * TW + x]; m /= TW; for (let x = 0; x < TW; x++) { const i = y * TW + x; A[i] = 1.02 + (A[i] - m) * 0.62; } }
    return { A, B: grab(Q, TW, LH) };
  }

  /* ══════════ 每個像素對到哪裡（只算一次）══════════ */
  const FOG = [24, 88, 116];
  const world = () => cached('world', () => {
    const FL_ = texFloor(), FA = texFace(), h = RY1 - RY0, n = W * h, KD = new Uint8Array(n), D4 = new Int16Array(n), TB = new Int32Array(n), LV = new Uint8Array(n), SH = new Float32Array(n), FR = new Float32Array(n * 3);
    const NA = 3400, AT = new Float32Array(NA); for (let i = 0; i < NA; i++) AT[i] = i / 2 / (top(i / 2) - HZ);
    const slope = d => (top(d + 1.5) - top(d - 1.5)) / 3, K = 270;
    for (let j = 0; j < h; j++) for (let x = 0; x < W; x++) {
      const i = j * W + x, y = RY0 + j, dx = x + 0.5 - CX, d = Math.abs(dx), sd = dx < 0 ? -1 : 1;
      if (y < top(d)) {   /* 往後延伸的海底 */
        const a = d / (y - HZ); let lo = 0, hi = NA - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (AT[m] <= a) lo = m; else hi = m; }
        const q = (lo + clamp((a - AT[lo]) / (AT[hi] - AT[lo] || 1), 0, 1)) / 2, hh = top(q) - HZ, p = (y - HZ) / hh; if (p < PMIN) continue;
        const Z = K * (1 / p - 1) + (sd < 0 ? 211 : 0), l = clamp(Math.floor(Math.log2(Math.max(1 / p, K / (p * p * hh))) + 0.1), 0, 4), f = Math.pow(clamp((1 - p) / (1 - PMIN), 0, 1), 1.15), fg = smooth(0, 1, f) * 0.35 + f * 0.65;
        KD[i] = 1; D4[i] = Math.round(q * 4); LV[i] = l; TB[i] = FL_.off[l] + ((Math.floor(Z) % 512) >> l) * (TW >> l);
        SH[i] = (1.0 + clamp(slope(q) * sd * 0.62, -0.5, 0.4)) * (1 - fg); for (let e = 0; e < 3; e++) FR[i * 3 + e] = FOG[e] * fg;
      } else if (y < MOHO) { const z = y - top(d); KD[i] = 2; D4[i] = Math.round(d * 4); TB[i] = Math.min(FH - 1, Math.floor(z)) * TW; SH[i] = (z < 2 ? 1.12 : 1) * lerp(0.96, 0.8, z / 90) * (y > MOHO - 2 ? 0.6 : 1); }
      else if (y < lab(d)) { const z = y - MOHO; KD[i] = 3; D4[i] = Math.round(d * 4); TB[i] = Math.floor(z) * TW; SH[i] = z < 1 ? 0.6 : lab(d) - y < 2 ? 0.72 : 1; }
    }
    /* 只留要畫的像素，少跑空的 */
    const ix = []; for (let i = 0; i < n; i++) if (KD[i]) ix.push(i);
    const S = canvas(W, h), im = S.getContext('2d').createImageData(W, h); for (const i of ix) im.data[i * 4 + 3] = 255;
    return { S, im, IX: new Int32Array(ix), KD, D4, TB, LV, SH, FR, A: FL_.A, F: FA.A, B: FA.B, key: null, h };
  });
  const BC = DV_BANDS.map(hex), LUT = new Float32Array(1720 * 3);
  function lut(off, gap) {   /* 每個距離的顏色：中央＝剛冒出來的熔岩；新地殼依離中洋脊的距離分條帶；off 以外＝原本的老地殼 */
    for (let d = 0; d < 1720; d++) {
      let C; if (d < off) { const j = Math.min(3, Math.floor(d / DV.BAND)), r = d - j * DV.BAND; C = BC[j]; if (j && r < 2.5 && d < 4 * DV.BAND) C = mix(C, [30, 44, 58], 0.55 - r * 0.18); else if (off - d < 2) C = mix(C, [30, 44, 58], 0.5); } else C = BC[4];
      if (d < gap) C = mix([255, 214, 110], [255, 132, 40], d / gap); else if (d < gap + 9) C = mix(mix(C, [255, 140, 60], 0.75), C, (d - gap) / 9);
      LUT[d * 3] = C[0]; LUT[d * 3 + 1] = C[1]; LUT[d * 3 + 2] = C[2];
    }
  }
  function ground(c, off, gap) {
    const w = world(), key = Math.round(off * 4) + '/' + Math.round(gap * 8);
    if (w.key !== key) {
      w.key = key; lut(off, gap); const { IX, KD, D4, TB, LV, SH, FR, A, F, B } = w, D = w.im.data, o4 = Math.round(off * 4), g4 = gap * 4, HF = CX, big = TW * 4 * 8;
      for (let n = 0; n < IX.length; n++) {
        const i = IX[n], d4 = D4[i], m4 = d4 - o4 + big + (i % W < HF ? 1504 : 0), k = KD[i], o = i * 4, u = (d4 >> 2) * 3; let s = SH[i];
        if (k === 1) { const l = LV[i], v = A[TB[i] + ((m4 >> (2 + l)) & ((TW >> l) - 1))]; s *= d4 < g4 ? v * v * 1.25 : v; const f = i * 3; D[o] = LUT[u] * s + FR[f]; D[o + 1] = LUT[u + 1] * s + FR[f + 1]; D[o + 2] = LUT[u + 2] * s + FR[f + 2]; }
        else if (k === 2) { s *= F[TB[i] + ((m4 >> 2) & 1023)]; D[o] = LUT[u] * s; D[o + 1] = LUT[u + 1] * s; D[o + 2] = LUT[u + 2] * s; }
        else { s *= B[TB[i] + ((m4 >> 2) & 1023)]; D[o] = 126 * s; D[o + 1] = 98 * s; D[o + 2] = 82 * s; }
      }
      w.S.getContext('2d').putImageData(w.im, 0, 0);
    }
    c.drawImage(w.S, 0, RY0);
  }
  /* 切面最上緣露出來的枕狀熔岩（圓圓的一顆顆，跟著地殼往外移） */
  const pillows = () => cached('pil', () => { const S = canvas(24 * 4, 18 * 5), k = S.getContext('2d'); for (let b = 0; b < 5; b++) for (let v = 0; v < 4; v++) { const x = v * 24 + 12, y = b * 18 + 9, rx = 8 + v * 0.8, ry = 5.4 + (v % 2), C = BC[b], g = k.createRadialGradient(x - 3, y - 3, 0.5, x, y, rx); g.addColorStop(0, css(C.map(q => q * 1.24))); g.addColorStop(0.6, css(C)); g.addColorStop(1, css(C.map(q => q * 0.6))); k.fillStyle = g; k.beginPath(); k.ellipse(x, y, rx, ry, (v - 1.5) * 0.12, 0, TAU); k.fill(); k.strokeStyle = 'rgba(18,28,36,0.65)'; k.lineWidth = 1.1; k.stroke(); } return S; });
  function rim(c, off, gap) {
    const P = pillows(), SP = 11; for (const sd of [-1, 1]) for (let n = Math.ceil((gap + 3 - off) / SP); n * SP + off < 492; n++) {
      const d = n * SP + off + 4 * (hash(n * 3.3 + sd) - 0.5); if (d < gap + 5) continue; const b = d < off ? Math.min(3, Math.floor(d / DV.BAND)) : 4, v = Math.floor(hash(n * 5.1 + sd) * 4); c.drawImage(P, v * 24, b * 18, 24, 18, CX + sd * d - 12, top(d) - 6.5, 24, 18);
    }
  }

  /* ══════════ 地函：熱的固體岩石晶粒，沿封閉流線流動（右半邊畫一次，左半邊鏡射）══════════ */
  const NS = 160, GB = 490, G0 = MOHO - 6, GHT = H - G0, ZB = 556, E0 = 0.34;
  const yOf = (d, z) => lerp(lab(d), ZB, z);
  const S1 = s => { const v = Math.sin(PI * s); return s > 0.5 ? v : v * Math.sqrt(1 + E0 * E0) / Math.sqrt(v * v + E0 * E0); };
  const vel = (s, z) => [S1(s) * PI * Math.cos(PI * z), -(S1(s + 1e-4) - S1(s - 1e-4)) / 2e-4 * Math.sin(PI * z)];
  function heat(s, z) { const e = v => Math.exp(-v * v), hot = Math.max(e(s / 0.17), e(z / 0.2) * (1 - smooth(0.05, 0.62, s)), 0.6 * e((1 - z) / 0.25) * (1 - smooth(0.2, 0.7, s))), cold = Math.max(e((1 - s) / 0.24), 0.75 * e(z / 0.17) * smooth(0.45, 0.9, s), 0.6 * e((1 - z) / 0.2) * smooth(0.6, 0.95, s)); return clamp(0.5 + 0.5 * hot - 0.52 * cold, 0, 1); }
  const RAMP = [[0, [104, 138, 170]], [0.2, [124, 124, 142]], [0.36, [160, 88, 72]], [0.5, [188, 76, 46]], [0.72, [226, 110, 48]], [1, [255, 200, 98]]];
  const ramp = k => { for (let i = 1; i < RAMP.length; i++) if (k <= RAMP[i][0]) return mix(RAMP[i - 1][1], RAMP[i][1], (k - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return RAMP[5][1]; };
  function orbit(z0) {   /* 從 s＝0.5、上半部出發，走一圈回到原點；照時間等分取點 */
    const h = 0.004, P = [[0.5, z0]]; let s = 0.5, z = z0, T = 0;
    for (let i = 0; i < 6000; i++) {
      const a = vel(s, z), b = vel(s + a[0] * h / 2, z + a[1] * h / 2), s0 = s; s += b[0] * h; z += b[1] * h;
      if (i > 5 && s0 < 0.5 && s >= 0.5 && z < 0.5) { T = (i + (0.5 - s0) / (s - s0)) * h; P.push([s, z]); break; } P.push([s, z]);
    }
    const o = { T, x: new Float32Array(NS + 1), y: new Float32Array(NS + 1), c: new Float32Array(NS + 1), s: new Float32Array(NS + 1), t: new Float32Array(NS + 1) };
    for (let i = 0; i <= NS; i++) { const u = (i % NS) / NS * T / h, k = Math.min(P.length - 2, u | 0), f = u - k, q = lerp(P[k][0], P[k + 1][0], f), w = lerp(P[k][1], P[k + 1][1], f); o.x[i] = q * GB; o.y[i] = yOf(q * GB, w); o.t[i] = heat(q, w); }
    let len = 0; for (let i = 0; i <= NS; i++) { const a = mod(i - 1, NS), b = (i + 1) % NS, dx = o.x[b] - o.x[a], dy = o.y[b] - o.y[a], l = Math.hypot(dx, dy) || 1; o.c[i] = dx / l; o.s[i] = dy / l; len += l / 2; } o.len = len; return o;
  }
  /* 箭頭走的路：圓角長方形，跟原檔的 dvCvBuild 同樣的走法（上升 → 往外 → 下沉 → 往內） */
  function track() {
    const X0 = 27, X1 = 416, Y0 = 386, Y1 = 499, R = 46, P = [], ln = (a, b, x, y) => { const n = Math.ceil(Math.hypot(x - a, y - b) / 3); for (let i = 0; i < n; i++) P.push([lerp(a, x, i / n), lerp(b, y, i / n)]); }, arc = (x, y, a) => { for (let i = 0; i < 24; i++) { const q = a + PI / 2 * i / 24; P.push([x + R * Math.cos(q), y + R * Math.sin(q)]); } };
    ln(X0, Y1 - R, X0, Y0 + R); arc(X0 + R, Y0 + R, PI); ln(X0 + R, Y0, X1 - R, Y0); arc(X1 - R, Y0 + R, -PI / 2); ln(X1, Y0 + R, X1, Y1 - R); arc(X1 - R, Y1 - R, 0); ln(X1 - R, Y1, X0 + R, Y1); arc(X0 + R, Y1 - R, PI / 2);
    const o = { x: [], y: [], c: [], s: [], t: [] }, L = [0]; P.push(P[0]); for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); o.len = L[L.length - 1];
    for (let i = 0, k = 0; i <= NS; i++) { const q = i / NS * o.len; while (k < P.length - 2 && L[k + 1] < q) k++; const f = (q - L[k]) / (L[k + 1] - L[k] || 1), x = lerp(P[k][0], P[k + 1][0], f), y = lerp(P[k][1], P[k + 1][1], f); o.x.push(x); o.y.push(y); o.t.push(heat(x / GB, clamp((y - lab(x)) / (ZB - lab(x)), 0, 1))); }
    for (let i = 0; i <= NS; i++) { const a = mod(i - 1, NS), b = (i + 1) % NS, dx = o.x[b] - o.x[a], dy = o.y[b] - o.y[a], l = Math.hypot(dx, dy) || 1; o.c.push(dx / l); o.s.push(dy / l); } o.T = orbit(0.15).T; return o;
  }
  const flow = () => cached('flow', () => {
    const M = 34, L = [], G = []; let acc = 0, id = 0;
    for (let j = 0; j < M; j++) { const a = 0.5 * j / M + 0.004, b = 0.5 * (j + 1) / M, o = orbit((a + b) / 2); o.n = o.T * (Math.sin(PI * b) - Math.sin(PI * a)) * GB * 190 / 128 * (j < 5 ? 1.7 - j * 0.15 : 1); L.push(o); }
    L.forEach((o, j) => { acc += o.n; const n = Math.floor(acc); acc -= n; for (let i = 0; i < n; i++) { id++; G.push({ o, p: (hash(j * 3.7) + (i + 0.7 * hash(id * 1.7)) / n) % 1, v: Math.floor(hash(id * 2.3) * 6), q: hash(id * 5.9), s: 0.62 + 0.42 * hash(id * 7.1), r: (hash(id * 9.3) - 0.5) * 0.6, e: hash(id * 11.7) }); } });
    G.sort((a, b) => a.e - b.e); return { G, A: track() };
  });
  const NL = 16, CW = 40, CH = 24;
  const atlas = () => cached('atl', () => {
    const T = canvas(CW * 6, CH * NL), c = T.getContext('2d'); c.lineJoin = 'round';
    for (let j = 0; j < NL; j++) for (let i = 0; i < 6; i++) {
      let C = ramp(j / (NL - 1)); if (i === 5) C = mix(C, [120, 118, 66], 0.3); const cx = i * CW + CW / 2, cy = j * CH + CH / 2, h = n => hash(i * 17.1 + n * 3.3), P = []; for (let n = 0; n < 7; n++) { const a = (n + 0.7 * (h(n) - 0.5)) / 7 * TAU; P.push([cx + Math.cos(a) * 18 * (0.82 + 0.2 * h(n + 9)), cy + Math.sin(a) * 10.4 * (0.78 + 0.26 * h(n + 19))]); }
      const go = () => { c.beginPath(); P.forEach((p, n) => { const q = P[(n + 1) % 7], l = P[(n + 6) % 7]; c.lineTo(lerp(l[0], p[0], 0.84), lerp(l[1], p[1], 0.84)); c.quadraticCurveTo(p[0], p[1], lerp(p[0], q[0], 0.16), lerp(p[1], q[1], 0.16)); }); c.closePath(); };
      const br = 0.86 + 0.26 * h(31), m = f => C.map(v => v * f * br), g = c.createLinearGradient(cx - 6, cy - 9, cx + 6, cy + 9); g.addColorStop(0, css(m(1.16))); g.addColorStop(0.5, css(m(1))); g.addColorStop(1, css(m(0.8))); go(); c.fillStyle = g; c.fill(); c.strokeStyle = css(m(0.52), 0.65); c.lineWidth = 1.7; c.stroke();
      c.save(); go(); c.clip(); for (let n = 0; n < 9; n++) { c.fillStyle = n % 2 ? css(m(1.3), 0.45) : css(m(0.62), 0.45); c.fillRect(cx + (h(n + 51) - 0.5) * 30, cy + (h(n + 61) - 0.5) * 15, 2, 1.5); } c.restore();
    } return T;
  });
  const field = () => cached('fld', () => { const w = 60, h = 24, S = canvas(w, h), k = S.getContext('2d'), im = k.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = (i + 0.5) * 8, y = G0 + (j + 0.5) * GHT / h, C = ramp(heat(d / GB, clamp((y - lab(d)) / (ZB - lab(d)), 0, 1))), o = (j * w + i) * 4; for (let e = 0; e < 3; e++) im.data[o + e] = C[e] * 0.9; im.data[o + 3] = 255; } k.putImageData(im, 0, 0); return S; });
  const HB = canvas(480, GHT); let tickN = 0, hbReady = false, cvOld = 0;
  const phase = () => DVS.cv / flow().A.len;   /* 參考流線走一圈＝原檔箭頭走同樣長的路 */
  function mantle(c) {
    const cvn = DVS.cv; if (!hbReady || (tickN++ & 1) || Math.abs(cvn - cvOld) > 4) {
      hbReady = true; cvOld = cvn; const F = flow(), AT = atlas(), k = HB.getContext('2d'), ph = phase() * F.A.T; k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(field(), 0, 0, 480, GHT);
      for (const g of F.G) { const o = g.o, u = ((g.p + ph / o.T) % 1) * NS, i = u | 0, f = u - i, x = o.x[i] + (o.x[i + 1] - o.x[i]) * f, y = o.y[i] + (o.y[i + 1] - o.y[i]) * f - G0; if (y > GHT + 12 || x > 492) continue;
        const C = o.c[i], S = o.s[i], a = (C - S * g.r) * g.s, b = (S + C * g.r) * g.s, l = clamp(Math.round((o.t[i] + (o.t[i + 1] - o.t[i]) * f) * (NL - 1) + (g.q - 0.5) * 1.8), 0, NL - 1); k.setTransform(a, b, -b, a, x, y); k.drawImage(AT, g.v * CW, l * CH, CW, CH, -CW / 2, -CH / 2, CW, CH); }
      k.setTransform(1, 0, 0, 1, 0, 0);
    }
    c.drawImage(HB, CX, G0); c.save(); c.translate(CX, 0); c.scale(-1, 1); c.drawImage(HB, 0, G0); c.restore();
  }
  function glow(c, col, x, y, rx, ry, a) { const S = cached('g' + col, () => { const T = canvas(64, 64), k = T.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32), C = hex(col); g.addColorStop(0, css(C, 1)); g.addColorStop(0.4, css(C, 0.5)); g.addColorStop(1, css(C, 0)); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return T; }); const o = c.globalAlpha; c.globalAlpha = o * clamp(a, 0, 1); c.drawImage(S, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; }
  function arrows(c) {   /* 流線＋沿著它走的箭頭（顏色＝冷熱） */
    const o = flow().A, ph = phase(); c.save(); c.lineJoin = 'round';
    for (const m of [1, -1]) {
      c.beginPath(); for (let i = 0; i <= NS; i++) c.lineTo(CX + m * o.x[i], o.y[i]); c.closePath(); c.strokeStyle = 'rgba(50,20,14,0.4)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,250,238,0.5)'; c.lineWidth = 2; c.stroke();
      const n = 11; for (let k = 0; k < n; k++) { const u = ((k / n + ph) % 1) * NS, i = u | 0, f = u - i, h = lerp(o.t[i], o.t[i + 1], f); c.save(); c.transform(m * o.c[i], o.s[i], -m * o.s[i], o.c[i], CX + m * lerp(o.x[i], o.x[i + 1], f), lerp(o.y[i], o.y[i + 1], f));
        c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -10); c.lineTo(-4, 0); c.lineTo(-9, 10); c.closePath(); c.strokeStyle = 'rgba(48,18,12,0.85)'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = kMix('#c3dbf5', '#ffe794', h); c.fill(); c.restore(); }
    } c.restore();
  }

  /* ══════════ 海水 ══════════ */
  const sea = () => cached('sea', () => {
    const S = canvas(W, 320), c = S.getContext('2d'); let g = c.createLinearGradient(0, SEA, 0, 176); g.addColorStop(0, '#3fa3bf'); g.addColorStop(0.16, '#2a86a8'); g.addColorStop(0.55, '#1c6788'); g.addColorStop(1, css(FOG)); c.fillStyle = g; c.fillRect(0, SEA, W, 270);
    c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const x = 40 + i * 112 + 50 * hash(i * 3.1), w = 14 + 34 * hash(i * 5.3), l = 70 + 50 * hash(i * 7.9); g = c.createLinearGradient(0, SEA, 0, SEA + l); g.addColorStop(0, 'rgba(190,240,250,0.2)'); g.addColorStop(1, 'rgba(120,210,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, SEA); c.lineTo(x + w, SEA); c.lineTo(x + w - 26 + w * 0.5, SEA + l); c.lineTo(x - 40, SEA + l); c.closePath(); c.fill(); } c.restore();
    /* 遠方海底隱約的山影，讓後緣融進深水 */
    for (let q = 0; q < 2; q++) { c.fillStyle = css(mix(FOG, [14, 62, 86], 0.4 + q * 0.3), 0.55); c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= W; x += 6) { const d = Math.abs(x - CX), y = 158 + q * 6 - 11 * Math.exp(-d * d / 5000) - noise(x, 9 + q * 40, 70, 60, 960, 240, 21 + q) * 10 - noise(x, 9 + q * 40, 22, 60, 960, 240, 25) * 4; c.lineTo(x, y); } c.lineTo(W, 200); c.closePath(); c.fill(); }
    return S;
  });
  function water(c, t) {
    const g = c.createLinearGradient(0, 0, 0, SEA); g.addColorStop(0, '#0e2830'); g.addColorStop(1, '#1b4a58'); c.fillStyle = g; c.fillRect(0, 0, W, SEA + 6);
    const w = x => SEA + 2.2 * Math.sin(x / 38 + t * 1.6) + 1.2 * Math.sin(x / 15 - t * 1.1); c.save(); c.beginPath(); c.moveTo(0, 330); for (let x = 0; x <= W; x += 8) c.lineTo(x, w(x)); c.lineTo(W, 330); c.closePath(); c.clip(); c.fillStyle = '#3fa3bf'; c.fillRect(0, SEA - 5, W, 12); c.drawImage(sea(), 0, 0); c.restore();
    c.lineWidth = 5; c.strokeStyle = 'rgba(150,232,244,0.28)'; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, w(x) + 3); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(214,250,255,0.9)'; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, w(x)); c.stroke();
    for (let i = 0; i < 26; i++) { const x = mod(hash(i * 1.7) * W + t * (3 + 4 * hash(i * 2.9)), W), y = 70 + hash(i * 4.3) * 130; c.fillStyle = `rgba(200,238,244,${0.1 + 0.16 * hash(i * 6.1)})`; c.beginPath(); c.arc(x, y, 0.8 + hash(i * 8.3), 0, TAU); c.fill(); }   /* 水中懸浮的細小顆粒 */
  }

  /* ══════════ 岩漿：地函裡少量熔融 → 小岩漿庫 → 岩脈 → 裂谷 ══════════ */
  const CHY = 326, CHW = 50, CHH = 12;
  function magma(c, t, gap) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2), y0 = top(0);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, '#ff8a2e', CX, CHY + 12, 104, 44, 0.4 + 0.1 * pulse); c.restore();
    /* 從岩石縫裡擠出來、往上匯聚的小滴熔融物 */
    for (let i = 0; i < 40; i++) { const u = (DVS.ph * (0.11 + 0.05 * hash(i * 2.1)) + hash(i * 3.7)) % 1, q = (hash(i * 5.3) - 0.5) * 150, x = CX + q * Math.pow(1 - u, 1.4) + 2.5 * Math.sin(i + u * 14), y = lerp(462, CHY + 8, u), s = lerp(0.8, 1.9, u) * (0.75 + 0.5 * hash(i * 7.7)), a = smooth(0, 0.2, u) * smooth(1, 0.93, u); c.fillStyle = `rgba(110,34,12,${0.5 * a})`; c.beginPath(); c.ellipse(x, y, s + 1.3, s * 2 + 1.5, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(255,236,146,${a})`; c.beginPath(); c.ellipse(x, y, s, s * 2, 0, 0, TAU); c.fill(); }
    /* 岩漿庫：小小一個透鏡形，外圍是半結晶的岩石 */
    const lens = (w, h) => { c.beginPath(); c.moveTo(CX - w, CHY + 1); c.bezierCurveTo(CX - w * 0.6, CHY - h * 1.25, CX + w * 0.55, CHY - h * 1.35, CX + w, CHY); c.bezierCurveTo(CX + w * 0.6, CHY + h * 1.3, CX - w * 0.55, CHY + h * 1.2, CX - w, CHY + 1); c.closePath(); };
    for (const [w, h, a] of [[24, 12, 0.22], [16, 8, 0.32], [8, 4, 0.5]]) { lens(CHW + w, CHH + h); c.fillStyle = `rgba(172,70,28,${a})`; c.fill(); }
    for (let i = 0; i < 60; i++) { const a = hash(i * 2.7) * TAU, k = 1 + 0.36 * hash(i * 4.9), x = CX + Math.cos(a) * CHW * (0.96 + 0.3 * (k - 1)), y = CHY + Math.sin(a) * CHH * k; c.fillStyle = i % 3 ? 'rgba(92,60,52,0.6)' : 'rgba(224,168,124,0.6)'; c.beginPath(); c.ellipse(x, y, 1.4 + 1.6 * hash(i * 6.1), 1 + hash(i * 8.3), a * 2, 0, TAU); c.fill(); }
    let g = c.createRadialGradient(CX, CHY - 2, 2, CX, CHY, CHW); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.35, '#ffc04e'); g.addColorStop(0.75, '#f5822a'); g.addColorStop(1, '#c8481a'); lens(CHW, CHH); c.fillStyle = g; c.fill();
    /* 岩脈：寬度＝原檔的中央裂隙 */
    const side = (m, k) => { const P = []; for (let i = 0; i <= 8; i++) { const y = lerp(CHY - 6, y0 - 1, i / 8); P.push([CX + m * (gap * k + (hash(i * 3.1 + m) - 0.5) * 1.6 * Math.min(1, gap / 5)), y]); } return P; }, dyke = k => { c.beginPath(); side(-1, k).concat(side(1, k).reverse()).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); };
    g = c.createLinearGradient(CX - gap - 8, 0, CX + gap + 8, 0); g.addColorStop(0, 'rgba(120,30,10,0)'); g.addColorStop(0.3, 'rgba(120,30,10,0.7)'); g.addColorStop(0.7, 'rgba(120,30,10,0.7)'); g.addColorStop(1, 'rgba(120,30,10,0)'); c.fillStyle = g; c.fillRect(CX - gap - 8, y0, gap * 2 + 16, CHY - y0 - 6);
    g = c.createLinearGradient(0, y0, 0, CHY); g.addColorStop(0, '#ffe08a'); g.addColorStop(0.5, '#ffb23e'); g.addColorStop(0.85, '#ffb84a'); g.addColorStop(1, '#ffe08c'); dyke(1); c.fillStyle = g; c.fill();
    for (let i = 0; i < 4; i++) { const u = (DVS.ph * 0.55 + i / 4) % 1, y = lerp(CHY, y0, u); c.fillStyle = '#fff6cf'; c.globalAlpha = Math.sin(PI * u); c.beginPath(); c.ellipse(CX, y, Math.max(1.5, gap * 0.42), Math.max(2.4, gap * 0.7), 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, '#ffb04a', CX, y0 - 4, 30 + gap, 17 + 3 * pulse, 0.62); glow(c, '#ff8a3a', CX, y0 - 34, 12 + gap * 0.8, 46, 0.32); c.restore();
  }

  /* ══════════ 文字與標示 ══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x,y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = o.lh || 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)); let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, 12, W - 12 - w);
    if (o.plate !== false) { c.fillStyle = o.bg || 'rgba(12,32,38,0.78)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); } else { c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,28,34,0.8)'; c.lineWidth = 5; }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; S.forEach((s, i) => { const q = c.measureText(s).width, xx = al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X; if (o.plate === false) c.strokeText(s, xx, y + i * lh); c.fillStyle = col; c.fillText(s, xx, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14 };
  }
  function lead(c, x1, y1, x2, y2, col) { c.save(); c.lineCap = 'round'; for (const [k, w] of [['rgba(10,28,34,0.75)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = col; c.strokeStyle = 'rgba(10,28,34,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x2, y2, 4.6, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  function big(c, x, y, dir, len, hh) {   /* 板塊移動方向：有厚度的箭頭，(x,y)＝尖端 */
    c.save(); c.translate(x, y); c.scale(dir, 1); const P = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(-hh * 1.7, -hh); c.lineTo(-hh * 1.4, -hh * 0.38); c.lineTo(-len, -hh * 0.24); c.lineTo(-len, hh * 0.24); c.lineTo(-hh * 1.4, hh * 0.38); c.lineTo(-hh * 1.7, hh); c.closePath(); };
    c.save(); c.translate(2, 6); P(); c.fillStyle = 'rgba(6,22,28,0.38)'; c.fill(); c.restore(); c.lineJoin = 'round'; P(); c.strokeStyle = 'rgba(14,36,44,0.9)'; c.lineWidth = 4; c.stroke(); const g = c.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#efe9d6'); g.addColorStop(1, '#bfb8a2'); c.fillStyle = g; c.fill(); c.restore();
  }
  function dragHint(c, x, y, t) {   /* 拖曳提示：圓形把手＋左右小箭頭；拖曳中變亮 */
    const on = !!DVS.drag, s = tr('左右拖曳', 'Drag sideways'); c.save(); c.globalAlpha = on ? 1 : 0.88; c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; const w = c.measureText(s).width, L = w + 74, X = x - L / 2, q = on ? 0 : 2.5 * Math.sin(t * 2.4);
    e_rr(c, X, y - 25, L, 35, 17); c.fillStyle = on ? 'rgba(20,92,112,0.95)' : 'rgba(12,44,54,0.82)'; c.fill(); c.strokeStyle = on ? CYAN : 'rgba(127,233,251,0.6)'; c.lineWidth = 1.8; c.stroke();
    const hx = X + 31, hy = y - 7.5; c.fillStyle = CYAN; c.beginPath(); c.arc(hx, hy, 5.5, 0, TAU); c.fill(); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(hx + m * (19 + q), hy); c.lineTo(hx + m * (10.5 + q), hy - 6.5); c.lineTo(hx + m * (10.5 + q), hy + 6.5); c.closePath(); c.fill(); }
    c.fillStyle = WHT; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, X + 59, y); c.restore();
  }
  function quakes(c, t, gap) {
    [[-1, 0, 0], [1, 0, 1.3], [-1, 1, 0.7], [1, 1, 2]].forEach(([sd, k, o]) => {
      const d = gap + 11 + k * 17, x = CX + sd * d, y = top(d) + 13 + k * 17, u = ((t + o) / 2.6) % 1;
      if (u < 0.55) { const r = 6 + 22 * (u / 0.55); c.globalAlpha = 1 - u / 0.55; c.strokeStyle = '#0f3a6a'; c.lineWidth = 4.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = DV_QK; c.lineWidth = 2.5; c.stroke(); c.globalAlpha = 1; }
      qdot(c, x, y);
    });
  }
  function qdot(c, x, y) { c.fillStyle = '#0d2438'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.fillStyle = DV_QK; c.beginPath(); c.arc(x, y, 5.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x - 1.6, y - 1.8, 1.5, 0, TAU); c.fill(); }

  function ocean(c, t) {
    const off = dvOff(), gap = dvGap(), pct = Math.round(DVS.amt), E = en();
    water(c, t); mantle(c); ground(c, off, gap); rim(c, off, gap); arrows(c); magma(c, t, gap);
    /* 立體塊的前緣亮線 */
    c.strokeStyle = 'rgba(236,246,250,0.35)'; c.lineWidth = 1.2; for (const sd of [-1, 1]) { c.beginPath(); for (let d = gap + 8; d <= 486; d += 6) c.lineTo(CX + sd * d, top(d) - 5); c.stroke(); }
    quakes(c, t, gap);
    const AY = 246; big(c, CX - 385, AY, -1, 205, 13); big(c, CX + 385, AY, 1, 205, 13);
    if (DVS.mov > 0.05) { c.globalAlpha = DVS.mov; for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, d = 190 + u * 165; for (const sd of [-1, 1]) { c.fillStyle = '#a8480e'; c.beginPath(); c.arc(CX + sd * d, AY, 5, 0, TAU); c.fill(); c.fillStyle = '#ffc23d'; c.beginPath(); c.arc(CX + sd * d, AY, 3.6, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
    /* 文字 */
    const NP = { plate: false };
    text(c, tr('海底擴張：中洋脊剖面（示意圖，不依比例）', 'Seafloor spreading at a mid-ocean ridge (not to scale)'), 16, 32, YEL, 'left', { size: E ? 22 : 24, plate: false });
    text(c, tr(`分離程度 ${pct}%`, `Separation ${pct}%`), 944, 32, CYAN, 'right', { size: E ? 22 : 24, plate: false });
    text(c, tr('海水', 'Seawater'), 20, 84, '#e6fbff', 'left', NP);
    text(c, tr('原因：地函對流拖著板塊往兩側分離', 'Cause: mantle convection drags the plates apart'), 942, 84, ORG, 'right');
    const L = text(c, tr('淺層地震', 'Shallow quakes'), 46, 124, WHT, 'left', NP); qdot(c, L.x - 7, 116);
    const mx = E ? 350 : 340; lead(c, mx, 146, CX - 64, top(64) - 13, YEL); text(c, tr('中洋脊', 'Mid-ocean ridge'), mx, 140, YEL, 'center');
    const thin = off < 80, yd = thin ? (gap + off) / 2 : Math.max(gap + 50, 64), yx = E ? 706 : 668; lead(c, yx - 40, 146, CX + yd, top(yd) + (thin ? 32 : 30), WHT); text(c, tr('最年輕（新地殼）', 'Youngest (new crust)'), yx, 140, WHT, 'center');
    dragHint(c, CX - 275, 206, t); text(c, tr('向兩側移動', 'Moving apart'), CX + 285, 206, WHT, 'center');
    const LY = 331, old = (off + 480) / 2, SM = { bg: 'rgba(10,26,36,0.7)' };
    text(c, tr('最老', 'Oldest'), CX + old, LY, WHT, 'center', SM); text(c, tr('海洋地殼', 'Oceanic crust'), CX - old, LY, WHT, 'center', SM);
    if (off > 135) text(c, tr('較老', 'Older'), CX + Math.min(off - 30, DV.BAND * 1.5 + 14), LY, WHT, 'center', SM);
    const lx = 88, rx = 872;
    text(c, tr('地函（熱對流示意）', 'Mantle (convection sketch)'), lx, 417, ORG, 'left');
    text(c, tr('熱的地函物質上升', 'Hot mantle rock rises'), CX - 62, 448, HOTC, 'right');
    text(c, tr('冷卻後下沉', 'Cools and sinks'), lx, 479, COLDC, 'left');
    lead(c, CX + 70, 398, CX + 24, CHY + 5, YEL); text(c, tr('岩漿上升', 'Magma rises'), CX + 62, 417, YEL, 'left');
    if (E) { text(c, ['Flows sideways', 'under the lithosphere'], CX + 62, 448, HOTC, 'left'); text(c, ['Cools', '& sinks'], rx, 448, COLDC, 'right'); }
    else { text(c, '在岩石圈底下往兩側流動', rx, 448, HOTC, 'right'); text(c, '冷卻後下沉', rx, 479, COLDC, 'right'); }
    text(c, tr('箭頭＝方向；實際每年只移動數公分，動畫已加速', 'Arrows = direction. Real speed: a few cm a year (sped up here).'), CX, 531, WHT, 'center');
  }

  /* ══════════ 冰島 ══════════ */
  const deep = () => cached('deep', () => {   /* 俯視的深色海底當背景（一般的海底起伏，不代表冰島附近的真實地形） */
    const w = 480, h = 270, S = canvas(w, h), k = S.getContext('2d'), im = k.createImageData(w, h), f = (x, y) => { const X = x + noise(x, y, 90, 70, w, h, 31) * 50; return (0.5 - Math.abs(noise(X, y, 60, 70, w, h, 33))) * 0.9 + noise(X, y, 20, 24, w, h, 35) * 0.5 + noise(x, y, 7, 7, w, h, 37) * 0.22 + noise(x, y, 3, 3, w, h, 39) * 0.08; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y), e = v - f(x - 1.4, y - 1.4), C = mix([12, 42, 56], [32, 88, 104], clamp(v * 0.9 + 0.1, 0, 1)), s = 1 + e * 1.9, o = (y * w + x) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = clamp(C[q] * s, 10, 255); im.data[o + 3] = 255; }
    k.putImageData(im, 0, 0); const T = canvas(W, H), c = T.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(S, 0, 0, W, H);
    const I = DV_ICE; c.save(); c.shadowColor = 'rgba(4,16,22,0.8)'; c.shadowBlur = 24; c.shadowOffsetY = 6; const g = c.createLinearGradient(I.x, I.y, I.x + I.w, I.y + I.h); g.addColorStop(0, '#d9c49a'); g.addColorStop(0.5, '#a98a5c'); g.addColorStop(1, '#7c613c'); c.fillStyle = g; e_rr(c, I.x - 9, I.y - 9, I.w + 18, I.h + 18, 7); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,244,214,0.75)'; c.lineWidth = 1.4; e_rr(c, I.x - 8, I.y - 8, I.w + 16, I.h + 16, 6); c.stroke(); c.strokeStyle = 'rgba(58,40,22,0.8)'; c.lineWidth = 2; c.strokeRect(I.x - 2, I.y - 2, I.w + 4, I.h + 4); return T;
  });
  function ice(c, t) {
    const I = DV_ICE, E = en(); c.drawImage(deep(), 0, 0);
    text(c, tr('冰島：大西洋中洋脊露出海面', 'Iceland: the Mid-Atlantic Ridge above sea level'), CX, 34, YEL, 'center', { size: 24 });
    if (!(DV_IMG.complete && DV_IMG.naturalWidth)) { text(c, tr('冰島岩石年代圖載入中…', 'Loading the Iceland rock-age map…'), CX, 300, WHT, 'center'); return; }
    c.drawImage(DV_IMG, I.sx, I.sy, I.sw, I.sh, I.x, I.y, I.w, I.h);
    c.save(); c.lineJoin = c.lineCap = 'round';   /* 裂谷帶（同原檔的線） */
    const P = L => { c.beginPath(); L.forEach(([a, b]) => c.lineTo(dvMx(a), dvMy(b))); };
    for (const [col, w, dash] of [['rgba(255,132,40,0.28)', 13], ['rgba(58,20,10,0.85)', 7], ['#ff9a3c', 4, 1]]) DV_RIFT.forEach(L => { P(L); c.setLineDash(dash ? [12, 8] : []); c.lineDashOffset = -t * 22; c.strokeStyle = col; c.lineWidth = w; c.stroke(); }); c.restore();
    const ty = dvMy(DV_TR.y), ax = dvMx(DV_TR.axis), x0 = I.x, x1 = I.x + I.w;
    c.save(); c.setLineDash([9, 7]); for (const [col, w] of [['rgba(16,36,40,0.75)', 5], ['#ffffff', 2.5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, ty); c.lineTo(x1, ty); c.stroke(); } c.restore();
    for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; c.globalAlpha = Math.min(1, (1 - u) * 3, u * 8); for (const [sd, sp] of [[-1, ax - x0], [1, x1 - ax]]) { const x = ax + sd * u * sp; c.fillStyle = '#12303a'; c.beginPath(); c.arc(x, ty, 7, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, ty, 4.8, 0, TAU); c.fill(); } } c.globalAlpha = 1;
    const wob = 6 * Math.sin(t * 2); big(c, 30 - wob, ty, -1, 180, 14); big(c, 930 + wob, ty, 1, 180, 14);
    const RX = 746, LX = 16, mid = 118, rm = 842, OY = E ? 100 : 118;
    /* 左欄 */
    const o1 = text(c, tr('較古老', 'Older'), LX + 7, OY, YEL, 'left'); lead(c, o1.x + o1.w + 2, OY - 6, dvMx(700), ty - 3, YEL);
    text(c, E ? ['North American', 'Plate'] : '北美板塊', mid, E ? 136 : 158, WHT, 'center', E ? { lh: 25 } : {}); text(c, tr('向西', 'moves west'), mid, ty + 40, WHT, 'center');
    text(c, E ? ['Arrows: direction.', 'Real speed: a few', 'cm a year', '(sped up here)'] : ['箭頭＝板塊移動方向', '實際每年只移動', '數公分', '（動畫已加速）'], LX + 7, 278, WHT, 'left', { lh: 28 });
    if (E) { const K = [['#eb9ba5', 'Youngest'], ['#d6e4b2', 'Middle age'], ['#fded57', 'Oldest']]; text(c, 'Map key:', LX + 7, 408, WHT, 'left'); K.forEach(([col, s], i) => { const y = 438 + i * 31; text(c, s, LX + 42, y, WHT, 'left'); c.fillStyle = col; c.fillRect(LX + 4, y - 18, 24, 21); c.strokeStyle = WHT; c.lineWidth = 1.5; c.strokeRect(LX + 4, y - 18, 24, 21); }); }
    /* 右欄 */
    lead(c, RX - 2, 72, dvMx(1003), dvMy(120), '#ff9a3c'); text(c, E ? ['Mid-ocean ridge', '(rift zone)'] : '中洋脊／裂谷帶', RX, E ? 72 : 80, '#ffb066', 'left', { lh: 25 });
    const RY = E ? 130 : 118; lead(c, RX - 2, RY - 6, dvMx(1160), ty - 3, YEL); text(c, tr('較古老', 'Older'), RX, RY, YEL, 'left');
    text(c, tr('歐亞板塊', 'Eurasian Plate'), rm, E ? 163 : 158, WHT, 'center'); text(c, tr('向東', 'moves east'), rm, ty + 40, WHT, 'center');
    lead(c, RX - 2, 264, dvMx(950), dvMy(420), '#ff9fd0'); text(c, E ? ['Youngest in', 'the centre'] : '中央較年輕', RX, E ? 264 : 270, '#ff9fd0', 'left', { lh: 25 });
    const SW = 196, sy = E ? 362 : 338, tot = DV_TR.seg[4][1] - DV_TR.seg[0][0], sax = RX + (DV_TR.axis - DV_TR.seg[0][0]) / tot * SW;
    text(c, E ? ['Along the', 'white line'] : '沿白色虛線看', RX, sy - (E ? 36 : 12), WHT, 'left', { lh: 25 });
    DV_TR.seg.forEach(([a, b, col]) => { c.fillStyle = col; c.fillRect(RX + (a - DV_TR.seg[0][0]) / tot * SW, sy, (b - a + 1) / tot * SW, 26); }); c.strokeStyle = WHT; c.lineWidth = 2; c.strokeRect(RX, sy, SW, 26);
    c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(sax, sy + 29); c.lineTo(sax - 8, sy + 42); c.lineTo(sax + 8, sy + 42); c.closePath(); c.fill();
    text(c, tr('西', 'W'), RX + 2, sy + 62, WHT, 'left', { plate: false }); text(c, tr('東', 'E'), RX + SW - 2, sy + 62, WHT, 'right', { plate: false }); text(c, tr('中洋脊', 'ridge'), sax, sy + 64, '#ffb066', 'center', { plate: false });
    text(c, E ? ['Old→young→old:', 'mirror image'] : ['老 → 新 → 老', '兩側對稱'], RX, sy + 102, YEL, 'left', { lh: 28 });
  }

  /* ══════════ 接上原檔（v5Canvas 每格讀全域的 dvDraw）══════════ */
  const ST = window.DV2 = { stat: 'new', err: null };
  window.dvDraw = function (c, t, dt) {
    dvPointer(); dvTick(dt); const isIce = DVS.mode === 'ice';
    if (!ST.err) { c.save(); try { isIce ? ice(c, t) : ocean(c, t); c.restore(); return; } catch (e) { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[dv 重畫] 改用舊畫法', e); } c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, H), 0, 0); }
    isIce ? dvIce(c, t) : dvOcean(c, t);
  };
  /* 趁瀏覽器有空時先把貼圖算好，切進分頁才不會頓一下 */
  const jobs = [() => world(), () => flow(), () => { atlas(); field(); sea(); pillows(); }, () => deep()], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 400);
  const run = () => { const j = jobs.shift(); if (!j) return; try { j(); } catch (e) {} idle(run); }; setTimeout(() => idle(run), 1200);
})();
