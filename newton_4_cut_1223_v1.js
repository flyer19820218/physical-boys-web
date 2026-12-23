/* newton_4 ｜ n4cut 剪斷繩子（4 步，俯視光滑桌面）：1 繞圈中　2 剪斷　3 沿切線飛　4 不是往外
   剪斷的位置固定在 th＝−58°；剪斷前後速率都是 V，剪斷後是等速直線（虛線點等間隔、箭頭等長）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, pos, tan, inw, TAU, D } = N4;
  const CX = 300, CY = 236, R = 138, V = 135, VL = 100, W = V / R, TH = -58 * D, P0 = pos(CX, CY, R, TH), T0 = tan(TH), O0 = [-inw(TH)[0], -inw(TH)[1]], I0 = inw(TH);
  const along = d => [P0[0] + T0[0] * d, P0[1] + T0[1] * d];
  const dashTo = (c, dir, d, col) => N4.line(c, [P0, [P0[0] + dir[0] * d, P0[1] + dir[1] * d]], col, 3.5, [10, 9]);
  /* 剪刀（工具）：剪口在 (x,y)，open 張開角 */
  function scissors(c, x, y, rot, open) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1.35, 1.35); [-1, 1].forEach(k => { c.save(); c.rotate(k * open); c.fillStyle = '#dfe8ec'; c.strokeStyle = '#4c5b64'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, 0); c.lineTo(30, k * 7); c.lineTo(30, -k * 3); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#e8583f'; c.lineWidth = 7; c.beginPath(); c.ellipse(52, k * 13, 21, 12, k * 0.2, 0, TAU); c.stroke(); c.restore(); });
    c.fillStyle = '#4c5b64'; c.beginPath(); c.arc(18, 0, 4, 0, TAU); c.fill(); c.restore();
  }
  function stub(c) { const e = [CX + (P0[0] - CX) * 0.45, CY + (P0[1] - CY) * 0.45]; N4.string(c, CX, CY, e[0], e[1]); }
  function step1(c, s) {
    const u = s.u, th = TH + W * (u - s.d * 0.94), end = u > s.d * 0.94, q = end ? TH : th, p = pos(CX, CY, R, q), t = tan(q), i = inw(q); N4.floor(c); N4.ring(c, CX, CY, R);
    N4.string(c, CX, CY, p[0], p[1]); N4.peg(c, CX, CY); N4.vel(c, p[0], p[1], t[0] * VL, t[1] * VL, C.v); N4.ball(c, p[0], p[1], 17); N4.force(c, p[0], p[1], i[0] * 72, i[1] * 72, C.t);
    const a = fin(u, 2.4); A(c, a, () => { N4.panel(c, 590, 96, 330, 276);
      [[L('甲　往外飛', 'A  outward'), O0], [L('乙　往圓心掉', 'B  to the centre'), I0], [L('丙　直直射出去', 'C  straight ahead'), T0]].forEach((o, k) => { const y = 192 + k * 68; N4.ball(c, 632, y, 9); N4.vel(c, 632 + o[1][0] * 6, y + o[1][1] * 6, o[1][0] * 30, o[1][1] * 30, C.white, { w: 5 }); }); });
    T(c, a, L('先猜：球會往哪裡走？', 'Guess: which way?'), 755, 132, C.white, 24);
    [L('甲　往外飛', 'A  outward'), L('乙　往圓心掉', 'B  to the centre'), L('丙　直直射出去', 'C  straight ahead')].forEach((z, k) => T(c, a, z, 676, 192 + k * 68, C.white, 24, 'left'));
    N4.title(c, 1, L('球正在繞圈，等一下繩子會被剪斷', 'The ball is circling; soon the string is cut'));
    N4.cap(c, fin(u, 3.6), L('剪斷的那一瞬間，球會往哪裡走？', 'At the instant of the cut, where will the ball go?'));
  }
  function step2(c, s) {
    const u = s.u, ts = 2, cut = u >= ts; N4.floor(c); N4.ring(c, CX, CY, R); const mx = CX + (P0[0] - CX) * 0.5, my = CY + (P0[1] - CY) * 0.5;
    if (cut) { stub(c); const e = [CX + (P0[0] - CX) * 0.6, CY + (P0[1] - CY) * 0.6]; N4.string(c, e[0], e[1], P0[0], P0[1]); } else N4.string(c, CX, CY, P0[0], P0[1]);
    N4.peg(c, CX, CY); N4.vel(c, P0[0], P0[1], T0[0] * VL, T0[1] * VL, C.v); N4.ball(c, P0[0], P0[1], 17); N4.force(c, P0[0], P0[1], I0[0] * 72, I0[1] * 72, C.t, { a: 1 - fin(u, ts, 0.25) });
    const g = ease(u / 1.4); scissors(c, mx + (1 - g) * 210, my - (1 - g) * 60, -0.35, cut ? 0.05 : 0.38); if (cut) W5.glow(c, mx, my, 60, '#ffffff', 0.7 * (1 - fin(u, ts, 0.6)));
    P(c, 1 - fin(u, ts, 0.25), L('拉力還在', 'still pulled'), 160, 410, C.t, 24); P(c, fin(u, ts + 0.3), L('拉力沒了', 'pull gone'), 160, 410, C.white, 24);
    P(c, fin(u, ts + 1), L('速度還在，方向沿切線', 'velocity stays: tangent'), 640, 330, C.v, 24);
    N4.title(c, 1, L('把時間停住，剪斷繩子', 'Freeze time and cut the string'));
    N4.cap(c, fin(u, ts + 2), L('繩子一斷，拉球轉彎的力立刻消失', 'The string is cut: the turning force is gone at once'));
  }
  const DM = 470;
  function step3(c, s) {
    const u = s.u, d = Math.min(DM, V * u), p = along(d); N4.floor(c); N4.ring(c, CX, CY, R); stub(c); N4.peg(c, CX, CY); N4.line(c, [along(-120), along(DM + 100)], 'rgba(246,243,234,0.5)', 2.5, [8, 8]);
    for (let k = 0; k * 67.5 < d; k++) { const q = along(k * 67.5); c.fillStyle = 'rgba(255,160,130,0.6)'; c.beginPath(); c.arc(q[0], q[1], 7, 0, TAU); c.fill(); }
    A(c, fin(u, 0.4), () => { N4.line(c, [[CX, CY], P0], C.white, 2.5, [6, 7]); N4.square(c, P0[0], P0[1], T0, I0, 20); });
    N4.vel(c, p[0], p[1], T0[0] * VL, T0[1] * VL, C.v); N4.ball(c, p[0], p[1], 17);
    P(c, fin(u, 0.6), L('剪斷的位置', 'cut here'), P0[0] - 20, 418, C.white, 22); P(c, fin(u, 1.6), L('間隔一樣：快慢不變', 'even spacing: steady speed'), 734, 330, C.white, 24); P(c, fin(u, 2.4), L('一直線：方向不變', 'one line: steady direction'), 734, 380, C.white, 24);
    N4.title(c, 1, L('沒有力拉它，球照著當時的方向走', 'With no pull, it keeps the direction it had'));
    N4.cap(c, fin(u, 3.8), L('球沿著剪斷那一刻的切線，等速直線前進', 'It flies along the tangent at constant velocity'));
  }
  function step4(c, s) {
    const u = s.u, d = Math.min(300, V * Math.max(0, u - 2)), p = along(d), o = Math.min(92, 60 * u); N4.floor(c); N4.ring(c, CX, CY, R); stub(c); N4.peg(c, CX, CY);
    N4.line(c, [[CX, CY], P0], 'rgba(246,243,234,0.6)', 2.5, [6, 7]); dashTo(c, O0, 100, C.bad); A(c, 0.55, () => N4.ball(c, P0[0] + O0[0] * o, P0[1] + O0[1] * o, 15, '#c9a59a')); A(c, fin(u, 1.6, 0.3), () => N4.cross(c, P0[0] + O0[0] * 92, P0[1] + O0[1] * 92, 15));
    P(c, fin(u, 1.6), L('往外？沒有力把它往外推', 'Outward? Nothing pushes it out'), 660, 412, C.bad, 24);
    A(c, fin(u, 2, 0.3), () => dashTo(c, T0, 420, 'rgba(77,210,255,0.8)')); N4.vel(c, p[0], p[1], T0[0] * VL, T0[1] * VL, C.v, { a: fin(u, 2, 0.3) }); N4.ball(c, p[0], p[1], 17);
    P(c, fin(u, 3.4), L('沿切線才對', 'Tangent: correct'), 760, 280, C.v, 24);
    N4.title(c, 1, L('為什麼不是背著圓心往外飛？', 'Why not straight away from the centre?'));
    N4.cap(c, fin(u, 4.6), L('球沒有被「甩出去」，只是不再轉彎', 'It is not flung outward; it just stops turning'));
  }
  W5.register('n4cut', { canvas: 'cvs-n4cut', steps: [7, 6.5, 7, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
