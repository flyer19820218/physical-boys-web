/* hs_chem_25 動畫：氫氣的來源與活潑金屬（cvs-h2，960×540，五步；draw 為純函式）
   1 鋁＋強鹼  2 水煤氣  3 氫化鈣  4 電解食鹽水  5 鈉遇水和醇 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const CG = window.ChemGlass, CD = window.ChemDropper, TAU = Math.PI * 2, INK = '#0d201a', RED = '#ff4d4d';
  const {seg, ease, hash, mix, glow} = W5;
  const es = (u, a, e) => ease(seg(u, a, e));
  const mixC = (A, B, q) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(q)))).join(',');
  function withA(c, a, f) { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore(); }
  function frame(c, title, foot, a = 1, col = y) { fitText(c, title, 480, 42, 30, w, 900); withA(c, a, () => fitText(c, foot, 480, 502, 27, col, 910)); }

  /* ── 原子、電子、鍵 ── */
  const EL = {H: ['#f6f3ea', 14], O: ['#ff8040', 19], C: ['#46564f', 20], Cl: ['#33cc99', 23], Br: ['#c4552d', 26], I: ['#9a6be0', 29], F: ['#e8e08a', 18], Al: ['#b9c4cb', 27], Ca: ['#a9b5bd', 29], Na: ['#c3ccd3', 21], Ag: ['#cfd6dc', 12]};
  function atom(c, el, x, z, r, label = el, ring) {
    const E = EL[el]; r = r || E[1];
    const G = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.1, x, z, r);
    G.addColorStop(0, el === 'C' ? '#7d8f88' : '#ffffff'); G.addColorStop(0.38, E[0]); G.addColorStop(1, mix(E[0], '#0b1a15', 0.38));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = G; c.fill();
    if (el === 'C') { c.strokeStyle = '#dfe9e4'; c.lineWidth = 2.5; c.stroke(); }
    if (ring) { c.beginPath(); c.arc(x, z, r + 2.5, 0, TAU); c.strokeStyle = ring; c.lineWidth = 3.5; c.stroke(); }
    if (label) fitText(c, label, x, z + 1, 22, el === 'C' ? w : INK, 80);
  }
  function electron(c, x, z, r = 9) {
    glow(c, x, z, r * 2.2, b, 0.6); c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = b; c.fill();
    line(c, x - r * 0.5, z, x + r * 0.5, z, INK, 2.5);
  }
  function hop(c, x0, z0, x1, z1, q, lift = 50) {      /* 電子沿弧線跳過去 */
    const e = ease(q); electron(c, lerp(x0, x1, e), lerp(z0, z1, e) - lift * 4 * e * (1 - e));
  }
  function bond(c, x0, z0, x1, z1, n = 1, a = 1) {
    const L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
    withA(c, a, () => { for (let i = 0; i < n; i++) { const f = (i - (n - 1) / 2) * 8; line(c, x0 + nx * f, z0 + nz * f, x1 + nx * f, z1 + nz * f, '#dfe9e4', n > 1 ? 3.5 : 5); } });
  }
  /* 反應過程：A＝[元素, x0,y0, x1,y1, 外圈色]；B0／B1＝反應前後的鍵 [i,j,鍵數]。先斷鍵 → 移動 → 接上新鍵 */
  function morph(c, q, A, B0, B1) {
    const m = es(q, 0.18, 0.8), P = A.map(v => [lerp(v[1], v[3], m), lerp(v[2], v[4], m)]);
    const has = (B, v) => B.some(t => t[0] === v[0] && t[1] === v[1] && (t[2] || 1) === (v[2] || 1));
    B0.forEach(v => bond(c, ...P[v[0]], ...P[v[1]], v[2] || 1, has(B1, v) ? 1 : 1 - seg(q, 0.12, 0.36)));
    B1.forEach(v => has(B0, v) || bond(c, ...P[v[0]], ...P[v[1]], v[2] || 1, seg(q, 0.76, 0.95)));
    A.forEach((v, i) => atom(c, v[0], P[i][0], P[i][1], 0, v[0], v[5]));
    return P;
  }

  /* ── 氣泡：start 秒開始、end 秒停止產生；同樣的 u 畫出同樣的泡 ── */
  function bubbles(c, u, X0, X1, zb, zs, n, start, end, col = '#eafaff', rate = 0.6, R = 5) {
    for (let i = 0; i < n; i++) {
      const v = rate * (0.75 + 0.5 * hash(i + 3)), q = (u * v + hash(i * 7 + 1)) % 1, born = u - q / v;
      if (born < start || born > end) continue;
      const x = lerp(X0, X1, hash(i * 13 + Math.round(born * v) * 5)) + Math.sin(q * 9 + i) * 4, z = lerp(zb, zs, q), r = R * (0.55 + 0.6 * q) * (0.8 + 0.4 * hash(i));
      c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = rgba(col, 0.28); c.fill(); c.strokeStyle = rgba(col, 0.95); c.lineWidth = 1.8; c.stroke();
    }
  }
  const panel = (c, x, z, X, Z) => box(c, x, z, X - x, Z - z, rgba(w, 0.5), '#14302a', 16);
  const STEPS = [10, 10, 9, 11, 11];
  const YH = '#ffe066';

  /* 1 ─ 鋁＋氫氧化鈉溶液 */
  const M1 = (() => {
    const A = [], B0 = [], B1 = [], HP = [[575, 128], [605, 128], [648, 118], [678, 118], [721, 128], [751, 128]]; let h = 0;
    [534, 794].forEach(X => {
      const Z = 292, al = A.push(['Al', X, Z, X, Z]) - 1;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((v, i) => {
        const E = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], ox = X + v[0] * 76, oz = Z + v[1] * 72;
        const O = A.push(['O', ox, oz, X + E[0] * 50, Z + E[1] * 50]) - 1, H = A.push(['H', ox + v[0] * 26, oz + v[1] * 8 + 6, X + E[0] * 84, Z + E[1] * 84]) - 1;
        B0.push([O, H]); B1.push([O, H], [al, O]);
        if (i !== 3) { const T = A.push(['H', ox - v[0] * 14, oz + v[1] * 28, HP[h][0], HP[h][1], YH]) - 1; B0.push([O, T]); A[T].h = h++; }
      });
    });
    const hs = A.map((v, i) => i).filter(i => A[i].h != null); for (let i = 0; i < 6; i += 2) B1.push([hs[i], hs[i + 1]]);
    return {A, B0, B1};
  })();
  function step1(c, s) {
    const u = s.u, eat = es(u, 1.2, 9.4);
    frame(c, tr('鋁丟進強鹼，也會冒出氫氣', 'Aluminium in strong base also gives hydrogen'), '2Al ＋ 2NaOH ＋ 6H₂O → 2Na[Al(OH)₄] ＋ 3H₂', seg(u, 0.4, 1.2));
    const X = 190, drop = es(u, 0, 0.9), top = lerp(110, 262, drop);
    const foil = () => {                                              /* 鋁片被溶掉，越來越薄、邊緣坑坑洞洞 */
      const hw = 26 - 15 * eat; c.beginPath();
      for (let i = 0; i <= 12; i++) c.lineTo(X - hw + 5 * eat * hash(i), top + i * 11.5);
      for (let i = 12; i >= 0; i--) c.lineTo(X + hw - 5 * eat * hash(i + 20), top + i * 11.5);
      c.closePath(); const G = c.createLinearGradient(X - hw, 0, X + hw, 0); G.addColorStop(0, '#8d9aa2'); G.addColorStop(0.4, '#f0f4f6'); G.addColorStop(1, '#8d9aa2'); c.fillStyle = G; c.fill();
    };
    if (drop < 1) foil();
    CG.beaker(c, {x: X, y: 432, w: 210, h: 220, level: 0.74, col: '180,215,232', colA: 0.4, ticks: false, inner: (_, G) => {
      if (drop >= 1) foil(); bubbles(c, u, X - 36, X - 14, 395, G.surfY, 16, 0.9, 99, '#eafaff', 0.7, 6); bubbles(c, u + 0.3, X + 14, X + 36, 395, G.surfY, 16, 1.2, 99, '#eafaff', 0.75, 6);
    }});
    bubbles(c, u, X - 50, X + 50, 238, 120, 9, 1.8, 99, '#ffe066', 0.35, 6);
    withA(c, seg(u, 2.4, 3.2), () => fitText(c, 'H₂↑', 268, 130, 28, YH, 90)); fitText(c, tr('氫氧化鈉溶液', 'NaOH(aq)'), X, 456, 24, w, 260); fitText(c, tr('鋁片', 'Al foil'), 72, lerp(150, 158, drop), 24, w, 120);
    line(c, 92, 172, X - 18, lerp(172, 272, drop), rgba(w, 0.55), 2);
    panel(c, 380, 78, 936, 468);
    morph(c, seg(u, 1.6, 7), M1.A, M1.B0, M1.B1);
    [['−', 534], ['−', 794]].forEach(q => { withA(c, 1 - seg(u, 1.6, 2.6), () => fitText(c, '−', q[1] - 88, 340, 30, b, 30)); withA(c, seg(u, 6.6, 7.2), () => fitText(c, '[Al(OH)₄]⁻', q[1], 414, 26, w, 200)); });
    withA(c, seg(u, 7, 7.7), () => { fitText(c, 'H₂', 512, 122, 27, YH, 60); fitText(c, tr('H₂ 的 H 來自水', 'The H in H₂ comes from water'), 658, 450, 24, YH, 500); });
  }

  /* 2 ─ 水煤氣 */
  function mol(c, kind, x, z, t, k = 1) {
    c.save(); c.translate(x, z); c.rotate(t); c.scale(k, k);
    if (kind === 'W') { line(c, 0, 0, -13, 11, '#dfe9e4', 3); line(c, 0, 0, 13, 11, '#dfe9e4', 3); atom(c, 'O', 0, 0, 11, ''); atom(c, 'H', -13, 11, 7, ''); atom(c, 'H', 13, 11, 7, ''); }
    if (kind === 'H2') { atom(c, 'H', -7, 0, 8, ''); atom(c, 'H', 7, 0, 8, ''); }
    if (kind === 'CO') { atom(c, 'C', -10, 0, 11, ''); atom(c, 'O', 10, 0, 11, ''); }
    c.restore();
  }
  function step2(c, s) {
    const u = s.u, z0 = 92, z1 = 222, zc = 157, hot = 0.75 + 0.25 * Math.sin(u * 5);
    frame(c, tr('水蒸氣通過赤熱的焦炭', 'Steam passes over red-hot coke'), tr('C ＋ H₂O → CO ＋ H₂（高溫）', 'C + H₂O → CO + H₂ (high temperature)'), seg(u, 0.4, 1.2));
    glow(c, 480, zc, 250, '#ff5a2a', 0.22 * hot);
    c.fillStyle = 'rgba(170,215,235,0.10)'; c.fillRect(190, z0, 580, z1 - z0);
    for (let i = 0; i < 26; i++) {                                    /* 焦炭塊：暗色，邊緣燒得通紅 */
      const col = i % 13, row = Math.floor(i / 13), x = 318 + col * 27 + 13 * row, z = 199 - row * 29, r = 17 - 2.6 * seg(u, 2, 10) * hash(i + 2);
      glow(c, x, z, r * 1.6, '#ff5a2a', 0.5 * hot); c.beginPath();
      for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + hash(i), R = r * (0.82 + 0.25 * hash(i * 7 + j)); c.lineTo(x + R * Math.cos(a), z + R * Math.sin(a)); }
      c.closePath(); const G = c.createRadialGradient(x, z, 2, x, z, r); G.addColorStop(0, '#5a1f18'); G.addColorStop(1, `rgb(${Math.round(200 + 50 * hot)},${Math.round(70 + 40 * hot)},40)`); c.fillStyle = G; c.fill(); c.strokeStyle = '#2b1512'; c.lineWidth = 2; c.stroke();
    }
    for (let i = 0; i < 11; i++) {
      const v = 0.2, q = (u * v + i / 11) % 1, born = u - q / v; if (born < -2.6) continue;
      const xr = 350 + 260 * hash(i * 3 + 1), x = lerp(40, 920, q), z = 132 + 9 * Math.sin(q * 14 + i);
      if (x < xr) mol(c, 'W', x, z, 0.4 * Math.sin(u * 2 + i));
      else { const f = seg(x, xr, xr + 70); if (f < 1) glow(c, xr, z + 12, 30, '#ffe066', 0.7 * (1 - f)); mol(c, 'CO', x + 10 * f, z + 15 * f, 0.5 * Math.sin(u * 2 + i)); mol(c, 'H2', x - 14 * f, z - 14 * f, u * 1.5 + i); }
    }
    [z0, z1].forEach(z => { line(c, 190, z, 770, z, '#d6f0fa', 4); }); line(c, 205, z0 + 9, 755, z0 + 9, 'rgba(255,255,255,0.35)', 4);
    fitText(c, tr('水蒸氣', 'steam'), 96, 196, 25, b, 160); vec(c, 50, 226, 146, 226, b, 5);
    fitText(c, 'CO ＋ H₂', 862, 196, 25, YH, 160); vec(c, 812, 226, 910, 226, YH, 5);
    /* 放大：O 從水搬到碳上，兩個 H 接在一起 */
    panel(c, 130, 254, 830, 466);
    const q = seg(u, 1.8, 6.4), mv = [['C', 310, 342, 320, 342], ['O', 560, 342, 392, 342], ['H', 584, 314, 596, 342, YH], ['H', 584, 370, 632, 342, YH]];
    morph(c, q, mv, [[1, 2], [1, 3]], [[0, 1, 3], [2, 3]]);
    withA(c, 1 - seg(q, 0.05, 0.25), () => { fitText(c, tr('碳', 'carbon'), 310, 410, 25, w, 150); fitText(c, tr('水', 'water'), 568, 410, 25, b, 150); });
    withA(c, seg(q, 0.9, 1), () => { fitText(c, 'H₂', 614, 394, 27, YH, 100); fitText(c, 'CO', 356, 394, 27, w, 100); fitText(c, '＋', 494, 342, 32, w, 60); });
    withA(c, seg(u, 6.8, 7.6), () => fitText(c, tr('CO 和 H₂ 的混合氣，叫做水煤氣', 'The CO and H₂ mixture is called water gas'), 480, 438, 25, YH, 670));
  }

  /* 3 ─ 氫化鈣＋水 */
  function step3(c, s) {
    const u = s.u, on = es(u, 0, 1), X = 190, rx = es(u, 1.1, 7.6);
    frame(c, tr('氫化鈣遇水，氫氣從兩邊來', 'Calcium hydride + water: H comes from both sides'), 'CaH₂ ＋ 2H₂O → Ca(OH)₂ ＋ 2H₂', seg(u, 0.4, 1.2));
    const lumps = () => [[-34, 0, 17], [2, 4, 20], [36, 0, 16], [-14, -22, 14], [20, -24, 13]].forEach((v, i) => {
      const r = v[2] * (1 - 0.72 * rx), x = X + v[0], z = lerp(100 + v[1], 398 + v[1] * (1 - 0.7 * rx), on); c.beginPath();
      for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + i, R = r * (0.8 + 0.3 * hash(i * 9 + j)); c.lineTo(x + R * Math.cos(a), z + R * Math.sin(a)); }
      c.closePath(); c.fillStyle = '#c9d1d4'; c.fill(); c.strokeStyle = '#8b989d'; c.lineWidth = 2; c.stroke();
    });
    if (on < 1) lumps();
    CG.beaker(c, {x: X, y: 432, w: 210, h: 220, level: 0.7, col: mixC([150, 200, 225], [226, 236, 238], rx), colA: lerp(0.35, 0.6, rx), ticks: false, inner: (_, G) => {
      if (on >= 1) lumps(); bubbles(c, u, X - 50, X + 50, 388, G.surfY, 34, 0.8, 99, '#ffffff', 0.9, 6);
    }});
    bubbles(c, u, X - 60, X + 60, 232, 110, 10, 1.6, 99, '#ffe066', 0.4, 6);
    withA(c, seg(u, 2, 2.8), () => fitText(c, 'H₂↑', 282, 130, 28, YH, 90)); withA(c, 1 - seg(u, 3.4, 3.8), () => fitText(c, tr('水', 'water'), X, 456, 24, w, 320)); withA(c, seg(u, 3.8, 4.4), () => fitText(c, tr('變白濁：Ca(OH)₂', 'cloudy: Ca(OH)₂'), X, 456, 24, w, 320));
    panel(c, 380, 78, 936, 468);
    const P = '#f472b6', q = seg(u, 1.6, 6), Z = 276;
    const A = [['Ca', 658, Z, 658, 330], ['H', 606, Z, 548, 160, P], ['H', 710, Z, 768, 160, P],
      ['O', 470, Z, 604, 330], ['H', 509, Z, 512, 160, b], ['H', 440, Z + 26, 566, 330],
      ['O', 846, Z, 712, 330], ['H', 807, Z, 804, 160, b], ['H', 876, Z + 26, 750, 330]];
    const B = morph(c, q, A, [[3, 4], [3, 5], [6, 7], [6, 8]], [[1, 4], [2, 7], [3, 5], [6, 8]]);
    withA(c, 1 - seg(q, 0.05, 0.2), () => { [606, 710].forEach(x => fitText(c, 'H⁻', x, Z - 36, 26, P, 60)); [509, 807].forEach(x => fitText(c, 'H⁺', x, Z - 36, 26, b, 60)); fitText(c, 'CaH₂', 658, Z + 62, 27, w, 120); fitText(c, 'H₂O', 470, Z + 62, 27, w, 120); fitText(c, 'H₂O', 846, Z + 62, 27, w, 120); });
    /* H⁻ 的電子交給水的 H⁺ */
    const e = seg(q, 0.2, 0.75); if (e > 0 && e < 1) [[1, 4], [2, 7]].forEach(v => hop(c, B[v[0]][0], B[v[0]][1] - 20, B[v[1]][0], B[v[1]][1] - 20, e, 18));
    withA(c, seg(q, 0.92, 1), () => { [530, 786].forEach(x => fitText(c, 'H₂', x, 118, 28, YH, 60)); fitText(c, 'Ca(OH)₂', 658, 384, 27, w, 160); });
    [['H⁻', P, tr('來自 CaH₂', 'from CaH₂'), 430], ['H⁺', b, tr('來自水', 'from water'), 700]].forEach(v => { atom(c, 'H', v[3], 438, 13, '', v[1]); fitText(c, v[0] + ' ' + v[2], v[3] + 26, 438, 25, v[1], 230, 'left'); });
  }

  /* 4 ─ 電解食鹽水：左陰極、右陽極，中間隔膜 */
  function step4(c, s) {
    const u = s.u, x0 = 170, x1 = 790, top = 196, surf = 226, bot = 398, C = 300, A = 660, go = 1.1;
    frame(c, tr('電解食鹽水，陰極冒氫氣', 'Electrolysing brine: hydrogen at the cathode'), '2NaCl ＋ 2H₂O → 2NaOH ＋ H₂ ＋ Cl₂', seg(u, 8.2, 9));
    c.fillStyle = 'rgba(120,190,220,0.22)'; W5.rr(c, x0 + 3, surf, x1 - x0 - 6, bot - surf, 10); c.fill();
    withA(c, seg(u, 2, 8), () => { const G = c.createLinearGradient(660, 0, x1, 0); G.addColorStop(0, 'rgba(190,225,70,0)'); G.addColorStop(1, 'rgba(190,225,70,0.28)'); c.fillStyle = G; c.fillRect(600, surf, x1 - 603, bot - surf); });
    c.save(); c.lineJoin = 'round'; c.strokeStyle = '#d6f0fa'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot); c.lineTo(x1, bot); c.lineTo(x1, top); c.stroke(); c.restore();
    line(c, x0 + 3, surf, x1 - 3, surf, 'rgba(235,250,255,0.8)', 2.5); line(c, 480, top, 480, bot - 3, '#e8d9a8', 6, true);
    /* 電線、電池、石墨電極 */
    line(c, C, 160, C, 100, '#dfe9e4', 4); line(c, C, 100, 440, 100, '#dfe9e4', 4); line(c, 520, 100, A, 100, '#dfe9e4', 4); line(c, A, 100, A, 160, '#dfe9e4', 4);
    box(c, 440, 78, 80, 44, '#dfe9e4', '#28453b', 7, 3); fitText(c, '−', 459, 99, 30, b, 30); fitText(c, '＋', 500, 100, 26, o, 30);
    [C, A].forEach(x => { const G = c.createLinearGradient(x - 14, 0, x + 14, 0); G.addColorStop(0, '#39464a'); G.addColorStop(0.35, '#8b999e'); G.addColorStop(1, '#333f43'); c.fillStyle = G; c.fillRect(x - 14, 150, 28, 214); });
    if (u > go) for (let i = 0; i < 5; i++) {                             /* 電子：陽極 → 電池 → 陰極 */
      const q = (u * 0.45 + i / 5) % 1, D = q * 190; electron(c, D < 140 ? 440 - D : C, D < 140 ? 100 : 100 + D - 140, 8); electron(c, D < 50 ? A : A - (D - 50), D < 50 ? 150 - D : 100, 8);
    }
    fitText(c, tr('陰極 (−)', 'cathode (−)'), C - 22, 140, 25, b, 190, 'right'); fitText(c, tr('陽極 (＋)', 'anode (+)'), A + 22, 140, 25, o, 190, 'left');
    bubbles(c, u, C - 40, C - 18, 356, 176, 13, go + 0.5, 99, '#eafaff', 0.45, 7); bubbles(c, u + 0.4, C + 18, C + 40, 356, 176, 13, go + 0.7, 99, '#eafaff', 0.45, 7);
    bubbles(c, u, A - 40, A - 18, 356, 176, 13, go + 0.5, 99, '#cdea55', 0.45, 7); bubbles(c, u + 0.4, A + 18, A + 40, 356, 176, 13, go + 0.7, 99, '#cdea55', 0.45, 7);
    withA(c, seg(u, 2.6, 3.4), () => { fitText(c, 'H₂', 224, 180, 28, YH, 60); fitText(c, 'Cl₂', 740, 180, 28, '#cdea55', 60); });
    const ion = (el, lab, x, z, a = 1) => withA(c, a, () => atom(c, el, x, z, el === 'O' ? 20 : 21, lab));
    /* 三個 Cl⁻ 走到陽極交出電子；Na⁺ 穿過隔膜到陰極側；陰極留下 OH⁻ */
    [[515, 262, 2.6], [600, 372, 4.4], [515, 350, 6.2]].forEach((v, i) => { const q = es(u, go + i * 1.7, v[2] + 0.4); ion('Cl', 'Cl⁻', lerp(v[0], A - 34, q) + 3 * Math.sin(u * 2 + i), v[1] + 3 * Math.cos(u * 1.7 + i), 1 - seg(u, v[2] + 0.4, v[2] + 0.9)); });
    [[748, 270, 0], [752, 345, 0], [545, 372, 0]].forEach((v, i) => i === 2 ? 0 : ion('Cl', 'Cl⁻', v[0] + 3 * Math.sin(u * 1.9 + i * 2), v[1] + 4 * Math.cos(u * 1.5 + i)));
    [[560, 306, 400, 286], [612, 316, 432, 366], [570, 256, 380, 340]].forEach((v, i) => { const q = es(u, 1.6 + i * 1.7, 4.4 + i * 1.7); ion('Na', 'Na⁺', lerp(v[0], v[2], q) + 3 * Math.sin(u * 1.6 + i), lerp(v[1], v[3], q) + 3 * Math.cos(u * 2 + i)); });
    [[236, 270], [216, 325], [240, 372]].forEach((v, i) => { const q = es(u, 2.4 + i * 1.7, 3.6 + i * 1.7); withA(c, seg(u, 2.3 + i * 1.7, 2.8 + i * 1.7), () => { const x = lerp(C - 26, v[0], q), z = lerp(330, v[1], q) + 3 * Math.sin(u * 2 + i); atom(c, 'H', x - 21, z + 3, 12, ''); atom(c, 'O', x, z, 18, 'O⁻'); }); });
    withA(c, seg(u, 3, 3.8), () => fitText(c, '2H₂O ＋ 2e⁻ → H₂ ＋ 2OH⁻', 270, 438, 26, b, 420)); withA(c, seg(u, 4.6, 5.4), () => fitText(c, '2Cl⁻ → Cl₂ ＋ 2e⁻', 700, 438, 26, '#7fe0bd', 360));
    fitText(c, tr('隔膜', 'membrane'), 480, 176, 24, '#e8d9a8', 150);
    withA(c, seg(u, 7.4, 8), () => fitText(c, tr('留下 Na⁺ 和 OH⁻，就是 NaOH', 'Na⁺ and OH⁻ remain: NaOH'), 480, 470, 24, w, 600));
  }

  /* 5 ─ 鈉遇水、乙醇、乙醚；氧化鈉遇水 */
  function step5(c, s) {
    const u = s.u, B = 344;
    frame(c, tr('誰會冒氫氣？', 'Which ones give off hydrogen?'), tr('金屬鈉碰到 O–H 的 H，才會放出 H₂', 'Sodium metal needs an O–H hydrogen to release H₂'), seg(u, 7.6, 8.4));
    const T = [
      ['H–O–H', tr('鈉＋水', 'Na + water'), tr('劇烈冒 H₂', 'vigorous H₂'), tr('生成 NaOH', 'forms NaOH'), YH, '150,200,225'],
      ['C₂H₅–O–H', tr('鈉＋乙醇', 'Na + ethanol'), tr('溫和冒 H₂', 'gentle H₂'), tr('生成 C₂H₅ONa', 'forms C₂H₅ONa'), YH, '205,220,200'],
      ['C₂H₅–O–C₂H₅', tr('鈉＋乙醚', 'Na + ether'), tr('不反應', 'no reaction'), tr('沒有 O–H', 'no O–H bond'), o, '215,215,225'],
      ['Na₂O', tr('氧化鈉＋水', 'Na₂O + water'), tr('不冒氣', 'no gas'), tr('只生成 NaOH', 'only NaOH'), o, '150,200,225']];
    const t0 = 0.6;
    T.forEach((q, i) => {
      const X = 130 + i * 233, f = seg(u, t0, t0 + 0.6), sur = B - 23 - 4 - 141 * 0.66, floor = B - 20;
      fitText(c, q[0], X, 88, 26, i < 2 ? w : w, 222);
      const dz = lerp(118, i === 0 ? sur - 3 : floor - 8, f * f);
      const run = [0.8 * seg(u, 1.4, 11), 0.45 * seg(u, 1.4, 11), 0, es(u, 1.6, 6)][i];
      const piece = () => {
        let x = X, z = dz, r = 15 * (1 - 0.75 * run);
        if (i === 0 && f >= 1) { const a = u - t0 - 0.6; x += 50 * Math.sin(a * 3.1) * Math.min(1, a * 2); z += 3 * Math.sin(a * 13) + 3 * Math.cos(a * 4); }
        if (i === 3) { for (let j = 0; j < 22; j++) { const rr = 5.5 * (1 - run * (0.7 + 0.5 * hash(j))); if (rr > 0.6) { c.beginPath(); c.arc(X + (hash(j) - 0.5) * lerp(34, 74, f), dz + (hash(j + 30) - 0.5) * 14 - 2, rr, 0, TAU); c.fillStyle = '#f1f0e6'; c.fill(); } } return; }
        if (r < 1) return;
        const G = c.createRadialGradient(x - r * 0.3, z - r * 0.4, 1, x, z, r); G.addColorStop(0, '#ffffff'); G.addColorStop(0.45, '#c3ccd3'); G.addColorStop(1, '#6f7b83');
        c.beginPath(); i === 0 ? c.arc(x, z, r, 0, TAU) : W5.rr(c, x - r, z - r * 0.7, 2 * r, r * 1.4, 4); c.fillStyle = G; c.fill(); c.strokeStyle = '#eef3f5'; c.lineWidth = 1.5; c.stroke();
        if (i === 0 && f >= 1) for (let j = 0; j < 10; j++) { const p = (u * 2.6 + hash(j)) % 1, a = -Math.PI * hash(j + 11 + Math.floor(u * 2.6 + hash(j))); c.beginPath(); c.arc(x + Math.cos(a) * (r + 34 * p), z + Math.sin(a) * (r + 30 * p) + 24 * p * p, 3.5 * (1 - p), 0, TAU); c.fillStyle = '#eafaff'; c.fill(); }
      };
      if (f < 1) piece();
      CG.beaker(c, {x: X, y: B, w: 176, h: 151, level: 0.66, col: i === 3 ? mixC([150, 200, 225], [190, 215, 228], run) : q[5], colA: 0.42, ticks: false, inner: () => {
        if (f >= 1) piece();
        if (i === 0) bubbles(c, u, X - 62, X + 62, sur + 46, sur, 26, 1.2, 99, '#ffffff', 1.4, 6);
        if (i === 1) bubbles(c, u, X - 16, X + 16, floor - 18, sur, 7, 1.4, 99, '#ffffff', 0.45, 4.5);
        if (i === 3) for (let j = 0; j < 8; j++) { const a = es(u, 2.4 + j * 0.3, 4.4 + j * 0.3), x = lerp(X, X - 62 + (j % 4) * 41, a) + 3 * Math.sin(u * 1.6 + j), z = lerp(floor - 8, sur + 28 + Math.floor(j / 4) * 32, a) + 3 * Math.cos(u * 1.4 + j); withA(c, a * 2, () => j % 2 ? atom(c, 'Na', x, z, 9, '') : (atom(c, 'H', x - 10, z + 2, 6, ''), atom(c, 'O', x, z, 9, ''))); }
      }});
      if (i === 0) bubbles(c, u, X - 55, X + 55, sur - 12, 116, 16, 1.4, 99, YH, 0.6, 6);
      if (i === 1) bubbles(c, u, X - 20, X + 20, sur - 6, 116, 5, 2.6, 99, YH, 0.3, 5);
      fitText(c, q[1], X, 370, 25, w, 226);
      withA(c, seg(u, 2.8 + i * 1.1, 3.6 + i * 1.1), () => { fitText(c, q[2], X, 408, 27, q[4], 226); fitText(c, q[3], X, 444, 24, w, 226); });
    });
  }
  mount('h2', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
