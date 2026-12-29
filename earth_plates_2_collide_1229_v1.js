/* ==================================================================
   earth_plates_2 分頁四「造山壓縮機」寫實重畫（2026-12-30）
   只換畫面：狀態（CLS）、clGeo() 的寬度／厚度、按鈕、clTick 的節奏、畫布拖曳、狀態文字都沿用原檔；畫錯時自動退回原本的 clDraw。
   切面：每個像素用 clGeo() 反算「材料座標 ξ、厚度比例 f」再查岩石貼圖，所以岩層、褶皺都跟著材料走，地殼厚度＝原檔的 T。
   山：先把山體用「雨滴侵蝕」刻出山脊與河谷（只算一次），再依擠壓程度抬高；雪只出現在原檔的雪線（CL.SNOW）以上。
   ================================================================== */
(function () {
  'use strict';
  if (typeof CL === 'undefined' || typeof CLS === 'undefined' || typeof clGeo !== 'function' || typeof window.clDraw !== 'function') return;
  const { W, H, CX, Y0, H0, L0 } = CL, PI = Math.PI, TAU = PI * 2;
  const HZ = 50, KZ = 300, QB = 0.64, ZM = KZ * (1 / QB - 1);                       /* 地平線、遠近比例、後緣縮小比例、方塊的深度 */
  const BT = 60, BB = 462, BH = BB - BT, G0 = 318;                                   /* 逐點上色的範圍、地函貼圖起點 */
  const WHT = '#f6f3ea', YEL = '#ffe066', ORG = '#fdba74', HOTC = '#ffd166', COLDC = '#b4cbe4', CYAN = '#7fe9fb', GRN = '#86efac', CCL = '#fde68a', PNK = '#ff9fd0';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p, mod = (a, n) => ((a % n) + n) % n;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const css = (C, a) => `rgba(${C.map(v => Math.round(clamp(v, 14, 255))).join()},${a === undefined ? 1 : a})`;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = Math.ceil(w); s.height = Math.ceil(h); return s; };
  const CACHE = {}, cached = (k, f) => CACHE[k] || (CACHE[k] = f());
  const en = () => tr('zh', 'en') === 'en';
  const RT = new Float32Array(65536); for (let i = 0, s = 90127; i < 65536; i++) { s = s * 16807 % 2147483647; RT[i] = s / 2147483647; }
  function nz(x, y, sd) {   /* 平滑雜訊，-0.5–0.5 */
    const ix = Math.floor(x), iy = Math.floor(y); let a = x - ix, b = y - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const v = (i, j) => RT[(i * 157 + j * 7919 + sd * 1013) & 65535];
    return (v(ix, iy) * (1 - a) + v(ix + 1, iy) * a) * (1 - b) + (v(ix, iy + 1) * (1 - a) + v(ix + 1, iy + 1) * a) * b - 0.5;
  }
  const geoAt = s => { const k = CLS.s; CLS.s = s * 100; const G = clGeo(); CLS.s = k; return G; };   /* 借原檔的幾何；只讀不改 */

  /* ══════════ 山：在「擠到底」的樣子上刻出河谷，之後每一格只是抬高、壓窄 ══════════ */
  const GX = 1.25, RELIEF = 74; let MT = null, mtGen = null;
  function* mtBuild() {
    const G = geoAt(1), NX = Math.round(G.L * GX) + 1, NZ = Math.round(ZM * GX) + 1, E = new Float32Array(NX * NZ), U = new Float32Array(NX);
    for (let i = 0; i < NX; i++) { const x = i / GX - G.L / 2; U[i] = Math.exp(-0.5 * (x / CL.SIG) ** 2); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = i / GX, z = j / GX, wx = x + nz(x / 60, z / 60, 3) * 46, wz = z + nz(x / 60, z / 60, 5) * 46, r = (p, s) => 1 - 2 * Math.abs(nz(wx / p, wz / (p * 1.25), s));
      const n = r(66, 7) * r(66, 7) * 0.62 + r(33, 9) * 0.3 + r(15, 11) * 0.1 + nz(x / 6, z / 6, 13) * 0.03 + nz(x / 120, z / 80, 15) * 0.34;
      E[j * NX + i] = (74 * U[i] + Math.pow(U[i], 0.62) * (n - 0.5) * 1.75 * RELIEF) * GX;
    }
    yield;
    /* 雨滴侵蝕：水往低處流，陡的地方帶走土石、緩的地方堆下來 → 樹枝狀河谷、尖銳山脊 */
    const ND = 52000; let sd = 77123; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let d = 0; d < ND; d++) {
      if (d % 5200 === 5199) yield;
      let x = 1 + rnd() * (NX - 3), z = 1 + rnd() * (NZ - 3), dx = 0, dz = 0, v = 1, w = 1, sed = 0;
      for (let k = 0; k < 34; k++) {
        const i = x | 0, j = z | 0, a = x - i, b = z - j, o = j * NX + i, h0 = E[o], h1 = E[o + 1], h2 = E[o + NX], h3 = E[o + NX + 1], hh = (h0 * (1 - a) + h1 * a) * (1 - b) + (h2 * (1 - a) + h3 * a) * b;
        dx = dx * 0.08 - ((h1 - h0) * (1 - b) + (h3 - h2) * b) * 0.92; dz = dz * 0.08 - ((h2 - h0) * (1 - a) + (h3 - h1) * a) * 0.92; const l = Math.hypot(dx, dz); if (l < 1e-5) break; dx /= l; dz /= l;
        const X = x + dx, Z = z + dz; if (X < 1 || Z < 1 || X >= NX - 2 || Z >= NZ - 2) break;
        const p = (Z | 0) * NX + (X | 0), A = X - (X | 0), B = Z - (Z | 0), nh = (E[p] * (1 - A) + E[p + 1] * A) * (1 - B) + (E[p + NX] * (1 - A) + E[p + NX + 1] * A) * B, dh = nh - hh, cap = Math.max(-dh, 0.02) * v * w * 3.2; let q;
        if (dh > 0 || sed > cap) q = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3; else q = -Math.min((cap - sed) * 0.24, -dh);
        sed -= q; E[o] += q * (1 - a) * (1 - b); E[o + 1] += q * a * (1 - b); E[o + NX] += q * (1 - a) * b; E[o + NX + 1] += q * a * b;
        v = Math.sqrt(Math.max(0.05, v * v - dh * 0.5)); if (v > 4) v = 4; w *= 0.97; x = X; z = Z;
      }
    }
    yield;
    /* 太陡的地方會崩落：坡度超過上限就往下搬，山坡才會是一面一面的斜坡 */
    for (let it = 0; it < 14; it++) { if (it % 9 === 8) yield; const f = it & 1; for (let jj = 1; jj < NZ - 1; jj++) { const j = f ? NZ - 1 - jj : jj; for (let ii = 1; ii < NX - 1; ii++) { const o = j * NX + (f ? NX - 1 - ii : ii); for (const [n, t] of [[1, 1.7], [-1, 1.7], [NX, 1.25], [-NX, 1.25]]) { const d = E[o] - E[o + n] - t; if (d > 0) { E[o] -= d * 0.24; E[o + n] += d * 0.24; } } } } }
    /* 去掉一格寬的刺、算明暗 */
    const S = new Float32Array(E); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; E[o] = S[o] * 0.5 + (S[o - 1] + S[o + 1] + S[o - NX] + S[o + NX]) * 0.125; }
    const blur = (A, r) => { const T = new Float32Array(A.length), O = new Float32Array(A.length); for (let j = 0; j < NZ; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * NX + clamp(i, 0, NX - 1)]; for (let i = 0; i < NX; i++) { T[j * NX + i] = s / (2 * r + 1); s += A[j * NX + Math.min(NX - 1, i + r + 1)] - A[j * NX + Math.max(0, i - r)]; } } for (let i = 0; i < NX; i++) { let s = 0; for (let j = -r; j <= r; j++) s += T[clamp(j, 0, NZ - 1) * NX + i]; for (let j = 0; j < NZ; j++) { O[j * NX + i] = s / (2 * r + 1); s += T[Math.min(NZ - 1, j + r + 1) * NX + i] - T[Math.max(0, j - r) * NX + i]; } } return O; };
    const B = blur(E, 9), SH = new Float32Array(E.length), SL = new Float32Array(E.length), N1 = new Float32Array(E.length), N2 = new Float32Array(E.length), N3 = new Float32Array(E.length), R = new Float32Array(E.length); yield;
    let pk = -1, pv = -1e9;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const o = j * NX + i, gx = (E[j * NX + Math.min(NX - 1, i + 1)] - E[j * NX + Math.max(0, i - 1)]) / 2, gz = (E[Math.min(NZ - 1, j + 1) * NX + i] - E[Math.max(0, j - 1) * NX + i]) / 2, l = Math.sqrt(1 + gx * gx + gz * gz);
      /* 光從左上方、略偏觀眾這側來 */
      let sun = (gx * 0.86 + gz * 0.16 + 0.52) / l, sh = 0; for (let k = 2; k < 26; k += 3) { const I = i - k; if (I < 0) break; const h = E[Math.max(0, j - (k >> 2)) * NX + I] - E[o] - k * 0.92; if (h > sh) sh = h; }
      sun *= 1 - 0.62 * smooth(0, 7, sh);
      SH[o] = clamp(0.34 + Math.max(0, sun) * 1.06, 0.2, 1.42) * clamp(1 + (E[o] - B[o]) * 0.026, 0.55, 1.22); SL[o] = 1 - 1 / l; R[o] = E[o] / GX - 74 * U[i];
      const zz = j / GX, xx = i / GX; N1[o] = nz(xx / 9, zz / 7, 63); N2[o] = nz(xx / 1.3, zz / 1.6, 65); N3[o] = nz(xx / 45, zz / 40, 67); if (zz > 30) { const q = KZ / (KZ + zz), v = (E[o] / GX - (Y0 - HZ)) * q; if (v > pv) { pv = v; pk = o; } }
    }
    MT = { NX, NZ, R, SH, SL, N1, N2, N3, pk: [(pk % NX), Math.floor(pk / NX)], X1: null }; const T = MT.X1 = new Float32Array(2049);   /* ξ → 擠到底時的欄位 */
    for (let k = 0, i = 0; k <= 2048; k++) { const u = k / 2048; while (i < G.n - 1 && G.xi[i + 1] < u) i++; T[k] = clamp((i + (u - G.xi[i]) / (G.xi[i + 1] - G.xi[i])) / G.n, 0, 1) * (NX - 1); }
    return MT;
  }
  function mtStep() { if (MT) return true; if (!mtGen) mtGen = mtBuild(); return mtGen.next().done; }
  const mount = () => { while (!mtStep()); return MT; };

  /* ══════════ 岩石貼圖（材料座標 ξ × 厚度比例 f）══════════ */
  const TW = 1024, TH = 256, LB = [0, 0.15, 0.3, 0.47, 0.64, 0.81, 1.01];            /* 六層岩石的上下界；化石都在最上面兩層 */
  const LC = [[222, 208, 172], [140, 140, 130], [220, 178, 108], [178, 108, 78], [200, 160, 112], [140, 116, 102]];   /* 石灰岩、頁岩、砂岩、紅色泥岩、砂岩、變質岩 */
  const base = () => cached('base', () => {
    const A = new Uint8Array(TW * TH * 3); for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
      const u = i / TW, f = (j + 0.5) / TH, fw = f + nz(u * 26, 1, 21) * 0.012 + nz(u * 90, 2, 23) * 0.006; let L = 0; while (L < 5 && fw >= LB[L + 1]) L++;
      const a = (fw - LB[L]) / (LB[L + 1] - LB[L]), y = fw * H0; let s = 1; const lam = (p, k, sd) => nz(u * 5, y / p, sd) * k;
      if (L === 0) { const row = Math.floor(a * 3), jx = (u * 46 + (row & 1) * 0.5 + 0.3 * nz(row, 1, 5)) % 1; s = 1 + lam(3.2, 0.12, 31) - (jx < 0.055 ? 0.2 : 0) - ((a * 3) % 1 < 0.12 && row ? 0.18 : 0); }
      else if (L === 1) s = 1 + lam(1.1, 0.42, 33) + lam(3, 0.2, 35);
      else if (L === 2) { const c = (y * 0.55 + u * 260) % 7; s = 1 + lam(4, 0.18, 37) + (c < 1.1 ? -0.1 : 0.02); }                       /* 交錯層 */
      else if (L === 3) s = 1 + lam(1.5, 0.34, 39) + lam(5, 0.22, 41);
      else if (L === 4) { const jx = (u * 34 + Math.floor(a * 2) * 0.43) % 1; s = 1 + lam(3.4, 0.24, 43) - (jx < 0.04 ? 0.16 : 0); }
      else s = 1 + nz(u * 34 + nz(u * 12, y / 9, 44) * 2, y / 2.4 + nz(u * 20, 3, 45) * 3, 47) * 0.44;                                   /* 片麻岩的條紋 */
      const e = a * (LB[L + 1] - LB[L]) * TH; if (L && e < 1.6) s *= 0.6; else if (L && e < 3.2) s *= 1.1; const o = (j * TW + i) * 3, C = LC[L]; for (let k = 0; k < 3; k++) A[o + k] = clamp(C[k] * s, 16, 255);
    } return A;
  });
  /* 顆粒紋理做三張（沒擠、一半、擠到底），各自在那個形狀下不變形，中間再混合，岩石才不會被拉成長條 */
  const GRK = [0, 0.5, 1];
  const grain = k => cached('gr' + k, () => {
    const G = geoAt(GRK[k]), A = new Float32Array(TW * TH); for (let i = 0, a = 0; i < TW; i++) {
      const u = i / TW; while (a < G.n - 1 && G.xi[a + 1] < u) a++; const x = G.xs[a] + (u - G.xi[a]) / (G.xi[a + 1] - G.xi[a]) * G.dx, T = G.T[a];
      for (let j = 0; j < TH; j++) { const f = j / TH, y = f * T, r = Math.abs(nz(x / 24 + y / 60, y / 40, 57 + k)), cr = r < 0.012 && nz(x / 40, y / 40, 59) > 0.02 ? -0.2 : 0; A[j * TW + i] = 1 + nz(x / 1.7, y / 1.5, 51 + k) * 0.24 + nz(x / 5, y / 4, 53) * 0.2 + nz(x / 46, y / 34, 55) * 0.2 + cr; }
    } return A;
  });

  /* ══════════ 逆斷層（示意）：靠中間的上盤往上、往外推 ══════════ */
  const FLT = [], FE = 0.78;   /* 原課程沒有講斷層，先不畫；要加時填 [地表 ξ、傾斜、上盤在哪一側] */
  const throwAt = (u, f, g) => { let d = 0; for (let k = 0; k < FLT.length; k++) { const F = FLT[k], q = (u - F[0] - F[1] * f) * F[2]; if (q > 0 && q < 0.09) { const e = 1 - q / 0.09; d += 0.105 * e * e * (1 - smooth(0.45, FE, f)) * g; } } return d; };

  /* ══════════ 方塊：切面＋往後延伸的地表 ══════════ */
  const BC = canvas(W, BH), bx = BC.getContext('2d', { willReadFrequently: true }); let IM = null, drawn = -1, cost = 0, skip = false;
  const cXI = new Float32Array(W + 2), cT0 = new Float32Array(W + 2), cT = new Float32Array(W + 2), cD = new Float32Array(W + 2), cU = new Float32Array(W + 2), FRONT = new Float32Array(W + 2), TOP = new Float32Array(W + 2);
  const cMK = Array.from({ length: 4 }, () => new Float32Array(TH + 1));
  function block() {
    const G = clGeo(), s = G.s; if (s === drawn) return; if (cost > 7 && !skip && drawn >= 0 && Math.abs(s - drawn) < 0.03) { skip = true; return; } skip = false; drawn = s; const q0 = performance.now(); const M = mount(), { NX, NZ, R, SH, SL, N1, N2, N3, X1 } = M; if (!IM) IM = bx.createImageData(W, BH); const D = IM.data; new Uint32Array(D.buffer).fill(0);
    const xl = Math.max(0, Math.ceil(G.xl - 0.5)), xr = Math.min(W - 1, Math.floor(G.xr - 0.5));
    for (let x = xl; x <= xr + 1; x++) { const u = clamp((x + 0.5 - G.xl) / G.dx, 0, G.n - 1e-4), i = u | 0, w = u - i, L = A => A[i] + (A[i + 1] - A[i]) * w; const q = cXI[x] = clamp(L(G.xi), 0, 0.99999); cT0[x] = L(G.top0); cT[x] = L(G.T); cD[x] = L(G.d); const k = q * 2048, m = k | 0; cU[x] = X1[m] + (X1[m + 1] - X1[m]) * (k - m); }
    const g = Math.pow(s, 1.25), fold = 0.75 * s, snowE = Y0 - CL.SNOW, rough = smooth(0.12, 1, s) * 0.09;
    /* ── 地表 ── */
    const hgt = (x, Z) => {   /* 世界座標 x（0–960）、深度 Z → 高度 y */
      let xf = x - 0.5; if (xf < xl) xf = xl; else if (xf > xr) xf = xr; const i = xf | 0, w = xf - i, T0 = cT0[i] + (cT0[i + 1] - cT0[i]) * w, U = Math.min(NX - 1.001, cU[i] + (cU[i + 1] - cU[i]) * w), zf = Math.min(NZ - 1.001, Z * GX), a = U | 0, b = zf | 0, p = U - a, r = zf - b, o = b * NX + a;
      const h = (R[o] * (1 - p) + R[o + 1] * p) * (1 - r) + (R[o + NX] * (1 - p) + R[o + NX + 1] * p) * r; let k = i + (nz(Z / 46, 1, 61) - nz(0, 1, 61)) * 26 | 0; if (k < xl) k = xl; else if (k > xr) k = xr;
      const zf2 = smooth(2, 34, Z); return T0 - (cD[i] + (cD[i + 1] - cD[i]) * w + (cD[k] - cD[i]) * Math.min(1, Z / 40)) * (1 - fold * zf2) - h * g * (rough + (1 - rough) * zf2);
    };
    for (let x = xl; x <= xr; x++) FRONT[x] = hgt(x + 0.5, 0);
    const dZ = 2.1, NS = Math.ceil(ZM / dZ);
    for (let sx = xl; sx <= xr; sx++) {
      const xc = sx + 0.5 - CX; let ys = FRONT[sx], yi = Math.ceil(ys), Zp = 0, last = -1;
      for (let n = 1; n <= NS; n++) {
        const Z = Math.min(ZM - 0.01, n * dZ), q = KZ / (KZ + Z), X = CX + xc / q; if (X < G.xl || X > G.xr) break;
        const Y = hgt(X, Z), sy = HZ + (Y - HZ) * q, yn = Math.max(BT, Math.ceil(sy));
        if (yn < yi) {
          const i = clamp(X - 0.5, xl, xr) | 0, slo = (cD[Math.min(xr, i + 2)] - cD[Math.max(xl, i - 2)]) / 4, un = Math.min(NX - 1, cU[i] + 0.5 | 0), ia = Math.min(xr, i + 1), fs = 1 + clamp(slo * (1 - fold * smooth(2, 34, Z)), -0.7, 0.5) * 0.62, hz = 0.05 + 0.26 * smooth(20, ZM, Z), am = Math.min(1, g * 1.25) * smooth(3, 26, Z);
          for (let y = yn; y < yi; y++) {
            const e = clamp((y - sy) / Math.max(0.8, ys - sy), 0, 1), Zy = Z + (Zp - Z) * e, o = Math.min(NZ - 1, Zy * GX | 0) * NX + un, el = Y0 - (HZ + (y - HZ) * (KZ + Zy) / KZ), st = SL[o], sh = (1 + (SH[o] - 1) * am) * fs, n1 = N1[o], n2 = N2[o], n3 = N3[o];
            /* 平原（草地、乾土）→ 森林 → 裸岩 → 雪 */
            let r = 150 + n3 * 70 + n1 * 26, gg = 146 + n3 * 26 + n1 * 20, b = 92 + n3 * 34 + n1 * 14; const fo = smooth(6, 20, el + n1 * 18) * (1 - smooth(30, 52, el + n1 * 20)); r += (82 - r) * fo * 0.85; gg += (104 - gg) * fo * 0.85; b += (64 - b) * fo * 0.85;
            const ro = clamp(smooth(26, 50, el + n1 * 22) + smooth(0.24, 0.44, st) * smooth(8, 26, el) * am, 0, 1); r += (150 + n1 * 34 - r) * ro; gg += (130 + n1 * 28 - gg) * ro; b += (112 + n1 * 26 - b) * ro;
            const sn = smooth(-3, 8, el - snowE + n1 * 20 - Math.max(0, st - 0.36) * 120); let k = sh * (1 + n2 * 0.2 * (1 - sn)); if (sn > 0) { const t = clamp((sh - 0.36) / 0.72, 0, 1); r += (lerp(104, 253, t) / k - r) * sn; gg += (lerp(130, 252, t) / k - gg) * sn; b += (lerp(164, 248, t) / k - b) * sn; }
            const p = ((y - BT) * W + sx) * 4; D[p] = r * k * (1 - hz) + 152 * hz; D[p + 1] = gg * k * (1 - hz) + 186 * hz; D[p + 2] = b * k * (1 - hz) + 198 * hz; D[p + 3] = 255;
          }
          yi = yn; last = sy;
        }
        ys = sy; Zp = Z;
      }
      TOP[sx] = last < 0 ? 999 : last;
      if (last > BT + 1) { const p = ((yi - BT) * W + sx) * 4, q = p - W * 4; D[q] = D[p]; D[q + 1] = D[p + 1]; D[q + 2] = D[p + 2]; D[q + 3] = 255 * clamp(yi - last, 0, 1); }   /* 山稜線的邊緣柔化 */
    }
    /* ── 切面 ── */
    const A = base(), k0 = s < 0.5 ? 0 : 1, wk = smooth(0, 1, (s - GRK[k0]) * 2), GA = grain(k0), GB = grain(k0 + 1), fg = smooth(0.24, 0.8, s);
    for (let x = xl; x <= xr; x++) {
      const u = cXI[x], tx = u * TW | 0, T = cT[x], d = cD[x], K = 1 / (T + 0.82 * d), y0 = Math.floor(FRONT[x]), y1 = cT0[x] + T - d * 0.18, yb = Math.min(BB, Math.ceil(y1)), pl = u > 0.5 ? 0.9 : 1.02, near = fg > 0 && u > 0.25 && u < 0.75;
      const sl = clamp((cD[Math.min(xr, x + 3)] - cD[Math.max(xl, x - 3)]) / 6, -1, 1) * 0.1; let t = 0;
      for (let y = Math.max(BT, y0); y < yb; y++) {
        const f0 = (y + 0.5 - cT0[x] + d) * K, f = clamp(f0, 0, 0.9999); t = near ? throwAt(u, f, fg) : 0; const vf = Math.min(TH - 1.01, Math.max(0, (f + t) * TH - 0.5)), vi = vf | 0, vw = vf - vi, v = vi * TW + tx, gi = (f * TH | 0) * TW + tx, dp = y - FRONT[x];
        const k = (GA[gi] + (GB[gi] - GA[gi]) * wk) * pl * (1.06 - 0.24 * f0 + sl) * (dp < 2.5 ? 1.16 : 1), p = ((y - BT) * W + x) * 4, q = v * 3, q2 = q + TW * 3; D[p] = (A[q] + (A[q2] - A[q]) * vw) * k; D[p + 1] = (A[q + 1] + (A[q2 + 1] - A[q + 1]) * vw) * k; D[p + 2] = (A[q + 2] + (A[q2 + 2] - A[q + 2]) * vw) * k; D[p + 3] = y + 1 > y1 ? 255 * clamp(y1 - y, 0, 1) : 255;
      }
    }
    bx.putImageData(IM, 0, 0); cost = cost * 0.8 + (performance.now() - q0) * 0.2;   /* 機器較慢時，移動中改成兩格重算一次 */
  }
  /* 畫在切面上的線：地表邊緣、斷層、板塊交界 */
  function edges(c, G) {
    const s = G.s, fg = smooth(0.24, 0.8, s); c.save(); c.lineJoin = c.lineCap = 'round';
    clPoly(c, clLine(G, 1)); c.strokeStyle = 'rgba(40,16,12,0.7)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(255,226,190,0.5)'; c.lineWidth = 1.4; c.stroke();
    const xl = Math.ceil(G.xl), xr = Math.floor(G.xr) - 1; c.beginPath(); for (let x = xl; x <= xr; x += 2) c.lineTo(x + 0.5, FRONT[x] + 0.5); c.strokeStyle = 'rgba(52,40,26,0.55)'; c.lineWidth = 2.4; c.stroke();
    /* 切面頂端的薄雪（雪線以上） */
    c.beginPath(); let on = false; for (let x = xl; x <= xr; x++) { if (FRONT[x] < CL.SNOW - 3) { if (on) c.lineTo(x + 0.5, FRONT[x]); else c.moveTo(x + 0.5, FRONT[x]); on = true; } else on = false; } c.strokeStyle = 'rgba(244,248,250,0.95)'; c.lineWidth = 3; c.stroke();
    if (fg > 0.02) for (const F of FLT) { const P = []; for (let k = 0; k <= 12; k++) { const f = k / 12 * FE; P.push(clAt(G, F[0] + F[1] * f, f)); } P[0][1] = Math.max(P[0][1], FRONT[Math.round(P[0][0])] || 0); c.globalAlpha = fg; clPoly(c, P); c.strokeStyle = 'rgba(38,24,18,0.85)'; c.lineWidth = 2.4; c.stroke(); c.globalAlpha = 1; }
    const sp = []; for (let k = 0; k <= 12; k++) sp.push(clAt(G, 0.5, k / 12)); c.strokeStyle = 'rgba(36,20,12,0.75)'; c.lineWidth = 6.5; clPoly(c, sp); c.stroke(); c.strokeStyle = '#ff9a3c'; c.lineWidth = 3.4; clPoly(c, sp); c.stroke();
    c.restore();
  }
  function fossils(c, G) { const fg = smooth(0.24, 0.8, G.s); let best = null; for (const [u, f0, kind] of CL_FOS) { let f = f0; for (let k = 0; k < 4; k++) f = Math.max(0.055, f0 - throwAt(u, f, fg)); const p = clAt(G, u, f), a = clAt(G, u - 0.006, f), b = clAt(G, u + 0.006, f); clFossil(c, p[0], p[1], Math.atan2(b[1] - a[1], b[0] - a[0]), kind, 9); if (!best || p[1] < best[1]) best = p; } return best; }

  /* ══════════ 地函：平滑底色＋很淡的晶粒（不動）；流動用箭頭表示 ══════════ */
  function glow(c, col, x, y, rx, ry, a) { const S = cached('g' + col, () => { const T = canvas(64, 64), k = T.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32), C = hex(col); g.addColorStop(0, css(C, 1)); g.addColorStop(0.4, css(C, 0.5)); g.addColorStop(1, css(C, 0)); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return T; }); const o = c.globalAlpha; c.globalAlpha = o * clamp(a, 0, 1); c.drawImage(S, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; }
  const mantle = () => cached('man', () => {
    if (!clCvPath) clCvBuild(); const h = H - G0, S = canvas(W, h), m = S.getContext('2d'), g = m.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#74301f'); g.addColorStop(0.45, '#98412a'); g.addColorStop(1, '#bd5a30'); m.fillStyle = g; m.fillRect(0, 0, W, h);
    const { P, Ht } = clCvPath; for (let i = 0; i < P.length; i += 10) { const k = Ht[i], hot = k > 0.5; for (const x of [P[i][0], W - P[i][0]]) glow(m, hot ? '#f08a42' : '#5a5668', x, P[i][1] - G0, 80, 56, (hot ? k - 0.5 : 0.5 - k) * 0.42); }
    const Q = canvas(W, h), q = Q.getContext('2d'); let n = 0; q.fillStyle = 'rgb(100,54,40)'; q.fillRect(0, 0, W, h);
    for (let j = 0; j < 17; j++) for (let i = 0; i < 41; i++) { n++; const x = (i + 0.7 * (hash(n) - 0.5) + (j & 1) * 0.5) * 25, y = (j + 0.6 * (hash(n * 1.7) - 0.5)) * 15, C = [150, 84, 62].map(v => v * (0.86 + 0.26 * hash(n * 2.9))), z = 0.72 + 0.3 * hash(n * 4.7); q.save(); q.translate(x, y); q.rotate((hash(n * 3.3) - 0.5) * 0.7); q.beginPath(); for (let k = 0; k <= 7; k++) { const a0 = (k % 7 + 0.6 * (hash(n * 7 + k % 7) - 0.5)) / 7 * TAU, r = z * (0.82 + 0.24 * hash(n * 9 + k % 7)); q.lineTo(Math.cos(a0) * 18 * r, Math.sin(a0) * 10.4 * r); } const e = q.createLinearGradient(-6, -9, 6, 9); e.addColorStop(0, css(C.map(v => v * 1.16))); e.addColorStop(1, css(C.map(v => v * 0.8))); q.fillStyle = e; q.fill(); q.strokeStyle = css(C.map(v => v * 0.52), 0.65); q.lineWidth = 1.7; q.stroke(); q.restore(); }
    m.globalAlpha = 0.24; m.drawImage(Q, 0, 0); return S;
  });
  function arrows(c) {   /* 路徑、位置、冷熱都照原檔 */
    const { P, len } = clCvPath, n = Math.floor(len / CL_CV.GAP); c.save(); c.lineJoin = 'round';
    for (const sd of [1, -1]) { const X = x => sd > 0 ? x : W - x; c.beginPath(); for (const p of P) c.lineTo(X(p[0]), p[1]); c.closePath(); c.strokeStyle = 'rgba(50,20,14,0.45)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = 'rgba(255,250,238,0.55)'; c.lineWidth = 2.2; c.stroke();
      for (let k = 0; k < n; k++) { const [x, y, ux, uy, h] = clCvAt(CLS.ph * 26 + k * len / n); c.save(); c.transform(ux * sd, uy, -uy * sd, ux, X(x), y); c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -10); c.lineTo(-4, 0); c.lineTo(-9, 10); c.closePath(); c.strokeStyle = 'rgba(48,18,12,0.85)'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = kMix('#c3dbf5', '#ffe794', h); c.fill(); c.restore(); } }
    c.restore();
  }

  /* ══════════ 天空、壓縮機 ══════════ */
  const sky = () => cached('sky', () => {
    const w = 320, h = 118, S = canvas(w, h), k = S.getContext('2d'), im = k.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y / h, X = x * 3, Y = y * 3; let q = 0, a = 0.55; for (let e = 0, f = 1 / 110; e < 4; e++, f *= 2.1, a *= 0.5) q += nz(X * f * 0.55 + 7, Y * f * 1.7, 71 + e) * a; const cl = smooth(0.02, 0.4, q + 0.1) * smooth(0.12, 0.5, p) * 0.42, o = (y * w + x) * 4, K = smooth(0.02, 0.62, p); [[16, 126], [50, 168], [66, 184]].forEach(([A, B], e) => { const v = lerp(A, B, K); im.data[o + e] = v + (222 - v) * cl; }); im.data[o + 3] = 255; }
    k.putImageData(im, 0, 0); const T = canvas(W, 354), c = T.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(S, 0, 0, W, 354); return T;
  });
  const px = (x, q) => CX + (x - CX) * q, py = (y, q) => HZ + (y - HZ) * q;
  const steel = () => cached('stl', () => { const S = canvas(512, H0), c = S.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H0); g.addColorStop(0, '#7f949a'); g.addColorStop(0.12, '#5d737a'); g.addColorStop(0.55, '#435860'); g.addColorStop(1, '#2b3c44'); c.fillStyle = g; c.fillRect(0, 0, 512, H0); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(220,236,240,0.045)' : 'rgba(16,26,32,0.07)'; c.fillRect(hash(i) * 512 - 60, hash(i * 1.7) * H0, 60 + 160 * hash(i * 2.3), 1); }
    for (const y of [9, H0 - 9]) for (let x = 14; x < 512; x += 32) { c.fillStyle = 'rgba(16,26,32,0.6)'; c.beginPath(); c.arc(x + 0.8, y + 1, 3.6, 0, TAU); c.fill(); c.fillStyle = '#9fb2b7'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x - 0.8, y - 0.9, 1, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(16,26,32,0.4)'; c.fillRect(0, 17, 512, 1.6); c.fillRect(0, H0 - 19, 512, 1.6); return S; });
  function press(c, G) {
    const quad = (P, f) => { c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); };
    for (const k of [1, -1]) {
      const e = k > 0 ? G.xl : G.xr, out = k > 0 ? -420 : W + 420, a = k > 0 ? 0 : e, w = k > 0 ? e : W - e, PT = 10, i = e - k * PT; let g = c.createLinearGradient(0, py(Y0, QB), 0, Y0); g.addColorStop(0, '#6d858c'); g.addColorStop(1, '#8fa5aa');
      quad([[out, Y0], [e, Y0], [px(e, QB), py(Y0, QB)], [px(out, QB), py(Y0, QB)]], g);
      c.strokeStyle = 'rgba(20,34,40,0.35)'; c.lineWidth = 1.4; for (const q of [0.9, 0.8, 0.71]) { c.beginPath(); c.moveTo(px(out, q), py(Y0, q)); c.lineTo(px(e, q), py(Y0, q)); c.stroke(); }
      c.save(); c.beginPath(); c.rect(a, Y0, w, H0); c.clip(); c.drawImage(steel(), k > 0 ? e - 512 : e, Y0); c.restore();
      /* 推板：貼著地殼的厚鋼板 */
      const T = Y0 - 5, B = Y0 + H0 + 3; quad([[i, T], [e, T], [px(e, QB), py(T, QB)], [px(i, QB), py(T, QB)]], '#c9d6d6'); g = c.createLinearGradient(Math.min(i, e), 0, Math.max(i, e), 0); g.addColorStop(0, '#dfe8e6'); g.addColorStop(0.5, '#b2c2c4'); g.addColorStop(1, '#7c9096'); c.fillStyle = g; c.fillRect(Math.min(i, e), T, PT, B - T); c.strokeStyle = 'rgba(16,28,34,0.8)'; c.lineWidth = 1.6; c.strokeRect(Math.min(i, e), T, PT, B - T);
      c.fillStyle = 'rgba(16,24,28,0.6)'; c.fillRect(a, Y0 + H0, w, 2.5);
      const mx = k > 0 ? (e - PT) / 2 : (e + PT + W) / 2, wob = 5 * CLS.mov * Math.sin(CLS.ph * 6) * k, l = clamp(w * 0.32, 24, 46); text(c, tr('擠壓', 'Push'), mx, Y0 + 47, CYAN, 'center', { bg: 'rgba(12,32,38,0.6)', free: true }); clArrow(c, mx - l * k + wob, Y0 + 77, mx + l * k + wob, Y0 + 77, CYAN, 6, 18);
    }
  }

  /* ══════════ 文字與標示 ══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x,y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = o.lh || 27, m = o.free ? 4 : 12; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)); let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, m, W - m - w);
    if (o.plate !== false) { c.fillStyle = o.bg || 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); } else { c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,28,34,0.85)'; c.lineWidth = 5; }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; S.forEach((s, i) => { const q = c.measureText(s).width, xx = al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X; if (o.plate === false) c.strokeText(s, xx, y + i * lh); c.fillStyle = col; c.fillText(s, xx, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14 };
  }
  function lead(c, x1, y1, x2, y2, col) { c.save(); c.lineCap = 'round'; for (const [k, w] of [['rgba(10,28,34,0.75)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = col; c.strokeStyle = 'rgba(10,28,34,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x2, y2, 4.4, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  function dragHint(c, x, y, t) {   /* 拖曳提示：和「海底擴張」同一個樣子 */
    const on = !!CLS.drag, s = tr('左右拖曳', 'Drag sideways'); c.save(); c.globalAlpha = on ? 1 : 0.88; c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; const w = c.measureText(s).width, L = w + 74, X = Math.max(8, x - L / 2), q = on ? 0 : 2.5 * Math.sin(t * 2.4);
    e_rr(c, X, y - 25, L, 35, 17); c.fillStyle = on ? 'rgba(20,92,112,0.95)' : 'rgba(12,44,54,0.82)'; c.fill(); c.strokeStyle = on ? CYAN : 'rgba(127,233,251,0.6)'; c.lineWidth = 1.8; c.stroke();
    const hx = X + 31, hy = y - 7.5; c.fillStyle = CYAN; c.beginPath(); c.arc(hx, hy, 5.5, 0, TAU); c.fill(); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(hx + m * (19 + q), hy); c.lineTo(hx + m * (10.5 + q), hy - 6.5); c.lineTo(hx + m * (10.5 + q), hy + 6.5); c.closePath(); c.fill(); }
    c.fillStyle = WHT; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, X + 59, y); c.restore();
  }

  function labels(c, G, t, fos) {
    const E = en(), p = CLS.s, s = p / 100, st = clStage(p), xl0 = CX - L0 / 2, xr0 = CX + L0 / 2, NP = { plate: false }, SM = { bg: 'rgba(12,32,38,0.72)' }, r2 = E ? { lh: 25, bg: SM.bg } : SM;
    /* 原始地表 */
    if (CLS.ghost) {
      c.save(); c.setLineDash([13, 8]); for (const [k, w] of [['rgba(30,14,26,0.85)', 7], [PNK, 3.6]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(xl0, Y0); c.lineTo(xr0, Y0); c.moveTo(xl0, Y0 + H0); c.lineTo(xr0, Y0 + H0); c.stroke(); } c.restore();
      text(c, tr('原始地表', 'Original ground'), 946, Y0 - 14, PNK, 'right'); text(c, tr('原始地殼底部', 'Original crust base'), 946, Y0 + H0 + 24, PNK, 'right');
      const mx = CX + 30, ty = clYx(G, mx, 0), by = clYx(G, mx, 1);
      if (Y0 - ty > 26) { clDim(c, mx, Y0 - 3, mx, ty + 3, PNK); text(c, E ? ['Higher', 'than before'] : '高出原本地表', mx + 18, (Y0 + ty) / 2 + (E ? 0 : 12), PNK, 'left', { lh: 25 }); }
      if (by - (Y0 + H0) > 26) { clDim(c, mx, Y0 + H0 + 3, mx, by - 3, PNK); text(c, tr('底部更深', 'Base goes deeper'), mx + 18, Math.max(Y0 + H0 + 26, (Y0 + H0 + by) / 2 + 8) + (E ? 6 : 0), PNK, 'left'); }
    }
    /* 厚度 */
    const x1 = CX - 50, t1 = clYx(G, x1, 0), b1 = clYx(G, x1, 1); clDim(c, x1, t1 + 4, x1, b1 - 4, '#4ade80'); const my = E ? (p < 5 ? 284 : 270 - 22 * Math.min(1, s * 2)) : lerp(286, 292, s);
    text(c, p < 5 ? tr('地殼厚度', 'Crust thickness') : E ? ['Thickness:', 'more'] : '厚度：增加', x1 - 14, my, GRN, 'right', r2);
    if (p >= 5) { const x2 = G.xr - 18, t2 = clYx(G, x2, 0), b2 = clYx(G, x2, 1); clDim(c, x2, t2 + 4, x2, b2 - 4, WHT); text(c, E ? ['Original', 'thickness'] : '原本厚度', x2 - 16, E ? 258 : 286, WHT, 'right', r2); }
    text(c, E ? ['Continental', 'crust'] : '大陸地殼', G.xl + 14, E ? 309 : 327, CCL, 'left', r2); text(c, E ? ['Continental', 'crust'] : '大陸地殼', G.xr - 34, E ? 311 : 327, CCL, 'right', r2);
    if (p >= 5) { const q = clAt(G, 0.5, 1); text(c, tr('板塊交界', 'Plate boundary'), q[0], q[1] + 24, ORG, 'center'); }
    /* 寬度 */
    clDim(c, xl0, 487, xr0, 487, 'rgba(246,243,234,0.85)', true); text(c, tr('原本寬度', 'Original width'), CX, 495, WHT, 'center'); clDim(c, G.xl, 518, G.xr, 518, CYAN); text(c, p < 5 ? tr('現在寬度', 'Width now') : tr(`寬度：縮短 ${Math.round(CL.R * p)}%`, `Width: ${Math.round(CL.R * p)}% shorter`), CX, 526, CYAN, 'center');
    /* 地函 */
    if (E) { text(c, 'Hot mantle rock rises', 94, 402, HOTC, 'left'); text(c, ['Cause: convection', 'pushes plates together'], 94, 431, ORG, 'left', { lh: 25 }); text(c, 'Mantle', 864, 402, ORG, 'right'); text(c, ['Cools, gets', 'denser, sinks'], 864, 431, COLDC, 'right', { lh: 25 }); }
    else { text(c, '熱的地函上升', 94, 412, HOTC, 'left'); text(c, '原因：熱對流把板塊往中間推', 94, 446, ORG, 'left'); text(c, '地函', 866, 412, ORG, 'right'); text(c, '冷卻變重，往下沉', 866, 446, COLDC, 'right'); }
    /* 褶皺 */
    clA(c, clamp((p - 22) / 10, 0, 1), () => { [[1 / 6, -1, tr('背斜：向上拱', 'Anticline: arches up'), 152], [8 / 9, 1, tr('向斜：向下凹', 'Syncline: sags down'), 152]].forEach(([u, k, S, y]) => { const q = clAt(G, u, 0), x = q[0] + k * lerp(10, 90, s); lead(c, x, y + 4, q[0], q[1] + 2, YEL); text(c, S, x, y, YEL, 'center'); }); });
    if (p < 12) { lead(c, CX - 60, 152, CX - 100, Y0 + 22, YEL); text(c, tr('近乎水平的岩層', 'Nearly flat rock layers'), CX, 146, YEL, 'center'); }
    /* 山脈、化石 */
    const M = mount(), hx = M.pk[0], hz = M.pk[1] / GX, U1 = cU; let i = Math.ceil(G.xl) + 1; while (i < G.xr - 2 && U1[i] < hx) i++; const q = KZ / (KZ + hz), pm = Math.round(px(i, q)); let pxx = pm; for (let k = pm - 22; k <= pm + 22; k++) if (TOP[k] < TOP[pxx]) pxx = k; const pyy = Math.max(72, TOP[pxx]);
    clA(c, clamp((p - 55) / 10, 0, 1), () => { lead(c, 250, 88, pxx - 1, pyy + 3, GRN); text(c, tr('山脈', 'Mountain range'), 246, 96, GRN, 'right', { size: 24 }); });
    clA(c, clamp((p - 65) / 10, 0, 1), () => text(c, tr('例：喜馬拉雅山脈', 'e.g. the Himalayas'), 246, 124, WHT, 'right'));
    clA(c, clamp((p - 60) / 10, 0, 1), () => { lead(c, 662, 100, fos[0] + 9, fos[1] - 5, WHT); text(c, tr('海洋化石被抬高', 'Marine fossils lifted up'), 668, 106, WHT, 'left'); });
    dragHint(c, 100, 206, t);
    /* 固定標籤 */
    text(c, tr('大陸碰撞剖面', 'Continental collision: cross-section'), 16, 32, YEL, 'left', { size: 24, plate: false }); text(c, tr('示意圖：不依真實比例；實際造山要上千萬年', 'Not to scale. Real time: tens of millions of years.'), 16, 61, WHT, 'left', NP);
    text(c, [tr('尚未擠壓', 'Not squeezed yet'), tr('岩層開始彎曲', 'Layers start to bend'), tr('明顯褶皺', 'Clear folds'), tr('山脈成形', 'Mountains form')][st], 944, 32, YEL, 'right', { size: 24, plate: false });
    const L = text(c, tr('＝海洋生物化石', '= marine fossil'), 944, 63, WHT, 'right', NP); clFossil(c, L.x - 32, 56, 0, 1, 9); clFossil(c, L.x - 9, 57, 0, 0, 9);
  }

  function draw(c, t) {
    block(); const G = geoAt(drawn); c.drawImage(sky(), 0, 0); c.drawImage(mantle(), 0, G0); arrows(c);
    /* 山根外圍的柔和陰影 */
    c.save(); c.lineJoin = 'round'; clPoly(c, clLine(G, 1)); for (const [w, a] of [[26, 0.1], [15, 0.14], [8, 0.18]]) { c.lineWidth = w; c.strokeStyle = `rgba(40,14,12,${a})`; c.stroke(); } c.restore();
    press(c, G); c.drawImage(BC, 0, BT); edges(c, G); labels(c, G, t, fossils(c, G));
  }

  /* ══════════ 接上原檔（v5Canvas 每格讀全域的 clDraw）══════════ */
  const old = window.clDraw, ST = window.CL2 = { stat: 'new', err: null };
  window.clDraw = function (c, t, dt) {
    if (ST.err) return old(c, t, dt);
    clPointer(); clTick(dt); c.save(); try { draw(c, t); c.restore(); } catch (e) { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[cl 重畫] 改用舊畫法', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, H), 0, 0); old(c, t, 0); }
  };
  /* 趁瀏覽器有空時先把貼圖算好（山分成很多小段算），切進分頁才不會頓一下 */
  const jobs = [mtStep, base, () => grain(0), () => grain(1), () => grain(2), sky, () => { mantle(); steel(); }], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 120);
  const run = () => { const j = jobs[0]; if (!j) return; try { if (j !== mtStep || j()) { jobs.shift(); if (j !== mtStep) j(); } } catch (e) { jobs.shift(); } idle(run); }; setTimeout(() => idle(run), 1000);
})();
