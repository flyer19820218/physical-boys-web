/* 動手做：抓時機剪繩子。球在光滑桌面上逆時鐘等速率繞圈，按「剪斷」後沿那一刻的切線等速直線前進，看能不能打中目標。
   命中判定：切線（剪斷點往前的射線）到靶心的距離 ≤ 靶半徑＋球半徑的一半。剪斷前後速率相同。 */
(function () {
  'use strict';
  if (!window.M4Lab || !window.N4) return;
  const { make, T } = M4Lab, { C, pos, tan, inw, TAU } = N4;
  const CX = 480, CY = 268, R = 112, V = 165, W = V / R, TR = 34, BR = 15;
  const TG = [[850, 268], [800, 96], [300, 84], [104, 268], [168, 446], [790, 446]];
  let S0;
  const hitInfo = S => { const p = pos(CX, CY, R, S.cut), t = tan(S.cut), g = TG[S.k], dx = g[0] - p[0], dy = g[1] - p[1], f = dx * t[0] + dy * t[1], m = Math.abs(dx * t[1] - dy * t[0]); return { ok: f > 0 && m <= TR + BR / 2, f, m }; };
  const again = () => { S0.cut = null; S0.d = 0; S0.done = false; };
  const api = make({
    key: 'cut', tab: 'sv-cut',
    titleZh: '動手做：抓準時機，剪斷繩子', titleEn: 'Try it: time your cut',
    subZh: '球一直在繞圈。看準時機按「剪斷」，讓球打中紅色目標。', subEn: 'The ball keeps circling. Press Cut at the right moment to hit the red target.',
    tipZh: '提示：先想像球在每個位置的切線，哪一條會通過目標？（不計摩擦與空氣阻力）', tipEn: 'Hint: picture the tangent at each point. Which one passes through the target? (No friction or air.)',
    init() { S0 = { th: 0, k: 0, cut: null, d: 0, done: false, hits: 0, tries: 0 }; return S0; },
    controls() {
      return [{ kind: 'buttons', items: [
        { id: 'go', zh: '剪斷', en: 'Cut', on() { if (S0.cut == null) { S0.cut = S0.th % TAU; S0.tries++; } }, disabled: () => S0.cut != null },
        { id: 'again', zh: '再試一次', en: 'Try again', on: again, disabled: () => S0.cut == null },
        { id: 'next', zh: '換目標位置', en: 'Move target', on() { S0.k = (S0.k + 1) % TG.length; again(); } }] }];
    },
    step(S, dt) {
      if (S.cut == null) { S.th = (S.th + W * dt) % TAU; return true; }
      if (S.done) return false;
      S.d += V * dt; const h = hitInfo(S), p = pos(CX, CY, R, S.cut), t = tan(S.cut), x = p[0] + t[0] * S.d, y = p[1] + t[1] * S.d;
      if ((h.ok && S.d >= h.f) || x < 14 || x > 946 || y < 14 || y > 526) { S.done = true; if (h.ok) S.hits++; } return true;
    },
    draw(c, S) {
      N4.floor(c); const g = TG[S.k], cut = S.cut != null, h = cut ? hitInfo(S) : null;
      N4.shadow(c, g[0] + 4, g[1] + 6, 0.1); [[TR, '#f6f3ea'], [TR * 0.76, '#e0392f'], [TR * 0.5, '#f6f3ea'], [TR * 0.25, '#e0392f']].forEach(q => { c.fillStyle = q[1]; c.beginPath(); c.arc(g[0], g[1], q[0], 0, TAU); c.fill(); });
      if (S.done && h.ok) { c.strokeStyle = C.net; c.lineWidth = 6; c.beginPath(); c.arc(g[0], g[1], TR + 9, 0, TAU); c.stroke(); }
      N4.ring(c, CX, CY, R); const th = cut ? S.cut : S.th, p = pos(CX, CY, R, th), t = tan(th), i = inw(th);
      let b = p;
      if (cut) {
        b = [p[0] + t[0] * S.d, p[1] + t[1] * S.d]; N4.line(c, [p, b], C.v, 4, [10, 9]); N4.line(c, [[CX, CY], p], 'rgba(246,243,234,0.6)', 2.5, [6, 7]); N4.square(c, p[0], p[1], t, i, 18); N4.dot(c, p[0], p[1], C.white, 5);
        const e = pos(CX, CY, R * 0.45, th); N4.string(c, CX, CY, e[0], e[1]);
      } else { N4.string(c, CX, CY, p[0], p[1]); N4.force(c, p[0], p[1], i[0] * 52, i[1] * 52, C.t, { w: 8 }); }
      N4.peg(c, CX, CY); if (!(S.done && h.ok)) N4.vel(c, b[0], b[1], t[0] * 70, t[1] * 70, C.v); N4.ball(c, b[0], b[1], BR);
      const msg = !cut ? T('等到切線對準目標，再按「剪斷」', 'Wait until the tangent points at the target, then cut') : !S.done ? T('沿切線等速直線前進', 'Straight along the tangent, steady speed') : h.ok ? T('打中了！', 'Hit!') : T('沒打中，看看虛線偏到哪裡', 'Missed: see where the dashed line went');
      W5.pill(c, msg, 480, 508, S.done ? (h.ok ? C.net : C.bad) : C.cap, 24); W5.label(c, T('命中 ', 'Hits ') + S.hits + ' / ' + S.tries, 480, 34, C.white, 24);
    },
    result(S) {
      if (S.cut == null) return '<div class="lw-big lw-y">' + T('先猜：要在球離目標最近時剪，還是更早一點剪？', 'Guess: cut when the ball is nearest the target, or earlier?') + '</div>';
      if (!S.done) return '<div class="lw-big lw-c">' + T('繩子斷了，球不再轉彎。', 'The string is cut, so the ball stops turning.') + '</div>';
      return '<div class="lw-big ' + (hitInfo(S).ok ? 'lw-ok">' + T('打中了！', 'Hit!') : 'lw-bad">' + T('沒打中，再試一次。', 'Missed. Try again.')) + '</div><div>' + T('球沿著剪斷那一刻的切線走，和半徑垂直，不是背著圓心往外飛。', 'The ball follows the tangent at the cut, at 90° to the radius, not straight outward.') + '</div>';
    },
    snapshot: S => ({ th: S.th, cut: S.cut, k: S.k, done: S.done, hits: S.hits, tries: S.tries })
  });
})();
