/* newton_2 ｜ n2pitch 投球（4 步）：1 150 g＝0.15 kg　2 a＝30÷0.15＝200　3 推 0.2 秒 → 40 m/s　4 出手後水平等速
   第 3 步：0.2 s 放慢成約 4 秒，位置＝½·200·t²（1 m＝75 px，0.2 s 共 4 m）。
   第 4 步：1 m＝40 px，每 0.1 s 水平走 4 m；球同時受重力略為下墜（½·9.8·t²），忽略空氣阻力。球和人的大小是示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin, seg } = N2;
  const GY = 384, HY = 152, BALL = 7.28;   /* HY 球心高：跨步時的頭頂上方，球不會被頭擋住 */
  /* March 投球（N2M 程式手繪）：o 給 N2M.pitch。球要先畫，人再畫上去，手指才會扣住球 */
  const thrower = (c, o) => { const p = N2M.pitch(Object.assign({ y: HY - GY, r: BALL }, o)); p.y = GY; if (o.back) { p.hip[0] -= o.back * 6; p.lean -= o.back * 0.05; } N2M.draw(c, p); };

  function baseball(c, x, y, r, rot) {
    W5.ball(c, x, y, r, '#efe9dc');
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
    c.strokeStyle = '#d0403a'; c.lineWidth = Math.max(.68, r * .07);
    [-1, 1].forEach(d => {
      c.beginPath(); c.arc(d * r * 1.25, 0, r * 0.85, 0, 7); c.stroke();
      for (let i = -3; i <= 3; i++) { const q = i * 0.24 + (d > 0 ? Math.PI : 0), ex = d * r * 1.25 + Math.cos(q) * r * 0.85, ey = Math.sin(q) * r * 0.85, k = r * 0.11; c.beginPath(); c.moveTo(ex - Math.cos(q) * k, ey - k * 0.8); c.lineTo(ex + Math.cos(q) * k, ey + k * 0.3); c.stroke(); }
    });
    c.restore();
  }

  function step1(c, s) {
    const u = s.u;
    P(c, 1, L('一顆棒球的質量', 'The mass of a baseball'), 480, 46, C.white, 24);
    N2.ground(c, 400, { x0: 90, x1: 430 });
    const top = N2.scale(c, 260, 400, 250, '150 g', C.key);
    baseball(c, 260, top - 78, 78, 0.3);
    A(c, fin(u, 1.2), () => W5.arrow(c, 450, 250, 570, 250, C.white, 6, 20));
    T(c, fin(u, 1.2), '÷ 1000', 508, 216, C.white, 26);
    P(c, fin(u, 2), '0.15 kg', 720, 250, C.m, 44);
    T(c, fin(u, 3.2), '1 N ＝ 1 kg·m/s²', 720, 340, C.F, 28);
    T(c, fin(u, 3.2), L('力用 N，質量就要用 kg', 'Force in N needs mass in kg'), 720, 384, C.white, 24);
    N2.cap(c, fin(u, 4.6), L('代公式前，先把 g 換成 kg', 'Change g to kg before using the formula'));
  }

  function step2(c, s) {
    const u = s.u;
    P(c, 1, L('手往前推球，水平推力 30 N', 'The hand pushes the ball with 30 N'), 480, 46, C.white, 24);
    N2.ground(c, GY); const h = 270;
    baseball(c, h + 14, HY, BALL, 0); thrower(c, { bx0: h + 14 - 300, k: 1, back: 1 - W5.ease(seg(u, 0.1, 1)) });
    N2.force(c, h + 38, HY, 110, C.F, '30 N', { a: fin(u, 0.6), size: 28 });
    T(c, 1, '0.15 kg', h + 60, HY + 44, C.m, 26, 'left');
    const a = fin(u, 1.6), b = fin(u, 2.6);
    T(c, a, 'a ＝', 610, 190, C.a, 34, 'right'); N2.frac(c, a, '30 N', '0.15 kg', 690, 190, C.F, C.m, 30);
    P(c, b, '200 m/s²', 710, 300, C.a, 40);
    N2.cap(c, fin(u, 4), L('球很輕，30 N 就有很大的加速度', 'A light ball: 30 N gives a huge acceleration'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(0.2, Math.max(0, (u - 0.8) * 0.05)), M = 75, X0 = 170, d = 100 * t * t * M, h = X0 + d, v = 200 * t;
    P(c, 1, L('慢動作：', 'Slow motion: ') + t.toFixed(2) + ' s', 300, 46, C.key, 26);
    P(c, 1, L('速度 ', 'Speed ') + Math.round(v) + ' m/s', 660, 46, C.v, 28);
    N2.ground(c, GY, { tick: M });
    baseball(c, h + 14, HY, BALL, 0); thrower(c, { bx0: X0 + 14, k: t / 0.2 });
    N2.force(c, h + 40, HY - 38, 84, C.F, '30 N', { ly: -30 }); N2.vel(c, h + 40, HY - 8, v * 3);
    [0, 0.1, 0.2].forEach((q, i) => {
      const x = X0 + 14 + 100 * q * q * M, a = t >= q - 1e-9 ? fin(u, 0.8 + q / 0.05, 0.3) : 0;
      A(c, a, () => { N2.line(c, [[x, GY + 6], [x, 414]], 'rgba(246,243,234,0.45)', 2, [4, 5]); c.fillStyle = C.v; c.beginPath(); c.arc(x, 418, 6, 0, 7); c.fill(); });
      T(c, a, [0, 20, 40][i] + ' m/s', x + (i ? 6 : -36), 444, C.v, 22);
    });
    T(c, fin(u, 5.2), L('每 0.1 秒多 20 m/s', '+20 m/s every 0.1 s'), 800, 220, C.a, 24);
    T(c, fin(u, 5.6), '200 × 0.2 ＝ 40', 800, 264, C.white, 28);
    T(c, 1, L('（示意圖）', '(Not to scale)'), 880, 444, C.dim, 22);
    N2.cap(c, fin(u, 6.4), L('出手速度 40 m/s，等於時速 144 公里', 'Release speed 40 m/s, or 144 km/h'), C.key, 502);
  }

  function step4(c, s) {
    const u = s.u, t = Math.min(0.4, Math.max(0, (u - 0.8) * 0.1)), M = 40, h = 205, X = q => h + 14 + 40 * q * M, Y = q => HY + 4.9 * q * q * M;
    P(c, 1, L('慢動作：', 'Slow motion: ') + t.toFixed(2) + ' s', 300, 46, C.key, 26);
    P(c, 1, L('水平速度 40 m/s', 'Horizontal speed 40 m/s'), 660, 46, C.v, 26);
    N2.ground(c, GY, { tick: M * 4 }); if (t <= 0) baseball(c, X(0), Y(0), BALL, 0);
    thrower(c, { bx0: h + 14 - 300, k: 1, f: seg(u, 0.8, 2.6) });
    for (let k = 0; k <= 4; k++) {
      const q = k / 10, a = t >= q - 1e-9 ? fin(u, 0.8 + k, 0.3) : 0;
      if (t > q + 0.046) A(c, 0.4, () => baseball(c, X(q), Y(q), BALL, q * 40));
      T(c, a, q.toFixed(1) + ' s', X(q), 408, C.white, 22);
      if (k) { A(c, a, () => N2.brace(c, X(q - 0.1) + 5, X(q) - 5, 430, 1, C.key, 3)); T(c, a, '4 m', X(q - 0.05), 452, C.key, 24); }
    }
    if (t > 0) baseball(c, X(t), Y(t), BALL, t * 40);
    N2.vel(c, X(t) - 22, Y(t) - 36, 74);
    T(c, fin(u, 1.4), L('球離手後，水平推力 0 N', 'After release, horizontal push is 0 N'), 608, 246, C.F, 24);
    T(c, 1, L('只看水平方向，忽略空氣阻力', 'Horizontal motion only, no air drag'), 608, 291, C.dim, 22);
    N2.cap(c, fin(u, 5.4), L('沒有推力就沒有水平加速度，速度不再增加', 'No push, no horizontal acceleration: speed stays'), C.key, 502);
  }

  W5.register('n2pitch', { canvas: 'cvs-n2pitch', steps: [7, 6.5, 8.5, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();

