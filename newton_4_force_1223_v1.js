/* newton_4 ｜ n4force 向心力（5 步，第 1 步先看瑪爾斯甩球再放大成俯視）：1 繩子拉住球　2 指向圓心　3 轉得快　4 彎得急　5 質量大
   力箭頭長度嚴格按 F＝m v²／r（同一個比例），速度箭頭按 v；第 3～5 步每次只改一個量。轉動的快慢也照真實比例。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, pos, tan, inw, TAU, D } = N4;
  const CX = 480, CY = 268, R = 150;
  const pull = (c, p, th, F, col, a) => { const i = inw(th); N4.force(c, p[0], p[1], i[0] * F, i[1] * F, col, { a: a == null ? 1 : a }); };

  /* 第 1 步：先看瑪爾斯站著在頭上甩球（斜上方看，軌道是扁橢圓），再放大甩的地方、鏡頭升到正上方（橢圓變正圓）。
     整段只有一個圓：半徑 r、鏡頭仰角 el，畫面座標＝(x + r·cosθ, y − r·sin(el)·sinθ)；el＝90° 時就是俯視圖。逆時鐘（從上往下看）。 */
  const MARCH = new Image(); MARCH.src = 'assets/characters/march/whirl_1223_v1.png';
  const M = { h: 352, gx: 275, gy: 15, ih: 900 }, G0 = [480, 134], R1 = 96, EL = 14 * D;   /* 圖上拳頭握繩點、第一個畫面的握繩點與半徑 */
  function step1(c, s) {
    const u = s.u, k = ease((u - 3.6) / 2.2), r = N4.lerp(R1, R, k), z = r / R1, sy = Math.sin(N4.lerp(EL, Math.PI / 2, k));
    const x = N4.lerp(G0[0], CX, k), y = N4.lerp(G0[1], CY, k), th = -2.68 + 1.7 * u, p = [x + r * Math.cos(th), y - r * sy * Math.sin(th)], far = Math.sin(th) > 0;
    const scene = 1 - N4.seg(k, 0.12, 0.6), top = N4.seg(k, 0.6, 0.95);
    N4.floor(c);
    const zoom = fn => A(c, scene, () => { c.translate(x, y); c.scale(z, z); c.translate(-G0[0], -G0[1]); fn(); });
    zoom(() => { c.fillStyle = '#1f5673'; c.fillRect(0, -200, 960, 201); N4.outdoor(c, 420, {}); N4.shadow(c, G0[0] + (167 - M.gx) * M.h / M.ih, G0[1] + (M.ih - M.gy) * M.h / M.ih - 4, 66); });
    const arc = (a0, a1) => { c.save(); c.strokeStyle = 'rgba(246,243,234,' + N4.lerp(0.8, 0.45, k) + ')'; c.lineWidth = 2.5; c.setLineDash([9, 9]); c.beginPath(); c.ellipse(x, y, r, r * sy, 0, a0, a1); c.stroke(); c.restore(); };
    const swing = () => { N4.string(c, x, y, p[0], p[1]); N4.ball(c, p[0], p[1], 18 * r / R); };
    arc(Math.PI, TAU); if (far) swing();
    if (MARCH.complete && MARCH.naturalWidth) zoom(() => { const q = M.h / M.ih; c.drawImage(MARCH, G0[0] - M.gx * q, G0[1] - M.gy * q, MARCH.naturalWidth * q, M.h); });
    arc(0, Math.PI);
    const note = fin(u, 7.6); A(c, note, () => N4.line(c, [[CX + 14, CY + 10], [676, 424]], C.white, 2.5, [6, 7]));
    if (!far) swing();
    A(c, top, () => N4.peg(c, x, y, 12));
    /* 放大框 */
    A(c, fin(u, 2.4) * (1 - N4.seg(k, 0.05, 0.35)), () => { c.strokeStyle = C.cap; c.lineWidth = 3.5; W5.rr(c, x - 122 * z, y - 38 * z, 244 * z, 76 * z, 16); c.stroke(); });
    P(c, fin(u, 2.4) * (1 - fin(u, 3.6, 0.4)), L('放大這裡，從正上方看', 'Zoom in, seen from above'), 626, 134, C.cap, 24, 'left');
    const F = inw(th); if (k >= 1) N4.force(c, p[0], p[1], F[0] * 92, F[1] * 92, C.t, { a: fin(u, 6) });
    P(c, fin(u, 6), L('繩子拉球的力', 'string pulls the ball'), 790, 150, C.t, 24);
    P(c, note, L('圓心是瑪爾斯的手，也被繩子扯著', "Centre: March's hand, tugged too"), 946, 440, C.white, 22, 'right');
    N4.title(c, 1 - fin(u, 3.6, 0.5), L('瑪爾斯抓著繩子，在頭上甩一顆球', 'March whirls a ball on a string above his head'));
    N4.title(c, fin(u, 5.2), L('放大甩球的地方（從正上方往下看）', 'A closer look at the whirling ball (seen from above)'));
    N4.cap(c, fin(u, 8.4), L('球能一直轉彎，是因為繩子一直拉著它', 'The ball keeps turning because the string keeps pulling'));
  }
  function step2(c, s) {
    const u = s.u; N4.floor(c); N4.ring(c, CX, CY, R);
    const n = 6; for (let k = 0; k < n; k++) { const th = (10 + 60 * k) * D, a = fin(u, 0.5 + k * 0.55, 0.35), p = pos(CX, CY, R, th); A(c, a, () => { N4.string(c, CX, CY, p[0], p[1]); N4.ball(c, p[0], p[1], 18); }); pull(c, p, th, 92, C.net, a); }
    W5.glow(c, CX, CY, 46, '#5fe08a', 0.5 * fin(u, 4)); N4.peg(c, CX, CY, 12);
    P(c, fin(u, 4), L('圓心', 'centre'), 812, CY, C.white, 24, 'left'); A(c, fin(u, 4), () => N4.line(c, [[806, CY], [CX + 18, CY]], C.white, 2.5, [6, 7]));
    P(c, fin(u, 4.6), L('向心力', 'centripetal'), 90, 150, C.net, 26, 'left'); P(c, fin(u, 4.6), L('＝指向圓心的合力', '= net inward force'), 60, 200, C.net, 22, 'left');
    N4.title(c, 1, L('在每個位置停下來，看這個力指向哪裡', 'Freeze it at each place: where does the force point?'));
    N4.cap(c, fin(u, 5.4), L('不管球在哪裡，合力都指向圓心', 'Wherever the ball is, the net force points to the centre'));
  }
  /* 左右對照：q＝{r,v,m,lab}；F＝30·m·v²/(r/125)，速度箭頭 45·v，角速度 ∝ v/r */
  function duo(c, s, q, title, cap, tag) {
    const u = s.u, cy = 276; N4.floor(c); N4.line(c, [[480, 84], [480, 440]], 'rgba(246,243,234,0.25)', 2.5, [4, 10]);
    q.forEach((o, i) => {
      const cx = i ? 710 : 250, th = 0.6 + 0.85 * o.v / (o.r / 125) * u, p = pos(cx, cy, o.r, th), t = tan(th), F = 30 * o.m * o.v * o.v / (o.r / 125);
      N4.ring(c, cx, cy, o.r); N4.string(c, cx, cy, p[0], p[1]); N4.peg(c, cx, cy, 9);
      N4.ball(c, p[0], p[1], o.m > 1 ? 20 : 14, o.m > 1 ? '#e0a04a' : null); N4.vel(c, p[0], p[1], t[0] * 45 * o.v, t[1] * 45 * o.v, C.v); pull(c, p, th, F, C.net, fin(u, 1));
      P(c, 1, o.lab, cx, 86, C.white, 24); P(c, fin(u, 2.4), o.res, cx, 455, C.net, 24);
    });
    T(c, 1, L('速度', 'velocity'), 480, 262, C.v, 22); T(c, fin(u, 1), L('向心力', 'centripetal'), 480, 296, C.net, 22);
    P(c, 1, tag, 480, 38, C.white, 24); N4.cap(c, fin(u, 4), cap);
  }
  const step3 = (c, s) => duo(c, s, [{ r: 125, v: 1, m: 1, lab: L('轉得慢', 'Slow'), res: L('需要的力小', 'needs less force') }, { r: 125, v: 2, m: 1, lab: L('轉得快', 'Fast'), res: L('需要的力大很多', 'needs far more force') }], 0,
    L('速度越大，需要的向心力越大', 'More speed needs more centripetal force'), L('圓一樣大、球一樣重，只改變快慢', 'Same circle, same ball, different speed'));
  const step4 = (c, s) => duo(c, s, [{ r: 125, v: 1, m: 1, lab: L('大圓：慢慢彎', 'Big circle: gentle'), res: L('需要的力小', 'needs less force') }, { r: 62.5, v: 1, m: 1, lab: L('小圓：彎得急', 'Small circle: sharp'), res: L('需要的力大', 'needs more force') }], 0,
    L('速度一樣時，半徑越小，需要的向心力越大', 'At the same speed, a smaller circle needs more force'), L('球一樣重、速度一樣快，只改變半徑', 'Same ball, same speed, different radius'));
  const step5 = (c, s) => duo(c, s, [{ r: 125, v: 1, m: 1, lab: L('輕的球', 'Light ball'), res: L('需要的力小', 'needs less force') }, { r: 125, v: 1, m: 2, lab: L('重的球（2 倍）', 'Heavy ball (2×)'), res: L('需要的力大（2 倍）', 'needs 2× the force') }], 0,
    L('質量越大，需要的向心力越大', 'More mass needs more centripetal force'), L('圓一樣大、速度一樣快，只改變質量', 'Same circle, same speed, different mass'));
  W5.register('n4force', { canvas: 'cvs-n4force', steps: [10.5, 8, 7.5, 7.5, 7.5], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
