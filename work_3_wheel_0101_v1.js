/* work_3 分頁三：等速率摩天輪（只畫一格）。車廂吊在輪緣的轉軸上，永遠保持直立；乘客用 newton_2_march 的 N2M。
   三條能量條共用同一比例尺（K＝0.3、U＝0～1、E＝K＋U），所以上緣的黃＋橘永遠和綠條一樣長。 */
(function (W) {
  'use strict';
  const { C, TAU } = W, cx = 236, cy = 144, R = 100, GY = 306;
  const HUE = ['', '#c56b5b', '#c9a24a', '#6aa37a', '#5d86b5', '#a86fa0', '#c98350', '#4f9c9c'];
  function cabin(c, x, y, i) {           /* 一般車廂 */
    c.fillStyle = C.steelD; c.fillRect(x - 2, y, 4, 12);
    c.fillStyle = HUE[i]; c.beginPath(); c.moveTo(x - 23, y + 19); c.quadraticCurveTo(x, y + 2, x + 23, y + 19); c.closePath(); c.fill();
    c.fillStyle = 'rgba(190,225,235,.16)'; c.fillRect(x - 18, y + 19, 36, 14); c.fillStyle = C.steelD; c.fillRect(x - 19, y + 19, 3, 15); c.fillRect(x + 16, y + 19, 3, 15);
    c.fillStyle = HUE[i]; W.rr(c, x - 21, y + 32, 42, 17, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - 18, y + 34, 36, 3);
  }
  function hero(c, x, y, t) {            /* 亮青色車廂＋乘客 */
    W.glow(c, x, y + 32, 58, '77,210,255', .38);
    c.fillStyle = C.steel; c.fillRect(x - 2.5, y, 5, 10);
    c.fillStyle = 'rgba(77,210,255,.16)'; c.fillRect(x - 27, y + 12, 54, 38); c.fillStyle = '#1c6f8e'; W.rr(c, x - 27, y + 26, 8, 28, 3); c.fill();
    if (window.N2M) {
      c.save(); c.beginPath(); c.rect(x - 30, y + 4, 60, 56); c.clip();
      N2M.draw(c, { x: x - 5, y: y + 99, sc: .34, shadow: false, hem: 1, hip: [0, -117], lean: -.03, curve: .05, head: -.04, footN: { at: [44, -62], a: 0 }, footF: { at: [52, -62], a: 0 },
        handN: N2M.loose(42, -126, .1), handF: N2M.loose(48, -132, .1, true), face: 'smile', gaze: [.4, -.1], blink: N2M.blink(t) });
      c.restore();
    }
    c.fillStyle = C.v; c.beginPath(); c.moveTo(x - 31, y + 14); c.quadraticCurveTo(x, y - 4, x + 31, y + 14); c.closePath(); c.fill();
    c.fillRect(x - 28, y + 13, 3.5, 40); c.fillRect(x + 24.5, y + 13, 3.5, 40);
    W.rr(c, x - 29, y + 48, 58, 15, 6); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  W.wheel = function (c, o) {
    W.bg(c); const A = o.angle, T = A / 1.5, px = i => cx + R * Math.cos(A + i * TAU / 8), py = i => cy + R * Math.sin(A + i * TAU / 8);
    /* 地面 */
    c.fillStyle = '#24483a'; c.fillRect(0, GY, 442, 14); c.fillStyle = '#4c8a6c'; c.fillRect(0, GY, 442, 3);
    /* 高度刻度 h：最低點 → 現在的高度 */
    const hy = py(0) + 32, h0 = cy + R + 32, h1 = cy - R + 32;
    W.dash(c, 22, h0, 212, h0, C.dim, 2, .55); W.dash(c, 22, h1, 212, h1, C.dim, 2, .55); W.dash(c, 40, hy, px(0) - 34, hy, C.U, 2.5);
    /* 塔架、馬達與傳動皮帶（在輪子後面） */
    W.line(c, [[cx - 62, GY], [cx, cy], [cx + 62, GY]], '#5d7380', 11); W.line(c, [[cx - 62, GY], [cx, cy], [cx + 62, GY]], '#a9bbc3', 5); W.line(c, [[cx - 38, cy + 100], [cx + 38, cy + 100]], '#8397a0', 5);
    const mx = 404, my = 262, dx = mx - cx, dy = my - cy, dl = Math.hypot(dx, dy), nx = -dy / dl, ny = dx / dl;
    [1, -1].forEach(s => W.line(c, [[cx + nx * 15 * s, cy + ny * 15 * s], [mx + nx * 9 * s, my + ny * 9 * s]], '#c9a24a', 3));
    /* 輪圈與輻條（雙圈＋桁架） */
    c.lineCap = 'round'; for (let i = 0; i < 8; i++) { W.line(c, [[cx, cy], [px(i), py(i)]], i ? '#93a8b0' : C.v, i ? 3 : 4); }
    [[R, 5, '#dfe9ec'], [R - 12, 2.5, '#93a8b0']].forEach(q => { c.beginPath(); c.arc(cx, cy, q[0], 0, TAU); c.lineWidth = q[1]; c.strokeStyle = q[2]; c.stroke(); });
    c.strokeStyle = '#7e939b'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 32; i++) { const a = A + i * TAU / 32, r = i % 2 ? R : R - 12; const X = cx + r * Math.cos(a), Y = cy + r * Math.sin(a); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
    c.fillStyle = '#5d7380'; c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill(); c.strokeStyle = '#dfe9ec'; c.lineWidth = 3; c.stroke();
    /* 馬達：皮帶輪與輪軸同步 */
    c.fillStyle = '#3f525e'; W.rr(c, mx - 36, my - 2, 72, GY - my + 2, 6); c.fill(); c.strokeStyle = C.K; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8397a0'; c.beginPath(); c.arc(mx, my, 11, 0, TAU); c.fill(); const ma = A * 15 / 9; W.line(c, [[mx - 8 * Math.cos(ma), my - 8 * Math.sin(ma)], [mx + 8 * Math.cos(ma), my + 8 * Math.sin(ma)]], '#17332a', 3);
    W.text(c, W.L('馬達', 'Motor'), mx, my + 27, C.K);
    /* 車廂：吊在轉軸下方、保持直立 */
    for (let i = 1; i < 8; i++) { cabin(c, px(i), py(i), i); }
    const X = px(0), Y = py(0), ca = Math.cos(A), sa = Math.sin(A); hero(c, X, Y, T);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(px(i), py(i), 4, 0, TAU); c.fill(); }
    W.pill(c, W.L('乘客', 'Rider'), X - ca * 74, Y + 32 - sa * 52, C.v);
    if (h0 - hy > 14) W.arrow(c, 40, h0, 40, hy, C.U, 5, 14); W.text(c, h0 - hy > 14 ? 'h' : 'h = 0', h0 - hy > 14 ? 22 : 48, h0 - hy > 14 ? (h0 + hy) / 2 : h0 - 18, C.U);
    /* 能量面板：同一比例尺 */
    const u = (1 - sa) / 2, k = .3, x = 462, w = 284, f = 1 / 1.3;
    c.fillStyle = 'rgba(11,26,21,.78)'; W.rr(c, 450, 8, 306, 304, 14); c.fill();
    W.text(c, W.L('動能 K (定速固定)', 'Kinetic K (Const)'), x, 30, C.K, 22, 'left'); W.bar(c, x, 46, w * k * f, 22, 1, C.K);
    W.text(c, W.L('位能 U (隨高升降)', 'Potential U (Varying)'), x, 94, C.U, 22, 'left'); W.bar(c, x, 110, w * f, 22, u, C.U);
    W.text(c, W.L('總力學能 E (變動)', 'Mechanical E (Changing)'), x, 158, C.E, 22, 'left'); W.total(c, x, 174, w, 36, [[k * f, C.K], [u * f, C.U]], '', (k + u) * f);
    const w1 = W.L('⚠️ 總和 E 持續變動', '⚠️ E varies'), w2 = W.L('➔ 不守恆', '➔ Non-conserved');
    W.text(c, w1, x, 240, C.Ue, 22, 'left'); W.text(c, w2, x + 32, 270, C.Ue, 24, 'left');
  };
})(window.W3);
