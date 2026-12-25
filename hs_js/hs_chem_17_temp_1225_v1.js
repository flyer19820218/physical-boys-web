/* hs_chem_17 Animation: N₂O₄(g) ⇌ 2NO₂(g)，ΔH＞0，改變溫度與催化劑 (cvs-temp, 960 × 540)
   示意數量（NO₂／N₂O₄）：室溫 10／10、熱水 16／7、冰水 4／13；粒子排程用 window.X17（hs_chem_17_eq_1225_v1.js）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, rgba, fitText, line, vec, box, beaker, mount} = window.C01;
  const X = window.X17, {seg, withA} = X;
  const STEPS = [8, 10, 10, 9, 10];
  const BR = '#f0602c', GREY = '#c9d4cf', GAS = '#b5421a', WATER = '#5bb8e8';
  const gasA = n => Math.pow(clamp(n * 0.04), 0.9);                      /* n＝NO₂ 示意數量（室溫 10 → 0.40） */
  const cols = m => m < 0.02 ? BR : m > 0.98 ? GREY : '#' + W5.mix(BR, GREY, m).match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');

  /* ── 粒子：座標都在「管子自己的」方框 T 內，再平移到畫面上 ── */
  const T = [0, 0, 130, 300];
  const SP = {NO2: {el: ['N'], off: [[0, 0]], r: 10, m: [0]}, N2O4: {el: ['N', 'N'], off: [[-8, 0], [8, 0]], r: 17, m: [1, 1]}};
  const DIS = {from: ['N2O4'], to: ['NO2', 'NO2'], Tm: 0.45}, JOIN = {from: ['NO2', 'NO2'], to: ['N2O4'], Tm: 0.35};
  const run = plan => { const todo = plan.slice(); return (t, api) => { for (let i = todo.length - 1; i >= 0; i--) if (t >= todo[i][0] && api.react(todo[i][1])) todo.splice(i, 1); }; };
  const tube = (n1, n2, dur, speed, plan, seed) => X.lazy(() => X.bake({dur, SP, seed, wander: 1.3, box: () => [4, 8, T[2] - 4, T[3] - 8], speed,
    units: X.scatter(n1 + n2, 16, 20, T[2] - 16, T[3] - 22, seed).map((q, i) => [i < n1 ? 'NO2' : 'N2O4', q[0], q[1]]), script: run(plan)}));
  const VR = 55, VH = 105, VC = 24;
  const S1 = tube(10, 10, STEPS[0], () => VR, [[1.6, DIS], [1.7, JOIN], [4.6, DIS], [4.7, JOIN]], 3);
  const S2 = tube(10, 10, STEPS[1], t => lerp(VR, VH, seg(t, 1.6, 4)), [[2.8, DIS], [4.4, DIS], [6, DIS], [7.8, DIS], [7.9, JOIN]], 5);
  const S3 = tube(10, 10, STEPS[2], t => lerp(VR, VC, seg(t, 1.6, 4)), [[2.6, JOIN], [4.2, JOIN], [6, JOIN]], 7);
  const S4 = [tube(4, 13, STEPS[3], () => VC, [[4, DIS], [4.1, JOIN]], 9), tube(10, 10, STEPS[3], () => VR, [[2, DIS], [2.1, JOIN], [5, DIS], [5.1, JOIN]], 11), tube(16, 7, STEPS[3], () => VH, [[2, DIS], [2.1, JOIN], [4, DIS], [4.1, JOIN], [6, DIS], [6.1, JOIN]], 13)];

  /* 密封玻璃管；k 縮放 */
  function glass(c, x, z, L, no2, k = 1) {
    c.save(); c.translate(x, z); c.scale(k, k);
    W5.rr(c, 0, 0, T[2], T[3], 40); c.fillStyle = '#14302a'; c.fill(); c.fillStyle = rgba(GAS, gasA(no2)); c.fill();
    L.forEach(p => X.atom(c, p.x, p.y, 9.5, cols(p.m), p.a));
    W5.rr(c, 0, 0, T[2], T[3], 40); c.strokeStyle = rgba(w, 0.88); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(14, 44); c.lineTo(14, T[3] - 60); c.strokeStyle = rgba(w, 0.28); c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    box(c, T[2] / 2 - 9, -16, 18, 18, rgba(w, 0.88), '#cfd8d3', 7, 3);        /* 熔封的管頭 */
    c.restore();
  }
  function bathBack(c, x, z, wd, ht, lv) { beaker(c, x, z, wd, ht, lv, WATER); }
  function bathFront(c, x, z, wd, ht, lv, kind, t) {
    const top = z + ht * (1 - lv), ry = wd * 0.08;
    c.save(); c.beginPath(); c.moveTo(x + 2, top); c.lineTo(x + 2, z + ht - ry); c.ellipse(x + wd / 2, z + ht - ry, wd / 2 - 2, ry, 0, Math.PI, 0, true); c.lineTo(x + wd - 2, top); c.ellipse(x + wd / 2, top, wd / 2 - 2, ry, 0, 0, Math.PI);
    c.fillStyle = rgba(WATER, 0.16); c.fill(); c.beginPath(); c.ellipse(x + wd / 2, top, wd / 2 - 2, ry, 0, 0, Math.PI); c.strokeStyle = rgba(WATER, 0.9); c.lineWidth = 2; c.stroke(); c.restore();
    if (kind === 'ice') [[0.13, 0.12, 0.2], [0.87, 0.1, -0.3], [0.12, -0.02, -0.15], [0.88, 0.32, 0.25]].forEach((q, i) => {
      const s = wd * 0.13; c.save(); c.translate(x + wd * q[0], top + 10 + q[1] * 70 + Math.sin(t * 1.2 + i) * 2); c.rotate(q[2]);
      box(c, -s / 2, -s / 2, s, s, '#eefaff', 'rgba(215,242,255,0.62)', 5, 2); line(c, -s * 0.25, -s * 0.25, s * 0.1, -s * 0.25, 'rgba(255,255,255,0.9)', 3); c.restore();
    });
    if (kind === 'hot') for (let i = 0; i < 4; i++) {
      const sx = x + wd * [0.12, 0.24, 0.78, 0.9][i], q = (t * 0.35 + i * 0.27) % 1;
      withA(c, 0.5 * Math.sin(q * Math.PI), () => { c.save(); c.strokeStyle = w; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 14; j++) { const zz = top - 16 - q * 46 - j * 2.6; c[j ? 'lineTo' : 'moveTo'](sx + Math.sin(j * 0.45 + t * 2) * 5, zz); } c.stroke(); c.restore(); });
    }
  }
  function thermo(c, x, z, f, s, col) {
    box(c, x - 9, z, 18, 170, rgba(w, 0.85), '#14302a', 9, 3); c.save(); c.beginPath(); c.arc(x, z + 180, 18, 0, 6.2832); c.fillStyle = '#e5484d'; c.fill(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 3; c.stroke(); c.restore();
    c.fillStyle = '#e5484d'; const h = 20 + 128 * f; c.fillRect(x - 5, z + 168 - h, 10, h + 4); fitText(c, s, x, z - 22, 24, col, 130);
  }
  const TX = 128, B = {x: 58, z: 186, wd: 270, ht: 250};
  function bars(c, no2) {
    const n24 = 10 - (no2 - 10) / 2, x = 590, L = 300, k = L / 17;
    [[250, 'NO₂', no2, 10, '#ff7a45'], [304, 'N₂O₄', n24, 10, GREY]].forEach(([z, nm, v, v0, col]) => {
      fitText(c, nm, x - 16, z, 25, col, 90, 'right'); box(c, x, z - 15, L, 30, rgba(d, 0.4), '#14302a', 5, 2); box(c, x, z - 15, v * k, 30, col, rgba(col, 0.6), 5, 2); line(c, x + v0 * k, z - 21, x + v0 * k, z + 21, w, 3, true);
    });
    fitText(c, tr('虛線：室溫時', 'dashed: at room temperature'), x, 342, 22, d, 320, 'left');
    [[604, tr('室溫', 'room'), 10], [754, tr('現在', 'now'), no2]].forEach(([sx, t, v]) => { box(c, sx, 372, 126, 40, null, '#14302a', 8); box(c, sx, 372, 126, 40, rgba(w, 0.7), rgba(GAS, gasA(v)), 8, 2.5); fitText(c, t, sx + 63, 434, 22, w, 120); });
    fitText(c, tr('顏色', 'colour'), 574, 392, 24, w, 90, 'right');
  }
  function equation(c, fw, bw, heat = 0) {
    fitText(c, 'N₂O₄', 540, 148, 30, GREY, 100); X.eqArrow(c, 640, 148, 90, fw, bw, y, y); fitText(c, '2NO₂', 742, 148, 30, '#ff7a45', 100); fitText(c, 'ΔH ＞ 0', 860, 148, 27, w, 120);
    fitText(c, tr('向右：吸熱', 'right: absorbs heat'), 640, 108, 23, heat > 0 ? y : d, 300); fitText(c, tr('向左：放熱', 'left: releases heat'), 640, 190, 23, heat < 0 ? y : d, 300);
  }
  function heatArrows(c, dir, a, t) {
    withA(c, a, () => [0, 1, 2].forEach(i => {
      const z = 262 + i * 52, k = (t * 0.7 + i * 0.3) % 1, q = lerp(0, 14, k);
      [-1, 1].forEach(sd => { const e = TX + T[2] / 2 + sd * (T[2] / 2 + 6), f = e + sd * 38; dir > 0 ? vec(c, f - sd * q * 0.6, z, e - sd * q * 0.6 + sd * 6, z, o, 6) : vec(c, e + sd * q * 0.6, z, f + sd * q * 0.6 - sd * 4, z, o, 6); });
    }));
  }

  function step1(c, s) {
    X.frame(c, tr('室溫下的平衡：顏色固定不變', 'Equilibrium at room temperature: steady colour'), tr('正反應吸熱，逆反應放熱', 'Forward absorbs heat; reverse releases heat'));
    glass(c, TX, 98, S1()(s.t), 10); thermo(c, 398, 176, 0.32, tr('室溫', 'room'), w); equation(c, 0.6, 0.6); bars(c, 10);
  }
  function bathStep(c, s, hot) {
    const u = s.u, dz = lerp(-20, 0, seg(u, 0.6, 1.8)), n = hot ? lerp(10, 16, seg(u, 2.6, 7)) : lerp(10, 4, seg(u, 2.4, 7)), m = seg(u, 1.8, 3) * (1 - seg(u, 7.2, 8.6));
    const lv = lerp(0.62, 0.72, seg(u, 0.6, 1.8)), k = seg(u, 0, 0.7);
    withA(c, k, () => bathBack(c, B.x, B.z, B.wd, B.ht, lv));
    glass(c, TX, 98 + 14 + dz, (hot ? S2 : S3)()(u), n);
    withA(c, k, () => bathFront(c, B.x, B.z, B.wd, B.ht, lv, hot ? 'hot' : 'ice', s.t));
    heatArrows(c, hot ? 1 : -1, m, s.t);
    thermo(c, 398, 176, lerp(0.32, hot ? 0.86 : 0.06, seg(u, 1.4, 3.6)), hot ? tr('熱水', 'hot') : tr('冰水', 'ice'), hot ? o : b);
    equation(c, hot ? 0.6 + 0.4 * m : 0.6 - 0.45 * m, hot ? 0.6 - 0.45 * m : 0.6 + 0.4 * m, hot ? m : -m); bars(c, n);
  }
  function step2(c, s) {
    X.frame(c, tr('放進熱水：向吸熱方向移動，顏色變深', 'Hot water: shifts to absorb heat, darker'), tr('NO₂ 變多，分子也動得更快', 'More NO₂, and the molecules move faster')); bathStep(c, s, true);
  }
  function step3(c, s) {
    X.frame(c, tr('放進冰水：向放熱方向移動，顏色變淺', 'Ice water: shifts to release heat, paler'), tr('NO₂ 變少，分子也動得比較慢', 'Less NO₂, and the molecules move more slowly')); bathStep(c, s, false);
  }
  function step4(c, s) {
    X.frame(c, tr('改變溫度，K 才會跟著變', 'Only temperature changes K'), tr('這個反應吸熱：溫度越高，K 越大', 'This reaction absorbs heat: higher T, larger K'));
    [[tr('冰水', 'ice water'), 4, b, 34, 'ice'], [tr('室溫', 'room temp.'), 10, w, 92, ''], [tr('熱水', 'hot water'), 16, o, 214, 'hot']].forEach(([nm, n, col, h, kind], i) => {
      const x = 50 + i * 304, bx = {x, z: 170, wd: 160, ht: 220}, a = seg(s.u, 0.8 + i * 0.9, 2.2 + i * 0.9);
      if (kind) bathBack(c, bx.x, bx.z, bx.wd, bx.ht, 0.72);
      glass(c, x + 34, 124, S4[i]()(s.u), n, 0.71);
      if (kind) bathFront(c, bx.x, bx.z, bx.wd, bx.ht, 0.72, kind, s.t);
      fitText(c, nm, x + 80, 426, 25, col, 180);
      line(c, x + 178, 390, x + 252, 390, d, 2.5); box(c, x + 190, 390 - h * a, 50, Math.max(1, h * a), y, rgba(y, 0.5), 5); fitText(c, 'K', x + 215, 390 - h * a - 22, 28, y, 50);
    });
  }

  /* ── 5 催化劑：同樣從 N₂O₄ 出發，正、逆反應都加快，終點相同 ── */
  const curve = (u, k) => clamp((1 - Math.exp(-k * Math.max(0, u - 0.8))) / (1 - Math.exp(-k * 8.7)));
  const KS = 0.45, KF = 2.2, D5 = [150, 146];
  const S5 = (k, seed, extra) => X.lazy(() => { let n = 0; const ex = run(extra); return X.bake({dur: STEPS[4], SP, seed, wander: 1.3, box: () => [4, 4, 2 * D5[0] - 4, D5[1] - 22], speed: () => 58,
    units: X.scatter(10, 20, 18, 2 * D5[0] - 20, D5[1] - 40, seed).map(q => ['N2O4', q[0], q[1]]), script(t, api) { if (curve(t + 0.5, k) * 5 >= n + 0.5 && api.react(DIS)) n++; ex(t, api); }}); });
  const SN = S5(KS, 4, [[8.4, DIS], [8.5, JOIN]]), SF = S5(KF, 6, [[4.2, DIS], [4.3, JOIN], [5.6, DIS], [5.7, JOIN], [7, DIS], [7.1, JOIN], [8.4, DIS], [8.5, JOIN]]);
  function chamber(c, x, z, L, v, cat) {
    const W = 2 * D5[0], H = D5[1];
    box(c, x, z, W, H, null, '#14302a', 12); box(c, x, z, W, H, null, rgba(GAS, gasA(10 * v)), 12);
    c.save(); c.translate(x, z); L.forEach(p => X.atom(c, p.x, p.y, 9.5, cols(p.m), p.a)); c.restore();
    if (cat) for (let i = 0; i < 15; i++) X.atom(c, x + 17 + i * 19, z + H - 10, 9, y);
    box(c, x, z, W, H, rgba(w, 0.85), null, 12, 3.5);
  }
  function step5(c, s) {
    const u = s.u, a = curve(u, KS), f = curve(u, KF);
    X.frame(c, tr('催化劑：更快到達同一個平衡', 'Catalyst: same equilibrium, reached sooner'), tr('正、逆反應都加快，K 和平衡濃度都不變', 'Both directions speed up; K and the final amounts do not change'));
    fitText(c, tr('沒有催化劑', 'no catalyst'), 200, 94, 24, b, 280); chamber(c, 50, 112, SN()(u), a, false);
    fitText(c, tr('有催化劑（黃色）', 'with catalyst (yellow)'), 200, 278, 24, y, 300); chamber(c, 50, 296, SF()(u), f, true);
    const G = {x: 440, y: 412, w: 430, h: 250, x0: 0.8, x1: 9.7, y0: 0, y1: 1.12};
    X.axes(c, G, tr('時間', 'time'), '[NO₂]'); line(c, G.x, X.PY(G, 1), G.x + G.w, X.PY(G, 1), rgba(w, 0.6), 2, true);
    const t = clamp(u, 0.8, 9.5); X.plot(c, G, v => curve(v, KS), 0.8, t, b, 5); X.plot(c, G, v => curve(v, KF), 0.8, t, y, 5); X.tip(c, G, t, a, b); X.tip(c, G, t, f, y);
    fitText(c, tr('終點高度相同', 'same final level'), 770, X.PY(G, 1) - 24, 24, w, 300);
    withA(c, seg(u, 2, 2.8), () => fitText(c, tr('有催化劑', 'catalyst'), 520, X.PY(G, 1) - 24, 24, y, 130, 'left')); withA(c, seg(u, 4, 5), () => fitText(c, tr('沒有催化劑', 'no catalyst'), 620, 312, 24, b, 220, 'left'));
  }
  mount('temp', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
