/* ==================================================================
   kinematics_2_instant_1223_v1.js ｜ 瞬時速率與瞬時速度（instant）
   4 步：1 整段 1 小時的平均　2 縮到 10 分鐘、1 分鐘　3 縮到 10 秒、1 秒，趨近 90　4 時速表：定格那一刻的讀數
   依賴：W5 → K2 → AnimBar。車在直線公路上一直向東，忽快忽慢（約 49～106 km/hr）。
   只有一條運動函式 pos(m)（m＝8:00 起的分鐘數）；位移、平均、時速表全部由它算出：
     整段 75 km；從 8:20 起 10 分鐘 16.0 km、1 分鐘 1550 m、10 秒 251 m、1 秒 25.0 m；8:20 那一刻 90 km/hr
   顏色（與 drive 一致）：位移、速度 青｜速率、重點、時刻 黃｜車 綠
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [11, 14, 16, 16], STARTS = [0, 11, 25, 41], TOTAL = 57;

  /* 速率 km/hr＝75＋六個週期項（一小時剛好整數個週期，所以整段平均恰為 75） */
  const WAVE = [[2, -16.57, 4.982], [3, 11.318, 4.556], [20, 1.747, -0.196]], w = k => TAU * k / 60;
  const vel = m => WAVE.reduce((s, q) => s + q[1] * Math.sin(w(q[0]) * m) + q[2] * Math.cos(w(q[0]) * m), 75);
  const pos = m => (75 * m + WAVE.reduce((s, q) => s + (q[1] * (1 - Math.cos(w(q[0]) * m)) + q[2] * Math.sin(w(q[0]) * m)) / w(q[0]), 0)) / 60;
  const M0 = 20;                                                              /* 盯住的那一刻：8:20 */

  /* 五種時間間隔。m＝分鐘、post＝路旁標竿間隔 km、x/t＝位移與時間的寫法 */
  const km = (d, n) => d.toFixed(n) + ' km', mt = (d, n) => (d * 1000).toFixed(n) + ' m';
  const IV = [
    { m: 60, from: 0, zh: '1 小時', en: '1 hr', x: d => km(d, d < 74.99 ? 1 : 0), t: m => m.toFixed(m < 59.99 ? 1 : 0) + L(' 分鐘', ' min'), avg: '75' },
    { m: 10, from: M0, zh: '10 分鐘', en: '10 min', post: 2, unit: '2 km', x: d => km(d, 1), t: m => m.toFixed(m < 9.99 ? 1 : 0) + L(' 分鐘', ' min'), avg: '96.0' },
    { m: 1, from: M0, zh: '1 分鐘', en: '1 min', post: 0.2, unit: '200 m', x: d => mt(d, 0), t: m => (m * 60).toFixed(m < 0.9999 ? 1 : 0) + L(' 秒', ' s'), avg: '93.0' },
    { m: 1 / 6, from: M0, zh: '10 秒', en: '10 s', post: 0.05, unit: '50 m', x: d => mt(d, 0), t: m => (m * 60).toFixed(m < 0.1666 ? 1 : 0) + L(' 秒', ' s'), avg: '90.4' },
    { m: 1 / 60, from: M0, zh: '1 秒', en: '1 s', post: 0.005, unit: '5 m', x: d => mt(d, 1), t: m => (m * 60).toFixed(m < 0.01666 ? 2 : 0) + L(' 秒', ' s'), avg: '90.0' }
  ];
  const len = i => pos(IV[i].from + IV[i].m) - pos(IV[i].from);
  const clock = sec => { sec = Math.round(sec); const p = q => String(q).padStart(2, '0'); return (8 + Math.floor(sec / 3600)) + ':' + p(Math.floor(sec / 60) % 60) + ':' + p(sec % 60); };

  function box(c, x, y, w0, h, col, a, fill) {
    K2.withA(c, a, () => { c.fillStyle = fill || '#17332a'; W5.rr(c, x, y, w0, h, 14); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); });
  }
  /* 算式列：位移 ÷ 時間 ＝ 平均速度。q＝這個間隔走到的比例 */
  function formula(c, i, q, a) {
    const v = IV[i], m = v.m * q, d = pos(v.from + m) - pos(v.from), avg = q >= 1 ? v.avg : q > 0.03 ? (d / m * 60).toFixed(i ? 1 : 0) : '—';
    K2.withA(c, a, () => {
      [[40, 250, L('位移 Δx', 'Displacement Δx'), v.x(d), C.x], [330, 210, L('時間 Δt', 'Time Δt'), v.t(m), C.white], [580, 340, L('平均速度（向東）', 'Average velocity (east)'), avg + ' km/hr', C.x]].forEach(r => {
        box(c, r[0], 308, r[1], 88, 'rgba(246,243,234,0.3)');
        T(c, r[2], r[0] + r[1] / 2, 328, { size: 22, color: C.muted }); T(c, r[3], r[0] + r[1] / 2, 368, { size: 36, color: r[4] });
      });
      T(c, '÷', 310, 352, { size: 34 }); T(c, '=', 560, 352, { size: 34 });
    });
  }
  /* 紀錄列：五種間隔算出的平均，算完一個填一個。got＝已填幾格、g＝最新那格的淡入、end＝右邊結論、solo＝只畫第一格（步驟 1） */
  function record(c, got, g, end, solo) {
    IV.forEach((v, i) => {
      if (solo && i) return;
      const x = 40 + i * 126, on = i < got ? 1 : i === got ? g : 0;
      box(c, x, 416, 114, 92, i === got - (g > 0 ? 0 : 1) ? C.key : 'rgba(246,243,234,0.25)', on ? 1 : 0.6);
      T(c, L(v.zh, v.en), x + 57, 440, { size: 22, color: C.muted }); T(c, v.avg, x + 57, 480, { size: 34, color: C.x, a: on });
      if (!on) T(c, '?', x + 57, 480, { size: 30, color: C.muted, a: 0.6 });
    });
    if (end) K2.withA(c, end, () => {
      W5.arrow(c, 668, 462, 700, 462, C.key, 5, 16); box(c, 710, 416, 210, 92, C.x, 1);
      T(c, L('8:20 那一刻', 'At 8:20'), 815, 440, { size: 24, color: C.white }); T(c, '90 km/hr', 815, 480, { size: 36, color: C.x });
    });
  }
  const pin = (c, x, y, str, a) => K2.withA(c, a, () => { c.strokeStyle = C.key; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 20); c.stroke(); T(c, str, x, y + 36, { size: 22, color: C.key }); });

  /* 步驟 1：整段一小時，每 5 分鐘在路上留一個點 */
  function whole(c, s) {
    const u = s.u, q = seg(u, 1, 6.6), m = 60 * q, X = p => 110 + 740 * p / 75, y = 212, x = X(pos(m));
    K2.withA(c, s.k, () => {
      K2.road(c, y, {}); pin(c, X(0), y + 24, '8:00:00', 1); pin(c, X(75), y + 24, '9:00:00', 1);
      if (x - X(0) > 26) W5.arrow(c, X(0), y + 34, x, y + 34, C.x, 7, 20);
      for (let i = 0; i <= 12; i++) if (5 * i <= m + 1e-9) { c.fillStyle = C.key; c.beginPath(); c.arc(X(pos(5 * i)), y + 7, 6, 0, TAU); c.fill(); }
      K2.car(c, x, y, { color: C.a, sc: 0.9 });
    });
    T(c, L('一路向東開 1 小時，每 5 分鐘留一個點', 'East for 1 hour, one dot every 5 minutes'), 480, 66, { size: 28, a: s.k });
    T(c, L('點的間隔有寬有窄：車子忽快忽慢', 'Uneven gaps: the car speeds up and slows down'), 480, 110, { size: 28, color: C.key, a: fin(u, 4) });
    formula(c, 0, q, s.k); record(c, 0, fin(u, 7), 0, true);
    T(c, L('75 只是整段的平均', '75 is only the overall average'), 537, 442, { size: L(28, 26), a: fin(u, 7.8) });
    T(c, L('看不出 8:20 那一刻有多快', 'How fast was it at 8:20?'), 537, 484, { size: L(28, 26), color: C.key, a: fin(u, 8.4) });
  }

  /* 步驟 2、3：上方整條路＋放大鏡，下方是放大的那一小段。i＝目前間隔、z＝由前一個間隔放大過來的進度、q＝車走的比例 */
  function zoom(c, i, z, q, cap, a) {
    const e = ease(z), S1 = 640 / len(i), S = i === 1 ? S1 : S1 * Math.pow(len(i) / len(i - 1), 1 - e), v = IV[i], y = 242, X = d => 160 + d * S;
    const sx = p => 130 + 670 * p / 75, m0 = sx(pos(M0)), wpx = 670 / 75 * len(i);
    K2.withA(c, a, () => {
      c.fillStyle = 'rgba(77,210,255,0.10)'; c.beginPath(); c.moveTo(m0 - 26, 88); c.lineTo(m0 + 26, 88); c.lineTo(920, 142); c.lineTo(40, 142); c.closePath(); c.fill();
      c.strokeStyle = C.muted; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(130, 72); c.lineTo(800, 72); c.stroke();
      T(c, '0', 104, 72, { size: 22, color: C.muted }); T(c, '75 km', 816, 72, { size: 22, color: C.muted, align: 'left' });
      c.fillStyle = '#0b1a15'; c.beginPath(); c.arc(m0, 72, 27, 0, TAU); c.fill();                       /* 放大鏡 */
      c.save(); c.beginPath(); c.arc(m0, 72, 26, 0, TAU); c.clip();
      c.strokeStyle = C.muted; c.lineWidth = 6; c.beginPath(); c.moveTo(m0 - 30, 72); c.lineTo(m0 + 30, 72); c.stroke();
      c.strokeStyle = C.key; c.lineWidth = 9; c.lineCap = 'butt'; c.beginPath(); c.moveTo(m0 - 1.5, 72); c.lineTo(m0 + Math.max(1.5, wpx), 72); c.stroke(); c.restore();
      c.strokeStyle = C.white; c.lineWidth = 4; c.beginPath(); c.arc(m0, 72, 27, 0, TAU); c.stroke();
      c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(m0 + 21, 91); c.lineTo(m0 + 38, 107); c.stroke(); c.lineCap = 'butt';
      box(c, 40, 142, 880, 156, 'rgba(77,210,255,0.6)', 1, '#0f271f');
      c.save(); W5.rr(c, 41, 143, 878, 154, 13); c.clip();
      K2.road(c, y, { x0: 40, x1: 920 });
      const posts = (k, al) => { if (al <= 0) return; const st = IV[k].post * S; for (let n = Math.ceil(-120 / st); X(n * IV[k].post) < 920; n++) K2.withA(c, al, () => { c.fillStyle = C.muted; c.fillRect(X(n * IV[k].post) - 2, y - 20, 4, 20); }); };
      if (i > 1) posts(i - 1, 1 - e); posts(i, i > 1 ? e : 1);
      if (i > 1) pin(c, X(len(i - 1)), y, clock((M0 + IV[i - 1].m) * 60), 1 - seg(z, 0, 0.25));
      pin(c, X(0), y, clock(M0 * 60), 1); pin(c, X(len(i)), y, clock((M0 + v.m) * 60), i > 1 ? seg(z, 0.45, 0.8) : 1);
      const d = pos(M0 + v.m * q) - pos(M0), x = i > 1 && z < 1 ? lerp(800, 160, ease(seg(z, 0, 0.6))) : X(d);
      if (z >= 1 && x - 160 > 26) W5.arrow(c, 160, y + 9, x, y + 9, C.x, 7, 20);
      K2.car(c, x, y, { color: C.a, sc: 0.9 });
      c.restore();
      T(c, cap, 64, 166, { size: 26, align: 'left' });
      T(c, L('一格 ', 'Post gap ') + v.unit, 900, 166, { size: 22, color: C.muted, align: 'right', a: i > 1 ? seg(z, 0.7, 1) : 1 });
    });
    formula(c, i, z < 1 ? 0 : q, a * (i > 1 ? Math.max(1 - seg(z, 0, 0.2), seg(z, 0.8, 1)) : 1));
  }
  const only = i => L('只看 8:20 起的 ' + IV[i].zh, 'Only ' + IV[i].en + ' from 8:20');
  function shorter(c, s) {
    const u = s.u, b = u >= 6.4;
    if (!b) { zoom(c, 1, 1, seg(u, 1.2, 4), only(1), s.k); record(c, 1, fin(u, 4.4)); }
    else { zoom(c, 2, seg(u, 6.4, 7.9), seg(u, 8.2, 10.4), only(2), 1); record(c, 2, fin(u, 10.8)); }
    T(c, L('間隔不同', 'New interval,'), 795, 446, { size: 26, a: fin(u, 11.4) }); T(c, L('算出來就不同', 'new average'), 795, 482, { size: 26, color: C.key, a: fin(u, 11.4) });
  }
  function shrink(c, s) {
    const u = s.u, b = u >= 5.6;
    if (!b) { zoom(c, 3, seg(u, 0.5, 2), seg(u, 2.3, 4.3), only(3), 1); record(c, 3, fin(u, 4.6)); }
    else { zoom(c, 4, seg(u, 5.6, 7.1), seg(u, 7.4, 9), u < 10.6 ? only(4) : L('間隔極短，平均就趨近「瞬時速度」', 'Tiny interval: average → instantaneous velocity'), 1); record(c, 4, fin(u, 9.4), fin(u, 10.6)); }
  }

  /* 步驟 4：左邊時速表、右邊路上的車，8:00 開到 8:20 定格 */
  function meter(c, s) {
    const u = s.u, m = 20 * seg(u, 0.8, 8), z = fin(u, 8.1), P = pos(m), y = 226, S = 70;
    K2.gauge(c, 226, 254, 166, vel(m), { a: s.k });
    T(c, L('時速表：這一瞬間的快慢', 'Speedometer: speed right now'), 226, 452, { size: L(26, 24), a: s.k });
    K2.withA(c, s.k, () => {
      box(c, 440, 48, 480, 214, z ? W5.mix('#4b6a60', C.key, z) : '#4b6a60', 1, '#0f271f');
      c.save(); W5.rr(c, 441, 49, 478, 212, 13); c.clip(); K2.road(c, y, { x0: 440, x1: 920 });
      for (let n = Math.floor(P - 4); n < P + 5; n++) { const x = 640 + (n - P) * S; c.fillStyle = C.muted; c.fillRect(x - 2, y - 24, 4, 24); if (((n % 3) + 3) % 3 === 0) { c.fillStyle = '#48675d'; c.fillRect(x + 28, y - 26, 8, 26); c.fillStyle = '#2f8f6e'; c.beginPath(); c.arc(x + 32, y - 44, 24, 0, TAU); c.fill(); } }
      K2.car(c, 640, y, { color: C.a });
      c.restore();
      if (u > 11) K2.withA(c, fin(u, 11), () => W5.arrow(c, 704, y - 24, 850, y - 24, C.x, 9, 24));
      T(c, clock(m * 60), 466, 82, { size: 34, align: 'left' });
      T(c, L('定格', 'Freeze'), 894, 82, { size: 28, color: C.key, align: 'right', a: z });
    });
    T(c, L('瞬時速率＝90 km/hr', 'Instantaneous speed = 90 km/hr'), 680, 306, { size: L(36, 28), color: C.key, a: fin(u, 8.9) });
    T(c, L('時間極短，方向來不及改變', 'Too short a time to change direction'), 680, 356, { size: L(28, 25), a: fin(u, 10.2) });
    T(c, L('瞬時速度＝90 km/hr 向東', 'Instantaneous velocity = 90 km/hr east'), 680, 406, { size: L(36, 24), color: C.x, a: fin(u, 11.2) });
    T(c, L('瞬時速度的大小＝瞬時速率', 'Size of instantaneous velocity = instantaneous speed'), 480, 502, { size: L(34, 30), a: fin(u, 12.4) });
  }

  W5.register('instant', {
    canvas: 'cvs-instant', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) whole(c, s); else if (s.n === 2) shorter(c, s); else if (s.n === 3) shrink(c, s); else meter(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
