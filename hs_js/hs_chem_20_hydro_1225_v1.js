/* hs_chem_20 鹽類的水解（五步；純函式，p 為該步進度、t 為總秒數；0.1 M、25°C）
   橘＝陽離子與 H⁺、藍＝陰離子、灰白＝中性分子。膠囊形＝寫得下化學式的離子；反應比例為示意。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2, RAD = Math.PI / 180;
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21], INK = '#0d201a';
  const ph = (p, a, z) => ease(phase(p, a, z));
  const blend = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  const css = A => 'rgb(' + A.join(',') + ')';
  const tint = q => q >= 0 ? blend(NEU, POS, q) : blend(NEU, NEG, -q);
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const bx = (t, i) => 1.8 * Math.sin(t * 1.5 + i * 2.1), bz = (t, i) => 1.8 * Math.sin(t * 1.3 + i * 1.3);

  function atom(c, x, z, r, rgb, s, mark) {
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.08, x, z, r);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.75)));
    gr.addColorStop(0.35, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.4)));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    if (mark) circ(c, x, z, r + 1.5, y, 3);
    if (s) fitText(c, s, x, z + 1, 22, INK, r * 2);
  }
  /* 膠囊形離子 */
  function cap(c, x, z, W, rgb, s) {
    const h = 38, gr = c.createLinearGradient(0, z - h / 2, 0, z + h / 2);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.45)));
    gr.addColorStop(0.4, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.35)));
    c.fillStyle = gr; W5.rr(c, x - W / 2, z - h / 2, W, h, h / 2); c.fill();
    fitText(c, s, x, z + 1, 22, INK, W - 8);
  }
  const AW = 126, NW = 78;
  const KIND = {
    Ac: (c, x, z) => cap(c, x, z, AW, NEG, 'CH₃COO⁻'), Am: (c, x, z) => cap(c, x, z, NW, POS, 'NH₄⁺'),
    Na: (c, x, z) => atom(c, x, z, 21, POS, 'Na⁺'), Cl: (c, x, z) => atom(c, x, z, 21, NEG, 'Cl⁻')
  };
  function tank(c, x, X, z, Z) {
    const gr = c.createLinearGradient(0, z, 0, Z);
    gr.addColorStop(0, rgba(b, 0.18)); gr.addColorStop(1, rgba(b, 0.08));
    c.fillStyle = gr; c.fillRect(x, z + 14, X - x, Z - z - 14);
    line(c, x, z + 14, X, z + 14, rgba(b, 0.75), 2.5);
    c.save(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, z); c.lineTo(x, Z); c.lineTo(X, Z); c.lineTo(X, z); c.stroke(); c.restore();
  }
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function eq(c, cx, z, size, parts) {
    c.save();
    c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const gap = size * 0.34, ws = parts.map(([s]) => s === '=' || s === '>' ? size * 1.7 : c.measureText(s).width);
    c.restore();
    let x = cx - (ws.reduce((m, v) => m + v, 0) + gap * (ws.length - 1)) / 2;
    parts.forEach(([s, col], i) => {
      const X = x + ws[i], x0 = x;
      if (s === '>') vec(c, x0, z, X, z, col, 3.5);
      else if (s === '=') { vec(c, x0, z - 6, X, z - 6, col, 3); vec(c, X, z + 7, x0, z + 7, col, 3); }
      else fitText(c, s, (x0 + X) / 2, z, size, col);
      x = X + gap;
    });
  }
  function result(c, x, z, W, s) {
    box(c, x - W / 2, z - 27, W, 54, y, '#11291f', 14, 2.5);
    fitText(c, s, x, z + 1, 30, y, W - 20);
  }

  /* ---------- 1 鹽先解離 ---------- */
  function s1(c, p, t) {
    tank(c, 45, 545, 92, 432);
    fade(c, ph(p, 0.02, 0.1), () => {
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
        const i = r * 4 + k, q = ph(p, 0.16 + r * 0.13 + k * 0.02, 0.4 + r * 0.13 + k * 0.02), flip = r % 2;
        /* 晶體：正負相鄰；散開後同一列左右次序不變，路徑不交叉 */
        const xs = flip ? [175, 260, 345, 430] : [160, 245, 330, 415];
        const kind = (k + flip) % 2 ? 'Na' : 'Ac', off = flip ? [-75, -25, 5, 40] : [-40, -10, 25, 88];
        const X = xs[k] + off[k], z0 = 322 + r * 41, Z = 148 + r * 98 + (k % 2 ? 24 : -8);
        KIND[kind](c, lerp(xs[k], X, q) + bx(t, i) * q, lerp(z0, Z, q) + bz(t, i) * q);
      }
    });
    const X = 745;
    fade(c, 1 - ph(p, 0.3, 0.38), () => fitText(c, tr('放入 CH₃COONa 晶體', 'Add solid CH₃COONa'), X, 130, 26, w, 360));
    fade(c, ph(p, 0.4, 0.5), () => fitText(c, tr('離子全部散開', 'All the ions separate'), X, 130, 26, w, 360));
    fade(c, ph(p, 0.5, 0.6), () => eq(c, X, 210, 25, [['CH₃COONa', w], ['>', y]]));
    fade(c, ph(p, 0.54, 0.64), () => eq(c, X, 262, 27, [['CH₃COO⁻', b], ['+', d], ['Na⁺', o]]));
    fade(c, ph(p, 0.64, 0.74), () => {
      fitText(c, tr('單向箭頭表示', 'The one-way arrow means'), X, 334, 25, w, 360);
      fitText(c, tr('幾乎 100% 解離', 'nearly 100% dissociated'), X, 372, 27, y, 360);
    });
    frameOf(c, tr('第一步：鹽在水中先解離', 'First, the salt dissociates in water'),
      tr('接著看：哪一個離子會再和水反應？', 'Next question: which ion then reacts with water?'), ph(p, 0.72, 0.84));
  }

  /* ---------- 2、3 共用版面 ---------- */
  const arm = (x, z, R, a) => [x + R * Math.cos(a * RAD), z + R * Math.sin(a * RAD)];
  function names(c, x, z, a, ca, n, cn, q) {
    fade(c, 1 - q * 2.2, () => fitText(c, a, x, z, 25, ca));
    fade(c, q * 2.2 - 1.2, () => fitText(c, n, x, z, 25, cn));
  }
  function water(c, x, z, angs, q) {
    angs.forEach(a => atom(c, ...arm(x, z, 36, a), 16, tint(q), 'H'));
    atom(c, x, z, 25, blend(tint(q), DARK, 0.12), 'O');
  }
  function others(c, list, t) { list.forEach(([k, x, z], i) => KIND[k](c, x + bx(t, i), z + bz(t, i))); }
  function panel(c, p, L) {
    const X = 735;
    L.forEach(([s, col, z, a]) => fade(c, ph(p, a, a + 0.08), () => fitText(c, s, X, z, 25, col, 372)));
  }
  const hop = (c, A, B, q) => atom(c, lerp(A[0], B[0], q), lerp(A[1], B[1], q) - 26 * Math.sin(Math.PI * q), 17, POS, q > 0.04 && q < 0.96 ? 'H⁺' : 'H', true);

  function s2(c, p, t) {
    tank(c, 45, 530, 86, 394);
    others(c, [['Ac', 125, 134], ['Na', 245, 142], ['Ac', 370, 132], ['Na', 485, 146], ['Na', 95, 322], ['Ac', 205, 352], ['Na', 330, 326], ['Ac', 445, 354]], t);
    const q = ph(p, 0.18, 0.42), e = clamp((q - 0.1) / 0.8), n = phase(p, 0.36, 0.48), z = 224, xa = 165, xw = 395;
    cap(c, xa, z, 116, tint(-(1 - e)), e < 0.5 ? 'CH₃COO⁻' : 'CH₃COO');
    water(c, xw, z, [-104.5 + 24], -e);
    hop(c, [xw - 37, z], [xa + 71, z], q);
    names(c, xa, 268, '', b, 'CH₃COOH', w, n); names(c, xw, 268, 'H₂O', w, 'OH⁻', b, n);
    panel(c, p, [
      [tr('CH₃COO⁻ 收下水的 H⁺', 'CH₃COO⁻ takes H⁺ from water'), b, 116, 0.1],
      [tr('水留下 OH⁻', 'Water leaves OH⁻ behind'), w, 166, 0.44],
      [tr('只有少部分反應（示意）', 'Only a few react (schematic)'), w, 216, 0.52],
      [tr('Na⁺ 不和水反應', 'Na⁺ does not react'), o, 266, 0.6]]);
    fade(c, ph(p, 0.68, 0.78), () => { fitText(c, tr('OH⁻ 較多 → 偏鹼', 'More OH⁻ → basic'), 735, 316, 27, y, 372); result(c, 735, 367, 230, 'pH ≈ 8.9'); });
    fade(c, ph(p, 0.46, 0.56), () => eq(c, 480, 430, 27, [['CH₃COO⁻', b], ['+', d], ['H₂O', w], ['=', y], ['CH₃COOH', w], ['+', d], ['OH⁻', b]]));
    frameOf(c, tr('0.1 M CH₃COONa：醋酸根收 H⁺', '0.1 M CH₃COONa: acetate accepts H⁺'),
      tr('弱酸的陰離子會收 H⁺，溶液偏鹼', 'The anion of a weak acid accepts H⁺: basic solution'), ph(p, 0.74, 0.84));
  }

  function s3(c, p, t) {
    tank(c, 45, 530, 86, 394);
    others(c, [['Cl', 90, 128], ['Am', 255, 128], ['Cl', 372, 134], ['Am', 475, 130], ['Am', 105, 340], ['Cl', 215, 354], ['Am', 335, 340], ['Cl', 455, 352]], t);
    const q = ph(p, 0.18, 0.42), e = clamp((q - 0.1) / 0.8), n = phase(p, 0.36, 0.48), z = 218, xa = 165, xw = 405;
    const a = lerp(90, 107, e), col = tint(1 - e);
    [a, 180, -a].forEach(v => atom(c, ...arm(xa, z, 36, v), 16, col, 'H'));
    atom(c, xa, z, 25, blend(col, DARK, 0.12), 'N');
    const f = lerp(52, 60, e);
    water(c, xw, z, [-f, f], e);
    hop(c, [xa + 37, z], [xw - 37, z], q);
    names(c, xa, 290, 'NH₄⁺', o, 'NH₃', w, n); names(c, xw, 290, 'H₂O', w, 'H₃O⁺', o, n);
    panel(c, p, [
      [tr('NH₄⁺ 把 H⁺ 給水', 'NH₄⁺ gives H⁺ to water'), o, 116, 0.1],
      [tr('水變成 H₃O⁺', 'Water becomes H₃O⁺'), w, 166, 0.44],
      [tr('只有少部分反應（示意）', 'Only a few react (schematic)'), w, 216, 0.52],
      [tr('Cl⁻ 不和水反應', 'Cl⁻ does not react'), b, 266, 0.6]]);
    fade(c, ph(p, 0.68, 0.78), () => { fitText(c, tr('H₃O⁺ 較多 → 偏酸', 'More H₃O⁺ → acidic'), 735, 316, 27, y, 372); result(c, 735, 367, 230, 'pH ≈ 5.1'); });
    fade(c, ph(p, 0.46, 0.56), () => eq(c, 480, 430, 27, [['NH₄⁺', o], ['+', d], ['H₂O', w], ['=', y], ['NH₃', w], ['+', d], ['H₃O⁺', o]]));
    frameOf(c, tr('0.1 M NH₄Cl：銨根給 H⁺', '0.1 M NH₄Cl: ammonium donates H⁺'),
      tr('弱鹼的陽離子會給 H⁺，溶液偏酸', 'The cation of a weak base donates H⁺: acidic solution'), ph(p, 0.74, 0.84));
  }

  /* ---------- 4 兩種中性 ---------- */
  function s4(c, p, t) {
    fitText(c, '0.1 M NaCl', 250, 100, 27, w, 400); fitText(c, '0.1 M CH₃COONH₄', 710, 100, 27, w, 400);
    tank(c, 45, 455, 122, 316); tank(c, 505, 915, 122, 316);
    const s = ph(p, 0.02, 0.2);
    for (let i = 0; i < 8; i++) {
      const k = i % 4, r = i >> 2;
      KIND[(k + r) % 2 ? 'Cl' : 'Na'](c, lerp(184 + k * 44, 100 + k * 100 + (r ? 14 : -10), s) + bx(t, i) * s, lerp(248 + r * 44, 176 + r * 90 + (k % 2 ? 12 : -8), s) + bz(t, i) * s);
    }
    /* 右杯：NH₄⁺ 給、CH₃COO⁻ 收 */
    others(c, [['Am', 565, 282], ['Ac', 690, 286], ['Am', 830, 282]], t);
    const q = ph(p, 0.4, 0.58), e = clamp((q - 0.1) / 0.8), z = 192, xa = 575, xc = 815;
    cap(c, xa, z, NW, tint(1 - e), e < 0.5 ? 'NH₄⁺' : 'NH₃');
    cap(c, xc, z, 116, tint(-(1 - e)), e < 0.5 ? 'CH₃COO⁻' : 'CH₃COO');
    if (q > 0.01) fade(c, q * 8, () => hop(c, [xa + 57, z], [xc - 72, z], q));
    fade(c, ph(p, 0.22, 0.32), () => {
      fitText(c, tr('Na⁺、Cl⁻ 都不和水反應', 'Neither ion reacts'), 250, 350, 25, w, 410);
    });
    fade(c, ph(p, 0.54, 0.64), () => {
      fitText(c, tr('一個給 H⁺、一個收 H⁺', 'One donates H⁺, one accepts H⁺'), 710, 350, 25, w, 410);
      fitText(c, tr('程度幾乎相等', 'to nearly the same extent'), 710, 382, 25, w, 410);
    });
    fade(c, ph(p, 0.3, 0.38), () => result(c, 250, 428, 200, tr('pH = 7', 'pH = 7')));
    fade(c, ph(p, 0.64, 0.72), () => result(c, 710, 428, 200, 'pH ≈ 7'));
    frameOf(c, tr('同樣中性，原因不同', 'Both neutral, for different reasons'),
      tr('一杯是都不反應，另一杯是給和收互相抵消', 'One: no reaction. The other: donating and accepting cancel'), ph(p, 0.72, 0.84));
  }

  /* ---------- 5 pH 尺 ---------- */
  function s5(c, p) {
    const px = v => 88 + v * 56, z = 239, h = 36, m = px(7);
    let gr = c.createLinearGradient(px(0), 0, m, 0);
    gr.addColorStop(0, rgba(o, 0.85)); gr.addColorStop(1, rgba(o, 0.18));
    c.fillStyle = gr; c.fillRect(px(0) - 16, z, m - px(0) + 16, h);
    gr = c.createLinearGradient(m, 0, px(14), 0);
    gr.addColorStop(0, rgba(b, 0.18)); gr.addColorStop(1, rgba(b, 0.75));
    c.fillStyle = gr; c.fillRect(m, z, px(14) - m + 16, h);
    for (let k = 0; k <= 14; k++) fitText(c, String(k), px(k), z + 19, 22, k > 11 || k < 3 ? INK : w);
    fitText(c, tr('酸性', 'Acidic'), px(0) - 14, z - 20, 24, o, 120, 'left');
    fitText(c, tr('鹼性', 'Basic'), px(14) + 14, z - 20, 24, b, 120, 'right');
    fitText(c, tr('0.1 M、25°C', '0.1 M, 25°C'), 74, 112, 24, d, 200, 'left');
    [['Na₂CO₃', 11.6, 738, 1, b, tr('CO₃²⁻ 收 H⁺ 較多', 'CO₃²⁻ takes more H⁺'), 0.04],
     ['CH₃COONa', 8.9, 610, 0, b, tr('CH₃COO⁻ 收 H⁺', 'CH₃COO⁻ accepts H⁺'), 0.2],
     ['CH₃COONH₄', 7, 465, 1, w, tr('一給一收，差不多', 'Give and take cancel'), 0.36],
     ['NH₄Cl', 5.1, 350, 0, o, tr('NH₄⁺ 給 H⁺', 'NH₄⁺ donates H⁺'), 0.52]].forEach(([s, v, cx, up, col, why, a]) => {
      const X = px(v), Z = up ? 92 : 318, q = ph(p, a, a + 0.1);
      fade(c, q, () => {
        box(c, cx - 123, Z, 246, 106, col, '#11291f', 12, 2.5);
        fitText(c, s, cx, Z + 22, 26, w, 230);
        fitText(c, 'pH ≈ ' + v, cx, Z + 54, 28, y, 230);
        fitText(c, why, cx, Z + 86, 22, col, 236);
      });
      if (q > 0.3) up ? vec(c, X, Z + 107, X, lerp(Z + 108, z - 3, q), y, 4) : vec(c, X, Z - 1, X, lerp(Z - 2, z + h + 3, q), y, 4);
    });
    frameOf(c, tr('四種鹽排在同一把 pH 尺上', 'Four salts on one pH scale'),
      tr('鹽不一定是中性，要看離子會不會給 H⁺ 或收 H⁺', 'Salts are not always neutral: check if ions give or take H⁺'), ph(p, 0.66, 0.78));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('hydro', (c, {n, p, t}) => S[n - 1](c, p, t), [8, 9, 9, 9, 9]);
})();
