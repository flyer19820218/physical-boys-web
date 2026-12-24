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

  /* ═══════════ 第 5 步（18 秒慢動作詳解）：超音速波前能量重疊、馬赫錐震波牆掃過地面與「音爆」 ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    const B = { x: 28, y: 76, w: 582, h: 432 };
    c.save(); c.fillStyle = '#091a15'; W5.rr(c, B.x, B.y, B.w, B.h, 12); c.fill(); c.restore();

    /* 慢動作分解（總長 18 s）：
       2.0 馬赫（v_S = 2v ⇒ sin θ = 1/2 ⇒ θ = 30°），放慢播放速率讓學生看清每一圈波前發射與邊緣重疊！
       vW = 17.5 px/s，vS = 35 px/s；tSim 由 0.4 s 緩慢推進至 14.8 s（xNose: 70 → 574） */
    const M = 2.0, vW = 17.5, vS = M * vW;
    const ySkyTop = 112, cy = 232, yGround = 368, xObs = 246, yObs = 356;
    const xStart = 56, dtEmit = 0.40;
    const tSim = 0.4 + Math.min(s.u * 0.92, 14.4);
    const xNose = xStart + vS * tSim;
    const sinTh = 1 / M, cosTh = Math.sqrt(1 - sinTh * sinTh), tanTh = sinTh / cosTh;

    /* 下方 30° 震波牆掃到觀察者高度 yObs 的水平位置 xHit */
    const dyObs = yObs - cy;            /* 124 px ⇒ dyObs / tan30° ≈ 214.8 px */
    const xHit = xNose - dyObs / tanTh; /* 約在 tSim ≈ 11.57 s (s.u ≈ 12.1 s) 撞上 xObs = 246！ */
    const boomDt = (xHit - xObs) / vS;
    const hasBoomed = boomDt >= 0;

    /* 舞台頂端專屬階段說明列（y = 76..112，與波前圓錐完全分區不重疊） */
    c.save();
    W5.rr(c, B.x, B.y, B.w, B.h, 12); c.clip();
    c.fillStyle = 'rgba(17, 42, 34, 0.92)';
    c.fillRect(B.x, B.y, B.w, ySkyTop - B.y);
    c.strokeStyle = 'rgba(163, 184, 176, 0.28)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(B.x, ySkyTop); c.lineTo(B.x + B.w, ySkyTop); c.stroke();
    let stageTxt, stageCol;
    if (s.u < 3.8) {
      stageTxt = L('慢動作 ×0.5｜① 飛機比聲速快，發出的聲波全被甩在後方', 'Slow-mo ×0.5 | 1. Jet outruns every sound wave it emits');
      stageCol = COL.teal;
    } else if (s.u < 9.5) {
      stageTxt = L('慢動作 ×0.5｜② 幾十圈波峰在切線重疊 ⇒ 聚成高壓震波牆', 'Slow-mo ×0.5 | 2. Dozens of crests pile up into a shock wall');
      stageCol = COL.yellow;
    } else if (!hasBoomed) {
      stageTxt = L('慢動作 ×0.5｜③ 飛過頭頂仍無聲，等斜後方震波牆掃向地面', 'Slow-mo ×0.5 | 3. Silent overhead — waiting for slanted shock wall');
      stageCol = COL.yellow;
    } else {
      stageTxt = L('慢動作 ×0.5｜④ 重疊震波牆掃過耳膜 ⇒ 能量同時釋放炸出音爆！', 'Slow-mo ×0.5 | 4. Stacked shock wall sweeps ear ⇒ SONIC BOOM!');
      stageCol = COL.coral;
    }
    T(c, 1, stageTxt, B.x + B.w / 2, 95, stageCol, 18, 'center', false, 556);
    c.restore();

    /* 天空與地面模擬視窗（y = 112..380） */
    c.save();
    c.beginPath(); c.rect(B.x, ySkyTop, B.w, 380 - ySkyTop); c.clip();

    /* 地面層 */
    c.fillStyle = 'rgba(51, 204, 153, 0.08)';
    c.fillRect(B.x, yGround, B.w, 380 - yGround);
    c.strokeStyle = 'rgba(163, 184, 176, 0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(B.x, yGround); c.lineTo(B.x + B.w, yGround); c.stroke();

    /* 觀察者正上方頭頂參考虛線（凸顯飛機過頭頂時仍無聲） */
    if (xNose >= xObs - 24 && !hasBoomed) {
      c.strokeStyle = 'rgba(255, 224, 102, 0.25)'; c.setLineDash([4, 4]); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(xObs, cy + 12); c.lineTo(xObs, yObs - 14); c.stroke();
      c.setLineDash([]);
    }

    /* 飛行軌跡虛線 */
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.setLineDash([5, 5]); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(B.x + 12, cy); c.lineTo(Math.min(B.x + B.w - 10, xNose), cy); c.stroke();
    c.setLineDash([]);

    /* 1. 逐圈繪製留在原發射位置向外擴張的球面波，並收集上下切線重疊點 */
    const kMax = Math.floor(tSim / dtEmit);
    const tanPtsUp = [], tanPtsDn = [];
    for (let k = Math.max(0, kMax - 34); k <= kMax; k++) {
      const te = k * dtEmit, dt = tSim - te;
      if (dt <= 0.02) continue;
      const xc = xStart + vS * te, r = vW * dt;
      if (xc + r < B.x - 10) continue;

      if (xc >= B.x + 8 && k % 2 === 0) {
        c.fillStyle = 'rgba(77,210,255,0.38)';
        c.beginPath(); c.arc(xc, cy, 2.2, 0, TAU); c.fill();
      }

      const fade = Math.max(0.18, Math.min(0.64, 0.68 - dt * 0.032));
      c.strokeStyle = 'rgba(77, 210, 255, ' + fade.toFixed(3) + ')';
      c.lineWidth = 1.85;
      c.beginPath(); c.arc(xc, cy, r, 0, TAU); c.stroke();

      const D = vS * dt;
      const xt = xNose - D * cosTh * cosTh;
      const ytUp = cy - D * cosTh * sinTh;
      const ytDn = cy + D * cosTh * sinTh;
      if (xt >= B.x - 8 && xt <= xNose - 4) {
        if (ytUp >= ySkyTop - 2) tanPtsUp.push([xt, ytUp]);
        if (ytDn <= yGround + 4) tanPtsDn.push([xt, ytDn]);
      }
    }

    /* 2. 馬赫錐「多波前能量重疊震波牆」（隨圓圈累積逐漸發光成形） */
    const coneBuild = WH.seg(tSim, 1.3, 3.0);
    const coneLen = Math.min(540, vS * tSim * cosTh);
    if (coneLen > 14 && coneBuild > 0.02) {
      [-1, 1].forEach(sgn => {
        let len = coneLen;
        if (sgn > 0 && coneLen * sinTh > (yGround - cy)) len = (yGround - cy) / sinTh;
        const xEnd = xNose - len * cosTh, yEnd = cy + sgn * len * sinTh;

        c.save(); c.globalAlpha *= coneBuild; c.lineCap = 'round';
        c.strokeStyle = 'rgba(255, 96, 42, 0.30)'; c.lineWidth = 15;
        c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xEnd, yEnd); c.stroke();
        c.strokeStyle = 'rgba(255, 172, 68, 0.76)'; c.lineWidth = 6.5;
        c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xEnd, yEnd); c.stroke();
        c.strokeStyle = '#fff5b8'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(xNose, cy); c.lineTo(xEnd, yEnd); c.stroke();
        c.restore();
      });

      /* 每一圈波前在切線上的能量重疊亮點 */
      c.save(); c.globalAlpha *= coneBuild;
      c.fillStyle = '#ffe875';
      tanPtsUp.forEach(p => { c.beginPath(); c.arc(p[0], p[1], 3.1, 0, TAU); c.fill(); });
      tanPtsDn.forEach(p => { c.beginPath(); c.arc(p[0], p[1], 3.2, 0, TAU); c.fill(); });
      c.restore();
    }

    /* 3. 右上方錐外無聲空白區引線標註：直接指著切線重疊點（s.u = 2.6..9.2 時右上方完全無波前，零重疊！） */
    const noteOverlapA = WH.win(s.u, 2.6, 9.2, 0.5);
    if (noteOverlapA > 0.02 && tanPtsUp.length > 2) {
      const tp = tanPtsUp[Math.max(0, Math.floor(tanPtsUp.length * 0.45))];
      c.save(); c.globalAlpha *= noteOverlapA;
      c.strokeStyle = COL.yellow; c.lineWidth = 2.2; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(264, 140); c.lineTo(tp[0] + 5, tp[1] - 2); c.stroke();
      c.restore();
      W5.ball(c, tp[0], tp[1], 4.8 * noteOverlapA + 0.5, COL.yellow);
      T(c, noteOverlapA, L('波峰在此切齊相加（能量重疊！）', 'Crests align & add up (focused energy!)'), 272, 140, COL.yellow, 17.5, 'left', false, 326);
    }

    /* 4. 上半部直角三角形幾何 sin θ = vt / (v_S t)（後半段 9.6 s 起穩定顯示，不與引線重疊） */
    const gAlpha = WH.seg(s.u, 9.6, 10.6);
    if (gAlpha > 0.02 && xNose > 380) {
      const Dref = 156, xC = xNose - Dref;
      const xT = xNose - Dref * cosTh * cosTh, yT = cy - Dref * cosTh * sinTh;
      c.save(); c.globalAlpha *= gAlpha;
      c.strokeStyle = COL.green; c.lineWidth = 2.6;
      c.beginPath(); c.arc(xNose, cy, 66, Math.PI, Math.PI + Math.PI / 6); c.stroke();
      c.strokeStyle = COL.yellow; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(xC, cy); c.lineTo(xT, yT); c.stroke();
      W5.ball(c, xC, cy, 4.5, COL.teal);
      W5.ball(c, xT, yT, 4.8, COL.yellow);
      c.restore();
      T(c, gAlpha, 'θ=30°', xNose - 72, cy - 17, COL.green, 17.5, 'right', true, 76);
      T(c, gAlpha, 'v·t', (xC + xT) / 2 - 10, (cy + yT) / 2 - 6, COL.yellow, 18, 'right', true, 56);
      T(c, gAlpha, 'v_S·t', (xC + xNose) / 2, cy + 20, COL.white, 17.5, 'center', true, 76);
    }

    /* 5. 地面觀察者：清楚對照「飛機過頭頂仍無聲」→「重疊震波牆掃過炸出音爆！」 */
    if (hasBoomed) {
      const blastR = Math.min(70, 12 + boomDt * 56);
      const blastA = Math.max(0.25, 1 - boomDt * 0.32);
      W5.glow(c, xObs, yObs, 54, COL.coral, 0.55 * blastA + 0.2);
      c.save();
      c.strokeStyle = 'rgba(255, 224, 102, ' + blastA.toFixed(3) + ')';
      c.lineWidth = 3.6;
      c.beginPath(); c.arc(xObs, yObs, blastR, Math.PI, TAU); c.stroke();
      c.restore();
    }
    drawReceiver(c, xObs, yObs, hasBoomed ? COL.yellow : COL.teal, '');

    if (!hasBoomed) {
      const overhead = xNose >= xObs - 6;
      T(c, 1,
        overhead
          ? L('飛機已過正頭頂，震波牆還在後方（仍無聲！）', 'Jet passed overhead — shock wall still behind (silent!)')
          : L('地面觀察者（馬赫錐外：無聲靜默區）', 'Ground observer (outside cone: silent zone)'),
        xObs + 18, yObs - 12, overhead ? COL.yellow : COL.dim, 17.5, 'left', false, 338);
    } else {
      /* 置於 xHit_max (≈359) 右側空白無波區 x=368..602，絕不壓住下方馬赫錐斜線 */
      P(c, 1, L('💥 重疊能量撞擊 ⇒ 音爆！', '💥 Stacked energy ⇒ BOOM!'), 485, yObs - 18, COL.coral, 18, 228);
    }

    drawJet(c, xNose, cy);
    c.restore();

    /* 6. 底部即時「地面耳膜氣壓 ΔP」監測圖（y = 384..500，清楚標註無聲區 vs N 型震波暴衝） */
    c.save(); W5.rr(c, B.x, B.y, B.w, B.h, 12); c.clip();
    const MBOX = { x: 40, y: 384, w: 558, h: 116 };
    c.fillStyle = 'rgba(8, 20, 16, 0.92)'; W5.rr(c, MBOX.x, MBOX.y, MBOX.w, MBOX.h, 9); c.fill();
    c.strokeStyle = hasBoomed ? 'rgba(255,128,64,0.68)' : 'rgba(163,184,176,0.30)'; c.lineWidth = 1.8; c.stroke();
    T(c, 1, L('地面耳膜氣壓變化 ΔP：重疊震波掃過瞬間，氣壓暴增再急降（音爆巨響）', 'Ear Pressure ΔP: sudden pressure jump when shock wall hits'),
      MBOX.x + 14, MBOX.y + 20, COL.yellow, 17, 'left', false, 526);

    const gx0 = MBOX.x + 20, gx1 = MBOX.x + MBOX.w - 20, gy = MBOX.y + 74;
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(gx0, gy); c.lineTo(gx1, gy); c.stroke();

    const tBoom = (xObs - xStart + dyObs / tanTh) / vS; /* ≈ 11.57 s */
    const tMaxPlot = 14.8;
    const xEndPlot = gx0 + Math.min(1, tSim / tMaxPlot) * (gx1 - gx0);
    c.strokeStyle = hasBoomed ? COL.coral : COL.teal; c.lineWidth = 3.2;
    c.beginPath();
    for (let px = gx0; px <= xEndPlot; px += 2) {
      const tt = ((px - gx0) / (gx1 - gx0)) * tMaxPlot;
      const d = tt - tBoom;
      let dp = 0;
      if (d >= -0.08 && d < 0.14) dp = ((d + 0.08) / 0.22) * 36;
      else if (d >= 0.14 && d < 0.72) dp = 36 - ((d - 0.14) / 0.58) * 64;
      else if (d >= 0.72 && d < 0.98) dp = -28 + ((d - 0.72) / 0.26) * 28;
      else if (d >= 0.98) dp = Math.sin((d - 0.98) * 9) * Math.exp(-(d - 0.98) * 2.2) * 5;
      const py = gy - dp;
      if (px === gx0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    W5.ball(c, xEndPlot, gy - (hasBoomed && boomDt < 0.8 ? 22 * Math.cos(boomDt * 6) : 0), 4.5, hasBoomed ? COL.yellow : COL.teal);

    if (hasBoomed) {
      const xSpike = gx0 + (tBoom / tMaxPlot) * (gx1 - gx0);
      T(c, 1, L('能量重疊暴衝（音爆！）→', 'Superposed shock spike →'), xSpike - 12, MBOX.y + 46, COL.coral, 17.5, 'right', false, 260);
    } else {
      T(c, 1, L('震波抵達前：平靜無聲 ΔP ＝ 0', 'Before shock arrives: ΔP = 0 (silent)'), gx0 + 14, gy - 18, COL.dim, 17.5, 'left', false, 290);
    }
    c.restore();

    /* 四階段慢動作頂端說明字幕 */
    WH.titles(c, s.u, [
      [-1, 4.1, L('① 超越聲波：飛機以 2 馬赫飛行，每一圈發出的聲波留在原地擴張，全被甩在機鼻後方！', '1. Outrunning sound: at Mach 2, each emitted wave expands in place and lags behind the jet!')],
      [4.3, 9.3, L('② 能量重疊：幾十圈波前的邊緣剛好切齊同一條圓錐斜線，波峰疊波峰聚成「高壓震波牆」！', '2. Energy pile-up: dozens of spherical crests align along one cone into a high-pressure shock wall!'), COL.yellow],
      [9.5, 14.0, L('③ 音爆誕生：飛機過頭頂時還聽不見；等斜後方的「重疊震波牆」掃到地面，幾十圈能量同時炸出音爆！', '3. Sonic boom: silent overhead until the slanted shock wall sweeps the observer with a huge ΔP jump!'), COL.coral],
      [14.2, 99, L('④ 重要觀念：音爆不是突破音速那秒才響一聲，而是震波錐一路拖著走，掃過哪裡、哪裡就聽見音爆！', '4. Key concept: a supersonic jet drags its shock cone continuously — booming wherever it sweeps!'), COL.green]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('超音速能量重疊與音爆', 'Superposition & Boom'), x, 92, COL.yellow, 21.5);
    T(c, fin(s, 5, 1.0, 0.6), L('幾十圈波前在切面重疊', 'Crests pile up on cone'), x, 144, COL.coral, 19.5);
    T(c, fin(s, 5, 2.2, 0.6), L('⇒ 能量集中成高壓震波牆', '⇒ High-energy shock wall'), x, 184, COL.white, 19);
    E(c, fin(s, 5, 5.0, 0.6), ['sin θ = ', { f: ['v', 'v_S'] }, ' = ', { f: ['1', 'M'] }], x, 256, COL.yellow, 20.5, { pill: true });
    E(c, fin(s, 5, 9.8, 0.6), ['M = 2 ⇒ sin θ = ', { f: ['1', '2'] }], x, 332, COL.green, 19.5);
    T(c, fin(s, 5, 10.5, 0.6), L('⇒ 馬赫角 θ ＝ 30°', '⇒ Mach angle θ = 30°'), x, 380, COL.green, 19.5);
    P(c, fin(s, 5, 12.2, 0.6), L('震波牆掃過地面 ⇒ 音爆！', 'Cone sweeps ground ⇒ Boom!'), x, 444, COL.coral, 19.5);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wdop', {
    canvas: 'cvs-wdop',
    steps: [9, 9, 9, 9, 18],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
