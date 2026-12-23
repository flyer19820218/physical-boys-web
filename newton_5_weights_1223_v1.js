/* newton_5 ｜ n5weights 槓桿掛砝碼（4 步）：1 左 2 格掛 30 gw　2 右 2 格掛 20 gw，左端仍下沉　3 右邊移到第 3 格，水平　4 30×2＝20×3
   每格 G px；傾角＝合力矩 × KT（和力矩差成正比，順時針為正），所以 60 → 15°、20 → 5°、0 → 水平。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, seg, ease, lerp, RAD } = N5;
  const O = [480, 196], G = 74, N = 5, HL = N * G + 14, TH = 20, KT = 0.25 * RAD, BY = 458;

  function stand(c) {
    c.fillStyle = 'rgba(9,24,19,0.45)'; c.fillRect(0, BY, 960, 540 - BY); N5.line(c, [[0, BY], [960, BY]], 'rgba(246,243,234,0.5)', 3);
    const g = c.createLinearGradient(O[0] - 8, 0, O[0] + 8, 0); g.addColorStop(0, '#c4d0d5'); g.addColorStop(1, '#6b7d87'); c.fillStyle = g; c.fillRect(O[0] - 7, O[1], 14, BY - O[1] - 12);
    c.fillStyle = '#4c5b64'; W5.rr(c, O[0] - 74, BY - 16, 148, 17, 6); c.fill(); c.strokeStyle = 'rgba(9,24,19,0.8)'; c.lineWidth = 2; c.stroke();
  }
  function lever(c, th) {
    N5.beam(c, O[0], O[1], th, -HL, HL, TH, { draw: () => {
      for (let i = -N; i <= N; i++) if (i) { N5.line(c, [[i * G, -TH / 2 + 2], [i * G, TH / 2 - 2]], 'rgba(50,28,8,0.85)', 2.5); c.fillStyle = '#2a1a0a'; c.beginPath(); c.arc(i * G, 5, 3.5, 0, 7); c.fill(); W5.label(c, String(Math.abs(i)), i * G, -28, C.dim, 22); }
    } }); N5.pivot(c, O[0], O[1], 10);
  }
  /* 掛在第 slot 格的一串砝碼（每片 10 gw）；永遠鉛直垂下 */
  function hang(c, th, slot, n, a, up, col) {
    const x = O[0] + slot * G * Math.cos(th) - 5 * Math.sin(th), y = O[1] + slot * G * Math.sin(th) + 5 * Math.cos(th) + (up || 0), top = y + 44;
    A(c, a, () => {
      N5.line(c, [[x, y], [x, top + n * 24 + 4]], '#e6ecee', 3);
      for (let i = 0; i < n; i++) { const yy = top + i * 24, g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#f3d98a'); g.addColorStop(0.5, '#d9a83a'); g.addColorStop(1, '#8a6212'); c.fillStyle = g; W5.rr(c, x - 27, yy, 54, 22, 4); c.fill(); c.strokeStyle = 'rgba(50,30,4,0.85)'; c.lineWidth = 2; c.stroke(); }
    });
    T(c, a, n * 10 + ' gw', x, top + n * 24 + 22, C.w, 24); return x;
  }
  function arms(c, th, slot, a) { N5.arm(c, a, O[0], O[1], O[0] + slot * G * Math.cos(th), O[1] + slot * G * Math.sin(th)); }
  function torque(c, a, side, str) {
    const l = side < 0, x = l ? 24 : 936 - 250; N5.panel(c, a, x, 372, 250, 78, l ? C.ccw : C.cw);
    T(c, a, l ? L('逆時針力矩', 'CCW torque') : L('順時針力矩', 'CW torque'), x + 125, 394, l ? C.ccw : C.cw, 22); T(c, a, str, x + 125, 427, C.white, 26);
  }
  const level = c => A(c, 0.5, () => N5.line(c, [[60, O[1]], [900, O[1]]], C.white, 2, [8, 10]));

  function step1(c, s) {
    const u = s.u, th = -60 * KT * ease((u - 1.6) / 1.4); N5.bg(c); stand(c); level(c); lever(c, th); arms(c, th, -2, fin(u, 3)); N5.pivot(c, O[0], O[1], 10);
    hang(c, th, -2, 3, seg(u, 0.4, 1), 30 * (1 - ease((u - 0.5) / 0.9))); torque(c, fin(u, 3.4), -1, '30 × 2 ＝ 60');
    P(c, 1, L('左邊第 2 格，掛 30 gw', 'Hang 30 gw on mark 2, left side'), 480, 36, C.white, 24);
    T(c, fin(u, 0.8), L('支點', 'Pivot'), O[0] + 58, O[1] + 58, C.piv, 24);
    N5.cap(c, fin(u, 4), L('只有左邊有砝碼，左端下沉', 'Weights only on the left: the left end sinks'), C.ccw);
  }
  function step2(c, s) {
    const u = s.u, th = lerp(-60, -20, ease((u - 1.6) / 1.4)) * KT; N5.bg(c); stand(c); level(c); lever(c, th); arms(c, th, -2, 1); arms(c, th, 2, fin(u, 3)); N5.pivot(c, O[0], O[1], 10);
    hang(c, th, -2, 3, 1); hang(c, th, 2, 2, seg(u, 0.4, 1), 30 * (1 - ease((u - 0.5) / 0.9))); torque(c, 1, -1, '30 × 2 ＝ 60'); torque(c, fin(u, 3.4), 1, '20 × 2 ＝ 40');
    P(c, 1, L('右邊第 2 格，掛 20 gw', 'Hang 20 gw on mark 2, right side'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 4), L('60 比 40 大，左端還是下沉', '60 is more than 40: the left end is still lower'), C.ccw);
  }
  function step3(c, s) {
    const u = s.u, q = ease((u - 1) / 1.6), sl = 2 + q, th = (-60 + 20 * sl) * KT; N5.bg(c); stand(c); level(c); lever(c, th); arms(c, th, -2, 1); arms(c, th, sl, 1); N5.pivot(c, O[0], O[1], 10);
    hang(c, th, -2, 3, 1); hang(c, th, sl, 2, 1); torque(c, 1, -1, '30 × 2 ＝ 60'); torque(c, 1, 1, u < 2.6 ? '20 × 2 ＝ 40' : '20 × 3 ＝ 60');
    P(c, 1, L('砝碼不變，右邊往外移到第 3 格', 'Same weights: move the right one to mark 3'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 3.4), L('力臂變長，力矩變成 60，槓桿水平', 'Longer arm, torque is now 60: it levels'));
  }
  function step4(c, s) {
    const u = s.u; N5.bg(c); stand(c); level(c); lever(c, 0); arms(c, 0, -2, 1); arms(c, 0, 3, 1); N5.pivot(c, O[0], O[1], 10); hang(c, 0, -2, 3, 1); hang(c, 0, 3, 2, 1);
    torque(c, 1, -1, '30 × 2 ＝ 60'); torque(c, 1, 1, '20 × 3 ＝ 60'); P(c, fin(u, 0.8), '30 × 2 ＝ 20 × 3', 480, 112, C.arm, 32);
    P(c, 1, L('比一比兩邊的力矩', 'Compare the two torques'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 2.4), L('逆時針力矩 ＝ 順時針力矩，槓桿平衡', 'CCW torque = CW torque: the lever balances'));
  }
  W5.register('n5weights', { canvas: 'cvs-n5weights', steps: [7, 7, 7, 6.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
