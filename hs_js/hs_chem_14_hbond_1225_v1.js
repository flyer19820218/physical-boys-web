/* Animation 4 for hs_chem_14: covalent bond vs hydrogen bond, ice network, melting (960 x 540). */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, rgba, fitText: t, line, vec, dot, box} = C01;
  const {ease, seg, hash, glow, TAU} = W5, RED = W5.COL.red;
  const go = (u, a, z) => ease(seg(u, a, z));
  const RAD = Math.PI / 180;

  const frame = (c, title, foot) => {
    t(c, title, 480, 48, 29, w, 900);
    line(c, 35, 472, 925, 472, rgba(d, 0.34), 2);
    t(c, foot, 480, 505, 25, y, 890);
  };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const dir = a => [Math.cos(a * RAD), Math.sin(a * RAD)];
  const el = (c, x, z, r) => { glow(c, x, z, r * 2, b, 0.45); dot(c, x, z, b, r); };
  /* water: O at (x,z), hydrogens at the given screen angles (deg, clockwise from right), lone pairs optional */
  function water(c, x, z, S, hs, lps = [], text = true) {
    lps.forEach(a => { const [p, q] = dir(a); c.save(); c.translate(x + p * 1.32 * S, z + q * 1.32 * S); c.rotate(a * RAD);
      c.beginPath(); c.ellipse(0, 0, S * 0.55, S * 0.42, 0, 0, TAU); c.fillStyle = rgba(b, 0.22); c.fill(); c.strokeStyle = rgba(b, 0.7); c.lineWidth = 2; c.stroke();
      el(c, 0, -S * 0.17, S * 0.11); el(c, 0, S * 0.17, S * 0.11); c.restore(); });
    const H = hs.map(a => { const [p, q] = dir(a); return [x + p * S * 2.2, z + q * S * 2.2]; });
    H.forEach(h => line(c, x, z, h[0], h[1], w, Math.max(4, S * 0.24)));
    W5.ball(c, x, z, S, RED); if (text) t(c, 'O', x, z + 1, Math.max(23, S * 0.85), '#0d201a', S * 2);
    H.forEach(h => { W5.ball(c, h[0], h[1], S * 0.64, w); if (text) t(c, 'H', h[0], h[1] + 1, Math.max(22, S * 0.6), '#0d201a', S * 2); });
  }
  const hbond = (c, x, z, X, Z, a = 1, col = g, lw = 6) => fade(c, a, () => { c.save(); c.lineCap = 'round'; c.setLineDash([5, 12]); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, z); c.lineTo(X, Z); c.stroke(); c.restore(); });

  /* 1. two water molecules, then pull them apart */
  function compare(c, u) {
    const pull = go(u, 6, 8.4), Z = 205, vib = 3 * Math.sin(u * 7) * (1 - pull), S = 38;
    const x1 = lerp(270, 190, pull), x2 = lerp(594, 720, pull) + vib;
    const hx = x1 + S * 2.2 + S * 0.7, ox = x2 - S * 1.95;   /* the H points at a lone pair */
    hbond(c, hx, Z, ox, Z, go(u, 1, 1.8) * (1 - go(u, 6.2, 7)));
    water(c, x1, Z, S, [0, 104.5], []);
    water(c, x2, Z, S, [6, 110.5], [180, 288]);
    t(c, tr('共價鍵', 'Covalent'), x1 + 44, Z - 58, 25, y, 200);
    fade(c, go(u, 1, 1.8) * (1 - go(u, 6, 6.8)), () => t(c, tr('氫鍵', 'H-bond'), (hx + ox) / 2 + 2, Z - 40, 25, g, 130));
    fade(c, go(u, 7.4, 8.2), () => t(c, tr('氫鍵斷，分子完整', 'H-bond broken, molecules whole'), 480, 330, 25, w, 600));
    const k = go(u, 2.6, 4.4);
    t(c, tr('共價鍵', 'Covalent'), 190, 388, 25, y, 140, 'right'); t(c, tr('氫鍵', 'H-bond'), 190, 432, 25, g, 140, 'right');
    if (k > 0) { box(c, 206, 372, 500 * k, 32, null, rgba(y, 0.85), 5); box(c, 206, 416, Math.max(2, 500 * 20 / 460 * k), 32, null, g, 5); }
    fade(c, k, () => { t(c, '460 kJ/mol', 222 + 500 * k, 388, 25, y, 190, 'left'); t(c, '20 kJ/mol', 244, 432, 25, g, 190, 'left'); });
  }

  /* geometry shared by steps 2 and 3: four neighbours in the tetrahedral directions, flattened to an X */
  const CX = 320, CZ = 265, S0 = 27, NB = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => {
    const h = Math.hypot(200, 112); return {p, q, ux: p * 200 / h, uz: q * 112 / h, a: Math.atan2(q * 112, p * 200) / RAD, D: h * 0.93, donor: q < 0};
  });
  function cluster(c, u, times, bondDraw) {
    NB.forEach((n, i) => {
      const k = go(u, times[i], times[i] + 1.1), D = n.D + (1 - k) * 60 + 1.5 * Math.sin(u * 5 + i);
      const x = CX + n.ux * D, z = CZ + n.uz * D;
      fade(c, k, () => {
        /* lower neighbours accept with their O; upper neighbours donate an H */
        const from = n.donor ? S0 + 4 : S0 * 2.2 + 20, to = n.donor ? D - S0 * 2.2 - 20 : D - S0 - 3;
        bondDraw(n, i, CX + n.ux * from, CZ + n.uz * from, CX + n.ux * to, CZ + n.uz * to, k);
        water(c, x, z, S0, n.donor ? [n.a + 180, n.a + 180 + n.p * -104.5] : [n.p > 0 ? -22 : 202, n.p > 0 ? 82 : 98]);
      });
    });
    water(c, CX, CZ, S0, [NB[0].a, NB[1].a], []);
  }
  function four(c, u) {
    const T = [0.8, 2, 3.8, 5];
    cluster(c, u, T, (n, i, x, z, X, Z, k) => {
      hbond(c, x, z, X, Z, k); 
      fade(c, k, () => { t(c, String(i + 1), (x + X) / 2 + n.p * 4, (z + Z) / 2 - 24, 27, y, 40); });
    });
    /* partial charges on the central molecule */
    t(c, 'δ−', CX, CZ - 44, 25, b, 50);
    t(c, 'δ+', CX - 42, CZ + 58, 24, o, 50); t(c, 'δ+', CX + 42, CZ + 58, 24, o, 50);
    fade(c, go(u, 1.2, 2), () => { t(c, tr('用自己的 2 個 H', 'Its 2 H atoms'), 775, 168, 27, o, 330); t(c, tr('→ 2 條氫鍵', '→ 2 H-bonds'), 775, 208, 27, g, 330); });
    fade(c, go(u, 4.2, 5), () => { t(c, tr('用 O 的 2 對孤對電子', 'Its 2 lone pairs on O'), 775, 282, 27, b, 330); t(c, tr('→ 2 條氫鍵', '→ 2 H-bonds'), 775, 322, 27, g, 330); });
    fade(c, go(u, 6.4, 7.2), () => t(c, tr('共 4 條，指向四面體', '4 in all, tetrahedral'), 775, 396, 27, y, 330));
  }

  /* 3. each H-bond belongs half to each partner */
  function shared(c, u) {
    const cut = go(u, 1, 2);
    cluster(c, u + 9, [0, 0, 0, 0], (n, i, x, z, X, Z) => {
      const mx = (x + X) / 2, mz = (z + Z) / 2, e = 5 * cut;
      hbond(c, x, z, X, Z, 1 - cut);
      fade(c, cut, () => {
        line(c, x, z, mx - n.ux * e, mz - n.uz * e, y, 8); line(c, mx + n.ux * e, mz + n.uz * e, X, Z, rgba(d, 0.8), 8);
        /* our halves fly over and pair up into whole bonds */
        const a = 3 + i * 0.7, f = go(u, a, a + 1.1), L = 60;
        const sx = (x + mx) / 2, sz = (z + mz) / 2, tx = 715 + (i % 2) * (L + 2), tz = 212 + Math.floor(i / 2) * 56;
        if (f > 0) { const px = lerp(sx, tx, f), pz = lerp(sz, tz, f) - 60 * Math.sin(f * Math.PI), an = lerp(Math.atan2(n.uz, n.ux) > Math.PI / 2 || Math.atan2(n.uz, n.ux) < -Math.PI / 2 ? Math.atan2(-n.uz, -n.ux) : Math.atan2(n.uz, n.ux), 0, f);
          const l = lerp(16, L / 2, f); line(c, px - l * Math.cos(an), pz - l * Math.sin(an), px + l * Math.cos(an), pz + l * Math.sin(an), y, 12); }
      });
    });
    fade(c, cut, () => t(c, tr('一條氫鍵，兩個分子各算 ½', 'Each partner counts ½'), 765, 140, 26, w, 360));
    fade(c, go(u, 6.2, 6.8), () => { t(c, '= 1', 850, 212, 27, y, 70); t(c, '= 1', 850, 268, 27, y, 70); });
    fade(c, go(u, 6.8, 7.6), () => { t(c, '4 × ½ = 2', 765, 346, 40, y, 340); t(c, tr('平均每個分子 2 條', '2 per molecule on average'), 765, 400, 26, g, 350); });
  }

  /* 4. honeycomb ice (one layer), then melting */
  const A = 62, ICE = (() => {
    const P = [], E = [];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { const X = Math.sqrt(3) * A * (q + (r & 1 ? 0.5 : 0)), Z = 1.5 * A * r; P.push({X, Z: Z - A / 2, r, q, up: 1}, {X, Z: Z + A / 2, r, q, up: 0}); }
    /* 'up' vertices have neighbours at 90, 210, 330 deg; the others at 270, 30, 150 deg */
    P.forEach((p, i) => P.forEach((s, j) => { if (p.up && !s.up && Math.abs(Math.hypot(p.X - s.X, p.Z - s.Z) - A) < 1) E.push([i, j]); }));
    /* ice rule: exactly one H on every edge. 'up' gives H to 90 and 330; its partner covers 30 (the 210 edge) */
    const gone = p => p.r === 0 && p.up && p.q < 4;
    E.forEach((e, n) => { e.cut = gone(P[e[0]]) || n === 13 || n === 24; });
    return {P, E, gone};
  })();
  function melt(c, u) {
    const m = go(u, 2.6, 6.8), hot = go(u, 0.6, 2.4), X0 = 72, Z0 = 154;
    /* container and level line */
    box(c, 34, 84, 582, 350, rgba(w, 0.5), rgba(b, 0.05 + 0.05 * m), 12, 3);
    const amp = 2 + 4 * hot + 2 * m;
    const M = ICE.P.map((p, i) => {
      const g1 = ICE.gone(p), bot = 1.5 * A * 2 + A / 2;
      /* molecules freed at the surface drop into the open cavities */
      const lx = p.X * 0.955 + 12 + (g1 ? 0.5 * Math.sqrt(3) * A : 0) + (hash(i) - 0.5) * 16;
      const lz = bot - (bot - p.Z) * 0.935 + (g1 ? A * 0.45 : 0) + (hash(i + 50) - 0.5) * 14;
      const f = u * (3.4 + hash(i + 9));
      return {x: X0 + lerp(p.X, lx, m) + amp * Math.sin(f + i), z: Z0 + lerp(p.Z, lz, m) + amp * Math.cos(f * 1.1 + i * 2),
        a: (g1 ? 140 : (hash(i + 77) - 0.5) * 44) * m + 5 * hot * Math.sin(f * 1.3 + i), p};
    });
    ICE.E.forEach((e, n) => {
      const a = M[e[0]], q = M[e[1]], br = e.cut ? go(u, 2.8 + n * 0.05, 3.3 + n * 0.05) : 0, h = Math.hypot(q.x - a.x, q.z - a.z), ux = (q.x - a.x) / h, uz = (q.z - a.z) / h;
      if (e.cut) glow(c, (a.x + q.x) / 2, (a.z + q.z) / 2, 26, o, 0.95 * Math.sin(Math.PI * seg(u, 2.4 + n * 0.05, 4 + n * 0.05)));
      hbond(c, a.x + ux * 13, a.z + uz * 13, q.x - ux * 13, q.z - uz * 13, 1 - br, g, 4);
    });
    M.forEach(({x, z, a, p}) => {
      const hs = p.up ? [90, 330] : [30];
      if (!p.up) { const [s, k] = dir(268 + a * 1); /* second H of these molecules points out of the page */
        water(c, x, z, 12.5, hs.map(v => v + a), [], false); W5.ball(c, x - s * 5, z - k * 5, 9, w); return; }
      water(c, x, z, 12.5, hs.map(v => v + a), [], false);
    });
    /* heat */
    for (let i = 0; i < 6; i++) { const f = (u * 0.9 + i * 0.37) % 1; fade(c, hot * Math.sin(f * Math.PI), () => vec(c, 95 + i * 92, 466 - f * 12, 95 + i * 92, 446 - f * 12, o, 4)); }
    const wtr = m > 0.5;
    t(c, wtr ? tr('水', 'Liquid water') : tr('冰', 'Ice'), 780, 128, 38, wtr ? b : w, 300);
    fade(c, wtr ? seg(m, 0.5, 1) : 1 - seg(m, 0, 0.5), () => t(c, wtr ? tr('空隙塌陷，靠得更近', 'Gaps fill, closer packing') : tr('六角網，中間空隙大', 'Open hexagonal network'), 780, 180, 25, w, 320));
    fade(c, go(u, 4, 4.8), () => { t(c, tr('多數氫鍵還在', 'Most H-bonds remain'), 780, 264, 26, g, 320); t(c, tr('只斷約 1/6', 'Only about 1/6 break'), 780, 312, 26, o, 320); });
    fade(c, go(u, 6.6, 7.4), () => t(c, tr('每個水分子都完整', 'Every H₂O stays whole'), 780, 384, 26, y, 320));
  }

  /* 5. energy bars and a 100-bond picture */
  function ratio(c, u) {
    const a = go(u, 0.6, 2.4), e = go(u, 2.8, 4), k = go(u, 4.4, 5.2), W = 830;
    t(c, tr('拆光 1 mol 冰的氫鍵', 'Break all H-bonds in 1 mol'), 65, 104, 25, g, 340, 'left');
    fade(c, a, () => t(c, '2 × 6×10²³ × 3×10⁻²⁰ = 36000 J', 895, 104, 25, g, 470, 'right'));
    box(c, 65, 124, W, 40, rgba(g, 0.6), null, 6, 2); if (a > 0) box(c, 65, 124, W * a, 40, null, rgba(g, 0.75), 6);
    t(c, tr('熔化 1 mol（18 g）冰', 'Melt 1 mol (18 g) of ice'), 65, 204, 25, o, 340, 'left');
    fade(c, e, () => t(c, '340 × 18 = 6120 J', 895, 204, 25, o, 470, 'right'));
    box(c, 65, 224, W, 40, rgba(d, 0.4), null, 6, 2); if (e > 0) box(c, 65, 224, W * 0.17 * e, 40, null, o, 6);
    fade(c, k, () => { [[120, 188], [221, 270]].forEach(([p, q]) => line(c, 65 + W * 0.17, p, 65 + W * 0.17, q, y, 3, true)); t(c, '6120 ÷ 36000 = 17%', 480, 306, 34, y, 500); });
    for (let i = 0; i < 100; i++) {
      const x = 83 + (i % 25) * 33.1, z = 356 + Math.floor(i / 25) * 26, id = (i * 37) % 100 < 17, br = id ? go(u, 5.4 + (i / 100) * 1.8, 5.8 + (i / 100) * 1.8) : 0;
      const s = 1.2 * Math.sin(u * 5 + i), l = 10;
      if (br > 0) { glow(c, x, z, 15, o, 0.8 * Math.sin(Math.PI * br)); line(c, x - l, z + s, x - 3, z - 5 * br + s, o, 5); line(c, x + l, z + s, x + 3, z + 5 * br + s, o, 5); }
      else line(c, x - l, z + s, x + l, z + s, rgba(g, 0.85), 5);
    }
  }

  W5.register('hbond', {canvas: 'cvs-hbond', steps: [9.5, 9, 9, 10, 9], draw(c, {n, u}) {
    if (n === 1) { frame(c, tr('分子裡面是共價鍵，分子之間是氫鍵', 'Covalent Inside, H-Bonds Between'), tr('共價鍵比氫鍵強二十多倍', 'The covalent bond is over 20 times stronger')); compare(c, u); }
    if (n === 2) { frame(c, tr('一個水分子最多伸出四條氫鍵', 'One Water Molecule, Four H-Bonds'), tr('δ+ 的 H 吸引另一個分子 δ− 的 O', 'δ+ H attracts the δ− O of another molecule')); four(c, u); }
    if (n === 3) { frame(c, tr('每條氫鍵由兩個分子共用', 'Every H-Bond Is Shared by Two'), tr('1 mol 冰有 2 mol 氫鍵', '1 mol of ice has 2 mol of H-bonds')); shared(c, u); }
    if (n === 4) { frame(c, tr('冰融化：網子鬆開，分子沒斷', 'Melting: The Net Loosens'), tr('冰的空隙大，密度比水小，所以會浮', 'Open ice is less dense than water, so it floats')); melt(c, u); }
    if (n === 5) { frame(c, tr('熔化打斷了多少氫鍵', 'What Fraction of H-Bonds Breaks?'), tr('100 條裡只斷約 17 條，約六分之一', 'About 17 in every 100, or one sixth')); ratio(c, u); }
  }});
})();
