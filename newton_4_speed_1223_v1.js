/* newton_4 ｜ n4speed 等速率圓周（5 步，俯視光滑桌面）：1 直直前進　2 拉成圓圈　3 速度沿切線　4 方向一直變　5 有加速度
   速率整支固定 V px/s，速度箭頭一律 VL px（等長）；第 5 步的 Δv＝v₂−v₁ 是真的向量相減，方向正好指向圓心。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, lerp, pos, tan, inw, TAU, D } = N4;
  const V = 150, VL = 105, R = 145, BR = 17;
  const vArrow = (c, p, th, a, col) => { const t = tan(th); N4.vel(c, p[0], p[1], t[0] * VL, t[1] * VL, col || C.v, { a }); };
  const trail = (c, pts) => pts.forEach(p => { c.fillStyle = 'rgba(255,160,130,0.55)'; c.beginPath(); c.arc(p[0], p[1], 7, 0, TAU); c.fill(); });

  function step1(c, s) {
    const u = s.u, y = 268, X = t => 90 + V * t, t = Math.min(u, 4.9), x = X(t); N4.floor(c);
    N4.line(c, [[60, y], [930, y]], 'rgba(246,243,234,0.35)', 2.5, [9, 9]);
    const pts = []; for (let k = 0; k * 0.6 < t; k++) pts.push([X(k * 0.6), y]); trail(c, pts);
    N4.vel(c, x, y, VL, 0, C.v, { a: 1 }); N4.ball(c, x, y, BR); T(c, 1, L('速度', 'velocity'), Math.min(870, x + 62), y - 34, C.v, 24);
    P(c, fin(u, 2.4), L('每隔一樣久點一個點：間隔都一樣', 'One dot per equal time: evenly spaced'), 480, 340, C.white, 24);
    N4.title(c, 1, L('光滑桌面上的球（從正上方往下看）', 'A ball on a smooth table (seen from above)'));
    N4.cap(c, fin(u, 3.6), L('沒有力去改變它，球就直直前進', 'With no force to change it, the ball goes straight'));
  }
  /* 第 2 步：從左邊直直滾來，到圓的最下面被繩子拉住 */
  const CX = 480, CY = 262;
  function step2(c, s) {
    const u = s.u, tc = 2.4, on = u >= tc, th = -Math.PI / 2 + Math.max(0, u - tc) * V / R; N4.floor(c);
    const p = on ? pos(CX, CY, R, th) : [CX - V * (tc - u), CY + R];
    A(c, fin(u, tc, 0.4), () => N4.ring(c, CX, CY, R));
    const pts = []; for (let k = 0; k * 0.6 < u; k++) { const q = k * 0.6; pts.push(q < tc ? [CX - V * (tc - q), CY + R] : pos(CX, CY, R, -Math.PI / 2 + (q - tc) * V / R)); } trail(c, pts);
    if (on) N4.string(c, CX, CY, p[0], p[1]); else { const w = []; for (let i = 0; i <= 30; i++) w.push([CX + 26 * Math.sin(i / 30 * TAU) * Math.sin(i / 30 * Math.PI), CY + R * i / 30]); N4.line(c, w, '#4a3014', 6); N4.line(c, w, '#e6c792', 3.4); }
    N4.peg(c, CX, CY); vArrow(c, p, on ? th : -Math.PI / 2, 1); N4.ball(c, p[0], p[1], BR);
    P(c, 1, L('圓心', 'centre'), CX - 24, CY - 28, C.white, 22, 'right');
    P(c, fin(u, 0.6) * (1 - fin(u, tc, 0.3)), L('直直滾過來', 'rolling straight in'), 200, 350, C.v, 24);
    P(c, fin(u, tc + 0.4), L('繩子一拉緊，就開始轉彎', 'The string goes tight: it turns'), 786, 120, C.t, 22);
    N4.title(c, 1, L('用一條繩子，把球拉住', 'Catch the ball with a string'));
    N4.cap(c, fin(u, tc + 2), L('繩子一直拉，直線就被拉成了圓圈', 'The string keeps pulling, and the line becomes a circle'));
  }
  function step3(c, s) {
    const u = s.u, th = lerp(20, 60, ease(u / 1.2)) * D + (u > 4.4 ? ease((u - 4.4) / 1.6) * 110 * D : 0), st = Math.max(fin(u, 1.4) * (1 - fin(u, 4.2, 0.3)), fin(u, 6.1)); N4.floor(c); N4.ring(c, CX, CY, R);
    const p = pos(CX, CY, R, th), t = tan(th), i = inw(th);
    A(c, st, () => { N4.line(c, [[p[0] - t[0] * 170, p[1] - t[1] * 170], [p[0] + t[0] * 128, p[1] + t[1] * 128]], C.white, 2.5, [8, 8]); });
    N4.string(c, CX, CY, p[0], p[1]); N4.peg(c, CX, CY); A(c, st, () => N4.square(c, p[0] + i[0] * BR * 0, p[1], [-t[0], -t[1]], i, 32));
    vArrow(c, p, th, 1); N4.ball(c, p[0], p[1], BR); P(c, 1, L('圓心', 'centre'), CX + 26, CY + 30, C.white, 22, 'left');
    P(c, fin(u, 1.4), L('切線：和圓只碰一點的直線', 'Tangent: touches the circle once'), 776, 330, C.white, 22);
    P(c, fin(u, 2.2), L('切線和半徑垂直', 'It is at 90° to the radius'), 776, 378, C.white, 22);
    P(c, fin(u, 1.8), L('速度沿切線', 'velocity: along it'), 190, 150, C.v, 24);
    N4.title(c, 1, L('在每一個位置停下來看', 'Freeze it anywhere and look'));
    N4.cap(c, fin(u, 6.3), L('不管轉到哪裡，速度都沿著切線方向', 'Wherever it is, the velocity points along the tangent'));
  }
  function step4(c, s) {
    const u = s.u, cx = 270, w = TAU / 6.4, th = Math.min(TAU, u * w), n = 6, ox = 720, oy = 262, p = pos(cx, CY, R, th); N4.floor(c); N4.ring(c, cx, CY, R);
    N4.panel(c, 560, 92, 320, 340);
    for (let k = 0; k < n; k++) { const q = k * TAU / n, a = fin(u, q / w, 0.3), b = ease((u - q / w - 0.1) / 0.7), g = pos(cx, CY, R, q), t = tan(q);
      A(c, a, () => { c.fillStyle = 'rgba(255,160,130,0.6)'; c.beginPath(); c.arc(g[0], g[1], 9, 0, TAU); c.fill(); }); vArrow(c, g, q, a * 0.85);
      if (a > 0) N4.vel(c, lerp(g[0], ox, b), lerp(g[1], oy, b), t[0] * VL, t[1] * VL, C.v, { a }); }
    N4.string(c, cx, CY, p[0], p[1]); N4.peg(c, cx, CY); vArrow(c, p, th, 1); N4.ball(c, p[0], p[1], BR); N4.dot(c, ox, oy, C.white, 5);
    T(c, fin(u, 0.8), L('把箭頭搬到同一點', 'moved to one point'), ox, 120, C.white, 22); T(c, fin(u, 5), L('一樣長、方向都不同', 'same length, new directions'), ox, 404, C.v, 22);
    N4.title(c, 1, L('把每個位置的速度箭頭收集起來', 'Collect the velocity arrow at each place'));
    N4.cap(c, fin(u, 6.2), L('快慢沒有變，方向卻一直在變', 'The speed never changes; the direction always does'));
  }
  function step5(c, s) {
    const u = s.u, cx = 270, cy = 280, d = 28 * D, m = Math.PI / 2, a1 = m - d, a2 = m + d, t1 = tan(a1), t2 = tan(a2), p1 = pos(cx, cy, R, a1), p2 = pos(cx, cy, R, a2), pm = pos(cx, cy, R, m); N4.floor(c); N4.ring(c, cx, cy, R);
    const q = ease((u - 0.8) / 1.4), th = lerp(a1, a2, q), p = pos(cx, cy, R, th); N4.string(c, cx, cy, p[0], p[1]); N4.peg(c, cx, cy);
    P(c, 1, L('圓心', 'centre'), cx, cy + 40, C.white, 22);
    A(c, 0.5, () => N4.ball(c, p1[0], p1[1], BR)); vArrow(c, p1, a1, 1); vArrow(c, p2, a2, fin(u, 2.2)); N4.ball(c, p[0], p[1], BR);
    T(c, 1, L('前', '1'), p1[0] + 34, p1[1] - 4, C.v, 24); T(c, fin(u, 2.2), L('後', '2'), p2[0] - 30, p2[1] - 12, C.v, 24);
    A(c, fin(u, 2.6), () => N4.panel(c, 540, 92, 384, 340)); const S = 2, ox = 850, oy = 212, e1 = [ox + t1[0] * VL * S, oy + t1[1] * VL * S], e2 = [ox + t2[0] * VL * S, oy + t2[1] * VL * S], f = fin(u, 2.8), g = fin(u, 4);
    N4.vel(c, ox, oy, e1[0] - ox, e1[1] - oy, C.v, { a: f, w: 9 }); N4.vel(c, ox, oy, e2[0] - ox, e2[1] - oy, C.v, { a: f, w: 9 }); N4.vel(c, e1[0], e1[1], e2[0] - e1[0], e2[1] - e1[1], C.net, { a: g, w: 11 });
    T(c, f, L('前', '1'), ox - 80, oy - 72, C.v, 24); T(c, f, L('後', '2'), ox - 80, oy + 78, C.v, 24); T(c, f, L('放大來比', 'enlarged'), 600, 120, C.white, 22);
    T(c, g, L('速度的改變：向下', 'change: downward'), 732, 366, C.net, 24); T(c, fin(u, 5), L('正好指向圓心', 'straight to the centre'), 732, 402, C.net, 24);
    N4.vel(c, pm[0], pm[1] + 22, 0, VL * 2 * Math.sin(d), C.net, { a: fin(u, 5), w: 10 }); T(c, fin(u, 5), L('加速度', 'acceleration'), pm[0] + 18, pm[1] + 60, C.net, 22, 'left');
    N4.title(c, 1, L('比一比前後兩個速度，差在哪裡？', 'Compare the two velocities: what changed?'));
    N4.cap(c, fin(u, 5.6), L('方向在變，所以有加速度，指向圓心', 'Changing direction is an acceleration, toward the centre'));
  }
  W5.register('n4speed', { canvas: 'cvs-n4speed', steps: [6.5, 8, 8.5, 8.5, 8], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
