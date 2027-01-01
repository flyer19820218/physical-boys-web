/* work_3 分頁四：焦耳槳輪實驗（只畫一格）。重物下落 → 繩子轉動木捲筒 → 轉軸帶動多層槳葉攪水 → 溫度計上升。
   槳葉全部裝在筒底，任何水量都完全泡在水裡：水位是示意（100 g → 88 px、1000 g → 170 px，隨滑桿升降），
   最低水位扣掉攪拌時中央下降的 6 px，仍比最上層葉片高約 12 px。水面旋轉時中央略降、邊緣略升（體積不變），停止時回平。溫度數字、刻度規則與原本相同。 */
(function (W) {
  'use strict';
  const { C, TAU, ss } = W, FL = 298, PX = 92, SX = 404, RI = 112, BOT = 288, TX = 497;
  W.joule = function (c, o) {
    W.bg(c); const p = o.prog, sw = ss(p / .08) * (1 - ss((p - .93) / .07));
    /* 地板 */
    W.plank(c, 0, FL, 552, 7);
    /* 滑輪架 */
    W.line(c, [[34, FL], [34, 34]], C.woodD, 13); W.line(c, [[34, FL], [34, 34]], C.wood, 8); W.line(c, [[34, 66], [66, 40]], C.wood, 6); W.line(c, [[26, 38], [PX + 22, 38]], C.wood, 9);
    c.fillStyle = C.wood; W.rr(c, 14, FL - 9, 44, 9, 3); c.fill();
    /* 滑輪：輪緣右側掛重物，繩從上緣往右到捲筒 */
    const pr = 17, py = 56, wx = PX - pr, mh = 34 + o.mass * .42, wy = 88 + p * (FL - 88 - mh - 14), cy0 = py - pr;
    /* 落下距離尺 */
    const rt = 88 + 14 + mh, rx = 156; W.dash(c, wx, rt, rx + 10, rt, C.dim, 2); W.dash(c, wx + 44, FL - 2, rx + 10, FL - 2, C.dim, 2);
    W.arrow(c, rx, 200, rx, rt + 2, C.K, 3, 12); W.arrow(c, rx, 200, rx, FL - 3, C.K, 3, 12);
    c.save(); c.translate(rx + 22, (rt + FL) / 2); c.rotate(-Math.PI / 2); W.text(c, W.L('落下 ' + o.drop + ' m', 'drop ' + o.drop + ' m'), 0, 0, C.K); c.restore();
    /* 繩 */
    const dt = 56, dh = 30, cyD = dt + 5 + 18 * p, CORD = '#ffe9a0';
    W.line(c, [[PX, cy0], [SX - 4, cyD]], CORD, 3); W.line(c, [[wx, py], [wx, wy + 2]], CORD, 3);
    c.save(); c.translate(PX, py); c.rotate(-o.spin * 1.1); c.fillStyle = '#8397a0'; c.beginPath(); c.arc(0, 0, pr, 0, TAU); c.fill(); c.strokeStyle = '#dfe9ec'; c.lineWidth = 3; c.stroke();
    for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.fillStyle = C.bg; c.beginPath(); c.arc(9, 0, 3.4, 0, TAU); c.fill(); } c.restore();
    /* 繞過滑輪上緣的那一段繩（畫在輪子之後，兩段繩才接得起來） */
    c.save(); c.strokeStyle = CORD; c.lineWidth = 3; c.beginPath(); c.arc(PX, py, pr, Math.PI, Math.PI * 1.5); c.stroke(); c.restore();
    W.line(c, [[PX, 38], [PX, py]], C.steelD, 5); c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(PX, py, 3.5, 0, TAU); c.fill();
    /* 重物：鐵鉤＋砝碼 */
    c.strokeStyle = C.steel; c.lineWidth = 4; c.beginPath(); c.arc(wx, wy + 8, 6, 0, TAU); c.stroke();
    W.glow(c, wx, wy + 14 + mh / 2, 56, '255,128,64', .22);
    const g = c.createLinearGradient(wx - 38, 0, wx + 38, 0); g.addColorStop(0, '#c4592a'); g.addColorStop(.3, '#ffa06a'); g.addColorStop(1, '#b04e22'); c.fillStyle = g; W.rr(c, wx - 38, wy + 14, 76, mh, 7); c.fill(); c.strokeStyle = '#ffe3cf'; c.lineWidth = 2; c.stroke();
    c.save(); c.font = W.font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b0d05'; c.fillText(o.mass + ' kg', wx, wy + 15 + mh / 2); c.restore();

    /* ── 銅製量熱筒（剖面）── */
    const L0 = SX - RI, R0 = SX + RI, lvl = BOT - 88 - 82 * W.cl((o.water - 100) / 900), dip = 9 * sw;
    const surf = x => lvl - dip * (Math.pow((x - SX) / RI, 2) - .5) + sw * 1.2 * Math.sin(x * .11 + o.spin * 2.3);
    c.fillStyle = 'rgba(163,184,176,.07)'; c.fillRect(L0, 106, RI * 2, BOT - 106);
    const cool = [47, 134, 171], hot = [214, 104, 58], col = cool.map((v, i) => Math.round(v + (hot[i] - v) * o.wwarm)).join(',');
    const wg = c.createLinearGradient(0, lvl, 0, BOT); wg.addColorStop(0, 'rgba(' + col + ',.72)'); wg.addColorStop(1, 'rgba(' + col + ',.95)');
    c.beginPath(); c.moveTo(L0, BOT); for (let x = L0; x <= R0; x += 8) c.lineTo(x, surf(x)); c.lineTo(R0, surf(R0)); c.lineTo(R0, BOT); c.closePath(); c.fillStyle = wg; c.fill();
    c.save(); c.clip();                                       /* 水裡的流線：跟著槳葉同方向繞軸，越外圈越慢 */
    c.lineCap = 'round'; const flow = front => {
      for (let j = 0; j < 9; j++) {
        const y = BOT - 12 - j * 19; if (y < lvl - 6) break;
        for (let i = 0; i < 3; i++) {
          const r = [52, 78, 102][i], a = o.spin * [.8, .55, .36][i] + j * 1.7 + i * 2.1, md = Math.sin(a + .35); if ((md > 0) !== front) continue;
          c.strokeStyle = 'rgba(214,244,255,' + ((front ? .75 : .35) * sw).toFixed(3) + ')'; c.lineWidth = front ? 2.6 : 1.8; c.beginPath(); c.ellipse(SX, y, r, r * .13, 0, a, a + .7); c.stroke();
        }
      }
    }; flow(false); c.restore();
    /* 固定擋板（筒壁上） */
    c.fillStyle = '#a8683d'; for (let y = 124; y < BOT - 24; y += 44) { c.fillRect(L0, y, 24, 5); c.fillRect(R0 - 9, y, 9, 5); }
    /* 轉軸＋兩層槳葉；遠的先畫 */
    const tiers = [BOT - 9, BOT - 42], vane = (far) => tiers.forEach((ty, j) => {
      for (let i = 0; i < 4; i++) {
        const a = o.spin + i * TAU / 4 + j * .4, s = Math.sin(a), q = Math.cos(a); if ((s < 0) !== far) continue;
        const x1 = SX + 18 * q, y1 = ty + 18 * s * .13, x2 = SX + 64 * q, y2 = ty + 64 * s * .13, v = Math.round(150 + 60 * Math.abs(q) - (far ? 50 : 0));
        W.line(c, [[SX, ty - 10], [x1, y1 - 10]], far ? '#7d6a4a' : '#d8b878', 3);
        c.fillStyle = 'rgb(' + v + ',' + Math.round(v * .84) + ',' + Math.round(v * .55) + ')'; c.strokeStyle = '#3d2c17'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(x1, y1 - 20); c.lineTo(x2, y2 - 20); c.lineTo(x2, y2 - 1); c.lineTo(x1, y1 - 1); c.closePath(); c.fill(); c.stroke();
      }
    });
    vane(true); W.line(c, [[SX, 40], [SX, BOT - 6]], '#7e939b', 8); W.line(c, [[SX - 1.5, 40], [SX - 1.5, BOT - 6]], '#dfe9ec', 3); vane(false);
    c.save(); c.beginPath(); c.rect(L0, lvl - 12, RI * 2, BOT - lvl + 12); c.clip(); flow(true);
    c.fillStyle = 'rgba(' + col + ',.24)'; c.beginPath(); c.moveTo(L0, BOT); for (let x = L0; x <= R0; x += 8) c.lineTo(x, surf(x)); c.lineTo(R0, BOT); c.closePath(); c.fill();
    c.strokeStyle = '#bfeaff'; c.lineWidth = 3; c.beginPath(); for (let x = L0; x <= R0; x += 8) x === L0 ? c.moveTo(x, surf(x)) : c.lineTo(x, surf(x)); c.stroke(); c.restore();
    /* 插在水裡的溫度計 */
    c.strokeStyle = '#e8f3f5'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(TX, 72); c.lineTo(TX, BOT - 10); c.stroke(); c.strokeStyle = '#284a55'; c.lineWidth = 5; c.stroke();
    W.line(c, [[TX, BOT - 10], [TX, 210 - 80 * o.warm]], C.heat, 3); c.fillStyle = C.heat; c.beginPath(); c.arc(TX, BOT - 9, 6.5, 0, TAU); c.fill(); c.strokeStyle = '#e8f3f5'; c.lineWidth = 1.5; c.stroke();
    /* 筒壁、筒蓋 */
    W.line(c, [[L0 - 4, 108], [L0 - 4, BOT + 4], [R0 + 4, BOT + 4], [R0 + 4, 108]], '#8a4f2a', 10); W.line(c, [[L0 - 6, 108], [L0 - 6, BOT + 2]], '#e0a06c', 3);
    const lid = (a, b) => { const lg = c.createLinearGradient(0, 98, 0, 110); lg.addColorStop(0, '#e0a06c'); lg.addColorStop(1, '#8a4f2a'); c.fillStyle = lg; W.rr(c, a, 98, b - a, 11, 3); c.fill(); };
    lid(L0 - 14, SX - 9); lid(SX + 9, TX - 7); lid(TX + 7, R0 + 14);
    W.line(c, [[318, 94], [318, lvl + 8]], '#d6f4ff', 2); c.fillStyle = '#d6f4ff'; c.beginPath(); c.arc(318, lvl + 8, 4, 0, TAU); c.fill();
    W.text(c, W.L(o.water + ' g 水', o.water + ' g water'), 372, 80, '#d6f4ff', 22, 'right');
    /* 木捲筒：繩圈隨下落變少 */
    c.fillStyle = C.woodD; W.rr(c, SX - 26, dt - 8, 52, 8, 3); c.fill(); W.rr(c, SX - 26, dt + dh, 52, 8, 3); c.fill();
    const dg = c.createLinearGradient(SX - 20, 0, SX + 20, 0); dg.addColorStop(0, C.woodD); dg.addColorStop(.4, C.woodL); dg.addColorStop(1, C.woodD); c.fillStyle = dg; c.fillRect(SX - 20, dt, 40, dh);
    c.strokeStyle = 'rgba(40,22,10,.6)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = o.spin + i * TAU / 6; if (Math.sin(a) > 0) { c.beginPath(); c.moveTo(SX + 20 * Math.cos(a), dt); c.lineTo(SX + 20 * Math.cos(a), dt + dh); c.stroke(); } }
    c.lineCap = 'butt'; for (let y = cyD; y < dt + dh; y += 4) { c.strokeStyle = CORD; c.lineWidth = 3; c.beginPath(); c.moveTo(SX - 20, y); c.quadraticCurveTo(SX, y + 5, SX + 20, y); c.stroke(); }
    W.line(c, [[SX - 60, cyD + (cy0 - cyD) * 56 / (SX - 4 - PX)], [SX - 4, cyD + 1]], CORD, 3);

    /* ── 溫度計放大圖 ── */
    W.dash(c, TX + 7, 128, 562, 62, C.dim, 2, .8); W.dash(c, TX + 7, 214, 562, 282, C.dim, 2, .8);
    c.fillStyle = 'rgba(11,26,21,.92)'; W.rr(c, 562, 40, 188, 250, 14); c.fill(); c.strokeStyle = C.dim; c.lineWidth = 2; c.stroke();
    const tx = 598, t0 = 60, t1 = 236;
    c.fillStyle = '#16323a'; W.rr(c, tx - 11, t0 - 8, 22, t1 - t0 + 26, 11); c.fill(); c.strokeStyle = '#e8f3f5'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(tx, 258, 19, 0, TAU); c.fillStyle = '#16323a'; c.fill(); c.stroke();
    const ct = t1 - (t1 - t0) * o.warm; W.glow(c, tx, ct, 26, '255,90,95', .45); c.fillStyle = C.heat; c.beginPath(); c.arc(tx, 258, 14, 0, TAU); c.fill(); c.fillRect(tx - 5, ct, 10, 262 - ct);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(tx - 7, t0, 2.5, t1 - t0);
    for (let i = 0; i <= 4; i++) { const y = t1 - (t1 - t0) * i / 4; W.line(c, [[tx + 14, y], [tx + 26, y]], C.white, 3); W.text(c, (o.T0 + o.span * i / 4).toFixed(1) + '°', tx + 34, y, C.white, 22, 'left'); }
    W.text(c, (o.T0 + o.dT * p).toFixed(2) + ' °C', 686, 268, '#ff8d90', 26);
    W.text(c, W.L('焦耳熱功當量實驗 (1843)', "Joule's paddle experiment (1843)"), 748, 18, C.E, 22, 'right');
    /* 能量條：減少的重力位能＝水得到的熱能 */
    const x = 172, w = 470, y = 311, h = 24; W.text(c, W.L('重力位能 U', 'Potential U'), 160, 323, C.U, 22, 'right'); W.text(c, W.L('熱能', 'Heat'), 654, 323, '#ff8d90', 22, 'left');
    c.save(); W.rr(c, x, y, w, h, 12); c.clip(); c.fillStyle = C.U; c.fillRect(x, y, w, h); c.fillStyle = C.heat; c.fillRect(x + w * (1 - p), y, w * p, h); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, y, w, 7); if (p > 0 && p < 1) { c.fillStyle = '#fff'; c.fillRect(x + w * (1 - p) - 1.5, y, 3, h); } c.restore();
    c.strokeStyle = C.white; c.lineWidth = 2; W.rr(c, x, y, w, h, 12); c.stroke();
  };
})(window.W3);
