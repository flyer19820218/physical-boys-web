/* hs_chem_17 Animation: CuSO₄(aq) 滴入 Ba(OH)₂ 的導電度 (cvs-cond, 960 × 540)
   示意數量：Cu²⁺ 8、SO₄²⁻ 8；每滴帶入 Ba²⁺ 2、OH⁻ 4，第 4 滴恰好完全反應，之後 3 滴過量。
   導電度：反應完之前隨剩餘離子直線下降；過量段斜率約 2 倍（Ba²⁺＋2OH⁻ 比 Cu²⁺＋SO₄²⁻ 導電好），忽略稀釋與水的解離。
   粒子排程用 window.X17（hs_chem_17_eq_1225_v1.js）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, beaker, mount} = window.C01;
  const X = window.X17, {seg, withA} = X, CD = window.ChemDropper;
  const STEPS = [9, 10, 8, 9, 10];
  const BLUE = '#2f8fff', CU = '#4aa3ff', BA = '#b58cff', SU = '#ffe066', DROPC = '#d9c8ff';

  /* ── 滴加時程（全程秒數） ── */
  const t2 = STEPS[0], t3 = t2 + STEPS[1], t4 = t3 + STEPS[2], DD = 1.25, HIT = CD.SPLASH * DD;
  const DROPS = [t2 + 0.8, t2 + 3.5, t2 + 6.2, t3 + 0.8, t4 + 0.6, t4 + 2.4, t4 + 4.2];
  /* 加入量 x（1＝恰好完全反應）；沉澱要一點時間生成，所以比液滴落下晚、慢 */
  const added = t => DROPS.reduce((n, q) => n + 0.25 * seg(t, q + HIT + 0.2, q + HIT + (q < t4 ? 2.1 : 0.9)), 0);
  const cond = x => x < 1 ? 0.02 + 0.98 * (1 - x) : 0.02 + 1.95 * (x - 1);
  const DX = 152, B = {x: 50, z: 200, wd: 300, ht: 232}, TIP = 176, EL = 190, ER = 312;
  const level = t => 0.76 + 0.008 * DROPS.reduce((n, q) => n + seg(t, q + HIT, q + HIT + 0.3), 0), surf = t => B.z + B.ht * (1 - level(t));

  /* ── 粒子 ── */
  const SP = {
    Cu: {el: ['Cu'], off: [[0, 0]], r: 14}, Ba: {el: ['Ba'], off: [[0, 0]], r: 15},
    SO4: {el: ['S', 'O', 'O', 'O', 'O'], off: [[0, 0], [9, 8], [-9, 8], [9, -8], [-9, -8]], r: 18},
    OH: {el: ['Oh', 'H'], off: [[-4, 0], [7, 0]], r: 13},
    CuOH2: {el: ['Cu', 'Oh', 'H', 'Oh', 'H'], off: [[0, 0], [-12, 3], [-18, -4], [12, 3], [18, -4]], r: 18, m: [1, 1, 1, 1, 1]},
    BaSO4: {el: ['Ba', 'S', 'O', 'O', 'O', 'O'], off: [[-9, 0], [9, 0], [17, 7], [2, 8], [17, -7], [2, -8]], r: 18, m: [1, 1, 1, 1, 1, 1]}
  };
  const COL = {Cu: CU, Ba: BA, S: SU, O: '#f0f3f1', Oh: pink, H: '#bfefff'}, RAD = {Cu: 12, Ba: 13, S: 8.5, O: 6.5, Oh: 8.5, H: 5.5}, SOLID = {Cu: '#5fb4ff', Oh: '#7cc4ff', H: '#a9dcff'};
  const hex = v => '#' + v.match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');
  const ZO = {S: 2, Cu: 2, Ba: 2, O: 1, Oh: 1, H: 0};
  function draw(c, L) {
    L.slice().sort((p, q) => ZO[p.el] - ZO[q.el]).forEach(p => {
      const s = p.sp === 'CuOH2' || p.sp === 'BaSO4' || p.m > 0 ? (SOLID[p.el] && p.el !== 'Ba' && p.el !== 'S' ? SOLID[p.el] : '#f6f3ea') : null;
      X.atom(c, p.x, p.y, RAD[p.el], p.m > 0.01 && s ? hex(W5.mix(COL[p.el], s, p.m)) : COL[p.el], p.a);
    });
  }
  const S = X.lazy(() => {
    let k = 0, slot = 0;
    const pts = X.scatter(16, 84, 278, 326, 392, 5), order = pts.map((q, i) => i).sort((i, j) => pts[i][0] - pts[j][0]);
    const cu = new Set(order.filter((v, i) => i % 2 === 0));                 /* 一開始均勻混合 */
    return X.bake({dur: t4 + STEPS[3], SP, seed: 11, wander: 2.2, box: () => [B.x + 7, 262, B.x + B.wd - 7, 410], speed: () => 40,
      units: pts.map((q, i) => [cu.has(i) ? 'Cu' : 'SO4', q[0], q[1]]),
      force: u => [(u.sp === 'Cu' || u.sp === 'Ba' ? 1 : -1) * 0.34, 0],
      script(t, api) {
        if (k < DROPS.length && t >= DROPS[k] + HIT) {
          [['Ba', -20, 0], ['Ba', 26, 4], ['OH', -36, 18], ['OH', 2, 22], ['OH', 44, 20], ['OH', 8, 0]].forEach((q, i) => api.add(q[0], DX + q[1], 268 + q[2], {a: 0, vx: q[1] / 26, vy: 1.4, ang: i}));
          k++;
        }
        if (api.free('Ba').some(u => u.age > 0.5) && api.free('SO4').length) api.react({from: ['Ba', 'SO4'], to: ['BaSO4'], Tm: 0.35});
        if (api.free('OH').filter(u => u.age > 0.5).length > 1 && api.free('Cu').length) api.react({from: ['Cu', 'OH', 'OH'], to: ['CuOH2'], Tm: 0.35});
        ['CuOH2', 'BaSO4'].forEach(sp => api.free(sp).filter(u => u.age > 0.15).forEach(u => {      /* 沉到杯底，一格一格堆 */
          const i = slot++, x = 86 + (i * 5 % 8) * 32 + (i > 7 ? 14 : 0), z = i > 7 ? 392 : 408;
          api.send(u, x, z, clamp((z - u.y) / 60, 0.8, 2.4), {fix: true});
        }));
      }});
  });

  /* ── 裝置 ── */
  const PATH = [[EL, 246], [EL, 122], [430, 122], [430, 176], [ER, 176], [ER, 246]];
  const SEGL = PATH.slice(1).map((q, i) => Math.hypot(q[0] - PATH[i][0], q[1] - PATH[i][1])), LEN = SEGL.reduce((a, v) => a + v, 0);
  const along = v => { let i = 0; while (i < SEGL.length - 1 && v > SEGL[i]) v -= SEGL[i++]; const f = v / SEGL[i]; return [lerp(PATH[i][0], PATH[i + 1][0], f), lerp(PATH[i][1], PATH[i + 1][1], f)]; };
  function bulb(c, x, z, r, k) {
    const br = clamp(k); if (br > 0.015) { W5.glow(c, x, z, r * (1.3 + 0.95 * br), '#ffe066', 0.3 + 0.7 * br); }
    c.save(); c.beginPath(); c.arc(x, z, r, 0, 6.2832); c.fillStyle = W5.mix('#26352f', '#fff2a8', br); c.fill(); c.strokeStyle = rgba(w, 0.9); c.lineWidth = Math.max(2, r * 0.12); c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.45, z + r * 0.75); c.lineTo(x - r * 0.3, z); c.lineTo(x - r * 0.1, z + r * 0.3); c.lineTo(x + r * 0.1, z - r * 0.1); c.lineTo(x + r * 0.3, z + r * 0.3); c.lineTo(x + r * 0.45, z + r * 0.75); c.strokeStyle = W5.mix('#7d8a85', '#ff9a20', br); c.lineWidth = Math.max(1.5, r * 0.11); c.stroke(); c.restore();
  }
  /* 電子走過的路程＝亮度對時間積分（預先算好），亮度改變時電子才不會跳動 */
  const RUN = X.lazy(() => { const L = [0]; for (let t = 0; t < 40; t += 0.05) L.push(L[L.length - 1] + 0.05 * 75 * Math.min(1.2, cond(added(t)))); return t => { const p = clamp(t / 0.05, 0, L.length - 2), i = Math.floor(p); return lerp(L[i], L[i + 1], p - i); }; });
  function setup(c, t, dropper) {
    const x = added(t), k = cond(x), sf = surf(t);
    PATH.slice(1).forEach((q, i) => line(c, PATH[i][0], PATH[i][1], q[0], q[1], '#c98a4a', 5));
    for (let i = 0; i < 16; i++) { const v = (RUN()(t) + i * LEN / 16) % LEN, q = along(v); if (q[1] > 128 && q[1] < 168 && q[0] > 420) continue; withA(c, clamp(0.15 + k * 1.2), () => X.atom(c, q[0], q[1], 5.5, b)); }
    bulb(c, 312, 120, 22, k);
    /* 電池：上端正極 */
    box(c, 414, 136, 32, 32, rgba(w, 0.85), '#3c4a45', 4, 2.5); c.fillStyle = '#e0913f'; c.fillRect(416, 138, 28, 11); box(c, 423, 129, 14, 7, null, '#cfd8d3', 2);
    beaker(c, B.x, B.z, B.wd, B.ht, level(t), '#6fb7c9');
    const bot = B.z + B.ht - 15, blue = 0.62 * clamp(1 - x);
    [[EL, 0], [ER, 1]].forEach(([ex]) => box(c, ex - 8, 222, 16, 158, '#9fb0a8', '#5d6b66', 3, 2));
    c.save(); c.beginPath(); c.moveTo(B.x + 2, sf); c.lineTo(B.x + 2, bot); c.ellipse(B.x + B.wd / 2, bot, B.wd / 2 - 2, 25, 0, Math.PI, 0, true); c.lineTo(B.x + B.wd - 2, sf); c.ellipse(B.x + B.wd / 2, sf, B.wd / 2 - 2, 23, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = rgba('#a9d8e8', 0.10); c.fill(); c.fillStyle = rgba(BLUE, blue); c.fill(); c.restore();
    draw(c, S()(t));
    fitText(c, '＋', EL - 24, 222, 28, o, 40); fitText(c, '－', ER + 22, 222, 28, b, 40);
    if (dropper) {
      const i = DROPS.findIndex(q => t < q + DD), n = i < 0 ? DROPS.length : i, act = i >= 0 && t > DROPS[i], q = act ? (t - DROPS[i]) / DD : 0;
      CD.draw(c, {x: DX, y: TIP, len: 38, fill: 0.95 - 0.1 * (n + (act && q > 0.4 ? 1 : 0)), col: rgba(DROPC, 0.75), squeeze: act ? CD.squeezeAt(q) : 0});
      if (act) CD.drip(c, {x: DX, tipY: TIP, surfY: sf, q, col: rgba(DROPC, 0.95), r: 5});
      fitText(c, 'Ba(OH)₂', 136, 132, 22, DROPC, 96, 'right');
    }
  }
  const IONS = [['Cu', 'Cu²⁺', CU], ['SO4', 'SO₄²⁻', SU], ['Ba', 'Ba²⁺', BA], ['OH', 'OH⁻', pink]];
  const icon = (c, sp, x, z, k = 1) => { c.save(); c.translate(x, z); c.scale(k, k); draw(c, SP[sp].off.map((q, i) => ({el: SP[sp].el[i], x: q[0], y: q[1], m: (SP[sp].m || [])[i] || 0, a: 1, sp}))); c.restore(); };
  function chips(c, t) {
    const at = S();
    IONS.forEach(([sp, nm, col], i) => { const x = 492 + i * 112, n = at.count(t, sp); withA(c, n ? 1 : 0.4, () => { box(c, x, 162, 104, 62, rgba(col, 0.7), rgba(col, 0.12), 8, 2); icon(c, sp, x + 22, 208, 0.8); fitText(c, nm, x + 52, 180, 22, col, 98); fitText(c, '× ' + n, x + 66, 207, 23, w, 60); }); });
  }
  function rx(c) {
    icon(c, 'CuOH2', 500, 98, 0.9); fitText(c, tr('Cu²⁺ ＋ 2OH⁻ → Cu(OH)₂↓ 藍', 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ blue'), 530, 98, 24, SOLID.Cu, 400, 'left');
    icon(c, 'BaSO4', 500, 134, 0.9); fitText(c, tr('Ba²⁺ ＋ SO₄²⁻ → BaSO₄↓ 白', 'Ba²⁺ + SO₄²⁻ → BaSO₄↓ white'), 530, 134, 24, w, 400, 'left');
  }
  function vgraph(c, t) {
    const G = {x: 512, y: 418, w: 380, h: 122, x0: 0, x1: 1.8, y0: 0, y1: 1.55}, x = added(t), k = cond(x);
    X.axes(c, G, tr('Ba(OH)₂ 加入量', 'Ba(OH)₂ added'), tr('導電度（燈泡亮度）', 'conductivity (brightness)'));
    line(c, X.PX(G, 1), G.y, X.PX(G, 1), G.y - 96, rgba(y, 0.5), 2, true);
    X.plot(c, G, cond, 0, 1.75, rgba(y, 0.25), 3); if (x > 0) { X.plot(c, G, cond, 0, Math.min(x, 1), y, 5); if (x > 1) X.plot(c, G, cond, 1, x, y, 5); }
    W5.glow(c, X.PX(G, x), X.PY(G, k), 24, y, 0.5); X.tip(c, G, x, k, o);
    fitText(c, tr('恰好反應完', 'just used up'), X.PX(G, 1), G.y - 110, 22, y, 180);
  }

  function step1(c, s) {
    X.frame(c, tr('硫酸銅溶液會導電，燈泡亮', 'Copper(II) sulfate solution conducts: the bulb lights'), tr('溶液裡靠離子移動，導線裡靠電子移動', 'Ions carry charge in solution; electrons carry it in the wire'));
    setup(c, s.t, false);
    [['Cu', 'Cu²⁺', CU, 150, 1, tr('往負極（－）移動', 'to the − electrode')], ['SO4', 'SO₄²⁻', SU, 240, -1, tr('往正極（＋）移動', 'to the + electrode')]].forEach(([sp, nm, col, z, dir, tx]) => {
      box(c, 500, z - 36, 420, 72, rgba(col, 0.7), rgba(col, 0.1), 10, 2); const q = (s.t * 0.4) % 1, x0 = dir > 0 ? 530 : 606;
      icon(c, sp, x0 + dir * 76 * X.ease(q), z, 0.95); fitText(c, nm, 664, z - 1, 26, col, 90); fitText(c, tx, 712, z, 23, w, 202, 'left');
    });
    X.atom(c, 530, 330, 8, b); vec(c, 546, 330, 600, 330, b, 5); fitText(c, tr('導線中流動的是電子', 'electrons flow in the wire'), 620, 330, 24, b, 300, 'left');
    bulb(c, 540, 396, 18, 1); fitText(c, tr('離子越多，燈泡越亮', 'more ions, brighter bulb'), 620, 396, 24, y, 300, 'left');
  }
  const mid = (title, foot) => (c, s) => { X.frame(c, title(), foot()); setup(c, s.t, true); rx(c); chips(c, s.t); vgraph(c, s.t); };
  const step2 = mid(() => tr('滴入 Ba(OH)₂：離子變成沉澱，燈變暗', 'Add Ba(OH)₂: ions become solids, the bulb dims'), () => tr('Cu²⁺ 和 SO₄²⁻ 都變少，藍色變淡', 'Both Cu²⁺ and SO₄²⁻ drop, and the blue fades'));
  const step3 = mid(() => tr('恰好完全反應：燈泡幾乎熄滅', 'Exactly reacted: the bulb almost goes out'), () => tr('四種離子幾乎都進了沉澱，溶液近乎無色', 'Nearly all four ions are locked in solids; almost colourless'));
  const step4 = mid(() => tr('過量：Ba²⁺ 和 OH⁻ 留在溶液，燈又亮', 'Excess: Ba²⁺ and OH⁻ stay dissolved, bright again'), () => tr('沒有對象可以沉澱，離子越加越多', 'Nothing left to precipitate with, so ions build up'));

  /* ── 5 換別的物質 ── */
  const G5 = {x: 72, y: 418, w: 520, h: 296, x0: 0, x1: 1.72, y0: 0, y1: 2.85};
  const LN = [
    [v => 1 - 0.05 * v, '#c9d4cf', () => tr('鋅粉：Cu²⁺ 換成 Zn²⁺', 'Zn: Cu²⁺ becomes Zn²⁺'), 0.5, 0.66],
    [() => 1.05, BA, () => tr('碳酸鈣：幾乎不溶', 'CaCO₃: hardly dissolves'), 1.8, 1.05],
    [v => 1 + 0.5 * v, g, () => tr('硝酸鉀：離子變多', 'KNO₃: more ions'), 3.1, 1.88],
    [v => 1 + 1.0 * v, o, () => tr('鹽酸：升得更陡', 'HCl: rises more steeply'), 4.4, 2.7],
    [cond, y, () => tr('氫氧化鋇：先降再升', 'Ba(OH)₂: falls, then rises'), 5.8, 1.45]
  ];
  function step5(c, s) {
    const u = s.u, G = G5;
    X.frame(c, tr('換成別的物質，燈泡怎麼變？', 'What if we add something else?'), tr('看溶液裡的離子是變多、變少，還是只換了種類', 'Ask: do ions increase, decrease, or just change type?'));
    X.axes(c, G, tr('加入量', 'amount added'), '');
    fitText(c, tr('導電度', 'conductivity'), G.x + 16, 100, 22, d, 200, 'left');
    LN.forEach(([f, col, nm, t0, ly], i) => {
      const big = i === 4, q = seg(u, t0, t0 + (big ? 2.4 : 1.1)) * 1.7; if (q <= 0) return;
      if (big) { X.plot(c, G, f, 0, Math.min(q, 1), rgba(y, 0.22), 14); if (q > 1) X.plot(c, G, f, 1, q, rgba(y, 0.22), 14); }
      X.plot(c, G, f, 0, Math.min(q, 1), col, big ? 6 : 4); if (q > 1) X.plot(c, G, f, 1, q, col, big ? 6 : 4);
      X.tip(c, G, q, f(q), col);
      withA(c, seg(u, t0 + 0.2, t0 + 0.8), () => { const z = X.PY(G, ly); bulb(c, 632, z, 12, f(q) / 2.7); fitText(c, nm(), 660, z, big ? 24 : 23, col, 278, 'left'); });
    });
    X.atom(c, X.PX(G, 0), X.PY(G, 1), 7, w);
  }
  mount('cond', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
