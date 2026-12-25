/* hs_chem_17 Animation: MgCO₃(s) ⇌ Mg²⁺ + CO₃²⁻ 溶度積 (cvs-ksp, 960 × 540)
   Ksp＝4×10⁻⁶（考題所給）。示意數量讓 Mg²⁺ × CO₃²⁻ 固定為 16：純水 4×4；加 6 個 CO₃²⁻ 後 2×8；加 6 個 H⁺ 後 8×2；再通 CO₂ 約 11×1.45。
   所以步驟 3、4 用「長方形面積＝Ksp」表示。粒子排程用 window.X17（hs_chem_17_eq_1225_v1.js）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, beaker, mount} = window.C01;
  const X = window.X17, {seg, withA} = X, CD = window.ChemDropper;
  const STEPS = [9, 10, 10, 11, 10];
  const MG = '#33cc99', CB = '#ff8040', NA = '#8fa8c8', DD = 1.2, HIT = CD.SPLASH * DD;

  /* ── 粒子：後面加 S 的是固體裡的離子（畫成白色） ── */
  const tri = r => [[0, 0], [0, -r], [r * 0.87, r * 0.5], [-r * 0.87, r * 0.5]];
  const SP = {
    Mg: {el: ['Mg'], off: [[0, 0]], r: 12}, MgS: {el: ['Mg'], off: [[0, 0]], r: 10, m: [1]},
    CO3: {el: ['C', 'O', 'O', 'O'], off: tri(10), r: 17}, CO3S: {el: ['C', 'O', 'O', 'O'], off: tri(8), r: 12, m: [1, 1, 1, 1]},
    HCO3: {el: ['C', 'O', 'O', 'O', 'H'], off: tri(10).concat([[0, -20]]), r: 19, m: [2, 2, 2, 2, 2]},
    H: {el: ['H'], off: [[0, 0]], r: 10}, Na: {el: ['Na'], off: [[0, 0]], r: 8}, OH: {el: ['O', 'H'], off: [[-4, 0], [7, 0]], r: 13, m: [3, 3]},
    H2O: {el: ['O', 'H', 'H'], off: [[0, -3], [-8, 5], [8, 5]], r: 13, m: [4, 4, 4]}, CO2: {el: ['C', 'O', 'O'], off: [[0, 0], [-11, 0], [11, 0]], r: 16, m: [5, 5, 5]}
  };
  const RAD = {Mg: 10, C: 7.5, O: 7, H: 5.5, Na: 6}, hex = v => v[0] === '#' ? v : '#' + v.match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');
  const SOL = {Mg: '#eef3f0', C: '#dfe6e2', O: '#f6f3ea'}, BASE = {Mg: MG, C: '#8d9a95', O: CB, H: b, Na: NA};
  const colOf = p => p.el === 'O' ? (p.sp === 'HCO3' ? y : p.sp === 'OH' ? pink : p.sp === 'H2O' ? '#dfe9e4' : p.sp === 'CO2' ? '#ff6b5e' : CB) : BASE[p.el];
  function draw(c, L) {
    L.slice().sort((p, q) => (p.el === 'C' ? 1 : 0) - (q.el === 'C' ? 1 : 0)).forEach(p => {
      const s = clamp(p.m) * (p.sp === 'MgS' || p.sp === 'CO3S' || ((p.sp === 'Mg' || p.sp === 'CO3') && p.m < 1.01) ? 1 : 0), free = p.sp === 'H';
      X.atom(c, p.x, p.y, free ? 9 : RAD[p.el], s > 0.01 && SOL[p.el] ? hex(W5.mix(BASE[p.el] === undefined ? CB : colOf(p), SOL[p.el], s)) : colOf(p), p.a);
      if (free) withA(c, p.a, () => { line(c, p.x - 4, p.y, p.x + 4, p.y, '#0d201a', 2.5); line(c, p.x, p.y - 4, p.x, p.y + 4, '#0d201a', 2.5); });
    });
  }
  const icon = (c, sp, x, z, k = 1) => { c.save(); c.translate(x, z); c.scale(k, k); draw(c, SP[sp].off.map((q, i) => ({el: SP[sp].el[i], x: q[0], y: q[1], m: (SP[sp].m || [])[i] || 0, a: 1, sp}))); c.restore(); };

  /* ── 燒杯與固體的位子：一對＝一個 MgCO₃，由下往上排成小堆 ── */
  const B = {x: 50, z: 176, wd: 320, ht: 258}, LV = 0.8, SURF = B.z + B.ht * (1 - LV), DX = 140, TIP = 152;
  const SLOT = [];
  [6, 5, 4, 3].forEach((n, r) => { for (let i = 0; i < n; i++) { const x = 210 + (i - (n - 1) / 2) * 46; SLOT.push([[x - 11.5, 411 - r * 18], [x + 11.5, 411 - r * 18]].sort(() => 0)); if ((i + r) % 2) SLOT[SLOT.length - 1].reverse(); } });
  const solid = n => SLOT.slice(0, n).reduce((L, q) => L.concat([['MgS', q[0][0], q[0][1], {fix: true, ang: 0}], ['CO3S', q[1][0], q[1][1], {fix: true, ang: 0}]]), []);

  /* plan：[秒, 動作, …]；dis 溶解一對、dep 沉澱一對、add 從滴管加入、其他是反應規則 */
  const make = q => X.lazy(() => {
    const pair = SLOT.map((e, i) => i < q.n0 ? {t: -9} : null), todo = q.plan.slice().sort((p, r) => p[0] - r[0]);
    let first = true, r = q.seed;
    const free = q.ions || [], pts = X.scatter(free.length, 76, 244, 344, 344, q.seed);
    return X.bake({dur: q.dur, SP, seed: q.seed, wander: 1.6, box: () => [B.x + 7, SURF + 5, B.x + B.wd - 7, 356], speed: () => 40, units: solid(q.n0).concat(free.map((sp, i) => [sp, pts[i][0], pts[i][1]])),
      script(t, api) {
        if (first) { first = false; const f = api.units.filter(u => u.fix); pair.forEach((p, i) => { if (p) { p.mg = f[2 * i]; p.co = f[2 * i + 1]; } }); }
        const act = {
          dis() {
            for (let i = pair.length - 1; i >= 0; i--) {
              const p = pair[i]; if (!p || !p.mg || !p.co || t - p.t < 1.2) continue;
              const x = clamp(SLOT[i][0][0] + (W5.hash(r++) - 0.5) * 190, 90, 320), z = 270 + W5.hash(r++) * 50;
              api.send(p.mg, x - 16, z, 1.3, {to: 'Mg', Tm: 0.3, early: true}); api.send(p.co, x + 20, z + 16, 1.5, {to: 'CO3', Tm: 0.3, early: true}); pair[i] = null; return true;
            }
          },
          dep() {
            const i = pair.findIndex(p => !p), M = api.free('Mg').filter(u => u.age > 0.4), C = api.free('CO3').filter(u => u.age > 0.4); if (i < 0 || !M.length || !C.length) return false;
            const s = SLOT[i], near = (L, e) => L.sort((p, v) => Math.hypot(p.x - e[0], p.y - e[1]) - Math.hypot(v.x - e[0], v.y - e[1]))[0], T = (u, e) => clamp(Math.hypot(u.x - e[0], u.y - e[1]) / 75, 0.8, 2);
            const m = near(M, s[0]), k = near(C, s[1]), p = pair[i] = {t: t + 1.5};
            api.send(m, s[0][0], s[0][1], T(m, s[0]), {to: 'MgS', fix: true, done: u => { p.mg = u; }}); api.send(k, s[1][0], s[1][1], T(k, s[1]), {to: 'CO3S', fix: true, done: u => { p.co = u; }}); return true;
          },
          add(e) { e[2].forEach((sp, i) => api.add(sp, (e[3] || DX) + (i - (e[2].length - 1) / 2) * 24, (e[4] || SURF + 20) + (i % 2) * 14, {a: 0, vx: (i - (e[2].length - 1) / 2) * 0.6, vy: e[4] ? -0.8 : 1.4, ang: 0})); return true; }
        };
        for (let i = 0; i < todo.length; i++) if (t >= todo[i][0]) { const e = todo[i]; if (typeof e[1] === 'string' ? act[e[1]](e) : api.react(e[1])) { todo.splice(i, 1); i--; } }
        if (q.auto) q.auto(t, api);
      }});
  });
  const four = ['Mg', 'CO3', 'Mg', 'CO3', 'Mg', 'CO3', 'Mg', 'CO3'];
  const S12 = make({dur: 19, n0: 14, seed: 4, plan: [[0.8, 'dis'], [1.6, 'dis'], [2.6, 'dis'], [3.8, 'dis'], [5.2, 'dep'], [5.3, 'dis'], [7, 'dep'], [7.1, 'dis'], [9.4, 'dep'], [9.5, 'dis'], [12, 'dep'], [12.1, 'dis'], [15, 'dep'], [15.1, 'dis']]});
  const D3 = [0.7, 2.1, 3.5], D4 = [0.6, 1.9];
  const S3 = make({dur: 10, n0: 10, seed: 6, ions: four, plan: D3.map(q => [q + HIT, 'add', ['Na', 'CO3', 'Na', 'CO3', 'Na', 'Na']]).concat([[4, 'dep'], [5.4, 'dep'], [6.9, 'dep'], [7, 'dis']])});
  const PRO = {from: ['CO3', 'H'], to: ['HCO3'], Tm: 0.35}, CARB = {from: ['CO3', 'CO2'], to: ['HCO3', 'HCO3'], Tm: 0.5}, TX = 306, TB = 330;
  const S4 = make({dur: 11, n0: 10, seed: 8, ions: four, plan: D4.map(q => [q + HIT, 'add', ['H', 'H', 'H']]).concat([[2, 'dis'], [2.7, 'dis'], [3.3, 'dis'], [4, 'dis'], [5.7, 'add', ['CO2'], TX - 26, TB - 8], [6.2, 'add', ['CO2'], TX + 24, TB - 16], [6.8, 'add', ['CO2'], TX - 30, TB - 14], [7.4, 'add', ['CO2'], TX - 22, TB - 6], [6.6, 'dis'], [7.3, 'dis'], [8.1, 'dis']]),
    auto(t, api) { if (api.free('H').some(u => u.age > 0.5)) api.react(PRO); if (api.free('CO2').some(u => u.age > 0.5)) api.react(CARB); }});
  const HYD = {from: ['CO3', 'H2O'], to: ['HCO3', 'OH'], Tm: 0.5}, HYB = {from: ['HCO3', 'OH'], to: ['CO3', 'H2O'], Tm: 0.5};
  const S5 = make({dur: 10, n0: 10, seed: 9, ions: four, plan: [[0.4, 'add', ['H2O'], 130, 300], [0.7, 'add', ['H2O'], 290, 290], [1.4, HYD], [2.8, HYD], [5.4, HYB], [5.6, 'add', ['H2O'], 200, 280], [6.6, HYD], [8, 'dep'], [8.1, 'dis']],
    auto(t, api) { if (t > 6.4) api.free('H2O').filter(u => u.age > 1.6).forEach(u => api.send(u, u.x, u.y, 0.1, {remove: true, Tm: 0.6})); }});

  function pot(c, L, drops, u, col, name) {
    beaker(c, B.x, B.z, B.wd, B.ht, LV, '#6fb7c9'); draw(c, L); if (!drops) return;
    const i = drops.findIndex(q => u < q + DD), act = i >= 0 && u > drops[i], q = act ? (u - drops[i]) / DD : 0, n = i < 0 ? drops.length : i;
    CD.draw(c, {x: DX, y: TIP, len: 30, fill: 0.9 - 0.2 * (n + (act && q > 0.4 ? 1 : 0)), col: rgba(col, 0.75), squeeze: act ? CD.squeezeAt(q) : 0});
    if (act) CD.drip(c, {x: DX, tipY: TIP, surfY: SURF, q, col: rgba(col, 0.95), r: 5}); fitText(c, name, DX + 24, 118, 23, col, 230, 'left');
  }
  const EQN = (c, fw, bw, z = 106) => { fitText(c, 'MgCO₃(s)', 488, z, 28, w, 150); X.eqArrow(c, 612, z, 70, fw, bw, y, b); fitText(c, 'Mg²⁺', 696, z, 28, MG, 80); fitText(c, '＋', 748, z, 26, w, 30); fitText(c, 'CO₃²⁻', 812, z, 28, CB, 100); };
  const LAB = {Mg: ['Mg²⁺', MG], CO3: ['CO₃²⁻', CB], HCO3: ['HCO₃⁻', y], H: ['H⁺', b], Na: ['Na⁺', NA], OH: ['OH⁻', pink], CO2: ['CO₂', '#ff8a7e'], H2O: ['H₂O', '#dfe9e4'], CO3S: ['MgCO₃(s)', w]};
  function legend(c, L, z = 438) { const dx = 480 / L.length; L.forEach((sp, i) => { const x = 442 + (L.length === 5 ? [0, 84, 180, 268, 374][i] : i * dx); icon(c, sp, x, z, 0.85); fitText(c, LAB[sp][0], x + 19, z, 22, LAB[sp][1], dx - 38, 'left'); }); }

  function step1(c, s) {
    const u = s.u, re = seg(u, 1.4, 5.6);
    X.frame(c, tr('難溶不是不溶：少量離子進到水中', 'Slightly soluble, not insoluble: a few ions enter the water'), tr('離開固體和回到固體一樣快，就是溶解平衡', 'Leaving as fast as returning: solubility equilibrium'));
    pot(c, S12()(s.t)); EQN(c, 1, 0.1 + 0.9 * re);
    [[206, tr('溶解速率', 'dissolving rate'), 1, y], [296, tr('沉澱速率', 'precipitating rate'), re, b]].forEach(([z, nm, v, col]) => { fitText(c, nm, 440, z - 32, 24, col, 300, 'left'); box(c, 440, z - 14, 440, 32, rgba(d, 0.4), '#14302a', 6, 2); box(c, 440, z - 14, Math.max(6, 330 * v), 32, col, rgba(col, 0.55), 6, 2); });
    line(c, 770, 184, 770, 322, w, 3, true); withA(c, seg(u, 5.6, 6.4), () => fitText(c, tr('兩個速率相等：平衡', 'equal rates: equilibrium'), 662, 356, 26, g, 440)); legend(c, ['CO3S', 'Mg', 'CO3'], 412);
  }
  function step2(c, s) {
    const u = s.u, a = k => seg(u, k, k + 0.8), h = 62 * seg(u, 0.4, 1.6);
    X.frame(c, tr('用 Ksp 算溶解度', 'Finding solubility from Ksp'), tr('每溶解一份 MgCO₃，就放出一個 Mg²⁺ 和一個 CO₃²⁻', 'Each MgCO₃ that dissolves gives one Mg²⁺ and one CO₃²⁻'));
    pot(c, S12()(s.t));
    [[470, MG, '[Mg²⁺]'], [560, CB, '[CO₃²⁻]']].forEach(([x, col, nm]) => { line(c, x - 40, 168, x + 40, 168, d, 2); box(c, x - 24, 168 - h, 48, h, col, rgba(col, 0.5), 4, 2); if (h > 40) fitText(c, 's', x, 168 - h / 2, 28, w, 40); fitText(c, nm, x, 188, 22, col, 88); });
    withA(c, a(1.4), () => { fitText(c, 'Ksp ＝ s × s', 628, 114, 27, w, 290, 'left'); fitText(c, '＝ 4×10⁻⁶', 680, 154, 27, w, 240, 'left'); });
    withA(c, a(3), () => { box(c, 430, 212, 490, 54, y, 'rgba(255,224,102,0.10)', 10); fitText(c, 's ＝ 2×10⁻³ M', 675, 239, 31, y, 460); });
    withA(c, a(4.6), () => fitText(c, tr('100 mL：2×10⁻³ × 0.1 × 84 ＝ 0.0168 g', '100 mL: 2×10⁻³ × 0.1 × 84 = 0.0168 g'), 675, 298, 25, w, 490));
    withA(c, a(5.6), () => {                                                   /* 電子天平：粉末與讀數一起增加 */
      const m = 16.8 * seg(u, 6.4, 8.4), x = 560; box(c, x - 110, 382, 220, 62, '#8fa39b', '#2b3a34', 8); box(c, x - 74, 394, 148, 38, '#6d7f78', '#0b1a15', 5, 2); fitText(c, m.toFixed(1) + ' mg', x, 413, 26, g, 140);
      box(c, x - 7, 370, 14, 12, null, '#8fa39b', 2); box(c, x - 84, 362, 168, 9, '#cfd8d3', '#8fa39b', 4, 2);
      const q = m / 16.8; c.save(); c.beginPath(); c.moveTo(x - 46 * Math.sqrt(q), 361); c.quadraticCurveTo(x, 361 - 62 * Math.sqrt(q), x + 46 * Math.sqrt(q), 361); c.fillStyle = '#f6f3ea'; c.fill(); c.restore();
      if (m > 0.05 && m < 16.7) for (let i = 0; i < 9; i++) { const f = (s.t * 1.7 + i / 9) % 1; X.atom(c, x + (W5.hash(i) - 0.5) * 14, lerp(318, 352 - 24 * q, f * f), 2.5, '#f6f3ea', Math.min(1, f * 6)); }
      fitText(c, tr('100 mL 水最多', '100 mL dissolves'), 802, 378, 24, w, 230); fitText(c, tr('溶解約 16.8 mg', 'about 16.8 mg'), 802, 414, 26, y, 230);
    });
  }

  /* 面積圖：寬＝[Mg²⁺]、高＝[CO₃²⁻]，平衡時面積固定 */
  function area(c, mg, co, U, top, wide) {
    const x0 = 486, z0 = 398;
    line(c, x0, z0, x0 + wide, z0, d, 2.5); line(c, x0, z0, x0, top, d, 2.5); vec(c, x0 + wide - 12, z0, x0 + wide + 6, z0, d, 2.5); vec(c, x0, top + 12, x0, top - 6, d, 2.5);
    const eq = Math.abs(mg * co - 16) < 0.9, col = eq ? g : mg * co > 16 ? o : b;
    box(c, x0, z0 - co * U, mg * U, co * U, col, rgba(col, 0.42), 3, 3);
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = w; c.lineWidth = 2.5; c.strokeRect(x0, z0 - 4 * U, 4 * U, 4 * U); c.restore();
    fitText(c, '[CO₃²⁻]', x0 - 8, top - 22, 23, CB, 110); fitText(c, '[Mg²⁺]', x0 + wide + 14, z0, 23, MG, 90, 'left');
    return {eq, col};
  }
  function step3(c, s) {
    const u = s.u, ad = D3.reduce((n, q) => n + 2 * seg(u, q + HIT, q + HIT + 0.4), 0), x = 2 * seg(u, 4.7, 8), mg = 4 - x, co = 4 + ad - x;
    X.frame(c, tr('同離子效應：加入 CO₃²⁻，MgCO₃ 更難溶', 'Common ion effect: extra CO₃²⁻ lowers solubility'), tr('Mg²⁺ 和多出來的 CO₃²⁻ 結合，沉回固體，固體變多', 'Mg²⁺ joins the extra CO₃²⁻ and settles: more solid'));
    pot(c, S3()(u), D3, u, CB, 'Na₂CO₃');
    const R = area(c, mg, co, 23, 148, 200), t = 798;
    fitText(c, tr('面積 ＝ [Mg²⁺][CO₃²⁻]', 'area = [Mg²⁺][CO₃²⁻]'), t - 20, 150, 23, w, 270);
    fitText(c, R.eq ? tr('＝ Ksp，平衡', '= Ksp, equilibrium') : tr('＞ Ksp，會沉澱', '> Ksp, precipitates'), t, 190, 26, R.col, 240);
    fitText(c, tr('虛線：在純水中', 'dashed: in pure water'), t, 240, 22, d, 250);
    withA(c, seg(u, 7.8, 8.8), () => { fitText(c, tr('Mg²⁺ 變少', 'less Mg²⁺'), t, 300, 26, MG, 240); fitText(c, tr('溶解度變小', 'lower solubility'), t, 338, 26, y, 240); });
    legend(c, ['Mg', 'CO3', 'Na']);
  }
  function tube(c, u, t) {
    const dz = lerp(-190, 0, seg(u, 4.6, 5.5)), a = seg(u, 4.6, 5.0); if (a <= 0) return;
    withA(c, a, () => {
      const zb = TB + dz; c.save(); c.fillStyle = 'rgba(200,235,250,0.16)'; c.fillRect(TX - 6, 74, 12, Math.max(0, zb - 74)); c.strokeStyle = 'rgba(230,245,255,0.9)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(TX - 6, 74); c.lineTo(TX - 6, zb); c.moveTo(TX + 6, 74); c.lineTo(TX + 6, zb); c.stroke(); c.restore();
      fitText(c, 'CO₂', TX + 18, 118, 24, '#ff8a7e', 70, 'left'); vec(c, TX, 90, TX, 130, '#ff8a7e', 3);
    });
    if (u > 5.6) for (let i = 0; i < 9; i++) {                                /* 氣泡從管口冒出，沿管子兩側上升 */
      const f = (u - 5.6) * 0.75 - i / 9; if (f < 0) continue;
      const q = f % 1, sd = i % 2 ? 1 : -1, bx = TX + sd * (13 * Math.min(1, q * 5) + 4 * Math.sin(q * 9 + i));
      withA(c, Math.min(1, q * 8, (1 - q) * 8), () => { c.save(); c.beginPath(); c.arc(bx, lerp(TB + 7, SURF + 4, q), 4 + 3 * q, 0, 6.2832); c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 2; c.stroke(); c.restore(); });
    }
  }
  function step4(c, s) {
    const u = s.u, h = D4.reduce((n, q) => n + 3 * seg(u, q + HIT + 0.4, q + HIT + 1.3), 0), x = 4 * seg(u, 2.4, 5), k = seg(u, 6.6, 9.8), mg = 4 + x + 3 * k, co = lerp(4 + x - h, 16 / 11, k), p2 = u > 5.4;
    X.frame(c, tr('加酸或通 CO₂：MgCO₃ 溶得更多', 'Adding acid or CO₂ dissolves more MgCO₃'), p2 ? tr('CO₂ 也把 CO₃²⁻ 變成 HCO₃⁻，固體再變少', 'CO₂ also turns CO₃²⁻ into HCO₃⁻: even less solid') : tr('CO₃²⁻ 被 H⁺ 用掉，固體溶解來補充', 'H⁺ uses up CO₃²⁻, so more solid dissolves'));
    pot(c, S4()(u), D4, u, b, tr('酸 (H⁺)', 'acid (H⁺)')); tube(c, u, s.t);
    withA(c, p2 ? 0.45 : 1, () => fitText(c, 'CO₃²⁻ ＋ H⁺ → HCO₃⁻', 670, 100, 26, b, 480));
    withA(c, seg(u, 5.2, 5.9), () => fitText(c, 'MgCO₃ ＋ CO₂ ＋ H₂O → Mg²⁺ ＋ 2HCO₃⁻', 670, 140, 25, '#ff8a7e', 500));
    const R = area(c, mg, co, 26, 214, 330);
    fitText(c, tr('面積 ＝ [Mg²⁺][CO₃²⁻]', 'area = [Mg²⁺][CO₃²⁻]'), 760, 206, 23, w, 300); fitText(c, R.eq ? tr('＝ Ksp', '= Ksp') : tr('＜ Ksp，繼續溶解', '< Ksp, keeps dissolving'), 760, 242, 25, R.col, 300);
    withA(c, seg(u, 4.6, 5.4), () => fitText(c, tr('Mg²⁺ 變多：溶解度變大', 'more Mg²⁺: higher solubility'), 760, 284, 24, y, 300)); legend(c, ['Mg', 'CO3', 'HCO3', p2 ? 'CO2' : 'H']);
  }
  function step5(c, s) {
    const u = s.u, ph = lerp(7, 10.6, seg(u, 2, 5.2)), x0 = 448, wd = 448, z = 296, px = v => x0 + wd * v / 14;
    X.frame(c, tr('MgCO₃ 溶液呈鹼性', 'A solution of MgCO₃ is basic'), tr('CO₃²⁻ 從水分子拿走 H⁺，留下 OH⁻', 'CO₃²⁻ takes H⁺ from water and leaves OH⁻'));
    pot(c, S5()(u));
    fitText(c, 'CO₃²⁻ ＋ H₂O', 536, 118, 28, CB, 200); X.eqArrow(c, 676, 118, 70, 0.8, 0.6, y, d); fitText(c, 'HCO₃⁻', 764, 118, 28, y, 100); fitText(c, '＋', 832, 118, 26, w, 30); fitText(c, 'OH⁻', 884, 118, 28, pink, 70);
    const G = c.createLinearGradient(x0, 0, x0 + wd, 0); ['#e5484d', '#ff8040', '#ffd21f', '#4fc36b', '#2f9fc8', '#4a6fe0', '#7a4fd0'].forEach((q, i) => G.addColorStop(i / 6, q));
    c.save(); W5.rr(c, x0, z, wd, 40, 8); c.fillStyle = G; c.fill(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2.5; c.stroke(); c.restore();
    [0, 7, 14].forEach(v => { line(c, px(v), z + 40, px(v), z + 50, w, 2.5); fitText(c, '' + v, px(v), z + 66, 23, w, 40); });
    fitText(c, tr('酸性', 'acidic'), px(3.2), z + 66, 23, o, 110); fitText(c, tr('鹼性', 'basic'), px(11), z + 66, 23, b, 110);
    const p = px(ph); c.save(); c.beginPath(); c.moveTo(p, z - 4); c.lineTo(p - 14, z - 28); c.lineTo(p + 14, z - 28); c.closePath(); c.fillStyle = y; c.fill(); c.restore();
    fitText(c, ph < 7.05 ? 'pH ＝ 7' : 'pH ＞ 7', p, z - 50, 28, y, 130);
    withA(c, seg(u, 1.6, 2.6), () => fitText(c, tr('OH⁻ 變多，pH 上升', 'more OH⁻, so pH rises'), 672, 178, 25, pink, 460)); legend(c, ['Mg', 'CO3', 'H2O', 'HCO3', 'OH'], 426);
  }
  mount('ksp', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
