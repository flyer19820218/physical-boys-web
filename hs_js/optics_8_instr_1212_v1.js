/* ==================================================================
   optics_8_instr_1212_v1.js ｜ optics_8 分頁 5「複式顯微鏡與折射望遠鏡」
   5 步：1 放大鏡視角　2 顯微鏡光路　3 顯微鏡倍率　4 天文望遠鏡　5 兩儀器總整理
   依賴：W5 → M3 → OL（optics_8_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OL) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = OL.L, T = M3.T, P = M3.P, fin = M3.fin, C = OL.C, PAN = OL.PAN;

  /* 簡潔人眼圖示（朝左觀看，頂點在 (x, y)） */
  function drawEye(c, x, y, sc) {
    sc = sc || 1;
    c.save();
    c.translate(x, y); c.scale(sc, sc);
    c.strokeStyle = COL.white; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(26, -18); c.quadraticCurveTo(6, -10, 0, 0); c.quadraticCurveTo(6, 10, 26, 18); c.stroke();
    c.fillStyle = C.ray2;
    c.beginPath(); c.ellipse(9, 0, 4.5, 9.5, 0, 0, TAU); c.fill();
    c.restore();
  }

  /* 小角度弧線 */
  function angArc(c, cx, cy, r, a1, a2, col, txt, dx, dy) {
    let d = a2 - a1;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    c.save(); c.strokeStyle = col; c.lineWidth = 2.4;
    c.beginPath(); c.arc(cx, cy, r, a1, a1 + d, d < 0); c.stroke(); c.restore();
    if (txt) {
      const m = a1 + d * 0.5;
      T(c, 1, txt, cx + Math.cos(m) * (r + 18) + (dx || 0), cy + Math.sin(m) * (r + 18) + (dy || 0), col, 20, 'center', true);
    }
  }

  /* ═══════════ 第 1 步：明視距離視角 α₀ vs 放大鏡視角 β ═══════════ */
  function step1(c, s) {
    OL.panels(c, true);
    const yT = 178, yB = 398, xEye = 548;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 286); c.lineTo(610, 286); c.stroke(); c.restore();

    /* 上：裸眼明視距離 D = 25 cm，小視角 α₀ */
    const xO1 = 188, h = 34;
    OL.axis(c, 38, 594, yT);
    OL.uprightArrow(c, xO1, yT, h, COL.yellow, { label: 'h', dy: -2 });
    OL.ray(c, xO1, yT - h, xEye, yT, { col: C.ray1, lw: 3.4, pulse: s.u });
    angArc(c, xEye, yT, 72, Math.PI, Math.atan2(-h, xO1 - xEye), COL.yellow, 'α₀', -6, -4);
    drawEye(c, xEye, yT, 1);
    T(c, 1, L('裸眼（明視距離 25 cm）', 'Naked eye (near point 25 cm)'), 44, 92, COL.dim, 20, 'left');
    OL.dimLine(c, xO1, yT + 46, xEye, yT + 46, COL.white, 'D = 25 cm', { off: 18 });

    /* 下：凸透鏡放大鏡（物放焦點 f_e 處），大視角 β */
    const xL = 472, fe = 104, xO2 = xL - fe;
    OL.axis(c, 38, 594, yB);
    OL.thinLens(c, xL, yB, 70, 'convex', { hw: 14 });
    OL.dot(c, xO2, yB, C.ray2, 'F_e', 22);
    OL.uprightArrow(c, xO2, yB, h, COL.yellow, { label: 'h', dy: -2 });
    /* 過鏡心光線斜率 h / fe，平行主軸光線折後與其平行進入眼睛 */
    const sl = h / fe;
    OL.ray(c, xO2, yB - h, xEye, yB + sl * (xEye - xL), { col: C.ray2, lw: 3.4, pulse: s.u });
    OL.ray(c, xO2, yB - h, xL, yB - h, { col: C.ray1, lw: 3.2, mid: false });
    OL.ray(c, xL, yB - h, xEye, yB - h + sl * (xEye - xL), { col: C.ray2, lw: 3.4, pulse: s.u });
    /* 虛像方向反向延伸線 */
    OL.ray(c, 118, yB - sl * (xL - 118), xO2, yB - h, { col: COL.green, lw: 2.2, dash: [6, 5], mid: false });
    angArc(c, xL, yB, 56, Math.PI, Math.atan2(-h, -fe), COL.green, 'β', -4, -6);
    drawEye(c, xEye, yB + 6, 1);
    T(c, 1, L('放大鏡（物放焦點 F_e 放鬆看遠）', 'Magnifier (object at F_e, relaxed)'), 44, 316, COL.green, 20, 'left');
    OL.dimLine(c, xO2, yB + 54, xL, yB + 54, C.ray2, 'f_e', { off: 18 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('物體在視網膜上的大小由「視角」決定：裸眼最近看清距離 D＝25 cm，最大視角 α₀ ≈ h/25', 'Apparent size depends on visual angle: at near point D = 25 cm, naked angle α₀ ≈ h/25')],
      [4.0, 99, L('透過焦距 f_e 的放大鏡把物移近到焦點處，視角拉大成 β ≈ h/f_e → 角放大率 M_e ＝ 25 ÷ f_e！', 'A magnifier lets the object sit at f_e so β ≈ h/f_e → angular magnification M_e = 25 ÷ f_e!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('視角與角放大率', 'Angular magnification'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('明視距離 D = 25 cm', 'Near point D = 25 cm'), x, 148, COL.white, 21);
    T(c, fin(s, 1, 1.3, 0.5), 'α₀ ≈ tan α₀ = h ÷ 25', x, 198, COL.yellow, 20, 'center', true);
    T(c, fin(s, 1, 2.3, 0.5), L('物在 F_e（眼睛放鬆）：', 'Object at F_e (relaxed):'), x, 254, COL.dim, 20);
    T(c, fin(s, 1, 2.8, 0.5), 'β ≈ tan β = h ÷ f_e', x, 294, COL.green, 20, 'center', true);
    P(c, fin(s, 1, 3.8, 0.5), 'M_e = β/α₀ = 25 ÷ f_e', x, 366, COL.yellow, 21, 'center', true);
    T(c, fin(s, 1, 4.8, 0.5), L('成在 25 cm 處：1+25/f_e', 'Image at 25 cm: 1+25/f_e'), x, 444, C.ray2, 20);
  }

  /* 共用複式顯微鏡幾何（步驟 2 & 3） */
  function drawMicroscope(c, s, showDims) {
    const cy = 264;
    /* 精確高斯參數：xP=66(h=+25), xO=156(p1=90,fo=60) → xI1=336(q1=180,h1=-50)
       目鏡 xE=426(p2=90,fe=150,Fe=276) → xI2=201(q2=-225,h2=-125) */
    const xP = 66, h0 = 25, xO = 156, fo = 60, xI1 = 336, h1 = -50;
    const xE = 426, fe = 150, xFe = xE - fe, xI2 = 201, h2 = -125, xEye = 556;

    OL.axis(c, 36, 596, cy);
    OL.thinLens(c, xO, cy, 66, 'convex', { hw: 13 });
    OL.thinLens(c, xE, cy, 108, 'convex', { hw: 17 });
    T(c, 1, L('物鏡', 'Obj.'), xO, cy - 82, C.ray2, 21);
    T(c, 1, L('目鏡', 'Eye.'), xE, cy - 122, C.ray2, 21);

    OL.dot(c, xO - fo, cy, C.ray2, 'F_o', 22);
    OL.dot(c, xO + fo, cy, C.ray2, 'F_o\'', -18);
    OL.dot(c, xFe, cy, COL.coral, 'F_e', -18);

    /* 原物 O */
    OL.uprightArrow(c, xP, cy, h0, COL.yellow, { label: 'O', dy: -2 });

    /* 物鏡兩條主光線 → 聚成倒立放大實像 I₁ (336, cy+50) */
    const yTip0 = cy - h0, yTip1 = cy - h1, yTip2 = cy - h2;
    /* 光線 A：平行主軸 → 過 F_o' → I₁ → 續延到目鏡 xE */
    const slA = (yTip1 - yTip0) / (xI1 - xO);
    const yEA = yTip1 + slA * (xE - xI1);
    OL.ray(c, xP, yTip0, xO, yTip0, { col: C.ray1, lw: 3.0, mid: false });
    OL.ray(c, xO, yTip0, xE, yEA, { col: C.ray1, lw: 3.0, pulse: s.u });
    /* 光線 B：過物鏡鏡心 (xO, cy) → I₁ → 續延到目鏡 xE */
    const slB = (yTip1 - cy) / (xI1 - xO);
    const yEB = cy + slB * (xE - xO);
    OL.ray(c, xP, yTip0, xE, yEB, { col: C.ray2, lw: 3.0, pulse: s.u });

    /* 第一次實像 I₁ */
    OL.uprightArrow(c, xI1, cy, h1, COL.coral, { label: 'I₁', dy: 4 });

    /* 目鏡折射後彷彿由虛像尖端 (xI2, yTip2) 發散進入人眼 */
    [yEA, yEB].forEach((yHit, idx) => {
      const slOut = (yHit - yTip2) / (xE - xI2);
      OL.ray(c, xE, yHit, xEye - 4, yHit + slOut * (xEye - 4 - xE), {
        col: idx === 0 ? C.ray1 : C.ray2, lw: 3.2, pulse: s.u
      });
      OL.ray(c, xI2, yTip2, xE, yHit, { col: COL.green, lw: 2.0, dash: [6, 5], mid: false, a: 0.78 });
    });

    /* 最終倒立大虛像 I₂ */
    OL.uprightArrow(c, xI2, cy, h2, COL.green, { dash: [7, 5], label: L('虛像 I₂', 'Virtual I₂'), dx: -8, dy: 6 });
    drawEye(c, xEye, cy + 46, 1.05);

    if (showDims) {
      OL.dimLine(c, xO + fo, cy - 102, xI1, cy - 102, COL.yellow, L('筒長 L（F_o′→I₁）', 'Tube L (F_o′→I₁)'), { off: -18 });
      OL.dimLine(c, xO, cy + 166, xI1, cy + 166, COL.coral, '|m_o| ≈ L/f_o', { off: 18 });
      OL.dimLine(c, xI1, cy + 166, xE, cy + 166, COL.green, 'M_e = 25/f_e', { off: 18, dx: 34, dy: 30 });
    }
  }

  /* ═══════════ 第 2 步：複式顯微鏡兩次成像光路 ═══════════ */
  function step2(c, s) {
    OL.panels(c, true);
    drawMicroscope(c, s, false);

    OL.titles(c, s.u, [
      [-1, 3.8, L('標本 O 貼近短焦距物鏡焦點外（f_o ＜ p_o ＜ 2f_o），先在鏡筒內成「倒立放大實像 I₁」', 'Specimen O just outside F_o (f_o < p_o < 2f_o) forms an inverted magnified real image I₁')],
      [4.0, 99, L('實像 I₁ 剛好落在目鏡焦點 F_e 內側，目鏡當放大鏡再放大成最終「倒立大虛像 I₂」！', 'I₁ falls inside eyepiece focus F_e, producing a final inverted magnified virtual image I₂!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('顯微鏡兩次接力', 'Two-stage microscope'), x, 96, COL.yellow, 23);
    T(c, fin(s, 2, 0.4, 0.5), L('1. 物鏡（f_o 極短）：', '1. Objective (tiny f_o):'), x, 148, C.ray2, 20);
    T(c, fin(s, 2, 1.0, 0.5), 'f_o < p_o < 2f_o', x, 184, COL.white, 21, 'center', true);
    T(c, fin(s, 2, 1.7, 0.5), L('→ 倒立放大實像 I₁', '→ Inverted real I₁'), x, 222, COL.coral, 21);
    T(c, fin(s, 2, 2.7, 0.5), L('2. 目鏡（當放大鏡）：', '2. Eyepiece (magnifier):'), x, 282, C.ray2, 20);
    T(c, fin(s, 2, 3.3, 0.5), L('I₁ 落在 F_e 內側', 'I₁ sits inside F_e'), x, 318, COL.white, 21);
    P(c, fin(s, 2, 4.2, 0.5), L('最終：倒立放大虛像', 'Inverted virtual image'), x, 386, COL.green, 20);
    T(c, fin(s, 2, 5.0, 0.5), L('上下顛倒、左右相反', 'Upside-down & reversed'), x, 452, COL.dim, 20);
  }

  /* ═══════════ 第 3 步：複式顯微鏡總放大率 ═══════════ */
  function step3(c, s) {
    OL.panels(c, true);
    drawMicroscope(c, s, true);

    OL.titles(c, s.u, [
      [-1, 3.8, L('物鏡橫向放大率 |m_o| ＝ q₁/p_o ≈ L ÷ f_o；目鏡角放大率 M_e ＝ 25 ÷ f_e', 'Objective lateral power |m_o| ≈ L ÷ f_o; eyepiece angular power M_e = 25 ÷ f_e')],
      [4.0, 99, L('兩段倍率相乘：顯微鏡總放大率 |M| ≈ (L ÷ f_o) × (25 ÷ f_e)，物鏡與目鏡焦距都要短！', 'Total magnification |M| ≈ (L ÷ f_o) × (25 ÷ f_e): both f_o and f_e must be short!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('顯微鏡倍率公式', 'Microscope formula'), x, 96, COL.yellow, 23);
    T(c, fin(s, 3, 0.5, 0.5), L('物鏡橫向放大：', 'Objective lateral:'), x, 148, COL.dim, 20);
    T(c, fin(s, 3, 1.0, 0.5), '|m_o| ≈ L ÷ f_o', x, 184, COL.coral, 22, 'center', true);
    T(c, fin(s, 3, 2.0, 0.5), L('目鏡視角放大：', 'Eyepiece angular:'), x, 238, COL.dim, 20);
    T(c, fin(s, 3, 2.5, 0.5), 'M_e = 25 ÷ f_e', x, 274, COL.green, 22, 'center', true);
    P(c, fin(s, 3, 3.6, 0.5), 'M = −(L/f_o)×(25/f_e)', x, 352, COL.yellow, 20, 'center', true);
    T(c, fin(s, 3, 4.6, 0.5), L('f_o、f_e 越短 → 倍率越高', 'Short f_o, f_e → high M'), x, 434, COL.white, 20);
  }

  /* ═══════════ 第 4 步：克卜勒天文望遠鏡（L = f_o + f_e，M = f_o / f_e） ═══════════ */
  function step4(c, s) {
    OL.panels(c, true);
    const cy = 272, xO = 136, fo = 244, xF = xO + fo, fe = 96, xE = xF + fe, xEye = 562;
    OL.axis(c, 36, 596, cy);
    OL.thinLens(c, xO, cy, 114, 'convex', { hw: 18 });
    OL.thinLens(c, xE, cy, 78, 'convex', { hw: 14 });
    T(c, 1, L('長焦物鏡', 'Long Obj.'), xO, cy - 130, C.ray2, 21);
    T(c, 1, L('短焦目鏡', 'Short Eye.'), xE, cy - 94, C.ray2, 21);

    /* 遠方星體斜平行光（斜率 tan α = +0.15）聚於共同焦點 F_o = F_e (xF, cy + 36.6) */
    const slIn = 0.15, h1 = -fo * slIn, yTip = cy - h1; /* yTip = cy + 36.6 */
    const slOut = (cy - yTip) / (xE - xF); /* -36.6 / 96 = -0.381（向上陡斜率 β） */

    [-52, 0, 44].forEach((yOff, idx) => {
      const yAtO = cy + yOff;
      const yStart = yAtO - slIn * (xO - 42);
      OL.ray(c, 42, yStart, xO, yAtO, { col: C.ray1, lw: 3.2, pulse: s.u });
      /* 物鏡後皆通過焦平面 (xF, yTip) 再到達目鏡 xE */
      const slMid = (yTip - yAtO) / fo;
      const yAtE = yTip + slMid * fe;
      OL.ray(c, xO, yAtO, xE, yAtE, { col: idx === 1 ? C.ray2 : C.ray1, lw: 3.2, pulse: s.u });
      /* 因為 yTip 在目鏡焦平面 F_e 上，出射光彼此平行，斜率皆為 slOut */
      OL.ray(c, xE, yAtE, xEye - 4, yAtE + slOut * (xEye - 4 - xE), { col: COL.green, lw: 3.2, pulse: s.u });
    });

    OL.dot(c, xF, cy, COL.yellow, 'F_o=F_e', -18);
    OL.uprightArrow(c, xF, cy, h1, COL.coral, { label: 'I₁', dx: -18, dy: 4 });
    angArc(c, xO, cy, 66, 0, Math.atan(slIn), COL.yellow, 'α', 8, 4);
    angArc(c, xE, cy, 48, Math.PI, Math.PI + Math.atan(slOut), COL.green, 'β', -8, -4);
    drawEye(c, xEye, cy + 16, 1.05);

    OL.dimLine(c, xO, cy + 148, xF, cy + 148, C.ray2, 'f_o', { off: 18 });
    OL.dimLine(c, xF, cy + 148, xE, cy + 148, COL.green, 'f_e', { off: 18 });
    OL.dimLine(c, xO, cy + 194, xE, cy + 194, COL.yellow, 'L = f_o + f_e', { off: 18 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('遠方星光平行射入長焦距物鏡，在焦點 F_o 聚成「倒立縮小實像 I₁」（像高 h ≈ f_o × α）', 'Distant parallel starlight focuses at F_o as an inverted diminished real image (h ≈ f_o × α)')],
      [4.0, 99, L('令 F_o 與 F_e 重合（筒長 L ＝ f_o＋f_e），出射視角 β ≈ h/f_e → 角放大率 M ＝ f_o ÷ f_e！', 'Aligning F_o = F_e (L = f_o + f_e) gives exit angle β ≈ h/f_e → M = f_o ÷ f_e!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('克卜勒天文望遠鏡', 'Keplerian telescope'), x, 96, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), L('p_o → ∞：像成於 F_o', 'p_o → ∞: image at F_o'), x, 148, COL.white, 20);
    T(c, fin(s, 4, 1.3, 0.5), L('倒立縮小實像 h = f_o α', 'Diminished I₁: h = f_o α'), x, 196, COL.coral, 20);
    T(c, fin(s, 4, 2.2, 0.5), L('F_o 與 F_e 重合看無限遠', 'F_o = F_e (relaxed eye)'), x, 246, C.ray2, 20);
    T(c, fin(s, 4, 3.0, 0.5), L('鏡筒長 L = f_o + f_e', 'Tube L = f_o + f_e'), x, 294, COL.white, 21);
    P(c, fin(s, 4, 3.9, 0.5), '|M| = β/α = f_o ÷ f_e', x, 366, COL.yellow, 21, 'center', true);
    T(c, fin(s, 4, 4.8, 0.5), L('物鏡 f_o 越長倍率越高！', 'Longer f_o → higher M!'), x, 444, COL.green, 20);
  }

  /* ═══════════ 第 5 步：顯微鏡 vs 望遠鏡總整理（含伽利略補充） ═══════════ */
  function step5(c, s) {
    OL.panels(c, true);
    const yT = 178, yB = 398;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 288); c.lineTo(610, 288); c.stroke(); c.restore();

    /* 上：複式顯微鏡摘要圖（物鏡 p=64、q=188 → 放大 q/p；光 1 過物鏡光心不偏折，在目鏡 f_e=140 折向眼睛） */
    const h0 = 18, xP = 74, xLo = 138, xI = 326, xLe = 424, feS = 140;
    const mo = (xI - xLo) / (xLo - xP), hI = h0 * mo;              /* 像高 ＝ 物高 × q/p */
    const sl1 = h0 / (xLo - xP), yE = yT + (xLe - xP) * sl1 - h0;  /* 光 1 打到目鏡的高度（相對 yT） */
    const slOut = sl1 - (yE - yT) / feS;                           /* 薄透鏡：出射斜率 ＝ 入射斜率 − 高度 ÷ f */
    OL.axis(c, 38, 592, yT);
    OL.uprightArrow(c, xP, yT, h0, COL.yellow);
    OL.thinLens(c, xLo, yT, 50, 'convex', { hw: 11 });
    OL.uprightArrow(c, xI, yT, -hI, COL.coral, { label: L('放大實像', 'Mag. real'), dy: 4, size: 20 });
    OL.thinLens(c, xLe, yT, 90, 'convex', { hw: 14 });
    OL.ray(c, xP, yT - h0, xLe, yE, { col: C.ray2, lw: 2.8, pulse: s.u });
    OL.ray(c, xLe, yE, 540, yE + slOut * (540 - xLe), { col: COL.green, lw: 3.0, pulse: s.u });
    drawEye(c, 548, yE + slOut * (540 - xLe), 0.92);
    T(c, 1, L('複式顯微鏡：f_o 極短 ＋ f_e 短', 'Microscope: tiny f_o + short f_e'), 44, 94, COL.yellow, 21, 'left');

    /* 下：克卜勒望遠鏡摘要圖（F_o ＝ F_e：目鏡離 I₁ 的距離就是 f_e；斜平行光聚在物鏡焦平面 f_o × tanα） */
    const xLo2 = 138, xI2 = 366, xLe2 = 448, fo2 = xI2 - xLo2, fe2 = xLe2 - xI2, tA = 0.149;
    const hI2 = fo2 * tA;                      /* 像高 ＝ f_o × tanα（在軸下方） */
    const yA = -20;                            /* 取一條入射時在軸上方 20 px 打到物鏡的光 */
    const sM = tA - yA / fo2;                  /* 過物鏡後的斜率 */
    const yE2 = yA + sM * (xLe2 - xLo2);       /* 打到目鏡的高度 */
    const sE = sM - yE2 / fe2;                 /* 過目鏡後的斜率（與過光心的光平行） */
    OL.axis(c, 38, 592, yB);
    OL.thinLens(c, xLo2, yB, 74, 'convex', { hw: 15 });
    OL.uprightArrow(c, xI2, yB, -hI2, COL.coral, { label: L('縮小實像', 'Dim. real'), dy: 6, size: 20 });
    OL.thinLens(c, xLe2, yB, 66, 'convex', { hw: 12 });
    OL.ray(c, 44, yB + yA - tA * (xLo2 - 44), xLo2, yB + yA, { col: C.ray1, lw: 2.8, pulse: s.u });
    OL.ray(c, xLo2, yB + yA, xLe2, yB + yE2, { col: C.ray2, lw: 2.8, pulse: s.u });
    OL.ray(c, xLe2, yB + yE2, 540, yB + yE2 + sE * (540 - xLe2), { col: COL.green, lw: 3.0, pulse: s.u });
    drawEye(c, 548, yB + yE2 + sE * (540 - xLe2), 0.92);
    T(c, 1, L('天文望遠鏡：f_o 極長 ＋ f_e 短', 'Telescope: very long f_o + short f_e'), 44, 316, C.ray2, 21, 'left');

    OL.titles(c, s.u, [
      [-1, 3.8, L('關鍵差異在物鏡：顯微鏡看近物要「短 f_o 先放大」；望遠鏡看遠星要「長 f_o 拉大焦平面像高」', 'Key difference: microscope uses tiny f_o to magnify; telescope uses long f_o'), ],
      [4.0, 99, L('兩者最終皆成倒立虛像；若將望遠鏡目鏡改為凹透鏡（伽利略式），則可看正立虛像！', 'Both form inverted virtual images; a concave eyepiece (Galilean) gives upright view!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩大儀器總整理', 'Instrument summary'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.4, 0.5), L('顯微鏡：(L/f_o)(25/f_e)', 'Micro: (L/f_o)(25/f_e)'), x, 150, COL.yellow, 20, 'center', true);
    T(c, fin(s, 5, 1.1, 0.5), L('→ 物鏡成倒立放大實像', '→ Obj: magnified real'), x, 188, COL.coral, 20);
    T(c, fin(s, 5, 2.0, 0.5), L('望遠鏡：|M| = f_o ÷ f_e', 'Tele: |M| = f_o ÷ f_e'), x, 246, C.ray2, 20, 'center', true);
    T(c, fin(s, 5, 2.7, 0.5), L('→ 物鏡成倒立縮小實像', '→ Obj: diminished real'), x, 284, COL.coral, 20);
    P(c, fin(s, 5, 3.6, 0.5), L('目鏡皆當放大鏡看虛像', 'Eyepiece is magnifier'), x, 354, COL.green, 20);
    T(c, fin(s, 5, 4.5, 0.5), L('補充：伽利略式凹目鏡', 'Note: Galilean concave'), x, 418, COL.dim, 20);
    T(c, fin(s, 5, 4.9, 0.5), L('筒長 f_o−|f_e|，成正立像', 'L = f_o−|f_e|, upright'), x, 452, COL.dim, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('oinstr', {
    canvas: 'cvs-oinstr',
    steps: [9, 10, 9, 10, 9],
    draw(c, s) {
      STEPS[s.n](c, s);
    }
  });
})();
