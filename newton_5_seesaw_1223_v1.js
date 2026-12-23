/* newton_5 ｜ n5seesaw 蹺蹺板（4 步）：1 空板水平　2 媽媽 60 kgw 坐 2 m，媽媽端下沉　3 妹妹 24 kgw 坐另一側 5 m　4 60×2＝24×5，回到水平
   1 m＝M px、1 kgw＝UF px。板子碰地的最大傾角由支點高度算出。
   兩邊力矩一樣大時，斜著的板子不會自己回正，所以第 4 步是用手把板子扶到水平再放手，放手後不再轉。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, seg, ease } = N5;
  const GY = 452, PH = 104, O = [480, GY - PH], M = 72, HL = 5.5 * M, TH = 18, UF = 1.3;
  const TILT = Math.asin((PH - TH / 2 - 1) / HL);          /* 媽媽那端剛好碰地 */

  function board(c, th) {
    N5.shadow(c, O[0], GY + 4, 90, 0.3); N5.tri(c, O[0], O[1] + TH / 2, GY, 44);
    N5.beam(c, O[0], O[1], th, -HL, HL, TH, { draw: () => { for (let i = -5; i <= 5; i++) if (i) N5.line(c, [[i * M, -TH / 2 + 2], [i * M, TH / 2 - 2]], 'rgba(50,28,8,0.75)', 2.5); } });
  }
  const at = (m, th, off) => [O[0] + m * M * Math.cos(th) - (off || 0) * Math.sin(th), O[1] + m * M * Math.sin(th) + (off || 0) * Math.cos(th)];
  /* 坐在座椅裡的人：who、離支點 m 公尺（左負右正）；dy＝還沒坐下時的離板高度 */
  function rider(c, who, m, th, dy, a) {
    const p = at(m, th, -TH / 2), mom = who === 'mom', w = mom ? 66 : 54, h = mom ? 36 : 30;
    A(c, a, () => {
      c.save(); c.translate(p[0], p[1] - dy); c.rotate(th);
      if (mom) N5.pic(c, 'mom', 89, 44, 142, 285, 0, -10, 176); else N5.pic(c, 'sis', 0, 0, 181, 260, 0, -8, 118);
      const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, mom ? '#ff9f6b' : '#6fd8a6'); g.addColorStop(1, mom ? '#c4552a' : '#2c8a62'); c.fillStyle = g; W5.rr(c, -w / 2 - 6, -h, w + 12, h, 9); c.fill(); c.strokeStyle = 'rgba(20,20,20,0.75)'; c.lineWidth = 2.5; c.stroke(); c.restore();
    });
  }
  function weight(c, m, th, F, a, str) { const p = at(m, th, 0); N5.force(c, p[0], p[1], 0, F * UF, C.w, { a }); T(c, a, str, p[0] + (m < 0 ? -18 : 18), p[1] + 44, C.w, 24, m < 0 ? 'right' : 'left'); }
  function arm(c, m, th, a, str) { const p = at(0, th), q = at(m, th); N5.arm(c, a, p[0], p[1], q[0], q[1]); const z = at(m * 0.5, th, -34); T(c, a, str, z[0], z[1], C.arm, 24); }

  function step1(c, s) {
    const u = s.u; N5.outdoor(c, GY); board(c, 0); N5.pivot(c, O[0], O[1], 9);
    A(c, fin(u, 1), () => N5.dash(c, 1, 60, O[1] - 60, 900, O[1] - 60, C.white)); T(c, fin(u, 1.2), L('水平', 'level'), 850, O[1] - 84, C.white, 24);
    P(c, 1, L('支點在正中央，每一格 1 m', 'Pivot at the center; each mark is 1 m'), 480, 36, C.white, 24); T(c, fin(u, 0.6), L('支點', 'Pivot'), O[0] + 60, GY - 30, C.piv, 24, 'left');
    N5.cap(c, fin(u, 2.4), L('沒有人坐：左右對稱，保持水平', 'Empty board: balanced and level'));
  }
  function step2(c, s) {
    const u = s.u, on = seg(u, 0.3, 1.2), th = -TILT * ease((u - 1.3) / 1.1); N5.outdoor(c, GY); board(c, th); rider(c, 'mom', -2, th, 60 * (1 - ease(on)), on);
    arm(c, -2, th, fin(u, 3), '2 m'); weight(c, -2, th, 60, fin(u, 1.6), '60 kgw'); N5.pivot(c, O[0], O[1], 9);
    P(c, 1, L('媽媽 60 kgw，坐在離支點 2 m 的地方', 'Mum, 60 kgw, sits 2 m from the pivot'), 480, 36, C.white, 24);
    P(c, fin(u, 3.6), L('板子水平時，逆時針力矩 60 × 2 ＝ 120', 'When level, CCW torque: 60 × 2 = 120'), 640, 120, C.ccw, 24);
    N5.cap(c, fin(u, 4.4), L('只有逆時針的力矩，媽媽這端下沉', 'Only a counterclockwise torque: Mum\'s end sinks'), C.ccw);
  }
  function step3(c, s) {
    const u = s.u, on = seg(u, 0.4, 1.4), th = -TILT; N5.outdoor(c, GY); board(c, th); rider(c, 'mom', -2, th, 0, 1); rider(c, 'sis', 5, th, 40 * (1 - ease(on)), on);
    arm(c, -2, th, 1, '2 m'); arm(c, 5, th, fin(u, 2.2), '5 m'); weight(c, -2, th, 60, 1, '60 kgw'); weight(c, 5, th, 24, fin(u, 1.6), '24 kgw'); N5.pivot(c, O[0], O[1], 9);
    P(c, 1, L('妹妹只有 24 kgw，坐到離支點 5 m', 'Little sister, 24 kgw, sits 5 m away'), 400, 36, C.white, 24);
    P(c, fin(u, 3), L('板子水平時，順時針力矩 24 × 5 ＝ 120', 'When level, CW torque: 24 × 5 = 120'), 420, 100, C.cw, 24);
    N5.cap(c, fin(u, 4), L('體重輕，但是坐得遠，力臂長', 'She is lighter, but her lever arm is longer'), C.cw);
  }
  function step4(c, s) {
    const u = s.u, th = -TILT * (1 - ease((u - 0.9) / 2)), off = seg(u, 3.3, 4); N5.outdoor(c, GY); board(c, th); rider(c, 'mom', -2, th, 0, 1); rider(c, 'sis', 5, th, 0, 1);
    arm(c, -2, th, 1, '2 m'); arm(c, 5, th, 1, '5 m'); weight(c, -2, th, 60, 1, '60 kgw'); weight(c, 5, th, 24, 1, '24 kgw'); N5.pivot(c, O[0], O[1], 9);
    const h = at(-5.1, th, TH / 2); A(c, 1 - off, () => N5.hand(c, 'hold', h[0] - 10 * off, h[1] + 40 * off, 5, { rot: th }));
    P(c, 1, u < 3.3 ? L('用手把板子扶到水平', 'Lift the board level by hand') : L('放手後，板子不再轉動', 'Let go: the board stays put'), 480, 36, C.white, 24);
    P(c, fin(u, 4.2), '60 × 2 ＝ 24 × 5', 480, 112, C.arm, 32);
    N5.cap(c, fin(u, 5), L('逆時針力矩 ＝ 順時針力矩，保持水平', 'CCW torque = CW torque: it stays level'));
  }
  W5.register('n5seesaw', { canvas: 'cvs-n5seesaw', steps: [6, 7.5, 7.5, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
