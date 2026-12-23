/* newton_5 ｜ n5shoulder 瑪爾斯肩挑（4 步）：1 右端較重，會往右倒　2 以肩為支點算力矩　3 手下拉 F ＝ 6 kgw　4 肩支撐力 16 kgw
   1 cm＝K px（木棒、手的位置、瑪爾斯身高 165 cm 同一把尺）；1 kgw＝UF px。木棒重量忽略不計。
   F 與支撐力由力矩平衡、合力為零算出：F＝(6×90−4×90)÷30，N＝4＋6＋F。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease, RAD } = N5;
  const K = 2.25, FY = 476, O = [480, FY - 302], ARM = 90 * K, HD = 30 * K, WL = 4, WR = 6, UF = 7;
  const F = (WR * 90 - WL * 90) / 30, N = WL + WR + F, TIP = 7 * RAD;
  const at = (l, th, off) => [O[0] + l * Math.cos(th) - (off || 0) * Math.sin(th), O[1] + l * Math.sin(th) + (off || 0) * Math.cos(th)];

  /* 一桶重物，繩子鉛直垂下 */
  function load(c, l, th, kg) {
    const p = at(l, th), s = kg === 6 ? 1.18 : 1, top = p[1] + 74, w = 52 * s, h = 46 * s;
    N5.line(c, [[p[0], p[1]], [p[0], top - 22]], '#4a3014', 5); N5.line(c, [[p[0], p[1]], [p[0], top - 22]], '#d8b27a', 3); c.strokeStyle = '#8b9ca6'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(p[0] - w / 2 + 2, top + 2); c.quadraticCurveTo(p[0], top - 46, p[0] + w / 2 - 2, top + 2); c.stroke();
    const g = c.createLinearGradient(p[0] - w / 2, 0, p[0] + w / 2, 0); g.addColorStop(0, '#dfe8ec'); g.addColorStop(1, '#71848e'); c.fillStyle = g; c.beginPath(); c.moveTo(p[0] - w / 2, top); c.lineTo(p[0] + w / 2, top); c.lineTo(p[0] + w * 0.4, top + h); c.lineTo(p[0] - w * 0.4, top + h); c.closePath(); c.fill(); c.strokeStyle = '#2f3d45'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#8a6844'; c.beginPath(); c.ellipse(p[0], top, w / 2, 7, 0, 0, 7); c.fill(); c.stroke();
    T(c, 1, kg + ' kgw', p[0], top + h + 20, C.w, 24);
  }
  /* 瑪爾斯面朝左；遠側手臂（在身體後面）伸到肩前 30 cm 握住木棒 */
  function march(c, th, a, grab) {
    const h = 165 * K, sx = O[0] - 2, sy = O[1] + 16, g = at(-HD, th);
    A(c, a, () => {
      N5.shadow(c, O[0] + 2, FY + 2, 60);
      if (grab) { const el = [sx - HD * 0.62, sy + 48], hx = g[0] + 6, hy = g[1] + 12; c.save(); c.globalAlpha *= Math.min(1, grab);
      [['#101c33', 27], ['#2f4f93', 23]].forEach(q => N5.line(c, [[sx, sy + 6], el], q[0], q[1])); [['#5a2c18', 17], ['#f2a37c', 13]].forEach(q => N5.line(c, [el, [hx, hy]], q[0], q[1])); c.restore(); }
      N5.walk(c, O[0] + 6, FY + 4, h, { flip: true });
    });
    return g;
  }
  function scene(c, th, o) {
    N5.room(c, FY); const g = [0, 0], a = o.a == null ? 1 : o.a;
    march(c, th, a, o.grab); N5.beam(c, O[0], O[1], th, -ARM - 8, ARM + 8, 13); 
    if (o.grab) { const p = at(-HD, th); A(c, a * o.grab, () => N5.hand(c, 'grip', p[0], p[1], 2.6, { rot: -Math.PI / 2 + th, flipY: false })); }
    load(c, -ARM, th, WL); load(c, ARM, th, WR);
  }
  const wf = (c, a) => { N5.force(c, O[0] - ARM, O[1], 0, WL * UF, C.w, { a, head: 18 }); N5.force(c, O[0] + ARM, O[1], 0, WR * UF, C.w, { a, head: 18 }); };
  function box(c, a, side, name, l1, l2) {
    const l = side < 0, col = l ? C.ccw : C.cw, x = l ? 20 : 720, h = l2 ? 142 : 104; N5.panel(c, a, x, 84, 220, h, col); T(c, a, name, x + 110, 110, col, 24); T(c, a, l1, x + 110, 150, C.white, 26); if (l2) T(c, a, l2, x + 110, 194, C.f, 26);
  }

  function step1(c, s) {
    const u = s.u, th = TIP * ease((u - 2) / 2.2); scene(c, th, {}); N5.pivot(c, O[0], O[1], 9);
    N5.turn(c, O[0], O[1], 128, -54 * RAD, -12 * RAD, C.cw, { a: fin(u, 3.6), head: 28 });
    T(c, fin(u, 0.6), L('肩（支點）', 'Pivot'), O[0] + 46, O[1] + 44, C.piv, 24, 'left');
    P(c, 1, L('肩在正中間，兩端離肩都是 90 cm', 'Shoulder at the middle: 90 cm to each end'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('右端比較重，木棒會往右倒', 'The right end is heavier, so the pole tips right'), C.cw);
  }
  function arms(c, a) { N5.arm(c, a, O[0], O[1], O[0] - ARM, O[1]); N5.arm(c, a, O[0], O[1], O[0] + ARM, O[1]); }
  function names(c, a) { T(c, a, '90 cm', O[0] - ARM + 56, O[1] - 26, C.arm, 22); T(c, a, '90 cm', O[0] + ARM - 56, O[1] - 26, C.arm, 22); }
  function step2(c, s) {
    const u = s.u, th = TIP * (1 - ease(u / 0.8)); scene(c, th, {}); arms(c, fin(u, 1)); names(c, fin(u, 1)); wf(c, fin(u, 1.4)); N5.pivot(c, O[0], O[1], 9);
    box(c, fin(u, 2), -1, L('逆時針', 'CCW'), '4 × 90 ＝ 360'); box(c, fin(u, 3), 1, L('順時針', 'CW'), '6 × 90 ＝ 540');
    P(c, 1, L('先把木棒定格在水平，以肩為支點', 'Freeze it level; take the shoulder as pivot'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('順時針多了 180 kgw·cm，會往右轉', 'Clockwise is larger by 180 kgw·cm'), C.cw);
  }
  function step3(c, s) {
    const u = s.u; scene(c, 0, { grab: fin(u, 0, 0.6) }); arms(c, 1); names(c, 1); wf(c, 1); N5.pivot(c, O[0], O[1], 9);
    N5.force(c, O[0] - HD, O[1], 0, F * UF, C.f, { a: fin(u, 0.8), head: 18 }); T(c, fin(u, 1), 'F', O[0] - HD - 24, O[1] + F * UF + 2, C.f, 26);
    const d = fin(u, 1.6); A(c, d * 0.8, () => [O[0] - HD, O[0]].forEach(x => N5.line(c, [[x, O[1] - 14], [x, O[1] - 74]], C.f, 2, [4, 6]))); N5.dim(c, d, O[0] - HD, O[1] - 80, O[0], O[1] - 80, C.f);
    T(c, d, '30 cm', O[0] - HD - 12, O[1] - 80, C.f, 22, 'right');
    box(c, 1, -1, L('逆時針', 'CCW'), '4 × 90 ＝ 360', fin(u, 2.2) > 0.5 ? L('＋ F × 30', '+ F × 30') : ' '); box(c, 1, 1, L('順時針', 'CW'), '6 × 90 ＝ 540');
    P(c, fin(u, 3), '4 × 90 ＋ F × 30 ＝ 6 × 90', 480, 412, C.white, 28);
    P(c, 1, L('手在肩左側 30 cm，向下拉 F', 'Hand pulls down with F, 30 cm left of the shoulder'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4.4), L('F ＝ 180 ÷ 30 ＝ 6 kgw，木棒水平', 'F = 180 ÷ 30 = 6 kgw: the pole is level'), C.f);
  }
  function step4(c, s) {
    const u = s.u; scene(c, 0, { grab: 1, a: 1 - 0.62 * ease(u / 0.8) }); wf(c, 1); N5.force(c, O[0] - HD, O[1], 0, F * UF, C.f, { head: 18 }); T(c, 1, '6 kgw', O[0] - HD - 14, O[1] + F * UF + 8, C.f, 24, 'right');
    N5.force(c, O[0], O[1], 0, -N * UF, C.arm, { a: fin(u, 1.6) }); N5.pivot(c, O[0], O[1], 9); T(c, fin(u, 2), L('肩的支撐力 N', 'Shoulder support N'), O[0] + 26, O[1] - 84, C.arm, 24, 'left');
    N5.panel(c, fin(u, 0.8), 20, 84, 220, 148, C.w); T(c, fin(u, 0.8), L('三個向下的力', 'Three downward'), 130, 112, C.white, 24); T(c, fin(u, 0.8), '4 ＋ 6 ＋ 6', 130, 156, C.w, 28); T(c, fin(u, 0.8), '＝ 16 kgw', 130, 200, C.w, 28);
    P(c, fin(u, 2.8), 'N ＝ 4 ＋ 6 ＋ 6 ＝ 16 kgw', 480, 412, C.arm, 28);
    P(c, 1, L('再看合力：木棒沒有上下移動', 'Now the net force: the pole stays put'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('肩往上撐 16 kgw，手拉的力也要算進去', 'The shoulder holds 16 kgw, hand pull included'));
  }
  W5.register('n5shoulder', { canvas: 'cvs-n5shoulder', steps: [7, 7.5, 8.5, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
