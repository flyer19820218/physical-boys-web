/* ==================================================================
   waves_5_front_1225_v1.js ｜ waves_5 分頁 1 子頁「波剛到，誰在動」
   5 步：1 波到才起跳　2 晚多久起跳　3 速度變化　4 加速度變化　5 指定時段判讀
   物理設定（全程固定）：六點各隔 10 cm、v＝20 cm/s、T＝2 s、λ＝40 cm；
   t＝0 波到點 1，第 n 點在 (n−1)×0.5 s 起跳，第一下都向上；波前右邊的繩子水平。
   畫面放慢播放，讀數 t 一律是物理時間。
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2, clamp01 = W5.clamp01;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;
  const VC = COL.green, AC = WH.C.violet;               /* 速度＝綠、加速度＝紫 */

  /* ── 物理 ── */
  const PER = 2, DT = 0.5;                              /* 週期、相鄰兩點的時間差（s） */
  const X1 = 128, DX = 90, XE = 608;                    /* 點 1 的位置、10 cm 的像素、繩子右端 */
  const px = n => X1 + (n - 1) * DX;
  const tn = n => (n - 1) * DT;
  const disp = (t, t0) => (t <= t0 ? 0 : Math.sin(TAU * (t - t0) / PER));   /* 位移 ÷ 振幅，向上為正 */

  function rope(c, t, yEq, A, x0, x1, dx, col, lw, dash) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(x0, yEq - A * disp(t, 0));
    for (let x = x0 + 2; x <= x1; x += 2) c.lineTo(x, yEq - A * disp(t, (x - x0) / dx * DT));
    c.stroke(); c.restore();
  }
  function hLine(c, x0, x1, y, a) {
    c.save(); c.strokeStyle = 'rgba(246,243,234,' + (a || 0.24) + ')'; c.setLineDash([5, 5]); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
  }
  function vLine(c, x, y0, y1, col, a, lw, dash) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = lw || 1.5; c.setLineDash(dash || [4, 5]);
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); c.restore();
  }
  function clock(c, t) { M3.P(c, 1, 't ＝ ' + t.toFixed(2) + ' s', 30, 94, COL.yellow, 22, 'left', true); }

  /* 整條繩＋六點＋波前（第 1、2 步共用） */
  const Y = 232, AMP = 52;
  function ropeScene(c, t) {
    clock(c, t);
    T(c, 1, L('波速 v ＝ 20 cm/s', 'v = 20 cm/s'), 540, 94, COL.teal, 20, 'right', false, 230);
    W5.arrow(c, 552, 94, 604, 94, COL.teal, 3.6, 13);
    hLine(c, X1, XE, Y);
    rope(c, t, Y, AMP, X1, XE, DX, COL.white, 3.6);
    WH.driver(c, X1, Y, Y - AMP * disp(t, 0), 66);
    for (let n = 2; n <= 6; n++) W5.ball(c, px(n), Y - AMP * disp(t, tn(n)), 8.5, t > tn(n) ? WH.C.red : COL.dim);
    for (let n = 1; n <= 6; n++) {
      const e = t - tn(n);
      if (e > 0 && e < 0.42) {                           /* 剛起跳：向上的綠箭頭 */
        const a = clamp01((0.42 - e) / 0.12), y = Y - AMP * disp(t, tn(n));
        M3.withA(c, a, () => W5.arrow(c, px(n) - 20, y + 4, px(n) - 20, y - 40, COL.green, 4, 13));
      }
    }
    const xf = X1 + t / DT * DX;
    if (xf < XE) {
      vLine(c, xf, 156, 298, COL.yellow, 0.95, 2.6, [7, 5]);
      T(c, 1, L('波前', 'Front'), Math.min(xf, 584), 140, COL.yellow, 20, 'center', false, 90);
    }
    for (let n = 1; n <= 6; n++) T(c, 1, String(n), px(n), 316, t > tn(n) ? COL.yellow : COL.white, 24, 'center', true);
  }

  /* ═══════════ 第 1 步：波前到了，那一點才開始向上 ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    const t = Math.max(0, (s.u - 0.9) * 0.32);
    ropeScene(c, t);
    for (let n = 1; n <= 6; n++) {
      const e = t - tn(n);
      if (e <= 0) T(c, 1, L('靜止', 'At rest'), px(n), 352, COL.dim, 20, 'center', false, 86);
      else if (e < DT) T(c, 1, L('向上 ↑', 'Up ↑'), px(n), 352, COL.green, 20, 'center', false, 86);
      else T(c, 1, L('在動', 'Moving'), px(n), 352, COL.white, 20, 'center', false, 86);
    }
    for (let n = 1; n <= 5; n++) WH.dimH(c, px(n) + 2, px(n + 1) - 2, 392, null, COL.teal);
    T(c, 1, L('相鄰兩點都隔 10 cm', 'Neighbours are 10 cm apart'), 353, 420, COL.teal, 20, 'center', false, 400);
    const k = Math.min(6, Math.floor(t / DT + 1e-6) + 1);
    P(c, 1, L('波前到點 ' + k + '，點 ' + k + ' 開始向上', 'Front reaches point ' + k + ': it starts up'), 319, 478, COL.green, 22, 560);

    WH.titles(c, s.u, [
      [-1, 4.4, L('橫波往右傳，繩上六點原本都靜止。誰會先動？', 'A wave travels right along a rope at rest. Which point moves first?')],
      [4.6, 99, L('波前到哪一點，那一點才開始向上；右邊的繩子還是平的', 'A point starts up only when the front arrives; the rope ahead stays flat'), COL.yellow]
    ]);
    const x = PAN.pcx;
    T(c, 1, L('波到了，點才會動', 'No wave yet, no motion'), x, 98, COL.yellow, 22);
    T(c, fin(s, 1, 0.8, 0.5), L('波前左邊', 'Left of the front'), x, 160, COL.green, 22);
    T(c, fin(s, 1, 0.8, 0.5), L('已經起跳，上下振動', 'already moving up/down'), x, 196, COL.white, 20);
    T(c, fin(s, 1, 2.6, 0.5), L('波前右邊', 'Right of the front'), x, 260, COL.dim, 22);
    T(c, fin(s, 1, 2.6, 0.5), L('還沒動，繩子水平', 'at rest, rope is flat'), x, 296, COL.white, 20);
    T(c, fin(s, 1, 4.8, 0.5), L('點只上下動，不往右跑', 'Points never drift right'), x, 360, COL.teal, 20);
    P(c, fin(s, 1, 6.4, 0.5), L('先找波前在哪裡', 'First, find the front'), x, 430, COL.green, 22);
  }

  /* ═══════════ 第 2 步：晚 x ÷ v 起跳 ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    const t = Math.max(0, (s.u - 0.6) * 0.36);
    ropeScene(c, t);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.22)'; c.lineWidth = 1.4;
    [334, 370, 406].forEach(y => { c.beginPath(); c.moveTo(28, y); c.lineTo(610, y); c.stroke(); }); c.restore();
    T(c, 1, 'x (cm)', 28, 353, COL.teal, 20, 'left', false, 78);
    T(c, 1, L('晚 (s)', 'Lag (s)'), 28, 389, COL.yellow, 20, 'left', false, 78);
    T(c, 1, L('第一下', '1st'), 28, 425, COL.green, 20, 'left', false, 78);
    for (let n = 1; n <= 6; n++) {
      const a = clamp01((t - tn(n)) / 0.08);
      T(c, 1, String((n - 1) * 10), px(n), 353, COL.white, 20, 'center', true);
      T(c, a, tn(n) === 0 ? '0' : tn(n).toFixed(1), px(n), 389, COL.yellow, 22, 'center', true);
      T(c, a, '↑', px(n), 425, COL.green, 22, 'center');
    }
    const a1 = fin(s, 2, 3.4, 0.5), a2 = fin(s, 2, 8, 0.5);
    WH.dimH(c, px(1), px(2) - 3, 452, null, COL.teal, 20, a1);
    E(c, a1, [L('隔', ''), { f: ['λ', '4'] }, L('晚', '→'), { f: ['T', '4'] }], (px(1) + px(2)) / 2, 487, COL.teal, 23.5, { maxW: 180 });
    WH.dimH(c, px(2) + 3, px(6), 452, null, COL.coral, 20, a2);
    T(c, a2, L('隔一個 λ，晚一個 T ＝ 2 s', 'One λ apart → one T (2 s) later'), 412, 487, COL.coral, 20, 'center', false, 370);

    WH.titles(c, s.u, [
      [-1, 5, L('波走到那一點要花時間，所以越遠的點越晚起跳', 'The wave needs time to get there, so farther points start later')],
      [5.2, 99, L('每遠 10 cm 就晚 0.5 s；不管多晚，第一下都跟波源一樣向上', 'Every 10 cm adds 0.5 s; each first move is up, just like the source'), COL.yellow]
    ]);
    const x = PAN.pcx;
    T(c, 1, L('比點 1 晚多久？', 'How much later?'), x, 98, COL.yellow, 22);
    E(c, fin(s, 2, 0.6, 0.5), [L('晚的時間 ＝ ', 'lag = '), { f: ['x', 'v'] }], x, 160, COL.yellow, 24, { pill: true });
    T(c, fin(s, 2, 2.4, 0.5), L('例：點 3 離點 1 有 20 cm', 'Point 3: 20 cm away'), x, 228, COL.white, 20);
    E(c, fin(s, 2, 2.9, 0.5), [{ f: ['20 cm', '20 cm/s'] }, ' = 1.0 s'], x, 276, COL.white, 24);
    E(c, fin(s, 2, 4.4, 0.5), [L('相距 10 cm ＝ ', 'x: 10 cm = '), { f: ['λ', '4'] }], x, 342, COL.teal, 23.5);
    E(c, fin(s, 2, 4.9, 0.5), [L('晚 0.5 s ＝ ', 'lag: 0.5 s = '), { f: ['T', '4'] }], x, 402, COL.teal, 23.5);
    P(c, fin(s, 2, 6.2, 0.5), L('第一下都向上', 'First move: always up'), x, 470, COL.green, 22);
  }

  /* ═══════════ 第 3、4 步共用：放大看點 1 ＋ y–t 圖 ═══════════ */
  const GY = 290, GA = 98, BX = 130, GX = 332, PS = 127;     /* 平衡位置、振幅、點 1 的 x、圖的原點、每秒像素 */
  /* 0～T/4 放慢、在最高點停一下，再走完一個週期 */
  const clk = u => 0.5 * W5.seg(u, 0.8, 4.2) + 1.5 * W5.seg(u, 5.2, 10.4);
  const quarter = t => Math.max(0, Math.min(3, Math.floor(t / DT - 1e-6)));   /* 停在最高點時仍算前一段 */

  function tipArrow(c, x, y, val, len, name, col) {        /* val：-1～1，向上為正 */
    const d = -val * len;
    if (Math.abs(val) < 0.06) return false;
    const hd = Math.min(14, Math.abs(d) * 0.8);
    W5.arrow(c, x, y, x, y + d, col, 5, hd);
    T(c, 1, name, x, y + d + (d < 0 ? -16 : 17), col, 24, 'center', true);
    return true;
  }
  function onePoint(c, t, withA) {
    const y = disp(t, 0), v = Math.cos(TAU * t / PER), yb = GY - GA * y, q = t / DT;
    clock(c, t);
    T(c, 1, L('點 1 的 y–t 圖', 'y–t graph of point 1'), 466, 94, COL.coral, 20, 'center', false, 260);
    /* 0～T/4 底色 */
    c.save(); c.fillStyle = 'rgba(255,224,102,0.12)'; c.fillRect(GX, GY - GA - 26, PS * DT, 2 * GA + 52); c.restore();
    hLine(c, BX, GX + PS * PER, GY - GA, 0.2); hLine(c, BX, 612, GY, 0.3); hLine(c, BX, GX + PS * PER, GY + GA, 0.2);
    T(c, 1, L('最高點', 'Highest'), 262, GY - GA - 17, COL.dim, 20, 'center', false, 100);
    T(c, 1, L('最低點', 'Lowest'), 262, GY + GA + 18, COL.dim, 20, 'center', false, 100);
    /* 放大的繩子（只畫點 1 附近） */
    rope(c, t, GY, GA, BX, 216, 90, 'rgba(246,243,234,0.62)', 3.4);
    T(c, 1, L('平衡點', 'Middle'), 276, GY, COL.white, 20, 'center', false, 84);
    /* 圖 */
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(GX, GY + GA + 26); c.lineTo(GX, GY - GA - 30); c.moveTo(GX, GY); c.lineTo(606, GY); c.stroke(); c.restore();
    T(c, 1, 'y', GX - 14, GY - GA - 28, COL.dim, 20, 'center', true);
    T(c, 1, 't', 606, GY - 18, COL.dim, 20, 'center', true);
    [['T', '4'], ['T', '2'], ['3T', '4'], null].forEach((f, i) => {
      const gx = GX + PS * DT * (i + 1);
      vLine(c, gx, GY - GA - 10, GY + GA + 24, COL.white, 0.2);
      E(c, 1, f ? [{ f }] : ['T'], gx, 441, Math.abs(q - i - 1) < 0.06 ? COL.yellow : COL.white, 23.5);
    });
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3.6; c.beginPath(); c.moveTo(GX, GY);
    for (let k = 0.01; k <= t; k += 0.01) c.lineTo(GX + k * PS, GY - GA * disp(k, 0));
    c.lineTo(GX + t * PS, yb); c.stroke(); c.restore();
    vLineH(c, BX + 14, GX + t * PS, yb);
    W5.ball(c, GX + t * PS, yb, 7.5, WH.C.red);
    /* 點 1 */
    WH.driver(c, BX, GY, yb, GA + 16);
    if (!tipArrow(c, 92, yb, v, 88, 'v', VC)) T(c, 1, 'v＝0', 86, yb + (y > 0 ? -20 : 20), VC, 22, 'center', true);
    if (withA && !tipArrow(c, 54, yb, -y, 88, 'a', AC)) T(c, 1, 'a＝0', 52, yb + 2, AC, 22, 'center', true);
  }
  function vLineH(c, x0, x1, y) {
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.55)'; c.lineWidth = 1.8; c.setLineDash([4, 5]);
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
  }

  function step3(c, s) {
    WH.panels(c, true);
    const t = clk(s.u), q = quarter(t);
    onePoint(c, t, false);
    const top = Math.abs(t - 0.5) < 0.02, end = t > 1.98;
    P(c, 1, top ? L('最高點：速度瞬間為零', 'Highest point: velocity is zero for an instant')
      : end ? L('回到平衡點：又是最快', 'Back at the middle: fastest again')
      : [L('向上，越來越慢', 'Moving up, slowing down'), L('向下，越來越快', 'Moving down, speeding up'),
        L('向下，越來越慢', 'Moving down, slowing down'), L('向上，越來越快', 'Moving up, speeding up')][q], 319, 493, VC, 22, 580);

    WH.titles(c, s.u, [
      [-1, 5, L('只盯點 1：一起跳就最快，往上越來越慢，到最高點瞬間停住', 'Watch point 1: fastest at the start, slowing as it rises, zero at the top')],
      [5.2, 99, L('經過平衡點最快，到最高點、最低點速度瞬間為零', 'Fastest through the middle; zero for an instant at the top and bottom'), COL.yellow]
    ]);
    const x = PAN.pcx;
    T(c, 1, L('點 1 的速度（綠箭頭）', 'Velocity (green arrow)'), x, 96, VC, 22);
    const rows = [
      [['0～', { f: ['T', '4'] }], L('↑ 越來越慢', '↑ slowing')],
      [[{ f: ['T', '4'] }, '～', { f: ['T', '2'] }], L('↓ 越來越快', '↓ speeding up')],
      [[{ f: ['T', '2'] }, '～', { f: ['3T', '4'] }], L('↓ 越來越慢', '↓ slowing')],
      [[{ f: ['3T', '4'] }, '～T'], L('↑ 越來越快', '↑ speeding up')]
    ];
    rows.forEach((r, i) => {
      const y = 152 + i * 62, on = i === q, a = i <= q ? 1 : 0.35;
      if (on) { c.save(); c.fillStyle = 'rgba(51,204,153,0.16)'; W5.rr(c, 646, y - 29, 288, 58, 10); c.fill(); c.strokeStyle = VC; c.lineWidth = 1.8; c.stroke(); c.restore(); }
      E(c, a, r[0], 658, y, on ? COL.yellow : COL.white, 23.5, { align: 'left', maxW: 130 });
      T(c, a, r[1], 786, y, on ? VC : COL.white, 20, 'left', false, 144);
    });
    P(c, fin(s, 3, 1, 0.5), L('平衡點：最快', 'Middle: fastest'), x, 418, COL.green, 22);
    P(c, fin(s, 3, 4.2, 0.5), L('端點：瞬間為零', 'Ends: zero'), x, 472, COL.yellow, 22);
  }

  /* ═══════════ 第 4 步：加速度永遠指向平衡點 ═══════════ */
  function gauge(c, y, name, val, col) {
    T(c, 1, name, 652, y, col, 20, 'left', false, 92);
    c.save(); c.fillStyle = 'rgba(163,184,176,0.18)'; W5.rr(c, 752, y - 10, 178, 20, 6); c.fill();
    if (val > 0.02) { c.fillStyle = col; W5.rr(c, 752, y - 10, 178 * val, 20, 6); c.fill(); }
    c.restore();
  }
  function step4(c, s) {
    WH.panels(c, true);
    const t = clk(s.u), y = disp(t, 0), v = Math.cos(TAU * t / PER);
    onePoint(c, t, true);
    P(c, 1, Math.abs(y) < 0.06 ? L('在平衡點：加速度為零，速率最大', 'At the middle: a is zero, speed is greatest')
      : Math.abs(v) < 0.06 ? L('在端點：加速度最大，速度為零', 'At an end: a is greatest, velocity is zero')
      : y > 0 ? L('在平衡點上方：加速度向下', 'Above the middle: a points down') : L('在平衡點下方：加速度向上', 'Below the middle: a points up'), 319, 493, AC, 22, 580);

    WH.titles(c, s.u, [
      [-1, 5, L('加上紫色加速度箭頭：點 1 越往上，箭頭越長，而且指向下', 'Add acceleration (purple): as point 1 rises, it grows and points down')],
      [5.2, 99, L('加速度永遠指向平衡點，離平衡點越遠越大', 'Acceleration always points to the middle and grows with distance'), COL.yellow]
    ]);
    const x = PAN.pcx;
    T(c, 1, L('點 1 的加速度（紫箭頭）', 'Acceleration (purple)'), x, 96, AC, 22);
    T(c, fin(s, 4, 0.8, 0.5), L('永遠指向平衡點', 'Always toward the middle'), x, 142, COL.white, 20);
    T(c, fin(s, 4, 1.6, 0.5), L('離平衡點越遠，越大', 'Farther away, larger'), x, 178, COL.white, 20);
    gauge(c, 234, L('速率', 'Speed'), Math.abs(v), VC);
    gauge(c, 276, L('加速度', 'Accel.'), Math.abs(y), AC);
    const a = fin(s, 4, 2.8, 0.5);
    E(c, a, [L('在 0～', 'From 0 to '), { f: ['T', '4'] }, L(' 這段', '')], x, 344, COL.yellow, 23.5);
    T(c, a, L('速率變小', 'Speed decreases'), x, 394, VC, 22);
    T(c, a, L('加速度變大', 'Acceleration increases'), x, 430, AC, 22);
    P(c, fin(s, 4, 5.6, 0.5), L('一個最大時，另一個是零', 'One peaks, other is zero'), x, 482, COL.green, 20, 296);
  }

  /* ═══════════ 第 5 步：2.0～2.5 s，誰怎麼動 ═══════════ */
  const CYC = 3.2;                                          /* 每輪：停 0.4 → 慢動作 2.2 → 停 0.6，再跳回起點 */
  function step5(c, s) {
    WH.panels(c, true);
    const k = Math.min(4, Math.floor(s.u / CYC)), uu = s.u - k * CYC;
    const t = 2 + 0.5 * W5.seg(uu, 0.4, 2.6);
    const foc = [0, 1, 3, 4, 6][k], y0 = 204, A = 44;
    clock(c, t);
    P(c, 1, L('時段 2.0～2.5 s（不含端點）', '2.0 s < t < 2.5 s'), 440, 94, COL.yellow, 20, 350);
    c.save(); c.fillStyle = 'rgba(255,224,102,0.05)'; W5.rr(c, 28, 122, 584, 182, 12); c.fill();
    c.strokeStyle = COL.yellow; c.lineWidth = 2.4; c.stroke(); c.restore();
    hLine(c, X1, XE - 4, y0);
    for (let i = 0; i <= 10; i++) if (2 + i * 0.05 <= t + 1e-6) rope(c, 2 + i * 0.05, y0, A, X1, XE - 4, DX, 'rgba(77,210,255,0.17)', 2);
    rope(c, 2, y0, A, X1, XE - 4, DX, 'rgba(163,184,176,0.85)', 2.2, [6, 5]);
    rope(c, t, y0, A, X1, XE - 4, DX, COL.white, 3.8);
    T(c, 1, L('虛線：', 'Dashed:'), 38, 236, COL.dim, 20, 'left', false, 80);
    T(c, 1, '2.0 s', 38, 262, COL.dim, 20, 'left', false, 80);
    const DIR = { 1: 1, 3: -1, 4: -1, 6: 0 };
    for (let n = 1; n <= 6; n++) {
      const x = px(n), y = y0 - A * disp(t, tn(n)), key = n in DIR, on = n === foc;
      if (on) { W5.glow(c, x, y, 30, COL.yellow, 0.5); }
      W5.ball(c, x, y, key ? 9 : 6, key ? (n === 6 ? COL.dim : WH.C.red) : '#7b998f');
      if (on) { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.stroke(); c.restore(); }
      if (key && DIR[n] && t > 2 && t < 2.5 && (on || foc === 0)) { const d = -DIR[n]; W5.arrow(c, x + 24, y - d * 16, x + 24, y + d * 20, VC, 4.4, 13); }
      T(c, 1, String(n), x, 284, on ? COL.yellow : key ? COL.white : COL.dim, 24, 'center', true);
    }
    /* 判讀表 */
    const cx = [54, 134, 254, 336];
    T(c, 1, L('點', 'Pt'), cx[0], 326, COL.dim, 20); T(c, 1, L('起跳', 'Starts'), cx[1], 326, COL.dim, 20);
    T(c, 1, L('已動多久', 'Moving for'), cx[2], 326, COL.dim, 20); T(c, 1, L('這段時間怎麼動', 'What it does'), cx[3], 326, COL.dim, 20, 'left');
    const rows = [
      [1, '0 s', '2.0～2.5 s', L('往上，離開平衡點', 'up, leaving the middle')],
      [3, '1.0 s', '1.0～1.5 s', L('在平衡點下方，往下', 'below the middle, down')],
      [4, '1.5 s', '0.5～1.0 s', L('從最高點往下回', 'from the top, back down')],
      [6, '2.5 s', L('還沒動', 'not yet'), L('仍然靜止', 'still at rest')]
    ];
    rows.forEach((r, i) => {
      const y = 364 + i * 42, on = r[0] === foc, a = clamp01((s.u - (i + 1) * CYC) / 0.4);
      if (on) { c.save(); c.fillStyle = 'rgba(255,224,102,0.13)'; W5.rr(c, 28, y - 20, 584, 40, 8); c.fill(); c.restore(); }
      T(c, 1, String(r[0]), cx[0], y, on ? COL.yellow : COL.white, 24, 'center', true);
      T(c, a, r[1], cx[1], y, COL.white, 20);
      T(c, a, r[2], cx[2], y, COL.teal, 20, 'center', false, 120);
      T(c, a, r[3], cx[3], y, r[0] === 6 ? COL.dim : VC, 21, 'left', false, 272);
    });

    WH.titles(c, s.u, [
      [-1, CYC, L('題目問「2.0～2.5 s 之間」：看這段時間繩子怎麼變', 'Between 2.0 s and 2.5 s: watch how the rope changes')],
      [CYC + 0.1, 4 * CYC, L('每一點都先算「已經動了多久」，再對照起跳後的 y–t 圖', 'For each point, find how long it has moved, then read the y–t graph'), COL.yellow],
      [4 * CYC + 0.1, 99, L('點 6 要到 2.5 s 波才傳到，所以這段時間完全沒動', 'The wave reaches point 6 only at 2.5 s, so it stays still throughout'), COL.yellow]
    ]);

    /* 右欄：方法＋對照圖 */
    const x = PAN.pcx;
    T(c, 1, L('判讀三步', 'Three steps'), x, 94, COL.yellow, 22);
    T(c, 1, L('① 先算這一點何時起跳', '① When does it start?'), 654, 136, COL.white, 20, 'left');
    T(c, 1, L('② 時刻減起跳＝已動多久', '② Time − start = moved'), 654, 174, COL.teal, 20, 'left');
    T(c, 1, L('③ 對照下圖，看位置方向', '③ Read the graph below'), 654, 212, VC, 20, 'left');
    const gx = 662, g = 100, gy = 324, ga = 44;
    T(c, 1, L('起跳後的 y–t 圖', 'y–t after the start'), x, 254, COL.coral, 20);
    const e0 = foc && foc !== 6 ? 2 - tn(foc) : -1;
    if (e0 >= 0) {
      c.save(); c.fillStyle = 'rgba(255,224,102,0.2)'; c.fillRect(gx + e0 * g, gy - ga - 8, 0.5 * g, 2 * ga + 16); c.restore();
    }
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(gx, gy - ga - 10); c.lineTo(gx, gy + ga + 10); c.moveTo(gx, gy); c.lineTo(928, gy); c.stroke();
    c.lineWidth = 3; c.strokeStyle = COL.coral; c.beginPath();
    for (let q = 0; q <= 2.5001; q += 0.02) { const X = gx + q * g, Yy = gy - ga * Math.sin(TAU * q / PER); if (q === 0) c.moveTo(X, Yy); else c.lineTo(X, Yy); }
    c.stroke();
    if (e0 >= 0) {
      c.lineWidth = 6; c.strokeStyle = COL.yellow; c.beginPath();
      for (let q = 0; q <= 0.5001; q += 0.02) { const X = gx + (e0 + q) * g, Yy = gy - ga * Math.sin(TAU * (e0 + q) / PER); if (q === 0) c.moveTo(X, Yy); else c.lineTo(X, Yy); }
      c.stroke();
    }
    c.restore();
    if (foc) { const q = Math.max(0, t - tn(foc)); W5.ball(c, gx + q * g, gy - ga * disp(q, 0), 8, foc === 6 ? COL.dim : WH.C.red); }
    ['0', '0.5', '1.0', '1.5', '2.0', '2.5'].forEach((lb, i) => T(c, 1, lb, gx + i * 0.5 * g, 394, COL.white, 20, 'center', true));
    T(c, 1, L('已動多久 (s)', 'Time moving (s)'), x, 424, COL.dim, 20);
    const msg = {
      0: [L('四個點一個一個判', 'Check them one by one'), COL.white],
      1: [L('點 1：剛過一個週期', 'Point 1: just past one T'), COL.green],
      3: [L('點 3：半週期後，往下', 'Point 3: past half T, down'), COL.green],
      4: [L('點 4：過了最高點', 'Point 4: past the top'), COL.green],
      6: [L('點 6：還沒起跳', 'Point 6: not started'), COL.yellow]
    }[foc];
    P(c, 1, msg[0], x, 480, msg[1], 21, 300);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wfront', {
    canvas: 'cvs-wfront',
    steps: [9.5, 12, 12, 12, 16],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
