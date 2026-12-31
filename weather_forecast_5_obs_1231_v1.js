/* ==================================================================
   氣象資訊・分頁一的兩個互動（weather_forecast_5.html）
   ① 觀測天氣的四種方法（obCanvas，960 × 540）
      一張側面全景（世界座標 606 × 512）＋鏡頭：按按鈕，鏡頭飛到那一種觀測，右邊面板寫它量什麼。
      每個鏡頭位置各有一張預先畫好的離屏圖（同一個 world() 用不同倍率畫），所以拉近也不會糊。
      氣象衛星另外換成太空場景：地球圓盤用 assets/earth/blue_marble_july_1024.jpg 投影（以東經 140.7° 為中心），雲是示意的。
   ② 施放探空氣球（rsCanvas，960 × 540）：① 施放 → ② 穿過對流層 → ③ 越脹越大 → ④ 破裂 → ⑤ 降落傘落下
      一次播一步、播完停住；畫面完全由（步驟, 秒數）決定，鏡頭跟著氣球走。
      資料是臺灣附近的示意剖面：地面 25 °C，每升高 1 km 降 6.5 °C，對流層頂 16 km（−79 °C），再往上漸漸回暖；
      氣壓由氣溫剖面用流體靜力平衡算出；氣球體積 ∝ T／P，直徑 ∝ 體積的立方根（地面 1.5 m → 30 km 約 6 m）。
   用到 html 的共用工具：waReg、wwOn、wwStatus、wwWrap、wwWindName、wwF、e_*、tr、kCanvasPt；
   進度條用 assets/anim_progress_bar_1105_v1.js（本檔自動載入）
   ================================================================== */
(function () {
  'use strict';
  const TAU = Math.PI * 2, RAD = Math.PI / 180, FS = 22;
  const YEL = '#ffe066', CYN = '#4de1ff', WHITE = '#f6f3ea', DIM = '#b7c9c2', ORG = '#ff9a56';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p;
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const en = () => currentLang === 'en';

  /* ── 雜訊（和雷達那一頁同一套）── */
  const PM = (() => { const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(hash(i + 0.5) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return Uint8Array.from({ length: 512 }, (_, i) => a[i & 255]); })();
  const GXY = Array.from({ length: 256 }, (_, i) => [Math.cos(i * Math.PI / 128), Math.sin(i * Math.PI / 128)]);
  function ns(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), X = xi & 255, Y = yi & 255, fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const g = (i, j) => { const q = GXY[PM[PM[X + i] + ((Y + j) & 255)]]; return q[0] * (fx - i) + q[1] * (fy - j); };
    const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1), m = a + (b - a) * u, n = c + (d - c) * u; return (m + (n - m) * v) * 1.5;
  }
  const fbm = (x, y, o) => { let a = 0.55, s = 0; for (let i = 0; i < o; i++) { s += a * ns(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; } return s; };

  const store = {};
  function mk(w, h, k) { const m = document.createElement('canvas'); m.width = Math.ceil(w * k); m.height = Math.ceil(h * k); const g = m.getContext('2d'); g.scale(k, k); return [m, g]; }
  function lin(g, x0, y0, x1, y1, st) { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; }

  /* ── 文字 ── */
  const font = s => `bold ${s}px "Noto Sans TC", "JetBrains Mono"`;
  function txt(c, s, x, y, col, al, size) { c.save(); c.lineJoin = 'round'; c.font = font(size || FS); c.textAlign = al || 'left'; c.strokeStyle = 'rgba(9,24,22,0.85)'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  function tag(c, s, x, y, col, al, a) {
    if (a !== undefined && a <= 0.02) return;
    c.save(); if (a !== undefined) c.globalAlpha *= a; c.font = font(FS); const w = c.measureText(s).width, L = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
    c.fillStyle = 'rgba(9,24,22,0.86)'; e_rr(c, L - 8, y - 23, w + 16, 32, 7); c.fill(); c.textAlign = 'left'; c.fillStyle = col; c.fillText(s, L, y); c.restore();
  }
  /* 標籤的引線：從標籤拉到東西旁邊，末端一個小圓點 */
  function lead(c, x1, y1, x2, y2, a) { c.save(); c.globalAlpha *= a === undefined ? 1 : a; [['rgba(9,24,22,0.7)', 5], [WHITE, 2]].forEach(([q, w]) => e_ln(c, x1, y1, x2, y2, q, w)); c.fillStyle = WHITE; c.beginPath(); c.arc(x2, y2, 4, 0, TAU); c.fill(); c.restore(); }

  /* ── 積雲：一團團雲塊的加權法線打光（光從左上），邊緣用雜訊打散。hw 半寬、ht 高、K 解析度 ── */
  function cloud(key, seed, hw, ht, K, lo) {
    if (store[key]) return store[key];
    const W = Math.ceil(hw * 3), H = Math.ceil(ht * 1.5 + 20), by = H - 16, pf = [], rn = j => hash(seed * 71.3 + j * 3.71), k0 = ht / 94;
    for (let j = 0; j < 46; j++) { const u = rn(j) * 2 - 1, top = 0.92 - 0.62 * Math.pow(Math.abs(u + 0.12), 1.6) + 0.16 * Math.sin(u * 7 + seed * 2); pf.push([u * hw * 0.9, ht * (0.13 + (top - 0.2) * Math.pow(rn(j + 60), 0.75)), ht * (0.13 + 0.1 * rn(j + 120)) * (1.1 - 0.35 * Math.abs(u)), 1.2]); }
    const w = Math.ceil(W * K), h = Math.ceil(H * K), m = document.createElement('canvas'); m.width = w; m.height = h;
    const g = m.getContext('2d'), im = g.createImageData(w, h), d = im.data, hi = [247, 249, 250]; lo = lo || [96, 113, 126];
    for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) {
      const y0 = by - q / K, x0 = p / K - W / 2, X = x0 / k0 + seed * 90, Y = y0 / k0;
      const x = x0 + k0 * (5 * ns(X / 13, Y / 13) + 2.6 * ns(X / 5.5, Y / 5.5 + 30)), y = y0 + k0 * (5 * ns(X / 13 + 60, Y / 13) + 2.6 * ns(X / 5.5 + 60, Y / 5.5));
      let sum = 0, nx = 0, ny = 0;
      for (let k = 0; k < pf.length; k++) { const f = pf[k], R = f[2] * 1.5, dx = (x - f[0]) / (f[3] * R), dy = (y - f[1]) / R, r2 = dx * dx + dy * dy; if (r2 >= 1) continue; const v = (1 - r2) * (1 - r2), z = v * v * (1 + 0.012 * k); sum += v; nx += dx * z; ny += dy * z; }
      if (sum <= 0) continue;
      const wz = Math.pow(sum, 1.25) + 0.12, al = sm(0.05, 0.62, sum + 0.1 * ns(X / 4, Y / 4)) * sm(-3, 9, Y + 4 * ns(X / 18, 3) + 2 * ns(X / 6, 9)); if (al <= 0) continue;
      const L = clamp(0.17 + 0.6 * Math.pow(clamp(y0 / ht, 0, 1), 0.72) + 0.75 * clamp((-0.5 * nx + 0.85 * ny) / wz, -0.4, 0.5) + 0.08 * ns(X / 24, Y / 20 + 8) + 0.035 * ns(X / 7, Y / 7), 0, 1), o = (q * w + p) * 4;
      for (let j = 0; j < 3; j++) d[o + j] = lerp(lo[j], hi[j], L); d[o + 3] = 255 * al;
    }
    g.putImageData(im, 0, 0); return (store[key] = { m, W, H, by });
  }
  /* 卷雲：高空的細絲狀冰晶雲 */
  function cirrus() {
    if (store.ci) return store.ci;
    const W = 460, H = 130, m = document.createElement('canvas'); m.width = W; m.height = H; const g = m.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = y + 0.16 * x + 10 * ns(x / 90, y / 60), v = clamp(0.5 + 1.1 * fbm(x / 120, q / 9, 4), 0, 1), e = Math.sin(Math.PI * x / W) * Math.pow(Math.sin(Math.PI * y / H), 1.2), o = (y * W + x) * 4;
      d[o] = 240; d[o + 1] = 246; d[o + 2] = 250; d[o + 3] = 210 * sm(0.42, 0.95, v) * e;
    }
    g.putImageData(im, 0, 0); return (store.ci = m);
  }

  /* ==================================================================
     器材（兩個互動共用；都以自己的座標畫，呼叫的人先 translate／scale）
     ================================================================== */
  /* 百葉箱：原點＝地面、箱子正中央。白色木箱、雙層屋頂、四面百葉、離地約 1.5 公尺。 */
  function louvre(g, x, y, w, h, n, side) {
    g.fillStyle = side ? '#aab5b0' : '#dfe4dd'; g.fillRect(x, y, w, h); const s = h / n;
    for (let i = 0; i < n; i++) { const yy = y + i * s; g.fillStyle = side ? '#c3ccc7' : '#fbfbf6'; g.fillRect(x, yy, w, s * 0.5); g.fillStyle = side ? '#7d8a86' : '#97a49f'; g.fillRect(x, yy + s * 0.72, w, s * 0.28); }
  }
  function screenBox(g) {
    /* 影子、後腳、前腳、斜撐 */
    g.fillStyle = 'rgba(16,36,22,0.32)'; g.beginPath(); g.ellipse(10, 1, 32, 4.5, 0, 0, TAU); g.fill();
    [[-9, -4], [25, -4]].forEach(([x, y]) => { g.fillStyle = '#b6bfb8'; g.fillRect(x, -26, 2.4, 26 + y); });
    [-18, 15.6].forEach(x => { g.fillStyle = lin(g, x, 0, x + 3, 0, [[0, '#ffffff'], [1, '#b9c2bc']]); g.fillRect(x, -26, 3, 26); });
    e_ln(g, -16, -3, 16, -22, '#cfd6cf', 1.4); e_ln(g, 16, -3, -16, -22, '#cfd6cf', 1.4);
    /* 右側面（斜看） */
    g.save(); g.beginPath(); g.moveTo(19, -25); g.lineTo(28, -29); g.lineTo(28, -61); g.lineTo(19, -58); g.closePath(); g.clip(); g.transform(1, -0.42, 0, 1, 0, 8); louvre(g, 19, -62, 10, 42, 12, 1); g.restore();
    /* 正面：外框＋箱內（暗），裡面掛乾溼球溫度計 */
    g.fillStyle = '#f7f7f1'; g.fillRect(-20, -59, 39.5, 34.5);
    g.fillStyle = lin(g, 0, -56, 0, -28, [[0, '#33423f'], [1, '#55655f']]); g.fillRect(-16.5, -56, 32.5, 28.5);
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(214,226,220,0.13)'; g.fillRect(-16.5, -55 + i * 3.1, 32.5, 1.2); }
    e_ln(g, -14, -52.5, 13.6, -52.5, '#a8b4ad', 1.2);
    [[-6, 0.62, 0], [6, 0.46, 1]].forEach(([x, f, wet]) => {        /* 左：乾球、右：溼球（包溼紗布、讀數較低） */
      g.fillStyle = '#f4efe0'; e_rr(g, x - 3.4, -53, 6.8, 23, 1); g.fill();
      for (let i = 0; i < 8; i++) e_ln(g, x + 1, -50.5 + i * 2, x + (i % 2 ? 2.2 : 2.9), -50.5 + i * 2, '#5a6662', 0.35);
      e_ln(g, x, -51.5, x, -33, '#cfe0e4', 1.3); e_ln(g, x, -33 - 16 * f, x, -32, '#d8412f', 0.9); g.fillStyle = '#d8412f'; g.beginPath(); g.arc(x, -31.8, 1.7, 0, TAU); g.fill();
      if (wet) { g.fillStyle = 'rgba(240,246,246,0.9)'; g.beginPath(); g.ellipse(x, -31.6, 2.4, 2.8, 0, 0, TAU); g.fill(); g.fillStyle = '#9fc6d6'; g.fillRect(x - 2.2, -29.8, 4.4, 2); }
    });
    /* 雙層屋頂 */
    g.fillStyle = '#c6cec7'; g.beginPath(); g.moveTo(-22, -59); g.lineTo(21, -59); g.lineTo(31, -63); g.lineTo(31, -65); g.lineTo(-22, -61); g.closePath(); g.fill();
    g.fillStyle = lin(g, -24, -70, 24, -60, [[0, '#ffffff'], [1, '#e2e6df']]); g.beginPath(); g.moveTo(-24, -61.5); g.lineTo(-14, -71); g.lineTo(26, -71); g.lineTo(22, -61.5); g.closePath(); g.fill();
    g.fillStyle = '#aeb8b2'; g.beginPath(); g.moveTo(22, -61.5); g.lineTo(26, -71); g.lineTo(33.5, -65); g.closePath(); g.fill(); e_ln(g, -24, -61.2, 22, -61.2, '#8f9b95', 1);
  }
  /* 百葉箱的門：open 0 關、1 開（鉸鏈在左邊） */
  function screenDoor(g, open) {
    const w = 32.5 * Math.cos(open * 1.95), x0 = -16.5; g.save(); g.transform(w / 32.5, open * 0.16, 0, 1, x0, 0);
    louvre(g, 0, -56, 32.5, 28.5, 10, 0); g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.strokeRect(0.8, -55.2, 30.9, 26.9); if (open < 0.4) { g.fillStyle = '#7d8a86'; g.beginPath(); g.arc(29, -42, 1.1, 0, TAU); g.fill(); } g.restore();
  }
  /* 雨量筒：原點＝地面中央；正面開一塊剖面看裡面的漏斗和儲水 */
  function gauge(g) {
    g.fillStyle = 'rgba(16,36,22,0.32)'; g.beginPath(); g.ellipse(4, 0.5, 15, 3, 0, 0, TAU); g.fill();
    g.fillStyle = '#9aa49c'; g.beginPath(); g.ellipse(0, 0, 13, 3, 0, 0, TAU); g.fill();
    const m = [[0, '#8fa0a3'], [0.25, '#eef3f3'], [0.6, '#b9c5c6'], [1, '#6d7d80']];
    g.fillStyle = lin(g, -9, 0, 9, 0, m); g.beginPath(); g.moveTo(-9, -36); g.lineTo(-9, -1); g.quadraticCurveTo(0, 2.6, 9, -1); g.lineTo(9, -36); g.closePath(); g.fill();
    /* 剖面 */
    g.fillStyle = '#22393a'; e_rr(g, -6, -30, 12, 27, 1.5); g.fill(); g.strokeStyle = '#e8eeee'; g.lineWidth = 0.7; g.stroke();
    g.fillStyle = '#c9d4d4'; g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.lineTo(1, -21); g.lineTo(1, -17); g.lineTo(-1, -17); g.lineTo(-1, -21); g.closePath(); g.fill();
    g.fillStyle = 'rgba(210,235,250,0.25)'; g.fillRect(-3.6, -17, 7.2, 13); g.fillStyle = '#5ab8f0'; g.fillRect(-3.6, -10, 7.2, 6); g.strokeStyle = 'rgba(230,244,250,0.95)'; g.lineWidth = 0.7; g.strokeRect(-3.6, -17, 7.2, 13);
    for (let i = 0; i < 5; i++) e_ln(g, 1.4, -5.6 - i * 2.2, 3.4, -5.6 - i * 2.2, '#f6f3ea', 0.45);
    /* 銅圈筒口 */
    g.fillStyle = lin(g, -10, 0, 10, 0, [[0, '#8a6a2c'], [0.3, '#f0d48a'], [1, '#8a6a2c']]); g.fillRect(-9.8, -39, 19.6, 4); g.fillStyle = '#5c4a22'; g.beginPath(); g.ellipse(0, -39, 9.8, 2.6, 0, 0, TAU); g.fill(); g.strokeStyle = '#f0d48a'; g.lineWidth = 1; g.stroke();
  }
  /* 風杆（不含會動的部分）：原點＝地面；高 H；橫臂左端裝三杯風速計、右端裝風標 */
  const MH = 122, ARM = 17;
  function mast(g) {
    g.fillStyle = 'rgba(16,36,22,0.32)'; g.beginPath(); g.ellipse(5, 0, 13, 2.6, 0, 0, TAU); g.fill();
    [-26, 26].forEach(x => e_ln(g, x, 0, 0, -MH * 0.68, 'rgba(226,234,230,0.6)', 0.6));
    g.fillStyle = '#9ea9a3'; g.fillRect(-6, -3, 12, 4);
    g.fillStyle = lin(g, -2.4, 0, 2.4, 0, [[0, '#f4f7f5'], [1, '#7f8e8a']]); g.beginPath(); g.moveTo(-2.5, 0); g.lineTo(-1.5, -MH); g.lineTo(1.5, -MH); g.lineTo(2.5, 0); g.closePath(); g.fill();
    e_ln(g, -ARM, -MH + 4, ARM, -MH + 4, '#c9d2ce', 2.2); [-ARM, ARM].forEach(x => { e_ln(g, x, -MH + 4, x, -MH - 6, '#c9d2ce', 1.8); g.fillStyle = '#54645f'; g.fillRect(x - 2.2, -MH - 8, 4.4, 6); });
  }
  /* 會動的：三杯繞直軸轉（凸面朝前進方向）；風標尖端指向風來的方向（左＝西），尾翼在下風處 */
  function windTop(g, t) {
    const a0 = t * 5.2, y = -MH - 9, cups = [0, 1, 2].map(i => { const a = a0 + i * TAU / 3; return { x: Math.cos(a) * 10, z: Math.sin(a), vx: -Math.sin(a), vz: Math.cos(a) }; }).sort((p, q) => p.z - q.z);
    cups.forEach(k => {
      const x = -ARM + k.x, yy = y + k.z * 1.6, r = 4.4 * (1 + 0.08 * k.z); e_ln(g, -ARM, y, x, yy, '#aebab5', 1.2);
      /* 開口面的法線＝−速度方向；看得到凸面或凹面由 vz 決定 */
      const rim = Math.max(0.3, Math.abs(k.vz)) * r, s = k.vx >= 0 ? 1 : -1, back = k.vz > 0;
      const dome = () => { g.fillStyle = '#ff8a47'; g.beginPath(); g.ellipse(x, yy, Math.max(rim, 0.3), r, 0, 0, TAU); g.fill(); g.fillStyle = lin(g, x, yy - r, x, yy + r, [[0, '#ffb07c'], [1, '#c4521c']]); g.beginPath(); g.ellipse(x, yy, r, r, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); g.closePath(); if (Math.abs(k.vx) > 0.15) g.fill(); };
      dome(); if (!back) { g.fillStyle = '#7a3415'; g.beginPath(); g.ellipse(x, yy, rim, r, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffc49c'; g.lineWidth = 0.5; g.stroke(); }
    });
    g.fillStyle = '#5a6a65'; g.beginPath(); g.arc(-ARM, y, 1.8, 0, TAU); g.fill();
    g.save(); g.translate(ARM, y); const sw = 0.93 + 0.07 * Math.sin(t * 1.7) * Math.sin(t * 0.6 + 1); g.scale(sw, 1); g.rotate(0.02 * Math.sin(t * 2.3));
    e_ln(g, -11, 0, 13, 0, '#e8eeea', 1.7); g.fillStyle = '#ff8a47'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-10, -3.4); g.lineTo(-10, 3.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(8, 0); g.lineTo(13, -7.5); g.lineTo(20, -7.5); g.lineTo(17, 0); g.lineTo(20, 6); g.lineTo(13, 6); g.closePath(); g.fill(); g.strokeStyle = '#a8431a'; g.lineWidth = 0.6; g.stroke(); g.restore();
    g.fillStyle = '#5a6a65'; g.beginPath(); g.arc(ARM, y, 1.8, 0, TAU); g.fill();
  }
  /* 測站小屋：窗戶裡看得到牆上的氣壓計。原點＝左下角 */
  function house(g) {
    g.fillStyle = 'rgba(16,36,22,0.32)'; g.beginPath(); g.ellipse(40, 1, 46, 4, 0, 0, TAU); g.fill();
    g.fillStyle = '#a9b4ac'; g.beginPath(); g.moveTo(66, 0); g.lineTo(78, -5); g.lineTo(78, -51); g.lineTo(66, -48); g.closePath(); g.fill();
    g.fillStyle = lin(g, 0, -48, 0, 0, [[0, '#f1f1e8'], [1, '#d3d8cf']]); g.fillRect(0, -48, 66, 48); g.fillStyle = '#8f9d94'; g.fillRect(0, -4, 66, 4);
    g.fillStyle = '#6f827b'; g.beginPath(); g.moveTo(-4, -48); g.lineTo(3, -57); g.lineTo(78, -57); g.lineTo(82, -52); g.lineTo(69, -48); g.closePath(); g.fill(); g.fillStyle = '#4f625c'; g.fillRect(-4, -49, 73, 2.6);
    g.fillStyle = '#5d7a74'; g.fillRect(47, -31, 14, 31); g.strokeStyle = '#41574f'; g.lineWidth = 0.8; g.strokeRect(48.5, -29, 11, 13); g.fillStyle = '#e8d9a0'; g.beginPath(); g.arc(50, -13, 1, 0, TAU); g.fill();
    /* 窗與氣壓計 */
    g.fillStyle = '#52706b'; g.fillRect(6, -40, 34, 28); g.fillStyle = lin(g, 0, -38, 0, -14, [[0, '#f0dca6'], [1, '#c9ad72']]); g.fillRect(8, -38, 30, 24);
    g.fillStyle = '#6b4a28'; g.beginPath(); g.arc(23, -26, 10.6, 0, TAU); g.fill(); g.fillStyle = '#fbf8ee'; g.beginPath(); g.arc(23, -26, 8.8, 0, TAU); g.fill();
    for (let i = 0; i <= 10; i++) { const a = (150 + i * 24) * RAD; e_ln(g, 23 + Math.cos(a) * 7, -26 + Math.sin(a) * 7, 23 + Math.cos(a) * 8.2, -26 + Math.sin(a) * 8.2, '#4c5653', 0.5); }
    e_ln(g, 23 - 1.5, -26 + 2, 23 + 3.4, -26 - 5.2, '#c23b28', 1); g.fillStyle = '#4c3a24'; g.beginPath(); g.arc(23, -26, 1.2, 0, TAU); g.fill();
    g.fillStyle = '#e9ece4'; g.fillRect(5, -13, 36, 2.4);
  }

  /* 探空氣球：天然橡膠，乳白色、微透光。(x, y)＝氣球口（最低點），r 半徑，tear 0 圓球～1 水滴形 */
  function balloon(c, x, y, r, tear) {
    const k = 1 + 0.42 * tear, cy = y - r * k; c.save(); c.translate(x, cy);
    c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.bezierCurveTo(r, r * 0.62 * (1 + 0.1 * tear), r * lerp(0.56, 0.2, tear), r * lerp(1, 0.96, tear), 0, r * k); c.bezierCurveTo(-r * lerp(0.56, 0.2, tear), r * lerp(1, 0.96, tear), -r, r * 0.62 * (1 + 0.1 * tear), -r, 0); c.closePath();
    let q = c.createRadialGradient(-r * 0.35, -r * 0.42, r * 0.08, 0, 0, r * 1.22); q.addColorStop(0, '#fffdf6'); q.addColorStop(0.42, '#efe9da'); q.addColorStop(0.8, '#c3beb1'); q.addColorStop(1, '#8f9390'); c.fillStyle = q; c.globalAlpha *= lerp(0.93, 1, tear); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = Math.max(0.6, r * 0.018); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.5, r * 0.2, r * 0.11, -0.7, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,240,205,0.28)'; c.beginPath(); c.ellipse(r * 0.34, r * 0.42, r * 0.3, r * 0.17, -0.75, 0, TAU); c.fill(); c.restore();
    const n = clamp(r * 0.07, 1.4, 4.5); c.fillStyle = '#d8cfb9'; c.beginPath(); c.moveTo(x - n * 0.6, y - n * 1.6); c.lineTo(x + n * 0.6, y - n * 1.6); c.lineTo(x + n, y + n * 1.5); c.lineTo(x - n, y + n * 1.5); c.closePath(); c.fill(); e_ln(c, x - n, y, x + n, y, '#8a7f66', n * 0.5);
  }
  /* 收著的降落傘（上升時吊在氣球下面，像收起來的傘）：(x, y)＝傘頂 */
  function chuteFold(c, x, y, s, t) {
    const w = 0.6 * Math.sin((t || 0) * 5); c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#e2572b'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(6, 6, 7 + w, 16, 8 + w, 26); c.quadraticCurveTo(4, 23, 0, 27); c.quadraticCurveTo(-4, 23, -8 + w, 26); c.bezierCurveTo(-7 + w, 16, -6, 6, 0, 0); c.fill();
    c.fillStyle = '#ffa269'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-4, 7, -5 + w, 16, -4.6 + w, 24); c.quadraticCurveTo(-2.5, 24, -1, 26); c.bezierCurveTo(-1, 16, -1, 8, 0, 0); c.fill();
    c.fillStyle = '#a93a17'; c.beginPath(); c.moveTo(0.5, 1); c.bezierCurveTo(3, 8, 4, 17, 4 + w, 24.4); c.lineTo(2, 25.6); c.bezierCurveTo(2, 16, 1.4, 8, 0.5, 1); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 0.7; c.beginPath(); [-8, -4, 0, 4, 8].forEach(q => { c.moveTo(q + w, 26); c.lineTo(0, 40); }); c.stroke(); c.restore();
  }
  /* 張開的降落傘：(x, y)＝吊繩匯合點；op 0～1 張開程度 */
  function chuteOpen(c, x, y, s, op, t) {
    const R = lerp(10, 58, op) * s, h = lerp(34, 40, op) * s, y0 = y - lerp(40, 78, op) * s, br = 1 + 0.02 * Math.sin(t * 3); c.save(); c.translate(x, y0); c.scale(br, 1);
    c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 1.3; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(R * Math.sin(i / 3 * Math.PI / 2), Math.cos(i / 3 * Math.PI / 2) * R * 0.1); c.lineTo(0, y - y0); } c.stroke();
    c.fillStyle = '#8e3012'; c.beginPath(); c.ellipse(0, 0, R, R * 0.13, 0, 0, TAU); c.fill();
    const N = 6; for (let i = 0; i < N; i++) {                       /* 一片片傘布，橘白相間 */
      const a = -Math.PI / 2 + i * Math.PI / N, b = a + Math.PI / N, x1 = R * Math.sin(a), x2 = R * Math.sin(b), f = (x1 + x2) / 2 / R;
      c.fillStyle = i % 2 ? `rgb(${lerp(250, 196, sm(-0.8, 1, f))},${lerp(243, 190, sm(-0.8, 1, f))},${lerp(228, 178, sm(-0.8, 1, f))})` : `rgb(${lerp(255, 190, sm(-0.8, 1, f))},${lerp(128, 66, sm(-0.8, 1, f))},${lerp(74, 26, sm(-0.8, 1, f))})`;
      c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(x1 * 0.62, -h * 0.98, x1, -h * 0.55, x1, Math.cos(a) * R * 0.1); c.quadraticCurveTo((x1 + x2) / 2, -3 * s * op, x2, Math.cos(b) * R * 0.1); c.bezierCurveTo(x2, -h * 0.55, x2 * 0.62, -h * 0.98, 0, -h); c.fill();
    }
    c.restore();
  }
  /* 無線電探空儀：白色保麗龍盒＋斜伸出去的感應臂（量氣溫、溼度）＋下垂的天線。(x, y)＝盒頂中央 */
  function sonde(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    e_ln(c, 0, 24, 0, 40, '#e9e6da', 1); e_ln(c, 6, 5, 19, -8, '#d7dcda', 1.8); e_ln(c, 19, -8, 24, -12, '#c9a24a', 0.9); c.fillStyle = '#e8f2f4'; c.beginPath(); c.arc(24, -12, 1.5, 0, TAU); c.fill(); c.fillStyle = '#3f7fb0'; c.fillRect(16, -7.5, 4.5, 4);
    c.fillStyle = '#aab3b0'; c.beginPath(); c.moveTo(9, 0); c.lineTo(13, -3); c.lineTo(13, 20); c.lineTo(9, 24); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-5, -3); c.lineTo(13, -3); c.lineTo(9, 0); c.closePath(); c.fill();
    c.fillStyle = lin(c, -9, 0, 9, 24, [[0, '#fdfdf9'], [1, '#d6dbd6']]); c.fillRect(-9, 0, 18, 24); c.fillStyle = '#2f6f9f'; c.fillRect(-9, 7, 18, 6); c.fillStyle = '#f6f3ea'; c.fillRect(-6.5, 9.2, 8, 1.4); c.fillStyle = '#46d37c'; c.beginPath(); c.arc(6, 10, 1.3, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,86,84,0.7)'; c.lineWidth = 0.7; c.strokeRect(-9, 0, 18, 24); c.restore();
  }
  /* 探空儀傳回地面的無線電：往下擴散的弧線 */
  function radio(c, x, y, t, a, k) { for (let i = 0; i < 3; i++) { const f = (t * 0.55 + i / 3) % 1; c.strokeStyle = `rgba(77,225,255,${a * 0.9 * (1 - f)})`; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, (12 + f * 46) * k, 0.6, Math.PI - 0.6); c.stroke(); } }

  /* 雷達塔（和雷達那一頁同一座）：原點＝塔底中央，雷達罩中心在 (0, −92)、半徑 27 */
  function tower(g) {
    g.fillStyle = lin(g, 0, -14, 0, 20, [[0, '#7d9d63'], [1, '#40633f']]); g.beginPath(); g.moveTo(-72, 18); g.bezierCurveTo(-44, 12, -38, -8, -14, -8); g.lineTo(20, -8); g.bezierCurveTo(42, -8, 48, 12, 72, 18); g.quadraticCurveTo(0, 27, -72, 18); g.fill();
    g.fillStyle = '#c9cfc8'; g.fillRect(12, -22, 26, 17); g.fillStyle = '#8d9994'; g.fillRect(30, -22, 8, 17); g.fillStyle = '#5e6e6b'; g.fillRect(10, -25, 30, 4); g.fillStyle = '#35505a'; g.fillRect(16, -17, 7, 6);
    g.fillStyle = lin(g, -15, 0, 15, 0, [[0, '#dfe3dd'], [0.45, '#c3cac4'], [1, '#78857f']]); g.beginPath(); g.moveTo(-12, -64); g.lineTo(12, -64); g.lineTo(15, -4); g.quadraticCurveTo(0, 1, -15, -4); g.closePath(); g.fill();
    g.fillStyle = '#3d5660'; [-52, -36, -20].forEach(y => g.fillRect(-4, y, 7, 8)); g.fillStyle = '#4a5c58'; g.fillRect(-5, -11, 9, 10);
    g.fillStyle = lin(g, -26, 0, 26, 0, [[0, '#e6e9e3'], [1, '#7f8c86']]); g.beginPath(); g.ellipse(0, -65, 26, 5.5, 0, 0, TAU); g.fill(); g.fillRect(-26, -69, 52, 4); g.fillStyle = '#aeb9b2'; g.beginPath(); g.ellipse(0, -69, 26, 5, 0, 0, TAU); g.fill();
    g.strokeStyle = '#e6e9e3'; g.lineWidth = 1.2; for (let x = -25; x <= 25; x += 10) { g.beginPath(); g.moveTo(x, -68); g.lineTo(x, -77); g.stroke(); } g.beginPath(); g.moveTo(-25, -77); g.lineTo(25, -77); g.stroke();
    const y = -92, R = 27; let q = g.createRadialGradient(-9, y - 11, 3, 0, y, R); q.addColorStop(0, '#ffffff'); q.addColorStop(0.5, '#dfe6e3'); q.addColorStop(1, '#8b9c99'); g.fillStyle = q; g.beginPath(); g.arc(0, y, R, 0, TAU); g.fill();
    /* 罩內的碟形天線：朝右上方的雲 */
    g.save(); g.beginPath(); g.arc(0, y, R - 1, 0, TAU); g.clip(); g.globalAlpha = 0.8; e_ln(g, 0, y + R, 0, y, '#56696b', 4); g.translate(0, y); g.rotate(-EL);
    g.fillStyle = '#6d8284'; g.beginPath(); g.moveTo(4, -16); g.quadraticCurveTo(-13, 0, 4, 16); g.quadraticCurveTo(-7, 0, 4, -16); g.fill(); g.fillStyle = '#a9bbb9'; g.beginPath(); g.ellipse(4, 0, 2, 16, 0, 0, TAU); g.fill(); g.strokeStyle = '#3c5052'; g.lineWidth = 1.4; g.stroke(); e_ln(g, 4, 0, 14, 0, '#3c5052', 1.8); g.fillStyle = '#ff8040'; g.beginPath(); g.arc(15, 0, 2.6, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = 'rgba(70,92,94,0.38)'; g.lineWidth = 1; [0.35, 0.8].forEach(f => { g.beginPath(); g.ellipse(0, y, R * f, R, 0, 0, TAU); g.stroke(); }); [-0.5, 0, 0.5].forEach(f => { g.beginPath(); g.ellipse(0, y + R * f, R * Math.sqrt(1 - f * f), 4, 0, 0, Math.PI); g.stroke(); });
  }
  /* 氣象衛星（外形示意，單翼太陽能板）：原點＝本體中心，＋y 朝地球 */
  function satBody() {
    if (store.sat) return store.sat;
    const [m, g] = mk(300, 170, 2); g.translate(90, 80);
    /* 太陽能板三片 */
    e_ln(g, 26, -4, 52, -4, '#c9d0cf', 4);
    for (let i = 0; i < 3; i++) { const x = 48 + i * 50; g.fillStyle = '#c9b27a'; g.fillRect(x - 1.5, -29.5, 49, 51); g.fillStyle = lin(g, x, -28, x + 46, 20, [[0, '#4d86c4'], [0.5, '#234f8e'], [1, '#16325f']]); g.fillRect(x, -28, 46, 48); g.strokeStyle = 'rgba(190,215,240,0.5)'; g.lineWidth = 0.8; g.beginPath(); for (let k = 1; k < 5; k++) { g.moveTo(x + k * 9.2, -28); g.lineTo(x + k * 9.2, 20); } for (let k = 1; k < 5; k++) { g.moveTo(x, -28 + k * 9.6); g.lineTo(x + 46, -28 + k * 9.6); } g.stroke(); if (i < 2) { g.fillStyle = '#aab3b2'; g.fillRect(x + 45, -18, 5, 5); g.fillRect(x + 45, 7, 5, 5); } }
    /* 另一側的細桿 */
    e_ln(g, -26, 0, -72, 0, '#aab3b2', 2.4); g.fillStyle = '#d6dbd9'; g.fillRect(-80, -5, 10, 10);
    /* 本體：金色隔熱膜，皺褶 */
    g.fillStyle = lin(g, -28, -34, 28, 34, [[0, '#ffe7a0'], [0.35, '#d9a840'], [0.7, '#a8731f'], [1, '#6b4612']]); e_rr(g, -28, -34, 56, 66, 4); g.fill(); g.save(); g.clip();
    for (let i = 0; i < 46; i++) { const x = -30 + hash(i) * 58, y = -36 + hash(i + 60) * 66, s = 4 + 9 * hash(i + 90); g.fillStyle = hash(i + 7) > 0.5 ? 'rgba(255,244,196,0.3)' : 'rgba(84,50,8,0.24)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * (hash(i + 3) - 0.3)); g.lineTo(x + s * 0.4, y + s); g.closePath(); g.fill(); } g.restore();
    g.strokeStyle = 'rgba(80,50,12,0.8)'; g.lineWidth = 1; e_rr(g, -28, -34, 56, 66, 4); g.stroke(); e_ln(g, 0, -34, 0, 32, 'rgba(80,50,12,0.35)', 1);
    /* 朝地球那一面：成像儀（黑色鏡筒口）、天線 */
    g.fillStyle = '#e4e8e5'; g.fillRect(-28, 30, 56, 6); g.fillStyle = lin(g, -20, 0, 4, 0, [[0, '#f2f4f2'], [1, '#85918f']]); g.fillRect(-21, 36, 25, 20); g.fillStyle = '#12202a'; g.beginPath(); g.ellipse(-8.5, 56, 12.5, 4.4, 0, 0, TAU); g.fill(); g.strokeStyle = '#e4e8e5'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(110,180,220,0.55)'; g.beginPath(); g.ellipse(-10, 56, 6, 2, 0, 0, TAU); g.fill();
    e_ln(g, 17, 36, 17, 44, '#aab3b2', 2.4); g.fillStyle = '#dfe5e3'; g.beginPath(); g.moveTo(7, 52); g.quadraticCurveTo(17, 36, 27, 52); g.closePath(); g.fill(); g.fillStyle = '#9aa7a5'; g.beginPath(); g.ellipse(17, 52, 10, 2.6, 0, 0, TAU); g.fill(); e_ln(g, 17, 52, 17, 60, '#e4e8e5', 1.4);
    return (store.sat = m);
  }
  function satellite(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.drawImage(satBody(), -90, -80, 300, 170); c.restore(); }

  /* ==================================================================
     ① 觀測天氣的四種方法
     ================================================================== */
  const P = { x: 14, y: 14, w: 606, h: 512 }, HZ = 392;
  const RDR = { x: 330, y: 440, s: 0.8 }, DOME = { x: 330, y: 440 - 92 * 0.8 }, CLD = { x: 520, base: 316, hw: 62, ht: 88 }, HIT = { x: 508, y: 282 };
  const EL = Math.atan2(DOME.y - HIT.y, HIT.x - DOME.x);
  const BAL = { x: 262, y: 206 }, SAT = { x: 452, y: 50, s: 0.42 }, SPOT = { x: 172, y: 158, s: 0.9, rot: -47 * RAD }, GLB = { x: 398, y: 322, r: 178 };
  /* 鏡頭：全景、四種觀測。cx, cy 世界座標中心、z 倍率 */
  const VIEW = [{ cx: 137, cy: 412, z: 2.55 }, { cx: 286, cy: 218, z: 2.25 }, { cx: 436, cy: 336, z: 1.78 }, { cx: 470, cy: 64, z: 4 }, { cx: 303, cy: 256, z: 1 }];
  const OB = { k: -1, cam: { ...VIEW[4] }, from: { ...VIEW[4] }, p: 1, a: [0, 0, 0, 0], u: 0 };

  function world(g) {
    /* 天空：地面附近亮、越高越暗，最上面是太空 */
    g.fillStyle = lin(g, 0, 0, 0, HZ, [[0, '#040914'], [0.2, '#0a1930'], [0.36, '#1d3f5c'], [0.66, '#4a7789'], [1, '#a3bdb8']]); g.fillRect(0, 0, 606, HZ + 2);
    for (let i = 0; i < 90; i++) { const y = hash(i) * 104; g.fillStyle = `rgba(246,243,234,${(0.25 + 0.6 * hash(i + 5)) * (1 - y / 112)})`; g.beginPath(); g.arc(hash(i + 200) * 606, y, 0.5 + 0.7 * hash(i + 9), 0, TAU); g.fill(); }
    g.save(); g.globalAlpha = 0.55; g.drawImage(cirrus(), 40, 128, 300, 74); g.restore();
    /* 遠山 */
    [['#6c8b93', '#93aca9', 52, 92, 11, 470], ['#51737a', '#7a9894', 38, 58, 47, 430], ['#416159', '#5f8069', 22, 36, 83, 392]].forEach(([a, b, hh, wl, sd, xe]) => {
      g.fillStyle = lin(g, 0, HZ - hh, 0, HZ + 4, [[0, a], [1, b]]); g.beginPath(); g.moveTo(-2, HZ + 4);
      for (let x = -2; x <= xe; x += 1.5) g.lineTo(x, HZ + 2 - hh * sm(xe, xe - 190, x) * clamp(0.62 + 0.75 * ns(x / wl, sd) + 0.24 * ns(x / 15, sd + 5) + 0.08 * ns(x / 5, sd), 0.05, 1.5)); g.lineTo(xe, HZ + 4); g.closePath(); g.fill();
    });
    /* 海 */
    g.fillStyle = lin(g, 0, HZ, 0, 512, [[0, '#6d9aa4'], [0.25, '#35708a'], [1, '#174357']]); g.fillRect(0, HZ, 606, 120);
    for (let j = 0; j < 170; j++) { const f = Math.pow(hash(j), 1.5), y = HZ + 2 + f * 116, x = 330 + hash(j + 300) * 280; g.strokeStyle = `rgba(205,232,238,${0.12 + 0.14 * hash(j + 9)})`; g.lineWidth = 0.6 + f; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + 20 * f, y); g.stroke(); }
    /* 陸地與海岸 */
    const cx = y => 408 + (y - HZ) * 0.42 + 10 * Math.sin((y - HZ) / 17) + 4 * Math.sin((y - HZ) / 6), land = () => { g.beginPath(); g.moveTo(0, HZ); g.lineTo(cx(HZ), HZ); for (let y = HZ; y <= 514; y += 2) g.lineTo(cx(y), y); g.lineTo(0, 514); g.closePath(); };
    g.fillStyle = lin(g, 0, HZ, 0, 512, [[0, '#74937c'], [0.3, '#587c50'], [1, '#36573a']]); land(); g.fill(); g.save(); land(); g.clip();
    for (let j = 0; j < 620; j++) { const f = Math.pow(hash(j + 50), 1.2), y = HZ + 3 + f * 118, x = hash(j + 700) * 500; g.fillStyle = hash(j + 5) > 0.5 ? 'rgba(28,56,36,0.24)' : 'rgba(160,186,120,0.15)'; g.beginPath(); g.ellipse(x, y, 3 + 11 * f, 1 + 2.4 * f, 0, 0, TAU); g.fill(); }
    /* 遠處的樹叢 */
    for (let j = 0; j < 60; j++) { const x = hash(j + 31) * 420, y = HZ + 6 + hash(j + 77) * 16, r = 3 + 4 * hash(j + 11); g.fillStyle = ['#34553c', '#3f6444', '#2d4c38'][j % 3]; g.beginPath(); g.ellipse(x, y - r * 0.6, r, r * 0.85, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(170,196,130,0.22)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.95, r * 0.5, r * 0.35, 0, 0, TAU); g.fill(); }
    g.restore(); g.strokeStyle = 'rgba(232,224,190,0.8)'; g.lineWidth = 2; g.beginPath(); for (let y = HZ; y <= 514; y += 2) g.lineTo(cx(y), y); g.stroke();
    /* 觀測坪：修剪過的草皮＋白色矮柵欄 */
    g.fillStyle = lin(g, 0, 436, 0, 494, [[0, '#86ab62'], [1, '#6f9a50']]); g.beginPath(); g.moveTo(22, 436); g.lineTo(176, 436); g.lineTo(184, 484); g.lineTo(8, 484); g.closePath(); g.fill();
    for (let j = 0; j < 420; j++) { const y = 438 + hash(j + 1) * 45, x = 14 + hash(j + 900) * 164; e_ln(g, x, y, x + hash(j + 4) * 1.6 - 0.8, y - 1.6 - hash(j) * 1.8, hash(j + 8) > 0.5 ? 'rgba(48,88,40,0.55)' : 'rgba(196,220,140,0.5)', 0.4); }
    const fence = (x0, x1, y, h, n) => { for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); g.fillStyle = '#eef0e8'; g.fillRect(x - 0.8, y - h, 1.6, h); } e_ln(g, x0, y - h * 0.82, x1, y - h * 0.82, '#eef0e8', 1); e_ln(g, x0, y - h * 0.42, x1, y - h * 0.42, '#d9ded4', 1); };
    fence(22, 176, 437, 11, 14);
    /* 小屋、百葉箱、雨量筒、風杆 */
    [[188, 470, house], [54, 470, screenBox], [100, 472, gauge], [145, 466, mast]].forEach(([x, y, f]) => { g.save(); g.translate(x, y); f(g); g.restore(); });
    g.save(); g.translate(RDR.x, RDR.y); g.scale(RDR.s, RDR.s); tower(g); g.restore();
  }
  const rectOf = v => ({ x: v.cx - P.w / 2 / v.z, y: v.cy - P.h / 2 / v.z, w: P.w / v.z, h: P.h / v.z });
  function viewImg(i) { const key = 'v' + i; if (store[key]) return store[key]; const r = rectOf(VIEW[i]), k = i === 4 ? 1.7 : VIEW[i].z * 1.3, [m, g] = mk(r.w, r.h, k); g.translate(-r.x, -r.y); world(g); return (store[key] = m); }

  /* 太空場景：星空＋地球圓盤（正射投影，中心在赤道、東經 140.7°，這種衛星看到的那一面） */
  const marble = new Image(); marble.onload = () => { delete store.space; }; marble.src = 'assets/earth/blue_marble_july_1024.jpg';
  function space() {
    if (store.space) return store.space;
    const [m, g] = mk(P.w, P.h, 1.4); g.fillStyle = lin(g, 0, 0, P.w, P.h, [[0, '#060b18'], [1, '#02050c']]); g.fillRect(0, 0, P.w, P.h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(246,243,234,${0.2 + 0.7 * Math.pow(hash(i + 5), 3)})`; g.beginPath(); g.arc(hash(i + 200) * P.w, hash(i) * P.h, 0.5 + 0.9 * Math.pow(hash(i + 9), 4), 0, TAU); g.fill(); }
    const G = GLB; let q = g.createRadialGradient(G.x, G.y, G.r * 0.97, G.x, G.y, G.r * 1.09); q.addColorStop(0, 'rgba(120,190,255,0.75)'); q.addColorStop(0.3, 'rgba(90,160,240,0.28)'); q.addColorStop(1, 'rgba(60,120,220,0)'); g.fillStyle = q; g.beginPath(); g.arc(G.x, G.y, G.r * 1.09, 0, TAU); g.fill();
    const N = Math.round(G.r * 2 * 1.4), d0 = document.createElement('canvas'); d0.width = d0.height = N; const gg = d0.getContext('2d');
    let src = null; if (marble.complete && marble.naturalWidth) try { const [mm, g2] = mk(1024, 512, 1); g2.drawImage(marble, 0, 0, 1024, 512); src = g2.getImageData(0, 0, 1024, 512).data; } catch (e) { src = null; }
    const im = gg.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 2 - 1, y = 1 - (j + 0.5) / N * 2, r2 = x * x + y * y; if (r2 >= 1) continue; const z = Math.sqrt(1 - r2), la = Math.asin(y) / RAD, lo = 140.7 + Math.atan2(x, z) / RAD;
      let R = 24, Gg = 58, B = 104; if (src) { const u = (((lo + 180) / 360 * 1024) % 1024 + 1024) % 1024, v = clamp((90 - la) / 180 * 512, 0, 510.9), u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0, S = k => { const A = (a, b) => src[(b * 1024 + (a & 1023)) * 4 + k]; return lerp(lerp(A(u0, v0), A(u0 + 1, v0), fu), lerp(A(u0, v0 + 1), A(u0 + 1, v0 + 1), fu), fv); }; R = S(0); Gg = S(1); B = S(2); }
      /* 示意的雲系：赤道附近的對流雲、兩半球中緯度的鋒面雲帶、一個颱風 */
      let cl = 0; const wx = lo / 9 + 1.6 * fbm(lo / 14, la / 14, 3), wy = la / 6 + 1.6 * fbm(lo / 14 + 30, la / 14, 3), tex = fbm(wx, wy, 5);
      cl += Math.exp(-Math.pow((la - 5) / 7, 2)) * clamp(tex * 1.7 + 0.22, 0, 1); const f1 = la - 40 - 9 * Math.sin((lo - 118) / 15), f2 = la + 42 + 8 * Math.sin((lo - 110) / 14); cl += (Math.exp(-f1 * f1 / 34) + Math.exp(-f2 * f2 / 40)) * clamp(tex * 1.4 + 0.55, 0, 1); cl += clamp(tex * 1.2 - 0.18, 0, 0.55);
      const ex = (lo - 131) * Math.cos(la * RAD), ey = la - 17, er = Math.hypot(ex, ey); if (er < 11) { const sp = Math.sin(2 * (Math.atan2(ey, ex) - Math.log(er + 0.6) * 2.1) + 0.8) * 0.5 + 0.5; cl = lerp(cl, clamp((1.15 - er / 10) * (0.55 + 0.75 * sp) + 0.25 * tex, 0, 1) * sm(0.35, 0.9, er), sm(11, 7, er)); }
      cl = sm(0.08, 0.85, cl); const sun = clamp(0.36 + 0.75 * (-0.5 * x + 0.35 * y + 0.79 * z), 0, 1.12), rim = Math.pow(1 - z, 2.2), o = (j * N + i) * 4;
      d[o] = (lerp(R * 1.1, 246, cl) * sun) * (1 - rim * 0.5) + 60 * rim * sun; d[o + 1] = (lerp(Gg * 1.1, 249, cl) * sun) * (1 - rim * 0.4) + 110 * rim * sun; d[o + 2] = (lerp(B * 1.15, 252, cl) * sun) * (1 - rim * 0.2) + 170 * rim * sun; d[o + 3] = 255 * sm(1, 0.985, Math.sqrt(r2));
    }
    gg.putImageData(im, 0, 0); g.drawImage(d0, G.x - G.r, G.y - G.r, G.r * 2, G.r * 2);
    return (store.space = m);
  }

  /* 右側面板的文字：[儀器或重點, 內容] */
  const INFO = [
    { t: ['🌡️ 地面觀測', '🌡️ Surface'], w: ['在氣象站的觀測坪上量', 'On the observing field'], r: [[['百葉箱', 'Stevenson screen'], ['氣溫、溼度', 'Temperature, humidity']], [['雨量筒', 'Rain gauge'], ['降雨量（毫米）', 'Rainfall (mm)']], [['風向風速計', 'Wind instruments'], ['風向、風速', 'Direction, speed']], [['氣壓計（放在室內）', 'Barometer (indoors)'], ['氣壓', 'Air pressure']]], k: ['知道地面附近的天氣', 'Air near the ground'] },
    { t: ['🎈 高空觀測', '🎈 Upper air'], w: ['從地面量到約 30 公里高', 'Ground to about 30 km'], r: [[['探空氣球', 'Sounding balloon'], ['帶著儀器往上升', 'Lifts the instruments']], [['無線電探空儀', 'Radiosonde'], ['氣溫、氣壓、溼度', 'Temp., press., humidity']], [['氣球飄移的位置', 'Balloon drift'], ['算出風向、風速', 'Gives the wind']], [['降落傘', 'Parachute'], ['氣球破裂後才張開', 'Opens after the burst']]], k: ['知道不同高度的大氣', 'Air at every height'] },
    { t: ['📡 氣象雷達', '📡 Weather radar'], w: ['從地面主動發射電磁波', 'Sends out its own waves'], r: [[['雷達罩裡的天線', 'Antenna in the dome'], ['朝四面八方發射', 'Aims all around']], [['碰到水滴、冰晶', 'Drops and ice crystals'], ['一小部分反射回來', 'Reflect a little back']], [['接收「回波」', 'Echo received'], ['雲雨的位置和強弱', 'Where, how strong']]], k: ['知道哪裡有雲雨', 'Shows where it rains'] },
    { t: ['🛰️ 氣象衛星', '🛰️ Satellite'], w: ['在約 36,000 公里高的太空', 'In space, ~36,000 km up'], r: [[['由上往下拍', 'Looks down on Earth'], ['衛星雲圖', 'Satellite images']], [['看得到的範圍', 'Coverage'], ['大範圍雲系', 'Whole cloud systems']], [['沒有測站的海上', 'Seas with no stations'], ['也看得到雲', 'Clouds seen there too']]], k: ['知道大範圍的雲系', 'The big cloud picture'] }
  ];
  const SX = 634, SW = 312;
  function side(c) {
    wwSide(c, SX, P.y, SW, P.h); const X = en() ? 1 : 0, L = SX + 18;
    if (OB.k < 0) {
      txt(c, tr('四種觀測，高度不同', 'Four ways, four heights'), L, 52, YEL, 'left', 24); wwSep(c, L, SX + SW - 18, 68);
      [[3, tr('約 36,000 公里高的太空', 'Space, ~36,000 km up')], [1, tr('地面到約 30 公里高', 'Ground to ~30 km')], [2, tr('從地面掃描空中的雲雨', 'Scans rain from ground')], [0, tr('地面附近', 'Near the ground')]].forEach(([k, s], i) => { const y = 108 + i * 88; txt(c, INFO[k].t[X], L, y, WHITE, 'left', 24); txt(c, s, L, y + 34, CYN); });
      wwSep(c, L, SX + SW - 18, 436); txt(c, tr('所有資料都交給預報員，', 'All the data go to the'), L, 470, YEL); txt(c, tr('作為天氣預報的依據。', 'forecasters.'), L, 501, YEL); return;
    }
    const o = INFO[OB.k], n = o.r.length, gap = n === 4 ? 82 : 100; txt(c, o.t[X], L, 52, YEL, 'left', 26); txt(c, o.w[X], L, 86, WHITE); wwSep(c, L, SX + SW - 18, 104);
    o.r.forEach(([a, b], i) => { const y = 138 + i * gap; c.fillStyle = CYN; c.fillRect(L, y - 18, 4, 52); txt(c, a[X], L + 14, y, DIM); txt(c, b[X], L + 14, y + 33, CYN, 'left', 24); });
    wwSep(c, L, SX + SW - 18, 462); txt(c, o.k[X], L, 500, YEL, 'left', 24);
  }

  function obDraw(c, t, dt) {
    dt = clamp(dt || 0, 0, 0.05); OB.u += dt; const T = OB.k < 0 ? VIEW[4] : VIEW[OB.k];
    if (OB.p < 1) { OB.p = Math.min(1, OB.p + dt / 1.15); const e = sm(0, 1, OB.p); OB.cam.z = Math.exp(lerp(Math.log(OB.from.z), Math.log(T.z), e)); const q = Math.abs(T.z - OB.from.z) < 0.01 ? e : (1 / OB.from.z - 1 / OB.cam.z) / (1 / OB.from.z - 1 / T.z), w = lerp(e, q, 0.5); OB.cam.cx = lerp(OB.from.cx, T.cx, w); OB.cam.cy = lerp(OB.from.cy, T.cy, w); }
    for (let i = 0; i < 4; i++) OB.a[i] = i === OB.k ? Math.max(OB.a[i], sm(0.55, 1, OB.p)) : Math.max(0, OB.a[i] - dt / 0.45);
    const V = OB.cam, hw = P.w / 2 / V.z, hh = P.h / 2 / V.z; V.cx = clamp(V.cx, hw, 606 - hw); V.cy = clamp(V.cy, hh, 512 - hh);
    const X = x => P.x + P.w / 2 + (x - V.cx) * V.z, Y = y => P.y + P.h / 2 + (y - V.cy) * V.z, sp = OB.a[3], all = OB.k < 0 ? sm(0.8, 1, OB.p) : 0, on = k => OB.k === k ? sm(0.85, 1, OB.p) : 0;
    c.save(); e_rr(c, P.x, P.y, P.w, P.h, 12); c.clip();
    if (sp < 1) {
      c.save(); c.translate(P.x + P.w / 2, P.y + P.h / 2); c.scale(V.z, V.z); c.translate(-V.cx, -V.cy);
      if (!(OB.k >= 0 && OB.p >= 1 && OB.k < 3)) c.drawImage(viewImg(4), 0, 0, P.w, P.h);
      for (let i = 0; i < 3; i++) if (OB.a[i] > 0) { const r = rectOf(VIEW[i]); c.globalAlpha = OB.a[i]; c.drawImage(viewImg(i), r.x, r.y, r.w, r.h); c.globalAlpha = 1; }
      /* 雨與雲 */
      const vis = (x, y, r) => Math.abs(x - V.cx) < hw + r && Math.abs(y - V.cy) < hh + r;
      if (vis(CLD.x, 330, 110)) {
        const y0 = CLD.base - 8, y1 = 408, rw = CLD.hw * 0.72; c.fillStyle = lin(c, 0, y0, 0, y1, [[0, 'rgba(176,205,218,0.34)'], [1, 'rgba(176,205,218,0.08)']]); c.beginPath(); c.moveTo(CLD.x - rw, y0); c.lineTo(CLD.x + rw, y0); c.lineTo(CLD.x + rw - 5, y1); c.lineTo(CLD.x - rw - 5, y1); c.closePath(); c.fill();
        c.lineCap = 'round'; c.lineWidth = 1.1; c.strokeStyle = 'rgba(214,238,248,0.72)'; c.beginPath(); for (let j = 0; j < 54; j++) { const f = (t * 1.5 + hash(j + 41)) % 1, x = CLD.x + (hash(j + 97) * 2 - 1) * rw - 5 * f, y = lerp(y0, y1 - 9 + 6 * hash(j), f); c.moveTo(x, y); c.lineTo(x - 0.9, y + 9); } c.stroke();
        const im = cloud('ob', 1, CLD.hw, CLD.ht, 2.3, [82, 98, 111]); c.drawImage(im.m, CLD.x - im.W / 2, CLD.base - im.by, im.W, im.H);
      }
      /* 地面觀測坪會動的部分 */
      if (vis(100, 420, 90) && OB.a[1] < 0.98) { c.save(); c.globalAlpha = 1 - OB.a[1]; c.save(); c.translate(54, 470); screenDoor(c, OB.k === 0 ? sm(1.3, 2.4, OB.u) : 0); c.restore(); c.save(); c.translate(145, 466); windTop(c, t); c.restore(); c.restore(); }
      /* 雷達：發射黃色、回波青色 */
      const L = Math.hypot(HIT.x - DOME.x, HIT.y - DOME.y);
      const ra = 1 - OB.a[1]; if (vis(420, 330, 110) && ra > 0.02) {
        const ux = Math.cos(EL), uy = -Math.sin(EL), arc = (d, dir, col, w, a, sprd) => { if (a <= 0.02) return; const th = -EL + (dir < 0 ? Math.PI : 0), R = sprd * 1.9, px = DOME.x + ux * d, py = DOME.y + uy * d; c.lineCap = 'round'; [['rgba(10,26,30,0.6)', w + 1.6], [col, w]].forEach(([q, lw]) => { c.globalAlpha = a * ra; c.strokeStyle = q; c.lineWidth = lw; c.beginPath(); c.arc(px - Math.cos(th) * R, py - Math.sin(th) * R, R, th - 0.5, th + 0.5); c.stroke(); }); c.globalAlpha = 1; };
        c.save(); c.globalAlpha = ra; c.translate(DOME.x, DOME.y); c.rotate(-EL); c.fillStyle = lin(c, 24, 0, L + 20, 0, [[0, 'rgba(255,224,102,0.32)'], [1, 'rgba(255,224,102,0.05)']]); c.beginPath(); c.moveTo(24, -4); c.lineTo(L + 20, -24); c.lineTo(L + 20, 24); c.lineTo(24, 4); c.closePath(); c.fill(); c.restore();
        const T0 = 4.2, f = (t % T0) / T0, out = 24 + f / 0.42 * (L - 24), back = L - (f - 0.42) / 0.5 * (L - 26);
        if (f < 0.56) for (let k = 0; k < 3; k++) { const d = out - k * 5; if (d > 24 && d < L + 26) arc(d, 1, YEL, 2.4, 1 - k * 0.2 - sm(L, L + 26, d), 7 + d * 0.09); }
        if (f > 0.42 && back > 24) for (let k = 0; k < 3; k++) { const d = back + k * 5; if (d < L) arc(d, -1, CYN, 1.9, 0.95 - k * 0.22, 7 + (L - d) * 0.08); }
      }
      /* 探空氣球 */
      if (vis(BAL.x, BAL.y + 10, 90) && OB.a[2] < 0.98) {
        c.save(); c.globalAlpha = 1 - OB.a[2];
        const bx = BAL.x + 3 * Math.sin(t * 0.6), by = BAL.y + 4 * Math.sin(t * 0.8), sx = bx - 2 - 2.4 * Math.sin(t * 0.6 - 0.5), sy = by + 86;
        e_ln(c, bx, by, bx, by + 14, 'rgba(246,243,234,0.85)', 0.8); e_ln(c, bx, by + 34, sx, sy, 'rgba(246,243,234,0.85)', 0.8); balloon(c, bx, by, 27, 0.45); chuteFold(c, bx, by + 10, 0.72, t); sonde(c, sx, sy, 0.66); if (OB.k === 1) radio(c, sx, sy + 24, t, on(1), 0.55);
        store.bp = [bx, by, sx, sy]; c.restore();
      }
      c.restore();
    }
    /* 太空場景與衛星 */
    if (sp > 0) { c.globalAlpha = sp; c.drawImage(space(), P.x, P.y, P.w, P.h); c.globalAlpha = 1; }
    const g = OB.k === 3 ? sm(0.35, 1, OB.p) : sp, sx = lerp(X(SAT.x), P.x + SPOT.x, g), sy = lerp(Y(SAT.y), P.y + SPOT.y, g), ss = lerp(SAT.s * V.z, SPOT.s, g), rot = SPOT.rot * g;
    const ax = sx + (-8.5 * Math.cos(rot) - 56 * Math.sin(rot)) * ss, ay = sy + (-8.5 * Math.sin(rot) + 56 * Math.cos(rot)) * ss;
    if (on(3) > 0) {                                                  /* 視野：從成像儀到地球圓盤兩側的切線；掃描線由北往南 */
      const G = { x: P.x + GLB.x, y: P.y + GLB.y, r: GLB.r }, dx = G.x - ax, dy = G.y - ay, D = Math.hypot(dx, dy), th = Math.atan2(dy, dx), b = Math.asin(G.r / D), tl = Math.sqrt(D * D - G.r * G.r), a = on(3);
      c.fillStyle = `rgba(255,224,102,${0.13 * a})`; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + Math.cos(th - b) * tl, ay + Math.sin(th - b) * tl); c.arc(G.x, G.y, G.r, th - b - Math.PI / 2, th + b + Math.PI / 2, true); c.closePath(); c.fill();
      const f = (t / 5) % 1, yy = G.y - G.r * 0.97 + f * G.r * 1.94, hwid = Math.sqrt(Math.max(0, G.r * G.r - (yy - G.y) * (yy - G.y))); c.fillStyle = lin(c, 0, yy - 26, 0, yy, [[0, 'rgba(255,224,102,0)'], [1, `rgba(255,224,102,${0.3 * a})`]]); c.save(); c.beginPath(); c.arc(G.x, G.y, G.r, 0, TAU); c.clip(); c.fillRect(G.x - G.r, yy - 26, G.r * 2, 26); c.restore(); e_ln(c, G.x - hwid, yy, G.x + hwid, yy, `rgba(255,232,140,${0.9 * a})`, 2.4);
      c.strokeStyle = `rgba(255,128,64,${a})`; c.lineWidth = 3; const tx = G.x - 0.309 * G.r, ty = G.y - 0.399 * G.r; c.beginPath(); c.arc(tx, ty, 9, 0, TAU); c.stroke(); tag(c, tr('臺灣', 'Taiwan'), tx - 18, ty + 30, ORG, 'right', a);
    }
    satellite(c, sx, sy, ss, rot);
    /* 標籤 */
    if (all > 0.02) {
      c.globalAlpha = all; c.setLineDash([7, 7]); e_ln(c, P.x, P.y + 116, P.x + P.w, P.y + 116, 'rgba(246,243,234,0.4)', 1.6); c.setLineDash([]); txt(c, tr('↑ 太空', '↑ Space'), P.x + 14, P.y + 106, DIM); txt(c, tr('↓ 大氣層', '↓ Atmosphere'), P.x + 14, P.y + 142, DIM); txt(c, tr('示意圖，不按比例', 'Not to scale'), P.x + P.w - 12, P.y + P.h - 12, WHITE, 'right'); c.globalAlpha = 1;
      tag(c, tr('氣象衛星', 'Satellite'), P.x + 392, P.y + 56, YEL, 'right', all); tag(c, tr('探空氣球', 'Balloon'), P.x + 306, P.y + 190, YEL, 'left', all); tag(c, tr('地面觀測', 'Surface'), P.x + 100, P.y + 503, YEL, 'center', all); tag(c, tr('氣象雷達', 'Radar'), P.x + 330, P.y + 484, YEL, 'center', all);
    }
    if (on(0) > 0) { const a = on(0); tag(c, tr('百葉箱', 'Screen'), X(56), Y(486), WHITE, 'center', a); tag(c, tr('雨量筒', 'Rain gauge'), X(en() ? 102 : 100), Y(499), WHITE, 'center', a); tag(c, tr('風向風速計', 'Wind vane, cups'), X(170), Y(359), WHITE, 'left', a); tag(c, tr('氣壓計（室內）', 'Barometer (indoors)'), X(en() ? 208 : 217), Y(486), WHITE, 'center', a); }
    if (on(1) > 0 && store.bp) { const a = on(1), [bx, by, qx, qy] = store.bp, R = X(330); [[tr('探空氣球', 'Balloon'), 168, bx + 24, by - 32], [tr('降落傘', 'Parachute'), 228, bx + 6, by + 22], [tr('無線電探空儀', 'Radiosonde'), 300, qx + 9, qy + 8]].forEach(([s, y, ox, oy]) => { lead(c, R - 8, Y(y) - 7, X(ox), Y(oy), a); tag(c, s, R, Y(y), WHITE, 'left', a); }); tag(c, tr('無線電傳回地面', 'Radio signal to the ground'), X(qx) - 40, Y(qy + 26), CYN, 'right', en() ? 0 : a); if (en()) { tag(c, 'Radio signal', X(qx) - 40, Y(qy + 26), CYN, 'right', a); } }
    if (on(2) > 0) { const a = on(2); tag(c, tr('雷達罩', 'Dome'), X(DOME.x) - 48, Y(DOME.y) - 34, WHITE, 'center', a); tag(c, tr('發射電磁波', 'Waves go out'), X(372), Y(290), YEL, 'center', a); tag(c, tr('回波', 'Echo'), X(438), Y(358), CYN, 'center', a); }
    if (on(3) > 0) { const a = on(3); tag(c, tr('成像儀朝向地球', 'Imager faces Earth'), P.x + 20, P.y + 262, WHITE, 'left', a); tag(c, tr('太陽能板', 'Solar panels'), P.x + 330, P.y + 60, WHITE, 'left', a); }
    if (OB.k >= 0) txt(c, tr('示意圖，不按比例', 'Not to scale'), P.x + 12, P.y + (OB.k === 3 ? P.h - 14 : 30), OB.k === 3 ? DIM : WHITE);
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; e_rr(c, P.x, P.y, P.w, P.h, 12); c.stroke();
    side(c);
  }
  function obSet(k) { if (k === OB.k) k = -1; OB.from = { ...OB.cam }; OB.k = k; OB.p = 0; OB.u = 0; obUI(); }
  function obUI() {
    for (let i = 0; i < 4; i++) wwOn('ob-k' + i, OB.k === i); wwOn('ob-all', OB.k < 0);
    const S = [
      ['百葉箱是白色的，會反射陽光；四面百葉可以通風，所以量到的是<b>空氣的溫度</b>，不是被太陽晒熱的溫度。', 'The white screen reflects sunlight and its louvres let air through, so it measures the <b>air temperature</b>, not something heated by the Sun.'],
      ['探空儀在上升途中一路用<b>無線電</b>把資料傳回地面。風向、風速是由氣球<b>飄移的位置</b>算出來的。', 'The radiosonde <b>radios</b> its data back all the way up. The wind is worked out from <b>how the balloon drifts</b>.'],
      ['雷達<b>自己發射電磁波</b>，再接收雲裡水滴、冰晶反射回來的<b>回波</b>；回波越強，代表水滴、冰晶越多或越大。', 'Radar <b>sends out its own electromagnetic waves</b> and receives the <b>echo</b> from drops and ice crystals; a stronger echo means more or larger ones.'],
      ['衛星拍的是<b>雲</b>，海上沒有測站的地方也看得到。這種氣象衛星繞地球一圈剛好一天，所以能一直看著同一面。', 'The satellite pictures <b>clouds</b>, even over seas with no stations. It circles Earth once a day, so it always watches the same side.']];
    if (OB.k < 0) wwStatus('ob-status', '按一種觀測方法，鏡頭會飛過去看它的儀器和量的東西。', 'Pick a method: the camera flies in to show its instruments and what they measure.'); else wwStatus('ob-status', S[OB.k][0], S[OB.k][1]);
  }
  window.obSet = obSet; window.OB = OB;

  /* ==================================================================
     ② 施放探空氣球
     ================================================================== */
  const Q = { x: 14, y: 36, w: 596, h: 418 }, BX = 338, SY = 388, DUR = [6, 11, 8.5, 5.5, 9], STARTS = [0, 6, 17, 25.5, 31], TOTAL = 40, ZT = 16, ZB = 30;
  const RS = { step: 1, u: 0, vis: 1, last: 0 };
  /* 剖面 */
  const tab = (A, z) => { if (z <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (z <= A[i][0]) return lerp(A[i - 1][1], A[i][1], (z - A[i - 1][0]) / (A[i][0] - A[i - 1][0])); return A[A.length - 1][1]; };
  const tz = z => z <= ZT ? 25 - 6.5 * z : z <= 20 ? -79 + 3.5 * (z - ZT) : -65 + 2.2 * (z - 20);
  const PZ = (() => { const a = [1010]; for (let i = 1; i <= 310; i++) { const Tm = tz((i - 0.5) / 10) + 273.15; a.push(a[i - 1] * Math.exp(-9.8 * 100 / (287 * Tm))); } return a; })();
  const pz = z => { const u = clamp(z * 10, 0, 309.99), i = Math.floor(u); return PZ[i] * Math.pow(PZ[i + 1] / PZ[i], u - i); };
  const dz = z => 1.5 * Math.cbrt(pz(0) / pz(z) * (tz(z) + 273.15) / (tz(0) + 273.15)), PX = 113 / dz(ZB);
  const rh = z => tab([[0, 78], [1.4, 92], [2.6, 70], [5, 48], [9, 55], [13, 42], [16, 25], [18, 8], [31, 3]], z);
  const wd = z => tab([[0, 45], [1, 60], [3, 235], [5, 270], [31, 270]], z), ws = z => tab([[0, 5], [1, 5], [2, 4], [3, 9], [6, 20], [12, 38], [16, 27], [20, 11], [31, 8]], z);
  /* 高度由（步驟, 秒數）決定 */
  function zAt(s, u) {
    const p = clamp(u / DUR[s - 1], 0, 1);
    if (s === 1) { const q = clamp((u - 2.6) / 3.2, 0, 1); return 0.5 * q * q; }
    if (s === 2) return lerp(0.5, ZT, lerp(p, sm(0, 1, p), 0.5));
    if (s === 3) return lerp(ZT, ZB, lerp(p, sm(0, 1, p), 0.5));
    if (s === 4) return u < 1.3 ? ZB : ZB - 0.9 * sm(1.3, 5.5, u);
    const q = clamp(u / 7.8, 0, 1); return 29.1 * Math.pow(1 - q, 1.7);
  }
  /* 地面全景（遠山、陸地、海）：左邊是陸地、右邊是海 */
  function low() {
    if (store.low) return store.low;
    const W = 900, H = 250, h0 = 70, [m, g] = mk(W, H, 1.3), cx = y => 560 + (y - h0) * 0.7 + 14 * Math.sin((y - h0) / 21);
    [['#7d9ba3', '#a3bab8', 50, 95, 21, 640], ['#5a7c83', '#86a29f', 34, 60, 57, 590]].forEach(([a, b, hh, wl, sd, xe]) => { g.fillStyle = lin(g, 0, h0 - hh, 0, h0, [[0, a], [1, b]]); g.beginPath(); g.moveTo(0, h0 + 2); for (let x = 0; x <= xe; x += 2) g.lineTo(x, h0 + 1 - hh * sm(xe, xe - 200, x) * clamp(0.62 + 0.75 * ns(x / wl, sd) + 0.24 * ns(x / 15, sd + 5) + 0.08 * ns(x / 5, sd), 0.05, 1.5)); g.lineTo(xe, h0 + 2); g.fill(); });
    g.fillStyle = lin(g, 0, h0, 0, H, [[0, '#7fa6ad'], [0.3, '#3c7690'], [1, '#1b4a5f']]); g.fillRect(0, h0, W, H); for (let j = 0; j < 160; j++) { const f = Math.pow(hash(j), 1.4), x = 520 + hash(j + 300) * 380, y = h0 + 2 + f * 176; e_ln(g, x, y, x + 6 + 22 * f, y, `rgba(205,232,238,${0.1 + 0.14 * hash(j + 9)})`, 0.8 + f); }
    const land = () => { g.beginPath(); g.moveTo(0, h0); g.lineTo(cx(h0), h0); for (let y = h0; y <= H; y += 2) g.lineTo(cx(y), y); g.lineTo(0, H); g.closePath(); }; g.fillStyle = lin(g, 0, h0, 0, H, [[0, '#84a18a'], [0.35, '#5c8053'], [1, '#3c5f3d']]); land(); g.fill(); g.save(); land(); g.clip();
    for (let j = 0; j < 560; j++) { const f = Math.pow(hash(j + 50), 1.2); g.fillStyle = hash(j + 5) > 0.5 ? 'rgba(28,56,36,0.25)' : 'rgba(176,198,130,0.18)'; g.beginPath(); g.ellipse(hash(j + 700) * 700, h0 + 3 + f * 178, 4 + 16 * f, 1.2 + 3.4 * f, 0, 0, TAU); g.fill(); } g.restore(); g.strokeStyle = 'rgba(232,224,190,0.8)'; g.lineWidth = 2.2; g.beginPath(); for (let y = h0; y <= H; y += 2) g.lineTo(cx(y), y); g.stroke();
    return (store.low = m);
  }
  /* 近景草地：k = 0 施放場（充氣室、百葉箱）、k = 1 落地的草坡 */
  function near(k) {
    const key = 'n' + k; if (store[key]) return store[key]; const [m, g] = mk(Q.w, 190, 1.4), y0 = 92;
    g.fillStyle = lin(g, 0, y0, 0, 190, [[0, '#7fa35e'], [1, '#4b7443']]); g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= Q.w; x += 6) g.lineTo(x, y0 + 4 * Math.sin(x / 70 + k * 2) + (k ? (x - 300) * 0.02 : 0)); g.lineTo(Q.w, 190); g.lineTo(0, 190); g.closePath(); g.fill();
    for (let j = 0; j < 900; j++) { const f = hash(j + 1), y = y0 + 6 + f * 92, x = hash(j + 900 + k * 77) * Q.w; e_ln(g, x, y, x + hash(j + 4) * 4 - 2, y - 2 - 6 * f, hash(j + 8) > 0.5 ? 'rgba(44,80,38,0.5)' : 'rgba(200,220,140,0.42)', 0.9); }
    if (k === 0) {
      g.save(); g.translate(122, y0 + 14); g.fillStyle = 'rgba(16,36,22,0.3)'; g.beginPath(); g.ellipse(62, 2, 74, 6, 0, 0, TAU); g.fill();       /* 充氣室：高門讓氣球出來 */
      g.fillStyle = '#a7b3ab'; g.beginPath(); g.moveTo(104, 0); g.lineTo(122, -6); g.lineTo(122, -74); g.lineTo(104, -70); g.closePath(); g.fill(); g.fillStyle = lin(g, 0, -70, 0, 0, [[0, '#f0f0e7'], [1, '#d0d6cc']]); g.fillRect(0, -70, 104, 70); g.fillStyle = '#6f827b'; g.beginPath(); g.moveTo(-5, -70); g.lineTo(8, -84); g.lineTo(120, -84); g.lineTo(127, -75); g.lineTo(108, -70); g.closePath(); g.fill();
      g.fillStyle = '#33454a'; g.fillRect(44, -58, 48, 58); g.fillStyle = '#7d938c'; g.fillRect(44, -64, 48, 7); g.fillStyle = '#86a8b2'; g.fillRect(10, -48, 22, 18); g.strokeStyle = '#5a6d66'; g.lineWidth = 2; g.strokeRect(10, -48, 22, 18); [58, 70].forEach(x => { g.fillStyle = lin(g, x, 0, x + 9, 0, [[0, '#d8dedb'], [1, '#7a8985']]); e_rr(g, x, -30, 9, 30, 4); g.fill(); }); g.restore();
      g.save(); g.translate(546, y0 + 22); g.scale(0.72, 0.72); screenBox(g); screenDoor(g, 0); g.restore();
    }
    return (store[key] = m);
  }
  /* 高空看下去：地平線微彎、藍色薄薄的大氣、雲海 */
  function high() {
    if (store.high) return store.high;
    const W = 720, H = 200, K = 1.2, w = Math.ceil(W * K), h = Math.ceil(H * K), m = document.createElement('canvas'); m.width = w; m.height = h; const g = m.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i / K - W / 2, y = j / K - 12 - x * x / 6400, o = (j * w + i) * 4; if (y <= -1) continue;
      const D = 1 / (y + 7), px = x * D * 11, py = 1000 * D, fz = sm(0, 60, y), nr = sm(2, 26, y), w0 = 0.7 * ns(px * 0.5 + 3, py * 0.5), big = 0.75 * fbm(px * 0.3 + 9 + w0, py * 0.3, 2), t1 = fbm(px * 0.95 + w0, py * 0.95 + w0, 5), tex = lerp(0.12, t1 + big, nr), cl = sm(0.02, 0.5, tex), sh = clamp(0.93 + 0.9 * nr * (t1 - fbm(px * 0.95 + w0 - 0.14, py * 0.95 + w0 - 0.2, 4)), 0.7, 1.05);
      const c0 = [lerp(120, 30, fz), lerp(170, 78, fz), lerp(205, 122, fz)], hz = Math.exp(-Math.max(0, y) / 17);
      [236, 242, 246].forEach((v, k) => { let q = lerp(c0[k], v * sh, cl); q = lerp(q, [178, 212, 234][k], hz * 0.85); d[o + k] = q; }); d[o + 3] = 255 * clamp(y + 1, 0, 1);
    }
    g.putImageData(im, 0, 0); return (store.high = m);
  }
  const SKY = [[0, [84, 134, 160], [136, 172, 182], [200, 214, 206]], [4, [52, 104, 146], [102, 150, 178], [184, 208, 212]], [10, [20, 58, 104], [52, 104, 154], [170, 206, 226]], [18, [8, 26, 60], [24, 66, 118], [158, 202, 232]], [30, [3, 7, 18], [8, 26, 62], [140, 194, 236]]];
  function sky(c, z, hy) { let i = 0; while (i < SKY.length - 2 && z > SKY[i + 1][0]) i++; const p = clamp((z - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1), q = k => 'rgb(' + [0, 1, 2].map(j => Math.round(lerp(SKY[i][k][j], SKY[i + 1][k][j], p))).join(',') + ')'; c.fillStyle = lin(c, 0, Q.y, 0, hy, [[0, q(1)], [lerp(0.55, 0.72, sm(0, 30, z)), q(2)], [1, q(3)]]); c.fillRect(Q.x, Q.y, Q.w, Q.h); }
  const PUFF = [[1.1, 500, 1, 0.9], [1.5, 170, 2, 1.15], [2.0, 560, 0, 1], [2.7, 330, 1, 0.8], [3.8, 130, 2, 0.8], [5, 540, 0, 0.7]];

  function rsScene(c, t) {
    const s = RS.step, u = RS.u, z = zAt(s, u), hi = sm(3.5, 8.5, z), hy = lerp(300, 372, sm(0, 30, z)); c.save(); e_rr(c, Q.x, Q.y, Q.w, Q.h, 12); c.clip(); sky(c, z, hy + 8);
    if (hi < 1) { const xo = s === 5 ? -250 : 0, k = lerp(1, 0.8, sm(0, 6, z)); c.drawImage(low(), Q.x + xo * k, hy - 70 * k, 900 * k, 250 * lerp(1, 1.3, sm(0, 6, z))); }
    if (hi > 0) { c.globalAlpha = hi; c.drawImage(high(), Q.x - 62 - 30 * Math.sin(z / 9), hy - 12, 720, 200); c.fillStyle = lin(c, 0, hy - 46, 0, hy + 14, [[0, 'rgba(150,206,246,0)'], [0.75, `rgba(168,216,250,${0.5 * hi})`], [1, 'rgba(150,206,246,0)']]); c.fillRect(Q.x, hy - 46, Q.w, 60); c.globalAlpha = 1; }
    /* 擦身而過的雲：積雲在 5 km 以下，卷雲在 9～11 km */
    PUFF.forEach(([h, x, i, k], j) => { const y = 250 + (z - h) * (150 + 40 * (j % 3)); if (y < Q.y - 130 || y > Q.y + Q.h + 140) return; const im = cloud('rs' + i, 4 + i * 2, 84, 62, 1.4, [128, 146, 158]); c.globalAlpha = 0.94; c.drawImage(im.m, x - im.W * k / 2, y - im.by * k, im.W * k, im.H * k); c.globalAlpha = 1; });
    [[9.2, 60], [10.8, 210]].forEach(([h, x]) => { const y = 220 + (z - h) * 120; if (y > Q.y - 130 && y < Q.y + Q.h) { c.globalAlpha = 0.85; c.drawImage(cirrus(), x, y - 60, 460, 130); c.globalAlpha = 1; } });
    /* 近景草地 */
    if (s !== 3 && s !== 4) { const y = SY + 26 - 110 + z * 900; if (y < Q.y + Q.h) c.drawImage(near(s === 5 ? 1 : 0), Q.x, y, Q.w, 190); }
    /* 氣球、降落傘、探空儀 */
    const hold = s === 1 ? 1 - sm(2.4, 3.2, u) : 0, popped = s === 5 || (s === 4 && u >= 1.3), sw = (1 - hold) * Math.sin(t * 1.3) * (popped ? 7 : 3.5), bx = BX + (hold ? 2 * Math.sin(t * 2) : 0), ny = SY - 112, white = 'rgba(246,243,234,0.9)';
    const sx = BX + sw, shake = s === 4 && u < 1.3 ? sm(0.3, 1.3, u) : 0;
    if (!popped) {
      const r = dz(z) * PX * (1 + 0.035 * shake) + shake * Math.sin(t * 46) * 0.8;
      e_ln(c, bx, ny, bx, ny + 14, white, 1.3); e_ln(c, bx, ny + 50, sx, SY, white, 1.3); balloon(c, bx, ny, r, lerp(1, 0.06, sm(1.5, 5, dz(z))) * lerp(1, 0.9, hold)); chuteFold(c, bx, ny + 12, 1, t);
      if (z > 13) {                                                      /* 同一把尺：在地面時的大小 */
        const a = s === 4 ? 1 - shake * 0.2 : sm(17, 19, z), r0 = dz(0) * PX; if (a > 0) { c.save(); c.globalAlpha = a; c.setLineDash([6, 5]); [['rgba(9,24,22,0.75)', 5], ['#c43d12', 2.6]].forEach(([q, w]) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(bx, ny - r, r0, 0, TAU); c.stroke(); }); c.setLineDash([]); c.restore(); }
      }
    } else {
      const v = s === 5 ? 9 : u - 1.3, op = s === 5 ? 1 : sm(0.9, 2.4, v), land = s === 5 ? sm(7.7, 8.8, u) : 0;
      if (v < 2.6) for (let i = 0; i < 26; i++) {                         /* 碎裂的橡膠皮 */
        const a = i / 26 * TAU + hash(i) * 0.5, R = 112 * (0.7 + 0.3 * hash(i + 9)) + 120 * (1 - Math.exp(-v * 3)) * (0.4 + hash(i + 4)), x = BX + Math.cos(a) * R, y = ny - 113 + Math.sin(a) * R + 46 * v * v, al = clamp(1.6 - v * 0.62, 0, 1); if (al <= 0) continue;
        c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a + v * (2 + 5 * hash(i + 2))); const q = 7 + 15 * hash(i + 31); c.fillStyle = i % 3 ? '#efe8d6' : '#c9c2b0'; c.beginPath(); c.moveTo(-q, 0); c.quadraticCurveTo(-q * 0.3, -q * 0.7, q, -q * 0.2); c.quadraticCurveTo(q * 0.3, q * 0.15, q * 0.5, q * 0.5); c.quadraticCurveTo(-q * 0.4, q * 0.2, -q, 0); c.fill(); c.restore();
      }
      if (v < 0.22) { c.fillStyle = `rgba(255,255,255,${0.7 * (1 - v / 0.22)})`; c.beginPath(); c.arc(BX, ny - 113, 118 + v * 260, 0, TAU); c.fill(); }
      const cy = SY - 52;
      if (land < 1) { c.save(); c.globalAlpha = 1 - land; e_ln(c, BX + sw * 0.3, cy, sx, SY, white, 1.3); if (land > 0) { c.translate(BX, cy); c.rotate(land * 0.9); c.scale(1, 1 - 0.55 * land); c.translate(-BX, -cy); } if (op > 0) chuteOpen(c, BX + sw * 0.3, cy, 1.7, op, t); else { chuteFold(c, BX, cy - 40, 1, t * 3); } c.restore(); }
      if (land > 0) {                                                     /* 落地後攤平的傘布 */
        c.save(); c.globalAlpha = land; c.translate(BX + 104, SY + 22); e_ln(c, -96, -8, -40, 0, white, 1.2); e_ln(c, -96, -8, -34, 8, white, 1.2);
        [['#c9511f', -46, 6, 58, 14], ['#f3ead6', -26, 3, 34, 13], ['#ff8a4d', 0, 5, 30, 12], ['#e6dcc6', 22, 7, 22, 9]].forEach(([q, x, y, a, b]) => { c.fillStyle = q; c.beginPath(); c.moveTo(x - 12, y + 6); c.bezierCurveTo(x, y - b * 1.6, x + a * 0.6, y - b * 1.2, x + a, y + 4); c.quadraticCurveTo(x + a * 0.4, y + 9, x - 12, y + 6); c.fill(); }); c.restore();
      }
    }
    const lsx = s === 5 ? lerp(sx, BX, sm(7, 7.8, u)) : lerp(sx, BX, hold);
    if (z < 28.9 && !(s === 1 && hold > 0.5) && !(s === 5 && u > 7.7) && s !== 4) radio(c, lsx, SY + 34, t, 0.85, 1); sonde(c, lsx, SY, 1.15);
    /* 風：箭頭的長短代表風速（東西方向） */
    if (!(s === 1 && hold > 0.5) && s !== 4 && !(s === 5 && u > 7.6)) { const e = -Math.sin(wd(z) * RAD) * ws(z), L = clamp(Math.abs(e) * 2.6, 0, 100) + 16, d = e < 0 ? -1 : 1, x = 534; if (Math.abs(e) > 1) { txt(c, tr('風', 'Wind'), x, 74, YEL, 'center'); wwArrow(c, x - d * L / 2, 94, x + d * L / 2, 94, YEL, 6, 16); } }
    /* 標籤 */
    const rx = 476;
    if (s === 1) { const a = sm(0.3, 0.8, u); [[tr('探空氣球', 'Balloon'), 214, bx + 22, ny - 34], [tr('降落傘', 'Parachute'), 280, bx + 7, ny + 30], [tr('探空儀', 'Radiosonde'), 354, lsx + 14, SY + 8]].forEach(([q, y, ox, oy]) => { lead(c, rx - 8, y - 7, ox, oy, a); tag(c, q, rx, y, WHITE, 'left', a); }); }
    if (s === 3 || (s === 4 && !popped)) { const a = s === 3 ? sm(2.2, 3, u) : 1; tag(c, tr('虛線：在', 'Dashed:'), rx, 322, ORG, 'left', a); tag(c, tr('地面的大小', 'size at start'), rx, 354, ORG, 'left', a); }
    if (s === 4 && popped) tag(c, tr('破裂！', 'It bursts!'), rx, 130, YEL, 'left', sm(0, 0.15, u - 1.3) * (1 - sm(2, 2.6, u - 1.3)));
    if (s === 4) tag(c, tr('降落傘張開', 'Parachute opens'), en() ? 416 : rx, 412, WHITE, 'left', sm(3.4, 4, u)); if (s === 5 && u > 8) tag(c, tr('降落傘', 'Parachute'), rx, 340, WHITE, 'left', sm(8, 8.6, u));
    ruler(c, z, s, u);
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; e_rr(c, Q.x, Q.y, Q.w, Q.h, 12); c.stroke();
  }
  /* 左側高度尺 */
  function ruler(c, z, s, u) {
    const x = 70, yy = h => 434 - h / 31 * 330; c.fillStyle = 'rgba(9,24,22,0.72)'; e_rr(c, Q.x + 8, Q.y + 8, 84, Q.h - 16, 9); c.fill(); txt(c, tr('公里', 'km'), Q.x + 50, 70, DIM, 'center');
    e_ln(c, x, yy(0), x, yy(31), 'rgba(246,243,234,0.75)', 3); [0, 10, 20, 30].forEach(h => { e_ln(c, x - 7, yy(h), x + 7, yy(h), WHITE, 2.5); txt(c, String(h), x - 13, yy(h) + (h ? 8 : 4), WHITE, 'right'); }); [5, 15, 25].forEach(h => e_ln(c, x - 4, yy(h), x + 4, yy(h), DIM, 2));
    const a = s === 2 ? sm(12.5, 14, z) : s === 3 ? 1 - sm(3, 4, u) : 0; if (a > 0) { c.save(); c.globalAlpha = a; e_ln(c, x - 10, yy(ZT), x + 34, yy(ZT), CYN, 3); c.restore(); tag(c, tr('對流層頂', 'Tropopause'), Q.x + 102, yy(ZT) + 8, CYN, 'left', a); }
    const y = yy(z); c.fillStyle = YEL; c.strokeStyle = '#0c1e1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + 24, y - 11); c.lineTo(x + 24, y + 11); c.closePath(); c.fill(); c.stroke();
  }

  function rsSide(c) {
    const x = 624, w = 322, L = x + 16, R = x + w - 16, s = RS.step, z = zAt(s, RS.u), pop = s === 5 || (s === 4 && RS.u >= 1.3), T = tz(z), p = pz(z), h = rh(z); wwSide(c, x, Q.y, w, 494);
    txt(c, tr('探空儀傳回的資料', 'Radiosonde data'), L, 68, YEL, 'left', 24);
    [[tr('高度', 'Height'), wwF(z, 1) + tr(' 公里', ' km'), WHITE], [tr('氣溫', 'Temp.'), wwF(T, 0) + ' °C', ORG], [tr('氣壓', 'Pressure'), wwF(p, 0) + ' hPa', WHITE], [tr('溼度', 'Humidity'), h < 10 ? tr('不到 10 %', 'below 10 %') : Math.round(h) + ' %', CYN], [tr('風', 'Wind'), wwWindName(wd(z)).replace(' wind', '') + ' ' + Math.round(ws(z)) + ' m/s', YEL], [tr('氣球寬', 'Balloon'), pop ? tr('已破裂', 'burst') : wwF(dz(z), 1) + tr(' 公尺', ' m wide'), WHITE]]
      .forEach(([a, b, q], i) => { const y = 104 + i * 34; txt(c, a, L, y, DIM); txt(c, b, R, y, q, 'right', 24); });
    wwSep(c, L, R, 290); txt(c, tr('氣溫隨高度的變化（示意）', 'Temp. vs height (model)'), L, 317, WHITE);
    const gx = L + 36, gw = R - gx - 6, y0 = 492, y1 = 336, px = q => gx + (q + 90) / 125 * gw, py = q => y0 - q / 31 * (y0 - y1); c.fillStyle = 'rgba(246,243,234,0.05)'; c.fillRect(gx, y1, gw, y0 - y1);
    [0, 10, 20, 30].forEach(h2 => { e_ln(c, gx, py(h2), gx + gw, py(h2), 'rgba(246,243,234,0.2)', 1.2); txt(c, String(h2), gx - 8, py(h2) + 8, DIM, 'right'); }); [-80, -40, 0].forEach(q => { e_ln(c, px(q), y0, px(q), y1, 'rgba(246,243,234,0.2)', 1.2); txt(c, q ? wwF(q, 0) : '0 °C', px(q), y0 + 27, DIM, 'center'); });
    const zm = s <= 3 ? z : 30; c.lineJoin = 'round'; c.strokeStyle = ORG; c.lineWidth = 4; c.beginPath(); for (let q = 0; ; q = Math.min(zm, q + 0.5)) { c.lineTo(px(tz(q)), py(q)); if (q >= zm) break; } c.stroke();
    c.fillStyle = YEL; c.strokeStyle = '#0c1e1a'; c.lineWidth = 2; c.beginPath(); c.arc(px(T), py(z), 7, 0, TAU); c.fill(); c.stroke();
  }
  const CAP = [
    [['臺灣每天定時施放兩次：早上 8 點、晚上 8 點。', '氣球充比空氣輕的氣體，帶著探空儀往上升。'], ['Taiwan launches twice a day: 8 a.m. and 8 p.m.', 'Lighter-than-air gas lifts the radiosonde.']],
    [['在對流層裡，每升高 1 公里，氣溫約降 6.5 °C。', '到對流層頂（這次約 16 公里）只剩約 −79 °C。'], ['In the troposphere it cools about 6.5 °C per km,', 'to about −79 °C at the tropopause (16 km here).']],
    [['越往上，外面的氣壓越低，氣球就越脹越大。', '到約 30 公里，寬度約是地面時的 4 倍。'], ['Higher up, the outside pressure is lower: it swells.', 'At about 30 km it is about 4 times as wide.']],
    [['氣球的橡膠皮撐不住，在約 30 公里高破裂，', '探空儀往下掉，降落傘跟著張開。'], ['The rubber can stretch no more: it bursts at ~30 km.', 'The radiosonde falls and the parachute opens.']],
    [['降落傘讓探空儀慢慢落下，不會高速撞擊地面。', '它會隨風飄，落地的地方常離施放處很遠。'], ['The parachute brings the radiosonde down gently.', 'It drifts with the wind and often lands far away.']]
  ];
  function rsDraw(c, t, dt) {
    if (RS.vis <= 0) return; if (RS.last && t - RS.last > 1) RS.u = 0; RS.last = t;
    if (RS.vis >= 0.35 && !document.getElementById('introScreen')) RS.u = Math.min(DUR[RS.step - 1], RS.u + clamp(dt || 0, 0, 0.05));
    rsScene(c, t); rsSide(c); const q = CAP[RS.step - 1][en() ? 1 : 0]; txt(c, q[0], Q.x + 6, 487, YEL, 'left', 23); txt(c, q[1], Q.x + 6, 520, YEL, 'left', 23);
    if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, STARTS[RS.step - 1] + Math.min(RS.u, DUR[RS.step - 1] - 1e-3));
  }
  function rsStep(n) { RS.step = n; RS.u = 0; rsUI(); }
  function rsUI() {
    for (let i = 1; i <= 5; i++) wwOn('rs-s' + i, RS.step === i);
    const S = [['探空儀量<b>氣溫、氣壓、溼度</b>；風向、風速由氣球<b>飄移的位置</b>算出來。', 'The radiosonde measures <b>temperature, pressure and humidity</b>; the wind comes from <b>how the balloon drifts</b>.'],
      ['對流層頂的高度各地不同：低緯度較高、高緯度較低。過了對流層頂，氣溫不再繼續下降。', 'The tropopause is higher at low latitudes and lower at high latitudes. Above it, the air stops getting colder.'],
      ['進入平流層後，越往上反而<b>慢慢回暖</b>。到約 30 公里，氣壓只剩地面的約 1 %。', 'In the stratosphere it slowly gets <b>warmer</b> with height. At about 30 km the pressure is only about 1 % of that at the ground.'],
      ['外面的氣壓太低，氣球脹到極限就破了。<b>不是撞到東西</b>才破的。', 'The outside pressure is so low that the balloon stretches to its limit and bursts. It did <b>not</b> hit anything.'],
      ['這一趟得到<b>從地面到約 30 公里</b>的完整資料。想再看一次，按任何一個步驟。', 'This flight gave a full set of data <b>from the ground to about 30 km</b>. Press any step to watch again.']][RS.step - 1];
    wwStatus('rs-status', S[0], S[1]);
  }
  window.rsStep = rsStep; window.RS = RS;

  /* ── 啟動 ── */
  (function () {   /* 捲到看得見才播 */
    const cv = document.getElementById('rsCanvas'); if (cv && 'IntersectionObserver' in window) { RS.vis = 0; new IntersectionObserver(es => { const e = es[es.length - 1]; RS.vis = e.isIntersecting ? Math.max(0.01, e.intersectionRatio) : 0; }, { threshold: [0, 0.1, 0.35, 0.6] }).observe(cv); }
    const ob = document.getElementById('obCanvas'); if (ob) ob.addEventListener('click', e => {   /* 全景時也可以直接點畫面上的儀器 */
      const p = kCanvasPt(ob, e, 960, 540), x = p.x - P.x, y = p.y - P.y; if (x < 0 || x > P.w || y < 0 || y > P.h) return; if (OB.k >= 0) return obSet(-1);
      if (y < 116 && x > 280) obSet(3); else if (x < 268 && y > 320) obSet(0); else if (x > 215 && x < 400 && y < 320) obSet(1); else if (x > 270) obSet(2);
    });
  })();
  if (!window.AnimBar && !document.querySelector('script[src*="anim_progress_bar_1105_v1"]')) { const s = document.createElement('script'); s.src = 'assets/anim_progress_bar_1105_v1.js'; document.head.appendChild(s); }
  (function idle() {   /* 趁空檔先算好離屏圖，一次一張 */
    const jobs = [cirrus, () => cloud('ob', 1, CLD.hw, CLD.ht, 2.3, [82, 98, 111]), () => viewImg(4), satBody, low, () => near(0), () => viewImg(0), () => viewImg(1), () => viewImg(2), space, high, () => near(1)]; [0, 1, 2].forEach(i => jobs.push(() => cloud('rs' + i, 4 + i * 2, 84, 62, 1.4, [128, 146, 158])));
    const next = () => { const j = jobs.shift(); if (!j) return; j(); setTimeout(next, 40); }; setTimeout(next, 300);
  })();
  waReg({ id: 'ob', tab: 0, cv: 'obCanvas', W: 960, H: 540, draw: obDraw, ui: obUI });
  waReg({ id: 'rs', tab: 0, cv: 'rsCanvas', W: 960, H: 540, draw: rsDraw, ui: rsUI });
})();
