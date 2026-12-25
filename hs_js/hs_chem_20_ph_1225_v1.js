/* hs_chem_20 pH 的意義與計算（五步；純函式，p 為該步進度、t 為總秒數；全部以 25°C 計）
   橘＝H⁺、藍＝OH⁻、灰白＝水分子。粒子數只用來比較倍數。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2, RED = W5.COL.red;
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21];
  const ph = (p, a, z) => ease(phase(p, a, z));
  const blend = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  const css = A => 'rgb(' + A.join(',') + ')';
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function atom(c, x, z, r, rgb, s) {
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.08, x, z, r);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.75)));
    gr.addColorStop(0.35, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.4)));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    if (s) fitText(c, s, x, z + 1, 22, '#0d201a', r * 2);
  }
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function cross(c, x, z, r = 13) {
    line(c, x - r, z - r, x + r, z + r, RED, 5); line(c, x + r, z - r, x - r, z + r, RED, 5);
  }
  /* 指針：尖端朝下指在 (x, z) */
  function pointer(c, x, z, col = y) {
    c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, z); c.lineTo(x - 11, z - 18); c.lineTo(x + 11, z - 18); c.closePath(); c.fill(); c.restore();
  }
  function band(c, x0, x1, xm, z, h) {
    let gr = c.createLinearGradient(x0, 0, xm, 0);
    gr.addColorStop(0, rgba(o, 0.95)); gr.addColorStop(1, rgba(o, 0.35));
    c.fillStyle = gr; c.fillRect(x0, z, xm - x0, h);
    gr = c.createLinearGradient(xm, 0, x1, 0);
    gr.addColorStop(0, rgba(b, 0.3)); gr.addColorStop(1, rgba(b, 0.9));
    c.fillStyle = gr; c.fillRect(xm, z, x1 - xm, h);
  }

  /* ---------- 1 定義 ---------- */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', ten = n => n ? '10⁻' + String(n).split('').map(k => SUP[k]).join('') : '1';
  function s1(c, p) {
    box(c, 330, 82, 300, 54, y, '#11291f', 27, 2.5);
    fitText(c, 'pH = −log[H⁺]', 480, 110, 30, y, 280);
    /* 10⁻³ → −3 → 3 */
    const Z = 196;
    fitText(c, '[H⁺] = 10⁻³ M', 175, Z, 32, o, 260);
    const a1 = ph(p, 0.1, 0.2), a2 = ph(p, 0.3, 0.4);
    if (a1 > 0) vec(c, 300, Z, lerp(302, 420, a1), Z, d, 4);
    fade(c, a1, () => fitText(c, tr('取 log', 'take log'), 360, Z - 26, 23, w, 130));
    fade(c, ph(p, 0.18, 0.26), () => fitText(c, '−3', 470, Z, 36, w, 100));
    if (a2 > 0) vec(c, 520, Z, lerp(522, 660, a2), Z, d, 4);
    fade(c, a2, () => fitText(c, tr('變號', 'flip sign'), 590, Z - 26, 23, w, 130));
    fade(c, ph(p, 0.38, 0.46), () => fitText(c, 'pH = 3', 760, Z, 38, y, 200));
    /* pH 尺 */
    const px = v => 88 + v * 56, z = 318, v = lerp(7, 3, ph(p, 0.48, 0.66));
    band(c, px(0), px(14), px(7), z, 26);
    for (let k = 0; k <= 14; k++) {
      line(c, px(k), z, px(k), z + 34, k === 3 && v <= 3 ? y : rgba(w, 0.6), 2);
      if (k % 2 || k === 0 || k === 14) fitText(c, String(k), px(k), z + 50, 22, k === 3 ? y : w);
      if (k % 2) fitText(c, ten(k), px(k), z + 88, 22, k === 3 ? y : o);
    }
    pointer(c, px(v), z - 3);
    fade(c, ph(p, 0.64, 0.72), () => fitText(c, tr('在這裡', 'Here'), px(3), z - 38, 24, y, 120));
    fitText(c, tr('酸性', 'Acidic'), px(0) + 4, z - 26, 24, o, 100, 'left');
    fitText(c, tr('中性', 'Neutral'), px(7), z - 38, 24, w, 120);
    fitText(c, tr('鹼性', 'Basic'), px(14) - 4, z - 26, 24, b, 100, 'right');
    fitText(c, 'pH', 45, z + 50, 22, w); fitText(c, '[H⁺]', 45, z + 88, 22, o);
    frameOf(c, tr('pH 的定義（25°C）', 'Definition of pH (25°C)'),
      tr('pH 越小，[H⁺] 越大，酸性越強', 'Lower pH means higher [H⁺]: more acidic'), ph(p, 0.7, 0.82));
  }

  /* ---------- 2 差 1 是十倍 ---------- */
  const TENS = [3, 16, 28, 41, 50, 57, 62, 79, 85, 94], ONE = [45];
  function s2(c, p, t) {
    [[175, 3, 100, 0.02], [480, 4, 10, 0.26], [785, 5, 1, 0.5]].forEach(([cx, pH, n, t0], j) => {
      const x = cx - 115, a = ph(p, t0, t0 + 0.08);
      box(c, x, 128, 230, 230, rgba(b, 0.55), '#102c31', 12, 2.5);
      fitText(c, 'pH ' + pH, cx, 104, 30, y, 200);
      for (let i = 0; i < n; i++) {
        const k = n === 100 ? i : n === 10 ? TENS[i] : ONE[0], al = ph(p, t0 + 0.02 + i / n * 0.14, t0 + 0.06 + i / n * 0.14);
        const jx = 1.2 * Math.sin(t * 2 + k * 1.9), jz = 1.2 * Math.sin(t * 1.7 + k * 2.7);
        fade(c, al, () => atom(c, x + 16 + (k % 10) * 22 + jx, 144 + Math.floor(k / 10) * 22 + jz, 8, POS));
      }
      fade(c, a, () => {
        fitText(c, '[H⁺] = 10⁻' + SUP[pH] + ' M', cx, 386, 26, o, 230);
        fitText(c, tr('示意 ' + n + ' 個', n + (n > 1 ? ' dots' : ' dot') + ' (model)'), cx, 424, 24, w, 230);
      });
      if (j) fade(c, a, () => {
        vec(c, cx - 187, 250, cx - 121, 250, y, 5);
        fitText(c, '÷10', cx - 153, 222, 26, y, 70);
      });
    });
    frameOf(c, tr('pH 差 1，[H⁺] 差 10 倍', 'One pH unit = 10 times the [H⁺]'),
      tr('pH 3 的 [H⁺] 是 pH 5 的 100 倍，不是差 2 倍', '[H⁺] at pH 3 is 100 times that at pH 5, not 2 times'), ph(p, 0.72, 0.84));
  }

  /* ---------- 3 稀釋千倍 ---------- */
  function s3(c, p, t) {
    const L = 50, R = 390, B = 412, H = [46, 122, 198, 274];
    const k = ph(p, 0.12, 0.26) + ph(p, 0.32, 0.46) + ph(p, 0.52, 0.66), i0 = Math.min(2, Math.floor(k));
    const h = lerp(H[i0], H[i0 + 1], k - i0), top = B - h, pour = k > 0.01 && k < 2.99 && k % 1 > 0.01 && k % 1 < 0.99;
    /* 加水 */
    if (pour) line(c, 345, 88, 345, top, rgba(b, 0.75), 9);
    const gr = c.createLinearGradient(0, top, 0, B);
    gr.addColorStop(0, rgba(b, 0.26)); gr.addColorStop(1, rgba(b, 0.12));
    c.fillStyle = gr; c.fillRect(L, top, R - L, h);
    c.save(); c.strokeStyle = rgba(b, 0.8); c.lineWidth = 2.5; c.beginPath(); c.ellipse(220, top, 169, 7, 0, 0, TAU); c.stroke();
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(L, 100); c.lineTo(L, B); c.lineTo(R, B); c.lineTo(R, 100); c.stroke(); c.restore();
    /* 同樣 8 個 H⁺，越分越開 */
    const f = [0.2, 0.72, 0.42, 0.9, 0.12, 0.6, 0.32, 0.82];
    for (let i = 0; i < 8; i++) {
      const z = B - 22 - f[i] * (h - 46) + 1.5 * Math.sin(t * 1.6 + i * 2);
      atom(c, 80 + i * 40, z, 17, POS, 'H⁺');
    }
    ['1 mL', '10 mL', '100 mL', '1000 mL'].forEach((s, i) => fade(c, clamp((k - i + 0.12) * 9), () => {
      const z = B - H[i];
      line(c, R, z, R + 14, z, y, 3);
      fitText(c, s, R + 22, z, 24, w, 120, 'left');
      fitText(c, 'pH ' + (3 + i), R + 132, z, 27, y, 90, 'left');
    }));
    const X = 772, r = (s, z, col = w, size = 26) => fitText(c, s, X, z, size, col, 308);
    r(tr('pH 3 鹽酸 1 mL', '1 mL of HCl, pH 3'), 120, w);
    fade(c, ph(p, 0.14, 0.22), () => r(tr('H⁺ 的數目不變', 'Same number of H⁺'), 172, o));
    fade(c, ph(p, 0.62, 0.7), () => r(tr('體積變成 1000 倍', 'Volume × 1000'), 224, b));
    fade(c, ph(p, 0.68, 0.78), () => {
      box(c, 622, 262, 300, 146, y, '#11291f', 14, 2.5);
      r('[H⁺] = 10⁻³ ÷ 10³', 298); r('= 10⁻⁶ M', 336, o, 28); r('pH = 6', 378, y, 32);
    });
    fitText(c, tr('液面高度與粒子數為示意', 'Height and particle count: schematic'), 220, 441, 22, d, 400);
    frameOf(c, tr('強酸每稀釋 10 倍，pH 加 1', 'Strong acid: each 10× dilution adds 1 to pH'),
      tr('稀釋 1000 倍＝3 次 10 倍，pH 由 3 變 6', '1000× is 10× three times: pH goes from 3 to 6'), ph(p, 0.74, 0.84));
  }

  /* ---------- 4 稀釋不過 7 ---------- */
  function s4(c, p) {
    const wrong = ph(p, 0.14, 0.22);
    fitText(c, tr('只算酸：10⁻⁵ ÷ 10³ = 10⁻⁸ M', 'Acid only: 10⁻⁵ ÷ 10³ = 10⁻⁸ M'), 90, 104, 26, w, 500, 'left');
    fade(c, ph(p, 0.06, 0.14), () => fitText(c, tr('→ pH 8？', '→ pH 8?'), 490, 104, 28, w, 170, 'left'));
    fade(c, wrong, () => { cross(c, 648, 104); fitText(c, tr('不對', 'Wrong'), 678, 104, 26, RED, 130, 'left'); });
    /* 線性長條：600 px = 1.0×10⁻⁷ M */
    const x0 = 120, U = 600, qa = ph(p, 0.24, 0.32), qw = ph(p, 0.34, 0.52), z = 188, h = 42;
    c.fillStyle = o; c.fillRect(x0, z, 0.1 * U * qa, h);
    c.fillStyle = '#e0b48a'; c.fillRect(x0 + 0.1 * U, z, 0.951 * U * qw, h);
    fade(c, qa, () => fitText(c, tr('酸 1.0×10⁻⁸ M', 'Acid 1.0×10⁻⁸ M'), x0, 164, 24, o, 260, 'left'));
    fade(c, ph(p, 0.48, 0.56), () => fitText(c, tr('水自己解離 ≈ 9.5×10⁻⁸ M', 'From water ≈ 9.5×10⁻⁸ M'), 465, z + 22, 25, '#0d201a', 540));
    line(c, x0 + U, 180, x0 + U, 238, w, 3, true);
    fitText(c, tr('中性 1.0×10⁻⁷ M', 'Neutral 1.0×10⁻⁷ M'), x0 + U, 164, 23, w, 260);
    fade(c, ph(p, 0.54, 0.62), () => fitText(c, tr('合計 [H⁺] ≈ 1.05×10⁻⁷ M，比中性多一點', 'Total [H⁺] ≈ 1.05×10⁻⁷ M, just above neutral'), 480, 264, 27, y, 880));
    /* pH 尺 5～8 */
    const px = v => 150 + (v - 5) * 210, Z = 368, v = lerp(5, 6.98, ph(p, 0.6, 0.78));
    band(c, px(5), px(8.1), px(7), Z, 28);
    [5, 6, 7, 8].forEach(k => { line(c, px(k), Z, px(k), Z + 36, k === 7 ? w : rgba(w, 0.6), k === 7 ? 4 : 2); fitText(c, String(k), px(k), Z + 54, 24, w); });
    fitText(c, 'pH', 95, Z + 14, 26, w);
    fitText(c, tr('酸性', 'Acidic'), px(5.5), Z + 15, 22, '#0d201a', 130);
    fade(c, wrong, () => cross(c, px(8), Z + 14, 11));
    pointer(c, px(v), Z - 3);
    fade(c, 1 - ph(p, 0.6, 0.66), () => fitText(c, tr('稀釋前 pH 5', 'Before: pH 5'), px(5), Z - 40, 24, w, 200));
    fade(c, ph(p, 0.74, 0.82), () => fitText(c, 'pH ≈ 6.98', px(6.98), Z - 42, 30, y, 200));
    frameOf(c, tr('pH 5 鹽酸再稀釋 1000 倍', 'Dilute pH 5 HCl by 1000 times'),
      tr('酸怎麼稀釋都只會接近 7，不會變成鹼', 'Diluting an acid only approaches 7; it never turns basic'), ph(p, 0.76, 0.84));
  }

  /* ---------- 5 酸鹼混合 ---------- */
  function s5(c, p, t) {
    const L = 45, R = 515, T = 134, B = 344, M = 280;
    const up = ph(p, 0.18, 0.28), go = ph(p, 0.28, 0.44), hit = ph(p, 0.44, 0.5), sp = ph(p, 0.3, 0.5);
    c.fillStyle = rgba(b, 0.14); c.fillRect(L, T + 14, R - L, B - T - 14);
    line(c, L, T + 14, R, T + 14, rgba(b, 0.8), 2.5);
    c.save(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(L, T - 6); c.lineTo(L, B); c.lineTo(R, B); c.lineTo(R, T - 6); c.stroke(); c.restore();
    fade(c, 1 - up, () => line(c, M, T - 6 - 40 * up, M, B - 60 * up, y, 6));
    fade(c, 1 - up, () => { fitText(c, tr('pH 3 鹽酸 1 L', 'pH 3 HCl, 1 L'), 160, 104, 25, o, 220);
    fitText(c, tr('pH 12 NaOH 1 L', 'pH 12 NaOH, 1 L'), 400, 104, 25, b, 230); });
    fade(c, ph(p, 0.3, 0.36), () => fitText(c, tr('混合後共 2 L', 'Mixed: 2 L in total'), 280, 104, 25, w, 440));
    /* 1 個 H⁺ 對 10 個 OH⁻（正好是莫耳數比） */
    const bob = i => 1.5 * Math.sin(t * 1.6 + i * 2.1), rows = [182, 246, 310];
    const from = [[0, 4], [1, 3], [2, 3]];
    let id = 0;
    from.forEach(([r, n]) => {
      for (let i = 0; i < n; i++, id++) {
        const x = n === 4 ? 312 + i * 57 : 320 + i * 78, z = rows[r] + bob(id);
        if (r === 1 && i === 0) { if (hit < 1) atom(c, lerp(x, 176, go), z, 22, blend(NEG, NEU, hit), hit < 0.5 ? 'OH⁻' : ''); continue; }
        const X = n === 4 ? 85 + i * 128 : r === 1 ? 300 + (i - 1) * 150 : 120 + i * 165;
        atom(c, lerp(x, X, sp), z, 22, NEG, 'OH⁻');
      }
    });
    const hz = rows[1] + bob(20);
    if (hit < 0.5) atom(c, 130, hz, 18, blend(POS, NEU, hit), 'H⁺');
    else fade(c, (hit - 0.5) * 2, () => atom(c, 153, hz, 26, NEU, 'H₂O'));
    const mixd = ph(p, 0.5, 0.58);
    fade(c, 1 - ph(p, 0.44, 0.49), () => { fitText(c, 'H⁺ 10⁻³ mol', 160, 374, 25, o, 220); fitText(c, 'OH⁻ 10⁻² mol', 400, 374, 25, b, 220); });
    fade(c, mixd, () => fitText(c, tr('剩 OH⁻ 9×10⁻³ mol，共 2 L', '9×10⁻³ mol OH⁻ left in 2 L'), 280, 374, 25, b, 460));
    fitText(c, tr('1 個代表 10⁻³ mol；Na⁺、Cl⁻ 省略', 'Each = 10⁻³ mol; Na⁺, Cl⁻ not shown'), 280, 420, 22, d, 470);
    /* 計算 */
    const X = 735, r = (s, z, col = w, size = 25) => fitText(c, s, X, z, size, col, 380);
    fade(c, ph(p, 0.06, 0.14), () => r(tr('① 先算莫耳數：OH⁻ 較多', '① Compare moles: OH⁻ wins'), 116));
    fade(c, ph(p, 0.5, 0.58), () => {
      r(tr('② 中和後剩下的 OH⁻', '② OH⁻ left after reaction'), 166);
      r('10⁻² − 10⁻³ = 9×10⁻³ mol', 200, b);
    });
    fade(c, ph(p, 0.6, 0.68), () => {
      r(tr('③ 除以總體積 2 L', '③ Divide by total 2 L'), 250);
      r('[OH⁻] = 4.5×10⁻³ M', 284, b, 27);
    });
    fade(c, ph(p, 0.7, 0.78), () => {
      box(c, 565, 318, 340, 104, y, '#11291f', 14, 2.5);
      r('pOH ≈ 2.35', 346); r('pH = 14 − 2.35 ≈ 11.65', 390, y, 28);
    });
    frameOf(c, tr('等體積混合：先比莫耳數', 'Equal volumes: compare moles first'),
      tr('不可以把 pH 平均：(3 + 12) ÷ 2 = 7.5 是錯的', 'Never average pH: (3 + 12) ÷ 2 = 7.5 is wrong'), ph(p, 0.76, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('ph', (c, {n, p, t}) => S[n - 1](c, p, t), [8, 8, 9, 9, 10]);
})();
