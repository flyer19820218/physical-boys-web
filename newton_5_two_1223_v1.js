/* newton_5 ｜ n5two 靜力平衡兩條件（4 步，俯視光滑桌面上的木棒）
   1 等大、反向、不同線：合力 0 但會轉　2 中心兩側等距、同向：合力矩 0（對中心）但整根移動　3 等大、反向、同一線：靜止　4 兩個條件
   合力與合力矩由 net() 從每個力算出來，木棒的位移＝½at²、轉角＝½αt²，放手前力一直跟著木棒。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease, RAD } = N5;
  const HL = 118, TH = 24, FL = 84;
  /* 力：r＝沿木棒離中心（木棒直立時，負＝上半）、d＝推的方向（+1 右、−1 左），大小都是 1 */
  const net = fs => ({ F: fs.reduce((s, f) => s + f.d, 0), M: fs.reduce((s, f) => s - f.r * f.d, 0) });

  function table(c, x, y, w, h) {
    c.fillStyle = 'rgba(8,16,10,0.4)'; W5.rr(c, x + 6, y + 8, w, h, 18); c.fill(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#6f97a3'); g.addColorStop(1, '#466a76'); c.fillStyle = g; W5.rr(c, x, y, w, h, 18); c.fill(); c.strokeStyle = '#a9c6cf'; c.lineWidth = 4; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 16; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 60 + i * w / 4, y); c.lineTo(x - 40 + i * w / 4, y + h); c.stroke(); } c.restore();
  }
  /* 木棒（直立時 th＝0）＋手指＋力；k 縮放 */
  function rod(c, x, y, th, fs, o) {
    o = o || {}; const k = o.k || 1, a = o.a == null ? 1 : o.a;
    if (o.ghost) A(c, 0.5, () => { c.setLineDash([8, 8]); c.strokeStyle = C.white; c.lineWidth = 2; c.strokeRect(o.ghost - TH * k / 2, y - HL * k, TH * k, 2 * HL * k); c.setLineDash([]); });
    N5.beam(c, x, y, th + Math.PI / 2, -HL * k, HL * k, TH * k);
    N5.line(c, [[x - 6, y], [x + 6, y]], '#fff', 3); N5.line(c, [[x, y - 6], [x, y + 6]], '#fff', 3);
    const cs = Math.cos(th), sn = Math.sin(th);
    [0, 1].forEach(pass => fs.forEach(f => {
      const off = -f.d * TH * k / 2, X = x + off * cs - f.r * k * sn, Y = y + off * sn + f.r * k * cs;
      if (!pass) N5.hand(c, 'tip', X, Y, 7 * k, { rot: th, flip: f.d < 0 }); else N5.force(c, X, Y, f.d * FL * k * cs, f.d * FL * k * sn, C.f, { a, w: 10 * (k < 1 ? 0.85 : 1) });
    }));
  }
  const RX = 650, RW = 286;
  function row(c, a, y, name, zero, str) {
    N5.panel(c, a, RX, y, RW, 116, zero ? C.ccw : C.piv); T(c, a, name, RX + RW / 2, y + 34, C.white, 24); T(c, a, str, RX + RW / 2, y + 80, zero ? C.ccw : C.piv, 28);
  }
  const S1 = [{ r: -90, d: 1 }, { r: 90, d: -1 }], S2 = [{ r: -70, d: 1 }, { r: 70, d: 1 }], S3 = [{ r: 0, d: 1 }, { r: 0, d: -1 }];
  function info(c, u, fs) { const n = net(fs); row(c, fin(u, 1.6), 110, L('合力', 'Net force'), !n.F, n.F ? L('不是 0', 'not 0') : L('等於 0', 'equals 0')); row(c, fin(u, 2.4), 256, L('合力矩（對中心）', 'Net torque (center)'), !n.M, n.M ? L('不是 0', 'not 0') : L('等於 0', 'equals 0')); return n; }

  function step1(c, s) {
    const u = s.u, t = Math.max(0, u - 3), n = net(S1), th = Math.sign(n.M) * Math.min(75 * RAD, 0.11 * t * t); N5.bg(c); table(c, 36, 82, 584, 376); rod(c, 328, 270, th, S1, { a: fin(u, 0.6), ghost: th ? 328 : 0 });
    info(c, u, S1); N5.turn(c, 328, 270, 176, -42 * RAD, 14 * RAD, C.cw, { a: fin(u, 4.2), lw: 9 });
    P(c, 1, L('俯視光滑桌面：兩力一樣大、方向相反、不在同一線', 'Top view: equal, opposite, but not on one line'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 5), L('合力是 0，木棒卻轉起來了', 'Net force is zero, yet the bar turns'), C.cw);
  }
  function step2(c, s) {
    const u = s.u, t = Math.max(0, u - 3), d = Math.min(150, 13 * t * t); N5.bg(c); table(c, 36, 82, 584, 376); rod(c, 240 + d, 270, 0, S2, { a: fin(u, 0.6), ghost: d ? 240 : 0 }); info(c, u, S2);
    P(c, 1, L('兩力一樣大、同方向，離中心一樣遠', 'Equal forces, same direction, same distance from center'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 5), L('合力矩是 0，木棒卻整根往右移動', 'Net torque is zero, yet the whole bar moves right'), C.f);
  }
  function step3(c, s) {
    const u = s.u; N5.bg(c); table(c, 36, 82, 584, 376); N5.dash(c, fin(u, 1), 60, 270, 596, 270); rod(c, 328, 270, 0, S3, { a: fin(u, 0.6) }); info(c, u, S3);
    T(c, fin(u, 1.2), L('同一直線', 'same line'), 540, 238, C.f, 22);
    P(c, 1, L('兩力一樣大、方向相反、在同一直線上', 'Equal, opposite, and on the same line'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('合力和合力矩都是 0，木棒保持靜止', 'Both are zero: the bar stays at rest'), C.ccw);
  }
  function step4(c, s) {
    const u = s.u; N5.bg(c); P(c, 1, L('物體要保持靜止，兩個條件都要成立', 'To stay at rest, both conditions must hold'), 480, 36, C.white, 24);
    [[246, L('移動平衡', 'Balanced forces'), L('合力 ＝ 0', 'Net force = 0'), L('不會開始移動', 'does not start moving'), C.f, 0.5], [714, L('轉動平衡', 'Balanced torques'), L('合力矩 ＝ 0', 'Net torque = 0'), L('不會開始轉動', 'does not start turning'), C.arm, 1.8]].forEach((q, i) => {
      const a = fin(u, q[5]); N5.panel(c, a, q[0] - 206, 82, 412, 372, q[4]); T(c, a, q[1], q[0], 116, q[4], 30); T(c, a, q[2], q[0], 364, C.white, 32); T(c, a, q[3], q[0], 414, C.dim, 24);
      A(c, a, () => { if (!i) rod(c, q[0], 240, 0, S3, { k: 0.72 }); else { const y = 246, m = 24; N5.tri(c, q[0], y + 8, y + 86, 26); N5.beam(c, q[0], y, 0, -150, 150, 15); N5.arm(c, 1, q[0], y, q[0] - 3 * m, y); N5.arm(c, 1, q[0], y, q[0] + 5 * m, y); N5.force(c, q[0] - 3 * m, y, 0, 80, C.w); N5.force(c, q[0] + 5 * m, y, 0, 48, C.w); N5.pivot(c, q[0], y, 8); N5.turn(c, q[0], y, 62, -62 * RAD, -118 * RAD, C.ccw, { lw: 7, head: 20 }); N5.turn(c, q[0], y, 88, -118 * RAD, -62 * RAD, C.cw, { lw: 7, head: 20 }); } });
    });
    T(c, fin(u, 2.8), '＋', 480, 268, C.white, 40);
    N5.cap(c, fin(u, 3.4), L('合力 ＝ 0，而且合力矩 ＝ 0：靜力平衡', 'Net force = 0 and net torque = 0: static equilibrium'), C.ccw);
  }
  W5.register('n5two', { canvas: 'cvs-n5two', steps: [8, 8, 7, 7], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
