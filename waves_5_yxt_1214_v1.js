/* ==================================================================
   waves_5_yxt_1214_v1.js ｜ waves_5 分頁 1「波形圖 y-x、振動圖 y-t 與繩波波速」
   5 步：1 快照 vs 紀錄　2 同點斜率判方向　3 雙圖反推波向　4 張力 F 決定波速　5 線密度 μ 與因次
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2, clamp01 = W5.clamp01;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;

  /* 小座標軸框 */
  function drawAxes(c, x0, x1, yMid, halfH, xLabel, yLabel) {
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.34)'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x0, yMid - halfH); c.lineTo(x0, yMid + halfH);
    c.moveTo(x0, yMid); c.lineTo(x1, yMid);
    c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.55)';
    c.beginPath(); c.moveTo(x1 + 6, yMid); c.lineTo(x1 - 3, yMid - 4); c.lineTo(x1 - 3, yMid + 4); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x0, yMid - halfH - 6); c.lineTo(x0 - 4, yMid - halfH + 3); c.lineTo(x0 + 4, yMid - halfH + 3); c.closePath(); c.fill();
    c.restore();
    if (yLabel) T(c, 1, yLabel, x0 + 14, yMid - halfH + 4, COL.dim, 18, 'left', true, 80);
    if (xLabel) T(c, 1, xLabel, x1 - 2, yMid + 22, COL.dim, 18, 'right', true, 90);
  }

  /* 鉛直速度箭頭（dy < 0 為向上，dy > 0 為向下） */
  function vArrow(c, x, y, dy, col) {
    if (Math.abs(dy) < 4) return;
    const sgn = dy > 0 ? 1 : -1;
    c.save();
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + dy); c.stroke();
    c.beginPath();
    c.moveTo(x, y + dy + sgn * 4);
    c.lineTo(x - 6, y + dy - sgn * 6);
    c.lineTo(x + 6, y + dy - sgn * 6);
    c.closePath(); c.fill();
    c.restore();
  }

  /* 右側滑輪＋懸掛砝碼（不畫手） */
  function pulleyWeight(c, xPul, yRope, weightLabel, scale, col) {
    const r = 13, xW = xPul + r, yW = yRope + 46;
    c.save();
    c.strokeStyle = '#8fa89e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(xPul - 14, yRope + 16); c.lineTo(xPul, yRope); c.stroke();
    c.fillStyle = '#1d3b31'; c.strokeStyle = '#cfe0d9'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(xPul, yRope, r, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(xPul, yRope, 3.2, 0, TAU); c.fillStyle = '#cfe0d9'; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(xW, yRope); c.lineTo(xW, yW); c.stroke();
    const w = Math.round(28 * scale), h = Math.round(28 * scale);
    W5.rr(c, xW - w / 2, yW, w, h, 5);
    c.fillStyle = col || COL.yellow; c.fill();
    c.strokeStyle = '#11261f'; c.lineWidth = 1.8; c.stroke();
    c.restore();
    T(c, 1, weightLabel, xW - 18, yW + Math.round(14 * scale), col || COL.yellow, 19, 'right', true, 120);
  }

  /* ═══════════ 第 1 步：真實繩波 vs y-x 空間快照 vs y-t 時間紀錄 ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    const T0 = 2.0, lamPx = 180, A = 34;
    const tNow = Math.min(0.4 + s.u * 0.42, 2.0);
    const xS = 64, xEnd = 588, yRope = 152;
    const xP = xS + lamPx;

    const yPhys = (dx, t) => {
      if (dx > (t / T0) * lamPx + 180) return 0;
      return A * Math.sin(TAU * (t / T0 - dx / lamPx));
    };

    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.setLineDash([5, 5]); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(xS, yRope); c.lineTo(xEnd, yRope); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = COL.white; c.lineWidth = 3.4;
    c.beginPath();
    for (let x = xS; x <= xEnd; x += 3) {
      const yy = yRope - yPhys(x - xS, tNow);
      if (x === xS) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke();
    c.restore();
    WH.driver(c, xS, yRope, yRope - yPhys(0, tNow), 46, L('波源', 'Source'));
    const yPNow = yRope - yPhys(lamPx, tNow);
    W5.ball(c, xP, yPNow, 7.2, WH.C.red);
    T(c, 1, 'P', xP, yPNow - 20, WH.C.red, 21, 'center', true, 40);
    T(c, 1, L('波速 v →', 'Wave v →'), 468, 96, COL.yellow, 21, 'center', false, 140);

    /* 下左：y-x 圖 */
    const gx0 = 46, gx1 = 304, gy = 392;
    T(c, 1, L('y-x 圖（某時刻全繩快照）', 'y-x (whole-rope snapshot)'), (gx0 + gx1) / 2, 266, COL.teal, 20, 'center', false, 265);
    drawAxes(c, gx0, gx1, gy, 74, 'x', 'y');
    const scaleX = 112 / lamPx;
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3.2;
    c.beginPath();
    for (let dx = 0; dx <= 240; dx += 3) {
      const px = gx0 + dx * scaleX, py = gy - yPhys(dx, tNow) * 1.45;
      if (px > gx1 - 6) break;
      if (dx === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke(); c.restore();
    W5.ball(c, gx0 + lamPx * scaleX, gy - yPhys(lamPx, tNow) * 1.45, 6.2, WH.C.red);
    WH.dimH(c, gx0 + 28, gx0 + 28 + 112, 488, L('波長 λ', 'λ'), COL.teal, 19);

    /* 下右：y-t 圖 */
    const tx0 = 344, tx1 = 602, ty = 392;
    T(c, 1, L('y-t 圖（紅點 P 時間紀錄）', 'y-t (particle P diary)'), (tx0 + tx1) / 2, 266, COL.coral, 20, 'center', false, 265);
    drawAxes(c, tx0, tx1, ty, 74, 't', 'y');
    const pxPerSec = 56;
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3.2;
    c.beginPath();
    for (let tt = 0; tt <= tNow + 0.001; tt += 0.025) {
      const px = tx0 + tt * pxPerSec, py = ty - yPhys(lamPx, tt) * 1.45;
      if (tt === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke(); c.restore();
    W5.ball(c, tx0 + tNow * pxPerSec, ty - yPhys(lamPx, tNow) * 1.45, 6.2, WH.C.red);
    if (tNow > 1.7) WH.dimH(c, tx0, tx0 + 112, 488, L('週期 T', 'T'), COL.coral, 19, clamp01((tNow - 1.7) * 4));

    WH.titles(c, s.u, [
      [-1, 4.0, L('長得一樣的正弦曲線：左圖橫軸是「位置 x」，右圖橫軸是「時間 t」！', 'Two sine curves look alike, yet the left plots position x while the right plots time t!')],
      [4.2, 99, L('y-x 圖拍下整條繩讀出「波長 λ」；y-t 圖盯住同一顆紅點 P 讀出「週期 T」！', 'y-x snapshots the whole string to give λ; y-t tracks one particle P over time to give T!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('雙圖第一步：看橫軸', 'Step 1: Check x-axis'), x, 98, COL.yellow, 22);
    T(c, fin(s, 1, 0.5, 0.5), L('y-x 圖：空間團體照', 'y-x: spatial snapshot'), x, 156, COL.teal, 20);
    T(c, fin(s, 1, 1.1, 0.5), L('→ 波峰間距 ＝ 波長 λ', '→ Peak span = λ'), x, 196, COL.white, 20);
    T(c, fin(s, 1, 2.1, 0.5), L('y-t 圖：單點時間日記', 'y-t: 1-point time log'), x, 260, COL.coral, 20);
    T(c, fin(s, 1, 2.7, 0.5), L('→ 波峰間距 ＝ 週期 T', '→ Peak span = T'), x, 300, COL.white, 20);
    E(c, fin(s, 1, 3.8, 0.5), ['v = ', { f: ['λ', 'T'] }, ' = λ f'], x, 404, COL.yellow, 22, { pill: true });
  }

  /* ═══════════ 第 2 步：同一時刻 t = T、同一紅點 P，兩張圖斜率相反卻都代表 P 向上動！ ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    const gx0 = 46, gx1 = 304, gy = 298, lamW = 148, A = 66;
    const tx0 = 344, tx1 = 602, ty = 298, TW = 148;
    const shift = 16 * (0.5 - 0.5 * Math.cos(Math.min(s.u, 6) * 1.6));

    T(c, 1, L('y-x 圖（t ＝ T，波向右 →）', 'y-x at t = T (wave →)'), (gx0 + gx1) / 2, 102, COL.teal, 20, 'center', false, 265);
    drawAxes(c, gx0, gx1, gy, 118, 'x', 'y');
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3.4;
    c.beginPath();
    for (let u = 0; u <= 232; u += 3) {
      const yv = -A * Math.sin(TAU * (u / lamW));
      if (u === 0) c.moveTo(gx0 + u, gy - yv); else c.lineTo(gx0 + u, gy - yv);
    }
    c.stroke();
    c.strokeStyle = COL.yellow; c.lineWidth = 2.4; c.setLineDash([6, 5]);
    c.beginPath();
    for (let u = 0; u <= 232; u += 3) {
      const yv = -A * Math.sin(TAU * ((u - shift) / lamW));
      if (u === 0) c.moveTo(gx0 + u, gy - yv); else c.lineTo(gx0 + u, gy - yv);
    }
    c.stroke(); c.restore();

    const xP1 = gx0 + lamW;
    const yPShift = gy - (-A * Math.sin(TAU * ((lamW - shift) / lamW)));
    vArrow(c, xP1, gy, -52, COL.green);
    W5.ball(c, xP1, yPShift, 6.8, WH.C.red);
    T(c, 1, L('波形右移 ⇒ P 往上 ↑', 'Shift right ⇒ P goes UP ↑'), (gx0 + gx1) / 2, 456, COL.green, 19.5, 'center', false, 265);
    T(c, 1, L('（圖形往右下斜 ↘）', '(Curve slopes down ↘)'), (gx0 + gx1) / 2, 492, COL.dim, 18.5, 'center', false, 265);

    T(c, 1, L('y-t 圖（質點 P 的紀錄）', 'y-t of particle P'), (tx0 + tx1) / 2, 102, COL.coral, 20, 'center', false, 265);
    drawAxes(c, tx0, tx1, ty, 118, 't', 'y');
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3.4;
    c.beginPath();
    for (let u = 0; u <= 232; u += 3) {
      const yv = A * Math.sin(TAU * (u / TW));
      if (u === 0) c.moveTo(tx0 + u, gy - yv); else c.lineTo(tx0 + u, gy - yv);
    }
    c.stroke(); c.restore();

    const tP1 = tx0 + TW;
    c.save(); c.strokeStyle = COL.green; c.lineWidth = 3;
    c.beginPath(); c.moveTo(tP1 - 24, ty + 38); c.lineTo(tP1 + 24, ty - 38); c.stroke();
    c.restore();
    W5.ball(c, tP1, ty, 6.8, WH.C.red);
    T(c, 1, 't = T', tP1, ty + 30, COL.yellow, 18.5, 'center', true, 80);
    T(c, 1, L('往右 t⁺ 爬升 ⇒ P 往上 ↑', 'Future t⁺ rises ⇒ P UP ↑'), (tx0 + tx1) / 2, 456, COL.green, 19.5, 'center', false, 265);
    T(c, 1, L('（切線往右上斜 ↗）', '(Tangent slopes up ↗)'), (tx0 + tx1) / 2, 492, COL.dim, 18.5, 'center', false, 265);

    WH.titles(c, s.u, [
      [-1, 4.0, L('看同一顆紅點 P：在 y-x 圖位在下坡（↘），在 y-t 圖卻位在上坡（↗）！', 'Same particle P sits on a down-slope (↘) on y-x, yet an up-slope (↗) on y-t!')],
      [4.2, 99, L('y-t 圖直接看下一秒往高處走（↑）；y-x 圖把波形往右微移，左邊波峰推過來也是往上（↑）！', 'On y-t look toward t⁺ (rises ↑); on y-x shift the wave right and the crest lifts P (↑)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('質點速度怎麼判？', 'Particle velocity v_y'), x, 96, COL.yellow, 22);
    E(c, fin(s, 2, 0.5, 0.5), [L('① y-t 斜率 v_y = ', '1. y-t slope: '), { f: ['Δy', 'Δt'] }], x, 162, COL.coral, 19.5);
    T(c, fin(s, 2, 1.1, 0.5), L('右上斜 ↗ ⇒ v_y ＞ 0 向上', 'Slope ↗ ⇒ v_y > 0 (UP)'), x, 214, COL.green, 20);
    T(c, fin(s, 2, 2.2, 0.5), L('② y-x 圖：微移波形法', '2. y-x: shift waveform'), x, 278, COL.teal, 20);
    T(c, fin(s, 2, 2.8, 0.5), L('往波速方向平移一小步', 'Nudge curve along v'), x, 318, COL.white, 20);
    P(c, fin(s, 2, 3.9, 0.5), L('兩圖結論必一致：P 向上 ↑', 'Both agree: P moves UP ↑'), x, 404, COL.green, 20);
  }

  /* ═══════════ 第 3 步：實戰大考題：給 t=0 的 y-x 與 Q 點 y-t，反推波速與傳播方向！ ═══════════ */
  function step3(c, s) {
    WH.panels(c, true);
    const gx0 = 46, gx1 = 304, gy = 290, lamW = 192, A = 64;
    const tx0 = 344, tx1 = 602, ty = 290, TW = 192;
    const showAns = WH.seg(s.u, 3.2, 4.2);
    const shiftLeft = 18 * showAns * (0.5 - 0.5 * Math.cos(s.u * 2.2));

    T(c, 1, L('已知① t＝0 的 y-x（λ＝4 m）', 'Given 1: y-x at t=0 (λ=4 m)'), (gx0 + gx1) / 2, 100, COL.teal, 19.5, 'center', false, 265);
    drawAxes(c, gx0, gx1, gy, 108, 'x(m)', 'y');
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3.4;
    c.beginPath();
    for (let u = 0; u <= lamW + 24; u += 3) {
      const yv = A * Math.sin(TAU * (u / lamW));
      if (u === 0) c.moveTo(gx0 + u, gy - yv); else c.lineTo(gx0 + u, gy - yv);
    }
    c.stroke();
    if (showAns > 0.02) {
      c.globalAlpha = showAns;
      c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.setLineDash([6, 5]);
      c.beginPath();
      for (let u = 0; u <= lamW + 24; u += 3) {
        const yv = A * Math.sin(TAU * ((u + shiftLeft) / lamW));
        if (u === 0) c.moveTo(gx0 + u, gy - yv); else c.lineTo(gx0 + u, gy - yv);
      }
      c.stroke();
    }
    c.restore();

    const xQ = gx0 + lamW / 2;
    T(c, 1, '2', xQ, gy + 24, COL.white, 18, 'center', true, 40);
    T(c, 1, '4', gx0 + lamW, gy + 24, COL.white, 18, 'center', true, 40);
    if (showAns > 0.05) {
      vArrow(c, xQ, gy, 52 * showAns, COL.coral);
      P(c, showAns, L('← 波向左傳（−x）！', '← Travels LEFT (−x)!'), (gx0 + gx1) / 2, 468, COL.yellow, 20, 260);
    }
    W5.ball(c, xQ, gy - A * Math.sin(TAU * ((lamW / 2 + shiftLeft) / lamW)), 6.8, WH.C.red);
    T(c, 1, 'Q', xQ + 14, gy - 14, WH.C.red, 20, 'left', true, 40);

    T(c, 1, L('已知② Q 點 y-t（T＝0.5 s）', 'Given 2: Q y-t (T=0.5 s)'), (tx0 + tx1) / 2, 100, COL.coral, 19.5, 'center', false, 265);
    drawAxes(c, tx0, tx1, ty, 108, 't(s)', 'y');
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3.4;
    c.beginPath();
    for (let u = 0; u <= TW + 24; u += 3) {
      const yv = -A * Math.sin(TAU * (u / TW));
      if (u === 0) c.moveTo(tx0 + u, ty - yv); else c.lineTo(tx0 + u, ty - yv);
    }
    c.stroke(); c.restore();
    W5.ball(c, tx0, ty, 6.8, WH.C.red);
    vArrow(c, tx0 + 22, ty + 6, 46, COL.coral);
    T(c, 1, '0.5', tx0 + TW, ty + 24, COL.white, 18, 'center', true, 54);
    T(c, 1, L('t＝0⁺ 往右下 ⇒ Q 先向下 ↓', 'At t=0⁺ drops ⇒ Q goes DOWN ↓'), (tx0 + tx1) / 2, 468, COL.coral, 19.5, 'center', false, 265);

    WH.titles(c, s.u, [
      [-1, 3.6, L('考題實戰：左圖讀出 λ ＝ 4.0 m，右圖讀出 T ＝ 0.50 s 且 t ＝ 0 時 Q 點正往下掉（↓）！', 'Exam test: left gives λ = 4.0 m; right gives T = 0.50 s and Q moves DOWN (↓) at t = 0!')],
      [3.8, 99, L('回左圖看 x ＝ 2 m 的 Q：要把右邊波谷移過來壓低 Q，波必定「向左（−x）」以 8 m/s 傳播！', 'On y-x, pulling Q down at x = 2 m requires shifting the right trough LEFT (−x) at 8 m/s!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('雙圖破題三步驟', '3-Step Exam Solver'), x, 96, COL.yellow, 22);
    E(c, fin(s, 3, 0.5, 0.5), ['① v = ', { f: ['λ', 'T'] }, ' = ', { f: ['4.0', '0.50'] }], x, 162, COL.white, 19.5);
    T(c, fin(s, 3, 1.1, 0.5), '= 8.0 m/s', x, 214, COL.yellow, 22, 'center', true);
    T(c, fin(s, 3, 2.0, 0.5), L('② y-t 在 t＝0 下斜：Q ↓', '2. y-t at t=0 drops: Q ↓'), x, 268, COL.coral, 20);
    T(c, fin(s, 3, 3.2, 0.5), L('③ y-x 左移才讓 Q 下降', '3. Shift y-x LEFT for Q ↓'), x, 322, COL.teal, 20);
    P(c, fin(s, 3, 4.0, 0.5), L('答案：8 m/s 向 −x（左）', 'Ans: 8 m/s toward −x'), x, 404, COL.green, 20.5);
  }

  /* ═══════════ 第 4 步：繩波波速與張力 F ═══════════ */
  function step4(c, s) {
    WH.panels(c, true);
    const xS = 64, xPul = 556, y1 = 196, y2 = 398, A = 26;
    const f = 0.85, v1 = 96, v2 = 192;
    const lam1 = v1 / f, lam2 = v2 / f;
    const dist1 = Math.min(xPul - xS - 18, s.u * v1);
    const dist2 = Math.min(xPul - xS - 18, s.u * v2);

    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(28, 294); c.lineTo(610, 294); c.stroke(); c.restore();

    T(c, 1, L('同細繩 μ｜張力 F₁ ＝ 10 N → v₁ ＝ 10 m/s', 'Same μ | F₁ = 10 N → v₁ = 10 m/s'), 44, 96, COL.teal, 19.5, 'left', false, 480);
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3.2;
    c.beginPath();
    for (let x = xS; x <= xPul; x += 3) {
      const dx = x - xS;
      const yy = dx <= dist1 ? y1 - A * Math.sin(TAU * (f * s.u - dx / lam1)) : y1;
      if (x === xS) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.driver(c, xS, y1, y1 - A * Math.sin(TAU * f * s.u), 38);
    pulleyWeight(c, xPul, y1, '10 N', 0.9, COL.teal);
    if (dist1 > lam1 + 10) WH.dimH(c, xS + 20, xS + 20 + lam1, y1 + 52, 'λ₁', COL.teal, 18.5);

    T(c, 1, L('同細繩 μ｜張力 F₂ ＝ 40 N（4 倍）→ v₂ ＝ 20 m/s（2 倍！）', 'Same μ | F₂ = 40 N (4×) → v₂ = 20 m/s (2×!)'), 44, 322, COL.yellow, 19.5, 'left', false, 560);
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3.4;
    c.beginPath();
    for (let x = xS; x <= xPul; x += 3) {
      const dx = x - xS;
      const yy = dx <= dist2 ? y2 - A * Math.sin(TAU * (f * s.u - dx / lam2)) : y2;
      if (x === xS) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.driver(c, xS, y2, y2 - A * Math.sin(TAU * f * s.u), 38);
    pulleyWeight(c, xPul, y2, '40 N', 1.28, COL.yellow);
    if (dist2 > lam2 + 10) WH.dimH(c, xS + 20, xS + 20 + lam2, y2 + 52, L('λ₂ ＝ 2λ₁', 'λ₂ = 2λ₁'), COL.yellow, 18.5);

    WH.titles(c, s.u, [
      [-1, 3.8, L('兩條相同粗細的繩子以相同頻率抖動，下繩掛上 4 倍重的砝碼（張力 F 變 4 倍）……', 'Two identical strings driven at equal frequency, with 4× tension on the lower string...')],
      [4.0, 99, L('張力 F 變 4 倍，波速與張力平方根成正比只變 2 倍，同頻率下波長也拉長為 2 倍！', '4× tension F doubles wave speed (square-root law!) and doubles wavelength λ!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('張力 F 愈大，波愈快', 'Higher Tension → Faster'), x, 96, COL.yellow, 22);
    E(c, fin(s, 4, 0.5, 0.5), ['v = ', { sqrt: { f: ['F', 'μ'] } }], x, 174, COL.yellow, 22, { pill: true });
    T(c, fin(s, 4, 1.4, 0.5), L('F：繩張力（單位 N）', 'F: tension (in N)'), x, 246, COL.white, 20);
    T(c, fin(s, 4, 2.2, 0.5), 'F₂ = 4 F₁  ⇒  v₂ = 2 v₁', x, 300, COL.yellow, 21, 'center', true);
    T(c, fin(s, 4, 3.1, 0.5), L('若要波速快 2 倍：', 'To double wave speed:'), x, 360, COL.teal, 20);
    P(c, fin(s, 4, 3.8, 0.5), L('張力必須拉緊成 4 倍！', 'Pull with 4× tension!'), x, 418, COL.green, 20);
  }

  /* ═══════════ 第 5 步：線密度 μ 與因次檢驗 ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    const xS = 64, xPul = 556, y1 = 196, y2 = 398, A = 26;
    const f = 0.85, v1 = 192, v2 = 96;
    const lam1 = v1 / f, lam2 = v2 / f;
    const dist1 = Math.min(xPul - xS - 18, s.u * v1);
    const dist2 = Math.min(xPul - xS - 18, s.u * v2);

    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(28, 294); c.lineTo(610, 294); c.stroke(); c.restore();

    T(c, 1, L('同張力 36 N｜細輕弦 μ₁ ＝ 0.09 kg/m → v₁ ＝ 20 m/s', 'F = 36 N | Thin string μ₁ = 0.09 kg/m → 20 m/s'), 44, 96, COL.green, 19.5, 'left', false, 560);
    c.save(); c.strokeStyle = COL.green; c.lineWidth = 2.6;
    c.beginPath();
    for (let x = xS; x <= xPul; x += 3) {
      const dx = x - xS;
      const yy = dx <= dist1 ? y1 - A * Math.sin(TAU * (f * s.u - dx / lam1)) : y1;
      if (x === xS) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.driver(c, xS, y1, y1 - A * Math.sin(TAU * f * s.u), 38);
    pulleyWeight(c, xPul, y1, '36 N', 1.15, COL.green);

    T(c, 1, L('同張力 36 N｜粗重繩 μ₂ ＝ 0.36 kg/m（4 倍重）→ v₂ ＝ 10 m/s', 'F = 36 N | Heavy rope μ₂ = 0.36 kg/m (4×) → 10 m/s'), 44, 322, COL.coral, 19.5, 'left', false, 560);
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 7.2; c.lineCap = 'round';
    c.beginPath();
    for (let x = xS; x <= xPul; x += 3) {
      const dx = x - xS;
      const yy = dx <= dist2 ? y2 - A * Math.sin(TAU * (f * s.u - dx / lam2)) : y2;
      if (x === xS) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.driver(c, xS, y2, y2 - A * Math.sin(TAU * f * s.u), 38);
    pulleyWeight(c, xPul, y2, '36 N', 1.15, COL.coral);

    WH.titles(c, s.u, [
      [-1, 3.8, L('吉他上六根弦張力差不多，為什麼低音弦特別粗、高音弦特別細？看單位長度質量 μ！', 'Guitar strings share similar tension — why are bass strings thick and treble strings thin?')],
      [4.0, 99, L('相同張力下，線密度 μ 變 4 倍（慣性變重），波速就與 √μ 成反比減慢為一半！', 'At equal tension, 4× linear density μ (heavier inertia) halves the wave speed!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('線密度 μ 與單位檢驗', 'Linear Density & Units'), x, 94, COL.yellow, 22);
    E(c, fin(s, 5, 0.5, 0.5), ['μ = ', { f: ['m', 'L'] }, '  (kg/m)'], x, 158, COL.white, 20);
    E(c, fin(s, 5, 1.8, 0.5), [{ f: ['F', 'μ'] }, ' → ', { sqrt: { f: ['m²', 's²'] } }, ' = m/s'], x, 242, COL.yellow, 19);
    T(c, fin(s, 5, 2.8, 0.5), L('μ 變 4 倍 ⇒ 波速減半', '4× μ ⇒ half wave speed'), x, 316, COL.teal, 19.5);
    T(c, fin(s, 5, 3.6, 0.5), L('注意：抖更快（f ↑）', 'Note: shaking faster (f ↑)'), x, 368, COL.coral, 20);
    P(c, fin(s, 5, 4.2, 0.5), L('不改波速 v，只縮短 λ！', 'keeps v fixed, shrinks λ!'), x, 424, COL.green, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wyxt', {
    canvas: 'cvs-wyxt',
    steps: [9.5, 9, 9.5, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
