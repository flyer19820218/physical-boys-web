/* hs_chem_27 Animation: 鍵線式與不飽和度 (cvs-line, 960 × 540)
   結構式（原子球）收成鍵線式：H 收進 C、C 球縮成折點，座標不變，學生看得到一一對應。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const ez = (u, a, z) => W5.ease((u - a) / (z - a));
  const withA = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore(); };
  const RAD = Math.PI / 180;
  function frame(c, title, foot, fa = 1) {
    fitText(c, title, 480, 48, 30, w, 900); withA(c, fa, () => fitText(c, foot, 480, 502, 26, y, 900));
  }
  /* 原子球：C 深灰白框、H 白、O 珊瑚橘、N 藍 */
  const AT = {C: ['#46554f', w, w], H: ['#f3f1e8', '#9fb0a9', '#17332a'], O: [o, '#ffc3a0', '#17332a'], N: [b, '#c4f0ff', '#17332a']};
  function atom(c, el, x, z, r, a = 1, ring) {
    if (r < 1) return;
    withA(c, a, () => {
      const q = AT[el], gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.1, x, z, r);
      gr.addColorStop(0, el === 'C' ? '#83948d' : '#ffffff'); gr.addColorStop(0.45, q[0]); gr.addColorStop(1, el === 'H' ? '#cfd6d0' : q[0]);
      c.beginPath(); c.arc(x, z, r, 0, 6.2832); c.fillStyle = gr; c.fill(); c.strokeStyle = q[1]; c.lineWidth = 2.5; c.stroke();
      if (ring) { c.beginPath(); c.arc(x, z, r + 5, 0, 6.2832); c.strokeStyle = ring; c.lineWidth = 3.5; c.stroke(); }
      if (r >= 11) fitText(c, el, x, z + 1, el === 'H' ? 22 : 24, q[2], 60);
    });
  }
  const LW = 5.5, sub = n => ('' + n).replace(/\d/g, q => '₀₁₂₃₄₅₆₇₈₉'[q]);
  function seg(c, p, q, f = 1, col = w, lw = LW) { if (f <= 0.01) return; c.save(); c.lineCap = 'round'; line(c, p[0], p[1], lerp(p[0], q[0], f), lerp(p[1], q[1], f), col, lw); c.restore(); }
  /* 縮短兩端 a、z（像素），給有寫字的原子留空 */
  function cut(p, q, a, z) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L; return [[p[0] + ux * a, p[1] + uz * a], [q[0] - ux * z, q[1] - uz * z]]; }
  /* 第二條線：往 side 偏 off、兩端各縮 trim */
  function second(c, p, q, side, f, col = y, trim = 9, off = 11) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * off * side, nz = (q[0] - p[0]) / L * off * side, e = cut(p, q, trim, trim);
    seg(c, [e[0][0] + nx, e[0][1] + nz], [e[1][0] + nx, e[1][1] + nz], f, col);
  }
  const dot = (c, p, r, col) => { c.beginPath(); c.arc(p[0], p[1], r, 0, 6.2832); c.fillStyle = col; c.fill(); };
  const tip = (p, a, L) => [p[0] + L * Math.cos(a * RAD), p[1] + L * Math.sin(a * RAD)];
  /* 結構式→鍵線式：t 0＝原子球，1＝只剩折線。hs＝[C 編號, 角度] */
  function collapse(c, V, B, hs, t, L = 46, rC = 20) {
    const th = clamp(t / 0.55), tc = clamp((t - 0.45) / 0.55);
    hs.forEach(([i, a]) => { const e = tip(V[i], a, L * (1 - th)); withA(c, 1 - th * th, () => seg(c, V[i], e, 1, '#b9c7c0', 4)); });
    B.forEach(([i, j]) => seg(c, V[i], V[j]));
    hs.forEach(([i, a]) => { const e = tip(V[i], a, L * (1 - th)); atom(c, 'H', e[0], e[1], 14 * (1 - 0.3 * th), 1 - th * th * th); });
    V.forEach(p => atom(c, 'C', p[0], p[1], lerp(rC, 3, tc), 1 - tc * tc));
  }

  /* ── 1 折線怎麼讀 ── */
  const zig = (n, x, z, dx, dy) => [...Array(n)].map((_, i) => [x + (i - (n - 1) / 2) * dx, z + (i % 2 ? -dy : dy)]);
  const CH = [[0, 1], [1, 2], [2, 3], [3, 4]];
  const HP = [[0, 90], [0, 150], [0, 210], [1, -62], [1, -118], [2, 62], [2, 118], [3, -62], [3, -118], [4, 90], [4, 30], [4, -30]];
  function step1(c, s) {
    const u = s.u, z = lerp(180, 366, ez(u, 0.9, 2)), T = zig(5, 480, 180, 96, 26), V = zig(5, 480, z, 96, 26), t = clamp((u - 2.2) / 2.2);
    frame(c, tr('端點和轉折點，各藏一個 C', 'Every end and every corner hides a C'), tr('5 個點 ＝ 5 個 C，這條折線是戊烷 C₅H₁₂', '5 points = 5 C atoms: this line is pentane, C₅H₁₂'), ez(u, 7.6, 8.3));
    collapse(c, T, CH, HP, 0); if (u > 0.9) collapse(c, V, CH, HP, t);
    fitText(c, tr('結構式', 'full'), 120, 180, 26, d, 200); withA(c, ez(u, 4.2, 4.8), () => fitText(c, tr('鍵線式', 'line'), 120, 366, 26, y, 200));
    V.forEach((p, i) => {
      const a = ez(u, 4.8 + i * 0.45, 5.15 + i * 0.45), end = i === 0 || i === 4, col = end ? o : b, zz = p[1] + 36; if (a <= 0) return;
      withA(c, 0.45 * a, () => line(c, p[0], T[i][1] + (i % 2 ? 26 : 64), p[0], p[1] - 14, col, 2.5, true));
      dot(c, p, 11 * a, col); withA(c, a, () => fitText(c, '' + (i + 1), p[0], zz, 28, col, 40));
    });
    withA(c, ez(u, 7, 7.5), () => { fitText(c, tr('● 端點', '● end'), 760, 346, 25, o, 170, 'left'); fitText(c, tr('● 轉折點', '● corner'), 760, 386, 25, b, 170, 'left'); });
  }

  /* ── 2 補上 H ── */
  const MV = [[150, 314], [250, 256], [350, 314], [450, 256], [250, 148]], MB = [[0, 1], [1, 2], [2, 3], [1, 4]];
  const MH = [[[0, 90], [0, 150], [0, 210]], [[1, 90]], [[2, 62], [2, 118]], [[3, 30], [3, -30], [3, -90]], [[4, 0], [4, -90], [4, 180]]];
  function step2(c, s) {
    const u = s.u, t0 = i => 0.8 + i * 1.35, nb = [1, 3, 2, 1, 1];
    frame(c, tr('每個 C 補到 4 鍵，就知道有幾個 H', 'Fill each C up to 4 bonds to count H'), tr('2-甲基丁烷：C₅H₁₂', '2-methylbutane: C₅H₁₂'), ez(u, 8.6, 9.2));
    let tot = 0;
    MH.forEach((L, i) => L.forEach(([j, a], m) => { const f = ez(u, t0(i) + 0.3 + m * 0.18, t0(i) + 0.75 + m * 0.18), e = tip(MV[j], a, 50 * f); if (f > 0) { seg(c, MV[j], e, 1, '#b9c7c0', 4); atom(c, 'H', e[0], e[1], 14 * f + 0.01, f); } if (f > 0.9) tot++; }));
    MB.forEach(([i, j]) => seg(c, MV[i], MV[j]));
    MV.forEach((p, i) => { const now = u > t0(i) && u < t0(i) + 1.35; dot(c, p, now ? 12 : 7, now ? y : u > t0(i) ? g : w); });
    fitText(c, tr('已有的鍵', 'bonds'), 640, 104, 24, d, 150); fitText(c, tr('要補的 H', 'H to add'), 830, 104, 24, d, 150); line(c, 560, 126, 910, 126, d, 2);
    nb.forEach((n, i) => withA(c, ez(u, t0(i), t0(i) + 0.3), () => {
      const z = 156 + i * 46, now = u < t0(i) + 1.35;
      if (now) box(c, 560, z - 21, 350, 42, y, rgba(y, 0.12), 8);
      for (let k = 0; k < 4; k++) line(c, 594 + k * 24, z - 11, 594 + k * 24, z + 11, k < n ? w : rgba(b, 0.45), 5);
      fitText(c, '4 − ' + n + ' ＝ ' + (4 - n), 830, z, 26, now ? y : w, 150);
    }));
    line(c, 560, 386, 910, 386, d, 2);
    fitText(c, tr('H 共 ', 'H total: ') + tot, 830, 418, 30, tot === 12 ? g : b, 190);
    withA(c, ez(u, 7.7, 8.2), () => fitText(c, '3 ＋ 1 ＋ 2 ＋ 3 ＋ 3 ＝ 12', 300, 418, 30, g, 460));
  }

  /* ── 3 雜原子 ── */
  const BV = [[110, 330], [210, 272], [310, 330], [410, 272]], BO = [210, 164], BH = [[0, 90], [0, 150], [0, 210], [1, -28], [2, 62], [2, 118], [3, 30], [3, -30], [3, -90]];
  function step3(c, s) {
    const u = s.u, t = clamp((u - 1) / 2.6), r = clamp((t - 0.45) / 0.55);
    frame(c, tr('O、N 要寫出來，上面的 H 也要寫', 'Write O and N, and the H on them'), tr('只有接在 C 上的 H 可以省略', 'Only H attached to C may be left out'), ez(u, 8, 8.7));
    const hx = lerp(262, 238, r), e = cut(BV[1], BO, 0, 28 * r); seg(c, e[0], e[1]);
    withA(c, 1 - r, () => seg(c, BO, [262, 164], 1, '#b9c7c0', 4));
    collapse(c, BV, [[0, 1], [1, 2], [2, 3]], BH, t);
    withA(c, 1 - r, () => { atom(c, 'O', BO[0], BO[1], 20); atom(c, 'H', 262, 164, 14); });
    withA(c, r, () => { fitText(c, 'O', BO[0], BO[1], 36, o, 40); fitText(c, 'H', hx, BO[1], 36, w, 40); });
    withA(c, ez(u, 3.7, 4.2), () => { box(c, 184, 138, 82, 52, y, null, 12, 3); fitText(c, tr('不能省', 'must be written'), 280, 164, 24, y, 190, 'left'); });
    /* 數 H：C 上的 9 個＋O 上的 1 個 */
    [3, 1, 2, 3].forEach((n, i) => withA(c, ez(u, 4.4 + i * 0.4, 4.8 + i * 0.4), () => { dot(c, BV[i], 9, b); fitText(c, n + ' H', BV[i][0], BV[i][1] + (i % 2 ? (i === 1 ? 38 : -34) : 38), 25, b, 70); }));
    withA(c, ez(u, 6, 6.5), () => fitText(c, tr('C 上的 H：3＋1＋2＋3 ＝ 9', 'H on C: 3+1+2+3 = 9'), 260, 412, 25, b, 440));
    withA(c, ez(u, 6.6, 7.1), () => fitText(c, tr('加 O 上的 1 個 → C₄H₁₀O（2-丁醇）', 'plus 1 on O → C₄H₁₀O (2-butanol)'), 260, 452, 25, g, 470));
    /* N 的例子：乙胺，同樣的收法 */
    line(c, 540, 110, 540, 450, rgba(d, 0.35), 2);
    const N = [[640, 300], [730, 248]], NN = [820, 300], q = clamp((u - 1.4) / 2.6), v = clamp((q - 0.45) / 0.55), f = cut(N[1], NN, 0, 24 * v);
    seg(c, f[0], f[1]); withA(c, 1 - v, () => [90, -30].forEach(a => seg(c, NN, tip(NN, a, 48), 1, '#b9c7c0', 4)));
    collapse(c, N, [[0, 1]], [[0, 90], [0, 150], [0, 210], [1, -62], [1, -118]], q);
    withA(c, 1 - v, () => { atom(c, 'N', NN[0], NN[1], 20); [90, -30].forEach(a => { const p = tip(NN, a, 48); atom(c, 'H', p[0], p[1], 14); }); });
    withA(c, v, () => { fitText(c, 'N', NN[0], NN[1], 36, b, 40); fitText(c, 'H₂', NN[0] + 16, NN[1], 36, w, 60, 'left'); });
    withA(c, ez(u, 7.2, 7.8), () => fitText(c, tr('乙胺 C₂H₇N', 'ethylamine C₂H₇N'), 740, 412, 26, w, 330));
  }

  /* ── 4 不飽和度 ── */
  function step4(c, s) {
    const u = s.u, X = [128, 363, 597, 832], z = 232, Z = zig(4, 0, 0, 50, 16);
    const SQ = [[-32, 32], [-32, -32], [32, -32], [32, 32]], YN = [[-76, 14], [-22, 14], [32, 14], [80, -16]];
    frame(c, tr('比飽和時每少 2 個 H，不飽和度加 1', 'Every 2 H missing adds 1 unsaturation'), tr('雙鍵或環 ＝ 1，參鍵 ＝ 2；公式裡 O 不用算', 'Double bond or ring = 1, triple bond = 2; ignore O'), ez(u, 7.8, 8.5));
    fitText(c, tr('不飽和度 ＝', 'Unsaturation ='), 420, 112, 27, w, 240, 'right'); fitText(c, '2C ＋ 2 ＋ N − H − X', 600, 92, 27, w, 330); line(c, 440, 112, 760, 112, w, 3); fitText(c, '2', 600, 134, 27, w, 40);
    fitText(c, tr('X：鹵素', 'X: halogen'), 780, 112, 23, d, 160, 'left');
    [[tr('丁烷', 'butane'), 10, w, 0], [tr('雙鍵', 'double bond'), 8, y, 1], [tr('環', 'ring'), 8, g, 1], [tr('參鍵', 'triple bond'), 6, o, 2]].forEach((q, i) => {
      const t0 = i ? 0.8 + (i - 1) * 2 : 0, t = i ? ez(u, t0 + 0.3, t0 + 1.4) : 1, fin = i === 2 ? SQ : i === 3 ? YN : Z;
      const V = Z.map((p, j) => [X[i] + lerp(p[0] * 1.05, fin[j][0], t), z + lerp(p[1], fin[j][1], t)]);
      withA(c, i ? ez(u, t0 - 0.2, t0 + 0.2) : 1, () => {
        for (let j = 0; j < 3; j++) seg(c, V[j], V[j + 1]);
        if (i === 1) second(c, V[0], V[1], 1, t, y, 5);
        if (i === 2) seg(c, V[3], V[0], ez(u, t0 + 1, t0 + 1.5), g);
        if (i === 3) { second(c, V[0], V[1], 1, t, o, 3, 10); second(c, V[0], V[1], -1, t, o, 3, 10); }
        /* 被拿走的 H 成對離開，落到下方排好 */
        const n = 10 - q[1];
        for (let j = 0; j < n; j++) { const v = ez(u, t0 + 0.3 + j * 0.08, t0 + 1.4 + j * 0.08), from = V[i === 2 ? (j ? 3 : 0) : j % 2]; atom(c, 'H', lerp(from[0], X[i] + (j - (n - 1) / 2) * 31 + (n > 2 ? (j < 2 ? -5 : 5) : 0), v), lerp(from[1], 322, v), 14, clamp(v * 3)); }
        fitText(c, q[0], X[i], 176, 25, q[2], 200);
        const a = i ? ez(u, t0 + 1.4, t0 + 1.8) : 1;
        withA(c, a, () => { fitText(c, i ? tr('少 ' + n + ' 個', n + ' fewer') : tr('H 最多', 'most H'), X[i], 358, 23, i ? b : d, 200); fitText(c, 'C₄H' + sub(q[1]), X[i], 396, 28, w, 160); });
        withA(c, a, () => { fitText(c, '(10 − ' + q[1] + ') / 2 ＝ ' + q[3], X[i], 442, 26, q[2], 220); });
      });
    });
  }

  /* ── 5 苯環 4、阿斯匹靈 6 ── */
  function step5(c, s) {
    const u = s.u, K = 1.12, O0 = [180, 330], at = (x, z) => [O0[0] + x * K, O0[1] + z * K];
    frame(c, tr('苯環一個就算 4', 'One benzene ring counts as 4'), tr('阿斯匹靈 C₉H₈O₄：(2×9 ＋ 2 − 8) / 2 ＝ 6', 'Aspirin C₉H₈O₄: (2×9 + 2 − 8) / 2 = 6'), ez(u, 8.6, 9.2));
    const hex = [-90, -30, 30, 90, 150, 210].map(a => at(60 * Math.cos(a * RAD), 60 * Math.sin(a * RAD))), t = ez(u, 0.5, 2);
    /* 一條 6 碳折線逐漸轉彎捲成六邊形：內插每段的方向，鏈不會自己交叉 */
    const R = 60 * K, V = [[0, 0]];
    for (let i = 0; i < 5; i++) V.push(tip(V[i], lerp(i % 2 ? 30 : -30, 30 + 60 * i, t), R));
    const mx = V.reduce((n, p) => n + p[0], 0) / 6, mz = V.reduce((n, p) => n + p[1], 0) / 6, sx = lerp(236, O0[0], t);
    V.forEach(p => { p[0] += sx - mx; p[1] += O0[1] - mz; });
    const tc = ez(u, 1.9, 2.4), db = [2.7, 3.3, 3.9].map(q => ez(u, q, q + 0.45));
    for (let i = 0; i < 5; i++) seg(c, V[i], V[i + 1]);
    seg(c, V[5], V[0], tc, u < 2.8 ? g : w);
    [[0, 1], [2, 3], [4, 5]].forEach(([i, j], m) => second(c, V[i], V[j], 1, db[m], y, 9, 12));
    /* 取代基：COOH 與 OCOCH₃ */
    const G = {c1: at(0, -120), o1: at(-52, -150), oh: at(52, -150), o2: at(104, -60), c2: at(156, -30), o3: at(156, 34), me: at(208, -60)};
    const gr = (p, q, t0, a = 0, z = 0, col) => { const e = cut(p, q, a, z); seg(c, e[0], e[1], ez(u, t0, t0 + 0.4), col); };
    const dbl = (p, q, t0) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L * 5, nz = (q[0] - p[0]) / L * 5; [1, -1].forEach(k => gr([p[0] + nx * k, p[1] + nz * k], [q[0] + nx * k, q[1] + nz * k], t0, 0, 20, o)); };
    if (u > 5) {
      gr(hex[0], G.c1, 5.1); gr(G.c1, G.oh, 5.5, 0, 20); dbl(G.c1, G.o1, 5.5);
      gr(hex[1], G.o2, 6.1, 0, 20); gr(G.o2, G.c2, 6.4, 20, 0); gr(G.c2, G.me, 6.8); dbl(G.c2, G.o3, 6.8);
      [['o1', 5.8, o], ['oh', 5.8, w], ['o2', 6.3, w], ['o3', 7.1, o]].forEach(([k, t0, col]) => withA(c, ez(u, t0, t0 + 0.3), () => { fitText(c, 'O', G[k][0], G[k][1], 30, col, 40); if (k === 'oh') fitText(c, 'H', G[k][0] + 12, G[k][1], 30, w, 40, 'left'); }));
    }
    /* 右側計數：每成立一項，亮一格 */
    const cell = (x, z, a, col) => { box(c, x - 20, z - 20, 40, 40, rgba(d, 0.5), '#14302a', 8); withA(c, a, () => box(c, x - 20 * a, z - 20 * a, 40 * a, 40 * a, col, rgba(col, 0.6), 8)); };
    const RX = 500, co = [ez(u, 5.9, 6.3), ez(u, 7.2, 7.6)], n = Math.round(tc) + db.reduce((v, q) => v + (q > 0.9 ? 1 : 0), 0) + co.reduce((v, q) => v + (q > 0.9 ? 1 : 0), 0);
    const row = (z, name, val, col) => { fitText(c, name, RX, z, 25, col, 210, 'left'); val.forEach((a, i) => cell(740 + i * 50, z, a, col)); };
    row(130, tr('環', 'ring'), [tc], g); row(188, tr('環內雙鍵 ×3', '3 C=C in ring'), db, y);
    withA(c, ez(u, 4.3, 4.8), () => { line(c, RX, 224, 910, 224, d, 2); fitText(c, tr('苯環 ＝ 1 ＋ 3 ＝ 4', 'benzene ring = 1 + 3 = 4'), RX, 254, 29, w, 400, 'left'); });
    withA(c, ez(u, 5.1, 5.6), () => row(312, tr('C＝O 雙鍵 ×2', '2 C=O bonds'), co, o));
    fitText(c, tr('不飽和度', 'Unsaturation'), 590, 408, 28, w, 200); box(c, 716, 366, 100, 84, n === 6 || n === 4 ? y : d, '#14302a', 14, 3); fitText(c, '' + n, 766, 410, 52, y, 90);
  }
  mount('line', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), [10, 11, 10, 10, 11]);
})();
