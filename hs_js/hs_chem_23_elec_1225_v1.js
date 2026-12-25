/* hs_chem_23：電解，用電逼反應發生（五步；純函式，p 為該步進度）
   全程固定：陽極（接電源正極）在左、陰極（接電源負極）在右。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, wire, along, flow, source, plate, bubbles, frame, mount} = C23;
  const CARBON = '#66757c', PT = '#dfe5ea', CU = '#c9683f', CUI = '#5c9df0', CLEAR = '#a8cede', BLUE = '#2878e6';
  const CL = '#cfe04a', IOD = '#c08a2e', NA = '#ffb27a', OXY = '#ec7468', HYD = '#eef4f2';
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

  /* 直筒燒杯（不畫尖嘴，兩側才放得下說明） */
  const beaker = (c, cx, base, wd, ht, level, liq, al, inner) => ChemGlass.beaker(c, {x: cx, y: base, w: wd, h: ht, level,
    col: [1, 3, 5].map(i => parseInt(liq.slice(i, i + 2), 16)).join(','), colA: al, ticks: false, spout: false, inner});
  /* 只在液體範圍內上色：液面橢圓中心 z0、杯底橢圓中心 z1 */
  function inBath(c, cx, rx, z0, z1, ry, f) {
    c.save(); c.beginPath(); c.ellipse(cx, z0, rx, ry, 0, Math.PI, TAU); c.lineTo(cx + rx, z1); c.ellipse(cx, z1, rx, ry, 0, 0, Math.PI); c.closePath(); c.clip(); f(); c.restore();
  }
  /* 正負號小球（橘＋、粉紅－） */
  function sign(c, x, z, plus, r = 11) {
    dot(c, x, z, plus ? o : k, r);
    line(c, x - r * 0.55, z, x + r * 0.55, z, '#0d201a', 3); if (plus) line(c, x, z - r * 0.55, x, z + r * 0.55, '#0d201a', 3);
  }
  /* 先墊底再畫球，透過液體也清楚 */
  const ion = (c, x, z, r, col, lab) => ball(c, x, z, r, col, lab, 22);
  /* 電極、玻璃內的東西：先畫一次，液體後再淡淡畫一次 */
  const inLiquid = (c, cx, base, wd, ht, level, liq, al, body) => { body(); beaker(c, cx, base, wd, ht, level, liq, al, () => fade(c, 0.8, body)); };

  /* ── 大燒杯（第 1、5 步）：電極 x＝320／640，電源在上方中央 ── */
  const AX = 320, KX = 640, WZ = 100;
  const UPA = [[AX, 400], [AX, WZ], [400, WZ]], DNK = [[560, WZ], [KX, WZ], [KX, 400]];
  function rig(c, u, on, liq, al, body) {
    wire(c, [[AX, 200], [AX, WZ], [405, WZ]]); wire(c, [[555, WZ], [KX, WZ], [KX, 200]]);
    inLiquid(c, 480, 450, 420, 230, 0.72, liq, al, () => {
      plate(c, AX - 17, 185, 34, 222, CARBON); plate(c, KX - 17, 185, 34, 222, CARBON);
      if (body) body();
    });
    fade(c, on, () => { flow(c, UPA, u, 9, 0.12); flow(c, DNK, u, 9, 0.12); });
    source(c, 480, WZ, true, tr('直流電源', 'DC'), 160, 54);
  }
  const heads = (c, p, a1, a2, LXc, RXc, m) => {
    fade(c, ph(p, a1, a1 + 0.07), () => { chip(c, tr('陽極（＋）', 'Anode (+)'), LXc, 98, o, 24); fitText(c, tr('氧化：失去電子', 'Oxidation: loses e⁻'), LXc, 140, 22, w, m); });
    fade(c, ph(p, a2, a2 + 0.07), () => { chip(c, tr('陰極（－）', 'Cathode (−)'), RXc, 98, g, 24); fitText(c, tr('還原：得到電子', 'Reduction: gains e⁻'), RXc, 140, 22, w, m); });
  };

  /* 1. 電源決定誰是陽極、誰是陰極 */
  function s1(c, p, u) {
    const on = ph(p, 0.14, 0.2), io = ph(p, 0.42, 0.5);
    rig(c, u, on, CLEAR, 0.3);
    fade(c, io, () => {
      /* 離子游到電極，在那裡交出／收下電子 */
      [[278, 0], [345, 0.5]].forEach(([z, f], i) => {
        const q = (u * 0.2 + f) % 1, m = W5.ease(clamp(q / 0.62)), e = W5.ease(clamp((q - 0.66) / 0.16)), a = Math.min(1, q / 0.08, (1 - q) / 0.1);
        fade(c, a, () => {
          const nx = lerp(585, AX + 45, m), px = lerp(375, KX - 45, m), Z = z + 33;
          ion(c, nx, z, 21, e > 0.9 ? '#b9c7c1' : k, ''); if (e < 0.9) line(c, nx - 9, z, nx + 9, z, '#0d201a', 4);
          ion(c, px, Z, 21, e > 0.9 ? '#b9c7c1' : o, ''); if (e < 0.9) { line(c, px - 9, Z, px + 9, Z, '#0d201a', 4); line(c, px, Z - 9, px, Z + 9, '#0d201a', 4); }
          if (e > 0 && e < 1) { electron(c, lerp(nx - 16, AX, e), z, 10); electron(c, lerp(KX, px + 16, e), Z, 10); }
        });
      });
    });
    fade(c, on, () => {
      vec(c, 334, 70, 394, 70, b, 4); vec(c, 566, 70, 626, 70, b, 4);
    });
    fade(c, on, () => fitText(c, tr('藍色小球＝電子', 'Blue dots = electrons'), 480, 154, 22, b, 260));
    fade(c, 1 - ph(p, 0.1, 0.14), () => fitText(c, tr('兩根惰性電極（石墨）', 'Two inert electrodes (graphite)'), 480, 154, 22, w, 290));
    heads(c, p, 0.2, 0.3, 132, 828, 236);
    fade(c, ph(p, 0.22, 0.29), () => {
      fitText(c, tr('接電源正極', 'Joined to the + end'), 132, 190, 22, o, 226);
      fitText(c, tr('電子被抽走，', 'Electrons are pulled'), 132, 232, 22, b, 226); fitText(c, tr('流回電源正極', 'back to the supply'), 132, 262, 22, b, 226);
    });
    fade(c, ph(p, 0.32, 0.39), () => {
      fitText(c, tr('接電源負極', 'Joined to the − end'), 828, 190, 22, g, 226);
      fitText(c, tr('電源負極', 'Electrons pushed in'), 828, 232, 22, b, 226); fitText(c, tr('送來電子', 'from the supply'), 828, 262, 22, b, 226);
    });
    fade(c, ph(p, 0.52, 0.6), () => {
      sign(c, 132, 326, false, 17); fitText(c, tr('陰離子往陽極', 'Anions go to anode'), 132, 364, 22, k, 226); vec(c, 186, 400, 78, 400, k, 5);
      sign(c, 828, 326, true, 17); fitText(c, tr('陽離子往陰極', 'Cations go to cathode'), 828, 364, 22, o, 226); vec(c, 774, 400, 882, 400, o, 5);
    });
    frame(c, tr('電源接哪一端，決定誰是陽極', 'The power supply decides which electrode is the anode'),
      tr('接正極的是陽極（氧化），接負極的是陰極（還原）', 'Joined to +: anode (oxidation). Joined to −: cathode (reduction).'), ph(p, 0.7, 0.8));
  }

  /* ── 粒子放大圖：bar 是電極；座標 dx＝離電極表面的距離，左右各自鏡射 ──
     atom: [元素, 反應前 dx, dz, 帶電, 反應後 dx, dz, 帶電]；帶電 '+'／'-'／'' */
  const RX = {
    acidA: {e: [[50, 40], [50, 62], [50, 138], [50, 160]], a: [
      ['O', 68, 50, '', 84, 100, ''], ['H', 88, 31, '', 190, 28, '+'], ['H', 88, 69, '', 212, 74, '+'],
      ['O', 68, 150, '', 113, 100, ''], ['H', 88, 131, '', 212, 126, '+'], ['H', 88, 169, '', 190, 172, '+']]},
    acidK: {e: [[36, 34], [36, 76], [36, 124], [36, 166]], a: [
      ['H', 40, 34, '+', 120, 56, ''], ['H', 40, 76, '+', 142, 56, ''], ['H', 40, 124, '+', 120, 144, ''], ['H', 40, 166, '+', 142, 144, '']]},
    baseA: {e: [[34, 28], [34, 76], [34, 124], [34, 172]], a: [
      ['O', 50, 28, '-', 175, 46, ''], ['H', 76, 28, '', 195, 27, ''], ['O', 50, 76, '-', 84, 100, ''], ['H', 76, 76, '', 195, 65, ''],
      ['O', 50, 124, '-', 113, 100, ''], ['H', 76, 124, '', 195, 135, ''], ['O', 50, 172, '-', 175, 154, ''], ['H', 76, 172, '', 195, 173, '']]},
    baseK: {e: [[36, 62], [36, 138]], a: [
      ['O', 62, 50, '', 172, 50, '-'], ['H', 40, 66, '', 92, 100, ''], ['H', 86, 38, '', 198, 50, ''],
      ['O', 62, 150, '', 172, 150, '-'], ['H', 40, 134, '', 114, 100, ''], ['H', 86, 162, '', 198, 150, '']]}
  };
  function micro(c, X, Z, wd, ht, left, R, q) {
    const bar = 30, sx = v => left ? X + bar + v : X + wd - bar - v, bx = left ? X + bar / 2 : X + wd - bar / 2;
    const come = W5.ease(clamp(q / 0.26)), e = W5.ease(clamp((q - 0.3) / 0.2)), go = W5.ease(clamp((q - 0.52) / 0.22));
    const a = Math.min(1, q / 0.06, (1 - q) / 0.06);
    c.save(); W5.rr(c, X, Z, wd, ht, 12); c.fillStyle = '#1b4650'; c.fill(); c.clip();
    plate(c, bx - bar / 2, Z - 2, bar, ht + 4, PT);
    fade(c, a, () => {
      const pos = A => [sx(lerp(A[1] + 90 * (1 - come), A[4], go)), Z + lerp(A[2], A[5], go) + 2 * Math.sin(q * 40 + A[2])];
      R.a.forEach(A => {
        const P = pos(A), ch = e > 0.85 ? A[6] : A[3], O = A[0] === 'O';
        if (ch === '+') sign(c, P[0], P[1], true, 15);
        else ball(c, P[0], P[1], O ? 18 : 13, O ? OXY : HYD, A[0], 22);
      });
      R.a.forEach(A => { const P = pos(A); if ((A[3] === '-' && e < 0.85) || (A[6] === '-' && go > 0.6)) sign(c, P[0] + (left ? -14 : 14), P[1] - 15, false, 9); });
      if (e > 0 && e < 1) R.e.forEach(E => {
        const pts = [[sx(E[0]), Z + E[1]], [bx, Z + E[1]], [bx, Z - 14]];
        const Q = along(left ? pts : pts.slice().reverse(), e); electron(c, Q[0], Q[1], 9);
      });
    });
    c.restore(); box(c, X, Z, wd, ht, left ? o : g, null, 12, 2.5);
  }

  /* ── 倒立集氣管裝置（第 2、3 步）── */
  const TA = 415, TK = 545, TT = 178, TM = 366, TW = 60;
  const LA = [[TA, 350], [TA, 392], [350, 392], [350, 96], [402, 96]], LK = [[558, 96], [610, 96], [610, 392], [TK, 392], [TK, 350]];
  function tube(c, x, gas, liq, name) {
    const x0 = x - TW / 2, r = 24;
    const shape = () => { c.beginPath(); c.moveTo(x0, TM); c.lineTo(x0, TT + r); c.arcTo(x0, TT, x0 + r, TT, r); c.lineTo(x0 + TW - r, TT); c.arcTo(x0 + TW, TT, x0 + TW, TT + r, r); c.lineTo(x0 + TW, TM); };
    c.save(); shape(); c.closePath(); c.clip();
    c.fillStyle = rgba(liq, 0.34); c.fillRect(x0, TT + gas, TW, TM - TT);
    c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(x0, TT, TW, gas);
    if (gas > 1) { c.beginPath(); c.ellipse(x, TT + gas, TW / 2, 5, 0, 0, TAU); c.fillStyle = rgba(liq, 0.55); c.fill(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 1.8; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x0 + 6, TT + 22, 4, TM - TT - 34);
    c.restore();
    for (let i = 1; i <= 5; i++) line(c, x0 + TW - 12, TT + i * 25, x0 + TW - 1, TT + i * 25, rgba(w, 0.6), 1.6);
    c.save(); shape(); c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 3; c.stroke(); c.restore();
    if (gas > 34) fitText(c, name, x - 5, TT + gas / 2 + 2, 24, w, 44);
  }
  function water(c, u, grow, on, liq) {
    inLiquid(c, 480, 452, 330, 190, 0.8, liq, 0.24, () => {
      wire(c, LA.slice(0, 4), '#c9d6d0', 5); wire(c, LK.slice(1), '#c9d6d0', 5);
      plate(c, TA - 9, 292, 18, 66, PT); plate(c, TK - 9, 292, 18, 66, PT);
      tube(c, TA, 50 * grow, liq, 'O₂'); tube(c, TK, 100 * grow, liq, 'H₂');
      fade(c, on, () => {
        bubbles(c, TA, 345, TT + 50 * grow + 8, u, 6, 17); bubbles(c, TK, 345, TT + 100 * grow + 8, u, 12, 19);
        /* 溶液裡的離子：＋往右（陰極）、－往左（陽極） */
        for (let i = 0; i < 4; i++) { const q = (u * 0.13 + i / 4) % 1, a = Math.min(1, q / 0.1, (1 - q) / 0.1); fade(c, a, () => { sign(c, lerp(390, 580, q), 412, true, 9); sign(c, lerp(570, 380, q), 434, false, 9); }); }
      });
    });
    wire(c, [[350, 280], [350, 96], [405, 96]]); wire(c, [[555, 96], [610, 96], [610, 280]]);
    fade(c, on, () => { flow(c, LA, u, 10, 0.1, 8); flow(c, LK, u, 10, 0.1, 8); });
    source(c, 480, 96, true, tr('電源', 'DC'), 156, 50);
  }
  /* 從 a 開始循環，最後停在「產物已離開」的畫面 */
  const cyc = (p, a, m) => { const v = clamp((p - a) / (1 - a)) * (m - 0.12); return v % 1; };
  function waterStep(c, p, u, base) {
    const on = ph(p, 0.05, 0.1), grow = clamp((p - 0.08) / 0.84);
    water(c, u, grow, on, base ? '#a9c8e6' : CLEAR);
    heads(c, p, 0.1, 0.18, 158, 802, 272);
    fade(c, ph(p, 0.12, 0.19), () => { fitText(c, base ? '4OH⁻ → O₂ + 2H₂O + 4e⁻' : '2H₂O → O₂ + 4H⁺ + 4e⁻', 158, 176, 24, o, 278); micro(c, 22, 200, 272, 200, true, base ? RX.baseA : RX.acidA, cyc(p, 0.14, 2)); });
    fade(c, ph(p, 0.2, 0.27), () => { fitText(c, base ? '2H₂O + 2e⁻ → H₂ + 2OH⁻' : '2H⁺ + 2e⁻ → H₂', 802, 176, 24, g, 278); micro(c, 666, 200, 272, 200, false, base ? RX.baseK : RX.acidK, cyc(p, 0.22, 2)); });
    fade(c, ph(p, 0.5, 0.58), () => {
      fitText(c, base ? tr('酸：', 'Acid: ') + '2H₂O → O₂ + 4H⁺ + 4e⁻' : tr('交出 4 個電子 → 1 個 O₂', '4 electrons out → 1 O₂'), 158, 428, 22, base ? d : w, 300);
      fitText(c, base ? tr('酸：', 'Acid: ') + '2H⁺ + 2e⁻ → H₂' : tr('收下 4 個電子 → 2 個 H₂', '4 electrons in → 2 H₂'), 802, 428, 22, base ? d : w, 280);
    });
    fade(c, ph(p, 0.62, 0.7), () => fitText(c, 'H₂ : O₂ = 2 : 1', 480, 148, 24, y, 230));
  }
  const s2 = (c, p, u) => {
    waterStep(c, p, u, false);
    frame(c, tr('酸中電解水（稀 H₂SO₄）', 'Electrolysis of water in acid (dilute H₂SO₄)'),
      tr('電子數一樣多，所以氣體體積 H₂：O₂ ＝ 2：1', 'Same number of electrons, so gas volumes are H₂ : O₂ = 2 : 1'), ph(p, 0.7, 0.8));
  };
  const s3 = (c, p, u) => {
    waterStep(c, p, u, true);
    frame(c, tr('鹼中電解水（稀 NaOH）', 'Electrolysis of water in base (dilute NaOH)'),
      tr('總反應都是 2H₂O → 2H₂ + O₂，只是半反應寫法不同', 'Overall still 2H₂O → 2H₂ + O₂; only the half-reactions differ'), ph(p, 0.7, 0.8));
  };

  /* 一列候選：win 亮起、輸的變暗 */
  function runner(c, x, z, wd, name, val, win, q, col) {
    const a = win ? 1 : 1 - 0.45 * q;
    fade(c, a, () => {
      box(c, x - wd / 2, z - 18, wd, 36, win && q > 0.5 ? col : rgba(d, 0.55), win ? W5.mix('#13352e', col, 0.28 * q) : '#13352e', 9, win && q > 0.5 ? 3 : 1.5);
      fitText(c, name, x - wd / 2 + 12, z + 1, 22, w, 90, 'left'); fitText(c, val, x + wd / 2 - 10, z + 1, 22, win && q > 0.5 ? col : w, wd - 84, 'right');
    });
  }
  /* ── 小燒杯（第 4 步）── */
  function mini(c, cx, u, on, liq, al, name, body) {
    const a = cx - 88, z = cx + 88;
    wire(c, [[a, 170], [a, 98], [cx - 50, 98]]); wire(c, [[cx + 50, 98], [z, 98], [z, 170]]);
    inLiquid(c, cx, 322, 256, 168, 0.76, liq, al, () => { plate(c, a - 12, 140, 24, 155, CARBON); plate(c, z - 12, 140, 24, 155, CARBON); body(a, z); });
    fade(c, on, () => { flow(c, [[a, 285], [a, 98], [cx - 55, 98]], u, 6, 0.14, 8); flow(c, [[cx + 55, 98], [z, 98], [z, 285]], u, 6, 0.14, 8); });
    source(c, cx, 98, true, '', 112, 42);
    fitText(c, name, cx, 140, 24, y, 140);
    fitText(c, tr('陽極', 'Anode'), cx - 176, 180, 22, o, 88); fitText(c, tr('陰極', 'Cathode'), cx + 178, 180, 22, g, 92);
  }

  /* 4. 誰先反應：CuSO₄ 對照 KI */
  function s4(c, p, u) {
    const L = 245, R = 715, on = ph(p, 0.05, 0.1), q = clamp((p - 0.1) / 0.85), kin = ph(p, 0.46, 0.53), q2 = clamp((p - 0.54) / 0.42);
    mini(c, L, u, on, BLUE, lerp(0.5, 0.34, q), 'CuSO₄', (a, z) => {
      for (let i = 0; i < 120; i++) {
        const s = clamp((q - rnd(i) * 0.7) / 0.3), sd = i % 3;
        if (s) dot(c, z + (sd ? (sd === 1 ? -1 : 1) * (12 + 3 * rnd(i + 9)) : (rnd(i + 30) - 0.5) * 24), 206 + rnd(i + 60) * 90, i % 2 ? CU : '#a84f2e', s * (3 + 3 * rnd(i + 90)));
      }
      fade(c, on, () => {
        bubbles(c, a - 4, 285, 206, u, 9, 18);
        const v = (u * 0.26) % 1, m = W5.ease(clamp(v / 0.75)), done = v > 0.8;
        fade(c, Math.min(1, v / 0.1, (1 - v) / 0.12), () => ion(c, lerp(L - 2, z - 36, m), 224, 24, done ? CU : CUI, done ? 'Cu' : 'Cu²⁺'));
        ion(c, a + 56 + 4 * Math.sin(u * 1.4), 274 + 3 * Math.cos(u * 1.9), 29, k, 'SO₄²⁻');
      });
    });
    const c1 = ph(p, 0.22, 0.3), c2 = ph(p, 0.34, 0.42);
    fade(c, ph(p, 0.12, 0.18), () => { runner(c, L + 113, 355, 210, 'Cu²⁺', '+0.34 V', true, c1, g); runner(c, L + 113, 396, 210, 'H₂O', '−0.83 V', false, c1, g); });
    fade(c, c1, () => fitText(c, tr('析出紅褐色 Cu', 'Red-brown Cu forms'), L + 113, 434, 22, g, 212));
    fade(c, ph(p, 0.26, 0.32), () => { runner(c, L - 113, 355, 210, 'H₂O', '+1.23 V', true, c2, o); runner(c, L - 113, 396, 210, 'SO₄²⁻', tr('不反應', 'No reaction'), false, c2, o); });
    fade(c, c2, () => fitText(c, tr('放出 O₂', 'O₂ comes off'), L - 113, 434, 22, o, 212));

    fade(c, kin, () => {
      line(c, 480, 82, 480, 446, rgba(d, 0.4), 2, true);
      mini(c, R, u, ph(p, 0.52, 0.56), CLEAR, 0.28, 'KI', (a, z) => {
        /* I₂ 從陽極生成，黃褐色慢慢散開 */
        inBath(c, R, 126, 168, 293, 28, () => [190, 232, 274].forEach(Z => W5.glow(c, a, Z, 30 + 105 * q2, IOD, 0.6 * Math.min(1, q2 * 2.5))));
        plate(c, a - 12, 140, 24, 155, CARBON);
        fade(c, ph(p, 0.54, 0.58), () => {
          bubbles(c, z - 8, 285, 206, u, 10, 11);
          const v = (u * 0.26 + 0.3) % 1, m = W5.ease(clamp(v / 0.75)), done = v > 0.8;
          fade(c, Math.min(1, v / 0.1, (1 - v) / 0.12), () => ion(c, lerp(R + 30, a + 36, m), 226, 22, done ? IOD : k, done ? 'I₂' : 'I⁻'));
          ion(c, z - 48 + 5 * Math.sin(u * 1.4), 273 + 3 * Math.cos(u * 1.9), 22, o, 'K⁺');
        });
      });
      const c3 = ph(p, 0.66, 0.73);
      runner(c, R + 113, 355, 210, 'H₂O', '−0.83 V', true, c3, g); runner(c, R + 113, 396, 210, 'K⁺', '−2.93 V', false, c3, g);
      runner(c, R - 113, 355, 210, 'I⁻', '+0.54 V', true, c3, o); runner(c, R - 113, 396, 210, 'H₂O', '+1.23 V', false, c3, o);
      fade(c, c3, () => { fitText(c, tr('放出 H₂', 'H₂ comes off'), R + 113, 434, 22, g, 212); fitText(c, tr('生成黃褐色 I₂', 'Yellow-brown I₂'), R - 113, 434, 22, o, 212); });
    });
    frame(c, tr('惰性電極：好幾種能反應，誰先？', 'Inert electrodes: several could react, so who goes first?'),
      tr('陰極：E° 大的先得電子；陽極：E° 小的先失電子', 'Cathode: larger E° gains e⁻ first. Anode: smaller E° loses e⁻ first.'), ph(p, 0.76, 0.84));
  }

  /* 5. 濃食鹽水：超電壓讓 Cl₂ 先出來 */
  function s5(c, p, u) {
    const on = ph(p, 0.05, 0.1), gas = clamp((p - 0.1) / 0.8), over = ph(p, 0.44, 0.56), oh = ph(p, 0.2, 0.26);
    rig(c, u, on, CLEAR, 0.3, () => {
      /* 陽極：黃綠色 Cl₂ */
      inBath(c, 480, 207, 236, 395, 50, () => { W5.glow(c, AX, 270, 100, CL, 0.4 * gas); W5.glow(c, AX, 350, 90, CL, 0.28 * gas); });
      W5.glow(c, AX, 208, 46, CL, 0.55 * gas);
      plate(c, AX - 17, 185, 34, 222, CARBON);
      fade(c, on, () => {
        for (let i = 0; i < 12; i++) { const q = (u * 0.42 + i / 12) % 1, x = AX + (i % 2 ? 1 : -1) * (23 + 5 * Math.sin(i * 7 + q * 6)); dot(c, x, lerp(398, 286, q), rgba(CL, 0.8), 4 + (i % 3) * 1.6); }
        bubbles(c, KX - 24, 398, 288, u, 7, 5); bubbles(c, KX + 24, 398, 288, u + 0.7, 7, 5);
        /* Cl⁻ 往陽極 */
        const v = (u * 0.24) % 1, m = W5.ease(clamp(v / 0.78));
        fade(c, Math.min(1, v / 0.1, (1 - v) / 0.1), () => ion(c, lerp(500, AX + 58, m), 314, 22, v > 0.82 ? CL : k, v > 0.82 ? 'Cl₂' : 'Cl⁻'));
        /* Na⁺ 往陰極，但不析出 */
        const s = (u * 0.17) % 1, S = W5.ease(clamp(s / 0.8));
        fade(c, Math.min(1, s / 0.1, (1 - s) / 0.1), () => ion(c, lerp(390, 520, S), 374, 22, o, 'Na⁺'));
      });
      /* OH⁻ 在陰極生成 */
      fade(c, oh, () => { const s = (u * 0.17 + 0.35) % 1, S = W5.ease(clamp(s / 0.8)); fade(c, Math.min(1, s / 0.1, (1 - s) / 0.1), () => ion(c, lerp(KX - 48, 566, S), 374, 22, '#a7c4ff', 'OH⁻')); });
    });
    fitText(c, tr('濃 NaCl 溶液', 'Concentrated NaCl'), 480, 154, 24, y, 270);
    heads(c, p, 0.1, 0.16, 132, 828, 236);
    fade(c, ph(p, 0.14, 0.2), () => fitText(c, '2Cl⁻ → Cl₂ + 2e⁻', 132, 178, 24, CL, 236));
    fade(c, ph(p, 0.2, 0.26), () => fitText(c, '2H₂O + 2e⁻ → H₂ + 2OH⁻', 826, 178, 24, g, 250));
    /* 陽極：兩條所需電壓，O₂ 要再加超電壓 */
    fade(c, ph(p, 0.32, 0.39), () => {
      const X = 26, S = 88;
      fitText(c, 'O₂  +1.23 V', X, 224, 22, w, 226, 'left'); box(c, X, 242, 1.23 * S, 24, null, '#7fa8d8', 4);
      fitText(c, 'Cl₂  +1.36 V', X, 330, 22, CL, 226, 'left'); box(c, X, 348, 1.36 * S, 24, null, CL, 4);
      if (over > 0) {
        const x = X + 1.23 * S, wd = 0.98 * S * over;
        c.save(); c.beginPath(); c.rect(x, 242, wd, 24); c.clip(); c.fillStyle = '#7a3350'; c.fillRect(x, 242, wd, 24);
        for (let i = -2; i < 14; i++) line(c, x + i * 11, 268, x + i * 11 + 26, 240, k, 3); c.restore();
      }
      fade(c, over, () => { fitText(c, tr('還要加超電壓', '+ overpotential'), X, 288, 22, k, 226, 'left'); line(c, X + 1.36 * S, 236, X + 1.36 * S, 272, w, 3); });
      fade(c, ph(p, 0.58, 0.65), () => { fitText(c, tr('Cl₂ 反而先放出', 'So Cl₂ forms first'), 132, 400, 22, CL, 226); fitText(c, tr('（黃綠色氣體）', '(yellow-green gas)'), 132, 432, 22, CL, 226); });
    });
    const lose = ph(p, 0.3, 0.38);
    fade(c, ph(p, 0.22, 0.29), () => { runner(c, 828, 232, 220, 'H₂O', '−0.83 V', true, lose, g); runner(c, 828, 276, 220, 'Na⁺', '−2.71 V', false, lose, g); });
    fade(c, lose, () => fitText(c, tr('Na⁺ 太難還原', 'Na⁺: too hard'), 828, 316, 22, d, 226));
    fade(c, ph(p, 0.66, 0.74), () => {
      fitText(c, 'Na⁺ + OH⁻', 828, 366, 24, w, 226); vec(c, 828, 382, 828, 404, d, 4);
      fitText(c, tr('液體變 NaOH', 'Liquid: NaOH'), 828, 426, 24, y, 226);
    });
    frame(c, tr('食鹽水例外：為什麼不是 O₂？', 'The brine exception: why not O₂?'),
      tr('O₂ 需要超電壓，所以陽極放出 Cl₂；陰極放出 H₂', 'O₂ needs an overpotential, so the anode gives Cl₂; the cathode gives H₂'), ph(p, 0.76, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('elec', (c, {n, p, u}) => S[n - 1](c, p, u), [10, 11, 11, 11, 11]);
})();
