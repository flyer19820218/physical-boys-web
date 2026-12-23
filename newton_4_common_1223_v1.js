/* ==================================================================
   newton_4_common_1223_v1.js ｜ newton_4 共用畫法（window.N4，只有本課用；文字、力箭頭、戶外、瑪爾斯、蘋果、地球搬自 newton_3_common）
   依賴：work_5_kit_1103_v1.js（W5）→ 本檔 → newton_4_<key>_1223_v1.js
   全部是純函式：給一樣的參數就畫一樣的東西，不累積狀態、不開 RAF；圖片沒載入前自動略過不畫。

   N4.C 顏色語意（整課一致）
     v 青＝速度　net 綠＝合力／向心力／加速度　w 橘＝重力、萬有引力　n 粉＝支撐力（含桶底的推力）　t 黃＝繩子拉力　fr 紫＝摩擦力
   圓周運動一律逆時鐘：角度 th 用數學角（右＝0、上＝90°），N4.pos(cx,cy,R,th)、N4.tan(th) 切線單位向量、N4.inw(th) 指向圓心單位向量（都是畫布座標）
   文字  N4.L(zh,en)　N4.T　N4.P 圓角底板　N4.cap 底部結論　N4.title 上方題目
   力    N4.force(c,x,y,dx,dy,色,{a}) 尾端圓點＝著力點；N4.vel(…) 速度箭頭（沒有圓點）；兩者全長都嚴格＝√(dx²+dy²)
   場景  N4.floor 俯視光滑桌面　N4.space 太空　N4.outdoor 戶外側視
   器材  N4.ball N4.string N4.peg 圓心釘　N4.ring 虛線軌道　N4.square 直角記號　N4.carTop 俯視車　N4.carRear 車尾視　N4.bucket 水桶　N4.moon N4.earth N4.apple
   人物  N4.stand 瑪爾斯正面　N4.tug 瑪爾斯握繩　N4.astro 瑪爾斯太空人　N4.fist 姿勢庫的拳頭（俯視）
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const N4 = root.N4 = {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease;
  N4.TAU = TAU; N4.ease = ease; N4.lerp = W5.lerp; N4.hash = W5.hash; N4.D = Math.PI / 180;

  N4.C = { v: '#4dd2ff', net: '#5fe08a', w: '#fb923c', n: '#f79ac8', t: '#ffe066', fr: '#c3a6ff', white: '#f6f3ea', cap: '#fff3c9', dim: '#c3d3cc', bad: '#ff8a7a', ink: '#12241e' };
  const C = N4.C;

  /* ── 圖片 ── */
  const SRC = {
    ready: 'assets/characters/march/touch_ready.png', normal: 'assets/characters/march/normal.png', shocked: 'assets/characters/march/shocked.png',
    water: 'assets/characters/march/touch_water.png', tug: 'assets/characters/tug/tug_march_left.png', fist: 'assets/hands/hands_1128_v1/fist_top.png'
  };
  const IMG = {};
  Object.keys(SRC).forEach(k => { const im = new Image(); im.src = SRC[k]; IMG[k] = im; });
  const ok = k => { const im = IMG[k]; return im && im.complete && im.naturalWidth > 0 ? im : null; };
  N4.img = ok;
  N4.ready = () => Promise.all(Object.keys(IMG).map(k => (IMG[k].decode ? IMG[k].decode().catch(() => 0) : 0)));

  /* ── 文字 ── */
  N4.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  N4.fin = (u, t0, d) => ease((u - t0) / (d || 0.6));
  N4.seg = (u, a, b) => clamp01((u - a) / (b - a));
  N4.A = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  N4.T = (c, a, str, x, y, col, size, align) => N4.A(c, a, () => W5.label(c, str, x, y, col || C.white, size || 22, align));
  N4.P = function (c, a, str, x, y, col, size, align) {
    size = size || 24; while (size > 22 && W5.tw(c, str, size) + 28 > 924) size--;
    const w = W5.tw(c, str, size) + 28; align = align || 'center';
    let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    x0 = Math.max(14, Math.min(946 - w, x0));
    N4.A(c, a, () => W5.pill(c, str, x0, y, col || C.white, size, 'left'));
    return { x: x0, w };
  };
  N4.cap = (c, a, str, col, y) => N4.P(c, a, str, 480, y || 507, col || C.cap, 26);
  N4.title = (c, a, str, col) => N4.P(c, a, str, 480, 38, col || C.white, 24);

  N4.line = function (c, pts, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
  };

  /* ── 力箭頭：從 (x,y) 出發，尖端正好在 (x+dx, y+dy) ── */
  N4.force = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const len = Math.hypot(dx, dy); if (len < 3) return;
    N4.A(c, o.a == null ? 1 : o.a, () => {
      const w = (o.w || 10) / 2, hd = Math.min(o.head || 25, len * 0.62), hw = hd * 0.56;
      c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx));
      const path = () => { c.beginPath(); c.moveTo(0, -w); c.lineTo(len - hd, -w); c.lineTo(len - hd, -hw); c.lineTo(len, 0); c.lineTo(len - hd, hw); c.lineTo(len - hd, w); c.lineTo(0, w); c.closePath(); };
      c.lineJoin = 'round'; path(); c.strokeStyle = 'rgba(9,24,19,0.88)'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.arc(0, 0, w + 3.5, 0, TAU); c.fillStyle = 'rgba(9,24,19,0.88)'; c.fill();
      path(); c.fillStyle = col; c.fill();
      c.beginPath(); c.arc(0, 0, w + 1.5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(2, -w + 1, Math.max(0, len - hd - 4), 2);
      c.restore();
    });
  };

  /* ── 圓周幾何（逆時鐘） ── */
  N4.pos = (cx, cy, R, th) => [cx + R * Math.cos(th), cy - R * Math.sin(th)];
  N4.tan = th => [-Math.sin(th), -Math.cos(th)];
  N4.inw = th => [-Math.cos(th), Math.sin(th)];
  /* 速度箭頭：同樣嚴格等長，沒有著力點圓點 */
  N4.vel = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const len = Math.hypot(dx, dy); if (len < 3) return;
    N4.A(c, o.a == null ? 1 : o.a, () => {
      const w = (o.w || 7) / 2, hd = Math.min(22, len * 0.6), hw = hd * 0.52;
      c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -w); c.lineTo(len - hd, -w); c.lineTo(len - hd, -hw); c.lineTo(len, 0); c.lineTo(len - hd, hw); c.lineTo(len - hd, w); c.lineTo(0, w); c.closePath();
      c.strokeStyle = 'rgba(9,24,19,0.88)'; c.lineWidth = 5; c.stroke(); c.fillStyle = col || C.v; c.fill(); c.restore();
    });
  };
  N4.ring = function (c, x, y, R, col, dash, lw) { c.save(); c.strokeStyle = col || 'rgba(246,243,234,0.45)'; c.lineWidth = lw || 2.5; c.setLineDash(dash || [9, 9]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.restore(); };
  /* 直角記號：頂點 (x,y)、兩個單位方向 */
  N4.square = function (c, x, y, a, b, s, col) { s = s || 18; N4.line(c, [[x + a[0] * s, y + a[1] * s], [x + (a[0] + b[0]) * s, y + (a[1] + b[1]) * s], [x + b[0] * s, y + b[1] * s]], col || C.white, 2.5); };
  N4.cross = function (c, x, y, r, col) { [['rgba(9,24,19,0.85)', 11], [col || C.bad, 6]].forEach(q => { N4.line(c, [[x - r, y - r], [x + r, y + r]], q[0], q[1]); N4.line(c, [[x + r, y - r], [x - r, y + r]], q[0], q[1]); }); };
  N4.panel = function (c, x, y, w, h, col) { c.save(); c.fillStyle = 'rgba(9,24,20,0.82)'; W5.rr(c, x, y, w, h, 16); c.fill(); c.strokeStyle = col || 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke(); c.restore(); };

  /* ── 場景 ── */
  N4.floor = function (c) {
    const g = c.createRadialGradient(480, 240, 60, 480, 270, 620); g.addColorStop(0, '#2d6468'); g.addColorStop(1, '#143439'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.strokeStyle = 'rgba(200,240,240,0.07)'; c.lineWidth = 2;
    for (let x = 0; x <= 960; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 540); c.stroke(); } for (let y = 30; y < 540; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(960, y); c.stroke(); }
    c.save(); c.translate(480, 270); c.rotate(-0.5); const h = c.createLinearGradient(0, -260, 0, 260); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(0.45, 'rgba(255,255,255,0.05)'); h.addColorStop(0.5, 'rgba(255,255,255,0.09)'); h.addColorStop(0.55, 'rgba(255,255,255,0.03)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(-800, -260, 1600, 520); c.restore();
  };
  N4.space = function (c, u) {
    const g = c.createLinearGradient(0, 0, 960, 540); g.addColorStop(0, '#0e1c33'); g.addColorStop(0.6, '#16294a'); g.addColorStop(1, '#1d2444'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    W5.glow(c, 720, 120, 330, '#6f6bd0', 0.13);
    for (let i = 0; i < 110; i++) { const d = N4.hash(i + 11); c.fillStyle = 'rgba(246,243,234,' + (0.22 + 0.55 * d * (0.75 + 0.25 * Math.sin((u || 0) * 2 + i))) + ')'; c.beginPath(); c.arc(960 * N4.hash(i), 540 * N4.hash(i + 200), 0.7 + 1.4 * d, 0, TAU); c.fill(); }
  };

  /* ── 器材 ── */
  N4.ball = function (c, x, y, r, col) { c.fillStyle = 'rgba(4,16,16,0.4)'; c.beginPath(); c.ellipse(x + r * 0.22, y + r * 0.3, r * 1.02, r * 1.02, 0, 0, TAU); c.fill(); W5.ball(c, x, y, r, col || '#ff7a5c'); c.strokeStyle = 'rgba(60,20,12,0.6)'; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
  N4.string = function (c, x0, y0, x1, y1) { N4.line(c, [[x0, y0], [x1, y1]], '#4a3014', 6); N4.line(c, [[x0, y0], [x1, y1]], '#e6c792', 3.4); };
  N4.peg = function (c, x, y, r) { r = r || 11; c.fillStyle = 'rgba(4,16,16,0.4)'; c.beginPath(); c.arc(x + 3, y + 4, r, 0, TAU); c.fill(); const g = c.createRadialGradient(x - 4, y - 4, 1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8fa3a8'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#33474c'; c.lineWidth = 2; c.stroke(); };
  N4.dot = function (c, x, y, col, r) { c.fillStyle = 'rgba(9,24,19,0.9)'; c.beginPath(); c.arc(x, y, (r || 7) + 3, 0, TAU); c.fill(); c.fillStyle = col || C.white; c.beginPath(); c.arc(x, y, r || 7, 0, TAU); c.fill(); };
  /* 俯視拳頭（姿勢庫 fist_top）：拳心在 (x,y)，手臂往 rot 反方向伸，袖子接到畫布外 */
  N4.fist = function (c, x, y, cm, rot) {
    const im = ok('fist'), s = cm / 26.6667; if (!im) return; c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.scale(s, s); c.drawImage(im, -470, -400); 
    const g = c.createLinearGradient(0, -90, 0, 90); g.addColorStop(0, '#3558a8'); g.addColorStop(1, '#1f3568'); c.fillStyle = g; W5.rr(c, -5200, -92, 4960, 192, 26); c.fill(); c.strokeStyle = '#14234a'; c.lineWidth = 8; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(-292, -88, 12, 184); c.restore();
  };
  /* 俯視汽車：中心 (x,y)、車頭朝 (dx,dy)、長 len */
  N4.carTop = function (c, x, y, dx, dy, len, col) {
    const k = len / 100; c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.scale(k, k);
    c.fillStyle = 'rgba(4,12,12,0.4)'; W5.rr(c, -48, -20, 102, 50, 16); c.fill();
    c.fillStyle = '#1c2428'; [[-34, -27], [20, -27], [-34, 19], [20, 19]].forEach(p => { W5.rr(c, p[0], p[1], 20, 8, 3); c.fill(); });
    const g = c.createLinearGradient(0, -24, 0, 24); g.addColorStop(0, W5.mix(col || '#e8583f', '#ffffff', 0.3)); g.addColorStop(1, col || '#e8583f'); c.fillStyle = g; W5.rr(c, -50, -24, 100, 48, 16); c.fill(); c.strokeStyle = 'rgba(40,14,10,0.7)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#1d3f52'; W5.rr(c, 6, -19, 17, 38, 6); c.fill(); W5.rr(c, -38, -18, 11, 36, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.28)'; W5.rr(c, -24, -18, 27, 36, 6); c.fill();
    c.fillStyle = '#fff2b8'; [-19, 11].forEach(q => { W5.rr(c, 44, q, 6, 9, 2.5); c.fill(); }); c.restore();
  };
  /* 車尾視：輪子底部中點在 (x,y)、rot 路面傾角（弧度，逆時鐘為正＝右側高）、寬 w */
  N4.carRear = function (c, x, y, rot, w) {
    const k = w / 160; c.save(); c.translate(x, y); c.rotate(-(rot || 0)); c.scale(k, k);
    c.fillStyle = '#171d21'; [-66, 40].forEach(q => { W5.rr(c, q, -38, 26, 38, 7); c.fill(); }); c.fillStyle = '#39464f'; c.fillRect(-46, -26, 92, 10);
    let g = c.createLinearGradient(0, -132, 0, -74); g.addColorStop(0, '#ff9a80'); g.addColorStop(1, '#d9472f'); c.fillStyle = g; c.beginPath(); c.moveTo(-72, -76); c.lineTo(-54, -124); c.quadraticCurveTo(-50, -134, -38, -134); c.lineTo(38, -134); c.quadraticCurveTo(50, -134, 54, -124); c.lineTo(72, -76); c.closePath(); c.fill(); c.strokeStyle = '#6d160f'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#1d3f52'; c.beginPath(); c.moveTo(-56, -80); c.lineTo(-44, -120); c.lineTo(44, -120); c.lineTo(56, -80); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(-34, -80); c.lineTo(-20, -120); c.lineTo(2, -120); c.lineTo(-12, -80); c.closePath(); c.fill();
    g = c.createLinearGradient(0, -80, 0, -22); g.addColorStop(0, '#f2664c'); g.addColorStop(1, '#b93624'); c.fillStyle = g; W5.rr(c, -80, -80, 160, 58, 14); c.fill(); c.strokeStyle = '#6d160f'; c.stroke();
    c.fillStyle = '#ffd1c4'; [-74, 48].forEach(q => { W5.rr(c, q, -70, 26, 16, 5); c.fill(); }); c.fillStyle = '#c4141c'; [-74, 58].forEach(q => { W5.rr(c, q, -70, 16, 16, 5); c.fill(); });
    c.fillStyle = '#f3ead3'; W5.rr(c, -26, -62, 52, 20, 4); c.fill(); c.fillStyle = '#54636c'; W5.rr(c, -76, -34, 152, 10, 5); c.fill(); c.restore();
  };
  /* 水桶：水的中心在 (x,y)，桶底朝外、桶口朝圓心；th 數學角、s 倍率、fill 是否還有水 */
  N4.bucket = function (c, x, y, th, s, fill, o) {
    o = o || {}; c.save(); c.translate(x, y); c.rotate(Math.PI / 2 - th + Math.PI); c.scale(s, s);
    /* 局部座標：+y 朝外（桶底 y=20）、-y 朝圓心（桶口 y=-34） */
    c.strokeStyle = '#8fa3ad'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-28, -32); c.quadraticCurveTo(0, -96, 28, -32); c.stroke();
    const body = () => { c.beginPath(); c.moveTo(-30, -34); c.lineTo(30, -34); c.lineTo(22, 20); c.lineTo(-22, 20); c.closePath(); };
    c.fillStyle = 'rgba(214,232,240,0.30)'; body(); c.fill();
    if (fill > 0.02) { c.save(); body(); c.clip(); const wy = 20 - 32 * fill, g = c.createLinearGradient(0, wy, 0, 20); g.addColorStop(0, '#7fd0ff'); g.addColorStop(1, '#2a7fc9'); c.fillStyle = g; c.fillRect(-32, wy, 64, 34); c.fillStyle = 'rgba(235,250,255,0.9)'; c.beginPath(); c.ellipse(0, wy, 27, 3, 0, 0, TAU); c.fill(); c.restore(); }
    const m = c.createLinearGradient(-30, 0, 30, 0); m.addColorStop(0, 'rgba(255,255,255,0.55)'); m.addColorStop(0.25, 'rgba(255,255,255,0.08)'); m.addColorStop(1, 'rgba(120,150,165,0.5)'); c.fillStyle = m; body(); c.fill();
    c.strokeStyle = '#dfe9ee'; c.lineWidth = 3; body(); c.stroke(); c.fillStyle = '#9fb2bc'; W5.rr(c, -24, 17, 48, 7, 3); c.fill(); c.fillStyle = '#eef4f6'; W5.rr(c, -33, -38, 66, 7, 3); c.fill(); c.restore();
  };
  N4.bucketHook = 62;   /* 桶把頂端離水中心的距離（× s） */
  /* 飛出去的水團：中心 (x,y)、朝 (dx,dy)，r 大小，p 0..1 散開程度 */
  N4.splash = function (c, x, y, dx, dy, r, p) {
    const a = Math.atan2(dy, dx); c.save(); c.translate(x, y); c.rotate(a);
    const g = c.createRadialGradient(-r * 0.2, -r * 0.2, 1, 0, 0, r * 1.5); g.addColorStop(0, '#dff4ff'); g.addColorStop(0.4, '#6cc4f7'); g.addColorStop(1, '#2a7fc9'); c.fillStyle = g;
    c.beginPath(); c.moveTo(r * 1.15, 0); c.bezierCurveTo(r, r * 0.9, -r * 0.6, r * 0.9, -r * (1.5 + 0.8 * p), 0); c.bezierCurveTo(-r * 0.6, -r * 0.9, r, -r * 0.9, r * 1.15, 0); c.fill();
    for (let i = 0; i < 9; i++) { const q = N4.hash(i + 4) * TAU, d = r * (0.6 + 1.7 * p * (0.4 + N4.hash(i + 30))); c.beginPath(); c.arc(-r * 0.5 + d * Math.cos(q), d * Math.sin(q) * 0.8, r * (0.1 + 0.16 * N4.hash(i)), 0, TAU); c.fill(); } c.restore();
  };
  /* 桶子的甩動（能量守恆：下面快、上面慢）。k＝最高點速度²／(g·r)。回傳 th(τ)：τ 以 √(r/g) 為單位，τ=0 在最低點 */
  N4.swing = function (k) {
    const dt = 0.002, ths = [-Math.PI / 2]; let th = -Math.PI / 2;
    const w = q => Math.sqrt(k + 2 * (1 - Math.sin(q)));
    while (th < Math.PI * 1.5 && ths.length < 20000) { const m = th + w(th) * dt / 2; th += w(m) * dt; ths.push(th); }
    const T = (ths.length - 1) * dt, at = t => { const n = Math.floor(t / T), r = (t - n * T) / dt, i = Math.min(ths.length - 2, Math.floor(r)); return n * TAU + ths[i] + (ths[i + 1] - ths[i]) * (r - i); };
    /* 水離開桶底：v²＝g r sinθ → sinθ＝(2+k)/3（k<1 才會發生） */
    let tl = null; if (k < 1) { const s = Math.asin((2 + k) / 3); tl = ths.findIndex(q => q >= s) * dt; }
    let ttop = ths.findIndex(q => q >= Math.PI / 2) * dt;
    return { T, th: at, speed: q => w(q), tl, ttop };
  };
  /* 離開後的水：回傳以圓心為原點、半徑為 1、y 向上的位置與速度 */
  N4.free = function (sw, t) { const q = sw.th(sw.tl), v = sw.speed(q), d = t - sw.tl, vx = -Math.sin(q) * v, vy = Math.cos(q) * v; return { x: Math.cos(q) + vx * d, y: Math.sin(q) + vy * d - d * d / 2, vx, vy: vy - d }; };

  N4.moon = function (c, x, y, r) {
    W5.glow(c, x, y, r * 1.7, '#fff3c9', 0.3); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, '#fffdf2'); g.addColorStop(0.6, '#d8d3c2'); g.addColorStop(1, '#8d8a80'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(120,115,100,0.45)'; [[-0.3, -0.25, 0.24], [0.35, 0.1, 0.3], [-0.15, 0.5, 0.2], [0.2, -0.55, 0.14], [-0.6, 0.2, 0.13]].forEach(q => { c.beginPath(); c.ellipse(x + q[0] * r, y + q[1] * r, q[2] * r, q[2] * r * 0.85, 0.3, 0, TAU); c.fill(); }); c.restore();
  };
  /* 瑪爾斯太空人：鞋底中點 (x,y)、身高 h、rot 弧度（順時鐘） */
  N4.astro = function (c, x, y, h, rot) {
    const s = h / 200; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    const O = '#5d6f7a', limb = (p, w) => { [[O, w + 5], ['#edf2f3', w]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); }); };
    c.fillStyle = '#b9c6cc'; W5.rr(c, -42, -118, 84, 66, 12); c.fill(); c.strokeStyle = O; c.lineWidth = 3; c.stroke();
    limb([-15, -52, -19, -30, -18, -14], 23); limb([15, -52, 19, -30, 18, -14], 23);
    c.fillStyle = '#44545d'; [-1, 1].forEach(k => { W5.rr(c, k * 19 - 17, -14, 34, 14, 6); c.fill(); });
    limb([-29, -98, -56, -88, -50, -58], 19); limb([29, -98, 56, -88, 50, -58], 19);
    c.fillStyle = '#e8583f'; [-50, 50].forEach(k => { c.beginPath(); c.ellipse(k, -53, 11, 12, 0, 0, TAU); c.fill(); });
    const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c4d0d5'); c.fillStyle = g; W5.rr(c, -34, -114, 68, 72, 20); c.fill(); c.strokeStyle = O; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#2b4c94'; W5.rr(c, -17, -90, 34, 22, 5); c.fill(); c.fillStyle = '#ffe066'; c.beginPath(); c.arc(-8, -79, 4, 0, TAU); c.fill(); c.fillStyle = '#5fe08a'; c.beginPath(); c.arc(6, -79, 4, 0, TAU); c.fill();
    c.fillStyle = '#22384a'; c.beginPath(); c.arc(0, -152, 46, 0, TAU); c.fill();
    const im = ok('normal'); if (im) { c.save(); c.beginPath(); c.arc(0, -152, 43, 0, TAU); c.clip(); c.drawImage(im, 0, 0, 207, 172, -103 * 0.5, -192, 207 * 0.5, 172 * 0.5); c.restore(); }
    c.fillStyle = 'rgba(200,235,255,0.14)'; c.beginPath(); c.arc(0, -152, 43, 0, TAU); c.fill(); c.strokeStyle = '#f4f8f9'; c.lineWidth = 6; c.beginPath(); c.arc(0, -152, 45, 0, TAU); c.stroke(); c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.arc(0, -152, 49, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 4; c.beginPath(); c.arc(0, -152, 35, 3.5, 4.3); c.stroke(); c.restore();
  };
  N4.box = function (c, x, y, w, h) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d9a767'); g.addColorStop(1, '#8a5a2b'); N4.shadow(c, x + w / 2, y + h + 1, w * 0.56); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = '#efcf9c'; c.fillRect(x - 5, y - 6, w + 10, 9); c.strokeStyle = 'rgba(60,34,10,0.6)'; c.lineWidth = 2; c.strokeRect(x, y, w, h); N4.line(c, [[x + w / 3, y + 4], [x + w / 3, y + h]], 'rgba(60,34,10,0.35)', 2); N4.line(c, [[x + w * 2 / 3, y + 4], [x + w * 2 / 3, y + h]], 'rgba(60,34,10,0.35)', 2); };
  /* 瑪爾斯站在木箱上甩水桶：mx＝瑪爾斯身體中心；圓心＝前拳。o.fill 桶裡有沒有水、o.dim 壓暗背景、o.r 桶子軌道半徑 */
  N4.RIG = { GY: 478, STAND: 74, MH: 262, R: 168 };
  N4.rigCentre = mx => [mx + 150 * 262 / 536, 478 - 74 - 6 - 272 * 262 / 536];
  N4.rig = function (c, mx, th, o) {
    o = o || {}; const G = N4.RIG; N4.outdoor(c, 420, {}); N4.box(c, mx - 92, G.GY - G.STAND, 184, G.STAND);
    const m = N4.tug(c, mx, G.GY - G.STAND - 6, G.MH), hx = m.hx, hy = m.hy;
    if (o.dim) { c.fillStyle = 'rgba(16,38,44,0.45)'; c.fillRect(-300, -300, 1600, 1100); }
    N4.ring(c, hx, hy, G.R, 'rgba(255,255,255,0.55)'); const p = N4.pos(hx, hy, G.R, th), k = N4.pos(hx, hy, G.R - N4.bucketHook * 0.86, th); N4.string(c, hx, hy, k[0], k[1]); N4.bucket(c, p[0], p[1], th, 0.86, o.fill == null ? 1 : o.fill);
    return { hx, hy, p };
  };
  /* 動手做用：畫布內拖曳（M4Lab 沒有 cfg.pointer，這裡補上）。fn(type,x,y) 回傳 false＝沒動到東西 */
  N4.pointer = function (key, api, fn) {
    const bind = () => {
      const cv = document.getElementById(key + 'LabCanvas'); if (!cv || cv._n4) return; cv._n4 = true; cv.style.touchAction = 'none';
      const fire = (type, e) => { const r = cv.getBoundingClientRect(); if (fn(type, (e.clientX - r.left) * 960 / r.width, (e.clientY - r.top) * 540 / r.height) !== false) api.request(); };
      cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } fire('down', e); });
      cv.addEventListener('pointermove', e => fire('move', e)); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => fire('up', e)));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  };

  /* ── 戶外、瑪爾斯、蘋果、地球（搬自 newton_3） ── */
  N4.room = function (c, fy, o) {
    o = o || {};
    const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#2f5a50'); g.addColorStop(1, '#4a7a6c');
    c.fillStyle = g; c.fillRect(0, 0, 960, fy);
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x < 960; x += 96) c.fillRect(x, 0, 48, fy);
    c.fillStyle = '#dccfb2'; c.fillRect(0, fy - 14, 960, 14); c.fillStyle = 'rgba(40,30,16,0.35)'; c.fillRect(0, fy - 3, 960, 3);
    const f = c.createLinearGradient(0, fy, 0, 540); f.addColorStop(0, o.floor || '#8a6844'); f.addColorStop(1, o.floor2 || '#4f3921');
    c.fillStyle = f; c.fillRect(0, fy, 960, 540 - fy);
    c.strokeStyle = 'rgba(35,22,8,0.35)'; c.lineWidth = 2;
    for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(480 + i * 62, fy); c.lineTo(480 + i * 130, 540); c.stroke(); }
    c.fillStyle = 'rgba(255,240,210,0.16)'; c.fillRect(0, fy, 960, 2.5);
  };
  N4.outdoor = function (c, gy, o) {
    o = o || {}; const sh = o.shift || 0;
    const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#1f5673'); g.addColorStop(0.7, '#4f93a3'); g.addColorStop(1, '#8dbdb0');
    c.fillStyle = g; c.fillRect(0, 0, 960, gy);
    const cloud = (x, y, s) => { c.fillStyle = 'rgba(246,243,234,0.28)'; [[0, 0, 26], [28, -10, 32], [60, 0, 26], [30, 8, 30]].forEach(q => { c.beginPath(); c.ellipse(x + q[0] * s, y + q[1] * s, q[2] * s, q[2] * s * 0.62, 0, 0, TAU); c.fill(); }); };
    cloud(120 + sh * 0.05, 120, 1); cloud(700 + sh * 0.05, 92, 1.2);
    c.fillStyle = '#3f7d77'; c.beginPath(); c.moveTo(0, gy);
    for (let x = 0; x <= 960; x += 24) c.lineTo(x, gy - 44 - 26 * Math.sin((x - sh * 0.15) / 120) - 12 * Math.sin((x - sh * 0.15) / 47));
    c.lineTo(960, gy); c.closePath(); c.fill();
    if (o.water) return;
    const f = c.createLinearGradient(0, gy, 0, 540); f.addColorStop(0, o.top || '#5e8a4a'); f.addColorStop(1, o.bot || '#2f4d2a');
    c.fillStyle = f; c.fillRect(0, gy, 960, 540 - gy); c.fillStyle = 'rgba(255,255,220,0.25)'; c.fillRect(0, gy, 960, 2.5);
  };
  N4.shadow = function (c, x, y, rx, a) { c.fillStyle = 'rgba(8,16,10,' + (a == null ? 0.38 : a) + ')'; c.beginPath(); c.ellipse(x, y, rx, Math.max(4, rx * 0.11), 0, 0, TAU); c.fill(); };

  function flipTo(c, x, y, s, flip, rot) { c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s); }
  /* 正面全身：mood＝normal 微笑／strain 吃力／worry 擔心／shock 驚嚇／happy。x＝身體中心、y＝鞋底、h＝身高 */
  N4.stand = function (c, x, y, h, mood, o) {
    o = o || {}; const s = h / 507; c.save(); flipTo(c, x, y, s, o.flip, o.rot);
    const legs = ok('ready'), nor = ok('normal');
    if (legs) {
      c.save(); c.translate(0, -470 * 1.1); c.scale(1.1, 1.1); c.translate(-64, 0);
      c.beginPath(); [[12, 292], [105, 292], [106, 335], [112, 380], [142, 420], [142, 472], [8, 472]].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip();
      c.drawImage(legs, 0, 0); c.restore();
    }
    const bust = (im, cx, y0) => c.drawImage(im, 0, y0 || 0, im.naturalWidth, im.naturalHeight - (y0 || 0), -cx, -507 + (y0 || 0), im.naturalWidth, im.naturalHeight - (y0 || 0));
    if (mood === 'shock') { const im = ok('shocked'); if (im) bust(im, 117); }
    else if (nor) {
      if (mood === 'normal' || !mood) bust(nor, 103);
      else {
        c.save(); c.beginPath(); c.rect(-140, -507 + 154, 280, 400); c.clip(); bust(nor, 103); c.restore();
        const key = mood === 'strain' ? 'tug' : 'water', im = ok(key);
        const poly = mood === 'strain' ? [[30, 15], [200, 15], [200, 150], [166, 190], [110, 190], [86, 172], [30, 165]] : [[50, -5], [205, -5], [205, 128], [152, 157], [104, 157], [84, 142], [50, 122]];
        if (im) {
          c.save(); if (mood === 'strain') c.translate(-122, -507 - 25); else c.translate(-128, -507);
          c.beginPath(); poly.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); c.drawImage(im, 0, 0); c.restore();
        }
      }
    }
    c.restore(); return { s };
  };
  /* 拉繩：x＝身體中心、y＝鞋底、h＝身高；flip＝面朝左（站在右邊）。cut＝裁掉手前方那段繩頭。回傳前拳位置（繩子從這裡接出去） */
  N4.tug = function (c, x, y, h, o) {
    o = o || {}; const s = h / 536, d = o.flip ? -1 : 1, im = ok('tug'), rot = o.lean || 0;
    if (im) { c.save(); flipTo(c, x, y, s, o.flip, -rot); c.drawImage(im, 0, 0, 326, 572, -170, -558, 326, 572); c.restore(); }
    const lx = 150 * s, ly = -272 * s, cr = Math.cos(-rot), sr = Math.sin(-rot);
    const rx = lx * cr - ly * sr * 1, ry = lx * sr + ly * cr;
    return { hx: x + d * rx, hy: y + ry, s, foot: [x + d * -88 * s, x + d * 134 * s] };
  };
  N4.apple = function (c, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r / 40, r / 40);
    c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(14, -44, 42, -36, 41, -4); c.bezierCurveTo(40, 24, 20, 42, 6, 38); c.quadraticCurveTo(0, 35, -6, 38); c.bezierCurveTo(-20, 42, -40, 24, -41, -4); c.bezierCurveTo(-42, -36, -14, -44, 0, -30); c.closePath();
    const g = c.createRadialGradient(-14, -14, 4, 0, 2, 46); g.addColorStop(0, '#ff9a86'); g.addColorStop(0.35, '#e0392f'); g.addColorStop(1, '#8c1620'); c.fillStyle = g; c.fill();
    c.strokeStyle = '#5e0f16'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-19, -14, 5, 10, 0.5, 0, TAU); c.fill();
    c.strokeStyle = '#5b3a1c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -27); c.quadraticCurveTo(1, -42, 8, -50); c.stroke();
    c.fillStyle = '#4fae57'; c.beginPath(); c.moveTo(4, -40); c.quadraticCurveTo(18, -60, 36, -48); c.quadraticCurveTo(22, -34, 4, -40); c.fill();
    c.restore();
  };
  N4.earth = function (c, x, y, r, rot) {
    W5.glow(c, x, y, r * 1.25, '#7fd0ff', 0.35);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05); g.addColorStop(0, '#74c3f0'); g.addColorStop(0.55, '#2b79b9'); g.addColorStop(1, '#123a63'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.translate(x, y); c.rotate(rot || 0); c.fillStyle = '#5fae62';
    [[-0.45, -0.5, 0.36, 0.22, 0.4], [-0.25, 0.1, 0.2, 0.36, -0.3], [0.45, -0.35, 0.4, 0.26, -0.2], [0.42, 0.25, 0.24, 0.32, 0.2], [0, 0.88, 0.5, 0.12, 0]].forEach(q => { c.beginPath(); c.ellipse(q[0] * r, q[1] * r, q[2] * r, q[3] * r, q[4], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.35)';[[-0.1, -0.15, 0.4, 0.05], [0.3, 0.05, 0.3, 0.04], [-0.4, 0.5, 0.35, 0.05]].forEach(q => { c.beginPath(); c.ellipse(q[0] * r, q[1] * r, q[2] * r, q[3] * r, 0.1, 0, TAU); c.fill(); });
    c.restore();
    c.strokeStyle = 'rgba(190,230,255,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  };
})(window);
