/* ==================================================================
   optics_9_film_1213_v1.js ｜ optics_9 分頁 4「★ 資優高中｜薄膜干涉與抗反射鍍膜」
   5 步：1 上下表面反射　2 膜內光程差 2nd　3 疏→密半波損失　4 肥皂膜頂端全黑　5 抗反射鍍膜 λ/4n
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, PAN = ON.PAN;

  /* ═══════════ 第 1 步：薄膜上、下兩表面的兩道同源反射光 ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const y1 = 248, y2 = 368;
    /* 薄膜橫截面 */
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.20)'; c.fillRect(42, y1, 556, y2 - y1);
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(42, y1); c.lineTo(598, y1); c.moveTo(42, y2); c.lineTo(598, y2); c.stroke();
    c.restore();

    T(c, 1, L('空氣 n₁ = 1', 'Air n₁ = 1'), 82, y1 - 26, COL.dim, 20, 'left');
    T(c, 1, L('透明薄膜（厚度 d，折射率 n）', 'Thin film (thickness d, index n)'), 320, (y1 + y2) / 2, COL.teal, 21);
    T(c, 1, L('空氣 n₃ = 1', 'Air n₃ = 1'), 82, y2 + 32, COL.dim, 20, 'left');

    /* 入射光 → 拆成 ① 上表面反射光 ＋ ② 穿入膜內下表面反射再穿出光 */
    ON.ray(c, 92, 108, 224, y1, { col: COL.yellow, lw: 4.2, pulse: s.u });
    /* 反射光 ① */
    ON.ray(c, 224, y1, 356, 108, { col: COL.coral, lw: 3.8, pulse: s.u }); /* 反射角＝入射角（dx132／dy140） */
    /* 膜內來回 ＋ 反射光 ② */
    ON.ray(c, 224, y1, 286, y2, { col: COL.teal, lw: 3.6, pulse: s.u });
    ON.ray(c, 286, y2, 348, y1, { col: COL.teal, lw: 3.6, pulse: s.u });
    ON.ray(c, 348, y1, 480, 108, { col: COL.green, lw: 3.8, pulse: s.u }); /* 與反射光 ① 平行 */
    /* 少許透射到底下 */
    ON.ray(c, 286, y2, 388, 476, { col: 'rgba(246,243,234,0.28)', lw: 2.4, dash: [5, 5], mid: false }); /* 穿出膜底回空氣，折射角回到入射角 43° */

    T(c, 1, L('反射光 ①', 'Ray 1'), 296, 112, COL.coral, 21);
    T(c, 1, L('反射光 ②', 'Ray 2'), 520, 134, COL.green, 21);

    /* 厚度 d 標線 */
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(552, y1); c.lineTo(552, y2);
    c.moveTo(544, y1); c.lineTo(560, y1); c.moveTo(544, y2); c.lineTo(560, y2); c.stroke(); c.restore();
    T(c, 1, 'd', 576, (y1 + y2) / 2, COL.yellow, 23, 'center', true);

    ON.titles(c, s.u, [
      [-1, 3.8, L('一束光照射透明薄膜時，上表面反射出第 ① 道光，下表面反射再穿出第 ② 道光', 'Light hitting a clear film splits into Ray 1 (top reflection) and Ray 2 (bottom reflection)')],
      [4.0, 99, L('兩道光來自同一束入射光（相干光），進到人眼重疊干涉，特定波長加強就顯出彩光！', 'Coherent Rays 1 and 2 interfere — boosting some colours and cancelling others!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('薄膜雙光束干涉', 'Two-beam interference'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.5, 0.5), L('薄膜本身沒有任何色素', 'Zero dye inside film'), x, 154, COL.white, 20);
    T(c, fin(s, 1, 1.4, 0.5), L('光 ①：上表面直接反射', 'Ray 1: top surface'), x, 206, COL.coral, 21);
    T(c, fin(s, 1, 2.3, 0.5), L('光 ②：膜內來回再射出', 'Ray 2: round-trip inside'), x, 258, COL.green, 21);
    P(c, fin(s, 1, 3.4, 0.5), L('兩束重疊 → 結構色彩紋', 'Structural interference'), x, 336, COL.yellow, 20);
    T(c, fin(s, 1, 4.5, 0.5), L('例：肥皂泡、油膜、蝶翼', 'Soap bubbles, oil, wings'), x, 420, COL.dim, 20);
  }

  /* ═══════════ 第 2 步：膜內波長縮短 λ/n → 等效光程差 2 n d ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const y1 = 228, y2 = 418;
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.22)'; c.fillRect(48, y1, 544, y2 - y1);
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(48, y1); c.lineTo(592, y1); c.moveTo(48, y2); c.lineTo(592, y2); c.stroke();
    c.restore();

    /* 垂直入射（稍微左右錯開方便看清去回波）：空氣波長 lamAir=76，膜內波長 lamFilm = 76 / 1.5 = 50.7（變密！） */
    ON.waveRay(c, 196, 86, 196, y1, { col: COL.yellow, lam: 76, amp: 12, ph: -s.u * 7, lw: 3.4 });
    ON.waveRay(c, 286, y1, 286, y2, { col: COL.teal, lam: 50, amp: 12, ph: -s.u * 7, lw: 3.4 });
    ON.waveRay(c, 346, y2, 346, y1, { col: COL.green, lam: 50, amp: 12, ph: -s.u * 7, lw: 3.4 });

    T(c, 1, L('真空波長 λ', 'Vacuum λ'), 122, 146, COL.yellow, 21);
    T(c, 1, L('膜內波長縮短 λ/n', 'Shorter inside: λ/n'), 474, 304, COL.teal, 21);
    T(c, 1, L('垂直來回幾何距離 = 2d', 'Round-trip distance = 2d'), 474, 348, COL.white, 20);
    P(c, 1, L('折算真空等效光程差 Δ = 2 n d', 'Optical path difference Δ = 2 n d'), 320, 476, COL.yellow, 21);

    ON.titles(c, s.u, [
      [-1, 3.8, L('垂直入射時，第 ② 道光在厚度 d 的薄膜裡多走了一去一回共 2d 的幾何路程', 'At normal incidence, Ray 2 travels an extra down-and-back geometric distance of 2d')],
      [4.0, 99, L('因為膜內波速變慢、波長縮為 λ/n，來回塞進的波數等同真空走 2nd（光程差 ＝ 2nd）！', 'Since wavelength inside shrinks to λ/n, 2d holds as many waves as 2nd in air (OPD = 2nd)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('什麼是「光程差」？', 'Optical path 2nd'), x, 96, COL.yellow, 23);
    T(c, fin(s, 2, 0.5, 0.5), L('膜內折射率 n：', 'In film of index n:'), x, 152, COL.white, 20);
    T(c, fin(s, 2, 1.1, 0.5), 'λ_film = λ ÷ n', x, 194, COL.teal, 22, 'center', true);
    T(c, fin(s, 2, 2.0, 0.5), L('來回包含幾個波長？', 'Waves in round-trip 2d:'), x, 250, COL.dim, 20);
    T(c, fin(s, 2, 2.6, 0.5), '2d ÷ (λ/n) = 2nd ÷ λ', x, 292, COL.white, 21, 'center', true);
    P(c, fin(s, 2, 3.6, 0.5), L('光程差 Δ = 2 n d', 'Optical path = 2 n d'), x, 366, COL.yellow, 23);
    T(c, fin(s, 2, 4.6, 0.5), L('但別急！還要看反射反相', 'Wait: check phase flips!'), x, 444, COL.coral, 20);
  }

  /* ═══════════ 第 3 步：疏→密反射反相 180°（半波損失） vs 密→疏不反相 ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    const xB = 344, yT = 182, yB = 402;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(28, 290); c.lineTo(610, 290); c.stroke(); c.restore();

    /* 上：疏→密 (n₁ < n₂)，反射波峰變波谷（反相 π！） */
    c.save(); c.fillStyle = 'rgba(77,210,255,0.22)'; c.fillRect(xB, 82, 256, 192);
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(xB, 82); c.lineTo(xB, 274); c.stroke(); c.restore();
    T(c, 1, L('疏 n₁=1 → 密 n₂=1.33', 'Low n₁=1 → High n₂=1.33'), 44, 98, COL.coral, 21, 'left');
    ON.waveRay(c, 58, yT - 26, xB, yT - 26, { col: COL.yellow, lam: 96, amp: 22, ph: -s.u * 6, lw: 3.4 });
    /* 反相：反向畫的波位移方向在螢幕上會鏡射，所以相位要補上 2π(xB−58)/λ，界面處才與入射波剛好相反 */
    ON.waveRay(c, xB, yT + 30, 58, yT + 30, { col: COL.coral, lam: 96, amp: 22, ph: -s.u * 6 + TAU * (xB - 58) / 96, lw: 3.4 });
    T(c, 1, L('波峰撞上 → 翻成波谷彈回（反相 180°）', 'Crest flips to trough (180° flip)'), 214, 258, COL.coral, 19.5);

    /* 下：密→疏 (n₁ > n₂)，反射波不反相（同相！） */
    c.save(); c.fillStyle = 'rgba(77,210,255,0.22)'; c.fillRect(36, 304, xB - 36, 196);
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(xB, 304); c.lineTo(xB, 500); c.stroke(); c.restore();
    T(c, 1, L('密 n₁=1.33 → 疏 n₂=1', 'High 1.33 → Low 1.0'), 358, 322, COL.green, 21, 'left');
    ON.waveRay(c, 58, yB - 26, xB, yB - 26, { col: COL.yellow, lam: 72, amp: 22, ph: -s.u * 6, lw: 3.4 });
    /* 不反相：界面處與入射波位移相同（同相） */
    ON.waveRay(c, xB, yB + 30, 58, yB + 30, { col: COL.green, lam: 72, amp: 22, ph: -s.u * 6 + TAU * (xB - 58) / 72 - Math.PI, lw: 3.4 });
    T(c, 1, L('波峰撞上 → 維持波峰彈回（不反相）', 'Crest stays crest (0° no flip)'), 214, 484, COL.green, 19.5);

    ON.titles(c, s.u, [
      [-1, 3.8, L('就像輕繩波打向重繩固定端會上下顛倒：光由「低折射率射向高折射率」反射會反相 180°！', 'Like a light rope hitting a heavy rope: low-to-high index reflection flips phase by 180°!')],
      [4.0, 99, L('反相 180° 等效多走了「半個波長 λ/2」（半波損失）；高折射率射向低折射率則不反相！', 'A 180° flip equals a half-wave shift (λ/2); high-to-low reflection has zero flip!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('反射「半波損失」', 'Reflection phase flip'), x, 96, COL.yellow, 23);
    T(c, fin(s, 3, 0.5, 0.5), L('疏 → 密 (n₁ < n₂)：', 'Low → High (n₁ < n₂):'), x, 154, COL.coral, 21);
    P(c, fin(s, 3, 1.1, 0.5), L('反相 180°（多半波 λ/2）', 'Flips 180° (+λ/2 shift)'), x, 206, COL.coral, 20);
    T(c, fin(s, 3, 2.3, 0.5), L('密 → 疏 (n₁ > n₂)：', 'High → Low (n₁ > n₂):'), x, 280, COL.green, 21);
    P(c, fin(s, 3, 2.9, 0.5), L('同相 0°（不反轉）', 'No flip (0° shift)'), x, 332, COL.green, 20);
    T(c, fin(s, 3, 4.1, 0.5), L('算薄膜一定要先數幾次反相', 'Always count phase flips!'), x, 424, COL.white, 20);
  }

  /* ═══════════ 第 4 步：直立肥皂膜（上薄下厚）為什麼最頂端變成全黑？ ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    /* 左側畫直立楔形肥皂膜剖面（上窄下寬）＋ 右半直立圓框肥皂膜正面彩帶圖（頂端全黑！） */
    const wy0 = 104, wy1 = 486;
    c.save();
    c.fillStyle = 'rgba(77,210,255,0.24)';
    c.beginPath(); c.moveTo(156, wy0); c.lineTo(162, wy0); c.lineTo(222, wy1); c.lineTo(156, wy1); c.closePath();
    c.fill();
    c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.6; c.stroke();
    c.restore();
    T(c, 1, L('重力使上薄下厚', 'Gravity wedge'), 176, 84, COL.teal, 20);
    T(c, 1, 'd → 0', 112, 134, COL.coral, 21, 'center', true);
    T(c, 1, L('反相抵消!', 'Cancels!'), 102, 168, COL.coral, 20);

    /* 正面圓鐵絲圈肥皂膜：頂端全黑帶，往下出現橫向彩虹干涉帶 */
    const fx = 434, fy = 292, fr = 152;
    c.save();
    c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.clip();
    for (let py = fy - fr; py <= fy + fr; py += 3) {
      const frac = (py - (fy - fr)) / (fr * 2); /* 0..1 對應厚度 dNm 0..780 nm */
      const dNm = frac * 760;
      if (dNm < 55) {
        const k = dNm / 55;
        c.fillStyle = 'rgb(' + Math.round(12 + 40 * k) + ',' + Math.round(20 + 48 * k) + ',' + Math.round(18 + 52 * k) + ')';
      } else {
        const rI = ON.filmInfo(dNm, 650, 1, 1.33, 1).R;
        const gI = ON.filmInfo(dNm, 540, 1, 1.33, 1).R;
        const bI = ON.filmInfo(dNm, 450, 1, 1.33, 1).R;
        c.fillStyle = 'rgb(' + Math.round(30 + 215 * rI) + ',' + Math.round(35 + 205 * gI) + ',' + Math.round(35 + 215 * bI) + ')';
      }
      c.fillRect(fx - fr, py, fr * 2, 4);
    }
    c.restore();
    c.save(); c.strokeStyle = '#d9e2dd'; c.lineWidth = 5;
    c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.stroke(); c.restore();

    P(c, 1, L('頂端極薄 d→0：全黑暗區！', 'Top d→0: pitch DARK!'), fx, fy - fr + 34, COL.coral, 20);
    T(c, 1, L('直立肥皂膜正面', 'Vertical soap film'), fx, fy + fr + 28, COL.white, 21);

    ON.titles(c, s.u, [
      [-1, 3.8, L('空氣中的肥皂膜（1 → 1.33 → 1）：前表面反相 180°、後表面不反相，兩束光天生差半波！', 'Soap film in air (1 → 1.33 → 1): front flips 180°, back does not — a half-wave offset!')],
      [4.0, 99, L('最頂端流到極薄 d → 0 時，2nd ≈ 0 但兩束剛好一正一反相消，反射呈現全黑透明！', 'At the ultrathin top (d → 0), 2nd ≈ 0 leaves the two rays opposite — turning pitch black!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('空氣中的肥皂膜', 'Soap film in air'), x, 96, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), '1.0 → 1.33 → 1.0', x, 148, COL.teal, 22, 'center', true);
    T(c, fin(s, 4, 1.2, 0.5), L('反相 1 次（天生差 λ/2）', '1 phase flip (+λ/2)'), x, 196, COL.coral, 20);
    T(c, fin(s, 4, 2.1, 0.5), L('暗紋：2nd = m λ', 'Dark: 2nd = m λ'), x, 250, COL.white, 21);
    T(c, fin(s, 4, 2.7, 0.5), L('→ d→0 (m=0) 必為全黑！', '→ d → 0 is DARK!'), x, 290, COL.coral, 20);
    P(c, fin(s, 4, 3.7, 0.5), L('亮紋：2nd = (m−½) λ', 'Bright: 2nd = (m−½) λ'), x, 362, COL.green, 21);
    T(c, fin(s, 4, 4.6, 0.5), L('最薄亮紋 d = λ ÷ (4n)', 'Min bright d = λ/(4n)'), x, 438, COL.yellow, 21);
  }

  /* ═══════════ 第 5 步：眼鏡與相機鏡頭「抗反射鍍膜」（d = λ / 4n） ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const x1 = 228, x2 = 342;
    /* 左空氣 1.00 ｜ 中間鍍膜 MgF₂ 1.38 ｜ 右鏡片玻璃 1.52 */
    c.save();
    c.fillStyle = 'rgba(51,204,153,0.22)'; c.fillRect(x1, 86, x2 - x1, 412);
    c.fillStyle = 'rgba(77,210,255,0.16)'; c.fillRect(x2, 86, 256, 412);
    c.strokeStyle = COL.green; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x1, 86); c.lineTo(x1, 498); c.stroke();
    c.strokeStyle = COL.teal;
    c.beginPath(); c.moveTo(x2, 86); c.lineTo(x2, 498); c.stroke();
    c.restore();

    T(c, 1, L('空氣\n1.00', 'Air 1.00').replace('\n', ' '), 128, 114, COL.dim, 21);
    T(c, 1, L('鍍膜 1.38', 'Coat 1.38'), (x1 + x2) / 2, 114, COL.green, 20);
    T(c, 1, L('鏡片玻璃 1.52', 'Glass 1.52'), 470, 114, COL.teal, 21);

    /* 入射綠光 */
    ON.waveRay(c, 52, 224, x1, 224, { col: COL.yellow, lam: 68, amp: 16, ph: -s.u * 6, lw: 3.4 });
    /* 反射 ①（反相 π）與 反射 ②（也反相 π ＋ 多走 2nd = λ/2 → 與 ① 正好反相抵消！） */
    ON.waveRay(c, x1, 316, 56, 316, { col: COL.coral, lam: 68, amp: 13, ph: -s.u * 6 + Math.PI, lw: 2.8 });
    ON.waveRay(c, x1, 356, 56, 356, { col: COL.green, lam: 68, amp: 13, ph: -s.u * 6, lw: 2.8 });
    T(c, 1, L('反射①與②波峰對波谷＝相消為 0！', 'Reflected 1 & 2 cancel to ZERO!'), 188, 416, COL.coral, 20);

    /* 鍍膜內與玻璃內增強透射光 */
    ON.waveRay(c, x1, 246, x2, 246, { col: COL.green, lam: 49, amp: 14, ph: -s.u * 6, lw: 3.0 });
    ON.waveRay(c, x2, 246, 584, 246, { col: COL.yellow, lam: 45, amp: 20, ph: -s.u * 6, lw: 4.2 });
    P(c, 1, L('能量 100% 轉入透射光穿過鏡片！', '100% energy goes into transmission!'), 426, 336, COL.green, 19.5);

    /* d = λ / (4n) 標線 */
    c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x1, 466); c.lineTo(x2, 466);
    c.moveTo(x1, 458); c.lineTo(x1, 474); c.moveTo(x2, 458); c.lineTo(x2, 474); c.stroke(); c.restore();
    T(c, 1, 'd = λ ÷ (4n)', (x1 + x2) / 2 + 12, 492, COL.yellow, 21, 'center', true);

    ON.titles(c, s.u, [
      [-1, 3.8, L('抗反射鍍膜（1.00 ＜ 1.38 ＜ 1.52）：前後兩界面都是疏→密，兩次都反相 180° 剛好抵消！', 'AR coating (1.00 < 1.38 < 1.52): both faces are low-to-high, so both 180° flips cancel!')],
      [4.0, 99, L('只要鍍膜厚度 d ＝ λ/(4n) 讓來回光程差 2nd ＝ λ/2，兩反射光相消，鏡片不再反光更透亮！', 'Setting thickness d = λ/(4n) makes 2nd = λ/2, cancelling glare and boosting transmission!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('眼鏡抗反射鍍膜', 'Anti-reflection coat'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), '1.00 < 1.38 < 1.52', x, 148, COL.teal, 21, 'center', true);
    T(c, fin(s, 5, 1.2, 0.5), L('兩次反射皆反相 → 同相', '2 flips cancel → in phase'), x, 196, COL.white, 20);
    T(c, fin(s, 5, 2.1, 0.5), L('要消滅反光需差半波長：', 'To cancel glare need λ/2:'), x, 250, COL.dim, 20);
    T(c, fin(s, 5, 2.7, 0.5), '2 n d = λ ÷ 2', x, 290, COL.white, 22, 'center', true);
    P(c, fin(s, 5, 3.6, 0.5), 'd_min = λ ÷ (4n)', x, 360, COL.yellow, 24, 'center', true);
    T(c, fin(s, 5, 4.6, 0.5), L('綠光 550 nm → d ≈ 100 nm', '550 nm green → d ≈ 100 nm'), x, 438, COL.green, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('ofilm', {
    canvas: 'cvs-ofilm',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
