/* Biotechnology · tab 2 "breeding", both pictures redrawn, 2026-12-24.
 * BiotechArt.family = one wild ancestor, one part enlarged generation after generation until it becomes the vegetable;
 * BiotechArt.select = kohlrabi bred by keeping the two thickest stems: sprout, compare, keep, flower, seed, sow.
 * The teacher's Gemini pictures are used exactly as supplied; the in-between plants are drawn here.
 * Every scene is a pure function of (state, elapsed seconds). Helpers come from immune_kit_1224_v1.js.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
root.BiotechArt = root.BiotechArt || {};
const { P, D, TAU, clamp, mix, mod, smooth, rgba, tint, rng, fade, once, canvasOf, layer, pic, closed, stroke, wash, glow, speckle, width, text, wrap, clipBox } = K;
const C = K.C, AI = 'biotech_ai_1021/', EDGE = '#47675d';
function clock(s, t, n, per = 6) { const e = t - (s.start || 0); if (s.phase >= 0) return { k: s.phase, tau: Math.max(0, e) }; const q = mod(e, n * per); return { k: Math.floor(q / per) % n, tau: q % per }; }
const lerp = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)], ramp = (tau, a, d) => smooth((tau - a) / d);

function photo(c, file, x, y, w, h, a = 1, s = 1) { const im = pic(AI + file); if (!im) return; const k = Math.min(w / im.naturalWidth, h / im.naturalHeight) * s, W = im.naturalWidth * k, H = im.naturalHeight * k; fade(c, a, () => c.drawImage(im, x + (w - W) / 2, y + (h - H) / 2, W, H)); }
function card(c, x, y, w, h, on, col) { c.beginPath(); c.roundRect(x, y, w, h, 14); c.fillStyle = on ? rgba(col, .12) : 'rgba(11,26,21,.45)'; c.fill(); c.strokeStyle = on ? col : EDGE; c.lineWidth = on ? 3 : 2; c.stroke(); }
function chip(c, p, x, y, col, on, lim, pad = 26) { const w = width(c, p) + pad; if (lim) x = clamp(x, lim[0], lim[1] - w); c.beginPath(); c.roundRect(x, y, w, 36, 18); c.fillStyle = on ? col : 'rgba(11,26,21,.92)'; c.fill(); c.strokeStyle = on ? C.chalk : rgba(col, .85); c.lineWidth = 2; c.stroke(); text(c, p, x + w / 2, y + 26, on ? C.ink : col, 22, 'center'); }

// ── leaves: painted once, base at the bottom centre, 200 units long ────────
const LEAF = {
  lobed: { stalk: .4, half: 37, n: 60, w: (u, i, r) => Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .85) * (1 + .09 * Math.sin(u * 38)) * (u < .2 ? .72 : 1), cols: ['#a9cf80', '#6b9f55', '#3c6b3a'] },
  broad: { stalk: .1, half: 74, n: 90, w: (u, i, r) => Math.pow(Math.sin(Math.PI * Math.pow(u, .82)), .55) * (1 + .035 * Math.sin(u * 46)), cols: ['#b7dc8c', '#7cb35c', '#417a3c'] },
  wrap: { stalk: .06, half: 45, n: 80, w: (u, i, r) => Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .7) * (1 + .03 * Math.sin(u * 40)), cols: ['#a5cf7a', '#67a04e', '#335f31'] },
  curly: { stalk: .3, half: 58, n: 60, w: (u, i, r) => Math.pow(Math.sin(Math.PI * Math.pow(u, .75)), .6) * (.8 + .08 * Math.sin(u * 40)), cols: ['#9cc79a', '#5c9470', '#2d5b4b'] }
};
const leafSprite = (kind, dark) => once('breed-leaf-' + kind + dark, () => canvasOf(180, 210, 1.5, c => {
  const o = LEAF[kind], [hi, md, lo] = dark ? o.cols.map(q => tint(q, '#1d3f36', .34)) : o.cols, y0 = 205 - 200 * o.stalk, len = y0 - 6, r = rng(kind.length + 3), L = [], R = [];
  for (let i = 0; i <= o.n; i++) { const u = i / o.n, w = o.half * Math.max(0, o.w(Math.min(.999, u), i, r)), y = y0 - u * len; L.push([90 - w, y]); R.push([90 + w * .96, y]); }
  const p = new Path2D(); [...L, ...R.reverse()].forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath();
  // curly kale: the margin is a ruffle of small rounded folds
  const fold = kind === 'curly' ? [...L, ...R].filter((q, i) => Math.abs(q[0] - 90) > 5).map(q => [q[0] + (r() - .5) * 5, q[1] + (r() - .5) * 7, 4.5 + r() * 3.5]) : [];
  for (const [x, y, q] of fold) { c.fillStyle = tint(lo, '#0b1a15', .4); c.beginPath(); c.arc(x, y, q + 1.4, 0, TAU); c.fill(); }
  c.fillStyle = wash(c, [[0, hi], [.48, md], [.52, tint(md, lo, .35)], [1, lo]], 90 - o.half, 40, 90 + o.half, 90); c.fill(p);
  c.save(); c.clip(p); for (let i = 0; i < 40; i++) glow(c, 90 + (r() - .5) * o.half * 2, 10 + r() * len, 8 + r() * 16, i % 2 ? '#e6f7bd' : '#163c24', .12);
  const m = kind === 'broad' ? 8 : 7; for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const u = .06 + i / m * .84, y = y0 - u * len, w = o.half * 1.05; // side veins with a shaded furrow beside each
    for (const [dy, col, lw] of [[2.6, rgba(lo, .28), 3.4], [0, 'rgba(222,242,186,.42)', 1.5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(90, y + dy); c.quadraticCurveTo(90 + s * w * .5, y - 7 + dy, 90 + s * w, y - 30 + dy); c.stroke(); }
    c.strokeStyle = 'rgba(226,244,190,.22)'; c.lineWidth = .9; for (let j = 1; j < 4; j++) { const x = 90 + s * w * j / 4, q = y - 2 - 22 * (j / 4) * (j / 4); c.beginPath(); c.moveTo(x, q); c.quadraticCurveTo(x + s * 3, q - 9, x - s * 3, q - 17); c.stroke(); } }
  if (kind === 'curly') { c.lineWidth = 9; c.strokeStyle = 'rgba(206,232,196,.28)'; c.stroke(p); } c.lineWidth = 5; c.strokeStyle = rgba(lo, .35); c.stroke(p); c.restore();
  c.strokeStyle = tint(lo, '#0b1a15', .4); c.lineWidth = 1.6; c.stroke(p); c.strokeStyle = 'rgba(232,247,204,.55)'; c.lineWidth = .8; c.stroke(p);
  for (const [x, y, q] of fold) { const g = c.createRadialGradient(x - q * .35, y - q * .45, .5, x, y, q); g.addColorStop(0, tint(hi, md, .35)); g.addColorStop(.6, md); g.addColorStop(1, tint(md, lo, .6)); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
  const rib = (w, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(90 - w, 206); c.quadraticCurveTo(90 - w * .7, y0 - len * .2, 90, 14); c.quadraticCurveTo(90 + w * .7, y0 - len * .2, 90 + w, 206); c.closePath(); c.fill(); }, wide = kind === 'wrap' ? 9 : kind === 'curly' ? 7 : 6; rib(wide + 1.4, tint(lo, '#0b1a15', .3)); rib(wide, '#a8cb84'); c.save(); c.translate(-wide * .25, 0); rib(wide * .42, '#e9f6cd'); c.restore();
}));
function leaf(c, kind, x, y, len, rot, o = {}) { if (len < 2) return; c.save(); c.translate(x, y); c.rotate(rot); const k = len / 200; c.scale(k * (o.w || 1), k); if (o.a !== undefined) c.globalAlpha *= clamp(o.a); c.drawImage(leafSprite(kind, o.dark ? 1 : 0), -90, -205, 180, 210); c.restore(); }

// ── swollen or slender stem; r is half its greatest width ──────────────────
const bulb = () => once('breed-bulb', () => canvasOf(120, 120, 2, c => {
  const p = new Path2D(); p.moveTo(52, 118); p.bezierCurveTo(50, 104, 4, 100, 4, 60); p.bezierCurveTo(4, 24, 36, 16, 44, 3); p.lineTo(76, 3); p.bezierCurveTo(84, 16, 116, 24, 116, 60); p.bezierCurveTo(116, 100, 70, 104, 68, 118); p.closePath();
  const g = c.createRadialGradient(42, 44, 4, 60, 62, 66); g.addColorStop(0, '#f1fad2'); g.addColorStop(.4, '#c6e09a'); g.addColorStop(.78, '#8fb868'); g.addColorStop(1, '#557c3f'); c.fillStyle = g; c.fill(p); c.save(); c.clip(p); const r = rng(8);
  for (let i = 0; i < 26; i++) { const x = 8 + r() * 104, y = 8 + r() * 104; c.strokeStyle = i % 2 ? 'rgba(255,255,230,.24)' : 'rgba(70,104,46,.2)'; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (60 - x) * .1, y + 12, x + (60 - x) * .2, y + 24); c.stroke(); }
  for (const [x, y, w] of [[34, 36, 15], [68, 57, 21], [94, 82, 11]]) { c.strokeStyle = 'rgba(78,104,52,.42)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, w, 4, 0, .15, Math.PI - .15); c.stroke(); c.strokeStyle = 'rgba(248,252,220,.7)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y + 2.4, w, 4, 0, .3, Math.PI - .3); c.stroke(); }
  c.restore(); c.strokeStyle = '#3f6131'; c.lineWidth = 2; c.stroke(p); }));
const FAN = [[-.98, .8, 1], [.94, .82, 1], [-.55, .93, 1], [.6, .9, 0], [-.2, 1, 0], [.24, .96, 0]];
const stemH = r => Math.max(28, r * 1.75);
/* One plant: g grows it from a sprout, H is the full height of the leaves above the soil. Returns the top of the stem. */
function plant(c, x, base, r, H, g, t, seed, thin = 1) {
  const e = smooth(g), h = stemH(r) * mix(.25, 1, e), R = mix(1.4, r, smooth((g - .15) / .85)), top = base - h, L = (H - h * .75) * smooth((g - .12) / .88);
  if (g < .6) { const a = 1 - smooth((g - .35) / .25); for (const s of [-1, 1]) fade(c, a, () => { c.translate(x, top); c.rotate(s * .9); c.fillStyle = '#8fce63'; c.strokeStyle = '#3d7034'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -8 * clamp(g * 6), 4.4 * clamp(g * 6), 8 * clamp(g * 6), 0, 0, TAU); c.fill(); c.stroke(); }); }
  const v = rng(seed * 7 + 3); FAN.forEach(([a, l, dark], i) => { const q = v() - .5, sway = Math.sin(t * 1.1 + seed + i * .8) * .025; leaf(c, 'lobed', x + Math.sin(a) * R * .55, top + h * (.1 + .2 * Math.abs(a)), L * (l + q * .1), a * thin + q * .12 + sway, { dark }); });
  c.drawImage(bulb(), x - R, top, 2 * R, h + 2); return top;
}
// The flowering stalk: f raises it and opens the flowers, pod turns flowers into seed pods.
const flower = () => once('breed-flower', () => canvasOf(24, 24, 3, c => { c.translate(12, 12); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 4 + .5); c.fillStyle = '#ffe34d'; c.strokeStyle = '#b98a12'; c.lineWidth = .7; c.beginPath(); c.ellipse(0, -5.8, 3.7, 5, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#a7bf3a'; c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill(); }));
function bolt(c, x, y0, h, f, pod, t, seed) {
  if (f <= .01) return; const e = smooth(f / .6), H = h * e, sw = Math.sin(t * 1.2 + seed) * 1.6, X = u => x + sw * u * u, Y = u => y0 - H * u; stroke(c, [[x, y0], [X(.5), Y(.5)], [X(1), Y(1)]], '#33592b', 4); stroke(c, [[x, y0], [X(.5), Y(.5)], [X(1), Y(1)]], '#a5cc78', 2.4);
  for (let i = 0; i < 9; i++) { const u = .42 + i * .068, s = i % 2 ? 1 : -1, o = clamp((f - .45 - i * .03) / .28), l = 11 * (1.15 - u * .5) * o, a = X(u) + s * l, b = Y(u) - l * .55; if (o <= 0) continue; stroke(c, [[X(u), Y(u)], [a, b]], '#7ba957', 1.4);
    if (pod > 0) { const z = 15 * smooth(pod), q = tint('#8cba58', '#c9a765', (pod - .6) / .4); stroke(c, [[a, b], [a + s * z * .45, b - z]], '#3f5a26', 4); stroke(c, [[a, b], [a + s * z * .45, b - z]], q, 2.6); }
    fade(c, 1 - smooth(pod / .5), () => c.drawImage(flower(), a - 6 * o, b - 6 * o, 12 * o, 12 * o)); }
}
const seedDot = (c, x, y, s = 3.6) => { c.fillStyle = '#2b170a'; c.beginPath(); c.arc(x, y, s + 1.2, 0, TAU); c.fill(); c.fillStyle = '#a9713a'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,210,.8)'; c.beginPath(); c.arc(x - s * .3, y - s * .35, s * .3, 0, TAU); c.fill(); };

// ── from the ancestor's part to the vegetable (box 180 × 170; u 0…1) ───────
const head = () => once('breed-head', () => canvasOf(160, 160, 2, c => { const g = c.createRadialGradient(60, 50, 5, 80, 80, 78); g.addColorStop(0, '#f6fcd6'); g.addColorStop(.45, '#cbe79b'); g.addColorStop(.85, '#86b963'); g.addColorStop(1, '#4b803f'); c.fillStyle = g; c.beginPath(); c.arc(80, 80, 76, 0, TAU); c.fill(); c.save(); c.clip();
  const wrapLeaf = (d, a, b) => { const p = new Path2D(d); c.save(); c.translate(3, 4); c.strokeStyle = 'rgba(40,80,36,.4)'; c.lineWidth = 7; c.stroke(p); c.restore(); c.fillStyle = wash(c, [[0, a], [1, b]], 20, 10, 130, 150); c.fill(p); c.strokeStyle = '#f0f9cf'; c.lineWidth = 2.6; c.stroke(p); };
  wrapLeaf('M-4 60 C30 -4 96 -10 122 22 C104 60 70 96 40 164 L-10 160Z', '#e6f6bb', '#a7d07a'); wrapLeaf('M164 40 C120 30 84 66 66 110 C60 130 62 150 70 166 L170 160Z', '#daf0ac', '#8fc06a');
  c.strokeStyle = 'rgba(248,254,224,.85)'; c.lineCap = 'round'; for (const [x, y, X, Y] of [[14, 150, 100, 26], [84, 158, 142, 52]]) { c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + X) / 2 - 8, (y + Y) / 2 - 6, X, Y); c.stroke(); c.lineWidth = 1.5; for (let i = 1; i < 6; i++) for (const s of [-1, 1]) { const u = i / 6, a = mix(x, X, u) - 6 * u, b = mix(y, Y, u) - 4; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + s * 14, b - 12, a + s * 24 - 4, b - 30 - s * 8); c.stroke(); } } c.restore(); c.strokeStyle = '#41703a'; c.lineWidth = 2; c.beginPath(); c.arc(80, 80, 76, 0, TAU); c.stroke(); }));
// A floret: packed little buds (green) or a lumpy white curd.
const floret = white => once('breed-floret' + white, () => canvasOf(100, 100, 2, c => { const r = rng(white ? 6 : 4), o = []; for (let i = 0; i < 170; i++) { const a = i * 2.39996, d = Math.sqrt(i / 170) * 44; o.push([50 + Math.cos(a) * d, 50 + Math.sin(a) * d * .92, d / 44]); } c.fillStyle = white ? '#cfc08c' : '#234a26'; c.beginPath(); c.ellipse(50, 50, 45, 42, 0, 0, TAU); c.fill(); o.sort((a, b) => b[2] - a[2]);
  for (const [x, y, d] of o) { const q = (white ? 5.6 : 3.9) * (1 - d * .2) + r(), l = clamp(.5 + (50 - x) / 120 + (50 - y) / 90), g = c.createRadialGradient(x - q * .35, y - q * .4, .3, x, y, q), k = white ? ['#ffffff', '#fbf4dc', '#d8c995'] : ['#a9d57c', '#4f8a3f', '#1f4a27']; g.addColorStop(0, tint(k[1], k[0], l)); g.addColorStop(.6, tint(k[2], k[1], .25 + l * .75)); g.addColorStop(1, k[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); } }));
const buds = (c, white, x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; c.drawImage(floret(white), x - r, y - r, 2 * r, 2 * r); c.restore(); };
function stalk(c, a, b, w0, w1) { const n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, cx = Math.cos(n), sy = Math.sin(n), p = new Path2D(); p.moveTo(a[0] - cx * w0, a[1] - sy * w0); p.lineTo(b[0] - cx * w1, b[1] - sy * w1); p.lineTo(b[0] + cx * w1, b[1] + sy * w1); p.lineTo(a[0] + cx * w0, a[1] + sy * w0); p.closePath(); c.fillStyle = wash(c, [[0, '#dcefb0'], [.5, '#a9cc7e'], [1, '#6c9850']], a[0] - Math.abs(cx) * w0, 0, a[0] + Math.abs(cx) * w0 + .1, 0); c.fill(p); c.strokeStyle = '#4c7339'; c.lineWidth = 1.2; c.stroke(p); }
const MORPH = [
  (c, u, t) => { const y = mix(118, 128, u), R = mix(8, 41, u), hy = mix(98, 78, u); stalk(c, [90, 164], [90, y - 6], mix(3.6, 10, u), mix(3, 11, u));
    [-1.55, 1.5, -1.12, 1.1, -.72, .74, -.3, .34].forEach((a, i) => leaf(c, 'broad', 90, y, mix(62, 98, u) * (1 - .06 * (i % 2)), a + Math.sin(t + i) * .015, { dark: i < 4, w: mix(.62, 1, u) }));
    c.save(); c.translate(90, hy); c.scale(R / 76 * mix(.8, 1, u), R / 76 * mix(1.35, 1, u)); c.drawImage(head(), -80, -80, 160, 160); c.restore();
    [-1.05, 1.02, -.5, .52].forEach((a, i) => leaf(c, 'broad', 90 + a * 6, y + 10, mix(26, 60, u) * (i < 2 ? 1.08 : .82), a * 1.15 + Math.sin(t + i * 2) * .015, { w: mix(.7, 1.1, u) })); },
  (c, u, t) => { const S = [[0, 14, 90, 22], [-28, 34, 60, 34], [30, 40, 120, 34], [-38, 62, 40, 56], [40, 70, 140, 56], [-14, 50, 74, 52], [18, 58, 106, 52], [0, 34, 90, 44]], f = i => { const q = S[i]; return [mix(90 + q[0], q[2], u) + Math.sin(t + i) * .8 * (1 - u), mix(q[1], q[3], u)]; };
    leaf(c, 'lobed', 88, 136, 62, -1.05, { dark: 1 }); leaf(c, 'lobed', 92, 130, 60, 1.02, { dark: 1 }); stalk(c, [90, 166], [90, mix(56, 88, u)], mix(3.4, 17, u), mix(2.4, 15, u)); S.forEach((q, i) => stalk(c, [90 + (q[2] - 90) * .16 * u, mix(100 - i * 3, 108, u)], f(i), mix(1.6, 7.5, u), mix(1.2, 5, u)));
    S.forEach((q, i) => { const [x, y] = f(i), r = mix(6.5, 25, u); buds(c, 0, x, y, r); if (u < .5) fade(c, 1 - u * 2, () => { for (let j = 0; j < 4; j++) c.drawImage(flower(), x + Math.cos(j * 1.7 + i) * 6 - 5, y + Math.sin(j * 1.7 + i) * 5 - 5, 10, 10); }); }); },
  (c, u, t) => { const by = 160; stalk(c, [90, 168], [90, mix(70, 130, u)], mix(3.4, 12, u), mix(2.6, 14, u)); [-.62, .6, -.22, .25].forEach((a, i) => leaf(c, 'wrap', 90 + a * 24, by, mix(92, 158, u) * (i < 2 ? .94 : 1), a * mix(1.5, .5, u) + Math.sin(t + i) * .012, { dark: 1, w: mix(.7, 1, u) }));
    const S = [[0, 34, 0, -24], [-22, 48, -22, -12], [24, 52, 22, -13], [-30, 74, -26, 10], [30, 78, 26, 10], [-10, 60, -9, 0], [12, 66, 11, 2], [0, 82, 0, 24]]; S.forEach((q, i) => { const x = 90 + mix(q[0], q[2], u), y = mix(q[1], 76 + q[3], u); if (u < .75) fade(c, 1 - u / .75, () => stalk(c, [90, 104], [x, y], 1.8, 1.3)); const r = mix(6, 23, u); buds(c, 0, x, y, r, 1 - ramp(u, 0, .4)); buds(c, 1, x, y, r, ramp(u, 0, .4)); if (u < .4) fade(c, 1 - u * 2.5, () => { for (let j = 0; j < 4; j++) c.drawImage(flower(), x + Math.cos(j * 1.7 + i) * 6 - 5, y + Math.sin(j * 1.7 + i) * 5 - 5, 10, 10); }); });
    [-.78, .74, -.3].forEach((a, i) => leaf(c, 'wrap', 90 + a * 32, by + 3, mix(44, 104, u) * (i === 2 ? .82 : 1), a * mix(1.3, .42, u) + Math.sin(t + i * 2) * .012, { w: mix(.7, 1.05, u) })); },
  (c, u, t) => { plant(c, 90, 166, mix(5, 29, u), 158, 1, t, 4, .85); },
  (c, u, t) => { [[-.56, .8, 1], [.55, .8, 1], [-.3, .95, 1], [.32, .93, 0], [-.12, .98, 0], [.12, .86, 0]].forEach(([a, l, dark], i) => { const on = i < 3 ? 1 : ramp(u, (i - 3) * .2, .3), L = mix(78, 168, u) * l * on, rot = a * mix(1.5, .85, u) + Math.sin(t + i) * .015, x = 90 + a * 14; leaf(c, 'lobed', x, 167, L, rot, { dark, w: mix(1, 1.4, u), a: 1 - ramp(u, .3, .5) }); leaf(c, 'curly', x, 167, L, rot, { dark, w: mix(.7, 1, u), a: ramp(u, .15, .4) }); }); }
];
// Five generations, each a visible step up.
const steps = tau => { const q = clamp((tau - .45) / .68, 0, 5), n = Math.min(4, Math.floor(q)); return (n + smooth((q - n) / .72)) / 5; };

const WILD = [30, 49.5, 240, 473];
function route(part, j, from, R) { // dashed paths keep to the gaps between the cards
  const [x, y, w] = R; if (part === 0 || part === 2) return [from, [x, y + 126]]; const cx = x + w / 2; return part === 1 ? [from, [284, 206], [284, 300], [cx, 300], [cx, 294]] : [from, [284, 430], [284, 300], [cx, 300], [cx, 306]]; }
function along(p, u) { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let d = u * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i]) return lerp(p[i], p[i + 1], d / (L[i] || 1)); d -= L[i]; } return p[p.length - 1]; }
function family(c, s, t, data) {
  const { k, tau } = clock(s, t, 5), { VARS, PARTS, VCARD, VW, VH } = data; s.shown = k;
  if (k < 4) { const [a, b] = PARTS[k].at, x = WILD[0] + a * WILD[2], y = WILD[1] + b * WILD[3]; glow(c, x, y, 62 + 6 * Math.sin(t * 2.4), PARTS[k].col, .42); }
  photo(c, 'brassica_wild.png', 30, 36, 240, 500); text(c, P('野生甘藍（祖先）', 'Wild cabbage (ancestor)'), 152, 574, C.chalk, 22, 'center');
  VARS.forEach((v, i) => { const [x, y] = VCARD[i], on = k === 4 || v.part === k, col = PARTS[v.part].col, late = k === 1 && i === 2 ? .25 : 0; card(c, x, y, VW, VH, on, col);
    if (on && k < 4) { const T = tau - late, u = steps(T), a = ramp(T, 3.75, .6), q = clamp((T - .45) / .68, 0, 5), pop = q > 0 && q < 5 ? Math.sin(Math.min(1, mod(q) / .72) * Math.PI) : 0; glow(c, x + VW / 2, y + 96, 92, col, .1 + .14 * pop); fade(c, 1 - ramp(T, 3.95, .45), () => { c.translate(x + 10, y + 10); MORPH[i](c, u, t); }); photo(c, v.file, x + 10, y + 10, VW - 20, 170, a, mix(.95, 1, a)); }
    else { const pop = k === 4 ? Math.sin(clamp((tau - .2 - i * .4) / .7) * Math.PI) : 0; if (k === 4) glow(c, x + VW / 2, y + 96, 96, col, .12 + .3 * pop + .05 * Math.sin(t * 1.6 + i)); photo(c, v.file, x + 10, y + 10, VW - 20, 170, on ? 1 : .45, 1 + .05 * pop); }
    text(c, v.name, x + VW / 2, y + 212, on ? C.chalk : C.muted, 24, 'center');
    if (on) fade(c, k === 4 ? 1 : ramp(tau, 3.9 + late, .6), () => { const n = width(c, v.eat), pad = Math.min(26, VW - 10 - n); chip(c, v.eat, x + VW / 2 - (n + pad) / 2, y + 225, col, false, null, pad); }); });
  const all = k === 4; card(c, 720, 308, VW, VH, all, C.yellow); wrap(c, P('都是同一種植物：甘藍。不同的是「品種」，彼此可以互相交配。', 'All one species, Brassica oleracea. Only the variety differs, and they can interbreed.'), 735, 346, VW - 28, all ? C.yellow : C.muted, 22, 'left', 1.32);
  PARTS.forEach((p, i) => { const x = WILD[0] + p.at[0] * WILD[2], y = WILD[1] + p.at[1] * WILD[3], on = all || i === k;
    if (on && !all) VARS.forEach((v, j) => { if (v.part !== i) return; const w = route(i, j, [x + 13, y], [...VCARD[j], VW]); c.save(); c.lineDashOffset = -t * 18; stroke(c, w, rgba(p.col, .8), 2.5, [7, 6]); c.restore(); if (tau < 4) for (let g = 0; g < 5; g++) { const u = (tau - .1 - g * .68) / .62; if (u > 0 && u < 1) { const q = along(w, u); seedDot(c, q[0], q[1], 4.4); } } });
    if (on) { const u = mod(t * .8); c.strokeStyle = rgba(p.col, .9 * (1 - u)); c.lineWidth = 3; c.beginPath(); c.arc(x, y, 15 + u * 16, 0, TAU); c.stroke(); }
    c.fillStyle = on ? p.col : tint(p.col, '#24463b', .5); c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.stroke(); text(c, [String(i + 1), String(i + 1)], x, y + 8, C.ink, 22, 'center');
    if (on && !all) { const w = width(c, p.name) + 26; if (x + 22 + w <= 292) chip(c, p.name, x + 22, y - 18, p.col, true); else chip(c, p.name, x - w / 2, y + 20, p.col, true, [24, 292]); } });
}

// ── generation by generation ───────────────────────────────────────────────
const X0 = 196, DX = 86, TOP = 30, ROW = 136, BASE = g => TOP + g * ROW + 114, AT = j => X0 + j * DX;
const soil = (c, g, a) => fade(c, a, () => { const y = BASE(g), R = [X0 - 46, y - 4, DX * 5 + 92, 16]; layer(c, 'breed-soil' + g, R, q => { const r = rng(g + 2), p = new Path2D(); p.moveTo(R[0], y + 4); for (let x = R[0]; x <= R[0] + R[2]; x += 8) p.lineTo(x, y - 1 + Math.sin(x * .09 + g) * 1.2); p.lineTo(R[0] + R[2], y + 5); p.quadraticCurveTo(R[0] + R[2] - 8, y + 11, R[0] + R[2] - 24, y + 11); p.lineTo(R[0] + 24, y + 11); p.quadraticCurveTo(R[0] + 8, y + 11, R[0], y + 4); p.closePath(); q.fillStyle = wash(q, [[0, '#9a6d3f'], [.4, '#6b4626'], [1, '#3d2613']], 0, y - 2, 0, y + 11); q.fill(p); q.save(); q.clip(p); speckle(q, R[0], y - 2, R[2], 13, 240, ['rgba(230,190,130,.45)', 'rgba(30,16,6,.5)'], r, 1.7); q.restore(); }, 2); });
const best = G => G.map((r, j) => [r, j]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(q => q[1]);
// each kept plant sows three places in the next row
const SOW = m => [0, 1, 2].map(q => m * 3 + q);
function select(c, s, t, data) {
  const { k, tau } = clock(s, t, 4), { GENS, GEN_LABEL } = data; s.shown = k;
  const rule = P('育種的規則：每一代都留下莖最粗的 2 株，用它們的種子種出下一代。', 'The rule: each generation, keep the 2 plants with the thickest stems and sow their seeds for the next.'); let n = 0; c.save(); c.globalAlpha = 0; n = wrap(c, rule, 710, 58, 218, C.chalk, 22, 'left', 1.42); c.restore();
  c.beginPath(); c.roundRect(692, 24, 250, 24 + n * 31.3, 16); c.fillStyle = '#16332b'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2; c.stroke(); wrap(c, rule, 710, 58, 218, C.chalk, 22, 'left', 1.42);
  if (k < 3) soil(c, k + 1, ramp(tau, 3.2, .7));
  for (let g = 0; g <= k; g++) { const cur = g === k, T = cur ? tau : 99, base = BASE(g), pick = g < 3 ? best(GENS[g]) : [], keep = ramp(T, 1.7, .5), drop = ramp(T, 2.1, .6), f = clamp((T - 1.9) / .9), pod = clamp((T - 3.3) / .6);
    wrap(c, GEN_LABEL[g], 14, base - (width(c, GEN_LABEL[g]) > 126 ? 62 : 38), 126, cur ? C.yellow : C.muted, 22, 'left', 1.25); if (g === 3) for (let i = 0; i < 3; i++) { c.fillStyle = C.muted; c.beginPath(); c.arc(42, base - 116 + i * 11, 3, 0, TAU); c.fill(); }
    soil(c, g, 1); const order = GENS[g].map((r, j) => j).sort((a, b) => pick.includes(a) - pick.includes(b));
    order.forEach(j => { const r = GENS[g][j], x = AT(j), on = pick.includes(j), grow = clamp((T - .12 - j * .07) / 1.25), a = g < 3 && !on ? 1 - .62 * drop : 1;
      if (on) glow(c, x, base - 38, 58, C.yellow, .28 * keep);
      fade(c, a, () => { if (grow < .2) seedDot(c, x, base - 2, 3.6 * (1 - grow * 5)); const H = g === 3 ? 104 : 78, top = base - stemH(r) * mix(.25, 1, smooth(grow)); if (on) bolt(c, x, top + 6, 99 - stemH(r), f, pod, t, j); if (grow > 0) plant(c, x, base, r, H, grow, t, g * 6 + j, g === 3 ? .62 : 1);
        // a gauge under each plant: exactly as wide as the stem
        const q = ramp(T, 1.1 + j * .05, .4), w = r * q; if (q > 0) { stroke(c, [[x - w, base + 16], [x + w, base + 16]], C.ink, 6); stroke(c, [[x - w, base + 16], [x + w, base + 16]], C.cyan, 3); for (const d of [-w, w]) stroke(c, [[x + d, base + 11], [x + d, base + 21]], C.cyan, 2.4); } });
      if (on && keep > 0) fade(c, keep, () => { c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.ellipse(x, base - 40, 41, 46, 0, 0, TAU); c.stroke(); }); });
    if (cur && g < 3) { // pollen passes between the two kept plants, then their seeds are sown
      const [a, b] = pick.map(AT), y = base - 92; for (let i = 0; i < 8; i++) { const u = (T - 2.75 - i * .06) / .7; if (u <= 0 || u >= 1) continue; const q = i % 2 ? u : 1 - u; c.fillStyle = '#ffe34d'; c.strokeStyle = '#8a6410'; c.lineWidth = 1; c.beginPath(); c.arc(mix(a, b, smooth(q)), y - Math.sin(q * Math.PI) * 10 + Math.sin(i * 2) * 3, 3, 0, TAU); c.fill(); c.stroke(); }
      pick.forEach((j, m) => SOW(m).forEach((to, q) => { const u = clamp((T - 3.85 - q * .1 - m * .06) / .95); if (u <= 0) return; const e = smooth(u), x = mix(AT(j) + (q - 1) * 9, AT(to), e), y1 = BASE(g + 1) - 2, y = mix(base - 86, y1, u * u); seedDot(c, x, y); }));
      pick.forEach((j, m) => fade(c, keep, () => { const p = P('留下', 'Keep'), w = width(c, p) + 26; chip(c, p, AT(j) - w / 2, base + 27, C.yellow, true); }));
    }
  }
  if (k === 3) { const a = ramp(tau, 1.9, 1); glow(c, 818, 440, 120, '#c6e09a', .16 * a); photo(c, 'brassica_kohlrabi.png', 706, 330, 226, 210, a, mix(.92, 1, a)); fade(c, a, () => text(c, P('球莖甘藍', 'Kohlrabi'), 819, 574, C.yellow, 24, 'center')); }
}

root.BiotechArt.family = family;
root.BiotechArt.select = select;
}(window));
