/* ==================================================================
   waves_1_trans_1211_v1.js ｜ waves_1 分頁 2「甩一下繩子，跑到另一頭的是什麼？」（橫波的名詞）
   5 步：1 甩出一個波　2 平衡位置　3 波峰與波谷　4 振幅　5 波長
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   全課用同一條繩、同一個時間軸：
     波的時間 tw ＝（這一步在迴圈裡的起點＋u）− 0.6 s；tw < 0 繩子靜止，tw＝0 時 March 開始甩。
     位移 ＝ WV.wave(x, tw, {A:1, x0:X0, start:0}) × 振幅(發出這一段波的時刻)
       → 波形速度 λ/T＝120 px/s、λ＝240 px、T＝2 s（WV 常數）；振幅在第 4 步「用力甩」之後才變大，
         大振幅的那一段從手邊一路往右傳（仍是同一條公式）。
     第 3 步 tw＝20 定格（之後第 4 步開頭也停在這一格）；第 4 步重新播 4 秒到 tw＝24 再定格，第 5 步沿用。
   March：touch_ready 圖，把「前臂＋手掌」那一塊圖以袖口為軸轉動，讓手掌剛好落在繩端的位置（不畫手）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  M3.preload(['touch_ready']);

  /* ── 版面常數 ── */
  const STEPS = [9, 9, 9.5, 10, 9.5];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const LEAD = 0.6;                         /* 第 1 步開頭繩子先靜止 0.6 秒 */
  const SC = 0.774, MX = 66, BASE = 512;      /* March 大小、身體中線、腳底 */
  const IMG = { cx: 70, sole: 471, root: [104, 193], palm: [183, 174] };
  const X0 = MX + (IMG.palm[0] - IMG.cx) * SC;           /* 繩端（波源）x ≈ 153.5 */
  const RY = BASE - (IMG.sole - IMG.palm[1]) * SC;        /* 平衡位置 y ≈ 282 */
  const A1 = 58, A2 = 95, T_HARD = 20;      /* 一般甩、用力甩；tw ≥ 20 發出去的波是大振幅 */
  const LAM = WV.LAMBDA, V = WV.SPEED;
  const XM = X0 + 420;                      /* 紅色記號（離手 420 px；定格時剛好在波峰） */
  const XEND = 960;
  const xd = d => X0 + d;                   /* 離手 d 的位置 */
  const C_A = COL.orange, C_CREST = COL.green, C_TROUGH = COL.pink, C_EQ = 'rgba(246,243,234,0.8)';

  /* ── 波 ── */
  const ampAt = te => (te >= T_HARD ? A2 : A1);
  function disp(x, tw) {
    const d = x - X0; if (d < 0) return 0;
    const base = WV.wave(x, tw, { A: 1, x0: X0, start: 0 });
    return base === 0 ? 0 : base * ampAt(tw - d / V);
  }
  /* 每一步的波時間 */
  function twOf(s) {
    const g = OFF[s.n - 1] + s.u - LEAD;
    if (s.n <= 2) return g;
    if (s.n === 3) return Math.min(g, 20);
    if (s.n === 4) return s.u < 4.4 ? 20 : Math.min(20 + (s.u - 4.4), 24);
    return 24;
  }

  /* ── March（前臂跟著繩端上下） ──
     前臂＋袖口那一塊圖（原圖 x ≥ 104）以袖口根部 R 為軸小角度轉（最多 ±0.3 rad），其餘的高度差用「整塊上下平移 t」補；
     肩膀到袖口之間補一段同色袖子（上臂），畫在身體圖底下，所以肩膀接縫藏在外套裡、袖子不脫節。 */
  const SLEEVE = '#345078', SLEEVE_INK = '#141a26';
  function march(c, D, a) {
    const im = M3.marchImg('touch_ready'); if (!im) return { x: X0, y: RY };
    const left = MX - IMG.cx * SC, top = BASE - IMG.sole * SC;
    const [rx, ry] = IMG.root, vx = IMG.palm[0] - rx, vy = IMG.palm[1] - ry;
    const Do = D / SC;                                         /* 原圖單位：手掌要往上移多少 */
    const phi = -Math.max(-0.3, Math.min(0.3, Do * 0.006));    /* 小角度（往上甩＝逆時針） */
    const yr = vx * Math.sin(phi) + vy * Math.cos(phi), xr = vx * Math.cos(phi) - vy * Math.sin(phi);
    const t = (vy - Do) - yr;                                  /* 剩下的高度差靠整塊平移 */
    const palm = { x: left + (rx + xr) * SC, y: top + (ry + yr + t) * SC };
    const pieceClip = () => { c.rect(104, 150, 110, 64); c.rect(130, 136, 84, 14); };
    M3.withA(c, a, () => {
      c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK;
      c.beginPath(); c.ellipse(MX, BASE + 3, 58, 7, 0, 0, TAU); c.fill(); c.restore();
      c.save(); c.translate(left, top); c.scale(SC, SC);
      /* 上臂（袖子）：肩膀 → 袖口根部 */
      const sx = 88, sy = ry, ex = rx + 4, ey = ry + t;
      c.lineCap = 'round';
      c.strokeStyle = SLEEVE_INK; c.lineWidth = 34; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = SLEEVE; c.lineWidth = 27; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      /* 前臂＋手掌（含袖口） */
      c.save(); c.translate(rx, ry + t); c.rotate(phi); c.translate(-rx, -ry);
      c.beginPath(); pieceClip(); c.clip(); c.drawImage(im, 0, 0); c.restore();
      /* 身體（挖掉前臂那一塊） */
      c.beginPath(); c.rect(0, 0, im.naturalWidth, im.naturalHeight); pieceClip(); c.clip('evenodd');
      c.drawImage(im, 0, 0);
      c.restore();
    });
    return palm;
  }

  /* ── 場景：地板、March、繩、紅色記號 ── */
  function scene(c, s, tw, o) {
    o = o || {};
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, BASE + 2); c.lineTo(960, BASE + 2); c.stroke(); c.restore();
    const D = disp(X0, tw);
    const palm = march(c, D, 1);
    /* 繩：深色底＋淡色繩身，從手掌接到畫面右緣（繩子很長，另一頭在畫面外） */
    const path = () => {
      c.beginPath(); c.moveTo(palm.x - 4, palm.y);
      for (let x = X0 + 4; x <= XEND + 0.1; x += 3) c.lineTo(x, RY - disp(x, tw));
    };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    path(); c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 10; c.stroke();
    path(); c.strokeStyle = '#efe6cf'; c.lineWidth = 6; c.stroke();
    c.setLineDash([3, 9]); c.lineDashOffset = 0; path(); c.strokeStyle = 'rgba(150,128,90,0.55)'; c.lineWidth = 2; c.stroke();
    c.restore();
    if (o.marker !== false) WV.dot(c, XM, RY - disp(XM, tw), { r: 10 });
    return palm;
  }

  /* 平衡位置虛線＋標籤 */
  function eqLine(c, a, labelA) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C_EQ; c.lineWidth = 2.5; c.setLineDash([10, 8]);
      c.beginPath(); c.moveTo(X0 + 8, RY); c.lineTo(950, RY); c.stroke(); c.restore();
    });
    T(c, a * (labelA == null ? 1 : labelA), L('平衡位置', 'Equilibrium'), 944, RY + A1 + 34, COL.white, 24, 'right');
  }

  /* 定格標記 */
  function frozen(c, a) { P(c, a, L('畫面定格', 'Paused'), 944, 40, COL.dim, 22, 'right'); }

  /* 垂直量測箭頭（從 y0 指到 y1），兩端短橫線 */
  function vMeasure(c, x, y0, y1, col, a, both) {
    M3.withA(c, a, () => {
      W5.arrow(c, x, y0, x, y1, col, 4, 12);
      if (both) W5.arrow(c, x, y1, x, y0, col, 4, 12);
      c.save(); c.strokeStyle = col; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 12, y0); c.lineTo(x + 12, y0); c.moveTo(x - 12, y1); c.lineTo(x + 12, y1); c.stroke(); c.restore();
    });
  }
  /* 水平雙箭頭（波長），兩端虛線引線往下（或往上）接到繩上的點 */
  function hMeasure(c, xa, xb, y, ya, yb, col, a, grow) {
    if (a <= 0.02) return;
    const g = grow == null ? 1 : grow, xm = (xa + xb) / 2, h = (xb - xa) / 2 * g;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.globalAlpha *= 0.75; c.lineWidth = 2; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(xa, ya); c.lineTo(xa, y); c.moveTo(xb, yb); c.lineTo(xb, y); c.stroke(); c.restore();
      if (h > 6) { W5.arrow(c, xm, y, xm + h, y, col, 4, 13); W5.arrow(c, xm, y, xm - h, y, col, 4, 13); }
    });
  }
  function ring(c, x, y, col, a, r) {
    M3.withA(c, a, () => {
      W5.glow(c, x, y, (r || 12) * 2.6, col, 0.45);
      c.save(); c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r || 12, 0, TAU); c.stroke(); c.restore();
    });
  }
  function cross(c, x, y, a) {
    M3.withA(c, a, () => {
      c.save(); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = COL.coral; c.beginPath();
      c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); c.stroke(); c.restore();
    });
  }

  /* 定格時（tw＝20、24）波峰、波谷位置：離手 d＝180＋240k 是波峰，60＋240k 是波谷 */
  const CRESTS = [180, 420, 660].map(xd), TROUGHS = [60, 300, 540].map(xd);

  /* ═══════════ 第 1 步：甩出一個波 ═══════════ */
  function step1(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, fin(s, 1, 0.2, 0.5), L('抓住繩子一端，上下甩', 'Hold one end and shake it up and down'), 480, 40, COL.white, 26);
    /* 紅色記號的上下範圍、原位 */
    const tHit = LEAD + (XM - X0) / V;
    const aR = fin(s, 1, tHit + 0.3, 0.6);
    WV.vline(c, XM, RY - A1 - 16, RY + A1 + 12, { a: aR * 0.8 });
    WV.range(c, XM, RY - A1, RY + A1, { a: aR, w: 70, phase: u * 14 });
    scene(c, s, tw);
    /* 波往右跑：黃箭頭跟著波前 */
    const front = X0 + Math.max(0, tw) * V;
    const aF = fin(s, 1, LEAD + 0.4, 0.5);
    const head = Math.min(front, 900), tail = Math.max(X0 + 40, head - 190);
    if (head - tail > 30) WV.goArrow(c, tail, 132, head, { a: aF, label: L('波往右跑', 'The wave runs right'), labelY: 100, size: 24 });
    T(c, fin(s, 1, 0.6, 0.5), L('繩上的紅色記號', 'Red mark on the rope'), XM, RY + A1 + 34, WV.C.track, 24);
    WV.vibArrow(c, XM + 58, RY, { dir: 'v', len: 2 * A1 + 36, a: aR });
    P(c, fin(s, 1, tHit + 0.9, 0.5), L('紅點只上下動，沒有跟著波跑', 'The mark only moves up and down'), XM, RY + A1 + 78, COL.teal, 24);
    M3.caption(c, fin(s, 1, 6.8, 0.6), L('跑到另一頭的是波，繩子只在原地上下動', 'The wave travels on; the rope only moves up and down'), COL.yellow, 560, 470, 26);
  }

  /* ═══════════ 第 2 步：平衡位置 ═══════════ */
  function step2(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, fin(s, 2, 0.2, 0.5), L('繩子沒甩的時候，停在哪裡？', 'Where does the rope rest when still?'), 480, 40, COL.white, 26);
    /* 靜止時的繩（淡淡的直線）→ 變成平衡位置虛線 */
    const aG = fin(s, 2, 0.8, 0.6) * (1 - fin(s, 2, 3.2, 0.6));
    M3.withA(c, aG, () => {
      c.save(); c.strokeStyle = 'rgba(239,230,207,0.45)'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X0, RY); c.lineTo(950, RY); c.stroke(); c.restore();
    });
    T(c, aG, L('沒甩時，繩子直直停在這裡', 'Unshaken, the rope lies straight here'), 560, RY + A1 + 34, COL.white, 24);
    const aE = fin(s, 2, 2.8, 0.6);
    eqLine(c, aE);
    const pd = disp(XM, tw);
    WV.vibArrow(c, XM + 58, RY, { dir: 'v', len: 2 * A1 + 36, a: fin(s, 2, 4.2, 0.5) });
    scene(c, s, tw);
    /* 紅點經過平衡位置時閃一下 */
    const near = clamp01(1 - Math.abs(pd) / 6) * fin(s, 2, 4.2, 0.5);
    ring(c, XM, RY, COL.white, near * 0.9, 15);
    P(c, fin(s, 2, 4.2, 0.5), L('紅點在平衡位置上下振動', 'The mark vibrates about equilibrium'), XM, RY + A1 + 78, COL.teal, 24);
    M3.caption(c, fin(s, 2, 6.4, 0.6), L('平衡位置：介質靜止時的中央位置', 'Equilibrium: where the medium rests'), COL.yellow, 560, 470, 26);
  }

  /* ═══════════ 第 3 步：波峰與波谷 ═══════════ */
  function step3(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, 0.3 + 0.7 * s.k, L('最高處和最低處，各叫什麼？', 'What are the highest and lowest points?'), 480, 40, COL.white, 26);
    eqLine(c, 1);
    scene(c, s, tw);
    frozen(c, fin(s, 3, 2.6, 0.3));
    CRESTS.forEach((x, i) => {
      const a = fin(s, 3, 3.0 + i * 0.35, 0.5);
      ring(c, x, RY - A1, C_CREST, a);
      T(c, a, L('波峰', 'Crest'), x, RY - A1 - 40, C_CREST, 26);
    });
    TROUGHS.forEach((x, i) => {
      const a = fin(s, 3, 4.8 + i * 0.35, 0.5);
      ring(c, x, RY + A1, C_TROUGH, a);
      T(c, a, L('波谷', 'Trough'), x, RY + A1 + 40, C_TROUGH, 26);
    });
    if (fin(s, 3, 3.0, 0.5) > 0.02) WV.dot(c, XM, RY - disp(XM, tw), { r: 10 });
    M3.caption(c, fin(s, 3, 6.8, 0.6), L('波峰：最高處　　波谷：最低處', 'Crest: highest point    Trough: lowest point'), COL.yellow, 560, 470, 26);
  }

  /* ═══════════ 第 4 步：振幅 ═══════════ */
  function step4(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, 0.3 + 0.7 * s.k, L('振幅：從平衡位置量到波峰', 'Amplitude: from equilibrium to a crest'), 480, 40, COL.white, 26);
    eqLine(c, 1);
    scene(c, s, tw);
    const run = u >= 4.4 && u < 8.4;
    frozen(c, u < 4.4 ? 1 : fin(s, 4, 8.4, 0.3));
    /* 前半：一般甩的振幅 */
    const aOut = 1 - fin(s, 4, 4.2, 0.4);
    const aA = fin(s, 4, 0.6, 0.5) * aOut, xa = CRESTS[0];
    vMeasure(c, xa, RY, RY - A1, C_A, aA);
    vMeasure(c, TROUGHS[1], RY, RY + A1, C_A, fin(s, 4, 1.4, 0.5) * aOut);
    T(c, aA, L('振幅', 'Amplitude'), xa - 22, RY - A1 / 2 - 26, C_A, 26, 'right');
    T(c, fin(s, 4, 1.4, 0.5) * aOut, L('到波谷也一樣長', 'Same to a trough'), TROUGHS[1] + 20, RY + A1 + 34, C_A, 22, 'left');
    /* 不是波峰到波谷 */
    const aX = fin(s, 4, 2.4, 0.5) * aOut, xx = (CRESTS[1] + TROUGHS[2]) / 2 + 40;
    M3.withA(c, aX, () => {
      c.save(); c.strokeStyle = COL.coral; c.lineWidth = 2; c.setLineDash([5, 6]);
      c.beginPath(); c.moveTo(CRESTS[1] + 14, RY - A1); c.lineTo(xx + 14, RY - A1); c.moveTo(TROUGHS[2] + 14, RY + A1); c.lineTo(xx + 14, RY + A1); c.stroke(); c.restore();
    });
    vMeasure(c, xx, RY - A1, RY + A1, COL.coral, aX, true);
    cross(c, xx + 34, RY - 4, aX);
    P(c, aX, L('波峰到波谷＝2 倍振幅，不是振幅', 'Crest to trough = 2 × amplitude'), 600, RY + A1 + 80, COL.coral, 24);
    /* 後半：用力甩 */
    P(c, fin(s, 4, 4.4, 0.4) * (1 - fin(s, 4, 8.4, 0.4)), L('用力甩！', 'Shake harder!'), 250, 90, COL.yellow, 26);
    if (run) {
      const front = X0 + (tw - T_HARD) * V;
      WV.goArrow(c, Math.max(X0 + 20, front - 170), 154, front, { a: fin(s, 4, 5.0, 0.4) * clamp01((front - X0 - 60) / 60), label: L('大振幅的波往右傳', 'Bigger wave moves right'), labelY: 128, size: 22 });
    }
    /* 定格：大振幅（左）與小振幅（右）並排 */
    const aB = fin(s, 4, 8.5, 0.5);
    vMeasure(c, CRESTS[0], RY, RY - A2, C_A, aB);
    T(c, aB, L('用力甩：振幅大', 'Hard: big amplitude'), CRESTS[0] + 14, RY - A2 - 34, C_A, 24, 'left');
    vMeasure(c, CRESTS[2], RY, RY - A1, C_A, aB);
    T(c, aB, L('輕輕甩：振幅小', 'Gentle: small'), CRESTS[2], RY - A1 - 34, C_A, 24);
    M3.caption(c, fin(s, 4, 8.6, 0.5), L('振幅越大，波帶的能量越大', 'Bigger amplitude, more energy'), COL.yellow, 560, 470, 26);
  }

  /* ═══════════ 第 5 步：波長 ═══════════ */
  function step5(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 6.6, 0.4)), L('波長 λ：一個完整波的長度', 'Wavelength λ: length of one full wave'), 480, 40, COL.white, 26);
    eqLine(c, 1, 1 - fin(s, 5, 4.6, 0.4));
    frozen(c, 1 - fin(s, 5, 6.6, 0.4));
    scene(c, s, tw, { marker: false });
    /* 1 波峰 → 波峰 */
    const a1 = fin(s, 5, 0.7, 0.5), g1 = ease(seg(u, 0.9, 1.7));
    ring(c, CRESTS[0], RY - A2, C_CREST, a1); ring(c, CRESTS[1], RY - A2, C_CREST, a1);
    hMeasure(c, CRESTS[0], CRESTS[1], 140, RY - A2 - 14, RY - A2 - 14, C_CREST, a1, g1);
    T(c, fin(s, 5, 1.6, 0.4), L('λ　波峰到波峰', 'λ  crest to crest'), (CRESTS[0] + CRESTS[1]) / 2, 108, C_CREST, 24);
    /* 2 波谷 → 波谷 */
    const a2 = fin(s, 5, 2.6, 0.5), g2 = ease(seg(u, 2.8, 3.6));
    ring(c, TROUGHS[0], RY + A2, C_TROUGH, a2); ring(c, TROUGHS[1], RY + A2, C_TROUGH, a2);
    hMeasure(c, TROUGHS[0], TROUGHS[1], 407, RY + A2 + 14, RY + A2 + 14, C_TROUGH, a2, g2);
    T(c, fin(s, 5, 3.5, 0.4), L('λ　波谷到波谷', 'λ  trough to trough'), (TROUGHS[0] + TROUGHS[1]) / 2, 437, C_TROUGH, 24);
    /* 3 對應點 → 對應點（兩個往同方向動的平衡點） */
    const xe0 = xd(360), xe1 = xd(600);
    const a3 = fin(s, 5, 4.6, 0.5), g3 = ease(seg(u, 4.8, 5.6));
    ring(c, xe0, RY, COL.white, a3, 10); ring(c, xe1, RY, COL.white, a3, 10);
    hMeasure(c, xe0, xe1, 467, RY + 14, RY + 14, COL.white, a3, g3);
    T(c, fin(s, 5, 5.5, 0.4), L('λ　對應點到對應點', 'λ  matching point to matching point'), (xe0 + xe1) / 2, 494, COL.white, 24);
    WV.dot(c, XM, RY - disp(XM, tw), { r: 10 });
    M3.caption(c, fin(s, 5, 7.0, 0.6), L('相鄰兩波峰、兩波谷、兩對應點的距離，都是一個波長', 'Neighboring crests, troughs or matching points: one λ apart'), COL.yellow, 480, 40, 24);
  }

  W5.register('wtrans', {
    canvas: 'cvs-wtrans',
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
