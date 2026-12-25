/* hs_chem_17 Animation: 2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O 改變濃度 (cvs-conc, 960 × 540)
   粒子排程與小圖元件用 window.X17（hs_chem_17_eq_1225_v1.js）。
   示意數量：CrO₄²⁻ 8、Cr₂O₇²⁻ 4、H⁺ 4 為原平衡；加 H⁺ 10 個後變 4、6、10；再加 OH⁻ 16 個後變 12、2、2。
   三組的 [Cr₂O₇²⁻]/([CrO₄²⁻]²[H⁺]²) 約略相同，圖和數字才對得起來。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, num, rgba, fitText, line, vec, box, beaker, mount} = window.C01;
  const X = window.X17, {seg, withA} = X, CD = window.ChemDropper;
  const STEPS = [9, 9, 10, 10, 10];
  const YEL = '#ffd21f', ORG = '#ff6a1a';
  const tint = f => W5.mix(YEL, ORG, clamp(f)), hex = v => '#' + v.match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');

  /* ── 粒子 ── */
  const P = [372, 134, 916, 400];
  const SP = {
    CrO4: {el: ['Cr', 'O', 'O', 'O', 'O'], off: [[0, 0], [13, 10], [-13, 10], [13, -10], [-13, -10]], r: 23, m: [0, 0, 0, 0, 0]},
    Cr2O7: {el: ['Cr', 'Cr', 'O', 'O', 'O', 'O', 'O', 'O', 'O'], off: [[-18, 2], [18, 2], [0, -6], [-34, -6], [-27, 17], [-17, -16], [34, -6], [27, 17], [17, -16]], r: 38, m: [1, 1, 1, 1, 1, 1, 1, 1, 1]},
    H: {el: ['H'], off: [[0, 0]], r: 12}, OH: {el: ['O', 'H'], off: [[-5, 0], [9, 0]], r: 17, m: [2, 2]},
    H2O: {el: ['O', 'H', 'H'], off: [[0, -4], [-10, 6], [10, 6]], r: 17, m: [3, 3, 3]}
  };
  const FWD = {from: ['CrO4', 'CrO4', 'H', 'H'], to: ['Cr2O7', 'H2O'], at: [[0, 0], [0, 54]], Tm: 0.6};
  const REV = {from: ['Cr2O7'], to: ['CrO4', 'CrO4', 'H', 'H'], at: [[-32, 0], [32, 0], [-10, 46], [10, -46]], Tm: 0.6};
  const NEU = {from: ['OH', 'H'], to: ['H2O'], Tm: 0.35};
  const DROP = 1.25, HIT = CD.SPLASH * DROP;
  const ACID = [0.8, 2.1, 3.4], BASE = [0.6, 1.8, 3.0, 4.2];              /* 每一滴開始的秒數 */
  const t2 = STEPS[0], t3 = t2 + STEPS[1];
  const sim = X.lazy(() => {
    const pts = X.scatter(16, P[0] + 30, P[1] + 30, P[2] - 30, P[3] - 30, 8);
    const plan = [[2, FWD], [2.2, REV], [5.6, FWD], [5.8, REV], [t2 + 3, FWD], [t2 + 5.2, FWD], [t2 + 7.2, FWD], [t2 + 7.3, REV],
      [t3 + 2.2, REV], [t3 + 3.4, REV], [t3 + 4.6, REV], [t3 + 5.9, REV]];
    ACID.forEach((q, i) => plan.push([t2 + q + HIT, 'H', i ? 3 : 4]));
    BASE.forEach(q => plan.push([t3 + q + HIT, 'OH', 4]));
    let neu = 0; const todo = plan.map(q => q.slice());
    return X.bake({dur: t3 + STEPS[2], SP, seed: 3, wander: 1.4, box: () => [P[0] + 3, P[1] + 3, P[2] - 3, P[3] - 3], speed: () => 46,
      units: pts.map((q, i) => [i < 8 ? 'CrO4' : i < 12 ? 'Cr2O7' : 'H', q[0], q[1]]),
      script(t, api) {
        for (let i = todo.length - 1; i >= 0; i--) {
          const q = todo[i]; if (t < q[0]) continue;
          if (typeof q[1] === 'string') {                               /* 滴進來的離子從左上方散開 */
            for (let j = 0; j < q[2]; j++) api.add(q[1], P[0] + 24 + j * 34, P[1] + 22 + (j % 2) * 26, {a: 0, vx: 1.9 - j * 0.1, vy: 0.4 + j * 0.45, ang: 0});
            todo.splice(i, 1);
          } else if (api.react(q[1])) todo.splice(i, 1);
        }
        if (api.free('OH').some(u => u.age > 0.5) && t - neu > 0.12 && api.react(NEU)) neu = t;
        api.units.filter(u => u.sp === 'H2O' && !u.busy && u.age > 0.9).forEach(u => api.send(u, u.x, u.y, 0.1, {remove: true, Tm: 0.7}));
      }});
  });
  const CO = {O: '#dfe9e4', H: b};
  function drawIons(c, L) {
    const rad = {Cr: 14, O: 8, H: 7};
    L.slice().sort((p, q) => (p.el === 'Cr' ? 1 : 0) - (q.el === 'Cr' ? 1 : 0)).forEach(p => {
      if (p.sp === 'H') {
        X.atom(c, p.x, p.y, 11, b, p.a);
        withA(c, p.a, () => { line(c, p.x - 5, p.y, p.x + 5, p.y, '#0d201a', 2.5); line(c, p.x, p.y - 5, p.x, p.y + 5, '#0d201a', 2.5); });
      } else X.atom(c, p.x, p.y, rad[p.el], p.el === 'Cr' ? hex(tint(p.m)) : p.el === 'O' && p.sp === 'OH' ? pink : CO[p.el], p.a);
    });
  }
  const ion = (c, sp, x, z, k = 1) => { c.save(); c.translate(x, z); c.scale(k, k); drawIons(c, SP[sp].off.map((q, i) => ({x: q[0], y: q[1], el: SP[sp].el[i], sp, m: sp === 'Cr2O7' ? 1 : 0, a: 1}))); c.restore(); };

  /* ── 燒杯＋滴管 ── */
  const B = {x: 70, z: 204, wd: 220, ht: 216}, BX = B.x + B.wd / 2, TIP = 180;
  function flask(c, f, lv, drops, u, col) {
    beaker(c, B.x, B.z, B.wd, B.ht, lv, hex(tint(f)));
    /* 再疊一層讓黃、橙更飽和 */
    c.save(); c.globalAlpha = 0.7; c.fillStyle = tint(f);
    const top = B.z + B.ht * (1 - lv), bot = B.z + B.ht - 11;
    c.beginPath(); c.moveTo(B.x + 3, top); c.lineTo(B.x + 3, bot); c.ellipse(BX, bot, B.wd / 2 - 3, 18, 0, Math.PI, 0, true); c.lineTo(B.x + B.wd - 3, top); c.ellipse(BX, top, B.wd / 2 - 3, 17, 0, 0, Math.PI); c.fill(); c.restore();
    if (!drops) return;
    const i = drops.findIndex(q => u < q + DROP), q = i < 0 ? 1 : clamp((u - drops[i]) / DROP), done = drops.filter(v => u > v + 0.4 * DROP).length;
    CD.draw(c, {x: BX, y: TIP, len: 40, fill: 0.85 - 0.6 * done / drops.length, col: rgba(col, 0.75), squeeze: i >= 0 && u > drops[i] ? CD.squeezeAt(q) : 0});
    if (i >= 0 && u > drops[i]) CD.drip(c, {x: BX, tipY: TIP, surfY: top, q, col: rgba(col, 0.95), r: 5});
  }
  const landed = (drops, u) => drops.reduce((n, q) => n + seg(u, q + HIT, q + HIT + 0.35), 0);

  function panel(c, L) {
    line(c, BX + 40, 330, P[0], P[1] + 10, rgba(w, 0.3), 2, true); line(c, BX + 40, 372, P[0], P[3] - 10, rgba(w, 0.3), 2, true);
    c.save(); c.beginPath(); c.ellipse(BX + 26, 351, 25, 25, 0, 0, 6.2832); c.strokeStyle = rgba(w, 0.7); c.lineWidth = 2.5; c.stroke(); c.restore();
    box(c, P[0], P[1], P[2] - P[0], P[3] - P[1], rgba(w, 0.55), '#14302a', 16); drawIons(c, L);
  }
  function equation(c, fw, bw, z = 104) {
    fitText(c, '2CrO₄²⁻ ＋ 2H⁺', 480, z, 28, YEL, 220); X.eqArrow(c, 632, z, 74, fw, bw, w, w); fitText(c, 'Cr₂O₇²⁻ ＋ H₂O', 788, z, 28, '#ff8a3d', 220);
  }
  function legend(c, third) {
    const oh = third === 'OH', x2 = oh ? 578 : 612;
    ion(c, 'CrO4', 396, 430); fitText(c, tr('CrO₄²⁻ 黃', 'CrO₄²⁻'), 426, 430, 23, YEL, 150, 'left');
    ion(c, 'Cr2O7', x2, 430); fitText(c, tr('Cr₂O₇²⁻ 橙', 'Cr₂O₇²⁻'), x2 + 46, 430, 23, '#ff8a3d', 170, 'left');
    if (oh) { ion(c, 'OH', 796, 430); fitText(c, 'OH⁻', 815, 430, 23, pink, 60, 'left'); }
    ion(c, 'H', oh ? 886 : 850, 430); fitText(c, 'H⁺', oh ? 902 : 872, 430, 23, b, 60, 'left');
  }
  const LV = 0.52;

  function step1(c, s) {
    X.frame(c, tr('平衡時，黃色和橙色離子並存', 'At equilibrium, both coloured ions are present'),
      tr('兩種離子一直互相轉變，數量不變，顏色也不變', 'The ions keep interconverting; amounts and colour stay the same'));
    flask(c, 0.5, LV); panel(c, sim()(s.t)); equation(c, 0.6, 0.6); legend(c, 'H');
  }
  function step2(c, s) {
    const n = landed(ACID, s.u), f = lerp(0.5, 1, seg(s.u, 2.4, 7.2));
    X.frame(c, tr('加酸：H⁺ 變多，平衡向右，變橙色', 'Add acid: more H⁺, shift right, turns orange'),
      tr('向右移動會用掉一些剛加入的 H⁺', 'Shifting right uses up some of the added H⁺'));
    flask(c, f, LV + 0.012 * n, ACID, s.u, b); fitText(c, tr('酸 (H⁺)', 'acid (H⁺)'), 200, 116, 23, b, 150, 'left');
    panel(c, sim()(s.t)); const m = seg(s.u, 1.5, 2.6) * (1 - seg(s.u, 7, 8.4)); equation(c, 0.6 + 0.4 * m, 0.6 - 0.45 * m); legend(c, 'H');
  }
  function step3(c, s) {
    const n = landed(BASE, s.u), f = lerp(1, 0, seg(s.u, 1.8, 7.8));
    X.frame(c, tr('加鹼：OH⁻ 中和 H⁺，平衡向左，變黃色', 'Add base: OH⁻ removes H⁺, shift left, turns yellow'),
      tr('OH⁻ ＋ H⁺ → H₂O；H⁺ 變少，平衡向左補回一些', 'OH⁻ + H⁺ → H₂O; less H⁺, so the shift left makes some more'));
    flask(c, f, LV + 0.036 + 0.012 * n, BASE, s.u, pink); fitText(c, tr('鹼 (OH⁻)', 'base (OH⁻)'), 200, 116, 23, pink, 160, 'left');
    panel(c, sim()(s.t)); const m = seg(s.u, 1.3, 2.4) * (1 - seg(s.u, 7.6, 9)); equation(c, 0.6 - 0.45 * m, 0.6 + 0.4 * m); legend(c, 'OH');
  }
  /* 4、5 共用同一次加酸：先一口氣滴完、再移動，才看得清楚兩個階段 */
  const QD = [0.7, 1.75, 2.8], qx = u => 2 * seg(u, 4.4, 8.2), qh = u => landed(QD, u) * 9.8 / 3;
  const KQ = 4 / (64 * 16);
  const state = u => { const x = qx(u), A = 8 - 2 * x, C = 4 + x, H = 4 + qh(u) - 2 * x; return {x, A, C, H, q: C / (A * A * H * H) / KQ}; };
  function step4(c, s) {
    const S = state(s.u), Lx = 420, K = 760, bz = 330, lit = s.u > QD[0] + HIT;
    X.frame(c, tr('加酸時：Q 變小，K 不變', 'Adding acid: Q drops, K does not'),
      tr('Q＜K，所以平衡向右移，直到 Q 回到 K', 'Q < K, so it shifts right until Q returns to K'));
    flask(c, 0.5 + S.x / 4, LV + 0.012 * landed(QD, s.u), QD, s.u, b); fitText(c, tr('酸 (H⁺)', 'acid (H⁺)'), 200, 116, 23, b, 150, 'left');
    fitText(c, 'Q ＝', 470, 148, 30, w, 80); X.frac(c, '[Cr₂O₇²⁻]', '[CrO₄²⁻]²[H⁺]²', 620, 148, 27, w, 210);
    const up = lit && s.u < 4.4; if (up) withA(c, 0.55 + 0.45 * Math.sin(s.u * 6), () => fitText(c, tr('H⁺ 變多，分母變大', 'more H⁺: bigger denominator'), 640, 220, 23, b, 380));
    withA(c, seg(s.u, 4.6, 5.4) * (1 - seg(s.u, 8.2, 8.8)), () => fitText(c, tr('分子變大、分母變小', 'top grows, bottom shrinks'), 640, 220, 23, o, 380));
    box(c, Lx, bz - 30, 460, 60, rgba(d, 0.5), '#14302a', 8);
    const col = S.q < 0.94 ? b : g;
    box(c, Lx, bz - 30, Math.max(8, (K - Lx) * S.q), 60, col, rgba(col, 0.5), 8);
    fitText(c, 'Q', Lx - 22, bz, 30, col, 40);
    line(c, K, bz - 52, K, bz + 48, y, 5); fitText(c, tr('K（不動）', 'K (fixed)'), K, bz - 68, 26, y, 180);
    if (S.x > 0.02 && S.q < 0.93) vec(c, Lx + (K - Lx) * S.q + 10, bz, Math.min(K - 6, Lx + (K - Lx) * S.q + 80), bz, w, 5);
    fitText(c, S.q > 0.97 ? tr('Q ＝ K，平衡', 'Q = K, equilibrium') : tr('Q ＜ K，向右移動', 'Q < K, shifts right'), 640, bz + 80, 28, col, 420);
  }
  function step5(c, s) {
    const S = state(s.u), base = 402, sc = 17, u = s.u;
    X.frame(c, tr('平衡移動只抵消一部分的改變', 'The shift only partly undoes the change'),
      tr('H⁺ 被用掉一些，但仍比原來多', 'Some H⁺ is used up, yet more remains than before'));
    flask(c, 0.5 + S.x / 4, LV + 0.012 * landed(QD, u), QD, u, b); fitText(c, tr('酸 (H⁺)', 'acid (H⁺)'), 200, 116, 23, b, 150, 'left');
    line(c, 380, base, 910, base, d, 2.5); fitText(c, tr('[H⁺]（示意）', '[H⁺] (illustrative)'), 380, 108, 23, d, 260, 'left');
    const bar = (x, v, name, val, col, a) => withA(c, a, () => {
      box(c, x - 60, base - v * sc, 120, v * sc, col, rgba(col, 0.45), 6); fitText(c, name, x, base + 28, 23, col, 172); if (val) fitText(c, val, x, base - v * sc - 20, 24, col, 130);
    });
    line(c, 400, base - 4 * sc, 900, base - 4 * sc, rgba(w, 0.55), 2.5, true);
    bar(460, 4, tr('原來', 'before'), tr('1 倍', '1×'), w, 1);
    const pk = 4 + qh(u);
    bar(640, pk, tr('加酸瞬間', 'just after acid'), pk > 13.7 ? tr('約 3.5 倍', '~3.5×') : '', b, seg(u, QD[0] + HIT - 0.1, QD[0] + HIT + 0.3));
    const on = seg(u, 4, 4.5);
    withA(c, on, () => { box(c, 760, base - 13.8 * sc, 120, 13.8 * sc, rgba(b, 0.6), null, 6, 2); line(c, 702, base - 13.8 * sc, 758, base - 13.8 * sc, rgba(b, 0.6), 2, true); });
    bar(820, S.H, tr('移動後', 'after shift'), S.x > 1.95 ? tr('約 2.5 倍', '~2.5×') : '', o, on);
    if (S.x > 0.05) vec(c, 902, base - 13.8 * sc, 902, base - S.H * sc, o, 5);
  }
  mount('conc', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
