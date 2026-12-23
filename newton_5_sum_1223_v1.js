/* newton_5 ｜ n5sum 合力矩（4 步）：1 兩手轉方向盤　2 同轉向：力矩相加　3 兩力矩反向　4 一樣大：合力矩為零
   方向盤半徑 20 cm。力箭頭長度＝力 × UF px；右邊力矩長條長度＝力矩 × UM px，全部同一把尺。
   轉角＝½·α·t²，α 和合力矩成正比（方向盤一開始都是靜止）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, RAD } = N5;
  const O = [268, 268], R = 138, RC = 20, UF = 28, UM = 1.6;

  function wheel(c, th) {
    c.save(); c.translate(O[0], O[1]); c.rotate(th); c.lineCap = 'round';
    c.strokeStyle = '#3b464c'; c.lineWidth = 20; [[-R, 0], [R, 0], [0, R]].forEach(p => { c.beginPath(); c.moveTo(0, 0); c.lineTo(p[0] * 0.95, p[1] * 0.95); c.stroke(); });
    c.strokeStyle = '#0f1719'; c.lineWidth = 27; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.strokeStyle = '#4b585f'; c.lineWidth = 21; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R + 4, 0, 7); c.stroke();
    c.fillStyle = '#c4452f'; W5.rr(c, -7, -R - 10, 14, 20, 3); c.fill();
    c.fillStyle = '#2d373c'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.strokeStyle = '#0f1719'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  /* side −1 左手、+1 右手；dir ＝ 轉向（+1 順時針、−1 逆時針）；F＝力（kgw）。力沿切線、和半徑垂直 */
  function handF(c, th, side, dir, F, a, name) {
    const x = O[0] + side * R * Math.cos(th), y = O[1] + side * R * Math.sin(th), tx = -Math.sin(th) * side * dir, ty = Math.cos(th) * side * dir;
    N5.hand(c, 'grip', x, y, 6.6, { flip: side > 0, rot: th }); N5.force(c, x, y, tx * F * UF, ty * F * UF, C.f, { a });
    T(c, a, name, x + tx * (F * UF + 22), y + ty * (F * UF + 22), C.f, 24);
  }
  const K = 0.00125;               /* 每 1 kgw·cm 的角加速度（示意） */
  const spin = (M, t, cap) => Math.sign(M) * Math.min(cap, 0.5 * Math.abs(M) * K * 5 * t * t);
  function net(c, a, M, name) {
    if (!M) return; const d = M > 0; N5.turn(c, O[0], O[1], 78, (d ? -145 : -35) * RAD, (d ? -35 : -145) * RAD, d ? C.cw : C.ccw, { a, lw: 10, head: 30 });
  }
  /* 右側力矩長條：左＝逆時針、右＝順時針，中線 x0 */
  const X0 = 736;
  function frame(c, a) {
    N5.panel(c, a, 524, 74, 420, 386); T(c, a, L('逆時針', 'Counterclockwise'), X0 - 14, 104, C.ccw, 22, 'right'); T(c, a, L('順時針', 'Clockwise'), X0 + 14, 104, C.cw, 22, 'left');
    A(c, a, () => [152, 232, 326].forEach(y => N5.line(c, [[X0, y - 22], [X0, y + 19]], 'rgba(246,243,234,0.7)', 2.5)));
  }
  function bar(c, a, y, from, M, str) {
    A(c, a, () => { const x = X0 + from * UM, w = M * UM; c.fillStyle = M > 0 ? C.cw : C.ccw; W5.rr(c, Math.min(x, x + w), y - 15, Math.abs(w), 30, 5); c.fill(); c.strokeStyle = 'rgba(9,24,19,0.8)'; c.lineWidth = 2; c.stroke(); });
    if (str) T(c, a, str, X0, y + 36, C.white, 22);
  }
  const total = (c, a, str, col) => P(c, a, str, X0 - 2, 430, col, 24);

  function step1(c, s) {
    const u = s.u, th = spin(-60, u - 2, 0.5); N5.bg(c); wheel(c, th); net(c, fin(u, 3), -60); const a = fin(u, 1);
    handF(c, th, -1, -1, 3, a, '3 kgw'); handF(c, th, 1, -1, 3, a, '3 kgw'); N5.pivot(c, O[0], O[1]);
    P(c, 1, L('兩隻手一起轉方向盤', 'Two hands on a steering wheel'), 480, 36, C.white, 24);
    N5.panel(c, fin(u, 1.6), 524, 130, 420, 230);
    [[L('轉軸（支點）在正中間', 'Pivot: the center'), C.piv], [L('半徑 20 cm，就是力臂', 'Lever arm: radius, 20 cm'), C.arm], [L('兩手各用 3 kgw', 'Each hand: 3 kgw'), C.f]].forEach((r, i) => T(c, fin(u, 1.8 + i * 0.7), r[0], 734, 178 + i * 66, r[1], 26));
    N5.arm(c, fin(u, 2.5), O[0], O[1], O[0] - R * Math.cos(th), O[1] - R * Math.sin(th)); N5.arm(c, fin(u, 2.5), O[0], O[1], O[0] + R * Math.cos(th), O[1] + R * Math.sin(th)); N5.pivot(c, O[0], O[1]);
    N5.cap(c, fin(u, 4), L('左手往下、右手往上，方向盤逆時針轉', 'Left down, right up: it turns counterclockwise'), C.ccw);
  }
  function step2(c, s) {
    const u = s.u, th = spin(-120, u - 3.4, 0.9); N5.bg(c); wheel(c, th); net(c, fin(u, 3.6), -120);
    handF(c, th, -1, -1, 3, 1, '3 kgw'); handF(c, th, 1, -1, 3, 1, '3 kgw'); N5.pivot(c, O[0], O[1]); frame(c, 1);
    bar(c, fin(u, 0.8), 152, 0, -60, L('左手：3 × 20 ＝ 60', 'Left: 3 × 20 = 60')); bar(c, fin(u, 1.6), 232, 0, -60, L('右手：3 × 20 ＝ 60', 'Right: 3 × 20 = 60')); const b = fin(u, 2.6); A(c, b, () => N5.line(c, [[546, 292], [922, 292]], 'rgba(246,243,234,0.4)', 2)); bar(c, b, 326, 0, -60, L('60 ＋ 60 ＝ 120', '60 + 60 = 120')); A(c, b, () => bar(c, 1, 326, -60, -60)); 
    total(c, fin(u, 3), L('合力矩 120 kgw·cm，逆時針', 'Net: 120 kgw·cm CCW'), C.ccw);
    P(c, 1, L('先定格：兩個力矩都是逆時針', 'Freeze: both torques are counterclockwise'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('轉向相同，力矩相加', 'Same turning direction: add the torques'), C.ccw);
  }
  function step3(c, s) {
    const u = s.u, th = spin(-20, u - 3.4, 0.5); N5.bg(c); wheel(c, th); net(c, fin(u, 3.6), -20);
    handF(c, th, -1, -1, 3, 1, '3 kgw'); handF(c, th, 1, 1, 2, 1, '2 kgw'); N5.pivot(c, O[0], O[1]); frame(c, 1);
    bar(c, fin(u, 0.8), 152, 0, -60, L('左手：3 × 20 ＝ 60', 'Left: 3 × 20 = 60')); bar(c, fin(u, 1.6), 232, 0, 40, L('右手：2 × 20 ＝ 40', 'Right: 2 × 20 = 40')); const b = fin(u, 2.6); A(c, b, () => N5.line(c, [[546, 292], [922, 292]], 'rgba(246,243,234,0.4)', 2)); bar(c, b, 326, 0, -20, L('60 － 40 ＝ 20', '60 - 40 = 20'));
    total(c, fin(u, 3), L('合力矩 20 kgw·cm，逆時針', 'Net: 20 kgw·cm CCW'), C.ccw);
    P(c, 1, L('先定格：右手改成往下拉，力矩反向', 'Freeze: right hand pulls down, opposite torque'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('轉向相反，力矩相減，往大的那邊轉', 'Opposite directions: subtract; larger one wins'), C.ccw);
  }
  function step4(c, s) {
    const u = s.u; N5.bg(c); wheel(c, 0);
    handF(c, 0, -1, -1, 3, 1, '3 kgw'); handF(c, 0, 1, 1, 3, 1, '3 kgw'); N5.pivot(c, O[0], O[1]); frame(c, 1);
    bar(c, fin(u, 0.8), 152, 0, -60, L('左手：3 × 20 ＝ 60', 'Left: 3 × 20 = 60')); bar(c, fin(u, 1.6), 232, 0, 60, L('右手：3 × 20 ＝ 60', 'Right: 3 × 20 = 60')); const b = fin(u, 2.6); A(c, b, () => N5.line(c, [[546, 292], [922, 292]], 'rgba(246,243,234,0.4)', 2)); A(c, b, () => { c.fillStyle = C.arm; c.beginPath(); c.arc(X0, 326, 6, 0, 7); c.fill(); }); T(c, b, L('60 － 60 ＝ 0', '60 - 60 = 0'), X0, 372, C.white, 28);
    total(c, fin(u, 3), L('合力矩 ＝ 0', 'Net torque = 0'), C.arm);
    P(c, 1, L('兩手都用 3 kgw 往下拉', 'Both hands pull down with 3 kgw'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 3.8), L('合力矩是 0，原本靜止的方向盤就不會開始轉', 'Zero net torque: a wheel at rest will not start turning'));
  }
  W5.register('n5sum', { canvas: 'cvs-n5sum', steps: [7.5, 7.5, 7.5, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
