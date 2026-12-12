/* ==================================================================
   optics_7_snell_1212_v1.js ｜ optics_7 分頁 2「折射率 n 與平行介質」
   5 步：1 定義折射率　2 算折射角　3 多層平行板　4 玻璃磚側移　5 厚度與角度
   依賴：W5 → M3 → OR（optics_7_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OR) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OR.L, T = M3.T, P = M3.P, fin = M3.fin, C = OR.C, PAN = OR.PAN, DEG = OR.DEG;

  /* ═══════════ 第 1 步：定義折射率 n = c / v ═══════════ */
  function step1(c, s) {
    OR.panels(c, true);
    const rows = [
      { zh: '真空 / 空氣', en: 'Vacuum / Air', n: 1.00, vTxt: 'v = 1.00 c', col: COL.yellow, bg: 'rgba(255,224,102,0.10)', y: 152 },
      { zh: '水', en: 'Water', n: 4 / 3, vTxt: 'v = 0.75 c', col: C.ref, bg: C.water, y: 286 },
      { zh: '玻璃', en: 'Glass', n: 1.50, vTxt: 'v = 0.67 c', col: C.aux, bg: C.glass, y: 420 }
    ];
    const x0 = 42, barW = 548, barH = 88, lam0 = 78;

    rows.forEach(r => {
      c.save();
      c.fillStyle = r.bg; W5.rr(c, x0, r.y - barH / 2, barW, barH, 12); c.fill();
      c.lineWidth = 2; c.strokeStyle = W5.rgba(r.col, 0.55); c.stroke();
      c.beginPath(); W5.rr(c, x0 + 2, r.y - barH / 2 + 2, barW - 4, barH - 4, 10); c.clip();

      /* 同一頻率 f 的行進正弦波：波長 λ = λ₀/n，波速 v = c/n */
      const lam = lam0 / r.n, k = TAU / lam, om = TAU * 1.15;
      c.strokeStyle = r.col; c.lineWidth = 3.6;
      c.beginPath();
      for (let x = x0 + 135; x <= x0 + barW - 16; x += 3) {
        const yy = r.y + 10 - 20 * Math.sin(k * (x - (x0 + 135)) - om * s.u);
        if (x === x0 + 135) c.moveTo(x, yy); else c.lineTo(x, yy);
      }
      c.stroke();
      c.restore();

      T(c, 1, L(r.zh, r.en), x0 + 16, r.y - 16, COL.white, 22, 'left');
      T(c, 1, 'n = ' + (r.n === 4 / 3 ? '4/3' : r.n.toFixed(2)), x0 + 16, r.y + 18, r.col, 22, 'left', true);
      T(c, 1, r.vTxt, x0 + barW - 16, r.y - 24, r.col, 21, 'right', true);
    });

    OR.titles(c, s.u, [
      [-1, 3.8, L('折射率 n ＝ 真空光速 c ÷ 介質光速 v：n 愈大，跑得愈慢、波長愈短', 'Index n = c ÷ v: larger n means slower light and shorter wavelength')],
      [4.0, 99, L('把 v ＝ c ÷ n 代進波速比，就變成對稱的 n₁ sinθ₁ ＝ n₂ sinθ₂！', 'Substitute v = c ÷ n into the speed ratio to get n₁ sinθ₁ = n₂ sinθ₂!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('絕對折射率', 'Refractive index'), x, 102, COL.yellow, 24);
    P(c, fin(s, 1, 0.5, 0.5), 'n = c ÷ v  (n ≥ 1)', x, 162, COL.yellow, 24, 'center', true);
    T(c, fin(s, 1, 1.8, 0.5), 'v₁ ÷ v₂ = n₂ ÷ n₁', x, 232, C.ref, 23, 'center', true);
    T(c, fin(s, 1, 2.8, 0.5), L('代回波速比式：', 'Put into speed ratio:'), x, 296, COL.dim, 21);
    P(c, fin(s, 1, 3.8, 0.5), 'n₁ sinθ₁ = n₂ sinθ₂', x, 362, C.aux, 24, 'center', true);
    T(c, fin(s, 1, 5.0, 0.5), L('大 n 配小角，小 n 配大角', 'Large n ↔ small angle'), x, 444, COL.white, 22);
  }

  /* ═══════════ 第 2 步：算折射角（3-4-5 經典比例） ═══════════ */
  function step2(c, s) {
    OR.panels(c, true);
    const ox = 318, iy = 286;
    const th1 = Math.asin(0.8), th2 = Math.asin(0.6); /* 53.13° → 36.87° */

    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, iy, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - iy - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, iy, PAN.dx1 - PAN.dx0, PAN.y1 - iy);
    c.restore();

    c.save(); c.strokeStyle = C.surf; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(PAN.dx0 + 14, iy); c.lineTo(PAN.dx1 - 14, iy); c.stroke(); c.restore();
    OR.normalLine(c, ox, PAN.y0 + 18, ox, PAN.y1 - 18, 0.9);

    const R = 195;
    OR.ray(c, ox - Math.sin(th1) * R, iy - Math.cos(th1) * R, ox, iy, { col: C.inc, lw: 4.5, pulse: s.u });
    /* 部分反射光（53°） */
    OR.ray(c, ox, iy, ox + Math.sin(th1) * R * 0.82, iy - Math.cos(th1) * R * 0.82, { col: C.refl, lw: 2.6, a: 0.48, pulse: s.u });
    /* 折射光（37°） */
    const grow2 = ease(OR.seg(s.u, 0.8, 2.2));
    if (grow2 > 0.02) {
      OR.ray(c, ox, iy, ox + Math.sin(th2) * R * grow2, iy + Math.cos(th2) * R * grow2, { col: C.ref, lw: 4.5, pulse: s.u });
    }

    OR.angleArc(c, ox, iy, 62, -Math.PI / 2, -Math.PI / 2 - th1, C.inc, '53°', { fill: true, rLab: 86 });
    OR.angleArc(c, ox, iy, 52, -Math.PI / 2, -Math.PI / 2 + th1, C.refl, '53°', { a: 0.65, rLab: 76 });
    OR.angleArc(c, ox, iy, 74, Math.PI / 2, Math.PI / 2 - th2, C.ref, '37°', { a: fin(s, 2, 2.2, 0.5), fill: true, rLab: 98 });

    T(c, 1, L('空氣  n₁ = 1', 'Air  n₁ = 1'), PAN.dx0 + 22, PAN.y0 + 30, COL.yellow, 22, 'left');
    T(c, 1, L('水  n₂ = 4/3', 'Water  n₂ = 4/3'), PAN.dx0 + 22, PAN.y1 - 28, C.ref, 22, 'left');
    T(c, 0.75, L('部分反射', 'Partial refl.'), ox + 150, iy - 132, C.refl, 20);

    OR.titles(c, s.u, [
      [-1, 3.6, L('實戰計算：光從空氣（n₁＝1）以 53° 射入水中（n₂＝4/3）', 'Example: light from air (n₁ = 1) enters water (n₂ = 4/3) at 53°')],
      [3.8, 99, L('1 × sin53° ＝ (4/3) sinθ₂ → sinθ₂ ＝ 3/5 → 折射角 37°！', '1 × sin53° = (4/3) sinθ₂ → sinθ₂ = 3/5 → refracted angle 37°!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('代公式求 θ₂', 'Solve for θ₂'), x, 100, COL.yellow, 24);
    T(c, fin(s, 2, 0.4, 0.5), 'n₁ sinθ₁ = n₂ sinθ₂', x, 158, COL.white, 23, 'center', true);
    T(c, fin(s, 2, 1.4, 0.5), '1 × sin53° = (4/3) sinθ₂', x, 216, C.inc, 22, 'center', true);
    T(c, fin(s, 2, 2.4, 0.5), '4/5 = (4/3) sinθ₂', x, 272, COL.white, 23, 'center', true);
    P(c, fin(s, 2, 3.4, 0.5), 'sinθ₂ = 3/5 = 0.6', x, 342, C.ref, 23, 'center', true);
    P(c, fin(s, 2, 4.4, 0.5), 'θ₂ = 37°', x, 412, COL.yellow, 26, 'center', true);
    T(c, fin(s, 2, 5.2, 0.5), L('偏折角 53°−37° = 16°', 'Deflection = 16°'), x, 476, C.aux, 21);
  }

  /* ═══════════ 第 3 步：多層平行介質 ═══════════ */
  function step3(c, s) {
    OR.panels(c, true);
    const ys = [62, 176, 292, 408, 522];
    const ns = [1.00, 1.33, 1.60, 1.00];
    const cols = ['rgba(15,36,29,0)', C.water, 'rgba(138,112,214,0.28)', 'rgba(15,36,29,0)'];
    const names = [
      L('空氣 n₁ = 1.00', 'Air n₁ = 1.00'),
      L('水 n₂ = 1.33', 'Water n₂ = 1.33'),
      L('玻璃 n₃ = 1.60', 'Glass n₃ = 1.60'),
      L('空氣 n₁ = 1.00', 'Air n₁ = 1.00')
    ];

    /* 畫四層背景與界面 */
    for (let i = 0; i < 4; i++) {
      if (i === 1 || i === 2) {
        c.fillStyle = cols[i];
        c.fillRect(PAN.dx0 + 2, ys[i], PAN.dx1 - PAN.dx0 - 4, ys[i + 1] - ys[i]);
      }
      if (i > 0) {
        c.strokeStyle = C.surf; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(PAN.dx0 + 12, ys[i]); c.lineTo(PAN.dx1 - 12, ys[i]); c.stroke();
      }
      T(c, 1, names[i], PAN.dx0 + 18, ys[i] + 26, i === 0 || i === 3 ? COL.yellow : (i === 1 ? C.ref : '#d5b8ff'), 21, 'left');
    }

    /* 逐層追跡座標 */
    const th0 = 52 * DEG, inv = ns[0] * Math.sin(th0);
    const ths = ns.map(n => Math.asin(inv / n));
    const pts = [{ x: 145, y: ys[0] + 14 }];
    for (let i = 0; i < 4; i++) {
      const dy = (i === 3 ? ys[4] - 14 : ys[i + 1]) - pts[i].y;
      pts.push({ x: pts[i].x + dy * Math.tan(ths[i]), y: pts[i].y + dy });
    }

    const rCols = [C.inc, C.ref, '#d5b8ff', C.inc];
    for (let i = 0; i < 4; i++) {
      if (i < 3) OR.normalLine(c, pts[i + 1].x, ys[i + 1] - 48, pts[i + 1].x, ys[i + 1] + 48, 0.72);
      OR.ray(c, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, { col: rCols[i], lw: 4.2, pulse: s.u });
    }

    /* 標出頭尾角度相同 52° */
    OR.angleArc(c, pts[1].x, pts[1].y, 42, -Math.PI / 2, -Math.PI / 2 - ths[0], C.inc, '52°', { rLab: 60 });
    OR.angleArc(c, pts[2].x, pts[2].y, 44, -Math.PI / 2, -Math.PI / 2 - ths[1], C.ref, '36°', { rLab: 62 });
    OR.angleArc(c, pts[3].x, pts[3].y, 46, -Math.PI / 2, -Math.PI / 2 - ths[2], '#d5b8ff', '29°', { rLab: 64 });
    OR.angleArc(c, pts[3].x, pts[3].y, 44, Math.PI / 2, Math.PI / 2 - ths[3], C.inc, '52°', { fill: true, rLab: 64 });

    OR.titles(c, s.u, [
      [-1, 4.0, L('界面全部平行時，上一層的折射角剛好等於下一層的入射角（內錯角）', 'Parallel boundaries: each refracted angle equals the next incident angle')],
      [4.2, 99, L('連等式頭尾直接相等：不管中間夾幾層，出射角必等於原入射角！', 'Chain rule links first to last: exit angle always equals entry angle!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('多層平行介質', 'Parallel layers'), x, 100, COL.yellow, 24);
    T(c, fin(s, 3, 0.6, 0.5), L('法線全部互相平行', 'Normals are parallel'), x, 158, COL.white, 22);
    T(c, fin(s, 3, 1.8, 0.5), 'n₁ sinθ₁ = n₂ sinθ₂', x, 218, C.ref, 22, 'center', true);
    T(c, fin(s, 3, 2.8, 0.5), '= n₃ sinθ₃ = n₁ sinθ₄', x, 266, '#d5b8ff', 22, 'center', true);
    T(c, fin(s, 3, 4.0, 0.5), L('頭尾同為空氣 n₁：', 'Air on both sides:'), x, 336, COL.dim, 22);
    P(c, fin(s, 3, 4.6, 0.5), 'θ₄ = θ₁ = 52°', x, 396, COL.yellow, 25, 'center', true);
    T(c, fin(s, 3, 5.6, 0.5), L('出射光 ∥ 原入射光', 'Exit ray ∥ incident ray'), x, 468, C.aux, 22);
  }

  /* ═══════════ 平行玻璃磚共用繪圖（第 4、5 步） ═══════════ */
  function drawSlab(c, s, dPx, th1Deg, nSlab, showDerive) {
    const yTop = 205, yBot = yTop + dPx;
    const th1 = th1Deg * DEG, th2 = Math.asin(Math.sin(th1) / nSlab);
    const Ax = 225, Ay = yTop;
    const Bx = Ax + dPx * Math.tan(th2), By = yBot;

    /* 玻璃磚 */
    c.save();
    c.fillStyle = C.glass; W5.rr(c, 58, yTop, 524, dPx, 8); c.fill();
    c.lineWidth = 2.6; c.strokeStyle = 'rgba(77,210,255,0.75)'; c.stroke();
    c.restore();
    T(c, 1, L('玻璃磚 n = ', 'Glass n = ') + nSlab.toFixed(2), 74, yTop + 28, C.ref, 21, 'left');

    /* 厚度 d 標線 */
    OR.dimLine(c, 84, yTop, 84, yBot, COL.white, 'd', { off: -18, size: 23 });

    /* 法線 */
    OR.normalLine(c, Ax, PAN.y0 + 18, Ax, yBot + 24, 0.82);
    OR.normalLine(c, Bx, yTop - 16, Bx, PAN.y1 - 22, 0.55);

    /* 原入射方向虛線延長線 */
    const ux1 = Math.sin(th1), uy1 = Math.cos(th1);
    c.save();
    c.strokeStyle = 'rgba(255,224,102,0.42)'; c.lineWidth = 2.4; c.setLineDash([7, 7]);
    c.beginPath(); c.moveTo(Ax, Ay); c.lineTo(Ax + ux1 * 320, Ay + uy1 * 320); c.stroke();
    c.restore();

    /* 三段光路 */
    OR.ray(c, Ax - ux1 * 145, Ay - uy1 * 145, Ax, Ay, { col: C.inc, lw: 4.4, pulse: s.u });
    OR.ray(c, Ax, Ay, Bx, By, { col: C.ref, lw: 4.4, pulse: s.u });
    const outLen = Math.min(185, (PAN.y1 - 24 - By) / uy1);
    OR.ray(c, Bx, By, Bx + ux1 * outLen, By + uy1 * outLen, { col: C.inc, lw: 4.4, pulse: s.u });

    /* 從 B 對原入射延長線作垂線 H：側向位移 Δx */
    const abVecX = Bx - Ax, abVecY = By - Ay;
    const proj = abVecX * ux1 + abVecY * uy1;
    const Hx = Ax + ux1 * proj, Hy = Ay + uy1 * proj;
    const shiftPx = OR.lateralShift(dPx, th1, th2);

    c.save();
    c.strokeStyle = C.aux; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(Bx, By); c.lineTo(Hx, Hy); c.stroke();
    c.restore();
    OR.rightAngle(c, Hx, Hy, -ux1, -uy1, (Bx - Hx) / Math.max(1, shiftPx), (By - Hy) / Math.max(1, shiftPx), 12, C.aux, 1);

    /* 標角度與頂點 */
    OR.angleArc(c, Ax, Ay, 50, -Math.PI / 2, -Math.PI / 2 - th1, C.inc, 'θ₁', { rLab: 70 });
    OR.angleArc(c, Ax, Ay, 62, Math.PI / 2, Math.PI / 2 - th2, C.ref, 'θ₂', { rLab: 82 });
    if (showDerive) {
      OR.angleArc(c, Ax, Ay, 88, Math.PI / 2 - th2, Math.PI / 2 - th1, C.aux, 'θ₁−θ₂', { rLab: 118, size: 20 });
      [[Ax, Ay, 'A', -20, -14, COL.yellow], [Bx, By, 'B', -20, 18, C.ref], [Hx, Hy, 'H', 20, -12, C.aux]].forEach(([px, py, lb, dx, dy, col]) => {
        c.save(); c.fillStyle = col; c.beginPath(); c.arc(px, py, 5.5, 0, TAU); c.fill(); c.restore();
        T(c, 1, lb, px + dx, py + dy, col, 22, 'center', true);
      });
    }
    T(c, 1, 'Δx', (Bx + Hx) / 2 + 18, (By + Hy) / 2 + 22, C.aux, 24, 'left', true);

    return { th1, th2, shiftPx };
  }

  /* ═══════════ 第 4 步：玻璃磚側移推導 ═══════════ */
  function step4(c, s) {
    OR.panels(c, true);
    drawSlab(c, s, 148, 54, 1.55, true);

    OR.titles(c, s.u, [
      [-1, 3.8, L('穿出平行玻璃磚後：方向與原入射光完全平行，只往側邊平移 Δx', 'Exiting a parallel slab: ray stays parallel, shifted sideways by Δx')],
      [4.0, 99, L('斜邊 AB ＝ d ÷ cosθ₂，再乘 sin(θ₁ − θ₂) 就是側移量 Δx！', 'Path AB = d ÷ cosθ₂; multiply by sin(θ₁ − θ₂) to get lateral shift Δx!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('平行板側向位移', 'Lateral shift Δx'), x, 100, COL.yellow, 24);
    T(c, fin(s, 4, 0.8, 0.5), L('先看磚內斜邊 AB：', 'Path AB inside slab:'), x, 158, COL.dim, 21);
    T(c, fin(s, 4, 1.5, 0.5), 'AB = d ÷ cosθ₂', x, 204, C.ref, 23, 'center', true);
    T(c, fin(s, 4, 2.7, 0.5), L('再看直角 △ABH：', 'Right triangle △ABH:'), x, 268, COL.dim, 21);
    T(c, fin(s, 4, 3.4, 0.5), 'Δx = AB sin(θ₁ − θ₂)', x, 314, C.aux, 22, 'center', true);
    P(c, fin(s, 4, 4.5, 0.5), 'Δx = d sin(θ₁−θ₂)/cosθ₂', x, 392, COL.yellow, 20, 'center', true);
    T(c, fin(s, 4, 5.6, 0.5), L('出射方向永遠不變！', 'Same exit direction!'), x, 466, COL.white, 21);
  }

  /* ═══════════ 第 5 步：厚度與角度對側移的影響 ═══════════ */
  function step5(c, s) {
    OR.panels(c, true);
    /* 0→4.4s 磚變厚；4.6→9.0s 入射角變大 */
    const kD = ease(OR.seg(s.u, 0.6, 4.0));
    const kA = ease(OR.seg(s.u, 4.8, 8.2));
    const dCm = lerp(4.0, 9.0, kD), dPx = dCm * 18;
    const th1Deg = lerp(32, 64, kA), nSlab = 1.55;
    const r = drawSlab(c, s, dPx, th1Deg, nSlab, false);
    const shiftCm = OR.lateralShift(dCm, r.th1, r.th2);

    OR.titles(c, s.u, [
      [-1, 4.4, L('前半段：把玻璃磚厚度 d 加厚 → 側向位移 Δx 成正比變大', 'First: thicken the glass slab d → lateral shift Δx grows proportionally')],
      [4.6, 99, L('後半段：加大入射角 θ₁ → 側移 Δx 也跟著明顯增加！', 'Second: increase incident angle θ₁ → lateral shift Δx grows further!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('誰決定側移大小？', 'What controls Δx?'), x, 100, COL.yellow, 24);
    T(c, 1, 'd = ' + dCm.toFixed(1) + ' cm', x, 166, COL.white, 24, 'center', true);
    T(c, 1, 'θ₁ = ' + th1Deg.toFixed(0) + '° , θ₂ = ' + (r.th2 * OR.RAD).toFixed(1) + '°', x, 216, C.ref, 22, 'center', true);
    P(c, 1, 'Δx = ' + shiftCm.toFixed(2) + ' cm', x, 286, C.aux, 25, 'center', true);
    T(c, fin(s, 5, 1.2, 0.5), L('① d 愈厚 → Δx 愈大', '1. Thicker d → more Δx'), x, 362, COL.white, 21);
    T(c, fin(s, 5, 5.0, 0.5), L('② θ₁ 愈大 → Δx 愈大', '2. Larger θ₁ → more Δx'), x, 412, COL.white, 21);
    T(c, fin(s, 5, 6.2, 0.5), L('③ n 愈大 → Δx 愈大', '3. Larger n → more Δx'), x, 462, COL.yellow, 21);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('osnell', {
    canvas: 'cvs-osnell',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
