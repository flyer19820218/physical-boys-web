/* hs_chem_07 分頁 5：混合產物的反應熱（五步；純函式，p 為該步進度）
   例子固定：24 g 碳（2 mol）→ 14 g CO（0.5 mol）＋ 66 g CO₂（1.5 mol）。CO 一路用橘、CO₂ 一路用藍（與本頁動手做相同）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, circ} = C07;
  const ease = W5.ease;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const local = (p, a, z) => clamp((p - a) / (z - a));
  const INK = '#17332a', PANEL = '#13352e';

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const atom = (c, e, x, z, r = 14) => ball(c, x, z, r, e === 'C' ? d : o, e);
  const co = (c, x, z, r = 14) => { atom(c, 'C', x - r * 0.8, z, r); atom(c, 'O', x + r * 0.8, z, r); };
  const co2 = (c, x, z, r = 14) => { atom(c, 'O', x - r * 1.6, z, r); atom(c, 'O', x + r * 1.6, z, r); atom(c, 'C', x, z, r); };

  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 890);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  /* 沿折線走：q 為路程比例 */
  function along(P, q) {
    const L = P.slice(1).map((v, i) => Math.hypot(v[0] - P[i][0], v[1] - P[i][1]));
    let s = clamp(q) * L.reduce((a, v) => a + v, 0);
    for (let i = 0; i < L.length; i++) {
      if (s <= L[i] || i === L.length - 1) { const f = L[i] ? clamp(s / L[i]) : 1; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }
      s -= L[i];
    }
  }

  /* ── 1 兩種產物：8 C + 7 O₂ → 2 CO + 6 CO₂（與 0.5：1.5 同比例，原子數守恆） ── */
  const CS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [148 + (i % 4) * 54, i < 4 ? 330 : 374]);
  /* 每一次 O₂ 進爐：找上哪幾個 C；第 3 個 O₂ 分給兩個 C，生成兩個 CO */
  const HITS = [[0], [3], [1, 2], [4], [7], [5], [6]];
  const SLOT_CO = [[580, 158], [680, 158]];
  const SLOT_CO2 = [0, 1, 2, 3, 4, 5].map(i => [580 + (i % 3) * 96, i < 3 ? 306 : 366]);
  function s1(c, p, u) {
    box(c, 44, 96, 336, 318, rgba(d, 0.8), '#1b3027', 12, 4);
    c.save(); c.beginPath(); c.rect(47, 99, 330, 312); c.clip();
    W5.glow(c, 230, 356, 150, o, 0.34 + 0.06 * Math.sin(u * 5)); c.restore();
    line(c, 112, 396, 346, 396, d, 4);
    /* 左：進氣口（擋板只留一道縫）；右：出口 */
    c.fillStyle = W5.COL.bg; c.fillRect(38, 170, 12, 100); c.fillRect(374, 200, 12, 100);
    line(c, 44, 170, 44, lerp(180, 232, ph(p, 0, 0.1)), y, 9);
    fitText(c, tr('通風不足', 'Limited air'), 212, 128, 26, y, 300);
    fitText(c, 'O₂', 84, 296, 24, o, 60);
    fitText(c, tr('放入 24 g 碳', '24 g carbon put in'), 212, 438, 26, w, 320);

    box(c, 512, 92, 413, 132, o, PANEL, 12, 2.5);
    box(c, 512, 240, 413, 200, b, PANEL, 12, 2.5);
    vec(c, 398, 232, 504, 166, rgba(o, 0.75), 4);
    vec(c, 398, 268, 504, 330, rgba(b, 0.75), 4);
    fitText(c, 'CO', 580, 118, 26, o, 100); fitText(c, 'CO₂', 580, 266, 26, b, 100);
    fade(c, ph(p, 0.6, 0.72), () => fitText(c, '14 g', 850, 158, 30, o, 130));
    fade(c, ph(p, 0.72, 0.84), () => fitText(c, '66 g', 860, 336, 30, b, 120));

    let nA = 0, nB = 0;
    HITS.forEach((cs, j) => {
      const t0 = 0.04 + j * 0.066, q = ease(local(p, t0, t0 + 0.15)), v = ease(local(p, t0 + 0.17, t0 + 0.38));
      const two = cs.length === 2;
      const mx = cs.reduce((a, i) => a + CS[i][0], 0) / cs.length, M = [mx, j % 2 ? 214 : 274];
      const hot = local(p, t0 + 0.09, t0 + 0.16) * (1 - local(p, t0 + 0.2, t0 + 0.3));
      if (hot > 0) W5.glow(c, M[0], M[1], 72, y, 0.7 * hot);
      const slots = cs.map(() => (two ? SLOT_CO[nA++] : SLOT_CO2[nB++]));
      const join = local(q, 0.55, 1);
      cs.forEach((i, m) => {
        const side = two ? (m ? 1 : -1) : 0;
        const at = along([[M[0] + side * 34, M[1]], [382, 250], slots[m]], v);
        const X = v > 0 ? at[0] : lerp(CS[i][0], M[0] + side * 34, join), Z = v > 0 ? at[1] : lerp(CS[i][1], M[1], join);
        const bob = v >= 1 ? 2 * Math.sin(u * 3 + i) : 0;
        /* O 原子由進氣口的 O₂ 走到各自的 C 旁邊 */
        const inn = along([[-30, 250], [44, 250], [M[0], M[1]]], q);
        const oAt = e => {
          const free = [inn[0] + e * 12, inn[1]], bound = two ? [X + side * 11.5, Z] : [X + e * 22.5, Z];
          return [lerp(free[0], bound[0], join), lerp(free[1], bound[1], join) + bob];
        };
        const Os = two ? [side] : [-1, 1];
        if (q > 0) Os.forEach(e => atom(c, 'O', ...oAt(e)));
        atom(c, 'C', X - side * 11.5 * join, Z + bob);
      });
    });
    frameOf(c, tr('空氣不夠時，碳會走向兩種產物', 'With limited air, carbon ends up in two products'),
      tr('同一批碳：一部分變成 CO，其餘變成 CO₂', 'One batch of carbon: some becomes CO, the rest CO₂'), ph(p, 0.7, 0.84));
  }

  /* ── 2 碳的去向：一格＝1 mol，用質量把格子填滿 ── */
  const X0 = 140, HALF = 88;
  function s2(c, p) {
    const lanes = [
      {z: 108, col: o, name: 'CO', cap: tr('一格 1 mol = 28 g', '1 box = 1 mol = 28 g'), cells: 1, n: 1, f: ph(p, 0.04, 0.2), eq: '14 ÷ 28 = 0.5 mol', m: 14, mol: co, a: 0.18},
      {z: 238, col: b, name: 'CO₂', cap: tr('一格 1 mol = 44 g', '1 box = 1 mol = 44 g'), cells: 2, n: 3, f: ph(p, 0.22, 0.5), eq: '66 ÷ 44 = 1.5 mol', m: 66, mol: co2, a: 0.48}
    ];
    const halfX = i => X0 + HALF * (i + 0.5);
    lanes.forEach(L => {
      fitText(c, L.name, 84, L.z + 40, 30, L.col, 90);
      fitText(c, L.cap, X0, L.z - 17, 22, d, 360, 'left');
      c.fillStyle = rgba(L.col, 0.3); c.fillRect(X0, L.z, HALF * L.n * L.f, 80);
      for (let i = 0; i < L.cells; i++) {
        box(c, X0 + i * 2 * HALF, L.z, 2 * HALF, 80, L.col, null, 6, 3);
        line(c, X0 + (2 * i + 1) * HALF, L.z + 6, X0 + (2 * i + 1) * HALF, L.z + 74, rgba(L.col, 0.55), 2, true);
      }
      if (L.f > 0.01 && L.f < 0.995) line(c, X0 + HALF * L.n * L.f, L.z - 3, X0 + HALF * L.n * L.f, L.z + 83, w, 4);
      for (let i = 0; i < L.n; i++) fade(c, clamp(L.f * L.n - i - 0.3) * 2, () => L.mol(c, halfX(i), L.z + 40));
      fitText(c, Math.round(L.m * L.f) + ' g ' + L.name, 718, L.z + 20, 28, L.col, 400);
      fade(c, ph(p, L.a, L.a + 0.08), () => fitText(c, L.eq, 718, L.z + 62, 28, w, 400));
    });
    /* 每半格裡有 0.5 mol 碳，拿下來和原來的碳對數 */
    fitText(c, tr('碳', 'C'), 84, 393, 30, w, 90);
    box(c, X0, 358, 4 * HALF, 70, d, PANEL, 10, 2.5);
    for (let i = 0; i < 4; i++) circ(c, halfX(i), 393, 20, rgba(d, 0.6), 2, true);
    for (let i = 0; i < 4; i++) {
      const q = ph(p, 0.52 + i * 0.05, 0.66 + i * 0.05);
      if (q <= 0) continue;
      const F = i ? [halfX(i - 1), 278] : [halfX(0) - 11, 148];
      atom(c, 'C', lerp(F[0], halfX(i), q) + (i ? 0 : -128 * Math.sin(Math.PI * q) * 0.7), lerp(F[1], 393, q), lerp(14, 20, q));
      if (q > 0.98) circ(c, halfX(i), 393, 24, i ? b : o, 3);
    }
    fade(c, ph(p, 0.74, 0.84), () => {
      fitText(c, tr('0.5 + 1.5 = 2 mol 碳', '0.5 + 1.5 = 2 mol C'), 718, 376, 28, g, 400);
      fitText(c, tr('正好是原來的 24 g 碳', 'Exactly the 24 g we started with'), 718, 414, 24, g, 400);
    });
    frameOf(c, tr('用質量算莫耳，看碳去了哪裡', 'Use mass to find moles, then track the carbon'),
      tr('莫耳數 = 質量 ÷ 莫耳質量；碳原子一個都沒少', 'Moles = mass ÷ molar mass; no carbon atom is lost'), ph(p, 0.74, 0.84));
  }

  /* ── 3 熱量相加：一顆光點約 11 kJ，沿兩條管路流進同一個累計槽 ── */
  const TK = {x: 700, wd: 130, bot: 412, top: 144}, PX = 260 / 646;
  const PIPE = [
    [[224, 190], [630, 190], [630, 110], [765, 110], [765, 160]],
    [[224, 340], [630, 340], [630, 110], [765, 110], [765, 160]]
  ];
  function s3(c, p, u) {
    const L = [
      {col: o, N: 5, kJ: 55, z: 190, t1: '0.5 mol × 110 kJ/mol', t2: '= 55 kJ'},
      {col: b, N: 54, kJ: 591, z: 340, t1: '1.5 mol × 394 kJ/mol', t2: '= 591 kJ'}
    ];
    /* 先畫完兩條外壁再畫內壁，接頭才會相通 */
    [[20, '#637a71'], [14, '#12291f']].forEach(([lw, col]) => {
      PIPE.forEach(P => {
        c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round';
        c.beginPath(); P.slice(0, 4).concat([[765, 132]]).forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.stroke(); c.restore();
      });
    });
    box(c, 40, 142, 184, 96, o, PANEL, 12, 2.5);
    box(c, 40, 272, 184, 136, b, PANEL, 12, 2.5);
    const on = 1 - local(p, 0.6, 0.7);
    W5.glow(c, 132, 190, 80, y, 0.2 * on); W5.glow(c, 132, 340, 110, y, 0.42 * on);
    co(c, 132, 190 + 2 * Math.sin(u * 4) * on, 17);
    [0, 1, 2].forEach(i => co2(c, 132, 300 + i * 40 + 2 * Math.sin(u * 4 + i * 2) * on, 16));

    const got = L.map((A, j) => {
      let n = 0;
      for (let i = 0; i < A.N; i++) {
        const t0 = 0.05 + 0.52 * (i + 0.5) / A.N, q = local(p, t0, t0 + 0.2);
        if (q >= 1) n++;
        else if (q > 0) { const P = along(PIPE[j], q); W5.glow(c, P[0], P[1], 13, y, 0.7); C07.dot(c, P[0], P[1], y, 5); }
      }
      return n / A.N * A.kJ;
    });
    L.forEach((A, j) => {
      fitText(c, A.t1, 418, A.z - 34, 26, w, 370);
      fade(c, ph(p, 0.62 + j * 0.06, 0.72 + j * 0.06), () => fitText(c, A.t2, 418, A.z + 36, 28, A.col, 370));
    });
    /* 累計槽：下段 CO、上段 CO₂，高度照 kJ 比例 */
    const hA = got[0] * PX, hB = got[1] * PX;
    c.fillStyle = '#0f2a23'; c.fillRect(TK.x, TK.top, TK.wd, TK.bot - TK.top);
    c.fillStyle = rgba(o, 0.85); c.fillRect(TK.x, TK.bot - hA, TK.wd, hA);
    c.fillStyle = rgba(b, 0.8); c.fillRect(TK.x, TK.bot - hA - hB, TK.wd, hB);
    line(c, TK.x, TK.top - 6, TK.x, TK.bot, w, 3); line(c, TK.x + TK.wd, TK.top - 6, TK.x + TK.wd, TK.bot, w, 3);
    line(c, TK.x - 1, TK.bot, TK.x + TK.wd + 1, TK.bot, w, 3);
    if (hA > 14) fitText(c, '55', 850, TK.bot - 11, 24, o, 80, 'left');
    fade(c, ph(p, 0.68, 0.78), () => fitText(c, '591', 850, 270, 24, b, 80, 'left'));
    fitText(c, tr('共 ', 'Total ') + Math.round(got[0] + got[1]) + ' kJ', 765, 438, 28, y, 300);
    frameOf(c, tr('兩條路各自放熱，流進同一個累計', 'Each path gives off heat into one running total'),
      tr('55 + 591 = 646 kJ：各算各的，最後相加', '55 + 591 = 646 kJ: compute each one, then add'), ph(p, 0.74, 0.84));
  }

  /* ── 4 按實際比例配平：一批（646 kJ）複製成兩批，係數與熱量一起 ×2 ── */
  const COLX = {C: 118, O: 292, ar: 408, A: 490, B: 628};
  const M4 = {x: 762, wd: 136, bot: 416, h: 124};
  function term(c, x, coef, f, q) {
    const s = 26 + 8 * Math.sin(Math.PI * clamp(q));
    c.save(); c.font = '600 26px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const wf = c.measureText(f).width, wc = coef ? c.measureText(coef).width + 9 : 0, L = x - (wf + wc) / 2; c.restore();
    if (coef) fitText(c, coef, L + (wc - 9) / 2, 104, s, y, 90);
    fitText(c, f, L + wc, 104, 26, w, 120, 'left');
  }
  /* 一批：4 個 C、7 個 O（每顆 0.5 mol）→ 1 個 CO、3 個 CO₂ */
  function batch(c, z, v, u) {
    const q = ease(local(v, 0, 0.55)), hot = local(v, 0.15, 0.35) * (1 - local(v, 0.45, 0.7));
    box(c, 35, z - 58, 675, 116, rgba(d, 0.6), PANEL, 12, 2);
    vec(c, COLX.ar - 22, z, COLX.ar + 22, z, d, 3);
    if (hot > 0) W5.glow(c, COLX.ar, z, 110, y, 0.7 * hot);
    const bob = i => 2 * Math.sin(u * 3 + i * 1.7);
    const go = (e, x, dz, X, dZ, i) => {
      if (q > 0.03) circ(c, x, z + dz, 14, rgba(e === 'C' ? d : o, 0.45), 1.8, true);
      return () => atom(c, e, lerp(x, X, q), z + lerp(dz, dZ, q) + bob(i));
    };
    const list = [];
    for (let i = 0; i < 4; i++) {
      const cx = COLX.C + (i % 2 ? 22 : -22), cz = i < 2 ? -22 : 22;
      if (!i) {
        list.push(go('O', COLX.O + 36, 22, COLX.A + 11.5, 0, 0), go('C', cx, cz, COLX.A - 11.5, 0, 0));
      } else {
        const ox = COLX.O + (i === 2 ? 48 : -36), oz = i === 3 ? 22 : -22, Z = (i - 2) * 35;
        [-1, 1].forEach(e => list.push(go('O', ox + e * 12, oz, COLX.B + e * 22.5, Z, i)));
        list.push(go('C', cx, cz, COLX.B, Z, i));
      }
    }
    circ(c, COLX.O + 60, z + 22, 14, rgba(o, 0.3), 1.8, true);
    list.forEach(f => f());
  }
  function s4(c, p, u) {
    const m = ph(p, 0.08, 0.26), on = p > 0.17, q = local(p, 0.13, 0.27);
    const Z = [206, 334], vs = [local(p, 0.28, 0.68), local(p, 0.38, 0.78)];
    const K = on ? ['4', '7/2', '', '3'] : ['2', '7/4', '½', '3/2'];
    term(c, COLX.C, K[0], 'C', q); term(c, COLX.O, K[1], 'O₂', q); term(c, COLX.A, K[2], 'CO', q); term(c, COLX.B, K[3], 'CO₂', q);
    fitText(c, '+', 206, 104, 26, d); fitText(c, '+', 553, 104, 26, d); vec(c, COLX.ar - 22, 104, COLX.ar + 22, 104, d, 3);
    fade(c, 1 - ph(p, 0.08, 0.16), () => fitText(c, 'ΔH = −646 kJ', 826, 104, 26, d, 200));
    fade(c, ph(p, 0.7, 0.8), () => fitText(c, 'ΔH = −1292 kJ', 826, 104, 26, y, 200));
    fade(c, m, () => batch(c, lerp(Z[0], Z[1], m), vs[1], u));
    batch(c, Z[0], vs[0], u + 1);
    fade(c, ph(p, 0.14, 0.26), () => fitText(c, tr('兩批一起算，全部 × 2（一顆球 = 0.5 mol）', 'Two batches: everything × 2 (1 ball = 0.5 mol)'), 372, 426, 24, w, 660));

    box(c, M4.x, M4.bot - 2 * M4.h - 4, M4.wd, 2 * M4.h + 8, d, '#0f2a23', 10, 2.5);
    let sum = 0;
    vs.forEach((v, i) => {
      if (v <= 0.35) return;
      const t = ease(local(v, 0.38, 1)), S = [830, M4.bot - M4.h * (i + 0.5)];
      sum += 646 * local(t, 0.8, 1);
      fade(c, local(v, 0.35, 0.43), () => {
        const s = lerp(0.3, 1, ease(clamp(t * 1.5)));
        c.translate(lerp(COLX.ar, S[0], t), lerp(Z[i], S[1], t) - 40 * Math.sin(Math.PI * t)); c.scale(s, s);
        if (s < 0.98) W5.glow(c, 0, 0, 100, y, 0.4);
        box(c, -62, -57, 124, 114, '#fff3bf', y, 12, 2.5);
        if (s > 0.75) fitText(c, '646 kJ', 0, 0, 28, INK, 114);
      });
    });
    fitText(c, tr('共 ', 'Total ') + Math.round(sum) + ' kJ', 830, 441, 24, y, 190);
    frameOf(c, tr('照 CO：CO₂ = 0.5：1.5 = 1：3 寫反應式', 'Write the equation from CO : CO₂ = 0.5 : 1.5 = 1 : 3'),
      '4C + 7/2 O₂ → CO + 3CO₂　ΔH = −1292 kJ', ph(p, 0.74, 0.84));
  }

  /* ── 5 每莫耳碳：總熱量切成等份，一份配 1 mol 碳 ── */
  function s5(c, p) {
    const U = 128, GAP = 12, BX = 50;
    const R = [
      {z: 134, n: 2, kJ: 646, a: 0.06, name: tr('這次燃燒：2 mol 碳', 'This fire: 2 mol C'), eq: '646 ÷ 2 = 323'},
      {z: 292, n: 4, kJ: 1292, a: 0.26, name: tr('整條式子：4 mol 碳', 'Whole equation: 4 mol C'), eq: '1292 ÷ 4 = 323'}
    ];
    const guide = ph(p, 0.62, 0.74);
    R.forEach(A => {
      const cut = ph(p, A.a + 0.06, A.a + 0.2), gap = ph(p, A.a + 0.16, A.a + 0.26), n = A.n;
      fitText(c, A.name, BX, A.z - 23, 24, w, 520, 'left');
      for (let i = 0; i < n; i++) {
        const x = BX + i * (U + GAP * gap);
        c.fillStyle = y; c.fillRect(x, A.z, U + (gap < 0.01 && i < n - 1 ? 1 : 0), 64);
        fade(c, ph(p, A.a + 0.2, A.a + 0.28), () => fitText(c, '323 kJ', x + U / 2, A.z + 32, 26, INK, 116));
        /* 切線由上往下劃過 */
        if (i && gap < 0.99) line(c, x - GAP * gap / 2, A.z - 6, x - GAP * gap / 2, A.z - 6 + 76 * cut, W5.COL.bg, 4 * Math.min(1, cut * 9));
        const q = ph(p, A.a + 0.22 + i * 0.03, A.a + 0.34 + i * 0.03);
        fade(c, q, () => atom(c, 'C', x + U / 2, A.z + 64 + lerp(60, 25, q), 15));
      }
      fade(c, 1 - ph(p, A.a + 0.08, A.a + 0.16), () => fitText(c, A.kJ + ' kJ', BX + n * U / 2, A.z + 32, 28, INK, 240));
      fade(c, ph(p, A.a + 0.3, A.a + 0.4), () => {
        fitText(c, A.eq, 785, A.z + 16, 28, w, 270);
        fitText(c, tr('kJ / mol 碳', 'kJ / mol C'), 785, A.z + 52, 24, y, 270);
      });
    });
    /* 橘框從上排的一份移到下排的一份：一樣寬，都是 323 */
    fade(c, ph(p, 0.58, 0.62), () => box(c, BX - 4, lerp(R[0].z, R[1].z, guide) - 4, U + 8, 72, o, null, 6, 4));
    fade(c, ph(p, 0.3, 0.4), () => fitText(c, tr('一顆 C = 1 mol 碳', 'One C ball = 1 mol C'), 340, 220, 22, d, 270, 'left'));
    fade(c, ph(p, 0.68, 0.8), () => {
      box(c, 50, 408, 400, 46, d, PANEL, 10, 2); box(c, 510, 408, 415, 46, y, PANEL, 10, 2.5);
      fitText(c, tr('整條式子 ΔH = −1292 kJ', 'Equation ΔH = −1292 kJ'), 250, 431, 25, w, 380);
      fitText(c, '≠', 480, 431, 30, o);
      fitText(c, tr('每莫耳碳 ΔH = −323 kJ/mol', 'Per mole C: ΔH = −323 kJ/mol'), 717, 431, 25, y, 396);
    });
    frameOf(c, tr('平均分給每 1 mol 碳', 'Share the heat out per mole of carbon'),
      tr('兩種算法都得 323；作答前先看題目問的是哪一個', 'Both give 323; check which quantity is being asked'), ph(p, 0.72, 0.84));
  }

  C07.mount('split', (c, {n, p, u}) => [s1, s2, s3, s4, s5][n - 1](c, p, u), [8, 8, 8, 8, 8]);
})();
