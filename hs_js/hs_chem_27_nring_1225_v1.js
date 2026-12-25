/* hs_chem_27 Animation: 含氮與苯環 胺、醯胺、苯環家族、乙醯胺酚、阿斯匹靈 (cvs-nring, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const CD = window.ChemDropper, CG = window.ChemGlass;
  const DARK = '#0d201a', PANEL = '#14302a', TAU = Math.PI * 2;
  const sg = (u, a, z) => W5.ease((u - a) / (z - a));                     /* u 秒在 [a,z] 的緩動 0..1 */
  const withA = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore(); };
  const mixc = (p, q, t) => p.map((v, i) => Math.round(lerp(v, q[i], clamp(t)))).join(',');
  const frame = (c, t, f) => { fitText(c, t, 480, 42, 30, w, 920); if (f) fitText(c, f, 480, 507, 25, y, 920); };

  /* ── 結構式：原子球、原子團（膠囊）、鍵、苯環 ── */
  const AT = {C: ['#46564f', '#dfe9e4', w, 20], H: ['#f6f3ea', '#ffffff', DARK, 16], O: ['#ff8040', '#ffb38c', DARK, 19], N: ['#4dd2ff', '#a6e9ff', DARK, 19]};
  function atom(c, el, x, z, a = 1, mark) {
    withA(c, a, () => {
      const q = AT[el];
      if (q) {
        const r = q[3], gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, 1, x, z, r);
        gr.addColorStop(0, q[1]); gr.addColorStop(0.45, q[0]); gr.addColorStop(1, W5.mix(q[0], '#0b1a15', 0.2));
        c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill(); c.strokeStyle = q[1]; c.lineWidth = 2.5; c.stroke();
        if (mark) { c.beginPath(); c.arc(x, z, r + 4.5, 0, TAU); c.strokeStyle = mark; c.lineWidth = 3.5; c.stroke(); }
        fitText(c, el, x, z + 1, 22, q[2], 40);
      } else {
        c.font = '600 22px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
        const wd = c.measureText(el).width + 14;
        box(c, x - wd / 2, z - 18, wd, 36, mark || '#dfe9e4', '#2c3c36', 13); fitText(c, el, x, z + 1, 22, w, 130);
      }
    });
  }
  function bond(c, x, z, X, Z, n = 1, a = 1, col = '#dfe9e4') {
    withA(c, a, () => {
      const L = Math.hypot(X - x, Z - z) || 1, px = -(Z - z) / L * 5.5, pz = (X - x) / L * 5.5;
      if (n === 1) line(c, x, z, X, Z, col, 4.5);
      else { line(c, x + px, z + pz, X + px, Z + pz, col, 4); line(c, x - px, z - pz, X - px, Z - pz, col, 4); }
    });
  }
  /* A：[元素, x, y, 透明度, 標記色]；B：[i, j, 鍵級, 透明度] */
  function mol(c, A, B) {
    B.forEach(q => bond(c, A[q[0]][1], A[q[0]][2], A[q[1]][1], A[q[1]][2], q[2] || 1, q[3] == null ? 1 : q[3]));
    A.forEach(q => atom(c, q[0], q[1], q[2], q[3] == null ? 1 : q[3], q[4]));
  }
  const V = (x, z, R, i, rot = 0) => [x + R * Math.cos(rot + i * TAU / 6), z + R * Math.sin(rot + i * TAU / 6)];
  function ring(c, x, z, R, rot = 0, col = '#dfe9e4', lw = 4.5) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) { const q = V(x, z, R, i, rot); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.closePath(); c.stroke();
    for (let i = 0; i < 6; i += 2) {
      const p = V(x, z, R * 0.78, i, rot), q = V(x, z, R * 0.78, i + 1, rot);
      line(c, lerp(p[0], q[0], 0.08), lerp(p[1], q[1], 0.08), lerp(q[0], p[0], 0.08), lerp(q[1], p[1], 0.08), col, lw * 0.85);
    }
    c.restore();
  }
  const charge = (c, str, x, z, a = 1) => withA(c, a, () => {
    c.beginPath(); c.arc(x, z, 11, 0, TAU); c.fillStyle = DARK; c.fill(); const col = str === '+' ? o : b; c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
    line(c, x - 5.5, z, x + 5.5, z, col, 3); if (str === '+') line(c, x, z - 5.5, x, z + 5.5, col, 3);
  });
  /* 圈出官能基：沿著原子連線長出一圈外框（畫在分子下面） */
  function blob(c, segs, r, col, k, bg = DARK, poly) {
    if (k <= 0.02) return; r *= 0.5 + 0.5 * k;
    withA(c, k, () => {
      c.lineCap = 'round'; c.lineJoin = 'round';
      const path = () => { c.beginPath(); segs.forEach(q => { c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); }); };
      const pass = (cl, lw) => { c.strokeStyle = c.fillStyle = cl; c.lineWidth = lw; if (poly) { c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.stroke(); } path(); c.stroke(); };
      pass(col, 2 * r + 6); pass(W5.mix(bg, col, 0.24), 2 * r);
    });
  }
  /* 滴管在試管口上方滴 n 滴；回傳已滴入的比例 */
  function drops(c, x, tipY, surfY, u, t0, n, rgb, len = 30) {
    const D = 1.0, i = Math.floor((u - t0) / D), on = u > t0 && i < n, q = on ? (u - t0) / D - i : 0, done = clamp((u - t0) / D / n);
    CD.draw(c, {x, y: tipY, len, fill: 0.85 - 0.6 * done, col: 'rgba(' + rgb + ',0.8)', squeeze: on ? CD.squeezeAt(q) : 0});
    if (on) CD.drip(c, {x, tipY, surfY, q, col: 'rgba(' + rgb + ',0.95)', r: 5});
    return done;
  }
  const STEPS = [10, 11, 11, 10, 11];
  const pan = (c, x, wd, t, col) => { box(c, x, 74, wd, 404, rgba(col, 0.6), PANEL, 16); fitText(c, t, x + wd / 2, 102, 25, col, wd - 30); };
  const dots = (c, x, z, vert, a) => withA(c, a, () => [-7, 7].forEach(q => { c.beginPath(); c.arc(x + (vert ? 0 : q), z + (vert ? q : 0), 4.5, 0, TAU); c.fillStyle = y; c.fill(); }));

  /* 1 胺 */
  function step1(c, s) {
    const u = s.u, Y = 215, h = sg(u, 2.6, 4.2), on = sg(h, 0.75, 1);
    frame(c, tr('胺：N 的孤對電子接住 H⁺，所以呈鹼性', 'Amines: the lone pair on N takes H⁺, so they are basic'),
      tr('接上 H⁺ 後，N 有 4 個鍵，帶正電', 'After taking H⁺, N has 4 bonds and a positive charge'));
    [[24, 0], [490, 1]].forEach(([px, ar]) => {
      pan(c, px, 446, ar ? tr('苯胺 C₆H₅NH₂', 'Aniline C₆H₅NH₂') : tr('甲胺 CH₃NH₂', 'Methylamine CH₃NH₂'), ar ? pink : b);
      const nx = px + 178, end = nx + 62, st = ar ? lerp(px + 410, px + 318, sg(u, 1.2, 2.6)) : lerp(px + 334, px + 304, sg(u, 1.2, 2.6)), Hx = lerp(st, end, h);
      if (ar) { ring(c, px + 74, Y, 44); bond(c, px + 118, Y, nx, Y); } else { bond(c, px + 92, Y, nx, Y); atom(c, 'CH₃', px + 92, Y); }
      bond(c, nx, Y, end, Y, 1, on);
      mol(c, [['N', nx, Y], ['H', nx, Y - 64], ['H', nx, Y + 64]], [[0, 1], [0, 2]]);
      const pulse = 0.65 + 0.35 * Math.sin(u * 5);
      dots(c, lerp(nx + 29, nx + 31, h), Y, true, (h > 0 ? 1 : pulse) * (1 - on));
      withA(c, sg(u, 0.4, 1) * (1 - sg(u, 2.4, 2.9)), () => fitText(c, tr('孤對電子', 'lone pair'), nx + 26, Y + 40 - 80, 23, y, 160, 'left'));
      if (!ar) {
        const wx = st + 56, av = sg(u, 0.8, 1.4);
        bond(c, Hx, Y, wx, Y, 1, av * (1 - sg(h, 0, 0.35))); mol(c, [['O', wx, Y, av], ['H', wx + 32, Y + 48, av]], [[0, 1, 1, av]]);
        charge(c, '−', wx + 26, Y - 22, sg(h, 0.2, 0.6)); atom(c, 'H', Hx, Y, av, y);
      } else { const av = sg(u, 0.8, 1.4); atom(c, 'H', Hx, Y, av, y); charge(c, '+', Hx + 23, Y - 20, av * (1 - on)); }
      charge(c, '+', nx + 27, Y - 27, on);
      withA(c, on, () => fitText(c, ar ? 'C₆H₅NH₂ ＋ H⁺ → C₆H₅NH₃⁺' : 'CH₃NH₂ ＋ H₂O ⇌ CH₃NH₃⁺ ＋ OH⁻', px + 223, 338, 25, w, 426));
      if (!ar) {                                                            /* 紅色石蕊試紙變藍 */
        const k = sg(u, 5.2, 7.6); c.save(); W5.rr(c, px + 40, 392, 130, 42, 5); c.clip(); c.fillStyle = '#e0637a'; c.fillRect(px + 40, 392, 130, 42);
        c.fillStyle = '#4a7fe0'; c.fillRect(px + 170 - 130 * k, 392, 130 * k + 1, 42); c.restore();
        fitText(c, k > 0.6 ? tr('紅色石蕊試紙變藍', 'Red litmus turns blue') : tr('紅色石蕊試紙', 'Red litmus'), px + 186, 413, 24, k > 0.6 ? b : d, 250, 'left');
      } else withA(c, sg(u, 5.2, 6.4), () => fitText(c, tr('能和酸反應，但鹼性比甲胺弱', 'Reacts with acid; a weaker base'), px + 223, 413, 24, pink, 420));
    });
  }

  /* 2 醯胺 */
  function step2(c, s) {
    const u = s.u, near = sg(u, 0.7, 1.7), out = sg(u, 2, 3.2), jn = sg(u, 3.1, 4.3), wt = sg(u, 3.6, 4.8), Y = 172;
    frame(c, tr('醯胺：羧酸和胺脫去一分子水', 'Amides: a carboxylic acid and an amine lose one water'),
      tr('N 的孤對電子被旁邊的 C=O 拉住，不易接 H⁺，所以近乎中性', 'C=O pulls on the lone pair of N, so it hardly takes H⁺: nearly neutral'));
    const C1 = 230, al = -95 * near, N = lerp(620 + al, C1 + 88, jn), M = lerp(706 + al, C1 + 176, jn);
    const wx = lerp(405, 620, wt), wy = Y + 62 * Math.sin(Math.PI * (out + wt) / 2);
    const Oa = [lerp(315, wx, out), lerp(Y, wy, out)], hq = lerp(0, 145, out) * Math.PI / 180, hr = lerp(57, 53, out), Ha = [Oa[0] + hr * Math.cos(hq), Oa[1] + hr * Math.sin(hq)], Hb = [lerp(562 + al, wx + 44, out), lerp(Y, wy + 30, out)];
    blob(c, [[Oa[0], Oa[1], Hb[0], Hb[1]], [Oa[0], Oa[1], Ha[0], Ha[1]]], 28, b, sg(u, 1.4, 1.9) * (1 - sg(u, 4.6, 5.1)));
    blob(c, [[C1, Y - 68, C1, Y], [C1, Y, N, Y], [N, Y, N, Y - 60]], 27, g, sg(u, 4.4, 5.2));
    bond(c, C1, Y, ...Oa, 1, 1 - sg(out, 0, 0.3)); bond(c, ...Oa, ...Ha); bond(c, ...Hb, N, Y, 1, 1 - sg(out, 0, 0.3)); bond(c, ...Hb, ...Oa, 1, sg(out, 0.6, 1)); bond(c, C1, Y, N, Y, 1, sg(jn, 0.8, 1));
    mol(c, [['CH₃', 142, Y], ['C', C1, Y], ['O', C1, Y - 68], ['N', N, Y], ['H', N, Y - 60], ['CH₃', M, Y]], [[0, 1], [1, 2, 2], [3, 4], [3, 5]]);
    atom(c, 'O', ...Oa); atom(c, 'H', ...Ha); atom(c, 'H', ...Hb);
    withA(c, 1 - near, () => fitText(c, '＋', 466, Y, 34, w, 60));
    const e = sg(u, 4.6, 5.2), pull = 0.5 + 0.5 * Math.sin(u * 3);
    dots(c, N - 5 * pull * e, Y + 32, false, 1); withA(c, e, () => vec(c, N - 20, Y + 40, C1 + 18, Y + 40, y, 3.5));
    withA(c, 1 - near, () => { fitText(c, tr('羧酸', 'acid'), 250, 250, 24, o, 160); fitText(c, tr('胺', 'amine'), 706, 235, 24, b, 160); });
    withA(c, e, () => {
      fitText(c, tr('醯胺基 -CONH-', 'Amide -CONH-'), 274, 250, 25, g, 240);
      fitText(c, '＋', 526, Y - 4, 34, w, 60); fitText(c, 'H₂O', 620, 250, 25, b, 80);
      W5.pill(c, tr('近乎中性', 'nearly neutral'), 830, Y + 6, y, 25);
    });
    /* 蛋白質長鏈 */
    box(c, 24, 292, 912, 184, rgba(d, 0.5), PANEL, 16);
    fitText(c, tr('蛋白質：胺基酸靠醯胺鍵（肽鍵）一個接一個', 'Proteins: amino acids linked one by one by amide (peptide) bonds'), 480, 320, 25, w, 880);
    const cols = [y, pink, b, o, g], Z = 392, px = i => 104 + i * 188;
    for (let i = 0; i < 5; i++) {
      const t0 = 5 + i * 0.85, k = i ? sg(u, t0, t0 + 0.8) : 1, x = lerp(px(i) + 34, px(i), k), a = i ? 0.35 + 0.65 * k : 1;
      if (i) {
        const L = sg(k, 0.7, 1), m = (px(i) + px(i - 1)) / 2;
        withA(c, L, () => { line(c, px(i - 1) + 26, Z, px(i) - 26, Z, '#dfe9e4', 4.5); box(c, m - 52, Z - 19, 104, 38, g, '#1c4a3c', 12); fitText(c, 'CO-NH', m, Z + 1, 23, w, 96); });
        const f = clamp((u - t0 - 0.65) / 1), wz = Z + 26 + 32 * f;
        if (f > 0) withA(c, 1 - 0.25 * f, () => fitText(c, 'H₂O', m, wz, 22, b, 70));
      }
      withA(c, a, () => { W5.ball(c, x, Z, 27, cols[i]); });
    }
  }

  /* 3 苯環家族 */
  const SUB = {
    H: [[['H', 0, 0]], []],
    CH3: [[['C', 4, 0], ['H', 4, -54], ['H', 58, 0], ['H', 4, 54]], [[0, 1], [0, 2], [0, 3]]],
    OH: [[['O', 0, 0], ['H', 50, 30]], [[0, 1]]],
    NH2: [[['N', 0, 0], ['H', 36, -46], ['H', 36, 46]], [[0, 1], [0, 2]]],
    COOH: [[['C', 4, 0], ['O', 40, -54], ['O', 40, 54], ['H', 98, 54]], [[0, 1, 2], [0, 2], [2, 3]]]
  };
  const FAM = [['H', '-H', '苯', 'Benzene', '中性', 'neutral', '#dfe9e4'], ['CH3', '-CH₃', '甲苯', 'Toluene', '中性', 'neutral', y], ['OH', '-OH', '苯酚', 'Phenol', '弱酸', 'weak acid', o],
    ['NH2', '-NH₂', '苯胺', 'Aniline', '弱鹼', 'weak base', b], ['COOH', '-COOH', '苯甲酸', 'Benzoic acid', '弱酸', 'weak acid', pink]];
  function step3(c, s) {
    const u = s.u, P = 1.95, cur = Math.min(4, Math.floor(u / P)), rx = 440, ry = 186;
    frame(c, tr('苯環不變，換一個取代基，就是另一種化合物', 'Same benzene ring, new substituent, new compound'),
      tr('苯甲酸的酸性比苯酚強', 'Benzoic acid is a stronger acid than phenol'));
    const cx = i => 24 + 91 + i * 182.5;
    FAM.forEach((q, i) => {
      const k = i < cur ? 1 : i === cur ? sg(u, i * P + (i === 4 ? 0.9 : 1.35), i * P + (i === 4 ? 1.5 : 1.95)) : 0;
      box(c, cx(i) - 86, 312, 172, 164, k > 0.5 ? q[6] : rgba(d, 0.35), PANEL, 14);
      withA(c, k, () => {
        ring(c, cx(i) - 44, 354, 25, 0, '#dfe9e4', 3.5); line(c, cx(i) - 19, 354, cx(i) - 4, 354, '#dfe9e4', 3.5);
        fitText(c, q[1].slice(1), cx(i) + 1, 354, 25, q[6], 84, 'left');
        fitText(c, tr(q[2], q[3]), cx(i), 408, 26, w, 162); fitText(c, tr(q[4], q[5]), cx(i), 446, 23, q[6], 160);
      });
    });
    ring(c, rx, ry, 60);
    FAM.forEach((q, i) => {
      if (i > cur) return;
      const v = u - i * P, a = i ? sg(v, 0, 0.55) : 1, e = i === 4 ? 0 : sg(v, 1.35, 1.95); if (e >= 1) return;
      const X = lerp(lerp(rx + 280, rx + 122, a), cx(i) + 20, e), Z = lerp(ry, 354, e), S = SUB[q[0]];
      withA(c, a * (1 - e * 0.9), () => {
        bond(c, rx + 60, ry, X, Z, 1, sg(a, 0.8, 1) * (1 - sg(e, 0, 0.25)));
        mol(c, S[0].map(p => [p[0], X + p[1], Z + p[2], 1, e > 0 ? null : undefined]), S[1]);
      });
      const la = a * (1 - sg(e, 0, 0.4));
      withA(c, la, () => { fitText(c, tr(q[2], q[3]), 200, 170, 36, q[6], 330); fitText(c, tr('接上 ', 'with ') + q[1], 200, 216, 26, w, 300); });
    });
    fitText(c, tr('苯環固定', 'ring stays'), 800, 150, 25, d, 260); fitText(c, tr('只換右邊的取代基', 'only the group changes'), 800, 188, 25, d, 270);
  }

  /* 4 乙醯胺酚 */
  function step4(c, s) {
    const u = s.u, Y = 186, rx = 420, a = sg(u, 0.3, 1.5), e = sg(u, 1.3, 2.5), k1 = sg(u, 3, 3.8), k2 = sg(u, 4, 4.8), R = 54;
    frame(c, tr('一個分子兩種官能基：乙醯胺酚（普拿疼的成分）', 'Two groups in one molecule: paracetamol'),
      tr('有酚的 -OH，所以遇 FeCl₃ 變紫色；醯胺基近乎中性', 'The phenol -OH gives purple with FeCl₃; the amide is nearly neutral'));
    const dx = -170 * (1 - a), ex = 200 * (1 - e), O = [rx - 114 + dx, Y], H = [rx - 172 + dx, Y], N = [rx + 122 + ex, Y], C = [rx + 206 + ex, Y];
    blob(c, [[rx - R, Y, ...O], [...O, ...H]], 27, pink, k1, DARK, [0, 1, 2, 3, 4, 5].map(i => V(rx, Y, R, i)));
    blob(c, [[...N, N[0], Y + 62], [...N, ...C], [...C, C[0], Y - 68]], 27, g, k2);
    ring(c, rx, Y, R); bond(c, rx - R, Y, ...O, 1, sg(a, 0.75, 1)); bond(c, rx + R, Y, ...N, 1, sg(e, 0.75, 1));
    mol(c, [['O', ...O, a], ['H', ...H, a]], [[0, 1, 1, a]]);
    mol(c, [['N', ...N, e], ['H', N[0], Y + 62, e], ['C', ...C, e], ['O', C[0], Y - 68, e], ['CH₃', C[0] + 88, Y, e]], [[0, 1, 1, e], [0, 2, 1, e], [2, 3, 2, e], [2, 4, 1, e]]);
    withA(c, k1, () => fitText(c, tr('酚：-OH 直接接苯環', 'Phenol: -OH on the ring'), 372, 306, 26, pink, 300));
    withA(c, k2, () => fitText(c, tr('醯胺：-CONH-', 'Amide: -CONH-'), 650, 306, 26, g, 260));
    /* FeCl₃ 檢驗 */
    const ink = sg(u, 6.4, 8.4), tx = 120;
    CG.tube(c, {x: tx, y: 330, len: 142, r: 24, fill: 0.55, col: mixc([170, 215, 235], [112, 62, 190], ink), colA: 0.55 + 0.35 * ink, t: u});
    drops(c, tx, 312, 392, u, 5.4, 2, '226,160,40', 40);
    box(c, 200, 346, 720, 114, rgba(d, 0.5), PANEL, 16);
    fitText(c, tr('滴入 FeCl₃', 'Add FeCl₃'), 226, 382, 25, d, 300, 'left');
    withA(c, ink, () => fitText(c, tr('變紫色：分子裡有酚', 'Purple: a phenol is present'), 226, 424, 28, '#c99bff', 670, 'left'));
  }

  /* 5 阿斯匹靈 */
  function step5(c, s) {
    const u = s.u, rx = 200, ry = 270, R = 66, K = [sg(u, 1.6, 2.4), sg(u, 4, 4.8), sg(u, 6.4, 7.2)], rot = Math.PI / 6;
    frame(c, tr('找出全部官能基：阿斯匹靈', 'Find every group: aspirin'),
      tr('沒有直接接在苯環上的 -OH，所以遇 FeCl₃ 不變紫色', 'No -OH directly on the ring, so FeCl₃ gives no purple colour'));
    const p1 = V(rx, ry, R, 5, rot), p2 = V(rx, ry, R, 0, rot);
    const C1 = [p1[0] + 66, p1[1] - 38], O1 = [C1[0], C1[1] - 70], O2 = [C1[0] + 66, C1[1] + 24], H = [O2[0] + 56, O2[1] - 26];
    const Oe = [p2[0] + 66, p2[1] + 38], Ce = [Oe[0] + 8, Oe[1] + 74], Od = [Ce[0] - 68, Ce[1] + 26], Me = [Ce[0] + 80, Ce[1] + 20];
    blob(c, [], 17, y, K[0], DARK, [0, 1, 2, 3, 4, 5].map(i => V(rx, ry, R, i, rot)));
    blob(c, [[...C1, ...O1], [...C1, ...O2], [...O2, ...H]], 27, o, K[1]); blob(c, [[...Oe, ...Ce], [...Ce, ...Od]], 27, g, K[2]);
    ring(c, rx, ry, R, rot); bond(c, ...p1, ...C1); bond(c, ...p2, ...Oe);
    mol(c, [['C', ...C1], ['O', ...O1], ['O', ...O2], ['H', ...H]], [[0, 1, 2], [0, 2], [2, 3]]);
    mol(c, [['O', ...Oe], ['C', ...Ce], ['O', ...Od], ['CH₃', ...Me]], [[0, 1], [1, 2, 2], [1, 3]]);
    /* 放大鏡依序掃過 */
    const G = [[520, 400], [rx, ry], [(C1[0] + O2[0]) / 2, C1[1]], [(Oe[0] + Ce[0]) / 2 - 14, (Oe[1] + Ce[1]) / 2 + 8], [505, 330]];
    const tt = [[0.4, 1.6], [2.8, 4], [5.2, 6.4], [7.6, 8.6]]; let gx = G[0][0], gz = G[0][1];
    tt.forEach((q, i) => { const f = sg(u, q[0], q[1]); gx = lerp(gx, G[i + 1][0], f); gz = lerp(gz, G[i + 1][1], f); });
    withA(c, 1 - sg(u, 8, 8.6), () => {
      line(c, gx + 54, gz + 54, gx + 96, gz + 96, '#c98a4b', 13); c.beginPath(); c.arc(gx, gz, 76, 0, TAU); c.fillStyle = 'rgba(200,235,250,0.10)'; c.fill(); c.strokeStyle = '#dfe9e4'; c.lineWidth = 6; c.stroke();
    });
    /* 清單 */
    [[tr('苯環', 'Benzene ring'), 'C₆H₄', y], [tr('羧基', 'Carboxyl'), '-COOH', o], [tr('酯基', 'Ester'), '-COO-', g]].forEach((q, i) => {
      const z = 104 + i * 120, k = K[i];
      box(c, 580, z, 350, 98, k > 0.5 ? q[2] : rgba(d, 0.35), PANEL, 14); box(c, 602, z + 31, 36, 36, k > 0.5 ? q[2] : d, null, 6, 3);
      if (k > 0) { c.save(); c.strokeStyle = q[2]; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([46 * k, 100]); c.beginPath(); c.moveTo(609, z + 49); c.lineTo(618, z + 59); c.lineTo(633, z + 38); c.stroke(); c.restore(); }
      withA(c, 0.12 + k, () => { if (k > 0.02) { fitText(c, q[0], 660, z + 49, 28, w, 160, 'left'); fitText(c, q[1], 912, z + 49, 27, q[2], 110, 'right'); } });
      if (k <= 0.02) fitText(c, '？', 672, z + 49, 28, d, 60);
    });
  }
  mount('nring', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
