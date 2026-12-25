/* hs_chem_25：濃酸與試劑保存（cvs-conc，960 × 540）
   1 稀／濃硝酸 2 鈍化 3 熱濃硫酸 4 照光分解 5 保存。粒子數量為示意，第 4 步的原子數與反應式一致。 */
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
  const STEPS = [10, 11, 10, 11, 11], WATER = '165,212,238', CU = '#c8713f', AL = '#b9c4ca', BR = '#b5541c', NB = '#4dd2ff', S_ = '#ffe066', H_ = '#ffffff';

  /* 小分子：NO、NO₂（彎）、O₂、H₂O、HNO₃、SO₂ */
  const M = {
    NO: [['N', -8, 0], ['O', 9, 0]], NO2: [['O', -14, 7], ['O', 14, 7], ['N', 0, -4]], O2: [['O', -8, 0], ['O', 8, 0]], H2O: [['H', -11, 7], ['H', 11, 7], ['O', 0, -2]],
    HNO3: [['O', -14, 8], ['O', 14, 8], ['O', 0, -17], ['H', 12, -23], ['N', 0, 0]], SO2: [['O', -17, 9], ['O', 17, 9], ['S', 0, -5]]
  };
  const EL = {N: [NB, 9], O: [o, 9], H: [H_, 6], S: [S_, 13]};
  const mol = (c, k, x, z, s = 1, a = 0) => { const C = Math.cos(a), S = Math.sin(a); M[k].forEach(q => atom(c, x + s * (q[1] * C - q[2] * S), z + s * (q[1] * S + q[2] * C), EL[q[0]][1] * s, EL[q[0]][0])); };

  /* ── 1 稀、濃硝酸 ── */
  function plate(c, x, z, wd, h, left, seed) {               /* 銅片：邊緣逐漸被吃掉 */
    c.save(); c.beginPath(); const n = 12, e = 1 - left;
    for (let i = 0; i <= n; i++) c.lineTo(x - wd / 2 + e * (6 + 16 * rnd(i + seed)), z + h * i / n);
    for (let i = n; i >= 0; i--) c.lineTo(x + wd / 2 - e * (6 + 16 * rnd(i + seed + 40)), z + h * i / n);
    c.closePath(); const gr = c.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0); gr.addColorStop(0, '#8f4a25'); gr.addColorStop(0.35, '#eaa070'); gr.addColorStop(1, '#a9582e'); c.fillStyle = gr; c.fill(); c.strokeStyle = '#f0b48a'; c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  function bubbles(c, x0, x1, z0, z1, u, n, a, sp = 0.8, col = '#ffffff', r = 4) {
    for (let i = 0; i < n; i++) { const f = (u * sp * (0.7 + 0.6 * rnd(i)) + rnd(i + 13)) % 1; fade(c, a * (1 - 0.3 * f), () => { c.beginPath(); c.arc(lerp(x0, x1, rnd(i + 31)) + 3 * Math.sin(u * 4 + i), lerp(z0, z1, f), r * (0.6 + 0.6 * f), 0, TAU); c.fillStyle = rgba(col, 0.25); c.fill(); c.strokeStyle = col; c.lineWidth = 1.8; c.stroke(); }); }
  }
  function smoke(c, x, z, wd, h, u, a, col) {                /* 氣體雲：柔邊圓慢慢往上翻 */
    for (let i = 0; i < 16; i++) { const f = (u * 0.13 + i / 16) % 1, px = x + (rnd(i) - 0.5) * wd * (0.6 + 0.7 * f) + 8 * Math.sin(u + i); W5.glow(c, px, z - h * f, 34 + 26 * f, col, a * 0.5 * Math.sin(Math.PI * clamp(f * 0.9 + 0.1))); }
  }
  function step1(c, s) {
    const u = s.u, Z = 392, run = sg(u, 1.4, 2.6), q = seg(u, 1.6, 8.6), dip = sg(u, 0.2, 1.3);
    frame(c, tr('同樣是銅，稀、濃硝酸放出不同氣體', 'Same copper: dilute and conc. HNO₃ give different gases'),
      tr('稀的放出無色 NO，濃的放出紅棕色 NO₂', 'Dilute gives colourless NO; concentrated gives red-brown NO₂'), sg(u, 7, 8));
    bench(c, Z);
    [[268, '稀硝酸', 'dilute HNO₃', [60, 140, 235], 0], [738, '濃硝酸', 'conc. HNO₃', [30, 160, 105], 1]].forEach(([x, zh, en, tone, hot]) => {
      if (hot) smoke(c, x, 285, 150, 190, u, run, BR);
      const sp = hot ? q : q * 0.7, pz = lerp(110, 262, dip);
      G.beaker(c, {x, y: Z, w: 210, h: 190, level: 0.6, col: mixC([190, 218, 232], tone, sp), colA: 0.4 + 0.3 * q, gas: hot ? '181,84,28' : null, gasA: hot ? run * 1.4 : 0, ticks: false, spout: false,
        inner: (c, g) => { if (pz > 170) plate(c, x, pz, 64, 104, 1 - 0.75 * sp, hot * 7); bubbles(c, x - 40, x + 40, 350, g.surfY, u, hot ? 26 : 10, run, hot ? 1.2 : 0.7, hot ? '#e8935a' : '#ffffff', hot ? 6 : 4); }});
      if (pz <= 170) plate(c, x, pz, 64, 104, 1, 0);
      for (let i = 0; i < (hot ? 5 : 3); i++) { const f = (u * 0.2 + i / (hot ? 5 : 3)) % 1; fade(c, run * Math.min(1, f * 6, (1 - f) * 5), () => mol(c, hot ? 'NO2' : 'NO', x + (hot ? -76 : -60) + i * (hot ? 38 : 60) + 8 * Math.sin(u + i), lerp(268, 122, f), 1, Math.sin(u + i) * 0.4)); }
      fitText(c, tr(zh, en), x - 114, 226, 25, w, 140, 'right');
      fade(c, run, () => W5.pill(c, hot ? tr('NO₂ 紅棕色', 'NO₂ red-brown') : tr('NO 無色', 'NO colourless'), x + 118, 112, hot ? '#f0925a' : NB, 23));
    });
    fade(c, sg(u, 2.6, 3.4), () => fitText(c, '3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O', 243, 432, 23, w, 460));
    fade(c, sg(u, 4, 4.8), () => fitText(c, 'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O', 716, 432, 23, w, 460));
    fade(c, sg(u, 5.4, 6.2), () => { fitText(c, tr('溶液變藍', 'solution turns blue'), 243, 466, 24, '#7db4ff', 300); fitText(c, tr('溶液偏綠（溶有 NO₂）', 'greenish (dissolved NO₂)'), 716, 466, 24, '#5fe0a0', 320); });
  }

  /* ── 2 鈍化 ── */
  function step2(c, s) {
    const u = s.u, X0 = 396, X1 = 920, Y0 = 96, Y1 = 400, mz = 306, film = sg(u, 1.6, 5.2), NC = 10, dx = 50;
    frame(c, tr('冷的濃硝酸：鋁自己長出一層保護膜', 'Cold conc. HNO₃: aluminium grows its own shield'),
      tr('緻密氧化膜隔開酸和金屬，反應就停了：這叫鈍化', 'A dense oxide film keeps acid off the metal: passivation'), sg(u, 6.6, 7.6));
    /* 左：鋁罐剖面 */
    c.save(); c.fillStyle = 'rgba(205,222,190,0.45)'; c.fillRect(82, 200, 196, 196); c.restore();
    c.strokeStyle = '#dfe9d2'; c.lineWidth = 2; c.beginPath(); c.moveTo(82, 200); c.lineTo(278, 200); c.stroke();
    bubbles(c, 90, 270, 390, 206, u, 14, seg(u, 0.5, 1.2) * (1 - film), 1, '#e8935a', 5);
    const can = () => { c.beginPath(); c.moveTo(74, 140); c.lineTo(74, 396); c.quadraticCurveTo(74, 404, 82, 404); c.lineTo(278, 404); c.quadraticCurveTo(286, 404, 286, 396); c.lineTo(286, 140); };
    can(); c.lineJoin = 'round'; c.strokeStyle = '#7d8a91'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#d3dce0'; c.lineWidth = 11; c.stroke();
    fade(c, film, () => { c.beginPath(); c.moveTo(84, 200); c.lineTo(84, 394); c.lineTo(276, 394); c.lineTo(276, 200); c.strokeStyle = o; c.lineWidth = 5; c.stroke(); });
    fitText(c, tr('濃硝酸', 'conc. HNO₃'), 180, 280, 26, w, 180); fitText(c, tr('鋁罐（剖面）', 'Al can (section)'), 180, 436, 25, w, 260);
    /* 放大框 */
    c.beginPath(); c.arc(236, 397, 17, 0, TAU); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2.5; c.stroke(); line(c, 246, 382, X0, Y0 + 8, rgba(w, 0.35), 2, true); line(c, 254, 400, X0, Y1 - 8, rgba(w, 0.35), 2, true);
    box(c, X0, Y0, X1 - X0, Y1 - Y0, rgba(w, 0.55), '#1d3a33', 14);
    c.save(); W5.rr(c, X0, Y0, X1 - X0, Y1 - Y0, 14); c.clip();
    const ax = i => X0 + 37 + i * dx;
    /* 內部鋁原子 */
    for (let r = 0; r < 2; r++) for (let i = 0; i < NC + 1; i++) atom(c, ax(i) - (r ? 25 : 0), mz + 28 + r * 44, 23, AL, r || i % 2 || i > 9 ? '' : 'Al');
    /* 氧化膜：氧原子一顆一顆從 HNO₃ 接上來；兩層 O 夾一層 Al */
    for (let i = -1; i <= NC; i++) atom(c, ax(i), lerp(mz - 6, mz - 20, film), 16, AL);
    const slot = [];
    for (let i = -1; i <= NC; i++) { slot.push([ax(i) + 25, mz - 11]); slot.push([ax(i) - 1, mz - 46]); slot.push([ax(i) + 25, mz - 48]); }
    slot.forEach((q, i) => { const t0 = 0.6 + 4 * ((i * 11) % slot.length) / slot.length, m = sg(u, t0, t0 + 0.7); if (m > 0) atom(c, q[0] + (1 - m) * 24 * (rnd(i) - 0.5), lerp(q[1] - 74, q[1], m), 13, o); });
    /* 酸分子：膜長好前靠近、離開變 NO₂；長好後一律彈回 */
    for (let i = 0; i < 9; i++) {
      const T = 2.2, t = u + rnd(i) * T, n = Math.floor(t / T), f = (t % T) / T, x = X0 + 45 + i * 54 + 14 * Math.sin(n * 2.1 + i), low = mz - 94, z = 138 + (low - 138) * (1 - Math.abs(2 * f - 1)) - 8 * rnd(i + n);
      const gone = f > 0.5 && (n * T - rnd(i) * T + T * 0.5) < 4.2 && i % 2 === 0;
      mol(c, gone ? 'NO2' : 'HNO3', x, z, 0.92, 0.3 * Math.sin(u + i));
      if (!gone && film > 0.95 && f > 0.46 && f < 0.6) { c.beginPath(); c.arc(x, mz - 62, 20, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = y; c.lineWidth = 3; c.stroke(); }
    }
    c.restore();
    fade(c, sg(u, 5, 5.8), () => { line(c, X0 + 6, mz - 67, X1 - 6, mz - 67, y, 2.5, true); W5.pill(c, tr('氧化膜 Al₂O₃：酸進不來', 'Al₂O₃ film: acid shut out'), 658, 428, o, 24); });
    fade(c, sg(u, 7.6, 8.4), () => fitText(c, tr('鐵、鉻遇冷濃硝酸也一樣', 'Iron and chromium do the same'), 658, 468, 24, w, 520));
  }

  /* ── 3 熱濃硫酸 ── */
  function step3(c, s) {
    const u = s.u, X = 190, run = sg(u, 1.4, 2.8), q = seg(u, 2, 9);
    frame(c, tr('熱的濃硫酸：銅反應了，冒出的卻不是 H₂', 'Hot conc. H₂SO₄ attacks copper, but no H₂ forms'),
      tr('拿走電子的是硫（+6 → +4），所以放出 SO₂', 'Sulfur takes the electrons (+6 → +4), so SO₂ comes off'), sg(u, 7, 8));
    bench(c, 440, 416); G.stand(c, {x: 330, y: 440, h: 330, clampY: 170, clampX: X + 30});
    G.lamp(c, {x: X, y: 440, s: 0.95, lit: seg(u, 0.2, 0.9), t: u, burnt: true});
    for (let i = 0; i < 4; i++) { const f = (u * 0.22 + i / 4) % 1; fade(c, run * Math.min(1, f * 6, (1 - f) * 4), () => mol(c, 'SO2', X - 6 + 18 * Math.sin(i * 2 + u * 0.7), lerp(230, 84, f), 0.9, 0.3 * Math.sin(u + i))); }
    G.tube(c, {x: X, y: 126, len: 168, r: 34, fill: 0.5, col: mixC([205, 218, 214], [92, 158, 214], q), colA: 0.72, inner: (c, g) => { plate(c, X, 196, 30, 82, 1 - 0.42 * q, 3); bubbles(c, X - 24, X + 24, 280, g.surfY, u, 14, run, 0.9, '#ffffff', 4); }});
    fitText(c, tr('濃硫酸', 'conc. H₂SO₄'), 142, 224, 23, w, 130, 'right'); fitText(c, tr('＋ 銅片', '+ copper'), 142, 254, 23, w, 130, 'right');
    /* 右：電子從 Cu 到 S */
    box(c, 420, 92, 500, 218, rgba(w, 0.45), '#14302a', 14);
    const ex = sg(u, 3, 5), cx = 500, sx = 742, off = sg(u, 5, 6.4), z = 196;
    atom(c, cx, z, 38, W5.mix(CU, '#5c9df0', ex).startsWith('rgb') && ex > 0.6 ? '#5c9df0' : CU, ex > 0.6 ? 'Cu²⁺' : 'Cu'); fitText(c, ex > 0.6 ? '+2' : '0', cx, z + 62, 26, CU, 80);
    /* H₂SO₄：S 接 4 個 O，其中兩個帶 H → SO₂＋H₂O…（示意：2 個 O 離開） */
    const P = [[-46, 34], [46, 34], [-40, -36], [40, -36]];
    P.forEach((p, i) => { const dx = i > 1 ? off * (i === 2 ? -72 : 72) : 0, dz = i > 1 ? off * 2 : 0, sd = i === 2 ? -1 : 1; { if (i < 2) { const L = Math.hypot(p[0], p[1]), nx = -p[1] / L * 5, nz = p[0] / L * 5; line(c, sx + nx, z + nz, sx + p[0] + nx, z + p[1] + nz, rgba(w, 0.85), 3.5); line(c, sx - nx, z - nz, sx + p[0] - nx, z + p[1] - nz, rgba(w, 0.85), 3.5); } else line(c, sx + p[0] * 0.35 + dx, z + p[1] * 0.35 + dz, sx + p[0] + dx, z + p[1] + dz, rgba(w, i > 1 ? 0.8 * (1 - off) : 0.8), 4); atom(c, sx + p[0] + dx, z + p[1] + dz, 19, o, 'O'); if (i > 1) { const ox = sx + p[0] + dx, oz = z + p[1] + dz, h2 = sg(u, 5.6, 6.8); atom(c, ox + sd * 27, oz + 6 * off, 11, H_); fade(c, h2, () => { atom(c, lerp(ox - sd * 40, ox - sd * 9, h2), lerp(oz + 80, oz + 26, h2), 11, H_); fitText(c, 'H₂O', ox, oz - 38, 24, w, 80); }); } } });
    atom(c, sx, z, 26, S_, 'S'); fitText(c, ex > 0.95 ? '+4' : '+6', sx, z + 60, 26, S_, 80);
    [0, 1].forEach(i => { const m = sg(u, 3 + i * 0.45, 4.5 + i * 0.45); if (m < 1 && u > 1) { const ex_ = lerp(cx + 30, sx - 24, m), ez = z - 34 + i * 20 - 74 * Math.sin(Math.PI * m); W5.glow(c, ex_, ez, 20, b, 0.5); atom(c, ex_, ez, 11, b); line(c, ex_ - 5, ez, ex_ + 5, ez, INK, 2.5); } });
    fade(c, seg(u, 2.4, 3) * (1 - seg(u, 5, 5.6)), () => fitText(c, '2e⁻', 630, 126, 26, b, 80));
    fade(c, sg(u, 6, 6.8), () => { fitText(c, 'SO₂', sx, 288, 24, y, 80); });
    /* 氣體是誰 */
    fade(c, sg(u, 6.4, 7.2), () => { W5.pill(c, tr('冒出 SO₂', 'gas: SO₂'), 560, 352, y, 26); W5.pill(c, tr('不是 H₂', 'not H₂'), 790, 352, d, 26); });
    fade(c, sg(u, 5, 6), () => fitText(c, tr('Cu + 2H₂SO₄(濃) → CuSO₄ + SO₂ + 2H₂O', 'Cu + 2H₂SO₄(conc) → CuSO₄ + SO₂ + 2H₂O'), 670, 420, 25, w, 510));
    fade(c, sg(u, 5, 6), () => fitText(c, tr('加熱', 'heated'), 670, 456, 23, o, 200));
  }

  /* ── 4 照光分解 ── */
  /* 4HNO₃ → 4NO₂ + O₂ + 2H₂O：16＋4＝20 顆原子各自滑到新位置 */
  const ATOMS = (() => {
    const L = [], S = (k, x, z) => M[k].map(q => [q[0], x + q[1] * 1.12, z + q[2] * 1.12]), A = [], B = [];
    [[540, 196], [650, 196], [540, 304], [650, 304]].forEach(p => A.push(...S('HNO3', p[0], p[1])));
    [[540, 176], [650, 176], [540, 250], [650, 250]].forEach(p => B.push(...S('NO2', p[0], p[1])));
    B.push(...S('O2', 790, 212)); B.push(...S('H2O', 540, 324), ...S('H2O', 650, 324));
    ['N', 'O', 'H'].forEach(e => { const a = A.filter(q => q[0] === e), z = B.filter(q => q[0] === e); a.forEach((q, i) => L.push([e, q[1], q[2], z[i][1], z[i][2]])); });
    return L;
  })();
  function step4(c, s) {
    const u = s.u, Z = 405, sun = sg(u, 0.4, 1.4), q = seg(u, 1.6, 8.5), m = sg(u, 3, 5.4);
    frame(c, tr('濃硝酸怕光：照到光就會分解', 'Conc. HNO₃ breaks down in light'),
      tr('所以要裝在棕色瓶，放在陰涼的地方', 'So keep it in a brown bottle, somewhere cool'), sg(u, 7.4, 8.4));
    bench(c, Z, 440);
    /* 太陽與光線 */
    W5.glow(c, 235, 110, 62, y, 0.6 * sun); atom(c, 235, 110, 25, '#ffd84a'); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + u * 0.2; line(c, 235 + 33 * Math.cos(a), 110 + 33 * Math.sin(a), 235 + 45 * Math.cos(a), 110 + 45 * Math.sin(a), y, 3); }
    const bottle = (x, brown) => {
      const col = brown ? '214,220,190' : mixC([200, 220, 224], [238, 196, 40], q);
      G.wideJar(c, {x, y: Z, w: 130, h: 190, neck: 54, level: 0.6, col, colA: 0.65, gas: '181,84,28', gasA: brown ? 0 : q, stopper: 1, inner: (c, g) => {
        if (!brown) bubbles(c, x - 50, x + 50, 384, g.surfY, u, 9, sg(u, 2, 3), 0.5, '#ffffff', 3.5);
        else { const gr = c.createLinearGradient(x - 65, 0, x + 65, 0); gr.addColorStop(0, 'rgba(96,46,14,0.92)'); gr.addColorStop(0.35, 'rgba(158,84,30,0.72)'); gr.addColorStop(1, 'rgba(84,40,12,0.94)'); c.fillStyle = gr; c.fillRect(x - 80, 150, 160, 290); }
      }});
    };
    bottle(130, false); bottle(340, true);
    for (let j = 0; j < 3; j++) [[-1, 130], [1, 340]].forEach(([k, bx]) => {
      const x0 = 235 + k * (36 + j * 6), z0 = 128 + j * 12, x1 = bx - k * (24 - j * 26) * -1 * 0.6, z1 = 280 + j * 30, end = k < 0 ? [x1, z1] : [bx - 66, z1 - 6], f = (u * 0.7 + j / 3) % 1;
      fade(c, sun * 0.75, () => line(c, x0, z0, end[0], end[1], rgba(y, 0.55), 2.5));
      fade(c, sun, () => { const px = lerp(x0, end[0], f), pz = lerp(z0, end[1], f); c.beginPath(); c.arc(px, pz, 5, 0, TAU); c.fillStyle = '#fff3b0'; c.fill(); });
      if (k > 0 && f < 0.35) fade(c, sun * (1 - f / 0.35), () => line(c, end[0], end[1], end[0] - 34, end[1] + 16, y, 3));
    });
    fitText(c, tr('透明瓶', 'clear glass'), 130, Z + 32, 25, w, 170); fitText(c, tr('棕色瓶', 'brown glass'), 340, Z + 32, 25, w, 170);
    fade(c, sg(u, 5, 6), () => fitText(c, tr('變黃', 'turns yellow'), 130, Z + 61, 23, y, 180)); fade(c, sg(u, 5.4, 6.4), () => fitText(c, tr('擋住光', 'light blocked'), 340, Z + 61, 23, g, 180));
    /* 右：原子重排 */
    box(c, 470, 96, 450, 280, rgba(w, 0.45), '#14302a', 14);
    if (m < 0.05) for (let i = 0; i < 3; i++) { const f = seg(u, 1.6 + i * 0.4, 2.8 + i * 0.4); if (f > 0 && f < 1) { const x = lerp(900, 670, f); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); for (let j = 0; j < 28; j++) c.lineTo(x + j * 1.8, 170 + i * 60 + 7 * Math.sin(j * 0.75)); c.stroke(); } }
    ATOMS.slice().sort((p, r) => 'OHN'.indexOf(p[0]) - 'OHN'.indexOf(r[0])).forEach((p, i) => { const h = Math.sin(Math.PI * m) * 16, e = EL[p[0]]; atom(c, lerp(p[1], p[3], m) + h * Math.sin(i * 2), lerp(p[2], p[4], m) + h * Math.cos(i * 3), e[1] * 1.12, e[0]); });
    fade(c, 1 - seg(u, 3, 3.6), () => fitText(c, '4HNO₃', 595, 132, 26, w, 200));
    fade(c, sg(u, 5.2, 6), () => { fitText(c, '4NO₂', 595, 126, 26, '#f0925a', 160); fitText(c, '2H₂O', 730, 324, 26, w, 100); fitText(c, 'O₂', 790, 176, 26, o, 100); });
    fade(c, sg(u, 5.8, 6.6), () => { fitText(c, '4HNO₃ → 4NO₂ + O₂ + 2H₂O', 695, 412, 27, w, 440); fitText(c, tr('照光產生的 NO₂ 溶在酸裡，液體變黃', 'light; dissolved NO₂ turns it yellow'), 695, 450, 23, '#f0c27a', 450); });
  }

  /* ── 5 保存 ── */
  function step5(c, s) {
    const u = s.u, Z = 400, X = [122, 338, 575, 815];
    frame(c, tr('怕什麼，就隔開什麼', 'Keep each reagent away from what attacks it'), '2NaOH + SiO₂ → Na₂SiO₃ + H₂O', sg(u, 6.6, 7.4));
    bench(c, Z);
    /* Na、P₄ 落進液體 */
    [[X[0], '236,208,130', 0.3, 0], [X[1], WATER, 2.1, 1]].forEach(([x, col, t0, P]) => {
      const f = seg(u, t0, t0 + 0.55), k = sg(u, t0 + 0.55, t0 + 1.5), lid = sg(u, t0 + 1.4, t0 + 2);
      const lump = (dx, z, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, R = r * (0.85 + 0.25 * rnd(i + dx + 30)); c.lineTo(x + dx + R * Math.cos(a), z + R * 0.8 * Math.sin(a)); } c.closePath(); const gr = c.createLinearGradient(x + dx - r, z - r, x + dx + r, z + r); if (P) { gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, '#d9cd8a'); } else { gr.addColorStop(0, '#f4f8fa'); gr.addColorStop(1, '#8c999f'); } c.fillStyle = gr; c.fill(); };
      const at = (dx, r, e) => lump(dx, f < 1 ? lerp(118, 268, f * f) - e : lerp(268 - e, 372 - e * 0.35, k), r);
      if (f < 1) { at(-14, 15, 0); at(14, 13, 20); }
      G.wideJar(c, {x, y: Z, w: 130, h: 185, level: 0.62, col, colA: 0.55, stopper: lid, inner: () => { if (f >= 1) { at(-22, 17, 0); at(20, 15, 6); } }});
      fitText(c, P ? tr('白磷', 'white P₄') : tr('鈉 Na', 'sodium Na'), x, Z + 30, 26, w, 200); fade(c, k, () => { fitText(c, P ? tr('泡水裡', 'under water') : tr('泡煤油裡', 'under kerosene'), x, Z + 62, 24, P ? b : y, 210); });
      fade(c, sg(u, t0 + 1.4, t0 + 2.2), () => fitText(c, P ? tr('空氣中會自燃', 'ignites in air') : tr('怕水和氧', 'reacts: water, O₂'), x, 122, 24, o, 210));
    });
    line(c, 456, 100, 456, 470, rgba(w, 0.3), 2, true);
    /* NaOH：玻璃瓶＋玻璃塞 → 黏住 */
    { const x = X[2], q = sg(u, 4.6, 7), pull = u > 7.2 ? 3 * Math.sin((u - 7.2) * 9) * (1 - seg(u, 9.4, 10)) : 0;
      G.wideJar(c, {x, y: Z, w: 130, h: 185, neck: 70, level: 0.68, col: WATER, colA: 0.5, stopper: 1});
      c.save(); c.beginPath(); c.rect(x - 60, 172, 120, 74); c.clip();
      for (let i = 0; i < 46; i++) { const m = clamp(q * 1.8 - rnd(i)); if (m <= 0) continue; const a = rnd(i + 5) * TAU; c.beginPath(); c.arc(x + 42 * Math.cos(a), 196 + (i % 3) * 5 + 6 * Math.sin(a), m * (3 + 3 * rnd(i + 9)), 0, TAU); c.fillStyle = i % 3 ? '#ffffff' : '#dfe6e4'; c.fill(); }
      c.restore();
      fade(c, sg(u, 7, 7.5), () => { vec(c, x - 66, 178 + pull, x - 66, 138 + pull, o, 5); vec(c, x + 66, 178 + pull, x + 66, 138 + pull, o, 5); fitText(c, tr('黏住，拔不開', 'stuck fast'), x, 122, 24, o, 210); });
      fade(c, sg(u, 6, 6.8), () => fitText(c, 'Na₂SiO₃', x + 54, 206, 24, w, 120, 'left'));
      fitText(c, tr('NaOH 溶液', 'NaOH solution'), x, Z + 30, 26, w, 220); fade(c, sg(u, 7.4, 8.2), () => fitText(c, tr('玻璃塞 ✗', 'glass stopper ✗'), x, Z + 62, 24, o, 210)); }
    /* 塑膠瓶 */
    fade(c, sg(u, 7.8, 8.6), () => { const x = X[3], z = Z - 6; G.shadow(c, x, z, 170); const gr = c.createLinearGradient(x - 62, 0, x + 62, 0); gr.addColorStop(0, '#a9bcc0'); gr.addColorStop(0.3, '#f3f7f6'); gr.addColorStop(1, '#93a7ac');
      c.beginPath(); c.moveTo(x - 24, 208); c.lineTo(x - 24, 222); c.bezierCurveTo(x - 28, 236, x - 62, 236, x - 62, 262); c.lineTo(x - 62, z - 10); c.quadraticCurveTo(x - 62, z, x - 52, z); c.lineTo(x + 52, z); c.quadraticCurveTo(x + 62, z, x + 62, z - 10); c.lineTo(x + 62, 262); c.bezierCurveTo(x + 62, 236, x + 28, 236, x + 24, 222); c.lineTo(x + 24, 208); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.stroke();
      const cap = c.createLinearGradient(x - 31, 0, x + 31, 0); cap.addColorStop(0, '#1f6f9a'); cap.addColorStop(0.4, '#6cc7ee'); cap.addColorStop(1, '#1b5f86'); W5.rr(c, x - 31, 178, 62, 34, 5); c.fillStyle = cap; c.fill(); for (let i = -4; i < 5; i++) line(c, x + i * 6.5, 184, x + i * 6.5, 208, 'rgba(13,32,26,0.3)', 1.5);
      box(c, x - 46, 288, 92, 52, null, '#17332a', 6); fitText(c, 'NaOH', x, 315, 26, w, 84);
      fitText(c, tr('NaOH 溶液', 'NaOH solution'), x, Z + 30, 26, w, 220); fitText(c, tr('塑膠瓶或橡皮塞 ✓', 'plastic / rubber ✓'), x, Z + 62, 24, g, 214); });
  }
  mount('conc', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
