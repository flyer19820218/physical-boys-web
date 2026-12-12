/* ==================================================================
   waves_2_media_1212_v1.js ｜ waves_2 分頁 4「同一聲敲擊，鋼、水、空氣誰先到？」（介質賽跑：固體 > 液體 > 氣體）
   5 步：1 空氣　2 水　3 鋼　4 同時出發　5 聲速排排看
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   三條水平跑道（上→下：空氣、水、鋼），左端 XS＝170、右端 XE＝780，同一段距離 DIST＝1000 m（示意）。
     尺度：610 px ＝ 1000 m → 0.61 px/m。
     波前位置 x ＝ XS ＋ (XE − XS) × (ts × v ÷ 1000)，ts＝秒錶讀數（真實時間，s）。
     到達時間 tArr ＝ 1000 ÷ v（程式算）：空氣 2.92 s、水 0.67 s、鋼 0.19 s。
   慢動作：畫面秒數 ＝ 真實時間 × SLOW。第 1 步 ×1.5、第 2 步 ×7、第 3 步 ×25、第 4 步三條同用 ×3（第 4 步在 u＝0.85 敲擊）。
     → 跑完：空氣 4.37 s、水 4.70 s、鋼 4.81 s；第 4 步 鋼 0.58 s、水 2.01 s、空氣 8.75 s。
   第 5 步長條圖：同一把尺，5200 m/s ＝ 390 px（0.075 px per m/s）；倍數 5200 ÷ 343、1490 ÷ 343 程式算。
   波源（2026-12-11 老師：不畫人、不畫手）：原創擺錘式敲擊錘（支架＋支點＋擺臂＋錘頭），擺下去敲跑道左端一下。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, hash = W5.hash, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [9, 9, 9, 11, 10];
  const DIST = 1000;                                   /* m（示意） */
  const XS = 170, XE = 780, LW = XE - XS;              /* 跑道左右端（畫布 px） */
  const LH = 34;                                       /* 跑道粗細 */
  const C_V = COL.yellow;

  /* 三種介質 */
  const MED = {
    air:   { v: 343,  y: 196, zh: '氣體（空氣）', en: 'Gas (air)',      short: ['空氣', 'air'] },
    water: { v: 1490, y: 312, zh: '液體（水）',   en: 'Liquid (water)', short: ['水', 'water'] },
    steel: { v: 5200, y: 428, zh: '固體（鋼）',   en: 'Solid (steel)',  short: ['鋼', 'steel'] }
  };
  const KEYS = ['air', 'water', 'steel'];
  KEYS.forEach(k => { MED[k].tArr = DIST / MED[k].v; MED[k].tStr = MED[k].tArr.toFixed(2); });
  /* 2.92、0.67、0.19 */

  /* 每一步：哪條跑道、慢動作倍率、敲擊時刻（該步第幾秒） */
  const RUN = {
    1: { lanes: ['air'], slow: 1.5, hit: 1.3 },
    2: { lanes: ['water'], slow: 7, hit: 1.3 },
    3: { lanes: ['steel'], slow: 25, hit: 1.3 },
    4: { lanes: ['air', 'water', 'steel'], slow: 3, hit: 0.85 }
  };
  const simT = (u, r) => Math.max(0, (u - r.hit) / r.slow);         /* 真實時間 */
  const frontX = (ts, m) => XS + LW * Math.min(1, ts * m.v / DIST);   /* 波前 x（和 ts×v 成正比） */
  const arriveU = (m, r) => r.hit + m.tArr * r.slow;                 /* 到達的畫面時刻 */
  const slowStr = r => (Number.isInteger(r.slow) ? String(r.slow) : r.slow.toFixed(1));

  /* ═══════════ 共用：標題、秒錶、右上膠囊、距離 ═══════════ */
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
  function slowCap(c, r, a) { P(c, a, L('慢動作 ×', 'Slow motion ×') + slowStr(r), 944, 92, COL.teal, 24, 'right'); }
  function distChip(c, a) { P(c, a, L('假設距離 1000 m（示意）', 'Assume 1000 m (schematic)'), 540, 92, COL.white, 22); }

  /* ═══════════ 跑道 ═══════════ */
  const AIR_DOTS = []; for (let k = 0; k < 46; k++) AIR_DOTS.push({ x: XS + 10 + hash(k * 3.7 + 1) * (LW - 20), y: (hash(k * 5.3 + 2) - 0.5) * (LH - 12) });
  const BUBBLES = []; for (let k = 0; k < 9; k++) BUBBLES.push({ x: XS + 30 + hash(k * 4.1 + 9) * (LW - 60), y: (hash(k * 2.9 + 4) - 0.5) * (LH - 16), r: 1.6 + hash(k * 7.7) * 1.6 });
  function lanePath(c, m) { W5.rr(c, XS, m.y - LH / 2, LW, LH, LH / 2); }

  function airLane(c, m) {
    c.save(); lanePath(c, m); c.fillStyle = 'rgba(200,232,248,0.2)'; c.fill();
    c.strokeStyle = 'rgba(225,243,252,0.75)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(XS + 18, m.y - LH / 2 + 6); c.lineTo(XE - 18, m.y - LH / 2 + 6); c.stroke();
    c.restore();
    AIR_DOTS.forEach(d => { c.fillStyle = 'rgba(246,243,234,0.75)'; c.beginPath(); c.arc(d.x, m.y + d.y, 2.2, 0, TAU); c.fill(); });
  }
  function waterLane(c, m) {
    c.save(); lanePath(c, m);
    const g = c.createLinearGradient(0, m.y - LH / 2, 0, m.y + LH / 2); g.addColorStop(0, '#3d93bd'); g.addColorStop(1, '#0e3850');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#cdeeff'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(220,245,255,0.45)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(XS + 18, m.y - LH / 2 + 6); c.lineTo(XE - 18, m.y - LH / 2 + 6); c.stroke();
    c.restore();
    BUBBLES.forEach(b => { c.strokeStyle = 'rgba(220,245,255,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, m.y + b.y, b.r, 0, TAU); c.stroke(); });
  }
  function steelLane(c, m) {
    /* 橫梁（枕木）在鋼軌下面 */
    c.save();
    for (let x = XS + 26; x < XE - 10; x += 52) {
      W5.rr(c, x - 7, m.y - LH / 2 - 4, 14, LH + 16, 3); c.fillStyle = '#5a4a3d'; c.fill();
      c.strokeStyle = 'rgba(200,180,160,0.45)'; c.lineWidth = 1.5; c.stroke();
    }
    lanePath(c, m);
    const g = c.createLinearGradient(0, m.y - LH / 2, 0, m.y + LH / 2);
    g.addColorStop(0, '#e2e9ed'); g.addColorStop(0.45, '#9aa8b0'); g.addColorStop(1, '#5d6b73');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#f2f6f8'; c.lineWidth = 2; c.stroke();
    /* 軌頭與軌腹分界 */
    c.strokeStyle = 'rgba(60,72,80,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(XS + 14, m.y - 4); c.lineTo(XE - 14, m.y - 4); c.stroke();
    /* 鉚釘 */
    for (let x = XS + 26; x < XE - 10; x += 52) {
      const ry = m.y + 7;
      c.beginPath(); c.arc(x, ry, 3.6, 0, TAU); c.fillStyle = '#4b575e'; c.fill();
      c.beginPath(); c.arc(x - 1, ry - 1, 1.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
    }
    c.restore();
  }
  const LANE_DRAW = { air: airLane, water: waterLane, steel: steelLane };

  /* 波前：發亮的垂直光帶＋後面一小段淡淡的疏密 */
  function waveFront(c, m, x, a) {
    if (a <= 0.02 || x <= XS + 1) return;
    c.save(); lanePath(c, m); c.clip();
    M3.withA(c, a, () => {
      /* 疏密尾巴（往左逐漸變淡） */
      for (let k = 1; k <= 7; k++) {
        const xx = x - k * 16; if (xx < XS) break;
        c.fillStyle = W5.rgba(k % 2 ? COL.coral : COL.yellow, 0.34 * (1 - k / 8));
        c.fillRect(xx - 4, m.y - LH / 2, 8, LH);
      }
      /* 光帶 */
      const g = c.createLinearGradient(x - 30, 0, x + 8, 0);
      g.addColorStop(0, 'rgba(255,224,102,0)'); g.addColorStop(0.75, 'rgba(255,224,102,0.55)'); g.addColorStop(1, 'rgba(255,248,210,0.95)');
      c.fillStyle = g; c.fillRect(x - 30, m.y - LH / 2, 38, LH);
      c.fillStyle = '#fff8d2'; c.fillRect(x - 2.5, m.y - LH / 2, 5, LH);
    });
    c.restore();
    W5.glow(c, x, m.y, 40, COL.yellow, 0.45 * a);
  }

  /* ═══════════ 敲擊錘（原創：擺錘式小槌） ═══════════ */
  const PX = 116, PDY = -54, POST_X = 40;            /* 支點（相對跑道中線） */
  const ANG_HIT = Math.atan2(54, 150 - PX);          /* 擺臂指向錘頭中心 (150, y) 的角度 */
  const ARM = Math.hypot(150 - PX, 54);
  const ANG_UP = ANG_HIT + 1.45;                     /* 往後拉起約 83° */
  function hammerAngle(u, hit) {
    if (u < hit - 0.95) return ANG_HIT;
    if (u < hit - 0.3) return lerp(ANG_HIT, ANG_UP, ease(seg(u, hit - 0.95, hit - 0.3)));
    if (u < hit) { const q = seg(u, hit - 0.3, hit); return lerp(ANG_UP, ANG_HIT, q * q); }   /* 加速擺下 */
    if (u < hit + 0.22) return lerp(ANG_HIT, ANG_HIT + 0.22, ease(seg(u, hit, hit + 0.22)));   /* 反彈 */
    return lerp(ANG_HIT + 0.22, ANG_HIT, ease(seg(u, hit + 0.22, hit + 0.7)));
  }
  function hammer(c, y, ang, a, flash) {
    M3.withA(c, a, () => {
      const py = y + PDY;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      /* 支架：底座＋立柱＋橫桿 */
      W5.rr(c, POST_X - 18, y + 34, 40, 10, 4); c.fillStyle = '#4b5a62'; c.fill(); c.strokeStyle = '#a9bac2'; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = '#7d8f99'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(POST_X, y + 35); c.lineTo(POST_X, py - 8); c.lineTo(PX, py - 8); c.lineTo(PX, py); c.stroke();
      /* 擺臂 */
      const hx = PX + ARM * Math.cos(ang), hy = py + ARM * Math.sin(ang);
      c.strokeStyle = '#c9d3d8'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(PX, py); c.lineTo(hx, hy); c.stroke();
      /* 錘頭（垂直於擺臂的短圓柱，打擊面朝跑道） */
      c.translate(hx, hy); c.rotate(ang + Math.PI / 2);
      const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#ffb070'); g.addColorStop(1, '#c2611f');
      W5.rr(c, -15, -11, 30, 22, 6); c.fillStyle = g; c.fill(); c.strokeStyle = '#f6f3ea'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#7a3c14'; W5.rr(c, -15, -11, 7, 22, 3); c.fill();
      c.restore();
      /* 支點螺栓 */
      c.save(); c.beginPath(); c.arc(PX, py, 6, 0, TAU); c.fillStyle = '#2c383e'; c.fill(); c.strokeStyle = '#dfe7ea'; c.lineWidth = 2; c.stroke(); c.restore();
    });
    if (flash > 0.02) {
      W5.glow(c, XS - 2, y, 46, COL.yellow, 0.75 * flash);
      c.save(); c.strokeStyle = W5.rgba(COL.yellow, flash); c.lineWidth = 3; c.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const an = -1.2 + k * 0.6, r0 = 14 + (1 - flash) * 10, r1 = r0 + 12;
        c.beginPath(); c.moveTo(XS - 4 + r0 * Math.cos(an) * 0.6, y + r0 * Math.sin(an)); c.lineTo(XS - 4 + r1 * Math.cos(an) * 0.6, y + r1 * Math.sin(an)); c.stroke();
      }
      c.restore();
    }
  }

  /* 耳朵（同 waves_2_sound 的原創簡圖，面向左） */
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
  const EAR_X = 862, EAR_S = 0.6, EAR_DY = -10;

  /* ═══════════ 一條跑道（含錘、耳、標籤、波前、到達牌） ═══════════ */
  /* o: { on 亮度 0..1, u, r(RUN), arrivalText(fn), tagA } */
  function laneRow(c, key, o) {
    const m = MED[key], on = o.on, dimA = lerp(0.26, 1, on);
    /* 標籤：左＝介質名、右＝速度 */
    T(c, dimA, L(m.zh, m.en), XS + 8, m.y - 38, on > 0.5 ? COL.white : COL.dim, 24, 'left');
    T(c, dimA, L('約 ', '≈ ') + m.v + ' m/s', XE, m.y - 38, on > 0.5 ? C_V : COL.dim, 24, 'right', true);
    /* 跑道 */
    M3.withA(c, dimA, () => LANE_DRAW[key](c, m));
    if (on < 0.5) M3.withA(c, 0.35 * (1 - on), () => { c.save(); lanePath(c, m); c.fillStyle = 'rgba(23,51,42,0.9)'; c.fill(); c.restore(); });
    /* 錘 */
    const r = o.r, u = o.u, active = !!r && on > 0.5;
    const ang = active ? hammerAngle(u, r.hit) : ANG_HIT;
    const flash = active ? clamp01(1 - Math.abs(u - r.hit - 0.08) / 0.28) * (u >= r.hit - 0.02 ? 1 : 0) : 0;
    hammer(c, m.y, ang, dimA, flash);
    /* 波前 */
    let arrived = 0;
    if (active && u >= r.hit) {
      const ts = simT(u, r), x = frontX(ts, m), ua = arriveU(m, r);
      waveFront(c, m, x, 1 - seg(u, ua, ua + 0.6));
      arrived = seg(u, ua, ua + 0.25);
    }
    /* 耳朵 */
    const ua = active ? arriveU(m, r) : 1e9;
    const pulse = active && u >= ua ? Math.max(0.55, 1 - (u - ua) / 1.2) : 0;
    ear(c, EAR_X, m.y + EAR_DY, EAR_S, pulse, dimA);
    return { arrived, ua };
  }

  /* 到達牌（耳朵下方） */
  function arrivalPill(c, m, a, str, col, size) {
    if (a <= 0.02) return;
    const sc = 0.8 + 0.2 * ease(clamp01(a * 1.4));
    const w = W5.tw(c, str, size || 22) + 28, cx = Math.min(EAR_X + 4, 950 - w / 2);   /* 不超出畫布右緣 */
    c.save(); c.translate(cx, m.y + 42); c.scale(sc, sc);
    P(c, a, str, 0, 0, col, size || 22);
    c.restore();
  }

  /* ═══════════ 第 1～3 步：單一介質 ═══════════ */
  function solo(c, s, key, zh, en) {
    const r = RUN[s.n], m = MED[key], u = s.u;
    title(c, s, zh, en);
    const ua = arriveU(m, r);
    const ts = Math.min(simT(u, r), m.tArr);
    stopwatch(c, ts, u >= ua ? L('停', 'stop') : L('慢動作', 'slow-mo'));
    slowCap(c, r, 1);
    distChip(c, fin(s, s.n, 0.2, 0.5));
    KEYS.forEach(k => laneRow(c, k, { on: k === key ? 1 : 0, u, r: k === key ? r : null }));
    const aH = fin(s, s.n, ua + 0.15, 0.4);
    arrivalPill(c, m, aH, L('聽到了 ', 'Heard! ') + m.tStr + ' s', COL.yellow, 22);
    M3.caption(c, fin(s, s.n, ua + 1.1, 0.6),
      L(m.short[0] + ' 約 ' + m.v + ' m/s → 1000 m 要 ' + m.tStr + ' s', 'In ' + m.short[1] + ' ≈ ' + m.v + ' m/s → 1000 m takes ' + m.tStr + ' s'),
      COL.yellow, 480, 512, 24);
  }

  /* ═══════════ 第 4 步：同時出發 ═══════════ */
  const RANK = ['steel', 'water', 'air'];
  function step4(c, s) {
    const r = RUN[4], u = s.u;
    title(c, s, '同時出發：誰先到？', 'All start together: who arrives first?');
    const last = arriveU(MED.air, r);
    const ts = Math.min(simT(u, r), MED.air.tArr);
    stopwatch(c, ts, u >= last ? L('停', 'stop') : L('慢動作', 'slow-mo'));
    slowCap(c, r, 1);
    distChip(c, 1);
    KEYS.forEach(k => laneRow(c, k, { on: 1, u, r }));
    RANK.forEach((k, i) => {
      const m = MED[k], a = fin(s, 4, arriveU(m, r) + 0.12, 0.45);
      const col = i === 0 ? COL.yellow : i === 1 ? COL.teal : COL.coral;
      arrivalPill(c, m, a, L('第 ' + (i + 1) + ' 名 ' + m.short[0] + ' ' + m.tStr + ' s', 'No. ' + (i + 1) + ' ' + m.short[1] + ' ' + m.tStr + ' s'), col, 22);
    });
  }

  /* ═══════════ 第 5 步：聲速排排看（長條圖） ═══════════ */
  const BX = 214, BMAX = 390, VMAX = 5200, BH = 44, AX_Y = 448;
  const bx = v => BX + BMAX * v / VMAX;
  const BARS = [
    { k: 'steel', y: 200, t0: 3.0, t1: 4.6, fill: ['#e2e9ed', '#7f8d95'], edge: '#f2f6f8' },
    { k: 'water', y: 290, t0: 1.8, t1: 2.8, fill: ['#3d93bd', '#16506e'], edge: '#cdeeff' },
    { k: 'air',   y: 380, t0: 0.8, t1: 1.5, fill: ['#dcefff', '#9cc3d8'], edge: '#f6f3ea' }
  ];
  const timesAir = v => v / MED.air.v;
  const MULT = {
    steel: String(Math.round(timesAir(MED.steel.v))),          /* 5200 ÷ 343 ＝ 15.2 → 15 */
    water: timesAir(MED.water.v).toFixed(1)                    /* 1490 ÷ 343 ＝ 4.34 → 4.3 */
  };
  function step5(c, s) {
    const u = s.u;
    title(c, s, '聲速排排看', 'Speeds of sound, side by side');
    /* 尺 */
    const aAx = fin(s, 5, 0.2, 0.5);
    M3.withA(c, aAx, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(BX, AX_Y); c.lineTo(bx(5600), AX_Y); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.setLineDash([4, 6]);
      for (let v = 1000; v <= 5000; v += 1000) { c.beginPath(); c.moveTo(bx(v), 168); c.lineTo(bx(v), AX_Y); c.stroke(); }
      c.setLineDash([]); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2;
      for (let v = 0; v <= 5000; v += 1000) { c.beginPath(); c.moveTo(bx(v), AX_Y); c.lineTo(bx(v), AX_Y + 10); c.stroke(); }
      c.beginPath(); c.moveTo(BX, 168); c.lineTo(BX, AX_Y); c.stroke();
      c.restore();
    });
    for (let v = 0; v <= 5000; v += 1000) T(c, aAx, String(v), bx(v), AX_Y + 28, COL.white, 22, 'center', true);
    T(c, aAx, 'm/s', bx(5600) + 8, AX_Y + 28, COL.dim, 22, 'left', true);
    /* 長條 */
    BARS.forEach(b => {
      const m = MED[b.k], g = ease(seg(u, b.t0, b.t1)), aL = fin(s, 5, b.t0 - 0.4, 0.4);
      T(c, aL, L(m.zh, m.en), BX - 14, b.y, COL.white, 24, 'right');
      const w = (bx(m.v) - BX) * g;
      if (w > 0.5) {
        c.save(); W5.rr(c, BX, b.y - BH / 2, Math.max(w, 6), BH, 8);
        const gr = c.createLinearGradient(0, b.y - BH / 2, 0, b.y + BH / 2); gr.addColorStop(0, b.fill[0]); gr.addColorStop(1, b.fill[1]);
        c.fillStyle = gr; c.fill(); c.strokeStyle = b.edge; c.lineWidth = 2; c.stroke(); c.restore();
      }
      const aV = fin(s, 5, b.t1, 0.4);
      T(c, aV, m.v + ' m/s', bx(m.v) + 14, b.y, C_V, 24, 'left', true);
    });
    /* 倍數 */
    P(c, fin(s, 5, 5.2, 0.5), L('約空氣的 ' + MULT.steel + ' 倍', '≈ ' + MULT.steel + ' × air'), 944, BARS[0].y, COL.teal, 24, 'right');
    P(c, fin(s, 5, 5.9, 0.5), L('約空氣的 ' + MULT.water + ' 倍', '≈ ' + MULT.water + ' × air'), 944, BARS[1].y, COL.teal, 24, 'right');
    /* 大字結論 */
    const aB = fin(s, 5, 6.8, 0.6);
    if (aB > 0.02) W5.glow(c, 480, 108, 240, COL.yellow, 0.14 * aB);
    P(c, aB, L('固體 > 液體 > 氣體', 'Solid > Liquid > Gas'), 480, 108, COL.yellow, 36);
  }

  W5.register('wmedia', {
    canvas: 'cvs-wmedia',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) solo(c, s, 'air', '聲音在空氣裡跑', 'Sound running through air');
      else if (s.n === 2) solo(c, s, 'water', '聲音在水裡跑', 'Sound running through water');
      else if (s.n === 3) solo(c, s, 'steel', '聲音在鋼裡跑', 'Sound running through steel');
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
    }
  });
})();
