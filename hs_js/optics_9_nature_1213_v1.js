/* ==================================================================
   optics_9_nature_1213_v1.js ｜ optics_9 分頁 1「微粒說與波動說歷史演進」
   5 步：1 兩大陣營對決　2 水中光速賭注　3 干涉與帕松亮點　4 傅科水中測速　5 電磁波與波粒二象
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, C = ON.C, PAN = ON.PAN;

  /* ═══════════ 第 1 步：牛頓微粒說 vs 惠更斯波動說 ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const yT = 178, yB = 398;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 288); c.lineTo(610, 288); c.stroke(); c.restore();

    /* 上：牛頓微粒說（彈性小球打鏡面反射） */
    T(c, 1, L('牛頓微粒說（高速微粒流）', 'Newton: stream of corpuscles'), 42, 92, COL.yellow, 21, 'left');
    c.save(); c.strokeStyle = '#9ad8ee'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(250, 238); c.lineTo(410, 238); c.stroke(); c.restore();
    const xHit = 330, yHit = 234;
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.28)'; c.lineWidth = 2; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(96, 126); c.lineTo(xHit, yHit); c.lineTo(564, 126); c.stroke(); c.restore();
    for (let k = 0; k < 7; k++) {
      const f = ((s.u * 0.42 + k / 7) % 1);
      let px, py;
      if (f < 0.5) {
        const q = f * 2;
        px = 96 + (xHit - 96) * q; py = 126 + (yHit - 126) * q;
      } else {
        const q = (f - 0.5) * 2;
        px = xHit + (564 - xHit) * q; py = yHit + (126 - yHit) * q;
      }
      W5.ball(c, px, py, 7.5, COL.yellow);
    }

    /* 下：惠更斯波動說（兩道波前交叉穿過互不干擾） */
    T(c, 1, L('惠更斯波動說（兩束波交叉互不撞飛）', 'Huygens: crossing waves pass undisturbed'), 42, 316, COL.teal, 21, 'left');
    ON.ray(c, 74, 352, 560, 466, { col: COL.teal, lw: 3.0 });
    ON.ray(c, 74, 466, 560, 352, { col: COL.green, lw: 3.0 });
    for (let m = 0; m < 7; m++) {
      const d = ((s.u * 68 + m * 68) % 476) + 20;
      /* 波束 1 的波前線段 */
      const a1 = Math.atan2(466 - 352, 560 - 74);
      const cx1 = 74 + Math.cos(a1) * d, cy1 = 352 + Math.sin(a1) * d;
      const nx1 = -Math.sin(a1) * 24, ny1 = Math.cos(a1) * 24;
      c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx1 - nx1, cy1 - ny1); c.lineTo(cx1 + nx1, cy1 + ny1); c.stroke();
      /* 波束 2 的波前線段 */
      const a2 = Math.atan2(352 - 466, 560 - 74);
      const cx2 = 74 + Math.cos(a2) * d, cy2 = 466 + Math.sin(a2) * d;
      const nx2 = -Math.sin(a2) * 24, ny2 = Math.cos(a2) * 24;
      c.strokeStyle = COL.green;
      c.beginPath(); c.moveTo(cx2 - nx2, cy2 - ny2); c.lineTo(cx2 + nx2, cy2 + ny2); c.stroke();
      c.restore();
    }

    ON.titles(c, s.u, [
      [-1, 3.8, L('17 世紀起兩大光學陣營：牛頓主張光是高速微粒，惠更斯主張光是推進的波前', '17th-century rivalry: Newton proposed corpuscles, Huygens proposed advancing wavefronts')],
      [4.0, 99, L('兩派都能解釋直線傳播與反射；但兩道手電筒光束交叉卻不會像小球互撞彈開！', 'Both explained straight rays and reflection, yet crossing beams never collide like balls!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩百年光本質論戰', '200-year light debate'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('牛頓：微粒說', 'Newton: Corpuscles'), x, 152, COL.yellow, 22);
    T(c, fin(s, 1, 1.1, 0.5), L('彈性碰撞 → 反射定律', 'Elastic bounce → reflect'), x, 192, COL.dim, 20);
    T(c, fin(s, 1, 2.1, 0.5), L('惠更斯：波動說', 'Huygens: Wavefronts'), x, 256, COL.teal, 22);
    T(c, fin(s, 1, 2.7, 0.5), L('波前交會後各走各的', 'Beams cross undisturbed'), x, 296, COL.dim, 20);
    P(c, fin(s, 1, 3.8, 0.5), L('勝負關鍵在「折射光速」', 'Key test: water speed!'), x, 374, COL.green, 20);
    T(c, fin(s, 1, 4.7, 0.5), L('下一步看兩派相反賭注', 'Next: opposite bets'), x, 444, COL.white, 20);
  }

  /* ═══════════ 第 2 步：折射關鍵賭注（微粒說 v_水 > c vs 波動說 v_水 < c） ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const yW = 290, xL = 168, xR = 468;
    /* 水層底色 */
    c.save();
    c.fillStyle = 'rgba(55,168,230,0.18)';
    c.fillRect(26, yW, 274, 218);
    c.fillRect(326, yW, 282, 218);
    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(26, yW); c.lineTo(300, yW); c.moveTo(326, yW); c.lineTo(608, yW); c.stroke();
    c.setLineDash([6, 5]); c.strokeStyle = 'rgba(246,243,234,0.34)';
    c.beginPath(); c.moveTo(xL, 112); c.lineTo(xL, 488); c.moveTo(xR, 112); c.lineTo(xR, 488); c.stroke();
    c.restore();

    /* 左：牛頓微粒說（界面向下吸引力拉大 v_y → 預測水中變快！） */
    T(c, 1, L('微粒說猜測', 'Corpuscle bet'), xL, 92, COL.coral, 22);
    ON.ray(c, xL - 104, yW - 122, xL, yW, { col: COL.yellow, lw: 3.6, pulse: s.u, speed: 68 });
    ON.ray(c, xL, yW, xL + 72, yW + 152, { col: COL.coral, lw: 3.8, pulse: s.u, speed: 122 });
    W5.arrow(c, xL + 22, yW - 10, xL + 22, yW + 48, COL.coral, 3.6, 11);
    T(c, 1, L('向下引力加速', 'Downward pull'), xL + 74, yW + 26, COL.coral, 20);
    P(c, 1, L('預測 v_水 > v_空', 'Predicts v_wat > c'), xL, 480, COL.coral, 20);

    /* 右：惠更斯波動說（波前遇水減速才向法線轉彎 → 預測水中變慢！） */
    T(c, 1, L('波動說猜測', 'Wave bet'), xR, 92, COL.teal, 22);
    ON.ray(c, xR - 104, yW - 122, xR, yW, { col: COL.yellow, lw: 3.4 });
    ON.ray(c, xR, yW, xR + 72, yW + 152, { col: COL.teal, lw: 3.6 });
    /* 波前：空氣中間距 λ_空；進水後頻率不變、波速變慢，間距縮成 λ_水 = λ_空 · sin r ÷ sin i（波前在水面連續接力） */
    const sinI = 104 / Math.hypot(104, 122), sinR = 72 / Math.hypot(72, 152), lamA = 54, lamW = lamA * sinR / sinI;
    const ui = [104 / Math.hypot(104, 122), 122 / Math.hypot(104, 122)], ur = [72 / Math.hypot(72, 152), 152 / Math.hypot(72, 152)];
    const ph = (s.u * 0.5) % 1;
    for (let j = 0; j < 3; j++) {
      const d = lamA * (1 - ph + j); /* 水面前 d 處 */
      const px = xR - ui[0] * d, py = yW - ui[1] * d;
      c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(px - ui[1] * 22, py + ui[0] * 22); c.lineTo(px + ui[1] * 22, py - ui[0] * 22); c.stroke(); c.restore();
    }
    for (let j = 0; j < 5; j++) {
      const d = lamW * (ph + j); /* 水面後 d 處 */
      if (d > 150) continue;
      const px = xR + ur[0] * d, py = yW + ur[1] * d;
      c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(px - ur[1] * 22, py + ur[0] * 22); c.lineTo(px + ur[1] * 22, py - ur[0] * 22); c.stroke(); c.restore();
    }
    T(c, 1, L('波前減速折向法線', 'Slows & pivots'), xR, yW + 122, COL.teal, 20);
    P(c, 1, L('預測 v_水 < v_空', 'Predicts v_wat < c'), xR, 480, COL.green, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('光從空氣斜射入水偏向法線：牛頓認為水往下吸光微粒加速，預測「水中光速較快」', 'Entering water: Newton assumed downward pull speeds particles up (v_water > c)')],
      [4.0, 99, L('惠更斯認為波前先碰水的一側減速才轉彎，預測「水中光速較慢」——兩派預測完全相反！', 'Huygens showed wavefronts pivot because light slows down in water (v_water < c)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('折射的生死賭注', 'Opposite speed bets'), x, 96, COL.yellow, 23);
    T(c, fin(s, 2, 0.4, 0.5), L('牛頓微粒說：', 'Newton corpuscles:'), x, 152, COL.coral, 21);
    T(c, fin(s, 2, 1.0, 0.5), L('鉛直引力拉快微粒', 'Vertical pull speeds up'), x, 190, COL.white, 20);
    T(c, fin(s, 2, 1.5, 0.5), '→ v_water > v_air', x, 228, COL.coral, 22, 'center', true);
    T(c, fin(s, 2, 2.5, 0.5), L('惠更斯波動說：', 'Huygens waves:'), x, 290, COL.teal, 21);
    T(c, fin(s, 2, 3.1, 0.5), L('先入水端減速轉彎', 'Slowing bends wavefront'), x, 328, COL.white, 20);
    P(c, fin(s, 2, 3.8, 0.5), '→ v_water < v_air', x, 384, COL.green, 22, 'center', true);
    T(c, fin(s, 2, 4.7, 0.5), L('只要量出水中光速就定勝負', 'Test v_water to settle!'), x, 452, COL.dim, 20);
  }

  /* ═══════════ 第 3 步：雙狹縫干涉與圓盤陰影中心的「帕松亮點」 ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    const cy = 292, xDisc = 216, rD = 66, xSc = 458;

    /* 入射平面波前 */
    for (let k = 0; k < 5; k++) {
      const xw = 42 + ((s.u * 48 + k * 34) % 166);
      c.save(); c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(xw, cy - 118); c.lineTo(xw, cy + 118); c.stroke(); c.restore();
    }

    /* 幾何陰影錐（灰暗帶） */
    c.save(); c.fillStyle = 'rgba(7,15,12,0.72)';
    c.fillRect(xDisc, cy - rD, xSc - xDisc, rD * 2); c.restore();

    /* 不透光小圓盤（側視） */
    c.save(); c.fillStyle = '#3b5249'; c.strokeStyle = COL.white; c.lineWidth = 3;
    W5.rr(c, xDisc - 7, cy - rD, 14, rD * 2, 6); c.fill(); c.stroke(); c.restore();
    T(c, 1, L('不透光圓盤', 'Opaque disc'), xDisc, cy - rD - 22, COL.white, 21);

    /* 圓盤上下邊緣繞射等路程到陰影正中心 (xSc, cy) */
    ON.waveRay(c, xDisc + 6, cy - rD, xSc, cy, { col: COL.yellow, lam: 34, amp: 6, ph: -s.u * 8, lw: 2.6 });
    ON.waveRay(c, xDisc + 6, cy + rD, xSc, cy, { col: COL.yellow, lam: 34, amp: 6, ph: -s.u * 8, lw: 2.6 });

    /* 觀察屏幕＋正面圓影放大圖 */
    c.save(); c.strokeStyle = COL.white; c.lineWidth = 4;
    c.beginPath(); c.moveTo(xSc, 118); c.lineTo(xSc, 466); c.stroke(); c.restore();
    T(c, 1, L('屏幕', 'Screen'), xSc, 98, COL.dim, 20);

    /* 右下圓形陰影正面圖（黑影正中央一顆明亮帕松亮點！） */
    const fx = 542, fy = 292, fr = 54;
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.22)'; c.beginPath(); c.arc(fx, fy, fr + 14, 0, TAU); c.fill();
    c.fillStyle = '#091510'; c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.5)'; c.lineWidth = 2; c.stroke();
    c.restore();
    W5.glow(c, fx, fy, 20, COL.yellow, 0.95);
    W5.ball(c, fx, fy, 5.5, '#ffffff');
    T(c, 1, L('陰影正面', 'Shadow view'), fx, fy - fr - 26, COL.teal, 20);
    T(c, 1, L('帕松亮點！', 'Bright spot!'), fx, fy + fr + 28, COL.yellow, 21);

    ON.titles(c, s.u, [
      [-1, 3.8, L('1801 楊氏雙狹縫干涉後，微粒派帕松嘲笑波動說：「難道圓盤陰影正中央會有亮點？」', 'In 1818 Poisson mocked wave theory: "Surely a disc shadow cannot have a bright centre!"')],
      [4.0, 99, L('阿拉果實驗一照，圓盤邊緣繞射到中心路程差為 0，陰影正中央真的亮起「帕松亮點」！', 'Arago tested it: rim waves arrive in phase (Δr = 0), lighting up Poisson\'s bright spot!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('干涉繞射大逆轉', 'Wave theory triumph'), x, 96, COL.yellow, 23);
    T(c, fin(s, 3, 0.4, 0.5), L('1801 楊氏雙狹縫干涉', '1801 Young double slit'), x, 152, COL.teal, 20);
    T(c, fin(s, 3, 1.2, 0.5), L('光＋光竟能相消變暗！', 'Light + light = dark!'), x, 190, COL.white, 20);
    T(c, fin(s, 3, 2.2, 0.5), L('1818 帕松亮點實驗：', '1818 Poisson spot:'), x, 252, COL.yellow, 21);
    T(c, fin(s, 3, 2.8, 0.5), L('圓周各點到中心等距', 'Rim-to-centre Δr = 0'), x, 292, COL.dim, 20);
    P(c, fin(s, 3, 3.6, 0.5), L('圓影正中央出現亮點！', 'Bright spot in shadow!'), x, 358, COL.yellow, 20);
    T(c, fin(s, 3, 4.6, 0.5), L('微粒說完全無法解釋', 'Corpuscles cannot explain'), x, 434, COL.coral, 20);
  }

  /* ═══════════ 第 4 步：1850 傅科實測水中光速（v_水 ≈ 0.75 c < c） ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    const x0 = 76, x1 = 548, yA = 196, yW = 384;

    /* 上跑道：空氣 c */
    c.save();
    c.fillStyle = 'rgba(246,243,234,0.06)'; W5.rr(c, x0, yA - 32, x1 - x0, 64, 12); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2; c.stroke();
    /* 下跑道：長水管 n = 4/3 */
    c.fillStyle = 'rgba(55,168,230,0.22)'; W5.rr(c, x0, yW - 32, x1 - x0, 64, 12); c.fill();
    c.strokeStyle = COL.teal; c.lineWidth = 2.4; c.stroke();
    c.restore();

    T(c, 1, L('空氣光路（v_空 ≈ c）', 'Air path (v_air ≈ c)'), x0 + 10, yA - 50, COL.yellow, 21, 'left');
    T(c, 1, L('傅科長水管（v_水 ≈ 0.75 c）', 'Foucault water tube (v_water ≈ 0.75 c)'), x0 + 10, yW - 50, COL.teal, 21, 'left');

    /* 同步發射光脈衝賽跑：空氣速度 1.0，水中速度 0.75 */
    const cyc = (s.u * 0.42) % 1.35;
    const pAir = Math.min(1, cyc);
    const pWat = Math.min(1, cyc * 0.75);
    const xa = x0 + 18 + (x1 - x0 - 36) * pAir;
    const xw = x0 + 18 + (x1 - x0 - 36) * pWat;

    ON.ray(c, x0 + 18, yA, xa, yA, { col: COL.yellow, lw: 5, mid: false });
    W5.glow(c, xa, yA, 20, COL.yellow, 0.9); W5.ball(c, xa, yA, 8, '#ffffff');

    ON.ray(c, x0 + 18, yW, xw, yW, { col: COL.teal, lw: 5, mid: false });
    W5.glow(c, xw, yW, 20, COL.teal, 0.9); W5.ball(c, xw, yW, 8, '#ffffff');

    if (pAir >= 1 && pWat < 1) {
      P(c, 1, L('空氣先到！水中明顯落後', 'Air arrives first! Water lags'), 312, 292, COL.green, 21);
    }

    ON.titles(c, s.u, [
      [-1, 3.8, L('1850 年傅科以高速旋轉面鏡分別測量光穿過空氣與長水管的時間差', 'In 1850 Foucault used a spinning mirror to time light through air versus a water tube')],
      [4.0, 99, L('實驗結果一錘定音：水中光速只有空氣的 3/4（v_水 ＜ v_空），古典微粒說正式出局！', 'Verdict: light travels slower in water (3/4 c < c), ruling out classical corpuscles!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('1850 傅科一錘定音', '1850 Foucault verdict'), x, 98, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), 'v_air ≈ 3.0 × 10⁸ m/s', x, 158, COL.yellow, 20, 'center', true);
    T(c, fin(s, 4, 1.3, 0.5), 'v_water ≈ 2.25 × 10⁸ m/s', x, 208, COL.teal, 20, 'center', true);
    P(c, fin(s, 4, 2.3, 0.5), 'v_water = (3/4) c < c', x, 278, COL.green, 22, 'center', true);
    T(c, fin(s, 4, 3.4, 0.5), L('波動說預測完全正確 ✔', 'Wave prediction right ✔'), x, 352, COL.green, 21);
    T(c, fin(s, 4, 4.3, 0.5), L('牛頓微粒說預測失敗 ✘', 'Corpuscle bet refuted ✘'), x, 404, COL.coral, 21);
    T(c, fin(s, 4, 5.0, 0.5), 'n = c ÷ v = 4/3', x, 460, COL.white, 22, 'center', true);
  }

  /* ═══════════ 第 5 步：馬克士威電磁波與愛因斯坦波粒二象性 ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const yT = 182, yB = 398;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 288); c.lineTo(610, 288); c.stroke(); c.restore();

    /* 上：馬克士威電磁橫波（不需以太，在真空以 c 傳播） */
    T(c, 1, L('1865 馬克士威：光是不需介質的電磁橫波', '1865 Maxwell: electromagnetic wave in vacuum'), 42, 94, COL.teal, 20, 'left');
    ON.ray(c, 58, yT, 578, yT, { col: 'rgba(246,243,234,0.4)', lw: 2 });
    ON.waveRay(c, 68, yT, 548, yT, { col: COL.yellow, lam: 120, amp: 44, ph: -s.u * 5, lw: 3.4 });
    /* 斜投影磁場 B 波 */
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const f = i / 120, sx = 68 + 480 * f;
      const b = Math.sin(f * 4 * TAU - s.u * 5);
      const px = sx - b * 18, py = yT + b * 18;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke(); c.restore();
    T(c, 1, 'E', 102, yT - 52, COL.yellow, 20, 'center', true);
    T(c, 1, 'B', 118, yT + 38, COL.teal, 20, 'center', true);

    /* 下：1905 愛因斯坦光子與光電效應（能量一包一包 E = hf） */
    T(c, 1, L('1905 愛因斯坦：交互作用時像「光子」能量包', '1905 Einstein: discrete photon packets (E = hf)'), 42, 316, COL.yellow, 20, 'left');
    c.save(); c.fillStyle = '#36554b'; c.strokeStyle = '#9ad8ee'; c.lineWidth = 3;
    W5.rr(c, 180, 446, 260, 28, 6); c.fill(); c.stroke(); c.restore();
    T(c, 1, L('金屬板', 'Metal'), 310, 492, COL.dim, 20);
    for (let k = 0; k < 3; k++) {
      const f = ((s.u * 0.55 + k / 3) % 1);
      if (f < 0.5) { /* 前半：光子飛向金屬板 */
        const q = f * 2, gx = 104 + 206 * q, gy = 344 + 102 * q;
        W5.glow(c, gx, gy, 16, C.violet, 0.85);
        W5.ball(c, gx, gy, 6, C.violet);
      } else { /* 後半：光子被吸收後，光電子才從同一點飛出 */
        const q = (f - 0.5) * 2, ex = 310 + 180 * q, ey = 444 - 96 * q;
        W5.ball(c, ex, ey, 6.5, COL.teal);
      }
    }
    T(c, 1, L('光子 E=hf', 'Photon hf'), 132, 412, C.violet, 20);
    T(c, 1, L('打出光電子 e⁻', 'Photoelectron e⁻'), 488, 396, COL.teal, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('1865 馬克士威算出電磁波速剛好等於光速 c，證實光是電磁波，不需要假想介質「以太」', 'Maxwell proved light is an electromagnetic wave travelling at c with no ether needed')],
      [4.0, 99, L('1905 愛因斯坦以「光子」解釋光電效應：光傳播時展現波動性、吸收發射時展現粒子性！', 'Einstein\'s photons unified both: light propagates as a wave and interacts as particles!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('現代物理的大統一', 'Wave-particle duality'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('馬克士威電磁波：', 'Maxwell EM wave:'), x, 152, COL.teal, 21);
    T(c, fin(s, 5, 1.1, 0.5), L('真空直接傳播（無以太）', 'Travels in pure vacuum'), x, 190, COL.white, 20);
    T(c, fin(s, 5, 2.1, 0.5), L('愛因斯坦光量子：', 'Einstein photon:'), x, 252, C.violet, 21);
    T(c, fin(s, 5, 2.7, 0.5), L('能量一顆一顆 E = hf', 'Quanta of energy E = hf'), x, 290, COL.white, 20);
    P(c, fin(s, 5, 3.7, 0.5), L('波粒二象性！', 'Wave-particle duality'), x, 362, COL.yellow, 20);
    T(c, fin(s, 5, 4.6, 0.5), L('注意：光子非牛頓微粒', 'Not Newton corpuscles!'), x, 430, COL.green, 20);
    T(c, fin(s, 5, 5.0, 0.5), L('水中巨觀光速仍小於 c', 'Macro speed in water < c'), x, 464, COL.dim, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('onature', {
    canvas: 'cvs-onature',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
