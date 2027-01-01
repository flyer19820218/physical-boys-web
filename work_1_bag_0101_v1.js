/* ==================================================================
   work_1_bag_0101_v1.js ｜ 分頁三 bagCanvas（平路／上樓示意）與 bagLabCanvas（走廊／爬樓梯／冰面／推牆）
   純畫法：W1.bagScene(c, type)、W1.bagLab(c, s)；作用在書包上的提力一律畫在「手提的那一點」，往上。
   ================================================================== */
(function (W1) {
  'use strict';
  const { COL, L, ss, lerp, cl } = W1;

  const ghost = (c, a, fn) => { c.save(); c.globalAlpha = a; const o = fn(); c.restore(); return o; };

  W1.bagScene = function (c, type) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    const SC = 0.95, BK = 0.95;
    if (type === 'flat') {
      const GY = 330; W1.floor(c, GY, 40, 960);
      const Q = ghost(c, 0.34, () => W1.March.carryStand(c, 640, GY, SC, 1, BK));
      const P = W1.March.carryStand(c, 250, GY, SC, 1, BK);
      W1.arrow(c, P[0] + 14, P[1], Q[0], P[1], COL.green, 7); W1.rightAngle(c, P[0], P[1], 30);
      W1.arrow(c, P[0], P[1] - 12, P[0], P[1] - 132, COL.cyan, 7);
      W1.text(c, L('F（提力向上）', 'F (lift, up)'), P[0] + 20, P[1] - 118, COL.cyan, 24, 'left');
      W1.text(c, L('S（水平位移）', 'S (horizontal)'), P[0] + 165, P[1] + 30, COL.green, 24);
      W1.text(c, '90°', P[0] + 40, P[1] - 28, COL.yellow, 22, 'left'); W1.text(c, L('書包', 'Bag'), P[0] - 72, P[1] + 50, COL.coral, 22, 'right');
      W1.text(c, L('走到這裡', 'Later'), Q[0] + 48, GY - 60, COL.dim, 22, 'left');
      W1.cap(c, L('提力向上、位移向前，互相垂直：提力作功是 0', 'Lift is up, displacement is forward: perpendicular, so W = 0'));
      return;
    }
    const GY = 352, RN = 66, RS = 27, X = 300, N = 4, sc = 0.8, bk = 0.8;
    stairs(c, X, GY, N, RN, RS, 40, 712);
    const Q = ghost(c, 0.36, () => W1.March.carryStand(c, X + N * RN + 34, GY - N * RS, sc, 0.9, bk));
    const P = W1.March.carryStand(c, 196, GY, sc, 1, bk);
    const bx = P[0] + 26, by = P[1] + 44, ex = Q[0] - 28, ey = Q[1] + 44;
    W1.arrow(c, bx + 4, by - 2, ex, ey + 1, COL.yellow, 5, [12, 8]);
    W1.text(c, L('實際斜向位移', 'Actual path'), (bx + ex) / 2 - 30, (by + ey) / 2 - 34, COL.yellow, 24);
    const hx = 730; W1.line(c, [[bx, by], [hx + 18, by]], 'rgba(51,204,153,0.7)', 2, [7, 7]); W1.line(c, [[Q[0] + 28, ey], [hx + 18, ey]], 'rgba(51,204,153,0.7)', 2, [7, 7]);
    W1.arrow(c, hx, by, hx, ey, COL.green, 7); W1.text(c, L('h（垂直向上高度）', 'h (vertical height)'), hx + 18, (by + ey) / 2, COL.green, 24, 'left');
    W1.arrow(c, P[0], P[1] - 10, P[0], P[1] - 116, COL.cyan, 7); W1.text(c, L('F（向上）', 'F (up)'), P[0] + 18, P[1] - 104, COL.cyan, 24, 'left');
    W1.text(c, L('書包', 'Bag'), P[0] - 62, P[1] + 42, COL.coral, 22, 'right');
    W1.cap(c, L('書包往上移動了 h，和提力同方向：提力作正功', 'The bag rises by h, along the lift: positive work'));
  };

  /* 階梯：第一階立面在 x，共 N 階，左右延伸到 xa、xb */
  function stairs(c, x, y, N, run, rise, xa, xb) {
    const P = [[xa, y], [x, y]]; for (let i = 0; i < N; i++) { P.push([x + i * run, y - (i + 1) * rise]); P.push([i === N - 1 ? xb : x + (i + 1) * run, y - (i + 1) * rise]); }
    c.save(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineTo(xb, y + 14); c.lineTo(xa, y + 14); c.closePath();
    const g = c.createLinearGradient(0, y - N * rise, 0, y + 14); g.addColorStop(0, '#3f5a50'); g.addColorStop(1, '#223b32'); c.fillStyle = g; c.fill(); c.restore();
    for (let i = 0; i < N; i++) { const x0 = x + i * run, x1 = i === N - 1 ? xb : x0 + run, y0 = y - (i + 1) * rise; c.fillStyle = 'rgba(246,243,234,0.16)'; c.fillRect(x0, y0, x1 - x0, 5); }
    W1.line(c, P, '#c9d6cf', 3.5);
  }
  W1.stairs = stairs;

  /* s = { mode, scroll, PXM, RUN, MAXSTEP, h, W, push } */
  const top = (c, s, frac, col, note) => { W1.meter(c, 50, 40, 330, frac, col, L('焦耳計 W', 'Joule meter W'), Math.round(s.W) + ' J'); W1.text(c, note, 398, s.mode === 'stair' ? 24 : 51, col, 22, 'left'); };
  /* 會捲動的公尺刻度（px＝每公尺幾 px，x0＝0 m 的位置） */
  function ruler(c, s, y, px, x0, mv) {
    const m0 = Math.floor((mv - x0) / px);
    for (let m = Math.max(0, m0); m <= m0 + 1000 / px + 2; m++) { const x = x0 + m * px - mv; W1.line(c, [[x, y + 2], [x, y + (m % 5 ? 9 : 16)]], COL.cyan, 2); if (m % 5 === 0 && x > 36 && x < 950) W1.text(c, m + ' m', x, y + 31, COL.cyan, 22); }
  }

  const MODE = {
    flat(c, s) {
      const GY = 326, SC = 0.92, PX = 40, mv = s.scroll / s.PXM * PX, X = 290;
      /* 學校走廊：窗戶與教室門跟著地面一起往後退 */
      c.save(); c.beginPath(); c.rect(0, 84, 1000, GY - 84); c.clip(); c.fillStyle = 'rgba(77,120,104,0.16)'; c.fillRect(0, 84, 1000, GY - 84); c.globalAlpha = 0.42;
      for (let i = Math.floor((mv - 300) / 300); i <= (mv + 1000) / 300; i++) { const x = i * 300 - mv;
        c.fillStyle = '#29463b'; c.strokeStyle = '#6b8a7f'; c.lineWidth = 3;
        if (((i % 3) + 3) % 3 === 2) { c.fillRect(x + 60, 140, 92, GY - 140); c.strokeRect(x + 60, 140, 92, GY - 140); c.fillStyle = '#4c7f93'; c.fillRect(x + 76, 158, 28, 54); c.fillStyle = '#d9c27a'; c.beginPath(); c.arc(x + 138, 244, 5, 0, W1.TAU); c.fill(); }
        else { c.fillStyle = '#3b6474'; c.fillRect(x + 20, 122, 220, 96); c.strokeRect(x + 20, 122, 220, 96); W1.line(c, [[x + 130, 122], [x + 130, 218]], '#6b8a7f', 3); } }
      c.fillStyle = '#6b8a7f'; c.fillRect(0, GY - 14, 1000, 3); c.restore();
      W1.floor(c, GY, 0, 1000); ruler(c, s, GY, PX, X, mv);
      const P = W1.March.carryWalk(c, { X, GY, SC, D: mv / SC, m: s.scroll / s.PXM });
      W1.arrow(c, P[0] + 14, P[1], P[0] + 210, P[1], COL.green, 7); W1.rightAngle(c, P[0], P[1], 28); W1.arrow(c, P[0], P[1] - 12, P[0], P[1] - 116, COL.cyan, 7);
      W1.text(c, L('F 提力 50 N（向上）', 'F = 50 N (up)'), P[0] + 18, P[1] - 102, COL.cyan, 24, 'left'); W1.text(c, '90°', P[0] + 38, P[1] - 26, COL.yellow, 22, 'left');
      W1.text(c, L('S 位移（向前）', 'S (forward)'), P[0] + 226, P[1], COL.green, 24, 'left');
      W1.text(c, L('書包', 'Bag'), P[0] + 40, P[1] + 46, COL.coral, 22, 'left');
      top(c, s, 0, COL.coral, L('← 不管走多遠，它都不會動', '← however far, it never moves'));
      W1.cap(c, L('書包一直往前，卻沒有往上移動：提力作功 0', 'The bag moves forward but never up: the lift does no work'));
    },
    stair(c, s) {
      const GY = 352, SC = 0.56, K = 0.45, X = 150, run = s.RUN * K, RL = run / SC, rise = 30, HL = rise / SC, d = s.scroll * K / SC, N = s.MAXSTEP;
      const x1 = X + run - 16;
      stairs(c, x1, GY, N, run, rise, 30, 860);
      /* 遠側扶手 */
      c.save(); c.globalAlpha = 0.45; for (let k = 0; k <= N; k++) { const x = x1 + k * run - 20, y = GY - k * rise; W1.line(c, [[x, y], [x, y - 62]], '#8aa79b', 4); } W1.line(c, [[x1 - 20, GY - 62], [x1 + N * run - 20, GY - N * rise - 62], [850, GY - N * rise - 62]], '#8aa79b', 6); c.restore();
      const B = W1.March.carryStairs(c, { X, GY, SC, x1, RL, HL, d, N, done: s.h > 2.99 });
      W1.arrow(c, B[0], B[1] - 8, B[0], B[1] - 86, COL.cyan, 6);
      W1.text(c, L('F 提力 50 N（向上）', 'F = 50 N (up)'), B[0] + 16, B[1] - 74, COL.cyan, 22, 'left');
      const rx = 904, b0 = GY + (-119) * SC + 83 * 0.6 - 2;
      W1.line(c, [[B[0] + 24, b0], [rx + 20, b0]], 'rgba(246,243,234,0.55)', 2, [7, 7]);
      if (s.h > 0.01) { const y = b0 - s.h * 60; W1.line(c, [[B[0] + 24, y], [rx + 20, y]], 'rgba(51,204,153,0.8)', 2, [7, 7]); W1.arrow(c, rx, b0, rx, y, COL.green, 7); W1.text(c, 'h = ' + s.h.toFixed(2) + ' m', 986, b0 + 24, COL.green, 24, 'right'); }
      top(c, s, s.W / 150, COL.green, L('← 這次它會動！', '← this time it moves!'));
      W1.cap(c, L('每上一階，書包就順著提力方向升高一段：作正功', 'Each step lifts the bag along the force: positive work'));
    },
    ice(c, s) {
      const GY = 308, mv = s.scroll, X = 440, BW = 118, BH = 94, y = GY - 6;
      /* 結冰的湖：遠山與雪地移動得慢，冰面的裂紋跟著冰塊的距離往後退 */
      c.save(); c.globalAlpha = 0.5; for (let i = -1; i < 7; i++) { const x = i * 230 - (mv * 0.12) % 230; c.fillStyle = i % 2 ? '#2c4a52' : '#2c4a52'; c.beginPath(); c.moveTo(x, 224); c.lineTo(x + 120, 128); c.lineTo(x + 250, 224); c.fill(); c.fillStyle = '#b9d3da'; c.beginPath(); c.moveTo(x + 120, 128); c.lineTo(x + 92, 154); c.lineTo(x + 112, 150); c.lineTo(x + 124, 160); c.lineTo(x + 149, 152); c.closePath(); c.fill(); } c.restore();
      const g = c.createLinearGradient(0, 224, 0, GY + 14); g.addColorStop(0, '#38616e'); g.addColorStop(1, '#86b9c7'); c.fillStyle = g; c.fillRect(0, 224, 1000, GY + 14 - 224); W1.line(c, [[0, 224], [1000, 224]], '#dcedf1', 3);
      const off = mv % 260; for (let i = -1; i < 6; i++) { const x = i * 260 - off; W1.line(c, [[x + 40, 248], [x + 84, 260], [x + 120, 254], [x + 104, 272]], 'rgba(240,250,253,0.6)', 2); W1.line(c, [[x + 150, 288], [x + 196, 298], [x + 236, 290], [x + 252, 304]], 'rgba(240,250,253,0.7)', 2); }
      W1.line(c, [[0, GY + 14], [1000, GY + 14]], '#c8ecf6', 3); ruler(c, s, GY + 10, s.PXM, X, mv);
      /* 推完就放手的 March 留在起點 */
      const hx = X - 74 - mv;
      if (hx > -120) { W1.March.stand(c, hx, y, 206); W1.text(c, L('已放手', 'Let go'), hx - 34, y - 150, COL.white, 22, 'right'); }
      /* 冰塊與倒影 */
      c.save(); c.fillStyle = 'rgba(200,236,246,0.18)'; c.fillRect(X, y, BW, 22);
      const b = c.createLinearGradient(X, y - BH, X + BW, y); b.addColorStop(0, '#e4f8fd'); b.addColorStop(0.5, '#9fdcee'); b.addColorStop(1, '#69b9d3'); W1.rr(c, X, y - BH, BW, BH, 8); c.fillStyle = b; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#17414f'; c.lineWidth = 3; c.stroke(); c.restore();
      W1.line(c, [[X + 14, y - BH + 14], [X + 14, y - 40]], 'rgba(255,255,255,0.85)', 5); W1.line(c, [[X + 78, y - 76], [X + 98, y - 60], [X + 92, y - 38]], 'rgba(255,255,255,0.6)', 2);
      W1.text(c, L('冰塊', 'Ice block'), X + BW / 2, y - 24, COL.white, 22);
      if (mv > 3 && s.running) [[-78, 46], [-54, 66], [-30, 40]].forEach(l => W1.line(c, [[X - 12, y + l[0]], [X - 12 - l[1], y + l[0]]], 'rgba(246,243,234,0.6)', 3));
      W1.arrow(c, X + BW + 14, y - 52, X + BW + 204, y - 52, COL.green, 7); W1.text(c, L('S 位移（等速滑行）', 'S (constant speed)'), X + BW + 124, y - 82, COL.green, 24);
      W1.pill(c, L('合力 F = 0', 'net force F = 0'), X + 250, y - BH - 74, COL.coral, 24);
      W1.text(c, L('（沒有力在推它，靠慣性）', '(nothing pushes it: inertia)'), X + 250, y - BH - 38, COL.white, 22);
      top(c, s, 0, COL.coral, L('← 有位移，但沒有力', '← displacement, but no force'));
      W1.cap(c, L('冰塊靠慣性等速滑行：有位移、沒有力，作功 0', 'It glides by inertia: displacement but no force, W = 0'));
    },
    wall(c, s) {
      const GY = 334, SC = 0.98, WX = 560;
      W1.floor(c, GY, 0, 1000);
      c.save(); c.beginPath(); c.rect(WX, 92, 230, GY - 92); c.clip(); c.fillStyle = '#77503f'; c.fillRect(WX, 92, 230, GY - 92);
      for (let r = 0, y = 92; y < GY; y += 30, r++) for (let x = WX - (r % 2 ? 38 : 0), k = 0; x < WX + 230; x += 76, k++) { c.fillStyle = ['#a8644a', '#9b5a42', '#b06d52'][(r * 2 + k) % 3]; W1.rr(c, x + 2, y + 2, 72, 26, 3); c.fill(); }
      c.restore(); c.strokeStyle = COL.line; c.lineWidth = 3; c.strokeRect(WX, 92, 230, GY - 92);
      /* 用力時身體微微起伏，雙腳與手掌都沒有移動 */
      c.fillStyle = 'rgba(255,214,170,0.2)'; c.fillRect(WX, 92, 18, GY - 92);
      W1.March.push(c, { face: WX, gy: GY, s: 0.84, d: 0, t: s.push, strain: cl(0.45 + s.push / 2) });
      if (s.push > 1) for (let i = 0; i < 2; i++) { const k = ((s.push * 0.8 + i * 0.5) % 1); c.save(); c.globalAlpha = 0.9 * (1 - k * k); c.fillStyle = '#6fd0f2'; c.beginPath(); c.ellipse(WX - 78 - 26 * i, GY - 190 + (150 - i * 6) * k * k, 4, 6, 0, 0, W1.TAU); c.fill(); c.restore(); }
      W1.arrow(c, WX + 14, GY - 132, WX + 134, GY - 132, COL.yellow, 9); W1.text(c, 'F = 300 N', WX + 76, GY - 166, COL.yellow, 24);
      W1.pill(c, L('位移 S = 0', 'displacement S = 0'), 220, 178, COL.coral, 24);
      W1.text(c, L('（牆一動也不動）', '(the wall never moves)'), 220, 216, COL.white, 22);
      top(c, s, 0, COL.coral, L('← 有力，但沒有位移', '← force, but no displacement'));
      W1.cap(c, L('推到滿頭大汗，牆的位移還是 0：作功 0', 'Sweat all you like: zero displacement means zero work'));
    }
  };
  W1.bagLab = function (c, s) { c.clearRect(0, 0, c.canvas.width, c.canvas.height); MODE[s.mode](c, s); };
})(window.W1);
