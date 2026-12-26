/* weather_airmass_front_4｜wfStay：滯留鋒——冷、暖氣團在臺灣附近拔河（斜看的立體地圖）＋右側小窗看臺灣的天氣。
   步 1 兩氣團相遇、勢力相當；2 鋒面徘徊、雨連下好幾天（梅雨季）；3 冷氣團較強→冷鋒南移；4 暖氣團較強→暖鋒北移、進入夏季；5 三種天氣圖符號。
   日期只往前走（6/5 → 6/12 → 6/17 → 6/25），步 4 是「換暖氣團較強」，不是倒帶。
   模型（沿用舊版 sfDraw，示意）：鋒面緯度 φ(lon)＝φf＋0.08(lon−120)＋0.4 sin(0.3 lon)；
     雨帶：滯留鋒沿著鋒面；冷鋒在鋒後、暖鋒在鋒前，都在北側的冷空氣上，臺灣在鋒面北邊 −0.2～1.8° 內下雨；每下一天 +60 mm（示意）。
   地圖投影：lat＝LA＋LB／(y＋1100)，每經度寬 0.01715×(y＋1100) px。地形畫法與 season、monsoon 相同（視角不同，各算各的）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF || typeof MAPS === 'undefined') return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, STEPS = [9.5, 10, 10, 10, 10];
  /* ═══ 投影與鋒面 ═══ */
  const YV = 1100, LB = 23.5 / (1 / 1100 - 1 / 1640), LA = 37 - LB / 1100, KX = 0.01715, CX = 320, CL = 122;
  const XY = (lon, lat) => { const u = LB / (lat - LA); return [CX + (lon - CL) * KX * u, u - YV]; };
  const bend = lon => 0.08 * (lon - 120) + 0.4 * Math.sin(0.3 * lon), TW = [121, 23.7];
  const F0 = TW[1] - bend(TW[0]), FS = 18.6, FN = 29.6;                    /* 停在臺灣、南移終點、北移終點的 φf */
  const line = f => { const p = []; for (let lon = 98; lon <= 164; lon += 2) p.push(XY(lon, f + bend(lon))); return p; };
  const yAt = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };
  /* 臺灣在移動中的鋒面的雨帶裡嗎（0..1） */
  const wetAt = f => { const d = TW[1] - f - bend(TW[0]); return ease((d + 0.4) / 0.4) * (1 - ease((d - 1.6) / 0.5)); };
  const south = u => lerp(F0, FS, ease((u - 1.9) / 5.4)), north = u => lerp(FS, FN, ease((u - 2.2) / 5.6));
  /* 日子（6/5 起算第幾天）與累積雨量 */
  const dayOf = (n, u) => (n < 2 ? 0 : n === 2 ? 7.5 * clamp01((u - 1) / 7.2) : n === 3 ? 7.5 + 5 * clamp01((u - 1.4) / 6) : 12.5 + 8 * clamp01((u - 0.8) / 7.2));
  const RAIN3 = (() => { const a = [0]; for (let i = 1; i <= 100; i++) a.push(a[i - 1] + 60 * (dayOf(3, i / 10) - dayOf(3, (i - 1) / 10)) * wetAt(south(i / 10))); return a; })();
  const mmOf = (n, u) => (n < 2 ? 0 : n === 2 ? 480 * clamp01((u - 1) / 7.6) : 480 + (n === 3 ? RAIN3[Math.min(100, Math.floor(u * 10))] : RAIN3[100]));

  /* ═══ 立體地形（只算一次）═══ */
  const MT = [ /* 經度, 緯度, 半徑（經, 緯）, 高度：秦嶺、南嶺、武夷、四川盆地西緣、大別山、韓國、九州、四國本州、臺灣、中南半島、海南、呂宋（中央山脈、馬德雷山脈） */
    [108, 33.6, 4, 1.2, 0.6], [111, 25.3, 4, 1.1, 0.38], [117.4, 27, 1.3, 1.9, 0.45], [103, 28, 3, 4, 0.75], [115.6, 31.2, 1.5, 0.7, 0.35], [128.5, 36.4, 0.9, 2, 0.5], [131, 32.6, 0.7, 0.8, 0.5], [134.5, 34.3, 3, 0.8, 0.45], [121.05, 23.6, 0.34, 1.05, 1], [106, 17.5, 1.6, 4, 0.5], [109.7, 19, 0.6, 0.5, 0.4], [120.9, 17, 0.5, 1.4, 0.65], [122, 17, 0.3, 1.6, 0.45]];
  const NT = new Float32Array(4096); for (let i = 0; i < 4096; i++) NT[i] = hash(i + 0.5);
  const nat = (i, j) => NT[((i & 63) << 6) | (j & 63)];
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (nat(i, j) * (1 - u) + nat(i + 1, j) * u) * (1 - v) + (nat(i, j + 1) * (1 - u) + nat(i + 1, j + 1) * u) * v; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const isTW = (lon, lat) => lon > 119.8 && lon < 122.3 && lat > 21.8 && lat < 25.5;
  /* 海岸線（經緯度）：東亞 50m 去掉臺灣＋臺灣 10m；臺灣圖資裁切框邊緣的大陸沿岸不要 */
  const coast = () => ['ea', 'tw'].reduce((out, key) => {
    const m = MAPS[key], s = m.W / (m.LON1 - m.LON0);
    m.rings.forEach(r => { const q = r.split(' ').map(z => z.split(',').map(Number)); if (key === 'tw' && q.some(([x, y]) => x <= -7 || y <= -7 || x >= m.W + 7 || y >= m.H + 7)) return; const p = q.map(([x, y]) => [m.LON0 + x / s, m.LAT1 - y * m.K / s]); if (key === 'ea' && p.every(z => isTW(z[0], z[1]))) return; out.push(p); });
    return out;
  }, []);
  let ground = null;
  function terrain() {
    if (ground) return ground;
    const W = 960, H = 540, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); cv.width = W; cv.height = H;
    g.fillStyle = '#ffffff'; coast().forEach(r => { g.beginPath(); r.forEach((q, i) => { const p = XY(q[0], q[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); });
    const src = g.getImageData(0, 0, W, H).data, land = new Float32Array(W * H), h = new Float32Array(W * H);
    for (let i = 0; i < land.length; i++) land[i] = src[i * 4 + 3] / 255;
    const blur = (a, r) => { const b = new Float32Array(W * H), d = new Float32Array(W * H), n = 2 * r + 1, cx = v => Math.max(0, Math.min(W - 1, v)), cy = v => Math.max(0, Math.min(H - 1, v)); for (let y = 0; y < H; y++) { let q = 0; for (let k = -r; k <= r; k++) q += a[y * W + cx(k)]; for (let x = 0; x < W; x++) { b[y * W + x] = q / n; q += a[y * W + cx(x + r + 1)] - a[y * W + cx(x - r)]; } } for (let x = 0; x < W; x++) { let q = 0; for (let k = -r; k <= r; k++) q += b[cy(k) * W + x]; for (let y = 0; y < H; y++) { d[y * W + x] = q / n; q += b[cy(y + r + 1) * W + x] - b[cy(y - r) * W + x]; } } return d; };
    const near = blur(blur(land, 6), 6), shelf = blur(blur(land, 30), 26), inl = blur(land, 2);
    for (let y = 0; y < H; y++) { const u = y + YV, lat = LA + LB / u; for (let x = 0; x < W; x++) {
      const k = y * W + x; if (land[k] < 0.3) continue; const lon = CL + (x - CX) / (KX * u); let e = 0;
      for (let q = 0; q < MT.length; q++) { const o = MT[q], dx = (lon - o[0]) / o[2], dy = (lat - o[1]) / o[3], d = dx * dx + dy * dy; if (d < 5) e = Math.max(e, o[4] * Math.exp(-d)); }
      const b = noise(lon * 2.4, lat * 2.6 + 11), f = noise(lon * 5.4 + 3, lat * 6); h[k] = inl[k] * (0.03 + 0.14 * noise(lon * 1.3 + 7, lat * 1.5) + 0.05 * f + e * (0.4 + 0.45 * (1 - Math.abs(2 * b - 1)) + 0.3 * (1 - Math.abs(2 * f - 1))));
    } }
    const out = g.createImageData(W, H), D = out.data, top = new Int16Array(W).fill(H);
    for (let y = H - 1; y >= 0; y--) { const u = y + YV, lat = LA + LB / u; for (let x = 0; x < W; x++) {
      const k = y * W + x, ld = land[k], lon = CL + (x - CX) / (KX * u), hh = h[k]; let c;
      const wv = noise(x * 0.055 + y * 0.02, y * 0.22) + noise(x * 0.14 + 9, y * 0.5) * 0.6, sw = noise(lon * 0.5, lat * 0.6);
      c = mix([13, 58, 82], [38, 122, 144], clamp01(shelf[k] * 1.5)); c = mix(c, [102, 190, 196], clamp01(near[k] * 1.5) * 0.55); const w = (wv - 0.8) * 26 + (sw - 0.5) * 22; c = [c[0] + w * 0.7, c[1] + w, c[2] + w];
      if (ld > 0.02) {
        const e2 = x > 1 && x < W - 2 && y > 1 && y < H - 2 ? (h[k + 1] - h[k - 1]) + (h[k + W] - h[k - W]) * 0.8 : 0, nn = noise(lon * 3, lat * 3.4);
        let q = mix([104, 148, 82], [66, 110, 64], nn * 0.7); q = mix(q, [160, 154, 100], clamp01((lat - 31) / 5) * 0.4); q = mix(q, [146, 122, 88], clamp01((hh - 0.3) * 1.8)); q = mix(q, [232, 232, 220], clamp01((hh - 0.86) * 3));
        const lit = Math.max(0.42, Math.min(1.6, 1 + e2 * 3.6)); q = mix(q.map(v => v * lit), [236, 226, 184], clamp01(1 - (inl[k] - 0.4) * 2.4) * 0.3); c = mix(c, q, Math.min(1, ld));
      } else if (y > 3 && (land[k - 3 * W] > 0.5 || land[k - 2 * W] > 0.5)) c = [c[0] * 0.62, c[1] * 0.66, c[2] * 0.7];
      const yy = Math.round(y - hh * 16); for (let r = Math.min(top[x] - 1, y); r >= Math.max(0, yy); r--) { const o = (r * W + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; } if (yy < top[x]) top[x] = yy;
    } }
    g.putImageData(out, 0, 0);
    ground = { cv, sea: [] }; for (let i = 0; i < 1200 && ground.sea.length < 110; i++) { const x = Math.floor(hash(i + 5) * 950), y = Math.floor(30 + hash(i + 905) * 500); if (near[y * W + x] < 0.02) ground.sea.push([x, y]); }
    return ground;
  }
  addEventListener('load', () => setTimeout(terrain, 2200));

  /* ═══ 氣團（畫法同 season）═══ */
  const RGB = { c: [77, 210, 255], w: [255, 107, 107] };
  const puff = k => WF.cache('syPuff' + k, 80, 80, g => {
    const m = RGB[k], hi = m.map(v => Math.round(lerp(v, 255, 0.62))), lo = m.map(v => Math.round(v * 0.62));
    [[40, 40, 40, m, 0.62, 0.6], [46, 54, 26, lo, 0.4, 0.5], [32, 27, 23, hi, 0.85, 0.5]].forEach(([x, y, r, col, a, z]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, WF.css(col, a)); q.addColorStop(0.6, WF.css(col, a * z)); q.addColorStop(1, WF.css(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 80, 80); });
  });
  const wisp = k => WF.cache('syWisp' + k, 960, 540, g => {
    const hi = RGB[k].map(v => Math.round(lerp(v, 255, 0.7))), lo = RGB[k].map(v => Math.round(v * 0.45));
    for (let i = 0; i < 150; i++) { const x = hash(i + 3) * 960, y = hash(i + 203) * 540, rx = 60 + 120 * hash(i + 77), ry = 5 + 13 * hash(i + 41), col = i % 3 ? hi : lo; [-960, 0, 960].forEach(o => { if (x + o + rx < 0 || x + o - rx > 960) return; g.save(); g.translate(x + o, y); g.rotate(-0.12 + 0.12 * hash(i)); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, WF.css(col, i % 3 ? 0.24 : 0.2)); q.addColorStop(1, WF.css(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }); }
  });
  function mass(c, P, k, str, t) {
    const cold = k === 'c', m = RGB[k], ym = yAt(P, 400), D = cold ? -380 : 380, z = (0.6 + 0.4 * str) * (cold ? 1 : 1.2);
    c.save(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineTo(1500, cold ? -60 : 620); c.lineTo(-400, cold ? -60 : 620); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, ym, 0, ym + D); g.addColorStop(0, WF.css(m, 0.5 * z)); g.addColorStop(0.15, WF.css(m, 0.34 * z)); g.addColorStop(1, WF.css(m, 0.46 * z)); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    const o = ((t * (cold ? 9 : -8)) % 960 + 960) % 960; c.globalAlpha *= 0.55 + 0.45 * str; [o - 960, o].forEach(x => c.drawImage(wisp(k), x, cold ? ym - 500 : ym - 60, 960, 540)); c.restore();
  }
  function edge(c, P, k, str, t) {
    const cold = k === 'c', im = puff(k), old = c.globalAlpha;
    for (let r = cold ? 2 : 0; cold ? r >= 0 : r < 3; r += cold ? -1 : 1) for (let i = 0; i < 22; i++) {
      const q = i + r * 40 + (cold ? 0 : 200), x = ((i * 48 + r * 21 + t * (cold ? -7 : 6) * (1 + r * 0.2)) % 1056 + 1056) % 1056 - 48, y = yAt(P, x), z = (66 + 32 * hash(q)) * (0.8 + y / 1500) * (0.85 + 0.2 * str) * (1 + 0.06 * Math.sin(t * 1.1 + q)), e = clamp01(Math.min(x + 48, 1008 - x) / 40);
      const Y = cold ? y - 17 - r * 18 + Math.sin(t * 0.9 + q * 2) * 3 : y + 13 + r * 17 + Math.sin(t * 0.8 + q * 2) * 3;
      c.globalAlpha = old * e * (0.78 - r * 0.17) * (0.5 + 0.5 * str); c.drawImage(im, x - z / 2, Y - z * 0.36, z, z * 0.72);
    }
    c.globalAlpha = old;
  }
  /* 推力箭頭：躺在地圖上的立體箭頭（用經緯度畫，近大遠小）；tip＝箭尖緯度，len＝長度（度），dir −1 往南、+1 往北 */
  function push(c, lon, tip, len, w, dir, a) {
    if (a <= 0.01 || len < 1) return; const hd = Math.min(len * 0.55, 1.5 * w), B = tip - dir * len, N = tip - dir * hd, cold = dir < 0;
    const q = [[-0.5, B], [-0.5, N], [-1.05, N], [0, tip], [1.05, N], [0.5, N], [0.5, B], [0, B + dir * 0.35]].map(p => XY(lon + p[0] * w, p[1]));
    const path = dy => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy)); c.closePath(); };
    WF.withA(c, a, () => {
      c.lineJoin = 'round'; path(11); c.fillStyle = c.strokeStyle = 'rgba(13,32,42,0.3)'; c.lineWidth = 7; c.fill(); c.stroke();
      c.fillStyle = c.strokeStyle = cold ? '#1c6f9c' : '#a13434'; c.lineWidth = 3; path(5); c.fill(); c.stroke();
      const y0 = q[7][1], y1 = q[3][1], g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, cold ? '#8fe4ff' : '#ffb0a6'); g.addColorStop(1, cold ? '#2fb4ee' : '#ff5757'); path(0); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.4; c.stroke();
    });
  }
  /* 雲雨帶：kn＝往北偏的度數（冷鋒鋒後、暖鋒鋒前），g＝0..1 雲長出來 */
  const CLOUDS = [[106, 92, 38], [110.5, 104, 44], [115, 98, 40], [119.6, 110, 46], [124.4, 104, 42], [129, 106, 44], [133.8, 100, 40], [139, 108, 44], [144.5, 104, 42]];
  function band(c, f, kn, g, t, warm) {
    if (g <= 0.01) return;
    CLOUDS.forEach(([lon, w, h], i) => {
      const [x, y] = XY(lon, f + bend(lon) + kn), k = ease(g * 1.7 - (i % 3) * 0.25); if (k <= 0.01 || x < -80 || x > 1040) return; const X = x + Math.sin(t * 0.4 + i) * 5;
      WF.rain(c, X - w * 0.42 * k, X + w * 0.42 * k, y - 34, y + 9, t * 0.55 + i, { n: 34, slant: -5, a: k, splash: false });
      WF.cloud(c, X, y - 30, w * (0.5 + 0.5 * k) * (1 + 0.25 * warm), h * (0.5 + 0.5 * k) * (1 - 0.2 * warm), { kind: 'st', seed: i % 4, dark: 0.72, a: k, t });
    });
  }
  function symbol(c, P, kind, a) {
    if (a <= 0.01) return; WF.withA(c, a, () => { c.strokeStyle = 'rgba(13,32,26,0.45)'; c.lineWidth = 9; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); frontSym(c, P, kind, kind === 'warm' ? 1 : -1, 14, 62); });
  }

  /* ═══ 小窗：臺灣的天氣 ═══ */
  const IX = 664, IY = 38, IW = 282, IH = 438, SY = 120, GY = 412, MX = 762;
  const SKY = [['#3a4c57', '#5b6f78', '#7f9294'], ['#4a7f97', '#8db7c1', '#d5dfd6'], ['#1f7fb8', '#58b4dd', '#d9f0ee']], HILL = [['#566a70', '#40594f'], ['#6b9296', '#55845c'], ['#5f9fae', '#3f8a55']];
  const back = n => WF.cache('sySky' + n, IW, IH, g => {
    g.translate(-IX, -IY); const q = g.createLinearGradient(0, SY, 0, GY); SKY[n].forEach((s, i) => q.addColorStop(i / 2, s)); g.fillStyle = q; g.fillRect(IX, IY, IW, IH);
    HILL[n].forEach((col, r) => {
      const top = x => GY - (r ? 44 : 96) - (r ? 15 : 36) * Math.sin((x - IX) * (r ? 0.023 : 0.015) + r * 2.4 + 0.2) - 9 * Math.sin((x - IX) * 0.06 + r) - 5 * noise(x * 0.09, r * 7);
      g.beginPath(); g.moveTo(IX, GY + 30); for (let x = IX; x <= IX + IW; x += 4) g.lineTo(x, top(x)); g.lineTo(IX + IW, GY + 30); g.closePath(); const z = g.createLinearGradient(0, GY - 130, 0, GY + 10); z.addColorStop(0, col); z.addColorStop(1, W5.mix(col, SKY[n][2], 0.55)); g.fillStyle = z; g.fill();
      g.save(); g.clip(); for (let i = 0; i < 70; i++) { const x = IX + hash(i + r * 90) * IW; g.fillStyle = i % 2 ? 'rgba(255,255,240,0.09)' : 'rgba(13,42,40,0.13)'; g.beginPath(); g.ellipse(x, top(x) + 4 + hash(i + 300) * 70, 9 + 9 * hash(i), 4 + 4 * hash(i + 4), -0.4, 0, TAU); g.fill(); } g.restore();
    });
  });
  const sunImg = () => WF.cache('sySun', 200, 200, g => { const q = g.createRadialGradient(100, 100, 0, 100, 100, 100); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.2, '#fff3b8'); q.addColorStop(0.27, 'rgba(255,226,120,0.6)'); q.addColorStop(0.6, 'rgba(255,214,110,0.18)'); q.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 200, 200); });
  /* 傘：畫法同 front 那支，傘柄在瑪爾斯身後、握在手的位置；o＝張開 0..1 */
  function umbrella(c, hx, hy, y, o) {
    if (o <= 0.01) return; const w = lerp(10, 80, o), h = lerp(56, 38, o), E = i => hx - w + w * 2 * i / 6;
    WF.withA(c, Math.min(1, o * 4), () => {
      c.lineCap = 'round'; c.strokeStyle = '#e8d9a8'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx, y - h * 1.4); c.lineTo(hx, hy + 8); c.arc(hx - 6, hy + 8, 6, 0, Math.PI); c.stroke();
      const g = c.createLinearGradient(hx - w, y - h, hx + w, y + 10); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.45, '#ffd23f'); g.addColorStop(1, '#c78a1c');
      c.beginPath(); c.moveTo(hx - w, y); c.bezierCurveTo(hx - w * 0.92, y - h * 0.95, hx - w * 0.35, y - h * 1.22, hx, y - h * 1.22); c.bezierCurveTo(hx + w * 0.35, y - h * 1.22, hx + w * 0.92, y - h * 0.95, hx + w, y); for (let i = 5; i >= 0; i--) c.quadraticCurveTo((E(i) + E(i + 1)) / 2, y - 9 * o, E(i), y); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(92,60,12,0.8)'; c.stroke();
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(120,78,16,0.55)'; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(hx, y - h * 1.2); c.quadraticCurveTo(hx + (E(i) - hx) * 0.95, y - h * 0.95, E(i), y); c.stroke(); }
    });
  }
  /* 雨量筒：漏斗口＋玻璃筒，水位＝累積雨量（滿刻度約 700 mm） */
  function gauge(c, mm, wet, a, t) {
    const x = 888, w = 52, y0 = 238, y1 = GY + 2, H = y1 - y0 - 8, top = y1 - 4 - H * clamp01(mm / 720);
    WF.withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.ellipse(x, y1 + 2, 42, 7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,240,246,0.2)'; c.fillRect(x - w / 2, y0, w, y1 - y0);
      if (mm > 1) { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#2b7fc0'); g.addColorStop(0.35, '#6cc4f6'); g.addColorStop(1, '#2a72ae'); c.fillStyle = g; c.fillRect(x - w / 2 + 2, top, w - 4, y1 - 3 - top); c.fillStyle = '#c4ebff'; c.beginPath(); c.ellipse(x, top, w / 2 - 2, 4 + 0.8 * Math.sin(t * 5) * wet, 0, 0, TAU); c.fill(); }
      if (wet > 0.05) { c.fillStyle = '#d6f0f8'; for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1, y = lerp(y0 + 2, top, f * f); c.globalAlpha = a * wet; c.beginPath(); c.ellipse(x + (i - 1) * 3, y, 2, 5, 0, 0, TAU); c.fill(); } c.globalAlpha = a; }
      c.strokeStyle = 'rgba(246,250,246,0.9)'; c.lineWidth = 2.4; c.strokeRect(x - w / 2, y0, w, y1 - y0); c.lineWidth = 1.8; c.beginPath(); for (let v = 60; v <= 660; v += 60) { const y = y1 - 4 - H * v / 720; c.moveTo(x + w / 2, y); c.lineTo(x + w / 2 - (v % 120 ? 9 : 16), y); } c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x - w / 2 + 6, y0 + 8, 5, y1 - y0 - 20);
      const g = c.createLinearGradient(x - 44, 0, x + 44, 0); g.addColorStop(0, '#f4f8f6'); g.addColorStop(0.5, '#c3d2d4'); g.addColorStop(1, '#8b9fa4'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 42, y0 - 26); c.lineTo(x + 42, y0 - 26); c.lineTo(x + w / 2 + 3, y0 + 3); c.lineTo(x - w / 2 - 3, y0 + 3); c.closePath(); c.fill(); c.fillStyle = '#5c7680'; c.beginPath(); c.ellipse(x, y0 - 26, 42, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#f6f3ea'; c.lineWidth = 2; c.stroke();
    });
  }
  /* 日曆：每過一天撕（翻）起一頁 */
  function calendar(c, D) {
    const x = IX + 14, y = IY + 11, w = 72, h = 62, n = Math.floor(D + 1e-6), f = clamp01((D - n) / 0.42);
    const page = (d, k) => { c.save(); c.translate(x, y + 24); c.scale(1, k); c.fillStyle = W5.mix('#f6f3ea', '#8d9c97', (1 - k) * 0.8); W5.rr(c, 0, 0, w, h - 24, 4); c.fill(); if (k > 0.25) { c.fillStyle = '#17332a'; c.font = W5.font(34, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(5 + d), w / 2, 21); } c.restore(); };
    c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, x + 3, y + 5, w, h, 6); c.fill(); c.fillStyle = '#d9d3c0'; W5.rr(c, x + 2, y + 6, w - 2, h - 2, 5); c.fill();
    page(n, 1); if (n > 0 && f < 1) page(n - 1, Math.max(0.02, Math.cos(f * Math.PI / 2)));
    c.fillStyle = '#d2483f'; W5.rr(c, x, y, w, 27, 6); c.fill(); c.fillStyle = '#ffffff'; c.font = W5.font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L('6 月', 'Jun'), x + w / 2, y + 14);
  }
  function inset(c, S, s, slide) {
    if (slide <= 0.005) return; const { n, u, t } = s, { wet, cool, hot, mm, D } = S;
    c.save(); c.translate((1 - slide) * 320, 0); c.save(); c.fillStyle = 'rgba(11,26,21,0.5)'; W5.rr(c, IX + 3, IY + 6, IW, IH, 18); c.fill(); W5.rr(c, IX, IY, IW, IH, 18); c.clip();
    c.drawImage(back(0), IX, IY, IW, IH); [[1, cool], [2, hot]].forEach(([k, a]) => { if (a > 0.01) { c.globalAlpha = a; c.drawImage(back(k), IX, IY, IW, IH); c.globalAlpha = 1; } });
    if (hot > 0.01) { const r = 92 + 3 * Math.sin(t * 2); c.save(); c.globalAlpha = hot; c.translate(884, 180); c.rotate(t * 0.12); c.strokeStyle = 'rgba(255,240,170,0.4)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < 12; q++) { const e = q * TAU / 12, b = 48 + 8 * (q % 2) + 4 * Math.sin(t * 3 + q); c.moveTo(Math.cos(e) * 34, Math.sin(e) * 34); c.lineTo(Math.cos(e) * b, Math.sin(e) * b); } c.stroke(); c.drawImage(sunImg(), -r, -r, r * 2, r * 2); c.restore(); }
    const gray = clamp01(1 - hot - cool * 0.55); [[715, 188, 214, 64, 0], [905, 198, 204, 70, 1], [812, 170, 224, 56, 2]].forEach(([x, y, a, b, q]) => WF.cloud(c, x + Math.sin(t * 0.3 + q * 2) * 9, y, a, b, { kind: 'st', seed: q, dark: lerp(0.25, 0.95, wet), a: gray, t }));
    WF.cloud(c, 700 + Math.sin(t * 0.2) * 12, 312, 96, 52, { seed: 3, a: hot * 0.9, t });
    WF.rain(c, IX + 6, IX + IW + 30, 196, GY - 6, t, { n: 90, slant: -22, a: wet * 0.6, splash: false });
    WF.land(c, IX - 2, IX + IW + 2, GY, 76, { seed: 3 });
    const pud = clamp01(mm / 260) * (1 - hot); if (pud > 0.02) { c.fillStyle = 'rgba(111,150,163,' + 0.95 * Math.min(1, pud * 2) + ')'; c.strokeStyle = 'rgba(224,244,250,0.6)'; c.lineWidth = 1.5; [[822, 424, 34, 5], [702, 427, 26, 4]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a * pud, b * pud, 0, 0, TAU); c.fill(); c.stroke(); }); if (wet > 0.05) for (let q = 0; q < 6; q++) { const f = (t * 1.5 + q / 6) % 1; c.globalAlpha = wet * (1 - f); c.beginPath(); c.ellipse((q % 2 ? 702 : 822) + (hash(q + Math.floor(t * 1.5 + q / 6) * 7) - 0.5) * 34 * pud, 425, 2 + 11 * f, 0.6 + 2.6 * f, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    const mh = 158, k = mh / 700; umbrella(c, MX + 16 * k, GY + 3 - 292 * k, GY - mh - 6, S.umb); WF.mars(c, MX, GY + 3, mh, {});
    gauge(c, mm, wet, S.gz, t);
    if (hot > 0.02) [848, 882, 916].forEach((x, q) => WF.wavy(c, x, GY - 8, GY - 76 - 8 * Math.sin(t + q), t * 0.6 + q, WF.HEAT, { a: hot * 0.85, lw: 3.5, amp: 5 }));
    WF.withA(c, wet, () => { c.beginPath(); c.rect(IX, 196, IW, GY); c.moveTo(MX - 72, 252); c.lineTo(MX - 72, GY + 8); c.lineTo(MX + 80, GY + 8); c.lineTo(MX + 80, 252); c.closePath(); c.save(); c.clip('evenodd'); WF.rain(c, IX, IX + IW + 20, 200, GY + 6, t + 3, { n: 105, slant: -16 }); c.restore(); });
    if (wet > 0.3 && S.umb > 0.8) { c.fillStyle = '#d6f0f8'; for (let q = 0; q < 5; q++) { const f = (t * 1.1 + hash(q + 5)) % 1, x = MX + 4 - 80 + q * 40; c.globalAlpha = wet * 0.9; c.beginPath(); c.ellipse(x, 252 + f * f * (GY - 252), 1.9, 4.5, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    WF.thermo(c, 688, 246, 92, S.T, { lo: -35, hi: 36, a: S.th });
    c.fillStyle = 'rgba(13,32,26,0.94)'; c.fillRect(IX, IY, IW, SY - IY); c.fillStyle = 'rgba(246,243,234,0.35)'; c.fillRect(IX, SY - 1.5, IW, 1.5); calendar(c, D);
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.9)'; c.lineWidth = 3; W5.rr(c, IX, IY, IW, IH, 18); c.stroke();
    const head = (a, h1, h2) => { WF.T(c, a, h1, 762, 64, WF.WIND, 30, 'left', 176); WF.T(c, a, h2, 762, 98, WF.WHITE, 22, 'left', 176); };
    const day = Math.floor(D + 1e-6) + 1, sw = (a, b) => [clamp01(1 - (u - a) / 0.35), ease((u - b) / 0.4)];
    const T2 = [L('梅雨季', 'Plum rain'), L('連續下雨第 ' + Math.min(8, day) + ' 天', 'Rain: day ' + Math.min(8, day))], T3 = [L('冷鋒南下', 'Cold front'), S.dry3 ? L('雨停、變涼', 'Dry, cooler') : L('還在下雨', 'Still raining')], T4 = [L('暖鋒北上', 'Warm front'), L('換暖氣團較強', 'Warm air wins')], T5 = [L('夏季', 'Summer'), L('又熱又潮溼', 'Hot and humid')];
    if (n === 2) head(1, ...T2); else if (n === 3) { const [a, b] = sw(1.2, 1.6); head(a, ...T2); head(b, ...T3); } else if (n === 4) { const [a, b] = sw(0.5, 0.9), [d, e] = sw(6.4, 6.8); head(a, ...T3); head(b * d, ...T4); head(e, ...T5); } else head(1, ...T5);
    WF.P(c, S.gz, L('累積 ', 'Total ') + Math.round(mm / 10) * 10 + L(' mm（示意）', ' mm (model)'), IX + IW / 2, 452, '#8fe3ff', 23, 'center', IW - 14);
    WF.P(c, hot * (1 - S.gz), L('梅雨過後', 'After the plum rain'), IX + IW / 2, 452, WF.WARM, 24, 'center', IW - 14);
    c.restore();
  }

  /* ═══ 步驟 5：天氣圖符號（平面的天氣圖，三張）═══ */
  const CW = 298, CH = 424, CY = 44, CX5 = [17, 331, 645], MY = 58, MH = 278;
  const box5 = () => mapBox(MAPS.ea, -(112.6 - 95) * 600 / 65 * 1.8, -(55 - 31.4) * 600 / 65 / MAPS.ea.K * 1.8, 1080);
  const chart = () => WF.cache('syChart', CW, MH, g => {
    const b = box5(); g.fillStyle = '#17414f'; g.fillRect(0, 0, CW, MH); mapDraw(g, b, '#46705a', 'rgba(23,65,79,0)', 'rgba(228,240,206,0.85)');
    g.strokeStyle = 'rgba(214,236,240,0.16)'; g.lineWidth = 1.2; for (let v = 110; v <= 135; v += 5) { const p = mapXY(b, v, 25); g.beginPath(); g.moveTo(p[0], 0); g.lineTo(p[0], MH); g.stroke(); } for (let v = 15; v <= 30; v += 5) { const p = mapXY(b, 120, v); g.beginPath(); g.moveTo(0, p[1]); g.lineTo(CW, p[1]); g.stroke(); }
  });
  function card(c, i, v, t) {
    if (v <= 0) return; const kind = ['cold', 'warm', 'stat'][i], col = [WF.COLD, WF.WARM, WF.WIND][i], a = ease(v / 0.5), b = box5(), mv = ease((v - 1.5) / 2.1), wb = 0.16 * Math.sin(t * 2.2);
    const f = i === 0 ? lerp(27.4, 21.4, mv) : i === 1 ? lerp(19.6, 25.6, mv) : 23.6 + wb * ease((v - 1.2) / 0.6), ln = q => { const p = []; for (let lon = 111; lon <= 131; lon += 1) p.push(mapXY(b, lon, q + bend(lon))); return p; }, P = ln(f), ym = P[10][1];
    WF.withA(c, a, () => {
      c.translate(CX5[i], CY + (1 - a) * 36); c.fillStyle = 'rgba(11,26,21,0.96)'; W5.rr(c, 0, 0, CW, CH, 16); c.fill();
      c.save(); c.beginPath(); c.rect(0, MY, CW, MH); c.clip(); c.translate(0, MY); c.drawImage(chart(), 0, 0, CW, MH);
      [['c', -30, '77,210,255'], ['w', MH + 30, '255,107,107']].forEach(([, y, m]) => { c.beginPath(); P.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineTo(400, y); c.lineTo(-60, y); c.closePath(); const g = c.createLinearGradient(0, ym, 0, ym + (y < 0 ? -150 : 150)); g.addColorStop(0, 'rgba(' + m + ',0.55)'); g.addColorStop(1, 'rgba(' + m + ',0.2)'); c.fillStyle = g; c.fill(); });
      /* 原來的位置（虛線）→ 現在的位置 */
      if (i < 2 && mv > 0.02) { c.setLineDash([9, 8]); c.lineWidth = 2.5; c.strokeStyle = 'rgba(246,243,234,0.75)'; c.beginPath(); ln(i ? 19.6 : 27.4).forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]); }
      c.save(); c.beginPath(); c.rect(0, -10, CW * ease((v - 0.35) / 1), MH + 20); c.clip(); c.strokeStyle = 'rgba(13,32,26,0.45)'; c.lineWidth = 10; c.beginPath(); P.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); frontSym(c, P, kind, kind === 'warm' ? 1 : -1, 19, kind === 'stat' ? 68 : 74); c.restore();
      const ar = ease((v - 1.3) / 0.5), arrow = (x, y0, y1, k) => { WF.withA(c, ar, () => { W5.arrow(c, x, y0, x, y1, 'rgba(13,32,26,0.6)', 13, 27); W5.arrow(c, x, y0, x, y1, k, 7, 21); }); };
      if (i === 0) arrow(149, ym + 36, ym + 78, WF.WHITE); else if (i === 1) arrow(149, ym - 36, ym - 78, WF.WHITE); else { const z = 5 * Math.sin(t * 2.2); arrow(149, ym - 92 - z, ym - 42 - z, WF.COLD); arrow(149, ym + 92 - z, ym + 42 - z, WF.WARM); }
      WF.T(c, 1, L('冷', 'Cold'), 44, 26, '#8fe4ff', 24); WF.T(c, 1, L('暖', 'Warm'), 252, MH - 26, '#ffb3b3', 24); c.restore();
      c.strokeStyle = W5.rgba(col, 0.85); c.lineWidth = 2.5; W5.rr(c, 0, 0, CW, CH, 16); c.stroke();
      WF.T(c, 1, [L('冷鋒', 'Cold front'), L('暖鋒', 'Warm front'), L('滯留鋒', 'Stationary front')][i], CW / 2, 31, col, 30, 'center', CW - 24);
      WF.T(c, ease((v - 0.8) / 0.5), [L('藍色三角形', 'Blue triangles'), L('紅色半圓形', 'Red semicircles'), L('三角、半圓交錯', 'Triangles + semicircles')][i], CW / 2, 360, WF.WHITE, 24, 'center', CW - 16);
      WF.T(c, ease((v - 1.6) / 0.5), [L('指向南：往南移', 'Point south: moves south'), L('指向北：往北移', 'Point north: moves north'), L('朝相反兩側：幾乎不動', 'Both sides: barely moves')][i], CW / 2, 396, WF.WIND, 24, 'center', CW - 12);
    });
  }

  const CAP = () => [L('冷、暖氣團勢力相當，鋒面幾乎不動：滯留鋒', 'Evenly matched, so the front barely moves: a stationary front'), L('5～6 月滯留鋒在臺灣附近徘徊，雨下好多天：梅雨季', 'In May and June the front lingers near Taiwan: the plum-rain season'), L('冷氣團較強，把鋒面往南推：變成冷鋒', 'Stronger cold air pushes the front south: a cold front'), L('換暖氣團較強，鋒面往北移：出現暖鋒，臺灣進入夏季', 'Now warm air is stronger: a warm front moves north, summer arrives'), L('記號畫在鋒面前進的那一側；滯留鋒兩側都有', 'Marks sit on the side the front moves to; a stationary front has both')];
  const CAPT = [7, 7.6, 7.2, 7.8, 8];

  W5.register('wfStay', {
    canvas: 'sfCanvas', steps: STEPS,
    draw(c, s) {
      const { n, u, t } = s, G = terrain(), E = (a, d) => ease((u - a) / d);
      /* 拔河：勢均力敵時一推一擋，鋒面只在原地微微晃動 */
      const tie = n === 1 ? E(4, 0.8) : n === 2 ? 1 : n === 3 ? 1 - E(0.6, 1.2) : 0, tug = Math.sin(t * 2.1), wob = 0.2 * tug * tie;
      const meet = n === 1 ? E(0.2, 4) : 1, f = (n === 1 || n === 2 ? F0 : n === 3 ? south(u) : n === 4 ? north(u) : FN) - wob, fc = n === 1 ? lerp(32.5, f, meet) : f, fw = n === 1 ? lerp(15.5, f, meet) : f;
      const cs = n < 3 ? 0.7 : n === 3 ? lerp(0.7, 1, E(0.7, 1)) : n === 4 ? lerp(1, 0.25, E(0.5, 1.2)) : 0.25, ws = n < 3 ? 0.7 : n === 3 ? lerp(0.7, 0.3, E(0.7, 1)) : n === 4 ? lerp(0.3, 1, E(0.5, 1.2)) : 1;
      const Pc = line(fc), Pw = n === 1 ? line(fw) : Pc;
      c.drawImage(G.cv, 0, 0);
      c.lineCap = 'round'; c.strokeStyle = '#e8fbff'; c.lineWidth = 1.6; G.sea.forEach(([x, y], q) => { const b = Math.sin(t * (1 + hash(q)) + q * 2.4); if (b < 0.15) return; const z = 6 + 9 * hash(q + 4); c.globalAlpha = b * 0.55; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + z / 2, y - 3, x + z, y); c.stroke(); }); c.globalAlpha = 1;
      mass(c, Pc, 'c', cs, t); mass(c, Pw, 'w', ws, t);
      edge(c, Pc, 'c', cs, t); edge(c, Pw, 'w', ws, t);
      for (let i = 0; i < 46; i++) { const lon = 104 + hash(i + 9) * 46, lat = fw + bend(lon) - 1.2 - 15 * hash(i + 60); if (lat < 13) continue; const p = XY(lon, lat); WF.dot(c, p[0] + Math.sin(t * 0.8 + i * 2) * 7, p[1] - 8 + Math.cos(t * 0.7 + i) * 5, 3.4, WF.VAP, 0.8 * clamp01((lat - 13) / 1.5)); }
      /* 臺灣從氣團底下透出來 */
      const [tx, ty] = XY(TW[0], TW[1]), R = 46; c.save(); c.beginPath(); c.ellipse(tx, ty, R, R, 0, 0, TAU); c.clip(); c.globalAlpha = 0.78; c.drawImage(G.cv, tx - R, ty - R, 2 * R, 2 * R, tx - R, ty - R, 2 * R, 2 * R); c.restore();
      /* 鋒面符號：相遇後才出現；換邊時先換記號再移動 */
      const kC = n === 3 ? E(1.1, 0.7) : n === 4 ? 1 - E(1, 0.6) : 0, kW = n === 4 ? E(1.4, 0.7) : n === 5 ? 1 : 0, kS = n === 1 ? E(4.5, 0.8) : n === 2 ? 1 : n === 3 ? 1 - kC : 0;
      const Q = Pc.slice(2); symbol(c, Q, 'stat', kS); symbol(c, Q, 'cold', kC); symbol(c, Q, 'warm', kW);
      /* 推力箭頭（最東邊那組在小窗滑進來後收起） */
      const slide = n === 1 ? 0 : n === 2 ? E(0.1, 0.8) : n === 5 ? 1 - E(0, 0.5) : 1;
      const kn = n < 3 ? 0 : n === 3 ? 0.8 * E(1.2, 1.4) : 0.8, pc = 1 + 0.16 * tug * tie, pw = 1 - 0.16 * tug * tie;
      [112, 128.6, 138.4].forEach((lon, i) => {
        const tc = fc + bend(lon) + (n === 1 ? lerp(1.4, 4.2, E(4.6, 1.6)) : 4.2) + kn * 0.7, lc = Math.min(36.6 - tc, (3 + 3.2 * cs) * pc), tw = fw + bend(lon) - 1.5 - (i ? 0 : L(0, 1.9 * kS + kW)), lw = Math.min(tw - 13.9, (2.4 + 3.8 * ws) * pw);
        push(c, lon, tc, lc, (1.3 + 1.5 * cs) * pc, -1, clamp01(lc - 0.8) * (i < 2 ? 1 : 1 - slide)); push(c, i ? lon + 0.8 : n === 4 ? lerp(118, 115.9, E(3.2, 3)) : n === 5 ? 115.9 : 118, tw, lw, (1.2 + 1.4 * ws) * pw, 1, clamp01(lw - 0.8) * (i < 2 ? 1 : 1 - slide));
      });
      band(c, f, kn, n === 1 ? E(4.8, 2) : 1, t, n === 4 ? E(1.4, 1.4) : n === 5 ? 1 : 0);
      /* 臺灣圈與放大窗的光束 */
      if (slide > 0.01) WF.withA(c, slide, () => { const g = c.createLinearGradient(tx, 0, IX, 0); g.addColorStop(0, 'rgba(255,244,200,0.26)'); g.addColorStop(1, 'rgba(255,244,200,0.06)'); c.fillStyle = g; c.beginPath(); c.rect(0, 0, 960, 540); c.arc(tx, ty, R, 0, TAU); c.clip('evenodd'); c.beginPath(); c.moveTo(tx + 14, ty - R + 2); c.lineTo(IX, IY + 40); c.lineTo(IX, IY + IH - 16); c.lineTo(tx + 14, ty + R - 2); c.closePath(); c.fill(); });
      c.strokeStyle = 'rgba(13,32,26,0.65)'; c.lineWidth = 7; c.beginPath(); c.arc(tx, ty, R, 0, TAU); c.stroke(); c.strokeStyle = WF.WIND; c.lineWidth = 3.5; c.stroke(); const pl = (t * 0.6) % 1; c.globalAlpha = 0.5 * (1 - pl); c.beginPath(); c.arc(tx, ty, R + 14 * pl, 0, TAU); c.stroke(); c.globalAlpha = 1;
      WF.P(c, 1, L('臺灣', 'Taiwan'), tx + R + 8, ty + 38, WF.WIND, 24, 'left');
      /* 氣團名稱與強弱 */
      const pw2 = (v, o) => (n < 3 ? [[L('勢力相當', 'Evenly matched'), WF.WHITE, tie]] : n === 3 ? [[L('勢力相當', 'Evenly matched'), WF.WHITE, 1 - E(0.3, 0.4)], [v ? L('較強', 'Stronger') : L('較弱', 'Weaker'), v ? WF.WIND : WF.WHITE, E(0.8, 0.5)]] : [[v ? L('較強', 'Stronger') : L('較弱', 'Weaker'), v ? WF.WIND : WF.WHITE, n === 4 ? 1 - E(0.2, 0.4) : 0], [v ? L('較弱', 'Weaker') : L('較強', 'Stronger'), v ? WF.WHITE : WF.WIND, n === 4 ? E(0.7, 0.5) : 1]]);
      const lab = (nm, col, x, y, list) => { WF.T(c, 1, nm, x, y, col, 30); list.forEach(([q, k, a]) => WF.T(c, a, q, x, y + 34, k, 24)); };
      lab(L('冷氣團', 'Cold air'), '#8fe4ff', L(268, 278), 50, pw2(1)); lab(L('暖氣團', 'Warm air'), '#ffb0b0', 360, 434, pw2(0));
      /* 鋒面的名字 */
      const fy = Math.min(462, yAt(Pc, 80) + 44); [[kS, L('滯留鋒', 'Stationary front'), WF.WHITE], [kC, L('冷鋒', 'Cold front'), WF.COLD], [kW, L('暖鋒', 'Warm front'), WF.WARM]].forEach(([a, q, col]) => WF.P(c, a * 2 - 1, q, 14, fy, col, 24, 'left'));
      /* 小窗狀態 */
      const wet = n < 3 ? 1 : n === 3 ? wetAt(south(u)) : n === 4 ? wetAt(north(u)) : 0, hot = n === 4 ? clamp01((north(u) - F0 - 0.1) / 2) : n === 5 ? 1 : 0, cool = n === 3 ? 1 - wet : n === 4 ? (1 - wet) * (1 - hot) : 0;
      const T = n < 3 ? 8 : n === 3 ? lerp(8, -10, clamp01((F0 - south(u)) / 2.6)) : lerp(-10, 33, clamp01((n === 4 ? north(u) : FN) - F0 + 1) / 1 * clamp01(((n === 4 ? north(u) : FN) - F0 + 1) / 3.5));
      inset(c, { wet, cool, hot, T, mm: mmOf(n, u), D: n === 5 ? 20.5 : dayOf(n, u), umb: n < 3 ? 1 : ease(wet * 2.2), gz: n < 4 ? 1 : n === 4 ? 1 - E(0.3, 0.6) : 0, th: n < 3 ? 0 : n === 3 ? E(0.5, 0.6) : 1, dry3: n === 4 || (n === 3 && wet < 0.15) }, s, slide);
      if (n === 5) { c.fillStyle = 'rgba(13,32,26,' + 0.8 * E(0, 0.7) + ')'; c.fillRect(0, 0, 960, 540); [0, 1, 2].forEach(i => card(c, i, u - 0.4 - i * 2.1, t)); }
      WF.caption(c, E(CAPT[n - 1], 0.6), CAP()[n - 1]);
    }
  });
})();
