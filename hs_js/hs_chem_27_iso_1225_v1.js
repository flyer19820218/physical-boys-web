/* hs_chem_27 Animation: 烷烯炔與同分異構物 (cvs-iso, 960 × 540)
   分子＝{at:{id:[元素,x,y]}, bd:{'a-b':鍵數}}；兩個狀態之間用 morph 內插，鍵數 0→1 由兩端長出、1→2 分成兩條。
   C₄H₈ 含順反共 6 種：1-丁烯、順-2-丁烯、反-2-丁烯、2-甲基丙烯、環丁烷、甲基環丙烷。 */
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
  const COLX = [168, 480, 792];

  function mol(cs, hs, bd, L = 36) {
    const at = {}, B = Object.assign({}, bd);
    for (const i in cs) at[i] = ['C', cs[i][0], cs[i][1]];
    hs.forEach(([id, p, a]) => { at[id] = ['H', cs[p][0] + L * Math.cos(a * RAD), cs[p][1] + L * Math.sin(a * RAD)]; B[p + '-' + id] = 1; });
    return {at, bd: B};
  }
  /* ta：原子移動進度（數字或 id→數字）；tb：鍵的進度；arc：某些原子走弧線 {id:[dx,dy]} */
  function morph(A, Z, ta, tb = ta, arc = {}) {
    const f = typeof ta === 'function' ? ta : () => ta, at = {}, bd = {};
    for (const i in A.at) {
      const p = A.at[i], q = Z.at[i] || p, t = f(i), k = Math.sin(Math.PI * t), v = arc[i] || [0, 0];
      at[i] = [p[0], lerp(p[1], q[1], t) + v[0] * k, lerp(p[2], q[2], t) + v[1] * k];
    }
    new Set([...Object.keys(A.bd), ...Object.keys(Z.bd)]).forEach(k => {
      const p = A.bd[k] || 0, q = Z.bd[k] || 0;
      bd[k] = p && q ? lerp(p, q, tb) : p ? p * (1 - clamp(tb * 2.5)) : q * clamp((tb - 0.6) * 2.5);
    });
    return {at, bd};
  }
  function bond(c, x1, z1, x2, z2, n, col) {
    const L = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / L, nz = (x2 - x1) / L;
    const ln = (off, f = 1) => {
      const a = [x1 + nx * off, z1 + nz * off], e = [x2 + nx * off, z2 + nz * off];
      if (f >= 0.99) return line(c, a[0], a[1], e[0], e[1], col, 4.5);
      const h = f / 2; line(c, a[0], a[1], lerp(a[0], e[0], h), lerp(a[1], e[1], h), col, 4.5); line(c, e[0], e[1], lerp(e[0], a[0], h), lerp(e[1], a[1], h), col, 4.5);
    };
    if (n <= 0.02) return;
    if (n <= 1.01) return ln(0, n);
    const s = n <= 2 ? 5 * (n - 1) : 5 + 4 * (n - 2); ln(s); ln(-s); if (n > 2.02) ln(0, n - 2);
  }
  function draw(c, M, X, Z, k = 1, opt = {}) {
    const {hA = 1, rC = 18, rH = 13, ring = {}, bcol = {}} = opt, P = i => [X + M.at[i][1] * k, Z + M.at[i][2] * k];
    for (const q in M.bd) {
      const [i, j] = q.split('-'); if (!M.at[i] || !M.at[j]) continue;
      const h = M.at[i][0] === 'H' || M.at[j][0] === 'H', p = P(i), r = P(j);
      withA(c, h ? hA : 1, () => bond(c, p[0], p[1], r[0], r[1], M.bd[q], M.bd[q] > 1.5 ? y : bcol[q] || (h ? '#b9c7c0' : w)));
    }
    Object.keys(M.at).sort((p, q) => (M.at[p][0] === 'C' ? 0 : 1) - (M.at[q][0] === 'C' ? 0 : 1)).forEach(i => {
      const h = M.at[i][0] === 'H', p = P(i); atom(c, M.at[i][0], p[0], p[1], h ? rH : rC, h ? hA : 1, ring[i]);
    });
  }

  /* ── 1 烷、烯、炔 ── */
  const C2 = {1: [-44, 0], 2: [44, 0]}, L1 = 58;
  const ETHANE = mol(C2, [['a', 1, -90], ['b', 1, 180], ['e', 1, 90], ['f', 2, -90], ['g', 2, 0], ['h', 2, 90]], {'1-2': 1}, L1);
  const gone = (M, i, j) => { M.at[i] = ['H', -156 - 15, -92]; M.at[j] = ['H', -156 + 15, -92]; M.bd[i + '-' + j] = 1; return M; };
  const ETHENE = mol(C2, [['b', 1, -120], ['e', 1, 120], ['g', 2, -60], ['h', 2, 60]], {'1-2': 2}, L1);
  const ETHENE_ = gone(mol(C2, [['b', 1, -120], ['e', 1, 120], ['g', 2, -60], ['h', 2, 60]], {'1-2': 2}, L1), 'a', 'f');
  const ETHYNE_ = gone(mol(C2, [['e', 1, 180], ['h', 2, 0]], {'1-2': 3}, L1), 'b', 'g');
  function step1(c, s) {
    const u = s.u, zz = 218, info = [[tr('乙烷', 'ethane'), 'C₂H₆', tr('烷', 'alkane'), 'CₙH₂ₙ₊₂', g], [tr('乙烯', 'ethene'), 'C₂H₄', tr('烯', 'alkene'), 'CₙH₂ₙ', y], [tr('乙炔', 'ethyne'), 'C₂H₂', tr('炔', 'alkyne'), 'CₙH₂ₙ₋₂', o]];
    frame(c, tr('C 和 C 之間多一條鍵，就少 2 個 H', 'One more C–C bond means two fewer H'), tr('單鍵是烷，雙鍵是烯，參鍵是炔', 'Single: alkane. Double: alkene. Triple: alkyne.'), ez(u, 7.6, 8.4));
    const on = [ez(u, 0, 0.6), ez(u, 3.2, 3.9), ez(u, 6.6, 7.3)];
    info.forEach((q, i) => withA(c, on[i], () => {
      fitText(c, q[0], COLX[i] - 50, 338, 28, w, 130); fitText(c, q[1], COLX[i] + 56, 338, 30, w, 110);
      box(c, COLX[i] - 128, 372, 256, 66, q[4], rgba(q[4], 0.14), 14); fitText(c, q[2], COLX[i] - 72, 406, 27, q[4], 100); fitText(c, q[3], COLX[i] + 50, 406, 31, q[4], 150);
    }));
    draw(c, ETHANE, COLX[0], zz);
    [[1.0, ETHANE, ETHENE_, ['a', 'f']], [4.4, ETHENE, ETHYNE_, ['b', 'g']]].forEach(([t0, A, Z, off], i) => {
      if (u < t0) return;
      const X = lerp(COLX[i], COLX[i + 1], ez(u, t0, t0 + 1)), v = u - t0 - 1;
      const M = morph(A, Z, id => off.includes(id) ? ez(v, 0.2, 1.7) : ez(v, 0.8, 1.7), ez(v, 0.2, 1.8), {[off[1]]: [0, -26]});
      const rg = v < 2 ? {[off[0]]: b, [off[1]]: b} : {};
      draw(c, M, X, zz, 1, {ring: rg});
      withA(c, ez(v, 1.4, 2), () => { fitText(c, '−2 H', COLX[i] + 156, zz - 54, 24, b, 70); vec(c, COLX[i] + 130, zz, COLX[i] + 184, zz, b, 4); });
    });
  }

  /* ── 2 取名 ── */
  function step2(c, s) {
    const u = s.u, xs = [300, 420, 540, 660], z0 = 214, br = [420, 122], col = u < 2.0 ? d : g;
    frame(c, tr('取名：找最長碳鏈，再編號', 'Naming: longest chain, then number it'), '', 0);
    const pth = (P, f, cl) => { const n = P.length - 1, t = f * n; for (let i = 0; i < n; i++) { const q = clamp(t - i); if (q > 0) { c.save(); c.lineCap = 'round'; line(c, P[i][0], P[i][1], lerp(P[i][0], P[i + 1][0], q), lerp(P[i][1], P[i + 1][1], q), rgba(cl, 0.5), 50); c.restore(); } } return Math.min(n + 1, Math.floor(t + 0.02) + 1); };
    const main = xs.map(x => [x, z0]);
    let cnt = 0;
    if (u < 2.0) cnt = pth([main[0], main[1], br], ez(u, 0.4, 1.4), o); else cnt = pth(main, ez(u, 2.1, 3.4), g);
    line(c, xs[0], z0, xs[3], z0, w, 5); line(c, 420, z0, br[0], br[1], w, 5);
    main.forEach(p => atom(c, 'C', p[0], p[1], 21)); atom(c, 'C', br[0], br[1], 21, 1, u > 5.6 ? o : null);
    if (u > 0.4) fitText(c, u < 2 ? tr(cnt + ' 個 C' + (cnt > 2 ? '，不是最長' : ''), cnt + ' C' + (cnt > 2 ? ', not longest' : '')) : tr(cnt + ' 個 C' + (cnt > 3 ? '，最長' : ''), cnt + ' C' + (cnt > 3 ? ', longest' : '')), 710, z0, 25, u < 2 ? o : col, 230, 'left');
    fitText(c, tr('（H 省略不畫）', '(H not shown)'), 710, 122, 22, d, 220, 'left');
    /* 兩個方向編號，比較支鏈在第幾號 */
    const row = (z, nums, t0, cl, name, ok, order) => {
      withA(c, ez(u, t0 - 0.2, t0 + 0.2), () => fitText(c, name, 240, z, 23, cl, 210, 'right'));
      order.forEach((i, j) => withA(c, ez(u, t0 + j * 0.28, t0 + j * 0.28 + 0.25), () => {
        const hot = i === 1 && u > 5.6; if (hot) { c.beginPath(); c.arc(xs[i], z, 19, 0, 6.2832); c.fillStyle = rgba(ok ? g : o, 0.3); c.fill(); c.strokeStyle = ok ? g : o; c.lineWidth = 3; c.stroke(); }
        fitText(c, '' + nums[i], xs[i], z + 1, 27, cl, 40);
      }));
      withA(c, ez(u, 5.6, 6), () => fitText(c, ok ? tr('支鏈在 2 號 ✓', 'branch at 2 ✓') : tr('支鏈在 3 號 ✗', 'branch at 3 ✗'), 710, z, 24, ok ? g : o, 230, 'left'));
    };
    row(276, [1, 2, 3, 4], 3.7, u > 5.6 ? g : w, tr('從左編', 'from left'), true, [0, 1, 2, 3]);
    row(322, [4, 3, 2, 1], 4.6, u > 5.6 ? d : w, tr('從右編', 'from right'), false, [3, 2, 1, 0]);
    /* 碳數字頭 */
    const nm = tr(['甲', '乙', '丙', '丁', '戊'], ['meth', 'eth', 'prop', 'but', 'pent']);
    nm.forEach((q, i) => {
      const x = 220 + i * 130, hot = (i === 3 && u > 3.4) || (i === 0 && u > 6.4), cl = hot ? (i ? g : o) : d;
      box(c, x - 56, 362, 112, 46, cl, hot ? rgba(cl, 0.25) : '#14302a', 10); fitText(c, (i + 1) + ' ' + q, x, 386, 24, hot ? w : d, 104);
    });
    /* 名字由零件飛進來組成 */
    const parts = tr([['2-', 44], ['甲基', 80], ['丁', 42], ['烷', 42]], [['2-', 44], ['methyl', 122], ['but', 66], ['ane', 70]]);
    const from = [[420, 276], [420, 122], [610, 386], [480, 214]], cl = [b, o, g, w], tot = parts.reduce((n, q) => n + q[1], 0);
    let x = 480 - tot / 2;
    withA(c, ez(u, 6.6, 7.2), () => box(c, 480 - tot / 2 - 34, 438, tot + 68, 70, y, '#14302a', 16));
    parts.forEach((q, i) => {
      const t = ez(u, 6.8 + i * 0.55, 7.7 + i * 0.55), tx = x + q[1] / 2; x += q[1];
      withA(c, clamp(t * 4), () => fitText(c, q[0], lerp(from[i][0], tx, t), lerp(from[i][1], 474, t), 38, cl[i], 200));
    });
  }

  /* ── 3 碳鏈異構 ── */
  const PEN = mol({1: [-104, 14], 2: [-52, -14], 3: [0, 14], 4: [52, -14], 5: [104, 14]}, [], {'1-2': 1, '2-3': 1, '3-4': 1, '4-5': 1});
  const MB = mol({1: [-78, 24], 2: [-26, -4], 3: [26, 24], 4: [78, -4], 5: [-26, -62]}, [], {'1-2': 1, '2-3': 1, '3-4': 1, '2-5': 1});
  const NEO = mol({1: [-60, 0], 2: [0, 0], 3: [60, 0], 4: [0, 58], 5: [0, -58]}, [], {'1-2': 1, '2-3': 1, '2-4': 1, '2-5': 1});
  function step3(c, s) {
    const u = s.u, zz = 162, base = 402;
    frame(c, tr('C₅H₁₂：同樣 5 個 C，排出 3 種骨架（H 省略）', 'C₅H₁₂: five C atoms, three skeletons (H not shown)'), tr('支鏈越多，分子越接近球形、接觸越少，沸點越低', 'More branches: rounder, less contact, lower boiling point'), ez(u, 8.4, 9.2));
    const nm = tr(['正戊烷', '2-甲基丁烷', '2,2-二甲基丙烷'], ['pentane', '2-methylbutane', '2,2-dimethylpropane']), T = [36, 28, 9.5], on = [ez(u, 0, 0.6), ez(u, 3.2, 3.8), ez(u, 6, 6.6)], cl = [o, y, b];
    draw(c, PEN, COLX[0], zz);
    if (u > 1) draw(c, morph(PEN, MB, ez(u, 2, 3.3), ez(u, 1.9, 3.4), {5: [0, -34]}), lerp(COLX[0], COLX[1], ez(u, 1, 1.9)), zz, 1, {ring: u < 3.9 ? {5: o} : {}});
    if (u > 3.9) draw(c, morph(MB, NEO, ez(u, 4.9, 6.2), ez(u, 4.8, 6.3), {4: [10, 46]}), lerp(COLX[1], COLX[2], ez(u, 3.9, 4.8)), zz, 1, {ring: u < 6.7 ? {4: o} : {}});
    nm.forEach((q, i) => withA(c, on[i], () => {
      const x = COLX[i], h = 120 * T[i] / 40 * ez(u, 6.6, 8.2);
      box(c, x - 13, base - 134, 26, 140, rgba(w, 0.65), '#14302a', 13);
      c.beginPath(); c.arc(x, base + 8, 20, 0, 6.2832); c.fillStyle = cl[i]; c.fill(); c.strokeStyle = rgba(w, 0.65); c.lineWidth = 2.5; c.stroke();
      c.fillStyle = cl[i]; c.fillRect(x - 7, base - h, 14, h + 4);
      withA(c, ez(u, 7.6, 8.3), () => fitText(c, T[i] + '°C', x + 30, base - h, 28, cl[i], 110, 'left'));
      fitText(c, q, x, 452, 26, w, 290);
    }));
    withA(c, ez(u, 7.2, 8), () => fitText(c, tr('沸點', 'b.p.'), COLX[0] - 34, 340, 24, d, 100, 'right'));
  }

  /* ── 4 位置異構、順反 ── */
  /* 1-丁烯也畫成 U 形，和順-2-丁烯只差雙鍵位置與一個 H，移動過程才看得清楚 */
  const UC = {1: [-58, 26], 2: [-29, -24], 3: [29, -24], 4: [58, 26]}, TC = {1: [-58, 42], 2: [-29, -8], 3: [29, -8], 4: [58, -58]}, B2 = {'1-2': 1, '2-3': 2, '3-4': 1};
  const BUT1 = mol(UC, [['a', 1, 60], ['b', 1, 180], ['c', 2, -120], ['e', 3, -90], ['d', 3, -30], ['f', 4, 60], ['g', 4, -15], ['h', 4, 135]], {'1-2': 2, '2-3': 1, '3-4': 1});
  const CIS = mol(UC, [['a', 1, 45], ['b', 1, 120], ['e', 1, 195], ['c', 2, -120], ['d', 3, -60], ['f', 4, 60], ['g', 4, -15], ['h', 4, 135]], B2);
  const TRANS = mol(TC, [['a', 1, 45], ['b', 1, 120], ['e', 1, 195], ['c', 2, -120], ['d', 3, 60], ['f', 4, -60], ['g', 4, 15], ['h', 4, -135]], B2);
  function step4(c, s) {
    const u = s.u, zz = 206, k = 1.16;
    frame(c, tr('C₄H₈：雙鍵換位置，就是另一種分子', 'C₄H₈: move the double bond, get a new molecule'), tr('雙鍵不能轉，所以順式和反式是兩種分子', 'C=C cannot rotate, so cis and trans are different molecules'), ez(u, 7.8, 8.6));
    const halo = (M, X, a) => withA(c, a, () => {
      line(c, X - 130, zz + M.at[2][2] * k, X + 130, zz + M.at[2][2] * k, rgba(b, 0.9), 2.5, true);
      [1, 4].forEach(i => { const v = M.at[i], p = i === 1 ? -1 : 1, q = M.at[2][2] < v[2] ? 1 : -1; c.beginPath(); c.arc(X + (v[1] + p * 7) * k, zz + (v[2] + q * 9) * k, 50, 0, 6.2832); c.fillStyle = rgba(o, 0.24); c.fill(); c.strokeStyle = rgba(o, 0.8); c.lineWidth = 2.5; c.stroke(); });
    });
    const M2 = morph(BUT1, CIS, ez(u, 2.0, 3.6), ez(u, 1.9, 3.7), {e: [-6, -72]}), X2 = lerp(COLX[0], COLX[1], ez(u, 1, 1.9));
    const X3 = lerp(COLX[1], COLX[2], ez(u, 4.4, 5.3)), sw = ez(u, 5.5, 6.9), M3 = morph(CIS, TRANS, sw, 1, {4: [52, 0], f: [52, 0], g: [52, 0], h: [62, 0], d: [16, 0]});
    const cut = v => v < 0.5 ? 1 - clamp(v * 5) : clamp((v - 0.7) * 3.4);
    M3.bd['3-4'] = cut(sw); M3.bd['3-d'] = cut(sw);
    halo(CIS, COLX[1], ez(u, 7, 7.6)); halo(TRANS, COLX[2], ez(u, 7, 7.6));
    draw(c, BUT1, COLX[0], zz, k);
    if (u > 1) draw(c, M2, X2, zz, k, {ring: u < 4.2 ? {e: b} : {}});
    if (u > 4.4) draw(c, M3, X3 - 36 * Math.sin(Math.PI * sw), zz, k, {ring: u > 5.3 && u < 7 ? {d: b, 4: o} : {}});
    [[tr('1-丁烯', '1-butene'), tr('雙鍵從 1 號 C 開始', 'C=C starts at C1'), y, 0.3], [tr('順-2-丁烯', 'cis-2-butene'), tr('兩個 CH₃ 同側', 'CH₃ on same side'), o, 3.7], [tr('反-2-丁烯', 'trans-2-butene'), tr('兩個 CH₃ 異側', 'CH₃ on opposite sides'), o, 7]].forEach((q, i) => {
      withA(c, ez(u, q[3], q[3] + 0.6), () => fitText(c, q[0], COLX[i], 368, 30, w, 290));
      withA(c, i ? ez(u, 7, 7.6) : ez(u, 0.5, 1.1), () => fitText(c, q[1], COLX[i], 412, 24, q[2], 290));
    });
    withA(c, ez(u, 3.7, 4.2) * (1 - ez(u, 6.6, 7)), () => fitText(c, tr('雙鍵移到 2 號 C', 'C=C now starts at C2'), COLX[1], 412, 24, y, 290));
  }

  /* ── 5 環狀、六種總表 ── */
  const SQ = mol({1: [-29, 29], 2: [-29, -29], 3: [29, -29], 4: [29, 29]}, [['a', 1, 100], ['b', 1, 170], ['c', 2, -170], ['g', 2, -100], ['e', 3, -80], ['d', 3, -10], ['f', 4, 10], ['h', 4, 80]], {'1-2': 1, '2-3': 1, '3-4': 1, '1-4': 1});
  const TRI = mol({1: [-46, 29], 2: [-46, -29], 3: [4, 0], 4: [54, -29]}, [['a', 1, 85], ['b', 1, 155], ['c', 2, -155], ['e', 2, -85], ['d', 3, 60], ['h', 4, 45], ['f', 4, -30], ['g', 4, -105]], {'1-2': 1, '2-3': 1, '3-4': 1, '1-3': 1});
  const ISO = mol({1: [-52, 0], 2: [0, 0], 3: [40, -36], 4: [40, 36]}, [], {'1-2': 2, '2-3': 1, '2-4': 1});
  const bare = M => ({at: Object.fromEntries(Object.entries(M.at).filter(q => q[1][0] === 'C')), bd: M.bd});
  function step5(c, s) {
    const u = s.u, q = ez(u, 5.4, 6.6), rows = [150, 346];
    frame(c, tr('C 接成環，也是 C₄H₈', 'Close a ring: still C₄H₈'), tr('C₄H₈ 含順反共 6 種（H 省略不畫）', 'C₄H₈: 6 isomers, counting cis and trans (H not shown)'), ez(u, 8, 8.7));
    const card = (i, a, f) => withA(c, a, () => { const X = COLX[i % 3], Z = rows[i / 3 | 0], col = i > 3 ? g : y; box(c, X - 146, Z - 66, 292, 180, rgba(col, 0.6), '#14302a', 14); f(X, Z); });
    [[tr('1-丁烯', '1-butene'), BUT1, 0], [tr('順-2-丁烯', 'cis-2-butene'), CIS, 0], [tr('反-2-丁烯', 'trans-2-butene'), TRANS, 8], [tr('2-甲基丙烯', '2-methylpropene'), ISO, 0], [tr('環丁烷', 'cyclobutane')], [tr('甲基環丙烷', 'methylcyclopropane')]].forEach((v, i) => {
      const t0 = i > 3 ? 6.3 : 6.4 + i * 0.35;
      card(i, ez(u, t0, t0 + 0.5), (X, Z) => { if (v[1]) draw(c, bare(v[1]), X, Z + 8 + v[2] * 0.5, 0.9, {rC: 16}); fitText(c, v[0], X, Z + 88, 25, w, 276); });
    });
    const go = (Z, X0, i, h, arc, ring, name) => {
      const t = ez(u, 1.0, 3.2), M = morph(BUT1, Z, t, ez(u, 0.9, 3.4), {[h]: arc});
      draw(c, M, lerp(X0, COLX[i % 3], q), lerp(236, rows[1] + 6, q), lerp(1.5, 0.95, q), {hA: 1 - ez(u, 5.2, 5.8), rC: lerp(21, 16, q), rH: 14, ring: u < 4 ? {[h]: b} : {}, bcol: {[ring]: q < 1 ? g : w}});
      withA(c, ez(u, 3.2, 3.8) * (1 - ez(u, 5.1, 5.5)), () => { fitText(c, name, X0, 390, 30, w, 360); fitText(c, tr('新的 C–C 鍵，圍成環', 'new C–C bond closes the ring'), X0, 432, 24, g, 400); });
      withA(c, 1 - ez(u, 0.8, 1.3), () => fitText(c, tr('1-丁烯', '1-butene'), X0, 390, 30, d, 300));
    };
    go(SQ, 250, 4, 'g', [0, -64], '1-4', tr('環丁烷', 'cyclobutane')); go(TRI, 710, 5, 'e', [0, -26], '1-3', tr('甲基環丙烷', 'methylcyclopropane'));
  }
  mount('iso', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), [10, 11, 11, 10, 10]);
})();
