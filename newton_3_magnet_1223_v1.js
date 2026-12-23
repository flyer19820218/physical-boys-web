/* newton_3 ｜ n3magnet 不接觸也成對（4 步）：1 兩台磁鐵車靠近　2 同時互推　3 放手後一起彈開　4 蘋果吸引地球
   兩車完全相同，N 極對 N 極；斥力箭頭兩支同長，間距越大越短（示意，不標數值；兩支永遠一起變）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, fin, seg, ease } = N3;
  const TY = 380, CW = 180, G0 = 64, F0 = 150;

  /* 磁鐵車：x＝靠近對方那一面的 x；dir＝身體往哪邊延伸（−1 左車、＋1 右車） */
  function mcart(c, x, dir, dist, col) {
    c.save(); c.translate(x, TY); c.scale(dir, 1); N3.shadow(c, CW / 2 + 6, 2, CW * 0.52);
    const g = c.createLinearGradient(0, -52, 0, -18); g.addColorStop(0, W5.mix(col, '#ffffff', 0.35)); g.addColorStop(1, W5.mix(col, '#12241e', 0.4));
    c.fillStyle = g; W5.rr(c, 16, -50, CW - 16, 30, 7); c.fill(); c.strokeStyle = 'rgba(16,30,26,0.8)'; c.lineWidth = 2; c.stroke();
    /* 磁棒：N 紅朝對方、S 藍 */
    c.fillStyle = '#5a6a72'; [44, 140].forEach(q => { W5.rr(c, q, -60, 14, 12, 2); c.fill(); });
    [[0, 82, '#d8433a', '#8f1f1b'], [82, 164, '#3f78c9', '#1f427a']].forEach(q => { const h = c.createLinearGradient(0, -106, 0, -58); h.addColorStop(0, W5.mix(q[2], '#ffffff', 0.35)); h.addColorStop(0.4, q[2]); h.addColorStop(1, q[3]); c.fillStyle = h; c.fillRect(q[0], -106, q[1] - q[0], 48); });
    c.strokeStyle = 'rgba(16,30,26,0.8)'; c.strokeRect(0, -106, 164, 48);
    [48, 148].forEach(q => { c.save(); c.translate(q, -16); c.scale(dir, 1); c.rotate(dist / 16); c.fillStyle = '#2a353c'; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.fillStyle = '#d5dee4'; c.beginPath(); c.arc(0, 0, 9.5, 0, 7); c.fill(); c.strokeStyle = '#51606c'; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); c.restore(); });
    c.restore();
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = W5.font(30); c.fillStyle = '#fff6ea'; c.fillText('N', x + dir * 41, TY - 81); c.fillText('S', x + dir * 123, TY - 81); c.restore();
  }
  function bench(c) {
    N3.room(c, 440); const g = c.createLinearGradient(0, TY, 0, TY + 70); g.addColorStop(0, '#d5a468'); g.addColorStop(1, '#8c5c2c');
    c.fillStyle = g; c.fillRect(0, TY - 8, 960, 74); c.fillStyle = 'rgba(255,245,220,0.6)'; c.fillRect(0, TY - 8, 960, 3); c.fillStyle = '#5d3a18'; c.fillRect(0, TY + 58, 960, 10);
  }
  /* 按住車子的手（姿勢庫：手掌推） */
  function hands(c, xl, xr, a) {
    N3.A(c, a, () => { N3.hand(c, 'push', xl - CW + 6, TY - 40, 8.4); N3.hand(c, 'push', xr + CW - 6, TY - 40, 8.4, { flip: true }); });
  }
  /* 磁力線（兩極中間互相推擠） */
  function field(c, xl, xr, a) {
    const m = (xl + xr) / 2, y = TY - 82, k = Math.min(1, G0 / (xr - xl)); if (xr - xl > 300) return;
    N3.A(c, a * k, () => [-1, 1].forEach(d => [16, 34, 56].forEach(h => [-1, 1].forEach(v => { const x0 = d < 0 ? xl : xr; c.beginPath(); c.moveTo(x0, y + v * h * 0.28); c.quadraticCurveTo(m + d * 5, y + v * h * 0.4, m + d * (6 + h * 0.1), y + v * (h + 34)); c.strokeStyle = 'rgba(246,243,234,0.65)'; c.lineWidth = 2.2; c.stroke(); }))));
  }
  const pair = (c, xl, xr, len, a) => { N3.force(c, xl - 20, TY - 107, -len, 0, C.me, { a }); N3.force(c, xr + 20, TY - 107, len, 0, C.it, { a }); };
  const who = (c, a, xl, xr) => {
    P(c, a, L('受力者：左車', 'Acts on: left cart'), xl - 95, TY - 196, C.me, 24); P(c, a, L('受力者：右車', 'Acts on: right cart'), xr + 95, TY - 196, C.it, 24);
    T(c, a, L('右車推左車', 'right pushes left'), xl - 95, TY - 154, C.me, 24); T(c, a, L('左車推右車', 'left pushes right'), xr + 95, TY - 154, C.it, 24);
  };

  function step1(c, s) {
    const u = s.u, q = ease(u / 3.4), g = 380 - (380 - G0) * q, xl = 480 - g / 2, xr = 480 + g / 2; bench(c);
    field(c, xl, xr, 1); mcart(c, xl, -1, g / 2 - 32, '#5fb0c9'); mcart(c, xr, 1, (g / 2 - 190), '#e0b04a'); hands(c, xl, xr, 1);
    N3.title(c, 1, L('兩台一樣的磁鐵車，N 極對 N 極', 'Two identical magnet carts, N facing N'));
    P(c, fin(u, 3.2), L('中間有空隙，沒有碰到', 'A gap: they never touch'), 480, 172, C.white, 24);
    N3.cap(c, fin(u, 4), L('沒碰到，也會有力嗎？', 'No contact: is there still a force?'));
  }
  function step2(c, s) {
    const u = s.u, a = fin(u, 0.6, 0.5), xl = 480 - G0 / 2, xr = 480 + G0 / 2; bench(c); field(c, xl, xr, 1);
    mcart(c, xl, -1, 158, '#5fb0c9'); mcart(c, xr, 1, -158, '#e0b04a'); hands(c, xl, xr, 1); pair(c, xl, xr, F0 * a, a); who(c, fin(u, 1.4), xl, xr);
    N3.title(c, 1, L('手先按住車子，看兩車之間的力', 'Hands hold the carts: look at the forces'));
    N3.cap(c, fin(u, 2.8), L('沒接觸也成對：一樣大、方向相反', 'No contact, still a pair: equal and opposite'));
  }
  /* 放手後：a 正比 1/g²；用解析的平滑曲線近似（純函式）：距離 d(t) 起步加速、之後等速 */
  const dd = t => (t <= 0 ? 0 : 30 * (Math.sqrt(t * t + 0.36) - 0.6));
  function step3(c, s) {
    const u = s.u, d = Math.min(dd(u - 0.8), 225), xl = 480 - G0 / 2 - d, xr = 480 + G0 / 2 + d, g = xr - xl, k = Math.pow(G0 / g, 0.75); bench(c); field(c, xl, xr, 1);
    mcart(c, xl, -1, 158 - d, '#5fb0c9'); mcart(c, xr, 1, -158 + d, '#e0b04a');
    hands(c, 480 - G0 / 2 - 70 * seg(u, 0.4, 0.8), 480 + G0 / 2 + 70 * seg(u, 0.4, 0.8), 1 - seg(u, 0.4, 0.9));
    pair(c, xl, xr, F0 * k, 1);
    const b = fin(u, 1.6, 0.5); N3.motion(c, xl - 60, 178, -80, C.v, b); N3.motion(c, xr + 60, 178, 80, C.v, b); T(c, b, L('往左', 'left'), xl - 100, 146, C.v, 24); T(c, b, L('往右', 'right'), xr + 100, 146, C.v, 24);
    P(c, fin(u, 2.4), L('離得越遠，兩個力一起變小', 'Farther apart: both forces shrink together'), 480, 92, C.white, 24);
    N3.title(c, 1, L('一起放手！', 'Let go together!'));
    N3.cap(c, fin(u, 3.2), L('兩台車同時彈開，每一刻受力都一樣大', 'Both spring apart; forces match at every moment'));
  }
  function step4(c, s) {
    const u = s.u, R = 178, ex = 330, ey = 292, ar = 32, t = Math.max(0, u - 3.6), ax = 742, FL = 92;
    const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#0f2438'); g.addColorStop(1, '#17394a'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(246,243,234,' + (0.25 + 0.5 * N3.hash(i)) + ')'; c.beginPath(); c.arc(960 * N3.hash(i + 100), 540 * N3.hash(i + 200), 0.8 + 1.4 * N3.hash(i + 300), 0, 7); c.fill(); }
    N3.earth(c, ex, ey, R, 0.2);
    const x = Math.max(ex + R + ar - 4, ax - 0.5 * 90 * t * t);
    N3.apple(c, x, ey, ar);
    const a = fin(u, 0.8, 0.5);
    N3.force(c, x, ey, -FL, 0, C.me, { a }); N3.force(c, ex, ey, FL, 0, C.it, { a });
    P(c, a, L('地球拉蘋果', 'Earth pulls apple'), 800, ey - 112, C.me, 24); P(c, a, L('受力者：蘋果', 'Acts on: apple'), 800, ey - 64, C.me, 24);
    P(c, a, L('蘋果拉地球', 'Apple pulls Earth'), ex, ey - 98, C.it, 24); P(c, a, L('受力者：地球', 'Acts on: Earth'), ex, ey - 50, C.it, 24);
    P(c, fin(u, 2.2), L('質量小，馬上掉下去', 'Small mass: falls at once'), 800, ey + 84, C.white, 22);
    P(c, fin(u, 2.2), L('質量超大，幾乎不動', 'Huge mass: hardly moves'), ex, ey + 74, C.white, 22);
    N3.title(c, 1, L('蘋果也在拉地球！（大小不按比例）', 'The apple pulls Earth too! (not to scale)'));
    N3.cap(c, fin(u, 5.6), L('兩個力一樣大，只是地球太重，看不出它動', 'Equal forces; Earth is just too massive to budge'));
  }
  W5.register('n3magnet', { canvas: 'cvs-n3magnet', steps: [6, 6.5, 7, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
