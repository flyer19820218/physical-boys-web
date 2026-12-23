/* newton_5 ｜ n5arm 力臂作圖（5 步）：1 斜斜地拉　2 延長成施力線　3 支點作垂線　4 垂線長就是力臂 d　5 力矩＝施力×力臂
   O 支點、E 施力點、方向 35° 斜向下；垂足與力臂長度全部由 N5.foot 算出，不手填座標。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, seg, ease, RAD } = N5;
  const FY = 468, H = 230, O = [170, 252], E = [570, 252], TH = 35 * RAD, D = [Math.cos(TH), Math.sin(TH)], FL = 120;
  const F = N5.foot(O, E, D[0], D[1]);
  const HANDY = FY - 272 * H / 536, RL = (HANDY - E[1]) / D[1], HX = E[0] + RL * D[0];

  function base(c, pull) {
    N5.bg(c); c.fillStyle = 'rgba(9,24,19,0.45)'; c.fillRect(0, FY, 960, 540 - FY); N5.line(c, [[0, FY], [960, FY]], 'rgba(246,243,234,0.5)', 3);
    /* 牆與固定座 */
    const g = c.createLinearGradient(60, 0, 130, 0); g.addColorStop(0, '#7c8c86'); g.addColorStop(1, '#a9b8b1'); c.fillStyle = g; c.fillRect(56, 150, 62, FY - 150); c.strokeStyle = 'rgba(9,24,19,0.7)'; c.lineWidth = 2; c.strokeRect(56, 150, 62, FY - 150);
    c.fillStyle = '#5f717b'; c.beginPath(); c.moveTo(118, O[1] - 26); c.lineTo(O[0] + 4, O[1] - 14); c.lineTo(O[0] + 4, O[1] + 14); c.lineTo(118, O[1] + 26); c.closePath(); c.fill(); c.stroke();
    N5.beam(c, O[0], O[1], 0, -14, E[0] - O[0] + 14, 20);
    N5.shadow(c, HX + 60, FY + 3, 84); N5.rope(c, E[0], E[1], HX, HANDY, 6); N5.tug(c, HX + 150 * H / 536, FY + 2, H, { flip: true });
    N5.force(c, E[0], E[1], D[0] * FL, D[1] * FL, C.f, { a: pull }); T(c, pull, L('施力 F', 'Force F'), E[0] + 74, E[1] + 6, C.f, 24, 'left');
    N5.pivot(c, O[0], O[1]); T(c, 1, L('支點', 'Pivot'), O[0] + 8, O[1] + 40, C.piv, 24);
  }
  /* 施力線：從 E 往兩頭延長，k＝延長比例 */
  function action(c, k) {
    if (k <= 0) return; const b = -F.t + 60;
    N5.dash(c, 1, E[0], E[1], E[0] - D[0] * b * k, E[1] - D[1] * b * k);
  }
  const lineName = (c, a) => T(c, a, L('施力線', 'Line of action'), 420, 118, C.f, 24, 'left');
  function perp(c, a, k) { N5.arm(c, a, O[0], O[1], F.x, F.y, k); N5.right(c, fin(k, 0.95, 0.05) * a, F.x, F.y, Math.atan2(O[1] - F.y, O[0] - F.x), TH, 18); }
  const dName = (c, a, str) => P(c, a, str, (O[0] + F.x) / 2 - 24, (O[1] + F.y) / 2 - 6, C.arm, 26, 'right');

  function step1(c, s) {
    const u = s.u; base(c, fin(u, 1));
    P(c, 1, L('木棒一端釘在牆上，可以轉', 'One end is pinned to the wall and can turn'), 680, 36, C.white, 24);
    N5.cap(c, fin(u, 2.6), L('繩子斜斜地拉，力臂在哪裡？', 'The rope pulls at an angle. Where is the lever arm?'));
  }
  function step2(c, s) {
    const u = s.u, k = ease((u - 0.8) / 2.2); base(c, 1); action(c, k); lineName(c, fin(u, 2.8));
    P(c, 1, L('第一步：沿著力的方向畫一條長線', 'First: draw a long line along the force'), 680, 36, C.white, 24);
    N5.cap(c, fin(u, 3.4), L('把力的方向延長成直線，就是施力線', 'Extend the force into a line: the line of action'), C.f);
  }
  function step3(c, s) {
    const u = s.u, k = ease((u - 0.8) / 2); base(c, 1); action(c, 1); lineName(c, 1); perp(c, 1, k); N5.pivot(c, O[0], O[1]);
    P(c, 1, L('第二步：從支點向施力線作垂線', 'Next: drop a perpendicular from the pivot'), 680, 36, C.white, 24);
    T(c, fin(u, 3), '90°', F.x + 2, F.y - 24 + 74, C.white, 24, 'left');
    N5.cap(c, fin(u, 3.6), L('從支點出發，和施力線垂直', 'Start at the pivot, meet the line at 90°'), C.white);
  }
  function step4(c, s) {
    const u = s.u; base(c, 1); action(c, 1); lineName(c, 1); perp(c, 1, 1); N5.pivot(c, O[0], O[1]);
    dName(c, fin(u, 0.6), L('力臂 d', 'Arm d')); const a = fin(u, 2.4);
    N5.dim(c, a, O[0], 318, E[0], 318, C.dim); P(c, a, L('這段是棒長，不是力臂', 'Bar length, not the lever arm'), 370, 356, C.dim, 22);
    P(c, 1, L('這條垂線的長度，就是力臂', 'The length of this perpendicular is the lever arm'), 680, 36, C.white, 24);
    N5.cap(c, fin(u, 3.8), L('力臂 d：支點到施力線的垂直距離', 'Lever arm d: perpendicular distance to the line'));
  }
  function step5(c, s) {
    const u = s.u; base(c, 1); action(c, 1); lineName(c, 1); perp(c, 1, 1); N5.pivot(c, O[0], O[1]);
    dName(c, 1, L('力臂 d', 'Arm d')); const a = fin(u, 0.8);
    N5.panel(c, a, 176, 312, 400, 128, C.arm); T(c, a, L('力矩 ＝ 施力 × 力臂', 'Torque = force × arm'), 376, 348, C.white, 30); T(c, fin(u, 1.8), L('τ ＝ F × d', 'τ = F × d'), 376, 404, C.arm, 36);
    P(c, 1, L('有了力臂，就能算力矩', 'With the lever arm, we can find the torque'), 680, 36, C.white, 24);
    N5.cap(c, fin(u, 3), L('力越大、力臂越長，轉動效果越大', 'More force or a longer arm: more turning effect'));
  }
  W5.register('n5arm', { canvas: 'cvs-n5arm', steps: [6, 6.5, 6.5, 7, 7], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
