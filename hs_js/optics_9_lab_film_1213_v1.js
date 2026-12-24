/* ==================================================================
   optics_9_lab_film_1213_v1.js ｜ 動手做：薄膜干涉與抗反射鍍膜實驗台（掛於 tab4）
   上層空氣 n₁＝1.00、薄膜折射率 n₂＝1.38，三根畫布內滑桿（AGENTS 3.5）：
     薄膜厚度 d（0～600 nm）、入射波長 λ（400～700 nm）、底層折射率 n₃（1.00～1.65）
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.ON) return;
  const { make, T, U, COL } = M4Lab;

  const BOX = { x: 34, y: 18, w: 600, h: 286 }, RBOX = { x: 648, y: 18, w: 278, h: 286 };
  const N1 = 1.00, N2 = 1.38;
  const BAR = [
    { key: 'd', y: 348, min: 0, max: 600, step: 5, zh: '薄膜厚度 d', en: 'Thickness d', fmt: v => v.toFixed(0) + ' nm', col: COL.teal },
    { key: 'lam', y: 416, min: 400, max: 700, step: 10, zh: '入射波長 λ', en: 'Wavelength λ', fmt: v => v.toFixed(0) + ' nm', col: COL.yellow },
    { key: 'n3', y: 484, min: 1.00, max: 1.65, step: 0.05, zh: '底層折射率 n₃', en: 'Substrate n₃', fmt: v => v.toFixed(2), col: COL.green }
  ];
  const X0 = 304, X1 = 736;

  function setBar(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(2);
  }

  make({
    key: 'film', tab: 'tab4',
    titleZh: '動手做：肥皂膜與抗反射鍍膜干涉實驗台',
    titleEn: 'Try it: soap-film & anti-reflection coating bench',
    subZh: '拖曳薄膜厚度 d、色光波長 λ 與底層折射率 n₃（n₃＝1.00 為懸空薄膜，n₃≥1.50 為玻璃鏡片鍍膜）。',
    subEn: 'Drag film thickness d, wavelength λ, and substrate n₃ (1.00 = film in air, ≥1.50 = coating on glass).',
    tipZh: '挑戰：把底層調成玻璃（n₃ ≥ 1.50）、綠光 λ ＝ 550 nm，找出最薄的「零反光抗反射鍍膜」厚度 d！',
    tipEn: 'Challenge: set glass base (n₃ ≥ 1.50) and 550 nm green light, then find the thinnest zero-glare d!',
    touchNone: true,
    init() { return { d: 200, lam: 550, n3: 1.00, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const info = ON.filmInfo(S.d, S.lam, N1, N2, S.n3);
      const rgb = ON.wavelengthRGB(S.lam), lCol = ON.rgbStr(rgb);
      const yTop = 132, hFilm = Math.max(14, Math.round(16 + (S.d / 600) * 86)), yBot = yTop + hFilm;

      /* 左側光學盒 */
      c.save();
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.clip();
      /* 薄膜層與底層介質 */
      c.fillStyle = 'rgba(77,210,255,0.22)';
      c.fillRect(BOX.x, yTop, BOX.w, hFilm);
      const subAlpha = (S.n3 - 1) * 0.34;
      if (subAlpha > 0.01) {
        c.fillStyle = 'rgba(51,204,153,' + subAlpha.toFixed(3) + ')';
        c.fillRect(BOX.x, yBot, BOX.w, BOX.y + BOX.h - yBot);
      }
      c.strokeStyle = '#8ee4ff'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(BOX.x, yTop); c.lineTo(BOX.x + BOX.w, yTop); c.stroke();
      c.strokeStyle = info.noBack ? 'rgba(246,243,234,0.2)' : COL.green;
      c.beginPath(); c.moveTo(BOX.x, yBot); c.lineTo(BOX.x + BOX.w, yBot); c.stroke();

      /* 介質標籤 */
      U.label(c, T('空氣 n₁ = 1.00', 'Air n₁ = 1.00'), BOX.x + 16, 46, COL.dim, 20, 'left');
      U.label(c, T('薄膜 n₂ = 1.38', 'Film n₂ = 1.38'), BOX.x + 16, yTop + hFilm / 2, COL.teal, 20, 'left');
      U.label(c, (S.n3 > 1.44 ? T('玻璃底層 n₃ = ', 'Glass n₃ = ') : T('底層 n₃ = ', 'Base n₃ = ')) + S.n3.toFixed(2),
        BOX.x + 16, BOX.y + BOX.h - 24, COL.green, 20, 'left');

      /* 入射波、合成反射波（振幅 ∝ √R）與透射波（振幅 ∝ √(1−R)） */
      const lamDraw = 44 + ((S.lam - 400) / 300) * 28;
      ON.ray(c, 250, 32, 316, yTop, { col: lCol, lw: 4.2 });
      if (!info.noBack && S.d > 4) {
        ON.ray(c, 316, yTop, 348, yBot, { col: lCol, lw: 2.8, mid: false, a: 0.75 });
        ON.ray(c, 348, yBot, 380, yTop, { col: lCol, lw: 2.8, mid: false, a: 0.75 });
      }
      /* 合成反射波 */
      const ampRef = 18 * Math.sqrt(info.R);
      if (ampRef > 1.2) {
        ON.waveRay(c, 364, yTop - 4, 496, 36, { col: lCol, lam: lamDraw, amp: ampRef, lw: 3.6 });
      } else {
        ON.ray(c, 364, yTop - 4, 496, 36, { col: 'rgba(255,128,64,0.45)', lw: 2.4, dash: [5, 5], mid: false });
      }
      /* 透射波 */
      const ampTr = 18 * Math.sqrt(Math.max(0, 1 - info.R * 0.85));
      ON.waveRay(c, 354, yBot + 4, 434, BOX.y + BOX.h - 16, { col: lCol, lam: lamDraw / S.n3, amp: ampTr, lw: 3.4 });

      /* 兩界面反相標記 */
      U.label(c, info.flip1 ? T('上界面：反相 180°', 'Top: 180° flip') : '0°', 494, yTop - 16, COL.coral, 19.5, 'center');
      if (!info.noBack) {
        U.label(c, info.flip2 ? T('下界面：反相 180°', 'Bot: 180° flip') : T('下界面：不反相 0°', 'Bot: no flip 0°'),
          494, yBot + 20, info.flip2 ? COL.coral : COL.green, 19.5, 'center');
      }
      c.restore();

      c.save();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.34)';
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.82)';
      W5.rr(c, RBOX.x, RBOX.y, RBOX.w, RBOX.h, 12); c.fill(); c.stroke();
      c.restore();

      /* 右側即時數值面板 */
      const rx = RBOX.x + RBOX.w / 2;
      const opd = 2 * N2 * S.d;
      U.label(c, '2nd = ' + opd.toFixed(0) + ' nm', rx, 58, COL.white, 21, 'center', true);
      U.label(c, '2nd/λ = ' + (opd / S.lam).toFixed(2), rx, 98, COL.yellow, 21, 'center', true);

      if (info.noBack) {
        U.pill(c, T('n₂ ≈ n₃ 無下反射', 'n₂ ≈ n₃ (no 2nd ray)'), rx, 162, COL.dim, 20);
        U.label(c, T('薄膜與底層合為一體', 'Film matches substrate'), rx, 224, COL.white, 20);
      } else {
        const pct = Math.round(info.R * 100);
        U.pill(c, T('反射強度 ', 'Reflected ') + pct + '%', rx, 158, pct <= 3 ? COL.green : (pct >= 90 ? lCol : COL.teal), 22);
        const flipMsg = info.netFlip
          ? T('反相 1 次（肥皂膜型）', '1 flip (soap-film mode)')
          : T('反相 2 次抵消（鍍膜型）', '2 flips cancel (AR mode)');
        U.label(c, flipMsg, rx, 216, info.netFlip ? COL.coral : COL.green, 20);
        const stateMsg = pct <= 3
          ? T('破壞性相消（零反光！）', 'Destructive (zero glare!)')
          : (pct >= 92 ? T('建設性加強（反射最亮）', 'Constructive peak!') : T('部分干涉過渡區', 'Partial interference'));
        U.label(c, stateMsg, rx, 262, pct <= 3 ? COL.green : COL.white, 20);
      }

      /* 三根畫布內滑桿 */
      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min);
        const barCol = b.key === 'lam' ? lCol : b.col;
        U.label(c, T(b.zh, b.en), 42, b.y, COL.white, 22, 'left');
        c.save(); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,0.25)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = barCol; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 20, 0, Math.PI * 2); c.fillStyle = barCol; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
        U.label(c, b.fmt(S[b.key]), 918, b.y, barCol, 24, 'right', true);
      });
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') {
        const b = BAR.find(q => Math.abs(y - q.y) < 34 && x > X0 - 38 && x < X1 + 38);
        if (!b) return false;
        S.drag = b; setBar(S, b, x); return true;
      }
      if (S.drag) { setBar(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      const info = ON.filmInfo(S.d, S.lam, N1, N2, S.n3);
      const hitAR = S.n3 >= 1.49 && S.lam === 550 && S.d >= 95 && S.d <= 105 && info.R < 0.02;
      if (hitAR) {
        return '<div class="lw-big lw-ok">' +
          T('挑戰成功！d = ' + S.d + ' nm ≈ λ/(4n₂) 達成四分之一波長抗反射鍍膜（反射 0%）✔',
            'Challenge cleared! d = ' + S.d + ' nm ≈ λ/(4n₂) achieves quarter-wave anti-reflection (0% glare) ✔') +
          '</div><div>' +
          T('550 ÷ (4 × 1.38) ≈ 99.6 nm：兩次 180° 反相抵消後，2nd ≈ λ/2 使反射光完全相消、全數透入鏡片！',
            '550 ÷ (4 × 1.38) ≈ 99.6 nm: both 180° flips cancel, and 2nd ≈ λ/2 eliminates reflected glare!') +
          '</div>';
      }
      const pct = Math.round(info.R * 100);
      return '<div class="lw-big lw-c">2nd = ' + (2 * N2 * S.d).toFixed(0) + ' nm　｜　' +
        T('相對反射強度：', 'Relative reflectance: ') + pct + '%</div><div>' +
        T('觀察：當 n₃ = 1.00（懸空肥皂膜）且 d = 0 nm 時反射為 0% 全黑；把 n₃ 拉到 1.55（玻璃）時 d ≈ 100 nm 才會消光！',
          'At n₃ = 1.00 (soap film), d = 0 nm is dark (0%); on glass (n₃ = 1.55), d ≈ 100 nm cancels glare!') +
        '</div>';
    },
    snapshot: S => ({ d: S.d, lam: S.lam, n3: S.n3 })
  });
})();
