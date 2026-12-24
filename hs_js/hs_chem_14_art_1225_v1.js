/* Shared geometry for hs_chem_14 (化學鍵、分子結構與分子間力). Needs work_5_kit. */
window.C14 = (() => {
  'use strict';
  const {COL, rgba} = W5;
  const PHI = (1 + Math.sqrt(5)) / 2;

  /* all sign choices of (a,b,c) and their three cyclic permutations, deduplicated */
  function cyc(a, b, c) {
    const out = new Map();
    for (const sa of [1, -1]) for (const sb of [1, -1]) for (const sc of [1, -1]) {
      const v = [a * sa || 0, b * sb || 0, c * sc || 0];
      for (const p of [[v[0], v[1], v[2]], [v[2], v[0], v[1]], [v[1], v[2], v[0]]])
        out.set(p.map(n => n.toFixed(4)).join(), p);
    }
    return [...out.values()];
  }

  /* truncated icosahedron: 60 vertices, 90 edges, 12 pentagons, 20 hexagons */
  const V = [...cyc(0, 1, 3 * PHI), ...cyc(1, 2 + PHI, 2 * PHI), ...cyc(PHI, 2, 2 * PHI + 1)];
  const E = [];
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++)
    if (Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - 2) < 0.01) E.push([i, j]);

  function face(dir) {
    const dots = V.map(v => v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]);
    const max = Math.max(...dots);
    const ids = dots.map((v, i) => [v, i]).filter(a => a[0] > max - 0.01).map(a => a[1]);
    /* order around the face by walking its edges */
    const ring = [ids[0]];
    while (ring.length < ids.length) {
      const last = ring[ring.length - 1];
      ring.push(ids.find(i => !ring.includes(i) && E.some(([a, b]) => (a === last && b === i) || (b === last && a === i))));
    }
    return ring;
  }
  const PENT = cyc(0, 1, PHI).map(face);
  const HEX = [...cyc(1, 1, 1), ...cyc(0, PHI, 1 / PHI)].filter((v, i, all) =>
    all.findIndex(u => u.every((n, k) => Math.abs(n - v[k]) < 1e-3)) === i).map(face);
  const F = [...PENT, ...HEX];
  const has = (f, i, j) => f.includes(i) && f.includes(j);
  /* 'ph' = pentagon|hexagon (60 edges), 'hh' = hexagon|hexagon (30 edges) */
  const EDGE_TYPE = E.map(([i, j]) => PENT.some(f => has(f, i, j)) ? 'ph' : 'hh');
  const RAD = Math.hypot(...V[0]);

  /* rotate about x (rx) then y (ry); returns screen points {x,y,z} (z>0 faces the viewer) */
  function project(cx, cy, R, rx, ry) {
    const cX = Math.cos(rx), sX = Math.sin(rx), cY = Math.cos(ry), sY = Math.sin(ry);
    return V.map(([x, y, z]) => {
      const y1 = y * cX - z * sX, z1 = y * sX + z * cX;
      const x2 = x * cY + z1 * sY, z2 = -x * sY + z1 * cY;
      const k = R / RAD;
      return {x: cx + x2 * k, y: cy - y1 * k, z: z2 / RAD};
    });
  }

  /* opt: {pent: fill pentagons, mark: 'ph'|'hh'|'all'|null, count: how many marked edges to light up,
          atoms: true, alpha: 1}. Returns the number of marked edges actually highlighted. */
  function drawC60(c, cx, cy, R, rx, ry, opt = {}) {
    const P = project(cx, cy, R, rx, ry);
    c.save();
    c.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
    if (opt.pent) PENT.forEach(f => {
      const z = f.reduce((s, i) => s + P[i].z, 0) / f.length;
      c.beginPath();
      f.forEach((i, n) => n ? c.lineTo(P[i].x, P[i].y) : c.moveTo(P[i].x, P[i].y));
      c.closePath();
      c.fillStyle = rgba(COL.coral, z > 0 ? 0.55 : 0.14);
      c.fill();
    });
    let lit = 0;
    const list = E.map((e, n) => {
      const marked = (opt.mark === 'all' || opt.mark === EDGE_TYPE[n]) && lit < (opt.count == null ? 90 : opt.count);
      if (marked) lit++;
      return {a: P[e[0]], b: P[e[1]], marked, z: (P[e[0]].z + P[e[1]].z) / 2};
    }).sort((p, q) => p.z - q.z);
    list.forEach(e => {
      const front = e.z > 0;
      c.strokeStyle = e.marked ? rgba(COL.yellow, front ? 1 : 0.45) : rgba(COL.white, front ? 0.85 : 0.22);
      c.lineWidth = e.marked ? (front ? 6 : 3) : (front ? 3 : 1.5);
      c.beginPath(); c.moveTo(e.a.x, e.a.y); c.lineTo(e.b.x, e.b.y); c.stroke();
    });
    if (opt.atoms !== false) [...P].sort((a, b) => a.z - b.z).forEach(p => {
      c.beginPath();
      c.arc(p.x, p.y, R * (p.z > 0 ? 0.034 : 0.022), 0, Math.PI * 2);
      c.fillStyle = p.z > 0 ? COL.teal : rgba(COL.teal, 0.35);
      c.fill();
    });
    c.restore();
    return lit;
  }

  return {V, E, F, PENT, HEX, EDGE_TYPE, project, drawC60};
})();
