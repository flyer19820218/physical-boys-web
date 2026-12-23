/* 動手做：斜面實驗台。光滑斜面上的滑車，g = 10；角度與長度滑桿畫在圖下方。長度真的會改變下滑時間（修正舊版滑桿無作用）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const G = 10, SX0 = 250, SX1 = 830, Y1 = 455, Y2 = 508;
  const acc = S => G * Math.sin(S.ang * Math.PI / 180);
  const dur = S => Math.sqrt(2 * S.L / acc(S));
  const reset = S => { S.t = 0; S.run = false; };
  const SL = [{ k: 'ang', y: Y1, min: 10, max: 90, step: 5, zh: '角度', en: 'Angle' }, { k: 'L', y: Y2, min: 2, max: 10, step: 0.5, zh: '斜面長', en: 'Length' }];
  function setSl(S, s, x) { const p = U.clamp((x - SX0) / (SX1 - SX0), 0, 1); S[s.k] = Math.round((s.min + p * (s.max - s.min)) / s.step) * s.step; reset(S); }
  make({
    key: 'slope', tab: 'tab4',
    titleZh: '動手做：斜面實驗台', titleEn: 'Try it: the incline bench',
    subZh: '拖圖下方的兩支滑桿，再放開滑車。（忽略摩擦，取 g = 10 m/s²）', subEn: 'Drag the two sliders, then release. (No friction, g = 10 m/s².)',
    tipZh: '挑戰：角度不變、斜面長變成 4 倍，下滑時間變成幾倍？', tipEn: 'Challenge: same angle, 4× the length — how many times the time?',
    touchNone: true,
    init() { return { ang: 30, L: 5, t: 0, run: false, drag: null, last: null }; },
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'go', zh: '放開滑車', en: 'Release', on() { S.t = 0; S.run = true; } }, { id: 'back', zh: '放回頂端', en: 'Reset', on() { reset(S); } }] }]; },
    step(S, dt) { if (!S.run) return false; S.t = Math.min(dur(S), S.t + dt * 0.6); if (S.t >= dur(S)) S.run = false; return S.run; },
    draw(c, S) {
      const r = S.ang * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r), K = Math.min(50, 320 / (10 * sa)), len = S.L * K;
      const bx = 70, by = 390, tx = bx, ty = by - len * sa, ex = bx + len * ca;
      c.fillStyle = 'rgba(255,224,102,.14)'; c.strokeStyle = COL.yellow; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(ex, by); c.lineTo(bx, by); c.closePath(); c.fill(); c.stroke();
      const s = 0.5 * acc(S) * S.t * S.t, d = Math.min(s, S.L) * K;
      c.save(); c.translate(tx + d * ca, ty + d * sa); c.rotate(r);
      c.fillStyle = '#5fb0ff'; U.rr(c, -22, -34, 44, 24, 6); c.fill();
      [-13, 13].forEach(x => { c.beginPath(); c.arc(x, -8, 8, 0, Math.PI * 2); c.fillStyle = '#0b1a15'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f6f3ea'; c.stroke(); });
      c.restore();
      U.label(c, S.ang + '°', Math.min(ex - 6, bx + 58), by + 22, COL.yellow, 24, 'center', true);
      U.pill(c, 'a = ' + acc(S).toFixed(1) + ' m/s²', 700, 80, COL.green, 28, 'center', true);
      U.pill(c, 't = ' + S.t.toFixed(2) + ' s', 700, 150, COL.white, 28, 'center', true);
      U.pill(c, 'v = ' + (acc(S) * S.t).toFixed(1) + ' m/s', 700, 220, '#ef6a5a', 28, 'center', true);
      if (S.ang === 90) U.pill(c, T('自由落體', 'Free fall'), 700, 290, COL.yellow, 26);
      SL.forEach(sl => {
        const kx = SX0 + (S[sl.k] - sl.min) / (sl.max - sl.min) * (SX1 - SX0);
        c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)'; c.beginPath(); c.moveTo(SX0, sl.y); c.lineTo(SX1, sl.y); c.stroke();
        c.strokeStyle = COL.teal; c.beginPath(); c.moveTo(SX0, sl.y); c.lineTo(kx, sl.y); c.stroke();
        c.beginPath(); c.arc(kx, sl.y, 19, 0, Math.PI * 2); c.fillStyle = COL.teal; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
        U.label(c, T(sl.zh, sl.en), SX0 - 40, sl.y, COL.teal, 24, 'right');
        U.label(c, sl.k === 'ang' ? S.ang + '°' : S.L.toFixed(1) + ' m', SX1 + 34, sl.y, COL.white, 24, 'left', true);
      });
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') { const sl = SL.find(q => Math.abs(y - q.y) < 27); if (!sl) return false; S.drag = sl; setSl(S, sl, x); return true; }
      if (S.drag) { setSl(S, S.drag, x); return true; }
      return false;
    },
    result(S) {
      return '<div class="lw-big lw-c">' + T('滑到底要 ', 'Time to the bottom: ') + dur(S).toFixed(2) + ' s　' + T('到底時速度 ', 'Speed there: ') + (acc(S) * dur(S)).toFixed(1) + ' m/s</div><div>' + T('角度越大，加速度越大；斜面越長，下滑時間越久。', 'Steeper: larger acceleration. Longer: more time.') + '</div>';
    },
    snapshot: S => ({ ang: S.ang, L: S.L, t: S.t })
  });
})();
