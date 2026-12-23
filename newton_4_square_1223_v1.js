/* newton_4 ｜ n4square 平方反比（5 步）：1 地表 1R　2 2R　3 3R　4 從地心量　5 質量不變
   以太空人的腳為準量距離；引力箭頭與右邊長條都嚴格按 1/r²（1R＝箭頭 150 px、長條 210 px；2R＝1/4；3R＝1/9）。
   60 kg 的人：地表 60 公斤重、2R 15、3R 6.7。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, lerp, pos, inw, D } = N4;
  const EX = 160, EY = 382, R = 98, F0 = 150, H = 104, B0 = 210;
  const ANG = { 1: 90 * D, 2: 58 * D, 3: 34 * D };

  function base(c, u, n) {
    N4.space(c, u); for (let k = 2; k <= 3; k++) { c.save(); c.strokeStyle = 'rgba(246,243,234,' + (k <= n ? 0.4 : 0.16) + ')'; c.lineWidth = 2; c.setLineDash([6, 9]); c.beginPath(); c.arc(EX, EY, R * k, -Math.PI * 0.62, 0.3); c.stroke(); c.restore(); }
    N4.earth(c, EX, EY, R, 0.5);
  }
  /* 太空人站／浮在 r（以 R 為單位）、角度 th；引力箭頭從腳指向地心 */
  function man(c, r, th, a, o) {
    o = o || {}; const p = pos(EX, EY, R * r, th), i = inw(th), f = F0 / (r * r); A(c, o.ma == null ? 1 : o.ma, () => N4.astro(c, p[0], p[1], H, Math.PI / 2 - th));
    N4.force(c, p[0], p[1], i[0] * f, i[1] * f, C.w, { a, w: 8 }); return p;
  }
  function dist(c, r, th, a, str, col) { const p = pos(EX, EY, R * r, th); A(c, a, () => N4.line(c, [[EX, EY], p], col || C.white, 3, [9, 7])); }
  const core = c => { N4.dot(c, EX, EY, C.white, 6); T(c, 1, L('地心', 'centre'), EX - 13, EY + 1, C.white, 22, 'right'); };
  /* 右邊：引力長條，n＝畫到第幾列 */
  function bars(c, n, a) {
    N4.panel(c, 612, 84, 328, 366); T(c, 1, L('引力的大小', 'size of the pull'), 776, 116, C.w, 24);
    [[1, '1', L('60 公斤重', '60 kgf')], [2, '1/4', L('15 公斤重', '15 kgf')], [3, '1/9', L('6.7 公斤重', '6.7 kgf')]].forEach((o, k) => {
      if (k >= n) return; const y = 164 + k * 98, q = k === n - 1 ? a : 1; A(c, q, () => { c.fillStyle = 'rgba(251,146,60,0.18)'; c.fillRect(690, y - 18, B0, 36); c.fillStyle = C.w; c.fillRect(690, y - 18, B0 / (o[0] * o[0]), 36); });
      T(c, q, o[0] + 'R', 656, y, C.white, 26); T(c, q, o[1], 690, y + 42, C.w, 26, 'left'); T(c, q, o[2], 916, y + 42, C.white, 22, 'right');
    });
  }
  function step1(c, s) {
    const u = s.u, a = fin(u, 1); base(c, u, 1); dist(c, 1, ANG[1], fin(u, 0.6)); core(c); man(c, 1, ANG[1], a); N4.dot(c, EX, EY, C.white, 6); bars(c, 1, fin(u, 2));
    P(c, fin(u, 0.6), L('離地心 1R', '1R from the centre'), 236, EY - 62, C.white, 24, 'left');
    P(c, fin(u, 2.4), L('R 是地球的半徑', 'R = radius of Earth'), 270, 140, C.white, 22, 'left');
    N4.title(c, 1, L('太空人站在地球表面', 'The astronaut stands on Earth')); N4.cap(c, fin(u, 3.6), L('地表離地心 1R，把這裡的引力當作 1', 'The surface is 1R from the centre: call this pull 1'));
  }
  function fly(c, s, a, b, title, cap) {
    const u = s.u, q = ease((u - 0.4) / 1.8), r = lerp(a, b, q), th = lerp(ANG[a], ANG[b], q), g = fin(u, 2.4); base(c, u, b); dist(c, r, th, 1); core(c); const p = man(c, r, th, 1); bars(c, b, g);
    const m = pos(EX, EY, R * b * 0.66, ANG[b]); P(c, g, L('離地心 ' + b + 'R', b + 'R from centre'), m[0] + 26, m[1] + 32, C.white, 24, 'left');
    N4.title(c, 1, title); N4.cap(c, fin(u, 3.6), cap);
  }
  const step2 = (c, s) => fly(c, s, 1, 2, L('飛到 2 倍遠', 'Fly out to twice the distance'), L('距離 2 倍，引力不是剩一半，而是 1/4', 'Twice as far: not half the pull, but 1/4'));
  const step3 = (c, s) => fly(c, s, 2, 3, L('再飛到 3 倍遠', 'Now three times the distance'), L('距離 3 倍，引力只剩 1/9', 'Three times as far: only 1/9 of the pull'));
  function step4(c, s) {
    const u = s.u, th = 40 * D, a = fin(u, 0.8), b = fin(u, 2.4), q = pos(EX, EY, R, th), p = pos(EX, EY, R * 2, th), n = [Math.sin(th), Math.cos(th)]; base(c, u, 2);
    const off = (pt, k) => [pt[0] + n[0] * k, pt[1] + n[1] * k], tick = (pt, k, col) => N4.line(c, [off(pt, k - 8), off(pt, k + 8)], col, 3);
    A(c, b, () => { N4.line(c, [off([EX, EY], -30), off(p, -30)], C.white, 5); tick([EX, EY], -30, C.white); tick(p, -30, C.white); }); A(c, a, () => { N4.line(c, [off(q, 26), off(p, 26)], C.bad, 5); tick(q, 26, C.bad); tick(p, 26, C.bad); });
    core(c); man(c, 2, th, 1);
    N4.panel(c, 560, 96, 376, 330); T(c, a, L('離地面：1R', 'above ground: 1R'), 748, 150, C.bad, 26); T(c, a, L('從地面量起，不能用', 'not the right distance'), 748, 192, C.white, 22);
    T(c, b, L('離地心：2R', 'from centre: 2R'), 748, 272, C.white, 28); T(c, b, L('從地心量起，才正確', 'the correct distance'), 748, 314, C.white, 22); T(c, fin(u, 3.6), L('所以引力是 1/4', 'so the pull is 1/4'), 748, 378, C.w, 26);
    N4.title(c, 1, L('太空人離地面 1R，算距離要從哪裡量？', 'He is 1R above the ground: measure from where?')); N4.cap(c, fin(u, 4.6), L('距離一律從地心量起，不是從地面', 'Always measure from the centre, not from the ground'));
  }
  function step5(c, s) {
    const u = s.u, a = fin(u, 0.8), b = fin(u, 2.2); base(c, u, 3); core(c); man(c, 1, ANG[1], 1); man(c, 3, ANG[3], 1); N4.dot(c, EX, EY, C.white, 6);
    N4.panel(c, 560, 84, 380, 366); T(c, 1, L('地表 1R', 'surface 1R'), 738, 124, C.white, 24, 'center'); T(c, 1, '3R', 880, 124, C.white, 24);
    N4.line(c, [[580, 152], [920, 152]], 'rgba(246,243,234,0.35)', 2);
    T(c, a, L('質量', 'mass'), 616, 200, C.white, 24); T(c, a, '60 kg', 738, 200, C.white, 26); T(c, a, '60 kg', 880, 200, C.white, 26); T(c, a, L('完全沒變', 'unchanged'), 808, 242, C.white, 22);
    N4.line(c, [[580, 272], [920, 272]], 'rgba(246,243,234,0.35)', 2);
    T(c, b, L('重量', 'weight'), 616, 320, C.w, 24); T(c, b, '60', 738, 320, C.white, 26); T(c, b, '6.7', 880, 320, C.white, 26); T(c, b, L('（公斤重）只剩 1/9', '(kgf) only 1/9 left'), 768, 366, C.w, 22);
    N4.title(c, 1, L('飛到 3R，太空人有變瘦嗎？', 'At 3R, has he lost any mass?')); N4.cap(c, fin(u, 4), L('質量不變，變小的是重量，也就是引力', 'Mass is the same; weight, the pull, gets smaller'));
  }
  W5.register('n4square', { canvas: 'cvs-n4square', steps: [6.5, 7, 7, 8, 7.5], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
