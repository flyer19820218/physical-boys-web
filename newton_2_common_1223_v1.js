/* ==================================================================
   newton_2_common_1223_v1.js ｜ newton_2 牛頓第二運動定律 共用畫法（window.N2，只有本課用）
   依賴：work_5_kit_1103_v1.js（W5）→ 本檔 → newton_2_<key>_1223_v1.js
   全部是純函式：給一樣的參數就畫一樣的東西，不累積狀態、不開 RAF。圖片沒載入完就先不畫，不報錯。

   N2.C 顏色語意：F 施力橘　net 合力黃　f 摩擦力粉　v 速度紅　a 加速度綠　m 質量藍
   文字  N2.L(zh,en)　N2.T(c,a,字,x,y,色,級,對齊)　N2.P(…) 圓角底板　N2.cap(c,a,字,色,y) 底部結論　N2.frac 分數
   時間  N2.fin(u,t0,d) 淡入　N2.seg(u,a,b) 0..1
   力    N2.force(c,x,y,len,色,字,o) 粗箭頭，尾端在 (x,y)，len 正＝向右；N2.vel 速度箭頭（細、紅）
   人物  N2.march(c,pose,x,gy,o)　N2.push(c,faceX,gy,o) 伸手推（walk＝走了幾 px，兩腿會邁步）　N2.pull(c,ropeX,gy,o) 拉繩
   手    N2.hand(c,pose,錨點名,x,y,sc)（assets/hands/hands_1128_v1 側視）
   器材  N2.ground　N2.shop 購物車　N2.trolley 平板車＋貨箱　N2.wheel 輪子　N2.scale 磅秤　N2.cabin 太空站艙內　N2.axes 座標軸　N2.brace 大括號
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const N2 = root.N2 = {};
  const TAU = Math.PI * 2, COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease;

  const C = N2.C = { F: '#ffa24d', net: '#ffe066', f: '#f79ac0', v: '#ff7a6b', a: '#4cd964', m: '#7cc0ff', key: '#ffe066', white: COL.white, dim: '#b9cbc4', ink: '#27324a' };

  N2.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  N2.fin = (u, t0, d) => ease((u - t0) / (d || 0.6));
  N2.seg = (u, a, b) => clamp01((u - a) / (b - a));
  N2.A = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  N2.T = (c, a, str, x, y, col, size, align) => N2.A(c, a, () => W5.label(c, str, x, y, col || C.white, size || 24, align));
  N2.P = (c, a, str, x, y, col, size, align) => N2.A(c, a, () => W5.pill(c, str, x, y, col || C.white, size || 24, align));
  N2.cap = (c, a, str, col, y) => N2.P(c, a, str, 480, y || 505, col || C.key, 26);
  N2.line = function (c, pts, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
  };
  /* 分數：中心 (x,y)，回傳寬 */
  N2.frac = function (c, a, top, bot, x, y, colT, colB, size) {
    size = size || 28; const w = Math.max(W5.tw(c, top, size), W5.tw(c, bot, size)) + 14;
    N2.T(c, a, top, x, y - size * 0.72, colT, size); N2.T(c, a, bot, x, y + size * 0.78, colB, size);
    N2.A(c, a, () => N2.line(c, [[x - w / 2, y], [x + w / 2, y]], C.white, 3));
    return w;
  };

  /* ── 力與速度 ── */
  /* 粗箭頭：尾端 (x,y)、長 len（可負）、色；str 標在箭頭上方（o.ly 位移，o.lx 標籤中心 x），o.a 透明度 */
  N2.force = function (c, x, y, len, col, str, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, th = o.th || 13;
    N2.A(c, a, () => {
      if (Math.abs(len) > 4) {
        const d = len < 0 ? -1 : 1, L = Math.abs(len), hd = Math.min(26, L * 0.6), hh = th * 1.15;
        c.save(); c.translate(x, y); c.scale(d, 1);
        c.beginPath(); c.moveTo(0, -th / 2); c.lineTo(L - hd, -th / 2); c.lineTo(L - hd, -hh); c.lineTo(L, 0); c.lineTo(L - hd, hh); c.lineTo(L - hd, th / 2); c.lineTo(0, th / 2); c.closePath();
        c.lineJoin = 'round'; c.strokeStyle = 'rgba(9,22,17,0.85)'; c.lineWidth = 5; c.stroke(); c.fillStyle = col; c.fill(); c.restore();
      }
      if (str) W5.label(c, str, o.lx == null ? x + len / 2 : o.lx, y + (o.ly == null ? -32 : o.ly), col, o.size || 24, o.align);
    });
  };
  N2.vel = function (c, x, y, len, a) { if (Math.abs(len) > 6) N2.A(c, a == null ? 1 : a, () => W5.arrow(c, x, y, x + len, y, C.v, 6, 17)); };

  /* ── 地面：o.tick 刻度間距 px、o.off 捲動量 ── */
  N2.ground = function (c, gy, o) {
    o = o || {}; const x0 = o.x0 || 0, x1 = o.x1 == null ? 960 : o.x1, h = o.h || 26;
    const g = c.createLinearGradient(0, gy, 0, gy + h); g.addColorStop(0, '#3b6a5a'); g.addColorStop(1, 'rgba(33,66,55,0)');
    c.fillStyle = g; c.fillRect(x0, gy, x1 - x0, h);
    c.fillStyle = '#a9cbbd'; c.fillRect(x0, gy, x1 - x0, 2.5);
    if (o.tick) {
      c.save(); c.beginPath(); c.rect(x0, gy, x1 - x0, h); c.clip(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2;
      const f = (((o.off || 0) % o.tick) + o.tick) % o.tick;
      for (let x = x0 - f; x <= x1; x += o.tick) { c.beginPath(); c.moveTo(x, gy + 3); c.lineTo(x, gy + 13); c.stroke(); }
      c.restore();
    }
  };

  /* ── 圖片 ── */
  const IMG = {};
  function img(src) { let im = IMG[src]; if (!im) { im = IMG[src] = new Image(); im.src = src; } return im.complete && im.naturalWidth ? im : null; }
  N2.img = img;
  const MD = 'assets/characters/march/';
  const PO = N2.POSE = {
    touch_ready: { src: MD + 'touch_ready.png', h: 472, sole: 469, cx: 70, hand: [199, 176] },
    normal: { src: MD + 'normal.png', h: 316, sole: 315, cx: 103 },
    tug: { src: 'assets/characters/tug/tug_march_left.png', h: 572, sole: 562, cx: 160, hand: [350, 285] }
  };
  Object.keys(PO).forEach(k => img(PO[k].src));
  function shadow(c, x, gy, w) { c.fillStyle = 'rgba(5,16,12,0.45)'; c.beginPath(); c.ellipse(x, gy + 2, w, 6, 0, 0, TAU); c.fill(); }

  /* 站著的 March：x 身體中線、gy 地面、o { sc, flip, shadow } */
  N2.march = function (c, pose, x, gy, o) {
    o = o || {}; const p = PO[pose], im = img(p.src), sc = o.sc || 0.5;
    if (o.shadow !== false) shadow(c, x, gy, p.h * sc * 0.16);
    if (!im) return;
    c.save(); c.translate(x, gy); c.scale(o.flip ? -sc : sc, sc); c.imageSmoothingQuality = 'high';
    c.drawImage(im, -p.cx, -p.sole); c.restore();
  };
  /* 伸手推的 March，手掌貼在 faceX；o { sc, walk 走過的 px（null＝站定）, th 直接指定兩腿張開角度, shadow } → 手的畫布座標
     touch_ready 圖沿褲襠切成左腿、右腿、上半身三塊，兩腿繞髖部前後擺 */
  N2.push = function (c, faceX, gy, o) {
    o = o || {}; const p = PO.touch_ready, sc = o.sc || 0.52, im = img(p.src), x = faceX - (p.hand[0] - p.cx) * sc;
    if (o.shadow !== false) shadow(c, x, gy, 60 * sc + 6);
    const amp = 0.24, LEG = 168;
    const th = o.th != null ? o.th : o.walk == null ? 0 : Math.sin(o.walk / (2 * LEG * Math.sin(0.24) * sc) * Math.PI) * amp;
    const drop = LEG * (1 - Math.cos(th));
    if (im) {
      c.save(); c.translate(x, gy); c.scale(sc, sc); c.translate(-p.cx, -p.sole + drop); c.imageSmoothingQuality = 'high';
      if (Math.abs(th) < 0.004) c.drawImage(im, 0, 0);
      else {
        const leg = (px, ang, poly) => {
          c.save(); c.translate(px, 300); c.rotate(ang); c.translate(-px, -300);
          c.beginPath(); poly.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.clip();
          c.drawImage(im, 0, 0); c.restore();
        };
        leg(88, -th, [[65, 290], [107, 290], [107, 330], [112, 415], [145, 440], [145, 472], [81, 472], [79, 452], [70, 444], [67, 420], [65, 330]]);
        leg(42, th, [[10, 290], [64, 290], [64, 330], [61, 420], [68, 440], [80, 452], [81, 472], [5, 472]]);
        c.beginPath(); c.rect(0, 0, 208, 303); c.rect(107, 302, 40, 28); c.clip(); c.drawImage(im, 0, 0);
      }
      c.restore();
    }
    return { x, hx: faceX, hy: gy - (p.sole - p.hand[1] - drop) * sc };
  };
  /* 拉繩的 March：繩子出手處在 ropeX（圖右緣）；flip＝往右拉（繩在左） */
  N2.pull = function (c, ropeX, gy, o) {
    o = o || {}; const p = PO.tug, sc = o.sc || 0.4, d = o.flip ? -1 : 1, x = ropeX - d * (p.hand[0] - p.cx) * sc;
    N2.march(c, 'tug', x, gy, { sc, flip: o.flip });
    return { x, hy: gy - (p.sole - p.hand[1]) * sc };
  };
  N2.rope = function (c, x0, y0, x1, y1) {
    N2.line(c, [[x0, y0], [x1, y1]], '#4a3017', 7); N2.line(c, [[x0, y0], [x1, y1]], '#c9a06a', 4.5);
    N2.line(c, [[x0, y0], [x1, y1]], 'rgba(90,58,26,0.7)', 4.5, [2, 9]);
  };

  /* 手部姿勢庫（側視，手指朝右）：錨點對到 (x,y) */
  const HA = { push: [461.5, 389.3] };
  img('assets/hands/hands_1128_v1/push_side.png');
  N2.hand = function (c, pose, x, y, sc) {
    const im = img('assets/hands/hands_1128_v1/' + pose + '_side.png'), h = HA[pose]; if (!im) return;
    c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(im, x - h[0] * sc, y - h[1] * sc, 800 * sc, 800 * sc); c.restore();
  };

  /* ── 輪子：中心、半徑、走過的 px ── */
  N2.wheel = function (c, x, y, r, dist) {
    c.save(); c.translate(x, y); c.rotate((dist || 0) / r);
    c.fillStyle = '#1c252d'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = '#d5dee4'; c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.fill();
    c.strokeStyle = '#51606c'; c.lineWidth = r * 0.2;
    for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r * 0.58, 0); c.lineTo(r * 0.58, 0); c.stroke(); }
    c.fillStyle = '#fb923c'; c.beginPath(); c.arc(r * 0.36, 0, r * 0.17, 0, TAU); c.fill();
    c.restore();
  };

  /* ── 購物車（側視）：hx 把手 x、gy 地面、hh 把手高、dist 走過 px；車身往右約 190 px ── */
  N2.shop = function (c, hx, gy, hh, dist) {
    const y = v => gy - v;
    shadow(c, hx + 105, gy, 92);
    /* 商品 */
    [[62, 0, 34, 46, '#e8a13c'], [96, 0, 30, 66, '#5b9bd5'], [126, 0, 30, 42, '#e0665a']].forEach(b => {
      const by = y(72), x = hx + b[0];
      c.fillStyle = b[4]; W5.rr(c, x, by - b[3] - 26, b[2], b[3] + 26, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 4, by - b[3] - 20, b[2] - 8, 9);
    });
    c.fillStyle = '#6cc07a'; c.beginPath(); c.arc(hx + 168, y(116), 17, 0, TAU); c.fill();
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    /* 車籃 */
    const p = [[hx + 26, y(130)], [hx + 196, y(116)], [hx + 180, y(62)], [hx + 46, y(62)]];
    c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath();
    c.fillStyle = 'rgba(200,220,230,0.16)'; c.fill();
    c.strokeStyle = 'rgba(214,226,233,0.75)'; c.lineWidth = 2;
    for (let i = 1; i < 9; i++) { const t = i / 9; c.beginPath(); c.moveTo(p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t); c.lineTo(p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1]); c.stroke(); }
    for (let i = 1; i < 4; i++) { const t = i / 4; c.beginPath(); c.moveTo(p[0][0] + (p[3][0] - p[0][0]) * t, p[0][1] + (p[3][1] - p[0][1]) * t); c.lineTo(p[1][0] + (p[2][0] - p[1][0]) * t, p[1][1] + (p[2][1] - p[1][1]) * t); c.stroke(); }
    c.strokeStyle = '#e3ebef'; c.lineWidth = 5; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.stroke();
    /* 車架與把手 */
    c.strokeStyle = '#9fb1bd'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(p[3][0], p[3][1]); c.lineTo(hx + 34, y(30)); c.lineTo(hx + 180, y(24)); c.stroke();
    c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(hx + 6, y(hh)); c.stroke();
    c.strokeStyle = '#d8473b'; c.lineWidth = 12; c.beginPath(); c.moveTo(hx + 6, y(hh + 7)); c.lineTo(hx + 6, y(hh - 7)); c.stroke();
    c.restore();
    N2.wheel(c, hx + 44, gy - 13, 13, dist); N2.wheel(c, hx + 174, gy - 13, 13, dist);
  };

  /* ── 平板車＋貨箱：cx 中心、gy 地面、w 寬、h 箱高、str 質量字 ── */
  N2.trolley = function (c, cx, gy, w, h, dist, str, o) {
    o = o || {}; const x = cx - w / 2, R = o.R || 17, by = gy - R * 1.5;
    shadow(c, cx, gy, w * 0.52);
    const g = c.createLinearGradient(0, by - 12 - h, 0, by - 12); g.addColorStop(0, '#d9a566'); g.addColorStop(1, '#98672f');
    c.fillStyle = g; W5.rr(c, x + 8, by - 12 - h, w - 16, h, 5); c.fill();
    c.strokeStyle = '#6d4519'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(90,55,20,0.6)'; c.lineWidth = 2.5;
    [0.2, 0.8].forEach(t => { c.beginPath(); c.moveTo(x + 8, by - 12 - h * t); c.lineTo(x + w - 8, by - 12 - h * t); c.stroke(); });
    c.fillStyle = '#41525f'; W5.rr(c, x, by - 12, w, 14, 5); c.fill(); c.strokeStyle = '#90a5b3'; c.lineWidth = 1.5; c.stroke();
    N2.wheel(c, x + w * 0.2, gy - R, R, dist); N2.wheel(c, x + w * 0.8, gy - R, R, dist);
    if (str) W5.label(c, str, cx, by - 12 - h / 2, C.white, o.size || 26);
    return { top: by - 12 - h, mid: by - 12 - h / 2, x0: x + 8, x1: x + w - 8 };
  };

  /* ── 磅秤：cx、by 底、w；str 讀數。回傳秤面 y ── */
  N2.scale = function (c, cx, by, w, str, col) {
    const h = 58;
    c.fillStyle = 'rgba(5,16,12,0.45)'; c.beginPath(); c.ellipse(cx, by + 2, w * 0.5, 6, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, by - h, 0, by); g.addColorStop(0, '#6d8596'); g.addColorStop(1, '#384a58');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - w * 0.38, by - h + 10); c.lineTo(cx + w * 0.38, by - h + 10); c.lineTo(cx + w * 0.46, by); c.lineTo(cx - w * 0.46, by); c.closePath(); c.fill();
    c.fillStyle = '#dfe8ed'; W5.rr(c, cx - w / 2, by - h, w, 11, 5); c.fill();
    c.fillStyle = '#0b1a15'; W5.rr(c, cx - w * 0.33, by - h + 15, w * 0.66, 37, 6); c.fill();
    W5.label(c, str, cx, by - h + 34, col || C.key, 26);
    return by - h;
  };

  /* ── 太空站艙內：矩形 x,y,w,h；圓窗外看得到地球，窗心 (wx,wy)、半徑 wr ── */
  N2.cabin = function (c, x, y, w, h, wx, wy, wr) {
    c.save(); W5.rr(c, x, y, w, h, 14); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#263a46'); g.addColorStop(0.5, '#1c2d37'); g.addColorStop(1, '#2b404c');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(190,214,226,0.16)'; c.lineWidth = 2;
    for (let i = x + 70; i < x + w; i += 120) { c.beginPath(); c.moveTo(i, y); c.lineTo(i, y + h); c.stroke(); }
    [0.12, 0.88].forEach(t => { c.beginPath(); c.moveTo(x, y + h * t); c.lineTo(x + w, y + h * t); c.stroke(); });
    c.save(); c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.clip(); c.fillStyle = '#050b14'; c.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
    c.fillStyle = '#fff'; for (let i = 0; i < 14; i++) c.fillRect(wx - wr + W5.hash(i) * 2 * wr, wy - wr + W5.hash(i + 50) * wr, 2, 2);
    const e = c.createRadialGradient(wx - wr * 0.2, wy + wr * 1.1, wr * 0.3, wx, wy + wr * 1.5, wr * 1.45); e.addColorStop(0, '#6fc3ff'); e.addColorStop(0.9, '#2a6fc0'); e.addColorStop(1, '#9fdcff');
    c.fillStyle = e; c.beginPath(); c.arc(wx, wy + wr * 1.5, wr * 1.4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(92,180,110,0.9)'; c.beginPath(); c.ellipse(wx - wr * 0.3, wy + wr * 0.6, wr * 0.34, wr * 0.16, 0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(wx + wr * 0.42, wy + wr * 0.78, wr * 0.26, wr * 0.13, -0.3, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = '#8ea6b4'; c.lineWidth = 6; c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.stroke();
    c.restore();
  };

  /* 大括號：x0→x1，y＝開口端；dir −1 尖端朝上、＋1 朝下 */
  N2.brace = function (c, x0, x1, y, dir, col, lw, h) {
    h = (h || 14) * dir; const m = (x0 + x1) / 2, q = Math.min(10, (x1 - x0) / 4);
    c.save(); c.strokeStyle = col || C.key; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0, y + h / 2, x0 + q, y + h / 2); c.lineTo(m - q, y + h / 2);
    c.quadraticCurveTo(m, y + h / 2, m, y + h); c.quadraticCurveTo(m, y + h / 2, m + q, y + h / 2);
    c.lineTo(x1 - q, y + h / 2); c.quadraticCurveTo(x1, y + h / 2, x1, y); c.stroke(); c.restore();
  };

  /* 座標軸：o { x0,y0 原點, w,h, xt,yt 刻度, X,Y 換算, xl,yl 軸名, yf 刻度字 } */
  N2.axes = function (c, o) {
    c.strokeStyle = 'rgba(246,243,234,0.13)'; c.lineWidth = 1.5;
    o.yt.forEach(v => { if (v) { c.beginPath(); c.moveTo(o.x0, o.Y(v)); c.lineTo(o.x0 + o.w - 14, o.Y(v)); c.stroke(); } });
    o.xt.forEach(v => { if (v) { c.beginPath(); c.moveTo(o.X(v), o.y0); c.lineTo(o.X(v), o.y0 - o.h + 14); c.stroke(); } });
    W5.arrow(c, o.x0, o.y0, o.x0 + o.w, o.y0, C.white, 3, 13);
    W5.arrow(c, o.x0, o.y0, o.x0, o.y0 - o.h, C.white, 3, 13);
    o.xt.forEach(v => W5.label(c, o.xf ? o.xf(v) : String(v), o.X(v), o.y0 + 20, C.white, 22));
    o.yt.forEach(v => { if (v) W5.label(c, o.yf ? o.yf(v) : String(v), o.x0 - 10, o.Y(v), C.white, 22, 'right'); });
    if (o.xl) W5.label(c, o.xl, o.x0 + o.w + 12, o.y0, C.white, 22, 'left');
    if (o.yl) W5.label(c, o.yl, o.x0 - 34, o.y0 - o.h - 18, C.white, 22, 'left');
  };
})(window);
