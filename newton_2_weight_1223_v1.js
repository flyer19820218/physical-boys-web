/* newton_2 ｜ n2weight 質量與重量（4 步）：1 地球 6 kgw　2 月球約 1 kgw　3 太空站讀數 0（失重）　4 1 kgw＝9.8 N
   同一個 6 kg 物體。重力箭頭依比例：地球 6 → 84 px、月球 1 → 14 px。太空站裡地球引力仍在，物體和磅秤一起失重，所以不壓磅秤。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin } = N2;
  const PW = 296, PY = 66, PH = 330, BY = 352, CX = [164, 480, 796];

  /* 鐵塊砝碼：cx 中心、by 底 */
  function iron(c, cx, by, k, str) {
    const w = 78 * k, h = 62 * k;
    c.strokeStyle = '#b9c7d2'; c.lineWidth = 8 * k; c.beginPath(); c.arc(cx, by - h - 8 * k, 13 * k, Math.PI, 0); c.stroke();
    const g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, '#5f7f9f'); g.addColorStop(0.4, '#8db4d8'); g.addColorStop(1, '#3d5872');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - w * 0.38, by - h); c.lineTo(cx + w * 0.38, by - h); c.lineTo(cx + w / 2, by); c.lineTo(cx - w / 2, by); c.closePath(); c.fill();
    c.strokeStyle = '#20384d'; c.lineWidth = 2.5; c.stroke();
    W5.label(c, str, cx, by - h / 2 + 1, C.white, 24 * Math.max(k, 0.92));
  }
  function backdrop(c, i) {
    const x = CX[i] - PW / 2;
    if (i === 2) { N2.cabin(c, x, PY, PW, PH, x + 60, PY + 98, 40); return; }
    c.save(); W5.rr(c, x, PY, PW, PH, 14); c.clip();
    const g = c.createLinearGradient(0, PY, 0, BY);
    if (i === 0) { g.addColorStop(0, '#24587d'); g.addColorStop(1, '#4c8fae'); } else { g.addColorStop(0, '#04070d'); g.addColorStop(1, '#10161f'); }
    c.fillStyle = g; c.fillRect(x, PY, PW, PH);
    if (i === 0) {
      c.fillStyle = 'rgba(255,255,255,0.55)'; [[52, 92, 22], [76, 84, 26], [102, 94, 20]].forEach(q => { c.beginPath(); c.arc(x + q[0], PY + q[1], q[2] * 0.7, 0, 7); c.fill(); });
      c.fillStyle = '#3f8f55'; c.fillRect(x, BY, PW, 60); c.fillStyle = '#6cc07a'; c.fillRect(x, BY, PW, 5);
    } else {
      c.fillStyle = '#fff'; for (let k = 0; k < 34; k++) c.fillRect(x + W5.hash(k) * PW, PY + W5.hash(k + 90) * (BY - PY - 10), 2, 2);
      W5.ball(c, x + 54, PY + 96, 20, '#4b9be0');
      c.fillStyle = '#8f949b'; c.fillRect(x, BY, PW, 60); c.fillStyle = '#c6cad0'; c.fillRect(x, BY, PW, 4);
      c.fillStyle = 'rgba(60,64,72,0.55)'; [[40, 22, 20], [252, 26, 26], [150, 34, 14]].forEach(q => { c.beginPath(); c.ellipse(x + q[0], BY + q[1], q[2], q[2] * 0.3, 0, 0, 7); c.fill(); });
    }
    c.restore();
  }
  const NAME = [['地球上', 'On Earth'], ['月球上', 'On the Moon'], ['太空站裡', 'Space station']];
  const READ = ['6 kgw', ['約 1 kgw', '~1 kgw'], '0'];
  function panel(c, i, u, a, now) {
    const cx = CX[i];
    A(c, a, () => {
      backdrop(c, i);
      c.strokeStyle = now ? C.key : 'rgba(246,243,234,0.35)'; c.lineWidth = now ? 4 : 2; W5.rr(c, cx - PW / 2, PY, PW, PH, 14); c.stroke();
    });
    T(c, a, L(NAME[i][0], NAME[i][1]), cx, PY + 26, C.white, 26);
    A(c, a, () => {
      if (i === 2) { c.fillStyle = '#8ea6b4'; c.fillRect(cx - 120, BY, 240, 5); }
      const top = N2.scale(c, cx, BY, 176, i === 1 ? L(READ[1][0], READ[1][1]) : READ[i], C.key);
      const by = i === 2 ? top - 26 + Math.sin(u * 1.4) * 5 : top;
      iron(c, cx, by, 1, '6 kg');
      if (i < 2) {
        const len = i ? 14 : 84, ax = cx + 108;
        c.save(); c.translate(ax, top - 70); c.rotate(Math.PI / 2); N2.force(c, 0, 0, len, C.F, ''); c.restore();
      }
    });
    if (i < 2) T(c, a, L('重量', 'Weight'), cx + 106, 206, C.F, 22);
  }
  function mass(c, i, a) { T(c, a, L('質量 6 kg', 'Mass 6 kg'), CX[i], 424, C.m, 28); }

  function scene(c, s) {
    const u = s.u, n = s.n;
    P(c, 1, L('同一個 6 kg 的物體，換三個地方量', 'The same 6 kg object in three places'), 480, 34, C.white, 24);
    for (let i = 0; i < 3; i++) {
      if (i < n) { panel(c, i, u, i === n - 1 ? fin(u, 0.2, 0.8) : 1, i === n - 1); mass(c, i, i === n - 1 ? fin(u, 2.4) : 1); }
      else { c.strokeStyle = 'rgba(246,243,234,0.16)'; c.lineWidth = 2; W5.rr(c, CX[i] - PW / 2, PY, PW, PH, 14); c.stroke(); T(c, 0.45, L(NAME[i][0], NAME[i][1]), CX[i], PY + 26, C.white, 26); }
    }
    if (n === 1) N2.cap(c, fin(u, 3.6), L('地球上，質量 6 kg 的物體重 6 kgw', 'On Earth, a 6 kg mass weighs 6 kgw'), C.key, 494);
    if (n === 2) N2.cap(c, fin(u, 3.6), L('月球的重力約是地球的 1/6，質量還是 6 kg', 'Moon gravity is about 1/6 of Earth’s. Mass: still 6 kg'), C.key, 494);
    if (n === 3) {
      T(c, fin(u, 2.4), L('失重，但地球引力還在', 'Weightless; Earth still pulls'), 796, 462, C.white, 22);
      N2.cap(c, fin(u, 4), L('物體和磅秤一起失重，壓不到磅秤；質量不變', 'Weightless object does not press the scale. Same mass'), C.key, 506);
    }
  }

  function step4(c, s) {
    const u = s.u, by = 330;
    P(c, 1, L('地球上的重量，換成牛頓', 'Weight on Earth, in newtons'), 480, 40, C.white, 24);
    N2.ground(c, by, { x0: 40, x1: 340 }); N2.ground(c, by, { x0: 440, x1: 920 });
    const t1 = N2.scale(c, 190, by, 176, '1 kgw', C.key); iron(c, 190, t1, 0.8, '1 kg');
    P(c, fin(u, 0.8), '1 kgw ＝ 9.8 N', 190, 396, C.F, 28);
    const a = fin(u, 1.8);
    A(c, a, () => {
      const t2 = N2.scale(c, 680, by, 300, '6 kgw', C.key);
      for (let i = 0; i < 6; i++) { const k = fin(u, 2 + i * 0.35, 0.4), row = i < 3 ? 0 : 1; A(c, k, () => iron(c, 680 + (i % 3 - 1) * 92, t2 - row * 69 - (1 - k) * 30, 0.8, '1 kg')); }
    });
    T(c, fin(u, 4.4), '6 × 9.8', 560, 396, C.white, 28); P(c, fin(u, 5), '6 kgw ＝ 58.8 N', 760, 396, C.F, 28);
    T(c, fin(u, 6), L('kg 是質量的單位；kgw 和 N 都是力的單位', 'kg measures mass; kgw and N both measure force'), 480, 452, C.white, 24);
    N2.cap(c, fin(u, 6.8), L('用 F＝ma 時，力要換成 N', 'In F = ma, change the force to N'), C.key, 506);
  }

  W5.register('n2weight', { canvas: 'cvs-n2weight', steps: [6.5, 6.8, 7.5, 9], draw(c, s) { if (s.n === 4) step4(c, s); else scene(c, s); } });
})();
