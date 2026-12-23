/* newton_3 ｜ n3blocks 雙木塊（4 步）：光滑水平面，A 3 kg 在左、B 6 kg 在右，手從左施 F＝90 N
   力的比例尺 SC＝1.6 px/N（90→144、60→96、30→48，全程不變）；正面面積 A：B＝1：2。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg } = N3;
  const GY = 396, SC = 1.6, AW = 130, AH = 120, BW = 184, BH = 170, CA = '#d9a05b', CB = '#c98344';

  function lab(c, shift) {
    N3.room(c, 420);
    /* 光滑軌道 */
    const g = c.createLinearGradient(0, GY - 6, 0, GY + 54); g.addColorStop(0, '#cfe6ea'); g.addColorStop(0.18, '#8fb6bf'); g.addColorStop(1, '#3f6670'); c.fillStyle = g; c.fillRect(0, GY - 6, 960, 60);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(0, GY - 6, 960, 3);
    c.fillStyle = 'rgba(16,40,46,0.55)'; for (let i = 0; i < 24; i++) c.fillRect(i * 60 - (shift || 0) % 300, GY + 34, 3, i % 5 ? 12 : 20);
  }
  function blk(c, x, w, h, col, name, a) {
    A(c, a == null ? 1 : a, () => { N3.block(c, x, GY, w, h, col, ''); c.save(); c.font = W5.font(28); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a1a0a'; c.fillText(name, x + w / 2, GY - h + 28); c.restore(); });
  }
  const pairB = (c, x, aA, aB) => { blk(c, x + AW, BW, BH, CB, 'B 6 kg', aB); blk(c, x, AW, AH, CA, 'A 3 kg', aA); };
  const hand = (c, x, a) => A(c, a == null ? 1 : a, () => N3.hand(c, 'push', x + 2, GY - 62, 8.4));
  const X = 300;

  function step1(c, s) {
    const u = s.u, t = Math.max(0, u - 1.2), x = 110 + Math.min(430, 0.5 * 44 * t * t); lab(c);
    pairB(c, x); hand(c, x); const a = fin(u, 0.9, 0.4);
    N3.force(c, x, GY - 54, 90 * SC, 0, C.ext, { a }); P(c, a, 'F = 90 N', x + 44, GY - AH - 62, C.ext, 26);
    N3.title(c, 1, L('光滑水平面，手推著兩塊木塊一起走', 'Frictionless track: one hand pushes both blocks'));
    N3.cap(c, fin(u, 3.6), L('A 和 B 一起加速，那 A 和 B 之間有力嗎？', 'They speed up together. Is there a force between A and B?'));
  }
  function step2(c, s) {
    const u = s.u; lab(c, 0.5 * 34 * u * u); pairB(c, X); hand(c, X);
    N3.force(c, X, GY - 54, 90 * SC, 0, C.ext); P(c, 1, 'F = 90 N', X - 44, GY - 178, C.ext, 26, 'right');
    A(c, fin(u, 0.5), () => { c.save(); c.setLineDash([12, 9]); c.lineWidth = 4; c.strokeStyle = C.white; W5.rr(c, X - 12, GY - BH - 26, AW + BW + 44, BH + 40, 14); c.stroke(); c.restore(); });
    P(c, fin(u, 0.8), L('整體 3 + 6 = 9 kg', 'Whole: 3 + 6 = 9 kg'), X + 172, GY - BH - 58, C.white, 26);
    N3.motion(c, 676, GY - 118, 110, C.g, fin(u, 2)); T(c, fin(u, 2), 'a', 731, GY - 152, C.g, 30);
    P(c, fin(u, 2.4), 'a = 90 ÷ 9 = 10 m/s²', 480, 96, C.g, 28);
    N3.title(c, 1, L('① 先把兩塊當成一個整體', '1) Treat both blocks as one object'));
    N3.cap(c, fin(u, 3.8), L('兩塊貼著走，加速度都是 10 m/s²', 'They move together: both have a = 10 m/s²'), C.g);
  }
  function step3(c, s) {
    const u = s.u, bx = X + AW, k = fin(u, 1), dim = 1 - 0.78 * fin(u, 0.2); lab(c); pairB(c, X, dim, 1); hand(c, X, dim);
    N3.force(c, bx, GY - 54, 60 * SC * k, 0, C.it, { a: k });
    P(c, k, L('A 推 B：F(AB)', 'A pushes B: F(AB)'), bx + BW + 40, GY - 118, C.it, 24, 'left'); P(c, fin(u, 1.6), L('受力者：B', 'Acts on: B'), bx + BW + 40, GY - 70, C.it, 24, 'left');
    P(c, fin(u, 2.6), 'F(AB) = 6 × 10 = 60 N', 480, 96, C.it, 28);
    N3.title(c, 1, L('② 只看 B：水平方向只有 A 在推它', '2) Only B: A is the only thing pushing it'));
    N3.cap(c, fin(u, 4), L('推 B 的不是手，是 A；而且只要 60 N', 'A pushes B, not the hand, and only 60 N is needed'));
  }
  function step4(c, s) {
    const u = s.u, dim = 1 - 0.78 * fin(u, 0.2), a = fin(u, 0.8), b = fin(u, 2), n = fin(u, 3.6), ax = X + 40; lab(c); pairB(c, ax, 1, dim); hand(c, ax);
    N3.force(c, ax, GY - 66, 90 * SC, 0, C.ext, { a }); N3.force(c, ax + AW, GY - 26, -60 * SC, 0, C.me, { a: b });
    P(c, a, L('手推 A：90 N', 'Hand on A: 90 N'), ax - 44, GY - 178, C.ext, 24, 'right');
    P(c, b, L('B 推 A：60 N', 'B pushes A: 60 N'), ax - 44, GY - 34, C.me, 24, 'right'); 
    P(c, fin(u, 2.6), L('受力者：都是 A', 'Both act on: A'), ax + AW + 40, GY - 210, C.white, 24, 'left');
    /* 合力：同一比例尺 48 px */
    N3.force(c, ax + 40, GY - AH - 40, 30 * SC, 0, C.g, { a: n }); T(c, n, L('合力 30 N', 'net 30 N'), ax + 64, GY - AH - 70, C.g, 24);
    P(c, fin(u, 4.2), L('90 − 60 = 30 N，3 × 10 = 30 N ✓', '90 − 60 = 30 N and 3 × 10 = 30 N ✓'), 480, 96, C.g, 28);
    N3.title(c, 1, L('③ 只看 A：前面有手推，後面有 B 頂回來', '3) Only A: the hand pushes, B pushes back'));
    N3.cap(c, fin(u, 5.6), L('A 推 B 60 N，B 就推 A 60 N，算出來剛好對上', 'A pushes B with 60 N, B pushes A with 60 N: it checks out'));
  }
  W5.register('n3blocks', { canvas: 'cvs-n3blocks', steps: [7, 7.5, 8, 9.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
