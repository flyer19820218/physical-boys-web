/* newton_2 ｜ n2net 合力（4 步）：1 左右 30 N 抵消　2 左 10 N、右 30 N → 合力 20 N　3 10 kg → a＝2 m/s²　4 1 N＝1 kg·m/s²
   力的比例尺：1 N ＝ 5 px（第 4 步的 1 N 另外放大並註明）。地面無摩擦。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const GY = 330, K = 5, BW = 170, BH = 96;
  const box = (c, cx, d, str, w, h) => N2.trolley(c, cx, GY, w || BW, h || BH, d, str);

  /* 左右兩條拉繩力：FL、FR 牛頓 */
  function pulls(c, cx, FL, FR, sFL) {
    const y = GY - 84;
    N2.force(c, cx - 78, y, -FL * K, C.F, sFL + ' N', { size: 26, lx: Math.min(cx - 78 - FL * K / 2, cx - 122) });
    N2.force(c, cx + 78, y, FR * K, C.F, FR + ' N', { size: 26 });
  }

  function step1(c, s) {
    const u = s.u;
    P(c, 1, L('10 kg 的箱車，左右同時受力（忽略摩擦）', '10 kg cart pulled both ways (no friction)'), 480, 48, C.white, 24);
    N2.ground(c, GY, { tick: 80 });
    const g = fin(u, 0.6, 1), y = GY - 84;
    box(c, 480, 0, '10 kg');
    N2.force(c, 402, y, -150 * g, C.F, '30 N', { size: 26, lx: 327, a: g }); N2.force(c, 558, y, 150 * g, C.F, '30 N', { size: 26, lx: 633, a: g });
    T(c, fin(u, 2.4), L('合力 ＝ 30 − 30 ＝ 0', 'Net force = 30 − 30 = 0'), 480, 400, C.net, 30);
    T(c, fin(u, 3.6), L('加速度 0，車子不動', 'Acceleration 0: it stays still'), 480, 446, C.a, 26);
    N2.cap(c, fin(u, 5), L('兩力一樣大、方向相反：互相抵消', 'Equal and opposite: they cancel'));
  }

  function step2(c, s) {
    const u = s.u, FL = 30 - 20 * fin(u, 0.8, 1.2), S = 8;
    P(c, 1, L('左邊的拉力減成 10 N，先看這一瞬間的力', 'Left pull drops to 10 N: forces at this moment'), 480, 48, C.white, 24);
    N2.ground(c, GY, { tick: 80 });
    box(c, 480, 0, '10 kg'); pulls(c, 480, FL, 30, String(Math.round(FL)));
    /* 下方：右 30 扣掉左 10，剩 20 */
    const a = fin(u, 2.6), b = fin(u, 4), x0 = 360, y = 412;
    A(c, a * (1 - 0.6 * b), () => N2.force(c, x0, y, 30 * S, C.F, ''));
    A(c, a, () => N2.force(c, x0 + 30 * S, y + 32, -10 * S * fin(u, 3.2), C.F, ''));
    A(c, b, () => N2.line(c, [[x0 + 20 * S, y - 22], [x0 + 20 * S, y + 46]], C.white, 2, [5, 5]));
    N2.force(c, x0, y, 20 * S * b, C.net, '', { th: 17 });
    T(c, b, '20 N', x0 + 10 * S, y - 34, C.net, 26);
    T(c, a, L('右 30 N', 'Right 30 N'), x0 - 20, y, C.F, 24, 'right');
    T(c, fin(u, 3.2), L('左 10 N', 'Left 10 N'), x0 + 30 * S + 20, y + 32, C.F, 24, 'left');
    N2.cap(c, fin(u, 5), L('合力 ＝ 30 − 10 ＝ 20 N，向右', 'Net force = 30 − 10 = 20 N, right'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 2.6) * 0.8)), M = 58, X0 = 150, x = X0 + t * t * M;
    P(c, 1, L('合力 20 N 作用在 10 kg 上', 'Net force 20 N acts on 10 kg'), 480, 48, C.white, 24);
    /* 算式 */
    const y = 126, a1 = fin(u, 0.4), a2 = fin(u, 1.3);
    T(c, a1, 'a ＝', 244, y, C.a, 30, 'right'); N2.frac(c, a1, L('合力', 'Net force'), L('質量', 'Mass'), 336, y, C.net, C.m, 26);
    T(c, a2, '＝', 432, y, C.white, 30); N2.frac(c, a2, '20 N', '10 kg', 502, y, C.net, C.m, 26);
    T(c, a2, '＝ 2 m/s²', 566, y, C.a, 32, 'left');
    N2.ground(c, GY, { tick: M });
    box(c, x, t * t * M, '10 kg', 150, 84);
    N2.force(c, x + 68, GY - 78, 100, C.net, '20 N', { size: 26 });
    for (let k = 0; k <= 3; k++) {
      const xx = X0 + k * k * M, a = t >= k ? fin(u, 2.6 + k / 0.8, 0.3) : 0, dx = k ? 0 : -30;
      A(c, a, () => { N2.line(c, [[xx, GY + 6], [xx, 380]], 'rgba(246,243,234,0.45)', 2, [4, 5]); c.fillStyle = C.v; c.beginPath(); c.arc(xx, 384, 6, 0, 7); c.fill(); N2.vel(c, xx, 384, 2 * k * 26); });
      T(c, a, (2 * k) + ' m/s', xx + dx, 414, C.v, 24);
      T(c, a, k + ' s', xx + dx, 444, C.white, 22);
    }
    N2.cap(c, fin(u, 6.8), L('每秒多 2 m/s。F＝ma 的 F 是合力', '+2 m/s every second. F in F = ma is net force'));
  }

  function step4(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 1.4) * 0.75)), M = 110, X0 = 130, x = X0 + 0.5 * t * t * M;
    P(c, 1, L('換成 1 kg 的物體，合力 1 N', 'Now 1 kg, with a net force of 1 N'), 480, 48, C.white, 24);
    N2.ground(c, GY, { tick: M });
    box(c, x, 0.5 * t * t * M, '1 kg', 104, 60);
    N2.force(c, x + 46, GY - 66, 80, C.net, '1 N', { size: 28 });
    T(c, 1, L('（1 N 的箭頭放大畫）', '(1 N arrow enlarged)'), 760, 108, C.dim, 22);
    for (let k = 0; k <= 3; k++) {
      const xx = X0 + 0.5 * k * k * M, a = t >= k ? fin(u, 1.4 + k / 0.75, 0.3) : 0, dx = k ? 0 : -26;
      A(c, a, () => { N2.line(c, [[xx, GY + 6], [xx, 380]], 'rgba(246,243,234,0.45)', 2, [4, 5]); c.fillStyle = C.v; c.beginPath(); c.arc(xx, 384, 6, 0, 7); c.fill(); N2.vel(c, xx, 384, k * 40); });
      T(c, a, k + ' m/s', xx + dx, 414, C.v, 24);
      T(c, a, k + ' s', xx + dx, 444, C.white, 22);
    }
    T(c, fin(u, 5.6), L('加速度 1 m/s²', 'a = 1 m/s²'), 260, 108, C.a, 28);
    N2.cap(c, fin(u, 6.4), L('1 N：讓 1 kg 每秒多 1 m/s　1 N ＝ 1 kg·m/s²', '1 N gives 1 kg an extra 1 m/s each second: 1 kg·m/s²'));
  }

  W5.register('n2net', { canvas: 'cvs-n2net', steps: [7, 7.5, 9.5, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
