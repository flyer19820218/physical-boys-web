/* 物4 液體壓力與深度：液柱 → 三種容器 → 器壁的力 → 側壁平均壓力 */
(() => {
  const {COL, w, d, b, y, o, g, water, arrow, rgba, lerp, seg, phase, show,
    text, line, point, title, eq, result, liquid, wall, force, mount} = P34Art;

  /* 在進度 at 之後淡入 */
  const fade = (c, p, at, fn) => {
    const a = phase(p, at, at + .07); if (a <= 0) return;
    c.save(); c.globalAlpha *= a; fn(); c.restore();
  };
  /* 上下雙箭頭的深度標示 */
  function depthMark(c, x, y0, y1, col = w) {
    if (y1 - y0 < 24) return;
    const m = (y0 + y1) / 2; arrow(c, x, m, x, y0, col, 2.5, 10); arrow(c, x, m, x, y1, col, 2.5, 10);
  }

  /* ── 步驟 1：0.50 m 畫成 270 px ── */
  function column(c, p) {
    title(c, tr('水的壓力，來自上方那一柱水的重量', 'Water pressure comes from the column above'));
    const x0 = 60, x1 = 500, top = 110, bot = 450, cx = 300, half = 55;
    const h = .5 * phase(p, .06, .5), yy = top + h * 540;
    liquid(c, [[x0, top], [x1, top], [x1, bot], [x0, bot]], water, .38, [x0, x1, top]);
    wall(c, [[x0, top - 20], [x0, bot], [x1, bot], [x1, top - 20]]);
    liquid(c, [[cx - half, top], [cx + half, top], [cx + half, yy], [cx - half, yy]], b, .62);
    line(c, cx - half, top, cx - half, yy, b, 2); line(c, cx + half, top, cx + half, yy, b, 2);
    line(c, cx - half, yy, cx + half, yy, y, 6);
    text(c, 'A', cx + half + 22, yy, 26, y);
    depthMark(c, 205, top, yy);
    text(c, 'h = ' + show(h) + ' m', 192, (top + yy) / 2 + 14, 23, w, 125, 'right');
    force(c, cx, yy + 4, 'down', h * 112, o, tr('水重 W', 'Weight W'));
    fade(c, p, .12, () => eq(c, tr('液柱體積 V = Ah', 'Column volume V = Ah'), 0, b));
    fade(c, p, .28, () => eq(c, tr('液柱重量 W = ρAhg', 'Column weight W = ρAhg'), 1, o));
    fade(c, p, .44, () => eq(c, 'P = W ÷ A = ρgh', 2, y, 30));
    fade(c, p, .56, () => eq(c, '= 1000 × 9.8 × 0.50', 3));
    fade(c, p, .66, () => eq(c, '= 4900 Pa', 4, y, 32));
    fade(c, p, .72, () => result(c, tr('面積 A 約掉了：壓力只看液體密度與深度', 'A cancels: only density and depth matter')));
  }

  /* ── 步驟 2、3 共用的三個容器：前後厚度相同、底面積 A = 0.010 m²，水深 0.50 m 畫成 180 px ──
     k＝水深 0.50 m 處的寬度比底寬多幾倍；水量 V = 5.0(f + k f²/2) L */
  const HB = 75, HT = 180, BY = 290;
  const POTS = [
    {cx: 130, k: 0, name: () => tr('直筒', 'Straight')},
    {cx: 470, k: 1.2, name: () => tr('口寬', 'Wide top')},
    {cx: 790, k: -.6, name: () => tr('口窄', 'Narrow top')}
  ];
  const halfAt = (v, f) => HB * (1 + v.k * f);
  const litres = (v, f) => 5 * (f + v.k * f * f / 2);
  function pot(c, v, f) {
    const a = halfAt(v, f), r = halfAt(v, 1.08), top = BY - HT * f, rim = BY - HT * 1.08;
    if (f > .005) liquid(c, [[v.cx - HB, BY], [v.cx - a, top], [v.cx + a, top], [v.cx + HB, BY]], water, .55, [v.cx - a, v.cx + a, top]);
    wall(c, [[v.cx - r, rim], [v.cx - HB, BY], [v.cx + HB, BY], [v.cx + r, rim]]);
  }
  function gauge(c, cx, cy, P) {
    line(c, cx, BY + 2, cx, cy - 28, d, 7);
    c.save(); c.beginPath(); c.arc(cx, cy, 28, 0, Math.PI * 2); c.fillStyle = '#0b1a15'; c.fill();
    c.strokeStyle = '#d5dfda'; c.lineWidth = 4; c.stroke(); c.restore();
    const ang = v => (135 + 270 * v / 6000) * Math.PI / 180;
    for (let i = 0; i <= 6; i++) { const q = ang(i * 1000); line(c, cx + 19 * Math.cos(q), cy + 19 * Math.sin(q), cx + 24 * Math.cos(q), cy + 24 * Math.sin(q), d, 2); }
    const q = ang(P); line(c, cx, cy, cx + 18 * Math.cos(q), cy + 18 * Math.sin(q), o, 3.5); point(c, cx, cy, o, 4);
  }

  function shapes(c, p) {
    title(c, tr('底面積相同、水深相同，底部壓力呢？', 'Same base area, same depth: what is P?'));
    const f = phase(p, .04, .66), h = .5 * f, P = 98 * Math.round(h * 100), top = BY - HT * f, pouring = p > .02 && p < .66;
    POTS.forEach(v => {
      pot(c, v, f);
      if (pouring) { const s = 4 * (1 + v.k * f); c.fillStyle = rgba(b, .8); c.fillRect(v.cx - s, 70, s * 2, top - 70); }
      gauge(c, v.cx, 345, P);
      text(c, show(P, 0) + ' Pa', v.cx + 40, 345, 25, y, 130, 'left');
      text(c, v.name() + tr('　水量 ', ': ') + show(litres(v, f), 1) + ' L', v.cx, 400, 25, b, 250);
    });
    if (f > .1) { line(c, 57, top, 860, top, rgba(w, .55), 2, true); }
    depthMark(c, 226, top, BY);
    if (f > .3) text(c, 'h = ' + show(h) + ' m', 238, 262, 22, w, 125, 'left');
    fade(c, p, .3, () => text(c, 'P = ρgh = 1000 × 9.8 × ' + show(h) + ' = ' + show(P, 0) + ' Pa', 480, 442, 26, y));
    fade(c, p, .7, () => result(c, tr('水量差很多，底部壓力一樣：只看深度，不看形狀', 'Different amounts of water, same pressure: only depth counts')));
  }

  /* ── 步驟 3：重力與底面受力用同一比例 1.2 px/N；小箭頭長度正比於該處深度 ── */
  function walls(c, p) {
    title(c, tr('多出來或不夠的水重，由斜的器壁分擔', 'Slanted walls make up the difference'));
    const grow = phase(p, .04, .26), comp = phase(p, .3, .48), wt = phase(p, .46, .6), bf = phase(p, .6, .74);
    POTS.forEach(v => {
      pot(c, v, 1);
      const n = Math.hypot(HT, HB * v.k), nx = HT / n, ny = -HB * v.k / n;    /* 指向水的法線；k>0 → 向上 */
      [.12, .4, .66].forEach(f => [-1, 1].forEach(s => {
        const x = v.cx + s * halfAt(v, f), yy = BY - HT * f, len = 56 * (1 - f) * grow;
        const ex = x - s * nx * len, ey = yy + ny * len;
        if (len < 5) return;
        c.save(); c.globalAlpha *= 1 - .45 * comp; arrow(c, x, yy, ex, ey, w, 3, 10); c.restore();
        if (v.k && comp > 0) {
          const vy = ny * len * comp;
          line(c, x, yy + vy, ex, ey, rgba(o, .6 * comp), 1.5, true);
          if (Math.abs(vy) > 3) arrow(c, x, yy, x, yy + vy, o, 4, Math.min(10, Math.abs(vy) * .8));
        }
      }));
      const W = 9.8 * litres(v, 1), dW = W - 49;
      if (wt > 0) { force(c, v.cx, BY - HT + 42, 'down', W * 1.2 * wt, g); fade(c, p, .46, () => text(c, 'W', v.cx, BY - HT + 24, 24, g)); }
      if (bf > 0) { force(c, v.cx, BY + 3, 'down', 49 * 1.2 * bf, y); fade(c, p, .62, () => text(c, 'F', v.cx + 24, BY + 32, 26, y)); }
      /* 器壁鉛直合力，與 W、F 同比例 */
      if (v.k && wt > 0) force(c, v.cx - 42, dW > 0 ? BY + 48 : BY + 14, dW > 0 ? 'up' : 'down', Math.abs(dW) * 1.2 * wt, o);
      fade(c, p, .5, () => text(c, tr('水重 W = ', 'Weight W = ') + show(W, 1) + ' N', v.cx, 378, 24, g, 290));
      fade(c, p, .34, () => text(c, !v.k ? tr('器壁：只有水平力', 'Walls: horizontal only')
        : v.k > 0 ? tr('器壁向上托 ', 'Walls push up ') + show(dW, 1) + ' N'
          : tr('器壁向下壓 ', 'Walls push down ') + show(-dW, 1) + ' N', v.cx, 411, 24, o, v.k ? 290 : 235));
      fade(c, p, .66, () => text(c, !v.k ? 'F = W = 49.0 N' : 'F = ' + show(W, 1) + (v.k > 0 ? ' − ' : ' + ') + show(Math.abs(dW), 1) + ' = 49.0 N', v.cx, 444, 24, y, 300));
    });
    fade(c, p, .72, () => result(c, tr('底面受力都是 F = PA：口寬 F < W，口窄 F > W，直筒 F = W', 'F = PA for all: wide F < W, narrow F > W, straight F = W')));
  }

  /* ── 步驟 4：h 畫 150 px，ρgh 畫 110 px；水深加倍後三角形正好切成 4 個原來的三角形 ── */
  function side(c, p) {
    title(c, tr('★ 資優：側壁受到的總力', '★ Advanced: total force on a side wall'));
    const X = 440, L = 60, B = 415, H0 = 150, P0 = 110;
    const grow = seg(p, .04, .22), avg = phase(p, .27, .4) * (1 - phase(p, .54, .59)), rise = phase(p, .59, .7), four = phase(p, .7, .76);
    const H = H0 * (1 + rise), top = B - H, len = z => P0 * z / H0;
    liquid(c, [[L, top], [X, top], [X, B], [L, B]], water, .4, [L, X, top]);
    wall(c, [[L, 90], [L, B], [X, B]]); line(c, X, 90, X, B, w, 9);
    c.save(); c.globalAlpha *= 1 - .7 * four;
    for (let i = 0; i < 12; i++) {
      const yy = B - 12.5 - 25 * i, z = yy - top; if (z <= 0) continue;
      const g0 = rise > 0 ? 1 : seg(grow * 1.6 - z / H0 * .6, 0, 1);
      const q = lerp(len(z), P0 / 2, avg) * g0;
      if (q > 5) arrow(c, X - 5 - q, yy, X - 5, yy, o, 4, Math.min(11, q * .8));
    }
    c.restore();
    if (grow >= 1) {
      line(c, X - 5, top, X - 5 - len(H), B, rgba(y, .9), 2.5, true);
      if (avg > 0) { c.save(); c.globalAlpha *= avg; line(c, X - 5 - P0 / 2, top, X - 5 - P0 / 2, B, o, 2.5); c.restore(); }
    }
    if (four > 0) {
      const x = X - 5, m = B - H0, T = [[[x, m - H0], [x, m], [x - P0, m]], [[x, m], [x, B], [x - P0, B]], [[x, m], [x - P0, m], [x - P0, B]], [[x - P0, m], [x - P0, B], [x - 2 * P0, B]]];
      c.save(); c.globalAlpha *= four;
      T.forEach((t, i) => {
        c.beginPath(); t.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
        c.fillStyle = rgba(i % 2 ? y : o, .3); c.fill(); c.strokeStyle = y; c.lineWidth = 2; c.stroke();
        text(c, 'F', (t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, 26, w);
      });
      c.restore();
    }
    depthMark(c, 95, top, B); text(c, rise > .98 ? '2h' : rise > 0 ? '' : 'h', 122, (top + B) / 2, 27, w);
    fade(c, p, .06, () => text(c, 'P = 0', X + 16, top, 24, y, 80, 'left'));
    if (rise === 0 || rise > .98) fade(c, p, .2, () => text(c, rise ? '2ρgh' : 'ρgh', X - 5 - len(H) / 2, B + 26, 25, y));
    fade(c, p, .1, () => eq(c, tr('壓力由 0 均勻增加到 ρgh', 'P rises evenly from 0 to ρgh'), 0));
    fade(c, p, .3, () => eq(c, tr('平均壓力 = ρgh/2', 'Average P = ρgh/2'), 1, o));
    fade(c, p, .4, () => eq(c, tr('側壁面積 = Lh（L：壁寬）', 'Wall area = Lh (L: width)'), 2));
    fade(c, p, .47, () => eq(c, 'F = (ρgh/2)(Lh) = ρgLh²/2', 3, y));
    fade(c, p, .68, () => eq(c, tr('水深 2h：ρgL(2h)²/2 = 4F', 'Depth 2h: ρgL(2h)²/2 = 4F'), 4, b));
    fade(c, p, .74, () => result(c, tr('水深加倍：平均壓力 2 倍 × 面積 2 倍 = 總力 4 倍', 'Double depth: 2× average P × 2× area = 4× force')));
  }

  mount('depth', [6, 6, 8, 8], (c, {n, p}) => [column, shapes, walls, side][n - 1](c, p));
})();
