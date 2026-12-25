/* hs_chem_22（氧化還原與電子守恆）共用畫法。動畫檔只寫 draw(c, {n, p, u})。 */
W5.mode = "step";   /* 學生模式：一次播一步 */
(() => { const reg = W5.register; W5.register = (name, spec) => { const draw = spec.draw, starts = []; let total = 0; spec.steps.forEach(d => { starts.push(total); total += d; }); reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }}); }; })();
window.C22 = (() => {
  'use strict';
  const {COL, rgba, lerp, arrow} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, pink: k} = COL;
  const TAU = Math.PI * 2;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const phase = (p, start = 0, end = 0.84) => clamp((p - start) / (end - start));
  /* 0→1 緩動：p 走過 [a, z] 這段時 */
  const ph = (p, a, z) => W5.ease(phase(p, a, z));
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const font = s => '700 ' + s + 'px "Noto Sans TC","JetBrains Mono",Arial,"Heiti TC",sans-serif';

  /* 單行字；超過 max 寬度時縮字，最小 22px */
  function fitText(c, s, x, z, size = 26, col = w, max = 900, align = 'center') {
    c.save();
    c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    do {
      c.font = font(size);
      if (c.measureText(s).width <= max || size <= 22) break;
      size--;
    } while (size >= 22);
    c.fillText(s, x, z);
    c.restore();
  }
  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save();
    c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(x, z); c.lineTo(X, Z); c.stroke();
    c.restore();
  }
  function vec(c, x, z, X, Z, col, lw = 4) {
    const len = Math.hypot(X - x, Z - z);
    if (len > 1) arrow(c, x, z, X, Z, col, lw, Math.min(len * 0.65, 14));
  }
  function dot(c, x, z, col, r = 6) { c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = col; c.fill(); }
  function circ(c, x, z, r, col = d, lw = 2, dash = false, fill) {
    c.save();
    c.beginPath(); c.arc(x, z, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([6, 6]); c.stroke();
    c.restore();
  }
  /* 原子／離子：有高光的球，球面上寫元素符號 */
  function ball(c, x, z, r, col, label, size) {
    c.save();
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffff88'); gr.addColorStop(0.28, rgba(col, 0.95)); gr.addColorStop(1, rgba(col, 0.55));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
    c.restore();
    if (label) fitText(c, label, x, z + 1, size || Math.max(22, Math.min(30, r * 0.9)), '#0d201a', r * 1.9);
  }
  /* 電子：藍色小球＋白色負號（全站語意色） */
  function electron(c, x, z, r = 9) {
    dot(c, x, z, b, r);
    line(c, x - r * 0.55, z, x + r * 0.55, z, '#0d201a', Math.max(2, r * 0.28));
  }
  function box(c, x, z, wd, ht, col = d, fill = '#13352e', r = 8, lw = 2.5) {
    c.save();
    W5.rr(c, x, z, wd, ht, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  /* 圓角標籤（氧化數、電子數等重點數字）。cx, cz 是中心 */
  function chip(c, s, cx, cz, col = y, size = 24, max = 420) {
    c.save();
    c.font = font(size);
    const wd = Math.min(max, c.measureText(s).width) + 26, ht = size + 16;
    box(c, cx - wd / 2, cz - ht / 2, wd, ht, col, 'rgba(11,26,21,0.92)', ht / 2, 2);
    c.restore();
    fitText(c, s, cx, cz + 1, size, col, max);
  }
  /* 2.5D 玻璃燒杯：(x, z) 左上角，fillFrac 液面高度比例 */
  function beaker(c, x, z, wd, ht, fillFrac = 0.5, liqCol = b, alpha = 0.35) {
    c.save();
    const ry = Math.max(5, wd * 0.09), botY = z + ht;
    if (fillFrac > 0) {
      const ly = botY - ht * clamp(fillFrac, 0, 0.92);
      c.fillStyle = rgba(liqCol, alpha);
      c.beginPath();
      c.moveTo(x + 2, ly);
      c.lineTo(x + 2, botY - ry * 0.5);
      c.ellipse(x + wd / 2, botY - ry * 0.5, wd / 2 - 2, ry * 0.85, 0, Math.PI, 0, true);
      c.lineTo(x + wd - 2, ly);
      c.closePath(); c.fill();
      c.beginPath(); c.ellipse(x + wd / 2, ly, wd / 2 - 2, ry * 0.8, 0, 0, TAU);
      c.fillStyle = rgba(liqCol, Math.min(1, alpha * 1.5)); c.fill();
      c.strokeStyle = rgba(liqCol, 0.85); c.lineWidth = 2; c.stroke();
    }
    c.strokeStyle = rgba(w, 0.78); c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(x, botY - ry * 0.5);
    c.ellipse(x + wd / 2, botY - ry * 0.5, wd / 2, ry * 0.9, 0, Math.PI, 0, true);
    c.lineTo(x + wd, z);
    c.stroke();
    c.beginPath(); c.ellipse(x + wd / 2, z, wd / 2, ry, 0, 0, TAU);
    c.strokeStyle = rgba(w, 0.65); c.lineWidth = 2; c.stroke();
    c.restore();
  }
  /* 每一步固定版型：上方標題、下方一句結論（fa 為結論淡入量） */
  function frame(c, title, foot, fa = 1) {
    fitText(c, title, 480, 46, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 900));
  }
  const mount = (name, draw, steps = [8, 8, 8, 8, 8]) =>
    W5.register(name, {canvas: 'cvs-' + name, steps, draw});

  return {w, d, b, y, o, g, k, TAU, clamp, phase, ph, lerp, rgba, fade,
    fitText, line, vec, dot, circ, ball, electron, box, chip, beaker, frame, mount};
})();
