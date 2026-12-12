/* ==================================================================
   optics_7_tir_1212_v1.js ｜ optics_7 分頁 4「全反射定量：臨界角、水下圓窗與光纖」
   5 步：1 算臨界角　2 兩大條件　3 司乃耳之窗　4 全反射稜鏡　5 光纖最大角
   依賴：W5 → M3 → OR（optics_7_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OR) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OR.L, T = M3.T, P = M3.P, fin = M3.fin, C = OR.C, PAN = OR.PAN, DEG = OR.DEG;

  /* ═══════════ 第 1 步：推導臨界角 sinθ_c = n₂ / n₁ ═══════════ */
  function step1(c, s) {
    OR.panels(c, true);
    const ox = 318, iy = 286, n1 = 1.50, n2 = 1.00;
    const thc = Math.asin(n2 / n1), thcDeg = thc * OR.RAD; /* 41.81° */

    /* 下層密介質（玻璃 n₁=1.50），上層空氣（n₂=1.00） */
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, iy, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - iy - 2, 12); c.clip();
    c.fillStyle = C.glass; c.fillRect(PAN.dx0, iy, PAN.dx1 - PAN.dx0, PAN.y1 - iy);
    c.restore();
    c.strokeStyle = C.surf; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, iy); c.lineTo(PAN.dx1 - 12, iy); c.stroke();
    OR.normalLine(c, ox, PAN.y0 + 18, ox, PAN.y1 - 18, 0.9);

    T(c, 1, L('空氣  n₂ = 1.00（疏）', 'Air  n₂ = 1.00 (rarer)'), PAN.dx0 + 20, PAN.y0 + 28, COL.white, 21, 'left');
    T(c, 1, L('玻璃  n₁ = 1.50（密）', 'Glass  n₁ = 1.50 (denser)'), PAN.dx0 + 20, PAN.y1 - 26, C.ref, 21, 'left');

    /* 入射角時間軸：0→3.4s 升到臨界角 41.8° → 停住 2.0s → 5.4→7.6s 超過到 56° */
    let deg1;
    if (s.u < 3.4) deg1 = lerp(18, thcDeg, ease(OR.seg(s.u, 0.4, 3.4)));
    else if (s.u < 5.4) deg1 = thcDeg;
    else deg1 = lerp(thcDeg, 56, ease(OR.seg(s.u, 5.4, 7.6)));

    const th1 = deg1 * DEG, r = OR.snell(n1, n2, th1), R = 192;
    const atCrit = Math.abs(deg1 - thcDeg) < 0.25;

    /* 臨界角基準虛線 */
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.35)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(ox, iy); c.lineTo(ox - Math.sin(thc) * R, iy + Math.cos(thc) * R); c.stroke(); c.restore();

    /* 入射光（由左下射向中心） */
    OR.ray(c, ox - Math.sin(th1) * R, iy + Math.cos(th1) * R, ox, iy, { col: C.inc, lw: 4.5, pulse: s.u });

    /* 反射光（往右下；全反射時 100% 亮） */
    const reflA = r.tir ? 1 : (atCrit ? 0.72 : 0.36);
    OR.ray(c, ox, iy, ox + Math.sin(th1) * R, iy + Math.cos(th1) * R, { col: C.refl, lw: r.tir ? 4.6 : 2.8, a: reflA, pulse: s.u });

    /* 折射光（未全反射時在上方，臨界角時貼著界面走！） */
    if (!r.tir) {
      const th2 = atCrit ? Math.PI / 2 : r.th2;
      OR.ray(c, ox, iy, ox + Math.sin(th2) * (atCrit ? 245 : R), iy - Math.cos(th2) * (atCrit ? 245 : R),
        { col: C.ref, lw: 4.2, pulse: s.u });
      OR.angleArc(c, ox, iy, 64, -Math.PI / 2, -Math.PI / 2 + th2, C.ref, (th2 * OR.RAD).toFixed(0) + '°', { rLab: 88 });
    } else {
      P(c, 1, L('全反射！折射光消失', 'Total Internal Reflection!'), ox, iy - 88, C.refl, 23);
    }
    OR.angleArc(c, ox, iy, 58, Math.PI / 2, Math.PI / 2 + th1, C.inc, deg1.toFixed(1) + '°', { fill: true, rLab: 86 });

    OR.titles(c, s.u, [
      [-1, 3.3, L('光從玻璃射向空氣：折射角比入射角大，先一步逼近 90°', 'Glass to air: the refracted angle is larger and reaches 90° first')],
      [3.4, 5.4, L('剛好 θ₂ ＝ 90° 時的入射角叫「臨界角 θ_c」：sinθ_c ＝ n₂ ÷ n₁', 'At θ₂ = 90°, incident angle is critical angle θ_c: sinθ_c = n₂ ÷ n₁'), COL.yellow],
      [5.5, 99, L('一旦 θ₁ > θ_c，折射光無解消失，能量 100% 全反射回原介質！', 'For θ₁ > θ_c, sinθ₂ > 1 has no solution: 100% of light reflects back!'), C.refl]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('臨界角公式推導', 'Critical angle θ_c'), x, 100, COL.yellow, 24);
    T(c, 1, 'n₁ sinθ₁ = n₂ sinθ₂', x, 156, COL.white, 23, 'center', true);
    T(c, fin(s, 1, 2.2, 0.5), L('θ₂ = 90° (sin90° = 1)', 'θ₂ = 90° (sin90° = 1)'), x, 212, C.ref, 21);
    P(c, fin(s, 1, 3.2, 0.5), 'sinθ_c = n₂ ÷ n₁', x, 274, COL.yellow, 25, 'center', true);
    T(c, fin(s, 1, 3.8, 0.5), 'sinθ_c = 1 ÷ 1.5 = 2/3', x, 340, COL.white, 22, 'center', true);
    T(c, fin(s, 1, 4.2, 0.5), 'θ_c ≈ 41.8°', x, 386, C.aux, 24, 'center', true);
    T(c, fin(s, 1, 5.6, 0.5), L('θ₁ > θ_c → 100% 全反射', 'θ₁ > θ_c → 100% TIR'), x, 458, C.refl, 22);
  }

  /* ═══════════ 第 2 步：全反射兩大條件對照 ═══════════ */
  function step2(c, s) {
    OR.panels(c, true);
    const midX = 319, iy = 286;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(midX, PAN.y0 + 12); c.lineTo(midX, PAN.y1 - 12); c.stroke(); c.restore();

    /* 同步把兩側入射角從 25° 掃到 72° */
    const th1 = lerp(25, 72, ease(OR.seg(s.u, 0.6, 5.5))) * DEG, R = 115;

    /* 左半：空氣 → 玻璃（疏 → 密，永遠不會全反射！） */
    const cx1 = 168, th2A = Math.asin(Math.sin(th1) / 1.5);
    c.fillStyle = C.glass; c.fillRect(PAN.dx0 + 4, iy, midX - PAN.dx0 - 8, PAN.y1 - iy - 4);
    c.strokeStyle = C.surf; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, iy); c.lineTo(midX - 12, iy); c.stroke();
    OR.normalLine(c, cx1, iy - 125, cx1, iy + 125, 0.7);
    OR.ray(c, cx1 - Math.sin(th1) * R, iy - Math.cos(th1) * R, cx1, iy, { col: C.inc, lw: 3.8, pulse: s.u });
    OR.ray(c, cx1, iy, cx1 + Math.sin(th2A) * R, iy + Math.cos(th2A) * R, { col: C.ref, lw: 3.8, pulse: s.u });
    T(c, 1, L('疏 → 密（空氣→玻璃）', 'Rarer → Denser'), cx1, 96, COL.white, 21);
    T(c, 1, L('永遠有折射光 ✗', 'Always refracts ✗'), cx1, 488, COL.dim, 21);

    /* 右半：玻璃 → 空氣（密 → 疏，超過 41.8° 全反射！） */
    const cx2 = 470, rB = OR.snell(1.5, 1.0, th1);
    c.fillStyle = C.glass; c.fillRect(midX + 4, iy, PAN.dx1 - midX - 8, PAN.y1 - iy - 4);
    c.strokeStyle = C.surf; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(midX + 12, iy); c.lineTo(PAN.dx1 - 12, iy); c.stroke();
    OR.normalLine(c, cx2, iy - 125, cx2, iy + 125, 0.7);
    OR.ray(c, cx2 - Math.sin(th1) * R, iy + Math.cos(th1) * R, cx2, iy, { col: C.inc, lw: 3.8, pulse: s.u });
    OR.ray(c, cx2, iy, cx2 + Math.sin(th1) * R, iy + Math.cos(th1) * R, { col: C.refl, lw: rB.tir ? 4.4 : 2.5, a: rB.tir ? 1 : 0.35, pulse: s.u });
    if (!rB.tir) OR.ray(c, cx2, iy, cx2 + Math.sin(rB.th2) * R, iy - Math.cos(rB.th2) * R, { col: C.ref, lw: 3.8, pulse: s.u });
    T(c, 1, L('密 → 疏（玻璃→空氣）', 'Denser → Rarer'), cx2, 96, COL.yellow, 21);
    T(c, 1, rB.tir ? L('全反射成立 ✔', 'Total reflection ✔') : L('尚未達臨界角', 'Below θ_c'), cx2, 488, rB.tir ? C.refl : C.ref, 21);

    OR.titles(c, s.u, [
      [-1, 3.8, L('左右同時加大入射角：左邊疏→密，折射角永遠小於 41.8°，絕不全反射', 'Rarer → denser never exceeds 41.8°, so total reflection cannot happen')],
      [4.0, 99, L('右邊密→疏且 θ₁ > θ_c：兩個條件同時滿足，才發生全反射！', 'Denser → rarer AND θ₁ > θ_c: both conditions are required for TIR!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('全反射兩大條件', 'Two TIR conditions'), x, 100, COL.yellow, 24);
    T(c, 1, 'θ₁ = ' + (th1 * OR.RAD).toFixed(0) + '°', x, 158, C.inc, 24, 'center', true);
    P(c, fin(s, 2, 0.8, 0.5), L('條件① 密→疏 (n₁ > n₂)', '1. Denser→rarer (n₁>n₂)'), x, 228, C.ref, 20);
    P(c, fin(s, 2, 2.2, 0.5), L('條件② 入射角 θ₁ > θ_c', '2. Angle θ₁ > θ_c'), x, 294, COL.yellow, 21);
    T(c, fin(s, 2, 3.8, 0.5), L('缺任何一條都不會發生！', 'Both must hold for TIR!'), x, 372, C.refl, 21);
    T(c, fin(s, 2, 4.8, 0.5), L('例 n=2 → sinθ_c = 1/2', 'e.g. n=2 → sinθ_c=1/2'), x, 434, COL.dim, 21);
    T(c, fin(s, 2, 5.2, 0.5), '→ θ_c = 30°', x, 474, C.aux, 23, 'center', true);
  }

  /* ═══════════ 第 3 步：水下司乃耳之窗（R = h tanθ_c） ═══════════ */
  function step3(c, s) {
    OR.panels(c, true);
    const cx = 318, wy = 228, fy = 438, h = fy - wy; /* h = 210 */
    const nW = 4 / 3, thc = Math.asin(1 / nW), R = h * Math.tan(thc) * 0.72; /* 略縮比例讓窗外全反射區也完整入鏡 */
    const thcDraw = Math.atan2(R, h);

    /* 水體背景 */
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, wy, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - wy - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, wy, PAN.dx1 - PAN.dx0, PAN.y1 - wy);
    c.restore();

    /* 窗外鏡面反射區 vs 中央明亮圓窗（立體橢圓表現圓窗） */
    c.save();
    c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(PAN.dx0 + 14, wy); c.lineTo(cx - R, wy);
    c.moveTo(cx + R, wy); c.lineTo(PAN.dx1 - 14, wy); c.stroke();

    /* 圓窗透光橢圓 */
    const grad = c.createRadialGradient(cx, wy, 10, cx, wy, R);
    grad.addColorStop(0, 'rgba(77,210,255,0.45)');
    grad.addColorStop(1, 'rgba(255,224,102,0.22)');
    c.fillStyle = grad;
    c.beginPath(); c.ellipse(cx, wy, R, 22, 0, 0, TAU); c.fill();
    c.lineWidth = 3; c.strokeStyle = COL.yellow; c.stroke();
    c.restore();

    /* 圓錐邊界（臨界角 θ_c）：貼水面射入的天空地平線光！ */
    OR.normalLine(c, cx, wy - 80, cx, fy + 24, 0.7);
    [-1, 1].forEach(dir => {
      const wx = cx + dir * R;
      OR.ray(c, wx + dir * 112, wy - 6, wx, wy, { col: C.ref, lw: 3.4, pulse: s.u });
      OR.ray(c, wx, wy, cx, fy, { col: COL.yellow, lw: 3.8, pulse: s.u });
    });

    /* 窗外全反射視線（映出水底物體） */
    const aOut = fin(s, 3, 2.2, 0.6);
    if (aOut > 0.02) {
      const mx = cx + R + 68;
      OR.ray(c, mx + 65, fy - 12, mx, wy, { col: C.refl, lw: 3.4, a: aOut, pulse: s.u });
      OR.ray(c, mx, wy, cx, fy, { col: C.refl, lw: 3.4, a: aOut, pulse: s.u });
      T(c, aOut, L('窗外＝全反射鏡面', 'Outside: mirror (TIR)'), cx + R + 42, wy - 28, C.refl, 20);
    }

    /* 尺寸標線：深度 h 與圓窗半徑 R */
    OR.dimLine(c, cx - R, wy - 40, cx, wy - 40, COL.yellow, 'R', { off: -18, size: 24 });
    OR.dimLine(c, 92, wy, 92, fy, COL.white, 'h', { off: -18, size: 24 });
    OR.angleArc(c, cx, fy, 58, -Math.PI / 2, -Math.PI / 2 + thcDraw, COL.yellow, 'θ_c', { fill: true, rLab: 82 });

    /* 魚眼／潛水員位置 */
    OR.eye(c, cx, fy + 18, -Math.PI / 2, 1, 1.05);
    T(c, 1, L('180° 天空壓進圓窗', '180° sky inside cone'), cx, 110, C.ref, 22);

    OR.titles(c, s.u, [
      [-1, 3.8, L('整個岸上 180° 天空的光進水後，最多只能偏折到臨界角 θ_c（約 48.6°）', 'Rays from the 180° sky above refract into water within θ_c (48.6°)')],
      [4.0, 99, L('圓窗半徑 R ＝ h tanθ_c ＝ h ÷ √(n² − 1)；窗外是全反射鏡面！', 'Window radius R = h tanθ_c = h ÷ √(n² − 1); outside is a TIR mirror!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('水下司乃耳之窗', 'Snell\'s window'), x, 100, COL.yellow, 24);
    T(c, fin(s, 3, 0.6, 0.5), 'sinθ_c = 1 ÷ n', x, 158, C.ref, 23, 'center', true);
    T(c, fin(s, 3, 1.8, 0.5), L('由直角三角形邊長 1, n：', 'Triangle sides 1 and n:'), x, 214, COL.dim, 20);
    T(c, fin(s, 3, 2.4, 0.5), 'tanθ_c = 1 ÷ √(n² − 1)', x, 260, COL.white, 22, 'center', true);
    P(c, fin(s, 3, 3.6, 0.5), 'R = h tanθ_c', x, 328, COL.yellow, 25, 'center', true);
    P(c, fin(s, 3, 4.6, 0.5), 'R = h ÷ √(n² − 1)', x, 394, C.aux, 23, 'center', true);
    T(c, fin(s, 3, 5.6, 0.5), L('水深 h 愈深 → 圓窗愈大', 'Deeper h → wider window'), x, 464, COL.white, 21);
  }

  /* ═══════════ 第 4 步：45° 等腰直角全反射稜鏡 ═══════════ */
  function step4(c, s) {
    OR.panels(c, true);
    const midX = 319;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.20)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(midX, PAN.y0 + 12); c.lineTo(midX, PAN.y1 - 12); c.stroke(); c.restore();

    /* 左圖：轉 90°（潛望鏡）— 直角在左下 (110, 350)，頂點 (110, 170), (290, 350) */
    c.save();
    c.fillStyle = C.glass; c.strokeStyle = C.ref; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(106, 174); c.lineTo(106, 354); c.lineTo(286, 354); c.closePath(); c.fill(); c.stroke();
    c.restore();
    const hx1 = 196, hy1 = 264;
    OR.normalLine(c, hx1 - 42, hy1 + 42, hx1 + 42, hy1 - 42, 0.65);
    OR.ray(c, 36, hy1, hx1, hy1, { col: C.inc, lw: 4.2, pulse: s.u });
    OR.ray(c, hx1, hy1, hx1, 444, { col: C.refl, lw: 4.2, pulse: s.u });
    T(c, 1, '45°', hx1 - 36, hy1 + 16, COL.yellow, 21, 'center', true);
    T(c, 1, L('光路轉 90°', '90° turn'), 168, 112, COL.yellow, 23);
    T(c, 1, L('潛望鏡', 'Periscope'), 168, 486, COL.dim, 21);

    /* 右圖：轉 180°（雙筒望遠鏡／貓眼反光器）— 斜邊在左 x=384, y=164..384，直角頂點在右 (494, 274) */
    c.save();
    c.fillStyle = C.glass; c.strokeStyle = C.ref; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(388, 164); c.lineTo(498, 274); c.lineTo(388, 384); c.closePath(); c.fill(); c.stroke();
    c.restore();
    const p1y = 224, p1x = 388 + (p1y - 164); /* (448, 224) 在上斜股 */
    const p2y = 324, p2x = 388 + (384 - p2y); /* (448, 324) 在下斜股 */
    OR.ray(c, 332, p1y, p1x, p1y, { col: C.inc, lw: 4, pulse: s.u });
    OR.ray(c, p1x, p1y, p2x, p2y, { col: C.aux, lw: 4, pulse: s.u });
    OR.ray(c, p2x, p2y, 332, p2y, { col: C.refl, lw: 4, pulse: s.u });
    T(c, 1, '45°', p1x + 28, p1y - 14, COL.yellow, 20, 'left', true);
    T(c, 1, '45°', p2x + 28, p2y + 16, COL.yellow, 20, 'left', true);
    T(c, 1, L('光路轉 180°', '180° return'), 468, 112, COL.yellow, 23);
    T(c, 1, L('雙筒望遠鏡', 'Binoculars'), 468, 486, COL.dim, 21);

    OR.titles(c, s.u, [
      [-1, 3.8, L('玻璃臨界角 41.8° < 45°：光垂直射入等腰直角稜鏡，斜面入射角剛好 45°', 'Glass θ_c (41.8°) < 45°: rays hit the 45°-45°-90° prism slant face at 45°')],
      [4.0, 99, L('不用鍍銀就能 100% 全反射轉向 90° 或 180°，沒有金屬吸收損耗！', '100% reflection turns light by 90° or 180° with zero metallic loss!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('全反射直角稜鏡', 'Total-reflection prism'), x, 100, COL.yellow, 24);
    T(c, fin(s, 4, 0.5, 0.5), L('玻璃 n ≈ 1.50', 'Glass n ≈ 1.50'), x, 160, C.ref, 23);
    T(c, fin(s, 4, 1.2, 0.5), 'θ_c ≈ 41.8°', x, 208, COL.white, 24, 'center', true);
    P(c, fin(s, 4, 2.4, 0.5), L('45° > 41.8° → 全反射！', '45° > 41.8° → TIR!'), x, 276, COL.yellow, 22);
    T(c, fin(s, 4, 3.6, 0.5), L('比一般平面鏡更好：', 'Beats silver mirrors:'), x, 348, COL.dim, 21);
    T(c, fin(s, 4, 4.2, 0.5), L('① 100% 反射不耗損', '1. 100% reflection'), x, 396, C.aux, 22);
    T(c, fin(s, 4, 4.8, 0.5), L('② 鍍膜不會氧化脫落', '2. No coating tarnish'), x, 444, C.aux, 22);
  }

  /* ═══════════ 第 5 步：光纖結構與端面最大入射角 ═══════════ */
  function step5(c, s) {
    OR.panels(c, true);
    const fx0 = 152, fx1 = 598, cy = 296, ch = 56, clh = 34;

    /* 外層包層 n₂（上下兩帶）與內層核心 n₁ */
    c.fillStyle = 'rgba(77,210,255,0.12)';
    c.fillRect(fx0, cy - ch - clh, fx1 - fx0, clh);
    c.fillRect(fx0, cy + ch, fx1 - fx0, clh);
    c.fillStyle = 'rgba(77,210,255,0.30)';
    c.fillRect(fx0, cy - ch, fx1 - fx0, ch * 2);

    c.strokeStyle = C.surf; c.lineWidth = 2.4;
    c.strokeRect(fx0, cy - ch - clh, fx1 - fx0, (ch + clh) * 2);
    c.beginPath(); c.moveTo(fx0, cy - ch); c.lineTo(fx1, cy - ch);
    c.moveTo(fx0, cy + ch); c.lineTo(fx1, cy + ch); c.stroke();

    T(c, 1, L('外層包層 n₂（較小）', 'Cladding n₂ (smaller)'), 376, cy - ch - 17, COL.dim, 20);
    T(c, 1, L('內層核心 n₁（較大）', 'Core n₁ (larger)'), 472, cy, C.ref, 21);
    OR.normalLine(c, 52, cy, fx0 + 100, cy, 0.65);

    /* 角度過大的漏光虛線（先閃現對照） */
    const aLeak = fin(s, 5, 3.6, 0.6);
    if (aLeak > 0.02) {
      const bx = fx0 + 68;
      OR.ray(c, 58, cy + 88, fx0, cy, { col: C.refl, lw: 2.5, a: 0.45 * aLeak, dash: [6, 6], mid: false });
      OR.ray(c, fx0, cy, bx, cy - ch, { col: C.refl, lw: 2.5, a: 0.45 * aLeak, dash: [6, 6], mid: false });
      OR.ray(c, bx, cy - ch, bx + 58, cy - ch - 68, { col: C.refl, lw: 2.8, a: 0.65 * aLeak });
      T(c, 0.85 * aLeak, L('θ₀ 太大 → 穿出包層漏光', 'θ₀ too large → leaks out'), bx + 80, cy - ch - 62, C.refl, 20);
    }

    /* 容許角內的雷射光：端面折射 α → 側壁入射角 β ≥ θ_c 連續全反射前進 */
    const stepX = 128;
    const pts = [[46, cy + 56], [fx0, cy], [fx0 + stepX * 0.65, cy - ch], [fx0 + stepX * 1.95, cy + ch], [fx0 + stepX * 3.25, cy - ch], [fx1, cy - ch + 22]];
    for (let i = 0; i < pts.length - 1; i++) {
      OR.ray(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], { col: i === 0 ? C.inc : C.aux, lw: 4.4, pulse: s.u });
    }
    const wx = pts[2][0], wy = pts[2][1];
    OR.normalLine(c, wx, wy - 28, wx, wy + 54, 0.8);
    OR.angleArc(c, fx0, cy, 52, Math.PI, Math.atan2(56, -106), C.inc, 'θ₀', { rLab: 70 });
    OR.angleArc(c, fx0, cy, 54, 0, Math.atan2(-ch, stepX * 0.65), C.aux, 'α', { rLab: 72 });
    OR.angleArc(c, wx, wy, 36, Math.PI / 2, Math.atan2(ch, -stepX * 0.65), COL.yellow, 'β', { rLab: 52 });

    OR.titles(c, s.u, [
      [-1, 3.8, L('光纖核心 n₁ > 包層 n₂：端面折射角 α，打到側壁入射角 β ＝ 90° − α', 'Fibre n₁ > n₂: entering at α hits the cladding wall at β = 90° − α')],
      [4.0, 99, L('要讓 β ≥ θ_c 不漏光，端面最大入射正弦值 sinθ₀ ＝ √(n₁² − n₂²)！', 'Keeping β ≥ θ_c traps light whenever sinθ₀ ≤ √(n₁² − n₂²)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('光纖鎖光條件', 'Fibre acceptance'), x, 98, COL.yellow, 24);
    T(c, fin(s, 5, 0.5, 0.5), L('內密外疏：n₁ > n₂', 'Core > clad: n₁ > n₂'), x, 154, C.ref, 22);
    T(c, fin(s, 5, 1.5, 0.5), 'sinβ ≥ n₂ ÷ n₁', x, 208, COL.white, 23, 'center', true);
    T(c, fin(s, 5, 2.4, 0.5), 'β = 90°−α → cosα ≥ n₂/n₁', x, 258, COL.dim, 20, 'center', true);
    T(c, fin(s, 5, 3.4, 0.5), L('代入 sinθ₀ = n₁ sinα：', 'Use sinθ₀ = n₁ sinα:'), x, 316, COL.dim, 20);
    P(c, fin(s, 5, 4.3, 0.5), 'sinθ₀ ≤ √(n₁² − n₂²)', x, 378, COL.yellow, 22, 'center', true);
    T(c, fin(s, 5, 5.4, 0.5), L('右值稱為「數值孔徑 NA」', 'Numerical Aperture (NA)'), x, 452, C.aux, 21);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('otir', {
    canvas: 'cvs-otir',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
