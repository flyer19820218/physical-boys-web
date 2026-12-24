/* ==================================================================
   optics_9_speed_1213_v1.js ｜ optics_9 分頁 2「★ 資優高中｜光速測量史：木衛蝕、菲左齒輪與八面鏡」
   5 步：1 木衛一蝕天文法　2 菲左旋轉齒輪　3 首次遮光 c=4NLf　4 亮暗交替週期　5 邁克生八面鏡
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, PAN = ON.PAN;

  /* 繪製 N 齒齒輪（cx, cy, rIn, rOut, nTeeth, rotAng） */
  function drawCogwheel(c, cx, cy, rIn, rOut, nTeeth, rot, col) {
    c.save();
    c.translate(cx, cy); c.rotate(rot);
    c.fillStyle = col || 'rgba(77,210,255,0.22)';
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.4;
    c.beginPath();
    const dA = TAU / (nTeeth * 2);
    for (let i = 0; i < nTeeth; i++) {
      const a0 = i * 2 * dA;
      c.arc(0, 0, rOut, a0 - dA * 0.46, a0 + dA * 0.46);
      c.arc(0, 0, rIn, a0 + dA * 0.54, a0 + dA * 1.46);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#0f241d'; c.beginPath(); c.arc(0, 0, rIn * 0.34, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }

  /* ═══════════ 第 1 步：伽利略失敗與 1676 羅默「木衛一蝕」天文測光速 ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const sx = 148, sy = 292, rE = 88, jx = 508, jy = 292;

    /* 地球公轉軌道 */
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.arc(sx, sy, rE, 0, TAU); c.stroke(); c.restore();

    /* 太陽、近木點地球 E₁、遠木點地球 E₂ */
    W5.glow(c, sx, sy, 34, COL.yellow, 0.85);
    W5.ball(c, sx, sy, 18, COL.yellow);
    T(c, 1, L('太陽', 'Sun'), sx, sy + 36, COL.yellow, 20);

    const e1x = sx + rE, e2x = sx - rE;
    W5.ball(c, e1x, sy, 9, COL.teal);
    T(c, 1, L('近點 E₁', 'Near E₁'), e1x, sy - 24, COL.teal, 20);
    W5.ball(c, e2x, sy, 9, COL.coral);
    T(c, 1, L('遠點 E₂', 'Far E₂'), e2x, sy - 24, COL.coral, 20);

    /* 木星與木衛一 Io */
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(jx, jy, 44, 0, TAU); c.stroke(); c.restore();
    W5.ball(c, jx, jy, 22, '#f4a261');
    const ioAng = -0.65 - (s.u * 0.55) % 1.2;
    const iox = jx + Math.cos(ioAng) * 44, ioy = jy + Math.sin(ioAng) * 44;
    W5.ball(c, iox, ioy, 6.5, COL.white);
    T(c, 1, L('木星與木衛一', 'Jupiter & Io'), jx, jy + 68, COL.white, 20);

    /* 木衛一訊號傳向地球：多跑地球軌道直徑 2R_E，遲到約 22 分鐘 */
    ON.ray(c, jx - 42, jy - 12, e2x + 12, sy - 12, { col: COL.yellow, lw: 3.4, pulse: s.u });
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(e2x, sy + 108); c.lineTo(e1x, sy + 108);
    c.moveTo(e2x, sy + 100); c.lineTo(e2x, sy + 116);
    c.moveTo(e1x, sy + 100); c.lineTo(e1x, sy + 116); c.stroke(); c.restore();
    T(c, 1, L('多跑軌道直徑 2R ≈ 3×10⁸ km（遲到約 22 分鐘）', 'Extra diameter 2R ≈ 3×10⁸ km (~22 min delay)'), 240, sy + 138, COL.coral, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('伽利略山頂提燈距離太短失敗；1676 羅默改用太陽系當量尺，觀測「木衛一蝕」週期', 'Galileo failed; in 1676 Romer timed eclipses of Jupiter\'s moon Io across Earth\'s orbit')],
      [4.0, 99, L('地球遠離木星時，木衛一出影訊號累積遲到約 22 分鐘，人類首次證實光速有限！', 'On the far side of Earth\'s orbit, Io lagged ~22 min — first proof light speed is finite!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('1676 羅默天文測速', '1676 Romer Io eclipse'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('伽利略提燈：反應太慢', 'Galileo: human delay'), x, 152, COL.dim, 20);
    T(c, fin(s, 1, 1.4, 0.5), L('羅默跨地球軌道直徑：', 'Across Earth orbit 2R:'), x, 208, COL.white, 20);
    T(c, fin(s, 1, 2.0, 0.5), '2R ≈ 3.0 × 10¹¹ m', x, 248, COL.teal, 21, 'center', true);
    T(c, fin(s, 1, 2.9, 0.5), L('延遲 Δt ≈ 22 min', 'Delay Δt ≈ 22 min'), x, 302, COL.coral, 21);
    P(c, fin(s, 1, 3.9, 0.5), 'c = 2R ÷ Δt ≈ 2.2×10⁸', x, 372, COL.yellow, 20, 'center', true);
    T(c, fin(s, 1, 4.8, 0.5), L('首度證明光速並非無限大', 'First proof c is finite!'), x, 446, COL.green, 20);
  }

  /* ═══════════ 第 2 步：1849 菲左旋轉齒輪地面測光速裝置（低速穿同縫＝亮） ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const cy = 264, xM0 = 132, xW = 258, xFar = 566;

    /* 光源（上方）→ 45° 半透半反鏡 → 齒輪縫隙 → 8.63 km 遠處平面鏡 → 折返進下方觀察眼 */
    W5.glow(c, xM0, 122, 22, COL.yellow, 0.9);
    W5.ball(c, xM0, 122, 9, COL.yellow);
    T(c, 1, L('光源', 'Lamp'), xM0 + 44, 122, COL.yellow, 20);

    /* 45° 半透鏡 */
    c.save(); c.strokeStyle = '#9ad8ee'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(xM0 - 22, cy - 22); c.lineTo(xM0 + 22, cy + 22); c.stroke(); c.restore();

    /* 旋轉齒輪（側視軸＋右下正面小視窗） */
    drawCogwheel(c, xW, cy + 66, 56, 76, 12, s.u * 0.5); /* 齒緣（rIn 56～rOut 76）正好在光束高度，光從齒縫穿過 */
    T(c, 1, L('N 齒旋轉齒輪', 'N-tooth wheel'), 452, 372, COL.teal, 21);

    /* 遠方平面鏡 */
    c.save(); c.strokeStyle = '#9ad8ee'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(xFar, cy - 58); c.lineTo(xFar, cy + 58); c.stroke(); c.restore();
    T(c, 1, L('遠鏡', 'Mirror'), xFar, cy - 76, COL.white, 20);

    /* 去程與回程光線（低轉速時順利從同一齒縫穿回！） */
    ON.ray(c, xM0, 134, xM0, cy, { col: COL.yellow, lw: 3.6, pulse: s.u });
    ON.ray(c, xM0, cy, xFar, cy - 6, { col: COL.yellow, lw: 3.6, pulse: s.u });
    ON.ray(c, xFar, cy + 6, xM0, cy + 6, { col: COL.green, lw: 3.6, pulse: s.u });
    ON.ray(c, xM0, cy + 6, xM0, 412, { col: COL.green, lw: 3.6, pulse: s.u });

    P(c, 1, L('觀察目鏡：看得到亮光 ★', 'Eyepiece: BRIGHT ★'), 142, 444, COL.green, 20);

    /* 距離標線 L = 8.63 km */
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(xW, 178); c.lineTo(xFar, 178);
    c.moveTo(xW, 170); c.lineTo(xW, 186); c.moveTo(xFar, 170); c.lineTo(xFar, 186); c.stroke(); c.restore();
    T(c, 1, 'L = 8.63 km  (Δt = 2L ÷ c)', (xW + xFar) / 2, 152, COL.yellow, 20, 'center', true);

    ON.titles(c, s.u, [
      [-1, 3.8, L('1849 菲左設計地面測速：光穿過齒輪齒縫，飛往 8.63 km 外的平面鏡再反射回來', '1849 Fizeau setup: light passes a cogwheel gap, travels 8.63 km to a mirror, and returns')],
      [4.0, 99, L('齒輪轉很慢時，光來回瞬間齒縫幾乎沒動，反射光順利穿回原齒縫，目鏡看到亮點！', 'At slow spin rates, the gap barely moves during 2L/c, so the return beam passes brightly!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('菲左齒輪測速裝置', 'Fizeau cogwheel'), x, 96, COL.yellow, 23);
    T(c, fin(s, 2, 0.5, 0.5), L('齒輪總齒數 N = 720', 'Teeth count N = 720'), x, 152, COL.teal, 21);
    T(c, fin(s, 2, 1.3, 0.5), L('N 齒＋N 縫 = 2N 等份', 'N teeth + N gaps = 2N'), x, 196, COL.white, 20);
    T(c, fin(s, 2, 2.2, 0.5), L('單趟距離 L = 8.63 km', 'One-way L = 8.63 km'), x, 250, COL.yellow, 20);
    T(c, fin(s, 2, 3.0, 0.5), L('光來回時間 Δt = 2L/c', 'Round trip Δt = 2L/c'), x, 298, COL.white, 21, 'center', true);
    P(c, fin(s, 2, 4.0, 0.5), L('低速：原齒縫穿回（亮）', 'Slow spin: passes gap'), x, 372, COL.green, 20);
    T(c, fin(s, 2, 4.9, 0.5), L('下一步加快轉速擋住它！', 'Next: spin faster!'), x, 444, COL.dim, 20);
  }

  /* ═══════════ 第 3 步：第一次遮光 f₁ → 轉過 1/(2N) 圈 → c = 4NLf₁ ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    /* 左側畫放大齒輪上緣切面（yPass = 212）與右側遠鏡 xFar = 574，同步動畫：一顆光球飛出去再回來剛好撞上移過來的齒牙！ */
    const wx = 204, wy = 342, rIn = 108, rOut = 144, nT = 10;
    const dA = TAU / (nT * 2); /* 半齒距角 = π / nT */
    /* 每 3.2 秒重播一次單顆光脈衝來回，齒輪在來回期間剛好轉過 dA（由縫對準頂端 → 齒對準頂端） */
    const cyc = (s.u % 3.4) / 2.6;
    const p = Math.min(1, cyc);
    /* p=0 時頂端 -π/2 對準「齒縫」(offset = dA)，p=1 時轉過 +dA 讓「齒牙」正好停在頂端 -π/2！ */
    const rot = -Math.PI / 2 - dA + p * dA;
    drawCogwheel(c, wx, wy, rIn, rOut, nT, rot, 'rgba(255,128,64,0.28)');

    const yBeam = wy - (rIn + rOut) / 2; /* 216，正好穿過齒冠高度 */
    const xFar = 568;
    c.save(); c.strokeStyle = '#9ad8ee'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(xFar, yBeam - 46); c.lineTo(xFar, yBeam + 46); c.stroke(); c.restore();
    T(c, 1, L('遠鏡', 'Mirror'), xFar, yBeam - 64, COL.white, 20);

    /* 光脈衝位置：0..0.5 向右去程，0.5..1.0 向左回程並在 x = wx 撞上齒牙擋死！ */
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.28)'; c.lineWidth = 2; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(56, yBeam); c.lineTo(xFar, yBeam); c.stroke(); c.restore();

    if (p < 0.5) {
      const q = p * 2, bx = wx + (xFar - wx) * q;
      ON.ray(c, 58, yBeam, bx, yBeam, { col: COL.yellow, lw: 4, mid: false });
      W5.glow(c, bx, yBeam, 18, COL.yellow, 0.95); W5.ball(c, bx, yBeam, 7, '#ffffff');
      T(c, 1, L('① 光從齒縫穿出飛向遠鏡', '1. Exits gap toward mirror'), 390, 126, COL.yellow, 21);
    } else if (p < 0.98) {
      const q = (p - 0.5) * 2, bx = xFar - (xFar - wx) * q;
      ON.ray(c, bx, yBeam, xFar, yBeam, { col: COL.teal, lw: 4, mid: false });
      W5.glow(c, bx, yBeam, 18, COL.teal, 0.95); W5.ball(c, bx, yBeam, 7, '#ffffff');
      T(c, 1, L('② 光折返途中，下一顆齒牙正轉過來…', '2. Returning as next tooth rotates in...'), 376, 126, COL.teal, 20);
    } else {
      W5.glow(c, wx + 8, yBeam, 28, COL.coral, 0.95);
      P(c, 1, L('③ 剛好撞上齒牙擋死 → 第一次全暗！', '3. Blocked by next tooth → 1st DARK!'), 330, 122, COL.coral, 20);
    }

    T(c, 1, L('來回期間剛好轉過「半個齒距 1/(2N) 圈」', 'Wheel turns 1/(2N) rev during 2L/c'), 316, 500, COL.yellow, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('慢慢加快轉速到每秒 f₁ 轉：光來回 2L/c 的時間內，相鄰齒牙剛好轉到原齒縫位置！', 'Raise spin rate to f₁ rev/s: during 2L/c, the adjacent tooth rotates right onto the gap!')],
      [4.0, 99, L('2L ÷ c ＝ 1 ÷ (2 N f₁) → 解出史上第一條地面光速公式 c ＝ 4 N L f₁！', 'Equating 2L ÷ c = 1 ÷ (2 N f₁) yields Fizeau\'s famous formula c = 4 N L f₁!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('第一次遮光推導', '1st eclipse formula'), x, 96, COL.yellow, 23);
    T(c, fin(s, 3, 0.4, 0.5), L('光來回時間：', 'Light round-trip:'), x, 148, COL.dim, 20);
    T(c, fin(s, 3, 0.9, 0.5), 'Δt = 2L ÷ c', x, 184, COL.yellow, 22, 'center', true);
    T(c, fin(s, 3, 1.8, 0.5), L('轉 1/(2N) 圈時間：', 'Time for 1/(2N) turn:'), x, 240, COL.dim, 20);
    T(c, fin(s, 3, 2.3, 0.5), 'Δt = 1 ÷ (2 N f₁)', x, 276, COL.teal, 22, 'center', true);
    P(c, fin(s, 3, 3.4, 0.5), 'c = 4 N L f₁', x, 354, COL.yellow, 26, 'center', true);
    T(c, fin(s, 3, 4.5, 0.5), L('菲左實測 f₁ ≈ 12.6 rps', 'Fizeau f₁ ≈ 12.6 rev/s'), x, 424, COL.white, 20);
    T(c, fin(s, 3, 4.9, 0.5), '→ c ≈ 3.13 × 10⁸ m/s', x, 458, COL.green, 20, 'center', true);
  }

  /* ═══════════ 第 4 步：繼續加速 → 亮暗交替週期（f₁ 暗、2f₁ 亮、3f₁ 暗） ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    /* 繪製目鏡亮度 I 對轉速倍數 (f / f₁) 的週期曲線，光點隨時間由 0 掃到 3.5 f₁ */
    const gx0 = 84, gx1 = 576, gy0 = 152, gy1 = 378;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.42)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(gx0, gy0 - 16); c.lineTo(gx0, gy1); c.lineTo(gx1 + 14, gy1); c.stroke(); c.restore();
    T(c, 1, L('目鏡亮度', 'Brightness'), gx0 + 8, gy0 - 34, COL.white, 20, 'left');
    T(c, 1, 'f / f₁', gx1, gy1 + 32, COL.white, 20, 'center', true);

    const maxR = 3.6;
    const X = r => gx0 + (r / maxR) * (gx1 - gx0);
    const Y = r => gy1 - Math.pow(Math.cos(r * Math.PI / 2), 2) * (gy1 - gy0);

    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3.6; c.beginPath();
    for (let i = 0; i <= 180; i++) {
      const r = (i / 180) * maxR;
      if (i === 0) c.moveTo(X(r), Y(r)); else c.lineTo(X(r), Y(r));
    }
    c.stroke(); c.restore();

    /* 標記 1f₁（暗）、2f₁（亮）、3f₁（暗） */
    [
      { r: 1, col: COL.coral, top: L('第1暗', '1st dark') },
      { r: 2, col: COL.green, top: L('再變亮', 'Bright!') },
      { r: 3, col: COL.coral, top: L('第2暗', '2nd dark') }
    ].forEach(m => {
      const px = X(m.r), py = Y(m.r);
      W5.ball(c, px, py, 6.5, m.col);
      T(c, 1, m.r + 'f₁', px, gy1 + 28, m.col, 21, 'center', true);
      T(c, 1, m.top, px, m.r === 2 ? py - 24 : gy1 + 58, m.col, 20);
    });

    const curR = W5.lerp(0.1, 3.3, W5.ease(ON.seg(s.u, 0.5, 6.5)));
    W5.glow(c, X(curR), Y(curR), 20, COL.yellow, 0.9);
    W5.ball(c, X(curR), Y(curR), 7.5, COL.yellow);

    P(c, 1, L('奇數倍 (2k−1)f₁ 撞齒變暗｜偶數倍 2kf₁ 穿縫變亮', 'Odd (2k−1)f₁ = DARK  |  Even 2kf₁ = BRIGHT'), 330, 492, COL.yellow, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('把齒輪轉速拉高到 2f₁ 時，光來回剛好轉過「1 個完整齒距」，從下一條齒縫穿回再度最亮！', 'At 2f₁, the wheel turns a full pitch (1/N rev), passing the next gap brightly!')],
      [4.0, 99, L('再加速到 3f₁ 又撞上第 2 顆齒牙變暗：第 k 次遮光轉速為 f_k ＝ (2k − 1) f₁！', 'At 3f₁ the second tooth blocks it again: the k-th eclipse occurs at f_k = (2k − 1) f₁!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('高轉速亮暗週期', 'Higher spin cycles'), x, 96, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), L('f = 1 f₁：轉 1/(2N) 圈', '1 f₁: 1/(2N) turn'), x, 154, COL.coral, 20);
    T(c, fin(s, 4, 0.9, 0.5), L('→ 撞第 1 顆齒（第 1 暗）', '→ 1st tooth (1st dark)'), x, 190, COL.coral, 20);
    T(c, fin(s, 4, 2.0, 0.5), L('f = 2 f₁：轉 2/(2N) 圈', '2 f₁: 1/N full pitch'), x, 248, COL.green, 20);
    T(c, fin(s, 4, 2.4, 0.5), L('→ 穿下一齒縫（最亮！）', '→ Next gap (bright!)'), x, 284, COL.green, 20);
    T(c, fin(s, 4, 3.5, 0.5), L('f = 3 f₁：撞第 2 顆齒', '3 f₁: 2nd tooth (dark)'), x, 342, COL.coral, 20);
    P(c, fin(s, 4, 4.4, 0.5), 'f_k = (2k − 1) c/(4NL)', x, 418, COL.yellow, 20, 'center', true);
  }

  /* ═══════════ 第 5 步：邁克生旋轉八面鏡（轉 1/8 圈 → c = 16 L f） ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const ox = 204, oy = 278, rOct = 68, xFar = 562;

    /* 旋轉正八邊形鏡（每週期剛好轉 1/8 圈 = 45°） */
    const p = Math.min(1, ((s.u % 3.4) / 2.6));
    const ang = p * (TAU / 8);
    c.save();
    c.translate(ox, oy); c.rotate(ang);
    c.fillStyle = 'rgba(77,210,255,0.22)'; c.strokeStyle = '#9ee8ff'; c.lineWidth = 3.4;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * (TAU / 8) + TAU / 16;
      const vx = Math.cos(a) * rOct, vy = Math.sin(a) * rOct;
      if (i === 0) c.moveTo(vx, vy); else c.lineTo(vx, vy);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
    c.restore();
    T(c, 1, L('旋轉八面鏡', '8-sided mirror'), ox, oy + 102, COL.teal, 21);

    /* 遠方山頭反射鏡（35.4 km） */
    c.save(); c.strokeStyle = '#9ad8ee'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(xFar, oy - 74); c.lineTo(xFar, oy + 74); c.stroke(); c.restore();
    T(c, 1, L('35 km 遠山凹面鏡', '35 km mountain mirror'), xFar - 72, oy - 96, COL.white, 20);

    /* 光源（左上）→ 八面鏡上斜面 → 遠山鏡 → 八面鏡下斜面 → 觀測望遠鏡（左下） */
    W5.glow(c, 74, 152, 18, COL.yellow, 0.9); W5.ball(c, 74, 152, 8, COL.yellow);
    T(c, 1, L('光源', 'Source'), 74, 122, COL.yellow, 20);

    const hitTop = { x: ox + 24, y: oy - 56 }, hitBot = { x: ox + 24, y: oy + 56 };
    ON.ray(c, 82, 158, hitTop.x, hitTop.y, { col: COL.yellow, lw: 3.6, pulse: s.u });
    ON.ray(c, hitTop.x, hitTop.y, xFar, oy - 22, { col: COL.yellow, lw: 3.6, pulse: s.u });
    ON.ray(c, xFar, oy + 22, hitBot.x, hitBot.y, { col: COL.teal, lw: 3.6, pulse: s.u });
    ON.ray(c, hitBot.x, hitBot.y, 88, 434, { col: COL.green, lw: 3.8, pulse: s.u });

    P(c, 1, L('觀測望遠鏡（轉 1/8 圈即對準！）', 'Telescope (aligned every 1/8 turn!)'), 234, 466, COL.green, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('1926 邁克生在兩座相距 35.4 km 的山頭間改用「旋轉八面鏡」，取代會擋掉一半光的齒輪', 'In 1926 Michelson used a spinning octagonal mirror across two mountains 35.4 km apart')],
      [4.0, 99, L('光來回 2L/c 時間內八面鏡恰轉 1/8 圈，下一面鏡片完美接棒送光入鏡 → c ＝ 16 L f！', 'Rotating 1/8 turn during 2L/c aligns the next mirror face cleanly → c = 16 L f!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('邁克生旋轉八面鏡', 'Michelson octagon'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('兩山距離 L ≈ 35.4 km', 'Baseline L ≈ 35.4 km'), x, 152, COL.white, 20);
    T(c, fin(s, 5, 1.3, 0.5), L('最少轉 1/8 圈重現亮像：', 'Min 1/8 turn to realign:'), x, 206, COL.teal, 20);
    T(c, fin(s, 5, 2.0, 0.5), '2L ÷ c = 1 ÷ (8 f₁)', x, 250, COL.white, 22, 'center', true);
    P(c, fin(s, 5, 3.0, 0.5), 'c = 16 L f₁', x, 322, COL.yellow, 26, 'center', true);
    T(c, fin(s, 5, 4.1, 0.5), L('正 M 面鏡：c = 2 M L f₁', 'M-gon: c = 2 M L f₁'), x, 396, COL.green, 20, 'center', true);
    T(c, fin(s, 5, 4.9, 0.5), L('測出 299,796 km/s 極準！', 'Measured 299,796 km/s!'), x, 456, COL.dim, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('ospeed', {
    canvas: 'cvs-ospeed',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
