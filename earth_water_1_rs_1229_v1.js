/* earth_water_1｜rsDraw：一年的雨，水庫留得住嗎？（只重畫；模型、按鈕、播放推進沿用頁面的 RS／RSS／rsTick）
   上：山區集水區 → 水庫（正面剖開，1 格＝50px 高）→ 大壩與溢洪道 → 河 → 海；壩後是下游城市
   下：12 個月雨量條；放掉水的月份、限水的月份（RSS.spillM／shortM）標在該月
   依賴 work_5_kit_1103_v1.js 與頁面的 tr()。畫布 960×460。 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, W = 960, SB = 306;                 /* SB：實景與雨量條的分界 */
  const L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  const K = () => window.W5;
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const lerp = (a, b, k) => a + (b - a) * k, cl = v => Math.max(0, Math.min(1, v));

  /* ═══ 工具 ═══ */
  const store = {};
  function cache(key, w, h, fn) {
    if (store[key]) return store[key];
    const m = store[key] = document.createElement('canvas'); m.width = w * 2; m.height = h * 2;
    const g = m.getContext('2d'); g.scale(2, 2); fn(g); return m;
  }
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(s => q.addColorStop(s[0], s[1])); return q; };
  const hg = (g, x0, x1, st) => { const q = g.createLinearGradient(x0, 0, x1, 0); st.forEach(s => q.addColorStop(s[0], s[1])); return q; };
  function smudge(g, x, y, rx, ry, rgb, a) {
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.55, `rgba(${rgb},${a * 0.5})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  }

  /* ═══ 幾何：斜投影，往後＝往右上（DX, DY） ═══ */
  const DX = 70, DY = -44, FULL = 126, BOT = 276, PU = (BOT - FULL) / 3, XR = 548;
  const xl = y => 250 + (y - 112) * 0.14;
  const face = (u, v) => [574 + 74 * u + DX * v, 112 + 180 * u + DY * v];   /* 壩的下游斜面：u 由上到下、v 由前到後 */
  const SV0 = 0.26, SV1 = 0.70;                                             /* 溢洪道的位置 */
  const RIV = g => { g.beginPath(); const a = face(1, SV0), b = face(1, SV1); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.bezierCurveTo(740, 262, 800, 268, 892, 260); g.lineTo(880, 302); g.bezierCurveTo(800, 303, 720, 304, a[0], a[1]); g.closePath(); };

  /* 山坡上的樹：遠小近大，左上受光 */
  function tree(g, x, y, s, k) {
    g.fillStyle = 'rgba(10,32,24,0.35)'; g.beginPath(); g.ellipse(x + s * 0.3, y, s * 0.55, s * 0.18, 0, 0, TAU); g.fill();
    const D = ['#1d4a34', '#24543a', '#2b5c3a'][k], B = ['#3f7d4c', '#4d8a50', '#5f9a56'][k];
    for (let i = 0; i < 3; i++) { const yy = y - s * (0.2 + i * 0.42), w = s * (0.52 - i * 0.12);
      poly(g, [[x, yy - s * 0.62], [x + w, yy], [x - w, yy]]); g.fillStyle = D; g.fill();
      poly(g, [[x, yy - s * 0.62], [x + w * 0.1, yy], [x - w, yy]]); g.fillStyle = B; g.fill(); }
  }
  const STREAM = [[112, 82], [128, 98], [118, 114], [150, 126], [186, 124], [214, 112], [252, 108], [288, 101]];
  const STREAM2 = [[206, 70], [202, 84], [218, 96], [214, 112]];
  const spath = (g, P) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const e = P[P.length - 1]; g.lineTo(e[0], e[1]); };

  /* ═══ 靜態背景：天空、遠山、集水區、空的水庫、河床、海 ═══ */
  const backImg = () => cache('back', W, SB, g => {
    g.fillStyle = vg(g, 0, 210, [[0, '#4f93b8'], [0.55, '#a5cfdb'], [1, '#e3eee2']]); g.fillRect(0, 0, W, SB);
    /* 遠山三層 */
    [[96, 40, '#86aeb9', '#a9c7c9', 1], [118, 34, '#5f8f92', '#86ada3', 2], [150, 30, '#467a68', '#6d9c78', 3]].forEach(([y, a, c0, c1, k]) => {
      const f = x => y - a * (0.5 * Math.sin(x * 0.011 * (1 + k * 0.3) + k * 2) + 0.32 * Math.sin(x * 0.031 + k * 5) + 0.14 * Math.sin(x * 0.083 + k)) + Math.max(0, x - 560) * 0.1;
      g.beginPath(); g.moveTo(0, SB); for (let x = 0; x <= W; x += 4) g.lineTo(x, f(x)); g.lineTo(W, SB); g.closePath(); g.fillStyle = vg(g, y - a, y + 80, [[0, c0], [1, c1]]); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 40; i++) { const x = hash(i + k * 70) * W, q = f(x); poly(g, [[x, q - 2], [x + 22, q + 60], [x + 5, q + 60]]); g.fillStyle = 'rgba(20,60,62,0.10)'; g.fill(); } g.restore();
    });
    /* 水庫後岸的山坡 */
    g.beginPath(); g.moveTo(230, SB); g.lineTo(230, 84); g.bezierCurveTo(330, 44, 420, 70, 500, 58); g.bezierCurveTo(570, 44, 650, 62, 770, 214); g.lineTo(770, SB); g.closePath(); g.fillStyle = vg(g, 50, 210, [[0, '#4f8556'], [1, '#2f5f41']]); g.fill();
    for (let i = 0; i < 150; i++) { const y = 66 + i / 150 * 20, x = 300 + hash(i + 11) * 345; if (x > 610 && y < 78) continue; tree(g, x, y, 8 + (y - 60) * 0.12, i % 3); }
    /* 右邊的平原 */
    g.beginPath(); g.moveTo(600, SB); g.lineTo(600, 214); g.bezierCurveTo(700, 196, 820, 202, W, 204); g.lineTo(W, SB); g.closePath(); g.fillStyle = vg(g, 196, SB, [[0, '#a3bf78'], [0.4, '#7fa65a'], [1, '#4d7a42']]); g.fill();
    for (let i = 0; i < 7; i++) { poly(g, [[660 + i * 34, 208], [690 + i * 34, 208], [684 + i * 36, 218], [650 + i * 36, 218]]); g.fillStyle = i % 2 ? 'rgba(214,206,120,0.55)' : 'rgba(110,158,78,0.6)'; g.fill(); }
    /* 海 */
    g.beginPath(); g.moveTo(W, 203); g.lineTo(884, 205); g.bezierCurveTo(930, 222, 898, 240, 890, 262); g.bezierCurveTo(880, 280, 872, 292, 866, SB); g.lineTo(W, SB); g.closePath();
    g.save(); g.strokeStyle = '#e6d6a4'; g.lineWidth = 12; g.stroke(); g.fillStyle = vg(g, 203, SB, [[0, '#7cc4dc'], [0.35, '#2f8fc0'], [1, '#15568f']]); g.fill(); g.restore();
    /* 河床：平常只有礫石 */
    RIV(g); g.save(); g.lineWidth = 7; g.strokeStyle = '#6d7f49'; g.lineJoin = 'round'; g.stroke(); g.fillStyle = vg(g, 256, 304, [[0, '#b7a985'], [1, '#8f8061']]); g.fill(); g.clip();
    for (let i = 0; i < 190; i++) { const x = 660 + hash(i) * 235, y = 258 + hash(i + 300) * 46, r = 1.4 + hash(i + 90) * 3.2; g.fillStyle = 'rgba(60,50,34,0.4)'; g.beginPath(); g.ellipse(x + 1, y + 1.3, r * 1.3, r * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = ['#d8cdb0', '#a99b7c', '#c4b697', '#8d8470'][i % 4]; g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.8, 0, 0, TAU); g.fill(); } g.restore();

    /* 空水庫：後壁、左岸、庫底（泥土色，看得到水退下去的痕跡） */
    const bl = [xl(FULL) + DX, FULL + DY], blb = [xl(BOT) + DX, BOT + DY], top = 6;
    poly(g, [[bl[0] - 2, bl[1] - top], [XR + DX, bl[1] - top], [XR + DX, blb[1]], blb]); g.fillStyle = vg(g, 78, 232, [[0, '#cbb183'], [0.5, '#a98d62'], [1, '#7f6749']]); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 15; i++) { const y = 84 + i * 10; g.strokeStyle = i % 2 ? 'rgba(255,240,205,0.28)' : 'rgba(78,56,34,0.28)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 300; x <= 620; x += 8) { const Y = y + Math.sin(x * 0.04 + i) * 1.8; x === 300 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.stroke(); }
    for (let i = 0; i < 60; i++) smudge(g, 310 + hash(i) * 310, 84 + hash(i + 60) * 150, 16, 7, i % 2 ? '84,62,40' : '232,212,168', 0.22); g.restore();
    poly(g, [[xl(FULL) - 2, FULL - top], [bl[0] - 2, bl[1] - top], blb, [xl(BOT), BOT]]); g.fillStyle = vg(g, 82, BOT, [[0, '#a88c61'], [1, '#644f38']]); g.fill();
    poly(g, [[xl(BOT), BOT], blb, [XR + DX, blb[1]], [XR, BOT]]); g.fillStyle = vg(g, 232, BOT, [[0, '#8a7252'], [1, '#a68c66']]); g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(66,48,32,0.5)'; g.lineWidth = 1.3; for (let i = 0; i < 46; i++) { const x = 280 + hash(i + 7) * 330, y = 234 + hash(i + 27) * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 4 * (hash(i) - 0.5)); g.lineTo(x + 18, y + 6); g.moveTo(x + 10, y); g.lineTo(x + 6, y + 8); g.stroke(); } g.restore();

    /* 左邊的集水區：山體亮面／暗面＋樹 */
    const edge = [[0, 74], [28, 62], [58, 66], [100, 40], [128, 56], [150, 62], [196, 50], [226, 70], [262, 78], [bl[0], bl[1] - top + 1]];
    g.beginPath(); g.moveTo(0, SB); edge.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(xl(FULL) - 1, FULL - top); g.lineTo(xl(BOT), BOT); g.lineTo(xl(BOT) + 6, SB); g.closePath();
    g.save(); g.fillStyle = vg(g, 40, SB, [[0, '#7ba069'], [0.35, '#4f8650'], [1, '#234d38']]); g.fill(); g.clip();
    [[100, 40, 170, 190, 112, 150], [196, 50, 262, 120, 204, 128], [28, 62, 70, 150, 32, 160]].forEach(q => { poly(g, [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]]); g.fillStyle = 'rgba(14,46,38,0.35)'; g.fill(); });
    [[100, 40], [196, 50]].forEach(([x, y], j) => { poly(g, [[x, y], [x + 16, y + 14], [x + 6, y + 22], [x - 3, y + 14], [x - 12, y + 24], [x - 20, y + 14]]); g.fillStyle = j ? '#a3a58c' : '#b1b097'; g.fill(); poly(g, [[x, y], [x + 16, y + 14], [x + 6, y + 22]]); g.fillStyle = '#6f7a6c'; g.fill(); });
    const near = (x, y) => [STREAM, STREAM2].some(P => P.some((p, i) => { if (!i) return false; const a = P[i - 1], n = cl(((x - a[0]) * (p[0] - a[0]) + (y - a[1]) * (p[1] - a[1])) / (Math.pow(p[0] - a[0], 2) + Math.pow(p[1] - a[1], 2))); const d = Math.hypot(x - lerp(a[0], p[0], n), (y - lerp(a[1], p[1], n))); return d < 9 || (y > lerp(a[1], p[1], n) && Math.abs(x - lerp(a[0], p[0], n)) < 8 && d < 22); }));
    const T = []; for (let i = 0; i < 620; i++) T.push([hash(i + 1) * 300 - 6, 68 + Math.pow(hash(i + 900), 0.9) * 250, i]); T.sort((a, b) => a[1] - b[1]);
    T.forEach(([x, y, i]) => { if (near(x, y)) return; if (x > xl(Math.min(BOT, y)) - 12) return; if (y < 76 + 14 * Math.abs(Math.sin(x * 0.03)) ) return; tree(g, x, y, 9 + (y - 60) * 0.055, i % 3); });
    g.restore();
    /* 溪谷 */
    g.lineCap = g.lineJoin = 'round'; [STREAM, STREAM2].forEach(P => { spath(g, P); g.strokeStyle = '#8d8a66'; g.lineWidth = 9; g.stroke(); });
    /* 水庫底下的岩層 */
    poly(g, [[xl(BOT) - 14, SB], [xl(BOT) - 3, BOT - 2], [XR + 2, BOT], [649, 292], [654, SB]]); g.fillStyle = vg(g, BOT, SB, [[0, '#7d6a50'], [1, '#463a2d']]); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 70; i++) { const x = 260 + hash(i + 3) * 430, y = 280 + hash(i + 33) * 26; g.fillStyle = i % 2 ? 'rgba(180,160,124,0.6)' : 'rgba(40,32,24,0.45)'; g.beginPath(); g.ellipse(x, y, 5 + hash(i) * 5, 2.6, 0, 0, TAU); g.fill(); } g.restore();
  });

  /* ═══ 大壩（正面剖面＋壩頂路面＋下游斜面＋溢洪道） ═══ */
  const damImg = () => cache('dam', W, SB, g => {
    const A = face(0, 0), B = face(1, 0), C = face(1, 1), D = face(0, 1);
    poly(g, [A, B, C, D]); let q = g.createLinearGradient(590, 90, 700, 270); q.addColorStop(0, '#dfe3dc'); q.addColorStop(1, '#939c96'); g.fillStyle = q; g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(70,82,80,0.28)'; g.lineWidth = 1; for (let i = 1; i < 9; i++) { const a = face(i / 9, 0), b = face(i / 9, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    for (let i = 0; i < 16; i++) { const a = face(hash(i) * 0.6, hash(i + 20)); g.fillStyle = 'rgba(66,78,72,0.14)'; g.fillRect(a[0], a[1], 4, 20 + hash(i + 5) * 50); } g.restore();
    /* 溢洪道的槽 */
    poly(g, [face(0, SV0), face(1, SV0), face(1, SV1), face(0, SV1)]); q = g.createLinearGradient(590, 90, 690, 270); q.addColorStop(0, '#a3aca8'); q.addColorStop(1, '#747f7c'); g.fillStyle = q; g.fill();
    [SV0, SV1].forEach(v => { const a = face(0, v), b = face(1, v); g.strokeStyle = '#eef0ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    /* 壩頂 */
    poly(g, [[XR, 112], A, D, [XR + DX, 112 + DY]]); g.fillStyle = '#c9cec6'; g.fill(); poly(g, [[XR + 6, 112], [XR + 19, 112], [XR + 19 + DX, 112 + DY], [XR + 6 + DX, 112 + DY]]); g.fillStyle = '#6d7674'; g.fill();
    /* 溢洪道入口（壩頂缺口） */
    const m = (x, v) => [x + DX * v, 112 + DY * v];
    poly(g, [m(XR, SV0), m(574, SV0), m(574, SV1), m(XR, SV1)]); g.fillStyle = '#59686a'; g.fill();
    /* 剖面 */
    poly(g, [[XR, 112], A, B, [B[0], 296], [XR, 296]]); g.fillStyle = hg(g, XR, 650, [[0, '#f0efe6'], [1, '#c2c5bc']]); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 230; i++) { g.fillStyle = i % 3 ? 'rgba(120,124,116,0.45)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(XR + hash(i) * 100, 112 + hash(i + 400) * 186, 0.8 + hash(i + 50) * 1.8, 0, TAU); g.fill(); } g.restore();
    g.strokeStyle = 'rgba(64,76,74,0.75)'; g.lineWidth = 2; g.lineJoin = 'round'; poly(g, [[XR, 112], A, B, [B[0], 296], [XR, 296]]); g.stroke();
  });
  /* 溢洪道入口的閘柱：蓋在水流前面 */
  function piers(c) { [SV0, (SV0 + SV1) / 2, SV1].forEach(v => { const x = 556 + DX * v, y = 112 + DY * v; c.fillStyle = '#eef0ea'; c.fillRect(x, y - 13, 5, 15); c.fillStyle = '#8b9592'; c.fillRect(x + 5, y - 13, 4, 15); });
    const a = [556 + DX * SV0, 97 + DY * SV0], b = [565 + DX * SV1, 97 + DY * SV1]; poly(c, [a, [a[0] + 9, a[1]], b, [b[0] - 9, b[1]]]); c.fillStyle = '#d5d9d0'; c.fill(); c.strokeStyle = 'rgba(64,76,74,0.6)'; c.lineWidth = 1; c.stroke(); }

  /* ═══ 城市（兩個版本：正常／缺水時草地枯黃） ═══ */
  const cityImg = dry => cache('city' + dry, W, SB, g => {
    g.beginPath(); g.ellipse(800, 244, 92, 13, 0, 0, TAU); g.fillStyle = dry ? '#bda35c' : '#6fae4e'; g.fill();
    const b = (x, w, h, base, C) => { const y = base - h, d = 8; poly(g, [[x + w, y], [x + w + d, y - 5], [x + w + d, base - 5], [x + w, base]]); g.fillStyle = C[1]; g.fill(); poly(g, [[x, y], [x + d, y - 5], [x + w + d, y - 5], [x + w, y]]); g.fillStyle = C[2]; g.fill(); g.fillStyle = vg(g, y, base, [[0, C[0]], [1, C[3]]]); g.fillRect(x, y, w, h);
      for (let r = 0; r * 10 + 14 < h; r++) for (let k = 0; k * 9 + 11 < w; k++) { g.fillStyle = hash(r * 7 + k + x) > 0.35 ? '#ffe9a8' : '#4c6f80'; g.fillRect(x + 5 + k * 9, y + 6 + r * 10, 5, 6); } };
    const c1 = ['#d9c7a8', '#8f7c62', '#efe3c9', '#b8a383'], c2 = ['#b9cdd6', '#6f8894', '#dfeaee', '#8fa9b5'], c3 = ['#d59a7c', '#8d5a45', '#efc2a8', '#b87a5e'], c4 = ['#cfd3c6', '#838a7e', '#eceee6', '#a6ac9f'];
    b(772, 24, 66, 232, c2); b(832, 26, 74, 232, c1); b(802, 25, 86, 234, c4); b(784, 22, 42, 238, c3); b(824, 20, 46, 239, c2); b(850, 24, 38, 240, c3);
    /* 水塔 */
    g.strokeStyle = '#8f9a98'; g.lineWidth = 3.5; [[-13, -9], [13, 9], [0, 0]].forEach(([p, q]) => { g.beginPath(); g.moveTo(742 + p, 246); g.lineTo(742 + q, 192); g.stroke(); }); g.lineWidth = 1.5; g.beginPath(); g.moveTo(731, 226); g.lineTo(753, 210); g.moveTo(753, 226); g.lineTo(731, 210); g.stroke();
    /* 輸水管：從壩底接到水塔 */
    g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(709, 250); g.lineTo(742, 250); g.lineTo(742, 192); g.strokeStyle = '#51605f'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#d3dad6'; g.lineWidth = 6; g.stroke();
    /* 公園水池 */
    g.fillStyle = '#d9dcd2'; g.beginPath(); g.ellipse(790, 247, 21, 6.5, 0, 0, TAU); g.fill(); g.fillStyle = dry ? '#8d7c5c' : '#4fb1dc'; g.beginPath(); g.ellipse(790, 246, 17, 4.4, 0, 0, TAU); g.fill();
    [[766, 240], [872, 246], [882, 236]].forEach(([x, y], i) => { g.fillStyle = '#6a4d33'; g.fillRect(x - 1.5, y - 6, 3, 8); K().ball(g, x, y - 11, 8, dry ? (i % 2 ? '#b39a4e' : '#a78a42') : (i % 2 ? '#5fa757' : '#4b9150')); });
  });
  const truckImg = () => cache('truck', 60, 40, g => {
    g.fillStyle = 'rgba(20,30,24,0.35)'; g.beginPath(); g.ellipse(30, 34, 27, 4, 0, 0, TAU); g.fill();
    g.fillStyle = vg(g, 8, 28, [[0, '#d6f2ff'], [0.4, '#5fb8e6'], [1, '#1f6fa6']]); K().rr(g, 3, 9, 36, 18, 9); g.fill(); g.strokeStyle = '#f6f3ea'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = '#ff8040'; K().rr(g, 41, 11, 15, 17, 4); g.fill(); g.fillStyle = '#cfeaf5'; g.fillRect(47, 14, 7, 7); g.fillStyle = '#48504e'; g.fillRect(3, 27, 53, 4);
    [12, 25, 48].forEach(x => { g.fillStyle = '#26302d'; g.beginPath(); g.arc(x, 32, 5, 0, TAU); g.fill(); g.fillStyle = '#c4ccc8'; g.beginPath(); g.arc(x, 32, 2, 0, TAU); g.fill(); });
  });

  /* ═══ 雲：亮（少雨）、暗（多雨） ═══ */
  const cloudImg = dark => cache('cloud' + dark, 460, 110, g => {
    const P = [[60, 62, 30], [104, 48, 38], [156, 54, 40], [206, 42, 42], [258, 52, 42], [310, 44, 38], [356, 58, 34], [396, 64, 24], [130, 70, 30], [232, 70, 32], [330, 70, 28], [30, 70, 18]];
    const col = dark ? ['176,190,198', '#7b8a94', '64,80,92'] : ['255,255,255', '#e2ebee', '150,178,192'];
    const path = () => { g.beginPath(); P.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }); };
    path(); g.fillStyle = col[1]; g.fill(); g.save(); g.clip();
    P.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { smudge(g, x + r * 0.15, y + r * 0.75, r * 1.1, r * 0.7, col[2], 0.5); smudge(g, x - r * 0.2, y - r * 0.35, r * 0.95, r * 0.8, col[0], 0.95); });
    g.fillStyle = vg(g, 50, 104, [[0, `rgba(${col[2]},0)`], [1, `rgba(${col[2]},0.75)`]]); g.fillRect(0, 50, 460, 60); g.restore();
  });

  /* 畫面自己的緩動值（只影響雨、溪流、溢洪、城市的過場，不碰模型） */
  const A = { at: 0, flow: 0, rain: 0, spill: 0, dry: 0, reg: '' };

  function water(c, S, t) {
    if (S <= 0.004) return;
    const y = BOT - S * PU, x0 = xl(y), x1 = xl(BOT);
    /* 水面 */
    c.save(); poly(c, [[x0, y], [x0 + DX, y + DY], [XR + DX, y + DY], [XR, y]]); c.fillStyle = vg(c, y + DY, y, [[0, '#a9dcec'], [0.5, '#5fb4dc'], [1, '#3f9bd0']]); c.fill(); c.clip(); c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const v = hash(i + 40), X = x0 + DX * v + hash(i) * (XR - x0) + Math.sin(t * 0.9 + i) * 5, w = 12 + hash(i + 8) * 26; c.strokeStyle = `rgba(240,252,255,${0.28 + 0.2 * Math.sin(t * 1.6 + i * 2)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X, y + DY * v); c.lineTo(X + w, y + DY * v); c.stroke(); }
    c.restore();
    /* 剖開的正面 */
    poly(c, [[x0, y], [XR, y], [XR, BOT], [x1, BOT]]); c.fillStyle = vg(c, FULL, BOT, [[0, 'rgba(62,158,212,0.94)'], [0.5, 'rgba(32,112,172,0.95)'], [1, 'rgba(16,70,124,0.96)']]); c.fill();
    c.save(); c.clip(); for (let i = 0; i < 7; i++) { const X = 280 + i * 40 + Math.sin(t * 0.4 + i) * 6; poly(c, [[X, y], [X + 13, y], [X - 18, BOT], [X - 44, BOT]]); c.fillStyle = vg(c, y, Math.min(BOT, y + 110) + 1, [[0, 'rgba(206,242,255,0.20)'], [1, 'rgba(206,242,255,0)']]); c.fill(); } c.restore();
    c.strokeStyle = '#e4f8ff'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0, y); c.lineTo(XR, y); c.stroke();
  }

  function streams(c, k, lvl, t) {
    const w = 1.6 + 2.9 * k; c.save(); c.lineCap = c.lineJoin = 'round';
    [STREAM2, STREAM].forEach((P, j) => { const f = j ? 1 : 0.7; spath(c, P); c.strokeStyle = '#3f9fd4'; c.lineWidth = w * f + 1.5; c.stroke(); c.strokeStyle = 'rgba(232,250,255,0.9)'; c.lineWidth = Math.max(1, w * f * 0.45); c.setLineDash([9, 8]); c.lineDashOffset = -t * 42; c.stroke(); c.setLineDash([]); });
    /* 沿左岸流進水庫，落到目前的水面 */
    const v = 0.55, yb = BOT + DY * v, ys = Math.min(yb, lvl + DY * v), y0 = 101, xa = 288, xb = xl(ys - DY * v) + DX * v + 6;
    if (ys > y0) { c.beginPath(); c.moveTo(xa, y0); c.quadraticCurveTo(xa + 8, y0 + 2, xb, ys); c.strokeStyle = '#6fc0e6'; c.lineWidth = w + 2.5; c.stroke(); c.strokeStyle = '#f2fcff'; c.lineWidth = w * 0.6; c.setLineDash([7, 6]); c.lineDashOffset = -t * 80; c.stroke(); c.setLineDash([]);
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(xb + (hash(i) - 0.5) * 16, ys - Math.abs(Math.sin(t * 5 + i * 2)) * 4, 1.6 + k * 0.6, 0, TAU); c.fill(); } }
    c.restore();
  }

  function spillFlow(c, a, t) {
    if (a < 0.01) return;
    c.save(); c.globalAlpha *= a;
    /* 壩頂缺口 → 斜面 */
    const m = (x, v) => [x + DX * v, 112 + DY * v];
    poly(c, [m(XR, SV0), m(574, SV0), m(574, SV1), m(XR, SV1)]); c.fillStyle = '#7cc8ea'; c.fill();
    c.save(); poly(c, [face(0, SV0 + 0.02), face(1, SV0 + 0.02), face(1, SV1 - 0.02), face(0, SV1 - 0.02)]); c.fillStyle = vg(c, 80, 285, [[0, '#8fd4f0'], [0.6, '#cdeefa'], [1, '#ffffff']]); c.fill(); c.clip();
    c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const v = lerp(SV0, SV1, hash(i + 2)), u = (hash(i + 60) + t * 0.95) % 1.15 - 0.1, p = face(u, v), q = face(u + 0.13, v); c.strokeStyle = i % 3 ? 'rgba(255,255,255,0.95)' : 'rgba(52,146,198,0.65)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } c.restore();
    /* 河水往海流 */
    c.save(); RIV(c); c.fillStyle = vg(c, 256, 304, [[0, '#6cc0e4'], [1, '#257fb8']]); c.fill(); c.clip();
    for (let i = 0; i < 30; i++) { const X = 664 + (hash(i) * 250 + t * 75) % 250, y = 260 + hash(i + 30) * 42; c.strokeStyle = 'rgba(236,251,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + 9, y - 2.5, X + 19, y); c.stroke(); } c.restore();
    for (let i = 0; i < 16; i++) { const v = lerp(SV0, SV1, hash(i + 5)), p = face(1, v), s = (t * 1.7 + hash(i + 70)) % 1; c.fillStyle = `rgba(255,255,255,${0.85 * (1 - s)})`; c.beginPath(); c.arc(p[0] + s * 22, p[1] - Math.sin(s * Math.PI) * 13, 3 + 4 * s, 0, TAU); c.fill(); }
    c.restore();
  }

  function city(c, supply, t) {
    c.drawImage(cityImg(0), 0, 0, W, SB);
    if (A.dry > 0.01) { c.save(); c.globalAlpha *= A.dry; c.drawImage(cityImg(1), 0, 0, W, SB); c.restore(); }
    /* 管中的水 */
    c.save(); c.lineCap = 'butt'; c.strokeStyle = '#2f9bd6'; c.lineWidth = 1.2 + 3 * supply; c.setLineDash([9, 5]); c.lineDashOffset = -t * (14 + 26 * supply); c.beginPath(); c.moveTo(712, 250); c.lineTo(742, 250); c.lineTo(742, 196); c.stroke(); c.restore();
    /* 水塔：透明看得到水位（＝這個月供得上的比例） */
    const x = 720, y = 158, w = 44, h = 36, lv = y + h - (h - 5) * supply;
    c.save(); K().rr(c, x, y, w, h, 8); c.fillStyle = '#e8ece5'; c.fill(); c.clip(); c.fillStyle = vg(c, y, y + h, [[0, '#63c0ec'], [1, '#1f74b4']]); c.fillRect(x, lv, w, h); c.fillStyle = 'rgba(240,252,255,0.9)'; c.fillRect(x, lv, w, 2);
    c.fillStyle = hg(c, x, x + w, [[0, 'rgba(255,255,255,0.4)'], [0.35, 'rgba(255,255,255,0)'], [1, 'rgba(16,40,50,0.35)']]); c.fillRect(x, y, w, h); c.restore();
    K().rr(c, x, y, w, h, 8); c.strokeStyle = '#7d8a88'; c.lineWidth = 2; c.stroke(); poly(c, [[x - 3, y + 2], [742, y - 10], [x + w + 3, y + 2]]); c.fillStyle = '#b8533f'; c.fill();
    /* 噴水池 */
    const on = cl(1 - A.dry * 1.4);
    if (on > 0.02) { c.save(); c.globalAlpha *= on; c.strokeStyle = '#eafaff'; c.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 5.4, hh = 19 + Math.sin(t * 7 + i) * 1.5; c.beginPath(); c.moveTo(790, 246); c.quadraticCurveTo(790 + dx * 0.5, 246 - hh * 1.7, 790 + dx, 246); c.stroke(); } c.restore(); }
    if (A.dry > 0.01) { c.save(); c.globalAlpha *= A.dry; c.drawImage(truckImg(), 816, 219, 60, 40); c.restore(); }
  }

  function clouds(c, k, t) {
    const d = cl((k - 0.35) / 1.3), sc = 0.8 + 0.24 * d, x = 8 + Math.sin(t * 0.18) * 8;
    if (d > 0) { c.fillStyle = `rgba(44,66,80,${0.34 * d})`; c.fillRect(0, 0, W, SB); }
    c.save(); c.translate(x, -20); c.scale(sc, sc * 0.92); c.globalAlpha = 0.94; c.drawImage(cloudImg(0), 0, 0, 460, 110); c.globalAlpha = 0.97 * d; c.drawImage(cloudImg(1), 0, 0, 460, 110); c.restore();
  }
  function rain(c, k, t) {
    const n = Math.round(k * 90); if (n < 1) return; c.save(); c.lineCap = 'round'; c.lineWidth = 2;
    for (let i = 0; i < n; i++) { const u = (t * 1.25 + hash(i + 9)) % 1, x = 24 + hash(i * 3 + 1) * 380 - u * 16, y1 = 118 + hash(i + 200) * 120, y = 56 + u * (y1 - 56); c.strokeStyle = `rgba(214,240,255,${0.85 * Math.min(1, 4 * (1 - u))})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 14); c.stroke(); }
    c.restore();
  }

  /* ═══ 12 個月雨量條 ═══ */
  const CX = 152, CW = 66, BY = 426, PP = 40;
  function chart(c, mi, live) {
    const { label } = K(); c.fillStyle = '#0d201a'; c.fillRect(0, SB, W, 460 - SB); c.fillStyle = 'rgba(246,243,234,0.55)'; c.fillRect(0, SB, W, 2);
    for (let i = 0; i < 12; i++) { const x = CX + i * CW; c.fillStyle = rsWet(i) ? 'rgba(77,210,255,0.13)' : 'rgba(255,224,102,0.05)'; c.fillRect(x, SB + 2, CW, 152); }
    if (live) { c.fillStyle = 'rgba(255,224,102,0.20)'; c.fillRect(CX + mi * CW, SB + 2, CW, 152); }
    for (let i = 0; i < 12; i++) {
      const r = rsRain(RSS.reg, i), h = r * PP, x = CX + i * CW + 5, w = CW - 10, cur = live && i === mi, wet = rsWet(i);
      c.fillStyle = hg(c, x, x + w, wet ? [[0, '#6fcbf5'], [0.45, '#3a9bd6'], [1, '#1f6ba6']] : [[0, '#c5e2ea'], [0.45, '#8fbccb'], [1, '#5d8c9e']]); c.fillRect(x, BY - h, w, h);
      c.fillStyle = 'rgba(255,255,255,0.65)'; c.fillRect(x, BY - h, w, 2.5);
      if (cur) { c.strokeStyle = '#ffe066'; c.lineWidth = 3; c.strokeRect(x - 1.5, BY - h - 1.5, w + 3, h + 3); }
    }
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(CX - 6, BY); c.lineTo(W - 10, BY); c.stroke();
    c.save(); c.setLineDash([8, 6]); c.strokeStyle = '#ffe066'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(CX - 8, BY - PP); c.lineTo(W - 10, BY - PP); c.stroke(); c.restore();
    for (let i = 0; i < 12; i++) { const x = CX + (i + 0.5) * CW, cur = live && i === mi;
      label(c, String(i + 1), x, 444, cur ? '#ffe066' : '#f6f3ea', cur ? 28 : 22);
      if (RSS.spillM[i] && RSS.spill > 0.005) label(c, L('放掉', 'Spill'), x, 408, '#f6f3ea', 22);
      if (RSS.shortM[i] && RSS.short > 0.005) label(c, L('限水', 'Short'), x, 368, '#ff8040', 22); }
    label(c, L('每月雨量', 'Rain'), CX - 14, 334, '#8fdcff', 24, 'right');
    label(c, L('用掉 1 格', 'Use: 1 unit'), CX - 14, BY - PP, '#ffe066', 23, 'right');
    label(c, L('月份', 'Month'), CX - 14, 444, '#f6f3ea', 22, 'right');
    label(c, L('枯水期', 'Dry season'), CX + 2 * CW, 330, '#d6e6ea', 22); label(c, L('枯水期', 'Dry'), CX + 11 * CW, 330, '#d6e6ea', 22);
    label(c, L('豐水期', 'Wet season'), CX + 7 * CW, 324, '#8fdcff', 22);
  }

  /* ═══ 主畫面 ═══ */
  window.rsDraw = function (c, t, dt) {
    rsTick(dt);                                             /* 播放推進：與原本同一個函式、同一個節奏 */
    if (!window.W5) return;
    const { label, pill } = K(), mi = Math.min(11, Math.floor(RSS.m)), r = rsRain(RSS.reg, mi);
    const idle = RSS.m === 0 && !RSS.play, paused = !RSS.play && !RSS.done && !idle, live = !idle && !RSS.done;
    const spilling = live && RSS.S >= RS.C - 1e-6 && r > RS.D, dry = RSS.S <= 1e-6 && r < RS.D, supply = dry ? r / RS.D : 1;
    /* 暫停時整個畫面停住 */
    if (idle || A.reg !== RSS.reg) { A.flow = r; A.rain = A.spill = 0; A.dry = dry ? 1 : 0; A.reg = RSS.reg; }
    const e = paused ? 0 : 1 - Math.exp(-dt * 8); A.at += paused ? 0 : dt;
    A.flow += (r - A.flow) * e; A.rain += ((live ? r : 0) - A.rain) * e; A.spill += ((spilling ? 1 : 0) - A.spill) * e; A.dry += ((dry ? 1 : 0) - A.dry) * e;
    const at = A.at, lvl = BOT - RSS.S * PU;

    c.save();
    c.save(); c.beginPath(); c.rect(0, 0, W, SB); c.clip();
    c.drawImage(backImg(), 0, 0, W, SB);
    for (let i = 0; i < 9; i++) { const y = 214 + i * 10, x = 922 - i * 3 + Math.sin(at * 1.1 + i * 1.7) * 6; c.strokeStyle = 'rgba(232,250,255,0.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 3, x + 18, y); c.stroke(); }
    water(c, RSS.S, at); streams(c, A.flow, lvl, at);
    c.drawImage(damImg(), 0, 0, W, SB); spillFlow(c, A.spill, at); piers(c);
    city(c, lerp(1, supply, A.dry), at);
    clouds(c, A.flow, at); rain(c, A.rain, at);
    /* 水位刻度：1、2、3 格 */
    c.save(); c.setLineDash([8, 6]); [1, 2, 3].forEach(u => { const y = BOT - u * PU; c.strokeStyle = u === 3 ? '#ffe066' : 'rgba(246,243,234,0.6)'; c.lineWidth = u === 3 ? 2.6 : 1.8; c.beginPath(); c.moveTo(xl(y), y); c.lineTo(XR, y); c.stroke(); }); c.restore();
    [1, 2, 3].forEach(u => label(c, String(u), XR + 15, BOT - u * PU + (u === 3 ? 4 : 0), u === 3 ? '#ffe066' : '#f6f3ea', 24));
    label(c, L('滿水位', 'Full'), 450, FULL - 20, '#ffe066', 22);
    label(c, L(`存水 ${rsF(RSS.S)} 格`, `Stored: ${rsF(RSS.S)}`), 410, 252, '#f6f3ea', 32);
    /* 月份 */
    const mm = RSS.done ? 12 : mi + 1, wet = rsWet(mm - 1);
    pill(c, idle ? L('1 月 1 日', 'Jan 1') : L(`${mm} 月・${wet ? '豐水期' : '枯水期'}`, `Month ${mm}: ${wet ? 'wet' : 'dry'}`), 520, 32, '#ffe066', 30);
    /* 累計 */
    label(c, L(`流進海裡 ${rsF(RSS.spill)} 格`, `Lost to sea: ${rsF(RSS.spill)}`), 946, 28, '#8fe3ff', 26, 'right');
    label(c, L(`不夠用 ${rsF(RSS.short)} 格`, `Shortage: ${rsF(RSS.short)}`), 946, 64, RSS.short > 0.05 ? '#ff8040' : '#f6f3ea', 26, 'right');
    pill(c, dry ? L('限水！', 'Rationing!') : L('供水正常', 'Water on'), 816, 112, dry ? '#ff8040' : '#33cc99', 26);
    label(c, L('海', 'Sea'), 928, 286, '#f6f3ea', 26);
    if (spilling) label(c, L('裝不下，放掉', 'Full: let it go'), 782, 282, '#f6f3ea', 24);
    c.restore();
    chart(c, mi, live);
    c.restore();
  };
})();
