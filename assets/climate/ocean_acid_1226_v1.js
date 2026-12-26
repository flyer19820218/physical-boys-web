/* ==================================================================
   climate_ocean_7｜分頁四「海水變酸了」oaCanvas（960 × 540）重畫版
     · 只換 WA.reg 裡 id:'oa' 的 draw；數值（OA.S）、OA.k、oaGo、oaUI、按鈕都沿用頁面原本的。
       這個檔沒載到時，頁面會照舊用內嵌的 oaDraw（備援）。
     · 左：四個年代的海岸、海底（每個年代畫好一張不透明底圖，切換時淡入淡出）
     · 中：放大窗，10 顆原子從頭到尾是同一批（CO₂＋H₂O＋CO₃²⁻ → 2 HCO₃⁻），一輪 LOOP 秒，只往前播
     · 右：大字重點
     · 畫布內的字一律 ≥ 22px；H⁺ 固定 #ffe066；不新增 requestAnimationFrame
   ================================================================== */
(function () {
  'use strict';
  if (typeof WA === 'undefined' || typeof OA === 'undefined') return;
  const reg = WA.reg.find(o => o.id === 'oa');
  if (!reg) return;

  const W = 960, H = 540, PI = Math.PI, TAU = PI * 2;
  const X0 = 16, Y0 = 16, X1 = 616, Y1 = 524, SEA = 142;      /* 主景範圍、海面 */
  const LX = 452, LY = 277, LR = 126;                           /* 放大窗 */
  const HY = '#ffe066', WHITE = '#f6f3ea', DIM = '#b9cbc3', INK = '#0d201a';
  const COL = { C: '#ff9a3c', O: '#55e9ff', H: '#eef3f6', P: HY };
  const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
  const mk = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s; };
  const ratio = S => Math.pow(10, 8.18 - S.pH);

  /* 每個年代的外觀（示意）：th 殼厚、sc 體型、den 珊瑚茂密度、cw 珊瑚枝粗細 */
  const LOOK = [
    { th: 17, sc: 1.00, den: 1.00, cw: 1.00, sky: ['#2f6d8c', '#a9d3cf'], smog: 0 },
    { th: 12, sc: 0.96, den: 0.72, cw: 0.90, sky: ['#33667f', '#b3c9bd'], smog: 0.10 },
    { th: 7.5, sc: 0.91, den: 0.52, cw: 0.78, sky: ['#3d5c6c', '#c2b899'], smog: 0.24 },
    { th: 2.6, sc: 0.84, den: 0.34, cw: 0.60, sky: ['#4a4a50', '#b98f68'], smog: 0.46 }
  ];

  /* ---------------- 文字 ---------------- */
  const FF = '"Noto Sans TC", "JetBrains Mono", "Noto Sans CJK TC", "PingFang TC", sans-serif', font = z => `bold ${Math.max(22, z || 22)}px ${FF}`;
  function T(c, s, x, y, col, size, align) { c.font = font(size); c.fillStyle = col; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); c.textAlign = 'left'; }
  function tw(c, s, size) { c.font = font(size); return c.measureText(s).width; }
  function plate(c, s, x, y, col, size, bg, line) {
    const w = tw(c, s, size) + 24, h = size + 14;
    c.fillStyle = bg || 'rgba(9,26,22,0.88)'; e_rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    if (line) { c.strokeStyle = line; c.lineWidth = 2; c.stroke(); }
    T(c, s, x, y + size * 0.36, col, size, 'center');
  }

  /* ---------------- 陸地：工廠、汽車、工業革命前的小屋 ---------------- */
  const STACK = [[], [{ x: 58, y: 62 }], [{ x: 52, y: 56 }, { x: 84, y: 68 }], [{ x: 44, y: 46 }, { x: 74, y: 54 }, { x: 104, y: 64 }]];
  function box(c, x, y, w, h, a, b) {
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(20,28,32,0.75)'; c.lineWidth = 1.6; c.strokeRect(x, y, w, h);
  }
  function tree(c, x, y, s) {
    c.strokeStyle = '#5b4330'; c.lineWidth = 5 * s; e_pen(c); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 24 * s); c.stroke();
    [[0, -40, 17], [-12, -30, 13], [12, -30, 13]].forEach(b => {
      const g = c.createRadialGradient(x + (b[0] - 5) * s, y + (b[1] - 6) * s, 1, x + b[0] * s, y + b[1] * s, b[2] * s);
      g.addColorStop(0, '#a5d680'); g.addColorStop(1, '#3f7f4b'); c.fillStyle = g; c.beginPath(); c.arc(x + b[0] * s, y + b[1] * s, b[2] * s, 0, TAU); c.fill();
    });
  }
  function car(c, x, y, col) {
    const g = c.createLinearGradient(0, y - 24, 0, y); g.addColorStop(0, e_lighten(col, 0.35)); g.addColorStop(1, e_darken(col, 0.3));
    c.fillStyle = g; c.strokeStyle = 'rgba(20,28,32,0.8)'; c.lineWidth = 1.6; e_pen(c);
    c.beginPath(); c.moveTo(x - 24, y - 5); c.lineTo(x - 24, y - 13); c.quadraticCurveTo(x - 22, y - 16, x - 15, y - 16); c.lineTo(x - 9, y - 25); c.lineTo(x + 7, y - 25); c.lineTo(x + 14, y - 16);
    c.quadraticCurveTo(x + 24, y - 15, x + 24, y - 10); c.lineTo(x + 24, y - 5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#cfe9ef'; c.beginPath(); c.moveTo(x - 10, y - 16); c.lineTo(x - 6, y - 22); c.lineTo(x - 1, y - 22); c.lineTo(x - 1, y - 16); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + 2, y - 16); c.lineTo(x + 2, y - 22); c.lineTo(x + 6, y - 22); c.lineTo(x + 10, y - 16); c.closePath(); c.fill();
    [-13, 13].forEach(d => { c.fillStyle = '#1b2226'; c.beginPath(); c.arc(x + d, y - 4, 5.5, 0, TAU); c.fill(); c.fillStyle = '#b8c4c8'; c.beginPath(); c.arc(x + d, y - 4, 2.3, 0, TAU); c.fill(); });
  }
  function shore(c, k) {
    /* 岸壁：泥土剖面，往海裡斜下去 */
    const g = c.createLinearGradient(0, 136, 0, 300); g.addColorStop(0, '#8a6b48'); g.addColorStop(1, '#3f3a34');
    c.fillStyle = g; c.beginPath(); c.moveTo(X0, 134); c.lineTo(188, 134); c.bezierCurveTo(196, 150, 150, 160, 128, 176); c.bezierCurveTo(92, 200, 50, 214, 40, 262); c.lineTo(X0, 300); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,24,18,0.45)'; c.lineWidth = 2;
    [[24, 156, 142, 154], [22, 178, 98, 180], [20, 204, 58, 208]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo((l[0] + l[2]) / 2, l[1] + 6, l[2], l[3]); c.stroke(); });
    c.fillStyle = k === 3 ? '#80804f' : k === 2 ? '#79904f' : '#6fa353'; c.beginPath(); c.moveTo(X0, 128); c.lineTo(184, 128); c.quadraticCurveTo(194, 134, 184, 140); c.quadraticCurveTo(100, 144, X0, 140); c.closePath(); c.fill();
    if (k === 0) {
      tree(c, 40, 130, 1); tree(c, 168, 130, 0.9);
      box(c, 78, 98, 56, 32, '#e9d9b6', '#b99e74');
      c.fillStyle = '#b4603f'; c.strokeStyle = 'rgba(20,28,32,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(70, 99); c.lineTo(106, 74); c.lineTo(142, 99); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#6b4a30'; c.fillRect(100, 110, 13, 20); c.fillStyle = '#ffe9a8'; c.fillRect(84, 106, 10, 10); c.fillRect(119, 106, 10, 10);
      return;
    }
    STACK[k].forEach(s => {
      const w = 15, b = 130; box(c, s.x - w / 2, s.y, w, b - s.y, '#d8d3c6', '#7f7d78');
      c.fillStyle = '#c4553f'; for (let y = s.y + 6; y < s.y + 34; y += 16) c.fillRect(s.x - w / 2 + 1, y, w - 2, 7);
      box(c, s.x - w / 2 - 2, s.y - 3, w + 4, 5, '#e6e2d6', '#918f88');
    });
    const n = k === 1 ? 3 : 4, x = 26, w = k === 1 ? 26 : 25;
    c.strokeStyle = 'rgba(20,28,32,0.75)'; c.lineWidth = 1.6;
    for (let i = 0; i < n; i++) { const g2 = c.createLinearGradient(x + i * w, 0, x + (i + 1) * w, 0); g2.addColorStop(0, '#93a7ae'); g2.addColorStop(1, '#5c7078'); c.fillStyle = g2; c.beginPath(); c.moveTo(x + i * w, 101); c.lineTo(x + i * w, 88); c.lineTo(x + (i + 1) * w, 101); c.closePath(); c.fill(); c.stroke(); }
    box(c, x, 100, n * w, 30, '#b0674e', '#7a4133');
    for (let i = 0; i < n * 2; i++) { c.fillStyle = 'rgba(255,224,150,0.92)'; c.fillRect(x + 4 + i * (n * w - 6) / (n * 2), 107, 7, 9); }
    car(c, 160, 132, k === 1 ? '#4f8fc0' : '#d8574a');
  }

  /* ---------------- 珊瑚：同一棵樹，茂密度低的年代少長枝條 ---------------- */
  function coralTree(seed, x, y, len, w, spread, L) {
    const r = kRand(seed), out = [];
    (function grow(x, y, a, len, w, d, thr) {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, b = (r() - 0.5) * len * 0.35;
      const kids = [], n = d === 0 ? 4 : d < 3 ? 3 : 0;
      for (let i = 0; i < n; i++) kids.push([(i - (n - 1) / 2) * spread * (d === 0 ? 0.62 : 0.85) + (r() - 0.5) * 0.28, 0.66 + r() * 0.22, r()]);
      const on = thr <= L.den;
      if (on) out.push({ x, y, x2, y2, mx: (x + x2) / 2 - Math.sin(a) * b, my: (y + y2) / 2 + Math.cos(a) * b, w: Math.max(2.6, w * L.cw), tip: d === 3 });
      kids.forEach((q, i) => {
        const main = i === 1;      /* 主枝一定在，其餘看茂密度 */
        grow(x2, y2, a + q[0] - (a + q[0] + PI / 2) * 0.12, len * q[1], w * 0.72, d + 1, on ? (main && d < 1 ? 0 : [0.05, 0.2, 0.34][d] + q[2] * [0.55, 0.62, 0.64][d]) : 9);
      });
    })(x, y, -PI / 2, len, w, 0, 0);
    return out;
  }
  function coral(c, seed, x, y, len, w, spread, L, col) {
    const s = coralTree(seed, x, y, len, w, spread, L);
    const pass = (dx, dy, k, cl, add) => { c.strokeStyle = cl; e_pen(c); s.forEach(b => { c.lineWidth = Math.max(0.8, b.w * k + (add || 0)); c.beginPath(); c.moveTo(b.x + dx, b.y + dy); c.quadraticCurveTo(b.mx + dx, b.my + dy, b.x2 + dx, b.y2 + dy); c.stroke(); }); };
    pass(0, 0, 1, e_darken(col, 0.62), 4); pass(0, 0, 1, e_darken(col, 0.28)); pass(-0.8, -0.6, 0.72, col); pass(-1.8, -1, 0.26, e_lighten(col, 0.6));
    s.forEach((b, i) => {
      c.fillStyle = e_lighten(col, 0.72); c.beginPath(); c.arc(b.x2, b.y2, Math.max(1.6, b.w * 0.3), 0, TAU); c.fill();
      if (b.w > 5) for (let j = 1; j < 4; j++) { const q = j / 4; c.fillStyle = 'rgba(255,240,230,0.55)'; c.beginPath(); c.arc(lerp(b.x, b.x2, q) + ((i + j) % 2 ? 2 : -1.5), lerp(b.y, b.y2, q), 1.2, 0, TAU); c.fill(); }
    });
  }

  /* ---------------- 貝類 ---------------- */
  const crackLine = (c, pts, w) => {
    e_pen(c); c.strokeStyle = 'rgba(255,250,235,0.75)'; c.lineWidth = w + 1.4; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + 1.3, p[1] + 1) : c.moveTo(p[0] + 1.3, p[1] + 1)); c.stroke();
    c.strokeStyle = '#3a211c'; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  };
  const N = 11, A0 = PI + 0.16, A1 = TAU - 0.16;
  function fanPath(c, R, amp) {
    c.beginPath(); c.moveTo(0, 0);
    for (let i = 0; i < N; i++) for (let j = 0; j <= 6; j++) { const a = A0 + (A1 - A0) * (i + j / 6) / N, q = R * (1 - 0.13 * Math.abs(Math.cos(a))) + amp * Math.sin(PI * j / 6); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  }
  /* 殼的斷面色：奶白、一層一層 */
  function rimFill(c, y0, y1) { const g = c.createLinearGradient(-30, y0, 40, y1); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.55, '#eedfc2'); g.addColorStop(1, '#c4a57e'); return g; }
  function openScallop(c, L, k) {
    const R = 62, th = L.th;
    /* 後片（立起來的上殼，看到內側） */
    c.save(); c.translate(0, -8);
    fanPath(c, R + th, 5); c.fillStyle = rimFill(c, -R - th, 0); c.fill(); c.strokeStyle = '#5a3a2c'; c.lineWidth = 2; c.stroke();
    if (th > 6) for (let q = 4; q < th - 1; q += 4) { fanPath(c, R + q, 5); c.strokeStyle = 'rgba(150,110,75,0.5)'; c.lineWidth = 1.1; c.stroke(); }
    fanPath(c, R, 5); let g = c.createRadialGradient(-10, -14, 4, 0, 0, R + 4);
    g.addColorStop(0, '#fff2e2'); g.addColorStop(0.45, k === 3 ? '#e2c3b4' : '#ffc9ab'); g.addColorStop(0.82, k === 3 ? '#b98a80' : '#ec8a6e'); g.addColorStop(1, k === 3 ? '#8d6059' : '#b9543f');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(90,45,35,0.85)'; c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i <= N; i++) {
      const a = A0 + (A1 - A0) * i / N, q = R * (1 - 0.13 * Math.abs(Math.cos(a)));
      c.strokeStyle = 'rgba(110,45,35,0.42)'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); c.stroke();
      if (i < N) { const m = a + (A1 - A0) / N / 2 - 0.03, q2 = R * (1 - 0.13 * Math.abs(Math.cos(m))) + 2; c.strokeStyle = 'rgba(255,248,235,0.5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(Math.cos(m) * 20, Math.sin(m) * 20); c.lineTo(Math.cos(m) * q2, Math.sin(m) * q2); c.stroke(); }
    }
    [0.55, 0.78].forEach(f => { fanPath(c, R * f, 3); c.strokeStyle = 'rgba(130,55,42,0.22)'; c.lineWidth = 2; c.stroke(); });
    if (k === 3) {
      crackLine(c, [[-24, -58], [-15, -46], [-21, -36], [-9, -24], [-11, -14]], 2.6); crackLine(c, [[-21, -36], [-33, -32], [-38, -24]], 2);
      crackLine(c, [[34, -50], [27, -38], [33, -28], [23, -18]], 2.4);
    }
    c.restore();
    if (k === 3) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(4, -90); c.lineTo(8, -66); c.lineTo(15, -69); c.lineTo(19, -58); c.lineTo(27, -66); c.lineTo(38, -90); c.closePath(); c.fill(); c.restore(); }
    /* 前片（下殼像碗，正面看得到殼的斷面厚度） */
    const rx = 66, ry = 15;
    c.beginPath(); c.moveTo(-rx, 0); c.bezierCurveTo(-rx + 4, 34, -28, 44, 0, 44); c.bezierCurveTo(28, 44, rx - 4, 34, rx, 0); c.closePath();
    g = c.createLinearGradient(-rx, 0, rx, 44); g.addColorStop(0, k === 3 ? '#cfa79b' : '#ffb596'); g.addColorStop(0.5, k === 3 ? '#a87b72' : '#e27d62'); g.addColorStop(1, k === 3 ? '#6e4a45' : '#96432f');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#5a3a2c'; c.lineWidth = 2; c.stroke();
    for (let i = 1; i < 10; i++) { const u = -1 + i / 5; c.strokeStyle = 'rgba(100,38,28,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(u * rx * 0.97, ry * Math.sqrt(1 - u * u)); c.quadraticCurveTo(u * rx * 0.85, 30, u * 22, 43); c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, rx, ry + 3, 0, 0, TAU); c.fillStyle = rimFill(c, -ry, ry); c.fill(); c.strokeStyle = '#5a3a2c'; c.lineWidth = 1.8; c.stroke();
    const ix = rx - th * 1.05, iy = Math.max(4, ry + 3 - th * 0.62);
    if (th > 6) { c.strokeStyle = 'rgba(150,110,75,0.5)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, 0, (rx + ix) / 2, (ry + 3 + iy) / 2, 0, 0, TAU); c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, ix, iy, 0, 0, TAU); g = c.createLinearGradient(0, -iy, 0, iy); g.addColorStop(0, '#7c3f4a'); g.addColorStop(1, '#d98a8f'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(80,35,35,0.8)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,215,205,0.75)'; c.beginPath(); c.ellipse(-4, 1, ix * 0.62, iy * 0.5, 0, 0, TAU); c.fill();
    if (k === 3) { crackLine(c, [[-34, 14], [-28, 22], [-34, 29], [-24, 38]], 2.4); crackLine(c, [[30, 15], [24, 24], [30, 31]], 2.2); }
  }
  function clamPath(c, s, dy) {
    c.beginPath(); c.moveTo(-6 * s, -30 * s + dy);
    c.bezierCurveTo(24 * s, -36 * s + dy, 56 * s, -10 * s + dy, 54 * s, 8 * s + dy); c.bezierCurveTo(50 * s, 28 * s + dy, 14 * s, 32 * s + dy, -8 * s, 31 * s + dy);
    c.bezierCurveTo(-36 * s, 30 * s + dy, -54 * s, 18 * s + dy, -52 * s, 2 * s + dy); c.bezierCurveTo(-50 * s, -14 * s + dy, -26 * s, -26 * s + dy, -6 * s, -30 * s + dy); c.closePath();
  }
  function clam(c, L, k) {
    const th = L.th * 0.9;
    clamPath(c, 1, th); c.fillStyle = rimFill(c, 0, 40); c.fill(); c.strokeStyle = '#4a3a30'; c.lineWidth = 2; c.stroke();
    if (th > 6) for (let q = th - 4; q > 1; q -= 4) { clamPath(c, 1, q); c.strokeStyle = 'rgba(150,110,75,0.5)'; c.lineWidth = 1.1; c.stroke(); }
    clamPath(c, 1, 0); const g = c.createRadialGradient(-14, -18, 3, 4, 2, 58); g.addColorStop(0, '#fff6df'); g.addColorStop(0.5, k === 3 ? '#cbbfa8' : '#e8c78e'); g.addColorStop(1, k === 3 ? '#857a6b' : '#94683d');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#4a3a30'; c.lineWidth = 2; c.stroke();
    c.save(); clamPath(c, 1, 0); c.clip();
    for (let i = 1; i < 8; i++) { const s = 0.2 + i * 0.105; c.save(); c.translate(-6 * (1 - s), -30 * (1 - s)); clamPath(c, s, 0); c.strokeStyle = i % 2 ? 'rgba(110,65,35,0.5)' : 'rgba(255,248,225,0.45)'; c.lineWidth = i % 2 ? 2 : 1.6; c.stroke(); c.restore(); }
    c.restore();
    if (k === 3) { crackLine(c, [[14, -28], [18, -14], [9, -4], [18, 8], [12, 20], [16, 30]], 2.6); crackLine(c, [[9, -4], [-6, 2], [-10, 12]], 2); }
  }
  function snail(c, L, k) {
    /* 螺：一圈比一圈小，往右上收尖；殼口的唇＝殼厚 */
    const Wh = [[0, 0, 36, 31], [21, -14, 27, 23], [37, -25, 19.5, 16.5], [49, -33.5, 13.5, 11.5], [58.5, -40, 9, 7.5], [65, -44.5, 5.5, 4.5]];
    for (let i = Wh.length - 1; i >= 0; i--) {
      const [x, y, rx, ry] = Wh[i]; const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5, 1, x, y, rx * 1.05);
      g.addColorStop(0, '#f7ecff'); g.addColorStop(0.5, k === 3 ? '#b3a6b5' : '#c39add'); g.addColorStop(1, k === 3 ? '#6b6070' : '#6b4390');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, -0.6, 0, TAU); c.fill(); c.strokeStyle = '#3c2a4a'; c.lineWidth = 1.9; c.stroke();
      if (rx > 8) [0.35, 0.68].forEach(f => { c.strokeStyle = 'rgba(70,40,95,0.38)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x + rx * 0.1, y - ry * 0.05, rx * 0.96, ry * f, -0.6 + PI / 2.6, -PI / 2, PI / 2); c.stroke(); });
    }
    const th = L.th * 0.72;
    c.beginPath(); c.ellipse(-12, 8, 15 + th, 13 + th, -0.5, 0, TAU); c.fillStyle = rimFill(c, -10, 30); c.fill(); c.strokeStyle = '#4a3340'; c.lineWidth = 1.9; c.stroke();
    if (th > 6) { c.beginPath(); c.ellipse(-12, 8, 15 + th / 2, 13 + th / 2, -0.5, 0, TAU); c.strokeStyle = 'rgba(150,110,75,0.5)'; c.lineWidth = 1.1; c.stroke(); }
    const g = c.createRadialGradient(-8, 4, 1, -12, 8, 16); g.addColorStop(0, '#5a2d3d'); g.addColorStop(1, '#a4606c'); c.fillStyle = g; c.beginPath(); c.ellipse(-12, 8, 15, 13, -0.5, 0, TAU); c.fill(); c.strokeStyle = '#4a2430'; c.lineWidth = 1.4; c.stroke();
    if (k === 3) { crackLine(c, [[8, -30], [13, -20], [8, -11], [17, -3], [14, 9]], 2.4); crackLine(c, [[34, -38], [36, -27], [30, -19]], 2.2); }
  }
  /* 畫在自己的小畫布上（缺口用挖空），再貼到海底 */
  function stamp(c, fn, L, k, x, y, rot, base) {
    const s = mk(260, 260), g = s.getContext('2d'), z = L.sc; g.translate(130, 130); g.scale(z, z); e_pen(g); fn(g, L, k);
    c.save(); c.translate(x, y - base * z); c.fillStyle = 'rgba(20,16,12,0.34)'; c.beginPath(); c.ellipse(4, base * z, 62 * z, 9, 0, 0, TAU); c.fill();
    c.rotate(rot); c.drawImage(s, -130, -130); c.restore();
  }

  /* ---------------- 每個年代一張底圖（不透明，畫一次就快取） ---------------- */
  const BG = [];
  const bed = x => 462 + 7 * Math.sin(x * 0.014 + 0.6) + 3 * Math.sin(x * 0.041);
  function bg(k) {
    if (BG[k]) return BG[k];
    const L = LOOK[k], s = mk(X1 - X0, Y1 - Y0), c = s.getContext('2d'), r = kRand(77); c.translate(-X0, -Y0);
    let g = c.createLinearGradient(0, Y0, 0, SEA); g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]); c.fillStyle = g; c.fillRect(X0, Y0, 600, SEA - Y0 + 4);
    [[250, 52, 30], [280, 46, 38], [318, 54, 28], [500, 74, 26], [530, 68, 34], [566, 76, 24]].forEach(b => kBlob(c, k > 1 ? '#b9ab98' : '#ffffff', b[0], b[1], b[2], 0.2));
    if (L.smog) { g = c.createLinearGradient(0, Y0, 0, SEA); g.addColorStop(0, `rgba(92,78,66,${L.smog * 1.1})`); g.addColorStop(1, `rgba(150,112,72,${L.smog * 0.5})`); c.fillStyle = g; c.fillRect(X0, Y0, 600, SEA - Y0); }
    /* 海 */
    g = c.createLinearGradient(0, SEA, 0, 480); g.addColorStop(0, '#2f94ac'); g.addColorStop(0.35, '#1c6a86'); g.addColorStop(1, '#0f3a50'); c.fillStyle = g; c.fillRect(X0, SEA, 600, 390);
    for (let i = 0; i < 6; i++) { const x = 150 + i * 78; g = c.createLinearGradient(0, SEA, 0, 430); g.addColorStop(0, 'rgba(190,240,240,0.15)'); g.addColorStop(1, 'rgba(190,240,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, SEA); c.lineTo(x + 26 + (i % 3) * 8, SEA); c.lineTo(x - 30, 430); c.lineTo(x - 84, 430); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(12,48,64,0.75)'; c.beginPath(); c.moveTo(X0, 480); c.lineTo(X0, 392); c.bezierCurveTo(90, 360, 150, 430, 220, 420); c.bezierCurveTo(300, 400, 330, 440, 420, 428); c.bezierCurveTo(500, 410, 560, 386, X1, 402); c.lineTo(X1, 480); c.closePath(); c.fill();
    shore(c, k);
    /* 沙地 */
    g = c.createLinearGradient(0, 452, 0, Y1); g.addColorStop(0, '#b99a6c'); g.addColorStop(0.35, '#8c7150'); g.addColorStop(1, '#4d3f31'); c.fillStyle = g;
    c.beginPath(); c.moveTo(X0, Y1); for (let x = X0; x <= X1; x += 8) c.lineTo(x, bed(x)); c.lineTo(X1, Y1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,232,190,0.5)'; c.lineWidth = 2; c.beginPath(); for (let x = X0; x <= X1; x += 8) x === X0 ? c.moveTo(x, bed(x)) : c.lineTo(x, bed(x)); c.stroke();
    for (let i = 0; i < 26; i++) { const x = 24 + r() * 570, y = 480 + r() * 38; c.strokeStyle = 'rgba(60,44,30,0.3)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 4, x + 28, y); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(255,238,205,0.5)' : 'rgba(50,38,28,0.45)'; c.beginPath(); c.arc(20 + r() * 590, 474 + r() * 46, 0.8 + r() * 1.6, 0, TAU); c.fill(); }
    /* 珊瑚的石座、珊瑚、貝類 */
    const rock = (x, y, w, h) => { const q = c.createRadialGradient(x - w * 0.3, y - h * 0.5, 2, x, y, w); q.addColorStop(0, '#9c9384'); q.addColorStop(1, '#40403c'); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(25,24,22,0.7)'; c.lineWidth = 1.8; c.stroke(); };
    coral(c, 5956, 156, 462, 26, 10, 0.72, L, k === 3 ? '#b98f62' : '#ffa94d'); rock(156, 470, 26, 13);
    coral(c, 1189, 88, 476, 50, 16, 0.6, L, k === 3 ? '#b77f88' : k === 2 ? '#f0808f' : '#ff7f95'); rock(88, 484, 44, 18);
    if (k === 3) { e_pen(c); [[108, 508, 134, 502], [26, 510, 44, 516], [150, 490, 162, 498]].forEach(p => { c.strokeStyle = '#4b2f35'; c.lineWidth = 8; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); c.strokeStyle = '#c9a0a4'; c.lineWidth = 4.6; c.stroke(); }); }
    stamp(c, openScallop, L, k, 238, 512, -0.03, 44);
    stamp(c, clam, L, k, 392, 516, 0.05, 30 + L.th * 0.9);
    stamp(c, snail, L, k, 524, 514, 0.02, 31);
    return (BG[k] = s);
  }

  /* ---------------- 小圖貼圖 ---------------- */
  const SP = {};
  function atomSpr(el, r) {
    const key = el + r; if (SP[key]) return SP[key];
    const s = mk(r * 4 + 8, r * 4 + 8), c = s.getContext('2d'); c.scale(2, 2); const m = r + 2; e_ball(c, m, m, r - 0.5, COL[el]);
    return (SP[key] = s);
  }
  function atom(c, el, x, y, r) {
    c.drawImage(atomSpr(el, r), x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4);
    if (r >= 12) T(c, el === 'P' ? 'H⁺' : el, x + (el === 'P' ? 1 : 0), y + 8, INK, 22, 'center');
  }
  function co2(c, x, y, a, s) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s || 1, s || 1);
    c.fillStyle = 'rgba(10,30,30,0.5)'; e_rr(c, -16.5, -8, 33, 16, 8); c.fill();
    atom(c, 'O', -9.5, 0, 6); atom(c, 'O', 9.5, 0, 6); atom(c, 'C', 0, 0, 6.5); c.restore();
  }
  function tri(c, x, y, a, s) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s || 1, s || 1); c.fillStyle = 'rgba(8,38,52,0.7)'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const q = i * TAU / 3 - PI / 2; c.beginPath(); c.arc(Math.cos(q) * 4.6, Math.sin(q) * 4.6, 3.3, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); c.restore();
  }
  function hDot(c, x, y, s) {
    kBlob(c, HY, x, y, 13 * s, 0.45); c.fillStyle = HY; c.beginPath(); c.arc(x, y, 5 * s, 0, TAU); c.fill(); c.strokeStyle = '#7a5f10'; c.lineWidth = 1.2; c.stroke();
  }

  /* ---------------- 會動的小東西：固定的位置表，數量看年代，多的淡出 ---------------- */
  function slots(seed, n, gap, ok, x0, y0, x1, y1) {
    const r = kRand(seed), a = []; let g = gap, miss = 0;
    while (a.length < n) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (ok(x, y) && a.every(p => Math.hypot(p.x - x, p.y - y) > g)) a.push({ x, y, p: r() * 6, a: 0 }); else if (++miss > 400) { miss = 0; g *= 0.93; } }
    return a;
  }
  const AIR = slots(31, 28, 46, (x, y) => !(x < 308 && y < 80), 218, 36, 594, 118);
  const nAir = S => Math.round(S.ppm / 20), nH = S => Math.round(14 * ratio(S));
  const okSea = (x, y) => !(x > 212 && y < 212) && !(x > 160 && y > 368) && (Math.hypot(x - LX, y - LY) > LR + 24) && (x > 170 || y < 262) && (x > 128 || y > 206);
  const IONS = slots(57, 54, 31, okSea, 58, 170, 306, 392);
  const ION_H = IONS.slice(0, 24), ION_C = IONS.slice(24);
  let drops = [], puffs = [], feeds = [], tFeed = 0, tDrop = 0, tPuff = 0;

  /* ---------------- 放大窗：10 顆原子的位置表（相對放大窗中心） ---------------- */
  const LOOP = 19, ST = [0, 3.4, 7.2, 10.8, 15];
  const CAP = [['CO₂ 溶進海水', 'CO₂ enters the sea'], ['和水結合成碳酸', 'It joins water: H₂CO₃'], ['碳酸放出 H⁺', 'H⁺ breaks free'], ['H⁺ 抓住碳酸根', 'H⁺ grabs carbonate'], ['碳酸根少了一個', 'One carbonate fewer']];
  const stepOf = u => { let i = 0; for (let j = 0; j < 5; j++) if (u >= ST[j]) i = j; return i; };
  function atoms(u) {
    const P = {}, bob = Math.sin(u * 1.7) * 2.2, bob2 = Math.cos(u * 1.5) * 2.2;
    /* CO₂：從上面游進來；H₂O：在左下等 */
    const inn = seg(u, 0, 2.4), m = seg(u, 3.9, 5.7), hop = seg(u, 4.7, 6.1);
    const cx = lerp(-34, -46, m), cy = lerp(lerp(-168, -54, inn), -6, m) + bob;
    const wob = 0.16 * Math.sin(u * 2.1) * (1 - m);
    P.C1 = [cx, cy];
    P.Oa = [cx + lerp(-32 * Math.cos(wob), -26, m), cy + lerp(-32 * Math.sin(wob), -15, m)];
    P.Ob = [cx + lerp(32 * Math.cos(wob), 26, m), cy + lerp(32 * Math.sin(wob), -15, m)];
    const wx = lerp(-58, cx, m), wy = lerp(38 + bob2, cy + 30, m);
    P.Ow = [wx, wy];
    /* H2：先接在水的 O 上，再換到 CO₂ 的一個 O 上 */
    const h2a = [wx + lerp(-23, -26, m), wy + lerp(15, 8, m)], h2b = [P.Oa[0] - 13, P.Oa[1] - 23];
    P.H2 = [lerp(h2a[0], h2b[0], hop) - 22 * Math.sin(PI * hop), lerp(h2a[1], h2b[1], hop)];
    /* 碳酸根：右邊 */
    const qx = 52, qy = 20 + bob2;
    P.C2 = [qx, qy]; P.Oc = [qx, qy - 30]; P.Od = [qx - 26, qy + 15]; P.Oe = [qx + 26, qy + 15];
    /* H1：水的 O → 放出來變 H⁺ → 沿下緣游到碳酸根 */
    const on = [wx + 23, wy + 15], out = seg(u, 7.8, 9.4), go = seg(u, 11.4, 13.4);
    const fr = [-14 + Math.sin(u * 2) * 3 * out, 80 + Math.cos(u * 2.4) * 2 * out], to = [P.Oe[0] + 4, P.Oe[1] + 28];
    let hx = lerp(on[0], fr[0], out), hy = lerp(on[1], fr[1], out);
    hx = lerp(hx, to[0], go); hy = lerp(hy, to[1], go) + 14 * Math.sin(PI * go);
    P.H1 = [hx, hy];
    return { P, m, hop, out, go, bond: clamp((m - 0.75) / 0.25, 0, 1) };
  }
  function bond(c, a, b, al, dbl) {
    if (al <= 0.01) return; const old = c.globalAlpha; c.globalAlpha = old * al; e_pen(c);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * 4, ny = (b[0] - a[0]) / L * 4;
    c.strokeStyle = '#dfe9e6';
    if (dbl) { c.lineWidth = 3.6; [1, -1].forEach(s => { c.beginPath(); c.moveTo(a[0] + nx * s, a[1] + ny * s); c.lineTo(b[0] + nx * s, b[1] + ny * s); c.stroke(); }); }
    else { c.lineWidth = 6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.globalAlpha = old;
  }
  let lensBg = null;
  function lensBack() {
    if (lensBg) return lensBg; const s = mk(300, 300), c = s.getContext('2d'); c.translate(150, 150);
    c.fillStyle = 'rgba(4,20,28,0.42)'; c.beginPath(); c.arc(4, 7, LR + 9, 0, TAU); c.fill();
    const g = c.createRadialGradient(-40, -50, 10, 0, 0, LR); g.addColorStop(0, '#19566b'); g.addColorStop(0.7, '#0e3547'); g.addColorStop(1, '#082331'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, LR, 0, TAU); c.fill();
    return (lensBg = s);
  }
  function label(c, s, x, y, col, al) {
    if (al <= 0.02) return; const old = c.globalAlpha; c.globalAlpha = old * al;
    c.font = font(22); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,28,38,0.95)'; c.lineWidth = 5; c.strokeText(s, x, y); T(c, s, x, y, col, 22, 'center'); c.globalAlpha = old;
  }
  function lens(c, u) {
    /* 從海裡一個小點拉出來 */
    const sx = 292, sy = 176;
    c.fillStyle = 'rgba(255,244,214,0.13)'; c.beginPath(); c.moveTo(sx + 2, sy - 11); c.lineTo(LX - 66, LY - 108); c.lineTo(LX - 126, LY + 8); c.lineTo(sx - 4, sy + 11); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,244,214,0.75)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(sx + 2, sy - 11); c.lineTo(LX - 66, LY - 108); c.moveTo(sx - 4, sy + 11); c.lineTo(LX - 126, LY + 8); c.stroke();
    c.fillStyle = 'rgba(8,38,52,0.6)'; c.strokeStyle = '#fff4d6'; c.lineWidth = 2.4; c.beginPath(); c.arc(sx, sy, 11, 0, TAU); c.fill(); c.stroke();
    c.drawImage(lensBack(), LX - 150, LY - 150);
    const A = atoms(u), P = A.P, st = stepOf(u);
    c.save(); c.beginPath(); c.arc(LX, LY, LR - 2, 0, TAU); c.clip(); c.translate(LX, LY);
    c.globalAlpha = Math.min(clamp(u / 0.6, 0, 1), clamp((LOOP - u) / 0.7, 0, 1));
    /* 碳酸根的白色光圈＝造殼原料；被 H⁺ 抓住就暗掉 */
    const lost = seg(u, 13.3, 14.3), base = c.globalAlpha;
    if (lost < 1) { c.globalAlpha = base * (1 - lost); kBlob(c, '#ffffff', P.C2[0], P.C2[1], 72, 0.34); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.2; c.setLineDash([5, 6]); c.beginPath(); c.arc(P.C2[0], P.C2[1] + 3, 52, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = base; }
    /* 鍵：雙鍵只留 CO₂ 的兩條，成碳酸後剩一條（C＝Ob） */
    bond(c, P.C1, P.Oa, 1 - A.m, true); bond(c, P.C1, P.Oa, A.m, false); bond(c, P.C1, P.Ob, 1, true);
    bond(c, P.C1, P.Ow, A.bond, false);
    bond(c, P.Ow, P.H2, 1 - clamp(A.hop / 0.25, 0, 1), false); bond(c, P.Oa, P.H2, clamp((A.hop - 0.75) / 0.25, 0, 1), false);
    bond(c, P.Ow, P.H1, 1 - clamp(A.out / 0.3, 0, 1), false); bond(c, P.Oe, P.H1, clamp((A.go - 0.85) / 0.15, 0, 1), false);
    bond(c, P.C2, P.Oc, 1, true); bond(c, P.C2, P.Od, 1, false); bond(c, P.C2, P.Oe, 1, false);
    [['O', 'Oa'], ['O', 'Ob'], ['O', 'Ow'], ['O', 'Oc'], ['O', 'Od'], ['O', 'Oe'], ['C', 'C1'], ['C', 'C2']].forEach(q => atom(c, q[0], P[q[1]][0], P[q[1]][1], 16));
    atom(c, 'H', P.H2[0], P.H2[1], 13);
    const ion = clamp(A.out / 0.35, 0, 1) * (1 - lost), h = P.H1;
    if (ion < 1) atom(c, 'H', h[0], h[1], 13);
    if (ion > 0) { c.globalAlpha = base * ion; kBlob(c, HY, h[0], h[1], 38 + 4 * Math.sin(u * 5), 0.55); atom(c, 'P', h[0], h[1], 18); c.globalAlpha = base; }
    /* 名字 */
    label(c, 'CO₂', P.C1[0], P.C1[1] - 28, WHITE, 1 - seg(u, 3.6, 4.4));
    label(c, 'H₂O', -58, 90, WHITE, 1 - seg(u, 3.6, 4.4));
    label(c, 'H₂CO₃', -30, -76, WHITE, seg(u, 5.8, 6.6) * (1 - seg(u, 7.8, 8.4)));
    label(c, 'HCO₃⁻', -30, -76, WHITE, seg(u, 8.4, 9.2));
    label(c, 'CO₃²⁻', 58, -40, '#ffffff', 1 - seg(u, 13.6, 14.1));
    label(c, 'HCO₃⁻', 58, -40, WHITE, seg(u, 14.1, 14.7));
    c.restore(); c.globalAlpha = 1;
    /* 鏡框：五段＝五步 */
    c.strokeStyle = '#2b2a24'; c.lineWidth = 11; c.beginPath(); c.arc(LX, LY, LR + 3, 0, TAU); c.stroke();
    c.lineCap = 'butt';
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5 + 0.03, b = a + TAU / 5 - 0.06, e = i === 4 ? LOOP : ST[i + 1], f = clamp((u - ST[i]) / (e - ST[i]), 0, 1); c.lineWidth = 6; c.strokeStyle = '#8d8468'; c.beginPath(); c.arc(LX, LY, LR + 3, a, b); c.stroke(); if (f > 0) { c.strokeStyle = '#ffeec0'; c.beginPath(); c.arc(LX, LY, LR + 3, a, a + (b - a) * f); c.stroke(); } }
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(LX, LY, LR - 9, PI * 1.08, PI * 1.3); c.stroke();
    /* 字幕 */
    plate(c, tr(CAP[st][0], CAP[st][1]), LX, LY + LR + 10, st === 4 ? '#ffffff' : st >= 2 ? HY : WHITE, 24, 'rgba(8,30,28,0.96)', '#ffeec0');
  }

  /* ---------------- 右側面板 ---------------- */
  const V = { pH: null, co3: 0, r: 1 };
  function panel(c, S, k, u, dt, fresh) {
    const x = 628, y = 16, w = 316, h = 508, L = x + 16, R = x + w - 16, bw = R - L, q = 1 - Math.exp(-dt * 6), ap = k >= 2 ? '≈ ' : '';
    if (V.pH === null) { V.pH = S.pH; V.co3 = S.co3; V.r = ratio(S); }
    V.pH += (S.pH - V.pH) * q; V.co3 += (S.co3 - V.co3) * q; V.r += (ratio(S) - V.r) * q;
    wwSide(c, x, y, w, h);
    c.globalAlpha = fresh;
    T(c, tr(S.zh, S.en), L, 54, HY, 30);
    T(c, S.ppm + ' ppm', R, 95, WHITE, 28, 'right'); if (ap) T(c, '≈', R - tw(c, S.ppm + ' ppm', 28) - 8, 95, WHITE, 28, 'right');
    T(c, ap + S.pH.toFixed(2), R, 134, HY, 32, 'right');
    c.globalAlpha = 1;
    T(c, tr('大氣 CO₂', 'CO₂ in air'), L, 93, DIM); T(c, tr('海水 pH', 'Sea pH'), L, 131, DIM);
    /* pH 尺 7～8.4 */
    const px = v => L + 6 + (bw - 12) * (v - 7) / 1.4, by = 162;
    let g = c.createLinearGradient(L, 0, R, 0); g.addColorStop(0, '#d8d86a'); g.addColorStop(0.45, '#4fc98a'); g.addColorStop(1, '#3f9fe0'); c.fillStyle = g; e_rr(c, L, by, bw, 15, 7); c.fill();
    c.strokeStyle = WHITE; c.lineWidth = 3; c.beginPath(); c.moveTo(px(7), by - 4); c.lineTo(px(7), by + 19); c.stroke();
    if (px(8.18) - px(V.pH) > 4) { c.strokeStyle = HY; c.lineWidth = 5; c.lineCap = 'butt'; c.beginPath(); c.moveTo(px(8.18), by + 7.5); c.lineTo(px(V.pH), by + 7.5); c.stroke(); }
    const mark = (v, solid) => { const X = px(v); c.beginPath(); c.moveTo(X, by + 3); c.lineTo(X - 9, by - 13); c.lineTo(X + 9, by - 13); c.closePath(); if (solid) { c.fillStyle = HY; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; } else { c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2; } c.stroke(); };
    mark(8.18, false); mark(V.pH, true);
    T(c, tr('7 中性', '7 neutral'), L, 204, WHITE); T(c, tr('大於 7：弱鹼性', '>7: basic'), R, 204, '#8fd6ff', 22, 'right');
    wwSep(c, L, R, 218);
    /* H⁺ 倍數 */
    hDot(c, L + 8, 239, 1.25); T(c, tr('H⁺ 是工業革命前的', 'H⁺ vs before industry'), L + 23, 247, WHITE);
    const u1 = 68; c.fillStyle = 'rgba(246,243,234,0.32)'; e_rr(c, L, 262, u1, 10, 4); c.fill(); c.fillStyle = HY; e_rr(c, L, 276, u1 * V.r, 14, 4); c.fill();
    c.globalAlpha = fresh; T(c, ap + ratio(S).toFixed(2) + tr(' 倍', '×'), R, 291, HY, 32, 'right'); c.globalAlpha = 1;
    wwSep(c, L, R, 306);
    /* 碳酸根 */
    const pulse = stepOf(u) === 4 ? 0.5 + 0.5 * Math.sin((u - ST[4]) * 5) : 0;
    tri(c, L + 8, 327, 0, 1.15); T(c, tr('碳酸根（造殼原料）', 'Carbonate for shells'), L + 23, 335, WHITE);
    c.fillStyle = 'rgba(246,243,234,0.1)'; e_rr(c, L, 347, bw, 20, 6); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1.6; c.setLineDash([5, 5]); e_rr(c, L, 347, bw, 20, 6); c.stroke(); c.setLineDash([]);
    if (pulse) { c.strokeStyle = `rgba(255,255,255,${0.7 * pulse})`; c.lineWidth = 5; e_rr(c, L - 2, 345, bw * V.co3 / 30 + 4, 24, 8); c.stroke(); }
    g = c.createLinearGradient(0, 347, 0, 367); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9d3cf'); c.fillStyle = g; e_rr(c, L, 347, bw * V.co3 / 30, 20, 6); c.fill();
    wwSep(c, L, R, 383);
    T(c, tr('貝殼、珊瑚', 'Shells and coral'), L, 412, DIM);
    c.globalAlpha = fresh;
    T(c, [tr('殼厚、珊瑚茂密', 'Thick and lush'), tr('殼稍微變薄', 'Slightly thinner'), tr('殼變薄、珊瑚變少', 'Thinner, less coral'), tr('殼又薄又容易破', 'Thin, easily broken')][k], L, 446, ['#8fe08a', '#d6e07a', '#ffb45e', '#ff8a80'][k], 28);
    c.globalAlpha = 1;
    wwSep(c, L, R, 460);
    T(c, tr('示意：分子的數量', 'Not to scale:'), L, 486, DIM); T(c, tr('和大小不按比例', 'molecule size, number'), L, 512, DIM);
  }

  /* ---------------- 主畫面 ---------------- */
  const F = { k: -1, p: 1, snap: null };
  const st = { u: 0 };
  function scene(c) {                                     /* 底圖：上一個畫面 → 這個年代，淡入淡出 */
    if (F.p < 1) { c.drawImage(F.snap, 0, 0); c.globalAlpha = ease(F.p); c.drawImage(bg(F.k), 0, 0); c.globalAlpha = 1; }
    else c.drawImage(bg(F.k), 0, 0);
  }
  function draw(c, t, dt) {
    const k = OA.k, S = OA.S[k];
    if (F.k !== k) {
      if (F.k >= 0) { const s = mk(X1 - X0, Y1 - Y0); scene(s.getContext('2d')); F.snap = s; F.p = 0; }
      F.k = k;
    }
    F.p = Math.min(1, F.p + dt / 0.9);
    st.u += dt; if (st.u >= LOOP) st.u = 0;                 /* 只從頭重播，不倒帶 */
    const fade = 1 - Math.exp(-dt * 4);

    c.save(); e_rr(c, X0, Y0, X1 - X0, Y1 - Y0, 12); c.clip();
    c.save(); c.translate(X0, Y0); scene(c); c.restore();
    /* 煙 */
    tPuff += dt; const src = STACK[k].concat(k ? [{ x: 133, y: 126, s: 0.45 }] : []);
    if (src.length && tPuff > 0.42 / Math.sqrt(k)) { tPuff = 0; const q = src[Math.floor(Math.random() * src.length)]; puffs.push({ x: q.x, y: q.y - 4, s: q.s || 1, a: 0, l: 3.4 }); }
    puffs = puffs.filter(p => { p.a += dt; const q = p.a / p.l; kBlob(c, k === 3 ? '#4d4540' : '#8d8a86', p.x + 26 * q * p.s + 3 * Math.sin(p.a * 2), p.y - 44 * q * p.s, (9 + 20 * q) * p.s, 0.75 * (1 - q)); return q < 1; });
    /* 大氣的 CO₂ */
    const na = nAir(S);
    AIR.forEach((m, i) => { m.a += ((i < na ? 1 : 0) - m.a) * fade; if (m.a < 0.02) return; c.globalAlpha = m.a; co2(c, m.x + 7 * Math.sin(t * 0.55 + m.p), m.y + 5 * Math.cos(t * 0.7 + m.p * 2), 0.5 * Math.sin(t * 0.4 + m.p)); });
    c.globalAlpha = 1;
    /* 海面 */
    e_pen(c); [[0, 'rgba(225,250,250,0.85)', 2.6], [7, 'rgba(190,235,240,0.35)', 2]].forEach((l, i) => { c.strokeStyle = l[1]; c.lineWidth = l[2]; c.beginPath(); for (let x = 184; x <= X1; x += 8) { const y = SEA + l[0] + 2.6 * Math.sin(x * 0.045 + t * (1.5 - i * 0.4)) + 1.2 * Math.sin(x * 0.11 - t); x === 184 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
    /* 海水裡的 H⁺（黃）與碳酸根（白） */
    const nh = nH(S);
    ION_C.forEach((m, i) => { m.a += ((i < S.co3 ? 1 : 0) - m.a) * fade; if (m.a > 0.02) { c.globalAlpha = m.a; tri(c, m.x + 5 * Math.sin(t * 0.6 + m.p), m.y + 4 * Math.cos(t * 0.5 + m.p), t * 0.25 + m.p); } });
    ION_H.forEach((m, i) => { m.a += ((i < nh ? 1 : 0) - m.a) * fade; if (m.a > 0.02) { c.globalAlpha = m.a; hDot(c, m.x + 6 * Math.sin(t * 0.8 + m.p), m.y + 4 * Math.cos(t * 0.7 + m.p), 1); } });
    c.globalAlpha = 1;
    /* CO₂ 溶進海水：越多年代越常掉 */
    tDrop += dt * S.ppm / 280; if (tDrop > 1.5) { tDrop = 0; drops.push({ x: 226 + Math.random() * 70, y: SEA - 22, p: Math.random() * 6 }); }
    drops = drops.filter(d => { d.y += 24 * dt; const a = Math.min(clamp((d.y - SEA + 22) / 10, 0, 1), clamp((176 - d.y) / 10, 0, 1)); c.globalAlpha = a; co2(c, lerp(d.x, 292, seg(d.y, SEA - 4, 172)) + 3 * Math.sin(d.y * 0.08 + d.p), d.y, 0.5 * Math.sin(d.p + d.y * 0.05)); c.globalAlpha = 1; return d.y < 176; });
    /* 碳酸根沉到貝殼上當原料：碳酸根越少，補得越慢 */
    tFeed += dt * S.co3 / 30; if (tFeed > 1.3) { tFeed = 0; feeds.push({ x: 190 + Math.random() * 96, y: 356, p: Math.random() * 6 }); }
    feeds = feeds.filter(d => { d.y += 26 * dt; c.globalAlpha = Math.min(clamp((d.y - 356) / 14, 0, 1), clamp((462 - d.y) / 18, 0, 1)); tri(c, lerp(d.x, 238, seg(d.y, 370, 462) * 0.6) + 3 * Math.sin(d.y * 0.07 + d.p), d.y, d.p + d.y * 0.02); c.globalAlpha = 1; return d.y < 462; });
    if (k) plate(c, tr('燃燒化石燃料', 'Fossil fuels'), 205, 41, WHITE, 22);
    lens(c, st.u);
    c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; e_rr(c, X0, Y0, X1 - X0, Y1 - Y0, 12); c.stroke();
    panel(c, S, k, st.u, dt, F.p < 1 ? ease(F.p) : 1);
  }
  reg.draw = draw;
  window.OA_ACID_1226 = { state: st, LOOP, STEPS: ST };     /* 檢查截圖用 */
})();
