/* hs_chem_20 水的解離與 Kw（五步；純函式，p 為該步進度、u 為該步秒數、t 為總秒數）
   橘＝H⁺／H₃O⁺、藍＝OH⁻、灰白＝水分子。濃度用「10 的次方」刻度，非線性比例（步驟 2、3 每格 100 倍，步驟 4 放大成每格 10 倍）。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2, RAD = Math.PI / 180;
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21];
  const ph = (p, a, z) => ease(phase(p, a, z));
  const sec = (u, a, z) => ease(clamp((u - a) / (z - a)));
  const blend = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))));
  const css = A => 'rgb(' + A.join(',') + ')';
  const tint = q => q >= 0 ? blend(NEU, POS, q) : blend(NEU, NEG, -q);
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };

  function atom(c, x, z, r, rgb, s, mark) {
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.08, x, z, r);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.75)));
    gr.addColorStop(0.35, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.4)));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    if (mark) circ(c, x, z, r + 1.5, y, 3);
    if (s) fitText(c, s, x, z + 1, r > 26 ? 26 : 22, '#0d201a', r * 2);
  }
  const arm = (x, z, R, deg) => [x + R * Math.cos(deg * RAD), z + R * Math.sin(deg * RAD)];

  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  /* 反應式；'=' 可逆箭頭，f、r 為正、逆箭頭亮度 */
  function eq(c, cx, z, size, parts, f = 1, r = 1) {
    c.save();
    c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const gap = size * 0.34, ws = parts.map(([s]) => s === '=' ? size * 2 : c.measureText(s).width);
    c.restore();
    let x = cx - (ws.reduce((m, v) => m + v, 0) + gap * (ws.length - 1)) / 2;
    parts.forEach(([s, col], i) => {
      const X = x + ws[i], x0 = x;
      if (s === '=') {
        fade(c, 0.35 + 0.65 * f, () => vec(c, x0, z - 6, X, z - 6, f > 0.05 ? o : d, 3 + f));
        fade(c, 0.35 + 0.65 * r, () => vec(c, X, z + 7, x0, z + 7, r > 0.05 ? g : d, 3 + r));
      } else fitText(c, s, (x0 + X) / 2, z, size, col);
      x = X + gap;
    });
  }

  /* ---------- 1 水也會解離 ---------- */
  /* 左邊水海：8×5 個小水分子；兩對輪流解離 */
  const COLS = 8, ROWS = 5, A1 = 1.0, A2 = 2.6, B1 = 4.0, B2 = 5.4, D1 = 6.3, D2 = 7.6;
  const cell = (i, t) => [74 + (i % COLS) * 60 + 2 * Math.sin(t * 1.4 + i * 2.3), 122 + Math.floor(i / COLS) * 60 + 2 * Math.sin(t * 1.2 + i * 1.7)];
  function tiny(c, x, z, angs, q) {
    const col = tint(q);
    angs.forEach(a => atom(c, ...arm(x, z, 15, a), 7, col));
    atom(c, x, z, 12, blend(col, DARK, 0.12));
  }
  function s1(c, p, t, u) {
    const q1 = sec(u, A1, A2) * (1 - sec(u, B1, B2)), q2 = sec(u, D1, D2), q = q1 + q2, second = u > (B2 + D1) / 2;
    box(c, 38, 86, 492, 312, rgba(b, 0.5), '#102c31', 14, 2);
    const pairs = [[18, q1], [28, q2]];
    for (let i = 0; i < COLS * ROWS; i++) {
      const [x, z] = cell(i, t), pr = pairs.find(v => v[0] === i || v[0] + 1 === i);
      if (!pr) { const a = W5.hash(i) * 360; tiny(c, x, z, [a, a + 104.5], 0); continue; }
      if (pr[0] === i) tiny(c, x, z, [-104.5], -pr[1]);
      else {
        const [X, Z] = cell(i - 1, t);
        tiny(c, x, z, [-52, 52], pr[1]);
        const h0 = arm(X, Z, 15, 0), h1 = arm(x, z, 15, 180);
        atom(c, lerp(h0[0], h1[0], pr[1]), lerp(h0[1], h1[1], pr[1]), 7.5, blend(NEU, POS, pr[1] * 5));
      }
    }
    /* 放大框 */
    const [fx, fz] = cell(second ? 28 : 18, 0), show = 1 - clamp(1 - Math.abs(u - (B2 + D1) / 2) / 0.35);
    fade(c, show, () => {
      box(c, fx - 27, fz - 27, 114, 54, y, null, 12, 3);
      line(c, fx + 87, fz - 27, 560, 86, rgba(y, 0.6), 2, true);
      line(c, fx + 87, fz + 27, 560, 398, rgba(y, 0.6), 2, true);
    });
    box(c, 560, 86, 365, 312, y, '#11291f', 14, 2.5);
    fitText(c, tr('放大看其中一對', 'Zoom in on one pair'), 742, 116, 24, y, 340);
    /* 放大：左邊的水把 H⁺ 交給右邊的水 */
    const xa = 655, xb = 822, z = 225, e = clamp((q - 0.1) / 0.8), h0 = arm(xa, z, 43, 0), h1 = arm(xb, z, 43, 180);
    if (q > 0.2) fade(c, (q - 0.2) * 3, () => circ(c, h0[0], h0[1], 16, rgba(y, 0.75), 2, true));
    atom(c, ...arm(xa, z, 43, -104.5), 18, tint(-e), 'H'); atom(c, xa, z, 30, blend(tint(-e), DARK, 0.12), 'O');
    [-1, 1].forEach(m => atom(c, ...arm(xb, z, 43, m * lerp(52, 60, e)), 18, tint(e), 'H'));
    atom(c, xb, z, 30, blend(tint(e), DARK, 0.12), 'O');
    atom(c, lerp(h0[0], h1[0], q), z - 30 * Math.sin(Math.PI * q), 19, POS, q > 0.04 && q < 0.96 ? 'H⁺' : 'H', true);
    const n = clamp((q - 0.6) / 0.4);
    fade(c, 1 - n * 2.2, () => { fitText(c, 'H₂O', xa, 316, 28, w); fitText(c, 'H₂O', xb, 316, 28, w); });
    fade(c, n * 2.2 - 1.2, () => { fitText(c, 'OH⁻', xa, 316, 28, b); fitText(c, 'H₃O⁺', xb, 316, 28, o); });
    const on = (a, k) => sec(u, a - 0.15, a + 0.15) * (1 - sec(u, k, k + 0.3)), end = sec(u, 8, 8.4);
    const f = Math.max(on(A1, A2), on(D1, D2)), r = on(B1, B2);
    fade(c, f, () => fitText(c, tr('分開', 'Ionizing'), 742, 366, 26, o, 340));
    fade(c, r, () => fitText(c, tr('又結合回去', 'Recombining'), 742, 366, 26, g, 340));
    fade(c, end, () => fitText(c, tr('兩個方向都在進行', 'Both directions go on'), 742, 366, 26, y, 340));
    eq(c, 480, 431, 28, [['H₂O', w], ['+', d], ['H₂O', w], ['=', y], ['H₃O⁺', o], ['+', d], ['OH⁻', b]], Math.max(f, end), Math.max(r, end));
    frameOf(c, tr('純水裡，偶爾有一個水分子把 H⁺ 交給另一個', 'In pure water, H⁺ is rarely passed between molecules'),
      tr('比例為示意：25°C 約 5.5 億個水分子才有 1 個解離', 'Not to scale: at 25°C about 1 in 550 million ionizes'), ph(p, 0.2, 0.3));
  }

  /* ---------- 10 的次方刻度 ---------- */
  const Y0 = 104, Y1 = 394;
  const SCALE = {full: [0, -14, 2], zoom: [-6, -8, 1]}, SUP = {0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
  const ten = e => '10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(k => SUP[k]).join('');
  const at = (sc, e) => lerp(Y0, Y1, (sc[0] - e) / (sc[0] - sc[1]));
  function ladder(c, sc, eh, eo, eq0) {
    for (let e = sc[0]; e >= sc[1]; e -= sc[2]) {
      const z = at(sc, e);
      line(c, 118, z, 500, z, rgba(d, 0.22), 1.5);
      fitText(c, ten(e), 106, z, 22, d, 90, 'right');
    }
    line(c, 118, Y0 - 8, 118, Y1, d, 2.5); line(c, 118, Y1, 500, Y1, d, 2.5);
    [[165, eh, o, '[H⁺]'], [345, eo, b, '[OH⁻]']].forEach(([x, e, col, s]) => {
      const z = at(sc, e), gr = c.createLinearGradient(x, 0, x + 76, 0);
      gr.addColorStop(0, rgba(col, 0.9)); gr.addColorStop(1, rgba(col, 0.55));
      c.fillStyle = gr; c.fillRect(x, z, 76, Math.max(0, Y1 - z));
      line(c, x, z, x + 76, z, col, 4);
      fitText(c, s, x + 38, 418, 26, col);
    });
    if (eq0 !== undefined) line(c, 118, at(sc, eq0), 500, at(sc, eq0), y, 2.5, true);
    fitText(c, sc[2] === 2
      ? tr('單位 M；每格差 100 倍，非線性比例', 'Unit: M; each step ×100, not linear')
      : tr('單位 M；每格差 10 倍，非線性比例', 'Unit: M; each step ×10, not linear'), 300, 446, 22, d, 510);
  }
  const RXC = 735;
  const row = (c, s, z, col = w, size = 27) => fitText(c, s, RXC, z, size, col, 390);

  function s2(c, p) {
    const q = ph(p, 0.04, 0.34), e = lerp(-14, -7, q);
    ladder(c, SCALE.full, e, e, q >= 1 ? -7 : undefined);
    fade(c, ph(p, 0.32, 0.42), () => {
      row(c, '[H⁺] = 1.0×10⁻⁷ M', 128, o); row(c, '[OH⁻] = 1.0×10⁻⁷ M', 174, b);
    });
    fade(c, ph(p, 0.4, 0.5), () => row(c, tr('純水：兩種離子一樣多', 'Pure water: equal amounts'), 222, w, 25));
    fade(c, ph(p, 0.52, 0.62), () => {
      box(c, 540, 262, 390, 134, y, '#11291f', 14, 2.5);
      row(c, 'Kw = [H⁺][OH⁻]', 300, w, 30);
    });
    fade(c, ph(p, 0.62, 0.72), () => row(c, tr('= 1.0×10⁻¹⁴（25°C）', '= 1.0×10⁻¹⁴ (25°C)'), 356, y, 30));
    frameOf(c, tr('25°C 的水：Kw = 1.0×10⁻¹⁴', 'Water at 25°C: Kw = 1.0×10⁻¹⁴'),
      tr('溫度固定，兩個濃度的乘積就固定', 'At a fixed temperature, the product is fixed'), ph(p, 0.72, 0.84));
  }

  function s3(c, p) {
    const h = ph(p, 0.1, 0.28), k = ph(p, 0.38, 0.58), sc = SCALE.full, eh = lerp(-7, -2, h), eo = lerp(-7, -12, k);
    ladder(c, sc, eh, eo, -7);
    if (h > 0.1) vec(c, 262, at(sc, -7), 262, at(sc, eh) + 2, o, 4);
    if (k > 0.1) vec(c, 442, at(sc, -7), 442, at(sc, eo) - 2, b, 4);
    fade(c, ph(p, 0.24, 0.32), () => fitText(c, '×10⁵', 272, 207, 24, o, 80, 'left'));
    fade(c, ph(p, 0.52, 0.6), () => fitText(c, '÷10⁵', 452, 290, 24, b, 80, 'left'));
    fade(c, ph(p, 0.04, 0.12), () => row(c, tr('① 加酸：[H⁺] 升到 1.0×10⁻² M', '① Add acid: [H⁺] = 1.0×10⁻² M'), 116, o, 25));
    fade(c, ph(p, 0.3, 0.38), () => {
      row(c, tr('② 平衡左移，H⁺ 和 OH⁻ 結合', '② Shifts left: H⁺ and OH⁻ combine'), 164, g, 25);
      eq(c, RXC, 206, 26, [['H₂O', w], ['=', y], ['H⁺', o], ['+', d], ['OH⁻', b]], 0, 1);
    });
    fade(c, ph(p, 0.54, 0.62), () => row(c, tr('③ [OH⁻] 降到 1.0×10⁻¹² M', '③ [OH⁻] falls to 1.0×10⁻¹² M'), 250, b, 25));
    fade(c, ph(p, 0.64, 0.74), () => {
      box(c, 540, 284, 390, 112, y, '#11291f', 14, 2.5);
      row(c, '10⁻² × 10⁻¹² = 10⁻¹⁴', 318, w, 29);
      row(c, tr('乘積不變，Kw 不變', 'Same product, same Kw'), 364, y, 26);
    });
    frameOf(c, tr('加酸之後：一個升，另一個就降', 'After adding acid: one up, the other down'),
      tr('25°C 不變：[H⁺] 變大，[OH⁻] 就變小，但不會是 0', 'Still 25°C: [H⁺] up, [OH⁻] down, but never zero'), ph(p, 0.74, 0.84));
  }

  function s4(c, p) {
    const h = ph(p, 0.1, 0.44), e = lerp(-7, -6.5, h), T = Math.round(lerp(25, 60, h));
    ladder(c, SCALE.zoom, e, e, -7);
    fitText(c, tr('刻度已放大', 'Zoomed scale'), 310, 88, 22, d, 200);
    /* 溫度計 */
    const col = W5.mix(b, o, h), top = lerp(270, 160, h);
    box(c, 551, 112, 26, 232, d, '#13352e', 13, 2.5);
    c.fillStyle = col; W5.rr(c, 557, top, 14, 356 - top, 7); c.fill();
    circ(c, 564, 362, 22, d, 2.5, false, col);
    fitText(c, (h >= 1 ? tr('約 ', '~') : '') + T + '°C', 564, 412, 26, col, 130);
    const X = 765, r2 = (s, z, k = w, size = 27) => fitText(c, s, X, z, size, k, 330);
    r2(tr('水的解離會吸熱', 'Ionization absorbs heat'), 124, w, 26);
    eq(c, X, 168, 25, [[tr('熱', 'heat'), y], ['+', d], ['H₂O', w], ['=', y], ['H⁺', o], ['+', d], ['OH⁻', b]], ph(p, 0.08, 0.16), 0);
    fade(c, ph(p, 0.42, 0.52), () => {
      r2('[H⁺] = [OH⁻]', 226, w); r2('≈ 3.2×10⁻⁷ M', 264, w);
    });
    fade(c, ph(p, 0.56, 0.66), () => {
      box(c, 620, 298, 292, 98, y, '#11291f', 14, 2.5);
      r2(tr('Kw 變大', 'Kw increases'), 326, y, 26); r2('Kw ≈ 1×10⁻¹³', 368, y, 29);
    });
    frameOf(c, tr('加熱之後：Kw 變大', 'After heating: Kw increases'),
      tr('H⁺ 和 OH⁻ 一起變多、仍然一樣多，所以還是中性', 'H⁺ and OH⁻ rise together and stay equal: still neutral'), ph(p, 0.7, 0.82));
  }

  /* ---------- 5 中性怎麼看 ---------- */
  const px = v => 215 + (v - 5) * 168;
  function scale(c, z, T, col, v, a) {
    fitText(c, T, 105, z, 28, col, 150);
    const n = px(v);
    c.fillStyle = rgba(o, 0.8); c.fillRect(px(5), z - 17, n - px(5), 34);
    c.fillStyle = rgba(b, 0.75); c.fillRect(n, z - 17, px(9) - n, 34);
    fitText(c, tr('酸性', 'Acidic'), 300, z + 1, 22, '#0d201a', 130);
    fitText(c, tr('鹼性', 'Basic'), 800, z + 1, 22, '#0d201a', 130);
    for (let k = 5; k <= 9; k++) { line(c, px(k), z + 17, px(k), z + 26, d, 2.5); fitText(c, String(k), px(k), z + 41, 22, d); }
    line(c, n, z - 24, n, z + 24, y, 5);
    fade(c, a, () => fitText(c, tr('中性 pH ', 'Neutral pH ') + v.toFixed(1), n, z - 43, 26, y, 260));
  }
  function s5(c, p) {
    box(c, 250, 84, 460, 50, y, '#11291f', 25, 2.5);
    fitText(c, tr('中性：[H⁺] = [OH⁻]', 'Neutral: [H⁺] = [OH⁻]'), 480, 110, 28, y, 430);
    fade(c, ph(p, 0.06, 0.16), () => scale(c, 222, '25°C', b, 7, 1));
    const m = ph(p, 0.38, 0.56);
    fade(c, ph(p, 0.24, 0.34), () => scale(c, 372, m >= 1 ? tr('約 60°C', '~60°C') : Math.round(lerp(25, 60, m)) + '°C', o, lerp(7, 6.5, m), 1));
    fade(c, ph(p, 0.24, 0.34), () => line(c, px(7), 278, px(7), 308, rgba(w, 0.55), 2, true));
    fade(c, ph(p, 0.6, 0.7), () => {
      circ(c, px(7), 372, 9, w, 3, false, '#0d201a');
      fitText(c, tr('這時 pH 7 偏鹼', 'pH 7 is now basic'), px(7) + 24, 329, 24, w, 330, 'left');
    });
    frameOf(c, tr('中性看兩種離子，不是看 pH 7', 'Neutral means equal ions, not pH 7'),
      tr('pH 7 是中性，只在 25°C 時成立', 'pH 7 is neutral only at 25°C'), ph(p, 0.72, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('kw', (c, {n, p, u, t}) => S[n - 1](c, p, t, u), [9, 8, 9, 8, 8]);
})();
