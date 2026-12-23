/* newton_2 ｜ 動手做：同力推兩球（拉桿改推力）、投球台（拉桿改推力與球質量）。保留舊版可調的變因。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const X0 = 290, X1 = 800;
  const reset = S => { S.t = 0; S.run = false; };
  function setSl(S, s, x) { const p = U.clamp((x - X0) / (X1 - X0), 0, 1); S[s.k] = Math.round((s.min + p * (s.max - s.min)) / s.step) * s.step; reset(S); }
  function sliders(c, S, SL) {
    SL.forEach(s => {
      const kx = X0 + (S[s.k] - s.min) / (s.max - s.min) * (X1 - X0);
      c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(246,243,234,.28)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
      c.strokeStyle = COL.teal; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(kx, s.y); c.stroke();
      c.beginPath(); c.arc(kx, s.y, 19, 0, Math.PI * 2); c.fillStyle = COL.teal; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
      U.label(c, T(s.zh, s.en), X0 - 40, s.y, COL.teal, 24, 'right');
      U.label(c, S[s.k] + ' ' + s.u, X1 + 34, s.y, COL.white, 24, 'left', true);
    });
  }
  const pointer = SL => (S, type, x, y) => {
    if (type === 'up') { S.drag = null; return false; }
    if (type === 'down') { const s = SL.find(q => Math.abs(y - q.y) < 27); if (!s) return false; S.drag = s; setSl(S, s, x); return true; }
    if (S.drag) { setSl(S, S.drag, x); return true; }
    return false;
  };
  const ball = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f6f3ea'; c.stroke(); };

  /* 同力推兩球 */
  const SL1 = [{ k: 'F', y: 490, min: 21, max: 84, step: 21, u: 'N', zh: '推力', en: 'Force' }];
  const LEN = 620, D = 12, tEnd = S => Math.sqrt(2 * D / (S.F / 3));
  make({
    key: 'race', tab: 'sv-race',
    titleZh: '動手做：同樣的力推兩顆球', titleEn: 'Try it: same force, two balls',
    subZh: '拖圖下方的滑桿改推力，再按「起跑」。（忽略摩擦）', subEn: 'Drag the slider, then press Start. (No friction.)',
    tipZh: '挑戰：推力變成 2 倍，兩球加速度的「比」會變嗎？', tipEn: 'Challenge: double the force. Does the ratio of accelerations change?',
    touchNone: true,
    init() { return { F: 42, t: 0, run: false, drag: null }; },
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'go', zh: '起跑', en: 'Start', on() { S.t = 0; S.run = true; } }] }]; },
    step(S, dt) { if (!S.run) return false; S.t = Math.min(tEnd(S), S.t + dt * 0.6); if (S.t >= tEnd(S)) S.run = false; return S.run; },
    draw(c, S) {
      [{ m: 3, y: 160, col: '#4dd2ff', r: 26, zh: '輕球', en: 'Light' }, { m: 7, y: 340, col: '#ff8040', r: 40, zh: '重球', en: 'Heavy' }].forEach(b => {
        const a = S.F / b.m, x = 150 + Math.min(D, 0.5 * a * S.t * S.t) / D * LEN;
        c.fillStyle = 'rgba(246,243,234,.3)'; c.fillRect(60, b.y + b.r, 840, 5);
        ball(c, x, b.y, b.r, b.col);
        U.label(c, T(b.zh, b.en) + ' ' + b.m + ' kg', 80, b.y - 70, b.col, 26, 'left');
        U.pill(c, 'a = ' + a.toFixed(0) + ' m/s²', 500, b.y - 70, COL.green, 26, 'center', true);
        U.pill(c, 'v = ' + (a * S.t).toFixed(1) + ' m/s', 780, b.y - 70, COL.white, 26, 'center', true);
      });
      U.pill(c, 't = ' + S.t.toFixed(2) + ' s', 480, 425, COL.yellow, 26, 'center', true);
      sliders(c, S, SL1);
    },
    pointer: pointer(SL1),
    result(S) { return '<div class="lw-big lw-c">' + T('加速度比 輕 : 重 = ', 'Light : heavy = ') + '7 : 3</div><div>' + T('推力改變，兩個加速度一起改變，比值仍由質量決定。', 'Both accelerations change; the ratio is set by the masses.') + '</div>'; },
    snapshot: S => ({ F: S.F, t: S.t })
  });

  /* 投球台 */
  const SL2 = [{ k: 'F', y: 420, min: 10, max: 40, step: 5, u: 'N', zh: '推力', en: 'Force' }, { k: 'g', y: 480, min: 100, max: 300, step: 50, u: 'g', zh: '球質量', en: 'Mass' }];
  const acc = S => S.F / (S.g / 1000), v = S => acc(S) * 0.2;
  make({
    key: 'pitch', tab: 'sv-pitch',
    titleZh: '動手做：投球台', titleEn: 'Try it: the pitching bench',
    subZh: '拖兩支滑桿，推 0.2 秒後放手，比較球速。（水平合力固定、忽略空氣阻力）', subEn: 'Drag the sliders; push for 0.2 s. (Constant net force, no air drag.)',
    tipZh: '挑戰：球速要一樣，球質量變 2 倍時，推力要變幾倍？', tipEn: 'Challenge: same speed with twice the mass needs how much force?',
    touchNone: true,
    init() { return { F: 30, g: 150, t: 0, run: false, drag: null }; },
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'go', zh: '投出', en: 'Throw', on() { S.t = 0; S.run = true; } }] }]; },
    step(S, dt) { if (!S.run) return false; S.t = Math.min(0.5, S.t + dt * 0.25); if (S.t >= 0.5) S.run = false; return S.run; },
    draw(c, S) {
      const a = acc(S), t = S.t, s = t <= 0.2 ? 0.5 * a * t * t : 0.02 * a + v(S) * (t - 0.2);
      const x = 120 + s * 16;
      c.fillStyle = 'rgba(255,224,102,.14)'; const w = 0.02 * a * 16; c.fillRect(120, 170, w, 110);
      c.fillStyle = 'rgba(246,243,234,.3)'; c.fillRect(60, 280, 840, 5);
      U.label(c, T('手推的範圍', 'Push zone'), 124, 150, COL.yellow, 24, 'left');
      ball(c, Math.min(x, 900), 235, 16 + S.g / 20, '#f6f3ea');
      if (t > 0 && t < 0.2) U.arrow && U.arrow(c, Math.min(x, 900) + 40, 235, Math.min(x, 900) + 40 + S.F * 3, 235, '#ff4d4d', 7);
      U.pill(c, 'a = ' + a.toFixed(0) + ' m/s²', 260, 70, COL.green, 28, 'center', true);
      U.pill(c, 't = ' + t.toFixed(2) + ' s', 500, 70, COL.yellow, 28, 'center', true);
      U.pill(c, 'v = ' + (a * Math.min(t, 0.2)).toFixed(1) + ' m/s', 750, 70, COL.white, 28, 'center', true);
      sliders(c, S, SL2);
    },
    pointer: pointer(SL2),
    result(S) { return '<div class="lw-big lw-c">v = ' + S.F + ' ÷ ' + (S.g / 1000).toFixed(2) + ' × 0.2 = ' + v(S).toFixed(1) + ' m/s（' + (v(S) * 3.6).toFixed(0) + ' km/h）</div>'; },
    snapshot: S => ({ F: S.F, g: S.g, t: S.t })
  });
})();
