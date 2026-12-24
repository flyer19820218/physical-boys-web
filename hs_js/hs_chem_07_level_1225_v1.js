/* hs_chem_07 分頁 1：反應熱＝能量階梯上的高低差（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, circ} = C07;
  const ease = W5.ease, TAU = Math.PI * 2;
  const EL = {H: [w, 16], O: [o, 20], C: [d, 20], Ca: [g, 25]};
  const ph = (p, a, z) => ease(phase(p, a, z));

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const atom = (c, e, x, z) => ball(c, x, z, EL[e][1], EL[e][0], e);

  /* 能階平台：亮線＋往下淡出的厚度 */
  function level(c, x, X, z, col) {
    const gr = c.createLinearGradient(0, z, 0, z + 16);
    gr.addColorStop(0, rgba(col, 0.4)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.fillRect(x, z, X - x, 16);
    line(c, x, z, X, z, col, 5);
  }
  function axis(c) {
    line(c, 62, 440, 62, 100, d, 3);
    vec(c, 62, 112, 62, 92, d, 3);
    fitText(c, tr('能量', 'Energy'), 24, 78, 22, d, 120, 'left');
  }
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 46, 28, w, 700);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  /* 熱：沿 a 方向前進的小波浪箭頭 */
  function heat(c, x, z, a, al, L = 38, col = y) {
    if (al <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(al); c.translate(x, z); c.rotate(a);
    c.strokeStyle = c.fillStyle = col; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * (L - 9), 4.5 * Math.sin(i / 20 * TAU * 1.5));
    c.stroke();
    c.beginPath(); c.moveTo(L + 3, 0); c.lineTo(L - 9, -7); c.lineTo(L - 9, 7); c.closePath(); c.fill();
    c.restore();
  }
  /* 向外散熱：q 為累計圈數，每支箭頭由內往外走 */
  function radiate(c, x, z, n, a0, a1, r0, r1, q, al, L) {
    for (let i = 0; i < n; i++) {
      const v = (q + i * 0.37) % 1, a = lerp(a0, a1, i / (n - 1)), r = lerp(r0, r1, v);
      heat(c, x + r * Math.cos(a), z + r * Math.sin(a), a, al * Math.min(1, v * 5, (1 - v) * 4 + 0.25), L);
    }
  }
  /* 原子由 A 排列移到 B 排列；q 移動進度、m 重組進度 */
  function atoms(c, list, P, m) {
    const s = Math.sin(m * Math.PI);
    list.forEach(([e, ax, az, bx, bz, h = 0]) => atom(c, e, P[0] + lerp(ax, bx, m), P[1] + lerp(az, bz, m) + h * s));
  }

  function s1(c, p, u) {
    axis(c);
    const rise = ph(p, 0, 0.14), R = lerp(430, 260, rise);
    level(c, 100, 330, R, b);
    fitText(c, tr('反應物', 'Reactants'), 215, R + 34, 26, b, 220);
    const ref = ph(p, 0.14, 0.24);
    if (ref > 0) line(c, 330, 260, lerp(330, 915, ref), 260, rgba(d, 0.75), 2, true);
    /* 兩種去向：較低（中）、較高（右） */
    [[380, 610, 380, 0.24, o, tr('生成物較低', 'Products lower'), 'ΔH < 0', 1],
     [675, 915, 140, 0.54, g, tr('生成物較高', 'Products higher'), 'ΔH > 0', -1]].forEach(([x, X, z, t, col, s, dh, sg]) => {
      const q = ph(p, t, t + 0.18), a = ph(p, t, t + 0.05), Z = lerp(260, z, q), mx = x + 34;
      fade(c, a, () => {
        level(c, x, X, Z, col);
        if (Math.abs(Z - 260) > 14) vec(c, mx, 260, mx, Z - sg * 5, col, 5);
      });
      fade(c, ph(p, t + 0.14, t + 0.22), () => {
        fitText(c, dh, mx + 18, sg > 0 ? 320 : 220, 30, col, 160, 'left');
        fitText(c, s, sg > 0 ? 408 : mx + 18, z + 34, 24, col, 200, 'left');
      });
    });
    /* 反應物小球：先往下，再示範往上 */
    const f = ph(p, 0.24, 0.42), f2 = ph(p, 0.54, 0.72);
    [[f, 560, 380, 0], [f2, 870, 140, 1]].forEach(([q, X, z, i]) => {
      const x0 = 185 + i * 60, bob = 3 * Math.sin(u * 3 + i * 2) * (q > 0 && q < 1 ? 0 : 1);
      ball(c, lerp(x0, X, q), lerp(R, z, q) - 26 - 95 * Math.sin(Math.PI * q) * (i ? 0.5 : 0.7) - Math.abs(bob), 18, i ? g : o);
    });
    frameOf(c, tr('反應熱：比較起點和終點的高度', 'Compare the start and end levels'),
      tr('ΔH = 生成物的能量 − 反應物的能量', 'ΔH = H(products) − H(reactants)'), ph(p, 0.14, 0.3));
  }

  function s2(c, p, u) {
    axis(c);
    level(c, 100, 360, 190, b);
    fitText(c, 'C(s) + O₂(g)', 230, 222, 24, b, 250);
    level(c, 450, 720, 385, o);
    const q = ph(p, 0.14, 0.42), hot = ph(p, 0.38, 0.5), warm = ph(p, 0.42, 0.84);
    fade(c, ph(p, 0.36, 0.44), () => fitText(c, 'CO₂(g)', 585, 419, 24, o, 250));
    line(c, 360, 190, 425, 190, rgba(d, 0.75), 2, true);
    if (q > 0.08) vec(c, 408, 190, 408, lerp(190, 380, q), o, 5);
    fade(c, ph(p, 0.4, 0.5), () => fitText(c, 'ΔH = −394 kJ', 392, 300, 26, o, 280, 'right'));
    /* 熱向外散出 */
    if (hot > 0) {
      W5.glow(c, 585, 352, 90, y, 0.35 * hot);
      radiate(c, 585, 355, 8, -Math.PI * 0.86, -0.1, 62, 150, Math.max(0, (p - 0.38) * 5), hot);
      fade(c, hot, () => fitText(c, tr('放出熱', 'Heat released'), 610, 135, 26, y, 250));
    }
    const P = [lerp(222, 585, q), lerp(190, 385, q) - 24 - 75 * Math.sin(Math.PI * q)];
    atoms(c, [['C', -62, 0, 0, 0], ['O', 32, 0, -35, 0, -34], ['O', 66, 0, 35, 0]], P, ph(p, 0.2, 0.36));
    /* 環境溫度計 */
    const col = W5.mix(b, o, warm), top = lerp(320, 190, warm);
    box(c, 838, 140, 28, 225, d, '#13352e', 14, 2.5);
    c.fillStyle = col; W5.rr(c, 845, top, 14, 372 - top, 7); c.fill();
    circ(c, 852, 378, 24, d, 2.5, false, col);
    fade(c, ph(p, 0.44, 0.56), () => fitText(c, tr('環境變熱', 'Surroundings warm'), 818, 432, 22, o, 220));
    frameOf(c, tr('放熱反應：從高台落到低台', 'Exothermic: down to a lower level'),
      tr('生成物能量較低，多出來的能量變成熱散出去：ΔH < 0', 'Products are lower; the extra energy leaves as heat: ΔH < 0'), ph(p, 0.42, 0.56));
  }

  function s3(c, p, u) {
    axis(c);
    const q = ph(p, 0.14, 0.5), qx = ph(p, 0.3, 0.62), split = ph(p, 0.6, 0.72), fl = ph(p, 0.7, 0.88);
    level(c, 100, 370, 385, b);
    fitText(c, 'CaCO₃(s)', 235, 419, 24, b, 250);
    level(c, 570, 890, 215, g);
    fade(c, ph(p, 0.62, 0.7), () => fitText(c, 'CaO(s) + CO₂(g)', 730, 249, 24, g, 300));
    line(c, 370, 385, 520, 385, rgba(d, 0.75), 2, true);
    line(c, 480, 215, 570, 215, rgba(d, 0.75), 2, true);
    /* 吸收的熱：量條與高度同步 */
    fitText(c, tr('吸收的熱', 'Heat absorbed'), 620, 384, 24, y, 260, 'left');
    box(c, 620, 404, 260, 24, d, '#13352e', 12, 2);
    if (q > 0.05) { c.fillStyle = y; W5.rr(c, 624, 408, 252 * q, 16, 8); c.fill(); }
    const Z = lerp(385, 215, q);
    if (q > 0.08) vec(c, 500, 385, 500, Z + 4, g, 5);
    fade(c, ph(p, 0.46, 0.54), () =>
      fitText(c, 'ΔH = +178 kJ', 520, 330, 26, g, 300, 'left'));
    const P = [lerp(235, 730, qx), Z - 27];
    /* 熱從四周流進來 */
    const al = ph(p, 0.03, 0.1) * (1 - ph(p, 0.44, 0.52));
    for (let i = 0; i < 8; i++) {
      const v = (p * 7 + i * 0.37) % 1, a = -Math.PI + i / 7 * Math.PI, r = lerp(155, 100, v);
      const hz = P[1] - 14 + r * Math.sin(a) * 0.9;
      heat(c, P[0] + r * Math.cos(a), hz, a + Math.PI, al * clamp((hz - 72) / 15) * Math.min(1, v * 5, (1 - v) * 4));
    }
    const jit = Math.sin(u * 22) * 2.2 * al, up = -34 * fl + (fl > 0 ? 4 * Math.sin(u * 2.5) * fl : 0);
    atoms(c, [['Ca', -56, 0, -100, 0], ['O', 18, -46, 28, up], ['C', 18, -10, 64, up],
      ['O', -14, 7, -60, 5], ['O', 50, 7, 100, up]], [P[0] + jit, P[1]], split);
    frameOf(c, tr('吸熱反應：吸收熱，爬上高台', 'Endothermic: absorb heat, climb up'),
      tr('生成物能量較高，不足的能量由外界供給：ΔH > 0', 'Products are higher; surroundings supply the energy: ΔH > 0'), ph(p, 0.62, 0.76));
  }

  const WATER = [['H', -78, 0, -24, 13], ['H', -50, 0, 24, 13], ['O', 34, 0, 0, -6, -10]];
  function s4(c, p, u) {
    /* 高度照比例：1 px = 1 kJ */
    axis(c);
    const T = 125, G = T + 242, L = T + 286;
    const q = ph(p, 0.1, 0.32), r = ph(p, 0.46, 0.6), tot = ph(p, 0.68, 0.82);
    level(c, 100, 330, T, b);
    fitText(c, 'H₂(g) + ½O₂(g)', 215, T + 34, 24, b, 230);
    level(c, 375, 585, G, y);
    level(c, 650, 850, L, o);
    fade(c, ph(p, 0.26, 0.34), () => fitText(c, 'H₂O(g)', 470, G + 34, 24, y, 200));
    fade(c, ph(p, 0.54, 0.62), () => fitText(c, 'H₂O(l)', 750, L + 32, 24, o, 200));
    line(c, 330, T, 905, T, rgba(d, 0.6), 2, true);
    line(c, 585, G, 635, G, rgba(d, 0.75), 2, true);
    line(c, 850, L, 905, L, rgba(d, 0.75), 2, true);
    if (q > 0.06) vec(c, 352, T, 352, lerp(T, G - 4, q), y, 5);
    fade(c, ph(p, 0.26, 0.34), () => fitText(c, '−242 kJ', 338, 265, 26, y, 200, 'right'));
    if (r > 0.3) vec(c, 618, G, 618, lerp(G, L - 3, r), o, 5);
    fade(c, ph(p, 0.52, 0.6), () => {
      fitText(c, tr('凝結', 'Condense'), 615, 304, 24, o, 150);
      fitText(c, '−44 kJ', 615, 336, 24, o, 150);
    });
    if (tot > 0.03) vec(c, 890, T, 890, lerp(T, L - 4, tot), k, 6);
    fade(c, ph(p, 0.74, 0.84), () => fitText(c, tr('合計 −286 kJ', 'Total −286 kJ'), 872, 215, 28, k, 260, 'right'));
    /* 放熱量不同：第一段多、第二段少 */
    const h1 = ph(p, 0.28, 0.33) * (1 - ph(p, 0.42, 0.48)), h2 = ph(p, 0.56, 0.61) * (1 - ph(p, 0.68, 0.74));
    if (h1 > 0) radiate(c, 470, 335, 9, -Math.PI * 0.8, -Math.PI * 0.08, 48, 108, (p - 0.28) * 7, h1);
    if (h2 > 0) radiate(c, 750, 372, 3, -Math.PI * 0.7, -Math.PI * 0.3, 58, 100, (p - 0.56) * 7, h2, 30);
    const flt = q >= 1 ? (1 - r) * 5 * Math.sin((p - 0.32) * 60) : 0;
    const x = lerp(lerp(222, 470, q), 750, r);
    const z = lerp(lerp(T - 21, G - 34, q), L - 34, r) - 30 * Math.sin(Math.PI * q) * (q < 1 ? 1 : 0) - 36 * Math.sin(Math.PI * r) + flt;
    const drop = ph(p, 0.52, 0.62);
    fade(c, drop, () => {                         /* 液滴 */
      c.beginPath(); c.ellipse(750, L - 33, 82 * drop, 31, 0, 0, TAU);
      c.fillStyle = rgba(b, 0.28); c.fill(); c.strokeStyle = b; c.lineWidth = 2.5; c.stroke();
    });
    /* ½O₂：另一半以虛線表示，不參與這一份 */
    fade(c, 1 - ph(p, 0.08, 0.14), () => circ(c, 222 + 68, T - 21, 19, rgba(o, 0.8), 2, true));
    atoms(c, WATER, [x, z], ph(p, 0.14, 0.28));
    frameOf(c, tr('物態不同，終點的高度就不同', 'Different state, different end level'),
      tr('H₂O(g)：−242；再凝結成 H₂O(l)：−242 + (−44) = −286 kJ', 'To H₂O(g): −242; to H₂O(l): −242 + (−44) = −286 kJ'), ph(p, 0.74, 0.86));
  }

  const RY = 290, PY = 390;
  const hill = (x, top) => {
    if (x <= 250) return RY;
    if (x >= 610) return PY;
    return x < 430 ? lerp(RY, top, ease((x - 250) / 180)) : lerp(top, PY, ease((x - 430) / 180));
  };
  function curve(c, top, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([9, 7]);
    c.beginPath();
    for (let x = 100; x <= 840; x += 5) c.lineTo(x, hill(x, top));
    c.stroke(); c.restore();
  }
  function s5(c, p, u) {
    axis(c);
    const HI = 112, LO = 210, m = ph(p, 0.42, 0.56), top = lerp(HI, LO, m);
    /* 山體 */
    c.beginPath(); c.moveTo(100, 455);
    for (let x = 100; x <= 840; x += 5) c.lineTo(x, hill(x, top));
    c.lineTo(840, 455); c.closePath(); c.fillStyle = rgba(m > 0.5 ? g : b, 0.1); c.fill();
    if (m > 0) curve(c, HI, rgba(o, 0.85), 3, true);
    curve(c, top, m > 0 ? g : o, 5);
    line(c, 250, RY, 800, RY, rgba(d, 0.7), 2, true);
    fitText(c, tr('反應物', 'Reactants'), 165, RY + 32, 24, b, 150);
    fitText(c, tr('生成物', 'Products'), 700, PY + 32, 24, b, 180);
    /* 活化能 */
    const e1 = ph(p, 0.06, 0.2);
    fade(c, e1, () => {
      line(c, 430, HI, 650, HI, rgba(o, 0.7), 2, true);
      vec(c, 630, RY, 630, lerp(RY, HI + 3, e1), o, 5);
      fitText(c, tr('活化能 Ea', 'Activation energy Ea'), 648, 180, 24, o, 280, 'left');
      fitText(c, tr('（無催化劑）', '(no catalyst)'), 648, 212, 22, o, 280, 'left');
    });
    const e2 = ph(p, 0.52, 0.62);
    fade(c, e2, () => {
      vec(c, 430, RY, 430, lerp(RY, LO + 6, e2), g, 5);
      fitText(c, tr('Ea 變小', 'Smaller Ea'), 430, RY + 26, 24, g, 200);
      fitText(c, tr('（有催化劑）', '(catalyst)'), 430, RY + 58, 22, g, 200);
    });
    /* ΔH 全程不變 */
    fade(c, ph(p, 0.3, 0.4), () => {
      vec(c, 780, RY, 780, PY - 4, y, 5);
      fitText(c, 'ΔH', 798, 340, 28, y, 100, 'left');
    });
    /* 小球沿山坡滾：第一次翻高山，第二次翻低山 */
    const second = p >= 0.56, q = second ? ph(p, 0.62, 0.84) : ph(p, 0.14, 0.4);
    const x = lerp(165, 700, q), H = second ? LO : HI, hx = (hill(x + 2, H) - hill(x - 2, H)) / 4, n = Math.hypot(1, hx);
    const hide = second ? ph(p, 0.56, 0.6) : 1 - ph(p, 0.42, 0.46);
    fade(c, hide, () => {
      const X = x + 19 * hx / n, Z = hill(x, H) - 19 / n, a = (x - 165) / 17;
      ball(c, X, Z, 17, w);
      line(c, X - 9 * Math.cos(a), Z - 9 * Math.sin(a), X + 9 * Math.cos(a), Z + 9 * Math.sin(a), '#17332a', 3);
    });
    frameOf(c, tr('催化劑降低山高，起點和終點不動', 'A catalyst lowers the hill, not the ends'),
      tr('活化能變小、反應變快；ΔH 不變', 'Lower activation energy, faster reaction; ΔH unchanged'), ph(p, 0.56, 0.7));
  }

  const S = [s1, s2, s3, s4, s5];
  C07.mount('level', (c, {n, p, u}) => S[n - 1](c, p, u), [9, 9, 9, 11, 11]);
})();
