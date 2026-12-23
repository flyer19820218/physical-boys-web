/* newton_2 ｜ n2seat 太空站的慣性秤（示意，4 步）：1 失重時磅秤沒讀數　2 用 30 N 推座椅　3 量到 0.5 m/s²　4 m＝F÷a＝60 kg
   座椅質量已扣除（畫面標示）、滑軌無摩擦。1 m＝110 px。第 4 步先算 60 kg，再示範推 60 N → 1.0 m/s²，仍是 60 kg。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const RY = 388, M = 110;

  function room(c, wx) { N2.cabin(c, 14, 14, 932, 450, wx || 858, 190, 62); }
  function rail(c) {
    const g = c.createLinearGradient(0, RY, 0, RY + 16); g.addColorStop(0, '#dbe6ec'); g.addColorStop(1, '#6d8390');
    c.fillStyle = g; W5.rr(c, 40, RY, 880, 14, 6); c.fill();
  }
  /* 座椅＋綁好安全帶的 March；x＝座椅中心 */
  function seat(c, x) {
    const bw = 172, L0 = x - bw / 2, bot = RY - 4;
    c.fillStyle = '#33424d'; [-52, 52].forEach(d => { W5.rr(c, x + d - 20, bot - 12, 40, 26, 6); c.fill(); });
    const g = c.createLinearGradient(L0, 0, L0 + bw, 0); g.addColorStop(0, '#5a6f7d'); g.addColorStop(0.5, '#8299a8'); g.addColorStop(1, '#4b5f6c');
    c.fillStyle = g; W5.rr(c, L0 + 8, 150, bw - 16, bot - 160, 34); c.fill(); c.strokeStyle = '#2b3943'; c.lineWidth = 3; c.stroke();
    N2.march(c, 'normal', x, 344, { sc: 0.62, shadow: false });
    c.strokeStyle = '#ff9d3d'; c.lineWidth = 8; c.lineCap = 'round';
    [-1, 1].forEach(d => { c.beginPath(); c.moveTo(x + d * 27, 254); c.lineTo(x + d * 22, 322); c.stroke(); });
    const h = c.createLinearGradient(0, 316, 0, bot); h.addColorStop(0, '#7f97a6'); h.addColorStop(1, '#40525e');
    c.fillStyle = h; W5.rr(c, L0, 322, bw, bot - 330, 18); c.fill(); c.strokeStyle = '#2b3943'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ff9d3d'; W5.rr(c, L0 + 10, 328, bw - 20, 10, 5); c.fill(); c.fillStyle = '#e9eef1'; W5.rr(c, x - 13, 324, 26, 18, 4); c.fill();
    return { l: L0, r: L0 + bw };
  }
  function pushSeat(c, x, F, on) {
    const e = seat(c, x); if (!on) return e;
    N2.hand(c, 'push', e.l + 1, 350, 0.19);
    N2.force(c, e.r + 8, 350, F * 2, C.F, F + ' N', { size: 28 }); return e;
  }

  function step1(c, s) {
    const u = s.u, y = 338 + Math.sin(u * 1.5) * 7;
    room(c); c.fillStyle = '#8ea6b4'; W5.rr(c, 90, 430, 380, 10, 4); c.fill();
    N2.scale(c, 280, 430, 190, '0', C.key);
    c.save(); c.translate(280, y - 120); c.rotate(-0.13 + Math.sin(u * 0.9) * 0.06); N2.push(c, 68, 120, { sc: 0.53, th: 0.17 + Math.sin(u * 1.3) * 0.05, shadow: false }); c.restore();
    P(c, 1, L('太空站裡', 'Inside the space station'), 640, 60, C.white, 24);
    T(c, fin(u, 1), L('人和磅秤一起失重', 'Both are weightless'), 510, 300, C.white, 26, 'left');
    T(c, fin(u, 2), L('腳壓不到磅秤', 'Feet do not press the scale'), 510, 344, C.white, 26, 'left');
    T(c, fin(u, 3), L('讀數是 0', 'It reads 0'), 510, 392, C.key, 30, 'left');
    N2.cap(c, fin(u, 4.4), L('量不到重量，但是質量沒有消失', 'No weight reading, but the mass is still there'));
  }

  function step2(c, s) {
    const u = s.u, t = Math.min(2, Math.max(0, (u - 2) * 0.6)), x = 290 + 0.25 * t * t * M;
    room(c); rail(c); pushSeat(c, x, 30, u > 1);
    P(c, 1, L('慣性秤（示意）：推座椅，看它怎麼加速', 'Inertia scale (sketch): push, then watch it speed up'), 480, 60, C.white, 24);
    T(c, 1, L('座椅的質量已經扣除', 'Seat mass already subtracted'), 480, 430, C.dim, 22);
    T(c, fin(u, 0.6), L('安全帶把人固定住', 'Strapped in'), 590, 170, '#ff9d3d', 24, 'left');
    T(c, fin(u, 0.9), L('人和座椅一起動', 'Person and seat move together'), 560, 290, C.white, 22, 'left');
    N2.cap(c, fin(u, 4.6), L('推力 30 N 固定不變', 'Keep the push at a steady 30 N'));
  }

  function step3(c, s) {
    const u = s.u, t = Math.min(3, Math.max(0, (u - 0.8) * 0.75)), X0 = 190, x = X0 + 0.25 * t * t * M;
    room(c); rail(c); pushSeat(c, x, 30, true);
    P(c, 1, L('速度 ', 'Speed ') + (0.5 * t).toFixed(1) + ' m/s', 330, 60, C.v, 28);
    P(c, 1, L('時間 ', 'Time ') + t.toFixed(1) + ' s', 620, 60, C.key, 26);
    for (let k = 0; k <= 3; k++) {
      const xx = X0 + 0.25 * k * k * M, a = t >= k ? fin(u, 0.8 + k / 0.75, 0.3) : 0;
      A(c, a, () => { c.fillStyle = C.v; c.beginPath(); c.arc(xx, RY + 24, 6, 0, 7); c.fill(); });
      T(c, a, (0.5 * k).toFixed(1), xx + (k ? 0 : -20), RY + 50, C.v, 22);
    }
    T(c, fin(u, 1), L('每秒的速度（m/s）', 'Speed each second (m/s)'), 520, RY + 50, C.v, 22, 'left');
    T(c, fin(u, 5), L('每 1 秒多 0.5 m/s', '+0.5 m/s each second'), 640, 300, C.a, 24, 'left');
    N2.cap(c, fin(u, 5.6), L('加速度 a ＝ 0.5 m/s²', 'Acceleration a = 0.5 m/s²'), C.a);
  }

  function step4(c, s) {
    const u = s.u, two = u > 4.4, t = two ? Math.min(1.5, Math.max(0, (u - 5) * 0.7)) : 0, x = 150 + 0.5 * t * t * M;
    room(c, 1200); rail(c); pushSeat(c, x, two ? 60 : 30, true);
    P(c, 1, L('質量 ＝ 合力 ÷ 加速度', 'Mass = net force ÷ acceleration'), 480, 60, C.m, 26);
    const y0 = 142;
    const row = (y, F, a, al, bl) => {
      N2.frac(c, al, F + ' N', a + ' m/s²', 680, y, C.F, C.a, 26);
      T(c, bl, '＝ 60 kg', 768, y, C.m, 32, 'left');
    };
    T(c, fin(u, 0.4), L('第 1 次', 'Trial 1'), 590, y0 + 22, C.white, 24, 'right');
    row(y0 + 22, '30', '0.5', fin(u, 0.6), fin(u, 1.6));
    T(c, fin(u, 4.4), L('第 2 次', 'Trial 2'), 590, y0 + 128, C.white, 24, 'right');
    row(y0 + 128, '60', '1.0', fin(u, 4.6), fin(u, 7.4));
    T(c, fin(u, 4.4), L('推力加倍，加速度也加倍', 'Double the push: a doubles too'), 500, 440, C.white, 24, 'left');
    N2.cap(c, fin(u, 8.4), L('兩次都是 60 kg：質量不變', '60 kg both times: mass does not change'));
  }

  W5.register('n2seat', { canvas: 'cvs-n2seat', steps: [7, 7, 7.5, 10.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
