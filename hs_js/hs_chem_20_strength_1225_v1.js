/* hs_chem_20 強酸與弱酸：同濃度的 HCl 與 CH₃COOH（五步；純函式，p 為該步進度、u 為該步秒數）
   每杯固定畫 10 個代表粒子；灰白＝還沒解離、橘＝H⁺、藍＝陰離子。每個粒子只在自己的格子裡活動，字不會互蓋。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2;
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21];
  const LX = 250, RX = 710, HALF = 205, RIM = 152, TOP = 180, BOT = 378, N = 10, CW = 66, CH = 97;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const sec = (u, a, z) => ease(clamp((u - a) / (z - a)));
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

  /* 一個酸粒子：q = 0 完整、1 已解離；m = ±1 左右鏡射；ion = 離子的水平位移 */
  function hcl(c, x, z, q, m = 1, ion = 0) {
    atom(c, x + m * lerp(0, -8, q) - ion, z + lerp(10, 25, q), 20, blend(NEU, NEG, q), q > 0.5 ? 'Cl⁻' : 'Cl');
    atom(c, x + m * lerp(8, 13, q) + ion, z + lerp(-20, -29, q), 16, blend(NEU, POS, q), q > 0.5 ? 'H⁺' : 'H');
  }
  function acetate(c, x, z, col, m = 1) {           /* 兩節的外形，和 Cl⁻ 區分 */
    atom(c, x - m * 21, z + 3, 12, blend(col, DARK, 0.15));
    atom(c, x, z, 17, col);
  }
  function hac(c, x, z, q, m = 1, ion = 0) {
    acetate(c, x + m * lerp(4, 7, q) - ion, z + lerp(11, 28, q), blend(NEU, NEG, q), m);
    atom(c, x + m * lerp(10, 12, q) + ion, z + lerp(-18, -30, q), 16, blend(NEU, POS, q), q > 0.5 ? 'H⁺' : 'H');
  }

  function cup(c, cx) {
    const x = cx - HALF, X = cx + HALF, ry = 12;
    const gr = c.createLinearGradient(0, TOP, 0, BOT + 8);
    gr.addColorStop(0, 'rgba(77,210,255,0.16)'); gr.addColorStop(1, 'rgba(77,210,255,0.07)');
    c.fillStyle = gr; W5.rr(c, x + 2, TOP - 4, HALF * 2 - 4, BOT + 6 - TOP, 16); c.fill();
    c.save();
    c.strokeStyle = rgba(b, 0.55); c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, TOP - 6, HALF - 2, 8, 0, 0, TAU); c.stroke();
    c.strokeStyle = rgba(w, 0.75); c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, RIM); c.lineTo(x, BOT - 10); c.arcTo(x, BOT + 5, x + 16, BOT + 5, 16);
    c.lineTo(X - 16, BOT + 5); c.arcTo(X, BOT + 5, X, BOT - 10, 16); c.lineTo(X, RIM); c.stroke();
    c.beginPath(); c.ellipse(cx, RIM, HALF, ry, 0, 0, TAU); c.stroke();
    c.restore();
  }
  /* 10 個粒子；qf(i) 解離程度、af(i) 出現程度 */
  function fill(c, cx, draw, t, qf, af = () => 1, drift = 0) {
    for (let i = 0; i < N; i++) {
      const x = cx + (i % 5 - 2) * CW, z = TOP + CH * (0.5 + Math.floor(i / 5));
      const q = qf(i), m = W5.hash(i + 3) > 0.5 ? 1 : -1;
      fade(c, af(i), () => draw(c, x + 1.2 * Math.sin(t * 1.7 + i * 2.1), z + 1.5 * Math.sin(t * 1.3 + i * 1.3), q, m, drift * q));
    }
  }

  const NAME = ['0.1 M HCl', '0.1 M CH₃COOH'];
  const names = c => { fitText(c, NAME[0], LX, 96, 28, w, 400); fitText(c, NAME[1], RX, 96, 28, w, 400); };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }

  /* 反應式；'>' 單向、'=' 可逆（f、r 為正、逆箭頭亮度） */
  function eq(c, cx, z, size, parts, f = 1, r = 1) {
    c.save();
    c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const gap = size * 0.34, ws = parts.map(([s]) => s === '>' || s === '=' ? size * 2 : c.measureText(s).width);
    c.restore();
    let x = cx - (ws.reduce((m, v) => m + v, 0) + gap * (ws.length - 1)) / 2;
    parts.forEach(([s, col], i) => {
      const X = x + ws[i], x0 = x;
      if (s === '>') vec(c, x0, z, X, z, col, 3.5);
      else if (s === '=') {
        fade(c, 0.35 + 0.65 * f, () => vec(c, x0, z - 6, X, z - 6, f > 0.05 ? o : d, 3 + f));
        fade(c, 0.35 + 0.65 * r, () => vec(c, X, z + 7, x0, z + 7, r > 0.05 ? g : d, 3 + r));
      } else fitText(c, s, (x0 + X) / 2, z, size, col);
      x = X + gap;
    });
  }
  const eqH = c => eq(c, LX, 408, 25, [['HCl', w], ['>', y], ['H⁺', o], ['+', d], ['Cl⁻', b]]);
  const eqA = (c, f, r) => eq(c, RX, 408, 25, [['CH₃COOH', w], ['=', y], ['H⁺', o], ['+', d], ['CH₃COO⁻', b]], f, r);

  function s1(c, p, t) {
    names(c); cup(c, LX); cup(c, RX);
    const af = i => ph(p, 0.05 + i * 0.05, 0.13 + i * 0.05);
    fill(c, LX, hcl, t, () => 0, af); fill(c, RX, hac, t, () => 0, af);
    let n = 0; for (let i = 0; i < N; i++) if (af(i) > 0.5) n++;
    [LX, RX].forEach(x => fitText(c, tr('代表粒子 ' + n + ' 個', n + ' model particles'), x, 424, 26, n === N ? y : w, 380));
    fade(c, ph(p, 0.64, 0.74), () => fitText(c, '=', 480, 424, 34, y));
    frameOf(c, tr('濃度相同，溶質一樣多', 'Same concentration, same amount of solute'),
      tr('先看起點：假設兩杯的酸都還沒解離', 'Starting point: imagine neither acid has ionized yet'), ph(p, 0.68, 0.8));
  }

  function s2(c, p, t) {
    names(c); cup(c, LX); cup(c, RX);
    fill(c, LX, hcl, t, i => ph(p, 0.1 + (i * 7 % N) * 0.045, 0.24 + (i * 7 % N) * 0.045));
    fade(c, 0.4, () => fill(c, RX, hac, t, () => 0));
    fade(c, ph(p, 0.3, 0.42), () => eqH(c));
    fade(c, ph(p, 0.64, 0.74), () => fitText(c, tr('幾乎 100% 解離', 'Nearly 100% ionized'), LX, 441, 24, y, 400));
    fitText(c, tr('（醋酸下一步再看）', '(Acetic acid: next step)'), RX, 424, 22, d, 400);
    frameOf(c, tr('鹽酸：HCl 幾乎全部解離', 'Hydrochloric acid: almost all HCl ionizes'),
      tr('強酸：在水中幾乎完全分成 H⁺ 和 Cl⁻', 'Strong acid: splits almost completely into H⁺ and Cl⁻'), ph(p, 0.7, 0.82));
  }

  /* 醋酸：[編號, 分開時刻, 結合時刻]（秒）；有分開、也有結合，最後留下 1 組離子 */
  const EV = [[7, 0.8, 3.4], [1, 2.6, 5.6], [9, 4.8, 7.6], [3, 6.8, 99]], DUR = 0.9;
  const qA = (i, u) => {
    const e = EV.find(v => v[0] === i);
    return e ? sec(u, e[1], e[1] + DUR) * (1 - sec(u, e[2], e[2] + DUR)) : 0;
  };
  const pulse = (u, k) => EV.reduce((m, e) => Math.max(m, sec(u, e[k] - 0.15, e[k] + 0.1) * (1 - sec(u, e[k] + DUR, e[k] + DUR + 0.35))), 0);

  function s3(c, p, t, u) {
    fade(c, 0.4, () => { cup(c, LX); fill(c, LX, hcl, t, () => 1); eqH(c); });
    names(c); cup(c, RX);
    fill(c, RX, hac, t, i => qA(i, u));
    const end = sec(u, 8.6, 9), f = Math.max(pulse(u, 1), end), r = Math.max(pulse(u, 2), end);
    eqA(c, f, r);
    fade(c, Math.min(1, f) * (1 - end * 2), () => fitText(c, tr('分開', 'Splitting'), RX - 85, 441, 24, o, 200));
    fade(c, Math.min(1, r) * (1 - end * 2), () => fitText(c, tr('結合', 'Recombining'), RX + 85, 441, 24, g, 200));
    fade(c, end * 2 - 1, () => fitText(c, tr('分開和結合一樣快', 'Both directions at equal rates'), RX, 441, 24, y, 400));
    fade(c, sec(u, 0.2, 0.8), () => fitText(c, tr('實際約 1.3%，粒子比例為示意', 'Actual: about 1.3% (not to scale)'), RX, 124, 22, y, 400));
    frameOf(c, tr('醋酸：只有少數解離，而且可逆', 'Acetic acid: only a few ionize, reversibly'),
      tr('弱酸：大多數仍是 CH₃COOH 分子，達成動態平衡', 'Weak acid: mostly CH₃COOH molecules, in dynamic equilibrium'), sec(u, 8.2, 9));
  }

  function lamp(c, cx, on, bright, drop) {
    const Z = 118, ex = 184, dz = lerp(-34, 0, drop);
    /* 導線與電源（交流） */
    line(c, cx - ex, Z, cx + ex, Z, d, 3);
    [-1, 1].forEach(m => {
      line(c, cx + m * ex, Z, cx + m * ex, 222 + dz, d, 3);
      box(c, cx + m * ex - 6, 200 + dz, 12, 145, '#c5d0ca', '#6d7c75', 3, 2);
    });
    circ(c, cx - 105, Z, 15, d, 2.5, false, '#0d201a');
    c.save(); c.strokeStyle = w; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i <= 16; i++) c.lineTo(cx - 113 + i, Z - 5 * Math.sin(i / 16 * TAU));
    c.stroke(); c.restore();
    /* 燈泡 */
    const a = on * bright;
    if (a > 0.01) W5.glow(c, cx, 95, 30 + 32 * bright, y, 0.9 * a);
    circ(c, cx, 95, 20, w, 2.5, false, W5.mix('#1c3a31', y, a));
    c.save(); c.strokeStyle = W5.mix('#a3b8b0', a > 0.6 ? '#ffffff' : '#ff8040', on); c.lineWidth = 2.5; c.lineJoin = 'round';
    c.beginPath(); [[-6, 112], [-9, 95], [-4, 88], [0, 97], [4, 88], [9, 95], [6, 112]].forEach(([X, z]) => c.lineTo(cx + X, z));
    c.stroke(); c.restore();
    box(c, cx - 11, 112, 22, 15, w, '#6d7c75', 3, 2);
  }
  function s4(c, p, t, u) {
    const drop = ph(p, 0.04, 0.2), on = ph(p, 0.26, 0.4);
    const sway = 5 * on * Math.sin((u - 2) * 3);
    lamp(c, LX, on, 1, drop); lamp(c, RX, on, 0.24, drop);
    cup(c, LX); cup(c, RX);
    fill(c, LX, hcl, t, () => 1, undefined, sway);
    fill(c, RX, hac, t, i => i === 3 ? 1 : 0, undefined, sway);
    fade(c, on, () => {
      fitText(c, tr('亮', 'Bright'), LX + 105, 92, 28, y, 140);
      fitText(c, tr('暗', 'Dim'), RX + 105, 92, 28, '#c9b45a', 140);
    });
    fitText(c, NAME[0], LX, 408, 26, w, 400); fitText(c, NAME[1], RX, 408, 26, w, 400);
    fade(c, ph(p, 0.48, 0.58), () => fitText(c, tr('離子多，導電好', 'Many ions, conducts well'), LX, 441, 24, y, 400));
    fade(c, ph(p, 0.56, 0.66), () => fitText(c, tr('離子少，但仍會導電', 'Few ions, but still conducts'), RX, 441, 24, y, 400));
    frameOf(c, tr('接上燈泡：離子多的比較亮', 'Add a bulb: more ions, brighter light'),
      tr('同濃度時，弱酸的燈泡較暗，但不是不亮', 'At equal concentration, the weak acid is dimmer, not dark'), ph(p, 0.7, 0.82));
  }

  function s5(c, p) {
    fitText(c, tr('解離度 α = 已解離的量 ÷ 原有的量', 'Degree of ionization α = ionized ÷ initial'), 480, 104, 27, w, 880);
    [[LX, 0, 1, 'α ≈ 100%', 'pH = 1', 0.08], [RX, 1, 0.013, 'α ≈ 1.3%', 'pH ≈ 2.9', 0.24]].forEach(([cx, i, al, sa, sp, t]) => {
      box(c, cx - 215, 134, 430, 158, rgba(d, 0.5), '#11291f', 14, 2);
      fitText(c, NAME[i], cx, 161, 26, w, 400);
      const q = ph(p, t, t + 0.16), W = 380;
      box(c, cx - W / 2, 186, W, 30, d, '#0b1a15', 4, 2);
      c.fillStyle = o; c.fillRect(cx - W / 2 + 1, 188, (W - 2) * al * q, 26);     /* 長度照實際比例 */
      fade(c, ph(p, t + 0.12, t + 0.2), () => fitText(c, sa, cx - 95, 256, 30, o, 200));
      fade(c, ph(p, 0.66, 0.76), () => fitText(c, sp, cx + 100, 256, 30, y, 200));
    });
    /* 醋酸的 Ka */
    fade(c, ph(p, 0.44, 0.54), () => {
      fitText(c, tr('醋酸', 'Acetic acid'), 190, 378, 26, w, 160, 'right');
      fitText(c, 'Ka =', 216, 378, 30, w, 100, 'left');
      line(c, 296, 378, 520, 378, w, 3);
      fitText(c, '[H⁺][CH₃COO⁻]', 408, 350, 27, w, 230);
      fitText(c, '[CH₃COOH]', 408, 408, 27, w, 230);
    });
    fade(c, ph(p, 0.54, 0.64), () => fitText(c, tr('≈ 1.8×10⁻⁵（25°C）', '≈ 1.8×10⁻⁵ (25°C)'), 540, 378, 30, g, 380, 'left'));
    frameOf(c, tr('用數字比較：解離度與 Ka', 'In numbers: ionization and Ka'),
      tr('同樣 0.1 M：α 越大，H⁺ 越多，pH 越小', 'Both 0.1 M: larger α, more H⁺, lower pH'), ph(p, 0.74, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('strength', (c, {n, p, u, t}) => S[n - 1](c, p, t, u), [6, 8, 10, 8, 8]);
})();
