/* climate_ocean_8 ｜聖嬰年（n8nino，4 步）；從「平常年」的畫面出發，一步一步變
   ①信風變弱（仍由東往西）②暖水往中、東太平洋移、斜溫層變平 ③雨區東移、西邊偏乾 ④湧升減弱，冷水上不到表層 */
(function () {
  'use strict';
  const { ease, seg, lerp } = W5, N = N8;
  const wind = q => lerp(1, N.NINO.wind, ease(seg(q, 1.6, 4.6)));               /* 第 1 步內的風力 */
  W5.register('n8nino', {
    canvas: 'cvs-n8nino', steps: [7, 8, 8, 8],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t;
      const k = n < 2 ? 0 : n > 2 ? 1 : ease(seg(u, 0.5, 5.8));
      const r = n < 3 ? 0 : n > 3 ? 1 : ease(seg(u, 0.8, 5.6));
      const v = n < 4 ? 0 : ease(seg(u, 0.8, 4.6));
      const P = N.blend(N.NORMAL, N.NINO, k); P.rx = lerp(N.NORMAL.rx, N.NINO.rx, r); P.rain = N.NORMAL.rain;
      P.wind = n === 1 ? wind(u) : N.NINO.wind;
      P.phase = n === 1 ? N.integ(wind, u) : N.integ(wind, 7) + (t - 7) * N.NINO.wind;
      P.up = n < 4 ? 0 : lerp(N.NORMAL.up, N.NINO.up, v);
      if (n === 4) P.up = 0;                                                     /* 湧升箭頭自己畫（要看得到變矮） */
      N.section(c, P, t, { ghost: n === 1 ? 0 : n === 2 ? ease(seg(u, 0.5, 1.6)) * 0.9 : 0 });
      if (n === 2) N.flow(c, [[330, 288], [470, 290], [620, 288]], '#ff9a4a', 15, ease(seg(u, 0.8, 3.6)), t, 1);
      if (n === 3) N.rise(c, P.rx, ease(seg(u, 4, 5.8)), t);
      if (n === 4) {
        const top = lerp(280, 392, v), wd = lerp(14, 7, v);
        N.flow(c, [[560, 452], [676, 446], [738, 424], [lerp(778, 756, v), top]], '#8fe3ff', wd, 1, t * lerp(1, 0.45, v), lerp(1, 0.85, v));
        for (let i = 0; i < 9; i++) { const f = (i / 9 + t * 0.06) % 1, P2 = N.curve([[560, 452], [676, 446], [738, 424], [lerp(778, 756, v), top]]), p = P2[Math.floor(f * (P2.length - 1))]; c.save(); c.globalAlpha = Math.min(1, Math.min(f, 1 - f) * 6); W5.ball(c, p[0] + (N8.vn(i * 3, 1) - 0.5) * 30, p[1] + (N8.vn(i * 5, 2) - 0.5) * 18, 6, '#5cc8f2'); c.restore(); }
      }
      /* 風力對照（第 1 步）：平常的長箭頭留著當尺 */
      if (n === 1) {
        const a = ease(seg(u, 3.6, 4.8)), y = 74;
        N.txt(c, '信風', 'Trade winds', 480, 122, '#e9fbff', 26, 'center', 1 - ease(seg(u, 2.4, 3.2)));
        if (a > 0) { N.gust(c, 500, y, 134, 11.5, a); N.txt(c, '平常', 'Normal', 484, y, '#e9fbff', 24, 'right', a); N.gust(c, 500, y + 42, 82, 8.5, a); N.txt(c, '聖嬰', 'El Niño', 484, y + 42, '#ffcf8a', 24, 'right', a); }
      }
      N.ends(c);
      if (n === 2) { const a = ease(seg(u, 4.4, 5.6)); N.txt(c, '平常的斜溫層', 'Normal thermocline', 300, 436, '#ffffff', 22, 'center', a); N.txt(c, '斜溫層變平', 'Flatter thermocline', 600, 382, '#ffe066', 24, 'center', a); }
      if (n === 3) { const a = ease(seg(u, 4.6, 5.8)); N.txt(c, '西邊偏乾', 'Drier west', 262, 118, '#ffe7b0', 26, 'center', a); N.txt(c, '暖水', 'Warm', 520, 306, '#fff1d6', 26, 'center', a); }
      if (n === 4) { const a = ease(seg(u, 3.6, 4.8)); N.txt(c, '湧升變弱', 'Weak upwelling', 590, 404, '#bff0ff', 26, 'center', a); N.txt(c, '厚厚的暖水', 'Thick warm layer', 640, 300, '#fff1d6', 24, 'center', a); }
      N.cap(c, ['信風變弱，推不動那麼多暖水', '堆在西邊的暖水往東移', '雲雨跟著暖水往東搬家', '冷水上不到海面，東邊變暖'][n - 1],
        ['Trade winds weaken and push less', 'Piled-up warm water shifts east', 'Cloud and rain follow the warm water', 'Cold water stays below; the east warms'][n - 1], s.k);
    }
  });
})();
