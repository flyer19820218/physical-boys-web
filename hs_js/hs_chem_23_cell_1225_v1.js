/* hs_chem_23：標準電位，誰比較想要電子（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, wire, flow, plate, beaker, bubbles, frame, mount} = C23;
  const ZN = '#9fb4c0', CU = '#d57f55', CUI = '#5c9df0', PT = '#dfe5ea', AG = '#e9edf2';
  const PALE = '#a8cede', BLUE = '#2878e6';

  /* ── 兩個半電池：左杯 cx 335、右杯 cx 625，杯底 450、液面約 300 ── */
  const LX = 258, RX = 702, WZ = 108;
  const PATH = [[LX, 370], [LX, WZ], [RX, WZ], [RX, 370]];
  const half = (c, cx, liq, al, body) => { body(); beaker(c, cx, 450, 230, 180, 0.7, liq, al, () => fade(c, 0.8, body)); };

  function bridge(c) {
    const P = [[415, 372], [415, 195], [545, 195], [545, 372]];
    wire(c, P, '#cfe8ef', 44); wire(c, P, '#2d5a63', 38);
    [415, 545].forEach(x => box(c, x - 19, 374, 38, 18, '#ffffff', '#dfe7e4', 7, 1.5));
  }
  function sign(c, x, z, plus) {
    dot(c, x, z, plus ? o : k, 10);
    line(c, x - 5, z, x + 5, z, '#0d201a', 2.8); if (plus) line(c, x, z - 5, x, z + 5, '#0d201a', 2.8);
  }
  /* 鹽橋離子：陰離子往陽極杯、陽離子往陰極杯。toR=true 表示右杯是陰極 */
  function bridgeIons(c, u, toR) {
    const outer = [[404, 380], [404, 184], [556, 184], [556, 380]], inner = [[426, 380], [426, 206], [534, 206], [534, 380]];
    for (let i = 0; i < 7; i++) {
      const q = (u * 0.09 + i / 7) % 1, A = C23.along(outer, toR ? q : 1 - q), B = C23.along(inner, toR ? 1 - q : q);
      sign(c, A[0], A[1], true); sign(c, B[0], B[1], false);
    }
  }
  /* 電極旁的離子。out=true 離開電極進溶液；false 游向電極、碰到就變成原子 */
  function ions(c, u, near, far, r, col, lab, out, atom) {
    [331, 390].forEach((z, i) => {
      const q = (u * 0.2 + i * 0.5) % 1, a = Math.min(1, q / 0.12, (1 - q) / 0.12), m = W5.ease(clamp(q / 0.8));
      const x = out ? lerp(near, far, m) : lerp(far, near, m), done = !out && atom && q > 0.8;
      fade(c, a, () => ball(c, x, z, r, done ? atom[0] : col, done ? atom[1] : lab, 22));
    });
  }
  function meter(c, val, minusLeft) {
    box(c, 395, 74, 170, 68, y, '#13352e', 10, 3);
    fitText(c, tr('伏特計', 'Voltmeter'), 480, 90, 22, d, 150);
    box(c, 430, 104, 100, 32, null, '#0b1a15', 5);
    fitText(c, val.toFixed(2) + ' V', 480, 121, 25, y, 98);
    fitText(c, minusLeft ? '－' : '＋', 412, 120, 24, minusLeft ? b : o, 26);
    fitText(c, minusLeft ? '＋' : '－', 548, 120, 24, minusLeft ? o : b, 26);
  }
  /* 粗箭頭（箭頭頭部跟著變大） */
  const fat = (c, x, z, X, Z, col, lw) => W5.arrow(c, x, z, X, Z, col, lw, lw * 2.6);
  const lead = (c, s, z, X, left) => {
    if (left) { fitText(c, s, 164, z, 22, w, 150, 'right'); line(c, 172, z, X, z, rgba(w, 0.65), 2); }
    else { fitText(c, s, 796, z, 22, w, 150, 'left'); line(c, 788, z, X, z, rgba(w, 0.65), 2); }
  };

  /* 1. 複習：鋅銅電池 */
  function s1(c, p, u) {
    const inB = ph(p, 0.06, 0.16), on = ph(p, 0.16, 0.24), e = ph(p, 0.44, 0.52), io = ph(p, 0.6, 0.68);
    wire(c, [[LX, 172], [LX, WZ], [RX, WZ], [RX, 172]]);
    half(c, 335, PALE, 0.3, () => plate(c, LX - 20, 165, 40, 230, ZN));
    half(c, 625, BLUE, 0.5, () => plate(c, RX - 20, 165, 40, 230, CU));
    fade(c, inB, () => bridge(c));
    fade(c, on, () => {
      bridgeIons(c, u, true);
      ions(c, u, 309, 363, 28, ZN, 'Zn²⁺', true);
      ions(c, u, 651, 597, 28, CUI, 'Cu²⁺', false, [CU, 'Cu']);
      flow(c, PATH, u, 13, 0.09);
    });
    meter(c, 1.10 * on, true);
    lead(c, tr('鋅片', 'Zinc'), 285, 236, true); lead(c, 'ZnSO₄', 385, 224, true);
    lead(c, tr('銅片', 'Copper'), 285, 724, false); lead(c, 'CuSO₄', 385, 736, false);
    fade(c, inB, () => fitText(c, tr('鹽橋', 'Salt bridge'), 480, 159, 22, w, 160));
    fade(c, ph(p, 0.26, 0.34), () => {
      chip(c, tr('陽極（－）', 'Anode (−)'), 128, 105, o, 24);
      fitText(c, tr('氧化：失去電子', 'Oxidation'), 128, 150, 24, w, 220);
      fitText(c, 'Zn → Zn²⁺ + 2e⁻', 128, 188, 24, o, 220);
    });
    fade(c, ph(p, 0.34, 0.42), () => {
      chip(c, tr('陰極（＋）', 'Cathode (+)'), 832, 105, g, 24);
      fitText(c, tr('還原：得到電子', 'Reduction'), 832, 150, 24, w, 220);
      fitText(c, 'Cu²⁺ + 2e⁻ → Cu', 832, 188, 24, g, 220);
    });
    fade(c, e, () => { [[288, 376], [584, 672]].forEach(([a, z]) => vec(c, a, 84, z, 84, b, 4)); fitText(c, tr('電子', 'Electrons'), 332, 138, 22, b, 110); });
    fade(c, io, () => {
      fitText(c, tr('陰離子', 'Anions'), 334, 176, 22, k, 100); vec(c, 376, 200, 292, 200, k, 4);
      fitText(c, tr('陽離子', 'Cations'), 626, 176, 22, o, 100); vec(c, 584, 200, 668, 200, o, 4);
    });
    frame(c, tr('先複習：鋅銅電池', 'Review: the zinc–copper cell'),
      tr('電子走導線，離子走鹽橋；電壓 1.10 V', 'Electrons use the wire, ions the salt bridge: 1.10 V'), ph(p, 0.74, 0.84));
  }

  /* 2. 拔河搶電子 */
  function s2(c, p, u) {
    const Z = 222, win = ph(p, 0.3, 0.56), take = ph(p, 0.58, 0.7), got = take > 0.97;
    const sh = 9 * Math.sin(u * 4.2) * (1 - win) + 92 * win, dv = 14 * take, dh = 14 * (1 - take);
    const zx = 225 + sh * (1 - ph(p, 0.58, 0.68) * 0.6), cx = 735 + sh * (1 - ph(p, 0.62, 0.72) * 0.4), ex = lerp(480 + sh, cx - 48, take);
    /* 地面與中線 */
    line(c, 70, 284, 890, 284, rgba(d, 0.5), 3);
    for (let i = 0; i < 28; i++) line(c, 84 + i * 29, 285, 74 + i * 29, 295, rgba(d, 0.35), 2);
    line(c, 480, 196, 480, 284, y, 2.5, true);
    /* 繩子（中段綁著兩個電子） */
    fade(c, 1 - take, () => {
      const rope = [[zx + 40, Z], [cx - 40, Z]];
      wire(c, rope, '#8a6a3c', 11); wire(c, rope, '#d9b77a', 6);
      for (let x = zx + 52; x < cx - 46; x += 16) line(c, x, Z - 4, x + 7, Z + 4, '#8a6a3c', 2);
    });
    const tz = 2 * Math.sin(u * 17) * (1 - take);
    W5.glow(c, ex, Z, 50, b, 0.35);
    ball(c, zx, Z + tz, 46, ZN, 'Zn²⁺', 32);
    ball(c, cx, Z - tz, 46, got ? CU : CUI, got ? 'Cu' : 'Cu²⁺', 32);
    const bob = 3 * Math.sin(u * 4);
    electron(c, ex - dh + bob * take, Z - dv, 13); electron(c, ex + dh - bob * take, Z + dv, 13);
    fade(c, ph(p, 0.04, 0.1) * (1 - ph(p, 0.56, 0.62)), () => {
      fitText(c, tr('2 個電子', '2 electrons'), 480 + sh, 178, 24, b, 200);
      fat(c, zx + 26, 153, zx - 30, 153, ZN, 6); fat(c, cx - 62, 153, cx + 66, 153, CU, 9);
      fitText(c, tr('拉力小', 'Weak pull'), zx, 126, 24, w, 200); fitText(c, tr('拉力大', 'Strong pull'), cx, 126, 24, w, 200);
    });
    fade(c, ph(p, 0.68, 0.76), () => {
      fitText(c, tr('沒搶到，仍是 Zn²⁺', 'Loses: still Zn²⁺'), 240, 126, 24, w, 330);
      fitText(c, tr('搶到電子，變成 Cu', 'Wins electrons: becomes Cu'), 740, 126, 24, y, 350);
    });
    const card = (x, col, eq, E, a) => {
      box(c, x - 180, 314, 360, 92, col, '#13352e', 12, 2.5);
      fitText(c, eq, x, 338, 26, w, 330);
      fade(c, a, () => fitText(c, E, x, 379, 30, col, 330));
    };
    fade(c, ph(p, 0.1, 0.18), () => {
      card(240, ZN, 'Zn²⁺ + 2e⁻ → Zn', 'E° = −0.76 V', ph(p, 0.72, 0.8));
      card(720, CU, 'Cu²⁺ + 2e⁻ → Cu', 'E° = +0.34 V', ph(p, 0.72, 0.8));
      fitText(c, tr('兩個都寫成「得到電子」的還原半反應', 'Both are written as reductions (gaining electrons)'), 480, 435, 24, d, 860);
    });
    frame(c, tr('Zn²⁺ 和 Cu²⁺ 拔河搶電子', 'Zn²⁺ and Cu²⁺ in a tug of war for electrons'),
      tr('標準還原電位 E° 越大，越搶得到電子', 'The larger the reduction potential E°, the stronger the pull'), ph(p, 0.78, 0.86));
  }

  /* 標準氫電極的鉑片＋玻璃罩（右杯） */
  function hydrogen(c) {
    line(c, RX, 172, RX, 332, '#c9d6d0', 4);
    plate(c, RX - 20, 330, 40, 62, PT);
    c.save(); c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 2.6; c.fillStyle = 'rgba(214,240,250,0.13)'; c.lineJoin = 'round';
    const L = [[-26, 372], [-26, 340], [-15, 316], [-15, 170]], R1 = [[15, 170], [15, 186], [72, 186]], R2 = [[72, 204], [15, 204], [15, 316], [26, 340], [26, 372]];
    const run = (P, first) => P.forEach(([x, z], i) => i || !first ? c.lineTo(RX + x, z) : c.moveTo(RX + x, z));
    c.beginPath(); run(L, true); run(R1); run(R2); c.closePath(); c.fill();
    c.beginPath(); run(L, true); run(R1); run(R2, true); c.stroke(); c.restore();
    box(c, RX - 17, 162, 34, 12, '#8a6a3c', '#b98d55', 3, 1.5);
  }
  /* 3. 氫電極當零點：先接鋅、再換銅 */
  function s3(c, p, u) {
    const A = 1 - ph(p, 0.5, 0.55), B = ph(p, 0.55, 0.61), zn = p < 0.55, a = zn ? A : B;
    const on = zn ? ph(p, 0.18, 0.25) * A : ph(p, 0.62, 0.68);
    const M = zn ? ZN : CU;
    wire(c, [[LX, 172], [LX, WZ], [RX, WZ], [RX, 172]]);
    fade(c, a, () => half(c, 335, zn ? PALE : BLUE, zn ? 0.3 : 0.5, () => plate(c, LX - 20, 165, 40, 230, M)));
    half(c, 625, PALE, 0.25, () => hydrogen(c));
    bubbles(c, RX - 34, 384, 303, u, 5, 5); bubbles(c, RX + 32, 384, 303, u + 0.7, 5, 4);
    for (let i = 0; i < 3; i++) dot(c, lerp(772, RX + 6, (u * 0.5 + i / 3) % 1), 195, rgba(w, 0.8), 3.5);
    for (let i = 0; i < 4; i++) dot(c, RX + 7, lerp(200, 320, (u * 0.5 + i / 4) % 1), rgba(w, 0.8), 3.5);
    fade(c, a, () => bridge(c));
    fade(c, on, () => {
      bridgeIons(c, u, zn);
      if (zn) ions(c, u, 309, 363, 28, ZN, 'Zn²⁺', true); else ions(c, u, 309, 363, 28, CUI, 'Cu²⁺', false, [CU, 'Cu']);
      ions(c, u, 650, 592, 22, o, 'H⁺', !zn);
      flow(c, zn ? PATH : PATH.slice().reverse(), u, 13, 0.09);
      [[288, 376], [584, 672]].forEach(([s, z]) => zn ? vec(c, s, 84, z, 84, b, 4) : vec(c, z, 84, s, 84, b, 4));
      fitText(c, tr('電子', 'Electrons'), 332, 138, 22, b, 110);
    });
    meter(c, (zn ? 0.76 : 0.34) * on, zn);
    fade(c, a, () => fitText(c, tr('鹽橋', 'Salt bridge'), 480, 159, 22, w, 160));
    /* 右側：標準條件 */
    chip(c, tr('標準氫電極', 'Hydrogen electrode'), 834, 92, y, 22, 190);
    fade(c, ph(p, 0.05, 0.12), () => fitText(c, tr('定為 0.00 V', 'Set at 0.00 V'), 834, 134, 26, y, 220));
    fade(c, on, () => fitText(c, zn ? '2H⁺ + 2e⁻ → H₂' : 'H₂ → 2H⁺ + 2e⁻', 838, 170, 22, zn ? g : o, 200));
    vec(c, 808, 195, 780, 195, w, 3); fitText(c, 'H₂ 1 atm', 818, 204, 22, w, 120, 'left');
    fitText(c, '25°C', 796, 300, 22, w, 140, 'left');
    lead(c, tr('鉑片', 'Platinum'), 350, 724, false); lead(c, 'H⁺ 1 M', 400, 736, false);
    /* 左側：待測半電池 */
    fade(c, a, () => {
      lead(c, zn ? tr('鋅片', 'Zinc') : tr('銅片', 'Copper'), 262, 236, true); lead(c, zn ? 'Zn²⁺ 1 M' : 'Cu²⁺ 1 M', 325, 222, true);
    });
    fade(c, on, () => {
      chip(c, zn ? tr('陽極（－）', 'Anode (−)') : tr('陰極（＋）', 'Cathode (+)'), 128, 105, zn ? o : g, 24);
      fitText(c, zn ? tr('鋅給出電子', 'Zinc gives electrons') : tr('Cu²⁺ 得到電子', 'Cu²⁺ gains electrons'), 122, 150, 24, w, 206);
      fitText(c, zn ? 'Zn → Zn²⁺ + 2e⁻' : 'Cu²⁺ + 2e⁻ → Cu', 128, 188, 24, zn ? o : g, 220);
    });
    fade(c, zn ? ph(p, 0.32, 0.38) * A : ph(p, 0.74, 0.8), () => {
      box(c, 18, 358, 176, 84, M, '#13352e', 10, 2.5);
      fitText(c, zn ? 'E°(Zn²⁺/Zn)' : 'E°(Cu²⁺/Cu)', 106, 381, 22, w, 164); fitText(c, zn ? '−0.76 V' : '+0.34 V', 106, 417, 28, y, 164);
    });
    frame(c, tr('用標準氫電極當零點來比較', 'Compare everything with hydrogen, set at zero'),
      zn ? tr('電子由鋅流向氫電極，所以鋅比 0 低：−0.76 V', 'Electrons leave zinc, so zinc is below zero: −0.76 V')
        : tr('電子改由氫電極流向銅，所以銅比 0 高：+0.34 V', 'Electrons now flow to copper, so it is above zero: +0.34 V'),
      zn ? ph(p, 0.32, 0.4) * A : ph(p, 0.74, 0.82));
  }

  /* 4. 電位表 */
  const TAB = [['F₂ / F⁻', '+2.87'], ['Cl₂ / Cl⁻', '+1.36'], ['Ag⁺ / Ag', '+0.80'], ['Cu²⁺ / Cu', '+0.34'], ['H⁺ / H₂', '0.00'], ['Fe²⁺ / Fe', '−0.44'], ['Zn²⁺ / Zn', '−0.76'], ['Li⁺ / Li', '−3.04']];
  function s4(c, p, u) {
    [306, 654].forEach(x => { wire(c, [[x, 80], [x, 450]], '#6d5a3c', 13); wire(c, [[x, 80], [x, 450]], '#b98d55', 7); });
    const up = ph(p, 0.42, 0.5), dn = ph(p, 0.6, 0.68);
    TAB.forEach(([s, E], i) => {
      const z = 98 + i * 47.5, ord = i === 4 ? 0 : i < 4 ? 4 - i : i, t = 0.03 + ord * 0.045, a = ph(p, t, t + 0.05), H = i === 4;
      const col = H ? y : i < 4 ? W5.mix('#33524a', o, (4 - i) / 4) : W5.mix('#33524a', b, (i - 4) / 3);
      fade(c, a, () => {
        const pulse = Math.max(0, Math.sin(u * 2 - (7 - i) * 0.55));
        box(c, 312, z - 20, 336, 40, col, H ? '#3b4320' : '#13352e', 7, H ? 3.5 : 2.5);
        const hi = i < 2 ? up : i > 5 ? dn : 0;
        fade(c, 0.4 * hi * pulse, () => box(c, 312, z - 20, 336, 40, null, i < 2 ? o : b, 7));
        fitText(c, s, 336, z + 1, 26, H ? y : w, 170, 'left'); fitText(c, E + ' V', 628, z + 1, 26, H ? y : w, 130, 'right');
      });
    });
    fade(c, up, () => {
      fitText(c, tr('越上面', 'Higher up'), 150, 100, 28, o, 260);
      fitText(c, tr('越容易得到電子', 'gains electrons easily'), 150, 140, 24, w, 268);
      fitText(c, tr('（氧化力強）', '(strong oxidizing agent)'), 150, 176, 24, w, 268);
      fat(c, 150, 400, 150, 206, o, 12);
      flow(c, [[186, 400], [186, 212]], u, 5, 0.2);
    });
    fade(c, dn, () => {
      fat(c, 810, 96, 810, 296, b, 12);
      [0, 1, 2].forEach(i => { const q = (u * 0.35 + i / 3) % 1; fade(c, Math.min(1, (1 - q) * 3, q * 5), () => electron(c, 838 + 70 * q, 270 - 40 * q - i * 56, 9)); });
      fitText(c, tr('越下面的金屬', 'Metals lower down'), 810, 334, 28, b, 260);
      fitText(c, tr('越容易給出電子', 'give electrons easily'), 810, 374, 24, w, 268);
      fitText(c, tr('（還原力強）', '(strong reducing agent)'), 810, 410, 24, w, 268);
    });
    fade(c, ph(p, 0.36, 0.42), () => fitText(c, tr('間距未按比例', 'Not to scale'), 150, 436, 22, d, 260));
    frame(c, tr('標準還原電位表：排成一座梯子', 'Standard reduction potentials as a ladder'),
      tr('越高越想要電子，越低越容易交出電子', 'Higher: wants electrons more. Lower: gives them up more easily'), ph(p, 0.74, 0.84));
  }

  /* 5. 算電壓：高低差（150 px = 1 V） */
  const LV = E => 238 - E * 150;
  function s5(c, p, u) {
    const two = ph(p, 0.44, 0.52), f1 = ph(p, 0.12, 0.2), zA = LV(0.80), zC = LV(0.34), zZ = LV(-0.76);
    const shelf = (z, col, s, E, role, rc, a) => fade(c, a, () => {
      box(c, 60, z - 4, 430, 9, null, col, 3);
      fitText(c, s, 72, z - 20, 24, w, 110, 'left'); fitText(c, E, 180, z - 20, 24, y, 100, 'left');
      if (role) fitText(c, role, 258, z - 20, 22, rc, 100, 'left');
    });
    vec(c, 44, 440, 44, 78, d, 4);
    line(c, 60, 238, 490, 238, d, 2, true); fitText(c, '0.00 V', 190, 221, 22, d, 90, 'left');
    const an = tr('陽極', 'Anode'), ca = tr('陰極', 'Cathode');
    shelf(zZ, ZN, 'Zn²⁺/Zn', '−0.76', two < 0.5 ? an : '', o, ph(p, 0.02, 0.08) * (1 - 0.6 * two));
    shelf(zC, CU, 'Cu²⁺/Cu', '+0.34', two < 0.5 ? ca : an, two < 0.5 ? g : o, ph(p, 0.02, 0.08));
    shelf(zA, AG, 'Ag⁺/Ag', '+0.80', ca, g, two);
    const gap = (x, z0, z1, a) => fade(c, a, () => { const m = (z0 + z1) / 2; vec(c, x, m, x, z0 - 7, y, 4); vec(c, x, m, x, z1 + 7, y, 4); });
    /* 電子由低的一端往高的一端 */
    fade(c, f1 * (1 - two), () => flow(c, [[374, zZ - 14], [374, zC + 14]], u, 4, 0.22));
    fade(c, two, () => flow(c, [[374, zC - 14], [374, zA + 14]], u, 2, 0.4));
    gap(402, zZ, zC, ph(p, 0.2, 0.28) * (1 - two)); fade(c, ph(p, 0.32, 0.38) * (1 - two), () => fitText(c, '1.10 V', 414, 292, 26, y, 100, 'left'));
    gap(402, zC, zA, two); fade(c, ph(p, 0.54, 0.6), () => fitText(c, '0.46 V', 414, (zC + zA) / 2, 26, y, 100, 'left'));
    fade(c, f1, () => fitText(c, tr('電子由 E° 低的一端流向高的一端', 'Electrons flow from low E° to high E°'), 280, 425, 24, b, 430));
    /* 右側算式 */
    const X = 724;
    fade(c, ph(p, 0.08, 0.14), () => fitText(c, tr('E°電池 = E°(陰極) − E°(陽極)', 'E°cell = E°(cathode) − E°(anode)'), X, 98, 26, w, 410));
    fade(c, ph(p, 0.22, 0.3) * (1 - 0.35 * two), () => {
      box(c, X - 205, 126, 410, 92, ZN, '#13352e', 12, 2.5);
      fitText(c, tr('鋅銅電池', 'Zinc–copper cell'), X, 149, 24, d, 380);
      fitText(c, '0.34 − (−0.76) = ' + (p > 0.32 ? '1.10 V' : '?'), X, 190, 30, y, 390);
    });
    fade(c, two, () => {
      box(c, X - 205, 230, 410, 92, AG, '#13352e', 12, 2.5);
      fitText(c, tr('銅銀電池', 'Copper–silver cell'), X, 253, 24, d, 380);
      fitText(c, '0.80 − 0.34 = ' + (p > 0.55 ? '0.46 V' : '?'), X, 294, 30, y, 390);
    });
    fade(c, ph(p, 0.64, 0.7), () => {
      box(c, X - 205, 334, 410, 118, k, '#13352e', 12, 2.5);
      const m2 = ph(p, 0.7, 0.75);
      fitText(c, m2 < 0.5 ? 'Ag⁺ + e⁻ → Ag' : '2Ag⁺ + 2e⁻ → 2Ag', X, 358, 26, w, 390);
      fade(c, ph(p, 0.75, 0.8), () => {
        fitText(c, tr('係數乘 2，E° 不乘 2', 'Coefficients ×2, but E° is not'), X, 393, 24, k, 390);
        fitText(c, tr('仍是 +0.80 V', 'Still +0.80 V'), X - 85, 429, 26, y, 210);
        fitText(c, '1.60 V', X + 110, 429, 26, d, 120); line(c, X + 62, 438, X + 158, 420, k, 4);
      });
    });
    frame(c, tr('電池電壓就是兩端的高低差', 'Cell voltage is the height difference'),
      p < 0.64 ? tr('高的當陰極，低的當陽極，相減就是電壓', 'Higher is the cathode, lower the anode: subtract')
        : tr('E° 看的是搶電子的能力，和寫幾倍無關', 'E° measures the pull on electrons, not how many you write'),
      p < 0.64 ? ph(p, 0.34, 0.42) : ph(p, 0.78, 0.86));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('cell', (c, {n, p, u}) => S[n - 1](c, p, u), [11, 10, 12, 10, 12]);
})();
