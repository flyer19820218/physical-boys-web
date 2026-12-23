/* newton_3 ｜ n3lift 電梯與視重（5 步）：50 kg，取 g＝10，W＝500 N
   1 靜止 500 N　2 向上加速 2：N＝600 N　3 向下加速 2：N＝400 N　4 自由落體：N＝0　5 質量一直是 50 kg
   鏡頭跟著電梯：車廂不動，井道往反方向移動，位移＝½·a·t²（15 px＝1 m）。力的比例尺 0.22 px/N（同 n3scale）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease } = N3;
  const SX = 262, SW = 396, CX = 460, CL = 312, CR = 608, CT = 98, CF = 446, H = 238, SC = 0.22, M = 15, FH = 210, TAU = Math.PI * 2;

  /* 井道：d＝電梯已上升 px（往上走，井道的東西往下移） */
  function shaft(c, d, v) {
    const g = c.createLinearGradient(0, 0, 960, 0); g.addColorStop(0, '#26483f'); g.addColorStop(0.5, '#1c362f'); g.addColorStop(1, '#26483f'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    const w = c.createLinearGradient(SX, 0, SX + SW, 0); w.addColorStop(0, '#59656b'); w.addColorStop(0.5, '#3b464c'); w.addColorStop(1, '#59656b'); c.fillStyle = w; c.fillRect(SX, 0, SW, 540);
    c.save(); c.beginPath(); c.rect(SX, 0, SW, 540); c.clip();
    const off = ((d % 42) + 42) % 42; c.strokeStyle = 'rgba(20,28,32,0.55)'; c.lineWidth = 2; for (let y = off - 42; y < 560; y += 42) { c.beginPath(); c.moveTo(SX, y); c.lineTo(SX + SW, y); c.stroke(); }
    /* 樓層：樓板＋樓層牌 */
    const base = CF + d, k0 = Math.floor((base - 600) / FH), k1 = Math.ceil((base + 60) / FH);
    for (let k = k0; k <= k1; k++) { const y = base - k * FH, n = 20 + k; if (y < -70 || y > 620) continue; const q = c.createLinearGradient(0, y, 0, y + 20); q.addColorStop(0, '#d8cba8'); q.addColorStop(1, '#8b7c56'); c.fillStyle = q; c.fillRect(SX, y, SW, 20); }
    /* 導軌 */
    [SX + 26, SX + SW - 36].forEach(x => { const q = c.createLinearGradient(x, 0, x + 10, 0); q.addColorStop(0, '#aebbc2'); q.addColorStop(1, '#56646c'); c.fillStyle = q; c.fillRect(x, 0, 10, 540); });
    if (v) for (let i = 0; i < 18; i++) { const x = i % 2 ? SX + 8 + 12 * N3.hash(i) : SX + SW - 20 + 12 * N3.hash(i), y = ((N3.hash(i + 9) * 600 + d) % 640 + 640) % 640 - 50; N3.line(c, [[x, y], [x, y + Math.min(80, 16 + Math.abs(v) * 0.12)]], 'rgba(246,243,234,0.45)', 3); }
    c.restore();
    /* 樓層牌（井道右外側，跟著樓板走） */
    for (let k = k0; k <= k1; k++) { const y = base - k * FH - 26; if (y < 84 || y > 470) continue; c.save(); c.fillStyle = '#e8432f'; W5.rr(c, SX + 1, y - 17, 38, 34, 5); c.fill(); c.restore(); c.save(); c.font = W5.font(22); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(20 + k), SX + 20, y + 1); c.restore(); }
  }
  function cab(c, o) {
    o = o || {}; const g = c.createLinearGradient(CL, 0, CR, 0); g.addColorStop(0, '#8fa6ab'); g.addColorStop(0.5, '#c4d4d6'); g.addColorStop(1, '#8fa6ab');
    /* 鋼纜 */
    if (!o.cut) [-7, 7].forEach(k => N3.line(c, [[CX + k, 0], [CX + k, CT - 20]], '#d3dce0', 4.5));
    else { [-7, 7].forEach((k, i) => { N3.line(c, [[CX + k, CT - 20], [CX + k + 3 * k / 7, CT - 34]], '#d3dce0', 4.5); [-1, 0, 1].forEach(j => N3.line(c, [[CX + k + 3 * k / 7, CT - 34], [CX + k * 1.6 + j * 6, CT - 44 - 3 * i]], '#ffe066', 2)); }); }
    c.fillStyle = '#46555d'; W5.rr(c, CX - 40, CT - 24, 80, 14, 4); c.fill();
    c.fillStyle = g; c.fillRect(CL, CT, CR - CL, CF - CT); c.strokeStyle = 'rgba(60,80,86,0.45)'; c.lineWidth = 2; [1, 2].forEach(i => { const x = CL + i * (CR - CL) / 3; c.beginPath(); c.moveTo(x, CT); c.lineTo(x, CF); c.stroke(); });
    const l = c.createLinearGradient(0, CT, 0, CT + 90); l.addColorStop(0, 'rgba(255,250,220,0.75)'); l.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = l; c.fillRect(CL, CT, CR - CL, 90);
    N3.line(c, [[CL + 10, CF - 118], [CR - 10, CF - 118]], '#6f838a', 6);
    c.fillStyle = '#3c4a52'; c.fillRect(CL - 10, CT - 10, CR - CL + 20, 14); c.fillRect(CL - 10, CT - 10, 12, CF - CT + 26); c.fillRect(CR - 2, CT - 10, 12, CF - CT + 26); c.fillRect(CL - 10, CF, CR - CL + 20, 16); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(CL - 10, CF, CR - CL + 20, 2.5);
  }
  /* 秤＋人＋兩支力 */
  function rider(c, N, mood, o) {
    o = o || {}; const top = N3.scale(c, CX, CF, 172, '', { h: 38, sq: Math.min(6, N / 100) }), lift = o.float || 0, fy = top + 2 - lift; N3.stand(c, CX, fy, H, mood, { rot: o.rot || 0 });
    c.fillStyle = '#10261f'; W5.rr(c, CX - 58, CF - 30, 116, 28, 6); c.fill(); c.strokeStyle = '#cfd9df'; c.lineWidth = 2; c.stroke(); W5.label(c, Math.round(N / 10) + ' kgw', CX, CF - 15, '#a8f0c4', 22);
    if (N > 0) N3.force(c, CX + 14, top, 0, -N * SC, C.me, { a: o.a == null ? 1 : o.a }); N3.force(c, CX - 14, fy - 126, 0, 500 * SC, C.w, { a: o.a == null ? 1 : o.a });
    return top;
  }
  const RX = 682;
  function info(c, N, a, o) {
    P(c, a, 'N = ' + N + ' N', RX, 330, C.me, 28, 'left'); P(c, a, 'W = 500 N', RX, 270, C.w, 28, 'left'); if (o) P(c, o.a, o.t, RX, 394, C.g, 24, 'left');
  }
  /* 左側：加速度箭頭（上／下） */
  function acc(c, dir, a, txt, len) { A(c, a, () => { const x = 126, y = 292, l = len || 84; W5.arrow(c, x, y + dir * -l / 2, x, y + dir * l / 2, 'rgba(9,24,19,0.8)', 20, 40); W5.arrow(c, x, y + dir * (-l / 2), x, y + dir * (l / 2 - 5), C.g, 11, 30); }); T(c, a, txt, 126, 292 - dir * ((len || 84) / 2 + 28), C.g, 24); }

  function step1(c, s) {
    const u = s.u; shaft(c, 0, 0); cab(c); rider(c, 500, 'normal', { a: fin(u, 0.6) }); info(c, 500, fin(u, 0.6), { a: fin(u, 2), t: L('N = W，合力 0', 'N = W, net 0') });
    P(c, 1, L('電梯不動', 'Lift at rest'), 126, 250, C.white, 24);
    N3.title(c, 1, L('電梯停著，瑪爾斯站在體重計上（取 g = 10）', 'Lift at rest, March on a scale (g = 10)'));
    N3.cap(c, fin(u, 3.2), L('靜止：秤讀 50 kgw，跟平常一樣', 'At rest: the scale reads 50 kgw as usual'));
  }
  const ramp = (u, t0) => ease((u - t0) / 0.4);
  function step2(c, s) {
    const u = s.u, t = Math.max(0, u - 1), v = 2 * M * t, k = ramp(u, 1), N = 500 + Math.round(10 * k) * 10; shaft(c, 0.5 * 2 * M * t * t, v > 60 ? v : 0); cab(c); rider(c, N, k > 0.3 ? 'strain' : 'normal');
    info(c, N, 1, { a: fin(u, 3), t: 'N − 500 = 50 × 2' }); acc(c, -1, k, 'a = 2 m/s²');
    P(c, fin(u, 1.4), L('覺得變重', 'Feels heavier'), 126, 156, C.white, 24);
    N3.title(c, 1, L('電梯向上加速', 'The lift accelerates upward'));
    N3.cap(c, fin(u, 4.2), L('要往上加速，秤要多推 100 N：讀 60 kgw', 'To speed up upward, the scale adds 100 N: 60 kgw'));
  }
  function step3(c, s) {
    const u = s.u, t = Math.max(0, u - 1), v = 2 * M * t, k = ramp(u, 1), N = 500 - Math.round(10 * k) * 10; shaft(c, -0.5 * 2 * M * t * t, v > 60 ? v : 0); cab(c); rider(c, N, k > 0.3 ? 'worry' : 'normal');
    info(c, N, 1, { a: fin(u, 3), t: '500 − N = 50 × 2' }); acc(c, 1, k, 'a = 2 m/s²');
    P(c, fin(u, 1.4), L('覺得變輕', 'Feels lighter'), 126, 156, C.white, 24);
    N3.title(c, 1, L('電梯向下加速', 'The lift accelerates downward'));
    N3.cap(c, fin(u, 4.2), L('重力有一部分用來往下加速：秤讀 40 kgw', 'Part of W goes into speeding up: reads 40 kgw'));
  }
  function step4(c, s) {
    const u = s.u, T0 = 1.4, t = Math.max(0, u - T0), v = 10 * M * t, cut = t > 0, sh = !cut && u > 0.5 ? 2.5 * Math.sin(u * 60) : 0, f = ease((t - 0.3) / 2.2); shaft(c, -0.5 * 10 * M * t * t, v);
    /* 斷掉的上半截鋼纜留在上面 */
    if (cut) { const y = 60 - 0.5 * 10 * M * t * t; if (y > -20) [-7, 7].forEach(k => N3.line(c, [[CX + k, 0], [CX + k * 1.8, y]], '#d3dce0', 4.5)); W5.glow(c, CX, 66, 60, C.it, 0.9 * (1 - seg(t, 0, 0.5))); }
    c.save(); c.translate(sh, 0); cab(c, { cut }); rider(c, cut ? 0 : 500, cut ? 'shock' : 'worry', { float: 24 * f + (cut ? 2.5 * Math.sin(t * 2) * f : 0), rot: 0.06 * f * Math.sin(t * 1.3) }); c.restore();
    info(c, cut ? 0 : 500, 1, { a: fin(u, 3.2), t: L('只剩重力 W', 'Only W is left') }); acc(c, 1, cut ? 1 : 0, 'a = 10 m/s²', 130);
    P(c, 1, cut ? L('鋼纜斷了！', 'Cable snapped!') : L('嘎吱……', 'Creak...'), 126, 156, C.ext, 24);
    N3.title(c, 1, L('鋼纜斷裂，人和秤一起自由落下（假想實驗）', 'Cable snaps: all in free fall (thought experiment)'));
    N3.cap(c, fin(u, 4.4), L('人和秤掉得一樣快，互相不壓：N = 0', 'Person and scale fall together, no pressing: N = 0'));
  }
  function step5(c, s) {
    const u = s.u, g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#2b5449'); g.addColorStop(1, '#1b3a31'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    const d = [[500, 'normal', L('靜止', 'At rest'), 0], [600, 'strain', L('向上加速', 'Speeds up ↑'), -1], [400, 'worry', L('向下加速', 'Speeds up ↓'), 1], [0, 'shock', L('自由落體', 'Free fall'), 2]];
    d.forEach((q, i) => { const x = 128 + i * 235, a = fin(u, 0.3 + i * 0.5), y1 = 330; A(c, a, () => {
      const w = c.createLinearGradient(x - 90, 0, x + 90, 0); w.addColorStop(0, '#8fa6ab'); w.addColorStop(0.5, '#c4d4d6'); w.addColorStop(1, '#8fa6ab'); c.fillStyle = '#3c4a52'; W5.rr(c, x - 96, 108, 192, 238, 6); c.fill(); c.fillStyle = w; c.fillRect(x - 86, 118, 172, y1 - 118);
      const top = N3.scale(c, x, y1, 112, '', { h: 24 }); N3.stand(c, x, top + 1 - (q[3] === 2 ? 16 + 2 * Math.sin(u * 2) : 0), 160, q[1]);
      if (q[0]) N3.force(c, x + 66, top, 0, -q[0] * SC, C.me, { w: 8, head: 20 });
      if (q[3]) { const dn = q[3] > 0, l = q[3] === 2 ? 70 : 40; W5.arrow(c, x - 68, dn ? 150 : 150 + l, x - 68, dn ? 150 + l : 150, '#1d8f4c', 6, 18); }
      T(c, 1, q[2], x, 84, C.white, 24); P(c, 1, 'N = ' + q[0] + ' N', x, 376, C.me, 24); });
      P(c, fin(u, 2.8 + i * 0.35), L('質量 50 kg', 'mass 50 kg'), x, 428, C.it, 24); });
    N3.title(c, 1, L('四種情況放在一起看', 'All four cases side by side'));
    N3.cap(c, fin(u, 5), L('變的是秤給的力 N，質量一直是 50 kg', 'Only N changes. His mass is always 50 kg'), C.it, 494);
  }
  W5.register('n3lift', { canvas: 'cvs-n3lift', steps: [6, 8, 8, 8.5, 8.5], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
