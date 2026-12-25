/* 物4 流體：大氣壓力與壓力計（托里切利、表壓與絕對壓力、U 型管比液柱、汞壓力計） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, water, oil, mercury, arrow, rgba, lerp,
    phase, show, text, line, point, title, eq, result, liquid, wall, force, mount} = P34Art;
  const glass = '#dcebe6';

  /* 量高度的雙端短線＋文字 */
  function dim(c, x, y0, y1, col, label, side = 1) {
    if (Math.abs(y1 - y0) < 10) return;
    line(c, x, y0, x, y1, col, 3); line(c, x - 7, y0, x + 7, y0, col, 3); line(c, x - 7, y1, x + 7, y1, col, 3);
    text(c, label, x + side * 14, (y0 + y1) / 2, 24, col, 105, side > 0 ? 'left' : 'right');
  }
  /* 等截面 U 型管：q = {l:[內左,內右], r:[內左,內右], top, inner, bot}，yl、yr 為兩側液面 */
  function uLiquid(c, q, yl, yr, col, alpha) {
    liquid(c, [[q.l[0], yl], [q.l[0], q.bot], [q.r[1], q.bot], [q.r[1], yr], [q.r[0], yr], [q.r[0], q.inner], [q.l[1], q.inner], [q.l[1], yl]], col, alpha);
    line(c, q.l[0], yl, q.l[1], yl, '#dff6ff', 3); line(c, q.r[0], yr, q.r[1], yr, '#dff6ff', 3);
  }

  /* 1 托里切利：3.3 px = 1 cm */
  function torricelli(c, p) {
    const cm = 3.3, ys = 400, q = phase(p, .1, .62), h = lerp(94, 76, q), yt = ys - h * cm, top = ys - 94 * cm;
    title(c, tr('大氣壓力能撐住多高的汞柱？', 'How tall a mercury column can air hold up?'));
    liquid(c, [[90, ys], [450, ys], [450, 448], [90, 448]], mercury, .6, [90, 450, ys]);
    c.fillStyle = W5.COL.bg; c.fillRect(256, top, 28, ys - top);
    liquid(c, [[256, yt], [284, yt], [284, ys + 1], [256, ys + 1]], mercury, .85, [256, 284, yt]);
    wall(c, [[90, 375], [90, 448], [450, 448], [450, 375]], glass);
    wall(c, [[254, 428], [254, top], [286, top], [286, 428]], glass);
    const v = phase(p, .35, .5);
    if (v > 0) {
      c.save(); c.globalAlpha = v;
      line(c, 270, top + 24, 308, top + 24, b, 2); text(c, tr('近似真空', 'near vacuum'), 316, top + 24, 24, b, 200, 'left');
      c.restore();
    }
    dim(c, 312, yt, ys, y, 'h = ' + show(h, 0) + ' cm');
    const a = 70 * phase(p, 0, .12);
    for (const x of [130, 200, 425]) force(c, x, ys - 4 - a, 'down', a, o);
    text(c, tr('大氣壓力 P₀', 'air pressure P₀'), 155, 300, 24, o, 185);
    if (p > .3) eq(c, 'P₀ = ρ g h', 0, y, 31);
    if (p > .45) eq(c, '= 13600 × 9.8 × 0.76', 1);
    if (p > .6) eq(c, '≈ 1.013 × 10⁵ Pa', 2, g, 30);
    if (p > .7) eq(c, '= 1 atm = 76 cmHg', 3, g, 30);
    if (p > .74) result(c, tr('槽面上的大氣壓力，剛好撐住 76 cm 高的汞柱', 'Air pressing on the trough holds up exactly 76 cm of mercury'));
  }

  /* 潛水者：面朝右、水平姿勢，(x, py) 為身體中心 */
  function diver(c, x, py, u) {
    c.save(); c.translate(x, py); c.lineCap = 'round'; c.lineJoin = 'round';
    const k = Math.sin(u * 5) * 5;
    c.strokeStyle = '#12303c'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-20, 2); c.lineTo(-46, 3 + k); c.moveTo(-20, 4); c.lineTo(-46, 7 - k); c.stroke();
    c.fillStyle = o; for (const s of [k, -k]) { c.beginPath(); c.moveTo(-44, 3 + s); c.lineTo(-68, -4 + s * 1.5); c.lineTo(-66, 12 + s * 1.5); c.closePath(); c.fill(); }
    c.fillStyle = '#12303c'; W5.rr(c, -26, -9, 50, 20, 10); c.fill();
    c.fillStyle = y; W5.rr(c, -20, -20, 34, 11, 5); c.fill();
    c.strokeStyle = '#12303c'; c.lineWidth = 7; c.beginPath(); c.moveTo(14, 6); c.lineTo(28, 18); c.stroke();
    c.fillStyle = '#f0c39a'; c.beginPath(); c.arc(34, -2, 11, 0, W5.TAU); c.fill();
    c.fillStyle = b; W5.rr(c, 36, -8, 11, 10, 3); c.fill();
    c.restore();
  }

  /* 2 表壓與絕對壓力：30 px = 1 m；長條 130 px = 1 atm */
  function gauge(c, p, u) {
    const ys = 112, m = 30, h = 10 * phase(p, .06, .72), py = ys + h * m, G = 9800 * h / 101300, A = 130, base = 414;
    title(c, tr('潛得越深，表壓與絕對壓力怎麼變？', 'Diving deeper: gauge and absolute pressure'));
    liquid(c, [[30, ys], [290, ys], [290, 450], [30, 450]], water, .4, [30, 290, ys]);
    for (let i = 0; i <= 10; i += 5) {
      line(c, 30, ys + i * m, 46, ys + i * m, w, 3);
      if (i) text(c, i + ' m', 54, ys + i * m, 22, w, 60, 'left');
    }
    for (let i = 0; i < 4; i++) {
      const f = (u * .55 + i / 4) % 1, by = py - 14 - f * 70;
      if (by > ys + 6) { c.strokeStyle = rgba('#dff6ff', .8 * (1 - f)); c.lineWidth = 2; c.beginPath(); c.arc(236 + Math.sin(f * 9 + i) * 5, by, 3 + 3 * f, 0, W5.TAU); c.stroke(); }
    }
    diver(c, 196, py, u);
    text(c, 'h = ' + show(h, 1) + ' m', 156, py - 38, 24, y, 124);
    const bar = (x, y0, y1, col, s) => {
      c.fillStyle = rgba(col, .8); c.fillRect(x - 40, y1, 80, y0 - y1);
      if (y0 - y1 > 32) text(c, s, x, (y0 + y1) / 2, 24, '#11261f', 74);
    };
    const gh = G * A;
    line(c, 312, base, 540, base, d, 3);
    bar(368, base, base - gh, b, tr('表壓', 'gauge'));
    bar(480, base, base - A, o, tr('大氣', 'air')); bar(480, base - A, base - A - gh, b, tr('表壓', 'gauge'));
    line(c, 322, base - A, 440, base - A, rgba(o, .8), 2, true);
    text(c, show(G) + ' atm', 368, base - Math.max(gh, 0) - 20, 22, b, 108);
    text(c, show(1 + G) + ' atm', 480, base - A - gh - 20, 22, y, 108);
    text(c, tr('表壓', 'gauge'), 368, 438, 24, b, 108); text(c, tr('絕對壓力', 'absolute'), 480, 438, 24, y, 112);
    if (p > .12) eq(c, tr('表壓 = ρ g h', 'gauge = ρ g h'), 0, b, 30);
    if (p > .25) eq(c, '= 1000 × 9.8 × ' + show(h, 1), 1);
    if (p > .72) eq(c, '= 9.8 × 10⁴ Pa ≈ 1 atm', 2, b);
    if (p > .4) eq(c, tr('絕對壓力 = 大氣 + 表壓', 'absolute = air + gauge'), 3, y);
    if (p > .75) eq(c, '≈ 1 + 1 = 2 atm', 4, y, 30);
    if (p > .77) result(c, tr('水深約 10 m：表壓約 1 atm，絕對壓力約 2 atm', 'About 10 m down: gauge ≈ 1 atm, absolute ≈ 2 atm'));
  }

  /* 3 油與水：22 px = 1 cm；油柱 h1，水面左降右升各 0.4 h1（等截面、體積守恆） */
  function twoLiquids(c, p) {
    const cm = 22, y0 = 260, q = {l: [150, 200], r: [340, 390], top: 104, inner: 395, bot: 442};
    const h1 = 10 * phase(p, .08, .66), s = .4 * h1, yi = y0 + s * cm, yr = y0 - s * cm, yo = yi - h1 * cm;
    title(c, tr('U 型管倒入油：兩邊液柱差多少？', 'Pour oil into a U-tube: compare the columns'));
    uLiquid(c, q, yi, yr, water, .6);
    liquid(c, [[150, yo], [200, yo], [200, yi], [150, yi]], oil, .85, h1 > .1 ? [150, 200, yo] : null);
    const flow = p > .06 && p < .66;
    c.fillStyle = oil; c.fillRect(60, 74, 120, 10); c.fillRect(170, 74, 10, 16);
    if (flow) c.fillRect(172, 88, 6, yo - 88);
    wall(c, [[60, 71], [183, 71], [183, 91]], glass, 3); wall(c, [[60, 87], [167, 87], [167, 91]], glass, 3);
    wall(c, [[148, q.top], [148, 444], [392, 444], [392, q.top]], glass); wall(c, [[202, q.top], [202, 393], [338, 393], [338, q.top]], glass);
    if (h1 > 1.7) text(c, tr('油', 'oil'), 175, (yo + yi) / 2, 25, '#11261f', 46);
    text(c, tr('水', 'water'), 270, 419, 25, w, 120);
    if (h1 > 1) {
      line(c, 100, yi, 448, yi, y, 2, true); point(c, 175, yi, y); point(c, 365, yi, y);
      text(c, tr('同高等壓', 'equal P'), 270, yi - 20, 24, y, 128);
      dim(c, 124, yo, yi, oil, show(h1, 1) + ' cm', -1); dim(c, 416, yr, yi, b, show(2 * s, 1) + ' cm');
    }
    if (p > .16) eq(c, 'P₀ + ρ₁gh₁ = P₀ + ρ₂gh₂', 0);
    if (p > .34) eq(c, 'ρ₁h₁ = ρ₂h₂', 1, y, 31);
    if (p > .5) eq(c, tr('油 0.8 × ', 'oil 0.8 × ') + show(h1, 1) + tr(' = 水 1.0 × ', ' = water 1.0 × ') + show(2 * s, 1), 2, g);
    if (p > .7) {
      eq(c, tr('左側水面降 4 cm', 'left water drops 4 cm'), 3, b); eq(c, tr('= 右側水面升 4 cm', '= right water rises 4 cm'), 4, b);
    }
    if (p > .74) result(c, tr('從油水交界面起算：密度小的液體，液柱比較高', 'Above the interface, the less dense liquid stands taller'));
  }

  /* 4 開口汞壓力計：28 px = 1 cm；壓力箭頭 1 px = 1 cmHg */
  function manometer(c, p, u) {
    const cm = 28, y0 = 290, q = {l: [230, 270], r: [380, 420], top: 104, inner: 400, bot: 440};
    const D = 5 * phase(p, .1, .66), yl = y0 + D / 2 * cm, yr = y0 - D / 2 * cm, hot = D / 5;
    title(c, tr('加熱瓶中氣體，用汞面高度差量壓力', 'Heat the gas; read its pressure from the mercury'));
    /* 氣體：瓶、導管、左管上段 */
    const gas = rgba(o, .16 + .26 * hot);
    c.fillStyle = gas; c.beginPath(); c.arc(100, 250, 56, 0, W5.TAU); c.fill();
    c.fillRect(88, 106, 24, 90); c.fillRect(112, 106, 158, 22); c.fillRect(230, 128, 40, yl - 128);
    c.strokeStyle = glass; c.lineWidth = 4; c.beginPath(); c.arc(100, 250, 58, -Math.PI / 2 + .24, Math.PI * 1.5 - .24); c.stroke();
    uLiquid(c, q, yl, yr, mercury, .8);
    wall(c, [[86, 194], [86, 104], [272, 104], [272, 398], [378, 398], [378, 104]], glass);
    wall(c, [[114, 194], [114, 130], [228, 130], [228, 442], [422, 442], [422, 104]], glass);
    text(c, tr('氣體', 'gas'), 100, 250, 26, w, 90);
    /* 酒精燈 */
    const f = phase(p, .02, .12), fl = 44 * f * (1 + .07 * Math.sin(u * 11));
    if (f > 0) for (const [r, col] of [[1, o], [.55, y]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(100, 364 - fl * r);
      c.quadraticCurveTo(100 + 22 * r, 364 - fl * .3 * r, 100, 364); c.quadraticCurveTo(100 - 22 * r, 364 - fl * .3 * r, 100, 364 - fl * r); c.fill();
    }
    c.fillStyle = d; c.fillRect(94, 362, 12, 14); c.fillStyle = '#41594f'; W5.rr(c, 62, 376, 76, 44, 12); c.fill();
    text(c, tr('加熱', 'heat'), 100, 440, 24, o, 120);
    /* 同一水平面 */
    if (D > .4) { line(c, 214, yl, 476, yl, y, 2, true); point(c, 250, yl, y); point(c, 400, yl, y); }
    arrow(c, 250, yl - 6 - 76 - D, 250, yl - 6, o, 6, 18); arrow(c, 400, yr - 6 - 76, 400, yr - 6, b, 6, 18);
    text(c, tr('P氣', 'P gas'), 282, yl - 48, 25, o, 92, 'left'); text(c, 'P₀', 434, yr - 48, 25, b, 60, 'left');
    dim(c, 446, yr, yl, y, show(D, 1) + ' cm');
    if (p > .15) eq(c, tr('同一水平面，壓力相等', 'same level, same pressure'), 0);
    if (p > .28) eq(c, tr('P氣 = P₀ + 高度差', 'P gas = P₀ + height gap'), 1, y, 29);
    if (p > .4) eq(c, '= 76 + ' + show(D, 1) + ' = ' + show(76 + D, 1) + ' cmHg', 2, g, 29);
    if (p > .7) {
      eq(c, tr('左管汞面降 2.5 cm', 'left level drops 2.5 cm'), 3, b); eq(c, tr('= 右管汞面升 2.5 cm', '= right level rises 2.5 cm'), 4, b);
    }
    if (p > .74) result(c, tr('開口端汞面高 5 cm，瓶內氣體壓力就是 81 cmHg', 'Open side 5 cm higher, so the gas is at 81 cmHg'));
  }

  mount('atmos', [6, 6, 6, 6], (c, {n, p, u}) => {
    if (n === 1) torricelli(c, p); else if (n === 2) gauge(c, p, u); else if (n === 3) twoLiquids(c, p); else manometer(c, p, u);
  });
})();
