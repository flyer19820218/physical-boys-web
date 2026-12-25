/* hs_chem_17 Animation: N₂O₄(g) ⇌ 2NO₂(g) 改變體積 (cvs-press, 960 × 540)
   示意數值 K＝0.40：原平衡 0.40／0.40 M；壓成一半 0.80／0.80 → 0.60／0.90；擴為兩倍 0.20／0.20 → 0.26／0.17。
   粒子：40 個代表 1 M × 原體積。粒子排程用 window.X17（hs_chem_17_eq_1225_v1.js）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, num, rgba, fitText, line, vec, box, dot, mount} = window.C01;
  const X = window.X17, {seg, withA} = X;
  const STEPS = [9, 9, 10, 10, 10];
  const BR = '#f0602c', GREY = '#c9d4cf', GAS = '#b5421a', VIO = '#b58cff';
  const gasA = no2 => Math.pow(no2, 0.9);

  const SP = {NO2: {el: ['N'], off: [[0, 0]], r: 9, m: [0]}, N2O4: {el: ['N', 'N'], off: [[-7, 0], [7, 0]], r: 15, m: [1, 1]}};
  const DIS = {from: ['N2O4'], to: ['NO2', 'NO2'], Tm: 0.45}, JOIN = {from: ['NO2', 'NO2'], to: ['N2O4'], Tm: 0.35};
  /* 針筒：內壁左端 X0、上 Y0、下 Y1；體積 v 以原體積為 1 */
  const X0 = 74, Y0 = 84, Y1 = 254, W1 = 300;
  const boxAt = v => [X0 + 2, Y0 + 3, X0 + W1 * v - 2, Y1 - 3];
  const t2 = STEPS[0], t3 = t2 + STEPS[1];
  const vA = t => lerp(1, 0.5, seg(t, t2 + 1.2, t2 + 2.2)), vB = u => lerp(1, 2, seg(u, 1.2, 2.3));
  const run = plan => { const todo = plan.map(q => q.slice()); return (t, api) => { for (let i = todo.length - 1; i >= 0; i--) if (t >= todo[i][0] && api.react(todo[i][1])) todo.splice(i, 1); }; };
  const init = (n, seed, v = 1) => X.scatter(n * 2, X0 + 14, Y0 + 14, X0 + W1 * v - 14, Y1 - 14, seed).map((q, i) => [i % 2 ? 'NO2' : 'N2O4', q[0], q[1]]);
  const SA = X.lazy(() => X.bake({dur: t3 + STEPS[2], SP, seed: 2, wander: 1.3, box: t => boxAt(vA(t)), speed: () => 62, units: init(16, 3),
    script: run([[1.5, DIS], [1.6, JOIN], [4, DIS], [4.1, JOIN], [6.5, DIS], [6.6, JOIN], [t3 + 1.2, JOIN], [t3 + 3.6, JOIN], [t3 + 6.4, JOIN], [t3 + 6.5, DIS], [t3 + 8, JOIN], [t3 + 8.1, DIS]])}));
  const SB = X.lazy(() => X.bake({dur: STEPS[3], SP, seed: 6, wander: 1.3, box: t => boxAt(vB(t)), speed: () => 62, units: init(16, 5),
    script: run([[4, DIS], [6.2, DIS], [8, DIS], [8.1, JOIN]])}));

  const cols = m => m < 0.02 ? BR : m > 0.98 ? GREY : '#' + W5.mix(BR, GREY, m).match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');
  const drawGas = (c, L) => L.forEach(p => X.atom(c, p.x, p.y, 8.5, cols(p.m), p.a));
  function icon(c, sp, x, z) { if (sp === 'NO2') X.atom(c, x, z, 10, BR); else { X.atom(c, x - 8, z, 10, GREY); X.atom(c, x + 8, z, 10, GREY); } }

  /* 針筒：gas 0～1 顏色濃度、force −1 往外拉／+1 往內推 */
  function syringe(c, v, full, col, a, L, draw, force = 0, rod = 196) {
    const px = X0 + W1 * v, xe = X0 + W1 * full + 18, H = Y1 - Y0;
    box(c, X0, Y0, xe - X0, H, null, rgba(w, 0.05), 6);
    c.fillStyle = '#14302a'; c.fillRect(X0, Y0, px - X0, H); c.fillStyle = rgba(col, a); c.fillRect(X0, Y0, px - X0, H);
    draw(c, L);
    /* 活塞與推桿 */
    c.fillStyle = '#8fa39b'; c.fillRect(px + 20, Y0 + H / 2 - 13, rod, 26); c.fillStyle = '#b9c8c1'; c.fillRect(px + 20, Y0 + H / 2 - 13, rod, 8);
    box(c, px, Y0 + 2, 22, H - 4, '#6d7f78', '#3c4a45', 5); c.fillStyle = '#5a6b64'; c.fillRect(px + 7, Y0 + 5, 3, H - 10); c.fillRect(px + 13, Y0 + 5, 3, H - 10);
    box(c, px + 18 + rod, Y0 + H / 2 - 42, 14, 84, '#6d7f78', '#b9c8c1', 5);
    /* 筒身、封住的針頭 */
    c.save(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 3.5; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(xe, Y0); c.lineTo(X0, Y0); c.lineTo(X0, Y1); c.lineTo(xe, Y1); c.stroke();
    c.beginPath(); c.moveTo(xe, Y0 - 10); c.lineTo(xe, Y0); c.moveTo(xe, Y1); c.lineTo(xe, Y1 + 10); c.lineWidth = 6; c.stroke(); c.restore();
    box(c, X0 - 20, Y0 + H / 2 - 9, 20, 18, rgba(w, 0.85), '#14302a', 2, 3); box(c, X0 - 34, Y0 + H / 2 - 14, 17, 28, '#7a4a3a', '#a5533c', 4);
    c.save(); c.strokeStyle = rgba(w, 0.22); c.lineWidth = 5; c.beginPath(); c.moveTo(X0 + 14, Y0 + 9); c.lineTo(xe - 20, Y0 + 9); c.stroke(); c.restore();
    if (Math.abs(force) > 0.05) withA(c, Math.abs(force), () => {
      const hx = px + 40 + rod, z = Y0 + H / 2;
      force > 0 ? vec(c, hx + 74, z, hx + 6, z, y, 8) : vec(c, px + 110, z - 34, px + 178, z - 34, y, 8);
    });
  }

  /* 下半部：濃度長條、顏色對照、Q 與 K */
  function meters(c, no2, n2o4, q, opt = {}) {
    const x = 176, L = 330, row = (z, sp, nm, v, col) => {
      icon(c, sp, 50, z); fitText(c, nm, 72, z, 24, col, 100, 'left');
      box(c, x, z - 13, L, 26, rgba(d, 0.4), '#14302a', 5, 2); box(c, x, z - 13, L * v, 26, col, rgba(col, 0.6), 5, 2);
      line(c, x + L * 0.4, z - 19, x + L * 0.4, z + 19, w, 3, true); fitText(c, num(v) + ' M', x + L + 14, z, 25, col, 110, 'left');
    };
    row(338, 'NO2', '[NO₂]', no2, '#ff7a45'); row(386, 'N2O4', '[N₂O₄]', n2o4, GREY);
    fitText(c, tr('虛線：原來 0.40 M', 'dashed: original 0.40 M'), x, 426, 22, d, 330, 'left');
    [[690, tr('原來', 'before'), 0.4], [812, tr('現在', 'now'), no2]].forEach(([sx, s, v]) => {
      box(c, sx, 322, 96, 74, null, '#14302a', 8); box(c, sx, 322, 96, 74, rgba(w, 0.7), rgba(GAS, gasA(v)), 8, 2.5); fitText(c, s, sx + 48, 304, 22, w, 110);
    });
    const eq = Math.abs(q - 0.4) < 0.012, col = eq ? g : q > 0.4 ? o : b;
    fitText(c, 'Q ＝ ' + num(q) + (eq ? ' ＝ K' : q > 0.4 ? ' ＞ K' : ' ＜ K'), 800, 428, 27, col, 250);
  }
  function equation(c, fw, bw) {
    fitText(c, tr('N₂O₄（無色）', 'N₂O₄ (colourless)'), 238, 284, 25, GREY, 220); X.eqArrow(c, 392, 284, 76, fw, bw, w, w); fitText(c, tr('2NO₂（紅棕色）', '2NO₂ (red-brown)'), 548, 284, 25, '#ff7a45', 220);
  }

  function step1(c, s) {
    X.frame(c, tr('原平衡：[NO₂] ＝ [N₂O₄] ＝ 0.40 M', 'At equilibrium: [NO₂] = [N₂O₄] = 0.40 M'), tr('K ＝ [NO₂]² ／ [N₂O₄] ＝ 0.40（示意數值）', 'K = [NO₂]² / [N₂O₄] = 0.40 (illustrative)'));
    syringe(c, 1, 2, GAS, gasA(0.4), SA()(s.t), drawGas); equation(c, 0.6, 0.6); meters(c, 0.4, 0.4, 0.4);
  }
  function step2(c, s) {
    const v = vA(s.t), n = 0.4 / v;
    X.frame(c, tr('壓成一半的瞬間：濃度加倍，顏色變深', 'Just compressed to half: concentrations double, colour darkens'), tr('分子數還沒變，只是擠在一起；這時 Q＞K', 'Same molecules, packed closer; now Q > K'));
    syringe(c, v, 2, GAS, gasA(n), SA()(s.t), drawGas, seg(s.u, 0.5, 1.1)); equation(c, 0.6, 0.6); meters(c, n, n, n);
  }
  function step3(c, s) {
    const e = seg(s.u, 1.4, 7.2), a = 0.8 - 0.2 * e, n = 0.8 + 0.1 * e, m = seg(s.u, 0.4, 1.2) * (1 - seg(s.u, 7, 8.4));
    X.frame(c, tr('平衡向左：NO₂ 兩兩結合成 N₂O₄', 'Shifts left: NO₂ pairs up into N₂O₄'), tr('顏色淡回一些，但仍比壓縮前深', 'The colour fades a little, but stays darker than before'));
    syringe(c, 0.5, 2, GAS, gasA(a), SA()(s.t), drawGas, 1); equation(c, 0.6 - 0.45 * m, 0.6 + 0.4 * m); meters(c, a, n, a * a / n);
  }
  function step4(c, s) {
    const v = vB(s.u), e = seg(s.u, 4, 8.2), x = 0.0606 * e, a = (0.4 + 2 * x) / v, n = (0.4 - x) / v, m = seg(s.u, 3.2, 4.2) * (1 - seg(s.u, 8, 9.2));
    X.frame(c, tr('擴大成兩倍：先變淺，再向右移動', 'Doubled volume: paler at first, then shifts right'), s.u < 3.6 ? tr('濃度都減半，Q＜K', 'Both concentrations halve, so Q < K') : tr('N₂O₄ 分解出 NO₂，顏色深回一些，但仍比原來淺', 'N₂O₄ splits into NO₂: a bit darker, still paler than before'));
    syringe(c, v, 2, GAS, gasA(a), SB()(s.u), drawGas, -seg(s.u, 0.5, 1.1) * (1 - seg(s.u, 2.4, 2.9))); equation(c, 0.6 + 0.4 * m, 0.6 - 0.45 * m); meters(c, a, n, a * a / n);
  }

  /* ── 5 不移動的兩個例子 ── */
  const SPH = {H2: {el: ['H', 'H'], off: [[-6, 0], [6, 0]], r: 14}, I2: {el: ['I', 'I'], off: [[-9, 0], [9, 0]], r: 19}, HI: {el: ['H', 'I'], off: [[-10, 0], [4, 0]], r: 16}};
  const LB = [44, 126, 414, 292], vH = u => lerp(1, 0.5, seg(u, 2, 3.2)), lbox = u => [LB[0] + 3, LB[1] + 3, LB[0] + (LB[2] - LB[0]) * vH(u) * 0.86 - 3, LB[3] - 3];
  const SH = X.lazy(() => X.bake({dur: STEPS[4], SP: SPH, seed: 4, wander: 1.2, box: lbox, speed: () => 52,
    units: X.scatter(18, LB[0] + 18, LB[1] + 18, LB[0] + 300, LB[3] - 18, 7).map((q, i) => [i < 2 ? 'H2' : i < 4 ? 'I2' : 'HI', q[0], q[1]]),
    script: run([[5, {from: ['H2', 'I2'], to: ['HI', 'HI'], turn: true}], [5.2, {from: ['HI', 'HI'], to: ['H2', 'I2'], turn: true}]])}));
  const RB = [546, 126, 800, 292], SPR = Object.assign({He: {el: ['He'], off: [[0, 0]], r: 9}}, SP);
  const HE = [2, 2.4, 2.8, 3.2, 3.6, 4, 4.4, 4.8, 5.2, 5.6, 6, 6.4];
  const SR = X.lazy(() => { let k = 0; return X.bake({dur: STEPS[4], SP: SPR, seed: 8, wander: 1.2, box: () => [RB[0] + 3, RB[1] + 3, RB[2] - 3, RB[3] - 3], speed: () => 56,
    units: X.scatter(16, RB[0] + 16, RB[1] + 16, RB[2] - 16, RB[3] - 16, 9).map((q, i) => [i % 2 ? 'NO2' : 'N2O4', q[0], q[1]]),
    script(t, api) { if (k < HE.length && t >= HE[k]) { api.add('He', 672, RB[1] + 12, {a: 0, vx: (W5.hash(k) - 0.5) * 1.6, vy: 1.6}); k++; } }}); });
  function gauge(c, x, z, r, f, col) {
    c.save(); c.beginPath(); c.arc(x, z, r, 0, 6.2832); c.fillStyle = '#14302a'; c.fill(); c.strokeStyle = w; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(x, z, r - 9, 2.36, 2.36 + 4.71 * f); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    const a = 2.36 + 4.71 * f; c.restore(); line(c, x, z, x + Math.cos(a) * (r - 14), z + Math.sin(a) * (r - 14), col, 4); dot(c, x, z, w, 5);
  }
  function step5(c, s) {
    const u = s.u, v = vH(u), H = LB[3] - LB[1], px = lbox(u)[2] + 3;
    X.frame(c, tr('這兩種情況，平衡都不移動', 'Two cases with no shift'), tr('看的是各成分的濃度，和兩邊氣體的莫耳數', 'Check each concentration and the gas moles on each side'));
    line(c, 480, 84, 480, 446, rgba(d, 0.35), 2);
    fitText(c, 'H₂ ＋ I₂ ⇌ 2HI', 240, 98, 26, w, 300);
    c.fillStyle = '#14302a'; c.fillRect(LB[0], LB[1], px - LB[0], H); c.fillStyle = rgba(VIO, 0.14 / v); c.fillRect(LB[0], LB[1], px - LB[0], H);
    SH()(u).slice().sort((p, q) => (p.el === 'I' ? 0 : 1) - (q.el === 'I' ? 0 : 1)).forEach(p => X.atom(c, p.x, p.y, p.el === 'I' ? 10.5 : 7, p.el === 'I' ? VIO : b, p.a));
    c.fillStyle = '#b9c8c1'; c.fillRect(px + 16, LB[1] + H / 2 - 9, 62, 18); box(c, px, LB[1] + 2, 18, H - 4, '#6d7f78', '#3c4a45', 4); box(c, px + 76, LB[1] + H / 2 - 28, 11, 56, '#6d7f78', '#b9c8c1', 4);
    c.save(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 3.5; c.beginPath(); c.moveTo(LB[2] - 36, LB[1]); c.lineTo(LB[0], LB[1]); c.lineTo(LB[0], LB[3]); c.lineTo(LB[2] - 36, LB[3]); c.stroke(); c.restore();
    withA(c, seg(u, 1.2, 1.8), () => vec(c, px + 152, LB[1] + H / 2, px + 94, LB[1] + H / 2, y, 7));
    fitText(c, tr('壓縮：兩邊都是 2 mol 氣體', 'Compress: 2 mol of gas on each side'), 240, 326, 24, w, 420);
    [['H₂', 2, b], ['I₂', 2, VIO], ['HI', 14, g]].forEach(([n, k, col], i) => { box(c, 66 + i * 120, 352, 108, 40, rgba(col, 0.7), rgba(col, 0.16), 8, 2); fitText(c, n + ' × ' + k, 120 + i * 120, 372, 24, col, 100); });
    withA(c, seg(u, 3.4, 4.2), () => fitText(c, tr('分子數沒變，平衡不移動', 'Same numbers: no shift'), 240, 424, 25, y, 420));

    fitText(c, tr('定溫定容，加入氦氣', 'Add helium at constant T and V'), 710, 98, 26, w, 420);
    c.fillStyle = '#14302a'; c.fillRect(RB[0], RB[1], RB[2] - RB[0], RB[3] - RB[1]); c.fillStyle = rgba(GAS, gasA(0.4)); c.fillRect(RB[0], RB[1], RB[2] - RB[0], RB[3] - RB[1]);
    SR()(u).forEach(p => p.el === 'He' ? X.atom(c, p.x, p.y, 7, y, p.a) : X.atom(c, p.x, p.y, 8.5, cols(p.m), p.a));
    c.save(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 4; c.strokeRect(RB[0], RB[1], RB[2] - RB[0], RB[3] - RB[1]); c.restore();
    box(c, 662, RB[1] - 14, 20, 18, w, u > 1.8 && u < 6.7 ? y : '#3c4a45', 3, 2.5);
    const he = seg(u, 2.2, 6.8); gauge(c, 870, 190, 42, lerp(0.35, 0.72, he), y); fitText(c, tr('總壓', 'total P'), 870, 254, 23, y, 100);
    X.atom(c, 556, 326, 8, y); fitText(c, tr('氦氣不參加反應，總壓上升', 'He does not react; total P rises'), 574, 326, 24, w, 350, 'left');
    box(c, 560, 352, 300, 40, '#ff7a45', rgba(GAS, gasA(0.4)), 8, 2); fitText(c, tr('[NO₂] 0.40 M 不變', '[NO₂] stays 0.40 M'), 710, 372, 24, w, 280);
    withA(c, seg(u, 6.4, 7.2), () => fitText(c, tr('濃度和顏色都沒變，平衡不移動', 'Same concentrations and colour: no shift'), 710, 424, 25, y, 430));
  }
  mount('press', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
