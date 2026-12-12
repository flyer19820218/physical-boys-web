/* ==================================================================
   waves_2_conv_1212_v1.js ｜ waves_2 分頁 2「知道週期和波速，怎麼算出波長？」（T、f、λ 一起算）
   5 步：1 週期 ¼ 秒　2 換成頻率　3 算波長　4 驗算　5 換週期
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   尺度：1 cm ＝ 4 px；推板右面（波源）x＝100＝尺的 0 cm；尺 0～200 cm（x 100～900）。
   彈簧波：v＝120 cm/s＝480 px/s（同一條彈簧＝同一種介質，波速固定）。
     T＝¼ s → f＝4 Hz → λ＝30 cm＝120 px；T＝½ s → f＝2 Hz → λ＝60 cm＝240 px。
     1 秒後波前在 480 px → x＝580＝120 cm。
   位移一律 WV.wave(x, ts, {A, lambda, T, x0:X0, start:0})，往右為正；ts＝秒錶讀數（模擬時間）。
     A＝16 px：A·2π/λ＝0.84（λ＝120）、0.42（λ＝240），都 < 1，線圈不會互相穿過。
   「1 秒」用慢動作播 5 秒（第 2、3、5 步）；第 1 步只播 ¼ 秒，用 5 秒播完（看清推、拉、回原位）。
   第 n 個波＝ts∈[(n−1)T, nT] 發出的那一段，在彈簧上占 d∈[v(ts−nT), v(ts−(n−1)T)]。
   波源（2026-12-11 老師：不畫人、不畫手）：橘色握柄＋短桿＋金屬推板，前後推拉。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 版面常數 ── */
  const STEPS = [10, 10.5, 11, 9.5, 11];
  const CM = 4;                              /* 1 cm ＝ 4 px */
  const X0 = 100;                            /* 波源＝尺的 0 cm */
  const RY = 200, H = 76;                    /* 彈簧中線 y、線圈高 */
  const SP = 12, NC = 70, XE = X0 + NC * SP; /* 圈距、圈數、彈簧右端 940 */
  const A = 16;                              /* 振幅 px */
  const VCM = 120, V = VCM * CM;             /* 波速 120 cm/s ＝ 480 px/s */
  const SLOW = 5;                            /* 1 秒用 5 秒播 */
  const RUL_Y = 294, RUL_H = 54, RUL_CM = 200;
  const SEG_Y = 250, SEG_H = 30;
  const NOTE_Y = 376;
  const F1_Y = 426, F2_Y = 484;
  const NUM_Y = RY - H / 2 - 22;
  const C_F = COL.teal, C_LAM = COL.green, C_V = COL.yellow, C_SRC = COL.orange, C_T = COL.white;
  const xcm = cm => X0 + cm * CM;

  const CASE = {
    a: { T: 0.25, f: 4, lam: 30, tStr: '¼' },
    b: { T: 0.5, f: 2, lam: 60, tStr: '½' }
  };
  const wopt = k => ({ A, lambda: k.lam * CM, T: k.T, x0: X0, start: 0 });
  const disp = (x, ts, k) => WV.wave(x, ts, wopt(k));
  const strain = (x, ts, k) => (WV.reached(x, ts, wopt(k)) ? -A * TAU / (k.lam * CM) * Math.cos(TAU * (ts / k.T - (x - X0) / (k.lam * CM))) : 0);
  const nDone = (ts, k) => Math.floor(ts * k.f + 1e-6);
  const simT = (u, a, dur, span) => (span || 1) * clamp01((u - a) / (dur || SLOW));

  /* ═══════════ 畫法 ═══════════ */
  /* 疏密底色：壓縮（密部）珊瑚、伸張（疏部）黃 */
  function shade(c, ts, k, a) {
    M3.withA(c, a, () => {
      for (let xr = X0; xr < XE; xr += 4) {
        const e = strain(xr + 2, ts, k); if (Math.abs(e) < 0.02) continue;
        const xa = xr + disp(xr, ts, k), x2 = Math.min(XE, xr + 4), xb = x2 + disp(x2, ts, k);
        const en = Math.abs(e) / (A * TAU / (k.lam * CM));   /* 正規化：兩種波長的底色一樣深 */
        c.fillStyle = W5.rgba(e < 0 ? WV.C.dense : WV.C.rare, 0.38 * en);
        c.fillRect(xa, RY - H / 2 - 8, xb - xa + 0.6, H + 16);
      }
    });
  }
  /* 彈簧：一圈一圈畫（後半圈淡、前半圈亮） */
  function spring(c, ts, k) {
    const pt = (uu, s) => {
      const xr = X0 + (uu + 0.3 * Math.sin(TAU * s)) * SP;
      return [xr + disp(xr, ts, k), RY - (H / 2) * Math.cos(TAU * s)];
    };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.6;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? '#e6edf1' : 'rgba(170,190,196,0.7)';
      for (let i = 0; i < NC; i++) {
        c.beginPath();
        for (let j = 0; j <= 10; j++) {
          const s = (pass ? 0.5 : 0) + 0.5 * j / 10, p = pt(i + s, s);
          if (j === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
        }
        c.stroke();
      }
    }
    c.restore();
  }
  /* 波源：橘色握柄＋短桿＋金屬推板（推板右面＝X0＋D） */
  const PW = 12, HX = X0 - PW - 46;
  function source(c, D, noLabel) {
    const hx = HX + D, xp = X0 - PW + D;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 11; c.beginPath(); c.moveTo(hx, RY); c.lineTo(xp, RY); c.stroke();
    c.strokeStyle = '#c9d4da'; c.lineWidth = 7; c.beginPath(); c.moveTo(hx, RY); c.lineTo(xp, RY); c.stroke();
    c.restore();
    W5.glow(c, hx, RY, 32, C_SRC, 0.3);
    c.save(); W5.rr(c, hx - 11, RY - 22, 22, 44, 8); c.fillStyle = C_SRC; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 2; c.stroke(); c.restore();
    const g = c.createLinearGradient(xp, 0, xp + PW, 0);
    g.addColorStop(0, '#8fa0aa'); g.addColorStop(0.5, '#e6edf1'); g.addColorStop(1, '#9aabb4');
    c.save(); W5.rr(c, xp, RY - H / 2 - 14, PW, H + 28, 4); c.fillStyle = g; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 1.5; c.stroke(); c.restore();
    if (!noLabel) T(c, 1, L('波源', 'Source'), HX, RY + H / 2 + 30, C_SRC, 22);
  }
  /* 每個完成的波：分界虛線＋上方編號 */
  function waveMarks(c, ts, k, a, post) {
    const n = nDone(ts, k), v = V, Tp = k.T;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(77,210,255,0.6)'; c.lineWidth = 2; c.setLineDash([5, 6]);
      for (let j = 1; j <= n; j++) {
        const x = X0 + v * (ts - j * Tp);
        if (x > X0 + 1) { c.beginPath(); c.moveTo(x, RY - H / 2 - 8); c.lineTo(x, RY + H / 2 + 8); c.stroke(); }
      }
      c.restore();
    });
    for (let j = 1; j <= n; j++) {
      const x = X0 + v * (ts - (j - 0.5) * Tp);
      const age = (ts - j * Tp) * SLOW + (post || 0);
      T(c, a * ease(clamp01(age / 0.35 + 0.02)), String(j), x, NUM_Y, C_F, 24, 'center', true);
    }
  }
  /* 整個彈簧場景；回傳推板位移 D */
  function scene(c, ts, k, o) {
    o = o || {};
    const D = disp(X0, ts, k);
    M3.withA(c, o.a == null ? 1 : o.a, () => {
      shade(c, ts, k, o.shadeA == null ? 1 : o.shadeA);
      spring(c, ts, k);
      source(c, D, o.noLabel);
    });
    if (o.marks) waveMarks(c, ts, k, o.marks, o.post);
    return D;
  }
  /* 尺（公分）：hi＝[{from,to,col,a,al}] */
  function ruler(c, hi) {
    c.save();
    W5.rr(c, X0 - 62, RUL_Y, xcm(RUL_CM) - X0 + 86, RUL_H, 8);
    c.fillStyle = 'rgba(30,62,52,0.95)'; c.fill(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.stroke();
    if (hi) hi.forEach(h => M3.withA(c, h.a, () => {
      if (h.to - h.from <= 0) return;
      c.fillStyle = W5.rgba(h.col, h.al || 0.3); c.fillRect(xcm(h.from), RUL_Y + 2, (h.to - h.from) * CM, RUL_H - 4);
    }));
    c.strokeStyle = 'rgba(246,243,234,0.9)';
    for (let cm = 0; cm <= RUL_CM; cm += 5) {
      const x = xcm(cm), big = cm % 20 === 0, mid = cm % 10 === 0;
      c.lineWidth = big ? 2.5 : 1.5;
      c.beginPath(); c.moveTo(x, RUL_Y); c.lineTo(x, RUL_Y + (big ? 18 : mid ? 12 : 7)); c.stroke();
    }
    c.restore();
    for (let cm = 0; cm <= RUL_CM; cm += 20) T(c, 1, String(cm), xcm(cm), RUL_Y + 36, COL.white, 22, 'center', true);
    T(c, 1, 'cm', X0 - 38, RUL_Y + 36, COL.dim, 22, 'center', true);
  }
  /* 秒錶（左上）：ts 模擬時間（顯示到 0.01 s） */
  function stopwatch(c, ts, tag) {
    const x = 18, y = 64, w = 272, h = 56, cx = 46, cy = y + h / 2 + 2;
    c.save(); W5.rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(11,26,21,0.75)'; c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = COL.teal; c.fillRect(cx - 4, cy - 25, 8, 5);
    c.beginPath(); c.arc(cx, cy, 17, 0, TAU); c.fillStyle = '#10302a'; c.fill(); c.strokeStyle = COL.teal; c.lineWidth = 3; c.stroke();
    const ang = -Math.PI / 2 + TAU * ts;
    c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12 * Math.cos(ang), cy + 12 * Math.sin(ang)); c.stroke();
    c.restore();
    const shown = Math.floor(ts * 100 + 1e-6) / 100;
    T(c, 1, shown.toFixed(2) + ' s', 74, y + h / 2, COL.white, 30, 'left', true);
    if (tag) T(c, 1, tag, 192, y + h / 2, COL.dim, 22, 'left');
  }
  const swTag = (ts, end) => (ts >= end ? L('停', 'stop') : L('慢動作', 'slow-mo'));
  /* 計數（右上） */
  function counter(c, label, n, flash) {
    if (flash > 0.02) W5.glow(c, 860, 92, 90, C_F, 0.35 * flash);
    P(c, 1, label + n, 944, 92, C_F, 24, 'right');
  }
  const flashOf = (ts, k) => { const n = nDone(ts, k); return n > 0 ? clamp01(1 - ((ts - n * k.T) * SLOW) / 0.6) : 0; };
  /* 上方中間的小標籤 */
  function chip(c, a, str, col) { P(c, a, str, 530, 92, col || COL.white, 22); }
  /* 波前記號（黃） */
  function front(c, x, a, reading, glow) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C_V; c.lineWidth = 2.5; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(x, RY - H / 2 - 12); c.lineTo(x, RUL_Y); c.stroke(); c.restore();
      W5.glow(c, x, RUL_Y, 26, C_V, 0.45);
      c.save(); c.fillStyle = C_V; c.beginPath(); c.moveTo(x, RUL_Y + 4); c.lineTo(x - 11, RUL_Y - 14); c.lineTo(x + 11, RUL_Y - 14); c.closePath(); c.fill(); c.restore();
    });
    if (glow > 0.02) W5.glow(c, x, NOTE_Y, 80, C_V, 0.4 * glow);
    T(c, a, reading, x, NOTE_Y, C_V, 24, 'center');
  }
  /* 一格一格排好：n 格、每格 lam cm */
  function segRow(c, s, n, lam, t0, gap, pulse) {
    for (let j = 0; j < n; j++) {
      const a = fin(s, s.n, t0 + j * gap, 0.35);
      if (a <= 0.02) continue;
      const x0 = xcm(j * lam), w = lam * CM, dy = (1 - a) * 10;
      const pz = j === 0 && pulse ? pulse : 0;
      if (pz > 0.02) W5.glow(c, x0 + w / 2, SEG_Y + SEG_H / 2, 90, C_LAM, 0.45 * pz);
      M3.withA(c, a, () => {
        c.save(); W5.rr(c, x0 + 2, SEG_Y + dy, w - 4, SEG_H, 7);
        c.fillStyle = W5.rgba(C_LAM, 0.28 + 0.3 * pz); c.fill(); c.strokeStyle = C_LAM; c.lineWidth = 2.5 + 1.5 * pz; c.stroke(); c.restore();
      });
      T(c, a, lam + ' cm', x0 + w / 2, SEG_Y + SEG_H / 2 + dy + 1, COL.white, 22, 'center', true);
    }
  }
  /* 畫上去的勾 */
  function check(c, x, y, g, col) {
    if (g <= 0.01) return;
    const p = [[x, y], [x + 10, y + 11], [x + 30, y - 15]];
    const l1 = Math.hypot(10, 11), l2 = Math.hypot(20, 26), d = g * (l1 + l2);
    c.save(); c.strokeStyle = col || C_LAM; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    if (d <= l1) c.lineTo(lerp(p[0][0], p[1][0], d / l1), lerp(p[0][1], p[1][1], d / l1));
    else { c.lineTo(p[1][0], p[1][1]); const q = (d - l1) / l2; c.lineTo(lerp(p[1][0], p[2][0], q), lerp(p[1][1], p[2][1], q)); }
    c.stroke(); c.restore();
  }
  /* 算式＋勾：整組置中 */
  function eqCheck(c, a, g, str, col, y) {
    if (a <= 0.02) return;
    const w = W5.tw(c, str, 26) + 28, cx = 480 - 24;
    if (a > 0.02) W5.glow(c, cx, y, 200, col, 0.1 * a);
    const r = P(c, a, str, cx, y, col, 26);
    if (r) M3.withA(c, a, () => check(c, r.x + w + 12, y + 2, g, C_LAM));
  }
  function title(c, s, zh, en) { P(c, 0.3 + 0.7 * s.k, L(zh, en), 480, 40, COL.white, 26); }

  /* ═══════════ 第 1 步：週期 ¼ 秒 ═══════════ */
  /* ¼ 秒用 5 秒播完（u 0.8～5.8）；推板 D＝A·sin(2π ts/T)：0～T/4 推出去、T/4～3T/4 拉回來、3T/4～T 回到原位 */
  function step1(c, s) {
    const u = s.u, k = CASE.a, t0 = 0.8, ts = simT(u, t0, 5, k.T), done = ts >= k.T - 1e-9;
    title(c, s, '週期 T：波源推拉一次要多久？', 'Period T: how long is one push-and-pull?');
    const xf = X0 + V * ts, aEnd = fin(s, 1, 6.0, 0.5);
    ruler(c, [{ from: 0, to: (xf - X0) / CM, col: C_V, a: 1 - aEnd, al: 0.22 }, { from: 0, to: 30, col: C_LAM, a: aEnd, al: 0.35 }]);
    scene(c, ts, k);
    stopwatch(c, ts, swTag(ts, k.T - 1e-9));
    counter(c, L('振動次數：', 'Vibrations: '), nDone(ts, k), flashOf(ts, k));
    /* 推、拉、回原位 */
    const ph = ts / k.T, aMove = fin(s, 1, t0, 0.3) * (1 - fin(s, 1, 6.0, 0.3));
    let pz, pe, pc;
    if (ph < 0.25) { pz = '① 推出去 → 密部'; pe = '① Push out → compression'; pc = WV.C.dense; }
    else if (ph < 0.75) { pz = '② 拉回來 → 疏部'; pe = '② Pull back → rarefaction'; pc = WV.C.rare; }
    else { pz = '③ 回到原位'; pe = '③ Back to the start'; pc = COL.white; }
    chip(c, aMove, L(pz, pe), pc);
    chip(c, fin(s, 1, 6.35, 0.4), L('推出去＝密部，拉回來＝疏部', 'Push = compression, pull = rarefaction'), COL.white);
    front(c, xf, fin(s, 1, t0 + 0.05, 0.3), done ? L('波前 30 cm', 'Front 30 cm') : L('波前', 'Front'));
    segRow(c, s, 1, 30, 6.4, 0.4);
    M3.caption(c, fin(s, 1, 6.9, 0.6), L('週期 T ＝ ¼ 秒（推拉一次完整的時間）', 'Period T = ¼ s (one full push-and-pull)'), C_T, 480, F1_Y, 26);
    M3.caption(c, fin(s, 1, 7.9, 0.6), L('一個週期，波前進一個波長', 'In one period, the wave moves one wavelength'), C_LAM, 480, F2_Y, 26);
  }

  /* ═══════════ 第 2 步：換成頻率（1 秒時間條切 4 格） ═══════════ */
  function timeBar(c, ts, k, a) {
    if (a <= 0.02) return;
    const n = Math.round(1 / k.T), bx = 316, bw = 320, cw = bw / n, by = 76, bh = 32;
    M3.withA(c, a, () => {
      for (let j = 0; j < n; j++) {
        const x = bx + j * cw, fl = clamp01((ts - j * k.T) / k.T), full = fl >= 1 - 1e-9;
        c.save(); W5.rr(c, x + 2, by, cw - 4, bh, 6); c.fillStyle = 'rgba(11,26,21,0.85)'; c.fill();
        if (fl > 0) { c.save(); c.clip(); c.fillStyle = W5.rgba(C_F, full ? 0.55 : 0.3); c.fillRect(x + 2, by, (cw - 4) * fl, bh); c.restore(); }
        c.strokeStyle = C_F; c.lineWidth = 2; c.stroke(); c.restore();
      }
    });
    for (let j = 0; j < n; j++) T(c, a, k.tStr + ' s', bx + (j + 0.5) * cw, by + bh / 2 + 1, COL.white, 24, 'center');
    T(c, a, L('＝ 1 秒', '= 1 s'), bx + bw + 12, by + bh / 2, C_F, 22, 'left');
  }
  function step2(c, s) {
    const u = s.u, k = CASE.a, t0 = 0.8, ts = simT(u, t0);
    title(c, s, '換成頻率：1 秒推拉幾次？', 'To frequency: how many in 1 s?');
    ruler(c);
    scene(c, ts, k, { marks: 1, post: Math.max(0, u - t0 - SLOW) });
    stopwatch(c, ts, swTag(ts, 1));
    counter(c, L('振動次數：', 'Vibrations: '), nDone(ts, k), flashOf(ts, k));
    timeBar(c, ts, k, fin(s, 2, 0.2, 0.5));
    M3.caption(c, fin(s, 2, 6.3, 0.6), L('1 秒 ÷ ¼ 秒 ＝ 4 次', '1 s ÷ ¼ s = 4 times'), C_F, 480, F1_Y, 26);
    M3.caption(c, fin(s, 2, 7.8, 0.6), L('頻率 f ＝ 1 ÷ T ＝ 1 ÷ ¼ ＝ 4 Hz', 'Frequency f = 1 ÷ T = 1 ÷ ¼ = 4 Hz'), C_F, 480, F2_Y, 26);
  }

  /* ═══════════ 第 3、5 步共用：1 秒的波往前跑 ═══════════ */
  function runPart(c, s, k, t0, o) {
    o = o || {};
    const ts = simT(s.u, t0), xf = X0 + V * ts, done = ts >= 1;
    ruler(c, [{ from: 0, to: (xf - X0) / CM, col: C_V, a: 1, al: 0.22 }]);
    if (o.prevA > 0.02) scene(c, 1, CASE.a, { a: o.prevA, noLabel: true });
    scene(c, ts, k, { a: o.a, marks: o.a == null ? 1 : o.a, post: Math.max(0, s.u - t0 - SLOW) });
    stopwatch(c, ts, swTag(ts, 1));
    counter(c, L('波的個數：', 'Waves: '), nDone(ts, k), flashOf(ts, k));
    front(c, xf, fin(s, s.n, t0 + 0.05, 0.3), done ? L('波前 120 cm', 'Front 120 cm') : L('波前', 'Front'));
    return ts;
  }

  /* ═══════════ 第 3 步：算波長 ═══════════ */
  function step3(c, s) {
    const k = CASE.a, t0 = 0.6;
    title(c, s, '波長怎麼算？看 1 秒內的波', 'Finding λ: look at 1 s of waves');
    runPart(c, s, k, t0);
    chip(c, fin(s, 3, 0.3, 0.5), L('已知：f ＝ 4 Hz（1 秒 4 個波）', 'Known: f = 4 Hz (4 waves in 1 s)'), C_F);
    segRow(c, s, 4, 30, 5.9, 0.4);
    T(c, fin(s, 3, 7.2, 0.5), L('← 4 個波平分 120 cm', '← 4 waves share 120 cm'), 604, SEG_Y + SEG_H / 2, C_LAM, 22, 'left');
    M3.caption(c, fin(s, 3, 7.6, 0.5), L('v ＝ f × λ　→　λ ＝ v ÷ f', 'v = f × λ　→　λ = v ÷ f'), C_V, 480, F1_Y, 26);
    M3.caption(c, fin(s, 3, 8.9, 0.6), L('λ ＝ 120 ÷ 4 ＝ 30 cm', 'λ = 120 ÷ 4 = 30 cm'), C_LAM, 480, F2_Y, 26);
  }

  /* ═══════════ 第 4 步：驗算（ts＝1 定格） ═══════════ */
  function step4(c, s) {
    const u = s.u, k = CASE.a;
    title(c, s, '驗算：把答案代回去', 'Check: put the answer back in');
    ruler(c, [{ from: 0, to: 120, col: C_V, a: 1, al: 0.22 }]);
    scene(c, 1, k, { marks: 1, post: 9 });
    stopwatch(c, 1, L('定格', 'paused'));
    counter(c, L('波的個數：', 'Waves: '), 4, 0);
    chip(c, 1, L('答案：λ ＝ 30 cm', 'Answer: λ = 30 cm'), C_LAM);
    const g1 = ease(seg(u, 1.6, 2.2)), g2 = ease(seg(u, 4.6, 5.2));
    const pulse = Math.max(0, Math.sin(Math.PI * seg(u, 3.6, 6.0)));
    front(c, xcm(120), 1, L('波前 120 cm', 'Front 120 cm'), Math.max(0, Math.sin(Math.PI * seg(u, 1.6, 3.6))));
    segRow(c, s, 4, 30, -1, 0, pulse);
    eqCheck(c, fin(s, 4, 0.5, 0.6), g1, L('v ＝ f × λ ＝ 4 × 30 ＝ 120 cm/s', 'v = f × λ = 4 × 30 = 120 cm/s'), C_V, F1_Y);
    eqCheck(c, fin(s, 4, 3.4, 0.6), g2, L('另一個算法：λ ＝ v × T ＝ 120 × ¼ ＝ 30 cm', 'Another way: λ = v × T = 120 × ¼ = 30 cm'), C_LAM, F2_Y);
  }

  /* ═══════════ 第 5 步：換週期（同一條彈簧） ═══════════ */
  function compare(c, a) {
    if (a <= 0.02) return;
    const x = 604, y = 394, w = 340, h = 134;
    M3.withA(c, a, () => {
      W5.rr(c, x, y, w, h, 14); c.fillStyle = 'rgba(11,26,21,0.85)'; c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
    });
    const lx = x + 16, vx = x + 128, r0 = y + 21, dr = 30;
    const rows = [
      [L('週期 T', 'period T'), '¼ → ½ s', C_T],
      [L('頻率 f', 'freq. f'), '4 → 2 Hz', C_F],
      [L('波長 λ', 'length λ'), '30 → 60 cm', C_LAM],
      [L('波速 v', 'speed v'), '120 → 120 cm/s', C_V]
    ];
    rows.forEach((r, i) => {
      T(c, a, r[0], lx, r0 + dr * i, r[2], 22, 'left');
      T(c, a, r[1], vx, r0 + dr * i, r[2], 22, 'left');
    });
  }
  function step5(c, s) {
    const u = s.u, k = CASE.b, t0 = 1.2;
    title(c, s, '換個週期：T ＝ ½ 秒，波長變多少？', 'New period: T = ½ s. What is λ now?');
    const sw = ease(seg(u, 0.2, 1.0));
    runPart(c, s, k, t0, { prevA: 1 - sw, a: sw });
    chip(c, fin(s, 5, 0.3, 0.5), L('同一條彈簧，T 改成 ½ 秒', 'Same spring, T = ½ s'), C_T);
    segRow(c, s, 2, 60, 6.4, 0.45);
    T(c, fin(s, 5, 7.0, 0.5), L('同一條彈簧＝同一種介質', 'Same spring = same medium'), 604, SEG_Y + SEG_H / 2, COL.white, 22, 'left');
    M3.caption(c, fin(s, 5, 7.2, 0.5), L('f ＝ 1 ÷ ½ ＝ 2 Hz', 'f = 1 ÷ ½ = 2 Hz'), C_F, 300, 420, 24);
    M3.caption(c, fin(s, 5, 8.1, 0.5), L('λ ＝ 120 ÷ 2 ＝ 60 cm', 'λ = 120 ÷ 2 = 60 cm'), C_LAM, 300, 468, 24);
    M3.caption(c, fin(s, 5, 9.4, 0.6), L('週期變長，頻率變小，波長變長；波速不變', 'Longer T, lower f, longer λ; same v'), COL.white, 300, 516, 24);
    compare(c, fin(s, 5, 8.7, 0.6));
  }

  W5.register('wconv', {
    canvas: 'cvs-wconv',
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
