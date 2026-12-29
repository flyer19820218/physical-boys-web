/* earth_water_1｜ssDraw「一直抽地下水會怎樣？」濱海平原實景大剖面（只換畫圖；狀態 SSS、節奏 ssTick、按鈕都沿用頁面）。
   砂土層整塊跟著下沉、黏土層被壓扁（下沉量全部來自黏土層）、砂礫層與岩盤不動。
   井管底部固定在深處的砂礫層，所以地面下沉後井管會凸出來（雲林、彰化常見的真實景象）。
   下沉量 sub(x)＝最大下沉 × SSS.C × 碗形；放大畫，畫面上有標示。鹹水楔的尖端用頁面的 ssToe()，與「井水變鹹」同一個判斷。 */
(function () {
  'use strict';
  if (typeof SSS === 'undefined' || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const sm = (a, b, v) => ease((v - a) / (b - a)), L_ = (zh, en) => tr(zh, en);
  const W = 960, H = 500, SC = 2, WX = SS.WX, COAST = SS.COAST, CYAN = '#6fe0ff', PINK = '#ff9cc4', SALT = '#7df0c0';
  const CT = 262, CB = 346, RB = 452, SEA = 222, TIDE = 8, SMAX = 54, DZ = 44, PIPE = 443;   /* 黏土頂、黏土底、岩盤頂、平均海面、潮差、最大下沉、地面縱深、井底 */
  const HA = 392, HB = 700;                                                                 /* 兩棟房子 */

  /* ═══ 幾何 ═══ */
  const G0 = x => x <= COAST ? 196 + x / COAST * 10 : 206 + (x - COAST) * 0.33;
  const bowl = x => Math.exp(-Math.pow((Math.min(x, COAST) - WX) / 240, 2));
  const Cq = () => Math.round(SSS.C * 100) / 100;                                             /* 每 1%（約半像素）重合成一次地層，省運算 */
  const sub = x => SMAX * Cq() * bowl(x), G = x => G0(x) + sub(x), clayTop = x => CT + sub(x);
  const base = x => Math.max(lerp(210, SEA, sm(420, COAST, x)), G(x) + 12 * (1 - sm(700, COAST, x)));
  const WT = x => { const f = 1 - sm(600, COAST, x), b = base(x); return Math.min(RB - 14, b + (RB - 20 - base(WX)) * Math.exp(-Math.abs(x - WX) / 125) * (0.35 + 0.65 * f) * (1 - sm(730, COAST, x)) * SSS.D); };
  const persp = (x, z) => 560 + (x - 560) * (1 - 0.3 * z);                                    /* 地面往遠處收 */

  /* ═══ 工具 ═══ */
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, col]) => q.addColorStop(p, col)); return q; };
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const canvas = (w, h, sc) => { sc = sc || SC; const m = document.createElement('canvas'); m.width = w * sc; m.height = h * sc; const g = m.getContext('2d'); g.scale(sc, sc); return [m, g]; };
  const trace = (c, f, x0, x1, first) => { for (let x = x0; ; x = Math.min(x1, x + 4)) { first ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); first = false; if (x >= x1) break; } };
  const n1 = x => { const i = Math.floor(x); return lerp(hash(i), hash(i + 1), ease(x - i)); };
  const store = {};

  /* ═══ 遠景（不動）：遠山、遠處平原、海平線 ═══ */
  function backdrop() {
    const [m, g] = canvas(W, 300);
    g.fillStyle = vg(g, 0, 165, [[0, '#1d5674'], [0.6, '#5f9fb4'], [1, '#bcd9d8']]); g.fillRect(0, 0, W, 300);
    [['#6b98a3', 128, 34, 95], ['#4f8580', 143, 24, 60]].forEach(([col, y, a, w], j) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= 690; x += 3) g.lineTo(x, lerp(y, 156, sm(330, 670, x)) - a * (1 - sm(380, 690, x)) * (n1(x / w + j * 9) + 0.4 * n1(x / w * 2.7 + 20) - 0.35)); g.lineTo(690, 200); g.closePath(); g.fill(); });
    g.fillStyle = vg(g, 148, 250, [[0, '#8fb79a'], [0.25, '#7aa968'], [1, '#5c8f4c']]); g.fillRect(0, 150, W, 150);
    for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(50,96,58,0.35)'; g.lineWidth = 1.4; g.beginPath(); const y = 154 + i * i * 1.25; g.moveTo(0, y); g.lineTo(760, y); g.stroke(); }
    for (let i = 0; i < 70; i++) { const x = hash(i + 4) * 690, y = 153 + hash(i + 44) * 3; g.fillStyle = 'rgba(62,108,84,0.75)'; g.beginPath(); g.ellipse(x, y, 5 + hash(i) * 8, 2.5 + hash(i + 7) * 2, 0, 0, TAU); g.fill(); }
    g.fillStyle = vg(g, 150, 230, [[0, '#9fcbd6'], [0.3, '#5aa9c8'], [1, '#2f8dc0']]); poly(g, [[W, 150], [650, 150], [736, 240], [W, 240]]); g.fill();
    return m;
  }
  /* 地面帶（會下沉）：田、魚塭、道路、沙灘；座標以「前緣＝y 60」存放 */
  function surface() {
    const [m, g] = canvas(W, 64), q = (x, z) => [persp(x, z), 60 - z * DZ];
    g.fillStyle = vg(g, 14, 62, [[0, '#86b36b'], [1, '#6fa84c']]); g.fillRect(0, 16, W, 48);
    const rows = [[0.27, 0.6], [0.63, 0.98]], cols = ['#93c05a', '#6da850', '#b3c763', '#5c9a4a', '#a3bd58'];
    rows.forEach(([z0, z1], r) => { for (let i = 0; i < 12; i++) { const x0 = -190 + i * 84 + r * 30, x1 = x0 + 79; if (x1 > 772) continue;
      const pond = (i * 5 + r * 3) % 7 < 2, P = [q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)];
      g.fillStyle = pond ? '#4e9fb8' : cols[(i * 3 + r) % 5]; poly(g, P); g.fill(); g.strokeStyle = pond ? '#c9bf9c' : 'rgba(56,92,44,0.7)'; g.lineWidth = pond ? 1.8 : 1.1; g.stroke();
      if (pond) { g.strokeStyle = 'rgba(232,248,250,0.75)'; g.lineWidth = 1.2; for (let k = 0; k < 5; k++) { const a = q(lerp(x0 + 12, x1 - 22, hash(i * 9 + k)), lerp(z0 + 0.05, z1 - 0.05, hash(i * 5 + k + 60))); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + 9, a[1]); g.stroke(); } }
      else for (let k = 1; k < 7; k++) { const a = q(lerp(x0, x1, k / 7), z0), b = q(lerp(x0, x1, k / 7), z1); g.strokeStyle = 'rgba(48,92,40,0.32)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } });
    g.fillStyle = '#a7a79c'; poly(g, [q(-200, 0.15), q(772, 0.15), q(772, 0.24), q(-200, 0.24)]); g.fill(); g.strokeStyle = 'rgba(245,240,215,0.8)'; g.lineWidth = 1; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(...q(-200, 0.195)); g.lineTo(...q(772, 0.195)); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 420; i++) { const x = hash(i + 90) * 780, z = hash(i + 590) * 0.13, a = q(x, z); g.strokeStyle = i % 2 ? 'rgba(66,118,48,0.7)' : 'rgba(170,205,110,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + 1, a[1] - 3); g.stroke(); }
    g.fillStyle = vg(g, 14, 62, [[0, '#dccb9f'], [1, '#e6cf98']]); poly(g, [q(782, 0), [W, 60], [W, 64], [776, 64]]); g.fill(); poly(g, [q(778, 0), q(778, 1), [W, 16], [W, 64], [778, 64]]); g.fill();
    for (let i = 0; i < 260; i++) { const a = q(780 + hash(i) * 190, hash(i + 33)); g.fillStyle = i % 2 ? 'rgba(150,124,80,0.4)' : 'rgba(255,248,220,0.5)'; g.fillRect(a[0], a[1], 1.6, 1.1); }
    return m;
  }

  /* ═══ 地層材質 ═══ */
  function grain(g, x, y, r, col, dk, s) { const e = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); e.addColorStop(0, mix(col, '#ffffff', 0.45)); e.addColorStop(0.55, col); e.addColorStop(1, mix(col, dk, 0.55)); g.fillStyle = e; g.beginPath(); g.ellipse(x, y, r * 1.08, r * 0.92, hash(s) * 3, 0, TAU); g.fill(); }
  const TOP = 140;
  function sand(wet) {                                                                       /* y 0..TOP，底邊對齊黏土頂 */
    const [m, g] = canvas(W, TOP); g.fillStyle = wet ? '#2c84bd' : '#7d6038'; g.fillRect(0, 0, W, TOP);
    const cols = wet ? ['#a7b59c', '#8fa9a6', '#b8b893', '#7e9fa9'] : ['#e0c38a', '#cfac70', '#ecd6a3', '#bd9a66'];
    let k = 0; for (let y = 2, j = 0; y < TOP + 3; y += 4.3, j++) for (let x = (j % 2) * 2.5; x < W + 3; x += 5) { k++; const r = 2 + hash(k + 50) * 0.9, px = x + (hash(k) - 0.5) * 1.8, py = y + (hash(k + 9000) - 0.5) * 1.6, col = cols[k % 4]; g.fillStyle = mix(col, wet ? '#0f3f6c' : '#4a3318', 0.38); g.beginPath(); g.arc(px + 0.4, py + 0.5, r, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(px - 0.3, py - 0.4, r * 0.74, 0, TAU); g.fill(); }
    return m;
  }
  function clay(wet) {
    const h = CB - CT, [m, g] = canvas(W, h); g.fillStyle = wet ? vg(g, 0, h, [[0, '#6b7f8c'], [1, '#566b7c']]) : vg(g, 0, h, [[0, '#8d7f74'], [1, '#75685f']]); g.fillRect(0, 0, W, h);
    for (let i = 0; i < 1500; i++) { const x = hash(i + 3) * W - 10, y = hash(i + 2003) * h, l = 7 + hash(i + 77) * 20; g.strokeStyle = i % 2 ? (wet ? 'rgba(168,196,208,0.32)' : 'rgba(204,190,174,0.34)') : (wet ? 'rgba(24,48,70,0.36)' : 'rgba(50,38,32,0.36)'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (hash(i + 5) - 0.5) * 3); g.stroke(); }
    for (let j = 1; j < 8; j++) { g.strokeStyle = wet ? 'rgba(20,40,60,0.55)' : 'rgba(46,34,30,0.55)'; g.lineWidth = 1.8; g.beginPath(); for (let x = 0; x <= W; x += 6) { const y = h * j / 8 + 3 * n1(x / 40 + j * 11) - 1.5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    return m;
  }
  let stones = null;
  function gravel(wet) {
    const h = H - CB, [m, g] = canvas(W, h), hh = RB - CB;
    g.fillStyle = wet ? vg(g, 0, hh, [[0, '#2f9be6'], [1, '#1767ae']]) : '#43331f'; g.fillRect(0, 0, W, h);
    if (!stones) { stones = []; const big = []; for (let i = 0; i < 170; i++) { const x = hash(i + 5) * W, y = 9 + hash(i + 505) * (hh - 14), r = 8 + hash(i + 905) * 5; if (big.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + r + 2)) continue; big.push([x, y, r, i]); }
      let k = 0; for (let y = 4, j = 0; y < hh + 4; y += 9.6, j++) for (let x = (j % 2) * 5.8; x < W + 6; x += 11.6) { k++; const px = x + (hash(k) - 0.5) * 3.4, py = y + (hash(k + 7000) - 0.5) * 3, r = 3.7 + hash(k + 3000) * 1.7; if (big.some(b => Math.hypot(b[0] - px, b[1] - py) < b[2] + r - 0.6)) continue; stones.push([px, py, r, k]); } stones = stones.concat(big); }
    const cols = wet ? ['#a9b7a4', '#8fa5a4', '#b9b79a', '#7f98a3'] : ['#dcbd86', '#c9a56c', '#e6cf9f', '#b59a78', '#a89a86']; stones.forEach(([x, y, r, k]) => grain(g, x, y, r, cols[k % cols.length], wet ? '#0f3f6c' : '#3d2a16', k + 9));
    const top = x => hh + 3 * Math.sin(x / 90) + 3 * n1(x / 22) - 3; g.save(); g.beginPath(); trace(g, top, 0, W, true); g.lineTo(W, h); g.lineTo(0, h); g.closePath(); g.clip();
    g.fillStyle = vg(g, hh - 4, h, [[0, '#6b6a70'], [1, '#3f3e47']]); g.fillRect(0, hh - 8, W, h);
    for (let i = 0; i < 46; i++) { const x = i * 21 + hash(i) * 14, y = hh + hash(i + 8) * 34; g.fillStyle = i % 2 ? 'rgba(196,194,204,0.13)' : 'rgba(18,18,26,0.2)'; poly(g, [[x, y], [x + 26, y - 5], [x + 38, y + 9], [x + 14, y + 16]]); g.fill(); g.strokeStyle = 'rgba(22,22,30,0.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 9, y + 6); g.lineTo(x + 4, y + 22); g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(26,24,30,0.8)'; g.lineWidth = 2.5; g.beginPath(); trace(g, top, 0, W, true); g.stroke();
    return m;
  }
  /* 依目前的下沉量，把材質一條一條往下推、把黏土壓扁，合成兩張（孔隙有空氣／孔隙是水）；C 沒變就不重做 */
  let baked = -1;
  function bake() {
    if (baked === Cq()) return; baked = Cq();
    const st = 5, h = CB - CT;
    [['air', 0], ['water', 1]].forEach(([key, wet]) => {
      if (!store[key]) store[key] = canvas(W, H, 1); const g = store[key][1]; g.clearRect(0, 0, W, H);
      for (let x = 0; x < W; x += st) { const s = sub(x + st / 2), ct = CT + s, sw = st * SC, dw = Math.min(st + 0.5, W - x);
        g.drawImage(store.clay[wet], x * SC, 0, sw, h * SC, x, ct - 0.5, dw, CB - ct + 1);
        g.drawImage(store.sand[wet], x * SC, 0, sw, TOP * SC, x, ct - TOP, dw, TOP); }
      g.drawImage(store.gravel[wet], 0, CB, W, H - CB);
      g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); trace(g, G, 0, W, true); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore();
      g.strokeStyle = wet ? 'rgba(20,44,64,0.7)' : 'rgba(58,42,30,0.7)'; g.lineWidth = 2; g.beginPath(); trace(g, clayTop, 0, W, true); g.stroke(); g.beginPath(); g.moveTo(0, CB); g.lineTo(W, CB); g.stroke();
    });
    if (!store.top) store.top = canvas(W, 280, 1); const g = store.top[1]; g.clearRect(0, 0, W, 280);
    for (let x = 0; x < W; x += st) g.drawImage(store.surface, x * SC, 0, st * SC, 64 * SC, x, (x < COAST ? G(x + st / 2) : G(COAST)) - 60, Math.min(st + 0.5, W - x), 64);
  }

  /* ═══ 會跟著地面沉的東西 ═══ */
  function sprite(w, h, fn) { const [m, g] = canvas(w, h); g.translate(w / 2, h - 4); fn(g); m.w = w; m.h = h; return m; }
  const put = (c, m, x, y, k) => { k = k || 1; c.drawImage(m, x - m.w * k / 2, y - (m.h - 4) * k, m.w * k, m.h * k); };
  const win = (g, x, y, w, h) => { g.fillStyle = '#e9eeea'; g.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); g.fillStyle = vg(g, y, y + h, [[0, '#8cc4d6'], [1, '#33627a']]); g.fillRect(x, y, w, h); g.fillStyle = '#e9eeea'; g.fillRect(x + w / 2 - 0.7, y, 1.4, h); };
  function townhouse(g) {                                                                    /* 兩層樓＋不鏽鋼水塔 */
    g.fillStyle = 'rgba(20,40,28,0.35)'; g.beginPath(); g.ellipse(12, 0, 52, 4, 0, 0, TAU); g.fill();
    g.fillStyle = vg(g, -62, 0, [[0, '#a9b0a6'], [1, '#8c938a']]); poly(g, [[31, 0], [49, -9], [49, -69], [31, -62]]); g.fill();
    g.fillStyle = vg(g, -62, 0, [[0, '#fbf2de'], [1, '#e2d3b3']]); g.fillRect(-35, -62, 66, 62); g.fillStyle = '#d4c5a4'; poly(g, [[-35, -62], [-17, -69], [49, -69], [31, -62]]); g.fill();
    g.fillStyle = '#c65f43'; g.fillRect(-37, -33, 70, 4); g.fillStyle = '#b9ad92'; g.fillRect(-37, -66, 70, 5);
    win(g, -27, -56, 19, 15); win(g, 3, -56, 19, 15); win(g, 5, -24, 18, 13); g.fillStyle = '#7a4f33'; g.fillRect(-24, -24, 14, 24); g.fillStyle = '#e8c46a'; g.fillRect(-13, -13, 2, 3);
    const e = g.createLinearGradient(6, 0, 24, 0); e.addColorStop(0, '#8fa1a6'); e.addColorStop(0.35, '#f1f7f7'); e.addColorStop(1, '#6f8187'); g.fillStyle = '#6e7772'; g.fillRect(8, -71, 14, 5); g.fillStyle = e; W5.rr(g, 6, -88, 18, 18, 4); g.fill();
  }
  function farmhouse(g) {                                                                    /* 紅瓦平房 */
    g.fillStyle = 'rgba(20,40,28,0.35)'; g.beginPath(); g.ellipse(8, 0, 54, 4, 0, 0, TAU); g.fill();
    g.fillStyle = '#9d6a4e'; poly(g, [[36, 0], [50, -7], [50, -36], [36, -31]]); g.fill();
    g.fillStyle = vg(g, -32, 0, [[0, '#f4ead4'], [1, '#dccaa6']]); g.fillRect(-38, -32, 74, 32); g.fillStyle = '#b56a4c'; g.fillRect(-38, -9, 74, 9);
    g.fillStyle = vg(g, -56, -30, [[0, '#d8694c'], [1, '#a84733']]); poly(g, [[-44, -30], [-30, -54], [44, -54], [54, -36], [40, -30]]); g.fill();
    g.strokeStyle = 'rgba(92,34,24,0.5)'; g.lineWidth = 1.3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(-28 + i * 6.4, -54); g.lineTo(-41 + i * 7.4, -30); g.stroke(); } g.fillStyle = '#8d3a2a'; g.fillRect(-31, -56, 76, 3.5);
    win(g, -30, -24, 15, 12); win(g, 14, -24, 15, 12); g.fillStyle = '#6b4a2f'; g.fillRect(-7, -23, 13, 23);
  }
  function tree(g) { g.strokeStyle = '#5d4630'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -16); g.stroke(); [[-8, -18, 10], [8, -17, 10], [0, -22, 12], [-2, -31, 9]].forEach(([x, y, q]) => { const e = g.createRadialGradient(x - q * 0.35, y - q * 0.45, q * 0.1, x, y, q); e.addColorStop(0, '#a9cf7c'); e.addColorStop(0.5, '#3f8a49'); e.addColorStop(1, '#1f4f31'); g.fillStyle = e; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }); }
  function puff(dark) { return sprite(250, 110, g => { g.translate(-125, -106); const hi = dark ? '#8d9ca5' : '#f4f8f8', md = dark ? '#657680' : '#d5e1e4', lo = dark ? '#43525c' : '#a5bac3'; [[42, 64, 25], [78, 46, 34], [124, 38, 37], [170, 46, 33], [208, 64, 24], [100, 68, 27], [150, 68, 28], [186, 70, 21], [64, 72, 21]].forEach(([x, y, q]) => { const e = g.createRadialGradient(x - q * 0.3, y - q * 0.5, 2, x, y, q); e.addColorStop(0, hi); e.addColorStop(0.6, md); e.addColorStop(1, lo); g.fillStyle = e; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }); }); }
  const TREES = [[212, 0.32, 0.8], [246, 0.72, 0.6], [300, 0.3, 0.85], [322, 0.62, 0.62], [466, 0.8, 0.55], [446, 0.45, 0.62], [592, 0.66, 0.62], [622, 0.36, 0.8], [764, 0.3, 0.8], [752, 0.7, 0.55]];

  /* ═══ 海 ═══ */
  const pond = { f: 0 };
  function seaState(t, dt) {
    const tide = SEA - TIDE * Math.sin(t * 1.3), crest = G(COAST), over = tide < crest - 0.3;
    if (over) pond.f = Math.min(1, pond.f + dt * 0.4); else if (crest <= SEA - TIDE) pond.f = 0;       /* 還沒沉到比漲潮低：沒有倒灌 */
    let shore = COAST; while (shore < W && G(shore) < tide) shore++;
    const low = G(WX), y = lerp(low + 1, lerp(low, crest, 0.62), ease(pond.f)); let a = WX, b = WX; if (pond.f > 0) { while (a > 0 && G(a) > y) a--; while (b < COAST && G(b) > y) b++; }
    return { tide, crest, over, shore, on: pond.f > 0.01, y, a, b };
  }
  function seaTop(c, t, s) {
    const x0 = s.shore, P = z => [persp(x0, z), s.tide - z * (s.tide - 160)];
    c.fillStyle = vg(c, 158, s.tide, [[0, '#8cc6d8'], [0.35, '#4aa3cc'], [1, '#2c8fc6']]); poly(c, [P(0), P(0.5), P(1), [W, 158], [W, s.tide]]); c.fill();
    c.strokeStyle = 'rgba(244,253,255,0.9)'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 14; i++) { const p = P(i / 14); c.lineTo(p[0] + 1.6 * Math.sin(i * 1.9 + t * 1.6), p[1]); } c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 20; i++) { const z = 0.06 + 0.86 * hash(i + 3), p = P(z), x = p[0] + 14 + hash(i + 30) * (W - p[0] - 20), l = lerp(11, 4, z), al = 0.35 + 0.3 * Math.sin(t * 1.4 + i * 2); c.strokeStyle = 'rgba(236,250,255,' + al.toFixed(3) + ')'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - l, p[1]); c.quadraticCurveTo(x, p[1] - 2.4, x + l, p[1]); c.stroke(); } c.lineCap = 'butt';
  }
  function seaFace(c, s) {
    c.fillStyle = vg(c, s.tide, 262, [[0, 'rgba(63,163,214,0.95)'], [1, 'rgba(23,88,143,0.97)']]); c.beginPath(); c.moveTo(s.shore, s.tide); trace(c, G, s.shore, W); c.lineTo(W, s.tide); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(232,249,255,0.95)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(s.shore, s.tide); c.lineTo(W, s.tide); c.stroke();
  }
  /* 倒灌：漲潮時海水漫過海岸，流進下陷的低地；退潮後低地的水流不出去 */
  function floodTop(c, t, s) { if (!s.on) return; const h = Math.min(26, (s.b - s.a) * 0.08); c.fillStyle = 'rgba(66,160,204,0.74)'; poly(c, [[s.a, s.y], [persp(s.a, 0.6) + 16, s.y - h], [persp(s.b, 0.6) - 16, s.y - h], [s.b, s.y]]); c.fill();
    c.strokeStyle = 'rgba(238,251,255,0.65)'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const x = lerp(s.a + 40, s.b - 40, hash(i + 61)), y = s.y - 3 - hash(i + 71) * (h - 6); c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x, y - 2.5 - Math.sin(t * 1.5 + i), x + 8, y); c.stroke(); } }
  function floodFace(c, t, s) {
    if (s.on) { c.fillStyle = vg(c, s.y, s.y + 28, [[0, 'rgba(66,170,220,0.72)'], [1, 'rgba(24,96,152,0.8)']]); c.beginPath(); c.moveTo(s.a, s.y); trace(c, G, s.a, s.b); c.closePath(); c.fill(); c.strokeStyle = 'rgba(232,249,255,0.95)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(s.a, s.y); c.lineTo(s.b, s.y); c.stroke(); }
    if (s.over) { const x1 = Math.max(s.b, 560), d = s.crest - s.tide, f = x => Math.min(G(x) - 2, Math.max(s.tide, G(x) - d - 3)); c.fillStyle = 'rgba(62,164,216,0.92)'; c.beginPath(); trace(c, f, x1, COAST + 6, true); for (let x = COAST + 6; x >= x1; x -= 4) c.lineTo(x, G(x)); c.closePath(); c.fill();
      c.save(); c.strokeStyle = 'rgba(244,253,255,0.95)'; c.lineWidth = 2; c.setLineDash([12, 10]); c.lineDashOffset = -t * 70; c.beginPath(); for (let x = COAST + 6; x >= x1; x -= 4) x > COAST + 2 ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.stroke(); c.restore();
      W5.arrow(c, 826, 182, 772, 194, '#eafaff', 5, 17); }
  }

  /* ═══ 地下 ═══ */
  function saltShape(c) { const toe = ssToe(); c.beginPath(); c.moveTo(W, G(W)); for (let x = W; x > COAST; x -= 8) c.lineTo(x, G(x)); c.lineTo(COAST, SEA + 4); c.bezierCurveTo(COAST - 22, CB - 20, toe + 120, CB + 34, toe, RB - 2); c.lineTo(W, RB); c.closePath(); }
  function salt(c, t, move) {
    c.save(); saltShape(c); c.fillStyle = 'rgba(8,116,92,0.62)'; c.fill(); c.strokeStyle = 'rgba(150,250,205,0.95)'; c.lineWidth = 2.6; c.stroke(); c.clip();
    for (let i = 0; i < 95; i++) { const x = 470 + hash(i + 14) * 490, y = 232 + hash(i + 214) * 216; c.fillStyle = 'rgba(240,255,250,0.9)'; const q = 1.7 + hash(i) * 0.9; c.fillRect(x - q, y - q, q * 2, q * 2); }
    c.restore();
    if (move) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1, x = lerp(830, ssToe() + 70, u); c.save(); c.globalAlpha = Math.min(1, u * 5, (1 - u) * 5); W5.arrow(c, x + 24, 424 - i * 2, x - 14, 424 - i * 2, '#eafff6', 4, 14); c.restore(); }
  }
  const drop = (c, x, y, a, dx, dy) => { c.fillStyle = 'rgba(228,248,255,' + a.toFixed(3) + ')'; c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(7, 0); c.quadraticCurveTo(0, -5, -5, 0); c.quadraticCurveTo(0, 5, 7, 0); c.fill(); c.restore(); };
  function toWell(c, t) { for (let i = 0; i < 34; i++) { const u = (t * 0.36 + hash(i + 4)) % 1, s = i % 2 ? 1 : -1, x = WX + s * lerp(250, 13, Math.pow(u, 0.8)), y = lerp(lerp(CB + 14, RB - 8, hash(i + 40)), 428, u * u); if (y < WT(x) + 6) continue; drop(c, x, y, 0.95 * Math.min(1, u * 5, (1 - u) * 8), -s, 0.1); } }
  function infil(c, t, k) { for (let i = 0; i < 78; i++) { const x = 8 + i * 10 + hash(i) * 6, y0 = G(x) + 8, y1 = Math.min(WT(x), RB - 14) - 3; if (Math.abs(x - WX) < 14 || y1 - y0 < 8) continue; const u = (t * 80 / (y1 - y0 + 60) + hash(i + 80)) % 1; drop(c, x, lerp(y0, y1, u), k * Math.min(1, u * 6, (1 - u) * 6), 0, 1); } }

  /* ═══ 抽水井：井管固定在深處，水泥井台跟著地面沉 ═══ */
  function well(c, t, pumping, salty) {
    const g0 = G0(WX) - 6, y = Math.min(PIPE - 4, WT(WX)), gy = G(WX), r = 8;
    c.fillStyle = '#17211f'; c.fillRect(WX - r, g0, r * 2, PIPE - g0);
    c.fillStyle = salty ? vg(c, y, PIPE, [[0, '#4fd6a4'], [1, '#157a5e']]) : vg(c, y, PIPE, [[0, '#6bcdf8'], [1, '#1c6fb4']]); c.fillRect(WX - r, y, r * 2, PIPE - y); c.fillStyle = '#eafaff'; c.fillRect(WX - r, y - 1.2, r * 2, 2.6);
    if (pumping) { c.fillStyle = salty ? 'rgba(120,236,190,0.75)' : 'rgba(110,205,248,0.75)'; c.fillRect(WX - 3.5, g0, 7, y - g0); c.fillStyle = 'rgba(244,253,255,0.95)'; for (let i = 0; i < 9; i++) { const u = (t * 0.7 + i / 9) % 1; c.beginPath(); c.arc(WX, lerp(PIPE - 8, g0 + 4, u), 2.6, 0, TAU); c.fill(); } }
    [-1, 1].forEach(s => { const x = WX + s * (r + 2) - 2; c.fillStyle = s < 0 ? '#dfe5e2' : '#a9b3af'; c.fillRect(x, g0, 4, PIPE - g0); c.fillStyle = '#1f7fc4'; for (let yy = CB + 22; yy < PIPE - 4; yy += 9) c.fillRect(x, yy, 4, 3.6); }); c.fillStyle = '#7d8a86'; c.fillRect(WX - r - 4, PIPE - 1, r * 2 + 8, 4);
    /* 凸出地面的那一段是整根鋼管 */
    if (gy - g0 > 2) { const e = c.createLinearGradient(WX - 12, 0, WX + 12, 0); e.addColorStop(0, '#7f8d8a'); e.addColorStop(0.35, '#edf3f1'); e.addColorStop(1, '#6a7774'); c.fillStyle = e; c.fillRect(WX - 12, g0, 24, gy - g0); }
    c.fillStyle = '#8f9894'; poly(c, [[WX - 34, gy + 4], [WX - 30, gy - 4], [WX + 30, gy - 4], [WX + 34, gy + 4]]); c.fill(); c.fillStyle = '#c3cac6'; poly(c, [[WX - 30, gy - 4], [WX - 25, gy - 9], [WX - 13, gy - 9], [WX - 13, gy - 4]]); c.fill(); poly(c, [[WX + 13, gy - 4], [WX + 13, gy - 9], [WX + 27, gy - 9], [WX + 30, gy - 4]]); c.fill();
    /* 馬達與出水管 */
    c.fillStyle = '#55645f'; c.fillRect(WX - 16, g0 - 5, 32, 7); const e = c.createLinearGradient(WX - 13, 0, WX + 13, 0); e.addColorStop(0, '#2b6fa3'); e.addColorStop(0.35, '#8fd0ee'); e.addColorStop(1, '#1d4c74'); c.fillStyle = e; W5.rr(c, WX - 13, g0 - 36, 26, 32, 5); c.fill(); c.strokeStyle = 'rgba(16,48,76,0.55)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(WX - 12, g0 - 28 + i * 5.5); c.lineTo(WX + 12, g0 - 28 + i * 5.5); c.stroke(); }
    c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = '#5f6d69'; c.lineWidth = 11; c.beginPath(); c.moveTo(WX - 14, g0 - 9); c.lineTo(WX - 46, g0 - 9); c.lineTo(WX - 46, g0 + 1); c.stroke(); c.strokeStyle = '#c9d2cf'; c.lineWidth = 5; c.stroke();
    /* 蓄水槽（跟著地面沉） */
    const tx = WX - 58, ty = G(tx); c.fillStyle = '#7f8b87'; c.fillRect(tx - 24, ty - 17, 48, 19); c.fillStyle = salty ? '#3fbf93' : '#4cb4e6'; c.beginPath(); c.ellipse(tx, ty - 17, 23, 4.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#c6cfcb'; c.lineWidth = 3; c.stroke();
    if (pumping) { c.strokeStyle = salty ? '#8af0c8' : '#9be0fb'; c.lineWidth = 6; c.beginPath(); c.moveTo(WX - 46, g0 + 2); c.lineTo(WX - 47, ty - 17); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -t * 90; c.stroke(); c.setLineDash([]); c.beginPath(); c.ellipse(WX - 47, ty - 17, 8, 2.4, 0, 0, TAU); c.stroke(); }
  }

  /* ═══ 放大窗：黏土片（一片片薄片）之間的孔隙 ═══ */
  const O = { x: 90, y: 92, r: 84 };
  let flakes = null;
  function loupe(c, t, pumping) {
    const bot = O.y + O.r, th = 146 * (1 - 0.38 * SSS.C), top = bot - th, wet = 1 - 0.55 * SSS.D, x0 = O.x - O.r;
    c.fillStyle = '#7d6038'; c.fillRect(x0, O.y - O.r, O.r * 2, O.r * 2);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { const k = j * 16 + i, y = top - 6 - j * 10; if (y > O.y - O.r - 8) grain(c, x0 + i * 11.6 + (j % 2) * 5.8, y + hash(k) * 2, 6 + hash(k + 4), ['#e0c38a', '#cfac70', '#ecd6a3'][k % 3], '#4a3318', k); }
    c.fillStyle = mix('#23323c', '#2f9fe4', clamp01(wet)); c.fillRect(x0, top, O.r * 2, th);
    if (!flakes) { flakes = []; for (let j = 0; j < 7; j++) for (let i = -1; i < 6; i++) { const k = j * 11 + i + 5; flakes.push([x0 + i * 36 + (j % 2) * 18 + (hash(k) - 0.5) * 8, (j + 0.5) / 7 + (hash(k + 40) - 0.5) * 0.03, (k % 2 ? 1 : -1) * (0.45 + hash(k + 80) * 0.6), 17 + hash(k + 120) * 4, k]); } }
    flakes.forEach(([x, v, a, l, k]) => { c.save(); c.translate(x, top + v * th); c.rotate(a * (1 - 0.86 * SSS.C)); const e = c.createLinearGradient(0, -5, 0, 5); e.addColorStop(0, '#d9c4ae'); e.addColorStop(0.45, ['#a68f7b', '#97836f', '#b39a83'][k % 3]); e.addColorStop(1, '#5e4d41'); c.fillStyle = e; c.strokeStyle = 'rgba(44,32,26,0.65)'; c.lineWidth = 1; W5.rr(c, -l, -4.6, l * 2, 9.2, 4); c.fill(); c.stroke(); c.restore(); });
    if (pumping) for (let i = 0; i < 12; i++) { const u = (t * 0.5 + hash(i + 2)) % 1; drop(c, x0 + 14 + hash(i + 22) * (O.r * 2 - 28), lerp(top + 8, bot, u), 0.95 * Math.min(1, u * 5, (1 - u) * 5), 0, 1); }
    c.strokeStyle = 'rgba(46,32,22,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, top); c.lineTo(x0 + O.r * 2, top); c.stroke();
    if (SSS.C > 0.05) { const y = bot - 146; c.save(); c.setLineDash([9, 6]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + O.r * 2, y); c.strokeStyle = 'rgba(40,14,28,0.8)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = PINK; c.lineWidth = 3.4; c.stroke(); c.restore(); if (top - y > 14) [-34, 0, 34].forEach(d => W5.arrow(c, O.x + d, y + 1, O.x + d, top - 1, C.coral, 4.5, 13)); }
  }

  /* ═══ 文字 ═══ */
  const Tx = (c, s, x, y, col, z, al, m, k) => { if (k !== undefined && k <= 0.02) return; while (z > 22 && m && W5.tw(c, s, z) > m) z--; c.save(); if (k !== undefined) c.globalAlpha *= Math.min(1, k); W5.label(c, s, x, y, col, z, al); c.restore(); };

  let rainK = 0;
  window.ssDraw = function (c, t, dt) {
    ssTick(dt);                                                                              /* 推進照舊：D 逼近 Dt、C 與 saltMax 只增不減、結束時解除 busy */
    if (!store.bg) { store.bg = backdrop(); store.surface = surface(); store.sand = [sand(0), sand(1)]; store.clay = [clay(0), clay(1)]; store.gravel = [gravel(0), gravel(1)]; store.town = sprite(110, 100, townhouse); store.farm = sprite(116, 66, farmhouse); store.tree = sprite(44, 50, tree); store.light = puff(0); store.dark = puff(1); }
    const pumping = SSS.D < SSS.Dt, raining = SSS.D > SSS.Dt && SSS.Dt === 0, salty = ssSaltyWell(), rested = SSS.years > 0 && SSS.Dt === 0 && SSS.D < 0.03;
    if (!SSS.C) { pond.f = 0; if (!SSS.years) rainK = 0; }
    rainK = clamp01(rainK + (raining ? dt * 2 : -dt * 1.2)); bake();
    const s = seaState(t, dt);
    c.save(); c.imageSmoothingQuality = 'high';
    /* 天空、遠景 */
    c.drawImage(store.bg, 0, 0, W, 300);
    if (rainK < 1) { c.globalAlpha = 0.9 * (1 - rainK); put(c, store.light, 545, 98, 0.55); put(c, store.light, 905, 96, 0.55); c.globalAlpha = 1; }
    if (rainK > 0) { c.fillStyle = 'rgba(22,38,48,' + (0.5 * rainK).toFixed(3) + ')'; c.fillRect(0, 0, W, 300); c.globalAlpha = rainK; for (let i = 0; i < 9; i++) put(c, store.dark, 60 + i * 112, 74 + (i % 2) * 10); c.globalAlpha = 1; }
    /* 地面、海面 */
    c.drawImage(store.top[0], 0, 0, W, 280); seaTop(c, t, s); floodTop(c, t, s);
    TREES.slice().sort((a, b) => b[1] - a[1]).forEach(([x, z, k]) => put(c, store.tree, persp(x, z), G(persp(x, z)) - z * DZ, k));
    /* 地下 */
    c.drawImage(store.air[0], 0, 0, W, H); if (rainK > 0) infil(c, t, rainK);
    c.save(); c.beginPath(); trace(c, WT, 0, COAST, true); trace(c, x => Math.max(G(x), SEA), COAST, W); c.lineTo(W, RB + 6); c.lineTo(0, RB + 6); c.closePath(); c.clip(); c.drawImage(store.water[0], 0, 0, W, H);
    salt(c, t, SSS.D > 0.4 && !raining); if (pumping) toWell(c, t); c.restore();
    seaFace(c, s);
    /* 表土與草皮 */
    c.lineJoin = 'round'; [[x => G(x) + 4, '#5f4329', 7], [G, '#76b24c', 4.5]].forEach(([f, col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); trace(c, f, 0, 780, true); c.stroke(); });
    c.save(); c.setLineDash([13, 8]); c.lineCap = 'round'; c.beginPath(); trace(c, WT, 0, COAST - 4, true); c.strokeStyle = 'rgba(13,32,26,0.75)'; c.lineWidth = 6.6; c.stroke(); c.strokeStyle = C.yellow; c.lineWidth = 3.6; c.stroke(); c.restore();
    /* 房子、井；倒灌的水蓋在前面 */
    put(c, store.town, HA, G(HA) + 1); put(c, store.farm, HB, G(HB) + 1); well(c, t, pumping, salty); floodFace(c, t, s);
    if (rainK > 0) { c.lineCap = 'round'; for (let i = 0; i < 130; i++) { const x = 180 + hash(i + 5) * 776, z = hash(i + 300), y1 = (x > COAST ? SEA : G(x)) - z * DZ, u = (t * 2.4 + hash(i + 900)) % 1, y = lerp(76, y1, u); c.strokeStyle = 'rgba(214,240,255,' + (0.75 * rainK * (1 - 0.4 * z)).toFixed(3) + ')'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, Math.max(70, y - 14)); c.lineTo(x - 1.6, y); c.stroke(); } c.lineCap = 'butt'; }
    /* 原本的地面 */
    const k0 = sm(0.02, 0.12, SSS.C);
    if (k0 > 0) { c.save(); c.globalAlpha = k0; c.setLineDash([11, 7]); c.beginPath(); trace(c, G0, 178, COAST, true); c.strokeStyle = 'rgba(40,14,28,0.7)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = PINK; c.lineWidth = 3.2; c.stroke(); c.restore(); }
    if (SSS.C > 0.12) { const x = 574; W5.arrow(c, x, G0(x) + 1, x, G(x) - 1, PINK, 5, Math.min(16, 5 + 12 * SSS.C)); }
    /* 放大窗 */
    { const tx = 434, ty = (clayTop(tx) + CB) / 2, q = 15, an = Math.atan2(ty - O.y, tx - O.x), px = -Math.sin(an), py = Math.cos(an); c.fillStyle = 'rgba(255,224,102,0.14)'; poly(c, [[tx + px * q, ty + py * q], [O.x + px * O.r, O.y + py * O.r], [O.x - px * O.r, O.y - py * O.r], [tx - px * q, ty - py * q]]); c.fill(); c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.arc(tx, ty, q, 0, TAU); c.stroke(); }
    c.restore();
    labLoupe(c, O.x, O.y, O.r, 1, cc => loupe(cc, t, pumping));

    /* 標籤 */
    Tx(c, L_('放大看黏土層', 'Clay, zoomed in'), 186, 28, C.yellow, 24, 'left', 300);
    const flat = SSS.C >= 0.01, back = flat && SSS.Dt === 0 && SSS.D <= 0.05;
    Tx(c, !flat ? L_('孔隙有水撐著', 'Water props gaps open') : back ? L_('水回來，孔隙仍是扁的', 'Water back, still flat') : L_('孔隙少了水，被壓扁', 'Less water: gaps squashed'), 186, 62, C.white, 28, 'left', 320);
    if (SSS.years) Tx(c, L_(`抽水 ${SSS.years} 年`, `Pumped ${SSS.years} years`), 740, 32, C.yellow, 34, 'center', 300);
    if (SSS.rest) Tx(c, L_(`停抽、下雨補注 ${SSS.rest} 年`, `Rain refill: ${SSS.rest} years`), 740, 70, CYAN, 26, 'center', 380);
    if (rested) Tx(c, L_('水回來了，地面回不去', 'Water is back, ground is not'), 700, 108, C.white, 30, 'center', 420);
    if (s.on) Tx(c, L_('海水倒灌', 'Sea floods in'), 850, 146, CYAN, 30, 'center', 200, pond.f * 5);
    if (k0 > 0) { Tx(c, L_('原本的地面', 'Original ground'), 184, 180, PINK, 24, 'left', 166, k0); }
    if (SSS.C > 0.12) { Tx(c, L_('下陷', 'Sunk'), 560, 150, PINK, 28, 'left', 96); Tx(c, L_('（放大畫）', '(enlarged)'), L_(552, 560), 180, PINK, 22, 'left'); }
    if (!SSS.years) Tx(c, L_('抽水井', 'Pumping well'), WX, 128, C.white, 26, 'center', 200);
    Tx(c, L_('海', 'Sea'), 905, 194, C.white, 28, 'center', 100);
    Tx(c, L_('地下水面', 'Water table'), 262, Math.min(WT(262) + 22, 268), C.yellow, 25, 'center', 150);
    Tx(c, L_('砂土層', 'Sandy soil'), 14, 239, C.white, 24, 'left', 170);
    Tx(c, L_('黏土層', 'Clay layer'), 14, 306, C.white, 26, 'left', 200);
    Tx(c, L_('砂礫層（存地下水）', 'Gravel (holds groundwater)'), 14, 402, C.white, 26, 'left', 320);
    Tx(c, L_('岩盤', 'Bedrock'), 14, 479, C.white, 24, 'left', 160);
    Tx(c, L_('鹹水', 'Salt water'), 868, 382, SALT, 28, 'center', 150, 1 - sm(0.2, 0.3, ssSalt()));
    if (ssSalt() > 0.3) Tx(c, L_('海水滲入', 'Seawater seeps in'), 760, 382, SALT, 30, 'center', 240, sm(0.3, 0.45, ssSalt()));
    if (salty) { c.save(); c.strokeStyle = SALT; c.lineWidth = 3; c.beginPath(); c.moveTo(WX + 4, PIPE + 1); c.lineTo(WX + 4, 477); c.lineTo(WX + 18, 477); c.stroke(); c.restore(); }
    if (salty) Tx(c, L_('井水變鹹', 'Salty well'), WX + 24, 478, SALT, 28, 'left', 200);
  };
})();
