/* hs_chem_22：氧化數＝把電子算給誰（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, lerp, rgba, fade, fitText, line, vec, circ, ball, electron, box, chip, frame, mount} = C22;
  const CL = '#b5dc4a', MG = '#c3cfd6', FE = '#d99a6c';
  const rad = a => a * Math.PI / 180;
  /* 原子表面外、角度 a（0＝右、90＝下）的一對電子位置；t＝兩顆間的半距 */
  const slot = (x, z, r, a, t = 11) => {
    const C = Math.cos(rad(a)), S = Math.sin(rad(a));
    return [[x + r * C - t * S, z + r * S + t * C], [x + r * C + t * S, z + r * S - t * C]];
  };
  const e1 = (c, P, r = 9) => electron(c, P[0], P[1], r);
  const mixP = (A, B, q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q)];
  /* 沿二次曲線飛的電子，後面拖一小段淡尾巴 */
  const bez = (A, K, B, q) => [0, 1].map(i => (1 - q) * (1 - q) * A[i] + 2 * q * (1 - q) * K[i] + q * q * B[i]);
  function fly(c, A, K, B, q) {
    if (q > 0 && q < 1) for (let i = 1; i <= 7; i++) {
      const P = bez(A, K, B, Math.max(0, q - i * 0.022));
      c.beginPath(); c.arc(P[0], P[1], 8 - i * 0.8, 0, TAU); c.fillStyle = rgba(b, 0.34 - i * 0.04); c.fill();
    }
    e1(c, bez(A, K, B, q));
  }
  const hole = (c, P, a) => fade(c, a, () => circ(c, P[0], P[1], 9, b, 2, true));

  /* 1. Mg + Cl₂ → MgCl₂ */
  function s1(c, p, u) {
    const sp = ph(p, 0.1, 0.26), f1 = ph(p, 0.28, 0.48), f2 = ph(p, 0.42, 0.62);
    const done = ph(p, 0.6, 0.68), X = 640, M = [230, 262];
    const zs = [lerp(207, 164, sp), lerp(317, 360, sp)], R = 42;
    fitText(c, 'Mg + Cl₂ → MgCl₂', 230, 104, 28, w, 380);
    fitText(c, tr('反應裡沒有氧', 'No oxygen here'), 230, 142, 24, d, 380);
    /* 鎂 */
    ball(c, M[0], M[1], lerp(52, 44, done), MG, done > 0.5 ? 'Mg²⁺' : 'Mg', 28);
    const src = slot(M[0], M[1], 68, 0, 20);
    const lost = tr('失去 2 個電子', 'Loses 2 electrons');
    fade(c, done, () => { fitText(c, lost, 230, 350, 26, o, 380); chip(c, tr('氧化', 'Oxidized'), 230, 396, o, 26); });
    /* 兩個氯：各自帶走原本共用的一顆，還空一格 */
    [0, 1].forEach(i => {
      const z = zs[i], q = i ? f2 : f1, sg = i ? 1 : -1, full = ph(p, i ? 0.6 : 0.46, i ? 0.66 : 0.52);
      ball(c, X, z, lerp(R, 47, full), CL, full > 0.5 ? 'Cl⁻' : 'Cl', 28);
      const r = lerp(56, 61, full);
      [0, i ? 90 : 270].forEach(a => slot(X, z, r, a).forEach(P => e1(c, P)));
      /* 左側一對是孤對；面向另一個氯的那一側是共用電子 */
      slot(X, z, r, 180).forEach(P => e1(c, P));
      const own = [X + sg * 11, lerp(262, z - sg * r, sp)], gap = [X - sg * 11, z - sg * r];
      e1(c, own);
      hole(c, gap, sp * (1 - full));
      const S = src[i ? 0 : 1], bob = [S[0] + (q ? 0 : 2 * Math.sin(u * 3 + i)), S[1]];
      fly(c, bob, [430, 262 + sg * 30], gap, q);
      fade(c, full, () => {
        fitText(c, tr('得到 1 個電子', 'Gains 1 electron'), 820, z - 22, 24, g, 210);
        chip(c, tr('還原', 'Reduced'), 820, z + 20, g, 24);
      });
    });
    frame(c, tr('沒有氧，也可以是氧化還原', 'Redox does not need oxygen'),
      tr('失去電子＝氧化，得到電子＝還原', 'Losing electrons = oxidation; gaining electrons = reduction'), ph(p, 0.66, 0.76));
  }

  /* 2. H₂O：兩對共用電子整對歸氧 */
  function s2(c, p, u) {
    const O = [480, 205], R = 58, join = ph(p, 0.02, 0.16), pull = ph(p, 0.36, 0.56), res = ph(p, 0.6, 0.7);
    const D = lerp(156, 190, pull);
    [[142.25, 'L'], [37.75, 'R']].forEach(([a], i) => {
      const C = Math.cos(rad(a)), S = Math.sin(rad(a)), sg = i ? 1 : -1;
      const H = [O[0] + D * C, O[1] + D * S];
      fade(c, 1 - pull, () => line(c, O[0], O[1], H[0], H[1], rgba(d, 0.6), 3));
      ball(c, H[0], H[1], 34, w, 'H', 28);
      /* 一顆來自 O、一顆來自 H，先在中間湊成一對，再整對被拉走 */
      const mid = slot(O[0], O[1], 90, a), end = slot(O[0], O[1], R + 13, a);
      const fromO = [O[0] + 71 * C, O[1] + 71 * S], fromH = [O[0] + 109 * C, O[1] + 109 * S];
      const tug = p > 0.18 && p < 0.38 ? 3 * Math.sin(u * 9) : 0;
      [fromO, fromH].forEach((A, j) => {
        const P = mixP(mixP(A, mid[j], join), end[j], pull);
        e1(c, [P[0] + tug * C, P[1] + tug * S]);
      });
      /* 拉力箭頭：指向氧 */
      fade(c, ph(p, 0.18, 0.26) * (1 - ph(p, 0.54, 0.62)), () => {
        const n = [-S * sg * -34, C * sg * -34];
        vec(c, O[0] + 128 * C + n[0], O[1] + 128 * S + n[1], O[0] + 74 * C + n[0], O[1] + 74 * S + n[1], y, 5);
      });
      fade(c, res, () => {
        chip(c, tr('H：+1', 'H: +1'), H[0] + sg * 112, H[1], y, 26);
        fitText(c, tr('價電子 1 → 0', 'Valence 1 → 0'), H[0] + sg * 112, H[1] + 42, 22, d, 200);
      });
    });
    ball(c, O[0], O[1], R, o, 'O', 34);
    [225, 315].forEach(a => slot(O[0], O[1], R + 13, a).forEach(P => e1(c, P)));
    fade(c, pull, () => circ(c, O[0], O[1], R + 30, y, 2.5, true));
    fade(c, ph(p, 0.18, 0.26), () => {
      fitText(c, tr('O 的電負度較大', 'O: more electronegative'), 215, 140, 24, o, 330);
      fitText(c, tr('拉電子的力量較大', 'It pulls electrons harder'), 215, 178, 24, w, 330);
    });
    fade(c, res, () => {
      chip(c, tr('O：−2', 'O: −2'), 700, 140, y, 28);
      fitText(c, tr('價電子 6 → 8', 'Valence 6 → 8'), 700, 184, 22, d, 220);
    });
    fade(c, ph(p, 0.7, 0.8), () => fitText(c, '(−2) + 2 × (+1) = 0', 480, 432, 28, w, 420));
    frame(c, tr('水：共用的電子，整對算給氧', 'Water: count each shared pair for O'),
      tr('這樣算出的假想電荷，就是氧化數', 'This imaginary charge is the oxidation number'), ph(p, 0.72, 0.82));
  }

  /* 3. H₂O₂：O−H 歸 O；O−O 平分 */
  function s3(c, p, u) {
    const R = 48, Z = 205, Ox = [235, 445], pull = ph(p, 0.12, 0.3), cut = ph(p, 0.36, 0.44), sh = ph(p, 0.46, 0.62);
    const res = ph(p, 0.64, 0.72), cmp = ph(p, 0.72, 0.8);
    fade(c, 1 - sh, () => line(c, Ox[0], Z, Ox[1], Z, rgba(d, 0.6), 3));
    Ox.forEach((x, i) => {
      const a = i ? 72 : 108, C = Math.cos(rad(a)), S = Math.sin(rad(a)), D = lerp(134, 158, pull), sg = i ? 1 : -1;
      const H = [x + D * C, Z + D * S];
      fade(c, 1 - pull, () => line(c, x, Z, H[0], H[1], rgba(d, 0.6), 3));
      ball(c, H[0], H[1], 31, w, 'H', 26);
      const A = slot(x, Z, 75, a), B = slot(x, Z, R + 13, a);
      A.forEach((P, j) => e1(c, mixP(P, B[j], pull)));
      ball(c, x, Z, R, o, 'O', 32);
      [270, i ? 0 : 180].forEach(q => slot(x, Z, R + 13, q).forEach(P => e1(c, P)));
      /* O−O 中間的一對：一邊一顆 */
      const wob = sh > 0 ? 0 : 3 * Math.sin(u * 6);
      e1(c, mixP([340 + wob, Z + sg * 12], [x - sg * (R + 13), Z], sh));
      fade(c, res, () => {
        chip(c, tr('O：−1', 'O: −1'), x, 104, y, 26);
        chip(c, '+1', H[0] + sg * 72, H[1], w, 24);
      });
    });
    fade(c, cut, () => {
      line(c, 340, 150, 340, 260, k, 3, true);
      fitText(c, tr('平分', 'Split'), 340, 282, 26, k, 120);
    });
    fade(c, res, () => fitText(c, '2 × (+1) + 2 × (−1) = 0', 340, 432, 26, w, 480));
    /* 和水比較 */
    box(c, 636, 84, 290, 362, rgba(d, 0.5), 'rgba(19,53,46,0.6)', 14, 2);
    [[177, 'H₂O', 8, '−2', 0, 1], [357, 'H₂O₂', 7, '−1', res, cmp]].forEach(([z, f, n, q, a, ac], i) => {
      const al = i ? cmp : ph(p, 0.02, 0.1);
      fade(c, al, () => {
        ball(c, 704, z, 28, o, 'O', 26);
        const spots = [270, 0, 90, 180].flatMap(t => slot(704, z, 41, t, 10));
        spots.slice(0, n).forEach(P => e1(c, P, 8));
        if (n === 7) hole(c, spots[7], 1);
        fitText(c, tr(f + ' 的 O', 'O in ' + f), 838, z - 40, 24, w, 156);
        fitText(c, tr('價電子 6 → ' + n, 'Valence 6 → ' + n), 838, z - 4, 22, d, 156);
        chip(c, q, 838, z + 40, y, 28);
      });
    });
    line(c, 656, 267, 906, 267, rgba(d, 0.4), 2);
    frame(c, tr('雙氧水：同種原子，電子平分', 'H₂O₂: identical atoms split the pair'),
      tr('O 只多分到 1 顆電子，所以是 −1', 'Each O gains only 1 extra electron, so it is −1'), ph(p, 0.74, 0.84));
  }

  /* 黃鐵礦的小方塊晶體 */
  function pyrite(c, x, z, s) {
    const h = s * 0.5, f = (pts, col) => {
      c.beginPath(); pts.forEach(P => c.lineTo(x + P[0], z + P[1])); c.closePath();
      c.fillStyle = col; c.fill(); c.strokeStyle = '#fff0b0'; c.lineWidth = 1.5; c.stroke();
    };
    f([[0, -s], [s, -h], [0, 0], [-s, -h]], '#f0d684');
    f([[-s, -h], [0, 0], [0, s], [-s, h]], '#c9a548');
    f([[s, -h], [0, 0], [0, s], [s, h]], '#a08034');
  }
  /* 4. FeS₂ */
  function s4(c, p, u) {
    const F = [225, 245], Z = 245, X = [540, 740], R = 50;
    const f1 = ph(p, 0.08, 0.26), f2 = ph(p, 0.18, 0.38), ion = ph(p, 0.36, 0.44), sh = ph(p, 0.5, 0.64), res = ph(p, 0.64, 0.72);
    pyrite(c, 82, 114, 26);
    fitText(c, tr('黃鐵礦 FeS₂', 'Pyrite FeS₂'), 124, 114, 24, y, 240, 'left');
    ball(c, F[0], F[1], lerp(50, 42, ion), FE, ion > 0.5 ? 'Fe²⁺' : 'Fe', 28);
    fade(c, 1 - sh, () => line(c, X[0], Z, X[1], Z, rgba(d, 0.6), 3));
    const src = slot(F[0], F[1], 66, 0, 18);
    X.forEach((x, i) => {
      ball(c, x, Z, R, y, 'S', 32);
      const all = [i ? 0 : 180, 90, 270].flatMap(a => slot(x, Z, R + 14, a)), v = i ? 4 : 0;
      all.forEach((P, j) => { if (j !== v) e1(c, P); });
      const q = i ? f2 : f1;
      hole(c, all[v], 1 - ph(q, 0.9, 1));
      fly(c, src[i ? 1 : 0], i ? [500, 40] : [385, 300], all[v], q);
      const sg = i ? 1 : -1, wob = sh > 0 ? 0 : 3 * Math.sin(u * 6);
      e1(c, mixP([640 + wob, Z + sg * 12], [x - sg * (R + 14), Z], sh));
      fade(c, res, () => {
        chip(c, tr('S：−1', 'S: −1'), x, 358, y, 26);
        fitText(c, tr('價電子 6 → 7', 'Valence 6 → 7'), x, 395, 22, d, 190);
      });
    });
    /* 離子的中括號與電荷 */
    fade(c, ion, () => {
      [[447, 1], [833, -1]].forEach(([x, s]) => {
        line(c, x, 162, x, 328, w, 3); line(c, x, 163, x + 14 * s, 163, w, 3); line(c, x, 327, x + 14 * s, 327, w, 3);
      });
      fitText(c, '2−', 857, 164, 28, w, 60);
      fitText(c, tr('整個 S₂ 帶 −2', 'S₂ as a whole: −2'), 640, 122, 24, w, 380);
    });
    fade(c, ph(p, 0.44, 0.52), () => {
      line(c, 640, 196, 640, 296, k, 3, true);
      fitText(c, tr('平分', 'Split'), 640, 312, 24, k, 90);
    });
    fade(c, ion, () => {
      chip(c, tr('Fe：+2', 'Fe: +2'), F[0], 358, y, 26);
      fitText(c, tr('失去 2 顆', 'Loses 2 e⁻'), F[0], 395, 22, d, 220);
    });
    fade(c, ph(p, 0.72, 0.8), () => fitText(c, '(+2) + 2 × (−1) = 0', 480, 435, 28, w, 460));
    frame(c, tr('黃鐵礦：兩個 S 之間也是平分', 'Pyrite: the two S atoms also split the pair'),
      tr('S₂ 共帶 −2，平分後每個 S 是 −1', 'S₂ carries −2 in total, so each S is −1'), ph(p, 0.74, 0.84));
  }

  /* 5. NaClO + 2HCl → NaCl + Cl₂ + H₂O */
  function s5(c, p, u) {
    const Z = {1: 165, 0: 272, '-1': 379}, q = ph(p, 0.26, 0.54), gas = ph(p, 0.56, 0.68), R = 30;
    fitText(c, 'NaClO + 2HCl → NaCl + Cl₂ + H₂O', 510, 94, 26, w, 640);
    fitText(c, tr('氧化數', 'Ox. no.'), 82, 112, 22, d, 110);
    line(c, 125, 135, 125, 415, d, 3);
    [[1, '+1'], [0, '0'], [-1, '−1']].forEach(([n, s]) => {
      line(c, 125, Z[n], 915, Z[n], rgba(n ? d : y, n ? 0.4 : 0.7), 2, true);
      line(c, 115, Z[n], 135, Z[n], d, 3);
      fitText(c, s, 82, Z[n], 28, n ? w : y, 80);
    });
    /* 氣體：黃綠色雲＋旁邊飄動的小 Cl₂ */
    fade(c, gas, () => {
      W5.glow(c, 490, Z[0], 120, CL, 0.5 * gas);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + u * 0.25, x = 490 + 84 * gas * Math.cos(a), z = Z[0] + 44 * gas * Math.sin(a), t = a * 2;
        [-1, 1].forEach(s => C22.dot(c, x + s * 5 * Math.cos(t), z + s * 5 * Math.sin(t), rgba(CL, 0.6), 6));
      }
    });
    const A = [lerp(370, 490 - R, q), lerp(Z[1], Z[0], q)], B = [lerp(610, 490 + R, q), lerp(Z[-1], Z[0], q)];
    /* 起點留下虛線影子 */
    fade(c, q, () => { circ(c, 370, Z[1], R, rgba(CL, 0.7), 2, true); circ(c, 610, Z[-1], R, rgba(CL, 0.7), 2, true); });
    ball(c, A[0], A[1], R, CL, 'Cl', 28); ball(c, B[0], B[1], R, CL, 'Cl', 28);
    fitText(c, tr('NaClO 的 Cl', 'Cl in NaClO'), 412, 140, 24, w, 260, 'left');
    fitText(c, tr('HCl 的 Cl', 'Cl in HCl'), 610, 432, 24, w, 200);
    /* 沒變的那一個 Cl */
    ball(c, 830, Z[-1], 26, CL, 'Cl', 26);
    fitText(c, tr('另一個 Cl 不變', 'Other Cl: no change'), 830, 432, 22, d, 215);
    /* 一顆電子從 HCl 的 Cl 交給 NaClO 的 Cl */
    const ef = ph(p, 0.12, 0.44), S = [B[0] - 22, B[1] - 32], T = [A[0] + 24, A[1] + 31];
    if (ef < 1) fade(c, 1 - ph(p, 0.41, 0.46), () => fly(c, S, [(S[0] + T[0]) / 2 + 20, (S[1] + T[1]) / 2], T, ef));
    /* 升降箭頭 */
    if (q > 0.12) {
      vec(c, 300, Z[1] + 4, 300, lerp(Z[1] + 4, Z[0] - 4, q), g, 6);
      vec(c, 690, Z[-1] - 4, 690, lerp(Z[-1] - 4, Z[0] + 4, q), o, 6);
    }
    fade(c, ph(p, 0.46, 0.56), () => {
      fitText(c, tr('降 1', 'Down 1'), 284, 203, 24, g, 140, 'right');
      fitText(c, tr('被還原', 'Reduced'), 284, 235, 24, g, 140, 'right');
      fitText(c, tr('升 1', 'Up 1'), 706, 302, 24, o, 200, 'left');
      fitText(c, tr('被氧化', 'Oxidized'), 706, 334, 24, o, 200, 'left');
    });
    fade(c, gas, () => fitText(c, tr('Cl₂：黃綠色、有毒', 'Cl₂: yellow-green, toxic'), 590, 208, 24, CL, 320, 'left'));
    frame(c, tr('漂白水加鹽酸：看誰升、誰降', 'Bleach + acid: what goes up, what goes down?'),
      tr('氧化數有升有降，就是氧化還原', 'If oxidation numbers rise and fall, it is redox'), ph(p, 0.68, 0.78));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('oxnum', (c, {n, p, u}) => S[n - 1](c, p, u), [10, 10, 11, 11, 11]);
})();
