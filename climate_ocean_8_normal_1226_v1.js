/* climate_ocean_8 ｜平常年的太平洋（n8normal，4 步）；剖面畫法在 climate_ocean_8_common_1226_v1.js
   ①信風由東往西 ②暖水堆到西邊、斜溫層西深東淺 ③西邊雲雨、東邊乾燥 ④東邊冷水湧升 */
(function () {
  'use strict';
  const { ease, seg } = W5, N = N8;
  W5.register('n8normal', {
    canvas: 'cvs-n8normal', steps: [6, 8, 8, 8],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t;
      const k = n < 2 ? 0.14 * ease(seg(u, 2, 6)) : n > 2 ? 1 : 0.14 + 0.86 * ease(seg(u, 0.4, 5.6));                 /* 暖水被推過去 */
      const r = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 1.8, 5.2));                 /* 雲長大 */
      const up = n < 4 ? 0 : ease(seg(u, 0.6, 4));
      const P = N.blend(N.FLAT, N.NORMAL, k); P.rain = N.NORMAL.rain * r; P.rx = N.NORMAL.rx; P.up = N.NORMAL.up * up;
      P.wind = n === 1 ? 0.25 + 0.75 * ease(seg(u, 0.2, 2.6)) : 1;
      P.phase = n === 1 ? N.integ(q => 0.25 + 0.75 * ease(seg(q, 0.2, 2.6)), u) : t - 1.05;
      N.section(c, P, t, { line: n < 2 ? 0 : n > 2 ? 1 : ease(seg(u, 0.2, 1.4)) });
      if (n === 2) N.flow(c, [[610, 292], [480, 294], [350, 292]], '#ff9a4a', 15, ease(seg(u, 0.8, 3.4)), t, 1);
      if (n === 3) N.rise(c, P.rx, ease(seg(u, 0.3, 2)) * (1 - 0.12 * ease(seg(u, 4, 6))), t);
      /* 文字 */
      N.ends(c);
      if (n <= 2) N.txt(c, '信風：東 → 西', 'Trade winds: east → west', 480, 122, '#e9fbff', 26, 'center', n === 1 ? ease(seg(u, 0.8, 1.8)) : 1);
      if (n === 1) N.txt(c, '晒暖的表層海水', 'Sun-warmed surface water', 480, 310, '#fff1d6', 24);
      if (n >= 2) {
        const a = n === 2 ? ease(seg(u, 3.6, 4.8)) : 1;
        N.txt(c, '暖水', 'Warm', 236, 332, '#fff1d6', 26, 'center', a);
        if (n < 4) N.txt(c, '冷水', 'Cold', 630, 420, '#bfeaff', 26, 'center', a);
        N.txt(c, '斜溫層', 'Thermocline', 420, n === 4 ? 420 : 410, '#ffe066', 24, 'center', a);
      }
      if (n === 3) { const a = ease(seg(u, 4.4, 5.6)); N.txt(c, '多雲多雨', 'Cloudy, rainy', 440, 104, '#e9fbff', 24, 'center', a); N.txt(c, '少雨乾燥', 'Dry', 740, 118, '#ffe7b0', 24, 'center', a); }
      if (n === 4) N.txt(c, '湧升流', 'Upwelling', 600, 356, '#bff0ff', 26, 'center', ease(seg(u, 2.4, 3.6)));
      N.cap(c, ['信風推動表層海水', '暖水堆在西邊：西厚東薄', '暖水上方空氣上升，成雲下雨', '表層水被吹走，深層冷水補上來'][n - 1],
        ['The wind pushes the surface water', 'Warm water piles up: thick west, thin east', 'Air rises over warm water: cloud and rain', 'Surface water leaves; cold water rises'][n - 1], s.k);
    }
  });
})();
