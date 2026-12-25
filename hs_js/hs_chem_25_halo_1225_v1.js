/* hs_chem_25 動畫：鹵素與氯的化合物（cvs-halo，960×540，五步；draw 為純函式）
   1 鹵素家族  2 誰能趕走誰  3 萃取看顏色  4 鹵化銀  5 氯的自身氧化還原 */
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
  const STEPS = [9, 11, 10, 10, 11];
  function pipe(c, runs, gasA) {                       /* 幾段管子一次描完，接頭才不會有縫 */
    const path = () => { c.beginPath(); runs.forEach(pts => pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
    path(); c.strokeStyle = '#cfe6ee'; c.lineWidth = 15; c.stroke();
    path(); c.strokeStyle = '#1b3a32'; c.lineWidth = 11; c.stroke();
    path(); c.strokeStyle = `rgba(190,225,70,${0.65 * gasA})`; c.lineWidth = 11; c.stroke(); c.restore();
  }
  const cross = (c, x, z, r, a) => withA(c, a, () => { line(c, x - r, z - r, x + r, z + r, RED, 7); line(c, x + r, z - r, x - r, z + r, RED, 7); });

  /* 1 ─ 四瓶鹵素＋搶電子的力道 */
  const FAM = [
    ['F', 'F₂', '淡黃色氣體', 'pale yellow gas', '236,232,130', 0.75],
    ['Cl', 'Cl₂', '黃綠色氣體', 'yellow-green gas', '176,222,50', 1.25],
    ['Br', 'Br₂', '紅棕色液體', 'red-brown liquid', '196,84,34', 0.8],
    ['I', 'I₂', '紫黑色固體', 'purple-black solid', '160,100,220', 0.35]];
  function step1(c, s) {
    const u = s.u;
    frame(c, tr('鹵素家族：顏色和狀態都不同', 'The halogens: different colours and states'),
      tr('氧化力（搶電子的能力）：F₂ ＞ Cl₂ ＞ Br₂ ＞ I₂', 'Oxidizing power (electron pull): F₂ > Cl₂ > Br₂ > I₂'), seg(u, 6, 6.8));
    FAM.forEach((f, i) => {
      const X = 135 + i * 230, a = es(u, 0.2 + i * 0.75, 1.5 + i * 0.75);
      CG.wideJar(c, {x: X, y: 300, w: 146, h: 178, stopper: 1, gas: f[4], gasA: f[5] * a, level: i === 2 ? 0.27 * a : 0, col: '150,42,18', colA: 0.95,
        inner: (_, G) => {
          if (i === 3) for (let j = 0; j < 17; j++) {                    /* 碘晶體一片片落到瓶底 */
            const q = es(u, 2.3 + j * 0.06, 3.0 + j * 0.06), row = j < 9 ? 0 : j < 14 ? 1 : 2, n = [9, 5, 3][row], m = j - [0, 9, 14][row];
            const x = X + (m - (n - 1) / 2) * 13, z = lerp(150, G.bot + 5 - row * 11, q);
            withA(c, q * 3, () => { c.save(); c.translate(x, z); c.rotate(hash(j) * 3); c.fillStyle = j % 3 ? '#41295e' : '#6d4c98'; c.fillRect(-9, -5, 18, 10); c.strokeStyle = '#b79be0'; c.lineWidth = 1.2; c.strokeRect(-9, -5, 18, 10); c.restore(); });
          }
          const n = [6, 6, 3, 2][i], bot = i === 2 ? 215 : i === 3 ? 225 : 262;
          for (let j = 0; j < n; j++) {                                 /* 氣體分子亂跑 */
            const x = X + 48 * Math.sin(u * (0.7 + hash(j + i * 9) * 0.6) + j * 2.1), z = lerp(180, bot, 0.5 + 0.5 * Math.sin(u * (0.6 + hash(j * 3 + i) * 0.7) + j * 1.7 + i)), t = u * 1.3 + j;
            withA(c, a, () => [-1, 1].forEach(e => atom(c, f[0], x + e * 6 * Math.cos(t), z + e * 6 * Math.sin(t), 7, '')));
          }
        }});
      withA(c, a, () => { fitText(c, f[1], X, 326, 28, w, 100); fitText(c, tr(f[2], f[3]), X, 358, 24, W5.mix(['#efe98c', '#bfe04a', '#e87f4e', '#b58cff'][i], '#ffffff', 0.15), 222); });
      /* 搶電子：箭頭越長，拉力越大；電子被拉得越快 */
      const k = seg(u, 3.8 + i * 0.45, 4.5 + i * 0.45), pull = [92, 68, 46, 26][i], r = 21;
      withA(c, k, () => {
        const x0 = X - 62, ex = X + 62, per = [0.9, 1.3, 1.9, 3][i], q = (u % per) / per;
        [0, 27].forEach(e => atom(c, f[0], x0 + e, 422, r, ''));
        if (i < 3) fitText(c, '＞', X + 115, 422, 34, y, 50);
        vec(c, x0 + 54 + pull, 456, x0 + 54, 456, y, 6);
        electron(c, lerp(ex, x0 + 27 + r + 6, q * q), 422);
      });
    });
  }

  /* 2 ─ 氯氣通入 KBr、KI：看顏色，也看電子 */
  function swap(c, el, z, u, t0, eq, col) {
    const j = seg(u, t0, t0 + 1.3), m = es(u, t0 + 1.4, t0 + 2.8), xc = 560, r = EL[el][1];
    const ca = lerp(24, 38, m), xb = lerp(800, 800, m), sb = lerp(48, r - 1, m);
    if (m < 0.5) withA(c, 1 - m * 2, () => bond(c, xc - ca, z, xc + ca, z));
    atom(c, 'Cl', xc - ca, z); atom(c, 'Cl', xc + ca, z);
    withA(c, seg(m, 0.6, 1), () => bond(c, xb - sb, z, xb + sb, z));
    atom(c, el, xb - sb, z); atom(c, el, xb + sb, z);
    const da = seg(j, 0.8, 1), sup = (x, a) => withA(c, a, () => fitText(c, '−', x, z - 22, 28, b, 30));
    sup(xc - ca + 27, da); sup(xc + ca + 27, da); sup(xb - sb + r + 5, 1 - seg(j, 0, 0.3)); sup(xb + sb + r + 5, 1 - seg(j, 0, 0.3));
    if (u > t0 - 0.8 && j < 1) { hop(c, xb - sb, z - r, xc + ca, z - 20, j, 8); hop(c, xb + sb, z - r, xc - ca, z - 20, clamp(j * 1.15 - 0.15), 24); }
    fitText(c, eq, 695, z + 48, 25, col, 420);
  }
  function step2(c, s) {
    const u = s.u, on = seg(u, 0.4, 1), tb = es(u, 1.4, 6), F = [[196, 220, 228]];
    frame(c, tr('通入氯氣，無色溶液變色了', 'Bubble in chlorine: colourless solutions turn coloured'),
      tr('Cl₂ 搶走 Br⁻、I⁻ 的電子；反過來搶不動', 'Cl₂ takes electrons from Br⁻ and I⁻, not the reverse'), seg(u, 8.4, 9.2));
    fitText(c, 'Cl₂', 40, 92, 27, '#bfe04a', 60);
    pipe(c, [[[66, 92], [345, 92], [345, 352]], [[140, 92], [140, 352]]], on);
    if (on > 0) for (let i = 0; i < 6; i++) { const q = (u * 0.5 + i / 6) % 1; withA(c, on, () => [-4, 4].forEach(e => atom(c, 'Cl', lerp(76, 332, q) + e, 92, 4.5, ''))); }
    [['KBr', 140, [232, 122, 28], tr('變橙色', 'orange'), '#ff9d3d'], ['KI', 345, [140, 72, 22], tr('變褐色', 'brown'), '#d99a5c']].forEach((q, i) => {
      CG.beaker(c, {x: q[1], y: 400, w: 160, h: 170, level: 0.68, col: mixC(F[0], q[2], tb), colA: lerp(0.35, 0.82, tb), ticks: false,
        inner: (_, G) => bubbles(c, u + i, q[1] - 14, q[1] + 14, 350, G.surfY, 14, 1 + i, 99, '#d8f07a', 0.8, 6)});
      fitText(c, tr(q[0] + ' 溶液', q[0] + '(aq)'), q[1], 424, 24, w, 170);
      withA(c, seg(u, 3.6, 4.6), () => fitText(c, q[3], q[1], 456, 25, q[4], 170));
    });
    panel(c, 450, 74, 940, 468);
    swap(c, 'Br', 128, u, 1.6, 'Cl₂ ＋ 2Br⁻ → 2Cl⁻ ＋ Br₂', '#ff9d3d'); swap(c, 'I', 254, u, 4.2, 'Cl₂ ＋ 2I⁻ → 2Cl⁻ ＋ I₂', '#c9a6ff');
    /* 反向：Br₂ 靠近 Cl⁻，電子只晃一下，跳不過去 */
    withA(c, seg(u, 6.9, 7.4), () => {
      const z = 378, near = 34 * Math.sin(Math.PI * seg(u, 7.4, 9.2)), tug = Math.max(0, Math.sin(seg(u, 7.6, 9.2) * Math.PI * 3)) * 26;
      line(c, 470, 318, 920, 318, rgba(w, 0.25), 2);
      const xb = 548 + near; bond(c, xb - 24, z, xb + 24, z); atom(c, 'Br', xb - 25, z); atom(c, 'Br', xb + 25, z);
      [760, 842].forEach(x => { atom(c, 'Cl', x, z); fitText(c, '−', x + 28, z - 20, 28, b, 30); electron(c, x - 22 - tug, z - 16 - tug * 0.3); });
      cross(c, 672, z, 16, seg(u, 9.2, 9.6)); fitText(c, tr('Br₂ ＋ 2Cl⁻：不反應', 'Br₂ + 2Cl⁻: no reaction'), 695, 436, 25, w, 420);
    });
  }

  /* 3 ─ 正己烷萃取 */
  const DR = [0.3, 0.85, 1.4, 1.95, 2.5], DT = 0.55;
  function step3(c, s) {
    const u = s.u, sh = seg(u, 3.5, 3.8) * (1 - seg(u, 5.6, 5.9)), ang = 0.2 * sh * Math.sin((u - 3.5) * 15), mv = es(u, 3.7, 6.2), set = es(u, 5.8, 7.4);
    const land = DR.reduce((n, q) => n + seg(u, q + DT * 0.72, q + DT * 0.72 + 0.2), 0) / 5, mixing = seg(u, 3.5, 3.9) * (1 - set);
    frame(c, tr('加正己烷振盪，顏色跑到上層', 'Shake with hexane: the colour moves to the top layer'),
      tr('上層：溴呈橙紅色，碘呈紫色', 'Top layer: bromine is orange-red, iodine is purple'), seg(u, 7.2, 8));
    const KIND = [[130, 'Br₂', [236, 130, 30], [240, 88, 26], '#ff8a4a'], [340, 'I₂', [150, 82, 28], [150, 62, 214], '#c9a6ff']];
    KIND.forEach((q, i) => {
      const cx = q[0], x = cx + ang * 120, zI = 326, zT = zI - 84 * land, aq = 0.8 * (1 - 0.86 * mv);
      if (u < 3.2) {
        const di = DR.findIndex(t => u < t + DT), qq = di < 0 ? 1 : clamp((u - DR[di]) / DT);
        withA(c, 1 - seg(u, 3.05, 3.2), () => CD.draw(c, {x: cx, y: 168, len: 34, fill: 0.9 - 0.75 * land, col: 'rgba(225,240,245,0.7)', squeeze: di >= 0 && u > DR[di] ? CD.squeezeAt(qq) : 0}));
        if (di >= 0 && u > DR[di]) CD.drip(c, {x: cx, tipY: 168, surfY: zT, q: qq, col: 'rgba(230,243,248,0.95)', r: 6});
      }
      CG.tube(c, {x, y: 184, len: 236, r: 48, ang, stopper: u > 3.25 ? 'plug' : null, inner: () => {
        c.fillStyle = `rgba(${mixC(q[2], [196, 220, 228], mv)},${Math.max(0.3, aq)})`; c.fillRect(cx - 120, zI, 260, 140);
        c.fillStyle = `rgba(${mixC([214, 232, 238], q[3], mv)},${lerp(0.26, 0.85, mv)})`; c.fillRect(cx - 120, zT, 260, zI - zT);
        if (land > 0.02) { line(c, cx - 120, zT, cx + 140, zT, 'rgba(245,252,255,0.85)', 2); withA(c, 1 - mixing * 0.8, () => line(c, cx - 120, zI, cx + 140, zI, 'rgba(245,252,255,0.75)', 2)); }
        withA(c, mixing, () => { for (let j = 0; j < 34; j++) {            /* 兩層被搖散成小液滴，再重新分層 */
          const up = j % 2, X = cx + (hash(j) - 0.5) * 100 + Math.sin(u * 9 + j) * 7, Z = lerp(lerp(zT + 8, 410, hash(j + 40)), up ? zI - 30 : zI + 40, set) + Math.sin(u * 11 + j * 2) * 6;
          c.beginPath(); c.arc(X, Z, 5 + 5 * hash(j + 9), 0, TAU); c.fillStyle = up ? `rgba(${mixC([214, 232, 238], q[3], mv)},0.85)` : `rgba(${mixC(q[2], [196, 220, 228], mv)},0.8)`; c.fill();
        } });
      }});
      fitText(c, u < 6.6 ? tr(['溴水', '碘溶液'][i], ['Br₂(aq)', 'I₂(aq)'][i]) : tr(['Br₂ 橙紅', 'I₂ 紫'][i], ['Br₂ orange-red', 'I₂ purple'][i]), cx, 452, 25, q[4], 205);
    });
    withA(c, 1 - seg(u, 3, 3.3), () => fitText(c, tr('正己烷', 'hexane'), 235, 140, 24, w, 130));
    /* 放大看：分子從水層跑進正己烷層 */
    const x0 = 480, x1 = 930, zm = 272; panel(c, x0, 84, x1, 468);
    c.save(); W5.rr(c, x0 + 2, 86, x1 - x0 - 4, 380, 15); c.clip();
    KIND.forEach((q, i) => {
      const X = i ? 705 : x0; c.fillStyle = `rgba(${q[3].join(',')},${0.42 * mv})`; c.fillRect(X, 84, 226, zm - 84);
      c.fillStyle = `rgba(${mixC(q[2], [120, 170, 190], mv)},${lerp(0.42, 0.22, mv)})`; c.fillRect(X, zm, 226, 200);
    });
    c.restore();
    line(c, x0, zm, x1, zm, rgba(w, 0.75), 3); line(c, 705, 130, 705, 426, rgba(w, 0.3), 2, true);
    withA(c, seg(u, 0.6, 1.4), () => fitText(c, tr('正己烷（上層）', 'hexane (top)'), 705, 110, 25, w, 300)); fitText(c, tr('水（下層）', 'water (bottom)'), 705, 446, 25, w, 300);
    KIND.forEach((q, i) => { for (let j = 0; j < 6; j++) {
      const e = es(u, 3.7 + j * 0.35, 5 + j * 0.35), bx = (i ? 755 : 530) + (j % 3) * 62 + 9 * Math.sin(u * 1.4 + j * 2), row = Math.floor(j / 3) * 62 + (j % 3 === 1 ? 14 : 0);
      const z = lerp(318 + row, 158 + row, e) + 6 * Math.sin(u * 1.7 + j), t = u * 0.8 + j; if (j === 5) continue;
      [-1, 1].forEach(k => atom(c, i ? 'I' : 'Br', bx + k * 12 * Math.cos(t), z + k * 12 * Math.sin(t), 14, ''));
    } });
  }

  /* 4 ─ 鹵化銀 */
  const AGX = [['F', 'F⁻', 'AgF 可溶', 'AgF: soluble', '#cfe3ea'], ['Cl', 'Cl⁻', 'AgCl 白色沉澱', 'AgCl: white', '#f8f8f4'], ['Br', 'Br⁻', 'AgBr 淡黃色沉澱', 'AgBr: pale yellow', '#f3ebb0'], ['I', 'I⁻', 'AgI 黃色沉澱', 'AgI: yellow', '#f5d32e']];
  const D4 = [0.6, 1.9, 3.2], T4 = 1.1;
  function step4(c, s) {
    const u = s.u, surf0 = 262;
    frame(c, tr('滴入硝酸銀，看沉澱的顏色', 'Add silver nitrate and watch the precipitate'),
      tr('Ag⁺ ＋ X⁻ → AgX↓（X＝Cl、Br、I）', 'Ag⁺ + X⁻ → AgX↓ (X = Cl, Br, I)'), seg(u, 6.8, 7.6));
    const land = D4.reduce((n, q) => n + seg(u, q + T4 * 0.72, q + T4 * 0.72 + 0.25), 0), surf = surf0 - land * 4;
    const di = D4.findIndex(t => u < t + T4), qq = di < 0 ? 1 : clamp((u - D4[di]) / T4);
    fitText(c, 'AgNO₃', 250, 112, 26, w, 110); atom(c, 'Ag', 226, 150, 11, ''); fitText(c, 'Ag⁺', 262, 150, 25, w, 60);
    AGX.forEach((q, i) => {
      const X = 135 + i * 230, solid = i > 0;
      CD.draw(c, {x: X, y: 182, len: 40, fill: 0.9 - 0.2 * land, col: 'rgba(215,232,240,0.7)', squeeze: di >= 0 && u > D4[di] ? CD.squeezeAt(qq) : 0});
      if (di >= 0 && u > D4[di]) CD.drip(c, {x: X, tipY: 182, surfY: surf, q: qq, col: 'rgba(225,240,246,0.95)', r: 6});
      const pile = es(u, 2, 8);
      CG.tube(c, {x: X, y: 196, len: 200, r: 50, inner: () => {
        c.fillStyle = 'rgba(180,212,222,0.3)'; c.fillRect(X - 60, surf, 120, 160);
        c.beginPath(); c.ellipse(X, surf, 47, 9, 0, 0, TAU); c.fillStyle = 'rgba(225,242,248,0.4)'; c.fill();
        if (solid) {
          const cl = seg(u, 1.4, 3) * (1 - 0.75 * seg(u, 5.5, 8.5));      /* 先整管混濁，再慢慢沉下去 */
          c.fillStyle = rgba(q[4], 0.42 * cl); c.fillRect(X - 60, surf, 120, 160);
          for (let j = 0; j < 40; j++) {
            const st = 1.4 + hash(j + i * 50) * 3.6, f = seg(u, st, st + 2.6); if (f <= 0 || f >= 1) continue;
            c.beginPath(); c.arc(X + (hash(j * 3 + i) - 0.5) * 84 + Math.sin(u * 2 + j) * 3, lerp(surf + 8, 386, f), 3 + 2 * hash(j), 0, TAU); c.fillStyle = q[4]; c.fill();
          }
          c.beginPath(); c.moveTo(X - 60, 400); const h = 40 * pile; c.lineTo(X - 60, 398 - h * 0.8);
          for (let a = -60; a <= 60; a += 10) c.lineTo(X + a, 398 - h * (0.85 + 0.15 * Math.cos(a / 38)) + 2 * Math.sin(a + i)); c.lineTo(X + 60, 400); c.closePath(); if (pile > 0.02) { c.fillStyle = q[4]; c.fill(); }
        }
        /* 離子：Ag⁺ 進來找 X⁻；AgF 仍各游各的 */
        for (let j = 0; j < 3; j++) {
          const hx = X + (j - 1) * 28 + 4 * Math.sin(u * 1.6 + j * 2 + i), hz = 300 + (j % 2) * 34 + 5 * Math.sin(u * 1.3 + j), t0 = D4[j] + T4 * 0.72, e = es(u, t0, t0 + 0.9), sink = solid ? es(u, t0 + 0.9, t0 + 2.8) : 0;
          const wx = solid ? 0 : (j < 2 ? 14 : -16) + 6 * Math.sin(u * 1.1 + j * 3), wz = solid ? 0 : 26 + 8 * Math.cos(u * 1.4 + j), Z = lerp(hz, 372, sink);
          withA(c, 1 - seg(sink, 0.75, 1), () => {
            atom(c, q[0], hx, Z, 12, '');
            if (u > t0) atom(c, 'Ag', lerp(X, hx + (solid ? 17 : wx), e), lerp(surf + 4, Z + wz, e), 10, '');
          });
        }
      }});
      fitText(c, tr('含 ' + q[1] + ' 溶液', q[1] + ' solution'), X, 420, 24, w, 222);
      withA(c, seg(u, 4.6 + i * 0.4, 5.4 + i * 0.4), () => fitText(c, tr(q[2], q[3]), X, 456, 25, q[4], 226));
    });
  }

  /* 5 ─ 氯的自身氧化還原 */
  function step5(c, s) {
    const u = s.u, j = seg(u, 1.4, 2.5), m = es(u, 2.4, 3.8), at = es(u, 3.6, 4.8);
    frame(c, tr('氯自己搶自己的電子', 'Chlorine takes electrons from itself'),
      tr('同一種元素，一半被氧化、一半被還原', 'Same element: half is oxidized, half is reduced'), seg(u, 5, 5.8));
    panel(c, 24, 74, 420, 468);
    const L = {1: 142, 0: 270, '-1': 398};
    [['＋1', 142, '#ff9d3d'], ['0', 270, w], ['−1', 398, b]].forEach(q => { fitText(c, q[0], 64, q[1], 28, q[2], 60); line(c, 98, q[1], 400, q[1], rgba(q[2], 0.35), 2, true); });
    const xu = lerp(268, 290, m), xd = lerp(216, 200, m), zu = lerp(L[0], L[1], m), zd = lerp(L[0], L['-1'], m);
    withA(c, 1 - m * 2.5, () => bond(c, xd, zd, xu, zu));
    /* 水分子分成 OH 與 H⁺：OH 接到上面的 Cl，H⁺ 陪著 Cl⁻ */
    const ox = lerp(lerp(560, 372, es(u, 0, 0.01)), 338, at), oz = lerp(218, zu, at), hx = lerp(372, 378, at), hz = lerp(186, zu - 22, at), px = lerp(396, 156, at), pz = lerp(244, zd, at);
    withA(c, seg(u, 0.3, 1), () => { bond(c, ox, oz, hx, hz); bond(c, ox, oz, px, pz, 1, 1 - at * 4); bond(c, ox, oz, xu, zu, 1, seg(at, 0.85, 1)); atom(c, 'O', ox, oz); atom(c, 'H', hx, hz); atom(c, 'H', px, pz, lerp(14, 18, at), at > 0.5 ? 'H⁺' : 'H'); });
    atom(c, 'Cl', xu, zu); atom(c, 'Cl', xd, zd, 0, m > 0.6 ? 'Cl⁻' : 'Cl');
    if (u > 0.8 && j < 1) hop(c, xu, zu - 22, xd, zd - 22, j, 34);
    withA(c, seg(u, 3.4, 4), () => { vec(c, 130, 250, 130, 166, '#ff9d3d', 5); vec(c, 130, 292, 130, 376, b, 5); fitText(c, tr('氧化', 'oxidized'), 146, 208, 24, '#ff9d3d', 100, 'left'); fitText(c, tr('還原', 'reduced'), 146, 330, 24, b, 100, 'left'); });
    withA(c, seg(u, 4.5, 5.1), () => { fitText(c, 'HClO', 200, 112, 25, '#ff9d3d', 90); fitText(c, 'HCl', 262, 374, 25, b, 90); });
    /* 兩個反應式，標出氧化數 */
    const eq = (z, a, P, sc) => withA(c, a, () => {
      c.save(); c.font = '600 26px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif'; const W = P.map(p => c.measureText(p[0]).width), T = W.reduce((x, y) => x + y, 0); c.restore();
      let x = 686 - T / 2; P.forEach((p, i) => { fitText(c, p[0], x, z, 26, p[2] || w, 400, 'left'); if (p[1]) withA(c, sc, () => fitText(c, p[1], x + W[i] / 2, z - 31, 23, p[2], 60)); x += W[i]; });
    });
    eq(126, seg(u, 0.3, 1), [['Cl₂', '0', '#7fe0bd'], [' ＋ H₂O ⇌ '], ['HCl', '−1', b], [' ＋ '], ['HClO', '＋1', '#ff9d3d']], seg(u, 3, 4));
    eq(206, seg(u, 4.9, 5.6), [['Cl₂', '0', '#7fe0bd'], [' ＋ 2NaOH → '], ['NaCl', '−1', b], [' ＋ '], ['NaClO', '＋1', '#ff9d3d'], [' ＋ H₂O']], seg(u, 5.4, 6.2));
    /* 漂白水碰到鹽酸：放出黃綠色氯氣 */
    withA(c, seg(u, 6, 6.6), () => {
      const X = 560, dq = [6.8, 7.8], di = dq.findIndex(t => u < t + 1), qq = di < 0 ? 1 : clamp(u - dq[di]), gas = es(u, 7.6, 9.8);
      line(c, 446, 238, 930, 238, rgba(w, 0.25), 2);
      for (let i = 0; i < 26; i++) { const v = 0.32, q = (u * v + hash(i)) % 1; if (u - q / v < 7.5) continue; glow(c, X + (hash(i + 5) - 0.5) * 90 * (1 + q * 0.8), lerp(388, 278, q), 26 + 18 * q, '#b9dc3c', 0.36 * Math.sin(Math.PI * q)); }
      CD.draw(c, {x: X, y: 332, len: 20, fill: 0.8 - 0.4 * seg(u, 7, 8.6), col: 'rgba(215,232,240,0.75)', squeeze: di >= 0 && u > dq[di] ? CD.squeezeAt(qq) : 0});
      if (di >= 0 && u > dq[di]) CD.drip(c, {x: X, tipY: 332, surfY: 412, q: qq, col: 'rgba(225,240,246,0.95)', r: 5});
      CG.beaker(c, {x: X, y: 466, w: 150, h: 96, level: 0.42, col: mixC([205, 224, 214], [196, 218, 84], gas), colA: 0.6, ticks: false, inner: () => bubbles(c, u, X - 55, X + 55, 448, 410, 16, 7.5, 99, '#d8f07a', 1.1, 5)});
      fitText(c, tr('鹽酸', 'HCl(aq)'), X + 28, 296, 24, w, 100, 'left'); fitText(c, tr('漂白水', 'bleach'), X + 88, 442, 24, w, 120, 'left');
      withA(c, seg(u, 8.2, 8.9), () => { fitText(c, tr('漂白水不可混鹽酸！', 'Never mix the two!'), 790, 346, 27, RED, 270); fitText(c, tr('會放出有毒的 Cl₂', 'Toxic Cl₂ is released'), 790, 388, 25, '#cfe85a', 270); });
      cross(c, 790, 290, 17, seg(u, 8.2, 8.9));
    });
  }
  mount('halo', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
