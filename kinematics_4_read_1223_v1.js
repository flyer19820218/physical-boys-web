/* kinematics_4 ｜ k4read 讀紙帶（5 步）：1 先找第一點　2 點距相等　3 點距變大　4 點距變小　5 先變大再變小
   紙帶特寫：右端＝第一點（t＝0），時間越晚越往左。點的位置、v-t 線、右下小車全部由同一條 S(t)、V(t) 算出（t 單位＝0.1 s）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin } = K4, clamp01 = W5.clamp01;
  const XR = 872, TY = 128, TH = 62;

  const MO = {
    2: { n: 7, S: t => 105 * t, V: t => 105, vm: 170, col: C.key, big: ['點距都一樣', 'All gaps equal'], cap: ['點距相等：每 0.1 s 走一樣遠，是等速', 'Equal gaps: same distance each 0.1 s, constant speed'], sp: ['速度不變', 'Steady'] },
    3: { n: 6, S: t => 20 * t * t, V: t => 40 * t, vm: 260, col: C.key, big: ['點距越來越大', 'Gaps grow'], cap: ['往左讀，點距變大：車子越來越快', 'Reading left, gaps grow: speeding up'], sp: ['越來越快', 'Speeding up'] },
    4: { n: 6, S: t => 240 * t - 20 * t * t, V: t => 240 - 40 * t, vm: 260, col: C.key, big: ['點距越來越小', 'Gaps shrink'], cap: ['往左讀，點距變小：車子越來越慢', 'Reading left, gaps shrink: slowing down'], sp: ['越來越慢', 'Slowing down'] },
    5: { n: 7, S: t => (t <= 3.5 ? 30 * t * t : 735 - 30 * (7 - t) * (7 - t)), V: t => (t <= 3.5 ? 60 * t : 60 * (7 - t)), vm: 232, col: C.key, big: ['先變大，再變小', 'Grow, then shrink'], cap: ['先變大再變小：車子先加速，後減速', 'Grow then shrink: speeds up, then slows down'], sp: ['先快後慢', 'Up, then down'] }
  };

  function readDir(c, a, y) {
    A(c, a, () => W5.arrow(c, XR, y, 590, y, C.key, 5, 17));
    T(c, a, L('從右邊第一點往左讀', 'Read from the right, going left'), 572, y, C.key, 24, 'right');
  }

  function step1(c, s) {
    const u = s.u, y = 250, h = 84, xf = 720, G = 105, N = 6;
    K4.table(c, y - 84, y + 70);
    K4.tape(c, 0, 806, y, h);
    K4.cart(c, 800, y + 46, { s: 1.35, rope: 170, dist: 0 });
    K4.clip(c, 800, y, h);
    for (let k = 0; k <= N; k++) {
      const on = u > 1.2 + k * 0.6;
      K4.dot(c, xf - k * G, y, 9, on ? { ring: k ? C.x : C.key } : null);
      if (on || k === 0) T(c, fin(u, 1.1 + k * 0.6, 0.35), k ? '0.' + k + ' s' : 't = 0', xf - k * G, 346, k ? C.x : C.key, 26);
    }
    T(c, 1, L('接小車', 'To the cart'), 876, 148, C.white, 24);
    T(c, 1, L('往打點計時器', 'To the timer'), 16, 148, C.white, 24, 'left');
    P(c, fin(u, 0.4, 0.5), L('第一點：離車最近', 'First dot: nearest the cart'), 660, 84, C.key, 26);
    A(c, fin(u, 0.4, 0.5), () => W5.arrow(c, xf, 108, xf, y - 24, C.key, 4, 15));
    const e = K4.seg(u, 1.4, 5);
    if (e > 0.02) W5.arrow(c, xf, 396, xf - 640 * e, 396, C.key, 6, 19);
    T(c, fin(u, 2, 0.5), L('往左讀，時間越來越晚', 'Reading left = later in time'), 420, 434, C.key, 26);
    K4.cap(c, fin(u, 5.6, 0.6), L('先找右端的第一點，再往左一格一格讀', 'Find the first dot on the right, then read left'));
  }

  function tapeStep(c, s) {
    const m = MO[s.n], u = s.u, t = m.n * clamp01((u - 0.6) / 5), end = m.S(m.n);
    readDir(c, 1, 44);
    K4.tape(c, 40, 920, TY, TH);
    T(c, 1, 't = 0', XR + 6, 80, C.white, 22);
    for (let k = 0; k <= m.n; k++) {
      if (t < k - 1e-6) break;
      K4.dot(c, XR - m.S(k), TY, 7.5, k ? null : { ring: C.key });
      if (k) {
        const a = clamp01((t - k) * 4 + (t >= m.n ? 1 : 0)), x0 = XR - m.S(k), x1 = XR - m.S(k - 1);
        A(c, a, () => K4.brace(c, x0 + 2, x1 - 2, TY + 38, 1, C.x, 3.5, 16));
      }
    }
    P(c, fin(u, 5.7, 0.4), L(...m.big), XR - end / 2, 210, C.x, 24);

    /* 左下：v-t 小圖（和紙帶同步長出來） */
    const gx = 84, gy = 446, gw = 370, gh = 158, X = v => gx + v * (330 / m.n), Y = v => gy - v / m.vm * (gh - 20);
    K4.axes(c, { x0: gx, y0: gy, w: gw, h: gh, X, Y, grid: false, yl: L('速度 v', 'Speed v'), ylx: 24, yc: C.v });
    T(c, 1, L('時間 t', 'Time t'), gx + gw, gy + 22, C.white, 22, 'right');
    const pts = []; for (let q = 0; q <= 70; q++) { const v = t * q / 70; pts.push([X(v), Y(m.V(v))]); }
    if (m.n === 7 && t > 3.5 && s.n === 5) pts.splice(pts.findIndex(p => p[0] > X(3.5)), 0, [X(3.5), Y(m.V(3.5))]);
    K4.line(c, pts, C.v, 5);
    W5.ball(c, X(t), Y(m.V(t)), 8, C.v);

    /* 右下：小車照同一個 S(t) 前進，箭頭長度∝當時速度 */
    const v = m.V(t), rx = 510, x = rx + 6 + m.S(t) / end * 290, y = 430;
    K4.table(c, y - 24, y + 14, rx - 10, 940);
    K4.cart(c, x, y, { s: 0.85, dist: m.S(t) / end * 290 });
    const len = v * 0.42, hx = x + 56;
    if (len > 14) W5.arrow(c, hx - len / 2, y - 78, hx + len / 2, y - 78, C.v, 6, 16);
    T(c, 1, L('車速', 'Cart speed'), rx - 4, 284, C.v, 24, 'left');
    P(c, fin(u, 5.7, 0.4), L(...m.sp), 780, 284, C.v, 24);
    K4.cap(c, fin(u, 6.3, 0.6), L(...m.cap), C.key, 508);
  }

  W5.register('k4read', { canvas: 'cvs-k4read', steps: [8, 8.5, 8.5, 8.5, 9], draw(c, s) { (s.n === 1 ? step1 : tapeStep)(c, s); } });
})();
