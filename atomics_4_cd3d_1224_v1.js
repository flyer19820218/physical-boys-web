/* atomics_4 分頁 1「三類物質導電大比拼」的 3D 畫面；共用部分在 atomics_conduct3d_1224_v1.js */
import { THREE, V, clamp, lerp, ease, COL, rng, createBench, mats, mesh, box, lathe, gem, chamferBox, beaker, balls, sticks, tw, wait, set, to, mv } from './atomics_conduct3d_1224_v1.js?v=20261224-b';

const Z = 1.15, X = { cu: -4.35, salt: -2.7, sw: -0.85, sg: 1.05 }, WX = 2.85, BX = 4.45;
const TIP = { cu: 0.19, salt: 0.74, sw: 0.3, sg: 0.3 }, GLOW = { cu: 1, salt: 0, sw: 0.55, sg: 0 };
const SAFE = 1.55, LEN = 1.55, GAP = 0.23, HOME = [WX, SAFE, Z], LV = 0.88, BR = 0.6, BH = 1.25, NOZ = V(3.55, 2.2, Z);

createBench({
  id: 'cd', cam: [5.35, 2.85, 0.42, 0.78],
  truth: ['說明：電子、離子、分子都畫得比實際大非常多，移動的快慢也是示意；放大鏡裡的水分子只畫出一部分，沒有畫出碳棒表面的反應。銅片裡移動的是電子，食鹽水裡移動的是離子（電子不會在水裡游泳）。拖一拖可以轉動實驗台和放大鏡裡的模型。',
    'Note: electrons, ions and molecules are drawn enormously enlarged and their speeds are only illustrative; only some of the water molecules are drawn, and the reactions at the rod surfaces are not shown. Electrons move in the copper; ions move in the salt water (electrons do not swim through the water). Drag to turn the bench or the model in the magnifier.'],
  init(b) { Object.assign(b.st, { sw: 0, glow: 0, hold: 0, test: '', hd: HOME.slice(), wash: 0, sq: 0 }); b.lenses.forEach(l => { l.want = 0; }); },

  build(b) {
    const m = mats(), R = b.root;
    /* 銅片放在陶瓷磚上 */
    R.add(mesh(box(1.3, 0.13, 0.85, 0.04), m.ceramic, [X.cu, 0.065, Z]), mesh(box(1.05, 0.05, 0.5, 0.012), m.copper, [X.cu, 0.157, Z]));
    /* 錶玻璃上的岩鹽塊：立方解理的透明晶體，帶一點霧 */
    const wg = mesh(lathe([[0, 0.03], [0.3, 0.05], [0.55, 0.12], [0.68, 0.19], [0.69, 0.2], [0.55, 0.135], [0.3, 0.065], [0, 0.045]], 56), m.glass(0.22, 0.85), [X.salt, 0, Z], false); wg.renderOrder = 3; R.add(wg);
    const sh = mesh(new THREE.TorusGeometry(0.62, 0.02, 6, 40), m.st('#ffffff', 0, 1, { colorWrite: false, depthWrite: false }), [X.salt, 0.12, Z]); sh.rotation.x = Math.PI / 2; R.add(sh);
    const g1 = gem(chamferBox(0.86, 0.62, 0.62, 0.045), { ior: 1.544, cloud: 0.42, disp: 0.004 }); g1.position.set(X.salt, 0.43, Z); g1.rotation.y = 0.16; R.add(g1);
    const g2 = gem(chamferBox(0.34, 0.4, 0.36, 0.03), { ior: 1.544, cloud: 0.5, disp: 0.004 }); g2.position.set(X.salt + 0.42, 0.33, Z + 0.17); g2.rotation.y = 0.16; R.add(g2);
    const g3 = gem(chamferBox(0.3, 0.26, 0.3, 0.03), { ior: 1.544, cloud: 0.55, disp: 0.004 }); g3.position.set(X.salt - 0.36, 0.25, Z + 0.27); g3.rotation.y = 0.16; R.add(g3);
    /* 三個燒杯 */
    for (const x of [X.sw, X.sg]) { const k = beaker(BR, BH, LV); k.g.position.set(x, 0, Z); R.add(k.g); }
    const wb = beaker(0.52, 0.92, 0.26); wb.g.position.set(WX, 0, Z); R.add(wb.g);
    /* 洗瓶：半透明塑膠瓶、紅蓋、彎管 */
    const wz = Z - 0.25, bt = b.bottle = new THREE.Group(); bt.position.set(BX, 0, wz); R.add(bt);
    const pe = m.st('#e9f1ee', 0, 0.35, { transparent: true, opacity: 0.55, depthWrite: false }), bd = b.bottleBody = mesh(lathe([[0, 0.02], [0.4, 0.02], [0.46, 0.07], [0.46, 1.0], [0.42, 1.14], [0.25, 1.3], [0.2, 1.34], [0.2, 1.42], [0, 1.42]], 48), pe); bd.renderOrder = 3;
    const bw = mesh(lathe([[0, 0.04], [0.42, 0.04], [0.43, 0.9], [0, 0.9]], 40), m.st('#a9dcea', 0, 0.1, { transparent: true, opacity: 0.35, depthWrite: false }), null, false); bw.renderOrder = 2;
    bt.add(bd, bw, mesh(lathe([[0, 1.62], [0.1, 1.62], [0.24, 1.55], [0.25, 1.36], [0, 1.36]], 32), m.red));
    const tb = new THREE.CatmullRomCurve3([V(BX, 0.12, wz), V(BX, 1.4, wz), V(BX, 2.05, wz), V(BX - 0.12, 2.33, wz + 0.04), V(BX - 0.45, 2.38, wz + 0.14), NOZ], false, 'centripetal'); const tm = mesh(new THREE.TubeGeometry(tb, 60, 0.035, 10), m.st('#f2f7f4', 0, 0.3, { transparent: true, opacity: 0.82 })); R.add(tm);
    /* 電極架：桌上滑座＋鐵柱＋夾桿，夾住一塊絕緣板，板上兩支碳棒 */
    R.add(mesh(box(8.4, 0.05, 0.12, 0.02), m.steel, [-0.7, 0.03, Z - 0.92]));
    const cr = b.car = new THREE.Group(); cr.position.set(0, 0, Z - 0.92); R.add(cr); cr.add(mesh(box(0.62, 0.14, 0.4, 0.05), m.black, [0, 0.12, 0]), mesh(new THREE.CylinderGeometry(0.036, 0.036, 3.3, 16), m.steel, [0, 1.8, 0]));
    const hd = b.head = new THREE.Group(); R.add(hd);   // 原點＝碳棒尖端的高度
    hd.add(mesh(box(0.86, 0.13, 0.26, 0.04), m.plastic, [0, LEN - 0.32, 0])); const arm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 12), m.steel, [0, LEN - 0.32, -0.5]); arm.rotation.x = Math.PI / 2; hd.add(arm, mesh(box(0.17, 0.2, 0.17, 0.03), m.black, [0, LEN - 0.32, -0.92]));
    for (const s of [-1, 1]) { hd.add(mesh(lathe([[0, 0], [0.05, 0], [0.066, 0.02], [0.066, LEN - 0.02], [0, LEN]], 28), m.graphite, [s * GAP, 0, 0]), mesh(lathe([[0, 0.12], [0.05, 0.12], [0.08, 0.09], [0.08, -0.06], [0, -0.06]], 24), m.brass, [s * GAP, LEN, 0])); }
    b.wire('a', m.blue); b.wire('b', m.plastic);
    /* 沖洗的水流、水滴；電解的小氣泡；燒杯裡的離子 */
    const wm = m.st('#c9ecf7', 0, 0.05, { transparent: true, opacity: 0.62 }); b.jet = b.wire('jet', wm); b.jet.r = 0.024; b.jet.mesh.castShadow = false;
    b.film = [-1, 1].map(s => { const f = mesh(new THREE.CylinderGeometry(0.082, 0.082, 1, 18, 1, true), wm, null, false); R.add(f); f.userData.s = s; return f; });
    b.drop = balls(8, { rough: 0.05, seg: 12 }); b.bub = balls(24, { rough: 0.05, seg: 10 }); b.bub.material.transparent = true; b.bub.material.opacity = 0.75; b.ion = balls(10, { seg: 18 }); R.add(b.drop, b.bub, b.ion);
    b.ions = Array.from({ length: 10 }, (_, i) => ({ na: i % 2 === 0, u: (i * 0.37) % 1, y: 0.2 + (i * 0.618 % 1) * 0.5, z: -0.16 + (i * 0.77 % 1) * 0.42 }));

    const lb = (zh, en, x) => b.label(zh, en, V(x, 0.02, Z + 1.0));
    lb('銅片', 'Copper', X.cu); lb('岩鹽塊', 'Rock salt', X.salt); lb('食鹽水', 'Salt water', X.sw); lb('糖水', 'Sugar water', X.sg); lb('廢液杯', 'Waste', WX); lb('洗瓶', 'Wash bottle', BX);
    b.label('−', '−', () => V(b.st.hd[0] - 0.55, b.st.hd[1] + 1.12, Z + 0.1), { cls: 'pol neg' }); b.label('＋', '+', () => V(b.st.hd[0] + 0.55, b.st.hd[1] + 1.12, Z + 0.1), { cls: 'pol posi' });
    micro(b);
  },

  steps(b) {
    const S = b.st, go = (x, y) => [mv(S, 'hd', [0, 0, 0], 0, 0)].slice(1).concat([{ n: 'up', d: 0.45, s: q => { q.f = S.hd.slice(); }, u: (p, q) => { S.hd = [q.f[0], lerp(q.f[1], SAFE, ease(p)), Z]; } }, mv(S, 'hd', [x, SAFE, Z], 0.9, 0, 'over'), mv(S, 'hd', [x, y, Z], 0.6, 0, 'down')]);
    const off = () => (S.test ? [set(() => { b.lens1.want = 0; S.hold = 0; }), { n: 'open', d: 0.45, u: p => { S.sw = 1 - ease(p); if (p > 0.15) S.glow = 0; } }, set(() => { S.test = ''; })] : []);
    const rinse = () => go(WX, 1.12).concat([{ n: 'rinse', d: 2.4, u: p => { S.wash = p; S.sq = Math.min(1, p * 8, (1 - p) * 8); }, e: () => { S.wash = 0; S.sq = 0; } }]);
    const test = k => () => [...off(), ...(k === 'sw' || k === 'sg' ? rinse() : []), ...go(X[k], TIP[k]), set(() => { S.test = k; b.lens1.from = V(X[k], k === 'cu' ? 0.18 : k === 'salt' ? 0.5 : 0.5, Z); b.mic(k); }),
      wait(0.2), to(S, 'sw', 1, 0.6, 'swOn'), { n: 'close', d: 0.5, u: p => { S.hold = 1; S.glow = GLOW[k] * p; }, e: () => { b.lens1.want = 1; } }, wait(3.8, 'hold'), set(() => { labSee(b.L, k); if (k === 'sg') labSee(b.L, 'end'); })];
    return [null, test('cu'), test('salt'), test('sw'), test('sg')];
  },

  pose(b) {
    const [x, y] = b.st.hd; b.head.position.set(x, y, Z); b.car.position.x = x;
    const a = V(x - GAP, y + LEN + 0.08, Z), c = V(x + GAP, y + LEN + 0.08, Z), dx = Math.abs(x - b.neg.x);
    b.wires.a.set(b.neg, V(b.neg.x + 0.35, 0.1, b.neg.z + 1.0), a.clone().add(V(-0.25 - dx * 0.12, 0.75, -0.55)), a);
    b.wires.b.set(c, c.clone().add(V(0.3, 0.75, -0.5)), V(b.lB.x + 0.6, 0.35, b.lB.z + 0.9), b.lB);
  },
  /* 電子的路：電池負極 → 左碳棒 →（銅片）→ 右碳棒 → 燈泡 → 開關 → 正極。在食鹽水裡，兩支碳棒之間沒有電子流過，是離子在移動 */
  path(b) {
    const [x, y] = b.st.hd, w = b.wires, k = b.st.test, z = Z + 0.075, B = [...w.b.pts, ...b.lPath, ...w.ls.pts, V(b.swB.x - 0.3, 0.36, b.swB.z), V(b.swA.x + 0.3, 0.36, b.swA.z), ...w.sb.pts];
    const dn = [...w.a.pts, V(x - GAP, y + LEN - 0.05, z), V(x - GAP, y + 0.03, z)], up = [V(x + GAP, y + 0.03, z), V(x + GAP, y + LEN - 0.05, z)];
    return k === 'cu' ? [[...dn, ...up, ...B]] : [dn, [...up, ...B]];
  },
  update(b, t, dt) {
    const S = b.st, x = S.hd[0], p = V(0, 0, 0), on = S.wash > 0 && S.wash < 0.95;
    b.bottleBody.scale.set(1 - 0.09 * S.sq, 1, 1 - 0.03 * S.sq);
    b.jet.mesh.visible = on; b.film.forEach(f => { f.visible = on; });
    if (on) { const h = V(x + GAP * Math.sin(S.wash * 14), S.hd[1] + 0.92, Z + 0.07); b.jet.set(NOZ, NOZ.clone().add(V(-0.2, 0.02, 0)), h.clone().add(V(0.25, 0.14, 0)), h);
      b.film.forEach(f => { const y0 = S.hd[1], y1 = h.y; f.position.set(x + f.userData.s * GAP, (y0 + y1) / 2, Z); f.scale.y = y1 - y0; }); }
    for (let i = 0; i < 8; i++) { const u = (t * 1.7 + i / 4 + (i > 3 ? 0.13 : 0)) % 1; b.drop.put(i, p.set(x + (i > 3 ? 1 : -1) * GAP, lerp(S.hd[1], 0.27, u * u), Z), on ? 0.034 : 0, '#d6f2fa'); }
    /* 氣泡：負極（左）的數目是正極（右）的 2 倍，到水面就破掉 */
    const el = S.test === 'sw' && S.glow > 0.3; for (let i = 0; i < 24; i++) { const neg = i < 16, n = neg ? 16 : 8, j = neg ? i : i - 16, u = (t * (0.32 + (j % 3) * 0.05) + j / n * 3.1) % 1, a = j * 2.4; b.bub.put(i, p.set(x + (neg ? -1 : 1) * GAP + Math.cos(a) * 0.085, lerp(TIP.sw + 0.04 + (j % 4) * 0.08, LV - 0.02, u), Z + Math.sin(a) * 0.085), el ? 0.024 + 0.014 * u : 0, '#f2fbff'); }
    /* 燒杯裡的離子：鈉離子往負極、氯離子往正極（沒有接通時不畫出來） */
    b.ions.forEach((q, i) => { if (el) q.u = (q.u + dt * 0.13) % 1; const s = q.na ? 1 : -1, xx = X.sw + s * lerp(0.47, -GAP + 0.1, q.u), f = Math.min(1, q.u * 8, (1 - q.u) * 8); b.ion.put(i, p.set(xx, q.y, Z + 0.12 + q.z * 0.5 + Math.sin(t * 1.3 + i) * 0.01), el ? (q.na ? 0.05 : 0.068) * f : 0, q.na ? COL.Na : COL.Cl, s); });
  },
  target(b, i) { return i === 1 ? { p: V(X.cu, 0, Z), w: 0.66, h: 0.2, d: 0.42 } : i === 2 ? { p: V(X.salt, 0, Z), w: 0.68, h: 0.72, d: 0.4 } : i === 3 || i === 4 ? { p: V(i === 3 ? X.sw : X.sg, 0, Z), w: 0.68, h: BH, d: 0.45 } : null; },
  dock(b) { const r = Math.min(b.h * 0.335, b.w * 0.185); return { x: b.w - Math.max(r, 150) - 14, y: r + 8, r }; }
});

/* ═════════ 放大鏡：四種樣品的粒子（單位 Å） ═════════ */
/* 蔗糖 C12H22O11 的立體結構：由標準的立體化學式算出的分子力學最佳化座標（RDKit／MMFF） */
const SUC = [['O',1.26,1.25,-1.81],['C',2.47,1.78,-1.27],['C',2.95,0.93,-0.10],['O',1.87,0.79,0.86],['C',1.56,-0.62,0.97],['C',1.12,-0.94,2.42],['O',0.08,-0.05,2.86],['O',0.63,-1.04,-0.03],['C',-0.73,-0.58,0.10],['O',-0.78,0.85,0.06],['C',-2.12,1.38,0.14],['C',-2.72,1.20,1.55],['O',-4.03,1.75,1.64],['C',-3.00,0.86,-1.01],['O',-2.57,1.45,-2.24],['C',-2.94,-0.68,-1.12],['O',-3.66,-1.28,-0.05],['C',-1.48,-1.15,-1.13],['O',-0.86,-0.72,-2.35],['C',2.89,-1.32,0.64],['O',2.75,-2.69,0.28],['C',3.37,-0.48,-0.53],['O',4.78,-0.59,-0.70],['H',0.59,1.37,-1.09],['H',3.22,1.83,-2.07],['H',2.26,2.80,-0.94],['H',3.78,1.44,0.41],['H',0.75,-1.96,2.50],['H',1.96,-0.80,3.12],['H',0.35,0.84,2.55],['H',-1.16,-0.99,1.01],['H',-2.00,2.46,-0.02],['H',-2.76,0.16,1.87],['H',-2.09,1.73,2.27],['H',-4.66,1.04,1.39],['H',-4.04,1.18,-0.86],['H',-1.76,0.98,-2.54],['H',-3.42,-0.97,-2.07],['H',-3.95,-2.16,-0.36],['H',-1.43,-2.25,-1.11],['H',0.07,-0.48,-2.15],['H',3.61,-1.26,1.46],['H',1.97,-2.74,-0.32],['H',2.90,-0.79,-1.47],['H',4.97,-1.55,-0.79]];
const SB = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[4,7],[7,8],[8,9],[9,10],[10,11],[11,12],[10,13],[13,14],[13,15],[15,16],[15,17],[17,18],[4,19],[19,20],[19,21],[21,22],[21,2],[17,8],[0,23],[1,24],[1,25],[2,26],[5,27],[5,28],[6,29],[8,30],[10,31],[11,32],[11,33],[12,34],[13,35],[14,36],[15,37],[16,38],[17,39],[18,40],[19,41],[20,42],[21,43],[22,44]];

function micro(b) {
  const l = b.lens1 = b.lens(17), G = {}, pv = V(0, 0, 0), r = rng(9), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AY = V(0, 1, 0); l.from = V(0, 0.4, Z); let cur = 'cu';
  for (const k of ['cu', 'salt', 'sol']) { G[k] = new THREE.Group(); l.root.add(G[k]); }
  /* 銅：面心立方的三層原子，電子在原子之間移動（原子畫得比實際小一些，才看得到電子） */
  const d = 2.56, cu = []; for (let k = -1; k <= 1; k++) for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = (i + j * 0.5) * d + (k + 1) * d / 2, y = (j * Math.sqrt(3) / 2 + (k + 1) * Math.sqrt(3) / 6) * d - 1.4, z = k * d * Math.sqrt(2 / 3); if (Math.hypot(x, y) < 8.4) cu.push(V(x, y, z)); }
  const A = balls(cu.length, { rough: 0.3, metal: 0.25, seg: 26 }), E = balls(30, { rough: 0.2, emissive: '#1583b0', seg: 14 }); G.cu.add(A, E);
  const es = Array.from({ length: 30 }, () => ({ x: (r() - 0.5) * 15, y: (r() - 0.5) * 13, z: 0.6 + r() * 2.9, w: r() * 9 }));
  /* 岩鹽：鈉離子、氯離子交錯排列，邊長 5.64 Å 的一半＝2.82 Å；只在原地微微振動 */
  const a = 2.82, na = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -1; k <= 1; k++) if (Math.hypot(i, j) < 3.3) na.push({ p: V(i * a, j * a, k * a), s: (i + j + k) % 2 ? 1 : -1, w: r() * 9 });
  const N = balls(na.length, { seg: 26 }); G.salt.add(N);
  /* 水溶液：水分子＋離子（或蔗糖分子）。彼此不重疊；水分子靠近鈉離子時氧朝內，靠近氯離子時氫朝內 */
  const NW = 58, NI = 8, W = Array.from({ length: NW }, () => ({ p: V((r() - 0.5) * 17, (r() - 0.5) * 15, (r() - 0.5) * 6), v: V(0, 0, 0), q: new THREE.Quaternion().setFromAxisAngle(V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), r() * 6), w: r() * 99 }));
  const I = Array.from({ length: NI }, (_, i) => ({ p: V(-7 + i * 2, ((i * 3) % 4 - 1.5) * 2.9, (i % 3 - 1) * 1.4 + 0.6), v: V(0, 0, 0), s: i % 2 ? 1 : -1, w: r() * 99 }));
  const O = balls(NW, { seg: 18 }), H = balls(NW * 2, { seg: 14 }), J = balls(NI, { seg: 26 }); G.sol.add(O, H, J);
  const mol = new THREE.Group(), sugar = [0, 1].map(i => { const g = new THREE.Group(), at = balls(SUC.length, { seg: 18 }), st = sticks(SB.length, 0.12, '#c9d4d0'); SUC.forEach((q, n) => at.put(n, V(q[1], q[2], q[3]), q[0] === 'H' ? 0.27 : q[0] === 'O' ? 0.42 : 0.44, COL[q[0]], 0)); SB.forEach(([x, y], n) => st.put(n, V(...SUC[x].slice(1)), V(...SUC[y].slice(1)))); g.add(at, st); mol.add(g); return { g, c: V(i ? 3.5 : -3.6, i ? 2.6 : -2.7, 0.4), w: i * 3 }; }); G.sol.add(mol);
  const nv = V(0, 0, 0);
  function sol(t, dt, salt) {
    J.visible = salt; mol.visible = !salt; const drive = b.st.glow > 0.2 ? 1 : 0;
    if (!salt) sugar.forEach(s => { s.g.position.set(s.c.x + Math.sin(t * 0.5 + s.w) * 0.35, s.c.y + Math.sin(t * 0.43 + s.w * 2) * 0.3, s.c.z); s.g.rotation.set(0.5 + Math.sin(t * 0.25 + s.w) * 0.4, t * 0.16 + s.w, 0.3 * Math.sin(t * 0.2 + s.w)); });
    if (salt) I.forEach((o, i) => { o.p.x += dt * (-o.s * drive * 0.95 + Math.sin(t * 1.9 + o.w) * 0.5); o.p.y += dt * Math.sin(t * 1.3 + o.w * 2) * 0.55; if (o.p.x < -9.5) o.p.x += 19; if (o.p.x > 9.5) o.p.x -= 19; for (let j = 0; j < i; j++) { nv.copy(o.p).sub(I[j].p); const L = nv.length(); if (L < 3.4) { nv.multiplyScalar((3.4 - L) / (L || 1) * 0.12); nv.x *= 0.3; o.p.add(nv); I[j].p.sub(nv); } } o.p.y = clamp(o.p.y, -6, 6); o.p.z = clamp(o.p.z, -1.4, 2.2); });
    W.forEach((o, i) => {
      o.p.x += Math.sin(t * 1.4 + o.w) * dt * 0.7; o.p.y += Math.cos(t * 1.1 + o.w * 1.7) * dt * 0.7; o.p.z += Math.sin(t * 0.9 + o.w * 2.3) * dt * 0.5;
      const push = (c, m) => { nv.copy(o.p).sub(c); const L = nv.length(); if (L < m) o.p.addScaledVector(nv, (m - L) / (L || 1) * 0.25); return L; };
      for (let j = 0; j < i; j++) push(W[j].p, 2.7);
      let best = 9, bi = null; if (salt) I.forEach(q => { const L = push(q.p, q.s > 0 ? 2.4 : 3.1); if (L < best) { best = L; bi = q; } }); else sugar.forEach(s => { for (let n = 0; n < SUC.length; n += 2) push(pv.set(SUC[n][1], SUC[n][2], SUC[n][3]).applyQuaternion(s.g.quaternion).add(s.g.position), 2.4); });
      if (o.p.x < -9) o.p.x += 18; if (o.p.x > 9) o.p.x -= 18; o.p.y = clamp(o.p.y, -7.6, 7.6); o.p.z = clamp(o.p.z, -3.4, 3);
      if (bi && best < 3.9) { nv.copy(o.p).sub(bi.p).normalize(); if (bi.s < 0) { nv.negate(); } qa.setFromUnitVectors(AY, nv); o.q.slerp(qa, Math.min(1, dt * 4)); } else o.q.premultiply(qb.setFromAxisAngle(nv.set(Math.sin(o.w), Math.cos(o.w), 0.4).normalize(), dt * 0.7));
      /* 本地座標：氧在原點，兩個氫朝 +y（鍵長 0.96 Å、夾角 104.5°） */
      O.put(i, o.p, 0.62, COL.O, 0); [-1, 1].forEach((s, k) => H.put(i * 2 + k, pv.set(s * 0.759, 0.588, 0).applyQuaternion(o.q).add(o.p), 0.4, COL.H, 0));
    });
    if (salt) I.forEach((o, i) => J.put(i, o.p, o.s > 0 ? 1.02 : 1.6, o.s > 0 ? COL.Na : COL.Cl, o.s));
  }
  b.mic = k => { cur = k; G.cu.visible = k === 'cu'; G.salt.visible = k === 'salt'; G.sol.visible = k === 'sw' || k === 'sg'; l.yaw = l.pit = 0; if (k === 'sw' || k === 'sg') for (let i = 0; i < 60; i++) sol(i * 0.03, 0.03, k === 'sw'); };
  b.mic('cu');
  l.tick = (t, dt) => {
    l.dist = cur === 'salt' ? 52 : 47; const sw = cur === 'salt' ? 0.38 : cur === 'cu' ? 0.2 : 0.12;
    l.root.rotation.set((cur === 'salt' ? 0.28 : 0.12) + l.pit, l.yaw + Math.sin(t * 0.4) * sw, 0);
    if (cur === 'cu') { cu.forEach((p, i) => A.put(i, pv.set(p.x + Math.sin(t * 7 + i) * 0.04, p.y + Math.cos(t * 6 + i * 2) * 0.04, p.z), 0.98, COL.Cu, 0)); const v = b.st.glow > 0.2 ? 2.3 : 0; es.forEach((e, i) => { e.x += dt * (v + Math.sin(t * 2.3 + e.w) * 2); e.y += dt * Math.sin(t * 1.9 + e.w * 2.1) * 2; if (e.x > 8) e.x -= 16; if (e.x < -8) e.x += 16; e.y = clamp(e.y, -7, 7); E.put(i, pv.set(e.x, e.y, e.z), 0.27, COL.e, 0); }); }
    else if (cur === 'salt') na.forEach((o, i) => N.put(i, pv.set(o.p.x + Math.sin(t * 8 + o.w) * 0.09, o.p.y + Math.cos(t * 7 + o.w * 2) * 0.09, o.p.z), (o.s > 0 ? 1.02 : 1.81) * 0.82, o.s > 0 ? COL.Na : COL.Cl, o.s));
    else sol(t, dt, cur === 'sw');
  };
  const dot = (c, s = '') => `<i style="background:${c}">${s}</i>`, nI = `<span>${dot(COL.Na, '+')}<em>Na<sup>+</sup></em></span><span>${dot(COL.Cl, '−')}<em>Cl<sup>−</sup></em></span>`;
  l.text = () => ({
    cu: b.T(`<b>銅：電子可以移動</b><div class="lg"><span>${dot(COL.Cu)}銅原子</span><span>${dot(COL.e)}電子</span></div>`, `<b>Copper: electrons move</b><div class="lg"><span>${dot(COL.Cu)}copper</span><span>${dot(COL.e)}electron</span></div>`),
    salt: b.T(`<b>岩鹽：離子被固定住</b><div class="lg">${nI}</div>`, `<b>Rock salt: ions fixed</b><div class="lg">${nI}</div>`),
    sw: b.T(`<b>食鹽水：離子可以移動</b><div class="lg">${nI}<span>${dot(COL.O)}水分子</span></div>`, `<b>Salt water: ions move</b><div class="lg">${nI}<span>${dot(COL.O)}water</span></div>`),
    sg: b.T(`<b>糖水：分子不帶電</b><div class="lg"><span>${dot(COL.C)}糖分子</span><span>${dot(COL.O)}水分子</span></div>`, `<b>Sugar water: no charge</b><div class="lg"><span>${dot(COL.C)}sugar</span><span>${dot(COL.O)}water</span></div>`)
  })[cur];
  /* 鏡片左右兩邊標出靠近哪一支碳棒 */
  [['−', -1, 'neg'], ['＋', 1, 'posi']].forEach(([s, k, c]) => { const e = document.createElement('div'); e.className = 'c3-lb pol ' + c; e.textContent = s; b.view.appendChild(e); (b.pole = b.pole || []).push([e, k]); });
  const base = l.tick; l.tick = (t, dt) => { base(t, dt); b.pole.forEach(([e, k]) => { e.style.transform = `translate(${l.px.x + k * l.px.r * 0.8 - 17}px,${l.px.y - 17}px)`; e.style.opacity = l.cap.style.opacity; }); };
  b.pole.forEach(([e]) => { e.style.opacity = 0; });
}
