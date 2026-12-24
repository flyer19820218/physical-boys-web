/* hs_chem_02 Animation: 2H₂ + O₂ → 2H₂O 係數比與質量比 (cvs-coef, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, mount} = window.C01;

  const NA = '6×10²³';
  const PANEL = '#132f27';
  const ease = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };

  function withAlpha(c, a, fn) {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }

  function frame(c, title, footer) {
    fitText(c, title, 480, 48, 30, w, 760);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* 原子：H 青、O 橘（與 mole 動畫同色）；分子一律畫成球棍 */
  const R = {H: 19, O: 28};
  const atom = (c, el, x, z, k = 1, label = true) => ball(c, x, z, R[el] * k, el === 'H' ? b : o, label ? el : '');
  const MOL = {
    H2: [['H', -25, 0], ['H', 25, 0]],
    O2: [['O', -36, 0], ['O', 36, 0]],
    H2O: [['O', 0, 0], ['H', -46, 36], ['H', 46, 36]]
  };
  function molecule(c, type, x, z, k = 1, label = true) {
    const m = MOL[type];
    m.slice(1).forEach(a => line(c, x + m[0][1] * k, z + m[0][2] * k, x + a[1] * k, z + a[2] * k, w, 6 * k));
    m.forEach(a => atom(c, a[0], x + a[1] * k, z + a[2] * k, k, label));
  }

  /* ── 1 分子重組：同一批 6 個原子，舊鍵斷開、換夥伴 ── */
  const K = 1.15;
  /* a 起點、m 斷鍵後、e 終點；arc 為途中繞開其他原子的高度 */
  const ATOMS = [
    {el: 'H', a: [131, 170], m: [385, 208], e: [677, 211], arc: 0},
    {el: 'H', a: [189, 170], m: [595, 208], e: [783, 211], arc: -66},
    {el: 'H', a: [131, 300], m: [385, 338], e: [677, 341], arc: 0},
    {el: 'H', a: [189, 300], m: [595, 338], e: [783, 341], arc: 30},
    {el: 'O', a: [319, 235], m: [490, 160], e: [730, 170], arc: 0},
    {el: 'O', a: [401, 235], m: [490, 290], e: [730, 300], arc: 0}
  ];
  const OLD = [[0, 1], [2, 3], [4, 5]];
  const NEW = [[4, 0], [4, 1], [5, 2], [5, 3]];

  function rearrange(c, p) {
    const near = ease(phase(p, 0.02, 0.2)), brk = phase(p, 0.22, 0.5), join = ease(phase(p, 0.56, 0.82));
    const q = ease(brk);
    const pos = ATOMS.map(t => {
      const sx = t.a[0] + 30 * near;
      return [
        lerp(lerp(sx, t.m[0], q), t.e[0], join),
        lerp(lerp(t.a[1], t.m[1], q), t.e[1], join) + Math.sin(q * Math.PI) * t.arc
      ];
    });
    const bond = (list, a, col) => withAlpha(c, a, () =>
      list.forEach(([i, j]) => line(c, pos[i][0], pos[i][1], pos[j][0], pos[j][1], col, 7)));
    bond(OLD, 1 - brk * 5, brk > 0 ? o : w);
    bond(NEW, phase(p, 0.76, 0.84), y);
    ATOMS.forEach((t, i) => atom(c, t.el, pos[i][0], pos[i][1], K));

    const st = p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.84 ? 2 : 3;
    const cap = [
      tr('反應前的分子', 'Molecules before'),
      tr('舊的鍵斷開', 'Old bonds break'),
      tr('原子重新組合', 'Atoms regroup'),
      tr('新的鍵形成', 'New bonds formed')
    ][st];
    box(c, 40, 396, 270, 54, st === 1 ? o : y, PANEL, 12);
    fitText(c, cap, 175, 424, 25, st === 1 ? o : y, 250);
    const lit = st === 0 ? 0 : st === 3 ? 2 : 1;
    fitText(c, '2H₂ ＋ O₂', 480, 424, 32, lit === 2 ? d : w, 220);
    vec(c, 600, 424, 666, 424, lit ? o : d, 5);
    fitText(c, '2H₂O', 760, 424, 32, lit === 2 ? y : d, 160);
  }

  /* ── 2 原子守恆：把兩邊的原子逐一排進計數格 ── */
  function conserve(c, p) {
    const sides = [
      {L: 40, t: tr('反應前：2H₂ ＋ O₂', 'Before: 2H₂ + O₂'), q: phase(p, 0.04, 0.4), mols: [['H2', 70, 180], ['H2', 180, 180], ['O2', 322, 180]]},
      {L: 510, t: tr('反應後：2H₂O', 'After: 2H₂O'), q: phase(p, 0.42, 0.78), mols: [['H2O', 110, 164], ['H2O', 300, 164]]}
    ];
    sides.forEach(({L, t, q, mols}) => {
      box(c, L, 84, 410, 366, rgba(d, 0.4), PANEL, 14, 2);
      fitText(c, t, L + 205, 112, 26, w, 370);
      line(c, L + 20, 238, L + 390, 238, rgba(d, 0.3), 2);
      mols.forEach(m => molecule(c, m[0], L + m[1], m[2]));
      const slot = {H: i => [L + 46 + i * 58, 294], O: i => [L + 56 + i * 76, 392]};
      for (const el of ['H', 'O']) for (let i = 0; i < (el === 'H' ? 4 : 2); i++) {
        const [X, Z] = slot[el](i);
        c.beginPath();
        c.arc(X, Z, R[el] + 3, 0, Math.PI * 2);
        c.strokeStyle = rgba(d, 0.5);
        c.lineWidth = 2;
        c.stroke();
      }
      const list = [];
      mols.forEach(m => MOL[m[0]].forEach(a => list.push([a[0], L + m[1] + a[1], m[2] + a[2]])));
      const seen = {H: 0, O: 0}, got = {H: 0, O: 0};
      /* 先數 O 再數 H：O 往下飛時 H 格還是空的，不會蓋住已排好的 H */
      list.sort((A, B) => (A[0] > B[0] ? -1 : A[0] < B[0] ? 1 : A[1] - B[1])).forEach((a, i) => {
        const el = a[0], [X, Z] = slot[el](seen[el]++);
        const f = ease(clamp(q * 7.2 - i * 1.15));
        if (f <= 0) return;
        if (f >= 1) got[el]++;
        atom(c, el, lerp(a[1], X, 1 - (1 - f) * (1 - f)), lerp(a[2], Z, f));
      });
      fitText(c, tr('H：' + got.H + ' 個', 'H: ' + got.H), L + 334, 294, 30, got.H === 4 ? b : d, 136);
      fitText(c, tr('O：' + got.O + ' 個', 'O: ' + got.O), L + 334, 392, 30, got.O === 2 ? o : d, 136);
    });
    const e = ease(phase(p, 0.8, 0.9));
    withAlpha(c, e, () => [294, 392].forEach(z => fitText(c, '＝', 480, lerp(z - 24, z, e), 42, y, 56)));
  }

  /* ── 3 係數比＝粒子數比＝莫耳數比 ── */
  const COLS = [
    {x: 370, type: 'H2', n: 2, col: b, k: 0.78, dz: 0},
    {x: 590, type: 'O2', n: 1, col: o, k: 0.78, dz: 0},
    {x: 810, type: 'H2O', n: 2, col: g, k: 0.62, dz: -11}
  ];
  function ratio(c, p) {
    const q1 = phase(p, 0.02, 0.24), q2 = phase(p, 0.28, 0.6), q3 = phase(p, 0.64, 0.88);
    const rows = [[122, 96], [230, 112], [354, 96]];
    const names = [tr('分子數', 'Molecules'), tr('都乘 ' + NA, 'All × ' + NA), tr('莫耳數', 'Moles')];
    const on = [1, q2 > 0 ? 1 : 0.35, q3 > 0 ? 1 : 0.35];
    rows.forEach(([z, h], i) => {
      withAlpha(c, on[i], () => fitText(c, names[i], 145, z + h / 2, 27, i === 1 ? o : w, 220));
      COLS.forEach(t => box(c, t.x - 90, z, 180, h, rgba(t.col, i === 1 ? 0.35 : 0.7), PANEL, 12, 2));
    });
    vec(c, 145, 202, 145, lerp(202, 254, clamp(q2 * 5)), o, 4);
    vec(c, 145, 318, 145, lerp(318, 370, clamp(q3 * 5)), o, 4);
    ['2H₂', 'O₂', '2H₂O'].forEach((s, i) => fitText(c, s, COLS[i].x, 98, 30, COLS[i].col, 170));
    fitText(c, '＋', 480, 98, 28, w, 40);
    vec(c, 682, 98, 718, 98, w, 4);

    COLS.forEach((t, j) => {
      const at = i => t.x + (i - (t.n - 1) / 2) * 88;
      for (let i = 0; i < t.n; i++) {
        const f = ease(clamp(q1 * 5 - j - i * 0.6));
        withAlpha(c, f * 2, () => molecule(c, t.type, at(i), 156 + t.dz, t.k * lerp(0.3, 1, f), false));
      }
      withAlpha(c, clamp(q1 * 5 - j - 0.8), () => fitText(c, tr(t.n + ' 個', String(t.n)), t.x, 200, 25, w, 120));

      /* 每 1 莫耳以 60 個小點示意；點由上方分子散出 */
      const cols = 10 * t.n;
      for (let i = 0; i < 60 * t.n; i++) {
        const cc = i % cols, rr = Math.floor(i / cols);
        const f = ease(clamp(q2 * 1.7 - W5.hash(i + 7 * j) * 0.7));
        if (f <= 0) continue;
        dot(c, lerp(at(Math.floor(cc / 10)), t.x + (cc - (cols - 1) / 2) * 8.2, f), lerp(238, 246 + rr * 9, f), t.col, 3);
      }
      withAlpha(c, phase(q2, 0.8, 1), () =>
        fitText(c, tr(t.n * 6 + '×10²³ 個', t.n * 6 + '×10²³'), t.x, 322, 25, w, 168));

      for (let i = 0; i < t.n; i++) {
        const f = ease(clamp(q3 * 3.2 - j * 0.7 - i * 0.5));
        const X = t.x + (i - (t.n - 1) / 2) * 82, Z = lerp(392, 366, f);
        withAlpha(c, f * 1.5, () => {
          box(c, X - 37, Z, 74, 34, t.col, '#28493f', 8, 2);
          fitText(c, '1 mol', X, Z + 18, 22, w, 68);
        });
      }
      withAlpha(c, phase(q3, 0.8, 1), () => fitText(c, t.n + ' mol', t.x, 427, 28, y, 150));
    });
    withAlpha(c, phase(q1, 0.85, 1), () => [480, 700].forEach(x => fitText(c, '：', x, 200, 28, y, 40)));
    withAlpha(c, phase(q3, 0.8, 1), () => [480, 700].forEach(x => fitText(c, '：', x, 427, 28, y, 40)));
  }

  /* 質量方塊：1 格＝4 g；水的 9 格保留來源顏色（1 格來自 H₂、8 格來自 O₂） */
  const block = (c, x, z, bw, bh, col) => box(c, x + 1, z, bw - 2, bh, col, rgba(col, 0.38), 4, 2);

  /* ── 4 質量比 ── */
  function massRatio(c, p) {
    const rows = [
      {f: 'H₂', type: 'H2', k: 0.8, s: '2 mol × 2 g/mol', n: 1, col: b, q: phase(p, 0.03, 0.18)},
      {f: 'O₂', type: 'O2', k: 0.8, s: '1 mol × 32 g/mol', n: 8, col: o, q: phase(p, 0.2, 0.48)},
      {f: 'H₂O', type: 'H2O', k: 0.7, s: '2 mol × 18 g/mol', n: 9, col: g, q: phase(p, 0.52, 0.82)}
    ];
    const X0 = 556, BW = 33, zz = i => 88 + i * 123;
    const share = ease(phase(p, 0.84, 0.92));
    rows.forEach((r, i) => box(c, 40, zz(i), 880, 114, rgba(r.col, r.q > 0 ? 0.8 : 0.3), PANEL, 14, 2.5));
    rows.forEach((r, i) => {
      const z = zz(i), mid = z + 57;
      molecule(c, r.type, 105, z + (i === 2 ? 32 : 40), r.k, false);
      fitText(c, r.f, 105, z + 90, 27, r.col, 110);
      withAlpha(c, r.q * 6, () => fitText(c, r.s, 290, mid, 27, w, 230));
      let landed = 0;
      for (let k = 0; k < r.n; k++) {
        const f = ease(clamp(r.q * (r.n + 1.5) - 0.8 - k));
        if (f > 0.98) landed++;
        if (f <= 0) continue;
        const x = X0 + k * BW, Z = z + 33;
        if (i < 2) withAlpha(c, f * 2, () => block(c, lerp(Math.min(x + 150, 875), x, f), Z, BW, 48, r.col));
        else {
          const from = k ? 1 : 0;
          block(c, lerp(X0 + (k ? k - 1 : 0) * BW, x, f), lerp(zz(from) + 33, Z, f), BW, 48, k ? o : b);
        }
      }
      withAlpha(c, r.q * 6, () => fitText(c, '＝ ' + landed * 4 + ' g', 478, mid, 32, landed === r.n ? y : d, 130));
      withAlpha(c, share, () => fitText(c, String(r.n), lerp(870, 888, share), mid, 38, y, 50));
    });
    withAlpha(c, rows[0].q * 5 - 4, () => fitText(c, tr('1 格 ＝ 4 g', '1 block = 4 g'), 612, zz(0) + 57, 24, d, 230, 'left'));
  }

  /* ── 5 按比例放大：同樣的一份再來一份 ── */
  function scaleUp(c, p) {
    const copy = ease(phase(p, 0.1, 0.32)), sum = phase(p, 0.42, 0.8), res = ease(phase(p, 0.8, 0.92));
    const C = [
      {x: 285, wd: 140, f: 'H₂', n: 1, g: 4, mol: 2, col: b},
      {x: 500, wd: 220, f: 'O₂', n: 8, g: 32, mol: 1, col: o},
      {x: 795, wd: 250, f: 'H₂O', n: 9, g: 36, mol: 2, col: g}
    ];
    const BW = 23, BH = 28;
    const bx = (t, k) => t.x + (k - t.n / 2) * BW;
    const colOf = (t, k) => t.n === 9 ? (k ? o : b) : t.col;
    const signs = z => {
      fitText(c, '＋', 372, z, 30, w, 34);
      vec(c, 622, z, 660, z, w, 4);
    };
    const set = (z, name, a = 1) => {       /* a：份名與＋、→ 的透明度，複製途中先隱藏以免疊字 */
      withAlpha(c, a, () => fitText(c, name, 118, z + 44, 27, w, 160));
      C.forEach(t => {
        box(c, t.x - t.wd / 2, z, t.wd, 88, rgba(t.col, 0.6), PANEL, 12, 2);
        for (let k = 0; k < t.n; k++) block(c, bx(t, k), z + 12, BW, BH, colOf(t, k));
        fitText(c, t.g + ' g ' + t.f, t.x, z + 65, 26, w, t.wd - 14);
      });
      withAlpha(c, a, () => signs(z + 44));
    };
    withAlpha(c, copy * 3, () => set(lerp(86, 184, copy), tr('第 2 份', 'Batch 2'), phase(copy, 0.6, 1)));
    set(86, tr('第 1 份', 'Batch 1'));

    /* 合計 */
    withAlpha(c, clamp(sum * 6), () => {
      box(c, 40, 290, 880, 160, y, '#1a3a30', 14, 3);
      fitText(c, tr('兩份合計', 'Total'), 122, 346, 27, w, 150);
      fitText(c, '× 2', 122, 396, 34, y, 150);
      signs(370);
    });
    c.save();                    /* 方塊由合計框上緣落入，不蓋到上方兩份的文字 */
    c.beginPath();
    c.rect(42, 292, 876, 156);
    c.clip();
    C.forEach((t, j) => {
      for (let r = 0; r < 2; r++) for (let k = 0; k < t.n; k++) {
        const f = ease(clamp(sum * 3.4 - j * 0.75 - k * 0.07 - (1 - r) * 0.25));
        if (f <= 0) continue;
        block(c, bx(t, k), lerp(240, 302 + r * 31, f), BW, BH, colOf(t, k));
      }
      withAlpha(c, res, () => {
        fitText(c, t.g * 2 + ' g ' + t.f, t.x, lerp(376, 388, res), 32, y, t.wd - 6);
        fitText(c, t.mol * 2 + ' mol', t.x, lerp(414, 426, res), 25, w, t.wd - 10);
      });
    });
    c.restore();
  }

  const SCENES = [rearrange, conserve, ratio, massRatio, scaleUp];

  mount('coef', (c, {n, p}) => {
    const titles = [
      tr('化學反應：原子重新組合', 'A Reaction Rearranges Atoms'),
      tr('原子守恆：數一數兩邊的原子', 'Atoms Are Conserved: Count Both Sides'),
      tr('係數比 ＝ 分子數比 ＝ 莫耳數比', 'Coefficients = Molecule Ratio = Mole Ratio'),
      tr('質量比：莫耳數 × 莫耳質量', 'Mass Ratio: Moles × Molar Mass'),
      tr('按比例放大：每種質量都變 2 倍', 'Scale Up: Double Every Mass')
    ];
    const footers = [
      tr('分子改變了，原子的種類和數目都沒有變（過程為示意）', 'Molecules change; atoms do not (process simplified)'),
      tr('反應前後都是 H 4 個、O 2 個，所以總質量不變', 'Both sides have 4 H and 2 O, so total mass is unchanged'),
      tr('H₂：O₂：H₂O ＝ 2：1：2（小點數量為示意）', 'H₂ : O₂ : H₂O = 2 : 1 : 2 (dots are symbolic)'),
      tr('質量比 4：32：36 ＝ 1：8：9，不等於係數比 2：1：2', 'Mass 4 : 32 : 36 = 1 : 8 : 9, not the coefficients 2 : 1 : 2'),
      tr('8 g H₂ ＋ 64 g O₂ → 72 g H₂O，質量比仍是 1：8：9', '8 g H₂ + 64 g O₂ → 72 g H₂O; still 1 : 8 : 9')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, [8, 8, 9, 9, 8]);
})();
