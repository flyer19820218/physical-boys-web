/* Human defense tab 2 · leaving the vessel and engulfing. Redrawn 2026-12-24.
 * Left: the whole place. Right: the dashed box enlarged. Same six stages and 18 s cycle as the 2026-10-14 picture.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, clamp, mix, mod, smooth, fade } = K;
const A = [20, 56, 352, 468], Z = [392, 56, 548, 468], TX = 196, TY = 262, WALL = 446, r0 = 27, KS = .31, LUM = 38, Q = 74 / r0; // Q: how much larger the vessel close-up is
const NAMES = [P('組織出現入侵目標', 'A target is present in tissue'), P('白血球移出血管', 'A white blood cell leaves the vessel'), P('接近並辨識目標', 'Approach and recognize'), P('細胞膜伸出包圍', 'Membrane extends around the target'), P('閉合形成吞噬囊', 'Seal the phagosome'), P('在囊內分解', 'Break down inside the vesicle')];
// A chosen stage rests at 0.7 of that stage, as before; the membrane keeps breathing around that point.
const phase = (s, t) => { if (s.sequence === 'auto') return (t % 18) / 3; const k = clamp(Number(s.stage), 0, 5); return k + .7 + (k > 0 && k < 4 ? .09 * Math.sin(t * .9) : 0); };
const exit = f => f < 1 ? 0 : clamp((smooth(f - 1) - .1) / .9);

const top = x => 132 + Math.sin(x * .02) * 2, base = x => 206 + Math.sin(x * .07) * 6, GAP = { y0: 118, y1: 214, l: y => mix(160, 176, (y - 118) / 96) + Math.sin(y * .3) * 2.4, r: y => mix(234, 217, (y - 118) / 96) + Math.sin(y * .27 + 2) * 2.4 };
const VES = { x0: 20, x1: 372, wall: 6, size: 80, top: x => WALL + Math.sin(x * .016) * 1.5, bot: x => WALL + LUM + Math.sin(x * .016) * 1.5 };
function placeStill(c) {
  K.paintAir(c, A, 136); K.paintDermis(c, 20, 372, x => base(x) - 4, 524, 21); K.paintGap(c, GAP, 132, 150, 204);
  K.paintSkin(c, { x0: 20, x1: 372, top, base, corn: 18, slant: 13, size: .62, gap: GAP });
  for (const [e, d] of [[GAP.l, 1], [GAP.r, -1]]) { const pts = []; for (let i = 0; i <= 14; i++) { const y = mix(119, 210, i / 14); pts.push([e(y), y]); } K.stroke(c, pts, '#7c1f2a', 6); K.stroke(c, pts, '#dc565c', 3.6); K.stroke(c, pts.map(q => [q[0] - d, q[1]]), 'rgba(255,206,190,.8)', 1.1); }
  K.paintVessel(c, VES);
}
/* The queue of blood cells. The followed white cell is place 0: it rides in, plugs the narrow vessel while it squeezes out,
 * and the red cells behind it wait until the way is free. The 18 s loop closes because 21 places pass in one cycle. */
const V0 = 80, PITCH = (V0 * (12.6 - .4) + V0 * 2.7) / 21;
function queue(s, f, t) {
  if (s.sequence !== 'auto') { if (f < 1) return { X: t * 42 - 30, white: j => K.mod(j, 8) === 0 }; if (f < 2) return { X: 0, push: Math.sin(t * 3) * 2.4, empty: j => j === 0 }; return { X: t * 42 }; }
  const u = t % 18, e = u - 5.4, X = u < 2.4 ? V0 * (u - 2.7) : u < 3 ? -V0 * (3 - u) ** 2 / 1.2 : e < 0 ? 0 : e < .8 ? V0 * e * e / 1.6 : V0 * (e - .4);
  return { X, push: Math.sin(t * 3) * 2.4 * smooth((u - 3) / .4) * smooth(-e / .4), white: j => j === 0 && f < 1, empty: j => j === 0 && f >= 1 };
}
const blood = (c, V, q, k, t, cx) => K.train(c, V, { r: 17.6 * k, p: PITCH * k, X: (q.X + (q.push || 0)) * k, cx, white: q.white, empty: q.empty, wr: r0 * k }, t);
const BIG = { x0: 392, x1: 940, wall: 16, size: 214, seed: 4, top: x => 330 + Math.sin(x * .012) * 4, bot: x => 330 + LUM * Q + Math.sin(x * .012) * 4 };
const signals = (c, x, y, k, t, a) => { for (let i = 0; i < 9; i++) { const u = mod(t * .22 + i / 9), an = i * 2.4 + .6, d = (54 + u * 120) * k; fade(c, a * Math.sin(u * Math.PI), () => { c.fillStyle = C.cyan; c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, Math.max(1.3, 3.4 * k), 0, K.TAU); c.fill(); }); } };
// The three enlargements. Each returns the places its labels point to.
function view(c, n, f, t, bq) {
  if (n === 1) { K.layer(c, 'phagoWall', Z, q => { K.matrix(q, ...Z); K.paintVessel(q, BIG); }); blood(c, BIG, bq, Q, t, 666); K.squeeze(c, 666, BIG.top(666) - 7.4, 74, exit(f), t, { seed: 1, lum: LUM * Q }); return {}; }
  K.layer(c, 'phagoMatrix', Z, q => K.matrix(q, ...Z)); if (n === 0) { signals(c, 666, 290, 1.5, t, .8); K.rod(c, 666, 290 + Math.sin(t * 1.1) * 4, 168, t, { rot: .35 + Math.sin(t * .9) * .06 }); return {}; }
  signals(c, 666, 180, 1.05, t, f < 3 ? .8 : f < 4 ? .8 * (4 - f) : 0); return K.engulf(c, 666, 180, 1.05, f, t);
}
const kindOf = step => step < 2 ? step : 2, SPOTS = [[TX - 51, TY - 44, 102, 88], [94, 344, 203, 174], [115, 226, 162, 138]];
root.ImmuneArt.phago = function (c, s, t, D) {
  const f = phase(s, t), bq = queue(s, f, t), step = Math.min(5, Math.floor(f)), n = kindOf(step), e = s.sequence === 'auto' && step > 0 && step < 3 ? smooth((f - step) / .16) : 1, spot = SPOTS[n].map((v, i) => mix(SPOTS[Math.max(0, n - 1)][i], v, e));
  K.page(c, NAMES[step], P('放大示意，步數不是生理時間', 'Enlarged; stages are not real time'));
  K.clipBox(c, A, 14, () => { K.layer(c, 'phagoPlace', A, placeStill); blood(c, VES, bq, 1, t, TX);
    if (f < 2) { K.engulf(c, TX, TY, KS, f, t); if (f >= 1) K.squeeze(c, TX, VES.top(TX) - 2.7, r0, exit(f), t, { seed: 1, lum: LUM }); } else { signals(c, TX, TY, .36, t, f < 3 ? .9 : 0); K.engulf(c, TX, TY, KS, f, t, { grain: 14, from: (WALL - 2.7 - r0 * .96 - TY) / KS }); } });
  K.border(c, A); let info = {};
  K.clipBox(c, Z, 12, () => { if (e < 1) view(c, n - 1, step - .001, t, bq); fade(c, e, () => { info = view(c, n, f, t, bq); }); }); K.dashed(c, spot); K.connect(c, spot, Z); K.border(c, Z, 12, C.yellow, 2.5);
  K.pill(c, P('傷口', 'Wound'), 34, 68, C.orange, { to: [168, 126] }); K.pill(c, P('組織', 'Tissue'), 34, 300, C.skin); K.pill(c, P('微血管', 'Small vessel'), 34, 486, C.red);
  const purple = P('細胞核', 'Nucleus');
  if (n === 1) { K.pill(c, P('組織', 'Tissue'), 406, 70, C.skin); K.pill(c, P('微血管內：一次一顆', 'Capillary: one at a time'), 406, 476, C.red); }
  else if (n === 2) { if (info.nuc && info.nuc[1] < 505) K.pill(c, purple, 926, 474, C.purple, { align: 'right', to: info.nuc }); if (step === 3 && f < 3.93 && info.gap) K.pill(c, P('開口尚未閉合', 'Still open'), 926, 70, C.yellow, { align: 'right', to: info.gap }); if (step >= 4 && info.target) K.pill(c, P('囊內目標', 'Enclosed target'), 926, 100, C.germ, { align: 'right', to: [info.target[0] + 18, info.target[1]] }); }
  K.foot(c, P('青綠色＝病原體；乳白色、紫色細胞核＝白血球；紅血球一直留在血管內', 'Teal = microbe; pale cell with purple nucleus = white cell; red cells stay in the vessel'));
  D.status(NAMES[step]);
};
}(window));
