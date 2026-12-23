/* newton_4 ｜ n4top 水桶過頭頂（4 步，側面看）：1 甩一圈　2 停在頂端　3 圓心在下方　4 重力向下
   甩動用能量守恆（下面快、上面慢，慢動作播放），最高點 v²＝1.6 g r，比臨界快，所以水一直貼著桶底。逆時鐘：最高點的速度朝左。
   第 2～4 步鏡頭放大到圓的上半部。第 3 步「想直走」與圓弧的落差是真的幾何。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, lerp, pos, tan, TAU } = N4;
  const GY = 478, STAND = 74, MH = 262, R = 168, MX = 452, SW = N4.swing(1.6), RATE = 2.0;   /* RATE：每秒走幾個 √(r/g)（慢動作） */
  const rig = (c, th, o) => N4.rig(c, MX, th, o);
  function step1(c, s) {
    const u = s.u, te = s.d - 1; rig(c, SW.th(SW.ttop + SW.T - RATE * Math.max(0, te - u)), {});
    P(c, fin(u, 0.6), L('慢動作', 'slow motion'), 120, 110, C.white, 22); P(c, fin(u, 2.4), L('桶子裡裝了半桶水', 'half a bucket of water'), 846, 440, C.white, 22);
    N4.title(c, 1, L('瑪爾斯站在木箱上，把水桶甩過頭頂', 'On a box, March swings a bucket overhead'));
    N4.cap(c, fin(u, 4), L('桶口朝下的那一瞬間，水居然沒有掉出來', 'Even upside down, the water stays in the bucket'));
  }
  /* 放大鏡頭：把圓心搬到 (cx,cy)、放大 z 倍 */
  const Z = 1.75, FX = 470, FY = 440, BX = FX, BY = FY - R * Z;
  function close(c, q, dim) {
    const m = { hx: MX + 150 * MH / 536, hy: GY - STAND - 6 - 272 * MH / 536 }, z = lerp(1, Z, q), fx = lerp(m.hx, FX, q), fy = lerp(m.hy, FY, q);
    c.save(); c.translate(fx, fy); c.scale(z, z); c.translate(-m.hx, -m.hy); rig(c, Math.PI / 2, { dim }); c.restore();
  }
  const VT = 118, MG = 104;
  const vel = (c, a) => { N4.vel(c, BX, BY, -VT, 0, C.v, { a, w: 9 }); };
  function step2(c, s) {
    const u = s.u, q = ease(u / 1.4); close(c, q, q > 0.5); const a = fin(u, 1.5);
    vel(c, a); T(c, a, L('速度', 'velocity'), BX - 104, BY - 32, C.v, 24);
    P(c, fin(u, 2.2), L('水貼在桶底', 'water at the bottom'), 636, 116, '#9adcff', 24, 'left'); A(c, fin(u, 2.2), () => N4.line(c, [[640, 124], [BX + 34, BY + 2]], '#9adcff', 3));
    P(c, fin(u, 3), L('桶口朝下', 'mouth faces down'), 636, 206, C.white, 24, 'left'); A(c, fin(u, 3), () => N4.line(c, [[650, 206], [BX + 52, BY + 50]], C.white, 3));
    N4.title(c, 1, L('把時間停在最高點', 'Freeze it at the very top')); N4.cap(c, fin(u, 4.2), L('重力一直在拉水，水為什麼沒有掉下來？', 'Gravity pulls the water, so why does it not fall?'));
  }
  function arcs(c, a) {
    const r = R * Z; A(c, a, () => { N4.line(c, [[BX, BY], [BX - 330, BY]], C.v, 3, [10, 9]); c.save(); c.strokeStyle = C.net; c.lineWidth = 5; c.beginPath(); c.arc(FX, FY, r, -Math.PI / 2, -Math.PI / 2 - 1.12, true); c.stroke(); c.restore(); });
  }
  function step3(c, s) {
    const u = s.u; close(c, 1, true); vel(c, 1); const a = fin(u, 0.8), b = fin(u, 2.4), r = R * Z;
    A(c, a, () => { W5.glow(c, FX, FY, 44, '#5fe08a', 0.7); N4.line(c, [[BX, BY + 66], [FX, FY - 14]], C.white, 3, [8, 7]); N4.dot(c, FX, FY, C.net, 8); }); P(c, a, L('圓心在正下方', 'centre: right below'), 510, FY - 4, C.net, 24, 'left');
    arcs(c, b); P(c, b, L('水想直直往左走', 'it wants to go straight'), 26, 106, C.v, 22, 'left'); 
    A(c, fin(u, 3.4), () => { [0.42, 0.72, 0.98].forEach(q => { const x = FX - r * Math.sin(q), y = FY - r * Math.cos(q); N4.vel(c, x, BY + 4, 0, y - BY - 4, C.white, { w: 5 }); }); });
    P(c, fin(u, 3.4), L('要轉彎，就得往下拉', 'to turn, pull it down'), 540, 262, C.white, 22, 'left');
    N4.title(c, 1, L('要沿著圓走，水就要一直轉彎', 'To follow the circle, the water must keep turning'));
    N4.cap(c, fin(u, 4.8), L('在最高點，需要一個指向下方圓心的力', 'At the top it needs a force down toward the centre'));
  }
  function step4(c, s) {
    const u = s.u; close(c, 1, true); arcs(c, 0.6); vel(c, 1); const a = fin(u, 0.6), b = fin(u, 2.8);
    A(c, 1, () => N4.dot(c, FX, FY, C.net, 8)); P(c, 1, L('圓心', 'centre'), 510, FY - 4, C.net, 24, 'left');
    N4.force(c, BX, BY, 0, MG, C.w, { a }); P(c, a, L('水受到的重力', 'gravity on the water'), 560, BY + 92, C.w, 24, 'left');
    P(c, fin(u, 1.6), L('也朝向圓心！', 'also to the centre!'), 560, BY + 144, C.w, 24, 'left');
    A(c, b, () => { c.save(); c.globalAlpha *= 0.55; N4.force(c, 852, 206, 0, -74, C.bad); c.restore(); N4.cross(c, 852, 168, 17); }); P(c, b, L('沒有往外的「離心力」', 'no outward force'), 800, 92, C.bad, 22);
    N4.title(c, 1, L('重力剛好也是往下，和圓心同方向', 'Gravity also points down, the same way as the centre'));
    N4.cap(c, fin(u, 4.4), L('重力正忙著讓水轉彎，水就沒有掉出來', 'Gravity is busy turning the water, so it stays in'));
  }
  W5.register('n4top', { canvas: 'cvs-n4top', steps: [7.5, 7, 8, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
