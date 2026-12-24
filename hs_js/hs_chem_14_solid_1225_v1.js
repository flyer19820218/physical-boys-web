/* Animation 5 for hs_chem_14: four solid types, melting points, conduction tests, identification (960 x 540). */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText: t, line, vec, dot, circ, box} = C01;
  const {ease, seg, hash, glow, TAU} = W5;
  const go = (u, a, z) => ease(seg(u, a, z));
  const DARK = '#0d201a';

  const frame = (c, title, foot) => {
    t(c, title, 480, 48, 29, w, 900);
    line(c, 35, 472, 925, 472, rgba(d, 0.34), 2);
    t(c, foot, 480, 505, 25, y, 890);
  };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const el = (c, x, z, r = 6) => { glow(c, x, z, r * 2.2, b, 0.5); dot(c, x, z, b, r); dot(c, x - r * 0.3, z - r * 0.3, w, r * 0.3); };
  const ion = (c, x, z, r, plus) => { W5.ball(c, x, z, r, plus ? o : b); t(c, plus ? '+' : '−', x, z + 1, Math.max(22, r * 1.5), DARK, 60); };
  const sugar = (c, x, z, r, a) => {          /* one whole glucose molecule, as a ring */
    c.save(); c.beginPath(); for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6; c.lineTo(x + r * Math.cos(q), z + r * Math.sin(q)); } c.closePath();
    c.fillStyle = rgba(g, 0.55); c.fill(); c.strokeStyle = g; c.lineWidth = 3; c.stroke(); c.restore();
    for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6; W5.ball(c, x + r * Math.cos(q), z + r * Math.sin(q), r * 0.32, i ? w : W5.COL.red); }
  };
  const jig = (u, i, a) => [a * Math.sin(u * 7 + i * 2.3), a * Math.cos(u * 6.2 + i * 1.7)];

  /* particle pictures, centred on (x,z) inside about 180 x 150 */
  const PIC = {
    ionic(c, x, z, u, s = 1) { for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const [p, q] = jig(u, i + j * 5, 1.3), pl = (i + j) % 2 === 0; ion(c, x + (i - 2) * 37 * s + p, z + (j - 1.5) * 37 * s + q, (pl ? 14 : 21) * s, pl); } },
    molecular(c, x, z, u) { [[-46, -54, 0.5], [46, -54, 0.5], [-46, 0, -0.5], [46, 0, -0.5], [-46, 54, 0.5], [46, 54, 0.5]].forEach(([p, q, a], i) => {
      const [m, n] = jig(u, i, 3), A = a + 0.12 * Math.sin(u * 3 + i), X = x + p + m, Z = z + q + n, e = 13 * Math.cos(A), f = 13 * Math.sin(A);
      W5.ball(c, X - e, Z - f, 17, pink); W5.ball(c, X + e, Z + f, 17, pink); }); },
    network(c, x, z, u) {
      const P = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const [m, n] = jig(u, r * 5 + q, 1); P.push([x + (q - 2) * 40 + m, z + (r - 1.5) * 44 + ((q + r) % 2 ? 9 : -9) + n]); }
      P.forEach((p, i) => { if (i % 5 < 4) line(c, ...p, ...P[i + 1], w, 5); if (i < 15) line(c, ...p, ...P[i + 5], w, 5); }); P.forEach(p => W5.ball(c, p[0], p[1], 11, g)); },
    metallic(c, x, z, u) {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const [p, q] = jig(u, i + j * 4, 1.6); ion(c, x + (i - 1.5) * 49 + p, z + (j - 1) * 54 + q, 18, true); }
      for (let i = 0; i < 12; i++) { const v = hash(i) > 0.5 ? 1 : -1, k = (((hash(i + 9) + v * u * (0.16 + 0.12 * hash(i + 4))) % 1) + 1) % 1;
        fade(c, Math.min(k, 1 - k) * 12, () => el(c, x - 92 + 184 * k, z + [-27, 27, 80, -80][i % 4] * 1 + 5 * Math.sin(k * 20 + i), 6)); } }
  };

  /* 1. four solids */
  function kinds(c, u) {
    [['ionic', tr('離子固體', 'Ionic'), tr('離子鍵', 'Ionic bonds'), tr('例：NaCl', 'e.g. NaCl'), o], ['molecular', tr('分子固體', 'Molecular'), tr('分子間力（弱）', 'Weak forces'), tr('例：I₂', 'e.g. I₂'), pink],
      ['network', tr('共價網狀', 'Network'), tr('共價鍵', 'Covalent bonds'), tr('例：金剛石', 'e.g. diamond'), g], ['metallic', tr('金屬固體', 'Metallic'), tr('電子海', 'Electron sea'), tr('例：Cu', 'e.g. Cu'), b]].forEach(([k, n, f, e, col], i) => {
      const x = 132 + i * 232;
      fade(c, go(u, 0.2 + i * 1.1, 1.1 + i * 1.1), () => {
        box(c, x - 107, 84, 214, 374, rgba(col, 0.7), '#13352e', 12, 2.5);
        PIC[k](c, x, 212, u);
        t(c, n, x, 346, 29, col, 200); t(c, f, x, 390, 25, w, 200); t(c, e, x, 430, 24, d, 200);
      });
    });
  }

  /* 2. melting points on one scale; the temperature sweeps upward once */
  function melting(c, u) {
    const T = u < 0.6 ? -100 : -100 + 3750 * Math.pow(seg(u, 0.6, 7.4), 1.8), Z0 = 366, K = 0.068;
    line(c, 40, Z0, 920, Z0, rgba(d, 0.7), 2, true); t(c, '0°C', 42, Z0 - 16, 22, d, 60, 'left');
    [[tr('汞', 'Mercury'), -39, b, tr('金屬', 'Metallic')], [tr('碘', 'Iodine'), 114, pink, tr('分子', 'Molecular')], [tr('葡萄糖', 'Glucose'), 146, pink, tr('分子', 'Molecular')],
      ['NaCl', 801, o, tr('離子', 'Ionic')], [tr('銅', 'Copper'), 1085, b, tr('金屬', 'Metallic')], [tr('金剛石', 'Diamond'), 3550, g, tr('網狀', 'Network')]].forEach(([n, m, col, ty], i) => {
      const x = 145 + i * 146, hot = Math.min(T, m), done = T >= m, top = Z0 - hot * K;
      c.save(); W5.rr(c, x - 17, Z0 - 3560 * K - 6, 34, 3560 * K + 30, 17); c.fillStyle = rgba(w, 0.05); c.fill(); c.strokeStyle = rgba(w, 0.3); c.lineWidth = 2; c.stroke(); c.restore();
      box(c, x - 11, top, 22, Z0 + 18 - top, null, done ? col : rgba(col, 0.6), 7);
      if (done) { line(c, x - 28, Z0 - m * K, x + 28, Z0 - m * K, y, 4); glow(c, x, Z0 - m * K, 36, y, 0.35 + 0.2 * Math.sin(u * 4)); 
        /* value sits beside the mark, inside the clear column to the right */
        const v = (m === 3550 ? '≈3550' : String(m).replace('-', '−')) + (m === 3550 ? '' : '°C');
        if (m === 3550) t(c, v, x - 26, Z0 - m * K + 28, 25, y, 95, 'right'); else t(c, v, x + 24, Z0 - m * K - 20, 25, y, 95, 'left'); }
      t(c, n, x, 410, 25, w, 142); t(c, ty, x, 444, 23, col, 142);
    });
    t(c, tr('溫度 ', 'T = ') + String(Math.round(T / 10) * 10).replace('-', '−') + '°C', 400, 94, 29, w, 330);
  }

  const bulb = (c, x, z, r, on, u) => {
    if (on > 0) glow(c, x, z, r * 2.6, y, (0.75 + 0.1 * Math.sin(u * 9)) * on);
    circ(c, x, z, r, on > 0.4 ? y : d, 3, false, on > 0.4 ? rgba(y, 0.85) : '#13352e');
    line(c, x - r * 0.6, z - r * 0.6, x + r * 0.6, z + r * 0.6, on > 0.4 ? DARK : d, 2.5); line(c, x + r * 0.6, z - r * 0.6, x - r * 0.6, z + r * 0.6, on > 0.4 ? DARK : d, 2.5);
  };
  /* point at fraction k along a polyline */
  const along = (P, k) => {
    const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), S = L.reduce((a, v) => a + v, 0); let s = k * S;
    for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const f = s / L[i]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } s -= L[i]; }
    return P[P.length - 1];
  };

  /* 3. solids in a circuit */
  function dry(c, u) {
    [['NaCl', 0, tr('離子卡在晶格', 'Ions locked')], [tr('葡萄糖', 'Glucose'), 0, tr('沒有帶電粒子', 'No charges')], [tr('石墨', 'Graphite'), 1, tr('層內電子會跑', 'e⁻ move in sheets')], [tr('銅', 'Copper'), 1, tr('自由電子會跑', 'Free e⁻ move')]].forEach(([n, on, why], i) => {
      const x = 132 + i * 232, l = x - 84, r = x + 84, zt = 126, zb = 290, at = 0.8 + i * 1.3, k = go(u, at, at + 0.4);
      const close = go(u, at - 0.6, at), lift = 26 * (1 - close);     /* the switch closes */
      line(c, l, 196, l, zt, d, 4); line(c, l, zt, x + 14, zt, d, 4); line(c, x + 14, zt, x + 46, zt - lift, w, 4); line(c, x + 46, zt, r, zt, d, 4); line(c, r, zt, r, zb, d, 4); line(c, l, 216, l, zb, d, 4); line(c, l, zb, x - 62, zb, d, 4); line(c, x + 62, zb, r, zb, d, 4);
      line(c, l - 18, 196, l + 18, 196, o, 5); line(c, l - 10, 216, l + 10, 216, b, 7);          /* battery: + above, − below */
      t(c, '+', l + 32, 184, 24, o, 30); t(c, '−', l + 32, 224, 26, b, 30);
      box(c, x - 62, 238, 124, 104, rgba(w, 0.55), '#0b1a15', 8, 2.5);
      c.save(); W5.rr(c, x - 61, 239, 122, 102, 7); c.clip();
      if (i === 0) for (let j = 0; j < 3; j++) for (let q = 0; q < 4; q++) { const [p, s] = jig(u, q + j * 4, 1.5); ion(c, x + (q - 1.5) * 30 + p, zb + (j - 1) * 31 + s, (q + j) % 2 ? 17 : 12, !((q + j) % 2)); }
      if (i === 1) [[-36, -26], [4, -30], [40, -14], [-34, 24], [6, 18], [42, 30]].forEach(([p, q], j) => { const m = jig(u, j, 1.8); sugar(c, x + p + m[0], zb + q + m[1], 14, j + 0.05 * Math.sin(u * 4 + j)); });
      if (i === 2) for (let j = 0; j < 3; j++) { const z = zb + (j - 1) * 32; const P = []; for (let q = 0; q < 9; q++) P.push([x + (q - 4) * 17, z + (q % 2 ? 5 : -5)]); P.forEach((p, q) => { if (q) line(c, ...P[q - 1], ...p, w, 3); }); P.forEach(p => W5.ball(c, p[0], p[1], 5.5, g)); }
      if (i === 3) for (let j = 0; j < 2; j++) for (let q = 0; q < 3; q++) { const m = jig(u, q + j * 3, 1.4); ion(c, x + (q - 1) * 40 + m[0], zb + (j ? 27 : -27) + m[1], 15, true); }
      if (on) for (let e = 0; e < 9; e++) { const f = (e / 9 + Math.max(0, u - at) * 0.42) % 1, z = i === 2 ? zb + (e % 3 - 1) * 32 - 12 : zb + [0, -7, 7][e % 3]; el(c, x - 66 + 132 * f, z, 6); }
      c.restore();
      if (on && k > 0) {
        /* electrons leave the − plate, cross the sample, light the bulb and return to + */
        const A = [[l, 218], [l, zb], [x - 62, zb]], B = [[x + 62, zb], [r, zb], [r, zt], [l, zt], [l, 194]], s = Math.max(0, u - at) * 0.5;
        for (let e = 0; e < 3; e++) { const p = along(A, (e / 3 + s) % 1); el(c, p[0], p[1], 6); }
        for (let e = 0; e < 9; e++) { const p = along(B, (e / 9 + s / 3) % 1); el(c, p[0], p[1], 6); }
      }
      bulb(c, r, 184, 22, on * k, u);
      t(c, n, x, 372, 27, w, 200);
      fade(c, k, () => { t(c, on ? tr('導電', 'Conducts') : tr('不導電', 'No current'), x, 409, 27, on ? y : d, 200); t(c, why, x, 445, 23, on ? b : d, 218); });
    });
  }

  /* 4. solutions between two electrodes */
  function wet(c, u) {
    [['NaCl', 1, tr('解離成 Na⁺、Cl⁻', 'Na⁺ and Cl⁻ ions')], [tr('葡萄糖', 'Glucose'), 0, tr('整顆分子，不帶電', 'Whole, uncharged')], ['HCl', 1, tr('解離成 H⁺、Cl⁻', 'H⁺ and Cl⁻ ions')]].forEach(([n, on, why], i) => {
      const x = 165 + i * 315, L = x - 104, R = x + 104, zt = 106, start = 2.6, k = go(u, start, start + 0.5);
      /* beaker */
      c.save(); W5.rr(c, x - 134, 196, 268, 186, 14); c.fillStyle = rgba(b, 0.10); c.fill(); c.restore();
      line(c, x - 134, 196, x + 134, 196, rgba(b, 0.7), 2.5);
      c.save(); c.strokeStyle = rgba(w, 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 135, 168); c.lineTo(x - 135, 370); c.arcTo(x - 135, 383, x - 122, 383, 13); c.lineTo(x + 122, 383); c.arcTo(x + 135, 383, x + 135, 370, 13); c.lineTo(x + 135, 168); c.stroke(); c.restore();
      /* wires, battery (− left, + right), bulb, electrodes */
      line(c, L, 150, L, zt, d, 4); line(c, L, zt, x - 28, zt, d, 4); line(c, x - 12, zt, R, zt, d, 4); line(c, R, zt, R, 150, d, 4);
      line(c, x - 28, zt - 10, x - 28, zt + 10, b, 7); line(c, x - 12, zt - 18, x - 12, zt + 18, o, 5);
      box(c, L - 8, 148, 16, 212, d, '#17332a', 4, 2); box(c, R - 8, 148, 16, 212, d, '#17332a', 4, 2);
      t(c, '−', L + 24, 160, 30, b, 30); t(c, '+', R - 24, 160, 30, o, 30);
      if (on && u > start) { const s = (u - start) * 0.55;
        [[[x - 30, zt], [L, zt], [L, 196]], [[R, 196], [R, zt], [x - 10, zt]]].forEach(P => { for (let e = 0; e < 4; e++) { const p = along(P, (e / 4 + s) % 1); el(c, p[0], p[1], 6); } }); }
      bulb(c, x + 46, zt, 21, on * k, u);
      /* particles */
      const N = 12, sp = go(u, 0.7, 2.4);
      if (i === 1) { for (let e = 0; e < 9; e++) { const m = jig(u * 0.5, e, 7), sx = x + (e % 3 - 1) * 32, sz = 282 + (Math.floor(e / 3) - 1) * 32, X = x + (e % 3 - 1) * 54 + (hash(e) - 0.5) * 18, Z = 236 + Math.floor(e / 3) * 52 + (hash(e + 5) - 0.5) * 12;
        sugar(c, lerp(sx, X, sp) + m[0] * sp, lerp(sz, Z, sp) + m[1] * sp, 15, e + u * 0.4 * (e % 2 ? 1 : -1)); } }
      else for (let e = 0; e < N; e++) {
        /* rows alternate, so opposite charges pass each other instead of overlapping */
        const pl = e % 2 === 0, col = Math.floor(e / 2) % 3, rw = Math.floor(e / 6) * 2 + (pl ? 0 : 1), r1 = i ? 12 : 14, r = pl ? r1 : 19;
        const Z = 224 + rw * 43, X = x + (col - 1) * 58 + (pl ? 14 : -14);
        const sx = i ? x + (col - 1) * 68 + (pl ? -13 : 9) : x + ((e % 4) - 1.5) * 35, sz = i ? 236 + Math.floor(e / 6) * 84 : 254 + Math.floor(e / 4) * 35;
        const Q = Math.max(0, u - start) * (15 + 5 * hash(e + 30)), dest = pl ? L + 24 + col * 30 : R - 27 - (2 - col) * 39;
        const mv = pl ? Math.max(X - Q, dest) : Math.min(X + Q, dest), m = jig(u * 0.55, e, 3);
        const px = lerp(sx, mv, sp) + m[0] * sp, pz = lerp(sz, Z, sp) + m[1] * sp;
        if (i === 2 && sp < 0.3) W5.ball(c, px, pz, r, pl ? w : b);       /* still a neutral HCl molecule: no charges yet */
        else ion(c, px, pz, r, pl);
      }
      t(c, n, x, 412, 27, w, 260); t(c, why, x, 447, 24, on ? y : d, 295);
    });
  }

  /* 5. identification flow: four unknowns run through the questions */
  function flow(c, u) {
    const QX = [126, 366, 606], ZQ = 148, ZA = 372, N = [846, 148];
    const yes = tr('是', 'Yes'), no = tr('否', 'No');
    const Q = [tr('熔點很低？', 'Low melting|point?'), tr('固態導電？', 'Conducts as|a solid?'), tr('溶水導電？', 'Conducts|in water?')];
    const A = [[tr('分子固體', 'Molecular'), pink], [tr('金屬固體', 'Metallic'), b], [tr('離子固體', 'Ionic'), o]];
    const RUN = [['I₂', pink, 0], ['Cu', b, 1], ['NaCl', o, 2], ['C', g, 3]];
    /* time each token spends: 0.5 s per hop */
    const T0 = [0.5, 1.9, 3.8, 6.1], hop = 0.75;
    const lit = [0, 1, 2, 3].map(i => go(u, T0[i] + (Math.min(i, 2) + 1) * hop, T0[i] + (Math.min(i, 2) + 1) * hop + 0.5));
    QX.forEach((x, i) => {
      const nx = i < 2 ? QX[i + 1] - 92 : N[0] - 84;
      vec(c, x + 92, ZQ, nx - 2, ZQ, d, 4); t(c, no, (x + 92 + nx) / 2 - 2, ZQ - 26, 23, d, 60);
      vec(c, x, ZQ + 42, x, ZA - 86, y, 4); t(c, yes, x + 34, 208, 23, y, 60);
      box(c, x - 92, ZQ - 40, 184, 80, y, '#13352e', 14, 2.5); Q[i].split('|').forEach((s, m, a) => t(c, s, x, ZQ + (m - (a.length - 1) / 2) * 30, 25, w, 176));
      box(c, x - 92, ZA - 80, 184, 150, rgba(A[i][1], 0.4 + 0.6 * lit[i]), rgba(A[i][1], 0.06 + 0.16 * lit[i]), 14, 3); t(c, A[i][0], x, ZA + 42, 27, A[i][1], 186);
    });
    box(c, N[0] - 84, N[1] - 40, 168, 80, rgba(g, 0.4 + 0.6 * lit[3]), rgba(g, 0.06 + 0.16 * lit[3]), 14, 3); t(c, tr('共價網狀', 'Network'), N[0], N[1], 27, g, 170);
    t(c, tr('不溶、極硬', 'Insoluble,'), N[0], 312, 24, g, 180); t(c, tr('熔點極高', 'very high m.p.'), N[0], 346, 24, g, 180);
    RUN.forEach(([s, col, k], i) => {
      const a = u - T0[i]; if (a < 0) return;
      /* tokens travel just under the question boxes, then drop into their answer */
      const P = []; for (let j = 0; j <= Math.min(k, 2); j++) P.push([QX[j], 263]);
      P.push(k < 3 ? [QX[k], 338] : [N[0], 263]);
      if (k === 3) P.push([N[0], 236]);
      const f = Math.min(a / hop, P.length - 1), j = Math.min(Math.floor(f), P.length - 2), e = ease(f - j);
      const X = lerp(P[j][0], P[j + 1][0], e), Z = lerp(P[j][1], P[j + 1][1], e) + 2 * Math.sin(u * 4 + i);
      const r = 31; glow(c, X, Z, 48, col, 0.4); W5.ball(c, X, Z, r, col); t(c, s, X, Z + 1, 24, DARK, 60);
    });
  }

  W5.register('solid', {canvas: 'cvs-solid', steps: [8, 9, 9, 10, 10.5], draw(c, {n, u}) {
    if (n === 1) { frame(c, tr('四類固體：誰和誰連在一起', 'Four Solids: What Holds Them Together'), tr('粒子與作用力不同，性質就不同', 'Different particles and forces, different properties')); kinds(c, u); }
    if (n === 2) { frame(c, tr('熔點比較：同一把溫度尺', 'Melting Points on One Scale'), tr('分子固體低，網狀固體極高，金屬範圍很大', 'Molecular low, network very high, metals vary')); melting(c, u); }
    if (n === 3) { frame(c, tr('乾燥固體通電：燈會亮嗎', 'Dry Solids in a Circuit'), tr('要有會跑的帶電粒子才導電', 'Conduction needs mobile charges')); dry(c, u); }
    if (n === 4) { frame(c, tr('溶在水裡：離子會跑，燈就亮', 'In Water: Moving Ions Light the Lamp'), tr('陽離子往負極，陰離子往正極', 'Cations go to −, anions go to +')); wet(c, u); }
    if (n === 5) { frame(c, tr('三個問題，認出固體種類', 'Three Questions Identify a Solid'), tr('例外：汞熔點很低；石墨是網狀卻能導電', 'Exceptions: Hg melts low; graphite conducts')); flow(c, u); }
  }});
})();
