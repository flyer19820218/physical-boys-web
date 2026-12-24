/* Animation 2 for hs_chem_14: valence dots, octets, multiple bonds, oxidation numbers (960 x 540). */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText: t, line, circ, dot, box} = C01;
  const {ease, seg, glow} = W5;
  const go = (u, a, z) => ease(seg(u, a, z));
  const RAD = Math.PI / 180;

  const frame = (c, title, foot) => {
    t(c, title, 480, 48, 29, w, 900);
    line(c, 35, 472, 925, 472, rgba(d, 0.34), 2);
    t(c, foot, 480, 505, 25, y, 890);
  };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  /* owner = the electron came from the atom we are tracking (yellow outline) */
  const el = (c, x, z, r = 7, owner) => {
    glow(c, x, z, r * 2.2, b, 0.4); dot(c, x, z, b, r);
    if (owner) circ(c, x, z, r + 3, y, 2.5); else dot(c, x - r * 0.3, z - r * 0.3, w, r * 0.3);
  };
  /* two dots centred on polar (r, deg) round (x,z), deg 0 = right, 90 = down */
  const pairAt = (x, z, r, deg, gap = 10) => {
    const a = deg * RAD, X = x + r * Math.cos(a), Z = z + r * Math.sin(a);
    return [[X - gap * Math.sin(a), Z + gap * Math.cos(a)], [X + gap * Math.sin(a), Z - gap * Math.cos(a)]];
  };
  const lone = (c, x, z, r, degs, sz = 7, hi = 0, own) => degs.forEach(a => {
    const P = pairAt(x, z, r, a, sz + 3);
    if (hi) { c.save(); c.translate(x + r * Math.cos(a * RAD), z + r * Math.sin(a * RAD)); c.rotate(a * RAD);
      W5.rr(c, -sz - 5, -2 * sz - 9, 2 * sz + 10, 4 * sz + 18, 12); c.fillStyle = rgba(g, 0.25 * hi); c.fill(); c.strokeStyle = rgba(g, hi); c.lineWidth = 2.5; c.stroke(); c.restore(); }
    P.forEach(q => el(c, q[0], q[1], sz, own));
  });

  /* 1. valence dots drop in one at a time */
  function valence(c, u) {
    const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    [['H', 1], ['C', 4], ['N', 5], ['O', 6], ['F', 7]].forEach(([s, n], i) => {
      const x = 112 + i * 184, z = 240, R = 56, f = 0.5 + i * 0.35;
      circ(c, x, z, R, rgba(b, 0.45), 2, true);
      t(c, s, x, z + 1, 56, w, 90);
      let got = 0;
      for (let e = 0; e < n; e++) {
        const S = SIDES[e % 4], paired = n > 4 + e % 4, side = e < 4 ? -1 : 1;
        const a = go(u, f + e * 0.55, f + e * 0.55 + 0.7); if (a >= 0.98) got++;
        /* the first dot steps aside when its partner arrives */
        const off = paired ? 11 * side * (e < 4 ? go(u, f + (e + 4) * 0.55, f + (e + 4) * 0.55 + 0.7) : 1) : 0;
        const rr = lerp(R + 70, R, a) + 1.8 * Math.sin(u * 3 + e + i);
        fade(c, a, () => el(c, x + S[0] * rr + S[1] * off, z + S[1] * rr + S[0] * off, 8.5));
      }
      t(c, String(got), x, 392, 44, got === n ? y : b, 80);
    });
    t(c, tr('價電子數', 'Valence electrons'), 480, 440, 25, d, 400);
  }

  /* 2. H2 and F2 */
  function octet(c, u) {
    const Z = 225, q = go(u, 0.6, 2.8), k = go(u, 3, 3.8), L = go(u, 4.6, 5.4), pul = 0.75 + 0.25 * Math.sin(u * 4);
    const duo = (M, far, near, s, sz, lonePairs) => {
      const D = lerp(far, near, q);
      [-1, 1].forEach(m => {
        const x = M + m * D;
        circ(c, x, Z, near + 21, rgba(m < 0 ? o : pink, 0.25 + 0.65 * k * pul), 3);
        t(c, s, x, Z + 1, sz, w, 70);
        if (lonePairs) lone(c, x, Z, 55, m < 0 ? [90, 180, 270] : [90, 0, 270], 7.5, L * (0.6 + 0.4 * pul));
      });
      if (L) { W5.rr(c, M - 15, Z - 27, 30, 54, 13); c.fillStyle = rgba(y, 0.22 * L); c.fill(); c.strokeStyle = rgba(y, L); c.lineWidth = 2.5; c.stroke(); }
      const r = near * 1;
      el(c, lerp(M - D + r, M, q), Z - 11 * q, 7.5); el(c, lerp(M + D - r, M, q), Z + 11 * q, 7.5);
    };
    duo(200, 105, 48, 'H', 50, false); duo(650, 150, 62, 'F', 54, true);
    fade(c, k, () => {
      t(c, tr('H₂：每個 H 看到 2 顆', 'H₂: each H has 2'), 200, 368, 25, w, 330);
      t(c, tr('F₂：每個 F 看到 8 顆', 'F₂: each F has 8'), 650, 368, 25, w, 420);
    });
    fade(c, L, () => {
      box(c, 190, 416, 22, 34, y, rgba(y, 0.22), 9); t(c, tr('鍵結電子對', 'Bonding pair'), 226, 433, 25, y, 220, 'left');
      box(c, 560, 416, 22, 34, g, rgba(g, 0.25), 9); t(c, tr('孤對電子', 'Lone pair'), 596, 433, 25, g, 220, 'left');
    });
  }

  /* 3. O2, N2, CO2, CH4 */
  function multi(c, u) {
    const bond = (x, z, X, W, n, a, far) => {   /* n parallel shared pairs between two atoms */
      const h = Math.hypot(X - x, W - z), ux = (X - x) / h, uz = (W - z) / h, mx = (x + X) / 2, mz = (z + W) / 2;
      for (let i = 0; i < n; i++) {
        const f = (i - (n - 1) / 2) * 19, px = -uz * f, pz = ux * f;
        fade(c, seg(a, 0.8, 1), () => line(c, x + ux * 25 + px, z + uz * 25 + pz, X - ux * 25 + px, W - uz * 25 + pz, y, 4));
        const s = lerp(h / 2 - 32, 9, a) + (a === 1 ? 1.5 * Math.sin(u * 4 + i) : 0);
        el(c, mx - ux * s + px, mz - uz * s + pz, 6.5); el(c, mx + ux * s + px, mz + uz * s + pz, 6.5);
      }
    };
    const panel = (i, x, z, name, desc, fn) => {
      const a = go(u, 0.3 + i * 2.2, 2.1 + i * 2.2);
      box(c, x, z, 436, 182, rgba(a === 1 ? y : d, 0.45), '#13352e', 12, 2);
      fn(x, z + 91, a);
      t(c, name, x + 362, z + 66, 30, w, 120);
      fade(c, seg(a, 0.8, 1), () => t(c, desc, x + 362, z + 114, 23, y, 126));
    };
    const S = (s, x, z) => t(c, s, x, z + 1, 40, w, 50);
    panel(0, 34, 84, 'O₂', tr('雙鍵', 'Double'), (x, z, a) => {
      const D = lerp(98, 48, a), m = x + 158; bond(m - D, z, m + D, z, 2, a);
      lone(c, m - D, z, 38, [125, 235], 6.5); lone(c, m + D, z, 38, [55, -55], 6.5); S('O', m - D, z); S('O', m + D, z);
    });
    panel(1, 490, 84, 'N₂', tr('參鍵', 'Triple'), (x, z, a) => {
      const D = lerp(98, 48, a), m = x + 158; bond(m - D, z, m + D, z, 3, a);
      lone(c, m - D, z, 37, [180], 6.5); lone(c, m + D, z, 37, [0], 6.5); S('N', m - D, z); S('N', m + D, z);
    });
    panel(2, 34, 278, 'CO₂', tr('2 個雙鍵', '2 doubles'), (x, z, a) => {
      const D = lerp(106, 90, a), m = x + 158; bond(m - D, z, m, z, 2, a); bond(m, z, m + D, z, 2, a);
      lone(c, m - D, z, 37, [125, 235], 6.5); lone(c, m + D, z, 37, [55, -55], 6.5);
      S('O', m - D, z); S('C', m, z); S('O', m + D, z);
    });
    panel(3, 490, 278, 'CH₄', tr('4 個單鍵', '4 singles'), (x, z, a) => {
      const m = x + 158, D = lerp(124, 100, a), V = 66;
      [[-D, 0], [D, 0], [0, -V], [0, V]].forEach(([p, q]) => {
        const h = Math.hypot(p, q), ux = p / h, uz = q / h;
        const s1 = q ? 26 : 26, s2 = q ? 44 : 74;
        fade(c, seg(a, 0.8, 1), () => line(c, m + ux * s1, z + uz * s1 * 0.9, m + ux * s2, z + uz * s2, y, 4));
        const mid = q ? 35 : 50, gap = lerp(p ? 24 : 9, p ? 9 : 8, a);
        el(c, m + ux * (mid - gap), z + uz * (mid - gap), 6); el(c, m + ux * (mid + gap), z + uz * (mid + gap), 6);
        t(c, 'H', m + p, z + q * 1.0 + 1, q ? 34 : 38, w, 44);
      });
      S('C', m, z);
    });
  }

  /* 4. OF2: hand each shared pair to F */
  function of2(c, u) {
    const X = 480, Z = 190, L = 158, al = 51.5 * RAD, q = go(u, 3.2, 5.6), k = go(u, 5.8, 6.6);
    lone(c, X, Z, 50, [-128, -52], 8, 0, true);
    [-1, 1].forEach(m => {
      const ux = m * Math.sin(al), uz = Math.cos(al), fx = X + ux * L, fz = Z + uz * L, deg = Math.atan2(uz, ux) / RAD;
      line(c, X + ux * 34, Z + uz * 34, fx - ux * 36, fz - uz * 36, rgba(y, 0.85 * (1 - q)), 5);
      fade(c, q, () => circ(c, fx, fz, 73 + 3 * Math.sin(u * 4), b, 3, true, rgba(b, 0.10)));
      lone(c, fx, fz, 50, [deg, deg + 90, deg - 90], 8);
      const s = lerp(L / 2, L - 50, q), tw = q;           /* pair slides along the bond, then sits beside F */
      const cx = X + ux * s, cz = Z + uz * s, g1 = 11;
      const vx = lerp(ux, -uz, tw), vz = lerp(uz, ux, tw), h = Math.hypot(vx, vz);
      el(c, cx - vx / h * g1, cz - vz / h * g1, 8, true); el(c, cx + vx / h * g1, cz + vz / h * g1, 8);
      t(c, 'F', fx, fz + 1, 50, w, 60);
      fade(c, k, () => { t(c, '7 → 8', fx + m * 160, fz - 22, 27, b, 150); t(c, 'F = −1', fx + m * 160, fz + 20, 32, b, 150); });
    });
    t(c, 'O', X, Z + 1, 54, w, 60);
    fade(c, k, () => { t(c, '6 → 4', 640, 134, 27, o, 150); t(c, 'O = +2', 640, 176, 32, o, 150); });
    el(c, 366, 441, 8, true); t(c, tr('原本是 O 的電子', 'Electrons from O'), 390, 441, 24, y, 300, 'left');
    fade(c, go(u, 2.4, 3.2), () => { t(c, tr('F 拉力大', 'F pulls harder'), 226, 160, 25, w, 230); t(c, tr('整對判給 F', 'Pair assigned to F'), 226, 196, 25, y, 250); });
  }

  /* 5. NaH versus HCl */
  function hydride(c, u) {
    const Z = 215, q = go(u, 1, 3.2), k = go(u, 3.3, 4.1);
    line(c, 480, 92, 480, 450, rgba(d, 0.3), 2);
    /* Na gives, H receives */
    const nx = lerp(120, 150, q), hx = lerp(375, 330, q);
    fade(c, k, () => { circ(c, nx, Z, 56, o, 4, false, rgba(o, 0.14)); circ(c, hx, Z, 67 + 3 * Math.sin(u * 4), b, 4, false, rgba(b, 0.12)); });
    t(c, 'Na', nx, Z + 1, 50, w, 90); t(c, 'H', hx, Z + 1, 50, w, 60);
    fade(c, k, () => { t(c, '+', nx + 52, Z - 62, 36, o, 40); t(c, '−', hx + 64, Z - 66, 38, b, 40); });
    el(c, hx - 45, Z + 12 * q, 8.5);
    const sx = nx + 50, ex = hx - 45, px = lerp(sx, ex, q), pz = Z - 12 * q - 85 * Math.sin(q * Math.PI);
    if (q > 0 && q < 1) glow(c, px, pz, 28, y, 0.8);
    el(c, px, pz, 8.5, true);
    fade(c, k, () => { t(c, 'Na⁺　H⁻', 240, 342, 30, w, 300); t(c, tr('H 是 −1', 'H is −1'), 240, 395, 34, b, 300); });
    t(c, tr('離子鍵：Na 把電子給 H', 'Ionic: Na gives e⁻ to H'), 240, 440, 24, d, 420);
    /* HCl: shared pair, counted as Cl's */
    const h2 = 620, cl = 800, m = go(u, 5, 7), n = go(u, 7.1, 7.9);
    line(c, h2 + 30, Z, cl - 46, Z, rgba(y, 0.9 - 0.6 * m), 5);
    fade(c, m, () => circ(c, cl, Z, 79 + 3 * Math.sin(u * 4), b, 3, true, rgba(b, 0.10)));
    t(c, 'H', h2, Z + 1, 50, w, 60); t(c, 'Cl', cl, Z + 1, 50, w, 80);
    lone(c, cl, Z, 54, [0, 90, -90], 8.5);
    const cx = lerp((h2 + cl) / 2 - 8, cl - 54, m), a = m * Math.PI / 2, e = 11.5;
    el(c, cx - e * Math.cos(a), Z - e * Math.sin(a), 8.5, true); el(c, cx + e * Math.cos(a), Z + e * Math.sin(a), 8.5);
    fade(c, n, () => { t(c, tr('共用電子判給 Cl', 'Pair counted for Cl'), 720, 342, 27, y, 400); t(c, tr('H 是 +1', 'H is +1'), 720, 395, 34, o, 300); });
    t(c, tr('共價鍵：H、Cl 共用一對', 'Covalent: H and Cl share'), 720, 440, 24, d, 420);
  }

  W5.register('lewis', {canvas: 'cvs-lewis', steps: [8, 9, 11, 9, 10], draw(c, {n, u}) {
    if (n === 1) { frame(c, tr('價電子：把最外層電子畫成點', 'Valence Electrons Drawn as Dots'), tr('先單獨放四邊，第 5 顆起才成對', 'Fill four sides first, then pair up')); valence(c, u); }
    if (n === 2) { frame(c, tr('八隅體：共用電子湊滿外層', 'Octet: Sharing Fills the Shell'), tr('H 只要 2 顆，其他湊 8 顆', 'H needs 2; the others need 8')); octet(c, u); }
    if (n === 3) { frame(c, tr('缺幾顆，就共用幾對', 'Share as Many Pairs as Needed'), tr('O 缺 2、N 缺 3、C 缺 4', 'O needs 2, N needs 3, C needs 4')); multi(c, u); }
    if (n === 4) { frame(c, tr('OF₂：把共用電子判給 F', 'OF₂: Assign Shared Pairs to F'), tr('氧化數是記帳：(−1) × 2 + (+2) = 0', 'Oxidation numbers: (−1) × 2 + (+2) = 0')); of2(c, u); }
    if (n === 5) { frame(c, tr('同樣是 H，氧化數可正可負', 'Same H, Opposite Oxidation Numbers'), tr('誰拉電子較強，誰就是負的', 'The stronger attractor is negative')); hydride(c, u); }
  }});
})();
