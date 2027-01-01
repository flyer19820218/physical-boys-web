/* ==================================================================
   work_1_push_0101_v1.js ｜ 分頁一 jmCanvas（拉木箱）與分頁二 workCanvas（推木箱／摩擦力）
   純畫法：W1.jm(c, s)、W1.work(c, s)；數值由 work_1.html 傳進來，本檔不計算也不改物理量。
   ================================================================== */
(function (W1) {
  'use strict';
  const { COL, L, ss, lerp, cl } = W1;

  /* s = { F 拉力, ang 角度, p 進度 0..1, comp 沿位移方向的分量, W 焦耳數 } */
  W1.jm = function (c, s) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    const GY = 320, X0 = 70, PX = 44, CW = 112, CH = 96, SC = 0.9, FL = 88;
    const cx = X0 + s.p * 10 * PX, A = { x: cx + CW, y: GY - CH + 10 }, rad = s.ang * Math.PI / 180, q = s.ang / 90;
    const ux = Math.cos(rad), uy = -Math.sin(rad), perp = s.ang > 88;
    W1.meter(c, 100, 40, 680, s.W / 500, perp ? COL.coral : COL.yellow, L('焦耳計 W', 'Joule meter W'), Math.round(s.W) + ' J');
    W1.floor(c, GY, 30, 970);
    for (let m = 0; m <= 10; m++) {
      const x = X0 + m * PX; W1.line(c, [[x, GY + 2], [x, GY + (m % 5 ? 9 : 16)]], COL.cyan, 2);
      if (m % 5 === 0) W1.text(c, m + ' m', x, GY + 32, COL.cyan, 22);
    }
    /* 起點留一個淡淡的木箱外框 */
    if (s.p > 0.02) { c.save(); c.globalAlpha = 0.45; c.setLineDash([7, 7]); c.strokeStyle = COL.white; c.lineWidth = 2; c.strokeRect(X0, GY - CH, CW, CH); c.restore(); }

    /* March 面向木箱，抓著繩子往後退著拉；手在繩子延長線上，繩子角度＝拉力角度 */
    const sp = lerp(21, 15, q), Lr = lerp(132, 96, ss(q)), H1 = [A.x + ux * Lr, A.y + uy * Lr], H2 = [A.x + ux * (Lr + sp), A.y + uy * (Lr + sp)];
    const rope = (cc, P) => { W1.line(cc, P, '#4a3017', 8); W1.line(cc, P, '#d0a870', 5); W1.line(cc, P, 'rgba(90,58,26,0.7)', 5, [2, 8]); };
    rope(c, [[A.x - 2, A.y], H1]);
    W1.March.pull(c, { GY, SC, D: s.p * 10 * PX / SC, base: X0 + CW + Lr * ux + lerp(43, 56, Math.min(1, q * 2)), q, H1, H2, p: s.p, perp }, cc => rope(cc, [H1, H2, [H2[0] + 9, H2[1] + 12], [H2[0] + 11, H2[1] + 44]]));
    W1.crate(c, cx, GY, CW, CH, 0, L('木箱', 'Crate'));
    c.fillStyle = '#c9d6cf'; c.strokeStyle = COL.line; c.lineWidth = 2; c.beginPath(); c.arc(A.x, A.y, 6, 0, W1.TAU); c.fill(); c.stroke();

    /* 分解：順著地面的分量（綠）＋垂直分量（虛線）。力的箭頭整組往繩子上方平移 18 px，
       繩子才看得到從木箱一路接到手上（箭頭蓋在繩子上會像繩子斷掉） */
    const Ox = A.x + uy * 18, Oy = A.y - ux * 18, hx = Ox + FL * ux, ty = Oy + FL * uy, gy = A.y + 18;
    if (s.ang > 2) W1.line(c, [[hx, gy], [hx, ty]], 'rgba(246,243,234,0.8)', 4, [8, 6]);
    if (s.F > 0 && FL * ux > 6) { W1.arrow(c, Ox, gy, hx, gy, COL.green, 7); W1.text(c, s.comp.toFixed(1) + ' N', Math.max(Ox + 46, (Ox + hx) / 2), gy + 26, COL.green, 22); }
    if (s.F > 0) W1.arrow(c, Ox, Oy, hx, ty, COL.yellow, 4 + s.F / 12);
    if (s.ang > 12 && s.ang < 88) {
      c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3; c.beginPath(); c.arc(A.x, A.y, 28, -rad, 0); c.stroke(); c.restore();
    }
    if (s.ang > 88) W1.rightAngle(c, A.x, A.y, 20, COL.coral);
    const fl = 'F = ' + s.F + ' N';
    if (s.ang < 22) W1.text(c, fl, A.x + 54, A.y - (s.ang > 2 ? 70 : 46), COL.yellow, 24);
    else W1.text(c, fl, hx - 16, ty - 4, COL.yellow, 24, 'right');
    if (s.ang > 2) W1.text(c, s.ang + '°', s.ang > 88 ? A.x - 56 : A.x + 33 * Math.cos(rad / 2), s.ang > 88 ? A.y - 26 : s.ang < 22 ? A.y - 26 : Math.min(A.y - 14, A.y - 36 * Math.sin(rad / 2)), COL.coral, 22, 'left');
    if (s.p > 0.01) {
      const y = GY - CH - 24; W1.arrow(c, X0, y, cx, y, COL.cyan, 5);
      if (cx - X0 > 40) W1.text(c, 'S = ' + (10 * s.p).toFixed(1) + ' m', Math.max(X0 + 58, X0 + (cx - X0) * 0.42), y - 24, COL.cyan, 22);
    }
    W1.cap(c, s.F <= 0 ? L('沒有拉力，就沒有作功', 'No pull, no work') : s.ang <= 2 ? L('整條拉力都順著位移方向，全部都在作功', 'The whole pull is along the displacement: all of it does work')
      : perp ? L('拉力和位移垂直：順著位移的分量是 0，所以不作功', 'Pull is perpendicular to the motion: component 0, no work')
      : L('只有綠色這一段順著位移在作功；虛線的垂直分量不作功', 'Only the green part does work; the dashed vertical part does none'));
  };

  /* s = { type 'pos'|'neg', off 0..SPAN, p, F, S 目前位移, W, ke } */
  W1.work = function (c, s) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    const GY = 318, X0 = 236, CW = 150, CH = 184, MS = 0.72, pos = s.type === 'pos', cx = X0 + s.off, run = s.p > 0.001 && s.p < 0.999;
    /* 倉庫背景：遠處貨架，淡到不搶字 */
    c.save(); c.globalAlpha = 0.3;
    for (let i = 0; i < 5; i++) { const x = 60 + i * 190; W1.line(c, [[x, 112], [x, GY]], '#5d7a70', 4); W1.line(c, [[x + 150, 112], [x + 150, GY]], '#5d7a70', 4); [168, 236].forEach((y, k) => { W1.line(c, [[x, y], [x + 150, y]], '#5d7a70', 4); c.fillStyle = '#3c5a50'; c.fillRect(x + 14 + (i * 17 + k * 30) % 40, y - 34, 44, 32); c.fillRect(x + 84, y - 26, 40, 24); }); }
    c.restore();
    W1.floor(c, GY, 30, 970);
    [0, 5, 10].forEach(m => { const x = X0 + CW + m * 26; W1.line(c, [[x, GY + 2], [x, GY + 14]], COL.cyan, 2); W1.text(c, m + ' m', x, GY + 30, COL.cyan, 22); });

    W1.meter(c, 50, 40, 340, s.ke / 250, COL.yellow, L('木箱的動能 K', 'Crate kinetic energy K'), Math.round(s.ke) + ' J');
    if (pos) W1.meter(c, 440, 40, 340, s.W / 250, COL.green, L('推力作的功 W', 'Work by the push W'), (s.W > 0.5 ? '+' : '') + Math.round(s.W) + ' J');
    else W1.meter(c, 440, 40, 340, -s.W / 250, COL.coral, L('變成地面的熱', 'Heat in the floor'), Math.round(-s.W) + ' J');

    if (!pos) {
      /* 已經放手：人留在原地看著木箱滑走 */
      W1.March.stand(c, X0 - 74, GY, 208); W1.text(c, L('已放手', 'Let go'), X0 - 74, GY - 230, COL.white, 22);
      /* 摩擦生熱：滑過的地面留下暖色 */
      if (s.off > 2) { const h = c.createLinearGradient(X0, 0, cx + CW, 0); h.addColorStop(0, 'rgba(255,128,64,0.12)'); h.addColorStop(1, 'rgba(255,128,64,0.85)'); c.fillStyle = h; c.fillRect(X0, GY - 1, cx + CW - X0, 7);
        for (let i = 0; i < 5; i++) { const x = cx - 14 - i * 30; if (x < X0) break; const w = Math.sin(s.p * 22 + i * 1.7) * 3; c.save(); c.globalAlpha = 0.7 - i * 0.12; c.strokeStyle = COL.coral; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, GY - 9); c.quadraticCurveTo(x - 6 + w, GY - 18, x, GY - 26); c.quadraticCurveTo(x + 6 - w, GY - 34, x, GY - 42); c.stroke(); c.restore(); } }
    }
    W1.crate(c, cx, GY, CW, CH, 0, L('木箱', 'Crate'), 18);
    if (pos) W1.March.push(c, { face: cx, gy: GY, s: MS, d: s.off, t: s.p * 2.2, strain: 0.9 });
    if (run && !pos) [[-96, 30], [-80, 44], [-62, 26]].forEach(l => W1.line(c, [[cx - 12, GY + l[0]], [cx - 12 - l[1], GY + l[0]]], 'rgba(246,243,234,0.55)', 3));

    /* 位移 S（綠，永遠向右）；推力 F（黃，向右）或摩擦力 f（粉紅，向左，作用在底面） */
    const fr = cx + CW;
    W1.arrow(c, cx + 6, GY - CH - 24, cx + 166, GY - CH - 24, COL.green, 6); W1.text(c, L('S（位移向右）', 'S (displacement, right)'), cx + 180, GY - CH - 24, COL.green, 22, 'left');
    if (pos) { W1.arrow(c, fr + 12, GY - 66, fr + 142, GY - 66, COL.yellow, 8); W1.text(c, L('F（推力 20 N）', 'F (push 20 N)'), fr + 154, GY - 66, COL.yellow, 22, 'left'); }
    else { W1.arrow(c, fr + 78, GY - 14, fr - 16, GY - 14, COL.pink, 7); W1.text(c, L('f（摩擦力 4 N）', 'f (friction 4 N)'), fr + 88, GY - 18, COL.pink, 22, 'left'); }
    W1.cap(c, pos ? L('推力和位移同方向：能量灌進木箱，動能越來越大', 'Force along the motion: energy goes in, K grows')
      : L('摩擦力和位移反方向：動能被抽走，變成地面的熱', 'Friction opposes the motion: K is drained into heat'));
  };
})(window.W1);
