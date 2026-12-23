/* newton_3 ｜ n3scale 體重計（4 步）：50 kg 的瑪爾斯，取 g＝10
   1 站上體重計　2 牛三：人壓秤 N′、秤推人 N　3 只看人：N 與 W　4 靜止 N＝W＝500 N，秤讀 50 kgw
   力的比例尺 0.22 px/N（500 N → 110 px），與 n3lift 相同。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease, lerp } = N3;
  const GY = 402, H = 256, X = 480, F = 500 * 0.22;

  function read(c, x, y, str, a) { A(c, a, () => { c.fillStyle = '#10261f'; W5.rr(c, x - 62, y - 19, 124, 38, 7); c.fill(); c.strokeStyle = '#cfd9df'; c.lineWidth = 3; c.stroke(); W5.label(c, str, x, y + 1, '#a8f0c4', 24); }); }
  function base(c, kg, o) {
    o = o || {}; N3.room(c, 386); const top = N3.scale(c, X, GY, 210, '', { h: 44, sq: o.sq || 0 }); return top;
  }
  function step1(c, s) {
    const u = s.u, q = ease((u - 0.5) / 1.5), on = q >= 1, w = Math.max(0, u - 2), kg = on ? 50 + 4 * Math.exp(-2.4 * w) * Math.cos(w * 9) * (w < 2.6 ? 1 : 0) : 0, top = base(c, 0, { sq: on ? 3 : 0 });
    const x = lerp(250, X, q), y = q < 1 ? lerp(GY + 6, top + 2, Math.min(1, q * 1.6)) - 34 * Math.sin(q * Math.PI) : top + 2;
    if (q < 0.7) N3.shadow(c, x, GY + 6, 50); N3.stand(c, x, y, H, 'normal'); read(c, X, GY - 13, Math.round(kg) + ' kgw', 1);
    N3.title(c, 1, L('瑪爾斯站上體重計（質量 50 kg）', 'March steps on a scale (mass 50 kg)'));
    P(c, fin(u, 4), L('讀數 50 kgw', 'It reads 50 kgw'), 720, GY - 90, C.white, 24);
    N3.cap(c, fin(u, 4.8), L('體重計量到的，到底是哪一個力？', 'Which force does the scale really measure?'));
  }
  function step2(c, s) {
    const u = s.u, q = ease((u - 0.6) / 1.4), top = base(c), gap = 46 * q, fy = top + 2 - gap, a = fin(u, 2.2), b = fin(u, 3.4); N3.stand(c, X, fy, H - 10, 'normal'); read(c, X, GY - 13, '50 kgw', 1);
    A(c, q, () => { N3.line(c, [[X - 66, fy + 6], [X - 66, top - 6]], C.white, 2.5, [6, 7]); N3.line(c, [[X + 66, fy + 6], [X + 66, top - 6]], C.white, 2.5, [6, 7]); });
    N3.force(c, X + 86, top + 4, 0, F, C.it, { a }); N3.force(c, X + 15, fy - 2, 0, -F, C.me, { a: b });
    P(c, a, L('N′：人壓秤', 'N′: person presses scale'), 612, top + 16, C.it, 24, 'left'); P(c, a, L('受力者：體重計', 'Acts on: scale'), 612, top + 60, C.it, 24, 'left');
    P(c, b, L('N：秤推人', 'N: scale pushes person'), 366, fy - 70, C.me, 24, 'right'); P(c, b, L('受力者：瑪爾斯', 'Acts on: March'), 366, fy - 26, C.me, 24, 'right');
    N3.title(c, 1, L('把腳和秤拆開來看（其實是貼著的）', 'Pulled apart to see (they really touch)'));
    N3.cap(c, fin(u, 4.8), L('作用力與反作用力：N′ 和 N 永遠一樣大', 'Action and reaction: N′ and N are always equal'));
  }
  function forces(c, top, a, b) { N3.force(c, X + 15, top, 0, -F, C.me, { a }); N3.force(c, X - 15, top - 136, 0, F, C.w, { a: b }); }
  function step3(c, s) {
    const u = s.u, a = fin(u, 0.6), b = fin(u, 1.8); N3.room(c, 386); A(c, 0.22, () => N3.scale(c, X, GY, 210, '', { h: 44 })); const top = GY - 44; W5.glow(c, X, top - 130, 190, '#ffffff', 0.25); N3.stand(c, X, top + 2, H, 'normal'); forces(c, top, a, b);
    P(c, a, L('N：秤推人，向上', 'N: scale pushes up'), 566, top - 62, C.me, 24, 'left'); P(c, b, L('W：地球拉人，向下', 'W: Earth pulls down'), 394, top - 62, C.w, 24, 'right');
    P(c, fin(u, 3), L('受力者：都是瑪爾斯', 'Both act on: March'), 566, top - 170, C.white, 24, 'left');
    N3.title(c, 1, L('只看瑪爾斯一個人', 'Look only at March'));
    N3.cap(c, fin(u, 4.2), L('N 和 W 都在他身上，可以相加算合力', 'N and W both act on him, so we can add them'));
  }
  function step4(c, s) {
    const u = s.u, top = base(c); N3.stand(c, X, top + 2, H, 'normal'); forces(c, top, 1, 1); read(c, X, GY - 13, '50 kgw', 1);
    P(c, 1, 'N = 500 N', 566, top - 62, C.me, 26, 'left'); P(c, 1, 'W = 50 × 10 = 500 N', 394, top - 62, C.w, 26, 'right');
    P(c, fin(u, 1), L('靜止 → 合力 0', 'At rest: net force 0'), 566, top - 190, C.white, 24, 'left'); P(c, fin(u, 2), L('所以 N = W', 'So N = W'), 566, top - 142, C.g, 26, 'left');
    P(c, fin(u, 3), L('秤被壓 500 N → 顯示 50 kgw', 'Pressed by 500 N: shows 50 kgw'), 480, 446, C.it, 24);
    N3.title(c, 1, L('靜止的時候（取 g = 10）', 'At rest (g = 10)'));
    N3.cap(c, fin(u, 4.2), L('秤的讀數反映的是 N；靜止時 N 剛好等於 W', 'A scale shows N. At rest, N happens to equal W'));
  }
  W5.register('n3scale', { canvas: 'cvs-n3scale', steps: [7, 8, 7, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
