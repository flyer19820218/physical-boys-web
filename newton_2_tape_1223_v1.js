/* newton_2 ｜ n2tape 滑車實驗（4 步）：1 總質量固定 0.5 kg　2 吊 1 顆 0.5 N　3 吊 2 顆 1.0 N　4 a–F 直線
   車體 250 g＋5 顆 50 g；吊掛盤質量不計、忽略摩擦與滑輪質量、g 取 10 m/s²。
   a＝F／0.5 kg：1 顆 1.0、2 顆 2.0 m/s²。每 0.1 s 一點，跑 0.6 s：相鄰點距差 aT²＝1 cm、2 cm。
   比例：實驗桌 1 cm＝5 px（車走多少、吊盤就降多少）；下方放大紙帶 1 cm＝12 px。最早的點在最右（靠車）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin, seg } = N2;
  const TY = 232, CX0 = 330, CS = 0.9, PX = 740, PR = 22, SY = TY - 28, HX = PX + PR, HY0 = 285, CM = 5, BIG = 12, TX = 150, TEND = 0.6;

  function mass(c, x, y, w, h) {
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ffd88a'); g.addColorStop(0.5, '#e0a437'); g.addColorStop(1, '#94651a');
    c.fillStyle = g; W5.rr(c, x, y, w, h, 3); c.fill(); c.strokeStyle = '#5f3f0d'; c.lineWidth = 1.5; c.stroke();
  }
  const MW = 19, MH = 26;
  const onCart = (x, i) => [x + 9 + i * 21, TY - 80];
  const onPan = (y, i) => [HX - 21, y - 17 - i * 16];

  /* 整套裝置：t 真實秒數、a 加速度、n 吊掛顆數；fly 0..1＝第 n 顆正在從車上飛到吊盤 */
  function rig(c, t, a, n, o) {
    o = o || {}; const d = 50 * a * t * t * CM, x = CX0 + d, py = HY0 + d, tail = x + 2;
    /* 桌子 */
    const g = c.createLinearGradient(0, TY, 0, TY + 14); g.addColorStop(0, '#c99a62'); g.addColorStop(1, '#7a5228');
    c.fillStyle = g; W5.rr(c, 24, TY, 690, 14, 3); c.fill();
    /* 滑輪 */
    N2.line(c, [[706, TY + 8], [PX, SY + PR]], '#8fa3b0', 8);
    /* 紙帶與計時器 */
    c.fillStyle = '#efe6cd'; c.fillRect(TX - 62, SY - 9, tail - TX + 62, 18);
    const N = Math.floor(t / 0.1 + 1e-6);
    for (let k = 0; k <= N; k++) { const dk = 50 * a * (k * 0.1) ** 2 * CM; c.fillStyle = C.ink; c.beginPath(); c.arc(TX + d - dk, SY, 2.6, 0, 7); c.fill(); }
    c.fillStyle = '#4b647b'; W5.rr(c, TX - 34, SY - 50, 58, 38, 7); c.fill(); c.strokeStyle = '#9db1c4'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#b96f2c'; W5.rr(c, TX - 26, SY - 43, 32, 20, 3); c.fill();
    c.fillStyle = '#4b647b'; c.fillRect(TX - 30, SY + 10, 8, TY - SY - 10); c.fillRect(TX + 12, SY + 10, 8, TY - SY - 10);
    c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(TX - 5, SY - 13); c.lineTo(TX + 5, SY - 13); c.lineTo(TX, SY - 2); c.closePath(); c.fill();
    /* 繩子 */
    c.strokeStyle = '#f3e3c2'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 122, SY); c.lineTo(PX, SY); c.arc(PX, SY + PR, PR, -Math.PI / 2, 0); c.lineTo(HX, py); c.stroke();
    N2.wheel(c, PX, SY + PR, PR - 2, d);
    /* 滑車 */
    c.fillStyle = '#26323d'; W5.rr(c, x + 4, TY - 24, 116, 10, 4); c.fill();
    const q = c.createLinearGradient(0, TY - 54, 0, TY - 18); q.addColorStop(0, '#9cc9ff'); q.addColorStop(0.4, '#5fa4ea'); q.addColorStop(1, '#2d5f96');
    c.fillStyle = q; W5.rr(c, x, TY - 54, 122, 34, 7); c.fill(); c.strokeStyle = '#1d3f66'; c.lineWidth = 2; c.stroke();
    N2.wheel(c, x + 28, TY - 13, 13, d); N2.wheel(c, x + 94, TY - 13, 13, d);
    if (o.block > 0.02) A(c, o.block, () => { c.fillStyle = '#ff6b5a'; c.beginPath(); c.moveTo(x + 108, TY); c.lineTo(x + 130, TY); c.lineTo(x + 130, TY - 24); c.closePath(); c.fill(); });
    /* 吊盤與砝碼 */
    c.fillStyle = '#c4d0d8'; W5.rr(c, HX - 30, py, 60, 7, 3); c.fill();
    const fly = o.fly == null ? 1 : o.fly;
    for (let i = 0; i < 5; i++) {
      const hung = i >= 5 - n, j = 4 - i, A0 = onCart(x, i), B0 = onPan(py, j);
      const f = !hung ? 0 : (j === n - 1 ? fly : 1);
      const mx = W5.lerp(A0[0], B0[0], f), my = W5.lerp(A0[1], B0[1], f) - Math.sin(f * Math.PI) * 50;
      mass(c, mx, my, W5.lerp(MW, 42, f), W5.lerp(MH, 16, f));
    }
    return { x, py, d };
  }
  function weigh(c, a, n) {
    T(c, a, L('車體 250 g ＋ 車上 ' + (5 - n) + ' 顆 ＋ 吊掛 ' + n + ' 顆 ＝ 500 g', 'Cart 250 g + ' + (5 - n) + ' on cart + ' + n + ' hung = 500 g'), 470, 92, C.m, 26);
  }
  /* 放大的紙帶：最早的點在右，y 中線 */
  function strip(c, y, a, n, al) {
    const R = 664, D = 50 * a * 0.36 * BIG, X = k => R - 50 * a * (k * 0.1) ** 2 * BIG, F = 0.5 * n;
    A(c, al, () => {
      c.fillStyle = '#efe6cd'; c.fillRect(R - D - 16, y - 15, D + 32, 30);
      for (let k = 0; k <= 6; k++) { c.fillStyle = C.ink; c.beginPath(); c.arc(X(k), y, 4.5, 0, 7); c.fill(); }
      N2.brace(c, X(5), X(4), y + 18, 1, C.key, 2.5, 10); N2.brace(c, X(6), X(5), y + 18, 1, C.key, 2.5, 10);
    });
    T(c, al, (9 * a / 2).toFixed(1), (X(4) + X(5)) / 2, y + 43, C.key, 22);
    T(c, al, (11 * a / 2).toFixed(1), (X(5) + X(6)) / 2, y + 43, C.key, 22);
    T(c, al, L('點距差 ' + a + ' cm', 'Gaps differ by ' + a + ' cm'), a === 1 ? X(6) - 16 : X(4) + 24, y + 43, C.key, 22, a === 1 ? 'right' : 'left');
    T(c, al, L('吊 ' + n + ' 顆', n + ' hung'), 30, y - 14, C.F, 24, 'left');
    T(c, al, 'a ＝ ' + a.toFixed(1), 30, y + 18, C.a, 24, 'left');
  }

  function step1(c, s) {
    const u = s.u, f = W5.ease(seg(u, 3.2, 4.6)), n = 1;
    P(c, 1, L('砝碼每顆 50 g，車上先放 5 顆', 'Five 50 g masses start on the cart'), 480, 42, C.white, 24);
    rig(c, 0, 0, n, { block: 1, fly: f });
    weigh(c, fin(u, 0.6), f > 0.98 ? 1 : 0);
    T(c, 1, L('打點計時器', 'Ticker timer'), 150, 282, C.white, 22);
    T(c, 1, L('滑車（先擋住）', 'Cart (held still)'), 392, 282, C.white, 22);
    T(c, 1, L('吊掛盤', 'Hanger'), 812, 288, C.white, 22, 'left');
    T(c, fin(u, 3.2), L('移 1 顆過去', 'Move one over'), 850, 170, C.F, 24);
    T(c, fin(u, 5.2), L('砝碼只是換位置，沒有增加也沒有減少', 'Masses change place; none is added or removed'), 420, 372, C.white, 24);
    T(c, fin(u, 5.2), L('（吊掛盤很輕，質量不計）', '(The hanger is light: ignored)'), 420, 414, C.dim, 22);
    N2.cap(c, fin(u, 6), L('整組一起動的總質量：0.5 kg，固定不變', 'Total moving mass: always 0.5 kg'));
  }

  function run(c, s, n) {
    const u = s.u, a = n, t = Math.min(TEND, Math.max(0, (u - 2.2) * 0.17)), F = (0.5 * n).toFixed(1);
    P(c, 1, L('F ＝ ' + (0.05 * n).toFixed(2) + ' kg × 10 m/s² ＝ ' + F + ' N（g 取 10）', 'F = ' + (0.05 * n).toFixed(2) + ' kg × 10 m/s² = ' + F + ' N (g = 10)'), 470, 42, C.F, 24);
    const f = n === 2 ? W5.ease(seg(u, 0.2, 1.3)) : 1;
    const r = rig(c, t, a, n, { block: 1 - fin(u, 1.8, 0.4), fly: f });
    weigh(c, f > 0.98 ? 1 : 0, n);
    /* 重力箭頭：0.5 N＝30 px */
    const ay = r.py + 10; W5.arrow(c, HX, ay, HX, ay + 30 * n, C.F, 9, 22);
    T(c, 1, F + ' N', HX + 40, ay + 18, C.F, 26, 'left');
    T(c, t > 0 ? 1 : 0, t.toFixed(2) + ' s', 862, 150, C.key, 26); T(c, t > 0 ? 1 : 0, L('慢動作', 'Slow motion'), 862, 184, C.white, 22);
    T(c, t > 0 ? 1 : 0, 'a ＝ ' + a.toFixed(1) + ' m/s²', 862, 220, C.a, 26);
    if (n === 2) strip(c, 312, 1, 1, 1);
    const y = n === 2 ? 408 : 330;
    strip(c, y, a, n, fin(u, 6));
    if (n === 1) T(c, fin(u, 6), L('紙帶放大：每 0.1 秒一點，數字是點距（cm）', 'Enlarged tape: a dot every 0.1 s, gaps in cm'), 370, 430, C.white, 22);
    P(c, fin(u, 7.2), n === 1 ? L('0.5 N 拉 0.5 kg：加速度 1.0 m/s²', '0.5 N on 0.5 kg: a = 1.0 m/s²') : L('力變 2 倍，加速度也變 2 倍', 'Twice the force, twice the acceleration'), 440, 508, C.key, 26);
  }

  function step4(c, s) {
    const u = s.u, x0 = 110, y0 = 432, X = v => x0 + v * 190, Y = v => y0 - v * 74;
    P(c, 1, L('總質量都是 0.5 kg', 'Total mass is 0.5 kg every time'), 610, 42, C.m, 24);
    N2.axes(c, { x0, y0, w: 430, h: 346, X, Y, xt: [0, 0.5, 1, 1.5, 2], yt: [1, 2, 3, 4], xf: v => (v ? v.toFixed(1) : '0'), xl: 'F (N)', yl: 'a (m/s²)' });
    const g = seg(u, 2.8, 4.2);
    if (g > 0) N2.line(c, [[X(0), Y(0)], [X(2.12 * g), Y(4.24 * g)]], C.a, 5);
    [[0.5, 1], [1, 2], [1.5, 3], [2, 4]].forEach((p, i) => {
      const a = fin(u, 0.6 + i * 0.5, 0.35);
      A(c, a, () => { c.fillStyle = C.key; c.beginPath(); c.arc(X(p[0]), Y(p[1]), 9, 0, 7); c.fill(); c.strokeStyle = '#0d201a'; c.lineWidth = 2.5; c.stroke(); });
      T(c, a, L((i + 1) + ' 顆', (i + 1) + ' hung'), X(p[0]) - 16, Y(p[1]) - 16, C.F, 22, 'right');
    });
    const b = fin(u, 4.6);
    A(c, b, () => { N2.line(c, [[X(1), Y(2)], [X(2), Y(2)], [X(2), Y(4) + 11]], C.white, 3, [7, 6]); });
    T(c, b, '1.0', X(1.5), Y(2) + 20, C.white, 22); T(c, b, '2.0', X(2) + 12, Y(3), C.white, 22, 'left');
    T(c, fin(u, 5), L('斜率 ＝', 'Slope ='), 690, 170, C.a, 28, 'right'); N2.frac(c, fin(u, 5), '2.0', '1.0', 726, 170, C.a, C.F, 26); T(c, fin(u, 5), '＝ 2.0', 762, 170, C.a, 28, 'left');
    T(c, fin(u, 6), L('質量倒數', '1/mass'), 660, 268, C.m, 24, 'right'); N2.frac(c, fin(u, 6), '1', '0.5', 696, 268, C.m, C.m, 26); T(c, fin(u, 6), '＝ 2.0', 732, 268, C.m, 28, 'left');
    P(c, fin(u, 7), L('斜率 ＝ 1 ÷ 質量', 'Slope = 1 ÷ mass'), 760, 356, C.white, 26);
    N2.cap(c, fin(u, 7.6), L('通過原點的直線：質量固定，a 和 F 成正比', 'Line through 0: at fixed mass, a is proportional to F'), C.key, 506);
  }

  W5.register('n2tape', { canvas: 'cvs-n2tape', steps: [8.5, 9.5, 9.5, 9.8], draw(c, s) { const n = s.n; if (n === 1) step1(c, s); else if (n === 4) step4(c, s); else run(c, s, n - 1); } });
})();
