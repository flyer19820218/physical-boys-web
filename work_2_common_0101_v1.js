/* ==================================================================
   work_2_common_0101_v1.js ｜ 動能與重力位能：三支動畫共用的筆（window.W2A）
   純函式：不累積狀態、不開 requestAnimationFrame。畫法比照 work_5_kit_1103_v1.js。
   顏色語意（全站一致）：動能 K 黃、重力位能 U 橘、彈力位能 Ue 粉紅、總力學能 E 綠。
   W2A.debug = true 時，label／pill 會把每一行字的框記進 W2A.boxes（檢查用）。
   ================================================================== */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const COL = {
    bg: '#0d201a', white: '#f6f3ea', dim: '#a3b8b0', yellow: '#ffe066', teal: '#4dd2ff', green: '#33cc99', red: '#ff4d4d', orange: '#ff8040', pink: '#ff66b2',
    K: '#ffe066', U: '#ff8040', Ue: '#ff66b2', E: '#33cc99'
  };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const A = { debug: false, boxes: [] };
  const note = (str, x0, y0, x1, y1, size) => { if (A.debug) A.boxes.push({ str, x0, y0, x1, y1, size }); };
  const font = s => '700 ' + s + 'px "Noto Sans TC","JetBrains Mono",sans-serif';

  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function clear(c, W, H) { c.clearRect(0, 0, W, H); c.fillStyle = COL.bg; c.fillRect(0, 0, W, H); }

  function label(c, str, x, y, color, size, align) {
    size = size || 22; align = align || 'center';
    c.save(); c.font = font(size); c.textAlign = align; c.textBaseline = 'middle'; const w = c.measureText(str).width;
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(13,32,26,.92)'; c.strokeText(str, x, y);
    c.fillStyle = color || COL.white; c.fillText(str, x, y); c.restore();
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; note(str, x0, y - size * 0.6, x0 + w, y + size * 0.6, size);
    return w;
  }
  /* 膠囊標籤；x 會自動夾在 [lo, hi] 內，不會跑出畫布 */
  function pill(c, str, x, y, color, size, align, lo, hi) {
    size = size || 22; align = align || 'center';
    c.save(); c.font = font(size); const w = c.measureText(str).width + 26, h = size + 14;
    let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    x0 = Math.max(lo == null ? 6 : lo, Math.min((hi == null ? 994 : hi) - w, x0));
    c.fillStyle = 'rgba(11,26,21,.92)'; rr(c, x0, y - h / 2, w, h, h / 2); c.fill(); c.lineWidth = 2; c.strokeStyle = color || COL.white; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color || COL.white; c.fillText(str, x0 + w / 2, y + 1); c.restore();
    note(str, x0, y - h / 2, x0 + w, y + h / 2, size);
    return { x: x0, y: y - h / 2, w, h };
  }
  function arrow(c, x1, y1, x2, y2, color, lw, head) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return;
    lw = lw || 5; head = Math.min(head || 16, L * 0.6); const a = Math.atan2(y2 - y1, x2 - x1);
    const go = (col, w, h) => {
      c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * h * 0.7, y2 - Math.sin(a) * h * 0.7); c.stroke();
      c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.46) * h, y2 - Math.sin(a - 0.46) * h); c.lineTo(x2 - Math.cos(a + 0.46) * h, y2 - Math.sin(a + 0.46) * h); c.closePath(); c.fill();
      if (col !== color) { c.lineWidth = 5; c.stroke(); }
    };
    c.save(); go('rgba(8,22,17,.8)', lw + 5, head); go(color, lw, head); c.restore();
  }
  function dash(c, x1, y1, x2, y2, color, w, d) { c.save(); c.strokeStyle = color; c.lineWidth = w || 3; c.setLineDash(d || [10, 9]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
  function glow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  /* 直立能量長條：k 0..1 */
  function vbar(c, x, base, w, h, k, color) {
    k = cl(k, 0, 1); c.save(); c.fillStyle = 'rgba(255,255,255,.06)'; rr(c, x, base - h, w, h, 7); c.fill();
    if (k > 0.002) { c.save(); rr(c, x, base - h, w, h, 7); c.clip(); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, color); g.addColorStop(0.4, color); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = color; c.fillRect(x, base - h * k, w, h * k); c.globalAlpha = 0.35; c.fillStyle = g; c.fillRect(x, base - h * k, w, h * k); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x, base - h * k, w, 2.5); c.restore(); }
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,.75)'; rr(c, x, base - h, w, h, 7); c.stroke(); c.restore();
  }
  function hbar(c, x, y, w, h, k, color) {
    k = cl(k, 0, 1); c.save(); rr(c, x, y, w, h, h / 2); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill();
    c.save(); rr(c, x, y, w, h, h / 2); c.clip(); c.fillStyle = color; if (k > 0.0005) c.fillRect(x, y, Math.max(3, w * k), h); c.restore();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,.7)'; rr(c, x, y, w, h, h / 2); c.stroke(); c.restore();
  }
  function panel(c, x, y, w, h, color) { c.save(); c.fillStyle = 'rgba(8,22,17,.86)'; rr(c, x, y, w, h, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = color || 'rgba(255,224,102,.55)'; c.stroke(); c.restore(); }
  function tree(c, x, y, s, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a; c.fillStyle = '#4a3a2b'; c.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
    [[0, -50, 20, '#22513c'], [-13, -38, 15, '#1d4735'], [13, -37, 15, '#1d4735'], [-4, -55, 11, '#2b6148']].forEach(b => { c.fillStyle = b[3]; c.beginPath(); c.arc(x + b[0] * s, y + b[1] * s, b[2] * s, 0, TAU); c.fill(); });
    c.restore();
  }
  root.W2A = Object.assign(A, { COL, TAU, cl, lerp, ease, hash, font, rr, clear, label, pill, arrow, dash, glow, vbar, hbar, panel, tree });
})(window);
