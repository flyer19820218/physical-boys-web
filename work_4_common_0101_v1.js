/* ==================================================================
   work_4_common_0101_v1.js ｜ work_4 六支動畫的共用畫法（window.W4）：粉筆標籤、箭頭、尺寸線、木箱、鋼材、繩子、木頭、滑輪
   文字、箭頭、木箱、踩階梯的算法抄自 work_1_common_0101_v1.js（原檔不動）。
   全部是純函式：只依傳入的狀態畫一格，不開 requestAnimationFrame、不存狀態；計時與物理數值都在 work_4.html。
   ================================================================== */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const COL = { white: '#f6f3ea', dim: '#b9cac3', yellow: '#ffe066', cyan: '#4dd2ff', green: '#33cc99', coral: '#ff8040', pink: '#ff66b2', bg: '#11261f', line: '#0e1a15' };
  const cl = v => Math.max(0, Math.min(1, v)), ss = v => { v = cl(v); return v * v * (3 - 2 * v); }, lerp = (a, b, k) => a + (b - a) * k;
  const L = (zh, en) => (typeof root.tr === 'function' ? root.tr(zh, en) : zh);

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  const font = s => '700 ' + s + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  function width(c, s, size) { c.save(); c.font = font(size || 22); const w = c.measureText(s).width; c.restore(); return w; }
  /* 深色描邊的字：壓在圖上也看得清楚；y＝字的垂直中心 */
  function text(c, s, x, y, col, size, align) {
    c.save(); c.font = font(size || 22); c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(13,32,26,0.92)'; c.strokeText(s, x, y);
    c.fillStyle = col || COL.white; c.fillText(s, x, y); c.restore();
  }
  function pill(c, s, x, y, col, size, align) {
    size = size || 22; const w = width(c, s, size) + 30, h = size + 16, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    c.save(); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = col || COL.white; c.stroke(); c.restore();
    text(c, s, x0 + w / 2, y + 1, col, size);
  }
  function line(c, pts, col, w, dash) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); }
  /* 箭頭：外圈描深色，壓在人或背景上仍然分明；尖端剛好在 (x2,y2) */
  function arrow(c, x1, y1, x2, y2, col, w, dash) {
    const D = Math.hypot(x2 - x1, y2 - y1); if (D < 3) return;
    w = w || 6; const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(12 + w * 1.5, D * 0.8), bx = x2 - Math.cos(a) * h * 0.8, by = y2 - Math.sin(a) * h * 0.8;
    const head = () => { c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.46) * h, y2 - Math.sin(a - 0.46) * h); c.lineTo(x2 - Math.cos(a + 0.46) * h, y2 - Math.sin(a + 0.46) * h); c.closePath(); };
    c.save(); c.lineJoin = 'round';
    for (const q of [1, 0]) {
      c.strokeStyle = c.fillStyle = q ? 'rgba(13,32,26,0.9)' : col; c.lineWidth = w + q * 5; c.setLineDash(dash && !q ? dash : []);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(bx, by); c.stroke(); c.setLineDash([]); head(); if (q) { c.lineWidth = 5; c.stroke(); } c.fill();
    }
    c.restore();
  }
  function floor(c, y, x0, x1, col) {
    const g = c.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, col || 'rgba(163,184,176,0.34)'); g.addColorStop(1, 'rgba(163,184,176,0)');
    c.fillStyle = g; c.fillRect(x0, y, x1 - x0, 26); line(c, [[x0, y], [x1, y]], '#c9d6cf', 3);
  }
  /* 木箱：左下角 (x,y)、寬高、傾角 a（往右上為正），原點在左下角才能貼著斜面 */
  function crate(c, x, y, w, h, a, label, tint) {
    c.save(); c.translate(x, y); c.rotate(-(a || 0));
    c.fillStyle = '#a9753f'; c.fillRect(0, -h, w, h);
    const n = Math.max(3, Math.round(h / 26)), t = Math.max(6, Math.min(12, w * 0.09));
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#9c6936' : '#b27e47'; c.fillRect(0, -h + i * h / n, w, h / n); line(c, [[0, -h + i * h / n], [w, -h + i * h / n]], 'rgba(60,34,12,0.55)', 1.5); }
    c.fillStyle = '#c99557'; c.fillRect(0, -h, t, h); c.fillRect(w - t, -h, t, h); c.fillRect(0, -h, w, t * 0.85); c.fillRect(0, -t * 0.85, w, t * 0.85);
    c.strokeStyle = 'rgba(60,34,12,0.65)'; c.lineWidth = 1.5; c.strokeRect(t, -h + t * 0.85, w - 2 * t, h - 1.7 * t);
    c.fillStyle = '#5b3a18'; [[t / 2, -h + 6], [w - t / 2, -h + 6], [t / 2, -6], [w - t / 2, -6]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 1.8, 0, TAU); c.fill(); });
    if (tint) { c.save(); c.globalAlpha *= 0.62; c.globalCompositeOperation = 'color'; c.fillStyle = tint; c.fillRect(0, -h, w, h); c.restore(); }   /* 上漆：保留木紋與明暗，只換顏色 */
    c.strokeStyle = COL.line; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeRect(0, -h, w, h);
    if (label) text(c, label, w / 2, -h / 2 + 1, COL.white, 22);
    c.restore();
  }
  /* 量過再寫：塞不下就縮字，最小 22 px */
  function fit(c, s, x, y, col, size, align, maxW) { while (size > 22 && width(c, s, size) > maxW) size -= 0.5; text(c, s, x, y, col, size, align); }
  const dash = (c, x1, y1, x2, y2, col, w, pat) => line(c, [[x1, y1], [x2, y2]], col, w || 2, pat || [6, 6]);
  function dim(c, x1, y1, x2, y2, col) {
    const D = Math.hypot(x2 - x1, y2 - y1); if (D < 3) return; const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(14, D * 0.42), cs = Math.cos(a), sn = Math.sin(a);
    const tri = (x, y, s) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * cs * h - sn * h * 0.46, y + s * sn * h + cs * h * 0.46); c.lineTo(x + s * cs * h + sn * h * 0.46, y + s * sn * h - cs * h * 0.46); c.closePath(); };
    const k = h * 0.8, P = [[x1 + cs * k, y1 + sn * k], [x2 - cs * k, y2 - sn * k]];
    line(c, P, 'rgba(13,32,26,0.9)', 7); line(c, P, col, 3); c.save(); c.fillStyle = col; tri(x1, y1, 1); c.fill(); tri(x2, y2, -1); c.fill(); c.restore();
  }
  const divider = (c, x, y0, y1) => dash(c, x, y0, x, y1, 'rgba(246,243,234,0.22)', 2, [6, 8]);
  /* 上漆的鋼材：沿折線畫一根有亮邊的桿 */
  function steel(c, pts, col, w, hi) { line(c, pts, COL.line, w + 5); line(c, pts, col, w); c.save(); c.translate(0, -w * 0.24); line(c, pts, hi || 'rgba(255,255,255,0.42)', Math.max(1.5, w * 0.18)); c.restore(); }
  /* 木板：端面圓角、木紋、釘孔 */
  function plank(c, x, y, w, h) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9c6b3a'); g.addColorStop(0.25, '#7d5229'); g.addColorStop(1, '#55361a');
    c.save(); rr(c, x, y, w, h, 4); c.fillStyle = g; c.fill(); c.clip(); c.strokeStyle = 'rgba(40,22,8,0.45)'; c.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) { c.beginPath(); for (let u = 0; u <= w; u += 14) { const yy = y + h * i / 5 + Math.sin(u * 0.03 + i * 1.7) * h * 0.05; u ? c.lineTo(x + u, yy) : c.moveTo(x, yy); } c.stroke(); }
    c.restore(); rr(c, x, y, w, h, 4); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); line(c, [[x + 3, y + 2], [x + w - 3, y + 2]], 'rgba(255,214,160,0.5)', 2);
  }
  /* 麻繩 */
  function rope(c, P, w) { w = w || 5; line(c, P, '#4a3017', w + 3); line(c, P, '#dcb67c', w); line(c, P, 'rgba(90,58,26,0.65)', w, [2, 6]); }
  /* 繞在輪槽裡的一段圓弧繩 */
  function ropeOver(c, x, y, r, a0, a1, w, rx) { const P = []; for (let i = 0; i <= 24; i++) { const a = lerp(a0, a1, i / 24); P.push([x + (rx || r) * Math.cos(a), y + r * Math.sin(a)]); } rope(c, P, w); }
  /* 滑輪：有溝槽的輪、輪輻、軸承、夾板；rot＝目前轉角 */
  function sheave(c, x, y, R, col, rot) {
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.arc(x, y, R + 5, 0, TAU); c.fillStyle = COL.line; c.fill(); c.beginPath(); c.arc(x, y, R + 3, 0, TAU); c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(x, y, R - 6, 0, TAU); c.fillStyle = 'rgba(8,24,18,0.88)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; line(c, [[x, y], [x + (R - 5) * Math.cos(a), y + (R - 5) * Math.sin(a)]], col, 9); line(c, [[x + 10 * Math.cos(a), y + 10 * Math.sin(a)], [x + (R - 9) * Math.cos(a), y + (R - 9) * Math.sin(a)]], 'rgba(255,255,255,0.28)', 2.5); }
    c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke(); c.restore();
  }
  /* 天花板橫梁 */
  function beam(c, x, y, w, h) { plank(c, x, y, w, h); }

  root.W4 = { TAU, COL, cl, ss, lerp, L, rr, width, text, fit, pill, line, arrow, dim, dash, floor, crate, steel, plank, rope, ropeOver, sheave, beam, divider };
})(window);
