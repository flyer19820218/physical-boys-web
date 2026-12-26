/* climate_ocean_8 ｜反聖嬰年（n8nina，4 步）；從「平常年」出發，把平常的樣子加強
   ①信風更強 ②暖水更往西堆 ③東邊冷水舌、湧升更強 ④西邊雲雨更多 */
(function () {
  'use strict';
  const { ease, seg, lerp } = W5, N = N8, A = N.NORMAL, B = N.NINA;
  const wind = q => lerp(1, B.wind, ease(seg(q, 1.6, 4.4)));
  W5.register('n8nina', {
    canvas: 'cvs-n8nina', steps: [7, 8, 8, 8],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t;
      const k = n < 2 ? 0 : n > 2 ? 1 : ease(seg(u, 0.5, 5.6));                 /* 暖水位置 */
      const q = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 1.6, 5.8));                 /* 東邊表層變冷 */
      const r = n < 4 ? 0 : ease(seg(u, 0.6, 4.8));                             /* 雲雨加強 */
      const P = N.blend(A, B, k); P.lo = lerp(A.lo, B.lo, q); P.xe = lerp(lerp(A.xe, 545, k), B.xe, q); P.e = lerp(lerp(A.e, 14, k), B.e, q);
      P.rain = lerp(A.rain, B.rain, r); P.rx = lerp(A.rx, 255, r);
      P.wind = n === 1 ? wind(u) : B.wind; P.phase = n === 1 ? N.integ(wind, u) : N.integ(wind, 7) + (t - 7) * B.wind;
      P.up = n < 3 ? 0 : lerp(A.up, B.up, q);
      N.section(c, P, t, { ghost: n === 2 ? ease(seg(u, 0.5, 1.6)) * 0.9 : 0 });
      if (n === 2) N.flow(c, [[620, 290], [490, 294], [350, 292]], '#ff9a4a', 17, ease(seg(u, 0.8, 3.2)), t * 1.3, 1);
      if (n === 4) N.rise(c, P.rx, ease(seg(u, 0.4, 2)), t * 1.3, 4);
      if (n === 1) {
        const a = ease(seg(u, 3.4, 4.6)), y = 74;
        N.txt(c, '信風', 'Trade winds', 480, 122, '#e9fbff', 26, 'center', 1 - ease(seg(u, 2.4, 3.2)));
        if (a > 0) { N.gust(c, 500, y, 134, 11.5, a); N.txt(c, '平常', 'Normal', 484, y, '#e9fbff', 24, 'right', a); N.gust(c, 500, y + 42, 187, 14.5, a); N.txt(c, '反聖嬰', 'La Niña', 484, y + 42, '#8fe3ff', 24, 'right', a); }
      }
      N.ends(c);
      if (n === 2) { const a = ease(seg(u, 4.2, 5.4)); N.txt(c, '西邊更厚', 'Thicker', 250, 334, '#fff1d6', 26, 'center', a); N.txt(c, '白虛線：平常', 'White dots: normal', 620, 404, '#ffffff', 22, 'center', a); }
      if (n === 3) { const a = ease(seg(u, 4, 5.4)); N.txt(c, '湧升更強', 'More upwelling', 592, 380, '#bff0ff', 26, 'center', a); N.txt(c, '冷水舌', 'Cold tongue', 730, 232, '#dff6ff', 24, 'center', a); }
      if (n === 4) { const a = ease(seg(u, 3.6, 4.8)); N.txt(c, '雨更多', 'More rain', 545, 104, '#e9fbff', 26, 'center', a); N.txt(c, '更乾', 'Drier', 740, 118, '#ffe7b0', 24, 'center', a); }
      N.cap(c, ['信風比平常更強', '暖水更往西邊堆', '東邊湧升更強，海面更冷', '西邊更暖，雲雨更多'][n - 1],
        ['Trade winds blow harder than normal', 'Even more warm water piles up west', 'Stronger upwelling: the east gets colder', 'A warmer west brings more rain'][n - 1], s.k);
    }
  });
})();
