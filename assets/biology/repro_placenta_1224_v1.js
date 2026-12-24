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
function soft(c, list, cols, shade = 1) { const paths = list.map(([pts, w, step = 2]) => [K.curve(pts, step), w]), n = 40; const lay = (k, dx, dy, col) => { c.fillStyle = col; for (const [f, w] of paths) { c.beginPath(); f.forEach((q, i) => { const u = i / (f.length - 1), r = w(u) * .5; c.moveTo(q[0] + r * dx + r * k, q[1] + r * dy); c.arc(q[0] + r * dx, q[1] + r * dy, r * k, 0, TAU); }); c.fill(); } }; if (shade) { c.save(); c.shadowColor = 'rgba(74,20,28,.55)'; c.shadowBlur = 16; c.shadowOffsetY = 5; lay(1, 0, 0, cols[0]); c.restore(); } for (let i = 0; i < n; i++) { const f = i / (n - 1); lay(1 - f * .9, -.2 * f, -.3 * f, f < .5 ? K.tint(cols[0], cols[1], f * 2) : K.tint(cols[1], cols[2], (f * 2 - 1) * .85)); } }
const widths = (...w) => u => { const f = u * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return mix(w[i], w[i + 1], smooth(f - i)); };
// Hand and foot: small solid forms in 3-D (x right, y down, z toward the viewer), lit with the same ramp as soft() and faded into the limb, so no seam shows.
// A part is [points, melt, digit], points = [x, y, z, radius]. Digits melt into the palm or the sole but never into each other, so the clefts between them stay.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), melt = (a, b, k) => { const m = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - m * m * k * .25; };
// distance from a point to the skin, over the n bones that lie near the pixel being painted
const act = []; let n = 0;
function skin(x, y, z) { let base = 1e3, out = 1e3; for (let i = 0; i < n;) { const a = act[i], id = a.id; let d = 1e3; while (i < n && act[i].id === id) { const p = act[i++], u = x - p.ax, v = y - p.ay, o = z - p.az, m = u * p.x + v * p.y + o * p.z, b = Math.max(0, u * u + v * v + o * o - m * m); let t = m - Math.sqrt(b) * p.q; t = t < 0 ? 0 : t > p.l ? p.l : t; d = Math.min(d, Math.sqrt(b + (m - t) * (m - t)) - p.ar + p.s * t); } if (a.digit) out = Math.min(out, melt(base, d, a.k)); else base = base > 900 ? d : melt(base, d, a.k); } return Math.min(out, base); }
function solid(c, parts, [X, Y, W, H], cols, [x0, y0, r0, r1], limb) {
  const S = 2.4, w = W * S, h = H * S, G = [], ramp = [...cols, '#6a2c2e'].map(hex);
  parts.forEach(([pts, k, digit = 0], id) => { for (let i = 1; i < pts.length; i++) { const [ax, ay, az, ar] = pts[i - 1], [bx, by, bz, br] = pts[i], x = bx - ax, y = by - ay, z = bz - az, l = Math.hypot(x, y, z), s = (ar - br) / l; G.push({ ax, ay, az, ar, x: x / l, y: y / l, z: z / l, l, s, q: s / Math.sqrt(1 - s * s), fx: x, fy: y, flat: 1 / (x * x + y * y || 1e-6), big: Math.max(ar, br), top: Math.max(az + ar, bz + br) + 2, low: Math.min(az, bz), reach: digit ? 6 : k + (limb ? 6 : 2), k, digit, id }); } });
  const im = K.canvasOf(W, H, S, q => { const px = q.createImageData(w, h), rgba = px.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = X + (i + .5) / S, y = Y + (j + .5) / S; let near = 9, z = -99, low = 99, d = 9, min = 9; n = 0;
    for (const p of G) { const u = x - p.ax, v = y - p.ay; let t = (u * p.fx + v * p.fy) * p.flat; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = u - p.fx * t, b = v - p.fy * t, r = Math.sqrt(a * a + b * b) - p.big; if (r < p.reach) { act[n++] = p; if (p.top > z) z = p.top; if (p.low < low) low = p.low; if (r < near) near = r; } } if (near > 4) continue;
    for (let s = 0; s < 50 && d > .04 && z > low; s++) { d = skin(x, y, z); if (d < min) min = d; z -= d; } const a = d > .04 ? 1 - min * S : 1; if (a <= 0) continue; let f = 0, dark = 0;
    if (d <= .04) { const e = .3, A = skin(x + e, y - e, z - e), B = skin(x - e, y - e, z + e), D = skin(x - e, y + e, z - e), E = skin(x + e, y + e, z + e), l = Math.hypot(A - B - D + E, D + E - A - B, B + E - A - D) || 1, nx = (A - B - D + E) / l, ny = (D + E - A - B) / l, nz = (B + E - A - D) / l, g = 1.8 + .4 * nx + .6 * ny, shut = r => clamp(1 - skin(x + nx * r, y + ny * r, z + nz * r) / r); dark = clamp(.5 * shut(2.2) + .35 * shut(5) + 1.6 * (1 - l / (4 * e))); f = clamp((g - Math.sqrt(Math.max(0, g * g - 2.72 * (1 - nx * nx - ny * ny)))) * .824) * (1 - .75 * dark); }
    const o = (j * w + i) * 4, k = f < .5 ? 0 : 1, u = k ? (f * 2 - 1) * .85 : f * 2; for (let m = 0; m < 3; m++) rgba[o + m] = mix(mix(ramp[k][m], ramp[k + 1][m], u), ramp[3][m], dark * dark * .8); rgba[o + 3] = 255 * a; } q.putImageData(px, 0, 0); });
  // the form fades in between r0 and r1 from a point on the limb; its shadow starts further out, at the joint
  const cut = (a, b) => K.canvasOf(W, H, S, q => { q.drawImage(im, 0, 0, W, H); q.globalCompositeOperation = 'destination-in'; const g = q.createRadialGradient(x0 - X, y0 - Y, a, x0 - X, y0 - Y, b); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = g; q.fillRect(0, 0, W, H); });
  if (limb) { c.drawImage(im, X, Y, W, H); limb(); } // the whole form also lies under the limb, so nothing beside it turns see-through
  c.save(); c.shadowColor = 'rgba(74,20,28,.55)'; c.shadowBlur = 16; c.shadowOffsetY = 5; c.drawImage(cut(r1, r1 * 1.4), X, Y, W, H); c.restore(); c.drawImage(cut(r0, r1), X, Y, W, H);
}
// Local axes of a right hand or foot: u toward the fingertips or toes, v out of its back, w toward the little digit. turn = pointing down on screen, roll = its back turned to the viewer, twist = extra roll of the forefoot.
const rig = ([x0, y0], turn, roll, k, twist = 0) => { const ct = Math.cos(turn), st = Math.sin(turn), v0 = twist ? -9 : 0; return (u, v, w, r) => { const a = roll + twist * smooth((u + 4) / 28), y = v0 * Math.cos(roll) + (v - v0) * Math.cos(a) - w * Math.sin(a), z = v0 * Math.sin(roll) + (v - v0) * Math.sin(a) + w * Math.cos(a); return [x0 + (u * ct + y * st) * k, y0 + (u * st - y * ct) * k, z * k, r * k]; }; };
const place = (F, parts) => parts.map(([pts, ...m]) => [pts.map(q => F(...q)), ...m]), WRIST = [209, 316];
// Two poses for the lower leg: A = toes up to the right, B = toes down to the right, each about 25 degrees from level. Switch here.
const POSE = 'A', LEG = { A: { knee: [[219, 372], [225, 386]], calf: [216, 406], ankle: [208, 427], turn: -.44, far: [[236, 352], [235, 376], [222, 398], [210, 416]] }, B: { knee: [[228, 373], [231, 387]], calf: [219, 405], ankle: [203, 423], turn: .44, far: [[244, 351], [243, 376], [226, 400], [206, 420]] } }[POSE], CALF = LEG.calf, ANKLE = LEG.ankle;
// Newborn foot in side view, like the body: heel, arch and instep in profile. This is the right foot from its outer side, so the big toe reaches furthest forward and the small toes overlap it, showing little more than their tips.
const FOOT = place(rig(ANKLE, LEG.turn, .1, 1.12, .06), [
  [[[-8, -9, 0, 8.4], [-3, -3, 0, 8.2]], 7], [[[2, -4, 0, 8.8], [27, -10.8, -1, 6.6]], 8], [[[10, -7.4, -2, 7], [30, -12, -6, 5]], 8], [[[14, -10.4, 2.5, 5], [25, -12.8, 5, 4.7]], 8],
  [[[29, -12.4, -6.5, 4.9], [40, -12.4, -6.5, 4.9]], 2.5, 1], [[[30, -12.8, -1, 3.2], [37, -13, -.6, 3.1], [40, -14, -.5, 3.2]], 2, 2], [[[29, -13.2, 2.4, 3], [34.4, -13.6, 2.8, 2.9], [36.8, -14.4, 2.8, 3]], 2, 3], [[[27.4, -13.6, 5, 2.8], [31.4, -14, 5.6, 2.7], [33.6, -14.8, 5.6, 2.8]], 2, 4], [[[25, -14, 7.4, 2.6], [28, -14.4, 8, 2.5], [30, -15, 8, 2.6]], 2, 5]]);
// Loose hand seen from its back, thumb on the face side; a finger = knuckle, length, curl toward the palm, radius, splay.
const finger = (u, v, w, len, curl, r, splay) => Array.from({ length: 7 }, (_, i) => { if (i) { const b = curl * i / 6, l = len / 6; u += l * Math.cos(b); v -= l * Math.sin(b); w += l * Math.cos(b) * splay; } return [u, v, w, r * (1 - .03 * i)]; });
const HAND = place(rig(WRIST, -1.05, 1.7, 1.12), [
  [[[1, 0, -2.5, 6], [23, 1, -8.2, 4.1]], 7], [[[1, 0, -1, 6.4], [24.5, 1.8, -2.7, 4.2]], 7], [[[1, 0, .8, 6.2], [23.2, 1.3, 2.8, 4.1]], 7], [[[2, 0, 1.8, 5.8], [20.5, 0, 7.9, 3.8]], 7], [[[4, -3, -4, 5.6], [13, -4.5, -11, 4.6]], 6],
  [finger(23, 1, -8.2, 17.4, 1.05, 3.2, -.05), 2, 1], [finger(24.5, 1.8, -2.7, 19.2, 1.15, 3.3, 0), 2, 2], [finger(23.2, 1.3, 2.8, 18, 1.22, 3.2, .04), 2, 3], [finger(20.5, 0, 7.9, 14.6, 1.22, 2.9, .1), 2, 4], [[[13, -4.5, -11, 4.3], [20.5, -5.5, -13.6, 3.7], [26, -6.5, -13.2, 3.1]], 3, 5]]);
// Curled fetus facing right, chin down; one loose hand beside the chin, knee bent, lower leg folded back; pose of the foot set by POSE.
function fetus(c) {
  soft(c, [[[[168, 400], [212, 372], ...LEG.far], widths(46, 44, 38, 32, 24, 18)]], DIM);
  soft(c, [[[[148, 262], [132, 292], [126, 336], [134, 380], [158, 404]], widths(64, 86, 100, 102, 92)]], SKIN);
  solid(c, [[[[...CALF, 0, 15], [...ANKLE, 0, 9.2]], 5], ...FOOT], [165, 383, 100, 95], SKIN, [CALF[0] + (CALF[0] - ANKLE[0]) * .35, CALF[1] + (CALF[1] - ANKLE[1]) * .35, 17, 26], () => soft(c, [[[[156, 406], [196, 394], ...LEG.knee, CALF, ANKLE], widths(76, 62, 44, 36, 30, 20)]], SKIN));
  c.save(); c.translate(152, 214); c.rotate(.34); const h = K.closed([[-62, 6], [-54, -36], [-20, -62], [22, -62], [52, -40], [60, -12], [57, 4], [67, 20], [58, 28], [60, 37], [54, 45], [46, 57], [24, 61], [-6, 60], [-36, 52], [-56, 32]]); c.save(); c.shadowColor = 'rgba(60,20,24,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = SKIN[1]; c.fill(h); c.restore();
  const g = c.createRadialGradient(-8, -30, 6, 2, 0, 76); g.addColorStop(0, '#fff0e2'); g.addColorStop(.5, '#f3b49e'); g.addColorStop(.85, '#d5816f'); g.addColorStop(1, '#a4554e'); c.fillStyle = g; c.fill(h); c.strokeStyle = 'rgba(122,54,52,.6)'; c.lineWidth = 1.4; c.stroke(h); c.save(); c.clip(h); K.glow(c, 42, 26, 20, '#ff8f80', .4); c.restore();
  K.stroke(c, K.curve([[28, 9], [36, 14], [46, 9]], 2), '#7c3a36', 2.6); K.stroke(c, K.curve([[26, 0], [36, -4], [47, 0]], 2), 'rgba(150,80,70,.55)', 2); K.stroke(c, [[52, 37], [60, 35]], '#9a4742', 2.2); c.strokeStyle = '#a65a50'; c.lineWidth = 3; c.beginPath(); c.ellipse(-10, 16, 9, 13, .2, 0, TAU); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.arc(-9, 17, 5, 1, 4.6); c.stroke(); c.restore();
  soft(c, [[[[134, 298], [144, 326], [164, 343], [186, 332], WRIST], widths(36, 34, 31, 26, 18)]], SKIN);
  solid(c, [[[[186, 332, 0, 13], [...WRIST, 0, 8.6]], 4], ...HAND], [180, 253, 75, 90], SKIN, [181, 335, 15, 25]);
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
