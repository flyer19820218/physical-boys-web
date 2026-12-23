/* ==================================================================
   optics_basic_2_mirage_1216_v1.js ｜ 光學二 分頁 5「沙漠遠方的水池，為什麼摸不到？」（蜃景）
   5 步：1 空氣分層　2 熱空氣光速快　3 沙漠下蜃景　4 海面上蜃景　5 兩種比一比
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA、ground）→（有載入才用）AnimBar → 本檔
   註冊：W5.register('ob2_mirage', { canvas:'cvs-ob2_mirage', ... })；步驟鈕 btn-ob2_mirage-1～5
   ------------------------------------------------------------------
   側視圖：空氣切成 N 層水平薄層（每層一個「相對光速」），溫度愈高光速愈快。畫面只寫「熱：快」「冷：慢」，不寫數值。
     為了讓光真的轉彎，層間光速差有放大（畫面標「（示意：差異放大）」）：沙漠 0.90～1.00、海面 0.94～1.00（實際空氣只差萬分之幾）。
   物理模型（不手畫光路）：
     每過一個水平界面，用向量式折射（同 optics_basic_2_snell）：η＝v出／v入，cosi＝−N·d，k＝1 − η²(1 − cosi²)，
       t＝η d ＋ (η cosi − √k) N，等同 sinθ₁／v₁＝sinθ₂／v₂（θ 從垂直界面的法線量）。
     逐層算到 k < 0（算出來的 sin > 1、過不去）時，改成在該界面反射（光轉回頭）；畫面只說「愈彎愈平，最後轉回」，
       不出現「全反射」「臨界角」「折射率」。
     「從物體頂端到眼睛」的那條光：在發射角上掃描＋二分法，條件＝走到眼睛的 x 時 y 剛好等於眼睛的 y，
       而且只在指定的那一個界面轉回一次（同一界面轉回的光，物體上下各點的像連續；換界面會跳成另一個像）。
       每個界面都試，選「物體的像上下跨度最大」（最完整）的那一個界面（pickTurn；沙漠＝貼地第 2 個界面、海面＝第 6 個）。
     虛像＝眼睛沿最後一段光線反向延長，延長到物體所在的距離（x＝物體的 x）那一點；
       物體上 11～12 個高度各算一條光、各得一個像點，虛像依這些點分段對應畫出（像點正倒由計算決定：兩處都算出倒立）。
       算不到解的高度（例如棕櫚樹幹下段）就不畫，真的蜃景也只看得到上半部的倒影。
     沙漠的「水」：從眼睛往回追蹤（光路可逆），比樹頂倒影再往下看的方向，光轉回後一路往上進入天空，
       這些方向在樹的距離上的位置畫成一條藍帶（天空的像，看起來像水）。
     第 5 步總結句「光總是彎向光速較慢（較冷）的一側」：check() 逐個轉折點驗算「方向改變量」都指向較慢那一側，
       沙漠、海面兩條光全部成立才顯示（RULE_OK），不成立會改顯示保守說法。
   顏色語意（沿用 optics_basic_2_snell／coin）：光線＝黃 #ffe066（轉回之後＝珊瑚 #ff8040）、法線＝白色虛線、
     反向延長線與虛像＝淡青虛線 #9fe3f5（並寫「虛像」）；快＝綠標籤、慢＝珊瑚標籤；熱＝暖橘、冷＝冷藍（空氣層與溫度條）。
   人物只用瑪爾斯全身側視圖 assets/characters/march/full_right_web_1216_v1.png（138×700，腳底 y＝700、眼睛 (106,76)），
     本課觀察者在右、面向左，所以水平翻轉（翻轉後眼睛在圖左緣起 32 px）；腳踩地；不畫手。
   檢查用：window.OB2Mirage 匯出 trace、shoot、各步光路與 check()（逐層 Snell 誤差、到達眼睛的誤差、虛像位置與正倒、
     「彎向較慢一側」逐點驗算、fitText 字級）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [12, 14, 15, 15, 14];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral, C_VIR = '#9fe3f5';
  const HOT = '#ff9a4a', COLD = '#5aa8ea', C_SKY = '#7cc4f0';

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508, Y_TOP = 92, NOTE_Y = 468;

  /* ═══════════ 向量 ═══════════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const angN = d => Math.acos(Math.min(1, Math.abs(d.y) / len(d))) / DEG;          /* 與法線（垂直）的夾角，度 */

  /* ═══════════ 折射（向量式，同 snell） ═══════════ */
  function refractDir(d, N, v1, v2) {
    const eta = v2 / v1, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
    if (k < 0) return null;
    return unit(add(mul(d, eta), mul(N, eta * ci - Math.sqrt(k))));
  }

  /* ═══════════ 空氣分層 ═══════════
     yb[0]＝地面（或海面）、yb[N]＝最上層的頂；第 i 層＝yb[i+1]～yb[i]，光速 v[i]（取該層中間高度代入 vOf(h)）。
     t0 有給：由下往上等比變厚（貼地那幾層最薄，熱空氣集中在地面附近）；沒給：等厚。 */
  function makeAir(G, Ytop, N, vOf, t0) {
    const H = G - Ytop, yb = [G];
    if (Array.isArray(t0)) {                                          /* 給相對厚度表：照比例撐滿 */
      const sum = t0.reduce((p, q) => p + q, 0); let y = G;
      for (let k = 0; k < N; k++) { y -= H * t0[k] / sum; yb.push(y); }
    } else if (t0) {
      const S = r => t0 * (Math.pow(r, N) - 1) / (r - 1);
      let lo = 1.0001, hi = 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (S(m) < H) lo = m; else hi = m; }
      const r = (lo + hi) / 2; let y = G;
      for (let k = 0; k < N; k++) { y -= t0 * Math.pow(r, k); yb.push(y); }
    } else for (let k = 1; k <= N; k++) yb.push(G - H * k / N);
    yb[N] = Ytop;
    const v = [];
    for (let i = 0; i < N; i++) v.push(vOf(G - (yb[i] + yb[i + 1]) / 2));
    const vMin = Math.min.apply(null, v), vMax = Math.max.apply(null, v);
    return { G, Ytop, N, yb, v, vMin, vMax, temp: v.map(x => (x - vMin) / (vMax - vMin)) };
  }
  function layerOf(A, y) {
    for (let i = 0; i < A.N; i++) if (y <= A.yb[i] + 1e-7 && y >= A.yb[i + 1] - 1e-7) return i;
    return -1;
  }
  /* 逐層追蹤：從 P0 沿 d0 走，到 x＝xEnd 停（或打到地面／出上界）。
     回傳 pts（折線）、turns（轉回的界面編號）、kinks（每個轉折點的方向改變量與較慢那一側）、snellMax（|sin₁/v₁ − sin₂/v₂| 最大值） */
  function trace(A, P0, d0, xEnd) {
    let p = P0, d = unit(d0), i = layerOf(A, p.y);
    const pts = [p], turns = [], kinks = [];
    let snellMax = 0;
    if (i < 0) return { pts, turns, kinks, status: 'out', end: p, d, snellMax };
    for (let it = 0; it < 4000; it++) {
      if (Math.abs(d.y) < 1e-12) d = unit(V2(d.x, d.y >= 0 ? 1e-9 : -1e-9));
      const yB = d.y > 0 ? A.yb[i] : A.yb[i + 1], t = (yB - p.y) / d.y, tx = (xEnd - p.x) / d.x;
      if (tx >= 0 && tx <= t) { const q = add(p, mul(d, tx)); pts.push(q); return { pts, turns, kinks, status: 'x', end: q, d, snellMax }; }
      p = V2(p.x + d.x * t, yB); pts.push(p);
      const j = d.y > 0 ? i - 1 : i + 1;
      if (j < 0) return { pts, turns, kinks, status: 'ground', end: p, d, snellMax };
      if (j >= A.N) return { pts, turns, kinks, status: 'top', end: p, d, snellMax };
      const N = V2(0, d.y > 0 ? -1 : 1);                             /* 指向入射那一側 */
      const slow = A.v[j] < A.v[i] ? mul(N, -1) : N;                   /* 指向較慢那一層 */
      const t2 = refractDir(d, N, A.v[i], A.v[j]);
      let nd;
      if (!t2) { nd = V2(d.x, -d.y); turns.push(d.y > 0 ? i : i + 1); }   /* 界面編號＝yb 的索引 */
      else {
        nd = t2;
        snellMax = Math.max(snellMax, Math.abs(Math.sin(angN(d) * DEG) / A.v[i] - Math.sin(angN(t2) * DEG) / A.v[j]));
        i = j;
      }
      kinks.push({ p, dd: sub(nd, d), slow, turn: !t2 });
      d = nd;
    }
    return { pts, turns, kinks, status: 'loop', end: p, d, snellMax };
  }
  const dirOf = a => V2(Math.cos(a * DEG), Math.sin(a * DEG));          /* a＞0 往下（畫布 y 向下） */
  /* 從 S 射到 E：只接受「在界面 kTurn 轉回一次」（kTurn＝-1：不轉回）的光；掃描＋二分法 */
  function shoot(A, S, E, aLo, aHi, kTurn, nScan) {
    const f = a => {
      const r = trace(A, S, dirOf(a), E.x);
      if (r.status !== 'x') return null;
      if (kTurn < 0 ? r.turns.length : (r.turns.length !== 1 || r.turns[0] !== kTurn)) return null;
      return r.end.y - E.y;
    };
    const n = nScan || 800;
    let pa = null, pv = null;
    for (let s = 0; s <= n; s++) {
      const a = aLo + (aHi - aLo) * s / n, v = f(a);
      if (v != null && pv != null && v * pv <= 0) {
        let lo = pa, hi = a, flo = pv;
        for (let q = 0; q < 70; q++) {
          const m = (lo + hi) / 2, fm = f(m);
          if (fm == null) break;
          if (fm * flo <= 0) hi = m; else { lo = m; flo = fm; }
        }
        const am = (lo + hi) / 2, r = trace(A, S, dirOf(am), E.x);
        const err = len(sub(r.end, E));
        if (err < 0.01) return solved(r, S, E, am, err);
      }
      if (v != null) { pa = a; pv = v; } else { pa = null; pv = null; }
    }
    return null;
  }
  function solved(r, S, E, a, err) {
    const dF = r.d, I = add(E, mul(dF, -(E.x - S.x) / dF.x));          /* 反向延長到物體的距離 */
    const ys = r.pts.map(p => p.y);
    return { r, S, E, a, err, I, dF, yMin: Math.min.apply(null, ys), yMax: Math.max.apply(null, ys), turn: r.turns[0] };
  }
  /* 物體上各高度的像點（同一界面轉回）；算不到解的高度略過；結果由高到低排 */
  function imageMap(A, x, G, hs, E, aLo, aHi, kTurn) {
    const out = [];
    hs.forEach(h => { const R = shoot(A, V2(x, G - h), E, aLo, aHi, kTurn, 1200); if (R) out.push({ h, y: R.I.y, R }); });
    return out.sort((p, q) => q.h - p.h);
  }
  /* 選「在第幾個界面轉回」：每個界面都試，物體頂端算得到解的界面中，
     選像的上下跨度最大者（最完整、看得最清楚的那個像） */
  function pickTurn(A, S, E, aLo, aHi, x, G, hs) {
    let best = null;
    for (let k = 1; k < A.N; k++) {
      const R = shoot(A, S, E, aLo, aHi, k); if (!R) continue;
      const M = imageMap(A, x, G, hs, E, R.a - 8, R.a + 8, k);
      const span = M.length > 1 ? Math.abs(M[0].y - M[M.length - 1].y) : 0;
      if (!best || span > best.span) best = { R, M, span, k };
    }
    return best;
  }
  /* 彎向較慢一側：每個轉折點的方向改變量 · 指向較慢層的單位向量 ＞ 0 */
  const bendsToSlow = r => r.kinks.every(k => len(k.dd) < 1e-12 || dot(k.dd, k.slow) > 0);

  /* ═══════════ 畫法（同 snell／coin 範本） ═══════════ */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function dash(c, p0, p1, col, a, grow, lw, pat) {
    if (a <= 0.02 || grow <= 0) return;
    const q = add(p0, mul(sub(p1, p0), grow == null ? 1 : grow));
    c.save(); c.globalAlpha *= a; c.setLineDash(pat || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  function beam(c, segs, D, a, sc) {
    if (a <= 0.02) return;
    sc = sc || 1;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v); if (L0 < 0.3) { acc += L0; return; }
      const u = mul(v, 1 / L0), show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.3) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = (sg.lw || 4) * sc;
        c.strokeStyle = sg.col; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (sg.arrow !== false && sg.arrow != null && show > at + 12 * sc) head(c, add(sg.p0, mul(u, at)), u, sg.col, 11 * sc);
        c.restore();
        if (show < L0 - 0.3 && sc === 1) {
          W5.glow(c, q.x, q.y, 18, sg.col, 0.85 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.4, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1 && sg.knot && sc === 1) {
        const e = D - acc - L0;
        if (e > 0 && e < 90) W5.glow(c, sg.p1.x, sg.p1.y, 16, COL.white, 0.55 * (1 - e / 90) * a);
      }
      acc += L0;
    });
  }
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02 || u <= 0) return;
    gap = gap || 120;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 120) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], f = Ls[i] > 0 ? (pos - acc) / Ls[i] : 0, p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          W5.glow(c, p.x, p.y, 12, sg.col, 0.7 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(p.x, p.y, 2.8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  /* 折線 → beam 用的線段；轉回之後換珊瑚色；箭頭只放在幾段夠長的線上 */
  function polySegs(R, lw) {
    const pts = R.r.pts, out = [], kTurnPt = R.r.kinks.findIndex(k => k.turn);
    let colAfter = false;
    for (let i = 0; i < pts.length - 1; i++) {
      if (kTurnPt >= 0 && i === kTurnPt + 1) colAfter = true;
      out.push({ p0: pts[i], p1: pts[i + 1], col: colAfter ? C_OUT : C_IN, lw: lw || 4, arrow: null, knot: true });
    }
    const longest = (lo, hi) => { let b = -1, bl = 0; for (let i = lo; i < hi; i++) { const l = len(sub(out[i].p1, out[i].p0)); if (l > bl) { bl = l; b = i; } } return b; };
    const k1 = longest(0, kTurnPt >= 0 ? kTurnPt + 1 : out.length);
    if (k1 >= 0) out[k1].arrow = 0.55;
    if (kTurnPt >= 0) { const k2 = longest(kTurnPt + 1, out.length); if (k2 >= 0) out[k2].arrow = 0.5; }
    return out;
  }
  const pathLen = segs => segs.reduce((s, sg) => s + len(sub(sg.p1, sg.p0)), 0);
  /* 多色字卡；segs＝[[字, 顏色], ...] */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16;
    x = Math.max(w / 2 + 6, Math.min(954 - w / 2, x));
    const x0 = x - w / 2;
    if (glow !== false) W5.glow(c, x, y, 200, border, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  }
  /* 固定寬度裡的字：從 size 往下縮到放得進 maxW（最小 22px），最後字級記在 FIT */
  const FIT = {};
  function fitT(c, a, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s)), maxW };
    return T(c, a, str, x, y, col, s, align);
  }
  function fitP(c, a, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) + 28 > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s) + 28), maxW };
    return P(c, a, str, x, y, col, s, align);
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  const note = (c, a) => T(c, a, L('（示意：差異放大）', '(schematic: differences exaggerated)'), 944, NOTE_Y, C_DIM, 22, 'right');
  /* 快慢標籤（綠＝快、珊瑚＝慢） */
  const tagFast = (c, a, x, y, align) => P(c, a, L('熱：快', 'Hot: fast'), x, y, C_FAST, 22, align);
  const tagSlow = (c, a, x, y, align) => P(c, a, L('冷：慢', 'Cold: slow'), x, y, C_SLOW, 22, align);

  /* ═══════════ 瑪爾斯（全身側視；本課面向左＝水平翻轉） ═══════════ */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76 };
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG && typeof Image !== 'undefined') { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG && FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  /* 面向左：left＝圖左緣、foot＝腳底 y、H＝身高；翻轉後眼睛在左緣起 (138−106)·k */
  const figL = (left, foot, H) => { const k = H / FIG.h; return { left, foot, H, k, top: foot - H, w: FIG.w * k, eye: V2(left + (FIG.w - FIG.eyeX) * k, foot - H + FIG.eyeY * k) }; };
  function drawFig(c, F, a) {
    const im = figImg(); if (!im || a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK; c.beginPath(); c.ellipse(F.left + (FIG.w - 66) * F.k, F.foot + 3, Math.max(14, 40 * F.k), 4, 0, 0, TAU); c.fill(); c.restore();
      c.save(); c.translate(F.left + F.w, F.top); c.scale(-1, 1); c.drawImage(im, 0, 0, F.w, F.H); c.restore();
    });
  }
  const FIG_H = 165, EYE_X = 840;
  const figAtEye = G => figL(EYE_X - (FIG.w - FIG.eyeX) * FIG_H / FIG.h, G, FIG_H);

  /* ═══════════ 景物 ═══════════ */
  /* 棕櫚樹（區域座標：底＝(0,0)、往上 y 為負；最高點約 h＝100） */
  const PALM_H = 100;
  function palmLocal(c, ghost, u) {
    const sway = ghost ? 0 : 1.5 * Math.sin((u || 0) * 1.3);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    /* 樹幹 */
    c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-2, -42, 3, -78); c.lineTo(9, -78); c.quadraticCurveTo(5, -40, 6, 0); c.closePath();
    if (ghost) { c.fillStyle = W5.rgba(C_VIR, 0.22); c.fill(); c.setLineDash([5, 4]); c.strokeStyle = C_VIR; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    else {
      const g = c.createLinearGradient(-6, 0, 9, 0); g.addColorStop(0, '#8a6a45'); g.addColorStop(1, '#c39a64'); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(60,40,20,0.5)'; c.lineWidth = 1.2;
      for (let k = 1; k < 8; k++) { const y = -k * 10, x = -4 + k * 0.9; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + 10, y - 2); c.stroke(); }
    }
    /* 葉（7 片，由樹頂 (6,-80) 放射） */
    const leaves = [[-160, 52, 26], [-130, 46, 14], [-100, 30, 2], [-80, 30, -2], [-50, 46, -14], [-20, 52, -26], [-92, 22, 0]];
    leaves.forEach(([ang, Lf, droop], i) => {
      const a0 = (ang + (i === 6 ? 0 : sway)) * DEG, ox = 6, oy = -80;
      const ex = ox + Math.cos(a0) * Lf, ey = oy + Math.sin(a0) * Lf + Math.abs(droop) * 0.9;
      const mx = ox + Math.cos(a0) * Lf * 0.55, my = oy + Math.sin(a0) * Lf * 0.55 - 8;
      const nx = -(ey - oy), ny = ex - ox, nl = Math.hypot(nx, ny), w = 7;
      c.beginPath(); c.moveTo(ox, oy);
      c.quadraticCurveTo(mx + nx / nl * w, my + ny / nl * w, ex, ey);
      c.quadraticCurveTo(mx - nx / nl * w, my - ny / nl * w, ox, oy); c.closePath();
      if (ghost) { c.fillStyle = W5.rgba(C_VIR, 0.22); c.fill(); c.setLineDash([5, 4]); c.strokeStyle = C_VIR; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      else { c.fillStyle = i % 2 ? '#4f9a5c' : '#5fae6a'; c.fill(); c.strokeStyle = 'rgba(25,60,35,0.6)'; c.lineWidth = 1.2; c.stroke(); }
    });
    if (!ghost) { c.fillStyle = '#7a5530'; [[2, -78], [10, -77], [6, -74]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }); }
    c.restore();
  }
  /* 船（區域座標：水線＝(0,0)、往上 y 為負；最高點（桅頂）h＝SHIP_H） */
  const SHIP_H = 70;
  function shipLocal(c, ghost) {
    const st = (fill, edge) => {
      if (ghost) { c.fillStyle = W5.rgba(C_VIR, 0.22); c.fill(); c.setLineDash([5, 4]); c.strokeStyle = C_VIR; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      else { c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); } }
    };
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-70, -22); c.lineTo(66, -22); c.lineTo(50, 0); c.lineTo(-58, 0); c.closePath(); st('#c95a4a', 'rgba(60,20,15,0.6)');   /* 船身 */
    c.beginPath(); c.rect(-70, -22, 136, 5); st('#f1efe6');
    c.beginPath(); c.rect(-40, -42, 56, 20); st('#e8e4d8', 'rgba(80,80,70,0.5)');                                                         /* 船艙 */
    c.beginPath(); c.rect(-30, -56, 34, 14); st('#d9d4c4', 'rgba(80,80,70,0.5)');
    c.beginPath(); c.rect(26, -46, 12, 24); st('#5d6e78');                                                                                   /* 煙囪 */
    c.beginPath(); c.rect(-14, -70, 4, 14); st('#9aa6ab');                                                                                    /* 桅 */
    if (!ghost) { c.fillStyle = '#4a6b8a'; [-32, -20, -8, 4].forEach(x => { c.fillRect(x, -36, 7, 6); }); }
    c.restore();
  }
  /* 依計算出的像點，分段畫倒影：每一段 [h_i, h_i+1] → [y_i, y_i+1] 線性對應，裁在那一段的 y 範圍 */
  function drawImageMapped(c, x, M, drawLocal, a, padX) {
    if (a <= 0.02 || M.length < 2) return;
    M3.withA(c, a, () => {
      for (let i = 0; i < M.length - 1; i++) {
        const A0 = M[i], A1 = M[i + 1], b = (A1.y - A0.y) / (A1.h - A0.h);
        if (!isFinite(b) || Math.abs(b) < 1e-6) continue;
        const y0 = Math.min(A0.y, A1.y), y1 = Math.max(A0.y, A1.y);
        c.save(); c.beginPath(); c.rect(x - padX, y0 - 0.5, padX * 2, y1 - y0 + 1); c.clip();
        c.translate(x, A0.y - b * A0.h); c.scale(1, -b);              /* 區域 y＝−h → 畫布 y＝A0.y＋b(h−h0) */
        drawLocal(c, true); c.restore();
      }
    });
  }
  /* 空氣層：每層一個顏色（暖橘＝熱、冷藍＝冷），upto＝顯示到第幾層（第 1 步一層層長出來） */
  function drawAir(c, A, a, upto, x0, x1, alpha, gam) {
    if (a <= 0.02) return;
    const full = x0 == null;                                          /* 整張畫布：最上層往上延伸到畫布頂（同一層空氣） */
    x0 = x0 == null ? 0 : x0; x1 = x1 == null ? 960 : x1; upto = upto == null ? A.N : upto;
    M3.withA(c, a, () => {
      c.save();
      for (let i = 0; i < A.N; i++) {
        const f = clamp01(upto - i); if (f <= 0) break;
        c.globalAlpha = a * f;
        c.fillStyle = W5.mix(COLD, HOT, Math.pow(A.temp[i], gam || 0.3)).replace('rgb(', 'rgba(').replace(')', ',' + (alpha || 0.34) + ')');
        const yTop = full && i === A.N - 1 ? 0 : A.yb[i + 1];
        c.fillRect(x0, yTop, x1 - x0, A.yb[i] - yTop);
        c.strokeStyle = 'rgba(246,243,234,0.16)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x0, A.yb[i + 1]); c.lineTo(x1, A.yb[i + 1]); c.stroke();
      }
      c.restore();
    });
  }
  /* 溫度條：hotBottom＝下熱上冷 */
  function tempBar(c, a, x, y0, y1, hotBottom, fill) {
    if (a <= 0.02) return;
    fill = fill == null ? 1 : fill;
    M3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x - 3, y0 - 3, 24, y1 - y0 + 6, 9); c.fill();
      const g = c.createLinearGradient(0, y1, 0, y0);
      g.addColorStop(0, hotBottom ? HOT : COLD); g.addColorStop(1, hotBottom ? COLD : HOT);
      const yf = y1 - (y1 - y0) * fill;
      c.fillStyle = g; W5.rr(c, x, yf, 18, y1 - yf, 7); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; W5.rr(c, x - 3, y0 - 3, 24, y1 - y0 + 6, 9); c.stroke();
      c.restore();
    });
    T(c, a * fill, L('冷', 'Cold'), x + 30, hotBottom ? y0 + 12 : y1 - 12, COLD, 22, 'left');
    T(c, a * fill, L('熱', 'Hot'), x + 30, hotBottom ? y1 - 12 : y0 + 12, HOT, 22, 'left');
  }
  /* 地面上冒的熱氣（波浪線，純函式） */
  function shimmer(c, a, G, x0, x1, u) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = W5.rgba(HOT, 0.45); c.lineWidth = 2; c.lineCap = 'round';
      for (let k = 0; k < 7; k++) {
        const x = x0 + (x1 - x0) * (k + 0.5) / 7 + 10 * W5.hash(k * 3.3), ph = ((u * 0.5 + W5.hash(k)) % 1);
        const yb = G - 4 - ph * 40, al = Math.sin(ph * Math.PI);
        c.globalAlpha = a * al * 0.9;
        c.beginPath();
        for (let s = 0; s <= 12; s++) { const yy = yb - s * 2, xx = x + 4 * Math.sin(s * 0.9 + u * 4 + k); if (s) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
        c.stroke();
      }
      c.restore();
    });
  }

  /* ═══════════ 場景 D：沙漠（第 1、3、5 步） ═══════════
     地面熱：v(h)＝0.90＋0.097·e^(−h/6)＋0.003·(1−h/228)（h＝離地高度 px；熱空氣集中在貼地一薄層，往上微微變冷），
     18 層由下往上等比變厚（貼地最薄 2 px）。光路在 solveAll() 裡算（第一次畫這張畫布時才算，約 0.3 秒）。 */
  const G_D = 320, PALM_X = 150;
  const AIR_D = makeAir(G_D, Y_TOP, 18, h => 0.90 + 0.097 * Math.exp(-h / 6) + 0.003 * (1 - h / (G_D - Y_TOP)), 2);
  const FIG_D = figAtEye(G_D), EYE_D = FIG_D.eye;
  const SRC_D = V2(PALM_X + 6, G_D - PALM_H);                          /* 樹頂（葉頂中央） */
  const HS_D = [100, 92, 84, 76, 68, 60, 50, 40, 30, 20, 10, 0];

  /* ═══════════ 場景 S：海面（第 4、5 步） ═══════════
     下冷上熱：v(h)＝0.94＋0.06·s(h)，s＝以 h＝140 為中心、寬 7 的平滑階（正規化到 0～1）＝海面上方一段高度起空氣變暖；
     18 層：冷暖交界附近 11 層各 7 px（光在這裡一層層轉彎），上下較厚。觀察者身高 125 px（眼睛要低於轉彎的高度）。 */
  const G_S = 400, SHIP_X = 150, BEACH_X = 690;
  const sig = h => 1 / (1 + Math.exp(-(h - 140) / 7));
  const AIR_S = makeAir(G_S, Y_TOP, 18, h => 0.94 + 0.06 * (sig(h) - sig(0)) / (sig(G_S - Y_TOP) - sig(0)),
    [40, 34, 28, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 26, 26, 26, 26]);
  const FIG_S = figL(EYE_X - (FIG.w - FIG.eyeX) * 125 / FIG.h, G_S, 125), EYE_S = FIG_S.eye;
  const SRC_S = V2(SHIP_X - 12, G_S - SHIP_H);                          /* 桅頂 */
  const HS_S = [70, 63, 56, 49, 42, 35, 28, 21, 14, 7, 0];


  /* 景：沙漠 */
  function sceneD(c, a, u, upto) {
    drawAir(c, AIR_D, a, upto);
    M3.withA(c, a, () => {
      const g = c.createLinearGradient(0, G_D, 0, 540);
      g.addColorStop(0, '#5b4a33'); g.addColorStop(1, '#2a2a1f');
      c.fillStyle = g; c.fillRect(0, G_D, 960, 540 - G_D);
      c.strokeStyle = 'rgba(255,214,150,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, G_D); c.lineTo(960, G_D); c.stroke();
    });
    M3.withA(c, a, () => { c.save(); c.translate(PALM_X, G_D); palmLocal(c, false, u); c.restore(); });
    drawFig(c, FIG_D, a);
  }
  /* 景：海面＋沙灘 */
  function sceneS(c, a, u) {
    drawAir(c, AIR_S, a);
    M3.withA(c, a, () => {
      c.save();
      const g = c.createLinearGradient(0, G_S, 0, 540);
      g.addColorStop(0, 'rgba(52,120,170,0.75)'); g.addColorStop(1, 'rgba(24,64,96,0.9)');
      c.fillStyle = g; c.fillRect(0, G_S, BEACH_X, 540 - G_S);
      c.strokeStyle = 'rgba(159,227,245,0.18)'; c.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const yy = G_S + 18 + i * 12, xx = 40 + W5.hash(i * 3.1 + 2) * 520 + 12 * Math.sin(u * 0.8 + i);
        c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 20, yy - 4, xx + 40, yy); c.quadraticCurveTo(xx + 60, yy + 4, xx + 80, yy); c.stroke();
      }
      c.strokeStyle = 'rgba(159,227,245,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, G_S); c.lineTo(BEACH_X, G_S); c.stroke();
      const s = c.createLinearGradient(0, G_S, 0, 540); s.addColorStop(0, '#8a7650'); s.addColorStop(1, '#3d3626');
      c.fillStyle = s; c.beginPath(); c.moveTo(BEACH_X - 30, 540); c.lineTo(BEACH_X, G_S); c.lineTo(960, G_S); c.lineTo(960, 540); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,214,150,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(BEACH_X, G_S); c.lineTo(960, G_S); c.stroke();
      c.restore();
    });
    M3.withA(c, a, () => { c.save(); c.translate(SHIP_X, G_S + 1.5 * Math.sin(u * 1.4)); shipLocal(c, false); c.restore(); });
    drawFig(c, FIG_S, a);
  }

  /* ═══════════ 第 1 步：空氣分層 ═══════════ */
  function step1(c, s) {
    const u = s.u, aS = fin(s, 1, 0, 0.6);
    const upto = AIR_D.N * ease(seg(u, 0.8, 5.0));
    sceneD(c, aS, u, upto);
    shimmer(c, fin(s, 1, 1.0, 0.6), G_D, 240, 760, u);
    /* 太陽 */
    const aSun = fin(s, 1, 0.4, 0.6);
    if (aSun > 0.02) { W5.glow(c, 640, 150, 70, '#ffc46b', 0.55 * aSun); M3.withA(c, aSun, () => { c.beginPath(); c.arc(640, 150, 24, 0, TAU); c.fillStyle = '#ffd27a'; c.fill(); }); }
    tempBar(c, fin(s, 1, 0.8, 0.4), 22, Y_TOP + 8, G_D - 8, true, ease(seg(u, 0.8, 5.0)));
    P(c, fin(s, 1, 2.2, 0.4) * (1 - fin(s, 1, 9.6, 0.4)), L('地面被曬得很燙', 'The ground is baking hot'), 480, G_D + 44, HOT, 24);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 1, 5.4, 0.4)), '大熱天的沙漠：遠方一棵樹，右邊是觀察者', 'Hot desert: a palm far away, an observer on the right');
    top(c, fin(s, 1, 5.8, 0.4), '空氣一層一層疊起來：愈靠近地面愈熱', 'Air lies in layers: hotter closer to the ground');
    rich(c, fin(s, 1, 7.4, 0.5), isEn()
      ? [['Each layer has a ', COL.white], ['different temperature', HOT], [': hot below, cold above', COL.white]]
      : [['每一層空氣的', COL.white], ['溫度都不一樣', HOT], ['：下熱上冷', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：熱空氣光速快 ═══════════
     左：三層（冷／熱／冷），同一束光往下穿過兩個界面；右：很多薄層，光每過一層轉一點。 */
  const V2C = 0.80, V2H = 1.00;
  const BAND = [96, 206, 326, 446], P2_1 = V2(330, BAND[1]);
  const D2_IN = V2(Math.sin(40 * DEG), Math.cos(40 * DEG));
  const D2_MID = refractDir(D2_IN, V2(0, -1), V2C, V2H);
  const P2_0 = sub(P2_1, mul(D2_IN, (BAND[1] - 100) / D2_IN.y));
  const P2_2 = add(P2_1, mul(D2_MID, (BAND[2] - BAND[1]) / D2_MID.y));
  const D2_OUT = refractDir(D2_MID, V2(0, -1), V2H, V2C);
  const P2_3 = add(P2_2, mul(D2_OUT, (BAND[3] - BAND[2]) / D2_OUT.y));
  const ANG2 = { in: angN(D2_IN), mid: angN(D2_MID), out: angN(D2_OUT) };
  /* 右邊小面板：10 層下熱上冷（相對光速 0.70～1.00，示意），光從左上以 40° 斜射下來 */
  const PAN = { x0: 628, x1: 940, y0: 128, y1: 446 };
  const AIR_P = makeAir(PAN.y1, PAN.y0, 10, h => 0.70 + 0.30 * (1 - h / (PAN.y1 - PAN.y0)));
  const RAY_P = trace(AIR_P, V2(PAN.x0 + 14, PAN.y0 + 1), dirOf(90 - 40), PAN.x1 - 10);
  function step2(c, s) {
    const u = s.u, aS = fin(s, 2, 0, 0.5);
    /* 左：三層 */
    const cols = [COLD, HOT, COLD], vs = [V2C, V2H, V2C];
    M3.withA(c, aS, () => {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = W5.rgba(cols[i], 0.2); c.fillRect(24, BAND[i], 576, BAND[i + 1] - BAND[i]);
        c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, BAND[i + 1]); c.lineTo(600, BAND[i + 1]); c.stroke();
      }
      c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, BAND[0]); c.lineTo(600, BAND[0]); c.stroke();
    });
    /* 每層：快慢標籤＋光速條 */
    for (let i = 0; i < 3; i++) {
      const a = fin(s, 2, 0.4 + i * 0.3, 0.4), yc = (BAND[i] + BAND[i + 1]) / 2;
      (i === 1 ? tagFast : tagSlow)(c, a, 36, yc - 22, 'left');
      M3.withA(c, a, () => {
        c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, 36, yc + 12, 160, 14, 7); c.fill();
        c.fillStyle = i === 1 ? C_FAST : C_SLOW; W5.rr(c, 36, yc + 12, 160 * vs[i] * ease(seg(u, 0.6 + i * 0.3, 1.6 + i * 0.3)), 14, 7); c.fill(); c.restore();
      });
    }
    T(c, fin(s, 2, 1.6, 0.4), L('光速', 'Speed'), 204, (BAND[0] + BAND[1]) / 2 + 19, C_DIM, 22, 'left');
    /* 光：冷 → 熱 → 冷 */
    const segs = [{ p0: P2_0, p1: P2_1, col: C_IN, arrow: 0.55 }, { p0: P2_1, p1: P2_2, col: C_OUT, arrow: 0.5, knot: true }, { p0: P2_2, p1: P2_3, col: C_OUT, arrow: 0.5 }];
    segs[0].knot = true;
    beam(c, segs, (u - 1.6) * 150, 1);
    pulses(c, segs, u - 4.6, 1 - 0.5 * fin(s, 2, 8.0, 0.6));
    /* 法線、原方向、偏離／偏向 */
    const aN1 = fin(s, 2, 2.4, 0.4), aN2 = fin(s, 2, 3.4, 0.4);
    dash(c, V2(P2_1.x, P2_1.y - 60), V2(P2_1.x, P2_1.y + 60), C_NRM, aN1 * 0.9, 1, 2.5);
    dash(c, V2(P2_2.x, P2_2.y - 56), V2(P2_2.x, P2_2.y + 60), C_NRM, aN2 * 0.9, 1, 2.5);
    dash(c, P2_1, add(P2_1, mul(D2_IN, 110)), C_DIM, aN1 * 0.7, 1, 2, [5, 6]);
    T(c, aN1, L('法線', 'Normal'), P2_1.x + 10, P2_1.y - 46, COL.white, 22, 'left');
    P(c, fin(s, 2, 2.8, 0.4), L('偏離法線', 'Away from normal'), P2_1.x + 70, P2_1.y + 30, C_OUT, 22, 'left');
    P(c, fin(s, 2, 3.8, 0.4), L('偏向法線', 'Toward normal'), P2_2.x - 30, P2_2.y + 34, C_OUT, 22, 'right');
    /* 右：每過一層就轉一點 */
    const aR = fin(s, 2, 7.0, 0.6);
    if (aR > 0.02) {
      M3.withA(c, aR, () => {
        c.save(); c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, PAN.x0 - 8, PAN.y0 - 40, PAN.x1 - PAN.x0 + 16, PAN.y1 - PAN.y0 + 48, 14); c.fill();
        c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2; c.stroke(); c.restore();
      });
      drawAir(c, AIR_P, aR, null, PAN.x0, PAN.x1, 0.34, 1);
      fitP(c, aR, L('每過一層就轉一點', 'A little turn at every layer'), (PAN.x0 + PAN.x1) / 2, PAN.y0 - 18, COL.yellow, 24, PAN.x1 - PAN.x0 + 4);
      T(c, aR, L('冷', 'Cold'), PAN.x1 - 8, PAN.y0 + 18, COLD, 22, 'right');
      T(c, aR, L('熱', 'Hot'), PAN.x0 + 8, PAN.y1 - 16, HOT, 22, 'left');
      const pseg = polySegs({ r: RAY_P }, 4);
      beam(c, pseg, (u - 7.6) * 130, aR);
      pulses(c, pseg, u - 10.2, aR);
    }
    note(c, fin(s, 2, 7.0, 0.5));
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, 6.6, 0.4)), '熱空氣比較稀薄，光走得比較快', 'Hot air is thinner: light travels faster');
    top(c, fin(s, 2, 7.0, 0.4), '空氣一層層變化，光就一點一點轉彎', 'Air changes layer by layer, so light turns bit by bit');
    rich(c, fin(s, 2, 4.8, 0.5), isEn()
      ? [['Into ', COL.white], ['faster', C_FAST], [' air: away from normal; into ', COL.white], ['slower', C_SLOW], [' air: toward it', COL.white]]
      : [['進入較', COL.white], ['快', C_FAST], ['的熱空氣偏離法線；進入較', COL.white], ['慢', C_SLOW], ['的冷空氣偏向法線', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：沙漠下蜃景 ═══════════ */
  /* 反向延長從「最後一個明顯轉彎的點」（方向改變 > 0.3°）開始畫，不蓋住整段光 */
  const lastKink = R => { const ks = R.r.kinks; for (let i = ks.length - 1; i >= 0; i--) if (len(ks[i].dd) > 0.3 * DEG) return ks[i].p; return R.E; };
  function step3(c, s) {
    const u = s.u, aS = fin(s, 3, 0, 0.6);
    sceneD(c, aS, u);
    shimmer(c, aS * 0.7, G_D, 300, 700, u);
    tagSlow(c, fin(s, 3, 0.4, 0.4), 560, 112);
    tagFast(c, fin(s, 3, 0.6, 0.4), 640, G_D - 22);
    if (!MIR_D) return;
    /* 樹頂 → 一層層 → 眼睛 */
    const D = (u - 1.0) * (LEN_D / 4.6);
    beam(c, SEG_D, D, 1);
    pulses(c, SEG_D, u - 5.8, 1);
    if (D > LEN_D) W5.glow(c, EYE_D.x, EYE_D.y, 24, C_OUT, 0.7 * clamp01((D - LEN_D) / 60));
    /* 反向延長 → 倒立虛像 */
    const aX = fin(s, 3, 6.0, 0.3);
    dash(c, LAST_D, add(MIR_D.I, mul(unit(sub(MIR_D.I, EYE_D)), 16)), C_VIR, aX, ease(seg(u, 6.0, 7.4)), 3, [9, 6]);
    /* 天空的像（看起來像水） */
    const aW = fin(s, 3, 8.6, 0.5);
    if (SKY_D && aW > 0.02) {
      M3.withA(c, aW, () => {
        c.save();
        const y1 = SKY_D.y1 - 2, y2 = SKY_D.y2 + 2, x0 = PALM_X - 120, x1 = PALM_X + 120;
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, W5.rgba(C_SKY, 0)); g.addColorStop(0.18, W5.rgba(C_SKY, 0.7)); g.addColorStop(0.82, W5.rgba(C_SKY, 0.7)); g.addColorStop(1, W5.rgba(C_SKY, 0));
        c.fillStyle = g; W5.rr(c, x0, y1, x1 - x0, y2 - y1, Math.min(8, (y2 - y1) / 2)); c.fill();
        c.strokeStyle = 'rgba(230,246,255,0.7)'; c.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) { const yy = y1 + (y2 - y1) * (k + 0.5) / 3, xx = x0 + 50 + ((u * 30 + k * 47) % 120); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 26, yy); c.stroke(); }
        c.restore();
      });
    }
    const aI = fin(s, 3, 7.4, 0.5);
    W5.glow(c, MIR_D.I.x, MIR_D.I.y, 26, C_VIR, 0.6 * aI);
    drawImageMapped(c, PALM_X, IMG_D, palmLocal, aI, 80);
    /* 標籤（地面下右邊，引線指過去） */
    const iMid = IMG_D.length ? IMG_D[Math.floor(IMG_D.length / 2)] : { y: MIR_D.I.y };
    dash(c, V2(470, 372), V2(PALM_X + 50, iMid.y), C_VIR, fin(s, 3, 7.9, 0.4) * 0.8, 1, 2, [5, 5]);
    fitP(c, fin(s, 3, 7.9, 0.4), L('倒立虛像（像水池裡的倒影）', 'Upside-down image (like a reflection)'), 476, 372, C_VIR, 24, 470, 'left');
    if (SKY_D) {
      dash(c, V2(470, 428), V2(PALM_X + 112, (SKY_D.y1 + SKY_D.y2) / 2), C_SKY, aW * 0.8, 1, 2, [5, 5]);
      fitP(c, aW, L('天空的像，看起來像水', 'Image of the sky: looks like water'), 476, 428, C_SKY, 24, 470, 'left');
    }
    /* 直達光：正立的樹 */
    const aDir = fin(s, 3, 10.0, 0.3);
    beam(c, DIR_D_SEGS, (u - 10.0) * 420, aDir);
    P(c, fin(s, 3, 11.0, 0.4), L('正立的樹', 'Upright palm'), 300, 160, COL.white, 22);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, 3.6, 0.4)), '地面熱：樹頂的光斜斜往下射', 'Hot ground: light from the treetop heads down');
    top(c, fin(s, 3, 4.0, 0.4) * (1 - fin(s, 3, 7.0, 0.4)), '光愈彎愈平，最後轉回向上', 'The light flattens out, then turns back up');
    top(c, fin(s, 3, 7.4, 0.4), '眼睛以為光走直線：在地面下方看到樹', 'The eye assumes a straight path: the palm appears below the ground');
    note(c, fin(s, 3, 1.0, 0.5));
    rich(c, fin(s, 3, 12.2, 0.5), isEn()
      ? [['Upright palm + ', COL.white], ['upside-down image', C_VIR], [' + ', COL.white], ['sky that looks like water', C_SKY]]
      : [['正立的樹＋', COL.white], ['倒立的像', C_VIR], ['＋', COL.white], ['像水的天空', C_SKY], ['：遠方好像有水池', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：海面上蜃景 ═══════════ */
  function step4(c, s) {
    const u = s.u, aS = fin(s, 4, 0, 0.6);
    sceneS(c, aS, u);
    tempBar(c, fin(s, 4, 0.4, 0.4), 22, Y_TOP + 8, G_S - 8, false, 1);
    tagFast(c, fin(s, 4, 0.6, 0.4), 850, 112);
    tagSlow(c, fin(s, 4, 0.8, 0.4), 470, G_S - 22);
    if (!MIR_S) return;
    const D = (u - 1.0) * (LEN_S / 4.6);
    beam(c, SEG_S, D, 1);
    pulses(c, SEG_S, u - 5.8, 1);
    if (D > LEN_S) W5.glow(c, EYE_S.x, EYE_S.y, 24, C_OUT, 0.7 * clamp01((D - LEN_S) / 60));
    const aX = fin(s, 4, 6.0, 0.3);
    dash(c, LAST_S, add(MIR_S.I, mul(unit(sub(MIR_S.I, EYE_S)), 16)), C_VIR, aX, ease(seg(u, 6.0, 7.4)), 3, [9, 6]);
    const aI = fin(s, 4, 7.4, 0.5);
    W5.glow(c, MIR_S.I.x, MIR_S.I.y, 26, C_VIR, 0.6 * aI);
    drawImageMapped(c, SHIP_X, IMG_S, shipLocal, aI, 90);
    const yImg = IMG_S.length ? (IMG_S[0].y + IMG_S[IMG_S.length - 1].y) / 2 : MIR_S.I.y;
    const upright = IMG_S.length > 1 && IMG_S[0].y < IMG_S[IMG_S.length - 1].y;
    dash(c, V2(268, yImg - 52), V2(SHIP_X + 74, yImg), C_VIR, fin(s, 4, 7.9, 0.4) * 0.8, 1, 2, [5, 5]);
    fitP(c, fin(s, 4, 7.9, 0.4), L('懸浮在半空的虛像', 'Virtual image floating in the air'), 262, yImg - 52, C_VIR, 24, 360, 'left');
    T(c, fin(s, 4, 8.6, 0.4), upright ? L('（正立）', '(upright)') : L('（倒立）', '(upside down)'), 270, yImg - 14, C_VIR, 22, 'left');
    T(c, fin(s, 4, 9.6, 0.4), L('真正的船', 'Real ship'), SHIP_X + 82, G_S - 30, COL.white, 22, 'left');
    note(c, fin(s, 4, 1.0, 0.5));
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, 3.6, 0.4)), '海面冷、高空熱：船的光斜斜往上射', 'Cold sea, warm air above: light from the ship heads up');
    top(c, fin(s, 4, 4.0, 0.4) * (1 - fin(s, 4, 7.0, 0.4)), '光愈彎愈平，最後轉回向下', 'The light flattens out, then turns back down');
    top(c, fin(s, 4, 7.4, 0.4), '眼睛沿直線往回看：船好像浮在天上', 'Traced straight back, the ship seems to float in the sky');
    rich(c, fin(s, 4, 11.4, 0.5), isEn()
      ? [['Cold below, hot above: light bends ', COL.white], ['down', C_OUT], [', the image appears ', COL.white], ['above', C_VIR]]
      : [['下冷上熱：光向', COL.white], ['下', C_OUT], ['彎，像出現在', COL.white], ['上方', C_VIR], ['（海市蜃樓）', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 5 步：兩種比一比 ═══════════ */
  const MINI = 0.43;
  const PANELS = [{ x0: 20, x1: 470 }, { x0: 490, x1: 940 }];
  const PY0 = 84, PY1 = 466;
  /* 縮小的場景放在面板裡：區域 (sx, sy) → 畫布 (ox + sx·MINI, oy + sy·MINI) */
  const MINI_D = { ox: PANELS[0].x0 + 18, oy: 154 - Y_TOP * MINI }, MINI_S = { ox: PANELS[1].x0 + 18, oy: 154 - Y_TOP * MINI };
  function miniScene(c, M, a, which, u, grow) {
    if (a <= 0.02) return;
    c.save(); c.beginPath(); c.rect(M.ox - 6, 140, 432, 236); c.clip();
    c.translate(M.ox, M.oy); c.scale(MINI, MINI);
    if (which === 'D') {
      sceneD(c, a, u);
      if (MIR_D) {
        beam(c, SEG_D, grow * LEN_D, a, 1.6);
        dash(c, LAST_D, MIR_D.I, C_VIR, a * fin2(grow), 1, 5, [16, 10]);
        drawImageMapped(c, PALM_X, IMG_D, palmLocal, a * fin2(grow), 80);
      }
    } else {
      sceneS(c, a, u);
      if (MIR_S) {
        beam(c, SEG_S, grow * LEN_S, a, 1.6);
        dash(c, LAST_S, MIR_S.I, C_VIR, a * fin2(grow), 1, 5, [16, 10]);
        drawImageMapped(c, SHIP_X, IMG_S, shipLocal, a * fin2(grow), 90);
      }
    }
    c.restore();
  }
  const fin2 = g => clamp01((g - 0.98) / 0.02);
  function step5(c, s) {
    const u = s.u;
    PANELS.forEach((pn, i) => {
      const a = fin(s, 5, 0.2 + i * 0.5, 0.5);
      M3.withA(c, a, () => {
        c.save(); c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, pn.x0, PY0, pn.x1 - pn.x0, PY1 - PY0, 16); c.fill();
        c.strokeStyle = i ? 'rgba(90,168,234,0.7)' : 'rgba(255,154,74,0.7)'; c.lineWidth = 2; c.stroke(); c.restore();
      });
    });
    const cx0 = (PANELS[0].x0 + PANELS[0].x1) / 2, cx1 = (PANELS[1].x0 + PANELS[1].x1) / 2;
    fitP(c, fin(s, 5, 0.2, 0.5), L('下蜃景（沙漠、柏油路）', 'Inferior mirage (desert, road)'), cx0, 112, HOT, 24, 430);
    fitP(c, fin(s, 5, 0.7, 0.5), L('上蜃景（海面）', 'Superior mirage (sea)'), cx1, 112, COLD, 24, 430);
    miniScene(c, MINI_D, fin(s, 5, 0.4, 0.5), 'D', u, ease(seg(u, 1.2, 4.2)));
    miniScene(c, MINI_S, fin(s, 5, 0.9, 0.5), 'S', u, ease(seg(u, 2.0, 5.0)));
    /* 每一邊三行說明 */
    const rows = [
      [[L('下熱上冷', 'Hot below, cold above'), HOT], [L('光向上彎', 'Light bends up'), C_OUT], [L('像在下方（倒立）', 'Image below (upside down)'), C_VIR]],
      [[L('下冷上熱', 'Cold below, hot above'), COLD], [L('光向下彎', 'Light bends down'), C_OUT], [L('像在上方（倒立）', 'Image above (upside down)'), C_VIR]]
    ];
    if (IMG_S.length > 1 && IMG_S[0].y < IMG_S[IMG_S.length - 1].y) rows[1][2] = [L('像在上方（正立）', 'Image above (upright)'), C_VIR];
    rows.forEach((r, i) => {
      const cx = i ? cx1 : cx0;
      r.forEach((t, j) => fitT(c, fin(s, 5, 5.2 + j * 0.8 + i * 0.3, 0.4), t[0], cx, 392 + j * 30 - (j ? 0 : 0), t[1], 24, 420));
    });
    top(c, (0.3 + 0.7 * s.k), '兩種蜃景比一比', 'Two kinds of mirage');
    const sum = RULE_OK
      ? (isEn() ? [['Light always bends toward the ', COL.white], ['slower (colder)', C_SLOW], [' side', COL.white]]
               : [['光總是彎向', COL.white], ['光速較慢（較冷）', C_SLOW], ['的一側', COL.white]])
      : (isEn() ? [['Light bends a little at every layer of air', COL.white]] : [['光在冷熱不同的空氣中逐層偏折', COL.white]]);
    rich(c, fin(s, 5, 8.4, 0.5), sum, 480, BOT_Y, COL.yellow, 26);
  }

  /* ═══════════ 光路計算（第一次畫這張畫布或呼叫 check() 時才算一次，不拖慢整頁載入） ═══════════ */
  let SOLVED = false, PICK_D, MIR_D, IMG_D = [], DIR_D, SKY_D, PICK_S, MIR_S, IMG_S = [], RULE_OK = false;
  let SEG_D = [], LEN_D = 0, LAST_D = null, DIR_D_SEGS = [], SEG_S = [], LEN_S = 0, LAST_S = null;
  function solveAll() {
    if (SOLVED) return; SOLVED = true;
    PICK_D = pickTurn(AIR_D, SRC_D, EYE_D, 0.2, 45, SRC_D.x, G_D, HS_D);
    MIR_D = PICK_D ? PICK_D.R : null; IMG_D = PICK_D ? PICK_D.M : [];
    DIR_D = shoot(AIR_D, SRC_D, EYE_D, -20, 20, -1);                 /* 不轉回的直達光 */
    /* 天空的像（看起來像水）：從眼睛往回追，比樹頂倒影更往下看的方向；
       一路往下看到「打到地面」為止，收集「光轉回後進入天空」的連續方向，取最長的一段 */
    SKY_D = (() => {
      if (!MIR_D) return null;
      const b0 = Math.atan2(MIR_D.I.y - EYE_D.y, EYE_D.x - MIR_D.I.x) / DEG;   /* 看樹頂倒影的俯角 */
      let run = null, best = null;
      for (let b = b0 + 0.01; b < b0 + 12; b += 0.01) {
        const r = trace(AIR_D, EYE_D, V2(-Math.cos(b * DEG), Math.sin(b * DEG)), SRC_D.x);
        const sky = r.status === 'x' ? r.end.y < G_D - PALM_H : r.status === 'top';
        if (sky) { if (!run) run = { b1: b, b2: b }; run.b2 = b; }
        else { if (run && (!best || run.b2 - run.b1 > best.b2 - best.b1)) best = run; run = null; }
        if (r.status === 'ground') break;
      }
      if (!best) return null;
      const yAt = b => EYE_D.y + (EYE_D.x - SRC_D.x) * Math.tan(b * DEG);
      return { b0, b1: best.b1, b2: best.b2, y1: yAt(best.b1), y2: yAt(best.b2) };
    })();
    PICK_S = pickTurn(AIR_S, SRC_S, EYE_S, -45, -0.2, SRC_S.x, G_S, HS_S);
    MIR_S = PICK_S ? PICK_S.R : null; IMG_S = PICK_S ? PICK_S.M : [];
    /* 兩個情境都「彎向較慢一側」才放總結句 */
    RULE_OK = !!(MIR_D && MIR_S && bendsToSlow(MIR_D.r) && bendsToSlow(MIR_S.r) && (!DIR_D || bendsToSlow(DIR_D.r)));
    SEG_D = MIR_D ? polySegs(MIR_D, 4) : []; LEN_D = pathLen(SEG_D); LAST_D = MIR_D ? lastKink(MIR_D) : null;
    DIR_D_SEGS = DIR_D ? polySegs(DIR_D, 3) : [];
    SEG_S = MIR_S ? polySegs(MIR_S, 4) : []; LEN_S = pathLen(SEG_S); LAST_S = MIR_S ? lastKink(MIR_S) : null;
  }


  /* ═══════════ 檢查用（不影響畫面） ═══════════ */
  const r3 = v => +(+v).toFixed(3);
  const pt = p => ({ x: r3(p.x), y: r3(p.y) });
  const pathInfo = R => R ? {
    launchDeg: r3(R.a), turnInterface: R.turn == null ? null : R.turn, turnAtY: (k => k ? r3(k.p.y) : null)(R.r.kinks.find(k => k.turn)),
    reachEyeErrPx: R.err, snellMaxErr: R.r.snellMax, segments: R.r.pts.length - 1, image: pt(R.I), bendsToSlow: bendsToSlow(R.r)
  } : null;
  window.OB2Mirage = {
    refractDir, makeAir, trace, shoot, fit: FIT,
    air: { desert: AIR_D, sea: AIR_S, panel: AIR_P },
    get geo() { solveAll(); return { EYE_D, SRC_D, EYE_S, SRC_S, MIR_D, DIR_D, MIR_S, IMG_D, IMG_S, SKY_D, RAY_P }; },
    check: () => {
      solveAll();
      const imgList = M => M.map(m => ({ h: m.h, y: r3(m.y), err: m.R.err, snell: m.R.r.snellMax }));
      const orient = M => M.length > 1 ? (M[0].y > M[M.length - 1].y ? 'inverted' : 'upright') : 'n/a';
      const allSnell = [MIR_D, DIR_D, MIR_S].concat(IMG_D.map(m => m.R), IMG_S.map(m => m.R)).filter(Boolean).map(R => R.r.snellMax).concat([RAY_P.snellMax]);
      return {
        s2: { angles: { inCold: r3(ANG2.in), inHot: r3(ANG2.mid), outCold: r3(ANG2.out) },
          snellErr: Math.abs(Math.sin(ANG2.in * DEG) / V2C - Math.sin(ANG2.mid * DEG) / V2H), awayFromNormal: ANG2.mid > ANG2.in, towardNormal: ANG2.out < ANG2.mid,
          panelRay: { segments: RAY_P.pts.length - 1, snellMax: RAY_P.snellMax, bendsToSlow: bendsToSlow(RAY_P), status: RAY_P.status } },
        s3: { layers: AIR_D.N, speeds: AIR_D.v.map(r3), mirage: pathInfo(MIR_D), direct: pathInfo(DIR_D),
          directImageOffsetFromTreetopPx: DIR_D ? r3(len(sub(DIR_D.I, SRC_D))) : null,
          imageBelowGround: MIR_D ? MIR_D.I.y > G_D : null, imagePoints: imgList(IMG_D), imageOrientation: orient(IMG_D),
          imagedHeights: IMG_D.map(m => m.h), skyAsWater: SKY_D ? { fromY: r3(SKY_D.y1), toY: r3(SKY_D.y2), depressionDeg: [r3(SKY_D.b1), r3(SKY_D.b2)] } : null },
        s4: { layers: AIR_S.N, speeds: AIR_S.v.map(r3), mirage: pathInfo(MIR_S), imageAboveShip: MIR_S ? MIR_S.I.y < SRC_S.y : null,
          imagePoints: imgList(IMG_S), imageOrientation: orient(IMG_S), imagedHeights: IMG_S.map(m => m.h) },
        s5: { ruleBendsTowardSlower: RULE_OK },
        maxSnellErrAll: Math.max.apply(null, allSnell),
        maxReachEyeErrPx: Math.max.apply(null, [MIR_D, DIR_D, MIR_S].filter(Boolean).map(R => R.err))
      };
    }
  };

  W5.register('ob2_mirage', {
    canvas: 'cvs-ob2_mirage',
    steps: STEPS,
    draw(c, s) {
      solveAll();
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
      if (window.AnimBar) window.AnimBar.draw(c, W5.W, STARTS, TOTAL, s.t);
    }
  });
  figImg();
})();
