/* kinematics_pos1_1223_v1.js ｜ kpos1：沒有原點就說不清楚位置 → 選原點 → 右正左負 → 換原點數字就變 */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp } = W5, K = KN;
  const X = m => 440 + 78 * m, GY = 262, RB = 384, FOOT = 340, NY = 410;

  function postbox(c, x, y) {
    K.shadow(c, x, y, 24);
    c.fillStyle = '#54665f'; c.fillRect(x - 13, y - 20, 6, 20); c.fillRect(x + 7, y - 20, 6, 20);
    c.fillStyle = '#c24d3f'; W5.rr(c, x - 21, y - 82, 42, 64, 10); c.fill();
    c.fillStyle = '#d9695a'; W5.rr(c, x - 21, y - 82, 42, 18, 9); c.fill();
    c.fillStyle = '#3a1c18'; c.fillRect(x - 13, y - 57, 26, 5);
    c.fillStyle = '#f6f3ea'; c.fillRect(x - 11, y - 45, 22, 15); c.strokeStyle = '#c24d3f'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 11, y - 45); c.lineTo(x, y - 36); c.lineTo(x + 11, y - 45); c.stroke();
  }
  /* 一格一格跳過去，數公尺 */
  function hops(c, from, to, p, color) {
    const n = Math.abs(to - from), d = Math.sign(to - from), q = p * n;
    c.save(); c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const f = W5.clamp01(q - i); if (f <= 0) break;
      const x0 = X(from + d * i), x1 = X(from + d * (i + 1));
      c.beginPath(); for (let k = 0; k <= 14 * f; k++) { const t = k / 14; c[k ? 'lineTo' : 'moveTo'](lerp(x0, x1, t), NY - 5 - Math.sin(t * Math.PI) * 24); } c.stroke();
    }
    c.restore();
  }

  W5.register('kpos1', {
    canvas: 'cvs-kpos1', steps: [5, 5, 5.5, 5.5, 6.5],
    draw(c, s) {
      const n = s.n, u = s.u, mv = n === 5 ? ease(seg(u, 0.9, 2.6)) : 0;
      K.street(c, GY, RB);
      const zero = n === 5 && mv > 0.5 ? 5 : 0;
      const al = m => {
        if (n === 1) return 0;
        if (n === 2) return m === 0 ? ease(seg(u, 1.3, 1.9)) : 0;
        if (n === 3) return m === 0 ? 1 : m > 0 ? ease(seg(u, 0.6 + m * 0.3, 1 + m * 0.3)) : 0;
        if (n === 4) return m >= 0 ? 1 : ease(seg(u, 0.6 - m * 0.3, 1 - m * 0.3));
        return Math.abs(2 * mv - 1);
      };
      K.numline(c, { X, y: NY, from: -5, to: 6, zero, alpha: al, color: v => v === 0 ? COL.coral : COL.white });
      postbox(c, X(-3), FOOT);

      if (n === 2) { const f = ease(seg(u, 0.5, 1.3)); K.alpha(c, f * 1.5, () => K.flag(c, X(0), lerp(FOOT - 90, FOOT, f), 118, 'O', s.t)); }
      if (n > 2) K.flag(c, X(5 * mv), FOOT - 16 * mv, 118 + 70 * mv, 'O', s.t);
      K.stand(c, X(5), FOOT, 152, -1);

      if (n === 1) {
        K.cap(c, s, '少了起算點：沒人知道他在哪', 'No starting point: nobody can find him', COL.white);
        K.alpha(c, seg(u, 0.6, 1.1), () => {
          const t = tr('我在五公尺處！', 'I am at 5 metres!'), w = W5.tw(c, t, 26) + 36, x = 790 - w;
          c.fillStyle = COL.white; W5.rr(c, x, 176, w, 52, 18); c.fill();
          c.beginPath(); c.moveTo(788, 193); c.lineTo(812, 207); c.lineTo(788, 215); c.fill();
          c.font = W5.font(26); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COL.deep; c.fillText(t, x + w / 2, 203);
        });
        [-4, -1, 2].forEach((m, i) => K.alpha(c, seg(u, 1.7 + i * 0.35, 2.1 + i * 0.35), () => {
          const y = 318 + Math.sin(s.t * 2.4 + i) * 4; W5.glow(c, X(m), y, 32, COL.coral, 0.35); label(c, '?', X(m), y, COL.coral, 44, 'center', true);
        }));
        K.alpha(c, seg(u, 2.9, 3.4), () => pill(c, tr('從哪裡算？往哪一邊？', 'From where? Which way?'), 480, 478, COL.coral, 28));
      }
      if (n === 2) {
        K.cap(c, s, '先選一個參考點，當作原點', 'First choose a reference point: the origin');
        K.alpha(c, seg(u, 1.6, 2.2), () => { K.dot(c, X(0), NY); pill(c, tr('原點 O：x = 0', 'Origin O: x = 0'), X(0), 482, COL.coral, 28); });
      }
      if (n === 3) {
        K.cap(c, s, '規定往右是正：右邊的位置寫 ＋', 'Choose right as positive: write + for the right side');
        hops(c, 0, 5, seg(u, 0.8, 2.8), K.POS);
        K.alpha(c, seg(u, 0.4, 0.9), () => { W5.arrow(c, X(0) + 10, 482, X(0) + 74, 482, COL.white, 6, 18); label(c, tr('右為 ＋', 'right is +'), X(0) + 90, 482, COL.white, 26, 'left'); });
        K.alpha(c, seg(u, 2.8, 3.3), () => { K.dot(c, X(5), NY); pill(c, 'x = +5 m', X(5), 482, K.POS, 28, 'center', true); });
      }
      if (n === 4) {
        K.cap(c, s, '左邊就是負：郵筒在原點左方 3 公尺', 'Left is negative: the postbox is 3 m to the left');
        K.dot(c, X(5), NY); pill(c, 'x = +5 m', X(5), 482, K.POS, 28, 'center', true);
        hops(c, 0, -3, seg(u, 0.8, 2.2), K.POS);
        K.alpha(c, seg(u, 0.4, 0.9), () => { W5.arrow(c, X(0) - 10, 482, X(0) - 74, 482, COL.white, 6, 18); label(c, tr('左為 −', 'left is −'), X(0) + 6, 482, COL.white, 26, 'left'); });
        K.alpha(c, seg(u, 2.3, 2.8), () => { K.dot(c, X(-3), NY); pill(c, 'x = −3 m', X(-3), 482, K.POS, 28, 'center', true); });
      }
      if (n === 5) {
        K.cap(c, s, '人和郵筒都沒動，換了原點，數字就變了', 'Nothing moved. A new origin gives new numbers');
        K.dot(c, X(5), NY); K.dot(c, X(-3), NY);
        const a = seg(u, 2.9, 3.5), b = 1 - seg(u, 0.8, 1.4);
        K.alpha(c, b, () => { pill(c, 'x = +5 m', X(5), 482, K.POS, 28, 'center', true); pill(c, 'x = −3 m', X(-3), 482, K.POS, 28, 'center', true); });
        K.alpha(c, a, () => { pill(c, 'x = 0 m', X(5), 482, K.POS, 28, 'center', true); pill(c, 'x = −8 m', X(-3), 482, K.POS, 28, 'center', true); });
        K.alpha(c, seg(u, 3.4, 4), () => { W5.arrow(c, X(5) - 90, 482, X(-3) + 92, 482, COL.white, 4, 16); label(c, tr('往左 8 公尺', '8 m to the left'), X(1), 512, COL.white, 24); });
      }
    }
  });
})();
