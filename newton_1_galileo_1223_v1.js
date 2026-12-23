/* newton_1｜galileo：伽利略理想斜面（無摩擦，球用滑的）。左斜面 40° 固定，右斜面 60°→32°→20°→水平。
   沿斜面加速度＝g·sinθ；底部速率 √(2gh)，所以每次都爬到同一高度 h。步 4 鏡頭跟著球走，殘影每 0.4 秒一個。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, GY = 418, HH = 210, g = 380, A0 = 40 * Math.PI / 180, XB = 318, FLAT = 56, R = 15;
  const VB = Math.sqrt(2 * g * HH), XT = XB - HH / Math.tan(A0), XR = XB + FLAT, RED = COL.red;
  const T1 = VB / (g * Math.sin(A0)), XL = XB + R * Math.tan(A0 / 2);      /* 球心走的折線：和斜面平行、相距 R */
  const DEG = [60, 32, 20.5, 0], TH = DEG.map(d => d * Math.PI / 180);
  const xr = th => XR - R * Math.tan(th / 2), T2 = th => (xr(th) - XL) / VB;

  /* 球心位置；b.h＝球心比最低處高多少 */
  function pos(t, th) {
    let x, h;
    if (t < T1) { const q = 0.5 * g * Math.sin(A0) * t * t; x = XL - (HH / Math.tan(A0)) + q * Math.cos(A0); h = HH - q * Math.sin(A0); }
    else if (!th || t < T1 + T2(th)) { x = XL + VB * (t - T1); h = 0; }
    else { const u = Math.min(t - T1 - T2(th), VB / (g * Math.sin(th))), q = VB * u - 0.5 * g * Math.sin(th) * u * u; x = xr(th) + q * Math.cos(th); h = q * Math.sin(th); }
    return { x, y: GY - R - h };
  }
  const total = th => T1 + T2(th) + VB / (g * Math.sin(th));

  function ramp(c, th, a, solid) {
    const ext = 1.1, x1 = XR + HH * ext / Math.tan(th), y1 = GY - HH * ext;
    N1.withA(c, a, () => {
      if (solid) { const gr = c.createLinearGradient(0, y1, 0, GY); gr.addColorStop(0, '#5d7f8c'); gr.addColorStop(1, '#2d4a50'); c.fillStyle = gr; c.beginPath(); c.moveTo(XR, GY); c.lineTo(x1, y1); c.lineTo(x1, GY); c.closePath(); c.fill(); }
      c.strokeStyle = solid ? '#e3f6fc' : COL.dim; c.lineWidth = solid ? 4 : 2.5; if (!solid) c.setLineDash([8, 7]);
      c.beginPath(); c.moveTo(XR, GY); c.lineTo(x1, y1); c.stroke();
    });
  }
  function left(c) {
    const e = 1.1, x0 = XB - HH * e / Math.tan(A0), y0 = GY - HH * e, gr = c.createLinearGradient(0, y0, 0, GY); gr.addColorStop(0, '#5d7f8c'); gr.addColorStop(1, '#2d4a50');
    c.fillStyle = gr; c.beginPath(); c.moveTo(XB, GY); c.lineTo(x0, y0); c.lineTo(x0, GY); c.closePath(); c.fill();
    c.strokeStyle = '#e3f6fc'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(XB, GY); c.stroke();
  }

  W5.register('n1galileo', {
    canvas: 'cvs-n1galileo', steps: [6, 6.5, 7.5, 7.5],
    draw(c, s) {
      N1.board(c);
      const n = s.n, th = TH[n - 1], t = N1.run(s, n, 0.8, n < 4 ? total(th) : T1 + 4.4), b = pos(t, th);
      const cam = n === 4 ? Math.max(0, b.x - 700) : 0, done = n < 4 ? W5.ease((s.u - 0.8 - total(th)) / 0.5) : 0;
      c.save(); c.translate(-cam, 0);
      const gr = c.createLinearGradient(0, GY, 0, GY + 34); gr.addColorStop(0, '#5d7f8c'); gr.addColorStop(1, '#2d4a50'); c.fillStyle = gr; c.fillRect(cam, GY, 960, 34); c.fillStyle = '#e3f6fc'; c.fillRect(cam, GY - 1, 960, 4);
      if (n === 4) { c.fillStyle = 'rgba(227,246,252,0.35)'; for (let x = Math.floor(cam / 80) * 80; x < cam + 1040; x += 80) c.fillRect(x, GY + 12, 3, 12); }
      left(c); for (let i = 0; i < n - 1 && i < 3; i++) ramp(c, TH[i], n === 4 ? 0.55 : 0.8, false);
      if (n < 4) ramp(c, th, 1, true);
      /* 每次爬到的最高點 */
      for (let i = 0; i < Math.min(n - 1, 3); i++) { const q = pos(99, TH[i]); N1.ball(c, q.x, q.y, R, RED, 0.38); }
      const st = pos(0, th); N1.ball(c, st.x, st.y, R, RED, 0.38);
      if (n === 4) for (let k = 0; T1 + k * 0.4 < t - 0.01; k++) N1.ball(c, XL + VB * k * 0.4, GY - R, R, RED, 0.42);
      N1.ball(c, b.x, b.y, R, RED);
      c.restore();
      /* 原來的高度 */
      const hy = GY - R - HH; N1.dash(c, 0, hy, 960, hy, COL.yellow, { a: 0.9 });
      if (n < 4) {
        N1.vec(c, 30, GY - R, 0, -(HH - 4), COL.yellow, { lw: 3 }); N1.dash(c, 14, GY - R, 52, GY - R, COL.yellow, { dash: [5, 4] }); N1.T(c, 1, 'h', 46, GY - HH / 2, COL.yellow, 28, 'left');
        N1.T(c, 1, L('原來的高度', 'Starting height'), XT + 60, hy - 20, COL.yellow, 22, 'left');
        const e = pos(99, th); N1.T(c, done, L('爬回同高度', 'Same height'), n === 1 ? e.x + 74 : e.x - 26, hy - (n === 1 ? 20 : 26), COL.white, 22, n === 1 ? 'left' : 'right');
        N1.gap(c, XR, e.x, GY + 54, [L('近', 'Near'), L('比較遠', 'Farther'), L('更遠', 'Even farther')][n - 1], { a: done, col: N1.VEL });
      } else {
        N1.T(c, W5.clamp01((cam - 250) / 80), L('原來的高度 h', 'Starting height h'), 936, hy - 20, COL.yellow, 22, 'right');
        if (t > T1) N1.force(c, b.x - cam, b.y - 40, 110, 0, N1.VEL, L('速度不變', 'Constant velocity'), {});
        const a = N1.fin(s, 4, 0.8 + T1 + 2.4); N1.T(c, a, L('相同時間，走一樣遠', 'Equal times, equal distances'), 380, GY + 51, COL.white, 22);
      }
      N1.T(c, 1, L('理想：沒有摩擦力', 'Ideal: no friction'), 24, 88, COL.dim, 22, 'left');
      N1.title(c, 1, [L('右邊很陡：爬回一樣高', 'Steep ramp: back to the same height'), L('放緩：一樣高，但走得更遠', 'Gentler: same height, farther away'), L('更緩：一樣高，又更遠', 'Gentler still: even farther'), L('放平：到不了 h，就一直走', 'Level: never reaches h, never stops')][n - 1]);
      N1.caption(c, N1.fin(s, n, n < 4 ? 0.8 + total(th) + 0.3 : 5.8), [L('陡的斜面，很快就回到高度 h', 'On a steep ramp it soon regains height h'), L('斜面放緩，要走更遠才到高度 h', 'A gentler ramp takes a longer path to height h'), L('越平緩，走得越遠', 'The gentler the ramp, the farther it goes'), L('水平面上，球一直等速直線前進', 'On a level surface it keeps going, straight and steady')][n - 1]);
    }
  });
})();
