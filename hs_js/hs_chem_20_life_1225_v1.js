/* hs_chem_20 生活中的酸鹼：胃液、制酸成分、酚酞（五步；純函式，p 為該步進度、t 為總秒數）
   橘＝H⁺ 與陽離子、藍＝陰離子、灰白＝中性分子與固體。只談化學反應，不涉及用藥。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2, PINK = '#f04fa0', INK = '#0d201a';
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21];
  const ph = (p, a, z) => ease(phase(p, a, z));
  const blend = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  const css = A => 'rgb(' + A.join(',') + ')';
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const bx = (t, i) => 1.6 * Math.sin(t * 1.5 + i * 2.1), bz = (t, i) => 1.6 * Math.sin(t * 1.3 + i * 1.3);

  function atom(c, x, z, r, rgb, s) {
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.08, x, z, r);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.75)));
    gr.addColorStop(0.35, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.4)));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    if (s) fitText(c, s, x, z + 1, 22, INK, r * 2);
  }
  const H = (c, x, z) => atom(c, x, z, 18, POS, 'H⁺'), OH = (c, x, z) => atom(c, x, z, 22, NEG, 'OH⁻');
  const W2 = (c, x, z) => atom(c, x, z, 25, NEU, 'H₂O'), MG = (c, x, z) => atom(c, x, z, 28, POS, 'Mg²⁺');
  function cap(c, x, z, W, rgb, s) {
    const h = 38, gr = c.createLinearGradient(0, z - h / 2, 0, z + h / 2);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.45))); gr.addColorStop(0.4, css(rgb)); gr.addColorStop(1, css(blend(rgb, DARK, 0.35)));
    c.fillStyle = gr; W5.rr(c, x - W / 2, z - h / 2, W, h, h / 2); c.fill();
    fitText(c, s, x, z + 1, 22, INK, W - 8);
  }
  /* 固體顆粒：有稜角的小塊 */
  function solid(c, x, z, k = 1) {
    const P = [[-62, -12], [-44, -27], [30, -29], [60, -14], [64, 12], [42, 28], [-36, 27], [-64, 10]];
    c.save(); c.translate(x, z); c.scale(k, k);
    c.beginPath(); P.forEach(([X, Z]) => c.lineTo(X, Z)); c.closePath();
    const gr = c.createLinearGradient(-40, -28, 40, 28);
    gr.addColorStop(0, '#f4f7f3'); gr.addColorStop(1, '#a9bbb2');
    c.fillStyle = gr; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    c.restore();
    if (k === 1) fitText(c, 'Mg(OH)₂', x, z + 1, 22, INK, 116);
  }
  function tank(c, x, X, z, Z, surf = z + 14, col = b, a = 0.16) {
    c.fillStyle = rgba(col, a); c.fillRect(x, surf, X - x, Z - surf);
    line(c, x, surf, X, surf, rgba(col, Math.min(1, a * 4)), 2.5);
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
  function panel(c, p, L) {
    L.forEach(([s, col, z, a, size]) => fade(c, ph(p, a, a + 0.08), () => fitText(c, s, 737, z, size || 25, col, 372)));
  }

  /* ---------- 1 胃液是酸 ---------- */
  function stomach(c, open) {
    c.beginPath(); c.moveTo(215, 84); c.lineTo(215, 150);
    c.bezierCurveTo(215, 210, 225, 250, 190, 275); c.bezierCurveTo(160, 295, 130, 290, 90, 290);
    c[open ? 'moveTo' : 'lineTo'](90, 345); c.bezierCurveTo(140, 345, 160, 365, 190, 395);
    c.bezierCurveTo(250, 450, 400, 440, 435, 320); c.bezierCurveTo(465, 210, 450, 120, 380, 110);
    c.bezierCurveTo(320, 102, 265, 130, 258, 150); c.lineTo(258, 84);
  }
  function s1(c, p, t) {
    const lv = lerp(440, 236, ph(p, 0.04, 0.26)), wob = 3 * Math.sin(t * 1.8);
    c.save(); stomach(c); c.closePath(); c.fillStyle = 'rgba(214,120,110,0.20)'; c.fill(); c.clip();
    const gr = c.createLinearGradient(0, 236, 0, 440);
    gr.addColorStop(0, rgba(o, 0.42)); gr.addColorStop(1, rgba(o, 0.2));
    c.fillStyle = gr; c.beginPath(); c.moveTo(60, 450);
    for (let x = 60; x <= 470; x += 10) c.lineTo(x, lv + wob * Math.sin(x / 45));
    c.lineTo(470, 450); c.closePath(); c.fill(); c.restore();
    c.save(); stomach(c, true); c.strokeStyle = '#e59a90'; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.restore();
    fitText(c, tr('食道', 'Esophagus'), 200, 108, 23, w, 150, 'right');
    fitText(c, tr('往小腸', 'Intestine'), 48, 374, 23, w, 130, 'left');
    [[262, 285], [352, 270], [300, 335], [395, 320], [340, 385]].forEach(([x, z], i) =>
      fade(c, ph(p, 0.24 + i * 0.03, 0.32 + i * 0.03), () => H(c, x + bx(t, i), z + bz(t, i))));
    [[307, 285], [400, 273], [349, 328], [258, 386], [379, 362]].forEach(([x, z], i) =>
      fade(c, ph(p, 0.26 + i * 0.03, 0.34 + i * 0.03), () => atom(c, x + bx(t, i), z + bz(t, i), 21, NEG, 'Cl⁻')));
    panel(c, p, [[tr('胃液含有鹽酸', 'Gastric juice contains HCl'), w, 124, 0.3, 27]]);
    fade(c, ph(p, 0.38, 0.48), () => eq(c, 720, 176, 27, [['HCl', w], ['>', y], ['H⁺', o], ['+', d], ['Cl⁻', b]]));
    /* pH 尺 */
    const px = v => 520 + v * 28, z = 290, q = ph(p, 0.54, 0.66), m = px(7);
    let g2 = c.createLinearGradient(px(0), 0, m, 0); g2.addColorStop(0, rgba(o, 0.95)); g2.addColorStop(1, rgba(o, 0.25));
    c.fillStyle = g2; c.fillRect(px(0), z, m - px(0), 26);
    g2 = c.createLinearGradient(m, 0, px(14), 0); g2.addColorStop(0, rgba(b, 0.22)); g2.addColorStop(1, rgba(b, 0.85));
    c.fillStyle = g2; c.fillRect(m, z, px(14) - m, 26);
    for (let k = 0; k <= 14; k += 2) { line(c, px(k), z, px(k), z + 34, rgba(w, 0.6), 2); fitText(c, String(k), px(k), z + 51, 22, w); }
    fitText(c, 'pH', 484, z + 14, 24, w);
    fade(c, q, () => {
      box(c, px(1.5), z - 7, px(3.5) - px(1.5), 40, y, null, 6, 4);
      fitText(c, tr('約 1.5～3.5', 'About 1.5–3.5'), px(0) - 4, z - 34, 27, y, 260, 'left');
    });
    panel(c, p, [[tr('數字越小，[H⁺] 越大', 'Lower number, higher [H⁺]'), w, 392, 0.66]]);
    frameOf(c, tr('胃液是酸', 'Gastric juice is acidic'),
      tr('胃液的酸性主要來自鹽酸', 'Its acidity comes mainly from hydrochloric acid'), ph(p, 0.72, 0.84));
  }

  /* ---------- 2 難溶的鹼 ---------- */
  function s2(c, p, t) {
    tank(c, 45, 530, 84, 398);
    const sink = ph(p, 0, 0.2);
    [[125, 150], [285, 170], [450, 145], [130, 335], [290, 350], [440, 345]].forEach(([x, z], i) =>
      fade(c, ph(p, i * 0.02, 0.08 + i * 0.02), () => solid(c, x + bx(t, i) * 1.5, lerp(z - 26, z, sink) + bz(t, i) * 1.5)));
    /* 只有極少數溶出：1 個 Mg²⁺、2 個 OH⁻ */
    const q = ph(p, 0.3, 0.52), a = ph(p, 0.28, 0.36);
    fade(c, a, () => {
      MG(c, lerp(270, 150, q) + bx(t, 8), lerp(222, 246, q)); OH(c, lerp(322, 300, q) + bx(t, 9), lerp(222, 262, q));
      OH(c, lerp(368, 430, q) + bx(t, 10), lerp(224, 244, q));
    });
    panel(c, p, [
      [tr('固體顆粒懸浮在水中', 'Solid particles suspended in water'), w, 122, 0.08],
      [tr('大部分沒有溶解', 'Most of it stays undissolved'), w, 172, 0.2],
      [tr('只溶出很少的 OH⁻', 'Only a little OH⁻ dissolves out'), b, 222, 0.42],
      [tr('OH⁻ 濃度低', 'Low OH⁻ concentration'), w, 290, 0.6],
      [tr('→ 對口腔、食道較溫和', '→ gentler on mouth, esophagus'), y, 334, 0.64]]);
    fade(c, ph(p, 0.5, 0.6), () => eq(c, 480, 431, 27, [['Mg(OH)₂(s)', w], ['=', y], ['Mg²⁺', o], ['+', d], ['2OH⁻', b]]));
    frameOf(c, tr('胃藥成分 Mg(OH)₂：難溶的鹼', 'Antacid ingredient Mg(OH)₂: barely soluble base'),
      tr('難溶：固體很多，溶在水裡的很少（粒子數為示意）', 'Mostly solid, very little dissolved (schematic)'), ph(p, 0.72, 0.84));
  }

  /* ---------- 3 邊用邊溶 ---------- */
  function s3(c, p, t) {
    tank(c, 45, 530, 84, 398);
    [150, 246, 342].forEach((z, k) => {
      const s = 0.08 + k * 0.2, melt = ph(p, s, s + 0.07), go = ph(p, s + 0.05, s + 0.16), hit = ph(p, s + 0.15, s + 0.19), j = k * 5;
      if (melt > 0) fade(c, melt * 2 - 1, () => MG(c, 112 + bx(t, j), z + bz(t, j)));
      fade(c, 1 - melt * 2, () => solid(c, 118, z));
      /* 上、下兩條路線，各有一個 H⁺ 等著 */
      [[430, 484, -24], [262, 318, 24]].forEach(([X, hx, dz], i) => {
        const Z = z + dz + bz(t, j + i + 1);
        if (hit < 0.5) {
          fade(c, ph(p, s + 0.04, s + 0.07), () => OH(c, lerp(200, X, go), Z));
          H(c, lerp(hx, X + 42, go), Z);
        } else fade(c, hit * 2 - 1, () => W2(c, X + 20, Z));
      });
    });
    panel(c, p, [
      [tr('① 固體溶出一點 OH⁻', '① A little OH⁻ dissolves out'), b, 124, 0.08],
      [tr('② H⁺ 把 OH⁻ 用掉', '② H⁺ uses up the OH⁻'), o, 176, 0.2]]);
    fade(c, ph(p, 0.24, 0.32), () => eq(c, 737, 222, 25, [['H⁺', o], ['+', d], ['OH⁻', b], ['>', y], ['H₂O', w]]));
    panel(c, p, [
      [tr('③ OH⁻ 變少，固體再溶一些', '③ Less OH⁻, so more solid dissolves'), w, 274, 0.34],
      [tr('一直重複，直到 H⁺ 或固體用完', 'Repeats until H⁺ or solid runs out'), y, 332, 0.6],
      [tr('（Cl⁻ 沒有畫出來）', '(Cl⁻ not shown)'), d, 378, 0.1, 22]]);
    fade(c, ph(p, 0.64, 0.74), () => eq(c, 480, 431, 27, [['Mg(OH)₂', w], ['+', d], ['2HCl', w], ['>', y], ['MgCl₂', w], ['+', d], ['2H₂O', w]]));
    frameOf(c, tr('遇到胃酸：邊用邊溶', 'In stomach acid: used up, then more dissolves'),
      tr('難溶不代表沒作用：OH⁻ 用掉多少，就再補多少', 'Low solubility still works: used OH⁻ is replaced'), ph(p, 0.74, 0.84));
  }

  /* ---------- 4 小蘇打 ---------- */
  function s4(c, p, t) {
    const S = 176;
    tank(c, 45, 530, 84, 398, S);
    [[125, 0.12], [288, 0.24], [450, 0.36]].forEach(([x, s], k) => {
      const go = ph(p, s, s + 0.1), hit = ph(p, s + 0.09, s + 0.14), up = ph(p, s + 0.14, s + 0.36), Z = 350 + bz(t, k);
      /* 小氣泡：沒有字，走在兩欄之間 */
      fade(c, hit * (1 - ph(p, 0.8, 0.88)), () => {
        for (let i = 0; i < 5; i++) {
          const v = (t * 0.45 + i * 0.2 + k * 0.13) % 1;
          circ(c, x + 62 + 7 * Math.sin(v * 9 + i), lerp(372, S + 8, v), 3 + i % 3 * 1.5, rgba(w, 0.8 * Math.min(1, v * 6, (1 - v) * 6)), 2);
        }
      });
      if (hit < 0.5) {
        cap(c, x, Z, 96, NEG, 'HCO₃⁻');
        H(c, x, lerp(232, 312, go) + bz(t, k + 5));
      } else {
        fade(c, hit * 2 - 1, () => W2(c, x, Z));
        fade(c, hit * 2 - 1, () => {
          const bz2 = lerp(294, 128, up);
          c.beginPath(); c.arc(x, bz2, 29, 0, TAU); c.fillStyle = 'rgba(246,243,234,0.14)'; c.fill();
          circ(c, x, bz2, 29, w, 2.5);
          fitText(c, 'CO₂', x, bz2 + 1, 22, w, 56);
        });
      }
    });
    panel(c, p, [
      [tr('小蘇打 NaHCO₃ 是弱鹼', 'Baking soda, NaHCO₃: a weak base'), w, 124, 0.04],
      [tr('HCO₃⁻ 收下胃酸的 H⁺', 'HCO₃⁻ accepts H⁺ from the acid'), b, 176, 0.14],
      [tr('生成水和 CO₂ 氣體', 'Water and CO₂ gas form'), w, 228, 0.3],
      [tr('CO₂ 在胃裡會造成脹氣', 'CO₂ in the stomach causes bloating'), y, 280, 0.56],
      [tr('（Na⁺、Cl⁻ 沒有畫出來）', '(Na⁺, Cl⁻ not shown)'), d, 340, 0.1, 22]]);
    fade(c, ph(p, 0.56, 0.66), () => eq(c, 480, 431, 27, [['HCO₃⁻', b], ['+', d], ['H⁺', o], ['>', y], ['H₂O', w], ['+', d], ['CO₂↑', w]]));
    frameOf(c, tr('小蘇打遇到胃酸：冒氣泡', 'Baking soda meets acid: bubbles'),
      tr('同樣能中和酸，但會多出 CO₂ 氣體', 'It also neutralizes acid, but releases CO₂ gas'), ph(p, 0.72, 0.84));
  }

  /* ---------- 5 酚酞變色 ---------- */
  function s5(c, p, t) {
    [[135, 3, 0, tr('無色', 'colorless')], [365, 7, 0, tr('無色', 'colorless')], [595, 9, 0.45, tr('淺粉紅', 'light pink')], [825, 11, 1, tr('粉紅', 'pink')]].forEach(([x, v, k, s], i) => {
      const a = 0.08 + i * 0.12, q = ph(p, a + 0.08, a + 0.2), fall = phase(p, a, a + 0.08), S = 176, Z = 296, L = x - 78, R = x + 78;
      c.fillStyle = rgba(w, 0.1); c.fillRect(L, S, R - L, Z - S);
      if (k && q > 0) {                         /* 顏色由滴入處往外擴散 */
        c.save(); c.beginPath(); c.rect(L, S, R - L, Z - S); c.clip();
        c.beginPath(); c.arc(x, S, 150 * q, 0, TAU); c.fillStyle = rgba(PINK, 0.3 + 0.6 * k); c.fill(); c.restore();
      }
      tank(c, L, R, 146, Z, S, w, 0.02);
      if (fall > 0 && fall < 1) {               /* 一滴指示劑 */
        const dz = lerp(92, S - 6, fall * fall);
        c.beginPath(); c.moveTo(x, dz - 13); c.quadraticCurveTo(x + 10, dz + 1, x, dz + 7); c.quadraticCurveTo(x - 10, dz + 1, x, dz - 13);
        c.fillStyle = '#e8f0ec'; c.fill();
      }
      fitText(c, 'pH ' + v, x, 237, 27, w, 140);
      fade(c, ph(p, a + 0.16, a + 0.24), () => fitText(c, s, x, 322, 26, k ? '#ff9ccb' : w, 200));
    });
    fade(c, 1 - ph(p, 0.52, 0.6), () => fitText(c, tr('各滴入一滴酚酞', 'One drop of phenolphthalein each'), 480, 106, 24, d, 500));
    /* pH 尺：約 8.2 起變色 */
    const px = v => 116 + v * 52, z = 376, q = ph(p, 0.58, 0.7);
    c.fillStyle = rgba(w, 0.16); c.fillRect(px(0), z, px(14) - px(0), 24);
    c.save(); c.beginPath(); c.rect(px(8.2), z, (px(13) - px(8.2)) * q, 24); c.clip();
    const gr = c.createLinearGradient(px(8.2), 0, px(10), 0);
    gr.addColorStop(0, rgba(PINK, 0.25)); gr.addColorStop(1, rgba(PINK, 0.95));
    c.fillStyle = gr; c.fillRect(px(8.2), z, px(14), 24); c.restore();
    for (let k = 0; k <= 14; k++) { line(c, px(k), z, px(k), z + 30, rgba(w, 0.5), 2); fitText(c, String(k), px(k), z + 45, 22, w); }
    fitText(c, 'pH', 72, z + 13, 24, w);
    fade(c, q, () => {
      line(c, px(8.2), z - 10, px(8.2), z + 28, y, 4);
      fitText(c, tr('約 8.2 起變色', 'Changes from about 8.2'), px(8.2) - 10, z - 21, 24, y, 330, 'right');
    });
    frameOf(c, tr('酚酞：鹼性才變色', 'Phenolphthalein: color only in base'),
      tr('無色不一定是酸性：中性溶液也是無色', 'Colorless does not mean acidic: neutral is colorless too'), ph(p, 0.72, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('life', (c, {n, p, t}) => S[n - 1](c, p, t), [7, 8, 9, 8, 8]);
})();
