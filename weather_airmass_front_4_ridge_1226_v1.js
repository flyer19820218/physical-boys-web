/* weather_airmass_front_4｜wfRidge：季風遇到中央山脈（立體臺灣，沿風向切開）。
   步 1 冬：東北季風帶水氣吹向臺灣（從南方往北斜看，上方是北）；2 鏡頭轉向西北、沿風向切開，空氣沿迎風面上升、凝結下雨；
   3 同一團空氣越過山頂下沉、增溫變乾；4 夏：剖面移到南邊，風改由西南吹來，西部山區午後雷陣雨。
   剖面永遠是「左＝西南、右＝東北」（鏡頭看向西北）：冬天風由右往左、夏天風由左往右，和左上小地圖一致。
   地形：MAPS.tw 海岸線＋依大致位置手描的山稜（高度示意、垂直方向誇大）。單位 km，原點 121°E 23.7°N，E 向東、N 向北。
   render(cam) 是小型的高度場描繪器：每一直行由近往遠取高度，近的蓋住遠的；鏡頭移動時用 2/3 解析度即時算，停住時用快取。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF || typeof MAPS === 'undefined') return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, VAP = WF.VAP;
  const EN = (lon, lat) => [(lon - 121) * 101.9, (lat - 23.7) * 110.9];

  /* ═══ 地形資料 ═══ */
  const RG = [ /* 山稜折線 [經度, 緯度, 高度 km]，西側半寬、東側半寬 km */
    [[[121.62, 24.72, 1.1], [121.46, 24.5, 2.6], [121.38, 24.3, 3.3], [121.28, 24.08, 3.3], [121.18, 23.78, 3.1], [121.06, 23.45, 3.1], [120.96, 23.15, 3.0], [120.86, 22.85, 2.6], [120.76, 22.6, 2.6], [120.8, 22.3, 1.1], [120.83, 22.05, 0.3]], 25, 15],
    [[[121.62, 24.9, 0.8], [121.38, 24.62, 2.1], [121.23, 24.4, 3.5], [121.02, 24.16, 2.0], [120.95, 24.0, 1.0]], 17, 13],
    [[[120.98, 23.62, 2.6], [120.95, 23.47, 3.6], [120.78, 23.3, 2.1], [120.66, 23.05, 1.0]], 15, 14],
    [[[121.58, 23.85, 0.5], [121.44, 23.45, 1.1], [121.28, 23.05, 1.1], [121.2, 22.85, 0.5]], 5, 5],
    [[[121.5, 25.18, 0.9], [121.62, 25.16, 0.9]], 8, 8]].map(([p, w, e]) => ({ p: p.map(q => [...EN(q[0], q[1]), q[2]]), w, e }));
  const CX = 0.7, X0 = -330, Y0 = -270, GW = 960, GH = 860;
  const NT = new Float32Array(4096); for (let i = 0; i < 4096; i++) NT[i] = hash(i + 0.5);
  const nat = (i, j) => NT[((i & 63) << 6) | (j & 63)];
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (nat(i, j) * (1 - u) + nat(i + 1, j) * u) * (1 - v) + (nat(i, j + 1) * (1 - u) + nat(i + 1, j + 1) * u) * v; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  let MP = null;
  function build() {
    if (MP) return MP;
    const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH; const g = cv.getContext('2d', { willReadFrequently: true });
    const m = MAPS.tw, s = m.W / (m.LON1 - m.LON0), ea = MAPS.ea, se = ea.W / (ea.LON1 - ea.LON0), N = GW * GH;
    const poly = (r, f) => { g.beginPath(); r.forEach((q, i) => { const [e, n] = f(q), x = (e - X0) / CX, y = (n - Y0) / CX; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); };
    const pts = r => r.split(' ').map(z => z.split(',').map(Number));
    g.fillStyle = '#ffffff'; m.rings.map(pts).filter(r => !r.some(z => z[0] < 0) && !(r[0][0] < 65 && r[0][1] < 60)).forEach(r => poly(r, q => EN(m.LON0 + q[0] / s, m.LAT1 - q[1] * m.K / s)));
    /* 福建海岸（較粗的東亞海岸線裡最大的一圈＝大陸） */
    const cn = []; ea.rings.map(pts).reduce((a, r) => (r.length > a.length ? r : a)).forEach((q, i, A) => { const b = A[(i + 1) % A.length]; for (let k = 0; k < 8; k++) cn.push(EN(ea.LON0 + lerp(q[0], b[0], k / 8) / se, ea.LAT1 - lerp(q[1], b[1], k / 8) * ea.K / se)); });
    poly(cn, ([e, n]) => [e + 34 * (noise(e * 0.05, n * 0.05) - 0.5) + 14 * (noise(e * 0.16, n * 0.16 + 9) - 0.5), n + 34 * (noise(e * 0.05 + 30, n * 0.05) - 0.5) + 14 * (noise(e * 0.16 + 30, n * 0.16) - 0.5)]);
    const D = g.getImageData(0, 0, GW, GH).data, land = new Float32Array(N), H = new Float32Array(N), C = new Uint8ClampedArray(N * 3);
    for (let i = 0; i < N; i++) land[i] = D[i * 4 + 3] / 255;
    const blur = (a, r) => { const b = new Float32Array(N), d = new Float32Array(N), n = 2 * r + 1, cx = v => Math.max(0, Math.min(GW - 1, v)), cy = v => Math.max(0, Math.min(GH - 1, v)); for (let y = 0; y < GH; y++) { let q = 0; for (let k = -r; k <= r; k++) q += a[y * GW + cx(k)]; for (let x = 0; x < GW; x++) { b[y * GW + x] = q / n; q += a[y * GW + cx(x + r + 1)] - a[y * GW + cx(x - r)]; } } for (let x = 0; x < GW; x++) { let q = 0; for (let k = -r; k <= r; k++) q += b[cy(k) * GW + x]; for (let y = 0; y < GH; y++) { d[y * GW + x] = q / n; q += b[cy(y + r + 1) * GW + x] - b[cy(y - r) * GW + x]; } } return d; };
    const near = blur(blur(land, 5), 5), shelf = blur(blur(land, 24), 24), inl = blur(land, 3);
    const ridge = (R, e, n) => { let best = 0; const p = R.p; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp01(((e - a[0]) * dx + (n - a[1]) * dy) / (dx * dx + dy * dy)), x = e - a[0] - dx * u, y = n - a[1] - dy * u, d = Math.hypot(x, y); if (d > 75) continue; const w = x * dy - y * dx < 0 ? R.e : R.w, v = (a[2] + (b[2] - a[2]) * u) * Math.exp(-d * d / (w * w)); if (v > best) best = v; } return best; };
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i; if (land[k] < 0.3) continue; const e = X0 + i * CX, n = Y0 + j * CX; let h = 0;
      if (e < -160 || (e < -100 && n > 170)) h = 0.06 + 0.7 * noise(e * 0.05, n * 0.05) * (1 - Math.abs(2 * noise(e * 0.09, n * 0.09 + 5) - 1));
      else { for (const R of RG) { const v = ridge(R, e, n); h = Math.max(h, v) + 0.12 * Math.min(h, v); } const b = noise(e * 0.085, n * 0.085 + 11), f = noise(e * 0.21 + 3, n * 0.21), q = noise(e * 0.5, n * 0.5 + 40); h = h * (0.66 + 0.26 * (1 - Math.abs(2 * b - 1)) + 0.2 * (1 - Math.abs(2 * f - 1)) + 0.07 * q) + 0.03 + 0.05 * noise(e * 0.06, n * 0.06); }
      H[k] = h * clamp01(inl[k] * 1.25 - 0.1);
    }
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, e = X0 + i * CX, n = Y0 + j * CX, wv = noise(e * 0.11, n * 0.2) + 0.6 * noise(e * 0.3 + 9, n * 0.5); let c;
      c = mix(mix([22, 86, 112], [12, 58, 86], clamp01((e + 40) / 120)), [40, 128, 152], clamp01(shelf[k] * 1.6)); c = mix(c, [112, 200, 200], clamp01(near[k] * 1.6) * 0.6); const w = (wv - 0.8) * 24; c = [c[0] + w * 0.6, c[1] + w, c[2] + w];
      if (land[k] > 0.02) {
        const h = H[k], ix = i > 1 && i < GW - 2 && j > 1 && j < GH - 2, dx = ix ? H[k + 2] - H[k - 2] : 0, dy = ix ? H[k + 2 * GW] - H[k - 2 * GW] : 0, lit = Math.max(0.42, Math.min(1.5, 1 + dx * 0.62 + dy * 0.3)), nn = noise(e * 0.13, n * 0.13), n2 = noise(e * 0.6, n * 0.6);
        let q = mix([126, 168, 88], [158, 178, 100], nn); q = mix(q, [84, 134, 70], clamp01(h * 2.6)); q = mix(q, [58, 104, 62], clamp01((h - 0.4) * 1.1)); q = mix(q, [128, 122, 92], clamp01((h - 2.1) * 0.9)); q = mix(q, [206, 200, 178], clamp01((h - 3.0) * 1.4));
        const z = lit * (0.88 + 0.24 * n2), rim = clamp01(1 - (inl[k] - 0.4) * 2.6) * 0.35; q = mix([q[0] * z, q[1] * z, q[2] * z], [232, 222, 178], rim); c = mix(c, q, Math.min(1, land[k] * 1.2));
      }
      C[k * 3] = c[0]; C[k * 3 + 1] = c[1]; C[k * 3 + 2] = c[2];
    }
    return MP = { H, C, land, near };
  }
  const hAt = (e, n) => { const x = (e - X0) / CX, y = (n - Y0) / CX; if (x < 0 || y < 0 || x >= GW - 1 || y >= GH - 1) return 0; const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * GW + i, H = MP.H; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + GW] * (1 - u) + H[k + GW + 1] * u) * v; };
  const isLand = (e, n) => { const i = Math.round((e - X0) / CX), j = Math.round((n - Y0) / CX); return i >= 0 && j >= 0 && i < GW && j < GH && MP.land[j * GW + i] > 0.5; };

  /* ═══ 鏡頭 ═══ az＝看的方位角（0 北、−45 西北）；(e,n) 落在 (480, yb)；S px/km、k 前後壓縮、V 高度 px/km、dm 最遠 km、d0 切面深度 */
  const MAPV = { az: 0, e: 0, n: 0, yb: 300, S: 1.62, k: 0.7, V: 17, dm: 205, d0: -400 };
  const P1 = EN(121.02, 23.99), P2 = EN(120.92, 23.25);
  const SEC = P => ({ az: -45, e: P[0], n: P[1], yb: 410, S: 3.45, k: 0.27, V: 52, dm: 190, d0: 0 });
  const W1 = SEC(P1), S1 = SEC(P2);
  const camMix = (a, b, u) => { const o = {}; for (const q in a) o[q] = lerp(a[q], b[q], u); return o; };
  const hz = m => m.yb - m.dm * m.S * m.k;
  const proj = (m, e, n, h) => { const a = m.az * Math.PI / 180, x = e - m.e, y = n - m.n, r = x * Math.cos(a) - y * Math.sin(a), f = x * Math.sin(a) + y * Math.cos(a); return [480 + r * m.S, m.yb - f * m.S * m.k - (h || 0) * m.V]; };
  function render(m, q, cv) {
    const { C } = build(), W = Math.round(960 * q), H = Math.round(540 * q); if (cv.width !== W) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'), im = g.createImageData(W, H), D = im.data, a = m.az * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), Sk = m.S * m.k, d00 = -(540 - m.yb) / Sk, face = m.d0 > d00, st = Math.max(0.45, 0.8 / (Sk * q)), dS = face ? m.d0 : d00 - 4 * m.V / Sk;
    for (let X = 0; X < W; X++) {
      const r = (X / q - 480) / m.S; let top = H;
      if (face) {
        const e = m.e + r * ca + dS * sa, n = m.n - r * sa + dS * ca, ld = isLand(e, n), h = ld ? hAt(e, n) : 0, ys = m.yb - dS * Sk - h * m.V, dep = ld ? 0 : seaD(e, n);
        const y0 = Math.max(0, Math.round(ys * q)), yb = m.yb - dS * Sk; top = Math.min(H, y0);
        for (let y = y0; y < H; y++) {
          const Y = y / q, dp = Y - ys; let c;
          if (!ld && dp < dep) { const f = dp / 90; c = mix([64, 164, 186], [14, 62, 88], clamp01(f + 0.15)); const w = noise(r * 0.5, Y * 0.12) * 14 - 7; c = [c[0] + w, c[1] + w, c[2] + w]; }
          else {
            const dd = ld ? dp : dp - dep, fold = (Y - yb) + h * m.V * 0.55 + 16 * noise(r * 0.045, 3) + 7 * noise(r * 0.13, 9), b = noise(5.5, fold * 0.085), gr = noise(r * 1.6, Y * 0.42);
            c = mix([112, 84, 58], [156, 122, 84], b); c = mix(c, [84, 66, 54], clamp01((noise(1.5, fold * 0.16) - 0.62) * 4)); c = mix(c, [58, 46, 42], clamp01((Y - 400) / 190)); const w = (gr - 0.5) * 26; c = [c[0] + w, c[1] + w, c[2] + w];
            if (ld && dd < 11) c = mix(dd < 5 ? [122, 172, 84] : [70, 104, 54], c, clamp01((dd - 7) / 4)); else if (!ld && dd < 6) c = mix([196, 178, 132], c, dd / 6);
          }
          const o = (y * W + X) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
        }
      }
      for (let d = dS; d < m.dm && top > 0; d += st) {
        const e = m.e + r * ca + d * sa, n = m.n - r * sa + d * ca, x = (e - X0) / CX, yy = (n - Y0) / CX, inn = x >= 0 && yy >= 0 && x < GW - 1 && yy < GH - 1, h = inn ? hAt(e, n) : 0, Y = Math.round((m.yb - d * Sk - h * m.V) * q); if (Y >= top) continue;
        let R = 13, G = 60, B = 88; if (inn) { const i = x | 0, j = yy | 0, u = x - i, v = yy - j, k = (j * GW + i) * 3, p = GW * 3, a1 = (1 - u) * (1 - v), a2 = u * (1 - v), a3 = (1 - u) * v, a4 = u * v; R = C[k] * a1 + C[k + 3] * a2 + C[k + p] * a3 + C[k + p + 3] * a4; G = C[k + 1] * a1 + C[k + 4] * a2 + C[k + p + 1] * a3 + C[k + p + 4] * a4; B = C[k + 2] * a1 + C[k + 5] * a2 + C[k + p + 2] * a3 + C[k + p + 5] * a4; }
        const f = 1 - Math.pow(clamp01(d / m.dm), 4) * (h > 1.2 ? 0.55 : 1), A = 255 * f;
        for (let y = Math.max(0, Y); y < top; y++) { const o = (y * W + X) * 4; D[o] = R; D[o + 1] = G; D[o + 2] = B; D[o + 3] = A; }
        top = Math.max(0, Y);
      }
    }
    g.putImageData(im, 0, 0); return cv;
  }
  /* 海床（示意）：離岸越遠越深，東岸陡、西岸緩 */
  function seaD(e, n) { const i = Math.round((e - X0) / CX), j = Math.round((n - Y0) / CX), k = clamp01(i < 0 || j < 0 || i >= GW || j >= GH ? 1 : 1 - MP.near[j * GW + i] * 2.2); return e > 20 ? 10 + 62 * k : 9 + 17 * k; }
  const rest = {}, live = document.createElement('canvas');
  const still = (key, m) => rest[key] || (rest[key] = render(m, 1, document.createElement('canvas')));

  /* ═══ 切面的地表線 ═══ x＝畫布 px → 高度 px（平滑過，給氣流用）；冬、夏兩張 */
  const PF = [];
  function prof(w) {
    if (PF[w]) return PF[w]; build(); const m = w ? S1 : W1, raw = [], sm = [], sea = []; let run = null;
    for (let x = -200; x <= 1160; x += 4) { const r = (x - 480) / m.S / Math.SQRT2, e = m.e + r, n = m.n + r; raw.push(hAt(e, n) * m.V); const ld = isLand(e, n); if (!ld) { if (!run) sea.push(run = [x, x]); run[1] = x; } else run = null; }
    for (let i = 0; i < raw.length; i++) { let a = 0, b = 0; for (let j = -22; j <= 22; j++) { const q = Math.exp(-j * j / 130), v = raw[Math.max(0, Math.min(raw.length - 1, i + j))]; a += v * q; b += q; } sm.push(a / b); }
    const at = A => x => { const f = Math.max(0, Math.min(A.length - 1.001, (x + 200) / 4)), i = f | 0; return lerp(A[i], A[i + 1], f - i); };
    const h = at(sm), g = at(raw); let pk = 480; for (let x = 200; x < 760; x += 4) if (h(x) > h(pk)) pk = x;
    return PF[w] = { h, g, pk, sea: sea.filter(q => q[1] - q[0] > 16) };
  }
  /* 第 q 層氣流的高度：低層貼著山坡，越高層起伏越小 */
  const airY = (w, x, lift) => 410 - lift - prof(w).h(x) * (1.02 - lift * 0.0016);
  const lane = (w, lift, a, b) => { const p = []; const d = a < b ? 14 : -14; for (let x = a; d > 0 ? x <= b : x >= b; x += d) p.push([x, airY(w, x, lift)]); return p; };

  /* ═══ 天空、太陽 ═══ */
  const skyImg = w => WF.cache('rdSky' + w, 960, 560, g => {
    const q = g.createLinearGradient(0, 0, 0, 400); (w ? [[0, '#17506f'], [0.45, '#3c8fb3'], [0.85, '#a9d3d6'], [1, '#e9e6c4']] : [[0, '#142e3a'], [0.5, '#345f70'], [0.88, '#8fb2bd'], [1, '#bfd3d8']]).forEach(z => q.addColorStop(z[0], z[1])); g.fillStyle = q; g.fillRect(0, 0, 960, 560);
    for (let i = 0; i < 22; i++) { const x = hash(i + 3 + w * 40) * 960, y = 190 + hash(i + 40) * 190, r = 90 + 150 * hash(i + 70); g.save(); g.translate(x, y); g.scale(1, 0.05 + 0.04 * hash(i)); const z = g.createRadialGradient(0, 0, 0, 0, 0, r); z.addColorStop(0, 'rgba(255,255,250,0.2)'); z.addColorStop(1, 'rgba(255,255,250,0)'); g.fillStyle = z; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  });
  const skyWest = () => WF.cache('rdWest', 960, 560, g => { g.drawImage(skyImg(1), 0, 0, 960, 560); g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(230, 0, 620, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 960, 560); });
  const sunImg = () => WF.cache('rdSun', 200, 200, g => { const q = g.createRadialGradient(100, 100, 0, 100, 100, 100); [[0, '#fffdf0'], [0.2, '#fff3b8'], [0.27, 'rgba(255,226,120,0.6)'], [0.6, 'rgba(255,214,110,0.18)'], [1, 'rgba(255,214,110,0)']].forEach(z => q.addColorStop(z[0], z[1])); g.fillStyle = q; g.fillRect(0, 0, 200, 200); });
  const sun = (c, x, y, k, a, t) => WF.withA(c, a, () => { const r = lerp(58, 88, k); c.save(); c.translate(x, y); c.rotate(t * 0.1); c.strokeStyle = 'rgba(255,240,170,' + 0.55 * k + ')'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < 12; q++) { const e = q * TAU / 12, b = 42 + 7 * (q % 2) + 3 * Math.sin(t * 3 + q); c.moveTo(Math.cos(e) * 31, Math.sin(e) * 31); c.lineTo(Math.cos(e) * b, Math.sin(e) * b); } c.stroke(); c.restore(); c.drawImage(sunImg(), x - r, y - r, r * 2, r * 2); });

  /* ═══ 一團空氣 ═══ vap＝剩下的水氣 0..1；wet＝其中已凝結成水滴的比例；T＝溫度（只影響顏色） */
  const HN = 22;
  function parcel(c, x, y, r, o) {
    WF.withA(c, o.a == null ? 1 : o.a, () => {
      const q = WF.tcol(o.T), g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, WF.css(q, 0.2)); g.addColorStop(0.7, WF.css(q, 0.38)); g.addColorStop(1, WF.css(q, 0.72));
      c.fillStyle = 'rgba(13,32,40,0.28)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = o.rim || WF.WHITE; c.stroke();
      c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(x, y, r * 0.8, -2.5, -1.75); c.stroke();
      for (let i = 0; i < HN; i++) {
        const v = clamp01((o.vap - i / HN) * HN); if (v <= 0) continue; const e = hash(i + 11) * TAU + o.t * (0.25 + 0.3 * hash(i + 5)) * (i % 2 ? 1 : -1), d = r * 0.8 * Math.sqrt(hash(i + 41)), px = x + Math.cos(e) * d, py = y + Math.sin(e) * d, w = clamp01(o.wet * 1.6 - hash(i + 77) * 0.6);
        if (w < 1) WF.dot(c, px, py, 3.6, VAP, v * (1 - w)); if (w > 0) { c.globalAlpha *= w * v; c.fillStyle = '#eefaff'; c.strokeStyle = '#3f9fd0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py - 7); c.quadraticCurveTo(px + 6, py + 1, px + 3.6, py + 4); c.arc(px, py + 2.6, 3.9, 0.3, Math.PI - 0.3); c.quadraticCurveTo(px - 6, py + 1, px, py - 7); c.fill(); c.stroke(); c.globalAlpha /= w * v; }
      }
    });
  }

  /* ═══ 左上小地圖（上方是北）：切線與風向 ═══ */
  const IX = 82, IY = 112, IR = 68, IS = 2 * (IR - 9) / 400;
  const mini = () => WF.cache('rdMini', IR * 2, IR * 2, g => {
    g.beginPath(); g.arc(IR, IR, IR, 0, TAU); g.clip(); const q = g.createRadialGradient(IR, IR, 6, IR, IR, IR); q.addColorStop(0, '#4aa3b4'); q.addColorStop(1, '#155573'); g.fillStyle = q; g.fillRect(0, 0, IR * 2, IR * 2);
    const m = MAPS.tw, s = m.W / (m.LON1 - m.LON0), r = m.rings.map(z => z.split(' ').map(v => v.split(',').map(Number))).filter(z => !z.some(v => v[0] < 0)).reduce((a, z) => (z.length > a.length ? z : a)), P = (e, n) => [IR + e * IS, IR - n * IS];
    g.beginPath(); r.forEach((v, i) => { const p = P(...EN(m.LON0 + v[0] / s, m.LAT1 - v[1] * m.K / s)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = '#92bd68'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#f0e8c0'; g.stroke();
    g.lineCap = g.lineJoin = 'round';[[7, 'rgba(58,92,58,0.8)'], [3, '#c9b88a']].forEach(([w, col]) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); RG[0].p.forEach((v, i) => { const p = P(v[0], v[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); });
  });
  function inset(c, a, u, w, wa, t) {  /* u：切線由冬（0）移到夏（1）；w：風向 0 東北風、1 西南風 */
    WF.pop(c, a, IX, IY, () => {
      c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.arc(IX + 2, IY + 4, IR + 2, 0, TAU); c.fill(); c.drawImage(mini(), IX - IR, IY - IR, IR * 2, IR * 2);
      const e = lerp(P1[0], P2[0], u), n = lerp(P1[1], P2[1], u), x = IX + e * IS, y = IY - n * IS; c.save(); c.beginPath(); c.arc(IX, IY, IR - 1, 0, TAU); c.clip(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(13,32,26,0.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 90, y + 90); c.lineTo(x + 90, y - 90); c.stroke(); c.strokeStyle = WF.WHITE; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]);
      [-26, 0, 26].forEach((o, i) => { const p = []; for (let d = -84; d <= 84; d += 7) { const v = w ? d : -d; p.push([x + (v + o) * 0.707, y - (v - o) * 0.707]); } WF.stream(c, p, t + i * 0.7, { col: WF.WIND, lw: o ? 3 : 4, n: 2, speed: 52, base: 0, head: 11, a: wa }); }); c.restore();
      c.lineWidth = 6; c.strokeStyle = 'rgba(13,32,26,0.7)'; c.beginPath(); c.arc(IX, IY, IR, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = WF.WHITE; c.stroke();
      WF.T(c, 1, L('北', 'N'), IX - 36, IY - 24, WF.WHITE, 22); c.fillStyle = WF.WHITE; c.beginPath(); c.moveTo(IX - 36, IY - 50); c.lineTo(IX - 42, IY - 40); c.lineTo(IX - 30, IY - 40); c.closePath(); c.fill();
    });
  }
  /* 季節盤：同 monsoon 那支 */
  function dial(c, mon, wk) {
    c.fillStyle = 'rgba(13,32,26,0.86)'; W5.rr(c, 776, 36, 172, 76, 16); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.stroke();
    const X = 815, Y = 74, A = m => (m - 1) * TAU / 12 - Math.PI / 2;
    [[12, 15, WF.COLD], [3, 6, '#8fd16a'], [6, 9, WF.WARM], [9, 12, '#ffb45e']].forEach(([a, b, col]) => { c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.arc(X, Y, 25, A(a - 0.45), A(b - 0.55)); c.stroke(); });
    c.save(); c.translate(X, Y); c.rotate(A(mon)); c.fillStyle = WF.WHITE; c.beginPath(); c.moveTo(30, 0); c.lineTo(-6, -5); c.lineTo(-6, 5); c.closePath(); c.fill(); c.restore(); W5.ball(c, X, Y, 6, WF.WIND);
    [[wk * 2 - 1, L('冬', 'Winter'), L('1 月', 'Jan')], [1 - wk * 2, L('夏', 'Summer'), L('7 月', 'Jul')]].forEach(([a, n, m]) => { WF.T(c, a, n, 849, 60, WF.WIND, L(30, 23), 'left', 94); WF.T(c, a, m, 849, 92, WF.WHITE, 22, 'left', 90); });
  }

  /* ═══ 步 1：地圖視角的風 ═══ */
  const MW = [-250, -170, -95, -25, 45, 115, 190].map((o, i) => { const p = []; for (let d = 330; d >= -330; d -= 14) p.push(proj(MAPV, d * 0.7 + o * 0.72, d * 0.72 - o * 0.7, 1.2).map((v, k) => v + (k ? 7 : 3) * Math.sin(d * 0.018 + i * 1.3))); return p; });
  const GL = []; for (let i = 0; i < 130; i++) GL.push([hash(i + 5) * 940, 110 + hash(i + 905) * 420, hash(i + 55)]);
  function mapScene(c, a, u, t) {
    const E = (x, d) => ease((u - x) / d);
    WF.withA(c, a, () => {
      c.lineCap = 'round'; c.strokeStyle = '#e8fbff'; c.lineWidth = 1.6; const A = c.globalAlpha;
      GL.forEach(([x, y, h], q) => { const r = (x - 480) / MAPV.S, n = (MAPV.yb - y) / MAPV.S / MAPV.k; if (isLand(r, n) || isLand(r + 9, n) || isLand(r, n - 9)) return; const b = Math.sin(t * (1 + h) + q * 2.4); if (b < 0.15) return; const z = 7 + 10 * h; c.globalAlpha = A * b * 0.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + z / 2, y - 3, x + z, y); c.stroke(); }); c.globalAlpha = A;
      /* 海面蒸發的水氣被風帶走：先直直升起，再轉向西南 */
      for (let i = 0; i < 150; i++) {
        const f = (t * 0.13 + hash(i + 301)) % 1, e0 = -20 + 330 * hash(i + 11), n0 = -30 + 260 * hash(i + 71), k = ease(f * 2.2), dr = 300 * f * f; if (e0 < 95 && n0 < 150) continue;
        const p = proj(MAPV, e0 - dr * 0.72, n0 - dr * 0.7, 2.6 * k); WF.dot(c, p[0], p[1], 3 + 1.6 * hash(i), VAP, E(0.6, 1.2) * Math.min(1, f * 7, (1 - f) * 4) * 0.95);
      }
      MW.forEach((p, i) => WF.stream(c, p, t + i * 1.1, { col: WF.WIND, lw: i === 3 ? 5.5 : 4.2, n: 3, speed: 92, base: 0.24, head: i === 3 ? 18 : 14, grow: E(1.2 + 0.15 * i, 3) }));
      /* 東北部、北部海岸上空開始聚雲 */
      const cl = E(4.6, 2.6);[[121.62, 25.12, 92, 36, 1], [121.8, 24.92, 98, 40, 0], [121.74, 24.62, 84, 36, 2], [121.3, 25.02, 70, 28, 2]].forEach(([lo, la, w, h, sd], i) => { const p = proj(MAPV, ...EN(lo, la), 1.3); WF.cloud(c, p[0] + 26 * (1 - cl), p[1] - 14 * (1 - cl), w * (0.4 + 0.6 * cl), h * (0.4 + 0.6 * cl), { seed: sd, a: cl * 0.95, dark: 0.15, t }); });
    });
    const P = (lo, la) => proj(MAPV, ...EN(lo, la), 0);
    WF.P(c, a * E(1.6, 0.6), L('東北季風', 'NE monsoon'), 716, 158, WF.WIND, 26, 'left', 236);
    WF.T(c, a * E(2.6, 0.6), L('海上的水氣', 'Vapour from the sea'), 716, 330, VAP, 24, 'left', 234);
    WF.T(c, a * E(0.4, 0.6), L('中央山脈', 'Central Range'), P(120.0, 23.72)[0] - 34, P(120, 23.72)[1], WF.WHITE, 24, 'right');
    WF.withA(c, a * E(0.4, 0.6), () => { const q = proj(MAPV, ...EN(121.02, 23.6), 3), y = P(120, 23.72)[1]; c.strokeStyle = WF.WHITE; c.lineWidth = 2; c.beginPath(); c.moveTo(P(120, 23.72)[0] - 26, y); c.lineTo(q[0], q[1] + 8); c.stroke(); c.fillStyle = WF.WHITE; c.beginPath(); c.arc(q[0], q[1] + 8, 4, 0, TAU); c.fill(); });
    WF.P(c, a * E(5.6, 0.6), L('沿風向切開', 'Cut along the wind'), 232, 452, WF.WHITE, 22, 'center', 280);
  }
  /* 切線：貼著地表的虛線，跟著鏡頭走 */
  function cutLine(c, m, a, g, P) {
    if (a <= 0.01) return; const p = []; for (let d = 190; d >= -190 && (190 - d) / 380 <= g; d -= 3) { const e = P[0] + d * 0.7071, n = P[1] + d * 0.7071; p.push(proj(m, e, n, hAt(e, n) + 0.05)); } if (p.length < 2) return;
    WF.withA(c, a, () => { c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = 'rgba(13,32,26,0.75)'; c.lineWidth = 8; c.stroke(); c.strokeStyle = WF.WHITE; c.lineWidth = 3.5; c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]); });
  }

  /* ═══ 剖面視角 ═══ */
  function front(c, w, a, t) {   /* 切面上的水面波紋 */
    WF.withA(c, a, () => prof(w).sea.forEach(([x0, x1]) => { const e0 = Math.max(0, x0 - 2), e1 = Math.min(960, x1 + 2), wv = (x, r) => 410 + r * 9 + (Math.sin(x * 0.06 + t * 1.6 + r * 2) * 2 + Math.sin(x * 0.023 - t) * 1.4) * Math.min(1, (x - e0 + 4) / 14, (e1 + 4 - x) / 14); if (e1 - e0 < 10) return; c.lineCap = 'round'; for (let r = 0; r < 3; r++) { if (r && e0 > 480 === false && r > 1) break; c.strokeStyle = 'rgba(226,248,252,' + [0.9, 0.35, 0.25][r] + ')'; c.lineWidth = r ? 1.6 : 3; c.setLineDash(r ? [18, 16] : []); c.lineDashOffset = -t * 7; c.beginPath(); for (let x = e0; x <= e1; x += 6) c.lineTo(x, wv(x, r)); c.stroke(); } c.setLineDash([]); }));
  }
  const LIFT = [26, 62, 104, 150];
  /* 背景氣流；水氣點沿著氣流走，過了凝結的地方就變少 */
  function flows(c, w, a, g, t) {
    if (a <= 0.01) return; const A = w ? -40 : 1000, B = w ? 1000 : -40, pk = prof(w).pk;
    LIFT.forEach((l, i) => WF.stream(c, lane(w, l, A, B), t + i * 1.9, { col: i ? '#fff0b0' : WF.WIND, lw: i ? 4 : 5, n: 4, speed: 78 - i * 4, base: 0.2, head: i ? 14 : 17, a: a * (1 - i * 0.12), grow: g }));
    for (let i = 0; i < 90; i++) { const f = (t * 0.075 + hash(i + 21)) % 1, x = lerp(A, B, f); if (f > g) continue; const past = w ? x - (pk - 60) : pk + 60 - x, keep = past < 0 ? 1 : hash(i + 61) < 0.2 ? 1 : 1 - clamp01(past / 50); WF.dot(c, x, airY(w, x, 16 + 120 * hash(i + 91)) + 5 * Math.sin(t + i), 3.1, VAP, a * keep * Math.min(1, f * 12) * 0.9); }
  }
  /* 雨：每條雨絲落到當地的坡面為止 */
  function slopeRain(c, w, x0, x1, top, n, sl, a, t) {
    if (a <= 0.01) return; const h = prof(w).g;
    WF.withA(c, a, () => { c.lineCap = 'round'; for (let q = 0; q < 3; q++) { c.lineWidth = [1.1, 1.7, 2.4][q]; c.strokeStyle = ['rgba(160,206,224,0.5)', 'rgba(180,222,238,0.68)', 'rgba(214,242,252,0.88)'][q]; const v = [360, 460, 580][q], len = [12, 18, 25][q]; c.beginPath(); for (let i = q; i < n; i += 3) { const x = lerp(x0, x1, hash(i + 401)), gy = 408 - h(x) + 14 * hash(i + 9) - 8, H = gy - top; if (H < 14) continue; const f = (t * v / 260 + hash(i + 17)) % 1, y = top + f * H, e = Math.min(gy, y + len), k = sl / 260; c.moveTo(x + (y - gy) * k, y); c.lineTo(x + (e - gy) * k, e); } c.stroke(); }
      c.lineWidth = 1.3; c.strokeStyle = 'rgba(214,242,252,0.7)'; const A = c.globalAlpha; for (let i = 0; i < n / 5; i++) { const q = t * 2.2 + hash(i + 71), f = q % 1, x = lerp(x0, x1, hash(i + 900 + Math.floor(q))); c.globalAlpha = A * (1 - f); c.beginPath(); c.ellipse(x, 409 - h(x), 2 + 7 * f, 1 + 2 * f, 0, 0, TAU); c.stroke(); } });
  }
  function bolt(c, x, y, y1, sd, a) {
    if (a <= 0.01) return; const p = [[x, y]]; for (let i = 1; i <= 7; i++) p.push([x + (hash(i + sd) - 0.5) * 22 + (hash(sd) - 0.5) * 50 * i / 7, lerp(y, y1, i / 7)]);
    WF.withA(c, a, () => { c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.moveTo(p[3][0], p[3][1]); c.lineTo(p[3][0] + 13, p[3][1] + 16); c.lineTo(p[3][0] + 17, p[3][1] + 36); c.strokeStyle = 'rgba(255,236,150,0.4)'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#fffbe0'; c.lineWidth = 4; c.stroke(); });
  }
  /* 主角空氣團：位置 x → 半徑、溫度、水氣（冬、夏同一套規則） */
  function hero(w, x) {
    const P = prof(w), rise = clamp01(P.h(x) / P.h(P.pk)), lee = w ? x > P.pk : x < P.pk, d = w ? P.pk - x : x - P.pk;   /* d＞0＝迎風側離山頂的距離 */
    const wet = lee ? 1 - clamp01((-d - 10) / 90) : clamp01((rise - 0.62) / 0.3), vap = lee ? lerp(0.45, 0.2, clamp01(-d / 90)) : 1 - 0.55 * clamp01((rise - 0.68) / 0.32), base = w ? 24 : 12;
    return { x, y: airY(w, x, 62), r: lerp(36, 52, rise), T: base - (lee ? 34 : 30) * rise + (lee ? 9 * (1 - rise) : 0), vap, wet, rise };
  }
  const thermoAt = (c, a, x, y, T) => WF.thermo(c, x, y, 50, T, { lo: -30, hi: 40, a });
  const tag = (c, a, str, x, y, col, al) => WF.T(c, a, str, x, y, col, 24, al || 'center');

  const CAP = () => [L('冬：東北季風從海上帶著水氣吹向臺灣', 'Winter: the north-east monsoon carries sea vapour to Taiwan'), L('迎風面：空氣被迫上升、膨脹降溫，成雲下雨', 'Windward: air is forced up, expands and cools: cloud and rain'), L('背風面：空氣下沉增溫，晴朗乾燥', 'Lee side: the air sinks and warms: dry and clear'), L('夏：西南季風，西部山區容易午後雷陣雨', 'Summer: the south-west monsoon brings storms to western mountains')];
  addEventListener('load', () => setTimeout(() => { build(); setTimeout(() => still('m', MAPV), 60); setTimeout(() => still('w', W1), 140); setTimeout(() => still('s', S1), 220); }, 2300));

  W5.register('wfRidge', {
    canvas: 'twCanvas', steps: [9, 10.5, 9.5, 11],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, E = (a, d) => ease((u - a) / d); build();
      /* 鏡頭 */
      let m = MAPV, im = null;
      if (n === 1) im = still('m', MAPV);
      else if (n === 2) { const a = E(0.2, 2), b = E(1.9, 1.3); if (u >= 3.2) { m = W1; im = still('w', W1); } else if (u <= 0.2) im = still('m', MAPV); else { m = camMix(MAPV, W1, a); m.d0 = lerp(-150, 0, b); if (u < 1.9) m.d0 = -400; } }
      else if (n === 3) { m = W1; im = still('w', W1); }
      else { const a = E(0.5, 1.9); m = camMix(W1, S1, a); im = a <= 0 ? still('w', W1) : a >= 1 ? still('s', S1) : null; }
      const su = n === 4 ? E(0.4, 1.8) : 0, H = hz(m), sec = n === 2 ? E(2.9, 0.7) : n > 2 ? 1 : 0;
      c.drawImage(skyImg(0), 0, H - 396, 960, 560); if (su > 0) { c.globalAlpha = su; c.drawImage(skyImg(1), 0, H - 396, 960, 560); c.globalAlpha = 1; }
      if (H > 396) { c.fillStyle = '#142e3a'; c.fillRect(0, 0, 960, H - 395); }
      const west = n === 3 ? E(3.2, 2.4) : n === 4 ? 1 - su : 0; if (west > 0) { c.globalAlpha = west * 0.85; c.drawImage(skyWest(), 0, H - 396, 960, 560); c.globalAlpha = 1; }   /* 背風面放晴 */
      const clear = n === 3 ? E(3.2, 2) : n === 4 ? 1 : 0;
      if (n > 1) sun(c, 236, 110, n === 4 ? su : 0.45 * clear, n === 2 ? 0.35 * sec : lerp(0.35, 1, clear), t);
      c.drawImage(im || render(m, 0.62, live), 0, 0, 960, 540);

      if (n === 1 || (n === 2 && u < 0.9)) mapScene(c, n === 1 ? 1 : 1 - E(0, 0.7), n === 1 ? u : 99, t);
      if (n === 1) cutLine(c, m, E(5.2, 0.5), E(5.2, 1.6), P1); else if (n === 2) cutLine(c, m, 1 - E(2.6, 0.6), 1, P1);

      /* ── 冬天剖面 ── */
      const wa = n === 2 ? sec : n === 3 ? 1 : n === 4 ? 1 - E(0, 0.9) : 0, W = 0;
      if (wa > 0) WF.withA(c, wa, () => {
        const pk = prof(W).pk, cl = n === 2 ? E(5.2, 2.8) : 1, rn = n === 2 ? E(6.6, 1.2) : 1;
        front(c, W, 1, t);
        /* 後方的北部也在下雨 */
        [[868, 300, 200, 56, 1], [716, 258, 200, 60, 2]].forEach(([x, y, w, h, sd]) => { if (x > 800) WF.rain(c, x - w * 0.36, x + w * 0.36, y - 6, y + 66, t, { n: 46, slant: -14, a: rn * 0.55, splash: false }); WF.cloud(c, x + 40 * (1 - cl), y, w * (0.4 + 0.6 * cl), h * (0.4 + 0.6 * cl), { kind: 'st', seed: sd, dark: 0.35 * rn, a: cl * 0.8, t }); });
        slopeRain(c, W, pk + 6, 830, 218, 210, -34, rn, t);
        flows(c, W, 1, n === 2 ? E(3, 3.4) : 1, t);
        [[pk + 262, 262, 150, 60, 1, 0.5], [pk + 170, 238, 190, 84, 0, 0.2], [pk + 66, 206, 186, 86, 2, 0]].forEach(([x, y, w, h, sd, d]) => { const k = clamp01(cl * 1.5 - d); WF.cloud(c, x + 24 * (1 - k), y + 10 * (1 - k), w * (0.35 + 0.65 * k), h * (0.35 + 0.65 * k), { seed: sd, dark: 0.55 * rn, a: k * 0.94, t }); });
      });
      /* 主角空氣團（冬） */
      const pk0 = prof(0).pk;
      if (n === 2 || n === 3 || (n === 4 && wa > 0)) {
        const x = n === 2 ? lerp(lerp(1010, 872, E(3, 1.4)), pk0 + 24, ease((u - 4.6) / 4.2)) : n === 3 ? lerp(pk0 + 24, 104, ease((u - 0.7) / 6.2)) : 104, q = hero(0, x), y = q.y + 3 * Math.sin(t * 1.6), a0 = n === 2 ? E(3, 0.6) : wa;
        /* 起點的樣子留作對照 */
        const gh = n === 3 ? E(6.6, 0.8) : n === 4 ? wa : 0, g0 = hero(0, 872); parcel(c, 872, g0.y, g0.r, { T: g0.T, vap: 1, wet: 0, t, a: gh });
        parcel(c, x, y, q.r, { T: q.T, vap: q.vap, wet: q.wet, t, a: a0 });
        const rs = n === 2 ? 1 : 1 - E(0.6, 0.6), ls = n === 3 ? E(1.7, 0.7) : n === 4 ? 1 : 0;
        const tx = x - q.r - 26, ty = y - 76; thermoAt(c, a0 * rs, tx, ty, q.T);
        if (n === 2) { const b = E(4.9, 0.5), d = E(6, 0.35), f = E(7.3, 0.35); tag(c, b * (1 - d), L('被迫上升', 'Forced up'), tx - 22, ty + 22, WF.WIND, 'right'); tag(c, E(6.4, 0.4) * (1 - f), L('膨脹、降溫', 'Expands, cools'), tx - 22, ty + 22, WF.COLD, 'right'); tag(c, E(7.7, 0.4), L('水氣凝結', 'Vapour condenses'), tx - 22, ty + 22, WF.WHITE, 'right'); }
        if (n === 3) tag(c, 1 - E(0.4, 0.5), L('水氣凝結', 'Vapour condenses'), tx - 22, ty + 22, WF.WHITE, 'right');
        const lx = x + q.r + 28, ly = y - 92; thermoAt(c, a0 * ls, lx, ly, q.T); tag(c, a0 * ls, L('下沉、增溫', 'Sinks, warms'), lx + 24, ly + 26, WF.WARM, 'left');
        tag(c, gh, L('水氣多', 'Moist'), 872, g0.y - g0.r - 20, VAP); tag(c, a0 * (n === 3 ? E(6.6, 0.8) : n === 4 ? 1 : 0), L('水氣少', 'Drier'), lx + 24, ly + 58, VAP, 'left');
      }

      /* ── 夏天剖面 ── */
      if (n === 4) {
        const a = E(2.2, 0.8), pk = prof(1).pk, cx = pk - 74, g1 = E(4, 1.2), g2 = E(5, 2.2), dk = E(6.2, 1.4), rn = E(6.8, 0.9), fl = [7.5, 8.7, 10.3].map((q, i) => { const d = u - q; return i === 2 && d > 0.2 ? 0.9 : d < 0 || d > 0.42 ? 0 : d < 0.08 ? 1 : d < 0.15 ? 0.35 : 1 - (d - 0.15) / 0.27; });
        front(c, 1, a, t);
        [-150, -90, -30].forEach((d, i) => { const x = pk + d - 40; WF.wavy(c, x, 402 - prof(1).g(x), 350 - prof(1).g(x), t * 0.7 + i, WF.HEAT, { a: E(2.7 + i * 0.15, 0.6) * (1 - E(6, 0.8)), lw: 4 }); });
        WF.withA(c, dk * 0.5, () => { c.translate(cx - 10, 330); c.scale(1, 0.55); const q = c.createRadialGradient(0, 0, 20, 0, 0, 170); q.addColorStop(0, 'rgba(13,32,40,0.9)'); q.addColorStop(1, 'rgba(13,32,40,0)'); c.fillStyle = q; c.fillRect(-170, -170, 340, 340); });
        slopeRain(c, 1, cx - 104, cx + 76, 232, 230, 16, rn, t);
        flows(c, 1, a, E(2.4, 2.8), t);
        fl.forEach((f, i) => { const x = cx + [-88, -30, -66][i]; bolt(c, x, 226, 404 - prof(1).g(x), 7 + i * 13, f); });
        if (g1 > 0) { WF.cloud(c, cx, 236, lerp(60, 200, g1), lerp(26, 84, g1), { seed: 1, dark: dk * 0.9, a: g1 * (1 - g2 * 0.4), t }); WF.cloud(c, cx, 240, lerp(130, 268, g2), lerp(70, 196, g2), { kind: 'cb', seed: 1, dark: dk * 0.55, a: g2, t }); WF.cloud(c, cx + 4, 188, lerp(80, 190, g2), lerp(40, 112, g2), { seed: 2, dark: dk * 0.45, a: g2 * 0.95, t }); WF.cloud(c, cx - 6, 242, lerp(120, 262, g2), lerp(40, 88, g2), { seed: 0, dark: dk, a: g2 * 0.95, t }); }
        const fs = Math.max(...fl); if (fs > 0) WF.withA(c, fs * 0.55, () => { const q = c.createRadialGradient(cx, 190, 10, cx, 190, 150); q.addColorStop(0, 'rgba(255,250,214,0.9)'); q.addColorStop(1, 'rgba(255,250,214,0)'); c.fillStyle = q; c.fillRect(cx - 150, 40, 300, 300); });
        const x = lerp(lerp(-60, 96, E(2.4, 1.2)), 868, ease((u - 3.7) / 5.6)), q = hero(1, x), y = q.y + 3 * Math.sin(t * 1.6); parcel(c, x, y, q.r, { T: q.T, vap: q.vap, wet: q.wet, t, a });
        const ls = E(7.4, 0.6); thermoAt(c, ls, x - q.r - 26, y - 88, q.T); tag(c, ls, L('下沉、變乾', 'Sinks, drier'), x - q.r - 48, y - 62, WF.WARM, 'right');
        WF.P(c, E(7.6, 0.6), L('午後雷陣雨', 'Thunderstorm'), cx - 126, 268, VAP, 24, 'right', 236);
      }

      /* ── 標籤 ── */
      if (sec > 0) {
        const o = n === 4 ? 1 - E(0, 0.6) : sec, z = n === 4 ? E(2.2, 0.6) : 0, a2 = n === 2 ? E(4.6, 0.6) : o, a3 = n === 2 ? sec : o;
        WF.P(c, a2, L('東北部（迎風面）', 'North-east (windward)'), 946, 462, VAP, 24, 'right', 300); WF.P(c, a3, n === 2 ? L('西部', 'West') : L('西部（背風面）', 'West (lee side)'), 14, 462, WF.WIND, 24, 'left', 300);
        WF.P(c, z, L('西南部（迎風面）', 'South-west (windward)'), 14, 462, VAP, 24, 'left', 300); WF.P(c, z, L('東部（背風面）', 'East (lee side)'), 946, 462, WF.WIND, 24, 'right', 300);
        WF.T(c, sec, L('中央山脈', 'Central Range'), lerp(pk0, prof(1).pk, n === 4 ? E(0.5, 1.9) : 0), 420, WF.WHITE, 24);
        WF.T(c, sec, L('示意圖，高度誇大', 'Not to scale'), 480, 462, WF.WHITE, 22);
        inset(c, sec, n === 4 ? E(0.5, 1.9) : 0, n === 4 && u > 1.4 ? 1 : 0, n === 4 ? (u < 1.4 ? 1 - E(0.3, 0.8) : E(1.6, 0.7)) : 1, t);
        WF.T(c, n === 4 ? E(2, 0.6) : 0, L('西南季風', 'SW monsoon'), 160, 48, WF.WIND, 24, 'left'); WF.T(c, n === 4 ? o : sec, L('東北季風', 'NE monsoon'), 160, 48, WF.WIND, 24, 'left');
      }
      dial(c, n === 4 ? lerp(1, 7, su) : 1, 1 - su);
      WF.caption(c, E([6.6, 7.6, 6.8, 8][n - 1], 0.6), CAP()[n - 1]);
    }
  });
})();
