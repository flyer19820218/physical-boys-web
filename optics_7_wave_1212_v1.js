/* ==================================================================
   optics_7_wave_1212_v1.js ｜ optics_7 分頁 1「惠更斯波前：用幾何推導司乃耳定律」
   5 步：1 波前過界面　2 頻率不變　3 共用斜邊　4 推導 sin 比值　5 換角度驗證
   依賴：W5 → M3 → OR（optics_7_common）
   物理：平面波從介質一（v₁, λ₁）斜射入介質二（v₂, λ₂），頻率 f 不變，
         沿界面水平波數 k₁ sinθ₁ ＝ k₂ sinθ₂ 自動連續銜接。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OR) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OR.L, T = M3.T, P = M3.P, fin = M3.fin, C = OR.C, PAN = OR.PAN, DEG = OR.DEG;

  const IY = 292, AX = 315;
  const V_RATIO = 1.5; /* v1 / v2 = 3 / 2 */

  /* 繪製連續銜接的平面波束（上層介質一、下層介質二） */
  function drawWaveBeam(c, th1, lam1, t, per, o) {
    o = o || {};
    const th2 = Math.asin(Math.sin(th1) / V_RATIO), lam2 = lam1 / V_RATIO;
    const hw1 = o.hw || 96;
    const wSurf = hw1 / Math.cos(th1); /* 界面上的半截寬 */
    const hw2 = wSurf * Math.cos(th2);
    const ux1 = Math.sin(th1), uy1 = Math.cos(th1), px1 = Math.cos(th1), py1 = -Math.sin(th1);
    const ux2 = Math.sin(th2), uy2 = Math.cos(th2), px2 = Math.cos(th2), py2 = -Math.sin(th2);
    const ph = (t / per) % 1;

    /* 下層慢介質底色 */
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, IY, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - IY - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, IY, PAN.dx1 - PAN.dx0, PAN.y1 - IY);
    /* 下層光束淡帶與波前 */
    c.fillStyle = 'rgba(255,128,64,0.08)';
    c.beginPath();
    c.moveTo(AX - wSurf - ux2 * 40, IY - uy2 * 40);
    c.lineTo(AX + wSurf - ux2 * 40, IY - uy2 * 40);
    c.lineTo(AX + wSurf + ux2 * 360, IY + uy2 * 360);
    c.lineTo(AX - wSurf + ux2 * 360, IY + uy2 * 360);
    c.closePath(); c.fill();

    c.strokeStyle = W5.rgba(C.refl, o.frontA == null ? 0.78 : o.frontA);
    c.lineWidth = 3;
    for (let m = -8; m <= 10; m++) {
      const s = (m + ph) * lam2;
      const cx = AX + ux2 * s, cy = IY + uy2 * s;
      c.beginPath();
      c.moveTo(cx - px2 * hw2, cy - py2 * hw2);
      c.lineTo(cx + px2 * hw2, cy + py2 * hw2);
      c.stroke();
    }
    c.restore();

    /* 上層快介質波前 */
    c.save();
    c.beginPath(); c.rect(PAN.dx0 + 2, PAN.y0 + 2, PAN.dx1 - PAN.dx0 - 4, IY - PAN.y0 - 2); c.clip();
    c.fillStyle = 'rgba(77,210,255,0.08)';
    c.beginPath();
    c.moveTo(AX - wSurf - ux1 * 360, IY - uy1 * 360);
    c.lineTo(AX + wSurf - ux1 * 360, IY - uy1 * 360);
    c.lineTo(AX + wSurf + ux1 * 40, IY + uy1 * 40);
    c.lineTo(AX - wSurf + ux1 * 40, IY + uy1 * 40);
    c.closePath(); c.fill();

    c.strokeStyle = W5.rgba(C.ref, o.frontA == null ? 0.78 : o.frontA);
    c.lineWidth = 3;
    for (let m = -8; m <= 10; m++) {
      const s = (m + ph) * lam1;
      const cx = AX + ux1 * s, cy = IY + uy1 * s;
      c.beginPath();
      c.moveTo(cx - px1 * hw1, cy - py1 * hw1);
      c.lineTo(cx + px1 * hw1, cy + py1 * hw1);
      c.stroke();
    }
    c.restore();

    /* 界面、法線、中央光線 */
    c.save();
    c.strokeStyle = C.surf; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, IY); c.lineTo(PAN.dx1 - 12, IY); c.stroke();
    c.restore();
    OR.normalLine(c, AX, PAN.y0 + 18, AX, PAN.y1 - 18, 0.9);

    const r1 = 195, r2 = 195;
    OR.ray(c, AX - ux1 * r1, IY - uy1 * r1, AX, IY, { col: C.inc, lw: 4.2, mid: 0.52 });
    OR.ray(c, AX, IY, AX + ux2 * r2, IY + uy2 * r2, { col: C.aux, lw: 4.2, mid: 0.55 });

    /* 介質標籤 */
    T(c, 1, L('介質一（快 v₁）', 'Medium 1 (fast v₁)'), PAN.dx0 + 20, PAN.y0 + 28, C.ref, 22, 'left');
    T(c, 1, L('介質二（慢 v₂）', 'Medium 2 (slow v₂)'), PAN.dx0 + 20, PAN.y1 - 26, C.refl, 22, 'left');

    return { th2, lam2, ux1, uy1, px1, py1, ux2, uy2, px2, py2 };
  }

  /* ═══════════ 第 1 步：波前過界面 ═══════════ */
  function step1(c, s) {
    OR.panels(c, true);
    const th1 = Math.asin(0.75); /* 48.6° → th2 = 30.0° */
    const g = drawWaveBeam(c, th1, 66, s.u, 1.15);

    OR.angleArc(c, AX, IY, 58, -Math.PI / 2, -Math.PI / 2 - th1, C.inc, 'θ₁', { rLab: 80 });
    OR.angleArc(c, AX, IY, 68, Math.PI / 2, Math.PI / 2 - g.th2, C.aux, 'θ₂', { rLab: 90 });

    /* 直角記號：光線 ⊥ 波前 */
    const qx = AX - g.ux1 * 115, qy = IY - g.uy1 * 115;
    OR.rightAngle(c, qx, qy, g.ux1, g.uy1, g.px1, g.py1, 13, COL.white, fin(s, 1, 1.0, 0.5));

    OR.titles(c, s.u, [
      [-1, 3.8, L('一排平行波前斜切過界面：先碰下層的一端先減速', 'Parallel wavefronts cross the boundary: one side slows first')],
      [4.0, 99, L('下層波前變密、整排折向法線', 'Wavefronts pack closer below and pivot toward the normal'), C.inc]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('觀察波前與光線', 'Wavefronts & rays'), x, 102, COL.yellow, 24);
    T(c, fin(s, 1, 0.6, 0.5), L('波前 ⊥ 行進光線', 'Fronts ⊥ light rays'), x, 162, COL.white, 22);
    T(c, fin(s, 1, 1.6, 0.5), L('上層：波速 v₁ 較快', 'Top: faster speed v₁'), x, 218, C.ref, 22);
    T(c, fin(s, 1, 2.4, 0.5), L('下層：波速 v₂ 較慢', 'Bot: slower speed v₂'), x, 266, C.refl, 22);
    T(c, fin(s, 1, 3.6, 0.5), L('波前間距縮小：', 'Spacing shrinks:'), x, 332, COL.dim, 22);
    P(c, fin(s, 1, 4.1, 0.5), 'λ₂ < λ₁ ,  θ₂ < θ₁', x, 382, COL.yellow, 23, 'center', true);
    T(c, fin(s, 1, 5.2, 0.5), L('偏向法線！', 'Bends toward normal!'), x, 456, C.aux, 24);
  }

  /* ═══════════ 第 2 步：頻率不變 ═══════════ */
  function step2(c, s) {
    OR.panels(c, true);
    const th1 = Math.asin(0.75), per = 1.15, lam1 = 66;
    const g = drawWaveBeam(c, th1, lam1, s.u, per, { frontA: 0.68 });

    /* 界面節拍點 P：每過一道波前閃一下 */
    const ph = (s.u / per) % 1, pulse = Math.pow(Math.cos(Math.PI * ph), 8);
    W5.glow(c, AX, IY, 22 + 16 * pulse, COL.yellow, 0.45 + 0.45 * pulse);
    c.save(); c.fillStyle = COL.yellow; c.beginPath(); c.arc(AX, IY, 6, 0, TAU); c.fill(); c.restore();
    T(c, 1, 'P', AX + 20, IY - 18, COL.yellow, 23, 'left', true);

    /* 標出上下層波長 λ₁、λ₂ */
    const aL = fin(s, 2, 1.0, 0.5);
    const b1x = AX - g.ux1 * 132 + g.px1 * 108, b1y = IY - g.uy1 * 132 + g.py1 * 108;
    OR.dimLine(c, b1x, b1y, b1x + g.ux1 * lam1, b1y + g.uy1 * lam1, COL.yellow, 'λ₁ = v₁T', { a: aL, off: -26, size: 22 });
    const b2x = AX + g.ux2 * 82 + g.px2 * 108, b2y = IY + g.uy2 * 82 + g.py2 * 108;
    OR.dimLine(c, b2x, b2y, b2x + g.ux2 * g.lam2, b2y + g.uy2 * g.lam2, C.aux, 'λ₂ = v₂T', { a: aL, off: -26, size: 22 });

    OR.titles(c, s.u, [
      [-1, 3.8, L('盯住界面上的 P 點：上層來幾道波，下層就送走幾道波', 'Watch point P: every arriving crest launches one crest below')],
      [4.0, 99, L('頻率 f 與週期 T 不變 → 波長和波速成正比', 'Frequency f and period T stay fixed → λ scales with v'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('跨界面的不變量', 'Boundary invariant'), x, 102, COL.yellow, 24);
    T(c, fin(s, 2, 0.6, 0.5), L('波峰不在界面堆積', 'No crests pile up at P'), x, 160, COL.white, 22);
    P(c, fin(s, 2, 1.5, 0.5), L('頻率 f₁ = f₂ = f', 'Freq: f₁ = f₂ = f'), x, 216, C.ref, 23, 'center', true);
    T(c, fin(s, 2, 2.7, 0.5), L('同一個週期 T 內：', 'In one period T:'), x, 282, COL.dim, 22);
    T(c, fin(s, 2, 3.3, 0.5), 'λ₁ = v₁T ,  λ₂ = v₂T', x, 330, COL.white, 23, 'center', true);
    P(c, fin(s, 2, 4.4, 0.5), 'λ₁ ÷ λ₂ = v₁ ÷ v₂', x, 404, COL.yellow, 24, 'center', true);
    T(c, fin(s, 2, 5.4, 0.5), L('顏色（頻率）不會變', 'Frequency sets colour'), x, 472, C.aux, 22);
  }

  /* ═══════════ 第 3、4 步共用的雙直角三角形幾何（放大圖） ═══════════ */
  function drawHuygensTriangles(c, s, stepNum, showAngles) {
    const Ax = 166, BpX = 486, hyp = BpX - Ax; /* AB' = 320 px */
    const th1 = Math.asin(0.75), th2 = Math.asin(0.50); /* 48.6°, 30.0° */
    const ux1 = Math.sin(th1), uy1 = Math.cos(th1), px1 = Math.cos(th1), py1 = -Math.sin(th1);
    const ux2 = Math.sin(th2), uy2 = Math.cos(th2);

    /* B = A + (hyp cosθ₁)·(px1, py1)；A' = A + (hyp sinθ₂)·(ux2, uy2) */
    const abLen = hyp * Math.cos(th1), bbLen = hyp * Math.sin(th1);
    const Bx = Ax + px1 * abLen, By = IY + py1 * abLen;
    const aaLen = hyp * Math.sin(th2);
    const ApX = Ax + ux2 * aaLen, ApY = IY + uy2 * aaLen;

    /* 下層底色與界面 */
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, IY, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - IY - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, IY, PAN.dx1 - PAN.dx0, PAN.y1 - IY);
    c.restore();
    c.save();
    c.strokeStyle = C.surf; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(PAN.dx0 + 14, IY); c.lineTo(PAN.dx1 - 14, IY); c.stroke();
    c.restore();

    /* 兩處法線 */
    OR.normalLine(c, Ax, PAN.y0 + 22, Ax, PAN.y1 - 22, 0.75);
    if (showAngles) OR.normalLine(c, BpX, PAN.y0 + 70, BpX, PAN.y1 - 60, 0.45);

    /* 前進推進動畫（第 3 步 0.5→3.4s 推進，第 4 步直接到位但有移動光點） */
    const prog = stepNum === 3 ? ease(OR.seg(s.u, 0.5, 3.4)) : 1;

    /* 三角形淡填色 */
    const aTri = stepNum === 3 ? fin(s, 3, 3.5, 0.6) : 1;
    if (aTri > 0.02) {
      c.save(); c.globalAlpha *= aTri * 0.16;
      c.fillStyle = C.ref; c.beginPath(); c.moveTo(Ax, IY); c.lineTo(Bx, By); c.lineTo(BpX, IY); c.closePath(); c.fill();
      c.fillStyle = C.aux; c.beginPath(); c.moveTo(Ax, IY); c.lineTo(ApX, ApY); c.lineTo(BpX, IY); c.closePath(); c.fill();
      c.restore();
    }

    /* 入射延伸光線（A 與 B 兩條） */
    OR.ray(c, Ax - ux1 * 120, IY - uy1 * 120, Ax, IY, { col: C.inc, lw: 3.2, a: 0.65, pulse: s.u });
    OR.ray(c, Bx - ux1 * 85, By - uy1 * 85, Bx + ux1 * bbLen * prog, By + uy1 * bbLen * prog, { col: C.inc, lw: 4.4, pulse: s.u });

    /* 折射光線（A → A'） */
    OR.ray(c, Ax, IY, Ax + ux2 * aaLen * prog, IY + uy2 * aaLen * prog, { col: C.refl, lw: 4.4, pulse: s.u });
    if (prog > 0.98) {
      OR.ray(c, ApX, ApY, ApX + ux2 * 70, ApY + uy2 * 70, { col: C.refl, lw: 3, a: 0.45, mid: false });
      OR.ray(c, BpX, IY, BpX + ux2 * 95, IY + uy2 * 95, { col: C.refl, lw: 3, a: 0.45, mid: false });
    }

    /* 波前 AB（t = 0）與波前 A'B'（t = T） */
    c.save();
    c.strokeStyle = C.ref; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(Ax, IY); c.lineTo(Bx, By); c.stroke();
    if (prog > 0.02) {
      const p1x = lerp(Ax, ApX, prog), p1y = lerp(IY, ApY, prog);
      const p2x = lerp(Bx, BpX, prog), p2y = lerp(By, IY, prog);
      c.strokeStyle = C.aux; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(p1x, p1y); c.lineTo(p2x, p2y); c.stroke();
    }
    c.restore();

    /* 直角記號：∠B = 90°, ∠A' = 90° */
    OR.rightAngle(c, Bx, By, -px1, -py1, ux1, uy1, 14, COL.white, aTri);
    OR.rightAngle(c, ApX, ApY, -ux2, -uy2, (BpX - ApX) / Math.hypot(BpX - ApX, IY - ApY), (IY - ApY) / Math.hypot(BpX - ApX, IY - ApY), 14, COL.white, aTri);

    /* 共用斜邊 AB'（黃色加粗強調） */
    const aHyp = stepNum === 3 ? fin(s, 3, 3.8, 0.5) : 1;
    if (aHyp > 0.02) {
      c.save(); c.globalAlpha *= aHyp;
      c.strokeStyle = COL.yellow; c.lineWidth = 6.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(Ax, IY); c.lineTo(BpX, IY); c.stroke();
      c.restore();
    }

    /* 頂點圓點與標籤 */
    [[Ax, IY, 'A', -20, -18, COL.yellow],
     [Bx, By, 'B', 0, -22, C.ref],
     [BpX, IY, "B'", 20, -18, COL.yellow],
     [ApX, ApY, "A'", -22, 18, C.refl]].forEach(([px, py, lb, dx, dy, col], idx) => {
      if (idx >= 2 && prog < 0.95) return;
      c.save(); c.fillStyle = col; c.beginPath(); c.arc(px, py, 6.5, 0, TAU); c.fill(); c.restore();
      T(c, 1, lb, px + dx, py + dy, col, 24, 'center', true);
    });

    /* 邊長標籤 */
    T(c, prog > 0.6 ? 1 : 0, 'v₁T', (Bx + BpX) / 2 + 34, (By + IY) / 2 - 12, C.inc, 24, 'center', true);
    T(c, prog > 0.6 ? 1 : 0, 'v₂T', (Ax + ApX) / 2 - 36, (IY + ApY) / 2 + 8, C.refl, 24, 'center', true);

    if (showAngles) {
      /* 波前與界面夾角 θ₁, θ₂ */
      const angAB = Math.atan2(By - IY, Bx - Ax);
      OR.angleArc(c, Ax, IY, 56, 0, angAB, C.ref, 'θ₁', { fill: true, rLab: 76, dy: -2 });
      const angBpAp = Math.atan2(ApY - IY, ApX - BpX);
      OR.angleArc(c, BpX, IY, 68, Math.PI, angBpAp, C.aux, 'θ₂', { fill: true, rLab: 90, dy: 4 });
      /* 光線與法線夾角 θ₁（左上對照） */
      OR.angleArc(c, Ax, IY, 44, -Math.PI / 2, -Math.PI / 2 - th1, C.inc, 'θ₁', { rLab: 62 });
    } else {
      T(c, aHyp, L('共用斜邊 AB\'', 'Shared AB\''), (Ax + BpX) / 2, IY - 22, COL.yellow, 22);
    }
  }

  /* ═══════════ 第 3 步：共用斜邊 ═══════════ */
  function step3(c, s) {
    OR.panels(c, true);
    drawHuygensTriangles(c, s, 3, false);

    OR.titles(c, s.u, [
      [-1, 3.5, L('經過一個週期 T：右端 B 走到 B\'，左端 A 發出的波走到 A\'', 'Over one period T: B reaches B\' while wavelet from A reaches A\'')],
      [3.7, 99, L('上下兩個直角三角形，剛好共用同一條斜邊 AB\'！', 'Top and bottom right triangles share the exact same hypotenuse AB\'!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('抓出幾何骨架', 'Geometric skeleton'), x, 102, COL.yellow, 24);
    T(c, fin(s, 3, 0.8, 0.5), L('波前 AB（t = 0）', 'Wavefront AB (t = 0)'), x, 162, C.ref, 22);
    T(c, fin(s, 3, 2.2, 0.5), L('波前 A\'B\'（t = T）', 'Wavefront A\'B\' (t = T)'), x, 212, C.aux, 22);
    T(c, fin(s, 3, 3.4, 0.5), 'BB\' = v₁T   (∠B = 90°)', x, 276, C.inc, 22, 'center', true);
    T(c, fin(s, 3, 4.0, 0.5), 'AA\' = v₂T   (∠A\' = 90°)', x, 326, C.refl, 22, 'center', true);
    P(c, fin(s, 3, 4.9, 0.5), L('共用斜邊：AB\'', 'Shared side: AB\''), x, 402, COL.yellow, 24);
    T(c, fin(s, 3, 5.8, 0.5), L('下一步用 sin 串起來', 'Next: connect with sin'), x, 468, COL.dim, 22);
  }

  /* ═══════════ 第 4 步：推導 sin 比值 ═══════════ */
  function step4(c, s) {
    OR.panels(c, true);
    drawHuygensTriangles(c, s, 4, true);

    OR.titles(c, s.u, [
      [-1, 4.0, L('波前 ⊥ 光線、界面 ⊥ 法線 → 波前與界面夾角也等於 θ₁、θ₂', 'Front ⊥ ray and surface ⊥ normal → wavefront angles are also θ₁ and θ₂')],
      [4.2, 99, L('相除消掉 AB\' 與 T：正弦比值恆等於波速比值！', 'Divide out AB\' and T: the ratio of sines equals the speed ratio!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('司乃耳定律推導', 'Deriving Snell\'s law'), x, 98, COL.yellow, 24);
    T(c, fin(s, 4, 0.6, 0.5), 'sinθ₁ = v₁T ÷ AB\'', x, 158, C.ref, 23, 'center', true);
    T(c, fin(s, 4, 1.8, 0.5), 'sinθ₂ = v₂T ÷ AB\'', x, 210, C.aux, 23, 'center', true);
    T(c, fin(s, 4, 3.1, 0.5), L('兩式相除消去 AB\'、T：', 'Divide both equations:'), x, 274, COL.dim, 21);
    P(c, fin(s, 4, 4.0, 0.5), 'sinθ₁ / sinθ₂ = v₁ / v₂', x, 334, COL.yellow, 22, 'center', true);
    P(c, fin(s, 4, 5.4, 0.5), L('= λ₁ / λ₂ = 定值', '= λ₁ / λ₂ = const.'), x, 396, C.aux, 22);
    T(c, fin(s, 4, 6.4, 0.5), L('不是 θ₁ / θ₂ 成定值！', 'Not θ₁ / θ₂!'), x, 466, C.refl, 22);
  }

  /* ═══════════ 第 5 步：換角度驗證 ═══════════ */
  function step5(c, s) {
    OR.panels(c, true);
    /* 在 30° 與 60° 之間平滑切換（前 4.2 秒 30°，4.2→5.6 秒轉到 60°） */
    const k = ease(OR.seg(s.u, 4.0, 5.5));
    const deg1 = lerp(30, 60, k), th1 = deg1 * DEG;
    const g = drawWaveBeam(c, th1, 64, s.u, 1.1, { hw: 76, frontA: 0.55 });
    const deg2 = g.th2 * OR.RAD;

    OR.angleArc(c, AX, IY, 64, -Math.PI / 2, -Math.PI / 2 - th1, C.inc, deg1.toFixed(0) + '°', { fill: true, rLab: 90 });
    OR.angleArc(c, AX, IY, 76, Math.PI / 2, Math.PI / 2 - g.th2, C.aux, deg2.toFixed(1) + '°', { fill: true, rLab: 102 });

    OR.titles(c, s.u, [
      [-1, 3.9, L('固定 v₁ : v₂ ＝ 3 : 2（比值 1.50），先看 θ₁ ＝ 30°', 'Fix v₁ : v₂ = 3 : 2 (1.50). First test θ₁ = 30°')],
      [4.1, 99, L('把入射角加倍成 60°：θ₁/θ₂ 變了，但 sinθ₁/sinθ₂ 仍是 1.50！', 'Double θ₁ to 60°: θ₁/θ₂ changes, yet sinθ₁/sinθ₂ stays 1.50!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, 'v₁ ÷ v₂ = 1.50', x, 100, COL.yellow, 24, 'center', true);
    T(c, 1, L('實驗一：θ₁ = 30°', 'Case 1: θ₁ = 30°'), x, 156, C.ref, 22);
    T(c, 1, 'θ₂ = 19.5°, θ₁/θ₂ = 1.54', x, 198, COL.dim, 21, 'center', true);
    T(c, 1, 'sin30°/sin19.5° = 1.50', x, 240, C.aux, 22, 'center', true);

    const a2 = fin(s, 5, 4.4, 0.6);
    T(c, a2, L('實驗二：θ₁ = 60°', 'Case 2: θ₁ = 60°'), x, 306, C.inc, 22);
    T(c, a2, 'θ₂ = 35.3°, θ₁/θ₂ = 1.70', x, 348, C.refl, 21, 'center', true);
    T(c, a2, 'sin60°/sin35.3° = 1.50', x, 390, C.aux, 22, 'center', true);
    P(c, fin(s, 5, 5.8, 0.5), L('sin 比值永遠守恆！', 'Sine ratio stays fixed!'), x, 464, COL.yellow, 22);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('owave', {
    canvas: 'cvs-owave',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
