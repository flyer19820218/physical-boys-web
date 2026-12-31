/* work_3 力學能守恆 — 五支動畫共用的畫筆（window.W3）
   全部是純函式：只畫一格，不開 requestAnimationFrame、不記狀態；動畫的計時與位置仍由 work_3.html 原本的函式負責。
   顏色語意：K 黃、U 橘、Ue 粉紅、E 綠；速度青、力 白／紫；畫布文字一律 ≥ 22px。 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const C = { bg: '#0d201a', white: '#f6f3ea', dim: '#a3b8b0', K: '#ffe066', U: '#ff8040', Ue: '#ff66b2', E: '#33cc99',
              v: '#4dd2ff', heat: '#ff5a5f', spr: '#c9a8ff', dark: '#0b1a15',
              wood: '#8a5a34', woodD: '#5b3a22', woodL: '#b98050', steel: '#b9c8cf', steelD: '#5d7380' };
  const cl = v => Math.max(0, Math.min(1, v));
  const ss = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const L = (zh, en) => tr(zh, en);                       // tr 是頁面全域函式，畫的時候才呼叫

  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  const font = s => '700 ' + (s || 22) + 'px "Noto Sans TC","JetBrains Mono",sans-serif';
  function width(c, s, size) { c.save(); c.font = font(size); const w = c.measureText(s).width; c.restore(); return w; }
  function note(c, s, x0, x1, y, size) { if (api.debug) api.boxes.push({ s, x0, x1, y0: y - size * .55, y1: y + size * .55, size, cw: c.canvas.width, ch: c.canvas.height }); }

  /* 文字（深色描邊，壓在線條上也看得見） */
  function text(c, s, x, y, col, size, align, a) {
    size = size || 22; align = align || 'center';
    c.save(); if (a != null) c.globalAlpha *= a;
    c.font = font(size); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 5; c.strokeStyle = 'rgba(13,32,26,.9)'; c.strokeText(s, x, y);
    c.fillStyle = col || C.white; c.fillText(s, x, y);
    const w = c.measureText(s).width; c.restore();
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; note(c, s, x0, x0 + w, y, size);
    return w;
  }
  /* 膠囊標籤 */
  function pill(c, s, x, y, col, size, align) {
    size = size || 22; const w = width(c, s, size) + 24, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    c.save(); c.fillStyle = 'rgba(11,26,21,.92)'; rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || C.white; c.stroke();
    c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || C.white; c.fillText(s, x0 + w / 2, y + 1); c.restore();
    note(c, s, x0, x0 + w, y, h / 1.1);
    return w;
  }
  function dash(c, x1, y1, x2, y2, col, lw, a) {
    c.save(); if (a != null) c.globalAlpha *= a; c.setLineDash([9, 7]); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = lw || 2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
  }
  function line(c, pts, col, lw) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore();
  }
  function arrow(c, x1, y1, x2, y2, col, lw, head) {
    const d = Math.hypot(x2 - x1, y2 - y1); if (d < 2) return;
    lw = lw || 5; head = Math.min(head || 14, d * .75); const a = Math.atan2(y2 - y1, x2 - x1);
    c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * head * .8, y2 - Math.sin(a) * head * .8); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .48) * head, y2 - Math.sin(a - .48) * head);
    c.lineTo(x2 - Math.cos(a + .48) * head, y2 - Math.sin(a + .48) * head); c.closePath(); c.fill(); c.restore();
  }
  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function bg(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.fillStyle = C.bg; c.fillRect(0, 0, c.canvas.width, c.canvas.height); }

  /* 能量條：x～x+w 是滿格，f 0..1 */
  function bar(c, x, y, w, h, f, col) {
    c.save(); c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, x, y, w, h, h / 2); c.fill();
    c.save(); c.clip(); c.fillStyle = col; c.fillRect(x, y, w * cl(f), h);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, y, w * cl(f), h * .3); c.restore();
    c.lineWidth = 2; c.strokeStyle = col; rr(c, x, y, w, h, h / 2); c.stroke(); c.restore();
  }
  /* 總能條：上緣一條細帶是各成分「頭尾相接」，下面是綠色總能；兩者永遠一樣長 */
  function total(c, x, y, w, h, parts, str, f) {
    f = f == null ? 1 : f; const s = 9, L0 = w * f;
    c.save(); c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, x, y, w, h, 9); c.fill(); c.save(); c.clip();
    let q = x; parts.forEach(p => { c.fillStyle = p[1]; c.fillRect(q, y, w * p[0], s); q += w * p[0]; });
    c.fillStyle = C.E; c.fillRect(x, y + s, L0, h - s); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, y + s, L0, 5);
    c.restore(); c.lineWidth = 2; c.strokeStyle = C.E; rr(c, x, y, w, h, 9); c.stroke();
    if (str) { c.font = font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.dark; c.fillText(str, x + w / 2, y + s + (h - s) / 2 + 1); note(c, str, x + w / 2 - c.measureText(str).width / 2, x + w / 2 + c.measureText(str).width / 2, y + s + (h - s) / 2, 22); }
    c.restore();
  }
  /* 下方三列能量條（雙斜面、水平彈簧共用） */
  function rows(c, k, u) {
    const x = 156, w = 580;
    c.fillStyle = 'rgba(11,26,21,.78)'; rr(c, 8, 222, 744, 94, 12); c.fill();
    text(c, L('動能 K', 'Kinetic K'), 144, 238, C.K, 22, 'right'); bar(c, x, 229, w, 18, k, C.K);
    text(c, L('位能 U', 'Potential U'), 144, 264, C.U, 22, 'right'); bar(c, x, 255, w, 18, u, C.U);
    text(c, L('總能 E', 'Total E'), 144, 296, C.E, 22, 'right');
    total(c, x, 279, w, 34, [[k, C.K], [u, C.U]], L('E = K + U (守恆)', 'E = K + U (Const)'));
  }

  /* 螺旋彈簧（立體）：從 (x1,y1) 到 (x2,y2)，n 圈，半徑 R；先畫後半圈再畫前半圈 */
  function coil(c, x1, y1, x2, y2, n, R, lw, col, colD) {
    const len = Math.hypot(x2 - x1, y2 - y1), lead = Math.min(12, len * .12);
    c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.lineCap = 'round'; c.lineJoin = 'round';
    const B = len - lead * 2, p = B / n, e = Math.min(p * .32, 7);
    const X = t => lead + p * t / TAU + e * Math.sin(t) * .9, Y = t => -R * Math.cos(t);
    const half = (i, s, w) => { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); for (let k = 0; k <= 10; k++) { const t = Math.PI * (i + k / 10); k ? c.lineTo(X(t), Y(t)) : c.moveTo(X(t), Y(t)); } c.stroke(); };
    for (let i = 1; i < n * 2; i += 2) half(i, colD, lw * .9);
    for (let i = 0; i < n * 2; i += 2) { half(i, C.dark, lw + 2.5); half(i, col, lw); }
    c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(lead * .6, 0); c.lineTo(X(0), Y(0)); c.moveTo(len, 0); c.lineTo(len - lead * .6, 0); c.lineTo(X(TAU * n), Y(TAU * n)); c.stroke();
    c.restore();
  }
  /* 木塊：有木紋與立體邊 */
  function block(c, x, y, w, h, str, a) {
    c.save();
    const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#ffb27a'); g.addColorStop(.16, C.U); g.addColorStop(1, '#c4592a');
    c.fillStyle = g; rr(c, x, y, w, h, 6); c.fill(); c.save(); c.clip();
    c.strokeStyle = 'rgba(90,40,14,.35)'; c.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) { const yy = y + h * i / 5; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + w * .3, yy - 4, x + w * .6, yy + 5, x + w, yy - 1); c.stroke(); }
    c.restore(); c.strokeStyle = '#ffe3cf'; c.lineWidth = 2; rr(c, x, y, w, h, 6); c.stroke();
    if (str) { c.font = font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b0d05'; c.fillText(str, x + w / 2, y + h / 2 + 1); note(c, str, x + w / 2 - c.measureText(str).width / 2, x + w / 2 + c.measureText(str).width / 2, y + h / 2, 22); }
    c.restore();
  }
  /* 木板（桌面、橫梁）：上緣亮、下緣暗 */
  function plank(c, x, y, w, h) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, C.woodL); g.addColorStop(.3, C.wood); g.addColorStop(1, C.woodD);
    c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,235,205,.55)'; c.fillRect(x, y, w, 2);
  }
  const api = root.W3 = { C, TAU, cl, ss, L, rr, font, width, text, pill, dash, line, arrow, glow, bg, bar, total, rows, coil, block, plank, debug: false, boxes: [] };
})(window);
