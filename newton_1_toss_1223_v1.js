/* newton_1｜toss：April 在火車上垂直上拋（忽略空氣阻力；慢動作）。球在她前方的手掌上出手。
   步 1 車停著；步 2 車等速、鏡頭跟著車；步 3 同一次拋擲、鏡頭固定在月台；步 4 拋出後火車加速，球水平速度不變 → 落在她後面的長桌上。
   球：x＝V t、y＝v0 t−½gt²；手（和車）：等速時 V t，加速時 V t＋½at²。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, W = 470, GY = 452, TOP = 104, SILL = 366, HANDY = SILL - 18, BR = 13, T = 2.4, HH = 158, g = 8 * HH / (T * T), v0 = g * T / 2, V = 150;
  const AX = 210, HDX = 84, AH = 190;                                    /* April 中心、手掌相對她的位置 */
  const HAND = 'assets/hands/hands_1128_v1/hold_flat_side.png'; N1.img(HAND);
  const hgt = t => (t < 0 || t > T ? 0 : v0 * t - 0.5 * g * t * t);

  function hand(c, x) { const m = N1.img(HAND), k = 0.135; if (m) c.drawImage(m, x - 430 * k, HANDY + 1 - PALM * k, 800 * k, 800 * k); }
  const PALM = 372;
  /* 車廂：先畫背後（車窗、車壁）與 April，再畫近側車板 */
  function car(c, x, dist, scroll) {
    c.fillStyle = '#d8e3e2'; W5.rr(c, x, TOP, W, GY - 30 - TOP, 20); c.fill(); c.strokeStyle = '#59646b'; c.lineWidth = 3; c.stroke();
    c.save(); W5.rr(c, x + 18, TOP + 20, W - 36, SILL - TOP - 20, 10); c.clip(); const s = c.createLinearGradient(0, TOP, 0, SILL); s.addColorStop(0, '#2f5563'); s.addColorStop(1, '#3f6d74'); c.fillStyle = s; c.fillRect(x, TOP, W, SILL - TOP);
    hills(c, scroll, SILL); c.restore();
    c.strokeStyle = '#59646b'; c.lineWidth = 3; W5.rr(c, x + 18, TOP + 20, W - 36, SILL - TOP - 20, 10); c.stroke();
    hand(c, x + AX + HDX); c.save(); c.beginPath(); c.rect(x, 0, W, SILL); c.clip(); N1.april(c, x + AX, SILL + 58, AH); c.restore();
    c.fillStyle = '#d9a566'; c.fillRect(x + 8, SILL, W - 16, 10); c.fillStyle = '#a9763f'; c.fillRect(x + 8, SILL + 10, W - 16, 4);
    c.fillStyle = '#d8e3e2'; c.fillRect(x + 2, SILL + 14, W - 4, GY - 48 - SILL); c.fillStyle = COL.green; c.fillRect(x + 2, SILL + 26, W - 4, 8);
    c.fillStyle = '#59646b'; c.fillRect(x + 20, GY - 32, W - 40, 8);
    [0.16, 0.3, 0.7, 0.84].forEach(q => N1.wheel(c, x + W * q, GY - 18, 18, dist / 18));
  }
  function hills(c, off, y) {
    const P = 170; for (let i = Math.floor((off - 90) / P); i * P - off < 1050; i++) { const x = i * P - off; c.fillStyle = '#4d6b52'; c.fillRect(x - 4, y - 100, 8, 100); c.fillStyle = '#3c8a63'; [[0, 128, 34], [-20, 104, 26], [20, 104, 26]].forEach(q => { c.beginPath(); c.arc(x + q[0], y - q[1], q[2], 0, 7); c.fill(); }); }
  }
  function track(c, off) { N1.floor(c, 0, 960, GY, { h: 7 }); c.fillStyle = '#6f4a25'; for (let i = Math.floor(off / 44); i * 44 - off < 960; i++) c.fillRect(i * 44 - off, GY + 7, 24, 8); }
  const ball = (c, x, h, a) => N1.ball(c, x, HANDY - BR - h, BR, COL.red, a);
  function trail(c, X, t) { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3.5; c.setLineDash([9, 7]); c.beginPath(); for (let i = 0; i <= 50; i++) { const q = t * i / 50, y = HANDY - BR - hgt(q); if (i) c.lineTo(X(q), y); else c.moveTo(X(q), y); } c.stroke(); c.restore(); }

  function inside(c, s, V0) {
    const n = s.n, x = 245, t0 = 1.6, t = s.u - t0, tt = Math.max(0, Math.min(t, T)), end = Math.min(s.u, t0 + T + 2.2), off = V0 * end, bx = x + AX + HDX;
    track(c, off); if (V0) hills(c, off, GY - 2); car(c, x, off, off); trail(c, () => bx, tt);
    [0.4, 0.8, 1.2].forEach(q => { if (t > q) ball(c, bx, hgt(q), 0.35); });
    ball(c, bx, hgt(tt));
    if (V0) { N1.force(c, x + W + 26, 262, 86, 0, N1.VEL, L('車速', 'Train'), {}); }
    const e = N1.fin(s, n, t0 + T + 0.3); N1.T(c, e, L('直上直下', 'Up and down'), bx + 26, 176, COL.yellow, 24, 'left');
    N1.T(c, 1, V0 ? L('車內看', 'Inside view') : L('火車停著', 'Train at rest'), 24, 96, COL.white, 24, 'left');
  }
  function step1(c, s) {
    inside(c, s, 0); N1.title(c, 1, L('火車停著，把球垂直上拋', 'Train at rest: toss the ball straight up'));
    N1.caption(c, N1.fin(s, 1, 4.5), L('球直上直下，落回她手上', 'Up and down, back into her hand'));
  }
  function step2(c, s) {
    inside(c, s, V); N1.title(c, 1, L('火車等速前進，再拋一次', 'Constant velocity: toss it again'));
    N1.caption(c, N1.fin(s, 2, 4.5), L('還是直上直下，落回她手上', 'Still straight up and down, back into her hand'));
  }
  function outside(c, s, V0, A, T0) {
    const n = s.n, x0 = 16, t0 = 1.0, t = N1.run(s, n, t0, T0), S = q => V0 * q + 0.5 * A * q * q, x = x0 + S(t), h0 = x0 + AX + HDX, hx = q => h0 + S(q), bx = q => h0 + V0 * q;
    track(c, 0); hills(c, 60, GY - 2); car(c, x, S(t), 60 + x);
    return { t, x, hx, bx, t0 };
  }
  function step3(c, s) {
    const o = outside(c, s, V, 0, T);
    trail(c, o.bx, o.t);
    for (let i = 0; i <= 6; i++) { const q = i * 0.4; if (o.t >= q - 1e-6) { N1.dash(c, o.bx(q), HANDY - BR - hgt(q) + 14, o.bx(q), HANDY + 8, COL.white, { a: 0.8, dash: [5, 5], lw: 2 }); if (i < 6) ball(c, o.bx(q), hgt(q), 0.5); N1.dot(c, o.hx(q), HANDY + 12, N1.VEL, { r: 5 }); } }
    ball(c, o.bx(o.t), hgt(o.t));
    N1.T(c, 1, L('月台上看', 'Platform view'), 24, 84, COL.white, 24, 'left');
    N1.T(c, N1.fin(s, 3, 3.7), L('拋物線', 'Parabola'), o.bx(T / 2), 148, COL.yellow, 24);
    N1.T(c, N1.fin(s, 3, 4.0), L('青點是手的位置：球一直在手的正上方', 'Blue dots mark her hand: right below the ball'), 580, 84, N1.VEL, 22);
    N1.title(c, 1, L('同一次拋球，從月台看', 'The same toss, seen from the platform'));
    N1.caption(c, N1.fin(s, 3, 4.8), L('球和手水平方向走得一樣快', 'Ball and hand move equally fast horizontally'), null, 509);
  }
  function step4(c, s) {
    /* 長桌面比手掌低，落到桌面的時間由二次式解出 */
    const V4 = 96, drop = SILL - HANDY, TL = (v0 + Math.sqrt(v0 * v0 + 2 * g * drop)) / g, A = 2 * 192 / (TL * TL), o = outside(c, s, V4, A, TL), t = o.t;
    const y = q => HANDY - BR - (v0 * q - 0.5 * g * q * q);
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3.5; c.setLineDash([9, 7]); c.beginPath(); for (let i = 0; i <= 50; i++) { const q = t * i / 50; if (i) c.lineTo(o.bx(q), y(q)); else c.moveTo(o.bx(q), y(q)); } c.stroke(); c.restore();
    [0, 0.8, 1.6].forEach(q => { if (t > q) N1.ball(c, o.bx(q), y(q), BR, COL.red, 0.4); });
    N1.ball(c, o.bx(t), y(t), BR, COL.red);
    const e = N1.fin(s, 4, o.t0 + TL + 0.2);
    N1.gap(c, o.bx(t), o.hx(t), GY + 23, L('落後', 'behind'), { a: e, col: ink, size: 22 });
    const sp = V4 + A * t; if (t > 0.05) N1.vec(c, 850, 84, Math.min(100, sp * 0.36), 0, N1.VEL, { lw: 7 });
    N1.T(c, 1, L('月台上看', 'Platform view'), 24, 84, COL.white, 24, 'left');
    N1.T(c, N1.fin(s, 4, 1.4), L('火車越來越快', 'The train speeds up'), 836, 84, N1.VEL, 22, 'right');
    N1.T(c, e, L('球的水平速度不變', 'Ball: same horizontal velocity'), 24, GY + 28, COL.yellow, 22, 'left');
    N1.title(c, 1, L('拋出後，火車開始加速', 'After the toss, the train speeds up'));
    N1.caption(c, N1.fin(s, 4, 4.8), L('火車和 April 超前了，球落在她後面', 'Train and April pull ahead; the ball lands behind her'), null, 511);
  }
  const ink = COL.yellow;
  W5.register('n1toss', { canvas: 'cvs-n1toss', steps: [6.5, 6.5, 7, 7], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
