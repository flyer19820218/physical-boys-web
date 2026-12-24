/* Cell division tab 5 · fertilization, redrawn 2026-12-24 at one true scale for people.
 * Scale: S lesson pixels = 1 micrometre. Egg cell 120 µm, clear coat (zona pellucida) about 14 µm thick, coat cells (corona radiata) about 11 µm,
 * sperm 58 µm long with a head 5 µm long. The round magnifier redraws the very same scene larger, so it keeps the same proportions.
 * One loop lasts T seconds and is a pure function of (species, answer, elapsed). Time is compressed: the real events take about a day.
 * Pea has its own picture: pollen tube, no swimming cells. Uses ReproKit (repro_kit_1224_v1.js) without changing it.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, DAD, MOM, TAU, clamp, mix, mod, smooth, part, fade, rgba, tint, rng, once, canvasOf } = K;
const BOX = [340, 20, 600, 560], ST = [341, 21, 598, 492], T = 28;
const S = 1.8, E = [738, 284], RC = 60 * S, RI = RC + 4, RZ = RI + 14 * S, HEAD = 5 * S, TAIL = 53 * S;
const POLAR = -.98, ENTRY = Math.PI + .25, HOME = [E[0] - 34, E[1] + 6];
const FLUID = ['#3d3b5e', '#232c49', '#111c2e'];
const at = (a, r) => [E[0] + Math.cos(a) * r, E[1] + Math.sin(a) * r];

// ── nuclei and the chromosomes inside them ─────────────────────────────────
const HUMAN = [249, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51, 156];
const SETS = { 23: { rows: [4, 5, 5, 5, 4], dx: .34, dy: .325, len: HUMAN }, 24: { rows: [4, 5, 6, 5, 4], dx: .305, dy: .325, len: HUMAN.filter((_, i) => i !== 1).concat(135, 114) }, 7: { rows: [2, 3, 2], dx: .5, dy: .5, len: [250, 240, 232, 225, 218, 210, 200] } };
// Places in a unit circle; the longest chromosomes take the middle rows.
const slots = n => once('fz-slots' + n, () => { const o = SETS[n], q = [], m = (o.rows.length - 1) / 2, k = n === 7 ? .4 : .285; o.rows.forEach((w, r) => { for (let i = 0; i < w; i++) q.push([(i - (w - 1) / 2) * o.dx, (r - m) * o.dy, Math.abs(r - m) + Math.abs(i - (w - 1) / 2) * .1]); }); const L = [...o.len].sort((a, b) => b - a); [...q].sort((a, b) => a[2] - b[2]).forEach((p, i) => { p[2] = (.3 + .7 * L[i] / 250) * k; }); return q; });
function shell(c, x, y, r, a, col) { fade(c, a, () => {
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); g.addColorStop(0, tint(col, '#fffaf4', .82)); g.addColorStop(.5, rgba(tint(col, '#5b4688', .55), .82)); g.addColorStop(1, rgba(tint(col, '#241a45', .72), .93)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = '#2a1b3f'; c.lineWidth = r * .07; c.stroke(); c.setLineDash([r * .2, r * .05]); c.strokeStyle = tint(col, '#ffffff', .55); c.lineWidth = r * .035; c.stroke(); c.setLineDash([]);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * .03; c.beginPath(); c.arc(x, y, r * .87, 3.7, 4.75); c.stroke();
}); }
function mark(c, x, y, size, col) { c.save(); c.font = `700 ${size}px "Noto Sans TC", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(11,26,21,.85)'; c.lineWidth = size * .16; c.strokeText('?', x, y + size * .36); c.fillStyle = col; c.fillText('?', x, y + size * .36); c.restore(); }
/* The two nuclei meet and become one group. A, B = centres, r = radius of each, R = radius of the joint one, m = 0…1 joining.
 * near: drawn inside the magnifier, so chromosomes (or a question mark) are worth showing. */
function nuclei(c, A, B, ra, rb, R, m, n, rev, near, t) {
  const O = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], solo = 1 - part(m, .15, .6), one = part(m, .35, .8);
  if (one > 0) { K.glow(c, ...O, R * 1.5, C.yellow, .3 * one); shell(c, ...O, mix(Math.max(ra, rb) * 1.3, R, smooth(m)), one, '#a98ae0'); }
  if (ra > 0) shell(c, ...A, ra, solo * clamp(ra * 1), DAD); if (rb > 0) shell(c, ...B, rb, solo, MOM);
  if (!near) return;
  if (!rev) { if (ra > 9) fade(c, solo * part(ra, 14.5, 18.5), () => mark(c, ...A, ra * 1.15, DAD)); if (rb > 9) fade(c, solo * part(rb, 14.5, 18.5), () => mark(c, ...B, rb * 1.15, MOM)); fade(c, one, () => mark(c, ...O, R * 1.15, C.yellow)); return; }
  const g = smooth(part(m, .2, 1)), off = n === 7 ? .1 : .058;
  for (const [N, r, col, side] of [[A, ra, DAD, 1], [B, rb, MOM, -1]]) { if (r < 7) continue; slots(n).forEach(([x, y, l], i) => { const q = Math.max(6, Math.round(l * 120)), k = mix(r, R, g) / 120, w = Math.sin(t * .9 + i * 1.7) * .015; K.chrom(c, mix(N[0] + (x + w) * r, O[0] + (x + side * off) * R, g), mix(N[1] + y * r, O[1] + y * R, g) + w * r, q, col, { s: k, rot: (1 - g) * Math.sin(i * 5.3 + side) * .5, a: part(r, 8, 16) }); }); }
}

// ── the egg with its two coats ─────────────────────────────────────────────
function paintEgg(q) { // centre 0,0; lesson pixels
  const r = rng(77);
  for (let i = 5; i > 0; i--) { q.fillStyle = 'rgba(4,8,20,.07)'; q.beginPath(); q.arc(3, 6, RZ + i * 3, 0, TAU); q.fill(); }
  let g = q.createRadialGradient(0, 0, RI - 2, 0, 0, RZ + 1); g.addColorStop(0, '#a779b8'); g.addColorStop(.35, '#b98cc6'); g.addColorStop(.8, '#d6b1dc'); g.addColorStop(1, '#f0d8f0'); q.fillStyle = g; q.beginPath(); q.arc(0, 0, RZ, 0, TAU); q.fill();
  q.save(); q.beginPath(); q.arc(0, 0, RZ, 0, TAU); q.clip();
  for (let i = 0; i < 620; i++) { const a = r() * TAU, d = mix(RI, RZ, r()), w = .02 + r() * .07; q.strokeStyle = i % 2 ? 'rgba(255,240,255,.16)' : 'rgba(96,52,120,.13)'; q.lineWidth = .4 + r() * .8; q.beginPath(); q.arc((r() - .5) * 3, (r() - .5) * 3, d, a, a + w); q.stroke(); }
  for (let i = 0; i < 190; i++) { const a = r() * TAU, b = a + (r() - .5) * .05; q.strokeStyle = 'rgba(110,58,96,.3)'; q.lineWidth = .5; q.beginPath(); q.moveTo(Math.cos(a) * RI, Math.sin(a) * RI); q.lineTo(Math.cos(b) * (RZ - r() * 6), Math.sin(b) * (RZ - r() * 6)); q.stroke(); }
  g = q.createLinearGradient(-RZ * .7, -RZ * .7, RZ * .7, RZ * .7); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.35, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(48,20,72,.42)'); q.fillStyle = g; q.fillRect(-RZ, -RZ, 2 * RZ, 2 * RZ); q.restore();
  q.strokeStyle = 'rgba(66,34,86,.8)'; q.lineWidth = 1.5; q.beginPath(); q.arc(0, 0, RZ, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(255,240,255,.85)'; q.lineWidth = .8; q.beginPath(); q.arc(0, 0, RZ - .8, 0, TAU); q.stroke();
  // narrow space, wider where the small polar body sits
  q.fillStyle = '#4a2c57'; q.beginPath(); q.arc(0, 0, RI, 0, TAU); q.fill();
  const rim = []; for (let i = 0; i < 180; i++) { const a = i / 180 * TAU, d = Math.atan2(Math.sin(a - POLAR - .09), Math.cos(a - POLAR - .09)); const k = RC - 15 * Math.exp(-((d / .2) ** 4)); rim.push([Math.cos(a) * k, Math.sin(a) * k]); } const cell = K.poly(rim);
  g = q.createRadialGradient(-RC * .36, -RC * .42, RC * .04, 0, 0, RC * 1.06); g.addColorStop(0, '#fff7e4'); g.addColorStop(.36, '#fae0b4'); g.addColorStop(.7, '#e6ae7c'); g.addColorStop(.92, '#b87355'); g.addColorStop(1, '#8a4a40'); q.fillStyle = g; q.fill(cell); q.save(); q.clip(cell);
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * RC * .8; K.glow(q, Math.cos(a) * d, Math.sin(a) * d, 10 + r() * 24, i % 2 ? '#fff3d8' : '#a8603f', .2); }
  for (let i = 0; i < 1500; i++) { const a = r() * TAU, d = Math.sqrt(r()) * RC * .97, z = .4 + r() * r() * 1.8, x = Math.cos(a) * d, y = Math.sin(a) * d; q.fillStyle = ['rgba(255,250,232,.5)', 'rgba(140,74,50,.3)', 'rgba(255,218,160,.55)', 'rgba(196,120,96,.35)'][i % 4]; q.beginPath(); q.arc(x, y, z, 0, TAU); q.fill(); if (z > 1.3) { q.fillStyle = 'rgba(255,255,255,.45)'; q.beginPath(); q.arc(x - z * .3, y - z * .35, z * .3, 0, TAU); q.fill(); } }
  for (let i = 0; i < 170; i++) { const a = r() * TAU, d = RC - 3 - r() * 3; q.fillStyle = 'rgba(255,238,190,.85)'; q.beginPath(); q.arc(Math.cos(a) * d, Math.sin(a) * d, .75, 0, TAU); q.fill(); }
  q.restore(); q.strokeStyle = '#6d3530'; q.lineWidth = 2; q.stroke(cell); q.strokeStyle = '#ffe9c8'; q.lineWidth = .9; q.stroke(cell);
  K.glow(q, -46, -56, 40, '#ffffff', .4);
}
const FINE = [566, 134, 322, 300];
function egg(c, k) { // k = how many times larger it will be shown
  if (k < 2) { const im = once('fz-egg', () => canvasOf(300, 300, 2, q => { q.translate(150, 150); paintEgg(q); })); c.drawImage(im, E[0] - 150, E[1] - 150, 300, 300); return; }
  const im = once('fz-egg-fine', () => canvasOf(FINE[2], FINE[3], 5, q => { q.translate(E[0] - FINE[0], E[1] - FINE[1]); paintEgg(q); })); c.drawImage(im, ...FINE);
}
const cellSprite = (v, near) => once('fz-cor' + v + near, () => canvasOf(36, 36, near ? 6 : 1.5, q => {
  q.translate(18, 18); const r = rng(200 + v), tall = v < 4, pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, k = 1 + (r() - .5) * .16; pts.push([Math.cos(a) * (tall ? 11.6 : 10.2) * k, Math.sin(a) * (tall ? 8.6 : 9.6) * k]); }
  for (let i = 0; i < 5; i++) { const y = (i - 2) * 2.6; K.stroke(q, [[-9, y], [-15 - r() * 2, y * 1.15]], '#8c4657', 1.5); K.stroke(q, [[-9, y], [-15, y * 1.15]], '#e2a08e', .8); }
  K.cell(q, pts, { light: '#ffe6cf', mid: ['#ec9f8a', '#e7947f', '#f0a994'][v % 3], dark: '#8c4356', edge: '#5e2a40', rim: '#ffd9c6', wall: .8, gloss: .28, inside: z => { for (let i = 0; i < 46; i++) { z.fillStyle = i % 2 ? 'rgba(255,238,220,.4)' : 'rgba(110,44,60,.26)'; z.beginPath(); z.arc((r() - .5) * 20, (r() - .5) * 18, .3 + r() * .7, 0, TAU); z.fill(); } K.nucleus(z, 1 + r() * 2, (r() - .5) * 2, 4.6, 4, '#80579a'); } });
}));

// ── sperm ──────────────────────────────────────────────────────────────────
const headSprite = (lead, near) => once('fz-head' + lead + near, () => canvasOf(140, 90, near ? 1.4 : .2, q => { // 100 units long, facing right
  q.translate(70, 45); const h = new Path2D(); h.moveTo(50, 0); h.bezierCurveTo(48, -25, 10, -35, -22, -27); h.bezierCurveTo(-42, -21, -50, -12, -50, 0); h.bezierCurveTo(-50, 12, -42, 21, -22, 27); h.bezierCurveTo(10, 35, 48, 25, 50, 0); h.closePath();
  const g = q.createRadialGradient(4, -14, 3, 0, 2, 60); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, lead ? '#c6f8ff' : '#d3eef6'); g.addColorStop(.75, lead ? '#3fc3dd' : '#6fb4c9'); g.addColorStop(1, '#1d5a78'); q.fillStyle = g; q.fill(h); q.save(); q.clip(h);
  q.fillStyle = 'rgba(16,64,96,.4)'; q.beginPath(); q.ellipse(-16, 2, 26, 19, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.34)'; q.beginPath(); q.ellipse(34, 0, 34, 40, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(18,70,100,.55)'; q.lineWidth = 2.4; q.beginPath(); q.arc(48, 0, 44, 2.2, 4.1); q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.ellipse(4, -17, 19, 4.5, -.06, 0, TAU); q.fill(); q.restore();
  q.strokeStyle = '#0f3a50'; q.lineWidth = 5; q.stroke(h); q.strokeStyle = 'rgba(232,252,255,.85)'; q.lineWidth = 1.8; q.stroke(h);
}));
// A track is an even polyline (2 px steps). The tail lies along the track already swum, plus a travelling wave.
const STEP = 2;
function spot(tr, d) { const i = d / STEP, n = tr.length - 1; if (i <= 0) { const a = tr[0], b = tr[1]; return [a[0] + (b[0] - a[0]) * i, a[1] + (b[1] - a[1]) * i, b[0] - a[0], b[1] - a[1]]; } const j = Math.min(n - 1, Math.floor(i)), f = Math.min(1, i - j), a = tr[j], b = tr[j + 1], e = tr[Math.max(0, j - 3)], h = tr[Math.min(n, j + 4)]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), h[0] - e[0], h[1] - e[1]]; }
function swim(c, tr, d, ph, beat, { lead = 0, tail = 1, a = 1, head = 1, near = false } = {}) {
  const p = spot(tr, d), dir = Math.atan2(p[3], p[2]), yaw = Math.sin(ph) * .17 * beat, n = 26, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, back = HEAD * .46 + u * TAIL * tail, q = spot(tr, d - back), L = Math.hypot(q[2], q[3]) || 1, w = 8.2 * beat * Math.pow(u, .75) * Math.sin(u * 10.4 - ph + .6) - Math.tan(yaw) * back * Math.exp(-back / 9); pts.push([q[0] - q[3] / L * w, q[1] + q[2] / L * w]); }
  fade(c, a, () => {
    if (tail > .02) { K.stroke(c, pts, 'rgba(6,16,30,.6)', near ? 2.5 : 3.2); const col = lead ? '#f2feff' : '#d2eef8', w = near ? .85 : 1.3; K.stroke(c, pts, col, w); K.stroke(c, pts.slice(0, 17), col, w * 1.3); K.stroke(c, pts.slice(0, 4), '#0f3a50', 2.2); K.stroke(c, pts.slice(0, 4), lead ? '#8fe6f5' : '#8cc3d6', 1.6); }
    if (head > 0) { c.save(); c.translate(p[0], p[1]); c.rotate(dir + yaw); const k = HEAD / 100 * head; c.drawImage(headSprite(lead, near), -70 * k, -45 * k, 140 * k, 90 * k); c.restore(); }
  }); return p;
}
const cut = (tr, r) => { let i = 0; while (i < tr.length - 1 && Math.hypot(tr[i][0] - E[0], tr[i][1] - E[1]) > r) i++; return i * STEP; };
const lead = once('fz-lead', () => { const c0 = at(ENTRY, RZ), tr = K.curve([[352, 178], [420, 214], [492, 196], [560, 214], c0, at(ENTRY + .05, RC - 6), HOME], STEP); return { tr, touch: cut(tr, RZ + HEAD * .5), inn: cut(tr, RC - 4), end: (tr.length - 1) * STEP }; });
const crowd = once('fz-crowd', () => { const r = rng(1224), out = [];
  for (let i = 0; i < 34; i++) { let a = Math.PI + (r() - .5) * 4.7; if (Math.abs(a - ENTRY) < .42) a += a < ENTRY ? -.44 : .44;
    const stay = i % 5 === 4 ? RZ + 16 + r() * 38 : RZ + HEAD * .52, far = 250 + r() * 330, sw = (r() - .5) * .8, s = [E[0] - 60 + Math.cos(a + sw) * far, E[1] + Math.sin(a + sw) * far * .9], m1 = at(a + sw * .5 + (r() - .5) * .3, RZ + 120), m2 = at(a + (r() - .5) * .12, RZ + 46), tr = K.curve(stay > RZ + 10 ? [s, m1, at(a + .12, stay + 18), at(a, stay)] : [s, m1, m2, at(a, stay)], STEP), len = (tr.length - 1) * STEP;
    out.push({ tr, len, v: 34 + r() * 26, d0: r() * Math.min(150, len * .4), ph: r() * TAU, w: 11 + r() * 4, over: i % 3 > 0 }); }
  // a few that swim past and miss
  for (let i = 0; i < 5; i++) { const y = [70, 236, 460, 120, 330][i], x = 200 - i * 40, tr = K.curve([[x, y], [x + 190, y - 26], [x + 330, y + (i % 2 ? 30 : -50)], [x + 480, i % 2 ? 560 : -60], [x + 560, i % 2 ? 700 : -200]], STEP); out.push({ tr, len: 1e4, miss: 1, v: 46 + i * 4, d0: 60 + i * 44, ph: i * 2, w: 13, over: 1 }); }
  return out; });
const corona = once('fz-corona', () => { const r = rng(31), out = []; const put = (a, d, gap, v) => { const p = at(a, d); if (lead.tr.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)) return; if (out.some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < gap)) return; out.push({ p, a: a + (r() - .5) * (v < 4 ? .2 : 6), d, v, z: r() * TAU, s: .92 + r() * .16 }); };
  for (let i = 0; i < 48; i++) put((i + r() * .25) / 48 * TAU, RZ + 13 + r() * 2, 16.5, i % 4); for (let i = 0; i < 520; i++) put(r() * TAU, RZ + 31 + Math.pow(r(), 1.5) * 33, 18.6, 4 + i % 4); return out; });

// ── the mammal scene, drawn once small and once in the magnifier ───────────
function when(t) { const { touch, inn, end } = lead; const d = t < 7 ? mix(26, touch, clamp(t / 7) * (1.12 - .12 * clamp(t / 7))) : t < 8.6 ? touch + Math.sin((t - 7) * 7) * .5 : t < 11.4 ? mix(touch, inn, smooth((t - 8.6) / 2.8)) : mix(inn, end, smooth((t - 11.4) / 2.2)); return { d, swell: part(t, 14, 16.6), egg2: part(t, 13, 16), go: part(t, 16, 18.8), join: clamp((t - 19.2) / 2.8), wave: part(t, 11.2, 13.8) }; }
const rN = 11 * S, RN = 15.5 * S;
function pair(w) { const mid = [E[0] - 4, E[1]], a = [mix(HOME[0], mid[0] - rN * 1.02, w.go), mix(HOME[1], mid[1], w.go)], s0 = at(POLAR + .06, RC - 28), b = [mix(s0[0], mid[0] + rN * 1.02, w.go), mix(s0[1], mid[1], w.go)], k = smooth(part(w.join, 0, .5)) * rN * .5; a[0] += k; b[0] -= k; return [a, b]; }
function scene(c, t, w, n, rev, k, view) { // view = [x, y, r] visible circle, or null for everything
  const near = k > 1.5, see = (x, y, m) => !view || Math.hypot(x - view[0], y - view[1]) < view[2] + m;
  if (!near) { K.glow(c, ...E, 235, '#b98cc6', .22); K.glow(c, ...E, 205, '#f0b7a0', .16); }
  egg(c, k);
  if (w.wave > 0) { fade(c, .8 - .45 * part(w.wave, .8, 1), () => { c.strokeStyle = 'rgba(255,214,92,.8)'; c.lineWidth = RZ - RI - 5; c.beginPath(); c.arc(...E, (RZ + RI) / 2, ENTRY - Math.PI * w.wave, ENTRY + Math.PI * w.wave); c.stroke(); }); if (w.wave < 1) for (const s of [-1, 1]) K.glow(c, ...at(ENTRY + s * Math.PI * w.wave, (RZ + RI) / 2), 20, '#fff0a0', .9); }
  const slit = part(t, 8.6, 11); if (slit > 0) { const a = Math.round(lead.touch / STEP) + 3, b = Math.round(mix(lead.touch, Math.min(w.d, lead.inn), slit) / STEP); if (b > a + 1) K.stroke(c, lead.tr.slice(a, b), 'rgba(74,40,92,.55)', 4); }
  if (see(...at(POLAR, RC), 20)) { K.polar(c, ...at(POLAR, RC - 4), 7.2); if (w.egg2 > 0) K.polar(c, ...at(POLAR + .17, RC - 3 - 4 * (1 - w.egg2)), 6.6 * w.egg2); }
  if (w.egg2 < 1) fade(c, 1 - w.egg2, () => { const p = at(POLAR + .06, RC - 28), u = [Math.cos(POLAR + .06), Math.sin(POLAR + .06)]; for (let i = -3; i <= 3; i++) K.stroke(c, K.curve([[p[0] - u[0] * 11, p[1] - u[1] * 11], [p[0] - u[1] * i * 2.6, p[1] + u[0] * i * 2.6], [p[0] + u[0] * 11, p[1] + u[1] * 11]], 3), 'rgba(120,70,96,.5)', .7); for (let i = -4; i <= 4; i++) K.chrom(c, p[0] - u[1] * i * 2, p[1] + u[0] * i * 2, 26, MOM, { s: .17, rot: POLAR + i * .2, dbl: true }); });
  const men = crowd.map((o, i) => { const go = o.d0 + o.v * t * (o.miss ? 1 : 1 - .15 * Math.sin(i)), held = go >= o.len, d = held ? o.len + Math.sin(t * 5 + i) * .5 : go; return { o, d, beat: held ? .62 : 1, ph: t * o.w + o.ph }; });
  for (const m of men) if (!m.o.over) { const p = spot(m.o.tr, m.d); if (see(p[0], p[1], 104)) swim(c, m.o.tr, m.d, m.ph, m.beat, { near }); }
  for (const q of corona) { const b = 1 + .012 * Math.sin(t * .8 + q.z), x = E[0] + (q.p[0] - E[0]) * b + Math.sin(t * .6 + q.z) * .7, y = E[1] + (q.p[1] - E[1]) * b; if (!see(x, y, 16)) continue; c.save(); c.translate(x, y); c.rotate(q.a + Math.sin(t * .5 + q.z) * .05); c.scale(q.s, q.s); c.drawImage(cellSprite(q.v, near), -18, -18, 36, 36); c.restore(); }
  for (const m of men) if (m.o.over) { const p = spot(m.o.tr, m.d); if (see(p[0], p[1], 104)) swim(c, m.o.tr, m.d, m.ph, m.beat, { near }); }
  const [A, B] = pair(w), gone = part(t, 13, 15.4); if (gone < 1) { const p = spot(lead.tr, w.d); if (!near) K.glow(c, p[0], p[1], 20, '#ffffff', .5 * (1 - gone)); swim(c, lead.tr, w.d, t * 14, t < 11 ? 1 : mix(1, .15, part(t, 11, 13)), { lead: 1, a: 1 - gone, near }); }
  const ra = mix(HEAD * .45, rN, w.swell) * part(t, 13.6, 14.4), rb = rN * w.egg2; if (ra > .5 || rb > .5) nuclei(c, A, B, ra, rb, RN, w.join, n, rev, near, t);
  return [A, B];
}
const pill = (c, p, x, y, col, o) => K.pill(c, p, x, y, col, { lim: [350, 932], ...o });
const count = (zh, en, n, rev) => rev ? P(`${zh} ${n} 條（一套）`, `${en}: ${n} (one set)`) : P(`${zh} ? 條`, `${en}: ?`);
function scaleBar(c, x, y, px, p) { const w = Math.max(px, K.width(c, p)); c.fillStyle = 'rgba(9,20,30,.72)'; c.beginPath(); c.roundRect(x - 8, y - 14, w + 18, 56, 10); c.fill(); K.stroke(c, [[x, y], [x + px, y]], C.chalk, 4); for (const q of [x, x + px]) K.stroke(c, [[q, y - 7], [q, y + 7]], C.chalk, 3); K.text(c, p, x, y + 32, C.chalk); }
function mammal(c, t, n, rev, human) {
  const w = when(t), [A, B] = pair(w), nuc = part(t, 13.4, 15.6), fin = part(w.join, .1, .9), lx = mix(456, 474, nuc), ly = mix(384, 376, nuc), lr = mix(100, 126, nuc);
  K.fluid(c, 'fert', ST, FLUID, 12); K.motes(c, ST, t, 22, '#d5e2ff'); scene(c, t, w, n, rev, 1, null);
  const h = spot(lead.tr, w.d), both = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], q = part(t, 13.6, 15.3), F = [mix(h[0], mix(HOME[0], both[0], q), nuc), mix(h[1], mix(HOME[1], both[1], q), nuc)];
  const spread = Math.hypot(A[0] - B[0], A[1] - B[1]) / 2 + rN * 1.35, M = mix(6.2, mix(lr / Math.max(spread, rN * 2.1), lr / (RN * 1.07), fin), nuc);
  if (human && t < 9) fade(c, 1 - part(t, 8.2, 9), () => { const y = E[1] + 40, x0 = E[0] - Math.sqrt(RC * RC - 1600), x1 = 2 * E[0] - x0; K.stroke(c, [[x0, y], [x1, y]], '#5a2430', 2.4); for (const [x, s] of [[x0, 1], [x1, -1]]) K.stroke(c, [[x + 10 * s, y - 7], [x, y], [x + 10 * s, y + 7]], '#5a2430', 2.4); const p = P('約 120 微米', 'about 120 µm'); K.text(c, p, E[0], y - 14, '#4a1a28', 24, 'center'); });
  K.lens(c, F, lr / M, lx, ly, lr, () => { c.translate(lx, ly); c.scale(M, M); c.translate(-F[0], -F[1]); const v = lr / M, g = c.createRadialGradient(F[0], F[1], 0, F[0], F[1], v); g.addColorStop(0, '#34375a'); g.addColorStop(1, '#1b2540'); c.fillStyle = g; c.fillRect(F[0] - v, F[1] - v, 2 * v, 2 * v); scene(c, t, w, n, rev, M, [F[0], F[1], v]); }, C.yellow);
  if (human && t < 13.4) fade(c, 1 - part(t, 12.8, 13.4), () => { const p = P('頭約 5 微米', 'about 5 µm'), b = HEAD * 6.2, y = ly + 45, tw = K.width(c, p); c.fillStyle = 'rgba(9,20,30,.78)'; c.beginPath(); c.roundRect(lx - tw / 2 - 8, y - 10, tw + 16, 46, 10); c.fill(); K.stroke(c, [[lx - b / 2, y], [lx + b / 2, y]], C.chalk, 3); for (const s of [-1, 1]) K.stroke(c, [[lx + s * b / 2, y - 6], [lx + s * b / 2, y + 6]], C.chalk, 3); K.text(c, p, lx, y + 29, C.chalk, 22, 'center'); });
  if (human) scaleBar(c, 360, 98, 50 * S, P('約 50 微米', 'about 50 µm')); else pill(c, P('哺乳類示意圖', 'Mammal model'), 350, 80, C.chalk);
  if (t < 8.6) fade(c, 1 - part(t, 8, 8.6), () => { const co = corona.reduce((a, q) => Math.hypot(q.p[0] - 652, q.p[1] - 432) < Math.hypot(a.p[0] - 652, a.p[1] - 432) ? q : a); pill(c, P('放射冠細胞', 'Corona cells'), 570, 470, '#ffc9b0', { to: co.p }); pill(c, P('透明帶', 'Zona'), 932, 470, '#ecc8f0', { align: 'right', to: at(.92, (RZ + RI) / 2) }); });
  else if (t < 13.8) fade(c, part(t, 8.6, 9.2) * (1 - part(t, 13.2, 13.8)), () => pill(c, P('受精：只有一個精子進入', 'Fertilization: one enters'), 932, 470, C.yellow, { align: 'right' }));
  else if (t < 19) fade(c, part(t, 13.8, 14.4) * (1 - part(t, 18.4, 19)), () => pill(c, P('其他精子被擋在外面', 'Other sperm are blocked'), 932, 470, C.chalk, { align: 'right' }));
}

// ── pea: a pollen tube brings a cell without a tail to the egg cell ────────
const TUBE = once('fz-tube', () => K.curve([[676, 118], [692, 132], [716, 140], [734, 172], [742, 214], [768, 246], [806, 262], [820, 288], [812, 306], [800, 311]], 2));
const OV = [268, 322, 376, 430];
function paintPistil(q) {
  const r = rng(8), wall = K.closed([[744, 206], [778, 216], [826, 244], [856, 310], [858, 390], [832, 456], [790, 488], [754, 470], [724, 410], [712, 330], [716, 256]]), room = K.closed([[754, 232], [780, 238], [814, 260], [838, 314], [840, 386], [818, 444], [788, 468], [764, 454], [740, 404], [729, 330], [733, 262]]);
  const stalk = K.curve([[786, 470], [792, 500], [790, 540]], 3), style = K.curve([[752, 226], [744, 190], [730, 156], [706, 134], [680, 120]], 3);
  for (const [a, b, d] of [[780, 486, -.75], [800, 486, .7]]) { q.save(); q.translate(a, b); q.rotate(d); const p = K.closed([[0, 12], [-15, -14], [-10, -48], [0, -66], [10, -48], [15, -14]]); q.fillStyle = K.wash(q, [[0, '#8fc56a'], [1, '#3f7a3c']], -14, -40, 16, 10); q.fill(p); q.strokeStyle = '#24502b'; q.lineWidth = 2; q.stroke(p); K.stroke(q, [[0, 8], [0, -56]], 'rgba(226,246,190,.6)', 1.4); q.restore(); }
  K.tube(q, stalk, () => 24, ['#2f6a35', '#6fae55', '#bfe08f']);
  K.tube(q, style, u => mix(30, 19, u), ['#34703a', '#7fbd62', '#d3eca6']); q.fillStyle = 'rgba(238,246,204,.75)'; q.fill(K.ribbon(style, u => mix(13, 8, u)));
  for (let i = 4; i > 0; i--) { q.strokeStyle = 'rgba(4,14,10,.12)'; q.lineWidth = i * 4; q.stroke(wall); } q.fillStyle = K.wash(q, [[0, '#cbe79c'], [.4, '#83c063'], [1, '#2f6c38']], 712, 230, 862, 420); q.fill(wall); q.strokeStyle = '#1f4a28'; q.lineWidth = 2.6; q.stroke(wall); q.save(); q.clip(wall); for (let i = 0; i < 420; i++) { const x = 706 + r() * 160, y = 200 + r() * 296; q.strokeStyle = i % 2 ? 'rgba(240,255,206,.3)' : 'rgba(26,74,34,.22)'; q.lineWidth = 1; q.beginPath(); q.ellipse(x, y, 4.4, 3.2, r() * 3, 0, TAU); q.stroke(); } q.restore();
  const g = q.createRadialGradient(770, 320, 10, 784, 350, 140); g.addColorStop(0, '#41693f'); g.addColorStop(1, '#1b3a25'); q.fillStyle = g; q.fill(room); q.strokeStyle = '#e6f5bd'; q.lineWidth = 2; q.stroke(room);
  OV.forEach((y, i) => { const x = [776, 778, 778, 776][i], e = [824, 838, 838, 826][i]; const f = K.curve([[e + 6, y - 14], [e - 8, y - 12], [x + 24, y - 1]], 2); K.stroke(q, f, '#2b5a30', 10); K.stroke(q, f, '#b8dd8c', 6.4); const o = K.closed([[x - 32, y + 2], [x - 20, y - 18], [x + 6, y - 21], [x + 25, y - 12], [x + 30, y + 3], [x + 18, y + 18], [x - 8, y + 21], [x - 27, y + 15]]); q.fillStyle = K.wash(q, [[0, '#f4fbd4'], [.5, '#c6e39a'], [1, '#6fa352']], x - 14, y - 20, x + 12, y + 22); q.fill(o); q.strokeStyle = '#3a6a34'; q.lineWidth = 2; q.stroke(o); q.fillStyle = 'rgba(255,240,226,.85)'; q.beginPath(); q.ellipse(x + 2, y, 15, 9, 0, 0, TAU); q.fill(); q.strokeStyle = '#a77f86'; q.lineWidth = 1; q.stroke(); q.fillStyle = MOM; q.beginPath(); q.arc(x + 11, y - 2, 4, 0, TAU); q.fill(); q.strokeStyle = '#7d2f57'; q.stroke(); K.stroke(q, [[x + 28, y - 11], [x + 18, y - 6]], '#4a6a34', 2.4); });
  for (let i = 0; i < 34; i++) { const a = r() * TAU, x = 677 + Math.cos(a) * 15 * r(), y = 117 + Math.sin(a) * 10; q.fillStyle = tint('#f1f5b0', '#a5c65e', r()); q.beginPath(); q.arc(x, y, 3.6, 0, TAU); q.fill(); q.strokeStyle = 'rgba(70,104,40,.7)'; q.lineWidth = .8; q.stroke(); }
}
function grain(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); const g = c.createRadialGradient(-r * .3, -r * .4, 1, 0, 0, r * 1.2); g.addColorStop(0, '#fff6b8'); g.addColorStop(.5, '#f2c444'); g.addColorStop(1, '#9a6413'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 1.18, r * .86, 0, 0, TAU); c.fill(); c.strokeStyle = '#6b430c'; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(110,68,10,.7)'; for (const k of [-.38, .1]) { c.beginPath(); c.ellipse(0, k * r, r * .95, r * .16, 0, 0, Math.PI); c.stroke(); } c.restore(); }
function peaClose(c, x, y, r, t, rev) { // inside one ovule; the opening is at the right, as in the picture beside it
  const join = clamp((t - 19.2) / 2.8), go = part(t, 14.4, 18.8), z = mix(1, 2.35, part(t, 12.6, 15)) * mix(1, 1.32, part(join, .1, .9)), EC = [44, -4], rn = 19, RJ = 35, foc = [mix(6, 43, part(t, 12.6, 15)), mix(0, -4, part(t, 12.6, 15))];
  c.save(); c.translate(x, y); c.scale(z, z); c.translate(-foc[0], -foc[1]); c.fillStyle = '#7fae5c'; c.fillRect(-300, -300, 700, 600);
  const tis = once('fz-ovule', () => canvasOf(420, 340, 3, q => { q.translate(190, 170); const g0 = rng(14); q.fillStyle = '#86b563'; q.fillRect(-190, -170, 420, 340); for (let j = -8; j < 9; j++) for (let i = -9; i < 12; i++) { const a = i * 22 + (j % 2) * 11, b = j * 20, pts = []; for (let k = 0; k < 6; k++) { const v = k / 6 * TAU + .5; pts.push([a + Math.cos(v) * (11.6 + g0()), b + Math.sin(v) * (10.4 + g0())]); } K.cell(q, pts, { light: '#eef8c8', mid: '#b5d98a', dark: '#6b9c4e', edge: '#4a7a3a', rim: '#e6f4be', wall: 1.2, inside: h => K.nucleus(h, a + 2, b, 3, 2.7, '#8a86b4') }); }
    // embryo sac
    const sac = K.closed([[-112, 0], [-84, -52], [-20, -70], [44, -62], [86, -30], [98, 0], [84, 30], [44, 60], [-20, 70], [-84, 52]]), g = q.createRadialGradient(-20, -24, 10, -10, 0, 120); g.addColorStop(0, '#fffaf0'); g.addColorStop(.6, '#f3dcd8'); g.addColorStop(1, '#c79aa6'); q.fillStyle = g; q.fill(sac); q.strokeStyle = '#7a4a5c'; q.lineWidth = 4; q.stroke(sac); q.strokeStyle = '#ffeef0'; q.lineWidth = 1.6; q.stroke(sac); q.save(); q.clip(sac); for (let i = 0; i < 240; i++) { q.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(160,96,120,.2)'; q.beginPath(); q.arc(-110 + g0() * 210, -70 + g0() * 140, .6 + g0() * 1.8, 0, TAU); q.fill(); } q.restore();
    // opening to the outside
    q.fillStyle = '#23402a'; q.beginPath(); q.moveTo(94, -5); q.quadraticCurveTo(140, -16, 240, -20); q.lineTo(240, 16); q.quadraticCurveTo(140, 12, 94, 7); q.fill();
    K.cell(q, [[0, -4], [8, -34], [34, -46], [64, -38], [82, -18], [86, 2], [74, 26], [48, 38], [18, 32], [4, 16]], { light: '#fff6e6', mid: '#f6cdb4', dark: '#b56d72', edge: '#7a3d50', rim: '#ffe9dc', wall: 2, gloss: .2, inside: h => K.speckle(h, 0, -46, 90, 86, 110, ['rgba(255,255,240,.6)', 'rgba(170,90,80,.28)'], g0, 1.3) }); })); c.drawImage(tis, -190, -170, 420, 340);
  // tube arriving through the opening
  const tip = mix(230, 80, part(t, 6.4, 10)), tu = K.curve([[250, -4], [180, -3], [130, 0], [tip, 0]].filter((p, i) => i === 3 || p[0] > tip + 8), 3); if (tip < 226 && tu.length > 3) fade(c, 1 - part(t, 13, 15), () => { K.tube(c, tu, u => 15 - 3 * Math.pow(u, 6), ['#9a6a1a', '#eabf52', '#fff3b8']); });
  const A0 = [mix(tip + 7, 70, part(t, 10.4, 13)), 0], A = [mix(A0[0], EC[0] - rn * 1.03, go), mix(0, EC[1], go) - Math.sin(go * Math.PI) * 17], B = [mix(EC[0] - 6, EC[0] + rn * 1.03, go), EC[1] + Math.sin(go * Math.PI) * 11], pull = smooth(part(join, 0, .5)) * rn * .5; A[0] += pull; B[0] -= pull;
  const ra = mix(6.5, rn, part(t, 13, 16)); if (tip < 220) nuclei(c, A, B, ra, mix(14, rn, part(t, 13, 16)), RJ, join, 7, rev, true, t); else shell(c, ...B, 14, 1, MOM);
  c.restore();
}
function pea(c, t, rev) {
  K.fluid(c, 'pea', ST, ['#2e5a49', '#1c3f36', '#102720'], 5); K.motes(c, ST, t, 14, '#fff3c0'); K.layer(c, 'fz-pistil', [640, 60, 260, 460], paintPistil, 1.6);
  const L = TUBE.length, u = part(t, .6, 9.6), m = Math.max(3, Math.floor(u * L)), done = TUBE.slice(0, m); if (u > .01) { K.stroke(c, done, 'rgba(60,38,8,.75)', 8); K.stroke(c, done, '#e9b840', 5.4); K.stroke(c, done.map(p => [p[0] - .8, p[1] - .9]), 'rgba(255,250,206,.85)', 1.5); const h = done[m - 1], q = done[Math.max(0, m - 6)]; K.glow(c, ...h, 14, '#fff0a0', .7); c.fillStyle = DAD; c.strokeStyle = '#0d3a4a'; c.lineWidth = 1.4; if (t < 13) { c.beginPath(); c.arc(...(t < 9.6 ? q : h), 3.6, 0, TAU); c.fill(); c.stroke(); } }
  grain(c, 671, 107, 12, -.4); grain(c, 692, 112, 10, .5); grain(c, 657, 118, 9, .2);
  fade(c, part(t, 20, 21.4), () => { K.glow(c, 789, 320, 14, C.yellow, .8); c.fillStyle = C.yellow; c.strokeStyle = '#6b430c'; c.lineWidth = 1.2; c.beginPath(); c.arc(789, 320, 5, 0, TAU); c.fill(); c.stroke(); });
  const o = [778, 322]; K.lens(c, o, 34, 474, 376, 126, () => peaClose(c, 474, 376, 126, t, rev), C.yellow);
  pill(c, P('示意圖，未按比例', 'Not to scale'), 350, 80, C.chalk); const a = 1 - part(t, 18.4, 19);
  fade(c, a, () => { pill(c, P('花粉', 'Pollen'), 570, 80, '#ffe08a', { to: [664, 106] }); if (u > .3) fade(c, part(u, .3, .4), () => pill(c, P('花粉管', 'Pollen tube'), 932, 150, '#ffd05a', { align: 'right', to: [735, 176] })); pill(c, P('胚珠', 'Ovule'), 932, 470, '#d9f2a6', { align: 'right', to: [790, 436] }); });
}

root.CellDivisionFertilization = { T, draw(c, sp, rev, time) {
  const t = mod(time, T), kind = sp.n === 7 ? 'pea' : sp.n === 23 ? 'human' : 'chimp', end = t > 22;
  c.save(); c.beginPath(); c.roundRect(...ST, [15, 15, 0, 0]); c.clip(); if (kind === 'pea') pea(c, t, rev); else mammal(c, t, sp.n, rev, kind === 'human');
  const one = part(t, 21, 21.8), top = 30; fade(c, 1 - part(t, 20.2, 20.9), () => { const s = kind === 'pea' ? ['精細胞', 'Sperm cell', '卵細胞', 'Egg cell'] : ['精子', 'Sperm', '卵', 'Egg']; pill(c, count(s[0], s[1], sp.n, rev), 350, top, DAD); pill(c, count(s[2], s[3], sp.n, rev), 932, top, MOM, { align: 'right' }); });
  fade(c, one, () => pill(c, rev ? P(`受精卵 ${sp.body} 條（兩套，${sp.n} 對）`, `Zygote: ${sp.body} (two sets, ${sp.n} pairs)`) : P('受精卵 ? 條', 'Zygote: ?'), 350, top, C.yellow));
  const veil = Math.max(part(t, T - .5, T), time >= T ? 1 - part(t, 0, .5) : 0); if (veil > 0) { c.fillStyle = `rgba(17,38,31,${veil})`; c.fillRect(...ST); }
  c.restore(); K.border(c, BOX, 16); K.stroke(c, [[341, 513], [939, 513]], C.edge, 2);
} };
}(window));
