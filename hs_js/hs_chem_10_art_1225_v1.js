/* hs_chem_10（溶液與濃度）共用小工具 window.C10；960 × 540 黑板畫布。
   文字一律用 C10.txt：_4 或 _{12} 是下標、^2 或 ^{-3} 是上標，字級最小 22px。
   玻璃器材與倒液用全站共用檔（ChemGlass／ChemPour／ChemDropper）；html 沒載入時由本檔補載。 */
window.C10 = (() => {
  'use strict';
  const {COL, rgba, lerp, ease, seg, hash} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, pink: k} = COL;
  const WATER = '#bfe3ee', DARK = '#0d201a';
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const E = (u, a, z) => ease(seg(u, a, z));       /* 第 a 秒到第 z 秒的緩動 0..1 */
  const num = (v, n = 2) => (Math.abs(v) < 0.5 * 10 ** -n ? 0 : v).toFixed(n).replace('-', '−');

  [['ChemGlass', 'chem_glass25d_1207_v1.js'], ['ChemPour', 'chem_pour_rod_1207_v1.js'], ['ChemDropper', 'chem_dropper_1207_v1.js']]
    .forEach(([api, file]) => {
      if (window[api] || document.querySelector('script[src*="' + file + '"]')) return;
      const s = document.createElement('script');
      s.src = 'assets/' + file;
      s.async = false;
      document.head.appendChild(s);
    });

  const font = size => '700 ' + size + 'px "Noto Sans TC","Heiti TC","Arial Unicode MS",sans-serif';
  function parts(s) {
    const out = [];
    String(s).replace(/([_^])(?:\{([^}]*)\}|(.))|([^_^]+)/g, (m, mark, many, one, plain) => {
      out.push(mark ? {s: many || one, m: mark} : {s: plain, m: ''});
      return '';
    });
    return out;
  }
  const MIN = 22;
  const partSize = (q, size) => (q.m ? Math.max(MIN, Math.round(size * 0.72)) : size);
  function width(c, s, size) {
    c.save();
    const total = parts(s).reduce((sum, q) => { c.font = font(partSize(q, size)); return sum + c.measureText(q.s).width; }, 0);
    c.restore();
    return total;
  }
  /* opt：align left｜center｜right、max 最大寬（放不下就縮字，最小 22px）、a 透明度 */
  function txt(c, s, x, z, size = 26, col = w, opt = {}) {
    const a = opt.a == null ? 1 : opt.a, max = opt.max || 900, align = opt.align || 'center';
    if (a <= 0.01) return 0;
    while (size > MIN && width(c, s, size) > max) size--;
    const wd = width(c, s, size);
    let X = align === 'left' ? x : align === 'right' ? x - wd : x - wd / 2;
    if (W5.debug) W5.boxes.push({str: s, x0: X, x1: X + wd, y0: z - size * 0.55, y1: z + size * 0.55, size, over: wd > max + 1});
    c.save();
    c.globalAlpha *= a;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    parts(s).forEach(q => {
      c.font = font(partSize(q, size));
      c.fillText(q.s, X, z + (q.m === '_' ? size * 0.26 : q.m === '^' ? -size * 0.3 : 0));
      X += c.measureText(q.s).width;
    });
    c.restore();
    return wd;
  }

  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'round';
    if (dash) c.setLineDash([6, 7]);
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(X, Z);
    c.stroke();
    c.restore();
  }
  function vec(c, x, z, X, Z, col = y, lw = 4) {
    const len = Math.hypot(X - x, Z - z);
    if (len > 2) W5.arrow(c, x, z, X, Z, col, lw, Math.min(len * 0.65, 14));
  }
  function dot(c, x, z, col, r = 6) {
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  function box(c, x, z, wd, ht, col = d, fill = '#13352e', r = 8, lw = 2.5) {
    if (wd <= 0 || ht <= 0) return;
    c.save();
    W5.rr(c, x, z, wd, ht, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  /* 水平括線：dir＝1 尖端朝下、−1 朝上 */
  function brace(c, x0, x1, z, dir, col = y, a = 1) {
    if (a <= 0.01) return;
    const m = (x0 + x1) / 2, h = 10 * dir;
    c.save();
    c.globalAlpha *= a;
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, z - h); c.lineTo(x0, z); c.lineTo(x1, z); c.lineTo(x1, z - h);
    c.moveTo(m, z); c.lineTo(m, z + h);
    c.stroke();
    c.restore();
  }
  function fade(c, a, fn) {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(a);
    fn();
    c.restore();
  }

  const title = (c, s) => txt(c, s, 480, 58, 30, w, {max: 890});
  function footer(c, s, a = 1, col = y) {
    fade(c, a, () => {
      const wd = Math.min(900, Math.max(320, width(c, s, 28) + 56));
      box(c, 480 - wd / 2, 474, wd, 50, col, 'rgba(11,26,21,0.92)', 25, 2.5);
      txt(c, s, 480, 499, 28, col, {max: 850});
    });
  }

  /* 燒杯液面高度（與 ChemGlass.beaker 同一公式），給倒液的液流終點用 */
  const surf = (q, level) => q.y - q.w * 0.13 - 4 - (q.h - 14) * level;
  const beaker = (c, q) => (window.ChemGlass ? ChemGlass.beaker(c, q) : null);
  const pour = (c, q) => (window.ChemPour ? ChemPour.pourAlongRod(c, q) : null);

  /* 直立量筒：x 中心、z 底、wd 寬、ht 滿刻度高、max 滿刻度、v 液量、step 小刻度、major 標數字的刻度 */
  function cylinder(c, q) {
    const {x, z, wd, ht, max, v, step, major, col = b} = q;
    const ry = wd * 0.12, l = x - wd / 2, r = x + wd / 2, at = val => z - ht * val / max, top = z - ht - 26;
    c.save();
    box(c, l - 16, z + ry - 2, wd + 32, 10, rgba(w, 0.7), 'rgba(214,240,250,0.25)', 5, 2);
    const s = at(v);
    if (v > 0) {
      c.beginPath();
      c.moveTo(l, s); c.lineTo(l, z);
      c.ellipse(x, z, wd / 2, ry, 0, Math.PI, 0, true);
      c.lineTo(r, s); c.closePath();
      c.fillStyle = rgba(col, 0.38); c.fill();
      c.beginPath(); c.ellipse(x, s, wd / 2, ry, 0, 0, Math.PI * 2);
      c.fillStyle = rgba(col, 0.45); c.fill();
    }
    if (q.inner) q.inner(at);
    c.strokeStyle = 'rgba(214,240,250,0.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(l, top); c.lineTo(l, z);
    c.ellipse(x, z, wd / 2, ry, 0, Math.PI, 0, true);
    c.lineTo(r, top); c.stroke();
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, top, wd / 2, ry, 0, 0, Math.PI * 2); c.stroke();
    for (let m = step; m <= max; m += step) {
      const big = m % major === 0;
      line(c, r - (big ? 22 : 13), at(m), r - 2, at(m), rgba(w, 0.75), 2);
      if (big) txt(c, String(m), r + 10, at(m), 22, d, {align: 'left', max: 60});
    }
    c.restore();
    return {top, l, r, at};
  }

  const mount = (name, draw, steps = [8, 8, 8, 8, 8]) => W5.register(name, {canvas: 'cvs-' + name, steps, draw});

  return {
    w, d, b, y, o, g, k, WATER, DARK,
    clamp, E, num, lerp, rgba, hash,
    txt, width, line, vec, dot, box, brace, fade, title, footer,
    surf, beaker, pour, cylinder, mount
  };
})();
