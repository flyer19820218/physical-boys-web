/* weather_airmass_front_4｜wfSeason：東亞兩大氣團的四季消長（斜看的立體地圖）＋右側小窗看臺灣當季的天氣。
   步 1 冬、2 春、3 梅雨季、4 夏、5 秋。每一步都從上一季的位置接著移動（冬從秋的位置往南推），一年往前走、不倒帶。
   模型（沿用舊版，示意）：兩氣團交界緯度 B(lon)＝B0＋0.12×(lon−120)；B0：冬 12、春 20、梅雨 24、夏 40、秋 22（°N）。
   地圖投影：lat＝LA＋LB／(y＋900)，每經度寬 0.01233×(y＋900) px（遠處小、近處大）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WF || typeof MAPS === 'undefined') return;
  const L = WF.L, { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2;
  const B0S = [12, 20, 24, 40, 22], MON = [1, 4, 5.5, 7.5, 10], STEPS = [9, 9, 9, 9, 9];
  const COLD_A = [1, 0.55, 0.8, 0.45, 0.95], WARM_A = [0.5, 0.85, 0.85, 1, 0.6];
  /* ═══ 投影 ═══ */
  const LB = 50.7 / (1 / 900 - 1 / 1440), LA = 55.7 - LB / 900, KX = 0.01233, CX = 300, CL = 122;
  const XY = (lon, lat) => { const u = LB / (lat - LA); return [CX + (lon - CL) * KX * u, u - 900]; };
  const line = B0 => { const p = []; for (let lon = 88; lon <= 184; lon += 4) p.push(XY(lon, B0 + 0.12 * (lon - 120))); return p; };
  /* 畫面 x 處的交界 y */
  const yAt = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };

  /* ═══ 立體地形（只算一次）：高度場＋斜射光＋山頭往上長；海有深淺與波紋 ═══ */
  const MT = [ /* 經度, 緯度, 半徑（經, 緯）, 高度：青藏高原東緣、秦嶺、南嶺、太行、大興安嶺、阿爾泰—杭愛、長白、太白、日本、臺灣、中南半島、菲律賓、西伯利亞、武夷、北海道、婆羅洲 */
    [96, 33, 8, 6, 1], [101, 27, 4.5, 5, 0.75], [108, 33.6, 4, 1.2, 0.55], [111, 25.3, 5, 1.3, 0.35], [113.5, 38, 1.5, 3.5, 0.45], [120.5, 48, 2.2, 5, 0.5], [98, 48, 6, 3, 0.7], [108, 50, 6, 3, 0.45], [128, 42.2, 3, 2, 0.5], [128.8, 37.3, 0.9, 2.2, 0.42],
    [137.9, 36, 1.9, 1.5, 0.75], [133, 34.8, 2.6, 0.7, 0.35], [140.6, 39.5, 0.9, 2.4, 0.45], [121.1, 23.5, 0.42, 1.1, 0.75], [105, 18, 2, 5, 0.4], [121.2, 16.6, 0.9, 2, 0.5], [125, 8, 1.2, 1.5, 0.4], [130, 54, 9, 3, 0.5], [117.5, 27, 1.7, 2, 0.38], [142.8, 43.4, 1.2, 1.2, 0.5], [115, 5.5, 2.5, 1.5, 0.5], [136, 47, 2.2, 4, 0.4], [159, 55, 2, 4, 0.6]];
  const noise = (() => {
    const T = new Float32Array(4096); for (let i = 0; i < 4096; i++) T[i] = hash(i + 0.5);
    const at = (i, j) => T[((i & 63) << 6) | (j & 63)];
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  })();
  let ground = null;
  function terrain() {
    if (ground) return ground;
    const W = 960, H = 540, m = MAPS.ea, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); cv.width = W; cv.height = H;
    const s = m.W / (m.LON1 - m.LON0), P = ([x, y]) => XY(m.LON0 + x / s, m.LAT1 - y * m.K / s);
    g.fillStyle = '#ffffff'; m.rings.forEach(r => { g.beginPath(); r.split(' ').forEach((q, i) => { const p = P(q.split(',').map(Number)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); });
    const src = g.getImageData(0, 0, W, H).data, land = new Float32Array(W * H), h = new Float32Array(W * H);
    for (let i = 0; i < land.length; i++) land[i] = src[i * 4 + 3] / 255;
    /* 離岸遠近（海的深淺） */
    const blur = (a, r) => { const b = new Float32Array(W * H), d = new Float32Array(W * H), n = 2 * r + 1, cx = v => Math.max(0, Math.min(W - 1, v)), cy = v => Math.max(0, Math.min(H - 1, v)); for (let y = 0; y < H; y++) { let q = 0; for (let k = -r; k <= r; k++) q += a[y * W + cx(k)]; for (let x = 0; x < W; x++) { b[y * W + x] = q / n; q += a[y * W + cx(x + r + 1)] - a[y * W + cx(x - r)]; } } for (let x = 0; x < W; x++) { let q = 0; for (let k = -r; k <= r; k++) q += b[cy(k) * W + x]; for (let y = 0; y < H; y++) { d[y * W + x] = q / n; q += b[cy(y + r + 1) * W + x] - b[cy(y - r) * W + x]; } } return d; };
    const near = blur(blur(land, 5), 5), shelf = blur(blur(land, 26), 20), inl = blur(land, 2);
    for (let y = 0; y < H; y++) {
      const u = y + 900, lat = LA + LB / u;
      for (let x = 0; x < W; x++) {
        const k = y * W + x; if (land[k] < 0.3) continue;
        const lon = CL + (x - CX) / (KX * u); let e = 0;
        for (let q = 0; q < MT.length; q++) { const o = MT[q], dx = (lon - o[0]) / o[2], dy = (lat - o[1]) / o[3], d = dx * dx + dy * dy; if (d < 5) e = Math.max(e, o[4] * Math.exp(-d)); }
        const a = noise(lon * 1.1 + 7, lat * 1.3), b = noise(lon * 2.6, lat * 3 + 11), f = noise(lon * 6 + 3, lat * 7), rid = 1 - Math.abs(2 * b - 1), rd2 = 1 - Math.abs(2 * f - 1);
        h[k] = inl[k] * (0.03 + 0.1 * a + e * (0.35 + 0.5 * rid + 0.3 * rd2));
      }
    }
    const out = g.createImageData(W, H), D = out.data, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const top = new Int16Array(W).fill(H);
    for (let y = H - 1; y >= 0; y--) {
      const u = y + 900, lat = LA + LB / u;
      for (let x = 0; x < W; x++) {
        const k = y * W + x, ld = land[k], lon = CL + (x - CX) / (KX * u), hh = h[k]; let c;
        /* 海 */
        const wv = noise(x * 0.055 + y * 0.02, y * 0.22) + noise(x * 0.14 + 9, y * 0.5) * 0.6, sw = noise(lon * 0.35, lat * 0.4);
        c = mix([13, 58, 82], [38, 122, 144], clamp01(shelf[k] * 1.5)); c = mix(c, [102, 190, 196], clamp01(near[k] * 1.5) * 0.55);
        const w = (wv - 0.8) * 26 + (sw - 0.5) * 22; c = [c[0] + w * 0.7, c[1] + w, c[2] + w];
        if (ld > 0.02) {
          const e2 = x > 1 && x < W - 2 && y > 1 && y < H - 2 ? (h[k + 1] - h[k - 1]) + (h[k + W] - h[k - W]) * 0.8 : 0;
          const dry = clamp01((lat - 33) / 10) * clamp01((124 - lon) / 12), nn = noise(lon * 3, lat * 3.4);
          let q = mix([92, 138, 78], [170, 156, 104], dry); q = mix(q, [70, 112, 66], nn * 0.55 * (1 - dry * 0.6));
          q = mix(q, [146, 122, 88], clamp01((hh - 0.22) * 2.2)); q = mix(q, [240, 244, 242], clamp01((hh - (lat > 45 ? 0.42 : 0.62)) * 3.4)); if (lat > 47) q = mix(q, [220, 232, 234], clamp01((lat - 47) / 9) * 0.5);
          const lit = Math.max(0.42, Math.min(1.55, 1 + e2 * 3.6)); q = [q[0] * lit, q[1] * lit, q[2] * lit];
          const rim = clamp01(1 - (inl[k] - 0.4) * 2.4) * 0.28; q = mix(q, [236, 226, 184], rim); c = mix(c, q, Math.min(1, ld));
        } else if (y > 3 && (land[k - 3 * W] > 0.5 || land[k - 2 * W] > 0.5)) c = [c[0] * 0.62, c[1] * 0.66, c[2] * 0.7];     /* 岸壁落在海面的影子 */
        const yy = Math.round(y - hh * 15); for (let r = Math.min(top[x] - 1, y); r >= Math.max(0, yy); r--) { const o = (r * W + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
        if (yy < top[x]) top[x] = yy;
      }
    }
    g.putImageData(out, 0, 0);
    ground = { cv, sea: [] }; for (let i = 0; i < 900 && ground.sea.length < 90; i++) { const x = Math.floor(hash(i + 5) * 680), y = Math.floor(40 + hash(i + 905) * 490); if (near[y * W + x] < 0.02) ground.sea.push([x, y]); }
    return ground;
  }

  /* ═══ 氣團 ═══ */
  const RGB = { c: [77, 210, 255], w: [255, 107, 107] };
  /* 一朵有受光面的半透明空氣（圖章） */
  const puff = k => WF.cache('ssPuff' + k, 80, 80, g => {
    const m = RGB[k], hi = m.map(v => Math.round(lerp(v, 255, 0.62))), lo = m.map(v => Math.round(v * 0.62));
    let q = g.createRadialGradient(40, 40, 0, 40, 40, 40); q.addColorStop(0, WF.css(m, 0.62)); q.addColorStop(0.6, WF.css(m, 0.4)); q.addColorStop(1, WF.css(m, 0)); g.fillStyle = q; g.fillRect(0, 0, 80, 80);
    q = g.createRadialGradient(46, 54, 2, 46, 54, 26); q.addColorStop(0, WF.css(lo, 0.4)); q.addColorStop(1, WF.css(lo, 0)); g.fillStyle = q; g.fillRect(0, 0, 80, 80);
    q = g.createRadialGradient(31, 25, 0, 33, 28, 23); q.addColorStop(0, WF.css(hi, 0.85)); q.addColorStop(1, WF.css(hi, 0)); g.fillStyle = q; g.fillRect(0, 0, 80, 80);
  });
  /* 可左右接續的絲狀紋理，跟著交界一起移動 */
  const wisp = k => WF.cache('ssWisp' + k, 960, 540, g => {
    const hi = RGB[k].map(v => Math.round(lerp(v, 255, 0.7))), lo = RGB[k].map(v => Math.round(v * 0.45));
    for (let i = 0; i < 150; i++) {
      const x = hash(i + 3) * 960, y = hash(i + 203) * 540, rx = 60 + 120 * hash(i + 77), ry = 5 + 13 * hash(i + 41), col = i % 3 ? hi : lo;
      [-960, 0, 960].forEach(o => { if (x + o + rx < 0 || x + o - rx > 960) return; g.save(); g.translate(x + o, y); g.rotate(-0.12 + 0.12 * hash(i)); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, WF.css(col, i % 3 ? 0.24 : 0.2)); q.addColorStop(1, WF.css(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); });
    }
  });
  function region(c, P, north) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); const y = north ? -40 : 600; c.lineTo(1300, y); c.lineTo(-300, y); c.closePath(); }
  function mass(c, P, k, str, t) {
    const cold = k === 'c', m = RGB[k], a = P[4], b = P[14], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), D = 420 * (cold ? -1 : 1), nx = -dy / n * D, ny = dx / n * D, ym = yAt(P, 330);
    c.save(); region(c, P, cold); c.clip();
    const g = c.createLinearGradient(a[0], a[1], a[0] + nx, a[1] + ny), z = (0.62 + 0.38 * str) * (cold ? 1 : 1.3);
    g.addColorStop(0, WF.css(m, 0.52 * z)); g.addColorStop(0.12, WF.css(m, 0.36 * z)); g.addColorStop(0.5, WF.css(m, (cold ? 0.34 : 0.45) * z)); g.addColorStop(1, WF.css(m, 0.5 * z)); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    const o = ((t * (cold ? 9 : -8)) % 960 + 960) % 960; c.globalAlpha = 0.55 + 0.45 * str;
    [o - 960, o].forEach(x => c.drawImage(wisp(k), x, cold ? ym - 500 : ym - 60, 960, 540));
    c.restore();
  }
  /* 交界兩側的氣團邊緣：一排排翻動的空氣，疊出厚度 */
  function edge(c, P, k, str, t) {
    const cold = k === 'c', im = puff(k), old = c.globalAlpha;
    for (let r = cold ? 2 : 0; cold ? r >= 0 : r < 3; r += cold ? -1 : 1) for (let i = 0; i < 17; i++) {
      const q = i + r * 40 + (cold ? 0 : 200), x = ((i * 46 + r * 21 + t * (cold ? -7 : 6) * (1 + r * 0.2)) % 782 + 782) % 782 - 50, y = yAt(P, x), z = (62 + 30 * hash(q)) * (0.8 + y / 1500) * (1 + 0.06 * Math.sin(t * 1.1 + q)), e = clamp01(Math.min(x + 50, 732 - x) / 40);
      const Y = cold ? y - 17 - r * 17 + Math.sin(t * 0.9 + q * 2) * 3 : y + 13 + r * 16 + Math.sin(t * 0.8 + q * 2) * 3;
      c.globalAlpha = old * e * (0.78 - r * 0.17) * (0.55 + 0.45 * str); c.drawImage(im, x - z / 2, Y - z * 0.36, z, z * 0.72);
    }
    c.globalAlpha = old;
  }
  /* 流線（速度依長度換算，交界移動時箭頭不會跳） */
  function flow(c, ll, t, o) { const p = WF.curve(ll.map(q => XY(q[0], q[1])), 10); let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d < 26) return; WF.stream(c, p, t, Object.assign({ lw: 4, n: d > 170 ? 2 : 1, speed: 0.24 * d, base: 0.2 }, o)); }
  function winds(c, B0, ca, wa, t) {
    const B = lon => B0 + 0.12 * (lon - 120);
    [103, 113, 125, 137].forEach((e, i) => { const b = B(e) + 1.6, s = 52.5; flow(c, [[lerp(106, e, 0.55), s], [e + 2.5, lerp(s, b, 0.5)], [e, b]], t + i * 1.1, { col: '#d8f6ff', a: ca }); });
    [108, 126, 142].forEach((e, i) => { const b = B(e) - 1.6, s = Math.max(5.6, B0 - 24); flow(c, [[e + 7, s], [e - 1, lerp(s, b, 0.5)], [e + 2, b]], t + i * 1.3, { col: '#ffe3dc', a: wa }); });
  }
  function vapor(c, B0, t) { for (let i = 0; i < 46; i++) { const lon = 97 + hash(i + 9) * 52, dl = 1.5 + 32 * hash(i + 60), lat = B0 + 0.12 * (lon - 120) - dl; if (lat < 5.5) continue; const p = XY(lon, lat); WF.dot(c, p[0] + Math.sin(t * 0.8 + i * 2) * 7, p[1] - 14 + Math.cos(t * 0.7 + i) * 5, 3.4, WF.VAP, 0.85 * clamp01((lat - 5.5) / 2)); } }
  /* 梅雨：交界上方的雲帶與雨 */
  const CLOUDS = [[104, 78, 30], [109.5, 88, 36], [115.5, 84, 34], [121.6, 98, 40], [128, 92, 38], [134, 90, 34], [140, 90, 36]];
  function rainBand(c, P, B0, a, t) {
    if (a <= 0.01) return;
    CLOUDS.forEach(([lon, w, h], i) => { const [x, y] = XY(lon, B0 + 0.12 * (lon - 120)), k = 0.55 + 0.45 * ease(a * 1.6 - i % 3 * 0.2), X = x + Math.sin(t * 0.4 + i) * 5; WF.rain(c, X - w * 0.36, X + w * 0.36, y - 48, y + 20, t * 0.55 + i, { n: 24, slant: -5, a: a * 0.95, splash: false }); WF.cloud(c, X, y - 44, w * k, h * k, { kind: 'st', seed: i % 4, dark: 0.72, a, t }); });
  }

  /* ═══ 小窗：臺灣的天氣 ═══ */
  const IX = 664, IY = 38, IW = 282, IH = 438, SY = 120, GY = 412;          /* 小窗外框；景的上緣；地面 */
  const SKY = [['#5d7683', '#8fa5ac', '#b9c4c4'], ['#4d97b4', '#9ccfd6', '#e4efdc'], ['#3a4c57', '#5b6f78', '#7f9294'], ['#1f7fb8', '#58b4dd', '#d9f0ee'], ['#3f86ad', '#9cc6cf', '#f2dfb8']];
  const HILL = [['#5f7a80', '#4b6962'], ['#6f9f98', '#5c9560'], ['#566a70', '#40594f'], ['#5f9fae', '#3f8a55'], ['#7f9f9c', '#7f8f52']];
  const back = n => WF.cache('ssSky' + n, IW, IH, g => {
    g.translate(-IX, -IY); const q = g.createLinearGradient(0, SY, 0, GY); SKY[n].forEach((s, i) => q.addColorStop(i / 2, s)); g.fillStyle = q; g.fillRect(IX, IY, IW, IH);
    HILL[n].forEach((col, r) => {
      const top = x => GY - (r ? 46 : 92) - (r ? 16 : 34) * Math.sin((x - IX) * (r ? 0.021 : 0.016) + r * 2 + 0.6) - 9 * Math.sin((x - IX) * 0.06 + r) - 5 * noise(x * 0.09, r * 7);
      g.beginPath(); g.moveTo(IX, GY + 30); for (let x = IX; x <= IX + IW; x += 4) g.lineTo(x, top(x)); g.lineTo(IX + IW, GY + 30); g.closePath(); const z = g.createLinearGradient(0, GY - 130, 0, GY + 10); z.addColorStop(0, col); z.addColorStop(1, W5.mix(col, SKY[n][2], 0.55)); g.fillStyle = z; g.fill();
      g.save(); g.clip(); for (let i = 0; i < 70; i++) { const x = IX + hash(i + r * 90) * IW, y = top(x) + 4 + hash(i + 300) * 70; g.fillStyle = i % 2 ? 'rgba(255,255,240,0.09)' : 'rgba(13,42,40,0.13)'; g.beginPath(); g.ellipse(x, y, 9 + 9 * hash(i), 4 + 4 * hash(i + 4), -0.4, 0, TAU); g.fill(); } g.restore();
    });
  });
  /* 候車亭：木柱、瓦頂（梅雨時替瑪爾斯遮雨） */
  const hut = () => WF.cache('ssHut', IW, IH, g => {
    g.translate(-IX, -IY); const post = (x, w) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#a77a4c'); q.addColorStop(0.35, '#8a5f38'); q.addColorStop(1, '#51361f'); g.fillStyle = q; g.fillRect(x, 226, w, GY - 222); };
    g.fillStyle = 'rgba(11,26,21,0.28)'; g.beginPath(); g.ellipse(742, GY + 2, 78, 6, 0, 0, TAU); g.fill();
    post(680, 11); g.fillStyle = '#6d4a2b'; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#7d5733' : '#73502f'; g.fillRect(691, 330 + i * 21, 104, 19); g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(691, 330 + i * 21, 104, 2); } post(795, 11);
    g.fillStyle = '#4d331d'; g.fillRect(672, 222, 146, 10);
    const q = g.createLinearGradient(0, 176, 0, 228); q.addColorStop(0, '#c2694a'); q.addColorStop(1, '#7c3a2a'); g.fillStyle = q; g.beginPath(); g.moveTo(690, 180); g.lineTo(798, 180); g.quadraticCurveTo(812, 206, 834, 224); g.lineTo(654, 224); g.quadraticCurveTo(676, 206, 690, 180); g.closePath(); g.fill(); g.save(); g.clip();
    for (let r = 0; r < 4; r++) for (let i = -1; i < 17; i++) { const x = 652 + i * 12 + (r % 2) * 6, y = 186 + r * 12; g.strokeStyle = 'rgba(70,26,18,0.55)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 6.5, 0.1, Math.PI - 0.1); g.stroke(); g.strokeStyle = 'rgba(255,206,176,0.28)'; g.beginPath(); g.arc(x, y - 1.6, 6, 0.3, Math.PI - 0.3); g.stroke(); } g.restore();
    g.strokeStyle = '#e09a78'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(690, 180); g.lineTo(798, 180); g.stroke(); g.strokeStyle = '#57281c'; g.lineWidth = 4; g.beginPath(); g.moveTo(655, 224); g.lineTo(833, 224); g.stroke();
  });
  /* 芒草：秋冬開花；風大時彎得多 */
  function reeds(c, a, bend, t, bloom) {
    if (a <= 0.01) return; const p = [[842, 84], [853, 104], [866, 74], [880, 92], [892, 66]];
    WF.withA(c, a, () => { c.lineCap = 'round'; p.forEach(([x, h], i) => { const s = bend * (0.8 + 0.2 * Math.sin(t * 3 + i)) + Math.sin(t * 1.4 + i) * 3, tx = x - s, ty = GY + 4 - h; c.strokeStyle = i % 2 ? '#8c8f4e' : '#75814a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, GY + 6); c.quadraticCurveTo(x, GY - h * 0.5, tx, ty); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x, GY + 4); c.quadraticCurveTo(x + 5, GY - 28, x + 17 - s * 0.7, GY - 25); c.stroke(); c.lineWidth = 1.5; for (let j = 0; j < 26; j++) { const e = (j >> 1) / 13, d = j % 2 ? 1 : -1, X = tx + s * 0.3 * e * e, Y = ty + e * 34, z = 5 + 9 * Math.sin((0.15 + e * 0.8) * Math.PI); c.strokeStyle = j % 3 ? 'rgba(246,236,218,' + 0.8 * bloom + ')' : 'rgba(214,190,160,' + 0.8 * bloom + ')'; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + d * z * 0.45 - s * 0.12, Y - 7, X + d * z * 0.55 - s * 0.42, Y - 11 + e * 4); c.stroke(); } }); });
  }
  function flowers(c, a, t) {
    if (a <= 0.01) return;
    [[838, 26], [852, 34], [868, 24], [886, 36], [902, 27], [918, 33], [934, 25]].forEach(([x, h], i) => { const g = ease(a * 1.8 - i * 0.1), s = Math.sin(t * 1.3 + i) * 2, X = x + s, Y = GY + 3 - h * g; if (g <= 0.02) return; c.strokeStyle = '#4f8a45'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, GY + 6); c.quadraticCurveTo(x, Y + 10, X, Y); c.stroke(); for (let k = 0; k < 5; k++) { const e = k * TAU / 5 + i; c.fillStyle = ['#ffc2d8', '#fff3f0', '#ffd98a'][i % 3]; c.beginPath(); c.ellipse(X + Math.cos(e) * 5 * g, Y + Math.sin(e) * 4.4 * g, 4.4 * g, 3.4 * g, e, 0, TAU); c.fill(); } c.fillStyle = '#e8a33a'; c.beginPath(); c.arc(X, Y, 2.8 * g, 0, TAU); c.fill(); });
    [0, 1].forEach(i => { const x = 872 + i * 34 + Math.sin(t * 0.7 + i * 2) * 26, y = 362 - i * 22 + Math.sin(t * 1.3 + i) * 12, f = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + i)); WF.withA(c, a, () => { c.fillStyle = i ? '#fff0a8' : '#ffffff'; [-1, 1].forEach(e => { c.beginPath(); c.ellipse(x + e * 5 * f, y - 2, 5.5 * f, 6.5, e * 0.5, 0, TAU); c.ellipse(x + e * 4 * f, y + 5, 4 * f, 4.5, -e * 0.4, 0, TAU); c.fill(); }); c.strokeStyle = '#4a3b2a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y + 7); c.stroke(); }); });
  }
  const sunImg = () => WF.cache('ssSun', 200, 200, g => { const q = g.createRadialGradient(100, 100, 0, 100, 100, 100); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.2, '#fff3b8'); q.addColorStop(0.27, 'rgba(255,226,120,0.6)'); q.addColorStop(0.6, 'rgba(255,214,110,0.18)'); q.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 200, 200); });
  const TEMP = [-19, 4, 9, 33, 3];                                          /* 溫度計高低只表示冷熱，不標數字 */
  const FEEL = () => [L('冷、空氣較乾', 'Cold, drier air'), L('漸漸回暖', 'Warming up'), L('連日下雨', 'Rain for days'), L('又熱又潮溼', 'Hot and humid'), L('漸漸轉涼', 'Cooling down')];
  const NAME = () => [[L('冬', 'Winter'), L('1 月', 'Jan')], [L('春', 'Spring'), L('4 月', 'Apr')], [L('梅雨季', 'Plum-rain season'), L('5～6 月', 'May–Jun')], [L('夏', 'Summer'), L('7～8 月', 'Jul–Aug')], [L('秋', 'Autumn'), L('10 月', 'Oct')]];
  const FCOL = [WF.COLD, '#b8e986', WF.VAP, WF.WARM, '#ffc27a'];
  function inset(c, s, w, i, j, k, mon) {
    const t = s.t, u = s.u, T = TEMP.reduce((a, v, q) => a + v * w[q], 0), [w0, w1, w2, w3, w4] = w;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.5)'; W5.rr(c, IX + 3, IY + 6, IW, IH, 18); c.fill(); W5.rr(c, IX, IY, IW, IH, 18); c.clip();
    c.drawImage(back(j), IX, IY, IW, IH); if (k > 0) { c.globalAlpha = k; c.drawImage(back(i), IX, IY, IW, IH); c.globalAlpha = 1; }
    /* 太陽 */
    const sun = clamp01(w1 * 0.75 + w3 + w4 * 0.7); if (sun > 0.01) { const r = lerp(56, 92, w3) + Math.sin(t * 2) * 3 * w3; c.globalAlpha = sun; c.save(); c.translate(872, 176); if (w3 > 0.01) { c.rotate(t * 0.12); c.strokeStyle = 'rgba(255,240,170,' + 0.4 * w3 + ')'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < 12; q++) { const e = q * TAU / 12, a = 34, b = 48 + 8 * (q % 2) + 4 * Math.sin(t * 3 + q); c.moveTo(Math.cos(e) * a, Math.sin(e) * a); c.lineTo(Math.cos(e) * b, Math.sin(e) * b); } c.stroke(); } c.drawImage(sunImg(), -r, -r, r * 2, r * 2); c.restore(); c.globalAlpha = 1; }
    /* 雲 */
    const dr = q => ((q + t * 5) % 380) + IX - 50;
    WF.cloud(c, dr(150), 200, 92, 38, { seed: 1, a: clamp01(w1 + w4) * 0.9, t });
    WF.cloud(c, 890, 348, 120, 74, { seed: 3, a: w3 * 0.92, t }); WF.cloud(c, 806, 354, 84, 38, { seed: 0, a: w3 * 0.8, t });
    [[715, 186, 210, 62, 0], [905, 198, 200, 70, 1], [812, 168, 220, 56, 2]].forEach(([x, y, a, b, q]) => WF.cloud(c, x + Math.sin(t * 0.3 + q * 2) * 9, y, a, b, { kind: 'st', seed: q, dark: clamp01(w2 / (w0 + w2 + 0.001)) * 0.95 + 0.05, a: clamp01(w2 * 1.4 + w0 * 0.75), t }));
    WF.rain(c, IX + 6, IX + IW + 30, 196, GY - 6, t, { n: 90, slant: -22, a: w2 * 0.6, splash: false });
    WF.land(c, IX - 2, IX + IW + 2, GY, 76, { seed: 3 });
    c.fillStyle = 'rgba(214,190,110,' + (0.22 * w0 + 0.28 * w4) + ')'; c.fillRect(IX, GY - 8, IW, 22);
    /* 地上積水與雨滴漣漪 */
    if (w2 > 0.02) WF.withA(c, w2, () => { [[878, 421, 52, 6], [816, 426, 30, 4]].forEach(([x, y, a, b]) => { c.fillStyle = '#6f96a3'; c.beginPath(); c.ellipse(x, y, a * ease(w2 * 1.2), b, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(224,244,250,0.65)'; c.lineWidth = 1.5; c.stroke(); }); for (let q = 0; q < 7; q++) { const f = (t * 1.5 + q / 7) % 1; c.globalAlpha = w2 * (1 - f); c.beginPath(); c.ellipse(846 + hash(q + Math.floor(t * 1.5 + q / 7) * 7) * 64, 421, 2 + 13 * f, 0.6 + 3 * f, 0, 0, TAU); c.stroke(); } });
    flowers(c, w1, t); reeds(c, clamp01(w4 + w0), lerp(8, 30, w0 / (w0 + w4 + 0.001)), t, 1);
    c.drawImage(hut(), IX, IY, IW, IH); WF.mars(c, 744, GY + 3, 160, {});
    /* 冬：東北風、呼出的白氣 */
    if (w0 > 0.02) {
      [[250, 0], [312, 1.6], [372, 3]].forEach(([y, q]) => WF.stream(c, WF.curve([[952, y - 10], [900, y + 6], [850, y - 6], [806, y + 5], [772, y]], 10), t + q, { col: '#e6f8ff', lw: 3, n: 1, speed: 150, base: 0.12, a: w0 * 0.85 }));
      for (let q = 0; q < 6; q++) { const f = (t * 0.42 + q * 0.055) % 1, a = f < 0.65 ? Math.sin(f / 0.65 * Math.PI) : 0; if (a > 0) WF.withA(c, a * 0.75 * w0, () => c.drawImage(sm(), 760 + f * 38 - 7 - f * 18, 288 - f * 14 - 6 - f * 12, 14 + f * 36, 12 + f * 24)); }
    }
    /* 夏：地面熱氣、空氣中的水氣 */
    if (w3 > 0.02) { [838, 866, 894].forEach((x, q) => WF.wavy(c, x, GY - 8, GY - 72 - 8 * Math.sin(t + q), t * 0.6 + q, WF.HEAT, { a: w3 * 0.85, lw: 3.5, amp: 5 })); }
    const nv = 26 * clamp01(w3 + w2 * 0.15 + (w1 + w4) * 0.3 + w0 * 0.08); for (let q = 0; q < nv; q++) WF.dot(c, IX + 14 + hash(q + 31) * (IW - 28) + Math.sin(t * 0.7 + q) * 6, 240 + hash(q + 87) * 160 + Math.cos(t * 0.6 + q * 2) * 6, 3.2, WF.VAP, 0.85 * Math.min(1, nv - q));
    /* 梅雨：近處的雨與屋簷滴水 */
    if (w2 > 0.02) { WF.rain(c, 846, IX + IW + 18, 200, GY + 4, t + 3, { n: 60, slant: -16, a: w2 }); c.fillStyle = '#d6f0f8'; for (let q = 0; q < 9; q++) { const f = (t * 0.9 + hash(q + 5)) % 1, y = 228 + f * f * (GY - 230), x = 664 + q * 21; if (x > 684 && x < 800 && q % 3) continue; c.globalAlpha = w2 * 0.9; c.beginPath(); c.ellipse(x, y, 1.9, 4.5, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    WF.thermo(c, 916, 232, 100, T, { lo: -35, hi: 36 });
    /* 標題列：一年的月份盤，指針只往前走 */
    c.fillStyle = 'rgba(13,32,26,0.94)'; c.fillRect(IX, IY, IW, SY - IY); c.fillStyle = 'rgba(246,243,234,0.35)'; c.fillRect(IX, SY - 1.5, IW, 1.5);
    const X = 708, Y = 79, A = m => (m - 1) * TAU / 12 - Math.PI / 2;
    [[12, 15, WF.COLD], [3, 5, '#8fd16a'], [5, 7, '#5a9fd6'], [7, 9, WF.WARM], [9, 12, '#ffb45e']].forEach(([a, b, col]) => { c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'butt'; c.beginPath(); c.arc(X, Y, 27, A(a - 0.45), A(b - 0.55)); c.stroke(); });
    c.save(); c.translate(X, Y); c.rotate(A(mon)); c.fillStyle = WF.WHITE; c.beginPath(); c.moveTo(33, 0); c.lineTo(-6, -5.5); c.lineTo(-6, 5.5); c.closePath(); c.fill(); c.restore(); W5.ball(c, X, Y, 6.5, WF.WIND);
    c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.9)'; c.lineWidth = 3; W5.rr(c, IX, IY, IW, IH, 18); c.stroke();
    const N = NAME(), F = FEEL(), a0 = 1 - ease((u - 0.1) / 0.35), a1 = ease((u - 0.5) / 0.4);
    [[j, a0], [i, a1]].forEach(([q, a]) => { if (a <= 0.01) return; WF.withA(c, a, () => { WF.T(c, 1, N[q][0], 752, 63, WF.WIND, 32, 'left', 184); WF.T(c, 1, N[q][1], 752, 98, WF.WHITE, 22, 'left', 184); }); });
    [[j, 1 - ease(k * 3)], [i, ease(k * 2 - 1)]].forEach(([q, a]) => WF.P(c, a, F[q], IX + IW / 2, 452, FCOL[q], 24, 'center', IW - 16));
  }
  const sm = () => WF.cache('ssBreath', 40, 40, g => { const q = g.createRadialGradient(20, 20, 0, 20, 20, 20); q.addColorStop(0, 'rgba(250,254,255,0.9)'); q.addColorStop(1, 'rgba(250,254,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 40, 40); });

  const CAP = () => [
    L('冷氣團強，一路往南推過臺灣', 'The cold air mass is strong and pushes south past Taiwan'),
    L('冷氣團減弱、暖氣團增強，交界往北移', 'Cold air weakens, warm air grows: the boundary moves north'),
    L('兩氣團勢力相當，交界停在臺灣附近，雨下不停', 'Evenly matched: the boundary stalls near Taiwan and rain lingers'),
    L('暖氣團最強，把交界推到很北邊', 'The warm air mass is strongest and pushes the boundary far north'),
    L('冷氣團再增強，交界又被推回南邊', 'The cold air mass grows again and pushes the boundary back south')];

  /* 地形先在空檔算好，切到這支時不會頓一下 */
  addEventListener('load', () => setTimeout(terrain, 900));

  W5.register('wfSeason', {
    canvas: 'amCanvas', steps: STEPS,
    draw(c, s) {
      const u = s.u, t = s.t, i = s.n - 1, j = (i + 4) % 5, G = terrain();
      const mv = ease((u - 0.6) / 4.9), B0 = lerp(B0S[j], B0S[i], mv), k = ease((u - (i === 4 ? 3.6 : 1.8)) / 2.2), P = line(B0);
      const w = [0, 0, 0, 0, 0]; w[j] += 1 - k; w[i] += k;
      const ca = lerp(COLD_A[j], COLD_A[i], mv), wa = lerp(WARM_A[j], WARM_A[i], mv), m0 = MON[j] - (i === 0 ? 12 : 0), mon = lerp(m0, MON[i], mv);
      c.drawImage(G.cv, 0, 0);
      c.lineCap = 'round'; c.strokeStyle = '#e8fbff'; G.sea.forEach(([x, y], q) => { const b = Math.sin(t * (1 + hash(q)) + q * 2.4); if (b < 0.15) return; const z = 5 + 9 * hash(q + 4); c.globalAlpha = b * 0.55; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + z / 2, y - 3, x + z, y); c.stroke(); }); c.globalAlpha = 1;
      /* 氣團：先遠（冷）後近（暖），交界下方的影子托出厚度 */
      mass(c, P, 'c', ca, t); mass(c, P, 'w', wa, t);
      const path = dy => { c.beginPath(); P.forEach((p, q) => q ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy)); };
      c.strokeStyle = 'rgba(13,32,42,0.16)'; [26, 14].forEach(z => { c.lineWidth = z; path(5); c.stroke(); });
      edge(c, P, 'c', ca, t); edge(c, P, 'w', wa, t); vapor(c, B0, t); winds(c, B0, ca, wa, t);
      /* 臺灣本島從氣團底下透出來，四季都看得到 */
      const [tx, ty] = XY(121, 23.7); c.save(); c.beginPath(); c.arc(tx, ty, 26, 0, TAU); c.clip(); c.globalAlpha = 0.72; c.drawImage(G.cv, tx - 27, ty - 27, 54, 54, tx - 27, ty - 27, 54, 54); c.restore();
      /* 交界線；梅雨季停住後換成滯留鋒符號 */
      const st = i === 2 ? ease((u - 5.2) / 0.7) : i === 3 ? 1 - ease(u / 0.6) : 0;
      WF.withA(c, 1 - st, () => { c.lineCap = 'butt'; c.setLineDash([14, 9]); c.strokeStyle = 'rgba(13,32,26,0.6)'; c.lineWidth = 7; path(0); c.stroke(); c.strokeStyle = WF.WHITE; c.lineWidth = 3.5; path(0); c.stroke(); c.setLineDash([]); });
      /* 臺灣：放大窗的光束與亮圈 */
      const beam = c.createLinearGradient(tx, 0, IX, 0); beam.addColorStop(0, 'rgba(255,244,200,0.30)'); beam.addColorStop(1, 'rgba(255,244,200,0.07)'); c.fillStyle = beam; c.beginPath(); c.moveTo(tx + 6, ty - 25); c.lineTo(IX, IY + 60); c.lineTo(IX, IY + IH - 16); c.lineTo(tx + 6, ty + 25); c.closePath(); c.fill();
      const rn = clamp01(i === 2 ? (u - 3.6) / 1.6 : i === 3 ? 1 - (u - 0.4) / 1.8 : 0); rainBand(c, P, B0, rn, t);
      if (st > 0.01) WF.withA(c, st, () => { c.strokeStyle = 'rgba(13,32,26,0.4)'; c.lineWidth = 7; path(0); c.stroke(); c.save(); c.beginPath(); c.rect(0, 0, IX, 540); c.clip(); frontSym(c, P.slice(2, 17), 'stat', -1, 12, 52); c.restore(); });
      c.strokeStyle = 'rgba(13,32,26,0.65)'; c.lineWidth = 7; c.beginPath(); c.arc(tx, ty, 27, 0, TAU); c.stroke(); c.strokeStyle = WF.WIND; c.lineWidth = 3.5; c.stroke(); c.globalAlpha = 0.5 * (1 - (t * 0.6) % 1); c.lineWidth = 3; c.beginPath(); c.arc(tx, ty, 27 + 14 * ((t * 0.6) % 1), 0, TAU); c.stroke(); c.globalAlpha = 1;
      WF.P(c, 1, L('臺灣', 'Taiwan'), tx + 36, ty + 24, WF.WIND, 24, 'left');
      /* 氣團名稱 */
      const nx = L(150, 176); WF.T(c, 1, L('蒙古大陸冷氣團', 'Mongolian cold air mass'), nx, 54, '#8fe4ff', 28, 'center', 320); WF.T(c, 1, L('寒冷乾燥', 'Cold and dry'), nx, 86, WF.WHITE, 22);
      const wy = Math.max(372, Math.min(434, yAt(P, 510) + 40)); WF.T(c, 1, L('太平洋暖氣團', 'Pacific warm air mass'), 512, wy, '#ffa3a3', 28, 'center', 290); WF.T(c, 1, L('溫暖潮溼', 'Warm and humid'), 512, wy + 31, WF.WHITE, 22);
      /* 交界的名字 */
      const by = Math.min(462, yAt(P, 90) + 26); WF.P(c, 1 - st * 2, L('交界（示意）', 'Boundary (model)'), 14, by, WF.WHITE, 22, 'left'); WF.P(c, st * 2 - 1, L('滯留鋒（示意）', 'Stationary front (model)'), 14, by + L(0, 32), WF.WHITE, 22, 'left');
      inset(c, s, w, i, j, k, mon);
      WF.caption(c, ease((u - 5.7) / 0.6), CAP()[i]);
    }
  });
})();
