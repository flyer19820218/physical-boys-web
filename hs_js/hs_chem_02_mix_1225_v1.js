/* hs_chem_02 Animation: CH₄ 與 C₂H₆ 混合氣的兩條線索 (cvs-mix, 960 × 540) */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pk, clamp, num, phase, lerp, rgba, fitText, line, vec, dot, ball, box, mount} = window.C01;

  const PANEL = '#132f27';
  const M = g, E = pk;            /* CH₄ 綠、C₂H₆ 粉紅、O₂ 橘、混合氣 黃，五步一致 */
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
    fitText(c, title, 480, 48, 30, w, 720);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 500, 26, y, 890);
  }

  /* 分子模型：C 灰、H 青（與前面動畫同色） */
  const MOL = {
    CH4: {C: [[0, 0]], H: [[0, -40], [-40, 6], [40, 6], [0, 42]]},
    C2H6: {C: [[-24, 0], [24, 0]], H: [[-36, -38], [36, -38], [-64, 6], [64, 6], [-36, 38], [36, 38]]}
  };
  function molecule(c, type, x, z, k = 1) {
    const m = MOL[type];
    if (m.C.length > 1) line(c, x + m.C[0][0] * k, z, x + m.C[1][0] * k, z, w, 6 * k);
    const home = h => m.C.length < 2 || h[0] < 0 ? m.C[0] : m.C[1];
    m.H.forEach(h => line(c, x + home(h)[0] * k, z, x + h[0] * k, z + h[1] * k, w, 5 * k));
    m.H.forEach(h => ball(c, x + h[0] * k, z + h[1] * k, 13 * k, b));
    m.C.forEach(a => ball(c, x + a[0] * k, z + a[1] * k, 20 * k, d));
  }

  /* ── 1 兩個反應式：1 mol 燃料各要幾 mol O₂ ── */
  function equations(c, p) {
    const rows = [
      {type: 'CH4', col: M, f: 'CH₄', eq: 'CH₄ ＋ 2 O₂ → CO₂ ＋ 2 H₂O', n: 2, q: phase(p, 0.04, 0.38), z: 84},
      {type: 'C2H6', col: E, f: 'C₂H₆', eq: 'C₂H₆ ＋ 3.5 O₂ → 2 CO₂ ＋ 3 H₂O', n: 3.5, q: phase(p, 0.42, 0.86), z: 272}
    ];
    const X0 = 430, BW = 84;
    rows.forEach(r => {
      box(c, 40, r.z, 880, 178, rgba(r.col, r.q > 0 ? 0.85 : 0.35), PANEL, 14, 2.5);
      molecule(c, r.type, 128, r.z + 70, 0.95);
      fitText(c, r.f, 128, r.z + 148, 28, r.col, 130);
      fitText(c, r.eq, 560, r.z + 38, 32, w, 640);
      const f0 = ease(r.q * 6);
      withAlpha(c, f0, () => {
        box(c, lerp(200, 236, f0), r.z + 82, 92, 62, r.col, rgba(r.col, 0.3), 8, 2.5);
        fitText(c, '1 mol', lerp(200, 236, f0) + 46, r.z + 114, 26, w, 84);
        vec(c, 346, r.z + 113, 408, r.z + 113, d, 4);
        fitText(c, tr('需要', 'needs'), 376, r.z + 88, 22, d, 80);
      });
      const N = Math.ceil(r.n);
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const part = Math.min(1, r.n - i), f = ease(clamp(r.q * (N + 1.4) - 1 - i));
        if (f <= 0) continue;
        if (f > 0.98) sum += part;
        const x = lerp(Math.min(X0 + i * BW + 170, 758 - BW * part), X0 + i * BW, f), wd = BW * part - 4;
        withAlpha(c, f * 2, () => {
          box(c, x, r.z + 82, wd, 62, o, rgba(o, 0.3), 8, 2.5);
          fitText(c, part === 1 ? '1' : '0.5', x + wd / 2, r.z + 114, 26, w, wd - 4);
        });
      }
      withAlpha(c, r.q * 5 - 0.6, () => fitText(c, 'O₂ ' + sum + ' mol', 828, r.z + 114, 28, sum === r.n ? y : d, 146));
    });
  }

  /* ── 2 設未知數：外表看不出比例，分界線放哪裡都有可能 ── */
  function unknowns(c, p) {
    const T = p * 8;
    c.save();
    W5.rr(c, 62, 128, 256, 280, 26);
    c.fillStyle = rgba(d, 0.1);
    c.fill();
    c.strokeStyle = rgba(w, 0.8);
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    box(c, 142, 98, 96, 32, rgba(w, 0.8), '#28493f', 6, 3);
    const tri = v => {
      v = ((v % 2) + 2) % 2;
      return v < 1 ? v : 2 - v;
    };
    for (let i = 0; i < 20; i++) {
      const X = 80 + 220 * tri(W5.hash(i) * 2 + T * (0.12 + 0.12 * W5.hash(i + 40)));
      const Z = 148 + 190 * tri(W5.hash(i + 80) * 2 + T * (0.12 + 0.12 * W5.hash(i + 120)));
      ball(c, X, Z, 11, d);
    }
    fitText(c, tr('混合氣 1 mol', 'Mixture: 1 mol'), 190, 382, 26, y, 236);

    const cards = [
      {f: 'CH₄', v: 'x', col: M, type: 'CH4', z: 92, q: ease(phase(p, 0.08, 0.24))},
      {f: 'C₂H₆', v: 'y', col: E, type: 'C2H6', z: 196, q: ease(phase(p, 0.24, 0.4))}
    ];
    cards.forEach(t => withAlpha(c, t.q * 1.5, () => {
      const x = lerp(320, 390, t.q);
      box(c, x, t.z, 530, 92, t.col, PANEL, 14, 2.5);
      molecule(c, t.type, x + 80, t.z + 46, 0.72);
      fitText(c, t.f, x + 205, t.z + 47, 32, t.col, 120);
      fitText(c, '＝', x + 295, t.z + 47, 30, w, 40);
      fitText(c, t.v + ' mol', x + 405, t.z + 47, 38, w, 170);
    }));

    const q = phase(p, 0.42, 0.5);
    withAlpha(c, q, () => {
      const s = phase(p, 0.5, 0.92);
      const f = 0.5 + 0.27 * Math.sin(s * Math.PI * 4) * (1 - 0.25 * s);
      const L = 390, wd = 530, X = L + wd * f;
      box(c, L, 340, wd * f, 58, M, rgba(M, 0.32), 6, 2.5);
      box(c, X, 340, wd * (1 - f), 58, E, rgba(E, 0.32), 6, 2.5);
      fitText(c, 'x', L + wd * f / 2, 369, 32, w, 60);
      fitText(c, 'y', X + wd * (1 - f) / 2, 369, 32, w, 60);
      line(c, X, 330, X, 408, y, 4);
      fitText(c, '？', X, 314, 30, y, 40);
      line(c, L, 416, L + wd, 416, d, 2);
      [L, L + wd].forEach(v => line(c, v, 409, v, 423, d, 2));
      fitText(c, tr('合起來 1 mol', 'Together: 1 mol'), L + wd / 2, 438, 24, w, 400);
    });
  }

  /* ── 3 兩條線索：先假設全是 CH₄，再一格一格換成 C₂H₆ ── */
  function clues(c, p) {
    const qs = phase(p, 0.46, 0.8) * 4;                 /* 已換格數 0..4 */
    const f = i => ease(clamp((qs - i) * 1.25));
    const doneN = [0, 1, 2, 3].filter(i => f(i) > 0.98).length;

    /* 左：代數 */
    const eq = [
      {z: 84, a: phase(p, 0.02, 0.1), t: tr('總量', 'Total'), s: 'x ＋ y ＝ 1'},
      {z: 156, a: phase(p, 0.12, 0.2), t: tr('耗氧', 'O₂ used'), s: '2x ＋ 3.5y ＝ 2.6'}
    ];
    eq.forEach((e, i) => withAlpha(c, e.a, () => {
      const x = lerp(10, 40, ease(e.a));
      box(c, x, e.z, 420, 62, i ? o : y, PANEL, 12, 2.5);
      fitText(c, e.t, x + 66, e.z + 32, 24, i ? o : y, 108);
      fitText(c, e.s, x + 268, e.z + 32, 30, w, 280);
    }));
    const alg = [
      {z: 250, a: phase(p, 0.28, 0.36), l: tr('總量 × 2', 'Total × 2'), s: '2x ＋ 2y ＝ 2', col: w},
      {z: 298, a: phase(p, 0.4, 0.48), l: tr('兩式相減', 'Subtract'), s: '1.5y ＝ 0.6', col: w}
    ];
    alg.forEach(r => withAlpha(c, r.a, () => {
      fitText(c, r.l, 112, lerp(r.z - 22, r.z, ease(r.a)), 24, d, 150);
      fitText(c, r.s, 308, lerp(r.z - 22, r.z, ease(r.a)), 30, r.col, 280);
    }));
    line(c, 50, 330, 450, 330, rgba(d, 0.35), 2);
    [{x: 40, s: 'y ＝ 0.4', col: E, a: phase(p, 0.8, 0.86)}, {x: 255, s: 'x ＝ 0.6', col: M, a: phase(p, 0.86, 0.92)}].forEach(r =>
      withAlpha(c, r.a, () => {
        box(c, r.x, lerp(330, 352, ease(r.a)), 205, 84, r.col, rgba(r.col, 0.18), 14, 3);
        fitText(c, r.s, r.x + 102, lerp(372, 395, ease(r.a)), 36, w, 190);
      }));

    /* 右：10 格燃料（每格 0.1 mol）與耗氧量條 */
    box(c, 490, 84, 430, 366, rgba(d, 0.4), PANEL, 14, 2);
    const a0 = phase(p, 0.2, 0.3);
    fitText(c, doneN ? tr('把 CH₄ 換成 C₂H₆', 'Swap CH₄ for C₂H₆') : tr('先假設全是 CH₄', 'Suppose it is all CH₄'), 705, 112, 26, w, 400);
    const cw = 39, X0 = 510;
    for (let i = 0; i < 10; i++) {
      const s = i >= 6 ? f(9 - i) : 0, x = X0 + i * cw, fl = ease(clamp(a0 * 4 - i * 0.3));
      withAlpha(c, fl * (1 - s), () => box(c, x + 1, 144, cw - 3, 56, M, rgba(M, 0.35), 5, 2));
      if (s > 0) withAlpha(c, s * 1.5, () => box(c, x + 1, 200 - 56 * s, cw - 3, 56 * s, E, rgba(E, 0.4), 5, 2));
    }
    fitText(c, 'CH₄ ' + num(1 - doneN / 10, 1), 600, 224, 25, M, 170);
    fitText(c, 'C₂H₆ ' + num(doneN / 10, 1), 810, 224, 25, E, 170);

    const sc = 390 / 3, zB = 300, base = 2 * ease(phase(p, 0.28, 0.42));
    fitText(c, tr('耗氧量', 'O₂ used'), 510, 268, 24, o, 130, 'left');
    box(c, 510, zB, 390, 52, rgba(d, 0.4), null, 5, 2);
    if (base > 0.02) box(c, 510, zB, base * sc, 52, o, rgba(o, 0.35), 5, 2.5);
    let tot = 0;
    for (let i = 0; i < 4; i++) {
      const s = f(i);
      tot += 0.15 * s;
      if (s > 0) box(c, 510 + (2 + 0.15 * i) * sc, zB, 0.15 * sc * s, 52, E, rgba(E, 0.45), 2, 2);
    }
    const T = 510 + 2.6 * sc;
    line(c, T, 286, T, 366, y, 4);
    fitText(c, tr('目標 2.6', 'Goal 2.6'), T, 268, 24, y, 120);
    fitText(c, num(base + tot, 2) + ' mol', 510 + sc, 327, 28, w, 220);
    withAlpha(c, phase(p, 0.46, 0.52), () => {
      fitText(c, tr('每換 0.1 mol，多耗 0.15 mol O₂', 'Each 0.1 mol swap: +0.15 mol O₂'), 705, 388, 24, d, 404);
      fitText(c, tr('換了 ' + doneN + ' 格：＋', doneN + (doneN === 1 ? ' swap: +' : ' swaps: +')) + num(0.15 * doneN, 2), 705, 424, 27, doneN === 4 ? y : w, 380);
    });
  }

  /* ── 4 用圖看：混合氣直線在兩條純物質直線之間轉動 ── */
  function graph(c, p) {
    const X0 = 105, Z0 = 408, SX = 400, SZ = 82;
    const X = v => X0 + v * SX, Z = v => Z0 - v * SZ;
    for (let i = 1; i <= 3; i++) {
      line(c, X0, Z(i), X(1), Z(i), rgba(d, 0.18), 1.5);
      fitText(c, String(i), X0 - 20, Z(i), 22, d, 30);
    }
    fitText(c, '0', X0 - 20, Z0 + 10, 22, d, 30);
    [0.5, 1].forEach(v => {
      line(c, X(v), Z0, X(v), v === 1 ? Z(3.75) : Z0 - 8, rgba(d, 0.5), 2, v === 1);
      fitText(c, String(v), X(v), Z0 + 24, 22, d, 60);
    });
    vec(c, X0, Z0, X0 + 460, Z0, d, 2.5);
    vec(c, X0, Z0, X0, 92, d, 2.5);
    fitText(c, tr('燃料 (mol)', 'Fuel (mol)'), X0 + 470, Z0, 22, d, 130, 'left');
    fitText(c, tr('耗氧 (mol)', 'O₂ used (mol)'), X0 + 14, 100, 22, d, 190, 'left');

    const ray = (s, q, col, lw) => {
      if (q <= 0) return;
      line(c, X0, Z0, X(q), Z(s * q), col, lw);
      dot(c, X(q), Z(s * q), col, lw + 3);
    };
    const q1 = ease(phase(p, 0.04, 0.2)), q2 = ease(phase(p, 0.22, 0.38)), q3 = phase(p, 0.42, 0.48);
    const yy = 0.4 * ease(phase(p, 0.5, 0.82)), s = 2 + 1.5 * yy;
    if (q3 > 0) {                       /* 混合氣可能落在的範圍 */
      c.save();
      c.beginPath();
      c.moveTo(X0, Z0);
      c.lineTo(X(1), Z(2));
      c.lineTo(X(1), Z(3.5));
      c.closePath();
      c.fillStyle = rgba(y, 0.1 * q3);
      c.fill();
      c.restore();
    }
    ray(2, q1, M, 4);
    ray(3.5, q2, E, 4);
    withAlpha(c, q3, () => ray(s, 1, y, 5.5));

    withAlpha(c, phase(q1, 0.85, 1), () => fitText(c, 'CH₄　2', X(1) + 20, Z(2) + 8, 27, M, 150, 'left'));
    withAlpha(c, phase(q2, 0.85, 1), () => fitText(c, 'C₂H₆　3.5', X(1) + 20, Z(3.5), 27, E, 160, 'left'));
    withAlpha(c, phase(p, 0.8, 0.86), () => fitText(c, tr('混合氣　2.6', 'Mixture　2.6'), X(1) + 20, Z(2.6), 27, y, 175, 'left'));

    box(c, 712, 100, 208, 256, q3 > 0 ? y : rgba(d, 0.4), PANEL, 14, 2.5);
    fitText(c, tr('斜率', 'Slope'), 816, 130, 27, y, 190);
    fitText(c, tr('每 1 mol 燃料', 'mol O₂ per'), 816, 164, 23, w, 194);
    fitText(c, tr('耗幾 mol O₂', '1 mol fuel'), 816, 194, 23, w, 194);
    withAlpha(c, q3, () => {
      fitText(c, num(s, 2), 816, 244, 42, y, 180);
      line(c, 730, 276, 902, 276, rgba(d, 0.35), 2);
      fitText(c, 'x ＝ ' + num(1 - yy, 2), 816, 302, 25, M, 180);
      fitText(c, 'y ＝ ' + num(yy, 2), 816, 334, 25, E, 180);
    });
  }

  /* ── 5 驗算：每格 0.1 mol O₂，12 格＋14 格＝26 格 ── */
  function check(c, p) {
    const BW = 24, BX = 194;
    const rows = [
      {f: 'CH₄', s: '0.6 × 2 ＝ 1.2', n: 12, col: M, z: 84, q: phase(p, 0.03, 0.24), at: 0},
      {f: 'C₂H₆', s: '0.4 × 3.5 ＝ 1.4', n: 14, col: E, z: 180, q: phase(p, 0.26, 0.48), at: 12}
    ];
    const go = phase(p, 0.52, 0.82), end = ease(phase(p, 0.84, 0.92));
    rows.forEach(r => {
      box(c, 40, r.z, 880, 86, rgba(r.col, r.q > 0 ? 0.8 : 0.35), PANEL, 14, 2.5);
      fitText(c, r.f, 100, r.z + 44, 30, r.col, 100);
      withAlpha(c, r.q * 5, () => fitText(c, r.s, 300, r.z + 44, 30, w, 280));
    });
    box(c, 40, 276, 880, 174, end > 0 ? y : rgba(d, 0.4), '#1a3a30', 14, 3);
    fitText(c, tr('算出來', 'Calculated'), 114, 318, 24, w, 134);
    fitText(c, tr('題目給的', 'Given'), 114, 372, 24, y, 134);
    box(c, BX, 294, BW * 26, 46, rgba(d, 0.35), null, 4, 2);
    box(c, BX, 352, BW * 26, 40, y, rgba(y, 0.16), 4, 2.5);
    fitText(c, '2.6 mol O₂', BX + BW * 13, 373, 25, y, 300);
    const cell = (x, z, h, col) => box(c, x + 1, z, BW - 2, h, col, rgba(col, 0.42), 3, 2);
    let landed = 0;
    rows.forEach(r => {
      const RX = 505;
      for (let i = 0; i < r.n; i++) {
        const f = ease(clamp(r.q * (r.n + 3) / 2 - 1 - i / 2));
        withAlpha(c, f * 1.5, () => cell(lerp(RX + i * BW + 60, RX + i * BW, f), r.z + 22, 42, r.col));
      }
    });
    c.save();                    /* 由合計框上緣落入，不蓋到上方算式 */
    c.beginPath();
    c.rect(42, 278, 876, 170);
    c.clip();
    rows.forEach(r => {
      for (let i = 0; i < r.n; i++) {
        const j = r.at + i, f = ease(clamp(go * 7 - j * 0.23));
        if (f <= 0) continue;
        if (f > 0.98) landed++;
        cell(BX + j * BW, lerp(236, 296, f), 42, r.col);
      }
    });
    c.restore();
    withAlpha(c, go * 5, () => fitText(c, num(landed / 10, 1), 868, 318, 32, landed === 26 ? y : w, 80));
    withAlpha(c, end, () => {
      fitText(c, '0.6 × 2 ＋ 0.4 × 3.5 ＝ 1.2 ＋ 1.4 ＝ 2.6', 480, lerp(406, 422, end), 30, w, 700);
      line(c, 850, 374, 862, 386, g, 6);
      line(c, 862, 386, lerp(862, 886, end), lerp(386, 358, end), g, 6);
    });
  }

  const SCENES = [equations, unknowns, clues, graph, check];

  mount('mix', (c, {n, p}) => {
    const titles = [
      tr('兩種燃料，各要多少氧氣？', 'How Much O₂ Does Each Fuel Need?'),
      tr('看不出比例，就先設未知數', 'Hidden Ratio? Name the Unknowns'),
      tr('兩條線索，解出兩個未知數', 'Two Clues Solve Two Unknowns'),
      tr('用圖看：混合氣落在兩條線之間', 'On a Graph: The Mixture Lies Between'),
      tr('驗算：耗氧量對得上嗎？', 'Check: Does the O₂ Match?')
    ];
    const footers = [
      tr('同樣 1 mol，CH₄ 要 2 mol O₂，C₂H₆ 要 3.5 mol O₂', 'Per 1 mol: CH₄ needs 2 mol O₂, C₂H₆ needs 3.5 mol O₂'),
      tr('只知道總共 1 mol，分界在哪裡還不能確定', 'The total alone cannot fix where the split is'),
      tr('總量 1 mol、耗氧 2.6 mol → x ＝ 0.6，y ＝ 0.4', 'Total 1 mol, O₂ 2.6 mol → x = 0.6, y = 0.4'),
      tr('2.6 比較靠近 2，所以 CH₄ 比較多', '2.6 is closer to 2, so there is more CH₄'),
      tr('CH₄ 0.6 mol、C₂H₆ 0.4 mol，兩條線索都符合', '0.6 mol CH₄ and 0.4 mol C₂H₆ fit both clues')
    ];
    frame(c, titles[n - 1], footers[n - 1]);
    SCENES[n - 1](c, p);
  }, [8, 8, 9, 9, 8]);
})();
