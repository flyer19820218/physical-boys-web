/* 動手做：滑板拉繩。改質量與拉力，看相遇點在哪裡。兩人受力永遠相同，a = F/m；相遇時走的距離與質量成反比。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const img = new Image();
  const D = 6, X0 = 150, K = 110;               /* 兩人相距 6 m，1 m＝110 px */
  const meet = S => D * S.mB / (S.mA + S.mB);   /* 甲走的距離 */
  const tEnd = S => Math.sqrt(2 * D / (S.F / S.mA + S.F / S.mB));
  const reset = S => { S.t = 0; S.run = false; };
  let S0;
  function rider(c, x, gy, face) {
    const h = 190, w = h * 138 / 700;
    c.save(); c.translate(x, gy - 24); c.scale(face, 1); if (img.complete && img.naturalWidth) c.drawImage(img, -w / 2, -h, w, h); c.restore();
    c.fillStyle = '#c79255'; U.rr(c, x - 40, gy - 26, 80, 11, 5); c.fill();
    [-26, 26].forEach(d => { c.beginPath(); c.arc(x + d, gy - 8, 8, 0, 7); c.fillStyle = '#a3b8b0'; c.fill(); });
  }
  const slider = (k, zh, en, min, max, step, unit) => ({ kind: 'slider', id: k, zh, en, min, max, step, get: () => S0[k], set(v) { S0[k] = v; reset(S0); }, fmt: v => v + unit });
  make({
    key: 'skate', tab: 'sv-skate',
    titleZh: '動手做：你們會在哪裡相遇', titleEn: 'Try it: where will they meet?',
    subZh: '改兩人的質量和甲的拉力，先猜相遇點，再開始拉。（忽略摩擦）', subEn: 'Change both masses and A’s pull, guess the meeting point, then pull. (No friction)',
    tipZh: '挑戰：只改拉力，相遇點會不會移動？', tipEn: 'Challenge: change only the pull. Does the meeting point move?',
    init() { S0 = { mA: 40, mB: 80, F: 160, t: 0, run: false }; return S0; },
    preload() { return new Promise(r => { img.onload = img.onerror = r; img.src = 'assets/characters/march/full_right_web_1216_v1.png'; }); },
    controls() { return [slider('mA', '甲的質量', 'Mass of A', 30, 90, 10, ' kg'), slider('mB', '乙的質量', 'Mass of B', 30, 90, 10, ' kg'), slider('F', '拉力', 'Pull', 40, 200, 20, ' N'), { kind: 'buttons', items: [{ id: 'go', zh: '開始拉繩', en: 'Pull', on() { S0.t = 0; S0.run = true; } }] }]; },
    step(S, dt) { if (!S.run) return false; S.t = Math.min(tEnd(S), S.t + dt * 0.7); if (S.t >= tEnd(S)) S.run = false; return S.run; },
    draw(c, S) {
      const gy = 400, xa = 0.5 * S.F / S.mA * S.t * S.t, xb = 0.5 * S.F / S.mB * S.t * S.t;
      const gap = 36, A = Math.min(X0 + xa * K, X0 + meet(S) * K - gap), B = Math.max(X0 + D * K - xb * K, X0 + meet(S) * K + gap), done = S.t >= tEnd(S);
      c.fillStyle = COL.white; c.fillRect(20, gy, 920, 3);
      for (let i = 0; i <= D; i++) { c.fillStyle = 'rgba(246,243,234,.6)'; c.fillRect(X0 + i * K - 1, gy, 3, 12); U.label(c, i + ' m', X0 + i * K, gy + 34, COL.dim, 22); }
      c.strokeStyle = '#e8dfc0'; c.lineWidth = 5; c.beginPath(); c.moveTo(A + 10, gy - 120); c.lineTo(B - 10, gy - 120); c.stroke();
      rider(c, A, gy, 1); rider(c, B, gy, -1);
      const len = S.F * 0.55;
      U.arrow(c, A, 150, A + len, 150, COL.yellow, 7); U.arrow(c, B, 190, B - len, 190, COL.teal, 7);
      U.label(c, S.F + ' N', A + len / 2, 122, COL.yellow, 24); U.label(c, S.F + ' N', B - len / 2, 222, COL.teal, 24);
      U.pill(c, T('甲 ', 'A ') + S.mA + ' kg　a = ' + (S.F / S.mA).toFixed(1) + ' m/s²', 230, 44, COL.yellow, 24);
      U.pill(c, T('乙 ', 'B ') + S.mB + ' kg　a = ' + (S.F / S.mB).toFixed(1) + ' m/s²', 730, 44, COL.teal, 24);
      if (done) { const m = X0 + meet(S) * K; c.setLineDash([9, 8]); c.strokeStyle = COL.green; c.lineWidth = 4; c.beginPath(); c.moveTo(m, 240); c.lineTo(m, gy); c.stroke(); c.setLineDash([]); U.pill(c, T('在 ', 'Meet at ') + meet(S).toFixed(1) + T(' m 處相遇', ' m'), 480, 495, COL.green, 26); }
    },
    result(S) {
      if (S.t < tEnd(S)) return '<div class="lw-big lw-y">' + T('兩人受力一樣大，你猜會在哪裡相遇？', 'Equal forces. Where do they meet?') + '</div>';
      return '<div class="lw-big lw-ok">' + T('甲走 ', 'A moves ') + meet(S).toFixed(1) + ' m，' + T('乙走 ', 'B moves ') + (D - meet(S)).toFixed(1) + ' m</div><div>' + T('走的距離和質量成反比；拉力只改變花的時間（' + tEnd(S).toFixed(1) + ' 秒）。', 'Distances are inverse to mass; the pull only changes the time (' + tEnd(S).toFixed(1) + ' s).') + '</div>';
    },
    snapshot: S => ({ mA: S.mA, mB: S.mB, F: S.F, t: S.t })
  });
})();
