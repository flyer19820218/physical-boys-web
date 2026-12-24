/* Animation 1 for hs_chem_14: ionic, covalent and metallic bonding, polyatomic ions (960 x 540). */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, rgba, fitText: t, line, vec, circ, dot} = C01;
  const {ease, seg, hash, glow, TAU} = W5;
  const go = (u, a, z) => ease(seg(u, a, z));

  const frame = (c, title, foot) => {
    t(c, title, 480, 48, 29, w, 900);
    line(c, 35, 472, 925, 472, rgba(d, 0.34), 2);
    t(c, foot, 480, 505, 25, y, 890);
  };
  const el = (c, x, z, r = 8) => { glow(c, x, z, r * 2.2, b, 0.45); dot(c, x, z, b, r); dot(c, x - r * 0.3, z - r * 0.3, '#f6f3ea', r * 0.3); };
  const ball = (c, x, z, r, col, s) => { W5.ball(c, x, z, r, col); t(c, s, x, z + 1, 23, '#0d201a', r * 1.9); };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const ring = (c, x, z, r, n, rot, skip = -1) => {
    for (let i = 0; i < n; i++) if (i !== skip) el(c, x + r * Math.cos(rot + i * TAU / n), z + r * Math.sin(rot + i * TAU / n));
  };

  /* 1. Na hands its outer electron to Cl */
  function transfer(c, u) {
    const leave = 2.2, land = 4.6, z = 262;
    const shrink = go(u, 4.6, 5.8), near = go(u, 6.2, 8);
    const nx = lerp(265, 365, near), cx = lerp(690, 578, near);
    const R3 = 128, RC = lerp(98, 124, shrink), rot = u * 0.45;
    const done = u >= land, left = u > leave + 0.5;

    fade(c, 1 - go(u, 3, 5), () => circ(c, nx, z, R3, rgba(b, 0.55), 2, true));
    [[44, 2, 0.9], [70, 8, -0.5]].forEach(([r, n, v]) => { circ(c, nx, z, r, rgba(b, 0.5), 2); ring(c, nx, z, r, n, u * v); });
    fade(c, shrink, () => circ(c, nx, z, 84, o, 4, false, rgba(o, 0.10)));
    ball(c, nx, z, 27, o, '+11');

    [[44, 2, -0.9], [70, 8, 0.5]].forEach(([r, n, v]) => { circ(c, cx, z, r, rgba(b, 0.5), 2); ring(c, cx, z, r, n, u * v); });
    circ(c, cx, z, RC, rgba(b, 0.6), 2);
    ring(c, cx, z, RC, 8, rot + Math.PI, done ? -1 : 0);
    fade(c, shrink, () => circ(c, cx, z, RC + 13, b, 4));
    ball(c, cx, z, 27, o, '+17');

    /* the travelling electron */
    const hx = cx + RC * Math.cos(rot + Math.PI), hz = z + RC * Math.sin(rot + Math.PI);
    if (!done) {
      circ(c, hx, hz, 11, y, 2.5, true);
      const a = -1.6 + Math.min(u, leave) * 0.45, sx = nx + R3 * Math.cos(a), sz = z + R3 * Math.sin(a);
      const q = go(u, leave, land), m = 1 - q;
      const at = k => { const n = 1 - k; return [n * n * sx + 2 * n * k * 470 + k * k * hx, n * n * sz + 2 * n * k * 80 + k * k * hz]; };
      if (m < 1) for (let i = 1; i <= 14; i++) { const k = q - i * 0.022; if (k > 0) { const P = at(k); dot(c, P[0], P[1], rgba(y, 0.5 * (1 - i / 15)), 6); } }
      const P = at(q);
      glow(c, P[0], P[1], 26, y, 0.7); el(c, P[0], P[1], 10);
    }
    fade(c, near, () => {
      const s = 8 * Math.sin(u * 5);
      vec(c, 196 + s, z, 262 + s, z, o, 6); vec(c, 794 - s, z, 728 - s, z, b, 6);
    });
    t(c, left ? 'Na⁺　2, 8' : 'Na　2, 8, 1', nx, 436, 29, o, 300);
    t(c, done ? 'Cl⁻　2, 8, 8' : 'Cl　2, 8, 7', cx, 436, 29, b, 300);
  }

  /* 2. NaCl crystal: 4 x 4 x 4 ions fly in */
  function lattice(c, u) {
    const cx = 285, cz = 262, S = 56, ry = 0.5 + u * 0.16, rx = 0.42;
    const P = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
      const id = i * 16 + j * 4 + k, q = go(u, 0.1 + id * 0.05, 1.5 + id * 0.05);
      const X = (i - 1.5) * S, Y = (j - 1.5) * S, Z = (k - 1.5) * S;
      const x1 = X * Math.cos(ry) + Z * Math.sin(ry), z1 = -X * Math.sin(ry) + Z * Math.cos(ry);
      const y2 = Y * Math.cos(rx) - z1 * Math.sin(rx), z2 = Y * Math.sin(rx) + z1 * Math.cos(rx);
      const a = hash(id) * TAU, far = (1 - q) * 210;
      P.push({x: clamp(cx + x1 + far * Math.cos(a), 40, 540), y: clamp(cz + y2 + far * Math.sin(a), 105, 440), z: z2, na: (i + j + k) % 2 === 0, q});
    }
    P.sort((m, n) => m.z - n.z).forEach(p => fade(c, p.q * 1.6 + 0.12, () => {
      const f = 1 + p.z / 700;
      W5.ball(c, p.x, p.y, (p.na ? 16 : 27) * f, p.na ? o : b);
      t(c, p.na ? '+' : '−', p.x, p.y + 1, p.na ? 24 : 30, '#0d201a', 60);
    }));
    /* six neighbours round one Na+ */
    const X = 745, Z = 238, L = 104, k = go(u, 4.4, 5.6);
    fade(c, k, () => {
      const N = [[0.62, -0.5, 0], [0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [-0.62, 0.5, 1]];
      const D = N.map(v => [X + v[0] * L * 1.08, Z + v[1] * L * 1.08, v[2]]);
      const pull = (P) => {
        const q = (u * 0.7) % 1, ex = P[0] - X, ez = P[1] - Z, h = Math.hypot(ex, ez);
        line(c, X, Z, P[0], P[1], rgba(y, 0.55), 3);
        const s = lerp(h - 36, 36, q);
        glow(c, X + ex / h * s, Z + ez / h * s, 11, y, 0.95 * Math.sin(q * Math.PI));
      };
      D.slice(0, 5).forEach(pull);
      D.slice(0, 5).forEach(P => { W5.ball(c, P[0], P[1], P === D[0] ? 28 : 32, b); t(c, 'Cl⁻', P[0], P[1], 24, '#0d201a', 56); });
      W5.ball(c, X, Z, 27, o); t(c, 'Na⁺', X, Z, 22, '#0d201a', 52);
      pull(D[5]); W5.ball(c, D[5][0], D[5][1], 36, b); t(c, 'Cl⁻', D[5][0], D[5][1], 24, '#0d201a', 56);
    });
    fade(c, k, () => t(c, tr('四面八方都吸引', 'Attraction in all directions'), X, 402, 25, w, 350));
    fade(c, go(u, 6, 7), () => t(c, 'Na⁺ : Cl⁻ = 1 : 1', X, 440, 28, y, 350));
  }

  /* 3. shared pairs in Cl2 and H2O */
  function sharing(c, u) {
    const pairs = (x, z, r, list) => list.forEach(a => [-0.14, 0.14].forEach(e => el(c, x + r * Math.cos(a + e), z + r * Math.sin(a + e))));
    const pull = (x, z, X, Z, a) => fade(c, a, () => {           /* nucleus tugging the shared pair */
      const h = Math.hypot(X - x, Z - z), ux = (X - x) / h, uz = (Z - z) / h, q = (u * 0.9) % 1, s = lerp(h - 14, 34, q);
      line(c, x + ux * 32, z + uz * 32, X - ux * 12, Z - uz * 12, rgba(y, 0.75), 4);
      glow(c, x + ux * s, z + uz * s, 10, y, Math.sin(q * Math.PI));
    });
    const Z = 250, q = go(u, 0.8, 3), k = go(u, 3, 3.8), r = 82;
    const L = lerp(108, 178, q), R = lerp(420, 326, q), M = 252;
    circ(c, L, Z, r, rgba(o, 0.7), 2.5); circ(c, R, Z, r, rgba(g, 0.7), 2.5);
    pull(L, Z, M, Z, k); pull(R, Z, M, Z, k);
    pairs(L, Z, r, [Math.PI / 2, Math.PI, -Math.PI / 2]); pairs(R, Z, r, [Math.PI / 2, 0, -Math.PI / 2]);
    ball(c, L, Z, 30, o, 'Cl'); ball(c, R, Z, 30, g, 'Cl');
    if (k) glow(c, M, Z, 32, y, 0.5 * k);
    el(c, lerp(L + r, M, q), Z - 12 * q); el(c, lerp(R - r, M, q), Z + 12 * q);
    fade(c, k, () => t(c, tr('Cl₂：共用 1 對', 'Cl₂: 1 shared pair'), M, 420, 27, y, 420));

    const X = 712, OZ = 205, s = go(u, 4.4, 6.6), h = go(u, 6.6, 7.4), al = 52.25 * Math.PI / 180, RO = 82;
    circ(c, X, OZ, RO, rgba(W5.COL.red, 0.8), 2.5);
    [-1, 1].forEach(m => {
      const dx = m * Math.sin(al), dz = Math.cos(al), D = lerp(196, 118, s), hx = X + dx * D, hz = OZ + dz * D, px = X + dx * 78, pz = OZ + dz * 78;
      circ(c, hx, hz, 46, rgba(w, 0.6), 2.5);
      pull(X, OZ, px, pz, h); 
      if (h) glow(c, px, pz, 30, y, 0.5 * h);
      ball(c, hx, hz, 21, w, 'H');
      const tx = -dz * m, tz = dx * m;
      el(c, px + tx * 11 * s, pz + tz * 11 * s);
      el(c, lerp(hx - dx * 46, px - tx * 11, s), lerp(hz - dz * 46, pz - tz * 11, s));
    });
    pairs(X, OZ, RO, [-Math.PI * 0.73, -Math.PI * 0.27]);
    ball(c, X, OZ, 30, W5.COL.red, 'O');
    fade(c, h, () => t(c, tr('H₂O：共用 2 對', 'H₂O: 2 shared pairs'), X, 420, 27, y, 420));
  }

  /* 4. cations in an electron sea */
  function metal(c, u) {
    const X0 = 105, DX = 125, Z0 = 142, DZ = 94;
    const wob = (i, a) => 2.5 * Math.sin(u * 6 + i * 2.1 + a);
    W5.rr(c, 42, 92, 876, 318, 18); c.fillStyle = rgba(b, 0.09); c.fill(); c.strokeStyle = rgba(b, 0.45); c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
      const x = X0 + i * DX, z = Z0 + j * DZ + 12, n = i * 3 + j;
      W5.ball(c, x + wob(n, 0), z + wob(n, 1.6), 29, o); t(c, '+', x + wob(n, 0), z + wob(n, 1.6), 32, '#0d201a', 50);
    }
    /* electrons drift along the channels between the cations, in both directions */
    const lanes = [107, 201, 295, 395];
    for (let i = 0; i < 36; i++) {
      const v = (45 + 60 * hash(i + 3)) * (hash(i + 40) > 0.5 ? 1 : -1), span = 850;
      const x = 55 + (((hash(i) * span + v * u) % span) + span) % span;
      const L = i % 4, amp = L === 0 || L === 3 ? 4 : 12;
      const z = lanes[L] + amp * Math.sin(x / 27 + i);
      fade(c, Math.min(x - 55, 905 - x) / 25, () => el(c, x, z, 7));
    }
    /* follow one electron right across the solid */
    const path = q => { const x = lerp(60, 900, q); return [x, 248 + 47 * Math.tanh(3.2 * Math.sin((x - X0) / DX * Math.PI + Math.PI / 2))]; };
    const q = go(u, 0.6, 8.6);
    for (let i = 1; i <= 34; i++) { const k = q - i * 0.006; if (k > 0) { const P = path(k); dot(c, P[0], P[1], rgba(y, 0.75 * (1 - i / 35)), 5); } }
    const P = path(q); glow(c, P[0], P[1], 28, y, 0.8); el(c, P[0], P[1], 10);
    t(c, tr('金屬陽離子', 'Metal cations'), 300, 441, 25, o, 260);
    t(c, tr('自由電子', 'Free electrons'), 660, 441, 25, b, 260);
  }

  /* 5. polyatomic ions: covalent inside, ionic outside */
  function poly(c, u) {
    const inK = go(u, 0.3, 1.6), join = go(u, 3.6, 6), Z = 235, pulse = 0.5 + 0.5 * Math.sin(u * 4);
    const bond = (x, z, X, W, n) => {
      const h = Math.hypot(X - x, W - z), px = -(W - z) / h * 6, pz = (X - x) / h * 6;
      (n === 2 ? [-1, 1] : [0]).forEach(s => line(c, x + px * s, z + pz * s, lerp(x, X, inK) + px * s, lerp(z, W, inK) + pz * s, y, 5 + 1.5 * pulse));
    };
    const ionic = (x1, x2) => fade(c, join, () => {
      const m = (x1 + x2) / 2;
      line(c, x1, Z, x2, Z, rgba(g, 0.8), 5, true);
      glow(c, m, Z, 20 + 6 * pulse, g, 0.7);
    });
    /* KNO3 */
    const kx = lerp(70, 92, join), nx = lerp(345, 310, join), R = 112;
    circ(c, nx, Z, R, b, 3, true, rgba(b, 0.08));
    const O = [-90, 30, 150].map(a => [nx + 70 * Math.cos(a * Math.PI / 180), Z + 70 * Math.sin(a * Math.PI / 180)]);
    O.forEach((q, i) => bond(nx, Z, q[0], q[1], i ? 1 : 2));
    ball(c, nx, Z, 25, b, 'N'); O.forEach(q => ball(c, q[0], q[1], 25, W5.COL.red, 'O'));
    t(c, 'NO₃⁻', nx + 96, Z - 106, 27, b, 90);
    ionic(kx + 38, nx - R);
    W5.ball(c, kx, Z, 37, o); t(c, 'K⁺', kx, Z, 27, '#0d201a', 70);
    /* NH4Cl */
    const mx = lerp(618, 650, join), cx = lerp(892, 868, join);
    circ(c, mx, Z, R, o, 3, true, rgba(o, 0.08));
    const H = [[0, -74, 1], [-68, 20, 1], [30, 66, 1.12], [70, 8, 0.92]].map(v => [mx + v[0], Z + v[1], v[2]]);
    H.forEach(q => bond(mx, Z, q[0], q[1], 1));
    ball(c, mx, Z, 27, b, 'N'); H.forEach(q => ball(c, q[0], q[1], 21 * q[2], w, 'H'));
    t(c, 'NH₄⁺', mx - 100, Z - 106, 27, o, 90);
    ionic(mx + R, cx - 44);
    W5.ball(c, cx, Z, 43, b); t(c, 'Cl⁻', cx, Z, 28, '#0d201a', 80);
    t(c, 'KNO₃', 235, 386, 30, w, 200); t(c, 'NH₄Cl', 735, 386, 30, w, 200);
    fade(c, inK, () => { line(c, 175, 436, 225, 436, y, 6); t(c, tr('共價鍵（團內）', 'Covalent (inside)'), 240, 436, 25, y, 230, 'left'); });
    fade(c, join, () => { line(c, 530, 436, 580, 436, g, 6, true); t(c, tr('離子鍵（離子之間）', 'Ionic (between ions)'), 595, 436, 25, g, 290, 'left'); });
  }

  W5.register('bond', {canvas: 'cvs-bond', steps: [9, 9, 9, 9, 9], draw(c, {n, u}) {
    if (n === 1) { frame(c, tr('電子轉移：Na 給 Cl 一顆電子', 'Transfer: Na Gives One Electron to Cl'), tr('失去電子 → 陽離子；得到電子 → 陰離子', 'Lose e⁻ → cation; gain e⁻ → anion')); transfer(c, u); }
    if (n === 2) { frame(c, tr('離子晶體：正負離子交錯排列', 'Ionic Crystal: Alternating Ions'), tr('沒有單顆 NaCl 分子，化學式只表示個數比', 'No NaCl molecule; the formula is only a ratio')); lattice(c, u); }
    if (n === 3) { frame(c, tr('共價鍵：兩顆原子核吸住同一對電子', 'Covalent: Two Nuclei Attract One Pair'), tr('電子沒有送走，而是一起用', 'Electrons are shared, not given away')); sharing(c, u); }
    if (n === 4) { frame(c, tr('金屬鍵：陽離子泡在電子海', 'Metallic: Cations in an Electron Sea'), tr('電子不屬於任何一顆原子，整塊共享', 'Electrons belong to the whole metal')); metal(c, u); }
    if (n === 5) { frame(c, tr('原子團：裡面共價，外面離子', 'Polyatomic Ions: Two Kinds of Bond'), tr('KNO₃、NH₄Cl 同時有共價鍵與離子鍵', 'KNO₃ and NH₄Cl have both bond types')); poly(c, u); }
  }});
})();
