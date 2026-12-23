/* newton_3 ｜ n3sail 湖面帆船（4 步）：1 風扇在船上吹自己的帆　2 兩個力都在船上，抵消　3 風扇搬到岸上　4 收帆、風往後吹
   船頭朝右。理想化：空氣打到帆就停下、往上下散開（不反彈）。力箭頭同一比例尺，F＝130 px；水的阻力不畫。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease, lerp } = N3;
  const WY = 392, F = 130, TAU = Math.PI * 2;

  function lake(c, u, sh) {
    N3.outdoor(c, WY - 52, { water: true, shift: -(sh || 0) * 0.5 });
    const g = c.createLinearGradient(0, WY - 52, 0, 540); g.addColorStop(0, '#4f9fae'); g.addColorStop(0.35, '#2a7288'); g.addColorStop(1, '#123f55'); c.fillStyle = g; c.fillRect(0, WY - 52, 960, 540);
    c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const y = WY - 44 + 190 * N3.hash(i), k = (y - WY + 60) / 190, x = ((960 * N3.hash(i + 60) - (sh || 0) * 0 + 9 * Math.sin(u * 0.9 + i)) % 1000 + 1000) % 1000 - 20, w = 14 + 40 * k; c.strokeStyle = 'rgba(214,240,244,' + (0.14 + 0.18 * N3.hash(i + 20)) + ')'; c.lineWidth = 2 + 1.6 * k; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 4, x + w, y); c.stroke(); }
  }
  /* 風扇：軸心 (x,y)；dir＝風吹的方向；base＝底座落地 y */
  function fan(c, x, y, dir, base, spin, r) {
    r = r || 42; c.fillStyle = '#46555e'; W5.rr(c, x - dir * 14 - 6, y, 12, base - y, 4); c.fill(); c.fillStyle = '#2f3b43'; W5.rr(c, x - dir * 14 - 28, base - 9, 56, 10, 4); c.fill();
    const g = c.createLinearGradient(x - dir * 40, 0, x, 0); g.addColorStop(0, '#8494a0'); g.addColorStop(1, '#55656f'); c.fillStyle = g; W5.rr(c, Math.min(x, x - dir * 38), y - 15, 38, 30, 9); c.fill();
    c.save(); c.translate(x + dir * 5, y); c.fillStyle = 'rgba(210,228,234,0.20)'; c.beginPath(); c.ellipse(0, 0, 13, r, 0, 0, TAU); c.fill();
    for (let i = 0; i < 3; i++) { const a = spin + i * TAU / 3, sy = Math.sin(a) * r * 0.86, cx = Math.cos(a) * 11; c.strokeStyle = i ? '#ffcf5c' : '#ffb02e'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(cx, sy); c.stroke(); }
    c.fillStyle = '#e8432f'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill();
    c.strokeStyle = '#d5dee4'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 13, r, 0, 0, TAU); c.stroke(); c.lineWidth = 1.4; [0.33, 0.66].forEach(k => { c.beginPath(); c.ellipse(0, 0, 13 * k, r * k, 0, 0, TAU); c.stroke(); }); c.restore();
  }
  /* 船：x＝船身中心；sail 0 收帆～1 張滿；puff 帆鼓起；回傳桅杆 x 與帆面 */
  const MAST = 64;
  function boat(c, x, u, o) {
    o = o || {}; const y = WY + 3 * Math.sin(u * 1.6), mx = x + MAST, sail = o.sail == null ? 1 : o.sail, pf = 44 * (o.puff || 0);
    /* 倒影 */ c.fillStyle = 'rgba(10,36,48,0.35)'; c.beginPath(); c.ellipse(x, WY + 26, 210, 15, 0, 0, TAU); c.fill();
    c.fillStyle = '#7a4d24'; c.fillRect(mx - 5, y - 262, 10, 234); c.fillStyle = 'rgba(255,230,190,0.35)'; c.fillRect(mx - 3, y - 262, 3, 234);
    c.fillStyle = '#e8432f'; c.beginPath(); c.moveTo(mx, y - 276); c.lineTo(mx + 34, y - 267); c.lineTo(mx, y - 258); c.closePath(); c.fill();
    if (sail > 0.05) { const t = y - 246, b = lerp(t + 22, y - 62, sail), g = c.createLinearGradient(mx, 0, mx + 60, 0); g.addColorStop(0, '#fff8e8'); g.addColorStop(1, '#dccfae');
      c.fillStyle = g; c.beginPath(); c.moveTo(mx + 5, t); c.bezierCurveTo(mx + 12 + pf * 1.35, t + (b - t) * 0.25, mx + 12 + pf * 1.35, t + (b - t) * 0.75, mx + 5, b); c.lineTo(mx - 2, b); c.bezierCurveTo(mx + 3 + pf, t + (b - t) * 0.75, mx + 3 + pf, t + (b - t) * 0.25, mx - 2, t); c.closePath(); c.fill(); c.strokeStyle = '#8b7a50'; c.lineWidth = 2.4; c.stroke();
      N3.line(c, [[mx - 16, t], [mx + 22, t]], '#7a4d24', 7); if (sail > 0.5) N3.line(c, [[mx - 16, b], [mx + 22, b]], '#7a4d24', 7); }
    else { c.fillStyle = '#efe4c6'; W5.rr(c, mx - 12, y - 246, 24, 168, 11); c.fill(); c.strokeStyle = '#8b7a50'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 5; i++) N3.line(c, [[mx - 12, y - 226 + i * 32], [mx + 12, y - 220 + i * 32]], '#a8733a', 3.5); }
    /* 船身 */
    const h = c.createLinearGradient(0, y - 30, 0, y + 30); h.addColorStop(0, '#d8934f'); h.addColorStop(1, '#7c4617'); c.fillStyle = h; c.beginPath(); c.moveTo(x - 178, y - 28); c.lineTo(x + 206, y - 34); c.quadraticCurveTo(x + 176, y + 24, x + 128, y + 26); c.lineTo(x - 140, y + 26); c.quadraticCurveTo(x - 170, y + 16, x - 178, y - 28); c.closePath(); c.fill(); c.strokeStyle = '#4a2a0c'; c.lineWidth = 3; c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 172, y - 8); c.quadraticCurveTo(x, y - 4, x + 190, y - 12); c.stroke(); N3.line(c, [[x - 180, y - 29], [x + 206, y - 35]], '#f2d6a2', 6);
    if (o.fan) fan(c, x - 96, y - 150, o.fan, y - 28, u * 26 * o.fan);
    /* 水線 */
    c.strokeStyle = 'rgba(226,246,248,0.75)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 26; i++) { const px = x - 176 + i * 14; i ? c.lineTo(px, WY + 22 + 2.4 * Math.sin(px * 0.09 + u * 3)) : c.moveTo(px, WY + 22 + 2.4 * Math.sin(px * 0.09 + u * 3)); } c.stroke();
    if (o.v > 0.02) { c.strokeStyle = 'rgba(240,250,250,' + 0.8 * Math.min(1, o.v) + ')'; c.lineWidth = 3.5; for (let i = 0; i < 4; i++) { const w = ((u * 1.3 + i / 4) % 1), px = x - 180 - w * 120; c.beginPath(); c.ellipse(px, WY + 24 + w * 5, 10 + 26 * w, 3 + 3 * w, 0, 0, TAU); c.globalAlpha = 1 - w; c.stroke(); c.globalAlpha = 1; } c.beginPath(); c.moveTo(x + 176, WY + 18); c.quadraticCurveTo(x + 206, WY + 4, x + 226, WY + 22); c.stroke(); }
    return { mx, y, sx: mx + pf, sy: y - 154, fx: x - 96, fy: y - 150 };
  }
  /* 風：從 x0 吹到 x1（帆面）就停，往上下散開；hit＝false 直接吹遠、變淡 */
  function wind(c, u, x0, x1, y, hit, a) {
    const D = Math.abs(x1 - x0), dir = Math.sign(x1 - x0), sp = 190, SPR = 104, tot = D + (hit ? SPR : 0);
    A(c, a == null ? 1 : a, () => { c.lineCap = 'round'; for (let i = 0; i < (hit ? 42 : 26); i++) {
      const lane = (i % 6) - 2.5, s = ((u * sp + N3.hash(i) * tot) % tot), ly = y + lane * 12, pos = d => { if (!hit || d <= D - 8) return [x0 + dir * d, ly + lane * d * (hit ? 0.02 : 0.05)]; const e = d - (D - 8), v = lane < 0 ? -1 : 1; return [x0 + dir * (D - 8 - e * 0.32), ly + lane * D * 0.02 + v * e]; };
      const f = hit ? (s > D ? 1 - (s - D) / SPR : 1) : 1 - s / tot, p = [0, 9, 18, 27].map(q => pos(Math.max(0, s - q))); c.strokeStyle = 'rgba(235,250,255,' + 0.85 * Math.max(0, f) * Math.min(1, s / 20) + ')'; c.lineWidth = 3.4; c.beginPath(); p.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke();
    } });
  }
  const BX = 420;
  function buoy(c, x, u) { const y = WY + 44 + 2 * Math.sin(u * 2); c.fillStyle = '#e8432f'; W5.rr(c, x - 10, y - 26, 20, 28, 6); c.fill(); c.fillStyle = '#f6f3ea'; c.fillRect(x - 10, y - 16, 20, 7); c.strokeStyle = 'rgba(230,246,250,0.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 2, 20, 4, 0, 0, TAU); c.stroke(); }

  function step1(c, s) {
    const u = s.u, on = fin(u, 1, 0.5); lake(c, u); const b = boat(c, BX, u, { fan: 1, puff: on * 0.8 }); wind(c, u, b.fx + 16, b.sx + 2, b.sy, true, on); buoy(c, BX + 250, u);
    T(c, fin(u, 0.4), L('風扇', 'fan'), b.fx, 164, C.white, 24); T(c, fin(u, 0.4), L('帆', 'sail'), b.mx + 86, 176, C.white, 24);
    P(c, fin(u, 2.6), L('船頭 →', 'bow →'), 740, 356, C.white, 22);
    N3.title(c, 1, L('把風扇裝在船上，吹自己的帆', 'Put a fan on the boat and blow on its own sail'));
    N3.cap(c, fin(u, 3.4), L('船會往前走嗎？', 'Will the boat move forward?'));
  }
  function step2(c, s) {
    const u = s.u, a = fin(u, 0.8), f = fin(u, 2); lake(c, u); const b = boat(c, BX, u, { fan: 1, puff: 0.8 }); wind(c, u, b.fx + 16, b.sx + 2, b.sy, true, 0.8); buoy(c, BX + 250, u);
    N3.force(c, b.sx + 8, b.sy, F, 0, C.it, { a }); N3.force(c, b.fx - 20, b.fy, -F, 0, C.me, { a: f });
    P(c, a, L('風推帆：向前', 'Wind on sail: forward'), 690, b.sy - 44 | 0, C.it, 24); P(c, f, L('空氣推風扇：向後', 'Air on fan: backward'), 172, b.sy - 78 | 0, C.me, 24);
    P(c, fin(u, 3.2), L('兩個力都作用在同一艘船上', 'Both forces act on the same boat'), 480, 92, C.white, 24);
    N3.title(c, 1, L('船身受到兩個力，一前一後', 'The boat feels two forces: one forward, one back'));
    N3.cap(c, fin(u, 4.6), L('在同一艘船上互相抵消，合力是 0，船不動', 'On one boat they cancel: net force 0, no motion'));
  }
  function step3(c, s) {
    const u = s.u, on = fin(u, 1.4, 0.5), t = Math.max(0, u - 1.8), d = Math.min(150, 0.5 * 13 * t * t), v = Math.min(1, t / 2); lake(c, u);
    /* 岸 */
    const x = 470 + d; c.fillStyle = '#6d8a4c'; c.beginPath(); c.moveTo(0, WY - 26); c.lineTo(214, WY - 26); c.quadraticCurveTo(262, WY - 10, 270, WY + 40); c.lineTo(286, 540); c.lineTo(0, 540); c.closePath(); c.fill(); c.fillStyle = '#8c6b42'; c.beginPath(); c.moveTo(214, WY - 26); c.quadraticCurveTo(262, WY - 10, 270, WY + 40); c.lineTo(286, 540); c.lineTo(250, 540); c.quadraticCurveTo(246, WY + 20, 196, WY - 26); c.closePath(); c.fill();
    const b = boat(c, x, u, { puff: on * 0.8, v }); fan(c, 170, b.sy, 1, WY - 22, u * 26, 52); wind(c, u, 188, b.sx + 2, b.sy, true, on); buoy(c, 720, u);
    N3.force(c, b.sx + 8, b.sy, F, 0, C.it, { a: on }); P(c, on, L('風推帆：外力', 'External push'), b.mx + 58, 166, C.it, 24, 'left');
    P(c, 1, L('風扇在岸上', 'Fan on the shore'), 150, 154, C.white, 24);
    P(c, fin(u, 2.6), L('反作用力在風扇和地面上，不在船上', 'The reaction is on the fan and shore, not the boat'), 480, 92, C.me, 24);
    N3.title(c, 1, L('把風扇搬到岸上，再吹一次', 'Move the fan ashore and blow again'));
    N3.cap(c, fin(u, 4.4), L('推力來自船的外面，船就往前走', 'The push comes from outside, so the boat moves'));
  }
  function step4(c, s) {
    const u = s.u, on = fin(u, 1.6, 0.5), t = Math.max(0, u - 2), d = Math.min(180, 0.5 * 15 * t * t), v = Math.min(1, t / 2), x = 440 + d; lake(c, u);
    const b = boat(c, x, u, { sail: 0, fan: -1, v }); wind(c, u, b.fx - 18, b.fx - 330, b.fy, false, on); buoy(c, 700, u);
    N3.force(c, b.fx + 26, b.fy, F, 0, C.me, { a: on }); N3.force(c, b.fx - 34, b.fy, -F, 0, C.it, { a: on });
    P(c, on, L('風扇把空氣往後推', 'Fan pushes air backward'), Math.max(190, b.fx - 190), b.fy - 80 | 0, C.it, 24); P(c, fin(u, 2.6), L('空氣把風扇（船）往前推', 'Air pushes fan (boat) forward'), 480 + d * 0.5, 92, C.me, 24);
    T(c, fin(u, 0.6), L('帆收起來', 'sail furled'), b.mx + 86, 230, C.white, 24);
    N3.title(c, 1, L('收帆，風扇轉過來往後吹', 'Furl the sail and blow backward'));
    N3.cap(c, fin(u, 4.6), L('空氣離開船不回來，船就被推著往前', 'The air leaves for good, so the boat is pushed ahead'), C.me);
  }
  W5.register('n3sail', { canvas: 'cvs-n3sail', steps: [6.5, 8, 8, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
