/* 物4 流體 — 浮力：上下壓力差 → 排開液體的重量 → 水中的加速度 → 下潛再浮起。draw 為純函式。 */
(() => {
  'use strict';
  const {w, d: dim, b, y, o, g, wood, rgba, lerp, seg, phase, show, text, line, point,
    title, eq, result, liquid, wall, ball, force, mount} = P34Art;
  const TOP = 88, FLOOR = 452;                       /* 前三步的水面與槽底 */

  const fade = (c, a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); };
  /* 第 at 進度才淡入的一段 */
  const when = (c, p, at, fn) => fade(c, phase(p, at, at + .05), fn);

  /* 帶下標的算式：parts 內字串為正常字，[字] 為下標 */
  function rich(c, parts, x, cy, size, color) {
    c.save(); c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'middle';
    const f = sub => '700 ' + (sub ? 22 : size) + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
    const items = parts.map(q => {
      const sub = Array.isArray(q), s = sub ? q[0] : q; c.font = f(sub);
      return {s, sub, len: c.measureText(s).width};
    });
    let px = x - items.reduce((a, i) => a + i.len, 0) / 2;
    items.forEach(i => { c.font = f(i.sub); c.fillText(i.s, px, cy + (i.sub ? 9 : 0)); px += i.len; });
    c.restore();
  }
  const row = i => 125 + i * 66;
  const liq = () => [tr('液', 'liq')], obj = () => [tr('物', 'obj')], disp = () => [tr('排', 'disp')];

  function tank(c, x0, x1, top, floor) {
    liquid(c, [[x0, top], [x1, top], [x1, floor], [x0, floor]], undefined, .34, [x0, x1, top]);
    wall(c, [[x0, top - 14], [x0, floor], [x1, floor], [x1, top - 14]]);
  }
  function cube(c, x, top, size, fill, edge, dash) {
    c.save(); c.fillStyle = fill; c.fillRect(x - size / 2, top, size, size);
    if (dash) c.setLineDash([9, 7]);
    c.strokeStyle = edge; c.lineWidth = 3; c.strokeRect(x - size / 2, top, size, size); c.restore();
  }

  /* 1 上下壓力差：10 px = 1 cm，4 px = 1 N */
  function step1(c, p) {
    title(c, tr('浮力從哪來？上下表面的壓力差', 'Where buoyancy comes from: pressure difference'));
    tank(c, 40, 540, TOP, FLOOR);
    const h = lerp(10, 15, phase(p, .46, .74)), cx = 300, N = 4;
    const yt = TOP + h * 10, yb = yt + 100, down = .98 * h, up = .98 * (h + 10), side = .98 * (h + 5);
    const gUp = phase(p, .04, .16), gDown = phase(p, .16, .26), gSide = phase(p, .36, .44);
    line(c, 58, yt, 250, yt, dim, 2, true); line(c, 58, yb, 250, yb, dim, 2, true);
    text(c, tr('深 ', '') + show(h, 1) + ' cm', 110, yt - 18, 22, w, 130);
    text(c, tr('深 ', '') + show(h + 10, 1) + ' cm', 110, yb + 20, 22, w, 130);
    cube(c, cx, yt, 100, rgba(wood, .92), '#f0c999');
    text(c, Math.round(98 * h) + ' Pa', 465, yt - 6, 24, b, 130);
    text(c, Math.round(98 * (h + 10)) + ' Pa', 465, yb + 6, 24, o, 130);
    /* 側面合力作用在壓力中心（比面心略低） */
    const ys = yt + 50 + 1000 / (12 * (h + 5));
    fade(c, gSide * .85, () => {
      force(c, 250 - side * N * gSide, ys, 'right', side * N * gSide, dim);
      force(c, 350 + side * N * gSide, ys, 'left', side * N * gSide, dim);
    });
    force(c, cx, yt - down * N * gDown, 'down', down * N * gDown, b);
    force(c, cx, yb + up * N * gUp, 'up', up * N * gUp, o);
    fade(c, gDown, () => text(c, show(down, 1) + ' N', cx + 16, yt - 26, 23, b, 90, 'left'));
    fade(c, gUp, () => text(c, show(up, 1) + ' N', cx + 16, yb + 46, 23, o, 90, 'left'));
    const net = phase(p, .27, .35);
    force(c, cx, yt + 70, 'up', 9.8 * N * net, y);
    when(c, p, .1, () => eq(c, tr('下推上 ', 'Up ') + '1960 × 0.01 = 19.6 N', 0, o));
    when(c, p, .2, () => eq(c, tr('上推下 ', 'Down ') + '980 × 0.01 = 9.8 N', 1, b));
    when(c, p, .3, () => eq(c, tr('淨力 ', 'Net ') + '19.6 − 9.8 = 9.8 N ↑', 2, y));
    when(c, p, .38, () => eq(c, tr('側面的力左右抵消', 'Side forces cancel'), 3, dim, 25));
    when(c, p, .46, () => eq(c, tr('下移 ', 'Deeper ') + show(up, 1) + ' − ' + show(down, 1) + ' = 9.8 N', 4, w));
    when(c, p, .75, () => result(c, tr('越深，上下壓力都變大，但差值不變', 'Deeper: both pressures rise, the difference stays')));
  }

  /* 2 換成同形狀的水團：12 px = 1 cm；四周箭頭長度正比於壓力，浮力與水重都是 100 px = 9.8 N */
  function step2(c, p) {
    title(c, tr('把物體換成同形狀的一團水', 'Swap the object for water of the same shape'));
    tank(c, 40, 540, TOP, FLOOR);
    const cx = 290, S = 120, yt = TOP + 120, yb = yt + S, cy = yt + S / 2;
    const out = phase(p, .06, .22), back = phase(p, .64, .76);
    const solid = Math.max(1 - out, back);
    cube(c, cx, yt, S, rgba('#7fd6f7', .38), '#dff6ff', true);
    fade(c, solid, () => cube(c, cx, yt, S, rgba(wood, .9), '#f0c999'));
    text(c, solid > .5 ? tr('物體', 'object') : tr('水團', 'water'), cx - 100 - 40, yt - 40, 24, solid > .5 ? '#f0c999' : '#dff6ff', 110);
    /* 四周的水的推力：長度正比於該處壓力 */
    const surround = lerp(1, .38, phase(p, .38, .48)), L = depth => depth * 3.4;
    fade(c, surround, () => {
      [-42, 0, 42].forEach(q => {
        if (q) force(c, cx + q, yt - L(10), 'down', L(10), b);
        if (q) force(c, cx + q, yb + L(20), 'up', L(20), b);
        const dep = 15 + q / 12;
        force(c, cx - S / 2 - L(dep), cy + q, 'right', L(dep), b);
        force(c, cx + S / 2 + L(dep), cy + q, 'left', L(dep), b);
      });
    });
    const f = phase(p, .38, .5), wg = phase(p, .24, .34) * (1 - back);
    force(c, cx, cy, 'down', 100 * wg, g); force(c, cx, cy, 'up', 100 * f, y);
    point(c, cx, cy, w, 5);
    fade(c, f, () => text(c, tr('浮力 9.8 N', 'Buoyancy 9.8 N'), cx, cy - 118, 24, y, 200));
    fade(c, phase(p, .28, .34) * (1 - back), () => text(c, tr('水重 9.8 N', 'Weight 9.8 N'), cx, cy + 152, 24, g, 200));
    when(c, p, .24, () => eq(c, tr('1 L 水重 ', '1 L water: ') + '1 × 9.8 = 9.8 N', 0, g));
    when(c, p, .34, () => eq(c, tr('水團靜止 → 合力為零', 'At rest → net force is zero'), 1));
    when(c, p, .44, () => eq(c, tr('四周水的合力 = 水團重量', 'Push of water = its weight'), 2, b));
    when(c, p, .66, () => eq(c, tr('換回物體，四周壓力不變', 'Object back: same pressures'), 3));
    when(c, p, .74, () => rich(c, ['F = ρ', liq(), ' V', disp(), ' g'], 750, row(4), 32, y));
    when(c, p, .77, () => result(c, tr('浮力 = 排開液體的重量', 'Buoyancy = weight of the displaced liquid')));
  }

  /* 3 密度 0.5 的球放手：重量 60 px、浮力 120 px；位移 ∝ t² */
  function step3(c, p) {
    title(c, tr('密度 0.5 g/cm³ 的球，在水中放手', 'Release a 0.5 g/cm³ ball under water'));
    tank(c, 40, 540, TOP, FLOOR);
    const t = seg(p, .32, .74), Y = q => 384 - 128 * q * q, cx = 300, by = Y(t), r = 30;
    const gw = phase(p, .04, .13), gf = phase(p, .13, .27);
    /* 每隔相同時間記一點：間距 1:3:5:7 */
    if (t > 0) for (let i = 0; i <= 4; i++) if (t >= i / 4) {
      line(c, 150, Y(i / 4), 196, Y(i / 4), rgba(dim, .7), 2); point(c, 173, Y(i / 4), o, 6);
    }
    fade(c, phase(p, .32, .38), () => {
      text(c, tr('相同時間間隔', 'Equal time steps'), 173, 204, 22, dim, 200);
      text(c, tr('（慢動作）', '(slow motion)'), 173, 232, 22, dim, 200);
    });
    ball(c, cx, by, r, o);
    force(c, cx, by, 'down', 60 * gw, g); force(c, cx, by, 'up', 120 * gf, y);
    point(c, cx, by, w, 5);
    fade(c, gw, () => text(c, tr('重量 mg', 'Weight mg'), cx + 44, by + 38, 24, g, 190, 'left'));
    fade(c, gf, () => text(c, tr('浮力 2mg', 'Buoyancy 2mg'), cx + 20, by - 84, 24, y, 200, 'left'));
    when(c, p, .16, () => rich(c, [tr('浮力 / 重量 = ρ', 'Fb / W = ρ'), liq(), ' / ρ', obj(), ' = 2'], 750, row(0), 27, y));
    when(c, p, .32, () => eq(c, '2mg − mg = ma', 1));
    when(c, p, .46, () => rich(c, ['a = g ( ρ', liq(), ' / ρ', obj(), ' − 1 )'], 750, row(2), 29, w));
    when(c, p, .6, () => eq(c, tr('a = g (2 − 1) = g，向上', 'a = g (2 − 1) = g, upward'), 3, o));
    when(c, p, .68, () => eq(c, tr('忽略阻力與被帶動的水', 'Ignoring drag and added mass'), 4, dim, 23));
    when(c, p, .75, () => result(c, tr('浮力是重量的 2 倍，淨力剛好等於 mg 向上', 'Buoyancy is twice the weight: net force is mg upward')));
  }

  /* 4 下潛再浮起：深度 4t − 5t²；1 m = 312.5 px；v 1 m/s = 27.5 px */
  function step4(c, p) {
    title(c, tr('以 4 m/s 入水：下潛再浮起（取 g = 10）', 'Entering at 4 m/s: down and back up (g = 10)'));
    const S = 150, M = 312.5, T0 = -.05;
    const t = lerp(T0, .8, seg(p, .08, .75)), tt = Math.max(0, t);
    const depth = t < 0 ? 4 * t + 5 * t * t : 4 * t - 5 * t * t;
    const v = t < 0 ? 4 + 10 * t : 4 - 10 * t, bx = 170, by = S + depth * M;
    tank(c, 40, 240, S, 450);
    text(c, tr('慢動作', 'slow-mo'), 92, 112, 22, dim, 100);
    if (t >= .4) { line(c, 48, 400, 232, 400, y, 2, true); text(c, '0.8 m', 198, 426, 23, y, 80); }
    ball(c, bx, by, 14, o);
    if (Math.abs(v) > .1) force(c, bx + 32, by, v > 0 ? 'down' : 'up', Math.abs(v) * 13, w, 'v');
    if (t >= 0) { force(c, bx - 32, by + 22, 'up', 44, g); text(c, 'a', bx - 52, by + 17, 23, g, 40); }

    const gx = 325, gy = 275, X = q => gx + q * 225, V = q => gy - q * 27.5;
    W5.arrow(c, gx, 402, gx, 138, dim, 2, 11); W5.arrow(c, gx, gy, 548, gy, dim, 2, 11);
    text(c, 'v (m/s)', gx, 96, 22, w, 120); text(c, tr('向下為正', 'down is +'), gx, 122, 22, dim, 150);
    text(c, '+4', gx - 10, V(4), 22, w, 50, 'right'); text(c, '0', gx - 10, gy, 22, w, 50, 'right');
    text(c, '−4', gx - 10, V(-4), 22, w, 50, 'right');
    line(c, X(.8), gy, X(.8), V(-4), rgba(dim, .5), 2, true);
    text(c, '0.4', X(.4) - 16, gy + 20, 22, w, 60); text(c, '0.8', X(.8), gy - 20, 22, w, 60);
    text(c, 't (s)', 533, gy + 22, 22, w, 60);
    if (t > 0) line(c, X(0), V(4), X(tt), V(4 - 10 * tt), o, 4);
    if (t >= 0) point(c, X(tt), V(4 - 10 * tt), y, 7);
    text(c, 't = ' + show(tt) + ' s', 430, 432, 25, y, 200);

    when(c, p, .06, () => eq(c, tr('a = 10 × (2 − 1) = 10，向上', 'a = 10 × (2 − 1) = 10, upward'), 0, w, 26));
    if (t >= .4) {
      when(c, p, .435, () => eq(c, tr('停下 ', 'Stops at ') + 't = 4 / 10 = 0.4 s', 1, o));
      when(c, p, .5, () => eq(c, tr('最深 ', 'Deepest ') + '4² / (2 × 10) = 0.8 m', 2, y));
    }
    when(c, p, .75, () => eq(c, tr('回到水面 再 0.4 s', 'Back to surface: 0.4 s more'), 3, o));
    when(c, p, .79, () => eq(c, tr('共 0.4 + 0.4 = 0.8 s', 'Total 0.4 + 0.4 = 0.8 s'), 4, w));
    when(c, p, .79, () => result(c, tr('全程加速度不變，v–t 是一條直線，去回對稱', 'Constant acceleration: one straight v–t line, symmetric')));
  }

  mount('buoy', [6, 6, 6, 6], (c, {n, p}) => [step1, step2, step3, step4][n - 1](c, p));
})();
