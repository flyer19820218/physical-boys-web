/* ==================================================================
   optics_7_lab_snell_1212_v1.js ｜ 動手做：司乃耳定律與臨界角實驗台（掛於 tab4）
   三根畫布內滑桿（AGENTS 3.5：滑桿直接畫在圖正下方，不放固定值快捷鈕）：
     入射角 θ₁（0°～85°）、上層折射率 n₁（1.00～2.00）、下層折射率 n₂（1.00～2.00）
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OR) return;
  const { make, T, U, COL } = M4Lab;
  const DEG = OR.DEG, RAD = OR.RAD;

  const BOX = { x: 34, y: 18, w: 892, h: 286 }, CX = 340, IY = 161, R = 122;
  const BAR = [
    { key: 'th1', y: 348, min: 0, max: 85, step: 1, zh: '入射角 θ₁', en: 'Angle θ₁', fmt: v => v.toFixed(0) + '°', col: COL.yellow },
    { key: 'n1', y: 416, min: 1.00, max: 2.00, step: 0.05, zh: '上層折射率 n₁', en: 'Top index n₁', fmt: v => v.toFixed(2), col: COL.teal },
    { key: 'n2', y: 484, min: 1.00, max: 2.00, step: 0.05, zh: '下層折射率 n₂', en: 'Bot index n₂', fmt: v => v.toFixed(2), col: COL.green }
  ];
  const X0 = 304, X1 = 736;

  function setBar(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(2);
  }

  make({
    key: 'snell', tab: 'tab4',
    titleZh: '動手做：司乃耳定律與臨界角實驗台',
    titleEn: 'Try it: Snell\'s law & critical angle bench',
    subZh: '拖曳三根滑桿，觀察折射光、部分反射光與全反射如何隨 n₁、n₂、θ₁ 即時變化。',
    subEn: 'Drag the three sliders to test refraction, critical angle, and total internal reflection.',
    tipZh: '挑戰：調出臨界角剛好 30.0° 的介質組合，再把 θ₁ 拉過 30° 觸發全反射！',
    tipEn: 'Challenge: set up a pair of media with θ_c = 30.0°, then push θ₁ past 30° for total reflection!',
    touchNone: true,
    init() { return { th1: 40, n1: 1.50, n2: 1.00, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const th1 = S.th1 * DEG, sn = OR.snell(S.n1, S.n2, th1);

      /* 光學盒：上層 n₁、下層 n₂（折射率愈大底色愈濃） */
      c.save();
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.clip();
      const a1 = 0.06 + (S.n1 - 1) * 0.28, a2 = 0.06 + (S.n2 - 1) * 0.28;
      c.fillStyle = 'rgba(77,210,255,' + a1.toFixed(3) + ')';
      c.fillRect(BOX.x, BOX.y, BOX.w, IY - BOX.y);
      c.fillStyle = 'rgba(51,204,153,' + a2.toFixed(3) + ')';
      c.fillRect(BOX.x, IY, BOX.w, BOX.y + BOX.h - IY);

      /* 量角器淡圓弧與界面、法線 */
      c.strokeStyle = 'rgba(246,243,234,0.16)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(CX, IY, 96, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.78)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(BOX.x + 12, IY); c.lineTo(BOX.x + 600, IY); c.stroke();
      OR.normalLine(c, CX, BOX.y + 12, CX, BOX.y + BOX.h - 12, 0.85);

      /* 若 n₁ > n₂，畫出臨界角虛線提示 */
      if (sn.thc != null) {
        c.strokeStyle = 'rgba(255,128,64,0.48)'; c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(CX, IY); c.lineTo(CX - Math.sin(sn.thc) * R, IY - Math.cos(sn.thc) * R); c.stroke();
        c.setLineDash([]);
      }

      /* 入射光（左上 → 中心）、反射光（中心 → 右上）、折射光（中心 → 右下） */
      OR.ray(c, CX - Math.sin(th1) * R, IY - Math.cos(th1) * R, CX, IY, { col: COL.yellow, lw: 4.4 });
      OR.ray(c, CX, IY, CX + Math.sin(th1) * R, IY - Math.cos(th1) * R,
        { col: COL.coral, lw: sn.tir ? 4.5 : 2.6, a: sn.tir ? 1 : 0.36 });
      if (!sn.tir) {
        OR.ray(c, CX, IY, CX + Math.sin(sn.th2) * R, IY + Math.cos(sn.th2) * R, { col: COL.teal, lw: 4.4 });
        if (S.th1 > 2) OR.angleArc(c, CX, IY, 52, Math.PI / 2, Math.PI / 2 - sn.th2, COL.teal, (sn.th2 * RAD).toFixed(1) + '°', { rLab: 76, size: 21 });
      }
      if (S.th1 > 2) OR.angleArc(c, CX, IY, 48, -Math.PI / 2, -Math.PI / 2 - th1, COL.yellow, S.th1 + '°', { rLab: 72, size: 21 });
      c.restore();

      c.save(); c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.34)';
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.stroke(); c.restore();

      U.label(c, 'n₁ = ' + S.n1.toFixed(2), BOX.x + 18, BOX.y + 28, COL.teal, 22, 'left', true);
      U.label(c, 'n₂ = ' + S.n2.toFixed(2), BOX.x + 18, BOX.y + BOX.h - 26, COL.green, 22, 'left', true);

      /* 右側即時數值面板（在 BOX 右半 x: 646..912） */
      const rx = 778, prod = S.n1 * Math.sin(th1);
      U.label(c, 'n₁ sinθ₁ = ' + prod.toFixed(3), rx, 66, COL.yellow, 22, 'center', true);
      if (sn.tir) {
        U.pill(c, T('全反射 TIR！', 'Total Reflection!'), rx, 126, COL.coral, 23);
        U.label(c, T('折射光消失（100% 反射）', 'No refracted ray'), rx, 182, COL.white, 20);
      } else {
        U.pill(c, 'θ₂ = ' + (sn.th2 * RAD).toFixed(1) + '°', rx, 126, COL.teal, 24, 'center', true);
        U.label(c, 'n₂ sinθ₂ = ' + (S.n2 * Math.sin(sn.th2)).toFixed(3), rx, 182, COL.green, 22, 'center', true);
      }
      const tcStr = sn.thc != null ? (T('臨界角 θ_c = ', 'Critical θ_c = ') + (sn.thc * RAD).toFixed(1) + '°') : T('n₁ ≤ n₂（無臨界角）', 'n₁ ≤ n₂ (no θ_c)');
      U.label(c, tcStr, rx, 248, sn.thc != null ? COL.coral : COL.dim, 21);

      /* 三根畫布內滑桿 */
      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min);
        U.label(c, T(b.zh, b.en), 42, b.y, COL.white, 22, 'left');
        c.save(); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,0.25)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = b.col; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 20, 0, Math.PI * 2); c.fillStyle = b.col; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
        U.label(c, b.fmt(S[b.key]), 918, b.y, b.col, 24, 'right', true);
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
      const th1 = S.th1 * DEG, sn = OR.snell(S.n1, S.n2, th1);
      const hit30 = sn.thc != null && Math.abs(sn.thc * RAD - 30) < 0.15 && sn.tir;
      if (hit30) {
        return '<div class="lw-big lw-ok">' + T('挑戰成功！θ_c = 30.0° 且已觸發全反射 ✔', 'Challenge cleared! θ_c = 30.0° with Total Internal Reflection ✔') + '</div><div>' +
          T('n₁ = 2.00、n₂ = 1.00 時 sinθ_c = 1/2 → θ_c = 30.0°。', 'With n₁ = 2.00 and n₂ = 1.00, sinθ_c = 1/2 → θ_c = 30.0°.') + '</div>';
      }
      const head = sn.tir
        ? T('全反射發生中（θ₁ = ' + S.th1 + '° > θ_c = ' + (sn.thc * RAD).toFixed(1) + '°）', 'Total Internal Reflection (θ₁ = ' + S.th1 + '° > θ_c = ' + (sn.thc * RAD).toFixed(1) + '°)')
        : ('n₁ sinθ₁ = n₂ sinθ₂ = ' + (S.n1 * Math.sin(th1)).toFixed(3) + '  →  θ₂ = ' + (sn.th2 * RAD).toFixed(1) + '°');
      return '<div class="lw-big lw-c">' + head + '</div><div>' +
        T('觀察：只有 n₁ > n₂ 且 θ₁ > θ_c 時，折射光才會消失並 100% 反射回原介質。', 'Total reflection occurs only when n₁ > n₂ and θ₁ exceeds θ_c.') + '</div>';
    },
    snapshot: S => ({ th1: S.th1, n1: S.n1, n2: S.n2 })
  });
})();
