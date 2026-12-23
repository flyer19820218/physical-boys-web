/* ==================================================================
   kinematics_2_common_1223_v1.js ｜ 平均速率、速度與 V-T 圖 共用畫法（window.K2）
   依賴：work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）→ 本檔 → 各動畫檔。
   之後的動畫只能「新增」函式，不改既有函式的簽名。
   顏色語意：甲 綠 #33cc99｜乙 青 #4dd2ff｜丙 珊瑚 #ff8040｜速度線 珊瑚｜位置線 青｜重點 黃
     K2.L(zh,en)                    依目前語言回傳文字
     K2.text(c,str,x,y,o)           o:{color,size(24，最小22),align('center'),a}
     K2.road(c,y,o)                 水平道路（地面線在 y）。o:{x0,x1,a}
     K2.car(c,x,y,o)                側視小車，x＝車身中心、y＝輪胎著地線。o:{color,label,sc(1),flip(往左開),a}
     K2.walker(c,x,y,o)             March 側身走／跑（腳底在 y）。o:{sc(0.35),flip,phase(走路相位),a}
     K2.axes(c,box,o) → {X,Y}       座標軸。box={x,y,w,h}；o:{xmax,ymin(0),ymax,xt[],yt[],xlab,ylab,a}
     K2.plot(c,m,pts,o)             折線畫到時間 o.to 為止。o:{color,width(5),to,dot(true),a} → 目前端點 {x,y,v}
     K2.at(pts,t)                   折線在 t 的值
     K2.area(c,m,pts,t0,t1,o)       折線與時間軸所夾面積著色（正：o.color；負：o.neg）
     K2.vtrack(c,x,Y,vals,o)        把直路立起來看：路面線在 x、刻度 vals（m）寫在右邊，Y＝圖的縱軸換算（高度才會對齊）。o:{a}
     K2.climber(c,x,y,o)            March 站直在升降踏板上（踏板右端接路面線 x、腳底高度 y）。o:{h(84),a}
     K2.gauge(c,x,y,r,v,o)          指針式時速表，中心 (x,y)。o:{max(120),step(20),digits(true＝下方數字讀數),a}
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const TAU = Math.PI * 2, COL = W5.COL;
  const K2 = root.K2 = {};
  K2.C = { a: '#33cc99', b: '#4dd2ff', c: '#ff8040', v: '#ff8040', x: '#4dd2ff', key: '#ffe066', white: '#f6f3ea', muted: '#a3b8b0' };
  K2.L = (zh, en) => (typeof LANG !== 'undefined' && LANG === 'en') ? en : zh;
  function withA(c, a, fn) { if (a == null) a = 1; if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); }
  K2.withA = withA;
  K2.text = function (c, str, x, y, o) {
    o = o || {};
    withA(c, o.a, () => {
      c.font = '700 ' + Math.max(22, o.size || 24) + 'px "Noto Sans TC", sans-serif';
      c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.color || K2.C.white; c.fillText(str, x, y);
    });
  };
  K2.road = function (c, y, o) {
    o = o || {}; const x0 = o.x0 == null ? 40 : o.x0, x1 = o.x1 == null ? 920 : o.x1;
    withA(c, o.a, () => {
      c.fillStyle = 'rgba(246,243,234,0.07)'; c.fillRect(x0, y, x1 - x0, 14);
      c.strokeStyle = K2.C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    });
  };
  K2.car = function (c, x, y, o) {
    o = o || {}; const sc = o.sc || 1, col = o.color || K2.C.a;
    withA(c, o.a, () => {
      c.save(); c.translate(x, y); c.scale(sc, sc);
      c.save(); if (o.flip) c.scale(-1, 1);
      c.fillStyle = col;
      c.beginPath(); c.moveTo(-52, -14); c.lineTo(-52, -32); c.lineTo(-30, -36); c.lineTo(-18, -56); c.lineTo(18, -56); c.lineTo(34, -36); c.lineTo(52, -31); c.lineTo(52, -14); c.closePath(); c.fill();
      c.fillStyle = '#17332a';
      c.beginPath(); c.moveTo(-23, -37); c.lineTo(-14, -51); c.lineTo(-2, -51); c.lineTo(-2, -37); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(4, -51); c.lineTo(15, -51); c.lineTo(27, -37); c.lineTo(4, -37); c.closePath(); c.fill();
      c.fillStyle = '#ffe066'; c.fillRect(46, -28, 6, 7);
      [-30, 30].forEach(wx => { c.fillStyle = '#0b1a15'; c.beginPath(); c.arc(wx, -11, 11, 0, TAU); c.fill(); c.fillStyle = K2.C.muted; c.beginPath(); c.arc(wx, -11, 4, 0, TAU); c.fill(); });
      c.restore();
      if (o.label) K2.text(c, o.label, 0, -74, { color: col, size: 26 });
      c.restore();
    });
  };
  K2.walker = function (c, x, y, o) {
    o = o || {}; if (!root.M3) return;
    const bob = o.phase == null ? 0 : Math.abs(Math.sin(o.phase)) * 5;
    M3.march(c, 'running', x, y - bob, { sc: o.sc || 0.35, flip: o.flip, a: o.a });
  };
  K2.axes = function (c, box, o) {
    const xmax = o.xmax, ymin = o.ymin || 0, ymax = o.ymax;
    const X = t => box.x + box.w * t / xmax, Y = v => box.y + box.h - box.h * (v - ymin) / (ymax - ymin);
    withA(c, o.a, () => {
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(246,243,234,0.18)';
      (o.xt || []).forEach(t => { c.beginPath(); c.moveTo(X(t), box.y); c.lineTo(X(t), box.y + box.h); c.stroke(); });
      (o.yt || []).forEach(v => { c.beginPath(); c.moveTo(box.x, Y(v)); c.lineTo(box.x + box.w, Y(v)); c.stroke(); });
      c.lineWidth = 3; c.strokeStyle = K2.C.white;
      c.beginPath(); c.moveTo(box.x, box.y - 6); c.lineTo(box.x, box.y + box.h); c.moveTo(box.x, Y(0)); c.lineTo(box.x + box.w + 8, Y(0)); c.stroke();
      (o.yt || []).forEach(v => K2.text(c, String(v), box.x - 10, Y(v), { align: 'right', color: K2.C.muted, size: 22 }));
      (o.xt || []).forEach(t => { if (t) K2.text(c, String(t), X(t), Y(0) + 20, { color: K2.C.muted, size: 22 }); });
      if (o.ylab) K2.text(c, o.ylab, box.x - 8, box.y - 26, { align: 'left', size: 22 });
      if (o.xlab) K2.text(c, o.xlab, box.x + box.w + 14, Y(0) - 20, { align: 'right', size: 22 });
    });
    return { X, Y, box, xmax, ymin, ymax };
  };
  K2.at = function (pts, t) {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); }
    return pts[pts.length - 1][1];
  };
  K2.plot = function (c, m, pts, o) {
    o = o || {}; const end = pts[pts.length - 1][0], to = Math.max(pts[0][0], Math.min(end, o.to == null ? end : o.to)), v = K2.at(pts, to);
    withA(c, o.a, () => {
      c.strokeStyle = o.color || K2.C.key; c.lineWidth = o.width || 5; c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(m.X(pts[0][0]), m.Y(pts[0][1]));
      for (let i = 1; i < pts.length && pts[i][0] < to; i++) c.lineTo(m.X(pts[i][0]), m.Y(pts[i][1]));
      c.lineTo(m.X(to), m.Y(v)); c.stroke();
      if (o.dot !== false) { c.fillStyle = o.color || K2.C.key; c.beginPath(); c.arc(m.X(to), m.Y(v), 7, 0, TAU); c.fill(); }
    });
    return { x: m.X(to), y: m.Y(v), v };
  };
  K2.area = function (c, m, pts, t0, t1, o) {
    o = o || {}; if (t1 <= t0) return;
    withA(c, o.a, () => {
      const n = 160;
      for (let i = 0; i < n; i++) {
        const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, va = K2.at(pts, a), vb = K2.at(pts, b);
        c.fillStyle = W5.rgba((va + vb) >= 0 ? (o.color || K2.C.key) : (o.neg || K2.C.c), 0.38);
        c.beginPath(); c.moveTo(m.X(a), m.Y(0)); c.lineTo(m.X(a), m.Y(va)); c.lineTo(m.X(b) + 0.6, m.Y(vb)); c.lineTo(m.X(b) + 0.6, m.Y(0)); c.closePath(); c.fill();
      }
    });
  };
  K2.vtrack = function (c, x, Y, vals, o) {
    o = o || {}; const y0 = Y(vals[0]) + 40, y1 = Y(vals[vals.length - 1]) - 40;
    withA(c, o.a, () => {
      c.fillStyle = 'rgba(246,243,234,0.07)'; c.fillRect(x, y1, 14, y0 - y1);
      c.strokeStyle = K2.C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
      vals.forEach(v => { c.beginPath(); c.moveTo(x, Y(v)); c.lineTo(x + 14, Y(v)); c.stroke(); K2.text(c, v + ' m', x + 24, Y(v), { align: 'left', size: 22, color: K2.C.muted }); });
    });
  };
  const STAND = new Image(); STAND.src = 'assets/characters/march/full_front.png';
  K2.climber = function (c, x, y, o) {
    o = o || {}; const h = o.h || 84, w = h * 905 / 1506, cx = x - 36;
    withA(c, o.a, () => {
      c.fillStyle = K2.C.muted; c.fillRect(x - 68, y, 68, 7);
      if (STAND.complete && STAND.naturalWidth) c.drawImage(STAND, 81, 8, 905, 1506, cx - w / 2, y - h, w, h);
    });
  };
  K2.gauge = function (c, x, y, r, v, o) {
    o = o || {}; const max = o.max || 120, step = o.step || 20, ang = q => Math.PI * (0.75 + 1.5 * q / max);
    withA(c, o.a, () => {
      c.fillStyle = '#17332a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = K2.C.muted; c.lineWidth = 4; c.stroke();
      c.lineWidth = 8; c.strokeStyle = 'rgba(246,243,234,0.15)'; c.beginPath(); c.arc(x, y, r - 14, ang(0), ang(max)); c.stroke();
      c.strokeStyle = K2.C.key; c.beginPath(); c.arc(x, y, r - 14, ang(0), ang(v)); c.stroke();
      for (let q = 0; q <= max; q += step) {
        const a = ang(q), k = Math.cos(a), m = Math.sin(a);
        c.strokeStyle = K2.C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(x + k * (r - 10), y + m * (r - 10)); c.lineTo(x + k * (r - 24), y + m * (r - 24)); c.stroke();
        K2.text(c, String(q), x + k * (r - 44), y + m * (r - 44), { size: 22, color: K2.C.muted });
      }
      const a = ang(v), k = Math.cos(a), m = Math.sin(a), n = r - 66;
      c.fillStyle = K2.C.c; c.beginPath(); c.moveTo(x + k * n, y + m * n); c.lineTo(x - m * 7, y + k * 7); c.lineTo(x - k * 16, y - m * 16); c.lineTo(x + m * 7, y - k * 7); c.closePath(); c.fill();
      c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill();
      if (o.digits !== false) { K2.text(c, String(Math.round(v)), x, y + r * 0.46, { size: Math.max(30, r * 0.28), color: K2.C.key }); K2.text(c, 'km/hr', x, y + r * 0.46 + Math.max(26, r * 0.2), { size: 22, color: K2.C.muted }); }
    });
  };
})(window);
