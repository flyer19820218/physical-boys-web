/* ==================================================================
   waves_5_standing_1214_v1.js ｜ waves_5 分頁 2「邊界反射、輕重繩透射與駐波形成」
   5 步：1 固定端 vs 自由端　2 輕繩↔重繩交界　3 反向雙波疊成駐波　4 節點 N 與腹點 A　5 相位與能量不傳遞
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;

  const gauss = z => Math.exp(-z * z);

  /* ═══════════ 第 1 步：固定端（反相 180°）vs 自由端（同相 0°）脈衝反射 ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    const xL = 56, xB = 566, y1 = 192, y2 = 404;
    const A = 34, w = 34, v = 112;
    const xc = 132 + Math.min(s.u, 7.6) * v;
    const xr = 2 * xB - xc;

    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(28, 294); c.lineTo(610, 294); c.stroke(); c.restore();

    T(c, 1, L('固定端：牆施反向力 → 波峰翻轉成波谷（反相 180°）', 'Fixed end: wall pulls down → crest flips to trough (180°)'), 42, 96, COL.coral, 19.5, 'left', false, 565);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(xL, y1); c.lineTo(xB, y1); c.stroke(); c.setLineDash([]);
    c.strokeStyle = COL.coral; c.lineWidth = 3.6;
    c.beginPath();
    for (let x = xL; x <= xB; x += 3) {
      const yPhys = A * (gauss((x - xc) / w) - gauss((x - xr) / w));
      const yy = y1 - yPhys;
      if (x === xL) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.clampWall(c, xB, y1, 58, 1);
    if (xc < xB - 30) T(c, 1, L('入射波峰 →', 'Incident →'), Math.max(120, Math.min(470, xc)), y1 - 50, COL.yellow, 19);
    if (xc > xB + 45) T(c, 1, L('← 反射波谷（顛倒）', '← Inverted trough'), Math.max(150, Math.min(460, xr)), y1 + 58, COL.coral, 19);

    T(c, 1, L('自由端：光滑環衝到 +2A → 原方向彈回波峰（同相 0°）', 'Free end: ring overshoots +2A → reflects upright (0°)'), 42, 320, COL.teal, 19.5, 'left', false, 565);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(xL, y2); c.lineTo(xB, y2); c.stroke(); c.setLineDash([]);
    c.strokeStyle = COL.teal; c.lineWidth = 3.6;
    c.beginPath();
    for (let x = xL; x <= xB; x += 3) {
      const yPhys = A * (gauss((x - xc) / w) + gauss((x - xr) / w));
      const yy = y2 - yPhys;
      if (x === xL) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    const yRing = y2 - A * (gauss((xB - xc) / w) + gauss((xB - xr) / w));
    WH.freeRod(c, xB, y2, yRing, 76);
    if (xc > xB + 45) T(c, 1, L('← 反射波峰（同相）', '← Upright crest'), Math.max(150, Math.min(460, xr)), y2 - 52, COL.teal, 19);

    WH.titles(c, s.u, [
      [-1, 3.6, L('同樣甩出一個朝上的波峰：上繩右端釘死在牆上（固定端），下繩右端套在光滑桿上（自由端）！', 'Identical upward crests: top string nailed to a rigid wall, bottom attached to a sliding ring!')],
      [3.8, 99, L('固定端受牆壁向下反作用力「上下顛倒反相 180°」；自由端衝上 2A 後「保持原向同相反射」！', 'Fixed end inverts by 180° into a trough; free end overshoots to 2A and reflects upright!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('邊界反射相位判準', 'Boundary Reflection'), x, 98, COL.yellow, 22);
    T(c, fin(s, 1, 0.6, 0.5), L('固定端（端點 y ≡ 0）：', 'Fixed end (y ≡ 0):'), x, 160, COL.coral, 20);
    T(c, fin(s, 1, 1.2, 0.5), L('波峰 → 波谷（反相 180°）', 'Crest → Trough (180°)'), x, 198, COL.white, 20);
    T(c, fin(s, 1, 2.3, 0.5), L('自由端（光滑圓環）：', 'Free end (sliding ring):'), x, 266, COL.teal, 20);
    T(c, fin(s, 1, 2.9, 0.5), L('波峰 → 波峰（同相 0°）', 'Crest → Crest (0°)'), x, 304, COL.white, 20);
    P(c, fin(s, 1, 4.0, 0.5), L('反射波速、波長、頻率皆不變', 'v, λ, f all unchanged!'), x, 392, COL.green, 19.5);
  }

  /* ═══════════ 第 2 步：輕繩↔重繩交界 ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    const xL = 48, xJ = 330, xR = 594, y1 = 194, y2 = 408;
    const tau = (Math.min(s.u, 7.6) - 2.3);
    const dtWidth = 0.27;

    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(28, 296); c.lineTo(610, 296); c.stroke();
    c.strokeStyle = 'rgba(255,224,102,0.28)'; c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(xJ, 114); c.lineTo(xJ, 488); c.stroke();
    c.restore();

    function drawTwoStrings(yEq, v1, v2, lw1, lw2, col1, col2, A) {
      const R = (v2 - v1) / (v2 + v1), Tr = (2 * v2) / (v2 + v1);
      c.save(); c.strokeStyle = col1; c.lineWidth = lw1; c.lineCap = 'round';
      c.beginPath();
      for (let x = xL; x <= xJ; x += 3) {
        const ti = (x - xJ) / v1 - tau;
        const trf = -(x - xJ) / v1 - tau;
        const yPhys = A * (gauss(ti / dtWidth) + R * gauss(trf / dtWidth));
        if (x === xL) c.moveTo(x, yEq - yPhys); else c.lineTo(x, yEq - yPhys);
      }
      c.stroke();
      c.strokeStyle = col2; c.lineWidth = lw2;
      c.beginPath();
      for (let x = xJ; x <= xR; x += 3) {
        const tt = (x - xJ) / v2 - tau;
        const yPhys = A * Tr * gauss(tt / dtWidth);
        if (x === xJ) c.moveTo(x, yEq - yPhys); else c.lineTo(x, yEq - yPhys);
      }
      c.stroke();
      const yKnot = yEq - A * Tr * gauss(-tau / dtWidth);
      W5.ball(c, xJ, yKnot, 5.5, COL.yellow);
      c.restore();
    }

    T(c, 1, L('輕繩（快）→ 重繩（慢）：像撞固定端，反射反相 180°！', 'Light (fast) → Heavy (slow): reflection inverts 180°!'), 42, 96, COL.coral, 19.5, 'left', false, 565);
    drawTwoStrings(y1, 145, 65, 2.5, 6.8, COL.teal, COL.coral, 36);
    if (tau > 0.7) {
      T(c, 1, L('← 反射顛倒', '← Inverted'), 170, y1 + 48, COL.coral, 18.5);
      T(c, 1, L('透射正向（變窄）→', 'Upright (narrower) →'), 468, y1 - 44, COL.yellow, 18.5);
    }

    T(c, 1, L('重繩（慢）→ 輕繩（快）：像撞自由端，反射同相不顛倒！', 'Heavy (slow) → Light (fast): reflection stays upright!'), 42, 322, COL.green, 19.5, 'left', false, 565);
    drawTwoStrings(y2, 65, 145, 6.8, 2.5, COL.coral, COL.teal, 26);
    if (tau > 0.7) {
      T(c, 1, L('← 反射同相', '← Upright'), 210, y2 - 44, COL.green, 18.5);
      T(c, 1, L('透射正向（變寬）→', 'Upright (wider) →'), 484, y2 - 52, COL.yellow, 18.5);
    }

    WH.titles(c, s.u, [
      [-1, 3.6, L('粗細不同的兩段繩綁在一起：上圖由輕繩傳入重繩，下圖由重繩傳入輕繩！', 'Two strings knotted together: top sends a pulse light → heavy; bottom sends heavy → light!')],
      [3.8, 99, L('透射波永遠正向且頻率 f 不變！反射波只有「輕（快）→ 重（慢）」才會顛倒反相！', 'Transmitted waves NEVER invert and keep f! Only light (fast) → heavy (slow) flips reflection!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('輕重繩透射與反射', 'Two-String Junction'), x, 96, COL.yellow, 22);
    P(c, fin(s, 2, 0.5, 0.5), L('透射波：永遠不反相、f 不變', 'Transmitted: upright, same f'), x, 156, COL.yellow, 19.5);
    T(c, fin(s, 2, 1.5, 0.5), L('輕→重（快→慢）：', 'Light → Heavy (fast→slow):'), x, 222, COL.coral, 20);
    T(c, fin(s, 2, 2.0, 0.5), L('反射反相 180°，λ₂ 變短', 'Reflects 180°, λ₂ shrinks'), x, 260, COL.white, 19.5);
    T(c, fin(s, 2, 3.0, 0.5), L('重→輕（慢→快）：', 'Heavy → Light (slow→fast):'), x, 326, COL.green, 20);
    T(c, fin(s, 2, 3.5, 0.5), L('反射不反相，λ₂ 變長', 'Reflects 0°, λ₂ stretches'), x, 364, COL.white, 19.5);
    T(c, fin(s, 2, 4.3, 0.5), L('（對應光學：疏→密反相）', '(Matches optics n₁ < n₂)'), x, 430, COL.teal, 19);
  }

  /* ═══════════ 第 3 步：反向等頻雙波疊加成駐波 ═══════════ */
  function step3(c, s) {
    WH.panels(c, true);
    const x0 = 64, x1 = 576;
    const lam = 256, yTop = 176, ySum = 382, A = 30;
    const om = s.u * 2.6;

    T(c, 1, L('向右行進波 y₁（青）＋ 向左反射波 y₂（橘）同頻同振幅', 'Rightward wave y₁ (teal) + Leftward wave y₂ (coral)'), 320, 96, COL.white, 19.5, 'center', false, 560);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.beginPath(); c.moveTo(x0, yTop); c.lineTo(x1, yTop); c.stroke();
    c.strokeStyle = COL.teal; c.lineWidth = 2.6; c.setLineDash([7, 5]);
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const k = TAU * (x - x0) / lam;
      const yy = yTop - A * Math.sin(k - om);
      if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke();
    c.strokeStyle = COL.coral;
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const k = TAU * (x - x0) / lam;
      const yy = yTop - A * Math.sin(k + om);
      if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.setLineDash([]); c.restore();

    T(c, 1, L('疊加合成「駐波」：波形不再左右走，原地上下呼吸！', 'Superposed Standing Wave: oscillates in place!'), 320, 274, COL.yellow, 20, 'center', false, 560);
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.2)'; c.beginPath(); c.moveTo(x0, ySum); c.lineTo(x1, ySum); c.stroke();
    [-1, 1].forEach(sgn => {
      c.strokeStyle = 'rgba(255,224,102,0.28)'; c.lineWidth = 1.8; c.setLineDash([5, 5]);
      c.beginPath();
      for (let x = x0; x <= x1; x += 3) {
        const yy = ySum - sgn * 2 * A * Math.sin(TAU * (x - x0) / lam);
        if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
      }
      c.stroke();
    });
    c.setLineDash([]);
    c.strokeStyle = COL.yellow; c.lineWidth = 4.2;
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const yy = ySum - 2 * A * Math.sin(TAU * (x - x0) / lam) * Math.cos(om);
      if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();
    WH.clampWall(c, x0, ySum, 54, -1);
    WH.clampWall(c, x1, ySum, 54, 1);

    WH.titles(c, s.u, [
      [-1, 3.8, L('當向右連續週期波與向左同振幅、同頻率的反射波在繩上重疊……', 'When a continuous rightward wave overlaps an identical leftward reflected wave...')],
      [4.0, 99, L('合成波形不再往左或往右平移，而是形成一顆顆原地上下振動的「駐波」！', 'The combined wave stops translating and breathes up and down in place — a standing wave!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('駐波的形成條件', 'Standing-Wave Recipe'), x, 96, COL.yellow, 22);
    T(c, fin(s, 3, 0.5, 0.5), L('兩列行進波必須：', 'Two waves must share:'), x, 152, COL.white, 20);
    T(c, fin(s, 3, 1.1, 0.5), L('① 振幅相同 A₁ ＝ A₂', '1. Equal amplitude A'), x, 192, COL.teal, 20);
    T(c, fin(s, 3, 1.7, 0.5), L('② 頻率波長相同 f, λ', '2. Equal f and λ'), x, 232, COL.teal, 20);
    T(c, fin(s, 3, 2.3, 0.5), L('③ 行進方向相反（對撞）', '3. Opposite travel dir'), x, 272, COL.coral, 20);
    E(c, fin(s, 3, 3.5, 0.5), ['y = 2A sin(', { f: ['2πx', 'λ'] }, ') cos(', { f: ['2πt', 'T'] }, ')'], x, 356, COL.yellow, 17.5, { pill: true });
    T(c, fin(s, 3, 4.3, 0.5), L('最大振幅可達 2A！', 'Max amplitude reaches 2A!'), x, 434, COL.green, 20);
  }

  /* ═══════════ 第 4 步：節點 N 與腹點 A 間距（直式分式 λ/2 與 λ/4） ═══════════ */
  function step4(c, s) {
    WH.panels(c, true);
    const x0 = 64, x1 = 576, lam = 256, yMid = 258, A2 = 70;
    const cosT = Math.cos(s.u * 2.5);

    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.beginPath(); c.moveTo(x0, yMid); c.lineTo(x1, yMid); c.stroke();
    [-1, 1].forEach(sgn => {
      c.strokeStyle = 'rgba(255,224,102,0.28)'; c.lineWidth = 1.8; c.setLineDash([5, 5]);
      c.beginPath();
      for (let x = x0; x <= x1; x += 3) {
        const yy = yMid - sgn * A2 * Math.sin(TAU * (x - x0) / lam);
        if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
      }
      c.stroke();
    });
    c.setLineDash([]);
    c.strokeStyle = COL.white; c.lineWidth = 4;
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const yy = yMid - A2 * Math.sin(TAU * (x - x0) / lam) * cosT;
      if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();

    for (let k = 0; k < 4; k++) {
      const xa = x0 + 64 + k * 128;
      const sgn = k % 2 === 0 ? 1 : -1;
      const ya = yMid - sgn * A2 * cosT;
      c.save(); c.strokeStyle = 'rgba(77,210,255,0.35)'; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(xa, yMid - A2); c.lineTo(xa, yMid + A2); c.stroke(); c.restore();
      W5.ball(c, xa, ya, 7, COL.teal);
      T(c, 1, 'A', xa, yMid - A2 - 20, COL.teal, 20, 'center', true, 40);
    }

    for (let k = 0; k <= 4; k++) {
      const xn = x0 + k * 128;
      W5.ball(c, xn, yMid, 7.2, WH.C.red);
      T(c, 1, 'N', xn, yMid + 26, WH.C.red, 20, 'center', true, 40);
    }

    /* 間距尺寸標註（採用上下分式） */
    WH.dimH(c, x0, x0 + 256, 108, L('1 個完整波長 λ（含 2 個波包！）', '1 full λ (2 loops!)'), COL.yellow, 18.5);
    WH.dimH(c, x0, x0 + 128, 398, ['N—N = ', { f: ['λ', '2'] }], WH.C.red, 18);
    WH.dimH(c, x0 + 192, x0 + 320, 398, ['A—A = ', { f: ['λ', '2'] }], COL.teal, 18);
    WH.dimH(c, x0 + 384, x0 + 448, 476, [{ f: ['λ', '4'] }], COL.green, 17.5);
    E(c, 1, [L('相鄰節腹 N—A = ', 'Adjacent N—A = '), { f: ['λ', '4'] }], 224, 476, COL.green, 19, { maxW: 310 });

    WH.titles(c, s.u, [
      [-1, 3.8, L('紅點 N 永遠兩波抵消靜止不動，叫「節點」；青點 A 振幅達 2A 最劇烈，叫「腹點」！', 'Red points N stay motionless (Nodes); teal points A swing by 2A (Antinodes)!')],
      [4.0, 99, L('小心別算錯！一顆棗核波包的長度只有「半個波長」，兩顆波包合起來才是 1 個 λ！', 'Watch out: one loop spans HALF a wavelength — two loops make one full λ!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('節點 N 與腹點 A', 'Nodes & Antinodes'), x, 94, COL.yellow, 22);
    T(c, fin(s, 4, 0.5, 0.5), L('節點 N：振幅 ＝ 0（靜止）', 'Node N: amplitude = 0'), x, 146, WH.C.red, 19.5);
    T(c, fin(s, 4, 1.1, 0.5), L('腹點 A：振幅 ＝ 2A（最大）', 'Antinode A: amp = 2A'), x, 186, COL.teal, 19.5);
    E(c, fin(s, 4, 2.1, 0.5), ['N — N  =  ', { f: ['λ', '2'] }], x, 260, COL.yellow, 20.5, { pill: true });
    E(c, fin(s, 4, 2.9, 0.5), ['A — A  =  ', { f: ['λ', '2'] }], x, 344, COL.teal, 20.5, { pill: true });
    E(c, fin(s, 4, 3.7, 0.5), ['N — A  =  ', { f: ['λ', '4'] }], x, 428, COL.green, 20.5, { pill: true });
  }

  /* ═══════════ 第 5 步：同波包同相、鄰波包反相、能量鎖在節點間不傳遞 ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    const x0 = 72, xM = 320, x1 = 568, lam = 496, yMid = 282, A2 = 96;
    const om = s.u * 2.3;
    const cosT = Math.cos(om), sinT = -Math.sin(om);

    c.save();
    c.fillStyle = 'rgba(77,210,255,0.07)'; W5.rr(c, x0 + 6, yMid - 122, xM - x0 - 12, 244, 12); c.fill();
    c.fillStyle = 'rgba(255,128,64,0.07)'; W5.rr(c, xM + 6, yMid - 122, x1 - xM - 12, 244, 12); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.beginPath(); c.moveTo(x0, yMid); c.lineTo(x1, yMid); c.stroke();

    c.strokeStyle = COL.yellow; c.lineWidth = 4;
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const yy = yMid - A2 * Math.sin(TAU * (x - x0) / lam) * cosT;
      if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
    }
    c.stroke(); c.restore();

    [1, 2, 3, 4, 5].forEach(i => {
      const f = i / 6;
      const xl = x0 + f * (xM - x0);
      const sL = Math.sin(Math.PI * f);
      const yl = yMid - A2 * sL * cosT;
      const vl = -44 * sL * sinT;
      if (Math.abs(vl) > 5) {
        c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(xl, yl); c.lineTo(xl, yl + vl); c.stroke(); c.restore();
      }
      W5.ball(c, xl, yl, 5.8, COL.teal);

      const xr = xM + f * (x1 - xM);
      const yr = yMid + A2 * sL * cosT;
      const vr = 44 * sL * sinT;
      if (Math.abs(vr) > 5) {
        c.save(); c.strokeStyle = COL.coral; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(xr, yr); c.lineTo(xr, yr + vr); c.stroke(); c.restore();
      }
      W5.ball(c, xr, yr, 5.8, COL.coral);
    });

    [x0, xM, x1].forEach(xn => {
      W5.ball(c, xn, yMid, 7.8, WH.C.red);
      T(c, 1, 'N', xn, yMid + 28, WH.C.red, 20, 'center', true, 40);
    });

    T(c, 1, L('左波包：各點「同相」一起動', 'Left loop: ALL in phase'), (x0 + xM) / 2, 118, COL.teal, 19.5, 'center', false, 240);
    T(c, 1, L('右波包：與左邊「反相 180°」', 'Right loop: 180° opposite'), (xM + x1) / 2, 118, COL.coral, 19.5, 'center', false, 240);
    P(c, 1, L('節點 N 不動 ⇒ 能量跨不過節點！', 'Nodes never move ⇒ zero energy crosses N!'), 320, 466, COL.green, 20, 520);

    WH.titles(c, s.u, [
      [-1, 3.8, L('觀察兩個相鄰節點包住的波包：左邊所有青點永遠同時往上、同時過平衡點、同時到最高點！', 'Inside one loop, all teal particles rise together, cross y = 0 together, and peak together!')],
      [4.0, 99, L('跨過一個節點到隔壁波包則剛好「反相 180°」；因節點不動不做功，駐波不會向外傳遞能量！', 'Cross one node and phase flips by 180°; motionless nodes do zero work, trapping energy!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('駐波相位與能量特性', 'Phase & Energy Rules'), x, 96, COL.yellow, 22);
    T(c, fin(s, 5, 0.5, 0.5), L('同一波包內（兩 N 間）：', 'Within the same loop:'), x, 154, COL.teal, 20);
    T(c, fin(s, 5, 1.1, 0.5), L('各點「同相」（振幅不同）', 'In phase (different amp)'), x, 194, COL.white, 19.5);
    T(c, fin(s, 5, 2.0, 0.5), L('相鄰兩波包（跨 1 個 N）：', 'Adjacent loops (across N):'), x, 256, COL.coral, 20);
    T(c, fin(s, 5, 2.6, 0.5), L('彼此「反相 180°」', '180° out of phase'), x, 296, COL.white, 19.5);
    T(c, fin(s, 5, 3.5, 0.5), L('全繩同時達折返點／平衡點', 'All points peak together'), x, 358, COL.yellow, 19.5);
    P(c, fin(s, 5, 4.2, 0.5), L('駐波不向外傳播能量！', 'No net energy transport!'), x, 418, COL.green, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wstand', {
    canvas: 'cvs-wstand',
    steps: [9, 9.5, 9, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
