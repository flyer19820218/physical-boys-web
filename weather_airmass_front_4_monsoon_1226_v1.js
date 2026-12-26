/* weather_airmass_front_4｜wfMonsoon：亞洲冬夏的氣壓與季風（由南往北斜看的立體地圖，大陸上方立著一柱空氣）。
   步 1 冬：大陸冷、空氣下沉→高氣壓；2 東北季風；3 夏：陸地變熱、空氣上升→低氣壓；4 西南季風。月份只往前走（1→7→隔年 1）。
   氣壓模型沿用舊版 moP／moWind（示意）：背景 1012 hPa＋高斯形高低壓；地面風＝氣壓推力往右偏 60°（北半球）。
     冬：蒙古高壓 104°E 47°N ＋22、阿留申低壓 158°E 50°N −18；夏：大陸低壓 112°E 44°N −12、海上高壓 130°E 8°N ＋10。
   地圖投影：lat＝LA＋LB／(y＋1085)，每經度寬 0.01142×(y＋1085) px。地形畫法與 season 那支相同（另一個視角，所以各算各的）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF || typeof MAPS === 'undefined') return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, HI = '#6fc3ff', LO = WF.WARM;

  /* ═══ 投影 ═══ */
  const YV = 1085, LB = 47 / (1 / 1235 - 1 / 1625), LA = 56 - LB / 1235, KX = 0.01142, CX = 480, CL = 127, TOP = 148;
  const XY = (lon, lat) => { const u = LB / (lat - LA); return [CX + (lon - CL) * KX * u, u - YV]; };
  /* 舊版地圖座標（600 px 寬）：氣壓模型的距離單位 */
  const S = 600 / 65, K = Math.cos(Math.PI / 6), mx = lon => 16 + (lon - 95) * S, my = lat => 4 + (55 - lat) * S / K;
  const M2S = (x, y) => XY(95 + (x - 16) / S, 55 - (y - 4) * K / S);

  /* ═══ 氣壓與風 ═══ */
  const CEN = [[[104, 47, 22, 130], [158, 50, -18, 110]], [[112, 44, -12, 230], [130, 8, 10, 170]]].map(q => q.map(([a, b, h, s]) => ({ x: mx(a), y: my(b), h, s })));
  const dP = (w, x, y) => CEN[w].reduce((p, o) => p + o.h * Math.exp(-((x - o.x) ** 2 + (y - o.y) ** 2) / (2 * o.s * o.s)), 0);
  function wind(w, x, y) {
    const gx = (dP(w, x + 2, y) - dP(w, x - 2, y)) / 4, gy = (dP(w, x, y + 2) - dP(w, x, y - 2)) / 4, g = Math.hypot(gx, gy) || 1e-9, fx = -gx / g, fy = -gy / g, a = Math.PI / 3;
    return [fx * Math.cos(a) - fy * Math.sin(a), fx * Math.sin(a) + fy * Math.cos(a), g * 100];
  }
  /* 從一點沿風走 n 小步（d＜0＝逆風往回找來源），回傳模型座標 */
  function trace(w, x, y, d, n, stop) { const p = [[x, y]]; for (let i = 0; i < n; i++) { const q = wind(w, x, y), r = wind(w, x + q[0] * d / 2, y + q[1] * d / 2); x += r[0] * d; y += r[1] * d; if (stop && stop(x, y)) break; p.push([x, y]); } return p; }
  const scr = p => p.map(q => M2S(q[0], q[1])), TWM = [mx(121), my(23.7)];
  /* 主要流線：冬由高壓四周流出、夏由海上流進低壓 */
  const LINES = [0, 1].map(w => {
    const o = CEN[w][0], out = [], far = (x, y) => Math.hypot(x - o.x, y - o.y) < 34;
    if (!w) [[-20, 70, 60], [25, 62, 66], [70, 58, 60], [115, 56, 44], [-75, 118, 74]].forEach(([a, d, n]) => { const r = a * Math.PI / 180; out.push(scr(trace(0, o.x + d * Math.cos(r), o.y + d * Math.sin(r), 7, n))); });
    else [[100, 9], [126, 14], [137, 17], [146, 27], [134, 43], [97, 27]].forEach(([a, b]) => out.push(scr(trace(1, mx(a), my(b), 7, 74, far))));
    return out;
  });
  /* 經過臺灣的那一條：逆風找來源，再往下游接一段 */
  const MAIN = [0, 1].map(w => { const back = trace(w, TWM[0], TWM[1], -6, w ? 44 : 80, (x, y) => Math.hypot(x - CEN[w][0].x, y - CEN[w][0].y) < 44 || y > my(9.5)).reverse(), fwd = trace(w, TWM[0], TWM[1], 6, w ? 130 : 18, (x, y) => Math.hypot(x - CEN[w][0].x, y - CEN[w][0].y) < 34).slice(1); return { up: scr(back), all: scr(back.concat(fwd)) }; });
  /* 滿圖的細風絲：每條一小段軌跡，長度與風速有關 */
  const LETS = [0, 1].map(w => { const out = []; for (let i = 0; i < 210; i++) { const x = mx(92 + hash(i + 3 + w * 500) * 70), y = my(8 + hash(i + 303 + w * 500) * 47); out.push(scr(trace(w, x, y, 3 + Math.min(4, wind(w, x, y)[2] * 0.28), 14))); } return out; });

  /* ═══ 等壓線：高低壓長大時每格重算，到位後用快取 ═══ */
  const LV = [992, 996, 1000, 1004, 1008, 1016, 1020, 1024, 1028, 1032], ST = 12, GX0 = mx(91), GY0 = my(56.5), NX = Math.ceil((mx(163) - GX0) / ST), NY = Math.ceil((my(8) - GY0) / ST);
  const GP = [0, 1].map(w => { const v = new Float32Array((NX + 1) * (NY + 1)); for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v[j * (NX + 1) + i] = dP(w, GX0 + i * ST, GY0 + j * ST); return v; });
  const SP = (() => { const v = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(M2S(GX0 + i * ST, GY0 + j * ST)); return v; })();
  const isoFull = [null, null];
  function iso(w, a) {
    if (a > 0.999 && isoFull[w]) return isoFull[w];
    const P = new Path2D(), V = GP[w], n = NX + 1, q = [0, 0, 0, 0], pt = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * n + i; q[0] = k; q[1] = k + 1; q[2] = k + 1 + n; q[3] = k + n;
      const v = q.map(z => 1012 + V[z] * a), lo = Math.min(v[0], v[1], v[2], v[3]), hi = Math.max(v[0], v[1], v[2], v[3]);
      for (const lv of LV) { if (lv <= lo || lv > hi) continue; pt.length = 0; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((v[e] < lv) !== (v[f] < lv)) { const u = (lv - v[e]) / (v[f] - v[e]), A = SP[q[e]], B = SP[q[f]]; pt.push(lerp(A[0], B[0], u), lerp(A[1], B[1], u)); } } if (pt.length >= 4) { P.moveTo(pt[0], pt[1]); P.lineTo(pt[2], pt[3]); } }
    }
    if (a > 0.999) isoFull[w] = P; return P;
  }
  /* 從中心往某方向找某條等壓線的位置（標數字用） */
  function isoAt(w, lv, deg) { const o = CEN[w][0], r = deg * Math.PI / 180, s = Math.sign(o.h); for (let d = 10; d < 420; d += 3) { const x = o.x + d * Math.cos(r), y = o.y + d * Math.sin(r); if ((1012 + dP(w, x, y) - lv) * s < 0) return M2S(x, y); } return null; }
  const TAGS = [[[1020, 58], [1016, 58]], [[1004, 20], [1008, 20]]].map((q, w) => q.map(([lv, d]) => [lv, isoAt(w, lv, d)]).filter(z => z[1]));

  /* ═══ 立體地形（只算一次，冬、夏兩張）═══ */
  const MT = [ /* 經度, 緯度, 半徑（經, 緯）, 高度：同 season 那支 */
    [96, 33, 8, 6, 1], [101, 27, 4.5, 5, 0.75], [108, 33.6, 4, 1.2, 0.55], [111, 25.3, 5, 1.3, 0.35], [113.5, 38, 1.5, 3.5, 0.45], [120.5, 48, 2.2, 5, 0.5], [98, 48, 6, 3, 0.7], [108, 50, 6, 3, 0.45], [128, 42.2, 3, 2, 0.5], [128.8, 37.3, 0.9, 2.2, 0.42],
    [137.9, 36, 1.9, 1.5, 0.75], [133, 34.8, 2.6, 0.7, 0.35], [140.6, 39.5, 0.9, 2.4, 0.45], [121.1, 23.5, 0.42, 1.1, 0.75], [105, 18, 2, 5, 0.4], [121.2, 16.6, 0.9, 2, 0.5], [125, 8, 1.2, 1.5, 0.4], [130, 54, 9, 3, 0.5], [117.5, 27, 1.7, 2, 0.38], [142.8, 43.4, 1.2, 1.2, 0.5], [136, 47, 2.2, 4, 0.4], [159, 55, 2, 4, 0.6]];
  const NT = new Float32Array(4096); for (let i = 0; i < 4096; i++) NT[i] = hash(i + 0.5);
  const nat = (i, j) => NT[((i & 63) << 6) | (j & 63)];
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (nat(i, j) * (1 - u) + nat(i + 1, j) * u) * (1 - v) + (nat(i, j + 1) * (1 - u) + nat(i + 1, j + 1) * u) * v; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  let ground = null;
  function terrain() {
    if (ground) return ground;
    const W = 960, H = 540, m = MAPS.ea, mk = () => { const v = document.createElement('canvas'); v.width = W; v.height = H; return v; }, cv = mk(), cw = mk(), g = cv.getContext('2d', { willReadFrequently: true });
    /* 海岸線資料只到 95～160°E、5～55°N；貼著資料邊界的點往外推，讓陸地鋪滿畫面 */
    const P = ([x, y]) => XY(m.LON0 + (x <= -7 ? -120 : x >= m.W + 7 ? m.W + 120 : x) / S, m.LAT1 - (y <= -7 ? -80 : y) * m.K / S);
    g.fillStyle = '#ffffff'; m.rings.forEach(r => { g.beginPath(); r.split(' ').forEach((q, i) => { const p = P(q.split(',').map(Number)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); });
    const src = g.getImageData(0, 0, W, H).data, land = new Float32Array(W * H), h = new Float32Array(W * H);
    for (let i = 0; i < land.length; i++) land[i] = src[i * 4 + 3] / 255;
    const blur = (a, r) => { const b = new Float32Array(W * H), d = new Float32Array(W * H), n = 2 * r + 1, cx = v => Math.max(0, Math.min(W - 1, v)), cy = v => Math.max(0, Math.min(H - 1, v)); for (let y = 0; y < H; y++) { let q = 0; for (let k = -r; k <= r; k++) q += a[y * W + cx(k)]; for (let x = 0; x < W; x++) { b[y * W + x] = q / n; q += a[y * W + cx(x + r + 1)] - a[y * W + cx(x - r)]; } } for (let x = 0; x < W; x++) { let q = 0; for (let k = -r; k <= r; k++) q += b[cy(k) * W + x]; for (let y = 0; y < H; y++) { d[y * W + x] = q / n; q += b[cy(y + r + 1) * W + x] - b[cy(y - r) * W + x]; } } return d; };
    const near = blur(blur(land, 5), 5), shelf = blur(blur(land, 26), 20), inl = blur(land, 2), Y0 = TOP - 8;
    for (let y = Y0; y < H; y++) { const u = y + YV, lat = LA + LB / u; for (let x = 0; x < W; x++) {
      const k = y * W + x; if (land[k] < 0.3) continue; const lon = CL + (x - CX) / (KX * u); let e = 0;
      for (let q = 0; q < MT.length; q++) { const o = MT[q], dx = (lon - o[0]) / o[2], dy = (lat - o[1]) / o[3], d = dx * dx + dy * dy; if (d < 5) e = Math.max(e, o[4] * Math.exp(-d)); }
      const b = noise(lon * 2.2, lat * 2.4 + 11), f = noise(lon * 5 + 3, lat * 5.4); h[k] = inl[k] * (0.03 + 0.1 * noise(lon * 1.1 + 7, lat * 1.3) + e * (0.35 + 0.5 * (1 - Math.abs(2 * b - 1)) + 0.3 * (1 - Math.abs(2 * f - 1))));
    } }
    const g2 = cw.getContext('2d'), o1 = g.createImageData(W, H), o2 = g2.createImageData(W, H), D = o1.data, E = o2.data, top = new Int16Array(W).fill(H);
    for (let y = H - 1; y >= Y0; y--) { const u = y + YV, lat = LA + LB / u; for (let x = 0; x < W; x++) {
      const k = y * W + x, ld = land[k], lon = CL + (x - CX) / (KX * u), hh = h[k]; let c, d;
      const wv = noise(x * 0.055 + y * 0.02, y * 0.26) + noise(x * 0.14 + 9, y * 0.6) * 0.6, sw = noise(lon * 0.35, lat * 0.4);
      c = mix([13, 62, 88], [38, 126, 150], clamp01(shelf[k] * 1.5)); c = mix(c, [102, 190, 196], clamp01(near[k] * 1.5) * 0.55); const w = (wv - 0.8) * 26 + (sw - 0.5) * 22; c = [c[0] + w * 0.7, c[1] + w, c[2] + w];
      if (ld <= 0.02 && (land[k - 3 * W] > 0.5 || land[k - 2 * W] > 0.5)) c = [c[0] * 0.62, c[1] * 0.66, c[2] * 0.7];
      d = [c[0] * 0.86, c[1] * 0.9, c[2] * 0.95];
      if (ld > 0.02) {
        const e2 = x > 1 && x < W - 2 && y < H - 2 ? (h[k + 1] - h[k - 1]) + (h[k + W] - h[k - W]) * 0.8 : 0, dry = clamp01((lat - 33) / 10) * clamp01((124 - lon) / 12), nn = noise(lon * 3, lat * 3.4), lit = Math.max(0.42, Math.min(1.55, 1 + e2 * 3.6)), rim = clamp01(1 - (inl[k] - 0.4) * 2.4) * 0.28;
        let q = mix([92, 140, 78], [178, 160, 104], dry); q = mix(q, [70, 114, 66], nn * 0.55 * (1 - dry * 0.6)); q = mix(q, [146, 122, 88], clamp01((hh - 0.22) * 2.2));
        /* 冬：草木枯黃，約 36°N 以北漸漸覆雪；夏：只有高山留雪 */
        let z = mix(q, [142, 136, 96], clamp01((lat - 24) / 10) * 0.55); z = mix(z, [226, 238, 244], clamp01((lat - 36 + (nn - 0.5) * 7 + hh * 8) / 6) * 0.9); z = mix(z, [112, 140, 146], clamp01((lat - 46) / 6) * clamp01((noise(lon * 4, lat * 7) - 0.5) * 3) * 0.5);
        q = mix(q, [240, 244, 242], clamp01((hh - 0.66) * 3.4)); z = mix(z, [244, 248, 250], clamp01((hh - 0.45) * 3));
        const li = v => mix(v.map(s => s * lit), [236, 226, 184], rim); c = mix(c, li(q), Math.min(1, ld)); d = mix(d, li(z), Math.min(1, ld));
      }
      const yy = Math.round(y - hh * 22); for (let r = Math.min(top[x] - 1, y); r >= Math.max(0, yy); r--) { const o = (r * W + x) * 4; for (let i = 0; i < 3; i++) { D[o + i] = c[i]; E[o + i] = d[i]; } D[o + 3] = E[o + 3] = 255; }
      if (yy < top[x]) top[x] = yy;
    } }
    g.putImageData(o1, 0, 0); g2.putImageData(o2, 0, 0);
    /* 遠方融進地平線的薄霧 */
    [[g, '255,226,184'], [g2, '196,222,232']].forEach(([q, k]) => { q.globalCompositeOperation = 'source-atop'; const z = q.createLinearGradient(0, TOP - 14, 0, TOP + 66); z.addColorStop(0, 'rgba(' + k + ',0.92)'); z.addColorStop(0.35, 'rgba(' + k + ',0.45)'); z.addColorStop(1, 'rgba(' + k + ',0)'); q.fillStyle = z; q.fillRect(0, 100, W, 140); });
    ground = { s: cv, w: cw, sea: [] }; for (let i = 0; i < 1200 && ground.sea.length < 110; i++) { const x = Math.floor(hash(i + 5) * 950), y = Math.floor(TOP + 40 + hash(i + 905) * 345); if (near[y * W + x] < 0.02) ground.sea.push([x, y]); }
    return ground;
  }
  addEventListener('load', () => setTimeout(terrain, 1500));

  /* ═══ 天空、太陽 ═══ */
  const skyImg = w => WF.cache('moSky' + w, 960, 200, g => {
    const q = g.createLinearGradient(0, 0, 0, 170); (w ? [[0, '#123a52'], [0.5, '#3a86a8'], [0.85, '#c3d3b8'], [1, '#ffe2b8']] : [[0, '#0f252f'], [0.5, '#33606f'], [0.88, '#9fc0ca'], [1, '#c8dfe7']]).forEach(z => q.addColorStop(z[0], z[1])); g.fillStyle = q; g.fillRect(0, 0, 960, 200);
    for (let i = 0; i < 18; i++) { const x = hash(i + 3 + w * 40) * 960, y = 70 + hash(i + 40) * 80, r = 90 + 130 * hash(i + 70); g.save(); g.translate(x, y); g.scale(1, 0.05 + 0.03 * hash(i)); const z = g.createRadialGradient(0, 0, 0, 0, 0, r); z.addColorStop(0, 'rgba(255,255,250,0.22)'); z.addColorStop(1, 'rgba(255,255,250,0)'); g.fillStyle = z; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  });
  const glow = (key, st) => WF.cache('moG' + key, 200, 200, g => { const q = g.createRadialGradient(100, 100, 0, 100, 100, 100); st.forEach(z => q.addColorStop(z[0], z[1])); g.fillStyle = q; g.fillRect(0, 0, 200, 200); });
  const SX = 700;
  function sun(c, su, t) {
    const y = lerp(104, 82, su), r = lerp(52, 88, su) + 2 * su * Math.sin(t * 2);
    if (su > 0.02) { c.save(); c.translate(SX, y); c.rotate(t * 0.1); c.strokeStyle = 'rgba(255,240,170,' + 0.5 * su + ')'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < 12; q++) { const e = q * TAU / 12, b = 42 + 7 * (q % 2) + 3 * Math.sin(t * 3 + q); c.moveTo(Math.cos(e) * 31, Math.sin(e) * 31); c.lineTo(Math.cos(e) * b, Math.sin(e) * b); } c.stroke(); c.restore(); }
    c.globalAlpha = lerp(0.62, 1, su); c.drawImage(glow('sun', [[0, '#fffdf0'], [0.2, '#fff3b8'], [0.27, 'rgba(255,226,120,0.6)'], [0.6, 'rgba(255,214,110,0.18)'], [1, 'rgba(255,214,110,0)']]), SX - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  }

  /* ═══ 大陸上方的一柱空氣 ═══ */
  const RGB = [[96, 206, 250], [255, 128, 104]];
  const puff = k => WF.cache('moPuff' + k, 80, 80, g => {
    const m = RGB[k], hi = m.map(v => Math.round(lerp(v, 255, 0.65))), lo = m.map(v => Math.round(v * 0.6));
    [[40, 40, 40, m, 0.66], [46, 54, 26, lo, 0.38], [32, 27, 22, hi, 0.85]].forEach(([x, y, r, col, a]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, WF.css(col, a)); q.addColorStop(0.55, WF.css(col, a * 0.55)); q.addColorStop(1, WF.css(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 80, 80); });
  });
  const BASE = CEN.map(q => M2S(q[0].x, q[0].y)), TY = 62;
  /* f＝0 柱頂 → 1 地面的外形：冬在地面散開，夏在地面聚攏、柱頂散開 */
  function shape(k, f, r, e) {
    const [bx, by] = BASE[k], sp = k ? 1 + 0.9 * Math.pow(1 - f, 5) + 0.35 * Math.pow(f, 6) : 0.92 + 0.95 * Math.pow(f, 5), R = 74 * r * sp;
    return [bx + R * Math.cos(e), lerp(TY, by, f) + R * 0.36 * Math.sin(e)];
  }
  function column(c, k, a, t, front) {
    if (a <= 0.01) return; const im = puff(k), N = 78, old = c.globalAlpha;
    if (!front) WF.withA(c, a, () => { const g = c.createLinearGradient(0, TY - 20, 0, BASE[k][1] + 10); g.addColorStop(0, WF.css(RGB[k], 0)); g.addColorStop(0.12, WF.css(RGB[k], 0.03)); g.addColorStop(0.45, WF.css(RGB[k], 0.28)); g.addColorStop(0.78, WF.css(RGB[k], 0.32)); g.addColorStop(1, WF.css(RGB[k], 0.08)); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 16; i++) { const p = shape(k, i / 16, 1, Math.PI); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = 8; i >= 0; i--) { const p = shape(k, 1, 1, Math.PI * i / 8); c.lineTo(p[0], p[1]); } for (let i = 16; i >= 0; i--) { const p = shape(k, i / 16, 1, 0); c.lineTo(p[0], p[1]); } for (let i = 0; i <= 8; i++) { const p = shape(k, 0, 1, -Math.PI * i / 8); c.lineTo(p[0], p[1]); } c.closePath(); c.fill(); });
    for (let i = 0; i < N; i++) {
      const e = hash(i + 11) * TAU, fr = Math.sin(e) > 0; if (fr !== front) continue;
      const q = (hash(i + 71) + t * 0.13) % 1, f = k ? 1 - q : q, r = 0.35 + 0.65 * Math.sqrt(hash(i + 31)), p = shape(k, f, r, e), z = (30 + 20 * hash(i + 91)) * (k ? 1.15 - 0.35 * f : 0.85 + 0.3 * f), v = Math.min(1, q * 7, (1 - q) * 5);
      c.globalAlpha = old * a * v * (fr ? 0.72 : 0.5); c.drawImage(im, p[0] - z / 2, p[1] - z * 0.42, z, z * 0.84);
    }
    c.globalAlpha = old;
  }
  function colArrows(c, k, a, t, grow) {
    [[0.72, Math.PI * 0.98], [0.5, Math.PI * 0.55], [0.72, 0.06]].forEach(([r, e], i) => { const p = []; for (let j = 0; j <= 18; j++) p.push(shape(k, lerp(0.05, k ? 0.93 : 1, j / 18), r, e)); if (k) p.reverse(); WF.stream(c, p, t + i * 0.7, { col: k ? '#fff0dc' : '#eafaff', lw: 5, n: 1, speed: 62, base: 0.35, a, head: 15, grow }); });
  }

  /* ═══ 風 ═══ */
  function windlets(c, w, a, t) {
    if (a <= 0.01) return; c.strokeStyle = WF.WIND; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 2; const old = c.globalAlpha, B = [[], [], []];
    LETS[w].forEach((p, i) => { const f = (t * 0.42 + hash(i + 7)) % 1, v = Math.min(1, f * 5, (1 - f) * 4); B[v > 0.8 ? 2 : v > 0.4 ? 1 : 0].push([p, f]); });
    B.forEach((q, j) => { c.globalAlpha = old * a * [0.2, 0.45, 0.72][j]; c.beginPath(); q.forEach(([p, f]) => { const n = p.length - 1, h = f * n, s = Math.max(0, h - 4.2), at = v => { const m = Math.min(n - 1, Math.floor(v)), u = v - m; return [lerp(p[m][0], p[m + 1][0], u), lerp(p[m][1], p[m + 1][1], u)]; }, A = at(s), Z = at(h); c.moveTo(A[0], A[1]); for (let m = Math.ceil(s + 0.01); m < h; m++) c.lineTo(p[m][0], p[m][1]); c.lineTo(Z[0], Z[1]); }); c.stroke(); });
    c.globalAlpha = old;
  }
  /* 帶箭頭的流線只在已長出來的部分出現；主線（經過臺灣）加粗加底色 */
  function flows(c, w, a, g, gm, t) {
    LINES[w].forEach((p, i) => {
      const n = Math.round(p.length * g); if (n > 2) { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = W5.rgba(w ? '#7a2c22' : '#12587c', 0.42 * a); c.lineWidth = 8; c.beginPath(); for (let j = 0; j < n; j++) j ? c.lineTo(p[j][0], p[j][1]) : c.moveTo(p[j][0], p[j][1]); c.stroke(); }
      WF.stream(c, p, t + i * 1.7, { col: w ? '#ffe3dc' : '#dcf6ff', lw: 3.8, n: 2, speed: 62, base: 0.4, a, head: 14, grow: g });
    });
    if (gm <= 0.01) return; const p = MAIN[w].all, n = Math.max(2, Math.round(p.length * gm));
    WF.withA(c, a, () => { c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < n; i++) i ? c.lineTo(p[i][0], p[i][1]) : c.moveTo(p[i][0], p[i][1]); c.strokeStyle = 'rgba(13,32,26,0.4)'; c.lineWidth = 15; c.stroke(); c.strokeStyle = W5.rgba(w ? WF.WARM : WF.COLD, 0.75); c.lineWidth = 9; c.stroke(); });
    WF.stream(c, p, t, { col: WF.WIND, lw: 5, n: 3, speed: 84, base: 0.3, a, head: 17, grow: gm });
  }

  /* ═══ 臺灣放大圈（正上方看，上方是北）═══ */
  const IX = 838, IY = 336, IR = 92;
  const twImg = () => WF.cache('moTw', IR * 2, IR * 2, g => {
    const m = MAPS.tw, s = m.W / (m.LON1 - m.LON0), k = (IR * 2 - 34) / (3.75 * s / m.K), P = (lon, lat) => [IR + (lon - 120.95) * s * k, IR + (23.62 - lat) * s / m.K * k];
    g.beginPath(); g.arc(IR, IR, IR, 0, TAU); g.clip(); const q = g.createRadialGradient(IR, IR, 10, IR, IR, IR); q.addColorStop(0, '#4aa3b4'); q.addColorStop(0.6, '#23748f'); q.addColorStop(1, '#124d69'); g.fillStyle = q; g.fillRect(0, 0, IR * 2, IR * 2);
    g.lineCap = 'round'; g.lineWidth = 1.3; for (let i = 0; i < 90; i++) { const x = hash(i + 5) * IR * 2, y = hash(i + 95) * IR * 2; g.strokeStyle = 'rgba(214,244,250,' + 0.3 * hash(i + 9) + ')'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 3, x + 11, y); g.stroke(); }
    const path = (dx, dy) => { g.beginPath(); m.rings.forEach(r => { const p = r.split(' ').map(z => z.split(',').map(Number)); if (p.some(z => z[0] < 0)) return; p.forEach((z, i) => { const v = P(m.LON0 + z[0] / s, m.LAT1 - z[1] * m.K / s); i ? g.lineTo(v[0] + dx, v[1] + dy) : g.moveTo(v[0] + dx, v[1] + dy); }); g.closePath(); }); };
    path(3, 4); g.fillStyle = 'rgba(11,38,48,0.55)'; g.fill(); path(0, 0); g.fillStyle = '#8fb866'; g.fill(); g.save(); g.clip();
    /* 中央山脈：一段段的山頭，西北受光、東南背光 */
    for (let i = 0; i < 46; i++) { const f = i / 45, lat = lerp(24.75, 22.35, f), lon = lerp(121.62, 120.78, f) - 0.16 * Math.sin(f * Math.PI), h = Math.sin(clamp01(f * 1.05) * Math.PI * 0.94 + 0.12), p = P(lon + (hash(i + 3) - 0.5) * 0.34, lat), r = 5 + 7 * h; [[2.5, 2.5, '#3f6a45', 0.55], [-1.5, -1.5, '#d8cf9a', 0.4], [0, 0, '#7c8a58', 0.45]].forEach(([dx, dy, col, al]) => { const z = g.createRadialGradient(p[0] + dx, p[1] + dy, 0, p[0] + dx, p[1] + dy, r); z.addColorStop(0, W5.rgba(col, al)); z.addColorStop(1, W5.rgba(col, 0)); g.fillStyle = z; g.beginPath(); g.arc(p[0] + dx, p[1] + dy, r, 0, TAU); g.fill(); }); }
    g.restore(); path(0, 0); g.strokeStyle = 'rgba(248,240,206,0.85)'; g.lineWidth = 1.6; g.stroke();
  });
  const TWV = [0, 1].map(w => wind(w, TWM[0], TWM[1]));
  function lens(c, w, a, t) {
    if (a <= 0.01) return; const [tx, ty] = XY(121, 23.7);
    WF.withA(c, a, () => { const g = c.createLinearGradient(tx, 0, IX, 0); g.addColorStop(0, 'rgba(255,244,200,0.34)'); g.addColorStop(1, 'rgba(255,244,200,0.08)'); c.fillStyle = g; c.beginPath(); c.moveTo(tx + 9, ty - 21); c.arc(tx, ty, 23, -1.17, 1.17); c.lineTo(IX - 20, IY + IR - 2); c.lineTo(IX - 20, IY - IR + 2); c.closePath(); c.fill(); });
    WF.pop(c, a, IX, IY, () => {
      c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.arc(IX + 3, IY + 6, IR + 2, 0, TAU); c.fill(); c.drawImage(twImg(), IX - IR, IY - IR, IR * 2, IR * 2);
      c.save(); c.beginPath(); c.arc(IX, IY, IR, 0, TAU); c.clip(); const [ux, uy] = TWV[w];
      [-60, -30, 0, 30, 60].forEach((o, i) => { const p = []; for (let d = -104; d <= 104; d += 8) p.push([IX + ux * d - uy * o, IY + uy * d + ux * o + 3 * Math.sin(d * 0.05 + i)]); WF.stream(c, p, t + i * 0.8, { col: WF.WIND, lw: i === 2 ? 5.5 : 4, n: 2, speed: 96, base: 0.28 }); }); c.restore();
      c.lineWidth = 7; c.strokeStyle = 'rgba(13,32,26,0.7)'; c.beginPath(); c.arc(IX, IY, IR, 0, TAU); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = WF.WIND; c.stroke();
    });
    WF.P(c, a, w ? L('西南季風', 'South-west monsoon') : L('東北季風', 'North-east monsoon'), L(IX, 826), 456, WF.WIND, L(28, 22), 'center', 256);
  }

  /* ═══ 月份盤（只往前走） ═══ */
  function dial(c, mon, wk) {
    c.fillStyle = 'rgba(13,32,26,0.86)'; W5.rr(c, 776, 36, 172, 76, 16); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.stroke();
    const X = 815, Y = 74, A = m => (m - 1) * TAU / 12 - Math.PI / 2;
    [[12, 15, WF.COLD], [3, 6, '#8fd16a'], [6, 9, WF.WARM], [9, 12, '#ffb45e']].forEach(([a, b, col]) => { c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.arc(X, Y, 25, A(a - 0.45), A(b - 0.55)); c.stroke(); });
    c.save(); c.translate(X, Y); c.rotate(A(mon)); c.fillStyle = WF.WHITE; c.beginPath(); c.moveTo(30, 0); c.lineTo(-6, -5); c.lineTo(-6, 5); c.closePath(); c.fill(); c.restore(); W5.ball(c, X, Y, 6, WF.WIND);
    [[wk * 2 - 1, L('冬', 'Winter'), L('1 月', 'Jan')], [1 - wk * 2, L('夏', 'Summer'), L('7 月', 'Jul')]].forEach(([a, n, m]) => { WF.T(c, a, n, 849, 60, WF.WIND, L(30, 23), 'left', 94); WF.T(c, a, m, 849, 92, WF.WHITE, 22, 'left', 90); });
  }
  /* 天氣圖上的 H／L：從地面往上長的大字 */
  function sign(c, k, a, t) {
    if (a <= 0.01) return; const [x, y] = BASE[k], b = 1 + 0.03 * Math.sin(t * 2.4), str = k ? 'L' : 'H';
    WF.withA(c, a, () => { c.translate(x, y); const z = (0.4 + 0.6 * a) * b; c.scale(z, z); c.font = W5.font(66, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = 'rgba(13,32,26,0.92)'; c.strokeText(str, 0, 3); c.lineWidth = 5; c.strokeStyle = WF.WHITE; c.strokeText(str, 0, 0); c.fillStyle = k ? '#e8433f' : '#2f8fe0'; c.fillText(str, 0, 0); });
    WF.P(c, a, k ? L('低氣壓', 'Low pressure') : L('高氣壓', 'High pressure'), x, y + 56, k ? LO : HI, 24);
  }

  const CAP = () => [L('大陸冷、空氣下沉，形成高氣壓', 'Cold land, sinking air: a high forms'), L('冷空氣順時鐘流出，到臺灣變成東北風', 'Cold air flows out clockwise and reaches Taiwan as a north-east wind'), L('陸地很快變熱、空氣上升，形成低氣壓', 'The land heats up fast and air rises: a low forms'), L('南方海洋的風逆時鐘吹向低壓，到臺灣變成西南風', 'Winds from southern seas turn anticlockwise into the low: south-west at Taiwan')];

  W5.register('wfMonsoon', {
    canvas: 'moCanvas', steps: [9, 9, 9, 9],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, G = terrain(), E = (a, d) => ease((u - a) / d);
      /* 季節 wk：1 冬、0 夏；各現象的強度 [冬, 夏] */
      const mv = E(0.3, 2.6), wk = n === 1 ? mv : n === 2 ? 1 : n === 3 ? 1 - mv : 0, mon = n === 1 ? lerp(-5, 1, mv) : n === 2 ? 1 : n === 3 ? lerp(1, 7, mv) : 7;
      const out = 1 - E(0, 1.1), one = [n === 1 ? 1 : 0, n === 3 ? 1 : 0], two = [n === 2 ? 1 : 0, n === 4 ? 1 : 0], old = [n === 3 ? out : 0, n === 1 ? out : 0];
      const pick = (w, a, b) => one[w] ? a : two[w] ? b : old[w];
      const col = w => pick(w, E(2.2, 1.3), 1 - 0.5 * E(0.2, 1.4)) * (old[w] ? 0.5 : 1), P = w => pick(w, E(4.2, 2.4), 1), H = w => pick(w, E(5.2, 0.7), 1), WD = w => pick(w, 0, E(0.4, 1));
      c.drawImage(skyImg(1), 0, 0, 960, 200); if (wk > 0) { c.globalAlpha = wk; c.drawImage(skyImg(0), 0, 0, 960, 200); c.globalAlpha = 1; }
      sun(c, 1 - wk, t);
      c.drawImage(G.s, 0, 0); if (wk > 0) { c.globalAlpha = wk; c.drawImage(G.w, 0, 0); c.globalAlpha = 1; }
      c.lineCap = 'round'; c.strokeStyle = '#e8fbff'; c.lineWidth = 1.6; G.sea.forEach(([x, y], q) => { const b = Math.sin(t * (1 + hash(q)) + q * 2.4); if (b < 0.15) return; const z = 6 + 9 * hash(q + 4); c.globalAlpha = b * 0.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + z / 2, y - 3, x + z, y); c.stroke(); }); c.globalAlpha = 1;
      /* 地面冷、熱：冬天泛藍，夏天被曬得發燙 */
      const hot = (1 - wk) * (n === 3 ? E(1.4, 1.8) : 1), cold = wk * (n === 1 ? E(1, 1.6) : 1);
      [[0, cold, [[0, 'rgba(96,200,255,0.62)'], [0.6, 'rgba(96,200,255,0.26)'], [1, 'rgba(96,200,255,0)']]], [1, hot, [[0, 'rgba(255,120,60,0.72)'], [0.55, 'rgba(255,150,70,0.34)'], [1, 'rgba(255,160,80,0)']]]].forEach(([k, a, st]) => WF.withA(c, a, () => { c.beginPath(); c.rect(0, TOP - 4, 960, 400); c.clip(); c.drawImage(glow('land' + k, st), BASE[k][0] - 230, BASE[k][1] - 78, 460, 156); }));
      if (n === 3) WF.withA(c, E(1.2, 0.9) * (1 - E(6.2, 1.2)) * 0.8, () => { const [x, y] = BASE[1], g = c.createLinearGradient(SX, 80, x, y); g.addColorStop(0, 'rgba(255,236,160,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0.12)'); c.fillStyle = g; for (let i = 0; i < 4; i++) { const e = x - 120 + i * 72; c.beginPath(); c.moveTo(SX - 22, 88 + i * 3); c.lineTo(e, y - 12 + i * 8); c.lineTo(e + 42, y + 2 + i * 8); c.closePath(); c.fill(); } });
      /* 等壓線 */
      [0, 1].forEach(w => { const a = P(w); if (a <= 0.02) return; c.save(); c.beginPath(); c.rect(0, TOP, 960, 392); c.clip(); const q = iso(w, old[w] ? 1 : a), k = old[w] ? a : Math.min(1, a * 4);  /* 上一季的等壓線原地淡出，不縮回去 */ c.strokeStyle = 'rgba(13,32,26,' + 0.35 * k + ')'; c.lineWidth = 4.5; c.stroke(q); c.strokeStyle = 'rgba(246,243,234,' + 0.85 * k + ')'; c.lineWidth = 2; c.stroke(q); c.restore(); });
      [0, 1].forEach(w => { const a = WD(w); if (a <= 0.01) return; c.save(); c.beginPath(); c.rect(0, TOP + 2, 960, 392); c.clip(); windlets(c, w, a, t); flows(c, w, a, two[w] ? E(0.4, 3.4) : 1, two[w] ? clamp01((u - 1.4) / 3.8) : 1, t); c.restore(); });
      /* 空氣柱 */
      [0, 1].forEach(w => { const a = col(w); if (a <= 0.01) return; column(c, w, a, t, false); column(c, w, a, t, true); colArrows(c, w, Math.min(1, a * (two[w] ? 1.2 : 1)), t, one[w] ? E(2.6, 1.6) : 1); });
      if (n > 2) [-58, -20, 22, 60].forEach((d, i) => WF.wavy(c, BASE[1][0] + d, BASE[1][1] + 16, BASE[1][1] - 40, t * 0.7 + i, WF.HEAT, { a: n === 3 ? E(1.8 + i * 0.12, 0.6) * (1 - E(4.8, 0.7)) : 0, lw: 4 }));
      const cl = pick(1, E(4.4, 2), 1); if (cl > 0.01) [[-74, 92, 40, 1], [70, 104, 46, 2], [0, 118, 52, 0]].forEach(([d, w, h, q]) => WF.cloud(c, BASE[1][0] + d, TY + 24 + (q ? 0 : 8), w * (0.5 + 0.5 * cl), h * (0.5 + 0.5 * cl), { seed: q, a: cl * 0.92, t }));
      /* 等壓線數值 */
      [0, 1].forEach(w => TAGS[w].forEach(([lv, p]) => WF.T(c, one[w] ? E(6.4, 0.5) : two[w] ? 1 - E(0, 0.6) : 0, String(lv), p[0], p[1], WF.WHITE, 22)));
      sign(c, 0, H(0), t); sign(c, 1, H(1), t);
      WF.T(c, P(0) > 0.5 ? H(0) : 0, 'L', 930, 190, LO, 38);
      /* 臺灣 */
      const [tx, ty] = XY(121, 23.7); c.strokeStyle = 'rgba(13,32,26,0.65)'; c.lineWidth = 6.5; c.beginPath(); c.arc(tx, ty, 23, 0, TAU); c.stroke(); c.strokeStyle = WF.WIND; c.lineWidth = 3.2; c.stroke(); const f = (t * 0.6) % 1; c.globalAlpha = 0.5 * (1 - f); c.beginPath(); c.arc(tx, ty, 23 + 13 * f, 0, TAU); c.stroke(); c.globalAlpha = 1;
      WF.P(c, 1, L('臺灣', 'Taiwan'), tx + 32, ty + 28, WF.WIND, 24, 'left');
      [0, 1].forEach(w => lens(c, w, pick(w, 0, E(4.4, 0.8)), t));
      /* 溫度計與說明：跟著空氣柱 */
      const lx = lerp(BASE[1][0], BASE[0][0], wk) + 172, tp = lerp(30, -24, n === 1 ? E(0.8, 2.6) : n === 3 ? 1 - E(1, 2.6) : wk);
      WF.thermo(c, lx, 40, 58, tp, { lo: -35, hi: 36 });
      const say = (w, a, b, c1) => { WF.T(c, a, w ? L('陸地熱', 'Hot land') : L('大陸冷', 'Cold land'), lx + 32, 60, c1, 24, 'left'); WF.T(c, b, w ? L('空氣上升', 'Air rises') : L('空氣下沉', 'Air sinks'), lx + 32, 94, WF.WHITE, 24, 'left'); };
      [0, 1].forEach(w => { const a = pick(w, E(2, 0.6), 1), b = pick(w, E(2.9, 0.6), 1 - E(0.3, 0.6)) * (old[w] ? 0 : 1); say(w, a * (old[w] ? out : 1), b, w ? LO : '#8fe4ff'); WF.T(c, two[w] ? E(1, 0.6) : old[w], w ? L('逆時鐘吹入', 'Anticlockwise in') : L('順時鐘流出', 'Clockwise out'), lx + 32, 94, WF.WIND, 24, 'left'); });
      dial(c, mon, wk);
      WF.T(c, 1, L('示意圖', 'Schematic'), 14, 470, WF.WHITE, 22, 'left');
      WF.caption(c, E(n % 2 ? 6.4 : 5.6, 0.6), CAP()[n - 1]);
    }
  });
})();
