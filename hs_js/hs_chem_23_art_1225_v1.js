/* hs_chem_23（電池、電解與電鍍）共用畫法。動畫檔只寫 draw(c, {n, p, u, t})。 */
W5.mode = W5.mode === 'tour' ? 'tour' : 'step';   /* 學生模式：一次播一步 */
(() => { const reg = W5.register; W5.register = (name, spec) => { const draw = spec.draw, starts = []; let total = 0; spec.steps.forEach(d => { starts.push(total); total += d; }); reg(name, {...spec, draw(c, s) { draw(c, s); AnimBar.draw(c, 960, starts, total, s.t); }}); }; })();
window.C23 = (() => {
  'use strict';
  const {COL, rgba, lerp, arrow} = W5;
  const {white: w, dim: d, teal: b, yellow: y, coral: o, green: g, pink: k} = COL;
  const TAU = Math.PI * 2;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const phase = (p, start = 0, end = 0.84) => clamp((p - start) / (end - start));
  const ph = (p, a, z) => W5.ease(phase(p, a, z));                 /* p 走過 [a,z] 時 0→1 緩動 */
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore(); };
  const font = s => '700 ' + s + 'px "Noto Sans TC","JetBrains Mono",Arial,"Heiti TC",sans-serif';

  /* 單行字；超過 max 寬度時縮字，最小 22px */
  function fitText(c, s, x, z, size = 26, col = w, max = 900, align = 'center') {
    c.save(); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    do { c.font = font(size); if (c.measureText(s).width <= max || size <= 22) break; size--; } while (size >= 22);
    c.fillText(s, x, z); c.restore();
  }
  function line(c, x, z, X, Z, col = d, lw = 2, dash = false) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(x, z); c.lineTo(X, Z); c.stroke(); c.restore();
  }
  function vec(c, x, z, X, Z, col, lw = 4) { const len = Math.hypot(X - x, Z - z); if (len > 1) arrow(c, x, z, X, Z, col, lw, Math.min(len * 0.65, 14)); }
  function dot(c, x, z, col, r = 6) { c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = col; c.fill(); }
  /* 離子／原子球，球面寫符號（字最小 22px，r 建議 ≥ 24） */
  function ball(c, x, z, r, col, label, size) {
    c.save();
    dot(c, x, z, W5.mix(col, '#0b1a15', 0.45), r);
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffff88'); gr.addColorStop(0.28, rgba(col, 0.95)); gr.addColorStop(1, rgba(col, 0.55));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); c.restore();
    if (label) fitText(c, label, x, z + 1, size || Math.max(22, Math.min(30, r * 0.9)), '#0d201a', r * 1.9);
  }
  /* 電子：藍色小球＋深色負號（全站語意色 #4dd2ff） */
  function electron(c, x, z, r = 9) { dot(c, x, z, b, r); line(c, x - r * 0.55, z, x + r * 0.55, z, '#0d201a', Math.max(2, r * 0.28)); }
  function box(c, x, z, wd, ht, col = d, fill = '#13352e', r = 8, lw = 2.5) {
    c.save(); W5.rr(c, x, z, wd, ht, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }
  /* 圓角標籤。cx, cz 是中心 */
  function chip(c, s, cx, cz, col = y, size = 24, max = 420) {
    c.save(); c.font = font(size);
    const wd = Math.min(max, c.measureText(s).width) + 26, ht = size + 16;
    box(c, cx - wd / 2, cz - ht / 2, wd, ht, col, 'rgba(11,26,21,0.92)', ht / 2, 2);
    c.restore(); fitText(c, s, cx, cz + 1, size, col, max);
  }
  /* 導線（折線 pts=[[x,z],...]） */
  function wire(c, pts, col = '#c9d6d0', lw = 5) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore();
  }
  /* 折線上的位置 q∈[0,1] */
  function along(pts, q) {
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let s = clamp(q) * seg.reduce((a, v) => a + v, 0);
    for (let i = 0; i < seg.length; i++) {
      if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? s / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }
      s -= seg[i];
    }
    return pts[0];
  }
  /* 電子流：沿折線由 pts[0] 往最後一點移動。t 用 s.t 或 s.u（秒），count 顆 */
  function flow(c, pts, t, count = 8, speed = 0.12, r = 9) {
    for (let i = 0; i < count; i++) { const P = along(pts, ((t * speed + i / count) % 1 + 1) % 1); electron(c, P[0], P[1], r); }
  }
  /* 燈泡：on 0..1 亮度，(x,z) 是玻璃球中心 */
  function bulb(c, x, z, on = 0, r = 24) {
    if (on > 0) W5.glow(c, x, z, r * 3, '#ffe066', 0.55 * clamp(on));
    dot(c, x, z, on > 0.5 ? '#ffe066' : '#33524a', r);
    c.save(); c.strokeStyle = w; c.lineWidth = 2.5; c.beginPath(); c.arc(x, z, r, 0, TAU); c.stroke(); c.restore();
    line(c, x - 9, z + 5, x, z - 8, on > 0.5 ? '#8a5a00' : d, 2.5); line(c, x, z - 8, x + 9, z + 5, on > 0.5 ? '#8a5a00' : d, 2.5);
    box(c, x - 12, z + r - 3, 24, 16, '#c9d6d0', '#8b9a94', 3, 2);
  }
  /* 直流電源／電池盒。(x,z) 中心；plusLeft=true 正極在左。端點在 (x∓w/2, z) */
  function source(c, x, z, plusLeft, label, wd = 160, ht = 58) {
    box(c, x - wd / 2, z - ht / 2, wd, ht, y, '#13352e', 10, 3);
    fitText(c, plusLeft ? '＋' : '－', x - wd / 2 + 20, z, 30, plusLeft ? o : b, 30);
    fitText(c, plusLeft ? '－' : '＋', x + wd / 2 - 20, z, 30, plusLeft ? b : o, 30);
    if (label) fitText(c, label, x, z + 1, 22, w, wd - 70);
  }
  /* 電極片：(x,z) 左上角 */
  function plate(c, x, z, wd, ht, col) {
    c.save();
    const gr = c.createLinearGradient(x, 0, x + wd, 0);
    gr.addColorStop(0, W5.mix(col, '#0b1a15', 0.2)); gr.addColorStop(0.35, W5.mix(col, '#ffffff', 0.3)); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.25));
    c.fillStyle = gr; c.fillRect(x, z, wd, ht);
    c.strokeStyle = rgba(w, 0.5); c.lineWidth = 1.5; c.strokeRect(x, z, wd, ht);
    c.restore();
  }
  /* 燒杯（共用玻璃畫法 ChemGlass）：cx 中心、base 杯底、liq 是 '#rrggbb'；inner() 畫在液體裡的東西 */
  function beaker(c, cx, base, wd, ht, level, liq, alpha, inner) {
    ChemGlass.beaker(c, {x: cx, y: base, w: wd, h: ht, level, col: liq.startsWith('#') ? [1, 3, 5].map(i => parseInt(liq.slice(i, i + 2), 16)).join(',') : liq, colA: alpha, ticks: false, inner});
  }
  /* 氣泡：從 (x,z0) 往上升到 top。t 秒 */
  function bubbles(c, x, z0, top, t, count = 9, spread = 16, col = w) {
    for (let i = 0; i < count; i++) {
      const q = ((t * 0.45 + i / count) % 1 + 1) % 1, px = x + Math.sin(i * 7.3 + q * 6) * spread, pz = lerp(z0, top, q);
      c.save(); c.strokeStyle = rgba(col, 0.85); c.lineWidth = 2; c.beginPath(); c.arc(px, pz, 3.5 + (i % 3) * 1.6, 0, TAU); c.stroke(); c.restore();
    }
  }
  /* 每一步固定版型：上方標題、下方一句結論（fa 為結論淡入量） */
  function frame(c, title, foot, fa = 1) {
    fitText(c, title, 480, 46, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 900));
  }
  const mount = (name, draw, steps = [8, 8, 8, 8, 8]) => W5.register(name, {canvas: 'cvs-' + name, steps, draw});

  return {w, d, b, y, o, g, k, TAU, clamp, phase, ph, lerp, rgba, fade,
    fitText, line, vec, dot, ball, electron, box, chip, wire, along, flow, bulb, source, plate, beaker, bubbles, frame, mount};
})();
