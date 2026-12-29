/* ==================================================================
   earth_plates_2 分頁一「全球板塊 3D 地球儀」寫實重畫（2026-12-30）
   只換畫面：GLS 狀態、glStep 的節奏、正射投影、拖曳、按鈕、狀態文字，以及海岸線／交界線／地震／火山／板塊名稱的資料都沿用原檔；畫錯時自動退回原本的 glDraw。
   作法：先把海陸算成一張 2048×1024 的世界貼圖（只算一次），每格只做「查表貼到球面」；傾角沒變時連經緯度都不必重算，角度沒變時整顆球直接沿用上一格。
   注意：海水深淺只依「離岸遠近」、陸地紋理與色調只依緯度加雜訊，都是質感，不是實測的海深或地形。陸地維持沙黃褐、海洋維持深藍綠，和頁面文字一致。
   ================================================================== */
(function () {
  'use strict';
  if (typeof GL === 'undefined' || typeof GLS === 'undefined' || typeof glStep !== 'function' || typeof window.glDraw !== 'function') return;
  const { W, H, CX, CY, R } = GL, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const WHT = '#f6f3ea', YEL = '#ffe066', ORG = '#ff9a4a', CYAN = '#7fe9fb', PNK = '#ffd0d0', FS = 22, LH = 27;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s; };
  const en = () => tr('zh', 'en') === 'en';

  /* ══════════ 世界貼圖（分段算，不卡畫面） ══════════ */
  const TW = 2048, TH = 1024, NW = 1024, NH = 512, SW = 512, SH = 256;
  let TEX = null, gen = null;
  const RT = new Float32Array(65536); for (let i = 0, s = 48271; i < 65536; i++) { s = s * 16807 % 2147483647; RT[i] = s / 2147483647; }
  function nz(x, y, z) {   /* 3D 平滑雜訊，-0.5–0.5；用球面座標取樣，經線接縫與兩極都不會有痕跡 */
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z); let a = x - ix, b = y - iy, c = z - iz; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); c *= c * (3 - 2 * c);
    const o = ix * 157 + iy * 7919 + iz * 30011, h = k => RT[(o + k) & 65535];
    const p = (h(0) * (1 - a) + h(157) * a) * (1 - b) + (h(7919) * (1 - a) + h(8076) * a) * b, q = (h(30011) * (1 - a) + h(30168) * a) * (1 - b) + (h(37930) * (1 - a) + h(38087) * a) * b;
    return p * (1 - c) + q * c - 0.5;
  }
  function blur(src, rad) {   /* 沿緯線／經線的方框模糊；高緯度的橫向半徑跟著放大 */
    let A = src; const tmp = new Float32Array(SW);
    for (let pass = 0; pass < 2; pass++) {
      const B = new Float32Array(SW * SH), C = new Float32Array(SW * SH);
      for (let j = 0; j < SH; j++) {
        const o = j * SW, r = Math.min(SW / 2 - 1, Math.round(rad / Math.max(0.05, Math.cos((0.5 - (j + 0.5) / SH) * Math.PI)))); let s = 0;
        for (let i = -r; i <= r; i++) s += A[o + ((i + SW) % SW)];
        for (let i = 0; i < SW; i++) { tmp[i] = s / (2 * r + 1); s += A[o + ((i + r + 1) % SW)] - A[o + ((i - r + SW) % SW)]; }
        B.set(tmp, o);
      }
      for (let i = 0; i < SW; i++) {
        let s = 0; const at = j => B[clamp(j, 0, SH - 1) * SW + i]; for (let j = -rad; j <= rad; j++) s += at(j);
        for (let j = 0; j < SH; j++) { C[j * SW + i] = s / (2 * rad + 1); s += at(j + rad + 1) - at(j - rad); }
      }
      A = C;
    }
    return A;
  }
  function maskCanvas() {   /* 原檔的 WORLD_LAND 直接攤平成經緯度圖 */
    const cv = canvas(TW, TH), g = cv.getContext('2d', { willReadFrequently: true });
    const ring = r => {
      const n = r.length / 2, P = [[r[0] / 10, r[1] / 10]]; let off = 0;
      for (let k = 1; k < n; k++) { const L = r[2 * k] / 10, l = r[2 * k - 2] / 10; if (L - l > 180) off -= 360; else if (l - L > 180) off += 360; P.push([L + off, r[2 * k + 1] / 10]); }
      const polar = off !== 0; if (polar) { P.length = 0; for (let k = 0; k < n; k++) P.push([r[2 * k] / 10, r[2 * k + 1] / 10]); }
      g.beginPath(); for (const s of polar ? [0] : [-360, 0, 360]) { P.forEach((q, i) => { const x = (q[0] + s + 180) / 360 * TW, y = (90 - q[1]) / 180 * TH; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); } g.fill();
    };
    g.fillStyle = '#ffffff'; WORLD_LAND.forEach((r, i) => { if (!GL_LAND[i].hole) ring(r); });
    g.globalCompositeOperation = 'destination-out'; WORLD_LAND.forEach((r, i) => { if (GL_LAND[i].hole) ring(r); });
    return cv;
  }
  function* build() {
    const mc = maskCanvas(), sc = canvas(SW, SH), sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(mc, 0, 0, SW, SH);
    const sd = sg.getImageData(0, 0, SW, SH).data, M0 = new Float32Array(SW * SH); for (let i = 0; i < M0.length; i++) M0[i] = sd[4 * i + 3] / 255;
    yield; const B1 = blur(M0, 2); yield; const B2 = blur(M0, 11); yield;
    const N = new Float32Array(NW * NH);
    for (let j = 0; j < NH; j++) {
      if (j % 24 === 23) yield;
      const la = (0.5 - (j + 0.5) / NH) * Math.PI, cl = Math.cos(la), z = Math.sin(la) + 40;
      for (let i = 0; i < NW; i++) { const lo = i / NW * TAU, x = cl * Math.cos(lo) + 40, y = cl * Math.sin(lo) + 40; N[j * NW + i] = nz(x * 5, y * 5, z * 5) * 0.55 + nz(x * 12, y * 12, z * 12) * 0.3 + nz(x * 27, y * 27, z * 27) * 0.17 + nz(x * 55, y * 55, z * 55) * 0.09; }
    }
    const T = new Uint32Array(TW * TH), out = new Uint8ClampedArray(T.buffer), md = mc.getContext('2d').getImageData(0, 0, TW, TH).data;
    const samp = (A, w, h, x, y) => { x -= 0.5; y = clamp(y - 0.5, 0, h - 1.001); const i = Math.floor(x), j = y | 0, a = x - i, b = y - j, i0 = (i + w) % w, i1 = (i + 1) % w, o = j * w, p = o + w; return (A[o + i0] * (1 - a) + A[o + i1] * a) * (1 - b) + (A[p + i0] * (1 - a) + A[p + i1] * a) * b; };
    for (let j = 0; j < TH; j++) {
      if (j % 40 === 39) yield;
      const lat = 90 - (j + 0.5) / TH * 180, al = Math.abs(lat), cl = Math.max(0.12, Math.cos(lat * D2R));
      for (let i = 0; i < TW; i++) {
        const o = j * TW + i, m = md[4 * o + 3] / 255, nx = (i + 0.5) / 2, ny = (j + 0.5) / 2, n = samp(N, NW, NH, nx, ny); let r = 0, g = 0, b = 0;
        if (m < 1) {   /* 海：近岸淺而亮，離岸越遠越深 */
          const s1 = samp(B1, SW, SH, (i + 0.5) / 4, (j + 0.5) / 4), s2 = samp(B2, SW, SH, (i + 0.5) / 4, (j + 0.5) / 4), sh = smooth(0.02, 0.5, s1), k = smooth(0, 0.5, s2) * 0.8 + n * 0.22;
          r = 15 + 16 * k + 50 * sh; g = 62 + 36 * k + 60 * sh; b = 88 + 30 * k + 42 * sh;
        }
        if (m > 0) {   /* 陸：沙黃褐為底，溼熱帶與溫帶略帶橄欖綠，極區偏冰白；雜訊只做起伏的明暗 */
          const dx = (samp(N, NW, NH, nx + 0.7, ny) - samp(N, NW, NH, nx - 0.7, ny)) / cl, dy = samp(N, NW, NH, nx, ny + 0.7) - samp(N, NW, NH, nx, ny - 0.7), hs = clamp(1 + (dx + dy) * 1.5, 0.8, 1.2) * (1 + n * 0.16);
          const q = al + n * 16, gr = Math.max(1 - smooth(6, 17, q), smooth(33, 46, q) * (1 - smooth(60, 72, q))) * 0.5, ice = lat < -60 ? 0.9 : smooth(68, 80, q) * 0.8;
          let lr = 206 + (140 - 206) * gr, lg = 170 + (148 - 170) * gr, lb = 110 + (84 - 110) * gr; lr += (232 - lr) * ice; lg += (232 - lg) * ice; lb += (222 - lb) * ice;
          r = r * (1 - m) + lr * hs * m; g = g * (1 - m) + lg * hs * m; b = b * (1 - m) + lb * hs * m;
        }
        out[4 * o] = r; out[4 * o + 1] = g; out[4 * o + 2] = b; out[4 * o + 3] = 255;
      }
    }
    TEX = T;
  }
  function step(ms) { if (TEX) return true; if (!gen) gen = build(); const a = performance.now(); while (!TEX && performance.now() - a < ms) gen.next(); return !!TEX; }

  /* ══════════ 球面：畫布上每一點固定對應球面上的一點，傾角改變才重算經緯度 ══════════ */
  const GS = 2 * R + 4, GX = CX - GS / 2, GY = CY - GS / 2; let PX = null;
  function pix() {
    if (PX) return PX;
    const id = [], E = [], U = [], D = [], A = [];
    for (let y = 0; y < GS; y++) for (let x = 0; x < GS; x++) {
      const e = (x + 0.5 - GS / 2) / R, u = -(y + 0.5 - GS / 2) / R, q = Math.hypot(e, u), a = clamp((1 - q) * R + 0.5, 0, 1); if (a <= 0) continue;
      const f = q > 0.9995 ? 0.9995 / q : 1; id.push(y * GS + x); E.push(e * f); U.push(u * f); D.push(Math.sqrt(1 - (e * e + u * u) * f * f)); A.push(Math.round(a * 255));
    }
    const cv = canvas(GS, GS), g = cv.getContext('2d'), im = g.createImageData(GS, GS), n = id.length;
    const al = new Uint32Array(n); for (let i = 0; i < n; i++) al[i] = ((A[i] << 24) | 0xffffff) >>> 0;
    return PX = { n, id: Uint32Array.from(id), E: Float32Array.from(E), U: Float32Array.from(U), D: Float32Array.from(D), al, lo: new Int32Array(n), row: new Int32Array(n), lat: null, cv, g, im, b: new Uint32Array(im.data.buffer) };
  }
  /* 查表／多項式代替 asin、atan2（誤差小於貼圖一格），拖曳與飛行時才跟得上 */
  const ROW = new Int32Array(65537); for (let i = 0; i < 65537; i++) ROW[i] = Math.min(TH - 1, (Math.PI / 2 - Math.asin(clamp(i / 32768 - 1, -1, 1))) / Math.PI * TH | 0) * TW;
  function sphere(lon, lat) {
    const P = pix(), { n, id, E, U, D, al, lo, row, b } = P;
    if (P.lat !== lat) {
      P.lat = lat; const cp = Math.cos(lat * D2R), sp = Math.sin(lat * D2R), kx = TW / TAU * 16, PI = Math.PI, HP = PI / 2;
      for (let i = 0; i < n; i++) { const X = D[i] * cp - U[i] * sp, Z = D[i] * sp + U[i] * cp; row[i] = ROW[(Z + 1) * 32768 | 0];
        const y = E[i], ax = X < 0 ? -X : X, ay = y < 0 ? -y : y, big = ay > ax, q = big ? ax / ay : ay / (ax + 1e-9), w = q * q; let a = q * (0.99997726 + w * (-0.33262347 + w * (0.19354346 + w * (-0.11643287 + w * (0.05265332 - w * 0.01172120)))));
        if (big) a = HP - a; if (X < 0) a = PI - a; lo[i] = (y < 0 ? -a : a) * kx;
      }
    }
    const off = Math.round((lon + 180) / 360 * TW * 16) + TW * 16, T = TEX, m = TW - 1;
    for (let i = 0; i < n; i++) b[id[i]] = T[row[i] + (((lo[i] + off) >> 4) & m)] & al[i];
    P.g.putImageData(P.im, 0, 0); return P.cv;
  }

  /* ══════════ 固定的底：星空、大氣、光影、點的小圖 ══════════ */
  const CACHE = {}, cached = (k, f) => CACHE[k] || (CACHE[k] = f());
  const space = () => cached('sp', () => {
    const cv = canvas(W, H), c = cv.getContext('2d'), rnd = kRand(7331); let g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0d1a30'); g.addColorStop(0.5, '#0b1526'); g.addColorStop(1, '#101a33'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const p = rnd(), x = p * W, y = H * (0.95 - 0.8 * p) + (rnd() - 0.5) * 130, r = 50 + rnd() * 80; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,140,205,0.035)'); g.addColorStop(1, 'rgba(120,140,205,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 430; i++) { const m = Math.pow(rnd(), 5), x = rnd() * W, y = rnd() * (H - 38), h = rnd(); c.globalAlpha = 0.28 + 0.6 * m + 0.1 * rnd(); c.fillStyle = h < 0.15 ? '#ffdcb8' : h < 0.4 ? '#c4d8ff' : '#f3f5ff'; c.beginPath(); c.arc(x, y, 0.5 + 1.1 * m, 0, TAU); c.fill(); }
    c.globalAlpha = 1; const ro = R + 34; g = c.createRadialGradient(CX, CY, R - 3, CX, CY, ro);
    g.addColorStop(0, 'rgba(140,215,255,0.75)'); g.addColorStop(0.14, 'rgba(105,185,250,0.42)'); g.addColorStop(0.42, 'rgba(80,150,235,0.13)'); g.addColorStop(1, 'rgba(70,130,225,0)');
    c.fillStyle = g; c.beginPath(); c.arc(CX, CY, ro, 0, TAU); c.fill(); return cv;
  });
  const shade = () => cached('sh', () => {
    const cv = canvas(GS, GS), c = cv.getContext('2d'), o = GS / 2; c.beginPath(); c.arc(o, o, R + 0.4, 0, TAU); c.clip();
    const f = (x, y, r0, r1, L) => { const g = c.createRadialGradient(o + x * R, o + y * R, r0 * R, o + x * R, o + y * R, r1 * R); L.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, 0, GS, GS); };
    f(-0.36, -0.4, 0, 1.45, [[0, 'rgba(8,16,34,0)'], [0.5, 'rgba(8,16,34,0.02)'], [0.78, 'rgba(8,16,34,0.24)'], [1, 'rgba(8,16,34,0.58)']]);
    f(-0.4, -0.44, 0, 0.85, [[0, 'rgba(255,250,232,0.2)'], [0.5, 'rgba(255,250,232,0.07)'], [1, 'rgba(255,250,232,0)']]);
    f(0, 0, 0.8, 1, [[0, 'rgba(135,205,255,0)'], [0.65, 'rgba(135,205,255,0.1)'], [1, 'rgba(165,222,255,0.52)']]);
    return cv;
  });
  const DS = 32, dot = k => cached('d' + k, () => {   /* 2 倍大小的小圖，貼的時候縮一半 */
    const cv = canvas(DS, DS), c = cv.getContext('2d'), v = k === 'vo', o = DS / 2, circ = (r, f, x, y) => { c.fillStyle = f; c.beginPath(); c.arc(x || o, y || o, r, 0, TAU); c.fill(); };
    if (v) { circ(12.6, '#ffe9df'); circ(10.4, '#7a1614'); circ(8.8, '#ff4343'); circ(3, 'rgba(255,205,190,0.95)', o - 2.4, o - 2.6); } else { circ(9, '#0d2347'); circ(6.8, '#62b4ff'); circ(2.4, 'rgba(230,246,255,0.95)', o - 1.6, o - 1.8); }
    return cv;
  });

  /* ══════════ 向量線：海岸線（去掉資料在 180° 經線與南極點的裁切邊）、經緯網、交界線 ══════════ */
  const COAST = [];
  WORLD_LAND.forEach(r => {
    const n = r.length / 2, cut = k => Math.abs(r[2 * k]) >= 1799 || r[2 * k + 1] <= -890; let L = [], P = null;
    const flush = () => { if (L.length > 3) COAST.push(new Float32Array(L)); L = []; };
    for (let k = 0; k < n; k++) { const Q = glVec(r[2 * k] / 10, r[2 * k + 1] / 10); if (k && cut(k) && cut(k - 1)) { flush(); L.push(Q[0], Q[1], Q[2]); } else if (P) glDense(L, P, Q, 3); else L.push(Q[0], Q[1], Q[2]); P = Q; }
    flush();
  });
  function lines(c, set, Q) {   /* 只描正面；c 已移到球心 */
    const a = Q.cp * Q.cl, b = Q.cp * Q.sl, s = Q.sp, f = Q.sp * Q.cl, g = Q.sp * Q.sl; c.beginPath();
    for (const v of set) {
      let on = false, lx = 0, ly = 0, ld = -1;
      for (let i = 0; i < v.length; i += 3) {
        const X = v[i], Y = v[i + 1], Z = v[i + 2], d = X * a + Y * b + Z * s; if (d < -0.06) { on = false; ld = d; continue; }
        const x = R * (Y * Q.cl - X * Q.sl), y = -R * (Z * Q.cp - X * f - Y * g);
        if (d > 0) { if (!on) { if (i && ld > -0.06) { c.moveTo(lx, ly); c.lineTo(x, y); } else c.moveTo(x, y); on = true; } else c.lineTo(x, y); } else { if (on) c.lineTo(x, y); on = false; }
        lx = x; ly = y; ld = d;
      }
    }
  }
  const LS = GS + 8; let LC = null, lkey = '';
  function globe(Q, showB) {   /* 角度與圖層都沒變就沿用上一格 */
    if (!LC) LC = canvas(LS, LS);
    const key = [GLS.lon, GLS.lat, showB, !!TEX].join(); if (key === lkey) return LC; lkey = key;
    const c = LC.getContext('2d'), o = LS / 2; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, LS, LS); c.save(); c.translate(o, o); c.lineJoin = c.lineCap = 'round';
    c.save(); c.beginPath(); c.arc(0, 0, R + 0.4, 0, TAU); c.clip();
    if (TEX) c.drawImage(sphere(GLS.lon, GLS.lat), -GS / 2, -GS / 2);
    else { c.fillStyle = '#154c66'; c.fillRect(-R, -R, 2 * R, 2 * R); c.translate(-CX, -CY); const F = new Path2D(), S = new Path2D(), K = new Path2D(); GL_LAND.forEach(r => glRing(r.hole ? K : F, S, r, Q)); c.fillStyle = '#c9a66b'; c.fill(F); c.fillStyle = '#1d6173'; c.fill(K); c.translate(CX, CY); }
    lines(c, GL_GRAT, Q); c.strokeStyle = 'rgba(225,242,250,0.13)'; c.lineWidth = 1; c.stroke();
    lines(c, COAST, Q); c.strokeStyle = 'rgba(74,54,30,0.85)'; c.lineWidth = 1.3; c.stroke();
    c.drawImage(shade(), -GS / 2, -GS / 2);
    if (showB) { lines(c, GL_LINES, Q); c.strokeStyle = 'rgba(255,150,70,0.24)'; c.lineWidth = 12; c.stroke(); c.strokeStyle = 'rgba(48,20,12,0.85)'; c.lineWidth = 7.4; c.stroke(); c.strokeStyle = ORG; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = 'rgba(255,226,180,0.85)'; c.lineWidth = 1.2; c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(190,232,255,0.55)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, R + 0.2, 0, TAU); c.stroke(); c.restore();
    return LC;
  }

  /* ══════════ 文字 ══════════ */
  const FONT = `bold ${FS}px "Noto Sans TC", "JetBrains Mono"`, arr = s => Array.isArray(s) ? s : [s];
  const wide = (c, L) => { c.font = FONT; return Math.max(...L.map(s => c.measureText(s).width)); };
  const say = (c, s, x, y, col, al) => { c.font = FONT; c.textAlign = al || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y); c.textAlign = 'left'; };
  /* 以 (x, y) 為中心的文字盒 */
  const boxAt = (c, L, x, y) => { const w = wide(c, L) + 18, h = L.length * LH + 8; return { x: x - w / 2, y: y - h / 2, w, h }; };
  const hit = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
  const inside = b => b.x >= 6 && b.y >= 6 && b.x + b.w <= W - 6 && b.y + b.h <= H - 40;
  function chip(c, L, b, col, edge) {
    c.fillStyle = 'rgba(12,24,42,0.74)'; e_rr(c, b.x, b.y, b.w, b.h, 9); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); }
    L.forEach((s, i) => say(c, s, b.x + b.w / 2, b.y + 4 + LH * i + 21, col, 'center'));
  }
  function lead(c, b, x, y, col, gap) {   /* 從文字盒邊緣拉線到目標 */
    const px = clamp(x, b.x + 8, b.x + b.w - 8), py = clamp(y, b.y, b.y + b.h), l = Math.hypot(x - px, y - py) || 1; if (l < gap + 6) return; const ex = x - (x - px) / l * gap, ey = y - (y - py) / l * gap;
    c.lineCap = 'round'; for (const [k, w] of [['rgba(12,24,42,0.8)', 5], [col, 2.2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke(); }
    if (!gap) { c.fillStyle = col; c.beginPath(); c.arc(ex, ey, 4, 0, TAU); c.fill(); }
  }
  const legBox = () => ({ x: 14, y: 14, w: en() ? 238 : 226, h: 46 + glLegendItems().length * 30 });
  function legend(c) {
    const L = glLegendItems(), { x, y, w, h } = legBox(); c.fillStyle = 'rgba(12,24,42,0.8)'; e_rr(c, x, y, w, h, 12); c.fill(); c.strokeStyle = 'rgba(127,233,251,0.4)'; c.lineWidth = 1.5; c.stroke();
    const nm = { coast: tr('海陸', 'Land & sea'), plates: tr('板塊交界', 'Plate boundaries'), act: tr('地震火山', 'Quakes & volcanoes') }[GLS.mode]; say(c, tr('圖層：', '') + nm, x + 12, y + 31, CYAN);
    L.forEach(([k, s], i) => {
      const yy = y + 57 + i * 30, sx = x + 27;
      if (k === 'land' || k === 'sea') { c.fillStyle = k === 'land' ? '#c9a66b' : '#175470'; e_rr(c, sx - 13, yy - 8, 26, 17, 4); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1; c.stroke(); }
      if (k === 'line') { c.lineCap = 'round'; for (const [q, l] of [[ORG, 5], ['rgba(255,226,180,0.85)', 1.4]]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(sx - 12, yy); c.lineTo(sx + 12, yy); c.stroke(); } }
      if (k === 'qk' || k === 'vo') c.drawImage(dot(k), sx - 10, yy - 10, 20, 20);
      if (k === 'tw') { c.strokeStyle = YEL; c.lineWidth = 3; c.beginPath(); c.arc(sx, yy, 8, 0, TAU); c.stroke(); }
      say(c, s, x + 52, yy + 8, WHT);
    });
  }

  /* ══════════ 整個畫面 ══════════ */
  const FADE = {}, EURO = ['eu', 'ph'], HL = (() => { const o = [], L = GL_LINES[0], k = Math.cos(16 * GL_D); for (let i = 0; i < L.length; i += 3) if (L[i] * GL_TWV[0] + L[i + 1] * GL_TWV[1] + L[i + 2] * GL_TWV[2] > k) o.push(L[i], L[i + 1], L[i + 2]); return [new Float32Array(o)]; })();
  function draw(c, t, dt) {
    const Q = glRot(), showB = GLS.mode !== 'coast', act = GLS.mode === 'act', E = en();
    c.drawImage(space(), 0, 0); c.drawImage(globe(Q, showB), CX - LS / 2, CY - LS / 2);
    const tp = GLS.tw ? glProj(Q, GL.TW[0], GL.TW[1]) : null, twOn = !!tp && tp.d > 0.15, twBig = !!tp && tp.d > 0.9;
    if (GLS.tw) { const q = 0.5 + 0.5 * Math.sin(t * 3); c.save(); c.translate(CX, CY); c.lineCap = c.lineJoin = 'round'; lines(c, HL, Q); for (const [k, w] of [[`rgba(255,170,90,${0.2 + 0.2 * q})`, 17], ['rgba(70,28,12,0.8)', 9], ['#ffb670', 5.8], ['#fff0d2', 1.8]]) { c.strokeStyle = k; c.lineWidth = w; c.stroke(); } c.restore(); }
    if (act) {
      const pts = (L, k, s) => { const im = dot(k), a = Q.cp * Q.cl, b = Q.cp * Q.sl; for (const v of L) { const d = v[0] * a + v[1] * b + v[2] * Q.sp; if (d <= 0.04) continue; const p = glPt(Q, v[0], v[1], v[2]); c.globalAlpha = clamp(d * 4, 0, 1) * (k === 'qk' ? 0.8 + 0.2 * Math.sin(t * 2.4 + v[3] * 40) : 1); c.drawImage(im, CX + R * p.e - s / 2, CY - R * p.u - s / 2, s, s); } c.globalAlpha = 1; };
      pts(GL_QK, 'qk', 19); pts(GL_VO, 'vo', 14.5);
    }

    /* 標籤：重要的先占位，後面的放不下就不標 */
    const taken = [legBox()], jobs = [];
    const place = (L, C, m) => { for (const [x, y] of C) { const b = boxAt(c, L, x, y); if (inside(b) && !taken.some(o => hit(o, b, m || 6))) { taken.push(b); return b; } } return null; };
    if (twOn) {
      const { x, y } = tp, p = (t * 0.8) % 1; c.save(); c.globalAlpha = clamp(tp.d * 3, 0, 1); const ring = (r, k, w) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
      ring(16 + 22 * p, `rgba(255,224,102,${0.75 * (1 - p)})`, 3); ring(15, 'rgba(50,34,10,0.7)', 7.5); ring(15, YEL, 4); c.restore(); taken.push({ x: x - 20, y: y - 20, w: 40, h: 40 });
      const S = [tr('臺灣', 'Taiwan')], w = wide(c, S) / 2 + 34, b = place(S, [[x - w, y + 8], [x + w, y + 20], [x - w, y - 24], [x + w, y - 24]], 2); if (b) jobs.push(() => chip(c, S, b, YEL, 'rgba(255,224,102,0.7)'));
      if (twBig) {
        const at = (lon, lat) => glProj(Q, lon, lat), eu = at(108, 38), ph = at(133, 18), bd = at(123, 9);
        const e = [tr('歐亞板塊', 'Eurasian Plate')], h = E ? ['Philippine', 'Sea Plate'] : ['菲律賓海板塊'], k = E ? ['Plate', 'boundary'] : ['板塊交界'];
        const eb = place(e, [[eu.x, eu.y], [eu.x - 20, eu.y - 40]]), hb = place(h, [[830, 300], [830, 220]]), kb = place(k, [[800, 430], [130, 430]]);
        jobs.push(() => { if (hb) { lead(c, hb, ph.x, ph.y, WHT, 0); chip(c, h, hb, WHT, 'rgba(246,243,234,0.4)'); } if (kb) { lead(c, kb, bd.x, bd.y, ORG, 0); chip(c, k, kb, '#ffb27a', 'rgba(255,154,74,0.6)'); } if (eb) chip(c, e, eb, WHT); });
      }
    }
    if (act && !twBig) {
      const h = glProj(Q, GL.HI[0], GL.HI[1]);
      if (h.d > 0.35) {
        const a = clamp((h.d - 0.35) * 8, 0, 1); c.save(); c.globalAlpha = a; c.strokeStyle = WHT; c.lineWidth = 2.4; c.beginPath(); c.arc(h.x, h.y, 13 + 2 * Math.sin(t * 3), 0, TAU); c.stroke(); c.drawImage(dot('vo'), h.x - 11, h.y - 11, 22, 22); c.restore(); taken.push({ x: h.x - 15, y: h.y - 15, w: 30, h: 30 });
        const S = E ? ['Hawaii (not on a', 'plate boundary)'] : ['夏威夷', '（不在板塊交界上）'], b = place(S, [[h.x - 45, h.y - 66], [h.x, h.y - 66], [h.x + 60, h.y - 66], [h.x + 130, h.y - 66], [h.x, h.y + 66], [h.x + 130, h.y + 66]], 3); if (b) jobs.push(() => { c.save(); c.globalAlpha = a; lead(c, b, h.x, h.y, PNK, 15); chip(c, S, b, PNK, 'rgba(255,208,208,0.55)'); c.restore(); });
      }
    }
    GL_PL.forEach(([id, zh, e, lon, lat]) => {
      let on = false; const p = showB && !(twOn && EURO.includes(id)) && glProj(Q, lon, lat);
      if (p && p.d > (FADE[id] ? 0.57 : 0.59)) { const i = e.lastIndexOf(' '), S = E ? [e.slice(0, i), e.slice(i + 1)] : [zh], b = place(S, [[id === 'ph' ? p.x + wide(c, S) / 2 - 8 : p.x, p.y]], FADE[id] ? 4 : 10); if (b) { on = true; const a = FADE[id] = Math.min(1, (FADE[id] || 0) + Math.max(dt, 0.001) * 5); jobs.push(() => { c.save(); c.globalAlpha = a; chip(c, S, b, WHT); c.restore(); }); } }
      if (!on) FADE[id] = 0;
    });
    jobs.forEach(f => f()); legend(c);
    say(c, tr('示意圖：交界線與地震、火山點為簡化示意', 'Schematic: boundaries, quakes and volcanoes simplified'), 16, H - 11, 'rgba(246,243,234,0.88)');
    say(c, tr('拖曳可轉動地球', 'Drag to spin the globe'), W - 16, H - 11, CYAN, 'right');
    ST.boxes = taken;
  }

  /* ══════════ 接上原檔（v5Canvas 每格讀全域的 glDraw）══════════ */
  const old = window.glDraw, ST = window.GL2 = { stat: 'new', err: null, boxes: [], ready: () => !!TEX };
  window.glDraw = function (c, t, dt) {
    if (ST.err) return old(c, t, dt);
    glPointer(); glStep(dt); c.save();
    try { draw(c, t, dt); c.restore(); } catch (e) { ST.err = e; ST.stat = 'old'; if (window.console) console.warn('[gl 重畫] 改用舊畫法', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(kBackground(W, H, H), 0, 0); old(c, t, 0); }
  };
  /* 片頭還開著的時候就分段把貼圖算好；算好之前先用原檔的單色陸地 */
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 300 }) : f => setTimeout(f, 16);
  const run = () => { try { if (!step(10)) idle(run); else { pix(); space(); shade(); } } catch (e) { if (window.console) console.warn('[gl 重畫] 貼圖算不出來，用單色陸地', e); } };
  idle(run);
})();
