/* atomics_3 分頁 4「石墨和鑽石，誰會導電？」的 3D 畫面；共用部分在 atomics_conduct3d_1224_v1.js */
import { THREE, V, clamp, lerp, ease, COL, rng, createBench, mats, mesh, box, lathe, gem, brilliant, clip, balls, sticks, tw, wait, set, to, mv } from './atomics_conduct3d_1224_v1.js?v=20261224-b';

const CX = -0.95, CZ = 1.05, Y = 0.485, HR = 0.95;               // 絕緣座中心、樣品高度、石墨棒半長
const HOME = { gr: [3.05, 0.25, 1.3], dia: [4.72, 0.45, 1.3] }, TEST = [CX, Y, CZ];
const IDLE = { cL: [CX - 1.75, 0.16, CZ + 0.75], cR: [CX + 1.75, 0.16, CZ + 0.75] }, GR = 0.42;
const EDGE = { gr: HR - 0.14, dia: GR - 0.05 };
const CC = '#6f7a82';

createBench({
  id: 'gd', cam: [5.4, 2.3, 0.52, 0.62],
  truth: ['說明：電子、原子都畫得比實際大非常多，電子移動的快慢也是示意；鑽石也畫得比一般戒指上的大。放大鏡裡，石墨可以移動的電子實際上每個碳原子就有 1 個，這裡只畫出一部分。拖一拖可以轉動實驗台和放大鏡裡的模型。',
    'Note: electrons and atoms are drawn enormously enlarged, the electron speed is only illustrative, and the diamond is larger than one on a ring. In real graphite there is about 1 mobile electron per carbon atom; only some are drawn here. Drag to turn the bench or the models in the magnifiers.'],
  init(b) { const S = b.st; Object.assign(S, { sw: 0, glow: 0, hold: 0, test: '', jaw: 0, lens: 0, gr: HOME.gr.slice(), dia: HOME.dia.slice(), cL: IDLE.cL.slice(), cR: IDLE.cR.slice(), tilt: 0 }); b.lenses.forEach(l => { l.want = 0; }); },

  build(b) {
    const m = mats(), R = b.root;
    /* 陶瓷絕緣座：兩個 V 形架放石墨棒，中間的小杯放鑽石 */
    const seat = new THREE.Group(); seat.position.set(CX, 0, CZ); R.add(seat); seat.add(mesh(box(2.0, 0.12, 0.95, 0.05), m.ceramic, [0, 0.06, 0]));
    const vs = new THREE.Shape(); vs.moveTo(-0.2, 0); vs.lineTo(0.2, 0); vs.lineTo(0.16, 0.32); vs.lineTo(0.0, 0.21); vs.lineTo(-0.16, 0.32); vs.closePath();
    for (const x of [-0.6, 0.6]) { const g = new THREE.ExtrudeGeometry(vs, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(x - 0.05, 0.12, 0); seat.add(mesh(g, m.ceramic)); }
    seat.add(mesh(lathe([[0.03, 0.14], [0.17, 0.27], [0.19, 0.27], [0.24, 0.12]], 36), m.ceramic));
    /* 樣品盤：木框、深綠絨布 */
    const tray = new THREE.Group(); tray.position.set(3.55, 0, 1.3); R.add(tray); tray.add(mesh(box(3.5, 0.1, 1.15, 0.04), m.wood2, [0, 0.05, 0]), mesh(box(3.3, 0.03, 0.95, 0.01), m.felt, [0, 0.108, 0]));
    for (const z of [-0.54, 0.54]) tray.add(mesh(box(3.5, 0.2, 0.08, 0.03), m.wood2, [0, 0.1, z])); for (const x of [-1.71, 1.71]) tray.add(mesh(box(0.08, 0.2, 1.15, 0.03), m.wood2, [x, 0.1, 0]));
    tray.add(mesh(lathe([[0.05, 0.13], [0.2, 0.25], [0.23, 0.25], [0.28, 0.12]], 36), m.brass, [1.17, 0, 0]));
    /* 石墨棒：深灰、帶金屬光澤，兩端磨平 */
    const gr = b.gr = new THREE.Group(), rod = mesh(lathe([[0, -HR], [0.1, -HR], [0.125, -HR + 0.03], [0.125, HR - 0.03], [0.1, HR], [0, HR]], 40), m.graphite); rod.rotation.z = Math.PI / 2; gr.add(rod); R.add(gr);
    const dia = b.dia = gem(brilliant(), { ior: 2.417, disp: 0.014 }); dia.scale.setScalar(GR); R.add(dia);
    b.cl = [clip(m.blue), clip(m.plastic)]; b.cl.forEach(c => R.add(c.g)); b.cl[1].g.rotation.y = Math.PI;
    b.wire('nl', m.blue); b.wire('rl', m.plastic);
    b.label(() => (b.w < 800 ? '石墨' : '石墨（鉛筆芯）'), () => (b.w < 800 ? 'Graphite' : 'Graphite (pencil lead)'), () => (b.st.test === 'gr' ? V(CX, 0.05, 1.95) : V(2.95, 0.05, 2.15)), {}); b.label('鑽石', 'Diamond', () => (b.st.test === 'dia' ? V(CX, 0.05, 1.95) : V(4.75, 0.05, 2.15)), {});
    b.label('絕緣墊', 'Insulating mat', V(CX, 0.05, 1.95), { show: () => !b.st.test });
    micro(b);
  },

  steps(b) {
    const S = b.st, off = () => (S.test ? [to(S, 'sw', 0, 0.45, 'open'), set(() => { S.hold = 0; }), to(S, 'jaw', 1, 0.2, 'jaw'), { ...mv(S, 'cL', IDLE.cL, 0.55, 0.15, 'clipUp') }, mv(S, 'cR', IDLE.cR, 0.45, 0.15, 'clipUp'), to(S, 'jaw', 0, 0.15, 'jaw'), mv(S, S.test, HOME[S.test], 1.0, 0.8, 'back'), set(() => { S.test = ''; })] : []);
    /* 開關斷開時電流就停：燈泡跟著暗下來 */
    const open = l => { if (l[0]) { const u = l[0].u; l[0].u = (p, q) => { u(p, q); S.glow *= p > 0.15 ? 0 : 1; }; } return l; };
    const test = k => () => { const e = EDGE[k], lit = k === 'gr' ? 1 : 0; return open(off()).concat([
      set(() => { S.test = k; }), mv(S, k, TEST, 1.2, 0.8, 'place'), to(S, 'jaw', 1, 0.2, 'jaw'),
      mv(S, 'cL', [CX - e, Y, CZ], 0.7, 0.1, 'clipL'), mv(S, 'cR', [CX + e, Y, CZ], 0.7, 0.1, 'clipR'), to(S, 'jaw', k === 'gr' ? 0.62 : 0.3, 0.25, 'jaw'),
      wait(0.25), to(S, 'sw', 1, 0.6, 'swOn'), tw(p => { S.hold = 1; S.glow = lit * p; }, 0.45, 'close'), wait(1.8, 'hold'), set(() => labSee(b.L, k))]); };
    return [null, test('gr'), test('dia'), () => [set(() => { S.lens = 1; b.lenses.forEach(l => { l.want = 1; }); }), wait(7, 'look'), set(() => { labSee(b.L, 'why'); labSee(b.L, 'end'); })]];
  },

  pose(b) {
    const S = b.st; b.gr.position.set(...S.gr); b.dia.position.set(...S.dia); b.cl[0].g.position.set(...S.cL); b.cl[1].g.position.set(...S.cR); b.cl.forEach(c => { c.set(S.jaw); c.g.updateMatrixWorld(); });
    const a = b.cl[0].tail.clone().applyMatrix4(b.cl[0].g.matrixWorld), c = b.cl[1].tail.clone().applyMatrix4(b.cl[1].g.matrixWorld);
    b.wires.nl.set(b.neg, V(b.neg.x + 0.5, -0.1, b.neg.z + 0.9), a.clone().add(V(-0.9, -0.05, 0)), a);
    b.wires.rl.set(c, c.clone().add(V(1.1, -0.05, 0)), V(b.lB.x + 0.75, -0.25, b.lB.z + 0.9), b.lB);
  },
  /* 電子的路：電池負極 → 左夾 → 石墨 → 右夾 → 燈泡（右柱→燈絲→左柱）→ 開關 → 電池正極 */
  path(b) { const S = b.st, y = Y + 0.13, w = b.wires; return [[...w.nl.pts, V(S.cL[0] - 0.3, Y + 0.16, CZ), V(S.cL[0], y, CZ), V(S.cR[0], y, CZ), V(S.cR[0] + 0.3, Y + 0.16, CZ), ...w.rl.pts, ...b.lPath, ...w.ls.pts, V(b.swB.x - 0.3, 0.36, b.swB.z), V(b.swA.x + 0.3, 0.36, b.swA.z), ...w.sb.pts]]; },
  update(b, t) { b.dia.rotation.y = 0.2 + Math.sin(t * 0.35) * 0.5; },
  target(b, i) { return i === 1 ? { p: V(3.05, 0.1, 1.3), w: 1.0, h: 0.34, d: 0.2 } : i === 2 ? { p: V(4.72, 0.1, 1.3), w: 0.45, h: 0.5, d: 0.3 } : i === 3 ? { p: V(CX, 0.1, CZ), w: 1.0, h: 0.75, d: 0.4 } : null; },
  dock(b, i) { const r = Math.min(b.h * 0.385, b.w * 0.235); return { x: b.w * (i ? 0.75 : 0.25), y: r + 8, r }; }
});

/* ═════════ 放大鏡：碳原子的排列（單位 Å，兩個模型同一個比例尺） ═════════ */
function prune(P, bond, same) {      // 只留下至少連著 2 個原子的碳
  const near = (p, q) => same(p, q) && Math.abs(p.distanceTo(q) - bond) < 0.02;
  for (;;) { const k = P.filter(p => P.filter(q => q !== p && near(p, q)).length >= 2); if (k.length === P.length) break; P = k; }
  const B = []; P.forEach((p, i) => P.forEach((q, j) => { if (j > i && near(p, q)) B.push([i, j]); })); return { P, B };
}
function micro(b) {
  /* 石墨：C–C 1.42 Å、層距 3.35 Å、上下層錯開（ABA） */
  const cc = 1.42, gap = 3.35, RR = 4.6; let pts = [];
  for (let l = 0; l < 3; l++) for (let i = -8; i <= 8; i++) for (let j = -6; j <= 6; j++) { const x = (i + j * 0.5) * Math.sqrt(3) * cc, z = j * 1.5 * cc + cc + (l === 1 ? cc : 0); [z, z + cc].forEach(q => { if (Math.hypot(x, q) < RR) pts.push(V(x, (l - 1) * gap, q)); }); }
  const G = prune(pts, cc, (p, q) => Math.abs(p.y - q.y) < 0.1), g = b.lens(17); g.dist = 42; g.from = V(CX, Y, CZ);
  const mk = (l, X) => { const a = balls(X.P.length, { rough: 0.38, metal: 0.15 }), s = sticks(X.B.length, 0.11, '#98a4aa'); X.P.forEach((p, i) => a.put(i, p, 0.36, CC, 0)); X.B.forEach(([i, j], k) => s.put(k, X.P[i], X.P[j])); l.root.add(a, s); };
  mk(g, G);
  /* 每一層裡可以移動的電子：貼著層面上下滑來滑去，不會跳到別層 */
  const r = rng(77), n = 24, E = balls(n, { rough: 0.2, emissive: '#1583b0', seg: 14 }), es = []; g.root.add(E);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 4; es.push({ l: i % 3, x: Math.cos(a) * q, z: Math.sin(a) * q, h: r() * 6.283, w: r() * 9, s: i % 2 ? 1 : -1 }); E.put(i, V(0, 0, 0), 0.2, COL.e, 0); }
  const pv = V(0, 0, 0);
  g.tick = (t, dt) => {
    es.forEach((e, i) => { e.h += (Math.sin(t * 1.7 + e.w) + Math.sin(t * 0.9 + e.w * 3)) * dt * 1.6; e.x += Math.cos(e.h) * dt * 2.6; e.z += Math.sin(e.h) * dt * 2.6; const d = Math.hypot(e.x, e.z); if (d > 4.1) { e.h = Math.atan2(-e.z, -e.x) + Math.sin(e.w + t) * 0.8; e.x *= 4.1 / d; e.z *= 4.1 / d; } E.put(i, pv.set(e.x, (e.l - 1) * gap + e.s * 0.62, e.z), 0.2); });
    g.root.rotation.set(0.33 + g.pit, 0.3 + g.yaw + Math.sin(t * 0.3) * 0.45, 0);
  };
  const dot = '<i style="background:#4dd2ff"></i>', cb = `<i style="background:${CC}"></i>`;
  g.text = () => b.T(`<b>石墨：一層一層</b><div class="lg"><span>${cb}碳原子</span><span>${dot}在層裡自由移動的電子</span></div>`, `<b>Graphite: layers</b><div class="lg"><span>${cb}carbon</span><span>${dot}electrons free to move</span></div>`);
  /* 鑽石：每個碳接 4 個碳，C–C 1.54 Å（晶格常數 3.57 Å） */
  const a0 = 3.567; pts = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]].forEach(([x, y, z]) => [0, 0.25].forEach(q => { const p = V(x + i + q - 0.125, y + j + q - 0.125, z + k + q - 0.125).multiplyScalar(a0); if (p.length() < 4.75) pts.push(p); }));
  const D = prune(pts, a0 * Math.sqrt(3) / 4, () => true), d = b.lens(17); d.dist = 42; d.from = V(CX, Y, CZ); mk(d, D);
  const F = balls(D.B.length * 2, { rough: 0.2, emissive: '#1583b0', seg: 10 }); d.root.add(F);
  D.B.forEach(([i, j], k) => { const A = D.P[i], C = D.P[j], u = C.clone().sub(A).normalize(), mid = A.clone().add(C).multiplyScalar(0.5), side = V(u.y, u.z, u.x).cross(u).normalize(); [-1, 1].forEach((s, q) => F.put(k * 2 + q, mid.clone().addScaledVector(side, s * 0.17), 0.12, COL.e, 0)); });
  d.tick = t => { d.root.rotation.set(0.22 + d.pit, 0.5 + d.yaw + Math.sin(t * 0.3 + 1) * 0.45, 0); };
  d.text = () => b.T(`<b>鑽石：立體網狀</b><div class="lg"><span>${cb}碳原子</span><span>${dot}被固定住的電子</span></div>`, `<b>Diamond: 3-D network</b><div class="lg"><span>${cb}carbon</span><span>${dot}electrons held in bonds</span></div>`);
}
