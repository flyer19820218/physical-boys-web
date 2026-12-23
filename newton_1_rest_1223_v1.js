/* newton_1｜rest：桌上的書。步 1 鐘在走、書不動；步 2 重力與支撐力等長反向；步 3 兩向量首尾相接，回到起點＝合力 0；
   步 4 左右兩個 March 用一樣大的力推，書仍不動。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, GY = 462, TY = 306, BW = 170, BH = 44, F = 96, ink = '#0b1a15';

  function desk(c, x) {
    c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x, GY + 2, 130, 7, 0, 0, 7); c.fill();
    [[-104, 14], [90, 14]].forEach(q => { const g = c.createLinearGradient(x + q[0], 0, x + q[0] + q[1], 0); g.addColorStop(0, '#a9763f'); g.addColorStop(1, '#6f4a25'); c.fillStyle = g; c.fillRect(x + q[0], TY + 14, q[1], GY - TY - 14); });
    c.fillStyle = '#7d5429'; c.fillRect(x - 100, TY + 16, 200, 20);
    const g = c.createLinearGradient(0, TY, 0, TY + 18); g.addColorStop(0, '#d9a566'); g.addColorStop(1, '#a9763f'); c.fillStyle = g; W5.rr(c, x - 124, TY, 248, 18, 4); c.fill();
  }
  function book(c, x) {
    const y = TY - BH, l = x - BW / 2;
    c.fillStyle = '#f2ead6'; c.fillRect(l + 8, y + 5, BW - 12, BH - 10);
    c.strokeStyle = '#c9bd9f'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(l + 10, y + 5 + i * 5.7); c.lineTo(l + BW - 5, y + 5 + i * 5.7); } c.stroke();
    c.fillStyle = '#2f7d6b'; c.strokeStyle = ink; c.lineWidth = 1.5;
    [[y, 7], [y + BH - 7, 7]].forEach(q => { W5.rr(c, l, q[0], BW, q[1], 3); c.fill(); c.stroke(); });
    W5.rr(c, l - 2, y, 13, BH, 5); c.fill(); c.stroke();
  }
  function wallClock(c, x, y, r, h) {                /* h＝經過的小時數，從 8 點開始 */
    c.fillStyle = COL.white; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#8aa39a'; c.stroke();
    c.strokeStyle = '#17332a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.moveTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)); c.lineTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6)); } c.stroke();
    const hand = (a, l, w, col) => { a -= Math.PI / 2; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); };
    hand((8 + h) * Math.PI / 6, r * 0.5, 7, '#17332a'); hand(h * Math.PI * 2, r * 0.74, 4, COL.coral);
  }
  function forces(c, x, a, grow) {
    const f = F * grow;
    N1.force(c, x, TY - BH / 2, 0, f, N1.GRAV, L('重力', 'Gravity'), { a, lx: 20, ly: f - 8, align: 'left' });
    N1.force(c, x, TY - BH, 0, -f, N1.NORM, L('桌面支撐力', 'Support force'), { a, lx: 20, ly: -f + 12, align: 'left' });
  }

  W5.register('n1rest', {
    canvas: 'cvs-n1rest', steps: [6, 6.5, 7.5, 7],
    draw(c, s) {
      N1.board(c); const n = s.n, bx = n === 3 ? 260 : 480;
      N1.floor(c, 0, 960, GY, { h: 10 });
      desk(c, bx); book(c, bx);
      if (n === 1) {
        const h = N1.run(s, 1, 0.5, 5, 0.6) ;
        wallClock(c, 480, 156, 62, h * 1.0);
        N1.T(c, 1, L('時間一直過去', 'Time goes on'), 570, 156, COL.white, 24, 'left');
        N1.dash(c, bx - BW / 2, TY - BH - 26, bx - BW / 2, TY + 2, COL.teal); N1.dash(c, bx + BW / 2, TY - BH - 26, bx + BW / 2, TY + 2, COL.teal);
        N1.T(c, N1.fin(s, 1, 2.5), L('書還在原位', 'Still in place'), bx + BW / 2 + 54, TY - 24, COL.teal, 24, 'left');
      }
      if (n === 2) {
        const a = N1.fin(s, 2, 0.6, 0.8), b = N1.fin(s, 2, 2.4, 0.8), up = F * b, dn = F * a;
        N1.force(c, bx, TY - BH / 2, 0, dn, N1.GRAV, L('重力', 'Gravity'), { a, lx: 20, ly: F - 26, align: 'left' });
        N1.force(c, bx, TY - BH, 0, -up, N1.NORM, L('桌面支撐力', 'Support force'), { a: b, lx: 20, ly: -F + 14, align: 'left' });
        const e = N1.fin(s, 2, 4.2);
        N1.T(c, a, L('地球拉著它', 'Earth pulls it'), bx - 150, TY + 62, N1.GRAV, 22, 'right'); N1.T(c, b, L('桌子撐著它', 'The desk holds it up'), bx - 110, TY - BH - 60, N1.NORM, 22, 'right');
        N1.withA(c, e, () => { [[TY - BH, -1], [TY - BH / 2, 1]].forEach(q => { c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 34, q[0]); c.lineTo(bx - 34, q[0] + q[1] * F); c.moveTo(bx - 41, q[0]); c.lineTo(bx - 27, q[0]); c.moveTo(bx - 41, q[0] + q[1] * F); c.lineTo(bx - 27, q[0] + q[1] * F); c.stroke(); }); });
      }
      if (n === 3) {
        forces(c, bx, 1, 1);
        /* 右邊：把兩支箭頭平移成首尾相接 */
        const K = 1.6, p1 = N1.fin(s, 3, 0.8, 1.2), p2 = N1.fin(s, 3, 2.6, 1.2), X = 690, Y = 372, len = F * (1 + (K - 1) * p1), len2 = F * (1 + (K - 1) * p2), le = W5.lerp;
        N1.panel(c, 500, 82, 436, 372, { a: N1.fin(s, 3, 0.2) });
        N1.T(c, N1.fin(s, 3, 0.3), L('把兩個力首尾相接', 'Place the forces head to tail'), 718, 112, COL.white, 24);
        N1.vec(c, le(bx, X, p1), le(TY - BH, Y, p1), 0, -len, N1.NORM, { lw: 8, a: s.u > 0.8 ? 1 : 0 });
        N1.vec(c, le(bx, X + 26, p2), le(TY - BH / 2, Y - F * K, p2), 0, len2, N1.GRAV, { lw: 8, a: s.u > 2.6 ? 1 : 0 });
        N1.T(c, N1.fin(s, 3, 1.8), L('向上', 'Up'), X - 24, Y - F * K / 2, N1.NORM, 24, 'right'); N1.T(c, N1.fin(s, 3, 3.6), L('向下', 'Down'), X + 50, Y - F * K / 2, N1.GRAV, 24, 'left');
        const e = N1.fin(s, 3, 4.4); N1.dash(c, X - 60, Y, X + 90, Y, COL.white, { a: e }); N1.dot(c, X, Y, COL.white, { a: e, r: 6 });
        N1.T(c, e, L('終點回到起點', 'The end meets the start'), 718, Y + 26, COL.white, 22);
        N1.T(c, N1.fin(s, 3, 5.0), L('合力 ＝ 0', 'Net force = 0'), 718, Y + 62, COL.yellow, 30);
      }
      if (n === 4) {
        const H = 270, hand = BW / 2 + 1, e = N1.fin(s, 4, 1.0, 0.8), off = (1 - W5.ease(s.u / 0.9)) * 60;
        N1.pusher(c, bx - hand - off - N1.reach(H), GY, H, { walk: -off, gait: off > 0 ? 1 : 0 }); N1.pusher(c, bx + hand + off + N1.reach(H), GY, H, { walk: -off, flip: true });
        N1.vec(c, bx - hand + 2, TY - BH / 2, 74 * e, 0, N1.PUSH, { lw: 8, a: e }); N1.vec(c, bx + hand - 2, TY - BH / 2, -74 * e, 0, N1.PUSH, { lw: 8, a: e });
        N1.T(c, e, L('推力', 'Push'), bx - 46, TY - BH - 24, N1.PUSH, 24); N1.T(c, e, L('推力', 'Push'), bx + 46, TY - BH - 24, N1.PUSH, 24);
        N1.T(c, N1.fin(s, 4, 2.4), L('一樣大、方向相反', 'Equal and opposite'), bx, 176, COL.white, 24);
        N1.T(c, N1.fin(s, 4, 3.6), L('合力 ＝ 0，書不動', 'Net force = 0: no motion'), bx, 130, COL.yellow, 28);
      }
      N1.title(c, 1, [L('沒去碰它，書一直靜止', 'Left alone, the book stays at rest'), L('書其實受到兩個力', 'Two forces act on the book'), L('兩個力抵消，合力為零', 'The two forces cancel'), L('兩邊用一樣大的力推呢？', 'What if two equal pushes act?')][n - 1]);
      N1.caption(c, N1.fin(s, n, [3.6, 4.6, 5.8, 4.8][n - 1]), [L('今天放著，明天還在原地', 'Leave it today, find it there tomorrow'), L('重力和支撐力一樣大、方向相反', 'Gravity and support are equal and opposite'), L('合力為零，靜止的書繼續靜止', 'Zero net force: the resting book stays at rest'), L('靜者恆靜：合力為零，就維持靜止', 'At rest stays at rest while net force is zero')][n - 1], null, 508);
    }
  });
})();
