/* Biotechnology · tab 1 "fermentation", both pictures redrawn, 2026-12-24.
 * BiotechArt.dough = the magnified dough; BiotechArt.foods = four foods and the microbe behind each one.
 * The teacher's Gemini pictures (bowls, bread, foods, yeast) are used exactly as supplied. Everything else is drawn here:
 * the dough with its starch grains, gas bubbles, bacteria, mould, milk protein and cabbage cells.
 * Every scene is a pure function of (state, elapsed seconds). Helpers come from immune_kit_1224_v1.js.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
root.BiotechArt = root.BiotechArt || {};
const { P, D, TAU, clamp, mix, mod, smooth, rgba, tint, rng, fade, once, canvasOf, layer, pic, closed, stroke, wash, glow, speckle, width, text, wrap, pill, arrow, clipBox, border } = K;
const C = K.C, AI = 'biotech_ai_1021/', SUGAR = '#f5c542', FUNGUS = C.orange;
// Same clock as the lesson: a chosen step is held, otherwise the steps loop, six seconds each.
function clock(s, t, n, per = 6) { const e = t - (s.start || 0); if (s.phase >= 0) return { k: s.phase, tau: Math.max(0, e) }; const q = mod(e, n * per); return { k: Math.floor(q / per) % n, tau: q % per }; }
const lerp = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

// ── molecules (same colours and shapes as the rest of the lesson) ──────────
const ball = (c, x, y, r, col) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, tint(col, '#ffffff', .25)); g.addColorStop(.72, col); g.addColorStop(1, tint(col, '#1b0f12', .4)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,18,16,.75)'; c.lineWidth = .9; c.stroke(); };
const MOL = {
  sugar: c => { const p = new Path2D(); for (let i = 0; i < 6; i++) { const q = i * TAU / 6 - Math.PI / 2; p[i ? 'lineTo' : 'moveTo'](20 + Math.cos(q) * 10, 20 + Math.sin(q) * 10); } p.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#5a3c0c'; c.lineWidth = 3.4; c.stroke(p); const g = c.createLinearGradient(12, 10, 28, 30); g.addColorStop(0, '#fff2ae'); g.addColorStop(.45, SUGAR); g.addColorStop(1, '#c78a17'); c.fillStyle = g; c.fill(p); c.strokeStyle = '#fff3a8'; c.lineWidth = 1.2; c.stroke(p); },
  co2: c => { ball(c, 10.5, 20, 5, '#f472b6'); ball(c, 29.5, 20, 5, '#f472b6'); ball(c, 20, 20, 6.5, '#7d8f88'); },
  alcohol: c => { ball(c, 12, 21, 5, '#7d8f88'); ball(c, 20, 18, 5, '#7d8f88'); ball(c, 32.6, 18.5, 3.1, '#f2ecd9'); ball(c, 28, 22, 4.8, '#f472b6'); },
  lactic: c => ball(c, 20, 20, 5, '#fb923c')
};
function mol(c, kind, x, y, s = 1, a = 1, rot = 0) { if (a <= .01) return; const im = once('ferm-' + kind, () => canvasOf(40, 40, 3, MOL[kind])), k = 40 * s; c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(im, -k / 2, -k / 2, k, k); c.restore(); }
// A name tag with the small picture of the thing it names.
function tag(c, kind, p, x, y, col, align = 'left') { const w = width(c, p) + 58; if (align === 'center') x -= w / 2; if (align === 'right') x -= w; c.save(); c.beginPath(); c.roundRect(x, y, w, 38, 19); c.fillStyle = 'rgba(11,26,21,.92)'; c.fill(); c.strokeStyle = rgba(col, .85); c.lineWidth = 2; c.stroke(); c.restore(); mol(c, kind, x + 26, y + 19, .95); text(c, p, x + 46, y + 27, col); }

// ── pictures ───────────────────────────────────────────────────────────────
function photo(c, file, x, y, w, h, a = 1) { const im = pic(AI + file); if (!im) return; const k = Math.min(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k; fade(c, a, () => c.drawImage(im, x + (w - W) / 2, y + (h - H) / 2, W, H)); }
// Yeast picture with a soft contact shadow, painted once. The picture itself is untouched.
function yeast(c, file, x, y, w, rot = 0, a = 1) {
  const im = pic(AI + file); if (!im) return; const W = im.naturalWidth, H = im.naturalHeight, q = 26;
  const s = once('ferm-' + file, () => canvasOf(W + q * 2, H + q * 2, 1, g => { g.shadowColor = 'rgba(58,32,10,.8)'; g.shadowBlur = 15; g.shadowOffsetX = 4; g.shadowOffsetY = 7; g.drawImage(im, q, q); }));
  fade(c, a, () => { c.translate(x, y); c.rotate(rot); c.scale(w / W, w / W); c.drawImage(s, -W / 2 - q, -H / 2 - q); });
}

// ── dough under the lens ───────────────────────────────────────────────────
const LENS = [40, 262, 560, 318];
// final centre and radius of each gas bubble, and when it starts to grow
const GAS = [[300, 350, 66, 0], [435, 328, 51, .35], [540, 500, 60, .2], [88, 520, 51, .5], [236, 516, 61, .15], [372, 542, 44, .6], [558, 352, 47, .45], [92, 312, 35, .7], [453, 522, 25, 1], [186, 298, 26, 1.1], [500, 414, 13, 1.3], [178, 478, 9, 1.4], [408, 402, 9, 1.4], [590, 424, 15, 1.2], [160, 562, 13, 1.4]];
const YEASTS = [
  { file: 'yeast_budding.png', a: [150, 366], b: [156, 404], w: 130, h: 115, cells: [[.18, .75], [.49, .5], [.78, .21]] },
  { file: 'yeast_single.png', a: [340, 484], b: [340, 460], w: 68, h: 72, cells: [[.5, .5]] },
  { file: 'yeast_pair.png', a: [492, 352], b: [452, 424], w: 92, h: 74, cells: [[.26, .33], [.66, .63]] }];
const CELLS = []; YEASTS.forEach((y, j) => y.cells.forEach(q => CELLS.push([j, q])));
// each cell sends its gas to these bubbles
const FEED = [[3, 4], [4, 9], [0, 9], [0, 5], [1, 0], [6, 2]];
const SUGARS = [[88, 300], [256, 420], [236, 296], [300, 336], [420, 296], [560, 440], [84, 512], [190, 480], [286, 380], [404, 440], [420, 392], [566, 330], [116, 536], [232, 544], [392, 336], [300, 552], [400, 556], [500, 496]];

function push(x, y, B, pad = 0) { // dough is squeezed aside by the gas; its area is kept
  let X = x, Y = y;
  for (const b of B) { if (b[2] < .5) continue; const dx = x - b[0], dy = y - b[1], d = Math.hypot(dx, dy) || .01, m = (Math.sqrt(d * d + b[2] * b[2]) - d) / d * clamp(1.4 - d / 230); X += dx * m; Y += dy * m; }
  for (let n = 0; n < 2; n++) for (const b of B) { if (b[2] < .5) continue; const dx = X - b[0], dy = Y - b[1], d = Math.hypot(dx, dy) || .01, r = b[2] + 2 + pad; if (d < r) { X = b[0] + dx / d * r; Y = b[1] + dy / d * r; } }
  return [X, Y];
}
const STARCH = (() => { const r = rng(33), o = []; for (let i = 0; i < 120; i++) { const big = i % 5 < 2; o.push([10 + r() * 620, 230 + r() * 380, big ? 13 + r() * 9 : 4 + r() * 5, r() * TAU, big ? 1 : 0, r()]); } return o.sort((a, b) => a[5] - b[5]); })();
// grains never touch a cell, so they cannot be mistaken for buds
for (let i = STARCH.length - 1; i >= 0; i--) if (CELLS.some(([j, q]) => { const y = YEASTS[j]; return Math.hypot(STARCH[i][0] - y.a[0] - (q[0] - .5) * y.w, STARCH[i][1] - y.a[1] - (q[1] - .5) * y.h) < 32 + STARCH[i][2] + (j === 1 ? 16 : 0); })) STARCH.splice(i, 1);
const PATCH = (() => { const r = rng(52), o = []; for (let i = 0; i < 20; i++) o.push([30 + r() * 580, 250 + r() * 340, 46 + r() * 54, i % 2]); return o; })();
const patch = l => once('ferm-patch' + l, () => canvasOf(100, 100, 1, c => glow(c, 50, 50, 50, l ? '#fff4d8' : '#7a4f22', .85)));
const starchSprite = baked => once('ferm-starch' + baked, () => canvasOf(80, 64, 1.6, c => {
  c.translate(40, 32); const p = closed(baked ? [[-34, 3], [-24, -21], [-2, -25], [21, -21], [34, -4], [27, 18], [4, 25], [-23, 21]] : [[-33, 0], [-23, -18], [0, -24], [23, -18], [33, 0], [23, 18], [0, 24], [-23, 18]]);
  c.fillStyle = 'rgba(70,40,14,.3)'; c.save(); c.translate(3, 5); c.fill(p); c.restore();
  const g = c.createRadialGradient(-11, -10, 2, 0, 0, 35); g.addColorStop(0, baked ? '#fff3d6' : '#fffaf0'); g.addColorStop(.5, baked ? '#f0d9a9' : '#efdfbd'); g.addColorStop(1, baked ? '#cda66a' : '#b8965f'); c.fillStyle = g; c.fill(p);
  c.save(); c.clip(p); if (!baked) for (const k of [.82, .62, .42]) { c.strokeStyle = 'rgba(134,98,52,.26)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-2, 0, 33 * k, 23 * k, 0, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-13, -12, 9, 3.4, -.4, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = baked ? 'rgba(150,108,56,.4)' : 'rgba(112,78,36,.6)'; c.lineWidth = 1.4; c.stroke(p);
}));
function paintGround(c, baked) {
  const [x, y, w, h] = LENS, r = rng(baked ? 6 : 5), g = c.createRadialGradient(x + w * .4, y + h * .35, 40, x + w * .5, y + h * .5, 380);
  (baked ? ['#f0d9ab', '#dcb87a', '#b27f43'] : ['#d3b07a', '#b98f56', '#7f5a2e']).forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(x, y, w, h);
  for (let i = 0; i < 46; i++) glow(c, x + r() * w, y + r() * h, 24 + r() * 52, i % 2 ? '#ffeec6' : '#6b431b', .15);
  speckle(c, x, y, w, h, baked ? 500 : 260, baked ? ['rgba(120,78,34,.3)', 'rgba(255,248,226,.55)'] : ['rgba(255,248,226,.32)', 'rgba(92,60,24,.25)'], r, 1.7);
}
// Gas pocket in soft dough: a clear cavity, darker toward the far edge, wet highlight.
const gasSprite = () => once('ferm-gas', () => canvasOf(200, 200, 1.4, c => { const g = c.createRadialGradient(118, 122, 6, 100, 100, 100); g.addColorStop(0, '#caa36a'); g.addColorStop(.55, '#9a713d'); g.addColorStop(.86, '#6c4a22'); g.addColorStop(1, '#4e3315'); c.fillStyle = g; c.beginPath(); c.arc(100, 100, 100, 0, TAU); c.fill(); glow(c, 132, 142, 54, '#ffe2a8', .42); c.strokeStyle = 'rgba(255,252,238,.8)'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.arc(100, 100, 80, 3.5, 4.35); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(100, 100, 80, 4.6, 4.72); c.stroke(); c.strokeStyle = 'rgba(255,240,205,.32)'; c.lineWidth = 4; c.beginPath(); c.arc(100, 100, 86, .35, 1.3); c.stroke(); }));
// The same pocket after baking: a dry hole with a crumbly back wall and small openings into its neighbours.
const holeSprite = v => once('ferm-hole' + v, () => canvasOf(200, 200, 1.4, c => { const r = rng(90 + v * 7), g = c.createRadialGradient(84, 78, 8, 100, 100, 102); g.addColorStop(0, '#6f451d'); g.addColorStop(.5, '#96662f'); g.addColorStop(.85, '#c79755'); g.addColorStop(1, '#e8c68c'); c.fillStyle = g; c.beginPath(); c.arc(100, 100, 100, 0, TAU); c.fill(); c.save(); c.clip(); for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 98; glow(c, 100 + Math.cos(a) * d, 100 + Math.sin(a) * d, 8 + r() * 16, i % 2 ? '#f0cd92' : '#563312', .22); }
  for (let i = 0; i < 6; i++) { const a = r() * TAU, d = 34 + r() * 40, x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d, q = 6 + r() * 11; c.fillStyle = 'rgba(62,34,12,.72)'; c.beginPath(); c.ellipse(x, y, q, q * .72, a, 0, TAU); c.fill(); c.strokeStyle = 'rgba(244,214,160,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, q, q * .72, a, .2, 2.8); c.stroke(); }
  const s = c.createLinearGradient(20, 10, 130, 150); s.addColorStop(0, 'rgba(48,24,6,.75)'); s.addColorStop(.6, 'rgba(48,24,6,0)'); c.fillStyle = s; c.fillRect(0, 0, 200, 200); c.restore(); }));

/* The whole magnified dough: one continuous mass, no threads (threads would look like mould). o: {knead 1→0, B bubbles, bake 0…1, tau, t} */
function matter(c, o) {
  const { B, bake, t } = o, any = B.some(b => b[2] > .5), A = 34 * o.knead;
  const flow = (x, y, pad) => { const q = any ? push(x, y, B, pad) : [x, y]; return A > .2 ? [q[0] + A * Math.sin(q[1] * .021 + o.tau * 2.1), q[1] + A * .55 * Math.sin(q[0] * .016 - o.tau * 1.7)] : q; };
  layer(c, 'ferm-ground', LENS, q => paintGround(q, 0), 1); fade(c, bake, () => layer(c, 'ferm-crumb', LENS, q => paintGround(q, 1), 1));
  const grain = part => STARCH.forEach((g, i) => { if ((g[5] < .5) !== part) return; const [x, y] = flow(g[0], g[1], g[2] * .55), s = g[2] * (1 + .22 * bake) / 33, live = 1 - bake; if (x < 20 || x > 620 || y < 240 || y > 600) return; c.save(); c.translate(x + Math.sin(t * .6 + i) * live, y + Math.cos(t * .5 + i * 2) * live); c.rotate(g[3]); c.scale(s, s * (g[4] ? 1 : 1.2)); const a = part ? .6 : .93; if (bake < 1) { c.globalAlpha = a * (1 - bake); c.drawImage(starchSprite(0), -40, -32, 80, 64); } if (bake > 0) { c.globalAlpha = a * bake * .8; c.drawImage(starchSprite(1), -40, -32, 80, 64); } c.restore(); });
  grain(true);
  // half-mixed flour and water: soft patches that the kneading smooths out into one continuous dough
  if (o.knead > .01) PATCH.forEach(([x, y, r, l]) => { const q = flow(x, y, 0); fade(c, .6 * o.knead, () => c.drawImage(patch(l), q[0] - r, q[1] - r * .7, 2 * r, 1.4 * r)); });
  grain(false);
  B.forEach((b, i) => { const r = b[2]; if (r < .8) return; const g = clamp(r / b[3]), sx = 1 + bake * [.09, -.06, .05, -.04][i % 4], w = mix(9, 3.6, g) * clamp(r / 8), rot = i * 1.3;
    c.save(); c.translate(b[0], b[1]); c.rotate(bake > 0 ? rot : 0); c.scale(sx, 1 / sx);
    if (bake < 1) for (const [z, al] of [[4.2, .16], [2.6, .2]]) { c.lineWidth = w * z; c.strokeStyle = `rgba(255,238,200,${al * (1 - bake)})`; c.beginPath(); c.arc(0, 0, r + w * z / 2, 0, TAU); c.stroke(); }
    c.lineWidth = w + 3; c.strokeStyle = 'rgba(82,48,16,.4)'; c.beginPath(); c.arc(0, 0, r + 1, 0, TAU); c.stroke(); c.lineWidth = w; c.strokeStyle = tint('#f3dfb4', '#fff0cf', bake); c.stroke();
    c.rotate(bake > 0 ? -rot : 0); if (bake < 1) { c.globalAlpha = 1 - smooth((bake - .5) * 2); c.drawImage(gasSprite(), -r, -r, 2 * r, 2 * r); } if (bake > 0) { c.globalAlpha = bake; c.drawImage(holeSprite(i % 3), -r, -r, 2 * r, 2 * r); } c.restore(); });
}
const gasAt = (tau, t, k) => GAS.map(([x, y, r, d], i) => { const g = k < 2 ? 0 : k === 3 ? 1 : 1 - Math.pow(1 - clamp((tau - .2 - d) / 3.4), 2.4), live = k === 3 ? 1 + .035 * smooth(tau / 1.8) : 1 + .013 * Math.sin(t * 1.1 + i * 1.7) * g; return [x + (k === 2 ? Math.sin(t * .7 + i) * g : 0), y + (k === 2 ? Math.cos(t * .6 + i * 2) * g : 0), r * g * live, r]; });

/* Yeast cells at work: k 0 kneading, 1 breaking down sugar, 2 blowing up the bubbles, 3 baking. */
function doughScene(c, k, tau, t) {
  const rise = k < 2 ? 0 : k === 2 ? smooth(tau / 4) : 1, bake = k === 3 ? smooth((tau - .5) / 3.4) : 0, knead = k === 0 ? 1 - smooth(tau / 3.8) : 0, B = gasAt(tau, t, k), live = 1 - bake;
  matter(c, { knead, B, bake, tau, t });
  const swirl = (x, y) => knead > .005 ? [x + 34 * knead * Math.sin(y * .021 + tau * 2.1), y + 19 * knead * Math.sin(x * .016 - tau * 1.7)] : [x, y];
  const Y = YEASTS.map((y, j) => { const [x, z] = lerp(y.a, y.b, rise), q = swirl(x, z); return [q[0] + Math.sin(t * .9 + j * 2) * 2 * live, q[1] + Math.cos(t * .8 + j) * 2 * live]; });
  const cellAt = i => { const [j, q] = CELLS[i], y = YEASTS[j]; return [Y[j][0] + (q[0] - .5) * y.w, Y[j][1] + (q[1] - .5) * y.h]; };
  // gas already inside the bubbles
  if (k >= 2) B.forEach(([x, y, r], i) => { const n = Math.min(6, Math.floor(r / 10)); for (let j = 0; j < n; j++) { const q = t * (.5 + .13 * j) + j * 2.2 + i; mol(c, 'co2', x + r * .56 * Math.cos(q), y + r * .54 * Math.sin(q * 1.27 + j), .74, k === 3 ? 1 - smooth(tau / 1.8) : 1, q * .6); } });
  // yeast; the lower cell grows a bud
  const bud = k === 0 ? 0 : k === 1 ? .62 * smooth((tau - .6) / 4.2) : k === 2 ? mix(.62, 1, smooth(tau / 4)) : 1, shrink = 1 - .1 * bake, dead = mix(1, .42, bake);
  YEASTS.forEach((y, j) => { const [x, z] = Y[j], rot = Math.sin(t * .5 + j * 2) * .035 * live;
    if (j === 1 && bud > .01) { const a = -.85, br = mix(6, 19, bud), d = 31 + br * .72; yeast(c, 'yeast_small.png', x + Math.cos(a) * d * shrink, z + Math.sin(a) * d * shrink, br * 2.25 * shrink, a + .6, dead); }
    yeast(c, y.file, x, z, y.w * shrink, rot, dead); });
  // free sugar; in steps 2 and 3 each one enters a cell, is split there, and the products leave
  if (k < 3) SUGARS.forEach(([x, y], i) => { const ci = i % 6, slot = Math.floor(i / 6), T = 6, t0 = .25 + ci * .22 + slot * 1.55, home = k === 2 ? push(x, y, B, 10) : swirl(x, y), hx = home[0] + 3 * Math.sin(t * 1.1 + i * 2), hy = home[1] + 3 * Math.cos(t + i * 1.4);
    if (k === 0 || tau < t0) { mol(c, 'sugar', hx, hy, .92, k === 2 && slot === 2 ? 1 - smooth(tau) : 1, Math.sin(t * .5 + i) * .4); return; }
    if (k === 2 && slot === 2) return;
    const q = mod(tau - t0, T), to = cellAt(ci);
    if (q < 1.35) { const u = smooth(q / 1.2), p = lerp([hx, hy], to, u); mol(c, 'sugar', p[0], p[1] - Math.sin(u * Math.PI) * 10, mix(.92, .72, u), 1 - smooth((q - 1.1) / .25), u * 2); }
    if (q > 1 && q < 1.9) glow(c, to[0], to[1], 26, '#ffd54a', .75 * Math.sin((q - 1) / .9 * Math.PI));
    if (q > 4.4) mol(c, 'sugar', hx, hy, .92, smooth((q - 4.4) / 1.2));
    if (q > 1.25 && q < 3.4) { const v = (q - 1.25) / 2.15, e = 1 - Math.pow(1 - v, 1.7);
      for (let m = 0; m < 2; m++) { if (k === 2) { const b = B[FEED[ci][m]], p = lerp(to, b, e); mol(c, 'co2', p[0] + Math.sin(v * 5 + i) * 6, p[1], .78, Math.min(1, v * 6) * (1 - smooth((v - .82) / .18)), v * 3 + m); continue; }
        const a = i * 1.7 + m * Math.PI, d = 14 + e * 62, b = a + Math.PI / 2, al = Math.min(1, v * 6) * (1 - smooth((v - .68) / .32));
        mol(c, 'co2', to[0] + Math.cos(a) * d, to[1] + Math.sin(a) * d * .85, .82, al, a + v); mol(c, 'alcohol', to[0] + Math.cos(b) * d * .9, to[1] + Math.sin(b) * d * .8, .82, al, Math.sin(v * 4 + i) * .5); } } });
  if (k === 3) { // heat from the oven, alcohol leaving with it
    const im = once('ferm-heat', () => canvasOf(LENS[2], LENS[3], .5, q => { const w = LENS[2], h = LENS[3]; for (const [x0, y0, x1, y1, a] of [[0, 0, 74, 0, .5], [w, 0, w - 74, 0, .5], [0, 0, 0, 60, .5], [0, h, 0, h - 96, .75]]) { q.fillStyle = wash(q, [[0, `rgba(255,118,32,${a})`], [1, 'rgba(255,118,32,0)']], x0, y0, x1, y1); q.fillRect(0, 0, w, h); } }));
    fade(c, smooth(tau / 1.2) * (.8 + .16 * Math.sin(t * 2.2)), () => c.drawImage(im, ...LENS));
    for (let i = 0; i < 9; i++) { const p = mod(tau * .27 - .16 + i * .377), on = smooth((tau - .5 - i * .1) / .8); mol(c, 'alcohol', 82 + mod(i * 211, 480) + 10 * Math.sin(p * 8 + i), 556 - p * 300, .88, on * Math.min(1, p * 6) * (1 - smooth((p - .72) / .28)), Math.sin(t + i) * .4); }
  }
}

const FX = [50, 370, 690], FY = 28, FW = 220, FH = 156, CARD = 200;
function card(c, x, y, w, h, on) { c.beginPath(); c.roundRect(x, y, w, h, 14); c.fillStyle = on ? 'rgba(253,224,71,.12)' : 'rgba(11,26,21,.45)'; c.fill(); if (on) glow(c, x + w / 2, y + h * .45, w * .46, '#fff0a0', .13); c.beginPath(); c.roundRect(x, y, w, h, 14); c.strokeStyle = on ? C.yellow : '#47675d'; c.lineWidth = on ? 3 : 2; c.stroke(); }
// The cone of light from a picture to its enlargement.
function beam(c, x0, x1, y0, R) { c.save(); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(R[0] + R[2] - 14, R[1]); c.lineTo(R[0] + 14, R[1]); c.closePath(); c.fillStyle = 'rgba(253,224,71,.1)'; c.fill(); c.restore(); stroke(c, [[x0, y0], [R[0] + 14, R[1]]], rgba(C.yellow, .65), 2, [7, 6]); stroke(c, [[x1, y0], [R[0] + R[2] - 14, R[1]]], rgba(C.yellow, .65), 2, [7, 6]); }
function dough(c, s, t, data) {
  const { k, tau } = clock(s, t, 4); s.shown = k; const FR = data.FRAMES, rise = k < 2 ? 0 : k === 2 ? smooth(tau / 4) : 1, on = k < 2 ? 0 : k - 1;
  FR.forEach((f, i) => { const x = FX[i], act = i === on, past = i < on, a = past || act ? 1 : .32; card(c, x, FY, FW, CARD, act);
    if (i === 1 && k === 2) { photo(c, 'dough_bowl.png', x + 10, FY + 8, FW - 20, FH - 8, 1 - smooth((rise - .55) / .45)); photo(c, f.file, x + 10, FY + 8, FW - 20, FH - 8, rise); }
    else photo(c, f.file, x + 10, FY + 8, FW - 20, FH - 8, i === 2 && k === 3 ? mix(.32, 1, smooth(tau / 3.6)) : a);
    text(c, f.name, x + FW / 2, FY + FH + 31, act ? C.yellow : rgba(C.chalk, act || past ? 1 : .55), 22, 'center');
    if (i < 2) { arrow(c, x + FW + 12, FY + 78, x + FW + 88, FY + 78, (i === 0 && k === 2) || (i === 1 && k === 3) ? C.yellow : '#b9cbbd', 3.4); text(c, i ? P('烘烤', 'Bake') : P('發酵', 'Rise'), x + FW + 50, FY + 62, C.muted, 22, 'center'); } });
  beam(c, FX[on] + 24, FX[on] + FW - 24, FY + CARD, LENS);
  clipBox(c, LENS, 18, () => { doughScene(c, k, tau, t); layer(c, 'ferm-edge', LENS, vignette(LENS), .5);
    if (k < 2) pill(c, P('酵母菌', 'Yeast'), 64, 446, C.chalk, { to: knd(tau, k, 146, 384), lim: [52, 588] });
    if (k === 0) { const q = knd(tau, k, SUGARS[3][0], SUGARS[3][1]); pill(c, P('醣', 'Sugar'), 346, 372, SUGAR, { to: q, lim: [52, 588] }); }
    if (k === 2) fade(c, smooth((tau - 1.4) / .7), () => pill(c, P('二氧化碳的氣泡', 'CO₂ bubbles'), 300, 270, C.chalk, { align: 'center', to: [300, 330], lim: [52, 588] }));
    if (k === 3) { fade(c, smooth((tau - .9) / .7), () => pill(c, P('酒精揮發', 'Alcohol evaporates'), 588, 270, C.chalk, { align: 'right', lim: [52, 588] })); fade(c, smooth((tau - 2.8) / .7), () => pill(c, P('留下的孔洞', 'Holes left behind'), 52, 536, '#f7ead0', { to: [240, 512], lim: [52, 588] })); }
    if (k === 3) { const p = P('高溫烘烤', 'Oven heat'), w = width(c, p) + 28; c.beginPath(); c.roundRect(588 - w, 536, w, 36, 18); c.fillStyle = C.orange; c.fill(); c.strokeStyle = C.chalk; c.lineWidth = 2; c.stroke(); text(c, p, 588 - w / 2, 562, C.ink, 22, 'center'); }
  }); border(c, LENS, 18, 'rgba(242,236,217,.8)', 3);
  legend(c, k, t);
}
const knd = (tau, k, x, y) => { const a = k === 0 ? 1 - smooth(tau / 3.8) : 0; return [x + 34 * a * Math.sin(y * .021 + tau * 2.1), y + 19 * a * Math.sin(x * .016 - tau * 1.7)]; };
const vignette = R => q => { const g = q.createRadialGradient(R[0] + R[2] / 2, R[1] + R[3] / 2, R[3] * .45, R[0] + R[2] / 2, R[1] + R[3] / 2, R[2] * .62); g.addColorStop(0, 'rgba(24,12,2,0)'); g.addColorStop(1, 'rgba(24,12,2,.42)'); q.fillStyle = g; q.fillRect(...R); };
function panel(c, x, y, w, h) { c.beginPath(); c.roundRect(x, y, w, h, 16); c.fillStyle = '#16332b'; c.fill(); c.strokeStyle = '#47675d'; c.lineWidth = 2; c.stroke(); }
function legend(c, k, t) {
  const y0 = LENS[1], hi = [[0, 1], [0, 1, 2, 3], [2], [3]][k]; panel(c, 620, y0, 310, LENS[3]); text(c, P('發酵作用', 'Fermentation'), 775, y0 + 36, C.yellow, 24, 'center');
  const row = (i, y, p, icon) => { const on = hi.includes(i); if (on) { c.beginPath(); c.roundRect(630, y - 28, 290, 42, 10); c.fillStyle = 'rgba(253,224,71,.14)'; c.fill(); } icon(664, y - 8, on ? 1.12 + .08 * Math.sin(t * 2.4 + i) : 1); text(c, p, 700, y, C.chalk); };
  row(0, y0 + 82, P('酵母菌（真菌）', 'Yeast (a fungus)'), (x, y, s) => { const w = 34 * s; photo(c, 'yeast_single.png', x - w / 2, y - w / 2, w, w); });
  row(1, y0 + 128, P('醣', 'Sugar'), (x, y, s) => mol(c, 'sugar', x, y, s)); arrow(c, 664, y0 + 146, 664, y0 + 178, C.muted, 3); text(c, P('分解', 'broken down'), 700, y0 + 168, C.muted);
  row(2, y0 + 210, P('二氧化碳', 'Carbon dioxide'), (x, y, s) => mol(c, 'co2', x, y, s)); row(3, y0 + 256, P('酒精', 'Alcohol'), (x, y, s) => mol(c, 'alcohol', x, y, s));
  text(c, P('＋ 能量（給酵母菌用）', '+ energy for the yeast'), 775, y0 + 300, C.muted, 22, 'center');
}

// ── fermented foods ────────────────────────────────────────────────────────
const VIEW = [24, 276, 364, 308];

/* Koji mould (Aspergillus oryzae): threads with cross-walls creep over soybean and wheat; upright stalks without
 * cross-walls swell at the tip, and flask-shaped cells on the swelling push out chains of round spores. */
const HYPHA = [ // [start time, duration, width, points]
  [0, 1.9, 7, [[10, 520], [70, 508], [130, 520], [195, 506], [262, 520], [330, 508], [400, 516]]], [.3, 1.7, 6, [[400, 552], [330, 542], [268, 556], [200, 540], [140, 552], [84, 540], [16, 558]]],
  [.7, 1.2, 5, [[130, 520], [160, 536], [196, 562], [240, 572], [290, 592]]], [.9, 1.1, 5, [[262, 520], [286, 534], [318, 566], [360, 574], [400, 592]]], [.8, 1.2, 4.6, [[70, 508], [96, 524], [104, 560], [130, 592]]], [1.1, 1, 4.4, [[195, 506], [226, 496], [252, 500], [284, 492], [310, 496]]], [1, 1, 4.2, [[330, 542], [352, 528], [380, 532], [400, 526]]]];
const HEADS = [[118, 517, 104, 391, 1, 0], [222, 509, 226, 367, 1.12, .25], [322, 510, 330, 436, .86, .5]];
const SPRAY = (() => { const n = 58, o = []; for (let i = 0; i < n; i++) { const z = 1 - 1.75 * (i + .5) / n, r = Math.sqrt(1 - z * z), a = i * 2.39996; o.push([Math.cos(a) * r, Math.sin(a) * r, z, 5 + i % 3]); } return o.filter(q => !(q[1] > .75)).sort((a, b) => a[2] - b[2]); })();
const spore = ripe => once('ferm-spore' + ripe, () => canvasOf(20, 20, 2, c => { const g = c.createRadialGradient(7, 6, .5, 10, 10, 9.4), q = [['#ffffff', '#efeede', '#a5a68a'], ['#fbffd0', '#c3d45c', '#66782a']][ripe]; q.forEach((k, i) => g.addColorStop([0, .45, 1][i], k)); c.fillStyle = g; c.beginPath(); c.arc(10, 10, 9, 0, TAU); c.fill(); c.strokeStyle = ripe ? '#4b5a1c' : '#84856c'; c.lineWidth = 1.2; c.stroke(); }));
// g: 0…1 vesicle, then flasks, then chains; drawn from the far side to the near side
function paintHead(c, g) {
  const v = 15.5 * smooth(g / .28), f = smooth((g - .24) / .2), n = clamp((g - .38) / .62), ripe = smooth((g - .55) / .4);
  const arm = ([x, y, z, len]) => { const r0 = v * .93, r1 = v + 8 * f; if (f > 0) { stroke(c, [[x * r0, y * r0], [x * r1, y * r1]], '#8d8f63', 5); stroke(c, [[x * r0, y * r0], [x * r1, y * r1]], '#f0eecb', 3.2); }
    const m = n * len; for (let j = 0; j < m; j++) { const a = clamp(m - j), d = r1 + 2.4 + (m - j - .5) * 5.1, s = 3.3 * a * mix(.8, 1.05, (z + 1) / 2), bend = (m - j) * (m - j) * .16, X = x * d + bend * (x > 0 ? .5 : -.5), Y = y * d + bend; for (const [k, al] of [[0, 1 - ripe], [1, ripe]]) if (al > .01) { c.globalAlpha = k ? al : 1; c.drawImage(spore(k), X - s, Y - s, 2 * s, 2 * s); } c.globalAlpha = 1; } };
  SPRAY.filter(q => q[2] < 0).forEach(arm);
  if (v > .5) { const h = c.createRadialGradient(-v * .3, -v * .4, 1, 0, 0, v); h.addColorStop(0, '#fffff0'); h.addColorStop(.5, '#dfe3a4'); h.addColorStop(1, '#8c9450'); c.fillStyle = h; c.beginPath(); c.arc(0, 0, v, 0, TAU); c.fill(); c.strokeStyle = '#6c7438'; c.lineWidth = 1.3; c.stroke(); }
  SPRAY.filter(q => q[2] >= 0).forEach(arm);
}
const fullHead = () => once('ferm-head', () => canvasOf(150, 150, 2, c => { c.translate(75, 75); paintHead(c, 1); }));
function curve(pts, u) { const n = pts.length - 1, e = clamp(u) * n, i = Math.min(n - 1, Math.floor(e)), f = e - i, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], g = pts[Math.min(n, i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * d[k] - g[k]) * f * f + (3 * b[k] - a[k] - 3 * d[k] + g[k]) * f * f * f)); }
function thread(c, pts, u, w, wall) { // a hypha grown to the fraction u, with cross-walls
  if (u <= .01) return; const m = Math.max(2, Math.ceil(u * 40)), q = []; for (let i = 0; i <= m; i++) q.push(curve(pts, u * i / m));
  stroke(c, q.map(([x, y]) => [x + 2, y + 4]), 'rgba(20,12,4,.4)', w + 2); stroke(c, q, '#7f7a56', w + 1.8); stroke(c, q, '#dcd6b4', w); stroke(c, q.map(([x, y]) => [x - .5, y - w * .2]), 'rgba(255,255,244,.85)', w * .34);
  if (wall) { c.strokeStyle = 'rgba(94,88,54,.9)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 1; i < wall; i++) { const a = i / wall; if (a > u - .05) break; const [x, y] = curve(pts, a), [X, Y] = curve(pts, a + .01), d = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / d * w * .5, ny = (X - x) / d * w * .5; c.moveTo(x + nx, y + ny); c.lineTo(x - nx, y - ny); } c.stroke(); }
  if (u < .99) { const e = q[m]; glow(c, e[0], e[1], w * 1.8, '#fffbe0', .8); }
}
function paintKojiBack(c) {
  const [x, y, w, h] = VIEW, r = rng(14); c.fillStyle = wash(c, [[0, '#0f2a2b'], [.6, '#1d4540'], [1, '#2e4a35']], 0, y, 0, y + h); c.fillRect(x, y, w, h); glow(c, 250, 350, 190, '#78c0a0', .24);
  // out-of-focus colonies behind
  for (const [a, b, s] of [[60, 432, .5], [172, 420, .42], [282, 414, .46], [372, 384, .52]]) { stroke(c, [[a, b], [a + 4, 500]], 'rgba(190,205,160,.22)', 4); glow(c, a, b, 34 * s * 1.7, '#c3d45c', .42); glow(c, a, b, 20 * s, '#e6f0a8', .4); }
  // soybean and wheat: plump cells packed with protein bodies and starch grains
  const top = q => 494 + Math.sin(q * .03) * 5; c.fillStyle = wash(c, [[0, '#c69a58'], [.35, '#95662f'], [1, '#4f3014']], 0, 488, 0, 584); c.fill(K.area(top, () => 590, x, x + w)); c.save(); c.clip(K.area(top, () => 590, x, x + w));
  for (let j = 0; j < 4; j++) for (let i = -1; i < 9; i++) { const X = x + (i + .5 + (j % 2) * .5) * 48, Y = 510 + j * 27, q = () => (r() - .5) * 5; K.cell(c, [[X - 22, Y + q()], [X - 14, Y - 12 + q()], [X + 13, Y - 12 + q()], [X + 22, Y + q()], [X + 14, Y + 12 + q()], [X - 13, Y + 12 + q()]], { light: '#e8c88c', mid: '#bd8c4c', dark: '#744a20', edge: '#4a2c10', rim: '#edd3a0', wall: 1.6, inside: (k, a, b) => { for (let n = 0; n < 9; n++) { const px = a + (r() - .5) * 36, py = b + (r() - .5) * 17, s = 2 + r() * 2.6; k.fillStyle = n % 3 ? '#f7e8c4' : '#d9a765'; k.beginPath(); k.arc(px, py, s, 0, TAU); k.fill(); k.strokeStyle = 'rgba(90,56,20,.4)'; k.lineWidth = .7; k.stroke(); } } }); }
  c.restore();
}
function koji(c, tau, t) {
  layer(c, 'ferm-koji', VIEW, paintKojiBack);
  // the food goes soft and dark where the threads have been at work
  fade(c, .42 * smooth((tau - 1) / 3.5), () => layer(c, 'ferm-soft', VIEW, q => { for (const [x, y, r] of [[70, 520, 50], [150, 545, 66], [240, 525, 62], [330, 550, 66], [200, 575, 60]]) glow(q, x, y, r, '#5a2410', .75); }, .5));
  HYPHA.forEach(([a, d, w, pts], i) => thread(c, pts, smooth((tau - a) / d), w, i < 2 ? 13 : 6));
  HEADS.forEach(([x0, y0, x1, y1, s, late], i) => { const g = smooth((tau - 1.3 - late) / 1.4), sway = Math.sin(t * .8 + i * 1.9) * 3 * g, h = clamp((tau - 2.3 - late) / 2.1); if (g < .01) return;
    thread(c, [[x0, y0], [mix(x0, x1, .3) - 3, mix(y0, y1, .35)], [mix(x0, x1, .7) + sway * .4, mix(y0, y1, .7)], [x1 + sway, y1]], g, 6 * s, 0);
    const X = x1 + sway, Y = y1; if (h > 0) { c.save(); c.translate(X, Y); c.rotate(sway * .012); c.scale(s, s); if (h >= 1) c.drawImage(fullHead(), -75, -75, 150, 150); else paintHead(c, h); c.restore(); } });
  // ripe spores drift away
  for (let i = 0; i < 9; i++) { const H = HEADS[i % 3], p = mod(tau * .16 + i * .37), on = smooth((tau - 4.4) / 1), a = -2.6 + (i * 1.37) % 2, r = 44 * H[4]; c.save(); c.globalAlpha = on * Math.min(1, p * 8) * (1 - smooth((p - .75) / .25)); const X = H[2] + Math.cos(a) * r + p * 46 + Math.sin(t * 1.2 + i) * 4, Y = H[3] + Math.sin(a) * r * .8 - p * 30 + p * p * 34; c.drawImage(spore(1), X - 3.6, Y - 3.6, 7.2, 7.2); c.restore(); }
  const a = smooth((tau - 3.6) / .8); fade(c, smooth((tau - 1) / .7), () => pill(c, P('菌絲', 'Hyphae'), 32, 540, '#f0ead0', { to: [146, 517], lim: [32, 380] })); fade(c, a, () => pill(c, P('孢子', 'Spores'), 380, 284, '#d9e77a', { align: 'right', to: [262, 354], lim: [32, 380] }));
}

/* Rod-shaped bacterium: thick wall, cytoplasm with ribosomes, a loose tangle of DNA, no nucleus.
 * d: 0…1 pinches the middle until two rods lie end to end. */
function rodCell(c, L, W, d, seed) {
  const h = W / 2, l = L / 2, n = h * (1 - d), e = Math.min(h * 1.1, l * .5), p = new Path2D(); // e = half-length of the pinched zone
  p.moveTo(-l + h, -h); if (d > .01) { p.lineTo(-e, -h); p.bezierCurveTo(-e * .4, -h, -e * .12, -n - (h - n) * .35, 0, -n); p.bezierCurveTo(e * .12, -n - (h - n) * .35, e * .4, -h, e, -h); } p.lineTo(l - h, -h); p.arc(l - h, 0, h, -Math.PI / 2, Math.PI / 2); if (d > .01) { p.lineTo(e, h); p.bezierCurveTo(e * .4, h, e * .12, n + (h - n) * .35, 0, n); p.bezierCurveTo(-e * .12, n + (h - n) * .35, -e * .4, h, -e, h); } p.lineTo(-l + h, h); p.arc(-l + h, 0, h, Math.PI / 2, Math.PI * 1.5); p.closePath();
  c.save(); c.translate(1.5, 4); c.fillStyle = 'rgba(12,10,30,.35)'; c.fill(p); c.restore();
  c.fillStyle = once('ferm-rodfill', () => wash(c, [[0, '#d9ccff'], [.26, '#f3eeff'], [.55, '#a991ec'], [1, '#5a3fa8']], 0, -h, 0, h)); c.fill(p);
  const r = rng(seed), gap = smooth((d + .35) / .8); c.save(); c.clip(p); for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? 'rgba(64,38,140,.5)' : 'rgba(255,255,255,.5)'; c.beginPath(); c.arc((r() - .5) * L * .9, (r() - .5) * W * .8, 1, 0, TAU); c.fill(); }
  // DNA copied, then one share to each half
  for (const s of [-1, 1]) { const cx = s * L * .24 * gap, w = L * mix(.23, .15, gap); c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = cx + (u - .5) * 2 * w + Math.sin(u * 23 + seed) * w * .2, y = Math.sin(u * 17 + seed * 1.3) * W * .19 + Math.sin(u * 31 + seed) * W * .06; c[i ? 'lineTo' : 'moveTo'](x, y); } c.strokeStyle = 'rgba(66,34,140,.6)'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); }
  c.restore(); c.strokeStyle = '#3f2b80'; c.lineWidth = 3; c.stroke(p); c.strokeStyle = '#e6deff'; c.lineWidth = 1.2; c.stroke(p);
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-l + h, -h * .5); c.lineTo(-e * .9, -h * .5); c.moveTo(e * .9, -h * .5); c.lineTo(l - h * 1.4, -h * .5); c.stroke();
}
// Chains grow and divide once during the step. Each entry: x, y, angle, bend, first cell count, start of growth.
function chains(c, list, tau, t) {
  const W = 22, spots = []; list.forEach(([x, y, rot, bend, n, late], ci) => { const u = [], len = []; for (let i = 0; i < n; i++) { const q = clamp((tau - .3 - late - i * .25) / 3.5); u.push(q); len.push(mix(42, 80, smooth(q / .75))); } const all = len.reduce((a, b) => a + b, 0) + (n - 1) * 1;
    c.save(); c.translate(x + Math.sin(t * .8 + ci * 2) * 2.4, y + Math.cos(t * .7 + ci) * 2.4); c.rotate(rot + Math.sin(t * .6 + ci * 1.7) * .035); const M = Math.cos(rot), S = Math.sin(rot); let at = -all / 2;
    for (let i = 0; i < n; i++) { const m = at + len[i] / 2, py = bend * m * m / 1000; c.save(); c.translate(m, py); c.rotate(Math.atan(bend * m / 500)); rodCell(c, len[i], W, smooth((u[i] - .5) / .5) * .97, ci * 11 + i * 5 + 1); c.restore(); spots.push([x + m * M - py * S, y + m * S + py * M]); at += len[i] + 1; } c.restore(); });
  return spots;
}
// Sugar goes in, is split, two lactic acids come out.
function sour(c, spots, tau, t, R) { const r = rng(61); for (let i = 0; i < 12; i++) { const hx = R[0] + 20 + r() * (R[2] - 40), hy = R[1] + 20 + r() * (R[3] - 40), to = spots[i % spots.length], T = 5.4, t0 = .2 + (i * .43) % 4.2, X = hx + Math.sin(t + i) * 3, Y = hy + Math.cos(t * .9 + i * 2) * 3; if (tau < t0) { mol(c, 'sugar', X, Y, .85); continue; } const q = mod(tau - t0, T);
    if (q < 1.35) { const u = smooth(q / 1.2), p = lerp([X, Y], to, u); mol(c, 'sugar', p[0], p[1], mix(.85, .6, u), 1 - smooth((q - 1.1) / .25), u * 2); } if (q > 1 && q < 1.8) glow(c, to[0], to[1], 22, '#ffd54a', .7 * Math.sin((q - 1) / .8 * Math.PI)); if (q > 4.2) mol(c, 'sugar', X, Y, .85, smooth((q - 4.2) / 1.1));
    if (q > 1.25 && q < 4.6) { const v = (q - 1.25) / 3.35, e = 1 - Math.pow(1 - v, 1.8); for (const m of [0, 1]) { const a = i * 2.1 + m * 2.6; mol(c, 'lactic', to[0] + Math.cos(a) * (12 + e * 60), to[1] + Math.sin(a) * (12 + e * 60), .95, Math.min(1, v * 6) * (1 - smooth((v - .7) / .3))); } } } }

// When milk sours its protein grains gather into separate soft lumps. No strands: strands would look like mould threads.
const LUMP = (() => { const r = rng(46), o = []; for (let n = 0; n < 900 && o.length < 30; n++) { const q = [18 + r() * 376, 270 + r() * 320, 15 + r() * 12]; if (o.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > p[2] + q[2] + 13)) o.push(q); } return o; })();
const MICELLE = (() => { const r = rng(72), o = []; LUMP.forEach(([x, y, R]) => { const n = Math.round(R * R / 17); for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / n) * R, b = [x + Math.cos(a) * d + (r() - .5) * 5, y + Math.sin(a) * d * .88 + (r() - .5) * 5], from = [b[0] + (r() - .5) * 120, b[1] + (r() - .5) * 120]; o.push([from, b, 3 + r() * 3.6, r() * 1.4, r() * TAU]); } }); return o; })();
const micelle = () => once('ferm-micelle', () => canvasOf(20, 20, 2, c => { const g = c.createRadialGradient(7, 6, .5, 10, 10, 9.5); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f3ead2'); g.addColorStop(1, '#b6a67e'); c.fillStyle = g; c.beginPath(); c.arc(10, 10, 9, 0, TAU); c.fill(); }));
// Milk: protein specks float freely, then gather into lumps as the milk turns sour.
function yogurt(c, tau, t) {
  layer(c, 'ferm-whey', VIEW, q => { const g = q.createRadialGradient(190, 390, 20, 206, 430, 260); g.addColorStop(0, '#8d9f8a'); g.addColorStop(.6, '#66806f'); g.addColorStop(1, '#3a5449'); q.fillStyle = g; q.fillRect(...VIEW); const r = rng(9); for (let i = 0; i < 40; i++) glow(q, 24 + r() * 364, 276 + r() * 308, 20 + r() * 40, i % 2 ? '#fff8e2' : '#1c3a30', .12); }, 1);
  fade(c, .34 * (1 - smooth((tau - .8) / 3.4)), () => { c.fillStyle = '#fffaf0'; c.fillRect(...VIEW); });
  fade(c, smooth((tau - 1.9) / 2.6), () => layer(c, 'ferm-curd', VIEW, q => LUMP.forEach(([x, y, R]) => { glow(q, x + 3, y + 7, R * 1.5, '#16281f', .5); glow(q, x, y, R * 1.45, '#f6ecd0', .85); }), 1));
  const im = micelle(); MICELLE.forEach(([a, b, r, d, ph]) => { const u = smooth((tau - .7 - d) / 2.6), j = mix(4.5, .8, u), x = mix(a[0], b[0], u) + Math.sin(t * 1.3 + ph) * j, y = mix(a[1], b[1], u) + Math.cos(t * 1.1 + ph * 3) * j, s = r * mix(.72, 1.12, u); c.drawImage(im, x - s, y - s, 2 * s, 2 * s); });
  const spots = chains(c, [[118, 368, -.55, 1.1, 2, 0], [288, 366, .5, -1.2, 1, .3], [262, 468, -.22, .9, 2, .15], [96, 494, .75, 0, 1, .5]], tau, t); sour(c, spots, tau, t, VIEW); sourTags(c);
}
function sourTags(c) { tag(c, 'sugar', P('醣', 'Sugar'), 32, 284, SUGAR); tag(c, 'lactic', P('乳酸', 'Lactic acid'), 380, 538, C.orange, 'right'); }
// Cabbage in brine: thick-walled plant cells above and below, bacteria in the salty juice between them.
function paintCabbage(c, sourd) {
  const r = rng(28); c.fillStyle = wash(c, sourd ? [[0, '#7c8a4c'], [.5, '#a3a665'], [1, '#6d7238']] : [[0, '#3f7a5c'], [.5, '#6aa587'], [1, '#33694c']], 0, 276, 0, 584); c.fillRect(...VIEW); for (let i = 0; i < 26; i++) glow(c, 24 + r() * 364, 350 + r() * 160, 14 + r() * 30, '#f4ffe0', .1);
  const q = sourd ? { light: '#f4efb0', mid: '#cfc768', dark: '#8a8432' } : { light: '#d9f7b0', mid: '#93cf6c', dark: '#3f7f3c' };
  for (const [y0, dir, n] of [[338, -1, 2], [524, 1, 2]]) for (let j = n - 1; j >= 0; j--) for (let i = -1; i < 6; i++) { const X = 24 + (i + .5 + (j % 2) * .5) * 76 + (r() - .5) * 8, Y = y0 + dir * j * 52, e = () => (r() - .5) * 7, w = 37, h = 25, wall = closed([[X - w, Y + e()], [X - w * .78, Y - h + e()], [X, Y - h - 2 + e()], [X + w * .78, Y - h + e()], [X + w, Y + e()], [X + w * .78, Y + h + e()], [X, Y + h + 2 + e()], [X - w * .78, Y + h + e()]]);
    c.save(); c.translate(2, 4); c.fillStyle = 'rgba(14,34,20,.35)'; c.fill(wall); c.restore(); c.fillStyle = sourd ? '#e6dfa0' : '#cfeab4'; c.fill(wall); c.strokeStyle = sourd ? '#6e6a2a' : '#2f6034'; c.lineWidth = 5.4; c.stroke(wall); c.strokeStyle = sourd ? '#f8f3c6' : '#e6f8cf'; c.lineWidth = 3; c.stroke(wall);
    // the living part has shrunk away from the wall: salt draws the water out
    const m = sourd ? .7 : .82, b = closed([0, 1, 2, 3, 4, 5, 6, 7].map(a => [X + Math.cos(a * TAU / 8) * w * m * (.86 + r() * .16), Y + Math.sin(a * TAU / 8) * h * m * (.86 + r() * .16)])), g = c.createRadialGradient(X - 9, Y - 9, 2, X, Y, w); g.addColorStop(0, q.light); g.addColorStop(.5, q.mid); g.addColorStop(1, q.dark); c.fillStyle = g; c.fill(b); c.strokeStyle = q.dark; c.lineWidth = 1.4; c.stroke(b);
    for (let a = 0; a < 7; a++) { const z = a * .9 + r() * .4, px = X + Math.cos(z) * w * m * .66, py = Y + Math.sin(z) * h * m * .62; c.fillStyle = sourd ? '#8f8a30' : '#3c9440'; c.beginPath(); c.ellipse(px, py, 4.6, 3, z, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,220,.5)'; c.beginPath(); c.arc(px - 1.4, py - 1, 1, 0, TAU); c.fill(); } }
}
function pickle(c, tau, t) {
  layer(c, 'ferm-cab0', VIEW, q => paintCabbage(q, 0)); fade(c, smooth((tau - 1) / 3.6), () => layer(c, 'ferm-cab1', VIEW, q => paintCabbage(q, 1)));
  const spots = chains(c, [[116, 404, .14, .9, 2, 0], [298, 396, -.2, -1.1, 1, .3], [272, 458, .1, .8, 2, .15], [84, 462, -.24, 0, 1, .5]], tau, t); sour(c, spots, tau, t, [24, 356, 364, 150]); sourTags(c);
}
function bread(c, tau, t) { c.save(); c.translate(VIEW[0] - LENS[0], VIEW[1] - LENS[1]); doughScene(c, 2, tau, t); c.restore(); tag(c, 'co2', P('二氧化碳', 'Carbon dioxide'), 206, 538, C.chalk, 'center'); }
const SCENES = [koji, yogurt, pickle, bread];

function foods(c, s, t, data) {
  const { k, tau } = clock(s, t, 4); s.shown = k; const F = data.FOODS, f = F[k];
  F.forEach((q, i) => { const x = 40 + i * 226, on = i === k; card(c, x, 24, 210, 232, on); photo(c, q.file, x + 12, 36, 186, 164, on ? 1 : .6); text(c, q.name, x + 105, 234, on ? C.yellow : C.chalk, 24, 'center'); D.hit(x, 24, 210, 232, 'phase', i); });
  beam(c, 40 + k * 226 + 24, 40 + k * 226 + 186, 256, VIEW);
  clipBox(c, VIEW, 18, () => SCENES[k](c, tau, t)); border(c, VIEW, 18, C.yellow, 3.5);
  const X0 = 414, XR = 928; panel(c, 398, 276, 538, 308); text(c, f.microbe, X0, 316, C.yellow, 26); chip(c, f.kind, X0 + width(c, f.microbe, 26) + 14, 290, f.kc, true);
  // raw material → microbe → food; a chip that does not fit starts a new row behind its arrow
  let x = X0, y = 336; [[f.from, C.chalk, false], [f.microbe, f.kc, false], [f.flowName || f.name, C.yellow, true]].forEach(([p, col, on], i) => { if (i) { if (x + 48 + width(c, p) + 28 > XR) { x = X0; y += 44; } else x += 9; arrow(c, x, y + 18, x + 30, y + 18, C.muted, 3); x += 39; } x += chip(c, p, x, y, col, on); });
  const ty = y + 70, n = lines(c, f.short, X0, ty, XR - X0, C.chalk); if (f.shortNote) lines(c, f.shortNote, X0, ty + n * 30 + 6, XR - X0, C.muted);
}
const lines = (c, p, x, y, w, col) => wrap(c, p, x, y, w, col, 22, 'left', 30 / 22);
function chip(c, p, x, y, col, on) { const w = width(c, p) + 28; c.beginPath(); c.roundRect(x, y, w, 36, 18); c.fillStyle = on ? col : 'rgba(11,26,21,.9)'; c.fill(); c.strokeStyle = on ? C.chalk : rgba(col, .8); c.lineWidth = 2; c.stroke(); text(c, p, x + w / 2, y + 26, on ? C.ink : col, 22, 'center'); return w; }

root.BiotechArt.dough = dough;
root.BiotechArt.foods = foods;
}(window));
