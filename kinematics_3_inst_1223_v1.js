/* kinematics_3｜inst：時間區間越縮越短，平均加速度就變成 t＝2 s 那一刻的瞬時加速度。
   全部數值由同一個函式算：v(t)＝12t−1.8t²＋0.1t³（示意；加速度越來越小的起跑），x(t) 是它的積分。
   以 2 s 為中心、半寬 h 的平均加速度＝6＋0.1h²，所以 h 越小越接近 6 m/s²。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, YA = K3.ACC, YV = K3.VEL, lerp = W5.lerp, ease = W5.ease;
  const vt = t => 12 * t - 1.8 * t * t + 0.1 * t * t * t, xt = t => 6 * t * t - 0.6 * t * t * t + 0.025 * t * t * t * t;
  const TT = 6, TC = 2, GO = { x: 88, y: 450, w: 430, h: 232, tmax: TT, tstep: 1, ymax: 30, ystep: 10 };
  const RX = 84, RY = 140, PX = 6.4, CX = t => RX + xt(t) * PX;
  const AT = (vt(TC + 1e-4) - vt(TC - 1e-4)) / 2e-4;                       /* 瞬時加速度：極短區間的平均 */

  /* 表格每一列＝一個區間；step／at＝第幾步第幾秒出現 */
  const ROWS = [[0, 6, 1, 5.7], [0, 4, 2, 1.4], [1, 3, 2, 5.2], [1.5, 2.5, 3, 2.1], [1.9, 2.1, 3, 5.3]];

  /* 目前的區間 [t1,t2] */
  function span(s) {
    if (s.n === 1) return [0, 6];
    const h = s.n === 2 ? lerp(2, 1, ease((s.u - 3.4) / 1.4)) : s.n === 3 ? lerp(lerp(1, 0.5, ease((s.u - 0.6) / 1.2)), 0.1, ease((s.u - 3.6) / 1.4)) : lerp(0.1, 0, ease((s.u - 0.8) / 1.4));
    return [TC - h, TC + h];
  }

  function road(c, s, t1, t2) {
    const t = s.n === 1 ? K3.run(s, 1, 0.6, TT, 1.5) : TC;
    K3.road(c, 0, 960, RY, { h: 16 });
    if (s.n === 1) {
      for (let q = 0; q <= TT; q++) if (t >= q) K3.dot(c, CX(q), RY + 8, K3.RED, { r: 6, pop: (s.u - 0.6 - q / 1.5) / 0.4 });
    } else {                                                              /* 區間對應到路上的哪一段 */
      c.save(); c.strokeStyle = YA; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(CX(t1), RY + 8); c.lineTo(CX(t2), RY + 8); c.stroke(); c.restore();
      K3.dot(c, CX(t1), RY + 8, YA, { r: 6 }); K3.dot(c, CX(t2), RY + 8, YA, { r: 6 });
      K3.T(c, 1, 't ＝ 2 s', CX(TC) + 52, RY - 44, COL.white, 22, 'left');
    }
    K3.car(c, CX(t), RY, { len: 92, col: K3.RED, dist: CX(t) - RX });
    return t;
  }

  /* 割線（畫到端點外一點，區間很短時仍看得到方向） */
  function secant(c, G, t1, t2, a, col, half) {
    const m = (t1 + t2) / 2, h = (t2 - t1) / 2, k = h > 1e-3 ? (vt(t2) - vt(t1)) / (t2 - t1) : AT, v0 = h > 1e-3 ? vt(t1) + k * h : vt(m), H = Math.max(h, half);
    K3.plot(c, G, q => v0 + k * (q - m), Math.max(0, m - H), m + H, col, { lw: 4.5, a });
  }

  function lens(c, G, a, t1, t2) {
    if (a <= 0.02) return;
    const x = 425, y = 366, r = 76, M = 8, px = G.X(TC), py = G.Y(vt(TC));
    K3.withA(c, a, () => {
      c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 12, 0, W5.TAU); c.moveTo(px + 11, py + 5); c.lineTo(x - r * 0.93, y - r * 0.36); c.stroke();
      c.save(); c.beginPath(); c.arc(x, y, r, 0, W5.TAU); c.fillStyle = '#0b1a15'; c.fill(); c.clip();
      const Z = { X: t => x + (G.X(t) - px) * M, Y: v => y + (G.Y(v) - py) * M };
      K3.plot(c, Z, vt, TC - 0.2, TC + 0.2, YV, { lw: 10 }); secant(c, Z, t1, t2, 1, YA, 0.2);
      K3.pt(c, Z, t1, vt(t1), YA); K3.pt(c, Z, t2, vt(t2), YA); c.restore();
      c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, W5.TAU); c.stroke();
      K3.T(c, 1, L('放大 8 倍', '8× zoom'), x, y - r - 17, COL.white, 22);
    });
  }

  function table(c, s) {
    const X = 596, Y = 186, W = 340, c1 = X + 58, c2 = X + 166, c3 = X + 278, y0 = Y + 60, dy = 37;
    K3.panel(c, X, Y, W, 284);
    K3.T(c, 1, 'Δt (s)', c1, Y + 26, COL.white, 22); K3.T(c, 1, 'Δv (m/s)', c2, Y + 26, YV, 22); K3.T(c, 1, 'a (m/s²)', c3, Y + 26, YA, 22);
    let last = -1; ROWS.forEach((q, i) => { if (K3.fin(s, q[2], q[3]) > 0.5) last = i; });
    const inst = K3.fin(s, 4, 3); if (inst > 0.5) last = 5;
    ROWS.forEach((q, i) => {
      const f = K3.fin(s, q[2], q[3]), dt = q[1] - q[0], dv = vt(q[1]) - vt(q[0]), y = y0 + 6 + i * dy;
      if (i === last) K3.withA(c, f, () => { c.fillStyle = 'rgba(255,224,102,0.16)'; W5.rr(c, X + 8, y - 17, W - 16, 34, 8); c.fill(); });
      K3.T(c, f, K3.num(dt, 1), c1, y, COL.white, 24, 'center', true); K3.T(c, f, K3.num(dv, 2), c2, y, YV, 24, 'center', true); K3.T(c, f, K3.num(dv / dt, 2), c3, y, YA, 24, 'center', true);
    });
    K3.withA(c, inst, () => {
      const y = y0 + 6 + 5 * dy; c.fillStyle = 'rgba(255,224,102,0.22)'; W5.rr(c, X + 8, y - 17, W - 16, 36, 8); c.fill();
      K3.T(c, 1, L('極短 → 那一刻', 'Tiny → an instant'), X + 22, y + 1, COL.white, 22, 'left'); K3.T(c, 1, K3.num(AT, 2), c3, y + 1, YA, 26, 'center', true);
    });
  }

  W5.register('k3inst', {
    canvas: 'cvs-k3inst', steps: [8, 8.5, 9, 8.5],
    draw(c, s) {
      K3.board(c);
      const n = s.n, sp = span(s), t1 = sp[0], t2 = sp[1], dt = t2 - t1, t = road(c, s, t1, t2);
      const G = K3.graph(c, Object.assign({ yl: L('速度 v (m/s)', 'Velocity v (m/s)'), xl: 't (s)', xlab: 'end' }, GO));
      const show = n === 1 ? K3.fin(s, 1, 4.9) : n === 2 ? K3.fin(s, 2, 0.4) : 1;
      const tri = show * (n < 3 ? 1 : n === 3 ? 1 - ease((s.u - 0.2) / 0.5) : 0);
      /* 區間色帶與 Δt、Δv 兩條邊 */
      K3.withA(c, show * 0.13, () => { c.fillStyle = YA; c.fillRect(G.X(t1), GO.y - GO.h, Math.max(2, G.X(t2) - G.X(t1)), GO.h); });
      K3.withA(c, tri, () => {
        const xa = G.X(t1), xb = G.X(t2), ya = G.Y(vt(t1)), yb = G.Y(vt(t2));
        c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeStyle = COL.white; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, ya); c.stroke();
        c.strokeStyle = YV; c.beginPath(); c.moveTo(xb, ya); c.lineTo(xb, yb); c.stroke(); c.setLineDash([]);
        const full = t2 > 5;
        K3.T(c, 1, 'Δt ＝ ' + K3.num(dt, 1), full ? (xa + xb) / 2 : xb + 12, ya - 18, COL.white, 22, full ? 'center' : 'left');
        K3.T(c, 1, 'Δv ＝ ' + K3.num(vt(t2) - vt(t1), 1), full ? xb - 12 : xb + 12, full ? G.Y(12) : (ya + yb) / 2, YV, 22, full ? 'right' : 'left');
      });
      K3.plot(c, G, vt, 0, t, YV, { lw: 5 }); if (n > 1) K3.plot(c, G, vt, 0, TT, YV, { lw: 5 });
      const tan = n === 4 ? K3.fin(s, 4, 2.3) : 0;
      secant(c, G, t1, t2, show, YA, n === 1 ? 0 : n === 2 ? 1.2 : 1.6);
      if (n === 1 && show < 0.5) K3.pt(c, G, t, vt(t), K3.RED);
      const r = dt < 0.5 ? 5 : 7; K3.pt(c, G, t1, vt(t1), YA, { r, a: show }); K3.pt(c, G, t2, vt(t2), YA, { r, a: show });
      lens(c, G, n === 3 ? K3.fin(s, 3, 5.4) : n === 4 ? 1 - ease((s.u - 0.2) / 0.5) : 0, t1, t2);
      if (tan) {
        const px = G.X(TC), py = G.Y(vt(TC));
        K3.withA(c, tan, () => { c.setLineDash([6, 6]); c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px, GO.y); c.stroke(); c.setLineDash([]); W5.glow(c, px, py, 30, YA, 0.55); });
        K3.pt(c, G, TC, vt(TC), YA, { r: 8, a: tan });
        K3.T(c, tan, L('切線：只碰到這一點', 'Tangent: one point only'), px + 22, py + 32, YA, 22, 'left');
        K3.P(c, K3.fin(s, 4, 3.6), L('t ＝ 2 s 時 a ＝ ', 'At t = 2 s, a = ') + K3.num(AT, 0) + ' m/s²', px + 158, py + 88, YA, 24);
      }
      table(c, s);
      K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left'); K3.clock(c, 826, 42, t, { max: 10 });
      const T = [L('整段路的平均加速度', 'Average over the whole trip'), L('把區間縮短，圍住 2 s', 'Shrink the interval around 2 s'), L('再縮短：線幾乎貼著曲線', 'Shorter: line hugs the curve'), L('縮到極短：割線變成切線', 'Tiny interval: secant → tangent')];
      K3.title(c, 1, T[n - 1]);
      const C = [[6.4, L('平均 4.8 m/s²，但看不出 2 s 那一刻是多少', 'Average 4.8 m/s², but what about the moment at 2 s?')], [6, L('割線的斜率 ＝ Δv ÷ Δt ＝ 這段時間的平均加速度', 'Slope of the secant = Δv ÷ Δt = average acceleration')],
        [6.4, L('區間越短，平均加速度越接近一個固定的數', 'The shorter the interval, the closer a gets to one value')], [4.6, L('極短時間內的平均加速度 ＝ 瞬時加速度', 'Average over an extremely short time = instantaneous acceleration')]][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), C[1]);
    }
  });
})();
