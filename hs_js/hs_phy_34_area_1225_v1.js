/* 物4 流體：壓力與浮力 — 受力面積與壓力（海綿、單位換算、黏附面積、腳印） */
(() => {
  const {w, d, b, y, o, g, wood, rgba, seg, phase, text, line, title, eq, result, force, arrow, mount} = P34Art;
  const rr = W5.rr;
  const poly = (c, pts, fill) => {
    c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
    c.closePath(); c.fillStyle = fill; c.fill();
  };
  const fade = (c, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); };

  /* ── 1 同一塊磚 0.30×0.10×0.05 m，換面朝下。430 px = 1 m；凹陷 4 px = 1000 Pa ── */
  const M = 430, TOP = 305;
  const BR = [
    {x: 105, wide: .30, deep: .10, tall: .05, A: '0.030', P: 2000, col: g},
    {x: 285, wide: .30, deep: .05, tall: .10, A: '0.015', P: 4000, col: y},
    {x: 450, wide: .10, deep: .05, tall: .30, A: '0.005', P: 12000, col: o}
  ];
  function step1(c, p) {
    title(c, tr('同樣 60 N，換一個面朝下', 'Same 60 N, a different face down'));
    const st = BR.map((q, i) => {
      const a = .03 + i * .25, fall = phase(p, a, a + .09), press = phase(p, a + .09, a + .22);
      return {...q, on: seg(p, a, a + .04), press, sink: q.P / 1000 * 4 * press,
        bottom: TOP - 40 * (1 - fall) + q.P / 1000 * 4 * press};
    });
    st.forEach(q => fade(c, q.on, () => {                       /* 頂面、側面（斜投影） */
      const W = q.wide * M, h = q.tall * M, dx = q.deep * M * .5, dy = -q.deep * M * .4;
      const l = q.x - W / 2, r = l + W, t = q.bottom - h;
      poly(c, [[l, t], [r, t], [r + dx, t + dy], [l + dx, t + dy]], '#e0a968');
      poly(c, [[r, t], [r + dx, t + dy], [r + dx, q.bottom + dy], [r, q.bottom]], '#94602f');
    }));
    const pts = [[30, 425], [30, TOP]];                         /* 海綿剖面 */
    st.forEach(q => {
      const l = q.x - q.wide * M / 2, r = l + q.wide * M;
      pts.push([l - 9, TOP], [l - 1, TOP + q.sink], [r + 1, TOP + q.sink], [r + 9, TOP]);
    });
    pts.push([540, TOP], [540, 425]);
    poly(c, pts, '#8f8a3c');
    c.save(); c.fillStyle = 'rgba(40,42,14,.35)';
    for (let i = 0; i < 60; i++) {
      c.beginPath(); c.ellipse(40 + W5.hash(i) * 488, 364 + W5.hash(i + 90) * 54, 4, 2.5, 0, 0, 7); c.fill();
    }
    c.restore();
    st.forEach(q => fade(c, q.on, () => {
      const W = q.wide * M, h = q.tall * M, t = q.bottom - h;
      c.fillStyle = wood; c.fillRect(q.x - W / 2, t, W, h);
      c.strokeStyle = '#6d451f'; c.lineWidth = 2; c.strokeRect(q.x - W / 2, t, W, h);
      const tip = t - q.deep * M * .2;
      fade(c, q.press, () => { arrow(c, q.x, tip - 60, q.x, tip, b, 6, 17); text(c, '60 N', q.x, tip - 78, 23, b); });
      text(c, q.A + ' m²', q.x, 446, 23, q.col);
    }));
    if (p > .02) eq(c, 'P = F / A', 0, w, 30);
    st.forEach((q, i) => fade(c, q.press, () => eq(c, '60 / ' + q.A + ' = ' + q.P + ' Pa', i + 1, q.col)));
    fade(c, seg(p, .76, .8), () => {
      eq(c, tr('面積 1/6 → 壓力 6 倍', '1/6 the area → 6× pressure'), 4, w);
      result(c, tr('力一樣，受力面積越小，壓力越大、壓得越深', 'Same force: smaller area, higher pressure, deeper dent'));
    });
  }

  /* ── 2 1 m² = 100×100 格，每格 1 cm² 受 1 N ── */
  function step2(c, p) {
    title(c, tr('把 1 m² 切成 1 cm² 的小格', 'Cut 1 m² into 1 cm² squares'));
    const X = 40, Y = 85, S = 340, q = S / 100, cut = phase(p, .04, .25);
    const n = Math.round(10000 * phase(p, .3, .62)), full = Math.floor(n / 100), rest = n % 100;
    c.fillStyle = '#17332a'; c.fillRect(X, Y, S, S);
    c.fillStyle = rgba(b, .5); c.fillRect(X, Y, S, full * q); c.fillRect(X, Y + full * q, rest * q, q);
    c.save(); c.beginPath();
    const lines = Math.round(100 * cut);
    for (let i = 1; i < lines; i++) { c.moveTo(X + i * q, Y); c.lineTo(X + i * q, Y + S); c.moveTo(X, Y + i * q); c.lineTo(X + S, Y + i * q); }
    c.strokeStyle = 'rgba(246,243,234,.16)'; c.lineWidth = .7; c.stroke(); c.restore();
    for (let i = 10; i < lines; i += 10) {
      line(c, X + i * q, Y, X + i * q, Y + S, rgba(w, .35), 1); line(c, X, Y + i * q, X + S, Y + i * q, rgba(w, .35), 1);
    }
    c.strokeStyle = w; c.lineWidth = 3; c.strokeRect(X, Y, S, S);
    text(c, '1 m = 100 cm', X + S / 2, 446, 23, w);
    fade(c, seg(p, .24, .3), () => {                            /* 放大一格 */
      line(c, X + S, Y, 420, 150, y, 1.5, true); line(c, X + S, Y + q, 420, 240, y, 1.5, true);
      c.fillStyle = y; c.fillRect(X + S - q, Y, q, q);
      c.fillStyle = rgba(b, .5); c.fillRect(420, 150, 90, 90);
      c.strokeStyle = y; c.lineWidth = 3; c.strokeRect(420, 150, 90, 90);
      force(c, 465, 120, 'down', 72, o); text(c, '1 N', 465, 102, 23, o);
      text(c, '1 cm²', 465, 264, 23, y);
      text(c, tr('受力格數', 'Squares'), 465, 330, 23, d); text(c, String(n), 465, 364, 28, b);
    });
    fade(c, seg(p, .22, .27), () => eq(c, '1 m² = 100 × 100 = 10⁴ cm²', 0));
    fade(c, seg(p, .32, .37), () => eq(c, tr('每格 1 N → 共 10⁴ N', '1 N each → 10⁴ N in all'), 1, o));
    fade(c, seg(p, .6, .64), () => eq(c, '1 N/cm² = 10⁴ N/m² = 10⁴ Pa', 2, y));
    fade(c, seg(p, .67, .71), () => eq(c, '1 kgw = 9.8 N', 3));
    fade(c, seg(p, .73, .77), () => eq(c, '1 kgw/cm² = 9.8 × 10⁴ Pa', 4, y));
    fade(c, seg(p, .77, .81), () => result(c, tr('1 m² 有 10⁴ 個 1 cm²，每 cm² 的壓力乘 10⁴ 就是 Pa', '1 m² holds 10⁴ cm², so N/cm² × 10⁴ gives Pa')));
  }

  /* ── 3 掛在牆上：黏附力沿牆向上。588 N = 140 px；名片 9.0×5.5 cm，22 px = 1 cm ── */
  function step3(c, p) {
    title(c, tr('掛在牆上，需要多大的黏附面積？', 'How much sticky area holds a person?'));
    const a = phase(p, .2, .5), a2 = phase(p, .55, .7), half = 70 * a;
    c.fillStyle = '#5d6f68'; c.fillRect(40, 85, 40, 370); line(c, 80, 85, 80, 455, w, 3);
    c.save(); c.strokeStyle = '#d9b48a'; c.lineWidth = 17; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(166, 222); c.lineTo(128, 236); c.lineTo(92, 200); c.stroke();
    c.strokeStyle = '#6f8fb0'; c.lineWidth = 21;
    c.beginPath(); c.moveTo(172, 312); c.lineTo(126, 332); c.lineTo(134, 384); c.lineTo(98, 390); c.stroke();
    c.strokeStyle = '#4f9c7f'; c.lineWidth = 36; c.beginPath(); c.moveTo(170, 226); c.lineTo(174, 300); c.stroke();
    c.fillStyle = '#d9b48a'; c.beginPath(); c.arc(164, 176, 24, 0, 7); c.fill();
    c.fillStyle = b; rr(c, 81, 184, 13, 34, 4); c.fill(); rr(c, 81, 372, 13, 36, 4); c.fill();
    c.restore();
    fade(c, seg(p, .04, .1), () => {
      force(c, 174, 262, 'down', 140 * phase(p, .04, .16), o);
      text(c, tr('重力', 'Weight'), 200, 362, 23, o, 110, 'left'); text(c, '588 N', 200, 390, 23, o, 110, 'left');
    });
    force(c, 87, 184, 'up', half, g); force(c, 87, 372, 'up', half, g);
    fade(c, seg(p, .2, .26), () => text(c, tr('黏附力（沿牆向上）', 'Adhesion (up along wall)'), 104, 112, 23, g, 300, 'left'));
    /* 名片比大小 */
    const X = 320, Y = 225, W = 198, H = 121, contact = W * 14.7 / 49.5, total = W * 24.5 / 49.5;
    text(c, tr('名片約 50 cm²', 'Card ≈ 50 cm²'), X + W / 2, 198, 23, w);
    c.fillStyle = '#e9e4d4'; c.fillRect(X, Y, W, H);
    c.fillStyle = '#2b87ab'; c.fillRect(X, Y, contact * a + (total - contact) * a2, H);
    c.fillStyle = '#e8b92e'; c.fillRect(X, Y, contact * a, H);
    c.strokeStyle = w; c.lineWidth = 2; c.strokeRect(X, Y, W, H);
    fade(c, seg(p, .2, .26), () => text(c, tr('真正接觸 ', 'Contact ') + (14.7 * a).toFixed(1) + ' cm²', X + W / 2, 374, 23, y, 230));
    fade(c, seg(p, .55, .6), () => text(c, tr('手套＋鞋 ', 'Total ') + (14.7 + 9.8 * a2).toFixed(1) + ' cm²', X + W / 2, 408, 23, b, 230));
    fade(c, seg(p, .1, .15), () => eq(c, 'W = 60 × 9.8 = 588 N', 0, o));
    fade(c, seg(p, .2, .25), () => eq(c, tr('要平衡：黏附力 = 588 N', 'Adhesion needed: 588 N'), 1, g));
    fade(c, seg(p, .47, .52), () => eq(c, '588 N / (40 N/cm²) = 14.7 cm²', 2, y));
    fade(c, seg(p, .67, .72), () => eq(c, tr('只有 60% 接觸：14.7 / 0.60 = 24.5', '60% touches: 14.7 / 0.60 = 24.5'), 3, b));
    fade(c, seg(p, .73, .77), () => eq(c, tr('黏附力沿接觸面，不是壓力', 'Along the wall: not a pressure'), 4, w));
    fade(c, seg(p, .77, .81), () => result(c, tr('每 cm² 黏 40 N，總共約半張名片大就夠', 'At 40 N per cm², about half a card is enough')));
  }

  /* ── 4 走路：支持力 = 1.2 倍體重。588 N = 100 px，706 N = 120 px ── */
  function shoe(c, x, s) {                                      /* 鞋底中心 x，鞋底高度 s */
    c.save(); c.lineJoin = 'round';
    poly(c, [[x - 72, 84], [x - 8, 84], [x - 14, s - 62], [x - 70, s - 62]], '#6f8fb0');
    c.fillStyle = '#d06a45'; c.beginPath(); c.moveTo(x - 80, s - 12); c.lineTo(x - 76, s - 68); c.lineTo(x - 10, s - 68);
    c.quadraticCurveTo(x + 14, s - 42, x + 58, s - 38); c.quadraticCurveTo(x + 86, s - 32, x + 84, s - 12); c.closePath(); c.fill();
    c.fillStyle = '#f0ece0'; c.fillRect(x - 82, s - 13, 168, 13); c.restore();
  }
  function step4(c, p) {
    title(c, tr('走路時，腳底的壓力有多大？', 'Pressure under a walking foot'));
    const G = 290, x = 200, load = phase(p, .2, .5), sink = 22 * load, s = G - 70 * (1 - phase(p, .02, .2)) + sink;
    shoe(c, x, s);
    const l = x - 82, r = x + 86;
    poly(c, [[30, 455], [30, G], [l - 12, G], [l - 5, G - 7 * load], [l, G + sink], [r, G + sink], [r + 5, G - 7 * load], [r + 12, G], [540, G], [540, 455]], '#6b4a2e');
    line(c, l, G + sink, r, G + sink, '#3d2816', 4);
    force(c, x, G + sink + 4 + 120 * load, 'up', 120 * load, g);        /* 箭頭尖端固定在鞋底 */
    fade(c, seg(p, .22, .28), () => {
      text(c, tr('支持力', 'Support'), x + 22, 372, 23, g, 150, 'left'); text(c, Math.round(705.6 * load) + ' N', x + 22, 402, 23, g, 150, 'left');
    });
    fade(c, seg(p, .04, .1), () => { force(c, 380, 120, 'down', 100, o); text(c, tr('體重', 'Weight'), 398, 156, 23, o, 140, 'left'); text(c, '588 N', 398, 186, 23, o, 140, 'left'); });
    text(c, tr('泥地', 'Mud'), 490, 430, 23, '#e6cfae');
    fade(c, seg(p, .22, .27), () => eq(c, tr('F = 1.2 × 體重', 'F = 1.2 × weight'), 0, g));
    fade(c, seg(p, .42, .47), () => eq(c, '= 1.2 × 60 × 9.8 ≈ 706 N', 1, g));
    fade(c, seg(p, .53, .58), () => eq(c, 'A = 150 cm² = 0.015 m²', 2, b));
    fade(c, seg(p, .63, .68), () => eq(c, 'P = 706 / 0.015', 3));
    fade(c, seg(p, .71, .76), () => eq(c, '≈ 4.7 × 10⁴ Pa', 4, y, 30));
    fade(c, seg(p, .77, .81), () => result(c, tr('著地瞬間力變大，壓力跟著變大，腳印就壓進泥地', 'Landing raises the force, so pressure rises and mud dents')));
  }

  mount('area', [6, 6, 6, 6], (c, {n, p}) => [step1, step2, step3, step4][n - 1](c, p));
})();
