/* hs_chem_27 Animation: 含氧官能基 醇／酚、醚、醛／酮、羧酸、酯 (cvs-oxy, 960 × 540) */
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
  const STEPS = [11, 11, 10, 10, 11];
  const pan = (c, x, wd, t, col) => { box(c, x, 74, wd, 404, rgba(col, 0.6), PANEL, 16); fitText(c, t, x + wd / 2, 102, 25, col, wd - 30); };
  const CLEAR = [170, 215, 235], TUBE = {len: 150, r: 23};

  /* 1 醇與酚 */
  function step1(c, s) {
    const u = s.u, at = sg(u, 0.3, 1.8), H2 = sg(u, 5.6, 6.1);
    frame(c, tr('醇與酚：同樣是 -OH，接的地方不同', 'Alcohols and phenols: same -OH, different place'),
      tr('-OH 接碳鏈是醇（近中性）；直接接苯環是酚（弱酸）', '-OH on a chain: alcohol (near neutral); on a benzene ring: phenol (weak acid)'));
    [[24, 0], [490, 1]].forEach(([px, ph]) => {
      pan(c, px, 446, ph ? tr('酚：苯酚 C₆H₅OH', 'Phenol: C₆H₅OH') : tr('醇：乙醇 C₂H₅OH', 'Alcohol: ethanol C₂H₅OH'), ph ? pink : g);
      const Y = 180, ox = px + 262, hx = px + 320, come = sg(u, 2.2, 3.3), fly = (1 - at);
      const sx = 95 * fly, sy = 85 * fly;
      const part = (reacted, a) => withA(c, a, () => {
        if (ph) { ring(c, px + 152, Y, 46); bond(c, px + 198, Y, ox, Y, 1, sg(u, 1.5, 1.9)); }
        else mol(c, [['CH₃', px + 122, Y], ['CH₂', px + 196, Y], ['O', ox, Y, 0]], [[0, 1], [1, 2, 1, sg(u, 1.5, 1.9)]]);
        const t = reacted ? sg(u, 3.4, 4.2) : 0, back = ph ? 0 : sg(u, 3.5, 4.5), dn = reacted ? sg(u, 4.3, 5.1) : 0;
        /* OH⁻ */
        if (reacted || !ph) {
          const X = px + 378 - 8 * dn, Z = lerp(Y + 80, Y, come) + 80 * Math.max(back, dn) , av = ph ? sg(u, 2.1, 2.7) : sg(u, 2.1, 2.7) * (1 - sg(u, 4.6, 5.4));
          const hX = lerp(hx, X - 42, t), hZ = lerp(Y, Z + (t > 0 ? 22 * dn : 0), t);
          bond(c, ox + sx, Y + sy, hx + sx, Y + sy, 1, 1 - sg(t, 0, 0.4));
          withA(c, av, () => { bond(c, hX, hZ, X, Z, 1, reacted ? sg(t, 0.6, 1) : 0); bond(c, X, Z, X + 42, Z + 22 * dn); atom(c, 'O', X, Z); atom(c, 'H', X + 42, Z + 22 * dn); charge(c, '−', X + 6, Z - 30, 1 - t); });
          atom(c, 'O', ox + sx, Y + sy, 1, y); atom(c, 'H', hX + sx, hZ + sy, 1, y); if (reacted) charge(c, '−', ox + 4, Y - 32, t);
        } else mol(c, [['O', ox, Y, 1, y], ['H', hx, Y, 1, y]], [[0, 1]]);
      });
      if (ph) { part(true, 1 - H2); part(false, H2); } else part(false, 1);
      /* 試管＋FeCl₃ */
      const tx = px + 58, ink = sg(u, 7.1, 9), pale = [214, 178, 84];
      CG.tube(c, {x: tx, y: 312, ...TUBE, fill: 0.5 + 0.06 * sg(u, 6.8, 8.6), col: mixc(CLEAR, ph ? [128, 52, 190] : pale, ph ? ink : ink * 0.75), colA: 0.55 + 0.35 * ink, t: u});
      drops(c, tx, 296, 385, u, 6.2, 2, '226,160,40');
      const tx0 = px + 108;
      fitText(c, tr('加 NaOH', 'Add NaOH'), tx0, 322, 23, d, 310, 'left');
      withA(c, sg(u, 4.2, 5), () => fitText(c, ph ? tr('反應，生成鹽和水', 'Reacts: salt + water') : tr('不反應', 'No reaction'), tx0, 354, 27, ph ? pink : w, 320, 'left'));
      fitText(c, tr('滴 FeCl₃', 'Add FeCl₃'), tx0, 404, 23, d, 310, 'left');
      withA(c, sg(u, 8, 9), () => fitText(c, ph ? tr('變成紫色', 'Turns purple') : tr('不變紫色', 'No purple'), tx0, 436, 27, ph ? '#c99bff' : w, 320, 'left'));
    });
  }

  /* 2 醚 */
  function boilTube(c, x, u, t0, fill, end, col) {
    const on = u > t0, lv = on ? lerp(fill, end, clamp((u - t0) / 3.6)) : fill;
    const q = CG.tube(c, {x, y: 290, len: 138, r: 23, fill: lv, col, colA: 0.6, t: u, bubbles: on ? 1 : 0});
    if (on) for (let i = 0; i < 9; i++) {
      const f = ((u - t0) * 0.55 + i / 9) % 1; if ((u - t0) * 0.55 + i / 9 < 0.4 && f > (u - t0)) continue;
      withA(c, 0.75 * Math.sin(Math.PI * f), () => { c.beginPath(); c.arc(x + 9 * Math.sin(i * 2.3 + f * 5), lerp(q.surfY - 6, 250, f), 5, 0, TAU); c.fillStyle = '#d9f2ff'; c.fill(); });
    }
  }
  function step2(c, s) {
    const u = s.u, A = 24, B = 540, Y = 168, go = sg(u, 0.4, 1.5), m = sg(u, 1.7, 3.1), T = lerp(20, 120, clamp((u - 3.5) / 3.9));
    const tB = 3.5 + 3.9 * 0.15, tA = 3.5 + 3.9 * 0.97, na = sg(u, 8, 8.7);
    frame(c, tr('醚：O 夾在兩個碳之間，沒有 O-H', 'Ethers: O sits between two carbons, no O-H'),
      tr('乙醚分子間沒有氫鍵，沸點低；也沒有 O-H 可和鈉反應', 'No hydrogen bonds between ether molecules: low b.p.; no O-H for Na'));
    pan(c, A, 396, tr('1-丁醇', '1-Butanol'), g); pan(c, B, 396, tr('乙醚', 'Diethyl ether'), y);
    const P = [38, 108, 178, 248, 304, 354];
    blob(c, [[A + P[4], Y, A + P[5], Y]], 24, g, 1, PANEL);
    mol(c, P.map((x, i) => [['CH₃', 'CH₂', 'CH₂', 'CH₂', 'O', 'H'][i], A + x, Y]), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]);
    /* 同一組原子搬過去，重新接成乙醚 */
    const ox = lerp(A, B, go), Q = [50, 124, 272, 346, 198, 346], arc = 56 * Math.sin(Math.PI * m);
    withA(c, sg(u, 0.1, 0.5), () => {
      const pos = P.map((x, i) => [ox + lerp(x, Q[i], m), Y + (i === 4 ? -arc * 0.68 : i === 5 ? arc * 0.55 : 0)]), old = 1 - sg(m, 0, 0.3), nw = sg(m, 0.75, 1);
      mol(c, [['CH₃', ...pos[0]], ['CH₂', ...pos[1]], ['CH₂', ...pos[2]], [m > 0.88 ? 'CH₃' : 'CH₂', ...pos[3]], ['O', ...pos[4], 1, y], ['H', ...pos[5], 1 - sg(m, 0.8, 0.95)]],
        [[0, 1], [1, 2, 1, old], [2, 3], [3, 4, 1, old], [4, 5, 1, old], [1, 4, 1, nw], [4, 2, 1, nw]]);
    });
    fitText(c, 'C₄H₁₀O', A + 198, 220, 25, b, 150); withA(c, m, () => fitText(c, 'C₄H₁₀O', B + 198, 220, 25, b, 150));
    /* 溫度計 */
    const t0 = 156, t1 = 392, ty = v => lerp(t1, t0 + 8, v / 125);
    box(c, 470, t0, 20, t1 - t0 + 20, '#dfe9e4', '#1d3a33', 10); c.fillStyle = '#ff4d4d'; c.fillRect(475, ty(T), 10, t1 - ty(T) + 14);
    c.beginPath(); c.arc(480, 416, 19, 0, TAU); c.fill(); c.strokeStyle = '#dfe9e4'; c.lineWidth = 2.5; c.stroke();
    fitText(c, tr('加熱', 'Heat'), 480, 100, 23, d, 100); fitText(c, Math.round(T) + '°C', 480, 130, 26, '#ff9a8c', 100);
    line(c, 492, ty(35), 506, ty(35), y, 4); line(c, 454, ty(117), 468, ty(117), g, 4);
    boilTube(c, A + 100, u, tA, 0.55, 0.42, '190,225,215'); boilTube(c, B + 100, u, tB, 0.55, 0.12, '190,225,215');
    withA(c, sg(u, tA, tA + 0.5), () => fitText(c, tr('沸點 117°C', 'b.p. 117°C'), A + 100, 454, 24, g, 184));
    withA(c, sg(u, tB, tB + 0.5), () => fitText(c, tr('沸點 35°C', 'b.p. 35°C'), B + 100, 454, 24, y, 184));
    [[A, 1], [B, 0]].forEach(([px, r]) => {
      const x = px + 296, hit = u > 8.7;
      CG.tube(c, {x, y: 290, len: 138, r: 23, fill: 0.55, col: r ? '190,225,215' : '190,225,215', colA: 0.6, t: u, bubbles: r && hit ? 1 : 0,
        inner: () => { if (na > 0.3) W5.ball(c, x, lerp(270, 415, na), 9 - (r ? 2.5 * sg(u, 8.8, 11) : 0), '#b9c4c9'); }});
      if (na <= 0.3) withA(c, sg(u, 7.6, 8), () => W5.ball(c, x, lerp(262, 415, na), 9, '#b9c4c9'));
      if (r && hit) for (let i = 0; i < 5; i++) { const f = ((u - 8.7) * 0.6 + i / 5) % 1; withA(c, Math.sin(Math.PI * f) * sg(u, 8.8, 9.3), () => { c.beginPath(); c.arc(x + 8 * Math.sin(i * 2 + f * 4), lerp(345, 256, f), 5, 0, TAU); c.strokeStyle = w; c.lineWidth = 2; c.stroke(); }); }
      withA(c, sg(u, 7.6, 8.1), () => fitText(c, u < 9 ? tr('加鈉 Na', 'Add Na') : r ? tr('加鈉：冒 H₂', 'Na: H₂ forms') : tr('加鈉：不反應', 'Na: no reaction'), x, 454, 24, u < 9 ? d : r ? g : y, 194));
    });
  }

  /* 3 醛與酮 */
  function step3(c, s) {
    const u = s.u, at = sg(u, 0.3, 1.6), ed = sg(u, 1.5, 2.6), mir = sg(u, 4.7, 8.4);
    frame(c, tr('醛與酮：都有 C=O，差在位置', 'Aldehydes and ketones: both have C=O, in different places'),
      tr('醛的 C=O 上還有 H，容易被氧化；Ag⁺ 被還原成銀，附在管壁', 'Aldehydes are easily oxidised; Ag⁺ is reduced to a silver coat'));
    [[24, 1], [490, 0]].forEach(([px, al]) => {
      const col = al ? y : b;
      pan(c, px, 446, al ? tr('醛：乙醛 CH₃CHO', 'Aldehyde: ethanal CH₃CHO') : tr('酮：丙酮 CH₃COCH₃', 'Ketone: propanone CH₃COCH₃'), col);
      const cx = lerp(480, px + 250, at), far = 70 * (1 - ed);
      const L = [cx - 78 - far, 248], R = [cx + 78 + far, 248];
      blob(c, [[cx, 152, cx, 214]], 27, col, sg(u, 0.1, 0.6), PANEL);
      mol(c, [['C', cx, 214], ['O', cx, 152], ['CH₃', L[0], L[1], ed], [al ? 'H' : 'CH₃', R[0], R[1], ed, al ? col : null]], [[0, 1, 2], [0, 2, 1, sg(ed, 0.7, 1)], [0, 3, 1, sg(ed, 0.7, 1)]]);
      const tx = px + 58, liq = mixc(CLEAR, [150, 160, 165], al ? mir : 0);
      CG.tube(c, {x: tx, y: 312, ...TUBE, fill: 0.62, col: liq, colA: 0.55, t: u, inner: (cc, q) => {
        if (!al || u < 4.4) return;
        for (let i = 0; i < 12; i++) {                                    /* 銀往管壁移動、附著 */
          const f = sg(u, 4.4 + i * 0.22, 5.6 + i * 0.22), sd = i % 2 ? 1 : -1, yy = q.surfY + 10 + (i * 37 % 66);
          withA(c, (f > 0 ? 1 : 0) * (1 - 0.7 * mir), () => W5.ball(c, tx + sd * lerp(3, 18, f), yy, 3.5, '#e4ebee'));
        }
        withA(c, mir, () => {
          const G = c.createLinearGradient(tx - 21, 0, tx + 21, 0);
          [[0, '#76848a'], [0.18, '#eef4f6'], [0.32, '#ffffff'], [0.5, '#a5b2b8'], [0.72, '#e6edf0'], [1, '#6d7a80']].forEach(v => G.addColorStop(v[0], v[1]));
          c.fillStyle = G; c.fillRect(tx - 23, lerp(q.bottom.y, q.surfY, clamp(mir * 1.3)), 46, 170);
        });
      }});
      drops(c, tx, 296, 372, u, 2.8, 2, al ? '255,224,102' : '120,214,255');
      fitText(c, al ? tr('C=O 在碳鏈的末端', 'C=O at the end of the chain') : tr('C=O 夾在兩個碳中間', 'C=O between two carbons'), px + 108, 322, 24, w, 326, 'left');
      fitText(c, tr('加多倫試劑，溫水加熱', 'Tollens’ reagent, warm'), px + 108, 386, 23, d, 326, 'left');
      withA(c, sg(u, 7, 8), () => fitText(c, al ? tr('產生銀鏡', 'Silver mirror') : tr('沒有銀鏡', 'No silver mirror'), px + 108, 422, 28, al ? '#eef4f6' : w, 326, 'left'));
    });
  }

  /* 4 羧酸 */
  function step4(c, s) {
    const u = s.u, h = sg(u, 2.4, 3.8), br = sg(u, 4, 4.8), mv = sg(u, 4.5, 6), turn = sg(u, 5.4, 6.6), hr = sg(u, 5, 6.2);
    frame(c, tr('羧酸：-COOH 會放出 H⁺，是弱酸', 'Carboxylic acids: -COOH releases H⁺, a weak acid'), 'CH₃COOH ＋ NaHCO₃ → CH₃COONa ＋ H₂O ＋ CO₂↑');
    const Y = 190;
    blob(c, [[165, 118, 165, Y], [165, Y, 240, Y], [240, Y, 298, Y]], 28, o, sg(u, 0.4, 1.4) * (1 - sg(u, 2.2, 2.8)));
    const Hx = lerp(298, 352, h), Hy = lerp(Y, Y + 34, h) - 30 * Math.sin(Math.PI * h);
    const wx = lerp(400, 330, mv), wy = lerp(Y, 350, mv), cx = lerp(478, 505, mv), cy = lerp(Y, 350, mv);
    const pol = (q, r) => [r * Math.cos(q * Math.PI / 180), r * Math.sin(q * Math.PI / 180)], rO = lerp(72, 66, br);
    const e2 = pol(lerp(-54, -90, br) - 90 * turn, rO), e3 = pol(lerp(54, 90, br) - 90 * turn, rO), eH = pol(lerp(-90, 35, hr), 58);
    const a2 = [cx + e2[0], cy + e2[1]], a3 = [cx + e3[0], cy + e3[1]];
    bond(c, 240, Y, Hx, Hy, 1, 1 - sg(h, 0, 0.3)); bond(c, Hx + (wx - 400), Hy + (wy - Y), wx, wy, 1, sg(h, 0.8, 1));
    mol(c, [['CH₃', 80, Y], ['C', 165, Y], ['O', 165, 118], ['O', 240, Y, 1, h < 1 ? null : b]], [[0, 1], [1, 2, 2], [1, 3]]);
    charge(c, '−', 262, Y - 26, sg(h, 0.2, 0.6));
    mol(c, [['O', wx, wy], ['H', wx + eH[0], wy + eH[1]], ['C', cx, cy], ['O', ...a2], ['O', ...a3]], [[0, 1], [0, 2, 1, 1 - sg(br, 0, 0.5)], [2, 3, 2], [2, 4, 1, 1 - br], [2, 4, 2, br]]);
    atom(c, 'H', Hx + (wx - 400), Hy + (wy - Y), 1, y); charge(c, '−', a3[0] + 27, a3[1] - 14, 1 - sg(br, 0, 0.6));
    fitText(c, h < 0.5 ? tr('乙酸', 'Ethanoic acid') : tr('乙酸根', 'Ethanoate ion'), 165, 262, 24, w, 220);
    withA(c, 1 - br, () => fitText(c, 'HCO₃⁻', 470, 290, 25, w, 150));
    withA(c, sg(u, 5.8, 6.5), () => { fitText(c, 'H₂O', 330, 425, 27, b, 100); fitText(c, tr('CO₂ 氣體', 'CO₂ gas'), 505, 425, 27, g, 170); });
    withA(c, sg(u, 0.8, 1.4) * (1 - sg(u, 2.2, 2.8)), () => fitText(c, tr('羧基 -COOH', 'carboxyl -COOH'), 202, 116, 25, o, 178, 'left'));
    /* 燒杯 */
    const bx = 790, pw = sg(u, 0.8, 1.6), fz = sg(u, 1.7, 2.6);
    fitText(c, tr('醋酸加入 NaHCO₃ 粉末', 'Acid + NaHCO₃ powder'), bx, 104, 24, w, 300);
    for (let i = 0; i < 22; i++) {
      const f = clamp((u - 0.8 - i * 0.11) / 0.9), X = bx - 26 + (i * 29 % 53);
      if (f > 0 && f < 1) { c.beginPath(); c.arc(X, lerp(135, 335, f * f), 3.6, 0, TAU); c.fillStyle = w; c.fill(); }
    }
    CG.beaker(c, {x: bx, y: 462, w: 210, h: 210, level: 0.5, col: '190,225,235', inner: (cc, q) => {
      withA(c, sg(u, 1.6, 2.4) * (1 - 0.8 * sg(u, 6, 10)), () => { c.beginPath(); c.ellipse(bx, q.bot + 2, 50, 9, 0, 0, TAU); c.fillStyle = '#f6f3ea'; c.fill(); });
      for (let i = 0; i < 34; i++) {
        const f = (u * (0.5 + 0.03 * (i % 7)) + i * 0.381) % 1, X = bx + ((i * 53 % 150) - 75) * lerp(0.55, 1.1, f) + 4 * Math.sin(f * 12 + i);
        withA(c, fz * clamp((1 - f) * 6), () => { c.beginPath(); c.arc(X, lerp(q.bot, q.surfY + 3, f), 3 + 4.5 * f, 0, TAU); c.strokeStyle = w; c.lineWidth = 1.8; c.stroke(); });
      }
      for (let i = 0; i < 13; i++) withA(c, fz * 0.85, () => { c.beginPath(); c.arc(bx - 90 + i * 15, q.surfY - 3 + 4 * Math.sin(i * 1.7 + u * 3), 8 + (i % 3) * 2, 0, TAU); c.strokeStyle = '#eef8f4'; c.lineWidth = 1.8; c.stroke(); });
    }});
    const wv = f => withA(c, fz * Math.sin(Math.PI * f), () => fitText(c, 'CO₂', bx + 45 * Math.sin(f * 4 + 1), lerp(310, 160, f), 25, g, 80));
    wv((u * 0.32) % 1);
  }

  /* 5 酯 */
  function step5(c, s) {
    const u = s.u, near = sg(u, 1, 2.6), out = sg(u, 3, 4.4), jn = sg(u, 4.4, 5.8), wt = sg(u, 5.4, 6.8), Y = 200;
    frame(c, tr('酯：酸和醇脫去一分子水，接在一起', 'Esters: acid and alcohol join, losing one water'),
      tr('水的 OH 來自酸（黃圈），H 來自醇（藍圈）', 'In the water: OH from the acid (yellow), H from the alcohol (blue)'));
    const sh = lerp(0, 60, jn), al = lerp(0, -115, near), X = [150 + sh, 238 + sh];
    const O2 = lerp(620 + al, X[1] + 86, jn), E = lerp(704 + al, X[1] + 172, jn);
    const wx = lerp(415, 745, wt), wy = Y + 62 * Math.sin(Math.PI * (out * 0.5 + wt * 0.5)), drop = out;
    const Oa = [lerp(323, wx, drop), lerp(Y, wy, drop)], hq = lerp(0, 144, drop) * Math.PI / 180, hr = lerp(58, 54, drop), Ha = [Oa[0] + hr * Math.cos(hq), Oa[1] + hr * Math.sin(hq)], Hb = [lerp(562 + al, wx + 44, drop), lerp(Y, wy + 32, drop)];
    blob(c, [[Oa[0], Oa[1], Hb[0], Hb[1]], [Oa[0], Oa[1], Ha[0], Ha[1]]], 29, b, sg(u, 2.3, 2.9) * (1 - sg(u, 6.8, 7.4)));
    blob(c, [[X[1], Y - 72, X[1], Y], [X[1], Y, O2, Y]], 28, g, sg(u, 6.6, 7.4));
    bond(c, X[1], Y, Oa[0], Oa[1], 1, 1 - sg(out, 0, 0.3)); bond(c, Oa[0], Oa[1], Ha[0], Ha[1]);
    bond(c, Hb[0], Hb[1], O2, Y, 1, 1 - sg(out, 0, 0.3)); bond(c, Hb[0], Hb[1], Oa[0], Oa[1], 1, sg(out, 0.6, 1));
    bond(c, X[1], Y, O2, Y, 1, sg(jn, 0.8, 1));
    mol(c, [['CH₃', X[0], Y], ['C', X[1], Y], ['O', X[1], Y - 72], ['O', O2, Y, 1, b], ['C₂H₅', E, Y, 1, b]], [[0, 1], [1, 2, 2], [3, 4]]);
    atom(c, 'O', ...Oa, 1, y); atom(c, 'H', ...Ha, 1, y); atom(c, 'H', ...Hb, 1, b);
    withA(c, 1 - near, () => { fitText(c, '＋', 470, Y, 34, w, 60); });
    withA(c, 1 - sg(u, 2.6, 3.2), () => { fitText(c, tr('乙酸', 'Ethanoic acid'), 260, 268, 25, y, 220); fitText(c, tr('乙醇', 'Ethanol'), 655 + al, 268, 25, b, 200); });
    withA(c, sg(u, 6.6, 7.4), () => { fitText(c, '＋', 600, Y, 34, w, 60); fitText(c, tr('乙酸乙酯：有果香', 'Ethyl ethanoate: fruity smell'), 338, 268, 26, g, 420); fitText(c, tr('水', 'Water'), 745, 278, 26, b, 160); });
    for (let i = 0; i < 3; i++) withA(c, sg(u, 7, 7.8) * (0.55 + 0.45 * Math.sin(u * 3 - i)), () => {     /* 香味 */
      c.strokeStyle = '#ffd37a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
      for (let j = 0; j <= 20; j++) { const X0 = 415 + i * 30 + 7 * Math.sin(j * 0.55 - u * 3), Z0 = 158 - j * 3.4; j ? c.lineTo(X0, Z0) : c.moveTo(X0, Z0); } c.stroke();
    });
    /* 反應式 */
    box(c, 60, 330, 840, 130, rgba(d, 0.5), PANEL, 16);
    fitText(c, 'CH₃COOH ＋ C₂H₅OH', 262, 408, 29, w, 340);
    const f = 0.5 + 0.5 * Math.sin(u * 2.2);
    vec(c, 446, 400, 568, 400, u > 3 ? w : d, 4); vec(c, 568, 416, 446, 416, u > 7 ? W5.mix(w, y, f) : d, 4);
    fitText(c, tr('濃硫酸', 'conc. H₂SO₄'), 507, 370, 23, o, 160); fitText(c, tr('加熱', 'heat'), 507, 442, 23, o, 140);
    withA(c, sg(u, 5.6, 6.6), () => fitText(c, 'CH₃COOC₂H₅ ＋ H₂O', 734, 408, 29, g, 320));
  }
  mount('oxy', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
