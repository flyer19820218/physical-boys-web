/* hs_chem_07（反應熱與黑斯定律）共用畫法；沿用 hs_chem_01 的黑板元件。 */
W5.mode = "step";   /* 學生模式：一次播一步 */
(() => { const reg = W5.register; W5.register = (name, spec) => { const draw = spec.draw, starts = []; let total = 0; spec.steps.forEach(d => { starts.push(total); total += d; }); reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }}); }; })();
window.C07 = (() => {
  'use strict';
  const {COL, rgba, lerp, arrow} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, pink: k} = COL;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const num = (v, n = 2) => (Math.abs(v) < 0.5 * 10 ** (-n) ? 0 : v).toFixed(n).replace('-', '−');
  const phase = (p, start = 0, end = 0.84) => clamp((p - start) / (end - start));

  function fitText(c, s, x, z, size = 26, col = w, max = 900, align = 'center') {
    c.save();
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = col;
    do {
      c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
      if (c.measureText(s).width <= max || size <= 22) break;
      size--;
    } while (size >= 22);
    c.fillText(s, x, z);
    c.restore();
  }

  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw;
    if (dash) c.setLineDash([6, 6]);
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(X, Z);
    c.stroke();
    c.restore();
  }

  function vec(c, x, z, X, Z, col, lw = 4) {
    const len = Math.hypot(X - x, Z - z);
    if (len > 1) arrow(c, x, z, X, Z, col, lw, Math.min(len * 0.65, 14));
  }

  function dot(c, x, z, col, r = 6) {
    c.beginPath();
    c.arc(x, z, r, 0, 2 * Math.PI);
    c.fillStyle = col;
    c.fill();
  }

  function circ(c, x, z, r, col = d, lw = 2, dash = false, fill) {
    c.save();
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = col;
    c.lineWidth = lw;
    if (dash) c.setLineDash([6, 6]);
    c.stroke();
    c.restore();
  }

  function ball(c, x, z, r, col, label) {
    c.save();
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffff66');
    gr.addColorStop(0.28, rgba(col, 0.95));
    gr.addColorStop(1, rgba(col, 0.55));
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = col;
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
    if (label) fitText(c, label, x, z, Math.min(24, Math.max(22, r + 4)), '#0d201a', r * 1.8);
  }

  function axes(c, x, z, lx, ly, xl, yl, col = d) {
    line(c, x, z, x + lx, z, col, 2.5);
    line(c, x, z, x, z - ly, col, 2.5);
    vec(c, x + lx - 10, z, x + lx, z, col, 2.5);
    vec(c, x, z - ly + 10, x, z - ly, col, 2.5);
    if (xl) fitText(c, xl, x + lx - 4, z + 24, 22, col, 180, 'right');
    if (yl) fitText(c, yl, x + 10, z - ly - 6, 22, col, 210, 'left');
  }

  function box(c, x, z, wd, ht, col = d, fill = '#13352e', r = 8, lw = 2.5) {
    c.save();
    W5.rr(c, x, z, wd, ht, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (col) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.stroke();
    }
    c.restore();
  }

  /* 簡易玻璃燒杯（2.5D 橢圓液面） */
  function beaker(c, x, z, wd, ht, fillFrac = 0.5, liqCol = b) {
    c.save();
    const ry = Math.max(5, wd * 0.1);
    const topY = z;
    const botY = z + ht;
    if (fillFrac > 0) {
      const ly = botY - ht * clamp(fillFrac, 0, 0.92);
      c.fillStyle = rgba(liqCol, 0.28);
      c.beginPath();
      c.moveTo(x + 2, ly);
      c.lineTo(x + 2, botY - ry * 0.5);
      c.ellipse(x + wd / 2, botY - ry * 0.5, wd / 2 - 2, ry * 0.85, 0, Math.PI, 0, true);
      c.lineTo(x + wd - 2, ly);
      c.closePath();
      c.fill();
      c.beginPath();
      c.ellipse(x + wd / 2, ly, wd / 2 - 2, ry * 0.8, 0, 0, Math.PI * 2);
      c.fillStyle = rgba(liqCol, 0.45);
      c.fill();
      c.strokeStyle = rgba(liqCol, 0.85);
      c.lineWidth = 2;
      c.stroke();
    }
    c.strokeStyle = rgba(w, 0.78);
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x, topY);
    c.lineTo(x, botY - ry * 0.5);
    c.ellipse(x + wd / 2, botY - ry * 0.5, wd / 2, ry * 0.9, 0, Math.PI, 0, true);
    c.lineTo(x + wd, topY);
    c.stroke();
    c.beginPath();
    c.ellipse(x + wd / 2, topY, wd / 2, ry, 0, 0, Math.PI * 2);
    c.strokeStyle = rgba(w, 0.65);
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  /* 標題、右側六列、底部公式 */
  function board(c, title, footer) {
    fitText(c, title, 480, 56, 28, w, 900);
    line(c, 585, 102, 585, 428, rgba(d, 0.28), 2);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fitText(c, footer, 480, 498, 26, y, 890);
    return (row, s, col = w, size = 25) => fitText(c, s, 768, 126 + row * 56, size, col, 342);
  }

  const mount = (name, draw, steps = [5, 5, 5, 5, 5]) =>
    W5.register(name, {canvas: 'cvs-' + name, steps, draw});

  return {
    w, d, b, y, o, g, k,
    clamp, num, phase, lerp, rgba,
    fitText, line, vec, dot, circ, ball, axes, box, beaker, board, mount
  };
})();
