/* newton_5 ｜ n5spin 判斷轉向（4 步）：1 左端下壓→逆時針　2 右端下壓→順時針　3 右端上抬→逆時針　4 壓在支點→不轉
   轉向不手填：由 N5.foot(支點, 施力點, 力的方向).s 算出（+1 順時針、−1 逆時針、0 不轉）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease, RAD } = N5;
  const O = [480, 300], HL = 270, ARM = 230, TH = 22, BY = 462, FL = 84, MAX = 15 * RAD;

  function clock(c, u) {
    const x = 846, y = 126, r = 50; c.fillStyle = 'rgba(9,24,19,0.8)'; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); c.fillStyle = '#f3ecda'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#b98b4e'; c.lineWidth = 5; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; N5.line(c, [[x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11)], [x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6)]], '#5b5341', 3); }
    const a = -Math.PI / 2 + u * 0.9; N5.line(c, [[x, y], [x + 32 * Math.cos(a), y + 32 * Math.sin(a)]], '#2b2f2c', 5); N5.line(c, [[x, y], [x + 20 * Math.cos(a / 12 - 1), y + 20 * Math.sin(a / 12 - 1)]], '#2b2f2c', 6);
    c.fillStyle = '#c4452f'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    N5.turn(c, x, y, r + 18, -2.5, -0.7, C.cw, { lw: 5, head: 18 });
    T(c, 1, L('指針走的方向', 'Clock direction'), x, y + 78, C.cw, 22);
  }
  /* pos −1 左端、+1 右端、0 支點；up＝往上抬 */
  function scene(c, u, pos, up) {
    N5.bg(c); c.fillStyle = 'rgba(9,24,19,0.45)'; c.fillRect(0, BY, 960, 540 - BY); N5.line(c, [[0, BY], [960, BY]], 'rgba(246,243,234,0.5)', 3);
    const E0 = [O[0] + pos * ARM, O[1]], s = N5.foot(O, E0, 0, up ? -1 : 1).s, th = s * MAX * ease((u - 1.8) / 1.8);
    N5.tri(c, O[0], O[1], BY, 46);
    if (s) A(c, 0.35 * fin(u, 2), () => { c.save(); c.setLineDash([9, 9]); c.strokeStyle = C.white; c.lineWidth = 2; c.strokeRect(O[0] - HL, O[1] - TH / 2, 2 * HL, TH); c.restore(); });
    N5.beam(c, O[0], O[1], th, -HL, HL, TH);
    /* 施力點在棒面上，跟著棒一起轉；力維持和棒垂直 */
    const cs = Math.cos(th), sn = Math.sin(th), off = up ? TH / 2 : -TH / 2, X = O[0] + pos * ARM * cs - off * sn, Y = O[1] + pos * ARM * sn + off * cs, k = up ? -1 : 1, dn = [-sn * k, cs * k];
    const come = (1 - ease(u / 0.9)) * 60, fa = fin(u, 1, 0.5);
    N5.hand(c, up ? 'hold' : 'press', X - dn[0] * come, Y - dn[1] * come, 7.4, { rot: th, flip: pos > 0 });
    N5.arm(c, fin(u, 1.5) * (pos ? 1 : 0), O[0], O[1], O[0] + pos * ARM * cs, O[1] + pos * ARM * sn);
    N5.force(c, X, Y, dn[0] * FL, dn[1] * FL, C.f, { a: fa }); N5.pivot(c, O[0], O[1]);
    /* 轉向箭頭畫在支點上方 */
    if (s) N5.turn(c, O[0], O[1], 118, s > 0 ? -140 * RAD : -40 * RAD, s > 0 ? -40 * RAD : -140 * RAD, s > 0 ? C.cw : C.ccw, { a: fin(u, 3), lw: 12, head: 34 });
    T(c, 1, L('支點', 'Pivot'), O[0], BY - 24, C.piv, 24); clock(c, u);
    return { X, Y, s, fx: X + dn[0] * FL, fy: Y + dn[1] * FL };
  }
  const turnTxt = (c, a, s) => P(c, a, s > 0 ? L('順時針', 'Clockwise') : s < 0 ? L('逆時針', 'Counterclockwise') : L('不轉', 'No turning'), O[0], 134, s > 0 ? C.cw : s < 0 ? C.ccw : C.white, 30);

  function step1(c, s) {
    const u = s.u, r = scene(c, u, -1, false); turnTxt(c, fin(u, 3.2), r.s); T(c, fin(u, 1.2), L('向下壓', 'push down'), r.fx - 24, r.fy - 12, C.f, 24, 'right');
    P(c, 1, L('在左端往下壓', 'Press down on the left end'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('左端往下，和時鐘指針反方向：逆時針', 'Left end goes down: opposite to a clock'), C.ccw);
  }
  function step2(c, s) {
    const u = s.u, r = scene(c, u, 1, false); turnTxt(c, fin(u, 3.2), r.s); T(c, fin(u, 1.2), L('向下壓', 'push down'), r.fx + 24, r.fy - 12, C.f, 24, 'left');
    P(c, 1, L('同樣往下壓，換到右端', 'Same downward push, now on the right end'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('右端往下，和時鐘指針同方向：順時針', 'Right end goes down: same way as a clock'), C.cw);
  }
  function step3(c, s) {
    const u = s.u, r = scene(c, u, 1, true); turnTxt(c, fin(u, 3.2), r.s); T(c, fin(u, 1.2), L('向上抬', 'lift up'), r.fx - 20, r.fy + 12, C.f, 24, 'right');
    P(c, 1, L('還是右端，改成往上抬', 'Still the right end, but lift it up'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('右端往上：逆時針。位置和方向都要看', 'Right end goes up: check both position and direction'), C.ccw);
  }
  function step4(c, s) {
    const u = s.u, r = scene(c, u, 0, false); N5.dash(c, fin(u, 2), O[0], 176, O[0], 420); N5.force(c, r.X, r.Y, 0, FL, C.f, { a: fin(u, 1, 0.5) }); N5.pivot(c, O[0], O[1]);
    turnTxt(c, fin(u, 3), 0); T(c, fin(u, 1.2), L('向下壓', 'push down'), r.fx + 60, r.fy - 6, C.f, 24, 'left'); P(c, fin(u, 2.4), L('力臂 d ＝ 0', 'Lever arm d = 0'), 250, 380, C.arm, 24);
    P(c, 1, L('壓在支點正上方', 'Press right on top of the pivot'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 3.8), L('施力線通過支點，力矩是 0', 'The force line passes the pivot: zero torque'), C.white);
  }
  W5.register('n5spin', { canvas: 'cvs-n5spin', steps: [7, 7, 7, 7], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
