/* newton_1｜mass：空推車與裝滿水桶的推車（設定滿車質量是空車的 3 倍）。同樣的力、同樣的時間 → 速度 3：1；
   同速前進、用同樣的力擋 → 滑行距離 1：3。步 4 同體積的實心鐵球與空心塑膠球（畫面取 8 倍）。只談快慢，不出現公式。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, M = 3, H = 132, HX = N1.reach(H), Y = [232, 424], K = 1.05, HY = 88, LEN = 134 * K;
  const cart = (c, i, x, a) => N1.trolley(c, x, Y[i], { k: K, full: i === 1, dist: x, a });
  function lanes(c, tag) {
    Y.forEach((y, i) => { N1.floor(c, 0, 960, y, { h: 14 }); if (tag) N1.T(c, 1, i ? L('裝滿水桶', 'Full of water') : L('空車', 'Empty'), 936, y - 24, i ? N1.VEL : COL.white, 24, 'right'); });
  }

  function step1(c, s) {
    const x0 = 120, tp = 1.2, V = 150, t = N1.run(s, 1, 0.9, 4.1), F = 74;
    lanes(c, false);
    Y.forEach((y, i) => {
      const v1 = V / (i ? M : 1), a = v1 / tp, x = t < tp ? x0 + 0.5 * a * t * t : x0 + 0.5 * a * tp * tp + v1 * (t - tp), xp = x0 + 0.5 * a * Math.min(t, tp) ** 2, v = Math.min(1, t / tp) * v1;
      N1.pusher(c, xp - HX, y, H, { walk: xp - x0, gait: t < tp ? 1 : Math.max(0, 1 - (t - tp) / 0.3) }); cart(c, i, x);
      N1.force(c, xp + 4, y - HY - 30, F, 0, N1.PUSH, '', { a: s.u > 0.7 ? 1 : 0 });
      N1.T(c, N1.fin(s, 1, 0.6), L('推力一樣', 'Same push'), xp + 4, y - HY - 54, N1.PUSH, 22, 'left');
      if (t > tp) N1.force(c, x + LEN + 10, y - 40, v * 0.62, 0, N1.VEL, i ? L('慢', 'Slow') : L('快', 'Fast'), {});
    });
    N1.T(c, 1, L('空車', 'Empty'), 24, Y[0] + 38, COL.white, 24, 'left'); N1.T(c, 1, L('裝滿水桶', 'Full of water'), 24, Y[1] + 34, COL.white, 24, 'left');
    N1.title(c, 1, L('用一樣的力，推一樣久', 'Same push, same time'));
    N1.caption(c, N1.fin(s, 1, 5.4), L('滿車得到的速度小：比較難推動', 'The full cart gains less speed: harder to start'));
  }

  function step2(c, s) {
    const V = 170, tc = 1.6, xc = 330, D = 70, t = N1.run(s, 2, 0.3, 4.6), F = 74;
    lanes(c, false);
    Y.forEach((y, i) => {
      const a = V * V / (2 * D * (i ? M : 1)), q = N1.slide(V, a, t - tc), x = t < tc ? xc - V * (tc - t) : xc + q.x, f = x + LEN, fx = Math.max(f, xc + LEN), e = W5.clamp01((t - tc - q.T) / 0.4), v = t < tc ? V : q.v;
      cart(c, i, x); N1.pusher(c, fx + HX + 1, y, H, { walk: fx, gait: t > tc && q.v > 0 ? 1 : 0, flip: true });
      N1.dash(c, xc + LEN, y - 12, xc + LEN, y + 44, COL.dim);
      if (t >= tc) { N1.vec(c, f, y - HY - 30, -F, 0, N1.PUSH, { lw: 7 }); N1.T(c, 1, L('擋的力一樣', 'Same block'), f - F - 12, y - HY - 30, N1.PUSH, 22, 'right'); }
      if (v > 4 && t < tc) N1.vec(c, x + LEN + 10, y - 40, Math.min(v * 0.5, Math.max(0, xc - x)), 0, N1.VEL, { lw: 6 });
      N1.gap(c, xc + LEN, f, y + 36, i ? L('滑很遠', 'Far') : L('近', 'Near'), { a: e, col: COL.yellow });
      N1.T(c, e, L('停下', 'Stopped'), fx + HX + 66, y - 60, COL.white, 24, 'left');
    });
    N1.T(c, 1, L('空車', 'Empty'), 24, Y[0] + 36, COL.white, 24, 'left'); N1.T(c, 1, L('裝滿水桶', 'Full of water'), 24, Y[1] + 34, COL.white, 24, 'left');
    N1.title(c, 1, L('一樣快，用一樣的力擋', 'Same speed, same blocking force'));
    N1.caption(c, N1.fin(s, 2, 5.4), L('滿車滑得遠：也比較難停下', 'The full cart slides on: harder to stop, too'));
  }

  function step3(c, s) {
    const P = 2.2, t = N1.run(s, 3, 0.4, P * 2.5), w = 2 * Math.PI / P, A = 78, F = 70, co = Math.cos(w * t);
    lanes(c, false);
    Y.forEach((y, i) => {
      const xc = 160, x = xc - (i ? A / M : A) * co;             /* 力 ∝ cos → 位移 ∝ −cos／質量 */
      cart(c, i, x); N1.vec(c, x + LEN / 2, y - HY - 32, F * co, 0, N1.PUSH, { lw: 7 });
      N1.gap(c, xc - (i ? A / M : A), xc + (i ? A / M : A), y + 34, '', { col: N1.VEL }); N1.dash(c, xc - 9, y + 34, xc + 9, y + 34, N1.VEL, { lw: 2, dash: [] });
      const a = N1.fin(s, 3, i ? 2.6 : 1.6);
      N1.panel(c, 430, y - 124, 506, 112, { a, col: i ? COL.yellow : null });
      N1.T(c, a, i ? L('質量大 → 慣性大', 'More mass → more inertia') : L('質量小 → 慣性小', 'Less mass → less inertia'), 456, y - 90, i ? COL.yellow : COL.white, 28, 'left');
      N1.T(c, a, i ? L('起步難，停下也難', 'Hard to start, hard to stop') : L('容易起步，也容易停下', 'Easy to start, easy to stop'), 456, y - 46, COL.white, 24, 'left');
    });
    N1.T(c, 1, L('一樣的力，來回推', 'Same force, back and forth'), 24, 88, N1.PUSH, 22, 'left');
    N1.title(c, 1, L('質量越大，慣性越大', 'More mass, more inertia'));
    N1.caption(c, N1.fin(s, 3, 4.4), L('慣性：物體維持原來運動狀態的性質', 'Inertia: the tendency to keep one’s state of motion'));
  }

  const R = 44;
  function hollow(c, x, y) {
    c.fillStyle = 'rgba(246,243,234,0.14)'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    c.strokeStyle = '#f6d9a8'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, R - 2.5, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, R - 13, 3.5, 4.5); c.stroke();
  }
  function step4(c, s) {
    const tp = 0.9, V = 176, t = N1.run(s, 4, 1.0, 3.9), x0 = 150, y0 = [218, 392];
    y0.forEach((y, i) => {
      const v1 = V / (i ? 8 : 1), a = v1 / tp, x = x0 + (t < tp ? 0.5 * a * t * t : 0.5 * a * tp * tp + v1 * (t - tp));
      N1.floor(c, 0, 960, y, { h: 14 });
      c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x, y + 1, R * 0.7, 4, 0, 0, 7); c.fill();
      if (i) W5.ball(c, x, y - R, R, '#8f9ea4'); else hollow(c, x, y - R);
      N1.withA(c, t > 0 && t < tp + 0.5 ? 1 : t > 0 ? 0.55 : 0, () => { const px = (t < tp ? x : x0 + 0.5 * a * tp * tp) - R - 6; N1.vec(c, px - 72, y - R, 72, 0, N1.PUSH, { lw: 7 }); });
      N1.T(c, 1, i ? L('實心鐵球', 'Solid iron ball') : L('空心塑膠球', 'Hollow plastic ball'), 24, y + 36, COL.white, 24, 'left');
      if (t > tp) N1.vec(c, x + R + 10, y - R, Math.max(14, v1 * 0.5), 0, N1.VEL, { lw: 6 });
      N1.T(c, N1.fin(s, 4, 4.2), i ? L('質量大 → 慣性大', 'More mass → more inertia') : L('質量小 → 慣性小', 'Less mass → less inertia'), i ? 420 : 330, i ? y - R : y + 36, i ? COL.yellow : COL.white, 26, 'left');
    });
    N1.T(c, 1, L('體積一樣，推力一樣', 'Same volume, same push'), 24, 88, N1.PUSH, 22, 'left');
    N1.title(c, 1, L('一樣大的球，慣性一樣嗎？', 'Same-size balls: same inertia?'));
    N1.caption(c, N1.fin(s, 4, 5.4), L('慣性只看質量，和體積、速度無關', 'Inertia depends on mass, not on volume or speed'));
  }

  W5.register('n1mass', { canvas: 'cvs-n1mass', steps: [7, 7, 7, 7], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
