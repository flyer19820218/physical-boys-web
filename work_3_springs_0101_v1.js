/* work_3 分頁二：水平彈簧、鉛直彈簧（只畫一格；位置與能量比例由 work_3.html 傳進來） */
(function (W) {
  'use strict';
  const { C } = W;
  /* ── 水平：o { t 相位, state } ── */
  W.shm = function (c, o) {
    W.bg(c);
    const cx = 350, amp = 140, x = cx + amp * Math.cos(o.t), sv = -Math.sin(o.t), bw = 70, bh = 64, top = 172, ax = top - 33;
    const U = Math.pow(Math.cos(o.t), 2), K = Math.pow(Math.sin(o.t), 2), m = q => q + bw / 2;
    /* 桌子與牆 */
    W.plank(c, 14, top, 732, 13); c.fillStyle = 'rgba(190,235,255,.35)'; c.fillRect(74, top, 672, 3);
    c.fillStyle = '#51636a'; c.fillRect(14, 46, 46, top - 46); c.strokeStyle = '#2c3b40'; c.lineWidth = 2;
    for (let r = 0; r < 7; r++) { const y = 46 + r * 18; c.strokeRect(14, y, 46, 18); c.beginPath(); c.moveTo(r % 2 ? 29 : 44, y); c.lineTo(r % 2 ? 29 : 44, y + 18); c.stroke(); }
    c.fillStyle = C.steel; W.rr(c, 58, ax - 17, 8, 34, 2); c.fill();
    /* 三個參考位置（對準木塊中心） */
    const at = (p, col, s, on) => { W.dash(c, m(p), 34, m(p), top, col, on ? 3 : 2, on ? 1 : .6); W.text(c, s, m(p), 18, col); };
    at(cx - amp, C.U, '−x', o.t % (2 * Math.PI) > 2.9 && U > .96); at(cx, C.E, 'x = 0', K > .96); at(cx + amp, C.U, '+x', U > .96 && x > cx);
    [cx - amp, cx, cx + amp].forEach(p => { c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,200,165,.55)'; c.lineWidth = 2; W.rr(c, p, top - bh, bw, bh, 6); c.stroke(); c.restore(); });
    /* 彈簧與木塊 */
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(m(x), top + 4, bw * .55, 4, 0, 0, W.TAU); c.fill();
    W.coil(c, 66, ax, x, ax, 11, 19, 4.5, '#bfeaff', '#5fa3bf');
    W.glow(c, m(x), ax, 60, '255,128,64', .22); W.block(c, x, top - bh, bw, bh, W.L('木塊', 'Block'));
    /* 速度 */
    const y = top - bh - 20, a = Math.abs(sv), g = sv < 0 ? -1 : 1;
    if (a < .16) W.pill(c, 'v = 0', m(x) + (x > cx ? 78 : -72), y - 2, C.v);
    else {
      const l = 24 + 62 * a; W.arrow(c, m(x) - g * l / 2, y, m(x) + g * l / 2, y, C.v, 6, 17);
      if (o.state === 'center') W.pill(c, W.L('v 最大', 'v max'), m(x) + g * -110, y, C.v); else W.text(c, 'v', m(x) + g * (l / 2 + 13), y, C.v);
    }
    /* 桌面下：形變提示 */
    const dx = x - cx, mid = (m(cx) + m(x)) / 2;
    if (Math.abs(dx) > 34) {
      W.arrow(c, m(cx), top + 28, m(x), top + 28, C.U, 4, 13); W.line(c, [[m(cx), top + 19], [m(cx), top + 37]], C.E, 3);
      const s = dx > 0 ? W.L('彈簧被拉長', 'stretched') : W.L('彈簧被壓縮', 'compressed');
      W.text(c, s, dx > 0 ? m(cx) - 14 : m(cx) + 14, top + 28, C.U, 22, dx > 0 ? 'right' : 'left');
    } else if (Math.abs(dx) < 6) W.text(c, W.L('彈簧沒有形變', 'no stretch'), m(cx), top + 28, C.E);
    W.rows(c, K, U);
  };

  /* ── 鉛直：o { y 木塊頂端（＝彈簧下端）, state, top, eq, max, free, bottom, rUg, rK, rUe, Fs 彈力 N（向上為正）, Fg } ── */
  W.vspring = function (c, o) {
    W.bg(c);
    const X = 158, y = o.y, H = 42, WW = 62, lx = 212;
    /* 橫梁＋鐵座 */
    W.plank(c, 62, 16, 212, 14); c.fillStyle = C.steelD; W.rr(c, X - 20, 27, 40, 7, 2); c.fill();
    W.text(c, W.L('懸掛支點', 'Support'), 284, 22, C.white, 22, 'left');
    /* 參考線 */
    const ln = (Y, col, s, st) => {
      const on = o.state === st, near = on || (o.state === 'play' && Math.abs(y - Y) < 9);
      if (near) { c.fillStyle = 'rgba(255,255,255,.1)'; W.rr(c, lx - 8, Y - 29, 218, 28, 8); c.fill(); }
      W.dash(c, X + 34, Y, 424, Y, col, near ? 4 : 2, near || o.state === 'play' ? 1 : .55); W.text(c, s, lx, Y - 15, col, 22, 'left', near || o.state === 'play' ? 1 : .6);
    };
    ln(o.max, C.U, W.L('最高轉折 (v=0)', 'Top (v=0)'), 'top'); ln(o.free, C.K, W.L('原長點 (L0)', 'Natural (L₀)'), 'free');
    ln(o.eq, C.v, W.L('平衡位置 (v最大)', 'Equilibrium (Max v)'), 'maxV'); ln(o.bottom, C.Ue, W.L('最低轉折 (v=0)', 'Bottom (v=0)'), 'bottom');
    /* 彈簧：壓縮橘、原長白、拉長粉紅（同原本的顏色規則） */
    const d = y - o.free, col = d > 1 ? '#ff9ccc' : d < -1 ? '#ffb184' : '#f6f3ea', cd = d > 1 ? '#b85a8a' : d < -1 ? '#b8683f' : '#97a39e';
    W.coil(c, X, 33, X, y, 8, 18, Math.max(3.4, Math.min(4.6, (y - 33) / 11)), col, cd);
    W.glow(c, X, y + H / 2, 54, '255,128,64', .22); W.block(c, X - WW / 2, y, WW, H, '2kg');
    /* 兩個力（同一比例尺）：重力固定、彈力隨形變 */
    const S = 1.25, m = y + H / 2, gx = X - WW / 2 - 12, sx = gx - 14, gl = o.Fg * S, sl = -o.Fs * S;
    W.arrow(c, gx, m, gx, Math.min(337, m + gl), C.white, 5, 13); W.text(c, W.L('重力', 'Gravity'), sx - (o.Fs < 0 ? 8 : 0), Math.min(326, m + 19), C.white, 22, 'right');
    if (Math.abs(sl) > 5) { W.arrow(c, o.Fs > 0 ? gx : sx, m, o.Fs > 0 ? gx : sx, m + sl, C.spr, 5, 13); }
    W.text(c, Math.abs(o.Fs) < .6 ? W.L('彈力 0', 'Spring 0') : W.L('彈力', 'Spring'), sx - (o.Fs < 0 ? 8 : 0), m - (o.Fs > 0 ? Math.max(14, -sl * .55) : 14), C.spr, 22, 'right');
    /* 能量面板 */
    const bx = 588, w = 156; c.fillStyle = 'rgba(11,26,21,.78)'; W.rr(c, 440, 44, 314, 258, 14); c.fill();
    const row = (Y, s, f, k) => { W.text(c, s, 578, Y, k, 22, 'right'); W.bar(c, bx, Y - 12, w, 24, f, k); };
    row(76, W.L('重力位能 Ug', 'Gravity Ug'), o.rUg, C.U); row(126, W.L('動能 K', 'Kinetic K'), o.rK, C.K); row(176, W.L('彈力位能 Ue', 'Elastic Ue'), o.rUe, C.Ue);
    c.fillStyle = 'rgba(163,184,176,.4)'; c.fillRect(454, 206, 288, 2);
    W.text(c, W.L('總能 E', 'Total E'), 578, 250, C.E, 22, 'right');
    W.total(c, bx, 226, w, 46, [[o.rUg, C.U], [o.rK, C.K], [o.rUe, C.Ue]], 'E=Ug+K+Ue');
  };
})(window.W3);
