/* newton_3 ｜ n3push 推牆（5 步）：1 穿滑輪鞋面對牆　2 手推牆　3 牆也推手　4 人往後滑走　5 同時出現、同時消失
   力箭頭只有兩個長度：推的時候 F 兩支都是 F px，手離開牆那一刻兩支一起變 0。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, fin, seg, ease } = N3;
  const FY = 446, WX = 700, H = 350, F = 150, X0 = WX - N3.sideHand(H);

  function wall(c, press) {
    c.fillStyle = 'rgba(8,20,16,0.28)'; c.fillRect(WX - 12, 70, 12, FY - 70);
    const g = c.createLinearGradient(WX, 0, 960, 0); g.addColorStop(0, '#b4593f'); g.addColorStop(1, '#7d3826'); c.fillStyle = g; c.fillRect(WX, 0, 260, FY + 20);
    c.strokeStyle = '#d9b69c'; c.lineWidth = 3;
    for (let r = 0; r * 36 < FY + 20; r++) {
      c.beginPath(); c.moveTo(WX, r * 36); c.lineTo(960, r * 36); c.stroke();
      for (let k = 0; k < 4; k++) { const x = WX + (r % 2 ? 40 : 82) + k * 84; if (x < 960) { c.beginPath(); c.moveTo(x, r * 36); c.lineTo(x, Math.min(FY + 20, r * 36 + 36)); c.stroke(); } }
    }
    c.fillStyle = 'rgba(255,230,210,0.5)'; c.fillRect(WX, 0, 4, FY + 20);
    if (press > 0) W5.glow(c, WX, FY - 20 - 292 * H / 470, 46, '#ffffff', 0.55 * press);
  }
  /* 穿滑輪鞋的瑪爾斯：x 身體中心；dist 已滑 px */
  function skater(c, x, dist, lean) {
    const RW = 8, fy = FY - 2 * RW - 5; N3.shadow(c, x + 6, FY + 2, 78);
    const m = N3.side(c, x, fy, H, { rot: lean || 0 });
    m.foot.forEach(fx => {
      c.fillStyle = '#e84a3a'; W5.rr(c, fx - 25, fy - 3, 50, 7, 3); c.fill(); c.strokeStyle = '#6d160f'; c.lineWidth = 1.5; c.stroke();
      [-17, 0, 17].forEach(k => { c.save(); c.translate(fx + k, FY - RW); c.rotate(dist / RW); c.fillStyle = '#f6e6b0'; c.beginPath(); c.arc(0, 0, RW, 0, 7); c.fill(); c.strokeStyle = '#3c3424'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#3c3424'; c.beginPath(); c.arc(3.5, 0, 2, 0, 7); c.fill(); c.restore(); });
    });
    return m;
  }
  const HY = FY - 21 - 292 * H / 470;
  const onWall = (c, a) => N3.force(c, WX + 4, HY, F, 0, C.it, { a });
  const onHand = (c, a, x) => N3.force(c, (x == null ? WX : x) - 6, HY, -F, 0, C.me, { a });

  function step1(c, s) {
    const u = s.u, q = ease(u / 3.2), x = 190 + (X0 - 190) * q; N3.room(c, FY); wall(c, 0);
    skater(c, x, x - 190, 0);
    P(c, 1, L('瑪爾斯穿著滑輪鞋，滑到牆邊', 'March rolls up to a wall on roller skates'), 340, 40, C.white, 24);
    P(c, fin(u, 3.2), L('滑輪鞋：幾乎沒有摩擦', 'Skates: almost no friction'), 500, 416, C.white, 22, 'right');
    N3.cap(c, fin(u, 4), L('用力推牆，會發生什麼事？', 'Push hard on the wall: what happens?'), C.it);
  }
  function step2(c, s) {
    const u = s.u, a = fin(u, 0.8, 0.5); N3.room(c, FY); wall(c, a);
    skater(c, X0 + 3 * a, 0, 0); onWall(c, a);
    P(c, a, L('手推牆', 'Hand pushes wall'), 830, HY - 62, C.it, 24);
    P(c, fin(u, 2), L('受力者：牆', 'Acts on: wall'), 830, HY + 54, C.it, 24);
    P(c, 1, L('手掌貼著牆，往右推', 'Palm on the wall, pushing right'), 340, 40, C.white, 24);
    N3.cap(c, fin(u, 3), L('瑪爾斯的手，給牆一個向右的力', 'The hand pushes the wall to the right'));
  }
  function step3(c, s) {
    const u = s.u, a = fin(u, 0.5, 0.5); N3.room(c, FY); wall(c, 1);
    skater(c, X0 + 3, 0, 0); onWall(c, 1); onHand(c, a);
    P(c, 1, L('手推牆', 'Hand pushes wall'), 830, HY - 62, C.it, 24);
    P(c, 1, L('受力者：牆', 'Acts on: wall'), 830, HY + 54, C.it, 24);
    P(c, a, L('牆推手', 'Wall pushes hand'), 528, HY - 30, C.me, 24, 'right');
    P(c, fin(u, 1.2), L('受力者：瑪爾斯', 'Acts on: March'), 528, HY + 24, C.me, 24, 'right');
    const b = fin(u, 2.4);
    N3.A(c, b, () => { N3.span(c, WX - 6 - F, WX - 6, HY + 86, C.white); N3.span(c, WX + 4, WX + 4 + F, HY + 86, C.white); });
    T(c, b, L('一樣長', 'same length'), WX - 6 - F / 2, HY + 112, C.white, 22); T(c, b, L('一樣長', 'same length'), WX + 4 + F / 2, HY + 112, C.white, 22);
    P(c, 1, L('先把畫面停住，看是誰在受力', 'Freeze: who feels each force?'), 340, 40, C.white, 24);
    N3.cap(c, fin(u, 3.4), L('你推牆多大力，牆就用多大力推你', 'The wall pushes you as hard as you push it'));
  }
  /* 推開的運動：0～0.5 s 受力加速（手還貼著牆＝手臂伸直），之後等速 */
  const TP = 0.7, V = 60;
  const sl = t => (t <= 0 ? 0 : t < TP ? V * t * t / (2 * TP) : V * TP / 2 + V * (t - TP));
  function step4(c, s) {
    const u = s.u, t = u - 0.9, d = sl(t), on = t < TP; N3.room(c, FY); wall(c, on ? 1 : 0);
    const x = X0 + 3 - d; skater(c, x, -d, 0);
    if (on) { onWall(c, 1); onHand(c, 1, WX - d); }
    if (!on) for (let i = 0; i < 3; i++) N3.line(c, [[x + 78 + i * 6, FY - 60 - i * 70], [x + 118 + i * 14, FY - 60 - i * 70]], 'rgba(246,243,234,0.5)', 4);
    N3.motion(c, x - 60, 116, -110, C.v, fin(t, TP, 0.4)); T(c, fin(t, TP, 0.4), L('人往後滑', 'rolls back'), x - 112, 88, C.v, 24);
    P(c, 1, on ? L('推的時候，兩個力都在', 'While pushing: both forces exist') : L('手一離開牆，兩個力都沒了', 'Hand leaves wall: both forces gone'), 340, 40, C.white, 24);
    P(c, fin(u, 3), L('牆連著地面，推不動', 'Wall is fixed to the ground'), 836, HY, C.it, 22);
    N3.cap(c, fin(u, 3.6), L('讓瑪爾斯後退的，是牆推他的那個力', 'The wall\'s push is what sends March back'), C.me);
  }
  function step5(c, s) {
    const u = s.u, a0 = 1.6, a1 = 4.2; N3.room(c, FY); wall(c, u > a0 && u < a1 ? 1 : 0);
    const inn = ease(u / 1.4), d = (1 - inn) * 60 + sl(u - (a1 - TP)), on = u >= a0 && u < a1, x = X0 + 3 - d;
    skater(c, x, -d, 0); if (on) { onWall(c, 1); onHand(c, 1, WX - d); }
    /* 兩條力的時間軸 */
    const bx = 44, bw = 212, X = t => bx + bw * Math.min(1, t / 7);
    c.fillStyle = 'rgba(11,26,21,0.86)'; W5.rr(c, 22, 66, 256, 250, 16); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
    [[L('牆受的力', 'Force on wall'), C.it, 150], [L('手受的力', 'Force on hand'), C.me, 246]].forEach(r => {
      T(c, 1, r[0], bx - 4, r[2] - 60, r[1], 22, 'left'); N3.line(c, [[bx, r[2]], [bx + bw, r[2]]], 'rgba(246,243,234,0.45)', 2.5);
      const e = Math.min(u, a1); if (u > a0) { c.fillStyle = W5.rgba(r[1], 0.85); c.fillRect(X(a0), r[2] - 38, X(e) - X(a0), 38); N3.line(c, [[X(a0), r[2] - 42], [X(a0), r[2] + 8]], C.white, 2, [5, 5]); }
      if (u > a1) N3.line(c, [[X(a1), r[2] - 42], [X(a1), r[2] + 8]], C.white, 2, [5, 5]);
      N3.line(c, [[X(u), r[2] - 42], [X(u), r[2] + 8]], C.white, 3);
    });
    T(c, 1, L('時間 →', 'time →'), bx + bw, 284, C.white, 22, 'right');
    P(c, 1, L('再看一次，盯著兩個力的時間', 'Again: watch when each force acts'), 340, 36, C.white, 24);
    N3.cap(c, fin(u, 5), L('兩個力同時出現、同時消失，沒有誰先誰後', 'They start together and end together'));
  }
  W5.register('n3push', { canvas: 'cvs-n3push', steps: [6.5, 6, 7.5, 7, 8], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
