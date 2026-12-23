/* newton_5 ｜ n5door 推門（4 步）：1 推門把很輕鬆　2 推靠近門軸很費力　3 正對門軸推不動　4 移動看力、轉動看力矩
   左邊是瑪爾斯推門的立體示意，右邊是同一扇門的俯視圖，兩邊共用同一個開門角度 th 與推的位置 r（公分）。
   俯視圖的力箭頭：離門軸 80 cm 用 F，離門軸 20 cm 要 4F 才有同樣的力矩（F×80＝4F×20），長度照比例畫。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N5) return;
  const { L, T, P, C, A, fin, ease, RAD } = N5;
  const HX = 610, HY = 112, K = 3.3, DW = 90, F1 = 56, OPEN = 34 * RAD;

  /* ── 左：立體示意。hinge 在遠處、門把在近處 ── */
  const SX = 206, SY = 392, KS = 1.515, HM = 165 * KS, DH = 200 * KS;
  const gp = (r, th) => [SX + r * KS * (Math.sin(th) + 0.9 * Math.cos(th)), SY + r * KS * 0.45 * Math.cos(th)];
  function scene(c, th, r) {
    c.save(); c.beginPath(); c.rect(0, 0, 424, 540); c.clip();
    let g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#2f5a50'); g.addColorStop(1, '#4a7a6c'); c.fillStyle = g; c.fillRect(0, 0, 424, 300);
    g = c.createLinearGradient(0, 300, 0, 540); g.addColorStop(0, '#8a6844'); g.addColorStop(1, '#5a4226'); c.fillStyle = g; c.fillRect(0, 300, 424, 240);
    /* 門軸那一側的牆 */
    const far = gp(-150, 0); c.fillStyle = '#c9bfa4'; c.beginPath(); c.moveTo(SX, SY); c.lineTo(far[0], far[1]); c.lineTo(far[0], far[1] - DH - 26); c.lineTo(SX, SY - DH - 26); c.closePath(); c.fill();
    const near = gp(DW + 3, 0); c.fillStyle = '#b3a88c'; c.beginPath(); c.moveTo(SX, SY - DH - 26); c.lineTo(near[0], near[1] - DH - 26); c.lineTo(near[0], near[1] - DH - 3); c.lineTo(SX, SY - DH - 3); c.closePath(); c.fill();
    N5.line(c, [gp(0, 0), near], 'rgba(40,24,8,0.55)', 4); N5.line(c, [near, [near[0], near[1] - DH - 26]], '#b3a88c', 8);
    /* 門板 */
    const e = gp(DW, th); g = c.createLinearGradient(SX, 0, e[0], 0); g.addColorStop(0, '#8a5a2b'); g.addColorStop(1, '#c98f4e'); c.fillStyle = g;
    c.beginPath(); c.moveTo(SX, SY); c.lineTo(e[0], e[1]); c.lineTo(e[0], e[1] - DH); c.lineTo(SX, SY - DH); c.closePath(); c.fill(); c.strokeStyle = '#4a2c0e'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    const q = (r0, r1, z0, z1) => { const a = gp(r0, th), b = gp(r1, th); c.beginPath(); c.moveTo(a[0], a[1] - z0 * KS); c.lineTo(b[0], b[1] - z0 * KS); c.lineTo(b[0], b[1] - z1 * KS); c.lineTo(a[0], a[1] - z1 * KS); c.closePath(); c.strokeStyle = 'rgba(70,40,12,0.6)'; c.lineWidth = 2.5; c.stroke(); };
    q(14, 74, 18, 88); q(14, 74, 116, 184);
    const h = gp(82, th); c.fillStyle = '#f0c94a'; c.beginPath(); c.arc(h[0], h[1] - 102 * KS, 6, 0, 7); c.fill(); c.strokeStyle = '#6b4c08'; c.lineWidth = 2; c.stroke();
    /* 鉸鏈 */
    [30, 170].forEach(z => { c.fillStyle = C.piv; W5.rr(c, SX - 5, SY - z * KS - 12, 10, 24, 3); c.fill(); c.strokeStyle = '#4a120c'; c.lineWidth = 2; c.stroke(); });
    /* 瑪爾斯 */
    const p = gp(r, th), bx = p[0] - N5.sideHand(HM) - 2; N5.shadow(c, bx + 4, p[1] + 2, 46); N5.side(c, bx, p[1] + 2, HM);
    c.restore();
    c.fillStyle = 'rgba(9,24,19,0.8)'; c.fillRect(422, 0, 5, 540);
  }
  /* ── 右：俯視圖 ── */
  function topDoor(c, hx, hy, k, th, o) {
    o = o || {}; const ang = Math.PI / 2 - th, w = DW * k;
    c.fillStyle = '#b3a88c'; c.fillRect(hx - 9, hy - 52, 18, 46); c.fillRect(hx - 9, hy + w + 6, 18, o.post || 40);
    if (th > 0.03) N5.A(c, 0.5, () => { N5.line(c, [[hx, hy], [hx, hy + w]], C.white, 2, [7, 8]); c.beginPath(); c.arc(hx, hy, w, Math.PI / 2, ang, true); c.setLineDash([7, 8]); c.strokeStyle = C.white; c.lineWidth = 2; c.stroke(); c.setLineDash([]); });
    N5.beam(c, hx, hy, ang, 0, w, 15, { r: 3 }); return ang;
  }
  /* 俯視圖上離門軸 r 公分處的手與力；len＝箭頭長 */
  function push(c, th, r, len, a) {
    const n = [Math.cos(th), -Math.sin(th)], x = HX + r * K * Math.sin(th), y = HY + r * K * Math.cos(th);
    N5.hand(c, 'push', x - n[0] * 8, y - n[1] * 8, 3.6, { rot: -th, a });
    N5.force(c, x + n[0] * 8, y + n[1] * 8, n[0] * len, n[1] * len, C.f, { a }); return [x, y];
  }
  function armOn(c, a, th, r) { N5.arm(c, a, HX, HY, HX + r * K * Math.sin(th), HY + r * K * Math.cos(th)); }
  function base(c, th, r) {
    N5.bg(c); scene(c, th, r); topDoor(c, HX, HY, K, th);
    T(c, 1, L('俯視圖', 'Top view'), 446, 80, C.dim, 22, 'left'); T(c, 1, L('門軸（支點）', 'hinge (pivot)'), HX - 34, 146, C.piv, 22, 'right');
  }

  function step1(c, s) {
    const u = s.u, th = OPEN * ease((u - 1.4) / 2.4); base(c, th, 80);
    armOn(c, fin(u, 3.4), th, 80); push(c, th, 80, F1, fin(u, 0.6)); N5.pivot(c, HX, HY);
    P(c, 1, L('推門把：離門軸 80 cm', 'Push the handle: 80 cm from the hinge'), 480, 36, C.white, 24);
    P(c, fin(u, 1), L('施力 F', 'Force F'), 936, 404, C.f, 24, 'right'); P(c, fin(u, 3.6), L('力臂 80 cm', 'Lever arm 80 cm'), 936, 450, C.arm, 24, 'right');
    N5.cap(c, fin(u, 4.2), L('推門把，輕輕一推門就開了', 'At the handle, a gentle push opens the door'));
  }
  function step2(c, s) {
    const u = s.u, th = OPEN * ease((u - 1.6) / 3.6); base(c, th, 20);
    armOn(c, fin(u, 3.6), th, 20); push(c, th, 20, 4 * F1, fin(u, 0.6)); N5.pivot(c, HX, HY);
    P(c, 1, L('換推靠近門軸的地方：離門軸 20 cm', 'Now push near the hinge: 20 cm away'), 480, 36, C.white, 24);
    P(c, fin(u, 1), L('施力要 4F', 'Needs 4F'), 936, 404, C.f, 24, 'right'); P(c, fin(u, 3.8), L('力臂只剩 20 cm', 'Lever arm: only 20 cm'), 936, 450, C.arm, 24, 'right');
    N5.cap(c, fin(u, 5), L('力臂剩 1/4，要用 4 倍的力才有同樣效果', '1/4 the arm needs 4 times the force'));
  }
  function step3(c, s) {
    const u = s.u; base(c, 0, 0);
    N5.dash(c, fin(u, 2.2), 450, HY, 940, HY); push(c, 0, 0, 4 * F1, fin(u, 0.6)); N5.pivot(c, HX, HY);
    P(c, 1, L('正對著門軸推', 'Push straight at the hinge'), 480, 36, C.white, 24);
    P(c, fin(u, 1), L('一樣用 4F 推', 'Same push: 4F'), 936, 252, C.f, 24, 'right'); P(c, fin(u, 2.6), L('施力線通過門軸', 'Force line hits the hinge'), 936, 300, C.f, 24, 'right');
    P(c, fin(u, 3.4), L('力臂 d ＝ 0', 'Lever arm d = 0'), 936, 348, C.arm, 24, 'right');
    N5.cap(c, fin(u, 4.2), L('力臂是 0，再用力門也不會轉', 'With zero lever arm, no push can turn it'));
  }
  function step4(c, s) {
    const u = s.u; N5.bg(c); c.fillStyle = 'rgba(9,24,19,0.8)'; c.fillRect(478, 70, 4, 400);
    P(c, 1, L('讓物體移動', 'To make it move'), 240, 94, C.white, 26); P(c, 1, L('讓物體轉動', 'To make it turn'), 720, 94, C.white, 26);
    /* 左：平面上推箱子（俯視），受力越推越快 */
    const t = Math.max(0, u - 1), d = Math.min(120, 14 * t * t), bx = 150 + d, by = 260;
    if (d > 4) A(c, 0.45, () => { c.strokeStyle = C.white; c.lineWidth = 2; c.setLineDash([7, 8]); c.strokeRect(150, by - 45, 90, 90); c.setLineDash([]); });
    const g = c.createLinearGradient(bx, by - 45, bx + 90, by + 45); g.addColorStop(0, '#d9a767'); g.addColorStop(1, '#93622f'); c.fillStyle = g; W5.rr(c, bx, by - 45, 90, 90, 6); c.fill(); c.strokeStyle = '#4a2c0e'; c.lineWidth = 3; c.stroke(); N5.line(c, [[bx + 8, by], [bx + 82, by]], 'rgba(74,44,14,0.5)', 2.5);
    N5.hand(c, 'push', bx - 2, by, 3.6); N5.force(c, bx + 45, by, 100, 0, C.f);
    /* 右：俯視的門 */
    const k = 2.2, hx = 620, hy = 176, th = OPEN * ease((u - 1) / 3), n = [Math.cos(th), -Math.sin(th)], x = hx + 80 * k * Math.sin(th), y = hy + 80 * k * Math.cos(th);
    topDoor(c, hx, hy, k, th, { post: 18 }); N5.arm(c, 1, hx, hy, x, y); N5.hand(c, 'push', x - n[0] * 8, y - n[1] * 8, 3.2, { rot: -th }); N5.force(c, x + n[0] * 8, y + n[1] * 8, n[0] * 100, n[1] * 100, C.f); N5.pivot(c, hx, hy, 9);
    T(c, 1, L('力臂', 'arm'), hx - 22, hy + 80, C.arm, 22, 'right');
    P(c, fin(u, 3), L('看「力」', 'Look at the force'), 240, 418, C.f, 28); P(c, fin(u, 4), L('看「力矩」＝ 施力 × 力臂', 'Torque = force × arm'), 720, 418, C.arm, 28);
    P(c, 1, L('門是用轉的，不能只看力的大小', 'A door turns, so force alone is not enough'), 480, 36, C.white, 24);
    N5.cap(c, fin(u, 5), L('移動看力，轉動看力矩', 'Moving depends on force; turning depends on torque'));
  }
  W5.register('n5door', { canvas: 'cvs-n5door', steps: [7, 8, 7, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
