/* Human defense tab 5 · immune memory, three cases. Redrawn 2026-12-24.
 * The two curves are the same qualitative functions and the same 14 s cycle as before: no days, titres or percentages.
 */
(function (root) {
'use strict';
const K = root.ImmuneKit; if (!K) return;
const { P, C, clamp, mix, smooth, fade } = K;
const G = [20, 56, 566, 468], R = [602, 56, 338, 468], PX = 60, PW = 470, PY = 474, PH = 252;
const CASES = [P('初次遇甲', 'First encounter with A'), P('有甲的記憶，再遇甲', 'Memory of A, then A again'), P('有甲的記憶，改遇乙', 'Memory of A, then a different B')];
const first = q => q < .18 ? .035 : q < .58 ? mix(.035, .49, smooth((q - .18) / .4)) : mix(.49, .26, smooth((q - .58) / .42));
const again = q => q < .055 ? .075 : q < .34 ? mix(.075, .91, smooth((q - .055) / .285)) : mix(.91, .58, smooth((q - .34) / .66));
const progress = (s, t) => s.moment === 'early' ? .22 : s.moment === 'later' ? .58 : s.moment === 'full' ? 1 : (t % 14) / 14;
const line = (fn, to) => { const pts = [], n = Math.max(2, Math.ceil(to * 150)); for (let i = 0; i <= n; i++) { const q = to * i / n; pts.push([PX + PW * q, PY - PH * fn(q)]); } return pts; };
// A lymph cell: large round nucleus, thin rim, and matching receptors standing on its surface.
function lymph(c, x, y, r, k, t, seed) { const n = 8, z = r * .0048; for (let i = 0; i < n; i++) { const a = i / n * K.TAU + .3 + Math.sin(t * .4 + seed) * .08; K.antibody(c, x + Math.cos(a) * (r + 96 * z), y + Math.sin(a) * (r + 96 * z), k, z, a + Math.PI / 2); } K.whiteCell(c, x, y, r, t, { kind: 'round', seed, amp: .5, grain: 12 }); }
function mark(c, x, y, yes) { const pts = yes ? [[[x - 11, y], [x - 3, y + 9], [x + 12, y - 10]]] : [[[x - 9, y - 9], [x + 9, y + 9]], [[x + 9, y - 9], [x - 9, y + 9]]]; for (const [col, w] of [[C.ink, 11], [yes ? C.green : '#ff6b6b', 6]]) for (const q of pts) K.stroke(c, q, col, w); }
const RX = 764, RY = 150, RL = 118, Z0 = .27;
const SLOTS = [[908, 366], [676, 408], [832, 398], [744, 452], [898, 456], [656, 478], [812, 482]];
root.ImmuneArt.memory = function (c, s, t, D) {
  const k = Number(s.memoryCase), p = progress(s, t), fn = k === 1 ? again : first, v = fn(p), col = k === 1 ? C.orange : k === 2 ? C.pink : C.cyan, shape = k === 2 ? 2 : 0, peak = k === 1 ? .34 : .58;
  K.page(c, CASES[k], P('定性比較，沒有實測數值', 'Qualitative only, no measured values'));
  // ── curve ──
  c.fillStyle = '#17332a'; c.beginPath(); c.roundRect(...G, 14); c.fill(); K.border(c, G);
  K.text(c, P('相對專一性反應', 'Relative specific response'), 36, 90, C.chalk); K.stroke(c, [[36, 116], [76, 116]], C.muted, 3, [8, 6]); K.text(c, P('初次反應參考', 'First-response reference'), 88, 124, C.muted);
  K.arrow(c, PX, PY, PX, PY - PH - 26, C.chalk, 3); K.arrow(c, PX, PY, PX + PW + 28, PY, C.chalk, 3);
  const pts = line(fn, p), end = pts[pts.length - 1]; c.save(); c.beginPath(); c.moveTo(PX, PY); pts.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(end[0], PY); c.closePath(); c.fillStyle = K.wash(c, [[0, K.rgba(col, .42)], [1, K.rgba(col, .04)]], 0, PY - PH, 0, PY); c.fill(); c.restore();
  K.stroke(c, line(first, 1), '#9fc4b5', 3, [9, 8]); K.stroke(c, pts, C.ink, 10); K.stroke(c, pts, col, 6);
  K.stroke(c, [[end[0], PY - PH - 4], [end[0], PY]], 'rgba(185,213,201,.45)', 2, [4, 7]); K.glow(c, end[0], end[1], 24 + 3 * Math.sin(t * 3), col, .55); c.fillStyle = '#ffffff'; c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(end[0], end[1], 7.5, 0, K.TAU); c.fill(); c.stroke();
  K.text(c, k === 2 ? P('接觸乙', 'Exposure to B') : P('接觸甲', 'Exposure to A'), 36, 510, col); K.text(c, P('接觸後時間 →', 'Time after exposure →'), 568, 510, C.chalk, 22, 'right');
  K.pill(c, k === 0 ? P('初次建立對甲的反應', 'Build the first response to A') : k === 1 ? P('甲的記憶 → 對應甲', 'Memory of A → matching A') : P('甲的記憶 ≠ 對應乙', 'Memory of A ≠ matching B'), 330, 146, col, { align: 'center', lim: [80, 576] });
  // does the remembered pocket fit this surface site?
  if (k) { c.save(); c.translate(470, 78); const lite = k === 2 ? '#ffb3da' : '#9ff5e6', dark = k === 2 ? '#7d2558' : '#0f5b50'; c.fillStyle = k === 2 ? '#cc5b95' : '#1fbfa6'; c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.roundRect(-40, -10, 80, 15, 7); c.fill(); c.stroke(); c.save(); c.translate(0, 5); c.scale(1, -1); K.knob(c, shape, 12.5, lite, dark); c.restore();
    c.translate(0, k === 1 ? 9 + 2 * Math.abs(Math.sin(t * 1.5)) : 28); K.tipPath(c, 0, 13, 30, 30, 19); c.fillStyle = K.wash(c, [[0, '#fff3a0'], [.5, '#fbd136'], [1, '#c48a0e']], -30, 0, 30, 30); c.fill(); c.strokeStyle = '#5e3e04'; c.lineWidth = 2; c.stroke(); c.restore(); mark(c, 536, 92, k === 1); }
  // ── what happens in the body ──
  K.clipBox(c, R, 14, () => {
    K.layer(c, 'memGround', R, q => K.matrix(q, ...R, ['#24544f', '#1b403d', '#142c29'], .28));
    const rot = .12 + Math.sin(t * .8) * .05, ry = RY + Math.sin(t * 1.2) * 4, amount = v * 12, rising = p < peak;
    K.rod(c, RX, ry, RL, t, { rot, antigen: shape, knob: .085, col: k === 2 ? 'B' : 'A' });
    // cells: with memory of A there are already several cells carrying the A-shaped receptor
    const busy = smooth((v - .06) / .3), near = k === 2 ? [860, 318] : k === 1 ? [730, 296] : [700, 300];
    if (k) { const own = [[664, 258], [730, 296], [660, 342]]; own.forEach((q, i) => fade(c, k === 2 ? .8 : 1, () => { if (k === 1) K.glow(c, q[0], q[1], 60, '#fde047', .28 * busy); lymph(c, q[0] + Math.sin(t * .6 + i * 2) * 2.5, q[1] + Math.cos(t * .7 + i) * 2.5, 25, 0, t, i); })); }
    if (k !== 1) { K.glow(c, near[0], near[1], 80, '#fde047', .3 * busy); lymph(c, near[0], near[1] + Math.sin(t * .7) * 2.5, k ? 27 : 38, shape, t, 5); }
    // matching antibodies: their number follows the curve and nothing else
    for (let i = 0; i < 11; i++) { const a = clamp(amount - i); if (!a) continue; const u = rising ? smooth((amount - i) / 1.4) : 1; let x, y, r, z;
      if (i < 4) { const q = K.tagPose(RL, [0, 2, 3, 4][i], Z0, .09), cr = Math.cos(rot), sr = Math.sin(rot); x = RX + q[0] * cr - q[1] * sr; y = ry + q[0] * sr + q[1] * cr; r = q[2] + rot; z = Z0; } else { const q = SLOTS[i - 4]; x = q[0] + Math.sin(t * .7 + i * 2) * 7; y = q[1] + Math.cos(t * .6 + i) * 6; r = Math.sin(t * .5 + i * 1.7) * .35 + (i % 3 - 1) * .3; z = .32; }
      fade(c, a, () => K.antibody(c, mix(near[0], x, u), mix(near[1], y, u), shape, z, r * u)); }
  });
  K.border(c, R);
  K.pill(c, k === 2 ? P('乙', 'B') : P('甲', 'A'), 928, 66, k === 2 ? C.pink : C.germ, { align: 'right' });
  if (k === 0) K.pill(c, P('第一次見到', 'First meeting'), 928, 284, C.chalk, { align: 'right' }); else { K.pill(c, P('甲的記憶', 'Memory of A'), 928, k === 1 ? 278 : 236, C.yellow, { align: 'right', to: k === 1 ? [748, 296] : [742, 282] });  }
  K.foot(c, P('抗體多少只跟著曲線示意；曲線高度不是保護率，免疫記憶也不代表永不感染', 'Antibody number only follows the curve. Curve height is not a protection rate, and memory does not mean no infection'));
  D.status(k === 0 ? P('初次反應：對甲', 'First response: target A') : k === 1 ? P('對應記憶：甲 → 甲', 'Matching memory: A → A') : P('不同目標：甲的記憶不直接對應乙', 'Different target: memory of A does not directly match B'));
};
}(window));
