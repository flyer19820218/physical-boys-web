/* hs_chem_16 Animation: 濃度與速率定律，初速率法 (cvs-law, 960 × 540)
   2NO ＋ O₂ → 2NO₂，r ＝ k[NO]²[O₂]；三組實驗的相對初速率 1 : 2 : 4 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, mount} = window.C01;

  const TAU = Math.PI * 2;
  const STEPS = [9, 8, 8, 9, 9];
  const HOLD = 0.84;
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
    fitText(c, title, 480, 52, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* 一行多色文字；up ＝ 上標。parts: [{s, col, up}] */
  function rich(c, parts, x, z, size) {
    c.save();
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const f = e => '600 ' + (e.up ? Math.max(22, Math.round(size * 0.62)) : size) + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const wd = parts.map(e => {
      c.font = f(e);
      return c.measureText(e.s).width;
    });
    let X = x - wd.reduce((a, v) => a + v, 0) / 2;
    parts.forEach((e, i) => {
      c.font = f(e);
      c.fillStyle = e.col || w;
      c.fillText(e.s, X, z - (e.up ? size * 0.36 : 0));
      X += wd[i];
    });
    c.restore();
  }

  /* ── 氣體分子：N 青、O 橘 ── */
  function molecule(c, kind, x, z, a, s = 1) {
    const r = 7.5 * s, dx = Math.cos(a) * r * 0.85, dz = Math.sin(a) * r * 0.85;
    ball(c, x - dx, z - dz, r, kind === 'NO' ? b : o);
    ball(c, x + dx, z + dz, r, o);
  }

  /* 分子的軌跡先算好（彈性碰撞），畫圖時只查表，所以 draw 仍是純函式 */
  const BW = 260, BH = 150, R = 15, DT = 1 / 30;
  function simulate(count) {
    const H = W5.hash, m = [];
    for (let i = 0; i < count; i++) {
      const slot = (i * 7) % 24, a = H(i + 40) * TAU;
      m.push({x: 28 + (slot % 6) * 41, z: 21 + Math.floor(slot / 6) * 36, vx: Math.cos(a) * 62, vz: Math.sin(a) * 62});
    }
    const out = [];
    for (let f = 0; f <= 300; f++) {
      out.push(m.map(e => [e.x, e.z]));
      m.forEach(e => {
        e.x += e.vx * DT;
        e.z += e.vz * DT;
        if (e.x < R) { e.x = R; e.vx = Math.abs(e.vx); }
        if (e.x > BW - R) { e.x = BW - R; e.vx = -Math.abs(e.vx); }
        if (e.z < R) { e.z = R; e.vz = Math.abs(e.vz); }
        if (e.z > BH - R) { e.z = BH - R; e.vz = -Math.abs(e.vz); }
      });
      for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
        const A = m[i], B = m[j], dx = B.x - A.x, dz = B.z - A.z, r = Math.hypot(dx, dz) || 1;
        if (r >= 2 * R) continue;
        const nx = dx / r, nz = dz / r, push = (2 * R - r) / 2;
        A.x -= nx * push; A.z -= nz * push;
        B.x += nx * push; B.z += nz * push;
        const v = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz;
        if (v > 0) {
          A.vx -= v * nx; A.vz -= v * nz;
          B.vx += v * nx; B.vz += v * nz;
        }
      }
    }
    return out;
  }
  const PATH = {16: simulate(16), 24: simulate(24)};

  /* extra: null、'O2'、'NO'；前 8 個 NO、次 8 個 O₂、最後 8 個是加倍的那一種 */
  function vessel(c, x, z, sec, extra, extraA = 1, a = 1) {
    box(c, x, z, BW, BH, w, '#13352e', 12, 3);
    const track = PATH[extra ? 24 : 16];
    const f = Math.min(track.length - 1.001, sec / DT), i0 = Math.floor(f), q = f - i0;
    track[i0].forEach(([X, Z], i) => {
      const [X2, Z2] = track[i0 + 1][i];
      const kind = i < 8 ? 'NO' : i < 16 ? 'O2' : extra;
      withAlpha(c, i < 16 ? a : extraA, () => {
        const px = x + lerp(X, X2, q), pz = z + lerp(Z, Z2, q);
        if (i >= 16 && extraA < 1) dot(c, px, pz, rgba(y, 0.45 * (1 - extraA)), 15);
        molecule(c, kind, px, pz, i * 1.7 + sec * (i % 2 ? 1.1 : -1.1));
      });
    });
  }

  /* 濃度列：分子圖示＋數值 */
  function conc(c, cx, z, kind, val, changed) {
    if (changed) box(c, cx - 118, z - 17, 236, 34, y, '#3a3a20', 8, 2);
    molecule(c, kind, cx - 92, z, 0, 1);
    fitText(c, (kind === 'NO' ? '[NO]' : '[O₂]') + ' ＝ ' + val + ' M', cx + 16, z, 24, changed ? y : w, 190);
  }

  /* 相對初速率長條：每格 1 單位，三條用同一個時鐘長出來 */
  const CELL = 58;
  function gauge(c, x, z, rate, q) {
    for (let i = 0; i < 4; i++) box(c, x + i * CELL + 16, z, CELL - 4, 24, rgba(d, 0.4), '#0b1a15', 4, 1.5);
    const v = rate * q;
    for (let i = 0; i < 4; i++) {
      const f = clamp(v - i);
      if (f > 0.02) box(c, x + i * CELL + 16, z, (CELL - 4) * f, 24, null, y, 4);
    }
  }
  const rateText = v => tr('相對初速率 ' + v, 'Relative initial rate ' + v);

  /* ── 1 三組實驗 ── */
  function threeRuns(c, p) {
    const sec = Math.min(p, HOLD) * STEPS[0];
    const q = phase(p, 0.42, 0.78);
    [[170, '0.10', '0.10', 1, null], [480, '0.10', '0.20', 2, 'O2'], [790, '0.20', '0.10', 4, 'NO']].forEach(([cx, no, o2, rate, ex], i) => {
      const a = ease(phase(p, 0.02 + i * 0.1, 0.12 + i * 0.1));
      fitText(c, tr('實驗 ' + (i + 1), 'Run ' + (i + 1)), cx, 94, 25, w, 260);
      vessel(c, cx - BW / 2, 114, sec, ex, a, a);
      withAlpha(c, a, () => {
        conc(c, cx, 290, 'NO', no, ex === 'NO');
        conc(c, cx, 330, 'O2', o2, ex === 'O2');
      });
      gauge(c, cx - BW / 2, 366, rate, q);
      if (q >= 1) fitText(c, rateText(rate), cx, 424, 27, y, 280);
      else fitText(c, tr('測量初速率', 'Measuring the initial rate'), cx, 424, 23, d, 280);
    });
  }

  /* ── 2、3 只加倍一種 ── */
  function compare(c, p, sec, kind) {
    const isO = kind === 'O2', rate = isO ? 2 : 4, L = 45, Rr = 655;
    const add = ease(phase(p, 0.1, 0.24)), q = phase(p, 0.34, 0.62), fin = ease(phase(p, 0.7, 0.8));
    const on = add >= 0.5;
    fitText(c, tr('實驗 1', 'Run 1'), L + BW / 2, 90, 25, w, 250);
    fitText(c, tr('實驗 ' + (isO ? 2 : 3), 'Run ' + (isO ? 2 : 3)), Rr + BW / 2, 90, 25, w, 250);
    vessel(c, L, 108, sec, null);
    vessel(c, Rr, 108, sec, kind, add);
    [[L, false], [Rr, on]].forEach(([x, up]) => {
      conc(c, x + BW / 2, 280, 'NO', up && !isO ? '0.20' : '0.10', up && !isO);
      conc(c, x + BW / 2, 318, 'O2', up && isO ? '0.20' : '0.10', up && isO);
    });
    /* 中間：什麼變了、什麼沒變 */
    const same = isO ? '[NO]' : '[O₂]', diff = isO ? '[O₂]' : '[NO]';
    fitText(c, same + tr(' 不變', ' unchanged'), 480, 132, 25, d, 300);
    line(c, 340, 156, 620, 156, rgba(d, 0.5), 3);
    withAlpha(c, add * 2, () => {
      fitText(c, diff + ' ×2', 480, 206, 32, isO ? o : b, 300);
      vec(c, 340, 236, lerp(345, 620, add), 236, isO ? o : b, 5);
    });
    gauge(c, L, 350, 1, q);
    gauge(c, Rr, 350, rate, q);
    if (q > 0 && q < 1) fitText(c, tr('同時開始測量', 'Measured side by side'), 480, 362, 23, d, 300);
    if (q >= 1) {
      const a = ease(phase(p, 0.62, 0.7));
      withAlpha(c, a, () => {
        fitText(c, tr('初速率 ×', 'Initial rate ×') + rate, 480, 334, 30, y, 300);
        vec(c, 340, 362, lerp(345, 620, a), 362, y, 5);
      });
    }
    box(c, 45, 394, 870, 56, fin > 0.5 ? y : rgba(d, 0.4), '#132f27', 12, 2.5);
    if (fin <= 0) fitText(c, tr('濃度變 2 倍，速率變幾倍？', 'Double the concentration: how does the rate change?'), 480, 423, 25, d, 840);
    withAlpha(c, fin, () => rich(c, [
      {s: tr('速率倍數 2', 'Rate factor 2')}, {s: isO ? 'n' : 'm', up: true, col: g}, {s: ' ＝ ' + rate + tr('，所以 ', ', so ')},
      {s: (isO ? 'n ＝ 1' : 'm ＝ 2'), col: g},
      {s: isO ? tr('：對 O₂ 是一級', ': first order in O₂') : tr('：對 NO 是二級', ': second order in NO'), col: y}
    ], 480, 423, 28));
  }

  /* ── 4 組成速率定律 ── */
  function rateLaw(c, p) {
    const f1 = ease(phase(p, 0.1, 0.26)), f2 = ease(phase(p, 0.26, 0.42));
    const tot = ease(phase(p, 0.46, 0.56)), c1 = ease(phase(p, 0.6, 0.68)), c2 = ease(phase(p, 0.74, 0.82));
    [[40, tr('NO 加倍 → 速率 ×4', 'NO doubled → rate ×4'), tr('二級', 'Order 2'), b, '[NO]²', f1, 480],
      [490, tr('O₂ 加倍 → 速率 ×2', 'O₂ doubled → rate ×2'), tr('一級', 'Order 1'), o, '[O₂]', f2, 616]].forEach(([x, s, ord, col]) => {
      box(c, x, 80, 430, 100, rgba(col, 0.8), '#132f27', 12, 2.5);
      fitText(c, s, x + 215, 106, 25, w, 400);
      fitText(c, ord, x + 110, 150, 28, col, 190);
    });
    box(c, 230, 200, 500, 84, y, '#13352e', 14, 3);
    fitText(c, 'r  ＝  k', 352, 244, 42, w, 170);
    [[f1, 500, 244], [f2, 634, 244]].forEach(([f, X, Z], i) => {
      if (f < 1) withAlpha(c, 0.9, () => box(c, X - (i ? 48 : 62), Z - 28, i ? 96 : 124, 56, rgba(d, 0.45), null, 8, 2));
    });
    /* 卡片上留下原本的項，飛下來的是同一項 */
    withAlpha(c, 0.45, () => {
      if (f1 > 0.4) fitText(c, '[NO]²', 325, 150, 30, b, 160);
      if (f2 > 0.4) fitText(c, '[O₂]', 775, 150, 30, o, 160);
    });
    fitText(c, '[NO]²', lerp(325, 500, f1), lerp(150, 244, f1), Math.round(lerp(30, 42, f1)), b, 160);
    fitText(c, '[O₂]', lerp(775, 634, f2), lerp(150, 244, f2), Math.round(lerp(30, 42, f2)), o, 160);
    withAlpha(c, tot, () => rich(c, [
      {s: tr('總級數 ＝ ', 'Overall order = ')}, {s: '2', col: b}, {s: ' ＋ '}, {s: '1', col: o}, {s: ' ＝ '}, {s: '3', col: y}
    ], 480, 314, 30));
    /* 級數和係數比一比 */
    const row = (a, z, eq, co, od, res, col) => {
      box(c, 40, z, 880, 50, a > 0.5 ? rgba(col, 0.8) : rgba(d, 0.4), '#132f27', 10, 2);
      fitText(c, eq, 184, z + 26, 25, w, 268);
      fitText(c, tr('係數 ', 'Coeff. ') + co, 412, z + 26, 25, w, 164);
      if (a <= 0) fitText(c, tr('級數 ？', 'Order ?'), 576, z + 26, 25, d, 150);
      withAlpha(c, a, () => {
        fitText(c, tr('級數 ', 'Order ') + od, 576, z + 26, 25, g, 150);
        fitText(c, res, 786, z + 26, 25, col, 252);
      });
    };
    row(c1, 342, '2NO ＋ O₂ → 2NO₂', tr('2、1', '2, 1'), tr('2、1', '2, 1'), tr('恰好相同', 'happen to match'), y);
    row(c2, 400, '2H₂O₂ → 2H₂O ＋ O₂', '2', '1', tr('不相同', 'do not match'), o);
  }

  /* ── 5 零、一、二級的速率–濃度圖（三張同刻度） ── */
  function orders(c, p) {
    const dr = phase(p, 0.04, 0.36), mv = ease(phase(p, 0.44, 0.72)), end = ease(phase(p, 0.74, 0.82));
    const KX = 92, KZ = 50, Z0 = 372;
    [[tr('零級', 'Zero order'), 'r ＝ k', b, 1], [tr('一級', 'First order'), 'r ＝ k[A]', g, 2], [tr('二級', 'Second order'), 'r ＝ k[A]²', o, 4]].forEach(([name, eq, col, times], n) => {
      const x0 = 74 + n * 308, X = v => x0 + v * KX, Z = v => Z0 - v * KZ, f = v => Math.pow(v, n);
      fitText(c, name + tr('　', ':  ') + eq, x0 + 106, 98, tr(26, 23), col, 270);
      for (let i = 1; i <= 4; i++) {
        line(c, x0, Z(i), x0 + 212, Z(i), rgba(d, 0.15), 1.5);
        fitText(c, String(i), x0 - 12, Z(i), 22, d, 30, 'right');
      }
      [1, 2].forEach(v => {
        line(c, X(v), Z0, X(v), Z0 + 7, d, 2);
        fitText(c, String(v), X(v), Z0 + 22, 22, d, 30);
      });
      vec(c, x0, Z0, x0 + 226, Z0, d, 2.5);
      vec(c, x0, Z0, x0, 138, d, 2.5);
      fitText(c, tr('速率', 'Rate'), x0 + 12, 142, 22, d, 100, 'left');
      fitText(c, '[A]', x0 + 226, Z0 + 22, 22, d, 60);
      if (dr > 0) {
        c.save();
        c.beginPath();
        const top = 2.1 * dr;
        for (let i = 0; i <= 50; i++) {
          const v = top * i / 50;
          i ? c.lineTo(X(v), Z(f(v))) : c.moveTo(X(v), Z(f(v)));
        }
        c.strokeStyle = col;
        c.lineWidth = 4.5;
        c.lineCap = 'round';
        c.stroke();
        c.restore();
      }
      if (p >= 0.4) {
        const v = 1 + mv;
        line(c, X(1), Z0, X(1), Z(1), rgba(w, 0.5), 2, true);
        line(c, x0, Z(1), X(1), Z(1), rgba(w, 0.5), 2, true);
        circ1(c, X(1), Z(1));
        if (mv > 0) {
          line(c, X(v), Z0, X(v), Z(f(v)), rgba(y, 0.7), 2, true);
          if (n) line(c, x0, Z(f(v)), X(v), Z(f(v)), rgba(y, 0.7), 2, true);
        }
        dot(c, X(v), Z(f(v)), y, 9);
      }
      fitText(c, tr('濃度 ×2', 'Conc. ×2'), x0 + 40, 432, 24, w, 130);
      withAlpha(c, end, () => {
        vec(c, x0 + 98, 432, x0 + 126, 432, d, 3);
        fitText(c, tr('速率 ×', 'Rate ×') + times, x0 + 184, 432, 27, y, 116);
      });
    });
  }
  function circ1(c, x, z) {
    window.C01.circ(c, x, z, 8, w, 2.5);
  }

  mount('law', (c, {n, p}) => {
    const titles = [
      tr('三組實驗：2NO ＋ O₂ → 2NO₂', 'Three Runs: 2NO + O₂ → 2NO₂'),
      tr('只加倍 O₂：比較實驗 1 和 2', 'Double Only O₂: Compare Runs 1 and 2'),
      tr('只加倍 NO：比較實驗 1 和 3', 'Double Only NO: Compare Runs 1 and 3'),
      tr('把兩個級數組成速率定律', 'Put the Two Orders into the Rate Law'),
      tr('零級、一級、二級：濃度加倍，速率變幾倍？', 'Orders 0, 1, 2: What Does Doubling Do?')
    ];
    const footers = [
      tr('溫度相同，每次只改一種濃度，比較初速率（粒子數為示意）', 'Same temperature; change one concentration at a time (symbolic particles)'),
      tr('[O₂] 變 2 倍，初速率也變 2 倍', '[O₂] is doubled and the initial rate is doubled'),
      tr('[NO] 變 2 倍，初速率變 4 倍', '[NO] is doubled and the initial rate is 4 times as large'),
      tr('級數由實驗決定，不能從反應式的係數讀出', 'Orders come from experiment, not from the coefficients'),
      tr('濃度加倍：零級不變、一級變 2 倍、二級變 4 倍（圖中為相對值）', 'Doubling gives ×1, ×2 or ×4 for orders 0, 1, 2 (relative values)')
    ];
    /* 結果出現之前，底部先寫這一步在做什麼 */
    const before = {
      2: [0.62, tr('[NO] 固定，只把 [O₂] 變成 2 倍', 'Keep [NO] fixed and double only [O₂]')],
      3: [0.62, tr('[O₂] 固定，只把 [NO] 變成 2 倍', 'Keep [O₂] fixed and double only [NO]')],
      5: [0.74, tr('濃度由 1 變成 2，看速率怎麼變（圖中為相對值）', 'Raise [A] from 1 to 2 and watch the rate (relative values)')]
    }[n];
    frame(c, titles[n - 1], before && p < before[0] ? before[1] : footers[n - 1]);
    const sec = Math.min(p, HOLD) * STEPS[n - 1];
    if (n === 1) threeRuns(c, p);
    if (n === 2) compare(c, p, sec, 'O2');
    if (n === 3) compare(c, p, sec, 'NO');
    if (n === 4) rateLaw(c, p);
    if (n === 5) orders(c, p);
  }, STEPS);
})();
