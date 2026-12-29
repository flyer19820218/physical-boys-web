/* ==================================================================
   earth_plates_2 分頁三「隱沒帶與地震深度」寫實重畫（2026-12-29）
   只換畫面：狀態（SBS）、五個步驟、sbTick 的節奏、狀態文字都沿用原檔；畫錯時自動退回原本的 sbDraw。
   幾何照原檔：板塊上表面 sbTop／sbY、震源 SB_Q、熔融區 SB.MX/MY、火山 SB.VX、深度尺 SB_DEP、對流圈 sbCvBuild 都直接讀原檔，位置不變。
   立體感：前面是切面；後面的海底、海溝、大陸坡、山脈、火山弧用「一欄一欄往遠處掃」的高度圖算出來，往同一個消失點延伸。
   地函：一顆顆熱但仍是固體的岩石晶粒，沿著對流圈慢慢走；熔融只發生在下沉板塊「上方」的地函（晶粒之間的小滴），板塊本身不熔成一池。
   ================================================================== */
(function () {
  'use strict';
  if (typeof SB === 'undefined' || typeof SBS === 'undefined' || typeof window.sbDraw !== 'function') return;
  const { W, H, SL, FL, TH, XT, XE, VX, VY, MX, MY } = SB, PI = Math.PI, TAU = PI * 2;
  const VP = 300, HZ = 48, KZ = 180, PM = 0.12, LM = 18, BH = 216, G0 = 186;   /* 消失點、地平線、遠近比例、最遠縮小比例、板塊下緣又冷又硬的地函厚度、地表緩衝高、地函起點 */
  const WHT = '#f6f3ea', YEL = '#ffe066', ORG = '#fdba74', HOTC = '#ffd166', COLDC = '#b4cbe4', CYAN = '#7fe9fb', GRN = '#86efac', OCL = '#dbe7f1', CCL = '#fde68a';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p, mod = (a, n) => ((a % n) + n) % n;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const css = (C, a) => `rgba(${C.map(v => Math.round(clamp(v, 14, 255))).join()},${a === undefined ? 1 : a})`;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = Math.ceil(w); s.height = Math.ceil(h); return s; };
  const CACHE = {}, cached = (k, f) => CACHE[k] || (CACHE[k] = f());
  const en = () => tr('zh', 'en') === 'en', ease = p => kEase(clamp(p, 0, 1));
  const RT = new Float32Array(65536); for (let i = 0, s = 48271; i < 65536; i++) { s = s * 16807 % 2147483647; RT[i] = s / 2147483647; }
  function noise(x, y, cx, cy, w, h, sd) {   /* 可以無縫接續的雜訊（週期 w、h），-0.5–0.5 */
    const nx = Math.max(1, Math.round(w / cx)), ny = Math.max(1, Math.round(h / cy)), fx = x / w * nx, fy = y / h * ny, ix = Math.floor(fx), iy = Math.floor(fy);
    let a = fx - ix, b = fy - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const x0 = mod(ix, nx), x1 = (x0 + 1) % nx, y0 = mod(iy, ny), y1 = (y0 + 1) % ny, v = (i, j) => RT[(i * 157 + j * 7919 + sd * 1013) & 65535];
    return (v(x0, y0) * (1 - a) + v(x1, y0) * a) * (1 - b) + (v(x0, y1) * (1 - a) + v(x1, y1) * a) * b - 0.5;
  }

  /* ══════════ 貼圖（只算一次）══════════ */
  const TX = 512, TZ = 256;
  const tile = f => { const A = new Float32Array(TX * TZ); for (let y = 0; y < TZ; y++) for (let x = 0; x < TX; x++) A[y * TX + x] = f(x, y); return A; };
  const N2 = (x, y, a, b, s) => noise(x, y, a, b, TX, TZ, s);
  /* 海底：平行海溝方向的小丘＋細碎玄武岩 */
  const texSea = () => cached('sea', () => { const f = (x, y) => { const X = x + N2(x, y, 60, 60, 3) * 22; return (0.5 - Math.abs(N2(X, y, 34, 128, 5))) * 1.3 + N2(X, y, 13, 64, 7) * 0.8 + N2(x, y, 5, 6, 8) * 0.45; }; return tile((x, y) => clamp(0.92 + (f(x, y) - f(x - 2, y)) * 1.1 + N2(x, y, 3, 3, 9) * 0.3 + N2(x, y, 90, 90, 11) * 0.3, 0.3, 1.6)); });
  const texRidge = () => cached('rdg', () => tile((x, y) => { const X = x + N2(x, y, 70, 50, 13) * 40, r = (a, b, s) => 1 - 2 * Math.abs(N2(X, y, a, b, s)); return r(86, 86, 15) * 0.56 + r(38, 38, 17) * 0.28 + r(16, 16, 19) * 0.16; }));
  const texRdgS = () => cached('rdgs', () => tile((x, y) => { const X = x + N2(x, y, 70, 50, 13) * 40, r = (a, b, s) => 1 - 2 * Math.abs(N2(X, y, a, b, s)); return r(86, 86, 15) * 0.64 + r(38, 38, 17) * 0.36; }));   /* 遠處用的平滑版，才不會變成一根根尖刺 */
  const WIG = Float32Array.from({ length: 2048 }, (_, z) => (noise(z, 3, 60, 60, 2048, 64, 71) * 34 + noise(z, 9, 23, 60, 2048, 64, 73) * 12) * smooth(0, 50, z));   /* 彎彎的海岸線 */
  const wig = z => { const i = Math.min(2046, z | 0), f = Math.min(1, z - i); return WIG[i] + (WIG[i + 1] - WIG[i]) * f; };
  const bi = (A, x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, x0 = i & 511, x1 = (i + 1) & 511, r0 = (j & 255) * TX, r1 = ((j + 1) & 255) * TX; return (A[r0 + x0] * (1 - a) + A[r0 + x1] * a) * (1 - b) + (A[r1 + x0] * (1 - a) + A[r1 + x1] * a) * b; };
  const texLand = () => cached('lnd', () => tile((x, y) => N2(x, y, 70, 64, 21) * 0.9 + N2(x, y, 20, 18, 23) * 0.6 + N2(x, y, 5, 5, 25) * 0.4));
  function splat(k, x, y, rx, ry, rot, C, ed, tw) {   /* 一顆石頭：左上亮、右下暗、邊緣有縫 */
    for (const X of tw && x < 20 ? [x, x + tw] : tw && x > tw - 20 ? [x, x - tw] : [x]) {
      const g = k.createRadialGradient(X - rx * 0.35, y - ry * 0.45, 0.4, X, y, Math.max(rx, ry) * 1.05), v = q => css(C.map(e => e * q));
      g.addColorStop(0, v(1.26)); g.addColorStop(0.55, v(1)); g.addColorStop(1, v(0.66)); k.fillStyle = g; k.beginPath(); k.ellipse(X, y, rx, ry, rot, 0, TAU); k.fill(); k.strokeStyle = `rgba(20,24,28,${ed})`; k.lineWidth = 0.9; k.stroke();
    }
  }
  /* 海洋板塊的切面：枕狀熔岩 → 直立岩牆 → 粗粒輝長岩（到 TH 為止＝海洋地殼），再下面是又冷又硬的地函最上部 */
  const SW = 1024, SHT = TH + LM;
  const texSlab = () => cached('slab', () => {
    const S = canvas(SW + 16, SHT), k = S.getContext('2d'), OC = hex(SB_OC); let n = 0; k.fillStyle = css(OC.map(v => v * 0.6)); k.fillRect(0, 0, SW, SHT);
    k.fillStyle = 'rgb(92,70,58)'; k.fillRect(0, TH, SW, LM);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 78; i++) { n++; splat(k, (i + 0.5 + 0.7 * (hash(n) - 0.5) + (j & 1) * 0.5) * SW / 78 % SW, TH + 3 + j * 6.4 + 2 * hash(n * 1.7), 8 + 3 * hash(n * 2.7), 4.2 + 1.2 * hash(n * 3.9), 0.3 * (hash(n * 4.1) - 0.5), [126, 98, 82].map(v => v * (0.84 + 0.34 * hash(n * 5.9))), 0.4, SW); }
    k.save(); k.beginPath(); k.rect(0, 0, SW, TH); k.clip(); k.fillStyle = css(OC.map(v => v * 0.7)); k.fillRect(0, 0, SW, TH);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 128; i++) { n++; splat(k, (i + 0.5 + 0.8 * (hash(n) - 0.5) + (j & 1) * 0.5) * SW / 128 % SW, 17 + j * 4.4 + hash(n * 1.3), 4.6 + 2 * hash(n * 2.1), 2.8 + 1.4 * hash(n * 2.9), hash(n * 3.7), OC.map(v => v * (0.72 + 0.4 * hash(n * 5.1))), 0.22, SW); }
    for (let x = 0, i = 0; x < SW; i++) { const w = Math.min(SW - x, 3 + 4 * hash(i * 7.7)), v = 0.76 + 0.38 * hash(i * 3.3), g = k.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, css(OC.map(e => e * v * 1.2))); g.addColorStop(0.35, css(OC.map(e => e * v))); g.addColorStop(1, css(OC.map(e => e * v * 0.72))); k.fillStyle = g; k.fillRect(x, 4, w + 0.5, 11 + 3 * hash(i * 2.1)); x += w; }
    for (let j = 1; j >= 0; j--) for (let i = 0; i < 100; i++) { n++; splat(k, (i + 0.5 + 0.6 * (hash(n) - 0.5) + (j & 1) * 0.5) * SW / 100 % SW, 2.2 + j * 3.6, 5.4 + 2 * hash(n * 2.7), 3.2 + hash(n * 3.9), 0.3 * (hash(n * 4.1) - 0.5), OC.map(v => v * (0.98 + 0.34 * hash(n * 5.9))), 0.55, SW); }
    k.restore(); k.fillStyle = 'rgba(24,26,30,0.55)'; k.fillRect(0, TH - 1, SW, 1.6); k.drawImage(S, 0, 0, 16, SHT, SW, 0, 16, SHT); return S;
  });
  /* 大陸地殼的切面：上面是微微褶皺的沉積岩層，往下變成粗粒花崗岩；靠海溝的一角是被刮下來堆疊的沉積物 */
  const CX0 = 396, CY0 = 20, CTW = W - CX0, CTH = 210;
  const texCont = () => cached('cont', () => {
    const S = canvas(CTW, CTH), k = S.getContext('2d'), im = k.createImageData(CTW, CTH), n = (x, y, a, b, s) => noise(x, y, a, b, 1024, 512, s);
    for (let j = 0; j < CTH; j++) for (let i = 0; i < CTW; i++) {
      const x = CX0 + i, y = CY0 + j, by = sbLandY(Math.max(x, 400)), d = y - by, fold = 7 * Math.sin(x / 47 + 1.2) + 4 * Math.sin(x / 21) + n(x, y, 60, 40, 31) * 14;
      const q = (d + fold + 200) / 6.5, b = Math.floor(q), fr = q - b, sed = mix([176, 134, 82], [226, 188, 126], hash(b * 3.7)), edge = fr < 0.16 ? 0.72 : 1.0;
      let A = sed.map(v => v * edge * (1 + n(x, y, 3, 3, 33) * 0.24));
      const sp = n(x, y, 3.2, 3.2, 35), sp2 = n(x, y, 4.4, 3.6, 37), gr = mix([190, 152, 104], [150, 112, 74], smooth(30, 120, d)), G = mix(mix(gr, [226, 200, 164], smooth(0.12, 0.34, sp)), [92, 72, 58], smooth(0.14, 0.36, sp2));
      const B = mix(gr, G, 0.62).map(v => v * (1 + n(x, y, 46, 26, 39) * 0.34 + n(x + y * 1.4, y, 90, 9, 41) * 0.16)), m = smooth(26, 50, d + n(x, y, 30, 20, 43) * 22);
      let C = mix(A, B, m); const wd = 1 - smooth(440, 486, x + n(x, y, 24, 24, 45) * 22 + (y - 150) * 0.25);   /* 增積的沉積物 */
      if (wd > 0) { const u = (y - (x - 400) * 0.9 + n(x, y, 30, 30, 47) * 8) / 11, f = u - Math.floor(u); C = mix(C, mix([132, 112, 88], [170, 146, 110], hash(Math.floor(u) * 5.3)).map(v => v * (f < 0.14 ? 0.62 : 1) * (1 + sp * 0.3)), wd); }
      const o = (j * CTW + i) * 4, sh = lerp(1.04, 0.8, smooth(0, 120, d)); for (let e = 0; e < 3; e++) im.data[o + e] = clamp(C[e] * sh, 16, 255); im.data[o + 3] = 255;
    }
    k.putImageData(im, 0, 0); return S;
  });

  /* ══════════ 地形：地表高度（數值＝切面上的 y，越小越高）══════════ */
  const XMIN = -800, XN = 3500, LAND = new Float32Array(XN), FLOOR = new Float32Array(XN), ARC = new Float32Array(XN);
  for (let i = 0; i < XN; i++) LAND[i] = sbLandY(clamp(i + XMIN, 400, W));
  let floorP = -1; function setFloor(p) { if (p === floorP) return; floorP = p; let s = XMIN; for (let i = 0; i < XN; i++) { const x = i + XMIN; FLOOR[i] = sbY(Math.min(x, 1000), p); if (i) s += Math.hypot(1, FLOOR[i] - FLOOR[i - 1]); ARC[i] = s; } }
  const CONES = [[598, 74, 50, 46], [586, 165, 56, 52], [600, 290, 54, 54]];   /* 火山弧：平行海溝一座一座排過去 */
  const cone = (d, h, B, g) => { const b = B * (0.5 + 0.5 * g); return d >= b ? 0 : Math.min(h * g * Math.pow(1 - d / b, 1.22) * 1.13, h * g); };
  const FR = x => { let m = 0; for (const [px, h, w] of SB_AND) m = Math.max(m, h * Math.max(0, 1 - Math.abs(x - px) / w)); return m; };
  const FRT = new Float32Array(1000); for (let x = 0; x < 1000; x++) FRT[x] = Math.max(0, FR(x) * (0.9 + 0.2 * hash(x * 0.37 | 0)) + (FR(x) > 3 ? noise(x, 5, 7, 7, 1024, 64, 51) * 6 : 0));
  function terr(X, Z, g, gv) {
    let i = X - XMIN; if (i < 0) i = 0; else if (i > XN - 2) i = XN - 2; i |= 0;
    if (X <= XT) return FLOOR[i];
    const zi = (Z & 255) * TX, w = Z < 1 ? 0 : wig(Z) * smooth(402, 440, X) * (1 - smooth(560, 700, X)); const jf = clamp(X - XMIN + w, 0, XN - 2), j = jf | 0, base = LAND[j] + (LAND[j + 1] - LAND[j]) * (jf - j);
    let y = base; const f = FLOOR[i]; if (f < y) y = f; if (X < 440) return y;
    const u = (X & 511), hl = smooth(455, 560, X); y -= hl * (2.2 + (Z < 1 ? 0 : texLand.A[zi + u] * 4 * (1 - smooth(60, 260, Z)))) * (Z < 1 ? 0.4 : 1);
    if (g > 0 && X > 470 && X < 990) { const k = smooth(0, 34, Z), a = X < 998 ? FRT[X | 0] + (FRT[(X | 0) + 1] - FRT[X | 0]) * (X - (X | 0)) : 0, b = k > 0 ? smooth(478, 560, X) * (1 - smooth(850, 985, X)) * clamp((lerp(bi(texRidge.A, X, Z), bi(texRdgS.A, X, Z), smooth(60, 240, Z)) - 0.22) * 96, 0, 64) : 0; y -= g * lerp(a * 0.34, b, k); }
    if (gv > 0 && X > 520 && X < 670) { let m = 0; for (let q = 0; q < 3; q++) { const C = CONES[q], dx = X - C[0], dz = Z - C[1], d = Math.sqrt(dx * dx + dz * dz); if (d < C[3]) { const v = cone(d, C[2], C[3], gv) * (1 - 0.09 * Math.sin(Math.atan2(dz, dx) * 11 + q) * smooth(4, 20, d)); if (v > m) m = v; } } if (m > 0) y = Math.min(y, base - m); }
    return y;
  }

  /* ══════════ 往後延伸的地表：一欄一欄由近掃到遠，地形或板塊有變才重算；海底的岩石每次只重新查表 ══════════ */
  const FOG = [22, 82, 110], FOGD = [12, 50, 76], HAZE = [140, 188, 197], DQ = 0.0067;
  const B0 = canvas(W, BH), BX2 = B0.getContext('2d', { willReadFrequently: true }); let IM = null, floorQ = -1, gQ = 0, vQ = 0, gKey = '', fKey = '', nF = 0;
  const PXI = new Int32Array(60000), PXU = new Int32Array(60000), PXL = new Float32Array(60000), PXF = new Float32Array(180000);
  const front = (x, g, gv) => terr(x, 0, g, gv);
  function ground(p, g, gv, off) {
    if (IM && !(tick & 1)) { p = floorQ; g = gQ; gv = vQ; }   /* 地形最多兩格重算一次，和地函錯開 */
    const key = p.toFixed(4) + '/' + g.toFixed(3) + '/' + gv.toFixed(3); let dirty = false;
    if (key !== gKey) {
      const part = IM && g === gQ && gv === vQ; gKey = key; floorQ = p; gQ = g; vQ = gv; dirty = true; setFloor(p); if (!IM) IM = BX2.createImageData(W, BH); const D = IM.data, L = texLand.A; const X9 = part ? 480 : W; nF = 0; if (part) for (let y = 0; y < BH; y++) D.fill(0, y * W * 4, (y * W + X9) * 4); else D.fill(0);   /* 只有板塊在動時，陸地那半邊不用重算 */ const S0 = FL - HZ;
      const put = (o, r, gg, b) => { D[o] = r; D[o + 1] = gg; D[o + 2] = b; D[o + 3] = 255; };
      const seaTop = (sx, y) => { const q = clamp((y - HZ) / (SL - HZ), 0.02, 1), X = (sx - VP) / q, st = L[((KZ / q * 1.4) & 255) * TX + ((X * 0.35 + 900 | 0) & 511)], s = 1 + st * 0.22 * Math.sqrt(q); return [lerp(134, 38, Math.sqrt(q)) * s, lerp(190, 134, Math.sqrt(q)) * s, lerp(204, 166, Math.sqrt(q)) * s]; };
      for (let sx = 0; sx < X9; sx++) {
        const xc = sx + 0.5; let ys = front(xc, g, gv), yi = Math.min(BH, Math.ceil(ys) + 1), pp = 1, last = ys;
        for (let q = 1, ax = Math.abs(xc - VP) + 1; q > PM && yi > 0;) {
          const XQ = VP + (xc - VP) / q; q -= XQ > 420 && XQ < 1010 && g > 0 ? clamp(1.5 * q * q / ax, 0.0016, DQ) : DQ; const X = VP + (xc - VP) / q, Z = KZ * (1 / q - 1), Y = terr(X, Z, g, gv), sy = HZ + (Y - HZ) * q, yn = Math.max(0, Math.ceil(sy)); last = Y;
          if (yn < yi) {
            const Yp = Math.min(ys, BH), Y0 = HZ + (Yp - HZ) / pp, mixed = (Y > SL) !== (Y0 > SL); let sub = Y > SL; let C = null, sN = 0, sD = 0, e0 = 0, e1 = 0, fz = 0;
            for (let y = yn; y < yi; y++) {
              const o = (y * W + sx) * 4; if (mixed) sub = lerp(Y, Y0, clamp((y - sy) / Math.max(0.5, Yp - sy), 0, 1)) > SL;
              if (sub && y < SL) { const c = seaTop(sx, y); put(o, c[0], c[1], c[2]); continue; }
              if (sub) {
                const e = clamp((y - sy) / Math.max(1, ys - sy), 0, 1), r = lerp(q, pp, e), XX = VP + (xc - VP) / r, ZZ = KZ * (1 / r - 1), f = 0.2 + 0.8 * (1 - Math.exp(-ZZ / 210)), dp = smooth(150, 205, Y), fg = mix(FOG, FOGD, dp * 0.8);
                if (XX <= XT + 2) { if (nF < 60000) { const ii = clamp(XX - XMIN, 0, XN - 1) | 0, sl = FLOOR[Math.min(ii + 2, XN - 1)] - FLOOR[Math.max(0, ii - 2)]; PXI[nF] = o; PXU[nF] = ((ZZ | 0) & 255) * TX + (mod(ARC[ii] | 0, TX)); PXL[nF] = (1 - f) * clamp(1 - sl * 0.11, 0.5, 1.1) * (1 - 0.5 * dp); PXF[nF * 3] = fg[0] * f; PXF[nF * 3 + 1] = fg[1] * f; PXF[nF * 3 + 2] = fg[2] * f; nF++; } }
                else { const t1 = L[((ZZ | 0) & 255) * TX + ((XX * 1.5 | 0) & 511)], t2 = L[((ZZ * 0.5 + Y | 0) & 255) * TX + ((ZZ * 2 + XX * 0.4 | 0) & 511)], s = (0.98 + t1 * 0.5 + t2 * 0.62) * lerp(1.12, 0.66, smooth(104, 194, Y)), c = mix([150 * s, 134 * s, 108 * s], fg, clamp(f + 0.12 + dp * 0.22, 0, 1)); put(o, c[0], c[1], c[2]); }
                continue;
              }
              if (!C) {
                const Yl = terr(X - 2.2, Z, g, gv), Yz = terr(X, Z + 5, g, gv), dx = (Yl - Y) / 2.2, dz = (Y - Yz) / 5, lf = g > 0 ? 0.5 * dx + 0.5 * (terr(X - 7, Z, g, gv) - Y) / 7 : dx, sh = clamp(1 + lf * (g > 0 ? 0.85 : 0.6) - dz * 0.12, 0.34, 1.42), zi = ((Z | 0) & 255) * TX, n = L[zi + ((X * 2 | 0) & 511)], e = LAND[clamp(X - XMIN, 0, XN - 1) | 0] - Y;
                C = mix([176, 152, 104], [128, 136, 86], clamp(0.35 + L[zi + ((X * 0.6 | 0) & 511)] * 1.4, 0, 1) * smooth(500, 640, X)); if (X < 520) C = mix([206, 184, 138], C, smooth(470, 520, X));
                C = mix(C, [138, 108, 82], smooth(6, 20, e + n * 8)); let vol = 0; if (gv > 0) for (let q2 = 0; q2 < 3; q2++) { const K = CONES[q2], d = Math.hypot(X - K[0], Z - K[1]); if (d < K[3] * 0.96) vol = Math.max(vol, smooth(K[3] * 0.96, K[3] * 0.6, d)); if (d < 4 && gv > 0.6) vol = 2; }
                if (vol) C = mix(C, vol > 1 ? [206, 98, 62] : [120, 84, 74], Math.min(1, vol) * 0.85);
                sN = g > 0 && !vol ? 1 : 0; const nz = bi(L, X * 0.5, Z * 0.7) * 16 - Math.max(0, Math.abs(dx) - 0.5) * 9; e1 = e + nz; e0 = LAND[clamp(X - XMIN, 0, XN - 1) | 0] - (HZ + (Math.min(ys, BH) - HZ) / q) + nz;
                const s2 = sh * (1 + n * 0.34), f = Math.pow(1 - q, 1.9) * 1.02; fz = f; sD = smooth(1.02, 0.5, sh); C = [C[0] * s2, C[1] * s2, C[2] * s2]; if (Y > SL - 3) C = mix(C, [226, 228, 210], 0.4); C = mix(C, HAZE, f);
              }
              let c = C; if (sN) { const v = smooth(23, 32, lerp(e1, e0, clamp((y - sy) / Math.max(1, ys - sy), 0, 1))); if (v > 0) c = mix(C, mix(mix([248, 250, 250], [104, 134, 172], sD), HAZE, fz), v); }
              put(o, c[0], c[1], c[2]);
            }
            yi = yn;
          }
          ys = sy; pp = q;
        }
        for (let y = HZ; y < yi; y++) { const o = (y * W + sx) * 4, c = last > SL ? seaTop(sx, y) : HAZE; put(o, c[0], c[1], c[2]); }
      }
    }
    const fk = Math.round(off * 2) / 2; if (dirty || fk !== fKey) {
      fKey = fk; const D = IM.data, T = texSea.A, oi = Math.floor(fk), fr = fk - oi, OC = hex(SB_OC).map(v => v * 1.12);
      for (let n = 0; n < nF; n++) { const u = PXU[n], row = u & ~511, x = (u & 511) - oi, a = T[row + (x & 511)], s = (a + (T[row + ((x - 1) & 511)] - a) * fr) * PXL[n], o = PXI[n], f = n * 3; D[o] = OC[0] * s + PXF[f]; D[o + 1] = OC[1] * s + PXF[f + 1]; D[o + 2] = OC[2] * s + PXF[f + 2]; D[o + 3] = 255; }
      BX2.putImageData(IM, 0, 0);
    }
  }

  /* ══════════ 地函：熱的固體岩石晶粒，沿著原檔的兩圈對流慢慢走 ══════════ */
  const RAMP = [[0, [104, 138, 170]], [0.2, [124, 124, 142]], [0.36, [160, 88, 72]], [0.5, [188, 76, 46]], [0.72, [226, 110, 48]], [1, [255, 200, 98]]];
  const ramp = k => { for (let i = 1; i < RAMP.length; i++) if (k <= RAMP[i][0]) return mix(RAMP[i - 1][1], RAMP[i][1], (k - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return RAMP[5][1]; };
  const NL = 16, CW = 40, CH = 24, NS = 160, MB = canvas(W, H - G0), GB = canvas(W, H - G0), WARM = [150, 84, 62];   /* GB＝晶粒（全部同一個暖灰色，只留紋理） */
  const atlas = () => cached('atl', () => {
    const T = canvas(CW * 6, CH * NL), c = T.getContext('2d'); c.lineJoin = 'round';
    for (let j = 0; j < NL; j++) for (let i = 0; i < 6; i++) {
      const C = WARM.map(v => v * (0.93 + 0.14 * j / (NL - 1))); const cx = i * CW + CW / 2, cy = j * CH + CH / 2, h = n => hash(i * 17.1 + n * 3.3), P = []; for (let n = 0; n < 7; n++) { const a = (n + 0.7 * (h(n) - 0.5)) / 7 * TAU; P.push([cx + Math.cos(a) * 18 * (0.82 + 0.2 * h(n + 9)), cy + Math.sin(a) * 10.4 * (0.78 + 0.26 * h(n + 19))]); }
      const go = () => { c.beginPath(); P.forEach((p, n) => { const q = P[(n + 1) % 7], l = P[(n + 6) % 7]; c.lineTo(lerp(l[0], p[0], 0.84), lerp(l[1], p[1], 0.84)); c.quadraticCurveTo(p[0], p[1], lerp(p[0], q[0], 0.16), lerp(p[1], q[1], 0.16)); }); c.closePath(); };
      const br = 0.86 + 0.26 * h(31), m = f => C.map(v => v * f * br), g = c.createLinearGradient(cx - 6, cy - 9, cx + 6, cy + 9); g.addColorStop(0, css(m(1.16))); g.addColorStop(0.5, css(m(1))); g.addColorStop(1, css(m(0.8))); go(); c.fillStyle = g; c.fill(); c.strokeStyle = css(m(0.52), 0.65); c.lineWidth = 1.7; c.stroke();
      c.save(); go(); c.clip(); for (let n = 0; n < 9; n++) { c.fillStyle = n % 2 ? css(m(1.3), 0.45) : css(m(0.62), 0.45); c.fillRect(cx + (h(n + 51) - 0.5) * 30, cy + (h(n + 61) - 0.5) * 15, 2, 1.5); } c.restore();
    } return T;
  });
  const bed = () => cached('bed', () => {   /* 對流圈外圍、幾乎不動的地函 */
    const S = canvas(W, H - G0), k = S.getContext('2d'), A = atlas(); k.fillStyle = css(ramp(0.45).map(v => v * 0.7)); k.fillRect(0, 0, W, H - G0); let n = 0;
    for (let j = 0; j < 25; j++) for (let i = 0; i < 40; i++) { n++; const x = (i + 0.7 * (hash(n) - 0.5) + (j & 1) * 0.5) * 25, y = (j + 0.6 * (hash(n * 1.7) - 0.5)) * 15, l = clamp(Math.round((0.47 + 0.1 * noise(x, y, 160, 90, 1024, 512, 61) * 2) * (NL - 1) + (hash(n * 2.9) - 0.5) * 1.6), 4, NL - 1); k.save(); k.translate(x, y); k.rotate((hash(n * 3.3) - 0.5) * 0.7); const s = 0.72 + 0.3 * hash(n * 4.7); k.scale(s, s); k.drawImage(A, Math.floor(hash(n * 5.3) * 6) * CW, l * CH, CW, CH, -CW / 2, -CH / 2, CW, CH); k.restore(); }
    return S;
  });
  const grains = () => cached('grs', () => { const G = [[640, 1.5], [430, 1.55]].map(([n, sm], li) => { const L = []; for (let i = 0; i < n; i++) { const id = i + li * 1000 + 1, s = sm * Math.sqrt((i + 0.5) / n); L.push({ s, u: hash(id * 1.7), v: Math.floor(hash(id * 2.3) * 6), q: hash(id * 5.9), z: (0.66 + 0.4 * hash(id * 7.1)) * (1 - 0.75 * smooth(sm - 0.16, sm, s)), r: (hash(id * 9.3) - 0.5) * 0.6, w: 1 - 0.8 * smooth(0.95, sm, s), e: hash(id * 11.7) }); } return L.sort((a, b) => a.e - b.e); }); return G; });
  let LP = null, lpP = -1; const PH = [0, 0], OLD = { cv: 0, cvR: 0 };
  function loops(p) {   /* 原檔的對流路徑等分成 NS 點，順便算中心 */
    if (p === lpP) return LP; lpP = p; const [a, b] = sbCvSide(p);
    LP = sbCvBuild(p).map(lp => { const o = { lp, x: new Float32Array(NS + 1), y: new Float32Array(NS + 1), t: new Float32Array(NS + 1), c: new Float32Array(NS + 1), s: new Float32Array(NS + 1), X: 0, Y: 0 }; for (let i = 0; i <= NS; i++) { const q = sbCvAt(lp, (i % NS) / NS * lp.len); o.x[i] = q[0]; o.y[i] = q[1]; o.c[i] = q[2]; o.s[i] = q[3]; o.t[i] = q[4]; if (i < NS) { o.X += q[0] / NS; o.Y += q[1] / NS; } } return o; });
    LP.cs = a.cs; LP.sn = a.sn; LP.m = (a.c + b.c) / 2; return LP;
  }
  let tick = 0, mReady = false;
  function mantle(c, p, force) {
    if (!mReady || force || (tick++ & 1)) {
      mReady = true; const L = loops(p), G = grains(), A = atlas(), k = GB.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(bed(), 0, 0);
      for (let li = 0; li < 2; li++) { const o = L[li], sg = li ? 1 : -1; for (const g of G[li]) {
        const u = mod(g.u + PH[li] * g.w, 1) * NS, i = u | 0, f = u - i, x = o.X + (o.x[i] + (o.x[i + 1] - o.x[i]) * f - o.X) * g.s, y = o.Y + (o.y[i] + (o.y[i + 1] - o.y[i]) * f - o.Y) * g.s; if (y < G0 - 10 || y > H + 12 || x < -16 || x > W + 16) continue;
        const d = sg * (L.cs * x - L.sn * y - L.m); if (d < 2) continue; const z = g.z * (d < 16 ? d / 16 : 1), C = o.c[i], S = o.s[i], a = (C - S * g.r) * z, b = (S + C * g.r) * z, h = 0.5 + (o.t[i] + (o.t[i + 1] - o.t[i]) * f - 0.5) * smooth(0.1, 0.8, g.s) * 0.92, l = clamp(Math.round(h * (NL - 1) + (g.q - 0.5) * 1.8), 0, NL - 1);
        k.setTransform(a, b, -b, a, x, y - G0); k.drawImage(A, g.v * CW, l * CH, CW, CH, -CW / 2, -CH / 2, CW, CH);
      } } k.setTransform(1, 0, 0, 1, 0, 0);
      /* 底色＝平滑的深度漸層（越深越熱），冷熱＝沿對流圈的大範圍柔和色調，最後疊上很淡的晶粒紋理 */
      const m = MB.getContext('2d'), g = m.createLinearGradient(0, 0, 0, H - G0); g.addColorStop(0, '#74301f'); g.addColorStop(0.45, '#98412a'); g.addColorStop(1, '#bd5a30'); m.globalAlpha = 1; m.fillStyle = g; m.fillRect(0, 0, W, H - G0);
      for (const o of L) for (let i = 0; i < NS; i += 8) { const h = o.t[i], hot = h > 0.5; glow(m, hot ? '#f08a42' : '#5a5668', o.x[i], o.y[i] - G0, 105, 80, (hot ? h - 0.5 : 0.5 - h) * 0.75); }
      m.globalAlpha = 0.24; m.drawImage(GB, 0, 0); m.globalAlpha = 1;
    }
    c.drawImage(MB, 0, G0);
  }
  function arrows(c, p, t) {   /* 對流箭頭：路徑、位置、冷熱都照原檔 */
    const L = loops(p); c.save(); c.lineJoin = 'round';
    L.forEach((o, li) => {
      const lp = o.lp, wy = (x, y) => y + 3 * Math.sin(0.016 * x + 0.9 * t + 0.02 * y + li * 1.7);
      c.beginPath(); for (let i = 0; i <= NS; i++) c.lineTo(o.x[i], wy(o.x[i], o.y[i])); c.closePath(); c.strokeStyle = 'rgba(50,20,14,0.45)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = 'rgba(255,250,238,0.55)'; c.lineWidth = 2.2; c.stroke();
      const n = li ? 11 : 15, ph = li ? SBS.cvR : SBS.cv; for (let k = 0; k < n; k++) { const q = sbCvAt(lp, (ph + k / n) * lp.len), h = clamp(q[4] + 0.2 * Math.sin(TAU * (q[5] * 2 - t * 0.12 + li * 0.35)), 0, 1); c.save(); c.transform(q[2], q[3], -q[3], q[2], q[0], wy(q[0], q[1])); c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -10); c.lineTo(-4, 0); c.lineTo(-9, 10); c.closePath(); c.strokeStyle = 'rgba(48,18,12,0.85)'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = kMix('#c3dbf5', '#ffe794', h); c.fill(); c.restore(); }
    }); c.restore();
  }
  function glow(c, col, x, y, rx, ry, a) { const S = cached('g' + col, () => { const T = canvas(64, 64), k = T.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32), C = hex(col); g.addColorStop(0, css(C, 1)); g.addColorStop(0.4, css(C, 0.5)); g.addColorStop(1, css(C, 0)); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return T; }); const o = c.globalAlpha; c.globalAlpha = o * clamp(a, 0, 1); c.drawImage(S, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; }

  /* ══════════ 切面 ══════════ */
  let OFF = 0, pOld = 0;   /* 板塊往前走了多遠：下沉時＝前端前進的弧長；下沉完成後維持穩定的慢速 */
  const arcAt = x => ARC[clamp(Math.round(x - XMIN), 0, XN - 1)];
  function slab(c, p) {
    const T = texSlab(), xe = sbXEnd(p), piece = (s, w, m) => { const u = mod(s - OFF, SW); c.drawImage(T, u, 0, w, SHT, -0.6, 0, w + 1.2, SHT); };
    c.save(); const flat = p > 0 ? SB.XB : xe; for (let x = 0; x < flat;) { const u = mod(arcAt(x) - OFF, SW), w = Math.min(flat - x, SW - u); c.drawImage(T, u, 0, w, SHT, x, FL, w + 0.5, SHT); x += Math.max(w, 0.01); }
    if (p > 0) for (let x = SB.XB; x < xe; x += 3) { const w = Math.min(3, xe - x), sl = p * sbSlope(x + w / 2), l = Math.hypot(1, sl); c.save(); c.transform(1 / l, sl / l, -sl / l, 1 / l, x, sbY(x, p)); piece(arcAt(x), w * l); c.restore(); }
    /* 越深越熱：慢慢染上暖色，但仍是完整的固體板塊 */
    const edge = n => { const P = []; for (let x = 0; ; x += 4) { const q = Math.min(x, xe), y = sbY(q, p), [nx, ny] = sbNorm(p * sbSlope(q)); P.push([q + nx * n, y + ny * n]); if (q >= xe) return P; } }, a = edge(0), b = edge(SHT);
    if (p > 0.05) { const e = a[a.length - 1], g = c.createLinearGradient(440, 220, e[0], Math.max(e[1], 230)); g.addColorStop(0, 'rgba(210,84,40,0)'); g.addColorStop(1, 'rgba(210,84,40,0.4)'); sbPoly(c, a.concat(b.slice().reverse())); c.closePath(); c.fillStyle = g; c.fill(); }
    c.lineJoin = 'round'; sbPoly(c, a.concat(b.slice().reverse()).filter((q, i) => i > 0)); c.strokeStyle = 'rgba(26,18,16,0.6)'; c.lineWidth = 2; c.stroke();
    sbPoly(c, a); c.strokeStyle = 'rgba(214,230,240,0.75)'; c.lineWidth = 1.8; c.stroke(); c.restore(); return a;
  }
  function continent(c, p, g, gv, a) {
    const T = [], X0 = XT; for (let x = X0; x <= W; x += 2) T.push([x, front(x + 0.01, g, gv)]);
    /* 大陸底下又冷又硬的地函最上部（只到下沉板塊為止） */
    const low = SB_LBOT.slice(0, 3), cl = [[W, 188], [500, 188], [430, 200], [434, 226], [470, 226], [520, 217], [W, 213]];
    { const y0 = sbY(XT, p); sbPoly(c, [[XT - 2, y0 + 1], [XT + 40, y0 + 1], [XT + 40, 214], [XT - 2, y0 + SHT - 3]]); c.closePath(); if (p < 0.35) { c.save(); c.globalAlpha *= 1 - p / 0.35; c.fillStyle = 'rgb(116,96,76)'; c.fill(); c.restore(); } }   /* 還沒下沉時，兩塊板塊之間的沉積物 */
    c.save(); sbPoly(c, cl); c.closePath(); c.clip(); const S = texSlab(); for (let i = 0; i < 2; i++) c.drawImage(S, 100, TH, 560, LM, 410 + i * 560, 196 + 0, 560, LM); c.drawImage(S, 300, TH, 130, LM, 420, 209, 130, LM); c.restore();
    c.save(); c.lineJoin = 'round'; sbPoly(c, cl.slice(3)); c.strokeStyle = 'rgba(26,18,16,0.5)'; c.lineWidth = 2; c.stroke();
    sbPoly(c, T.concat(SB_LBOT)); c.closePath(); c.save(); c.clip(); c.drawImage(texCont(), CX0, CY0);
    const k = c.createLinearGradient(0, 84, 0, 205); k.addColorStop(0, 'rgba(255,236,190,0.12)'); k.addColorStop(1, 'rgba(60,34,18,0.26)'); c.fillStyle = k; c.fillRect(X0, 20, W - X0, 210);
c.restore();
    sbPoly(c, SB_LBOT.concat([[XT + 1, front(XT + 1, g, gv)]])); c.strokeStyle = 'rgba(40,24,16,0.6)'; c.lineWidth = 2; c.stroke();
    sbPoly(c, T); c.strokeStyle = 'rgba(60,40,24,0.7)'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = 'rgba(255,244,218,0.9)'; c.lineWidth = 1.6; c.stroke();
    if (gv > 0.02) { const w = 0.5 + 0.5 * gv; c.drawImage(bigCone(), VX - 60 * w, VY - 62 * gv, 120 * w, 62 * gv + 14 * w); }
    c.restore();
  }
  /* 主火山：圓錐外坡（左受光、右陰影、放射狀溝紋）＋火山口，正面切開一個楔形，看得到一層層火山灰與熔岩 */
  const bigCone = () => cached('cone', () => {
    const Q = 3, w = 120 * Q, h = 76 * Q, S = canvas(w, h), k = S.getContext('2d'), im = k.createImageData(w, h), TOP = 10, BASE = 62, R0 = 8, R1 = 50;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i / Q - 60, y = j / Q; let v = clamp((y - TOP) / (BASE - TOP), 0, 1), hw = R0 + (R1 - R0) * Math.pow(v, 1.42), u = x / hw; if (Math.abs(u) > 1) continue;
      const bow = Math.sqrt(1 - u * u); if (y < TOP || y > BASE + 9 * bow) continue;
      v = clamp((y - 9 * bow * v - TOP) / (BASE - TOP), 0, 1); const an = Math.asin(clamp(u, -1, 1)), jag = noise(v * 90 + 40, an * 40 + 100, 26, 18, 1024, 512, 81) * 0.5, gu = Math.sin(an * 15 + jag * 5) * 0.55 + Math.sin(an * 31 + 1 + jag * 7) * 0.3, n = noise(i, j, 7, 7, 1024, 512, 83);
      let L = lerp(1.5, 0.42, smooth(-0.85, 0.75, u)) * (1 + gu * 0.3 * smooth(0.04, 0.4, v)) * (1 + n * 0.28), C = mix([122, 84, 72], [150, 112, 88], v); if (v < 0.24) C = mix([104, 66, 58], C, v / 0.24);
      /* 楔形切口 */
      const cw = 5 + 17 * v; let edge = 0; if (y <= BASE + 1.5 && Math.abs(x) < cw) { const a = Math.abs(x), q = (y - TOP + a * -0.95 + 90) / 4.6, b = Math.floor(q), fr = q - b; C = [[196, 142, 104], [104, 62, 54], [222, 176, 130], [132, 78, 62]][b & 3]; L = (x < 0 ? 0.86 : 1.1) * (fr < 0.14 ? 0.7 : 1) * (1 + n * 0.16); } else if (y <= BASE + 1.5 && Math.abs(x) < cw + 1.2) L *= x < 0 ? 1.35 : 0.6;
      const o = (j * w + i) * 4; for (let e = 0; e < 3; e++) im.data[o + e] = clamp(C[e] * L, 18, 255); im.data[o + 3] = 255 * clamp((1 - Math.abs(u)) * hw * 1.6, 0, 1);
    }
    k.putImageData(im, 0, 0); k.scale(Q, Q); k.translate(60, TOP);
    let g = k.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#d8a988'); g.addColorStop(1, '#6a453c'); k.fillStyle = g; k.beginPath(); k.ellipse(0, 0.6, 9, 3.4, 0, 0, TAU); k.fill();   /* 火山口的環 */
    g = k.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, '#3c1f1b'); g.addColorStop(0.55, '#a8431f'); g.addColorStop(1, '#ec8a3c'); k.fillStyle = g; k.beginPath(); k.ellipse(0, 0.6, 6.8, 2.2, 0, 0, TAU); k.fill(); return S;
  });
  function water(c, t, x1) {   /* 切面前緣的水面與透進來的光 */
    const w = x => SL + 2 * Math.sin(x / 34 + t * 1.6) + Math.sin(x / 14 - t * 1.1); c.save();
    c.globalCompositeOperation = 'screen'; c.beginPath(); c.moveTo(0, SL); c.lineTo(x1, SL); c.lineTo(396, 192); c.lineTo(330, 170); c.lineTo(0, 170); c.closePath(); c.save(); c.clip(); for (let i = 0; i < 6; i++) { const x = 20 + i * 78 + 12 * Math.sin(t * 0.3 + i * 2), g = c.createLinearGradient(0, SL, 0, 170); g.addColorStop(0, 'rgba(170,232,246,0.13)'); g.addColorStop(1, 'rgba(120,210,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, SL); c.lineTo(x + 26, SL); c.lineTo(x + 8, 172); c.lineTo(x - 36, 172); c.closePath(); c.fill(); } c.restore();
    for (let i = 0; i < 16; i++) { const q = 0.3 + 0.62 * hash(i * 3.1), x = mod(hash(i * 5.7) * 470 + t * 5 * q, 470), xx = VP + (x - VP) * q * 1.02; if (x > 420) continue; c.fillStyle = `rgba(226,250,255,${0.14 + 0.16 * Math.sin(t * 1.4 + i * 2.3)})`; c.fillRect(xx, HZ + (SL - HZ) * q, 26 * q, 1.4); }
    c.globalCompositeOperation = 'source-over'; c.beginPath(); for (let x = 0; x <= x1; x += 6) c.lineTo(x, w(x)); c.strokeStyle = 'rgba(120,214,232,0.35)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(222,252,255,0.92)'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  function volcano(c, t, a) {   /* 熔融 → 上升 → 地殼裡的小岩漿庫 → 火山口；出現的時間照原檔 */
    const gm = ease(sbIn(a, 0, 1)), gc = sbIn(a, 0.6, 0.9), gv = ease(sbIn(a, 1.2, 0.9)), gs = sbIn(a, 2, 0.8), pu = 0.5 + 0.5 * Math.sin(t * 2.4);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, '#ff8a2e', MX + 2, MY, 74 * gm, 58 * gm, 0.62 + 0.14 * pu); c.restore();
    /* 部分熔融：晶粒還在，只有縫隙裡出現亮黃的小滴，慢慢往通道口匯聚 */
    for (let i = 0; i < 76; i++) { const an = hash(i * 2.1) * TAU, r = Math.sqrt(hash(i * 3.7)), u = mod(t * (0.1 + 0.05 * hash(i * 4.9)) + hash(i * 5.3), 1), k = 1 - 0.8 * u, x = lerp(MX + 4 + Math.cos(an) * r * 40 * k, MX, u * 0.5), y = lerp(MY + 5 + Math.sin(an) * r * 28, MY - 26, u), s = (1.3 + 1.5 * hash(i * 7.7)) * gm, q = Math.min(1, u * 6, (1 - u) * 7) * gm; if (q <= 0.02) continue; c.save(); c.globalAlpha *= q; c.translate(x, y); c.rotate((hash(i * 8.3) - 0.5) * 1.6); c.fillStyle = 'rgba(120,34,12,0.6)'; c.beginPath(); c.ellipse(0, 0, s * 1.9 + 1.2, s + 1.2, 0, 0, TAU); c.fill(); c.fillStyle = hash(i * 9.1) > 0.4 ? '#ffe68c' : '#ffc04e'; c.beginPath(); c.ellipse(0, 0, s * 1.9, s, 0, 0, TAU); c.fill(); c.restore(); }
    if (gc > 0) {
      const N = 44, P = []; for (let i = 0; i <= N * gc + 0.001; i++) { const [x, y] = sbBez(i / N); P.push([x + 1.6 * Math.sin(i * 1.7) * Math.sin(PI * i / N), y]); }
      c.save(); c.lineCap = c.lineJoin = 'round'; for (const [col, w] of [['rgba(120,40,16,0.45)', 14], ['rgba(66,20,12,0.85)', 9], ['#f07a26', 6], ['#ffc65a', 2.8]]) { sbPoly(c, P); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.restore();
      const [qx, qy] = sbBez(0.36), gl = clamp((gc - 0.36) * 4, 0, 1); if (gl > 0) { c.save(); c.translate(qx, qy); c.scale(gl, gl); const lens = (w, h) => { c.beginPath(); c.moveTo(-w, 1); c.bezierCurveTo(-w * 0.6, -h * 1.25, w * 0.5, -h * 1.4, w, 0); c.bezierCurveTo(w * 0.6, h * 1.3, -w * 0.55, h * 1.2, -w, 1); c.closePath(); }; lens(25, 13); c.fillStyle = 'rgba(110,40,20,0.5)'; c.fill(); const g = c.createRadialGradient(0, -1, 1, 0, 0, 20); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.45, '#ffb544'); g.addColorStop(1, '#dc5a1c'); lens(19, 8.5); c.fillStyle = g; c.fill(); c.restore(); }
      for (let i = 0; i < 6; i++) { const u = (t * 0.32 + i / 6) % 1; if (u > gc) continue; const [x, y] = sbBez(u); c.fillStyle = `rgba(255,248,212,${0.95 * Math.sin(PI * u)})`; c.beginPath(); c.ellipse(x, y, 2.3, 4.2, 0, 0, TAU); c.fill(); }
    }
    if (gv > 0.05) {
      const pk = VY - 52 * gv + 1; c.save(); c.lineCap = 'round'; for (const [m, l] of [[-1, 24]]) for (const [col, w] of [['rgba(150,44,16,0.9)', 5], ['#ff9a3c', 2.6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(VX + m * 7, pk + 1); c.quadraticCurveTo(VX + m * 11, pk + l * 0.45 * gv, VX + m * 19, pk + l * gv); c.stroke(); } c.fillStyle = '#ffd980'; c.beginPath(); c.ellipse(VX, pk, 6.5 * gv, 2.4, 0, 0, TAU); c.fill(); c.globalCompositeOperation = 'screen'; glow(c, '#ff8a3a', VX, pk - 2, 24 + 5 * pu, 17, 0.7 * gv); c.restore();
      if (gs > 0) for (let i = 0; i < 12; i++) { const u = (t * 0.7 + i / 12) % 1, v = (hash(i * 3.3) - 0.5) * 34, x = VX + v * u, y = pk - 30 * u * (0.6 + hash(i)) + 34 * u * u; c.fillStyle = `rgba(255,${170 + 60 * hash(i * 2) | 0},90,${(1 - u) * gs})`; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
    }
    if (gs > 0) for (let i = 0; i < 11; i++) { const u = (t * 0.13 + i / 11) % 1, x = VX + 2 + Math.pow(u, 1.2) * 92 + 4 * Math.sin(t * 0.6 + i * 2), y = VY - 54 - 44 * Math.sqrt(u) * (0.8 + 0.3 * hash(i * 3.9)), r = 7 + 19 * u; kBlob(c, '#4a5058', x + 2, y + 3, r, 0.42 * (1 - u) * gs); kBlob(c, '#d3d8dc', x - 1, y - 1, r * 0.86, 0.55 * (1 - u) * gs); }
  }

  /* ══════════ 天平 ══════════ */
  const cube = i => cached('cb' + i, () => {   /* 同樣大小的兩塊岩石：左＝玄武岩質（海洋地殼）、右＝花崗岩質（大陸地殼） */
    const S = canvas(140, 140), c = S.getContext('2d'); c.scale(2, 2); const s = 46, d = 11, x = 2, y = 15, C = i ? [204, 172, 122] : [108, 126, 142], f = [[[x, y], [x + s, y], [x + s, y + s], [x, y + s], 1], [[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y], 1.24], [[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s], 0.68]];
    f.forEach((F, q) => { c.save(); sbPoly(c, F.slice(0, 4)); c.closePath(); c.fillStyle = css(C.map(v => v * F[4])); c.fill(); c.clip(); for (let n = 0; n < 300; n++) { const k = n + q * 400 + i * 1500, r = i ? 0.8 + 1.4 * hash(k * 3.1) : 0.5 + 0.8 * hash(k * 3.1), h = hash(k * 4.3), D = i ? h < 0.3 ? [240, 226, 202] : h < 0.45 ? [92, 72, 58] : h < 0.62 ? [214, 150, 120] : [186, 152, 104] : h < 0.4 ? [66, 78, 90] : h < 0.6 ? [156, 174, 188] : [96, 112, 126]; c.fillStyle = css(D.map(v => v * F[4]), 0.62); c.beginPath(); c.ellipse(x + hash(k * 1.7) * (s + d), y - d + hash(k * 2.3) * (s + d), r * 1.3, r, h * 6, 0, TAU); c.fill(); } c.restore(); sbPoly(c, F.slice(0, 4)); c.closePath(); c.strokeStyle = 'rgba(24,22,22,0.7)'; c.lineWidth = 1; c.stroke(); });
    c.strokeStyle = 'rgba(255,250,236,0.5)'; c.lineWidth = 1.2; sbPoly(c, [[x, y + s], [x, y], [x + s, y]]); c.stroke(); return S;
  });
  function balance(c, t, a) {
    const E = en(), BX = 242, BY = 311, L = 66, x0 = 133, tilt = 0.17 * ease(sbIn(a, 0.5, 1.1)) + 0.012 * Math.sin(t * 2.4) * sbIn(a, 1.6, 0.4), cs = Math.cos(tilt), sn = Math.sin(tilt);
    c.save(); c.fillStyle = 'rgba(12,32,38,0.86)'; e_rr(c, x0, 288, (BX - x0) * 2, 194, 12); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 1.5; c.stroke();
    const br = (x, w) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#7a5a28'); g.addColorStop(0.35, '#f3d995'); g.addColorStop(1, '#80602c'); return g; };
    c.fillStyle = br(BX - 4, 8); c.fillRect(BX - 3.5, BY, 7, 78); c.fillStyle = br(BX - 26, 52); e_rr(c, BX - 26, 387, 52, 7, 3); c.fill();
    const l = [BX - L * cs, BY + L * sn], r = [BX + L * cs, BY - L * sn];
    [[l, 0, '3.0'], [r, 1, '2.7']].forEach(([[x, y], i, s]) => { c.strokeStyle = 'rgba(240,230,206,0.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 20, y + 15); c.moveTo(x, y); c.lineTo(x + 27, y + 9); c.stroke(); c.drawImage(cube(i), x - 27, y + 1, 70, 70); text(c, s, x - 2, y + 47, i ? '#2b1c10' : '#ffffff', 'center', { plate: false, line: i ? 'rgba(255,240,212,0.85)' : 'rgba(18,28,36,0.9)', lw: 4 }); });
    c.lineCap = 'round'; c.strokeStyle = '#5e4420'; c.lineWidth = 7.5; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(r[0], r[1]); c.stroke(); c.strokeStyle = '#eccd84'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#f3d995'; c.strokeStyle = '#5e4420'; c.lineWidth = 1.5; for (const [x, y, q] of [[BX, BY, 6], [l[0], l[1], 3.4], [r[0], r[1], 3.4]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); c.stroke(); }
    const NP2 = { plate: false }; text(c, E ? 'Same size: oceanic' : '同樣大小：', BX, 418, WHT, 'center', NP2); text(c, E ? 'crust is heavier' : '海洋地殼比較重', BX, 444, WHT, 'center', NP2); text(c, tr('→ 密度大的會沉', '→ Denser one sinks'), BX, 472, YEL, 'center', NP2); c.restore();
  }

  /* ══════════ 地震 ══════════ */
  function quakes(c, t, a, bare) {
    const E = en();
    if (!bare) sbA(c, sbIn(a, 0, 0.5), () => {
      const RX = 24; for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(12,28,34,0.85)'; c.lineWidth = 11; c.beginPath(); c.moveTo(RX, SB_DEP[k][1]); c.lineTo(RX, SB_DEP[k + 1][1]); c.stroke(); c.strokeStyle = SB_QC[k]; c.lineWidth = 6.5; c.beginPath(); c.moveTo(RX, SB_DEP[k][1] + 1.5); c.lineTo(RX, SB_DEP[k + 1][1] - 1.5); c.stroke(); }
      text(c, tr('深度', 'Depth'), 19, 84, WHT, 'left'); SB_DEP.forEach(([km, y], i) => { c.strokeStyle = WHT; c.lineWidth = 3; c.beginPath(); c.moveTo(RX - 9, y); c.lineTo(RX + 9, y); c.stroke(); if (i < 3) text(c, `${km} km`, RX + 19, y + 8, WHT, 'left'); else text(c, tr('最深約 700 km', 'max ≈ 700 km'), 19, y + 32, WHT, 'left'); });
    });
    const L = SB_Q.filter(q => q.slab), f = sbIn(a, 0.5 + SB_Q.length * 0.14, 1);
    if (f > 0 && !bare) { const sg = []; let tot = 0; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y); sg.push(d); tot += d; } c.save(); c.setLineDash([9, 7]); c.lineCap = 'round'; for (const [col, w] of [['rgba(12,28,34,0.85)', 6.5], [WHT, 2.8]]) { let rem = tot * f; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(L[0].x, L[0].y); for (let i = 1; i < L.length && rem > 0; i++) { const u = Math.min(1, rem / sg[i - 1]); c.lineTo(lerp(L[i - 1].x, L[i].x, u), lerp(L[i - 1].y, L[i].y, u)); rem -= sg[i - 1]; } c.stroke(); } c.restore(); }
    SB_Q.forEach((q, i) => {
      const pop = sbIn(a, 0.4 + i * 0.14, 0.35); if (pop <= 0) return; const col = SB_QC[q.k], u = (t * 0.55 + labH(i + 5)) % 1;
      if (u < 0.6) for (const o of [0, 0.16]) { const v = (u - o) / 0.45; if (v <= 0 || v >= 1) continue; c.strokeStyle = col; c.save(); c.globalAlpha *= (1 - v) * pop; c.lineWidth = 2.6 - 1.4 * v; c.beginPath(); c.arc(q.x, q.y, 6 + 19 * v, 0, TAU); c.stroke(); c.restore(); }
      const r = 6.8 * (pop < 1 ? 0.4 + 0.9 * Math.sin(pop * PI * 0.75) : 1) * (1 + 0.15 * Math.max(0, 1 - u * 6)), C = hex(col); c.fillStyle = '#0e2230'; c.beginPath(); c.arc(q.x, q.y, r + 2, 0, TAU); c.fill(); const g = c.createRadialGradient(q.x - r * 0.35, q.y - r * 0.4, 0.4, q.x, q.y, r); g.addColorStop(0, css(mix(C, [255, 255, 255], 0.75))); g.addColorStop(0.5, col); g.addColorStop(1, css(C.map(v => v * 0.78))); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill();
    });
    if (bare) return;
    sbA(c, sbIn(a, 0.6, 0.5), () => text(c, E ? ['Shallow', 'quakes'] : '淺層地震', E ? 406 : 414, 314, SB_QC[0], 'center'));
    sbA(c, sbIn(a, 1.2, 0.5), () => text(c, E ? ['Mid-depth', 'quakes'] : '中層地震', 498, 396, '#8cc4ff', 'center'));
    sbA(c, sbIn(a, 1.8, 0.5), () => text(c, tr('深層地震', 'Deep quakes'), E ? 606 : 632, 498, '#c9b8ff', 'center'));
    sbA(c, sbIn(a, 0.6 + SB_Q.length * 0.14, 0.6), () => { const x = E ? 786 : 812; text(c, E ? ['Joined up, the foci trace', 'the slope of the sinking plate'] : ['震源連起來', '＝下沉板塊的斜面'], x, 300, YEL, 'center'); });
  }

  /* ══════════ 文字與標示 ══════════ */
  function text(c, S, x, y, col, al, o) {   /* 一行或多行共用一塊底；(x,y)＝第一行基線 */
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = o.lh || 27; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)); let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, 12, W - 12 - w);
    if (o.plate !== false) { c.fillStyle = o.bg || 'rgba(12,32,38,0.8)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); } else { c.lineJoin = 'round'; c.strokeStyle = o.line || 'rgba(12,28,34,0.85)'; c.lineWidth = o.lw || 5; }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; S.forEach((s, i) => { const q = c.measureText(s).width, xx = al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X; if (o.plate === false) c.strokeText(s, xx, y + i * lh); c.fillStyle = col; c.fillText(s, xx, y + i * lh); }); c.restore(); return { x: X - 7, w: w + 14 };
  }
  function lead(c, x1, y1, x2, y2, col) { c.save(); c.lineCap = 'round'; for (const [k, w] of [['rgba(10,28,34,0.75)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.fillStyle = col; c.strokeStyle = 'rgba(10,28,34,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x2, y2, 4.4, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  function big(c, x, y, d, l) { c.save(); c.translate(x, y); c.scale(d, 1); c.beginPath(); c.moveTo(0, -4); c.lineTo(l - 24, -6); c.lineTo(l - 28, -14); c.lineTo(l, 0); c.lineTo(l - 28, 14); c.lineTo(l - 24, 6); c.lineTo(0, 4); c.closePath(); c.fillStyle = 'rgba(10,28,34,0.45)'; c.translate(2, 4); c.fill(); c.translate(-2, -4); const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f3ecd9'); g.addColorStop(1, '#bfae8c'); c.fillStyle = g; c.strokeStyle = 'rgba(34,30,26,0.9)'; c.lineWidth = 2; c.fill(); c.stroke(); c.restore(); }

  function draw(c, t, dt) {
    const E = en(), a0 = sbAge(0), a1 = sbAge(1), a2 = sbAge(2), a3 = sbAge(3), a4 = sbAge(4), ex = SBS.step === 4, cva = sbConvAlpha(), p = sbP(), av = ex ? 99 : a3, gv = av >= 0 ? ease(sbIn(av, 1.2, 0.9)) : 0, g = a4 >= 0 ? ease(sbIn(a4, 0.3, 2.6)) : 0;
    texSea.A = texSea(); texLand.A = texLand(); texRidge.A = texRidge(); texRdgS.A = texRdgS(); setFloor(p);
    const da = arcAt(sbXEnd(p)) - pOld; pOld += da; if (da > 0 && da < 12) OFF += da; else if (p >= 1) OFF += 30 * dt; OFF = mod(OFF, SW);
    const spd = 0.3 + 0.7 * cva; PH[0] += mod(SBS.cv - OLD.cv, 1) * spd; PH[1] += mod(SBS.cvR - OLD.cvR, 1) * spd; OLD.cv = SBS.cv; OLD.cvR = SBS.cvR;

    /* 背景天空 → 地函 → 往後延伸的地表 → 切面 */
    let k = c.createLinearGradient(0, 0, 0, HZ + 2); k.addColorStop(0, '#12313c'); k.addColorStop(0.5, '#2c6476'); k.addColorStop(1, '#8cbcc5'); c.fillStyle = k; c.fillRect(0, 0, W, 200);
    mantle(c, p, Math.abs(da) > 12); if (cva > 0.003) sbA(c, cva, () => arrows(c, p, t));
    ground(p, g, gv, OFF); const top = slab(c, p); c.drawImage(B0, 0, 0);
    continent(c, p, g, gv);
    if (p > 0.01) { const B = top.filter(q => q[0] >= XT); c.save(); c.lineJoin = c.lineCap = 'round'; for (const [col, w] of [['rgba(60,20,10,0.6)', 6], ['#ff9a3c', 3.2]]) { sbPoly(c, B); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } c.restore(); }
    water(c, t, 468);
    if (av >= 0) volcano(c, t, av);
    const bal = ex ? 0 : SBS.step === 1 ? 1 - sbIn(a1, 0, 0.8) : SBS.step === 2 ? sbIn(a2, 0.5, 0.8) : 1; if (a0 >= 0) sbA(c, bal, () => balance(c, t, a0));
    if (a2 >= 0) quakes(c, t, ex ? 99 : a2, ex);

    /* 固定標籤 */
    const T0 = { plate: false };
    text(c, tr('隱沒帶剖面（示意圖：不依真實比例）', 'Subduction section (not to scale)'), 14, 34, YEL, 'left', T0);
    text(c, [tr('① 比密度', '① Compare density'), tr('② 熱對流與板塊靠近', '② Convection and approach'), tr('③ 看地震', '③ Earthquakes'), tr('④ 看火山', '④ Volcanoes'), tr('⑤ 實例：安地斯山脈', '⑤ Example: the Andes')][SBS.step], 946, 34, YEL, 'right', T0);
    text(c, ex ? tr('太平洋', 'Pacific Ocean') : tr('海水', 'Seawater'), ex ? 20 : 108, 128, '#e6fbff', 'left', T0);
    text(c, ex ? tr('納茲卡板塊（海洋地殼）', 'Nazca Plate') : tr('海洋地殼', 'Oceanic crust'), 258, 234, OCL, 'center');
    text(c, ex ? tr('南美洲板塊（大陸地殼）', 'South American Plate') : tr('大陸地殼', 'Continental crust'), 810, 126, CCL, 'center');
    sbA(c, sbIn(a0, 0.1, 0.5), () => { text(c, tr('平均密度 約 3.0 g/cm³', 'Avg. density ≈ 3.0 g/cm³'), 258, 263, OCL, 'center'); text(c, tr('平均密度 約 2.7 g/cm³', 'Avg. density ≈ 2.7 g/cm³'), 810, 158, CCL, 'center'); });
    sbA(c, cva, () => text(c, tr('地函', 'Mantle'), 940, 526, ORG, 'right')); sbA(c, Math.pow(1 - cva, 3), () => text(c, tr('地函', 'Mantle'), 900, 246, ORG, 'center'));

    /* ② 對流的說明：貼著斜邊的字每一格跟著邊走 */
    if (cva > 0.003) {
      const [sL, sR] = sbCvSide(p), G = SB_CV, on = (t0, f) => sbA(c, cva * sbIn(a1, t0, 0.6), f);
      on(0.6, () => text(c, tr('熱的地函上升', 'Hot rock rises'), 80, E ? 446 : 436, HOTC, 'left'));
      on(0.9, () => text(c, E ? ['Mantle flow drags', 'the oceanic plate'] : '地函流動，帶著海洋板塊走', 80, E ? 318 : 322, HOTC, 'left'));
      on(1.2, () => text(c, tr('熱對流示意，不依比例', 'Convection (sketch)'), 80, E ? 378 : 354, WHT, 'left'));
      on(2.4, () => text(c, E ? ['Cools, gets', 'denser, sinks'] : '冷卻變重，往下沉', sbCvX(sL, 384) - 28, E ? 412 : 400, COLDC, 'right'));
      on(2.8, () => text(c, tr('回流，再慢慢變熱', 'Flows back, slowly heats up'), E ? 250 : 270, 477, COLDC, 'center'));
      on(1.8, () => text(c, E ? ['Cause: mantle', 'convection carries', 'the oceanic plate', 'to the continent'] : ['原因：地函熱對流', '帶著海洋板塊', '往大陸靠近'], 654, E ? 114 : 122, ORG, 'right', { lh: 26 }));
      on(2.0, () => { const x0 = sbCvX(sR, 352) + 18, x1 = G.XR - 18; text(c, E ? ['Mantle under the', 'continent also', 'keeps circulating'] : ['大陸底下的地函', '也在對流', '而且一直在變'], (x0 + x1) / 2, 292, HOTC, 'center'); });
    }
    if (!ex) sbA(c, sbIn(a1, 1.6, 0.6), () => { const w = 6 * Math.sin(t * 2.2); big(c, 166 + w, 152, 1, 122); big(c, 930 - w, 68, -1, 130); });
    if (!ex) sbA(c, sbIn(a1, 1.6, 0.6), () => { const s = tr('箭頭＝方向；實際每年只移動數公分，動畫已加速', 'Arrows = direction. Real speed: a few cm a year (sped up here).'); text(c, s, SBS.step >= 2 ? 202 : 20, 530, WHT, 'left'); });
    sbA(c, sbIn(a1, 6, 0.6), () => { const q = text(c, ex ? tr('秘魯—智利海溝', 'Peru–Chile Trench') : tr('海溝', 'Trench'), ex ? (E ? 278 : 290) : 348, ex ? 160 : 152, CYAN, 'center'); lead(c, q.x + q.w - 6, ex ? 162 : 158, 397, 187, CYAN); });
    sbA(c, sbIn(a1, 9.4, 0.6), () => {
      const s = ex ? tr('納茲卡板塊向下隱沒', 'The Nazca Plate sinks') : tr('海洋板塊向下隱沒', 'Oceanic plate sinks');
      sbA(c, Math.pow(1 - cva, 3), () => { lead(c, 780, 402, 738, 450, WHT); text(c, s, 832, 398, WHT, 'center'); });
      sbA(c, cva, () => { lead(c, E ? 806 : 780, 460, 746, 455, WHT); text(c, E ? ['Oceanic', 'plate sinks'] : s, 944, 462, WHT, 'right'); });
    });
    /* ④ 火山的標籤與「離海溝一段距離」 */
    if (a3 >= 0 && !ex) {
      sbA(c, sbIn(a3, 0.5, 0.5), () => text(c, tr('部分熔融', 'Partial melting'), 614, 250, YEL, 'left'));
      sbA(c, sbIn(a3, 1, 0.5), () => text(c, tr('岩漿上升', 'Magma rises'), 552, 142, ORG, 'right'));
      sbA(c, sbIn(a3, 1.6, 0.5), () => text(c, tr('火山', 'Volcano'), 656, 66, '#ff9c8f', 'left'));
      const gd = sbIn(a3, 2, 0.8); if (gd > 0) { const y = 52, x2 = lerp(XT, VX, ease(gd)); c.save(); c.lineCap = 'round'; for (const [col, w] of [['rgba(12,28,34,0.85)', 5.5], [YEL, 2.4]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(XT, y); c.lineTo(XT, 184); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(XT, y); c.lineTo(x2, y); c.moveTo(XT, y - 7); c.lineTo(XT, y + 7); if (gd >= 1) { c.moveTo(VX, y - 7); c.lineTo(VX, y + 7); } c.stroke(); } c.restore(); if (gd >= 1) text(c, tr('離海溝一段距離', 'Far from trench'), 474, 34, YEL, 'center'); }
    }
    /* ⑤ 安地斯 */
    if (ex) {
      sbA(c, sbIn(a4, 1.6, 0.6), () => { lead(c, 330, 82, 508, 66, GRN); text(c, tr('安地斯山脈', 'The Andes'), 290, 90, GRN, 'center'); });
      const L = E ? [['Example: the Andes (South America)', YEL], ['The Nazca Plate (oceanic) sinks east', WHT], ['beneath the South American Plate (land).', WHT], ['→ Peru–Chile Trench at the boundary', ORG], ['→ Mountains rise inland, about 7,000 km long', ORG], ['→ Many volcanoes and earthquakes', ORG]] : [['實例：安地斯山脈（南美洲西岸）', YEL], ['納茲卡板塊（海洋）向東隱沒', WHT], ['到南美洲板塊（大陸）之下', WHT], ['→ 交界處形成秘魯—智利海溝', ORG], ['→ 大陸側隆起成長約七千公里的山脈', ORG], ['→ 火山、地震都很多', ORG]];
      L.forEach(([s, col], i) => sbA(c, sbIn(a4, 2.4 + i * 0.55, 0.5), () => text(c, s, 30, 326 + i * 33, col, 'left')));
    }
    sbProgress(c);
  }

  /* ══════════ 接上原檔（v5Canvas 每格讀全域的 sbDraw）══════════ */
  const old = window.sbDraw, ST = window.SB2 = { stat: 'new', err: null };
  window.sbDraw = function (c, t, dt) {
    if (ST.err) return old(c, t, dt);
    sbTick(dt); c.save(); try { draw(c, t, dt); c.restore(); } catch (e) { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[sb 重畫] 改用舊畫法', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, H), 0, 0); old(c, t, 0); }
  };
  /* 趁瀏覽器有空時先把貼圖算好，切進分頁才不會頓一下 */
  const jobs = [texSea, texRidge, texRdgS, texLand, texSlab, texCont, atlas, bed, () => { grains(); cube(0); cube(1); bigCone(); }], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 400);
  const run = () => { const j = jobs.shift(); if (!j) return; try { j(); } catch (e) {} idle(run); }; setTimeout(() => idle(run), 1600);
})();
