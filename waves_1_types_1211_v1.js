/* ==================================================================
   waves_1_types_1211_v1.js ｜ waves_1 分頁 1「海浪往岸邊來，保麗龍為什麼只上下晃？」
   5 步：1 保麗龍原地晃　2 傳的是能量　3 需要介質　4 不需要介質　5 兩種振動方向
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   所有介質點位移都用 WV.wave 算（λ＝240 px、T＝2 s、v＝120 px/s，全課一致）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, hash = W5.hash, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P;
  const fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  M3.preload(['touch_water']);

  /* ── 海岸場景（步驟 1、2） ── */
  const SEA_Y = 330, XS = 760, BEACH_TOP = 300, A_SEA = 24, FOAM_X = 300, WATER_X = 190, BUOY_X = 600;
  const env = x => (x < 520 ? 1 : lerp(1, 0.3, clamp01((x - 520) / (XS - 520))));   /* 靠岸變淺：振幅漸小（示意） */

  function coast(c, s, wo, a) {
    const surf = x => WV.wave(x, s.u, wo) * env(x);
    /* 淡淡的天空 */
    M3.withA(c, a, () => {
      const g = c.createLinearGradient(0, 30, 0, SEA_Y);
      g.addColorStop(0, 'rgba(77,210,255,0.00)'); g.addColorStop(1, 'rgba(77,210,255,0.10)');
      c.fillStyle = g; c.fillRect(0, 30, 960, SEA_Y - 30);
    });
    WV.sea(c, { x0: 0, x1: XS + 60, y0: SEA_Y, surf, a });
    WV.beach(c, { xs: XS, y0: SEA_Y, top: BEACH_TOP, a });
    M3.march(c, 'touch_water', 885, BEACH_TOP, { sc: 0.4, a });
    T(c, a, L('岸邊', 'Shore'), 885, 360, COL.white, 22);
    return surf;
  }
  function slopeAt(surf, x) { return Math.atan2(-(surf(x + 6) - surf(x - 6)), 12); }

  /* ═══════════ 第 1 步：保麗龍原地晃 ═══════════ */
  function step1(c, s) {
    const a = 1, u = s.u;
    const wo = { A: A_SEA, phase0: 0 };
    const surf = coast(c, s, wo, a);
    const fy = SEA_Y - surf(FOAM_X);
    /* 活動範圍虛線（最高、最低） */
    const aR = fin(s, 1, 1.6, 0.6);
    WV.range(c, FOAM_X, SEA_Y - A_SEA - 2, SEA_Y + A_SEA - 2, { a: aR * a, w: 104, phase: u * 14 });
    WV.foam(c, FOAM_X, fy, { tilt: slopeAt(surf, FOAM_X), a, w: 72, h: 28 });
    T(c, a, L('保麗龍', 'Foam'), FOAM_X, 405, COL.white, 24);
    /* 振動方向 */
    const aV = fin(s, 1, 2.8, 0.6);
    WV.vibArrow(c, FOAM_X + 78, SEA_Y - 2, { dir: 'v', len: 2 * A_SEA + 34, a: aV * a });
    P(c, aV * a, L('只在原地上下晃', 'Only bobs up and down'), FOAM_X, 236, COL.teal, 24);
    /* 波前進方向 */
    const aG = fin(s, 1, 4.2, 0.6);
    WV.goArrow(c, 470, 200, 470 + 230 * ease(seg(u, 4.2, 5.0)) + 0.1, { a: aG * a, label: L('波往岸邊前進', 'Wave heads to shore'), labelY: 166 });
    M3.caption(c, fin(s, 1, 6.0, 0.6) * a, L('波一直往岸邊跑，保麗龍卻留在原地', 'The wave keeps moving; the foam stays put'), COL.yellow, 480, 500, 26);
  }

  /* ═══════════ 第 2 步：傳的是能量 ═══════════ */
  function step2(c, s) {
    const a = 1, u = s.u, START = 0.3;
    const wo = { A: A_SEA, x0: 0, start: START };
    const surf = coast(c, s, wo, a);
    /* 原地參考線 */
    const aG = fin(s, 2, 3.6, 0.6);
    WV.vline(c, FOAM_X, 262, 384, { a: aG * a });
    WV.vline(c, WATER_X, 262, 384, { a: aG * a });
    /* 一小團水（紅點）、保麗龍 */
    WV.foam(c, FOAM_X, SEA_Y - surf(FOAM_X), { tilt: slopeAt(surf, FOAM_X), a, w: 72, h: 28 });
    WV.dot(c, WATER_X, SEA_Y - surf(WATER_X), { a });
    T(c, a, L('一小團水', 'Some water'), WATER_X - 10, 405, WV.C.track, 24);
    T(c, a, L('保麗龍', 'Foam'), FOAM_X + 18, 405, COL.white, 24);
    /* 遠處浮標：波傳到才開始晃 */
    const by = SEA_Y - surf(BUOY_X);
    const hit = WV.reached(BUOY_X, u, wo), lit = hit ? 0.5 + 0.5 * Math.sin(u * 6) : 0;
    WV.buoy(c, BUOY_X, by, { tilt: slopeAt(surf, BUOY_X) * 0.35, a, lit });
    const tHit = START + BUOY_X / WV.SPEED;
    P(c, fin(s, 2, tHit + 0.2, 0.5) * a, L('遠處浮標晃起來：能量傳到了', 'Far buoy starts bobbing: energy arrived'), BUOY_X - 40, 182, COL.yellow, 24);
    /* 第一個波峰：黃箭頭跟著跑 */
    const xc = WV.SPEED * (u - START) - WV.LAMBDA / 4;
    const aC = clamp01((xc - 20) / 40) * clamp01((700 - xc) / 60) * a;
    if (aC > 0.02) {
      const yc = SEA_Y - A_SEA * env(xc);
      M3.withA(c, aC, () => W5.glow(c, xc, yc, 46, COL.yellow, 0.55));
      WV.goArrow(c, xc - 80, yc - 48, xc + 34, { a: aC, label: L('波峰', 'Crest'), labelY: yc - 78, size: 24 });
    }
    P(c, 1 - fin(s, 2, 2.6, 0.5), L('海面先靜下來，波從左邊傳過來', 'Calm sea first; a wave comes from the left'), 400, 122, COL.white, 24);
    /* 結論 */
    WV.goArrow(c, 110, 122, 110 + 590 * ease(seg(u, 6.4, 7.2)) + 0.1, { a: fin(s, 2, 6.4, 0.5) * a, label: L('能量往岸邊傳', 'Energy travels to shore'), labelY: 88, size: 26 });
    P(c, aG * a, L('保麗龍、水都留在原處', 'Foam and water stay in place'), 250, 452, COL.white, 24);
    M3.caption(c, fin(s, 2, 7.3, 0.6) * a, L('傳過去的是能量，不是水', 'Energy travels, not the water'), COL.yellow, 610, 500, 28);
  }

  /* ═══════════ 第 3 步：力學波需要介質 ═══════════ */
  const PAN = [{ x: 24, y: 76, w: 448, h: 196 }, { x: 488, y: 76, w: 448, h: 196 }, { x: 24, y: 284, w: 448, h: 196 }, { x: 488, y: 284, w: 448, h: 196 }];
  function clipPanel(c, p) { c.save(); W5.rr(c, p.x + 2, p.y + 2, p.w - 4, p.h - 4, 12); c.clip(); }

  function panWater(c, p, t, a) {
    clipPanel(c, p);
    const wo = { A: 16, x0: p.x }, y0 = p.y + 126;
    WV.sea(c, { x0: p.x, x1: p.x + p.w, y0, bottom: p.y + p.h, surf: x => WV.wave(x, t, wo), a });
    const dx = p.x + 224;
    WV.dot(c, dx, y0 - WV.wave(dx, t, wo), { a });
    WV.vibArrow(c, dx + 40, y0, { dir: 'v', len: 58, a: a * 0.9 });
    c.restore();
  }
  function panSound(c, p, t, a) {
    const src = p.x + 104, wo = { A: 12, x0: src };
    WV.speaker(c, p.x + 64, p.y + 120, { d: WV.wave(src, t, wo) * 0.9, s: 0.82, a });
    WV.longRow(c, { x0: src + 6, x1: p.x + p.w - 22, y: p.y + 120, n: 22, rows: 4, gap: 24, r: 5.5, t, wave: wo, track: { i: 11, row: 1 }, a });
  }
  function panSpring(c, p, t, a) {
    const x0 = p.x + 70, wo = { A: 12, x0 };
    const d0 = WV.wave(x0, t, wo);
    M3.withA(c, a, () => { W5.rr(c, p.x + 26 + d0, p.y + 96, 40, 48, 6); c.fillStyle = '#5d6d75'; c.fill(); c.strokeStyle = '#b9c6cc'; c.lineWidth = 2; c.stroke(); });
    WV.spring(c, { x0, x1: p.x + p.w - 24, y: p.y + 120, n: 18, h: 52, t, wave: wo, track: 9, a });
  }
  function panQuake(c, p, t, a) {
    clipPanel(c, p);
    const wo = { A: 7, x0: p.x }, top = p.y + 96;
    const Y = (x, k) => top + k - WV.wave(x, t, wo);
    M3.withA(c, a, () => {
      const g = c.createLinearGradient(0, top, 0, p.y + p.h);
      g.addColorStop(0, WV.C.rock[0]); g.addColorStop(1, WV.C.rock[1]);
      c.beginPath(); c.moveTo(p.x, p.y + p.h);
      for (let x = p.x; x <= p.x + p.w; x += 4) c.lineTo(x, Y(x, 0));
      c.lineTo(p.x + p.w, p.y + p.h); c.closePath(); c.fillStyle = g; c.fill();
      c.strokeStyle = '#8fb36a'; c.lineWidth = 4; c.beginPath();
      for (let x = p.x; x <= p.x + p.w; x += 4) { if (x === p.x) c.moveTo(x, Y(x, 0)); else c.lineTo(x, Y(x, 0)); } c.stroke();
      c.strokeStyle = 'rgba(246,230,200,0.35)'; c.lineWidth = 2;
      [30, 58, 84].forEach(k => { c.beginPath(); for (let x = p.x; x <= p.x + p.w; x += 4) { if (x === p.x) c.moveTo(x, Y(x, k)); else c.lineTo(x, Y(x, k)); } c.stroke(); });
      /* 震源光 */
      W5.glow(c, p.x + 8, p.y + 168, 46, COL.coral, 0.6 + 0.3 * Math.sin(t * 9));
      /* 小房子跟著地面起伏 */
      const hx = p.x + 320, hy = Y(hx, 0), tilt = Math.atan2(Y(hx + 10, 0) - Y(hx - 10, 0), 20);
      c.save(); c.translate(hx, hy); c.rotate(tilt);
      c.fillStyle = '#e9e4d6'; c.fillRect(-22, -30, 44, 30);
      c.fillStyle = COL.coral; c.beginPath(); c.moveTo(-28, -30); c.lineTo(0, -52); c.lineTo(28, -30); c.closePath(); c.fill();
      c.fillStyle = '#5d6d75'; c.fillRect(-6, -16, 12, 16);
      c.restore();
    });
    const dx = p.x + 180;
    WV.dot(c, dx, Y(dx, 58), { a, r: 8 });
    c.restore();
  }
  const PANS = [
    { f: panWater, zh: '水波', en: 'Water wave', szh: '介質：水', sen: 'medium: water' },
    { f: panSound, zh: '聲波', en: 'Sound', szh: '介質：空氣', sen: 'medium: air' },
    { f: panSpring, zh: '彈簧波', en: 'Spring wave', szh: '介質：彈簧', sen: 'medium: spring' },
    { f: panQuake, zh: '地震波', en: 'Seismic wave', szh: '介質：岩石', sen: 'medium: rock' }
  ];
  function step3(c, s) {
    const u = s.u, k = 0.3 + 0.7 * s.k;
    P(c, k, L('力學波：要靠介質才傳得出去', 'Mechanical waves need a medium'), 480, 40, COL.teal, 26);
    PANS.forEach((q, i) => {
      const p = PAN[i], a = Math.max(0.3 * k, fin(s, 3, 0.2 + i * 0.6, 0.6));
      WV.panel(c, p.x, p.y, p.w, p.h, { a, title: L(q.zh, q.en), sub: L(q.szh, q.sen) });
      if (a > 0.02) q.f(c, p, u, a);
      WV.goArrow(c, p.x + p.w - 84, p.y + 24, p.x + p.w - 20, { a, lw: 5, head: 15 });
    });
    M3.caption(c, fin(s, 3, 5.8, 0.6), L('沒有介質，力學波就傳不出去', 'No medium, no mechanical wave'), COL.yellow, 480, 508, 26);
  }

  /* ═══════════ 第 4 步：電磁波不需要介質 ═══════════ */
  const EM = [
    { y: 132, lam: 150, amp: 13, col: COL.green, zh: '無線電波', en: 'Radio waves' },
    { y: 202, lam: 56, amp: 12, col: '#fff1b0', zh: '光', en: 'Light' },
    { y: 272, lam: 22, amp: 9, col: COL.pink, zh: 'X 射線', en: 'X-rays' }
  ];
  function space(c, u, a) {
    M3.withA(c, a, () => {
      c.fillStyle = 'rgba(5,12,20,0.55)'; c.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 80; i++) {
        const x = hash(i + 1) * 960, y = hash(i + 101) * 520 + 10, tw = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(u * 2 + i));
        c.fillStyle = 'rgba(246,243,234,' + tw.toFixed(2) + ')'; c.fillRect(x, y, 2, 2);
      }
      /* 太陽 */
      W5.glow(c, -60, 190, 280, COL.yellow, 0.35);
      const g = c.createRadialGradient(-80, 175, 20, -60, 190, 170);
      g.addColorStop(0, '#fff7c2'); g.addColorStop(0.6, '#ffd23f'); g.addColorStop(1, '#ff9a2e');
      c.fillStyle = g; c.beginPath(); c.arc(-60, 190, 170, 0, TAU); c.fill();
      /* 地球 */
      W5.glow(c, 862, 202, 90, COL.teal, 0.25);
      const e = c.createRadialGradient(845, 185, 8, 862, 202, 56);
      e.addColorStop(0, '#7fd3ff'); e.addColorStop(1, '#1d5f8f');
      c.fillStyle = e; c.beginPath(); c.arc(862, 202, 56, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(862, 202, 56, 0, TAU); c.clip();
      c.fillStyle = '#4fae6a';
      c.beginPath(); c.ellipse(846, 182, 20, 13, 0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(878, 222, 16, 22, -0.3, 0, TAU); c.fill();
      c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.arc(892, 214, 56, 0, TAU); c.fill();
      c.restore();
    });
    T(c, a, L('太陽', 'Sun'), 52, 190, COL.white, 26);
    T(c, a, L('地球', 'Earth'), 862, 290, COL.white, 24);
  }
  function emLine(c, q, xs, xf, u, a) {
    if (xf <= xs + 2) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = q.col; c.lineWidth = 3.5; c.lineJoin = 'round';
      c.shadowColor = q.col; c.shadowBlur = 8;
      c.beginPath();
      for (let x = xs; x <= xf; x += 2) {
        const y = q.y - q.amp * Math.sin(TAU * ((x - xs) / q.lam - u * WV.SPEED / q.lam));
        if (x === xs) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke(); c.restore();
    });
  }
  function bellJar(c, x, base, u, a) {
    M3.withA(c, a, () => {
      c.fillStyle = '#5d6d75'; c.fillRect(x - 74, base, 148, 10);
      /* 鬧鐘（在響：抖動） */
      const j = M3.shake(u, 2.2, 40, 1);
      c.save(); c.translate(x + j, base - 24);
      c.fillStyle = COL.coral; c.beginPath(); c.arc(-14, -16, 8, 0, TAU); c.arc(14, -16, 8, 0, TAU); c.fill();
      c.fillStyle = '#e9e4d6'; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
      c.strokeStyle = '#3c4a52'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.moveTo(0, 0); c.lineTo(9, 4); c.stroke();
      c.fillStyle = '#3c4a52'; c.fillRect(-14, 16, 5, 8); c.fillRect(9, 16, 5, 8);
      c.restore();
      /* 玻璃鐘罩 */
      c.save(); c.strokeStyle = 'rgba(205,238,255,0.8)'; c.lineWidth = 3; c.fillStyle = 'rgba(205,238,255,0.08)';
      c.beginPath(); c.moveTo(x - 62, base); c.lineTo(x - 62, base - 62); c.arc(x, base - 62, 62, Math.PI, 0); c.lineTo(x + 62, base); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x, base - 124); c.lineTo(x, base - 134); c.stroke();
      c.restore();
    });
    T(c, a, L('真空', 'Vacuum'), x, base - 92, COL.teal, 22);
  }
  function mark(c, x, y, ok, a) {
    M3.withA(c, a, () => {
      c.save(); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = ok ? COL.green : COL.coral; c.beginPath();
      if (ok) { c.moveTo(x - 11, y); c.lineTo(x - 3, y + 9); c.lineTo(x + 12, y - 10); }
      else { c.moveTo(x - 10, y - 10); c.lineTo(x + 10, y + 10); c.moveTo(x + 10, y - 10); c.lineTo(x - 10, y + 10); }
      c.stroke(); c.restore();
    });
  }
  function step4(c, s) {
    const a = 0.3 + 0.7 * s.k, u = s.u;
    space(c, u, a);
    P(c, a, L('電磁波：不需要介質', 'EM waves: no medium needed'), 480, 40, COL.teal, 26);
    const xs = 130, xf = lerp(xs, 800, ease(seg(u, 0.4, 3.0)));
    EM.forEach((q, i) => {
      emLine(c, q, xs, xf, u, a);
      T(c, fin(s, 4, 0.8 + i * 0.5, 0.5) * a, L(q.zh, q.en), 200, q.y - 36, q.col, 24, 'left');
    });
    WV.goArrow(c, 330, 330, 330 + 370 * ease(seg(u, 3.0, 3.7)) + 0.1, { a: fin(s, 4, 3.0, 0.5) * a, label: L('穿過幾乎真空的太空', 'Across nearly empty space'), labelY: 302 });
    /* 對照：真空鐘罩 */
    const aJ = fin(s, 4, 4.4, 0.6) * a;
    bellJar(c, 150, 466, u, aJ);
    const a1 = fin(s, 4, 5.0, 0.5) * a, a2 = fin(s, 4, 6.0, 0.5) * a;
    mark(c, 270, 400, false, a1);
    T(c, a1, L('聲音（力學波）：鐘在響，外面聽不到', 'Sound: the bell rings, but nothing is heard'), 294, 400, COL.coral, 24, 'left');
    mark(c, 270, 446, true, a2);
    T(c, a2, L('光（電磁波）：照樣穿過真空，看得到鐘', 'Light still crosses the vacuum: we see it'), 294, 446, COL.green, 24, 'left');
    M3.caption(c, fin(s, 4, 7.0, 0.6) * a, L('電磁波在真空中也能傳播', 'EM waves travel even in a vacuum'), COL.yellow, 560, 504, 26);
  }

  /* ═══════════ 第 5 步：兩種振動方向 ═══════════ */
  function step5(c, s) {
    const a = 0.3 + 0.7 * s.k, u = s.u, X0 = 150, X1 = 910, N = 25, K = 12;
    /* 上排：橫波 */
    const wT = { A: 34, x0: X0 };
    P(c, a, L('橫波', 'Transverse'), 24, 78, COL.white, 26, 'left');
    const pts = WV.transRow(c, { x0: X0, x1: X1, y: 175, n: N, t: u, wave: wT, track: K, r: 7, a });
    WV.vibArrow(c, pts[K].x + 34, 175, { dir: 'v', len: 2 * 34 + 30, a: fin(s, 5, 1.6, 0.5) * a });
    WV.goArrow(c, 640, 78, 640 + 250 * ease(seg(u, 0.8, 1.5)) + 0.1, { a: fin(s, 5, 0.8, 0.5) * a });
    T(c, fin(s, 5, 0.8, 0.5) * a, L('前進方向', 'Travel'), 624, 78, COL.yellow, 22, 'right');
    P(c, fin(s, 5, 2.8, 0.5) * a, L('振動方向 ⊥ 前進方向（互相垂直）', 'Vibration ⊥ travel (perpendicular)'), 480, 262, COL.teal, 24);
    /* 下排：縱波 */
    const wL = { A: 12, x0: X0 };
    const aB = fin(s, 5, 3.6, 0.6) * a;
    P(c, aB, L('縱波', 'Longitudinal'), 24, 330, COL.white, 26, 'left');
    const cols = WV.longRow(c, { x0: X0, x1: X1, y: 392, n: N, t: u, wave: wL, track: { i: K }, r: 8, a: aB });
    WV.vibArrow(c, cols[K].x, 432, { dir: 'h', len: 2 * 12 + 56, a: fin(s, 5, 4.8, 0.5) * a });
    WV.goArrow(c, 640, 330, 640 + 250 * ease(seg(u, 4.2, 4.9)) + 0.1, { a: fin(s, 5, 4.2, 0.5) * a });
    T(c, fin(s, 5, 4.2, 0.5) * a, L('前進方向', 'Travel'), 624, 330, COL.yellow, 22, 'right');
    P(c, fin(s, 5, 6.0, 0.5) * a, L('振動方向 ∥ 前進方向（互相平行）', 'Vibration ∥ travel (parallel)'), 480, 484, COL.teal, 24);
  }

  W5.register('wtypes', {
    canvas: 'cvs-wtypes',
    steps: [9, 9.5, 9.5, 9.5, 9.5],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
    }
  });
})();
