/* ==================================================================
   waves_5_lab_ripple_1214_v1.js ｜ 動手做：水波槽雙波源節線與腹線實驗台（掛於 tab4）
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.WH) return;
  const { make, T, U, COL } = M4Lab;

  const BOX = { x: 34, y: 18, w: 600, h: 286 }, RBOX = { x: 648, y: 18, w: 278, h: 286 };
  const BAR = [
    { key: 'd', y: 348, min: 20, max: 140, step: 5, zh: '波源間距 d', en: 'Spacing d', fmt: v => v.toFixed(0) + ' mm', col: COL.teal },
    { key: 'lam', y: 416, min: 20, max: 60, step: 5, zh: '水波波長 λ', en: 'Wavelength λ', fmt: v => v.toFixed(0) + ' mm', col: COL.yellow },
    { key: 'anti', y: 484, min: 0, max: 180, step: 180, zh: '波源相位差 Δφ', en: 'Phase Δφ', fmt: v => v === 0 ? T('0° 同相', '0° In-phase') : T('180° 反相', '180° Anti'), col: COL.coral }
  ];
  const X0 = 304, X1 = 708;

  function setBar(S, b, x) {
    const f = U.clamp((x - X0) / (X1 - X0), 0, 1);
    S[b.key] = +(b.min + Math.round(f * (b.max - b.min) / b.step) * b.step).toFixed(0);
  }

  function hFrac(n, d) {
    return '<span class="fraction"><span>' + n + '</span><span>' + d + '</span></span>';
  }

  make({
    key: 'ripple', tab: 'tab4',
    titleZh: '動手做：水波槽雙波源干涉與節線計數實驗台',
    titleEn: 'Try it: ripple-tank two-source interference & line counter',
    subZh: '拖曳波源間距 d、波長 λ 與相位差 Δφ（0° 同相／180° 反相），即時驗證雙曲線腹線與節線總數。',
    subEn: 'Drag source spacing d, wavelength λ, and phase Δφ (0° or 180°) to verify nodal and antinodal counts.',
    tipZh: '挑戰：把相位差拉到「180° 反相」，並調整 d 與 λ 讓水波槽剛好出現「奇數 5 條節線」！',
    tipEn: 'Challenge: switch to 180° anti-phase and adjust d and λ to produce an ODD count of 5 nodal lines!',
    touchNone: true,
    init() { return { d: 85, lam: 30, anti: 0, drag: null }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      const isAnti = S.anti === 180;
      const info = WH.rippleCount(S.d, S.lam, isAnti);
      const scale = 2.15;
      const dPx = S.d * scale, lamPx = S.lam * scale;
      const cx = BOX.x + BOX.w / 2, cy = BOX.y + BOX.h / 2;
      const sx1 = cx - dPx / 2, sx2 = cx + dPx / 2;

      c.save();
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.clip();
      c.fillStyle = '#0a1e24'; c.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);

      c.strokeStyle = 'rgba(77,210,255,0.18)'; c.lineWidth = 1.4;
      for (let k = 1; k <= 8; k++) {
        c.beginPath(); c.arc(sx1, cy, k * lamPx, 0, Math.PI * 2); c.stroke();
        const r2 = (k - (isAnti ? 0.5 : 0)) * lamPx;
        if (r2 > 2) { c.beginPath(); c.arc(sx2, cy, r2, 0, Math.PI * 2); c.stroke(); }
      }

      info.antiOrders.forEach(ord => {
        WH.drawHyperbola(c, cx, cy, dPx, ord * lamPx, 150, { col: 'rgba(255,224,102,0.72)', lw: ord === 0 ? 3.0 : 2.3, dash: [6, 4] });
      });
      info.nodalOrders.forEach(ord => {
        WH.drawHyperbola(c, cx, cy, dPx, ord * lamPx, 150, { col: '#ff5a4d', lw: ord === 0 ? 3.6 : 3.0 });
      });

      const twiceR = S.d / S.lam * 2;
      const hitDegenerate = Math.abs(twiceR - Math.round(twiceR)) < 1e-4;
      if (hitDegenerate) {
        c.strokeStyle = 'rgba(255,128,64,0.6)'; c.lineWidth = 2.4; c.setLineDash([5, 5]);
        c.beginPath();
        c.moveTo(BOX.x + 10, cy); c.lineTo(sx1, cy);
        c.moveTo(sx2, cy); c.lineTo(BOX.x + BOX.w - 10, cy);
        c.stroke(); c.setLineDash([]);
        U.label(c, T('端點 Δr = d 退化射線（不計入雙曲線！）', 'Endpoint Δr = d ray (NOT counted!)'), cx, BOX.y + BOX.h - 20, COL.coral, 18.5);
      }

      W5.ball(c, sx1, cy, 6.5, COL.teal);
      W5.ball(c, sx2, cy, 6.5, isAnti ? COL.coral : COL.teal);
      U.label(c, 'S₁', sx1, cy + 24, COL.white, 19);
      U.label(c, 'S₂', sx2, cy + 24, COL.white, 19);
      U.label(c, T('紅實線＝節線　黃虛線＝腹線', 'Red solid = Nodal   Yellow dashed = Antinodal'), cx, BOX.y + 22, COL.white, 18.5);
      c.restore();

      c.save();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.34)';
      W5.rr(c, BOX.x, BOX.y, BOX.w, BOX.h, 12); c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.82)';
      W5.rr(c, RBOX.x, RBOX.y, RBOX.w, RBOX.h, 12); c.fill(); c.stroke();
      c.restore();

      /* 右側即時數值面板（直式分式 d/λ） */
      const rx = RBOX.x + RBOX.w / 2;
      WH.eq(c, 1, [{ f: ['d', 'λ'] }, ' = ' + info.ratio.toFixed(2)], rx, 56, COL.yellow, 21, { maxW: 250 });
      U.label(c, isAnti ? T('反相波源 (180°)', 'Anti-phase (180°)') : T('同相波源 (0°)', 'In-phase (0°)'), rx, 102, isAnti ? COL.coral : COL.teal, 20);
      U.pill(c, T('節線 ', 'Nodal: ') + info.nodalCount + T(' 條', ''), rx, 158, '#ff5a4d', 23);
      U.pill(c, T('腹線 ', 'Antinodal: ') + info.antiCount + T(' 條', ''), rx, 216, COL.yellow, 22);
      U.label(c, isAnti ? T('中央線：直線節線', 'Centre: straight NODAL') : T('中央線：直線腹線', 'Centre: straight ANTI'), rx, 270, COL.green, 19.5);

      BAR.forEach(b => {
        const kx = X0 + (X1 - X0) * (S[b.key] - b.min) / (b.max - b.min);
        U.label(c, T(b.zh, b.en), 42, b.y, COL.white, 22, 'left');
        c.save(); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,0.25)';
        c.beginPath(); c.moveTo(X0, b.y); c.lineTo(X1, b.y); c.stroke();
        c.strokeStyle = b.col; c.beginPath(); c.moveTo(X0, b.y); c.lineTo(kx, b.y); c.stroke();
        c.beginPath(); c.arc(kx, b.y, 20, 0, Math.PI * 2); c.fillStyle = b.col; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke(); c.restore();
        U.label(c, b.fmt(S[b.key]), 922, b.y, b.col, 22, 'right', b.key !== 'anti');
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
      const isAnti = S.anti === 180;
      const info = WH.rippleCount(S.d, S.lam, isAnti);
      const ratioHtml = hFrac('d', 'λ') + ' = ' + hFrac(S.d, S.lam) + ' = ' + info.ratio.toFixed(2);
      if (isAnti && info.nodalCount === 5) {
        return '<div class="lw-big lw-ok">' +
          T('挑戰成功！反相 180° 且 ', 'Challenge cleared! Anti-phase 180° with ') + ratioHtml +
          T(' 調出奇數 5 條節線 ✔', ' yields 5 nodal lines ✔') +
          '</div><div>' +
          T('反相時節線滿足 Δr = mλ &lt; d：m = 0（正中央直線節線 1 條）＋ m = 1, 2（左右各 2 條）＝ 5 條節線！',
            'Anti-phase nodal lines satisfy Δr = mλ &lt; d: m = 0 (1 central line) + m = 1, 2 (2 pairs) = 5 nodal lines!') +
          '</div>';
      }
      return '<div class="lw-big lw-c">' + ratioHtml + '　｜　' +
        T('節線：', 'Nodal: ') + info.nodalCount + T(' 條　腹線：', '   Antinodal: ') + info.antiCount + T(' 條', '') + '</div><div>' +
        T('試試看把 d 調成 λ 的整數倍（例如 d = 60 mm、λ = 30 mm）：觀察 Δr = d 為什麼不計入雙曲線條數！',
          'Try setting d to an exact multiple of λ (e.g. d = 60, λ = 30) to see why Δr = d is excluded!') +
        '</div>';
    },
    snapshot: S => ({ d: S.d, lam: S.lam, anti: S.anti })
  });
})();
