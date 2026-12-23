/* newton_4 ｜ n4source 誰在拉？（4 步，俯視）：1 繩子拉力　2 摩擦力　3 萬有引力　4 都指向圓心
   每一步只畫真正存在的那一種力，向心力不另外畫一支；第 4 步三個圈並排，箭頭都指向圓心。大小、距離為示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, pos, tan, inw, TAU } = N4;
  const CX = 340, CY = 268, R = 150;
  /* 三種場景，畫在 (cx,cy)、半徑 r；a＝力箭頭透明度 */
  function ballOn(c, cx, cy, r, th, F, a) { const p = pos(cx, cy, r, th), t = tan(th), i = inw(th), k = r / 150; N4.ring(c, cx, cy, r); N4.string(c, cx, cy, p[0], p[1]); N4.peg(c, cx, cy, 11 * Math.max(0.7, k)); N4.vel(c, p[0], p[1], t[0] * 92 * k, t[1] * 92 * k, C.v); N4.ball(c, p[0], p[1], 19 * Math.max(0.75, k)); N4.force(c, p[0], p[1], i[0] * F, i[1] * F, C.t, { a }); }
  function road(c, cx, cy, r, w) {
    c.save(); c.lineWidth = w + 10; c.strokeStyle = '#e9e2cf'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.lineWidth = w; c.strokeStyle = '#4a555c'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.fillStyle = '#4f8a4b'; c.beginPath(); c.arc(cx, cy, r - w / 2 - 5, 0, TAU); c.fill(); for (let i = 0; i < 16; i++) { const q = N4.hash(i) * TAU, d = (0.25 + 0.6 * N4.hash(i + 40)) * (r - w / 2); c.fillStyle = 'rgba(180,220,140,0.35)'; c.beginPath(); c.arc(cx + d * Math.cos(q), cy + d * Math.sin(q), 5, 0, TAU); c.fill(); }
    N4.ring(c, cx, cy, r, 'rgba(255,244,200,0.75)', [16, 14], 3); c.restore();
  }
  function carOn(c, cx, cy, r, th, F, a) { const p = pos(cx, cy, r, th), t = tan(th), i = inw(th), k = r / 150; road(c, cx, cy, r, 66 * k); N4.dot(c, cx, cy, C.white, 6); N4.vel(c, p[0] + t[0] * 30 * k, p[1] + t[1] * 30 * k, t[0] * 92 * k, t[1] * 92 * k, C.v); N4.carTop(c, p[0], p[1], t[0], t[1], 82 * k); N4.force(c, p[0], p[1], i[0] * F, i[1] * F, C.fr, { a }); }
  function moonOn(c, cx, cy, r, th, F, a, u) { const p = pos(cx, cy, r, th), t = tan(th), i = inw(th), k = r / 150; N4.ring(c, cx, cy, r); N4.earth(c, cx, cy, 44 * k, -(u || 0) * 0.3); N4.vel(c, p[0], p[1], t[0] * 92 * k, t[1] * 92 * k, C.v); N4.moon(c, p[0], p[1], 20 * k); N4.force(c, p[0], p[1], i[0] * F, i[1] * F, C.w, { a }); }

  function side(c, u, col, who, lines) {
    P(c, fin(u, 1), who, 736, 170, col, 28); lines.forEach((z, k) => P(c, fin(u, 2.2 + k * 0.8), z, 736, 236 + k * 50, C.white, 24));
  }
  function grass(c) { const g = c.createRadialGradient(340, 268, 80, 480, 270, 620); g.addColorStop(0, '#457a45'); g.addColorStop(1, '#23482f'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); }
  function step1(c, s) {
    const u = s.u; N4.floor(c); ballOn(c, CX, CY, R, 0.4 + 1.05 * u, 88, fin(u, 0.6));
    side(c, u, C.t, L('繩子的拉力', 'String tension'), [L('球被繩子拉住', 'The string holds the ball'), L('拉力指向圓心', 'It pulls to the centre')]);
    N4.title(c, 1, L('甩球：誰在拉球？', 'Whirled ball: who pulls it?')); N4.cap(c, fin(u, 4), L('繩子的拉力，負責讓球轉彎', 'The string tension turns the ball'));
  }
  function step2(c, s) {
    const u = s.u; grass(c); carOn(c, CX, CY, R, 0.4 + 0.95 * u, 88, fin(u, 0.6));
    side(c, u, C.fr, L('地面的摩擦力', 'Road friction'), [L('輪胎抓住路面', 'The tyres grip the road'), L('路面把車推向圓心', 'The road pushes it inward')]);
    N4.title(c, 1, L('汽車在平路上轉彎：沒有繩子，誰在推？', 'A car on a flat bend: no string, so what?')); N4.cap(c, fin(u, 4), L('路面給輪胎的摩擦力，負責讓車轉彎', 'Friction from the road turns the car'));
  }
  function step3(c, s) {
    const u = s.u; N4.space(c, u); moonOn(c, CX, CY, R + 20, 0.4 + 0.75 * u, 88, fin(u, 0.6), u);
    side(c, u, C.w, L('地球的引力', 'Earth\'s gravity'), [L('隔著太空也拉得到', 'It reaches across space'), L('引力指向地球中心', 'It points to Earth\'s centre')]);
    T(c, 1, L('大小和距離沒有照比例', 'not to scale'), 930, 452, C.dim, 22, 'right');
    N4.title(c, 1, L('月球繞地球：誰在拉月球？', 'The Moon circles Earth: who pulls it?')); N4.cap(c, fin(u, 4), L('地球的引力，負責讓月球轉彎', 'Earth\'s gravity turns the Moon'));
  }
  function step4(c, s) {
    const u = s.u, r = 98, y = 232, xs = [166, 480, 794]; N4.floor(c); c.save(); W5.rr(c, 332, 86, 296, 290, 18); c.clip(); grass(c); c.restore(); c.save(); W5.rr(c, 646, 86, 296, 290, 18); c.clip(); N4.space(c, u); c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; [18, 332, 646].forEach(x => { W5.rr(c, x, 86, 296, 290, 18); c.stroke(); });
    ballOn(c, xs[0], y, r, 0.4 + 1.0 * u, 62, 1); carOn(c, xs[1], y, r, 0.4 + 1.0 * u, 62, 1); moonOn(c, xs[2], y, r, 0.4 + 1.0 * u, 62, 1, u);
    [[L('拉力', 'tension'), C.t], [L('摩擦力', 'friction'), C.fr], [L('引力', 'gravity'), C.w]].forEach((o, k) => P(c, 1, o[0], xs[k], 406, o[1], 24));
    A(c, fin(u, 2), () => xs.forEach(x => W5.glow(c, x, y, 40, '#5fe08a', 0.55)));
    P(c, fin(u, 2.6), L('都在當「向心力」', 'all play the centripetal role'), 480, 454, C.net, 24);
    N4.title(c, 1, L('三種不同的力，找出共同點', 'Three different forces: what is the same?')); N4.cap(c, fin(u, 4), L('向心力不是新的力，是「指向圓心」這個角色', 'Centripetal is not a new force; it is the inward role'), null, 509);
  }
  W5.register('n4source', { canvas: 'cvs-n4source', steps: [6.5, 6.5, 6.5, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
