/* newton_1｜uniform：冰面上的冰球，全程俯視。步 1 球桿推 0.8 秒（等加速）後離開；步 2 等速、每秒殘影等距；
   步 3 同時畫 v-t 圖（水平線）；步 4 球桿從側面短推 0.25 秒，速度多了側向分量，之後又是等速直線。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, V = 130, R = 21, X0 = 250, TP = 0.8, D0 = 0.5 * V * TP;

  function ice(c, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#3c6675'); g.addColorStop(1, '#2c505e'); c.fillStyle = g; c.fillRect(0, y0, 960, y1 - y0);
    c.save(); c.beginPath(); c.rect(0, y0, 960, y1 - y0); c.clip(); c.strokeStyle = 'rgba(227,246,252,0.13)'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 26; i++) { const x = W5.hash(i) * 960, y = y0 + W5.hash(i + 40) * (y1 - y0), a = W5.hash(i + 80) * 0.9 - 0.45, l = 30 + 60 * W5.hash(i + 9); c.moveTo(x, y); c.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); }
    c.stroke(); c.restore();
    c.fillStyle = '#e3f6fc'; c.fillRect(0, y0, 960, 3); c.fillRect(0, y1 - 3, 960, 3);
  }
  function puck(c, x, y, a) {
    N1.withA(c, a == null ? 1 : a, () => {
      c.fillStyle = 'rgba(11,26,21,0.4)'; c.beginPath(); c.arc(x + 3, y + 4, R, 0, 7); c.fill();
      const g = c.createRadialGradient(x - 7, y - 8, 2, x, y, R); g.addColorStop(0, '#59646b'); g.addColorStop(1, '#20262b'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#ffb27a'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.beginPath(); c.arc(x, y, R * 0.62, 0, 7); c.stroke();
    });
  }
  /* 正上方俯視的球員與球桿。(x,y)＝桿刃推球面的中點，ang＝推的方向。
     局部座標：+x＝推的方向；桿刃立在冰上，俯視是沿 y 的窄長條；桿身從後跟 (−3,17) 斜向後方接到兩個手套；球員面向 +x。 */
  const NAVY = '#2f5fa8', NAVY2 = '#234a86', GLOVE = '#f2d7a0';
  function player(c, sh) {
    const f = q => (sh ? '#23434f' : q), line = (col, w, p) => { c.strokeStyle = f(col); c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
    const oval = (x, y, a, b, r, col, ed) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = f(col); c.fill(); if (!sh) { c.strokeStyle = ed; c.lineWidth = 2; c.stroke(); } };
    c.lineCap = 'round'; c.lineJoin = 'round';
    /* 桿刃（貼膠帶、略帶弧度）與桿身 */
    const blade = () => { c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(-5, 0, -3, 17); };
    c.strokeStyle = f('#20262b'); c.lineWidth = 6; blade(); c.stroke();
    if (!sh) { c.strokeStyle = '#8f9ea4'; c.lineWidth = 6; c.lineCap = 'butt'; c.setLineDash([2, 5]); blade(); c.stroke(); c.setLineDash([]); c.lineCap = 'round'; }
    line('#6f4a25', 8, [[-3, 17], [-50, 132]]); if (!sh) line('#e0b071', 5, [[-3, 17], [-50, 132]]);
    /* 肩膀、手臂、手套、頭盔 */
    oval(-92, 98, 25, 50, 0, NAVY, '#17304f');
    if (!sh) { c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.ellipse(-92, 98, 17, 41, 0, 2.0, 4.28); c.stroke(); }
    [[[-86, 58], [-54, 48], [-28, 74]], [[-86, 138], [-64, 146], [-45, 121]]].forEach(a => { line('#17304f', 23, a); if (!sh) line(NAVY2, 19, a); });
    oval(-26, 73, 12, 10, 1.13, GLOVE, '#6f4a25'); oval(-44, 119, 12, 10, 1.13, GLOVE, '#6f4a25');
    oval(-84, 98, 22, 19, 0, '#d9534f', '#7a2622');
    if (!sh) { c.strokeStyle = COL.white; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-102, 98); c.lineTo(-68, 98); c.stroke(); c.strokeStyle = '#7a2622'; c.lineWidth = 2; c.beginPath(); c.arc(-86, 98, 19, -0.75, 0.75); c.stroke(); }
  }
  function stick(c, x, y, ang) {
    [1, 0].forEach(sh => { c.save(); c.translate(x + (sh ? 4.5 : 0), y + (sh ? 6 : 0)); c.rotate(ang); player(c, sh); c.restore(); });   /* 影子方向和冰球相同 */
  }
  const top = c => N1.T(c, 1, L('從上往下看', 'Top view'), 24, 104, COL.white, 22, 'left');

  function step1(c, s) {
    const Y = 262, t = N1.run(s, 1, 1.4, 4.6), v = V * Math.min(1, t / TP), x = X0 + (t < TP ? 0.5 * V / TP * t * t : D0 + V * (t - TP));
    const ap = W5.ease((s.u - 0.3) / 1.0), back = W5.ease((t - TP) / 0.9), sx = t < TP ? x - R : X0 + D0 - R - 48 * back;
    ice(c, 78, 446); top(c);
    if (t > TP) for (let q = X0 + D0; q < x - 60; q += 28) N1.dash(c, q, Y, q + 12, Y, COL.white, { a: 0.35, dash: [12, 0] });
    stick(c, sx - 40 * (1 - ap), Y, 0);
    puck(c, x, Y);
    N1.force(c, x + R + 8, Y, 84, 0, N1.PUSH, L('推力', 'Push'), { a: t < TP && s.u > 1.2 ? 1 : 0 });
    if (t >= TP) N1.force(c, x + R + 8, Y, V * 0.7, 0, N1.VEL, L('速度', 'Velocity'), {});
    N1.T(c, N1.fin(s, 1, 3.4), L('球桿已經離開', 'The stick is gone'), 400, 400, COL.white, 24, 'left');
    N1.title(c, 1, L('很滑的冰面：球桿輕推一下', 'Slick ice: one gentle tap'));
    N1.caption(c, N1.fin(s, 1, 4.8), L('沒有東西推它了，冰球還在往前滑', 'Nothing pushes it now, yet it keeps sliding'));
  }

  function step2(c, s) {
    const Y = 262, x0 = 110, t = N1.run(s, 2, 0.6, 5), x = x0 + V * t;
    ice(c, 78, 446); top(c); N1.dash(c, 0, Y, 960, Y, COL.white, { a: 0.3 });
    for (let i = 0; i <= 5; i++) if (t >= i) {
      if (i < 5) puck(c, x0 + V * i, Y, 0.4); N1.T(c, 1, L(i + ' 秒', i + ' s'), x0 + V * i, Y + 52, COL.white, 22);
      if (i) N1.gap(c, x0 + V * (i - 1), x0 + V * i, Y + 92, L('等距', 'equal'), { col: COL.yellow, a: W5.clamp01((t - i) / 0.3 + (i === 5 ? N1.fin(s, 2, 5.7) : 0)) });
    }
    puck(c, x, Y); N1.force(c, x + R + 6, Y - 48, V * 0.7, 0, N1.VEL, L('速度不變', 'Same velocity'), { lx: V * 0.7 / 2 - 14 });
    N1.title(c, 1, L('每一秒，都滑一樣遠', 'Every second, the same distance'));
    N1.caption(c, N1.fin(s, 2, 5.9), L('快慢不變、方向不變：等速度直線運動', 'Same speed, same direction: uniform straight motion'));
  }

  function step3(c, s) {
    const Y = 146, x0 = 110, t = N1.run(s, 3, 0.8, 5), x = x0 + V * t;
    ice(c, 78, 214); for (let i = 0; i <= 5; i++) if (t >= i && i < 5) puck(c, x0 + V * i, Y, 0.4);
    puck(c, x, Y); N1.vec(c, x + R + 6, Y, V * 0.7, 0, N1.VEL, { lw: 7 });
    const G = N1.graph(c, { x: 110, y: 444, w: 440, h: 150, tmax: 5, tstep: 1, ymax: 3, ystep: 1, ticks: false, yl: L('速度 v', 'Velocity v'), xl: L('時間 t', 'Time t'), xlab: 'end' });
    N1.plot(c, G, () => 2, 0, t, N1.VEL, { lw: 6 }); N1.pt(c, G, t, 2, N1.VEL);
    N1.T(c, N1.fin(s, 3, 5.9), L('水平線：速度不變', 'Flat line: v is constant'), G.X(2.5), G.Y(2) + 26, COL.white, 22);
    const a = N1.fin(s, 3, 2.2); N1.panel(c, 672, 262, 264, 116, { a, col: COL.yellow });
    N1.T(c, a, L('沒有推力，摩擦力極小', 'No push, tiny friction'), 804, 292, COL.white, 22); N1.T(c, a, L('合力 ＝ 0', 'Net force = 0'), 804, 342, COL.yellow, 30);
    N1.title(c, 1, L('合力為零，v-t 圖是水平線', 'Zero net force: a flat v-t graph'));
    N1.caption(c, N1.fin(s, 3, 6.3), L('動者恆動：速度的大小和方向都不變', 'In motion stays in motion, at the same velocity'), null, 508);
  }

  function step4(c, s) {
    const Y = 290, x0 = 90, th = 2, dt = 0.25, VY = 54, t = N1.run(s, 4, 0.6, 5), hx = x0 + V * th;
    const yf = q => { const u = q - th; return u <= 0 ? Y : u < dt ? Y - 0.5 * VY / dt * u * u : Y - 0.5 * VY * dt - VY * (u - dt); };
    ice(c, 78, 446); top(c);
    N1.dash(c, x0, Y, 940, Y, COL.white, { a: 0.35 });
    const p = [0, 1, 2, 3, 4, 5]; p.forEach(i => { if (t > i + 0.02) puck(c, x0 + V * i, yf(i), 0.4); });
    const x = x0 + V * t, y = yf(t), hit = t > th - 0.02 && t < th + dt + 0.12, late = N1.fin(s, 4, 6.2);
    /* 球桿朝上推 0.25 秒；左右位置不動，冰球在刃面上滑過一小段 */
    const ap = W5.ease((t - th + 0.9) / 0.88), bk = W5.ease((t - th - dt) / 0.8), sy = (t < th ? Y : t < th + dt ? yf(t) : yf(th + dt)) + R;
    stick(c, hx + V * dt / 2, sy + 18 * (1 - ap) + 22 * bk, -Math.PI / 2);
    puck(c, x, y);
    N1.force(c, hx, Y - R - 6, 0, -84, N1.PUSH, L('敲一下', 'A tap'), { a: hit ? 1 : Math.max(0.0, W5.ease((t - th - 0.4) / 0.4)), lx: -16, ly: -66, align: 'right' });
    if (t < th) N1.vec(c, x + R + 6, y, V * 0.7, 0, N1.VEL, { lw: 7 });
    else if (t > th + dt) { const vv = Math.hypot(V, VY); N1.vec(c, x + V / vv * (R + 6), y - VY / vv * (R + 6), V * 0.7, -VY * 0.7, N1.VEL, { lw: 7 }); }
    N1.T(c, N1.fin(s, 4, 3.2), L('原來的方向', 'Old direction'), 700, Y + 26, COL.white, 22, 'left');
    N1.T(c, N1.fin(s, 4, 5.2), L('新的方向，又是等速直線', 'New direction, steady again'), 560, 112, N1.VEL, 24);
    N1.title(c, 1, L('從側面再敲一下', 'Now tap it from the side'));
    N1.caption(c, late, L('力不維持運動，力改變運動狀態', 'Force does not sustain motion; it changes motion'));
  }

  W5.register('n1uniform', { canvas: 'cvs-n1uniform', steps: [6.5, 7, 7.5, 7.5], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
