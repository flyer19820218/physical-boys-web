/* Animal reproduction tab 3 · courtship, egg protection, care of young. Redrawn 2026-12-24.
 * The six photographs are the evidence and are never repainted; a ring points out what to look at.
 * The five small round pictures tell one bird family's story and only name the stages.
 */
(function (root) {
'use strict';
const K = root.ReproKit; if (!K) return;
const { P, C, TAU, clamp, mix, mod, smooth, part } = K;
// what to look at: [x, y] as a fraction of the original photograph, ring size, label position on the canvas
const LOOK = [
  [.385, .46, 104, P('鼓起的紅色喉部', 'Inflated red throat pouch'), [600, 392]],
  [.55, .47, 58, P('附在腹部的卵', 'Eggs under the abdomen'), [600, 96]],
  [.235, .5, 40, P('幼猴', 'Young macaque'), [60, 398]],
  [.665, .5, 46, P('親鳥餵食幼鳥', 'Parent feeding its chick'), [600, 84]],
  [.38, .5, 92, P('雄蟲背上的卵', "Eggs on the male's back"), [600, 398]],
  [.84, .43, 58, P('聚集的幼蟲', 'Clustered young'), [46, 398]]
];
function bird(c, x, y, s, flip, cols, { nod = 0, puff = 0, sit = 0, open = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(flip * s, s); const g = c.createRadialGradient(-3, -5, 1, 0, 0, 17); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
  c.fillStyle = cols[1]; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-25, -7); c.lineTo(-23, 3); c.closePath(); c.fill(); if (!sit) { K.stroke(c, [[-2, 9], [-2, 17]], '#e8a23c', 1.8); K.stroke(c, [[3, 9], [3, 17]], '#e8a23c', 1.8); }
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 15, 11, -.25, 0, TAU); c.fill(); const hx = 12 + nod * 5, hy = -13 + nod * 12; c.beginPath(); c.moveTo(3, -9); c.quadraticCurveTo(7, -14, hx - 5, hy); c.lineTo(hx + 4, hy + 5); c.quadraticCurveTo(15, 0, 11, 5); c.fill();
  if (puff) { const q = c.createRadialGradient(12, -4, 1, 14, -2, 11); q.addColorStop(0, '#ff9b8a'); q.addColorStop(1, '#c81f35'); c.fillStyle = q; c.beginPath(); c.arc(14, -2, 5 + puff * 5, 0, TAU); c.fill(); }
  c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 7, 0, TAU); c.fill(); const d = nod * .9; c.save(); c.translate(hx, hy); c.rotate(d); c.fillStyle = '#f2b03c'; for (const v of [-1, 1]) { c.beginPath(); c.moveTo(5, v * 2.4); c.lineTo(15, v * open * 3); c.lineTo(5, 0); c.closePath(); c.fill(); } c.fillStyle = '#15233f'; c.beginPath(); c.arc(2, -1.5, 1.7, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(1.5, -2, .6, 0, TAU); c.fill(); c.restore();
  c.fillStyle = cols[2]; c.beginPath(); c.ellipse(-4, -1, 10, 6, -.15, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (const v of [-2, 1]) { c.beginPath(); c.moveTo(-12, v); c.quadraticCurveTo(-5, v + 3, 2, v); c.stroke(); } c.restore();
}
const BLUE = ['#d8f3ff', '#4f8fc0', '#2f6496'], ROSE = ['#ffe9dc', '#cf8f7c', '#98604f'], CHICK = ['#fff3b8', '#ecb53c', '#cf922a'];
function egg(c, x, y, r) { const g = c.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r * 1.3); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#efe2cc'); g.addColorStop(1, '#a88f74'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * .8, r, 0, 0, TAU); c.fill(); }
function nest(c, x, y, w) { for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? '#8a6540' : '#b98d5c'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y - 3 + (i % 3) * 2.6, w - i, 7, 0, .1 + (i % 4) * .1, Math.PI - (i % 3) * .12); c.stroke(); } }
const MINI = [
  (c, x, y, t) => { const a = Math.sin(t * 3); bird(c, x - 14, y + 4, .8, 1, BLUE, { puff: .5 + .5 * a, nod: .15 * a }); bird(c, x + 17, y + 6, .7, -1, ROSE, { nod: .12 + .12 * Math.sin(t * 3 + 2) }); for (let i = 0; i < 2; i++) { const u = mod(t * .6 + i / 2); c.strokeStyle = `rgba(255,190,200,${1 - u})`; c.lineWidth = 2; c.beginPath(); c.arc(x - 3, y + 2, 6 + u * 16, -1.9, -.4); c.stroke(); } },
  (c, x, y, t) => { const u = mod(t * .3), e = smooth(u / .7); K.oocyte(c, x + 8, y + 1, 14, t); K.sperm(c, mix(x - 30, x - 7, e), y + mix(-8, 0, e), .25 * (1 - e), t, 6, { tail: .5 }); K.sperm(c, mix(x - 34, x - 10, e), y + 13, -.3, t, 5, { tail: .5, seed: 2 }); if (u > .72) K.glow(c, x + 8, y, 30, C.yellow, .6 * (1 - (u - .72) / .28)); },
  (c, x, y, t) => { nest(c, x, y + 20, 25); for (const d of [-12, 0, 12]) egg(c, x + d, y + 14, 8.5); bird(c, x, y - 2 + Math.sin(t * 2), 1.02, 1, ROSE, { sit: 1, nod: .1 + .1 * Math.sin(t * 1.4) }); nest(c, x, y + 25, 25); },
  (c, x, y, t) => { const u = mod(t / 4.5), o = part(u, .35, .6) * (1 - part(u, .94, 1)), wob = u < .35 ? Math.sin(t * 22) * 1.4 : 0; nest(c, x, y + 22, 24); if (o) bird(c, x - 3, y + 8 - o * 9, .72, 1, CHICK, { sit: 1, open: .5 + .5 * Math.sin(t * 9) }); c.save(); c.translate(x + wob, y + 8); c.beginPath(); c.moveTo(-26, 0); for (let i = 0; i <= 6; i++) c.lineTo(-15 + i * 5, i % 2 ? -5 : 1); c.lineTo(26, 40); c.lineTo(-26, 40); c.clip(); egg(c, 0, 0, 18); c.restore(); c.save(); c.translate(x + wob - o * 12, y + 8 - o * 17); c.rotate(-o * .7); c.beginPath(); c.moveTo(-26, -40); c.lineTo(26, -40); for (let i = 6; i >= 0; i--) c.lineTo(-15 + i * 5, i % 2 ? -5 : 1); c.clip(); egg(c, 0, 0, 18); c.restore(); if (u > .1 && u < .4) K.stroke(c, [[x - 14, y + 9], [x - 8, y + 3], [x - 3, y + 9], [x + 3, y + 3], [x + 8, y + 9], [x + 13, y + 4]].slice(0, 2 + Math.floor((u - .1) / .3 * 5)), '#6f5a48', 1.6); },
  (c, x, y, t) => { const n = .5 + .5 * Math.sin(t * 2.2); nest(c, x + 8, y + 22, 21); bird(c, x + 14, y + 13, .62, -1, CHICK, { open: 1, sit: 1 }); bird(c, x - 15, y - 1, .95, 1, ROSE, { nod: .15 + .55 * n, open: .5 }); }
];
root.ReproArt.care = function (c, s, t, { care, LIFE }) {
  const k = Number(s.case), a = care[k], look = LOOK[k], R = [34, 66, 572, 378];
  c.fillStyle = C.bg; c.fillRect(0, 0, 960, 600);
  K.panelBox(c, [20, 20, 600, 560]); K.text(c, a[1], 36, 53, C.yellow, 26);
  const fy = [.5, .5, .5, .42, .5, .46][k], m = K.photo(c, a[0], R, { fy, fx: k === 0 ? .42 : .5, col: '#d9cfa6' });
  if (m) { const q = m(look[0], look[1]), r = look[2] + 2 * Math.sin(t * 2.4), ly = look[4][1], up = ly < q[1] ? -1 : 1; c.save(); c.beginPath(); c.roundRect(...R, 12); c.clip();
    c.translate(q[0], q[1]); c.rotate(t * .25); c.setLineDash([16, 10]); for (const [col, w] of [['rgba(11,26,21,.75)', 7], [C.yellow, 3.6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.setLineDash([]); const u = mod(t * .6); c.strokeStyle = K.rgba(C.yellow, .8 * (1 - u)); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r + u * 24, 0, TAU); c.stroke(); c.restore();
    const side = look[4][0] > 300 ? .5 : -.5; K.pill(c, look[3], look[4][0], ly, C.yellow, { align: look[4][0] > 300 ? 'right' : 'left', lim: [44, 596], to: [q[0] + Math.sin(side) * look[2], q[1] + up * Math.cos(side) * look[2]] }); }
  care.forEach((q, i) => { const x = 34 + i * 96.4, on = i === k; if (on) K.glow(c, x + 45, 500, 74, C.yellow, .35 + .12 * Math.sin(t * 3)); K.photo(c, q[0], [x, 458, 90, 82], { r: 10, on, col: on ? C.yellow : C.edge }); K.D.hit(x, 458, 90, 82, 'case', i); });
  K.text(c, P('真實照片；點小圖切換', 'Real photos; tap a thumbnail'), 36, 569, C.muted);
  // five stages; a light runs down the line, the present stage is lit
  const T = [640, 20, 300, 560], X = 692, y = i => 102 + i * 76; K.panelBox(c, T); K.text(c, P('發生在哪個階段？', 'At which stage?'), 790, 52, C.yellow, 24, 'center');
  const lineCol = K.wash(c, [[0, '#2f5b4d'], [1, '#6fae95']], 0, y(0), 0, y(4)); c.strokeStyle = lineCol; c.lineWidth = 8; c.beginPath(); c.moveTo(X, y(0)); c.lineTo(X, y(4)); c.stroke(); for (let i = 0; i < 4; i++) { const v = mod(t * .13 + i / 4); K.glow(c, X, mix(y(0), y(4), v), 12, C.yellow, .9); }
  LIFE.forEach((p, i) => { const on = i === a[3], yy = y(i), r = 33; if (on) { K.glow(c, X, yy, 70, C.yellow, .42 + .14 * Math.sin(t * 3)); c.beginPath(); c.roundRect(X, yy - 22, 236, 44, 22); c.fillStyle = C.yellow; c.fill(); }
    const g = c.createRadialGradient(X - 8, yy - 12, 4, X, yy, r); g.addColorStop(0, on ? '#4c8a92' : '#2d5c5c'); g.addColorStop(1, on ? '#1b4650' : '#14322f'); c.fillStyle = g; c.beginPath(); c.arc(X, yy, r, 0, TAU); c.fill(); c.save(); c.clip(); MINI[i](c, X, yy, t); if (!on) { c.fillStyle = 'rgba(11,28,24,.38)'; c.fillRect(X - r, yy - r, 2 * r, 2 * r); } c.restore(); c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.arc(X, yy, r, 0, TAU); c.stroke(); c.strokeStyle = on ? '#fff6c0' : '#6fae95'; c.lineWidth = on ? 4 : 2.4; c.stroke();
    K.text(c, p, X + 42, yy + 8, on ? C.ink : C.chalk); });
  c.fillStyle = 'rgba(9,24,19,.65)'; c.beginPath(); c.roundRect(652, 456, 276, 112, 14); c.fill(); K.text(c, P('照顧者／行為', 'Who / what'), 668, 486, C.muted); K.wrap(c, a[4], 668, 518, 238, C.chalk, 23, 'left', 1.3);
};
}(window));
