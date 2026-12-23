/* kinematics_3｜area：毛毛蟲從牆頂被風吹落，a＝9.8 m/s²、初速 0、10 s 落地（忽略空氣阻力）。
   位置 x＝½at²、速度 v＝at 全由 K3.x／K3.v 算；動畫快轉 1.5 倍，時鐘顯示真實秒數。
   牆高 490 m 與每秒位置同一把尺；毛毛蟲放大畫，以腳底當位置點。顏色：位置／位移＝綠、速度＝青、加速度＝黃。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, A = 9.8, TT = 10, T0 = 1.2, RATE = 1.5, TAU = Math.PI * 2;
  const TOP = 96, GND = 466, H = K3.x(0, A, TT), PX = (GND - TOP) / H, WX = 128, CX = 172;
  const POS = COL.green, VC = K3.VEL, AC = K3.ACC, Y = q => TOP + q * PX, vf = t => K3.v(0, A, t);

  function wall(c) {
    const g = c.createLinearGradient(0, 0, WX, 0); g.addColorStop(0, '#6d4a3c'); g.addColorStop(1, '#a8705a');
    c.fillStyle = g; c.fillRect(0, TOP, WX, GND - TOP);
    c.strokeStyle = 'rgba(60,36,28,0.65)'; c.lineWidth = 2; c.beginPath();
    for (let y = TOP, r = 0; y < GND; y += 18.5, r++) { c.moveTo(0, y); c.lineTo(WX, y); for (let x = r % 2 ? 20 : 0; x < WX; x += 40) { c.moveTo(x, y); c.lineTo(x, y + 18.5); } }
    c.stroke();
    c.fillStyle = '#d2b8a4'; c.fillRect(0, TOP - 6, WX + 4, 8);
    c.fillStyle = '#3f7a4c'; c.fillRect(0, GND, 284, 12); c.fillStyle = '#6cb06f'; c.fillRect(0, GND, 284, 3);
  }

  /* 毛毛蟲：腳底中心在 (x,y)，k＝1 時長約 100、高約 58；rot 繞身體中心轉，wig 蠕動相位 */
  function bug(c, x, y, k, rot, wig, fall) {
    c.save(); c.translate(x, y - 24 * k); c.rotate(rot); c.scale(k, k); c.lineCap = 'round';
    const seg = [-36, -20, -4, 12].map((q, i) => [q, 5 - 5 * Math.abs(Math.sin(wig + i * 0.8))]);
    c.fillStyle = '#e58a3c'; seg.forEach(p => [-5, 5].forEach(d => { c.beginPath(); c.ellipse(p[0] + d, p[1] + 14, 3.6, 5, 0, 0, TAU); c.fill(); }));
    seg.forEach((p, i) => {
      const g = c.createRadialGradient(p[0] - 4, p[1] - 6, 2, p[0], p[1], 15); g.addColorStop(0, '#dcf59a'); g.addColorStop(1, i % 2 ? '#79b93f' : '#93cf4c');
      c.beginPath(); c.arc(p[0], p[1], 14, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#41702a'; c.stroke();
      c.beginPath(); c.arc(p[0], p[1] - 3, 3, 0, TAU); c.fillStyle = '#ffd95c'; c.fill();
    });
    c.strokeStyle = '#41702a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(26, -20); c.quadraticCurveTo(22, -32, 15, -34); c.moveTo(36, -20); c.quadraticCurveTo(39, -32, 46, -34); c.stroke();
    c.fillStyle = '#ff8f6b'; [[15, -34], [46, -34]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 4, 0, TAU); c.fill(); });
    const h = c.createRadialGradient(26, -12, 3, 31, -5, 20); h.addColorStop(0, '#e6f9ad'); h.addColorStop(1, '#93cf4c');
    c.beginPath(); c.arc(31, -4, 18, 0, TAU); c.fillStyle = h; c.fill(); c.lineWidth = 2; c.strokeStyle = '#41702a'; c.stroke();
    [25, 38].forEach(q => {
      c.beginPath(); c.arc(q, -7, 5.4, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 1; c.stroke();
      c.beginPath(); c.arc(q + 1, -6.5, 2.8, 0, TAU); c.fillStyle = '#22332b'; c.fill();
    });
    c.fillStyle = 'rgba(255,120,110,0.55)'; [20, 43].forEach(q => { c.beginPath(); c.arc(q, 2, 3.2, 0, TAU); c.fill(); });
    c.strokeStyle = '#22332b'; c.lineWidth = 2; c.beginPath();
    if (fall) { c.ellipse(32, 5, 3, 4, 0, 0, TAU); c.fillStyle = '#b8483f'; c.fill(); } else c.arc(32, 1, 5, 0.25, Math.PI - 0.25);
    c.stroke(); c.restore();
  }

  function scene(c, s, t) {
    wall(c);
    const live = s.n < 3, go = live ? W5.ease((s.u - 0.5) / 0.7) : 1, y = Y(K3.x(0, A, t));
    c.strokeStyle = 'rgba(51,204,153,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(CX, TOP); c.lineTo(CX, y); c.stroke();
    for (let k = 0; k <= TT; k++) if (t >= k && go > 0.95) {
      const yk = Y(K3.x(0, A, k)), pop = live ? (s.u - T0 - k / RATE) / 0.3 : 1;
      K3.dot(c, CX, yk, POS, { r: 5, pop });
      if (k === 0 || k > 2) K3.T(c, 1, k + ' s', CX + 34, k === TT ? yk - 15 : yk, COL.white, 22, 'left');
    }
    if (live) K3.withA(c, Math.sin(Math.PI * W5.clamp01((s.u - 0.1) / 1.3)), () => {
      c.strokeStyle = '#d9f2fa'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      [58, 70, 82].forEach((q, i) => { const x = 30 + s.u * 45 + i * 9; c.moveTo(x, q); c.bezierCurveTo(x + 14, q - 6, x + 24, q + 6, x + 40, q); }); c.stroke();
    });
    const fly = t > 0 && t < TT;
    bug(c, WX + 14 + (CX - WX - 14) * go, y, 0.48, fly ? 0.35 * Math.sin(t * 2.4) : -0.5 * (1 - go), t < TT ? s.u * 5 : 0, fly);
  }

  /* 第 1 步右側：放大看毛毛蟲＋每一秒落下的距離 */
  function closeup(c, s, t) {
    K3.panel(c, 300, 88, 282, 378);
    K3.T(c, 1, t < TT ? L('放大看', 'Close-up') : L('落地前一瞬間', 'Just before landing'), 441, 112, COL.white, 22);
    const fly = t > 0;
    bug(c, 441, 224, 1.35, fly ? 0.14 * Math.sin(t * 2.4) : 0, t < TT ? s.u * 5 : 0, fly);
    K3.vec(c, 390, 246, 0, vf(t) * 1.35, VC, { lw: 8 }); K3.vec(c, 510, 246, 0, 56, AC, { lw: 6 });
    K3.T(c, 1, 'a ＝ 9.8', 510, 324, AC, 22); K3.T(c, 1, 'm/s²', 510, 350, AC, 22);
    K3.T(c, 1, L('速度 ', 'v ＝ ') + K3.num(vf(t), 1) + ' m/s', 441, 438, VC, 28);
    K3.panel(c, 598, 88, 340, 378);
    K3.T(c, 1, L('每一秒落下多遠', 'Distance in each second'), 768, 112, COL.white, 22);
    for (let k = 1; k <= TT; k++) {
      const d = K3.x(0, A, Math.min(t, k)) - K3.x(0, A, k - 1), y = 145 + (k - 1) * 33;
      if (t <= k - 1) break;
      K3.T(c, 1, String(k), 632, y, COL.dim, 22, 'right', true);
      c.fillStyle = POS; W5.rr(c, 644, y - 9, Math.max(2, d * 2), 18, 4); c.fill();
      K3.T(c, t >= k ? 1 : 0, K3.num(d, 1) + ' m', 654 + d * 2, y, COL.white, 22, 'left');
    }
  }

  W5.register('k3area', {
    canvas: 'cvs-k3area', steps: [9.5, 9, 7, 9],
    draw(c, s) {
      K3.board(c);
      const n = s.n, t = n < 3 ? K3.run(s, n, T0, TT, RATE) : TT;
      K3.T(c, 1, L('忽略空氣阻力', 'No air resistance'), 14, 28, COL.dim, 22, 'left');
      scene(c, s, t);
      if (n === 1) closeup(c, s, t);
      else {
        const G = K3.graph(c, { x: 436, y: 440, w: 430, h: 316, tmax: TT, tstep: 1, ymax: 98, ystep: 49, yl: L('速度 v (m/s)', 'Velocity v (m/s)'), xl: 't (s)', xlab: 'end' });
        const f3 = d => K3.fin(s, 3, d), sw = n > 3 ? TT : n < 3 ? 0 : TT * W5.ease((s.u - 0.6) / 2.4);
        K3.under(c, G, vf, 0, sw, POS, 0.42);
        K3.withA(c, f3(3.2), () => { c.strokeStyle = COL.white; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(G.X(0), G.Y(0)); c.lineTo(G.X(TT), G.Y(0)); c.stroke(); });
        K3.withA(c, f3(4), () => { c.strokeStyle = VC; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(G.X(TT), G.Y(0)); c.lineTo(G.X(TT), G.Y(98)); c.stroke(); });
        K3.plot(c, G, vf, 0, t, VC, { lw: 6 }); K3.pt(c, G, t, vf(t), VC);
        K3.T(c, f3(3.2), L('底 10 s', 'base 10 s'), G.X(6), G.Y(0) - 20, COL.white, 24);
        K3.T(c, f3(4), L('高 98 m/s', 'height 98 m/s'), G.X(TT) - 12, G.Y(32), VC, 24, 'right');
        if (n === 2) K3.P(c, 1, 'v ＝ 9.8 × ' + K3.num(t, 1) + ' ＝ ' + K3.num(vf(t), 1) + ' m/s', 450, 160, VC, 24, 'left');
        if (n === 3) K3.P(c, f3(4.8), L('綠色面積 ＝ 位移', 'Green area = displacement'), 450, 160, POS, 24, 'left');
        if (n === 4) {
          const g = d => K3.fin(s, 4, d);
          K3.T(c, g(0.5), L('面積 ＝ 底 × 高 ÷ 2', 'Area = base × height ÷ 2'), 452, 148, COL.white, 24, 'left');
          K3.T(c, g(1.8), '＝ 10 × 98 ÷ 2', 452, 190, COL.white, 26, 'left');
          K3.T(c, g(3.1), '＝ 490 m', 452, 234, POS, 32, 'left');
          K3.withA(c, g(4.4), () => {                  /* 牆高尺：和牆頂、地面對齊 */
            const x = 276, e = W5.ease((s.u - 4.4) / 1), y1 = GND - (GND - TOP) * e;
            c.strokeStyle = POS; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 9, GND); c.lineTo(x + 9, GND); c.moveTo(x, GND); c.lineTo(x, y1); c.moveTo(x - 9, y1); c.lineTo(x + 9, y1); c.stroke();
          });
          K3.T(c, g(5.3), L('牆高', 'Wall'), 292, 262, COL.white, 24, 'left'); K3.T(c, g(5.3), '490 m', 292, 294, POS, 26, 'left');
        }
      }
      K3.clock(c, 826, 42, t, { max: 10 });
      K3.title(c, 1, [L('毛毛蟲被風吹落', 'Blown off the wall'), L('邊掉邊畫 v-t 圖', 'Draw v-t as it falls'), L('線和時間軸圍出三角形', 'The line encloses a triangle'), L('三角形面積 ＝ 掉落高度', 'Triangle area = fall height')][n - 1]);
      const C = [[8.2, '點和點的間距越來越大：每一秒掉得更遠', 'The dots spread out: it falls farther each second'], [8, '速度每秒多 9.8 m/s，10 秒後是 98 m/s', 'v gains 9.8 m/s each second: 98 m/s after 10 s'],
        [5.6, '底是時間 10 s，高是末速 98 m/s', 'Base: time 10 s. Height: final velocity 98 m/s'], [6.4, '算出來的面積 490 m，正好等於牆高', 'The area, 490 m, matches the height of the wall']][n - 1];
      K3.caption(c, K3.fin(s, n, C[0]), L(C[1], C[2]), COL.yellow, 509);
    }
  });
})();
