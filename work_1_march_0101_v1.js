/* ==================================================================
   work_1_march_0101_v1.js ｜ 本課唯一的人物：爬樓梯（March／April，分頁六功率比賽）
   ------------------------------------------------------------------
   老師 2027-01-01：其他手拿、搬、推、拉的人物全部拿掉，力用箭頭表示；爬樓梯保留。
   ================================================================== */
(function (W1) {
  'use strict';
  const { ss, lerp, cl } = W1, March = W1.March = {};

  /* 爬樓梯：腳一階一階踩在踏面上；t 越小跑得越用力 */
  March.climb = function (c, o) {
    const { X, GY, SC, RUN, RISE, N, prog, t, april } = o;
    const RL = RUN / SC, HL = RISE / SC, d = prog * N * RL, lv = x => Math.max(0, Math.min(N, Math.round(x / RL))) * HL, Pt = [-9, 9]; for (let k = 1; k <= N; k++) Pt.push(k * RL); Pt.push(N * RL + 16);
    const f = W1.feet(d, Pt, lv, { front: 27, back: 36 }), go = Math.min(ss(d / 40), ss((N * RL - d) / 40)), q = d / RL, i = Math.floor(q), fast = cl((24 - t) / 12) * go;
    const y = (i + lerp(q - i, ss(q - i), 0.35)) * HL, ph = Math.PI * (d + 27) / RL, done = prog >= 1;
    const p = { x: X, y: GY, sc: SC, april, shadow: false, hip: [d + 3 * go, -y - lerp(117, 96, go)], lean: lerp(0.02, lerp(0.16, 0.32, fast), go), curve: 0.08, head: -0.03 * go, footN: f[0], footF: f[1], gaze: [0.4, -0.2 * go], tail: -0.1 - 0.25 * fast + 0.12 * Math.sin(ph) * go,
      face: done ? 'happy' : fast > 0.4 ? 'effort' : 'calm', sweat: done ? 0 : fast * cl(prog * 2), blink: N2M.blink(d / 260) };
    if (prog <= 0) { p.footN = { x: -9, a: 0, lift: 0 }; p.footF = { x: 9, a: 0, lift: 0 }; }
    W1.swing(p, ph + Math.PI, 20 * go + 10 * fast, 26 * fast);
    if (go < 0.05) { p.handN = N2M.loose(p.hip[0] - 5, p.hip[1] + 11, 1.38); p.handF = N2M.loose(p.hip[0] + 17, p.hip[1] + 9, 1.34, true); }
    W1.draw(c, p);
  };
})(window.W1);
