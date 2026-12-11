/* ==================================================================
   waves_1_long_1211_v1.js ｜ waves_1 分頁 3「沒有吹出風，聲音怎麼傳到耳朵？」（縱波）
   5 步：1 前後推拉　2 密部與疏部　3 波長　4 聲波　5 分子沒跑走
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   位移一律用 WV.wave（λ＝240 px、T＝2 s、v＝120 px/s，和前兩支一致），往右為正。
   彈簧（步驟 1～3）：A＝28 px（A·2π/λ＝0.73 < 1，相鄰圈不會互相穿過）。
     每一圈的畫法：原位 xr（含小小的立體斜度）→ 畫在 xr＋位移(xr)；位移對 xr 單調遞增，所以圈的先後順序永遠不變。
     波的時間 tw：第 1、2 步＝(這一步在迴圈的起點＋u) − 0.6；第 3 步接著播到 tw＝19 定格
       （tw＝19 時密部中心在離板 120、360、600 px，疏部中心在 240、480、720 px）。
   空氣（步驟 4、5）：A＝20 px、分子間距 21 px（0.52 < 1）；第 4 步從靜止開始發聲，第 5 步接著播。
   March：touch_ready 圖，「前臂＋手掌」那一塊跟著推板前後平移（不畫手），肩膀到袖口補一段同色袖子。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  M3.preload(['touch_ready', 'touch_water']);

  /* ── 時間 ── */
  const STEPS = [9, 9.5, 9.5, 10, 9.5];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const LEAD = 0.6, T_FREEZE = 19;
  const LAM = WV.LAMBDA, V = WV.SPEED, PER = WV.PERIOD;

  /* ── 彈簧場景 ── */
  const SC = 0.774, MX = 66, BASE = 512;
  const IMG = { cx: 70, sole: 471, root: [104, 193], palm: [200, 172] };
  const XP = MX + (IMG.palm[0] - IMG.cx) * SC;        /* 推板左面（手掌接觸處）≈ 166.6 */
  const PLATE_W = 14;
  const X0 = XP + PLATE_W;                             /* 推板右面＝彈簧起點＝波源 ≈ 180.6 */
  const RY = BASE - (IMG.sole - IMG.palm[1]) * SC;     /* 彈簧中線 ≈ 280.6 */
  const XE = 946, NC = 32, SP = (XE - X0) / NC, H = 140;
  const A_S = 28, WS = { A: A_S, x0: X0, start: 0 };
  const IM = 15, XM = X0 + IM * SP;                    /* 紅色記號圈（原位 ≈ 539.6） */
  const dS = (x, tw) => WV.wave(x, tw, WS);
  const strainS = (xr, tw) => (WV.reached(xr, tw, WS) ? -A_S * TAU / LAM * Math.cos(TAU * (tw / PER - (xr - X0) / LAM)) : 0);

  function twOf(s) {
    if (s.n <= 2) return OFF[s.n - 1] + s.u - LEAD;
    return Math.min(OFF[2] - LEAD + s.u, T_FREEZE);
  }

  /* ── 空氣場景 ── */
  const AY = 300, SPK_S = 1.9, XC = 170;               /* 空氣中線、喇叭倍率、振膜（紙盆前緣）靜止位置 */
  const SPK_X = XC - 16 * SPK_S;
  const AX0 = XC + 12, AX1 = 784, AN = 29, AROWS = 8, AGAP = 25, AR = 6.5;
  const A_A = 18, WA = { A: A_A, x0: XC, start: 0 };
  const TI = 16, TROW = 3;                             /* 被追蹤的紅色分子 */
  const ASP = (AX1 - AX0) / (AN - 1), XT = AX0 + TI * ASP;
  const LIS_X = 896, LIS_SC = 0.62;                    /* 聽的人（touch_water 面向左） */
  const EAR = { x: LIS_X + (58 - 150) * LIS_SC, y: BASE - (470 - 110) * LIS_SC };
  const strainA = (xr, tw) => (WV.reached(xr, tw, WA) ? -A_A * TAU / LAM * Math.cos(TAU * (tw / PER - (xr - XC) / LAM)) : 0);
  function twAir(s) { return s.n === 4 ? s.u - 0.5 : STEPS[3] - 0.5 + s.u; }

  /* ── 共用小工具 ── */
  /* 疏密底色：原位 xr 每 4 px 一段，畫在變形後的位置；壓縮（應變 < 0）珊瑚、伸張黃 */
  function shade(c, a, x0, x1, y, h, tw, disp, strain) {
    M3.withA(c, a, () => {
      for (let xr = x0; xr < x1; xr += 4) {
        const e = strain(xr + 2, tw); if (Math.abs(e) < 0.04) continue;
        const xa = xr + disp(xr, tw), xb = Math.min(x1, xr + 4) + disp(Math.min(x1, xr + 4), tw);
        c.fillStyle = W5.rgba(e < 0 ? WV.C.dense : WV.C.rare, Math.min(0.5, Math.abs(e) * 0.68));
        c.fillRect(xa, y - h / 2, xb - xa + 0.6, h);
      }
    });
  }
  /* 波形上的密部／疏部中心（畫布 x）：tw 時離波源 d＝λ(tw/T − m)（密）、λ(tw/T − m − ½)（疏） */
  function centers(tw, src, xmax, rare) {
    const out = []; if (tw <= 0) return out;
    const front = tw * V;
    for (let m = -2; m < 40; m++) {
      const d = LAM * (tw / PER - m - (rare ? 0.5 : 0));
      if (d > 0 && d < front - 30 && src + d < xmax) out.push(src + d);
    }
    return out;
  }
  /* 水平活動範圍：兩條青色虛線短直線（原位 ± A） */
  function hRange(c, x, A, y0, y1, a) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = WV.C.vib; c.lineWidth = 3; c.setLineDash([8, 6]); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - A, y0); c.lineTo(x - A, y1); c.moveTo(x + A, y0); c.lineTo(x + A, y1); c.stroke(); c.restore();
    });
  }
  function hMeasure(c, xa, xb, y, ya, yb, col, a, grow, gap) {
    if (a <= 0.02) return;
    const xm = (xa + xb) / 2, h = (xb - xa) / 2 * (grow == null ? 1 : grow);
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.globalAlpha *= 0.85; c.lineWidth = 2.5; c.setLineDash([6, 6]);
      if (gap) c.beginPath(), c.rect(0, 0, 960, 540), c.rect(0, gap[0], 960, gap[1] - gap[0]), c.clip('evenodd');
      c.beginPath(); c.moveTo(xa, ya); c.lineTo(xa, y); c.moveTo(xb, yb); c.lineTo(xb, y); c.stroke(); c.restore();
      if (h > 6) { W5.arrow(c, xm, y, xm + h, y, col, 5, 15); W5.arrow(c, xm, y, xm - h, y, col, 5, 15); }
    });
  }
  function frozen(c, a) { P(c, a, L('畫面定格', 'Paused'), 944, 40, COL.dim, 22, 'right'); }
  /* 中心點附近的標籤，靠近兩端淡出 */
  const edgeA = (x, lo, hi) => clamp01((x - lo) / 40) * clamp01((hi - x) / 12);

  /* ── March（前臂＋手掌跟著推板前後平移） ── */
  const SLEEVE = '#345078', SLEEVE_INK = '#141a26';
  function march(c, D) {
    const im = M3.marchImg('touch_ready'); if (!im) return;
    const left = MX - IMG.cx * SC, top = BASE - IMG.sole * SC;
    const [rx, ry] = IMG.root, dx = D / SC;
    const pieceClip = () => { c.rect(104, 140, 110, 74); c.rect(130, 128, 84, 12); };
    c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK;
    c.beginPath(); c.ellipse(MX, BASE + 3, 58, 7, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(left, top); c.scale(SC, SC);
    c.lineCap = 'round';
    const sx = 86, ex = rx + 6 + dx;
    c.strokeStyle = SLEEVE_INK; c.lineWidth = 34; c.beginPath(); c.moveTo(sx, ry - 2); c.lineTo(ex, ry - 2); c.stroke();
    c.strokeStyle = SLEEVE; c.lineWidth = 27; c.beginPath(); c.moveTo(sx, ry - 2); c.lineTo(ex, ry - 2); c.stroke();
    c.save(); c.translate(dx, 0); c.beginPath(); pieceClip(); c.clip(); c.drawImage(im, 0, 0); c.restore();
    c.beginPath(); c.rect(0, 0, im.naturalWidth, im.naturalHeight); pieceClip(); c.clip('evenodd');
    c.drawImage(im, 0, 0);
    c.restore();
  }
  /* 推板（金屬板，右面接彈簧） */
  function plate(c, x) {
    const g = c.createLinearGradient(x - PLATE_W, 0, x, 0);
    g.addColorStop(0, '#8fa0aa'); g.addColorStop(0.5, '#e6edf1'); g.addColorStop(1, '#9aabb4');
    W5.rr(c, x - PLATE_W, RY - H / 2 - 16, PLATE_W, H + 32, 4); c.fillStyle = g; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 1.5; c.stroke();
  }
  /* 彈簧：一圈一圈畫，紅色記號圈另外加粗 */
  function spring(c, tw) {
    const pt = (u, s) => {
      const xr = X0 + (u + 0.3 * Math.sin(TAU * s)) * SP;
      return [xr + dS(xr, tw), RY - (H / 2) * Math.cos(TAU * s)];
    };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < NC; i++) {
        const red = i === IM;
        c.strokeStyle = red ? (pass ? WV.C.track : '#b8473e') : (pass ? '#e6edf1' : 'rgba(170,190,196,0.75)');
        c.lineWidth = red ? 6 : 4;
        c.beginPath();
        for (let k = 0; k <= 14; k++) {
          const s = (pass ? 0.5 : 0) + 0.5 * k / 14, p = pt(i + s, s);
          if (k === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]);
        }
        c.stroke();
      }
    }
    c.restore();
    return { mx: XM + dS(XM, tw) };
  }
  function springScene(c, tw, o) {
    o = o || {};
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, BASE + 2); c.lineTo(960, BASE + 2); c.stroke(); c.restore();
    if (o.shadeA) shade(c, o.shadeA, X0, XE, RY, H + 34, tw, dS, strainS);
    const D = dS(X0, tw);
    const r = spring(c, tw);
    plate(c, X0 + D);
    march(c, D);
    if (o.dot !== false) WV.dot(c, r.mx, RY - H / 2, { r: 10 });
    return { D, mx: r.mx };
  }
  /* 跟著波移動的密部／疏部標籤 */
  function spLabels(c, tw, a, yD, yR, zhD, enD, zhR, enR) {
    const sD = L(zhD, enD), sR = L(zhR, enR), hD = W5.tw(c, sD, 26) / 2, hR = W5.tw(c, sR, 26) / 2;
    centers(tw, X0, XE, false).forEach(x => T(c, a * edgeA(x, X0 + 30, 944 - hD), sD, x, yD, WV.C.dense, 26));
    centers(tw, X0, XE, true).forEach(x => T(c, a * edgeA(x, X0 + 30, 944 - hR), sR, x, yR, WV.C.rare, 26));
  }

  /* ═══════════ 第 1 步：前後推拉 ═══════════ */
  function step1(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, fin(s, 1, 0.2, 0.5), L('把彈簧的一端前後推拉', 'Push and pull one end of the spring'), 480, 40, COL.white, 26);
    const tHit = LEAD + (XM - X0) / V;
    const aR = fin(s, 1, tHit + 0.2, 0.6);
    WV.vline(c, XM, RY - H / 2 - 22, RY + H / 2 + 20, { a: aR * 0.8 });
    hRange(c, XM, A_S, RY - H / 2 - 16, RY + H / 2 + 14, aR);
    const sc = springScene(c, tw);
    /* 手的推拉方向 */
    WV.vibArrow(c, XP, RY - H / 2 - 44, { dir: 'h', len: 2 * A_S + 18, a: fin(s, 1, LEAD, 0.5) });
    void sc;
    T(c, fin(s, 1, LEAD, 0.5), L('推、拉', 'Push, pull'), XP + 52, RY - H / 2 - 44, WV.C.vib, 24, 'left');
    /* 波前往右跑 */
    const front = X0 + Math.max(0, tw) * V;
    const head = Math.min(front, 920), tail = Math.max(X0 + 120, head - 210);
    if (head - tail > 30) WV.goArrow(c, tail, 128, head, { a: fin(s, 1, LEAD + 1.0, 0.5), label: L('波往右傳', 'The wave travels right'), labelY: 96, size: 24 });
    T(c, fin(s, 1, 0.6, 0.5), L('紅色記號圈', 'Red marked coil'), XM, RY - H / 2 - 44, WV.C.track, 24);
    WV.vibArrow(c, XM, RY + H / 2 + 42, { dir: 'h', len: 2 * A_S + 50, a: aR });
    P(c, fin(s, 1, tHit + 0.9, 0.5), L('紅圈只在原處左右來回，沒有跟著波跑', 'The red coil only moves back and forth in place'), 560, 418, COL.teal, 24);
    M3.caption(c, fin(s, 1, 6.6, 0.6), L('振動方向和波前進方向平行：縱波', 'Vibration parallel to travel: a longitudinal wave'), COL.yellow, 560, 478, 26);
  }

  /* ═══════════ 第 2 步：密部與疏部 ═══════════ */
  function step2(c, s) {
    const tw = twOf(s);
    P(c, fin(s, 2, 0.2, 0.5), L('彈簧圈有的擠在一起、有的分得開', 'Some coils crowd together, some spread apart'), 480, 40, COL.white, 26);
    const aS = fin(s, 2, 0.8, 0.8);
    springScene(c, tw, { shadeA: aS });
    spLabels(c, tw, fin(s, 2, 1.6, 0.5), RY - H / 2 - 40, RY + H / 2 + 40, '密部', 'Compression', '疏部', 'Rarefaction');
    WV.goArrow(c, 560, 120, 800, { a: fin(s, 2, 3.4, 0.5), label: L('疏密一起往右移', 'The pattern moves right'), labelY: 90, size: 24 });
    P(c, fin(s, 2, 4.4, 0.5), L('密部：最密集', 'Compression: most crowded'), 330, 432, WV.C.dense, 24);
    P(c, fin(s, 2, 5.0, 0.5), L('疏部：最稀疏', 'Rarefaction: most spread out'), 740, 432, WV.C.rare, 24);
    M3.caption(c, fin(s, 2, 6.8, 0.6), L('密部、疏部交替出現，一起往前傳', 'Compressions and rarefactions alternate and travel on'), COL.yellow, 565, 490, 24);
  }

  /* ═══════════ 第 3 步：波長 ═══════════ */
  const XD = [120, 360, 600].map(d => X0 + d), XR = [240, 480, 720].map(d => X0 + d);
  function step3(c, s) {
    const u = s.u, tw = twOf(s);
    P(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, 7.0, 0.4)), L('縱波的波長 λ 怎麼量？', 'How do we measure λ here?'), 480, 40, COL.white, 26);
    frozen(c, fin(s, 3, 1.2, 0.3) * (1 - fin(s, 3, 7.0, 0.4)));
    springScene(c, tw, { shadeA: 1 });
    spLabels(c, tw, 1, RY - H / 2 - 40, RY + H / 2 + 40, '密部', 'Comp.', '疏部', 'Rare.');
    /* 1 密部中心 → 密部中心 */
    const a1 = fin(s, 3, 1.6, 0.5), g1 = ease(seg(u, 1.8, 2.8));
    hMeasure(c, XD[0], XD[1], 140, RY - H / 2 - 8, RY - H / 2 - 8, WV.C.dense, a1, g1, [RY - H / 2 - 56, RY - H / 2 - 24]);
    T(c, fin(s, 3, 2.7, 0.4), L('λ　密部中心到密部中心', 'λ  compression to compression'), (XD[0] + XD[1]) / 2, 108, WV.C.dense, 24);
    /* 2 疏部中心 → 疏部中心 */
    const a2 = fin(s, 3, 3.6, 0.5), g2 = ease(seg(u, 3.8, 4.8));
    hMeasure(c, XR[1], XR[2], 420, RY + H / 2 + 8, RY + H / 2 + 8, WV.C.rare, a2, g2, [RY + H / 2 + 24, RY + H / 2 + 56]);
    T(c, fin(s, 3, 4.7, 0.4), L('λ　疏部中心到疏部中心', 'λ  rarefaction to rarefaction'), (XR[1] + XR[2]) / 2, 450, WV.C.rare, 24);
    /* 3 密部到疏部只有半個 λ */
    const a3 = fin(s, 3, 5.6, 0.5);
    hMeasure(c, XD[1], XR[1], 420, RY + H / 2 + 8, RY + H / 2 + 8, COL.white, a3 * 0.9, 1, [RY + H / 2 + 24, RY + H / 2 + 56]);
    T(c, a3, L('密部→疏部＝½ λ', 'C → R = ½ λ'), (XD[1] + XR[1]) / 2 - 70, 450, COL.white, 22);
    M3.caption(c, fin(s, 3, 7.2, 0.6), L('相鄰兩密部（或兩疏部）中心的距離＝一個波長', 'Neighboring compression (or rarefaction) centers: one λ apart'), COL.yellow, 480, 40, 24);
    M3.caption(c, fin(s, 3, 7.2, 0.6), L('和橫波一樣：一個完整的疏密＝λ', 'Like a transverse wave: one full pattern = λ'), COL.white, 560, 486, 24);
  }

  /* ═══════════ 空氣場景（第 4、5 步） ═══════════ */
  function airScene(c, s, tw, o) {
    o = o || {};
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, BASE + 2); c.lineTo(960, BASE + 2); c.stroke(); c.restore();
    /* 喇叭架 */
    c.save(); c.fillStyle = '#2c383e'; c.strokeStyle = '#6f828c'; c.lineWidth = 2;
    W5.rr(c, SPK_X - 29 * SPK_S - 11, AY + 44 * SPK_S - 6, 22, BASE - AY - 44 * SPK_S + 6, 4); c.fill(); c.stroke();
    W5.rr(c, SPK_X - 29 * SPK_S - 47, BASE - 12, 94, 14, 5); c.fill(); c.stroke(); c.restore();
    shade(c, o.shadeA || 0, AX0 - 6, AX1 + 6, AY, AROWS * AGAP + 20, tw, (x, t) => WV.wave(x, t, WA), strainA);
    const D = WV.wave(XC, tw, WA);
    WV.speaker(c, SPK_X, AY, { s: SPK_S, d: D / SPK_S });
    const cols = WV.longRow(c, { x0: AX0, x1: AX1, y: AY, n: AN, rows: AROWS, gap: AGAP, r: AR, t: tw, wave: WA, track: o.track ? { i: TI, row: TROW } : null });
    M3.march(c, 'touch_water', LIS_X, BASE, { sc: LIS_SC });
    return { D, cols };
  }
  function airLabels(c, tw, a, yD, yR) {
    centers(tw, XC, AX1, false).forEach(x => T(c, a * edgeA(x, AX0 + 40, AX1 - 10), L('密部', 'Comp.'), x, yD, WV.C.dense, 24));
    centers(tw, XC, AX1, true).forEach(x => T(c, a * edgeA(x, AX0 + 40, AX1 - 10), L('疏部', 'Rare.'), x, yR, WV.C.rare, 24));
  }

  /* ═══════════ 第 4 步：聲波 ═══════════ */
  function step4(c, s) {
    const u = s.u, tw = twAir(s);
    P(c, fin(s, 4, 0.2, 0.5) * (1 - fin(s, 4, 7.3, 0.3)), L('喇叭的振膜前後振動，推擠空氣', 'The speaker cone vibrates, pushing the air'), 480, 40, COL.white, 26);
    const r = airScene(c, s, tw, { shadeA: fin(s, 4, 1.2, 0.8) });
    T(c, fin(s, 4, 0.4, 0.5), L('喇叭', 'Speaker'), SPK_X - 40, AY - 44 * SPK_S - 28, COL.white, 24);
    WV.vibArrow(c, XC + 6, AY + 116, { dir: 'h', len: 74, a: fin(s, 4, 0.6, 0.5) });
    T(c, fin(s, 4, 0.8, 0.5) * (1 - fin(s, 4, 2.0, 0.4)), L('空氣分子', 'Air molecules'), 470, AY - 118, COL.white, 24);
    /* 波前 */
    const front = XC + Math.max(0, tw) * V;
    const head = Math.min(front, AX1 + 20), tail = Math.max(XC + 120, head - 210);
    if (head - tail > 30 && front < AX1 + 200) WV.goArrow(c, tail, 140, head, { a: fin(s, 4, 1.4, 0.5) * clamp01((AX1 + 200 - front) / 60), label: L('疏密往耳朵傳', 'Toward the ear'), labelY: 108, size: 24 });
    airLabels(c, tw, fin(s, 4, 2.4, 0.5), AY - AROWS * AGAP / 2 - 26, AY + AROWS * AGAP / 2 + 26);
    /* 傳到耳朵 */
    const tEar = 0.5 + (EAR.x - XC) / V;
    const aE = fin(s, 4, tEar, 0.4);
    const pulse = 0.5 + 0.5 * Math.max(0, -strainA(AX1, tw) / (A_A * TAU / LAM));
    M3.withA(c, aE, () => {
      W5.glow(c, EAR.x, EAR.y, 30, COL.yellow, 0.25 + 0.45 * pulse);
      c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.arc(EAR.x, EAR.y, 12, 0, TAU); c.stroke(); c.restore();
    });
    T(c, aE, L('耳朵', 'Ear'), EAR.x - 6, EAR.y - 96, COL.yellow, 24);
    P(c, fin(s, 4, 6.2, 0.5), L('密部壓力大、疏部壓力小', 'Compression: high pressure; rarefaction: low'), 470, 474, COL.white, 24);
    M3.caption(c, fin(s, 4, 7.6, 0.6), L('聲波是縱波：疏密變化一路傳到耳朵', 'Sound is longitudinal: the pressure pattern reaches the ear'), COL.yellow, 480, 40, 24);
  }

  /* ═══════════ 第 5 步：分子沒跑走 ═══════════ */
  function step5(c, s) {
    const tw = twAir(s);
    P(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 7.0, 0.4)), L('盯住一顆紅色空氣分子', 'Watch one red air molecule'), 480, 40, COL.white, 26);
    const aR = fin(s, 5, 0.8, 0.6);
    WV.vline(c, XT, AY - AROWS * AGAP / 2 - 18, AY + AROWS * AGAP / 2 + 14, { a: aR * 0.85 });
    hRange(c, XT, A_A, AY - AROWS * AGAP / 2 - 12, AY + AROWS * AGAP / 2 + 8, aR);
    const r = airScene(c, s, tw, { shadeA: 0.8, track: true });
    WV.dot(c, r.cols[TI].x, AY - (AROWS - 1) * AGAP / 2 + TROW * AGAP, { r: 10 });
    T(c, fin(s, 5, 0.4, 0.5), L('紅色分子', 'Red molecule'), XT, 152, WV.C.track, 24);
    centers(tw, XC, AX1, false).forEach(x => T(c, 0.9 * edgeA(x, AX0 + 40, AX1 - 10), L('密部', 'Comp.'), x, AY - AROWS * AGAP / 2 - 20, WV.C.dense, 24));
    WV.vibArrow(c, XT, AY + AROWS * AGAP / 2 + 34, { dir: 'h', len: 2 * A_A + 56, a: aR });
    P(c, fin(s, 5, 2.0, 0.5), L('紅色分子只在原處左右來回', 'It only moves back and forth in place'), 480, 466, COL.teal, 24);
    /* 傳過去的是振動與能量 */
    const aG = fin(s, 5, 3.8, 0.5);
    WV.goArrow(c, AX0 + 30, 126, EAR.x - 40, { a: aG, label: L('傳到耳朵的：振動與能量', 'What reaches the ear: vibration and energy'), labelY: 94, size: 24 });
    T(c, fin(s, 5, 5.2, 0.5), L('✗ 空氣分子沒有一路跑到耳朵', '✗ The air itself does not rush over'), 480, 506, COL.coral, 22);
    M3.caption(c, fin(s, 5, 7.2, 0.6), L('傳到耳朵的是振動與能量，不是一陣風', 'Vibration and energy reach the ear, not a gust of wind'), COL.yellow, 480, 40, 24);
  }

  W5.register('wlong', {
    canvas: 'cvs-wlong',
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
