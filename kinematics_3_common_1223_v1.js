/* ==================================================================
   kinematics_3_common_1223_v1.js ｜ 加速度單元 10 支動畫共用的畫法（window.K3）
   依賴 work_5_kit_1103_v1.js（W5）。之後的動畫只能在檔尾「追加」函式，不改既有簽名。

   ── 速查 ──（a＝透明度 0..1；角度為弧度；座標皆為畫布 px）
   常數   K3.VEL（速度＝青）K3.ACC（加速度／速度改變量＝黃）K3.RED K3.BLUE（紅車、藍車）
          K3.TITLE_Y(42) K3.CAP_Y(506)：頂端主標、底部結論的 y
   文字   K3.L(zh,en)  K3.T(c,a,str,x,y,col,size,align,mono)  K3.P(…同左，圓角底板)
          K3.title(c,a,str,col)  K3.caption(c,a,str,col,y)  K3.withA(c,a,fn)  K3.num(v,位數)（負號用 −）
   時間   K3.fin(s,n,t,d)（第 n 步第 t 秒起用 d 秒淡入，之後的步維持 1） K3.run(s,n,t0,T,rate)
          （第 n 步第 t0 秒起開始的「物理時間」，夾在 0..T；rate＝每動畫秒走幾物理秒，預設 1）
   公式   K3.x(v0,a,t)＝v0 t＋½at²　K3.v(v0,a,t)＝v0＋at
   背景   K3.board(c)（淡方格）  K3.road(c,x0,x1,y,o)（側視路面，y＝輪胎接觸面；o:{h,tilt 繞 (x0,y) 旋轉}）
          K3.panel(c,x,y,w,h,o)（圓角底板；o:{col,lw,fill,a}）
   車     K3.car(c,x,y,o)（側視，x＝車身中心、y＝輪胎著地面；o:{len 車長(100),col,dist 已走 px（輪子轉角）,
          tilt,brake 0..1,flip,a}）；車高約 0.36×len
          K3.carTop(c,x,y,ang,o)（俯視；o:{len(70),col,a}）
   箭頭   K3.vec(c,x,y,dx,dy,col,o)（從 (x,y) 出發的向量，o:{a,lw}；很短時箭頭頭部自動縮小、長度仍準確）
   打點   K3.dot(c,x,y,col,o)（o:{r(7),a,pop 0..1 剛落下的彈跳}）
          K3.gap(c,x0,x1,y,str,o)（兩點間距：雙向細線＋中央文字；o:{a,col,size,dy}）
   座標圖 K3.graph(c,o) → G{X(t),Y(v),x,y,w,h}；o:{x,y 左下角, w,h, tmax,tstep, ymin(0),ymax,ystep, xl,yl 軸名,
          col,a, ticks(true) 刻度數字, size(22), xlab:'below'|'end'}
          K3.plot(c,G,f,t0,t1,col,o)（沿函式畫線；o:{lw,a,dash}）  K3.pt(c,G,t,v,col,o)（圖上的圓點）
          K3.under(c,G,f,t0,t1,col,a)（線下面積著色）
   儀表   K3.clock(c,x,y,t,o)（圓鐘＋「2.0 s」；x,y＝鐘面中心；o:{r(18),max 一圈幾秒(預設 10),digits,a}）
          K3.speedo(c,x,y,v,o)（半圓速度表；o:{r(60),max,step,unit,a}）
   人物   K3.march(c,pose,x,footY,h,o)（h＝畫多高；pose：running｜stand（全身朝右）｜normal（半身）…；o:{flip,a}）
          K3.badge(c,x,y,r,o)（March 頭像圓形徽章；o:{col,name 名牌文字,a}）
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const K3 = root.K3 = root.K3 || {};
  const TAU = Math.PI * 2, COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, mix = W5.mix;

  K3.VEL = COL.teal; K3.ACC = COL.yellow; K3.RED = '#ff4d4d'; K3.BLUE = '#4dd2ff';
  K3.TITLE_Y = 42; K3.CAP_Y = 506;
  const INK = '#0b1a15';

  /* ═══ 文字 ═══ */
  K3.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  K3.withA = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  K3.T = function (c, a, str, x, y, col, size, align, mono) { let w = 0; K3.withA(c, a, () => { w = W5.label(c, str, x, y, col || COL.white, size || 22, align, mono); }); return w; };
  K3.P = function (c, a, str, x, y, col, size, align, mono) { let r = null; K3.withA(c, a, () => { r = W5.pill(c, str, x, y, col || COL.white, size || 22, align, mono); }); return r; };
  K3.title = (c, a, str, col) => K3.P(c, a, str, 480, K3.TITLE_Y, col || COL.white, 24);
  K3.caption = (c, a, str, col, y) => K3.P(c, a, str, 480, y == null ? K3.CAP_Y : y, col || COL.yellow, 24);
  K3.num = (v, d) => { const t = Math.abs(v).toFixed(d || 0); return (v < 0 && +t !== 0 ? '−' : '') + t; };

  /* ═══ 時間與公式 ═══ */
  K3.fin = (s, n, t, d) => (s.n > n ? 1 : s.n < n ? 0 : ease((s.u - t) / (d || 0.5)));
  K3.run = (s, n, t0, T, rate) => (s.n > n ? T : s.n < n ? 0 : Math.max(0, Math.min(T, (s.u - t0) * (rate || 1))));
  K3.x = (v0, a, t) => v0 * t + 0.5 * a * t * t;
  K3.v = (v0, a, t) => v0 + a * t;

  /* ═══ 背景 ═══ */
  K3.board = function (c) {
    const g = c.createRadialGradient(480, 250, 40, 480, 250, 600);
    g.addColorStop(0, 'rgba(51,204,153,0.09)'); g.addColorStop(1, 'rgba(51,204,153,0)');
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.035)'; c.lineWidth = 1; c.beginPath();
    for (let x = 40; x < 960; x += 40) { c.moveTo(x, 5); c.lineTo(x, 540); }
    for (let y = 40; y < 540; y += 40) { c.moveTo(0, y); c.lineTo(960, y); }
    c.stroke(); c.restore();
  };
  K3.panel = function (c, x, y, w, h, o) {
    o = o || {};
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      W5.rr(c, x, y, w, h, 14); c.fillStyle = o.fill || 'rgba(23,51,42,0.9)'; c.fill();
      c.lineWidth = o.lw || 2; c.strokeStyle = o.col || 'rgba(163,184,176,0.45)'; c.stroke();
    });
  };
  K3.road = function (c, x0, x1, y, o) {
    o = o || {}; const h = o.h || 16;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x0, y); c.rotate(o.tilt || 0);
      const w = (x1 - x0) / Math.cos(o.tilt || 0), g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#5d686c'); g.addColorStop(1, '#3b4549');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#aeb9bb'; c.fillRect(0, 0, w, 2);
    });
  };

  /* ═══ 車 ═══ */
  function wheel(c, x, y, r, ang) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#20262b'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = '#4a535a'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#dbe3e6'; c.beginPath(); c.arc(0, 0, r * 0.64, 0, TAU); c.fill();
    c.rotate(ang); c.fillStyle = '#59646b';
    for (let i = 0; i < 5; i++) {                        /* 五個輪輻間的鏤空：看得出在轉 */
      c.rotate(TAU / 5); c.beginPath(); c.moveTo(r * 0.16, 0);
      c.arc(0, 0, r * 0.54, -0.4, 0.4); c.closePath(); c.fill();
    }
    c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(0, 0, r * 0.15, 0, TAU); c.fill();
    c.restore();
  }
  K3.car = function (c, x, y, o) {
    o = o || {}; const len = o.len || 100, k = len / 200, col = o.col || K3.RED, R = 18;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, y); c.rotate(o.tilt || 0); if (o.flip) c.scale(-1, 1); c.scale(k, k); c.translate(-100, -72);
      /* 局部座標：車長 0..200、地面 y=72、車頭朝右 */
      c.fillStyle = 'rgba(11,26,21,0.5)'; c.beginPath(); c.ellipse(100, 72, 98, 5, 0, 0, TAU); c.fill();
      const body = c.createLinearGradient(0, 4, 0, 62);
      body.addColorStop(0, mix(col, '#ffffff', 0.38)); body.addColorStop(0.5, col); body.addColorStop(1, mix(col, INK, 0.45));
      c.beginPath(); c.moveTo(5, 58);
      c.bezierCurveTo(1, 50, 2, 37, 8, 31); c.quadraticCurveTo(24, 27, 40, 26);
      c.bezierCurveTo(52, 12, 64, 3, 84, 3); c.bezierCurveTo(110, 2, 122, 11, 139, 27);
      c.bezierCurveTo(163, 29, 185, 33, 193, 41); c.bezierCurveTo(199, 47, 199, 53, 196, 58);
      c.quadraticCurveTo(194, 61, 188, 61); c.lineTo(12, 61); c.quadraticCurveTo(7, 61, 5, 58); c.closePath();
      c.fillStyle = body; c.fill(); c.strokeStyle = mix(col, INK, 0.6); c.lineWidth = 2; c.stroke();
      /* 車窗 */
      const gl = c.createLinearGradient(0, 8, 0, 28); gl.addColorStop(0, '#d9f2fa'); gl.addColorStop(1, '#5c8494');
      c.fillStyle = gl;
      c.beginPath(); c.moveTo(48, 27); c.bezierCurveTo(58, 14, 68, 9, 85, 9); c.lineTo(87, 27); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(93, 9); c.bezierCurveTo(109, 9, 117, 15, 129, 27); c.lineTo(94, 27); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(64, 24); c.lineTo(73, 12); c.moveTo(103, 24); c.lineTo(108, 14); c.stroke();
      /* 腰線、車門、把手、側裙 */
      c.strokeStyle = mix(col, INK, 0.5); c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(90, 28); c.lineTo(91, 57); c.moveTo(134, 29); c.quadraticCurveTo(138, 44, 130, 57); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(12, 34); c.quadraticCurveTo(100, 28, 184, 38); c.stroke();
      c.fillStyle = '#f6f3ea'; c.fillRect(97, 36, 10, 3);
      /* 燈 */
      c.fillStyle = '#fff3b8'; c.beginPath(); c.moveTo(182, 39); c.quadraticCurveTo(193, 41, 196, 49); c.lineTo(185, 47); c.closePath(); c.fill();
      const b = o.brake || 0;
      c.fillStyle = mix('#a02a2a', '#ff5a4a', b); W5.rr(c, 3, 34, 9, 11, 3); c.fill();
      if (b > 0.02) W5.glow(c, 5, 39, 34, '#ff5a4a', 0.75 * b);
      /* 輪拱與輪子 */
      c.fillStyle = INK;
      [42, 157].forEach(wx => { c.beginPath(); c.arc(wx, 54, R + 4, Math.PI, 0); c.lineTo(wx + R + 4, 61); c.lineTo(wx - R - 4, 61); c.closePath(); c.fill(); });
      const ang = (o.dist || 0) / (R * k);
      [42, 157].forEach(wx => wheel(c, wx, 54, R, ang));
    });
  };
  K3.carTop = function (c, x, y, ang, o) {
    o = o || {}; const k = (o.len || 70) / 100, col = o.col || K3.RED;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, y); c.rotate(ang); c.scale(k, k);
      c.fillStyle = '#20262b'; [[-30, -25], [30, -25], [-30, 18], [30, 18]].forEach(p => { W5.rr(c, p[0] - 9, p[1], 18, 7, 3); c.fill(); });
      const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, mix(col, INK, 0.3)); g.addColorStop(0.5, mix(col, '#ffffff', 0.25)); g.addColorStop(1, mix(col, INK, 0.3));
      c.beginPath(); c.moveTo(-46, -17); c.quadraticCurveTo(-44, -22, -36, -22); c.lineTo(28, -22); c.bezierCurveTo(46, -21, 50, -12, 50, 0);
      c.bezierCurveTo(50, 12, 46, 21, 28, 22); c.lineTo(-36, 22); c.quadraticCurveTo(-44, 22, -46, 17); c.closePath();
      c.fillStyle = g; c.fill(); c.strokeStyle = mix(col, INK, 0.6); c.lineWidth = 2; c.stroke();
      c.fillStyle = '#9fcbda';
      c.beginPath(); c.moveTo(10, -16); c.quadraticCurveTo(24, -12, 24, 0); c.quadraticCurveTo(24, 12, 10, 16); c.lineTo(5, 13); c.lineTo(5, -13); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-34, -14); c.lineTo(-25, -12); c.lineTo(-25, 12); c.lineTo(-34, 14); c.closePath(); c.fill();
      c.fillStyle = '#fff3b8'; [-17, 11].forEach(q => { W5.rr(c, 40, q, 7, 6, 2); c.fill(); });
      c.fillStyle = '#c23434'; [-17, 11].forEach(q => { W5.rr(c, -46, q, 5, 6, 2); c.fill(); });
    });
  };

  /* ═══ 向量、打點 ═══ */
  K3.vec = function (c, x, y, dx, dy, col, o) {
    o = o || {}; const L = Math.hypot(dx, dy); if (L < 1) return;
    K3.withA(c, o.a == null ? 1 : o.a, () => W5.arrow(c, x, y, x + dx, y + dy, col, o.lw || 6, Math.min(20, L * 0.75)));
  };
  K3.dot = function (c, x, y, col, o) {
    o = o || {}; const p = o.pop == null ? 1 : clamp01(o.pop), r = (o.r || 7) * (1 + 0.8 * Math.sin(p * Math.PI));
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#f6f3ea'; c.stroke();
    });
  };
  K3.gap = function (c, x0, x1, y, str, o) {
    o = o || {}; const col = o.col || COL.white, size = o.size || 22;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      const w = W5.tw(c, str, size) / 2 + 8, m = (x0 + x1) / 2;
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
      c.moveTo(x0, y - 7); c.lineTo(x0, y + 7); c.moveTo(x1, y - 7); c.lineTo(x1, y + 7);
      if (m - w > x0 + 3) { c.moveTo(x0, y); c.lineTo(m - w, y); c.moveTo(m + w, y); c.lineTo(x1, y); }
      c.stroke(); W5.label(c, str, m, y + (o.dy || 0), col, size);
    });
  };

  /* ═══ 座標圖 ═══ */
  K3.graph = function (c, o) {
    const ymin = o.ymin || 0, size = o.size || 22, ticks = o.ticks !== false, col = o.col || COL.white;
    const G = { x: o.x, y: o.y, w: o.w, h: o.h, tmax: o.tmax, ymin, ymax: o.ymax,
      X: t => o.x + o.w * t / o.tmax, Y: v => o.y - o.h * (v - ymin) / (o.ymax - ymin) };
    const dec = q => (Math.abs(q % 1) > 1e-6 ? 1 : 0);
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.fillStyle = 'rgba(11,26,21,0.55)'; c.fillRect(o.x, o.y - o.h, o.w, o.h);
      c.strokeStyle = 'rgba(163,184,176,0.24)'; c.lineWidth = 1; c.beginPath();
      const nt = Math.round(o.tmax / o.tstep), ny = Math.round((o.ymax - ymin) / o.ystep);
      for (let i = 1; i <= nt; i++) { const X = G.X(i * o.tstep); c.moveTo(X, o.y); c.lineTo(X, o.y - o.h); }
      for (let i = 0; i <= ny; i++) { const Y = G.Y(ymin + i * o.ystep); c.moveTo(o.x, Y); c.lineTo(o.x + o.w, Y); }
      c.stroke();
      const y0 = G.Y(0);
      W5.arrow(c, o.x, o.y, o.x, o.y - o.h - 16, col, 2.5, 11); W5.arrow(c, o.x, y0, o.x + o.w + 16, y0, col, 2.5, 11);
      if (ticks) {
        for (let i = 0; i <= nt; i++) { const t = i * o.tstep; W5.label(c, K3.num(t, dec(o.tstep)), G.X(t), o.y + 18, COL.dim, size, 'center', true); }
        for (let i = 0; i <= ny; i++) { const v = ymin + i * o.ystep; W5.label(c, K3.num(v, dec(o.ystep)), o.x - 9, G.Y(v), COL.dim, size, 'right', true); }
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
  K3.plot = function (c, G, f, t0, t1, col, o) {
    o = o || {}; if (t1 <= t0) return;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.strokeStyle = col; c.lineWidth = o.lw || 5; c.lineCap = 'round'; c.lineJoin = 'round'; if (o.dash) c.setLineDash(o.dash);
      c.beginPath(); trace(c, G, f, t0, t1); c.stroke();
    });
  };
  K3.under = function (c, G, f, t0, t1, col, a) {
    if (t1 <= t0) return;
    K3.withA(c, a == null ? 0.35 : a, () => { c.fillStyle = col; c.beginPath(); c.moveTo(G.X(t0), G.Y(0)); for (let i = 0; i <= 80; i++) { const t = t0 + (t1 - t0) * i / 80; c.lineTo(G.X(t), G.Y(f(t))); } c.lineTo(G.X(t1), G.Y(0)); c.closePath(); c.fill(); });
  };
  K3.pt = (c, G, t, v, col, o) => K3.dot(c, G.X(t), G.Y(v), col, o);

  /* ═══ 儀表 ═══ */
  K3.clock = function (c, x, y, t, o) {
    o = o || {}; const r = o.r || 18;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.fillStyle = COL.white; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#8aa39a'; c.stroke();
      const an = TAU * t / (o.max || 10) - Math.PI / 2;
      c.fillStyle = 'rgba(255,128,64,0.35)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 3, -Math.PI / 2, an); c.closePath(); c.fill();
      c.strokeStyle = '#17332a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 5), y + Math.sin(an) * (r - 5)); c.stroke();
      W5.label(c, K3.num(t, o.digits == null ? 1 : o.digits) + ' s', x + r + 10, y, COL.white, 24, 'left', true);
    });
  };
  K3.speedo = function (c, x, y, v, o) {
    o = o || {}; const r = o.r || 60, max = o.max || 100, step = o.step || max / 5;
    const an = q => Math.PI * (1 + clamp01(q / max));
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.fillStyle = 'rgba(11,26,21,0.92)'; c.beginPath(); c.arc(x, y, r + 9, Math.PI, 0); c.closePath(); c.fill();
      c.lineCap = 'butt'; c.lineWidth = 9; c.strokeStyle = '#2d5146'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke();
      c.strokeStyle = K3.VEL; c.beginPath(); c.arc(x, y, r, Math.PI, an(v)); c.stroke();
      c.strokeStyle = COL.white; c.lineWidth = 2;
      for (let q = 0; q <= max + 1e-6; q += step) { const A = an(q); c.beginPath(); c.moveTo(x + Math.cos(A) * (r - 12), y + Math.sin(A) * (r - 12)); c.lineTo(x + Math.cos(A) * (r - 4), y + Math.sin(A) * (r - 4)); c.stroke(); }
      const A = an(v); c.strokeStyle = COL.coral; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(A) * (r - 14), y + Math.sin(A) * (r - 14)); c.stroke();
      c.fillStyle = COL.white; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill();
      W5.label(c, K3.num(v, o.digits || 0) + ' ' + (o.unit || 'm/s'), x, y + 24, K3.VEL, 24, 'center', true);
    });
  };

  /* ═══ 人物（透明底圖檔；foot＝鞋底在圖裡的 y、cx＝身體中線） ═══ */
  const DIR = 'assets/characters/march/';
  K3.POSE = {
    running: { f: 'running.png', w: 357, h: 349, foot: 347, cx: 215 },
    stand:   { f: 'full_right_web_1216_v1.png', w: 138, h: 700, foot: 699, cx: 69 },
    normal:  { f: 'normal.png', w: 207, h: 316, foot: 315, cx: 103 }
  };
  const IMG = {};
  K3.img = function (src) { let m = IMG[src]; if (!m) { m = IMG[src] = new Image(); m.src = src; } return m.complete && m.naturalWidth ? m : null; };
  ['running', 'stand', 'normal'].forEach(p => K3.img(DIR + K3.POSE[p].f));
  K3.march = function (c, pose, x, footY, h, o) {
    o = o || {}; const P = K3.POSE[pose], m = P && K3.img(DIR + P.f); if (!m) return;
    const k = h / P.h;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, footY); if (pose !== 'normal') { c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(0, 1, h * 0.24, 5, 0, 0, TAU); c.fill(); }
      if (o.flip) c.scale(-1, 1); c.drawImage(m, -P.cx * k, -P.foot * k, P.w * k, h);
    });
  };
  K3.badge = function (c, x, y, r, o) {
    o = o || {}; const m = K3.img(DIR + 'normal.png'), col = o.col || COL.teal;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#e8f2ee'; c.fill(); c.clip();
      if (m) { const k = r * 2 / 175; c.drawImage(m, x - 103 * k, y - r + 4 * k, 207 * k, 316 * k); }
      c.restore(); c.lineWidth = 3; c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      if (o.name) W5.pill(c, o.name, x, y + r + 20, col, 22);
    });
  };
})(window);

/* ══════════════════════════════════════════════════════════════════
   追加一（avg／inst 用）
   K3.kart(c,x,y,o)            側視卡丁車＋戴安全帽的車手；參數同 K3.car（len 預設 110；高約 0.42×len）
   K3.math(c,a,str,x,y,col,size,align) → 寬度；一行算式，str 可為字串或 [[字串,色],…]，「_{…}」＝下標（下標不小於 22px）
   K3.frac(c,a,num,den,x,y,col,size)   → 寬度；分式，x＝左端、y＝分數線；num／den 同 K3.math 的 str
   ══════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const K3 = root.K3; if (!K3) return;
  const TAU = Math.PI * 2, COL = W5.COL, mix = W5.mix, INK = '#0b1a15';

  function kwheel(c, x, y, r, ang) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#20262b'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = '#59646b'; c.stroke();
    c.fillStyle = '#dbe3e6'; c.beginPath(); c.arc(0, 0, r * 0.55, 0, TAU); c.fill();
    c.rotate(ang); c.fillStyle = '#59646b';
    for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(r * 0.12, 0); c.arc(0, 0, r * 0.46, -0.62, 0.62); c.closePath(); c.fill(); }
    c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(0, 0, r * 0.14, 0, TAU); c.fill(); c.restore();
  }
  K3.kart = function (c, x, y, o) {
    o = o || {}; const len = o.len || 110, k = len / 200, col = o.col || K3.RED, R = 19;
    K3.withA(c, o.a == null ? 1 : o.a, () => {
      c.translate(x, y); c.rotate(o.tilt || 0); if (o.flip) c.scale(-1, 1); c.scale(k, k); c.translate(-100, -72);
      const edge = mix(col, INK, 0.6), poly = (f, st, fn) => { c.beginPath(); fn(); c.closePath(); c.fillStyle = f; c.fill(); if (st) { c.strokeStyle = st; c.lineWidth = 2; c.stroke(); } };
      c.lineJoin = 'round';
      c.fillStyle = 'rgba(11,26,21,0.5)'; c.beginPath(); c.ellipse(100, 72, 98, 5, 0, 0, TAU); c.fill();
      /* 引擎與椅背 */
      c.fillStyle = '#7d8a90'; W5.rr(c, 24, 28, 26, 24, 4); c.fill(); c.fillStyle = '#4a535a'; [32, 37, 42].forEach(q => c.fillRect(27, q, 20, 2.5));
      poly('#2f383d', '#59646b', () => { c.moveTo(52, 58); c.lineTo(46, 18); c.quadraticCurveTo(47, 12, 54, 13); c.lineTo(68, 56); });
      /* 車手：賽車服上身＋安全帽（手被車身前罩擋住） */
      poly('#e8eef0', '#8aa39a', () => { c.moveTo(60, 58); c.bezierCurveTo(52, 36, 54, 16, 70, 11); c.bezierCurveTo(86, 12, 96, 26, 112, 38); c.lineTo(118, 58); });
      c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(70, 17); c.quadraticCurveTo(80, 32, 98, 42); c.stroke();
      poly(mix(col, '#ffffff', 0.12), edge, () => { c.moveTo(60, 6); c.bezierCurveTo(54, -20, 74, -32, 88, -27); c.bezierCurveTo(101, -23, 104, -8, 99, 4); c.quadraticCurveTo(94, 12, 82, 12); c.lineTo(68, 12); c.quadraticCurveTo(62, 12, 60, 6); });
      poly('#5c8494', '#17332a', () => { c.moveTo(82, -16); c.lineTo(101, -14); c.quadraticCurveTo(104, -7, 100, 0); c.lineTo(83, -3); });
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(88, -12); c.lineTo(97, -11); c.stroke();
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, -12); c.quadraticCurveTo(68, -23, 80, -25); c.stroke();
      /* 底盤、前罩、側箱 */
      c.fillStyle = '#4a535a'; W5.rr(c, 20, 55, 160, 7, 3); c.fill();
      const g = c.createLinearGradient(0, 24, 0, 62); g.addColorStop(0, mix(col, '#ffffff', 0.4)); g.addColorStop(0.5, col); g.addColorStop(1, mix(col, INK, 0.4));
      poly(g, edge, () => { c.moveTo(108, 58); c.lineTo(108, 32); c.quadraticCurveTo(112, 24, 122, 27); c.bezierCurveTo(146, 34, 180, 42, 197, 54); c.quadraticCurveTo(199, 62, 190, 63); c.lineTo(112, 63); });
      poly(g, edge, () => { c.moveTo(62, 45); c.lineTo(116, 41); c.quadraticCurveTo(126, 50, 124, 63); c.lineTo(66, 63); c.quadraticCurveTo(58, 56, 62, 45); });
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(68, 49); c.lineTo(113, 45); c.moveTo(118, 32); c.quadraticCurveTo(150, 39, 178, 48); c.stroke();
      const ang = (o.dist || 0) / (R * k); kwheel(c, 38, 53, R, ang); kwheel(c, 160, 53, R, ang);
    });
  };

  /* 算式 */
  function toks(str, col) {
    const out = [];
    (typeof str === 'string' ? [[str, col]] : str).forEach(p => p[0].split(/(_\{[^}]*\})/).forEach(q => {
      if (q) out.push(q[0] === '_' && q[1] === '{' ? { s: q.slice(2, -1), sub: true, col: p[1] || col } : { s: q, col: p[1] || col });
    }));
    return out;
  }
  const sz = (t, size) => (t.sub ? Math.max(22, Math.round(size * 0.62)) : size);
  const wid = (c, T, size) => T.reduce((w, t) => w + W5.tw(c, t.s, sz(t, size)) + (t.sub ? 3 : 0), 0);
  K3.math = function (c, a, str, x, y, col, size, align) {
    size = size || 30; const T = toks(str, col || COL.white), w = wid(c, T, size);
    let q = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    K3.withA(c, a, () => T.forEach(t => { q += W5.label(c, t.s, q, y + (t.sub ? size * 0.32 : 0), t.col, sz(t, size), 'left') + (t.sub ? 3 : 0); }));
    return w;
  };
  K3.frac = function (c, a, num, den, x, y, col, size) {
    size = size || 30; col = col || COL.white;
    const w = Math.max(wid(c, toks(num, col), size), wid(c, toks(den, col), size)) + 20;
    K3.withA(c, a, () => {
      c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
      K3.math(c, 1, num, x + w / 2, y - size * 0.82, col, size, 'center'); K3.math(c, 1, den, x + w / 2, y + size * 0.78, col, size, 'center');
    });
    return w;
  };
})(window);
