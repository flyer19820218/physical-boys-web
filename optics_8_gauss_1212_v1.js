/* ==================================================================
   optics_8_gauss_1212_v1.js ｜ optics_8 分頁 2「高斯成像公式 1/p ＋ 1/q ＝ 1/f 與放大率」
   5 步：1 光心相似△　2 焦點相似△　3 合成高斯式　4 正負號通則　5 物像最短 4f
   依賴：W5 → M3 → OL（optics_8_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OL) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OL.L, T = M3.T, P = M3.P, fin = M3.fin, C = OL.C, PAN = OL.PAN;

  const CY = 282;

  /* 相似三角形推導主畫面（第 1～3 步共用） */
  function drawGaussProof(c, s, highlightPair) {
    const lx = 292, f = 92, p = 196, ho = 88;
    const g = OL.gauss(p, f), q = g.q, hi = ho * g.m; /* q ≈ 173.3, hi ≈ -77.8 */
    const ox = lx - p, ix = lx + q, f1x = lx - f, f2x = lx + f;

    OL.axis(c, 36, 606, CY);
    OL.thinLens(c, lx, CY, 148, 'convex');

    /* 相似三角形色塊高亮 */
    if (highlightPair === 1 || highlightPair === 3) {
      c.save(); c.fillStyle = 'rgba(255,224,102,0.14)';
      c.beginPath(); c.moveTo(ox, CY); c.lineTo(ox, CY - ho); c.lineTo(lx, CY); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(ix, CY); c.lineTo(ix, CY - hi); c.lineTo(lx, CY); c.closePath(); c.fill();
      c.restore();
    }
    if (highlightPair === 2 || highlightPair === 3) {
      c.save(); c.fillStyle = 'rgba(77,210,255,0.16)';
      c.beginPath(); c.moveTo(lx, CY); c.lineTo(lx, CY - ho); c.lineTo(f2x, CY); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(ix, CY); c.lineTo(ix, CY - hi); c.lineTo(f2x, CY); c.closePath(); c.fill();
      c.restore();
    }

    /* 光線一：平行主軸 → 過右焦點 F₂ */
    OL.ray(c, ox, CY - ho, lx, CY - ho, { col: C.ray2, lw: 3.6, pulse: s.u });
    OL.ray(c, lx, CY - ho, ix + 34, CY - hi + (-hi / (q - f)) * 34, { col: C.ray2, lw: 3.6, pulse: s.u });

    /* 光線二：過光心 O 直線前進不偏折 */
    OL.ray(c, ox, CY - ho, ix + 34, CY - hi + (-hi / (p + q)) * 34, { col: C.ray1, lw: 3.6, pulse: s.u });

    OL.uprightArrow(c, ox, CY, ho, C.obj, { label: 'h_o' });
    OL.uprightArrow(c, ix, CY, hi, C.img, { label: '|h_i|' });

    OL.dot(c, f1x, CY, C.ray2, 'F₁', 22);
    OL.dot(c, lx, CY, COL.white, 'O', 22);
    OL.dot(c, f2x, CY, C.ray2, 'F₂', -18);
    if (highlightPair >= 2) OL.dot(c, lx, CY - ho, C.ray2, 'M', -18);

    /* 下方距離尺寸線 p, f, q−f, q */
    OL.dimLine(c, ox, 444, lx, 444, C.obj, 'p', { off: 20 });
    if (highlightPair === 2) {
      OL.dimLine(c, lx, 444, f2x, 444, C.ray2, 'f', { off: 20 });
      OL.dimLine(c, f2x, 444, ix, 444, COL.green, 'q − f', { off: 20 });
    } else {
      OL.dimLine(c, lx, 444, ix, 444, C.img, 'q', { off: 20 });
      OL.dimLine(c, lx, 488, f2x, 488, C.ray2, 'f', { off: 18 });
    }
  }

  /* ═══════════ 第 1 步：第一組光心相似三角形（放大率 q / p） ═══════════ */
  function step1(c, s) {
    OL.panels(c, true);
    drawGaussProof(c, s, 1);

    OL.titles(c, s.u, [
      [-1, 3.8, L('先看通過鏡心 O 直行不偏折的黃色光線：對頂角相等，圍出兩個相似直角三角形', 'Follow the yellow ray straight through centre O: vertical angles form two similar triangles')],
      [4.0, 99, L('像高除以物高剛好等於像距除以物距：|m| ＝ |h_i| ÷ h_o ＝ q ÷ p！', 'Image-to-object height ratio equals the distance ratio: |m| = |h_i| ÷ h_o = q ÷ p!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('第一對相似三角形', 'Pair 1: centre O'), x, 100, COL.yellow, 24);
    T(c, fin(s, 1, 0.6, 0.5), L('過光心 O 不偏折', 'Straight through O'), x, 160, COL.white, 22);
    T(c, fin(s, 1, 1.6, 0.5), L('左黃△ 相似於 右黃△', 'Left △ ~ Right △'), x, 214, C.obj, 22);
    P(c, fin(s, 1, 2.8, 0.5), '|h_i| ÷ h_o = q ÷ p', x, 282, COL.yellow, 22, 'center', true);
    T(c, fin(s, 1, 4.0, 0.5), L('倒立加負號定義放大率：', 'Signed magnification:'), x, 356, COL.dim, 20);
    P(c, fin(s, 1, 4.6, 0.5), 'm = −q ÷ p', x, 412, C.img, 25, 'center', true);
  }

  /* ═══════════ 第 2 步：第二組焦點相似三角形（(q − f) / f） ═══════════ */
  function step2(c, s) {
    OL.panels(c, true);
    drawGaussProof(c, s, 2);

    OL.titles(c, s.u, [
      [-1, 3.8, L('再看平行主軸入鏡、折過右焦點 F₂ 的青色光線：鏡上截高 MO ＝ h_o', 'Now follow the cyan parallel ray through focus F₂: lens intercept MO = h_o')],
      [4.0, 99, L('以 F₂ 為對頂角的兩青色直角三角形相似：|h_i| ÷ h_o ＝ (q − f) ÷ f！', 'Similar cyan triangles meeting at F₂ give |h_i| ÷ h_o = (q − f) ÷ f!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('第二對相似三角形', 'Pair 2: focus F₂'), x, 100, COL.yellow, 24);
    T(c, fin(s, 2, 0.6, 0.5), L('MO = h_o（平行線等高）', 'MO = h_o (parallel ray)'), x, 160, COL.white, 21);
    T(c, fin(s, 2, 1.6, 0.5), L('左青△ 相似於 右青△', 'Left cyan △ ~ Right △'), x, 214, C.ray2, 21);
    T(c, fin(s, 2, 2.6, 0.5), L('底邊長分別為 f 與 q−f', 'Bases are f and q − f'), x, 268, COL.dim, 21);
    P(c, fin(s, 2, 3.6, 0.5), '|h_i| / h_o = (q−f) / f', x, 340, C.ray2, 21, 'center', true);
    T(c, fin(s, 2, 4.8, 0.5), L('下一步把兩式連起來！', 'Next: equate the two!'), x, 430, COL.yellow, 21);
  }

  /* ═══════════ 第 3 步：兩式相等推導 1/p + 1/q = 1/f ═══════════ */
  function step3(c, s) {
    OL.panels(c, true);
    drawGaussProof(c, s, 3);

    OL.titles(c, s.u, [
      [-1, 3.8, L('兩個比例都等於 |h_i| ÷ h_o：令 q ÷ p ＝ (q − f) ÷ f', 'Both ratios equal |h_i| ÷ h_o, so q ÷ p = (q − f) ÷ f')],
      [4.0, 99, L('兩邊同除以 q 再把 1/f 移項，就長出對稱的高斯公式 1/p ＋ 1/q ＝ 1/f！', 'Divide both sides by q and rearrange: out pops 1/p + 1/q = 1/f!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('合併消去高度比', 'Algebraic finish'), x, 96, COL.yellow, 24);
    T(c, fin(s, 3, 0.4, 0.5), 'q ÷ p = (q − f) ÷ f', x, 152, COL.white, 22, 'center', true);
    T(c, fin(s, 3, 1.6, 0.5), 'q ÷ p = q/f − 1', x, 202, COL.white, 22, 'center', true);
    T(c, fin(s, 3, 2.8, 0.5), L('同除以 q：1/p = 1/f − 1/q', '÷ q: 1/p = 1/f − 1/q'), x, 254, C.ray2, 20);
    P(c, fin(s, 3, 3.8, 0.5), '1/p + 1/q = 1/f', x, 326, COL.yellow, 25, 'center', true);
    T(c, fin(s, 3, 5.0, 0.5), L('牛頓式：(p−f)(q−f) = f²', 'Newton: (p−f)(q−f) = f²'), x, 404, C.img, 20);
    T(c, fin(s, 3, 5.8, 0.5), L('面鏡與薄透鏡全部適用！', 'Fits mirrors & lenses!'), x, 458, COL.dim, 20);
  }

  /* ═══════════ 第 4 步：凹透鏡 f < 0 正負號實戰檢驗 ═══════════ */
  function step4(c, s) {
    OL.panels(c, true);
    const lx = 368, f = -110, p = 220, ho = 102;
    const g = OL.gauss(p, f), q = g.q, hi = ho * g.m; /* q = -73.3, m = +1/3 */
    const ox = lx - p, ix = lx + q, f1x = lx + f; /* 虛焦點 F 在鏡前 lx - 110 */

    OL.axis(c, 36, 606, CY);
    OL.thinLens(c, lx, CY, 146, 'concave');
    OL.dot(c, f1x, CY, COL.coral, 'F(−f)', 24);
    OL.dot(c, lx, CY, COL.white, 'O', 24);

    OL.uprightArrow(c, ox, CY, ho, C.obj, { label: L('物 p=30', 'p = 30') });
    OL.uprightArrow(c, ix, CY, hi, C.img, { dash: [5, 4], label: L('虛像', 'q = −10') });

    /* 平行光入凹透鏡後發散（反向延長過左虛焦點 F） */
    OL.ray(c, ox, CY - ho, lx, CY - ho, { col: C.ray2, lw: 3.6, pulse: s.u });
    const dx = lx - f1x, dy = (CY - ho) - CY, L1 = Math.hypot(dx, dy);
    OL.ray(c, lx, CY - ho, lx + (dx / L1) * 210, CY - ho + (dy / L1) * 210, { col: C.ray2, lw: 3.6, pulse: s.u });
    OL.ray(c, lx, CY - ho, f1x, CY, { col: C.ray2, lw: 2.2, dash: [6, 5], mid: false });
    /* 過光心直行 */
    OL.ray(c, ox, CY - ho, lx + 200, CY + (ho / p) * 200, { col: C.ray1, lw: 3.6, pulse: s.u });

    OL.titles(c, s.u, [
      [-1, 3.8, L('發散透鏡（凹透鏡）只要把焦距代負號 f ＝ −15 cm，同一條公式照算！', 'For a diverging concave lens, simply plug in negative f = −15 cm!')],
      [4.0, 99, L('算出來 q ＝ −10 cm < 0 代表鏡前虛像；m ＝ −q/p ＝ +1/3 > 0 代表正立縮小！', 'q = −10 cm < 0 means virtual image in front; m = −q/p = +1/3 > 0 means upright!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('正負號實戰：凹透鏡', 'Sign test: concave'), x, 98, COL.yellow, 24);
    T(c, 1, 'p = +30 ,  f = −15 cm', x, 154, COL.coral, 22, 'center', true);
    T(c, fin(s, 4, 1.0, 0.5), '1/30 + 1/q = −1/15', x, 208, COL.white, 22, 'center', true);
    T(c, fin(s, 4, 2.2, 0.5), '1/q = −3/30 = −1/10', x, 260, COL.white, 22, 'center', true);
    P(c, fin(s, 4, 3.3, 0.5), L('q = −10 cm（虛像）', 'q = −10 cm (virtual)'), x, 326, C.ray2, 21);
    P(c, fin(s, 4, 4.4, 0.5), 'm = −(−10)/30 = +1/3', x, 392, C.img, 21, 'center', true);
    T(c, fin(s, 4, 5.4, 0.5), L('m > 0 正立，|m| < 1 縮小', 'm > 0 upright, smaller'), x, 458, COL.dim, 20);
  }

  /* ═══════════ 第 5 步：凸透鏡物與實像最短距離 4f 與共軛位置 ═══════════ */
  function step5(c, s) {
    OL.panels(c, true);
    /* 上半畫光軌（固定物 x=64，透鏡掃描 p 由 1.4f 到 3.4f），下半看物像總距離 L = p + q 最低點 4f */
    const ox = 56, fCm = 10, pxPerCm = 11.2, yAx = 216;
    const pCm = lerp(14, 34, ease(OL.seg(s.u, 0.6, 7.2)));
    const qCm = 1 / (1 / fCm - 1 / pCm), lCm = pCm + qCm;
    const lx = ox + pCm * pxPerCm, ix = lx + qCm * pxPerCm;
    const atMin = Math.abs(pCm - 20) < 0.8;

    OL.axis(c, 36, 606, yAx);
    OL.thinLens(c, lx, yAx, 92, 'convex');
    const ho = 44, hi = ho * (-qCm / pCm);
    OL.uprightArrow(c, ox, yAx, ho, C.obj);
    OL.uprightArrow(c, ix, yAx, Math.max(-92, hi), C.img);
    OL.ray(c, ox, yAx - ho, lx, yAx - ho, { col: C.ray2, lw: 3, mid: false });
    OL.ray(c, lx, yAx - ho, ix, yAx - Math.max(-92, hi), { col: C.ray2, lw: 3, mid: false });
    OL.ray(c, ox, yAx - ho, ix, yAx - Math.max(-92, hi), { col: C.ray1, lw: 3, mid: false });
    OL.dimLine(c, ox, yAx + 96, ix, yAx + 96, atMin ? COL.yellow : COL.white, 'L = p + q = ' + lCm.toFixed(1) + ' cm', { off: 18, size: 20 });

    /* 下半小曲線：L(p) vs p，最低點在 p = 2f = 20 cm, L_min = 4f = 40 cm */
    const gx0 = 96, gx1 = 546, gy0 = 360, gy1 = 492;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(gx0, gy0); c.lineTo(gx0, gy1); c.lineTo(gx1, gy1); c.stroke();
    const X = p => gx0 + (p - 12) / (36 - 12) * (gx1 - gx0);
    const Y = Ltot => gy1 - (Ltot - 38) / (56 - 38) * (gy1 - gy0);
    c.strokeStyle = C.ray2; c.lineWidth = 3.2; c.beginPath();
    for (let pv = 13.5; pv <= 35; pv += 0.5) {
      const qv = 1 / (1 / fCm - 1 / pv);
      if (pv === 13.5) c.moveTo(X(pv), Y(pv + qv)); else c.lineTo(X(pv), Y(pv + qv));
    }
    c.stroke();
    c.strokeStyle = 'rgba(255,224,102,0.42)'; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(gx0, Y(40)); c.lineTo(gx1, Y(40)); c.stroke(); c.setLineDash([]);
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(X(pCm), Y(lCm), 7, 0, TAU); c.fill();
    c.restore();
    T(c, 1, '4f = 40 cm', gx1 - 12, Y(40) - 16, COL.yellow, 20, 'right', true);
    T(c, 1, 'p', gx1 + 16, gy1, COL.white, 20, 'left', true);

    OL.titles(c, s.u, [
      [-1, 3.8, L('凸透鏡成實像時（f＝10 cm）：物與實像的總距離 L ＝ p ＋ q 有一個極小值！', 'For a real image (f = 10 cm), object-to-image distance L = p + q has a minimum!')],
      [4.0, 99, L('當 p ＝ q ＝ 2f 時總距離最短 L_min ＝ 4f；若 L > 4f 則有兩個共軛成像位置！', 'Minimum L_min = 4f occurs at p = q = 2f; for L > 4f, two lens positions give a sharp image!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('物與實像最短距離', 'Minimum real gap'), x, 98, COL.yellow, 24);
    T(c, 1, 'f = 10 cm', x, 150, C.ray2, 23, 'center', true);
    T(c, 1, 'p = ' + pCm.toFixed(1) + ' , q = ' + qCm.toFixed(1), x, 198, COL.white, 21, 'center', true);
    T(c, 1, L('由 (p−f)(q−f) = f²：', 'From (p−f)(q−f) = f²:'), x, 260, COL.dim, 20);
    P(c, 1, 'L_min = 4f  (p = q = 2f)', x, 322, COL.yellow, 20, 'center', true);
    T(c, fin(s, 5, 3.0, 0.5), L('物屏距 L < 4f：無實像', 'L < 4f: no real image'), x, 398, COL.coral, 21);
    T(c, fin(s, 5, 4.2, 0.5), L('物屏距 L > 4f：兩共軛解', 'L > 4f: two lens spots'), x, 448, C.img, 21);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('ogauss', {
    canvas: 'cvs-ogauss',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
