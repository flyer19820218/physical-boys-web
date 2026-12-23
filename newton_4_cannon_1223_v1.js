/* newton_4 ｜ n4cannon 山頂大砲（4 步）：1 慢慢射　2 快一點　3 地面是彎的　4 繞一圈
   軌跡是真的重力場數值積分（速度 Verlet，先算好點列）：地球半徑＝1、GM＝1、砲口在 r0＝1.16、水平發射；速度用「剛好繞圈速度」的倍數 k。
   k＝0.5（落在近處）、0.8、0.93（更遠）、1（圓軌道）。落地判斷 r＝1。山的高度誇張（示意），不計空氣阻力。砲口朝左 → 逆時鐘。
   第 3 步數字：每前進 8 km，掉約 5 m，地面也彎下約 5 m（8000²／(2×6.37×10⁶)≈5.0 m）；圖上的彎度、落差同一比例放大。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, lerp, TAU } = N4;
  const EX = 480, EY = 296, R = 142, r0 = 1.16, VC = Math.sqrt(1 / r0), DT = 0.002;
  function orbit(k) {
    let x = 0, y = r0, vx = -k * VC, vy = 0, r3 = r0 * r0 * r0, ax = 0, ay = -y / r3; const p = [[x, y]]; const TP = TAU * r0 / VC;
    for (let i = 0; i < 40000; i++) {
      x += vx * DT + ax * DT * DT / 2; y += vy * DT + ay * DT * DT / 2; const r = Math.hypot(x, y), q = r * r * r, bx = -x / q, by = -y / q; vx += (ax + bx) * DT / 2; vy += (ay + by) * DT / 2; ax = bx; ay = by; p.push([x, y]);
      if (r <= 1 || (k >= 0.999 && (i + 1) * DT >= TP)) break;
    }
    return { p, T: (p.length - 1) * DT, land: k < 0.999 };
  }
  const O = { a: orbit(0.5), b: orbit(0.8), c: orbit(0.93), o: orbit(1) };
  const S = q => [EX + q[0] * R, EY - q[1] * R];
  const at = (o, t) => { const f = Math.max(0, Math.min(o.p.length - 1.001, t / DT)), i = Math.floor(f), g = f - i; return [lerp(o.p[i][0], o.p[i + 1][0], g), lerp(o.p[i][1], o.p[i + 1][1], g)]; };
  function path(c, o, t, col, lw, dash) { const n = Math.min(o.p.length - 1, Math.floor(t / DT)), a = []; for (let i = 0; i <= n; i += 12) a.push(S(o.p[i])); a.push(S(at(o, t))); if (a.length > 1) N4.line(c, a, col, lw || 4, dash); }
  function shell(c, x, y, r) { W5.glow(c, x, y, r * 2.4, '#ffd9a0', 0.5); W5.ball(c, x, y, r, '#5b6a78'); c.strokeStyle = '#e8eef2'; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }

  function world(c, u, fire, inner) {
    if (!inner) N4.space(c, u); const top = EY - R * r0;
    c.fillStyle = '#6d5a45'; c.beginPath(); c.moveTo(EX - 40, EY - R + 7); c.lineTo(EX - 12, top + 12); c.lineTo(EX + 14, top + 12); c.lineTo(EX + 40, EY - R + 7); c.closePath(); c.fill();
    N4.earth(c, EX, EY, R, 0.35); c.fillStyle = '#6d5a45'; c.beginPath(); c.moveTo(EX - 34, EY - R + 6); c.lineTo(EX - 10, top + 9); c.lineTo(EX + 18, top + 9); c.lineTo(EX + 38, EY - R + 7); c.closePath(); c.fill(); c.fillStyle = '#f3f7f8'; c.beginPath(); c.moveTo(EX - 16, top + 14); c.lineTo(EX - 10, top + 9); c.lineTo(EX + 18, top + 9); c.lineTo(EX + 23, top + 14); c.closePath(); c.fill();
    c.fillStyle = '#3c4a55'; W5.rr(c, EX - 6, top - 6, 34, 12, 4); c.fill(); c.strokeStyle = '#c9d3d8'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(EX + 16, top + 7, 6, 0, TAU); c.fill();
    if (fire > 0 && fire < 0.5) W5.glow(c, EX - 12, top, 34, '#ffcf70', 0.9 * (1 - fire * 2));
    if (!inner) T(c, 1, L('山的高度畫得比較誇張', 'mountain height exaggerated'), 936, 452, C.dim, 22, 'right');
  }
  const splat = (c, o, a, r) => { const p = S(o.p[o.p.length - 1]); A(c, a, () => N4.cross(c, p[0], p[1], r || 8, '#ffd9a0')); return p; };
  const RT = 0.85;   /* 動畫 1 秒＝0.85 個時間單位（整支同一個快慢） */

  function step1(c, s) {
    const u = s.u, t = Math.max(0, (u - 1.2) * RT * 0.55); N4.space(c, u); c.save(); c.translate(560, 300); c.scale(2.1, 2.1); c.translate(-EX, -(EY - R * 0.98)); world(c, u, u - 1.2, true); path(c, O.a, Math.min(t, O.a.T), '#ffd9a0', 3); const done = t >= O.a.T; if (u > 1.2) { const q = S(at(O.a, Math.min(t, O.a.T))); if (!done) shell(c, q[0], q[1], 5); } if (done) splat(c, O.a, 1, 4.5);
    N4.vel(c, EX - 10, EY - R * r0, -34, 0, C.v, { a: fin(u, 0.4) * (1 - fin(u, 1.9)), w: 4 }); c.restore(); T(c, 1, L('山的高度畫得比較誇張', 'mountain height exaggerated'), 936, 100, C.dim, 22, 'right');
    P(c, fin(u, 0.4), L('水平射出去', 'fired level'), 410, 190, C.v, 24, 'right'); P(c, fin(u, 3), L('沒多久就落地', 'soon lands'), 390, 300, C.white, 24, 'right');
    N4.title(c, 1, L('在很高的山頂，水平發射砲彈（沒有空氣）', 'Fire level from a very high mountain (no air)')); N4.cap(c, fin(u, 4), L('砲彈一邊往前飛，一邊被引力往下拉', 'It flies forward while gravity pulls it down'));
  }
  function step2(c, s) {
    const u = s.u; world(c, u, u < 3.4 ? u - 0.6 : u - 3.4); path(c, O.a, O.a.T, 'rgba(255,217,160,0.45)', 3); splat(c, O.a, 0.5);
    [[O.b, 0.6], [O.c, 3.4]].forEach(q => { const t = (u - q[1]) * RT; if (t <= 0) return; path(c, q[0], Math.min(t, q[0].T), '#ffd9a0'); if (t < q[0].T) { const p = S(at(q[0], t)); shell(c, p[0], p[1], 7); } else splat(c, q[0], 1); });
    P(c, 1, L('慢', 'slow'), 392, 106, C.white, 22, 'right'); P(c, fin(u, 1.6), L('快一點', 'faster'), 336, 186, C.white, 22, 'right'); P(c, fin(u, 4.6), L('更快', 'faster still'), 312, 312, C.white, 22, 'right');
    N4.title(c, 1, L('發射速度加快，落點會在哪裡？', 'Fire it faster: where does it land?')); N4.cap(c, fin(u, 6), L('射得越快，落得越遠', 'The faster the shot, the farther it lands'));
  }
  /* 第 3 步：放大的地面。地面圓半徑 G，砲彈高 h；三個時刻的切線落差 */
  function step3(c, s) {
    const u = s.u, G = 900, cx = 800, gy = 214, cy = gy + G, h = 64, X = 660, q = ease((u - 0.6) / 4), sky = c.createLinearGradient(0, 0, 0, 540); sky.addColorStop(0, '#142a4a'); sky.addColorStop(1, '#3a7a9a'); c.fillStyle = sky; c.fillRect(0, 0, 960, 540);
    const g = c.createLinearGradient(0, 200, 0, 540); g.addColorStop(0, '#6aa35a'); g.addColorStop(0.3, '#4a7a45'); g.addColorStop(1, '#2c4b34'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, G, 0, TAU); c.fill(); c.strokeStyle = 'rgba(220,255,200,0.6)'; c.lineWidth = 3; c.stroke();
    const Rb = G + h, ph = q * Math.asin(X / Rb), P1 = a => [cx - Rb * Math.sin(a), cy - Rb * Math.cos(a)], y0 = cy - Rb;
    c.fillStyle = '#6d5a45'; c.beginPath(); c.moveTo(cx - 14, y0 + 8); c.lineTo(cx + 34, y0 + 8); c.lineTo(cx + 64, gy + 6); c.lineTo(cx - 44, gy + 4); c.closePath(); c.fill(); c.fillStyle = '#3c4a55'; W5.rr(c, cx - 8, y0 - 10, 58, 20, 6); c.fill(); c.strokeStyle = '#c9d3d8'; c.lineWidth = 2; c.stroke();
    N4.line(c, [[cx, y0], [60, y0]], C.v, 3, [10, 9]); N4.line(c, [[cx, gy], [60, gy]], 'rgba(246,243,234,0.6)', 2.5, [6, 8]);
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(P1(ph * i / 40)); N4.line(c, pts, '#ffd9a0', 4);
    [0.55, 0.85].forEach((k, i) => { const x = cx - X * k, yb = cy - Math.sqrt(Rb * Rb - (X * k) * (X * k)), yg = cy - Math.sqrt(G * G - (X * k) * (X * k)), a = fin(u, 0.6 + 4 * (0.35 + k * 0.6), 0.4); N4.vel(c, x, y0, 0, yb - y0, C.w, { a, w: 6 }); N4.vel(c, x + 26, gy, 0, yg - gy, C.white, { a, w: 6 }); });
    const b = P1(ph); shell(c, b[0], b[1], 11);
    P(c, 1, L('一直線往前', 'straight ahead'), 480, y0 - 36, C.v, 22); 
    const e = fin(u, 4.6); P(c, e, L('橘：砲彈往下掉', 'orange: the ball falls'), 480, 350, C.w, 24, 'left'); P(c, e, L('白：地面往下彎', 'white: the ground curves'), 480, 397, C.white, 24, 'left');
    P(c, fin(u, 5.6), L('每前進 8 公里，兩個都大約 5 公尺', 'about 5 m each, every 8 km'), 480, 444, C.white, 22, 'left');
    N4.title(c, 1, L('把地面放大看：地球表面是彎的', 'Zoom in: the ground is curved')); N4.cap(c, fin(u, 6.6), L('掉多少，地面就彎多少，所以離地高度沒變', 'It falls as much as the ground curves: same height'), null, 509);
  }
  function step4(c, s) {
    const u = s.u, t = Math.max(0, (u - 0.6) * 1.05), q = S(at(O.o, Math.min(t, O.o.T))); world(c, u, u - 0.6); [O.a, O.b, O.c].forEach(o => path(c, o, o.T, 'rgba(255,217,160,0.35)', 2.5));
    path(c, O.o, Math.min(t, O.o.T), '#ffd9a0', 4.5); const dx = q[0] - EX, dy = q[1] - EY, r = Math.hypot(dx, dy), tx = dy / r, ty = -dx / r; N4.vel(c, q[0], q[1], tx * 62, ty * 62, C.v); shell(c, q[0], q[1], 8); N4.force(c, q[0], q[1], -dx / r * 44, -dy / r * 44, C.w, { w: 8 });
    P(c, fin(u, 1.4), L('大約每秒 8 公里', 'about 8 km per second'), 250, 130, C.v, 24, 'right'); P(c, fin(u, 2.6), L('引力一直指向地心', 'gravity: to the centre'), 700, 130, C.w, 24, 'left'); P(c, fin(u, 7.6), L('繞回砲口！', 'back to the cannon!'), 700, 190, C.white, 24, 'left');
    N4.title(c, 1, L('速度快到剛剛好', 'Fast enough at last')); N4.cap(c, fin(u, 4.4), L('一直在掉，卻永遠掉不到地面，這就是繞行', 'Always falling, never landing: that is an orbit'));
  }
  W5.register('n4cannon', { canvas: 'cvs-n4cannon', steps: [6.5, 8.5, 9, 9.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
