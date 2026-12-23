/* ==================================================================
   newton_1_common_1223_v1.js ｜ 牛頓第一運動定律 10 支動畫共用的畫法（window.N1）
   依賴 work_5_kit_1103_v1.js（W5）。文字、時間、座標圖沿用 kinematics_3_common 的寫法。
   座標一律是畫布 px；a＝透明度 0..1；角度為弧度。

   常數   N1.VEL 速度＝青　N1.PUSH 推力／拉力＝珊瑚橘　N1.FRIC 摩擦力＝粉紅　N1.GRAV 重力＝黃　N1.NORM 支撐力＝綠
   文字   N1.L(zh,en)  N1.T(c,a,str,x,y,col,size,align)  N1.P(同左，圓角底板)  N1.title  N1.caption
   時間   N1.fin(s,n,t,d) 第 n 步第 t 秒起淡入（之後的步維持 1）  N1.run(s,n,t0,T,rate) 這一步的物理時間（夾在 0..T）
          N1.slide(v0,a,t) 以 v0 出發、均勻減速 a，停下後不動 → {x,v,T}
   背景   N1.board  N1.panel  N1.floor(c,x0,x1,y,{kind:'rough'|'smooth'|'slick',h,a})
   箭頭   N1.vec(c,x,y,dx,dy,col,o)  N1.force(c,x,y,dx,dy,col,字,{a,lx,ly,align})（箭頭＋名稱）
   點線   N1.dot  N1.gap  N1.dash(c,x0,y0,x1,y1,col,o)  N1.mark(c,x,y,ok,r,a) 打勾／打叉
   圖     N1.graph  N1.plot  N1.pt  N1.clock
   人物   N1.stand(c,x,footY,h,{tilt,flip,a})（March 全身朝右；以鞋底為樞紐傾斜）
          N1.pusher(c,x,footY,h,{walk 已走 px,flip,a})（March 單手平推；手掌在 x＋N1.reach(h)、離地 N1.handH(h)）
          N1.april(c,x,y,h,o)（半身，y＝圖片底緣）
   物體   N1.cart（購物車；x＝把手、y＝地面）  N1.trolley（平板推車；x＝把手、o.full 裝滿水桶）  N1.ball
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const N1 = root.N1 = root.N1 || {};
  const TAU = Math.PI * 2, COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, mix = W5.mix;

  N1.VEL = COL.teal; N1.PUSH = COL.coral; N1.FRIC = COL.pink; N1.GRAV = COL.yellow; N1.NORM = COL.green;
  N1.TITLE_Y = 42; N1.CAP_Y = 506;
  const INK = '#0b1a15';

  /* ═══ 文字 ═══ */
  N1.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  N1.withA = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  N1.T = function (c, a, str, x, y, col, size, align, mono) { let w = 0; N1.withA(c, a, () => { w = W5.label(c, str, x, y, col || COL.white, size || 22, align, mono); }); return w; };
  N1.P = function (c, a, str, x, y, col, size, align, mono) { let r = null; N1.withA(c, a, () => { r = W5.pill(c, str, x, y, col || COL.white, size || 22, align, mono); }); return r; };
  N1.title = (c, a, str, col) => N1.P(c, a, str, 480, N1.TITLE_Y, col || COL.white, 24);
  N1.caption = (c, a, str, col, y) => N1.P(c, a, str, 480, y == null ? N1.CAP_Y : y, col || COL.yellow, 24);
  N1.num = (v, d) => { const t = Math.abs(v).toFixed(d || 0); return (v < 0 && +t !== 0 ? '−' : '') + t; };

  /* ═══ 時間與公式 ═══ */
  N1.fin = (s, n, t, d) => (s.n > n ? 1 : s.n < n ? 0 : ease((s.u - t) / (d || 0.5)));
  N1.run = (s, n, t0, T, rate) => (s.n > n ? T : s.n < n ? 0 : Math.max(0, Math.min(T, (s.u - t0) * (rate || 1))));

  /* ═══ 背景 ═══ */
  N1.board = function (c) {
    const g = c.createRadialGradient(480, 250, 40, 480, 250, 600);
    g.addColorStop(0, 'rgba(51,204,153,0.09)'); g.addColorStop(1, 'rgba(51,204,153,0)');
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.035)'; c.lineWidth = 1; c.beginPath();
    for (let x = 40; x < 960; x += 40) { c.moveTo(x, 5); c.lineTo(x, 540); }
    for (let y = 40; y < 540; y += 40) { c.moveTo(0, y); c.lineTo(960, y); }
    c.stroke(); c.restore();
  };
  N1.panel = function (c, x, y, w, h, o) {
    o = o || {};
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      W5.rr(c, x, y, w, h, 14); c.fillStyle = o.fill || 'rgba(23,51,42,0.9)'; c.fill();
      c.lineWidth = o.lw || 2; c.strokeStyle = o.col || 'rgba(163,184,176,0.45)'; c.stroke();
    });
  };
  /* ═══ 向量、打點 ═══ */
  N1.vec = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const L = Math.hypot(dx, dy); if (L < 1) return;
    N1.withA(c, o.a == null ? 1 : o.a, () => W5.arrow(c, x, y, x + dx, y + dy, col, o.lw || 6, Math.min(20, L * 0.75)));
  };
  N1.dot = function (c, x, y, col, o) {
    o = o || {}; const p = o.pop == null ? 1 : clamp01(o.pop), r = (o.r || 7) * (1 + 0.8 * Math.sin(p * Math.PI));
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#f6f3ea'; c.stroke();
    });
  };
  N1.gap = function (c, x0, x1, y, str, o) {
    o = o || {}; const col = o.col || COL.white, size = o.size || 22;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      const w = W5.tw(c, str, size) / 2 + 8, m = (x0 + x1) / 2;
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
      c.moveTo(x0, y - 7); c.lineTo(x0, y + 7); c.moveTo(x1, y - 7); c.lineTo(x1, y + 7);
      if (m - w > x0 + 3) { c.moveTo(x0, y); c.lineTo(m - w, y); c.moveTo(m + w, y); c.lineTo(x1, y); }
      c.stroke(); W5.label(c, str, m, y + (o.dy || 0), col, size);
    });
  };

  /* ═══ 座標圖 ═══ */
  N1.graph = function (c, o) {
    const ymin = o.ymin || 0, size = o.size || 22, ticks = o.ticks !== false, col = o.col || COL.white;
    const G = { x: o.x, y: o.y, w: o.w, h: o.h, tmax: o.tmax, ymin, ymax: o.ymax,
      X: t => o.x + o.w * t / o.tmax, Y: v => o.y - o.h * (v - ymin) / (o.ymax - ymin) };
    const dec = q => (Math.abs(q % 1) > 1e-6 ? 1 : 0);
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      c.fillStyle = 'rgba(11,26,21,0.55)'; c.fillRect(o.x, o.y - o.h, o.w, o.h);
      c.strokeStyle = 'rgba(163,184,176,0.24)'; c.lineWidth = 1; c.beginPath();
      const nt = Math.round(o.tmax / o.tstep), ny = Math.round((o.ymax - ymin) / o.ystep);
      for (let i = 1; i <= nt; i++) { const X = G.X(i * o.tstep); c.moveTo(X, o.y); c.lineTo(X, o.y - o.h); }
      for (let i = 0; i <= ny; i++) { const Y = G.Y(ymin + i * o.ystep); c.moveTo(o.x, Y); c.lineTo(o.x + o.w, Y); }
      c.stroke();
      const y0 = G.Y(0);
      W5.arrow(c, o.x, o.y, o.x, o.y - o.h - 16, col, 2.5, 11); W5.arrow(c, o.x, y0, o.x + o.w + 16, y0, col, 2.5, 11);
      if (ticks) {
        for (let i = 0; i <= nt; i++) { const t = i * o.tstep; W5.label(c, N1.num(t, dec(o.tstep)), G.X(t), o.y + 18, COL.dim, size, 'center', true); }
        for (let i = 0; i <= ny; i++) { const v = ymin + i * o.ystep; W5.label(c, N1.num(v, dec(o.ystep)), o.x - 9, G.Y(v), COL.dim, size, 'right', true); }
      }
      if (o.yl) W5.label(c, o.yl, o.x + 14, o.y - o.h - 18, col, size, 'left');
      if (o.xl) {
        if (o.xlab === 'end') W5.label(c, o.xl, o.x + o.w + 22, y0, col, size, 'left');
        else W5.label(c, o.xl, o.x + o.w / 2, o.y + (ticks ? 46 : 20), col, size);
      }
    });
    return G;
  };
  function trace(c, G, f, t0, t1) { const n = 80; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; if (i) c.lineTo(G.X(t), G.Y(f(t))); else c.moveTo(G.X(t), G.Y(f(t))); } }
  N1.plot = function (c, G, f, t0, t1, col, o) {
    o = o || {}; if (t1 <= t0) return;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      c.strokeStyle = col; c.lineWidth = o.lw || 5; c.lineCap = 'round'; c.lineJoin = 'round'; if (o.dash) c.setLineDash(o.dash);
      c.beginPath(); trace(c, G, f, t0, t1); c.stroke();
    });
  };
  N1.pt = (c, G, t, v, col, o) => N1.dot(c, G.X(t), G.Y(v), col, o);

  N1.slide = function (v0, a, t) { const T = v0 / a, q = Math.max(0, Math.min(t, T)); return { x: v0 * q - 0.5 * a * q * q, v: v0 - a * q, T }; };
  N1.force = function (c, x, y, dx, dy, col, str, o) {
    o = o || {};
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      N1.vec(c, x, y, dx, dy, col, { lw: o.lw || 7 });
      if (str) N1.T(c, 1, str, x + (o.lx == null ? dx / 2 : o.lx), y + (o.ly == null ? -22 : o.ly), col, o.size || 24, o.align || 'center');
    });
  };
  N1.dash = function (c, x0, y0, x1, y1, col, o) {
    o = o || {};
    N1.withA(c, o.a == null ? 1 : o.a, () => { c.strokeStyle = col || COL.dim; c.lineWidth = o.lw || 2.5; c.setLineDash(o.dash || [9, 7]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
  };
  N1.mark = function (c, x, y, ok, r, a) {
    N1.withA(c, a == null ? 1 : a, () => {
      const col = ok ? COL.green : COL.red;
      c.fillStyle = 'rgba(11,26,21,0.92)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
      c.lineWidth = r * 0.24; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      if (ok) { c.moveTo(x - r * 0.45, y); c.lineTo(x - r * 0.1, y + r * 0.4); c.lineTo(x + r * 0.5, y - r * 0.38); }
      else { const q = r * 0.4; c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); }
      c.stroke();
    });
  };

  /* ═══ 地面：粗糙＝有凸起顆粒，光滑＝平整，更光滑＝平整＋反光 ═══ */
  N1.floor = function (c, x0, x1, y, o) {
    o = o || {}; const h = o.h || 16, kind = o.kind || 'smooth', w = x1 - x0;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      const C = { rough: ['#7a6a55', '#4e4437', '#b59f80'], smooth: ['#5d686c', '#3b4549', '#aeb9bb'], slick: ['#7fa9b8', '#3f6472', '#e3f6fc'] }[kind];
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]);
      c.fillStyle = g; c.fillRect(x0, y, w, h); c.fillStyle = C[2]; c.fillRect(x0, y, w, 2);
      if (kind === 'rough') { c.fillStyle = C[2]; for (let i = 0, x = x0 + 5; x < x1 - 4; i++, x += 9 + 6 * W5.hash(i)) { const r = 2 + 1.6 * W5.hash(i + 50); c.beginPath(); c.arc(x, y + 1, r, Math.PI, 0); c.fill(); } }
      if (kind === 'slick') { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.beginPath(); for (let x = x0 + 24; x < x1 - 20; x += 74) { c.moveTo(x, y + h - 4); c.lineTo(x + 12, y + 5); } c.stroke(); }
    });
  };

  /* ═══ 人物（老師的角色圖；foot＝鞋底在圖裡的 y、cx＝樞紐 x） ═══ */
  const IMG = {}, DIR = 'assets/characters/';
  N1.img = function (src) { let m = IMG[src]; if (!m) { m = IMG[src] = new Image(); m.src = src; } return m.complete && m.naturalWidth ? m : null; };
  const F = { stand: DIR + 'march/full_right_web_1216_v1.png', push: DIR + 'march/touch_ready.png', april: DIR + 'april/normal.png' };
  Object.keys(F).forEach(k => N1.img(F[k]));
  function shadow(c, x, y, w) { c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x, y + 1, w, 5, 0, 0, TAU); c.fill(); }
  N1.stand = function (c, x, footY, h, o) {
    o = o || {}; const m = N1.img(F.stand); if (!m) return; const k = h / 700;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      shadow(c, x, footY, h * 0.13); c.translate(x, footY); c.rotate(o.tilt || 0); if (o.flip) c.scale(-1, 1);
      c.drawImage(m, -78 * k, -699 * k, 138 * k, h);
    });
  };
  /* touch_ready.png（208×472）：左腿、右腿沿原圖兩腿之間切開，繞髖部擺動，當作走路 */
  const PCX = 72, HIP = 293;
  N1.reach = h => (199 - PCX) * h / 472;
  N1.handH = h => (468 - 172) * h / 472;
  const LEG = [
    { hx: 42, p: [[0, 288], [66, 288], [66, 432], [72, 440], [79, 456], [79, 472], [0, 472]] },
    { hx: 86, p: [[62, 288], [107, 288], [107, 325], [160, 325], [160, 472], [80, 472], [79, 456], [72, 440], [66, 432], [66, 330]] }
  ];
  N1.pusher = function (c, x, footY, h, o) {
    o = o || {}; const m = N1.img(F.push); if (!m) return; const k = h / 472;
    const stride = h * 0.46, sw = o.walk == null ? 0 : Math.sin(o.walk / stride * Math.PI) * 0.2 * (o.gait == null ? 1 : o.gait);
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      shadow(c, x, footY, h * 0.2); c.translate(x, footY); if (o.flip) c.scale(-1, 1); c.scale(k, k); c.translate(-PCX, -468 + Math.abs(sw) * 14);
      LEG.forEach((L, i) => {
        c.save(); c.translate(L.hx, HIP); c.rotate(i ? sw : -sw); c.translate(-L.hx, -HIP);
        c.beginPath(); L.p.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.clip(); c.drawImage(m, 0, 0); c.restore();
      });
      c.beginPath(); c.rect(0, 0, 210, HIP + 1); c.rect(107, HIP, 60, 33); c.clip(); c.drawImage(m, 0, 0);
    });
  };
  N1.april = function (c, x, y, h, o) {
    o = o || {}; const m = N1.img(F.april); if (!m) return; const k = h / 286;
    N1.withA(c, o.a == null ? 1 : o.a, () => c.drawImage(m, x - 84 * k, y - h, 181 * k, h));
  };

  /* ═══ 物體 ═══ */
  function wheel(c, x, y, r, ang) {
    c.save(); c.translate(x, y); c.fillStyle = '#20262b'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#59646b'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#dbe3e6'; c.beginPath(); c.arc(0, 0, r * 0.58, 0, TAU); c.fill(); c.rotate(ang); c.strokeStyle = '#4a535a'; c.lineWidth = r * 0.2;
    c.beginPath(); for (let i = 0; i < 3; i++) { const q = i * TAU / 3; c.moveTo(0, 0); c.lineTo(Math.cos(q) * r * 0.55, Math.sin(q) * r * 0.55); } c.stroke(); c.restore();
  }
  N1.wheel = wheel;
  /* 購物車：局部座標 把手 (0,-150)、車長 190；o.k＝縮放 */
  N1.cart = function (c, x, y, o) {
    o = o || {}; const k = o.k || 1, R = 13;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, y); c.scale(k, k); shadow(c, 100, 0, 84); c.lineCap = 'round'; c.lineJoin = 'round';
      const st = (col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(); c.stroke(); };
      st('#8f9ea4', 6, () => { c.moveTo(30, -118); c.lineTo(48, -34); c.lineTo(160, -26); c.moveTo(52, -60); c.lineTo(160, -26); });
      const g = c.createLinearGradient(0, -130, 0, -56); g.addColorStop(0, 'rgba(226,236,240,0.30)'); g.addColorStop(1, 'rgba(150,170,178,0.42)');
      c.fillStyle = g; c.beginPath(); c.moveTo(24, -124); c.lineTo(190, -112); c.lineTo(168, -58); c.lineTo(46, -58); c.closePath(); c.fill();
      st('rgba(214,226,231,0.75)', 2, () => {
        for (let i = 1; i < 9; i++) { const q = i / 9; c.moveTo(24 + 166 * q, -124 + 12 * q); c.lineTo(46 + 122 * q, -58); }
        for (let i = 1; i < 4; i++) { const q = i / 4; c.moveTo(24 + 22 * q, -124 + 66 * q); c.lineTo(190 - 22 * q, -112 + 54 * q); }
      });
      st('#dbe3e6', 4.5, () => { c.moveTo(24, -124); c.lineTo(190, -112); c.lineTo(168, -58); c.lineTo(46, -58); c.closePath(); });
      st('#dbe3e6', 5, () => { c.moveTo(24, -124); c.lineTo(3, -148); }); st('#ff4d4d', 10, () => { c.moveTo(1, -156); c.lineTo(4, -142); });
      const an = (o.dist || 0) / (R * k); [58, 150].forEach(q => { st('#8f9ea4', 4, () => { c.moveTo(q, -30); c.lineTo(q, -R); }); wheel(c, q, -R, R, an); });
    });
  };
  /* 平板推車：把手 (0,-84)、車長 132；full 時載三桶水 */
  N1.trolley = function (c, x, y, o) {
    o = o || {}; const k = o.k || 1, R = 10;
    N1.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, y); c.scale(k, k); shadow(c, 70, 0, 66);
      if (o.full) [22, 59, 96].forEach(q => {
        const g = c.createLinearGradient(q, 0, q + 34, 0); g.addColorStop(0, '#7cc4e0'); g.addColorStop(0.35, '#c3eaf7'); g.addColorStop(1, '#4b93b3');
        c.fillStyle = g; W5.rr(c, q, -84, 34, 57, 7); c.fill(); c.strokeStyle = '#2f6f8c'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#e8f7fc'; W5.rr(c, q + 10, -95, 14, 12, 3); c.fill(); c.strokeStyle = 'rgba(47,111,140,0.7)'; c.beginPath(); c.moveTo(q + 3, -64); c.lineTo(q + 31, -64); c.moveTo(q + 3, -46); c.lineTo(q + 31, -46); c.stroke();
      });
      c.strokeStyle = '#c3cfd3'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -24); c.lineTo(3, -88); c.stroke();
      c.strokeStyle = COL.red; c.lineWidth = 9; c.beginPath(); c.moveTo(2, -94); c.lineTo(4, -80); c.stroke();
      c.fillStyle = '#8f9ea4'; W5.rr(c, 6, -28, 128, 9, 3); c.fill(); c.fillStyle = '#dbe3e6'; c.fillRect(8, -28, 124, 2.5);
      const an = (o.dist || 0) / (R * k); [30, 112].forEach(q => wheel(c, q, -R, R, an));
    });
  };
  N1.ball = (c, x, y, r, col, a) => N1.withA(c, a == null ? 1 : a, () => W5.ball(c, x, y, r, col));
})(window);
