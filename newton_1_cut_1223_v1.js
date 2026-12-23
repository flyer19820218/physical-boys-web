/* newton_1｜cut：俯視光滑桌面，繩子拉著球等速率繞圈（畫面上順時針）。φ 由 +x 軸起、順時針為正。
   剪斷後水平合力 0：球以原速率沿切線等速直線前進。殘影每 0.5 秒一個，圓上與直線上的速率相同。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, R = 128, w = 1.25, V = w * R, UP = -Math.PI / 2, BR = 17, ROPE = '#d9b27a';
  const pt = (o, f, r) => ({ x: o.x + (r == null ? R : r) * Math.cos(f), y: o.y + (r == null ? R : r) * Math.sin(f) }), tan = f => ({ x: -Math.sin(f), y: Math.cos(f) });
  const O = { x: 270, y: 282 };

  function desk(c) {
    const g = c.createLinearGradient(0, 74, 0, 458); g.addColorStop(0, '#24443c'); g.addColorStop(1, '#1b382f'); c.fillStyle = g; W5.rr(c, 12, 72, 936, 394, 16); c.fill(); c.strokeStyle = '#8a6a45'; c.lineWidth = 5; c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.09)'; c.lineWidth = 14; c.beginPath(); c.moveTo(620, 84); c.lineTo(470, 454); c.moveTo(670, 84); c.lineTo(520, 454); c.stroke();
    N1.T(c, 1, L('從上往下看：光滑桌面', 'Top view: smooth table'), 32, 98, COL.white, 22, 'left');
  }
  const ring = (c, o, a) => N1.withA(c, a == null ? 0.7 : a, () => { c.strokeStyle = COL.dim; c.lineWidth = 2.5; c.setLineDash([8, 8]); c.beginPath(); c.arc(o.x, o.y, R, 0, 7); c.stroke(); });
  const peg = (c, o) => { c.fillStyle = '#8f9ea4'; c.beginPath(); c.arc(o.x, o.y, 8, 0, 7); c.fill(); c.strokeStyle = COL.white; c.lineWidth = 2; c.stroke(); };
  function rope(c, o, f, len) { const p = pt(o, f, len == null ? R : len); c.strokeStyle = ROPE; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(p.x, p.y); c.stroke(); }
  const ball = (c, p, a) => N1.ball(c, p.x, p.y, BR, COL.red, a);
  /* 剪刀：刀口在 (x,y)，ang＝刀尖朝向，open＝張開角 */
  function scissors(c, x, y, ang, open, a) {
    N1.withA(c, a, () => {
      c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
      [-1, 1].forEach(k => { c.save(); c.translate(-14, 0); c.rotate(k * open); c.fillStyle = '#dbe3e6'; c.strokeStyle = '#59646b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -k * 4); c.lineTo(36, 0); c.lineTo(-6, k * 4); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = COL.yellow; c.lineWidth = 6; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-20, -k * 7); c.stroke(); c.beginPath(); c.arc(-31, -k * 12, 11, 0, 7); c.stroke(); c.restore(); });
      c.fillStyle = '#59646b'; c.beginPath(); c.arc(-14, 0, 3.5, 0, 7); c.fill();
    });
  }
  function cutRope(c, o, f, a) { rope(c, o, f, R * 0.5); N1.T(c, a, L('繩斷', 'Cut'), pt(o, f, R * 0.5).x - 16, pt(o, f, R * 0.5).y - 4, COL.white, 22, 'right'); }

  function step1(c, s) {
    const o = { x: 480, y: 276 }, f = 2.4 + w * Math.min(s.u, 6), p = pt(o, f), d = tan(f), a = N1.fin(s, 1, 1.2), b = N1.fin(s, 1, 2.6);
    desk(c); ring(c, o); rope(c, o, f); peg(c, o); ball(c, p);
    const q = pt(o, f, R - BR - 2); N1.vec(c, q.x, q.y, -Math.cos(f) * 70, -Math.sin(f) * 70, N1.PUSH, { lw: 8, a });
    N1.vec(c, p.x + d.x * (BR + 2), p.y + d.y * (BR + 2), d.x * 92, d.y * 92, N1.VEL, { lw: 7, a: b });
    N1.T(c, a, L('拉力：指向圓心', 'Pull: toward the center'), 40, 432, N1.PUSH, 24, 'left'); N1.T(c, b, L('速度：沿切線', 'Velocity: along the tangent'), 920, 432, N1.VEL, 24, 'right');
    N1.title(c, 1, L('繩子拉著球轉圈', 'A string keeps the ball circling'));
    N1.caption(c, N1.fin(s, 1, 4), L('拉力一直把球往圓心拉，方向才一直改變', 'The pull keeps turning the ball toward the center'));
  }

  const TC = 2.2, FC = UP;
  function fly(c, s, tEnd) {
    const t = Math.min(s.u, tEnd), u = t - TC, f = FC + w * Math.min(0, u), b = pt(O, FC), d = tan(FC), p = u < 0 ? pt(O, f) : { x: b.x + d.x * V * u, y: b.y + d.y * V * u };
    return { t, u, f, b, d, p };
  }
  function step2(c, s) {
    const q = fly(c, s, TC + 3), m = pt(O, FC, R * 0.62), ap = W5.ease((q.t - TC + 0.9) / 0.8), go = N1.fin(s, 2, TC + 0.5, 0.5);
    desk(c); ring(c, O); if (q.u < 0) rope(c, O, q.f); else { cutRope(c, O, FC, N1.fin(s, 2, TC + 0.4)); N1.dash(c, q.b.x, q.b.y, 930, q.b.y, N1.VEL, { a: 0.55 }); }
    peg(c, O); ball(c, q.p);
    if (q.u < 0) { const e = pt(O, q.f, R - BR - 2); N1.vec(c, e.x, e.y, -Math.cos(q.f) * 62, -Math.sin(q.f) * 62, N1.PUSH, { lw: 7 }); const d = tan(q.f); N1.vec(c, q.p.x + d.x * 19, q.p.y + d.y * 19, d.x * 80, d.y * 80, N1.VEL, { lw: 7 }); }
    else { N1.vec(c, q.p.x + 19, q.p.y, 80, 0, N1.VEL, { lw: 7 }); N1.dot(c, q.b.x, q.b.y, COL.yellow, { r: 5 }); }
    scissors(c, m.x + 66 * (1 - ap) + 8 + 40 * go, m.y + 12 * go, Math.PI, q.u < -0.12 ? 0.42 : 0.42 * W5.clamp01(-q.u / 0.12) + 0.03, ap * (1 - go));
    N1.T(c, N1.fin(s, 2, TC + 1), L('沿切線直線前進', 'Straight along the tangent'), 600, q.b.y + 40, N1.VEL, 24, 'left');
    N1.T(c, N1.fin(s, 2, TC + 1.8), L('不會繼續繞圈', 'It does not keep circling'), 600, 290, COL.white, 24, 'left'); N1.T(c, N1.fin(s, 2, TC + 2.2), L('也不會沿半徑往外衝', 'nor shoot straight outward'), 600, 330, COL.white, 24, 'left');
    N1.title(c, 1, L('繩子在這一點剪斷', 'Cut the string right here'));
    N1.caption(c, N1.fin(s, 2, TC + 2.8), L('拉力消失，球照當時的速度方向走', 'No more pull: the ball keeps the velocity it had'));
  }
  function step3(c, s) {
    const TE = 3.5, u = N1.run(s, 3, 0.6, TE), b = pt(O, FC), x = b.x + V * u;
    desk(c); ring(c, O, 0.4); rope(c, O, FC, R * 0.5); peg(c, O); N1.dash(c, b.x, b.y, 930, b.y, N1.VEL, { a: 0.4 });
    for (let k = 0; k * 0.5 <= u + 1e-6; k++) { const X = b.x + V * k * 0.5; if (X < x - 2) ball(c, { x: X, y: b.y }, 0.42); if (k) N1.gap(c, X - V * 0.5, X, b.y + 42, '', { col: COL.yellow }), N1.dash(c, X - V * 0.25 - 9, b.y + 42, X - V * 0.25 + 9, b.y + 42, COL.yellow, { lw: 2, dash: [] }); }
    ball(c, { x, y: b.y }); N1.vec(c, x + 19, b.y, 80, 0, N1.VEL, { lw: 7 });
    N1.T(c, N1.fin(s, 3, 2.4), L('相同時間，走一樣遠', 'Equal times, equal distances'), 620, b.y + 74, COL.yellow, 24);
    const a = N1.fin(s, 3, 3.6); N1.panel(c, 460, 284, 440, 128, { a, col: COL.yellow });
    N1.T(c, a, L('繩斷後，沒有水平方向的力', 'After the cut: no horizontal force'), 680, 318, COL.white, 24); N1.T(c, a, L('水平合力 ＝ 0', 'Net horizontal force = 0'), 680, 370, COL.yellow, 30);
    N1.title(c, 1, L('離開之後：等速度直線運動', 'After it leaves: uniform straight motion'));
    N1.caption(c, N1.fin(s, 3, 5), L('合力為零，動者恆作等速度直線運動', 'Zero net force: it moves on in a straight line, steadily'));
  }
  function step4(c, s) {
    const o = [{ x: 170, y: 290 }, { x: 440, y: 290 }, { x: 760, y: 290 }], F = [-2.2, -0.35, 1.15], r = 0.68, rr = R * r;
    desk(c);
    o.forEach((q, i) => {
      const u = N1.run(s, 4, 0, 99) - (1.6 + 0.9 * i), f = F[i] + w * Math.min(0, u), b = pt(q, F[i], rr), d = tan(F[i]), len = Math.min(V * r * Math.max(0, u), 118), p = u < 0 ? pt(q, f, rr) : { x: b.x + d.x * len, y: b.y + d.y * len };
      N1.withA(c, 0.7, () => { c.strokeStyle = COL.dim; c.lineWidth = 2.5; c.setLineDash([8, 8]); c.beginPath(); c.arc(q.x, q.y, rr, 0, 7); c.stroke(); });
      if (u < 0) rope(c, q, f, rr); else { rope(c, q, F[i], rr * 0.5); N1.dash(c, q.x, q.y, b.x, b.y, COL.white, { a: 0.6, lw: 2 }); N1.dash(c, b.x, b.y, p.x, p.y, N1.VEL, { lw: 3 }); N1.dot(c, b.x, b.y, COL.yellow, { r: 6 }); }
      peg(c, q); N1.ball(c, p.x, p.y, 14, COL.red); N1.vec(c, p.x + tan(u < 0 ? f : F[i]).x * 16, p.y + tan(u < 0 ? f : F[i]).y * 16, tan(u < 0 ? f : F[i]).x * 48, tan(u < 0 ? f : F[i]).y * 48, N1.VEL, { lw: 6 });
    });
    N1.T(c, N1.fin(s, 4, 4.2), L('黃點：繩斷的位置', 'Yellow: where the string broke'), 32, 440, COL.yellow, 22, 'left');
    N1.title(c, 1, L('換三個不同的位置剪斷', 'Cut at three different points'));
    N1.caption(c, N1.fin(s, 4, 5.2), L('在哪裡斷，就沿那一點的切線離開', 'It leaves along the tangent at the point of the cut'));
  }
  W5.register('n1cut', { canvas: 'cvs-n1cut', steps: [6.5, 6.5, 7, 7], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
