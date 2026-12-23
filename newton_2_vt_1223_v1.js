/* newton_2 ｜ n2vt v–t 圖與合力（4 步）：1 0～4 s 斜率 2　2 4～8 s 斜率 0　3 8～10 s 斜率 −4　4 斜率越陡合力越大
   2 kg 物體：v 0→8、維持 8、8→0 m/s；位移 16、32、8 m，跑道 1 m＝15 px 全程照比例。合力 4 N、0、−8 N，力 1 N＝11 px。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin, seg } = N2;
  const GY = 138, SX = 70, M = 15, x0 = 84, y0 = 430, X = t => x0 + t * 44, Y = v => y0 - v * 24, PX = 590;
  const V = t => (t <= 4 ? 2 * t : t <= 8 ? 8 : 8 - 4 * (t - 8));
  const S = t => (t <= 4 ? t * t : t <= 8 ? 16 + 8 * (t - 4) : 48 + 8 * (t - 8) - 2 * (t - 8) * (t - 8));
  const SEG = [[0, 4, C.a], [4, 8, C.m], [8, 10, '#ff9d5c']];

  function body(c, t, F, a) {
    const cx = SX + S(t) * M;
    A(c, a == null ? 1 : a, () => N2.trolley(c, cx, GY, 78, 36, S(t) * M, '2 kg', { R: 11, size: 22 }));
    if (F) N2.force(c, cx + (F > 0 ? 36 : -36), GY - 46, F * 11, C.net, Math.abs(F) + ' N', { size: 24, ly: -28, a, lx: F > 0 ? cx + 68 : null });
    return cx;
  }
  function graph(c, t) {
    N2.axes(c, { x0, y0, w: 474, h: 218, X, Y, xt: [0, 2, 4, 6, 8, 10], yt: [2, 4, 6, 8], xl: 't (s)', yl: 'v (m/s)' });
    SEG.forEach(q => { if (t > q[0]) { const e = Math.min(t, q[1]); N2.line(c, [[X(q[0]), Y(V(q[0]))], [X(e), Y(V(e))]], q[2], 6); } });
  }
  function dot(c, t) {
    c.save(); c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,224,102,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(t), y0); c.lineTo(X(t), Y(V(t))); c.lineTo(x0, Y(V(t))); c.stroke(); c.restore();
    c.fillStyle = C.key; c.beginPath(); c.arc(X(t), Y(V(t)), 9, 0, 7); c.fill(); c.strokeStyle = '#0d201a'; c.lineWidth = 2.5; c.stroke();
  }

  const INFO = [
    { a: 2, F: 4, top: '8 − 0', bot: '4', r: '＝ 2 m/s²', f: '2 × 2 ＝ 4 N', d: ['合力向前', 'Net force: forward'], cap: ['速度增加：斜率是正的，合力向前', 'Speeding up: positive slope, forward force'] },
    { a: 0, F: 0, top: '8 − 8', bot: '4', r: '＝ 0', f: '2 × 0 ＝ 0', d: ['合力是 0', 'Net force is 0'], cap: ['水平線：速度維持 8 m/s，合力是 0', 'Flat line: steady 8 m/s, net force 0'] },
    { a: -4, F: -8, top: '0 − 8', bot: '2', r: '＝ −4 m/s²', f: '2 × (−4) ＝ −8 N', d: ['負號：合力向後', 'Minus: force points back'], cap: ['速度減少：斜率是負的，合力向後', 'Slowing down: negative slope, backward force'] }
  ];

  function phase(c, s, i) {
    const u = s.u, q = SEG[i], I = INFO[i], t = q[0] + (q[1] - q[0]) * seg(u, 0.8, 4.8), run = t > q[0] && t < q[1];
    N2.ground(c, GY, { tick: M * 4, h: 18 });
    const bx = body(c, t, I.F);
    if (!I.F) T(c, 1, L('合力 0', 'Net force 0'), bx, GY - 100, C.net, 24);
    graph(c, t); dot(c, t);
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s　v ＝ ' + V(t).toFixed(1) + ' m/s', PX + 170, 210, C.v, 24);
    const a = fin(u, 5), b = fin(u, 5.8);
    if (i !== 1) A(c, a, () => N2.line(c, [[X(q[0]), Y(V(q[0]))], [i ? X(q[0]) : X(q[1]), i ? Y(0) : Y(0)], [X(q[1]), Y(V(q[1]))]], C.white, 2.5, [7, 6]));
    T(c, a, L('斜率', 'Slope'), PX, 280, C.a, 26, 'left'); const fx = PX + 128;
    N2.frac(c, a, I.top, I.bot, fx, 280, C.v, C.white, 24); T(c, a, I.r, fx + 56, 280, C.a, 26, 'left');
    T(c, b, L('F＝ma', 'F = ma'), PX, 350, C.net, 26, 'left'); T(c, b, I.f, PX + 110, 350, C.net, 26, 'left');
    T(c, b, L(I.d[0], I.d[1]), PX, 398, C.white, 24, 'left');
    N2.cap(c, fin(u, 6.4), L(I.cap[0], I.cap[1]), C.key, 506);
  }

  function step4(c, s) {
    const u = s.u;
    N2.ground(c, GY, { tick: M * 4, h: 18 });
    [[2, 4], [6, 0], [9, -8]].forEach((q, i) => { const a = fin(u, 0.4 + i * 0.7), cx = body(c, q[0], q[1], a); if (!q[1]) T(c, a, L('合力 0', 'Net force 0'), cx, GY - 100, C.net, 24); });
    graph(c, 10);
    T(c, 1, '2', X(2) - 14, Y(4) - 16, C.a, 26, 'right'); T(c, 1, '0', X(6), Y(8) + 26, C.m, 26); T(c, 1, '−4', X(9) - 16, Y(4) + 14, '#ff9d5c', 26, 'right');
    T(c, 1, L('線旁數字＝斜率', 'Numbers = slope'), X(5.2), Y(1), C.white, 22);
    T(c, fin(u, 2.6), L('合力大小', 'Size of net force'), PX + 20, 212, C.net, 26, 'left');
    [['0～4 s', '0–4 s', 4, C.a], ['4～8 s', '4–8 s', 0, C.m], ['8～10 s', '8–10 s', 8, '#ff9d5c']].forEach((r, i) => {
      const y = 266 + i * 62, a = fin(u, 2.8 + i * 0.6);
      T(c, a, L(r[0], r[1]), PX + 20, y, r[3], 24, 'left');
      A(c, a, () => { c.fillStyle = r[3]; W5.rr(c, PX + 120, y - 16, Math.max(4, r[2] * 19 * a), 32, 4); c.fill(); });
      T(c, a, r[2] ? r[2] + ' N' : '0', PX + 134 + r[2] * 19, y, C.white, 26, 'left');
    });
    N2.cap(c, fin(u, 5.2), L('質量固定：斜率越陡，合力越大', 'Same mass: a steeper slope means a larger net force'), C.key, 506);
  }

  W5.register('n2vt', { canvas: 'cvs-n2vt', steps: [8.5, 8.5, 8.5, 8], draw(c, s) { if (s.n === 4) step4(c, s); else phase(c, s, s.n - 1); } });
})();
