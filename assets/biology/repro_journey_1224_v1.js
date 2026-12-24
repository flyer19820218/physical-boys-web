/* Human reproduction tab 5 · ovary → oviduct (fertilization, division) → uterus → implantation. Redrawn 2026-12-24.
 * Same five stages and three enlargements as before. Organs are drawn in one 1400 × 997 plan, painted once per enlargement.
 * Cells are drawn far larger than life so they can be followed; nothing here is a timetable or medical advice.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, TAU, clamp, mix, mod, smooth, part, fade } = K;
const A = [270, 60, 660, 470], VIEW = [[0, 0, 1400, 997], [830, 10, 590, 420], [520, 60, 460, 328]];
const EGG = K.curve([[1216, 330], [1258, 362], [1304, 336], [1348, 268], [1352, 190], [1296, 106], [1180, 90], [1040, 134], [910, 178], [842, 214], [770, 200]], 4);
const MEET = .37, DOOR = .84; // fractions of EGG: middle of the wide part of the oviduct, and its opening into the uterus
const SPERM = K.curve([[700, 960], [700, 740], [700, 570], [716, 430], [792, 268], [910, 178], [1040, 134], [1180, 90], [1262, 92], [1306, 114]], 4), SITE = [770, 146];
const sym = pts => pts.concat(pts.filter(p => p[0] !== 700).reverse().map(([x, y]) => [1400 - x, y]));
const BODY = sym([[700, 46], [800, 53], [890, 84], [950, 140], [946, 215], [905, 320], [862, 430], [830, 530], [816, 610], [822, 690], [826, 790], [818, 890], [812, 1010], [700, 1012]]), LINE = sym([[700, 104], [800, 108], [884, 136], [918, 174], [882, 246], [838, 340], [788, 450], [746, 545], [718, 590]]), CAV = sym([[700, 178], [800, 174], [905, 176], [852, 236], [802, 312], [756, 420], [722, 520], [708, 572]]);
const TUBE = K.curve([[880, 186], [960, 164], [1040, 134], [1180, 90], [1296, 104], [1350, 180], [1350, 262], [1306, 332]], 4), TW = u => u < .32 ? 50 : mix(50, 116, smooth((u - .32) / .3)) + 34 * smooth((u - .86) / .14), LW = u => TW(u) * mix(.3, .56, smooth((u - .25) / .3));
const edge = s => TUBE.map((q, i) => { const n = K.normal(TUBE, i), u = i / (TUBE.length - 1), h = LW(u) * .5 * (1 + (u > .3 ? .2 : .05) * Math.sin(i * .5 + s)); return [q[0] + n[0] * h * s, q[1] + n[1] * h * s]; }), EA = edge(1), EB = edge(-1);
const FLESH = ['#8f3f4c', '#d98585', '#ffd2c6'];
function follicle(c, x, y, r) { const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, '#ffe9ef'); g.addColorStop(.6, '#e6a3b6'); g.addColorStop(1, '#a25374'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#7c3658'; c.lineWidth = 1.6; c.stroke(); for (let i = 0, n = Math.max(7, Math.round(r * .9)); i < n; i++) { const a = i / n * TAU; c.fillStyle = '#c0648a'; c.beginPath(); c.arc(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, Math.max(1, r * .09), 0, TAU); c.fill(); } K.polar(c, x + r * .32, y + r * .2, r * .34); }
function side(c, seed) { // oviduct and ovary of one side
  const r = K.rng(seed); K.tube(c, K.curve([[1070, 384], [1000, 330], [925, 262]], 4), () => 26, FLESH);
  // broad fold of tissue that carries the tube
  const o = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; o.push([1148 + Math.cos(a) * 96 * (1 + (r() - .5) * .05), 372 + Math.sin(a) * 64 * (1 + (r() - .5) * .06)]); }
  c.save(); c.shadowColor = 'rgba(20,6,16,.6)'; c.shadowBlur = 16; c.shadowOffsetY = 8; c.fillStyle = '#b77'; c.fill(K.closed(o)); c.restore();
  K.cell(c, o, { light: '#fff0e8', mid: '#e8bcb4', dark: '#a56a72', edge: '#6e3946', rim: '#ffe9e0', wall: 3, gloss: .22, inside: q => { for (let i = 0; i < 90; i++) { const x = 1050 + r() * 200, y = 306 + r() * 130; q.strokeStyle = i % 2 ? 'rgba(255,250,240,.3)' : 'rgba(140,70,84,.22)'; q.lineWidth = 2; q.beginPath(); q.arc(x, y, 8 + r() * 14, r() * 6, r() * 6 + 1.4); q.stroke(); } [[1080, 356, 13], [1108, 402, 18], [1152, 344, 15], [1144, 390, 9], [1184, 402, 21], [1112, 340, 9], [1066, 384, 8], [1206, 348, 26]].forEach(f => follicle(q, ...f)); } });
  // fringed end, back fingers first
  const m = TUBE.length - 1, end = TUBE[m], n0 = K.normal(TUBE, m), dir = [n0[1], -n0[0]]; for (let row = 0; row < 3; row++) for (let i = 0; i < 17; i++) { const k = (i + (row % 2) * .5) / 16.5 * 2 - 1, b = [end[0] + n0[0] * k * 70 - dir[0] * (16 + row * 5), end[1] + n0[1] * k * 70 - dir[1] * (16 + row * 5)], L = 44 + r() * 24 - row * 7, f = []; for (let j = 0; j <= 14; j++) { const u = j / 14, w = Math.sin(u * 7 + i * 1.9 + row) * 4 * u; f.push([b[0] + dir[0] * L * u + n0[0] * (k * 34 * u * u + w), b[1] + dir[1] * L * u + n0[1] * (k * 34 * u * u + w)]); } K.tube(c, f, u => mix(13, 3.5, u * u), row ? FLESH : ['#5e2436', '#a8565f', '#d98f8c']); }
  c.save(); c.shadowColor = 'rgba(20,6,16,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 7; c.fillStyle = FLESH[0]; c.fill(K.ribbon(TUBE, TW)); c.restore(); K.tube(c, TUBE, TW, FLESH, -.12);
  for (let i = 0; i < 60; i++) { const q = 6 + Math.floor(r() * (TUBE.length - 30)), k = (r() < .5 ? -1 : 1) * (.74 + r() * .2), f = []; for (let j = 0; j < 14; j++) { const n = K.normal(TUBE, q + j), h = TW((q + j) / TUBE.length) * .5 * k; f.push([TUBE[q + j][0] + n[0] * h, TUBE[q + j][1] + n[1] * h]); } K.stroke(c, f, i % 2 ? 'rgba(255,226,214,.4)' : 'rgba(110,36,52,.3)', 2); }
  c.save(); const lum = K.poly(EA.concat([...EB].reverse())); c.fillStyle = '#4a1a34'; c.fill(lum); c.restore(); K.lining(c, EA, 13, 1, { size: 9, seed }); K.lining(c, EB, 13, -1, { size: 9, seed: seed + 1 });
  // folds seen on the far wall of the wide part
  c.save(); c.clip(lum); for (let i = 0; i < 9; i++) { const k = -.8 + i * .2, f = TUBE.map((q, j) => { const n = K.normal(TUBE, j), h = LW(j / TUBE.length) * .5 * k * (1 + .1 * Math.sin(j * .3 + i)); return [q[0] + n[0] * h, q[1] + n[1] * h]; }); K.stroke(c, f, i % 2 ? 'rgba(226,128,140,.32)' : 'rgba(30,8,28,.35)', 4); } c.restore();
}
function organs(c) {
  side(c, 11); c.save(); c.translate(1400, 0); c.scale(-1, 1); side(c, 23); c.restore(); const r = K.rng(77), B = K.closed(BODY);
  c.save(); c.beginPath(); c.rect(400, 0, 600, 972); c.clip();
  c.save(); c.shadowColor = 'rgba(20,6,16,.6)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = '#a44e58'; c.fill(B); c.restore();
  const g = c.createRadialGradient(640, 200, 40, 700, 380, 700); g.addColorStop(0, '#f7b9ab'); g.addColorStop(.35, '#dd8c86'); g.addColorStop(1, '#8b3c4a'); c.fillStyle = g; c.fill(B); c.save(); c.clip(B);
  // layered muscle bundles follow the outline
  for (let i = 0; i < 420; i++) { const s = r() < .5 ? -1 : 1, y = 60 + r() * 900, base = 126 + 150 * Math.exp(-Math.pow((y - 150) / 270, 2)), x = 700 + s * base * (.45 + r() * .62), l = 26 + r() * 46, lean = s * (y > 200 && y < 560 ? -.33 : 0) * l + (y < 120 ? s * l : 0); c.strokeStyle = ['rgba(255,226,212,.34)', 'rgba(112,34,50,.28)', 'rgba(255,190,176,.3)'][i % 3]; c.lineWidth = 2 + r() * 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * .5 + 4 * s, y + l * .5, x + lean, y + (y < 120 ? l * .3 : l)); c.stroke(); }
  for (const k of [30, 18, 8]) { c.strokeStyle = 'rgba(92,24,42,.13)'; c.lineWidth = k * 2; c.stroke(B); } c.restore(); c.strokeStyle = '#672a3a'; c.lineWidth = 5; c.stroke(B); c.strokeStyle = '#ffd9cc'; c.lineWidth = 2; c.stroke(B);
  // vagina, then the neck of the uterus standing into it
  const vg = K.closed(sym([[700, 664], [764, 668], [772, 730], [766, 830], [762, 930], [766, 1030], [700, 1040]])); c.fillStyle = K.wash(c, [[0, '#7c2a40'], [.5, '#c05f6c'], [1, '#7c2a40']], 630, 0, 770, 0); c.fill(vg); c.save(); c.clip(vg); for (let y = 690; y < 980; y += 15) { K.stroke(c, K.curve([[622, y + r() * 6], [668, y + 9 + r() * 5], [732, y + 9 + r() * 5], [778, y + r() * 6]], 6), 'rgba(80,16,38,.45)', 5); K.stroke(c, K.curve([[622, y + 5], [668, y + 14], [732, y + 14], [778, y + 5]], 6), 'rgba(255,190,184,.4)', 3); } c.restore(); c.strokeStyle = '#ffc9bf'; c.lineWidth = 3; c.stroke(vg);
  const cx = K.closed(sym([[700, 560], [752, 600], [758, 680], [748, 732], [700, 750]])); c.fillStyle = K.wash(c, [[0, '#b45a66'], [.35, '#f3b3a6'], [1, '#9b4555']], 640, 0, 760, 0); c.fill(cx); c.strokeStyle = 'rgba(110,40,56,.7)'; c.lineWidth = 2; c.stroke(cx);
  // lining with glands and winding vessels
  const L = K.closed(LINE), V = K.closed(CAV); const lg = c.createRadialGradient(700, 200, 30, 700, 260, 330); lg.addColorStop(0, '#f08a8c'); lg.addColorStop(.6, '#c94a5c'); lg.addColorStop(1, '#93293f'); c.fillStyle = lg; c.fill(L); c.save(); c.clip(L); const ed = K.curve(CAV.concat([CAV[0]]), 5);
  for (let i = 4; i < ed.length; i += 5) { const q = ed[i], n = K.normal(ed, i), f = [], v = [], d = 34 + r() * 12; for (let j = 0; j <= 10; j++) { const h = j / 10 * d, w = Math.sin(j * 1.1 + i) * 2.6; f.push([q[0] - n[0] * h - n[1] * w, q[1] - n[1] * h + n[0] * w]); const hv = 64 - j * 5.4, wv = Math.sin(j * 1.9 + i) * 4; v.push([q[0] - n[0] * hv - n[1] * (wv + 12), q[1] - n[1] * hv + n[0] * (wv + 12)]); } K.stroke(c, f, '#ffd3c9', 6.5); K.stroke(c, f, '#8d3350', 3); if (i % 2) { const vc = K.curve(v, 2); K.stroke(c, vc, '#6e0f22', 4.4); K.stroke(c, vc, '#ff5a5f', 2.4); } }
  c.restore(); c.strokeStyle = 'rgba(255,206,196,.8)'; c.lineWidth = 2.4; c.stroke(L); const vv = c.createRadialGradient(700, 230, 10, 700, 280, 260); vv.addColorStop(0, '#6e2f4e'); vv.addColorStop(1, '#3a1230'); c.fillStyle = vv; c.fill(V); K.stroke(c, [[700, 560], [698, 640], [700, 750]], '#ffc3b8', 26); K.stroke(c, [[700, 556], [698, 640], [700, 754]], '#4a1a34', 15); K.lining(c, ed, 13, -1, { size: 10, seed: 3 });
  // openings of the two oviducts
  for (const s of [1, -1]) { const q = TUBE.slice(0, 27).map(p => [700 + s * (p[0] - 700), p[1]]); K.stroke(c, q, '#7a2f45', 27); K.stroke(c, q, '#e79a94', 23); K.stroke(c, q, '#4a1a34', 15); }
  c.restore();
}
function figure(c) { K.layer(c, 'womanbody', [20, 60, 220, 510], q => {
  const X = 130, S = pts => pts.concat([...pts].reverse().map(([x, y]) => [2 * X - x, y])), cols = ['#b4dcd9', '#76a9ae', '#2c5661'], fill = (p, r0) => { const g = q.createLinearGradient(X - r0, 0, X + r0, 0); g.addColorStop(0, cols[2]); g.addColorStop(.3, cols[1]); g.addColorStop(.42, cols[0]); g.addColorStop(.7, cols[1]); g.addColorStop(1, cols[2]); q.fillStyle = g; q.fill(p); q.strokeStyle = 'rgba(214,250,242,.55)'; q.lineWidth = 1.5; q.stroke(p); };
  for (const s of [-1, 1]) K.tube(q, K.curve([[X + s * 52, 186], [X + s * 68, 236], [X + s * 76, 310], [X + s * 86, 400]], 3), u => mix(30, 17, u), [cols[2], cols[1], cols[0]], -.1);
  q.globalCompositeOperation = 'destination-out'; q.fillStyle = K.wash(q, [[0, 'rgba(0,30,30,0)'], [1, 'rgba(0,30,30,1)']], 0, 318, 0, 392); q.fillRect(20, 318, 220, 260); q.globalCompositeOperation = 'source-over';
  fill(K.closed(S([[X + 13, 128], [X + 15, 152], [X + 44, 166], [X + 62, 182], [X + 58, 214], [X + 46, 252], [X + 39, 296], [X + 46, 338], [X + 59, 386], [X + 60, 440], [X + 54, 520], [X + 48, 590]])), 62);
  const h = q.createRadialGradient(X - 10, 92, 3, X, 104, 42); h.addColorStop(0, cols[0]); h.addColorStop(.6, cols[1]); h.addColorStop(1, cols[2]); q.fillStyle = h; q.beginPath(); q.ellipse(X, 104, 25, 33, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(214,250,242,.55)'; q.stroke();
  q.globalCompositeOperation = 'destination-out'; q.fillStyle = K.wash(q, [[0, 'rgba(0,30,30,0)'], [1, 'rgba(0,30,30,1)']], 0, 470, 0, 560); q.fillRect(20, 470, 220, 110); q.globalCompositeOperation = 'source-over';
  K.glow(q, X, 384, 62, '#ff7d86', .5); q.save(); q.translate(X - 49, 358); q.scale(.07, .07); organs(q); q.restore();
}, 2); }
// The followed cell at any size: used on the map and in the round enlargement.
function cellAt(c, k, u, x, y, r, t) {
  const PA = -1.1, near = r > 40, q = r * .8, tiny = near ? { s: q / 128, chroms: [[46, -q * .13, q * .1, 0], [28, q * .2, q * .3, 0]] } : { a: 0 };
  if (k === 0) { K.oocyte(c, x, y, q, t, { corona: 1 }); K.releasedEgg(c, x, y, q, t, { ang: PA, ...tiny }); }
  else if (k === 1) { K.oocyte(c, x, y, q, t, { corona: .8 }); K.releasedEgg(c, x, y, q, t, { ang: PA, done: part(u, .76, 1), ...tiny }); if (u > .74) K.glow(c, x, y, r * 2, C.yellow, .5 * Math.sin((u - .74) / .26 * Math.PI)); } // second polar body only after the sperm is in
  else if (k === 2) { K.cleave(c, x, y, r * .82, clamp(u < .3 ? part(u, .06, .24) : u < .62 ? 1 + part(u, .34, .54) : 2 + part(u, .66, .86), 0, 3), t); K.eggPolars(c, x, y, r * .82, PA, 1); }
  else if (k === 3) { const h = part(u, .35, .62); if (h < 1) fade(c, 1 - h, () => K.cleave(c, x, y, r * .82, 3 + part(u, 0, .2), t)); if (h) fade(c, h, () => K.blastocyst(c, x, y, r * .84, t, { rot: Math.PI / 2, coat: 1 })); }
}
function implant(c, x, y, r, u, t) { // cluster side first, then the lining closes behind it
  const fingers = part(u, .45, 1); K.glow(c, x, y - r * .3, r * 2.4, C.yellow, .22 + .1 * Math.sin(t * 2)); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .36, L = r * (1 + (.3 + .13 * (i % 3)) * fingers); K.stroke(c, [[x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], [x + Math.cos(a) * L, y + Math.sin(a) * L]], '#7a2f56', r * .3); K.stroke(c, [[x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], [x + Math.cos(a) * L, y + Math.sin(a) * L]], '#f3a6bd', r * .2); }
  K.blastocyst(c, x, y, r, t, { rot: Math.PI / 2 });
}
root.ReproArt.journey = function (c, s, t, { names }) {
  const { k, u } = K.clock(s, t, 5, 5, 5), f = Number(s.focus), V = VIEW[f], z = A[2] / V[2], M = (x, y) => [A[0] + (x - V[0]) * z, A[1] + (y - V[1]) * z]; s.shown = k;
  c.fillStyle = C.bg; c.fillRect(0, 0, 960, 600); K.panelBox(c, [20, 20, 220, 560]); K.text(c, P('在身體哪裡？', 'Where in the body?'), 130, 50, C.yellow, 22, 'center'); figure(c);
  const box = [81 + V[0] * .07, 358 + V[1] * .07, V[2] * .07, Math.min(V[3], 830) * .07]; K.panelBox(c, [256, 20, 684, 560], '#1d3040', '#0f1c28');
  K.connect(c, box, [A[0], A[1], A[2], A[3]], .45); K.dashed(c, box, C.yellow, 2.4);
  const U = k === 0 ? mix(0, MEET, smooth(u / .92)) : k === 1 ? MEET : k === 2 ? mix(MEET, DOOR - .04, smooth(u)) : mix(DOOR - .04, 1, smooth(u)), [wx, wy] = K.at(EGG, U), sink = part(u, .2, .8), at = k === 4 ? [SITE[0], mix(200, SITE[1], sink)] : [wx, wy], [x, y] = M(...at), r = Math.max(13, 30 * z);
  K.clipBox(c, A, 12, () => {
    K.layer(c, 'organs' + f, A, q => { const g = q.createRadialGradient(600, 260, 30, 600, 290, 440); g.addColorStop(0, '#3a3f5e'); g.addColorStop(1, '#141f30'); q.fillStyle = g; q.fillRect(...A); q.translate(A[0], A[1]); q.scale(z, z); q.translate(-V[0], -V[1]); organs(q); }, 1.6);
    if (f === 1) { const vis = e => K.once('cilia' + (e === EA), () => e.map(p => M(...p))); K.cilia(c, vis(EA), 9, 1, t, { gap: 1, way: 1, w: 1.3 }); K.cilia(c, vis(EB), 9, -1, t, { gap: 1, way: -1, w: 1.3 }); }
    c.save(); c.lineDashOffset = -t * 16; c.setLineDash([9, 9]); c.strokeStyle = 'rgba(253,224,71,.6)'; c.lineWidth = 3; c.beginPath(); const a0 = Math.floor((k === 0 ? 0 : k === 1 ? MEET : k === 2 ? MEET : DOOR - .04) * (EGG.length - 1)), a1 = Math.floor((k === 0 ? MEET : k === 1 ? MEET : k === 2 ? DOOR - .04 : 1) * (EGG.length - 1)); for (let i = a0; i <= a1; i += 2) c.lineTo(...M(...EGG[i])); if (k !== 4) c.stroke(); c.restore();
    if (k === 0) { const [fx, fy] = M(1206, 346), b = 1 - part(u, 0, .3); K.glow(c, fx, fy, 60 * z, '#fff1b0', .6 * b); }
    if (k === 1) for (let i = 17; i >= 0; i--) { const last = i < 5 ? .985 - i * .012 : .55 + (17 - i) * .03, v = Math.min(last, u * (i ? 1.24 - i * .012 : 1.32) - i * .018); if (v <= 0) continue; const q = K.at(SPERM, v), n = [-Math.sin(q[2]), Math.cos(q[2])], off = Math.sin(i * 2.3) * (v > .55 ? 13 : 9) * (i ? 1 : .3), p = M(q[0] + n[0] * off, q[1] + n[1] * off); if (i === 0 && u > .76) continue; K.sperm(c, p[0], p[1], q[2] + Math.sin(t * 3 + i) * .12, t, Math.max(5.2, 8 * z), { seed: i, tail: .5 }); }
    if (k === 4) implant(c, x, y, r * .86, u, t); else cellAt(c, k, u, x, y, r, t);
    if (f) K.motes(c, A, t, 34, '#ffe1ee', 9);
  }); K.border(c, A, 12, '#5f7f92');
  // in a close-up the followed cell can be outside the picture: point to it
  if (x < A[0] - r || x > A[0] + A[2] + r) { const left = x < A[0], b = 5 * Math.sin(t * 4), ex = left ? A[0] + 14 : A[0] + A[2] - 14, sx = left ? 1 : -1, ly = left ? 262 : 330; K.pill(c, k < 2 ? P('卵在這個方向', 'Egg is this way') : P('胚胎在這個方向', 'Embryo is this way'), ex + sx * 52, ly, C.yellow, { align: left ? 'left' : 'right', lim: [274, 930] }); K.arrow(c, ex + sx * (44 + b), ly + 18, ex + sx * (4 + b), ly + 18, C.yellow, 5); }
  // labels
  const lab = (p, a, X, Y, col, o) => K.pill(c, p, X, Y, col, { lim: [274, 930], to: M(...a), ...o });
  if (f === 0) { lab(P('輸卵管', 'Oviduct'), [292, 108], 278, 74, C.chalk); lab(P('卵巢', 'Ovary'), [236, 384], 286, 296, C.chalk); lab(P('子宮', 'Uterus'), [566, 420], 286, 354, C.chalk); lab(P('子宮內膜', 'Uterine lining'), [604, 372], 286, 412, C.pink); }
  if (f === 1) { lab(P('輸卵管', 'Oviduct'), [1068, 140], 400, 78, C.chalk); lab(P('卵巢', 'Ovary'), [1100, 400], 420, 484, C.chalk); lab(P('子宮', 'Uterus'), [918, 246], 282, 420, C.chalk); }
  if (f === 2) { lab(P('子宮內膜', 'Uterine lining'), [600, 146], 286, 82, C.pink); lab(P('子宮', 'Uterus'), [540, 330], 286, 484, C.chalk); }
  if (k === 1 && f < 2) lab(P('受精在這裡', 'Fertilization here'), K.at(EGG, MEET), 930, f ? 70 : 23, C.yellow, { align: 'right' });
  if (k === 4 && f !== 1) lab(P('著床在這裡', 'Implantation here'), [SITE[0], mix(200, SITE[1], sink) + 24], f ? 700 : 690, f ? 330 : 72, C.yellow);
  if (f === 0) { const L = [838, 432, 88]; K.lens(c, [x, y], r + 5, ...L, () => {
    if (k === 4) { K.layer(c, 'liningzoom', [750, 344, 176, 176], q => { q.fillStyle = K.wash(q, [[0, '#93293f'], [1, '#e67a80']], 0, 344, 0, 470); q.fillRect(750, 344, 176, 176); const rr = K.rng(6); for (let i = 0; i < 8; i++) { const gx = 756 + i * 24, g = K.curve([[gx, 350], [gx + 6, 385], [gx - 5, 425], [gx, 468]], 3); K.stroke(q, g, '#ffd3c9', 9); K.stroke(q, g, '#8d3350', 4); if (i % 2) { const v = K.curve([[gx + 12, 340], [gx + 17, 370], [gx + 8, 400], [gx + 15, 440]], 3); K.stroke(q, v, '#6e0f22', 7); K.stroke(q, v, '#ff5a5f', 4); } } q.fillStyle = '#3a1230'; q.fillRect(750, 470, 176, 60); K.lining(q, K.curve([[744, 470], [838, 468], [932, 470]], 3), 17, -1, { size: 15 }); }, 2); implant(c, 838, mix(498, 432, sink), 42, u, t); const cap = part(u, .75, 1); fade(c, cap, () => K.lining(c, K.curve([[790, 474], [838, 482], [886, 474]], 3), 15, -1, { size: 14 })); }
    else { K.fluid(c, 'jl', [740, 334, 200, 200], ['#6e3a58', '#472545', '#2a142f']); if (k === 1) { const v = K.rng(9); for (let i = 1; i < 9; i++) { const a = i / 8 * TAU, d = mix(110, 62, smooth(u * 1.6 - v() * .3)); K.sperm(c, 838 + Math.cos(a) * d, 432 + Math.sin(a) * d, a + Math.PI, t, 7, { seed: i, tail: .6 }); } } cellAt(c, k, u, 838, 432, k === 0 || k === 1 ? 54 : 62, t); if (k === 1) { const m = part(u, .26, .72); K.sperm(c, mix(740, 822, m), mix(400, 428, m), .32, t, 7, { tail: .6, a: 1 - part(u, .8, .92) }); } }
  }); }
  K.pill(c, names[k], 270, 23, C.yellow, { size: 22, lim: [264, 936] });
  c.save(); K.oocyte(c, 288, 555, 9, 0); K.text(c, P('卵／胚胎', 'Egg / embryo'), 308, 563, C.chalk); const lx = 330 + K.width(c, P('卵／胚胎', 'Egg / embryo')); K.sperm(c, lx + 48, 555, 0, 0, 9, { tail: .5 }); K.text(c, P('精子', 'Sperm'), lx + 64, 563, C.chalk); c.restore();
  K.text(c, P('細胞已放大', 'Cells enlarged'), 926, 563, C.muted, 22, 'right');
};
}(window));
