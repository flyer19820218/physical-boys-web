/* hs_phy_23：電阻率與導線形狀 R＝ρL/A（五步；純函式）。
   步驟 1～3 的電子都走得一樣快：比「一路撞幾次」和「有幾條路可走」。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, ph, fade, font, fitText, line, dot, box, chip, wire, length, along, electron, flow, legend} = P23;
  const {lerp, glow} = W5;
  const X0 = 120, L0 = 360, H = 88, COLS = 5, GAP = L0 / COLS, V = 190;   /* 導線左端、原長、原高、每段撞 5 次、電子速率 px/s */
  const CU = ['#6d4130', '#8f5a42', '#e3a27c'], NI = ['#4b5257', '#6b747a', '#b9c4ca'];   /* 正面、頂面、原子 */
  const AR = 8, ER = 7;
  const poly = (c, pts, fill, col) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (col) { c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); } };

  /* 長方體導線：x 左端、z 中線；右側黃面是截面 A */
  function bar(c, x, z, L, h, m = CU, dep = 24) {
    const t = z - h / 2, e = dep * 0.62, R = x + L;
    c.save();
    poly(c, [[x, t], [x + dep, t - e], [R + dep, t - e], [R, t]], m[1], m[2]);
    poly(c, [[R, t], [R + dep, t - e], [R + dep, t + h - e], [R, t + h]], '#b8973a', y);
    poly(c, [[x, t], [R, t], [R, t + h], [x, t + h]], m[0], m[2]);
    c.restore();
  }
  function atom(c, x, z, m = CU, hit = 0) {
    if (hit > 0) { dot(c, x, z, y, AR + 5 * hit); }
    dot(c, x, z, m[2], AR);
  }
  const inset = h => h / 2 - 9;                       /* 原子離中線多遠 */
  const turn = h => inset(h) - AR - ER;               /* 電子碰到原子時離中線多遠 */
  /* 曲折路徑：由負極端走到正極端，sg 決定先撞上排或下排 */
  function zig(x, z, L, h, sg, cz = z) {
    const n = Math.round(L / GAP), P = [[x - 46, cz], [x, cz]];
    for (let i = 0; i < n; i++) P.push([x + (i + 0.5) * GAP, z + (i % 2 ? -sg : sg) * -turn(h)]);
    P.push([x + L, cz], [x + L + 62, cz]); return P;
  }
  const atoms = (c, x, z, L, h, m) => { for (let i = 0; i < Math.round(L / GAP); i++) [-1, 1].forEach(s => atom(c, x + (i + 0.5) * GAP, z + s * inset(h), m)); };
  const leads = (c, x, z, L) => { wire(c, [[x - 46, z], [x, z]]); wire(c, [[x + L + 12, z], [x + L + 62, z]]); };
  function ends(c, x, z, L) {
    [[x - 58, b, '−'], [x + L + 74, o, '+']].forEach(([X, col, t]) => { dot(c, X, z, '#0d201a', 17); c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(X, z, 16, 0, P23.TAU); c.stroke(); c.restore(); line(c, X - 7, z, X + 7, z, col, 3.5); if (t === '+') line(c, X, z - 7, X, z + 7, col, 3.5); });
  }
  /* 追蹤一顆電子：走了 dist 像素，回傳撞了幾次，並在剛撞到時讓原子閃一下 */
  function track(c, P, dist, h) {
    let s = 0, n = 0;
    for (let i = 1; i < P.length - 2; i++) {
      s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (i < 2 || dist < s) continue;
      n++; const f = 1 - (dist - s) / 45;
      if (f > 0) { const side = i % 2 ? 1 : -1; atom(c, P[i][0], P[0][1] + side * inset(h), CU, f); }
    }
    if (dist > 0 && dist < length(P)) { const q = along(P, dist / length(P)); electron(c, q[0], q[1], ER + 2); c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.arc(q[0], q[1], ER + 6, 0, P23.TAU); c.stroke(); c.restore(); }
    return n;
  }
  function dim(c, x, X, z, s, col = w) {
    const m = (x + X) / 2; c.save(); c.font = font(24); const k = c.measureText(s).width / 2 + 10; c.restore();
    line(c, x, z - 9, x, z + 9, col, 2.5); line(c, X, z - 9, X, z + 9, col, 2.5);
    line(c, x, z, m - k, z, col, 2.5); line(c, m + k, z, X, z, col, 2.5); fitText(c, s, m, z + 1, 24, col, X - x);
  }
  /* 下方公式；標籤 t = {R, rho, L, A}，a = 各標籤的出現程度 */
  function formula(c, t, a, aR) {
    const z = 456, k = (s, x, zz, al, col) => s && fade(c, al, () => s === '↑' ? W5.arrow(c, x + 12, zz + 15, x + 12, zz - 17, col, 5, 14) : fitText(c, s, x, zz, 28, col, 90, 'left'));
    fitText(c, 'R', 352, z, 36, w); fitText(c, '＝', 452, z, 32, w); fitText(c, 'ρ', 498, z, 36, t.rho ? y : w);
    fitText(c, 'L', 586, z - 21, 32, t.L ? y : w); fitText(c, 'A', 586, z + 23, 32, t.A ? y : w); line(c, 560, z, 662, z, w, 3);
    k(t.R, 372, z, aR, o); k(t.rho, 514, z, a, y); k(t.L, 606, z - 21, a, y); k(t.A, 606, z + 23, a, y);
  }
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 54, 28, w, 880);
  function keys(c) { legend(c); dot(c, 794, 516, CU[2], AR + 1); fitText(c, tr('金屬原子', 'Metal atom'), 812, 516, 22, CU[2], 140, 'left'); }
  const hits = n => tr('撞 ' + n + ' 次', n + (n === 1 ? ' hit' : ' hits'));

  /* 1. 串接：路變兩倍長 */
  function s1(c, p, u) {
    title(c, '路長一倍，電子一路撞到的原子也多一倍', 'Twice the path: twice as many collisions');
    const z1 = 146, z2 = 314, A = zig(X0, z1, L0, H, 1), B = zig(X0, z2, 2 * L0, H, 1);
    const j = W5.ease(clamp((u - 1.5) / 1.1)), t1 = (u - 0.2) * V, t2 = (u - 2.8) * V, on = clamp((u - 2.6) / 0.2), dimmed = 0.45 + 0.55 * clamp((u - 7) / 0.4);
    leads(c, X0, z1, L0); bar(c, X0, z1, L0, H); atoms(c, X0, z1, L0, H);
    fade(c, dimmed, () => flow(c, zig(X0, z1, L0, H, -1), t1 + GAP / 2, GAP, ER));
    const n1 = track(c, A, t1, H); ends(c, X0, z1, L0);
    /* 第二段滑進來接上 */
    const x2 = X0 + L0 + (1 - j) * 70;
    if (on > 0) leads(c, X0, z2, 2 * L0);
    bar(c, X0, z2, L0, H); atoms(c, X0, z2, L0, H);
    fade(c, clamp((u - 1.2) / 0.4), () => { bar(c, x2, z2, L0, H); atoms(c, x2, z2, L0, H); });
    if (on > 0) { fade(c, dimmed * on, () => flow(c, zig(X0, z2, 2 * L0, H, -1), t2 + GAP / 2, GAP, ER)); }
    const n2 = track(c, B, t2, H); if (on > 0) ends(c, X0, z2, 2 * L0);
    dim(c, X0, X0 + L0, 384, 'L'); fade(c, j, () => dim(c, X0 + L0, X0 + 2 * L0, 384, 'L'));
    fitText(c, hits(n1), 680, z1, 28, y, 150); fade(c, clamp((u - 2.4) / 0.4), () => chip(c, 'R', 830, z1, w, 28));
    fade(c, on, () => fitText(c, hits(n2), 680, 222, 28, y, 150)); fade(c, clamp((u - 7) / 0.4), () => chip(c, '2R', 830, 222, o, 28));
    formula(c, {R: '×2', L: '×2'}, j, clamp((u - 7) / 0.4)); keys(c);
  }

  /* 2. 並排：路變兩倍寬 */
  function s2(c, p, u) {
    title(c, '通道寬一倍，同時能走的電子也多一倍', 'Twice the width: twice as many electrons side by side');
    const z1 = 144, zc = 310, j = ph(p, 0.14, 0.4), on = ph(p, 0.42, 0.5), res = ph(p, 0.66, 0.74), T = u * 110;
    const lane = (z, cz, k) => [1, -1].forEach((sg, i) => flow(c, zig(X0, z, L0, H, sg, cz), T + k + i * GAP / 2, GAP, ER));
    leads(c, X0, z1, L0); bar(c, X0, z1, L0, H); atoms(c, X0, z1, L0, H); lane(z1, z1, 0); ends(c, X0, z1, L0);
    const up = zc - H / 2, lo = zc + H / 2;
    if (on > 0) leads(c, X0, zc, L0);
    if (j < 1) {
      fade(c, ph(p, 0.1, 0.2), () => { bar(c, X0 + (1 - j) * 400, lo, L0, H); atoms(c, X0 + (1 - j) * 400, lo, L0, H); });
      bar(c, X0, up, L0, H); atoms(c, X0, up, L0, H);
    } else {
      bar(c, X0, zc, L0, 2 * H); atoms(c, X0, up, L0, H); atoms(c, X0, lo, L0, H);
      fade(c, 1 - on, () => line(c, X0, zc, X0 + L0, zc, CU[2], 2));
    }
    if (on > 0) { fade(c, on, () => { lane(up, zc, 0); lane(lo, zc, GAP / 4); }); ends(c, X0, zc, L0); }
    fitText(c, tr('截面積 A', 'Area A'), 690, z1, 26, y, 190); chip(c, 'R', 860, z1, w, 28);
    fade(c, on, () => fitText(c, tr('截面積 2A', 'Area 2A'), 690, zc, 26, y, 190)); fade(c, res, () => chip(c, 'R/2', 860, zc, o, 28));
    formula(c, {R: '÷2', A: '×2'}, on, res); keys(c);
  }

  /* 3. 均勻拉長：同樣 10 顆原子，路變長也變窄 */
  function s3(c, p, u) {
    title(c, '拉長成兩倍：路更長，也更窄', 'Stretched to 2L: a longer and narrower path');
    const z1 = 146, z2 = 300, j = ph(p, 0.14, 0.48), on = ph(p, 0.5, 0.58), res = ph(p, 0.68, 0.76), T = u * 110;
    leads(c, X0, z1, L0); bar(c, X0, z1, L0, H); atoms(c, X0, z1, L0, H);
    [1, -1].forEach((sg, i) => flow(c, zig(X0, z1, L0, H, sg), T + i * GAP / 2, GAP, ER)); ends(c, X0, z1, L0);
    const L = L0 * (1 + j), k = 1 / Math.sqrt(1 + j), h = H * k;      /* 高與深一起縮：長×截面積不變 */
    if (on > 0) leads(c, X0, z2, L);
    bar(c, X0, z2, L, h, CU, 24 * k);
    for (let i = 0; i < COLS; i++) [-1, 1].forEach(s => atom(c, X0 + lerp((i + 0.5) * GAP, (2 * i + (s < 0 ? 0.5 : 1.5)) * GAP, j), z2 + s * inset(h)));
    if (on > 0) { fade(c, on, () => flow(c, zig(X0, z2, L, h, 1), T, GAP, ER)); ends(c, X0, z2, L); }
    const pull = ph(p, 0.06, 0.14) * (1 - on);
    fade(c, pull, () => { W5.arrow(c, X0 + L + 30, z2, X0 + L + 92, z2, y, 6, 16); W5.arrow(c, X0 - 12, z2, X0 - 74, z2, y, 6, 16); });
    fitText(c, tr('長 L、截面積 A', 'Length L, area A'), 700, z1, 26, y, 210); chip(c, 'R', 870, z1, w, 28);
    fade(c, on, () => fitText(c, tr('長 2L、截面積 A/2（體積不變）', 'Length 2L, area A/2 (same volume)'), 400, 366, 26, y, 560));
    fade(c, res, () => chip(c, '4R', 800, 366, o, 28));
    formula(c, {R: '×4', L: '×2', A: '÷2'}, on, res); keys(c);
  }

  /* 4. n 倍：n 層接成 n 段，體積看得出來一樣 */
  function s4(c, p) {
    title(c, '拉長成 n 倍，形狀就像把 n 層接成一長條', 'Stretching to n times: like laying n layers end to end');
    const l = 220, x0 = 130, h0 = 72, tone = [CU, ['#4f5a3a', '#6f7d50', '#c3d08e'], ['#5b4467', '#7c5f8b', '#d0a9e2']];
    [[1, 126], [2, 236], [3, 342]].forEach(([n, z]) => {
      const a = 0.08 + (n - 2) * 0.28, res = n === 1 ? 1 : ph(p, a + 0.24, a + 0.3), h = h0 / n;
      fitText(c, 'n＝' + n, 66, z, 28, w, 100);
      for (let i = 0; i < n; i++) {
        const mx = n === 1 ? 0 : ph(p, a, a + 0.16), mz = n === 1 ? 1 : ph(p, a + 0.16, a + 0.23);
        bar(c, x0 + i * l * mx, z + ((n - 1) / 2 - i) * h * (1 - mz), l, h, tone[i], 20);
        fade(c, res, () => fitText(c, (n > 1 ? n : '') + 'R', x0 + (i + 0.5) * l, z + h / 2 + 20, 24, w, 90));
      }
      fade(c, res, () => chip(c, ['R', '4R', '9R'][n - 1], 884, z, n === 1 ? w : o, 28));
    });
    const e = ph(p, 0.7, 0.78);
    formula(c, {R: '×n²', L: '×n', A: '÷n'}, e, ph(p, 0.76, 0.84));
  }

  /* 5. 材料與溫度 */
  function s5(c, p, u) {
    title(c, '電阻率 ρ 看材料，也看溫度', 'Resistivity ρ depends on material and temperature');
    const g1 = ph(p, 0.04, 0.3), hot = ph(p, 0.46, 0.74), full = 650, X = 180;
    fitText(c, tr('銅', 'Copper'), 164, 106, 26, CU[2], 140, 'right'); fitText(c, tr('鎳鉻合金', 'Nichrome'), 164, 152, 26, NI[2], 140, 'right');
    box(c, X, 92, full * 1.7e-8 / 1.1e-6, 28, null, CU[2], 2); box(c, X, 138, Math.max(6, full * g1), 28, null, NI[2], 4);
    fitText(c, 'ρ ≈ 1.7×10⁻⁸ Ω·m', 206, 106, 24, w, 300, 'left');
    fade(c, ph(p, 0.28, 0.36), () => fitText(c, tr('ρ ≈ 1.1×10⁻⁶ Ω·m，約為銅的 65 倍', 'ρ ≈ 1.1×10⁻⁶ Ω·m, about 65 times copper'), X, 190, 24, w, 640, 'left'));
    /* 兩段一樣的金屬、同樣的電壓；右邊加熱 */
    const l = 288, z = 298, u0 = 0.46, D = 9;
    const slow = D * (p <= u0 ? 0 : p >= 0.74 ? (0.74 - u0) / 2 + p - 0.74 : (() => { let s = 0; for (let i = 0; i < 20; i++) s += ph(u0 + (p - u0) * (i + 0.5) / 20, 0.46, 0.74); return s * (p - u0) / 20; })());
    [[90, 0, u * 100], [572, hot, u * 100 - slow * 50]].forEach(([x, k, T], q) => {
      if (k > 0) glow(c, x + l / 2, z, 165, o, 0.45 * k);
      leads(c, x, z, l); bar(c, x, z, l, H, k > 0 ? [W5.mix(CU[0], '#a8442a', k), W5.mix(CU[1], '#d0623c', k), CU[2]] : CU);
      const amp = 1.2 + 6 * k;
      for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { const f = i * 2.1 + s; atom(c, x + (i + 0.5) * GAP + amp * Math.sin(u * 17 + f * 3), z + s * (inset(H) - 5 * k) + amp * 0.8 * Math.cos(u * 21 + f * 5)); });
      [1, -1].forEach((sg, i) => flow(c, zig(x, z, l, H, sg), T + i * GAP / 2, GAP, ER)); ends(c, x, z, l);
      if (!q) fitText(c, tr('低溫：原子振動小', 'Cool: atoms vibrate little'), x + l / 2, 370, 26, w, 400);
      else fade(c, hot, () => fitText(c, tr('高溫：振動變大，電阻變大', 'Hot: stronger vibration, more R'), x + l / 2, 370, 26, o, 420));
    });
    formula(c, {R: '↑', rho: '↑'}, hot, ph(p, 0.74, 0.82)); keys(c);
  }

  W5.register('rho', {canvas: 'cvs-rho', steps: [9, 8, 8.5, 9, 9], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
