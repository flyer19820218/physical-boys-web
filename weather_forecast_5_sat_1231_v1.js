/* ==================================================================
   衛星雲圖互動：可見光 vs 紅外線（weather_forecast_5.html 的 saCanvas，960 × 540）
     示意雲系（不是某一天的實況）：
       颱風 128°E 18°N、鋒面雲帶 108°E 25°N → 150°E 36°N、黃海的低雲與霧 123°E 36°N、卷雲 105°E 43°N
     作法：每一點先用程序雜訊算出「光學厚度 tau」與「雲頂高度 top（km）」，再換算成兩種影像
       可見光：反射率 R = 0.13τ／(1＋0.13τ)，越厚越白（卷雲很薄，所以很淡）；夜晚沒有陽光，一片黑
       紅外線：放射率 1−e^(−0.6τ)，雲頂溫度＝地面溫度 −6.3 °C／km，越冷越白；低雲、霧跟地面差不多溫
     效能：影像只算一次就存起來；每一幀只貼圖（颱風是另一張透明圖，慢慢逆時針轉）
     用到 html 裡的共用工具：waReg、wwBind、wwDrag、mapBox…（本檔要放在主要 inline script 之後，或用 defer）
   ================================================================== */
const SA_TAB = 2;   /* 這個互動在第幾個分頁（從 0 開始） */

const SA = { W: 960, H: 540, m: 0, night: false, px: 0, py: 0, box: mapBox(MAPS.ea, 16, 4, 600),
  F: null, T: null, base: {}, ty: {}, coast: null, rot: 0, FS: 22 };
const SA_TY = { lon: 128, lat: 18, R: 114, S: 1.5, EYE: 5.2, SPIN: Math.PI * 2 / 150 };   /* R、EYE：地圖像素（1 px ≈ 10 km）；S：每像素取樣數；SPIN：每秒轉的角度 */

/* ── 雜訊 ── */
const saPerm = (() => {
  let s = 20261231; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const a = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return Uint8Array.from({ length: 512 }, (_, i) => a[i & 255]);
})();
const saGX = Float32Array.from({ length: 256 }, (_, i) => Math.cos(i * Math.PI / 128)), saGY = Float32Array.from({ length: 256 }, (_, i) => Math.sin(i * Math.PI / 128));
/* 二維梯度雜訊，約 −1～1 */
function saN2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), X = xi & 255, Y = yi & 255, fx = x - xi, fy = y - yi, P = saPerm;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
  const p = saGX[a] * fx + saGY[a] * fy, q = saGX[b] * (fx - 1) + saGY[b] * fy, r = saGX[c] * fx + saGY[c] * (fy - 1), s = saGX[d] * (fx - 1) + saGY[d] * (fy - 1);
  const m = p + (q - p) * u, n = r + (s - r) * u; return (m + (n - m) * v) * 1.5;
}
/* 三維值雜訊，−1～1（給螺旋座標用：角度繞一圈要接得起來） */
function saN3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), X = xi & 255, Y = yi & 255, Z = zi & 255, P = saPerm;
  let u = x - xi, v = y - yi, w = z - zi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const h = (i, j, k) => P[P[P[X + i] + ((Y + j) & 255)] + ((Z + k) & 255)];
  const a = h(0, 0, 0) + (h(1, 0, 0) - h(0, 0, 0)) * u, b = h(0, 1, 0) + (h(1, 1, 0) - h(0, 1, 0)) * u;
  const c = h(0, 0, 1) + (h(1, 0, 1) - h(0, 0, 1)) * u, d = h(0, 1, 1) + (h(1, 1, 1) - h(0, 1, 1)) * u;
  const m = a + (b - a) * v, n = c + (d - c) * v; return (m + (n - m) * w) / 127.5 - 1;
}
function saF2(x, y, o) { let a = 0.55, s = 0; for (let i = 0; i < o; i++) { s += a * saN2(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.52; } return s; }
function saF3(x, y, z, o) { let a = 0.55, s = 0; for (let i = 0; i < o; i++) { s += a * saN3(x, y, z); x = x * 2.03 + 31.7; y = y * 2.03 + 11.9; z = z * 2.03 + 5.3; a *= 0.52; } return s; }
const saSm = (a, b, v) => { const t = kClamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ── 雲 → 影像 ── */
const saVisA = tau => { const r = 0.13 * tau / (1 + 0.13 * tau); return Math.min(1, Math.pow(r / 0.9, 0.9)); };
const saIrA = tau => 1 - Math.exp(-0.6 * tau);
const saIrV = T => kClamp(0.09 + (302 - T) / 99 * 0.89, 0.05, 1);                     /* 溫度 K → 亮度：越冷越白 */
const saSfc = lat => 302 - 23 * Math.pow(kClamp((lat - 5) / 50, 0, 1), 1.5);           /* 海面溫度隨緯度平滑下降（示意） */

/* ── 建場：分段做（generator），平常趁空檔算；要畫了還沒算完就一次算完 ── */
function* saBuild() {
  const b = SA.box, w = Math.round(b.w), h = Math.round(b.h), n = w * h;
  /* 陸地遮罩 */
  const mk = document.createElement('canvas'); mk.width = w; mk.height = h;
  const g = mk.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff';
  mapRings(b.m).forEach(r => { g.beginPath(); r.forEach(([x, y], i) => i ? g.lineTo(x * b.k, y * b.k) : g.moveTo(x * b.k, y * b.k)); g.closePath(); g.fill(); });
  const md = g.getImageData(0, 0, w, h).data, land = new Float32Array(n); for (let i = 0; i < n; i++) land[i] = md[i * 4 + 3] / 255;
  const near = (x, y) => { let s = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) s += land[kClamp(y + j, 0, h - 1) * w + kClamp(x + i, 0, w - 1)]; return s / 25; };
  yield;
  const at = (lon, lat) => { const p = mapXY(b, lon, lat); return [p[0] - b.x, p[1] - b.y]; };
  const A = at(108, 25), B = at(150, 36), fl = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / fl, uy = (B[1] - A[1]) / fl;
  const G = at(123.1, 36.1), C = at(106.5, 43.6), ca = -0.24, cc = Math.cos(ca), cs = Math.sin(ca);
  const tau = new Float32Array(n), top = new Float32Array(n), rel = new Float32Array(n);   /* rel：雲頂起伏，可見光的明暗用 */
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      /* 鋒面雲帶：s 沿著帶、d 橫過帶（正＝北側） */
      const rx = x - A[0], ry = y - A[1], s = rx * ux + ry * uy;
      let d = rx * uy - ry * ux;
      if (s > -45 && s < fl + 50 && Math.abs(d) < 85) {
        d += 11 * Math.sin(s / fl * 6.0 + 0.5) + 9 * saN2(s / 62, 3.7);
        const end = saSm(-42, 70, s) * saSm(fl + 47, fl - 90, s), hw = (d > 0 ? 31 : 20) * (0.8 + 0.55 * saN2(s / 48, 8.2)) * (0.35 + 0.65 * end) + 2;
        const wx = 7 * saN2(x / 21, y / 21 + 40), wy = 7 * saN2(x / 21 + 70, y / 21);
        const big = saF2((s + wx) / 34, (d + wy) / 20, 5), fine = saF2((x + wx) / 11, (y + wy) / 11 + 90, 4);
        const den = (1 - Math.pow(Math.abs(d) / hw, 1.7)) * 0.75 + big * 1.25 + fine * 0.5 - (1 - end) * 0.75;
        const body = saSm(-0.12, 1.0, den);
        const conv = saSm(0.12, 0.42, saN2((x + wx) / 12 + 50, (y + wy) / 12)) * Math.exp(-Math.pow((d + 4) / 11, 2)) * end * saSm(0, 0.35, den);
        const veil = saSm(-0.55, 0.5, den) * saSm(0, 0.35, end) * (d > -6 ? 1 : 0.6);
        const tt = 28 * body * body + 3 * body + 34 * conv + 0.9 * veil;
        if (tt > 0.05) { tau[k] = tt; top[k] = 6.2 + 3.0 * body + 1.2 * big + 2.6 * conv; rel[k] = fine * 0.9 + big * 0.4 + conv * 0.8; }
      }
      /* 黃海的低雲、霧：平滑均勻、邊界清楚、貼著海岸 */
      const gx = (x - G[0]) / 35, gy = (y - G[1]) / 29, gr = Math.hypot(gx, gy);
      if (gr < 1.6) {
        const e = 1 - gr + 0.3 * saN2(x / 22 + 5, y / 22) + 0.12 * saN2(x / 8, y / 8 + 33), f = saSm(0.0, 0.24, e) * saSm(0.72, 0.2, near(x, y));
        const tt = f * (12.6 + 2.6 * saN2(x / 16, y / 10 + 12));
        if (tt > 0.05) { top[k] = (top[k] * tau[k] + 0.4 * tt) / (tau[k] + tt); tau[k] += tt; rel[k] *= 0.2; }
      }
      /* 卷雲：順著高空風拉長的纖維 */
      const qx = x - C[0], qy = y - C[1], a0 = qx * cc + qy * cs, c0 = -qx * cs + qy * cc;
      if (Math.abs(a0) < 125 && Math.abs(c0) < 62) {
        const bend = c0 + 0.0016 * a0 * a0 + 7 * saN2(a0 / 60, c0 / 40 + 3), en = 1 - Math.pow(Math.abs(a0) / 108, 2.4) - Math.pow(Math.abs(bend - 6) / 40, 2) + 0.55 * saN2(a0 / 55 + 9, bend / 13);
        const f1 = 1 - Math.abs(saN2(a0 / 62 + 20, bend / 6.5)) * 1.9, f2 = 1 - Math.abs(saN2(a0 / 34 + 60, bend / 2.9 + 8)) * 1.7, f3 = saN2(a0 / 16, bend / 1.5), f4 = saF2(a0 / 40 + 5, bend / 8 + 50, 4);
        const fib = Math.max(0, 0.34 * f1 + 0.36 * f2 + 0.3 * f3 + 0.9 * f4 + 0.1), tt = saSm(-0.05, 0.75, en) * (1.7 * Math.pow(fib, 1.5) + 0.22);
        if (tt > 0.02) { top[k] = (top[k] * tau[k] + 11 * tt) / (tau[k] + tt); tau[k] += tt; }
      }
    }
    if (y % 8 === 7) yield;
  }
  SA.F = { w, h, land, tau, top, rel };

  /* 颱風：自己一張方圖，中心就是颱風眼。
     北半球：雨帶由外往內是逆時針旋入，所以由內往外走，角度（逆時針為正）越來越小 → 相位用 φ＋β·ln r */
  const R = SA_TY.R, S = SA_TY.S, N = Math.round(R * 2 * S), tt = new Float32Array(N * N), tp = new Float32Array(N * N), tr2 = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / S - R, y = R - (j + 0.5) / S, r = Math.hypot(x, y); if (r >= R) continue;
      const k = j * N + i, ph = Math.atan2(y, x), lr = Math.log(Math.max(r, 2) / 10);
      const s = ph + 2.5 * lr, so = ph + 1.35 * lr, cS = Math.cos(s), sS = Math.sin(s);
      const str = saF3(3.1 * cS + 40, 3.1 * sS + 40, 1.5 * lr + 20, 4), lump = saF2(x / 12 + 100, y / 12 + 30, 5);
      const rim = saSm(R - 4, R - 32, r);
      /* 中心密雲區 */
      const cd = saSm(48, 27, r - 15 * str - 7 * lump - 5 * Math.cos(ph - 0.6));
      /* 兩條主雨帶＋較弱的副雨帶 */
      const arm = Math.pow(0.5 + 0.5 * Math.cos(2 * s + 1.3 * str - 1.1), 1.6), arm2 = Math.pow(0.5 + 0.5 * Math.cos(5 * s + 2.2 * str + 0.7), 3);
      const env = saSm(20, 38, r) * saSm(R - 6, 52, r), band = saSm(0.36, 0.95, (arm + 0.4 * arm2) * (0.35 + 0.65 * env) * (env > 0 ? 1 : 0) + 0.75 * lump + 0.3 * str) * env;
      /* 高層外流：薄薄的卷雲毛邊，往外順時針散開 */
      const fil = saF3(9 * Math.cos(so) + 80, 9 * Math.sin(so) + 80, 1.1 * lr + 60, 4), out = saSm(-0.12, 0.6, fil + 0.35 * arm - (r - 58) / 115) * saSm(24, 44, r) * rim;
      /* 颱風眼與眼牆 */
      const er = r - 0.7 * saN2(x / 4 + 7, y / 4), open = saSm(SA_TY.EYE - 3, SA_TY.EYE + 2.5, er), wall = Math.exp(-Math.pow((er - 11) / 5, 2));
      const core = 58 * cd * (0.85 + 0.35 * str) + 40 * wall, bd = 30 * band * (0.8 + 0.8 * lump), tot = (core + bd + 1.7 * out) * open + 0.6 * (1 - open);
      if (tot < 0.03) continue;
      tt[k] = tot;
      const hi = 13.2 + 1.8 * wall + 1.6 * str + 0.8 * lump, hb = 9.5 + 3.5 * lump, ho = 12.5;
      tp[k] = open < 0.35 ? 2 : (hi * core + hb * bd + ho * 1.7 * out) / Math.max(1e-6, core + bd + 1.7 * out);
      tr2[k] = str * (0.75 + 0.35 * cd) + lump * (0.75 - 0.3 * cd) + 0.35 * wall;
    }
    if (j % 8 === 7) yield;
  }
  SA.T = { N, tau: tt, top: tp, rel: tr2 };
  SA.build = null;
}
SA.build = saBuild();
function saReady() { while (SA.build && !SA.build.next().done); }
(function idle() {   /* 開頁後趁空檔每次算幾毫秒，切到這一頁時就已經好了 */
  const step = () => { const t0 = performance.now(); while (SA.build && performance.now() - t0 < 6) if (SA.build.next().done) break; if (SA.build) setTimeout(step, 24); };
  setTimeout(step, 1200);
})();

/* 一種拍法的底圖（地面＋鋒面、霧、卷雲）；kind：'v' 可見光白天、'n' 可見光夜晚、'd' 紅外線白天、'k' 紅外線夜晚 */
function saBase(kind) {
  if (SA.base[kind]) return SA.base[kind];
  saReady();
  const { w, h, land, tau, top, rel } = SA.F, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) {
    const T0 = saSfc(mapLL(SA.box, SA.box.x, SA.box.y + y)[1]);
    for (let x = 0; x < w; x++) {
      const k = y * w + x, L = land[k]; let v;
      if (kind === 'n') v = 0.035 + 0.012 * L;
      else if (kind === 'v') {
        const gd = 0.075 + L * (0.125 + 0.035 * saF2(x / 40, y / 40 + 200, 3)), a = saVisA(tau[k]);
        const p = Math.max(0, k - w - 1), sh = kClamp(0.93 + 0.12 * rel[k] + 0.5 * (rel[k] - rel[p]), 0.66, 1.05);
        v = gd * (1 - a) + a * Math.min(0.985, sh);
      } else {
        const Ts = T0 + L * (kind === 'd' ? 3 : -3), a = saIrA(tau[k]);
        v = saIrV(Ts) * (1 - a) + a * saIrV(T0 - 6.3 * top[k]);
      }
      const c8 = Math.round(kClamp(v, 0, 1) * 255), o = k * 4;
      d[o] = c8; d[o + 1] = c8 + (c8 < 60 ? 2 : 0); d[o + 2] = c8 + (c8 < 60 ? 5 : 0); d[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); return (SA.base[kind] = cv);
}
/* 颱風的透明圖層（夜晚的可見光不畫） */
function saTy(ir) {
  const key = ir ? 'i' : 'v'; if (SA.ty[key]) return SA.ty[key];
  saReady();
  const { N, tau, top, rel } = SA.T, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, T0 = saSfc(SA_TY.lat);
  for (let k = 0; k < N * N; k++) {
    if (!tau[k]) continue;
    const a = ir ? saIrA(tau[k]) : saVisA(tau[k]), v = ir ? saIrV(T0 - 6.3 * top[k]) : kClamp(0.9 + 0.3 * rel[k], 0.62, 0.985), o = k * 4, c8 = Math.round(v * 255);
    d[o] = d[o + 1] = d[o + 2] = c8; d[o + 3] = Math.round(a * 255);
  }
  g.putImageData(im, 0, 0); return (SA.ty[key] = cv);
}
function saCoast() {
  if (SA.coast) return SA.coast;
  const b = SA.box, cv = document.createElement('canvas'); cv.width = b.w * 2; cv.height = Math.round(b.h) * 2;
  const g = cv.getContext('2d'); g.scale(2, 2); g.strokeStyle = 'rgb(255,224,102)'; g.lineWidth = 1; g.lineJoin = 'round';
  mapRings(b.m).forEach(r => { g.beginPath(); r.forEach(([x, y], i) => i ? g.lineTo(x * b.k, y * b.k) : g.moveTo(x * b.k, y * b.k)); g.closePath(); g.stroke(); });
  return (SA.coast = cv);
}
/* 把整張雲圖貼上去（呼叫端先裁切、縮放） */
function saScene(c, ir) {
  const b = SA.box, dark = !ir && SA.night, [ex, ey] = mapXY(b, SA_TY.lon, SA_TY.lat), R = SA_TY.R;
  c.imageSmoothingEnabled = true;
  c.drawImage(saBase(ir ? (SA.night ? 'k' : 'd') : (SA.night ? 'n' : 'v')), b.x, b.y, b.w, b.h);
  if (!dark) { c.save(); c.translate(ex, ey); c.rotate(-SA.rot); c.drawImage(saTy(ir), -R, -R, 2 * R, 2 * R); c.restore(); }
  c.save(); c.globalAlpha = dark ? 0.2 : 0.42; c.drawImage(saCoast(), b.x, b.y, b.w, b.h); c.restore();
}
/* 橘點這裡的雲（附近 5 × 5 點平均）：{ tau, top, eye } */
function saAt() {
  saReady();
  const b = SA.box, F = SA.F, T = SA.T, [ex, ey] = mapXY(b, SA_TY.lon, SA_TY.lat), co = Math.cos(SA.rot), si = Math.sin(SA.rot);
  const dist = Math.hypot(SA.px - ex, SA.py - ey), st = dist < 12 ? 0.7 : 1.5; let s = 0, q = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const x = SA.px + i * st, y = SA.py + j * st, k = kClamp(Math.round(y - b.y), 0, F.h - 1) * F.w + kClamp(Math.round(x - b.x), 0, F.w - 1);
    let t1 = F.tau[k], h1 = F.top[k];
    const dx = x - ex, dy = y - ey, u = Math.floor((dx * co - dy * si + SA_TY.R) * SA_TY.S), v = Math.floor((dx * si + dy * co + SA_TY.R) * SA_TY.S);
    if (u >= 0 && v >= 0 && u < T.N && v < T.N) { const kk = v * T.N + u; h1 = Math.max(t1 > 0.3 ? h1 : 0, T.tau[kk] > 0.3 ? T.top[kk] : 0) || h1; t1 += T.tau[kk]; }
    s += t1; q += t1 * h1;
  }
  return { tau: s / 25, top: s ? q / s : 0, eye: dist < SA_TY.EYE - 0.5 };
}

function saProbe(c, x, y, r) { c.strokeStyle = 'rgba(8,20,16,0.7)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#ff8040'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ff8040'; c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill(); }

function saDraw(c, t, dt) {
  const b = SA.box, ir = SA.m === 1, dark = !ir && SA.night;
  if (!SA.px) [SA.px, SA.py] = mapXY(b, 131.4, 17);
  SA.rot = (SA.rot + SA_TY.SPIN * kClamp(dt || 0, 0, 0.1)) % (Math.PI * 2);
  c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip();
  saScene(c, ir);
  c.restore();
  mapFrame(c, b);
  /* 標籤放在雲系旁邊，不壓在雲上 */
  const no = tr('（看不到）', ' (hidden)');
  const lab = (zh, en, lon, lat, al, faint, add) => { let [x, y] = mapXY(b, lon, lat); const s = tr(zh, en) + (dark ? no : add || ''), sw = e_w(c, s, SA.FS); x = al === 'right' ? Math.max(x, b.x + 10 + sw) : Math.min(x, b.x + b.w - 10 - sw); c.save(); if (faint) c.globalAlpha = dark ? 0.62 : 0.9; e_label(c, s, x, y, faint ? WW.DIM : WW.WHITE, SA.FS, al, true); c.restore(); };
  lab('颱風', 'Typhoon', 135.5, 13, 'left', dark);
  lab('鋒面', 'Front', 141, 31.5, 'left', dark);
  lab('低雲、霧', 'Low cloud, fog', 117.2, 37, 'right', dark || ir, ir ? tr('（不明顯）', ' (faint)') : '');
  lab('卷雲', 'Cirrus', 100, 47.5, 'left', dark);
  const [tx, ty] = mapXY(b, 119.6, 22.4); e_label(c, tr('臺灣', 'Taiwan'), tx, ty, WW.WIND, SA.FS, 'right', true);
  e_label(c, tr('示意雲系', 'Illustrative clouds'), b.x + 14, b.y + b.h - 14, WW.DIM, SA.FS, 'left', true);
  saProbe(c, SA.px, SA.py, 12 + 1.2 * Math.sin(t * 4));
  saSide(c);
}

function saSide(c) {
  const x = 624, y = 4, w = 332, h = 533, L = x + 11, R = x + w - 11, W = w - 22, FS = SA.FS, ir = SA.m === 1, dark = !ir && SA.night;
  wwSide(c, x, y, w, h);
  wwTxt(c, ir ? tr('紅外線雲圖', 'Infrared') : tr('可見光雲圖', 'Visible'), L, y + 34, WW.WIND, 26, 'left', 190);
  wwTxt(c, SA.night ? tr('🌙 夜晚', '🌙 Night') : tr('☀️ 白天', '☀️ Day'), R, y + 33, WW.WHITE, FS, 'right', 110);
  wwPara(c, ir ? tr('量溫度：雲頂越高越冷，畫得越白，日夜都能拍。低雲、霧跟地面差不多溫，幾乎看不到。', 'Measures temperature: higher, colder tops look whiter, day or night. Low cloud and fog barely show.')
    : SA.night ? tr('晚上沒有陽光可以反射，可見光雲圖一片黑，什麼雲都看不到！', 'No sunlight to reflect at night, so the image is black: no clouds can be seen!')
      : tr('像相機拍照，靠雲反射陽光：雲越厚越白。低雲、霧也很清楚。', 'Like a photo in sunlight: the thicker the cloud, the whiter. Low cloud and fog show well.'), L, y + 66, W, 4, FS, WW.WHITE, 27);
  wwSep(c, L, R, y + 160);
  const cl = saAt(), none = cl.tau < 0.3, thin = cl.tau < 3, thick = cl.tau > 15, low = cl.top < 3;
  const row = (lab, val, yy) => { wwTxt(c, lab, L, yy, WW.DIM, FS, 'left', 150); wwTxt(c, val, R, yy, WW.WHITE, 24, 'right', 150); };
  row(tr('雲的厚薄', 'Thickness'), none ? tr('沒有雲', 'None') : thin ? tr('薄', 'Thin') : thick ? tr('很厚', 'Thick') : tr('中等', 'Medium'), y + 190);
  const km = cl.top < 1 ? tr('不到 1', 'under 1') : tr('約 ', 'about ') + Math.round(cl.top);
  row(tr('雲頂高度', 'Cloud top'), none ? '—' : km + tr(' 公里', ' km'), y + 221);
  const judge = dark ? (none && !cl.eye ? tr('這裡沒有雲，但圖上也看不出來', 'No cloud, but this image cannot tell you') : tr('這張圖上看不到，改看紅外線', 'Not visible here: switch to infrared'))
    : cl.eye ? tr('颱風眼：雲很少，風雨較弱', 'Typhoon eye: little cloud, calmer')
      : none ? tr('晴朗，沒有雲', 'Clear sky, no cloud')
        : low ? (ir ? tr('低雲或霧：這張圖上不明顯', 'Low cloud or fog: barely shows here') : tr('低雲或霧', 'Low cloud or fog'))
          : thick && cl.top > 8 ? tr('又厚又高的雲：可能下大雨', 'Thick, tall cloud: heavy rain likely')
            : thin && cl.top > 8 ? tr('高而薄的卷雲，不太會下雨', 'High, thin cirrus: little rain') : tr('雲層，可能有雨', 'Cloud layer: some rain possible');
  wwPara(c, judge, L, y + 253, W, 2, FS, '#ff8040', 27);
  wwSep(c, L, R, y + 292);
  /* 同一個地方、兩種拍法 */
  wwTxt(c, tr('橘點附近：兩種拍法比一比', 'Near the dot, both ways'), L, y + 321, WW.WIND, FS, 'left', W);
  const iw = 148, ih = 150, iy = y + 334, Z = 1.9;
  [[L, false], [R - iw, true]].forEach(([ix, r]) => {
    const b = SA.box, on = r === ir, cx = kClamp(SA.px, b.x + iw / 2 / Z, b.x + b.w - iw / 2 / Z), cy = kClamp(SA.py, b.y + ih / 2 / Z, b.y + b.h - ih / 2 / Z);
    c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
    c.translate(ix + iw / 2, iy + ih / 2); c.scale(Z, Z); c.translate(-cx, -cy); saScene(c, r); c.restore();
    c.strokeStyle = on ? WW.WIND : 'rgba(246,243,234,0.45)'; c.lineWidth = on ? 3 : 1.5; c.strokeRect(ix, iy, iw, ih);
    saProbe(c, ix + iw / 2 + (SA.px - cx) * Z, iy + ih / 2 + (SA.py - cy) * Z, 13);
    if (!r && SA.night) wwTxt(c, tr('沒有陽光', 'No sunlight'), ix + iw / 2, iy + 34, WW.DIM, FS, 'center', iw - 8);
    wwTxt(c, r ? tr('紅外線', 'Infrared') : tr('可見光', 'Visible'), ix + iw / 2, iy + ih + 30, on ? WW.WIND : WW.WHITE, FS, 'center', iw);
  });
}

function saSet(k, v) { SA[k] = v; saUI(); }
function saUI() {
  wwOn('sa-m0', SA.m === 0); wwOn('sa-m1', SA.m === 1); wwOn('sa-d0', !SA.night); wwOn('sa-d1', SA.night);
  wwStatus('sa-status', SA.m === 0 ? (SA.night ? '可見光雲圖在<b>晚上</b>一片黑：沒有陽光可以反射。' : '<b>可見光雲圖</b>：雲越<b>厚</b>越白，看得清楚雲的形狀和低雲、霧。拖動橘點看看四種雲。') : '<b>紅外線雲圖</b>：雲頂越<b>高</b>（越冷）越白；<b>白天晚上都能拍</b>，但低雲和霧不明顯。',
    SA.m === 0 ? (SA.night ? 'The visible image is black at <b>night</b>: there is no sunlight to reflect.' : '<b>Visible image</b>: the <b>thicker</b> the cloud, the whiter; cloud shapes, low cloud and fog show clearly. Drag the orange dot over the four cloud types.') : '<b>Infrared image</b>: the <b>higher</b> (colder) the cloud top, the whiter; it <b>works day and night</b>, but low cloud and fog barely show.');
}
wwBind('saCanvas', () => {
  const b = SA.box, inMap = p => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h, near = (p, touch) => Math.hypot(p.x - SA.px, p.y - SA.py) < (touch ? 40 : 28);
  const to = p => { SA.px = kClamp(p.x, b.x + 6, b.x + b.w - 6); SA.py = kClamp(p.y, b.y + 6, b.y + b.h - 6); };
  wwDrag('saCanvas', SA.W, SA.H, { hit: near, area: inMap, start: to, move: to });
});
waReg({ id: 'sa', tab: SA_TAB, cv: 'saCanvas', W: SA.W, H: SA.H, draw: saDraw, ui: saUI });
