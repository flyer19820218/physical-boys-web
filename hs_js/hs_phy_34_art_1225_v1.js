/* 物4 流體：壓力與浮力 — 五支動畫與三座動手做共用的畫法。畫布一律 960×540。 */
window.P34Art = (() => {
  'use strict';
  const {COL, arrow, rgba, lerp, seg, clamp01, ease} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g} = COL;
  const water = '#2f9fd0', oil = '#e0b94a', mercury = '#c7d0d6', wood = '#c98a4b';

  const phase = (p, start = 0, end = .8) => ease(seg(p, start, end));
  const show = (v, digits = 2) => v.toFixed(digits).replace('-', '−');

  /* 文字：超出 max 寬度時最多縮到 22px */
  function text(c, s, x, ty, size = 26, color = w, max = 884, align = 'center') {
    c.save(); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
    const set = () => c.font = '700 ' + size + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
    set(); while (size > 22 && c.measureText(s).width > max) { size--; set(); }
    c.fillText(s, x, ty, max); c.restore();
  }
  function line(c, x, y0, x1, y1, col = d, lw = 2, dash = false) {
    c.save(); if (dash) c.setLineDash([7, 6]); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  function point(c, x, py, col, r = 6) { c.beginPath(); c.arc(x, py, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }

  /* 版面：標題在上、右側三到五行算式、最下面一行結論 */
  const title = (c, s) => text(c, s, 480, 52, 30, w, 900);
  const eq = (c, s, row, color = w, size = 27) => text(c, s, 750, 125 + row * 66, size, color, 388);
  function result(c, s, col = y) {
    line(c, 40, 468, 920, 468, rgba(d, .34), 1.5); text(c, s, 480, 504, 28, col, 900);
  }

  /* 液體：任意多邊形（points 依序），surface=[x0,x1,y] 時加一道液面亮線 */
  function liquid(c, points, color = water, alpha = .55, surface) {
    c.save(); c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = rgba(color, alpha); c.fill(); c.restore();
    if (surface) line(c, surface[0], surface[2], surface[1], surface[2], rgba('#dff6ff', .9), 3);
  }
  /* 器壁：開口容器的折線（不封頂） */
  function wall(c, points, col = w, lw = 4) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
    points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore();
  }
  function ball(c, x, by, r, color = o, label) {
    W5.ball(c, x, by, r, color);
    if (label) text(c, label, x, by, Math.min(26, Math.max(22, r)), '#11261f', r * 1.8);
  }
  /* 力箭頭：len 為像素長度，dir 為 'up'|'down'|'left'|'right'；長度太短就不畫 */
  function force(c, x, fy, dir, len, color, label, side = 'right') {
    if (len < 6) return;
    const v = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[dir];
    const x1 = x + v[0] * len, y1 = fy + v[1] * len;
    arrow(c, x, fy, x1, y1, color, 6, Math.min(18, len * .5));
    if (label) {
      if (v[0]) text(c, label, (x + x1) / 2, fy - 24, 23, color, 190);
      else text(c, label, x + (side === 'right' ? 12 : -12), (fy + y1) / 2, 23, color, 190, side === 'right' ? 'left' : 'right');
    }
  }
  /* 磅秤：台面頂端在 topY，中心 cx；reading 是顯示幕文字 */
  function scale(c, cx, topY, width, reading) {
    c.save();
    c.fillStyle = '#d5dfda'; c.fillRect(cx - width / 2, topY, width, 10);
    c.fillStyle = '#41594f'; W5.rr(c, cx - width * .42, topY + 12, width * .84, 50, 10); c.fill();
    c.fillStyle = '#0b1a15'; W5.rr(c, cx - width * .28, topY + 18, width * .56, 38, 6); c.fill();
    c.restore();
    text(c, reading, cx, topY + 38, 24, y, width * .54);
  }
  const mount = (key, steps, draw) => W5.register(key, {canvas: 'cvs-' + key, steps, draw});

  return {COL, w, d, b, y, o, g, water, oil, mercury, wood, arrow, rgba, lerp, seg, clamp01, ease,
    phase, show, text, line, point, title, eq, result, liquid, wall, ball, force, scale, mount};
})();
