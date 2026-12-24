/* hs_chem_02 Animation: 莫耳、原子量、分子量與莫耳質量 (cvs-mole, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, beaker, mount} = window.C01;

  const NA = '6×10²³';
  const TAU = Math.PI * 2;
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
    fitText(c, title, 480, 48, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* 原子：H 青、O 橘、C 灰，整支動畫同色 */
  const ATOM = {H: [b, 19], C: [d, 25], O: [o, 28]};
  function atom(c, el, x, z, scale = 1, label = true) {
    const [col, r] = ATOM[el];
    ball(c, x, z, r * scale, col, label ? el : '');
  }

  function water(c, x, z, scale = 1, label = false) {
    atom(c, 'H', x - 31 * scale, z + 24 * scale, scale, label);
    atom(c, 'H', x + 31 * scale, z + 24 * scale, scale, label);
    atom(c, 'O', x, z, scale, label);
  }

  function co2(c, x, z, scale = 1, label = false) {
    atom(c, 'O', x - 46 * scale, z, scale, label);
    atom(c, 'O', x + 46 * scale, z, scale, label);
    atom(c, 'C', x, z, scale, label);
  }

  function egg(c, x, z) {
    c.save();
    c.beginPath();
    c.moveTo(x, z - 27);
    c.bezierCurveTo(x + 15, z - 27, x + 22, z - 4, x + 22, z + 5);
    c.bezierCurveTo(x + 22, z + 29, x - 22, z + 29, x - 22, z + 5);
    c.bezierCurveTo(x - 22, z - 4, x - 15, z - 27, x, z - 27);
    const gr = c.createRadialGradient(x - 7, z - 9, 2, x, z, 30);
    gr.addColorStop(0, '#fffaf0');
    gr.addColorStop(1, '#d9b48c');
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = '#b98f66';
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }

  /* ── 1 一打與一莫耳 ── */
  function dozen(c, p) {
    fitText(c, tr('雞蛋：用「打」來數', 'Eggs: count by the dozen'), 250, 106, 25, w, 410);
    fitText(c, tr('粒子：用「莫耳」來數', 'Particles: count by the mole'), 710, 106, 25, w, 410);
    line(c, 480, 92, 480, 442, rgba(d, 0.28), 2);

    /* 蛋盒 2 × 6，蛋一顆一顆落入 */
    const q = phase(p, 0.03, 0.44);
    let count = 0;
    box(c, 62, 206, 376, 148, '#8d7a5c', '#4a4030', 14, 3);
    for (let i = 0; i < 12; i++) {
      const x = 100 + (i % 6) * 60, z = 246 + Math.floor(i / 6) * 68;
      c.beginPath();
      c.ellipse(x, z + 6, 26, 25, 0, 0, TAU);
      c.fillStyle = '#332c21';
      c.fill();
    }
    for (let i = 0; i < 12; i++) {
      const f = clamp((q * 13.5 - i) / 1.5);
      if (f <= 0) continue;
      if (f >= 1) count++;
      const x = 100 + (i % 6) * 60, z = 246 + Math.floor(i / 6) * 68;
      withAlpha(c, f * 5, () => egg(c, x, lerp(156, z, f * f)));
    }
    box(c, 90, 382, 320, 54, count === 12 ? y : d);
    fitText(c, count === 12 ? tr('12 顆 ＝ 1 打', '12 eggs = 1 dozen') : tr(count + ' 顆', count + (count === 1 ? ' egg' : ' eggs')),
      250, 410, 27, count === 12 ? y : w, 300);

    /* 粒子流入「1 莫耳」的容器：圖中粒子只是示意 */
    const r = phase(p, 0.46, 0.88);
    const L = 562, T = 206, WD = 296, HT = 148;
    box(c, L, T, WD, HT, null, '#13352e', 12);
    const N = 420, cols = 30;
    for (let i = 0; i < N; i++) {
      const f = clamp((r * 1.18 - (i / N)) / 0.18);
      if (f <= 0) continue;
      const cx = i % cols, rz = Math.floor(i / cols);
      const X = L + 12 + cx * 9.4 + (rz % 2) * 3, Z = T + HT - 10 - rz * 9.4;
      const sx = 710 + (W5.hash(i) - 0.5) * 60;
      dot(c, lerp(sx, X, ease(f)), lerp(150, Z, f * f), i % 3 ? b : g, 3.2);
    }
    c.save();
    c.beginPath();
    c.moveTo(L, T - 14);
    c.lineTo(L, T + HT);
    c.lineTo(L + WD, T + HT);
    c.lineTo(L + WD, T - 14);
    c.strokeStyle = w;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
    const full = r >= 1;
    if (r <= 0) fitText(c, tr('粒子太小，無法一顆一顆數', 'Too tiny to count singly'), 710, 280, 23, d, 284);
    box(c, 550, 382, 320, 54, full ? y : d);
    fitText(c, full ? tr(NA + ' 個 ＝ 1 莫耳', NA + ' = 1 mole') : tr('很多很多個…', 'So many...'), 710, 410, 27, full ? y : w, 300);
  }

  /* ── 2 相對質量天平：一塊砝碼＝C-12 質量的 1/12 ── */
  function balance(c, cx, el, mass, q, appear) {
    const placed = q * mass;
    const n = Math.floor(placed + 1e-6);
    const tilt = -0.17 * (1 - ease(placed / mass)) * appear;   /* 負＝左盤下沉 */
    const pz = 206, arm = 92;
    const dx = Math.cos(tilt) * arm, dz = Math.sin(tilt) * arm;
    const Lx = cx - dx, Lz = pz - dz, Rx = cx + dx, Rz = pz + dz;

    line(c, cx, pz, cx, 372, d, 6);
    box(c, cx - 48, 370, 96, 12, d, '#284a3f', 5, 2);
    line(c, Lx, Lz, Rx, Rz, w, 5);
    dot(c, cx, pz, y, 7);
    const drop = 112;
    [[Lx, Lz], [Rx, Rz]].forEach(([x, z]) => {
      line(c, x, z, x - 40, z + drop, rgba(d, 0.8), 1.8);
      line(c, x, z, x + 40, z + drop, rgba(d, 0.8), 1.8);
      c.save();
      c.beginPath();
      c.moveTo(x - 45, z + drop);
      c.quadraticCurveTo(x, z + drop + 22, x + 45, z + drop);
      c.closePath();
      c.fillStyle = '#284a3f';
      c.fill();
      c.strokeStyle = w;
      c.lineWidth = 2.2;
      c.stroke();
      c.restore();
    });
    const rad = ATOM[el][1];
    withAlpha(c, appear, () => atom(c, el, Lx, lerp(Lz + drop - rad - 40, Lz + drop - rad, appear)));
    for (let i = 0; i < Math.ceil(placed - 1e-6); i++) {
      const f = ease(clamp(placed - i));
      const inRow = Math.min(4, mass), col = i % 4, rw = Math.floor(i / 4);
      const X = Rx - (inRow * 15) / 2 + col * 15, Z = Rz + drop - 15 - rw * 15;
      withAlpha(c, f * 3, () => box(c, X + 1, lerp(Z - 34, Z, f), 13, 13, '#fff3b0', y, 2, 1.2));
    }
    return n;
  }

  function relative(c, p) {
    const items = [
      {cx: 168, el: 'H', m: 1, zh: '氫 H', en: 'Hydrogen H', a: [0.44, 0.49], q: [0.49, 0.56]},
      {cx: 480, el: 'C', m: 12, zh: '碳 C-12（標準）', en: 'C-12 (standard)', a: [0.02, 0.08], q: [0.08, 0.41]},
      {cx: 792, el: 'O', m: 16, zh: '氧 O', en: 'Oxygen O', a: [0.56, 0.61], q: [0.61, 0.89]}
    ];
    box(c, 332, 134, 296, 316, rgba(y, 0.55), '#132f27', 14, 2);
    fitText(c, tr('黃色砝碼 1 塊 ＝ C-12 原子質量的 1/12', '1 yellow block = 1/12 the mass of a C-12 atom'), 480, 102, 24, y, 880);
    items.forEach(it => {
      fitText(c, tr(it.zh, it.en), it.cx, 164, 25, w, 272);
      const q = phase(p, it.q[0], it.q[1]);
      const n = balance(c, it.cx, it.el, it.m, q, ease(phase(p, it.a[0], it.a[1])));
      const done = q >= 1;
      fitText(c, done ? it.el + ' ＝ ' + it.m : tr(n + ' 塊', n + (n === 1 ? ' block' : ' blocks')), it.cx, 418, done ? 34 : 25, done ? y : d, 250);
    });
  }

  /* ── 3 分子量＝原子量相加：原子由分子飛到算式上方 ── */
  /* 遠的原子先飛，途中不會穿過已就位的原子 */
  function formulaRow(c, q, top, name, drawMol, atoms, terms, total, col) {
    box(c, 40, top, 880, 168, rgba(d, 0.4), '#132f27', 14, 2);
    drawMol();
    fitText(c, name, 150, top + 140, 26, w, 200);
    vec(c, 258, top + 70, 306, top + 70, d, 3);
    atoms.forEach((a, i) => {
      const f = ease(phase(q, 0.06 + i * 0.13, 0.3 + i * 0.13));
      if (f <= 0) return;
      const lift = Math.sin(f * Math.PI) * 22;
      const X = lerp(a.x0, a.x1, f);
      atom(c, a.el, X, lerp(a.z0, top + 60, f) - lift, 1, X > 250);   /* 離開分子後才寫元素符號，避免疊字 */
    });
    const tq = ease(phase(q, 0.5, 0.68)), rq = ease(phase(q, 0.74, 0.96));
    withAlpha(c, tq, () => {
      terms.forEach(t => fitText(c, t.s, t.x, lerp(top + 104, top + 128, tq), 30, t.col, 150));
      fitText(c, '＋', 500, top + 128, 30, w, 50);
    });
    withAlpha(c, rq, () => {
      fitText(c, '＝', 712, top + 84, 34, w, 60);
      const bw = lerp(60, 128, rq);
      box(c, 822 - bw / 2, top + 46, bw, 76, col, '#13352e', 12, 3);
      fitText(c, String(total), 822, top + 86, 42, col, 110);
    });
  }

  function molecular(c, p) {
    const A = 88, B = 276;
    formulaRow(c, phase(p, 0.02, 0.46), A, tr('水 H₂O', 'Water H₂O'), () => water(c, 150, A + 50, 1, true),
      [{el: 'O', x0: 150, z0: A + 50, x1: 600}, {el: 'H', x0: 181, z0: A + 74, x1: 422}, {el: 'H', x0: 119, z0: A + 74, x1: 372}],
      [{s: '1×2', x: 397, col: b}, {s: '16', x: 600, col: o}], 18, y);
    formulaRow(c, phase(p, 0.46, 0.9), B, tr('二氧化碳 CO₂', 'Carbon dioxide'), () => co2(c, 150, B + 62, 1, true),
      [{el: 'O', x0: 196, z0: B + 62, x1: 632}, {el: 'O', x0: 104, z0: B + 62, x1: 568}, {el: 'C', x0: 150, z0: B + 62, x1: 397}],
      [{s: '12', x: 397, col: w}, {s: '16×2', x: 600, col: o}], 44, y);
  }

  /* ── 4 莫耳質量：每放入 1×10²³ 個水分子，秤多 3 g ── */
  function molar(c, p) {
    const q = phase(p, 0.06, 0.66);
    const flow = q * 19.2;                       /* 18 個示意分子依序落下 */
    const landed = clamp((flow - 1.2) / 18);
    const n = Math.floor(landed * 6 + 1e-6);
    const cx = 250, bx = 170, bz = 190, bw = 160, bh = 150;

    fitText(c, tr('放入水分子', 'Water molecules added'), cx, 98, 24, w, 400);
    fitText(c, n ? tr(n + '×10²³ 個', n + '×10²³') : tr('0 個', '0'), cx, 134, 30, b, 400);

    const fill = 0.62 * landed;
    const surf = bz + bh - bh * fill;
    /* 分子落到液面即併入水中；第 18 個落下時剛好 6×10²³ */
    for (let i = 0; i < 18; i++) {
      const g2 = clamp((flow - i) / 2.2);
      if (g2 <= 0 || g2 >= 1) continue;
      const x = cx + (W5.hash(i + 3) - 0.5) * 90;
      withAlpha(c, Math.min(1, g2 * 6, (1 - g2) * 6), () => water(c, x, lerp(166, surf - 8, g2 * g2), 0.36));
    }
    beaker(c, bx, bz, bw, bh, fill, b);

    /* 電子秤（已扣除燒杯） */
    box(c, 150, 342, 200, 10, d, '#284a3f', 4, 2);
    box(c, 120, 352, 260, 98, b, '#13352e', 12, 2.5);
    box(c, 160, 362, 180, 46, g, '#0b1a15', 6, 2);
    fitText(c, n * 3 + ' g', 250, 387, 32, n === 6 ? y : g, 160);
    fitText(c, tr('已扣除燒杯質量', 'Beaker mass removed'), 250, 430, 22, d, 246);

    /* 右側：由分子量到莫耳質量 */
    const r = ease(phase(p, 0.68, 0.86));
    line(c, 480, 92, 480, 442, rgba(d, 0.28), 2);
    box(c, 520, 96, 400, 132, rgba(o, 0.8), '#132f27', 14, 2.5);
    water(c, 590, 146, 1);
    fitText(c, tr('1 個水分子', '1 water molecule'), 780, 134, 24, w, 260);
    fitText(c, tr('分子量 18', 'Molecular mass 18'), 780, 184, 28, o, 264);
    if (r > 0.01) vec(c, 720, 236, 720, lerp(240, 284, r), y, 5);
    withAlpha(c, r, () => {
      fitText(c, tr('數字相同', 'Same number'), 742, 260, 23, y, 176, 'left');
      const z = lerp(270, 292, r);
      box(c, 520, z, 400, 146, y, '#132f27', 14, 3);
      beaker(c, 556, z + 34, 72, 78, 0.62, b);
      fitText(c, tr('1 莫耳水分子', '1 mole of water'), 780, z + 42, 24, w, 260);
      fitText(c, tr('莫耳質量 18 g/mol', 'Molar mass 18 g/mol'), 780, z + 98, 28, y, 264);
    });
  }

  /* ── 5 換算路線圖 ── */
  function route(c, p) {
    const q1 = ease(phase(p, 0.08, 0.26)), q2 = ease(phase(p, 0.34, 0.52));
    const r = phase(p, 0.6, 0.9);
    const on2 = ease(phase(p, 0.24, 0.31)), on3 = ease(phase(p, 0.5, 0.57));
    const Z = 88, HT = 200;
    const nodes = [
      {x: 40, t: tr('質量', 'Mass'), v: '36 g', col: b, a: 1},
      {x: 390, t: tr('莫耳數', 'Moles'), v: '2 mol', col: y, a: on2},
      {x: 740, t: tr('粒子數', 'Particles'), v: tr('1.2×10²⁴ 個', '1.2×10²⁴'), col: g, a: on3}
    ];
    nodes.forEach((e, i) => {
      box(c, e.x, Z, 180, HT, rgba(e.col, 0.35 + 0.65 * e.a), '#132f27', 14, 3);
      fitText(c, e.t, e.x + 90, Z + 28, 26, w, 160);
      withAlpha(c, e.a, () => {
        const x = e.x + 90;
        if (i === 0) beaker(c, x - 38, Z + 62, 76, 80, 0.8, b);
        if (i === 1) [-38, 38].forEach(k => {
          const X = x + k * 1.05, up = 18 * (1 - e.a);
          box(c, X - 36, Z + 72 - up, 72, 62, y, '#3a3a20', 12, 2.5);
          fitText(c, '1 mol', X, Z + 104 - up, 22, y, 66);
        });
        if (i === 2) for (let j = 0; j < 84; j++) {
          const X = x - 66 + (j % 14) * 10.2, Y = Z + 74 + Math.floor(j / 14) * 11;
          dot(c, lerp(x, X, e.a), lerp(Z + 102, Y, e.a), j % 3 ? b : g, 3.4);
        }
        fitText(c, e.v, x, Z + 172, 28, e.col, 166);
      });
    });
    [[220, q1, tr('÷ 莫耳質量', '÷ molar mass'), '÷ 18 g/mol'], [570, q2, tr('× 每莫耳個數', '× no./mole'), '× ' + NA]].forEach(([x, q, s, v]) => {
      fitText(c, s, x + 85, Z + 62, 23, w, 160);
      line(c, x + 10, Z + 100, x + 160, Z + 100, rgba(d, 0.35), 4);
      vec(c, x + 10, Z + 100, lerp(x + 10, x + 162, q), Z + 100, o, 6);
      if (q > 0 && q < 1) dot(c, lerp(x + 10, x + 162, q), Z + 100, y, 9);
      withAlpha(c, q * 2, () => fitText(c, v, x + 85, Z + 138, 25, o, 160));
    });

    /* 一個水分子的質量 */
    const a = ease(phase(r, 0, 0.18)), m = ease(phase(r, 0.18, 0.62)), e = ease(phase(r, 0.66, 1));
    withAlpha(c, a, () => {
      box(c, 40, 308, 880, 140, rgba(o, 0.8), '#132f27', 14, 2.5);
      beaker(c, 68, 340, 76, 80, 0.4, b);   /* 18 g，水量是上方 36 g 的一半 */
      vec(c, 156, 384, lerp(156, 212, m), 384, d, 3);
      if (m > 0) water(c, lerp(106, 270, m), lerp(402, 370, m), lerp(0.12, 1, m));
      fitText(c, tr('一個水分子有多重？', 'Mass of one water molecule?'), 620, 340, 25, w, 540);
      withAlpha(c, m, () => fitText(c, '18 g ÷ (' + NA + ')', 520, 402, 29, o, 300));
      withAlpha(c, e, () => fitText(c, '＝ 3×10⁻²³ g', lerp(724, 748, e), 402, 32, y, 260));
    });
  }

  const SCENES = [dozen, relative, molecular, molar, route];

  mount('mole', (c, {n, p}) => {
    const titles = [
      tr('一打與一莫耳：都是計數的單位', 'A Dozen and a Mole: Both Are Counting Units'),
      tr('原子量是相對質量：以 C-12 ＝ 12 為標準', 'Atomic Mass Is Relative: C-12 = 12 Is the Standard'),
      tr('分子量 ＝ 各原子的原子量相加', 'Molecular Mass = Sum of the Atomic Masses'),
      tr('莫耳質量：1 莫耳水分子放上秤', 'Molar Mass: Weigh 1 Mole of Water Molecules'),
      tr('換算路線圖：質量 → 莫耳數 → 粒子數', 'Conversion Map: Mass → Moles → Particles')
    ];
    const footers = [
      tr('1 莫耳（mol）＝ ' + NA + ' 個粒子（圖中粒子數為示意）', '1 mole (mol) = ' + NA + ' particles (dots shown are symbolic)'),
      tr('原子量是比較出來的數字，沒有單位：H ＝ 1、C ＝ 12、O ＝ 16', 'Atomic mass is a ratio with no unit: H = 1, C = 12, O = 16'),
      tr('H₂O ＝ 1×2 ＋ 16 ＝ 18；CO₂ ＝ 12 ＋ 16×2 ＝ 44', 'H₂O = 1×2 + 16 = 18;  CO₂ = 12 + 16×2 = 44'),
      tr(NA + ' 個水分子的質量 ＝ 18 g', NA + ' water molecules have a mass of 18 g'),
      tr('36 g 水 ＝ 2 mol ＝ 1.2×10²⁴ 個水分子', '36 g of water = 2 mol = 1.2×10²⁴ molecules')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, [8, 9, 8, 8, 9]);
})();
