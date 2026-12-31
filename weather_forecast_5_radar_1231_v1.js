/* ==================================================================
   氣象雷達互動（weather_forecast_5.html 的 rdCanvas，960 × 540）
     左：從側面看（面向北方）的示意場景；右：雷達回波圖 PPI（由上往下看）。兩邊用同一份資料：
       座標都是「離雷達幾公里」(e 向東, n 向北)，雨胞 CELLS、海岸線、距離圈、天線方位 az 全部共用，
       左邊用 sx()／sy() 投影，右邊用 mx()／my() 投影，所以方向與距離一定對得上。
     步驟：1 發射 → 2 碰到水滴、冰晶（右邊換成放大鏡）→ 3 接收回波、算距離 → 4 天線轉一圈拼成回波圖
       一次播一步、播完停住；第 4 步轉完一圈後天線繼續轉（真的雷達也是），掃描線掃過才更新
     距離：雨胞 A 在 75 km，來回 150 km ÷ 每秒 30 萬 km ＝ 0.0005 秒（動畫速度當然是放慢的）
     效能：雲、背景、雷達站、回波圖都先畫進離屏圖，每一幀只貼圖和畫少量線條
     用到 html 的共用工具：waReg、wwOn、wwStatus、e_*、k*、tr；進度條用 assets/anim_progress_bar_1105_v1.js（本檔自動載入）
   ================================================================== */
(function () {
  'use strict';
  const TAU = Math.PI * 2, RAD = Math.PI / 180, FS = 22, RMAX = 120;
  const YEL = '#ffe066', CYN = '#4de1ff', WHITE = '#f6f3ea', DIM = '#b7c9c2';
  const S = { step: 1, u: 0, lv: 1, painted: 0, ray: false, vis: 1, last: 0 };
  const DUR = [4.5, 8, 6, 8.6], STARTS = [0, 4.5, 12.5, 18.5], TOTAL = 27.1;
  const AZ0 = 82, RA = 75, TURN = 8, LEAD = 0.6;               /* 前三步天線固定朝 AZ0；第 4 步 TURN 秒轉一圈 */
  /* 雨胞：az 方位（北＝0、順時針）、r 距離 km、s 半徑 km、k 相對強度 */
  const CELLS = [{ az: AZ0, r: RA, s: 24, k: 1 }, { az: 318, r: 70, s: 21, k: 0.9 }, { az: 24, r: 92, s: 17, k: 0.78 }, { az: 222, r: 64, s: 15, k: 0.84 }]
    .map((o, i) => ({ ...o, i, e: o.r * Math.sin(o.az * RAD), n: o.r * Math.cos(o.az * RAD) }));
  const PEAK = [30, 47, 62];                                    /* 三種雨勢最強處的 dBZ */
  /* 色標：每 5 dBZ 一格，15～65 */
  const COL = ['#1f7d3c', '#2fa84a', '#5fd45f', '#b9e650', '#ffe23d', '#ffb52e', '#ff7a1f', '#ee2d2d', '#b3123f', '#b24df0'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, p) => a + (b - a) * p;
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ── 投影 ── */
  const P = { x: 14, y: 66, w: 506, h: 408 }, CX = 215, GY = 385, KX = 2.5, KY = 0.8, HZ = 276, H0 = 92;
  const sx = e => CX + e * KX, sy = (n, h) => GY - n * KY - (h || 0);
  const M = { x: 748, y: 260, R: 180 }, MK = M.R / RMAX, mx = e => M.x + e * MK, my = n => M.y - n * MK;
  const beamH = r => H0 + r * 0.1;                              /* 低仰角：越遠越高一點 */
  const bp = (az, r) => [sx(r * Math.sin(az * RAD)), sy(r * Math.cos(az * RAD), beamH(r))];
  const coastE = n => 40 + 9 * Math.sin(n / 21 + 1) + 4 * Math.sin(n / 8.5) + n * 0.12;

  /* ── 雜訊（梯度雜訊，約 −1～1）── */
  const PM = (() => { const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(hash(i + 0.5) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return Uint8Array.from({ length: 512 }, (_, i) => a[i & 255]); })();
  const GXY = Array.from({ length: 256 }, (_, i) => [Math.cos(i * Math.PI / 128), Math.sin(i * Math.PI / 128)]);
  function ns(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), X = xi & 255, Y = yi & 255, fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const g = (i, j) => { const q = GXY[PM[PM[X + i] + ((Y + j) & 255)]]; return q[0] * (fx - i) + q[1] * (fy - j); };
    const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1), m = a + (b - a) * u, n = c + (d - c) * u; return (m + (n - m) * v) * 1.5;
  }
  const fbm = (x, y, o) => { let a = 0.55, s = 0; for (let i = 0; i < o; i++) { s += a * ns(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s; };

  /* ── 離屏圖 ── */
  const store = {};
  function mk(w, h, k) { const m = document.createElement('canvas'); m.width = Math.ceil(w * k); m.height = Math.ceil(h * k); const g = m.getContext('2d'); g.scale(k, k); return [m, g]; }

  /* 雲：高度依雨勢（層狀雲 → 濃厚積雲 → 積雨雲）。先排好一團團雲塊 [x, y, 半徑, 橫向拉長]，
     每一點取附近雲塊的加權法線來打光（光從左上），邊緣再用雜訊打散 */
  const CH = [56, 94, 140], BASE = 62;
  function cloud(i, lv) {
    const key = 'c' + i + lv; if (store[key]) return store[key];
    const o = CELLS[i], hw = o.s * KX * [1.12, 1.08, 1.0][lv], ht = CH[lv] * (0.62 + 0.38 * o.k), W = Math.ceil(hw * 3.8), H = Math.ceil(ht * 1.45 + 26), by = H - 22, K = 1.5;
    const pf = [], rn = j => hash(i * 71.3 + lv * 131.7 + j * 3.71), add = (x, y, r, k) => pf.push([x, y, r, k || 1.15]);
    if (lv === 0) for (let j = 0; j < 26; j++) { const u = rn(j) * 2 - 1; add(u * hw * 0.92, ht * (0.2 + (0.55 - 0.3 * u * u) * rn(j + 40)), ht * (0.26 + 0.14 * rn(j + 80)), 1.9); }
    else if (lv === 1) for (let j = 0; j < 46; j++) { const u = rn(j) * 2 - 1, top = 0.92 - 0.62 * Math.pow(Math.abs(u + 0.12), 1.6) + 0.16 * Math.sin(u * 7 + i * 2); add(u * hw * 0.9, ht * (0.13 + (top - 0.2) * Math.pow(rn(j + 60), 0.75)), ht * (0.13 + 0.1 * rn(j + 120)) * (1.1 - 0.35 * Math.abs(u))); }
    else {
      for (let j = 0; j < 60; j++) { const v = Math.pow(rn(j + 60), 0.9), wd = lerp(0.86, 0.6, sm(0, 0.7, v)) + 0.1 * Math.sin(v * 9 + i * 2), u = rn(j) * 2 - 1; add((u * wd + 0.05 * v) * hw, ht * (0.1 + 0.7 * v), ht * (0.085 + 0.06 * rn(j + 120)) * (1.15 - 0.25 * v)); }
      for (let j = 0; j < 22; j++) { const u = j / 10.5 - 1; add((u * 1.02 + 0.16) * hw, ht * (0.9 - 0.07 * (1 - u * u) + 0.05 * rn(j + 200)), ht * (0.15 - 0.1 * Math.abs(u)), 2.2); }
    }
    const w = Math.ceil(W * K), h = Math.ceil(H * K), m = document.createElement('canvas'); m.width = w; m.height = h;
    const g = m.getContext('2d'), im = g.createImageData(w, h), d = im.data, hi = [[222, 230, 233], [243, 246, 247], [248, 250, 251]][lv], lo = [[122, 139, 148], [82, 98, 111], [52, 65, 82]][lv];
    for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) {
      const y0 = by - q / K, x0 = p / K - W / 2, ax = x0 + i * 90 + lv * 300, up = clamp(y0 / ht, 0, 1), anv = lv === 2 ? sm(0.76, 0.88, up) : 0;
      const x = x0 + 5 * ns(ax / 13, y0 / 13) + 2.6 * ns(ax / 5.5, y0 / 5.5 + 30), y = y0 + 5 * ns(ax / 13 + 60, y0 / 13) + 2.6 * ns(ax / 5.5 + 60, y0 / 5.5);
      let sum = 0, nx = 0, ny = 0;
      for (let k = 0; k < pf.length; k++) { const f = pf[k], R = f[2] * 1.5, dx = (x - f[0]) / (f[3] * R), dy = (y - f[1]) / R, r2 = dx * dx + dy * dy; if (r2 >= 1) continue; const v = (1 - r2) * (1 - r2), z = v * v * (1 + 0.012 * k); sum += v; nx += dx * z; ny += dy * z; }
      if (sum <= 0) continue;
      const wz = Math.pow(sum, 1.25) + 0.12, fib = anv ? 0.35 * ns(ax / 26, y0 / 2.6) * anv : 0;
      const al = sm(0.05, 0.62, sum * (1 + fib * 1.4) + 0.1 * ns(ax / 4, y0 / 4)) * sm(-3, 9, y0 + 4 * ns(ax / 18, 3) + 2 * ns(ax / 6, 9)); if (al <= 0) continue;
      const soft = 0.08 * ns(ax / 24, y0 / 20 + 8) + 0.035 * ns(ax / 7, y0 / 7);
      const L = clamp(0.17 + 0.6 * Math.pow(up, 0.72) + 0.75 * clamp((-0.5 * nx + 0.85 * ny) / wz, -0.4, 0.5) + soft, 0, 1), o4 = (q * w + p) * 4;
      for (let j = 0; j < 3; j++) d[o4 + j] = lerp(lo[j], hi[j], L);
      d[o4 + 3] = 255 * al * (1 - 0.22 * anv);
    }
    g.putImageData(im, 0, 0); return (store[key] = { m, W, H, by, hw, ht });
  }

  /* 背景：天空、遠山、陸地與海（海岸線和回波圖上的是同一條） */
  function scene() {
    if (store.bg) return store.bg;
    const [m, g] = mk(P.w, P.h, 1.5); g.translate(-P.x, -P.y);
    let q = g.createLinearGradient(0, P.y, 0, HZ); q.addColorStop(0, '#1f3a47'); q.addColorStop(0.6, '#3f6472'); q.addColorStop(1, '#7f9fa3'); g.fillStyle = q; g.fillRect(P.x, P.y, P.w, HZ - P.y + 2);
    q = g.createLinearGradient(0, HZ, 0, P.y + P.h); q.addColorStop(0, '#5d8d9b'); q.addColorStop(0.25, '#2f6a80'); q.addColorStop(1, '#174357'); g.fillStyle = q; g.fillRect(P.x, HZ, P.w, 300);
    for (let j = 0; j < 150; j++) { const f = Math.pow(hash(j), 1.6), y = HZ + 3 + f * 195, x = 250 + hash(j + 300) * 280; g.strokeStyle = 'rgba(205,232,238,' + (0.1 + 0.12 * hash(j + 9)) + ')'; g.lineWidth = 1 + f; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + 26 * f, y); g.stroke(); }
    /* 陸地 */
    const land = () => { g.beginPath(); g.moveTo(P.x, HZ); for (let n = 136; n >= -116; n -= 2) g.lineTo(sx(coastE(n)), sy(n)); g.lineTo(P.x, P.y + P.h + 6); g.closePath(); };
    q = g.createLinearGradient(0, HZ, 0, P.y + P.h); q.addColorStop(0, '#6f8f7c'); q.addColorStop(0.35, '#55794f'); q.addColorStop(1, '#36573a'); g.fillStyle = q; land(); g.fill();
    g.save(); land(); g.clip();
    for (let j = 0; j < 420; j++) { const f = Math.pow(hash(j + 50), 1.3), y = HZ + 4 + f * 196, x = P.x + hash(j + 700) * 380; g.fillStyle = hash(j + 5) > 0.5 ? 'rgba(28,56,36,0.28)' : 'rgba(160,186,120,0.16)'; g.beginPath(); g.ellipse(x, y, 5 + 15 * f, 1.6 + 3.4 * f, 0, 0, TAU); g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(232,224,190,0.75)'; g.lineWidth = 2.5; g.beginPath(); for (let n = 136; n >= -116; n -= 2) g.lineTo(sx(coastE(n)), sy(n)); g.stroke();
    /* 遠山三層 */
    [['#6c8b93', 58, 95, 11], ['#51737a', 42, 60, 47], ['#416159', 24, 38, 83]].forEach(([col, hh, wl, sd], k) => {
      q = g.createLinearGradient(0, HZ - hh, 0, HZ + 4); q.addColorStop(0, col); q.addColorStop(1, ['#8aa6a8', '#6f908f', '#5a7c68'][k]); g.fillStyle = q; g.beginPath(); g.moveTo(P.x, HZ + 3);
      for (let x = P.x; x <= 345 - k * 25; x += 2) g.lineTo(x, HZ + 2 - hh * sm(345 - k * 25, 170, x) * clamp(0.62 + 0.75 * ns(x / wl, sd) + 0.24 * ns(x / 15, sd + 5) + 0.08 * ns(x / 5, sd), 0.05, 1.5));
      g.lineTo(345 - k * 25, HZ + 3); g.closePath(); g.fill();
    });
    /* 距離圈：40、80、120 km（跟回波圖同一組） */
    g.setLineDash([7, 6]); g.lineWidth = 1.8; g.strokeStyle = 'rgba(246,243,234,0.42)';
    [40, 80, 120].forEach(r => { g.beginPath(); g.ellipse(CX, GY, r * KX, r * KY, 0, 0, TAU); g.stroke(); });
    g.setLineDash([]);
    return (store.bg = m);
  }

  /* 雷達站：小丘、混凝土塔、平臺；圓球雷達罩另外畫（裡面的天線會轉） */
  const TW = { w: 150, h: 130 };
  function tower() {
    if (store.tw) return store.tw;
    const [m, g] = mk(TW.w, TW.h, 2); g.translate(75, 105);     /* 原點＝塔底中央 */
    let q = g.createLinearGradient(0, -14, 0, 20); q.addColorStop(0, '#7d9d63'); q.addColorStop(1, '#40633f'); g.fillStyle = q; g.beginPath(); g.moveTo(-72, 18); g.bezierCurveTo(-44, 12, -38, -8, -14, -8); g.lineTo(20, -8); g.bezierCurveTo(42, -8, 48, 12, 72, 18); g.quadraticCurveTo(0, 27, -72, 18); g.fill();
    /* 機房 */
    g.fillStyle = '#c9cfc8'; g.fillRect(12, -22, 26, 17); g.fillStyle = '#8d9994'; g.fillRect(30, -22, 8, 17); g.fillStyle = '#5e6e6b'; g.fillRect(10, -25, 30, 4); g.fillStyle = '#35505a'; g.fillRect(16, -17, 7, 6);
    /* 塔身 */
    q = g.createLinearGradient(-15, 0, 15, 0); q.addColorStop(0, '#dfe3dd'); q.addColorStop(0.45, '#c3cac4'); q.addColorStop(1, '#78857f'); g.fillStyle = q; g.beginPath(); g.moveTo(-12, -64); g.lineTo(12, -64); g.lineTo(15, -4); g.quadraticCurveTo(0, 1, -15, -4); g.closePath(); g.fill();
    g.fillStyle = '#3d5660'; [-52, -36, -20].forEach(y => g.fillRect(-4, y, 7, 8)); g.fillStyle = '#4a5c58'; g.fillRect(-5, -11, 9, 10);
    /* 平臺與欄杆 */
    q = g.createLinearGradient(-26, 0, 26, 0); q.addColorStop(0, '#e6e9e3'); q.addColorStop(1, '#7f8c86'); g.fillStyle = q; g.beginPath(); g.ellipse(0, -65, 26, 5.5, 0, 0, TAU); g.fill(); g.fillRect(-26, -69, 52, 4); g.fillStyle = '#aeb9b2'; g.beginPath(); g.ellipse(0, -69, 26, 5, 0, 0, TAU); g.fill();
    g.strokeStyle = '#e6e9e3'; g.lineWidth = 1.2; for (let x = -25; x <= 25; x += 10) { g.beginPath(); g.moveTo(x, -68); g.lineTo(x, -77); g.stroke(); } g.beginPath(); g.moveTo(-25, -77); g.lineTo(25, -77); g.stroke();
    return (store.tw = m);
  }
  function radome(c, az, glow) {
    const y = GY - H0, R = 27, a = az * RAD, dx = Math.sin(a), dn = Math.cos(a);
    c.drawImage(tower(), CX - 75, GY - 105, TW.w, TW.h);
    if (glow > 0.01) { const q = c.createRadialGradient(CX, y, R * 0.7, CX, y, R * 2.1); q.addColorStop(0, `rgba(77,225,255,${0.75 * glow})`); q.addColorStop(1, 'rgba(77,225,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(CX, y, R * 2.1, 0, TAU); c.fill(); }
    let q = c.createRadialGradient(CX - 9, y - 11, 3, CX, y, R); q.addColorStop(0, '#ffffff'); q.addColorStop(0.5, '#dfe6e3'); q.addColorStop(1, '#8b9c99'); c.fillStyle = q; c.beginPath(); c.arc(CX, y, R, 0, TAU); c.fill();
    /* 罩內的碟形天線（透視畫法）：開口朝 az */
    c.save(); c.beginPath(); c.arc(CX, y, R - 1, 0, TAU); c.clip(); c.globalAlpha = 0.8;
    c.strokeStyle = '#56696b'; c.lineWidth = 4; c.beginPath(); c.moveTo(CX, y + R); c.lineTo(CX, y); c.stroke();
    const back = [CX - dx * 5, y + dn * 1.5], front = [CX + dx * 4, y - dn * 1.2], fw = Math.max(1.6, 15 * Math.abs(dn));
    c.fillStyle = '#6d8284'; c.beginPath(); c.moveTo(front[0], front[1] - 16); c.quadraticCurveTo(back[0] - dx * 9 - fw, back[1], front[0], front[1] + 16); c.quadraticCurveTo(back[0] - dx * 9 + fw, back[1], front[0], front[1] - 16); c.fill();
    c.fillStyle = dn > 0 ? '#5a6e70' : '#a9bbb9'; c.beginPath(); c.ellipse(front[0], front[1], fw, 16, 0, 0, TAU); c.fill(); c.strokeStyle = '#3c5052'; c.lineWidth = 1.4; c.stroke();
    if (dn < 0.5) { c.strokeStyle = '#3c5052'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(front[0], front[1]); c.lineTo(front[0] + dx * 11, front[1] - dn * 4); c.stroke(); c.fillStyle = '#ff8040'; c.beginPath(); c.arc(front[0] + dx * 12, front[1] - dn * 4, 2.6, 0, TAU); c.fill(); }
    c.restore();
    /* 罩面的拼接線 */
    c.strokeStyle = 'rgba(70,92,94,0.38)'; c.lineWidth = 1; [0.35, 0.8].forEach(f => { c.beginPath(); c.ellipse(CX, y, R * f, R, 0, 0, TAU); c.stroke(); }); [-0.5, 0, 0.5].forEach(f => { c.beginPath(); c.ellipse(CX, y + R * f, R * Math.sqrt(1 - f * f), 4, 0, 0, Math.PI); c.stroke(); });
  }

  /* ── 雲和雨 ── */
  function drawCell(c, o, t, hit) {
    const im = cloud(o.i, S.lv), gx = sx(o.e), gy = sy(o.n), y0 = gy - BASE, rw = im.hw * 0.74, lv = S.lv;
    /* 雨幕：淡淡的灰藍色 ＋ 雨絲 */
    const q = c.createLinearGradient(0, y0 - 8, 0, gy + 6); q.addColorStop(0, `rgba(176,205,218,${[0.16, 0.3, 0.42][lv]})`); q.addColorStop(1, `rgba(176,205,218,${[0.03, 0.09, 0.16][lv]})`);
    c.fillStyle = q; c.beginPath(); c.moveTo(gx - rw, y0 - 8); c.lineTo(gx + rw, y0 - 8); c.lineTo(gx + rw - 6, gy); c.quadraticCurveTo(gx - 6, gy + 12, gx - rw - 6, gy); c.closePath(); c.fill();
    const N = Math.round([20, 46, 84][lv] * o.s / 24), len = [7, 12, 17][lv]; c.lineCap = 'round'; c.lineWidth = [1.2, 1.7, 2.3][lv]; c.strokeStyle = `rgba(214,238,248,${[0.6, 0.72, 0.82][lv]})`; c.beginPath();
    for (let j = 0; j < N; j++) { const xx = hash(j + o.i * 97) * 2 - 1, end = gy + 8 * Math.sqrt(1 - xx * xx) * (hash(j + 13) * 2 - 1), f = (t * [1.5, 2, 2.5][lv] + hash(j + 41)) % 1, y = lerp(y0 - 6, end - len, f), x = gx + xx * rw - 6 * f; c.moveTo(x, y); c.lineTo(x - 1.6, y + len); } c.stroke();
    if (lv === 2 && o.k > 0.85) {                                /* 閃電：偶爾一下 */
      const T = 5.2, f = (t + o.i * 2.3) % T, id = Math.floor((t + o.i * 2.3) / T);
      if (f < 0.28) { c.save(); c.globalAlpha = 1 - f / 0.28; e_pen(c); let x = gx + (hash(id) - 0.5) * rw * 0.8, y = y0 - 4; c.beginPath(); c.moveTo(x, y); for (let j = 1; j <= 5; j++) { x += (hash(id * 7 + j) - 0.5) * 20; y = lerp(y0 - 4, gy, j / 5); c.lineTo(x, y); } c.strokeStyle = 'rgba(200,180,255,0.6)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#fffbe0'; c.lineWidth = 2.6; c.stroke(); c.restore(); }
    }
    c.drawImage(im.m, gx - im.W / 2, y0 - im.by + 6, im.W, im.H);
    if (hit > 0.02) { const [hx, hy] = [gx, sy(o.n, beamH(o.r))], g = c.createRadialGradient(hx, hy, 2, hx, hy, 46); g.addColorStop(0, `rgba(77,225,255,${0.75 * hit})`); g.addColorStop(1, 'rgba(77,225,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 46, 0, TAU); c.fill(); }
  }

  /* ── 電磁波 ── */
  /* 波束：由天線往 az 方向的細長扇形 */
  function beam(c, az, r1, a) {
    const p0 = bp(az, 9), p1 = bp(az, r1), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < 3) return;
    const ux = (p1[0] - p0[0]) / L, uy = (p1[1] - p0[1]) / L, w = 5 + r1 * 0.17;
    const q = c.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); q.addColorStop(0, `rgba(255,224,102,${a})`); q.addColorStop(1, `rgba(255,224,102,${a * 0.35})`);
    c.fillStyle = q; c.beginPath(); c.moveTo(p0[0] - uy * 4, p0[1] + ux * 4); c.lineTo(p1[0] - uy * w, p1[1] + ux * w); c.lineTo(p1[0] + uy * w, p1[1] - ux * w); c.lineTo(p0[0] + uy * 4, p0[1] - ux * 4); c.closePath(); c.fill();
  }
  /* 一組波前（4 道弧線）；dir ＋1 往外、−1 往回 */
  function pulse(c, az, r, dir, col, lw, a, spread) {
    if (a <= 0.01) return; c.save(); c.lineCap = 'round'; const A = c.globalAlpha;
    for (let k = 0; k < 4; k++) {
      const q = r - dir * k * 4.2; if (q < 11 || q > RMAX + 1 || (dir < 0 && q > RA + 1)) continue;
      const p = bp(az, q), p2 = bp(az, q + 1), th = Math.atan2(p2[1] - p[1], p2[0] - p[0]) + (dir < 0 ? Math.PI : 0), w = spread(q), R = w * 1.9;
      const arc = () => { c.beginPath(); c.arc(p[0] - Math.cos(th) * R, p[1] - Math.sin(th) * R, R, th - 0.52, th + 0.52); c.stroke(); };
      c.globalAlpha = A * a * (1 - k * 0.17); c.strokeStyle = 'rgba(10,26,30,0.7)'; c.lineWidth = lw + 3; arc(); c.strokeStyle = col; c.lineWidth = lw; arc();
    }
    c.restore();
  }
  const outW = r => 9 + r * 0.25, backW = r => 9 + (RA - r) * 0.2;
  const echoLw = () => [2, 3.2, 4.6][S.lv], echoA = () => [0.7, 0.88, 1][S.lv];

  /* 目前這一刻的脈衝位置（km）：out＝往外的波、back＝回波；沒有就 null */
  function wave() {
    const { step, u } = S; let out = null, back = null, oa = 1;
    if (step === 1) { if (u > 0.7) out = lerp(8, 52, (u - 0.7) / 3.8); }
    else if (step === 2) { out = 52 + Math.max(0, u - 0) * 11.6; if (out > RMAX) out = null; else oa = out > RA ? 0.8 : 1; if (u > 2) back = lerp(RA, 46, clamp((u - 2) / 6, 0, 1)); }
    else if (step === 3) { if (u < 3) back = lerp(46, 10, u / 3); }
    return { out, back, oa };
  }
  const azNow = () => S.step < 4 ? AZ0 : AZ0 + 360 * Math.max(0, S.u - LEAD) / TURN;

  /* ── 回波資料：極座標，每 1° × 1 km 一格（跟真的雷達一樣一格一格）── */
  function dbzField(lv) {
    const F = new Float32Array(360 * RMAX);
    for (let a = 0; a < 360; a++) for (let r = 0; r < RMAX; r++) {
      const e = (r + 0.5) * Math.sin((a + 0.5) * RAD), n = (r + 0.5) * Math.cos((a + 0.5) * RAD); let z = 0;
      for (const o of CELLS) {
        const ex = e - o.e, ny = n - o.n; if (ex * ex + ny * ny > o.s * o.s * 4) continue;
        const wx = ex + 5.5 * ns(e / 13 + o.i * 9, n / 13 + lv * 3), wy = ny + 5.5 * ns(e / 13 + 40, n / 13 + o.i * 7), rt = 0.7 + o.i * 0.9, dx = wx * Math.cos(rt) + wy * Math.sin(rt), dy = -wx * Math.sin(rt) + wy * Math.cos(rt);
        const sz = o.s * [1.1, 1.06, 0.98][lv], core = (cx, cy, r) => 1 - Math.hypot(dx / 1.18 - cx * sz, dy / 0.86 - cy * sz) / (sz * r);
        const v = fbm(e / 5.5 + 50, n / 5.5 + lv * 7, 2), pk = PEAK[lv] * (0.55 + 0.45 * o.k);
        const q = clamp(Math.max(core(0, 0, 1.02), core(0.42, 0.2, 0.62) * 0.92, core(-0.45, -0.22, 0.58) * 0.8) + 0.1 * fbm(e / 9, n / 9 + 20, 2), 0, 1);
        z = Math.max(z, q <= 0 ? 0 : 8 + (pk - 8) * Math.pow(q, [0.55, 0.8, 0.85][lv]) + v * [4, 5, 6][lv] * (q < 0.85 ? 1 : 0.4));
      }
      F[a * RMAX + r] = Math.min(z, [31, 48, 64][lv]);
    }
    return F;
  }
  const PK = 1.5;
  function echoImg(lv) {
    const key = 'e' + lv; if (store[key]) return store[key];
    const F = dbzField(lv), N = Math.round(M.R * 2 * PK), m = document.createElement('canvas'); m.width = m.height = N;
    const g = m.getContext('2d'), im = g.createImageData(N, N), d = im.data, C = COL.map(kRGB);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const e = (x + 0.5 - N / 2) / PK / MK, n = -(y + 0.5 - N / 2) / PK / MK, r = Math.hypot(e, n); if (r >= RMAX) continue;
      const a = Math.floor(((Math.atan2(e, n) / RAD) + 360) % 360) % 360, z = F[a * RMAX + Math.floor(r)]; if (z < 15) continue;
      const q = C[Math.min(COL.length - 1, Math.floor((z - 15) / 5))], o = (y * N + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    /* 底下墊同一張底盤，整張不透明：一格一格蓋上去時，扇形邊緣才不會留下半透明的縫 */
    const D = (M.R * 2 + 8) * PK; g.globalCompositeOperation = 'destination-over'; g.drawImage(dial(), (N - D) / 2, (N - D) / 2, D, D); return (store[key] = m);
  }
  /* 螢幕上的回波圖：只有掃描線掃過的扇形，才從 echoImg 抄過來 */
  function screen() { if (!store.scr) { store.scr = document.createElement('canvas'); store.scr.width = store.scr.height = Math.round(M.R * 2 * PK); } return store.scr; }
  function wipe() { const m = screen(); m.getContext('2d').clearRect(0, 0, m.width, m.height); S.painted = AZ0; S.ray = false; }
  function paint(a0, a1) {   /* 往回多蓋 2°，把上一格扇形邊緣的半透明縫蓋掉 */
    const m = screen(), g = m.getContext('2d'), h = m.width / 2; if (a1 - a0 > 358) a0 = a1 - 358;
    g.save(); g.beginPath(); g.moveTo(h, h); g.arc(h, h, h, (a0 - 92) * RAD, (a1 - 90) * RAD); g.closePath(); g.clip(); g.drawImage(echoImg(S.lv), 0, 0); g.restore();
  }

  /* 回波圖的底盤 */
  function dial() {
    if (store.dl) return store.dl;
    const w = M.R * 2 + 8, [m, g] = mk(w, w, 1.5); g.translate(w / 2 - M.x, w / 2 - M.y);
    g.fillStyle = '#0c1e24'; g.beginPath(); g.arc(M.x, M.y, M.R, 0, TAU); g.fill();
    g.save(); g.clip(); g.fillStyle = '#1b3029'; g.beginPath(); g.moveTo(M.x - M.R, M.y - M.R); for (let n = 122; n >= -122; n -= 2) g.lineTo(mx(coastE(n)), my(n)); g.lineTo(M.x - M.R, M.y + M.R); g.closePath(); g.fill(); g.restore();
    return (store.dl = m);
  }
  function grid(c) {
    c.save(); c.beginPath(); c.arc(M.x, M.y, M.R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(232,224,190,0.5)'; c.lineWidth = 1.6; c.beginPath(); for (let n = 122; n >= -122; n -= 4) c.lineTo(mx(coastE(n)), my(n)); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 1.4; c.setLineDash([6, 5]); [40, 80].forEach(r => { c.beginPath(); c.arc(M.x, M.y, r * MK, 0, TAU); c.stroke(); }); c.setLineDash([]);
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2; c.beginPath(); c.arc(M.x, M.y, M.R, 0, TAU); c.stroke();
    e_ln(c, M.x - M.R, M.y, M.x + M.R, M.y, 'rgba(246,243,234,0.16)', 1); e_ln(c, M.x, M.y - M.R, M.x, M.y + M.R, 'rgba(246,243,234,0.16)', 1);
  }
  function txt(c, s, x, y, col, al, size) { c.save(); c.lineJoin = 'round'; c.font = `bold ${size || FS}px "Noto Sans TC", "JetBrains Mono"`; c.textAlign = al || 'left'; c.strokeStyle = 'rgba(9,24,22,0.85)'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  function tag(c, s, x, y, col, al) { c.save(); c.font = `bold ${FS}px "Noto Sans TC", "JetBrains Mono"`; const w = c.measureText(s).width, L = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; c.fillStyle = 'rgba(9,24,22,0.86)'; e_rr(c, L - 8, y - 23, w + 16, 32, 7); c.fill(); c.textAlign = 'left'; c.fillStyle = col; c.fillText(s, L, y); c.restore(); }

  function drawPPI(c, w) {
    const D = M.R * 2 + 8, az = azNow(), ca = (az - 90) * RAD;
    c.drawImage(dial(), M.x - D / 2, M.y - D / 2, D, D);
    c.drawImage(screen(), M.x - M.R, M.y - M.R, M.R * 2, M.R * 2);
    grid(c);
    /* 掃描線＋拖尾 */
    c.save(); c.beginPath(); c.arc(M.x, M.y, M.R, 0, TAU); c.clip();
    if (S.step === 4) for (let k = 0; k < 10; k++) { c.fillStyle = `rgba(255,224,102,${0.02 + 0.016 * k})`; c.beginPath(); c.moveTo(M.x, M.y); c.arc(M.x, M.y, M.R, ca - (10 - k) * 0.045, ca - (9 - k) * 0.045); c.closePath(); c.fill(); }
    const ux = Math.cos(ca), uy = Math.sin(ca); e_ln(c, M.x, M.y, M.x + ux * M.R, M.y + uy * M.R, S.step === 4 ? 'rgba(255,240,170,0.95)' : 'rgba(255,224,102,0.45)', S.step === 4 ? 3 : 2);
    /* 同一個脈衝，在圖上的位置 */
    const arc = (r, col, lw, a) => { if (r == null || a <= 0) return; c.save(); c.globalAlpha *= a; c.lineCap = 'round'; for (let k = 0; k < 2; k++) { c.strokeStyle = k ? col : 'rgba(9,24,22,0.8)'; c.lineWidth = k ? lw : lw + 3; c.beginPath(); c.arc(M.x, M.y, Math.max(4, r * MK), ca - 0.13, ca + 0.13); c.stroke(); } c.restore(); };
    arc(w.out, YEL, 5, w.oa); arc(w.back, CYN, echoLw() + 1, echoA());
    c.restore();
    c.fillStyle = WHITE; c.beginPath(); c.arc(M.x, M.y, 6, 0, TAU); c.fill(); c.strokeStyle = '#0c1e24'; c.lineWidth = 2; c.stroke();
    /* 方位、距離 */
    txt(c, tr('北', 'N'), M.x, M.y - M.R + 25, WHITE, 'center'); txt(c, tr('南', 'S'), M.x, M.y + M.R - 9, WHITE, 'center'); txt(c, tr('西', 'W'), M.x - M.R + 8, M.y + 8, WHITE, 'left'); txt(c, tr('東', 'E'), M.x + M.R - 8, M.y + 8, WHITE, 'right');
    const q = Math.SQRT1_2 * MK; txt(c, '40', M.x + 40 * q, M.y + 40 * q + 8, DIM, 'center'); txt(c, '80 km', M.x + 80 * q, M.y + 80 * q + 8, DIM, 'center');
    if (S.step === 3 && S.ray) tag(c, tr('這裡有回波', 'Echo here'), mx(CELLS[0].e) - 22, my(CELLS[0].n) - 32, CYN, 'center');
  }
  function scale(c) {
    const x = 598, y = 456, w = 27, h = 22;
    COL.forEach((q, i) => { c.fillStyle = q; c.fillRect(x + i * w, y, w + 0.5, h); }); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 1.5; c.strokeRect(x, y, w * 10, h);
    for (let v = 20; v <= 60; v += 10) { const X = x + (v - 15) / 5 * w; e_ln(c, X, y + h, X, y + h + 6, 'rgba(246,243,234,0.8)', 1.5); txt(c, String(v), X, y + h + 27, WHITE, 'center'); }
    txt(c, tr('弱', 'Weak'), x - 9, y + 19, WHITE, 'right'); txt(c, tr('強', 'Strong'), x + w * 10 + 9, y + 19, WHITE, 'left'); txt(c, 'dBZ', x + w * 10 + 9, y + h + 27, DIM, 'left');
  }

  /* ── 放大鏡（第 2 步）：雲裡的水滴、冰晶。波由左（雷達那邊）往右；每一顆被波掃到時，往左反射一點點 ── */
  const drops = [0, 1, 2].map(lv => {
    const n = [13, 24, 34][lv], out = [];
    for (let j = 0, tries = 0; out.length < n && tries < 4000; tries++) {
      const ice = out.length % 4 === 3, r = ice ? [6, 9, 12][lv] * (0.8 + 0.5 * hash(tries + 5)) : [3.2, 5.5, 8][lv] * (0.7 + 0.9 * hash(tries + 77)), x = (hash(tries + lv * 50) * 2 - 1) * 165, y = (hash(tries * 1.7 + 900) * 2 - 1) * 165;
      if (Math.hypot(x, y) > 166 - r || out.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + [20, 13, 9][lv])) continue;
      out.push({ x, y, r, ice, a: hash(tries + 3) * 1.05, ph: hash(j++) * 6 });
    }
    return out;
  });
  function lens(c, t, a) {
    const o0 = CELLS[0], hx = sx(o0.e), hy = sy(o0.n, beamH(RA)), k = a, X = lerp(hx, M.x, k), Y = lerp(hy, M.y, k), s = Math.max(0.05, k), R = M.R;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.65)'; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, 15, 0, TAU); c.stroke();
    if (k > 0.3) { c.beginPath(); c.moveTo(hx + 5, hy - 14); c.lineTo(X - R * s * 0.42, Y - R * s * 0.907); c.moveTo(hx + 5, hy + 14); c.lineTo(X - R * s * 0.42, Y + R * s * 0.907); c.stroke(); }
    c.translate(X, Y); c.scale(s, s);
    const q = c.createLinearGradient(0, -R, 0, R); q.addColorStop(0, '#3d5868'); q.addColorStop(1, '#1d333f'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.save(); c.clip();
    const T = 3.2, sp = 2 * (R + 60) / T, gap = 1.6;                      /* 波前速度、兩波之間的間隔（秒） */
    const fr = [0, 1].map(j => ((t + j * gap) % T) * sp - R - 60);
    /* 往前的波：黃色波前，通過後幾乎一樣亮（大部分穿過去） */
    fr.forEach(x => { for (let j = 0; j < 3; j++) { c.strokeStyle = `rgba(255,224,102,${0.85 - j * 0.22})`; c.lineWidth = 4 - j * 0.6; c.beginPath(); c.arc(x - j * 11 - 700, 0, 700, -0.27, 0.27); c.stroke(); } });
    const D = drops[S.lv];
    /* 反射：細的青色弧，往左擴散 */
    c.lineCap = 'round';
    D.forEach(o => fr.forEach(x => { const age = (x - o.y * o.y / 1400 - o.x) / sp; if (age < 0 || age > 0.85) return; const d = o.r + age * 78, al = (1 - age / 0.85) * clamp(0.3 + o.r / 13, 0.35, 1); c.strokeStyle = `rgba(77,225,255,${al})`; c.lineWidth = clamp(o.r * 0.34, 1.3, 4); c.beginPath(); c.arc(o.x, o.y, d, Math.PI - 0.62, Math.PI + 0.62); c.stroke(); }));
    D.forEach(o => {
      const y = o.y + Math.sin(t * 1.1 + o.ph) * 2, lit = fr.some(x => { const q = x - o.y * o.y / 1400 - o.x; return q > 0 && q < 40; });
      if (o.ice) { c.save(); c.translate(o.x, y); c.rotate(o.a + t * 0.12); c.strokeStyle = lit ? '#ffffff' : '#d9ecf5'; c.lineWidth = 1.9; c.beginPath(); for (let j = 0; j < 6; j++) { const p = j * Math.PI / 3, cs = Math.cos(p), sn = Math.sin(p); c.moveTo(0, 0); c.lineTo(cs * o.r, sn * o.r); [-1, 1].forEach(g => { const b = p + g * 0.95; c.moveTo(cs * o.r * 0.55, sn * o.r * 0.55); c.lineTo(cs * o.r * 0.55 + Math.cos(b) * o.r * 0.36, sn * o.r * 0.55 + Math.sin(b) * o.r * 0.36); }); } c.stroke(); c.restore(); }
      else { c.fillStyle = lit ? '#a8e2ff' : '#6fb9e2'; c.beginPath(); c.ellipse(o.x, y, o.r, o.r * 0.93, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,56,78,0.7)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(o.x - o.r * 0.35, y - o.r * 0.35, Math.max(1, o.r * 0.24), 0, TAU); c.fill(); }
    });
    c.restore(); c.strokeStyle = WHITE; c.lineWidth = 4 / Math.max(0.5, s); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.restore();
    if (k > 0.98) {
      e_arrow(c, 590, 468, 646, 468, YEL, 6, 15); txt(c, tr('大部分穿過去', 'Most passes through'), 662, 476, YEL);
      e_arrow(c, 646, 504, 590, 504, CYN, 3.5, 13); txt(c, tr('一小部分反射＝回波', 'A little reflects: echo'), 662, 512, CYN);
    }
  }

  /* ── 主畫面 ── */
  function drawScene(c, t, w) {
    const az = azNow(), N = Math.cos(az * RAD) > 0, st = S.step, u = S.u;
    c.save(); e_rr(c, P.x, P.y, P.w, P.h, 12); c.clip(); c.drawImage(scene(), P.x, P.y, P.w, P.h);
    /* 地面上的方向線（波束正下方），長度到 120 km */
    if (st === 4) { c.setLineDash([8, 6]); e_ln(c, CX, GY, sx(RMAX * Math.sin(az * RAD)), sy(RMAX * Math.cos(az * RAD)), 'rgba(255,224,102,0.75)', 2.5); c.setLineDash([]); }
    [...CELLS].sort((a, b) => b.n - a.n).forEach(o => {
      let hit = 0; if (st === 4 && u > LEAD) { const d = Math.abs(((az - o.az + 540) % 360) - 180); hit = sm(o.s / o.r / RAD * 0.95, 0, d); } else if (o.i === 0 && st === 2 && u > 1.7) hit = 0.55 * sm(1.7, 2.2, u) * (0.75 + 0.25 * Math.sin(t * 5));
      drawCell(c, o, t, hit);
    });
    const glow = st === 3 && u > 2.6 ? Math.exp(-Math.max(0, u - 3) * 0.7) * sm(2.6, 3, u) : 0;
    const bm = () => {
      if (st === 4) { beam(c, az, RMAX, 0.42); if (u > LEAD) { const f = (t * 1.6) % 1; pulse(c, az, 12 + f * 105, 1, YEL, 3.2, 1 - f * 0.4, outW); } return; }
      if (w.out != null) beam(c, az, w.out, 0.34); else if (st === 1) beam(c, az, 14, 0.4);
      if (w.out != null) pulse(c, az, w.out, 1, YEL, 4.5, w.oa, outW); if (w.back != null) pulse(c, az, w.back, -1, CYN, echoLw(), echoA(), backW);
    };
    if (N && st === 4) bm(); radome(c, az, glow); if (!(N && st === 4)) bm();
    /* 標籤 */
    txt(c, tr('示意圖，不按比例', 'Not to scale'), P.x + 12, P.y + 28, DIM);
    txt(c, tr('雷達站', 'Radar'), CX, GY + 42, WHITE, 'center'); txt(c, tr('西', 'W'), P.x + 10, GY + 82, WHITE); txt(c, tr('東', 'E'), P.x + P.w - 10, GY + 82, WHITE, 'right');
    if (st === 1 && u > 1.2) tag(c, tr('電磁波', 'Microwaves'), 262, 346, YEL);
    if (st === 2 && w.back != null && u > 2.8) tag(c, tr('回波', 'Echo'), 268, 346, CYN);
    if (st === 3) {
      if (u < 3) tag(c, tr('回波', 'Echo'), 268, 346, CYN);
      else {                                                       /* 量出距離：沿著波束正下方的地面 */
        const a = clamp((u - 3) / 0.9, 0, 1), y1 = GY + 4, x1 = CX + 12, x2 = lerp(x1, sx(CELLS[0].e), a); e_pen(c);
        [['rgba(9,24,22,0.85)', 8], [YEL, 4]].forEach(([q, lw]) => { c.strokeStyle = q; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1 - 8); c.lineTo(x1, y1 + 8); c.moveTo(x1, y1); c.lineTo(x2, y1); c.moveTo(x2, y1 - 8); c.lineTo(x2, y1 + 8); c.stroke(); });
        if (a >= 1) tag(c, tr('約 75 km', 'about 75 km'), 325, y1 + 37, YEL, 'center');
      }
    }
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; e_rr(c, P.x, P.y, P.w, P.h, 12); c.stroke();
  }
  const CAP = [
    [['雷達主動發射電磁波（微波），', '以光速往天線對準的方向傳出去。'], ['The radar sends out its own microwaves.', 'They travel at the speed of light.']],
    [['電磁波碰到雲裡的水滴、冰晶，', '一小部分會反射回來，叫做「回波」。'], ['The waves meet drops and ice crystals.', 'A small part reflects back: the echo.']],
    [['來回約 0.0005 秒，共走約 150 km，', '所以雲在一半的距離：約 75 km。'], ['There and back: 0.0005 s, about 150 km.', 'The cloud is half that far: 75 km.']],
    [['天線轉一圈，收集每個方向的回波，', '拼成由上往下看的雷達回波圖。'], ['One full turn collects echoes from', 'every direction: a map from above.']]
  ];
  function draw(c, t, dt) {
    if (S.vis <= 0) return;
    if (S.last && t - S.last > 1) go(S.step);                      /* 離開分頁再回來：這一步重播 */
    S.last = t;
    if (S.vis >= 0.35 && !document.getElementById('introScreen')) S.u += clamp(dt || 0, 0, 0.05);
    const d = DUR[S.step - 1]; if (S.step < 4) S.u = Math.min(S.u, d);
    /* 更新回波圖 */
    if (S.step === 3 && !S.ray && S.u >= 3) { paint(AZ0 - 1, AZ0 + 3); S.ray = true; }
    if (S.step === 4) { const az = azNow(); if (az > S.painted) { paint(S.painted, az); S.painted = az; } }
    const w = wave(), L = S.step === 2 ? sm(1.2, 2, S.u) : 0;
    drawScene(c, t, w);
    txt(c, tr('從側面看（面向北方）', 'Side view (facing north)'), P.x + P.w / 2, 54, WHITE, 'center', 23);
    if (L < 1) { c.save(); c.globalAlpha = 1 - L; drawPPI(c, w); scale(c); c.restore(); }
    if (L > 0) lens(c, t, L);
    txt(c, S.step === 2 && L > 0.5 ? tr('放大看：雲裡的水滴、冰晶', 'Zoom: drops and ice crystals') : tr('雷達回波圖（由上往下看）', 'Radar echo map (from above)'), M.x, 54, WHITE, 'center', 23);
    const q = CAP[S.step - 1][currentLang === 'en' ? 1 : 0]; txt(c, q[0], P.x + 6, 502, YEL, 'left', 23); txt(c, q[1], P.x + 6, 531, YEL, 'left', 23);
    if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, STARTS[S.step - 1] + Math.min(S.u, d - 1e-3));
  }

  /* ── 按鈕 ── */
  function go(n) { S.step = n; S.u = 0; wipe(); if (n === 4) { S.ray = true; paint(AZ0 - 1, AZ0 + 3); } ui(); }
  function rain(k) { S.lv = k; if (S.step < 4) go(S.step); ui(); }   /* 第 4 步不清圖：掃描線掃過才換成新的雨勢 */
  function ui() {
    for (let i = 1; i <= 4; i++) wwOn('rd-s' + i, S.step === i); for (let i = 0; i < 3; i++) wwOn('rd-l' + i, S.lv === i);
    const zh = ['水滴、冰晶<b>少又小</b>，回波弱，回波圖大多是綠色', '水滴、冰晶<b>變多也變大</b>，回波變強，出現黃色、橘色', '水滴、冰晶<b>又多又大</b>，回波很強，出現紅色、紫色，可能有較強降水'][S.lv];
    const en = ['<b>few, small</b> drops and ice crystals give a weak echo, mostly green on the map', '<b>more and larger</b> drops and ice crystals give a stronger echo, with yellow and orange', '<b>many large</b> drops and ice crystals give a very strong echo in red and purple, so heavy rain is likely'][S.lv];
    wwStatus('rd-status', `<b>${['小雨', '大雨', '雷雨'][S.lv]}</b>：${zh}。${S.step === 4 ? '換一種雨勢，等掃描線掃過，圖才會更新。' : ''}`, `<b>${['Light rain', 'Heavy rain', 'Thunderstorm'][S.lv]}</b>: ${en}.${S.step === 4 ? ' Change the rain: the map updates only after the scan line passes.' : ''}`);
  }
  window.rdStep = go; window.rdGo = rain; window.RD = S;

  wipe();
  (function () {   /* 捲到看得見才開始播，免得老師還沒捲到就播完了 */
    const cv = document.getElementById('rdCanvas'); if (!cv || !('IntersectionObserver' in window)) return;
    S.vis = 0; new IntersectionObserver(es => { S.vis = es[es.length - 1].isIntersecting ? Math.max(0.01, es[es.length - 1].intersectionRatio) : 0; }, { threshold: [0, 0.1, 0.35, 0.6] }).observe(cv);
  })();
  if (!window.AnimBar) { const s = document.createElement('script'); s.src = 'assets/anim_progress_bar_1105_v1.js'; document.head.appendChild(s); }
  /* 趁空檔先算好離屏圖，一次一張 */
  (function idle() {
    const jobs = [scene, tower, dial]; [1, 0, 2].forEach(l => { CELLS.forEach(o => jobs.push(() => cloud(o.i, l))); jobs.push(() => echoImg(l)); });
    const next = () => { const j = jobs.shift(); if (!j) return; j(); setTimeout(next, 40); }; setTimeout(next, 900);
  })();
  waReg({ id: 'rd', tab: 1, cv: 'rdCanvas', W: 960, H: 540, draw, ui });
})();
