/* ==================================================================
   waves_5_doppler_1214_v1.js ｜ waves_5 分頁 5「★ 資優高中｜都卜勒效應與超音速馬赫錐」
   5 步：1 波前壓縮與拉長　2 ★ 波源動改波長　3 ★ 觀察者改相對速　4 ★ 通式與吹風陷阱　5 超音速馬赫錐音爆
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;

  function drawReceiver(c, x, y, col, label, vArrowDx) {
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.9)'; c.strokeStyle = col; c.lineWidth = 2.8;
    c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); c.stroke();
    W5.ball(c, x, y, 4.5, col);
    if (vArrowDx) {
      const sgn = vArrowDx > 0 ? 1 : -1;
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x + sgn * 15, y); c.lineTo(x + vArrowDx, y); c.stroke();
      c.beginPath();
      c.moveTo(x + vArrowDx + sgn * 5, y);
      c.lineTo(x + vArrowDx - sgn * 5, y - 5);
      c.lineTo(x + vArrowDx - sgn * 5, y + 5);
      c.closePath(); c.fill();
    }
    c.restore();
    if (label) T(c, 1, label, x, y + 28, col, 18.5, 'center', false, 150);
  }

  function drawSirenCar(c, x, y, col) {
    c.save();
    W5.rr(c, x - 20, y - 11, 40, 22, 6);
    c.fillStyle = '#f6f3ea'; c.fill();
    c.strokeStyle = col || WH.C.red; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = WH.C.red;
    c.fillRect(x - 6, y - 3, 12, 5);
    c.fillRect(x - 2.5, y - 6.5, 5, 12);
    W5.glow(c, x, y - 14, 14, WH.C.red, 0.45);
    W5.ball(c, x, y - 13, 4.2, WH.C.red);
    c.restore();
  }

  function drawJet(c, xNose, y) {
    c.save();
    c.fillStyle = COL.yellow; c.strokeStyle = '#11261f'; c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(xNose, y);
    c.lineTo(xNose - 28, y - 8);
    c.lineTo(xNose - 40, y - 18);
    c.lineTo(xNose - 44, y - 6);
    c.lineTo(xNose - 44, y + 6);
    c.lineTo(xNose - 40, y + 18);
    c.lineTo(xNose - 28, y + 8);
    c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  function emitWavefronts(c, box, xStart, cy, vWave, vSrc, T0, tNow, col, vWind) {
    vWind = vWind || 0;
    c.save();
    W5.rr(c, box.x, box.y, box.w, box.h, 12); c.clip();
    const kMax = Math.floor(tNow / T0);
    for (let k = Math.max(0, kMax - 9); k <= kMax; k++) {
      const te = k * T0, dt = tNow - te;
      if (dt <= 0.01) continue;
      const r = vWave * dt;
      const xc = xStart + vSrc * te + vWind * dt;
      if (r > 520) continue;
      c.strokeStyle = col || 'rgba(77,210,255,0.72)';
      c.lineWidth = 2.2;
      c.beginPath(); c.arc(xc, cy, r, 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* ═══════════ 第 1 步：靜止波源同心圓 vs 移動救護車波前前密後疏 ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    const B1 = { x: 28, y: 76, w: 582, h: 204 };
    const B2 = { x: 28, y: 298, w: 582, h: 210 };
    const vW = 48, T0 = 0.85, tSim = 2.6 + (s.u % 5.1);

    c.save(); c.fillStyle = 'rgba(255,255,255,0.03)'; W5.rr(c, B1.x, B1.y, B1.w, B1.h, 12); c.fill(); c.restore();
    emitWavefronts(c, B1, 318, 180, vW, 0, T0, tSim, 'rgba(77,210,255,0.62)');
    drawSirenCar(c, 318, 180, COL.teal);
    drawReceiver(c, 84, 180, COL.teal, 'f = f₀');
    drawReceiver(c, 552, 180, COL.teal, 'f = f₀');
    T(c, 1, L('靜止波源（v_S ＝ 0）：同心圓波前，前後波長皆 λ₀', 'Stationary source: concentric fronts, equal λ₀'), 318, 96, COL.white, 18.5, 'center', false, 540);

    c.save(); c.fillStyle = 'rgba(255,255,255,0.03)'; W5.rr(c, B2.x, B2.y, B2.w, B2.h, 12); c.fill(); c.restore();
    const vS = 0.45 * vW, xStart = 210;
    const tCar = 2.4 + ((s.u * 0.75) % 4.4);
    emitWavefronts(c, B2, xStart, 404, vW, vS, T0, tCar, 'rgba(255,224,102,0.72)');
    drawSirenCar(c, xStart + vS * tCar, 404, WH.C.red);
    drawReceiver(c, 84, 404, COL.coral, L('低音 f′ < f₀', 'Low f\' < f₀'));
    drawReceiver(c, 552, 404, COL.green, L('高音 f′ > f₀', 'High f\' > f₀'));
    T(c, 1, L('向右移動（v_S →）：前方波前擠密 λ′＜λ₀、後方拉疏 λ′＞λ₀', 'Moving right: front compressed (high pitch), rear stretched (low)'), 318, 318, COL.yellow, 18.5, 'center', false, 555);

    WH.titles(c, s.u, [
      [-1, 3.8, L('救護車向右開時，空氣中的聲速 v 完全沒變，但車子一邊開一邊追著前方剛發出的波前！', 'Air sound speed v stays fixed, yet the moving siren chases its own forward wavefronts!')],
      [4.0, 99, L('前方波長被壓短使頻率變高（音調尖），車子擦身而過後改收後方拉長的波，音調瞬間驟降！', 'Forward λ shrinks (higher pitch); once it passes you, stretched rear λ drops the pitch abruptly!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('都卜勒定性核心', 'Qualitative Core'), x, 96, COL.yellow, 22);
    T(c, fin(s, 1, 0.5, 0.5), L('空氣聲速 v 保持不變！', 'Sound speed v UNCHANGED!'), x, 154, COL.teal, 20);
    T(c, fin(s, 1, 1.3, 0.5), L('迎面接近：λ′ 變短 ⇒ f′ 變高', 'Approaching: λ\' ↓ ⇒ f\' ↑'), x, 214, COL.green, 19.5);
    T(c, fin(s, 1, 2.1, 0.5), L('背向遠離：λ′ 變長 ⇒ f′ 變低', 'Receding: λ\' ↑ ⇒ f\' ↓'), x, 260, COL.coral, 19.5);
    T(c, fin(s, 1, 3.1, 0.5), L('易錯題：等速接近過程中', 'Trap: constant-speed approach'), x, 328, COL.yellow, 19.5);
    P(c, fin(s, 1, 3.8, 0.5), L('高音調維持定值（非越來越高）', 'keeps a CONSTANT high pitch!'), x, 382, COL.green, 19);
  }

  /* ═══════════ 第 2 步：★ 資優高中 波源運動幾何推導（直式分式） ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    const xA = 206, cy = 274, R = 216;
    const prog = Math.min(1, 0.25 + s.u * 0.22);
    const rNow = R * prog;
    const xCar = xA + 0.5 * rNow;

    c.save();
    c.strokeStyle = 'rgba(77,210,255,0.35)'; c.setLineDash([5, 5]); c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(xA, 114); c.lineTo(xA, 450); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = COL.teal; c.lineWidth = 3.2;
    c.beginPath(); c.arc(xA, cy, rNow, 0, TAU); c.stroke();
    W5.ball(c, xA, cy, 5, COL.teal);
    c.restore();

    drawSirenCar(c, xCar, cy, WH.C.red);
    drawReceiver(c, 558, cy, COL.green, L('靜止觀察者', 'Observer (0)'));

    if (prog > 0.92) {
      const xEdge = xA + R;
      WH.dimH(c, xA, xEdge, 124, L('前一圈跑 vT₀ ＝ λ₀', 'Wave ran vT₀ = λ₀'), COL.teal, 18.5);
      WH.dimH(c, xA, xCar, 420, L('車追 v_S·T₀', 'Car v_S·T₀'), COL.coral, 18.5);
      WH.dimH(c, xCar, xEdge, 420, L('新波長 λ′', 'New λ\''), COL.yellow, 19.5);
      T(c, 1, L('例 v_S ＝ 170 m/s（半倍聲速）⇒ 波長縮半 ⇒ f′ ＝ 2.0 f₀！', 'At v_S = 170 m/s (half Mach): λ\' halves ⇒ f\' = 2.0 f₀!'), 320, 484, COL.green, 18.5, 'center', false, 560);
    }

    WH.titles(c, s.u, [
      [-1, 3.8, L('★ 資優推導①（波源接近）：經過一個週期 T₀，前一圈波跑了 vT₀，車子也往前追了 v_S·T₀！', '★ Gifted 1 (Moving source): in one period T₀, the wave runs vT₀ while the car chases v_S·T₀!')],
      [4.0, 99, L('兩圈波前之間的真實空氣波長縮成 (v − v_S)T₀，波源速率 v_S 出現在接收頻率的「分母」！', 'Air wavelength shrinks to (v − v_S)T₀, putting source speed v_S in the DENOMINATOR!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('★ 波源動（改真實波長）', '★ Source Moves (λ\' shifts)'), x, 92, COL.coral, 21);
    E(c, fin(s, 2, 0.5, 0.5), ['λ′ = (v − v_S) T₀ = ', { f: ['v − v_S', 'f₀'] }], x, 160, COL.teal, 19);
    E(c, fin(s, 2, 2.0, 0.5), ['f′ = ', { f: ['v', 'λ′'] }, ' = f₀ ', { f: ['v', 'v − v_S'] }], x, 248, COL.yellow, 20, { pill: true });
    T(c, fin(s, 2, 3.1, 0.5), L('波源以 170 m/s 接近：', 'Source approaches at 170:'), x, 322, COL.white, 19.5);
    E(c, fin(s, 2, 3.7, 0.5), ['f′ = f₀ ', { f: ['340', '170'] }, ' = 2.0 f₀'], x, 386, COL.green, 19.5, { pill: true });
    T(c, fin(s, 2, 4.4, 0.5), L('（遠離則分母改 v ＋ v_S）', '(Receding: bottom v + v_S)'), x, 456, COL.dim, 18.5);
  }

  /* ═══════════ 第 3 步：★ 資優高中 觀察者運動（直式分式） ═══════════ */
  function step3(c, s) {
    WH.panels(c, true);
    const B = { x: 28, y: 80, w: 582, h: 334 };
    const cx = 186, cy = 252, vW = 54, T0 = 1.05;
    emitWavefronts(c, B, cx, cy, vW, 0, T0, 5.5 + (s.u % 4.2), 'rgba(77,210,255,0.65)');
    drawSirenCar(c, cx, cy, COL.teal);

    const xObs = 540 - Math.min(240, (s.u % 6.2) * 38);
    drawReceiver(c, xObs, cy, COL.yellow, L('觀察者 v_O ←', 'Observer ← v_O'), -44);
    WH.dimH(c, cx + vW * T0, cx + 2 * vW * T0, 118, [L('空氣波長 λ₀ = ', 'Air λ₀ = '), { f: ['v', 'f₀'] }, L(' 不變', ' fixed')], COL.teal, 17.5);

    c.save();
    c.fillStyle = 'rgba(255,128,64,0.12)'; W5.rr(c, 34, 426, 570, 78, 10); c.fill();
    c.strokeStyle = 'rgba(255,128,64,0.5)'; c.lineWidth = 1.8; c.stroke();
    c.restore();
    T(c, 1, L('不對稱鐵證（同樣以半倍聲速 170 m/s 接近）：', 'Asymmetry proof (both approaching at 170 m/s):'), 319, 448, COL.yellow, 19, 'center', false, 548);
    T(c, 1, L('波源動 f′ ＝ 2.0 f₀　≠　觀察者動 f′ ＝ 1.5 f₀！', 'Moving source: 2.0 f₀  ≠  Moving observer: 1.5 f₀!'), 319, 482, COL.green, 20.5, 'center', false, 548);

    WH.titles(c, s.u, [
      [-1, 3.8, L('★ 資優推導②（觀察者接近）：波源沒動，空氣裡的波長 λ₀ 一點都沒被壓縮！', '★ Gifted 2 (Moving observer): source is still, so air wavelength λ₀ never changes!')],
      [4.0, 99, L('觀察者迎著波前衝過去，相對撞波速率變成 v ＋ v_O，觀察者速率出現在「分子」！', 'Running into waves raises relative speed to v + v_O, putting v_O in the NUMERATOR!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('★ 觀察者動（改相對速）', '★ Observer Moves (v_rel)'), x, 92, COL.yellow, 21);
    E(c, fin(s, 3, 0.5, 0.5), [L('空氣波長 λ₀ = ', 'Air λ₀ = '), { f: ['v', 'f₀'] }], x, 150, COL.teal, 19.5);
    T(c, fin(s, 3, 1.2, 0.5), L('相對波速：v_相 ＝ v ＋ v_O', 'Relative speed: v + v_O'), x, 202, COL.white, 19.5);
    E(c, fin(s, 3, 2.1, 0.5), ['f′ = f₀ ', { f: ['v + v_O', 'v'] }], x, 270, COL.yellow, 20.5, { pill: true });
    T(c, fin(s, 3, 3.1, 0.5), L('觀察者以 170 m/s 接近：', 'Observer approaches at 170:'), x, 336, COL.white, 19.5);
    E(c, fin(s, 3, 3.7, 0.5), ['f′ = f₀ ', { f: ['510', '340'] }, ' = 1.5 f₀'], x, 396, COL.green, 19.5, { pill: true });
    T(c, fin(s, 3, 4.3, 0.5), L('（遠離則分子改 v − v_O）', '(Receding: top v − v_O)'), x, 460, COL.dim, 18.5);
  }

  /* ═══════════ 第 4 步：★ 資優高中 都卜勒一般通式 ＋ 靜止吹風陷阱（直式分式） ═══════════ */
  function step4(c, s) {
    WH.panels(c, true);
    const B1 = { x: 28, y: 76, w: 582, h: 202 };
    const B2 = { x: 28, y: 294, w: 582, h: 214 };

    c.save(); c.fillStyle = 'rgba(255,255,255,0.03)'; W5.rr(c, B1.x, B1.y, B1.w, B1.h, 12); c.fill(); c.restore();
    T(c, 1, L('兩者皆動通式：接近令音調變高（分子＋、分母−）', 'Both moving: approaching raises f\' (top +, bottom −)'), 318, 98, COL.yellow, 19, 'center', false, 555);
    drawSirenCar(c, 134, 178, WH.C.red);
    c.save(); c.strokeStyle = COL.coral; c.fillStyle = COL.coral; c.lineWidth = 3;
    c.beginPath(); c.moveTo(162, 178); c.lineTo(208, 178); c.stroke();
    c.beginPath(); c.moveTo(214, 178); c.lineTo(204, 173); c.lineTo(204, 183); c.closePath(); c.fill();
    c.restore();
    T(c, 1, 'v_S →', 186, 152, COL.coral, 19, 'center', true, 80);
    drawReceiver(c, 504, 178, COL.green, '', -48);
    T(c, 1, '← v_O', 474, 152, COL.green, 19, 'center', true, 80);
    E(c, 1, ['f′ = f₀ · ', { f: ['v ± v_O', 'v ∓ v_S'] }], 332, 224, COL.yellow, 20.5, { pill: true, maxW: 320 });

    c.save(); c.fillStyle = 'rgba(77,210,255,0.05)'; W5.rr(c, B2.x, B2.y, B2.w, B2.h, 12); c.fill(); c.restore();
    emitWavefronts(c, B2, 196, 404, 44, 0, 0.9, 3.2 + (s.u % 4.5), 'rgba(77,210,255,0.55)', 18);
    drawSirenCar(c, 196, 404, COL.teal);
    drawReceiver(c, 512, 404, COL.yellow, L('靜止 v_O＝0', 'Still v_O=0'));
    T(c, 1, L('★ 吹風陷阱：車與人都靜止，順風 v_風 向右吹 →', '★ Wind Trap: both still, steady wind v_w blows right →'), 318, 316, COL.teal, 19, 'center', false, 555);
    P(c, 1, L('分子與分母同為 (v＋v_風) 約分抵消 ⇒ f′ ＝ f₀！', 'Top & bottom both equal (v + v_w) ⇒ f\' = f₀!'), 318, 484, COL.green, 19, 540);

    WH.titles(c, s.u, [
      [-1, 3.8, L('★ 把兩步合起來就是萬用分式：互相接近讓音調變高（分子加、分母減），遠離則相反！', '★ Combine both steps: approaching raises f\' (add on top, subtract below); receding reverses!')],
      [4.0, 99, L('注意科學班最愛考的陷阱：若波源與觀察者都靜止，吹順風或逆風「完全不會改變音調 f₀」！', 'Watch the classic exam trap: if source and observer are both still, steady wind NEVER shifts pitch!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('★ 萬用通式與兩大特例', '★ General Law & Traps'), x, 92, COL.yellow, 21.5);
    E(c, fin(s, 4, 0.4, 0.5), ['f′ = f₀ · ', { f: ['v ± v_O', 'v ∓ v_S'] }], x, 162, COL.yellow, 20, { pill: true });
    T(c, fin(s, 4, 1.2, 0.5), L('接近：上＋下−｜遠離：上−下＋', 'Near: +/− | Far: −/+'), x, 224, COL.white, 19);
    T(c, fin(s, 4, 2.2, 0.5), L('特例① 同向同速追逐：', 'Case 1: same velocity chase'), x, 274, COL.teal, 19.5);
    E(c, fin(s, 4, 2.7, 0.5), [{ f: ['v − u', 'v − u'] }, ' = 1 ⇒ f′ = f₀'], x, 326, COL.green, 19);
    T(c, fin(s, 4, 3.6, 0.5), L('特例② 兩者靜止＋吹定風：', 'Case 2: both still + wind'), x, 386, COL.coral, 19.5);
    P(c, fin(s, 4, 4.1, 0.5), 'f′ = f₀（音調不變！）', x, 438, COL.green, 20);
  }

  /* ═══════════ 第 5 步：超音速飛行與馬赫錐（直式分式 sin θ = v / v_S = 1 / M） ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    const B = { x: 28, y: 78, w: 582, h: 428 };
    c.save(); c.fillStyle = '#0b1e19'; W5.rr(c, B.x, B.y, B.w, B.h, 12); c.fill(); c.restore();

    const M = 2.0, vW = 36, vS = M * vW, cy = 292;
    const xStart = 88, tSim = 3.2 + Math.min(s.u * 0.42, 3.0);
    const xNose = xStart + vS * tSim;
    const sinTh = 1 / M, cosTh = Math.sqrt(1 - sinTh * sinTh);

    c.save(); W5.rr(c, B.x, B.y, B.w, B.h, 12); c.clip();
    const nC = 7;
    for (let i = 1; i <= nC; i++) {
      const dt = (i / nC) * 4.8;
      const xc = xNose - vS * dt, r = vW * dt;
      if (xc < B.x - 100) continue;
      c.strokeStyle = i === 5 ? 'rgba(77,210,255,0.88)' : 'rgba(77,210,255,0.38)';
      c.lineWidth = i === 5 ? 2.6 : 1.7;
      c.beginPath(); c.arc(xc, cy, r, 0, TAU); c.stroke();
    }

    const coneLen = 490;
    c.strokeStyle = COL.coral; c.lineWidth = 3.8;
    [-1, 1].forEach(sgn => {
      c.beginPath();
      c.moveTo(xNose, cy);
      c.lineTo(xNose - coneLen * cosTh, cy + sgn * coneLen * sinTh);
      c.stroke();
    });

    const dtDemo = (5 / nC) * 4.8;
    const xCenter = xNose - vS * dtDemo, D = vS * dtDemo;
    const xTan = xNose - D * cosTh * cosTh, yTan = cy - D * cosTh * sinTh;
    c.strokeStyle = 'rgba(246,243,234,0.38)'; c.setLineDash([5, 5]); c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(B.x + 16, cy); c.lineTo(xNose, cy); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = COL.yellow; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(xCenter, cy); c.lineTo(xTan, yTan); c.stroke();
    W5.ball(c, xCenter, cy, 4.8, COL.teal);
    W5.ball(c, xTan, yTan, 4.8, COL.yellow);

    c.strokeStyle = COL.green; c.lineWidth = 2.4;
    c.beginPath(); c.arc(xNose, cy, 74, Math.PI, Math.PI + Math.PI / 6); c.stroke();
    T(c, 1, 'θ = 30°', xNose - 104, cy - 22, COL.green, 19, 'right', true, 90);
    T(c, 1, 'v·t', (xCenter + xTan) / 2 - 14, (cy + yTan) / 2 - 6, COL.yellow, 19, 'right', true, 64);
    T(c, 1, 'v_S · t', (xCenter + xNose) / 2, cy + 24, COL.white, 19, 'center', true, 90);

    drawJet(c, xNose, cy);
    c.restore();

    T(c, 1, L('2.0 馬赫超音速（v_S ＝ 2v）：震波圓錐包絡面產生「音爆」！', 'Mach 2.0 flight (v_S = 2v): shock-cone envelope creates a Sonic Boom!'), 319, 102, COL.coral, 18.5, 'center', false, 560);

    WH.titles(c, s.u, [
      [-1, 3.8, L('當戰鬥機飛得比聲速還快（v_S ＞ v，馬赫數 M ＞ 1），所有發出的聲波全被甩在機鼻後方！', 'When a jet flies faster than sound (v_S > v, Mach M > 1), it outruns every wave it emits!')],
      [4.0, 99, L('無數波前在圓錐切面上重疊成劇烈震波（馬赫錐），掃過地面即聽見轟然巨響的「音爆」！', 'Wavefronts pile up constructively along the Mach cone as a thunderous sonic boom!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('超音速馬赫錐與音爆', 'Mach Cone & Sonic Boom'), x, 92, COL.yellow, 22);
    E(c, fin(s, 5, 0.5, 0.5), [L('馬赫數 M = ', 'Mach M = '), { f: ['v_S', 'v'] }, ' > 1'], x, 152, COL.white, 19.5);
    T(c, fin(s, 5, 1.3, 0.5), L('直角三角形切線幾何：', 'Right-triangle tangent:'), x, 208, COL.teal, 19.5);
    E(c, fin(s, 5, 2.0, 0.5), ['sin θ = ', { f: ['v', 'v_S'] }, ' = ', { f: ['1', 'M'] }], x, 272, COL.yellow, 20.5, { pill: true });
    E(c, fin(s, 5, 3.0, 0.5), ['M = 2 ⇒ sin θ = ', { f: ['1', '2'] }], x, 348, COL.green, 19.5);
    T(c, fin(s, 5, 3.6, 0.5), L('⇒ 半頂角 θ ＝ 30°', '⇒ Half-angle θ = 30°'), x, 398, COL.green, 20);
    T(c, fin(s, 5, 4.3, 0.5), L('飛越快 ⇒ 馬赫錐越尖窄！', 'Faster jet ⇒ narrower cone!'), x, 448, COL.coral, 19.5);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wdop', {
    canvas: 'cvs-wdop',
    steps: [9, 9, 9, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
