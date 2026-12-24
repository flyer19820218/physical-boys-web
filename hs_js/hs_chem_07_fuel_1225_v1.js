/* hs_chem_07 分頁 4：燃燒熱與熱值（五步；純函式，p 為該步進度、u 為該步秒數） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, dot, ball, box, beaker} = C07;
  const ease = W5.ease, TAU = Math.PI * 2;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const F = [
    {zh: '氫', en: 'Hydrogen', f: 'H₂', col: b, M: 2, mol: 286, gr: 143, rho: 0.071, L: 10153, Lt: '1.0×10⁴'},
    {zh: '甲烷', en: 'Methane', f: 'CH₄', col: g, M: 16, mol: 890, gr: 55.6, rho: 0.423, L: 23500, Lt: '2.35×10⁴'},
    {zh: '乙醇', en: 'Ethanol', f: 'C₂H₅OH', col: o, M: 46, mol: 1367, gr: 29.7, rho: 0.789, L: 23500, Lt: '2.35×10⁴'}
  ];
  const X = [180, 480, 780], BASE = 318, TOP = 200;

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function flame(c, x, z, s, u, al = 1) {
    if (al <= 0.01 || s <= 0.5) return;
    const sway = Math.sin(u * 7 + x) * s * 0.14, h = s * (1 + 0.1 * Math.sin(u * 11 + x));
    c.save(); c.globalAlpha *= clamp(al);
    [[1, o, 0.75], [0.58, y, 0.9]].forEach(([q, col, a]) => {
      c.beginPath(); c.moveTo(x, z);
      c.bezierCurveTo(x - s * 0.72 * q, z, x - s * 0.42 * q, z - h * 0.75 * q, x + sway * q, z - h * 1.5 * q);
      c.bezierCurveTo(x + s * 0.42 * q, z - h * 0.75 * q, x + s * 0.72 * q, z, x, z);
      c.fillStyle = rgba(col, a); c.fill();
    });
    c.restore();
  }
  /* 往上走的熱：小波浪箭頭 */
  function heatUp(c, x, z, al, L = 26) {
    if (al <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(al); c.translate(x, z); c.strokeStyle = c.fillStyle = y; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 16; i++) c.lineTo(4 * Math.sin(i / 16 * TAU * 1.3), -i / 16 * (L - 8));
    c.stroke();
    c.beginPath(); c.moveTo(0, -L - 3); c.lineTo(-6, -L + 8); c.lineTo(6, -L + 8); c.closePath(); c.fill();
    c.restore();
  }
  const MOL = [
    [['H', -9, 5], ['H', 9, -5]],
    [['H', -21, 10], ['H', 21, 10], ['C', 0, 0], ['H', 0, -23], ['H', 4, 20]],
    [['H', -44, -8], ['H', -30, 24], ['H', -24, -20], ['H', 4, -26], ['H', 6, 20], ['C', -24, 3], ['C', 3, -4], ['O', 29, 5], ['H', 46, -6]]
  ];
  function molecule(c, i, x, z, s = 1) {
    MOL[i].forEach(([e, dx, dz]) => {
      const R = (e === 'H' ? (i ? 9 : 14) : 15) * s;
      dot(c, x + dx * s, z + dz * s, '#17332a', R);
      ball(c, x + dx * s, z + dz * s, R, e === 'H' ? w : e === 'O' ? '#ff6b5e' : d);
    });
  }
  /* 熱量柱：發亮、內部光點往上流 */
  function column(c, x, h, col, u, flow) {
    box(c, x - 48, BASE - TOP - 4, 96, TOP + 4, rgba(d, 0.25), rgba('#13352e', 0.7), 6, 1.5);
    if (h < 1) return;
    const gr = c.createLinearGradient(0, BASE, 0, BASE - h);
    gr.addColorStop(0, rgba(col, 0.45)); gr.addColorStop(1, rgba(col, 0.92));
    c.save();
    W5.rr(c, x - 46, BASE - h, 92, h, 4); c.fillStyle = gr; c.fill(); c.clip();
    for (let j = 0; j < 9; j++) {
      const v = (u * 0.35 + j / 9) % 1;
      dot(c, x - 34 + (j * 31) % 70, BASE - v * h, rgba(y, 0.75 * flow * (1 - v)), 4);
    }
    c.restore();
    line(c, x - 46, BASE - h, x + 46, BASE - h, y, 3);
  }
  function rank(c, x, z, n, al) {
    fade(c, al, () => {
      c.beginPath(); c.arc(x, z, 19, 0, TAU); c.fillStyle = n === 1 ? y : '#1d443a'; c.fill();
      c.strokeStyle = n === 1 ? y : d; c.lineWidth = 2; c.stroke();
      fitText(c, String(n), x, z + 1, 24, n === 1 ? '#0d201a' : w, 34);
    });
  }

  /* 1 每莫耳：各取 1 mol 燃燒 */
  function s1(c, p, u) {
    const q = ph(p, 0.12, 0.72), burn = Math.min(ph(p, 0.06, 0.14), 1 - 0.45 * ph(p, 0.74, 0.86));
    F.forEach((f, i) => {
      const x = X[i], h = f.mol / 1367 * TOP * q;
      column(c, x, h, f.col, u, burn);
      flame(c, x, 410, 50, u + i, burn * 0.85);
      molecule(c, i, x, 375 + 2 * Math.sin(u * 3 + i));
      for (let j = 0; j < 3; j++) {
        const v = (u * 0.7 + j / 3) % 1;
        heatUp(c, x + (j - 1) * 30, lerp(358, 338, v), burn * Math.sin(v * Math.PI), 20);
      }
      fitText(c, '1 mol ' + f.f, x, 436, 24, f.col, 240);
      fitText(c, String(Math.round(f.mol * q)), x + 60, 270, 30, y, 100, 'left');
      fitText(c, q < 1 ? 'kJ' : 'kJ/mol', x + 60, 300, 22, d, 90, 'left');
      rank(c, x - 78, 298, 3 - i, ph(p, 0.74, 0.86));
    });
    frameOf(c, tr('各取 1 mol，完全燃燒', 'Burn 1 mol of each completely'),
      tr('每莫耳比：乙醇放熱最多，氫最少', 'Per mole: ethanol gives the most, hydrogen the least'), ph(p, 0.72, 0.84));
  }

  /* 2 每公克：1 mol 切成 M 塊 1 g，只留一塊來燒 */
  function s2(c, p, u) {
    const cut = phase(p, 0.03, 0.34), pick = ph(p, 0.36, 0.5), q = ph(p, 0.5, 0.8), S = 13;
    const old = 1 - ph(p, 0.36, 0.48);
    F.forEach((f, i) => {
      const x = X[i], cols = Math.min(10, Math.ceil(Math.sqrt(f.M * 2)));
      column(c, x, q > 0 ? f.gr / 143 * TOP * q : 0, f.col, u, 1);
      fade(c, old, () => column(c, x, f.mol / 1367 * TOP, f.col, u, 0.4));
      const rows = Math.ceil(f.M / cols), x0 = x - cols * S / 2, z0 = 374 - rows * S / 2;
      for (let j = f.M - 1; j >= 0; j--) {
        const a = clamp(cut * 1.6 - j / f.M * 0.6) * (j ? 1 - pick : 1);
        if (a <= 0.01) continue;
        const cx = x0 + (j % cols) * S, cz = z0 + Math.floor(j / cols) * S;
        if (j) { fade(c, a, () => box(c, cx + 1, cz + 1, S - 2, S - 2, null, rgba(f.col, 0.75), 2)); continue; }
        const s = lerp(S - 2, 30, pick);
        flame(c, x, 408, 50, u + i, ph(p, 0.48, 0.56) * 0.85);
        fade(c, a, () => box(c, lerp(cx + 1, x - 15, pick), lerp(cz + 1, 368, pick), s, s, y, f.col, 3, 2));
      }
      fade(c, pick, () => fitText(c, '1 g ' + f.f, x, 436, 24, f.col, 240));
      fade(c, (1 - ph(p, 0.34, 0.38)) * ph(p, 0, 0.06), () => fitText(c, '1 mol = ' + f.M + ' g', x, 436, 24, f.col, 240));
      fade(c, old, () => {
        fitText(c, String(f.mol), x + 60, 270, 30, y, 100, 'left');
        fitText(c, 'kJ/mol', x + 60, 300, 22, d, 90, 'left');
      });
      fade(c, ph(p, 0.5, 0.56), () => {
        fitText(c, (f.gr * q).toFixed(i ? 1 : 0), x + 60, 270, 30, y, 100, 'left');
        fitText(c, q < 1 ? 'kJ' : 'kJ/g', x + 60, 300, 22, d, 90, 'left');
        fitText(c, f.mol + ' ÷ ' + f.M, x + 60, 238, 22, w, 115, 'left');
      });
      rank(c, x - 78, 298, 3 - i, old);
      rank(c, x - 78, 298, i + 1, ph(p, 0.76, 0.86));
    });
    frameOf(c, tr('同樣只燒 1 g，名次整個翻轉', 'Burn just 1 g of each: the ranking flips'),
      tr('每公克比：氫變第一，因為 1 mol 只有 2 g', 'Per gram: hydrogen wins, as 1 mol is only 2 g'), ph(p, 0.74, 0.86));
  }

  /* 3 每公升：體積 → 質量 → 莫耳 → 熱量 */
  const SX = [115, 355, 600, 840], FLOOR = 382;
  const pack = j => [SX[2] - 64 + (j % 5) * 32, FLOOR - 18 - Math.floor(j / 5) * 34];
  function mol1(c, x, z, frac = 1) {
    c.beginPath(); if (frac < 1) c.moveTo(x, z); c.arc(x, z, 14, -Math.PI / 2, -Math.PI / 2 + TAU * frac); c.closePath();
    c.fillStyle = rgba(o, 0.85); c.fill(); c.strokeStyle = w; c.lineWidth = 1.5; c.stroke();
  }
  const hop = (a, z, B, Z, v, h) => [lerp(a, B, v), lerp(z, Z, v) - h * Math.sin(v * Math.PI)];
  function s3(c, p, u) {
    const pour = phase(p, 0.06, 0.28), N = 18;
    const mo = phase(p, 0.34, 0.56) * (N + 3), he = phase(p, 0.62, 0.84) * (N + 3);
    const inMol = j => clamp((mo - j) / 3), inHeat = j => clamp((he - j) / 3);
    const part = j => (j === 17 ? 0.2 : 1);
    let left = 1, got = 0, heatQ = 0;
    for (let j = 0; j < N; j++) {
      if (inMol(j) > 0) left -= part(j) / 17.2;
      if (inMol(j) >= 1) got += part(j);
      if (inHeat(j) >= 1) heatQ += part(j) / 17.2;
    }
    left = left < 0.005 ? 0 : clamp(left); heatQ = clamp(heatQ);
    /* 量筒 */
    const cx = SX[0], cw = 58, ct = 170, full = 178, lv = FLOOR - 4 - full * (1 - pour);
    const liq = (x, z, W_, h) => { c.fillStyle = rgba(o, 0.5); c.fillRect(x, z, W_, h); };
    if (pour < 1) { liq(cx - cw / 2, lv, cw, FLOOR - 4 - lv); line(c, cx - cw / 2, lv, cx + cw / 2, lv, o, 3); }
    c.save(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2.5; c.beginPath();
    c.moveTo(cx - cw / 2 - 5, ct); c.lineTo(cx - cw / 2, ct + 7); c.lineTo(cx - cw / 2, FLOOR - 4); c.lineTo(cx + cw / 2, FLOOR - 4); c.lineTo(cx + cw / 2, ct + 7); c.lineTo(cx + cw / 2 + 5, ct); c.stroke(); c.restore();
    line(c, cx - 42, FLOOR, cx + 42, FLOOR, rgba(w, 0.8), 5);
    for (let i = 1; i <= 10; i++) line(c, cx - cw / 2, FLOOR - 4 - full * i / 10, cx - cw / 2 + (i % 5 ? 10 : 20), FLOOR - 4 - full * i / 10, rgba(w, 0.7), 2);
    line(c, cx - cw / 2, FLOOR - 4 - full, cx + cw / 2, FLOOR - 4 - full, o, 2, true);
    /* 天平與燒杯 */
    const bx = SX[1];
    const mass = pour * left;
    beaker(c, bx - 52, 236, 104, 114, 0.78 * mass, o);
    line(c, bx - 52, 350 - 114 * 0.78, bx + 52, 350 - 114 * 0.78, rgba(o, 0.7), 2, true);
    box(c, bx - 68, 354, 136, 28, d, '#1d443a', 5, 2);
    line(c, bx - 58, 352, bx + 58, 352, w, 4);
    /* 流動：液滴 */
    if (pour > 0 && pour < 1) for (let j = 0; j < 12; j++) {
      const v = (u * 1.1 + j / 12) % 1;
      const [x, z] = hop(cx + 20, 176, bx, 250, v, 46);
      dot(c, x, z, o, 5.5);
    }
    /* 莫耳包 */
    for (let j = 0; j < N; j++) {
      const v = inMol(j), v2 = inHeat(j);
      const [px, pz] = pack(j);
      if (v >= 1) { c.save(); c.globalAlpha *= 0.6; c.setLineDash([4, 4]); c.beginPath(); c.arc(px, pz, 14, 0, TAU); c.strokeStyle = o; c.lineWidth = 1.5; c.stroke(); c.restore(); }
      if (v > 0 && v2 < 1) {
        const e = ease(v), e2 = ease(v2);
        const [x, z] = v < 1 ? hop(bx, 270, px, pz, e, 90) : hop(px, pz, SX[3], 200, e2, 40);
        mol1(c, x, z, part(j));
        if (v2 > 0.45) flame(c, x, z + 12, 24 * e2, u + j, 0.9);
      }
    }
    /* 熱量槽 */
    const hx = SX[3], hh = 178 * heatQ;
    box(c, hx - 55, 200, 110, 182, d, rgba('#13352e', 0.8), 8, 2.5);
    if (hh > 1) {
      const gr = c.createLinearGradient(0, FLOOR, 0, FLOOR - 178);
      gr.addColorStop(0, rgba(o, 0.85)); gr.addColorStop(1, rgba(y, 0.9));
      box(c, hx - 52, FLOOR - 2 - hh, 104, hh, null, gr, 6);
      for (let j = 0; j < 4; j++) heatUp(c, hx - 36 + j * 24, FLOOR - 12 - ((u * 0.5 + j * 0.3) % 1) * Math.max(0, hh - 46), hh > 60 ? 0.9 : 0, 26);
    }
    /* 換算鏈 */
    const ops = ['× 0.789 g/mL', '÷ 46 g/mol', '× 1367 kJ/mol'], at = [0.04, 0.32, 0.6];
    ops.forEach((s, i) => {
      const a = ph(p, at[i], at[i] + 0.06), m = (SX[i] + SX[i + 1]) / 2;
      fade(c, 0.25 + 0.75 * a, () => { fitText(c, s, m, 102, 24, a > 0.5 ? y : d, 210); vec(c, m - 62, 126, m + 62, 126, a > 0.5 ? y : d, 3.5); });
    });
    const vals = ['1 L', Math.round(789 * pour) + ' g', got.toFixed(1) + ' mol', heatQ >= 0.999 ? '2.35×10⁴ kJ' : (heatQ * 2.35).toFixed(2) + '×10⁴ kJ'];
    const names = [tr('體積', 'Volume'), tr('質量', 'Mass'), tr('莫耳數', 'Moles'), tr('熱量', 'Heat')];
    vals.forEach((s, i) => fade(c, i ? ph(p, at[i - 1], at[i - 1] + 0.06) : 1, () => {
      fitText(c, s, SX[i], 411, 27, i === 3 ? y : w, 200);
      fitText(c, names[i], SX[i], 442, 22, d, 200);
    }));
    frameOf(c, tr('乙醇 1 L，能放多少熱？', 'How much heat from 1 L of ethanol?'),
      tr('先變公克，再變莫耳，最後乘燃燒熱', 'Litres to grams, grams to moles, then × heat per mole'), ph(p, 0.76, 0.86));
  }

  /* 4 焦耳與卡：同一份熱，兩把尺 */
  function s4(c, p, u) {
    const q = ph(p, 0.06, 0.4), r = ph(p, 0.48, 0.82), on = Math.min(ph(p, 0.02, 0.08), 1 - ph(p, 0.4, 0.46));
    /* 左：1 kg 水升 1 °C */
    beaker(c, 95, 160, 150, 160, 0.78, b);
    fitText(c, tr('水 1 kg', '1 kg water'), 170, 222, 24, w, 140);
    for (let j = 0; j < 7; j++) {
      const v = (u * 0.5 + j / 7) % 1;
      heatUp(c, 112 + j * 19, lerp(318, 262, v), on * Math.sin(v * Math.PI) * 0.8, 20);
    }
    line(c, 92, 326, 248, 326, d, 4);
    flame(c, 170, 376, 32, u, 0.15 + 0.85 * on);
    const tz = 252, th = 120;                         /* 溫度計，刻度放大成 20～21 °C */
    box(c, 288, tz - th - 12, 18, th + 24, w, '#13352e', 9, 2.5);
    c.fillStyle = o; c.fillRect(293, tz - (th - 20) * q, 8, (th - 20) * q + 16);
    dot(c, 297, tz + 20, o, 14);
    [[20, tz], [21, tz - th + 20]].forEach(([T, z]) => { line(c, 306, z, 318, z, w, 2); fitText(c, T + ' °C', 324, z, 22, T === 21 && q > 0.98 ? o : d, 80, 'left'); });
    fitText(c, tr('吸熱 ', 'Heat in: ') + (4.18 * q).toFixed(2) + ' kJ', 215, 404, 25, y, 330);
    fade(c, ph(p, 0.38, 0.46), () => fitText(c, '1 kcal = 4.18 kJ', 215, 438, 25, g, 330));
    line(c, 425, 100, 425, 440, rgba(d, 0.3), 2);
    /* 右：1 L 乙醇的熱，上下兩把尺同時讀 */
    const x0 = 470, L = 400, kJ = 23500, px = v => x0 + v / 25000 * L, X1 = px(kJ * r), z1 = 232, z2 = 292;
    fitText(c, tr('1 L 乙醇的熱，用兩把尺量', 'Heat of 1 L ethanol, on two scales'), 675, 112, 24, w, 480);
    box(c, x0, z1, L, z2 - z1, rgba(d, 0.5), rgba('#13352e', 0.8), 4, 2);
    if (r > 0.002) {
      const gr = c.createLinearGradient(x0, 0, px(kJ), 0);
      gr.addColorStop(0, rgba(o, 0.85)); gr.addColorStop(1, rgba(y, 0.92));
      box(c, x0, z1 + 2, X1 - x0, z2 - z1 - 4, null, gr, 3);
      c.save(); c.beginPath(); c.rect(x0, z1, X1 - x0, z2 - z1); c.clip();
      for (let j = 0; j < 12; j++) dot(c, x0 + ((u * 0.25 + j / 12) % 1) * L, z1 + 14 + (j * 17) % 34, '#fff6c8', 4);
      c.restore();
      line(c, X1, z1 - 16, X1, z2 + 14, w, 3);
    }
    for (let v = 0; v <= 25000; v += 5000) {
      line(c, px(v), z1, px(v), z1 - (v % 10000 ? 9 : 15), y, 2.5);
      if (v % 10000 === 0) fitText(c, v ? v / 10000 + '×10⁴' : '0', px(v), z1 - 30, 22, y, 90);
    }
    for (let v = 0; v <= 5000; v += 1000) {
      line(c, px(v * 4.18), z2, px(v * 4.18), z2 + 13, g, 2.5);
      if (v === 0 || v === 2000 || v === 4000) fitText(c, v ? v / 1000 + '×10³' : '0', px(v * 4.18), z2 + 30, 22, g, 90);
    }
    fitText(c, 'kJ', 905, z1 + 10, 24, y, 60);
    fitText(c, 'kcal', 905, z2 - 8, 24, g, 70);
    if (r > 0) fitText(c, (2.35 * r).toFixed(2) + '×10⁴ kJ', 675, 166, 28, y, 300);
    if (r > 0) fitText(c, (5.6 * r).toFixed(1) + '×10³ kcal', 675, 364, 28, g, 300);
    fade(c, ph(p, 0.74, 0.84), () => fitText(c, '2.35×10⁴ ÷ 4.18 ≈ 5.6×10³', 675, 418, 25, w, 440));
    frameOf(c, tr('kJ 和 kcal：同一份熱，兩種單位', 'kJ and kcal: same heat, two units'),
      tr('讓 1 kg 水升高 1 °C，要 1 kcal，也就是 4.18 kJ', 'Warming 1 kg of water by 1 °C takes 1 kcal, or 4.18 kJ'), ph(p, 0.4, 0.5));
  }

  /* 5 三種比法：同一批燃料重新排隊 */
  const MODE = [
    {zh: '每 mol', en: 'Per mol', unit: 'kJ/mol', v: f => f.mol, t: f => String(f.mol), sub: f => f.M + ' g/mol', pos: [2, 1, 0], rk: [3, 2, 1], win: ['乙醇第一', 'Ethanol wins']},
    {zh: '每 g', en: 'Per g', unit: 'kJ/g', v: f => f.gr, t: f => String(f.gr), sub: f => f.M + ' g/mol', pos: [0, 1, 2], rk: [1, 2, 3], win: ['氫第一', 'Hydrogen wins']},
    {zh: '每 L（液態）', en: 'Per L (liquid)', unit: 'kJ/L', v: f => f.L, t: f => f.Lt, sub: f => f.rho + ' g/mL', pos: [2, 1, 0], rk: [3, 1, 1], win: ['氫變最後', 'Hydrogen is last']}
  ];
  function s5(c, p, u) {
    const m1 = ph(p, 0.26, 0.38), m2 = ph(p, 0.56, 0.68), grow = ph(p, 0.02, 0.16);
    const cur = p < 0.32 ? 0 : p < 0.62 ? 1 : 2, m = cur === 0 ? m1 : m2;
    const raw = cur === 0 ? 1 - clamp(m1 * 2) : cur === 1 ? Math.min(clamp(m1 * 2 - 1), 1 - clamp(m2 * 2)) : clamp(m2 * 2 - 1);
    const txt = clamp((raw - 0.65) / 0.35);   /* 換位交錯時先收字，避免疊字 */
    const mix = f => lerp(lerp(f(0), f(1), m1), f(2), m2);
    const M = MODE[cur], done = [ph(p, 0.14, 0.2), ph(p, 0.38, 0.44), ph(p, 0.68, 0.76)];
    /* 三個比法的牌子，亮框滑過去 */
    MODE.forEach((q, i) => {
      const x = 180 + i * 300;
      box(c, x - 135, 88, 270, 78, rgba(d, 0.4), '#13352e', 10, 2);
      fitText(c, tr(q.zh, q.en), x, 110, 24, i === cur ? w : d, 250);
      fade(c, done[i], () => fitText(c, tr(...q.win), x, 143, 24, y, 250));
    });
    box(c, 45 + 300 * (m1 + m2), 88, 270, 78, y, null, 10, 4);
    F.forEach((f, i) => {
      const z = mix(k => 216 + MODE[k].pos[i] * 82), len = mix(k => MODE[k].v(f) / Math.max(...F.map(MODE[k].v))) * 420 * grow;
      const liquid = cur === 2 && i < 2;
      fade(c, txt, () => fitText(c, tr((liquid ? '液態' : '') + f.zh, (liquid ? 'Liquid ' : '') + (liquid ? f.f : f.en)), 285, z - 13, 25, f.col, 190, 'right'));
      fade(c, txt, () => fitText(c, cur === 2 ? M.sub(f) : f.f + '  ' + M.sub(f), 285, z + 16, 22, d, 195, 'right'));
      const gr = c.createLinearGradient(305, 0, 305 + Math.max(1, len), 0);
      gr.addColorStop(0, rgba(f.col, 0.4)); gr.addColorStop(1, rgba(f.col, 0.92));
      box(c, 305, z - 22, Math.max(4, len), 44, null, gr, 5);
      c.save(); c.beginPath(); c.rect(305, z - 22, len, 44); c.clip();
      for (let j = 0; j < 8; j++) dot(c, 305 + ((u * 0.3 + j / 8) % 1) * len, z - 12 + (j * 11) % 26, rgba(y, 0.7), 3.5);
      c.restore();
      flame(c, 307 + len, z + 20, 22, u + i, grow);
      fade(c, txt * grow, () => fitText(c, M.t(f), 330 + len, z, 26, y, 140, 'left'));
      rank(c, 62, z, M.rk[i], txt * grow);
    });
    fade(c, txt, () => fitText(c, M.unit, 915, 440, 24, d, 110, 'right'));
    frameOf(c, tr('換個分母，重新排名', 'Change the denominator, change the ranking'),
      tr('液態氫很輕：1 L 只有 71 g，每公升放熱就少', 'Liquid hydrogen is light: 1 L is only 71 g, so less heat per litre'), ph(p, 0.72, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C07.mount('fuel', (c, {n, p, u}) => S[n - 1](c, p, u), [9, 10, 14, 12, 13]);
})();
