/* waves_2_lab_speed_1212_v1.js ｜ 動手做：波速算算看（頻率 f、波長 λ 兩根滑桿畫在圖下方）
   waves_2 分頁 1 用。畫面照比例：1 cm ＝ 16 px，波從波源（左）出發，1 秒後波前到的位置＝波速 v（cm）。
   可以按「出一題」：目標波速由程式隨機給，學生自己找出 f 與 λ 的組合（答案不只一組）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const X0 = 80, PX = 16, YW = 156, A = 34;                 /* 波源 x、1 cm 的像素、波的中線 y、振幅 */
  const RY = 244;                                            /* 尺的 y */
  const SX0 = 330, SX1 = 840;                                /* 滑桿軌道 */
  const SL = { f: { y: 350, min: 1, max: 5 }, l: { y: 418, min: 2, max: 10 } };
  const TARGETS = [12, 16, 18, 20, 24, 30, 40];             /* 都至少有兩組 f×λ（f 1～5、λ 2～10） */
  const ways = v => { const r = []; for (let f = 1; f <= 5; f++) { const l = v / f; if (Number.isInteger(l) && l >= 2 && l <= 10) r.push(f + '×' + l); } return r; };
  const kx = (k, v) => SX0 + (SX1 - SX0) * (v - SL[k].min) / (SL[k].max - SL[k].min);
  function setBy(S, k, x) { const d = SL[k]; S[k] = Math.round(U.clamp((x - SX0) / (SX1 - SX0), 0, 1) * (d.max - d.min)) + d.min; }
  make({
    key: 'speed', tab: 'tab1',
    titleZh: '動手做：波速算算看', titleEn: 'Try it: work out the wave speed',
    subZh: '拖下面兩根滑桿，改變頻率 f 和波長 λ，看 1 秒後波前跑到哪裡。', subEn: 'Drag the two sliders to change f and λ, and see where the wave front is after 1 s.',
    tipZh: '挑戰：按「出一題」，自己找出 f 和 λ，讓波速剛好等於目標。答案不只一組！', tipEn: 'Challenge: press "New target" and find f and λ that give exactly that speed. There is more than one answer!',
    touchNone: true,
    init() { return { f: 3, l: 4, target: null, drag: null }; },
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'new', zh: '🎯 出一題', en: '🎯 New target', on() { let t; do { t = TARGETS[Math.floor(Math.random() * TARGETS.length)]; } while (t === S.target && TARGETS.length > 1); S.target = t; } },
        { id: 'off', zh: '✖ 取消出題', en: '✖ Clear target', on() { S.target = null; }, disabled: () => S.target == null }
      ] }];
    },
    step() { return false; },
    draw(c, S) {
      const v = S.f * S.l, xe = X0 + v * PX;
      /* 算式 */
      U.pill(c, 'v = f × λ = ' + S.f + ' × ' + S.l + ' = ' + v + ' cm/s', 480, 40, COL.yellow, 30, 'center', true);
      /* 波（從波源出發，1 秒內畫出 f 個完整的波） */
      c.setLineDash([6, 7]); c.strokeStyle = 'rgba(246,243,234,.28)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X0 - 20, YW); c.lineTo(X0 + 50 * PX + 10, YW); c.stroke(); c.setLineDash([]);
      c.strokeStyle = COL.yellow; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
      for (let x = 0; x <= v * PX; x += 2) { const y = YW - A * Math.sin(2 * Math.PI * x / (S.l * PX)); x ? c.lineTo(X0 + x, y) : c.moveTo(X0, y); }
      c.stroke();
      /* 第 n 個波的編號 */
      for (let i = 0; i < S.f; i++) { const cx = X0 + (i + 0.5) * S.l * PX; if (S.l * PX >= 30) U.label(c, String(i + 1), cx, YW - A - 16, COL.teal, 22, 'center', true); }
      /* 波源與波前 */
      c.fillStyle = COL.coral; c.beginPath(); c.arc(X0, YW, 11, 0, Math.PI * 2); c.fill();
      U.label(c, T('波源', 'Source'), X0, YW + A + 4, COL.coral, 22);
      c.setLineDash([5, 6]); c.strokeStyle = COL.green; c.lineWidth = 3; c.beginPath(); c.moveTo(xe, YW - A - 8); c.lineTo(xe, RY); c.stroke(); c.setLineDash([]);
      if (xe < 700) U.label(c, T('1 秒後的波前', 'Front after 1 s'), xe + 14, YW - 2, COL.green, 22, 'left');
      else U.label(c, T('1 秒後的波前', 'Front after 1 s'), xe - 12, YW - A - 40, COL.green, 22, 'right');
      /* 尺 */
      c.strokeStyle = COL.white; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, RY); c.lineTo(X0 + 50 * PX, RY); c.stroke();
      for (let i = 0; i <= 50; i++) { const x = X0 + i * PX, L = i % 10 === 0 ? 14 : (i % 5 === 0 ? 10 : 6); c.lineWidth = 2; c.beginPath(); c.moveTo(x, RY); c.lineTo(x, RY + L); c.stroke(); if (i % 10 === 0) U.label(c, String(i), x, RY + 30, COL.dim, 22, 'center', true); }
      U.label(c, 'cm', X0 + 50 * PX + 34, RY + 30, COL.dim, 22);
      c.strokeStyle = COL.green; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.moveTo(X0, RY); c.lineTo(xe, RY); c.stroke();
      /* 一個波長 */
      const lx1 = X0 + S.l * PX; c.strokeStyle = COL.coral; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, RY - 14); c.lineTo(lx1, RY - 14); c.stroke();
      c.beginPath(); c.moveTo(X0, RY - 22); c.lineTo(X0, RY - 6); c.moveTo(lx1, RY - 22); c.lineTo(lx1, RY - 6); c.stroke();
      U.label(c, 'λ = ' + S.l + ' cm', Math.min(lx1 + 8, 700), RY - 34, COL.coral, 22, lx1 + 8 > 700 ? 'right' : 'left', true);
      /* 滑桿 */
      [['f', COL.teal, T('頻率 f', 'Frequency f'), S.f + ' Hz'], ['l', COL.coral, T('波長 λ', 'Wavelength λ'), S.l + ' cm']].forEach(([k, col, name, val]) => {
        const d = SL[k], x = kx(k, S[k]);
        U.label(c, name, 50, d.y, col, 24, 'left');
        U.label(c, val, 905, d.y, COL.white, 24, 'right', true);
        c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)'; c.beginPath(); c.moveTo(SX0, d.y); c.lineTo(SX1, d.y); c.stroke();
        c.strokeStyle = col; c.beginPath(); c.moveTo(SX0, d.y); c.lineTo(x, d.y); c.stroke();
        for (let v2 = d.min; v2 <= d.max; v2++) { c.fillStyle = 'rgba(246,243,234,.5)'; c.beginPath(); c.arc(kx(k, v2), d.y, 4, 0, Math.PI * 2); c.fill(); }
        c.beginPath(); c.arc(x, d.y, 22, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
      });
      /* 目標 */
      if (S.target != null) {
        const ok = v === S.target;
        U.pill(c, ok ? T('✔ 達成！v = ' + v + ' cm/s', '✔ Got it! v = ' + v + ' cm/s') : T('🎯 目標：波速 ' + S.target + ' cm/s（現在 ' + v + '）', '🎯 Target: ' + S.target + ' cm/s (now ' + v + ')'), 480, 492, ok ? COL.green : COL.yellow, 28, 'center', true);
      }
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') {
        const k = Math.abs(y - SL.f.y) <= 40 ? 'f' : (Math.abs(y - SL.l.y) <= 40 ? 'l' : null);
        if (!k) return false; S.drag = k; setBy(S, k, x); return true;
      }
      if (S.drag) { setBy(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      const v = S.f * S.l;
      let h = '<div class="lw-big lw-y">' + T('1 秒內 ' + S.f + ' 個波 × 每個 ' + S.l + ' cm ＝ ' + v + ' cm', S.f + ' waves in 1 s × ' + S.l + ' cm each = ' + v + ' cm') + '</div>';
      h += '<div>' + T('波速 v ＝ f × λ ＝ ' + S.f + ' × ' + S.l + ' ＝ ' + v + ' cm/s', 'v = f × λ = ' + S.f + ' × ' + S.l + ' = ' + v + ' cm/s') + '</div>';
      if (S.target != null) {
        h += v === S.target ? '<div class="lw-ok">' + T('達成！答案不只一組，可以再找找：' + ways(S.target).join('、') + '。', 'Got it! There is more than one answer: ' + ways(S.target).join(', ') + '.') + '</div>'
          : '<div class="lw-bad">' + T('目標 ' + S.target + ' cm/s，現在是 ' + v + ' cm/s。想一想 f × λ 要等於多少。', 'Target ' + S.target + ' cm/s, now ' + v + ' cm/s. What must f × λ be?') + '</div>';
      }
      h += '<div style="color:#a3b8b0">' + T('提醒：同一種介質的波速是固定的，頻率變大時波長會變短；這裡兩根滑桿分開調，是讓你練習 v = f × λ 的算法。', 'Note: in one medium the speed is fixed, so a higher frequency means a shorter wavelength; here the sliders are separate so you can practise v = f × λ.') + '</div>';
      return h;
    },
    snapshot: S => ({ f: S.f, l: S.l, target: S.target })
  });
})();
