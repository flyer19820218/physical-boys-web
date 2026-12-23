/* ==================================================================
   kinematics_4_common_1223_v1.js ｜ kinematics_4 共用畫法（window.K4，只有本課用）
   依賴：work_5_kit_1103_v1.js（W5）→ 本檔 → kinematics_4_<key>_1223_v1.js
   全部是純函式：給一樣的參數就畫一樣的東西，不累積狀態、不開 RAF。

   K4.C 顏色語意：v 速度紅　x 位置／位移藍　a 加速度綠　key 重點黃
   文字  K4.L(zh,en)　K4.T(c,a,字,x,y,色,級,對齊)　K4.P(…) 圓角底板　K4.cap(c,a,字) 底部結論
   時間  K4.fin(u,t0,d) 從第 t0 秒起 d 秒淡入 0..1
   器材  K4.table 桌面　K4.tape 紙帶　K4.dot 墨點　K4.timer 打點計時器　K4.cart 小車　K4.ball 滾動小球
   標示  K4.brace 上／下大括號　K4.span 雙箭頭　K4.axes 座標軸
   打點物理：第 k 點在 t＝k·Δt 打下，畫面位置＝針 x ＋ S(t) − S(k·Δt)，所以第 0 點永遠離車最近（最右）。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const K4 = root.K4 = {};
  const TAU = Math.PI * 2, COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease;

  K4.C = { v: '#ef6a5a', x: '#5fb0ff', a: '#4cd964', key: '#ffe066', white: COL.white, dim: '#b9cbc4', ink: '#27324a', cord: '#fb923c' };
  const C = K4.C;

  K4.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  K4.fin = (u, t0, d) => ease((u - t0) / (d || 0.6));
  K4.seg = (u, a, b) => clamp01((u - a) / (b - a));
  K4.A = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  K4.T = (c, a, str, x, y, col, size, align) => K4.A(c, a, () => W5.label(c, str, x, y, col || C.white, size || 22, align));
  K4.P = (c, a, str, x, y, col, size, align) => K4.A(c, a, () => W5.pill(c, str, x, y, col || C.white, size || 24, align));
  K4.cap = (c, a, str, col, y) => K4.P(c, a, str, 480, y || 505, col || C.key, 26);

  function line(c, pts, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
  }
  K4.line = line;

  /* ── 桌面：略俯視的一條帶狀檯面，y0 後緣、y1 前緣 ── */
  K4.table = function (c, y0, y1, x0, x1) {
    x0 = x0 == null ? 0 : x0; x1 = x1 == null ? 960 : x1;
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#24483c'); g.addColorStop(1, '#315d4e');
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = '#1b382f'; c.fillRect(x0, y1, x1 - x0, 12);
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x0, y1 - 1.5, x1 - x0, 2);
  };

  /* ── 紙帶：左端 x0、右端 x1、中線 y、寬 h ── */
  K4.tape = function (c, x0, x1, y, h, o) {
    o = o || {}; if (x1 - x0 < 1) return;
    c.save();
    c.fillStyle = 'rgba(5,18,14,0.35)'; c.fillRect(x0 + 2, y - h / 2 + 5, x1 - x0, h);
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, '#fbf5e4'); g.addColorStop(0.8, '#efe6cd'); g.addColorStop(1, '#d6caa9');
    c.fillStyle = g; c.fillRect(x0, y - h / 2, x1 - x0, h);
    c.strokeStyle = '#b7a981'; c.lineWidth = 1.4; c.strokeRect(x0, y - h / 2, x1 - x0, h);
    c.restore();
  };
  K4.dot = function (c, x, y, r, o) {
    o = o || {}; r = r || 6;
    if (o.ring) { c.save(); c.strokeStyle = o.ring; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.stroke(); c.restore(); }
    c.fillStyle = o.col || C.ink; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };

  /* ── 打點計時器：針正下方＝(x,y)（紙帶中線）；lift 0＝針打在紙上、1＝抬到最高；s 大小
        分兩層：'back' 底座（紙帶下面）、'front' 振動片、針、外殼（紙帶上面） ── */
  K4.timer = function (c, x, y, lift, layer, s) {
    c.save(); c.translate(x, y); c.scale(s || 1, s || 1);
    if (layer === 'back') {
      c.fillStyle = 'rgba(5,18,14,0.4)'; W5.rr(c, -92, -32, 134, 72, 10); c.fill();
      const g = c.createLinearGradient(0, -38, 0, 34); g.addColorStop(0, '#53667a'); g.addColorStop(1, '#32404f');
      c.fillStyle = g; W5.rr(c, -96, -40, 134, 74, 9); c.fill();
      c.strokeStyle = '#8fa3b5'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#25303c'; W5.rr(c, -96, 28, 134, 10, 4); c.fill();
    } else {
      /* 導紙環（壓住紙帶上下緣） */
      [-76, 24].forEach(px => {
        c.fillStyle = '#9fb1c0'; W5.rr(c, px - 5, -28, 10, 56, 4); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(px - 3, -25, 2.5, 50);
      });
      /* 線圈外殼 */
      const g = c.createLinearGradient(0, -112, 0, -46);
      g.addColorStop(0, '#6f8aa3'); g.addColorStop(0.25, '#4b647b'); g.addColorStop(1, '#2d3d4c');
      c.fillStyle = 'rgba(5,18,14,0.35)'; W5.rr(c, -92, -102, 74, 66, 9); c.fill();
      c.fillStyle = g; W5.rr(c, -96, -110, 74, 70, 9); c.fill(); c.strokeStyle = '#9db1c4'; c.lineWidth = 1.6; c.stroke();
      const cg = c.createLinearGradient(0, -98, 0, -62); cg.addColorStop(0, '#e0a05c'); cg.addColorStop(0.5, '#b96f2c'); cg.addColorStop(1, '#7c4615');
      c.fillStyle = cg; W5.rr(c, -86, -98, 54, 36, 4); c.fill();
      c.strokeStyle = 'rgba(70,34,8,0.55)'; c.lineWidth = 1.5;
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-82 + i * 6, -98); c.lineTo(-82 + i * 6, -62); c.stroke(); }
      /* 振動片＋針 */
      const ny = -34 - lift * 15;
      c.strokeStyle = '#d8e2ea'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-24, -50); c.quadraticCurveTo(-10, -50, 2, ny - 4); c.stroke();
      c.fillStyle = '#ffb347'; W5.rr(c, -6, ny - 11, 12, 14, 3); c.fill();
      c.fillStyle = '#e8eef2'; c.beginPath(); c.moveTo(-3.5, ny + 2); c.lineTo(3.5, ny + 2); c.lineTo(0, ny + 34); c.closePath(); c.fill();
      if (lift < 0.12) W5.glow(c, 0, 0, 24, C.key, 0.75 * (1 - lift / 0.12));
    }
    c.restore();
  };

  /* 針的抬起量：每 per 秒打一下（u＝0、per、2per… 時碰到紙） */
  K4.lift = function (u, per) {
    const q = ((u / per) % 1 + 1) % 1, d = Math.min(q, 1 - q);
    return ease(d / 0.16);
  };

  /* ── 小車：x＝車尾、y＝輪子著地處；dist＝已走 px（輪子照轉）；col 車色；s 大小；rope 往前畫牽引繩到 x＋rope（畫布 px）
        車長 132·s；o.ang 斜面角（弧度，順時針為正） ── */
  K4.cart = function (c, x, y, o) {
    o = o || {}; const s = o.s || 1, col = o.col || C.x, R = 15;
    c.save(); c.translate(x, y); c.rotate(o.ang || 0); c.scale(s, s);
    if (o.rope) {
      const e = o.rope / s;
      c.strokeStyle = '#f3e3c2'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(130, -31); c.lineTo(e, -31); c.stroke();
      c.strokeStyle = 'rgba(120,86,40,0.6)'; c.lineWidth = 1.2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(138, -31); c.lineTo(e, -31); c.stroke(); c.setLineDash([]);
    }
    if (o.shadow !== false) { c.fillStyle = 'rgba(4,14,11,0.45)'; c.beginPath(); c.ellipse(68, 2, 68, 7, 0, 0, TAU); c.fill(); }
    /* 車底盤 */
    c.fillStyle = '#26323d'; W5.rr(c, 4, -26, 126, 12, 4); c.fill();
    /* 車身：正面＋頂面（立體） */
    const g = c.createLinearGradient(0, -54, 0, -20);
    g.addColorStop(0, W5.mix(col, '#ffffff', 0.28)); g.addColorStop(0.45, col); g.addColorStop(1, W5.mix(col, '#0b1a15', 0.42));
    c.fillStyle = g; W5.rr(c, 0, -52, 132, 31, 7); c.fill();
    c.strokeStyle = W5.mix(col, '#0b1a15', 0.5); c.lineWidth = 1.6; c.stroke();
    c.fillStyle = W5.mix(col, '#ffffff', 0.5); c.beginPath(); c.moveTo(6, -52); c.lineTo(20, -64); c.lineTo(122, -64); c.lineTo(127, -52); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(8, -48, 114, 3);
    /* 前掛勾 */
    c.strokeStyle = '#cfd9df'; c.lineWidth = 3; c.beginPath(); c.arc(135, -31, 4.5, 0, TAU); c.stroke();
    /* 輪子 */
    [30, 102].forEach(wx => {
      c.save(); c.translate(wx, -R); c.rotate((o.dist || 0) / (R * s));
      const w = c.createRadialGradient(-4, -5, 2, 0, 0, R); w.addColorStop(0, '#5b6873'); w.addColorStop(1, '#1f2932');
      c.fillStyle = w; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.fillStyle = '#d5dee4'; c.beginPath(); c.arc(0, 0, R * 0.62, 0, TAU); c.fill();
      c.strokeStyle = '#51606c'; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-R * 0.58, 0); c.lineTo(R * 0.58, 0); c.stroke(); }
      c.fillStyle = C.cord; c.beginPath(); c.arc(R * 0.36, 0, 2.6, 0, TAU); c.fill();
      c.fillStyle = '#33404b'; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill();
      c.restore();
    });
    c.restore();
  };

  /* 車尾夾紙帶的夾子（畫在紙帶上面） */
  K4.clip = function (c, x, y, h) {
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#ffc48a'); g.addColorStop(1, '#d9701e');
    c.fillStyle = g; W5.rr(c, x - 7, y - h / 2 - 3, 15, h + 6, 4); c.fill(); c.strokeStyle = '#7d3c0b'; c.lineWidth = 1.5; c.stroke();
  };

  /* ── 滾動的小球：中心 (x,y)，rot 弧度 ── */
  K4.ball = function (c, x, y, r, rot, col) {
    col = col || C.cord;
    W5.ball(c, x, y, r, col);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.rotate(rot || 0);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.restore();
  };

  /* ── 斜板：表面從 (x0,y0) 沿角度 ang（順時針為正）長 len；th 板厚；post＝true 在高端畫支架，落到地面 gy ── */
  K4.plank = function (c, x0, y0, ang, len, o) {
    o = o || {}; const th = o.th || 13;
    if (o.gy) {
      const px = x0 + (o.px || 10);
      const g = c.createLinearGradient(px, 0, px + 16, 0); g.addColorStop(0, '#7f929f'); g.addColorStop(1, '#43535f');
      const py = y0 + 8 + (px + 7 - x0) * Math.tan(ang);
      c.fillStyle = g; c.fillRect(px, py, 14, o.gy - py);
      c.fillStyle = '#33424c'; W5.rr(c, px - 14, o.gy - 9, 42, 9, 3); c.fill();
    }
    c.save(); c.translate(x0, y0); c.rotate(ang);
    c.fillStyle = 'rgba(5,18,14,0.35)'; c.fillRect(2, 5, len, th);
    const g = c.createLinearGradient(0, 0, 0, th); g.addColorStop(0, '#e6bd84'); g.addColorStop(0.35, '#c79255'); g.addColorStop(1, '#8a5b2a');
    c.fillStyle = g; W5.rr(c, 0, 0, len, th, 3); c.fill();
    c.fillStyle = 'rgba(255,244,220,0.75)'; c.fillRect(1, 0, len - 2, 2.4);
    c.restore();
  };

  /* ── 標示 ── */
  /* 大括號：x0→x1，y＝括號開口端；dir −1 尖端朝上、＋1 朝下；回傳尖端 y */
  K4.brace = function (c, x0, x1, y, dir, col, lw, h) {
    h = (h || 14) * dir; const m = (x0 + x1) / 2, q = Math.min(10, (x1 - x0) / 4);
    c.save(); c.strokeStyle = col || C.key; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0, y + h / 2, x0 + q, y + h / 2); c.lineTo(m - q, y + h / 2);
    c.quadraticCurveTo(m, y + h / 2, m, y + h); c.quadraticCurveTo(m, y + h / 2, m + q, y + h / 2);
    c.lineTo(x1 - q, y + h / 2); c.quadraticCurveTo(x1, y + h / 2, x1, y); c.stroke(); c.restore();
    return y + h;
  };
  K4.span = function (c, x0, y0, x1, y1, col, lw) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    W5.arrow(c, mx, my, x1, y1, col, lw || 3, 11); W5.arrow(c, mx, my, x0, y0, col, lw || 3, 11);
  };

  /* 座標軸：o { x0,y0 原點, w,h 長度, xt [值], yt [值], X(v),Y(v) 換算, xl 橫軸名, yl 縱軸名, grid, a, sz 刻度級 }
     縱軸名放在軸頂上方靠左對齊；橫軸名放在軸右端下方 */
  K4.axes = function (c, o) {
    const a = o.a == null ? 1 : o.a, sz = o.sz || 20;
    K4.A(c, a, () => {
      if (o.grid !== false) {
        c.strokeStyle = 'rgba(246,243,234,0.12)'; c.lineWidth = 1.5;
        (o.yt || []).forEach(v => { if (v) { c.beginPath(); c.moveTo(o.x0, o.Y(v)); c.lineTo(o.x0 + o.w - 14, o.Y(v)); c.stroke(); } });
        (o.xt || []).forEach(v => { if (v) { c.beginPath(); c.moveTo(o.X(v), o.y0); c.lineTo(o.X(v), o.y0 - o.h + 14); c.stroke(); } });
      }
      W5.arrow(c, o.x0, o.y0, o.x0 + o.w, o.y0, C.white, 3, 13);
      W5.arrow(c, o.x0, o.y0, o.x0, o.y0 - o.h, C.white, 3, 13);
      (o.xt || []).forEach(v => { if (o.xf || v || !o.yt) W5.label(c, o.xf ? o.xf(v) : String(v), o.X(v), o.y0 + 19, C.white, sz); });
      (o.yt || []).forEach(v => W5.label(c, String(v), o.x0 - 9, o.Y(v), o.yc || C.white, sz, 'right'));
      if (o.xl) W5.label(c, o.xl, o.xlx == null ? o.x0 + o.w : o.xlx, o.xly == null ? o.y0 + 45 : o.xly, C.white, 22, 'right');
      if (o.yl) W5.label(c, o.yl, o.ylx == null ? o.x0 - 30 : o.ylx, o.y0 - o.h - 18, o.yc || C.white, 22, 'left');
    });
  };
})(window);
