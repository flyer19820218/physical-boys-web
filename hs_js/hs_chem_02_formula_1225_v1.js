/* hs_chem_02 Animation: 百分組成、實驗式、分子式與結晶水 (cvs-formula, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, mount} = window.C01;

  const TAU = Math.PI * 2, INK = '#0d201a', PANEL = '#132f27';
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

  /* 原子顏色與 cvs-mole 相同：H 青、O 橘、C 灰 */
  const ATOM = {H: [b, 19], C: [d, 25], O: [o, 28]};
  function atom(c, el, x, z, scale = 1, label = true) {
    const [col, r] = ATOM[el];
    ball(c, x, z, r * scale, col, label ? el : '');
  }

  function water(c, x, z, scale = 1) {
    atom(c, 'H', x - 31 * scale, z + 24 * scale, scale, false);
    atom(c, 'H', x + 31 * scale, z + 24 * scale, scale, false);
    atom(c, 'O', x, z, scale, false);
  }

  /* 一組 CH₂O 的四個原子（只表示個數，不表示鍵結） */
  const UNIT = [['H', -34, 22], ['H', -34, -22], ['C', -6, 0], ['O', 36, 0]];

  const EL = [
    {el: 'C', col: d, pct: 40, zh: '碳 C', en: 'Carbon C'},
    {el: 'H', col: b, pct: 6.7, zh: 'H', en: 'H'},
    {el: 'O', col: o, pct: 53.3, zh: '氧 O', en: 'Oxygen O'}
  ];
  const fmt = v => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));

  /* ── 1 百分組成：樣品粉末一粒粒流入 100% 長條 ── */
  function percent(c, p) {
    const q = phase(p, 0.05, 0.72), gap = 14 * ease(phase(p, 0.74, 0.86));
    const X0 = 70, WD = 820, T = 262, HT = 84, cx = 480;

    /* 漏斗與粉末；粉末隨分析逐漸減少 */
    const left = 1 - q, top = 200 - 62 * Math.sqrt(left), half = z => 12 + (200 - z) * 1.05;
    if (left > 0.01) {
      c.beginPath();
      c.moveTo(cx - half(top), top);
      c.lineTo(cx + half(top), top);
      c.lineTo(cx + 12, 200);
      c.lineTo(cx + 12, lerp(200, 226, clamp(q * 20)));
      c.lineTo(cx - 12, lerp(200, 226, clamp(q * 20)));
      c.lineTo(cx - 12, 200);
      c.closePath();
      c.fillStyle = w;
      c.fill();
    }
    [-1, 1].forEach(k => {
      line(c, cx + k * half(118), 118, cx + k * 14, 200, d, 4);
      line(c, cx + k * 14, 199, cx + k * 14, 230, d, 4);
    });
    fitText(c, tr('未知化合物', 'Unknown compound'), 230, 150, 25, w, 300);

    box(c, 598, 104, 300, 92, rgba(y, 0.8), PANEL, 14, 2.5);
    fitText(c, tr('分子量 180', 'Molecular mass 180'), 748, 152, 30, y, 276);

    /* 長條：依序填入 C、H、O */
    let acc = 0;
    box(c, X0, T, WD, HT, rgba(d, 0.5 * (1 - gap / 14)), gap ? null : '#0b1a15', 6, 2);
    EL.forEach((e, i) => {
      const x = X0 + acc / 100 * WD + (i - 1) * gap, full = e.pct / 100 * WD;
      const v = clamp(q * 100 - acc, 0, e.pct), wd = v / 100 * WD;
      acc += e.pct;
      if (wd < 1) return;
      c.fillStyle = e.col;
      c.fillRect(x, T, wd, HT);
      const m = x + full / 2, done = v >= e.pct;
      withAlpha(c, v / e.pct * 3 - 2, () => fitText(c, tr(e.zh, e.en), m, T + HT / 2, 30, INK, full - 12));
      fitText(c, fmt(v) + '%', m, T + HT + 50, 36, done ? e.col : w, 170);
    });

    /* 飛行中的顆粒：落點就是當下填色的前緣 */
    for (let i = 0; i < 110; i++) {
      const t1 = (i + 1) / 110, f = clamp((q - t1 + 0.1) / 0.1);
      if (f <= 0 || f >= 1) continue;
      const pct = t1 * 100, col = pct <= 40 ? d : pct <= 46.7 ? b : o;
      const X = X0 + t1 * WD, Z = T + 8 + W5.hash(i) * (HT - 16);
      const sx = cx + (W5.hash(i + 200) - 0.5) * 12;
      c.fillStyle = f < 0.45 ? w : col;
      c.fillRect(lerp(sx, X, f) - 5, lerp(228, Z, f * f) - 5, 10, 10);
    }
  }

  /* ── 2 假設 100 g：1 格＝1 g，分成三堆（其中一格被 H、O 分成 0.7＋0.3） ── */
  const S = 17;
  const CELLS = (() => {
    const order = Array.from({length: 100}, (_, i) => i).sort((a, k) => W5.hash(a + 7) - W5.hash(k + 7));
    const out = [];
    order.forEach((cell, k) => {
      if (k < 40) out.push({cell, e: 0, k, f: 1, off: 0});
      else if (k < 46) out.push({cell, e: 1, k: k - 40, f: 1, off: 0});
      else if (k < 99) out.push({cell, e: 2, k: k - 46, f: 1, off: 0});
      else out.push({cell, e: 1, k: 6, f: 0.7, off: 0}, {cell, e: 2, k: 53, f: 0.3, off: 0.7});
    });
    return out;
  })();

  function hundred(c, p) {
    const q = phase(p, 0.1, 0.84);
    const L = 62, T = 172, base = 342, CX = [440, 635, 830];
    fitText(c, tr('取 100 g 樣品', 'Take a 100 g sample'), L + 85, 112, 26, w, 270);
    fitText(c, tr('1 格 ＝ 1 g', '1 square = 1 g'), L + 85, 146, 23, d, 250);
    box(c, L - 8, T - 8, S * 10 + 15, S * 10 + 15, w, '#0b1a15', 8, 2.5);
    vec(c, 262, 257, 322, 257, y, 5);
    fitText(c, '100 g', L + 85, 392, 38, y, 200);

    const got = [0, 0, 0];
    const fly = [];
    CELLS.forEach(a => {
      const row = Math.floor(a.k / 10), n = [40, 7, 54][a.e];
      const order = (a.k + 0.5) / n;                       /* 三堆同時增高 */
      const f = clamp((q * 1.2 - order) / 0.2);
      if (f >= 1) got[a.e] += a.f;
      const x0 = L + (a.cell % 10) * S + a.off * S, z0 = T + Math.floor(a.cell / 10) * S;
      const x1 = CX[a.e] - S * 5 + (a.k % 10) * S, z1 = base - (row + 1) * S;
      fly.push({f, x: lerp(x0, x1, ease(f)), z: lerp(z0, z1, ease(f)) - Math.sin(f * Math.PI) * 46, a});
    });
    CX.forEach((x, i) => {
      const e = EL[i], v = got[i], done = Math.abs(v - e.pct) < 0.05;
      fitText(c, e.el + '  ' + fmt(e.pct) + '%', x, 146, 28, e.col, 180);
      /* 電子秤 */
      box(c, x - 92, base, 184, 10, d, '#284a3f', 4, 2);
      box(c, x - 80, base + 10, 160, 78, e.col, '#13352e', 12, 2.5);
      box(c, x - 66, base + 22, 132, 54, g, '#0b1a15', 6, 2);
      fitText(c, fmt(v) + ' g', x, base + 50, 32, done ? y : g, 122);
    });
    fly.sort((m, n) => (m.f > 0 && m.f < 1) - (n.f > 0 && n.f < 1)).forEach(({x, z, a}) => {
      c.fillStyle = EL[a.e].col;
      c.fillRect(x + 1, z + 1, Math.max(3, S * a.f - 2), S - 2);
    });
  }

  /* ── 3 各除以原子量，再除以最小值 ── */
  function empirical(c, p) {
    const lanes = [
      {el: 'C', m: '40 g', a: '÷ 12', v: 3.33, s: '3.33 mol', n: 1},
      {el: 'H', m: '6.7 g', a: '÷ 1', v: 6.7, s: '6.7 mol', n: 2},
      {el: 'O', m: '53.3 g', a: '÷ 16', v: 3.33, s: '3.33 mol', n: 1}
    ];
    const q1 = ease(phase(p, 0.05, 0.2)), q2 = ease(phase(p, 0.18, 0.34));
    const q3 = ease(phase(p, 0.4, 0.52)), q4 = ease(phase(p, 0.5, 0.62)), q5 = phase(p, 0.66, 0.84), q6 = ease(phase(p, 0.82, 0.9));
    fitText(c, tr('質量', 'Mass'), 178, 98, 24, d, 130);
    fitText(c, tr('莫耳數', 'Moles'), 488, 98, 24, d, 200);
    fitText(c, tr('原子數比', 'Atom ratio'), 820, 98, 24, d, 180);
    const B = 378;
    box(c, 40, B, 880, 74, rgba(y, 0.35 + 0.65 * q6), PANEL, 14, 2.5);
    let h = 0;
    lanes.forEach((e, i) => {
      const z = 146 + i * 78, col = ATOM[e.el][0];
      if (i) line(c, 50, z - 39, 910, z - 39, rgba(d, 0.2), 1.5);
      atom(c, e.el, 82, z);
      fitText(c, e.m, 178, z, 30, w, 120);
      withAlpha(c, q1 * 2, () => fitText(c, e.a, 292, z - 20, 25, col, 100));
      vec(c, 242, z + 6, lerp(242, 344, q1), z + 6, col, 4);
      if (q2 > 0) {
        const wd = e.v * 36;
        box(c, 362, z - 23, Math.max(4, wd * q2), 46, col, rgba(col, 0.25), 6, 2);
        withAlpha(c, q2 * 3 - 2, () => fitText(c, e.s, 362 + wd / 2, z, 26, w, wd - 8));
      }
      withAlpha(c, q3 * 2, () => fitText(c, '÷ 3.33', 678, z - 20, 25, y, 110));
      vec(c, 624, z + 6, lerp(624, 734, q3), z + 6, y, 4);
      withAlpha(c, q4, () => fitText(c, String(e.n), 890, z, 36, y, 50));
      for (let k = 0; k < e.n; k++) {
        const x1 = 778 + k * 48;
        withAlpha(c, q4, () => atom(c, e.el, lerp(740, x1, q4), z, lerp(0.4, 1, q4), q4 > 0.8));
      }
    });
    /* 原子落到下方，組成一個最簡單位 */
    lanes.forEach((e, i) => {
      for (let k = 0; k < e.n; k++) {
        const u = e.el === 'H' ? UNIT[h++] : e.el === 'C' ? UNIT[2] : UNIT[3];
        const f = ease(phase(q5, 0.12 * (2 - i), 0.7 + 0.12 * (2 - i)));
        if (f > 0) atom(c, e.el, lerp(778 + k * 48, 510 + u[1] * 0.85, f), lerp(146 + i * 78, B + 37 + u[2] * 0.8, f), lerp(1, 0.8, f), false);
      }
    });
    withAlpha(c, q4, () => fitText(c, 'C : H : O ＝ 1 : 2 : 1', lerp(210, 236, q4), B + 38, 29, w, 340));
    withAlpha(c, q6, () => fitText(c, tr('實驗式 CH₂O', 'Empirical: CH₂O'), lerp(780, 750, q6), B + 38, 32, y, 300));
  }

  /* ── 4 分子量 180 裡放得下 6 組 30 ── */
  function molecule(c, p) {
    const X0 = 120, U = 120, T = 90, q = phase(p, 0.04, 0.5) * 6;
    const n = Math.floor(q + 1e-6);
    box(c, X0, T, U * 6, 44, y, '#3a3a20', 8, 2.5);
    fitText(c, tr('分子量 180', 'Molecular mass 180'), 480, T + 23, 27, y, 600);
    const at = {C: [], H: [], O: []};
    const mv = phase(p, 0.58, 0.82);
    for (let i = 0; i < 6; i++) {
      const f = ease(clamp((q - i) / 0.95)), slot = X0 + i * U, z = 144;
      c.save();
      W5.rr(c, slot + 4, z, U - 8, 106, 10);
      c.strokeStyle = rgba(d, 0.4);
      c.lineWidth = 2;
      c.setLineDash([6, 6]);
      c.stroke();
      c.restore();
      if (f <= 0) continue;
      const x = lerp(slot + 90, slot, f);   /* 由右側滑入空格 */
      withAlpha(c, f * 2, () => {
        box(c, x + 4, z, U - 8, 106, w, '#1b3f35', 10, 2);
        withAlpha(c, 1 - 0.6 * clamp(mv * 3), () => UNIT.forEach(([el, ux, uz]) => atom(c, el, x + 60 + ux * 0.8, z + 38 + uz * 0.8, 0.72, false)));
        fitText(c, '30', x + 60, z + 87, 25, w, 90);
      });
      UNIT.forEach(([el, ux, uz]) => at[el].push([x + 60 + ux * 0.8, z + 38 + uz * 0.8]));
    }
    fitText(c, tr('CH₂O 的式量 ＝ 12 ＋ 2 ＋ 16 ＝ 30', 'Formula mass of CH₂O = 12 + 2 + 16 = 30'), 300, 282, 25, d, 500);
    fitText(c, n < 6 ? '30 × ' + n + ' ＝ ' + 30 * n : '180 ÷ 30 ＝ 6', 750, 282, 33, n < 6 ? w : y, 300);

    /* 六組的原子依種類集合 */
    const G = 308;
    box(c, 40, G, 880, 142, rgba(y, 0.35 + 0.65 * phase(p, 0.82, 0.88)), PANEL, 14, 2.5);
    const grp = {C: [82, 3, 42], H: [262, 6, 32], O: [508, 3, 46]};
    if (mv > 0) ['C', 'H', 'O'].forEach((el, j) => {
      const [gx, cols, gap] = grp[el], N = at[el].length;
      at[el].forEach(([x, z], k) => {
        const f = ease(phase(mv, 0.5 * k / N, 0.5 + 0.5 * k / N));
        if (f > 0) atom(c, el, lerp(x, gx + (k % cols) * gap, f), lerp(z, G + 32 + Math.floor(k / cols) * 44, f), 0.72, false);
      });
      const cx = gx + (cols - 1) * gap / 2;
      withAlpha(c, phase(p, 0.78 + j * 0.02, 0.84 + j * 0.02), () =>
        fitText(c, el + ' × ' + N, cx, G + 116, 25, ATOM[el][0], 150));
    });
    withAlpha(c, ease(phase(p, 0.82, 0.9)), () => {
      fitText(c, tr('分子式', 'Molecular formula'), 770, G + 40, 26, w, 270);
      fitText(c, 'C₆H₁₂O₆', 770, G + 94, 44, y, 270);
    });
  }

  /* ── 5 結晶水：加熱藍色晶體，水離開、留下白色無水物 ── */
  function flame(c, x, z, t, a) {
    withAlpha(c, a, () => {
      const s = Math.sin(t * 9) * 2.5;
      [[17, 54, o, 0.75], [9, 32, y, 0.95]].forEach(([r, h, col, al]) => {
        c.beginPath();
        c.moveTo(x + s, z - h);
        c.bezierCurveTo(x + r * 0.5, z - h * 0.6, x + r, z - r * 0.9, x + r, z - r * 0.2);
        c.arc(x, z - r * 0.2, r, 0, Math.PI);
        c.bezierCurveTo(x - r, z - r * 0.9, x - r * 0.5, z - h * 0.6, x + s, z - h);
        c.fillStyle = rgba(col, al);
        c.fill();
      });
    });
  }

  function lamp(c, x, t, a) {
    const top = 392, bot = 450;
    c.beginPath();
    c.moveTo(x - 15, top);
    c.bezierCurveTo(x - 56, top + 8, x - 58, bot - 14, x - 40, bot);
    c.lineTo(x + 40, bot);
    c.bezierCurveTo(x + 58, bot - 14, x + 56, top + 8, x + 15, top);
    c.closePath();
    c.save();
    c.clip();
    c.fillStyle = rgba(b, 0.3);
    c.fillRect(x - 60, top + 24, 120, 40);
    c.restore();
    c.strokeStyle = rgba(w, 0.8);
    c.lineWidth = 2.5;
    c.stroke();
    /* 燈芯：由燈芯座穿出，往下泡進酒精 */
    c.beginPath();
    c.moveTo(x, top - 20);
    c.lineTo(x, top + 22);
    c.quadraticCurveTo(x, top + 46, x + 20, top + 50);
    c.strokeStyle = '#e8dcc0';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.stroke();
    c.lineCap = 'butt';
    box(c, x - 13, top - 9, 26, 12, d, '#5b6f68', 3, 2);
    line(c, x, top - 21, x, top - 13, '#3b332a', 6);
    flame(c, x, top - 14, t, a);
  }

  const BLUE = '#2f8fe8';
  function hydrate(c, p, t) {
    const q = phase(p, 0.1, 0.52), cx = 200;
    const lost = ease(q);
    /* 三腳架、石綿網 */
    line(c, 104, 312, 84, 450, d, 5);
    line(c, 296, 312, 316, 450, d, 5);
    box(c, 92, 304, 216, 9, d, '#5b6f68', 3, 2);
    lamp(c, cx, t, phase(p, 0.03, 0.08) * (1 - phase(p, 0.54, 0.6)));

    /* 晶體：先在邊緣變白，顏色逐顆由藍轉白 */
    for (let i = 0; i < 46; i++) {
      const row = i < 15 ? 0 : i < 27 ? 1 : i < 36 ? 2 : i < 42 ? 3 : 4;
      const start = [0, 15, 27, 36, 42][row], cnt = [15, 12, 9, 6, 4][row];
      const X = cx + (i - start - (cnt - 1) / 2) * 10.5, Z = 284 - row * 10;
      const white = ease(clamp((lost * 1.03 - (row * 0.06 + W5.hash(i) * 0.36)) / 0.4));
      const r = lerp(8, 6.8, white);
      c.save();
      c.translate(X, Z);
      c.rotate(W5.hash(i + 50) * 3);
      c.fillStyle = W5.mix(BLUE, w, white);
      c.fillRect(-r, -r * 0.75, r * 2, r * 1.5);
      c.strokeStyle = W5.mix('#1a5fa8', '#a3b8b0', white);
      c.lineWidth = 1.2;
      c.strokeRect(-r, -r * 0.75, r * 2, r * 1.5);
      c.restore();
    }
    /* 蒸發皿 */
    c.beginPath();
    c.moveTo(cx - 112, 250);
    c.quadraticCurveTo(cx - 92, 302, cx - 40, 303);
    c.lineTo(cx + 40, 303);
    c.quadraticCurveTo(cx + 92, 302, cx + 112, 250);
    c.strokeStyle = w;
    c.lineWidth = 4;
    c.stroke();

    const done = q >= 1;
    fitText(c, done ? tr('CuSO₄（白）', 'CuSO₄ (white)') : tr('CuSO₄·5H₂O（藍）', 'CuSO₄·5H₂O (blue)'), cx + 10, 112, 26, done ? w : b, 320);
    fitText(c, fmt(25 - 9 * lost) + ' g', cx + 10, 156, 38, done ? y : w, 200);

    /* 右側兩列：無水物、水 */
    const r1 = ease(phase(p, 0.54, 0.62)), r2 = ease(phase(p, 0.62, 0.7)), r3 = ease(phase(p, 0.72, 0.78));
    const rowA = 82, rowB = 176, HT = 84;
    box(c, 400, rowA, 520, HT, rgba(w, 0.6), PANEL, 14, 2.5);
    box(c, 400, rowB, 520, HT, rgba(b, 0.8), PANEL, 14, 2.5);
    fitText(c, tr('無水 CuSO₄', 'Anhydrous CuSO₄'), 512, rowA + 24, 23, w, 186);
    fitText(c, tr('水 H₂O', 'Water H₂O'), 512, rowB + 24, 23, b, 186);
    withAlpha(c, r1, () => {
      fitText(c, '16 g', lerp(430, 512, r1), rowA + 60, 31, w, 160);
      fitText(c, '÷ 160', 668, rowA + 43, 28, d, 120);
    });
    fitText(c, fmt(9 * clamp((lost - 0.12) / 0.88)) + ' g', 512, rowB + 60, 31, done ? w : b, 160);
    withAlpha(c, r1, () => fitText(c, '÷ 18', 668, rowB + 43, 28, d, 120));
    withAlpha(c, r2, () => {
      fitText(c, '＝ 0.1 mol', lerp(780, 812, r2), rowA + 43, 32, y, 190);
      fitText(c, '＝ 0.5 mol', lerp(780, 812, r2), rowB + 43, 32, y, 190);
    });

    /* 水分子離開晶體，進入「水」這一列 */
    for (let i = 0; i < 18; i++) {
      const f = clamp((q * 1.25 - i / 18) / 0.25);
      if (f <= 0 || f >= 1) continue;
      const x0 = cx + (W5.hash(i + 9) - 0.5) * 120, u = 1 - f;
      const X = u * u * x0 + 2 * u * f * (x0 + 40) + f * f * 412;
      const Z = u * u * 262 + 2 * u * f * 176 + f * f * (rowB + 50);
      withAlpha(c, Math.min(1, f * 6, u * 5), () => water(c, X, Z, 0.4));
    }

    /* 1 份 CuSO₄ 配 5 個 H₂O */
    const B = 272;
    box(c, 400, B, 520, 180, rgba(y, 0.35 + 0.65 * r3), PANEL, 14, 2.5);
    withAlpha(c, r3, () => {
      fitText(c, 'CuSO₄ : H₂O ＝ 0.1 : 0.5 ＝ 1 : 5', 660, B + 30, 27, w, 490);
      box(c, 420, B + 62, 104, 54, w, '#3b5a50', 8, 2.5);
      fitText(c, 'CuSO₄', 472, B + 90, 25, w, 94);
    });
    for (let i = 0; i < 5; i++) {
      const f = ease(phase(p, 0.76 + i * 0.02, 0.82 + i * 0.02));
      withAlpha(c, f * 2, () => water(c, 572 + i * 76, lerp(B + 118, B + 80, f), 0.72));
    }
    withAlpha(c, ease(phase(p, 0.9, 0.95)), () => fitText(c, tr('n ＝ 5，即 CuSO₄·5H₂O', 'n = 5, so CuSO₄·5H₂O'), 660, B + 150, 31, y, 480));
  }

  const SCENES = [percent, hundred, empirical, molecule, hydrate];

  mount('formula', (c, {n, p, u}) => {
    const titles = [
      tr('百分組成：各元素占總質量的幾成', 'Percent Composition: Each Element\'s Share of Mass'),
      tr('假設取 100 g，百分比就變成克數', 'Take 100 g: Percentages Become Grams'),
      tr('除以原子量，求最簡整數比', 'Divide by Atomic Mass, Find the Simplest Ratio'),
      tr('分子量是實驗式量的幾倍？', 'How Many Empirical Units Make the Molecule?'),
      tr('結晶水：加熱 25 g 藍色硫酸銅晶體', 'Water of Crystallisation: Heat 25 g of Blue Crystals')
    ];
    const footers = [
      tr('C 40% ＋ H 6.7% ＋ O 53.3% ＝ 100%', 'C 40% + H 6.7% + O 53.3% = 100%'),
      tr('100 g 樣品 ＝ 40 g C ＋ 6.7 g H ＋ 53.3 g O', '100 g sample = 40 g C + 6.7 g H + 53.3 g O'),
      tr('莫耳數比 ＝ 原子數比 ＝ 3.33 : 6.7 : 3.33 ≈ 1 : 2 : 1', 'Mole ratio = atom ratio = 3.33 : 6.7 : 3.33 ≈ 1 : 2 : 1'),
      tr('分子式 ＝（CH₂O）× 6 ＝ C₆H₁₂O₆', 'Molecular formula = (CH₂O) × 6 = C₆H₁₂O₆'),
      tr('25 g 晶體 ＝ 16 g 無水硫酸銅 ＋ 9 g 水', '25 g crystals = 16 g anhydrous CuSO₄ + 9 g water')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p, u);
  }, [7, 8, 9, 8, 9]);
})();
