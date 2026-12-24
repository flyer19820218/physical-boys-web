/* Human reproduction tab 1 · chromosome sets: 2n → n → n + n → 2n → division. Redrawn 2026-12-24.
 * Same five stages as before. Two pairs of chromosomes stand for all pairs; one sperm and one egg are followed.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, DAD, MOM, TAU, clamp, mix, smooth, part, fade } = K;
const S = [324, 20, 616, 560], LONG = 46, SHORT = 28;
const germ = { [DAD]: { light: '#d4f0ea', mid: '#7fb5b4', dark: '#2c5a68', edge: '#173c48', rim: '#d9fbf5' }, [MOM]: { light: '#ffe6e0', mid: '#dd9ca4', dark: '#7d3d58', edge: '#4d2040', rim: '#ffe4ea' } };
function body(c, x, y, r, col, t, seed) { K.cell(c, K.outline(x, y, r, t, seed, { n: 22, amp: .55 }), { ...germ[col], wall: 3, gloss: .18, inside: q => { const g = K.rng(seed * 7 + 2); for (let i = 0; i < 26; i++) { const a = g() * TAU, d = Math.sqrt(g()) * r * .92; q.fillStyle = i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(40,20,50,.2)'; q.beginPath(); q.arc(x + Math.cos(a) * d + Math.sin(t + i) * 1.4, y + Math.sin(a) * d, 1.5 + g() * 3, 0, TAU); q.fill(); } } }); }
function envelope(c, x, y, r, a, col) { fade(c, a, () => { const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,250,255,.5)'); g.addColorStop(1, K.rgba(K.tint(col, '#5a3a8a', .6), .55)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.setLineDash([13, 4]); c.strokeStyle = '#efe4ff'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); }); }
// Two rounded cells still joined by a neck: d apart, pinch 0…1.
function dumbbell(c, x, y0, r0, y1, r1, pinch, col, t) { const n = 34, L = [], R = [], a = y0 - r0, b = y1 + r1, w = y => { const h = (r, cy) => Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)), v = Math.max(h(r0, y0), h(r1, y1)); return y > y0 && y < y1 ? Math.max(v, mix(Math.min(r0, r1), 2, pinch)) : v; }; for (let i = 0; i <= n; i++) { const y = mix(a, b, .5 - .5 * Math.cos(i / n * Math.PI)); L.push([x - w(y), y]); if (i && i < n) R.push([x + w(y), y]); } K.cell(c, L.concat(R.reverse()), { ...germ[col], wall: 3, gloss: .1 }); }
const pose = [[-31, -8, LONG, .16], [-8, 7, LONG, -.1], [15, -9, SHORT, .3], [33, 9, SHORT, -.25]];
function fourLoose(c, x, y, k, col, t, dbl = false, a = 1) { pose.forEach(([dx, dy, L, r], i) => K.chrom(c, x + dx * k + Math.sin(t * .8 + i * 2) * 1.5, y + dy * k + Math.cos(t * .7 + i) * 1.5, L, col, { rot: r + Math.sin(t * .6 + i) * .06, s: k, dbl, a })); }
function spindle(c, x, y0, y1, a) { fade(c, a, () => { for (const dx of [-26, -9, 9, 26]) K.stroke(c, K.curve([[x, y0], [x + dx * 1.4, (y0 + y1) / 2], [x, y1]], 8), 'rgba(255,252,220,.55)', 1.4); for (const y of [y0, y1]) K.glow(c, x, y, 13, '#fff3b0', .8); }); }
/* The egg as it is released (human, and most mammals): stopped in the middle of the second division, with ONE polar body and
 * chromosomes that are still two sister copies on a spindle. Draw it over K.oocyte. done 0…1 runs only after a sperm has entered:
 * the copies part, one set leaves in the SECOND polar body, the other goes to its home place, ready to form a nucleus.
 * chroms: [length, offset along the plate, home x, home y] measured from the egg's centre. */
const rimmed = (c, x, y, r) => { K.polar(c, x, y, r); c.strokeStyle = '#4d2338'; c.lineWidth = Math.min(1.6, r * .2); c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.stroke(); };
K.eggPolars = function (c, x, y, r, ang, second = 0) { rimmed(c, x + Math.cos(ang) * r * 1.08, y + Math.sin(ang) * r * 1.08, r * .125); if (second > .02) { const d = r * mix(.95, 1.08, second); rimmed(c, x + Math.cos(ang + .27) * d, y + Math.sin(ang + .27) * d, r * .118 * second); } };
K.releasedEgg = function (c, x, y, r, t, { ang = -1.15, done = 0, chroms = [], s = 1, at = .46, a = 1 } = {}) {
  const ux = Math.cos(ang), uy = Math.sin(ang), W = (p, q) => [x + (r * at + p) * ux - q * uy, y + (r * at + p) * uy + q * ux], sep = part(done, 0, .5), set = part(done, .6, 1), L = r * .36;
  K.eggPolars(c, x, y, r, ang, part(done, .3, .65)); fade(c, a * (1 - part(done, .35, .6)), () => { K.glow(c, ...W(0, 0), r * .46, '#5a2350', .5); for (let i = -3; i <= 3; i++) { const f = K.curve([W(-L, 0), W(0, i * r * .13), W(L, 0)], 4); K.stroke(c, f, 'rgba(84,36,66,.6)', Math.max(1.6, r * .034)); K.stroke(c, f, 'rgba(255,252,224,.95)', Math.max(.8, r * .016)); } for (const e of [-1, 1]) K.glow(c, ...W(e * L, 0), r * .09, '#fff3b0', .9); });
  for (const [len, off, hx, hy] of chroms) { const w = off + Math.sin(t * 1.2 + off) * r * .005; if (!sep) { K.chrom(c, ...W(0, w), len, MOM, { rot: ang, dbl: true, s, a }); continue; }
    K.chrom(c, ...W(sep * r * .56, w * (1 - sep * .8)), len, MOM, { rot: ang, s: s * (1 - sep * .72), a: a * (1 - part(sep, .8, 1)) }); const q = W(-sep * r * .1, w); K.chrom(c, mix(q[0], x + hx, set), mix(q[1], y + hy, set), len, MOM, { rot: ang * (1 - set), s, a }); }
};
/* One germ cell through meiosis. Copied chromosomes pair, partners part, then the copies part.
 * The cell that is not followed fades (father) or stays as a tiny polar body (mother).
 * The mother's cell stops in the middle of the second division: that is the egg that is released. */
function meiosis(c, x, y, col, u, t, egg) {
  const R = 86, a = part(u, .04, .18), b = part(u, .16, .32), d1 = part(u, .36, .56), d2 = part(u, .62, .78), end = part(u, .82, .95);
  if (u < .57) {
    const up = egg ? 20 : 66, dn = egg ? 84 : 66, yA = mix(y, y - (egg ? 96 : 84), d1), yB = mix(y, y + (egg ? 2 : 56), d1); d1 > .02 ? dumbbell(c, x, yA, mix(R, up, d1), yB, mix(R, dn, d1), part(d1, .2, 1), col, t) : body(c, x, y, R, col, t, egg ? 5 : 2);
    envelope(c, x, y, 62, 1 - a, col); spindle(c, x, y - 70, y + 70, b * (1 - part(u, .5, .56)));
    pose.forEach(([dx, dy, L, r], i) => { const top = i % 2 === 0, tx = i < 2 ? -20 : 22, ty = top ? mix(-17, yA - y, d1) : mix(17, yB - y, d1), k = mix(1, top && egg ? .42 : .9, d1); K.chrom(c, x + mix(dx, top && egg ? mix(tx, tx * .35, d1) : tx, b), y + mix(dy, ty, b), L, col, { rot: mix(r, Math.PI / 2 * .0, b), s: k, dbl: u > .1, a: 1 }); }); return;
  }
  if (egg) { // the second division begins … and waits
    const v = part(u, .6, .8), f = part(u, .68, .88), ang = -Math.PI / 2, Y = y + 2, py = mix(y - 96, Y - 82 * 1.08, f); if (f < 1) fade(c, 1 - f, () => body(c, x, Y, 84, col, t, 3)); if (f > 0) fade(c, f, () => { K.oocyte(c, x, Y, 82, t); K.releasedEgg(c, x, Y, 82, t, { ang, at: .3, a: part(u, .8, .92) * (.85 + .15 * Math.sin(t * 2.4)) }); });
    if (f < 1) { fade(c, 1 - f, () => dumbbellEnd(c, x, py, mix(20, 10.3, f), col, t)); } [[-20, LONG, -17], [22, SHORT, 24]].forEach(([dx, L, px], i) => K.chrom(c, x + mix(dx, px, v), Y - v * 82 * .3, L, col, { dbl: true, s: mix(1, .92, v), rot: ang * v + Math.sin(t * 1.2 + i) * .02 })); return;
  }
  const y1 = egg ? y + 2 : y + 56, yf = mix(y1, y, d2), leave = part(u, .57, .66), rr = egg ? 82 : mix(66, 52, d2);
  if (egg) K.polar(c, x - 24, y - 101, 15); else fade(c, 1 - leave, () => { body(c, x, y - 84 - leave * 26, 66, col, t, 3); [[-20, LONG], [22, SHORT]].forEach(([dx, L]) => K.chrom(c, x + dx, y - 84 - leave * 26, L, col, { dbl: true, s: .9 })); });
  if (end < 1) fade(c, 1 - end, () => {
    if (d2 > .02 && d2 < .98) dumbbell(c, x, yf - (egg ? 92 : 78) * d2, mix(rr, egg ? 15 : 50, d2), yf, rr, part(d2, .2, 1), col, t); else body(c, x, yf, rr, col, t, 3);
    if (d2 > 0 && !egg) fade(c, d2 >= .98 ? 1 - part(u, .78, .86) : 1, () => { if (d2 >= .98) body(c, x, yf - 78 - part(u, .78, .86) * 24, 50, col, t, 6); [[-16, LONG], [18, SHORT]].forEach(([dx, L]) => K.chrom(c, x + dx, yf - 78 * d2 - part(u, .78, .86) * 24, L, col, { s: .8 })); });
  });
  if (egg && end > 0) { fade(c, end, () => K.oocyte(c, x, yf, 82, t)); K.polar(c, x + 14, y - 97, 14); }
  if (!egg && end > 0) K.sperm(c, x + 26, yf - 6, -.5, t, 74, { a: end, tail: .23, beat: .5 });
  [[-18, LONG, .08], [20, SHORT, -.12]].forEach(([dx, L, r], i) => { const k = egg ? .95 : mix(.85, .46, end), sx = egg ? 1 : mix(1, .5, end), px = x + dx * sx + (egg ? 0 : 24 * end), py = yf + (egg ? 0 : -6 * end); if (d2 < .5) K.chrom(c, px, py, L, col, { dbl: true, s: .9 }); else K.chrom(c, px, py, L, col, { rot: r + (egg ? 0 : end * 1.0), s: k }); });
}
const dumbbellEnd = (c, x, y, r, col, t) => body(c, x, y, r, col, t, 6);
const EGG = [742, 312, 128];
function crowd(c, t, u, t0) { // the slower sperm reach the clear coat and stay outside it
  const r = K.rng(19); for (let i = 0; i < 17; i++) { const a = Math.PI + (r() - .5) * 2.5, d0 = 230 + r() * 240, sp = .55 + r() * .5, e = clamp(u * 1.5 * sp + .1), d = Math.max(EGG[2] * 1.25 + 6, d0 * (1 - e) + EGG[2] * 1.25 * e), w = Math.sin(t * 1.4 + i * 2) * .035; const x = EGG[0] + Math.cos(a + w) * d, y = EGG[1] + Math.sin(a + w) * d * .98; K.sperm(c, x, y, a + w + Math.PI + Math.sin(t * 2 + i) * .1, t, 11, { seed: i * 1.7, a: .92 }); } }
root.ReproArt.gametes = function (c, s, t, data) {
  const { k, u } = K.clock(s, t, 5, 5, 5); s.shown = k;
  K.panelBox(c, [20, 20, 290, 560]);
  K.text(c, P('真實顯微照片：精子與卵', 'Real micrograph'), 32, 52, C.yellow); const m = K.photo(c, 'Im2928.png', [32, 64, 266, 184], { fy: .52 });
  if (m) { const q = m(.525, .7), z = K.mod(t * .7); c.strokeStyle = K.rgba(DAD, 1 - z); c.lineWidth = 3; c.beginPath(); c.arc(q[0], q[1], 12 + z * 16, 0, TAU); c.stroke(); K.pill(c, P('精子', 'Sperm'), 226, 84, DAD, { to: m(.5, .67), lim: [36, 294] }); K.pill(c, P('卵', 'Egg'), 44, 204, MOM, { lim: [36, 294] }); }
  K.rail(c, data.names, k, 32, 260, 266, 42, 7);
  K.wrap(c, P('人類：配子 23 條、受精卵 46 條。', 'Humans: gametes 23, zygote 46.'), 32, 530, 268, C.muted, 22, 'left', 1.3);
  K.clipBox(c, S, 16, () => {
    K.fluid(c, 'gam', S, ['#3c3a5c', '#222b47', '#101b2c']); K.motes(c, S, t, 20, '#cfe4ff');
    if (k === 0) { [[478, DAD, 2], [786, MOM, 5]].forEach(([x, col, sd]) => { const y = 292 + Math.sin(t * .9 + sd) * 4; K.glow(c, x, y, 190, col, .16); body(c, x, y, 112, col, t, sd); envelope(c, x, y, 74, 1, col); fourLoose(c, x, y, 1.15, col, t); }); }
    else if (k === 1) { K.glow(c, 478, 300, 190, DAD, .13); K.glow(c, 786, 300, 190, MOM, .13); meiosis(c, 478, 304, DAD, u, t, false); meiosis(c, 786, 304, MOM, u, t, true); }
    else if (k === 2) {
      const inn = part(u, .42, .58), go = part(u, 0, .42), done = part(u, .6, .96), PA = -1.15, R = EGG[2], far = [430, 196], edge = [EGG[0] - R * 1.27, 268], deep = [EGG[0] - R * .42, 292], x = inn ? mix(edge[0], deep[0], inn) : mix(far[0], edge[0], go), y = (inn ? mix(edge[1], deep[1], inn) : mix(far[1], edge[1], go)) + Math.sin(t * 3) * 3 * (1 - go), ang = .22;
      K.oocyte(c, ...EGG, t, { corona: .85 }); crowd(c, t, u); envelope(c, EGG[0] + 34, EGG[1] + 12, 40, .7 * part(done, .7, 1), MOM); K.releasedEgg(c, ...EGG, t, { ang: PA, done, s: .95, chroms: [[LONG, -15, 22, 12], [SHORT, 25, 48, 12]] });
      K.glow(c, x, y, 26, '#ffffff', .5); K.sperm(c, x, y, ang, t, 12.5, { beat: 1 - inn * .7 });
      if (inn > 0) { const z = part(u, .46, .7); c.strokeStyle = K.rgba(C.yellow, .95 * (1 - z * .55)); c.lineWidth = 9 - 4 * z; c.beginPath(); c.arc(EGG[0], EGG[1], R * 1.17, Math.PI - z * Math.PI, Math.PI + z * Math.PI); c.stroke(); }
      // same place seen seven times larger
      const M = 6.6, lx = 436, ly = 420, L = [lx, ly, 92]; K.lens(c, [x, y], 17, ...L, () => { K.fluid(c, 'gam', S, ['#3c3a5c', '#222b47', '#101b2c']); const ex = lx + (EGG[0] - x) * M, ey = ly + (EGG[1] - y) * M; c.fillStyle = '#b883b8'; c.beginPath(); c.arc(ex, ey, R * 1.25 * M, 0, TAU); c.fill(); c.strokeStyle = '#ffe6fb'; c.lineWidth = 4; c.stroke(); const g = c.createRadialGradient(ex, ey, R * M * .5, ex, ey, R * M); g.addColorStop(0, '#f7d9ab'); g.addColorStop(1, '#c98660'); c.fillStyle = g; c.beginPath(); c.arc(ex, ey, R * M, 0, TAU); c.fill(); c.strokeStyle = '#ffeccf'; c.lineWidth = 5; c.stroke(); K.sperm(c, lx + 6, ly, ang, t, 86, { beat: 1 - inn * .7 }); K.chrom(c, lx - 14, ly - 4, LONG, DAD, { s: .8, rot: .3 }); K.chrom(c, lx + 12, ly + 3, SHORT, DAD, { s: .85, rot: .1 }); }, DAD);
    } else if (k === 3) {
      const X = 632, Y = 312, r = 158, j = part(u, .08, .45), al = part(u, .5, .75), kz = r / 100; K.glow(c, X, Y, 270, '#f6b98e', .22 + .05 * Math.sin(t * 2)); c.drawImage(K.zonaSprite(), X - 140 * kz, Y - 140 * kz, 280 * kz, 280 * kz); K.polar(c, X + 44, Y - 151, 13); K.polar(c, X + 68, Y - 142, 12); K.polar(c, X, Y + 4, r * .94);
      const off = mix(70, 27, j); envelope(c, X - off, Y, 58, 1 - al, DAD); envelope(c, X + off, Y, 58, 1 - al, MOM); envelope(c, X, Y, 92, al, '#b79cff');
      [[0, LONG, DAD, -54, -off - 13], [1, LONG, MOM, -30, off - 13], [2, SHORT, DAD, 28, -off + 15], [3, SHORT, MOM, 52, off + 15]].forEach(([i, L, col, tx, sx]) => K.chrom(c, X + mix(sx, tx, al) + Math.sin(t + i) * 1, Y + Math.cos(t * .9 + i) * 1.5, L, col, { s: 1.35, rot: Math.sin(t * .7 + i) * .05 }));
      fade(c, part(u, .75, .9), () => { K.dashed(c, [X - 71, Y - 44, 58, 88]); K.dashed(c, [X + 11, Y - 32, 58, 64]); K.pill(c, P('一對', 'A pair'), 372, 176, C.yellow, { to: [X - 60, Y - 44], lim: [336, 930] }); });
    } else {
      const X = 632, Y = 306, r = 152, g = u < .06 ? 0 : Math.min(3, (u < .34 ? part(u, .06, .28) : u < .62 ? 1 + part(u, .36, .56) : 2 + part(u, .64, .84))); K.glow(c, X, Y, 270, '#f6b98e', .24);
      const n = K.cleave(c, X, Y, r, g, t, { inside: (x, y, q, i) => { const k2 = q / 74; envelope(c, x, y, q * .66, .8, '#b79cff'); [[-24, LONG, DAD], [-10, LONG, MOM], [9, SHORT, DAD], [23, SHORT, MOM]].forEach(([dx, L, col]) => K.chrom(c, x + dx * k2, y, L, col, { s: k2 * .95 })); } });
      K.text(c, P(`${n} 個細胞`, n === 1 ? '1 cell' : `${n} cells`), X, 526, C.yellow, 26, 'center');
    }
  });
  K.border(c, S, 16);
  // legend on its own strip
  c.fillStyle = 'rgba(9,20,30,.72)'; c.beginPath(); c.roundRect(334, 30, 596, 42, 12); c.fill();
  let x = 350; for (const [col, p] of [[DAD, P('來自爸爸', 'From father')], [MOM, P('來自媽媽', 'From mother')]]) { K.chrom(c, x + 6, 51, 28, col); K.text(c, p, x + 22, 59, C.chalk); x += K.width(c, p) + 52; } K.text(c, P('只畫 2 對', '2 pairs shown'), 918, 59, C.muted, 22, 'right');
  const head = [null, P('減數分裂：雙套 → 單套', 'Meiosis: two sets → one set'), P('受精：精子和卵結合', 'Fertilization: sperm meets egg')][k]; if (head) K.pill(c, head, 342, 84, C.yellow, { lim: [336, 930] });
  if (k === 0) { K.text(c, P('爸爸的生殖母細胞', "Father's germ cell"), 478, 444, DAD, 22, 'center'); K.text(c, P('媽媽的生殖母細胞', "Mother's germ cell"), 786, 444, MOM, 22, 'center'); }
  if (k === 1) { const e = part(u, .82, .95), n = P('精子', 'Sperm'), g = P('卵', 'Egg'); fade(c, e, () => { K.text(c, n, 478, 444, DAD, 24, 'center'); K.text(c, g, 786, 444, MOM, 24, 'center'); K.text(c, P('精子進入後才分裂完成', 'Finishes after sperm entry'), 786, 478, C.chalk, 22, 'center'); }); }
  if (k === 2) { const done = part(u, .6, .96), q = part(done, .3, .65), pb = e => [EGG[0] + Math.cos(-1.15 + e) * EGG[2] * 1.08, EGG[1] + Math.sin(-1.15 + e) * EGG[2] * 1.08]; fade(c, 1 - q, () => K.pill(c, P('第一極體', '1st polar body'), 926, 128, '#ffd9a8', { align: 'right', to: pb(0), lim: [336, 930] })); fade(c, q, () => K.pill(c, P('第二極體', '2nd polar body'), 926, 128, '#ffd9a8', { align: 'right', to: pb(.27), lim: [336, 930] })); K.pill(c, P('卵', 'Egg'), 926, 528, MOM, { align: 'right', to: [806, 392], lim: [336, 930] }); K.pill(c, P('放大：精子頭部', 'Enlarged: sperm head'), 342, 286, DAD, { lim: [336, 930] }); }
  if (k === 3) K.pill(c, P('受精卵', 'Zygote'), 926, 96, C.yellow, { align: 'right', to: [722, 232], lim: [336, 930] });
  K.pill(c, data.counts[k === 1 && u < .8 ? 0 : k], 336, 536, C.chalk, { lim: [336, 930] });
};
}(window));
