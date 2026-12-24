/* hs_chem_07 分頁 2：係數＝莫耳數，ΔH 跟著反應式走（五步；純函式，p 為該步進度）
   一條橫列＝1 mol 的一組粒子；一塊黃色能量包＝286 kJ。上方反應式的每一項對齊下方同一欄的粒子。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, circ} = C07;
  const ease = W5.ease;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const MID = 289, HR = 16, OR = 22, KJ = 286;
  /* 欄位：H₂、O₂、箭頭、H₂O 的 x；x0 為橫列左緣 */
  const A = {x0: 35, tag: 88, H: 205, O: 355, ar: 470, W: 610};
  const B = {x0: 180, tag: 222, H: 325, O: 463, ar: 553, W: 640};
  const X1 = 715;
  /* 熱量累計條：三格，每格一塊 286 kJ */
  const M = {x: 762, wd: 136, bot: 418, h: 84};
  const slot = i => [M.x + M.wd / 2, M.bot - M.h * (i + 0.5)];

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const H = (c, x, z, s) => ball(c, x, z, HR * s, w, 'H');
  const O = (c, x, z, s) => ball(c, x, z, OR * s, o, 'O');
  const ghost = (c, x, z, r, col) => circ(c, x, z, r, rgba(col, 0.55), 2, true);
  const h2 = (c, x, z, s) => { H(c, x - 14 * s, z, s); H(c, x + 14 * s, z, s); };
  const gh2 = (c, x, z, s) => { ghost(c, x - 14 * s, z, HR * s, w); ghost(c, x + 14 * s, z, HR * s, w); };

  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 46, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  /* 反應式：各項放在對應粒子欄的正上方；q 為係數剛改變時的放大強調 */
  function term(c, x, z, coef, f, q = 0) {
    const s = 26 + 8 * Math.sin(Math.PI * clamp(q));
    c.save();
    c.font = '600 26px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const wf = c.measureText(f).width, wc = coef ? c.measureText(coef).width + 7 : 0, L = x - (wf + wc) / 2;
    c.restore();
    if (coef) fitText(c, coef, L + (wc - 7) / 2, z, s, y, 90);
    fitText(c, f, L + wc, z, 26, w, 200, 'left');
  }
  function eqn(c, C, co, q = 0) {
    term(c, C.H, 100, co[0], 'H₂(g)', q);
    fitText(c, '+', (C.H + C.O) / 2, 100, 26, d);
    term(c, C.O, 100, co[1], 'O₂(g)', q);
    vec(c, C.ar - 20, 100, C.ar + 20, 100, d, 3);
    term(c, C.W, 100, co[2], 'H₂O(l)', q);
  }
  const dH = (c, s, col, a = 1) => fade(c, a, () => fitText(c, 'ΔH = ' + s + ' kJ', 830, 100, 26, col, 190));

  function lane(c, C, z, s, a, grams) {
    fade(c, a, () => {
      const h = 94 * s;
      box(c, C.x0, z - h / 2, X1 - C.x0, h, rgba(b, 0.55), '#13352e', 12, 2);
      if (grams) { fitText(c, '2 g', C.tag, z - 16, 24, w, 80); fitText(c, '1 mol', C.tag, z + 16, 24, y, 80); }
      else fitText(c, '1 mol', C.tag, z, 26, y, 90);
      vec(c, C.ar - 20, z, C.ar + 20, z, rgba(d, 0.7), 3);
    });
  }
  function meter(c, title, foot, col = y) {
    fitText(c, title, 830, 140, 24, col, 190);
    box(c, M.x, M.bot - 3 * M.h - 3, M.wd, 3 * M.h + 6, d, '#0f2a23', 10, 2.5);
    for (let i = 1; i < 3; i++) line(c, M.x + 4, M.bot - i * M.h, M.x + M.wd - 4, M.bot - i * M.h, rgba(d, 0.35), 1.5, true);
    fitText(c, foot, 830, 442, 24, col, 190);
  }
  /* 能量包 */
  function pack(c, x, z, s, a = 1) {
    fade(c, a, () => {
      c.translate(x, z); c.scale(s, s);
      if (s < 0.98) W5.glow(c, 0, 0, 95, y, 0.4);
      const gr = c.createLinearGradient(0, -38, 0, 38);
      gr.addColorStop(0, '#ffe98f'); gr.addColorStop(1, '#f2b63a');
      box(c, -61, -38, 122, 76, '#fff3bf', gr, 12, 2.5);
      if (s > 0.75) fitText(c, KJ + ' kJ', 0, 0, 28, '#17332a', 112);
    });
  }
  const arcTo = (P, Q, q, up) => [lerp(P[0], Q[0], q), lerp(P[1], Q[1], q) - up * Math.sin(Math.PI * q)];

  /* 一組 1 mol：v 為這一組的反應進度；oz＝這個 O 原子一開始的高度 */
  function group(c, C, z, s, oz, v, u, i) {
    const q = ease(phase(v, 0, 0.32)), m = ease(phase(v, 0.24, 0.4)), t = ease(phase(v, 0.44, 0.66));
    const bob = 2.5 * Math.sin(u * 3 + i * 2) * (1 - q);
    if (q > 0.02) fade(c, q, () => { gh2(c, C.H, z, s); ghost(c, C.O, oz, OR * s, o); });
    const cx = lerp(C.ar, C.W, t), hot = clamp(phase(v, 0.28, 0.4)) * (1 - phase(v, 0.46, 0.66));
    if (hot > 0) W5.glow(c, C.ar, z, 95 * s, y, 0.75 * hot);
    /* 兩個 H 由相連改為分別接在 O 的兩側 */
    [-1, 1].forEach(e => H(c, lerp(lerp(C.H, C.ar - 40 * s, q), cx, m) + e * lerp(14, 23, m) * s,
      z + bob + lerp(0, 14 * s, m), s));
    O(c, lerp(lerp(C.O, C.ar + 12 * s, q), cx, m), lerp(oz, z, q) + bob - 7 * s * m, s);
  }
  /* 放熱：能量包從反應處飛進累計條第 i 格；回傳落定比例 */
  const landed = v => ease(phase(v, 0.42, 1));
  function fly(c, C, z, v, i) {
    const q = landed(v);
    if (v <= 0.36) return;
    const [x, Z] = arcTo([C.ar, z], slot(i), q, 45);
    pack(c, x, Z, lerp(0.35, 1, ease(clamp(q * 1.5))), phase(v, 0.36, 0.44));
  }
  const local = (p, a, z) => clamp((p - a) / (z - a));
  const total = (vs, pre, preEn) => tr(pre, preEn) + ' ' + Math.round(KJ * vs.reduce((n, v) => n + phase(landed(v), 0.8, 1), 0)) + ' kJ';
  const REL = () => tr('放出的熱', 'Heat released');

  function s1(c, p, u) {
    const v = local(p, 0.16, 0.72), S = 1.6;
    eqn(c, A, ['1', '½', '1']);
    dH(c, '−286', o, ph(p, 0.6, 0.7));
    lane(c, A, MID, S, 1);
    ghost(c, A.O, MID + 19 * S, OR * S, o);       /* 另外半個 O₂ 不屬於這一份 */
    group(c, A, MID, S, MID - 19 * S, v, u, 0);
    fitText(c, tr('一組粒子代表 1 mol', 'One set of particles stands for 1 mol'), 375, 396, 24, d, 660);
    meter(c, REL(), total([v], '共', 'Total'));
    fly(c, A, MID, v, 0);
    frameOf(c, tr('1 mol 氫氣燒成液態水，放出一包熱', '1 mol of H₂ burns to liquid water: one heat pack'),
      tr('係數就是莫耳數：1 mol H₂ 對應 286 kJ', 'Coefficients are moles: 1 mol H₂ goes with 286 kJ'), ph(p, 0.62, 0.74));
  }

  function s2(c, p, u) {
    const m = ph(p, 0.08, 0.26), S = lerp(1.6, 1, m), dz = 52 * m;
    const vs = [local(p, 0.32, 0.68), local(p, 0.42, 0.78)], on = p > 0.17;
    eqn(c, A, on ? ['2', '1', '2'] : ['1', '½', '1'], phase(p, 0.13, 0.27));
    dH(c, '−286', d, 1 - ph(p, 0.08, 0.16));
    dH(c, '−572', o, ph(p, 0.68, 0.78));
    lane(c, A, MID + dz, S, m);
    lane(c, A, MID - dz, S, 1);
    fade(c, 1 - m, () => ghost(c, A.O, MID + 19 * S, OR * S, o));
    fade(c, m, () => group(c, A, MID + dz, S, MID + 19 * S, vs[1], u, 0));
    group(c, A, MID - dz, S, MID - 19 * S, vs[0], u, 0);
    fade(c, ph(p, 0.12, 0.24), () =>
      fitText(c, tr('整條式子 × 2：兩組 1 mol', 'Whole equation × 2: two sets of 1 mol'), 375, 422, 24, d, 660));
    meter(c, REL(), total(vs, '共', 'Total'));
    vs.forEach((v, i) => fly(c, A, MID + (i ? dz : -dz), v, i));
    frameOf(c, tr('係數加倍，能量包也加倍', 'Double the coefficients, double the heat'),
      tr('反應式 × 2，ΔH 也 × 2：2 × (−286) = −572 kJ', 'Equation × 2, so ΔH × 2: 2 × (−286) = −572 kJ'), ph(p, 0.7, 0.82));
  }

  function s3(c, p, u) {
    const S = 1.6, f = ph(p, 0.08, 0.28), R = {H: 440, O: 610, ar: 330, W: 205};
    /* 反應式左右對調：水往左、氫氣和氧氣往右 */
    const dn = 100 + 44 * Math.sin(Math.PI * f), X = e => lerp(A[e], R[e], f);
    term(c, X('H'), dn, '1', 'H₂(g)');
    fitText(c, '+', (X('H') + X('O')) / 2, dn, 26, d);
    term(c, X('O'), dn, '½', 'O₂(g)');
    fade(c, Math.abs(2 * f - 1), () => vec(c, X('ar') - 20, 100, X('ar') + 20, 100, d, 3));
    term(c, X('W'), 100, '1', 'H₂O(l)');
    dH(c, '−286', o, 1 - ph(p, 0.14, 0.2));
    dH(c, '+286', g, ph(p, 0.2, 0.28));

    const h = 94 * S;
    box(c, A.x0, MID - h / 2, X1 - A.x0, h, rgba(b, 0.55), '#13352e', 12, 2);
    fitText(c, '1 mol', A.tag, MID, 26, y, 90);
    fade(c, ph(p, 0.22, 0.3), () => vec(c, R.ar - 20, MID, R.ar + 20, MID, rgba(d, 0.7), 3));

    const q = ph(p, 0.32, 0.54), hot = phase(p, 0.48, 0.56) * (1 - phase(p, 0.64, 0.76)), t = ph(p, 0.58, 0.8);
    if (t > 0.02) fade(c, t, () => {
      ghost(c, R.W, MID - 7 * S, OR * S, o);
      [-1, 1].forEach(e => ghost(c, R.W + e * 23 * S, MID + 14 * S, HR * S, w));
      ghost(c, R.O, MID + 19 * S, OR * S, o);
    });
    if (hot > 0) W5.glow(c, R.W, MID, 130, y, 0.7 * hot);
    const jit = Math.sin(u * 30) * 3 * hot * (1 - t), wx = X('W') + jit;
    [-1, 1].forEach(e => H(c, lerp(wx, R.H, t) + e * lerp(23, 14, t) * S, MID + lerp(14, 0, t) * S + 34 * Math.sin(Math.PI * t), S));
    O(c, lerp(wx, R.O, t), MID - lerp(7, 19, t) * S - 14 * Math.sin(Math.PI * t), S);

    fade(c, ph(p, 0.3, 0.4), () =>
      fitText(c, tr('吸入一包熱，才能把水拆開', 'Water must take in one heat pack to split'), 375, 396, 24, d, 660));
    meter(c, tr('外界的熱', 'Surroundings'), tr('吸收', 'Absorbed') + ' ' + Math.round(KJ * phase(p, 0.48, 0.56)) + ' kJ', g);
    const [sx, sz] = slot(0);
    fade(c, q * 3, () => {
      c.setLineDash([7, 6]); box(c, sx - 61, sz - 38, 122, 76, rgba(y, 0.7), null, 12, 2);
    });
    const [x, z] = arcTo([sx, sz], [R.W, MID], q, 60);
    pack(c, x, z, lerp(1, 0.45, ease(phase(q, 0.45, 1))), 1 - phase(p, 0.5, 0.56));
    frameOf(c, tr('反應倒寫，熱的方向也倒過來', 'Reverse the equation, reverse the heat'),
      tr('放熱 286 變成吸熱 286：數值不變，ΔH 變號', 'Release 286 becomes absorb 286: same size, opposite sign'), ph(p, 0.66, 0.8));
  }

  function s4(c, p, u) {
    const zs = [185, 289, 393], vs = [0.12, 0.26, 0.4].map(a => local(p, a, a + 0.36));
    const oz = [237 - 19, 237 + 19, 393 - 19];
    eqn(c, A, ['3', '3/2', '3']);
    dH(c, '−858', o, ph(p, 0.7, 0.8));
    zs.forEach(z => lane(c, A, z, 1, 1));
    ghost(c, A.O, 393 + 19, OR, o);
    zs.forEach((z, i) => group(c, A, z, 1, oz[i], vs[i], u, i === 2 ? 1 : 0));
    meter(c, REL(), total(vs, '共', 'Total'));
    zs.forEach((z, i) => fly(c, A, z, vs[i], i));
    frameOf(c, tr('3 mol 氫氣：三組粒子，三包熱', '3 mol of H₂: three sets, three heat packs'),
      tr('1 mol 放 286 kJ，3 mol 放 3 × 286 = 858 kJ', '1 mol gives 286 kJ, so 3 mol gives 3 × 286 = 858 kJ'), ph(p, 0.7, 0.82));
  }

  function s5(c, p, u) {
    const zs = [237, 341], vs = [local(p, 0.38, 0.7), local(p, 0.48, 0.8)];
    const out = [ph(p, 0.08, 0.22), ph(p, 0.17, 0.31)], ox = ph(p, 0.28, 0.36);
    fade(c, ox, () => eqn(c, B, ['2', '1', '2']));
    dH(c, '−572', o, ph(p, 0.7, 0.8));
    zs.forEach((z, i) => lane(c, B, z, 1, out[i], true));
    /* 氫氣鋼瓶：4 g，每一組 H₂ 圖示代表 2 g */
    fitText(c, '4 g H₂', 95, 140, 26, y, 120);
    box(c, 84, 166, 22, 26, d, '#24473d', 4, 2.5);
    line(c, 72, 168, 118, 168, d, 6);
    box(c, 38, 190, 114, 238, d, '#17332a', 34, 3);
    [255, 345].forEach((z, i) => {
      fade(c, out[i], () => gh2(c, 95, z, 1));
      fitText(c, '2 g', 95, z + 38, 24, w, 90);
    });
    zs.forEach((z, i) => {
      if (out[i] < 1) {
        const [x, Z] = arcTo([95, [255, 345][i]], [B.H, z], out[i], 26);
        h2(c, x, Z + 2.5 * Math.sin(u * 3) * (1 - out[i]), 1);
        fade(c, ox, () => O(c, B.O, MID + (i ? 19 : -19), 1));
      } else {
        if (ox < 1) { h2(c, B.H, z, 1); fade(c, ox, () => O(c, B.O, MID + (i ? 19 : -19), 1)); }
        else group(c, B, z, 1, MID + (i ? 19 : -19), vs[i], (p - 0.36) * 12, 0);
      }
    });
    fade(c, ph(p, 0.2, 0.32), () =>
      fitText(c, tr('4 g ÷ 2 g/mol = 2 mol，分成兩組', '4 g ÷ 2 g/mol = 2 mol, so two sets'), 448, 422, 24, d, 530));
    meter(c, REL(), total(vs, '共', 'Total'));
    zs.forEach((z, i) => fly(c, B, z, vs[i], i));
    frameOf(c, tr('給的是公克，先換成莫耳', 'Given grams? Convert to moles first'),
      tr('4 g → 2 mol → 2 × 286 = 572 kJ', '4 g → 2 mol → 2 × 286 = 572 kJ'), ph(p, 0.7, 0.82));
  }

  const S = [s1, s2, s3, s4, s5];
  C07.mount('coef', (c, {n, p, u}) => S[n - 1](c, p, u), [9, 11, 11, 12, 12]);
})();
