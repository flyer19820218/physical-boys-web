/* hs_chem_07 分頁 3：黑斯定律與生成熱（五步；純函式，p 為該步進度）
   能階圖的高度都照比例：每一步只用一個 px/kJ。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, circ} = C07;
  const ease = W5.ease;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const COLS = {H: w, O: o, C: d};

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const atom = (c, e, x, z, r) => ball(c, x, z, r, COLS[e]);
  const mix2 = (P, Q, q, up = 0) => [lerp(P[0], Q[0], q), lerp(P[1], Q[1], q) - up * Math.sin(Math.PI * q)];

  function level(c, x, X, z, col) {
    const gr = c.createLinearGradient(0, z, 0, z + 16);
    gr.addColorStop(0, rgba(col, 0.4)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.fillRect(x, z, X - x, 16);
    line(c, x, z, X, z, col, 5);
  }
  function axis(c) {
    line(c, 62, 440, 62, 100, d, 3);
    vec(c, 62, 112, 62, 92, d, 3);
    fitText(c, tr('能量', 'Energy'), 24, 74, 22, d, 120, 'left');
  }
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 48, 28, w, 760);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }

  /* ── 1 量不到：6 C + 4 O₂ → 4 CO + 2 CO₂，兩種反應的熱進同一個箱子 ── */
  const COLX = [135, 318, 501], ROWY = [195, 335];
  const HEAT = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) HEAT.push([i, 0, j]);        /* C→CO：110 */
  for (const i of [2, 3]) for (let j = 0; j < 5; j++) HEAT.push([i, 1, j]);            /* CO→CO₂：284（約 2:5） */
  function s1(c, p, u) {
    const R = 19;
    box(c, 45, 88, 545, 352, d, '#13352e', 14, 2.5);
    /* 左側進氣口 */
    line(c, 45, 226, 45, 294, '#13352e', 6);
    line(c, 14, 224, 45, 224, d, 2.5); line(c, 14, 296, 45, 296, d, 2.5);
    fitText(c, 'O₂', 26, 202, 22, o, 40);
    const tB = ph(p, 0.44, 0.52);
    c.save(); c.beginPath(); c.rect(14, 80, 940, 370); c.clip();
    fade(c, 1 - tB, () => fitText(c, tr('希望：碳全部變成 CO', 'Goal: turn all the carbon into CO'), 318, 120, 24, b, 510));
    fade(c, ph(p, 0.52, 0.6), () => fitText(c, tr('實際：總有一部分變成 CO₂', 'In reality, some always becomes CO₂'), 318, 120, 24, o, 510));
    fade(c, ph(p, 0.03, 0.1) * (1 - ph(p, 0.2, 0.28)), () => fitText(c, 'C(s)', 78, 400, 22, d, 60));

    /* 第四個 O₂：拆開後分別接上中間兩個 CO */
    const in4 = ph(p, 0.42, 0.52), br = ph(p, 0.52, 0.6);
    const O4 = i => {
      const A = [lerp(-25, 318, in4) + (i ? 15 : -15), 265];
      return mix2(A, [318 - 34, ROWY[i]], br);
    };
    for (let i = 0; i < 6; i++) {
      const j = i >> 1, r = i % 2, t = 0.06 + j * 0.06;
      const go = ph(p, t, t + 0.12), join = ph(p, t + 0.1, t + 0.17), rise = ph(p, t + 0.17, t + 0.28);
      const C0 = [130 + 75 * i, 400], mid = 167.5 + 150 * j;
      const F = [COLX[j], ROWY[r]], two = j === 1 ? br : 0;
      const bob = 3 * Math.sin(u * 2.4 + i * 1.7) * rise * (j === 1 ? 1 - in4 : 1);
      const Cp = mix2(C0, [F[0] - 17 * (1 - two), F[1] + bob], rise);
      const O0 = [lerp(-25, mid, go) + (r ? 15 : -15), 260 + 75 * go * go];
      const Op = mix2(mix2(O0, [C0[0], C0[1] - 32], join), [F[0] + lerp(17, 34, two), F[1] + bob], rise);
      const hot = Math.sin(Math.PI * phase(p, t + 0.1, t + 0.26));
      if (hot > 0) W5.glow(c, Cp[0], Cp[1] - 12, 58, b, 0.5 * hot);
      if (two > 0) W5.glow(c, F[0], F[1], 82, o, 0.7 * Math.sin(Math.PI * phase(p, 0.52, 0.68)));
      atom(c, 'O', Op[0], Op[1], R);
      if (j === 1) { const q = O4(r); atom(c, 'O', q[0], q[1], R); }
      atom(c, 'C', Cp[0], Cp[1], R);
      const lz = F[1] + 40;
      fade(c, rise * (j === 1 ? 1 - ph(p, 0.4, 0.44) : 1), () => fitText(c, 'CO', F[0], lz, 24, b, 90));
      if (j === 1) fade(c, ph(p, 0.6, 0.66), () => fitText(c, 'CO₂', F[0], lz, 24, o, 90));
    }
    c.restore();
    fade(c, ph(p, 0.64, 0.72), () => fitText(c, '6C + 4O₂ → 4CO + 2CO₂', 318, 412, 24, w, 500));

    /* 熱量箱：熱進去後都變成同一種顏色，分不出來源 */
    fitText(c, tr('收集到的熱', 'Heat collected'), 770, 106, 24, y, 290);
    const same = ph(p, 0.74, 0.86);
    box(c, 640, 128, 260, 206, same > 0.5 ? y : d, '#0f2a23', 12, 2.5);
    HEAT.forEach(([i, kind, n], q) => {
      const j = i >> 1, t0 = kind ? 0.56 + n * 0.012 : 0.06 + j * 0.06 + 0.13 + n * 0.02;
      const f = ph(p, t0, t0 + 0.16);
      if (f <= 0) return;
      const s = (q * 7 + 3) % 24, from = kind ? [318, ROWY[i % 2]] : [130 + 75 * i, 385];
      const to = [672 + (s % 6) * 39 + 7 * Math.sin(u * 2.1 + q), 156 + Math.floor(s / 6) * 49 + 8 * Math.cos(u * 1.7 + q * 2)];
      const [x, z] = mix2(from, to, f, 50), col = kind ? o : b;
      W5.glow(c, x, z, 20, same > 0.5 ? y : col, 0.4);
      c.beginPath(); c.arc(x, z, 9, 0, Math.PI * 2); c.fillStyle = W5.mix(col, y, same); c.fill();
    });
    fitText(c, 'C + ½O₂ → CO', 770, 372, 26, w, 290);
    fitText(c, 'ΔH = ?', 770, 416, 32 + 3 * Math.sin(p * 18) * ph(p, 0.7, 0.8), k, 290);
    frameOf(c, tr('只生成 CO 的反應熱，量不到', 'We cannot measure the heat of making only CO'),
      tr('兩種反應的熱混在一起，分不出哪些來自 C → CO', 'Heat from both reactions mixes, so C → CO cannot be isolated'), ph(p, 0.74, 0.86));
  }

  /* ── 2 兩條路徑（0.72 px/kJ） ── */
  function s2(c, p, u) {
    const T = 118, M = T + 110 * 0.72, B = T + 394 * 0.72;
    axis(c);
    level(c, 100, 900, T, w);
    fitText(c, 'C(s) + O₂(g)', 480, 92, 24, w, 260);
    level(c, 100, 900, B, o);
    fitText(c, 'CO₂(g)', 480, B + 34, 24, o, 200);
    fade(c, ph(p, 0.2, 0.28), () => {
      level(c, 570, 900, M, b);
      fitText(c, 'CO(g) + ½O₂(g)', 765, M + 33, 24, b, 260);
    });
    /* 路徑一 */
    const q1 = ph(p, 0.05, 0.22);
    if (q1 > 0.06) vec(c, 250, T, 250, lerp(T, B - 4, q1), o, 6);
    fade(c, ph(p, 0.14, 0.22), () => {
      fitText(c, tr('直接到', 'Direct'), 232, 232, 24, o, 140, 'right');
      fitText(c, '−394 kJ', 232, 266, 26, o, 140, 'right');
    });
    /* 路徑二 */
    const a1 = ph(p, 0.3, 0.38), a2 = ph(p, 0.46, 0.58), ans = ph(p, 0.8, 0.88);
    if (a1 > 0.1) vec(c, 850, T, 850, lerp(T, M - 4, a1), k, 6);
    fade(c, a1 * (1 - ph(p, 0.76, 0.8)), () => fitText(c, '?', 830, 157, 32, k, 80, 'right'));
    fade(c, ans, () => fitText(c, '−110 kJ', 832, 157, 26, k, 140, 'right'));
    if (a2 > 0.06) vec(c, 600, M, 600, lerp(M, B - 4, a2), b, 6);
    fade(c, ph(p, 0.5, 0.58), () => {
      fitText(c, tr('經過 CO', 'Via CO'), 620, 290, 24, b, 200, 'left');
      fitText(c, '−284 kJ', 620, 324, 26, b, 200, 'left');
    });
    /* 把 −284 搬到 −394 旁邊比長度，剩下的一段就是 −110 */
    const mv = ph(p, 0.64, 0.76);
    if (mv > 0) {
      const x = lerp(600, 292, mv);
      fade(c, Math.min(1, mv * 4), () => vec(c, x, M, x, B - 4, b, 6));
      fade(c, ph(p, 0.72, 0.78), () => fitText(c, '−284 kJ', 312, 300, 26, b, 140, 'left'));
      const gap = ph(p, 0.76, 0.82);
      if (gap > 0.1) vec(c, 292, T, 292, lerp(T, M - 3, gap), k, 6);
      fade(c, ph(p, 0.78, 0.86), () => fitText(c, '−110 kJ', 312, 157, 26, k, 140, 'left'));
    }
    /* 兩顆小球：同一起點高度、同一終點 */
    const r = 15, hop = 2.5 * Math.abs(Math.sin(u * 3));
    const drop = ph(p, 0.05, 0.22), roll = ph(p, 0.22, 0.32);
    ball(c, lerp(330, 462, roll), lerp(T, B, drop) - r - 3 - (drop ? 0 : hop), r, o);
    const d1 = ph(p, 0.3, 0.38), r1 = ph(p, 0.38, 0.47), d2 = ph(p, 0.47, 0.58), r2 = ph(p, 0.58, 0.64);
    ball(c, lerp(lerp(875, 545, r1), 498, r2), lerp(lerp(T, M, d1), B, d2) - r - 3 - (p < 0.3 ? hop : 0), r, b);
    const meet = Math.sin(Math.PI * phase(p, 0.6, 0.72));
    if (meet > 0) W5.glow(c, 480, B - 18, 60, y, 0.6 * meet);
    frameOf(c, tr('起點和終點相同，走哪條路總熱量都一樣', 'Same start, same end: same total heat'),
      tr('第一段 = −394 − (−284) = −110 kJ', 'First leg = −394 − (−284) = −110 kJ'), ph(p, 0.8, 0.88));
  }

  /* ── 3 翻轉與相加 ── */
  const MOL = {
    C: [['C', 0]], O2: [['O', -13], ['O', 13]], half: [['O', 0]],
    CO: [['C', -13], ['O', 13]], CO2: [['O', -26], ['C', 0], ['O', 26]]
  };
  const NAME = {C: 'C', O2: 'O₂', half: '½O₂', CO: 'CO', CO2: 'CO₂'};
  function mol(c, key, x, z, a = 1, text = true) {
    fade(c, a, () => {
      MOL[key].forEach(([e, dx]) => atom(c, e, x + dx, z, 16));
      if (text) fitText(c, NAME[key], x, z + 37, 25, w, 110);
    });
  }
  function s3(c, p, u) {
    const Z1 = 112, Z2 = 224, Z3 = 358, X = [165, 310, 490, 640], AR = 400;
    const sign = (s, x, z, a = 1) => fade(c, a, () => fitText(c, s, x, z, 28, d, 40));
    const arr = (z, a = 1, col = d) => fade(c, a, () => vec(c, AR - 26, z, AR + 26, z, col, 4));
    const fl = ph(p, 0.12, 0.32), c1 = ph(p, 0.4, 0.52), c2 = ph(p, 0.54, 0.66), sum = ph(p, 0.7, 0.84);
    fitText(c, '①', 60, Z1, 28, y, 60);
    fitText(c, '②', 60, Z2, 28, y, 60);
    fade(c, ph(p, 0.26, 0.34), () => fitText(c, tr('倒寫', 'Flipped'), 72, Z2 + 34, 22, y, 100));
    /* ① */
    mol(c, 'C', X[0], Z1);
    sign('+', 237, Z1); arr(Z1);
    mol(c, 'CO2', X[2], Z1, 1 - 0.68 * c1);
    /* ①的 O₂：右邊那個 O 被消去，剩 ½O₂ */
    atom(c, 'O', X[1] - 13, Z1, 16);
    fade(c, 1 - 0.68 * c2, () => atom(c, 'O', X[1] + 13, Z1, 16));
    fade(c, 1 - ph(p, 0.62, 0.66), () => fitText(c, 'O₂', X[1], Z1 + 37, 25, w, 110));
    fade(c, ph(p, 0.66, 0.7), () => fitText(c, tr('剩 ½O₂', '½O₂ left'), X[1], Z1 + 37, 24, y, 120));
    /* ②：物質繞過箭頭換邊 */
    const P = (x0, x1, up) => mix2([x0, Z2], [x1, Z2], fl, up);
    const pc = P(X[2], X[1], 38), po = P(X[0], X[2], -40), ph2 = P(X[1], X[3], -40);
    const still = fl < 0.01 || fl > 0.99;
    arr(Z2);
    sign('+', 237, Z2, 1 - fl * 6); sign('+', 565, Z2, fl * 6 - 5);
    mol(c, 'CO', po[0], po[1], 1, true);
    mol(c, 'half', ph2[0], ph2[1], 1 - 0.68 * c2);
    mol(c, 'CO2', pc[0], pc[1], 1 - 0.68 * c1, still || fl > 0.8 || fl < 0.2);
    /* ΔH：翻面變號 */
    fitText(c, 'ΔH = −394 kJ', 810, Z1, 26, o, 220);
    c.save(); c.translate(810, Z2); c.scale(1, Math.max(0.04, Math.abs(Math.cos(Math.PI * fl))));
    fitText(c, fl < 0.5 ? 'ΔH = −284 kJ' : 'ΔH = +284 kJ', 0, 0, 26, fl < 0.5 ? b : g, 220);
    c.restore();
    /* 消去：複製體相向移動、相遇後消失，原位劃線 */
    const kill = (A, Q, key, t0, t1) => {
      const q = ph(p, t0, t0 + (t1 - t0) * 0.7), gone = ph(p, t0 + (t1 - t0) * 0.65, t1);
      if (q <= 0) return;
      const m = [(A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2];
      if (gone < 1) {
        [A, Q].forEach(S => { const v = mix2(S, m, q); mol(c, key, v[0], v[1], 1 - gone, false); });
      }
      W5.glow(c, m[0], m[1], 70, y, 0.8 * Math.sin(Math.PI * gone));
      const hw = key === 'CO2' ? 44 : 18;
      [A, Q].forEach(([x, z]) => line(c, x - hw, z + 18, lerp(x - hw, x + hw, q), lerp(z + 18, z - 18, q), k, 4));
    };
    kill([X[2], Z1], [X[1], Z2], 'CO2', 0.4, 0.54);
    kill([X[1] + 13, Z1], [X[3], Z2], 'half', 0.54, 0.68);
    /* 相加：留下來的物質落到最下面一列 */
    line(c, 40, 296, 40 + 880 * ph(p, 0.66, 0.74), 296, d, 3);
    if (sum > 0) {
      const f = (A, B2) => mix2(A, B2, sum), a = clamp(sum * 5);
      const A1 = f([X[0], Z1], [X[0], Z3]), A2 = f([X[1] - 13, Z1], [X[1], Z3]), A3 = f([X[2], Z2], [X[2], Z3]);
      const done = ph(p, 0.8, 0.86);
      mol(c, 'C', A1[0], A1[1], a, false); mol(c, 'half', A2[0], A2[1], a, false); mol(c, 'CO', A3[0], A3[1], a, false);
      fade(c, done, () => {
        [['C', 0], ['½O₂', 1], ['CO', 2]].forEach(([s, i]) => fitText(c, s, X[i], Z3 + 40, 28, k, 110));
      });
      sign('+', 237, Z3, done); arr(Z3, done, k);
      fitText(c, '①+②', 72, Z3, 26, y, 100);
      /* 兩個 ΔH 落下合成一個 */
      const n1 = mix2([810, Z1], [810, Z3], sum), n2 = mix2([810, Z2], [810, Z3], sum);
      fade(c, a * (1 - done), () => {
        fitText(c, '−394', n1[0] - 45 * sum, n1[1], 26, o, 100);
        fitText(c, '+284', n2[0] + 45 * sum, n2[1], 26, g, 100);
      });
      fade(c, done, () => fitText(c, 'ΔH = −110 kJ', 810, Z3, 30, k, 240));
    }
    frameOf(c, tr('把反應式倒寫、相加，相同的物質消去', 'Flip, add, and cancel matching substances'),
      tr('反應式倒寫，ΔH 變號；反應式相加，ΔH 也相加', 'Flip the equation: ΔH changes sign. Add equations: add ΔH.'), ph(p, 0.8, 0.88));
  }

  /* ── 4 生成熱（0.68 px/kJ） ── */
  const FORM = [
    {x: 205, v: 394, t: 0.06, col: o, el: 'C + O₂', name: 'CO₂(g)', tz: 268,
      at: [['C', -46, 0, 0, 0], ['O', 18, 0, -25, 0], ['O', 44, 0, 25, 0]]},
    {x: 465, v: 286, t: 0.32, col: b, el: 'H₂ + ½O₂', name: 'H₂O(l)', tz: 228, half: 58,
      at: [['H', -54, 3, -19, 5], ['H', -36, 3, 19, 5], ['O', 32, 0, 0, -6]]},
    {x: 710, v: 76, t: 0.56, col: g, el: 'C + 2H₂', name: 'CH₄(g)', tz: 252, rh: 9, rc: 13,
      at: [['H', -14, 5, -15, -19], ['H', 2, 5, 15, -19], ['H', 36, 5, -15, 8], ['H', 52, 5, 15, 8], ['C', -54, 2, 0, -6]]}
  ];
  function s4(c, p, u) {
    const Z0 = 168, sc = 0.68;
    axis(c);
    level(c, 80, 925, Z0, w);
    fitText(c, '0', 42, Z0, 26, w, 40);
    fitText(c, tr('元素 = 0', 'Elements = 0'), 925, Z0 + 26, 22, w, 140, 'right');
    FORM.forEach((F, i) => {
      const q = ph(p, F.t + 0.1, F.t + 0.24), m = ph(p, F.t + 0.02, F.t + 0.12), Z = Z0 + F.v * sc;
      const now = lerp(Z0, Z, q), bob = 2 * Math.sin(u * 3 + i * 2) * (1 - m);
      fitText(c, F.el, F.x, 112, 24, w, 200);
      if (q > 0) {
        level(c, F.x - 100, F.x + 95, now, F.col);
        if (now - Z0 > 10) vec(c, F.x - 86, Z0, F.x - 86, now - 3, F.col, 5);
      }
      fade(c, 0.32 * m, () => F.at.forEach(([e, ax, az]) => atom(c, e, F.x + ax, Z0 - 19 + az, e === 'H' ? F.rh || 11 : F.rc || 15)));
      if (F.half) circ(c, F.x + F.half, Z0 - 19, 14, rgba(o, 0.7), 2, true);
      const hot = Math.sin(Math.PI * phase(p, F.t + 0.06, F.t + 0.24));
      if (hot > 0) W5.glow(c, F.x, now - 25, 70, y, 0.55 * hot);
      F.at.forEach(([e, ax, az, bx, bz]) =>
        atom(c, e, F.x + lerp(ax, bx, m), now - 19 + lerp(az, bz, m) + bob, e === 'H' ? F.rh || 11 : F.rc || 15));
      fade(c, ph(p, F.t + 0.2, F.t + 0.27), () => {
        fitText(c, F.name, F.x + 10, F.tz, 24, F.col, 180);
        fitText(c, '−' + F.v + ' kJ', F.x + 10, F.tz + 36, 28, F.col, 180);
      });
    });
    frameOf(c, tr('生成熱：從穩定元素出發，生成 1 mol 化合物', 'Formation: 1 mol of compound from its elements'),
      tr('穩定元素的生成熱定為 0，其他物質都跟它比高低', 'Stable elements are set to 0; compounds are measured from there'), ph(p, 0.78, 0.86));
  }

  /* ── 5 生成物 − 反應物（0.3 px/kJ）：平台高度＝整個系統的能量 ── */
  /* 每個原子：反應物、元素、生成 CO₂ 之後、全部生成物（相對平台中心、平台面） */
  const Q5 = [
    ['H', [-90, -50], [-72, -13], [-20, -13], [-16, -13]],
    ['H', [-54, -50], [-56, -13], [-4, -13], [22, -13]],
    ['C', [-72, -33], [-107, -18], [-78, -18], [-78, -18]],
    ['H', [-90, -16], [-24, -13], [26, -13], [60, -13]],
    ['H', [-54, -16], [-8, -13], [42, -13], [98, -13]],
    ['O', [-8, -18], [28, -18], [-102, -18], [-102, -18]],
    ['O', [16, -18], [52, -18], [-54, -18], [-54, -18]],
    ['O', [54, -18], [84, -18], [78, -18], [3, -24]],
    ['O', [78, -18], [108, -18], [102, -18], [79, -24]]
  ];
  function s5(c, p, u) {
    const sc = 0.3, E = 126, RZ = E + 76 * sc, M = E + 394 * sc, PZ = E + 966 * sc;
    const XR = 215, XE = 485, XP = 775, rad = e => e === 'H' ? 10 : 14;
    axis(c);
    const go1 = ph(p, 0.08, 0.24), go2 = ph(p, 0.3, 0.42), f1 = ph(p, 0.44, 0.55), f2 = ph(p, 0.58, 0.71);
    const plat = lerp(lerp(E, M, f1), PZ, f2), all = ph(p, 0.74, 0.84);
    level(c, 100, 330, RZ, b);
    fitText(c, 'CH₄ + 2O₂', XR, RZ + 34, 24, b, 200);
    fade(c, ph(p, 0.03, 0.1), () => fitText(c, tr('O₂ 是元素：0', 'Element O₂: 0'), XR - 5, RZ + 66, 22, d, 215));
    level(c, 360, 610, E, w);
    fade(c, ph(p, 0.2, 0.26), () => fitText(c, 'C + 2H₂ + 2O₂', XE + 15, E + 34, 24, w, 200));
    if (go1 > 0.3) vec(c, 345, RZ, 345, lerp(RZ, E, go1), g, 5);
    fade(c, ph(p, 0.2, 0.28), () => fitText(c, tr('拆：+76 kJ', 'Split: +76 kJ'), 338, RZ + 58, 24, g, 200, 'left'));
    /* 組成生成物 */
    fade(c, ph(p, 0.28, 0.34), () => level(c, 640, 910, plat, o));
    if (f1 > 0.06) vec(c, 625, E, 625, lerp(E, M - 3, f1), o, 5);
    if (f2 > 0.06) vec(c, 625, M, 625, lerp(M, PZ - 4, f2), y, 5);
    fade(c, ph(p, 0.5, 0.56), () => fitText(c, 'CO₂：−394 kJ'.replace('：', tr('：', ': ')), 645, 190, 24, o, 260, 'left'));
    fade(c, ph(p, 0.66, 0.72), () => {
      fitText(c, tr('2H₂O：2(−286) kJ', '2H₂O: 2(−286) kJ'), 645, 285, 24, y, 270, 'left');
      fitText(c, 'CO₂ + 2H₂O(l)', XP, 348, 24, o, 260);
    });
    /* 原子：留下淡影，本體往前走 */
    fade(c, 0.3 * go1, () => Q5.forEach(([e, R]) => atom(c, e, XR + R[0], RZ + R[1], rad(e))));
    fade(c, 0.3 * go2, () => Q5.forEach(([e, , L]) => atom(c, e, XE + L[0], E + L[1], rad(e))));
    const hot = Math.max(Math.sin(Math.PI * phase(p, 0.44, 0.56)), Math.sin(Math.PI * phase(p, 0.58, 0.72)));
    if (hot > 0.01) W5.glow(c, XP, plat - 20, 95, y, 0.45 * hot);
    const m1 = ph(p, 0.42, 0.5), m2 = ph(p, 0.56, 0.65);
    Q5.forEach(([e, R, L, N, G], i) => {
      let P = mix2([XR + R[0], RZ + R[1]], [XE + L[0], E + L[1]], go1);
      if (go2 > 0) P = mix2([XE + L[0], E + L[1]], [XP + L[0], E + L[1]], go2);
      if (m1 > 0) { const t = mix2(mix2(L, N, m1, 10), G, m2, 6); P = [XP + t[0], plat + t[1]]; }
      atom(c, e, P[0], P[1] + (p < 0.08 ? Math.sin(u * 4 + i) : 0), rad(e));
    });
    /* 總結：直接從反應物看到生成物 */
    if (all > 0) {
      line(c, 640, PZ, lerp(640, 100, all), PZ, rgba(d, 0.8), 2, true);
      vec(c, 112, RZ, 112, lerp(RZ, PZ - 3, all), k, 6);
      fade(c, ph(p, 0.8, 0.88), () => fitText(c, 'ΔH = −890 kJ', 134, 345, 30, k, 260, 'left'));
    }
    frameOf(c, tr('ΔH = 生成物的生成熱 − 反應物的生成熱', 'ΔH = ΔHf(products) − ΔHf(reactants)'),
      'ΔH = −394 + 2(−286) − (−76) = −890 kJ', ph(p, 0.78, 0.88));
  }

  const S = [s1, s2, s3, s4, s5];
  C07.mount('hess', (c, {n, p, u}) => S[n - 1](c, p, u), [12, 13, 13, 12, 13]);
})();
