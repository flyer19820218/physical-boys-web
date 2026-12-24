/* ==================================================================
   optics_7_prism_1212_v1.js ｜ optics_7 分頁 5「三稜鏡偏向角與色散」
   5 步：1 兩次折射　2 偏向角公式　3 最小偏向角　4 色散與折射率　5 紫光先全反射
   依賴：W5 → M3 → OR（optics_7_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OR) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OR.L, T = M3.T, P = M3.P, fin = M3.fin, C = OR.C, PAN = OR.PAN, DEG = OR.DEG;

  /* 繪製頂角 A＝60° 正三角形三稜鏡並計算單色光完整座標 */
  function prismGeom(ax, ay, side, n, th1Deg, hitFrac) {
    const A = 60 * DEG, h = side * Math.sin(A);
    const V = { x: ax, y: ay }, BL = { x: ax - side / 2, y: ay + h }, BR = { x: ax + side / 2, y: ay + h };
    const f = hitFrac == null ? 0.50 : hitFrac;
    const P1 = { x: lerp(V.x, BL.x, f), y: lerp(V.y, BL.y, f) };

    /* 左面外法線方向（左上 150° = -5π/6？檢查：左面由 V 到 BL 向量 (-1/2, √3/2)，外法線為 (-√3/2, -1/2)，角度 -150°） */
    const n1Out = -150 * DEG, n1In = 30 * DEG;
    const th1 = th1Deg * DEG, pr = OR.prism(A, n, th1);
    /* 入射光行進方向：由外射入 P1，在法線下方（使光往右上偏）：入射來源方向 = n1Out - th1（左下 -150° - ... 不對，-150° 是十點鐘方向，十二點是 -90°，八點鐘是 150°！）
       驗算：Canvas y 向下為正：
       (-√3/2, -1/2) 的 atan2(-0.5, -0.866) = -150°（十點鐘方向，朝左上外！）。
       若光從左下方（約八點鐘，+160°）往右上（約兩點鐘，-20°）射入 P1：
       光束「來源點」相對 P1 的方向要落在左下方，即 n1Out 逆時針減 th1 = (-150° - th1) = +210° - th1（例如 th1=50° → 來源在 +160° 八點鐘方向，行進方向 -20°！）
       進入稜鏡後行進方向 = 內法線 n1In (+30°) 逆時針減 th2 = (30° - th2)！（例如 th2=30° → 水平 0° 向右平行底邊！）完全吻合！ */
    const srcAng = n1Out - th1;
    const inDir = n1In - pr.th2;

    /* 求內部光線 P1 + t*(cos inDir, sin inDir) 與右面 V→BR 的交點 P2 */
    const rx = Math.cos(inDir), ry = Math.sin(inDir);
    const ex = BR.x - V.x, ey = BR.y - V.y;
    const det = rx * (-ey) - ry * (-ex);
    const tRay = ((V.x - P1.x) * (-ey) - (V.y - P1.y) * (-ex)) / det;
    const P2 = { x: P1.x + rx * tRay, y: P1.y + ry * tRay };

    /* 右面外法線 (+√3/2, -1/2) → -30°；出射光往右下偏離外法線：方向 = -30° + th2p */
    const n2Out = -30 * DEG, n2In = 150 * DEG;
    const outDir = n2Out + pr.th2p;

    return { A, V, BL, BR, P1, P2, pr, n1Out, n1In, n2Out, n2In, srcAng, inDir, outDir };
  }

  function drawPrismBody(c, g) {
    c.save();
    const gr = c.createLinearGradient(g.BL.x, g.V.y, g.BR.x, g.BR.y);
    gr.addColorStop(0, 'rgba(92,200,190,0.30)');
    gr.addColorStop(1, 'rgba(77,150,210,0.18)');
    c.fillStyle = gr;
    c.strokeStyle = 'rgba(130,224,255,0.82)'; c.lineWidth = 2.8; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(g.V.x, g.V.y); c.lineTo(g.BL.x, g.BL.y); c.lineTo(g.BR.x, g.BR.y); c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  /* ═══════════ 第 1 步：兩次折射與四個角度 ═══════════ */
  function step1(c, s) {
    OR.panels(c, true);
    const g = prismGeom(316, 128, 336, 1.52, 52, 0.52);
    drawPrismBody(c, g);

    /* 兩面法線 */
    OR.normalLine(c, g.P1.x + Math.cos(g.n1Out) * 95, g.P1.y + Math.sin(g.n1Out) * 95, g.P1.x + Math.cos(g.n1In) * 115, g.P1.y + Math.sin(g.n1In) * 115, 0.8);
    OR.normalLine(c, g.P2.x + Math.cos(g.n2Out) * 95, g.P2.y + Math.sin(g.n2Out) * 95, g.P2.x + Math.cos(g.n2In) * 115, g.P2.y + Math.sin(g.n2In) * 115, 0.8);

    OR.ray(c, g.P1.x + Math.cos(g.srcAng) * 165, g.P1.y + Math.sin(g.srcAng) * 165, g.P1.x, g.P1.y, { col: C.inc, lw: 4.4, pulse: s.u });
    OR.ray(c, g.P1.x, g.P1.y, g.P2.x, g.P2.y, { col: C.ref, lw: 4.4, pulse: s.u });
    OR.ray(c, g.P2.x, g.P2.y, g.P2.x + Math.cos(g.outDir) * 165, g.P2.y + Math.sin(g.outDir) * 165, { col: C.aux, lw: 4.4, pulse: s.u });

    /* 頂角 A 與四個折射角（內側 θ₂ 與 θ₁' 縮小半徑分開，避免靠太近） */
    OR.angleArc(c, g.V.x, g.V.y, 44, 60 * DEG, 120 * DEG, COL.white, 'A', { rLab: 62 });
    OR.angleArc(c, g.P1.x, g.P1.y, 50, g.n1Out, g.srcAng, C.inc, 'θ₁', { rLab: 70 });
    OR.angleArc(c, g.P1.x, g.P1.y, 34, g.n1In, g.inDir, C.ref, 'θ₂', { rLab: 48, dx: -4, dy: 4 });
    OR.angleArc(c, g.P2.x, g.P2.y, 34, g.n2In, g.inDir + Math.PI, C.ref, "θ₁'", { rLab: 50, dx: 4, dy: 4 });
    OR.angleArc(c, g.P2.x, g.P2.y, 50, g.n2Out, g.outDir, C.aux, "θ₂'", { rLab: 70 });

    OR.titles(c, s.u, [
      [-1, 3.8, L('光穿過頂角 A 的三稜鏡：左面進玻璃偏向法線，右面出空氣偏離法線', 'Prism (apex A): ray bends to normal entering, away from normal exiting')],
      [4.0, 99, L('兩次折射都往「厚底邊」方向折彎！', 'Both refractions bend the ray downward toward the thicker base!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('三稜鏡兩次折射', 'Two refractions'), x, 100, COL.yellow, 24);
    T(c, fin(s, 1, 0.5, 0.5), L('第一面（空氣→玻璃）：', 'Face 1 (air → glass):'), x, 158, COL.dim, 21);
    T(c, fin(s, 1, 1.0, 0.5), '1 · sinθ₁ = n sinθ₂', x, 202, C.inc, 22, 'center', true);
    T(c, fin(s, 1, 2.2, 0.5), L('第二面（玻璃→空氣）：', 'Face 2 (glass → air):'), x, 268, COL.dim, 21);
    T(c, fin(s, 1, 2.8, 0.5), "n sinθ₁' = 1 · sinθ₂'", x, 312, C.aux, 22, 'center', true);
    P(c, fin(s, 1, 4.2, 0.5), L('兩次都向底邊偏折', 'Both bend toward base'), x, 392, COL.yellow, 22);
    T(c, fin(s, 1, 5.2, 0.5), L('不平行 → 方向改變！', 'Non-parallel → net turn'), x, 462, COL.white, 21);
  }

  /* ═══════════ 第 2 步：推導總偏向角 δ = θ₁ + θ₂' − A ═══════════ */
  function step2(c, s) {
    OR.panels(c, true);
    const g = prismGeom(316, 146, 326, 1.52, 54, 0.54);
    drawPrismBody(c, g);

    const incGo = g.srcAng + Math.PI; /* 原入射光前進方向 */
    OR.ray(c, g.P1.x + Math.cos(g.srcAng) * 155, g.P1.y + Math.sin(g.srcAng) * 155, g.P1.x, g.P1.y, { col: C.inc, lw: 4.4, pulse: s.u });
    OR.ray(c, g.P1.x, g.P1.y, g.P2.x, g.P2.y, { col: C.ref, lw: 4.4, pulse: s.u });
    OR.ray(c, g.P2.x, g.P2.y, g.P2.x + Math.cos(g.outDir) * 155, g.P2.y + Math.sin(g.outDir) * 155, { col: C.aux, lw: 4.4, pulse: s.u });

    /* 原入射前進延長線 ＆ 出射光反向延長線 → 交點 Q 標出總偏向角 δ */
    const r1x = Math.cos(incGo), r1y = Math.sin(incGo), r2x = Math.cos(g.outDir), r2y = Math.sin(g.outDir);
    const det = r1x * (-r2y) - r1y * (-r2x);
    const t1 = ((g.P2.x - g.P1.x) * (-r2y) - (g.P2.y - g.P1.y) * (-r2x)) / det;
    const Qx = g.P1.x + r1x * t1, Qy = g.P1.y + r1y * t1;

    c.save();
    c.strokeStyle = 'rgba(255,224,102,0.55)'; c.lineWidth = 2.5; c.setLineDash([7, 6]);
    c.beginPath(); c.moveTo(g.P1.x, g.P1.y); c.lineTo(Qx + r1x * 115, Qy + r1y * 115); c.stroke();
    c.strokeStyle = 'rgba(51,204,153,0.65)';
    c.beginPath(); c.moveTo(g.P2.x, g.P2.y); c.lineTo(Qx, Qy); c.stroke();
    c.restore();

    c.fillStyle = COL.coral; c.beginPath(); c.arc(Qx, Qy, 6, 0, TAU); c.fill();
    OR.angleArc(c, Qx, Qy, 52, incGo, g.outDir, COL.coral, 'δ', { fill: true, fillA: 0.26, rLab: 72, size: 26 });
    OR.angleArc(c, g.V.x, g.V.y, 40, 60 * DEG, 120 * DEG, COL.white, 'A', { rLab: 58 });

    OR.titles(c, s.u, [
      [-1, 3.8, L('原入射方向（黃虛線）與最終出射光（綠線）的總轉角叫做「偏向角 δ」', 'Total angle turned from original ray to exit ray is deviation δ')],
      [4.0, 99, L('兩內角和 A ＝ θ₂ ＋ θ₁\'，兩次偏折相加得 δ ＝ θ₁ ＋ θ₂\' − A！', 'Since A = θ₂ + θ₁\', adding both bends gives δ = θ₁ + θ₂\' − A!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('偏向角幾何公式', 'Deviation formula'), x, 98, COL.yellow, 24);
    T(c, fin(s, 2, 0.5, 0.5), L('法線四邊形互補：', 'Normals & apex angle A:'), x, 152, COL.dim, 21);
    P(c, fin(s, 2, 1.1, 0.5), "A = θ₂ + θ₁'", x, 200, C.ref, 24, 'center', true);
    T(c, fin(s, 2, 2.3, 0.5), L('兩次偏折角直接相加：', 'Sum the two bends:'), x, 264, COL.dim, 21);
    T(c, fin(s, 2, 3.0, 0.5), "δ = (θ₁−θ₂) + (θ₂'−θ₁')", x, 310, COL.white, 21, 'center', true);
    P(c, fin(s, 2, 4.2, 0.5), "δ = θ₁ + θ₂' − A", x, 382, COL.coral, 25, 'center', true);
    T(c, fin(s, 2, 5.4, 0.5), 'δ = ' + (g.pr.delta * OR.RAD).toFixed(1) + '°', x, 456, COL.yellow, 24, 'center', true);
  }

  /* ═══════════ 第 3 步：最小偏向角 δ_min（附即時 δ–θ₁ 曲線） ═══════════ */
  function step3(c, s) {
    OR.panels(c, true);
    const n = 1.52, A = 60 * DEG;
    /* 對稱最小偏向角：sinθ₁_sym = n sin(A/2) = 1.52 * 0.5 = 0.76 → θ₁_sym = 49.46°, δ_min = 38.93° */
    const symDeg = Math.asin(n * Math.sin(A / 2)) * OR.RAD;

    /* 0.5→4.2s 由 34° 掃到對稱角 49.5° → 停 1.8s → 6.0→8.6s 掃到 72° */
    let th1Deg;
    if (s.u < 4.2) th1Deg = lerp(34, symDeg, ease(OR.seg(s.u, 0.5, 4.2)));
    else if (s.u < 6.0) th1Deg = symDeg;
    else th1Deg = lerp(symDeg, 72, ease(OR.seg(s.u, 6.0, 8.6)));

    const g = prismGeom(206, 162, 248, n, th1Deg, 0.50);
    drawPrismBody(c, g);
    OR.ray(c, g.P1.x + Math.cos(g.srcAng) * 112, g.P1.y + Math.sin(g.srcAng) * 112, g.P1.x, g.P1.y, { col: C.inc, lw: 4, pulse: s.u });
    OR.ray(c, g.P1.x, g.P1.y, g.P2.x, g.P2.y, { col: Math.abs(th1Deg - symDeg) < 0.4 ? COL.yellow : C.ref, lw: 4.4, pulse: s.u });
    OR.ray(c, g.P2.x, g.P2.y, g.P2.x + Math.cos(g.outDir) * 112, g.P2.y + Math.sin(g.outDir) * 112, { col: C.aux, lw: 4, pulse: s.u });

    if (Math.abs(th1Deg - symDeg) < 0.5) {
      T(c, 1, L('左右對稱！平行底邊', 'Symmetric! ∥ base'), 206, 426, COL.yellow, 22);
    }

    /* 左欄右半畫 δ–θ₁ U 形函數圖 (x: 382..598, y: 150..410) */
    const gx0 = 392, gx1 = 596, gy0 = 148, gy1 = 404;
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(gx0, gy0); c.lineTo(gx0, gy1); c.lineTo(gx1, gy1); c.stroke();
    const X = d => gx0 + (d - 30) / (78 - 30) * (gx1 - gx0);
    const Y = del => gy1 - (del - 35) / (60 - 35) * (gy1 - gy0);

    c.strokeStyle = C.ref; c.lineWidth = 3.4; c.beginPath();
    for (let d = 32; d <= 75; d++) {
      const p = OR.prism(A, n, d * DEG);
      const xx = X(d), yy = Y(p.delta * OR.RAD);
      if (d === 32) c.moveTo(xx, yy); else c.lineTo(xx, yy);
    }
    c.stroke();

    /* 最低點虛線與目前紅黃游標點 */
    const minDel = (2 * symDeg - 60);
    c.strokeStyle = 'rgba(255,224,102,0.38)'; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(gx0, Y(minDel)); c.lineTo(X(symDeg), Y(minDel)); c.lineTo(X(symDeg), gy1); c.stroke();
    c.setLineDash([]);
    const curDel = g.pr.delta * OR.RAD;
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(X(th1Deg), Y(curDel), 7.5, 0, TAU); c.fill();
    c.restore();

    T(c, 1, 'δ', gx0 - 16, gy0 + 10, COL.coral, 22, 'center', true);
    T(c, 1, 'θ₁', gx1 - 10, gy1 + 26, C.inc, 22, 'center', true);
    T(c, 1, 'δ_min', gx0 + 48, Y(minDel) - 16, COL.yellow, 20, 'left', true);

    OR.titles(c, s.u, [
      [-1, 4.1, L('轉動入射角 θ₁ 看 U 形曲線：太大或太小，偏向角 δ 都會變大', 'Sweep θ₁ on the U-curve: too small or too large increases δ')],
      [4.2, 99, L('左右對稱（θ₁ ＝ θ₂\'、內部光平行底邊）時，偏向角達到最小值 δ_min！', 'Symmetric passage (θ₁ = θ₂\', ray ∥ base) gives minimum deviation δ_min!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('最小偏向角測 n', 'Minimum deviation'), x, 98, COL.yellow, 24);
    T(c, 1, 'θ₁ = ' + th1Deg.toFixed(1) + '° , δ = ' + curDel.toFixed(1) + '°', x, 152, COL.white, 21, 'center', true);
    T(c, fin(s, 3, 2.2, 0.5), L('左右對稱條件：', 'Symmetric passage:'), x, 210, COL.dim, 21);
    T(c, fin(s, 3, 2.8, 0.5), "θ₂ = θ₁' = A ÷ 2", x, 254, C.ref, 23, 'center', true);
    T(c, fin(s, 3, 3.4, 0.5), 'θ₁ = (A + δ_min) ÷ 2', x, 300, C.inc, 22, 'center', true);
    P(c, fin(s, 3, 4.3, 0.5), 'n = sin[(A+δ_min)/2] / sin(A/2)', x, 376, COL.yellow, 18, 'center', true);
    T(c, fin(s, 3, 5.4, 0.5), L('精準測量折射率的方法', 'Lab method to measure n'), x, 452, C.aux, 20);
  }

  /* ═══════════ 第 4 步：白光色散與 n(紫) > n(紅) ═══════════ */
  function step4(c, s) {
    OR.panels(c, true);
    const baseG = prismGeom(272, 136, 316, 1.52, 52, 0.48);
    drawPrismBody(c, baseG);

    /* 白光入射到 P1 */
    OR.ray(c, baseG.P1.x + Math.cos(baseG.srcAng) * 165, baseG.P1.y + Math.sin(baseG.srcAng) * 165, baseG.P1.x, baseG.P1.y,
      { col: '#ffffff', lw: 5.2, pulse: s.u });
    T(c, 1, L('白光', 'White light'), 92, 344, COL.white, 22);

    /* 右側觀察屏幕 x = 566 */
    const sx = 568;
    c.fillStyle = '#091410'; c.fillRect(sx, 140, 18, 336);
    c.strokeStyle = 'rgba(246,243,234,0.48)'; c.lineWidth = 2; c.strokeRect(sx, 140, 18, 336);

    /* 6 色光譜（折射率略放大差距讓兩次偏折清晰可辨） */
    const bands = [
      { col: '#ff4d4d', n: 1.46 },
      { col: '#ff944d', n: 1.49 },
      { col: '#ffe066', n: 1.52 },
      { col: '#38d996', n: 1.55 },
      { col: '#4da6ff', n: 1.59 },
      { col: '#bd84ff', n: 1.63 }
    ];
    const fanK = ease(OR.seg(s.u, 0.5, 2.4));
    let yRed = 0, yVio = 0;

    bands.forEach((b, idx) => {
      const nEff = lerp(1.52, b.n, fanK);
      const g = prismGeom(272, 136, 316, nEff, 52, 0.48);
      c.save(); c.strokeStyle = b.col; c.lineWidth = 3.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(g.P1.x, g.P1.y); c.lineTo(g.P2.x, g.P2.y);
      const tHit = (sx - g.P2.x) / Math.cos(g.outDir);
      const hy = g.P2.y + Math.sin(g.outDir) * tHit;
      c.lineTo(sx, hy); c.stroke();
      W5.glow(c, sx + 9, hy, 18, b.col, 0.75);
      c.restore();
      if (idx === 0) yRed = hy;
      if (idx === bands.length - 1) yVio = hy;
    });

    if (fanK > 0.7) {
      T(c, 1, L('紅（偏折小）', 'Red (less)'), sx - 12, yRed - 22, '#ff6b6b', 21, 'right');
      T(c, 1, L('紫（偏折大）', 'Violet (more)'), sx - 12, yVio + 26, '#c99bff', 21, 'right');
    }

    OR.titles(c, s.u, [
      [-1, 3.8, L('同一塊玻璃對不同頻率的色光有不同波速：紅光較快、紫光較慢', 'In glass, different frequencies travel at different speeds: red > violet')],
      [4.0, 99, L('n ＝ c ÷ v 得 n_紫 > n_紅 → 紫光兩次折射都轉得更彎（δ_紫 > δ_紅）！', 'n = c ÷ v gives n_violet > n_red → violet bends more (δ_violet > δ_red)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('色散的定量因果鏈', 'Why dispersion happens'), x, 98, COL.yellow, 24);
    T(c, fin(s, 4, 0.5, 0.5), L('頻率：f_紫 > f_紅', 'Freq: f_violet > f_red'), x, 158, '#c99bff', 22);
    T(c, fin(s, 4, 1.5, 0.5), L('玻璃波速：v_紫 < v_紅', 'Speed: v_violet < v_red'), x, 212, COL.white, 22);
    P(c, fin(s, 4, 2.6, 0.5), L('n_紫 > n_紅', 'n_violet > n_red'), x, 274, COL.yellow, 23);
    T(c, fin(s, 4, 3.8, 0.5), L('代入司乃耳定律：', 'By Snell\'s law:'), x, 340, COL.dim, 21);
    P(c, fin(s, 4, 4.4, 0.5), L('δ_紫 > δ_紅', 'δ_violet > δ_red'), x, 398, C.aux, 23);
    T(c, fin(s, 4, 5.4, 0.5), L('真空中 n=1 則不色散', 'No dispersion in vacuum'), x, 464, COL.dim, 20);
  }

  /* ═══════════ 第 5 步：紅綠紫混合光由水／半圓玻璃射向空氣：誰先全反射？ ═══════════ */
  function step5(c, s) {
    OR.panels(c, true);
    const ox = 318, iy = 278, R = 186;

    /* 半圓玻璃磚（下層密介質，圓弧面垂直射入不偏折，只在直徑平面 iy 折射！） */
    c.save();
    c.fillStyle = C.glass; c.strokeStyle = 'rgba(130,224,255,0.72)'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(ox, iy, 198, 0, Math.PI, false); c.closePath(); c.fill(); c.stroke();
    c.restore();
    OR.normalLine(c, ox, PAN.y0 + 18, ox, PAN.y1 - 18, 0.85);
    T(c, 1, L('空氣 n = 1.00', 'Air n = 1.00'), PAN.dx0 + 20, PAN.y0 + 28, COL.white, 21, 'left');
    T(c, 1, L('半圓玻璃磚', 'Semicircular glass'), PAN.dx0 + 20, PAN.y1 - 24, C.ref, 21, 'left');

    /* 三色折射率（紫 n=1.58 → θ_c=39.3°；綠 n=1.52 → θ_c=41.1°；紅 n=1.46 → θ_c=43.2°） */
    const rays = [
      { zh: '紅', en: 'Red', col: '#ff5252', n: 1.46, off: -3 },
      { zh: '綠', en: 'Green', col: '#38d996', n: 1.52, off: 0 },
      { zh: '紫', en: 'Violet', col: '#c58cff', n: 1.58, off: 3 }
    ];

    /* 入射角由 35° 緩慢掃過三個臨界角到 45° */
    const deg1 = lerp(35.0, 45.0, ease(OR.seg(s.u, 0.7, 7.8))), th1 = deg1 * DEG;

    /* 入射白光束（由左下沿半徑直達圓心 ox, iy） */
    OR.ray(c, ox - Math.sin(th1) * 196, iy + Math.cos(th1) * 196, ox, iy, { col: '#ffffff', lw: 5, pulse: s.u });
    OR.angleArc(c, ox, iy, 58, Math.PI / 2, Math.PI / 2 + th1, COL.yellow, deg1.toFixed(1) + '°', { fill: true, rLab: 86 });

    rays.forEach(r => {
      const sn = OR.snell(r.n, 1.0, th1);
      if (!sn.tir) {
        OR.ray(c, ox, iy, ox + Math.sin(sn.th2) * R, iy - Math.cos(sn.th2) * R, { col: r.col, lw: 3.8, pulse: s.u });
      } else {
        /* 已全反射：畫在右下反射方向（微錯開 3px 方便同時看清哪幾色已全反射） */
        const nx = Math.cos(th1) * r.off, ny = Math.sin(th1) * r.off;
        OR.ray(c, ox + nx, iy + ny, ox + Math.sin(th1) * 192 + nx, iy + Math.cos(th1) * 192 + ny, { col: r.col, lw: 3.8, pulse: s.u });
      }
    });

    const vOut = deg1 > 39.3, gOut = deg1 > 41.1, rOut = deg1 > 43.2;
    const statusZh = !vOut ? '三色皆折射出空氣' : !gOut ? '紫光已全反射！空氣剩紅＋綠' : !rOut ? '紫、綠皆全反射！空氣只剩紅光' : '紅、綠、紫全部全反射！';
    const statusEn = !vOut ? 'All 3 refract into air' : !gOut ? 'Violet TIR! Red + green left in air' : !rOut ? 'Violet & green TIR! Only red in air' : 'All 3 totally reflected!';
    P(c, 1, L(statusZh, statusEn), ox, 102, vOut ? COL.yellow : COL.white, 22);

    OR.titles(c, s.u, [
      [-1, 3.6, L('sinθ_c ＝ 1 ÷ n：因為 n_紫 > n_綠 > n_紅，所以紫光的臨界角最小！', 'sinθ_c = 1 ÷ n: since n_violet > n_green > n_red, violet has smallest θ_c')],
      [3.8, 99, L('慢慢加大入射角：紫光最先全反射消失，紅光撐到最後才全反射！', 'As θ₁ grows: violet reflects totally FIRST; red stays in air longest!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('全反射先後順序', 'TIR colour order'), x, 98, COL.yellow, 24);
    T(c, 1, 'sinθ_c = 1 ÷ n', x, 152, COL.white, 23, 'center', true);
    T(c, 1, L('紫 n=1.58 → θ_c = 39.3°', 'Violet: θ_c = 39.3°'), x, 212, '#c58cff', 21);
    T(c, 1, L('綠 n=1.52 → θ_c = 41.1°', 'Green:  θ_c = 41.1°'), x, 256, '#38d996', 21);
    T(c, 1, L('紅 n=1.46 → θ_c = 43.2°', 'Red:    θ_c = 43.2°'), x, 300, '#ff6b6b', 21);
    P(c, fin(s, 5, 1.5, 0.5), L('θ_c：紫 < 綠 < 紅', 'θ_c: Vio < Grn < Red'), x, 370, COL.yellow, 21, 'center', true);
    T(c, fin(s, 5, 3.0, 0.5), L('紫光最先全反射消失！', 'Violet vanishes FIRST!'), x, 444, '#c58cff', 22);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('oprism', {
    canvas: 'cvs-oprism',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
