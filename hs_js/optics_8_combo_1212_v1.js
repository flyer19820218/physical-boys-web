/* ==================================================================
   optics_8_combo_1212_v1.js ｜ optics_8 分頁 3「連續成像法、虛物與密接薄透鏡」
   5 步：1 接力成像　2 攔截與虛物　3 密接公式　4 凸配凹與度數　5 透鏡配平面鏡
   依賴：W5 → M3 → OL（optics_8_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OL) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp;
  const L = OL.L, T = M3.T, P = M3.P, fin = M3.fin, C = OL.C, PAN = OL.PAN;

  const CY = 292;

  /* ═══════════ 第 1 步：兩鏡分開較遠（d > q₁，中間實像當實物 p₂ > 0） ═══════════ */
  function step1(c, s) {
    OL.panels(c, true);
    /* 1 cm = 9 px：L1 在 x=176 (f1=10, p1=15 → q1=+30, m1=-2)；L2 在 d=42 cm 處 x=554 (p2=12, f2=8 → q2=24? 超出右欄，取 d=40, f2=15, p2=10 → 虛像，或 p1=20, f1=10 → q1=20, d=35 → p2=15, f2=10 → q2=30 超框；取 1 cm = 6.5 px！) */
    const K = 6.4, ox = 56, p1 = 18, f1 = 10; /* q1 = 22.5 cm, m1 = -1.25 */
    const q1 = 22.5, d = 38, f2 = 10, p2 = d - q1; /* p2 = +15.5 cm > 0 → q2 = 28.2 cm? 改 f2 = 9.3 → p2=15.5, f2=6.2 → q2=10.3 cm！取漂亮整數：
       p1 = 15, f1 = 10 → q1 = +30 cm (m1 = -2)；d = 45 cm → p2 = 45 - 30 = +15 cm，f2 = 6 cm → q2 = +10 cm (m2 = -2/3)！總寬 15+45+10 = 70 cm × 7.2 px = 504 px！超整齊！ */
    const S = 7.2, xO = 58, xL1 = xO + 15 * S, xI1 = xL1 + 30 * S, xL2 = xL1 + 45 * S, xI2 = xL2 + 10 * S;
    const ho = 44, h1 = -88, h2 = h1 * (-10 / 15); /* +58.7 正立實像！ */

    OL.axis(c, 34, 606, CY);
    OL.thinLens(c, xL1, CY, 150, 'convex');
    OL.thinLens(c, xL2, CY, 150, 'convex');
    T(c, 1, 'L₁ (f₁=10)', xL1, 118, C.ray2, 20, 'center', true);
    T(c, 1, 'L₂ (f₂=6)', xL2, 118, C.ray2, 20, 'center', true);
    OL.dot(c, xL1 - 10 * S, CY, C.ray2, 'F₁', 22);
    OL.dot(c, xL2 + 6 * S, CY, C.ray2, 'F₂', -18);

    OL.uprightArrow(c, xO, CY, ho, C.obj, { label: 'O' });
    OL.uprightArrow(c, xI1, CY, h1, COL.coral, { label: 'I₁', dy: 4 });
    OL.uprightArrow(c, xI2, CY, h2, C.img, { a: fin(s, 1, 2.2, 0.6), label: 'I₂' });

    /* 光 A（黃）：物點 → 通過物方焦點 F₁ → 過 L₁ 後平行主軸（高度＝像尖端 I₁ 的高度）→ L₂ → 過 L₂ 像方焦點 F₂ 到 I₂
       光 B（青）：物點 → 通過 L₁ 光心不偏折 → I₁ 尖端 → L₂ → I₂（兩條光都落在鏡片高度內） */
    const yA1 = CY - h1; /* 過 L₁ 後的高度 ＝ I₁ 尖端高度 */
    OL.ray(c, xO, CY - ho, xL1, yA1, { col: C.ray1, lw: 3.2, pulse: s.u });
    OL.ray(c, xL1, yA1, xL2, yA1, { col: C.ray1, lw: 3.2, a: fin(s, 1, 1.6, 0.5), pulse: s.u });
    OL.ray(c, xL2, yA1, xI2, CY - h2, { col: C.img, lw: 3.4, a: fin(s, 1, 2.2, 0.5), pulse: s.u });

    OL.ray(c, xO, CY - ho, xI1, CY - h1, { col: C.ray2, lw: 3.2, pulse: s.u });
    const yAtL2b = CY + ((CY - h1) - CY) * (45 / 30);
    OL.ray(c, xI1, CY - h1, xL2, yAtL2b, { col: C.ray2, lw: 3.2, a: fin(s, 1, 1.6, 0.5), pulse: s.u });
    OL.ray(c, xL2, yAtL2b, xI2, CY - h2, { col: C.img, lw: 3.4, a: fin(s, 1, 2.2, 0.5), pulse: s.u });

    OL.dimLine(c, xL1, 456, xI1, 456, COL.coral, 'q₁=30', { off: 20, size: 19 });
    OL.dimLine(c, xI1, 456, xL2, 456, COL.yellow, 'p₂=15', { off: 20, size: 19 });

    OL.titles(c, s.u, [
      [-1, 3.6, L('接力成像：第一片 L₁ 先在右方 q₁＝30 cm 處成倒立實像 I₁（m₁ ＝ −2）', 'Step 1: lens L₁ forms an inverted real image I₁ at q₁ = 30 cm (m₁ = −2)')],
      [3.8, 99, L('I₁ 變成第二片 L₂ 的實物（p₂ ＝ d − q₁ ＝ 15 cm），再成正立實像 I₂！', 'I₁ acts as a real object for L₂ (p₂ = d − q₁ = 15 cm), forming upright image I₂!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩鏡接力成像', 'Two-lens relay'), x, 98, COL.yellow, 24);
    T(c, 1, 'p₁=15, f₁=10 → q₁=+30', x, 152, COL.coral, 20, 'center', true);
    T(c, fin(s, 1, 1.5, 0.5), L('兩鏡距離 d = 45 cm：', 'Separation d = 45 cm:'), x, 206, COL.dim, 20);
    P(c, fin(s, 1, 2.0, 0.5), 'p₂ = d − q₁ = +15 cm', x, 256, COL.yellow, 21, 'center', true);
    T(c, fin(s, 1, 3.2, 0.5), '1/15 + 1/q₂ = 1/6 → +10', x, 318, C.img, 20, 'center', true);
    P(c, fin(s, 1, 4.2, 0.5), L('m_總 = m₁×m₂ = +4/3', 'm_tot = m₁×m₂ = +4/3'), x, 384, C.img, 21);
    T(c, fin(s, 1, 5.2, 0.5), L('倒立兩次 → 翻回正立！', 'Inverted twice → upright!'), x, 452, COL.white, 20);
  }

  /* ═══════════ 第 2 步：半路攔截與「虛物 p₂ < 0」 ═══════════ */
  function step2(c, s) {
    OL.panels(c, true);
    /* 同樣 p1=15, f1=10 → q1=+30；但把 L2 移近到 d=18 cm < 30 cm！
       此時 p2 = 18 - 30 = -12 cm（虛物！），設 f2 = +12 cm → 1/(-12) + 1/q2 = 1/12 → 1/q2 = 2/12 → q2 = +6 cm！ */
    const S = 8.8, xO = 58, xL1 = xO + 15 * S, xL2 = xL1 + 18 * S, xI1 = xL1 + 30 * S, xI2 = xL2 + 6 * S;
    const ho = 52, h1 = -104, h2 = h1 * (-6 / -12); /* m2 = -6/(-12) = +0.5 → h2 = -52 */

    OL.axis(c, 34, 606, CY);
    OL.thinLens(c, xL1, CY, 136, 'convex');
    OL.thinLens(c, xL2, CY, 136, 'convex');
    T(c, 1, 'L₁ (f₁=10)', xL1, 132, C.ray2, 20, 'center', true);
    T(c, 1, 'L₂ (f₂=12)', xL2, 132, COL.yellow, 20, 'center', true);

    OL.uprightArrow(c, xO, CY, ho, C.obj, { label: 'O' });
    /* 被攔截而未真正成形的虛物 I₁（虛線珊瑚色） */
    OL.uprightArrow(c, xI1, CY, h1, COL.coral, { dash: [5, 5], label: L('虛物 I₁', 'Virt. obj'), dy: 4 });
    OL.uprightArrow(c, xI2, CY, h2, C.img, { label: 'I₂', dy: 4 });

    /* L1 到 L2 的會聚光束，過 L2 後提前會聚到 I2（往 I1 的原路徑變虛線） */
    const yL2a = (CY - ho) + ((CY - h1) - (CY - ho)) * (18 / 30);
    const yL2b = CY + ((CY - h1) - CY) * (18 / 30);
    OL.ray(c, xO, CY - ho, xL1, CY - ho, { col: C.ray1, lw: 3.4, pulse: s.u });
    OL.ray(c, xL1, CY - ho, xL2, yL2a, { col: C.ray1, lw: 3.4, pulse: s.u });
    OL.ray(c, xL2, yL2a, xI1, CY - h1, { col: COL.coral, lw: 2.2, dash: [6, 5], mid: false });
    OL.ray(c, xL2, yL2a, xI2, CY - h2, { col: C.img, lw: 3.8, pulse: s.u });

    OL.ray(c, xO, CY - ho, xL2, yL2b, { col: C.ray2, lw: 3.4, pulse: s.u });
    OL.ray(c, xL2, yL2b, xI1, CY - h1, { col: COL.coral, lw: 2.2, dash: [6, 5], mid: false });
    OL.ray(c, xL2, yL2b, xI2, CY - h2, { col: C.img, lw: 3.8, pulse: s.u });

    OL.dimLine(c, xL1, 456, xL2, 456, COL.white, 'd=18', { off: 20, size: 20 });
    OL.dimLine(c, xL2, 456, xI1, 456, COL.coral, 'p₂ = −12', { off: 20, size: 20 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('把 L₂ 移到 I₁ 前面（d＝18 < q₁＝30）：會聚光還沒聚成點就被 L₂ 攔截！', 'Move L₂ ahead of I₁ (d = 18 < q₁ = 30): L₂ intercepts the converging beam early!')],
      [4.0, 99, L('未完成的 I₁ 在 L₂ 後方 12 cm，物距代負號 p₂ ＝ −12 cm（虛物），更快聚焦在 6 cm！', 'I₁ lies 12 cm behind L₂: plug in virtual object p₂ = −12 cm to focus even closer at 6 cm!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('什麼是「虛物」？', 'Virtual object (p₂<0)'), x, 98, COL.yellow, 22);
    T(c, 1, 'q₁ = +30 ,  d = 18 cm', x, 154, COL.white, 21, 'center', true);
    P(c, fin(s, 2, 1.0, 0.5), 'p₂ = 18 − 30 = −12 cm', x, 212, COL.coral, 21, 'center', true);
    T(c, fin(s, 2, 2.4, 0.5), L('照代高斯公式（f₂=+12）：', 'Plug into Gaussian law:'), x, 274, COL.dim, 20);
    T(c, fin(s, 2, 3.0, 0.5), '1/(−12) + 1/q₂ = 1/12', x, 322, COL.white, 21, 'center', true);
    P(c, fin(s, 2, 4.0, 0.5), L('q₂ = +6 cm（更早聚焦）', 'q₂ = +6 cm (closer)'), x, 386, C.img, 20);
    T(c, fin(s, 2, 5.0, 0.5), L('p₂ = d − q₁ 通殺實虛物！', 'p₂ = d − q₁ always works!'), x, 454, COL.yellow, 20);
  }

  /* ═══════════ 第 3 步：兩鏡緊貼 d → 0 推導 1/f = 1/f₁ + 1/f₂ ═══════════ */
  function step3(c, s) {
    OL.panels(c, true);
    const k = ease(OL.seg(s.u, 0.6, 3.4));
    const dPx = lerp(110, 18, k);
    const xL1 = 248, xL2 = xL1 + dPx;
    const f1 = 180, f2 = 180; /* 平行光入 L1 原本聚在 xL1 + 180，再經緊貼 L2 聚在 xL1 + 90！ */

    OL.axis(c, 34, 606, CY);
    OL.thinLens(c, xL1, CY, 136, 'convex', { hw: 11 });
    OL.thinLens(c, xL2, CY, 136, 'convex', { hw: 11 });

    const q1Px = f1, p2Px = dPx - q1Px, q2Px = 1 / (1 / f2 - 1 / p2Px);
    const xF1 = xL1 + q1Px, xF2 = xL2 + q2Px;

    [-92, -46, 46, 92].forEach(dy => {
      OL.ray(c, 44, CY + dy, xL1, CY + dy, { col: C.ray1, lw: 3, mid: false, pulse: s.u });
      const yAt2 = CY + dy * (1 - dPx / q1Px);
      OL.ray(c, xL1, CY + dy, xL2, yAt2, { col: C.ray2, lw: 3, mid: false });
      OL.ray(c, xL2, yAt2, xF1, CY, { col: COL.coral, lw: 1.8, a: 0.45, dash: [5, 5], mid: false });
      OL.ray(c, xL2, yAt2, xF2, CY, { col: C.img, lw: 3.2, mid: false, pulse: s.u });
    });

    OL.dot(c, xF1, CY, COL.coral, 'f₁', 24);
    OL.dot(c, xF2, CY, C.img, L('f_合', 'f_eq'), 24);

    OL.titles(c, s.u, [
      [-1, 3.5, L('把兩片薄透鏡慢慢推到緊貼（d → 0）：此時 p₂ ＝ −q₁', 'Slide the two thin lenses into contact (d → 0), so p₂ = −q₁')],
      [3.7, 99, L('兩次偏折能力直接相加：1/f_合 ＝ 1/f₁ ＋ 1/f₂，組合焦距變得更短！', 'Refracting powers add directly: 1/f_eq = 1/f₁ + 1/f₂, shortening focal length!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('密接薄透鏡公式', 'Lenses in contact'), x, 98, COL.yellow, 24);
    T(c, 1, L('d → 0 時 p₂ = −q₁', 'As d → 0: p₂ = −q₁'), x, 156, COL.white, 22);
    T(c, fin(s, 3, 1.4, 0.5), '1/p₁ + 1/q₁ = 1/f₁', x, 210, C.ray2, 22, 'center', true);
    T(c, fin(s, 3, 2.2, 0.5), '1/(−q₁) + 1/q₂ = 1/f₂', x, 258, C.ray2, 22, 'center', true);
    T(c, fin(s, 3, 3.2, 0.5), L('兩式相加消去 ±1/q₁：', 'Add both equations:'), x, 316, COL.dim, 20);
    P(c, fin(s, 3, 3.9, 0.5), L('1/f_合 = 1/f₁ + 1/f₂', '1/f_eq = 1/f₁ + 1/f₂'), x, 378, COL.yellow, 21);
    T(c, fin(s, 3, 4.9, 0.5), L('兩片 f=20 → f_合 = 10 cm', 'Two f=20 → f_eq = 10 cm'), x, 452, C.img, 20);
  }

  /* ═══════════ 第 4 步：凸透鏡配凹透鏡 ＆ 眼鏡屈光度相加 ═══════════ */
  function step4(c, s) {
    OL.panels(c, true);
    const xL1 = 222, xL2 = 246;
    OL.axis(c, 34, 606, CY);
    OL.thinLens(c, xL1, CY, 136, 'convex', { hw: 11 });
    OL.thinLens(c, xL2, CY, 136, 'concave', { hw: 11, edge: COL.coral, fill: 'rgba(255,128,64,0.20)' });

    /* f1 = +20 cm (115 px), f2 = -30 cm → f_eq = +60 cm (345 px) */
    const xF1 = xL1 + 115, xFeq = xL2 + 335;
    [-86, -42, 42, 86].forEach(dy => {
      OL.ray(c, 42, CY + dy, xL1, CY + dy, { col: C.ray1, lw: 3, mid: false, pulse: s.u });
      OL.ray(c, xL1, CY + dy, xF1, CY, { col: C.ray2, lw: 1.8, a: 0.42, dash: [5, 5], mid: false });
      OL.ray(c, xL2, CY + dy * (1 - (xL2 - xL1) / 115), xFeq, CY, { col: C.img, lw: 3.2, mid: false, pulse: s.u });
    });

    OL.dot(c, xF1, CY, C.ray2, 'f₁=+20', 24);
    OL.dot(c, xFeq, CY, C.img, L('f_合=+60', 'f_eq=+60'), 24);
    T(c, 1, '+5.0 D', xL1 - 18, 134, C.ray2, 20, 'right', true);
    T(c, 1, '−3.3 D', xL2 + 18, 134, COL.coral, 20, 'left', true);

    OL.titles(c, s.u, [
      [-1, 3.8, L('凸透鏡（f₁ ＝ +20 cm）緊貼凹透鏡（f₂ ＝ −30 cm）：正負號直接代進公式', 'Convex (f₁ = +20 cm) in contact with concave (f₂ = −30 cm): keep the signs!')],
      [4.0, 99, L('1/f_合 ＝ 1/20 − 1/30 ＝ +1/60 → 等效焦距 +60 cm（仍會聚，但焦距拉長）', '1/f_eq = 1/20 − 1/30 = +1/60 → f_eq = +60 cm (still converging, weaker)'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('凸配凹與屈光度', 'Convex + concave'), x, 98, COL.yellow, 24);
    T(c, 1, 'f₁ = +20 ,  f₂ = −30 cm', x, 156, COL.white, 21, 'center', true);
    T(c, fin(s, 4, 1.0, 0.5), L('1/f_合 = 1/20 + 1/(−30)', '1/f_eq = 1/20 + 1/(−30)'), x, 210, COL.white, 20, 'center', true);
    P(c, fin(s, 4, 2.2, 0.5), L('1/f_合 = +1/60 → +60', '1/f_eq = +1/60 → +60'), x, 272, C.img, 20, 'center', true);
    T(c, fin(s, 4, 3.4, 0.5), L('屈光度 D = 1 ÷ f(公尺)：', 'Power D = 1 ÷ f(m):'), x, 344, COL.dim, 20);
    P(c, fin(s, 4, 4.2, 0.5), L('D_合 = D₁ + D₂', 'D_eq = D₁ + D₂'), x, 402, COL.yellow, 23, 'center', true);
    T(c, fin(s, 4, 5.2, 0.5), L('度數一正一負直接相抵！', 'Powers add with signs!'), x, 464, COL.white, 20);
  }

  /* ═══════════ 第 5 步：凸透鏡＋平面鏡折返（自準直測焦距法） ═══════════ */
  function step5(c, s) {
    OL.panels(c, true);
    const xO = 142, xL = 338, xM = 516;
    OL.axis(c, 34, 606, CY);
    OL.thinLens(c, xL, CY, 136, 'convex');

    /* 平面鏡 */
    c.save(); c.strokeStyle = OL.C.mirror; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(xM, CY - 134); c.lineTo(xM, CY + 134); c.stroke();
    c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2;
    for (let y = CY - 126; y <= CY + 126; y += 18) {
      c.beginPath(); c.moveTo(xM, y); c.lineTo(xM + 11, y - 8); c.stroke();
    }
    c.restore();

    /* 自準直特例：物剛好在焦點 p = f = 196 px！過透鏡變平行光 → 垂直打平面鏡原路折返 → 再聚回同位置倒立等大實像！ */
    const ho = 68;
    OL.uprightArrow(c, xO, CY, ho, C.obj, { label: L('物 (p=f)', 'p = f') });
    const aBack = fin(s, 5, 2.2, 0.6);
    OL.uprightArrow(c, xO, CY, -ho, C.img, { a: aBack, label: L('倒立等大像', 'Inverted'), dy: 6 });

    /* 去程：物在 F，物點發出的光過透鏡後全部平行（斜率 sl ＝ ho／f，與過光心那條平行）
       打到平面鏡後水平分量反向、鉛直分量不變 → 回程仍是同斜率的平行光，過透鏡聚到焦平面 (xO, CY + ho) */
    const sl = ho / (xL - xO), dxM = xM - xL;
    const yHitA = CY - ho + sl * dxM; /* 黃光（原本平行主軸的那條）打到鏡面的高度 */
    const yHitM = CY + sl * dxM;      /* 藍光（過光心）打到鏡面的高度 */
    OL.ray(c, xO, CY - ho, xL, CY - ho, { col: C.ray1, lw: 3.4, pulse: s.u });
    OL.ray(c, xL, CY - ho, xM, yHitA, { col: C.ray1, lw: 3.4, pulse: s.u });
    OL.ray(c, xO, CY - ho, xL, CY, { col: C.ray2, lw: 3.4, pulse: s.u });
    OL.ray(c, xL, CY, xM, yHitM, { col: C.ray2, lw: 3.4, pulse: s.u });

    if (aBack > 0.02) {
      /* 回程：兩條光仍向下斜（同斜率 sl），在透鏡上的高度各增加 sl × dxM，之後都聚到 (xO, CY + ho) */
      [yHitA, yHitM].forEach(yM => {
        const yBackL = yM + sl * dxM;
        OL.ray(c, xM, yM, xL, yBackL, { col: C.img, lw: 3.4, a: aBack, pulse: s.u });
        OL.ray(c, xL, yBackL, xO, CY + ho, { col: C.img, lw: 3.4, a: aBack, pulse: s.u });
      });
    }
    OL.dot(c, xO, CY, COL.yellow, 'F', 22);
    T(c, 1, L('平面鏡', 'Mirror'), xM, 134, OL.C.mirror, 21);

    OL.titles(c, s.u, [
      [-1, 3.6, L('凸透鏡後方放一面平面鏡：當點光源剛好放在焦點 F 上，穿過透鏡變成平行光', 'Place a plane mirror behind a convex lens: an object at F sends parallel rays out')],
      [3.8, 99, L('平行光被平面鏡反射回來，再經透鏡聚焦回原處成倒立等大實像（自準直測焦距法）！', 'Reflected parallel rays refocus right at the same plane as an inverted equal real image!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('透鏡＋平面鏡折返', 'Lens + plane mirror'), x, 98, COL.yellow, 24);
    T(c, fin(s, 5, 0.5, 0.5), L('① 去程 p₁ = f → q₁ = ∞', '1. Out: p₁ = f → q₁ = ∞'), x, 158, C.ray1, 21);
    T(c, fin(s, 5, 1.6, 0.5), L('② 平面鏡把平行光彈回', '2. Mirror bounces rays'), x, 214, OL.C.mirror, 20);
    T(c, fin(s, 5, 2.6, 0.5), L('③ 回程平行光再聚於 f', '3. Return focuses at f'), x, 270, C.img, 21);
    P(c, fin(s, 5, 3.6, 0.5), L('物與倒立實像同位置！', 'Image lands on object!'), x, 340, COL.yellow, 20);
    T(c, fin(s, 5, 4.8, 0.5), L('與平面鏡距離無關！', 'Any mirror distance!'), x, 412, C.ray2, 21);
    T(c, fin(s, 5, 5.5, 0.5), L('實驗室最準的測 f 法', 'Autocollimation for f'), x, 460, COL.dim, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('ocombo', {
    canvas: 'cvs-ocombo',
    steps: [9, 10, 10, 9, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
