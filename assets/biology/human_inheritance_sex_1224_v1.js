/* Human inheritance tab 4 · boy or girl: who decides? Whole picture redrawn 2026-12-24.
 * window.InheritSexArt(c, s, t, {CHR, XC, YC}); the lesson file keeps its older drawing only as a fallback.
 * 0 karyotype · 1 meiosis · 2 fertilization · 3 every child is a new draw. Pure function of (state, elapsed seconds).
 * Cyan = from the father, pink = from the mother. Chromosome lengths follow the size table passed in; in stages 1–3
 * the sex pair is drawn larger than the other 22 pairs, and the left column says so.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, DAD, MOM, TAU, clamp, mix, mod, smooth, part, fade, rgba, tint } = K;
const PER = [10.5, 12, 14, 17], UNIT = .45, X0 = 284, X1 = 944, XM = (X0 + X1) / 2;
let CHR, XC, YC;
const spec = i => i < 22 ? CHR[i] : i === 22 ? XC : YC; // 22 = X, 23 = Y
const N = x => P(x, x.replace('＋', '+')), light = col => tint(col, '#ffffff', .55);
const shade = (col, dark) => dark ? tint(col, '#1b2f8a', .34) : tint(col, '#ffffff', .12);

// ── one chromosome: rounded arms, a waist at the centromere, bands shared by both members of a pair ──
function sprite(i, col, dbl, mini) { return K.once(`isx${i}${col}${dbl}${mini}`, () => {
  const [mb, cen] = spec(i), L = Math.max(mini ? 24 : 15, mb * UNIT), W = mini ? 9 : 5.8, up = L * cen;
  const im = K.canvasOf(52, L + 12, mini ? 2 : 3, c => {
    c.translate(26, 6 + up);
    const arm = s => {
      const p = new Path2D(), A = [], n = 26, X = v => s * (dbl ? (mini ? 5 : 2.6) + 5.2 * clamp(Math.abs(v) / 26) : 0);
      for (let k = 0; k <= n; k++) { const v = mix(-up, L - up, .5 - .5 * Math.cos(k / n * Math.PI)), e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(v + up, L - up - v, W) / W, 2)))); A.push([X(v), v, W * e * (1 - .4 * Math.exp(-v * v / 12)) + .25]); }
      A.forEach((q, k) => k ? p.lineTo(q[0] - q[2], q[1]) : p.moveTo(q[0] - q[2], q[1])); A.slice().reverse().forEach(q => p.lineTo(q[0] + q[2], q[1])); p.closePath();
      c.strokeStyle = '#0b1a20'; c.lineWidth = 2.6; c.stroke(p); c.fillStyle = K.wash(c, [[0, tint(col, '#ffffff', .7)], [.4, col], [1, tint(col, '#160f3c', .55)]], X(20) - 6, 0, X(20) + 6, 0); c.fill(p);
      if (mini) return; c.save(); c.clip(p); const r = K.rng(i * 131 + 7); for (let v = -up + 5; v < L - up - 3; v += 4 + r() * 7) if (Math.abs(v) > 4) { c.strokeStyle = rgba('#160f3c', .16 + r() * .26); c.lineWidth = 1.6 + r() * 3; c.beginPath(); c.moveTo(-22, v); c.quadraticCurveTo(X(v), v + 1.8, 22, v); c.stroke(); } c.restore();
    };
    if (dbl) { arm(-1); arm(1); } else arm(1);
    if (!mini) { c.fillStyle = tint(col, '#ffffff', .8); c.beginPath(); c.arc(0, 0, dbl ? 3 : 2, 0, TAU); c.fill(); }
  }); return { im, up, h: L + 12 };
}); }
// (x, y) is the centre of the chromosome's length; k is relative to the karyotype scale.
function chr(c, i, x, y, k, col, { rot = 0, dbl = false, a = 1 } = {}) { if (a <= .003) return; const q = sprite(i, col, dbl, k < .42); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(k, k); c.drawImage(q.im, -26, -q.h / 2, 52, q.h); c.restore(); }

// ── still ground ───────────────────────────────────────────────────────────
function ground(c, k) {
  K.layer(c, 'isxbg' + (k === 1 ? 1 : k === 3 ? 3 : 0), [0, 0, 960, 600], q => {
    const g = q.createRadialGradient(630, 270, 20, 600, 300, 640); g.addColorStop(0, '#28475a'); g.addColorStop(.5, '#1a3140'); g.addColorStop(1, '#101f25'); q.fillStyle = g; q.fillRect(0, 0, 960, 600);
    const r = K.rng(12); for (let i = 0; i < 40; i++) K.glow(q, X0 + r() * 680, r() * 600, 20 + r() * 80, ['#5f93a8', '#7a6aa6', '#4f8b8a'][i % 3], .09);
    for (let i = 0; i < 16; i++) { const y = r() * 600; q.strokeStyle = 'rgba(205,235,245,.03)'; q.lineWidth = 6 + r() * 20; q.beginPath(); q.moveTo(240, y); q.bezierCurveTo(480, y - 90 * r(), 700, y + 90 * r(), 980, y - 20); q.stroke(); }
    if (k === 1) { K.glow(q, XM, 180, 330, '#2f8fae', .3); K.glow(q, XM, 460, 330, '#a4447a', .34); }
    if (k === 3) { // nursery floor
      q.fillStyle = K.wash(q, [[0, '#6b4c3a'], [.25, '#523a30'], [1, '#2c2220']], 0, 446, 0, 600); q.fillRect(0, 446, 960, 154); const v = K.rng(4);
      for (let i = 0; i < 5; i++) { const y = 446 + Math.pow(i / 5, 1.5) * 154; q.strokeStyle = 'rgba(24,14,14,.4)'; q.lineWidth = 1 + i * .4; q.beginPath(); q.moveTo(0, y); q.lineTo(960, y); q.stroke(); for (let j = 0; j < 7; j++) { const x = 250 + v() * 700; q.strokeStyle = 'rgba(255,214,170,.07)'; q.beginPath(); q.moveTo(x, y + 6); q.lineTo(x + 60 + v() * 90, y + 7); q.stroke(); } }
      q.fillStyle = 'rgba(255,222,180,.4)'; q.fillRect(0, 445, 960, 2);
    }
    q.fillStyle = K.wash(q, [[0, 'rgba(10,28,24,.97)'], [.86, 'rgba(12,32,27,.94)'], [1, 'rgba(12,32,27,0)']], 0, 0, X0 + 4, 0); q.fillRect(0, 0, X0 + 4, 600);
  }, 1);
}

// ── left column ────────────────────────────────────────────────────────────
function key(c, k, t) {
  K.text(c, P('X 和 Y 染色體', 'X and Y'), 22, 50, C.yellow, 24);
  const lit = k >= 1 ? .5 + .5 * Math.sin(t * 2.4) : 0; K.glow(c, 78, 140, 90, '#c9b8ff', .16 + .08 * lit);
  const N = '#cdbcf6'; chr(c, 22, 52, 134, 1.75, N, { rot: .05 * Math.sin(t * 1.1) }); chr(c, 23, 110, 134, 1.75, N, { rot: .1 * Math.sin(t * 1.3 + 1) });
  K.text(c, 'X', 52, 226, C.chalk, 26, 'center'); K.text(c, 'Y', 110, 226, C.chalk, 26, 'center');
  K.wrap(c, P('Y 比 X 小很多', 'Y is much smaller than X'), 146, 116, K.D.tr([84, 112]), C.chalk, 22, 'left', 1.32);
  [[DAD, P('來自爸爸', 'From father')], [MOM, P('來自媽媽', 'From mother')]].forEach(([col, p], i) => { chr(c, 11, 36, 262 + i * 34, .44, col, { rot: Math.PI / 2 }); K.text(c, p, 62, 270 + i * 34, col); });
  const on = k === 0 ? 0 : k === 1 ? 1 : 2, col = b => b ? C.yellow : C.chalk, dim = b => b ? C.chalk : C.muted;
  c.strokeStyle = rgba(C.edge, .9); c.lineWidth = 2; for (const y of [324, 436]) { c.beginPath(); c.moveTo(22, y); c.lineTo(250, y); c.stroke(); }
  K.text(c, P('體細胞：23 對', 'Body cell: 23 pairs'), 22, 357, col(on !== 1)); K.text(c, P('女　44＋XX', 'Female 44+XX'), 22, 389, dim(on !== 1)); K.text(c, P('男　44＋XY', 'Male 44+XY'), 22, 421, dim(on !== 1));
  K.text(c, P('配子：23 條', 'Gamete: 23'), 22, 469, col(on >= 1)); K.text(c, P('卵　22＋X', 'Egg 22+X'), 22, 501, on >= 1 ? MOM : C.muted); K.text(c, P('精子　22＋X／Y', 'Sperm 22+X or Y'), 22, 533, on >= 1 ? DAD : C.muted);
  K.text(c, [P('長度依真實比例', 'Lengths to scale'), P('性染色體放大畫', 'X, Y drawn larger'), P('圓窗內是放大圖', 'Circle: enlarged'), P('精子放大畫', 'Sperm enlarged')][k], 22, 576, C.muted);
}
function head(c, p, a = 1) { fade(c, a, () => K.text(c, p, XM + 4, 44, C.yellow, 24, 'center')); }
// Titles in turn: at[i] is when title i + 1 takes over.
function titles(c, list, at, T) { list.forEach((p, i) => head(c, p, (i ? part(T, at[i - 1], at[i - 1] + .4) : 1) * (at[i] ? 1 - part(T, at[i] - .4, at[i]) : 1))); }
function heads(c, a, b, u) { head(c, a, 1 - clamp(u * 2)); head(c, b, clamp(u * 2 - 1)); }

// ── 0 · 46 chromosomes sort themselves into 23 pairs ───────────────────────
const ROWS = [[0, 5], [5, 12], [12, 18], [18, 23]];
const layoutOf = () => K.once('isxkaryo', () => { const out = []; let top = 68; ROWS.forEach(([a, b], r) => { const n = b - a, h = Math.max(...Array.from({ length: n }, (_, j) => spec(a + j)[0])) * UNIT + 4, step = [118, 90, 100, 112][r]; for (let i = a; i < b; i++) out[i] = { x: XM + (i - a - (n - 1) / 2) * step, y: top + h - spec(i)[0] * UNIT / 2, ly: top + h + 25, top }; top += h + 34; }); return out; });
const HOME = (() => { const r = K.rng(46), o = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996 + r() * .5, d = Math.sqrt((i + .6) / 46) * 196; o.push([Math.cos(a) * d * 1.02, Math.sin(a) * d, r() * TAU, r()]); } return o; })();
function envelope(c, x, y, r, a, col = '#8a78c8') { fade(c, a, () => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .08, x, y, r); g.addColorStop(0, rgba(tint(col, '#2a2150', .3), .8)); g.addColorStop(1, rgba(tint(col, '#1a1238', .72), .88)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.setLineDash([12, 4]); c.strokeStyle = tint(col, '#ffffff', .6); c.lineWidth = Math.max(2, r * .025); c.stroke(); c.setLineDash([]); }); }
function karyotype(c, s, t, T) {
  const G = layoutOf(), open = part(T, 1.3, 2.6), cy = 318, low = part(T, 1.8, 4.2); // those still waiting drift down, out of the filled rows
  if (open < 1) fade(c, 1 - open, () => { const z = 1 + open * .03; K.glow(c, XM, cy, 330 * z, '#8a78c8', .3); envelope(c, XM, cy, 238 * z, .9); K.glow(c, XM + 96, cy + 70, 60, '#3a2560', .5); });
  const when = i => 1.7 + i * .17, light = T > 7.2 ? Math.floor(mod((T - 7.2) * 3.2, 23)) : -1, sexy = part(T, 6.7, 7.6);
  if (sexy > 0) { const g = G[22]; K.glow(c, g.x, g.y, 74, C.yellow, sexy * (.3 + .1 * Math.sin(t * 3))); }
  if (light >= 0) { const g = G[light], f = mod((T - 7.2) * 3.2); K.glow(c, g.x, g.y, 56, '#ffffff', .3 * Math.sin(f * Math.PI)); }
  for (let j = 45; j >= 0; j--) { const i = j >> 1, m = j & 1, id = i === 22 && !m && s.sex === 'M' ? 23 : i, h = HOME[(j * 19 + 7) % 46], g = G[i], u = smooth((T - when(i)) / 1.35), sw = t * .16 + (1 - u) * .2;
    const hx = XM + h[0] * Math.cos(sw * .5) - h[1] * .5 * Math.sin(sw * .5), hy = mix(cy, 492, low) + (h[1] * Math.cos(sw * .5) + h[0] * .5 * Math.sin(sw * .5)) * mix(1, .36, low) + Math.sin(t * 1.2 + j) * 4;
    const arc = Math.sin(u * Math.PI), side = m ? 1 : -1, hop = i === light && T > 7.2 ? Math.sin(mod((T - 7.2) * 3.2) * Math.PI) * 4 : 0;
    const x = mix(hx, g.x + side * 9, u) + side * arc * 54, base = id === 23 ? g.y + (spec(22)[0] - spec(23)[0]) * UNIT / 2 : g.y, y = mix(hy, base, u) - arc * 26 - hop;
    chr(c, id, x, y, mix(.8, 1, u) * (1 + arc * .2), m ? MOM : DAD, { rot: (h[2] + Math.sin(t * .8 + j) * .22 - Math.PI) * (1 - u) * .8 }); }
  for (let i = 0; i < 23; i++) fade(c, part(T, when(i) + 1.15, when(i) + 1.55), () => K.text(c, i < 22 ? String(i + 1) : s.sex === 'M' ? 'XY' : 'XX', G[i].x, G[i].ly, i < 22 ? C.muted : C.yellow, i < 22 ? 22 : 26, 'center'));
  heads(c, P('細胞核裡有 46 條染色體', '46 chromosomes in one nucleus'), s.sex === 'M' ? P('排成 23 對：男生 44＋XY', '23 pairs: male, 44+XY') : P('排成 23 對：女生 44＋XX', '23 pairs: female, 44+XX'), part(T, 5.7, 6.7));
}

// ── one set of 23 as it sits inside a cell: small autosomes round a larger sex chromosome ──
const FORM = (() => { const o = []; for (let i = 0; i < 7; i++) o[i] = [(i - 3) * 22, -44 + Math.abs(i - 3) * 2.4]; for (let i = 7; i < 13; i++) { const j = i - 7; o[i] = [(j < 3 ? -72 + j * 21 : 30 + (j - 3) * 21), 1]; } for (let i = 13; i < 22; i++) o[i] = [(i - 17) * 17, 37 - Math.abs(i - 17) * 1.4]; o[22] = [0, -1]; return o; })();
const AK = .31, SK = .72; // autosome and sex-chromosome sizes relative to the karyotype
const LOOSE = (() => { const r = K.rng(8), o = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996 * 5 + r(), d = Math.sqrt((i + .5) / 46) * 60; o.push([Math.cos(a) * d, Math.sin(a) * d, (r() - .5) * 2.6]); } return o; })();
function set(c, x, y, col, sex, { f = 1, fy = f, ks = SK, ka = AK, dbl = false, a = 1, t = 0, dx = 0, sc = col } = {}) { fade(c, a, () => { for (let i = 0; i < 22; i++) chr(c, i, x + FORM[i][0] * f + dx * .5, y + FORM[i][1] * fy + Math.sin(t * 1.4 + i) * .8, ka, shade(col, (i * 7) % 3 === 0), { dbl }); chr(c, sex, x + dx, y + FORM[22][1] * fy, ks, sc, { dbl, rot: Math.sin(t * 1.1 + sex) * .05 }); }); }

// ── 1 · meiosis ────────────────────────────────────────────────────────────
const SKIN = { [DAD]: { light: '#7fa9bd', mid: '#3b6176', dark: '#1a3244', edge: '#12313d', rim: '#bff1f5' }, [MOM]: { light: '#c79ab8', mid: '#74476a', dark: '#38203f', edge: '#2c1530', rim: '#ffd3e6' } };
// Outline of a cell pinching into two along the axis ang: centres da and db from (x, y), radii ra and rb.
function dividing(x, y, da, db, ra, rb, pinch, ang, t) { const n = 30, L = [], R = [], D = Math.max(.01, da + db), neck = mix(Math.min(ra, rb), 1, pinch), w = v => { const h = (r, q) => Math.sqrt(Math.max(0, r * r - (v - q) ** 2)); let k = Math.max(h(ra, -da), h(rb, db)); if (v > -da && v < db) k = Math.pow(Math.pow(k, 3) + Math.pow(neck * smooth((v + da) / (ra * .8)) * smooth((db - v) / (rb * .8)), 3), 1 / 3); return k * (1 + .012 * Math.sin(v * .05 + t * 2)); }; for (let i = 0; i <= n; i++) { const v = mix(-Math.max(da + ra, rb - db), Math.max(db + rb, ra - da), .5 - .5 * Math.cos(i / n * Math.PI)), h = w(v); L.push([v, -h]); if (i && i < n) R.push([v, h]); } const C1 = Math.cos(ang), S1 = Math.sin(ang); return L.concat(R.reverse()).map(([a, b]) => [x + a * C1 - b * S1, y + a * S1 + b * C1]); }
// Enlarged sperm: tapering tail, and a head almost filled by its dark nucleus so the chromosomes inside stay readable.
function bigSperm(c, x, y, ang, t, L, { tail = 1, a = 1, seed = 0, beat = 1 } = {}) {
  if (a <= .003) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); const n = 24, len = L * tail, q = []; for (let i = 0; i <= n; i++) { const u = i / n; q.push([-L * .52 - u * len, Math.sin(u * 7.5 - t * 8 * beat + seed) * L * .15 * Math.pow(u, .7)]); }
  for (const [col, e] of [['rgba(8,24,30,.7)', 3], ['#dff8ff', 0]]) for (let i = 0; i < n; i++) K.stroke(c, [q[i], q[i + 1]], col, L * mix(.075, .018, i / n) + e); c.restore();
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); K.stroke(c, [[-L * .46, 0], [-L * .7, q[4][1] * .6]], '#0c2a38', L * .17); K.stroke(c, [[-L * .46, 0], [-L * .7, q[4][1] * .6]], '#a9deec', L * .125);
  const h = new Path2D(); h.moveTo(L * .5, 0); h.bezierCurveTo(L * .49, -L * .3, L * .16, -L * .37, -L * .1, -L * .345); h.bezierCurveTo(-L * .34, -L * .32, -L * .5, -L * .22, -L * .5, 0); h.bezierCurveTo(-L * .5, L * .22, -L * .34, L * .32, -L * .1, L * .345); h.bezierCurveTo(L * .16, L * .37, L * .49, L * .3, L * .5, 0);
  const g = c.createRadialGradient(L * .06, -L * .16, L * .04, 0, 0, L * .56); g.addColorStop(0, '#4d8fb4'); g.addColorStop(.6, '#265878'); g.addColorStop(1, '#143450'); c.fillStyle = g; c.fill(h);
  c.save(); c.clip(h); c.fillStyle = 'rgba(190,240,255,.3)'; c.beginPath(); c.ellipse(L * .56, 0, L * .2, L * .42, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,225,250,.22)'; c.lineWidth = L * .1; c.stroke(h); c.restore();
  c.strokeStyle = '#0c2a38'; c.lineWidth = Math.max(3, L * .045); c.stroke(h); c.strokeStyle = '#d3f6ff'; c.lineWidth = Math.max(1.6, L * .022); c.stroke(h); c.restore();
}
const body = (c, pts, col) => K.cell(c, pts, { ...SKIN[col], wall: 3, gloss: .12 });
const round = (c, x, y, r, col, t, seed) => body(c, K.outline(x, y, r, t, seed, { n: 22, amp: .5 }), col);
function fibres(c, x, y, D, h, a) { fade(c, a, () => { for (const sd of [-1, 1]) { for (let i = -3; i <= 3; i++) K.stroke(c, K.curve([[x + sd * D, y], [x + sd * D * .5, y + i * h * .8], [x, y + i * h]], 10), 'rgba(255,250,210,.38)', 1.3); K.glow(c, x + sd * D, y, 15, '#fff3b0', .8); } }); }
// Loose → side by side in pairs → each pair moves apart. Which partner goes which way is mixed.
function pairs(c, x, y, col, ids, t, { p, dL, dR, fL = 1, fR = 1, kR = 1, dbl, z = 1, flip = 0 }) {
  for (let i = 0; i < 23; i++) for (const m of [0, 1]) { const q = LOOSE[(i * 2 + m) * 13 % 46], id = i < 22 ? i : ids[m], sd = (big => big && flip ? !m : m)(i === 22) ? 1 : -1, sep = sd > 0 ? dR : dL, f = sd > 0 ? fR : fL, far = sd > 0 ? kR : 1, big = i === 22, gap = big ? 11 : 4.2;
    const px = x + (FORM[i][0] * f + sd * gap * Math.max(0, 1 - Math.abs(sep) / 60)) * z + sep, py = y + FORM[i][1] * f * z, lx = x + q[0] * z + Math.sin(t * .9 + i * 2 + m) * 3, ly = y + q[1] * z + Math.cos(t * .8 + i + m) * 3;
    chr(c, id, mix(lx, px, p), mix(ly, py, p), (big ? SK : AK) * far * z, big ? (col === MOM && m ? light(col) : col) : shade(col, (i * 5 + m) % 2 === 1), { rot: q[2] * (1 - p) + Math.sin(t * 1.2 + i + m) * .06, dbl }); }
}
function father(c, t, T) {
  const x = XM, y = 184, p = part(T, 1.1, 2.7), d1 = part(T, 3.3, 5.1), d2 = part(T, 5.5, 7), f = part(T, 7.2, 8.7), D = 150 * d1;
  if (T < 5.3) {
    const r = mix(104, 78, d1); d1 > .9 ? [-D, D].forEach(e => round(c, x + e, y, r, DAD, t, 3)) : d1 > .01 ? body(c, dividing(x, y, D, D, r, r, part(d1, .15, .9), 0, t), DAD) : round(c, x, y, r, DAD, t, 2);
    envelope(c, x, y, 82, 1 - part(T, .9, 2), DAD); fibres(c, x, y, 84 + D * .55, 22, part(T, 2, 2.9) * (1 - part(d1, .6, .95)));
    pairs(c, x, y, DAD, [22, 23], t, { p, dL: -D, dR: D, fL: mix(1, .74, d1), fR: mix(1, .74, d1), dbl: T > .8 }); return;
  }
  [[-1, 22], [1, 23]].forEach(([sd, id]) => { const cx = x + sd * mix(150, 176, f), e = 57 * d2, r = mix(78, 52, d2);
    if (f < 1) fade(c, 1 - f, () => { if (d2 < .9) body(c, d2 > .01 ? dividing(cx, y, e, e, r, r, part(d2, .15, .9), Math.PI / 2, t) : K.outline(cx, y, r, t, 3, { n: 22, amp: .5 }), DAD); else for (const v of [-1, 1]) round(c, cx, y + v * e, r, DAD, t, 5 + v); });
    for (const v of (d2 > .01 ? [-1, 1] : [0])) { const sw = Math.sin(t * 2 + v + sd) * 4 * f, X = cx + sd * sw, Y = y + v * e + Math.sin(t * 1.5 + v * 2) * 2 * f; if (f > 0) bigSperm(c, X, Y, sd > 0 ? 0 : Math.PI, t, 122, { a: f, tail: .85 * f, seed: v * 2 + sd });
      set(c, X - sd * 3 * f, Y, DAD, id, { f: mix(.74, .5, d2), fy: mix(.74, .47, d2), ka: mix(AK, .2, d2), ks: mix(SK, .62, d2), dbl: d2 < .02, t }); } });
}
/* The released egg: stopped in the middle of its second division, one small polar body, 23 chromosomes that are still two sister copies each, on a spindle.
 * Only a sperm sets sep going: the copies part, one set leaves in the second polar body, the other set goes to home and becomes the egg's nucleus.
 * (x, y) spindle centre, ang = direction of the polar bodies, v = arriving on the spindle from the loose arrangement f0. */
const PLATE = Array.from({ length: 22 }, (_, i) => { const q = i % 11, row = q < 4 ? 0 : q < 8 ? 1 : 2, n = row < 2 ? 4 : 3; return [(q - row * 4 - (n - 1) / 2) * 10, (i < 11 ? -1 : 1) * (31 + row * 12)]; }).concat([[0, 0]]);
const rimmed = (c, x, y, r) => { K.polar(c, x, y, r); c.strokeStyle = '#4d2338'; c.lineWidth = Math.min(1.6, r * .2); c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.stroke(); };
function polars(c, x, y, R, ang, second = 0) { rimmed(c, x + Math.cos(ang) * R * 1.08, y + Math.sin(ang) * R * 1.08, R * .125); if (second > .02) rimmed(c, x + Math.cos(ang + .27) * R * mix(.95, 1.08, second), y + Math.sin(ang + .27) * R * mix(.95, 1.08, second), R * .118 * second); }
function arrested(c, x, y, ang, { z = 1, ka = .2, ks = .6, v = 1, f0 = .72, ka0 = ka, ks0 = ks, fib = 1, sep = 0, out = 50, home = null, sc = MOM, only = false, t = 0 }) {
  const ux = Math.cos(ang), uy = Math.sin(ang), W = (a, b) => [x + a * ux - b * uy, y + a * uy + b * ux], reach = only ? 26 : 40;
  fade(c, fib, () => { for (let i = -3; i <= 3; i++) { const q = K.curve([W(-reach * z, 0), W(0, i * (only ? 9 : 19) * z), W(reach * z, 0)], 6); K.stroke(c, q, 'rgba(84,36,66,.55)', 3); K.stroke(c, q, 'rgba(255,250,214,.8)', 1.2); } for (const e of [-1, 1]) K.glow(c, ...W(e * reach * z, 0), 11 * z, '#fff3b0', .85); });
  for (let i = only ? 22 : 0; i < 23; i++) { const big = i === 22, k = mix(big ? ks0 : ka0, big ? ks : ka, v), a = mix(FORM[i][0] * f0, PLATE[i][0] * z, v), b = mix(FORM[i][1] * f0, PLATE[i][1] * z, v) + Math.sin(t * 1.4 + i) * .6, col = big ? sc : shade(MOM, (i * 7) % 3 === 0);
    if (sep <= 0) { chr(c, i, ...W(a, b), k, col, { rot: ang, dbl: true }); continue; }
    const far = W(a * (1 - sep) + sep * out, b * (1 - sep * .85)); chr(c, i, ...far, k * (1 - sep * .72), col, { rot: ang, a: 1 - part(sep, .85, 1) });
    const near = W(a - sep * 9 * z, b), h = home ? home.v : 0; chr(c, i, h ? mix(near[0], home.x + FORM[i][0] * home.f, h) : near[0], h ? mix(near[1], home.y + FORM[i][1] * home.f, h) : near[1], h ? mix(k, big ? home.ks : home.ka, h) : k, col, { rot: ang * (1 - h) }); }
}
function mother(c, x, y, flip, seed, t, T) {
  const p = part(T, 1.1, 2.7), d1 = part(T, 3.3, 5.1), r = 84, far = 103, an = -.32, bx = x + Math.cos(an) * far, by = y + Math.sin(an) * far;
  if (T < 5.3) {
    const sr = mix(46, 19, d1); d1 > .9 ? (round(c, x, y, r, MOM, t, seed), round(c, x + (bx - x) * d1, y + (by - y) * d1, sr, MOM, t, 4)) : d1 > .01 ? body(c, dividing(x, y, 0, far * d1, r, sr, part(d1, .3, .9), an, t), MOM) : round(c, x, y, r, MOM, t, seed);
    envelope(c, x, y, 68, 1 - part(T, .9, 2), MOM); fibres(c, x, y, 66, 17, part(T, 2, 2.9) * (1 - part(d1, .5, .9)));
    c.save(); c.translate(x, y); c.rotate(an * d1); pairs(c, 0, 0, MOM, [22, 22], t + seed, { p, dL: -4 * d1, dR: far * d1, fL: mix(1, .86, d1), fR: mix(1, .16, clamp(d1 * 1.9)), kR: mix(1, .34, clamp(d1 * 1.6)), dbl: T > .8, z: .84, flip }); c.restore(); return;
  }
  // it starts the second division and stops there
  const v = part(T, 5.6, 7.2), f = part(T, 6.2, 7.8), R = 76, px = mix(bx, x + Math.cos(an) * R * 1.08, f), py = mix(by, y + Math.sin(an) * R * 1.08, f), pr = mix(19, R * .125, f);
  if (f < 1) fade(c, 1 - f, () => round(c, x, y, r, MOM, t, seed)); if (f > 0) fade(c, f, () => K.oocyte(c, x, y, R, t));
  if (f < 1) fade(c, 1 - f, () => round(c, px, py, pr, MOM, t, 4)); fade(c, f, () => rimmed(c, px, py, pr));
  const o = mix(-4, 12, v); fade(c, f * .5, () => K.glow(c, x + Math.cos(an) * o, y + Math.sin(an) * o, 74, '#5a2350', 1)); arrested(c, x + Math.cos(an) * o, y + Math.sin(an) * o, an, { v, ka0: AK * .84, ks0: SK * .84, ks: .62, fib: part(T, 6.8, 7.8) * (.8 + .2 * Math.sin(t * 2.2 + seed)), sc: flip ? light(MOM) : MOM, t });
}
function meiosis(c, s, t, T) {
  const e = part(T, 8.3, 9.2), pulse = .5 + .5 * Math.sin(t * 2.6);
  father(c, t, T); mother(c, 436, 446, 0, 5, t, T); mother(c, 706, 446, 1, 9, t + 1, T);
  heads(c, P('成對的染色體，要分到不同的配子', 'Each pair splits into different gametes'), P('精子有兩種，卵只有一種', 'Two kinds of sperm, one kind of egg'), part(T, 7.4, 8.4));
  fade(c, 1 - part(T, 3.2, 3.8), () => { K.text(c, P('爸爸', 'Father'), 306, 150, DAD, 24); K.text(c, N('44＋XY'), 306, 184, C.chalk, 24); K.text(c, P('媽媽', 'Mother'), 306, 316, MOM, 24); K.text(c, N('44＋XX'), 306, 348, C.chalk, 24); });
  fade(c, e, () => {
    [[332, '22＋X'], [896, '22＋Y']].forEach(([x, l]) => { K.text(c, N(l), x, 178, DAD, 26, 'center'); K.text(c, P('占 1/2', '1/2'), x, 210, C.chalk, 22, 'center'); });
    for (const x of [436, 706]) K.text(c, P('卵　22＋X', 'Egg 22+X'), x, 574, MOM, 24, 'center');
    K.text(c, P('卵停在這一步，精子進入後才分裂完成', 'Eggs pause here until a sperm enters'), XM, 326, C.chalk, 22, 'center'); K.wrap(c, P('留哪一條，都是 X', 'Always an X'), 884, 420, K.D.tr([92, 104]), C.chalk, 22, 'center', 1.35);
    for (const x of [436, 706]) K.glow(c, x, 446, 46, '#ffffff', .1 * pulse); });
}

// ── 2 · fertilization ──────────────────────────────────────────────────────
function lane(c, x, sex, seed, t, T) {
  const E = [x, 366], R = 84, Z = R * 1.27, inn = part(T, 3.5, 4.6), go = part(T, 0, 3.3), mv = part(T, 4.6, 6.6), j = part(T, 7.8, 9.3), PA = .5, done = part(T, 4.9, 7), an = -1.02, rim = [E[0] + Math.cos(an) * Z, E[1] + Math.sin(an) * Z];
  // crowd: the others stop at the clear coat
  const r = K.rng(seed), zoom = part(T, 7.6, 9.2); c.save(); c.beginPath(); c.rect(X0 - 10, 62, 700, 540); c.clip(); c.translate(E[0], mix(E[1], 300, zoom)); c.scale(1 + .3 * zoom, 1 + .3 * zoom); c.translate(-E[0], -E[1]); K.oocyte(c, ...E, R, t);
  for (let i = 0; i < 11; i++) { const a = -Math.PI * (.02 + (i + r() * .7) / 11 * .96), d0 = 230 + r() * 190, e = 1 - Math.pow(1 - clamp(T / (3.4 + r() * 3)), 2), d = mix(d0, Z + 6 + r() * 5, e), w = Math.sin(t * 1.5 + i * 2) * .05; if (Math.abs(a - an) < .16) continue; K.sperm(c, E[0] + Math.cos(a + w) * d, E[1] + Math.sin(a + w) * d, a + w + Math.PI + Math.sin(t * 2.2 + i) * .12, t, 10, { seed: i * 1.9, a: .85 }); }
  const path = K.once('isxway' + x, () => K.curve([[x + 172, 74], [x + 96, 120], [x + 116, 200], [rim[0] + 16, rim[1] - 26], [rim[0], rim[1]]], 3)), q = K.at(path, go), deep = [E[0] + 2, E[1] - 50];
  const sx = mix(q[0], deep[0], inn), sy = mix(q[1], deep[1], inn) + Math.sin(t * 4) * 2.5 * (1 - go), ang = mix(q[2], Math.atan2(deep[1] - rim[1], deep[0] - rim[0]), part(go, .8, 1));
  if (inn > 0) { const z = part(T, 3.7, 5); c.strokeStyle = rgba(C.yellow, .95 * (1 - z * .6)); c.lineWidth = 8 - 4 * z; c.beginPath(); c.arc(...E, R * 1.16, an - z * Math.PI, an + z * Math.PI); c.stroke(); }
  // only now does the egg finish its second division: second polar body, then its own nucleus
  polars(c, ...E, R, PA, part(done, .45, .9));
  // the lens shrinks into the egg and becomes the sperm's nucleus
  const L0 = [x - 86, 146], mr = 60, m1 = [E[0] - 38, E[1] - 4], f1 = [E[0] + 36, E[1] + 6], g1 = smooth(mv / .6), g2 = smooth((mv - .6) / .4), M = [mix(mix(mix(L0[0], deep[0], g1), m1[0], g2), E[0], j), mix(mix(mix(L0[1], deep[1], g1), m1[1], g2), E[1], j)], sw = mix(mix(1, .5, g1), 1, g2), F = [mix(f1[0], E[0], j), mix(f1[1], E[1], j)], rr = mix(mix(mr, 37, mv) * sw, 62, j), fr = mix(39, 62, j);
  envelope(c, F[0], F[1], fr, part(T, 6.8, 7.5) * (1 - part(j, .35, .9)), MOM);
  if (T < 7.6) { fade(c, .5 * (1 - part(T, 6.4, 7.2)), () => K.glow(c, E[0] + 21, E[1] + 12, 58, '#5a2350', 1)); arrested(c, E[0] + 21, E[1] + 12, PA, { z: .7, ka: .15, ks: .46, fib: 1 - part(done, .5, .9), sep: part(done, 0, .75), out: 66, home: { x: f1[0], y: f1[1], f: .44, ka: .17, ks: .52, v: part(T, 6.5, 7.5) }, t }); }
  if (T < 4.6) { K.glow(c, sx, sy, 24, '#ffffff', .6); K.sperm(c, sx, sy, ang, t, 11.5, { beat: 1 - inn * .7 }); K.lens(c, [sx, sy], 13, M[0], M[1], mr, () => { c.fillStyle = '#1b3a4c'; c.fillRect(M[0] - 70, M[1] - 70, 140, 140); K.glow(c, M[0] - 20, M[1] - 20, 70, '#5f93a8', .5); bigSperm(c, M[0] + 2, M[1], 0, t, 116); }, DAD); }
  else { fade(c, 1 - part(mv, .5, .95), () => K.sperm(c, sx, sy, ang, t, 11.5, { beat: .2 })); envelope(c, M[0], M[1], rr, 1 - part(j, .35, .9), DAD); fade(c, 1 - mv, () => bigSperm(c, M[0] + 2, M[1], 0, t, 116 * mix(1, .6, mv) * sw, { tail: .02 })); }
  if (j > 0) { envelope(c, ...E, 64, part(j, .3, .9), '#8d78d6'); K.glow(c, ...E, 60, C.yellow, .22 * part(j, .6, 1) * (.8 + .3 * Math.sin(t * 3))); }
  const kf = mix(.44, .62, j), ka = mix(.17, .24, j), ks = mix(.52, .84, j); if (T >= 7.6) set(c, F[0] + 3 * j, F[1], MOM, 22, { f: kf, ka, ks, t, dx: 11 * j }); set(c, M[0] - 3 * j, M[1], DAD, sex, { f: mix(mix(.52, .42, mv) * sw, .62, j), fy: mix(mix(.47, .44, mv) * sw, .62, j), ka: mix(mix(.2, .17, mv) * sw, .24, j), ks: mix(mix(.62, .5, mv) * sw, .84, j), t: t + 1, dx: -11 * j }); c.restore();
  fade(c, 1 - part(T, 4.5, 4.9), () => { K.pill(c, sex === 22 ? P('精子 22＋X', 'Sperm 22+X') : P('精子 22＋Y', 'Sperm 22+Y'), x - 86, 212, DAD, { align: 'center', lim: [288, 940] }); K.text(c, P('卵 22＋X', 'Egg 22+X'), x, 512, MOM, 24, 'center'); });
  fade(c, part(T, 5.8, 6.3) * (1 - part(T, 7.5, 7.9)), () => K.pill(c, P('第二極體', '2nd polar body'), x + 60, 500, '#ffd9a8', { align: 'center', lim: [288, 940], to: [E[0] + Math.cos(PA + .27) * R * 1.08, E[1] + Math.sin(PA + .27) * R * 1.08] }));
  fade(c, part(T, 9, 9.8), () => { const up = (1 - part(T, 9, 9.8)) * 14; K.text(c, N(sex === 22 ? '44＋XX' : '44＋XY'), x, 498 + up, C.chalk, 30, 'center'); K.text(c, sex === 22 ? P('女生　機率 1/2', 'Girl: chance 1/2') : P('男生　機率 1/2', 'Boy: chance 1/2'), x, 542 + up, C.yellow, 26, 'center'); });
}
function fertilize(c, s, t, T) {
  K.motes(c, [X0, 60, 660, 520], t, 18, '#cfe9ff'); lane(c, 442, 22, 19, t, T); lane(c, 782, 23, 33, t + .7, T);
  titles(c, [P('一個帶 X 的精子，一個帶 Y 的精子', 'One sperm carries X, the other carries Y'), P('精子進入後，卵才完成分裂', 'Only now does the egg finish dividing'), P('精子帶 X 或帶 Y，決定了性別', 'The sperm, X or Y, decides the sex')], [4.8, 8.6], T);
}

// ── 3 · three children ─────────────────────────────────────────────────────
const FLOOR = 474;
const crib = front => K.once('isxcrib' + front, () => K.canvasOf(180, 150, 2.5, c => {
  c.translate(90, 140); const rim = -84;
  if (!front) { // back wall, lining and pillow
    c.fillStyle = K.wash(c, [[0, '#8a6543'], [1, '#4b3224']], 0, rim - 16, 0, rim + 20); c.beginPath(); c.ellipse(0, rim, 70, 15, 0, 0, TAU); c.fill(); c.strokeStyle = '#3a251c'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e9e2d2'; c.beginPath(); c.ellipse(0, rim + 1, 63, 11, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(-36, rim - 14, 3, -32, rim - 6, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9c6cf'); c.fillStyle = g; c.beginPath(); c.ellipse(-33, rim - 6, 32, 15, -.12, 0, TAU); c.fill(); return; }
  // rockers and legs
  for (const s of [-1, 1]) { c.strokeStyle = '#3a251c'; c.lineWidth = 9; c.beginPath(); c.moveTo(s * 42, -24); c.lineTo(s * 52, -8); c.stroke(); c.strokeStyle = '#a97a4e'; c.lineWidth = 6; c.stroke(); }
  c.strokeStyle = '#3a251c'; c.lineWidth = 9; c.beginPath(); c.arc(0, -154.5, 150, Math.PI / 2 - .5, Math.PI / 2 + .5); c.stroke(); c.strokeStyle = '#c08d5b'; c.lineWidth = 5.6; c.stroke();
  const p = new Path2D(); p.moveTo(-70, rim); p.bezierCurveTo(-40, rim + 20, 40, rim + 20, 70, rim); p.bezierCurveTo(68, -46, 62, -26, 50, -20); p.quadraticCurveTo(0, -10, -50, -20); p.bezierCurveTo(-62, -26, -68, -46, -70, rim); p.closePath();
  c.fillStyle = K.wash(c, [[0, '#8a6040'], [.35, '#d6a571'], [.6, '#c08d5b'], [1, '#6f4a31']], -70, 0, 70, 0); c.fill(p); c.save(); c.clip(p);
  for (let r = 0; r < 9; r++) for (let i = -9; i <= 9; i++) { const x = i * 8.6 + (r % 2) * 4.3, y = rim + 4 + r * 7.6 + 14 * (1 - (x / 70) ** 2); c.fillStyle = 'rgba(255,226,178,.34)'; c.beginPath(); c.ellipse(x, y, 4.2, 2.6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,40,24,.5)'; c.lineWidth = 1; c.stroke(); } c.restore(); c.strokeStyle = '#3a251c'; c.lineWidth = 2; c.stroke(p);
  c.lineWidth = 9; c.beginPath(); c.moveTo(-70, rim); c.bezierCurveTo(-40, rim + 20, 40, rim + 20, 70, rim); c.stroke(); c.strokeStyle = '#e4b882'; c.lineWidth = 5.6; c.stroke();
}));
function baby(c, t, a, seed) { // sleeping under a blanket; breathing is the only movement
  const b = Math.sin(t * 2 + seed) * 1.6, z = mix(.3, 1, a); c.save(); c.translate(0, -78); c.scale(z, z); c.translate(0, 78);
  let g = K.wash(c, [[0, '#fff3cf'], [.5, '#e8cf94'], [1, '#a98a54']], 0, -120 - b, 0, -66); c.fillStyle = g; c.beginPath(); c.moveTo(-22, -66); c.bezierCurveTo(-20, -112 - b, 6, -118 - b, 26, -110 - b); c.bezierCurveTo(48, -104, 60, -92, 62, -70); c.closePath(); c.fill(); c.strokeStyle = '#7d6237'; c.lineWidth = 1.6; c.stroke();
  c.strokeStyle = 'rgba(125,98,55,.5)'; c.lineWidth = 1.5; for (const d of [0, 16, 32]) { c.beginPath(); c.moveTo(2 + d, -111 - b + d * .25); c.quadraticCurveTo(12 + d, -96, 6 + d * 1.1, -74); c.stroke(); }
  c.translate(-34, -108 - b * .3); c.rotate(-.14); g = c.createRadialGradient(-7, -9, 3, 0, 0, 27); g.addColorStop(0, '#ffeede'); g.addColorStop(.6, '#f7c9a8'); g.addColorStop(1, '#cf8f72');
  c.fillStyle = '#eab393'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 24, 3, 5, 7, 0, 0, TAU); c.fill(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -25); c.bezierCurveTo(18, -25, 25, -10, 24, 4); c.bezierCurveTo(22, 18, 12, 23, 0, 23); c.bezierCurveTo(-12, 23, -22, 18, -24, 4); c.bezierCurveTo(-25, -10, -18, -25, 0, -25); c.fill(); c.strokeStyle = '#8c5a48'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = '#3b2a2a'; c.beginPath(); c.moveTo(-21, -10); c.bezierCurveTo(-20, -28, 14, -32, 21, -11); c.bezierCurveTo(12, -20, 4, -14, 1, -19); c.bezierCurveTo(-6, -13, -14, -18, -21, -10); c.fill();
  c.fillStyle = 'rgba(240,110,110,.38)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 14, 9, 5, 3.4, 0, 0, TAU); c.fill(); }
  c.strokeStyle = '#4a2f2c'; c.lineWidth = 2; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9.5, 1, 4.6, .25, Math.PI - .25); c.stroke(); } c.strokeStyle = '#a8493f'; c.beginPath(); c.arc(0, 11, 3.8, .3, Math.PI - .3); c.stroke(); c.restore();
}
function cradle(c, x, t, seed, a) {
  const th = Math.sin(t * 1.5 + seed) * .055; c.fillStyle = 'rgba(16,8,8,.42)'; c.beginPath(); c.ellipse(x, FLOOR + 1, 74, 7, 0, 0, TAU); c.fill();
  c.save(); c.translate(x + th * 150, FLOOR - 150); c.rotate(th); c.translate(0, 150); c.scale(.95, .95); c.drawImage(crib(false), -90, -140, 180, 150); if (a > 0) baby(c, t, a, seed); c.drawImage(crib(true), -90, -140, 180, 150); c.restore();
}
const tag = (c, x, y, ang, id, t) => { bigSperm(c, x, y, ang, t, 62, { tail: .8, seed: id }); chr(c, id, x - Math.cos(ang) * 2, y - Math.sin(ang) * 2, .6, DAD, { rot: ang + Math.PI / 2 }); };
function childX(c, x, n, t, T, t0) { // one finished fertilization: X sperm → XX → a girl
  const u = part(T, t0, t0 + 1.4), j = part(T, t0 + 1.3, t0 + 2), done = part(T, t0 + 1.7, t0 + 2.9), joint = part(T, t0 + 2.7, t0 + 3.3), fall = part(T, t0 + 3.2, t0 + 4.1), born = part(T, t0 + 3.9, t0 + 4.6), PA = -.6, y = 186, R = 45, a = part(T, t0 - .5, t0);
  cradle(c, x, t, n * 2, born);
  fade(c, a, () => { K.oocyte(c, x, y, R, t); polars(c, x, y, R, PA, part(done, .45, .9)); envelope(c, x, y, 34, joint * .95, '#8f62b8');
    arrested(c, x + 9, y - 6, PA, { only: true, z: .8, ks: .5, fib: 1 - part(done, .4, .8), sep: part(done, 0, .7), out: 34, home: { x: x + 10, y, f: 0, ks: .6, v: joint }, t });
    if (j < 1) fade(c, 1 - part(j, .3, .9), () => tag(c, x - 4 * j, mix(322, y + 84 - 60 * j, u), -Math.PI / 2, 22, t)); chr(c, 22, mix(x - 6, x - 10, joint), mix(y + 22, y, joint), .6, DAD, { a: part(j, .4, 1), rot: 1.2 * (1 - joint) }); });
  if (fall > 0 && fall < 1) for (let i = 0; i < 6; i++) { const f = clamp(fall - i * .05); K.glow(c, x + Math.sin(f * 7) * 10, mix(y + 40, FLOOR - 100, f), 24 - i * 3, C.yellow, .8 - i * .12); }
  if (born > 0 && born < 1) { c.strokeStyle = rgba(C.yellow, 1 - born); c.lineWidth = 4; c.beginPath(); c.arc(x, FLOOR - 90, 30 + born * 60, 0, TAU); c.stroke(); }
  K.text(c, n ? P('第二胎', '2nd child') : P('第一胎', '1st child'), x, 514, C.chalk, 22, 'center'); fade(c, born, () => { K.text(c, P('女生', 'Girl'), x, 548, C.yellow, 24, 'center'); K.text(c, N('44＋XX'), x, 580, C.muted, 22, 'center'); });
}
function births(c, s, t, T) {
  childX(c, 358, 0, t, T, .5); childX(c, 514, 1, t, T, 4.4);
  const x = 790, y = 192, R = 60, a = part(T, 8.6, 9.4), q = Math.max(0, T - 9.2), beat = q * .55, half = Math.floor(beat) % 2, v = Math.sin(mod(beat) * Math.PI), near = [half === 0 ? v : 0, half === 1 ? v : 0];
  K.glow(c, x, FLOOR - 92, 100, C.yellow, a * (.26 + .1 * Math.sin(t * 3))); cradle(c, x, t, 5, 0);
  fade(c, a, () => {
    // no sperm has entered yet, so this egg still has one polar body and its X is still two copies
    K.oocyte(c, x, y, R, t); polars(c, x, y, R, -1); arrested(c, x + 7, y - 11, -1, { only: true, ks: .62, t });
    // over the cradle: X from the mother is certain, the father's place keeps turning between X and Y
    const turn = Math.cos(clamp((mod(beat) - .8) / .2) * Math.PI), id = (turn > 0 ? half : 1 - half) ? 23 : 22, py = 346; chr(c, 22, x + 13, py, .72, MOM); c.save(); c.translate(x - 13, py); c.scale(Math.max(.08, Math.abs(turn)), 1); K.glow(c, 0, 0, 30, C.yellow, .35 * v); chr(c, id, 0, 0, .72, DAD); c.restore();
    [[-1, 22], [1, 23]].forEach(([sd, k], i) => { const d = mix(134, 108, near[i]); K.glow(c, x + sd * d, y, 46, C.yellow, .5 * near[i]); tag(c, x + sd * d, y + Math.sin(t * 1.8 + i * 2) * 4, sd > 0 ? Math.PI : 0, k, t); });
    [[-1, P('女 1/2', 'Girl 1/2')], [1, P('男 1/2', 'Boy 1/2')]].forEach(([sd, p], i) => K.text(c, p, x + sd * 78, 306, near[i] > .35 ? C.yellow : C.chalk, 26, 'center'));
    K.text(c, '？', x + 52, 368 + Math.sin(t * 2.4) * 3, C.yellow, 40, 'center');
  });
  K.text(c, P('第三胎', '3rd child'), x, 514, C.chalk, 22, 'center'); fade(c, a, () => { K.text(c, P('還是各 1/2', 'Still 1/2 each'), x, 548, C.yellow, 24, 'center'); });
  heads(c, P('一個家庭的三胎，每次都重新受精', 'Three children, three separate fertilizations'), P('前兩胎是女兒，第三胎的機率不變', 'Two daughters do not change the third chance'), part(T, 8.8, 9.8));
}

const SCENE = [karyotype, meiosis, fertilize, births], ALL = PER.reduce((a, b) => a + b, 0);
root.InheritSexArt = function (c, s, t, data) {
  ({ CHR, XC, YC } = data); let T = Math.max(0, t - (s.start || 0)), k = s.phase;
  if (k < 0) { T %= ALL; k = 0; while (T >= PER[k]) T -= PER[k++]; }
  s.shown = k; c.save(); ground(c, k); SCENE[k](c, s, t, T); key(c, k, t); c.restore();
};
}(window));
