/* ==================================================================
   work_4_lever_0101_v1.js ｜ 分頁二「握遠一點就贏」：槓桿骨架圖（左）＋ 鐵撬拔釘（右，含鐵釘放大鏡）
   純畫法：W4.lever(c, s)；s = { Le 施力臂 cm, Lr 抗力臂 cm, Fr 抗力 N, Fe 施力 N, tilt 鐵撬抬起的角度（弧度） }
   右圖的握把位置、鐵釘位置都照公分數等比例畫（1 cm = U px），滑桿一動，手和釘子就跟著移動。
   ================================================================== */
(function (W4) {
  'use strict';
  const { COL, L } = W4;
  const O = { x: 852, y: 350 }, U = 7.2, BACK = 46 * Math.PI / 180;          /* 彎角（支點）、比例、柄往左上仰的方向（與木面夾 44°） */
  const ux = -Math.sin(BACK), uy = -Math.cos(BACK), nx = -uy, ny = ux;       /* 沿柄往上、垂直於柄的施力方向（右上） */

  /* 鐵撬本體：原點＝彎角觸木的那一點 */
  function bar(c, Le) {
    const H = 48 * U, W = 7, p = d => [ux * d, uy * d];
    const shape = () => { c.beginPath();                                       /* 彎角圓弧 → 柄 → 柄尾 → 內側 → 爪（尖薄） */
      c.moveTo(-88, -5.5); c.lineTo(-40, -1); c.quadraticCurveTo(-14, 0, 0, 0); c.quadraticCurveTo(14, -2, 9, -14);
      c.lineTo(ux * H + nx * W, uy * H + ny * W); c.quadraticCurveTo(ux * (H + 9), uy * (H + 9), ux * H - nx * W, uy * H - ny * W);
      c.lineTo(-24, -26); c.quadraticCurveTo(-31, -15, -48, -11); c.lineTo(-88, -8.5); c.closePath(); };
    shape(); c.strokeStyle = COL.line; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#e8682c'; c.fill();
    c.save(); shape(); c.clip(); W4.line(c, [[nx * 4 - 6, ny * 4 - 10], [ux * H + nx * 4, uy * H + ny * 4]], '#ffb38a', 3); W4.line(c, [[-nx * 6 - 16, -ny * 6 - 14], [ux * H - nx * 5, uy * H - ny * 5]], 'rgba(90,30,6,0.55)', 5); W4.line(c, [[-88, -8], [-46, -10]], '#ffd2b5', 2.5); c.restore();
    /* 黃色握把：手握的位置，離彎角 Le 公分 */
    const a = p(Le * U - 20), b = p(Le * U + 20); W4.line(c, [a, b], COL.line, 25); W4.line(c, [a, b], COL.yellow, 20);
    for (let i = -14; i <= 14; i += 7) { const m = p(Le * U + i); W4.line(c, [[m[0] - nx * 8, m[1] - ny * 8], [m[0] + nx * 8, m[1] + ny * 8]], 'rgba(90,70,0,0.55)', 2.4); }
  }
  /* 木板、釘孔、鐵釘、鐵撬；畫兩次：正常大小一次、放大鏡裡一次 */
  function site(c, s) {
    const co = Math.cos(s.tilt), si = Math.sin(s.tilt), r = s.Lr * U, nX = O.x - r * co, top = O.y - r * si - 9;   /* 爪面勾住釘頭下緣 */
    W4.plank(c, 470, O.y, 466, 46);
    c.fillStyle = '#1c1108'; c.fillRect(nX - 3.4, O.y + 1, 6.8, 38);           /* 釘孔 */
    const tip = top + 46;
    c.beginPath(); c.moveTo(nX - 2.6, top); c.lineTo(nX + 2.6, top); c.lineTo(nX + 2.6, tip - 7); c.lineTo(nX, tip); c.lineTo(nX - 2.6, tip - 7); c.closePath();
    c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke(); c.fillStyle = '#dfe8e5'; c.fill(); W4.line(c, [[nX - 1, top], [nX - 1, tip - 8]], '#ffffff', 1.2);
    c.save(); c.translate(O.x, O.y); c.rotate(s.tilt); bar(c, s.Le); c.restore();
    /* 爪子有開叉：釘身從叉縫中露出來，釘頭壓在爪面上 */
    c.fillStyle = '#dfe8e5'; c.fillRect(nX - 1.8, top + 2, 3.6, 10); W4.rr(c, nX - 8, top - 4.5, 16, 5.5, 2); c.fillStyle = '#f6f3ea'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 1.6; c.stroke();
    return { nX, top };
  }

  W4.lever = function (c, s) {
    W4.fit(c, L('鐵撬拔釘：支點在彎角、鐵釘夾在中間 → 第二類槓桿', 'Pry bar: fulcrum at the tip, nail in between'), 24, 28, COL.white, 24, 'left', 912);

    /* ── 左：骨架圖（兩隻力臂照比例） ── */
    const y = 178, fx = 56, ex = 396, lx = fx + (ex - fx) * s.Lr / s.Le;
    W4.text(c, L('先看骨架：支點 → 抗力 → 施力', 'Skeleton: fulcrum → load → effort'), 24, 74, COL.green, 22, 'left');
    c.beginPath(); c.moveTo(fx, y + 9); c.lineTo(fx - 17, y + 40); c.lineTo(fx + 17, y + 40); c.closePath(); c.fillStyle = COL.green; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke();
    W4.steel(c, [[fx - 12, y], [ex + 14, y]], '#e8682c', 13);
    W4.arrow(c, lx, y - 10, lx, y - 52, COL.cyan, 6); W4.text(c, L('丙 抗力', 'C load'), Math.max(lx, 74), y - 70, COL.cyan, 22);
    W4.arrow(c, ex, y - 10, ex, y - 52, COL.yellow, 6); W4.text(c, L('甲 施力', 'A effort'), ex - 4, y - 70, COL.yellow, 22);
    W4.text(c, L('丁 支點', 'D fulcrum'), fx - 32, y + 58, COL.green, 22, 'left');
    const d1 = y + 98, d2 = y + 136;
    W4.dash(c, fx, y + 78, fx, d2 + 8, 'rgba(246,243,234,0.4)'); W4.dash(c, lx, y + 12, lx, d1 + 8, 'rgba(77,210,255,0.6)'); W4.dash(c, ex, y + 12, ex, d2 + 8, 'rgba(255,224,102,0.6)');
    W4.dim(c, fx, d1, lx, d1, COL.cyan); W4.text(c, `L${L('抗', 'r')} = ${s.Lr} cm`, lx + 14, d1, COL.cyan, 22, 'left');
    W4.dim(c, fx, d2, ex, d2, COL.yellow); W4.text(c, `L${L('施', 'e')} = ${s.Le} cm`, (fx + ex) / 2, d2 + 26, COL.yellow, 22);
    W4.text(c, L('抗力夾在中間 ＝ 第二類槓桿（一定省力）', 'Load in the middle = second class'), 24, 382, COL.white, 22, 'left');
    W4.divider(c, 452, 66, 350);

    /* ── 右：真正的鐵撬 ── */
    /* 抬起前的位置留淡影，看得出手走了一大段 */
    const G = [O.x + ux * s.Le * U, O.y + uy * s.Le * U], rot = (X, Y) => { const a = X - O.x, b = Y - O.y, co = Math.cos(s.tilt), si = Math.sin(s.tilt); return [O.x + a * co - b * si, O.y + a * si + b * co]; };
    const n = site(c, s), g = rot(G[0], G[1]);
    c.save(); c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 3; c.beginPath(); c.arc(O.x, O.y, s.Le * U, -Math.PI / 2 - BACK, -Math.PI / 2 - BACK + 0.13); c.stroke(); c.restore();

    /* 施力：垂直於柄 */
    const co = Math.cos(s.tilt), si = Math.sin(s.tilt), vx = nx * co - ny * si, vy = nx * si + ny * co, wx = ux * co - uy * si, wy = ux * si + uy * co;
    const a0 = [g[0] + vx * 12, g[1] + vy * 12], a1 = [g[0] + vx * 76, g[1] + vy * 76];
    W4.line(c, [[g[0] - wx * 30 + vx * 8, g[1] - wy * 30 + vy * 8], [g[0] - wx * 30 + vx * 34, g[1] - wy * 30 + vy * 34], [g[0] + vx * 34, g[1] + vy * 34]], COL.white, 2.6);
    W4.arrow(c, a0[0], a0[1], a1[0], a1[1], COL.yellow, 8);
    const sA = L('甲 施力點', 'A effort'), sF = `F${L('施', 'e')} = ${s.Fe.toFixed(0)} N`, w = Math.max(W4.width(c, sA, 22), W4.width(c, sF, 24)), tx = Math.min(a1[0] + 16, 944 - w), ty = Math.max(a1[1] - (tx < a1[0] + 10 ? 62 : 10), 74);
    W4.text(c, sA, tx, ty, COL.yellow, 22, 'left'); W4.text(c, sF, tx, ty + 30, COL.yellow, 24, 'left');

    /* 丁：支點 */
    c.beginPath(); c.arc(O.x, O.y, 7, 0, W4.TAU); c.fillStyle = COL.green; c.fill(); c.strokeStyle = COL.white; c.lineWidth = 2; c.stroke();
    W4.text(c, L('丁 支點', 'D'), 908, O.y - 46, COL.green, 22); W4.text(c, L('（彎角）', 'fulcrum'), 908, O.y - 18, COL.green, 22);

    /* 丙：放大鏡看鐵釘被帶起來 */
    const Z = { x: 536, y: 200, r: 66, k: 2.7 };
    const ang = Math.atan2(n.top - Z.y, n.nX - Z.x); W4.line(c, [[Z.x + Math.cos(ang) * Z.r, Z.y + Math.sin(ang) * Z.r], [n.nX - 11, n.top - 4]], COL.cyan, 2.5);
    c.save(); c.beginPath(); c.arc(Z.x, Z.y, Z.r, 0, W4.TAU); c.fillStyle = '#17332a'; c.fill(); c.clip();
    c.translate(Z.x, Z.y + 26); c.scale(Z.k, Z.k); c.translate(-n.nX, -O.y); site(c, s); c.restore();
    c.beginPath(); c.arc(Z.x, Z.y, Z.r, 0, W4.TAU); c.strokeStyle = COL.line; c.lineWidth = 8; c.stroke(); c.strokeStyle = COL.cyan; c.lineWidth = 4; c.stroke();
    const zy = Z.y + 26 - (O.y - n.top + 6) * Z.k; W4.arrow(c, Z.x, zy, Z.x, zy - 34, COL.cyan, 6);
    W4.text(c, L('丙 抗力點（鐵釘）', 'C load (nail)'), 466, 292, COL.cyan, 22, 'left'); W4.text(c, `F${L('抗', 'r')} = ${s.Fr} N`, 466, 322, COL.cyan, 22, 'left');

    /* ── 底部：力矩平衡 ── */
    const e = L('施', 'e'), r = L('抗', 'r'), parts = [[`F${e} × L${e} = F${r} × L${r}`, COL.green], [`${s.Fe.toFixed(0)} N × ${s.Le} cm = ${s.Fr} N × ${s.Lr} cm`, COL.white], [L(`省力 ${(s.Le / s.Lr).toFixed(1)} 倍`, `${(s.Le / s.Lr).toFixed(1)}× advantage`), COL.yellow]];
    const ws = parts.map(q => W4.width(c, q[0], 22)), tot = ws[0] + ws[1] + ws[2] + 64; let x = 480 - tot / 2;
    parts.forEach((q, i) => { W4.text(c, q[0], x, 420, q[1], 22, 'left'); x += ws[i] + 32; });
  };
})(window.W4);
