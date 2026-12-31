/* ==================================================================
   work_1_common_0101_v1.js ｜ work_1 六支動畫的共用畫法（window.W1）：粉筆標籤、箭頭、量表、木箱、書包、人物走路與踩階梯
   依賴：newton_2_march_1231_v1.js（window.N2M，人物；只呼叫、不修改）。
   全部是純函式：只依傳入的狀態畫一格，不開 requestAnimationFrame、不存狀態；計時與物理數值都在 work_1.html。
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
  /* 畫布最下方的一句說明 */
  function cap(c, s) {
    const cv = c.canvas, w = width(c, s, 22) + 40, x = cv.width / 2 - w / 2, y = cv.height - 46;
    c.save(); rr(c, x, y, w, 38, 12); c.fillStyle = 'rgba(11,26,21,0.88)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(163,184,176,0.45)'; c.stroke(); c.restore();
    text(c, s, cv.width / 2, y + 20, COL.white, 22);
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
  function rightAngle(c, x, y, s, col) { line(c, [[x + s, y], [x + s, y - s], [x, y - s]], col || COL.yellow, 3); }
  /* 橫向量表：文字在上、長條在下；y＝長條頂端 */
  function meter(c, x, y, w, frac, col, name, val) {
    const h = 22; frac = cl(frac);
    c.save(); rr(c, x, y, w, h, 9); c.fillStyle = 'rgba(0,12,8,0.45)'; c.fill();
    if (frac > 0.002) { c.save(); rr(c, x + 3, y + 3, w - 6, h - 6, 6); c.clip(); c.fillStyle = col; c.fillRect(x + 3, y + 3, (w - 6) * frac, h - 6); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x + 3, y + 4, (w - 6) * frac, 5); c.restore(); }
    rr(c, x, y, w, h, 9); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.5; for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(x + w * i / 10, y + h - 7); c.lineTo(x + w * i / 10, y + h - 2); c.stroke(); }
    c.restore();
    text(c, name, x, y - 17, COL.white, 22, 'left'); text(c, val, x + w, y - 17, col, 24, 'right');
  }
  function floor(c, y, x0, x1, col) {
    const g = c.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, col || 'rgba(163,184,176,0.34)'); g.addColorStop(1, 'rgba(163,184,176,0)');
    c.fillStyle = g; c.fillRect(x0, y, x1 - x0, 26); line(c, [[x0, y], [x1, y]], '#c9d6cf', 3);
  }
  /* 木箱：左下角 (x,y)、寬高、傾角 a（往右上為正），原點在左下角才能貼著斜面 */
  function crate(c, x, y, w, h, a, label, sideW) {
    c.save(); c.translate(x, y); c.rotate(-(a || 0));
    c.fillStyle = '#a9753f'; c.fillRect(0, -h, w, h);
    const n = Math.max(3, Math.round(h / 26)), t = Math.max(6, Math.min(12, w * 0.09));
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#9c6936' : '#b27e47'; c.fillRect(0, -h + i * h / n, w, h / n); line(c, [[0, -h + i * h / n], [w, -h + i * h / n]], 'rgba(60,34,12,0.55)', 1.5); }
    c.fillStyle = '#c99557'; c.fillRect(0, -h, t, h); c.fillRect(w - t, -h, t, h); c.fillRect(0, -h, w, t * 0.85); c.fillRect(0, -t * 0.85, w, t * 0.85);
    c.strokeStyle = 'rgba(60,34,12,0.65)'; c.lineWidth = 1.5; c.strokeRect(t, -h + t * 0.85, w - 2 * t, h - 1.7 * t);
    c.fillStyle = '#5b3a18'; [[t / 2, -h + 6], [w - t / 2, -h + 6], [t / 2, -6], [w - t / 2, -6]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 1.8, 0, TAU); c.fill(); });
    if (sideW) { c.fillStyle = 'rgba(70,38,12,0.45)'; c.fillRect(0, -h, sideW, h); line(c, [[sideW, -h], [sideW, 0]], COL.line, 2); }   /* 左側面：手推的那一面 */
    c.strokeStyle = COL.line; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeRect(0, -h, w, h);
    if (label) text(c, label, w / 2, -h / 2 + 1, COL.white, 22);
    c.restore();
  }
  /* 書包：提把頂端在 (x,y)，往下垂 */
  function bag(c, x, y, k, tilt) {
    c.save(); c.translate(x, y); c.rotate(tilt || 0); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
    const loop = () => { c.beginPath(); c.moveTo(-13, 19); c.quadraticCurveTo(-13, 0, 0, 0); c.quadraticCurveTo(13, 0, 13, 19); };
    loop(); c.strokeStyle = COL.line; c.lineWidth = 8; c.stroke(); loop(); c.strokeStyle = '#b8551f'; c.lineWidth = 4.5; c.stroke();
    rr(c, -31, 17, 62, 66, 13); c.fillStyle = '#ff8040'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(120,44,8,0.28)'; rr(c, -31, 17, 13, 66, 9); c.fill();
    rr(c, -31, 17, 62, 27, 12); c.fillStyle = '#e96a2b'; c.fill(); c.stroke();
    rr(c, -21, 52, 42, 25, 6); c.fillStyle = '#ff9a5f'; c.fill(); c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffe9b8'; rr(c, -5, 38, 10, 12, 3); c.fill(); c.lineWidth = 1.6; c.stroke(); c.restore();
  }

  /* ── 人物 ── */
  /* 在 N2M.draw 的 mid 回呼裡換回畫布座標 */
  const world = (p, fn) => c => { const k = p.sc || 1; c.scale((p.flip ? -1 : 1) / k, 1 / k); c.translate(-(p.x || 0), -(p.y || 0)); fn(c); };
  const fist = (x, y, angle, far) => ({ x, y, type: 'grip', bar: angle, contact: { cel: far ? 20 : 19, angle, size: 1.75, at: [6, 1] } });
  /* 雙手自然擺動：ph＝步伐相位（0 時近側腳在最前面） */
  function swing(p, ph, amp, up) {
    const H = p.hip, f = Math.cos(ph), y = H[1] + 9 - up;
    const one = (s, far) => N2M.loose(H[0] + 5 + s * amp + (far ? 4 : 0), y - (s > 0 ? 9 : 2) * Math.abs(s) * amp / 22, 1.36 - 0.42 * s * Math.min(1.5, amp / 22) - up * 0.02, far);
    p.handN = one(-f, false); p.handF = one(f, true); return p;
  }
  /* 平地走路：x＝髖部、D＝走過的距離（局部 px）；腳著地時固定不滑 */
  function walk(x, D, o) {
    o = o || {}; const S = o.S || 124, g = N2M.gait(D, { S, beta: o.beta || 0.62, reach: 30, lift: 9 }); g.n.x += x - D; g.f.x += x - D;
    const ph = D / S * TAU, move = o.still ? 0 : 1;
    const p = { x: 0, y: 0, sc: 1, hip: [x, -113 + 2 * Math.cos(2 * ph) * move], lean: 0.05, curve: 0.06, head: 0.02, footN: g.n, footF: g.f, gaze: [0.4, 0], face: 'calm', blink: N2M.blink(D / 190) };
    return swing(p, ph - 0.3, 22, 0);
  }
  /* 不等高的落腳點：P＝依序的落腳 x（兩腳輪流），h(x)＝該處的地面高度；回傳 footN／footF */
  function feet(d, P, h, o) {
    const fr = o.front, bk = o.back, out = [];
    for (let f = 0; f < 2; f++) {
      let j = f; while (j + 2 < P.length && d >= P[j + 2] - fr) j += 2;
      const last = j + 2 >= P.length, land = last ? 1e9 : P[j + 2] - fr, e = Math.min(P[j] + bk, land - 34), h0 = h(P[j]);
      if (d <= e) { const k = cl((d - P[j] + fr) / (fr + bk)); out.push({ x: P[j], a: last ? 0 : 0.5 * ss((k - 0.55) / 0.45), lift: h0 }); continue; }
      const w = cl((d - e) / (land - e)), h1 = h(P[j + 2]);
      out.push({ x: lerp(P[j], P[j + 2], ss(w)), a: 0.5 * (1 - ss(w / 0.75)), lift: lerp(h0, h1, ss(w / 0.62)) + 9 * Math.sin(Math.PI * w) });
    }
    return out;
  }
  /* 提書包：提手固定在身體前方，書包垂在手下 → 回傳提把位置（局部） */
  function carry(p, bob) {
    const x = p.hip[0] + 41, y = p.hip[1] - 9 + (bob || 0); p.handN = fist(x, y, 0.92, false); return [x, y];
  }
  const draw = (c, p, mid) => N2M.draw(c, p, mid ? world(p, mid) : null);

  root.W1 = { TAU, COL, cl, ss, lerp, L, rr, width, text, pill, cap, line, arrow, rightAngle, meter, floor, crate, bag, world, fist, swing, walk, feet, carry, draw };
})(window);
