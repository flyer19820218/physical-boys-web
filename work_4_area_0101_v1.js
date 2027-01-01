/* ==================================================================
   work_4_area_0101_v1.js ｜ 分頁一「機械不省功」：March 推重物（左）＋ 功 ＝ F-S 圖的面積（右）
   純畫法：W4.area(c, s)；s = { F, S, prog 進度 0..1, alpha 淡入淡出, dNow 已推距離, wNow 已作的功, t 秒 }，都由 work_4.html 算好傳進來。
   ================================================================== */
(function (W4) {
  'use strict';
  const { COL, L } = W4;
  let off = null;                         /* 人和箱子先畫在暫存畫布，再整張淡入淡出，才不會透出骨架 */
  const layer = (w, h) => { if (!off) off = document.createElement('canvas'); off.width = w; off.height = h; return off.getContext('2d'); };

  W4.area = function (c, s) {
    const GY = 330, X0 = 162, PX = 36, CW = 100, CH = 146, travel = PX * s.S, bx = X0 + travel * s.prog;
    W4.text(c, L('功的黃金鐵律：施力 × 距離 = 功，機械只能換，不能省', 'Golden Rule: Work = Force × Distance. Trade, never save'), 24, 28, COL.white, 24, 'left');
    W4.text(c, L(`已推動 d = ${s.dNow.toFixed(1)} m`, `Moved d = ${s.dNow.toFixed(1)} m`), 24, 74, COL.yellow, 22, 'left');
    W4.text(c, `${L('已作功', 'Work so far')} W = F × d = ${s.F} × ${s.dNow.toFixed(1)} = ${Math.round(s.wNow)} J`, 24, 108, COL.green, 22, 'left');

    /* 地面與位移標尺（從箱子左緣量起） */
    W4.floor(c, GY, 20, 632);
    const ry = GY + 40; W4.dash(c, X0, ry, X0 + travel, ry, 'rgba(255,224,102,0.5)', 3);
    [X0, X0 + travel].forEach(x => { W4.dash(c, x, GY + 4, x, ry + 10, COL.yellow, 2, [5, 4]); });
    if (travel * s.prog > 4) W4.line(c, [[X0, ry], [bx, ry]], COL.yellow, 6);
    W4.text(c, `${L('位移', 'Distance')} S = ${s.S} m`, Math.max(X0 + 40, X0 + travel / 2), ry + 32, COL.yellow, 22);
    /* 起點留一個淡淡的外框，看得出走了多遠 */
    if (s.prog > 0.02) { c.save(); c.globalAlpha = 0.4 * s.alpha; c.setLineDash([7, 7]); c.strokeStyle = COL.white; c.lineWidth = 2; c.strokeRect(X0, GY - CH, CW, CH); c.restore(); }

    const g = s.alpha < 1 ? layer(660, 440) : c;
    W4.crate(g, bx, GY, CW, CH, 0, L('重物', 'Load'), COL.cyan);
    W4.Person.push(g, { face: bx, gy: GY, s: 0.56, d: travel * s.prog, t: s.t, strain: 0.35 + 0.65 * (s.F - 20) / 80 });
    /* 施力箭頭：長度跟著 F 走，畫在箱子上方 */
    const len = 60 + s.F * 0.56, ax = bx + CW / 2 - len / 2, ay = GY - CH - 20;
    W4.arrow(g, ax, ay, ax + len, ay, COL.coral, 8); W4.text(g, `F = ${s.F} N`, bx + CW / 2, ay - 26, COL.coral, 24);
    if (g !== c) { c.save(); c.globalAlpha = s.alpha; c.drawImage(off, 0, 0); c.restore(); }

    W4.divider(c, 652, 66, 410);

    /* 右：功＝面積，跟著箱子一起長出來 */
    const OX = 726, OY = 352, bw = 20 * s.S, bh = 1.7 * s.F, fw = bw * s.prog, work = s.F * s.S;
    W4.text(c, L('功 = 這塊面積', 'Work = this area'), 830, 74, COL.green, 24);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.16)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 1; i <= 10; i++) { c.moveTo(OX + i * 20, OY); c.lineTo(OX + i * 20, OY - 170); } for (let i = 1; i <= 5; i++) { c.moveTo(OX, OY - i * 34); c.lineTo(OX + 200, OY - i * 34); } c.stroke(); c.restore();
    W4.arrow(c, OX, OY, OX, 140, '#b9cac3', 3); W4.arrow(c, OX, OY, 946, OY, '#b9cac3', 3);
    W4.text(c, 'F (N)', OX, 118, '#b9cac3', 22); W4.text(c, 'S (m)', 948, OY + 28, '#b9cac3', 22, 'right');
    c.fillStyle = 'rgba(255,224,102,0.14)'; c.fillRect(OX, OY - bh, bw, bh);
    if (fw > 0.5) {
      c.save(); c.globalAlpha = s.alpha; c.fillStyle = COL.yellow; c.fillRect(OX, OY - bh, fw, bh);
      c.beginPath(); c.rect(OX, OY - bh, fw, bh); c.clip(); c.strokeStyle = 'rgba(17,38,31,0.22)'; c.lineWidth = 2; c.beginPath(); for (let i = -bh; i < fw; i += 13) { c.moveTo(OX + i, OY); c.lineTo(OX + i + bh, OY - bh); } c.stroke(); c.restore();
    }
    c.strokeStyle = COL.yellow; c.lineWidth = 3; c.strokeRect(OX, OY - bh, bw, bh);
    W4.text(c, `${s.F} N`, OX - 8, OY - bh, COL.coral, 22, 'right'); W4.text(c, `${s.S} m`, OX + Math.min(bw, 130), OY + 28, COL.cyan, 22);
    W4.text(c, `W = F × S = ${work} J`, 806, 412, COL.yellow, 24);
  };
})(window.W4);
