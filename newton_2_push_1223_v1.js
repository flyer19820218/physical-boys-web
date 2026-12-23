/* newton_2 ｜ n2push 推購物車（4 步）：1 沒推力不動　2 往右推加速　3 放手等速　4 反向拉減速
   比例：1 m ＝ 110 px；加速度大小 0.5 m/s²，v 0→1.5 m/s（3 s；第 4 步停在 0.5 m/s）。忽略摩擦。腳下每 1 秒留一個速度箭頭。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const GY = 368, M = 110, HH = 152, VP = 52, MY = 420;   /* VP：1 m/s 畫幾 px */

  /* 右上角：速度與加速度（或合力）儀表 */
  function hud(c, v, F, aTxt) {
    P(c, 1, L('速度 ', 'Speed ') + v.toFixed(1) + ' m/s', 480, 96, C.v, 28);
    T(c, 1, aTxt, 790, 96, C.a, 24);
  }
  function title(c, s) { P(c, 1, s, 480, 44, C.white, 24); }
  /* 每秒一個速度箭頭 */
  function mark(c, x, v, sec, a) {
    A(c, a, () => {
      N2.line(c, [[x, GY + 6], [x, MY]], 'rgba(246,243,234,0.45)', 2, [4, 5]);
      c.fillStyle = C.v; c.beginPath(); c.arc(x, MY, 6, 0, 7); c.fill();
      N2.vel(c, x, MY, v * VP);
    });
    T(c, a, String(sec), x, MY + 27, C.white, 22);
  }
  const sec = c => T(c, 1, L('第幾秒', 'Time (s)'), 24, MY + 27, C.white, 22, 'left');
  const mid = x => x + 100;   /* 車身中心 */

  function step1(c, s) {
    const u = s.u, x = 400;
    title(c, L('沒有推力，合力是 0', 'No push: net force is 0'));
    N2.ground(c, GY, { tick: M });
    N2.push(c, x - 110, GY, {});
    N2.shop(c, x, GY, HH, 0);
    hud(c, 0, 0, L('加速度 0', 'Acceleration 0'));
    T(c, fin(u, 0.8), L('沒有人推', 'Nobody pushes'), mid(x), GY - 186, C.F, 24);
    T(c, fin(u, 2.2), L('過了 ' + Math.min(3, Math.max(0, Math.floor(u - 2))) + ' 秒，位置沒變', Math.min(3, Math.max(0, Math.floor(u - 2))) + ' s later: same place'), mid(x), MY, C.white, 24);
    N2.cap(c, fin(u, 5.2), L('車子原本靜止，沒有力就繼續靜止', 'At rest with no force: it stays at rest'));
  }

  const X0 = 210;
  function step2(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 1) * 0.6)), d = 0.25 * t * t, x = X0 + d * M, v = 0.5 * t;
    title(c, L('持續往右推', 'Keep pushing to the right'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 3; k++) mark(c, mid(X0 + 0.25 * k * k * M), 0.5 * k, k, t >= k ? fin(u, 1 + k / 0.6, 0.35) : 0);
    N2.shop(c, x, GY, HH, d * M);
    N2.push(c, x + 2, GY, { walk: d * M });
    hud(c, v, 1, L('加速度向右', 'Acceleration: right'));
    N2.force(c, x + 4, GY - 200, 120, C.F, L('推力', 'Push'));
    N2.vel(c, x + 214, GY - 90, v * VP);
    N2.cap(c, fin(u, 6.3), L('力和運動同方向：速度越來越大', 'Force along the motion: speed goes up'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 1) * 0.6)), x = X0 + 1.5 * t * M;
    title(c, L('放手，沒有推力（忽略摩擦）', 'Let go: no push (no friction)'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 3; k++) mark(c, mid(X0 + 1.5 * k * M) - 60, 1.5, k, t >= k ? fin(u, 1 + k / 0.6, 0.35) : 0);
    N2.shop(c, x, GY, HH, 1.5 * t * M);
    N2.push(c, X0 - 8, GY, {});
    hud(c, 1.5, 0, L('加速度 0', 'Acceleration 0'));
    N2.vel(c, x + 74, GY - 172, 1.5 * VP);
    T(c, fin(u, 3), L('手已離開', 'Hands off'), X0 + 12, GY - 152, C.F, 24, 'left');
    N2.cap(c, fin(u, 6.3), L('合力 0：每秒走的距離一樣，速度不變', 'Net force 0: equal distance each second'));
  }

  function step4(c, s) {
    const u = s.u, t = Math.min(2, Math.max(0, (u - 1) * 0.42)), v = 1.5 - 0.5 * t, d = 1.5 * t - 0.25 * t * t, X4 = 330, x = X4 + d * M, sc = 0.4;
    title(c, L('車子還在往右走，March 往左拉', 'The cart still moves right; March pulls left'));
    N2.ground(c, GY, { tick: M });
    sec(c);
    for (let k = 0; k <= 2; k++) mark(c, mid(X4 + (1.5 * k - 0.25 * k * k) * M) - 60, 1.5 - 0.5 * k, k, t >= k ? fin(u, 1 + k / 0.42, 0.35) : 0);
    N2.shop(c, x, GY, HH, d * M);
    const rx = x - 74, hy = GY - (562 - 285) * sc;
    N2.rope(c, rx - 4, hy, x + 34, hy);
    N2.pull(c, rx, GY, { sc });
    hud(c, v, -1, L('加速度向左', 'Acceleration: left'));
    N2.force(c, x + 26, GY - 196, -120, C.F, L('拉力', 'Pull'));
    N2.vel(c, x + 60, GY - 172, v * VP);
    N2.cap(c, fin(u, 6.3), L('力和運動反方向：速度越來越小', 'Force against the motion: speed goes down'));
  }

  W5.register('n2push', { canvas: 'cvs-n2push', steps: [7, 8.5, 8.5, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
