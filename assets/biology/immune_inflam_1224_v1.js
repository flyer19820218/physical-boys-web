/* Human defense tab 3 · what inflammation changes in one piece of tissue. Redrawn 2026-12-24.
 * Mechanisms and signs are the same states as before; the picture shows only what the chosen state includes.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, clamp, mix, mod, smooth, fade } = K;
const A = [20, 56, 920, 468], X0 = 20, X1 = 940, IX = 480, MID = 452, RR = 19, WR = 25;
const MODES = [P('平常狀態', 'Baseline'), P('血管擴張', 'Vessel dilation'), P('通透性增加', 'Increased permeability'), P('白血球聚集', 'White-cell recruitment'), P('整合觀察', 'View the combined response')];
const SIGNS = [P('紅', 'Redness'), P('熱', 'Warmth'), P('腫', 'Swelling'), P('痛', 'Pain')];
const swell = x => 27 * Math.exp(-Math.pow((x - IX) / 150, 2)), flat = x => 156 + Math.sin(x * .013 + 1) * 3 + Math.sin(x * .041) * 1.2;
const topOf = b => x => flat(x) - (b ? swell(x) : 0), baseOf = b => x => 246 + Math.sin(x * .058) * 9 + Math.sin(x * .13) * 3 - (b ? swell(x) * .82 : 0);
const gapOf = b => { const d = b ? 24 : 0; return { y0: 140 - d, y1: 262 - d, l: y => IX - mix(42, 21, clamp((y + d - 140) / 120)) + Math.sin(y * .23) * 2.8, r: y => IX + mix(42, 21, clamp((y + d - 140) / 120)) + Math.sin(y * .21 + 2) * 2.8 }; };
const vessel = (wide, leak) => { const h = wide ? 28 : 20.5; return { x0: X0, x1: X1, wall: 7, size: 96, seed: 29, leak, top: x => MID - h + Math.sin(x * .009) * 5, bot: x => MID + h + Math.sin(x * .009) * 5 }; };
function ground(c, wound, swollen) {
  const top = topOf(swollen), base = baseOf(swollen), g = gapOf(swollen); K.paintAir(c, A, 170); K.paintDermis(c, X0, X1, x => base(x) - 4, 524, 33);
  if (wound) K.paintGap(c, g, g.y0 + 14, g.y0 + 46, g.y1 - 8);
  K.paintSkin(c, { x0: X0, x1: X1, top, base, corn: 24, slant: 17, size: .78, gap: wound ? g : null, seed: 12 });
  if (wound) for (const [e, d] of [[g.l, 1], [g.r, -1]]) { const pts = []; for (let i = 0; i <= 18; i++) { const y = mix(g.y0 + 2, g.y1 - 4, i / 18); pts.push([e(y), y]); } K.stroke(c, pts, '#7c1f2a', 7); K.stroke(c, pts, '#dc565c', 4.4); K.stroke(c, pts.map(q => [q[0] - d * 1.2, q[1]]), 'rgba(255,206,190,.85)', 1.2); }
}
// A pain nerve: free endings close to the injury, joining into one fibre that leaves to the right.
const NERVE = [[[948, 356], [850, 340], [760, 322], [700, 306]], [[700, 306], [660, 298], [628, 280], [596, 276]], [[700, 306], [676, 284], [652, 262], [628, 256]], [[760, 322], [722, 330], [676, 334], [630, 326]], [[628, 280], [606, 290], [588, 300]]];
function nerve(c, t, on) { const p = new Path2D(); for (const q of NERVE) { p.moveTo(...q[0]); if (q.length === 4) p.bezierCurveTo(...q[1], ...q[2], ...q[3]); else p.quadraticCurveTo(...q[1], ...q[2]); } c.save(); c.lineCap = c.lineJoin = 'round'; if (on) { c.strokeStyle = 'rgba(253,224,71,.22)'; c.lineWidth = 17 + Math.sin(t * 5) * 3; c.stroke(p); } c.strokeStyle = '#4d3a10'; c.lineWidth = 8; c.stroke(p); c.strokeStyle = on ? '#f5c826' : '#b89a4e'; c.lineWidth = 5.4; c.stroke(p); c.strokeStyle = on ? '#fffbd0' : '#e5cf94'; c.lineWidth = 1.7; c.stroke(p); c.restore();
  for (const [x, y] of [[596, 276], [628, 256], [630, 326], [588, 300]]) { c.fillStyle = on ? '#fff6a8' : '#d9bd77'; c.strokeStyle = '#4d3a10'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, 4.2, 0, K.TAU); c.fill(); c.stroke(); if (on) K.glow(c, x, y, 17 + 5 * Math.sin(t * 6 + x), '#fde047', .6); }
  // the signal runs from the endings along the fibre
  if (on) for (let i = 0; i < 4; i++) { const u = mod(t * .45 + i / 4), b = u < .45 ? NERVE[1 + i % 2] : NERVE[0], v = 1 - (u < .45 ? u / .45 : (u - .45) / .55), w = 1 - v, q = [0, 1].map(k => w * w * w * b[0][k] + 3 * w * w * v * b[1][k] + 3 * w * v * v * b[2][k] + v * v * v * b[3][k]); K.glow(c, q[0], q[1], 15, '#fffbd0', .95); }
}
/* Recruited cells arrive one by one in the single file. Every 4.5 s the next one plugs the vessel at EX, squeezes out
 * between two lining cells (1.5 s), the queue moves on, and the cell crawls to the injury and stays for a while. */
const EX = 470, CYCLE = 4.5, GOALS = [[412, 316], [572, 356], [350, 350], [500, 332]];
function file(wide, t) { const n = Math.floor(t / CYCLE), u = t - n * CYCLE, k = wide ? 7 : 3, p = wide ? 45 : 62, v = clamp((u - 1.5) / 3), a = .16, w = v < a ? v * v / (2 * a) : v > 1 - a ? 1 - a - (1 - v) ** 2 / (2 * a) : v - a / 2; return { n: n * k, k, p, X: (n + w / (1 - a)) * k * p, push: Math.sin(t * 3) * 2 * smooth(u / .3) * smooth((1.5 - u) / .3) }; }
function recruit(c, V, t) {
  const n = Math.floor(t / CYCLE), w = V.top(EX) - WR * .1, y0 = w - WR * .96;
  for (let i = n - 4; i <= n; i++) { const age = t - i * CYCLE, g = GOALS[mod(i, 4)], seed = mod(i, 5); if (age < 1.5) { K.squeeze(c, EX, w, WR, smooth(age / 1.5), t, { seed, lum: V.bot(EX) - V.top(EX) }); continue; }
    const u = smooth((age - 1.5) / 3.6); fade(c, smooth((18 - age) / 1.2), () => K.whiteCell(c, mix(EX, g[0], u) + Math.sin(t * .5 + i) * 3 * u, mix(y0, g[1], u), WR, t, { seed, rot: Math.atan2(g[1] - y0, g[0] - EX), lead: .4 * Math.sin(u * Math.PI) + .12 * u })); }
}
root.ImmuneArt.inflam = function (c, s, t, D) {
  const m = Number(s.mechanism), y = Number(s.symptom), wide = m === 1 || m === 4, leaky = m === 2 || m === 4, many = m === 3 || m === 4, wound = m !== 0, pain = y === 3 && m !== 0, V = vessel(wide, leaky), top = topOf(leaky);
  K.page(c, MODES[m], P('一次比較一項變化，再看整合', 'Compare one change, then combine'));
  K.clipBox(c, A, 14, () => {
    K.layer(c, 'inflam' + (wound ? 1 : 0) + (leaky ? 1 : 0), A, q => ground(q, wound, leaky));
    if (leaky) { c.save(); c.translate(IX, 318); c.scale(1, .34); K.glow(c, 0, 0, 260, '#4fb8e8', .5 + .05 * Math.sin(t * 1.3)); K.glow(c, 60, 40, 170, '#8fdcff', .28); c.restore(); }
    if (wide) { const g = c.createRadialGradient(IX, 190, 14, IX, 200, 300), k = (y === 0 ? .52 : .38) + .04 * Math.sin(t * 2.6); g.addColorStop(0, `rgba(255,48,52,${k})`); g.addColorStop(.55, `rgba(255,58,58,${k * .5})`); g.addColorStop(1, 'rgba(255,60,60,0)'); c.save(); c.clip(K.area(x => top(x) - 18, () => 520, 170, 790, 10)); c.fillStyle = g; c.fillRect(170, 90, 620, 430); c.restore(); }
    nerve(c, t, pain);
    // the vessel swells a hair with every pulse of blood
    const beat = 1 + (wide ? .014 : .008) * Math.sin(t * 5.2); c.save(); c.translate(0, MID); c.scale(1, beat); c.translate(0, -MID);
    K.layer(c, 'vessel' + (wide ? 1 : 0) + (leaky ? 1 : 0), [X0, 340, X1 - X0, 184], q => K.paintVessel(q, V)); const Z = many ? file(wide, t) : null; K.train(c, V, many ? { r: RR, wr: WR, cx: EX, p: Z.p, X: Z.X + Z.push, white: j => mod(j, Z.k) === 0 && j < -Z.n, empty: j => mod(j, Z.k) === 0 && j >= -Z.n } : { r: RR, wr: WR, cx: 150, p: wide ? 45 : 64, X: t * (wide ? 84 : 34), white: j => mod(j, wide ? 25 : 17) === 0 }, t); c.restore();
    if (wound) { const d = leaky ? 20 : 0; for (const [gx, gy, l, a] of [[472, 276, 40, .3], [506, 296, 32, -.6], [446, 262, 26, 1.1]]) K.rod(c, gx + Math.sin(t * .8 + gx) * 3, gy - d + Math.cos(t * .9 + gx) * 3, l, t + gx, { rot: a + Math.sin(t * .7 + gx) * .12 }); }
    if (leaky) for (let j = 0; j < 14; j++) { const q = mod(t / 4 + j * .618), x = 72 + 52 * 2 + ((j * 104) % 624) + 20, yy = mix(V.top(x) + 12, 272 + (j * 13) % 34, smooth(q)); fade(c, smooth(q / .12) * smooth((1 - q) / .22), () => K.drop(c, x + Math.sin(q * 5 + j) * 9, yy, 9)); }
    if (many) recruit(c, V, t);
    if (wide && (y === 1 || m === 4)) for (let i = 0; i < 5; i++) { const x = 372 + i * 54, u = mod(t * .34 + i * .37), pts = [], y0 = top(x) - 20 - u * 26; for (let k = 0; k <= 14; k++) pts.push([x + Math.sin(k * .7 + t * 2.2 + i) * 6, y0 - k * 2.6]); fade(c, Math.sin(u * Math.PI) * (y === 1 ? 1 : .7), () => { K.stroke(c, pts, 'rgba(120,42,8,.6)', 7); K.stroke(c, pts, C.orange, 4); }); }
    if (y === 2 && leaky) { const pts = []; for (let x = 200; x <= 760; x += 12) pts.push([x, flat(x) - 17]); K.stroke(c, pts, C.ink, 5, [9, 8]); K.stroke(c, pts, C.cyan, 2.6, [9, 8]); for (const x of [410, 552]) K.arrow(c, x, 214, x, 150 + Math.sin(t * 2) * 3, C.cyan, 4); }
  });
  K.border(c, A);
  if (m === 0) K.pill(c, P('完整皮膚與平常組織', 'Intact skin and baseline tissue'), 34, 68, C.skin); else K.pill(c, P('受損部位', 'Injury site'), 700, 68, C.orange, { to: [IX + 30, top(IX + 30) - 4] });
  K.pill(c, P('組織', 'Tissue'), 34, 262, C.skin); K.pill(c, P('微血管', 'Small vessel'), 926, 486, C.red, { align: 'right' });
  if (y < 2) { const x = 206, N = vessel(false, false), a = V.top(x) - 6;
    // dashed: the ordinary width, so the widening can be read directly
    if (wide) for (const [q, d] of [[N.top, -1], [N.bot, 1]]) { const pts = []; for (let i = X0 + 6; i < X1 - 4; i += 12) pts.push([i, q(i)]); K.stroke(c, pts, 'rgba(11,26,21,.55)', 4.4, [10, 9]); K.stroke(c, pts, C.orange, 2.6, [10, 9]); for (const h of [120, 300, 640, 820]) K.arrow(c, h, q(h) - d * 5, h, q(h) + d * 17, C.orange, 3.4); } K.pill(c, wide ? P('血液供應增加', 'Increased blood delivery') : P('與擴張狀態比較', 'Compare with dilation'), 34, 356, C.orange, { to: [x, a] }); }
  else if (y === 2) K.pill(c, leaky ? P('組織液增加', 'More tissue fluid') : P('與通透性增加比較', 'Compare permeability'), 34, 318, C.cyan, leaky ? { to: [312, 330] } : {});
  else if (m !== 0) K.pill(c, P('局部刺激示意', 'Local stimulation'), 926, 252, C.yellow, { align: 'right', to: [632, 257] });
  K.foot(c, wide && y < 2 ? P('橘虛線＝平常的管徑；血管變寬、紅血球來得更快更密，仍一次通過一顆', 'Orange dashes = usual width. Wider vessel; red cells faster, closer, in single file') : P('藍滴＝液體；乳白色細胞＝白血球；紅血球不跟著滲出', 'Blue drops = fluid; pale cells = white blood cells; red cells do not leak with fluid'));
  D.status(P(MODES[m][0] + '｜' + SIGNS[y][0], MODES[m][1] + '｜' + SIGNS[y][1]));
};
}(window));
