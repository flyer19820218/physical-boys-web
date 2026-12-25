/* hs_chem_22：電子守恆＝鋅給幾個，氮就拿幾個（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, TAU, ph, lerp, rgba, fade, fitText, line, vec, dot, circ, ball, electron, box, chip, frame, mount} = C22;
  const N = '#9db4ff', ZN = '#b9c6cc', PP = '#f2a65a', BR = '#c8642c', ACID = '200,225,235';
  const ox = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
  /* 原子外圍 8 個電子位置，從正上方順時針 */
  const slot = (x, z, r, i) => { const a = -Math.PI / 2 + i * TAU / 8; return [x + r * Math.cos(a), z + r * Math.sin(a)]; };
  const bez = (A, K, B, q) => [0, 1].map(i => (1 - q) * (1 - q) * A[i] + 2 * q * (1 - q) * K[i] + q * q * B[i]);
  /* 沿二次曲線飛的電子，後面拖一小段淡尾巴 */
  function fly(c, A, K, B, q, r = 9) {
    if (q > 0 && q < 1) for (let i = 1; i <= 7; i++) {
      const P = bez(A, K, B, Math.max(0, q - i * 0.022));
      dot(c, P[0], P[1], rgba(b, 0.34 - i * 0.04), (r - 1) * (1 - i * 0.1));
    }
    const P = bez(A, K, B, q);
    electron(c, P[0], P[1], r);
  }
  const mid = (A, B, dx = 0, dz = 0) => [(A[0] + B[0]) / 2 + dx, (A[1] + B[1]) / 2 + dz];

  /* 1. 氮的階梯：一格＝1 個電子 */
  const LV = [[5, 'HNO₃', 0], [4, 'NO₂', 1], [2, 'NO', 3], [1, 'N₂O', 4], [0, 'N₂', 5], [-3, 'NH₄⁺', 8]];
  function s1(c, p, u) {
    const Z = n => 132 + 34 * (5 - n), X = k => 195 + 130 * k, W = 130, BOT = 455;
    const hop = k => ph(p, 0.06 + 0.13 * (k - 1), 0.155 + 0.13 * (k - 1));   /* 落到第 k 階 */
    /* 左側刻度 */
    fitText(c, tr('氧化數', 'Ox. no.'), 72, 98, 22, d, 110);
    for (let n = 5; n >= -3; n--) {
      const on = LV.some(L => L[0] === n);
      line(c, 104, Z(n), 118, Z(n), d, 3);
      fitText(c, ox(n), 76, Z(n), 24, on ? y : rgba(d, 0.6), 60);
    }
    line(c, 118, Z(5), 118, Z(-3), d, 3);
    /* 階梯本體 */
    LV.forEach(([n, f, e], k) => {
      const x = X(k) - W / 2, z = Z(n), on = k ? hop(k) : 1;
      const gr = c.createLinearGradient(0, z, 0, BOT);
      gr.addColorStop(0, '#24584b'); gr.addColorStop(1, '#13352e');
      c.fillStyle = gr; c.fillRect(x, z, W, BOT - z);
      line(c, x, z, x + W, z, on > 0.9 ? y : d, 4);
      line(c, x, z, x, BOT, rgba(d, 0.35), 2);
      fitText(c, f, X(k), z + 26, 26, w, 120);
      if (!k) fitText(c, tr('（NO₃⁻）', '(NO₃⁻)'), X(k), z + 60, 24, d, 120);
      else fade(c, k < 5 ? on : ph(p, 0.68, 0.74), () => chip(c, tr('共收 ' + e + ' e⁻', e + ' e⁻ in all'), X(k), k < 5 ? z + 66 : z - 119, b, 22, 98));
    });
    /* 氮球一階一階跳下來 */
    let x = X(0), z = Z(5) - 26, got = 0;
    const H = k => Z(LV[k][0]) - (k ? 49 : 28);
    for (let k = 1; k < 6; k++) {
      const q = hop(k);
      if (q > 0) { x = lerp(X(k - 1), X(k), q); z = lerp(H(k - 1), H(k), q * q) - (k > 1 ? 14 : 6) * Math.sin(Math.PI * q); got = k; }
    }
    ball(c, x, z, 25, N, 'N', 28);
    /* 8 個電子：先排在右上，跟著每一跳飛進來 */
    fade(c, 1 - ph(p, 0.62, 0.68), () => fitText(c, tr('還原劑給的電子', 'e⁻ from the reducing agent'), 750, 92, 24, b, 340));
    LV.forEach(([, , e], k) => {
      if (!k) return;
      for (let i = LV[k - 1][2]; i < e; i++) {
        const A = [648 + i * 29, 130 + 2 * Math.sin(u * 3 + i)], B = slot(x, z, 37, i), a = 0.075 + 0.13 * (k - 1) + 0.005 * (i - LV[k - 1][2]);
        fly(c, A, mid(A, B, 0, -20), B, ph(p, a, a + 0.09), 8);
      }
    });
    frame(c, tr('氮的階梯：從 +5 往下走', 'The nitrogen ladder: down from +5'),
      tr('氧化數每降 1，氮就多收 1 個電子', 'Each drop of 1 means nitrogen takes 1 more electron'), ph(p, 0.72, 0.82));
  }

  /* 2. 電子帳：3 Zn 給 6，2 N 收 6 */
  function s2(c, p, u) {
    const ZX = 150, ZZ = [150, 248, 346], NX = 590, NZ = [178, 318];
    const T = [[0.1, 0.24], [0.13, 0.27], [0.36, 0.5], [0.39, 0.53], [0.56, 0.68], [0.59, 0.71]];
    const f = T.map(t => ph(p, t[0], t[1])), full = [f[2], Math.min(f[4], f[5])].map(q => ph(q, 0.8, 0.84 + 0.16));
    fitText(c, 'Zn → Zn²⁺ + 2 e⁻', 190, 90, 26, o, 330);
    fitText(c, tr('N：+5 → +2', 'N: +5 → +2'), 690, 90, 26, g, 330);
    ZZ.forEach((z, i) => {
      const out = ph(Math.min(f[2 * i], f[2 * i + 1]), 0.1, 0.5);
      ball(c, ZX, z, lerp(38, 32, out), ZN, out > 0.5 ? 'Zn²⁺' : 'Zn', 26);
      fade(c, out, () => fitText(c, tr('給 2', 'gives 2'), 62, z, 24, o, 90));
    });
    NZ.forEach((z, i) => {
      ball(c, NX, z, 40, N, 'N', 32);
      const need = [0, 1, 2].map(j => [NX - 62, z + (j - 1) * 30]);
      need.forEach((P, j) => fade(c, 1 - ph(f[i * 3 + j], 0.9, 1), () => circ(c, P[0], P[1], 11, b, 2, true)));
      chip(c, ox(5 - [0, 1, 2].filter(j => f[i * 3 + j] > 0.97).length), NX + 88, z, y, 26);
      fade(c, full[i], () => {
        fitText(c, tr('收 3 個', 'takes 3'), NX + 145, z - 18, 24, g, 180, 'left');
        fitText(c, tr('變成 NO', 'becomes NO'), NX + 145, z + 18, 24, w, 180, 'left');
      });
    });
    /* 第一個鋅給完，還差一個 */
    fade(c, ph(p, 0.26, 0.31) * (1 - ph(p, 0.42, 0.47)), () => fitText(c, tr('還缺 1 個', '1 more needed'), NX + 145, NZ[0], 24, y, 190, 'left'));
    f.forEach((q, i) => {
      const zi = i >> 1, A = [ZX + 56, ZZ[zi] + (i % 2 ? 14 : -14) + (q ? 0 : 2 * Math.sin(u * 3 + i))];
      const B = [NX - 62, NZ[i < 3 ? 0 : 1] + (i % 3 - 1) * 30];
      fly(c, A, mid(A, B, 0, -26), B, q, 10);
    });
    /* 帳目：左給右拿 */
    fade(c, ph(p, 0.7, 0.77), () => {
      box(c, 90, 400, 780, 50, rgba(d, 0.6), 'rgba(19,53,46,0.8)', 12, 2);
      fitText(c, tr('給：3 × 2 = 6', 'Given: 3 × 2 = 6'), 280, 426, 26, o, 320);
      fitText(c, '=', 480, 426, 32, y, 40);
      fitText(c, tr('拿：2 × 3 = 6', 'Taken: 2 × 3 = 6'), 680, 426, 26, g, 320);
    });
    frame(c, tr('電子帳：給的＝拿的', 'Electron ledger: given = taken'),
      tr('3 個 Zn 剛好配 2 個 N，生成 2 個 NO', '3 Zn exactly match 2 N, giving 2 NO'), ph(p, 0.76, 0.84));
  }

  /* 燒杯裡的鋅片（愈來愈小）；k＝剩下的比例 */
  function zinc(c, x, z, k) {
    c.save(); c.translate(x, z); c.rotate(-0.16);
    const L = 76 * Math.sqrt(k), h = 15 * Math.sqrt(k), gr = c.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, '#eef4f6'); gr.addColorStop(0.5, '#a9b8bf'); gr.addColorStop(1, '#6f7f87');
    W5.rr(c, -L / 2, -h / 2, L, h, 3); c.fillStyle = gr; c.fill();
    c.strokeStyle = '#dfe9ec'; c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  /* 鋅片表面冒出的氣泡，升到液面消失 */
  function bubbles(c, x, z, top, u, a, col, cnt) {
    fade(c, a, () => {
      for (let i = 0; i < cnt; i++) {
        const t = (u * 0.75 + i * 0.618) % 1, X = x + ((i * 37) % 64 - 32) + 3 * Math.sin(u * 4 + i);
        circ(c, X, lerp(z - 8, top + 4, t), 2.5 + 3 * t, rgba(col, 0.9), 1.6, false, rgba(col, 0.25));
      }
    });
  }
  /* 3. 濃、稀硝酸 */
  function s3(c, p, u) {
    const go = ph(p, 0.08, 0.2), sort = ph(p, 0.32, 0.5), eat = lerp(1, 0.3, ph(p, 0.08, 0.95));
    line(c, 480, 78, 480, 374, rgba(d, 0.3), 2);
    [0, 1].forEach(i => {
      const x0 = i ? 500 : 30, X = x0 + 98, BASE = 344, tot = i ? 8 : 4;
      const cloud = front => {
        /* 氣體：濃的是紅棕色雲；稀的 NO 無色，只用淡淡的圈表示 */
        for (let j = 0; j < 12; j++) {
          if ((j % 2 === 0) !== front) continue;
          const t = (u * 0.16 + j / 12) % 1, xx = X + (24 + 34 * t) * Math.sin(j * 2.4 + u * 0.5), zz = lerp(214, 98, t), r = 14 + 20 * t;
          const a = go * Math.min(1, t * 5) * (1 - t);
          if (i) circ(c, xx, zz, 4 + 3 * t, rgba(w, 0.7 * a), 1.6, false);
          else {
            const gr = c.createRadialGradient(xx, zz, 0, xx, zz, r * 1.5);
            gr.addColorStop(0, rgba(BR, 0.75 * a)); gr.addColorStop(1, rgba(BR, 0));
            dot(c, xx, zz, gr, r * 1.5);
          }
        }
      };
      cloud(false);
      ChemGlass.beaker(c, {x: X, y: BASE, w: 136, h: 146, level: 0.55, col: ACID, colA: 0.34, ticks: false,
        inner: (cc, G) => { zinc(cc, X, 306, eat); bubbles(cc, X, 300, G.surfY, u + i, go, i ? w : BR, i ? 10 : 18); }});
      cloud(true);
      fitText(c, i ? tr('鋅＋稀硝酸', 'Zn + dilute acid') : tr('鋅＋濃硝酸', 'Zn + conc. acid'), X, 364, 24, w, 180);
      const tx = x0 + 318;
      fade(c, go, () => {
        fitText(c, i ? tr('無色的 NO', 'Colourless NO') : tr('紅棕色 NO₂', 'Red-brown NO₂'), tx, 98, 26, i ? w : '#f08a52', 230);
        if (i) fitText(c, tr('碰到空氣才變紅棕', 'Browns only in air'), tx, 130, 22, d, 230);
      });
      /* 硝酸的去處：先排在一起，再分成兩群 */
      fitText(c, tr(tot + ' 個 HNO₃ 裡的 N', 'N in ' + tot + ' HNO₃'), tx, 170, 24, w, 230);
      for (let j = 0; j < tot; j++) {
        const m = j - 2, wd = i ? 3 : 2;
        const B = j < 2 ? [x0 + 212 + 38 * j, 216] : [x0 + 212 + 38 * (m % 3), 278 + 40 * Math.floor(m / 3)];
        const A = j < 2 ? [tx - 20 + 40 * j, 216] : [tx - 20 * (wd - 1) + 40 * (m % 3), 256 + 40 * Math.floor(m / 3)];
        const px = lerp(A[0], B[0], sort), pz = lerp(A[1], B[1], sort), gas = j < 2 && sort > 0.5;
        ball(c, px, pz, 17, gas ? (i ? '#dfe8ea' : BR) : N, 'N', 22);
      }
      fade(c, ph(p, 0.48, 0.56), () => {
        fitText(c, i ? tr('變成 NO', 'to NO') : tr('變成 NO₂', 'to NO₂'), x0 + 326, 217, 24, g, 118, 'left');
        fitText(c, tr('當硝酸根', 'as NO₃⁻'), x0 + 326, i ? 299 : 279, 24, N, 118, 'left');
      });
    });
    fade(c, ph(p, 0.56, 0.64), () => fitText(c, tr('濃：', 'Conc.: ') + 'Zn + 4HNO₃ → Zn(NO₃)₂ + 2NO₂ + 2H₂O', 480, 402, 24, '#f08a52', 880));
    fade(c, ph(p, 0.62, 0.7), () => fitText(c, tr('稀：', 'Dilute: ') + '3Zn + 8HNO₃ → 3Zn(NO₃)₂ + 2NO + 4H₂O', 480, 438, 24, w, 880));
    frame(c, tr('濃硝酸和稀硝酸，生成的氣體不同', 'Concentrated or dilute: different gases'),
      tr('一部分硝酸被還原，一部分只當硝酸根', 'Some HNO₃ is reduced; the rest only supplies nitrate'), ph(p, 0.72, 0.82));
  }

  /* 4. 很稀的硝酸：氮走到 −3 */
  function s4(c, p, u) {
    const go = ph(p, 0.08, 0.46), n = 5 - 8 * go, Z = v => 96 + 32 * (5 - v), RX = 262, NX = 334, z = Z(n);
    const eat = lerp(1, 0.3, ph(p, 0.08, 0.95)), BX = 118;
    ChemGlass.beaker(c, {x: BX, y: 318, w: 142, h: 156, level: 0.62, col: ACID, colA: 0.26, ticks: false,
      inner: () => zinc(c, BX, 278, eat)});
    fitText(c, tr('鋅＋很稀的硝酸', 'Very dilute acid'), 122, 342, 24, w, 196);
    fade(c, ph(p, 0.1, 0.2), () => fitText(c, tr('看不到氣體', 'No gas seen'), 118, 104, 24, y, 190));
    /* 直立階梯 */
    line(c, RX, Z(5), RX, Z(-3), d, 3);
    for (let v = 5; v >= -3; v--) {
      line(c, RX, Z(v), NX + 46, Z(v), rgba(d, 0.35), 2);
      if ([5, 0, -3].includes(v)) fitText(c, ox(v), RX - 26, Z(v), 24, y, 46);
    }
    ball(c, NX, z, 25, go > 0.98 ? g : N, 'N', 28);
    for (let i = 0; i < 8; i++) {
      const A = [BX - 28 + i * 8, 266 - i], B = slot(NX, z, 37, i), a = 0.06 + i * 0.046, q = ph(p, a, a + 0.08);
      if (q > 0) fly(c, A, [215, 140], B, q, 8);
    }
    /* 10 個硝酸分三群 */
    const sp = ph(p, 0.48, 0.64), res = ph(p, 0.62, 0.7), GX = 452;
    fitText(c, tr('10 個 HNO₃ 裡的 N', 'N in 10 HNO₃'), 690, 92, 24, w, 400);
    for (let j = 0; j < 10; j++) {
      const A = [(j < 8 ? 600 : 660) + 60 * (j % 4), 150 + 58 * (j >> 2)];
      const B = j < 8 ? [GX + 40 * (j % 4), 144 + 42 * (j >> 2)] : [GX + 120, j === 8 ? 254 : 312];
      ball(c, lerp(A[0], B[0], sp), lerp(A[1], B[1], sp), 18, j === 8 && sp > 0.5 ? g : N, 'N', 22);
    }
    fade(c, res, () => {
      fitText(c, tr('8 個當硝酸根', '8 stay as nitrate'), 606, 148, 24, N, 310, 'left');
      fitText(c, tr('配成 4 個 Zn(NO₃)₂', 'in 4 Zn(NO₃)₂'), 606, 184, 24, w, 310, 'left');
      fitText(c, tr('1 個變成 NH₄⁺', '1 becomes NH₄⁺'), 606, 254, 24, g, 210, 'left');
      fitText(c, tr('1 個當硝酸根', '1 stays as NO₃⁻'), 606, 312, 24, N, 210, 'left');
      line(c, 808, 244, 818, 244, w, 2.5); line(c, 818, 244, 818, 322, w, 2.5); line(c, 808, 322, 818, 322, w, 2.5);
      fitText(c, 'NH₄NO₃', 876, 283, 24, w, 104);
      line(c, 440, 222, 920, 222, rgba(d, 0.3), 2);
    });
    fade(c, ph(p, 0.68, 0.75), () => fitText(c, tr('4 個 Zn 給 8 e⁻ ＝ 1 個 N 收 8 e⁻', '4 Zn give 8 e⁻ = 1 N takes 8 e⁻'), 680, 376, 26, b, 480));
    fade(c, ph(p, 0.72, 0.79), () => fitText(c, '4Zn + 10HNO₃ → 4Zn(NO₃)₂ + NH₄NO₃ + 3H₂O', 480, 434, 26, w, 880));
    frame(c, tr('很稀的硝酸：氮一路走到 −3', 'Very dilute acid: N goes all the way to −3'),
      tr('氮變成銨根留在水裡，所以看不到氣體', 'N stays dissolved as NH₄⁺, so no gas is seen'), ph(p, 0.76, 0.84));
  }

  /* 5. 白磷：同一種原子，有的升、有的降 */
  function s5(c, p, u) {
    const Z = v => 140 + 58 * (1 - v), R = 28, brk = ph(p, 0.08, 0.2), q = ph(p, 0.26, 0.54), res = ph(p, 0.56, 0.65);
    fitText(c, tr('氧化數', 'Ox. no.'), 82, 100, 22, d, 110);
    line(c, 125, 124, 125, 388, d, 3);
    [1, 0, -1, -2, -3].forEach(v => {
      const on = v > -1 || v < -2;
      line(c, 115, Z(v), 135, Z(v), d, 3);
      if (on) line(c, 135, Z(v), 915, Z(v), rgba(v ? d : y, v ? 0.4 : 0.7), 2, true);
      fitText(c, ox(v), 82, Z(v), 26, on ? (v ? w : y) : rgba(d, 0.6), 60);
    });
    /* P₄ 四面體：前面三個、後面一個 */
    const T = [[438, 226], [480, 156], [522, 226], [480, 204]], M = [[300, 198], [600, 198], [700, 198], [800, 198]];
    const E = [[300, Z(-3)], [600, Z(1)], [700, Z(1)], [800, Z(1)]];
    const at = i => [0, 1].map(k => lerp(lerp(T[i][k], M[i][k], brk), E[i][k], q)), Q = [0, 1, 2, 3].map(at);
    fade(c, 1 - brk, () => {
      for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) line(c, Q[i][0], Q[i][1], Q[j][0], Q[j][1], w, 4);
      fitText(c, tr('白磷 P₄：每個 P 都是 0', 'P₄: every P is 0'), 480, 286, 26, w, 460);
    });
    fade(c, q, () => M.forEach(P => circ(c, P[0], P[1], R, rgba(PP, 0.55), 2, true)));
    if (q > 0.2) {
      vec(c, 246, Z(0) + 6, 246, lerp(Z(0) + 6, Z(-3) - 4, q), g, 6);
      vec(c, 860, Z(0) - 4, 860, lerp(Z(0) - 4, Z(1) + 4, q), o, 6);
    }
    [3, 0, 2, 1].forEach(i => ball(c, Q[i][0], Q[i][1], lerp(i === 3 ? 22 : 26, R, brk), PP, 'P', 28));
    /* 三個 P 各交出 1 個電子 */
    fade(c, ph(p, 0.16, 0.22), () => [1, 2, 3].forEach(i => {
      const A = [Q[i][0], Q[i][1] + 40], B = [Q[0][0] + 42 * Math.cos((i - 2) * 0.62), Q[0][1] + 42 * Math.sin((i - 2) * 0.62)], a = 0.24 + 0.05 * (i - 1);
      fly(c, A, [A[0] - 60, 330], B, ph(p, a, a + 0.2), 9);
    }));
    fade(c, res, () => {
      fitText(c, tr('3 個 P：各給 1 e⁻，被氧化', '3 P: each gives 1 e⁻ (oxidized)'), 700, 252, 24, o, 420);
      fitText(c, tr('變成 3 個 H₂PO₂⁻', 'become 3 H₂PO₂⁻'), 700, 288, 24, w, 420);
      fitText(c, tr('1 個 P：收 3 e⁻，被還原', '1 P: takes 3 e⁻ (reduced)'), 372, 344, 24, g, 420, 'left');
      fitText(c, tr('變成 PH₃', 'becomes PH₃'), 372, 398, 24, w, 420, 'left');
    });
    fade(c, ph(p, 0.64, 0.72), () => fitText(c, 'P₄ + 3OH⁻ + 3H₂O → PH₃ + 3H₂PO₂⁻', 480, 437, 28, w, 860));
    frame(c, tr('自身氧化還原：同一種原子，有升有降', 'Disproportionation: one element, up and down'),
      tr('給出 3 × 1 = 3，收下 1 × 3 = 3，剛好相等', 'Given 3 × 1 = 3, taken 1 × 3 = 3: they match'), ph(p, 0.7, 0.8));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('ladder', (c, {n, p, u}) => S[n - 1](c, p, u), [12, 11, 12, 12, 11]);
})();
