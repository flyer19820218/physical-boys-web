/* ==================================================================
   waves_2_speed_1212_v1.js ｜ waves_2 分頁 1「講話很快，聲音為什麼沒比較早到？」（波速 v ＝ f × λ）
   5 步：1 一秒幾個波　2 每個波多長　3 一秒走多遠　4 抖更快　5 換介質
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   尺度：1 cm ＝ 36 px；繩端（波源）x＝100＝尺的 0 cm。
     介質甲：v＝12 cm/s＝432 px/s。f＝3 Hz → λ＝4 cm＝144 px；f＝5 Hz → λ＝2.4 cm＝86.4 px。
     介質乙：v＝20 cm/s＝720 px/s。f＝5 Hz → λ＝4 cm＝144 px。
   位移一律 WV.wave(x, ts, {A, lambda, T, x0:X0, start:0})；ts＝秒錶讀數（模擬時間 0～1 s）。
   「1 秒」用慢動作播 5 秒（秒錶顯示的是模擬時間，畫面標「慢動作」）。
   第 n 個波（n＝1,2,…）是 ts∈[(n−1)T, nT] 發出的那一段，在繩上占 d∈[v(ts−nT), v(ts−(n−1)T)]。
   波源（2026-12-11 老師：不畫人、不畫手）：橘色握柄沿直立導軌上下動。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 版面常數 ── */
  const STEPS = [10, 9, 11, 10.5, 11];
  const CM = 36;                             /* 1 cm ＝ 36 px */
  const X0 = 100;                            /* 波源＝尺的 0 cm */
  const RY = 215;                            /* 繩的平衡位置 y */
  const A = 44;                              /* 波幅 px */
  const RAIL = A + 14;
  const SLOW = 5;                            /* 1 秒的波用 5 秒慢動作播 */
  const RUL_Y = 318, RUL_H = 54, RUL_CM = 22; /* 尺：上緣 y、高、刻到 22 cm */
  const SEG_Y = 280, SEG_H = 30;             /* 「一段一段排好」那一列 */
  const NOTE_Y = 392;                        /* 尺下方的小字（波前讀數） */
  const F1_Y = 432, F2_Y = 488;              /* 底部兩列算式／結論 */
  const C_F = COL.teal, C_LAM = COL.green, C_V = COL.yellow, C_SRC = COL.orange;
  const xcm = cm => X0 + cm * CM;

  /* 三種情況（介質、頻率） */
  const MED1 = { v: 12, name: () => L('介質甲', 'Medium 1') };
  const MED2 = { v: 20, name: () => L('介質乙', 'Medium 2') };
  const CASE = {
    a: { f: 3, lam: 4, med: MED1 },
    b: { f: 5, lam: 2.4, med: MED1 },
    c: { f: 5, lam: 4, med: MED2 }
  };
  const wopt = k => ({ A, lambda: k.lam * CM, T: 1 / k.f, x0: X0, start: 0 });
  const disp = (x, ts, k) => WV.wave(x, ts, wopt(k));
  const vpx = k => k.med.v * CM;
  const nDone = (ts, k) => Math.floor(ts * k.f + 1e-6);          /* 已完成幾個波 */
  const fmt = (v, d) => v.toFixed(d == null ? 1 : d);

  /* 秒錶讀數：u 從 a 開始用 SLOW 秒跑完 0→1 s */
  const simT = (u, a) => clamp01((u - a) / SLOW);

  /* ═══════════ 畫法 ═══════════ */
  /* 波源導軌＋握柄 */
  function source(c, y) {
    c.save();
    W5.rr(c, X0 - 7, RY - RAIL, 14, 2 * RAIL, 7); c.fillStyle = 'rgba(11,26,21,0.85)'; c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.25)'; c.beginPath(); c.moveTo(X0, RY - RAIL + 8); c.lineTo(X0, RY + RAIL - 8); c.stroke();
    c.restore();
    T(c, 1, L('波源', 'Source'), X0 - 22, RY, C_SRC, 22, 'right');
    W5.glow(c, X0, y, 30, C_SRC, 0.3);
    c.save(); W5.rr(c, X0 - 15, y - 13, 30, 26, 7); c.fillStyle = C_SRC; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(X0, y, 4, 0, TAU); c.fillStyle = 'rgba(11,26,21,0.7)'; c.fill(); c.restore();
  }

  /* 繩：介質甲＝米白編織繩；介質乙＝較粗的藍灰色橡膠管（斜紋） */
  function rope(c, ts, k, a) {
    const y0 = RY - disp(X0, ts, k);
    const path = () => { c.beginPath(); c.moveTo(X0, y0); for (let x = X0 + 3; x <= 960.1; x += 3) c.lineTo(x, RY - disp(x, ts, k)); };
    M3.withA(c, a == null ? 1 : a, () => {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      if (k.med === MED1) {
        path(); c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 10; c.stroke();
        path(); c.strokeStyle = '#efe6cf'; c.lineWidth = 6; c.stroke();
        c.setLineDash([3, 9]); path(); c.strokeStyle = 'rgba(150,128,90,0.55)'; c.lineWidth = 2; c.stroke();
      } else {
        path(); c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 15; c.stroke();
        path(); c.strokeStyle = '#8fb8de'; c.lineWidth = 11; c.stroke();
        path(); c.strokeStyle = 'rgba(220,238,255,0.55)'; c.lineWidth = 3; c.stroke();
        c.setLineDash([5, 7]); path(); c.strokeStyle = 'rgba(40,80,120,0.55)'; c.lineWidth = 7; c.stroke();
      }
      c.restore();
    });
    return y0;
  }

  /* 介質名稱（繩子右端下方） */
  function medLabel(c, k, a) { T(c, a, k.med.name(), 944, RY + 40, COL.white, 24, 'right'); }

  /* 每個完成的波：分界虛線＋上方編號 */
  function waveMarks(c, ts, k, a, post) {
    const n = nDone(ts, k), v = vpx(k), Tp = 1 / k.f;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(77,210,255,0.45)'; c.lineWidth = 2; c.setLineDash([5, 6]);
      for (let j = 1; j <= n; j++) {
        const x = X0 + v * (ts - j * Tp);
        if (x > X0 + 1) { c.beginPath(); c.moveTo(x, RY - A - 8); c.lineTo(x, RY + A + 8); c.stroke(); }
      }
      c.restore();
    });
    for (let j = 1; j <= n; j++) {
      const x = X0 + v * (ts - (j - 0.5) * Tp);
      const age = (ts - j * Tp) * SLOW;                /* 完成後過了幾秒（實際時間） */
      const aj = a * ease(clamp01((age + (post || 0)) / 0.35 + 0.02));
      T(c, aj, String(j), x, RY - A - 28, C_F, 24, 'center', true);
    }
  }

  /* 尺（公分） */
  function ruler(c, hi) {
    c.save();
    W5.rr(c, X0 - 24, RUL_Y, xcm(RUL_CM) - X0 + 76, RUL_H, 8);
    c.fillStyle = 'rgba(30,62,52,0.95)'; c.fill(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.stroke();
    if (hi) hi.forEach(h => M3.withA(c, h.a, () => {
      c.fillStyle = W5.rgba(h.col, h.al || 0.32); c.fillRect(xcm(h.from), RUL_Y + 2, (h.to - h.from) * CM, RUL_H - 4);
    }));
    c.strokeStyle = 'rgba(246,243,234,0.9)';
    for (let i = 0; i <= RUL_CM * 2; i++) {
      const x = X0 + i * CM / 2, big = i % 2 === 0;
      c.lineWidth = big ? 2.5 : 1.5;
      c.beginPath(); c.moveTo(x, RUL_Y); c.lineTo(x, RUL_Y + (big ? (i % 4 === 0 ? 18 : 13) : 8)); c.stroke();
    }
    c.restore();
    for (let cm = 0; cm <= RUL_CM; cm += 2) T(c, 1, String(cm), xcm(cm), RUL_Y + 36, COL.white, 22, 'center', true);
    T(c, 1, 'cm', xcm(RUL_CM) + 26, RUL_Y + 36, COL.dim, 22, 'left', true);
  }

  /* 秒錶（左上）：模擬時間 ts；tag＝右邊的小字（慢動作／定格） */
  function stopwatch(c, ts, tag) {
    const x = 18, y = 64, w = 256, h = 56, cx = 46, cy = y + h / 2 + 2;
    c.save(); W5.rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(11,26,21,0.75)'; c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = COL.teal; c.fillRect(cx - 4, cy - 25, 8, 5);
    c.beginPath(); c.arc(cx, cy, 17, 0, TAU); c.fillStyle = '#10302a'; c.fill(); c.strokeStyle = COL.teal; c.lineWidth = 3; c.stroke();
    const ang = -Math.PI / 2 + TAU * ts;
    c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12 * Math.cos(ang), cy + 12 * Math.sin(ang)); c.stroke();
    c.restore();
    const shown = Math.floor(ts * 10 + 1e-6) / 10;
    T(c, 1, fmt(shown) + ' s', 74, y + h / 2, COL.white, 30, 'left', true);
    if (tag) T(c, 1, tag, 182, y + h / 2, COL.dim, 22, 'left');
  }
  const slowTag = () => L('慢動作', 'slow-mo');

  /* 計數（右上） */
  function counter(c, n, flash) {
    if (flash > 0.02) W5.glow(c, 860, 92, 90, C_F, 0.35 * flash);
    P(c, 1, L('波的個數：', 'Waves: ') + n, 944, 92, C_F, 24, 'right');
  }

  /* 波前記號（黃）：從繩上方一條細線到尺上緣＋尺上三角形；尺下方讀數 */
  function front(c, x, a, reading) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C_V; c.lineWidth = 2.5; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(x, RY - A - 14); c.lineTo(x, RUL_Y); c.stroke(); c.restore();
      W5.glow(c, x, RUL_Y, 26, C_V, 0.45);
      c.save(); c.fillStyle = C_V; c.beginPath(); c.moveTo(x, RUL_Y + 4); c.lineTo(x - 11, RUL_Y - 14); c.lineTo(x + 11, RUL_Y - 14); c.closePath(); c.fill(); c.restore();
    });
    T(c, a, reading, x, NOTE_Y, C_V, 24, 'center');
  }

  /* 「一段一段排好」：n 段、每段 lam cm，從 0 cm 排起；label 每段的字 */
  function segRow(c, s, n, lam, t0, label, gap) {
    for (let j = 0; j < n; j++) {
      const a = fin(s, s.n, t0 + j * (gap || 0.4), 0.35);
      if (a <= 0.02) continue;
      const x0 = xcm(j * lam), w = lam * CM, dy = (1 - a) * -18;
      M3.withA(c, a, () => {
        c.save(); W5.rr(c, x0 + 2, SEG_Y + dy, w - 4, SEG_H, 7);
        c.fillStyle = W5.rgba(C_LAM, 0.28); c.fill(); c.strokeStyle = C_LAM; c.lineWidth = 2.5; c.stroke(); c.restore();
      });
      T(c, a, label, x0 + w / 2, SEG_Y + SEG_H / 2 + dy + 1, COL.white, 22, 'center', true);
    }
  }

  /* 波峰圈 */
  function ring(c, x, y, col, a) {
    M3.withA(c, a, () => {
      W5.glow(c, x, y, 32, col, 0.45);
      c.save(); c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.stroke(); c.restore();
    });
  }

  /* 完整場景：繩＋波源＋（可選）編號 */
  function scene(c, ts, k, o) {
    o = o || {};
    if (o.prev) rope(c, o.prevTs, o.prev, o.prevA);
    const y0 = rope(c, ts, k, o.ropeA);
    source(c, y0);
    if (o.marks !== false) waveMarks(c, ts, k, o.marksA == null ? 1 : o.marksA, o.post == null ? 9 : o.post);
  }

  function title(c, s, zh, en) { P(c, 0.3 + 0.7 * s.k, L(zh, en), 480, 40, COL.white, 26); }

  /* ═══════════ 第 1 步：一秒幾個波 ═══════════ */
  function step1(c, s) {
    const u = s.u, k = CASE.a, ts = simT(u, 1.0);
    title(c, s, '1 秒內，波源產生幾個波？', 'How many waves does the source make in 1 s?');
    ruler(c);
    scene(c, ts, k, { post: Math.max(0, u - 1.0 - SLOW) });
    medLabel(c, k, 1);
    stopwatch(c, ts, ts >= 1 ? L('停', 'stop') : slowTag());
    const n = nDone(ts, k), flash = n > 0 ? clamp01(1 - ((ts - n / k.f) * SLOW) / 0.6) : 0;
    counter(c, n, flash);
    M3.caption(c, fin(s, 1, 6.6, 0.6), L('頻率 f ＝ 3 Hz（1 秒產生 3 個波）', 'Frequency f = 3 Hz (3 waves in 1 s)'), C_F, 480, F1_Y, 26);
    T(c, fin(s, 1, 7.4, 0.6), L('頻率 f：波源 1 秒振動幾次、產生幾個波', 'Frequency f: vibrations (waves) per second'), 480, F2_Y, COL.white, 24);
  }

  /* ═══════════ 第 2 步：每個波多長（ts＝1.0 定格） ═══════════ */
  /* ts＝1：波峰在 d＝v(1 − T/4 − jT)＝396、252、108 px → 11、7、3 cm */
  function step2(c, s) {
    const u = s.u, k = CASE.a, ts = 1;
    title(c, s, '每個波有多長？用尺量一量', 'How long is one wave? Measure it');
    const xa = xcm(7), xb = xcm(11), yc = RY - A;
    const aH = fin(s, 2, 2.4, 0.5);
    ruler(c, [{ from: 7, to: 11, col: C_LAM, a: aH, al: 0.45 }]);
    scene(c, ts, k, { marksA: 1 - fin(s, 2, 0.6, 0.5) });
    medLabel(c, k, 1);
    stopwatch(c, ts, L('定格', 'paused'));
    counter(c, 3, 0);
    /* 1 兩個相鄰波峰 */
    const a1 = fin(s, 2, 0.8, 0.5);
    ring(c, xa, yc, C_LAM, a1); ring(c, xb, yc, C_LAM, a1);
    /* 2 往下對到尺 */
    const g2 = ease(seg(u, 1.4, 2.2));
    M3.withA(c, fin(s, 2, 1.4, 0.3), () => {
      c.save(); c.strokeStyle = C_LAM; c.lineWidth = 2.5; c.setLineDash([7, 6]);
      const yEnd = lerp(yc + 14, RUL_Y + 2, g2);
      c.beginPath(); c.moveTo(xa, yc + 14); c.lineTo(xa, yEnd); c.moveTo(xb, yc + 14); c.lineTo(xb, yEnd); c.stroke(); c.restore();
    });
    T(c, fin(s, 2, 2.4, 0.4), '7', xa, NOTE_Y, C_LAM, 24, 'center', true);
    T(c, fin(s, 2, 2.4, 0.4), '11', xb, NOTE_Y, C_LAM, 24, 'center', true);
    /* 3 上方括號 */
    const a3 = fin(s, 2, 3.2, 0.4), g3 = ease(seg(u, 3.2, 4.0)), yb = 138, xm = (xa + xb) / 2, hw = (xb - xa) / 2 * g3;
    M3.withA(c, a3, () => {
      c.save(); c.strokeStyle = C_LAM; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(xm - hw, yb + 18); c.lineTo(xm - hw, yb); c.lineTo(xm + hw, yb); c.lineTo(xm + hw, yb + 18); c.stroke();
      c.setLineDash([4, 6]); c.lineWidth = 2; c.globalAlpha *= 0.7;
      c.beginPath(); c.moveTo(xm - hw, yb + 18); c.lineTo(xm - hw, yc - 14); c.moveTo(xm + hw, yb + 18); c.lineTo(xm + hw, yc - 14); c.stroke();
      c.restore();
    });
    P(c, fin(s, 2, 4.1, 0.5), L('波長 λ ＝ 4 cm', 'Wavelength λ = 4 cm'), xm, 104, C_LAM, 24);
    M3.caption(c, fin(s, 2, 5.2, 0.6), L('尺上讀：11 cm − 7 cm ＝ 4 cm', 'On the ruler: 11 cm − 7 cm = 4 cm'), C_LAM, 480, F1_Y, 26);
    T(c, fin(s, 2, 6.2, 0.6), L('波長 λ：波峰到下一個波峰的距離', 'Wavelength λ: crest to the next crest'), 480, F2_Y, COL.white, 24);
  }

  /* ═══════════ 第 3、4、5 步共用：1 秒的波往前跑 ═══════════ */
  function runPart(c, s, k, t0, extra) {
    const ts = simT(s.u, t0), v = vpx(k);
    extra = extra || {};
    extra.post = Math.max(0, s.u - t0 - SLOW);
    scene(c, ts, k, extra);
    medLabel(c, k, extra.labelA == null ? 1 : extra.labelA);
    stopwatch(c, ts, ts >= 1 ? L('停', 'stop') : slowTag());
    const n = nDone(ts, k), flash = n > 0 ? clamp01(1 - ((ts - n / k.f) * SLOW) / 0.6) : 0;
    counter(c, n, flash);
    const xf = X0 + v * ts, done = ts >= 1;
    const rd = done ? L('波前 ', 'Front ') + k.med.v + ' cm' : L('波前', 'Front');
    front(c, xf, fin(s, s.n, t0 + 0.05, 0.3), rd);
    return ts;
  }

  /* ═══════════ 第 3 步：一秒走多遠 ═══════════ */
  function step3(c, s) {
    const k = CASE.a, t0 = 0.6;
    title(c, s, '1 秒內，波前跑了多遠？', 'How far does the wave go in 1 s?');
    const aH = fin(s, 3, t0 + SLOW + 0.1, 0.4);
    ruler(c, [{ from: 0, to: 12, col: C_V, a: aH, al: 0.22 }]);
    runPart(c, s, k, t0);
    segRow(c, s, 3, 4, 5.9, '4 cm', 0.45);
    M3.caption(c, fin(s, 3, 7.3, 0.5), L('3 個波 × 4 cm ＝ 12 cm', '3 waves × 4 cm = 12 cm'), C_LAM, 480, F1_Y, 26);
    M3.caption(c, fin(s, 3, 8.6, 0.6), L('波速 v ＝ f × λ ＝ 3 × 4 ＝ 12 cm/s', 'Wave speed v = f × λ = 3 × 4 = 12 cm/s'), C_V, 480, F2_Y, 26);
  }

  /* ═══════════ 第 4 步：抖更快（同一條繩） ═══════════ */
  function step4(c, s) {
    const k = CASE.b, t0 = 0.6;
    title(c, s, '抖更快：1 秒 5 個波（同一條繩）', 'Shake faster: 5 waves in 1 s (same rope)');
    const aH = fin(s, 4, t0 + SLOW + 0.1, 0.4);
    ruler(c, [{ from: 0, to: 12, col: C_V, a: aH, al: 0.22 }]);
    runPart(c, s, k, t0);
    segRow(c, s, 5, 2.4, 5.9, '2.4', 0.3);
    P(c, fin(s, 4, 7.0, 0.5), L('波速不變 → λ ＝ 12 ÷ 5 ＝ 2.4 cm', 'Same v → λ = 12 ÷ 5 = 2.4 cm'), 480, 108, C_LAM, 24);
    M3.caption(c, fin(s, 4, 7.6, 0.5), L('5 個波 × 2.4 cm ＝ 12 cm', '5 waves × 2.4 cm = 12 cm'), C_LAM, 300, F1_Y, 26);
    M3.caption(c, fin(s, 4, 9.0, 0.6), L('頻率變大，波長變短，波速不變', 'Higher f, shorter λ, same v'), C_V, 300, F2_Y, 26);
    compare(c, fin(s, 4, 8.2, 0.6));
  }
  /* 第 3 步 vs 第 4 步 比較小表（右下） */
  function compare(c, a) {
    if (a <= 0.02) return;
    const x = 612, y = 398, w = 332, h = 136;
    M3.withA(c, a, () => {
      W5.rr(c, x, y, w, h, 14); c.fillStyle = 'rgba(11,26,21,0.85)'; c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
    });
    const lx = x + 18, vx = x + 150, r0 = y + 24, dr = 30;
    T(c, a, L('3 Hz → 5 Hz（同一條繩）', '3 Hz → 5 Hz (same rope)'), x + w / 2, r0, COL.dim, 22);
    const rows = [
      [L('頻率 f', 'freq. f'), '3 → 5 Hz', C_F],
      [L('波長 λ', 'length λ'), '4 → 2.4 cm', C_LAM],
      [L('波速 v', 'speed v'), '12 → 12 cm/s', C_V]
    ];
    rows.forEach((r, i) => {
      T(c, a, r[0], lx, r0 + dr * (i + 1), r[2], 22, 'left');
      T(c, a, r[1], vx, r0 + dr * (i + 1), r[2], 22, 'left', true);
    });
  }

  /* ═══════════ 第 5 步：換介質 ═══════════ */
  function step5(c, s) {
    const u = s.u, k = CASE.c, t0 = 1.4;
    title(c, s, '換一條繩（介質乙）：波速變了嗎？', 'A new rope (another medium): does v change?');
    const aH = fin(s, 5, t0 + SLOW + 0.1, 0.4), aOld = fin(s, 5, 7.0, 0.5);
    ruler(c, [{ from: 0, to: 12, col: COL.white, a: aOld, al: 0.16 }, { from: 12, to: 20, col: C_V, a: aH, al: 0.22 }, { from: 0, to: 12, col: C_V, a: aH, al: 0.12 }]);
    /* 換繩：0～1.2 秒舊繩（介質甲，靜止）淡出、新繩淡入 */
    const sw = ease(seg(u, 0.2, 1.1));
    runPart(c, s, k, t0, { prev: CASE.a, prevTs: 0, prevA: 1 - sw, ropeA: sw, labelA: ease(seg(u, 0.65, 1.1)) });
    T(c, 1 - ease(seg(u, 0.2, 0.6)), MED1.name(), 944, RY + 40, COL.white, 24, 'right');
    /* 介質甲的 12 cm（淡色） */
    M3.withA(c, aOld, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2.5; c.setLineDash([5, 6]);
      c.beginPath(); c.moveTo(xcm(12), RUL_Y - 18); c.lineTo(xcm(12), RUL_Y + RUL_H); c.stroke(); c.restore();
    });
    T(c, aOld * 0.85, L('介質甲 12 cm', 'Medium 1: 12 cm'), xcm(12), NOTE_Y, COL.dim, 22);
    segRow(c, s, 5, 4, 6.6, '4 cm', 0.22);
    M3.caption(c, fin(s, 5, 7.8, 0.5), L('波速 v ＝ f × λ ＝ 5 × 4 ＝ 20 cm/s', 'Wave speed v = f × λ = 5 × 4 = 20 cm/s'), C_V, 480, F1_Y, 26);
    M3.caption(c, fin(s, 5, 9.0, 0.6), L('波速由介質決定：換介質，波速才會變', 'The medium sets v: only a new medium changes it'), COL.white, 480, F2_Y, 26);
  }

  W5.register('wspeed', {
    canvas: 'cvs-wspeed',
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
