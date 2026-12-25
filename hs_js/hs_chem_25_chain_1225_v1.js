/* hs_chem_25：反應流程推理（cvs-chain，960 × 540）
   1～4 同一套串接裝置：分液漏斗＋圓底燒瓶（Zn＋稀 H₂SO₄）→ 稀鹽酸瓶 → 大理石瓶 → 石灰水；5 銅的循環。
   各瓶液量、管內液柱由「第幾步、過了幾秒」直接算出，跳步也對得起來。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const G = window.ChemGlass, CD = window.ChemDropper, TAU = Math.PI * 2, INK = '#0d201a';
  const seg = (u, a, e) => clamp((u - a) / (e - a)), sm = v => W5.ease(v), sg = (u, a, e) => sm(seg(u, a, e));
  const rnd = i => W5.hash(i + 0.37);
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const mixC = (A, B, q) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(q)))).join(',');
  /* 標題與底部結論 */
  function frame(c, title, foot, a = 1) { fitText(c, title, 480, 44, 30, w, 910); fade(c, a, () => fitText(c, foot, 480, 506, 26, y, 920)); }
  /* 不透明原子球 */
  function atom(c, x, z, r, col, lab) {
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = W5.mix(col, '#0b1a15', 0.35); c.fill();
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.35));
    c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(13,32,26,0.55)'; c.lineWidth = 1.2; c.stroke();
    if (lab) fitText(c, lab, x, z + 1, 22, INK, 60);
  }
  const bench = (c, z = 440, X = 930) => { const gr = c.createLinearGradient(0, z, 0, z + 12); gr.addColorStop(0, '#7a5636'); gr.addColorStop(1, 'rgba(90,61,37,0)'); c.fillStyle = gr; c.fillRect(30, z, X - 30, 12); line(c, 30, z, X, z, '#a87e55', 2); };
  const STEPS = [9, 10, 10, 9, 11], WATER = '165,212,238', HCL = '178,226,196', WHITE = '#f4f3ec', CU = '#d9824e', Z = 424;

  /* ── 導管 ── */
  const P1 = [[148, 290], [148, 216], [350, 216], [350, 292]], P2 = [[390, 388], [390, 216], [590, 216], [590, 300]], P3 = [[630, 292], [630, 216], [842, 216], [842, 388]];
  const trace = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) c.arcTo(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 14); c.lineTo(P[P.length - 1][0], P[P.length - 1][1]); };
  const plen = P => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0) - 2 * 6;
  function along(P, q) {
    const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let m = clamp(q) * L.reduce((a, e) => a + e, 0);
    for (let i = 0; i < L.length; i++) { if (m <= L[i] || i === L.length - 1) { const f = m / L[i]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } m -= L[i]; }
  }
  function pipe(c, P, q = 0, col = HCL, hl = 0) {          /* q：管內液柱佔全長的比例；hl：讀圖時描亮 */
    c.save(); c.lineJoin = 'round';
    if (hl > 0) { trace(c, P); c.strokeStyle = rgba(y, 0.45 * hl); c.lineWidth = 20; c.stroke(); }
    trace(c, P); c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#1c3a33'; c.lineWidth = 8; c.stroke();
    if (q > 0) { const L = plen(P); trace(c, P); c.setLineDash([L * q, L * 2]); c.strokeStyle = 'rgb(' + col + ')'; c.lineWidth = 8; c.stroke(); }
    c.restore();
  }
  function plug(c, x, z, r) {
    const gr = c.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, '#5a2f22'); gr.addColorStop(0.35, '#a7664a'); gr.addColorStop(1, '#4a261b');
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - r - 3, z - 13); c.lineTo(x + r + 3, z - 13); c.lineTo(x + r - 3, z + 13); c.lineTo(x - r + 3, z + 13); c.closePath(); c.fill();
    c.fillStyle = '#b8755a'; c.beginPath(); c.ellipse(x, z - 13, r + 3, 5, 0, 0, TAU); c.fill();
  }
  const EDGE = 'rgba(214,240,250,0.92)';
  /* ── 圓底燒瓶 ── */
  const FX = 130, FR = 62, FY = Z - 8 - FR;
  function flask(c, lv, zn, run, u) {
    const nk = 32, top = 264, a = Math.asin(nk / FR), jy = FY - FR * Math.cos(a);
    const shape = () => { c.beginPath(); c.moveTo(FX - nk, top); c.lineTo(FX - nk, jy); c.arc(FX, FY, FR, -Math.PI / 2 - a, -Math.PI / 2 + a, true); c.lineTo(FX + nk, top); };
    c.beginPath(); c.ellipse(FX, Z - 5, 36, 7, 0, 0, TAU); c.strokeStyle = '#9a7048'; c.lineWidth = 7; c.stroke();
    shape(); c.fillStyle = G.cylGrad(c, FX - FR, FX + FR, '170,215,235', 0.16); c.fill();
    const surf = FY + FR - 4 - lv * FR * 1.7;
    c.save(); shape(); c.clip();
    if (lv > 0.01) { const hw = Math.sqrt(Math.max(0, FR * FR - (surf - FY) ** 2)); c.fillStyle = 'rgba(' + WATER + ',0.5)'; c.fillRect(FX - FR, surf, FR * 2, 200); c.beginPath(); c.ellipse(FX, surf, hw, 8, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(235,250,255,0.7)'; c.lineWidth = 1.3; c.stroke(); }
    for (let i = 0; i < 9; i++) { const x = FX - 30 + (i % 5) * 15 + (i > 4 ? 7 : 0), z = FY + FR - 9 - (i > 4 ? 12 : 0) - Math.abs(i % 5 - 2) * 3; c.save(); c.translate(x, z); c.rotate(rnd(i) * 3); const s = zn * (8 + 3 * rnd(i + 4)); c.fillStyle = i % 2 ? '#aebcc4' : '#dbe4e8'; c.fillRect(-s, -s * 0.6, s * 2, s * 1.2); c.strokeStyle = 'rgba(13,32,26,0.4)'; c.lineWidth = 1; c.strokeRect(-s, -s * 0.6, s * 2, s * 1.2); c.restore(); }
    bub(c, FX - 36, FX + 36, FY + FR - 14, surf, u, 16, run);
    c.restore(); shape(); c.strokeStyle = EDGE; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(FX, FY, FR - 9, Math.PI * 1.02, Math.PI * 1.3); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 5; c.stroke();
  }
  function bub(c, x0, x1, z0, z1, u, n, a, r = 4) { for (let i = 0; i < n; i++) { const f = (u * (0.6 + 0.5 * rnd(i)) + rnd(i + 13)) % 1; fade(c, a, () => { c.beginPath(); c.arc(lerp(x0, x1, rnd(i + 31)) + 3 * Math.sin(u * 4 + i), lerp(z0, z1, f), r * (0.6 + 0.6 * f), 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.stroke(); }); } }
  /* 分液漏斗：梨形瓶身＋活栓＋長頸 */
  const VX = 114;
  function funnel(c, lv, open) {
    const top = 92, bot = 196, body = () => { c.beginPath(); c.moveTo(VX - 11, top); c.lineTo(VX - 11, top + 12); c.bezierCurveTo(VX - 52, top + 28, VX - 36, bot - 34, VX - 5, bot); c.lineTo(VX + 5, bot); c.bezierCurveTo(VX + 36, bot - 34, VX + 52, top + 28, VX + 11, top + 12); c.lineTo(VX + 11, top); };
    c.fillStyle = 'rgba(28,58,51,1)'; c.fillRect(VX - 5, bot, 10, 124); if (open > 0) { c.fillStyle = 'rgb(' + WATER + ')'; c.fillRect(VX - 2 * open, bot, 4 * open, FY + 10 - bot); }
    c.strokeStyle = EDGE; c.lineWidth = 2; c.beginPath(); c.moveTo(VX - 5, bot); c.lineTo(VX - 5, 316); c.lineTo(VX + 5, 322); c.lineTo(VX + 5, bot); c.stroke();
    body(); c.fillStyle = G.cylGrad(c, VX - 40, VX + 40, '170,215,235', 0.17); c.fill();
    c.save(); body(); c.clip(); const s = lerp(bot, top + 28, lv); c.fillStyle = 'rgba(' + WATER + ',0.62)'; c.fillRect(VX - 50, s, 100, 120); c.fillStyle = 'rgba(240,250,255,0.75)'; c.fillRect(VX - 50, s, 100, 2); c.restore();
    body(); c.strokeStyle = EDGE; c.lineWidth = 2.4; c.stroke(); plug(c, VX, top - 1, 11);
    c.save(); c.translate(VX, bot + 10); c.fillStyle = '#d9e6ea'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.rotate(-open * Math.PI / 2); c.fillStyle = '#4f9fc4'; W5.rr(c, -21, -4.5, 42, 9, 4); c.fill(); c.restore();
  }
  const h2 = (c, x, z, a = 0) => { const p = 6 * Math.cos(a), q = 6 * Math.sin(a); atom(c, x - p, z - q, 7, '#ffffff'); atom(c, x + p, z + q, 7, '#ffffff'); };
  const co2 = (c, x, z, a = 0) => { const p = 11 * Math.cos(a), q = 11 * Math.sin(a); atom(c, x - p, z - q, 7.5, o); atom(c, x + p, z + q, 7.5, o); atom(c, x, z, 7.5, '#66757a'); };

  /* 裝置狀態：n 第幾步、u 該步秒數 */
  function state(n, u) {
    const at = (m, a, e) => n > m ? 1 : n < m ? 0 : sg(u, a, e), on = (m, a) => n > m ? 1 : n < m ? 0 : seg(u, a, a + 0.6);
    return {pour: at(2, 0.9, 3.8), open: n === 2 ? sg(u, 0.4, 0.9) * (1 - sg(u, 3.8, 4.3)) : 0, h2: on(2, 1.6), col: n > 2 ? 1 : n < 2 ? 0 : sg(u, 4, 7.4),
      push: 0.18 * at(2, 4, 7.4) + 0.3 * at(2, 7.4, 9.9) + 0.52 * at(3, 0, 6), drip: n === 2 ? on(2, 7.4) : n === 3 ? 1 - seg(u, 6, 6.4) : 0, in3: 0.3 * at(2, 7.8, 9.9) + 0.7 * at(3, 0, 6.2),
      co2: on(3, 0.8), milk: at(4, 0.8, 6.4), eat: 0.35 * at(3, 1, 9.9) + 0.2 * at(4, 0, 8)};
  }
  /* 骨牌：倒了就壓向下一張 */
  function dominoes(c, S, lit) {
    const L = [tr('產生 H₂', 'makes H₂'), tr('推出鹽酸', 'pushes HCl'), tr('產生 CO₂', 'makes CO₂'), tr('石灰水混濁', 'milky')], X = [330, 492, 654, 816];
    line(c, 262, 160, 918, 160, rgba(d, 0.5), 2);
    X.forEach((x, i) => { const f = S[i], col = [w, '#8fe0ae', o, y][i];
      c.save(); c.translate(x + 9, 160); c.rotate(f * f * 1.18); c.fillStyle = f > 0.02 ? col : '#4b665d'; W5.rr(c, -18, -74, 18, 74, 4); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 1.5; c.stroke(); line(c, -15, -37, -3, -37, INK, 2); [[-9, -55], [-9, -19]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], 3, 0, TAU); c.fillStyle = INK; c.fill(); }); c.restore();
      fitText(c, L[i], x + 22, 186, 24, f > 0.5 || lit ? col : d, 156); });
  }
  function rig(c, s, n, hl) {
    const u = s.u, q = state(n, u), T = s.t, H = hl || [0, 0, 0, 0, 0];
    bench(c, Z);
    /* 1 燒瓶＋分液漏斗 */
    flask(c, 0.42 * q.pour, 1 - 0.25 * q.pour, q.h2, T);
    funnel(c, lerp(0.95, 0.3, q.pour), q.open); 
    plug(c, FX, 264, 32); c.save(); c.beginPath(); c.rect(90, 236, 90, 30); c.clip(); c.fillStyle = '#1c3a33'; c.fillRect(VX - 5, 240, 10, 24); if (q.open) { c.fillStyle = 'rgb(' + WATER + ')'; c.fillRect(VX - 2 * q.open, 240, 4 * q.open, 24); } line(c, VX - 5, 236, VX - 5, 264, EDGE, 2); line(c, VX + 5, 236, VX + 5, 264, EDGE, 2); c.restore();
    /* 2 稀鹽酸瓶、3 大理石瓶：先畫管、再畫瓶，瓶塞上方的管最後補一次 */
    const lv2 = lerp(0.66, 0.3, q.push), pp = () => { pipe(c, P1, 0, HCL, 0); pipe(c, P2, q.col > 0 ? lerp(0.17, 1, q.col) : 0.17, HCL, H[2]); pipe(c, P3, 0, HCL, 0); };
    pp(); let s2 = 0;
    G.wideJar(c, {x: 370, y: Z, w: 134, h: 160, neck: 78, level: lv2, col: HCL, colA: 0.55, inner: (c, g) => { s2 = g.surfY;
      fade(c, q.h2, () => { for (let i = 0; i < 5; i++) h2(c, 370 - 46 + i * 23 + 4 * Math.sin(T * 2 + i), lerp(286, g.surfY - 16, 0.5 + 0.4 * Math.sin(T * 1.6 + i * 1.9)), T + i); }); }});
    if (q.drip > 0 || q.h2 > 0 && n === 2) fade(c, n === 2 ? sg(u, 3, 3.8) : q.drip, () => [-44, 0, 44].forEach(k => vec(c, 370 + k, s2 - 4, 370 + k, s2 + 26, y, 5)));
    G.wideJar(c, {x: 610, y: Z, w: 134, h: 160, neck: 78, level: 0.3 * q.in3, col: HCL, colA: 0.5, inner: (c, g) => {
      for (let i = 0; i < 13; i++) { const r = (13 + 5 * rnd(i)) * (1 - 0.6 * q.eat), row = i > 6 ? 1 : 0, x = 610 - 51 + (i % 7) * 17 + row * 8, z = g.bot + 2 - row * 17; c.beginPath(); for (let j = 0; j < 7; j++) { const a = j * TAU / 7 + i; c.lineTo(x + r * (0.85 + 0.25 * rnd(i * 7 + j)) * Math.cos(a), z + r * 0.8 * Math.sin(a)); } c.closePath(); c.fillStyle = i % 3 ? WHITE : '#d8d6cb'; c.fill(); c.strokeStyle = 'rgba(80,90,88,0.5)'; c.lineWidth = 1.2; c.stroke(); }
      if (q.drip > 0) for (let i = 0; i < 3; i++) { const f = (T * 1.4 + i / 3) % 1; fade(c, q.drip, () => CD.drop(c, 590, lerp(306, 376, f * f), 5, 'rgb(' + HCL + ')')); }
      bub(c, 562, 658, g.bot - 6, g.surfY - 10, T, 18, q.co2, 4.5);
      fade(c, q.co2, () => { for (let i = 0; i < 4; i++) co2(c, 592 + i * 18 + 5 * Math.sin(T + i), lerp(292, 346, 0.5 + 0.5 * Math.sin(T * 1.3 + i * 2)), T + i); }); }});
    [370, 610].forEach(x => plug(c, x, 250, 38)); c.save(); c.beginPath(); c.rect(0, 0, 960, 262); c.clip(); pp(); c.restore();
    /* 4 石灰水 */
    G.beaker(c, {x: 842, y: Z, w: 134, h: 138, level: 0.66, col: mixC([165, 212, 238], [246, 247, 242], q.milk), colA: 0.42 + 0.5 * q.milk, ticks: false, spout: false, inner: (c, g) => {
      const on = n > 3 ? 1 : n === 3 ? sg(u, 5, 6) : 0;
      for (let i = 0; i < 9; i++) { const f = (T * 0.8 + rnd(i + 3)) % 1; fade(c, on, () => { c.beginPath(); c.arc(842 + (i % 2 ? 1 : -1) * (6 + 24 * f * rnd(i)), lerp(386, g.surfY, f), 4 + 2 * f, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); }); }
      for (let i = 0; i < 32; i++) fade(c, q.milk * rnd(i + 9), () => { c.beginPath(); c.arc(842 + (rnd(i + 70) - 0.5) * 118, lerp(g.surfY + 8, g.bot + 6, (T * 0.1 + rnd(i + 60)) % 1), 3, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); }); }});
    if (H[4] > 0) pipe(c, P3.slice(2), 0, HCL, H[4]);
    /* 沿管前進的氣體分子 */
    if (n === 2 && u > 2 || n === 3 && u < 6.4) for (let i = 0; i < 4; i++) { const t = (n === 2 ? u - 2 : u + 8) - i * 0.6, f = t < 0 ? 2 : (t % 2.4) / 2.2; if (f < 1) { const p = along(P1, f); h2(c, p[0], p[1], f * 6 + i); } }
    if (n === 3 && u > 2.4 || n === 4) for (let i = 0; i < 4; i++) { const t = (n === 3 ? u - 2.4 : u + 7.6) - i * 0.65, f = t < 0 ? 2 : (t % 2.6) / 2.4; if (f < 1) { const p = along(P3, f); co2(c, p[0], p[1], f * 5 + i); } }
    /* 瓶名 */
    const act = n < 2 ? -1 : n === 2 ? (u < 4 ? 0 : 1) : n;
    [['Zn + ' + tr('稀 H₂SO₄', 'dil. H₂SO₄'), 130], [tr('稀鹽酸', 'dilute HCl'), 370], [tr('大理石 CaCO₃', 'marble CaCO₃'), 610], [tr('石灰水', 'limewater'), 842]].forEach(([v, x], i) => fitText(c, v, x, Z + 27, 24, (n === 3 ? i === 2 : n === 4 ? i === 3 : act === i) ? y : w, 210));
  }
  const ring = (c, x, z, r, a, u) => fade(c, a, () => { c.beginPath(); c.arc(x, z, r + 3 * Math.sin(u * 5), 0, TAU); c.strokeStyle = y; c.lineWidth = 3.5; c.stroke(); });

  function step1(c, s) {
    const u = s.u, T = [0.5, 2, 3.5, 5.1, 6.6], a = T.map((t, i) => i === 4 ? sg(u, t, t + 0.4) : sg(u, t, t + 0.4) * (1 - sg(u, t + 1.4, t + 1.7)));
    frame(c, tr('先讀圖：從哪裡產氣？管口在液面下嗎？', 'Read the setup: gas source first, then tube ends'),
      tr('長管口在液面下，氣體一多，被推走的是液體', 'The long tube ends under the liquid, so liquid gets pushed out'), sg(u, 7.2, 8));
    rig(c, s, 1, [a[0], a[1], a[2], a[3], a[4]]);
    ring(c, VX, 144, 52, a[0], u); ring(c, FX, FY, FR + 9, a[1], u); ring(c, 390, 386, 17, a[2], u); ring(c, 610, 392, 58, a[3], u); ring(c, 842, 386, 17, a[4], u);
    const L = [[tr('分液漏斗：滴下酸', 'funnel: drips acid'), 178, 128, 'left'], [tr('燒瓶：產氣', 'flask: makes gas'), 130], [tr('長管插到液面下', 'long tube, below surface'), 370], [tr('裝固體', 'holds a solid'), 610], [tr('檢驗氣體', 'tests the gas'), 842]];
    L.forEach((v, i) => fade(c, sg(u, T[i], T[i] + 0.4), () => i ? fitText(c, v[0], v[1] + (i === 2 ? 5 : 0), Z + 56, 23, i === 2 ? y : b, i === 2 ? 270 : 220) : fitText(c, v[0], v[1], v[2], 24, b, 300, 'left')));
  }
  function step2(c, s) {
    const u = s.u; frame(c, tr('第一張骨牌：產生 H₂，氣壓把鹽酸推出去', 'First domino: H₂ builds pressure and pushes HCl out'),
      tr('H₂ 沒有別的出口，只能壓著液面，把鹽酸擠上長管', 'H₂ has no other way out, so it forces the acid up the tube'), sg(u, 7, 8));
    rig(c, s, 2); dominoes(c, [sg(u, 1.4, 2.6), sg(u, 7.2, 8.4), 0, 0]);
    fade(c, sg(u, 1.8, 2.6), () => fitText(c, 'Zn + H₂SO₄ → ZnSO₄ + H₂↑', 480, Z + 56, 25, w, 600));
  }
  function step3(c, s) {
    const u = s.u; frame(c, tr('第二、三張接著倒：鹽酸碰到大理石', 'Next dominoes: the acid lands on marble'),
      tr('推過來的液體，成了下一個反應的反應物', 'The liquid pushed over becomes the next reactant'), sg(u, 6, 7));
    rig(c, s, 3); dominoes(c, [1, 1, sg(u, 1, 2.2), 0]);
    fade(c, sg(u, 1.4, 2.2), () => fitText(c, 'CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O', 480, Z + 56, 25, w, 700));
  }
  function step4(c, s) {
    const u = s.u; frame(c, tr('最後一張：石灰水變混濁，證明有 CO₂', 'Last domino: milky limewater proves CO₂'),
      tr('開頭只加了一次酸，後面三個變化自己接下去', 'One pour of acid at the start; the rest followed by itself'), sg(u, 5.6, 6.6));
    rig(c, s, 4); dominoes(c, [1, 1, 1, sg(u, 1.6, 3)]);
    fade(c, sg(u, 1.6, 2.4), () => fitText(c, 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O', 480, Z + 56, 25, w, 700));
  }

  /* ── 5 銅的循環 ── */
  const TX = [100, 290, 480, 670, 860], MY = 184, TL = 168, TR = 42;
  const SPOT = [[-19, 144], [19, 144], [-19, 106], [19, 106]], FREE = [[-19, 140], [18, 118], [-17, 92], [16, 72]];
  const STG = [['Cu', '', 0], ['Cu(NO₃)₂', '52,128,238', 1], ['Cu(OH)₂', WATER, 0], ['CuO', WATER, 0], ['CuSO₄', '52,128,238', 1]];
  function step5(c, s) {
    const u = s.u, D = 1.8, t0 = 0.6, leg = i => seg(u, t0 + i * D, t0 + i * D + 1.05), cur = clamp(Math.floor((u - t0) / D), 0, 4), done = leg(4) >= 1;
    frame(c, tr('銅的循環：換了五種樣子，銅原子一個不少', 'Copper cycle: five disguises, same copper atoms'),
      tr('出發 4 個 Cu，回來還是 4 個 Cu', 'Four Cu atoms set out, four Cu atoms return'), sg(u, 9.4, 10));
    const EQ = ['Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O', 'Cu(NO₃)₂ + 2NaOH → Cu(OH)₂↓ + 2NaNO₃', tr('Cu(OH)₂ → CuO + H₂O（加熱）', 'Cu(OH)₂ → CuO + H₂O (heat)'), 'CuO + H₂SO₄ → CuSO₄ + H₂O', 'CuSO₄ + Zn → Cu + ZnSO₄'];
    if (u > t0) fitText(c, EQ[cur], 480, 88, 27, y, 800);
    const RG = [tr('濃 HNO₃', 'conc. HNO₃'), 'NaOH', tr('加熱', 'heat'), 'H₂SO₄'];
    RG.forEach((v, i) => { const on = u > t0 + i * D, x = (TX[i] + TX[i + 1]) / 2; fitText(c, v, x, 128, 23, on ? o : d, 150); vec(c, x - 40, 156, x + 40, 156, on ? o : rgba(d, 0.6), 4); });
    const on5 = u > t0 + 4 * D, rc = on5 ? o : rgba(d, 0.6); line(c, 860, 412, 860, 440, rc, 4); line(c, 862, 440, 98, 440, rc, 4); vec(c, 100, 442, 100, 412, rc, 4); W5.pill(c, tr('加鋅 Zn', 'add Zn'), 480, 440, on5 ? o : d, 24);
    /* 五支試管 */
    STG.forEach(([name, col, sol], i) => { const x = TX[i], q = i ? seg(leg(i - 1), 0.75, 1) : 1, here = i === 0 ? u < t0 + 0.3 || done : u >= t0 + (i - 1) * D, liq = i && q > 0;
      G.tube(c, {x, y: MY, len: TL, r: TR, fill: liq ? 0.62 * q : 0, col: col || WATER, colA: sol ? 0.72 : 0.4, inner: c => fade(c, q, () => {
        const hz = MY + TL;
        if (i === 0) { const a = done || u < t0 + 0.5 ? 1 : 0.35; fade(c, a, () => { c.fillStyle = '#9c5530'; for (let j = 0; j < 9; j++) { c.save(); c.translate(x - 28 + (j % 5) * 14, hz - 14 - (j > 4 ? 14 : 0)); c.rotate(rnd(j) * 3); c.fillStyle = j % 2 ? '#a65c34' : '#c97a4c'; c.fillRect(-11, -4, 22, 8); c.restore(); } }); }
        if (i === 2) { for (let j = 0; j < 44; j++) { const r = 7 + 7 * rnd(j); c.beginPath(); c.arc(x + (rnd(j + 5) - 0.5) * 80, hz - 6 - 74 * rnd(j + 50), r, 0, TAU); c.fillStyle = j % 2 ? 'rgba(104,170,240,0.75)' : 'rgba(150,200,250,0.7)'; c.fill(); } }
        if (i === 3) { for (let j = 0; j < 60; j++) { c.beginPath(); c.arc(x + (rnd(j + 5) - 0.5) * 80, hz - 4 - 44 * rnd(j + 50), 5 + 4 * rnd(j), 0, TAU); c.fillStyle = j % 3 ? '#2a2f33' : '#454c51'; c.fill(); } }
      })});
      fitText(c, name, x, 390, 26, here && (i === cur + 1 || (i === 0 && (done || u < t0))) ? y : w, 170); });
    /* 4 個 Cu 原子 */
    for (let j = 0; j < 4; j++) {
      const i = u < t0 ? -1 : cur, f = i < 0 ? 0 : sm(seg(u, t0 + i * D + j * 0.08, t0 + i * D + 0.8 + j * 0.08)), from = Math.max(0, i), to = (from + 1) % 5;
      const pos = k => { const S = STG[k][2] ? FREE[j] : SPOT[j]; return [TX[k] + S[0] + (STG[k][2] ? 3 * Math.sin(u * 2 + j) : 0), MY + S[1] + (STG[k][2] ? 4 * Math.cos(u * 1.7 + j * 2) : 0)]; };
      const A = pos(from), B = pos(to); let P;
      if (from < 4) { const route = [A, [TX[from] + SPOT[j][0], 172 - 6 * (j >> 1)], [TX[to] + SPOT[j][0], 172 - 6 * (j >> 1)], B]; P = along(route, f); }
      else P = along([A, [TX[4] + SPOT[j][0], 166], [TX[4] - 62, 166], [TX[4] - 62, 440], [TX[0] + 62, 440], [TX[0] + 62, 166], [TX[0] + SPOT[j][0], 166], B], f);
      if (i < 0) P = A; atom(c, P[0], P[1], 18, CU, 'Cu');
    }
  }
  mount('chain', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
