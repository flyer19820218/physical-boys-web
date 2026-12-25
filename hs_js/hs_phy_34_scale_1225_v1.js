/* 物4 動畫 5：浮體、繩張力與磅秤。圖上長度都由體積算出（cm → px），不是目測。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, water, wood, rgba, lerp, seg, ease, phase, show, text, line, title, eq, result,
    liquid, wall, ball, force, scale, mount} = P34Art;

  /* 共用尺寸（cm）：木塊 8×8×5、200 g → 吃水 200/64 = 3.125；球 200 cm³ → 半徑 3.63 */
  const BW = 8, BH = 5, DRAFT = 200 / 64, R = Math.cbrt(150 / Math.PI);
  const fade = (c, a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= Math.min(1, a); f(); c.restore(); };
  /* 算式逐行出現：rows = [[開始的 p, 文字, 顏色], …] */
  const rows = (c, p, list) => list.forEach(([a, s, col], i) => fade(c, seg(p, a, a + .06), () => eq(c, s, i, col)));
  const finish = (c, p, s) => fade(c, seg(p, .74, .8), () => result(c, s));

  function block(c, cx, yb, px) {
    const x = cx - BW * px / 2, h = BH * px, W = BW * px;
    c.save(); c.fillStyle = wood; c.fillRect(x, yb - h, W, h);
    c.strokeStyle = rgba('#6b4423', .55); c.lineWidth = 2;
    for (const f of [.3, .72]) { c.beginPath(); c.moveTo(x + 6, yb - h * f); c.lineTo(x + W - 6, yb - h * f); c.stroke(); }
    c.strokeStyle = '#6b4423'; c.strokeRect(x, yb - h, W, h); c.restore();
    text(c, '200 g', cx, yb - h / 2, px > 20 ? 26 : 22, '#2b1a0c', W);
  }
  /* 直筒杯（底面積 100 cm²，畫成 10 cm 寬） */
  function cup(c, cx, base, px, level, high) {
    const l = cx - 5 * px, r = cx + 5 * px, ty = base - level * px;
    liquid(c, [[l, base], [r, base], [r, ty], [l, ty]], water, .55, [l, r, ty]);
    wall(c, [[l, base - high * px], [l, base], [r, base], [r, base - high * px]]);
  }
  /* 水面標記：上升量 Δh 的上下箭頭 */
  function rise(c, x, y0, y1) {
    if (y0 - y1 < 3) return;
    line(c, x, y0, x, y1, y, 4); line(c, x - 9, y0, x + 9, y0, y, 3); line(c, x - 9, y1, x + 9, y1, y, 3);
  }
  /* 木塊底部高 zb 時直筒杯的液面：L = 8 + 0.64(L − zb) */
  const cupLevel = zb => zb >= 8 ? 8 : (8 - .64 * zb) / .36;
  /* 上寬下窄（寬 10 + h，前後 10 cm）：100L + 5L² = 1120 + 64 × 吃水；放好後 L = 9.079 cm */
  const flareLevel = sub => -10 + Math.sqrt(100 + (1120 + 64 * sub) / 5);

  /* 1 浮體與液面 */
  function floating(c, p) {
    const px = 26, cx = 260, base = 440, Y = h => base - h * px;
    const zb = lerp(8.7, 10 - DRAFT, phase(p, .06, .56)), L = cupLevel(zb), dh = L - 8;
    title(c, tr('放入木塊，液面升多少？', 'How far does the level rise?'));
    cup(c, cx, base, px, L, 12.2);
    block(c, cx, Y(zb), px);
    line(c, 112, Y(8), 424, Y(8), y, 2.5, true);
    text(c, tr('原液面', 'Before'), 104, Y(8), 22, y, 90, 'right');
    rise(c, 412, Y(8), Y(L));
    if (dh > .05) text(c, 'Δh ' + show(dh, 1) + ' cm', 430, Y(9), 23, y, 130, 'left');
    text(c, tr('底面積 100 cm²', 'Base 100 cm²'), cx, Y(3.1), 23, w, 240);
    text(c, tr('杯底水壓 ', 'Pressure ') + show(L, 1) + ' gf/cm²', cx, Y(1.3), 23, b, 250);
    rows(c, p, [
      [.1, tr('漂浮：浮力 = 物重 = 200 gf', 'Floats: buoyancy = 200 gf'), w],
      [.24, tr('排開水 200 cm³', 'Water displaced: 200 cm³'), b],
      [.38, 'Δh = 200 ÷ 100 = 2 cm', y],
      [.52, tr('杯底水壓增加', 'Extra pressure at the base'), w],
      [.62, '200 gf ÷ 100 cm² = 2 gf/cm²', g]]);
    finish(c, p, tr('液面升高 2 cm，杯底水壓就多 2 gf/cm²', 'Level up 2 cm, base pressure up 2 gf/cm²'));
  }

  /* 2 繩子的張力：右邊另外畫受力圖，0.75 px 代表 1 gw */
  const TIE = 1.6;                                /* 線長 cm */
  function thread(c, cx, y0, y1, slack) {
    c.save(); c.strokeStyle = '#ffd9b0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, y0);
    c.bezierCurveTo(cx + slack, lerp(y0, y1, .3), cx - slack, lerp(y0, y1, .7), cx, y1); c.stroke(); c.restore();
  }
  function tension(c, p) {
    const px = 24, cx = 172, base = 436, Y = h => base - h * px, K = .75;
    const m = phase(p, .06, .34), zb = lerp(.4, TIE, m), pull = phase(p, .34, .52);
    title(c, tr('球想浮上去，細線把它拉住', 'The thread holds the ball down'));
    cup(c, cx, base, px, 10, 12.6);
    thread(c, cx, base, Y(zb), 26 * Math.sqrt(1 - m));
    ball(c, cx, Y(zb + R), R * px, o);
    text(c, '200 cm³', cx, Y(zb + R) - 15, 24, '#11261f', 150); text(c, '120 g', cx, Y(zb + R) + 17, 24, '#11261f', 150);
    const fx = 385, fy = 285, up = 200 * K * phase(p, .02, .2), dn = 120 * K * phase(p, .12, .28), t = 80 * K * pull;
    force(c, fx, fy, 'up', up, b); force(c, fx, fy, 'down', dn, y); force(c, fx, fy + 120 * K, 'down', t, g);
    ball(c, fx, fy, 13, o);
    const tag = (a, s, v, ty, col) => fade(c, a, () => { text(c, s, fx + 22, ty - 14, 23, col, 130, 'left'); text(c, v, fx + 22, ty + 14, 23, col, 130, 'left'); });
    tag(seg(p, .1, .2), tr('浮力', 'Buoyancy'), '200 gw', 205, b);
    tag(seg(p, .2, .28), tr('重力', 'Gravity'), '120 gw', 333, y);
    tag(seg(p, .4, .52), tr('張力', 'Tension'), show(80 * pull, 0) + ' gw', 405, g);
    rows(c, p, [
      [.1, tr('全部沒入：F浮 = 200 gw', 'Submerged: Fb = 200 gw'), b],
      [.2, tr('重力：mg = 120 gw', 'Gravity: mg = 120 gw'), y],
      [.46, tr('靜止：F浮 = mg + T', 'At rest: Fb = mg + T'), w],
      [.56, tr('T = F浮 − mg', 'T = Fb − mg'), w],
      [.66, 'T = 200 − 120 = 80 gw', g]]);
    finish(c, p, tr('浮力比重力多出的 80 gw，由細線往下拉住', 'The thread supplies the missing 80 gw downward'));
  }

  /* 3 磅秤：球沒入深度 h 的體積 πh²(3R−h)/3 */
  const cap = h => { h = Math.max(0, Math.min(2 * R, h)); return Math.PI * h * h * (3 * R - h) / 3; };
  function solve(f, lo, hi) { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  const ballLevel = zb => solve(L => L - 8 - cap(L - zb) / 100, 8, 10.001);
  const REST = 9.2 - solve(h => cap(h) - 120, 0, 2 * R);   /* 停穩時排開 120 cm³，液面 9.2 cm */
  function reading(c, p) {
    const px = 22, cx = 190, base = 388, Y = h => base - h * px, CUT = .3, STOP = .72;
    const q = seg(p, CUT, STOP), r = seg(q, .5, 1);
    const zb = lerp(TIE, REST, ease(seg(q, 0, .5))) + .45 * Math.sin(r * Math.PI * 4) * (1 - r) ** 2;
    const L = ballLevel(zb), still = p < CUT || p >= STOP, cut = p >= CUT;
    title(c, tr('剪斷細線，讀數會變嗎？', 'Cut the thread: does the reading change?'));
    fade(c, seg(p, .04, .12), () => {
      c.save(); c.setLineDash([10, 8]); c.strokeStyle = g; c.lineWidth = 3; c.fillStyle = rgba(g, .08);
      W5.rr(c, 52, 84, 276, base + 3 - 84, 22); c.fill(); c.stroke(); c.restore();
    });
    cup(c, cx, base - 2, px, L, 12.6);
    if (!cut) thread(c, cx, base - 2, Y(zb), 0);
    else { thread(c, cx, base - 2, Y(TIE / 2), 5); thread(c, cx, Y(zb), Y(zb - TIE / 2), 3); }
    ball(c, cx, Y(zb + R), R * px, o); text(c, '120 g', cx, Y(zb + R), 24, '#11261f', 130);
    fade(c, seg(p, .24, .28) * (1 - seg(p, .4, .46)), () => text(c, tr('剪線', 'Cut'), cx + 58, Y(.9), 24, y, 100));
    scale(c, cx, base, 250, still ? '1020 gw' : '—');
    /* 系統外力：只在靜止時畫，兩箭頭等長 */
    const ext = p < CUT ? seg(p, .12, .2) : seg(p, STOP, STOP + .04);
    fade(c, ext, () => {
      text(c, tr('總重 1020 gw', 'Weight 1020 gw'), 436, 130, 23, y, 200); force(c, 436, 150, 'down', 90, y);
      force(c, 436, 370, 'up', 90, b); text(c, tr('秤撐 1020 gw', 'Scale 1020 gw'), 436, 394, 23, b, 200);
    });
    if (!still) text(c, tr('球在動，先不讀', 'Moving: wait'), 436, 260, 23, d, 200);
    rows(c, p, [
      [.04, tr('系統：杯＋水＋球＋線', 'System: cup, water, ball, thread'), g],
      [.12, '100 + 800 + 120 = 1020 gw', y],
      [.2, tr('浮力、繩張力都是內力', 'Buoyancy, tension: internal'), w],
      [.42, tr('外力只有總重和秤的支撐力', 'External: weight and scale'), w],
      [STOP, tr('停穩後：仍是 1020 gw', 'At rest again: 1020 gw'), y]]);
    fade(c, seg(p, .76, .82), () => result(c, tr('水面降了，但總重沒變，靜止讀數就不變', 'Level drops, total weight stays, so does the reading')));
  }

  /* 4 容器形狀：底面積同為 100 cm²，水深同為 8 cm */
  function shapes(c, p) {
    const px = 14, base = 306, Y = h => base - h * px, A = 135, B = 385, m = phase(p, .06, .56);
    /* 兩塊木塊同步下放：吃水永遠相同，負值表示還在水面上方 */
    const e = lerp(-1.3, DRAFT, m), sub = Math.max(0, e), La = 8 + .64 * sub, Lf = flareLevel(sub), za = La - e, zf = Lf - e;
    title(c, tr('底面積、水深都相同，形狀不同', 'Same base, same depth, different shape'));
    cup(c, A, base, px, La, 11.4);
    const half = h => (5 + h / 2) * px;
    liquid(c, [[B - half(0), base], [B + half(0), base], [B + half(Lf), Y(Lf)], [B - half(Lf), Y(Lf)]], water, .55, [B - half(Lf), B + half(Lf), Y(Lf)]);
    wall(c, [[B - half(11.4), Y(11.4)], [B - half(0), base], [B + half(0), base], [B + half(11.4), Y(11.4)]]);
    line(c, 50, Y(8), 540, Y(8), y, 2, true);
    block(c, A, Y(za), px); block(c, B, Y(zf), px);
    rise(c, A + 87, Y(8), Y(La)); rise(c, B + 84, Y(8), Y(Lf));
    text(c, tr('直筒', 'Straight'), A, base - 20, 22, w, 130); text(c, tr('上寬下窄', 'Wide top'), B, base - 20, 22, w, 134);
    line(c, 40, base + 5, 540, base + 5, d, 5);
    [[A, La], [B, Lf]].forEach(([x, L]) => {
      const f = 64 * sub;
      force(c, x - 46, base + 12, 'down', f * .3, o);
      if (f > 20) text(c, '+' + show(f, 0) + ' gw', x - 30, base + 40, 23, o, 130, 'left');
      text(c, 'Δh ' + show(L - 8) + ' cm', x, 396, 23, y, 220);
      text(c, tr('水壓 +', 'Δp +') + show(L - 8) + ' gf/cm²', x, 432, 23, b, 230);
    });
    rows(c, p, [
      [.14, tr('都排開水 200 cm³', 'Both displace 200 cm³'), w],
      [.28, tr('液面上升：2 cm > 1.08 cm', 'Rise: 2 cm > 1.08 cm'), y],
      [.42, tr('杯底水壓增加：直筒較多', 'Base pressure: straight gains more'), b],
      [.54, tr('對桌面的力：都多 200 gw', 'Force on table: both +200 gw'), o],
      [.64, tr('對桌面壓力：都多 2 gf/cm²', 'Table pressure: both +2 gf/cm²'), o]]);
    finish(c, p, tr('杯底水壓看液面高度，桌面受力看總重', 'Water pressure follows depth; table force follows weight'));
  }

  mount('scale', [6, 6, 6, 6], (c, {n, p}) => [floating, tension, reading, shapes][n - 1](c, p));
})();
