/* ==================================================================
   optics_8_maker_1212_v1.js ｜ optics_8 分頁 4「造鏡者公式與水中透鏡」
   5 步：1 造鏡者公式　2 曲率與平凸　3 泡進水中變 4 倍　4 高折射率油反轉　5 色差 f_紫 < f_紅
   依賴：W5 → M3 → OL（optics_8_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OL) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = OL.L, T = M3.T, P = M3.P, fin = M3.fin, C = OL.C, PAN = OL.PAN;

  const CY = 292;

  /* 平凸透鏡（左凸右平）輔助繪圖 */
  function planoConvex(c, x, cy, hh, hw) {
    c.save();
    c.fillStyle = C.lens; c.strokeStyle = C.lensEdge; c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(x + 4, cy - hh);
    c.lineTo(x + 4, cy + hh);
    c.quadraticCurveTo(x - hw * 2.2, cy, x + 4, cy - hh);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* ═══════════ 第 1 步：兩球面折射 → 薄透鏡造鏡者公式 ═══════════ */
  function step1(c, s) {
    OL.panels(c, true);
    const xL = 256, xF = 486, hh = 118;
    OL.axis(c, 38, 598, CY);

    /* 兩球面曲率虛線圓弧示意（C₁ 在右、C₂ 在左） */
    const Rdraw = 176;
    c.save();
    c.strokeStyle = 'rgba(255,128,64,0.34)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.arc(xL + Rdraw - 18, CY, Rdraw, Math.PI - 0.62, Math.PI + 0.62); c.stroke();
    c.strokeStyle = 'rgba(77,210,255,0.34)';
    c.beginPath(); c.arc(xL - Rdraw + 18, CY, Rdraw, -0.62, 0.62); c.stroke();
    c.restore();

    OL.thinLens(c, xL, CY, hh, 'convex', { hw: 20 });

    /* 曲率半徑標線 R₁、R₂ */
    OL.ray(c, xL + Rdraw - 18, CY, xL - 16, CY - 58, { col: COL.coral, lw: 2.2, dash: [5, 5], mid: false });
    OL.ray(c, xL - Rdraw + 18, CY, xL + 16, CY + 58, { col: C.ray2, lw: 2.2, dash: [5, 5], mid: false });
    OL.dot(c, xL + Rdraw - 18, CY, COL.coral, 'C₁', 24);
    OL.dot(c, xL - Rdraw + 18, CY, C.ray2, 'C₂', 24);
    T(c, 1, 'R₁', xL + 72, CY - 42, COL.coral, 21, 'center', true);
    T(c, 1, 'R₂', xL - 72, CY + 56, C.ray2, 21, 'center', true);

    /* 平行光經前後兩面連續偏折聚於 F */
    [-82, 82].forEach(dy => {
      const y1 = CY + dy, yMid = CY + dy * 0.90;
      OL.ray(c, 44, y1, xL - 12, y1, { col: C.ray1, lw: 3.8, pulse: s.u });
      OL.ray(c, xL - 12, y1, xL + 12, yMid, { col: COL.white, lw: 3.4, mid: false });
      const dx = xF - (xL + 12), ddy = CY - yMid;
      OL.ray(c, xL + 12, yMid, xF + dx * 0.24, CY + ddy * 0.24, { col: COL.green, lw: 3.8, pulse: s.u });
    });

    OL.dot(c, xF, CY, COL.green, 'F', -22);
    T(c, 1, L('環境 n_介', 'Medium n_M'), 102, 106, COL.dim, 21);
    T(c, 1, L('鏡片 n_鏡', 'Lens n_L'), xL, CY - hh - 18, C.ray2, 21);
    OL.dimLine(c, xL, CY + 148, xF, CY + 148, COL.yellow, 'f', { off: 20 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('光線穿過薄透鏡經歷前、後兩次球面折射，總偏折力由曲率與相對折射率決定', 'Light refracts at two spherical faces; total power depends on radii and index ratio')],
      [4.0, 99, L('造鏡者公式：1/f ＝ (n_鏡/n_介 − 1) × (1/R₁ ＋ 1/R₂)，凸面 R 取正、凹面取負', 'Lensmaker: 1/f = (n_L/n_M − 1)(1/R₁ + 1/R₂), convex R > 0, concave R < 0'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('薄透鏡造鏡者公式', 'Lensmaker equation'), x, 98, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('兩球面曲率 R₁、R₂', 'Radii R₁ and R₂'), x, 152, COL.white, 21);
    T(c, fin(s, 1, 1.4, 0.5), L('相對折射率 n_鏡 ÷ n_介', 'Index ratio n_L ÷ n_M'), x, 202, C.ray2, 21);
    T(c, fin(s, 1, 2.3, 0.5), L('1/f = (n_鏡/n_介 − 1)', '1/f = (n_L/n_M − 1)'), x, 266, COL.yellow, 21, 'center', true);
    T(c, fin(s, 1, 2.7, 0.5), '× (1/R₁ + 1/R₂)', x, 302, COL.yellow, 22, 'center', true);
    P(c, fin(s, 1, 3.8, 0.5), L('凸面 R>0，凹面 R<0', 'Convex R>0, concave <0'), x, 374, COL.green, 20);
    T(c, fin(s, 1, 4.8, 0.5), L('平面 R = ∞ → 1/R = 0', 'Flat R = ∞ → 1/R = 0'), x, 444, COL.dim, 20, 'center', true);
  }

  /* ═══════════ 第 2 步：等雙凸 vs 平凸透鏡（焦距差 2 倍） ═══════════ */
  function step2(c, s) {
    OL.panels(c, true);
    const yT = 182, yB = 402, xL = 166;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 292); c.lineTo(610, 292); c.stroke(); c.restore();

    /* 上：等雙凸 (R, R)，n = 1.5 在空氣 → f = R */
    const xF1 = 330;
    OL.axis(c, 38, 598, yT);
    OL.thinLens(c, xL, yT, 72, 'convex', { hw: 16 });
    [-46, 46].forEach(dy => {
      OL.ray(c, 44, yT + dy, xL, yT + dy, { col: C.ray1, lw: 3.5, pulse: s.u });
      OL.ray(c, xL, yT + dy, xF1 + (xF1 - xL) * 0.35, yT - dy * 0.35, { col: C.ray2, lw: 3.5, pulse: s.u });
    });
    OL.dot(c, xF1, yT, COL.yellow, 'F₁', -18);
    T(c, 1, L('等雙凸 (R₁=R, R₂=R)', 'Equiconvex (R, R)'), 46, 94, C.ray2, 21, 'left');
    OL.dimLine(c, xL, yT + 66, xF1, yT + 66, COL.yellow, 'f = R', { off: 18 });

    /* 下：平凸 (R, ∞)，n = 1.5 在空氣 → f' = 2R = 2f */
    const xF2 = 494;
    OL.axis(c, 38, 598, yB);
    planoConvex(c, xL, yB, 72, 16);
    [-46, 46].forEach(dy => {
      OL.ray(c, 44, yB + dy, xL, yB + dy, { col: C.ray1, lw: 3.5, pulse: s.u });
      OL.ray(c, xL, yB + dy, xF2 + (xF2 - xL) * 0.22, yB - dy * 0.22, { col: COL.green, lw: 3.5, pulse: s.u });
    });
    OL.dot(c, xF2, yB, COL.green, 'F₂', -18);
    T(c, 1, L('平凸透鏡 (R₁=R, R₂=∞)', 'Plano-convex (R, ∞)'), 46, 322, COL.green, 21, 'left');
    OL.dimLine(c, xL, yB + 66, xF2, yB + 66, COL.green, 'f\' = 2R = 2f', { off: 18 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('玻璃（n＝1.5）等雙凸透鏡兩面都幫忙折光：(1.5−1)(2/R) ＝ 1/R → 焦距 f ＝ R', 'Glass (n = 1.5) equiconvex bends at both faces: (1.5−1)(2/R) = 1/R → f = R')],
      [4.0, 99, L('把其中一面磨平（R₂＝∞ → 1/R₂＝0）變平凸透鏡，折光減半，焦距變 2 倍（2R）！', 'Flattening one face (R₂ = ∞) halves the bending power and doubles f to 2R!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('曲率與平凸比較', 'Curvature & plano'), x, 98, COL.yellow, 23);
    T(c, fin(s, 2, 0.5, 0.5), L('玻璃 n = 1.5（空氣中）', 'Glass n = 1.5 in air'), x, 150, COL.dim, 20);
    T(c, fin(s, 2, 1.3, 0.5), L('等雙凸：1/R + 1/R = 2/R', 'Biconvex: 1/R+1/R = 2/R'), x, 204, C.ray2, 20, 'center', true);
    T(c, fin(s, 2, 1.8, 0.5), '→ f = R', x, 240, COL.yellow, 23, 'center', true);
    T(c, fin(s, 2, 2.8, 0.5), L('平凸鏡：1/R + 0 = 1/R', 'Plano: 1/R + 0 = 1/R'), x, 300, COL.green, 20, 'center', true);
    P(c, fin(s, 2, 3.8, 0.5), 'f\' = 2R = 2f', x, 368, COL.yellow, 24, 'center', true);
    T(c, fin(s, 2, 4.8, 0.5), L('少彎一面 → 焦距變 2 倍', 'One flat face → 2x f'), x, 444, COL.white, 21);
  }

  /* ═══════════ 第 3 步：玻璃透鏡泡進水中 → 焦距變為 4 倍 ═══════════ */
  function step3(c, s) {
    OL.panels(c, true);
    const yT = 178, yB = 402, xL = 122, fAir = 108, fWat = fAir * 4;

    /* 下半部水槽底色 */
    c.save();
    c.fillStyle = 'rgba(55,168,230,0.18)'; W5.rr(c, 28, 296, 582, 214, 12); c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.38)'; c.lineWidth = 1.8; c.stroke();
    c.restore();

    /* 上：空氣中 n_介 = 1 → f_空 */
    const xFa = xL + fAir;
    OL.axis(c, 36, 598, yT);
    OL.thinLens(c, xL, yT, 68, 'convex', { hw: 15 });
    [-44, 44].forEach(dy => {
      OL.ray(c, 42, yT + dy, xL, yT + dy, { col: C.ray1, lw: 3.5, pulse: s.u });
      OL.ray(c, xL, yT + dy, xFa + 46, yT - dy * (46 / fAir), { col: C.ray2, lw: 3.5, pulse: s.u });
    });
    OL.dot(c, xFa, yT, COL.yellow, L('F_空', 'F_air'), -18);
    T(c, 1, L('空氣中 n_介 = 1', 'In air (n_M = 1)'), 44, 94, COL.white, 21, 'left');
    OL.dimLine(c, xL, yT + 66, xFa, yT + 66, COL.yellow, L('f_空', 'f_air'), { off: 18 });

    /* 下：水中 n_介 = 4/3 → f_水 = 4 f_空 */
    const xFw = xL + fWat;
    OL.axis(c, 36, 598, yB);
    OL.thinLens(c, xL, yB, 68, 'convex', { hw: 15 });
    [-44, 44].forEach(dy => {
      OL.ray(c, 42, yB + dy, xL, yB + dy, { col: C.ray1, lw: 3.5, pulse: s.u });
      OL.ray(c, xL, yB + dy, xFw + 38, yB - dy * (38 / fWat), { col: COL.green, lw: 3.5, pulse: s.u });
    });
    OL.dot(c, xFw, yB, COL.green, L('F_水', 'F_wat'), -18);
    T(c, 1, L('泡進水中 n_介 = 4/3', 'In water (n_M = 4/3)'), 44, 326, C.ray2, 21, 'left');
    OL.dimLine(c, xL, yB + 66, xFw, yB + 66, COL.green, L('f_水 = 4 × f_空', 'f_water = 4 × f_air'), { off: 18 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('玻璃（n＝3/2）在空氣中 (n_鏡/n_介−1) ＝ 1/2；移入水中（n＝4/3）只剩 (9/8−1) ＝ 1/8', 'For glass (3/2), (n_L/n_M − 1) drops from 1/2 in air to (9/8 − 1) = 1/8 in water (4/3)')],
      [4.0, 99, L('水與玻璃折射率接近，偏折力剩 1/4 → 玻璃透鏡在水中的焦距變為空氣中的 4 倍！', 'Bending power drops to 1/4 → a glass lens underwater has 4x its focal length in air!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('水中焦距變 4 倍', '4x f underwater'), x, 96, COL.yellow, 23);
    T(c, fin(s, 3, 0.4, 0.5), L('玻璃 n_鏡 = 3/2', 'Glass n_L = 3/2'), x, 148, COL.white, 21);
    T(c, fin(s, 3, 1.2, 0.5), L('空氣：3/2 − 1 = 1/2', 'Air: 3/2 − 1 = 1/2'), x, 198, COL.yellow, 21, 'center', true);
    T(c, fin(s, 3, 2.2, 0.5), L('水中：(3/2)÷(4/3) − 1', 'Water: (3/2)÷(4/3) − 1'), x, 254, C.ray2, 20, 'center', true);
    T(c, fin(s, 3, 2.7, 0.5), '= 9/8 − 1 = 1/8', x, 290, C.ray2, 21, 'center', true);
    P(c, fin(s, 3, 3.8, 0.5), L('f_水 = 4 × f_空', 'f_water = 4 × f_air'), x, 366, COL.green, 24, 'center', true);
    T(c, fin(s, 3, 4.8, 0.5), L('偏折力剩 1/4 → f 變 4 倍', '1/4 power → 4x f'), x, 444, COL.dim, 20);
  }

  /* ═══════════ 第 4 步：高折射率油 n_介 > n_鏡 → 雙凸透鏡變發散！ ═══════════ */
  function step4(c, s) {
    OL.panels(c, true);
    /* 高折射率油槽底色 */
    c.save();
    c.fillStyle = 'rgba(255,176,64,0.14)'; W5.rr(c, 28, 76, 582, 432, 12); c.fill();
    c.strokeStyle = 'rgba(255,176,64,0.40)'; c.lineWidth = 1.8; c.stroke();
    c.restore();

    const xL = 304, xFv = 124; /* 虛焦點在左側 f < 0 */
    OL.axis(c, 38, 598, CY);
    OL.thinLens(c, xL, CY, 118, 'convex', { hw: 20 });

    [-76, -38, 38, 76].forEach(dy => {
      const y0 = CY + dy;
      OL.ray(c, 44, y0, xL, y0, { col: C.ray1, lw: 3.6, pulse: s.u });
      /* 從左側虛焦點 (xFv, CY) 發散出去的折射光 */
      const dx = xL - xFv, sl = dy / dx;
      OL.ray(c, xL, y0, 588, y0 + sl * (588 - xL), { col: COL.coral, lw: 3.6, pulse: s.u });
      OL.ray(c, xFv, CY, xL, y0, { col: COL.coral, lw: 2.2, dash: [6, 5], mid: false, a: 0.78 });
    });

    OL.dot(c, xFv, CY, COL.coral, L('F_虛', 'F_virt'), 26);
    T(c, 1, L('高折射率油 n_介 = 1.68', 'High-index oil n_M = 1.68'), 44, 108, COL.yellow, 21, 'left');
    T(c, 1, L('玻璃雙凸鏡 n_鏡 = 1.50', 'Glass biconvex n_L = 1.50'), xL, 146, C.ray2, 21);
    OL.dimLine(c, xFv, CY + 144, xL, CY + 144, COL.coral, 'f < 0', { off: 20 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('當環境折射率比鏡片還大（n_介＝1.68 ＞ n_鏡＝1.50），(n_鏡/n_介 − 1) 變成負號！', 'When ambient index exceeds lens index (1.68 > 1.50), (n_L/n_M − 1) turns negative!')],
      [4.0, 99, L('中間厚的雙凸玻璃鏡反而把平行光發散開來（水中雙凸空氣泡也是一樣的道理）！', 'A thick-middle biconvex glass lens now diverges light — just like an air bubble in water!'), COL.coral]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('n_鏡 < n_介 性質反轉', 'Role flip: n_L < n_M'), x, 98, COL.coral, 23);
    T(c, fin(s, 4, 0.5, 0.5), 'n_L = 1.50 < n_M = 1.68', x, 152, COL.white, 20, 'center', true);
    T(c, fin(s, 4, 1.4, 0.5), 'n_L/n_M − 1 = −0.11 < 0', x, 204, COL.coral, 20, 'center', true);
    P(c, fin(s, 4, 2.5, 0.5), L('雙凸透鏡變成發散鏡！', 'Biconvex diverges!'), x, 276, COL.coral, 21);
    T(c, fin(s, 4, 3.6, 0.5), L('焦距 f < 0（虛焦點）', 'f < 0 (virtual focus)'), x, 344, COL.yellow, 21);
    T(c, fin(s, 4, 4.5, 0.5), L('同理：水底雙凸空氣泡', 'Same for air bubble'), x, 408, C.ray2, 20);
    T(c, fin(s, 4, 4.9, 0.5), L('對平行光也是發散！', 'underwater: diverges!'), x, 442, C.ray2, 20);
  }

  /* ═══════════ 第 5 步：透鏡色差 f_紫 < f_紅 vs 球面鏡無色差 ═══════════ */
  function step5(c, s) {
    OL.panels(c, true);
    const cy = 258, xL = 192, xFv = 408, xFr = 524;
    OL.axis(c, 38, 598, cy);
    OL.thinLens(c, xL, cy, 114, 'convex', { hw: 19 });

    const cVio = '#c58aff', cRed = '#ff5c5c';
    [-82, 82].forEach(dy => {
      const y0 = cy + dy;
      /* 白色平行入射光 */
      OL.ray(c, 44, y0, xL, y0, { col: COL.white, lw: 4.4, pulse: s.u });
      /* 紫光 n_紫 較大 → 偏折較多 → 焦距較短 xFv */
      OL.ray(c, xL, y0, xFv + (xFv - xL) * 0.34, cy - dy * 0.34, { col: cVio, lw: 3.4, pulse: s.u });
      /* 紅光 n_紅 較小 → 偏折較少 → 焦距較長 xFr */
      OL.ray(c, xL, y0, xFr + (xFr - xL) * 0.18, cy - dy * 0.18, { col: cRed, lw: 3.4, pulse: s.u });
    });

    T(c, 1, L('平行白光', 'White beam'), 112, cy - 104, COL.white, 21);
    OL.dot(c, xFv, cy, cVio, L('F_紫', 'F_V'), -22);
    OL.dot(c, xFr, cy, cRed, L('F_紅', 'F_R'), 28);
    OL.dimLine(c, xFv, cy + 92, xFr, cy + 92, COL.yellow, L('色差 Δf', 'Chromatic Δf'), { off: 20 });

    /* 下方對照框：球面鏡無色差 */
    c.save();
    c.fillStyle = 'rgba(51,204,153,0.12)'; W5.rr(c, 36, 434, 566, 68, 12); c.fill();
    c.strokeStyle = 'rgba(51,204,153,0.45)'; c.lineWidth = 1.8; c.stroke();
    c.restore();
    const noteStr = L('對照：球面鏡反射 f = R/2 與 n 無關 → 完全無色差！', 'Mirrors reflect (f = R/2, no n) → zero colour blur!');
    T(c, 1, noteStr, 319, 468, COL.green, OL.fitSize(c, noteStr, 542, 20, false));

    OL.titles(c, s.u, [
      [-1, 3.8, L('同一片玻璃對紫光的折射率大於紅光（n_紫 ＞ n_紅），代入造鏡者公式得 1/f_紫 ＞ 1/f_紅', 'In glass n_violet > n_red, so the lensmaker equation gives 1/f_violet > 1/f_red')],
      [4.0, 99, L('因此凸透鏡對紫光焦距較短（f_紫 ＜ f_紅），白光無法聚於同一點，稱為「色差」！', 'Violet focuses closer than red (f_violet < f_red), creating chromatic aberration!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('色散造成的色差', 'Chromatic aberration'), x, 98, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('玻璃色散：n_紫 > n_紅', 'Dispersion: n_V > n_R'), x, 154, COL.white, 21);
    T(c, fin(s, 5, 1.5, 0.5), L('紫光偏折大、提早聚焦', 'Violet bends more'), x, 208, cVio, 21);
    T(c, fin(s, 5, 2.3, 0.5), L('紅光偏折小、較遠聚焦', 'Red bends less'), x, 258, cRed, 21);
    P(c, fin(s, 5, 3.3, 0.5), L('f_紫 < f_紅', 'f_violet < f_red'), x, 328, COL.yellow, 25, 'center', true);
    T(c, fin(s, 5, 4.3, 0.5), L('大型天文望遠鏡改用', 'Large telescopes use'), x, 404, COL.green, 20);
    T(c, fin(s, 5, 4.7, 0.5), L('凹面反射鏡消除色差', 'mirrors to avoid blur'), x, 438, COL.green, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('omaker', {
    canvas: 'cvs-omaker',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) {
      STEPS[s.n](c, s);
    }
  });
})();
