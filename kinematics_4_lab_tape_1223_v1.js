/* 動手做：紙帶判讀台。保留舊版四種情境與 10／20 Hz（數值同舊版 setTickerQuiz／calcPos）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const TT = 1.4;
  const CASE = { 1: { v0: 0.2, a: 3.5 }, 2: { v0: 4.5, a: -2.8 }, 3: { v0: 3.0, a: 0 }, 4: { v0: 0, a: 4.0 } };
  function pos(q, t) {
    if (q === 4) {
      t = Math.min(t, 0.7 + 3.5 / 4);
      if (t <= 0.7) return { x: 2.5 * t * t, v: 5 * t };
      const d = t - 0.7; return { x: 1.225 + 3.5 * d - 2 * d * d, v: 3.5 - 4 * d };
    }
    const c = CASE[q]; if (c.a < 0) t = Math.min(t, -c.v0 / c.a);
    return { x: c.v0 * t + 0.5 * c.a * t * t, v: c.v0 + c.a * t };
  }
  const HINT = { 1: ['點距越來越大：加速', 'Gaps grow: speeding up'], 2: ['點距越來越小：減速', 'Gaps shrink: slowing down'], 3: ['點距都相等：等速', 'Equal gaps: steady speed'], 4: ['點距先變大、再變小：先加速後減速', 'Gaps grow then shrink'] };
  const dots = S => { const a = []; for (let i = 0; i / S.f <= TT + 1e-9; i++) a.push({ t: i / S.f, x: pos(S.q, i / S.f).x }); return a; };
  const reset = S => { S.t = 0; S.run = false; S.show = false; };
  make({
    key: 'tape', tab: 'sv-read',
    titleZh: '動手做：紙帶判讀台', titleEn: 'Try it: read the tape',
    subZh: '選一條紙帶，按「拉紙帶」。先猜是哪一種運動，再看答案。', subEn: 'Pick a tape and pull it. Guess the motion, then check.',
    tipZh: '挑戰：同一種運動，改成 20 Hz 後，點變密還是變疏？', tipEn: 'Challenge: same motion at 20 Hz — denser or sparser dots?',
    init() { return { q: 1, f: 10, t: 0, run: false, show: false }; },
    controls(S) {
      return [
        { kind: 'buttons', items: [1, 2, 3, 4].map(q => ({ id: 'q' + q, zh: '紙帶' + '甲乙丙丁'[q - 1], en: 'Tape ' + 'ABCD'[q - 1], on() { S.q = q; reset(S); }, active: () => S.q === q })) },
        { kind: 'buttons', items: [10, 20].map(f => ({ id: 'f' + f, zh: f + ' Hz', en: f + ' Hz', on() { S.f = f; reset(S); }, active: () => S.f === f }))
          .concat([{ id: 'go', zh: '拉紙帶', en: 'Pull', on() { S.t = 0; S.run = true; S.show = false; } }, { id: 'ans', zh: '看答案', en: 'Answer', on() { S.show = true; }, disabled: () => S.t < TT }]) }
      ];
    },
    step(S, dt) { if (!S.run) return false; S.t = Math.min(TT, S.t + dt * 0.4); if (S.t >= TT) S.run = false; return S.run; },
    draw(c, S) {
      const xMax = pos(S.q, TT).x, now = pos(S.q, S.t).x, K = 620 / xMax, TX = 110, carX = TX + 100 + now * K;
      /* 紙帶 */
      c.fillStyle = '#f6f3ea'; c.fillRect(TX, 186, carX - TX - 40, 40);
      const list = dots(S);
      list.forEach((d, i) => {
        if (d.t > S.t + 1e-9) return;
        const x = TX + 10 + (now - d.x) * K;
        c.beginPath(); c.arc(x, 206, 6, 0, Math.PI * 2); c.fillStyle = '#17332a'; c.fill();
        if (i === 0) { c.beginPath(); c.arc(x, 206, 12, 0, Math.PI * 2); c.strokeStyle = '#ef6a5a'; c.lineWidth = 3; c.stroke(); }
      });
      /* 打點計時器 */
      c.fillStyle = '#8f9d97'; U.rr(c, 40, 130, 80, 62, 10); c.fill();
      c.fillStyle = '#5d6c66'; U.rr(c, 40, 226, 80, 20, 6); c.fill();
      c.fillStyle = '#ffe066'; c.fillRect(TX + 6, 190 + (S.run ? (Math.floor(S.t * S.f * 2) % 2) * 9 : 0), 8, 10);
      U.label(c, T('打點計時器', 'Timer'), 90, 104, COL.dim, 22);
      /* 小車 */
      c.fillStyle = '#5fb0ff'; U.rr(c, carX - 40, 160, 110, 56, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; U.rr(c, carX + 22, 170, 34, 20, 5); c.fill();
      [carX - 16, carX + 46].forEach(x => { c.beginPath(); c.arc(x, 220, 17, 0, Math.PI * 2); c.fillStyle = '#0b1a15'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#f6f3ea'; c.stroke(); const r = now * K / 17; c.beginPath(); c.moveTo(x, 220); c.lineTo(x + 12 * Math.cos(r), 220 + 12 * Math.sin(r)); c.stroke(); });
      c.strokeStyle = 'rgba(246,243,234,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 240); c.lineTo(930, 240); c.stroke();
      /* 放大特寫：固定全長，右端＝第一點 */
      U.label(c, T('紙帶放大（右端是第一點）', 'Close-up (first dot on the right)'), 480, 302, COL.yellow, 26);
      c.fillStyle = '#f6f3ea'; U.rr(c, 40, 340, 880, 70, 8); c.fill();
      const W2 = 820 / xMax;
      list.forEach((d, i) => {
        if (d.t > S.t + 1e-9) return;
        const x = 890 - d.x * W2;
        c.beginPath(); c.arc(x, 375, S.f === 20 ? 5 : 7, 0, Math.PI * 2); c.fillStyle = '#17332a'; c.fill();
        if (i === 0) { c.beginPath(); c.arc(x, 375, 14, 0, Math.PI * 2); c.strokeStyle = '#ef6a5a'; c.lineWidth = 3; c.stroke(); }
      });
      U.label(c, T('較晚打的點', 'Later dots'), 40, 446, COL.dim, 22, 'left');
      U.label(c, T('第一點 t = 0', 'First dot t = 0'), 920, 446, '#ef6a5a', 22, 'right');
      if (S.show) U.pill(c, T(HINT[S.q][0], HINT[S.q][1]), 480, 500, COL.green, 26);
    },
    result(S) {
      const head = T('打點頻率 ', 'Frequency ') + S.f + ' Hz　' + T('相鄰兩點時間 ', 'Time between dots ') + (1 / S.f).toFixed(2) + ' s';
      const msg = S.show ? T(HINT[S.q][0], HINT[S.q][1]) : (S.t >= TT ? T('你覺得是哪一種運動？想好再按「看答案」。', 'Which motion is it? Decide, then press Answer.') : T('按「拉紙帶」開始。', 'Press Pull to start.'));
      return '<div class="lw-big lw-c">' + head + '</div><div>' + msg + '</div>';
    },
    snapshot: S => ({ q: S.q, f: S.f, t: S.t, show: S.show })
  });
})();
