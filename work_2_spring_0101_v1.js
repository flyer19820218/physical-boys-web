/* ==================================================================
   work_2_spring_0101_v1.js ｜ 分頁三「彈簧彈射」的畫面（window.W2Spring.draw）
   依賴：work_2_common_0101_v1.js、work_2_person_0101_v1.js。
   瑪爾斯站在工作桌後面，用手掌把木塊往左推、壓緊彈簧；放手後木塊滑過桌面，滑進右端的緩衝箱。
   只負責畫：木塊位置 blockX（左緣，平衡點 460、每單位 45 px）、壓縮量、速率由 work_2.html 給。
   能量條依「彈力位能與形變量平方成正比、放手後總和不變」由木塊位置換算，滿格＝壓縮 5 單位。
   畫布 1000×440。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.W2A, { COL, TAU, cl, ease, lerp, rr } = A;
  const EQ = 460, U = 45, T = 312, FL = 424, BW = 90, BH = 80, WALL = 90, BOX = 905;

  function bench(c) {
    c.fillStyle = '#142c26'; c.fillRect(0, 0, 1000, FL); c.fillStyle = 'rgba(255,255,255,.022)'; for (let i = 0; i < 9; i++) c.fillRect(i * 120, 0, 2, FL);
    c.fillStyle = '#2b2620'; c.fillRect(0, FL, 1000, 16); c.fillStyle = '#4a4034'; c.fillRect(0, FL, 1000, 3);
  }
  function table(c) {
    [60, 500, 930].forEach(x => { c.fillStyle = '#1d140d'; c.fillRect(x - 2, T + 22, 26, FL - T - 20); c.fillStyle = '#7a5a3b'; c.fillRect(x, T + 22, 22, FL - T - 22); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 14, T + 22, 8, FL - T - 22); });
    c.fillStyle = '#1d140d'; c.fillRect(18, T - 1, 982, 27); const g = c.createLinearGradient(0, T, 0, T + 24); g.addColorStop(0, '#c99c69'); g.addColorStop(0.3, '#a97d4f'); g.addColorStop(1, '#7a5a3b'); c.fillStyle = g; c.fillRect(20, T, 980, 24); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(20, T, 980, 2);
  }
  /* 金屬彈簧：後半圈先畫（暗）、前半圈後畫（亮）；e＝目前存的能量 0..1 → 粉紅光 */
  function spring(c, x0, x1, y, r, e) {
    const N = 9, st = (x1 - x0) / N, hw = Math.min(7, st * 0.3), back = [], front = [];
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#0b1512'; c.lineWidth = 9; c.beginPath(); c.moveTo(x0 - 6, y); c.lineTo(x1, y); c.stroke(); c.strokeStyle = '#8f9aa0'; c.lineWidth = 5; c.stroke();
    if (e > 0.01) { c.save(); c.globalAlpha = Math.min(1, 0.25 + e); c.translate((x0 + x1) / 2, y); c.scale((x1 - x0) / 2 / 60 + 0.35, 1); A.glow(c, 0, 0, 66, '255,102,178', 0.55); c.restore(); }
    for (let i = 0; i < N; i++) { const a = x0 + st * i; back.push([a + st * 0.5 + hw * 0, y + r, a + st, y - r]); front.push([a, y - r, a + st * 0.5, y + r]); }
    const seg = (l, col, w) => { c.lineWidth = w + 3.5; c.strokeStyle = '#0b1512'; const go = () => { c.beginPath(); c.moveTo(l[0], l[1]); c.bezierCurveTo(l[0] + hw, l[1] + (l[3] - l[1]) * 0.12, l[2] - hw, l[3] - (l[3] - l[1]) * 0.12, l[2], l[3]); c.stroke(); }; go(); c.lineWidth = w; c.strokeStyle = col; go(); };
    back.forEach(l => seg(l, '#77848b', 4.5)); front.forEach(l => { seg(l, '#d6dee2', 6); }); if (e > 0.01) { c.globalAlpha = Math.min(0.85, 0.25 + e * 0.8); front.forEach(l => { c.lineWidth = 3; c.strokeStyle = COL.pink; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); }); }
    c.restore();
  }
  function wood(c, x, name) {
    const y = T - BH; c.save(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + BW / 2, T + 3, BW * 0.56, 5, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, y, 0, T); g.addColorStop(0, '#e3b57c'); g.addColorStop(1, '#b17f4b'); c.fillStyle = g; c.strokeStyle = '#1d140d'; c.lineWidth = 3; rr(c, x, y, BW, BH, 5); c.fill(); c.stroke(); rr(c, x, y, BW, BH, 5); c.clip();
    c.strokeStyle = 'rgba(110,68,30,.5)'; c.lineWidth = 2; [12, 26, 58, 70].forEach((q, i) => { c.beginPath(); c.moveTo(x, y + q); c.bezierCurveTo(x + 30, y + q - 5 + i * 2, x + 60, y + q + 6 - i, x + BW, y + q - 2); c.stroke(); }); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y, BW, 4); c.restore();
    A.label(c, name, x + BW / 2, y + 42, COL.white, 24);
  }
  /* s：{ state, x（木塊左緣）, comp, v } */
  function draw(c, s) {
    const tr = root.tr, press = s.state === 'compress', x = s.x, end = Math.min(x, EQ), rem = Math.max(0, (EQ - x) / U), tot = s.comp * s.comp / 25, ue = Math.min(tot, rem * rem / 25), k = press ? 0 : tot - ue, face = x + BW;
    A.clear(c, 1000, 440); bench(c);
    /* 瑪爾斯：在桌子後面，面向左 */
    const x0 = EQ - s.comp * U + BW, back = press ? 0 : ease((x - (EQ - s.comp * U)) / 70), who = { face: x0, floor: FL, back };
    A.dash(c, EQ, 44, EQ, T, COL.green, 3, [9, 8]);
    root.W2Person.push(c, who);
    table(c);
    /* 牆座與彈簧 */
    c.fillStyle = '#0b1512'; c.fillRect(42, T - 104, 52, 105); let g = c.createLinearGradient(44, 0, 92, 0); g.addColorStop(0, '#59666d'); g.addColorStop(0.5, '#a3afb5'); g.addColorStop(1, '#59666d'); c.fillStyle = g; c.fillRect(45, T - 101, 45, 101); c.fillStyle = '#333d42'; [[56, -88], [79, -88], [56, -14], [79, -14]].forEach(b => { c.beginPath(); c.arc(b[0], T + b[1], 4.5, 0, TAU); c.fill(); });
    /* 刻度：木塊左緣離平衡點幾單位 */
    for (let i = 0; i <= 5; i++) { const X = EQ - i * U; c.strokeStyle = i ? '#1d140d' : COL.green; c.lineWidth = i ? 2.5 : 4; c.beginPath(); c.moveTo(X, T); c.lineTo(X, T + 13); c.stroke(); A.label(c, String(i), X, T + 40, i ? COL.white : COL.green, 22); }
    A.label(c, tr('單位', 'units'), EQ - 5 * U - 26, T + 40, COL.dim, 22, 'right');
    spring(c, WALL + 4, end - 8, T - 40, 27, ue); c.fillStyle = '#0b1512'; c.fillRect(end - 11, T - 73, 11, 72); c.fillStyle = '#b9c4c9'; c.fillRect(end - 9, T - 71, 8, 68);
    /* 緩衝箱（後壁）→ 木塊 → 緩衝箱（前板） */
    c.fillStyle = '#10201c'; c.fillRect(BOX, T - 98, 95, 98);
    if (!press && x > EQ + 6 && x < BOX) { c.save(); c.lineCap = 'round'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(246,243,234,' + (0.5 - i * 0.09) + ')'; c.beginPath(); c.moveTo(x - 10, T - 66 + i * 17); c.lineTo(Math.max(EQ + 4, x - 14 - s.v * (3.4 - i * 0.5)), T - 66 + i * 17); c.stroke(); } c.restore(); }
    if (x < BOX) wood(c, x, tr('木塊', 'Block'));
    if (press) { c.save(); c.beginPath(); c.rect(0, 0, 1000, T); c.clip(); root.W2Person.push(c, who); c.restore(); }   /* 手掌貼在木塊右側面，要畫在木塊前面 */
    c.fillStyle = '#0b1512'; c.fillRect(BOX, T - 100, 95, 101); c.fillStyle = '#3f6b5b'; c.fillRect(BOX + 3, T - 97, 97, 97); c.fillStyle = '#2f5548'; for (let i = 0; i < 4; i++) c.fillRect(BOX + 3, T - 97 + 12 + i * 24, 97, 9); A.label(c, tr('緩衝箱', 'Catch'), BOX + 50, T - 50, COL.white, 22);
    /* 標籤 */
    A.pill(c, tr('自然原長平衡點 (x = 0)', 'Equilibrium Position (x = 0)'), EQ, 26, COL.green, 22);
    if (press) {
      const y = 100; A.dash(c, x, y - 14, x, T - 74, 'rgba(255,224,102,.6)', 2, [6, 6]); A.arrow(c, EQ, y, x, y, COL.yellow, 5, 16);
      A.pill(c, tr('壓縮量 x = ' + s.comp, 'Compression x = ' + s.comp), Math.min(EQ - 14, Math.max(x + (EQ - x) / 2, 130)), y - 34, COL.yellow, 22, s.comp > 2 ? 'center' : 'right', 8, EQ - 8);
      A.arrow(c, face - 4, T - BH - 18, face - 76, T - BH - 18, COL.teal, 7, 20); A.pill(c, tr('F (壓縮施力)', 'F (push)'), x + 24, T - BH - 18 - 32, COL.teal, 22, 'center', 8);
    } else if (x < 850) { const L = Math.min(s.v * 6, 120), y = T - BH - 20; A.arrow(c, x + 45, y, x + 45 + L, y, COL.teal, 7, 20); A.pill(c, tr('v (高速飛出！)', 'v (launched!)'), x + 45 + L / 2, y - 32, COL.teal, 22, 'center', 8, 990); }
    /* 能量長條 */
    const px = 742; A.panel(c, px, 8, 248, 150);
    [[tr('彈力位能 Ue', 'Elastic Ue'), ue, COL.Ue], [tr('動能 K', 'Kinetic K'), k, COL.K], [tr('總和 E', 'Total E'), press ? ue : tot, COL.E]].forEach((q, i) => { A.label(c, q[0], px + 16, 26 + i * 47, q[2], 22, 'left'); A.hbar(c, px + 16, 39 + i * 47, 216, 15, q[1], q[2]); });
  }
  root.W2Spring = { draw, H: 440 };
})(window);
