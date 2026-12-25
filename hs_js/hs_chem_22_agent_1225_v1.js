/* hs_chem_22：氧化劑與還原劑——碘、雙氧水、過錳酸鉀（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, electron, box, chip, frame, mount} = C22;
  const I2 = '#c07a34', IM = '#b9a8dc', S = '#e6cf57', O = '#ee8377', H = '#e8eef0', MN = '#cc7ce0', MN2 = '#ecd3dc', INK = '#0d201a';
  const BROWN = [178, 98, 20], YEL = [226, 178, 60], CLEAR = [196, 220, 228], PURPLE = [140, 30, 160], PINK = [214, 130, 210];
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  /* 三段漸變：[顏色, 不透明度] */
  const grade = (A, M, B, q) => {
    const [P, Q, t] = q < 0.6 ? [A, M, q / 0.6] : [M, B, (q - 0.6) / 0.4];
    return [P[0].map((v, i) => Math.round(lerp(v, Q[0][i], t))).join(','), lerp(P[1], Q[1], t)];
  };
  const ball = (c, x, z, r, col, label, size) => {
    C22.dot(c, x, z, W5.mix(col, '#0b1a15', 0.45), r);
    C22.ball(c, x, z, r, col, label, size);
  };
  const bond = (c, x, z, X, Z, a = 1) => fade(c, a, () => line(c, x, z, X, Z, '#c9d6d2', 7));
  const bez = (A, K, B, q) => [0, 1].map(i => (1 - q) * (1 - q) * A[i] + 2 * q * (1 - q) * K[i] + q * q * B[i]);
  function fly(c, A, K, B, q, r = 10) {
    if (q > 0 && q < 1) for (let i = 1; i <= 7; i++) {
      const P = bez(A, K, B, Math.max(0, q - i * 0.022));
      c.beginPath(); c.arc(P[0], P[1], (8 - i * 0.8) * r / 10, 0, TAU); c.fillStyle = rgba(b, 0.34 - i * 0.04); c.fill();
    }
    const P = bez(A, K, B, q);
    electron(c, P[0], P[1], r);
  }

  /* ── 燒杯＋滴管：N 滴，每滴落到液面後顏色才改變 ── */
  const BX = 215, BASE = 418, TIP = 206, T0 = 0.08, T1 = 0.72;
  const drops = (p, N) => { const s = clamp((p - T0) / (T1 - T0)) * N, i = Math.min(N - 1, Math.floor(s)); return {i, q: s - i, on: p > T0 && p < T1}; };
  /* 第 i 滴落到液面後的擴散程度 0～1 */
  const landed = (p, N, i) => W5.ease(((p - T0) / (T1 - T0) * N - i - ChemDropper.SPLASH) / 0.9);
  const react = (p, N) => { let s = 0; for (let i = 0; i < N; i++) s += landed(p, N, i); return s / N; };
  function lab(c, p, N, liq, plume, drug, sol, inner) {
    const D = drops(p, N);
    const G = ChemGlass.beaker(c, {x: BX, y: BASE, w: 220, h: 185, level: 0.56 + 0.05 * react(p, N), col: liq[0], colA: liq[1], ticks: false,
      inner: (cc, G) => {
        /* 滴入處先出現的局部變色，再散開 */
        for (let i = 0; i < N; i++) {
          const s = landed(p, N, i);
          if (s <= 0 || s >= 1) continue;
          const R = 16 + 54 * s, z = G.surfY + 14 + 24 * s;
          c.save(); c.beginPath(); c.rect(BX - 104, G.surfY, 208, 200); c.clip();
          c.translate(BX, z); c.scale(1, 0.62);
          const gr = c.createRadialGradient(0, 0, 2, 0, 0, R);
          gr.addColorStop(0, 'rgba(' + plume + ',' + 0.75 * (1 - s) + ')'); gr.addColorStop(1, 'rgba(' + plume + ',0)');
          c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();
        }
        if (inner) inner(G);
      }});
    ChemDropper.draw(c, {x: BX, y: TIP, len: 56, scale: 1.15, col: 'rgba(196,226,240,0.6)',
      fill: lerp(0.85, 0.2, clamp((p - T0) / (T1 - T0))), squeeze: D.on ? ChemDropper.squeezeAt(D.q) : 0});
    if (D.on) ChemDropper.drip(c, {x: BX, tipY: TIP, surfY: G.surfY, q: D.q, r: 6, col: 'rgba(206,232,244,0.95)'});
    line(c, BX + 12, 150, BX + 34, 150, rgba(w, 0.7), 2);
    fitText(c, drug, BX + 42, 151, 24, w, 200, 'left');
    fitText(c, sol, BX, 440, 24, w, 350);
  }
  function swatches(c, z, A, B, n0, n1, i0, i1, a) {
    fitText(c, tr('溶液', 'Solution'), 500, z, 24, w, 120, 'left');
    box(c, 612, z - 21, 130, 42, w, A, 8, 1.5); fitText(c, n0, 677, z + 1, 22, i0, 122);
    vec(c, 750, z, 786, z, d, 4);
    fade(c, a, () => { box(c, 794, z - 21, 130, 42, w, B, 8, 1.5); fitText(c, n1, 859, z + 1, 22, i1, 122); });
  }
  const X = 705;

  /* 1. 碘＋亞硫酸氫鈉：褪色 */
  function s1(c, p, u) {
    const N = 6;
    const liq = grade([BROWN, 0.85], [YEL, 0.6], [CLEAR, 0.2], react(p, N));
    lab(c, p, N, liq, '236,246,250', tr('NaHSO₃ 溶液', 'NaHSO₃(aq)'), tr('碘溶液（含 I₂）', 'Iodine solution (I₂)'));
    fitText(c, 'I₂ + HSO₃⁻ + H₂O', X, 96, 28, w, 440);
    fitText(c, '→ 2I⁻ + SO₄²⁻ + 3H⁺', X, 136, 28, w, 440);
    box(c, 485, 166, 440, 204, rgba(d, 0.5), W5.mix('#5a3a16', '#1d4a4a', react(p, N)), 14, 2);
    /* 三組：HSO₃⁻ 下來碰到 I₂，變成 SO₄²⁻ 與兩個 I⁻ */
    [560, 705, 850].forEach((x, i) => {
      const t = T0 + (T1 - T0) * (i * 2 + 0.8) / N, come = ph(p, t, t + 0.09), s = ph(p, t + 0.09, t + 0.18), done = s > 0.5;
      const wob = 3 * Math.sin(u * 1.6 + i * 2), z = lerp(212, 262, Math.sin(Math.PI * clamp((come + s) / 2)));
      const gap = lerp(24, 33, s);
      [-1, 1].forEach(v => ball(c, x + v * gap, 326 + wob * 0.6, 27, done ? IM : I2, done ? 'I⁻' : 'I', 24));
      fade(c, come, () => ball(c, x, z - 0.4 * wob, 36, S, done ? 'SO₄²⁻' : 'HSO₃⁻', 22));
    });
    swatches(c, 416, 'rgb(' + BROWN + ')', 'rgb(' + CLEAR + ')', tr('黃褐色', 'Brown'), tr('無色', 'Colorless'), '#ffffff', INK, ph(p, 0.7, 0.8));
    frame(c, tr('碘遇到亞硫酸氫根', 'Iodine meets hydrogen sulfite'),
      tr('有顏色的 I₂ 變成無色的 I⁻，溶液褪色', 'Colored I₂ becomes colorless I⁻, so the color fades'), ph(p, 0.74, 0.84));
  }

  /* 2. 電子從 S 移到兩個 I */
  function s2(c, p, u) {
    const e1 = ph(p, 0.18, 0.36), e2 = ph(p, 0.26, 0.44), sep = ph(p, 0.44, 0.54), wat = ph(p, 0.46, 0.62), off = ph(p, 0.62, 0.74);
    const SX = 250, SZ = 262, got = e2 >= 0.97;
    box(c, 35, 74, 890, 380, rgba(d, 0.5), '#16403d', 14, 2);
    /* HSO₃⁻：S 接三個 O，其中一個 O 接 H */
    const wx = lerp(470, 328, wat), wz = lerp(392, SZ, wat);
    bond(c, SX, SZ, SX, SZ - 74); bond(c, SX, SZ, SX - 78, SZ); bond(c, SX, SZ, SX, SZ + 74);
    bond(c, SX, SZ, wx, wz, ph(p, 0.59, 0.63));
    const Hs = [[SX - 126, SZ, 408, 376], [wx + 36, wz + 26, 474, 392], [wx + 40, wz - 20, 540, 376]];
    const hp = Hs.map(([x, z, X1, Z1], i) => i ? [lerp(x, X1, off), lerp(z, Z1, off)] : bez([x, z], [60, 420], [X1, Z1], off));
    bond(c, SX - 78, SZ, SX - 126, SZ, 1 - ph(p, 0.62, 0.65));
    fade(c, ph(p, 0.4, 0.46), () => {
      [1, 2].forEach(i => bond(c, wx, wz, Hs[i][0], Hs[i][1], 1 - ph(p, 0.62, 0.65)));
      ball(c, wx, wz, 28, O, 'O', 24);
      [1, 2].forEach(i => ball(c, hp[i][0], hp[i][1], lerp(18, 24, off), H, off > 0.1 ? 'H⁺' : 'H', 22));
    });
    [[SX, SZ - 74], [SX - 78, SZ], [SX, SZ + 74]].forEach(P => ball(c, P[0], P[1], 28, O, 'O', 24));
    ball(c, SX, SZ, 38, S, 'S', 30);
    ball(c, hp[0][0], hp[0][1], lerp(18, 24, off), H, off > 0.1 ? 'H⁺' : 'H', 22);
    chip(c, got ? '+6' : '+4', SX - 66, SZ - 62, got ? o : y, 26);
    fade(c, ph(p, 0.74, 0.8), () => fitText(c, 'SO₄²⁻', 346, 318, 26, w, 110));
    fade(c, ph(p, 0.4, 0.46) * (1 - ph(p, 0.52, 0.56)), () => fitText(c, 'H₂O', 552, 394, 24, d, 90));
    /* I₂ → 2I⁻ */
    const xa = lerp(620, 592, sep), xb = lerp(692, 752, sep), IZ = 262;
    [[xa, e1], [xb, e2]].forEach(([x, e], i) => {
      const h = e >= 0.97;
      ball(c, x, IZ + 2 * Math.sin(u * 1.5 + i), 40, h ? IM : I2, sep > 0.2 ? 'I⁻' : 'I', 30);
      chip(c, h ? '−1' : '0', x, IZ - 68, h ? g : y, 26);
    });
    fade(c, 1 - ph(p, 0.45, 0.49), () => {
      if (e1 < 1) fly(c, [SX + 46, SZ - 10], [430, 190], [xa - 46, IZ - 10], e1);
      if (e2 < 1) fly(c, [SX + 46, SZ + 12], [500, 420], [xb - 14, IZ + 46], e2);
    });
    fade(c, ph(p, 0.12, 0.18) * (1 - ph(p, 0.44, 0.48)), () => fitText(c, tr('2 個電子', '2 electrons'), 440, 262, 24, b, 180));
    fade(c, ph(p, 0.48, 0.56), () => {
      chip(c, tr('HSO₃⁻＝還原劑', 'HSO₃⁻ = reducing agent'), 230, 108, o, 26);
      fitText(c, tr('S 給出 2 個電子', 'S gives 2 electrons'), 215, 398, 24, w, 330);
      fitText(c, tr('+4 → +6，被氧化', '+4 → +6: oxidized'), 215, 430, 24, o, 330);
    });
    fade(c, ph(p, 0.56, 0.64), () => {
      chip(c, tr('I₂＝氧化劑', 'I₂ = oxidizing agent'), 705, 108, g, 26);
      fitText(c, tr('兩個 I 各得 1 個電子', 'Each I gains 1 electron'), 745, 398, 24, w, 330);
      fitText(c, tr('0 → −1，被還原', '0 → −1: reduced'), 745, 430, 24, g, 330);
    });
    frame(c, tr('誰拿電子、誰給電子', 'Who takes electrons, who gives them'),
      tr('S 給出 2 個電子，剛好讓兩個 I 各拿 1 個', 'S gives 2 electrons: exactly one for each I'), ph(p, 0.74, 0.84));
  }

  /* 3. 雙氧水當氧化劑 */
  function s3(c, p, u) {
    const N = 6;
    const liq = grade([CLEAR, 0.2], [YEL, 0.6], [BROWN, 0.85], react(p, N));
    lab(c, p, N, liq, BROWN.join(','), tr('H₂O₂ 溶液', 'H₂O₂(aq)'), tr('KI 溶液（酸性）', 'KI solution (acidic)'));
    fitText(c, 'H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O', X, 100, 28, w, 440);
    box(c, 485, 130, 440, 254, rgba(d, 0.5), '#16403d', 14, 2);
    const e = ph(p, 0.24, 0.44), br = ph(p, 0.44, 0.54), h = ph(p, 0.5, 0.64), pair = ph(p, 0.56, 0.7), got = e >= 0.97;
    const OZ = 214, IZ = 306;
    const ox = [lerp(675, 600, br), lerp(735, 810, br)], ix = [lerp(600, 678, pair), lerp(810, 732, pair)];
    bond(c, 675, OZ, 735, OZ, 1 - ph(p, 0.43, 0.47));
    [-1, 1].forEach((v, i) => {
      const x = ox[i], hx = x + v * 44, hz = OZ - 18;
      bond(c, x, OZ, hx, hz);
      const Hx = lerp(705 + v * 188, x + v * 34, h), Hz = lerp(262, OZ + 34, h);
      bond(c, x, OZ, Hx, Hz, ph(p, 0.62, 0.66));
      ball(c, x, OZ, 30, O, 'O', 26);
      ball(c, hx, hz, 18, H, 'H', 22);
      ball(c, Hx, Hz, lerp(24, 18, h), H, h > 0.95 ? 'H' : 'H⁺', 22);
      chip(c, got ? '−2' : '−1', x, 158, got ? g : y, 24);
      ball(c, ix[i], IZ + 2 * Math.sin(u * 1.5 + i) * (1 - pair), 30, got ? I2 : IM, got ? 'I' : 'I⁻', 26);
      chip(c, got ? '0' : '−1', ix[i], 358, got ? o : y, 24);
      if (e < 1) fly(c, [ix[i] - v * 24, IZ - 30], [ix[i] - v * 18, 250], [x + v * 10, OZ + 38], e);
    });
    fade(c, ph(p, 0.16, 0.22) * (1 - ph(p, 0.44, 0.5)), () => fitText(c, tr('2 個電子', '2 electrons'), 705, 306, 24, b, 140));
    fade(c, ph(p, 0.66, 0.72), () => {
      fitText(c, 'H₂O', 705, 212, 24, w, 90); vec(c, 676, 212, 656, 212, d, 3); vec(c, 734, 212, 754, 212, d, 3);
      fitText(c, 'I₂', 790, IZ, 26, w, 60);
    });
    swatches(c, 424, 'rgb(' + CLEAR + ')', 'rgb(' + BROWN + ')', tr('無色', 'Colorless'), tr('黃褐色', 'Brown'), INK, '#ffffff', ph(p, 0.7, 0.8));
    frame(c, tr('雙氧水當氧化劑', 'Hydrogen peroxide as an oxidizing agent'),
      tr('H₂O₂ 的 O 得到電子（−1 → −2），I⁻ 被氧化成 I₂', 'O in H₂O₂ gains electrons (−1 → −2); I⁻ is oxidized to I₂'), ph(p, 0.72, 0.82));
  }

  /* 4. 雙氧水當還原劑 */
  function s4(c, p, u) {
    const N = 7, q = react(p, N);
    const liq = grade([PURPLE, 0.88], [PINK, 0.62], [CLEAR, 0.2], q);
    lab(c, p, N, liq, '240,226,246', tr('H₂O₂ 溶液', 'H₂O₂(aq)'), tr('KMnO₄ 溶液（酸性）', 'KMnO₄ solution (acidic)'), G => {
      /* O₂ 氣泡：從溶液各處生成、上升、到液面破掉 */
      const act = ph(p, 0.16, 0.28) * (1 - 0.65 * ph(p, 0.8, 1));
      const n = Math.round(46 * act);
      for (let i = 0; i < n; i++) {
        const f = (u * (0.32 + 0.25 * rnd(i)) + rnd(i + 60)) % 1;
        const z0 = lerp(G.surfY + 45, BASE - 26, rnd(i + 120)), z = lerp(z0, G.surfY + 2, f);
        const x = BX + (rnd(i + 200) - 0.5) * 176 + 3 * Math.sin(u * 3 + i), r = (2 + 3 * rnd(i + 300)) * (0.6 + 0.5 * f);
        c.beginPath(); c.arc(x, z, r, 0, TAU);
        c.fillStyle = 'rgba(240,250,255,0.28)'; c.fill();
        c.strokeStyle = rgba('#f2fbff', f > 0.93 ? (1 - f) / 0.07 : 0.9); c.lineWidth = 1.5; c.stroke();
      }
    });
    fade(c, ph(p, 0.24, 0.32), () => {
      line(c, 296, 366, 346, 366, rgba(w, 0.7), 2);
      fitText(c, tr('O₂ 氣泡', 'O₂ gas'), 352, 366, 24, w, 120, 'left');
    });
    fitText(c, '2MnO₄⁻ + 5H₂O₂ + 6H⁺', X, 96, 28, w, 440);
    fitText(c, '→ 2Mn²⁺ + 5O₂ + 8H₂O', X, 136, 28, w, 440);
    box(c, 485, 164, 440, 208, rgba(d, 0.5), '#16403d', 14, 2);
    /* 5 個 H₂O₂ 各給 2 個電子，2 個 MnO₄⁻ 各收 5 個電子 */
    const MX = [630, 780], MZ = 318, all = ph(p, 0.66, 0.72);
    const cnt = [0, 0], el = [];
    for (let j = 0; j < 10; j++) {
      const i = j >> 1, m = j < 5 ? 0 : 1, t = 0.2 + i * 0.075 + (j % 2) * 0.02, e = ph(p, t, t + 0.14);
      if (e >= 0.97) cnt[m]++;
      const x = 537 + i * 84, sd = j % 2 ? 1 : -1;
      if (e < 0.97) el.push([[x + sd * 12, 246], [(x + MX[m]) / 2, 262], [MX[m] + ((j % 5) - 2) * 14, MZ - 44], e]);
    }
    for (let i = 0; i < 5; i++) {
      const s = p > 0.2 + i * 0.075 + 0.15;
      ball(c, 537 + i * 84, 206 + (s ? 3 * Math.sin(u * 3 + i) : 0), 34, s ? '#cfeaf5' : O, s ? 'O₂' : 'H₂O₂', s ? 26 : 22);
    }
    el.forEach(E => fly(c, ...E, 8));
    MX.forEach((x, m) => {
      const s = cnt[m] === 5;
      ball(c, x, MZ, 42, s ? MN2 : MN, s ? 'Mn²⁺' : 'MnO₄⁻', 22);
      fitText(c, tr('得 ', '+') + cnt[m] + ' e⁻', m ? x + 52 : x - 52, MZ + 28, 22, g, 90, m ? 'left' : 'right');
    });
    fade(c, all, () => {
      fitText(c, tr('O：−1 → 0，給出電子，被氧化', 'O: −1 → 0, gives electrons (oxidized)'), X, 398, 24, o, 440);
      fitText(c, tr('Mn：+7 → +2，得到電子，被還原', 'Mn: +7 → +2, gains electrons (reduced)'), X, 434, 24, g, 440);
    });
    frame(c, tr('雙氧水當還原劑', 'Hydrogen peroxide as a reducing agent'),
      tr('遇到更強的氧化劑 MnO₄⁻，H₂O₂ 改當還原劑', 'Facing the stronger oxidizer MnO₄⁻, H₂O₂ gives electrons'), ph(p, 0.74, 0.84));
  }

  /* 5. 氧化數階梯 */
  const OY = {0: 142, '-1': 264, '-2': 386}, sy = n => ({6: 142, 4: 236, '-2': 386})[n];
  function rung(c, x, wd, z, num, name, col, hot) {
    fitText(c, num, x, z + 1, 26, col, 60, 'right');
    line(c, x + 10, z, x + 26, z, col, 3);
    box(c, x + 32, z - 25, wd, 50, col, hot ? '#4d4517' : '#13352e', 10, hot ? 3.5 : 2.5);
  }
  function s5(c, p, u) {
    fitText(c, tr('氧 O 的氧化數', 'Oxidation number of O'), 250, 92, 26, w, 420);
    line(c, 98, 112, 98, 420, rgba(d, 0.7), 3);
    [[0, 'O₂', o], [-1, 'H₂O₂', y], [-2, 'H₂O', g]].forEach(([n, s, col], i) => fade(c, ph(p, 0.02 + i * 0.04, 0.08 + i * 0.04), () => {
      rung(c, 82, 140, OY[n], n < 0 ? '−' + -n : '0', s, col, n === -1);
      fitText(c, s, 184, OY[n] + 1, 28, w, 130);
    }));
    /* 往上：放出電子；往下：收進電子（電子跟著一起動） */
    const up = ph(p, 0.18, 0.36), dn = ph(p, 0.42, 0.6);
    vec(c, 184, 234, 184, lerp(234, 172, up), o, 6);
    vec(c, 184, 294, 184, lerp(294, 356, dn), g, 6);
    fade(c, ph(p, 0.16, 0.2) * (1 - ph(p, 0.36, 0.39)), () => fly(c, [198, 212], [240, 215], [276, 176], up));
    fade(c, ph(p, 0.4, 0.44) * (1 - ph(p, 0.6, 0.63)), () => fly(c, [276, 356], [240, 320], [198, 318], dn));
    fade(c, ph(p, 0.3, 0.38), () => {
      fitText(c, tr('往上：給出電子', 'Up: gives e⁻'), 294, 188, 24, w, 212, 'left');
      fitText(c, tr('當還原劑', 'reducing agent'), 294, 220, 24, o, 212, 'left');
    });
    fade(c, ph(p, 0.54, 0.62), () => {
      fitText(c, tr('往下：得到電子', 'Down: gains e⁻'), 294, 310, 24, w, 212, 'left');
      fitText(c, tr('當氧化劑', 'oxidizing agent'), 294, 342, 24, g, 212, 'left');
    });
    line(c, 516, 84, 516, 446, rgba(d, 0.34), 2);
    fade(c, ph(p, 0.6, 0.66), () => {
      fitText(c, tr('硫 S 的氧化數', 'Oxidation number of S'), 724, 92, 26, w, 390);
      /* +4 到 −2 之間沒有等比例畫，軸上加斷開記號 */
      line(c, 595, 112, 595, 306, rgba(d, 0.7), 3); line(c, 595, 318, 595, 420, rgba(d, 0.7), 3);
      line(c, 585, 311, 605, 301, d, 3); line(c, 585, 323, 605, 313, d, 3);
    });
    [[4, 'SO₂', y, tr('兩種', 'Either'), tr('都可以', 'one'), 0.64], [6, 'H₂SO₄', g, tr('只能當', 'Oxidizing'), tr('氧化劑', 'agent only'), 0.71], [-2, 'H₂S', o, tr('只能當', 'Reducing'), tr('還原劑', 'agent only'), 0.78]].forEach(([n, s, col, a, e, t]) =>
      fade(c, ph(p, t, t + 0.06), () => {
        const z = sy(n);
        rung(c, 579, 160, z, n < 0 ? '−2' : '+' + n, s, col, n === 4);
        fitText(c, n === 4 ? tr('SO₂、HSO₃⁻', 'SO₂, HSO₃⁻') : s, 691, z + 1, n === 4 ? 24 : 28, w, 150);
        fitText(c, a, 786, z - 14, 22, col, 136, 'left'); fitText(c, e, 786, z + 14, 22, col, 136, 'left');
      }));
    /* 中間價可上可下 */
    fade(c, ph(p, 0.72, 0.78), () => {
      vec(c, 691, sy(4) - 29, 691, sy(6) + 29, o, 5);
      vec(c, 691, sy(4) + 30, 691, 356, g, 5);
    });
    frame(c, tr('中間的氧化數，兩邊都能走', 'A middle oxidation number can go both ways'),
      tr('最高只能當氧化劑，最低只能當還原劑，中間都可以', 'Highest: only oxidizes. Lowest: only reduces. Middle: both.'), ph(p, 0.8, 0.88));
  }

  const F = [s1, s2, s3, s4, s5];
  mount('agent', (c, {n, p, u}) => F[n - 1](c, p, u), [11, 12, 11, 12, 12]);
})();
