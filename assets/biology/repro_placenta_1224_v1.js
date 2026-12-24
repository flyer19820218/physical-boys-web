/* Human reproduction tab 6 · exchange across the placenta. Redrawn 2026-12-24.
 * Left: fetus, cord, fluid and placenta in section. Right: one finger of the exchange surface, bathed by the mother's blood.
 * Fetal red cells pass through their capillary in single file and never leave it; only the chosen material crosses.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, TAU, clamp, mix, mod, smooth, part, fade } = K;
const L = [20, 20, 336, 560], CX = 186, CY = 292, RX = 150, RY = 224, Z = [372, 20, 568, 560], R = [384, 74, 544, 392];
const SKIN = ['#8b4642', '#e79a86', '#ffe2cf'], DIM = ['#5e2c34', '#b06a62', '#d99a88'];
const egg = (a, k, e = 0) => [CX + Math.cos(a) * (RX * k + e) * (1 - .1 * Math.sin(a)), CY + Math.sin(a) * (RY * k + e)];
const ring = (k, e = 0, a0 = 0, a1 = TAU, n = 72) => Array.from({ length: n + 1 }, (_, i) => egg(mix(a0, a1, i / n), k, e));
const P0 = -1.5, P1 = -.05, bump = a => { const u = clamp((a - P0) / (P1 - P0)); return 50 * Math.pow(Math.sin(u * Math.PI), .55); }; // placenta: a disc on the upper right wall
function womb(c) { K.layer(c, 'fetusroom', L, q => {
  const r = K.rng(8), O = K.poly(ring(1)), I = K.poly(ring(1, -24)); q.save(); q.shadowColor = 'rgba(10,4,12,.6)'; q.shadowBlur = 18; q.shadowOffsetY = 6; q.fillStyle = '#a44e58';
  const neck = K.closed([[CX - 58, 470], [CX - 40, 524], [CX - 44, 572], [CX + 44, 572], [CX + 40, 524], [CX + 58, 470]]); q.fill(neck); q.fill(O); q.restore(); const g = q.createRadialGradient(CX - 40, CY - 80, 60, CX, CY, 240); g.addColorStop(0, '#ffcabb'); g.addColorStop(.72, '#e59a90'); g.addColorStop(1, '#94424f'); q.fillStyle = g; q.fill(neck); q.fill(O); q.save(); q.clip(O);
  for (let i = 0; i < 260; i++) { const a = r() * TAU, e = -r() * 24; K.stroke(q, [egg(a, 1, e), egg(a + .06, 1, e + (r() - .5) * 4), egg(a + .13, 1, e)], i % 2 ? 'rgba(255,228,214,.4)' : 'rgba(112,34,50,.3)', 1.6 + r() * 2); } q.restore(); q.strokeStyle = '#6a2b3a'; q.lineWidth = 2.4; q.stroke(O); K.stroke(q, [[CX, 508], [CX - 2, 540], [CX, 580]], '#5a1f38', 9);
  // fluid
  const f = q.createRadialGradient(CX - 30, CY - 60, 20, CX, CY, 220); f.addColorStop(0, '#9fdcec'); f.addColorStop(.55, '#4f93b4'); f.addColorStop(1, '#275677'); q.fillStyle = f; q.fill(I); q.strokeStyle = '#7d2a40'; q.lineWidth = 3; q.stroke(I);
  // placenta: tree-like fetal vessels in lobes that sit in the mother's blood
  const inner = [], outer = []; for (let i = 0; i <= 50; i++) { const a = mix(P0, P1, i / 50); outer.push(egg(a, 1, -23)); inner.push(egg(a, 1, -23 - bump(a))); } const pl = K.poly(outer.concat([...inner].reverse())); q.fillStyle = K.wash(q, [[0, '#8a1f33'], [1, '#c23b4b']], CX + 130, 150, CX + 60, 200); q.fill(pl); q.save(); q.clip(pl);
  for (let i = 0; i < 13; i++) { const a = mix(P0 + .1, P1 - .1, i / 12), b = bump(a), s = egg(a, 1, -23 - b); for (let j = 0; j < 9; j++) { const w = a + (r() - .5) * .2, e = egg(w, 1, -23 - b * r() * .85), m = [(s[0] + e[0]) / 2 + (r() - .5) * 10, (s[1] + e[1]) / 2 + (r() - .5) * 10]; K.stroke(q, K.curve([s, m, e], 2), j % 2 ? '#ff8f86' : '#7b2a56', 1.8); q.fillStyle = j % 2 ? '#ffb0a4' : '#c25a84'; q.beginPath(); q.arc(e[0], e[1], 2.6, 0, TAU); q.fill(); } const d = egg(a + .055, 1, -23); K.stroke(q, [d, egg(a + .055, 1, -23 - b * .4)], '#5c1226', 2.4); } q.restore(); q.strokeStyle = '#ffd0c6'; q.lineWidth = 2.4; q.stroke(pl);
}, 2); }
const amnion = t => { const q = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, aa = a > Math.PI ? a - TAU : a; q.push(egg(a, 1, -30 - (aa > P0 && aa < P1 ? bump(aa) : 0) + Math.sin(a * 5 + t) * .8)); } return K.poly(q); };
// Soft rounded limb or trunk: every shade is laid along the whole path at once, so joints leave no seams.
function soft(c, list, cols, shade = 1) { const paths = list.map(([pts, w, step = 2]) => [K.curve(pts, step), w]), n = 20; const lay = (k, dx, dy, col) => { c.fillStyle = col; for (const [f, w] of paths) { c.beginPath(); f.forEach((q, i) => { const u = i / (f.length - 1), r = w(u) * .5; c.moveTo(q[0] + r * dx + r * k, q[1] + r * dy); c.arc(q[0] + r * dx, q[1] + r * dy, r * k, 0, TAU); }); c.fill(); } }; if (shade) { c.save(); c.shadowColor = 'rgba(74,20,28,.55)'; c.shadowBlur = 16; c.shadowOffsetY = 5; lay(1, 0, 0, cols[0]); c.restore(); } for (let i = 0; i < n; i++) { const f = i / (n - 1); lay(1 - f * .9, -.2 * f, -.3 * f, f < .5 ? K.tint(cols[0], cols[1], f * 2) : K.tint(cols[1], cols[2], (f * 2 - 1) * .85)); } }
const widths = (...w) => u => { const f = u * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return mix(w[i], w[i + 1], smooth(f - i)); };
// Hand and foot, in local axes: u runs toward the fingertips or toes, v across. Both show the back (nail) side of the right limb.
const BIG = 1.14, frame = (x, y, a) => (u, v) => [x + (Math.cos(a) * u - Math.sin(a) * v) * BIG, y + (Math.sin(a) * u + Math.cos(a) * v) * BIG]; // a little larger than life so digits can be counted
const HAND = frame(209, 316, -1.11), FOOT = frame(197, 436, -.12); // thumb on the face side; big toe on the far (upper) side
const digit = (F, pts, ...w) => [pts.map(q => F(...q)), widths(...w.map(q => q * BIG)), .6];
const FINGERS = [[[[4, -5], [13, -17], [25, -22]], 11, 11.5, 9], [[[13, -6], [30, -13], [43, -17]], 5, 10, 8.2], [[[13, -2], [33, -4], [48, -5]], 5, 10, 8.2], [[[13, 3], [32, 5.5], [45, 9]], 5, 10, 8.2], [[[11, 6], [26, 14], [37, 20.5]], 5, 9, 7.4]].map(([p, ...w]) => digit(HAND, p, ...w));
const TOES = [[[[22, -5], [35, -10], [46, -12]], 8, 13, 13.5], [[[24, -1], [37, -1.8], [47, -2]], 4, 8.6, 8.8], [[[23, 3], [35, 5], [44.5, 6]], 4, 8.2, 8.4], [[[20, 6], [31, 11], [40, 13.5]], 4, 7.8, 8], [[[16, 9], [26, 16], [34, 20]], 4, 7.4, 7.6]].map(([p, ...w]) => digit(FOOT, p, ...w));
function nails(c, list, k) { for (const [pts, w] of list) { const a = pts[pts.length - 2], b = pts[pts.length - 1], z = w(1) * k; c.save(); c.translate(...b); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.fillStyle = 'rgba(255,240,232,.9)'; c.strokeStyle = 'rgba(168,84,76,.75)'; c.lineWidth = .7; c.beginPath(); c.ellipse(z * .15, 0, z * .95, z * .72, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
const crease = (c, F, list) => { for (const q of list) K.stroke(c, K.curve(q.map(z => F(...z)), 1), 'rgba(160,78,70,.5)', 1); };
// Curled fetus facing right, chin down; one hand raised beside the chin, ankles crossed.
function fetus(c) {
  soft(c, [[[[168, 400], [214, 372], [250, 350], [250, 376], [238, 404], [216, 432]], widths(46, 44, 38, 32, 24, 18)]], DIM);
  soft(c, [[[[148, 262], [132, 292], [126, 336], [134, 380], [158, 404]], widths(64, 86, 100, 102, 92)]], SKIN);
  soft(c, [[[[156, 406], [196, 396], [234, 374], [240, 390], [222, 416], [199, 432]], widths(76, 62, 44, 36, 29, 24)], digit(FOOT, [[-9, 3], [6, 0], [24, -3]], 23, 23, 28), digit(FOOT, [[-6, 4], [8, 5], [21, 8]], 20, 20, 22), ...TOES], SKIN);
  nails(c, TOES, .3);
  c.save(); c.translate(152, 214); c.rotate(.34); const h = K.closed([[-62, 6], [-54, -36], [-20, -62], [22, -62], [52, -40], [60, -12], [57, 4], [67, 20], [58, 28], [60, 37], [54, 45], [46, 57], [24, 61], [-6, 60], [-36, 52], [-56, 32]]); c.save(); c.shadowColor = 'rgba(60,20,24,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = SKIN[1]; c.fill(h); c.restore();
  const g = c.createRadialGradient(-8, -30, 6, 2, 0, 76); g.addColorStop(0, '#fff0e2'); g.addColorStop(.5, '#f3b49e'); g.addColorStop(.85, '#d5816f'); g.addColorStop(1, '#a4554e'); c.fillStyle = g; c.fill(h); c.strokeStyle = 'rgba(122,54,52,.6)'; c.lineWidth = 1.4; c.stroke(h); c.save(); c.clip(h); K.glow(c, 42, 26, 20, '#ff8f80', .4); c.restore();
  K.stroke(c, K.curve([[28, 9], [36, 14], [46, 9]], 2), '#7c3a36', 2.6); K.stroke(c, K.curve([[26, 0], [36, -4], [47, 0]], 2), 'rgba(150,80,70,.55)', 2); K.stroke(c, [[52, 37], [60, 35]], '#9a4742', 2.2); c.strokeStyle = '#a65a50'; c.lineWidth = 3; c.beginPath(); c.ellipse(-10, 16, 9, 13, .2, 0, TAU); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.arc(-9, 17, 5, 1, 4.6); c.stroke(); c.restore();
  soft(c, [[[[134, 298], [144, 326], [164, 343], [186, 332], [209, 316]], widths(36, 34, 31, 26, 20)], digit(HAND, [[0, 0], [9, 0], [18, 0]], 18, 25, 26), ...FINGERS], SKIN);
  nails(c, FINGERS, .3); crease(c, HAND, [[[0, -7], [1.5, 0], [0, 7]]]);
}
const fetusIm = () => K.once('fetus', () => K.canvasOf(260, 360, 2.4, q => { q.translate(-50, -138); fetus(q); }));
const CORD0 = [[196, 348], [236, 324], [268, 334], [290, 312], [284, 284], [264, 262], [260, 236], [268, 214]];

// ── right: one exchange finger, enlarged ──
const VIL = K.curve([[980, 156], [860, 150], [730, 158], [600, 164], [520, 188], [482, 238], [482, 304], [520, 352], [600, 376], [730, 382], [860, 390], [980, 386]], 4);
const CAP = K.curve([[980, 338], [860, 338], [730, 330], [620, 326], [556, 304], [534, 270], [556, 236], [620, 214], [730, 208], [860, 200], [980, 202]], 4), CW = 42, LEN = (CAP.length - 1) * 4;
const oxAt = u => mix(.08, 1, smooth((u - .3) / .4));
const STREAM = [34, 70, 106].map(d => VIL.map((p, i) => { const n = K.normal(VIL, i); return [p[0] + n[0] * d, p[1] + n[1] * d]; }));
function zoomStill(c) { K.layer(c, 'villus', R, q => {
  const g = q.createRadialGradient(470, 270, 30, 640, 270, 400); g.addColorStop(0, '#a32c3e'); g.addColorStop(.6, '#6e1a2e'); g.addColorStop(1, '#3c0f22'); q.fillStyle = g; q.fillRect(...R); const r = K.rng(3); for (let i = 0; i < 24; i++) K.glow(q, 384 + r() * 544, 74 + r() * 392, 30 + r() * 50, i % 2 ? '#d2505c' : '#24081a', .16);
  // neighbouring fingers, cut across, further back
  for (const [x, y, s] of [[446, 112, 30], [640, 96, 34], [820, 98, 30], [470, 436, 32], [664, 450, 36], [850, 446, 32]]) { fade(q, .55, () => { const o = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; o.push([x + Math.cos(a) * s * (1 + (r() - .5) * .1), y + Math.sin(a) * s * (1 + (r() - .5) * .1)]); } K.cell(q, o, { light: '#f2c2c4', mid: '#b8707e', dark: '#5e2640', edge: '#3a1228', rim: '#eab0b4', wall: 3 }); for (const [a, b, m] of [[-.3, -.2, 1], [.35, .25, .2]]) { q.fillStyle = K.tint('#6a2340', '#d2404a', m); q.beginPath(); q.arc(x + a * s, y + b * s, s * .27, 0, TAU); q.fill(); } }); }
  for (let i = 6; i > 0; i--) { q.strokeStyle = 'rgba(30,4,16,.14)'; q.lineWidth = 20 + i * 7; q.stroke(K.poly(VIL)); }
  const v = K.poly(VIL); q.fillStyle = K.wash(q, [[0, '#f7c8c4'], [.5, '#e7a5a8'], [1, '#c27a88']], 0, 150, 0, 390); q.fill(v); q.save(); q.clip(v); for (let i = 0; i < 60; i++) { const x = 480 + r() * 460, y = 160 + r() * 220, l = 30 + r() * 50; q.strokeStyle = i % 2 ? 'rgba(255,240,236,.35)' : 'rgba(140,60,90,.2)'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + (r() - .5) * 20, x + l, y); q.stroke(); } for (let i = 0; i < 5; i++) K.nucleus(q, 650 + i * 62, 270 + (r() - .5) * 22, 9, 4, '#9a6a9e', (r() - .5) * .5); q.restore();
  K.lining(q, VIL, 17, -1, { size: 27, seed: 6, cols: { light: '#ffe6d8', mid: '#f0ac98', dark: '#a5525a', edge: '#6a2538', rim: '#fff0e6' } });
  // capillary: thin wall one cell thick, lumen about one red cell wide
  q.fillStyle = 'rgba(80,16,44,.4)'; q.fill(K.ribbon(CAP, () => CW + 16)); q.fillStyle = '#eeb0c0'; q.fill(K.ribbon(CAP, () => CW + 9)); const n = CAP.length; for (let i = 0; i < n - 1; i++) { q.strokeStyle = K.tint('#43204e', '#7c1f38', oxAt(i / n)); q.lineWidth = CW; q.lineCap = 'butt'; q.beginPath(); q.moveTo(...CAP[Math.max(0, i - 1)]); q.lineTo(...CAP[i + 1]); q.stroke(); }
  for (const s of [-1, 1]) for (let i = 12; i < n; i += 26) { const p = CAP[i], m = K.normal(CAP, i); K.nucleus(q, p[0] + m[0] * s * (CW / 2 + 2), p[1] + m[1] * s * (CW / 2 + 2), 11, 3, '#8a4f96', Math.atan2(m[1], m[0]) + Math.PI / 2); }
}, 1.6); }
function material(c, r, x, y, a, k = 1.55) { fade(c, a, () => { c.fillStyle = 'rgba(14,8,24,.5)'; c.beginPath(); c.arc(x, y, 15, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.scale(k, k); r.draw(c, 0, 0, 1); c.restore(); }); }
root.ReproArt.placenta = function (c, s, t, { routes }) {
  const r = routes[s.material], inward = r.toFetus; c.fillStyle = C.bg; c.fillRect(0, 0, 960, 600); K.panelBox(c, L, '#26364a', '#121f2c'); K.panelBox(c, Z, '#26364a', '#121f2c');
  // ── fetus ──
  womb(c); const am = amnion(t); c.fillStyle = 'rgba(200,240,255,.1)'; c.fill(am); c.strokeStyle = 'rgba(224,248,255,.85)'; c.lineWidth = 2; c.stroke(am); c.save(); c.clip(am); K.motes(c, [50, 90, 280, 410], t, 22, '#ffffff', 5); c.restore();
  const dy = Math.sin(t * .8) * 4, dx = Math.cos(t * .55) * 2, cord = K.curve(CORD0.map(([x, y], i) => { const k = 1 - i / (CORD0.length - 1); return [x + dx * k + Math.sin(t + i) * 2 * Math.sin(k * Math.PI), y + dy * k]; }), 3), N = cord.length - 1;
  K.tube(c, cord, () => 19, ['#7d6a94', '#cfc0dc', '#ffffff'], -.15); for (const [col, ph, w] of [['#4c4a9c', 0, 3], ['#4c4a9c', 2.2, 3], ['#e23b4c', 4.2, 5]]) for (let i = 0; i < N; i += 1) { const v = i * .3 + ph; if (Math.cos(v) < -.1) continue; const a = cord[i], b = cord[i + 1], n = K.normal(cord, i), h = Math.sin(v) * 6, h2 = Math.sin(v + .3) * 6; K.stroke(c, [[a[0] + n[0] * h, a[1] + n[1] * h], [b[0] + n[0] * h2, b[1] + n[1] * h2]], col, w); }
  c.drawImage(fetusIm(), 50 + dx, 130 + dy, 260, 360); K.glow(c, 150 + dx, 314 + dy, 15, '#ff3b50', .22 + .2 * Math.max(0, Math.sin(t * 8)));
  for (let i = 0; i < 4; i++) { const u = mod(t * .16 + i / 4), q = K.at(cord, inward ? 1 - u : u); material(c, r, q[0], q[1], Math.min(1, u * 8, (1 - u) * 8), 1.1); }
  const src = [247, 134, 62, 62]; K.connect(c, src, R, .55); K.dashed(c, src, C.yellow, 2.8);
  K.pill(c, P('胎盤', 'Placenta'), 344, 40, C.pink, { align: 'right', lim: [28, 348], to: [232, 118] }); K.pill(c, P('羊水', 'Amniotic fluid'), 28, 32, C.cyan, { lim: [28, 348], to: [122, 130] }); K.pill(c, P('臍帶', 'Umbilical cord'), 346, 500, C.chalk, { align: 'right', lim: [28, 348], to: [290, 314 + dy * .5] }); K.pill(c, P('胎兒', 'Fetus'), 30, 530, C.chalk, { lim: [28, 348], to: [128, 420 + dy] });
  // ── exchange surface ──
  K.clipBox(c, R, 12, () => {
    zoomStill(c); const nv = VIL.length - 1, mid = Math.floor(nv / 2);
    // mother's blood arrives at the tip and streams past both sides, always outside the finger
    [0, 1, 2].forEach(lane => { const S = STREAM[lane], n = [15, 13, 11][lane]; for (const sd of [-1, 1]) for (let i = 0; i < n; i++) { const u = mod(t * (.055 - lane * .008) + i / n + lane * .31 + (sd > 0 ? .04 : 0)), j = clamp(mid + sd * u * mid, 0, nv - 1), a = S[Math.floor(j)], b = S[Math.min(nv, Math.floor(j) + 1)], f = j % 1, w = Math.sin(t * .9 + i * 3 + lane) * 4; K.rbcOx(c, mix(a[0], b[0], f), mix(a[1], b[1], f) + w, 18 - lane * 1.2, mix(1, .55, u), t * .5 + i * 1.7, i + t * .12 * sd); } });
    // fetal blood: single file
    c.save(); c.clip(K.once('caplumen', () => K.ribbon(CAP, () => CW - 1))); const gap = 44, m = Math.ceil(LEN / gap); for (let i = 0; i <= m; i++) { const d = mod(i * gap + t * 34, m * gap) , u = d / LEN; if (u > 1) continue; const q = K.at(CAP, u); K.rbcOx(c, q[0], q[1], 18.5, oxAt(u), .85 * Math.sin(t * .8 + i * 1.9), q[2] + Math.PI / 2 + Math.sin(i) * .15); } c.restore();
    // the chosen material: crosses the surface, then rides with the blood
    for (let i = 0; i < 9; i++) { const u = mod(t / 9 + i / 9), site = .38 + ((i * 5) % 9) / 9 * .26, iq = Math.floor(site * (CAP.length - 1)), p = CAP[iq], n = K.normal(CAP, iq), ride = 300 / LEN, out = [p[0] - n[0] * 112, p[1] - n[1] * 112]; let x, y;
      if (inward) { const a = smooth(u / .45); if (u < .45) { x = mix(out[0], p[0], a); y = mix(out[1], p[1], a); } else [x, y] = K.at(CAP, site + (u - .45) / .55 * ride); } else { const a = smooth((u - .55) / .45); if (u > .55) { x = mix(p[0], out[0], a); y = mix(p[1], out[1], a); } else [x, y] = K.at(CAP, site - (1 - u / .55) * ride); }
      material(c, r, x + Math.sin(t * 2 + i) * 2, y + Math.cos(t * 2.3 + i) * 2, Math.min(1, u * 9, (1 - u) * 9)); }
  }); K.border(c, R, 12, '#6f8ea4');
  const lim = { lim: [390, 922] }; K.pill(c, P('母體血液', "Mother's blood"), 392, 84, '#ff9a9e', { ...lim, to: [452, 186] }); K.pill(c, P('交換面', 'Exchange surface'), 600, 84, C.chalk, { ...lim, to: [700, 160] }); K.pill(c, P('胎兒血液', 'Fetal blood'), 604, 252, C.cyan, { ...lim, to: [578, 312] });
  const w1 = K.pill(c, P('流向胎兒', 'To fetus'), 922, 226, '#ff9a9e', { ...lim, align: 'right' }), w2 = K.pill(c, P('來自胎兒', 'From fetus'), 922, 278, '#b9b3ff', { ...lim, align: 'right' }); K.arrow(c, w1[0] - 46, 244, w1[0] - 10, 244, '#ff9a9e', 4); K.arrow(c, w2[0] - 10, 296, w2[0] - 46, 296, '#b9b3ff', 4);
  K.text(c, P('放大：胎盤的交換面', 'Enlarged: exchange surface of the placenta'), 390, 56, C.yellow, 24);
  const nm = K.D.tr(r.name), line = inward ? P(`${nm}：母體 → 胎兒`, `${nm}: mother → fetus`) : P(`${nm}：胎兒 → 母體`, `${nm}: fetus → mother`), w = K.width(c, line, 26); material(c, r, 656 - w / 2 - 14, 494, 1, 1.7); K.text(c, line, 656 + 14, 503, r.color, 26, 'center');
  K.pill(c, P('紅血球不穿過交換面，兩邊的血不混合', 'Red cells never cross; the two bloods stay apart'), 656, 528, '#ff9a9e', { align: 'center', lim: [384, 930] });
};
}(window));
