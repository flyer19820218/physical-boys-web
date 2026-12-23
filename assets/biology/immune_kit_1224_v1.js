/* Human defense · shared art kit for the five redrawn lesson pictures, 2026-12-24.
 * window.ImmuneKit = drawing helpers; window.ImmuneArt = {barrier, phago, inflam, antibody, memory}, filled by the
 * files that load after this one. Every scene is a pure function of (state, elapsed seconds); nothing here starts a timer.
 * Still tissue is painted once into off-screen layers. Bacteria come from the AI teaching pictures in
 * microorganisms_ai_1021/, recoloured teal because teal means "pathogen" in this lesson.
 */
(function (root) {
'use strict';
if (!root.LivingBook) return;
const LB = root.LivingBook, D = LB.D, P = (zh, en) => [zh, en], TAU = Math.PI * 2;
const C = { ink: '#0b1a15', chalk: '#f2ecd9', muted: '#b9d5c9', cyan: '#55e9ff', yellow: '#fde047', orange: '#fb923c', pink: '#f472b6', green: '#4ade80', red: '#ff9a9e', purple: '#d3bcff', skin: '#f3cdb0', germ: '#5fe3cf', edge: '#41685a', bg: '#11261f' };
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, u) => a + (b - a) * u, mod = (n, d = 1) => ((n % d) + d) % d;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
const tint = (a, b, u) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let r = Math.imul(seed ^ seed >>> 15, 1 | seed); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const fade = (c, a, fn) => { if (a <= .003) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };

// ── still layers, sprites, pictures ────────────────────────────────────────
const store = {};
const once = (key, make) => store[key] || (store[key] = make());
function canvasOf(w, h, k, paint) { const e = document.createElement('canvas'); e.width = Math.ceil(w * k); e.height = Math.ceil(h * k); const c = e.getContext('2d'); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; paint(c); return e; }
// A layer covers the rectangle R but is painted in lesson coordinates (960 × 600).
function layer(c, key, R, paint, k = 1.5) { const im = once(key, () => canvasOf(R[2], R[3], k, q => { q.translate(-R[0], -R[1]); paint(q); })); c.drawImage(im, R[0], R[1], R[2], R[3]); }
const pics = {};
function pic(file) { let im = pics[file]; if (!im) { im = pics[file] = new Image(); im.onload = () => LB.draw(); im.src = 'assets/biology/' + file; } return im.complete && im.naturalWidth ? im : null; }

// ── shapes ─────────────────────────────────────────────────────────────────
function closed(pts) { const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], d = pts[(i + 1) % n], e = pts[(i + 2) % n]; p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } p.closePath(); return p; }
function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
function area(a, b, x0, x1, s = 5) { const p = new Path2D(); p.moveTo(x0, a(x0)); for (let x = x0 + s; x < x1; x += s) p.lineTo(x, a(x)); p.lineTo(x1, a(x1)); p.lineTo(x1, b(x1)); for (let x = x1 - s; x > x0; x -= s) p.lineTo(x, b(x)); p.lineTo(x0, b(x0)); p.closePath(); return p; }
function stroke(c, pts, col, w, dash) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.restore(); }
function wash(c, stops, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; }
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function speckle(c, x, y, w, h, n, cols, rand, r = 1) { for (let i = 0; i < n; i++) { c.fillStyle = cols[Math.floor(rand() * cols.length)]; c.beginPath(); c.arc(x + rand() * w, y + rand() * h, r * (.4 + rand()), 0, TAU); c.fill(); } }
// A tissue cell: volume shading, soft inner shadow, and a membrane with real thickness.
function cell(c, pts, o) {
  const path = closed(pts), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), x = (x0 + x1) / 2, y = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0) / 2;
  const g = c.createRadialGradient(x - r * .3, y - (y1 - y0) * .28, r * .08, x, y, r * 1.12); g.addColorStop(0, o.light); g.addColorStop(.5, o.mid); g.addColorStop(1, o.dark); c.fillStyle = g; c.fill(path);
  c.save(); c.clip(path);
  for (const k of [1, .62, .34]) { c.strokeStyle = rgba(o.dark, .26); c.lineWidth = Math.min(r, 18) * k * 1.3; c.stroke(path); }
  if (o.inside) o.inside(c, x, y, x1 - x0, y1 - y0);
  c.restore();
  const w = o.wall || 2; c.strokeStyle = o.edge; c.lineWidth = w + 1.4; c.stroke(path); c.strokeStyle = o.rim; c.lineWidth = w * .6; c.stroke(path);
  if (o.gloss) { c.save(); c.clip(path); c.fillStyle = `rgba(255,252,235,${o.gloss})`; c.beginPath(); c.ellipse(x - (x1 - x0) * .17, y0 + (y1 - y0) * .2, (x1 - x0) * .2, (y1 - y0) * .075, -.12, 0, TAU); c.fill(); c.restore(); }
}
function nucleus(c, x, y, rx, ry, col = '#8b6bb0', rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-rx * .35, -ry * .4, rx * .1, 0, 0, rx * 1.1); g.addColorStop(0, tint(col, '#fff4e6', .5)); g.addColorStop(.6, col); g.addColorStop(1, tint(col, '#1c1230', .45)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = tint(col, '#1c1230', .45); c.lineWidth = .9; c.stroke(); c.fillStyle = tint(col, '#1c1230', .6); c.beginPath(); c.arc(rx * .2, ry * .1, Math.min(rx, ry) * .28, 0, TAU); c.fill(); c.restore(); }
function sheetCell(xa, xb, top, bot, gap, rand) { const w = xb - xa, j = () => (rand() - .5) * Math.min(2.4, w * .06), a = xa + gap, b = xb - gap, h = bot((a + b) / 2) - top((a + b) / 2), k = Math.min(w * .16, h * .3), m = (a + b) / 2;
  return [[a + k, top(a) + gap + j() * .4], [m, top(m) + gap - .5 + j() * .5], [b - k, top(b) + gap + j() * .4], [b, top(b) + gap + k], [b + j() * .4, (top(b) + bot(b)) / 2], [b, bot(b) - gap - k], [b - k, bot(b) - gap + j() * .4], [m, bot(m) - gap + .5], [a + k, bot(a) - gap + j() * .4], [a, bot(a) - gap - k], [a + j() * .4, (top(a) + bot(a)) / 2], [a, top(a) + gap + k]]; }
function sheet(x0, x1, size, vary, rand, visit) { let x = x0; while (x < x1) { const w = size * (1 - vary + rand() * vary * 2); visit(x, x + w); x += w; } }

// ── tissue painters (used only inside still layers) ────────────────────────
function paintAir(c, R, y1) { c.fillStyle = wash(c, [[0, '#173a33'], [.6, '#245549'], [1, '#2d6253']], 0, R[1], 0, y1); c.fillRect(R[0], R[1], R[2], y1 - R[1] + 4); }
function paintDermis(c, x0, x1, top, y1, seed = 17) {
  const rand = rng(seed), yt = top((x0 + x1) / 2), A = area(top, () => y1, x0, x1);
  c.fillStyle = wash(c, [[0, '#b57f6c'], [.38, '#8f5a50'], [1, '#552f33']], 0, yt, 0, y1); c.fill(A); c.save(); c.clip(A);
  const n = Math.round((x1 - x0) * (y1 - yt) / 640);
  for (let i = 0; i < n; i++) { const x = x0 - 60 + rand() * (x1 - x0 + 60), y = yt + rand() * (y1 - yt), l = 60 + rand() * 100, b = (rand() - .5) * 26; c.strokeStyle = rand() < .5 ? 'rgba(240,204,178,.17)' : 'rgba(70,30,34,.2)'; c.lineWidth = 1 + rand() * 2.8; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * .3, y + b, x + l * .7, y - b, x + l, y + b * .4); c.stroke(); }
  // spindle-shaped resident tissue cells, kept faint so they stay in the background
  for (let i = 0; i < (x1 - x0) / 90; i++) { const x = x0 + (i + .2 + rand() * .6) * 90, y = yt + 30 + rand() * (y1 - yt - 50); c.save(); c.globalAlpha = .5; c.translate(x, y); c.rotate((rand() - .5) * .5); c.fillStyle = '#c99384'; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, -9, 26, 0); c.quadraticCurveTo(0, 9, -26, 0); c.fill(); nucleus(c, 0, 0, 7, 3.4, '#7d5c90'); c.restore(); }
  c.restore();
}
/* Layered skin. o: {x0,x1,top(x),base(x),corn,slant,gap:{l(y),r(y),y0,y1},seed}
 * Dead flat horny plates on top, then several rows of living cells that get taller toward the wavy base. */
function paintSkin(c, o) {
  const { x0, x1, top, base } = o, rand = rng(o.seed || 7), corn = o.corn || 34, slant = o.slant || 22, mid = x => top(x) + corn;
  const back = x => top(x) - slant + Math.sin(x * .021) * 1.6, body = area(back, x => base(x) + 3, x0, x1);
  c.save();
  if (o.gap) { const cut = new Path2D(), g = gapPath(o.gap); cut.rect(x0 - 50, o.gap.y0 - 200, x1 - x0 + 100, 900); cut.addPath(g); c.clip(cut, 'evenodd'); }
  // soft contact shadow on the dermis
  for (let i = 5; i > 0; i--) { c.fillStyle = 'rgba(58,22,26,.10)'; c.fill(area(mid, x => base(x) + i * 3.2, x0, x1)); }
  // living rows
  c.fillStyle = '#5a3a2c'; c.fill(area(mid, base, x0, x1));
  const lay = k => x => mix(mid(x), base(x), k), z = o.size || 1, rows = z < .8 ? [[0, .24, 40 * z], [.24, .58, 32 * z], [.58, 1, 19 * z]] : [[0, .13, 46], [.13, .3, 37], [.3, .5, 31], [.5, .72, 26], [.72, 1, 17]], nr = rows.length;
  rows.forEach(([a, b, size], r) => sheet(x0 - 20 - r * 7, x1 + 20, size, .12, rand, (p, q) => { if (q < x0 - 4 || p > x1 + 4) return; const u = r / (nr - 1);
    cell(c, sheetCell(p, q, lay(a), lay(b), .3, rand), { light: tint('#f3d4a6', '#f7c4b0', u), mid: tint('#cf9f70', '#cf8478', u), dark: tint('#83583a', '#7e4048', u), edge: '#573528', rim: '#f3d9bc', wall: 1.1, gloss: r ? .16 : .1, inside: (k, x, y, w, h) => { speckle(k, x - w / 2, y - h / 2, w, h, 12, ['rgba(255,240,214,.3)', 'rgba(60,32,22,.28)'], rand, .9); { const e = Math.min(1, z * 1.1); nucleus(k, x, y, (r < 1 ? 7 : r < nr - 1 ? 6.2 : 4.4) * e, (r < 1 ? 2.6 : r < nr - 1 ? 4.6 : 6.4) * e, '#7d5c90'); }; } }); }));
  c.strokeStyle = 'rgba(255,226,196,.65)'; c.lineWidth = 2; c.beginPath(); for (let x = x0; x <= x1; x += 5) x > x0 ? c.lineTo(x, base(x) + 1) : c.moveTo(x, base(x) + 1); c.stroke();
  // horny layer: overlapping flat plates without nuclei
  c.fillStyle = wash(c, [[0, '#caa678'], [1, '#93683f']], 0, top((x0 + x1) / 2), 0, mid((x0 + x1) / 2)); c.fill(area(top, mid, x0, x1));
  for (let r = 6; r >= 0; r--) { const ya = r / 7, yb = (r + 1.25) / 7; sheet(x0 - 30 - rand() * 40, x1 + 20, 70 * z, .3, rand, (p, q) => { if (q < x0 || p > x1) return; const f = k => x => top(x) + corn * k + Math.sin(x * .09 + r * 2) * .9, m = (p + q) / 2, h = new Path2D();
    h.moveTo(p - 5, f((ya + yb) / 2)(p)); h.quadraticCurveTo(m, f(ya)(m) - 2.6, q + 5, f((ya + yb) / 2)(q)); h.quadraticCurveTo(m, f(yb)(m) + 2.2, p - 5, f((ya + yb) / 2)(p)); h.closePath();
    c.fillStyle = tint('#f4e1ba', '#c79a68', r / 7 + (rand() - .5) * .16); c.fill(h); c.strokeStyle = 'rgba(104,68,38,.75)'; c.lineWidth = 1; c.stroke(h); }); }
  // the outer surface seen at a slant, with fine furrows
  const surf = area(back, x => top(x) + 2, x0, x1); c.fillStyle = wash(c, [[0, '#b98c66'], [.55, '#e2b98d'], [1, '#f6dcb4']], 0, back((x0 + x1) / 2), 0, top((x0 + x1) / 2)); c.fill(surf); c.save(); c.clip(surf);
  for (let i = 0; i < (x1 - x0) / 9; i++) { const x = x0 + rand() * (x1 - x0), y = back(x) + 3 + rand() * slant, l = 14 + rand() * 34; c.strokeStyle = rand() < .5 ? 'rgba(110,68,42,.42)' : 'rgba(255,244,220,.5)'; c.lineWidth = .8 + rand(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + 3, x + l, y + (rand() - .5) * 5); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(255,246,222,.85)'; c.lineWidth = 1.6; c.beginPath(); for (let x = x0; x <= x1; x += 5) x > x0 ? c.lineTo(x, top(x) + 1) : c.moveTo(x, top(x) + 1); c.stroke();
  c.restore();
  return body;
}
function gapPath(g, inset = 0) { const n = 16, pts = []; for (let i = 0; i <= n; i++) { const y = mix(g.y0, g.y1, i / n); pts.push([g.l(y) + inset, y]); } for (let i = n; i >= 0; i--) { const y = mix(g.y0, g.y1, i / n); pts.push([g.r(y) - inset, y]); } return poly(pts); }
// The inside of a local break: a shaded back wall and raw red edges, open to the tissue below.
function paintGap(c, g, yTop, yMid, yBase) {
  const rand = rng(5), p = gapPath(g), x0 = g.l(yTop) - 14, x1 = g.r(yTop) + 14; c.save(); c.clip(p);
  c.fillStyle = wash(c, [[0, '#2d5a4c'], [.12, '#6d5139'], [.32, '#6b3d33'], [.7, '#743a38'], [1, '#8a544b']], 0, g.y0, 0, g.y1); c.fillRect(x0, g.y0, x1 - x0, g.y1 - g.y0);
  for (let y = yTop + 6; y < yBase; y += 13) for (let x = x0; x < x1; x += 21) { c.fillStyle = `rgba(${y < yMid ? '178,136,92' : '176,96,84'},${.16 + rand() * .14})`; c.beginPath(); c.ellipse(x + rand() * 8, y + rand() * 5, y < yMid ? 13 : 9, y < yMid ? 2.4 : 5.5, 0, 0, TAU); c.fill(); }
  const s = wash(c, [[0, 'rgba(38,10,14,.75)'], [.28, 'rgba(38,10,14,0)'], [.72, 'rgba(38,10,14,0)'], [1, 'rgba(38,10,14,.6)']], x0 + 14, 0, x1 - 14, 0); c.fillStyle = s; c.fillRect(x0, g.y0, x1 - x0, yBase - g.y0);
  c.restore();
  for (const side of ['l', 'r']) { const pts = []; for (let i = 0; i <= 24; i++) { const y = mix(g.y0 + 4, g.y1 - 4, i / 24); pts.push([g[side](y), y]); } stroke(c, pts, '#7c1f2a', 7); stroke(c, pts, '#d9535a', 4.4); stroke(c, pts.map(([x, y]) => [x - (side === 'l' ? 1 : -1), y]), 'rgba(255,196,180,.8)', 1.3); }
}
// Capillary cut open lengthwise: one thin layer of lining cells above and below the plasma.
function paintVessel(c, o) {
  const { x0, x1, top, bot } = o, w = o.wall || 9, rand = rng(o.seed || 23), xm = (x0 + x1) / 2;
  for (let i = 4; i > 0; i--) { c.fillStyle = 'rgba(40,10,16,.13)'; c.fill(area(x => top(x) - i * 2, x => bot(x) + i * 4, x0, x1)); }
  c.fillStyle = wash(c, [[0, '#3f0f1a'], [.25, '#7b2130'], [.55, '#8d2a38'], [1, '#350c16']], 0, top(xm), 0, bot(xm)); c.fill(area(top, bot, x0, x1));
  const L = area(top, bot, x0, x1); c.save(); c.clip(L); for (let i = 0; i < (x1 - x0) / 16; i++) { const x = x0 + rand() * (x1 - x0), y = mix(top(x), bot(x), .15 + rand() * .7); c.strokeStyle = 'rgba(255,170,150,.08)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + rand() * 60, y); c.stroke(); } c.restore();
  for (const [f, s] of [[top, 1], [bot, -1]]) sheet(x0 - 30, x1 + 20, o.size || 92, .1, rand, (p, q) => { const g = o.leak && s > 0 ? 3.2 : .8, m = (p + q) / 2, a = p + g, b = q - g, pts = [];
    for (let i = 0; i <= 8; i++) { const x = mix(a, b, i / 8), e = Math.pow(Math.max(.02, Math.sin(i / 8 * Math.PI)), .4), h = Math.exp(-Math.pow((x - m) / (w * 2), 2)); pts.push([x, f(x) - s * w * (.5 * e + .62 * h)]); }
    for (let i = 8; i >= 0; i--) { const x = mix(a, b, i / 8); pts.push([x, f(x) + s * w * .14]); }
    cell(c, pts, { light: '#ffd9cb', mid: '#e39a90', dark: '#93454c', edge: '#5e1f2b', rim: '#ffe3d8', wall: 1, gloss: 0, inside: k => nucleus(k, m, f(m) - s * w * .44, w * 1.25, w * .4, '#8a5a94') }); });
}

// ── cells of the blood ─────────────────────────────────────────────────────
const rbcSprite = big => once('rbc' + big, () => canvasOf(44, 44, big ? 3 : 1.35, c => { const g = c.createRadialGradient(16, 13, 2, 22, 22, 21); g.addColorStop(0, '#ff9b90'); g.addColorStop(.45, '#e2404a'); g.addColorStop(1, '#8f1a28'); c.fillStyle = g; c.beginPath(); c.arc(22, 22, 19, 0, TAU); c.fill(); c.strokeStyle = '#ffb0a6'; c.lineWidth = 1.2; c.stroke(); const d = c.createRadialGradient(25, 26, 1, 22, 22, 11); d.addColorStop(0, '#d23a45'); d.addColorStop(.6, '#a82231'); d.addColorStop(1, 'rgba(150,28,42,0)'); c.fillStyle = d; c.beginPath(); c.arc(22, 22, 11.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,232,222,.55)'; c.lineWidth = 2.4; c.beginPath(); c.arc(22, 22, 15, 3.5, 4.7); c.stroke(); }));
// Biconcave discs tumble slowly: the same disc seen flat, then nearly from the side.
function rbc(c, x, y, r, turn = 0, rot = 0) { const k = r * 44 / 38, s = .4 + .6 * Math.abs(Math.cos(turn)); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(rbcSprite(r > 24), -k, -k * s, 2 * k, 2 * k * s); c.restore(); }
/* Blood in a capillary: the lumen is about one red cell wide, so everything passes in single file.
 * Place j of the queue sits at cx + X + j·p; X is how far the queue has moved. white(j) says that place holds a white cell
 * (which must deform to fit), empty(j) that its cell has already left. All of it is clipped to the lumen. */
function train(c, V, o, t) {
  const { x0, x1, top, bot } = V, { r, p, X = 0, cx = 0 } = o; c.save(); c.clip(area(x => top(x) + .8, x => bot(x) - .8, x0, x1, 12));
  for (let j = Math.floor((x0 - 3 * r - cx - X) / p), e = Math.ceil((x1 + 3 * r - cx - X) / p); j <= e; j++) { const x = cx + X + j * p; if (o.empty && o.empty(j)) continue;
    if (o.white && o.white(j)) { squeeze(c, x, top(x) - o.wr * .1, o.wr, 0, t, { seed: j % 5, lum: bot(x) - top(x) }); continue; }
    const slack = Math.max(0, (bot(x) - top(x)) / 2 - r - 1); rbc(c, x, (top(x) + bot(x)) / 2 + Math.sin(t * 1.3 + j * 2.1) * slack * .8, r, .95 * Math.sin(t * .8 + j * 1.9), Math.PI / 2 + Math.sin(t * .6 + j * 2.7) * .14); }
  c.restore();
}

const lobe = () => once('lobe', () => canvasOf(40, 40, 3, c => { const g = c.createRadialGradient(14, 13, 1, 20, 20, 19); g.addColorStop(0, '#c3a2ea'); g.addColorStop(.5, '#8b62c2'); g.addColorStop(1, '#4c2f7c'); c.fillStyle = g; c.beginPath(); c.arc(20, 20, 17, 0, TAU); c.fill(); const r = rng(3); c.save(); c.clip(); speckle(c, 4, 4, 32, 32, 16, ['rgba(58,30,104,.45)', 'rgba(228,206,255,.22)'], r, 3); c.restore(); c.strokeStyle = '#3f2768'; c.lineWidth = 1.3; c.beginPath(); c.arc(20, 20, 17, 0, TAU); c.stroke(); }));
function drawLobe(c, x, y, r, sq = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); const k = r * 20 / 17; c.drawImage(lobe(), -k, -k * sq, 2 * k, 2 * k * sq); c.restore(); }
// Lobes joined by thin strands: the segmented nucleus of the cells recruited from blood.
function lobed(c, pts, r) { stroke(c, pts, '#3f2768', r * .85); stroke(c, pts, '#7d56b4', r * .62); pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; drawLobe(c, q[0], q[1], r * 1.22 * (q[2] || 1) * [1, .92, 1.06, .96][i % 4], .8, Math.atan2(b[1] - a[1], b[0] - a[0]) + [.3, -.2, .2, -.35][i % 4]); }); }
const kidney = () => once('kidney', () => canvasOf(120, 90, 2.5, c => { const p = new Path2D('M14 46 C10 18 40 6 64 10 C96 14 112 32 108 54 C105 74 88 80 80 68 C73 57 66 50 56 54 C46 58 48 76 34 78 C20 78 16 62 14 46Z'), g = c.createRadialGradient(44, 26, 3, 60, 44, 58); g.addColorStop(0, '#c9abee'); g.addColorStop(.5, '#8f66c6'); g.addColorStop(1, '#4c2f7c'); c.fillStyle = g; c.fill(p); c.save(); c.clip(p); speckle(c, 8, 6, 104, 76, 46, ['rgba(58,30,104,.4)', 'rgba(232,212,255,.2)'], rng(8), 5); c.strokeStyle = 'rgba(44,22,84,.35)'; c.lineWidth = 9; c.stroke(p); c.restore(); c.strokeStyle = '#3f2768'; c.lineWidth = 2; c.stroke(p); }));
const roundNuc = () => once('roundNuc', () => canvasOf(100, 100, 2.5, c => { const g = c.createRadialGradient(36, 32, 3, 50, 50, 46); g.addColorStop(0, '#cbb0ee'); g.addColorStop(.5, '#8f66c6'); g.addColorStop(1, '#46296f'); c.fillStyle = g; c.beginPath(); c.arc(50, 50, 43, 0, TAU); c.fill(); c.save(); c.clip(); speckle(c, 8, 8, 84, 84, 44, ['rgba(52,26,96,.45)', 'rgba(232,212,255,.2)'], rng(12), 5.5); c.restore(); c.strokeStyle = '#3f2768'; c.lineWidth = 2; c.stroke(); }));
const GRAIN = (() => { const r = rng(77), out = []; for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .86; out.push([Math.cos(a) * d, Math.sin(a) * d, .018 + r() * .02, i % 4 === 0 ? 'rgba(232,150,196,.75)' : i % 3 ? 'rgba(150,132,206,.6)' : 'rgba(255,255,255,.75)', r() * TAU]); } return out; })();
const FOLD = [[-.45, -.5, .4, 1], [.4, -.3, .34, 0], [-.55, .15, .32, 0], [.55, .35, .36, 1], [.05, .1, .4, 1], [-.2, .62, .34, 0], [.15, -.68, .32, 0], [.72, 0, .28, 0]];
// Fill any membrane outline as living white-cell cytoplasm. fn draws contents, clipped to the cell.
function cytoplasm(c, path, x, y, r, t, o = {}) {
  c.save(); c.strokeStyle = 'rgba(26,12,34,.2)'; c.lineWidth = r * .16 + 5; c.stroke(path); c.lineWidth = r * .07 + 4; c.stroke(path);
  const g = c.createRadialGradient(x - r * .34, y - r * .38, r * .06, x, y, r * (o.reach || 1.15)); g.addColorStop(0, '#fffdfb'); g.addColorStop(.42, '#ebe6f7'); g.addColorStop(.8, '#c0b6e2'); g.addColorStop(1, '#9187c0'); c.fillStyle = g; c.fill(path);
  c.save(); c.clip(path); c.strokeStyle = 'rgba(88,72,148,.16)'; for (const k of [.36, .2, .1]) { c.lineWidth = r * k; c.stroke(path); }
  const n = o.grain ?? 40; for (let i = 0; i < n; i++) { const q = GRAIN[i], d = .035; c.fillStyle = q[3]; c.beginPath(); c.arc(x + (q[0] + Math.sin(t * .7 + q[4]) * d) * r, y + (q[1] + Math.cos(t * .6 + q[4] * 2) * d) * r, q[2] * r, 0, TAU); c.fill(); }
  if (n >= 40) FOLD.forEach(([a, b, q, l], i) => glow(c, x + (a + .03 * Math.sin(t * .5 + i)) * r, y + (b + .03 * Math.cos(t * .6 + i * 2)) * r, q * r, l ? '#ffffff' : '#8a7cc4', l ? .5 : .26));
  if (o.inside) o.inside(c); c.restore();
  const w = Math.max(1.4, r * .035); c.strokeStyle = '#574a86'; c.lineWidth = w * 2.3; c.stroke(path); c.strokeStyle = '#f6f1ff'; c.lineWidth = w; c.stroke(path); c.restore();
}
// Slow, uneven membrane motion: small ruffles travel around the edge.
function ruffle(a, t, seed) { return .034 * Math.sin(a * 3 + t * 1.1 + seed) + .026 * Math.sin(a * 5 - t * 1.6 + seed * 2.3) + .014 * Math.sin(a * 9 + t * 2.3 + seed * 1.7); }
function outline(x, y, r, t, seed = 0, o = {}) { const n = o.n || 36, sx = o.sx || 1, sy = o.sy || 1, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot), out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = r * (1 + ruffle(a, t, seed) * (o.amp ?? 1) + (o.lead ? o.lead * Math.pow(Math.max(0, Math.cos(a)), 3) * (1 + .25 * Math.sin(t * 1.7 + a * 4)) : 0)), px = Math.cos(a) * k * sx, py = Math.sin(a) * k * sy; out.push([x + px * cr - py * sr, y + px * sr + py * cr]); } return out; }
/* A whole white blood cell. kind: 'lobed' (recruited from blood), 'kidney' (resident in tissue), 'round' (lymph cell). */
function whiteCell(c, x, y, r, t, o = {}) {
  const seed = o.seed || 0, kind = o.kind || 'lobed';
  cytoplasm(c, closed(outline(x, y, r, t, seed, o)), x, y, r, t, { grain: o.grain ?? (r > 45 ? 50 : 18), inside: k => { k.save(); k.translate(x, y); k.rotate(o.nrot ?? Math.sin(t * .35 + seed) * .15); k.scale(o.sx || 1, o.sy || 1);
    if (kind === 'kidney') k.drawImage(kidney(), -r * .66, -r * .46, r * 1.2, r * .9); else if (kind === 'round') k.drawImage(roundNuc(), -r * .74, -r * .72, r * 1.46, r * 1.46); else lobed(k, [[-.36, .1], [-.12, -.24], [.24, -.16], [.3, .24]].map(([a, b], i) => [a * r, (b + .02 * Math.sin(t + i)) * r]), r * .235);
    k.restore(); } });
}
/* A white cell squeezing up between two lining cells. s: 0 = still inside the vessel … 1 = fully in the tissue.
 * Area is shared between the part below and above the wall, joined by a narrow neck. */
function squeeze(c, x, wall, r, s, t, o = {}) {
  s = clamp(s); const lum = (o.lum || r * 4) - 2, up = r * Math.sqrt(s), dn = r * Math.sqrt(1 - s), hh = Math.min(dn, lum / 2), flat = clamp((dn / hh - 1) * 5), pw = 2 + flat, hw = dn * dn / hh * mix(1, .89, flat), neck = r * .26, yu = wall - up * .86 - r * .1, yd = wall + r * .1 + 1 + (dn > hh ? hh : hh * .86), y0 = s > .01 ? yu - up : yd - hh, y1 = s < .99 ? yd + hh : wall, n = 40, L = [], R = [];
  for (let i = 0; i <= n; i++) { const y = mix(y0, y1, .5 - .5 * Math.cos(i / n * Math.PI)), hu = up * up - (y - yu) ** 2, q = Math.abs((y - yd) / Math.max(.01, hh)); let w = Math.max(hu > 0 ? Math.sqrt(hu) : 0, q < 1 ? hw * Math.pow(1 - Math.pow(q, pw), 1 / pw) : 0); if (y > yu && y < yd) w = Math.max(w, neck * Math.min(1, up / r * 2.4 + .1, dn / r * 2.4 + .1)); w *= 1 + ruffle(y / r * 1.3, t, o.seed || 0) * .7; const sway = Math.sin(t * .9 + y / r) * r * .02; L.push([x - w + sway, y]); if (i && i < n) R.push([x + w + sway, y]); }
  const path = poly(relax(L.concat(R.reverse()), r * .1, 3)), hy = s > .5 ? yu : yd, hr = Math.max(up, dn);
  cytoplasm(c, path, x, hy, hr, t, { reach: 1.4, grain: r > 45 ? 50 : 18, inside: k => { const pts = []; for (let i = 0; i < 4; i++) { const f = smooth((s - .16 - i * .15) / .28), a = [x + (1.5 - i) * hw * .42, yd + (i % 2 ? .22 : -.22) * hh], b = [x + (i % 2 ? .3 : -.28) * up, yu - (1.5 - i) * up * .36], mid = Math.sin(f * Math.PI); pts.push([mix(a[0], b[0], f) * (1 - mid * .85) + x * mid * .85, mix(a[1], b[1], f), 1 - mid * .22]); } lobed(k, pts, r * .2); } });
}

// ── pathogens ──────────────────────────────────────────────────────────────
// Cut one bacterium out of a group picture and recolour it, keeping the painted shading.
const TEAL = '#1fbfa6', ROSE = '#cc5b95';
function recolour(im, W, H, k, col, place, clip) { return canvasOf(W, H, k, c => { const base = canvasOf(W, H, k, q => { if (clip) { clip(q); q.clip(); } place(q); }), put = (op, src) => { c.globalCompositeOperation = op; if (src) c.drawImage(base, 0, 0, W, H); else { c.fillStyle = col; c.fillRect(0, 0, W, H); } }; put('source-over', 1); put('color'); c.globalAlpha = .42; put('multiply'); c.globalAlpha = 1; put('destination-in', 1); }); }
const capsule = (c, x, y, L, W) => { c.beginPath(); c.roundRect(x - L / 2, y - W / 2, L, W, W / 2); };
function rodSprite(col) { const im = pic('microorganisms_ai_1021/rods.png'); if (!im) return null; return once('rod' + col, () => recolour(im, 236, 86, 1.4, col, q => { q.translate(118, 43); q.rotate(23.3 * Math.PI / 180); q.drawImage(im, -115.5, -139); }, q => capsule(q, 118, 43, 222, 75))); }
function groupSprite(name, col = TEAL) { const im = pic('microorganisms_ai_1021/' + name + '.png'); if (!im) return null; const w = im.naturalWidth, h = im.naturalHeight; return once(name + col, () => recolour(im, w, h, .5, col, q => q.drawImage(im, 0, 0, w, h))); }
function group(c, name, x, y, h, rot = 0, col) { const s = groupSprite(name, col); if (!s) return; const w = h * s.width / s.height; c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s, -w / 2, -h / 2, w, h); c.restore(); }
// One wavy cell cut from the spiral group.
function spiral(c, x, y, L, rot, col = TEAL) { const im = pic('microorganisms_ai_1021/spirals.png'); if (!im) return; const s = once('spiral' + col, () => recolour(im, 370, 80, 1, col, q => { q.translate(185, 40); q.rotate(11 * -Math.PI / 180); q.drawImage(im, -228, -198); }, q => q.rect(0, 4, 370, 72))); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s, -L / 2, -L * .108, L, L * .216); c.restore(); }
/* The rod-shaped example microbe. o: {rot, tail, col:'A'|'B', antigen, tags(c)} */
function rod(c, x, y, L, t, o = {}) {
  const W = L * .345, col = o.col === 'B' ? ROSE : TEAL, lite = o.col === 'B' ? '#ffb3da' : '#9ff5e6', dark = o.col === 'B' ? '#7d2558' : '#0f5b50'; c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  if (o.tail !== 0) for (const k of [-1, 1]) { const pts = [], z = o.tail ?? 1; for (let i = 0; i <= 18; i++) { const u = i / 18 * z; pts.push([-L * .44 - u * L * .72, k * W * .16 + Math.sin(u * 8 - t * 7 + k) * W * .3 * Math.min(1, u * 2.5) + k * u * W * .3]); } stroke(c, pts, dark, Math.max(1.6, L * .032)); stroke(c, pts, lite, Math.max(.8, L * .014)); }
  // short surface hairs
  c.strokeStyle = rgba(lite, .75); c.lineWidth = Math.max(.7, L * .009); c.beginPath(); for (let i = 0; i < 26; i++) { const top = i < 13, u = (i % 13) / 12 * 2 - 1, px = u * L * .36, py = (top ? -1 : 1) * W * .48, s = Math.sin(t * 3 + i * 1.7) * L * .016; c.moveTo(px, py); c.lineTo(px + s + u * L * .02, py + (top ? -1 : 1) * L * .065); } c.stroke();
  if (o.antigen !== undefined) for (const [kx, s] of SITES) { c.save(); c.translate(kx * L, s * W * .47); c.scale(1, -s); knob(c, o.antigen, L * (o.knob || .062), lite, dark); c.restore(); }
  const im = rodSprite(col); if (im) c.drawImage(im, -L / 2 * 236 / 222, -L / 2 * 86 / 222, L * 236 / 222, L * 86 / 222); else { capsule(c, 0, 0, L, W); c.fillStyle = col; c.fill(); }
  capsule(c, 0, 0, L * .995, W * .985); c.strokeStyle = dark; c.lineWidth = Math.max(1.2, L * .017); c.stroke(); c.strokeStyle = rgba(lite, .8); c.lineWidth = Math.max(.7, L * .009); c.beginPath(); c.moveTo(-L * .3, -W * .38); c.lineTo(L * .27, -W * .38); c.stroke();
  c.restore();
}
// Broken pieces of the rod, only ever drawn inside a closed vesicle.
function pieces(c, x, y, L, u, t, rot = 0) { const im = rodSprite(TEAL); if (!im) return; c.save(); c.translate(x, y); c.rotate(rot); const n = 5, e = smooth(u); for (let i = 0; i < n; i++) { const k = i - 2, sx = im.width / n; c.save(); c.translate(k * L * .2 * (1 + e * .2) + Math.sin(i * 7) * e * L * .06, (i % 2 ? -1 : 1) * e * L * (.13 + .06 * (i % 3)) + Math.sin(t * 1.3 + i) * e * 1.5); c.rotate((i % 2 ? 1 : -1) * e * (.5 + i * .16)); const s = 1 - e * (.16 + .1 * (i % 3)); c.scale(s, s); c.globalAlpha *= 1 - e * .15; const w = L / n * mix(1.06, 1.3, e), h = L * mix(.39, .3, e); c.beginPath(); c.moveTo(-w * .5, -h / 2); c.lineTo(w * .5, -h / 2); c.lineTo(w * .3, -h * .15); c.lineTo(w * .56, h * .12); c.lineTo(w * .4, h / 2); c.lineTo(-w * .5, h / 2); c.lineTo(-w * .34, h * .1); c.lineTo(-w * .58, -h * .14); c.closePath(); c.clip(); c.drawImage(im, i * sx, 0, sx, im.height, -w * .58, -h / 2, w * 1.16, h); c.restore(); } c.restore(); }

// ── antigen profiles and antibodies ────────────────────────────────────────
// Profile 0 triangle, 1 arc, 2 square: projection and pocket use exactly the same curve.
function shape(c, k, x, y, half, depth) { c.moveTo(x - half, y); if (k === 0) { c.lineTo(x, y + depth); c.lineTo(x + half, y); } else if (k === 1) c.bezierCurveTo(x - half, y + depth * 1.34, x + half, y + depth * 1.34, x + half, y); else { c.lineTo(x - half, y + depth); c.lineTo(x + half, y + depth); c.lineTo(x + half, y); } }
function knob(c, k, r, lite, dark) { c.beginPath(); shape(c, k, 0, 1, r, -r * 1.45); c.closePath(); c.fillStyle = wash(c, [[0, '#ffffff'], [.35, lite], [1, tint(lite, dark, .45)]], -r, -r, r, r); c.fill(); c.strokeStyle = dark; c.lineWidth = Math.max(1, r * .22); c.stroke(); }
/* One Y-shaped protein: two heavy and two light chains drawn as folded globular domains.
 * Origin at the fork; tips at the top (about ±65, -112). Cached per pocket shape. */
function paintDomain(c, x, y, rx, ry, rot, rand, col = '#f2c21c') { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-rx * .4, -ry * .45, 1, 0, 0, Math.max(rx, ry) * 1.12); g.addColorStop(0, '#fff9c9'); g.addColorStop(.4, tint(col, '#fff2a0', .35)); g.addColorStop(.78, col); g.addColorStop(1, '#94650a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.save(); c.clip(); for (let i = 0, n = rx > 30 ? 30 : 9; i < n; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * .8, px = Math.cos(a) * d * rx, py = Math.sin(a) * d * ry, q = rx * (.18 + rand() * .16) * (rx > 30 ? 1.25 : 1), h = c.createRadialGradient(px - q * .3, py - q * .4, .2, px, py, q); h.addColorStop(0, 'rgba(255,252,214,.65)'); h.addColorStop(.6, 'rgba(250,214,60,.16)'); h.addColorStop(1, 'rgba(122,78,4,.24)'); c.fillStyle = h; c.beginPath(); c.arc(px, py, q, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = 'rgba(94,62,4,.85)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke(); c.restore(); }
function tipPath(c, k, half, w, h, depth) { c.beginPath(); c.moveTo(-w, 0); c.lineTo(-half, 0); if (k === 0) { c.lineTo(0, depth); c.lineTo(half, 0); } else if (k === 1) c.bezierCurveTo(-half, depth * 1.34, half, depth * 1.34, half, 0); else { c.lineTo(-half, depth); c.lineTo(half, depth); c.lineTo(half, 0); } c.lineTo(w, 0); c.bezierCurveTo(w + 5, h * .4, w * .92, h * .86, w * .52, h); c.lineTo(-w * .52, h); c.bezierCurveTo(-w * .92, h * .86, -w - 5, h * .4, -w, 0); c.closePath(); }
const ySprite = k => once('Y' + k, () => canvasOf(220, 260, 2, c => { const rand = rng(31 + k); c.translate(110, 146);
  // stem: paired heavy chains
  for (const y of [80, 44]) for (const s of [-1, 1]) paintDomain(c, s * 10, y, 13, 19, s * -.05, rand, s < 0 ? '#eab516' : '#f4ca30');
  for (const [col, w] of [['#94650a', 12], ['#f7d84c', 8]]) for (const s of [-1, 1]) stroke(c, [[s * 8, 32], [s * 9, 10], [s * 17, -10]], col, w);
  for (const s of [-1, 1]) { c.save(); c.rotate(s * .61); // each arm: heavy chain inside, light chain outside
    paintDomain(c, s * -10 + s * 6, -38, 13, 20, s * .06, rand, '#f2c21c'); paintDomain(c, s * 15 + s * 4, -40, 12, 19, s * -.04, rand, '#ffdc5c');
    c.save(); c.translate(s * 7, -106); for (let i = 5; i >= 0; i--) { c.save(); c.translate(i * .8, -i * .8); tipPath(c, k, 12.5, 27, 42, 17); c.fillStyle = i ? tint('#a87408', '#d79c12', 1 - i / 5) : wash(c, [[0, '#fff6b0'], [.45, '#fbd43a'], [1, '#c98f10']], -27, 0, 27, 42); c.fill(); if (!i) { c.strokeStyle = '#5e3e04'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); } c.restore(); }
    c.fillStyle = 'rgba(255,253,224,.5)'; c.beginPath(); c.ellipse(-16, 15, 4, 9, .3, 0, TAU); c.fill(); c.restore(); c.restore(); }
}));
function antibody(c, x, y, k, size, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(size, size); c.drawImage(ySprite(k), -110, -146, 220, 260); c.restore(); }

// ── engulfing ──────────────────────────────────────────────────────────────
// Even spacing plus light smoothing turns the pieces of an outline into one continuous membrane.
function relax(pts, step, rounds) { const out = []; let left = 0; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = left; while (s < d) { out.push([mix(a[0], b[0], s / d), mix(a[1], b[1], s / d)]); s += step; } left = s - d; } let p = out; for (let k = 0; k < rounds; k++) p = p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return p; }
/* f = 2…6 follows the lesson stages: 2 approach, 3 membrane arms reach round (still open), 4 sealed vesicle moves in,
 * 5 breakdown inside the vesicle. (x, y) is where the target waits; the cell comes from below. k = scale (cell radius 100). */
function engulf(c, x, y, k, f, t, o = {}) {
  const step = Math.min(5, Math.floor(f)), p = clamp(f - step), RI = 52, W = 21, e = smooth(p); let d = step < 2 ? o.from || 440 : step === 2 ? mix(o.from || 440, 156, e) : step === 3 ? mix(156, 138, e) : step === 4 ? mix(138, 60, e) : mix(60, 50, e);
  const cy = Math.max(d, 138), ty = step >= 4 ? cy - d : 0, L = o.tags !== undefined ? 62 : 84, tilt = (o.tilt ?? .35) + Math.sin(t * .9) * .06, info = {};
  c.save(); c.translate(x, y); c.scale(k, k);
  const target = () => engulfTarget(c, 0, ty, L, t, tilt, o, f);
  if (step >= 2) {
    let pts = []; const wob = a => 100 * (1 + ruffle(a, t, 1.4) * .8);
    if (step === 2) { pts = outline(0, cy, 100, t, 1.4, { n: 60, amp: .8, rot: -Math.PI / 2, lead: .2 * smooth(p / .3) }); }
    else if (step === 3) {
      // angle phi is measured round the target, starting on the side that faces the cell
      const D0 = cy, RO = RI + W, aj = Math.acos(clamp((D0 * D0 + RO * RO - 1e4) / (2 * D0 * RO), -1, 1)), tj = Math.acos(clamp((D0 * D0 + 1e4 - RO * RO) / (2 * D0 * 100), -1, 1)), open = Math.PI - .16, phi = [mix(0, open, e) * (1 + .03 * Math.sin(t * 1.2)), mix(0, open, e) * (1 - .05 * (1 - e) * 2 + .03 * Math.sin(t * 1.5 + 1))].map(v => Math.min(v, open)), at = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
      const edge = tj * Math.min(1, e * 2.2) + .02; for (let i = 0; i <= 44; i++) { const a = -Math.PI / 2 + edge + i / 44 * (TAU - 2 * edge), q = wob(a); pts.push([Math.cos(a) * q, cy + Math.sin(a) * q]); }
      const arm = (s, ph) => { const out = []; if (ph > aj) for (let i = 0; i <= 14; i++) out.push(at(RO + Math.sin(i * 1.1 + t * 1.8 + s) * 1.6, s * mix(aj, ph, i / 14))); const tip = at(RI + W / 2, s * ph); for (let i = 1; i < 6; i++) { const b = i / 6 * Math.PI, u = [Math.sin(s * ph), Math.cos(s * ph)], v = [s * Math.cos(s * ph), -s * Math.sin(s * ph)]; out.push([tip[0] + (u[0] * Math.cos(b) + v[0] * Math.sin(b)) * W / 2, tip[1] + (u[1] * Math.cos(b) + v[1] * Math.sin(b)) * W / 2]); } for (let i = 0; i <= 14; i++) out.push(at(RI, s * mix(ph, 0, i / 14))); return out; };
      pts = pts.concat(arm(-1, phi[1]), arm(1, phi[0]).reverse()); info.gap = at(RI + W / 2, (phi[0] + (TAU - phi[1])) / 2);
    } else { const RO = mix(RI + W, 56, smooth((f - 4))), dd = cy - ty; for (let i = 0; i < 110; i++) { const a = i / 110 * TAU - Math.PI / 2, off = a + Math.PI / 2; let q = wob(a); const s = Math.abs(Math.sin(off)) * dd; if (s < RO && Math.cos(off) > 0) q = Math.max(q, dd * Math.cos(off) + Math.sqrt(RO * RO - s * s)); pts.push([Math.cos(a) * q, cy + Math.sin(a) * q]); } }
    const path = poly(relax(pts, 5, 9));
    if (step === 3) { target(); }
    const back = step >= 4 ? smooth(f - 4) : 0, kind = o.kind || 'lobed';
    cytoplasm(c, path, 0, cy, 118, t, { reach: 1.45, grain: o.grain ?? 54, inside: q => {
      const ny = cy + 26 + back * 22; q.save(); q.translate(0, ny); q.rotate(Math.sin(t * .4) * .06); if (kind === 'kidney') q.drawImage(kidney(), -62, -44, 124, 93); else lobed(q, [[-46, -6 - back * 14], [-20, 16 + back * 6], [16, 18 + back * 6], [44, -4 - back * 14]].map(([a, b], i) => [a, b + Math.sin(t + i) * 1.5]), 20); q.restore();
      // small sacs that carry the breakdown machinery; they join the vesicle in the last stage
      for (let i = 0; i < 6; i++) { const m = step === 5 ? smooth((p - i * .04) / .3) : 0, a = [-1, 1, -1, 1, -1, 1][i], h = [a * (58 + (i * 37) % 23), cy - 46 + ((i * 29) % 5) * 15], j = [a * 34 * Math.cos(i * .9), ty + 34 * Math.sin(i * .9)], X = mix(h[0], j[0], m) + Math.sin(t * .8 + i * 2) * 3, Y = mix(h[1], j[1], m) + Math.cos(t * .7 + i) * 3, g = q.createRadialGradient(X - 3, Y - 3, 1, X, Y, 9); g.addColorStop(0, '#ffe2b8'); g.addColorStop(.5, '#fb923c'); g.addColorStop(1, '#a6480f'); fade(q, 1 - smooth((m - .75) / .25), () => { q.fillStyle = g; q.beginPath(); q.arc(X, Y, 8.5, 0, TAU); q.fill(); q.strokeStyle = '#7a330a'; q.lineWidth = 1.2; q.stroke(); }); }
    } });
    if (step >= 4) { const m = step === 5 ? smooth(p / .4) : 0, r = mix(RI, 46, smooth(f - 4)), v = closed(outline(0, ty, r, t, 5, { n: 24, amp: .55 })), g = c.createRadialGradient(-14, ty - 16, 4, 0, ty, r); g.addColorStop(0, tint('#8fd0cc', '#ffd9a0', m)); g.addColorStop(1, tint('#2f6f78', '#c25d1e', m)); c.fillStyle = g; c.fill(v); target(); c.strokeStyle = tint('#3a5f86', '#7a330a', m); c.lineWidth = 7; c.stroke(v); c.strokeStyle = tint('#d8f6ff', '#ffd3a1', m); c.lineWidth = 3; c.stroke(v); }
    if (step === 2) target(); info.cell = [x, y + cy * k]; info.nuc = [x + 34 * k, y + (cy + 40 + (step >= 4 ? 22 * smooth(f - 4) : 0)) * k];
  } else target();
  c.restore(); info.target = [x, y + ty * k]; if (info.gap) info.gap = [x + info.gap[0] * k, y + info.gap[1] * k]; return info;
}
// Where an antibody sits when one of its tips holds surface site i of a rod of length L (in the rod's own frame).
const SITES = [[-.27, -1], [.02, -1], [.3, -1], [-.14, 1], [.17, 1]];
function tagPose(L, i, z, h = .05) { const [kx, s] = SITES[i], out = kx < 0 ? -1 : 1; return [kx * L + out * 65 * z, s * (L * .345 * .47 + L * h + 112 * z), s < 0 ? Math.PI : 0]; }
function engulfTarget(c, x, y, L, t, tilt, o, f) {
  const u = clamp((f - 5.22) / .7); if (f >= 5.22) { pieces(c, x, y, L, u, t, tilt); if (f < 5.4) fade(c, 1 - (f - 5.22) / .18, () => rod(c, x, y, L, t, { rot: tilt, tail: 0, antigen: o.antigen })); } else rod(c, x, y, L, t, { rot: tilt, tail: clamp((3.85 - f) / .5), antigen: o.antigen });
  if (o.tags !== undefined && f < 5.3) fade(c, 1 - clamp((f - 5.14) / .16), () => { c.save(); c.translate(x, y); c.rotate(tilt); for (const i of [0, 2, 3, 4]) { const [px, py, pr] = tagPose(L, i, .185); antibody(c, px, py, o.tags, .185, pr + Math.sin(t * 1.5 + i * 3) * .05); } c.restore(); });
}

// ── fluid ──────────────────────────────────────────────────────────────────
const dropSprite = () => once('drop', () => canvasOf(30, 38, 3, c => { c.beginPath(); c.moveTo(15, 3); c.bezierCurveTo(18, 12, 27, 18, 27, 25); c.arc(15, 24.5, 12, .04, Math.PI - .04); c.bezierCurveTo(3, 18, 12, 12, 15, 3); c.closePath(); const g = c.createRadialGradient(11, 19, 1, 15, 23, 15); g.addColorStop(0, '#f3fdff'); g.addColorStop(.35, '#9fe6ff'); g.addColorStop(1, '#2583b8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#d9f6ff'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(10.5, 20, 2.2, 4, .3, 0, TAU); c.fill(); }));
function drop(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(dropSprite(), -s, -s * 1.27, 2 * s, 2.54 * s); c.restore(); }

// Enlarged ground: loose fibres in clear tissue fluid.
function matrix(c, x0, y0, w, h, cols = ['#7c4c48', '#6a3f41', '#4c2a31'], soft = 1) {
  c.fillStyle = wash(c, [[0, cols[0]], [.5, cols[1]], [1, cols[2]]], 0, y0, 0, y0 + h); c.fillRect(x0, y0, w, h); const r = rng(71);
  for (let i = 0; i < 34; i++) { const y = y0 + r() * h, b = (r() - .5) * 120; c.lineWidth = 2 + r() * 9; c.strokeStyle = [`rgba(236,200,176,${.16 * soft})`, `rgba(30,20,28,${.24 * soft})`, `rgba(214,170,150,${.13 * soft})`][i % 3]; c.beginPath(); c.moveTo(x0 - 20, y); c.bezierCurveTo(x0 + w * .3, y + b, x0 + w * .7, y - b, x0 + w + 20, y + b * .4); c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = x0 + r() * w, y = y0 + r() * h; glow(c, x, y, 12 + r() * 26, soft < 1 ? '#9fe3d6' : '#e9b7a4', .07); }
}

// ── frames and words ───────────────────────────────────────────────────────
const FONT = s => `700 ${s}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
const width = (c, p, s = 22) => { c.save(); c.font = FONT(s); const w = c.measureText(D.tr(p)).width; c.restore(); return w; };
function text(c, p, x, y, col = C.chalk, size = 22, align = 'left') { c.save(); c.font = FONT(size); c.fillStyle = col; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(D.tr(p), x, y); c.restore(); }
function wrap(c, p, x, y, max, col = C.chalk, size = 22, align = 'left', lead = 1.36) { const s = D.tr(p); c.save(); c.font = FONT(size); const en = /\s/.test(s) && !/[\u4e00-\u9fff]/.test(s), words = en ? s.split(/\s+/) : Array.from(s), sep = en ? ' ' : ''; const lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + sep + w : w; if (cur && c.measureText(n).width > max && !/^[，。；、：）！？]/.test(w)) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); c.fillStyle = col; c.textAlign = align; lines.forEach((l, i) => c.fillText(l, x, y + i * size * lead)); c.restore(); return lines.length; }
// Pill label; "to" draws a leader line to the thing it names.
function pill(c, p, x, y, col, { to = null, align = 'left', lim = [22, 938], size = 22 } = {}) {
  c.save(); c.font = FONT(size); const str = D.tr(p), w = c.measureText(str).width + 26, h = 36; if (align === 'right') x -= w; if (align === 'center') x -= w / 2; x = Math.max(lim[0], Math.min(lim[1] - w, x));
  if (to) { const sx = Math.max(x + 18, Math.min(x + w - 18, to[0])), sy = y + h / 2; c.lineCap = 'round'; for (const [k, lw] of [[C.ink, 5], [col, 2.5]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.moveTo(sx, sy); c.lineTo(to[0], to[1]); c.stroke(); } c.fillStyle = col; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.beginPath(); c.arc(to[0], to[1], 5, 0, TAU); c.fill(); c.stroke(); }
  c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fillStyle = 'rgba(11,26,21,.9)'; c.fill(); c.strokeStyle = rgba(col, .8); c.lineWidth = 2; c.stroke(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(str, x + 13, y + 26); c.restore(); return [x, y, w, h];
}
function arrow(c, x0, y0, x1, y1, col, w = 4) { const a = Math.atan2(y1 - y0, x1 - x0), L = w * 3.4; for (const [k, e] of [[C.ink, 3], [col, 0]]) { c.save(); c.strokeStyle = c.fillStyle = k; c.lineWidth = w + e; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * L * .8, y1 - Math.sin(a) * L * .8); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - .45) * L, y1 - Math.sin(a - .45) * L); c.lineTo(x1 - Math.cos(a + .45) * L, y1 - Math.sin(a + .45) * L); c.closePath(); if (e) c.stroke(); c.fill(); c.restore(); } }
function clipBox(c, R, r, fn) { c.save(); c.beginPath(); c.roundRect(R[0], R[1], R[2], R[3], r); c.clip(); fn(); c.restore(); }
function border(c, R, r = 14, col = C.edge, w = 2) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.roundRect(R[0], R[1], R[2], R[3], r); c.stroke(); c.restore(); }
function dashed(c, R, col = C.yellow, w = 3) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash([8, 5]); c.strokeRect(R[0], R[1], R[2], R[3]); c.restore(); }
function connect(c, a, b, alpha = .65) { const col = rgba(C.yellow, alpha); stroke(c, [[a[0] + a[2], a[1]], [b[0], b[1] + 8]], col, 2, [7, 6]); stroke(c, [[a[0] + a[2], a[1] + a[3]], [b[0], b[1] + b[3] - 8]], col, 2, [7, 6]); }
function page(c, title, note) { c.fillStyle = C.bg; c.fillRect(0, 0, 960, 600); text(c, title, 24, 40, C.yellow, 28); if (note) { const w = width(c, note); if (24 + width(c, title, 28) + 30 + w < 940) text(c, note, 938, 39, C.muted, 22, 'right'); } }
const foot = (c, p) => wrap(c, p, 24, 556, 914, C.muted, 22, 'left', 1.3);

root.ImmuneKit = { P, C, D, TAU, clamp, mix, mod, smooth, rgba, tint, rng, fade, once, canvasOf, layer, pic, closed, poly, area, stroke, wash, glow, speckle, cell, nucleus, sheetCell, sheet, paintAir, paintDermis, paintSkin, gapPath, paintGap, paintVessel, rbc, train, lobed, cytoplasm, ruffle, outline, whiteCell, squeeze, rod, group, spiral, pieces, shape, knob, antibody, tagPose, engulf, matrix, paintDomain, tipPath, drop, FONT, width, text, wrap, pill, arrow, clipBox, border, dashed, connect, page, foot, kidney, roundNuc };
root.ImmuneArt = root.ImmuneArt || {};
}(window));
