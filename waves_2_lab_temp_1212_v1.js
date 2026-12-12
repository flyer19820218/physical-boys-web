/* waves_2_lab_temp_1212_v1.js ｜ 動手做：拉氣溫，看聲速怎麼變（氣溫滑桿畫在圖下方）
   waves_2 分頁 5 用。v = 331 + 0.6 × t（空氣，m/s）。圖：氣溫 t（橫軸 0～40 °C）對聲速 v（縱軸 325～360 m/s）的直線。
   「出一題」：給目標聲速（343、349、337、346 m/s），學生自己找出氣溫（都是整數 °C）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const GX0 = 130, GX1 = 850, GY0 = 288, GY1 = 100;             /* 圖的範圍：t 0～40 在 x，v 325～360 在 y */
  const VMIN = 325, VMAX = 360, TMAX = 40;
  const SX0 = 130, SX1 = 850, SY = 416;                         /* 滑桿軌道 */
  const TARGETS = [343, 349, 337, 346];                         /* 對應 20、30、10、25 °C */
  const vOf = t => 331 + 0.6 * t;
  const gx = t => GX0 + (GX1 - GX0) * t / TMAX;
  const gy = v => GY0 + (GY1 - GY0) * (v - VMIN) / (VMAX - VMIN);
  const r1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');
  function setT(S, x) { S.t = Math.round(U.clamp((x - SX0) / (SX1 - SX0), 0, 1) * TMAX); }
  make({
    key: 'temp', tab: 'tab5',
    titleZh: '動手做：拉氣溫，看聲速', titleEn: 'Try it: change the temperature',
    subZh: '拖下面的氣溫桿，看聲速的點在直線上怎麼跑。', subEn: 'Drag the temperature bar and watch the point move along the line.',
    tipZh: '挑戰：按「出一題」，找出讓聲速剛好等於目標的氣溫（整數）。', tipEn: 'Challenge: press "New target" and find the whole-number temperature that gives that speed.',
    touchNone: true,
    init() { return { t: 15, target: null, drag: false }; },
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'new', zh: '🎯 出一題', en: '🎯 New target', on() { let t; do { t = TARGETS[Math.floor(Math.random() * TARGETS.length)]; } while (t === S.target); S.target = t; } },
        { id: 'off', zh: '✖ 取消出題', en: '✖ Clear target', on() { S.target = null; }, disabled: () => S.target == null }
      ] }];
    },
    step() { return false; },
    draw(c, S) {
      const v = vOf(S.t), px = gx(S.t), py = gy(v);
      U.pill(c, 'v = 331 + 0.6 × ' + S.t + ' = ' + r1(v) + ' m/s', 480, 40, COL.yellow, 30, 'center', true);
      /* 座標軸與格線 */
      c.lineCap = 'butt'; c.strokeStyle = 'rgba(246,243,234,.18)'; c.lineWidth = 1.5;
      [331, 337, 343, 349, 355].forEach(vv => { c.beginPath(); c.moveTo(GX0, gy(vv)); c.lineTo(GX1, gy(vv)); c.stroke(); U.label(c, String(vv), GX0 - 14, gy(vv), COL.dim, 22, 'right', true); });
      [0, 10, 20, 30, 40].forEach(tt => { c.beginPath(); c.moveTo(gx(tt), GY1); c.lineTo(gx(tt), GY0); c.stroke(); U.label(c, String(tt), gx(tt), GY0 + 26, COL.dim, 22, 'center', true); });
      c.strokeStyle = COL.white; c.lineWidth = 3; c.beginPath(); c.moveTo(GX0, GY1 - 6); c.lineTo(GX0, GY0); c.lineTo(GX1 + 8, GY0); c.stroke();
      U.label(c, T('聲速 v（m/s）', 'v (m/s)'), GX0 + 6, GY1 - 20, COL.dim, 22, 'left');
      U.label(c, T('氣溫 t（°C）', 't (°C)'), GX1, GY0 + 56, COL.dim, 22, 'right');
      /* 直線 v = 331 + 0.6 t */
      c.strokeStyle = COL.teal; c.lineWidth = 4; c.beginPath(); c.moveTo(gx(0), gy(vOf(0))); c.lineTo(gx(TMAX), gy(vOf(TMAX))); c.stroke();
      /* 目標線 */
      if (S.target != null) { c.setLineDash([10, 8]); c.strokeStyle = COL.green; c.lineWidth = 3; c.beginPath(); c.moveTo(GX0, gy(S.target)); c.lineTo(GX1, gy(S.target)); c.stroke(); c.setLineDash([]); U.label(c, T('目標 ', 'Target ') + S.target, GX1 - 6, gy(S.target) - 18, COL.green, 22, 'right', true); }
      /* 目前的點與投影線 */
      c.setLineDash([5, 6]); c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px, GY0); c.lineTo(px, py); c.lineTo(GX0, py); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(px, py, 13, 0, Math.PI * 2); c.fillStyle = COL.yellow; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
      /* 滑桿 */
      U.label(c, T('氣溫 t', 'Temp t'), 50, SY - 34, COL.coral, 24, 'left');
      U.label(c, S.t + ' °C', 905, SY - 34, COL.white, 26, 'right', true);
      c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)'; c.beginPath(); c.moveTo(SX0, SY); c.lineTo(SX1, SY); c.stroke();
      const kx = SX0 + (SX1 - SX0) * S.t / TMAX; c.strokeStyle = COL.coral; c.beginPath(); c.moveTo(SX0, SY); c.lineTo(kx, SY); c.stroke();
      [0, 10, 20, 30, 40].forEach(tt => U.label(c, String(tt), SX0 + (SX1 - SX0) * tt / TMAX, SY + 38, COL.dim, 22, 'center', true));
      c.beginPath(); c.arc(kx, SY, 22, 0, Math.PI * 2); c.fillStyle = COL.coral; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
      if (S.target != null) {
        const ok = Math.abs(v - S.target) < 1e-6;
        U.pill(c, ok ? T('✔ 達成！氣溫 ' + S.t + ' °C', '✔ Got it! ' + S.t + ' °C') : T('🎯 目標：聲速 ' + S.target + ' m/s（現在 ' + r1(v) + '）', '🎯 Target ' + S.target + ' m/s (now ' + r1(v) + ')'), 480, 504, ok ? COL.green : COL.yellow, 28, 'center', true);
      }
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = false; return false; }
      if (type === 'down') { if (Math.abs(y - SY) > 60) return false; S.drag = true; setT(S, x); return true; }
      if (S.drag) { setT(S, x); return true; }
      return false;
    },
    result(S) {
      const v = vOf(S.t), sec = 340 / v;
      let h = '<div class="lw-big lw-y">' + T('氣溫 ' + S.t + ' °C → 聲速 ' + r1(v) + ' m/s', S.t + ' °C → ' + r1(v) + ' m/s') + '</div>';
      h += '<div>' + T('聲音走 340 公尺要 ' + sec.toFixed(2) + ' 秒。氣溫愈高，聲速愈快，走同樣的路愈快到。', 'Sound covers 340 m in ' + sec.toFixed(2) + ' s. The warmer the air, the faster it arrives.') + '</div>';
      if (S.target != null) {
        const ok = Math.abs(v - S.target) < 1e-6, ans = (S.target - 331) / 0.6;
        h += ok ? '<div class="lw-ok">' + T('達成！' + S.target + ' = 331 + 0.6 × ' + ans + '，所以氣溫是 ' + ans + ' °C。', 'Got it! ' + S.target + ' = 331 + 0.6 × ' + ans + ', so the temperature is ' + ans + ' °C.') + '</div>'
          : '<div class="lw-bad">' + T('目標 ' + S.target + ' m/s，現在 ' + r1(v) + ' m/s。' + (v < S.target ? '還要再熱一點。' : '太熱了，降一點。'), 'Target ' + S.target + ' m/s, now ' + r1(v) + ' m/s. ' + (v < S.target ? 'A little warmer.' : 'Too warm, cool it down.')) + '</div>';
      }
      return h;
    },
    snapshot: S => ({ t: S.t, target: S.target })
  });
})();
