/* newton_4 ｜ n4square 平方反比（5 步）：1 地表 1R→2R　2 3R→4R　3 從地心量　4 四個位置一起比（離地面高度 0、R、2R、3R＝離地心 R、2R、3R、4R）　5 質量不變
   以太空人的腳為準量距離；同一步裡的引力箭頭與長條都嚴格按 1/r²（1、1/4、1/9、1/16）。
   60 kg 的人：地表 60 公斤重、2R 15、3R 6.7、4R 3.75。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, lerp, pos, inw, D } = N4;
  const F0 = 150, B0 = 210;
  const G = { x: 118, y: 388, r: 88, h: 96, n: 4 }, G3 = { x: 160, y: 382, r: 98, h: 104, n: 3 };   /* 第 3 步只到 2R，用大一點的比例 */
  const ANG = { 1: 90 * D, 2: 62 * D, 3: 42 * D, 4: 26 * D };

  function base(c, u, n, g) {
    N4.space(c, u); for (let k = 2; k <= g.n; k++) { c.save(); c.strokeStyle = 'rgba(246,243,234,' + (k <= n ? 0.4 : 0.16) + ')'; c.lineWidth = 2; c.setLineDash([6, 9]); c.beginPath(); c.arc(g.x, g.y, g.r * k, -Math.PI * 0.62, 0.03); c.stroke(); c.restore(); if (k <= n) T(c, 1, k + 'R', g.x + g.r * k, g.y + 32, C.dim, 22); }
    N4.earth(c, g.x, g.y, g.r, 0.5);
  }
  /* 太空人站／浮在 r（以 R 為單位）、角度 th；引力箭頭從腳指向地心 */
  function man(c, g, r, th, a) {
    const p = pos(g.x, g.y, g.r * r, th), i = inw(th), f = F0 / (r * r); N4.astro(c, p[0], p[1], g.h, Math.PI / 2 - th);
    N4.force(c, p[0], p[1], i[0] * f, i[1] * f, C.w, { a, w: 8 });
  }
  const dist = (c, g, r, th, a) => A(c, a, () => N4.line(c, [[g.x, g.y], pos(g.x, g.y, g.r * r, th)], C.white, 3, [9, 7]));
  const core = (c, g) => { N4.dot(c, g.x, g.y, C.white, 6); T(c, 1, L('地心', 'centre'), g.x - 13, g.y + 1, C.white, 22, 'right'); };
  const ROW = () => [['1', L('60 公斤重', '60 kgf')], ['1/4', L('15 公斤重', '15 kgf')], ['1/9', L('6.7 公斤重', '6.7 kgf')], ['1/16', L('3.75 公斤重', '3.75 kgf')]];
  /* 右邊：引力長條，al[k]＝第 k+1 列的透明度 */
  function bars(c, al) {
    N4.panel(c, 612, 78, 328, 394); T(c, 1, L('引力的大小', 'size of the pull'), 776, 108, C.w, 24);
    ROW().forEach((o, k) => {
      const y = 152 + k * 84, r = k + 1, q = al[k] || 0; A(c, q, () => { c.fillStyle = 'rgba(251,146,60,0.18)'; c.fillRect(690, y - 16, B0, 32); c.fillStyle = C.w; c.fillRect(690, y - 16, B0 / (r * r), 32); });
      T(c, q, r + 'R', 656, y, C.white, 26); T(c, q, o[0], 690, y + 36, C.w, 26, 'left'); T(c, q, o[1], 916, y + 36, C.white, 22, 'right');
    });
  }
  /* 從 a 倍半徑飛到 a+1 倍：q＝飛行進度 */
  function flight(c, u, a, q) {
    const b = a + 1, r = lerp(a, b, q), th = lerp(ANG[a], ANG[b], q); base(c, u, q > 0 ? b : a, G); dist(c, G, r, th, 1); core(c, G); man(c, G, r, th, 1); N4.dot(c, G.x, G.y, C.white, 6);
  }
  function tag(c, a, k) { const m = k === 1 ? [G.x + 82, G.y - 66] : pos(G.x, G.y, G.r * k * 0.66, ANG[k]); P(c, a, L('離地心 ' + k + 'R', k + 'R from centre'), k === 1 ? m[0] : m[0] + 26, k === 1 ? m[1] : m[1] + 32, C.white, 24, 'left'); }
  const out = (u, t) => 1 - fin(u, t, 0.3);

  function step1(c, s) {
    const u = s.u, q = ease((u - 4.4) / 1.6), g = fin(u, 6.1); flight(c, u, 1, q);
    bars(c, [fin(u, 1.6), g]); tag(c, fin(u, 0.6) * out(u, 4.1), 1); tag(c, g, 2);
    N4.title(c, out(u, 4.1), L('太空人站在地球表面，R 是地球的半徑', 'On the surface; R is the radius of Earth')); N4.title(c, fin(u, 4.4), L('飛到離地心 2 倍遠', 'Fly out to twice the distance'));
    N4.cap(c, fin(u, 2.4) * out(u, 4.1), L('地表離地心 1R，把這裡的引力當作 1', 'The surface is 1R from the centre: call this pull 1')); N4.cap(c, fin(u, 7), L('距離 2 倍，引力不是剩一半，而是 1/4', 'Twice as far: not half the pull, but 1/4'));
  }
  function step2(c, s) {
    const u = s.u, q1 = ease((u - 0.4) / 1.6), q2 = ease((u - 5.4) / 1.6), g = fin(u, 2.1), h = fin(u, 7.1); if (u < 5.4) flight(c, u, 2, q1); else flight(c, u, 3, q2);
    bars(c, [1, 1, g, h]); tag(c, g * out(u, 5.1), 3); tag(c, h, 4);
    N4.title(c, out(u, 5.1), L('再飛到 3 倍遠', 'Now three times the distance')); N4.title(c, fin(u, 5.4), L('最後飛到 4 倍遠', 'Finally, four times the distance'));
    N4.cap(c, fin(u, 2.9) * out(u, 5.1), L('距離 3 倍，引力只剩 1/9', 'Three times as far: only 1/9 of the pull')); N4.cap(c, fin(u, 7.9), L('距離 4 倍，引力只剩 1/16', 'Four times as far: only 1/16 of the pull'));
  }
  function step3(c, s) {
    const g = G3, u = s.u, th = 40 * D, a = fin(u, 0.8), b = fin(u, 2.4), o = [g.x, g.y], q = pos(g.x, g.y, g.r, th), p = pos(g.x, g.y, g.r * 2, th), n = [Math.sin(th), Math.cos(th)]; base(c, u, 2, g);
    const off = (pt, k) => [pt[0] + n[0] * k, pt[1] + n[1] * k], tick = (pt, k, col) => N4.line(c, [off(pt, k - 8), off(pt, k + 8)], col, 3);
    A(c, b, () => { N4.line(c, [off(o, -30), off(p, -30)], C.white, 5); tick(o, -30, C.white); tick(p, -30, C.white); }); A(c, a, () => { N4.line(c, [off(q, 26), off(p, 26)], C.bad, 5); tick(q, 26, C.bad); tick(p, 26, C.bad); });
    core(c, g); man(c, g, 2, th, 1);
    N4.panel(c, 560, 96, 376, 330); T(c, a, L('離地面：R', 'above ground: R'), 748, 150, C.bad, 26); T(c, a, L('從地面量起，不能用', 'not the right distance'), 748, 192, C.white, 22);
    T(c, b, L('離地心：R＋R＝2R', 'from centre: R + R = 2R'), 748, 272, C.white, 26); T(c, b, L('從地心量起，才正確', 'the correct distance'), 748, 314, C.white, 22); T(c, fin(u, 3.6), L('所以引力是 1/4', 'so the pull is 1/4'), 748, 378, C.w, 26);
    N4.title(c, 1, L('太空人離地面的高度是 R，算距離要從哪裡量？', 'He is R above the ground: measure from where?')); N4.cap(c, fin(u, 4.6), L('距離一律從地心量起，不是從地面', 'Always measure from the centre, not from the ground'));
  }
  /* 經典圖：四個位置排在同一條線上，上尺從地面量、下尺從地心量，最下面是 1/r² 的長條 */
  function step4(c, s) {
    const u = s.u, X = 110, Y = 226, R = 140, YA = 132, YB = 318, YF = 474, HB = 64, x = k => X + R * k, a = fin(u, 1), b = fin(u, 3.2), ok = fin(u, 5.2), dimA = a * (1 - 0.2 * ok);
    N4.space(c, u); N4.earth(c, X, Y, R, 0.5);
    [1, 2, 3, 4].forEach(k => A(c, Math.max(a, b), () => N4.line(c, [[x(k), YA], [x(k), lerp(YA, YB, b)]], 'rgba(246,243,234,0.45)', 2, [5, 7]))); A(c, b, () => N4.line(c, [[X, Y], [X, YB]], 'rgba(246,243,234,0.7)', 2, [5, 7]));
    [4, 3, 2, 1].forEach(k => N4.astro(c, x(k), Y, 92, Math.PI / 2)); [1, 2, 3, 4].forEach(k => N4.force(c, x(k), Y, -R / (k * k), 0, C.w, { a: fin(u, 0.3), w: 8 })); N4.dot(c, X, Y, C.white, 6); T(c, 1, L('地心', 'centre'), X, Y - 26, C.white, 22);
    const ruler = (al, y, from, col, ly, f) => A(c, al, () => { N4.line(c, [[x(from), y], [x(4), y]], col, 5); for (let k = from; k <= 4; k++) { N4.line(c, [[x(k), y - 9], [x(k), y + 9]], col, 3); if (f(k)) T(c, 1, f(k), x(k), ly, col, 26); } });
    const nR = n => (n === 0 ? '0' : n === 1 ? 'R' : n + 'R');
    ruler(dimA, YA, 1, C.bad, YA - 28, k => nR(k - 1)); ruler(b, YB, 0, C.white, YB + 28, k => (k ? nR(k) : ''));
    T(c, a, L('離地面高度', 'above ground'), 776, YA - 28, C.bad, 24, 'left'); T(c, b, L('離地心距離', 'from centre'), 776, YB, C.white, 24, 'left');
    A(c, ok, () => { N4.cross(c, 788, YA + 10, 9, C.bad); [['rgba(9,24,19,0.85)', 11], [C.net, 6]].forEach(q => N4.line(c, [[778, YB + 32], [786, YB + 41], [802, YB + 21]], q[0], q[1])); });
    T(c, ok, L('不能代公式', 'do not use'), 812, YA + 10, C.white, 22, 'left'); T(c, ok, L('用這一排', 'use this row'), 812, YB + 32, C.white, 22, 'left');
    ['1', '1/4', '1/9', '1/16'].forEach((t, i) => { const k = i + 1, h = HB / (k * k); A(c, fin(u, 6 + i * 0.5), () => { c.fillStyle = C.w; c.fillRect(x(k) - 24, YF - h, 48, h); T(c, 1, t, x(k), YF - h - 19, C.w, 28); }); });
    A(c, fin(u, 6), () => N4.line(c, [[x(1) - 44, YF], [x(4) + 44, YF]], 'rgba(246,243,234,0.6)', 2)); T(c, fin(u, 6), L('引力大小', 'pull'), 776, YF - 24, C.w, 24, 'left');
    N4.title(c, 1, L('四個位置一起比：高度要先加上地球半徑 R', 'Four places: add the radius R to the height first')); N4.cap(c, fin(u, 8.4), L('高度 R、2R、3R，距離其實是 2R、3R、4R', 'Heights R, 2R, 3R are really distances 2R, 3R, 4R'));
  }
  function step5(c, s) {
    const u = s.u, a = fin(u, 0.8), b = fin(u, 2.2); base(c, u, 4, G); core(c, G); man(c, G, 1, ANG[1], 1); man(c, G, 4, ANG[4], 1); N4.dot(c, G.x, G.y, C.white, 6);
    N4.panel(c, 560, 84, 380, 366); T(c, 1, L('地表 1R', 'surface 1R'), 738, 124, C.white, 24, 'center'); T(c, 1, '4R', 880, 124, C.white, 24);
    N4.line(c, [[580, 152], [920, 152]], 'rgba(246,243,234,0.35)', 2);
    T(c, a, L('質量', 'mass'), 616, 200, C.white, 24); T(c, a, '60 kg', 738, 200, C.white, 26); T(c, a, '60 kg', 880, 200, C.white, 26); T(c, a, L('完全沒變', 'unchanged'), 808, 242, C.white, 22);
    N4.line(c, [[580, 272], [920, 272]], 'rgba(246,243,234,0.35)', 2);
    T(c, b, L('重量', 'weight'), 616, 320, C.w, 24); T(c, b, '60', 738, 320, C.white, 26); T(c, b, '3.75', 880, 320, C.white, 26); T(c, b, L('（公斤重）只剩 1/16', '(kgf) only 1/16 left'), 768, 366, C.w, 22);
    N4.title(c, 1, L('飛到 4R，太空人有變瘦嗎？', 'At 4R, has he lost any mass?')); N4.cap(c, fin(u, 4), L('質量不變，變小的是重量，也就是引力', 'Mass is the same; weight, the pull, gets smaller'));
  }
  W5.register('n4square', { canvas: 'cvs-n4square', steps: [10, 11, 8, 12, 7.5], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
