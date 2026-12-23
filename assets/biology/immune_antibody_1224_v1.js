/* Human defense tab 4 · antigen–antibody specificity. Redrawn 2026-12-24.
 * Left: the whole Y-shaped protein. Right: one tip against one surface site, or tagging that helps a phagocyte.
 * Timing is unchanged: the tip approaches for 1.8 s; assisted removal loops over 12 s from the moment it is pressed.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, clamp, mix, smooth, fade, tint, rng } = K;
const A = [20, 56, 312, 468], Z = [352, 56, 588, 468], CX = 690, SURF = 206, HALF = 42, DEPTH = 57, YS = 1.34, YX = 176, YY = 296;
const match = s => Number(s.antigen) === Number(s.antibody);
const edge = x => SURF - Math.pow((x - CX) / 300, 4) * 74 - Math.pow((x - CX) / 300, 2) * 16;
const depthPath = (c, k, dx, dy) => { c.beginPath(); K.shape(c, k, CX + dx, SURF + dy, HALF, DEPTH); c.closePath(); };
// A stretch of the microbe's surface with one raised antigen site.
function microbe(c, k) {
  const r = rng(19), body = K.area(() => -20, edge, 320, 972, 6);
  for (let i = 5; i > 0; i--) { c.fillStyle = 'rgba(6,20,22,.12)'; c.fill(K.area(() => -20, x => edge(x) + i * 5, 320, 972, 6)); }
  // short hairs
  for (let i = 0; i < 46; i++) { const x = 360 + i * 12.6 + r() * 6; if (Math.abs(x - CX) < 64) continue; const y = edge(x), l = 12 + r() * 10, a = (x - CX) / 620; c.strokeStyle = 'rgba(126,232,214,.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x + a * l, y + l * .6, x + a * l * 2 + (r() - .5) * 6, y + l); c.stroke(); }
  c.fillStyle = K.wash(c, [[0, '#0f6f64'], [.45, '#1fa693'], [.8, '#46cfba'], [1, '#1c7d70']], 0, 40, 0, SURF); c.fill(body); c.save(); c.clip(body);
  for (let i = 0; i < 90; i++) { const x = 350 + r() * 590, y = 56 + r() * 140, q = 8 + r() * 20; K.glow(c, x, y, q, r() < .5 ? '#b9fff0' : '#0a4a44', .17); }
  K.speckle(c, 350, 56, 590, 150, 260, ['rgba(205,255,244,.28)', 'rgba(6,58,52,.3)'], r, 1.8);
  for (const [o, col, w] of [[0, '#0b4d45', 12], [0, '#8cf0de', 6], [17, 'rgba(9,72,64,.7)', 5], [17, 'rgba(160,246,230,.6)', 2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = 330; x <= 962; x += 6) x > 330 ? c.lineTo(x, edge(x) - o - 3) : c.moveTo(x, edge(x) - o - 3); c.stroke(); }
  c.restore();
  // the antigen site: a solid block with a visible side
  c.lineJoin = 'round'; for (let i = 9; i > 0; i--) { depthPath(c, k, i * 1.1, -i * .5); c.fillStyle = tint('#0f5c52', '#1c8a7b', 1 - i / 9); c.fill(); }
  depthPath(c, k, 0, 0); c.fillStyle = K.wash(c, [[0, '#d9fff7'], [.4, '#79ecd9'], [1, '#2bae9b']], CX - HALF, SURF, CX + HALF, SURF + DEPTH); c.fill(); c.save(); c.clip(); K.speckle(c, CX - HALF, SURF, HALF * 2, DEPTH, 40, ['rgba(255,255,255,.35)', 'rgba(14,104,92,.28)'], r, 2.2); c.restore();
  c.strokeStyle = '#073a34'; c.lineWidth = 3.4; c.beginPath(); K.shape(c, k, CX, SURF, HALF, DEPTH); c.stroke(); c.strokeStyle = 'rgba(236,255,250,.8)'; c.lineWidth = 1.3; c.beginPath(); K.shape(c, k, CX + 1, SURF + 1, HALF - 5, DEPTH - 6); c.stroke();
}
// One arm of the antibody, enlarged. Local origin: middle of the rim, pocket opening upward.
function arm(c, k) {
  const r = rng(47 + k); c.lineJoin = 'round';
  K.stroke(c, [[-20, 300], [-26, 400]], '#94650a', 24); K.stroke(c, [[-20, 300], [-26, 400]], '#f2c832', 16);
  K.paintDomain(c, -44, 226, 50, 76, .06, r, '#eab81a'); K.paintDomain(c, 46, 222, 48, 74, -.05, r, '#ffd84e');
  for (const x of [-46, 48]) { K.stroke(c, [[x, 118], [x, 156]], '#94650a', 20); K.stroke(c, [[x, 118], [x, 156]], '#f7d84c', 13); }
  for (let i = 12; i >= 0; i--) { c.save(); c.translate(i * 1.2, -i * .55); K.tipPath(c, k, HALF, 104, 138, DEPTH); if (i) { c.fillStyle = tint('#7e5406', '#c98f12', 1 - i / 12); c.fill(); } else {
    c.fillStyle = K.wash(c, [[0, '#fff3a0'], [.45, '#fbd136'], [1, '#c48a0e']], -100, 0, 90, 138); c.fill(); c.save(); c.clip();
    for (let n = 0; n < 54; n++) { const x = -100 + r() * 200, y = 6 + r() * 128, q = 12 + r() * 13, g = c.createRadialGradient(x - q * .3, y - q * .4, 1, x, y, q); g.addColorStop(0, 'rgba(255,252,214,.6)'); g.addColorStop(.6, 'rgba(250,214,60,.14)'); g.addColorStop(1, 'rgba(122,78,4,.2)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, K.TAU); c.fill(); }
    c.strokeStyle = 'rgba(122,78,4,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(k === 1 ? 2 : 0, DEPTH); c.bezierCurveTo(8, 84, -8, 108, 2, 140); c.stroke(); c.restore();
    K.tipPath(c, k, HALF, 104, 138, DEPTH); c.strokeStyle = '#5e3e04'; c.lineWidth = 3.6; c.stroke(); } c.restore(); }
  // inner face of the pocket, so its outline reads clearly
  c.strokeStyle = 'rgba(255,253,224,.95)'; c.lineWidth = 2; c.beginPath(); K.shape(c, k, 0, 3, HALF + 4, DEPTH + 2); c.stroke();
}
const ARM = [-140, -20, 290, 440];
function closeUp(c, s, t, at) {
  const ok = match(s), go = s.dock ? smooth(at / 1.8) : 0, there = s.dock && at >= 1.8, k = Number(s.antibody), rest = Math.sin(t * 1.3) * 5;
  const shake = there && !ok ? Math.sin(at * 9) * 4 * Math.max(0, 1 - (at - 1.8) / 2) : 0, back = there && !ok ? 14 * smooth((at - 2) / 1.6) : 0, sway = Math.sin(t * 1.1) * 3;
  const rim = mix(352 + rest, ok ? SURF : SURF + DEPTH + 10, go) + shake + back, ax = CX + mix(Math.sin(t * .8) * 7, 0, go);
  K.layer(c, 'abGround', Z, q => { K.matrix(q, ...Z, ['#234f4c', '#1b403d', '#142e2a'], .35); });
  for (const [x, y, z, a, f] of [[412, 330, .3, -.5, 0], [884, 306, .34, .6, 1], [890, 452, .26, -.3, 2]]) fade(c, .4, () => K.antibody(c, x + Math.sin(t * .6 + f) * 8, y + Math.cos(t * .5 + f * 2) * 8, k, z, a + Math.sin(t * .4 + f) * .2));
  c.save(); c.translate(0, sway * (there && ok ? 1 : .5));
  c.save(); c.translate(ax, rim); c.rotate(mix(Math.sin(t * .9) * .025, 0, go)); K.layer(c, 'abArm' + k, ARM, q => arm(q, k)); c.restore();
  if (there && ok) { const u = clamp((at - 1.8) / .9), g = .4 + .18 * Math.sin(t * 2.4); K.glow(c, CX, SURF + 24, 96, '#fffbd0', g); if (u < 1) fade(c, 1 - u, () => { c.strokeStyle = '#fff6b0'; c.lineWidth = 5; c.beginPath(); c.ellipse(CX, SURF + 26, 60 + u * 90, 40 + u * 50, 0, 0, K.TAU); c.stroke(); }); }
  K.layer(c, 'abMicrobe' + s.antigen, [Z[0], Z[1] - 10, Z[2], 260], q => microbe(q, Number(s.antigen)));
  if (there && ok) { c.save(); c.strokeStyle = `rgba(255,250,200,${.6 + .3 * Math.sin(t * 2.4)})`; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); K.shape(c, k, CX, SURF, HALF, DEPTH); c.stroke(); c.restore(); }
  c.restore();
  if (there && !ok) for (const d of [-1, 1]) { const x = CX + d * 122, y0 = SURF + 14, y1 = rim - 4; K.arrow(c, x, (y0 + y1) / 2, x, y0, C.orange, 3.4); K.arrow(c, x, (y0 + y1) / 2, x, y1, C.orange, 3.4); }
}
root.ImmuneArt.antibody = function (c, s, t, D) {
  const at = Math.max(0, t - (s.dockStart || 0)), ok = match(s), k = Number(s.antibody), assist = s.dock === 2 && ok;
  K.page(c, P('看結合部位，不看整個病原體外形', 'Match the site, not the whole outline'), P('兩格的放大倍率不同', 'Two different scales'));
  K.clipBox(c, A, 14, () => { K.layer(c, 'abLeft', A, q => { K.matrix(q, ...A, ['#234f4c', '#1b403d', '#142e2a'], .35); }); K.glow(c, YX, YY, 190, '#fde047', .1); const tilt = Math.sin(t * .8) * .03, y = YY + Math.sin(t * 1.4) * 4; K.antibody(c, YX, y, k, YS, tilt);
    for (const d of [-1, 1]) { const x = YX + d * 56 * YS + tilt * 70 * YS, yy = y - 71 * YS + d * tilt * 56 * YS; c.strokeStyle = `rgba(85,233,255,${.55 + .35 * Math.sin(t * 2.2)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, yy, 47, 0, K.TAU); c.stroke(); } });
  K.border(c, A); const box = [YX + 56 * YS - 54, YY - 71 * YS - 54, 108, 108]; if (!assist) { K.dashed(c, box); K.connect(c, box, Z); }
  K.clipBox(c, Z, 12, () => { if (assist) { K.layer(c, 'abTissue', Z, q => K.matrix(q, ...Z)); K.engulf(c, CX, 192, 1.02, 3 + (at % 12) / 4, t, { kind: 'kidney', tags: k, antigen: Number(s.antigen) }); } else closeUp(c, s, t, at); });
  K.border(c, Z, 12, assist ? C.edge : C.yellow, 2.5);
  K.pill(c, P('抗體是蛋白質', 'An antibody is a protein'), 32, 68, C.yellow, { lim: [26, 326] }); K.pill(c, P('兩端部位相同', 'Two identical tips'), 32, 476, C.cyan);
  if (assist) K.pill(c, P('抗體標記 → 協助吞噬', 'Tagged target → assisted engulfment'), 366, 68, C.cyan);
  else { K.pill(c, P('病原體表面的抗原部位', 'An antigen site on the microbe'), 366, 68, '#d9fff7', { to: [CX - 10, SURF + 16] }); const there = s.dock && at >= 1.8; K.pill(c, there ? ok ? P('相容結合；目標仍在', 'Compatible binding; target remains') : P('不相容；保持分開', 'Incompatible; remains separate') : P('一端結合部位的放大', 'One enlarged antibody tip'), 366, 476, there && !ok ? C.orange : C.yellow); }
  K.foot(c, P('青綠色＝病原體與抗原部位；黃色＝抗體；凹凸形狀只表示能不能互補', 'Teal = microbe and antigen site; yellow = antibody; the shapes only show fit'));
  D.status(s.notice === 'needsBinding' ? P('先完成相容結合', 'First establish compatible binding') : !s.dock ? P('先比較凸起與凹槽', 'Compare the projection and pocket') : !ok ? P('不相容：不能建立這個結合', 'Incompatible: this pairing does not bind') : s.dock === 2 ? P('抗體標記後，仍需清除步驟', 'Tagging is followed by removal steps') : P('相容：結合後，目標仍然存在', 'Compatible: the bound target still exists'));
};
}(window));
