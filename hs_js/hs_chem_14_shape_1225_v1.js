/* Animation 3 for hs_chem_14: molecular shapes, diamond, graphite, C60 (960 x 540). Needs C14.drawC60. */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, rgba, fitText: t, line, dot} = C01;
  const {ease, seg, hash, glow, TAU} = W5;
  const go = (u, a, z) => ease(seg(u, a, z));
  const RAD = Math.PI / 180;

  const frame = (c, title, foot) => {
    t(c, title, 480, 48, 29, w, 900);
    line(c, 35, 472, 925, 472, rgba(d, 0.34), 2);
    t(c, foot, 480, 505, 25, y, 890);
  };
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const el = (c, x, z, r = 7) => { glow(c, x, z, r * 2.2, b, 0.45); dot(c, x, z, b, r); dot(c, x - r * 0.3, z - r * 0.3, w, r * 0.3); };
  /* y up; rotate about the vertical axis by ry, then tilt by rx. z > 0 faces the viewer */
  const rot = ([X, Y, Z], ry, rx) => {
    const x = X * Math.cos(ry) + Z * Math.sin(ry), z = -X * Math.sin(ry) + Z * Math.cos(ry);
    return [x, Y * Math.cos(rx) - z * Math.sin(rx), Y * Math.sin(rx) + z * Math.cos(rx)];
  };

  /* 1. four shapes. lp = lone-pair directions */
  const cone = (n, polar, up, start = 0) => Array.from({length: n}, (_, i) => {
    const a = start + i * TAU / n, s = Math.sin(polar * RAD), k = Math.cos(polar * RAD) * up;
    return [s * Math.cos(a), k, s * Math.sin(a)];
  });
  const half = 52.25 * RAD, lh = 57 * RAD;
  const MOL = [
    {f: 'CO₂', s: 'C', e: 'O', ang: '180°', n: ['直線', 'Linear'], at: [[-1, 0, 0], [1, 0, 0]], lp: [], dbl: 1, sway: 0},
    {f: 'CH₄', s: 'C', e: 'H', ang: '109.5°', n: ['正四面體', 'Tetrahedral'], at: [[0, 1, 0], ...cone(3, 70.53, -1, 0.3)], lp: [], sway: 1},
    /* bonds at 68.2 deg from the axis give H-N-H = 107 deg */
    {f: 'NH₃', s: 'N', e: 'H', ang: '107°', n: ['三角錐', 'Trigonal pyramid'], at: cone(3, 68.2, -1, 0.3), lp: [[0, 1, 0]], sway: 1},
    {f: 'H₂O', s: 'O', e: 'H', ang: '104.5°', n: ['彎曲', 'Bent'], at: [[-Math.sin(half), -Math.cos(half), 0], [Math.sin(half), -Math.cos(half), 0]],
      lp: [[0, Math.cos(lh), Math.sin(lh)], [0, Math.cos(lh), -Math.sin(lh)]], sway: 0.35}
  ];
  function shapes(c, u) {
    MOL.forEach((m, i) => {
      const x = 126 + i * 236, z = 232, a = go(u, 0.2 + i * 0.7, 1.3 + i * 0.7), L = 78, tilt = m.f === 'H₂O' ? 0 : 0.2;
      const ry = m.sway === 1 ? 0.25 + u * 0.55 : m.sway ? 0.35 + 0.12 * Math.sin(u * 0.9) : 0.35 * Math.sin(u * 0.9);
      fade(c, a, () => {
        const items = [{z: 0, d: () => { W5.ball(c, x, z, 27, m.s === 'C' ? g : m.s === 'N' ? b : W5.COL.red); t(c, m.s, x, z + 1, 26, '#0d201a', 50); }}];
        m.at.forEach(v => {
          const p = rot(v, ry, tilt), X = x + p[0] * L * a, Z = z - p[1] * L * a, k = 1 + 0.16 * p[2];
          items.push({z: p[2], d: () => {
            const h = Math.hypot(X - x, Z - z) || 1, nx = -(Z - z) / h * 6, nz = (X - x) / h * 6;
            (m.dbl ? [-1, 1] : [0]).forEach(s => line(c, x + p[0] * 25 * a + nx * s, z - p[1] * 25 * a + nz * s, X + nx * s, Z + nz * s, w, m.dbl ? 5 : 7));
            W5.ball(c, X, Z, (m.e === 'O' ? 26 : 20) * k, m.e === 'O' ? W5.COL.red : w); t(c, m.e, X, Z + 1, 23, '#0d201a', 40);
          }});
        });
        m.lp.forEach(v => {
          const p = rot(v, ry, tilt), X = x + p[0] * 60 * a, Z = z - p[1] * 60 * a, A = Math.atan2(Z - z, X - x);
          items.push({z: p[2] - 0.01, d: () => {
            c.save(); c.translate(X, Z); c.rotate(A); c.beginPath(); c.ellipse(0, 0, 27, 19, 0, 0, TAU);
            c.fillStyle = rgba(b, 0.24); c.fill(); c.strokeStyle = rgba(b, 0.85); c.lineWidth = 2.5; c.stroke(); c.restore();
            const s = 8; el(c, X - Math.sin(A) * s, Z + Math.cos(A) * s, 5.5); el(c, X + Math.sin(A) * s, Z - Math.cos(A) * s, 5.5);
          }});
        });
        items.sort((p, q) => p.z - q.z).forEach(q => q.d());
        t(c, m.f, x, 112, 30, w, 150);
        t(c, m.ang, x, 366, 31, y, 160);
        t(c, tr(...m.n), x, 408, 25, g, 218);
      });
    });
    fade(c, go(u, 4, 4.8), () => { el(c, 362, 446, 6); el(c, 380, 446, 6); t(c, tr('孤對電子也佔位置', 'Lone pairs take up space too'), 400, 446, 24, b, 420, 'left'); });
  }

  /* 2. diamond lattice fragment */
  const DIA = (() => {
    const P = [], F = [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0]];
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) F.forEach(f => [0, 1].forEach(s => {
      const v = [i * 4 + f[0] + s, j * 4 + f[1] + s, k * 4 + f[2] + s];
      if (Math.hypot(...v) < 4.5) P.push(v);
    }));
    /* turn one body diagonal upright so the central tetrahedron stands on its base */
    const q = v => { const s2 = Math.SQRT2, s3 = Math.sqrt(3), s6 = Math.sqrt(6);
      return [(v[0] - v[1]) / s2, (v[0] + v[1] + v[2]) / s3, (2 * v[2] - v[0] - v[1]) / s6]; };
    const E = []; P.forEach((p, i) => P.forEach((r, j) => { if (j > i && Math.abs(Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]) - Math.sqrt(3)) < 0.01) E.push([i, j]); }));
    return {P: P.map(q), E, c0: P.findIndex(p => Math.hypot(...p) < 0.01)};
  })();
  function diamond(c, u) {
    const cx = 330, cz = 264, S = 37, ry = 0.3 + u * 0.38, hi = go(u, 3, 4);
    const dist = DIA.P.map(p => Math.hypot(...p));
    const Q = DIA.P.map((p, i) => { const r = rot(p, ry, 0.22), a = go(u, dist[i] * 0.42, dist[i] * 0.42 + 0.7); return {x: cx + r[0] * S, y: cz - r[1] * S, z: r[2], a}; });
    const items = [];
    DIA.E.forEach(([i, j]) => { const A = Q[i], B = Q[j], on = i === DIA.c0 || j === DIA.c0;
      items.push({z: (A.z + B.z) / 2 - 0.1, d: () => fade(c, Math.min(A.a, B.a), () => line(c, A.x, A.y, B.x, B.y, on && hi > 0.05 ? W5.mix(w, y, hi) : rgba(w, 0.32 + 0.09 * (A.z + B.z) / 2), on ? 5 + 3 * hi : 4))}); });
    Q.forEach((A, i) => { const on = i === DIA.c0 || DIA.E.some(e => e.includes(i) && e.includes(DIA.c0));
      items.push({z: A.z, d: () => fade(c, A.a * (0.72 + 0.06 * A.z), () => { if (on && hi) glow(c, A.x, A.y, 34, y, 0.6 * hi); W5.ball(c, A.x, A.y, (12 + A.z * 0.8) + (on ? 3 * hi : 0), i === DIA.c0 && hi > 0.3 ? y : on && hi > 0.3 ? o : g); })}); });
    items.sort((a, z) => a.z - z.z).forEach(q => q.d());
    fade(c, hi, () => { t(c, tr('每個 C 接 4 個 C', 'Each C bonds to 4 C'), 750, 200, 28, y, 340); });
    fade(c, go(u, 4.5, 5.3), () => t(c, tr('往立體方向一直接下去', 'Extends in all directions'), 750, 254, 25, w, 340));
    fade(c, go(u, 6, 6.8), () => t(c, tr('沒有自由電子，不導電', 'No free electrons'), 750, 306, 25, b, 340));
  }

  /* 3. graphite: stacked honeycomb sheets seen in perspective */
  const SHEET = (() => {
    const P = [], a = 1;
    for (let r = -1; r < 2; r++) for (let q = -4; q < 4; q++) { const X = Math.sqrt(3) * (q + (r & 1 ? 0.5 : 0)), Z = 1.5 * r; P.push([X, Z - 0.5], [X, Z + 0.5]); }
    const E = []; P.forEach((p, i) => P.forEach((s, j) => { if (j > i && Math.abs(Math.hypot(p[0] - s[0], p[1] - s[1]) - a) < 0.02) E.push([i, j]); }));
    return {P, E};
  })();
  function graphite(c, u) {
    const slide = 30 * Math.sin(Math.max(0, u - 5) * 1.7) * go(u, 5, 5.6);
    const pt = (X, Z, L) => [325 + X * 34 + Z * 10 + (L - 1) * 13 + (L === 0 ? slide : L === 2 ? -slide * 0.3 : 0), 146 + L * 118 + Z * 23];
    [2, 1, 0].forEach(L => fade(c, go(u, 0.2 + (2 - L) * 0.5, 1 + (2 - L) * 0.5), () => {
      SHEET.E.forEach(([i, j]) => { const A = pt(...SHEET.P[i], L), B = pt(...SHEET.P[j], L); line(c, A[0], A[1], B[0], B[1], rgba(w, 0.7), 3); });
      SHEET.P.forEach(p => { const A = pt(p[0], p[1], L); W5.ball(c, A[0], A[1], 6.5, g); });
      /* one free electron per carbon in reality; a few are drawn, each staying inside its own sheet */
      fade(c, go(u, 2.4, 3.2), () => { for (let i = 0; i < 7; i++) {
        const k = (hash(i + L * 20) + u * (0.12 + 0.06 * hash(i + 60))) % 1, X = lerp(-6.7, 5.9, k), Z = -1.5 + 3 * ((i * 0.37 + L * 0.2) % 1) + 0.25 * Math.sin(u * 3 + i);
        const A = pt(X, Z, L); fade(c, Math.min(k, 1 - k) * 12, () => { glow(c, A[0], A[1] - 6, 22, b, 0.5); for (let m = 1; m < 6; m++) dot(c, A[0] - m * 5, A[1] - 6, rgba(b, 0.3 - m * 0.05), 5); el(c, A[0], A[1] - 6, 8); });
      }});
    }));
    /* weak forces between sheets */
    fade(c, go(u, 5, 5.8), () => [0, 1].forEach(L => [-4.33, 0.87, 4.33].forEach(X => { const A = pt(X, 2, L), B = pt(X, -2, L + 1); line(c, A[0], A[1] + 9, B[0], B[1] - 9, o, 3, true); })));
    fade(c, go(u, 1.6, 2.4), () => t(c, tr('每個 C 接 3 個 C', 'Each C bonds to 3 C'), 775, 156, 27, w, 300));
    fade(c, go(u, 2.6, 3.4), () => { t(c, tr('電子在層內跑', 'e⁻ drift within a sheet'), 775, 226, 25, b, 300); t(c, tr('所以導電', '→ conducts'), 775, 262, 25, b, 300); });
    fade(c, go(u, 5, 5.8), () => { t(c, tr('層間只有分子間力', 'Weak forces between'), 775, 336, 25, o, 300); t(c, tr('容易滑開', '→ sheets slide'), 775, 372, 25, o, 300); });
  }

  /* 4. C60: separate molecules */
  function c60(c, u) {
    const near = go(u, 3.4, 5.2), big = lerp(150, 92, near), z = lerp(262, 248, near);
    const spin = u * 0.5;
    const X = lerp(300, 170, near);
    fade(c, near, () => {
      [[480, 248, 1.3], [790, 248, 2.2]].forEach(([x, q, f]) => C14.drawC60(c, x + 3 * Math.sin(u * 2 + f), q + 3 * Math.cos(u * 2.3 + f), 92, 0.4 + f, spin * 0.9 + f, {pent: true}));
      [[266, 384], [576, 694]].forEach(([a, e]) => { [-26, 0, 26].forEach(k => line(c, a + Math.abs(k) * 0.12, 248 + k, e - Math.abs(k) * 0.12, 248 + k, rgba(o, 0.55 + 0.4 * Math.sin(u * 4)), 4, true)); });
    });
    C14.drawC60(c, X, z, big, 0.35, spin, {pent: true});
    fade(c, go(u, 0.6, 1.4) * (1 - go(u, 3.2, 3.8)), () => {
      t(c, tr('60 個 C', '60 C atoms'), 700, 180, 32, b, 340);
      t(c, tr('12 個五邊形', '12 pentagons'), 700, 244, 32, o, 340);
      t(c, tr('20 個六邊形', '20 hexagons'), 700, 308, 32, w, 340);
    });
    fade(c, near, () => {
      t(c, tr('分子內：共價鍵', 'Inside: covalent bonds'), 250, 408, 26, w, 400);
      t(c, tr('分子之間：分子間力（弱）', 'Between: weak forces'), 690, 408, 26, o, 420);
    });
  }

  /* 5. count the pentagon-hexagon edges */
  function edges(c, u) {
    const n = Math.floor(60 * seg(u, 0.8, 7.2) + 1e-6), end = go(u, 7.6, 8.4);
    C14.drawC60(c, 270, 268, 172, 0.35, 0.2 + u * 0.55, {pent: true, mark: 'ph', count: n});
    t(c, tr('五邊形與六邊形的共用邊', 'Pentagon–hexagon edges'), 710, 126, 26, w, 420);
    t(c, String(n), 710, 204, 84, y, 200);
    fade(c, end, () => {
      t(c, '12 × 5 = 60', 710, 300, 34, o, 380);
      t(c, tr('總邊數 60 × 3 ÷ 2 = 90', 'All edges: 60 × 3 ÷ 2 = 90'), 710, 360, 26, w, 420);
      t(c, tr('六六共用邊 90 − 60 = 30', 'Hexagon–hexagon: 90 − 60 = 30'), 710, 408, 26, d, 420);
    });
  }

  W5.register('shape', {canvas: 'cvs-shape', steps: [9, 9, 10, 9, 10], draw(c, {n, u}) {
    if (n === 1) { frame(c, tr('分子形狀：電子對互相推開', 'Shapes: Electron Pairs Repel'), tr('孤對電子推得更用力，鍵角變小', 'Lone pairs push harder, so angles shrink')); shapes(c, u); }
    if (n === 2) { frame(c, tr('金剛石：立體的共價網', 'Diamond: A 3-D Covalent Network'), tr('要切開就得打斷共價鍵，所以非常硬', 'Cutting it breaks covalent bonds: very hard')); diamond(c, u); }
    if (n === 3) { frame(c, tr('石墨：一層層六角網', 'Graphite: Stacked Hexagonal Sheets'), tr('層內共價鍵很強，層與層之間很弱', 'Strong within a sheet, weak between sheets')); graphite(c, u); }
    if (n === 4) { frame(c, tr('碳六十：一顆顆獨立分子', 'C₆₀: Separate Molecules'), tr('是分子固體，不是網狀固體', 'A molecular solid, not a network solid')); c60(c, u); }
    if (n === 5) { frame(c, tr('數一數：五六共用邊有幾條', 'Count the Pentagon–Hexagon Edges'), tr('五邊形互不相鄰，每條邊只數到一次', 'Pentagons never touch, so no edge repeats')); edges(c, u); }
  }});
})();
