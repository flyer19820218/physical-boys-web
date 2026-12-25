/* hs_chem_17 Animation: CaCO₃(s) ⇌ CaO(s) + CO₂(g) 非勻相平衡 (cvs-hetero, 960 × 540)
   示意：800 °C 平衡壓力約 0.2 atm（8 個 CO₂）、900 °C 約 1 atm（同體積、溫度較高，畫 36 個）。
   固體畫成小方塊，一格＝一個化學式單位：放出一個 CO₂ 就由 CaCO₃ 變成 CaO，吸回一個就變回來。
   粒子排程用 window.X17（hs_chem_17_eq_1225_v1.js）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, num, rgba, fitText, line, vec, box, dot, mount} = window.C01;
  const X = window.X17, {seg, withA} = X;
  const STEPS = [9, 9, 10, 11, 10];
  const CC = '#dbe7f0', CO = '#e2a24e';                                     /* CaCO₃、CaO 的方塊顏色 */

  /* ── 容器與固體 ── */
  const X0 = 82, X1 = 378, FL = 382, HG = 212, CS = 14;                     /* 底 FL、原來氣體高度 HG */
  const topAt = v => FL - HG * v;
  const CELLS = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) CELLS.push({x: 141 + i * CS, y: FL - CS * (2.5 - r), k: 0, s: (r === 0 && i % 2 === 1) || (r === 1 && i === 6) ? 1 : 0});
  for (let q = 0; q < 2; q++) for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) CELLS.push({x: (q ? 343 : 89) + i * CS, y: FL - CS * (2.5 - r), k: q + 1, s: q});
  const SP = {CO2: {el: ['O', 'C', 'O'], off: [[-13, 0], [0, 0], [13, 0]], r: 20}};

  /* o：dur、box、speed、n0（起始 CO₂ 數）、target(t)＝容器裡該有幾個、swap＝互換時刻、fresh＝全是 CaCO₃、chunk(t)＝新固體是否已就位 */
  const make = q => X.lazy(() => {
    const st = CELLS.map(e => q.fresh ? (e.k === 2 ? 1 : 0) : e.s), log = CELLS.map(() => []), swaps = (q.swap || []).slice(), hold = CELLS.map(() => -9);
    let n = q.n0, last = -9, r = q.seed;
    const pick = (want, t) => {
      const L = CELLS.map((e, i) => i).filter(i => st[i] === want && t - hold[i] > 2 && (CELLS[i].k === 0 || q.chunk(t)));
      return L.sort((i, j) => (CELLS[i].y - CELLS[j].y) * 1.5 + (W5.hash(i * 3 + r) - W5.hash(j * 3 + r)) * 30)[0];
    };
    const out = (t, api, T = 0) => { const i = pick(0, t); r++; if (i == null) return; st[i] = 1; hold[i] = t; log[i].push([t, 1]); api.add('CO2', CELLS[i].x, Math.min(CELLS[i].y - 12, FL - 62), {a: 0, vx: (W5.hash(r) - 0.5) * 1.2, vy: -1.5, ang: 0.3 * (W5.hash(r + 5) - 0.5)}); };
    const back = (t, api) => {
      const i = pick(1, t); r++; if (i == null) return;
      const e = CELLS[i], u = api.free('CO2').filter(v => v.age > 0.7).sort((p, v) => Math.hypot(p.x - e.x, p.y - e.y) - Math.hypot(v.x - e.x, v.y - e.y))[0]; if (!u) return;
      const T = clamp(Math.hypot(u.x - e.x, u.y - e.y) / 110, 0.5, 1.2); hold[i] = t; st[i] = 0; log[i].push([t + T, 0]); api.send(u, e.x, e.y - 8, T, {remove: true, Tm: 0.3});
    };
    const at = X.bake({dur: q.dur, SP, seed: q.seed, wander: 1.2, spin: 2.6, box: t => [X0 + 4, topAt(q.v ? q.v(t) : 1) + 3, X1 - 4, FL - 3 * CS - 3], speed: q.speed || (() => 74),
      units: X.scatter(q.n0, X0 + 24, topAt(1) + 24, X1 - 24, FL - 66, q.seed).map(p => ['CO2', p[0], p[1]]),
      script(t, api) {
        for (let i = swaps.length - 1; i >= 0; i--) if (t >= swaps[i]) { out(t, api); back(t, api); swaps.splice(i, 1); }
        const m = Math.round(q.target(t)); if (m !== n && t - last > 0.08) { last = t; if (m > n) { out(t, api); n++; } else { back(t, api); n--; } }
      }});
    return {at, log, fresh: q.fresh};
  });
  const cellMix = (S, i, t) => { let v = S.fresh ? (CELLS[i].k === 2 ? 1 : 0) : CELLS[i].s; S.log[i].forEach(([T, s]) => { v = lerp(v, s, clamp((t - T) / 0.4)); }); return v; };

  /* ── 壓力（atm）：每一步自己的時間函數，粒子數與圖共用 ── */
  const p1 = u => 0.2 * (1 - Math.exp(-0.5 * Math.max(0, u - 0.8))) / (1 - Math.exp(-0.5 * 11.2));
  const v4 = u => 1 - 0.5 * seg(u, 1, 1.8) + 0.5 * seg(u, 5.8, 6.6), n4 = u => 8 - 4 * seg(u, 2.1, 4.8) + 4 * seg(u, 6.9, 9.6);
  const p4 = u => 0.2 * n4(u) / 8 / v4(u), p5 = u => lerp(0.2, 1, seg(u, 1.4, 8.4));
  const p12 = t => t < 9 ? p1(t) : lerp(p1(9), 0.2, seg(t, 9, 10.5));
  const SA = make({dur: 18, n0: 0, fresh: true, seed: 3, target: t => 40 * p12(t + 0.2), swap: [6.5, 8.2, 10, 11.4, 12.8, 14.2, 15.6, 16.8], chunk: () => false});
  const SC = make({dur: 10, n0: 8, seed: 5, target: () => 8, swap: [0.8, 2.6, 4.6, 5.6, 6.6, 7.6, 8.6], chunk: t => t > 4.4});
  const SD = make({dur: 11, n0: 8, seed: 7, v: v4, target: t => n4(t + (t < 5 ? 0.5 : 0.1)), swap: [5, 10], chunk: () => true});
  const SE = make({dur: 10, n0: 8, seed: 9, target: t => 8 + 28 * seg(t + 0.2, 1.4, 8.4), speed: t => lerp(74, 84, seg(t, 0.8, 3)), swap: [8.8, 9.2], chunk: () => true});

  /* ── 畫面零件 ── */
  function vessel(c, S, t, v, chunk, hot, force) {
    const pt = topAt(v);
    /* 電熱板 */
    W5.glow(c, 230, 398, 150, hot > 0.5 ? '#ffb040' : '#ff5a2a', 0.22 + 0.14 * hot);
    box(c, 70, 390, 320, 26, '#6d5a50', '#3a2c28', 6); for (let i = 0; i < 9; i++) { const a = 0.8 + 0.2 * Math.sin(t * 4 + i); box(c, 84 + i * 33, 398, 26, 10, null, W5.mix('#ff5426', '#ffd060', hot * 0.8 * a), 5); }
    c.fillStyle = '#14302a'; c.fillRect(X0, 92, X1 - X0, FL - 92); c.fillStyle = 'rgba(163,184,176,0.10)'; c.fillRect(X0, pt, X1 - X0, FL - pt);
    CELLS.forEach((e, i) => {
      const k = e.k ? chunk : 1; if (k <= 0.01) return;
      const dx = e.k === 1 ? -(1 - k) * 62 : e.k === 2 ? (1 - k) * 62 : 0, m = cellMix(S, i, t);
      c.save(); c.beginPath(); c.rect(X0, 90, X1 - X0, 300); c.clip();
      c.fillStyle = W5.mix(CC, CO, m); c.fillRect(e.x - CS / 2 + dx, e.y - CS / 2, CS - 1, CS - 1); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(e.x - CS / 2 + dx, e.y - CS / 2, CS - 1, 3); c.restore();
    });
    S.at(t).slice().sort((p, q) => (p.el === 'C' ? 1 : 0) - (q.el === 'C' ? 1 : 0)).forEach(p => X.atom(c, p.x, p.y, p.el === 'C' ? 9 : 8, p.el === 'C' ? '#8d9a95' : '#ff6b5e', p.a));
    /* 活塞 */
    c.fillStyle = '#8fa39b'; c.fillRect(218, 78, 24, pt - 96); c.fillStyle = '#b9c8c1'; c.fillRect(218, 78, 8, pt - 96);
    box(c, X0 + 2, pt - 22, X1 - X0 - 4, 22, '#6d7f78', '#3c4a45', 4); line(c, X0 + 6, pt - 14, X1 - 6, pt - 14, '#5a6b64', 3); line(c, X0 + 6, pt - 7, X1 - 6, pt - 7, '#5a6b64', 3);
    c.save(); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 4; c.beginPath(); c.moveTo(X0, 88); c.lineTo(X0, FL + 2); c.lineTo(X1, FL + 2); c.lineTo(X1, 88); c.stroke(); c.restore();
    if (Math.abs(force) > 0.05) withA(c, Math.abs(force), () => [140, 320].forEach(x => force > 0 ? vec(c, x, pt - 74, x, pt - 28, y, 7) : vec(c, x, pt - 28, x, pt - 74, y, 7)));
  }
  function gauge(c, p) {
    const x = 520, z = 268, r = 66, ang = v => 2.36 + 4.71 * clamp(v / 1.2), a = ang(p);
    c.save(); c.beginPath(); c.arc(x, z, r, 0, 6.2832); c.fillStyle = '#14302a'; c.fill(); c.strokeStyle = w; c.lineWidth = 4; c.stroke();
    for (let i = 0; i <= 12; i++) { const q = ang(i / 10), L = i % 2 ? 7 : 12; line(c, x + Math.cos(q) * (r - 6), z + Math.sin(q) * (r - 6), x + Math.cos(q) * (r - 6 - L), z + Math.sin(q) * (r - 6 - L), i === 2 || i === 10 ? y : d, 3); }
    c.restore(); line(c, x, z, x + Math.cos(a) * (r - 20), z + Math.sin(a) * (r - 20), o, 5); dot(c, x, z, w, 6);
    fitText(c, num(p) + ' atm', x, z + 92, 28, o, 150); fitText(c, tr('CO₂ 壓力', 'CO₂ pressure'), x, z + 126, 23, w, 170);
  }
  function side(c, fw, bw) {
    fitText(c, 'CaCO₃(s)', 504, 104, 27, CC, 140); X.eqArrow(c, 616, 104, 74, fw, bw, y, o); fitText(c, 'CaO(s)', 716, 104, 27, CO, 110); fitText(c, '＋', 782, 104, 26, w, 40); fitText(c, 'CO₂(g)', 850, 104, 27, '#ff8a7e', 110);
    [[466, CC, 'CaCO₃'], [610, CO, 'CaO']].forEach(([x, col, s]) => { c.fillStyle = col; c.fillRect(x, 146, 18, 18); fitText(c, s, x + 28, 156, 23, col, 90, 'left'); });
    [[-11, '#ff6b5e', 8], [11, '#ff6b5e', 8], [0, '#8d9a95', 9]].forEach(q => X.atom(c, 744 + q[0], 156, q[2], q[1])); fitText(c, 'CO₂', 772, 156, 23, '#ff8a7e', 70, 'left');
  }
  function graph(c, fn, u, dur, ymax, marks) {
    const G = {x: 668, y: 414, w: 236, h: 176, x0: 0, x1: dur, y0: 0, y1: ymax};
    X.axes(c, G, tr('時間', 'time'), tr('壓力 (atm)', 'P (atm)'));
    marks.forEach(m => { line(c, G.x, X.PY(G, m), G.x + G.w, X.PY(G, m), rgba(y, 0.55), 2, true); fitText(c, m === 1 ? '1.0' : num(m, 1), G.x - 8, X.PY(G, m), 22, y, 44, 'right'); });
    X.plot(c, G, fn, 0, u, o, 4); X.tip(c, G, u, fn(u), o); return G;
  }
  const temp = (c, s, col) => fitText(c, s, 230, 438, 26, col, 280);

  function step1(c, s) {
    X.frame(c, tr('加熱 CaCO₃，放出 CO₂，壓力上升', 'Heating CaCO₃ releases CO₂ and the pressure rises'), tr('容器是密閉的，CO₂ 跑不掉', 'The vessel is closed, so CO₂ cannot escape'));
    vessel(c, SA(), s.t, 1, 0, 0, 0); temp(c, '800 °C', o); side(c, 1, 0.15 + 0.45 * seg(s.u, 4, 9)); gauge(c, p12(s.t)); graph(c, p12, s.u, 9, 0.5, [0.2]);
  }
  function step2(c, s) {
    X.frame(c, tr('壓力停在約 0.2 atm：達到平衡', 'Pressure stops near 0.2 atm: equilibrium'), tr('CO₂ 還在離開固體，也同樣快地回到固體', 'CO₂ still leaves the solid, and returns just as fast'));
    vessel(c, SA(), s.t, 1, 0, 0, 0); temp(c, '800 °C', o); side(c, 0.6, 0.6); gauge(c, p12(s.t)); graph(c, p12, s.t, 18, 0.5, [0.2]);
  }
  function step3(c, s) {
    const u = s.u, k = seg(u, 1.6, 3.6);
    X.frame(c, tr('再加 CaCO₃ 和 CaO：壓力不變', 'Add more CaCO₃ and CaO: pressure unchanged'), tr('固體的量不影響平衡，所以不寫進 K', 'The amount of solid does not matter, so it is left out of K'));
    vessel(c, SC(), u, 1, k, 0, 0); temp(c, '800 °C', o); side(c, 0.6, 0.6); gauge(c, 0.2); graph(c, () => 0.2, u, 10, 0.5, [0.2]);
    withA(c, seg(u, 0.8, 1.4) * (1 - seg(u, 4.6, 5.4)), () => { vec(c, 26, 362, 74, 362, CC, 7); vec(c, 434, 362, 386, 362, CO, 7); });
  }
  function step4(c, s) {
    const u = s.u, sq = u < 5.4;
    X.frame(c, tr('定溫改變體積：壓力最後都回到 0.2 atm', 'Change volume at constant T: back to 0.2 atm'),
      u < 1.9 ? tr('壓縮：壓力瞬間升高', 'Compress: the pressure jumps up') : sq ? tr('CaO 吸回一些 CO₂，壓力降回來', 'CaO takes back some CO₂; the pressure falls back') : u < 6.7 ? tr('擴大：壓力瞬間下降', 'Expand: the pressure drops at once') : tr('更多 CaCO₃ 分解，壓力升回來', 'More CaCO₃ breaks down; the pressure climbs back'));
    const L = seg(u, 1.9, 2.6) * (1 - seg(u, 4.6, 5.3)), R = seg(u, 6.7, 7.3) * (1 - seg(u, 9.4, 10.2));
    vessel(c, SD(), u, v4(u), 1, 0, seg(u, 0.4, 0.9) * (1 - seg(u, 2, 2.4)) - seg(u, 5.3, 5.8) * (1 - seg(u, 6.8, 7.2))); temp(c, '800 °C', o); side(c, 0.6 + 0.4 * R - 0.45 * L, 0.6 + 0.4 * L - 0.45 * R); gauge(c, p4(u)); graph(c, p4, u, 11, 0.5, [0.2]);
  }
  function step5(c, s) {
    const u = s.u, h = seg(u, 0.6, 2.4);
    X.frame(c, tr('升溫到 900 °C：平衡壓力升到約 1 atm', 'Heat to 900 °C: equilibrium pressure near 1 atm'), tr('分解是吸熱反應，溫度升高，K 變大', 'Decomposition absorbs heat, so K grows with temperature'));
    vessel(c, SE(), u, 1, 1, h, 0); temp(c, num(800 + 100 * h, 0) + ' °C', W5.mix('#ff8040', '#ffe066', h)); const m = seg(u, 1, 2) * (1 - seg(u, 8, 9.4)); side(c, 0.6 + 0.4 * m, 0.6 - 0.35 * m); gauge(c, p5(u)); graph(c, p5, u, 10, 1.2, [0.2, 1]);
  }
  mount('hetero', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
