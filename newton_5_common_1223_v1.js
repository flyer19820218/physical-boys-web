/* ==================================================================
   newton_5_common_1223_v1.js ｜ newton_5（力矩與靜力平衡）共用畫法，只有本課用
   依賴：work_5_kit_1103_v1.js（W5）→ 本檔 → newton_5_<key>_1223_v1.js
   全部是純函式：給一樣的參數就畫一樣的東西，不累積狀態、不開 RAF；圖片沒載入前自動略過不畫。

   N5.C 顏色語意（整課一致）
     f 青＝施力與它的施力線　arm 黃＝力臂　w 橘＝重力（重物的力）　ccw 綠＝逆時針　cw 粉＝順時針　piv 紅＝支點
   角度一律用畫布座標（y 向下）：正角＝順時針，負角＝逆時針
   文字  N5.L(zh,en)　N5.T(c,a,字,x,y,色,級,對齊)　N5.P(…) 圓角底板（自動夾在畫布內）　N5.title 頂端　N5.cap 底部結論
   時間  N5.fin(u,t0,d) 從第 t0 秒起 d 秒淡入　N5.seg(u,a,b) 線性 0..1
   力    N5.force(c,x,y,dx,dy,色,{a}) 尾端圓點＝著力點，箭頭全長嚴格＝√(dx²+dy²)
   幾何  N5.foot(支點,施力點,方向) 垂足與力臂　N5.dash 虛線　N5.right 直角記號　N5.arm 力臂線　N5.dim 距離標線
   轉向  N5.turn(c,x,y,r,a0,a1,色) 弧形箭頭，從 a0 轉到 a1
   器材  N5.pivot 支點　N5.beam 木棒　N5.tri 三角支架　N5.panel 底板　N5.stepGeo／stair／ground／bigBall 圓球上階梯
   人物  N5.side 瑪爾斯側身推　N5.tug 瑪爾斯拉繩　N5.walk 瑪爾斯全身側視　N5.hand 姿勢庫的手　N5.pic 其他圖
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const N5 = root.N5 = {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease;
  N5.TAU = TAU; N5.ease = ease; N5.lerp = W5.lerp; N5.RAD = Math.PI / 180;

  N5.C = { f: '#4dd2ff', arm: '#ffe066', w: '#fb923c', ccw: '#5fe08a', cw: '#f79ac8', piv: '#ff6b5e', white: '#f6f3ea', dim: '#c3d3cc', ink: '#12241e' };
  const C = N5.C;

  /* ── 圖片 ── */
  const CH = 'assets/characters/', HD = 'assets/hands/hands_1128_v1/';
  const SRC = {
    ready: CH + 'march/touch_ready.png', tug: CH + 'tug/tug_march_left.png', walk: CH + 'march/full_right_web_1216_v1.png',
    mom: CH + 'xiaozhen/normal.png', sis: CH + 'april/normal.png',
    h_push: HD + 'push_side.png', h_press: HD + 'press_down_side.png', h_grip: HD + 'grip_side.png', h_hold: HD + 'hold_flat_side.png', h_tip: HD + 'push_fingertip_top.png'
  };
  const IMG = {};
  Object.keys(SRC).forEach(k => { const im = new Image(); im.src = SRC[k]; IMG[k] = im; });
  const ok = k => { const im = IMG[k]; return im && im.complete && im.naturalWidth > 0 ? im : null; };
  N5.img = ok;

  /* ── 文字 ── */
  N5.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  N5.fin = (u, t0, d) => ease((u - t0) / (d || 0.6));
  N5.seg = (u, a, b) => clamp01((u - a) / (b - a));
  N5.A = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  N5.T = (c, a, str, x, y, col, size, align) => N5.A(c, a, () => W5.label(c, str, x, y, col || C.white, size || 22, align));
  N5.P = function (c, a, str, x, y, col, size, align) {
    size = size || 24; while (size > 22 && W5.tw(c, str, size) + 28 > 924) size--;
    const w = W5.tw(c, str, size) + 28; align = align || 'center';
    let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    x0 = Math.max(14, Math.min(946 - w, x0));
    N5.A(c, a, () => W5.pill(c, str, x0, y, col || C.white, size, 'left'));
    return { x: x0, w };
  };
  N5.cap = (c, a, str, col) => N5.P(c, a, str, 480, 507, col || C.arm, 26);
  N5.title = (c, a, str, x) => N5.P(c, a, str, x || 480, 36, C.white, 24);

  N5.line = function (c, pts, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
  };
  N5.dash = (c, a, x0, y0, x1, y1, col) => N5.A(c, a, () => { N5.line(c, [[x0, y0], [x1, y1]], 'rgba(9,24,19,0.6)', 6, [12, 10]); N5.line(c, [[x0, y0], [x1, y1]], col || C.f, 3, [12, 10]); });

  /* ── 力箭頭：從 (x,y) 出發，尖端正好在 (x+dx, y+dy) ── */
  N5.force = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const len = Math.hypot(dx, dy); if (len < 3) return;
    N5.A(c, o.a == null ? 1 : o.a, () => {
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

  /* ── 幾何 ── */
  /* 支點 O 到「過 E、方向 (dx,dy)」這條直線的垂足；d＝力臂；s＝力矩轉向（+1 順時針、−1 逆時針、0 不轉） */
  N5.foot = function (O, E, dx, dy) {
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = (O[0] - E[0]) * ux + (O[1] - E[1]) * uy;
    const F = [E[0] + ux * t, E[1] + uy * t], m = (E[0] - O[0]) * uy - (E[1] - O[1]) * ux;
    return { x: F[0], y: F[1], t, d: Math.abs(m), s: Math.abs(m) < 0.5 ? 0 : Math.sign(m), ux, uy };
  };
  /* 直角記號：頂點 (x,y)，兩邊朝 a、b 兩個方向（弧度） */
  N5.right = function (c, a, x, y, ang1, ang2, size, col) {
    const s = size || 16, p = [Math.cos(ang1) * s, Math.sin(ang1) * s], q = [Math.cos(ang2) * s, Math.sin(ang2) * s];
    N5.A(c, a, () => N5.line(c, [[x + p[0], y + p[1]], [x + p[0] + q[0], y + p[1] + q[1]], [x + q[0], y + q[1]]], col || C.white, 3));
  };
  /* 力臂：粗黃線，k＝畫出來的比例 0..1 */
  N5.arm = function (c, a, x0, y0, x1, y1, k) {
    k = k == null ? 1 : k; const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
    N5.A(c, a, () => { N5.line(c, [[x0, y0], [x, y]], 'rgba(9,24,19,0.8)', 11); N5.line(c, [[x0, y0], [x, y]], C.arm, 6); });
  };
  /* 距離標線（兩端有短橫） */
  N5.dim = function (c, a, x0, y0, x1, y1, col) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L * 8, ny = (x1 - x0) / L * 8;
    N5.A(c, a, () => { [['rgba(9,24,19,0.7)', 6], [col || C.white, 3]].forEach(q => { N5.line(c, [[x0, y0], [x1, y1]], q[0], q[1]); N5.line(c, [[x0 - nx, y0 - ny], [x0 + nx, y0 + ny]], q[0], q[1]); N5.line(c, [[x1 - nx, y1 - ny], [x1 + nx, y1 + ny]], q[0], q[1]); }); });
  };
  /* 轉向弧形箭頭：a1>a0 順時針 */
  N5.turn = function (c, x, y, r, a0, a1, col, o) {
    o = o || {}; const lw = o.lw || 9, dir = Math.sign(a1 - a0), hd = o.head || 26; if (Math.abs(a1 - a0) * r < hd + 4) return;
    N5.A(c, o.a == null ? 1 : o.a, () => {
      const ab = a1 - dir * hd * 0.8 / r, tip = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
      const b1 = [x + (r + hd * 0.58) * Math.cos(ab), y + (r + hd * 0.58) * Math.sin(ab)], b2 = [x + (r - hd * 0.58) * Math.cos(ab), y + (r - hd * 0.58) * Math.sin(ab)];
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      const arc = () => { c.beginPath(); c.arc(x, y, r, a0, ab, dir < 0); c.stroke(); }, tri = () => { c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.closePath(); };
      c.strokeStyle = 'rgba(9,24,19,0.88)'; c.lineWidth = lw + 5; arc(); c.lineWidth = 5; tri(); c.stroke();
      c.strokeStyle = col; c.lineWidth = lw; arc(); c.fillStyle = col; tri(); c.fill(); c.restore();
    });
  };

  /* ── 場景 ── */
  /* 示意圖用的深色底（俯視、作圖） */
  N5.bg = function (c) {
    const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#234b41'); g.addColorStop(1, '#17332a'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.strokeStyle = 'rgba(255,255,255,0.045)'; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= 960; x += 48) { c.moveTo(x, 0); c.lineTo(x, 540); } for (let y = 12; y <= 540; y += 48) { c.moveTo(0, y); c.lineTo(960, y); } c.stroke();
  };
  N5.room = function (c, fy) {
    const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#2f5a50'); g.addColorStop(1, '#4a7a6c'); c.fillStyle = g; c.fillRect(0, 0, 960, fy);
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x < 960; x += 96) c.fillRect(x, 0, 48, fy);
    c.fillStyle = '#dccfb2'; c.fillRect(0, fy - 14, 960, 14); c.fillStyle = 'rgba(40,30,16,0.35)'; c.fillRect(0, fy - 3, 960, 3);
    const f = c.createLinearGradient(0, fy, 0, 540); f.addColorStop(0, '#8a6844'); f.addColorStop(1, '#4f3921'); c.fillStyle = f; c.fillRect(0, fy, 960, 540 - fy);
    c.strokeStyle = 'rgba(35,22,8,0.35)'; c.lineWidth = 2; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(480 + i * 62, fy); c.lineTo(480 + i * 130, 540); c.stroke(); }
    c.fillStyle = 'rgba(255,240,210,0.16)'; c.fillRect(0, fy, 960, 2.5);
  };
  N5.outdoor = function (c, gy) {
    const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#1f5673'); g.addColorStop(0.7, '#4f93a3'); g.addColorStop(1, '#8dbdb0'); c.fillStyle = g; c.fillRect(0, 0, 960, gy);
    c.fillStyle = '#3f7d77'; c.beginPath(); c.moveTo(0, gy); for (let x = 0; x <= 960; x += 24) c.lineTo(x, gy - 44 - 26 * Math.sin(x / 120) - 12 * Math.sin(x / 47)); c.lineTo(960, gy); c.closePath(); c.fill();
    const f = c.createLinearGradient(0, gy, 0, 540); f.addColorStop(0, '#5e8a4a'); f.addColorStop(1, '#2f4d2a'); c.fillStyle = f; c.fillRect(0, gy, 960, 540 - gy); c.fillStyle = 'rgba(255,255,220,0.25)'; c.fillRect(0, gy, 960, 2.5);
  };
  N5.shadow = function (c, x, y, rx, a) { c.fillStyle = 'rgba(8,16,10,' + (a == null ? 0.38 : a) + ')'; c.beginPath(); c.ellipse(x, y, rx, Math.max(4, rx * 0.11), 0, 0, TAU); c.fill(); };
  N5.panel = function (c, a, x, y, w, h, col) {
    N5.A(c, a, () => { c.fillStyle = 'rgba(11,26,21,0.82)'; W5.rr(c, x, y, w, h, 16); c.fill(); c.strokeStyle = col || 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke(); });
  };

  /* ── 器材 ── */
  N5.pivot = function (c, x, y, r) {
    r = r || 11; c.fillStyle = 'rgba(9,24,19,0.85)'; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.fill();
    c.fillStyle = C.piv; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.36, 0, TAU); c.fill();
  };
  /* 木棒：以 (x,y) 為轉軸、角度 ang，沿棒從 l0 到 l1，厚 th */
  N5.beam = function (c, x, y, ang, l0, l1, th, o) {
    o = o || {}; c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(0, -th / 2, 0, th / 2); g.addColorStop(0, '#e9c48c'); g.addColorStop(0.35, '#d09a58'); g.addColorStop(1, '#8a5a2b');
    c.fillStyle = g; W5.rr(c, l0, -th / 2, l1 - l0, th, o.r == null ? 5 : o.r); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(90,54,18,0.28)'; c.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const yy = -th / 2 + (i + 1) * th / 3; c.beginPath(); c.moveTo(l0, yy); for (let q = l0; q <= l1; q += 20) c.lineTo(q, yy + 1.5 * Math.sin(q / 26 + i * 2)); c.stroke(); } c.restore();
    W5.rr(c, l0, -th / 2, l1 - l0, th, o.r == null ? 5 : o.r); c.strokeStyle = 'rgba(50,28,8,0.8)'; c.lineWidth = 2; c.stroke();
    if (o.draw) o.draw(c); c.restore();
  };
  /* 三角支架：尖端 (x,y)，底在 by */
  N5.tri = function (c, x, y, by, hw) {
    const g = c.createLinearGradient(x - hw, 0, x + hw, 0); g.addColorStop(0, '#b9c7cd'); g.addColorStop(1, '#5f717b'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + hw, by); c.lineTo(x - hw, by); c.closePath(); c.fill(); c.strokeStyle = 'rgba(18,30,34,0.8)'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
  };
  N5.rope = function (c, x0, y0, x1, y1, th) {
    th = th || 8; const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7)), a = Math.atan2(y1 - y0, x1 - x0);
    N5.line(c, [[x0, y0], [x1, y1]], '#4a3014', th + 3); N5.line(c, [[x0, y0], [x1, y1]], '#d8b27a', th);
    c.save(); c.strokeStyle = 'rgba(92,60,24,0.85)'; c.lineWidth = 2; for (let i = 1; i < n; i++) { const t = i / n; c.save(); c.translate(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); c.rotate(a); c.beginPath(); c.moveTo(-2.5, th * 0.4); c.lineTo(2.5, -th * 0.4); c.stroke(); c.restore(); } c.restore();
  };

  /* ── 圓球上階梯（n5corner、n5longest 共用） ── */
  /* 幾何：cx 球心 x（已抵住台階）、gy 地面 y */
  N5.stepGeo = function (cx, gy, R, h) { const a = Math.sqrt(R * R - (R - h) * (R - h)); return { cx, cy: gy - R, gy, R, h, a, Q: [cx + a, gy - h], G: [cx, gy - R] }; };
  N5.stair = function (c, g, x1) {
    const f = c.createLinearGradient(0, g.Q[1], 0, g.gy + 40); f.addColorStop(0, '#a9b8b1'); f.addColorStop(1, '#6f8079'); c.fillStyle = f; c.fillRect(g.Q[0], g.Q[1], x1 - g.Q[0], g.h + 1); c.strokeStyle = '#33423c'; c.lineWidth = 3; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(x1, g.Q[1]); c.lineTo(g.Q[0], g.Q[1]); c.lineTo(g.Q[0], g.gy); c.stroke();
  };
  N5.ground = function (c, x0, x1, gy, b) { const f = c.createLinearGradient(0, gy, 0, b); f.addColorStop(0, '#5f716a'); f.addColorStop(1, '#2f3f39'); c.fillStyle = f; c.fillRect(x0, gy, x1 - x0, b - gy); N5.line(c, [[x0, gy], [x1, gy]], '#b9c7c0', 3); };
  /* 球：半透明，球裡面的線看得清楚；rot 轉角 */
  N5.bigBall = function (c, x, y, R, rot) {
    const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); g.addColorStop(0, '#7fa9b8'); g.addColorStop(0.6, '#3f6c7d'); g.addColorStop(1, '#264754'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, R, R * 0.36, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(0, 0, R * 0.36, R, 0, 0, TAU); c.stroke(); c.restore();
    c.strokeStyle = '#d5e6ec'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, R - 1.5, 0, TAU); c.stroke();
  };
  N5.center = function (c, g) { c.fillStyle = '#fff'; c.beginPath(); c.arc(g.cx, g.cy, 5, 0, TAU); c.fill(); };

  /* ── 人物與手 ── */
  function flipTo(c, x, y, s, flip, rot) { c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s); }
  /* 瑪爾斯側身、一手往前推；x＝身體中心、y＝鞋底、h＝身高。掌心在 (px,py) */
  N5.side = function (c, x, y, h, o) {
    o = o || {}; const s = h / 470, im = ok('ready'); if (im) { c.save(); flipTo(c, x, y, s, o.flip); c.drawImage(im, -66, -470); c.restore(); }
    return { px: x + (o.flip ? -1 : 1) * 139 * s, py: y - 292 * s };
  };
  N5.sideHand = h => 139 * h / 470;
  /* 瑪爾斯拉繩（flip＝站右邊、面朝左）；回傳前拳位置 */
  N5.tug = function (c, x, y, h, o) {
    o = o || {}; const s = h / 536, im = ok('tug'); if (im) { c.save(); flipTo(c, x, y, s, o.flip); c.drawImage(im, 0, 0, 326, 572, -170, -558, 326, 572); c.restore(); }
    return { hx: x + (o.flip ? -1 : 1) * 150 * s, hy: y - 272 * s };
  };
  /* 瑪爾斯全身側視（原圖朝右）；y＝鞋底 */
  N5.walk = function (c, x, y, h, o) {
    o = o || {}; const s = h / 700, im = ok('walk'); if (im) { c.save(); flipTo(c, x, y, s, o.flip); c.drawImage(im, -69, -700, 138, 700); c.restore(); } return s;
  };
  /* 姿勢庫的手：讓接觸點落在 (x,y)，cm＝畫布上 1 公分幾 px；rot＝把「施力朝右」轉到該方向 */
  const ANC = { push: [461.5, 389.3], press: [410.7, 461.7], grip: [464, 400], hold: [410.7, 339], tip: [720.8, 308.9] };
  N5.hand = function (c, pose, x, y, cm, o) {
    o = o || {}; const im = ok('h_' + pose), a = ANC[pose], s = cm / 26.6667; if (!im) return;
    c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, o.flipY ? -s : s); c.drawImage(im, -a[0], -a[1], 800, 800); c.restore();
  };
  /* 其他圖：來源裁切框 (sx,sy,sw,sh)，底部中央對到 (x,y)，高 h；rot 繞該點轉 */
  N5.pic = function (c, key, sx, sy, sw, sh, x, y, h, rot) {
    const im = ok(key); if (!im) return; const k = h / sh; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(im, sx, sy, sw, sh, -sw * k / 2, -h, sw * k, h); c.restore();
  };
})(window);
