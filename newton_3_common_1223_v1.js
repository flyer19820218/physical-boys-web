/* ==================================================================
   newton_3_common_1223_v1.js ｜ newton_3 共用畫法（window.N3，只有本課用）
   依賴：work_5_kit_1103_v1.js（W5）→ 本檔 → newton_3_<key>_1223_v1.js
   全部是純函式：給一樣的參數就畫一樣的東西，不累積狀態、不開 RAF；圖片沒載入前自動略過不畫。

   N3.C 顏色語意（整課一致）
     me 青＝主角受的力（人、蘋果、A 木塊、馬、甲、火箭、風扇）　it 黃＝對方受的力（牆、桌、秤、B 木塊、車、乙、燃氣、帆）
     w 橘＝重力　g 綠＝合力／加速度　f 粉＝摩擦力或地面的力　ext 珊瑚＝題目給的外力　v 紅＝速度
   文字  N3.L(zh,en)　N3.T(c,a,字,x,y,色,級,對齊)　N3.P(…) 圓角底板（自動夾在畫布內）　N3.cap(c,a,字) 底部結論
   時間  N3.fin(u,t0,d) 從第 t0 秒起 d 秒淡入　N3.seg(u,a,b) 線性 0..1
   力    N3.force(c,x,y,dx,dy,色,{a}) 尾端圓點＝著力點，箭頭全長嚴格＝√(dx²+dy²)
   場景  N3.room 室內　N3.outdoor 戶外
   人物  N3.side 瑪爾斯側身（掌心往前推）　N3.stand 瑪爾斯正面全身（mood）　N3.tug 瑪爾斯拉繩　N3.hand 姿勢庫的手
   器材  N3.rope　N3.board 滑板　N3.apple　N3.block 木塊　N3.table 桌子　N3.earth 地球　N3.scale 體重計
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const N3 = root.N3 = {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease;
  N3.TAU = TAU; N3.ease = ease; N3.lerp = W5.lerp; N3.hash = W5.hash;

  N3.C = { me: '#4dd2ff', it: '#ffe066', w: '#fb923c', g: '#5fe08a', f: '#f79ac8', ext: '#ff8a5c', v: '#ff6b5e', white: '#f6f3ea', dim: '#c3d3cc', ink: '#12241e' };
  const C = N3.C;

  /* ── 圖片 ── */
  const SRC = {
    ready: 'assets/characters/march/touch_ready.png', normal: 'assets/characters/march/normal.png', shocked: 'assets/characters/march/shocked.png',
    water: 'assets/characters/march/touch_water.png', tug: 'assets/characters/tug/tug_march_left.png', ropeStrip: 'assets/characters/tug/tug_rope_strip.png',
    victory: 'assets/characters/march/victory.png',
    h_push: 'assets/hands/hands_1128_v1/push_side.png', h_press: 'assets/hands/hands_1128_v1/press_down_side.png', h_grip: 'assets/hands/hands_1128_v1/grip_side.png'
  };
  const IMG = {};
  Object.keys(SRC).forEach(k => { const im = new Image(); im.src = SRC[k]; IMG[k] = im; });
  const ok = k => { const im = IMG[k]; return im && im.complete && im.naturalWidth > 0 ? im : null; };
  N3.img = ok;

  /* ── 文字 ── */
  N3.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  N3.fin = (u, t0, d) => ease((u - t0) / (d || 0.6));
  N3.seg = (u, a, b) => clamp01((u - a) / (b - a));
  N3.A = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  N3.T = (c, a, str, x, y, col, size, align) => N3.A(c, a, () => W5.label(c, str, x, y, col || C.white, size || 22, align));
  N3.P = function (c, a, str, x, y, col, size, align) {
    size = size || 24; while (size > 22 && W5.tw(c, str, size) + 28 > 924) size--;
    const w = W5.tw(c, str, size) + 28; align = align || 'center';
    let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    x0 = Math.max(14, Math.min(946 - w, x0));
    N3.A(c, a, () => W5.pill(c, str, x0, y, col || C.white, size, 'left'));
    return { x: x0, w };
  };
  N3.cap = (c, a, str, col, y) => N3.P(c, a, str, 480, y || 507, col || C.it, 26);
  N3.title = (c, a, str, col) => N3.P(c, a, str, 480, 38, col || C.white, 24);

  N3.line = function (c, pts, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
  };

  /* ── 力箭頭：從 (x,y) 出發，尖端正好在 (x+dx, y+dy) ── */
  N3.force = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const len = Math.hypot(dx, dy); if (len < 3) return;
    N3.A(c, o.a == null ? 1 : o.a, () => {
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
  /* 等長刻度：兩支箭頭下方的「一樣長」標記 */
  N3.span = function (c, x0, x1, y, col) {
    N3.line(c, [[x0, y], [x1, y]], col, 2.5); N3.line(c, [[x0, y - 7], [x0, y + 7]], col, 2.5); N3.line(c, [[x1, y - 7], [x1, y + 7]], col, 2.5);
  };
  /* 加速度／速度用的空心箭頭 */
  N3.motion = function (c, x, y, dx, col, a) {
    N3.A(c, a == null ? 1 : a, () => {
      const s = Math.sign(dx), L = Math.abs(dx); if (L < 6) return;
      c.save(); c.translate(x, y); c.scale(s, 1); c.lineJoin = 'round'; c.beginPath();
      c.moveTo(0, -5); c.lineTo(L - 18, -5); c.lineTo(L - 18, -14); c.lineTo(L, 0); c.lineTo(L - 18, 14); c.lineTo(L - 18, 5); c.lineTo(0, 5); c.closePath();
      c.fillStyle = 'rgba(9,24,19,0.75)'; c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.restore();
    });
  };

  /* ── 場景 ── */
  N3.room = function (c, fy, o) {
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
  N3.outdoor = function (c, gy, o) {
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
  N3.shadow = function (c, x, y, rx, a) { c.fillStyle = 'rgba(8,16,10,' + (a == null ? 0.38 : a) + ')'; c.beginPath(); c.ellipse(x, y, rx, Math.max(4, rx * 0.11), 0, 0, TAU); c.fill(); };

  /* ── 人物：瑪爾斯 ── */
  function flipTo(c, x, y, s, flip, rot) { c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s); }
  /* 側身、一手往前推；x＝身體中心、y＝鞋底、h＝身高。回傳掌心位置與雙腳 x */
  N3.side = function (c, x, y, h, o) {
    o = o || {}; const s = h / 470, d = o.flip ? -1 : 1, im = ok('ready');
    if (im) { c.save(); flipTo(c, x, y, s, o.flip, o.rot); c.drawImage(im, -66, -470); c.restore(); }
    return { px: x + d * 139 * s, py: y - 292 * s, s, foot: [x + d * -18 * s, x + d * 38 * s] };
  };
  N3.sideHand = h => 139 * h / 470;
  /* 正面全身：mood＝normal 微笑／strain 吃力／worry 擔心／shock 驚嚇／happy。x＝身體中心、y＝鞋底、h＝身高 */
  N3.stand = function (c, x, y, h, mood, o) {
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
  N3.tug = function (c, x, y, h, o) {
    o = o || {}; const s = h / 536, d = o.flip ? -1 : 1, im = ok('tug'), rot = o.lean || 0;
    if (im) { c.save(); flipTo(c, x, y, s, o.flip, -rot); c.drawImage(im, 0, 0, 326, 572, -170, -558, 326, 572); c.restore(); }
    const lx = 150 * s, ly = -272 * s, cr = Math.cos(-rot), sr = Math.sin(-rot);
    const rx = lx * cr - ly * sr * 1, ry = lx * sr + ly * cr;
    return { hx: x + d * rx, hy: y + ry, s, foot: [x + d * -88 * s, x + d * 134 * s] };
  };
  /* 姿勢庫的手（anchors.json 側視）：讓接觸點落在 (x,y)，cm＝畫布上 1 公分幾 px */
  const ANC = { push: [461.5, 389.3], press: [410.7, 461.7], grip: [464, 400] };
  N3.hand = function (c, pose, x, y, cm, o) {
    o = o || {}; const im = ok('h_' + pose), a = ANC[pose], s = cm / 26.6667; if (!im) return;
    c.save(); flipTo(c, x, y, s, o.flip, o.rot); c.drawImage(im, -a[0], -a[1]); c.restore();
  };

  /* ── 器材 ── */
  N3.rope = function (c, x0, y0, x1, y1, o) {
    o = o || {}; const th = o.th || 9, sag = o.sag || 0, n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)]); }
    N3.line(c, pts, '#4a3014', th + 3); N3.line(c, pts, '#d8b27a', th);
    c.save(); c.strokeStyle = 'rgba(92,60,24,0.85)'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 1; i < n; i += 2) { const p = pts[i]; c.beginPath(); c.moveTo(p[0] - 3.5, p[1] + th * 0.42); c.lineTo(p[0] + 3.5, p[1] - th * 0.42); c.stroke(); } c.restore();
  };
  /* 滑板：x 中心、y 輪子著地、w 板長；dist 已走 px。回傳板面 y */
  N3.board = function (c, x, y, w, dist, col) {
    const R = 9; N3.shadow(c, x, y + 1, w * 0.52);
    [-0.33, 0.33].forEach(k => {
      c.fillStyle = '#9aa9b2'; W5.rr(c, x + k * w - 10, y - R - 12, 20, 10, 3); c.fill();
      c.save(); c.translate(x + k * w, y - R); c.rotate((dist || 0) / R);
      c.fillStyle = '#f3ead3'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = '#5a4630'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#c4452f'; c.beginPath(); c.arc(4, 0, 2.6, 0, TAU); c.fill(); c.fillStyle = '#4b5a63'; c.beginPath(); c.arc(0, 0, 2.8, 0, TAU); c.fill(); c.restore();
    });
    const t = y - 2 * R - 12, g = c.createLinearGradient(0, t, 0, t + 11); g.addColorStop(0, W5.mix(col || '#fb923c', '#ffffff', 0.35)); g.addColorStop(1, col || '#fb923c');
    c.lineCap = 'round'; c.strokeStyle = 'rgba(20,30,25,0.8)'; c.lineWidth = 13; c.beginPath(); c.moveTo(x - w * 0.52, t - 3); c.quadraticCurveTo(x - w * 0.44, t + 6, x - w * 0.36, t + 6); c.lineTo(x + w * 0.36, t + 6); c.quadraticCurveTo(x + w * 0.44, t + 6, x + w * 0.52, t - 3); c.stroke();
    c.strokeStyle = g; c.lineWidth = 9; c.stroke(); c.lineCap = 'butt';
    return t + 1;
  };
  N3.apple = function (c, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r / 40, r / 40);
    c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(14, -44, 42, -36, 41, -4); c.bezierCurveTo(40, 24, 20, 42, 6, 38); c.quadraticCurveTo(0, 35, -6, 38); c.bezierCurveTo(-20, 42, -40, 24, -41, -4); c.bezierCurveTo(-42, -36, -14, -44, 0, -30); c.closePath();
    const g = c.createRadialGradient(-14, -14, 4, 0, 2, 46); g.addColorStop(0, '#ff9a86'); g.addColorStop(0.35, '#e0392f'); g.addColorStop(1, '#8c1620'); c.fillStyle = g; c.fill();
    c.strokeStyle = '#5e0f16'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-19, -14, 5, 10, 0.5, 0, TAU); c.fill();
    c.strokeStyle = '#5b3a1c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -27); c.quadraticCurveTo(1, -42, 8, -50); c.stroke();
    c.fillStyle = '#4fae57'; c.beginPath(); c.moveTo(4, -40); c.quadraticCurveTo(18, -60, 36, -48); c.quadraticCurveTo(22, -34, 4, -40); c.fill();
    c.restore();
  };
  /* 立體木塊：左下角 (x,y)、寬 w、高 h */
  N3.block = function (c, x, y, w, h, col, str, sub) {
    const d = 16; N3.shadow(c, x + w / 2 + 4, y + 2, w * 0.56);
    c.fillStyle = W5.mix(col, '#ffffff', 0.35); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + d, y - h - d * 0.7); c.lineTo(x + w + d, y - h - d * 0.7); c.lineTo(x + w, y - h); c.closePath(); c.fill();
    c.fillStyle = W5.mix(col, '#12241e', 0.45); c.beginPath(); c.moveTo(x + w, y - h); c.lineTo(x + w + d, y - h - d * 0.7); c.lineTo(x + w + d, y - d * 0.7); c.lineTo(x + w, y); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, col); g.addColorStop(1, W5.mix(col, '#12241e', 0.22)); c.fillStyle = g; c.fillRect(x, y - h, w, h);
    c.save(); c.beginPath(); c.rect(x, y - h, w, h); c.clip(); c.strokeStyle = 'rgba(60,34,10,0.22)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const yy = y - h + (i + 0.6) * h / 6; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + w * 0.3, yy - 8, x + w * 0.6, yy + 8, x + w, yy - 2); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(40,24,8,0.7)'; c.lineWidth = 2; c.strokeRect(x, y - h, w, h);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a1a0a';
    if (str) { c.font = W5.font(36); c.fillText(str, x + w / 2, y - h / 2 - (sub ? 15 : 0)); } if (sub) { c.font = W5.font(24); c.fillText(sub, x + w / 2, y - h / 2 + 20); } c.restore();
  };
  /* 桌子：桌面 y、x0..x1、地面 fy */
  N3.table = function (c, x0, x1, y, fy, o) {
    o = o || {}; const g = c.createLinearGradient(0, y, 0, y + 22); g.addColorStop(0, '#d9a767'); g.addColorStop(1, '#93622f');
    if (fy) [[x0 + 24, 0], [x1 - 46, 0]].forEach(p => { const q = c.createLinearGradient(p[0], 0, p[0] + 22, 0); q.addColorStop(0, '#a87539'); q.addColorStop(1, '#5f3d1a'); c.fillStyle = q; c.fillRect(p[0], y + 18, 22, fy - y - 18); });
    c.fillStyle = '#e9c48c'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 26, y - 16); c.lineTo(x1 - 26, y - 16); c.lineTo(x1, y); c.closePath(); c.fill();
    c.fillStyle = g; W5.rr(c, x0, y, x1 - x0, 22, 4); c.fill(); c.strokeStyle = 'rgba(60,36,10,0.7)'; c.lineWidth = 2; c.stroke();
  };
  N3.earth = function (c, x, y, r, rot) {
    W5.glow(c, x, y, r * 1.25, '#7fd0ff', 0.35);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05); g.addColorStop(0, '#74c3f0'); g.addColorStop(0.55, '#2b79b9'); g.addColorStop(1, '#123a63'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.translate(x, y); c.rotate(rot || 0); c.fillStyle = '#5fae62';
    [[-0.45, -0.5, 0.36, 0.22, 0.4], [-0.25, 0.1, 0.2, 0.36, -0.3], [0.45, -0.35, 0.4, 0.26, -0.2], [0.42, 0.25, 0.24, 0.32, 0.2], [0, 0.88, 0.5, 0.12, 0]].forEach(q => { c.beginPath(); c.ellipse(q[0] * r, q[1] * r, q[2] * r, q[3] * r, q[4], 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.35)';[[-0.1, -0.15, 0.4, 0.05], [0.3, 0.05, 0.3, 0.04], [-0.4, 0.5, 0.35, 0.05]].forEach(q => { c.beginPath(); c.ellipse(q[0] * r, q[1] * r, q[2] * r, q[3] * r, 0.1, 0, TAU); c.fill(); });
    c.restore();
    c.strokeStyle = 'rgba(190,230,255,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  };
  /* 體重計：x 中心、y 落地、w 寬；kg 讀數（指針＋數字）。回傳踏面 y */
  N3.scale = function (c, x, y, w, str, o) {
    o = o || {}; const h = o.h || 40, sq = o.sq || 0, top = y - h + sq;
    N3.shadow(c, x, y + 1, w * 0.55);
    c.fillStyle = '#39464f'; [-0.38, 0.38].forEach(k => { W5.rr(c, x + k * w - 12, y - 8, 24, 8, 3); c.fill(); });
    const g = c.createLinearGradient(0, top, 0, y); g.addColorStop(0, '#dfe8ec'); g.addColorStop(1, '#8b9ca6'); c.fillStyle = g; W5.rr(c, x - w / 2, top + 8, w, y - 5 - top - 8, 7); c.fill(); c.strokeStyle = '#4c5b64'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#4a5862'; W5.rr(c, x - w / 2 - 4, top, w + 8, 11, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2, top + 1.5, w, 2);
    return top;
  };
})(window);
