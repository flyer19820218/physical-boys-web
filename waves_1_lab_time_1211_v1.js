/* waves_1_lab_time_1211_v1.js ｜ 動手做：自己拉時間、自己挑介質點（舊版時間滑桿的升級版） */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const X0 = 90, LAM = 320, A = 95, Y0 = 245, GAP = 20, N = 40;      /* 波源在 X0；2 個波長多一點 */
  const SX0 = 170, SX1 = 800, SY = 470, TMAX = 2;
  const ph = (i, t) => t - i * GAP / LAM;                             /* 該點收到波以後經過幾個週期（<0 還沒收到） */
  const disp = (i, t) => ph(i, t) <= 0 ? 0 : A * Math.sin(2 * Math.PI * ph(i, t));
  const px = i => X0 + i * GAP;
  const num = t => (Math.round(t * 100) / 100).toFixed(2);
  function motion(S) {
    const p = ph(S.sel, S.t);
    if (p <= 0) return ['波還沒傳到這個點，它靜止不動。', 'The wave has not reached this point yet.'];
    const f = p - Math.floor(p);
    if (Math.abs(f - 0.25) < 0.02) return ['它在波峰（最高點），下一刻往下。', 'It is at a crest; next it moves down.'];
    if (Math.abs(f - 0.75) < 0.02) return ['它在波谷（最低點），下一刻往上。', 'It is at a trough; next it moves up.'];
    return (f < 0.25 || f > 0.75) ? ['它正在往上動。', 'It is moving up.'] : ['它正在往下動。', 'It is moving down.'];
  }
  function setT(S, x) {
    let t = U.clamp((x - SX0) / (SX1 - SX0), 0, 1) * TMAX;
    const q = Math.round(t * 4) / 4; if (Math.abs(t - q) < 0.035) t = q;
    S.t = t;
  }
  make({
    key: 'time', tab: 'tab4',
    titleZh: '動手做：自己當時間的主人', titleEn: 'Try it: you control time',
    subZh: '拖下面的時間桿；再點任何一個介質點，盯著它看。', subEn: 'Drag the time bar, then tap any point and follow it.',
    tipZh: '挑戰：找一個時間，讓你選的點剛好在波峰。它有沒有往右跑？', tipEn: 'Challenge: put your point exactly on a crest. Did it ever move right?',
    touchNone: true,
    init() { return { t: 0.75, sel: 8, drag: false }; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      c.setLineDash([6, 7]); c.strokeStyle = 'rgba(246,243,234,.3)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(40, Y0); c.lineTo(920, Y0); c.stroke(); c.setLineDash([]);
      /* 選到的點：上下的活動範圍 */
      c.strokeStyle = 'rgba(255,90,77,.5)'; c.lineWidth = 3; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(px(S.sel), Y0 - A - 14); c.lineTo(px(S.sel), Y0 + A + 14); c.stroke(); c.setLineDash([]);
      c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath();
      for (let x = 0; x <= N * GAP; x += 3) { const y = Y0 - disp(x / GAP, S.t); x ? c.lineTo(X0 + x, y) : c.moveTo(X0, y); }
      c.stroke();
      for (let i = N; i >= 0; i--) {
        const y = Y0 - disp(i, S.t), me = i === S.sel;
        c.beginPath(); c.arc(px(i), y, me ? 13 : (i === 0 ? 11 : 6), 0, Math.PI * 2);
        c.fillStyle = me ? '#ff5a4d' : (i === 0 ? COL.teal : COL.white); c.fill();
        if (me) { c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
      }
      U.label(c, T('波源', 'Source'), X0 - 42, Y0 - 24, COL.teal, 22);
      U.pill(c, 't = ' + num(S.t) + ' T', 250, 56, COL.yellow, 28, 'center', true);
      U.pill(c, T('波前進了 ', 'Wave moved ') + num(S.t) + ' λ', 650, 56, COL.green, 26);
      /* 時間桿 */
      c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)';
      c.beginPath(); c.moveTo(SX0, SY); c.lineTo(SX1, SY); c.stroke();
      const kx = SX0 + (SX1 - SX0) * S.t / TMAX;
      c.strokeStyle = COL.teal; c.beginPath(); c.moveTo(SX0, SY); c.lineTo(kx, SY); c.stroke();
      ['0', '½T', '1T', '1½T', '2T'].forEach((s, i) => U.label(c, s, SX0 + (SX1 - SX0) * i / 4, SY + 40, COL.dim, 22, 'center', true));
      c.beginPath(); c.arc(kx, SY, 22, 0, Math.PI * 2); c.fillStyle = COL.teal; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
      U.label(c, T('時間', 'Time'), 105, SY, COL.teal, 24);
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = false; return false; }
      if (type === 'down') {
        if (y > 410) { S.drag = true; setT(S, x); return true; }
        S.sel = U.clamp(Math.round((x - X0) / GAP), 0, N); return true;
      }
      if (S.drag) { setT(S, x); return true; }
      return false;
    },
    result(S) { const m = motion(S); return '<div class="lw-big lw-c">' + T(m[0], m[1]) + '</div><div>' + T('紅點只會在虛線上下移動，往右跑的是波的形狀。', 'The red point only moves along the dashed line; the shape is what travels right.') + '</div>'; },
    snapshot: S => ({ t: S.t, sel: S.sel })
  });
})();
