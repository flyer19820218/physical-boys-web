/* ==================================================================
   optics_9_polar_1213_v1.js ｜ optics_9 分頁 5「★ 資優高中｜光的偏振、馬呂斯定律與布魯斯特角」
   5 步：1 橫波才能偏振　2 自然光變線偏振　3 馬呂斯 cos²θ　4 三片偏振片復活　5 布魯斯特角消眩光
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, PAN = ON.PAN;

  /* 偏振圓片（x, cy, rx, ry, angRad 為透光軸角度：0=鉛直, π/2=水平） */
  function drawPolarizer(c, x, cy, rx, ry, ang, col, label) {
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.16)';
    c.strokeStyle = col || '#8ee4ff'; c.lineWidth = 2.8;
    c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, TAU); c.fill(); c.stroke();
    /* 透光軸柵欄雙向箭頭（投影在斜視橢圓上：鉛直 dy=-cos(ang)*ry，水平偏斜 dx=sin(ang)*rx） */
    const dx = Math.sin(ang) * rx * 0.82, dy = -Math.cos(ang) * ry * 0.82;
    c.strokeStyle = COL.yellow; c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(x - dx, cy - dy); c.lineTo(x + dx, cy + dy); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.4;
    for (let k = -2; k <= 2; k++) {
      if (k === 0) continue;
      const ox = Math.cos(ang) * k * 7, oy = Math.sin(ang) * k * 11;
      c.beginPath(); c.moveTo(x - dx * 0.7 + ox, cy - dy * 0.7 + oy); c.lineTo(x + dx * 0.7 + ox, cy + dy * 0.7 + oy); c.stroke();
    }
    c.restore();
    if (label) T(c, 1, label, x, cy - ry - 20, col || COL.teal, 20);
  }

  /* 自然光星形多方向振動符號 */
  function drawUnpolarizedStar(c, x, y, r) {
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 4);
      c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke();
    }
    c.restore();
  }

  /* ═══════════ 第 1 步：橫波才能偏振 vs 縱波（聲波）無法偏振 ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const yT = 182, yB = 402;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 290); c.lineTo(610, 290); c.stroke(); c.restore();

    /* 上：橫波過鉛直柵欄 OK → 過水平柵欄被完全擋死！ */
    T(c, 1, L('橫波（光波）：轉 90° 柵欄可完全擋住 ✔', 'Transverse (light): blocked by 90° slot ✔'), 42, 92, COL.yellow, 20, 'left');
    ON.waveRay(c, 54, yT, 246, yT, { col: COL.yellow, lam: 72, amp: 34, ph: -s.u * 7, lw: 3.4 });
    drawPolarizer(c, 250, yT, 20, 56, 0, COL.teal);
    ON.waveRay(c, 254, yT, 436, yT, { col: COL.yellow, lam: 72, amp: 34, ph: -s.u * 7, lw: 3.4 });
    drawPolarizer(c, 440, yT, 24, 56, Math.PI / 2, COL.coral);
    ON.ray(c, 444, yT, 576, yT, { col: 'rgba(255,128,64,0.45)', lw: 2.6, dash: [6, 5], mid: false });
    T(c, 1, L('擋死＝0', 'Blocked = 0'), 528, yT - 26, COL.coral, 21);

    /* 下：縱波（聲波疏密粒子前後振）→ 轉 90° 柵欄照樣穿過！ */
    T(c, 1, L('縱波（聲波）：前後振動，轉柵欄擋不住 ✘', 'Longitudinal (sound): passes any slot orientation ✘'), 42, 318, COL.teal, 20, 'left');
    drawPolarizer(c, 250, yB, 20, 56, 0, COL.teal);
    drawPolarizer(c, 440, yB, 24, 56, Math.PI / 2, COL.coral);
    for (let i = 0; i < 22; i++) {
      const bx = 58 + i * 24;
      const dx = Math.sin(i * 0.75 - s.u * 7) * 8;
      W5.ball(c, bx + dx, yB, 4.8, COL.teal);
    }

    ON.titles(c, s.u, [
      [-1, 3.8, L('干涉與繞射只能證明光是波；要區分「橫波」還是「縱波」，必須看有沒有偏振現象！', 'Interference proves light is a wave, but polarization decides transverse vs. longitudinal!')],
      [4.0, 99, L('偏振片旋轉 90° 能把光完全擋暗，成為「光是電磁橫波」最鐵的實驗證據！', 'Rotating a polarizer by 90° blocks light completely — ironclad proof light is transverse!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('偏振＝橫波鐵證', 'Proof of transverse'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('橫波：振動 ⊥ 前進方向', 'Transverse: vib ⊥ travel'), x, 154, COL.yellow, 20);
    T(c, fin(s, 1, 1.2, 0.5), L('→ 柵欄可篩選振動方向', '→ Slot filters direction'), x, 194, COL.white, 20);
    T(c, fin(s, 1, 2.2, 0.5), L('縱波：振動 ∥ 前進方向', 'Longitudinal: vib ∥ ray'), x, 256, COL.teal, 20);
    T(c, fin(s, 1, 2.9, 0.5), L('→ 怎麼轉柵欄都穿過去', '→ Passes at every angle'), x, 296, COL.dim, 20);
    P(c, fin(s, 1, 3.9, 0.5), L('光能偏振 ⇒ 光必為橫波！', 'Polarized ⇒ Transverse!'), x, 372, COL.green, 20);
  }

  /* ═══════════ 第 2 步：非偏振自然光 I₀ 過第一片起偏器 → 線偏振光 I₁ = I₀ / 2 ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const cy = 292, xP1 = 330;
    ON.ray(c, 54, cy, 584, cy, { col: 'rgba(246,243,234,0.34)', lw: 2.4 });

    /* 左半：各方向隨機振動的自然光 */
    [98, 174, 250].forEach(px => drawUnpolarizedStar(c, px, cy, 38));
    T(c, 1, L('自然光（強度 I₀）', 'Unpolarized (I₀)'), 174, 154, COL.yellow, 22);
    T(c, 1, L('各方向電場均勻分布', 'All angles equally mixed'), 174, 418, COL.dim, 20);

    /* 起偏器 P₁（鉛直透光軸） */
    drawPolarizer(c, xP1, cy, 28, 102, 0, COL.teal, L('起偏器 P₁', 'Polarizer P₁'));

    /* 右半：純鉛直線偏振光（強度減半 I₁ = I₀ / 2） */
    ON.waveRay(c, xP1 + 8, cy, 574, cy, { col: COL.green, lam: 84, amp: 44, ph: -s.u * 7, lw: 3.8 });
    T(c, 1, L('線偏振光', 'Linearly polarized'), 468, 154, COL.green, 22);
    P(c, 1, 'I₁ = ½ I₀', 468, 418, COL.green, 24, 'center', true);

    ON.titles(c, s.u, [
      [-1, 3.8, L('太陽與白熾燈發出的「自然光」包含所有橫向角度的電場振動，彼此平均強度相等', 'Natural sunlight contains electric field oscillations spread equally across all angles')],
      [4.0, 99, L('通過第一片偏振片（起偏器）後，只剩平行透光軸的分量通過，光強固定減半為 I₀ ÷ 2！', 'The first polarizer passes one axis: average of cos²θ is 1/2, halving intensity to I₀/2!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('自然光與起偏器', 'First polarizer'), x, 96, COL.yellow, 23);
    T(c, fin(s, 2, 0.5, 0.5), L('自然光各角度 θ 皆有：', 'Unpolarized has all θ:'), x, 154, COL.white, 20);
    T(c, fin(s, 2, 1.3, 0.5), L('cos²θ 全角度平均值 = ½', 'Average of cos²θ = ½'), x, 204, COL.teal, 20);
    P(c, fin(s, 2, 2.4, 0.5), 'I₁ = ½ I₀', x, 276, COL.green, 26, 'center', true);
    T(c, fin(s, 2, 3.5, 0.5), L('轉動單一片偏振片看太陽', 'Rotate ONE single lens:'), x, 354, COL.dim, 20);
    T(c, fin(s, 2, 4.0, 0.5), L('亮度永遠維持 ½ I₀ 不變！', 'Brightness stays ½ I₀!'), x, 392, COL.yellow, 20);
  }

  /* ═══════════ 第 3 步：第二片檢偏器旋轉夾角 θ → 馬呂斯定律 I₂ = I₁ cos²θ ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    const cy = 296, xP1 = 204, xP2 = 414;
    const thDeg = Math.round(W5.lerp(0, 90, W5.ease(ON.seg(s.u, 0.7, 6.2))));
    const th = thDeg * Math.PI / 180, cVal = Math.cos(th), iFrac = cVal * cVal;

    ON.ray(c, 48, cy, 588, cy, { col: 'rgba(246,243,234,0.30)', lw: 2.2 });
    drawUnpolarizedStar(c, 114, cy, 34);
    drawPolarizer(c, xP1, cy, 24, 92, 0, COL.teal, 'P₁ (0°)');

    /* P₁ → P₂ 之間的鉛直偏振波 I₁ */
    ON.waveRay(c, xP1 + 6, cy, xP2 - 6, cy, { col: COL.yellow, lam: 72, amp: 42, ph: -s.u * 7, lw: 3.6 });

    /* 旋轉中的檢偏器 P₂ (θ) */
    drawPolarizer(c, xP2, cy, 26, 92, th, COL.coral, 'P₂ (θ=' + thDeg + '°)');

    /* P₂ 之後振幅乘上 cosθ，強度乘上 cos²θ */
    if (cVal > 0.03) {
      ON.waveRay(c, xP2 + 6, cy, 584, cy, { col: COL.green, lam: 72, amp: 42 * cVal, ph: -s.u * 7, lw: 3.6 });
    }
    P(c, 1, 'I₂ = ' + (iFrac * 100).toFixed(0) + '% I₁', 514, 434, iFrac < 0.05 ? COL.coral : COL.green, 22, 'center', true);

    ON.titles(c, s.u, [
      [-1, 3.8, L('線偏振光（振幅 E、強度 I₁）射入透光軸夾 θ 角的第二片檢偏器，振幅投影剩 E cosθ', 'Linearly polarized light hitting a second polarizer at angle θ projects amplitude as E cosθ')],
      [4.0, 99, L('光強與振幅平方成正比 → 馬呂斯定律 I₂ ＝ I₁ cos²θ！當 θ ＝ 90° 正交時完全漆黑！', 'Intensity scales with amplitude squared → Malus\'s law I₂ = I₁ cos²θ (zero at θ = 90°)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('馬呂斯定律', 'Malus\'s law'), x, 96, COL.yellow, 24);
    T(c, 1, 'θ = ' + thDeg + '°', x, 152, COL.coral, 24, 'center', true);
    T(c, 1, L('振幅投影 E₂ = E₁ cosθ', 'Amplitude E₂ = E₁ cosθ'), x, 206, COL.white, 20);
    P(c, 1, 'I₂ = I₁ cos²θ', x, 274, COL.yellow, 25, 'center', true);
    T(c, 1, 'cos²(' + thDeg + '°) = ' + iFrac.toFixed(2), x, 344, COL.green, 22, 'center', true);
    T(c, fin(s, 3, 4.2, 0.5), L('對原自然光：I₂ = ½ I₀ cos²θ', 'Total: I₂ = ½ I₀ cos²θ'), x, 424, COL.teal, 19.5);
  }

  /* ═══════════ 第 4 步：正交全黑中間斜插 45° 第三片偏振片 → 光線復活！ ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    const cy = 296, xP1 = 152, xMid = 308, xP3 = 464;
    const inserted = s.u >= 3.2;
    const aRev = ON.seg(s.u, 4.0, 4.5); /* 45° 偏振片落到光路上之後，後方的光才出現 */
    const dropY = inserted ? W5.lerp(130, cy, W5.ease(ON.seg(s.u, 3.2, 4.2))) : 112;

    ON.ray(c, 44, cy, 588, cy, { col: 'rgba(246,243,234,0.28)', lw: 2 });
    drawUnpolarizedStar(c, 92, cy, 30);
    drawPolarizer(c, xP1, cy, 22, 84, 0, COL.teal, '0°');
    ON.waveRay(c, xP1 + 6, cy, xMid - 6, cy, { col: COL.yellow, lam: 66, amp: 40, ph: -s.u * 7, lw: 3.4 });

    if (!inserted) {
      ON.waveRay(c, xMid - 6, cy, xP3 - 6, cy, { col: COL.yellow, lam: 66, amp: 40, ph: -s.u * 7, lw: 3.4 });
      drawPolarizer(c, xP3, cy, 22, 84, Math.PI / 2, COL.coral, '90°');
      P(c, 1, L('0° 直交 90° → 全黑 I = 0', '0° ⊥ 90° → DARK (I = 0)'), 524, 434, COL.coral, 19.5);
    } else {
      drawPolarizer(c, xMid, dropY, 22, 84, Math.PI / 4, COL.yellow, '45°');
      ON.waveRay(c, xMid + 6, cy, xP3 - 6, cy, { col: COL.teal, lam: 66, amp: 28, ph: -s.u * 7, lw: 3.4, a: aRev });
      drawPolarizer(c, xP3, cy, 22, 84, Math.PI / 2, COL.coral, '90°');
      ON.waveRay(c, xP3 + 6, cy, 588, cy, { col: COL.green, lam: 66, amp: 20, ph: -s.u * 7, lw: 3.4, a: aRev });
      P(c, aRev, L('光復活了！I = ¼ I₁ = ⅛ I₀', 'Revived! I = ¼ I₁ = ⅛ I₀'), 486, 442, COL.green, 20);
    }

    ON.titles(c, s.u, [
      [-1, 3.0, L('前後兩片偏振片透光軸差 90°（0° 與 90° 正交）時，cos²90° ＝ 0，後方完全黑暗', 'Two crossed polarizers at 0° and 90° block all light since cos²90° = 0')],
      [3.2, 99, L('往中間插入 45° 偏振片把振動方向先轉 45° 再轉 45°，cos²45°×cos²45° ＝ 1/4，光復活了！', 'Insert a 45° polarizer in between: rotating polarization twice gives cos²45°×cos²45° = 1/4!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('三片偏振片復活奇蹟', '3-polarizer paradox'), x, 96, COL.yellow, 22);
    T(c, 1, L('原本 0° → 90°：', 'Crossed 0° → 90°:'), x, 152, COL.dim, 20);
    T(c, 1, 'I = I₁ cos²90° = 0', x, 190, COL.coral, 21, 'center', true);
    T(c, fin(s, 4, 3.3, 0.5), L('中間插入 45° 偏振片：', 'Insert 45° middle sheet:'), x, 250, COL.yellow, 20);
    T(c, fin(s, 4, 3.8, 0.5), 'I₂ = I₁ cos²45° = ½ I₁', x, 290, COL.teal, 20, 'center', true);
    T(c, fin(s, 4, 4.3, 0.5), 'I₃ = I₂ cos²45° = ¼ I₁', x, 330, COL.green, 20, 'center', true);
    P(c, fin(s, 4, 4.8, 0.5), 'I₃ = (1/8) I₀ > 0 !', x, 404, COL.yellow, 23, 'center', true);
  }

  /* ═══════════ 第 5 步：布魯斯特角 tan θ_B = n₂/n₁ 與偏光太陽眼鏡消除水面眩光 ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const ix = 290, iy = 312;
    /* 水面與法線 */
    c.save();
    c.fillStyle = 'rgba(55,168,230,0.22)'; c.fillRect(28, iy, 582, 196);
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(28, iy); c.lineTo(610, iy); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.38)'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(ix, 94); c.lineTo(ix, 496); c.stroke();
    c.restore();

    /* 水面空氣→水：n₁=1, n₂=4/3 → θ_B = 53.1°, θ₂ = 36.9°，反射光與折射光夾 90°！ */
    const thB = 53.13 * Math.PI / 180, th2 = 36.87 * Math.PI / 180;
    const pIn = { x: ix - Math.sin(thB) * 210, y: iy - Math.cos(thB) * 210 };
    const pRef = { x: ix + Math.sin(thB) * 210, y: iy - Math.cos(thB) * 210 };
    const pSub = { x: ix + Math.sin(th2) * 195, y: iy + Math.cos(th2) * 195 };

    ON.ray(c, pIn.x, pIn.y, ix, iy, { col: COL.yellow, lw: 4.0, pulse: s.u });
    drawUnpolarizedStar(c, (pIn.x + ix) / 2, (pIn.y + iy) / 2, 22);

    /* 折射光（部分偏振） */
    ON.ray(c, ix, iy, pSub.x, pSub.y, { col: COL.teal, lw: 3.6, pulse: s.u });

    /* 反射與折射之間的 90° 直角記號 */
    const ux1 = Math.sin(thB) * 22, uy1 = -Math.cos(thB) * 22;
    const ux2 = Math.sin(th2) * 22, uy2 = Math.cos(th2) * 22;
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(ix + ux1, iy + uy1); c.lineTo(ix + ux1 + ux2, iy + uy1 + uy2); c.lineTo(ix + ux2, iy + uy2); c.stroke();
    c.restore();
    T(c, 1, '90°', ix + 48, iy + 4, COL.yellow, 21, 'center', true);
    T(c, 1, 'θ_B=53°', ix - 58, iy - 96, COL.yellow, 20, 'center', true);
    T(c, 1, 'θ₂=37°', ix + 56, iy + 96, COL.teal, 20, 'center', true);

    /* 100% 水平線偏振的反射眩光 → 撞上鉛直透光軸偏光太陽眼鏡被擋掉！ */
    const gMid = { x: ix + Math.sin(thB) * 145, y: iy - Math.cos(thB) * 145 };
    ON.ray(c, ix, iy, gMid.x, gMid.y, { col: COL.coral, lw: 4.0, pulse: s.u });
    /* 垂直紙面（水平振動）圓點記號 */
    [0.32, 0.55, 0.78].forEach(f => {
      W5.ball(c, ix + (gMid.x - ix) * f, iy + (gMid.y - iy) * f, 5.2, COL.coral);
    });
    drawPolarizer(c, gMid.x + 12, gMid.y - 8, 18, 44, 0, COL.green, L('鉛直偏光鏡', 'Sunglasses'));
    T(c, 1, L('水平眩光被擋掉 ✔', 'Glare blocked ✔'), 496, 256, COL.green, 20);
    T(c, 1, L('水面 n₂ = 4/3', 'Water n₂ = 4/3'), 94, 466, COL.teal, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('自然光斜射水面，當反射光與折射光剛好夾 90° 時（tan θ_B ＝ n₂/n₁），反射眩光 100% 水平偏振！', 'When reflected & refracted rays meet at 90° (tan θ_B = n₂/n₁), glare is 100% horizontal!')],
      [4.0, 99, L('釣魚與開車用的偏光太陽眼鏡把透光軸設在「鉛直方向」，就能精準濾掉刺眼水平眩光！', 'Polarized sunglasses set a VERTICAL axis to block horizontal glare while seeing underwater!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('布魯斯特角消眩光', 'Brewster\'s angle'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('反射光 ⊥ 折射光 (90°)：', 'Reflected ⊥ refracted:'), x, 152, COL.white, 20);
    T(c, fin(s, 5, 1.1, 0.5), 'θ_B + θ₂ = 90°', x, 194, COL.yellow, 22, 'center', true);
    P(c, fin(s, 5, 2.1, 0.5), 'tan θ_B = n₂ ÷ n₁', x, 264, COL.yellow, 24, 'center', true);
    T(c, fin(s, 5, 3.2, 0.5), L('水面 4/3：θ_B ≈ 53°', 'Water 4/3: θ_B ≈ 53°'), x, 336, COL.teal, 21);
    T(c, fin(s, 5, 4.1, 0.5), L('反射眩光＝水平線偏振', 'Glare = horizontal pol.'), x, 392, COL.coral, 20);
    T(c, fin(s, 5, 4.7, 0.5), L('太陽眼鏡必用「鉛直軸」！', 'Use vertical axis lens!'), x, 444, COL.green, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('opolar', {
    canvas: 'cvs-opolar',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
