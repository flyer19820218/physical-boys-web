/* ==================================================================
   waves_2_temp_1212_v1.js ｜ waves_2 分頁 5「冬夜的鐘聲特別清楚，聲音怕冷嗎？」（空氣中聲速 v ＝ 331 ＋ 0.6 t）
   5 步：1 0 °C　2 15 °C　3 40 °C　4 每升高 1 °C（v–t 圖）　5 其他因素（溫度、濕度、風向；響度、音調不影響）
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   第 1～3 步：一條水平空氣跑道，左端 XS＝210、右端 XE＝800，距離 DIST＝340 m（示意）。
     尺度：590 px ＝ 340 m → 1.735 px/m。
     聲速 v ＝ 331 ＋ 0.6 × t（程式算）：0 °C → 331、15 °C → 340、40 °C → 355 m/s。
     波前位置 x ＝ XS ＋ (XE − XS) × (ts × v ÷ 340)，ts＝秒錶讀數（真實時間，s）。
     到達時間 340 ÷ v（程式算、toFixed(2)）：1.03 s、1.00 s、0.96 s。
     慢動作 ×1.5（三步同一倍率）：畫面秒數 ＝ 真實時間 × 1.5；喇叭在該步 u＝HIT 發聲。
     第 2、3 步跑道下方有淡色「對照跑道」，同一個秒錶、同一時刻出發，重播前面幾次的波前。
   第 4 步 v–t 圖：橫軸 0～40 °C（12.5 px/°C），縱軸 325～360 m/s（8 px per m/s）；放大框 ×10。
   第 5 步：三張小卡（溫度、濕度、風向，只做定性）＋一張「響度、音調」賽跑卡（四個波前用同一個速度算，必然同時到）。
   波源（2026-12-11 老師：不畫人、不畫手）：喇叭（WV.speaker）。不解釋「為什麼氣溫高聲速快」。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, hash = W5.hash, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [9.5, 9.5, 10.5, 10.5, 11];
  const SLOW = 1.5, HIT = 2.2;
  const DIST = 340;
  const XS = 210, XE = 800, LW = XE - XS;
  const LANE_Y = 280, LH = 44;
  const GH = 22, GHOST_Y = [400, 446];
  const DIM_Y = 356;
  const C_V = COL.yellow;

  /* ── 物理（程式算） ── */
  const vOf = t => 331 + 0.6 * t;
  const vStr = t => String(Math.round(vOf(t) * 10) / 10);
  const CASES = [0, 15, 40].map(t => {
    const v = vOf(t), tArr = DIST / v;
    return { t, v, vS: vStr(t), tArr, tS: tArr.toFixed(2) };      /* 1.03、1.00、0.96 */
  });
  const simT = u => Math.max(0, (u - HIT) / SLOW);
  const frontX = (ts, cs) => XS + LW * Math.min(1, ts * cs.v / DIST);
  const arriveU = cs => HIT + cs.tArr * SLOW;

  /* 空氣色調：冷藍 ↔ 暖橘（只是視覺提示） */
  function airTint(t, a) {
    const q = clamp01(t / 40);
    const r = Math.round(lerp(120, 255, q)), g = Math.round(lerp(185, 165, q)), b = Math.round(lerp(255, 95, q));
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  const tempCol = t => (t <= 15 ? W5.mix(COL.teal, COL.white, clamp01(t / 15)) : W5.mix(COL.white, COL.coral, clamp01((t - 15) / 25)));   /* 冷青 → 白 → 暖珊瑚 */

  /* ═══════════ 共用：標題、秒錶、右上膠囊 ═══════════ */
  function title(c, s, zh, en) { P(c, 0.3 + 0.7 * s.k, L(zh, en), 480, 40, COL.white, 26); }
  function stopwatch(c, ts, tag) {
    const x = 18, y = 64, w = 290, h = 56, cx = 46, cy = y + h / 2 + 2;
    c.save(); W5.rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(11,26,21,0.75)'; c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = COL.teal; c.fillRect(cx - 4, cy - 25, 8, 5);
    c.beginPath(); c.arc(cx, cy, 17, 0, TAU); c.fillStyle = '#10302a'; c.fill(); c.strokeStyle = COL.teal; c.lineWidth = 3; c.stroke();
    const ang = -Math.PI / 2 + TAU * ts;
    c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12 * Math.cos(ang), cy + 12 * Math.sin(ang)); c.stroke();
    c.restore();
    T(c, 1, ts.toFixed(2) + ' s', 74, y + h / 2, COL.white, 30, 'left', true);
    if (tag) T(c, 1, tag, 192, y + h / 2, COL.dim, 22, 'left');
  }
  function slowCap(c, a) { P(c, a, L('慢動作 ×', 'Slow motion ×') + SLOW.toFixed(1), 944, 92, COL.teal, 24, 'right'); }

  /* 兩段式算式（左半先出、右半「＝ 答案」後出），共用一個底框 */
  function equation(c, left, right, aL, aR, x, y, size, col) {
    if (aL <= 0.02) return;
    const gap = ' ';
    const wL = W5.tw(c, left + gap, size, true), wR = W5.tw(c, right, size, true);
    const w = wL + wR + 36, h = size + 22, x0 = x - w / 2;
    M3.withA(c, aL, () => {
      c.save(); W5.rr(c, x0, y - h / 2, w, h, 14); c.fillStyle = 'rgba(11,26,21,0.9)'; c.fill();
      c.strokeStyle = W5.rgba(col || C_V, 0.75); c.lineWidth = 2; c.stroke(); c.restore();
    });
    T(c, aL, left, x0 + 18, y, COL.white, size, 'left', true);
    T(c, aR, right, x0 + 18 + wL, y, col || C_V, size, 'left', true);
  }

  /* ═══════════ 圖示 ═══════════ */
  /* 耳朵（同 waves_2_media 的原創簡圖，面向左） */
  function ear(c, x, y, s, glowA, a) {
    M3.withA(c, a == null ? 1 : a, () => {
      if (glowA > 0.02) W5.glow(c, x - 10 * s, y, 70 * s, COL.yellow, 0.5 * glowA);
      c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(14, -40);
      c.bezierCurveTo(-18, -46, -36, -22, -32, 2);
      c.bezierCurveTo(-29, 20, -18, 24, -16, 34);
      c.bezierCurveTo(-14, 46, 2, 50, 8, 40);
      c.bezierCurveTo(14, 30, 22, 20, 24, 4);
      c.bezierCurveTo(26, -10, 30, -34, 14, -40);
      c.closePath();
      const g = c.createLinearGradient(-32, -40, 24, 40); g.addColorStop(0, '#f3c9a4'); g.addColorStop(1, '#c98f6b');
      c.fillStyle = g; c.fill(); c.strokeStyle = glowA > 0.3 ? COL.yellow : '#f6f3ea'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(6, -28); c.bezierCurveTo(-14, -30, -22, -12, -18, 2); c.bezierCurveTo(-15, 12, -6, 14, -6, 24);
      c.strokeStyle = '#8a5a40'; c.lineWidth = 3.5; c.stroke();
      c.beginPath(); c.arc(-4, 2, 6, 0, TAU); c.fillStyle = '#5b3828'; c.fill();
      c.restore();
    });
  }
  /* 喇叭：發聲時紙盆前後振一下；pulse 0..1 */
  function speaker(c, x, y, s, u, hit, a) {
    const k = u - hit, env = k >= -0.05 && k < 0.6 ? Math.max(0, 1 - Math.abs(k - 0.05) / 0.55) : 0;
    const d = 7 * env * Math.sin(TAU * 9 * Math.max(0, k));
    WV.speaker(c, x, y, { s, d, a: a == null ? 1 : a });
    if (env > 0.05) {
      c.save(); c.strokeStyle = W5.rgba(COL.yellow, 0.8 * env); c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x + 14 * s, y, (22 + i * 12) * s + 6 * (1 - env), -0.6, 0.6); c.stroke(); }
      c.restore();
    }
  }
  /* 溫度計：o { x 管中心, top 管頂, y0 0 °C 的 y, k px/°C, t 讀數, ticks, s 粗細倍率, a } */
  function thermometer(c, o) {
    const x = o.x, s = o.s || 1, tw2 = 10 * s, br = 17 * s, top = o.top, bulbY = o.y0 + o.k * 6 + br * 0.9;
    const yT = o.y0 - o.k * o.t;
    M3.withA(c, o.a == null ? 1 : o.a, () => {
      c.save();
      /* 玻璃管 */
      W5.rr(c, x - tw2, top, tw2 * 2, bulbY - top, tw2); c.fillStyle = 'rgba(220,240,250,0.16)'; c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.5; c.stroke();
      c.beginPath(); c.arc(x, bulbY, br, 0, TAU); c.fillStyle = 'rgba(220,240,250,0.16)'; c.fill(); c.stroke();
      /* 紅色液柱 */
      const lw = tw2 * 0.9;
      c.fillStyle = '#ff4d4d';
      W5.rr(c, x - lw / 2, yT, lw, bulbY - yT, lw / 2); c.fill();
      c.beginPath(); c.arc(x, bulbY, br - 4 * s, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(x - br * 0.35, bulbY - br * 0.35, br * 0.25, 0, TAU); c.fill();
      /* 刻度 */
      if (o.ticks) {
        c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2;
        for (let t = 0; t <= 50; t += 5) {
          const y = o.y0 - o.k * t, len = t % 10 === 0 ? 10 : 6;
          c.beginPath(); c.moveTo(x + tw2 + 2, y); c.lineTo(x + tw2 + 2 + len, y); c.stroke();
        }
      }
      c.restore();
      if (o.ticks) [0, 20, 40].forEach(t => T(c, 1, String(t), x + tw2 + 16, o.y0 - o.k * t, COL.dim, 22, 'left', true));
    });
  }

  /* ═══════════ 跑道 ═══════════ */
  const AIR_DOTS = []; for (let k = 0; k < 50; k++) AIR_DOTS.push({ x: XS + 10 + hash(k * 3.7 + 1) * (LW - 20), y: (hash(k * 5.3 + 2) - 0.5) * (LH - 12) });
  function lanePath(c, y, h) { W5.rr(c, XS, y - h / 2, LW, h, h / 2); }
  function mainLane(c, t) {
    c.save(); lanePath(c, LANE_Y, LH); c.fillStyle = airTint(t, 0.26); c.fill();
    c.strokeStyle = 'rgba(225,243,252,0.8)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(XS + 20, LANE_Y - LH / 2 + 7); c.lineTo(XE - 20, LANE_Y - LH / 2 + 7); c.stroke();
    c.restore();
    AIR_DOTS.forEach(d => { c.fillStyle = 'rgba(246,243,234,0.7)'; c.beginPath(); c.arc(d.x, LANE_Y + d.y, 2.2, 0, TAU); c.fill(); });
  }
  /* 波前：發亮的垂直光帶＋後面淡淡的疏密 */
  function waveFront(c, y, h, x, a, bright) {
    if (a <= 0.02 || x <= XS + 1) return;
    c.save(); lanePath(c, y, h); c.clip();
    M3.withA(c, a, () => {
      for (let k = 1; k <= 7; k++) {
        const xx = x - k * 16; if (xx < XS) break;
        c.fillStyle = W5.rgba(k % 2 ? COL.coral : COL.yellow, (bright ? 0.34 : 0.2) * (1 - k / 8));
        c.fillRect(xx - 4, y - h / 2, 8, h);
      }
      const g = c.createLinearGradient(x - 30, 0, x + 8, 0);
      const hc = bright ? '255,224,102' : '200,225,235';
      g.addColorStop(0, 'rgba(' + hc + ',0)'); g.addColorStop(0.75, 'rgba(' + hc + ',0.5)'); g.addColorStop(1, bright ? 'rgba(255,248,210,0.95)' : 'rgba(235,245,250,0.85)');
      c.fillStyle = g; c.fillRect(x - 30, y - h / 2, 38, h);
      c.fillStyle = bright ? '#fff8d2' : '#e6f1f5'; c.fillRect(x - 2.5, y - h / 2, 5, h);
    });
    c.restore();
    if (bright) W5.glow(c, x, y, 40, COL.yellow, 0.45 * a);
  }
  /* 距離標示 */
  function distMark(c, a) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(XS, DIM_Y); c.lineTo(XE, DIM_Y);
      c.moveTo(XS, DIM_Y - 9); c.lineTo(XS, DIM_Y + 9); c.moveTo(XE, DIM_Y - 9); c.lineTo(XE, DIM_Y + 9); c.stroke(); c.restore();
    });
    P(c, a, L('340 m（示意）', '340 m (schematic)'), (XS + XE) / 2, DIM_Y, COL.white, 22);
  }

  const EAR_X = 866, EAR_S = 0.6, EAR_DY = -8;
  const STEP_CASE = { 1: 0, 2: 1, 3: 2 };
  const TITLES = {
    1: ['冬天很冷：0 °C', 'A cold winter day: 0 °C'],
    2: ['涼爽的天氣：15 °C', 'A cool day: 15 °C'],
    3: ['炎熱的夏天：40 °C', 'A hot summer day: 40 °C']
  };

  /* ═══════════ 第 1～3 步：同一條跑道，換氣溫 ═══════════ */
  function race(c, s) {
    const u = s.u, ci = STEP_CASE[s.n], cs = CASES[ci];
    title(c, s, TITLES[s.n][0], TITLES[s.n][1]);
    /* 溫度：從上一步的讀數升到這一步 */
    const tPrev = ci === 0 ? 20 : CASES[ci - 1].t;          /* 第 1 步：從 20 °C 降到 0 °C */
    const tNow = lerp(tPrev, cs.t, ease(seg(u, 0.3, 1.5)));
    thermometer(c, { x: 62, top: 178, y0: 420, k: 4.4, t: tNow, ticks: true });
    T(c, 1, L('氣溫 t ＝ ', 'Air temp t = ') + Math.round(tNow) + ' °C', 104, 206, tempCol(tNow), 28, 'left', true);

    /* 秒錶、慢動作倍率 */
    const ua = arriveU(cs);
    stopwatch(c, Math.min(simT(u), cs.tArr), u >= ua ? L('停', 'stop') : u >= HIT ? L('慢動作', 'slow-mo') : '');
    slowCap(c, 1);

    /* 上方大算式 */
    equation(c, 'v ＝ 331 ＋ 0.6 × ' + cs.t, '＝ ' + cs.vS + ' m/s', fin(s, s.n, 0.6, 0.5), fin(s, s.n, 1.4, 0.5), 560, 150, 30);

    /* 跑道、距離、喇叭、耳朵 */
    mainLane(c, tNow);
    distMark(c, fin(s, s.n, 0.2, 0.5));
    speaker(c, 182, LANE_Y, 0.6, u, HIT);
    if (u >= HIT) waveFront(c, LANE_Y, LH, frontX(simT(u), cs), 1 - seg(u, ua, ua + 0.6), true);
    const pulse = u >= ua ? Math.max(0.55, 1 - (u - ua) / 1.2) : 0;
    ear(c, EAR_X, LANE_Y + EAR_DY, EAR_S, pulse);
    const aH = fin(s, s.n, ua + 0.1, 0.4);
    if (aH > 0.02) {
      const str = L('聽到了 ', 'Heard! ') + cs.tS + ' s', w = W5.tw(c, str, 22) + 28;
      P(c, aH, str, Math.min(EAR_X, 950 - w / 2), LANE_Y + 46, COL.yellow, 22);
    }

    /* 對照跑道（前幾次，淡色，同一個秒錶） */
    for (let g = 0; g < ci; g++) {
      const gc = CASES[g], gy = GHOST_Y[g], aG = fin(s, s.n, 0.3 + g * 0.2, 0.5);
      M3.withA(c, aG, () => {
        c.save(); lanePath(c, gy, GH); c.fillStyle = airTint(gc.t, 0.16); c.fill();
        c.strokeStyle = 'rgba(225,243,252,0.4)'; c.lineWidth = 2; c.stroke(); c.restore();
      });
      T(c, aG, gc.t + ' °C', XS - 14, gy, tempCol(gc.t), 22, 'right', true);
      const gua = arriveU(gc);
      if (u >= HIT) waveFront(c, gy, GH, frontX(simT(u), gc), aG * (1 - 0.5 * seg(u, gua, gua + 0.5)), false);
      T(c, fin(s, s.n, gua + 0.05, 0.4), gc.tS + ' s', XE + 14, gy, COL.dim, 22, 'left', true);
    }
    if (ci > 0) T(c, fin(s, s.n, 0.5, 0.5), L('對照：', 'Compare:'), XS - 14, GHOST_Y[0] - 30, COL.dim, 22, 'right');

    /* 底部：除法算式 → 第 3 步換成結論 */
    const calc = L('340 m ÷ ' + cs.vS + ' m/s ＝ ' + cs.tS + ' s', '340 m ÷ ' + cs.vS + ' m/s = ' + cs.tS + ' s');
    if (s.n < 3) {
      M3.caption(c, fin(s, s.n, ua + 0.9, 0.6), calc, COL.white, 480, 505, 24);
    } else {
      const aC = fin(s, 3, ua + 0.9, 0.6) * (1 - fin(s, 3, 6.6, 0.5));
      M3.caption(c, aC, calc, COL.white, 480, 505, 24);
      const aE = fin(s, 3, 7.1, 0.6);
      if (aE > 0.02) W5.glow(c, 480, 505, 260, COL.yellow, 0.14 * aE);
      P(c, aE, L('氣溫愈高，聲速愈快', 'Higher temperature, faster sound'), 480, 505, COL.yellow, 30);
    }
  }

  /* ═══════════ 第 4 步：v–t 圖 ═══════════ */
  const GX0 = 140, GY0 = 440, KX = 12.5, KY = 8;      /* t＝0 在 x＝140；v＝325 在 y＝440 */
  const gx = t => GX0 + KX * t, gy = v => GY0 - KY * (v - 325);
  const PTS = [{ t: 0, at: 0.9, dx: 22, dy: 28, al: 'left' }, { t: 15, at: 1.6, dx: -14, dy: -26, al: 'right' }, { t: 40, at: 2.3, dx: 12, dy: 28, al: 'left' }];
  const ZIN = { x: 182, y: 130, w: 244, h: 132 };    /* 放大框 */
  const ZK = 10;                                     /* 放大 10 倍 */
  function step4(c, s) {
    const u = s.u;
    title(c, s, '每升高 1 °C，聲速增加 0.6 m/s', 'Each 1 °C warmer: +0.6 m/s');
    /* 座標軸 */
    const aAx = fin(s, 4, 0.1, 0.6);
    M3.withA(c, aAx, () => {
      c.save();
      c.strokeStyle = 'rgba(246,243,234,0.14)'; c.lineWidth = 1.5; c.setLineDash([4, 6]);
      for (let v = 330; v <= 360; v += 5) { c.beginPath(); c.moveTo(GX0, gy(v)); c.lineTo(gx(40), gy(v)); c.stroke(); }
      for (let t = 10; t <= 40; t += 10) { c.beginPath(); c.moveTo(gx(t), GY0); c.lineTo(gx(t), gy(360)); c.stroke(); }
      c.setLineDash([]);
      c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.5;
      W5.arrow(c, GX0, GY0, gx(43), GY0, 'rgba(246,243,234,0.85)', 2.5, 12);
      W5.arrow(c, GX0, GY0, GX0, gy(362.5), 'rgba(246,243,234,0.85)', 2.5, 12);
      /* 縱軸不從 0 開始：斷軸記號 */
      c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(GX0 - 7, GY0 - 8); c.lineTo(GX0 + 7, GY0 - 12); c.moveTo(GX0 - 7, GY0 - 14); c.lineTo(GX0 + 7, GY0 - 18); c.stroke();
      for (let t = 0; t <= 40; t += 10) { c.beginPath(); c.moveTo(gx(t), GY0); c.lineTo(gx(t), GY0 + 8); c.stroke(); }
      for (let v = 330; v <= 360; v += 5) { c.beginPath(); c.moveTo(GX0 - 8, gy(v)); c.lineTo(GX0, gy(v)); c.stroke(); }
      c.restore();
    });
    for (let t = 0; t <= 40; t += 10) T(c, aAx, String(t), gx(t), GY0 + 26, COL.white, 22, 'center', true);
    for (let v = 330; v <= 360; v += 5) T(c, aAx, String(v), GX0 - 14, gy(v), COL.white, 22, 'right', true);
    T(c, aAx, L('氣溫 t（°C）', 'Temp t (°C)'), gx(43) + 10, GY0, COL.white, 22, 'left');
    T(c, aAx, L('聲速 v（m/s）', 'Speed v (m/s)'), GX0 - 12, gy(362.5) - 26, C_V, 22, 'left');

    /* 直線（三點出現後畫過去） */
    const gL = ease(seg(u, 2.9, 4.1));
    if (gL > 0.005) {
      c.save(); c.strokeStyle = C_V; c.lineWidth = 4; c.lineCap = 'round'; c.shadowColor = W5.rgba(C_V, 0.6); c.shadowBlur = 10;
      c.beginPath(); c.moveTo(gx(0), gy(vOf(0))); c.lineTo(gx(40 * gL), gy(vOf(40 * gL))); c.stroke(); c.restore();
    }
    /* 三個點 */
    PTS.forEach(p => {
      const a = fin(s, 4, p.at, 0.35), sc = 0.6 + 0.4 * ease(clamp01((u - p.at) / 0.25));
      if (a <= 0.02) return;
      const x = gx(p.t), y = gy(vOf(p.t));
      W5.glow(c, x, y, 26, C_V, 0.5 * a);
      M3.withA(c, a, () => { c.save(); c.beginPath(); c.arc(x, y, 8 * sc, 0, TAU); c.fillStyle = C_V; c.fill(); c.strokeStyle = COL.white; c.lineWidth = 2; c.stroke(); c.restore(); });
      T(c, a, '(' + p.t + ', ' + vStr(p.t) + ')', x + p.dx, y + p.dy, COL.white, 22, p.al, true);
    });
    P(c, fin(s, 4, 4.2, 0.5), L('三點在同一條直線上', 'All three on one straight line'), 700, 290, C_V, 22);

    /* 斜率小三角：直線上 t＝20→21（太小，用放大框看） */
    const aZ = fin(s, 4, 4.8, 0.5);
    const tx0 = 20, sx0 = gx(tx0), sy0 = gy(vOf(tx0)), sx1 = gx(tx0 + 1), sy1 = gy(vOf(tx0 + 1));
    if (aZ > 0.02) {
      M3.withA(c, aZ, () => {
        c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.5;
        c.beginPath(); c.arc((sx0 + sx1) / 2, (sy0 + sy1) / 2, 16, 0, TAU); c.stroke();
        c.setLineDash([5, 5]); c.lineWidth = 2;
        c.beginPath(); c.moveTo((sx0 + sx1) / 2 - 6, (sy0 + sy1) / 2 - 15); c.lineTo(ZIN.x + ZIN.w - 40, ZIN.y + ZIN.h); c.stroke();
        c.setLineDash([]);
        /* 放大框 */
        W5.rr(c, ZIN.x, ZIN.y, ZIN.w, ZIN.h, 12); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill();
        c.strokeStyle = COL.teal; c.lineWidth = 2; c.stroke();
        c.restore();
      });
      T(c, aZ, L('放大看', 'Zoom in'), ZIN.x + 14, ZIN.y + 22, COL.teal, 22, 'left');
      /* 放大後的直線與三角形 */
      const ax = ZIN.x + 34, ay = ZIN.y + ZIN.h - 32, bx = ax + KX * ZK, cy = ay - 0.6 * KY * ZK;
      const slope = (0.6 * KY) / KX;
      M3.withA(c, aZ, () => {
        c.save(); c.strokeStyle = C_V; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ax - 18, ay + 18 * slope); c.lineTo(bx + 14, cy - 14 * slope); c.stroke(); c.restore();
      });
      const gH = ease(seg(u, 5.4, 6.0)), gV = ease(seg(u, 6.1, 6.7));
      c.save(); c.lineCap = 'round';
      if (gH > 0.01) { c.strokeStyle = COL.teal; c.lineWidth = 4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, gH), ay); c.stroke(); }
      if (gV > 0.01) { c.strokeStyle = COL.coral; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, ay); c.lineTo(bx, lerp(ay, cy, gV)); c.stroke(); }
      c.restore();
      T(c, fin(s, 4, 5.8, 0.4), '＋1 °C', (ax + bx) / 2, ay + 20, COL.teal, 22, 'center', true);
      T(c, fin(s, 4, 6.5, 0.4), '＋0.6', bx + 10, cy + 10, COL.coral, 22, 'left', true);
      T(c, fin(s, 4, 6.5, 0.4), 'm/s', bx + 10, cy + 36, COL.coral, 22, 'left', true);
    }
    M3.caption(c, fin(s, 4, 6.9, 0.5), L('氣溫 ＋1 °C → 聲速 ＋0.6 m/s', 'Temp +1 °C → speed +0.6 m/s'), C_V, 480, 505, 24);

    /* 多標一點：25 °C */
    const t25 = 25, x25 = gx(t25), y25 = gy(vOf(t25));
    const gUp = ease(seg(u, 7.6, 8.2)), gLeft = ease(seg(u, 8.3, 8.8));
    c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.5; c.setLineDash([6, 5]);
    if (gUp > 0.01) { c.beginPath(); c.moveTo(x25, GY0); c.lineTo(x25, lerp(GY0, y25, gUp)); c.stroke(); }
    if (gLeft > 0.01) { c.beginPath(); c.moveTo(x25, y25); c.lineTo(lerp(x25, GX0, gLeft), y25); c.stroke(); }
    c.restore();
    const a25 = fin(s, 4, 8.1, 0.3);
    if (a25 > 0.02) {
      W5.glow(c, x25, y25, 26, COL.teal, 0.5 * a25);
      M3.withA(c, a25, () => { c.save(); c.beginPath(); c.arc(x25, y25, 8, 0, TAU); c.fillStyle = COL.teal; c.fill(); c.strokeStyle = COL.white; c.lineWidth = 2; c.stroke(); c.restore(); });
    }
    T(c, fin(s, 4, 7.6, 0.4), '25', x25, GY0 + 26, COL.teal, 22, 'center', true);
    equation(c, 'v ＝ 331 ＋ 0.6 × 25', '＝ ' + vStr(25) + ' m/s', fin(s, 4, 8.6, 0.4), fin(s, 4, 9.1, 0.4), 700, 384, 24, COL.teal);
  }

  /* ═══════════ 第 5 步：還有誰會影響聲速？ ═══════════ */
  const CARD_W = 300, CARD_H = 168, CARD_Y = 70;
  const CARDS = [
    { x: 20, at: 0.3, kind: 'temp', h: ['溫度', 'Temperature'], t: ['氣溫愈高 → 聲速愈快', 'Hotter → faster'] },
    { x: 330, at: 1.2, kind: 'hum', h: ['濕度', 'Humidity'], t: ['濕度愈大 → 聲速愈快', 'More humid → faster'] },
    { x: 640, at: 2.1, kind: 'wind', h: ['風向', 'Wind'], t: ['順風 → 聲速加快', 'Tailwind → faster'] }
  ];
  /* 量過再寫：放不下就縮字，但不低於 22px */
  function fitSize(c, str, maxW, size, mono) { let z = size; while (z > 22 && W5.tw(c, str, z, mono) > maxW) z -= 1; return z; }
  function cardBox(c, x, y, w, h, a, col) {
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, x, y, w, h, 14); c.fillStyle = 'rgba(23,51,42,0.95)'; c.fill();
      c.strokeStyle = W5.rgba(col, 0.8); c.lineWidth = 2; c.stroke(); c.restore();
    });
  }
  function upArrow(c, x, y0, y1, g, a) {
    if (g <= 0.01 || a <= 0.02) return;
    M3.arrowFx(c, x, y0, x, lerp(y0, y1, g), C_V, a, 7);
    T(c, a * g, 'v', x + 22, (y0 + y1) / 2, C_V, 26, 'left', true);
  }
  function drop(c, x, y, r, col) {
    c.beginPath(); c.moveTo(x, y - r * 1.7);
    c.bezierCurveTo(x + r * 0.4, y - r * 1.0, x + r, y - r * 0.4, x + r, y + r * 0.1);
    c.arc(x, y + r * 0.1, r, 0, Math.PI);
    c.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.4, y - r * 1.0, x, y - r * 1.7);
    c.closePath(); c.fillStyle = col; c.fill();
    c.strokeStyle = 'rgba(230,246,255,0.9)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.1, r * 0.22, 0, TAU); c.fill();
  }
  function smallCard(c, s, cd) {
    const u = s.u, a = fin(s, 5, cd.at, 0.5), y = CARD_Y, x = cd.x;
    if (a <= 0.02) return;
    cardBox(c, x, y, CARD_W, CARD_H, a, COL.green);
    T(c, a, L(cd.h[0], cd.h[1]), x + 18, y + 28, COL.white, 26, 'left');
    const ix = x + 90, iy = y + 86, k = u - cd.at;
    M3.withA(c, a, () => {
      if (cd.kind === 'temp') {
        thermometer(c, { x: ix, top: iy - 46, y0: iy + 8, k: 1.4, t: lerp(10, 38, ease(clamp01((k - 0.3) / 0.8))), s: 0.7 });
      } else if (cd.kind === 'hum') {
        const n = Math.min(3, Math.floor(clamp01((k - 0.2) / 0.9) * 3 + 1));
        const D = [[ix - 26, iy + 6, 13], [ix + 6, iy - 14, 16], [ix + 34, iy + 12, 12]];
        for (let i = 0; i < n; i++) drop(c, D[i][0], D[i][1], D[i][2], 'rgba(77,170,230,0.85)');
      } else {
        /* 風（青）與聲波（黃）同向往右 */
        const sh = ((k * 40) % 24);
        c.save(); c.lineCap = 'round';
        for (let i = 0; i < 2; i++) {
          const yy = iy - 26 + i * 22, xa = ix - 60 + (i ? 12 : 0);
          c.strokeStyle = COL.teal; c.lineWidth = 4;
          c.beginPath(); c.moveTo(xa, yy); c.bezierCurveTo(xa + 30, yy - 8, xa + 55, yy + 8, xa + 86, yy); c.stroke();
          W5.arrow(c, xa + 80, yy, xa + 100, yy, COL.teal, 4, 12);
        }
        T(c, 1, L('風', 'wind'), ix + 62, iy - 26, COL.teal, 22, 'left');
        c.strokeStyle = COL.yellow; c.lineWidth = 3.5;
        for (let i = 0; i < 3; i++) { const r = 10 + i * 12 + sh * 0.5; c.globalAlpha = 1 - (i * 12 + sh * 0.5) / 44; c.beginPath(); c.arc(ix - 60, iy + 24, r, -0.55, 0.55); c.stroke(); }
        c.globalAlpha = 1;
        W5.arrow(c, ix - 6, iy + 24, ix + 30, iy + 24, COL.yellow, 4, 12);
        c.restore();
        T(c, 1, L('聲', 'sound'), ix + 38, iy + 24, COL.yellow, 22, 'left');
      }
    });
    upArrow(c, x + 236, y + 118, y + 56, ease(seg(u, cd.at + 0.6, cd.at + 1.1)), a);
    const str = L(cd.t[0], cd.t[1]), z = fitSize(c, str, CARD_W - 24, 24);
    T(c, fin(s, 5, cd.at + 0.8, 0.4), str, x + CARD_W / 2, y + CARD_H - 22, COL.white, z, 'center');
  }

  /* 賽跑卡 */
  const RC = { x: 20, y: 252, w: 920, h: 222 };
  const RXS = 214, RXE = 812, RLW = RXE - RXS, RUN0 = 3.9, RUN_D = 3.0;
  const RACERS = [
    { zh: '大聲', en: 'Loud', y: 322, sp: 18, amp: 0.55, w: 6 },
    { zh: '小聲', en: 'Soft', y: 358, sp: 18, amp: 0.2, w: 3 },
    { zh: '高音', en: 'High', y: 394, sp: 9, amp: 0.38, w: 4 },
    { zh: '低音', en: 'Low', y: 430, sp: 30, amp: 0.38, w: 4 }
  ];
  const RLH = 30;
  function raceCard(c, s) {
    const u = s.u, a = fin(s, 5, 3.0, 0.5);
    if (a <= 0.02) return;
    cardBox(c, RC.x, RC.y, RC.w, RC.h, a, COL.coral);
    const hd = L('響度、音調：', 'Loudness, pitch: '), wH = W5.tw(c, hd, 26);
    T(c, a, hd, RC.x + 18, RC.y + 28, COL.white, 26, 'left');
    T(c, a, L('不影響', 'no effect'), RC.x + 18 + wH, RC.y + 28, COL.coral, 26, 'left');
    /* 同一條跑道（分四列） */
    const top = RACERS[0].y - RLH / 2 - 4, bot = RACERS[3].y + RLH / 2 + 4;
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, RXS, top, RLW, bot - top, 16); c.fillStyle = airTint(20, 0.16); c.fill();
      c.strokeStyle = 'rgba(225,243,252,0.7)'; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(225,243,252,0.22)'; c.lineWidth = 1.5; c.setLineDash([6, 8]);
      for (let i = 1; i < 4; i++) { const yy = (RACERS[i - 1].y + RACERS[i].y) / 2; c.beginPath(); c.moveTo(RXS + 10, yy); c.lineTo(RXE - 10, yy); c.stroke(); }
      c.restore();
    });
    /* 同一個速度 → 同一個位置 */
    const q = clamp01((u - RUN0) / RUN_D), fx = RXS + (RLW - 6) * q, arrived = u >= RUN0 + RUN_D;
    const fadeF = 1 - 0.25 * seg(u, RUN0 + RUN_D, RUN0 + RUN_D + 0.6);   /* 到了之後留在終點（定格看得到四個波前並排） */
    RACERS.forEach((r, i) => {
      T(c, a, L(r.zh, r.en), RXS - 46, r.y, COL.white, 22, 'right');
      speaker(c, RXS - 14, r.y, 0.3, u, RUN0, a);
      if (u > RUN0 && fadeF > 0.02) {
        c.save(); W5.rr(c, RXS, r.y - RLH / 2, RLW, RLH, 8); c.clip();
        M3.withA(c, fadeF, () => {
          /* 尾巴：大聲亮、小聲淡；高音密、低音疏 */
          for (let k = 1; k <= 9; k++) {
            const xx = fx - k * r.sp; if (xx < RXS) break;
            c.fillStyle = W5.rgba(k % 2 ? COL.coral : COL.yellow, r.amp * (1 - k / 10));
            c.fillRect(xx - r.sp * 0.25, r.y - RLH / 2, r.sp * 0.5, RLH);
          }
          c.fillStyle = W5.rgba('#fff8d2', 0.5 + r.amp); c.fillRect(fx - r.w / 2, r.y - RLH / 2, r.w, RLH);
        });
        c.restore();
        W5.glow(c, fx, r.y, 18 + 30 * r.amp, COL.yellow, (0.15 + 0.5 * r.amp) * fadeF);
      }
    });
    /* 耳朵：四個一起到 */
    const ua = RUN0 + RUN_D, pulse = arrived ? Math.max(0.55, 1 - (u - ua) / 1.2) : 0;
    ear(c, 872, 376, 0.9, pulse, a);
    if (arrived) RACERS.forEach(r => W5.glow(c, RXE - 6, r.y, 26, COL.yellow, 0.5 * (1 - seg(u, ua, ua + 1))));
    const ok = L('同時到達 → 速度一樣', 'Arrive together → same speed');
    P(c, fin(s, 5, ua + 0.3, 0.4), ok, RC.x + RC.w - 16, RC.y + 28, C_V, fitSize(c, ok, 520, 24), 'right');
  }
  function step5(c, s) {
    title(c, s, '還有誰會影響聲速？', 'What else changes the speed of sound?');
    CARDS.forEach(cd => smallCard(c, s, cd));
    raceCard(c, s);
    const aE = fin(s, 5, 8.6, 0.6);
    if (aE > 0.02) W5.glow(c, 480, 508, 280, COL.yellow, 0.12 * aE);
    const str = L('溫度、濕度、風向會影響；響度和音調不會', 'Temperature, humidity, wind matter; loudness and pitch do not');
    P(c, aE, str, 480, 508, COL.yellow, fitSize(c, str, 900, 26));
  }

  W5.register('wtemp', {
    canvas: 'cvs-wtemp',
    steps: STEPS,
    draw(c, s) {
      if (s.n <= 3) race(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
    }
  });
})();
