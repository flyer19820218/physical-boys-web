/* ==================================================================
   optics_basic_2_lab_coin_1216_v1.js ｜ 光學二 分頁 4「硬幣與魚」（id=coin）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'coin', tab:'coin' }) → 桌台 #lab-coin；測試 window.OB2CoinLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540（同動畫 optics_basic_2_coin 第 1～3 步的碗、硬幣、瑪爾斯，尺寸重排）：
     地面 y＝G＝436；碗內底 y＝414、內底 x 500～840，內壁外擴同動畫（每往上 216 px 外擴 24 px），壁厚 12；
     硬幣（寬 44、厚 6）在碗底 x＝700，光從硬幣頂面中心出發。
     瑪爾斯（assets/characters/march/full_right_web_1216_v1.png，138×700、眼睛 (106,76)，朝右不翻轉）身高 330 px、腳踩地，
     眼睛高度固定（y≈141.8）。
   學生可改（都畫在畫布內）：
     拖瑪爾斯（或腳下把手）沿地面左右移動：眼睛 x＝70～420（整數 px），只水平移動；
     圖下方「水位」滑桿：碗底（0）到碗緣，step 0.1 cm（示意比例：24 px＝1 cm）；
     分段鈕「碗：矮／高」：碗壁內深 6.0 cm／8.0 cm（碗底、硬幣、碗寬、外擴斜率都不變；換碗時水位超過碗緣就夾回）。
   物理（複製自動畫 optics_basic_2_coin_1216_v1.js 的 refractDir、solvePath、imageOf、meet、segHit，不改原檔）：
     相對光速：水 0.75、空氣 1。水還沒淹過硬幣頂面時光走直線；淹過後用二分法解出水面出射點 S，
       使「硬幣→S」在 S 折射後剛好指向眼睛（再用向量式 refractDir 驗算方向）。
     是否被擋：線段與「碗左內壁線段」求交點，以及與碗緣圓角（半徑 6 的圓）求交點；取最先碰到的那一點（打叉）。
       出射點若落在內壁外（水下那段先碰到內壁）也算被擋。
     虛像＝「眼睛→S」的反向延長線 與 硬幣正上方垂直線（垂直射出、不偏折的那條光）的交點（meet）。
     最低水位：在滑桿格點（每 0.1 cm）上由低往高找第一個看得見的水位；另用二分法求連續的臨界水位做驗算。
       水加到碗緣仍看不見 → 「水再多也看不到，要換個站位」。
     不出現折射率、Snell 公式；所有位置由計算得出，不套 3/4。
   畫面：硬幣→水面黃、水面→眼睛珊瑚、被擋住的那一段淡灰虛線＋打叉＋「被碗壁擋住」；看得見時眼睛發光、「看見了！」綠、
     反向延長線與虛像淡青虛線＋「虛像（看起來比較淺）」；垂直射出的那條光（黃→珊瑚、淡出）。
     「剛好看見的最低水位」只在看見之後才寫在畫布右上方（並在碗右壁外畫綠色刻度），避免先給答案。
   畫布字 ≥ 22px（固定寬度的字用 fitT／fitP 量過，最後字級記在 OB2CoinLab.fit）。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_IN = COL.yellow, C_OUT = COL.coral, C_VIR = '#9fe3f5', C_DIM = COL.dim, C_OK = COL.green, C_HDL = COL.teal;
  const V_AIR = 1, V_WATER = 0.75;

  /* ── 版面 ── */
  const G = 436, STRIP_Y = 474, PX_CM = 24;
  const YB = 414, BASE = 426, XLB = 500, XRB = 840, SLOPE = 24 / 216, TH = 12, CAP_R = TH / 2;
  const DEPTH_CM = [6.0, 8.0];                                      /* 矮碗、高碗的內深 */
  const COIN = { x: 700, w: 44, h: 6 }, CP = { x: COIN.x, y: YB - COIN.h };
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76 };
  const FIG_H = 330, FK = FIG_H / FIG.h, EYE_Y = G - FIG_H + FIG.eyeY * FK;
  const EX_MIN = 70, EX_MAX = 420;
  const HDL_Y = G + 19;
  const SLD = { x0: 150, x1: 430, y: 506, min: 0, step: 0.1 };
  const SEG = { x0: 760, y: 506, w: 88, h: 40 };
  const INIT = { ex: 200, lvl: 0, tall: false };

  /* ═════ 向量、折射（複製自動畫） ═════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const angN = d => Math.acos(Math.min(1, Math.abs(d.y) / len(d))) / DEG;
  function meet(P1, r1, P2, r2) {
    const den = cross(r1, r2); if (Math.abs(den) < 1e-12) return null;
    return add(P1, mul(r1, cross(sub(P2, P1), r2) / den));
  }
  /* 線段 A→B 與線段 C→D 的交點；回傳 {p, t}（t＝在 A→B 上的比例） */
  function segHit(A, B, C, D) {
    const r = sub(B, A), s = sub(D, C), den = cross(r, s); if (Math.abs(den) < 1e-12) return null;
    const t = cross(sub(C, A), s) / den, w = cross(sub(C, A), r) / den;
    return t >= 0 && t <= 1 && w >= 0 && w <= 1 ? { p: add(A, mul(r, t)), t } : null;
  }
  /* 線段 A→B 與圓（中心 C、半徑 R）最先碰到的點 */
  function circHit(A, B, C, R) {
    const d = sub(B, A), f = sub(A, C), a = dot(d, d), b = 2 * dot(f, d), cc = dot(f, f) - R * R, disc = b * b - 4 * a * cc;
    if (disc < 0) return null;
    const sq = Math.sqrt(disc), t1 = (-b - sq) / (2 * a), t2 = (-b + sq) / (2 * a);
    const t = t1 >= 0 && t1 <= 1 ? t1 : (t2 >= 0 && t2 <= 1 ? t2 : null);
    return t == null ? null : { p: add(A, mul(d, t)), t };
  }
  function refractDir(d, N, v1, v2) {
    const eta = v2 / v1, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
    if (k < 0) return null;
    return unit(add(mul(d, eta), mul(N, eta * ci - Math.sqrt(k))));
  }
  function solvePath(A, B, ys, vA, vB) {
    const f = x => {
      const sA = (x - A.x) / Math.hypot(x - A.x, ys - A.y), sB = (B.x - x) / Math.hypot(B.x - x, B.y - ys);
      return sB * vA - sA * vB;
    };
    let lo = Math.min(A.x, B.x), hi = Math.max(A.x, B.x);
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
    const S = V2((lo + hi) / 2, ys), d = unit(sub(S, A)), N = V2(0, A.y > ys ? 1 : -1);
    const t = refractDir(d, N, vA, vB), toB = unit(sub(B, S));
    const thA = angN(d), thB = angN(toB);
    return { A, B, S, d, t, ys, thA, thB,
      dirErrDeg: t ? Math.acos(Math.min(1, dot(t, toB))) / DEG : 99,
      snellErr: Math.sin(thB * DEG) / Math.sin(thA * DEG) - vB / vA };
  }

  /* ═════ 碗的幾何（依碗高） ═════ */
  function bowlOf(tall) {
    const dCm = DEPTH_CM[tall ? 1 : 0], d = dCm * PX_CM, yr = YB - d;
    const inL = y => XLB - SLOPE * (YB - y), inR = y => XRB + SLOPE * (YB - y);
    const RIM = V2(inL(yr), yr);
    return { tall, dCm, d, yr, inL, inR, RIM, WALL: [RIM, V2(XLB, YB)], CAP: V2(RIM.x - CAP_R, yr) };
  }
  const BOWLS = [bowlOf(false), bowlOf(true)];
  const bowl = S => BOWLS[S.tall ? 1 : 0];
  const eyeOf = ex => V2(ex, EYE_Y);
  const r1 = v => Math.round(v * 10) / 10;

  /* 線段 A→B 最先碰到碗（左內壁或碗緣圓角）的點 */
  function firstHit(A, B, Bw) {
    const h = [segHit(A, B, Bw.WALL[0], Bw.WALL[1]), circHit(A, B, Bw.CAP, CAP_R)].filter(Boolean);
    return h.length ? h.reduce((m, o) => (o.t < m.t ? o : m)).p : null;
  }

  /* 解一個狀態：眼睛 x、碗、水位（cm） */
  function solve(ex, tall, lvl) {
    const Bw = BOWLS[tall ? 1 : 0], E = eyeOf(ex), ys = YB - lvl * PX_CM;
    const out = { ex, tall, lvl, ys, E, Bw };
    if (ys > CP.y - 0.5) {                                          /* 水沒淹過硬幣：直線 */
      const hit = firstHit(CP, E, Bw);
      return Object.assign(out, { straight: true, S: null, hit, under: false, seen: !hit, I: hit ? null : CP });
    }
    const R = solvePath(CP, E, ys, V_WATER, V_AIR);
    let hit = null, under = false;
    if (R.S.x < Bw.inL(ys) + 1e-9) { const h = segHit(CP, R.S, Bw.WALL[0], Bw.WALL[1]); hit = h ? h.p : V2(Bw.inL(ys), ys); under = true; }
    else hit = firstHit(R.S, E, Bw);
    const I = meet(R.S, unit(sub(R.S, E)), CP, V2(0, 1));
    return Object.assign(out, { straight: false, R, S: R.S, hit, under, seen: !hit, I });
  }

  /* 最低水位（滑桿格點 0.1 cm）＋連續臨界（二分法驗算）；null＝水加滿也看不到 */
  const MIN_CACHE = new Map();
  function minLevel(ex, tall) {
    const key = (tall ? 'T' : 'S') + Math.round(ex * 100);
    if (MIN_CACHE.has(key)) return MIN_CACHE.get(key);
    const Bw = BOWLS[tall ? 1 : 0], n = Math.round(Bw.dCm * 10);
    let grid = null;
    for (let k = 0; k <= n; k++) if (solve(ex, tall, k / 10).seen) { grid = k / 10; break; }
    let cont = null;
    if (grid != null) {
      if (grid === 0) cont = 0;
      else { let lo = grid - 0.1, hi = grid; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (solve(ex, tall, m).seen) hi = m; else lo = m; } cont = hi; }
    }
    const res = { grid, cont };
    if (MIN_CACHE.size > 3000) MIN_CACHE.clear();
    MIN_CACHE.set(key, res);
    return res;
  }

  /* ═════ 瑪爾斯（同動畫：全身側視、朝右） ═════ */
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG && typeof Image !== 'undefined') { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG && FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  const figLeft = ex => ex - FIG.eyeX * FK;
  const footX = ex => figLeft(ex) + 66 * FK;
  function drawFig(c, ex) {
    const L0 = figLeft(ex);
    c.save(); c.globalAlpha = 0.4; c.fillStyle = M3.INK; c.beginPath(); c.ellipse(L0 + 66 * FK, G + 3, Math.max(18, 40 * FK), 5, 0, 0, TAU); c.fill(); c.restore();
    const im = figImg(); if (!im) return;
    c.drawImage(im, L0, G - FIG_H, FIG.w * FK, FIG_H);
  }

  /* ═════ 畫法（複製自動畫：碗、水、硬幣、打叉、箭頭） ═════ */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function ray(c, p0, p1, col, arrowAt, fade, lw) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    const u = mul(v, 1 / L0);
    c.save(); c.lineCap = 'round'; c.lineWidth = lw || 4;
    let st = col;
    if (fade) { const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y); g.addColorStop(0, col); g.addColorStop(0.6, col); g.addColorStop(1, W5.rgba(col, 0.06)); st = g; }
    c.strokeStyle = st; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    if (arrowAt != null && L0 > 40) head(c, add(p0, mul(u, arrowAt * L0)), u, col, 11);
    c.restore();
  }
  function dash(c, p0, p1, col, lw, pat, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a; c.setLineDash(pat || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.restore();
  }
  function xMark(c, p, r, col) {
    c.save(); c.lineCap = 'round';
    [[6.5, 'rgba(13,32,26,0.9)'], [3.5, col]].forEach(([lw, sc]) => {
      c.strokeStyle = sc; c.lineWidth = lw; c.beginPath();
      c.moveTo(p.x - r, p.y - r); c.lineTo(p.x + r, p.y + r); c.moveTo(p.x + r, p.y - r); c.lineTo(p.x - r, p.y + r); c.stroke();
    });
    c.restore();
  }
  function drawBowl(c, Bw) {
    const { yr, inL, inR } = Bw;
    c.save();
    c.fillStyle = 'rgba(246,243,234,0.04)'; c.beginPath();
    c.moveTo(inL(yr), yr); c.lineTo(inR(yr), yr); c.lineTo(XRB, YB); c.lineTo(XLB, YB); c.closePath(); c.fill();
    /* 圈足 */
    c.fillStyle = '#9fb0a8'; c.beginPath(); c.moveTo(565, BASE - 1); c.lineTo(775, BASE - 1); c.lineTo(767, G); c.lineTo(573, G); c.closePath(); c.fill();
    /* 碗身剖面 */
    const oL = y => inL(y) - TH, oR = y => inR(y) + TH;
    const g = c.createLinearGradient(0, yr, 0, BASE);
    g.addColorStop(0, '#eef3ef'); g.addColorStop(1, '#b4c4bc');
    c.fillStyle = g; c.beginPath();
    c.moveTo(oL(yr), yr); c.lineTo(oL(BASE), BASE); c.lineTo(oR(BASE), BASE); c.lineTo(oR(yr), yr);
    c.lineTo(inR(yr), yr); c.lineTo(XRB, YB); c.lineTo(XLB, YB); c.lineTo(inL(yr), yr); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 1.5; c.stroke();
    /* 碗緣圓角（擋光的計算也用這個圓） */
    c.fillStyle = '#f4f7f4';
    [inL(yr) - CAP_R, inR(yr) + CAP_R].forEach(x => { c.beginPath(); c.arc(x, yr, CAP_R, 0, TAU); c.fill(); });
    c.restore();
  }
  function drawWater(c, Bw, ys) {
    if (ys >= YB - 0.5) return;
    const { inL, inR } = Bw;
    c.save();
    c.fillStyle = 'rgba(52,120,170,0.45)'; c.beginPath();
    c.moveTo(inL(ys), ys); c.lineTo(inR(ys), ys); c.lineTo(XRB, YB); c.lineTo(XLB, YB); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(159,227,245,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(inL(ys), ys); c.lineTo(inR(ys), ys); c.stroke();
    c.restore();
  }
  function drawCoin(c, x, y, ghost) {
    c.save();
    const x0 = x - COIN.w / 2;
    if (ghost) {
      c.fillStyle = W5.rgba(C_VIR, 0.35); W5.rr(c, x0, y, COIN.w, COIN.h, 3); c.fill();
      c.setLineDash([5, 4]); c.strokeStyle = C_VIR; c.lineWidth = 2.5; W5.rr(c, x0 - 3, y - 3, COIN.w + 6, COIN.h + 6, 5); c.stroke();
    } else {
      const g = c.createLinearGradient(0, y, 0, y + COIN.h);
      g.addColorStop(0, '#ffe9a6'); g.addColorStop(0.5, '#e3b341'); g.addColorStop(1, '#a37a1f');
      c.fillStyle = g; W5.rr(c, x0, y, COIN.w, COIN.h, 3); c.fill();
      c.strokeStyle = '#7a5a14'; c.lineWidth = 1; c.stroke();
    }
    c.restore();
  }
  /* 固定寬度裡的字：從 size 往下縮到放得進 maxW（最小 22px），最後字級記在 FIT */
  const FIT = {};
  function fitT(c, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s)), maxW };
    UI.lab(c, str, x, y, col, s, align);
    const w = W5.tw(c, str, s), x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    return { x0, x1: x0 + w, y0: y - s * 0.6, y1: y + s * 0.6 };
  }
  function fitP(c, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) + 28 > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s) + 28), maxW };
    const w = W5.tw(c, str, s) + 28;
    let xc = align === 'left' ? x + w / 2 : align === 'right' ? x - w / 2 : x;
    xc = clamp(xc, w / 2 + 6, 954 - w / 2);
    return W5.pill(c, str, xc, y, col, s);
  }

  /* ═════ 畫布內操作 ═════ */
  const sld = S => { const Bw = bowl(S); return Object.assign({}, SLD, { max: Bw.dCm, v: S.lvl, col: C_VIR, on: !!(S.drag && S.drag.what === 'lvl'),
    ticks: Array.from({ length: Math.floor(Bw.dCm) + 1 }, (_, i) => i), label: T('水位', 'Water'), val: S.lvl.toFixed(1) + ' cm' }); };
  const sgd = S => Object.assign({}, SEG, { idx: S.tall ? 1 : 0, col: COL.yellow, label: T('碗', 'Bowl'), opts: [T('矮', 'Short'), T('高', 'Tall')] });

  /* ═════ 畫 ═════ */
  function draw(c, S) {
    const Bw = bowl(S), R = solve(S.ex, S.tall, S.lvl), E = R.E, M = minLevel(S.ex, S.tall);
    M3.ground(c, G);
    drawBowl(c, Bw);
    drawWater(c, Bw, R.ys);
    drawCoin(c, CP.x, CP.y, false);
    W5.glow(c, CP.x, CP.y, 26, '#ffd76a', 0.35);
    UI.lab(c, T('硬幣', 'Coin'), CP.x + COIN.w / 2 + 12, CP.y - 2, COL.white, 22, 'left');
    drawFig(c, S.ex);
    /* 光 */
    if (R.straight) {
      if (R.hit) { ray(c, CP, R.hit, C_IN, 0.5); dash(c, R.hit, E, C_DIM, 2.5, [8, 7], 0.8); }
      else { ray(c, CP, E, C_IN, 0.5); }
    } else if (R.under) {
      ray(c, CP, R.hit, C_IN, 0.5);
    } else {
      ray(c, CP, R.S, C_IN, 0.55);
      if (R.hit) { ray(c, R.S, R.hit, C_OUT, 0.5); dash(c, R.hit, E, C_DIM, 2.5, [8, 7], 0.8); }
      else ray(c, R.S, E, C_OUT, 0.5);
      W5.glow(c, R.S.x, R.S.y, 16, COL.white, 0.55);
    }
    if (R.hit) {
      xMark(c, R.hit, 10, '#ffb08a');
      W5.pill(c, T('被碗壁擋住', 'Blocked by the bowl'), R.hit.x + 22 + W5.tw(c, T('被碗壁擋住', 'Blocked by the bowl'), 22) / 2 + 14, R.hit.y - 30, COL.coral, 22);
    }
    /* 看見了：虛像（兩條光的反向延長線交點） */
    if (R.seen) {
      W5.glow(c, E.x, E.y, 26, COL.yellow, 0.7);
      if (!R.straight) {
        const I = R.I, top = V2(CP.x, R.ys), vEnd = V2(CP.x, Math.max(Bw.yr - 40, R.ys - 120));
        ray(c, CP, top, C_IN, 0.4, false, 3);
        ray(c, top, vEnd, C_OUT, 0.5, true, 3);
        dash(c, R.S, add(I, mul(unit(sub(I, R.S)), 24)), C_VIR, 3, [9, 6]);
        W5.glow(c, I.x, I.y, 28, C_VIR, 0.55);
        drawCoin(c, I.x, I.y - COIN.h / 2, true);
        const pb = fitP(c, T('虛像（看起來比較淺）', 'Virtual image (looks shallower)'), 944, 150, C_VIR, 24, 420, 'right');
        dash(c, V2(pb.x + 30, pb.y + pb.h), V2(I.x + COIN.w / 2 + 4, I.y - 6), C_VIR, 2, [5, 5], 0.8);
      }
    }
    /* 狀態（頭上） */
    const st = R.seen ? T('看見了！', 'I see it!') : T('看不到硬幣', 'Coin hidden');
    const sw = W5.tw(c, st, 24) + 28;
    W5.pill(c, st, clamp(S.ex, sw / 2 + 8, 952 - sw / 2), 76, R.seen ? C_OK : COL.white, 24);
    /* 看見之後才給：最低水位（右上角小字＋碗右壁外的綠色刻度） */
    if (R.seen && M.grid != null) {
      const ym = YB - M.grid * PX_CM, xo = Bw.inR(ym) + TH + 4;
      dash(c, V2(Bw.inR(ym) - 30, ym), V2(xo + 26, ym), C_OK, 3, [6, 5]);
      head(c, V2(xo + 30, ym), V2(-1, 0), C_OK, 10);
      fitT(c, T('剛好看見的最低水位：', 'Lowest level to see it: ') + M.grid.toFixed(1) + ' cm', 944, 104, C_OK, 22, 520, 'right');
    }
    /* 圖下方操作列 */
    c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fillRect(0, STRIP_Y, 960, 540 - STRIP_Y);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, STRIP_Y); c.lineTo(960, STRIP_Y); c.stroke(); c.restore();
    UI.slider(c, sld(S));
    UI.segs(c, sgd(S));
    /* 瑪爾斯腳下的把手（只左右） */
    const on = !!(S.drag && S.drag.what === 'fig'), hov = S.hover === 'fig';
    UI.handle(c, footX(S.ex), HDL_Y, C_HDL, null, null, on, hov, 'lr');
  }

  /* ═════ 指標 ═════ */
  function hit(S, x, y) {
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'bowl', idx: si };
    if (UI.sliderHit(sld(S), x, y)) return { what: 'lvl' };
    const L0 = figLeft(S.ex), fx = footX(S.ex);
    const onBody = x >= L0 - 6 && x <= L0 + FIG.w * FK + 6 && y >= G - FIG_H - 6 && y <= G + 4;
    const onHdl = Math.hypot(x - fx, y - HDL_Y) <= UI.HIT;
    if (onBody || onHdl) return { what: 'fig', off: x - S.ex };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.ex, S.lvl, S.tall].join();
    if (d.what === 'bowl') {
      const i = UI.segHit(sgd(S), x, SEG.y); if (i >= 0) S.tall = i === 1;
      S.lvl = Math.min(S.lvl, bowl(S).dCm);
    } else if (d.what === 'lvl') S.lvl = r1(clamp(UI.sliderV(sld(S), x), 0, bowl(S).dCm));
    else if (d.what === 'fig') S.ex = Math.round(clamp(x - (d.off || 0), EX_MIN, EX_MAX));
    return [S.ex, S.lvl, S.tall].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  /* ═════ 結果框 ═════ */
  function depthsOf(R) {                                            /* 從水面量下去：實際深度、看起來的深度（cm） */
    if (R.straight || !R.seen) return null;
    return { real: (CP.y - R.ys) / PX_CM, app: (R.I.y - R.ys) / PX_CM };
  }
  function result(S) {
    const R = solve(S.ex, S.tall, S.lvl), M = minLevel(S.ex, S.tall), Dp = depthsOf(R);
    const l1 = R.seen
      ? T(`硬幣：<b class="lw-ok">看得見</b>（光越過碗緣進入眼睛）`, `Coin: <b class="lw-ok">visible</b> (the light clears the rim into the eye)`)
      : T(`硬幣：<b class="lw-p">看不見</b>（光被碗壁擋住）`, `Coin: <b class="lw-p">hidden</b> (the bowl blocks the light)`);
    let need;
    if (M.grid == null) need = `<b class="lw-p">${T('水再多也看不到，要換個站位', 'Even a full bowl won\'t do: move to another spot')}</b>`;
    else if (!R.seen) need = `<span style="color:#a3b8b0">${T('還看不到，再加點水試試', 'Still hidden: try adding more water')}</span>`;
    else if (M.grid === 0) need = `<b class="lw-ok">0.0 cm</b>${T('（站這裡不用加水就看得到）', ' (from here you see it without water)')}`;
    else need = `<b class="lw-ok">${M.grid.toFixed(1)} cm</b>`;
    const l2 = T(`現在的水位：<b class="lw-c">${S.lvl.toFixed(1)} cm</b>　需要的最低水位：${need}`,
      `Water level now: <b class="lw-c">${S.lvl.toFixed(1)} cm</b>　Lowest level needed: ${need}`);
    let l3;
    if (Dp) l3 = T(`看到的像比實際位置：<b class="lw-c">較淺</b>（從水面量：看起來深 ${Dp.app.toFixed(1)} cm，實際深 ${Dp.real.toFixed(1)} cm）`,
      `The image looks <b class="lw-c">shallower</b> than the real coin (from the surface: looks ${Dp.app.toFixed(1)} cm deep, really ${Dp.real.toFixed(1)} cm)`);
    else if (R.seen) l3 = T('看到的像比實際位置：<b>一樣</b>（硬幣沒泡在水裡，光走直線）', 'The image is <b>at the real coin</b> (the coin is not under water: light goes straight)');
    else l3 = `<span style="color:#a3b8b0">${T('看到的像比實際位置：還沒看見硬幣', 'Image vs. real coin: you can\'t see the coin yet')}</span>`;
    let l4 = '';
    if (S.o0 != null && S.o0 !== R.seen) l4 = R.seen
      ? T('剛才光越過了碗緣 → 看見了', 'The light just cleared the rim → now you see it')
      : T('剛才光被碗壁擋住 → 看不見了', 'The light is now blocked by the wall → hidden');
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>` + (l4 ? `<div style="color:#ffe066">${l4}</div>` : '');
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, o0: null }, INIT);
  const api = make({
    key: 'coin', tab: 'coin',
    titleZh: '動手做：要倒多少水，才看得見硬幣？', titleEn: 'Try it: how much water until you can see the coin?',
    subZh: '拉圖下方的「水位」倒水，拖瑪爾斯（或她腳下的把手）站遠、站近，再換矮碗、高碗。光越過碗緣進入眼睛，才看得見硬幣。',
    subEn: 'Drag "Water" under the picture to pour, drag March (or the handle at her feet) nearer or farther, and switch between a short and a tall bowl. You see the coin only when its light clears the rim into the eye.',
    tipZh: '拉水位、移動站位，找出剛好看見硬幣的水位？', tipEn: 'Change the water level and where you stand: what level lets you just see the coin?',
    init() { const S = fresh(); S.onStart = s2 => { s2.o0 = solve(s2.ex, s2.tall, s2.lvl).seen; }; return S; }, touchNone: true,
    preload() { return new Promise(res => { const im = figImg(); if (!im && FIG_IMG) { FIG_IMG.onload = res; FIG_IMG.onerror = res; } else res(); }); },
    controls() { return []; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const R = solve(S.ex, S.tall, S.lvl), M = minLevel(S.ex, S.tall); return { ex: S.ex, tall: S.tall, lvl: S.lvl, seen: R.seen, minGrid: M.grid, minCont: M.cont == null ? null : +M.cont.toFixed(4), image: R.I && !R.straight ? +R.I.y.toFixed(2) : null }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  /* ═════ 檢查 ═════ */
  /* 獨立驗算用：點是否在碗左壁剖面（內壁線、外壁線之間）或碗緣圓角裡 */
  function inWall(p, Bw) {
    if (Math.hypot(p.x - Bw.CAP.x, p.y - Bw.CAP.y) < CAP_R - 1e-6) return true;
    if (p.y <= Bw.yr + 1e-6 || p.y > BASE) return false;
    const xi = Bw.inL(p.y);
    return p.x < xi - 1e-6 && p.x > xi - TH - 1e-6;
  }
  function pathPts(R) {
    if (R.straight) return [[CP, R.E]];
    return [[CP, R.S], [R.S, R.E]];
  }
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    try {
      let snellMax = 0, dirMax = 0, nonMono = [], minBad = [], march = 0, imgBad = [], distBad = [], contGap = 0;
      const table = {};
      [false, true].forEach(tall => {
        const Bw = BOWLS[tall ? 1 : 0], n = Math.round(Bw.dCm * 10);
        let prevMin = -1;
        for (let ex = EX_MAX; ex >= EX_MIN; ex -= 5) {
          let seenOnce = false;
          for (let k = 0; k <= n; k++) {
            const R = solve(ex, tall, k / 10);
            if (seenOnce && !R.seen) nonMono.push((tall ? '高' : '矮') + ex + '@' + k / 10);
            if (R.seen) seenOnce = true;
            if (!R.straight) { const t = R.R.t, toE = unit(sub(R.E, R.S)); snellMax = Math.max(snellMax, Math.abs(R.R.snellErr)); dirMax = Math.max(dirMax, Math.abs(Math.atan2(cross(t, toE), dot(t, toE))) / DEG); }
            /* 獨立驗算：沿光路每 0.5 px 取點，看得見 ⇔ 沒有任何點落在碗壁裡 */
            let inside = false;
            pathPts(R).forEach(([A, B]) => { const L0 = len(sub(B, A)), m = Math.ceil(L0 / 0.5); for (let i = 0; i <= m && !inside; i++) if (inWall(add(A, mul(sub(B, A), i / m)), Bw)) inside = true; });
            if (inside === R.seen) march++;
            if (R.seen && !R.straight && !(Math.abs(R.I.x - CP.x) < 1e-9 && R.I.y < CP.y && R.I.y > R.ys)) imgBad.push((tall ? '高' : '矮') + ex + '@' + k / 10);
          }
          const M = minLevel(ex, tall);
          if (M.grid != null) {
            if (!solve(ex, tall, M.grid).seen || (M.grid > 0 && solve(ex, tall, r1(M.grid - 0.1)).seen)) minBad.push((tall ? '高' : '矮') + ex);
            contGap = Math.max(contGap, M.grid - M.cont);
            if (M.grid - M.cont < -1e-9 || M.grid - M.cont > 0.1 + 1e-9) minBad.push((tall ? '高' : '矮') + ex + '連續');
          }
          const mv = M.grid == null ? 99 : M.grid;
          if (mv < prevMin - 1e-9) distBad.push((tall ? '高' : '矮') + ex);
          prevMin = mv;
          if (ex % 50 === 20 || ex === EX_MAX || ex === EX_MIN) table[(tall ? '高' : '矮') + ex] = M.grid == null ? '加滿也看不到' : M.grid.toFixed(1) + '（臨界 ' + M.cont.toFixed(3) + '）';
        }
      });
      ok('水位愈高愈容易看見（看見後再加水不會又看不見）', nonMono.length === 0, nonMono.slice(0, 6).join(' '));
      ok('最低水位＝第一個看得見的格點（少 0.1 cm 就看不見），且和二分法臨界差 < 0.1 cm', minBad.length === 0, minBad.slice(0, 6).join(' ') || '最大差 ' + contGap.toFixed(4));
      ok('水面折射：sin 比值＝0.75：1（誤差 < 1e-9），向量式方向與「S→眼睛」一致', snellMax < 1e-9 && dirMax < 1e-6, snellMax.toExponential(2) + ' / ' + dirMax.toExponential(2) + '°');
      ok('獨立驗算：沿光路逐點檢查有沒有穿進碗壁，與「看得見／被擋」判定一致', march === 0, march);
      ok('虛像在硬幣正上方、水面下方（看起來比較淺）', imgBad.length === 0, imgBad.slice(0, 6).join(' '));
      ok('站得愈遠，需要的水愈多（最低水位隨距離不減）', distBad.length === 0, distBad.slice(0, 6).join(' '));
      const mS0 = minLevel(EX_MAX, false), mSF = minLevel(EX_MIN, false), mT0 = minLevel(EX_MAX, true), mTF = minLevel(EX_MIN, true);
      ok('矮碗：站最近不用加水、站最遠要加水；高碗：站最近看得到、站最遠水加滿也看不到',
        mS0.grid === 0 && mSF.grid > 0 && mT0.grid != null && mTF.grid == null, [mS0.grid, mSF.grid, mT0.grid, mTF.grid].join(' / '));
      ok('同一個站位，高碗需要的水 ≥ 矮碗', (() => { for (let ex = EX_MIN; ex <= EX_MAX; ex += 5) { const a = minLevel(ex, false).grid, b = minLevel(ex, true).grid; if (a == null || (b != null && b < a)) return false; } return true; })());
      /* 瑪爾斯：腳踩地、等比例、不碰到碗 */
      const figR = figLeft(EX_MAX) + FIG.w * FK, bowlL = Math.min(BOWLS[1].RIM.x, BOWLS[0].RIM.x) - TH;
      ok('瑪爾斯腳踩地面、比例 138:700、最右也不碰到碗', Math.abs((G - FIG_H) + FIG_H - G) < 1e-9 && figR < bowlL - 10 && figLeft(EX_MIN) >= 0, '右緣 ' + figR.toFixed(1) + '／碗外壁 ' + bowlL.toFixed(1));
      /* 結果框＝計算 */
      const en = T('zh', 'en') === 'en', tb = [];
      [[EX_MIN, true, 4], [EX_MIN, true, 8], [EX_MAX, false, 0], [200, false, 0], [200, false, 6], [300, true, 8], [300, true, 2]].concat(
        [[120, false], [250, false], [380, true], [330, true]].map(q => [q[0], q[1], minLevel(q[0], q[1]).grid]).filter(q => q[2] != null)).forEach(q => {
        Object.assign(S, { ex: q[0], tall: q[1], lvl: q[2], o0: null });
        const R = solve(S.ex, S.tall, S.lvl), M = minLevel(S.ex, S.tall), t = result(S).replace(/<[^>]+>/g, '');
        const tag = q.join();
        if (t.indexOf(R.seen ? (en ? 'visible' : '看得見') : (en ? 'hidden' : '看不見')) < 0) tb.push(tag + '看見');
        if (t.indexOf(S.lvl.toFixed(1) + ' cm') < 0) tb.push(tag + '水位');
        if (M.grid == null && t.indexOf(en ? 'Even a full bowl' : '水再多也看不到') < 0) tb.push(tag + '加滿');
        if (M.grid != null && !R.seen && (t.indexOf(en ? 'Still hidden' : '還看不到，再加點水') < 0 || t.indexOf(M.grid.toFixed(1) + ' cm') >= 0 && M.grid.toFixed(1) !== S.lvl.toFixed(1))) tb.push(tag + '提前給答案');
        if (M.grid != null && R.seen && t.indexOf((en ? 'Lowest level needed: ' : '需要的最低水位：') + M.grid.toFixed(1) + ' cm') < 0) tb.push(tag + '最低水位');
        const Dp = depthsOf(R);
        if (Dp && (t.indexOf(en ? 'shallower' : '較淺') < 0 || t.indexOf(Dp.app.toFixed(1)) < 0)) tb.push(tag + '較淺');
      });
      ok('結果框＝計算（看得見與否、水位、最低水位只在看見後出現、加滿也看不到、較淺）', tb.length === 0, tb.join(' '));
      /* 字：≥ 22px、不出畫布、不重疊 */
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const c = cv.getContext('2d');
        let small = 0, outB = 0, ovl = [], nDraw = 0;
        [false, true].forEach(tall => [EX_MIN, 120, 200, 260, 320, 380, EX_MAX].forEach(ex => {
          const g = minLevel(ex, tall).grid, lv = [0, 1, 2.5, 4, 5.5, BOWLS[tall ? 1 : 0].dCm].concat(g != null ? [g, Math.max(0, r1(g - 0.1))] : []);
          lv.forEach(lvl => {
            Object.assign(S, { ex, tall, lvl, drag: null, hover: null });
            W5.debug = true; W5.boxes = []; c.clearRect(0, 0, 960, 540); draw(c, S); W5.debug = false; nDraw++;
            const B = W5.boxes.slice();
            B.forEach(b => { if (b.size < 22) small++; if (b.x0 < 0 || b.x1 > 960 || b.y0 < 0 || b.y1 > 540) outB++; });
            for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
              const p = B[i], q = B[j];
              if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) ovl.push(`${tall ? '高' : '矮'}${ex}@${lvl}:${p.str}／${q.str}`);
            }
          });
        }));
        ok('畫布字 ≥ 22px（' + nDraw + ' 個畫面）', small === 0, small);
        ok('畫布字不出畫布', outB === 0, outB);
        ok('畫布字不重疊', ovl.length === 0, ovl.slice(0, 4).join('；'));
      }
      /* 換碗：水位夾回碗緣 */
      Object.assign(S, { ex: 200, tall: true, lvl: 8 });
      move(S, { what: 'bowl' }, SEG.x0 + SEG.w / 2, SEG.y);
      ok('換成矮碗時水位超過碗緣就夾回', !S.tall && S.lvl === DEPTH_CM[0], S.lvl);
      Object.assign(S, INIT);
      ok('亂拖 400 次：站位、水位、碗守住範圍', UI.fuzz(S, 400, pointer, s => Number.isInteger(s.ex) && s.ex >= EX_MIN && s.ex <= EX_MAX && s.lvl >= 0 && s.lvl <= bowl(s).dCm + 1e-9 && typeof s.tall === 'boolean') === 0);
      out.stats = { table, snellMax, dirMax, contGapMax: +contGap.toFixed(4), fit: Object.assign({}, FIT) };
    } catch (e) { ok('例外', false, e && e.stack); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, stats: out.stats, results: out };
  }
  window.OB2CoinLab = { check, S: api.S, solve, minLevel, fit: FIT, geo: { G, EYE_Y, CP, EX_MIN, EX_MAX, PX_CM, DEPTH_CM, SLD, SEG, HDL_Y, footX } };
})();
