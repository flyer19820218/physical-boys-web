/* earth_landforms_2｜「地貌拉鋸：抬升 vs 侵蝕」（upCanvas 960×460）寫實山地剖面，只換畫圖：覆寫全域 upDraw。
   按鈕、狀態（UPS）、模型（upTick／upU／upE／upW）、文字說明都用頁面原本的。
   前面＝切開的山（岩層跟著 UPS.lift 往上走，超過地面的部分就是被削掉的）；後面＝往右後方延伸的山脈（即時算的立體地形，有河谷、河流、扇形堆積）。
   高度 1 單位＝SC 像素，剖面和右邊「山頂高度—時間」圖用同一把尺，黃色虛線可以從山頂直接接到圖上的點。
   會動的東西（碎屑、河水）只由 UPS 的 t、cut 算出：時間沒有快轉就不動。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof UPS === 'undefined' || typeof upTick !== 'function') return;
  const { clamp01, ease, lerp, hash } = W5, C = W5.COL, TAU = Math.PI * 2, sm = (a, b, v) => ease(clamp01((v - a) / (b - a)));
  const W = 960, H = 460, B = 384, SC = 1.15, CX = 320, RED = '#ff8a70', BLUE = '#55e9ff', SAND = '#ffd98a';
  const SHX = 116, DZ = 58, NK = 120, MW = W + SHX;                    /* 後方地形：往右 SHX、往上 DZ；NK 列 */
  const A0 = { up: 60, eq: 150, down: 260 };                            /* 一開始岩層已經拱起多少 */
  const G = { x: 700, w: 222, y: B - 240 * SC, h: 240 * SC };

  /* ═══ 雜訊 ═══ */
  const RT = new Float32Array(65536); { let s = 7122029; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const lat = (i, j) => RT[((j & 255) << 8) | (i & 255)];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const a = lat(i, j), b = lat(i + 1, j), d = lat(i, j + 1), e = lat(i + 1, j + 1); return a + (b - a) * f + (d - a + (a - b - d + e) * f) * g; };
  const fbm = (x, y, o) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
  const store = {}, get = (k, f) => store[k] || (store[k] = f());
  const cvs = (w, h) => { const m = document.createElement('canvas'); m.width = w; m.height = h; return [m, m.getContext('2d')]; };
  const h3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  /* ═══ 岩層材質：直的方向是「原來的深度」，由淺到深 ═══ */
  const Q0 = 100, QH = 900;
  const ROCK = { sand: h3('#d3a566'), shale: h3('#6d6a6c'), lime: h3('#cdc6b2'), red: h3('#a9603f'), silt: h3('#a98a5e'), dark: h3('#575e66') };
  const ORDER = ['silt', 'shale', 'sand', 'red', 'lime', 'shale', 'sand', 'dark', 'silt', 'red', 'lime', 'dark'];
  const strata = () => get('st', () => {
    const lay = []; let q = 0; for (let i = 0; q < QH + 40; i++) { const t = 24 + 26 * hash(i * 3 + 5); lay.push([q, q + t, ORDER[i % ORDER.length], i]); q += t; }
    const T = new Uint8Array(W * QH * 3), warp = new Float32Array(W); for (let x = 0; x < W; x++) warp[x] = 9 * (fbm(x / 130, 3.3, 3) - 0.5);
    for (let x = 0; x < W; x++) { let li = 0;
      for (let y = 0; y < QH; y++) { const v = Math.max(0, y + warp[x]); while (li < lay.length - 1 && v >= lay[li][1]) li++; const L = lay[li], c = ROCK[L[2]], d = v - L[0], e = L[1] - v, k = L[2];
        const gr = lat(x * 7 + (y >> 8), y), n = n2(x / 26 + L[3] * 9, v / 5); let l = 0.80 + 0.16 * gr + 0.18 * n;
        if (k === 'shale' || k === 'dark') l *= 0.84 + 0.3 * n2(x / 60, v / 1.7 + L[3]);                        /* 頁岩：細細的層理 */
        else if (k === 'sand') l *= 0.94 + 0.12 * Math.sin((v + x * 0.35) / 1.9);                               /* 砂岩：斜的層理 */
        const jw = k === 'lime' ? 34 : k === 'sand' ? 58 : k === 'red' ? 46 : 0;                               /* 石灰岩、砂岩：垂直的節理 */
        if (jw) { const jx = (x + 5 * n2(v / 7, L[3]) + L[3] * 13 + (k === 'lime' && d > (L[1] - L[0]) / 2 ? jw / 2 : 0)) % jw; if (jx < 1.6) l *= 0.68; else if (jx < 3) l *= 1.1; if (k === 'lime' && Math.abs(d - (L[1] - L[0]) / 2) < 0.8) l *= 0.72; }
        if (d < 2) l *= 1.16; if (e < 2.4) l *= 0.56;
        const p = (y * W + x) * 3; T[p] = Math.min(255, c[0] * l); T[p + 1] = Math.min(255, c[1] * l); T[p + 2] = Math.min(255, c[2] * l); } }
    return T; });

  /* ═══ 後方地形的固定資料：侵蝕切割、粗糙、河流位置（隨 x、z） ═══ */
  const zR = x => 0.46 + 0.05 * Math.sin(x / 34) + 0.06 * Math.sin(x / 83 + 1), zT = x => lerp(0.9, zR(x), sm(CX + 60, CX + 250, x)) + 0.02 * Math.sin(x / 21);
  const maps = () => get('mp', () => {
    const n = NK * MW, cut = new Float32Array(n), ro = new Float32Array(n), gr = new Float32Array(n), fr = new Float32Array(n), riv = new Float32Array(n), cz = new Float32Array(NK), fan = new Float32Array(n);
    for (let k = 0; k < NK; k++) { const z = k / (NK - 1), f = sm(0, 0.08, z); cz[k] = lerp(1, 1 - 0.46 * z + 0.20 * (n2(z * 5 + 3.4, 2.2) - 0.5), f);
      for (let j = 0; j < MW; j++) { const x = j - SHX, a = Math.abs(x - CX), i = k * MW + j, off = sm(8, 90, a), xx = x < CX ? 2 * CX - x : x, r1 = zR(xx), r2 = zT(xx);
        const g = 1 - Math.abs(2 * n2(z * 9 + 0.5 * n2(x / 40, z * 6), a / 150 + (x < CX ? 9 : 0)) - 1), g2 = 1 - Math.abs(2 * n2(z * 21 + n2(x / 22, z * 9), a / 60 + 5) - 1);
        const v = Math.max(Math.exp(-Math.pow((z - r1) / 0.085, 2)), 0.8 * Math.exp(-Math.pow((z - r2) / 0.06, 2)));
        cut[i] = f * off * Math.min(0.62, 0.40 * v + 0.20 * g * g + 0.13 * g2);
        ro[i] = f * (13 * (fbm(x / 24, z * 11, 4) - 0.5) + 5 * (n2(x / 5, z * 40) - 0.5)); gr[i] = n2(x / 3.2, k / 1.7); fr[i] = fbm(x / 34 + 4, z * 6, 3);
        const wd = lerp(0.026, 0.062, sm(60, 330, a)), dd = Math.min(Math.abs(z - r1) / wd, a > 262 ? 9 : Math.abs(z - r2) / (wd * 0.7)); riv[i] = clamp01((1.25 - dd) * 2.4) * sm(34, 70, a);
        fan[i] = Math.exp(-Math.pow((z - r1) / 0.42, 2)); } }
    return { cut, ro, gr, fr, riv, cz, fan }; });

  /* ═══ 地面：每一格都由 UPS.H、UPS.dep 算出 ═══ */
  const detail = get('dt', () => { const a = new Float32Array(MW); for (let j = 0; j < MW; j++) { const x = j - SHX; a[j] = (11 * (fbm(x / 26, 8.8, 4) - 0.5) + 3 * (n2(x / 5, 1.2) - 0.5)) * sm(3, 46, Math.abs(x - CX)); } return a; });
  const M = new Float32Array(MW), FN = new Float32Array(MW);           /* 山體高度、堆積厚度（像素） */
  function shape() { const w = upW(UPS.H), h = UPS.H * SC, k = Math.min(1, UPS.dep / 300), c = Math.min(252, w * 1.5), s = 58 + 34 * k, t = 34 * Math.pow(k, 0.8);
    for (let j = 0; j < MW; j++) { const x = j - SHX, u = (x - CX) / w, e = Math.exp(-u * u); M[j] = h * e + detail[j] * Math.min(1, h * e / 60) * clamp01(h / 110); const v = Math.abs(x - CX) - c; FN[j] = t * Math.exp(-(v / (v > 0 ? s * 1.5 : s)) * (v / (v > 0 ? s * 1.5 : s))); } }
  const topY = x => { const j = Math.max(0, Math.min(MW - 2, x + SHX)), i = Math.floor(j), f = j - i; return B - lerp(M[i] + FN[i], M[i + 1] + FN[i + 1], f); };
  const hz = (m, k, j) => { const i = k * MW + j, p = M[j]; return p * m.cz[k] * (1 - m.cut[i]) + m.ro[i] * Math.min(1, p / 50) + FN[j] * (k ? m.fan[i] : 1); };

  /* ═══ 後方立體地形：由近到遠逐列投影、打光（光從右上方來） ═══ */
  let TI = null; const top = new Float32Array(W);
  function terrain(c, ph, key) {
    if (!TI) { const [m, g] = cvs(W, H); TI = { m, g, im: g.createImageData(W, H), ps: new Float32Array(W), col: new Float32Array(W * 3), Z0: new Float32Array(MW), Z1: new Float32Array(MW) }; }
    if (TI.key !== key) { TI.key = key; const m = maps(), d = TI.im.data, { ps, col } = TI; let { Z0, Z1 } = TI; d.fill(0); top.fill(H); ps.fill(H);
      const mud = clamp01(upE(UPS.H) / 30);
      for (let j = 0; j < MW; j++) Z0[j] = hz(m, 0, j);
      for (let k = 0; k < NK; k++) { const z = k / (NK - 1), sx = Math.round(z * SHX), k1 = Math.min(NK - 1, k + 1); for (let j = 0; j < MW; j++) Z1[j] = hz(m, k1, j);
        const haze = 0.34 * z;
        for (let i = 0; i < W; i++) { const j = i - sx + SHX, h = Z0[j], s = B - h - z * DZ, e = i * 3, q = k * MW + j;
          if (s < top[i] || !k) {
            const dx = (Z0[Math.min(MW - 1, j + 2)] - Z0[Math.max(0, j - 2)]) / 4, dz = (Z1[j] - h) / 1.7, inv = 1 / Math.sqrt(1 + dx * dx + dz * dz), D = Math.max(0, (-0.52 * dx - 0.42 * dz + 0.74) * inv), n = m.fr[q], g5 = m.gr[q];
            const st = clamp01((Math.abs(dx) - 0.40 + (n - 0.5) * 1.1 + (h - 120) / 260) * 3.2), rv = m.riv[q], fn = clamp01(FN[j] * m.fan[q] / 9 - 0.25 + (g5 - 0.5) * 0.5) * (1 - clamp01((M[j] - 60) / 60));
            let r = lerp(78 + 44 * g5, 150 + 34 * g5, st), g = lerp(122 + 44 * g5, 132 + 30 * g5, st), b = lerp(56 + 24 * g5, 112 + 26 * g5, st); if (n > 0.55 && st < 0.4) { const p = clamp01((n - 0.55) * 8); r = lerp(r, 58 + 30 * g5, p); g = lerp(g, 98 + 34 * g5, p); b = lerp(b, 52, p); }
            r = lerp(r, 214 + 26 * g5, fn); g = lerp(g, 184 + 24 * g5, fn); b = lerp(b, 128 + 22 * g5, fn);
            let l = 0.42 + 0.78 * D;
            if (rv > 0) { const x = j - SHX, a = Math.abs(x - CX), gl = clamp01((n2((a - ph * 95) / 9, z * 34) - 0.60) * 5); r = lerp(r, lerp(lerp(48, 104, mud), 236, gl), rv); g = lerp(g, lerp(lerp(158, 168, mud), 244, gl), rv); b = lerp(b, lerp(lerp(222, 190, mud), 240, gl), rv); l = lerp(l, 0.98, rv); }
            r = lerp(r * l, 150, haze); g = lerp(g * l, 182, haze); b = lerp(b * l, 196, haze);
            const y0 = Math.max(0, Math.ceil(s)), y1 = Math.min(H, Math.ceil(top[i])), n1 = y1 - y0; for (let y = y0; y < y1; y++) { const f = k ? (y1 - y) / n1 : 1, p = (y * W + i) * 4; d[p] = lerp(col[e], r, f); d[p + 1] = lerp(col[e + 1], g, f); d[p + 2] = lerp(col[e + 2], b, f); d[p + 3] = 255; }
            if (y0 > 0) { const p = ((y0 - 1) * W + i) * 4; d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255 * (y0 - s); }   /* 邊緣柔化 */
            col[e] = r; col[e + 1] = g; col[e + 2] = b; top[i] = s; } }
        const t = Z0; Z0 = Z1; Z1 = t; }
      TI.Z0 = Z0; TI.Z1 = Z1; TI.g.putImageData(TI.im, 0, 0); }
    c.drawImage(TI.m, 0, 0);
  }
  /* 平緩、沒有被砂石蓋住的地方才有樹 */
  const tree = v => get('tr' + v, () => { const [m, g] = cvs(48, 60); g.fillStyle = '#5b3f28'; g.fillRect(22, 44, 4, 14); for (let i = 0; i < 26; i++) { const a = hash(i + v * 40) * TAU, r = 15 * Math.sqrt(hash(i + 9 + v * 40)), x = 24 + r * Math.cos(a), y = 27 + r * 1.1 * Math.sin(a), l = clamp01(0.5 + (x - 24) / 50 - (y - 27) / 42), q = g.createRadialGradient(x + 2, y - 3, 1, x, y, 8); q.addColorStop(0, `rgb(${50 + 70 * l},${100 + 80 * l},${44 + 40 * l})`); q.addColorStop(1, `rgb(${24 + 34 * l},${62 + 50 * l},${34 + 20 * l})`); g.fillStyle = q; g.beginPath(); g.arc(x, y, 7.5, 0, TAU); g.fill(); } return m; });
  const TREES = Array.from({ length: 170 }, (_, i) => ({ x: -90 + hash(i + 3) * 1040, z: 0.03 + 0.95 * hash(i + 400), v: i % 3, s: 0.24 + 0.16 * hash(i + 800) })).filter(o => { const xx = o.x < CX ? 2 * CX - o.x : o.x; return Math.abs(o.z - zR(xx)) > 0.1 && Math.abs(o.z - zT(xx)) > 0.06 && fbm(o.x / 34 + 4, o.z * 6, 3) > 0.42; }).sort((a, b) => b.z - a.z);
  function trees(c) { const m = maps(); TREES.forEach(o => { const k = Math.round(o.z * (NK - 1)), j = Math.round(o.x + SHX), h = hz(m, k, j), xs = o.x + o.z * SHX, ys = B - h - o.z * DZ; if (xs < 0 || xs >= W) return;
    const sl = Math.abs(M[Math.min(MW - 1, j + 5)] - M[Math.max(0, j - 5)]) / 10, a = clamp01((0.62 - sl) * 5) * clamp01((78 - h) / 20) * clamp01(1.6 - FN[j] * m.fan[k * MW + j] / 7); if (a <= 0.02 || ys > topY(xs) - 1) return;
    const s = o.s * (1.15 - 0.4 * o.z); c.globalAlpha = a; c.drawImage(tree(o.v), xs - 24 * s, ys - 56 * s, 48 * s, 60 * s); }); c.globalAlpha = 1; }

  /* ═══ 前方剖面：岩層＝原來的深度（目前高度＋已經抬升的量） ═══ */
  let FI = null;
  function face(c, key) {
    if (!FI) { const [m, g] = cvs(W, H); FI = { m, g, im: g.createImageData(W, H) }; }
    if (FI.key !== key) { FI.key = key; const T = strata(), d = FI.im.data; d.fill(0); const am = (A0[UPS.mode] + UPS.lift) * SC;
      for (let x = 0; x < W; x++) { const u = (x - CX) / 205, dp = am * Math.exp(-u * u) - Q0, y0 = Math.max(0, Math.floor(topY(x)) - 2), sl = -0.86 * 2 * u / 205 * am * Math.exp(-u * u), lit = 1 + 0.09 * Math.max(-1, Math.min(1, -sl)), fl = B - M[x + SHX], sd = FN[x + SHX];
        for (let y = y0; y < H; y++) { const v = Math.max(0, Math.min(QH - 2, y + dp)), q = v | 0, f = v - q, a = (q * W + x) * 3, b = a + W * 3, p = (y * W + x) * 4, dep = y - (fl - sd); let l = lit * (1 - 0.26 * clamp01((y - 330) / 130)) * (dep < 5 ? 0.78 : 1);
          let r = T[a] + (T[b] - T[a]) * f, g = T[a + 1] + (T[b + 1] - T[a + 1]) * f, e = T[a + 2] + (T[b + 2] - T[a + 2]) * f;
          if (sd > 0.6) { const th = sd * 1.75, w = clamp01(th - dep); if (w > 0) { const bd = 0.84 + 0.13 * Math.sin((th - dep) / 2.1) + 0.24 * (lat(x, y) - 0.5) * 1.3; r = lerp(r, 226 * bd, w); g = lerp(g, 190 * bd, w); e = lerp(e, 128 * bd, w); if (th - dep < 2.4) l *= 0.7; } }   /* 堆積物：一層一層，順著地面 */
          d[p] = r * l; d[p + 1] = g * l; d[p + 2] = e * l; d[p + 3] = 255; } }
      FI.g.putImageData(FI.im, 0, 0); }
    const line = o => { for (let x = 0; x <= W; x += 2) c.lineTo(x, topY(x) + o); };
    c.save(); c.beginPath(); c.moveTo(0, H); line(0); c.lineTo(W, H); c.closePath(); c.clip(); c.drawImage(FI.m, 0, 0); c.restore();
    c.lineJoin = 'round'; c.beginPath(); line(0.5); c.strokeStyle = 'rgba(255,244,214,0.85)'; c.lineWidth = 2.2; c.stroke();
  }

  /* ═══ 天空與遠山 ═══ */
  const sky = () => get('sky', () => { const [m, g] = cvs(W, H), im = g.createImageData(W, H), d = im.data, R1 = [], R2 = []; for (let x = 0; x < W; x++) { R1.push(296 - 54 * fbm(x / 150 + 2, 1.5, 4)); R2.push(338 - 60 * fbm(x / 110 + 40, 5.5, 4)); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = clamp01(y / 330), p = (y * W + x) * 4, cl = y > 300 ? 0 : clamp01((fbm(x / 130 + 3, y / 34, 4) - 0.55) * 5) * 0.55 * sm(40, 100, y); let r = lerp(24, 168, v), a = lerp(62, 204, v), b = lerp(92, 216, v); r = lerp(r, 226, cl); a = lerp(a, 234, cl); b = lerp(b, 236, cl);
      if (y > R1[x]) { r = 116; a = 156; b = 172; } if (y > R2[x]) { r = 92; a = 136; b = 142; } d[p] = r; d[p + 1] = a; d[p + 2] = b; d[p + 3] = 255; }
    g.putImageData(im, 0, 0); return m; });

  /* ═══ 小工具 ═══ */
  function Tx(c, s, x, y, col, size, al, max) { while (max && size > 22 && W5.tw(c, s, size) > max) size--; W5.label(c, s, x, y, col, size, al || 'left'); }
  function arr(c, x0, y0, x1, y1, col, lw, hd) { const a = Math.atan2(y1 - y0, x1 - x0); W5.arrow(c, x0, y0, x1 + 5 * Math.cos(a), y1 + 5 * Math.sin(a), 'rgba(13,32,26,0.88)', lw + 6, hd + 10); W5.arrow(c, x0, y0, x1, y1, col, lw, hd); }
  const box = (c, x, y, w, h, a) => { c.fillStyle = `rgba(13,32,26,${a})`; W5.rr(c, x, y, w, h, 14); c.fill(); };
  /* 有稜角的碎屑，沿著山坡滾到山腳 */
  function debris(c, ph) { const w = upW(UPS.H), n = Math.round(12 + upE(UPS.H) * 1.1), cc = Math.min(252, w * 1.5);
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, f = (ph + hash(i + 11)) % 1, x = CX + s * lerp(12, cc + 30 * hash(i + 60), f), r = lerp(4.6, 2.6, f) * (0.75 + 0.6 * hash(i + 31)), hop = Math.abs(Math.sin(f * 40 + i)) * 4 * (1 - f), y = topY(x) - r * 0.7 - hop, al = Math.min(1, f * 12, (1 - f) * 12);
      c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(s * f * 26 + i); c.beginPath(); for (let q = 0; q < 5; q++) { const a = q / 5 * TAU, e = r * (0.8 + 0.4 * hash(i * 5 + q)); q ? c.lineTo(e * Math.cos(a), e * Math.sin(a)) : c.moveTo(e, 0); } c.closePath(); c.fillStyle = ['#e8cf9c', '#c9b9a4', '#d99a6a'][i % 3]; c.fill(); c.strokeStyle = 'rgba(40,28,18,0.85)'; c.lineWidth = 1.2; c.stroke(); c.restore(); } }

  function draw(c, t, dt) {
    upTick(dt); shape();
    const U = upU(), E = upE(UPS.H), ph = UPS.t * 0.25 + UPS.cut / 90, key = [UPS.mode, UPS.t, UPS.H, UPS.dep].join(), pk = B - UPS.H * SC, w = upW(UPS.H);
    c.save(); c.textBaseline = 'alphabetic';
    c.drawImage(sky(), 0, 0);
    terrain(c, ph, key); trees(c); face(c, key);
    /* 內營力：地底的熱與擠壓 */
    if (U > 0) { const g = c.createRadialGradient(CX, H + 40, 10, CX, H + 40, 190); g.addColorStop(0, `rgba(255,96,48,${0.35 + U / 110})`); g.addColorStop(1, 'rgba(255,96,48,0)'); c.fillStyle = g; c.fillRect(CX - 200, 270, 400, H - 270); }
    debris(c, ph);
    if (U > 0) { const l = 18 + U * 1.6; [-70, 0, 70].forEach(q => arr(c, CX + q, 420, CX + q, 420 - l, RED, 10, 24)); const p = 16 + U * 1.4; arr(c, 14, 414, 14 + p, 414, RED, 10, 24); arr(c, 630, 414, 630 - p, 414, RED, 10, 24); }
    Tx(c, U > 0 ? tr('內營力：板塊擠壓，地面抬升', 'Internal: plates push, land rises') : tr('抬升停了', 'Uplift has stopped'), CX, 443, U > 0 ? '#ffb4a2' : C.white, 26, 'center', 440);
    /* 外營力：沿山坡往下（長度＝侵蝕速率） */
    [-1, 1].forEach(s => { const k = Math.min(1, 0.25 + E / 33), xa = CX + s * w * 0.30, xb = lerp(xa, CX + s * w * 0.98, k), sl = (topY(xb) - topY(xa)) / Math.abs(xb - xa), q = 1 / Math.sqrt(1 + sl * sl), ox = s * sl * q * 20, oy = -q * 20; arr(c, xa + ox, topY(xa) + oy, xb + ox, topY(xb) + oy, BLUE, 8, 22); });
    const my = topY(CX - w * 0.72); const ly = Math.max(my - 58, 196); Tx(c, tr('侵蝕、搬運', 'Erosion'), 214 - (ly - my + 58) * 1.1, ly, BLUE, 26, 'right');
    if (UPS.dep > 45) { const k = sm(45, 80, UPS.dep), x = CX + Math.min(252, w * 1.5); c.save(); c.globalAlpha = k; Tx(c, tr('沉積', 'Deposition'), Math.min(x, 576), topY(x) + 20, SAND, 26, 'center', 140); c.restore(); }

    /* 太陽：外營力的能量來源 */
    { const g = c.createRadialGradient(38, 34, 8, 38, 34, 74); g.addColorStop(0, 'rgba(255,214,110,0.75)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(0, 0, 114, 110); c.fillStyle = '#ffe9a6'; c.beginPath(); c.arc(38, 34, 20, 0, TAU); c.fill(); }
    Tx(c, tr('太陽的能量驅動外營力：風化、侵蝕、搬運、沉積', 'The Sun powers weathering, erosion, transport and deposition'), 72, 32, C.yellow, 26, 'left', 860);

    /* 兩個速率 */
    box(c, 10, 66, 222, 108, 0.82); const b0 = tr(74, 108);
    [[tr('抬升', 'Uplift'), U, RED, 88], [tr('侵蝕', 'Erosion'), E, BLUE, 119]].forEach(([s, v, col, y]) => { Tx(c, s, 22, y, col, 22); c.fillStyle = 'rgba(246,243,234,0.12)'; c.fillRect(b0, y - 8, 39 * 2.9, 16); c.fillStyle = col; c.fillRect(b0, y - 8, v * 2.9, 16); });
    const net = U - E; Tx(c, Math.abs(net) < 1 ? tr('差不多一樣快', 'About equal') : net > 0 ? tr('抬升 ＞ 侵蝕', 'Uplift > erosion') : tr('抬升 ＜ 侵蝕', 'Uplift < erosion'), 22, 152, C.white, 24, 'left', 200);

    /* 右邊：山頂高度—時間（和剖面同一把尺） */
    const gx = v => G.x + v / UP.T * G.w, gy = v => B - v * SC, H0 = UP.MODES[UPS.mode].H0, L = UPS.hist[UPS.hist.length - 1];
    box(c, 652, 62, 296, 366, 0.88);
    Tx(c, tr('山頂高度', 'Peak height'), 668, 86, C.white, 26);
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(G.x, G.y); c.lineTo(G.x, B); c.lineTo(G.x + G.w, B); c.stroke();
    Tx(c, tr('時間（快轉）→', 'Time (sped up) →'), G.x + G.w + 14, 408, C.white, 22, 'right', 240);
    c.setLineDash([6, 6]); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x, gy(H0)); c.lineTo(G.x + G.w, gy(H0)); c.stroke();
    Tx(c, tr('一開始', 'Start'), G.x + G.w - 14, gy(H0) + (UPS.mode === 'down' ? -18 : 20), C.dim, 22, 'right');
    /* 山頂 → 圖上的點 */
    [['rgba(13,32,26,0.7)', 5], [C.yellow, 2.5]].forEach(([k, l]) => { c.setLineDash([9, 7]); c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(CX + 8, pk); c.lineTo(gx(L[0]), pk); c.stroke(); }); c.setLineDash([]);
    c.strokeStyle = C.yellow; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); UPS.hist.forEach(([a, h], i) => (i ? c.lineTo(gx(a), gy(h)) : c.moveTo(gx(a), gy(h)))); c.stroke();
    [[CX, pk], [gx(L[0]), gy(L[1])]].forEach(([x, y]) => { c.fillStyle = 'rgba(13,32,26,0.9)'; c.beginPath(); c.arc(x, y, 9.5, 0, TAU); c.fill(); c.fillStyle = C.yellow; c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill(); });
    Tx(c, tr('（示意）', '(illustration)'), W - 14, 444, C.white, 22, 'right');
    c.restore();
  }
  window.upDraw = draw;
})();
