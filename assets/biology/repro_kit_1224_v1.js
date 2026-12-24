/* Animal and human reproduction · shared art kit for the six redrawn lesson pictures, 2026-12-24.
 * window.ReproKit = ImmuneKit helpers + gametes, embryos, photos and lenses; window.ReproArt is filled by the files after this one.
 * Every scene is a pure function of (state, elapsed seconds); nothing here starts a timer. Still parts are painted once.
 * Teaching models drawn in code, not photographs and not medical advice.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, TAU, clamp, mix, mod, smooth, rgba, tint, rng, fade, once, canvasOf, closed, poly, stroke, wash, glow, speckle } = K;
const DAD = '#55e9ff', MOM = '#f472b6';

// ── curves and tubes ───────────────────────────────────────────────────────
// Catmull-Rom through the points, resampled evenly so motion along it keeps one speed.
function curve(pts, step = 4) {
  const raw = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n - 1, i + 2)]; for (let k = 0; k < 20; k++) { const u = k / 20, u2 = u * u, u3 = u2 * u; raw.push([0, 1].map(m => .5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u2 + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u3))); } }
  raw.push(pts[n - 1].slice(0, 2)); const out = [raw[0]]; let left = step;
  for (let i = 1; i < raw.length; i++) { let a = raw[i - 1]; const b = raw[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d >= left) { const u = left / d; a = [mix(a[0], b[0], u), mix(a[1], b[1], u)]; out.push(a); d -= left; left = step; } left -= d; }
  out.push(raw[raw.length - 1]); return out;
}
function at(path, u) { const f = clamp(u) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), k = f - i, a = path[i], b = path[i + 1]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
function normal(path, i) { const a = path[Math.max(0, i - 2)], b = path[Math.min(path.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }
// Outline of a tube of changing width; off shifts the centre line (used for shading).
function ribbon(path, w, k = 1, off = 0) { const A = [], B = [], n = path.length - 1; path.forEach((q, i) => { const h = w(i / n) * .5, m = normal(path, i); A.push([q[0] + m[0] * h * (k + off), q[1] + m[1] * h * (k + off)]); B.push([q[0] - m[0] * h * (k - off), q[1] - m[1] * h * (k - off)]); }); return poly(A.concat(B.reverse())); }
function tube(c, path, w, cols, off = -.2) { const n = 9; for (let i = 0; i < n; i++) { const f = i / (n - 1); c.fillStyle = f < .5 ? tint(cols[0], cols[1], f * 2) : tint(cols[1], cols[2], f * 2 - 1); c.fill(ribbon(path, w, 1 - f * .86, off * f)); } }

// ── chromosomes ────────────────────────────────────────────────────────────
function chromSprite(L, col, dbl) { return once(`chr${L}${col}${dbl}`, () => canvasOf(60, L + 16, 3, c => {
  c.translate(30, 8 + L / 2); const arm = s => { const p = new Path2D(), h = L / 2, w = 5.2, y = -L * .08; const X = v => s * (dbl ? 1.2 + Math.pow(Math.abs(v - y) / h, 1.3) * 8 : 0); const pts = []; for (let i = 0; i <= 14; i++) { const v = mix(-h, h, i / 14), e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v) / h, 7))), pinch = 1 - .42 * Math.exp(-Math.pow((v - y) / 3.6, 2)); pts.push([X(v), v, w * e * pinch + .4]); } pts.forEach((q, i) => i ? p.lineTo(q[0] - q[2], q[1]) : p.moveTo(q[0] - q[2], q[1])); pts.reverse().forEach(q => p.lineTo(q[0] + q[2], q[1])); p.closePath();
    c.strokeStyle = '#0b1a15'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(p); const x0 = X(h) * .5; c.fillStyle = wash(c, [[0, tint(col, '#ffffff', .65)], [.38, col], [1, tint(col, '#14103a', .55)]], x0 - 6, 0, x0 + 6, 0); c.fill(p); c.save(); c.clip(p); c.strokeStyle = rgba('#14103a', .2); c.lineWidth = 1.7; for (let v = -h + 4; v < h; v += 5) { c.beginPath(); c.moveTo(-20, v); c.lineTo(20, v + 1.5); c.stroke(); } c.restore(); };
  if (dbl) { arm(-1); arm(1); } else arm(1);
  c.fillStyle = tint(col, '#ffffff', .75); c.beginPath(); c.arc(0, -L * .08, dbl ? 3.2 : 2.2, 0, TAU); c.fill();
})); }
function chrom(c, x, y, L, col, { rot = 0, dbl = false, s = 1, a = 1 } = {}) { if (a <= .003) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); c.drawImage(chromSprite(L, col, dbl), -30, -L / 2 - 8, 60, L + 16); c.restore(); }

// ── gametes ────────────────────────────────────────────────────────────────
// (x, y) = centre of the head, L = head length; the whole cell is about eleven heads long, as in people.
function sperm(c, x, y, ang, t, L = 12, { seed = 0, beat = 1, col = DAD, a = 1, tail = 1 } = {}) {
  if (a <= .003) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push([-L * .45 - u * L * 9.4 * tail, Math.sin(u * 8.6 - t * 11 * beat + seed) * L * .95 * Math.sqrt(tail) * Math.pow(u, .8) * (beat ? 1 : .5)]); }
  stroke(c, pts, 'rgba(8,24,30,.55)', L * .2 + 1.6); stroke(c, pts, '#dff8ff', Math.max(1.1, L * .13)); stroke(c, pts.slice(0, 5), '#9fdcec', L * .27);
  const h = new Path2D(); h.moveTo(L * .52, 0); h.bezierCurveTo(L * .48, -L * .36, -L * .1, -L * .42, -L * .5, -L * .14); h.lineTo(-L * .5, L * .14); h.bezierCurveTo(-L * .1, L * .42, L * .48, L * .36, L * .52, 0); const g = c.createRadialGradient(L * .1, -L * .14, L * .04, 0, 0, L * .6); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, tint(col, '#ffffff', .45)); g.addColorStop(1, tint(col, '#0c3550', .45)); c.fillStyle = g; c.fill(h); c.strokeStyle = '#0d3a4a'; c.lineWidth = Math.max(.8, L * .05); c.stroke(h);
  if (L > 20) { c.save(); c.clip(h); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(L * .42, 0, L * .3, L * .5, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
// Human egg: granular cytoplasm inside a thick clear coat; r is the radius of the cell itself.
const eggSprite = () => once('oocyte', () => canvasOf(280, 280, 2.6, c => {
  c.translate(140, 140); const r = rng(41);
  for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(180,120,200,.09)'; c.lineWidth = 34 - i * 7; c.beginPath(); c.arc(0, 0, 113, 0, TAU); c.stroke(); }
  let g = c.createRadialGradient(0, 0, 99, 0, 0, 126); g.addColorStop(0, 'rgba(255,226,246,.12)'); g.addColorStop(.3, 'rgba(240,186,226,.42)'); g.addColorStop(.75, 'rgba(206,140,205,.5)'); g.addColorStop(1, 'rgba(255,224,250,.85)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.arc(0, 0, 100, 0, TAU, true); c.fill();
  c.strokeStyle = 'rgba(255,238,252,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.stroke();
  for (let i = 0; i < 90; i++) { const a = r() * TAU; c.strokeStyle = 'rgba(255,244,255,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(a) * 105, Math.sin(a) * 105); c.lineTo(Math.cos(a + .02) * 123, Math.sin(a + .02) * 123); c.stroke(); }
  cytoBall(c, 100, r, 420);
}));
function cytoBall(c, R, r, n) {
  c.beginPath(); c.arc(0, 0, R, 0, TAU); let g = c.createRadialGradient(-R * .34, -R * .4, R * .05, 0, 0, R * 1.08); g.addColorStop(0, '#fff6e2'); g.addColorStop(.4, '#f7d9ab'); g.addColorStop(.78, '#dc9d6d'); g.addColorStop(1, '#93513f'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * .95, q = R * (.008 + r() * .02); c.fillStyle = ['rgba(255,250,232,.55)', 'rgba(150,84,58,.26)', 'rgba(255,214,150,.5)'][i % 3]; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, TAU); c.fill(); }
  for (let i = 0; i < 12; i++) { const a = r() * TAU, d = r() * R * .7; glow(c, Math.cos(a) * d, Math.sin(a) * d, R * (.15 + r() * .25), i % 2 ? '#fff3d8' : '#b06a4c', .22); }
  c.restore(); c.strokeStyle = '#6f3730'; c.lineWidth = R * .034; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.strokeStyle = '#ffeccf'; c.lineWidth = R * .015; c.stroke();
  c.fillStyle = 'rgba(255,255,248,.35)'; c.beginPath(); c.ellipse(-R * .42, -R * .58, R * .26, R * .1, -.62, 0, TAU); c.fill();
}
const coronaSprite = () => once('corona', () => canvasOf(400, 400, 2, c => { c.translate(200, 200); const r = rng(9); for (let ring = 2; ring >= 0; ring--) { const n = 30 + ring * 5; for (let i = 0; i < n; i++) { if (ring && r() < .3 + ring * .2) continue; const a = (i + ring * .5 + r() * .35) / n * TAU, d = 140 + ring * 17 + r() * 5; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a); const g = c.createRadialGradient(-3, -3, 1, 0, 0, 14); g.addColorStop(0, '#ffe0c4'); g.addColorStop(.5, '#e79a86'); g.addColorStop(1, '#8c4657'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 13, 9.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#6c3145'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#7b558f'; c.beginPath(); c.ellipse(1, 0, 5, 4, 0, 0, TAU); c.fill(); c.restore(); } } }));
function oocyte(c, x, y, r, t, { corona = 0, zona = 1 } = {}) { const k = r / 100; glow(c, x, y, r * 1.75, '#f6b98e', .2); if (corona) fade(c, corona, () => { c.save(); c.translate(x, y); c.rotate(Math.sin(t * .25) * .06); c.drawImage(coronaSprite(), -200 * k, -200 * k, 400 * k, 400 * k); c.restore(); }); c.save(); c.translate(x, y); c.rotate(Math.sin(t * .4) * .03); c.drawImage(eggSprite(), -140 * k, -140 * k, 280 * k, 280 * k); c.restore(); }
const ball = () => once('blasto', () => canvasOf(220, 220, 2, c => { c.translate(110, 110); cytoBall(c, 100, rng(5), 170); }));
function polar(c, x, y, r) { c.save(); c.translate(x, y); c.drawImage(ball(), -r * 1.1, -r * 1.1, r * 2.2, r * 2.2); c.restore(); }
// Clear coat only (cells inside are drawn separately).
const zonaSprite = () => once('zona', () => canvasOf(280, 280, 2.6, c => { c.translate(140, 140); let g = c.createRadialGradient(0, 0, 20, 0, 0, 112); g.addColorStop(0, 'rgba(120,80,120,.35)'); g.addColorStop(1, 'rgba(90,52,96,.6)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fill(); g = c.createRadialGradient(0, 0, 104, 0, 0, 126); g.addColorStop(0, 'rgba(240,186,226,.35)'); g.addColorStop(.7, 'rgba(206,140,205,.6)'); g.addColorStop(1, 'rgba(255,224,250,.9)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.arc(0, 0, 105, 0, TAU, true); c.fill(); c.strokeStyle = 'rgba(255,238,252,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 125, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 105, 0, TAU); c.strokeStyle = 'rgba(90,40,90,.5)'; c.stroke(); }));
/* Cleavage: the coat keeps its size and the cells inside get smaller. g = 0 one cell, 1 two, 2 four, 3 eight, 4 sixteen (in between = dividing).
 * Each daughter starts where its parent was. inside(x, y, r, i) draws nuclei. */
const V = (() => { const q = [[[0, 0, 0]]]; const two = [[-.44, .04, 0], [.44, -.04, 0]], four = [[-.4, -.38, .1], [-.36, .42, -.1], [.38, -.42, -.1], [.42, .36, .1]], eight = [[-.52, -.36, .2], [-.12, -.56, -.2], [-.56, .24, -.2], [-.2, .5, .3], [.24, -.5, .1], [.54, -.18, -.2], [.12, .06, .6], [.46, .38, .1]], r = rng(6), six = []; eight.forEach(([a, b, z]) => { const an = r() * TAU; for (const s of [-1, 1]) { let x = a + Math.cos(an) * .19 * s, y = b + Math.sin(an) * .19 * s; const d = Math.hypot(x, y); if (d > .72) { x *= .72 / d; y *= .72 / d; } six.push([x, y, z + s * .2]); } }); q.push(two, four, eight, six); return q; })(), RAD = [.99, .6, .5, .41, .315];
function cleave(c, x, y, r, g, t, { inside = null, coat = true } = {}) {
  const k = r / 100; if (coat) c.drawImage(zonaSprite(), x - 140 * k, y - 140 * k, 280 * k, 280 * k);
  const n = Math.min(4, Math.ceil(g - .001)), u = n === 0 ? 1 : smooth(g - n + 1), kids = V[n], old = V[Math.max(0, n - 1)], rr = mix(RAD[Math.max(0, n - 1)], RAD[n], u) * r;
  const list = kids.map((q, i) => { const p = n ? old[i >> 1] : q; return [x + mix(p[0], q[0], u) * r + Math.sin(t * .8 + i * 2) * r * .008, y + mix(p[1], q[1], u) * r + Math.cos(t * .7 + i) * r * .008, q[2], i]; }).sort((a, b) => a[2] - b[2]);
  for (const [a, b, , i] of list) { c.drawImage(ball(), a - rr * 1.1, b - rr * 1.1, rr * 2.2, rr * 2.2); if (inside) inside(a, b, rr, i, u); }
  return 1 << n;
}
// Hollow ball with a cluster of inner cells; rot turns the cluster toward the lining.
function blastocyst(c, x, y, r, t, { rot = 0, coat = 0, inside = 1 } = {}) {
  const k = r / 100; if (coat) fade(c, coat, () => c.drawImage(zonaSprite(), x - 140 * k, y - 140 * k, 280 * k, 280 * k));
  const im = once('blastocyst', () => canvasOf(220, 220, 2.6, q => { q.translate(110, 110); const g = q.createRadialGradient(20, 10, 8, 0, 0, 98); g.addColorStop(0, '#8fc6cf'); g.addColorStop(.6, '#4b8a9c'); g.addColorStop(1, '#2c5a70'); q.fillStyle = g; q.beginPath(); q.arc(0, 0, 96, 0, TAU); q.fill(); const n = 22;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, pt = []; for (let j = 0; j <= 4; j++) { const v = mix(a + .012, b - .012, j / 4); pt.push([Math.cos(v) * 100, Math.sin(v) * 100]); } for (let j = 4; j >= 0; j--) { const v = mix(a + .012, b - .012, j / 4), h = 80 - 5 * Math.sin(j / 4 * Math.PI); pt.push([Math.cos(v) * h, Math.sin(v) * h]); } const m = (a + b) / 2; K.cell(q, pt, { light: '#ffe9c8', mid: '#eebb88', dark: '#9c5a46', edge: '#6f3730', rim: '#ffeccf', wall: 1.2, inside: z => K.nucleus(z, Math.cos(m) * 88, Math.sin(m) * 88, 7, 4.6, '#8b6bb0', m + Math.PI / 2) }); }
    const pr = rng(4), spots = [[-62, 0], [-54, -26], [-54, 26], [-38, -44], [-38, 44], [-34, -14], [-34, 16], [-16, -32], [-14, 32], [-12, 0]]; spots.forEach(([a, b]) => { const pts = []; for (let i = 0; i < 9; i++) { const v = i / 9 * TAU; pts.push([a + Math.cos(v) * (17 + pr() * 2.5), b + Math.sin(v) * (17 + pr() * 2.5)]); } K.cell(q, pts, { light: '#ffe2ee', mid: '#ee93b4', dark: '#99426c', edge: '#6e2549', rim: '#ffdcea', wall: 1.1, gloss: .2, inside: z => K.nucleus(z, a + 1, b + 1, 6.5, 5.6, '#7a4d9c') }); }); }));
  c.save(); c.translate(x, y); c.rotate(rot + Math.sin(t * .6) * .03); c.drawImage(im, -110 * k, -110 * k, 220 * k, 220 * k); c.restore();
}

// ── blood ──────────────────────────────────────────────────────────────────
// ox 0 = dark (little oxygen) … 1 = bright. Disc seen at a changing tilt.
function rbcOx(c, x, y, r, ox, turn = 0, rot = 0) { const q = Math.round(clamp(ox) * 8), im = once('rbcox' + q, () => canvasOf(44, 44, 2.2, k => { const u = q / 8, g = k.createRadialGradient(16, 13, 2, 22, 22, 21); g.addColorStop(0, tint('#b0607a', '#ff9b90', u)); g.addColorStop(.45, tint('#802440', '#e2404a', u)); g.addColorStop(1, tint('#43102a', '#8f1a28', u)); k.fillStyle = g; k.beginPath(); k.arc(22, 22, 19, 0, TAU); k.fill(); k.strokeStyle = tint('#b87a92', '#ffb0a6', u); k.lineWidth = 1.2; k.stroke(); const d = k.createRadialGradient(25, 26, 1, 22, 22, 11); d.addColorStop(0, tint('#74203a', '#d23a45', u)); d.addColorStop(.6, tint('#4f1430', '#a82231', u)); d.addColorStop(1, 'rgba(110,24,44,0)'); k.fillStyle = d; k.beginPath(); k.arc(22, 22, 11.5, 0, TAU); k.fill(); k.strokeStyle = 'rgba(255,232,222,.45)'; k.lineWidth = 2.4; k.beginPath(); k.arc(22, 22, 15, 3.5, 4.7); k.stroke(); }));
  const w = r * 44 / 38, s = .42 + .58 * Math.abs(Math.cos(turn)); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -w, -w * s, 2 * w, 2 * w * s); c.restore(); }

// ── curled early body (bird or mammal): head, eye, back, limb buds ─────────
// s = size (body about 2 s tall), g = growth 0…1. Facing right.
function embryo(c, x, y, s, g, t, { bird = false, flip = 1, col = ['#ffe3cf', '#ee9f8d', '#8f4350'] } = {}) {
  c.save(); c.translate(x, y); c.scale(flip * s / 100, s / 100); const b = 1 + .012 * Math.sin(t * 2.4);
  const back = curve([[46, -40], [26, -66], [-14, -64], [-46, -36], [-56, 6], [-42, 46], [-8, 64], [22, 52], [30, 34]], 3), w = u => mix(70, 13, Math.pow(u, .9)) * (u < .12 ? .8 + u * 1.7 : 1) + 24 * Math.exp(-Math.pow((u - .48) / .16, 2));
  c.save(); c.shadowColor = 'rgba(30,8,18,.5)'; c.shadowBlur = 12; c.fillStyle = col[2]; c.fill(ribbon(back, w)); c.restore(); tube(c, back, w, [col[2], col[1], col[0]], .16);
  // body segments along the back
  for (let i = 0; i < 17; i++) { const k = Math.round((.24 + i / 17 * .66) * (back.length - 1)), q = back[k], n = normal(back, k), h = w(k / (back.length - 1)) * .5; c.strokeStyle = 'rgba(255,240,226,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0] + n[0] * h * -.62, q[1] + n[1] * h * -.62); c.lineTo(q[0] + n[0] * h * -.9, q[1] + n[1] * h * -.9); c.stroke(); }
  // head
  const hg = c.createRadialGradient(20, -62, 4, 32, -44, 56); hg.addColorStop(0, col[0]); hg.addColorStop(.6, col[1]); hg.addColorStop(1, col[2]); c.fillStyle = hg; const head = closed([[-6, -60], [14, -84], [44, -82], [66, -58], [70, -34], [58, -16], [38, -10], [16, -20], [0, -38]]); c.fill(head);
  if (bird) { c.fillStyle = '#f2b45c'; c.beginPath(); c.moveTo(68, -42); c.quadraticCurveTo(90, -32, 86, -20); c.quadraticCurveTo(72, -20, 62, -20); c.fill(); } 
  const er = bird ? 13 : 8.5; c.fillStyle = '#2a1c3a'; c.beginPath(); c.arc(44, -46, er, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,226,206,.8)'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(41, -50, er * .26, 0, TAU); c.fill();
  // beating heart, then limb buds
  glow(c, 12, -4, 17 * b, '#ff3d55', .5 + .35 * Math.max(0, Math.sin(t * 7))); c.fillStyle = '#d8334a'; c.beginPath(); c.ellipse(12, -4, 8 * (1 + .1 * Math.sin(t * 7)), 7, .4, 0, TAU); c.fill();
  for (const [a, d, e, f] of [[-12, 4, 24, 18], [-2, 42, 30, 44]]) { const l = curve([[a, d], [mix(a, e, .6), d + 8], [e, f]], 2), lw = u => mix(20, 15, u); tube(c, l, lw, [col[2], col[1], col[0]], .1); const q = l[l.length - 1]; c.fillStyle = col[1]; c.beginPath(); c.arc(q[0], q[1], 7.6, 0, TAU); c.fill(); }
  c.restore();
}

// ── living lining: one row of tall cells along a curve, on the side given by dir (+1 / -1) ──
const LINE = { light: '#ffdcd2', mid: '#ea9c98', dark: '#97434f', edge: '#5f2131', rim: '#ffe2d8' };
function lining(c, path, depth, dir, { size = 15, cols = LINE, nuc = '#8a5a9e', seed = 5 } = {}) { const r = rng(seed), step = Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]), m = Math.max(2, Math.round(size / step)); for (let i = 0; i + m < path.length; i += m) { const a = path[i], b = path[i + m], na = normal(path, i), nb = normal(path, i + m), d = depth * (.9 + r() * .2), q = (p, n, k, x = 0) => [p[0] + n[0] * dir * k, p[1] + n[1] * dir * k], mid = path[i + (m >> 1)], nm = normal(path, i + (m >> 1)); K.cell(c, [q(a, na, d * .1), q(mid, nm, -d * .06), q(b, nb, d * .1), q(b, nb, d * .9), q(mid, nm, d), q(a, na, d * .9)], { ...cols, wall: .9, inside: k => K.nucleus(k, mid[0] + nm[0] * dir * d * (.6 + r() * .15), mid[1] + nm[1] * dir * d * .66, Math.min(size, d) * .25, Math.min(size, d) * .33, nuc, Math.atan2(nm[1], nm[0]) + Math.PI / 2) }); } }
// Fine hairs on that lining, beating in travelling waves.
function cilia(c, path, len, dir, t, { gap = 2, col = 'rgba(255,232,222,.75)', w = 1.2, way = 1 } = {}) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < path.length; i += gap) { const p = path[i], n = normal(path, i), s = Math.sin(t * 5 - i * .22 * way) * .7 + .25, tx = n[1] * way, ty = -n[0] * way, x = p[0] - n[0] * dir * len, y = p[1] - n[1] * dir * len; c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - n[0] * dir * len * .6, p[1] - n[1] * dir * len * .6, x + tx * s * len * .8, y + ty * s * len * .8); } c.stroke(); c.restore(); }

// ── photographs, panels, lens ──────────────────────────────────────────────
const BOOK = 'ch7_reproduction_1009_v1/';
/* Real photograph, scaled once to the frame. Returns a map from photo fractions to lesson coordinates. fy = vertical focus of the crop. */
function photo(c, file, R, { r = 12, fx = .5, fy = .5, zoom = 1, col = '#6d9c8a', on = true } = {}) {
  c.fillStyle = '#0d1f19'; c.beginPath(); c.roundRect(...R, r); c.fill(); const im = K.pic(BOOK + file); let map = null;
  if (im) { const W = im.naturalWidth, H = im.naturalHeight, k = Math.max(R[2] / W, R[3] / H) * zoom, sw = R[2] / k, sh = R[3] / k, sx = clamp(fx * W - sw / 2, 0, W - sw), sy = clamp(fy * H - sh / 2, 0, H - sh); const s = once(`ph${file}${R}${zoom}${fx}${fy}`, () => canvasOf(R[2], R[3], 1.5, q => { q.imageSmoothingQuality = 'high'; q.drawImage(im, sx, sy, sw, sh, 0, 0, R[2], R[3]); }));
    c.save(); c.beginPath(); c.roundRect(...R, r); c.clip(); c.drawImage(s, ...R); if (!on) { c.fillStyle = 'rgba(8,24,19,.45)'; c.fillRect(...R); } c.restore(); map = (u, v) => [R[0] + (u * W - sx) * k, R[1] + (v * H - sy) * k]; }
  c.strokeStyle = 'rgba(6,16,13,.8)'; c.lineWidth = 5; c.beginPath(); c.roundRect(...R, r); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); return map;
}
function panel(c, R, top = '#1b3b32', bot = '#112821') { c.fillStyle = wash(c, [[0, top], [1, bot]], 0, R[1], 0, R[1] + R[3]); c.beginPath(); c.roundRect(...R, 16); c.fill(); K.border(c, R, 16); }
// Round magnifier: a ring on the source, two tangent lines, and the enlarged view.
function lens(c, src, sr, x, y, r, fn, col = C.yellow) {
  const a = Math.atan2(y - src[1], x - src[0]), d = Math.hypot(x - src[0], y - src[1]), k = Math.acos(clamp((sr - r) / d, -1, 1)); for (const s of [1, -1]) { const b = a + s * k; const q = [[src[0] + Math.cos(b) * sr, src[1] + Math.sin(b) * sr], [x + Math.cos(b) * r, y + Math.sin(b) * r]]; stroke(c, q, 'rgba(11,26,21,.7)', 5); stroke(c, q, rgba(col, .85), 2.2, [8, 6]); }
  c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.arc(src[0], src[1], sr, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.6; c.stroke();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); fn(); const g = c.createRadialGradient(x, y, r * .72, x, y, r); g.addColorStop(0, 'rgba(6,14,16,0)'); g.addColorStop(1, 'rgba(6,14,16,.5)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  c.strokeStyle = C.ink; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 5, 3.6, 4.9); c.stroke();
}
// Warm or cool body fluid with drifting specks.
function fluid(c, key, R, cols, seed = 3) { K.layer(c, 'fluid' + key, R, q => { const [x, y, w, h] = R, g = q.createRadialGradient(x + w * .45, y + h * .4, 10, x + w / 2, y + h / 2, Math.max(w, h) * .72); g.addColorStop(0, cols[0]); g.addColorStop(.6, cols[1]); g.addColorStop(1, cols[2]); q.fillStyle = g; q.fillRect(x, y, w, h); const r = rng(seed); for (let i = 0; i < 26; i++) glow(q, x + r() * w, y + r() * h, 16 + r() * 50, cols[0], .16); for (let i = 0; i < 14; i++) { const yy = y + r() * h; q.strokeStyle = 'rgba(255,235,225,.035)'; q.lineWidth = 6 + r() * 16; q.beginPath(); q.moveTo(x - 20, yy); q.bezierCurveTo(x + w * .3, yy - 70 * r(), x + w * .7, yy + 70 * r(), x + w + 20, yy - 20); q.stroke(); } }, 1); }
function motes(c, R, t, n = 16, col = '#ffe9da', v = 6) { const r = rng(88); for (let i = 0; i < n; i++) { const x = R[0] + mod(r() * R[2] + t * v * (r() - .3) * 2, R[2]), y = R[1] + mod(r() * R[3] + Math.sin(t * .5 + i) * 8, R[3]); c.fillStyle = rgba(col, .1 + .12 * r()); c.beginPath(); c.arc(x, y, 1.2 + r() * 2, 0, TAU); c.fill(); } }

// ── clock ──────────────────────────────────────────────────────────────────
// Loops through n stages, or plays the chosen one once and holds it (small movements keep going).
function clock(s, t, n, per, hold = per) { const q = Math.max(0, t - (s.start || 0)); if (s.phase >= 0) return { k: s.phase, u: clamp(q / hold), held: true }; const v = (q % (n * per)) / per; return { k: Math.floor(v), u: v % 1, held: false }; }
const part = (u, a, b) => smooth((u - a) / (b - a));
function rail(c, names, cur, x, y, w, h = 42, gap = 8) { names.forEach((p, i) => { const yy = y + i * (h + gap), on = i === cur; c.beginPath(); c.roundRect(x, yy, w, h, 10); c.fillStyle = on ? C.yellow : 'rgba(9,24,19,.6)'; c.fill(); c.strokeStyle = on ? '#fff6c0' : i < cur ? rgba(C.yellow, .55) : C.edge; c.lineWidth = 2; c.stroke(); K.text(c, `${i + 1}. ${K.D.tr(p)}`, x + 10, yy + h / 2 + 8, on ? C.ink : C.chalk); }); }

root.ReproKit = Object.assign({}, K, { DAD, MOM, BOOK, curve, at, normal, ribbon, tube, chrom, sperm, oocyte, ball, polar, cytoBall, zonaSprite, cleave, blastocyst, rbcOx, embryo, lining, cilia, photo, panelBox: panel, lens, fluid, motes, clock, part, rail });
root.ReproArt = root.ReproArt || {};
}(window));
