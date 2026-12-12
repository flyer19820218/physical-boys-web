/* ==================================================================
   waves_2_sound_1212_v1.js ｜ waves_2 分頁 3「太空船爆炸，為什麼聽不到轟隆聲？」（聲音是縱波，要靠介質傳）
   5 步：1 喇叭推擠空氣　2 疏部與密部　3 分子留在原地　4 抽走空氣　5 外太空
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   位移一律用 WV.wave（λ＝240 px、T＝2 s、v＝120 px/s），往右為正；示意圖，不標尺度。
   空氣（第 1～3 步）：紙盆前緣 XC＝150；分子 5 排、排距 26 px、行距 18 px（x 164～938，略錯落 ±2.5 px／±4 px）。
     A＝13 px：A·2π/λ＝0.34 < 1，相鄰分子不會互相穿過（最近 18×0.66−錯落 ≈ 7 px，分子半徑 5）。
     波的時間 tw：第 1 步 u−2.6（前 2.6 秒喇叭靜止）；第 2 步 5.9＋u，u＝3.6（tw＝9.5）起定格；第 3 步 9.5＋u 接著播。
     tw＝9.5：密部中心離紙盆 d＝λ(tw/T − m)＝180、420、660 → x＝330、570、810；疏部 d＝60、300、540、780 → x＝210、450、690、930。
   鐘罩（第 4 步）：紙盆 XC4＝168、A＝13 px（隨罩內空氣量一起變小）；分子 u＝2～8 秒一顆一顆被抽走（留 5 顆）。
   外太空（第 5 步）：u＝1.2 爆炸；光環以 900 px/s 擴張（示意「光傳得很快、不需要介質」）。
   波源（2026-12-11 老師：不畫人、不畫手）：喇叭。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, hash = W5.hash, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [8.5, 9.5, 10.5, 11, 10];
  const LAM = WV.LAMBDA, PER = WV.PERIOD, V = WV.SPEED;
  const T1_START = 2.6, T2_BASE = STEPS[0] - T1_START, FREEZE = 9.5, U_FREEZE = FREEZE - T2_BASE;
  const C_GO = WV.C.go, C_VIB = WV.C.vib, C_D = WV.C.dense, C_R = WV.C.rare, C_LAM = COL.green;
  const MOL = '#e9e4d6';

  /* ── 空氣場景（第 1～3 步） ── */
  const XC = 150, AY = 300, SPK_S = 1.7, SPK_X = XC - 16 * SPK_S;
  const ROWS = 5, GAP = 26, DX = 18, MX0 = XC + 14, NCOL = 44, MR = 5;
  const A1 = 13;
  const STAND_Y = 432;
  const W1 = { A: A1, x0: XC, start: 0 };
  const MOLS = [];
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < NCOL; i++) {
    MOLS.push({ r, i, xr: MX0 + i * DX + (hash(i * 31 + r * 7 + 3) - 0.5) * 5, yr: AY + (r - (ROWS - 1) / 2) * GAP + (hash(i * 17 + r * 53 + 9) - 0.5) * 8 });
  }
  const TRK = MOLS.find(m => m.r === 2 && m.i === 19);           /* 被追蹤的分子（原位約 x＝506） */
  const disp = (x, tw, o) => (x < o.x0 ? 0 : WV.wave(x, tw, o));
  /* 正規化應變：−1＝最密、+1＝最疏 */
  const en = (x, tw, o) => (x >= o.x0 && WV.reached(x, tw, o) ? -Math.cos(TAU * ((tw - o.start) / PER - (x - o.x0) / LAM)) : 0);
  function centers(tw, src, x1, rare) {
    const out = []; if (tw <= 0) return out;
    for (let m = -2; m < 40; m++) { const d = LAM * (tw / PER - m - (rare ? 0.5 : 0)); if (d > 0 && d < tw * V - 30 && src + d < x1) out.push(src + d); }
    return out;
  }

  /* 疏密底色（淡）：一段一段畫在變形後的位置 */
  function band(c, a, x0, x1, y, h, tw, o) {
    M3.withA(c, a, () => {
      for (let xr = x0; xr < x1; xr += 4) {
        const e = en(xr + 2, tw, o); if (Math.abs(e) < 0.2) continue;
        const xa = xr + disp(xr, tw, o), xb = xr + 4 + disp(xr + 4, tw, o);
        c.fillStyle = W5.rgba(e < 0 ? C_D : C_R, (e < 0 ? 0.13 : 0.08) * Math.abs(e));
        c.fillRect(xa, y - h / 2, xb - xa + 0.6, h);
      }
    });
  }
  /* 一顆分子：密部珊瑚光暈、疏部黃色光暈 */
  function mol(c, x, y, e, haloA, a) {
    M3.withA(c, a, () => {
      if (haloA > 0.02) {
        if (e < -0.3) W5.glow(c, x, y, 15, C_D, 0.6 * haloA * (-e - 0.3) / 0.7);
        else if (e > 0.3) W5.glow(c, x, y, 14, C_R, 0.26 * haloA * (e - 0.3) / 0.7);
      }
      W5.ball(c, x, y, MR, MOL);
    });
  }
  /* 喇叭＋支架 */
  function speaker(c, x, y, s, D, standY) {
    c.save(); c.fillStyle = '#2c383e'; c.strokeStyle = '#6f828c'; c.lineWidth = 2;
    const px = x - 29 * s;
    W5.rr(c, px - 9, y + 44 * s - 6, 18, standY - y - 44 * s + 6, 4); c.fill(); c.stroke();
    W5.rr(c, px - 40, standY - 12, 80, 14, 5); c.fill(); c.stroke(); c.restore();
    WV.speaker(c, x, y, { s, d: D / s });
  }
  function airScene(c, tw, o) {
    o = o || {};
    band(c, o.bandA == null ? 1 : o.bandA, MX0 - 8, 946, AY, ROWS * GAP + 18, tw, W1);
    const D = disp(XC, tw, W1);
    speaker(c, SPK_X, AY, SPK_S, D, STAND_Y);
    const haloA = o.haloA == null ? 1 : o.haloA;
    MOLS.forEach(m => {
      if (o.track && m === TRK) return;
      mol(c, m.xr + disp(m.xr, tw, W1), m.yr, en(m.xr, tw, W1), haloA, o.molA == null ? 1 : o.molA);
    });
    return D;
  }

  /* ── 共用：標題、右上計數膠囊、耳朵、聲音大小條 ── */
  function title(c, s, zh, en_) { P(c, 0.3 + 0.7 * s.k, L(zh, en_), 480, 40, COL.white, 26); }
  function counter(c, str, col, flash) {
    if (flash > 0.02) W5.glow(c, 860, 92, 90, col || C_VIB, 0.35 * flash);
    P(c, 1, str, 944, 92, col || C_VIB, 24, 'right');
  }
  /* 耳朵（原創簡圖，面向左；x,y 中心，s 倍率） */
  function ear(c, x, y, s, glowA) {
    if (glowA > 0.02) W5.glow(c, x - 10 * s, y, 70 * s, COL.yellow, 0.4 * glowA);
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    /* 外耳輪 */
    c.beginPath();
    c.moveTo(14, -40);
    c.bezierCurveTo(-18, -46, -36, -22, -32, 2);
    c.bezierCurveTo(-29, 20, -18, 24, -16, 34);
    c.bezierCurveTo(-14, 46, 2, 50, 8, 40);
    c.bezierCurveTo(14, 30, 22, 20, 24, 4);
    c.bezierCurveTo(26, -10, 30, -34, 14, -40);
    c.closePath();
    const g = c.createLinearGradient(-32, -40, 24, 40); g.addColorStop(0, '#f3c9a4'); g.addColorStop(1, '#c98f6b');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#f6f3ea'; c.lineWidth = 2.5; c.stroke();
    /* 內耳輪與耳道 */
    c.beginPath(); c.moveTo(6, -28); c.bezierCurveTo(-14, -30, -22, -12, -18, 2); c.bezierCurveTo(-15, 12, -6, 14, -6, 24);
    c.strokeStyle = '#8a5a40'; c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.arc(-4, 2, 6, 0, TAU); c.fillStyle = '#5b3828'; c.fill();
    c.restore();
  }
  /* 耳朵左邊進來的聲音弧線（強度 lv） */
  function soundArcs(c, x, y, lv, t) {
    if (lv <= 0.02) return;
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.9 + k / 3) % 1, r = 20 + 34 * ph;
      M3.withA(c, lv * (1 - ph), () => {
        c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3.5; c.lineCap = 'round';
        c.beginPath(); c.arc(x - 70, y, 40 + r, -0.5, 0.5); c.stroke(); c.restore();
      });
    }
  }
  /* 聲音大小條 */
  const BAR = { x: 720, y: 404, w: 210, h: 28 };
  function soundBar(c, lv, a) {
    T(c, a, L('聲音大小', 'Loudness'), BAR.x, BAR.y - 26, COL.white, 22, 'left');
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, 8); c.fillStyle = 'rgba(11,26,21,0.85)'; c.fill();
      if (lv > 0.005) {
        const g = c.createLinearGradient(BAR.x, 0, BAR.x + BAR.w, 0); g.addColorStop(0, '#33cc99'); g.addColorStop(1, COL.yellow);
        W5.rr(c, BAR.x + 3, BAR.y + 3, Math.max(8, (BAR.w - 6) * lv), BAR.h - 6, 6); c.fillStyle = g; c.fill();
      }
      W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, 8); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2; c.stroke();
      c.restore();
    });
    T(c, a * clamp01((0.03 - lv) / 0.03), L('聽不到', 'Silent'), BAR.x + BAR.w / 2, BAR.y + BAR.h + 26, COL.coral, 24);
  }
  /* 跟著波前跑的黃箭頭 */
  function frontArrow(c, a, tw, y, labelY, label) {
    const front = XC + Math.max(0, tw) * V, head = Math.min(front, 930), tail = Math.max(XC + 110, head - 220);
    if (head - tail > 30) WV.goArrow(c, tail, y, head, { a, label, labelY, size: 24 });
  }

  /* ═══════════ 第 1 步：喇叭推擠空氣 ═══════════ */
  function step1(c, s) {
    const u = s.u, tw = u - T1_START;
    title(c, s, '聲音從振動開始', 'Sound starts with a vibration');
    const D = airScene(c, tw, { haloA: fin(s, 1, T1_START + 0.6, 0.8), bandA: fin(s, 1, T1_START + 0.6, 0.8) });
    T(c, fin(s, 1, 0.3, 0.5), L('喇叭', 'Speaker'), 92, 466, COL.white, 24);
    const aAir = fin(s, 1, 0.5, 0.5) * (1 - fin(s, 1, T1_START + 0.6, 0.5));
    T(c, aAir, L('空氣分子（還沒振動：分布均勻）', 'Air molecules (still: evenly spread)'), 560, 212, COL.white, 24);
    /* 紙盆振動方向 */
    WV.vibArrow(c, XC - 6, 206, { dir: 'h', len: 64, a: fin(s, 1, T1_START, 0.4) });
    T(c, fin(s, 1, T1_START, 0.4), L('振動', 'Vibrates'), XC + 36, 206, C_VIB, 22, 'left');
    /* 推出去／拉回來 */
    const ph = ((Math.max(0, tw) / PER) % 1), aCh = fin(s, 1, T1_START + 0.1, 0.3);
    let zh, enS, col;
    if (ph < 0.25 || ph >= 0.75) { zh = '紙盆推出去 → 前面的空氣被擠在一起'; enS = 'Cone pushes out → air squeezed together'; col = C_D; }
    else { zh = '紙盆拉回來 → 空氣變稀疏'; enS = 'Cone pulls back → air spreads out'; col = C_R; }
    P(c, aCh, L(zh, enS), 520, 150, col, 22);
    counter(c, L('喇叭振動：', 'Speaker vibrations: ') + Math.floor(Math.max(0, tw) / PER + 1e-6) + L(' 次', ''), C_VIB,
      tw > PER ? clamp01(1 - ((tw % PER) / 0.6)) : 0);
    frontArrow(c, fin(s, 1, T1_START + 1.2, 0.5), tw, 400, 430, L('疏密往右傳出去', 'The pattern travels right'));
    void D;
    M3.caption(c, fin(s, 1, 5.6, 0.6), L('喇叭快速振動，推擠旁邊的空氣', 'The speaker vibrates fast and pushes the air next to it'), COL.yellow, 520, 492, 24);
  }

  /* ═══════════ 第 2 步：疏部與密部 ═══════════ */
  const XD2 = [330, 570], XR2 = [450, 690];
  function step2(c, s) {
    const u = s.u, tw = Math.min(T2_BASE + u, FREEZE), frozen = u >= U_FREEZE;
    title(c, s, '疏密部一路傳出去', 'Compressions and rarefactions travel on');
    airScene(c, tw, {});
    counter(c, L('喇叭振動：', 'Speaker vibrations: ') + Math.floor(tw / PER + 1e-6) + L(' 次', ''), C_VIB, clamp01(1 - ((tw % PER) / 0.6)) * (frozen ? 0 : 1));
    T(c, fin(s, 2, U_FREEZE, 0.3), L('畫面定格', 'Paused'), 944, 134, COL.dim, 22, 'right');
    /* 波前進方向（大黃箭頭） */
    const aG = fin(s, 2, 0.6, 0.5);
    WV.goArrow(c, 250, 432, 720, { a: aG, lw: 8, head: 24 });
    T(c, aG, L('波前進方向', 'Direction of travel'), 740, 432, C_GO, 24, 'left');
    /* 定格後：密部、疏部各兩處 */
    const aD = fin(s, 2, U_FREEZE + 0.3, 0.5), aR = fin(s, 2, U_FREEZE + 1.0, 0.5);
    XD2.forEach(x => { W5.glow(c, x, AY, 60, C_D, 0.25 * aD); T(c, aD, L('密部', 'Compression'), x, 222, C_D, 24); });
    XR2.forEach(x => { W5.glow(c, x, AY, 60, C_R, 0.16 * aR); T(c, aR, L('疏部', 'Rarefaction'), x, 390, C_R, 24); });
    /* 一個波長 λ（密部中心到下一個密部中心） */
    const a3 = fin(s, 2, U_FREEZE + 1.8, 0.4), g3 = ease(seg(u, U_FREEZE + 1.8, U_FREEZE + 2.6));
    const xm = (XD2[0] + XD2[1]) / 2, hw = (XD2[1] - XD2[0]) / 2 * g3, yb = 182;
    M3.withA(c, a3, () => {
      c.save(); c.strokeStyle = C_LAM; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(xm - hw, yb + 18); c.lineTo(xm - hw, yb); c.lineTo(xm + hw, yb); c.lineTo(xm + hw, yb + 18); c.stroke();
      c.restore();
    });
    P(c, fin(s, 2, U_FREEZE + 2.6, 0.4), L('一個波長 λ', 'One wavelength λ'), xm, 148, C_LAM, 24);
    M3.caption(c, fin(s, 2, 7.6, 0.6), L('密部到下一個密部＝一個波長 λ', 'Compression to the next compression = one λ'), COL.yellow, 480, 492, 24);
  }

  /* ═══════════ 第 3 步：分子留在原地 ═══════════ */
  const U_TRK = 0.8;
  function step3(c, s) {
    const u = s.u, tw = FREEZE + u;
    title(c, s, '分子只在原地來回', 'Molecules only move back and forth in place');
    const aT = fin(s, 3, U_TRK - 0.4, 0.5);
    const x0 = TRK.xr, y0 = TRK.yr;
    /* 原本位置（細虛線）＋活動範圍（青色虛線框） */
    WV.vline(c, x0, AY - ROWS * GAP / 2 - 6, AY + ROWS * GAP / 2 + 6, { a: aT * 0.9 });
    T(c, aT, L('原本位置', 'Rest position'), x0, AY - ROWS * GAP / 2 - 28, COL.white, 22);
    M3.withA(c, aT, () => {
      c.save(); c.strokeStyle = C_VIB; c.lineWidth = 2.5; c.setLineDash([6, 5]);
      W5.rr(c, x0 - A1 - MR - 3, y0 - 15, 2 * (A1 + MR + 3), 30, 8); c.stroke(); c.restore();
    });
    airScene(c, tw, { track: true, molA: 1 - 0.3 * aT });
    const xt = x0 + disp(x0, tw, W1);
    /* 淡淡的軌跡：最近 0.8 秒的位置 */
    for (let k = 8; k >= 1; k--) {
      const xp = x0 + disp(x0, tw - k * 0.1, W1);
      M3.withA(c, aT * 0.07 * (9 - k), () => W5.ball(c, xp, y0, MR + 2, WV.C.track));
    }
    WV.dot(c, xt, y0, { r: 8, a: 1 });
    /* 振動方向（青）與前進方向（黃）：同樣是水平、互相平行 */
    const aV = fin(s, 3, 2.0, 0.5), aGo = fin(s, 3, 3.0, 0.5), hl = A1 + 34;
    WV.vibArrow(c, x0, 404, { dir: 'h', len: 2 * hl, a: aV });
    T(c, aV, L('分子振動方向', 'Vibration direction'), x0 + hl + 22, 404, C_VIB, 24, 'left');
    WV.goArrow(c, x0 - hl, 448, x0 + hl, { a: aGo });
    T(c, aGo, L('波前進方向', 'Direction of travel'), x0 + hl + 22, 448, C_GO, 24, 'left');
    const aPar = fin(s, 3, 4.0, 0.5);
    M3.withA(c, aPar, () => {
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 2; c.setLineDash([4, 5]);
      c.beginPath(); c.moveTo(x0 - hl - 14, 392); c.lineTo(x0 - hl - 24, 392); c.lineTo(x0 - hl - 24, 460); c.lineTo(x0 - hl - 14, 460); c.stroke(); c.restore();
    });
    T(c, aPar, L('互相平行', 'Parallel'), x0 - hl - 34, 426, COL.white, 24, 'right');
    const n = Math.max(0, Math.floor((u - U_TRK) / PER + 1e-6));
    counter(c, L('紅色分子來回：', 'Red molecule round trips: ') + n + L(' 次', ''), WV.C.track,
      u > U_TRK + PER ? clamp01(1 - (((u - U_TRK) % PER) / 0.6)) : 0);
    P(c, fin(s, 3, 5.4, 0.5), L('疏密一波波經過，紅色分子還在原地', 'The pattern keeps passing; the red one stays put'), 480, 150, COL.white, 22);
    M3.caption(c, fin(s, 3, 7.4, 0.6), L('振動方向和前進方向平行 → 縱波（疏密波）', 'Vibration parallel to travel → longitudinal wave'), COL.yellow, 480, 496, 24);
  }

  /* ═══════════ 第 4 步：抽走空氣（玻璃鐘罩） ═══════════ */
  const DCX = 310, DRX = 230, DY1 = 280, DRY = 150, PLY = 400;
  const XC4 = 168, AY4 = 318, S4 = 1.1, SPK4_X = XC4 - 16 * S4;
  const W4 = { A: A1, x0: XC4, start: 0 };
  const INLET = { x: 506, y: PLY };
  const PUMP = { x: 590, y: 430, w: 92, h: 52 };
  const U_PUMP0 = 2.0, U_PUMP1 = 8.0, KEEP = 5;
  function inDome(x, y, m) {
    if (y > PLY - m) return false;
    if (y >= DY1) return Math.abs(x - DCX) < DRX - m;
    const ex = (x - DCX) / (DRX - m), ey = (y - DY1) / (DRY - m);
    return ex * ex + ey * ey < 1;
  }
  const JAR = [];
  for (let y = 150, r = 0; y <= 388; y += 24, r++) for (let x = 104, i = 0; x <= 536; x += 18, i++) {
    const xx = x + (hash(i * 13 + r * 71 + 5) - 0.5) * 6, yy = y + (r % 2 ? 6 : 0) + (hash(i * 29 + r * 11 + 2) - 0.5) * 8;
    if (!inDome(xx, yy, 13)) continue;
    if (xx < XC4 + 12 && yy > AY4 - 60) continue;                    /* 喇叭與支架 */
    JAR.push({ xr: xx, yr: yy, h: hash(i * 97 + r * 41 + 17) });
  }
  /* 被抽走的順序：依亂數排名，均勻分布在 U_PUMP0～U_PUMP1；最後留 KEEP 顆 */
  (function () {
    const idx = JAR.map((m, k) => k).sort((a, b) => JAR[a].h - JAR[b].h), N = JAR.length;
    idx.forEach((k, rank) => { JAR[k].tr = rank < N - KEEP ? lerp(U_PUMP0, U_PUMP1, rank / (N - KEEP)) : 1e9; });
  })();
  const airLeft = u => 1 - (1 - KEEP / JAR.length) * seg(u, U_PUMP0, U_PUMP1);
  const soundLv = u => 1 - seg(u, U_PUMP0, U_PUMP1);

  function domePath(c) {
    c.beginPath(); c.moveTo(DCX - DRX, PLY); c.lineTo(DCX - DRX, DY1);
    c.ellipse(DCX, DY1, DRX, DRY, 0, Math.PI, TAU); c.lineTo(DCX + DRX, PLY); c.closePath();
  }
  function domeBack(c) {
    c.save(); domePath(c); c.fillStyle = 'rgba(140,200,230,0.07)'; c.fill(); c.restore();
  }
  function domeFront(c) {
    c.save(); domePath(c); c.strokeStyle = 'rgba(200,235,250,0.85)'; c.lineWidth = 3.5; c.stroke();
    /* 反光 */
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.ellipse(DCX, DY1, DRX - 24, DRY - 22, 0, Math.PI * 1.12, Math.PI * 1.36); c.stroke();
    c.beginPath(); c.moveTo(DCX - DRX + 18, DY1 + 6); c.lineTo(DCX - DRX + 18, DY1 + 70); c.stroke();
    /* 頂端把手 */
    W5.rr(c, DCX - 16, DY1 - DRY - 16, 32, 18, 6); c.fillStyle = 'rgba(200,235,250,0.35)'; c.fill(); c.strokeStyle = 'rgba(200,235,250,0.85)'; c.lineWidth = 2.5; c.stroke();
    c.restore();
  }
  function plateAndPump(c, u, pumping) {
    /* 抽氣管：底板下方 → 抽氣機 */
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const path = () => { c.beginPath(); c.moveTo(INLET.x, PLY + 14); c.lineTo(INLET.x, PUMP.y + PUMP.h / 2); c.lineTo(PUMP.x, PUMP.y + PUMP.h / 2); };
    path(); c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 16; c.stroke();
    path(); c.strokeStyle = '#7d8f99'; c.lineWidth = 11; c.stroke();
    path(); c.strokeStyle = 'rgba(230,240,245,0.35)'; c.lineWidth = 3; c.stroke();
    c.restore();
    /* 管內流動的小點（抽氣時） */
    if (pumping > 0.02) {
      const L1 = PUMP.y + PUMP.h / 2 - (PLY + 14), L2 = PUMP.x - INLET.x, Ltot = L1 + L2;
      for (let k = 0; k < 6; k++) {
        const d = ((u * 90 + k * Ltot / 6) % Ltot);
        const x = d < L1 ? INLET.x : INLET.x + (d - L1), y = d < L1 ? PLY + 14 + d : PUMP.y + PUMP.h / 2;
        M3.withA(c, pumping, () => W5.ball(c, x, y, 3, MOL));
      }
    }
    /* 底板 */
    c.save(); W5.rr(c, DCX - DRX - 26, PLY, 2 * DRX + 52, 16, 5);
    const g = c.createLinearGradient(0, PLY, 0, PLY + 16); g.addColorStop(0, '#9fb0b8'); g.addColorStop(1, '#5d6d75');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#dfe7ea'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#1d2a2f'; c.beginPath(); c.ellipse(INLET.x, PLY + 2, 8, 3, 0, 0, TAU); c.fill();
    c.restore();
    /* 抽氣機 */
    c.save(); W5.rr(c, PUMP.x, PUMP.y, PUMP.w, PUMP.h, 10);
    c.fillStyle = '#3c4a52'; c.fill(); c.strokeStyle = '#a9bac2'; c.lineWidth = 2; c.stroke();
    const fx = PUMP.x + PUMP.w / 2 + 10, fy = PUMP.y + PUMP.h / 2, rot = u * 9 * pumping;
    c.beginPath(); c.arc(fx, fy, 17, 0, TAU); c.fillStyle = '#22303a'; c.fill(); c.strokeStyle = '#a9bac2'; c.stroke();
    c.fillStyle = pumping > 0.05 ? COL.teal : '#8da0aa';
    for (let k = 0; k < 3; k++) {
      const a0 = rot + k * TAU / 3;
      c.beginPath(); c.moveTo(fx, fy); c.arc(fx, fy, 14, a0, a0 + 0.8); c.closePath(); c.fill();
    }
    c.fillStyle = pumping > 0.05 ? COL.green : '#56646b'; c.beginPath(); c.arc(PUMP.x + 16, PUMP.y + 16, 5, 0, TAU); c.fill();
    c.restore();
  }
  function step4(c, s) {
    const u = s.u, tw = u + 6;
    const lv = soundLv(u), pumping = seg(u, U_PUMP0 - 0.2, U_PUMP0) * (1 - seg(u, U_PUMP1, U_PUMP1 + 0.3));
    title(c, s, '把鐘罩裡的空氣抽走', 'Pump the air out of the bell jar');
    const ampO = { A: A1 * lv, x0: XC4, start: 0 };
    domeBack(c);
    plateAndPump(c, u, pumping);
    /* 罩內：疏密底色＋分子 */
    c.save(); domePath(c); c.clip();
    band(c, lv, XC4 + 4, DCX + DRX, AY4 - 10, 300, tw, ampO);
    c.restore();
    speaker(c, SPK4_X, AY4, S4, disp(XC4, tw, W4), PLY);
    JAR.forEach(m => {
      const x = m.xr + disp(m.xr, tw, ampO), e = en(m.xr, tw, ampO) * lv;
      if (u < m.tr) { mol(c, x, m.yr, e, 1, 1); return; }
      const p = (u - m.tr) / 0.7; if (p >= 1) return;
      const q = ease(p);
      mol(c, lerp(x, INLET.x, q), lerp(m.yr, INLET.y - 4, q), 0, 0, 1 - p * p);
    });
    domeFront(c);
    T(c, fin(s, 4, 0.3, 0.5), L('玻璃鐘罩', 'Bell jar'), 556, 176, COL.white, 24, 'left');
    T(c, fin(s, 4, 0.3, 0.5), L('喇叭', 'Speaker'), 66, 438, COL.white, 22, 'left');
    T(c, fin(s, 4, 0.6, 0.5), L('抽氣機', 'Pump'), PUMP.x + PUMP.w / 2, PUMP.y - 16, COL.white, 22);
    /* 右邊罩外：耳朵＋聲音大小 */
    const EX = 836, EY = 262;
    soundArcs(c, EX - 74, EY, lv * fin(s, 4, 0.2, 0.4), u);
    ear(c, EX, EY, 1.15, lv);
    T(c, fin(s, 4, 0.3, 0.5), L('耳朵', 'Ear'), EX - 4, EY + 76, COL.white, 22);
    soundBar(c, lv, fin(s, 4, 0.3, 0.5));
    /* 計數膠囊：罩內空氣 */
    const st = u < U_PUMP0 ? L('罩內空氣：滿滿的', 'Air in jar: full') : u < U_PUMP1 ? L('罩內空氣：抽氣中…', 'Air in jar: pumping…') : L('罩內空氣：幾乎沒有', 'Air in jar: almost none');
    counter(c, st, u < U_PUMP1 ? C_VIB : COL.coral, 0);
    /* 紙盆還在振動 */
    const aV = fin(s, 4, U_PUMP1 + 0.2, 0.5);
    WV.vibArrow(c, XC4 - 4, AY4 - 44 * S4 - 20, { dir: 'h', len: 56, a: aV });
    P(c, aV, L('喇叭紙盆還在振動', 'The cone still vibrates'), 300, 196, C_VIB, 22);
    M3.caption(c, fin(s, 4, U_PUMP1 + 0.9, 0.6), L('真空：喇叭還在振動，聲音卻傳不出去', 'Vacuum: the speaker vibrates, but no sound gets out'), COL.yellow, 400, 504, 24);
  }

  /* ═══════════ 第 5 步：外太空 ═══════════ */
  const SHIP = { x: 180, y: 290 }, U_BOOM = 1.2;
  const STARS = []; for (let k = 0; k < 120; k++) STARS.push({ x: hash(k * 3.1 + 1) * 960, y: 8 + hash(k * 5.7 + 2) * 528, r: 0.8 + hash(k * 7.3 + 3) * 1.6, p: hash(k * 9.9 + 4) * TAU });
  const DEBRIS = []; for (let k = 0; k < 16; k++) {
    const ang = TAU * k / 16 + (hash(k * 4.4 + 7) - 0.5) * 0.4;
    DEBRIS.push({ ang, sp: 70 + hash(k * 2.2 + 1) * 70, rot: (hash(k * 6.6 + 3) - 0.5) * 4, sz: 6 + hash(k * 8.8 + 5) * 9, n: 3 + (k % 3) });
  }
  const VAC = [[352, 232], [418, 372], [540, 214], [606, 388], [668, 250], [470, 410]];
  function space(c, u) {
    const g = c.createLinearGradient(0, 0, 960, 540); g.addColorStop(0, '#0b1624'); g.addColorStop(1, '#101a2e');
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    STARS.forEach(st => { c.fillStyle = 'rgba(246,243,234,' + (0.35 + 0.3 * Math.sin(u * 1.7 + st.p)) + ')'; c.beginPath(); c.arc(st.x, st.y, st.r, 0, TAU); c.fill(); });
  }
  /* 原創太空船：梯形船身＋三角船頭＋兩片尾翼＋圓窗 */
  function ship(c, x, y, a, engine) {
    M3.withA(c, a, () => {
      c.save(); c.translate(x, y); c.lineJoin = 'round';
      if (engine > 0.02) W5.glow(c, -66, 0, 30, COL.teal, 0.5 * engine);
      c.fillStyle = '#7f93a0'; c.strokeStyle = '#dfe7ea'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-40, -18); c.lineTo(-64, -40); c.lineTo(-30, -18); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-40, 18); c.lineTo(-64, 40); c.lineTo(-30, 18); c.closePath(); c.fill(); c.stroke();
      const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#d3dde3'); g.addColorStop(1, '#7f93a0');
      c.fillStyle = g; c.beginPath(); c.moveTo(-58, -14); c.lineTo(20, -20); c.lineTo(58, 0); c.lineTo(20, 20); c.lineTo(-58, 14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#4dd2ff'; c.beginPath(); c.arc(16, 0, 7, 0, TAU); c.fill(); c.strokeStyle = '#f6f3ea'; c.stroke();
      c.fillStyle = COL.orange; c.fillRect(-30, -3, 30, 6);
      c.restore();
    });
  }
  function boom(c, u) {
    const t = u - U_BOOM; if (t < 0) return;
    /* 光：快速擴張的光環 */
    const rL = 900 * t;
    if (rL < 1100) M3.withA(c, clamp01(1 - rL / 1100), () => {
      c.save(); c.strokeStyle = 'rgba(255,248,220,0.9)'; c.lineWidth = 5; c.beginPath(); c.arc(SHIP.x, SHIP.y, rL, 0, TAU); c.stroke(); c.restore();
    });
    /* 閃光 */
    const fl = clamp01(1 - t / 0.9);
    if (fl > 0.02) W5.glow(c, SHIP.x, SHIP.y, 60 + 320 * ease(clamp01(t / 0.35)), '#fff6d8', 0.85 * fl);
    /* 火球 */
    const rF = 30 + 120 * ease(clamp01(t / 1.6)), aF = 1 - 0.8 * seg(t, 1.6, 6.0);
    if (aF > 0.02) {
      W5.glow(c, SHIP.x, SHIP.y, rF * 1.35, COL.coral, 0.55 * aF);
      W5.glow(c, SHIP.x, SHIP.y, rF, COL.orange, 0.75 * aF);
      W5.glow(c, SHIP.x, SHIP.y, rF * 0.55, COL.yellow, 0.9 * aF);
    }
    /* 碎片 */
    DEBRIS.forEach((d, k) => {
      const r = d.sp * (1 - Math.exp(-t * 1.3)) / 1.3 * 1.6 + 8 * t, x = SHIP.x + Math.cos(d.ang) * r, y = SHIP.y + Math.sin(d.ang) * r;
      c.save(); c.translate(x, y); c.rotate(d.rot * t + k);
      c.fillStyle = k % 2 ? '#9fb0b8' : '#6f828c'; c.strokeStyle = 'rgba(255,200,150,' + (0.8 * (1 - seg(t, 1, 4))) + ')'; c.lineWidth = 2;
      c.beginPath(); for (let j = 0; j < d.n; j++) { const a = TAU * j / d.n, rr = d.sz * (0.6 + 0.5 * hash(k * 10 + j)); if (j) c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill(); c.stroke(); c.restore();
    });
  }
  function step5(c, s) {
    const u = s.u;
    space(c, u);
    ship(c, SHIP.x, SHIP.y, 1 - seg(u, U_BOOM, U_BOOM + 0.15), 1);
    T(c, (0.3 + 0.7 * s.k) * (1 - seg(u, U_BOOM - 0.3, U_BOOM)), L('太空船', 'Spaceship'), SHIP.x, SHIP.y + 70, COL.white, 22);
    boom(c, u);
    title(c, s, '外太空：沒有空氣，沒有聲音', 'Outer space: no air, no sound');
    /* 中間：真空（只有極稀的幾個分子，不動） */
    const aVac = fin(s, 5, 2.4, 0.6);
    VAC.forEach(p => M3.withA(c, 0.7 * aVac, () => W5.ball(c, p[0], p[1], MR, MOL)));
    P(c, aVac, L('真空', 'Vacuum'), 510, 312, COL.teal, 26);
    /* 右邊：耳朵＋聲音大小（一直是 0） */
    const EX = 836, EY = 262;
    ear(c, EX, EY, 1.15, 0);
    T(c, 0.3 + 0.7 * s.k, L('耳朵', 'Ear'), EX - 4, EY + 76, COL.white, 22);
    soundBar(c, 0, 0.3 + 0.7 * s.k);
    counter(c, L('周圍：沒有空氣', 'Around: no air'), COL.coral, 0);
    /* 「轟隆」被劃掉 */
    const aB = fin(s, 5, 3.0, 0.5), gS = ease(seg(u, 3.6, 4.2)), bx = 520, by = 150;
    T(c, aB, L('轟隆', 'BOOM'), bx, by, '#9aa8ae', 52);
    M3.withA(c, aB, () => {
      if (gS > 0.01) { c.save(); c.strokeStyle = COL.coral; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 76, by + 30); c.lineTo(lerp(bx - 76, bx + 76, gS), lerp(by + 30, by - 30, gS)); c.stroke(); c.restore(); }
    });
    T(c, fin(s, 5, 6.0, 0.6), L('光不需要介質，所以爆炸的光看得見', 'Light needs no medium, so we still see the flash'), 440, 446, COL.white, 24);
    M3.caption(c, fin(s, 5, 7.6, 0.6), L('聲音要靠介質傳；真空不能傳聲', 'Sound needs a medium; it cannot travel through a vacuum'), COL.yellow, 440, 500, 26);
  }

  W5.register('wsound', {
    canvas: 'cvs-wsound',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
    }
  });
})();
