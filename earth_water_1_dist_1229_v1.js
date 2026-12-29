/* earth_water_1｜ewDist：地球上的水怎麼分配（取代舊的燒杯實驗）。依賴 work_5_kit_1103_v1.js 與頁面的 tr()。
   步 1 地球表面攤成 100 格：71 格水、29 格陸地（比面積）
   步 2 那塊面積板縮到角落；把所有的水集合起來，換成另外 100 個水方塊（比水量）：約 97 是海水，鹽度約 35‰
   步 3 剩下 3 個淡水方塊拉出來放大，其中 2 個結成冰
   步 4 最後 1 個放大看：河流、湖泊、地下水；再收成 97／2／1 總結，角落留著 71%（面積）
   地球影像：NASA Earth Observatory / Reto Stöckli（assets/earth/sources.md）；沒載到時改用手繪大陸，投影方式相同。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const SEA = '#5cc8ff', FRESH = '#8ff0e0', ICE = '#e2f6ff', LAND = '#b9dc7c', YEL = C.yellow, WHITE = C.white;
  const L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  const E = (u, a, d) => ease((u - a) / (d || 0.6));
  const mixP = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

  /* ═══ 文字 ═══ */
  const withA = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const fit = (c, str, size, max) => { while (max && size > 22 && W5.tw(c, str, size) > max) size--; return size; };
  const T = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.label(c, str, x, y, col, fit(c, str, size, max), align));
  const P = (c, a, str, x, y, col, size, align, max) => withA(c, a, () => W5.pill(c, str, x, y, col, fit(c, str, size, max && max - 28), align));
  /* 標籤出場：淡入並由 0.8 放大到 1 */
  const pop = (c, a, x, y, fn) => withA(c, a, () => { const k = 0.8 + 0.2 * a; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); fn(); });

  /* ═══ 離屏快取 ═══ */
  const store = {};
  function cache(key, w, h, fn, sc) {
    if (store[key]) return store[key];
    sc = sc || 2; const m = store[key] = document.createElement('canvas'); m.width = Math.ceil(w * sc); m.height = Math.ceil(h * sc);
    const g = m.getContext('2d'); g.scale(sc, sc); fn(g); return m;
  }
  const grad = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, col]) => q.addColorStop(p, col)); return q; };
  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
  function smudge(g, x, y, rx, ry, col, a) {
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    q.addColorStop(0, rgba(col, a)); q.addColorStop(0.5, rgba(col, a * 0.5)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }

  /* ═══ 地球：等距圓柱貼圖投影到球面（每個像素的經緯度與明暗先算好） ═══ */
  const TW = 1024, TH = 512, GR = 180, GS = GR * 2 + 8;
  let tex = null, texReal = false, table = null, globeCv = null, lastKey = '';
  function setTex(src) {
    const m = document.createElement('canvas'); m.width = TW; m.height = TH; const g = m.getContext('2d', { willReadFrequently: true });
    g.drawImage(src, 0, 0, TW, TH); const d = g.getImageData(0, 0, TW, TH).data;
    /* 原圖海洋很暗，投影機上看不清楚：海洋、陸地分別提亮 */
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], q = d[i + 1], b = d[i + 2], w = clamp01((b - r - 6) / 22) * clamp01((150 - r) / 60);
      d[i] = lerp(Math.min(255, r * 1.18 + 14), 16 + r * 0.9, w); d[i + 1] = lerp(Math.min(255, q * 1.2 + 16), 74 + q * 1.15, w); d[i + 2] = lerp(Math.min(255, b * 1.1 + 8), 128 + b * 0.95, w);
    }
    tex = d; lastKey = '';
  }
  /* 備援：手繪大陸（經度, 緯度） */
  const CONT = [
    [[-165, 65], [-125, 70], [-95, 70], [-80, 62], [-60, 53], [-68, 45], [-80, 32], [-82, 26], [-97, 27], [-97, 18], [-84, 11], [-79, 8], [-92, 15], [-106, 22], [-117, 33], [-125, 45], [-140, 59], [-165, 58]],
    [[-78, 8], [-60, 9], [-50, 0], [-35, -7], [-40, -21], [-55, -34], [-66, -45], [-70, -54], [-75, -45], [-71, -20], [-81, -5]],
    [[-10, 36], [-9, 43], [0, 48], [8, 54], [10, 60], [22, 70], [45, 67], [70, 72], [105, 77], [140, 73], [178, 68], [162, 58], [142, 56], [130, 43], [121, 38], [121, 28], [108, 20], [106, 10], [101, 3], [98, 14], [88, 22], [80, 9], [73, 19], [60, 25], [50, 29], [57, 20], [44, 12], [34, 30], [28, 37], [14, 41], [3, 42]],
    [[-16, 15], [-9, 32], [10, 37], [32, 31], [43, 12], [51, 11], [40, -4], [35, -22], [20, -34], [13, -18], [9, 3], [-7, 5]],
    [[114, -22], [131, -12], [137, -15], [142, -11], [153, -27], [146, -39], [131, -32], [116, -35]],
    [[-55, 60], [-22, 70], [-20, 82], [-60, 82], [-70, 76]], [[110, 2], [118, 6], [117, -3], [111, -3]], [[131, -1], [148, -7], [139, -8]], [[131, 32], [141, 41], [139, 35]], [[44, -14], [50, -16], [45, -25]],
    [[-180, -90], [-180, -78], [-120, -73], [-60, -66], [0, -70], [60, -67], [120, -66], [180, -76], [180, -90]]
  ];
  function handTex() {
    const m = document.createElement('canvas'); m.width = TW; m.height = TH; const g = m.getContext('2d');
    g.fillStyle = grad(g, 0, TH, [[0, '#0a2438'], [0.5, '#04203e'], [1, '#0a2438']]); g.fillRect(0, 0, TW, TH);
    CONT.forEach((p, i) => {
      poly(g, p.map(q => [(q[0] + 180) / 360 * TW, (90 - q[1]) / 180 * TH])); g.closePath(); g.lineJoin = 'round';
      const ice = i === 5 || i === 10; g.fillStyle = g.strokeStyle = ice ? '#e4eef2' : '#5d7f3c'; g.lineWidth = 5; g.stroke(); g.fill();
      if (!ice) { g.save(); g.clip(); for (let j = 0; j < 90; j++) { const y = hash(j + 9) * TH, dry = Math.abs(Math.abs(y - 256) - 68) < 34; smudge(g, hash(j + i * 7) * TW, y, 46, 22, dry ? '#c9a566' : '#3f6b34', 0.6); } g.restore(); }
    });
    setTex(m);
  }
  function loadTex() {
    handTex();
    const im = new Image();
    im.onload = () => { try { setTex(im); texReal = true; } catch (e) { handTex(); } };
    im.src = 'assets/earth/blue_marble_july_1024.jpg';
  }
  function buildTable() {
    const n = GS * GS, row = new Int32Array(n), lon = new Float32Array(n), sh = new Float32Array(n), rim = new Float32Array(n), al = new Uint8Array(n), ti = -0.35, ct = Math.cos(ti), st = Math.sin(ti);
    for (let j = 0; j < GS; j++) for (let i = 0; i < GS; i++) {
      const k = j * GS + i; let x = (i + 0.5 - GS / 2) / GR, y = -(j + 0.5 - GS / 2) / GR; const rr = Math.hypot(x, y);
      al[k] = Math.round(255 * clamp01((1 - rr) * GR + 0.5)); if (!al[k]) continue;
      if (rr > 0.9995) { x *= 0.9995 / rr; y *= 0.9995 / rr; }
      const z = Math.sqrt(1 - x * x - y * y), X = x * ct - y * st, Y = x * st + y * ct;
      row[k] = Math.min(TH - 1, Math.floor((0.5 - Math.asin(Y) / Math.PI) * TH)) * TW; lon[k] = Math.atan2(X, z) / TAU * TW + TW;
      const dif = Math.max(0, -0.46 * x + 0.48 * y + 0.75 * z); sh[k] = 0.40 + 0.86 * Math.pow(dif, 0.85); rim[k] = Math.pow(1 - z, 3) * (0.25 + 0.75 * dif);
    }
    table = { row, lon, sh, rim, al };
  }
  function globe(c, x, y, r, t) {
    if (!tex) loadTex(); if (!table) { buildTable(); globeCv = document.createElement('canvas'); globeCv.width = globeCv.height = GS; globeCv.g = globeCv.getContext('2d'); globeCv.d = globeCv.g.createImageData(GS, GS); }
    const off = ((0.80 * TW - t * 26) % TW + TW) % TW, key = off.toFixed(2);
    if (key !== lastKey) {
      const { row, lon, sh, rim, al } = table, o = globeCv.d.data;
      for (let k = 0, n = GS * GS; k < n; k++) {
        const p = k * 4; if (!al[k]) continue;
        const f = lon[k] + off, i = f | 0, w = f - i, a = (row[k] + (i & 1023)) * 4, b = (row[k] + ((i + 1) & 1023)) * 4, s = sh[k], m = rim[k];
        o[p] = (tex[a] + (tex[b] - tex[a]) * w) * s + 90 * m; o[p + 1] = (tex[a + 1] + (tex[b + 1] - tex[a + 1]) * w) * s + 170 * m; o[p + 2] = (tex[a + 2] + (tex[b + 2] - tex[a + 2]) * w) * s + 230 * m; o[p + 3] = al[k];
      }
      globeCv.g.putImageData(globeCv.d, 0, 0); lastKey = key;
    }
    const halo = c.createRadialGradient(x, y, r * 0.94, x, y, r * 1.2); halo.addColorStop(0, 'rgba(110,205,255,0.55)'); halo.addColorStop(0.3, 'rgba(90,185,245,0.2)'); halo.addColorStop(1, 'rgba(90,185,245,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(x, y, r * 1.2, 0, TAU); c.fill();
    const q = r / GR * GS; c.imageSmoothingQuality = 'high'; c.drawImage(globeCv, x - q / 2, y - q / 2, q, q);
    smudge(c, x - r * 0.42, y - r * 0.45, r * 0.42, r * 0.34, '#ffffff', 0.2);
  }

  /* ═══ 面積板的格子（平面）：水 3 種、陸地 4 種 ═══ */
  const tile = (land, v) => cache('tile' + land + v, 40, 40, g => {
    W5.rr(g, 1, 1, 38, 38, 6); g.save(); g.clip();
    if (!land) {
      g.fillStyle = grad(g, 0, 40, [[0, '#4db7e8'], [1, '#1b6fae']]); g.fillRect(0, 0, 40, 40); g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const y = 8 + i * 8.5, d = hash(v * 9 + i) * 12; g.strokeStyle = 'rgba(224,247,255,' + (0.55 - i * 0.09) + ')'; g.lineWidth = 1.8; g.beginPath(); for (let x = -12; x <= 52; x += 2) { const Y = y + Math.sin((x + d) * 0.38) * 1.9; x < -11 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.setLineDash([13 + 5 * hash(i + v), 9]); g.lineDashOffset = d * 2; g.stroke(); }
    } else {
      const B = [['#8fb85a', '#5d8a3e'], ['#4f8a4a', '#2f6238'], ['#dcc07c', '#b98f4e'], ['#a99a78', '#6f6a4e']][v]; g.fillStyle = grad(g, 0, 40, [[0, B[0]], [1, B[1]]]); g.fillRect(0, 0, 40, 40);
      if (v === 1) for (let i = 0; i < 12; i++) { const x = 5 + (i % 4) * 10 + hash(i) * 4, y = 9 + Math.floor(i / 4) * 11; g.fillStyle = 'rgba(16,48,30,0.45)'; g.beginPath(); g.arc(x + 1.5, y + 2, 5.4, 0, TAU); g.fill(); W5.ball(g, x, y, 5.2, i % 2 ? '#5fa757' : '#4b9150'); }
      else if (v === 2) for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? 'rgba(255,240,196,0.7)' : 'rgba(140,100,50,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, 9 + i * 8); g.quadraticCurveTo(12, 2 + i * 8, 22, 9 + i * 8); g.quadraticCurveTo(32, 15 + i * 8, 42, 7 + i * 8); g.stroke(); }
      else if (v === 3) [[13, 11, 11], [27, 8, 13], [20, 20, 12]].forEach(([x, y, w]) => { poly(g, [[x, y], [x + w, y + 17], [x - w, y + 17]]); g.fillStyle = '#7d7561'; g.fill(); poly(g, [[x, y], [x + w, y + 17], [x + 1, y + 17]]); g.fillStyle = '#504b3d'; g.fill(); poly(g, [[x, y], [x + 4, y + 6], [x, y + 5], [x - 4, y + 6]]); g.fillStyle = '#f2f4ee'; g.fill(); });
      else for (let i = 0; i < 26; i++) { const x = hash(i + 5) * 40, y = 4 + hash(i + 50) * 34; g.strokeStyle = i % 2 ? '#c3e07f' : '#4b7a35'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + 1.5, y - 2); g.stroke(); }
    }
    g.fillStyle = grad(g, 0, 40, [[0, 'rgba(255,255,255,0.28)'], [0.25, 'rgba(255,255,255,0)'], [0.8, 'rgba(8,26,30,0)'], [1, 'rgba(8,26,30,0.32)']]); g.fillRect(0, 0, 40, 40); g.restore();
    W5.rr(g, 1.5, 1.5, 37, 37, 6); g.strokeStyle = 'rgba(255,255,255,0.38)'; g.lineWidth = 1.2; g.stroke();
  });
  /* 第 i 格（0..70 水，由下往上；71..99 陸地） */
  const drawTile = (c, i, x, y, w) => c.drawImage(i < 71 ? tile(0, i * 7 % 3) : tile(1, [0, 1, 2, 1, 3, 0, 2][(i * 5 + (i / 10 | 0)) % 7]), x, y, w, w);

  /* ═══ 立體方塊：總寬高 S（正面 S/1.16，往右上有厚度） ═══ */
  const KD = 0.16, FS = 1 / (1 + KD);
  function block(c, x, y, S, pal, front) {
    const f = S * FS, d = f * KD, y0 = y + d, r = f * 0.03;
    poly(c, [[x + r, y0], [x + d + r * 0.6, y], [x + d + f, y], [x + f, y0]]); c.closePath(); let q = c.createLinearGradient(x, y0, x + f, y); q.addColorStop(0, pal.top[0]); q.addColorStop(1, pal.top[1]); c.fillStyle = q; c.fill();
    poly(c, [[x + f, y0], [x + f + d, y], [x + f + d, y + f - r], [x + f, y0 + f - r]]); c.closePath(); c.fillStyle = grad(c, y, y + S, [[0, pal.side[0]], [1, pal.side[1]]]); c.fill();
    c.save(); W5.rr(c, x, y0, f, f, r); c.clip(); c.translate(x, y0); c.scale(f / 200, f / 200); front(c); c.restore();
    c.lineJoin = 'round'; c.strokeStyle = pal.edge; c.lineWidth = Math.max(0.8, S * 0.009); W5.rr(c, x, y0, f, f, r); c.stroke();
    poly(c, [[x + r, y0], [x + d + r * 0.6, y], [x + d + f, y], [x + d + f, y + f - r], [x + f, y0 + f - r]]); c.stroke(); poly(c, [[x + f, y0], [x + d + f, y]]); c.stroke();
  }
  const PAL = {
    sea: { top: ['#4fb9e6', '#8fdcf6'], side: ['#1e6fa8', '#0f3d6b'], edge: 'rgba(190,234,255,0.65)' },
    raw: { top: ['#7fd6ee', '#bff0fa'], side: ['#3f9cc0', '#23688f'], edge: 'rgba(220,246,255,0.7)' },
    fresh: { top: ['#a6f3ea', '#dcfff8'], side: ['#4fbdb8', '#2b8488'], edge: 'rgba(236,255,250,0.85)' },
    ice: { top: ['#eefaff', '#ffffff'], side: ['#a9d6ea', '#6fa9c6'], edge: 'rgba(255,255,255,0.9)' },
    land: { top: ['#8fb85a', '#b6d67c'], side: ['#6b5236', '#3d2f22'], edge: 'rgba(246,243,234,0.7)' }
  };
  /* 水的正面（200×200）：透光漸層＋交錯的光紋 */
  const WCOL = { sea: ['#3aa3dc', '#1668a8', '#0c3f74'], raw: ['#8adcf0', '#4aabcf', '#2b7ba6'], fresh: ['#b8f6ee', '#62cfc9', '#2f9198'] };
  function waterFace(g, kind) {
    const q = WCOL[kind]; g.fillStyle = grad(g, 0, 200, [[0, q[0]], [0.5, q[1]], [1, q[2]]]); g.fillRect(0, 0, 200, 200);
    smudge(g, 50, 30, 110, 60, '#ffffff', 0.34); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = 26 + i * 20, a = 0.34 - i * 0.03; g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = 3.4 - i * 0.22; const x = 26 + (i * 67 % 101), w = 46 + hash(i + 20) * 44; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.25, y - 9, x + w * 0.5, y); g.quadraticCurveTo(x + w * 0.75, y + 9, x + w, y); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.5)'; W5.rr(g, 12, 14, 9, 84, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; W5.rr(g, 12, 106, 9, 20, 4.5); g.fill();
  }
  const cubeSm = kind => cache('sm' + kind, 48, 48, g => block(g, 0.8, 0.8, 46.4, PAL[kind], q => waterFace(q, kind)));
  const small = (c, kind, x, y, w) => c.drawImage(cubeSm(kind), x, y, w, w);

  /* 冰的正面：左右兩塊合起來是一幅（400×200）——冰原、冰崖、後方高山的冰川 */
  const icePano = () => cache('icePano', 400, 200, g => {
    g.fillStyle = grad(g, 0, 130, [[0, '#2f6f92'], [0.6, '#8cc3d9'], [1, '#dcf0f4']]); g.fillRect(0, 0, 400, 200);
    /* 高山與冰川 */
    [[238, 74, 60, 0], [372, 60, 66, 1], [306, 22, 92, 2]].forEach(([x, y, w, k]) => {
      const b = 124, R = [[x, y]], F = [[x, y]]; for (let i = 1; i <= 7; i++) { R.push([x + w * i / 7 + (hash(i + k * 9) - 0.5) * 9, y + (b - y) * i / 7]); F.push([x - w * i / 7 + (hash(i + k * 5 + 40) - 0.5) * 9, y + (b - y) * i / 7]); }
      const mid = [[x + 5, y + 18], [x - 5, y + 36], [x + 9, y + 60], [x + 2, b]];
      poly(g, F.concat(mid.slice().reverse())); g.closePath(); g.fillStyle = grad(g, y, b, [[0, '#ffffff'], [0.6, '#dfeef4'], [1, '#b4d0dc']]); g.fill();
      poly(g, R.concat(mid.slice().reverse())); g.closePath(); g.fillStyle = grad(g, y, b, [[0, '#9fc2d4'], [1, '#5f8ba3']]); g.fill();
      for (let i = 0; i < 9; i++) { const e = i % 2 ? 1 : -1, v = 0.35 + hash(i + k * 11) * 0.55, X = x + e * w * v * (0.3 + 0.5 * hash(i + 3)), Y = y + (b - y) * v; poly(g, [[X, Y - 9], [X + 5, Y + 4], [X - 1, Y + 9], [X - 5, Y + 2]]); g.fillStyle = 'rgba(70,88,98,0.6)'; g.fill(); }
    });
    g.beginPath(); g.moveTo(300, 60); g.bezierCurveTo(318, 78, 286, 92, 300, 128); g.lineTo(346, 128); g.bezierCurveTo(330, 100, 336, 84, 312, 60); g.closePath(); g.fillStyle = grad(g, 60, 128, [[0, '#ffffff'], [1, '#c2e6f3']]); g.fill();
    /* 厚厚的冰原 */
    g.beginPath(); g.moveTo(0, 74); g.bezierCurveTo(60, 56, 150, 62, 214, 92); g.bezierCurveTo(270, 114, 340, 116, 400, 110); g.lineTo(400, 142); g.lineTo(0, 142); g.closePath(); g.fillStyle = grad(g, 62, 142, [[0, '#ffffff'], [0.6, '#e6f4f9'], [1, '#bfdfec']]); g.fill();
    for (let i = 0; i < 16; i++) smudge(g, hash(i + 4) * 400, 90 + hash(i + 14) * 40, 40, 4, i % 2 ? '#8fbdd2' : '#ffffff', 0.5);
    /* 冰崖：垂直面透藍、有裂縫 */
    const top = x => 128 + Math.sin(x * 0.05) * 4 + (hash(Math.floor(x / 13)) - 0.5) * 7, bot = x => 168 + Math.sin(x * 0.03 + 1) * 3;
    g.beginPath(); g.moveTo(0, top(0)); for (let x = 0; x <= 400; x += 4) g.lineTo(x, top(x)); for (let x = 400; x >= 0; x -= 8) g.lineTo(x, bot(x)); g.closePath(); g.fillStyle = grad(g, 124, 170, [[0, '#d9f3fc'], [0.5, '#8fd0ea'], [1, '#4a9fc8']]); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 46; i++) { const x = hash(i + 80) * 400; g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.7)' : 'rgba(38,112,152,0.5)'; g.lineWidth = 1 + hash(i) * 2.2; g.beginPath(); g.moveTo(x, 122); g.lineTo(x + (hash(i + 7) - 0.5) * 8, 148); g.lineTo(x + (hash(i + 9) - 0.5) * 12, 172); g.stroke(); } g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); for (let x = 0; x <= 400; x += 4) x ? g.lineTo(x, top(x)) : g.moveTo(x, top(x)); g.stroke();
    /* 海面倒影 */
    g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 400; x += 8) g.lineTo(x, bot(x)); g.lineTo(400, 200); g.closePath(); g.fillStyle = grad(g, 166, 200, [[0, '#5fb2d0'], [1, '#1c5f86']]); g.fill();
    for (let i = 0; i < 36; i++) { const x = hash(i + 200) * 400, y = 174 + hash(i + 240) * 24, w = 8 + hash(i) * 22; g.strokeStyle = 'rgba(232,250,255,0.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
    /* 方塊本身的冰光澤 */
    [0, 200].forEach(o => { poly(g, [[o + 14, 0], [o + 60, 0], [o, 86], [o, 22]]); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fill(); poly(g, [[o + 74, 0], [o + 88, 0], [o, 124], [o, 104]]); g.closePath(); g.fill(); });
  }, 3);
  /* 結冰：冰面由下往上長，邊緣是鋸齒的冰晶 */
  function iceBlock(c, x, y, S, side, k, t) {
    if (k <= 0) return block(c, x, y, S, PAL.fresh, g => freshFront(g, t));
    const f = ease(k), A = PAL.fresh, B = PAL.ice, m = (p, q) => p.map((v, i) => mix(v, q[i], f)), lv = 212 - 232 * f;
    block(c, x, y, S, { top: m(A.top, B.top), side: m(A.side, B.side), edge: B.edge }, g => {
      if (f < 1) freshFront(g, t);
      const e = i => lv + (i % 2 ? 11 : -7) * (0.5 + hash(i + side * 30)), N = 16;
      g.save(); g.beginPath(); g.moveTo(0, 201); for (let i = 0; i <= N; i++) g.lineTo(i * 200 / N, e(i)); g.lineTo(200, 201); g.closePath(); g.clip(); g.drawImage(icePano(), -200 * side, 0, 400, 200); g.restore();
      if (f < 0.99) { g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= N; i++) i ? g.lineTo(i * 200 / N, e(i)) : g.moveTo(0, e(0)); g.stroke(); }
      else for (let i = 0; i < 5; i++) { const b = Math.max(0, Math.sin(t * 1.5 + i * 2.3 + side)); star(g, 20 + hash(i + side * 9 + 60) * 160, 70 + hash(i + side * 9 + 70) * 90, 9 * b, b); }
    });
  }
  function star(g, x, y, r, a) { if (r < 1) return; g.save(); g.globalAlpha *= a; g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); g.restore(); }
  function freshFront(g, t) {
    g.drawImage(cache('ff', 200, 200, q => waterFace(q, 'fresh')), 0, 0, 200, 200); g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y = 30 + i * 25, x = 60 + Math.sin(t * 0.7 + i * 1.9) * 14 + (i * 53 % 97) - 34, w = 60; g.strokeStyle = 'rgba(255,255,255,' + (0.2 + 0.16 * Math.sin(t * 1.4 + i)) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 4, y - 8, x + w / 2, y); g.quadraticCurveTo(x + w * 0.75, y + 8, x + w, y); g.stroke(); }
  }

  /* 可取用的水（200×200）：山上的河 → 湖，地面下的顆粒孔隙裡有地下水 */
  const RIV = [[62, 50], [70, 58], [56, 66], [66, 75], [90, 82], [98, 90], [116, 96], [138, 99]];
  const rivAt = v => { const q = clamp01(v) * (RIV.length - 1), i = Math.min(RIV.length - 2, q | 0); return mixP(RIV[i], RIV[i + 1], q - i); };
  const table_ = x => 134 - 8 * Math.cos(x * 0.02) + (x > 110 ? -(x - 110) * 0.13 : 0);     /* 地下水面 */
  const sceneImg = () => cache('scene', 200, 200, g => {
    g.fillStyle = grad(g, 0, 70, [[0, '#3f86a8'], [1, '#d3ecea']]); g.fillRect(0, 0, 200, 200);
    [[150, 24, 16], [176, 17, 11], [30, 16, 12]].forEach(([x, y, r]) => { for (let i = 0; i < 5; i++) smudge(g, x + (i - 2) * r * 0.7, y + (i % 2) * 3, r, r * 0.62, '#ffffff', 0.7); });
    [[120, 34, 52, '#7fa3a4'], [180, 38, 50, '#7598a0'], [20, 30, 48, '#6f949c'], [64, 14, 54, '#5d7f80']].forEach(([x, y, w, col], k) => {
      poly(g, [[x, y], [x + w * 0.4, y + 20], [x + w, 74], [x - w, 74], [x - w * 0.45, y + 23]]); g.closePath(); g.fillStyle = grad(g, y, 74, [[0, mix(col, '#ffffff', 0.35)], [1, col]]); g.fill();
      poly(g, [[x, y], [x + w * 0.4, y + 20], [x + w, 74], [x + 6, 74], [x - 4, y + 24]]); g.closePath(); g.fillStyle = 'rgba(22,52,60,0.3)'; g.fill();
      if (k === 3) { poly(g, [[x, y], [x + 11, y + 11], [x + 5, y + 10], [x + 1, y + 17], [x - 5, y + 10], [x - 12, y + 13]]); g.closePath(); g.fillStyle = '#fbfdfb'; g.fill(); }
    });
    /* 地表 */
    g.beginPath(); g.moveTo(0, 62); g.bezierCurveTo(50, 50, 120, 62, 200, 68); g.lineTo(200, 118); g.lineTo(0, 118); g.closePath(); g.fillStyle = grad(g, 54, 114, [[0, '#7fae62'], [1, '#a6cc62']]); g.fill();
    for (let i = 0; i < 26; i++) smudge(g, hash(i + 6) * 200, 64 + hash(i + 16) * 40, 20, 4, i % 2 ? '#5c8c44' : '#d2e88a', 0.45);
    /* 河道 */
    const river = (w0, w1, col) => { g.lineCap = 'round'; g.strokeStyle = col; for (let i = 0; i < 90; i++) { const a = rivAt(i / 90), b = rivAt((i + 1) / 90); g.lineWidth = lerp(w0, w1, i / 90); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } };
    river(4, 17, '#5e7d3c'); river(2.6, 13, '#2f93c4'); river(1.4, 7, '#6fcdf0');
    /* 樹 */
    [[18, 88, 9], [32, 98, 11], [12, 102, 10], [112, 74, 6], [126, 78, 7], [184, 78, 8], [170, 74, 6], [44, 82, 6]].forEach(([x, y, r]) => { g.fillStyle = 'rgba(30,60,30,0.35)'; g.beginPath(); g.ellipse(x + 3, y + 1, r, r * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = '#6b4a2e'; g.fillRect(x - 1, y - r * 0.7, 2, r * 0.8); W5.ball(g, x, y - r * 1.2, r * 0.8, '#4f9350'); });
    /* 剖面：表土、含水的砂礫、岩盤 */
    g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(50, 106, 90, 108, 112, 106); g.bezierCurveTo(124, 126, 170, 130, 200, 122); g.lineTo(200, 200); g.lineTo(0, 200); g.closePath(); g.save(); g.fillStyle = '#b48d5b'; g.fill(); g.clip();
    g.fillStyle = grad(g, 104, 126, [[0, '#6b4a2c'], [1, 'rgba(120,86,52,0)']]); g.fillRect(0, 100, 200, 30);
    g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 200; x += 5) g.lineTo(x, table_(x)); g.lineTo(200, 200); g.closePath(); g.fillStyle = grad(g, 124, 184, [[0, '#3fa9d8'], [1, '#1f6fa4']]); g.fill();
    for (let r = 0; r < 9; r++) for (let i = 0; i < 24; i++) { const x = i * 8.8 + (r % 2) * 4.4 + (hash(i + r * 31) - 0.5) * 2.5, y = 116 + r * 7.9 + (hash(i * 3 + r * 17) - 0.5) * 2, R = 2.7 + hash(i + r * 13) * 1.1; if (y > 184) continue; g.fillStyle = mix(['#d9b887', '#c79f6b', '#e6cfa4'][(i + r * 2) % 3], '#5b4630', y > table_(x) ? 0.18 : 0); g.beginPath(); g.ellipse(x, y, R * 1.15, R, hash(i) * 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,248,226,0.45)'; g.beginPath(); g.arc(x - R * 0.3, y - R * 0.35, R * 0.32, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 200; x += 10) g.lineTo(x, 183 + Math.sin(x * 0.06) * 2); g.lineTo(200, 200); g.closePath(); g.fillStyle = grad(g, 180, 200, [[0, '#6a5a4a'], [1, '#40362d']]); g.fill();
    g.restore();
    g.strokeStyle = '#c4e57e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(50, 106, 90, 108, 112, 106); g.stroke();
    /* 湖：上面是水面橢圓，剖面是湖盆 */
    g.beginPath(); g.moveTo(112, 106); g.bezierCurveTo(124, 126, 170, 130, 201, 122); g.lineTo(201, 106); g.closePath(); g.fillStyle = grad(g, 104, 128, [[0, '#3fa5d6'], [1, '#17598c']]); g.fill();
    g.beginPath(); g.moveTo(112, 106); g.bezierCurveTo(118, 92, 160, 88, 201, 91); g.lineTo(201, 106); g.closePath(); g.fillStyle = grad(g, 89, 106, [[0, '#a8e4f4'], [1, '#4fb6e0']]); g.fill();
    g.strokeStyle = 'rgba(240,252,255,0.9)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(112, 106); g.lineTo(201, 106); g.stroke();
  }, 4);
  function sceneFront(g, t, k) {
    if (k < 1) freshFront(g, t); if (k <= 0) return;
    g.save(); g.globalAlpha *= k; g.drawImage(sceneImg(), 0, 0, 200, 200); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const v = ((i / 9 + t * 0.11) % 1), a = rivAt(v), b = rivAt(v + 0.05); g.strokeStyle = 'rgba(255,255,255,' + 0.85 * Math.sin(v * Math.PI) + ')'; g.lineWidth = 0.7 + v * 1.7; const o = (hash(i) - 0.5) * 5 * v; g.beginPath(); g.moveTo(a[0], a[1] + o); g.lineTo(b[0], b[1] + o); g.stroke(); }
    for (let i = 0; i < 7; i++) { const x = 130 + i * 9.5 + Math.sin(t * 0.8 + i) * 3, y = 95 + (i * 5 % 9), b = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.7); g.strokeStyle = 'rgba(255,255,255,' + 0.75 * b + ')'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y); g.stroke(); }
    g.restore();
  }

  /* ═══ 100 個水方塊的三種排法：20×5 滿版 → 20×5 縮小 → 10×10；最後 3 個（97～99）是淡水 ═══ */
  const pos2 = i => [30 + (i / 5 | 0) * 45, 285 + (4 - i % 5) * 45, 45], pos3 = i => [30 + (i / 5 | 0) * 30, 372 + (4 - i % 5) * 30, 30], pos4 = i => { const q = i / 5 | 0; return [40 + (q % 10) * 27, 160 + (4 - i % 5 + (q < 10 ? 5 : 0)) * 27, 27]; };   /* 右半排疊到左半排上面 */
  /* 3 個大方塊：步 3 的位置、總結的位置 */
  const BIG3 = i => [342 + i * 198, 128, 188], BIG4 = i => [350 + i * 198, 208, 188], ZOOM = [300, 112, 370];
  const slot = (c, p, a) => withA(c, a, () => { c.strokeStyle = FRESH; c.lineWidth = 1.6; c.setLineDash([4, 3]); W5.rr(c, p[0] + 2, p[1] + 2, p[2] - 5, p[2] - 5, 3); c.stroke(); });
  /* 由空格子拉到大方塊的放大視線 */
  function cone(c, a, s0, s1, b0, b1) {
    withA(c, a, () => { const q = c.createLinearGradient(s0[0], s0[1], b1[0], b1[1]); q.addColorStop(0, rgba(FRESH, 0.34)); q.addColorStop(1, rgba(FRESH, 0.05)); poly(c, [s0, b0, b1, s1]); c.closePath(); c.fillStyle = q; c.fill(); c.strokeStyle = rgba(FRESH, 0.55); c.lineWidth = 1.6; c.setLineDash([7, 6]); poly(c, [s0, b0]); c.stroke(); poly(c, [s1, b1]); c.stroke(); });
  }

  /* 海水放大圈：35 顆鹽類微粒均勻散在水裡、慢慢漂 */
  function lens(c, k, t) {
    if (k <= 0.01) return; const x = 838, y = 150, r = 106 * k, sx = 727, sy = 352;
    withA(c, k, () => {
      const a = Math.atan2(y - sy, x - sx), nx = -Math.sin(a), ny = Math.cos(a); poly(c, [[sx + nx * 9, sy + ny * 9], [x + nx * r, y + ny * r], [x - nx * r, y - ny * r], [sx - nx * 9, sy - ny * 9]]); c.closePath(); c.fillStyle = 'rgba(190,234,255,0.16)'; c.fill();
      c.strokeStyle = WHITE; c.lineWidth = 2.5; W5.rr(c, sx - 19, sy - 19, 38, 38, 5); c.stroke();
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = grad(c, y - r, y + r, [[0, '#4db4e6'], [0.5, '#1c74b2'], [1, '#0e3f73']]); c.fillRect(x - r, y - r, r * 2, r * 2);
      for (let i = 0; i < 4; i++) { const X = x - 90 + i * 52 + Math.sin(t * 0.4 + i) * 10; poly(c, [[X, y - r], [X + 22, y - r], [X - 18, y + r], [X - 70, y + r]]); c.closePath(); c.fillStyle = 'rgba(214,244,255,0.09)'; c.fill(); }
      for (let i = 0; i < 35; i++) {
        const R = 97 * Math.sqrt((i + 0.5) / 35), g = i * 2.39996 + t * 0.05, X = x + Math.cos(g) * R + Math.sin(t * 0.9 + i * 1.7) * 5, Y = y + Math.sin(g) * R + Math.cos(t * 0.8 + i * 2.3) * 5;
        W5.ball(c, X, Y, 4.6, '#f3f0e4');
      }
      c.restore(); c.strokeStyle = '#e9f7ff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(20,70,104,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, Math.max(0, r - 3.5), 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, Math.max(0, r - 13), 3.5, 4.4); c.stroke();
    });
  }
  function backdrop(c) {
    c.drawImage(cache('bg', 960, 540, g => { g.fillStyle = C.bg; g.fillRect(0, 0, 960, 540); smudge(g, 480, 250, 620, 380, '#24544a', 0.6); for (let i = 0; i < 60; i++) smudge(g, hash(i + 2) * 960, hash(i + 90) * 540, 90, 14, '#f6f3ea', 0.012); }, 1), 0, 0, 960, 540);
  }

  W5.register('ewDist', {
    canvas: 'wdCanvas', steps: [8, 9, 8, 9.5],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t;
      backdrop(c);
      const m2 = n === 1 ? 0 : n === 2 ? E(u, 0, 1.4) : 1, m3 = n < 3 ? 0 : n === 3 ? E(u, 0, 1.2) : 1;
      const zoom = n === 4 ? E(u, 0, 1.3) * (1 - E(u, 5, 1.2)) : 0, end = n === 4 ? E(u, 5, 1.2) : 0, reflow = n === 4 ? E(u, 4.2, 1.2) : 0;

      /* ── 100 個水方塊 ── */
      if (n >= 2) {
        const seaK = i => (n > 2 ? 1 : E(u, 4.1 + (i / 97) * 0.9, 0.35));
        for (let i = 0; i < 100; i++) {
          const fresh = i >= 97; let p = mixP(pos2(i), pos3(i), m3); if (reflow > 0) p = mixP(p, pos4(i), reflow);
          if (n === 2) {
            const st = 1.3 + (i * 37 % 100) * 0.017, k = E(u, st, 0.9); if (u < st) continue;
            const a = hash(i + 5) * TAU, q = Math.sqrt(hash(i + 55)) * 48, X = lerp(88 + Math.cos(a) * q, p[0], k), Y = lerp(108 + Math.sin(a) * q, p[1], k) - Math.sin(k * Math.PI) * 46, w = lerp(7, 45, k);
            const v = seaK(i); withA(c, clamp01(k * 6), () => { small(c, 'raw', X, Y, w); if (fresh) withA(c, E(u, 5, 0.4), () => small(c, 'fresh', X, Y, w)); else if (v > 0) withA(c, v, () => small(c, 'sea', X, Y, w)); });
          } else if (!fresh) small(c, 'sea', p[0], p[1], p[2]);
          else slot(c, p, n === 3 ? E(u, 0.8, 0.6) : 1);
        }
        if (n === 2) { const g = E(u, 5.1, 0.5); withA(c, g * (0.65 + 0.35 * Math.sin(u * 4)), () => { c.strokeStyle = YEL; c.lineWidth = 3.5; W5.rr(c, 883, 282, 48, 138, 7); c.stroke(); }); }
      }

      /* ── 左上：地球＋面積板（步 1 很大，之後縮到角落一直留著） ── */
      const G = mixP(mixP([232, 262, 168], [88, 108, 64], m2), [52, 58, 37], m3), B = mixP(mixP([506, 78, 42], [166, 50, 11.8], m2), [100, 20, 7.6], m3);
      if (n === 1) for (let i = 0; i < 100; i++) withA(c, 0.5, () => { c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 1.4; W5.rr(c, B[0] + (i % 10) * 42 + 2, B[1] + (i / 10 | 0) * 42 + 2, 38, 38, 6); c.stroke(); });
      globe(c, G[0], G[1], G[2], t);
      for (let i = 0; i < 100; i++) {
        const X = B[0] + (i % 10) * B[2], Y = B[1] + (9 - (i / 10 | 0)) * B[2], w = B[2] * 0.95;
        if (n > 1) { drawTile(c, i, X, Y, w); continue; }
        /* 從地球表面一片片攤開 */
        const st = -0.5 + i * 0.036, k = E(u, st, 1); if (u < st) continue;
        const a = hash(i + 5) * TAU, q = Math.sqrt(hash(i + 55)) * 140, z = lerp(15, w, k);
        withA(c, clamp01(k * 5 + 0.1), () => drawTile(c, i, lerp(G[0] + Math.cos(a) * q, X, k), lerp(G[1] + Math.sin(a) * q, Y, k) - Math.sin(k * Math.PI) * 60, z));
      }

      if (n === 1 || (n === 2 && u < 0.6)) {
        const o = n === 1 ? 1 : 1 - E(u, 0, 0.5), f = (a, d) => (n === 1 ? E(u, a, d || 0.6) : 1) * o;
        T(c, o, L('地球表面', 'Earth’s surface'), 232, 44, WHITE, 32);
        T(c, o, L('攤成 100 格，比面積', '100 tiles: compare area'), 716, 44, YEL, 28, 'center', 440);
        pop(c, f(3.1), 716, 351, () => P(c, 1, L('水 71 格', 'Water: 71'), 716, 351, SEA, 56));
        pop(c, f(4.4), 716, 138, () => P(c, 1, L('陸地 29 格', 'Land: 29'), 716, 138, LAND, 40));
        pop(c, f(5.2), 232, 490, () => T(c, 1, L('71% 是水', '71% is water'), 232, 490, SEA, 62));
      }
      if (n === 2) {
        T(c, E(u, 3.1), L('面積：71% 是水', 'Area: 71% water'), 158, 210, SEA, 26, 'center', 270);
        T(c, E(u, 0.9), L('把地球上所有的水集合起來', 'Gather all of Earth’s water'), 512, 44, WHITE, 30, 'center', 420);
        P(c, E(u, 1.5), L('換一個 100：這次比水量', 'A new 100: amount of water'), 512, 94, YEL, 26, 'center', 420);
        pop(c, E(u, 4.9), 410, 398, () => P(c, 1, L('海水 約 97%', 'Seawater: about 97%'), 410, 398, SEA, 64, 'center', 560));
        lens(c, E(u, 5.8, 0.8), t);
        T(c, E(u, 6.3), L('平均鹽度約 35‰', 'Avg. salinity: about 35‰'), 512, 158, WHITE, 40, 'center', 412);
        T(c, E(u, 6.9), L('每 1000 公克海水', 'Every 1000 g of seawater'), 512, 206, WHITE, 26, 'center', 412);
        T(c, E(u, 6.9), L('約有 35 公克鹽類溶在裡面', 'has about 35 g of dissolved salts'), 512, 242, WHITE, 26, 'center', 412);
      }
      if (n === 3 || (n === 4 && u < 0.6)) {
        const o3 = n === 3 ? 1 : 1 - E(u, 0, 0.5), o = E(u, 0.9) * o3;
        if (n === 3) lens(c, 1 - E(u, 0, 0.5), t);
        T(c, n === 3 ? o : o3, L('地表面積', 'Surface area'), 188, 42, WHITE, 22, 'left', 146);
        T(c, n === 3 ? o : o3, L('71% 是水', '71% water'), 188, 74, SEA, 24, 'left', 146);
      }

      /* ── 3 個淡水方塊 ── */
      if (n >= 3) {
        const frz = i => (n === 4 ? 1 : clamp01((u - 3.2 - i * 0.25) / 1.7));
        const at = i => { if (n === 3) return mixP(pos2(97 + i), BIG3(i), E(u, 0.3 + (2 - i) * 0.18, 1.2)); const p = mixP(BIG3(i), BIG4(i), end); return i === 2 ? mixP(p, ZOOM, zoom) : p; };
        const A = at(0), D = at(2), g3 = n === 3 ? E(u, 1.5) : 1;
        if (n === 3 || end < 0.5) { const p = pos3(99), a = g3 * (n === 3 ? 1 : 1 - E(u, 0, 0.6)); cone(c, a, [p[0], p[1] + 2], [p[0] + 28, p[1] + 2], [342, 316], [900, 316]); }
        cone(c, E(u, 6.1) * (n === 4 ? 1 : 0), [309, 162], [309, 239], [350, 234], [350, 396]);
        if (n === 3) {
          const e = E(u, 1.3); pop(c, e, 168, 200, () => { T(c, 1, L('剩下約 3%', 'About 3% left'), 168, 188, FRESH, 50, 'center', 300); T(c, 1, L('是淡水', 'is fresh water'), 168, 246, WHITE, 36, 'center', 300); });
          T(c, e, L('海水 約 97%', 'Seawater: about 97%'), 794, 447, SEA, 40, 'center', 290);
        } else if (u < 0.6) { const o = 1 - E(u, 0, 0.5); T(c, o, L('剩下約 3%', 'About 3% left'), 168, 188, FRESH, 50, 'center', 300); T(c, o, L('是淡水', 'is fresh water'), 168, 246, WHITE, 36, 'center', 300); T(c, o, L('海水 約 97%', 'Seawater: about 97%'), 794, 447, SEA, 40, 'center', 290); }
        for (let i = 0; i < 2; i++) { const p = at(i); iceBlock(c, p[0], p[1], p[2], i, frz(i), t); }
        if (n === 3 || u < 0.6) {
          const o = n === 3 ? 1 : 1 - E(u, 0, 0.5), a = n === 3 ? E(u, 4.4) : 1, b = n === 3 ? E(u, 5.1) : 1, d = n === 3 ? E(u, 6) : 1;
          T(c, a * o, L('約 2% 是冰', 'About 2% is ice'), 532, 48, ICE, 46, 'center', 390);
          T(c, b * o, L('南極、格陵蘭、高山', 'Antarctica, Greenland, mountains'), 532, 98, WHITE, 26, 'center', 400);
          T(c, d * o, L('還剩約 1%', 'About 1% left'), 836, 72, YEL, 34, 'center', 200);
        }
        withA(c, zoom * 0.86, () => { c.fillStyle = C.bg; c.fillRect(0, 5, 960, 535); });
        const sk = n === 4 ? E(u, 0.5, 1) : 0, Fp = PAL.fresh, Lp = PAL.land, mx = (p, q) => p.map((v, i) => mix(v, q[i], sk));
        block(c, D[0], D[1], D[2], { top: mx(Fp.top, Lp.top), side: mx(Fp.side, Lp.side), edge: Lp.edge }, g => sceneFront(g, t, sk));
        if (n === 4) {
          const out = 1 - E(u, 4.8, 0.4), f = ZOOM[2] * FS, X = v => ZOOM[0] + f * v / 200, Y = v => ZOOM[1] + f * KD + f * v / 200;
          T(c, E(u, 0.8) * out, L('人類能直接取用的只有約 1%', 'Only about 1% is directly usable'), 480, 58, YEL, 46, 'center', 880);
          [[1.6, L('河流', 'Rivers'), 170, 232, 62, 70, SEA], [2.4, L('湖泊', 'Lakes'), 800, 300, 172, 100, SEA], [3.2, L('地下水', 'Groundwater'), 160, 424, 36, 158, SEA]].forEach(([a, str, x, y, px, py, col]) => {
            const k = E(u, a, 0.5) * out; withA(c, k, () => { const e = x < 480 ? 1 : -1, x0 = x + e * 60, x1 = lerp(x0, X(px), E(u, a, 0.7)), y1 = lerp(y, Y(py), E(u, a, 0.7)); c.lineCap = 'round'; c.strokeStyle = 'rgba(13,32,26,0.8)'; c.lineWidth = 6; poly(c, [[x0, y], [x1, y1]]); c.stroke(); c.strokeStyle = YEL; c.lineWidth = 3; c.stroke(); c.fillStyle = YEL; c.beginPath(); c.arc(x1, y1, 6, 0, TAU); c.fill(); });
            pop(c, k, x, y, () => P(c, 1, str, x, y, col, 36, 'center', 260));
          });
          /* 總結 */
          const e = E(u, 5.9);
          T(c, e, L('地球表面：71% 是水（比面積）', 'Earth’s surface: 71% water (area)'), 192, 58, SEA, 32, 'left', 740);
          withA(c, e, () => { c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2; c.setLineDash([10, 8]); poly(c, [[30, 109], [930, 109]]); c.stroke(); });
          T(c, e, L('所有的水（比水量）', 'All water (amount)'), 175, 136, YEL, 26, 'center', 290);
          T(c, e, L('3 格淡水，放大看', '3 cubes of fresh water, enlarged'), 640, 172, FRESH, 26, 'center', 560);
          [[6.3, 175, '97%', L('海水', 'Seawater'), SEA], [6.8, 548, '2%', L('冰', 'Ice'), ICE], [7.3, 833, '1%', L('可直接取用', 'Directly usable'), YEL]].forEach(([a, x, num, nm, col]) => pop(c, E(u, a), x, 470, () => { T(c, 1, L('約 ', '~') + num, x, 466, col, 54); T(c, 1, nm, x, 514, WHITE, 28, 'center', 220); }));
        }
      }
    }
  });
  loadTex();
  window.__ewDistTex = () => texReal;
})();
