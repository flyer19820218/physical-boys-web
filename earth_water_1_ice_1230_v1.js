/* earth_water_1｜ewIce：海冰與陸冰融化，海面會不會上升（取代舊的透明盒＋黏土實驗）。依賴 work_5_kit_1103_v1.js 與頁面的 tr()。
   左＝北極海的海冰（平而薄，約九成在水面下）；右＝南極／格陵蘭的陸冰（坐在岩石上，不碰海）。
   步 1 兩種冰，提問　步 2 左景放寬：海冰融化，海面停在紅線　步 3 右景放寬：陸冰融化，融水往下流進海，海面升過紅線（示意）　步 4 並列結果
   場景寬 700、左景靠左、右景靠右，分隔線移動時只是裁切範圍改變。透視：地平線 HY，深度 z 的點往消失點縮 1/(1+z)。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  const E = (u, a, d) => ease((u - a) / (d || 0.6));
  const SW = 700, HY = 158, S0 = 300, RISE = 40, VX = [300, 215];
  const RED = '#ff5a4d', SEA = '#7fdcff', YEL = C.yellow, WHITE = C.white;

  /* ═══ 文字 ═══ */
  const withA = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const fit = (c, str, size, max) => { while (max && size > 22 && W5.tw(c, str, size) > max) size--; return size; };
  const T = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.label(c, str, x, y, col, fit(c, str, size, max), align));
  const P = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.pill(c, str, x, y, col, fit(c, str, size, max && max - 28), align));

  /* ═══ 雜訊與逐像素材質（只算一次） ═══ */
  const LAT = new Float32Array(65536); for (let i = 0; i < 65536; i++) LAT[i] = hash(i * 0.731 + 3);
  const lat = (i, j) => LAT[((i & 255) << 8) | (j & 255)];
  function vn(x, y) {
    const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const a = lat(i, j), b = lat(i + 1, j), d = lat(i, j + 1), e = lat(i + 1, j + 1); return a + (b - a) * f + (d - a + (a - b - d + e) * f) * g;
  }
  const fbm = (x, y, o) => { let v = 0, a = 0.5, q = 0; for (let i = 0; i < (o || 4); i++) { v += a * vn(x, y); q += a; x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return v / q; };
  const ridge = (x, y, o) => { let v = 0, a = 0.5, q = 0; for (let i = 0; i < (o || 4); i++) { v += a * (1 - Math.abs(2 * vn(x, y) - 1)); q += a; x = x * 2.07 + 31.7; y = y * 2.07 + 5.3; a *= 0.5; } return v / q; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const store = {};
  function pix(key, w, h, fn) {
    if (store[key]) return store[key];
    const m = store[key] = document.createElement('canvas'); m.width = w; m.height = h; const g = m.getContext('2d'), I = g.createImageData(w, h), d = I.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = fn(x, y), k = (y * w + x) * 4; d[k] = o[0]; d[k + 1] = o[1]; d[k + 2] = o[2]; d[k + 3] = o.length > 3 ? o[3] * 255 : 255; }
    g.putImageData(I, 0, 0); return m;
  }
  const grad = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, col]) => q.addColorStop(p, col)); return q; };

  /* 天空＋遠山（side 0 北極：平的地平線，只有遠處低矮雪丘；side 1：雪山） */
  const SK = [['#2c6a99', '#7db7d3', '#e9efe6'], ['#2a6293', '#74b0d2', '#dfeef0']].map(a => a.map(rgb));
  const SNOW = rgb('#f7fbfd'), SHD = rgb('#86abc6'), ROCKM = rgb('#5b6873'), HAZE = rgb('#d3e6ec');
  const back = side => pix('back' + side, SW, HY + 2, (x, y) => {
    const v = y / HY; let o = v < 0.6 ? mx(SK[side][0], SK[side][1], v / 0.6) : mx(SK[side][1], SK[side][2], (v - 0.6) / 0.4);
    const cl = clamp01((fbm(x * 0.006 + side * 9, y * 0.03 + 3, 5) - 0.5) * 3.4) * clamp01(v * 1.6); o = mx(o, [250, 251, 248], cl * 0.75);
    const lay = (amp, f, sd, hz, env) => {
      const top = HY + 2 - amp * env(x) * Math.pow(0.82 * ridge(x * f + sd, sd, 2) + 0.18 * ridge(x * f * 5 + sd, sd, 3), 1.5); if (y < top) return;
      const dy = y - top, N = (X, Y) => ridge(X * f * 1.5 + Y * 0.012 * Math.sin(X * 0.03) + sd, Y * 0.022 + sd, 3) + 0.3 * fbm(X * 0.09 + Y * 0.05, Y * 0.07 + sd, 3), n = N(x, dy), m = N(x - 2.5, dy - 1.5);
      const li = clamp01(0.58 + (n - m) * 6), rk = clamp01((fbm(x * 0.05 + sd, y * 0.035, 4) - 0.55) * 8) * clamp01(1.1 - li) * 0.9;
      const q = mx(mx(SHD, SNOW, li), ROCKM, rk), e = clamp01(dy + 0.5); o = mx(o, mx(q, HAZE, clamp01(hz + dy / amp * 0.35)), e);
    };
    if (side) { lay(150, 0.0105, 2.6, 0.42, X => 0.35 + 0.65 * clamp01((X - 120) / 330)); lay(118, 0.0135, 7.9, 0.12, X => clamp01((X - 230) / 260)); }
    else lay(34, 0.011, 4.2, 0.45, X => clamp01((360 - X) / 330) * 1.2);
    return o;
  });
  /* 海面（由地平線到畫面最前緣的透視水面） */
  const seaTop = side => pix('sea' + side, SW + 60, 200, (x, y) => {
    const v = (y + 0.7) / 200, z = 1 / v, X = (x - VX[side] - 30) * z; const n = fbm(X * 0.03, z * 9 + 5, 4), r = fbm(X * 0.09 + 40, z * 26, 3);
    let o = mx(rgb('#a9d3df'), rgb('#2c86a8'), Math.pow(v, 0.55)); o = mx(o, rgb('#1a6489'), clamp01((n - 0.48) * 4) * clamp01(v * 2.5) * 0.75);
    return mx(o, [232, 247, 250], clamp01((r - 0.62) * 5) * clamp01(v * 3) * 0.6);
  });
  /* 水面下 */
  const under = side => pix('und' + side, SW, 290, (x, y) => {
    const v = y / 290; let o = v < 0.4 ? mx(rgb('#4fb9cf'), rgb('#1f83a8'), v / 0.4) : mx(rgb('#1f83a8'), rgb('#0b3f63'), (v - 0.4) / 0.6);
    const s = fbm((x + y * 0.42) * 0.02 + side * 7, 2 + y * 0.0025, 3); o = mx(o, [190, 238, 240], clamp01((s - 0.5) * 3.2) * (1 - v) * 0.45);
    const k = ridge(x * 0.03 + 4, y * 0.07 + side, 3); return mx(o, [225, 250, 248], clamp01((k - 0.78) * 4) * clamp01(1 - v * 4.2) * 0.6);
  });
  /* 冰的剖面：上層雪白、往下透藍，有積雪層理、氣泡與裂隙 */
  const iceTex = kind => pix('ice' + kind, SW, 260, (x, y) => {
    const w = (fbm(x * 0.008, y * 0.02, 3) - 0.5) * 26, dy = y + w; let o;
    if (kind) { const v = clamp01(dy / 215); o = v < 0.5 ? mx(rgb('#eef8fb'), rgb('#a9dbec'), v * 2) : mx(rgb('#a9dbec'), rgb('#5fb0d2'), v * 2 - 1); const b = vn(3, dy * 0.16 + 2) * 0.6 + vn(9, dy * 0.42) * 0.4; o = mx(o, b > 0.5 ? [250, 254, 255] : [58, 132, 172], Math.abs(b - 0.5) * 0.75); }
    else { const v = clamp01(dy / 92); o = mx(rgb('#d8f2f8'), rgb('#6fc3da'), v); const b = fbm(x * 0.11, y * 0.022, 3); o = mx(o, b > 0.5 ? [240, 252, 255] : [62, 146, 178], Math.abs(b - 0.5) * 1.1); }
    const cr = ridge(x * 0.021 + dy * 0.004, dy * 0.016 + 7, 3); o = mx(o, [252, 255, 255], clamp01((cr - 0.86) * 9) * 0.7);
    const cd = ridge(x * 0.03 + 50, dy * 0.012 + 3, 3); o = mx(o, [38, 108, 150], clamp01((cd - 0.88) * 9) * 0.42);
    return mx(o, [255, 255, 255], clamp01((vn(x * 0.45, y * 0.45) - 0.82) * 4) * 0.4);
  });
  /* 岩石剖面 */
  const rockTex = () => pix('rock', SW, 380, (x, y) => {
    const w = (fbm(x * 0.006 + 3, y * 0.008, 3) - 0.5) * 60, f = (X, Y) => fbm(X * 0.028 + 8, (Y + w) * 0.05, 5) + 0.35 * ridge(X * 0.04 + (Y + w) * 0.02, (Y + w) * 0.03 + 4, 3), li = clamp01(0.47 + (f(x, y) - f(x - 2.5, y - 2.5)) * 5);
    let o = mx(rgb('#4d4744'), rgb('#bbaa94'), li); const s = vn(1, (y + w) * 0.06); o = mx(o, s > 0.5 ? rgb('#8d7257') : rgb('#4d5458'), Math.abs(s - 0.5) * 0.7);
    o = mx(o, [36, 32, 32], clamp01((ridge(x * 0.012, y * 0.02 + 30, 4) - 0.84) * 9) * 0.6); return mx(o, [28, 34, 40], clamp01(y / 380) * 0.42);
  });
  /* 雪面（俯看，已帶透視的細風紋） */
  const snowTex = () => pix('snow', SW, 150, (x, y) => { const z = 160 / (y + 12), n = fbm((x - 300) * z * 0.014 + 60, z * 5, 4), m = fbm((x - 304) * z * 0.014 + 60, z * 5 - 0.12, 4); return mx(mx(rgb('#c4deea'), rgb('#ffffff'), clamp01(0.72 + (n - m) * 6)), rgb('#b4d5e4'), clamp01((n - 0.55) * 2.2)); });

  /* ═══ 地形（高度：以原本海面為 0，往上為正） ═══ */
  function curve(pts) { return x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], h = b[0] - a[0], p0 = pts[Math.max(0, i - 2)], p3 = pts[Math.min(pts.length - 1, i + 1)], m1 = (b[1] - p0[1]) / (b[0] - p0[0]), m2 = (p3[1] - a[1]) / (p3[0] - a[0]), v = (x - a[0]) / h, v2 = v * v, v3 = v2 * v; return (2 * v3 - 3 * v2 + 1) * a[1] + (v3 - 2 * v2 + v) * h * m1 + (3 * v2 - 2 * v3) * b[1] + (v3 - v2) * h * m2; } return pts[pts.length - 1][1]; }; }
  const RB = [curve([[0, 60], [30, 46], [58, 30], [80, 0], [96, -46], [118, -120], [140, -260]]), curve([[0, -206], [110, -200], [220, -178], [310, -118], [372, -50], [412, 0], [438, 32], [476, 52], [588, 72], [710, 92]])];
  const wob = (z, sd) => fbm(z * 2.6 + sd, sd, 3) - 0.5;
  const w0 = [wob(0, 3), wob(0, 11), wob(0, 23)];
  /* 深度 z 處的岩石高度：海岸線隨深度進退 */
  const rockH = (side, x, z) => RB[side](x + (side ? 70 * (wob(z, 3) - w0[0]) : 26 * (wob(z, 11) - w0[1]) + 34 * z)) + (fbm(x * 0.06 + side * 50, z * 5, 3) - 0.5) * (side ? lerp(11, 1.6, clamp01((x - 370) / 60)) : 11);
  const iceX = (z, m) => lerp(454, 588, m) - 70 * (wob(z, 3) - w0[0]) + 46 * (wob(z, 23) - w0[2]);
  function iceThk(x, z, m) { const d = x - iceX(z, m); if (d <= 0) return 0; return lerp(108, 46, m) * Math.pow(Math.min(1, d / 240), 0.36) * (1 + 0.05 * (fbm(x * 0.02 + 7, z * 3, 3) - 0.5)); }
  const persp = (c, side, z) => { const s = 1 / (1 + z); c.translate(VX[side] * (1 - s), HY * (1 - s)); c.scale(s, s); return s; };
  const pt = (side, x, y, z) => { const s = 1 / (1 + z); return [VX[side] + (x - VX[side]) * s, HY + (y - HY) * s]; };

  /* 在 ctx 上鋪材質（場景座標 x0,y0 起） */
  const paint = (c, img, x, y) => c.drawImage(img, x, y);

  /* ═══ 水 ═══ */
  function seaSurface(c, side, sea, t) {
    const img = seaTop(side), h = sea - HY; c.save(); c.beginPath(); c.rect(0, HY, SW, h + 1); c.clip();
    for (let y = 0; y < 200; y += 5) { const v = y / 200, dx = Math.sin(t * 0.9 + y * 0.16) * (1 + 7 * v) + Math.sin(t * 0.5 + y * 0.05) * 5 * v; c.drawImage(img, 0, y, SW + 60, 5, -30 + dx, HY + h * v, SW + 60, h * 5 / 200 + 0.8); }
    c.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const v = Math.pow(hash(i + 31), 0.8), b = Math.sin(t * 1.5 + i * 2.4); if (b < 0) continue; const x = hash(i + 91) * SW + Math.sin(t * 0.4 + i) * 8, y = HY + 3 + v * (h - 8), w = 3 + 15 * v; c.strokeStyle = 'rgba(255,255,255,' + b * 0.55 + ')'; c.lineWidth = 0.7 + v; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 1.6 * v, x + w, y); c.stroke(); }
    c.restore();
  }
  const wl = (x, t, sea) => sea + Math.sin(x * 0.035 + t * 1.3) * 1.3 + Math.sin(x * 0.081 - t * 1.7) * 0.7;      /* 最前緣的水線 */
  function waterBody(c, side, sea, t) {
    c.save(); c.beginPath(); c.moveTo(0, 545); for (let x = 0; x <= SW; x += 10) c.lineTo(x, wl(x, t, sea)); c.lineTo(SW, 545); c.closePath(); c.clip();
    c.drawImage(under(side), 0, sea - 4, SW, 548 - sea);
    for (let i = 0; i < 6; i++) { const X = 60 + i * 122 + Math.sin(t * 0.3 + i * 1.7) * 16, w = 16 + 16 * hash(i + side * 7), q = c.createLinearGradient(0, sea, 0, sea + 210); q.addColorStop(0, 'rgba(222,250,250,' + (0.17 + 0.06 * Math.sin(t * 0.7 + i * 2)) + ')'); q.addColorStop(1, 'rgba(222,250,250,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(X, sea); c.lineTo(X + w, sea); c.lineTo(X + w * 1.7 - 88, sea + 210); c.lineTo(X - w * 0.7 - 88, sea + 210); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(232,250,250,0.5)'; for (let i = 0; i < 34; i++) { const x = (hash(i + 7) * SW + t * (2 + 3 * hash(i))) % SW, y = sea + 20 + hash(i + 70) * 220 + Math.sin(t * 0.6 + i) * 4; c.beginPath(); c.arc(x, y, 0.7 + hash(i + 3) * 0.9, 0, TAU); c.fill(); }
    c.restore();
  }
  function waterEdge(c, side, sea, t, x0, x1) {
    const ln = (dy, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 8) x === x0 ? c.moveTo(x, wl(x, t, sea) + dy) : c.lineTo(x, wl(x, t, sea) + dy); c.stroke(); };
    ln(4, 'rgba(160,230,240,0.35)', 6); ln(0, 'rgba(240,253,255,0.95)', 2.4);
  }

  /* ═══ 陸地（岩石＋冰）：由遠到近一片片疊出立體 ═══ */
  const NS = 128;
  /* 融水路徑：由冰面高處往海邊走，沿途在深度方向左右蜿蜒（z 只往遠處偏，才不會被較近的岸片蓋掉），愈往下游愈寬 */
  function streamPts(z, m, sea, x0) {
    const o = [], X = iceX(z, m), A = z > 0 ? 0.34 * (1 + z) : 0, s0 = 1 + z;
    for (let x = x0; x > 300; x -= (Math.abs(x - X) < 16 ? 2 : 6)) {
      const zz = z + A * clamp01((x0 - x) / 60) * fbm(x * 0.017 + z * 31, z * 7, 2), h = rockH(1, x, zz) + iceThk(x, zz, m), sea_ = h <= S0 - sea, r = s0 / (1 + zz);
      o.push([VX[1] + (x - VX[1]) * r, HY + ((sea_ ? sea : S0 - h) - HY) * r]); if (sea_) break;
    } return o;
  }
  function stream(c, z, m, sea, t, a, w, x0) {
    if (a <= 0.01) return; const Q = streamPts(z, m, sea, x0), e = Q[Q.length - 1], N = Q.length; c.save(); c.globalAlpha *= a; c.lineJoin = c.lineCap = 'round';
    [['#4a9dbd', 1.5], ['#93dcf0', 1]].forEach(([col, k]) => { c.strokeStyle = col; for (let i = 1; i < N; i++) { c.lineWidth = w * k * (0.35 + 0.8 * i / N); c.beginPath(); c.moveTo(Q[i - 1][0], Q[i - 1][1]); c.lineTo(Q[i][0], Q[i][1]); c.stroke(); } });
    path(c, Q);
    [[0.5, [26, 11, 9, 17], 62, 0.45], [0.26, [6, 15, 15, 21, 3, 9], 88, 0.85]].forEach(([k, D, v, al]) => { c.strokeStyle = 'rgba(255,255,255,' + al + ')'; c.lineWidth = w * k; c.setLineDash(D); c.lineDashOffset = -t * v + z * 50; c.stroke(); }); c.setLineDash([]);
    /* 入海處的水花與漣漪 */
    for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3 + z) % 1; c.strokeStyle = 'rgba(255,255,255,' + 0.75 * (1 - q) + ')'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(e[0] - 4 - q * 8, e[1] - 1, 4 + q * 24, 1 + q * 4, 0, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { const q = (t * 1.7 + hash(i + 3)) % 1; c.beginPath(); c.arc(e[0] - 2 + (hash(i) - 0.6) * 20 * q, e[1] - 10 * Math.sin(q * Math.PI) * (0.4 + hash(i + 8)), 1.5 * (1 - q * 0.5), 0, TAU); c.fill(); }
    c.restore();
  }
  function land(c, side, sea, m, t, flow) {
    const lv = S0 - sea, falls = side ? [[20, 2.4, 640], [47, 3.4, 690], [62, 2.2, 600], [91, 4.4, 690], [109, 2.8, 585]] : [];
    for (let k = 0; k < NS; k++) {
      const s = lerp(side ? 0.13 : 0.2, 1, Math.pow(k / NS, 0.9)), z = 1 / s - 1, hz = clamp01((0.62 - s) * 1.25);
      const st = 9 / Math.sqrt(s), R = [], I = []; c.save(); persp(c, side, z);
      const X1 = side ? SW + 40 : 170, X0 = side ? 330 : -60; let coast = null;
      for (let x = X0; x <= X1; x += st) { const h = rockH(side, x, z); R.push([x, h]); if (side) { const q = iceThk(x, z, m); if (q > 0) I.push([x, h + q, h]); } if (coast == null && (side ? h > lv : h < lv)) coast = x; }
      const li = clamp01(0.5 + (side ? 1 : -1) * (wob(z + 0.05, side ? 3 : 11) - wob(z - 0.02, side ? 3 : 11)) * 5 + (vn(k * 0.45, 4) - 0.5) * 0.5);
      /* 岩石 */
      c.beginPath(); c.moveTo(R[0][0], sea + 1); R.forEach(p => c.lineTo(p[0], S0 - Math.max(p[1], lv - 1))); c.lineTo(X1, sea + 1); c.closePath();
      const sn = (60 - 19 - 9 * vn(z * 5, 6)) / 60, ro = [[0, mixc(mix('#7b7168', '#b8a994', li), hz)], [0.72, mixc(mix('#544c47', '#8f8171', li), hz)], [1, mixc('#3a3a3a', hz)]]; c.fillStyle = side ? grad(c, S0 - lv - 60, sea, ro) : grad(c, S0 - 60, S0, [[0, '#ffffff'], [Math.max(0, sn - 0.1), mixc(mix('#cfe2ec', '#ffffff', li), hz)], [sn, mixc(mix('#7b7168', '#b8a994', li), hz)], [1, mixc('#3f3c3a', hz)]]); c.fill();
      /* 冰 */
      if (I.length) {
        const X = iceX(z, m), b = rockH(1, X, z), q = lerp(108, 46, m), li2 = clamp01(0.5 + (iceX(z + 0.06, m) - iceX(z, m)) * -0.09 + (vn(k * 0.65, 9) - 0.5) * 0.55);
        c.beginPath(); c.moveTo(X, S0 - b); [1, 3, 7].forEach(d => c.lineTo(X + d, S0 - rockH(1, X + d, z) - iceThk(X + d, z, m))); I.forEach(p => { if (p[0] > X + 9) c.lineTo(p[0], S0 - p[1]); }); const e = I[I.length - 1]; c.lineTo(e[0], S0 - e[2]); for (let i = I.length - 1; i >= 0; i--) c.lineTo(I[i][0], S0 - I[i][2]); c.closePath();
        c.fillStyle = grad(c, S0 - b - q, S0 - b, [[0, mixc(mix('#dcedf5', '#ffffff', li2), hz)], [0.45, mixc(mix('#8fc6de', '#e2f4fa', li2), hz)], [0.8, mixc(mix('#4f9fc4', '#b2def0', li2), hz)], [1, mixc(mix('#3c84a8', '#8ccae2', li2), hz)]]); c.fill();
        c.strokeStyle = mixc('#fbfeff', hz * 0.6); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); [9, 14, 20].forEach((d, i) => c[i ? 'lineTo' : 'moveTo'](X + d, S0 - rockH(1, X + d, z) - iceThk(X + d, z, m) + 1)); I.forEach(p => { if (p[0] > X + 24) c.lineTo(p[0], S0 - p[1] + 1); }); c.stroke();
      }
      falls.forEach(f => { if (f[0] === k) stream(c, z, m, sea, t, flow, f[1] / Math.pow(s, 0.35), Math.max(f[2], iceX(z, m) + 70)); });
      if (coast != null) { c.strokeStyle = 'rgba(240,252,255,' + (0.35 + 0.3 * Math.sin(t * 1.4 + k * 0.5)) + ')'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(coast - (side ? 7 : 9), sea); c.lineTo(coast + (side ? 2 : 7), sea); c.stroke(); }
      c.restore();
    }
  }
  const mixc = (col, k) => { if (col[0] === '#') col = mix(col, col, 0); if (k <= 0) return col; const a = col.match(/\d+/g).map(Number); return 'rgb(' + a.map((v, i) => Math.round(lerp(v, [188, 214, 224][i], k * 0.75))).join(',') + ')'; };
  /* 最前面的剖面 */
  function section(c, side, sea, m, t, flow) {
    const X0 = side ? 0 : -5, X1 = side ? SW + 5 : 150, top = x => S0 - rockH(side, x, 0);
    if (side) {
      const X = iceX(0, m), it = x => top(x) - iceThk(x, 0, m), line = () => { c.moveTo(X, top(X)); [0.6, 2, 4, 7, 11].forEach(d => c.lineTo(X + d, it(X + d))); for (let x = X + 16; x <= X1 + 8; x += 6) c.lineTo(x, it(x)); };
      c.save(); c.beginPath(); line(); for (let x = X1 + 8; x > X; x -= 8) c.lineTo(x, top(x) + 6); c.closePath(); c.clip(); paint(c, iceTex(1), 0, 82);
      c.lineJoin = 'round'; [[46, 0.10], [28, 0.16], [13, 0.4]].forEach(([w, a]) => { c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = w; c.beginPath(); line(); c.stroke(); });
      c.strokeStyle = 'rgba(24,74,104,0.4)'; c.lineWidth = 16; c.beginPath(); for (let x = X; x <= X1; x += 8) c.lineTo(x, top(x)); c.stroke();
      c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); line(); c.stroke();
    }
    c.save(); c.beginPath(); c.moveTo(X0, 545); for (let x = X0; x <= X1; x += 4) c.lineTo(x, top(x)); c.lineTo(X1, 545); c.closePath(); c.save(); c.clip(); paint(c, rockTex(), 0, side ? 200 : 215);
    /* 越深越暗 */
    c.fillStyle = grad(c, 250, 545, [[0, 'rgba(20,44,58,0)'], [1, 'rgba(14,40,58,0.6)']]); c.fillRect(X0, 250, X1 - X0, 300);
    c.restore(); c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = 'rgba(226,214,194,0.75)'; c.beginPath(); for (let x = X0; x <= X1; x += 4) x === X0 ? c.moveTo(x, top(x)) : c.lineTo(x, top(x)); c.stroke();
    for (let i = 0; i < (side ? 60 : 12); i++) { const x = side ? 60 + hash(i + 5) * 380 : 60 + hash(i + 5) * 60, r = 1.8 + 4.2 * hash(i + 25) * hash(i + 45), y = top(x) + 1, wet = y > sea; W5.ball(c, x, y, r, wet ? '#5f8088' : '#9c8f7f'); }
    if (!side) { c.strokeStyle = '#f8fcfe'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); for (let x = X0; x <= 40; x += 5) x === X0 ? c.moveTo(x, top(x) - 2) : c.lineTo(x, top(x) - 2); c.stroke(); }
    c.restore();
    if (side) stream(c, 0, m, sea, t, flow, 5.5, SW + 6);
  }

  /* ═══ 海冰：平而薄；q 0 完整 → 1 融化完。乾舷永遠是厚度的一成 ═══ */
  const FL = { x: 275, w: 145, T: 130, z: 0.05 };
  function floePoly(cx, w, z0, dz, fb, sd, side) {        /* 後緣不規則的冰面 */
    const P = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * i / 22, r = 0.86 + 0.3 * (fbm(i * 0.8 + sd, sd, 3) - 0.5) * 2 * Math.sin(a); const co = Math.cos(a), cq = Math.sign(co) * Math.pow(Math.abs(co), 0.55); P.push(pt(side, cx - cq * w * (i === 0 || i === 22 ? 1 : 0.9 + 0.12 * r), S0 - fb, z0 + Math.pow(Math.max(0, Math.sin(a)), 0.45) * dz * r)); } return P;
  }
  const path = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); };
  const BF = [[620, 2.7, 250, 1.1, 0.86], [560, 2.0, 210, 0.8, 0.8], [900, 3.4, 420, 1.4, 0.92], [300, 1.7, 90, 0.4, 0.68], [690, 1.0, 105, 0.4, 0.72], [470, 4.4, 520, 2.2, 1]].sort((a, b) => b[1] - a[1]);
  function backFloes(c, q) {
    BF.forEach((f, i) => {
      const k = 1 - clamp01(q / f[4]); if (k <= 0.02) return; const e = Math.pow(k, 0.6), fb = 9 * (0.4 + 0.6 * k), F = floePoly(f[0], f[2] * e, f[1] + f[3] * (1 - e) * 0.4, f[3] * e, fb, i * 3.1 + 2, 0), n = 22, G = F.slice();
      for (let j = 1; j < n; j++) { const a = Math.PI * j / n; G.push(pt(0, f[0] + Math.cos(a) * f[2] * e * 0.97, S0 - fb, f[1] + f[3] * (1 - e) * 0.4 - 0.13 * f[3] * Math.sin(a) * (0.7 + 0.6 * fbm(j * 0.7 + i, 3, 2)))); }
      const dy = (fb + 1) / (1 + f[1]); withA(c, clamp01(k * 5), () => { c.save(); c.translate(0, dy * 2.1); path(c, G); c.closePath(); c.fillStyle = 'rgba(120,214,226,0.5)'; c.fill(); c.restore(); c.save(); c.translate(0, dy); path(c, G); c.closePath(); c.fillStyle = '#7fbdd4'; c.fill(); c.restore(); path(c, G); c.closePath(); c.fillStyle = mixc('#f4fafc', clamp01(f[1] / 7)); c.fill(); });
    });
  }
  function floe(c, q, t, sea) {
    const k = 1 - q; if (k <= 0.004) return; const e = Math.pow(k, 0.62), Tn = FL.T * Math.pow(k, 0.85), fb = Tn * 0.1, dr = Tn * 0.9, w = FL.w * e, x0 = FL.x - w, x1 = FL.x + w, bob = Math.sin(t * 1.1) * 0.8;
    c.save(); c.translate(0, sea - S0 + bob); c.globalAlpha *= clamp01(k * 14);
    /* 冰面 */
    const F = floePoly(FL.x, w, 0, FL.z * e, fb, 6.3, 0); path(c, F); c.closePath(); c.save(); c.shadowColor = 'rgba(8,60,86,0.5)'; c.shadowBlur = 7; c.fillStyle = '#eef7fa'; c.fill(); c.restore();
    c.save(); c.clip(); c.drawImage(snowTex(), 0, HY + 20, SW, 150);
    /* 融池：開始融化後冰面出現的淡藍水窪 */
    const pd = clamp01(q * 3.2); if (pd > 0) [[-0.42, 0.18, 34, 5], [0.18, 0.3, 40, 5], [0.52, 0.12, 24, 4], [-0.1, 0.1, 27, 4]].forEach((p, i) => { const o = pt(0, FL.x + p[0] * w, S0 - fb, p[1] * e * FL.z * 2.4), r = p[2] * e * (0.35 + 0.65 * pd); withA(c, pd, () => { c.fillStyle = '#d5eef5'; c.beginPath(); c.ellipse(o[0], o[1], r + 3, p[3] * e * 0.3 + 0.7, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, o[1] - 5, o[1] + 5, [[0, '#4db4cf'], [1, '#9be3ee']]); c.beginPath(); c.ellipse(o[0], o[1], r, p[3] * e * 0.3, 0, 0, TAU); c.fill(); }); });
    c.restore(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6; path(c, F); c.stroke();
    /* 剖面：底面起伏 */
    const bot = x => { const v = clamp01(Math.min(x - x0, x1 - x) / (17 * e + 1)); return S0 - fb + (dr + fb) * (0.34 + 0.66 * Math.pow(v, 0.55)) * (0.93 + 0.14 * (fbm(x * 0.03 + 2, 5, 3) - 0.5) * 2); };
    const face = () => { c.beginPath(); c.moveTo(x0, S0 - fb); c.lineTo(x1, S0 - fb); c.lineTo(x1 + 2 * e, S0 + 1); for (let i = 0; i <= 50; i++) { const x = lerp(x1, x0, i / 50); c.lineTo(x, bot(x)); } c.lineTo(x0 - 2 * e, S0 + 1); c.closePath(); };
    face(); c.save(); c.shadowColor = 'rgba(6,48,76,0.55)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = '#8fd0e2'; c.fill(); c.restore(); c.save(); c.clip(); c.drawImage(iceTex(0), 0, S0 - fb, SW, 260);
    c.fillStyle = grad(c, S0, S0 + dr, [[0, 'rgba(24,130,168,0.34)'], [1, 'rgba(14,88,130,0.5)']]); c.fillRect(0, S0, SW, 200);
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(0, S0 - fb - 2, SW, fb + 1.5); c.strokeStyle = 'rgba(214,248,252,0.45)'; c.lineWidth = 7; face(); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(236,252,255,0.8)'; c.lineWidth = 1.5; face(); c.stroke(); c.restore();
    /* 融水：貼著冰緣慢慢散進海裡 */
    const mf = Math.sin(Math.PI * clamp01(q)) * 0.9; withA(c, mf, () => { c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const v = (t * 0.35 + hash(i + 2)) % 1, sd = i % 2 ? 1 : -1, X = FL.x + sd * (w * (0.55 + 0.45 * hash(i + 9)) + v * 34), Y = Math.min(bot(FL.x + sd * w * 0.8), S0 + 60) * 0 + S0 + 6 + (1 - v) * dr * 0.55 * hash(i + 14); c.strokeStyle = 'rgba(214,252,255,' + 0.6 * Math.sin(v * Math.PI) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 8, Y); c.quadraticCurveTo(X, Y - 4, X + 8, Y - 1); c.stroke(); } });
  }
  /* 原本大小的虛線輪廓（步 4） */
  function ghost(c, side, a) {
    withA(c, a, () => { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath();
      if (!side) W5.rr(c, FL.x - FL.w, S0 - FL.T * 0.1, FL.w * 2, FL.T, 20); else { c.moveTo(454, S0 - rockH(1, 454, 0)); for (let x = 456; x <= SW + 6; x += 5) c.lineTo(x, S0 - rockH(1, x, 0) - iceThk(x, 0, 0)); } c.stroke(); });
  }
  /* 水位標桿 */
  function gauge(c, x, y0, y1) {
    c.save(); c.fillStyle = 'rgba(8,40,60,0.35)'; c.fillRect(x - 5, y0 + 3, 16, y1 - y0); const q = c.createLinearGradient(x - 7, 0, x + 7, 0); q.addColorStop(0, '#d9dedb'); q.addColorStop(0.35, '#ffffff'); q.addColorStop(1, '#a9b4b2'); c.fillStyle = q; c.fillRect(x - 7, y0, 14, y1 - y0);
    for (let y = S0 - 70, i = 0; y < y1; y += 10, i++) if (y >= y0) { c.fillStyle = i % 2 ? '#2b4a55' : 'rgba(43,74,85,0.55)'; c.fillRect(x - 7, y - 1, i % 2 ? 9 : 6, 2); }
    c.fillStyle = C.coral; c.fillRect(x - 8, y0 - 5, 16, 7); c.restore();
  }
  function redLine(c, x0, x1) { c.save(); c.lineCap = 'butt'; c.setLineDash([13, 8]); c.strokeStyle = 'rgba(70,10,10,0.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, S0); c.lineTo(x1, S0); c.stroke(); c.strokeStyle = RED; c.lineWidth = 3.6; c.stroke(); c.restore(); }

  function scene0(c, q, t) {
    c.drawImage(back(0), 0, 0); seaSurface(c, 0, S0, t); land(c, 0, S0, 0, t, 0); backFloes(c, q); waterBody(c, 0, S0, t); section(c, 0, S0, 0, t, 0); waterEdge(c, 0, S0, t, 84, SW); redLine(c, 0, SW); floe(c, q, t, S0); gauge(c, 72, 226, 345);
  }
  function scene1(c, m, sea, t, flow) {
    c.drawImage(back(1), 0, 0); seaSurface(c, 1, sea, t); land(c, 1, sea, m, t, flow); waterBody(c, 1, sea, t); section(c, 1, sea, m, t, flow);
    let e = 340; while (e < 520 && rockH(1, e, 0) < S0 - sea) e += 2; waterEdge(c, 1, sea, t, 0, e); gauge(c, 366, 226, 362);
    c.fillStyle = 'rgba(36,140,175,0.34)'; c.fillRect(358, sea + 2, 17, 360 - sea);
  }

  /* 小示意：浮冰排開的水＝融化出來的水 */
  function inset(c, a, q, done) {
    withA(c, a, () => {
      const X = 450, Y = 348, w = 228, h = 176; W5.rr(c, X, Y, w, h, 14); c.fillStyle = 'rgba(11,26,21,0.88)'; c.fill(); c.strokeStyle = 'rgba(127,220,255,0.7)'; c.lineWidth = 2; c.stroke();
      const bw = 88, bx = [X + 12, X + w - 12 - bw], by = Y + 40, bh = 40;
      /* 左：冰塊，水面下那一份 */
      c.fillStyle = grad(c, by, by + bh + 14, [[0, '#3aa7c6'], [1, '#145a80']]); W5.rr(c, bx[0], by, bw, bh + 14, 6); c.fill();
      W5.rr(c, bx[0] + 10, by - 5, bw - 20, bh + 5, 5); c.save(); c.clip(); c.drawImage(iceTex(0), 200, 0, 90, 80, bx[0] + 10, by - 5, bw - 20, bh + 5); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = YEL; c.lineWidth = 2.6; c.setLineDash([6, 4]); W5.rr(c, bx[0] + 10, by, bw - 20, bh, 3); c.stroke(); W5.rr(c, bx[1] + 10, by, bw - 20, bh, 3); c.stroke(); c.setLineDash([]);
      const f = bh * clamp01(q); if (f > 0.5) { c.fillStyle = grad(c, by, by + bh, [[0, '#a6ecf8'], [1, '#3fb2d6']]); c.fillRect(bx[1] + 12, by + bh - f + 1, bw - 24, f - 2); c.fillStyle = '#ffffff'; c.fillRect(bx[1] + 12, by + bh - f, bw - 24, 2); }
      W5.label(c, '=', X + w / 2, by + 20, done > 0.5 ? YEL : WHITE, 36);
      T(c, 1, L('排開的水', 'displaced'), bx[0] + bw / 2 + 3, Y + 114, WHITE, 22, 'center', 110); T(c, 1, L('融化的水', 'meltwater'), bx[1] + bw / 2 - 3, Y + 114, SEA, 22, 'center', 110);
      T(c, done, L('一樣多', 'same amount'), X + w / 2, Y + 150, YEL, 30, 'center', 210);
    });
  }
  const bar = (c, a) => withA(c, a, () => { c.fillStyle = grad(c, 452, 540, [[0, 'rgba(11,26,21,0)'], [0.35, 'rgba(11,26,21,0.8)'], [1, 'rgba(11,26,21,0.92)']]); c.fillRect(0, 452, 960, 88); });
  function upArrow(c, x, y0, y1, a) { withA(c, a, () => { W5.arrow(c, x, y0, x, y1, 'rgba(13,32,26,0.9)', 12, 27); W5.arrow(c, x, y0 - 1, x, y1 + 4, YEL, 7, 20); }); }

  W5.register('ewIce', {
    canvas: 'ewIceCanvas', steps: [8, 9, 10, 9],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, mv = E(u, 0, 1);
      const split = n === 1 ? 480 : n === 2 ? lerp(480, 696, mv) : n === 3 ? lerp(696, 262, mv) : lerp(262, 480, mv);
      const q = n === 1 ? 0 : n === 2 ? lerp(clamp01((u - 1.4) / 4.6), E(u, 1.4, 4.6), 0.5) : 1;
      const m = n < 3 ? 0 : n === 3 ? lerp(clamp01((u - 1.6) / 5.6), E(u, 1.6, 5.6), 0.6) : 1, sea = S0 - RISE * m;
      const flow = n === 3 ? E(u, 1.1, 0.9) * (1 - E(u, 7, 0.9)) : 0;
      const pane = (x, w, ox, dim, fn) => { c.save(); c.beginPath(); c.rect(x, 0, w, 540); c.clip(); c.translate(ox, 0); fn(); c.restore(); withA(c, dim, () => { c.fillStyle = C.bg; c.fillRect(x, 0, w, 540); }); };
      pane(0, split, 0, n === 3 ? 0.3 * mv : n === 4 ? 0.3 * (1 - mv) : 0, () => { scene0(c, q, t); if (n === 4) ghost(c, 0, E(u, 1)); });
      pane(split, 960 - split, 260, n === 2 ? 0.3 * mv : n === 3 ? 0.3 * (1 - mv) : 0, () => { scene1(c, m, sea, t, flow); if (n === 4) ghost(c, 1, E(u, 1)); redLine(c, 0, 424); });
      c.fillStyle = C.bg; c.fillRect(split - 4, 0, 8, 540); c.fillStyle = 'rgba(246,243,234,0.75)'; c.fillRect(split - 1, 0, 2, 540);

      const lc = split / 2, rc = (split + 960) / 2, lw = split - 24, rw = 936 - split;
      /* 標題 */
      const f1 = n === 1 ? E(u, 0.2) : 1, zoomL = n === 3 ? mv : n === 4 ? 1 - mv : 0;
      T(c, f1, L('海冰', 'Sea ice'), lc, 42, WHITE, 42, 'center', lw); T(c, f1, L('陸冰', 'Land ice'), rc, 42, WHITE, 42, 'center', rw);
      if (n === 1 || n === 4) { const a = n === 1 ? E(u, 0.7) : E(u, 0.9); if (n === 1) { T(c, a, L('北極海：浮在海上', 'Arctic: floats on the sea'), lc, 88, SEA, 28, 'center', lw); T(c, a, L('南極、格陵蘭：在陸地上', 'Antarctica, Greenland: on land'), rc, 88, SEA, 28, 'center', rw); } else { T(c, a, L('融化後', 'after melting'), lc, 86, SEA, 26, 'center', lw); T(c, a, L('融化後（示意）', 'after melting (not to scale)'), rc, 86, SEA, 26, 'center', rw); } }
      /* 原本海面 */
      const rx = n === 1 ? 496 : n === 2 ? lerp(496, 566, mv) : n === 3 ? lerp(566, 380, mv) : lerp(380, 496, mv);
      T(c, n === 1 ? E(u, 1.2) : 1, L('原本海面', 'Original level'), rx, 322, '#ff9a8c', L(24, 22));
      if (n === 1) {
        P(c, E(u, 2), L('約九成在水面下', '~90% under water'), FL.x, 440, WHITE, 28, 'center', 270);
        T(c, E(u, 2.6), L('岩石', 'Rock'), 860, 330, WHITE, 28);
        bar(c, E(u, 3.6)); T(c, E(u, 3.6), L('融化後，哪一邊的海面會上升？', 'After melting, which side’s sea level rises?'), 480, 508, YEL, 40, 'center', 900);
      }
      if (n === 2) {
        const o = E(u, 1.1); P(c, o * (1 - E(u, 6.1, 0.4)), L('時間快轉 ▶▶', 'Time-lapse ▶▶'), lc, 96, WHITE, 26, 'center', lw);
        P(c, E(u, 6.6), L('海面幾乎不變', 'Sea level barely changes'), lc, 104, YEL, 42, 'center', lw);
        inset(c, E(u, 1.1), q, E(u, 6.1));
      }
      if (n === 3) {
        T(c, E(u, 0.8), L('幾乎不變', 'No real change'), 130, 88, SEA, 28, 'center', 240);
        P(c, E(u, 1.1) * (1 - E(u, 7.1, 0.4)), L('融水往下流進海裡', 'Meltwater flows down into the sea'), rc, 98, WHITE, 28, 'center', 660);
        P(c, E(u, 7.6), L('海面上升！', 'Sea level rises!'), rc, 104, YEL, 46, 'center', 660);
        upArrow(c, 588, S0, S0 - RISE, E(u, 7.2));
        T(c, E(u, 1.4), L('示意：時間快轉、升幅誇大', 'Not to scale; sped up'), 944, 516, WHITE, 24, 'right', 420);
      }
      if (n === 4) {
        P(c, E(u, 1.6), L('海面幾乎不變', 'Barely changes'), FL.x, 360, SEA, 36, 'center', 276); upArrow(c, 574, S0, S0 - RISE, E(u, 2.4)); P(c, E(u, 2.4), L('海面上升', 'Sea level rises'), 785, 360, YEL, 38, 'center', 420);
        bar(c, E(u, 3.6)); T(c, E(u, 3.6), L('陸冰融化，海面上升；浮著的海冰融化，海面幾乎不變', 'Melting land ice raises the sea; melting floating sea ice barely does'), 480, 508, WHITE, 34, 'center', 916);
      }
    }
  });
  /* 材質先在空檔一張張算好，打開分頁時不會卡住 */
  const jobs = [() => back(0), () => back(1), () => seaTop(0), () => seaTop(1), () => under(0), () => under(1), () => iceTex(0), () => iceTex(1), rockTex, snowTex];
  const next = () => { const j = jobs.shift(); if (!j) return; j(); setTimeout(next, 60); };
  setTimeout(next, 900);
  /* 檢查用：融水路徑的高度（由上游到海邊） */
  window.__ewIceProfile = (z, m) => { const o = []; for (let x = 690; x > 300; x -= 3) { const h = rockH(1, x, z) + iceThk(x, z, m); if (h <= RISE * m) break; o.push(h); } return o; };
})();
