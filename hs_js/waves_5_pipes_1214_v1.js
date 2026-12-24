/* ==================================================================
   waves_5_pipes_1214_v1.js ｜ waves_5 分頁 3「弦音泛音與開管、閉管氣柱共鳴」
   5 步：1 兩端固定弦駐波　2 開管：兩端皆腹點　3 閉管：只剩奇數倍　4 氣柱共鳴測聲速　5 總整理與拍音
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;

  /* 繪製開管或閉管管壁與內部縱波空氣位移包絡線 */
  function drawPipeMode(c, x0, x1, yMid, hh, closedLeft, harmM, om, col) {
    const Lpx = x1 - x0;
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.06)';
    c.fillRect(x0, yMid - hh, Lpx, hh * 2);
    c.strokeStyle = '#b9d2c8'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, yMid - hh); c.lineTo(x1, yMid - hh);
    c.moveTo(x0, yMid + hh); c.lineTo(x1, yMid + hh);
    if (closedLeft) { c.moveTo(x0, yMid - hh); c.lineTo(x0, yMid + hh); }
    c.stroke();
    if (closedLeft) {
      c.fillStyle = 'rgba(200,216,210,0.28)';
      c.fillRect(x0 - 8, yMid - hh, 8, hh * 2);
    }

    const amp = hh - 7;
    const shape = u => closedLeft ? Math.sin(harmM * (Math.PI / 2) * u) : Math.cos(harmM * Math.PI * u);
    const cosT = Math.cos(om);

    [-1, 1].forEach(sgn => {
      c.strokeStyle = 'rgba(255,224,102,0.30)'; c.lineWidth = 1.6; c.setLineDash([5, 4]);
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60, xx = x0 + u * Lpx, yy = yMid - sgn * amp * shape(u);
        if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
      }
      c.stroke();
    });
    c.setLineDash([]);

    c.strokeStyle = col; c.lineWidth = 3.2;
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, xx = x0 + u * Lpx, yy = yMid - amp * shape(u) * cosT;
      if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
    }
    c.stroke();

    /* 中軸空氣分子縱波微粒（純 HEX 色票避免 W5.ball shade NaN） */
    for (let i = 1; i <= 15; i++) {
      const u = i / 16, bx = x0 + u * Lpx;
      const dx = 9 * shape(u) * cosT;
      W5.ball(c, bx + dx, yMid, 3.2, '#dce6e2');
    }
    c.restore();
  }

  /* ═══════════ 第 1 步：兩端固定弦駐波（基音、第一泛音、第二泛音） ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    const x0 = 58, x1 = 420, Lpx = x1 - x0;
    const rows = [
      { n: 1, y: 158, col: COL.yellow, zh: '基音（第 1 諧音）f₁', en: 'Fundamental (1st) f₁' },
      { n: 2, y: 292, col: COL.teal, zh: '第 1 泛音（第 2 諧音）2f₁', en: '1st overtone (2nd) 2f₁' },
      { n: 3, y: 426, col: COL.green, zh: '第 2 泛音（第 3 諧音）3f₁', en: '2nd overtone (3rd) 3f₁' }
    ];

    WH.dimH(c, x0, x1, 94, [L('弦長 L = n · ', 'String L = n · '), { f: ['λ', '2'] }], COL.white, 17.5);

    rows.forEach(r => {
      const A = 35, cosT = Math.cos(s.u * 2.0 * r.n);
      c.save();
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.beginPath(); c.moveTo(x0, r.y); c.lineTo(x1, r.y); c.stroke();
      [-1, 1].forEach(sgn => {
        c.strokeStyle = 'rgba(246,243,234,0.24)'; c.lineWidth = 1.5; c.setLineDash([4, 4]);
        c.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60, yy = r.y - sgn * A * Math.sin(r.n * Math.PI * u);
          if (i === 0) c.moveTo(x0 + u * Lpx, yy); else c.lineTo(x0 + u * Lpx, yy);
        }
        c.stroke();
      });
      c.setLineDash([]);
      c.strokeStyle = r.col; c.lineWidth = 3.6;
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60, yy = r.y - A * Math.sin(r.n * Math.PI * u) * cosT;
        if (i === 0) c.moveTo(x0 + u * Lpx, yy); else c.lineTo(x0 + u * Lpx, yy);
      }
      c.stroke(); c.restore();

      for (let k = 0; k <= r.n; k++) W5.ball(c, x0 + (k / r.n) * Lpx, r.y, 5.4, WH.C.red);
      T(c, 1, L(r.zh, r.en), 520, r.y - 18, r.col, 18.5, 'center', false, 182);
      E(c, 1, ['L = ' + r.n + ' · ', { f: ['λ', '2'] }], 520, r.y + 20, COL.dim, 17.5, { maxW: 170 });
    });

    WH.titles(c, s.u, [
      [-1, 3.8, L('吉他與小提琴弦兩端被琴橋卡死，兩端必定是「節點 N」，弦長 L 只能塞整數個半波長！', 'A string clamped at both ends forces Nodes at x=0 and x=L, fitting integer half-waves!')],
      [4.0, 99, L('注意名詞：最低音叫「基音（第 1 諧音）」，往上一階 n ＝ 2 叫「第 1 泛音（第 2 諧音）」！', 'Watch the naming: n=1 is Fundamental (1st harmonic); n=2 is 1st Overtone (2nd harmonic)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩端固定弦駐波', 'Clamped-String Modes'), x, 92, COL.yellow, 22);
    E(c, fin(s, 1, 0.5, 0.5), ['L = n · ', { f: ['λ_n', '2'] }], x, 150, COL.white, 19.5);
    E(c, fin(s, 1, 1.3, 0.5), ['f_n = ', { f: ['n v', '2L'] }], x, 226, COL.yellow, 21, { pill: true });
    T(c, fin(s, 1, 2.2, 0.5), 'n = 1, 2, 3…（全諧音）', x, 290, COL.teal, 19.5);
    E(c, fin(s, 1, 3.4, 0.5), ['f₁ = ', { f: ['1', '2L'] }, ' ', { sqrt: { f: ['F', 'μ'] } }], x, 372, COL.green, 19.5, { pill: true });
    T(c, fin(s, 1, 4.3, 0.5), L('第 n 諧音 ＝ 第 (n−1) 泛音', 'n-th harm = (n−1)-th overtone'), x, 454, COL.coral, 19);
  }

  /* ═══════════ 第 2 步：開管氣柱 ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    const x0 = 58, x1 = 420;
    const rows = [
      { n: 1, y: 158, col: COL.yellow, zh: '基音（第 1 諧音）f₁', en: 'Fundamental f₁' },
      { n: 2, y: 292, col: COL.teal, zh: '第 2 諧音 2f₁（第 1 泛音）', en: '2nd harm: 2f₁' },
      { n: 3, y: 426, col: COL.green, zh: '第 3 諧音 3f₁（第 2 泛音）', en: '3rd harm: 3f₁' }
    ];

    T(c, 1, 'A', x0, 94, COL.teal, 20, 'center', true, 36);
    T(c, 1, 'A', x1, 94, COL.teal, 20, 'center', true, 36);
    WH.dimH(c, x0 + 18, x1 - 18, 94, L('開管長 L（兩端開口皆腹點 A）', 'Open pipe L (both ends A)'), COL.teal, 18.5);

    rows.forEach(r => {
      drawPipeMode(c, x0, x1, r.y, 35, false, r.n, s.u * 2.0 * r.n, r.col);
      T(c, 1, L(r.zh, r.en), 520, r.y - 18, r.col, 18.5, 'center', false, 182);
      E(c, 1, ['L = ' + r.n + ' · ', { f: ['λ', '2'] }], 520, r.y + 20, COL.dim, 17.5, { maxW: 170 });
    });

    WH.titles(c, s.u, [
      [-1, 3.8, L('長笛等「開管」兩端通大氣，空氣分子在管口進出最自由，因此兩端都是位移「腹點 A」！', 'An open pipe lets air oscillate freely at both mouths, forcing displacement Antinodes (A-A)!')],
      [4.0, 99, L('從腹點 A 到腹點 A 仍是半波長的整數倍，故開管和固定弦一樣擁有 1, 2, 3… 全諧音！', 'A-to-A spans integer half-wavelengths, giving an open pipe ALL integer harmonics 1, 2, 3...!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('開管駐波（兩端開口）', 'Open-Pipe Resonance'), x, 94, COL.yellow, 22);
    T(c, fin(s, 2, 0.5, 0.5), L('兩端邊界：腹點 A — 腹點 A', 'Ends: Antinode — Antinode'), x, 148, COL.teal, 19.5);
    E(c, fin(s, 2, 1.2, 0.5), ['L = n · ', { f: ['λ_n', '2'] }], x, 204, COL.white, 19.5);
    E(c, fin(s, 2, 2.0, 0.5), ['f_n = ', { f: ['n v', '2L'] }], x, 282, COL.yellow, 21, { pill: true });
    T(c, fin(s, 2, 2.9, 0.5), 'n = 1, 2, 3, 4…', x, 350, COL.green, 20.5, 'center', true);
    T(c, fin(s, 2, 3.7, 0.5), L('基音波長 λ₁ ＝ 2L', 'Fundamental λ₁ = 2L'), x, 398, COL.white, 20);
    T(c, fin(s, 2, 4.3, 0.5), L('第 1 泛音 ＝ 2f₁', '1st overtone = 2f₁'), x, 446, COL.coral, 20);
  }

  /* ═══════════ 第 3 步：閉管氣柱 ═══════════ */
  function step3(c, s) {
    WH.panels(c, true);
    const x0 = 58, x1 = 420;
    const rows = [
      { m: 1, y: 158, col: COL.yellow, zh: '基音 f₁（比開管低八度）', en: '1st harm f₁ (half open!)' },
      { m: 3, y: 292, col: COL.coral, zh: '第 3 諧音 3f₁（第 1 泛音！）', en: '3rd harm: 3f₁ (1st overtone!)' },
      { m: 5, y: 426, col: COL.green, zh: '第 5 諧音 5f₁（第 2 泛音！）', en: '5th harm: 5f₁ (2nd overtone!)' }
    ];

    T(c, 1, 'N', x0, 94, WH.C.red, 20, 'center', true, 36);
    T(c, 1, 'A', x1, 94, COL.teal, 20, 'center', true, 36);
    WH.dimH(c, x0 + 18, x1 - 18, 94, L('閉管長 L（左閉 N、右開 A）', 'Closed pipe L (N to A)'), COL.coral, 18.5);

    rows.forEach(r => {
      drawPipeMode(c, x0, x1, r.y, 35, true, r.m, s.u * 1.0 * r.m, r.col);
      T(c, 1, L(r.zh, r.en), 520, r.y - 18, r.col, 18.5, 'center', false, 182);
      E(c, 1, ['L = ' + r.m + ' · ', { f: ['λ', '4'] }], 520, r.y + 20, COL.dim, 17.5, { maxW: 170 });
    });

    WH.titles(c, s.u, [
      [-1, 3.8, L('把左端封死變成「閉管」：管底空氣撞牆動不了是節點 N，管口仍是腹點 A！', 'Seal the left end: air against the wall is a Node N while the open mouth is an Antinode A!')],
      [4.0, 99, L('基音只塞四分之一波長（λ₁ ＝ 4L，頻率降一半），且只剩 1, 3, 5… 奇數倍諧音！', 'Fundamental fits a quarter-wave (half frequency!), allowing ONLY odd harmonics 1, 3, 5... f₁!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('閉管駐波（一閉一開）', 'Closed-Pipe Resonance'), x, 92, COL.yellow, 22);
    T(c, fin(s, 3, 0.5, 0.5), L('邊界：閉端 N — 開口 A', 'Ends: Closed N — Open A'), x, 144, COL.coral, 19.5);
    E(c, fin(s, 3, 1.2, 0.5), ['L = (2k − 1) · ', { f: ['λ', '4'] }], x, 200, COL.white, 19);
    E(c, fin(s, 3, 2.0, 0.5), ['f = ', { f: ['(2k − 1) v', '4L'] }], x, 276, COL.yellow, 20.5, { pill: true });
    T(c, fin(s, 3, 2.9, 0.5), L('只剩奇數諧音 1, 3, 5…f₁', 'ODD harmonics ONLY!'), x, 342, COL.coral, 19.5);
    E(c, fin(s, 3, 3.6, 0.5), [L('同長 f₁(閉) = ', 'Same L: '), { f: ['1', '2'] }, L(' f₁(開)', ' f₁(open)')], x, 396, COL.teal, 19);
    P(c, fin(s, 3, 4.3, 0.5), L('閉管第 1 泛音 ＝ 3f₁！', 'Closed 1st overtone = 3f₁!'), x, 458, COL.green, 20);
  }

  /* ═══════════ 第 4 步：氣柱共鳴測聲速實驗 ═══════════ */
  function step4(c, s) {
    WH.panels(c, true);
    const cx = 196, hw = 32, yTop = 150, yBot = 486;
    const L1 = 85, L2 = 255;
    let Lnow;
    if (s.u < 1.6) Lnow = 30 + (L1 - 30) * WH.seg(s.u, 0.2, 1.5);
    else if (s.u < 3.6) Lnow = L1;
    else if (s.u < 5.6) Lnow = L1 + (L2 - L1) * WH.seg(s.u, 3.6, 5.5);
    else Lnow = L2;
    const yWater = yTop + Lnow;
    const res1 = Math.abs(Lnow - L1) < 3, res2 = Math.abs(Lnow - L2) < 3;

    const vib = Math.sin(s.u * 26) * 2.5;
    c.save();
    c.strokeStyle = COL.yellow; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - 46, 108); c.lineTo(cx - 12, 108);
    c.moveTo(cx - 12, 96 - vib); c.lineTo(cx + 28, 96 - vib);
    c.moveTo(cx - 12, 120 + vib); c.lineTo(cx + 28, 120 + vib);
    c.moveTo(cx - 12, 96 - vib); c.lineTo(cx - 12, 120 + vib);
    c.stroke(); c.restore();
    T(c, 1, 'f = 680 Hz', cx + 44, 108, COL.yellow, 19.5, 'left', true, 150);

    c.save();
    c.fillStyle = 'rgba(43, 148, 210, 0.45)';
    c.fillRect(cx - hw, yWater, hw * 2, yBot - yWater);
    c.strokeStyle = '#9fe2ff'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(cx - hw, yWater); c.lineTo(cx + hw, yWater); c.stroke();
    c.strokeStyle = '#cbe0d8'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx - hw, yTop); c.lineTo(cx - hw, yBot);
    c.lineTo(cx + hw, yBot); c.lineTo(cx + hw, yTop);
    c.stroke(); c.restore();

    const ePx = 7;
    if (res1 || res2) {
      const m = res1 ? 1 : 3;
      const col = res1 ? COL.yellow : COL.green;
      W5.glow(c, cx, yTop - 6, 48, col, 0.32);
      const cosT = Math.cos(s.u * 10);
      c.save();
      [-1, 1].forEach(sgn => {
        c.strokeStyle = 'rgba(255,224,102,0.35)'; c.lineWidth = 1.8; c.setLineDash([4, 4]);
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const yy = yWater - u * (Lnow + ePx);
          const xx = cx + sgn * 24 * Math.sin(m * (Math.PI / 2) * u);
          if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
        }
        c.stroke();
      });
      c.setLineDash([]);
      c.strokeStyle = col; c.lineWidth = 3.4;
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const yy = yWater - u * (Lnow + ePx);
        const xx = cx + 24 * Math.sin(m * (Math.PI / 2) * u) * cosT;
        if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
      }
      c.stroke(); c.restore();
    }

    if (s.u > 1.6) {
      c.save(); c.strokeStyle = COL.yellow; c.setLineDash([5, 4]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx + hw + 6, yTop + L1); c.lineTo(356, yTop + L1); c.stroke(); c.restore();
      T(c, 1, L('第 1 共鳴 L₁＝12.5 cm', '1st: L₁ = 12.5 cm'), 366, yTop + L1, COL.yellow, 19.5, 'left', false, 240);
    }
    if (s.u > 5.5) {
      c.save(); c.strokeStyle = COL.green; c.setLineDash([5, 4]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx + hw + 6, yTop + L2); c.lineTo(356, yTop + L2); c.stroke();
      c.setLineDash([]); c.strokeStyle = COL.teal; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(310, yTop + L1 + 4); c.lineTo(310, yTop + L2 - 4); c.stroke();
      c.restore();
      E(c, 1, ['L₂ − L₁ = ', { f: ['λ', '2'] }, ' = 25 cm'], 460, (yTop + L1 + yTop + L2) / 2, COL.teal, 18.5, { pill: true, maxW: 276 });
      T(c, 1, L('第 2 共鳴 L₂＝37.5 cm', '2nd: L₂ = 37.5 cm'), 366, yTop + L2, COL.green, 19.5, 'left', false, 240);
    }

    WH.titles(c, s.u, [
      [-1, 4.2, L('玻璃管裝水就像「長度可調的閉管」：水面慢慢下降，接近四分之一波長時爆出第一次共鳴！', 'Lowering water turns the tube into a variable closed pipe — 1st loud resonance hits near quarter-λ!')],
      [4.4, 99, L('繼續降到四分之三波長第二次共鳴：兩式相減 L₂ − L₁ 等於半波長，連管口誤差都一併消掉！', '2nd resonance hits at three-quarter λ: subtracting L₂ − L₁ gives half-λ and cancels end error!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('氣柱共鳴測聲速', 'Resonance-Tube Speed'), x, 94, COL.yellow, 22);
    E(c, fin(s, 4, 1.5, 0.5), ['L₁ + e = ', { f: ['λ', '4'] }], x, 152, COL.yellow, 20);
    E(c, fin(s, 4, 3.8, 0.5), ['L₂ + e = ', { f: ['3λ', '4'] }], x, 214, COL.green, 20);
    E(c, fin(s, 4, 5.5, 0.5), ['L₂ − L₁ = ', { f: ['λ', '2'] }], x, 290, COL.teal, 21, { pill: true });
    T(c, fin(s, 4, 6.1, 0.5), 'λ = 2 × 25 cm = 0.50 m', x, 358, COL.white, 19.5, 'center', true);
    P(c, fin(s, 4, 6.7, 0.5), 'v = fλ = 680×0.5 = 340 m/s', x, 418, COL.green, 19.5);
  }

  /* ═══════════ 第 5 步：三系統對照 ＋ ★資優高中 拍音（Beats） ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    const cosT = Math.cos(s.u * 2.8);

    const cards = [
      { cx: 118, title: L('固定弦 (N-N)', 'String (N-N)'), den: '2L', col: COL.yellow, type: 'str' },
      { cx: 318, title: L('開管 (A-A)', 'Open (A-A)'), den: '2L', col: COL.teal, type: 'open' },
      { cx: 518, title: L('閉管 (N-A)', 'Closed (N-A)'), den: '4L', col: COL.coral, type: 'closed' }
    ];
    cards.forEach(cd => {
      c.save();
      c.fillStyle = 'rgba(255,255,255,0.04)'; W5.rr(c, cd.cx - 88, 82, 176, 172, 10); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.6; c.stroke();
      c.restore();
      T(c, 1, cd.title, cd.cx, 104, cd.col, 19, 'center', false, 164);
      const lx0 = cd.cx - 66, lx1 = cd.cx + 66, ym = 156;
      if (cd.type === 'str') {
        c.save(); c.strokeStyle = cd.col; c.lineWidth = 3.2; c.beginPath();
        for (let i = 0; i <= 30; i++) {
          const u = i / 30, yy = ym - 22 * Math.sin(Math.PI * u) * cosT;
          if (i === 0) c.moveTo(lx0 + u * 132, yy); else c.lineTo(lx0 + u * 132, yy);
        }
        c.stroke(); c.restore();
        W5.ball(c, lx0, ym, 4.5, WH.C.red); W5.ball(c, lx1, ym, 4.5, WH.C.red);
      } else if (cd.type === 'open') {
        drawPipeMode(c, lx0, lx1, ym, 22, false, 1, s.u * 2.8, cd.col);
      } else {
        drawPipeMode(c, lx0, lx1, ym, 22, true, 1, s.u * 1.4, cd.col);
      }
      E(c, 1, ['f₁ = ', { f: ['v', cd.den] }], cd.cx, 222, COL.white, 18.5, { maxW: 160 });
    });

    T(c, 1, L('★ 資優補充｜拍音（Beats）：兩接近頻率疊出忽強忽弱拍頻 f_拍 ＝ |f₁ − f₂|', '★ Gifted: Acoustic Beats from nearby frequencies f_beat = |f₁ − f₂|'), 318, 282, COL.yellow, 18.5, 'center', false, 575);
    const bx0 = 44, bx1 = 594, bw = bx1 - bx0, by = 392, bAmp = 60;
    const phShift = s.u * 0.4;
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.beginPath(); c.moveTo(bx0, by); c.lineTo(bx1, by); c.stroke();
    [-1, 1].forEach(sgn => {
      c.strokeStyle = 'rgba(255,128,64,0.65)'; c.lineWidth = 2; c.setLineDash([6, 4]);
      c.beginPath();
      for (let i = 0; i <= 160; i++) {
        const u = i / 160;
        const env = Math.cos(TAU * 1.0 * u - phShift);
        const yy = by - sgn * bAmp * env;
        if (i === 0) c.moveTo(bx0 + u * bw, yy); else c.lineTo(bx0 + u * bw, yy);
      }
      c.stroke();
    });
    c.setLineDash([]);
    c.strokeStyle = COL.teal; c.lineWidth = 2.4;
    c.beginPath();
    for (let i = 0; i <= 280; i++) {
      const u = i / 280;
      const val = Math.sin(TAU * 12 * u - phShift * 6) * Math.cos(TAU * 1.0 * u - phShift);
      const yy = by - bAmp * val;
      if (i === 0) c.moveTo(bx0 + u * bw, yy); else c.lineTo(bx0 + u * bw, yy);
    }
    c.stroke(); c.restore();
    T(c, 1, L('1 秒內強弱起伏次數 ＝ |f₁ − f₂|（調音至拍頻＝0 即同頻！）', 'Loudness pulses per sec = |f₁ − f₂| (zero beats = in tune!)'), 318, 490, COL.green, 19, 'center', false, 570);

    WH.titles(c, s.u, [
      [-1, 3.8, L('總整理：固定弦與開管都是全整數倍諧音；閉管基音砍半且只剩奇數倍諧音！', 'Summary: strings & open pipes allow all integer harmonics; closed pipes allow odd multiples only!')],
      [4.0, 99, L('兩支頻率極接近的音叉同時發聲，會在時間軸上干涉出「嗚—嗚—」強弱起伏的拍音 |f₁ − f₂|！', 'Two slightly detuned forks interfere in time to produce pulsing beats at |f₁ − f₂|!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('弦管共鳴與拍音速記', 'Harmonics & Beats'), x, 96, COL.yellow, 22);
    T(c, fin(s, 5, 0.4, 0.5), L('弦／開管：1, 2, 3… f₁', 'String/Open: 1, 2, 3… f₁'), x, 148, COL.teal, 20);
    T(c, fin(s, 5, 1.0, 0.5), L('閉管：1, 3, 5… f₁（奇數）', 'Closed: 1, 3, 5… f₁ (odd)'), x, 190, COL.coral, 20);
    E(c, fin(s, 5, 1.8, 0.5), [L('氣柱測速 L₂ − L₁ = ', 'Tube L₂ − L₁ = '), { f: ['λ', '2'] }], x, 250, COL.white, 19.5);
    T(c, fin(s, 5, 2.8, 0.5), L('★ 拍音（時間干涉）：', '★ Acoustic beats:'), x, 316, COL.yellow, 20);
    P(c, fin(s, 5, 3.4, 0.5), 'f_拍 = | f₁ − f₂ |', x, 370, COL.yellow, 22);
    T(c, fin(s, 5, 4.1, 0.5), L('例 440 與 443 Hz → 每秒 3 拍', '440 & 443 Hz → 3 beats/s'), x, 432, COL.green, 19);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wpipe', {
    canvas: 'cvs-wpipe',
    steps: [9, 9, 9.5, 9.5, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
