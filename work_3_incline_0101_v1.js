/* work_3 分頁一：伽利略雙斜面（只畫一格）。
   原本的座標 (startX,heightY)→(flatStartX,bottomY)→(flatEndX,bottomY)→(endX,heightY) 現在是「球心」的軌跡，
   軌道面畫在球心下方一個半徑處，所以球永遠貼著軌道，球心兩端都剛好到等高線。 */
(function (W) {
  'use strict';
  const { C, TAU } = W, R = 16, OFF = -18;
  function ball(c, x, y, rot, a) {
    c.save(); c.translate(x, y); c.globalAlpha *= a;
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.rotate(rot);
    c.fillStyle = C.v; c.fillRect(-R, -R, R * 2, R * 2);
    c.fillStyle = '#f6f3ea'; c.fillRect(-R, -4.5, R * 2, 9); c.fillStyle = '#0f5f80'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); c.restore();
    const g = c.createRadialGradient(-6, -7, 1, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(4,28,40,.6)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  function ghost(c, x, y) {
    c.save(); c.fillStyle = 'rgba(77,210,255,.16)'; c.strokeStyle = C.v; c.lineWidth = 2; c.setLineDash([5, 5]);
    c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  /* 木架斜坡：側面板＋支柱 */
  function ramp(c, pts, base) {
    const xs = pts.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), top = Math.min(...pts.map(p => p[1]));
    c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]);
    const hi = pts[0][1] < pts[1][1] ? pts[0] : pts[1]; c.lineTo(pts[1][0], base); c.lineTo(pts[0][0], base); c.closePath();
    const g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, '#6f4729'); g.addColorStop(1, '#40291a'); c.fillStyle = g; c.fill(); c.clip();
    c.strokeStyle = 'rgba(210,150,95,.32)'; c.lineWidth = 7; c.beginPath();
    for (let x = hi[0] + (hi === pts[0] ? 5 : -5), k = 0; k < 9; k++, x += (hi === pts[0] ? 46 : -46)) { if (x < x0 - 4 || x > x1 + 4) break; c.moveTo(x, top); c.lineTo(x, base); }
    c.stroke(); c.strokeStyle = 'rgba(20,10,4,.35)'; c.lineWidth = 2; for (let y = base - 34; y > top; y -= 34) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.restore();
  }
  W.incline = function (c, o) {
    const { heightY: hY, bottomY: bY, heightH: H, deg } = o, th = deg * Math.PI / 180, T4 = Math.atan2(H, o.flatStartX - o.startX), sl = Math.sin(T4), kl = Math.cos(T4), base = bY + R + 10;
    W.bg(c); c.save(); c.translate(OFF, 0);
    const a = o.startX, b = o.flatStartX, d = o.flatEndX, e = o.endX, s = Math.sin(th), k = Math.cos(th);
    /* 軌道面＝球心軌跡往下平移一個半徑；兩端再延長一小段 */
    const g1 = [b - R * Math.tan(T4 / 2), bY + R], g2 = [d + R * Math.tan(th / 2), bY + R];
    const t1 = [a - R * sl - 20 * kl, hY + R * kl - 20 * sl], t2 = [e + R * s + 22 * k, hY + R * k - 22 * s];
    W.plank(c, -OFF - 5, base, 770, 6);
    ramp(c, [t1, g1], base); ramp(c, [g2, t2], base);
    c.fillStyle = '#40291a'; c.fillRect(g1[0], bY + R, g2[0] - g1[0], 10);
    /* 軌道：深色底＋綠色亮面 */
    const P = [t1, g1, g2, t2]; W.line(c, P.map(p => [p[0], p[1] + 4]), '#0c3c2d', 9); W.line(c, P.map(p => [p[0], p[1] + 2.5]), C.E, 5); W.line(c, P.map(p => [p[0], p[1] + 1]), '#c9ffe9', 1.4);
    /* 等高線與 h */
    W.dash(c, 24, hY, 772, hY, C.K, 2.5);
    W.text(c, W.L('高度等位線 (h = 1.5 m)', 'Height Level Line (h = 1.5 m)'), 295, 18, C.K);
    W.dash(c, 234, bY, 260, bY, C.K, 2, .8);
    W.arrow(c, 247, 115, 247, bY, C.K, 3, 12); W.arrow(c, 247, 115, 247, hY + 2, C.K, 3, 12); W.text(c, 'h', 231, 96, C.K);
    if (tr('z', 'e') === 'e') { W.text(c, 'Smooth', 338, 100, C.E); W.text(c, 'Level Track', 338, 126, C.E); }
    else W.text(c, '光滑水平平路', 338, 122, C.E);
    /* 傾角 */
    const vx = g2[0], vy = bY + R; c.save(); c.strokeStyle = C.Ue; c.lineWidth = 3; c.beginPath(); c.arc(vx, vy + 3, 40, -th, 0); c.stroke(); c.restore();
    const lab = 'θ = ' + deg + '°';
    if (deg > 55) W.pill(c, lab, t2[0] + 18, bY - 8, C.Ue, 22, 'left'); else W.text(c, lab, vx + (deg < 35 ? 92 : 48), vy - 7, C.Ue, 22, 'left');
    /* 出發點與對側最高點 */
    ghost(c, a, hY); ghost(c, e, hY);
    /* 球：滾過的路長 → 轉角 */
    const { bx, by } = o; let dist, nx, ny, tx, ty;
    if (bx <= b && by < bY) { dist = (bx - a) / kl; tx = kl; ty = sl; }
    else if (bx <= d) { dist = (b - a) / kl + bx - b; tx = 1; ty = 0; }
    else { dist = (b - a) / kl + d - b + (bx - d) / k; tx = k; ty = -s; }
    nx = ty; ny = -tx; const u = W.cl((bY - by) / H), K = 1 - u, v = Math.sqrt(K);
    W.glow(c, bx, by, 34, '77,210,255', .35); ball(c, bx, by, dist / R, 1);
    if (v > .14) {
      const n = R + 10, len = 18 + 42 * v, q = o.dir, x0 = bx + nx * n - tx * q * 10, y0 = by + ny * n - ty * q * 10, x1 = x0 + tx * q * len, y1 = y0 + ty * q * len;
      W.arrow(c, x0, y0, x1, y1, C.v, 5, 15); W.text(c, 'v', x0 - tx * q * 13, y0 - ty * q * 13, C.v);
    } else {
      const L = bx < (b + d) / 2;
      W.pill(c, 'v = 0', L ? a + 72 : deg < 35 ? e - 78 : e - 62, L ? 66 : deg < 35 ? 130 : 66, C.v);
    }
    c.restore(); W.rows(c, K, u);
  };
})(window.W3);
