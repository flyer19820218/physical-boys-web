/* ==================================================================
   waves_1_period_1211_v1.js ｜ waves_1 分頁 4「波源抖一次，波會往前走多遠？」（週期與波長）
   5 步：1 ¼ 週期　2 ½ 週期　3 ¾ 週期　4 一個週期　5 週期與頻率
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   全課同一條繩、同一個「波的時間」τ（單位：週期 T）：
     位移 ＝ WV.wave(x, τ, {A, lambda:LAM, T:1, x0:X0, start:0})，波源先往上（¼T 到波峰）。
     波前位置 ＝ X0 ＋ τ·LAM（波速＝λ/T，全課一致）。
     第 1～4 步各把 τ 從 (n−1)/4 慢動作播到 n/4（2.4 秒，等速），然後定格標註；
     第 5 步 τ 從 1 播到 2（3.6 秒），再定格講 T 與 f。
   畫面：左 March 抓繩端（波源，橘圈）；繩下方黃色尺＝波前累積距離（¼λ、½λ…）；右上時鐘＝時間進度（¼T…）。
   前面幾步的繩形以淡虛線留著比較；波源以前停過的位置留淡橘圈。
   March：沿用 wtrans 的作法（touch_ready 圖，前臂那一塊以袖口為軸轉＋平移，手掌落在繩端；不畫手）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin;

  M3.preload(['touch_ready']);

  /* ── 版面常數 ── */
  const STEPS = [9, 9, 9, 10, 10.5];
  const SC = 0.774, MX = 66, BASE = 482;
  const IMG = { cx: 70, sole: 471, root: [104, 193], palm: [183, 174] };
  const X0 = MX + (IMG.palm[0] - IMG.cx) * SC;          /* 波源（繩端）x ≈ 153.5 */
  const RY = BASE - (IMG.sole - IMG.palm[1]) * SC;       /* 平衡位置 y ≈ 252 */
  const A = 85, LAM = 360;                               /* 振幅、波長（px） */
  const RL = 392, RLAB = 424;                            /* 尺的 y、尺上刻度字的 y */
  const CK = { x: 866, y: 118, r: 60 };                  /* 時鐘 */
  const XEND = 950;
  const C_SRC = COL.orange, C_TIME = COL.pink, C_GO = WV.C.go;
  const RUN0 = 0.8, RUN1 = 3.2;                          /* 第 1～4 步慢動作的起訖秒 */
  const R5_0 = 0.6, R5_1 = 4.2;                          /* 第 5 步 τ 1→2 */

  const WOPT = { A: 1, lambda: LAM, T: 1, x0: X0, start: 0 };
  const disp = (x, tau) => A * WV.wave(x, tau, WOPT);
  const srcY = tau => RY - disp(X0 + 0.0001, tau);
  const QZH = ['0', '¼', '½', '¾', '1', '1¼', '1½', '1¾', '2'];

  /* 每一步的 τ */
  function tauOf(s) {
    if (s.n <= 4) return (s.n - 1) / 4 + clamp01((s.u - RUN0) / (RUN1 - RUN0)) / 4;
    return 1 + clamp01((s.u - R5_0) / (R5_1 - R5_0));
  }
  const qLabel = q => QZH[q] + ' T';

  /* ── March（前臂跟著繩端上下；與 wtrans 同法） ── */
  const SLEEVE = '#345078', SLEEVE_INK = '#141a26';
  function march(c, D) {
    const im = M3.marchImg('touch_ready'); if (!im) return { x: X0, y: RY - D };
    const left = MX - IMG.cx * SC, top = BASE - IMG.sole * SC;
    const [rx, ry] = IMG.root, vx = IMG.palm[0] - rx, vy = IMG.palm[1] - ry;
    const Do = D / SC;
    const phi = -Math.max(-0.3, Math.min(0.3, Do * 0.006));
    const yr = vx * Math.sin(phi) + vy * Math.cos(phi), xr = vx * Math.cos(phi) - vy * Math.sin(phi);
    const t = (vy - Do) - yr;
    const palm = { x: left + (rx + xr) * SC, y: top + (ry + yr + t) * SC };
    const pieceClip = () => { c.rect(104, 150, 110, 64); c.rect(130, 136, 84, 14); };
    c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK;
    c.beginPath(); c.ellipse(MX, BASE + 3, 58, 7, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(left, top); c.scale(SC, SC);
    const sx = 88, sy = ry, ex = rx + 4, ey = ry + t;
    c.lineCap = 'round';
    c.strokeStyle = SLEEVE_INK; c.lineWidth = 34; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = SLEEVE; c.lineWidth = 27; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
    c.save(); c.translate(rx, ry + t); c.rotate(phi); c.translate(-rx, -ry);
    c.beginPath(); pieceClip(); c.clip(); c.drawImage(im, 0, 0); c.restore();
    c.beginPath(); c.rect(0, 0, im.naturalWidth, im.naturalHeight); pieceClip(); c.clip('evenodd');
    c.drawImage(im, 0, 0);
    c.restore();
    return palm;
  }

  /* ── 繩 ── */
  function rope(c, tau, palm) {
    const path = () => {
      c.beginPath(); c.moveTo(palm.x - 4, palm.y);
      for (let x = X0 + 3; x <= XEND + 0.1; x += 3) c.lineTo(x, RY - disp(x, tau));
    };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    path(); c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 11; c.stroke();
    path(); c.strokeStyle = '#efe6cf'; c.lineWidth = 7; c.stroke();
    c.restore();
  }
  /* 前一步的繩形（淡虛線，只畫已經有波的那一段） */
  function ghost(c, tau, a) {
    M3.withA(c, a, () => {
      const xe = X0 + tau * LAM;
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.42)'; c.lineWidth = 3; c.setLineDash([9, 8]); c.lineJoin = 'round';
      c.beginPath();
      for (let x = X0; x <= xe + 0.1; x += 3) { const y = RY - disp(Math.min(x, xe), tau); if (x === X0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke(); c.restore();
    });
  }

  /* 平衡位置虛線 */
  function eqLine(c) {
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.setLineDash([10, 9]);
    c.beginPath(); c.moveTo(X0 + 6, RY); c.lineTo(XEND, RY); c.stroke(); c.restore();
  }

  /* 波源：橘圈＋上下範圍短線；以前停過的位置留淡橘圈 */
  function sourceMark(c, palm, pastQ) {
    WV.range(c, X0, RY - A, RY + A, { col: C_SRC, w: 46, a: 0.75 });
    pastQ.forEach(q => M3.withA(c, 0.45, () => {
      c.save(); c.strokeStyle = C_SRC; c.lineWidth = 2.5; c.setLineDash([4, 4]);
      c.beginPath(); c.arc(X0, srcY(q / 4), 13, 0, TAU); c.stroke(); c.restore();
    }));
    W5.glow(c, palm.x, palm.y, 34, C_SRC, 0.35);
    c.save(); c.strokeStyle = C_SRC; c.lineWidth = 4; c.beginPath(); c.arc(X0, palm.y, 15, 0, TAU); c.stroke(); c.restore();
  }

  /* 垂直量測（振幅）：x，y0→y1，橘色，兩端短橫線＋旁邊 A */
  function ampMeasure(c, x, y0, y1, a) {
    M3.withA(c, a, () => {
      W5.arrow(c, x, y0, x, y1, C_SRC, 5, 14);
      c.save(); c.strokeStyle = C_SRC; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 13, y0); c.lineTo(x + 13, y0); c.moveTo(x - 13, y1); c.lineTo(x + 13, y1); c.stroke(); c.restore();
    });
    T(c, a, 'A', x + 28, (y0 + y1) / 2, C_SRC, 30);
  }

  /* 時鐘：一圈＝1 T；tau 0..2；第 2 圈時外圈畫一整圈表示第 1 圈完成 */
  function clock(c, tau, label, a) {
    const { x, y, r } = CK;
    M3.withA(c, a, () => {
      c.save();
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(11,26,21,0.9)'; c.fill();
      const fr = tau <= 1 ? tau : tau - 1;
      if (fr > 0.001) {
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * fr); c.closePath();
        c.fillStyle = W5.rgba(C_TIME, 0.42); c.fill();
      }
      c.lineWidth = 3; c.strokeStyle = COL.white; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      if (tau > 1.0001) { c.lineWidth = 5; c.strokeStyle = C_TIME; c.beginPath(); c.arc(x, y, r + 7, 0, TAU); c.stroke(); }
      for (let k = 0; k < 4; k++) {
        const an = -Math.PI / 2 + k * Math.PI / 2;
        c.lineWidth = 4; c.strokeStyle = COL.white;
        c.beginPath(); c.moveTo(x + Math.cos(an) * (r - 12), y + Math.sin(an) * (r - 12)); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); c.stroke();
      }
      c.restore();
    });
    T(c, a, label, x, y + 2, COL.white, 28);
  }

  /* 尺：波前累積距離。maxQ＝畫到第幾個 ¼λ 刻度；reachedQ＝已到達的刻度；cur＝目前定格的刻度（pill）；onlyWhole 只標整數 λ */
  function ruler(c, o) {
    const front = o.front, maxQ = o.maxQ;
    const xe = X0 + maxQ * LAM / 4;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(X0, RL); c.lineTo(xe, RL); c.stroke();
    for (let k = 0; k <= maxQ; k++) {
      const x = X0 + k * LAM / 4, big = k % 4 === 0;
      c.beginPath(); c.moveTo(x, RL - (big ? 14 : 10)); c.lineTo(x, RL + (big ? 14 : 10)); c.stroke();
    }
    c.restore();
    /* 黃色：波已經走過的距離 */
    if (front - X0 > 16) {
      W5.glow(c, (X0 + front) / 2, RL, (front - X0) * 0.55, C_GO, 0.10);
      W5.arrow(c, X0, RL, front, RL, C_GO, 8, 20);
    }
    for (let k = 0; k <= maxQ; k++) {
      if (o.onlyWhole && k % 4 !== 0) continue;
      if (k > o.reachedQ) continue;
      const x = X0 + k * LAM / 4, str = k === 0 ? '0' : QZH[k] + ' λ';
      if (k === o.cur && k > 0) P(c, o.curA, str, x, RLAB + 4, C_GO, 28);
      if (!(k === o.cur && o.curA > 0.98)) T(c, k === o.cur && k > 0 ? 1 - o.curA : 1, str, x, RLAB, k === 0 ? COL.dim : 'rgba(255,224,102,0.7)', 24);
    }
  }

  /* 波前：黃色虛線＋「波前」 */
  function frontMark(c, front, a, labelA) {
    if (front - X0 < 4) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C_GO; c.lineWidth = 3; c.setLineDash([7, 7]);
      c.beginPath(); c.moveTo(front, front > 760 ? 196 : 158); c.lineTo(front, RL - 16); c.stroke(); c.restore();
    });
    T(c, a * labelA, L('波前', 'Wave front'), front, 140, C_GO, 24);
  }

  /* ── 共用場景 ── */
  function scene(c, s, tau, o) {
    o = o || {};
    /* 地面（只在 March 腳下） */
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, BASE + 2); c.lineTo(230, BASE + 2); c.stroke(); c.restore();
    eqLine(c);
    (o.ghosts || []).forEach(q => ghost(c, q / 4, 1));
    const palm = march(c, disp(X0 + 0.0001, tau));
    rope(c, tau, palm);
    sourceMark(c, palm, o.pastQ || []);
    const front = X0 + tau * LAM;
    frontMark(c, front, 1, o.frontLabelA == null ? 1 : o.frontLabelA);
    return { palm, front };
  }

  /* ═══════════ 第 1～4 步：每步 ¼ T ═══════════ */
  const SRC_TXT = () => [
    null,
    [L('波源：平衡位置 → 波峰（移動 1 個振幅）', 'Source: equilibrium → crest (1 amplitude)')],
    [L('波源：波峰 → 平衡位置（又 1 個振幅）', 'Source: crest → equilibrium (1 more amplitude)')],
    [L('波源：平衡位置 → 波谷（又 1 個振幅）', 'Source: equilibrium → trough (1 more amplitude)')],
    [L('波源：波谷 → 回到平衡位置', 'Source: trough → back to equilibrium')]
  ];
  const HEAD = () => [
    null,
    L('經過 ¼ T，波走到哪裡？', 'After ¼ T, where is the wave?'),
    L('經過 ½ T，波走到哪裡？', 'After ½ T, where is the wave?'),
    L('經過 ¾ T，波走到哪裡？', 'After ¾ T, where is the wave?'),
    L('經過 1 T：完整抖了一次', 'After 1 T: one full shake')
  ];
  const CAP = () => [
    null,
    L('經過 ¼ T，波前進 ¼ λ', 'After ¼ T, the wave moves ¼ λ'),
    L('經過 ½ T，波前進 ½ λ', 'After ½ T, the wave moves ½ λ'),
    L('經過 ¾ T，波前進 ¾ λ', 'After ¾ T, the wave moves ¾ λ'),
    L('經過 1 個週期 T，波剛好前進 1 個波長 λ', 'After one period T, the wave moves exactly one wavelength λ')
  ];

  function quarterStep(c, s) {
    const n = s.n, u = s.u, tau = tauOf(s);
    const past = []; for (let q = 1; q < n; q++) past.push(q);
    const done = u >= RUN1;
    P(c, 0.3 + 0.7 * s.k, HEAD()[n], 480, 40, COL.white, 28);
    const sc = scene(c, s, tau, { ghosts: past, pastQ: past });
    /* 定格後：振幅量測、波源說明 */
    const aS = fin(s, n, RUN1 + 0.3, 0.5);
    const y0 = srcY((n - 1) / 4), y1 = srcY(n / 4);
    ampMeasure(c, X0 + 40, y0, y1, aS);
    T(c, aS, SRC_TXT()[n][0], 24, 96, C_SRC, 24, 'left');
    /* 尺 */
    const reachedQ = Math.floor(tau * 4 + 1e-6);
    ruler(c, { front: sc.front, maxQ: 4, reachedQ, cur: done ? n : -1, curA: fin(s, n, RUN1 + 0.9, 0.5) });
    /* 時鐘 */
    clock(c, tau, done ? qLabel(n) : (n === 1 && u < RUN0 ? '0' : qLabel(n - 1)), 1);
    /* 第 4 步：抖完一次 */
    if (n === 4) T(c, fin(s, 4, RUN1 + 1.4, 0.5), L('抖 1 次', '1 shake'), CK.x - CK.r - 18, CK.y, C_TIME, 26, 'right');
    else T(c, 1, L('時間', 'Time'), CK.x - CK.r - 18, CK.y, COL.dim, 24, 'right');
    /* 結論 */
    M3.caption(c, fin(s, n, n === 4 ? RUN1 + 2.6 : RUN1 + 2.2, 0.6), CAP()[n], C_GO, 480, 492, n === 4 ? 26 : 28);
  }

  /* ═══════════ 第 5 步：週期與頻率 ═══════════ */
  function step5(c, s) {
    const u = s.u, tau = tauOf(s), done = u >= R5_1;
    const aDef = fin(s, 5, R5_1 + 0.4, 0.5);
    P(c, 1 - aDef, L('繼續抖：第 2 次', 'Keep shaking: shake #2'), 480, 40, COL.white, 28);
    P(c, aDef, L('週期 T：抖 1 次的時間　頻率 f：每秒抖幾次', 'T: time for 1 shake    f: shakes per second'), 480, 40, COL.white, 24);
    const front = X0 + tau * LAM;
    const sc = scene(c, s, tau, { pastQ: [1, 2, 3], frontLabelA: clamp01((720 - front) / 60) });
    /* 尺：延伸到 2λ，只標整數 λ */
    ruler(c, { front: sc.front, maxQ: 8, reachedQ: Math.floor(tau * 4 + 1e-6), cur: done ? 8 : 4, curA: done ? fin(s, 5, R5_1 + 0.2, 0.5) : 0, onlyWhole: true });
    /* 時鐘：第 2 圈 */
    clock(c, tau, done ? '2 T' : (u < R5_0 ? '1 T' : '1 T +'), 1);
    T(c, 1 - fin(s, 5, R5_1, 0.4), u < R5_0 ? L('抖 1 次', '1 shake') : L('抖第 2 次…', 'Shake #2…'), CK.x - CK.r - 18, CK.y, C_TIME, 26, 'right');
    T(c, fin(s, 5, R5_1, 0.4), L('抖 2 次', '2 shakes'), CK.x - CK.r - 18, CK.y, C_TIME, 26, 'right');
    /* 2T → 2λ（過渡字卡），之後換成例子 */
    const aMid = fin(s, 5, R5_1 + 0.3, 0.5) * (1 - fin(s, 5, 6.9, 0.4));
    M3.caption(c, aMid, L('抖 2 次（2 T），波前進 2 λ', '2 shakes (2 T): the wave moves 2 λ'), C_GO, 480, 492, 28);
    /* f = 1 ÷ T */
    P(c, fin(s, 5, 5.6, 0.5), 'f ＝ 1 ÷ T', 430, 100, C_TIME, 32);
    /* 例子 */
    M3.caption(c, fin(s, 5, 7.2, 0.6), L('例：1 秒抖 2 次 → f ＝ 2 Hz，T ＝ 1 ÷ 2 ＝ 0.5 s', 'e.g. 2 shakes in 1 s → f = 2 Hz, T = 1 ÷ 2 = 0.5 s'), C_TIME, 480, 492, 26);
  }

  W5.register('wperiod', {
    canvas: 'cvs-wperiod',
    steps: STEPS,
    draw(c, s) {
      if (s.n <= 4) quarterStep(c, s);
      else step5(c, s);
    }
  });
})();
