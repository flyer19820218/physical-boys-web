/* ==================================================================
   optics_basic_2_coin_1216_v1.js ｜ 光學二 分頁 4「碗裡的硬幣，倒水後為什麼浮出來？」（視深、叉魚、魚看人）
   5 步：1 碗壁擋住　2 倒水現身　3 視深變淺　4 叉魚瞄下方　5 魚看人
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA、ground）→（有載入才用）AnimBar → 本檔
   註冊：W5.register('ob2_coin', { canvas:'cvs-ob2_coin', ... })；步驟鈕 btn-ob2_coin-1～5
   ------------------------------------------------------------------
   側視圖：水面是水平線，法線＝垂直水面的白色虛線。介質只用「相對光速」：空氣 1、水 0.75（畫面不寫 sin、不寫折射率）。
   物理模型（不手畫光路）：
     折射方向一律用向量式（同 optics_basic_2_snell）：η＝v出／v入，d＝入射方向單位向量，N＝指向入射那一側的單位法線，
       cosi＝−N·d，k＝1 − η²(1 − cosi²)，t＝η d ＋ (η cosi − √k) N。
     「從 A 點經過水面到 B 點」的那一條光：在水面上找出射點 S，使 A→S 折射後剛好指向 B（二分法解 S.x，
       條件＝sin(水中角)：sin(空氣角)＝0.75：1），解完再用 refractDir() 驗算方向（誤差列在 check()）。
     像的位置＝兩條光的反向延長線交點（課本作圖法）：一條是垂直水面射出、不偏折的光（沿物體正上方／正下方），
       一條是真的進到眼睛的斜光；兩條直線用 meet() 求交點，所以像一定在物體的正上方。
       近垂直看時，看起來的深度≈實際的 3/4；本課的視線很斜（第 1～3 步約 70°），交點算出來會更淺，照實畫、不硬套 3/4。
       （同一條斜光在紙面內與鄰近光線的交點會落在別處，check() 也列出來做對照，畫面不用。）
     第 1、2 步：硬幣→眼睛的光是否被碗壁擋住，用線段與碗內壁的交點判斷；倒水時每一格依水位重解 S，光線跟著轉。
     第 4 步叉子是直的實物（不折射）：先沿「眼睛→虛像」方向刺（叉空），再改刺真正的魚（叉中）。
     第 5 步光由空氣進入水（偏向法線），魚眼沿光的反向延長線看，人頭的像在人頭正上方、比較高；
       人的虛像＝同一張瑪爾斯圖等比例放大（倍率＝像高／實際高度），腳底不動。
   顏色語意（沿用 optics_basic_2_snell／mirror）：入射光（來光）＝黃 #ffe066、折射光＝珊瑚 #ff8040、法線＝白色虛線、
     反向延長線與虛像＝淡青虛線 #9fe3f5（並寫「虛像」）；快＝綠標籤、慢＝珊瑚標籤；硬幣＝金色；魚＝淡紫灰（避開光線語意色）。
   人物只用瑪爾斯全身側視圖 assets/characters/march/full_right_web_1216_v1.png（138×700，腳底 y＝700、眼睛 (106,76)），
     等比例縮放、腳踩地；不畫手、不畫火柴人；叉子＝Canvas 長線＋三叉頭，從人身前伸出。
   檢查用：window.OB2Coin 匯出 refractDir、solvePath、各步光路、像的位置與 check()（Snell 比值與方向誤差、擋住／越過碗緣的距離、叉空距離）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 時間 ── */
  const STEPS = [12, 14, 14, 15, 14];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral, C_VIR = '#9fe3f5';
  const V_AIR = 1, V_WATER = 0.75;

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;

  /* ═══════════ 向量 ═══════════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const angN = d => Math.acos(Math.min(1, Math.abs(d.y) / len(d))) / DEG;          /* 與法線（垂直）的夾角，度 */
  /* 兩條直線 P1+s·r1、P2+t·r2 的交點 */
  function meet(P1, r1, P2, r2) {
    const den = cross(r1, r2); if (Math.abs(den) < 1e-12) return null;
    return add(P1, mul(r1, cross(sub(P2, P1), r2) / den));
  }
  /* 線段 A→B 與線段 C→D 的交點（沒有就 null） */
  function segHit(A, B, C, D) {
    const r = sub(B, A), s = sub(D, C), den = cross(r, s); if (Math.abs(den) < 1e-12) return null;
    const t = cross(sub(C, A), s) / den, w = cross(sub(C, A), r) / den;
    return t >= 0 && t <= 1 && w >= 0 && w <= 1 ? add(A, mul(r, t)) : null;
  }

  /* ═══════════ 折射（向量式，同 snell） ═══════════ */
  function refractDir(d, N, v1, v2) {
    const eta = v2 / v1, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
    if (k < 0) return null;
    return unit(add(mul(d, eta), mul(N, eta * ci - Math.sqrt(k))));
  }
  /* 從 A（光速 vA）經水面 y＝ys 到 B（光速 vB）的光：解出射點 S（二分法），再用 refractDir 驗算 */
  function solvePath(A, B, ys, vA, vB) {
    const f = x => {
      const sA = (x - A.x) / Math.hypot(x - A.x, ys - A.y), sB = (B.x - x) / Math.hypot(B.x - x, B.y - ys);
      return sB * vA - sA * vB;                                    /* sinθB : sinθA ＝ vB : vA 時為 0 */
    };
    let lo = Math.min(A.x, B.x), hi = Math.max(A.x, B.x);
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
    const S = V2((lo + hi) / 2, ys), d = unit(sub(S, A)), N = V2(0, A.y > ys ? 1 : -1);
    const t = refractDir(d, N, vA, vB), toB = unit(sub(B, S));
    const thA = angN(d), thB = angN(toB);
    return {
      A, B, S, d, t, ys, thA, thB,
      dirErrDeg: t ? Math.acos(Math.min(1, dot(t, toB))) / DEG : 99,
      snellErr: Math.sin(thB * DEG) / Math.sin(thA * DEG) - vB / vA
    };
  }
  /* 像＝「眼睛→S」的反向延長線 與 物體的垂直線（垂直射出、不偏折的那條光）的交點 */
  const imageOf = R => meet(R.S, unit(sub(R.S, R.B)), R.A, V2(0, 1));
  /* 對照用：同一面內、方向差 dd 度的兩條光的反向延長線交點（畫面不用） */
  function imagePair(A, R, dd) {
    const N = V2(0, A.y > R.ys ? 1 : -1), vA = A.y > R.ys ? V_WATER : V_AIR, vB = A.y > R.ys ? V_AIR : V_WATER;
    const rs = [-dd, dd].map(a => {
      const c = Math.cos(a * DEG), s = Math.sin(a * DEG), d = V2(R.d.x * c - R.d.y * s, R.d.x * s + R.d.y * c);
      const Pt = add(A, mul(d, (R.ys - A.y) / d.y));
      return { Pt, r: refractDir(d, N, vA, vB) };
    });
    return meet(rs[0].Pt, rs[0].r, rs[1].Pt, rs[1].r);
  }

  /* ═══════════ 畫法（同 snell／mirror 範本） ═══════════ */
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
  function beam(c, segs, D, a) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v); if (L0 < 0.5) return;
      const u = mul(v, 1 / L0), show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 4;
        let st = sg.col;
        if (sg.fade) {
          const g = c.createLinearGradient(sg.p0.x, sg.p0.y, sg.p1.x, sg.p1.y);
          g.addColorStop(0, sg.col); g.addColorStop(0.7, sg.col); g.addColorStop(1, W5.rgba(sg.col, 0.08)); st = g;
        }
        c.strokeStyle = st; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (sg.arrow !== false && show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 11);
        c.restore();
        if (show < L0 - 0.5) {
          W5.glow(c, q.x, q.y, 18, sg.col, 0.85 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.4, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1) {
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 24, COL.white, 0.7 * (1 - e / 110) * a);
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
          const sg = segs[i], f = (pos - acc) / Ls[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          const fa = sg.fade ? 1 - clamp01((f - 0.7) / 0.3) : 1;
          W5.glow(c, p.x, p.y, 12, sg.col, 0.7 * a * fa);
          M3.withA(c, a * fa, () => { c.beginPath(); c.arc(p.x, p.y, 2.8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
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
  /* 圓角標籤版的 fitT（固定寬度色塊） */
  function fitP(c, a, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) + 28 > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s) + 28), maxW };
    return P(c, a, str, x, y, col, s, align);
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  /* 打叉 */
  function xMark(c, p, r, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      [[6.5, 'rgba(13,32,26,0.9)'], [3.5, col]].forEach(([lw, sc]) => {
        c.strokeStyle = sc; c.lineWidth = lw; c.beginPath();
        c.moveTo(p.x - r, p.y - r); c.lineTo(p.x + r, p.y + r); c.moveTo(p.x + r, p.y - r); c.lineTo(p.x - r, p.y + r); c.stroke();
      });
      c.restore();
    });
  }
  /* 垂直雙向／單向箭頭（量高度差用） */
  function vArrow(c, x, y0, y1, col, a, both) {
    if (a <= 0.02 || Math.abs(y1 - y0) < 4) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
      const s = Math.sign(y1 - y0);
      c.beginPath(); c.moveTo(x, y0 + (both ? s * 8 : 0)); c.lineTo(x, y1 - s * 8); c.stroke();
      head(c, V2(x, y1 - s * 9), V2(0, s), col, 10);
      if (both) head(c, V2(x, y0 + s * 9), V2(0, -s), col, 10);
      c.restore();
    });
  }

  /* ═══════════ 瑪爾斯（全身側視、朝右） ═══════════ */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76 };
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG) { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  /* 人：left＝圖左緣、foot＝腳底 y、H＝身高（px）；等比例縮放 */
  const figAt = (left, foot, H) => { const k = H / FIG.h; return { left, foot, H, k, top: foot - H, w: FIG.w * k, eye: V2(left + FIG.eyeX * k, foot - H + FIG.eyeY * k) }; };
  function drawFig(c, F, a, shadow) {
    const im = figImg(); if (!im || a <= 0.02) return;
    M3.withA(c, a, () => {
      if (shadow !== false) { c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK; c.beginPath(); c.ellipse(F.left + 66 * F.k, F.foot + 3, Math.max(18, 40 * F.k), 5, 0, 0, TAU); c.fill(); c.restore(); }
      c.drawImage(im, F.left, F.top, F.w, F.H);
    });
  }

  /* ═══════════ 場景 A（第 1～3 步）：碗、硬幣、人 ═══════════ */
  const GA = 468;                                                   /* 地面 */
  const MA = figAt(30, GA, 370), EYE = MA.eye;                      /* 眼睛 ≈ (86, 138) */
  const B = { yr: 230, yb: 446, xl: 300, xr: 740, fl: 24, th: 12, base: 458 };  /* 碗：內壁上緣 x、外擴量、壁厚、外底 */
  const inL = y => B.xl + B.fl * (y - B.yr) / (B.yb - B.yr), inR = y => B.xr - B.fl * (y - B.yr) / (B.yb - B.yr);
  const RIM = V2(B.xl, B.yr);                                       /* 擋光的碗緣（左壁內上角） */
  const WALL = [RIM, V2(inL(B.yb), B.yb)];                          /* 左內壁線段 */
  const COIN = { x: 680, w: 44, h: 6 }, CP = V2(COIN.x, B.yb - COIN.h);   /* 光從硬幣頂面中心出發 */
  const YS_FULL = B.yb - (2 / 3) * (B.yb - B.yr);                   /* 約 2/3 碗高的水面 y */
  /* 某水位（水面 y）時，硬幣到眼睛的光：水還沒淹過硬幣就是直線 */
  function coinPath(ys) {
    if (ys > CP.y - 1) {
      const hit = segHit(CP, EYE, WALL[0], WALL[1]);
      return { straight: true, S: null, hit, end: hit || EYE, clear: !hit, rimGap: (CP.y + (EYE.y - CP.y) * (RIM.x - CP.x) / (EYE.x - CP.x)) - RIM.y };
    }
    const R = solvePath(CP, EYE, ys, V_WATER, V_AIR);
    const hit = segHit(R.S, EYE, WALL[0], WALL[1]);
    const yAtRim = R.S.y + (EYE.y - R.S.y) * (RIM.x - R.S.x) / (EYE.x - R.S.x);
    return Object.assign(R, { straight: false, hit, end: hit || EYE, clear: !hit, rimGap: yAtRim - RIM.y });
  }
  const P1 = coinPath(B.yb + 10);                                   /* 第 1 步：沒有水 */
  const PF = coinPath(YS_FULL);                                     /* 水到 2/3 */
  const IMG3 = imageOf(PF);                                         /* 硬幣的虛像 */
  /* 水位從 0 升到 2/3：第 2 步 W0～W1 秒；找出光剛好越過碗緣的水位 */
  const W0 = 1.0, W1 = 8.6;
  const lvlAt = u => ease(seg(u, W0, W1));
  const ysOf = f => B.yb - f * (B.yb - YS_FULL);
  const F_CLEAR = (() => { let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (coinPath(ysOf(m)).clear) hi = m; else lo = m; } return hi; })();
  function invEase(y) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ease(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; }
  const T_CLEAR = W0 + (W1 - W0) * invEase(F_CLEAR);

  function bowl(c, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save();
      /* 碗內淡淡的陰影 */
      c.fillStyle = 'rgba(246,243,234,0.04)'; c.beginPath();
      c.moveTo(B.xl, B.yr); c.lineTo(B.xr, B.yr); c.lineTo(inR(B.yb), B.yb); c.lineTo(inL(B.yb), B.yb); c.closePath(); c.fill();
      /* 圈足 */
      c.fillStyle = '#9fb0a8'; c.beginPath(); c.moveTo(410, B.base - 1); c.lineTo(630, B.base - 1); c.lineTo(622, GA); c.lineTo(418, GA); c.closePath(); c.fill();
      /* 碗身剖面（U 形） */
      const oL = y => inL(y) - B.th, oR = y => inR(y) + B.th;
      const g = c.createLinearGradient(0, B.yr, 0, B.base);
      g.addColorStop(0, '#eef3ef'); g.addColorStop(1, '#b4c4bc');
      c.fillStyle = g; c.beginPath();
      c.moveTo(oL(B.yr), B.yr); c.lineTo(oL(B.base), B.base); c.lineTo(oR(B.base), B.base); c.lineTo(oR(B.yr), B.yr);
      c.lineTo(B.xr, B.yr); c.lineTo(inR(B.yb), B.yb); c.lineTo(inL(B.yb), B.yb); c.lineTo(B.xl, B.yr); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 1.5; c.stroke();
      /* 碗緣圓角 */
      c.fillStyle = '#f4f7f4';
      [B.xl - B.th / 2, B.xr + B.th / 2].forEach(x => { c.beginPath(); c.arc(x, B.yr, B.th / 2, 0, TAU); c.fill(); });
      c.restore();
    });
  }
  function water(c, ys, a, u) {
    if (a <= 0.02 || ys >= B.yb - 0.5) return;
    M3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(52,120,170,0.45)'; c.beginPath();
      c.moveTo(inL(ys), ys); c.lineTo(inR(ys), ys); c.lineTo(inR(B.yb), B.yb); c.lineTo(inL(B.yb), B.yb); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(159,227,245,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(inL(ys), ys); c.lineTo(inR(ys), ys); c.stroke();
      c.restore();
    });
    void u;
  }
  function coin(c, x, y, a, ghost) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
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
    });
  }
  function sceneA(c, a, ys, u) {
    M3.ground(c, GA, { a });
    bowl(c, a);
    water(c, ys, a, u);
    coin(c, COIN.x, CP.y, a);
    W5.glow(c, CP.x, CP.y, 26, '#ffd76a', 0.35 * a * (0.7 + 0.3 * Math.sin(u * 3)));
    drawFig(c, MA, a);
  }
  /* 倒水的水柱（只在第 2 步倒水時） */
  function pour(c, ys, a) {
    if (a <= 0.02) return;
    const x = 712, y0 = 86;
    M3.withA(c, a, () => {
      const g = c.createLinearGradient(0, y0, 0, ys);
      g.addColorStop(0, 'rgba(159,227,245,0)'); g.addColorStop(0.25, 'rgba(159,227,245,0.55)'); g.addColorStop(1, 'rgba(159,227,245,0.75)');
      c.fillStyle = g; c.fillRect(x - 5, y0, 10, ys - y0);
    });
  }
  /* 眼睛被光照到 */
  function eyeGlow(c, a) { if (a > 0.02) W5.glow(c, EYE.x, EYE.y, 26, COL.yellow, 0.7 * a); }

  /* ═══════════ 第 1 步：碗壁擋住 ═══════════ */
  function step1(c, s) {
    const u = s.u, aS = fin(s, 1, 0, 0.6);
    sceneA(c, aS, B.yb + 10, u);
    const segs = [{ p0: CP, p1: P1.hit, col: C_IN, arrow: 0.5 }];
    beam(c, segs, (u - 1.4) * 240, 1);
    pulses(c, segs, u - 3.6, 1);
    /* 被擋住的那一段：淡灰虛線＋打叉 */
    dash(c, P1.hit, EYE, C_DIM, fin(s, 1, 3.6, 0.4) * 0.8, ease(seg(u, 3.6, 4.6)), 2.5, [8, 7]);
    xMark(c, P1.hit, 11, '#ffb08a', fin(s, 1, 3.4, 0.3));
    P(c, fin(s, 1, 4.6, 0.4), L('碗壁擋住', 'Blocked by the rim'), 196, 330, COL.coral, 24);
    P(c, fin(s, 1, 5.8, 0.4), L('看不到硬幣', 'Coin hidden'), 214, 106, COL.white, 24);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 1, 6.6, 0.4)), '碗底一枚硬幣，人退到剛好看不到', 'A coin in a bowl: step back until it just disappears');
    top(c, fin(s, 1, 6.8, 0.4), '光走直線，碰到碗壁就過不去', 'Light goes straight and hits the bowl wall');
    rich(c, fin(s, 1, 8.0, 0.5), isEn()
      ? [['Light from the coin travels ', COL.white], ['in a straight line', C_IN], [': the rim blocks it', COL.white]]
      : [['硬幣的光走', COL.white], ['直線', C_IN], ['，被碗壁擋住，進不了眼睛', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：倒水現身 ═══════════ */
  function pathSegs(R) {
    if (R.straight) return [{ p0: CP, p1: R.end, col: C_IN, arrow: 0.5 }];
    return [{ p0: CP, p1: R.S, col: C_IN, arrow: 0.55 }, { p0: R.S, p1: R.end, col: C_OUT, arrow: 0.5 }];
  }
  function step2(c, s) {
    const u = s.u, f = lvlAt(u), ys = ysOf(f), R = coinPath(ys);
    sceneA(c, 1, ys, u);
    pour(c, ys, clamp01((u - 0.4) / 0.4) * (1 - clamp01((u - W1) / 0.4)));
    const segs = pathSegs(R);
    beam(c, segs, 1e9, 1);
    pulses(c, segs, u, 1);
    if (!R.clear) xMark(c, R.hit, 10, '#ffb08a', 1);
    /* 剛越過碗緣：眼睛亮起＋「看見了」 */
    const aSee = R.clear ? clamp01((u - T_CLEAR) / 0.4) : 0;
    eyeGlow(c, aSee);
    P(c, ease(aSee), L('看見了！', 'I see it!'), 214, 106, C_FAST, 24);
    P(c, fin(s, 2, 0.2, 0.4) * (1 - clamp01((u - T_CLEAR) / 0.3)), L('還看不到', 'Still hidden'), 214, 106, COL.white, 24);
    /* 水位標示 */
    const aL = clamp01((u - W0) / 0.4) * (1 - fin(s, 2, W1 + 0.4, 0.4));
    T(c, aL, L('水位上升', 'Water rising'), 836, Math.min(ys, B.yb - 14), C_VIR, 22, 'left');
    /* 倒滿後：出射點的法線＋偏離法線 */
    const aN = fin(s, 2, W1 + 0.4, 0.4);
    if (!R.straight) {
      dash(c, V2(R.S.x, ys - 66), V2(R.S.x, ys + 56), C_NRM, aN * 0.9, 1, 2.5);
      T(c, aN, L('法線', 'Normal'), R.S.x + 10, ys - 80, COL.white, 22, 'left');
    }
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, T_CLEAR + 0.6, 0.4)), '慢慢倒水（硬幣沒有移動）', 'Pour in water slowly (the coin does not move)');
    top(c, fin(s, 2, T_CLEAR + 0.8, 0.4), '光在水面轉彎，越過碗緣進入眼睛', 'The light bends at the surface and clears the rim');
    rich(c, fin(s, 2, W1 + 1.2, 0.5), isEn()
      ? [['Water ', COL.white], ['(slow)', C_SLOW], [' → air ', COL.white], ['(fast)', C_FAST], [': light bends ', COL.white], ['away from the normal', C_OUT]]
      : [['光從水', COL.white], ['（慢）', C_SLOW], ['進入空氣', COL.white], ['（快）', C_FAST], ['，', COL.white], ['偏離法線', C_OUT], ['，繞過碗壁', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：視深變淺 ═══════════ */
  const VUP = V2(CP.x, YS_FULL);                                    /* 垂直射出的光在水面的點 */
  function step3(c, s) {
    const u = s.u, R = PF, I = IMG3;
    sceneA(c, 1, YS_FULL, u);
    const segs = pathSegs(R);
    beam(c, segs, 1e9, 1);
    pulses(c, segs, u, 1);
    eyeGlow(c, 0.7);
    dash(c, V2(R.S.x, YS_FULL - 66), V2(R.S.x, YS_FULL + 56), C_NRM, fin(s, 3, 0, 0.4) * 0.6, 1, 2.5);
    /* 眼睛以為光走直線：沿珊瑚光反向延長（淡青虛線），延長到虛像 */
    const ext = add(I, mul(unit(sub(I, R.S)), 26));
    dash(c, R.S, ext, C_VIR, fin(s, 3, 1.0, 0.3), ease(seg(u, 1.0, 2.6)), 3, [9, 6]);
    /* 第二條光：垂直水面射出，不偏折（它的反向延長線就是硬幣正上方那條直線） */
    const vSegs = [{ p0: CP, p1: VUP, col: C_IN, arrow: 0.28, lw: 3.5 }, { p0: VUP, p1: V2(CP.x, B.yr + 6), col: C_OUT, arrow: 0.55, fade: true, lw: 3.5 }];
    beam(c, vSegs, (u - 3.0) * 220, 1);
    pulses(c, vSegs, u - 4.2, 1);
    fitT(c, fin(s, 3, 4.0, 0.4), L('垂直射出不偏折', 'Straight up: no bend'), CP.x - 14, B.yr + 26, COL.white, 22, 230, 'right');
    /* 兩線交點＝虛像 */
    const aI = fin(s, 3, 4.8, 0.4);
    W5.glow(c, I.x, I.y, 30, C_VIR, 0.6 * aI);
    coin(c, I.x, I.y - COIN.h / 2, aI, true);
    T(c, fin(s, 3, 5.4, 0.4), L('實際位置', 'Real coin'), 648, CP.y - 4, COL.white, 22, 'right');
    /* 虛像標籤（碗外右上）＋引線 */
    const aT = fin(s, 3, 5.4, 0.4);
    dash(c, V2(746, 176), V2(I.x + 18, I.y - 8), C_VIR, aT * 0.8, 1, 2, [5, 5]);
    fitP(c, aT, L('虛像（看起來比較淺）', 'Virtual image (looks shallower)'), 948, 160, C_VIR, 24, 420, 'right');
    /* 右邊：從水面量下去的深度（看起來 vs 實際） */
    const aD = fin(s, 3, 7.0, 0.5), gx0 = inR(YS_FULL) + B.th + 6;
    dash(c, V2(gx0, YS_FULL), V2(918, YS_FULL), C_DIM, aD * 0.8, 1, 2, [6, 6]);
    T(c, aD, L('水面', 'Surface'), 918, YS_FULL - 18, C_DIM, 22, 'right');
    dash(c, V2(I.x + COIN.w / 2 + 6, I.y), V2(806, I.y), C_VIR, aD * 0.8, 1, 2, [6, 6]);
    dash(c, V2(inR(CP.y) + B.th + 6, CP.y), V2(918, CP.y), COL.white, aD * 0.6, 1, 2, [6, 6]);
    vArrow(c, 790, YS_FULL, I.y, C_VIR, aD);
    vArrow(c, 906, YS_FULL, CP.y, COL.white, aD);
    T(c, aD, L('看起來', 'Looks'), 802, (YS_FULL + I.y) / 2, C_VIR, 22, 'left');
    T(c, aD, L('實際', 'Real'), 894, (I.y + CP.y) / 2 + 8, COL.white, 22, 'right');
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, 4.6, 0.4)), '眼睛以為光走直線', 'The eye assumes light travels straight');
    top(c, fin(s, 3, 4.8, 0.4), '兩條光的反向延長線交在一點：虛像', 'The two traced-back lines meet: the virtual image');
    rich(c, fin(s, 3, 9.0, 0.5), isEn()
      ? [['The coin did not rise: the eye sees a ', COL.white], ['virtual image', C_VIR], [' that ', COL.white], ['looks shallower', C_VIR]]
      : [['硬幣沒有真的升高：眼睛看到的是', COL.white], ['虛像', C_VIR], ['，看起來', COL.white], ['比較淺', C_VIR]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 場景 B（第 4、5 步）：岸上的人、溪裡的魚 ═══════════ */
  const YW = 345, BX = 400, YBOT = 480;                             /* 水面（＝岸上地面）、岸邊、溪底 */
  const MB = figAt(350, YW, 160), EYE_B = MB.eye;
  function sceneB(c, a, u) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save();
      /* 溪水 */
      const g = c.createLinearGradient(0, YW, 0, YBOT);
      g.addColorStop(0, 'rgba(52,120,170,0.50)'); g.addColorStop(1, 'rgba(30,80,120,0.62)');
      c.fillStyle = g; c.fillRect(BX, YW, 960 - BX, YBOT - YW);
      c.strokeStyle = 'rgba(159,227,245,0.10)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const yy = YW + 26 + (YBOT - YW - 40) * (i + 0.5) / 6, xx = 720 + W5.hash(i * 3.1 + 2) * 150 + 10 * Math.sin(u * 0.8 + i);
        c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 22, yy - 5, xx + 44, yy); c.quadraticCurveTo(xx + 66, yy + 5, xx + 88, yy); c.stroke();
      }
      /* 溪底 */
      c.fillStyle = '#26392f'; c.fillRect(BX, YBOT, 960 - BX, 540 - YBOT);
      c.fillStyle = 'rgba(163,184,176,0.22)';
      for (let i = 0; i < 14; i++) { const xx = BX + 20 + W5.hash(i * 7.7) * (940 - BX), r = 5 + 7 * W5.hash(i * 2.3); c.beginPath(); c.ellipse(xx, YBOT + 3, r * 1.5, r * 0.7, 0, Math.PI, TAU); c.fill(); }
      c.restore();
    });
    /* 岸（地面＋石砌岸壁） */
    M3.ground(c, YW, { x0: 0, x1: BX, a });
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = '#3b5a4d'; c.fillRect(BX - 10, YW, 10, YBOT - YW);
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5;
      for (let y = YW + 22; y < YBOT; y += 22) { c.beginPath(); c.moveTo(BX - 10, y); c.lineTo(BX, y); c.stroke(); }
      /* 水面線 */
      c.strokeStyle = 'rgba(159,227,245,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(BX, YW); c.lineTo(960, YW); c.stroke();
      c.restore();
    });
  }
  /* 魚：中心 (x,y)、身長 Lf、dir＝-1 頭朝左；wag＝尾巴擺動（px）；ghost＝虛像畫法 */
  function fish(c, x, y, Lf, dir, a, wag, ghost) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.translate(x, y); c.scale(dir, 1);
      const body = () => {
        c.beginPath(); c.moveTo(Lf * 0.5, 0);
        c.bezierCurveTo(Lf * 0.35, -Lf * 0.22, -Lf * 0.1, -Lf * 0.22, -Lf * 0.32, -Lf * 0.03);
        c.lineTo(-Lf * 0.52, -Lf * 0.17 + wag); c.lineTo(-Lf * 0.45, wag); c.lineTo(-Lf * 0.52, Lf * 0.17 + wag);
        c.lineTo(-Lf * 0.32, Lf * 0.03);
        c.bezierCurveTo(-Lf * 0.1, Lf * 0.21, Lf * 0.35, Lf * 0.2, Lf * 0.5, 0); c.closePath();
      };
      if (ghost) {
        body(); c.fillStyle = W5.rgba(C_VIR, 0.2); c.fill();
        c.setLineDash([6, 5]); c.strokeStyle = C_VIR; c.lineWidth = 2.2; c.stroke();
        c.setLineDash([]); c.fillStyle = C_VIR; c.beginPath(); c.arc(Lf * 0.32, -Lf * 0.04, Lf * 0.035, 0, TAU); c.fill();
      } else {
        /* 背鰭 */
        c.fillStyle = '#8a78b8'; c.beginPath(); c.moveTo(Lf * 0.08, -Lf * 0.15); c.lineTo(-Lf * 0.1, -Lf * 0.25); c.lineTo(-Lf * 0.2, -Lf * 0.12); c.closePath(); c.fill();
        const g = c.createLinearGradient(0, -Lf * 0.2, 0, Lf * 0.2);
        g.addColorStop(0, '#b3a5dc'); g.addColorStop(0.55, '#e4dcf6'); g.addColorStop(1, '#c9bfe6');
        body(); c.fillStyle = g; c.fill(); c.strokeStyle = '#6d5ea0'; c.lineWidth = 1.5; c.stroke();
        /* 鰓、眼 */
        c.strokeStyle = 'rgba(109,94,160,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(Lf * 0.3, 0, Lf * 0.12, Math.PI * 0.7, Math.PI * 1.3); c.stroke();
        c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(Lf * 0.36, -Lf * 0.04, Lf * 0.045, 0, TAU); c.fill();
        c.fillStyle = '#1b2430'; c.beginPath(); c.arc(Lf * 0.37, -Lf * 0.04, Lf * 0.024, 0, TAU); c.fill();
      }
      c.restore();
    });
  }
  const FISH_L = 84;
  const fishEye = (x, y, dir) => V2(x + dir * FISH_L * 0.36, y - FISH_L * 0.04);

  /* ═══════════ 第 4 步：叉魚瞄下方 ═══════════ */
  const F4 = V2(650, 440);                                          /* 真的魚（光從魚身中心出發） */
  const R4 = solvePath(F4, EYE_B, YW, V_WATER, V_AIR), I4 = imageOf(R4);
  const SP = { L: 330, reach0: 200, root: V2(MB.left + 104 * MB.k, MB.top + 0.47 * MB.H) };  /* 叉子：長度、握在身前的位置 */
  const U_IMG = unit(sub(I4, SP.root)), U_FISH = unit(sub(F4, SP.root));
  const OVER4 = 12;                                                 /* 刺過虛像多 12 px */
  const MISS4 = Math.abs(cross(sub(F4, SP.root), U_IMG));           /* 瞄虛像時，叉子直線離魚中心的距離 */
  function spear(c, tip, u, a) {
    if (a <= 0.02) return;
    const rear = sub(tip, mul(u, SP.L)), n = V2(-u.y, u.x), base = sub(tip, mul(u, 26));
    M3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(13,32,26,0.85)'; c.lineWidth = 7; c.beginPath(); c.moveTo(rear.x, rear.y); c.lineTo(base.x, base.y); c.stroke();
      c.strokeStyle = '#c8a46a'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(rear.x, rear.y); c.lineTo(base.x, base.y); c.stroke();
      c.strokeStyle = '#dfe7ea'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(base.x + n.x * 8, base.y + n.y * 8); c.lineTo(base.x - n.x * 8, base.y - n.y * 8); c.stroke();
      [-7, 0, 7].forEach(o => {
        const p0 = add(base, mul(n, o)), p1 = add(add(tip, mul(n, o)), mul(u, o === 0 ? 0 : -4));
        c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
      });
      c.restore();
    });
  }
  /* 叉子的狀態：t＝第 4 步秒數 → { tip, u, a } */
  const TS = { show: 5.0, th1: [5.8, 6.4], back: [7.4, 8.4], th2: [9.0, 9.6] };
  function spearAt(u) {
    const ang = Math.atan2(U_IMG.y, U_IMG.x) + (Math.atan2(U_FISH.y, U_FISH.x) - Math.atan2(U_IMG.y, U_IMG.x)) * ease(seg(u, TS.back[0], TS.back[1]));
    const dir = V2(Math.cos(ang), Math.sin(ang));
    const g1 = len(sub(I4, SP.root)) - SP.reach0 + OVER4, g2 = len(sub(F4, SP.root)) - SP.reach0;
    const out1 = ease(seg(u, TS.th1[0], TS.th1[1])) * (1 - ease(seg(u, TS.back[0], TS.back[0] + 0.6)));
    const out2 = ease(seg(u, TS.th2[0], TS.th2[1]));
    const ext = u < TS.back[0] + 0.6 ? g1 * out1 : g2 * out2;
    return { tip: add(SP.root, mul(dir, SP.reach0 + ext)), u: dir };
  }
  function lightB(c, R, aBeam, D, uP, I, aExt, gExt) {
    const segs = [{ p0: R.A, p1: R.S, col: C_IN, arrow: 0.55 }, { p0: R.S, p1: R.B, col: C_OUT, arrow: 0.5 }];
    beam(c, segs, D, aBeam);
    pulses(c, segs, uP, aBeam);
    if (I) dash(c, R.S, add(I, mul(unit(sub(I, R.S)), 22)), C_VIR, aExt, gExt, 3, [9, 6]);
  }
  function step4(c, s) {
    const u = s.u, aS = fin(s, 4, 0, 0.6), wag = 3 * Math.sin(u * 5);
    sceneB(c, aS, u);
    fish(c, F4.x, F4.y, FISH_L, -1, aS, wag);
    /* 叉子畫在人後面（身體擋住握的那一段，看起來是拿在身前） */
    const SPs = spearAt(u), aSp = fin(s, 4, TS.show, 0.4);
    spear(c, SPs.tip, SPs.u, aSp);
    drawFig(c, MB, aS);
    /* 魚：斜光進眼睛＋垂直光 */
    lightB(c, R4, 1, (u - 0.8) * 240, u - 3.0, I4, fin(s, 4, 3.2, 0.3), ease(seg(u, 3.2, 4.2)));
    const VU = V2(F4.x, YW), vSegs = [{ p0: F4, p1: VU, col: C_IN, arrow: 0.5, lw: 3.5 }, { p0: VU, p1: V2(F4.x, 250), col: C_OUT, arrow: 0.55, fade: true, lw: 3.5 }];
    beam(c, vSegs, (u - 1.8) * 200, 1);
    pulses(c, vSegs, u - 3.0, 1);
    /* 虛像（魚看起來的位置） */
    const aI = fin(s, 4, 4.2, 0.4);
    W5.glow(c, I4.x, I4.y, 30, C_VIR, 0.5 * aI);
    fish(c, I4.x, I4.y, FISH_L, -1, aI, wag, true);
    P(c, aI, L('看到的魚（虛像）', 'Fish you see (image)'), I4.x + FISH_L * 0.52 + 12, I4.y - 4, C_VIR, 22, 'left');
    T(c, fin(s, 4, 4.6, 0.4), L('真的魚', 'Real fish'), F4.x + FISH_L * 0.52 + 12, F4.y + 8, COL.white, 22, 'left');
    /* 叉子 */
    const missA = fin(s, 4, TS.th1[1], 0.2) * (1 - fin(s, 4, TS.back[0], 0.3));
    xMark(c, add(SPs.tip, V2(16, -22)), 10, '#ffb08a', missA);
    /* 瞄下方：虛像 → 真的魚 */
    const aDn = fin(s, 4, TS.back[0] + 0.4, 0.4);
    const xDn = I4.x - FISH_L * 0.66;
    vArrow(c, xDn, I4.y - 6, F4.y + 4, COL.white, aDn);
    P(c, aDn, L('瞄下方', 'Aim below'), xDn - 14, F4.y + 6, COL.yellow, 24, 'right');
    const hitA = fin(s, 4, TS.th2[1], 0.2);
    if (hitA > 0.02) W5.glow(c, F4.x, F4.y, 40, C_FAST, 0.5 * hitA);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, TS.show, 0.4)), '溪裡的魚，看起來在哪裡？', 'Where does the fish seem to be?');
    top(c, fin(s, 4, TS.show + 0.2, 0.4) * (1 - fin(s, 4, TS.th1[1] + 0.2, 0.3)), '瞄準看到的魚……', 'Aim at the fish you see...');
    top(c, fin(s, 4, TS.th1[1] + 0.4, 0.3) * (1 - fin(s, 4, TS.back[1], 0.3)), '叉空了！看到的只是虛像', 'Missed! That was only the image');
    top(c, fin(s, 4, TS.back[1] + 0.2, 0.3) * (1 - fin(s, 4, TS.th2[1] + 0.2, 0.3)), '改瞄虛像的下方……', 'Now aim below the image...');
    top(c, fin(s, 4, TS.th2[1] + 0.4, 0.3), '叉中了！真的魚比看起來深', 'Got it! The real fish is deeper');
    rich(c, fin(s, 4, 10.6, 0.5) * (1 - fin(s, 4, 12.8, 0.4)), isEn()
      ? [['The fish ', COL.white], ['looks shallower', C_VIR], [' than it is: ', COL.white], ['aim below', COL.yellow]]
      : [['魚看起來', COL.white], ['比較淺', C_VIR], ['，叉魚要', COL.white], ['瞄下方', COL.yellow]], 480, BOT_Y, COL.yellow);
    fitT(c, fin(s, 4, 13.0, 0.5), L('溪水看起來淺，實際比較深，下水前要小心', 'Streams look shallower than they are: be careful before wading in'), 480, BOT_Y, '#ffd28a', 22, 900);
  }

  /* ═══════════ 第 5 步：魚看人 ═══════════ */
  const F5 = V2(533, 453), FE5 = fishEye(F5.x, F5.y, -1);           /* 魚身中心、魚眼 */
  const SRC5 = V2(MB.left + 100 * MB.k, MB.top + 8 * MB.k);         /* 人頭頂前緣（光從這裡出發） */
  const R5 = solvePath(SRC5, FE5, YW, V_AIR, V_WATER), I5 = imageOf(R5);
  const MAG5 = (YW - I5.y) / (YW - SRC5.y);                         /* 像高／實際高度 */
  const MB_IMG = (() => { const H = MB.H * MAG5, k = H / FIG.h; return figAt(I5.x - 100 * k, YW, H); })();
  function step5(c, s) {
    const u = s.u, wag = 3 * Math.sin(u * (u < 1.8 ? 12 : 5));
    sceneB(c, 1, u);
    /* 虛像（放大的瑪爾斯，畫在真人後面） */
    const aG = fin(s, 5, 6.4, 0.6);
    if (aG > 0.02) {
      drawFig(c, MB_IMG, aG * 0.38, false);
      M3.withA(c, aG, () => {
        c.save(); c.setLineDash([7, 5]); c.strokeStyle = C_VIR; c.lineWidth = 2.5;
        W5.rr(c, MB_IMG.left - 6, MB_IMG.top - 6, MB_IMG.w + 12, MB_IMG.H + 6, 10); c.stroke(); c.restore();
      });
    }
    drawFig(c, MB, 1);
    /* 魚從第 4 步的位置游過來 */
    const g = ease(seg(u, 0.2, 1.8)), fx = lerp(F4.x, F5.x, g), fy = lerp(F4.y, F5.y, g);
    fish(c, fx, fy, FISH_L, -1, 1, wag);
    /* 頭頂 → 水面 → 魚眼 */
    const a1 = fin(s, 5, 2.0, 0.3);
    lightB(c, R5, a1, (u - 2.0) * 220, u - 4.0, I5, fin(s, 5, 4.6, 0.3), ease(seg(u, 4.6, 6.0)));
    if (a1 > 0.02) W5.glow(c, FE5.x, FE5.y, 22, COL.coral, 0.6 * clamp01((u - 3.4) / 0.4));
    /* 法線＋偏向法線 */
    const aN = fin(s, 5, 3.4, 0.4);
    dash(c, V2(R5.S.x, YW - 70), V2(R5.S.x, YW + 80), C_NRM, aN * 0.9, 1, 2.5);
    T(c, aN, L('法線', 'Normal'), R5.S.x + 10, YW - 74, COL.white, 22, 'left');
    T(c, fin(s, 5, 3.8, 0.4), L('偏向法線', 'Toward the normal'), R5.S.x + 34, YW + 40, C_OUT, 22, 'left');
    /* 頭頂正上方的像點 */
    const aI = fin(s, 5, 6.0, 0.4);
    dash(c, SRC5, I5, C_DIM, aI * 0.7, 1, 2, [4, 5]);
    W5.glow(c, I5.x, I5.y, 24, C_VIR, 0.6 * aI);
    T(c, fin(s, 5, 7.0, 0.4), L('虛像', 'Virtual image'), MB_IMG.left - 14, MB_IMG.top + 30, C_VIR, 22, 'right');
    /* 變高：左邊比頭頂高度 */
    const aH = fin(s, 5, 8.2, 0.5), xg = MB_IMG.left - 170;
    dash(c, V2(MB.left - 4, MB.top), V2(xg - 10, MB.top), COL.white, aH * 0.6, 1, 2, [5, 5]);
    dash(c, V2(MB_IMG.left - 8, MB_IMG.top), V2(xg - 10, MB_IMG.top), C_VIR, aH * 0.8, 1, 2, [5, 5]);
    vArrow(c, xg, MB.top, MB_IMG.top, C_VIR, aH);
    T(c, aH, L('變高', 'Taller'), xg - 12, (MB.top + MB_IMG.top) / 2 + 4, C_VIR, 24, 'right');
    P(c, fin(s, 5, 9.4, 0.5), L('魚看你：變高', 'Fish sees you: taller'), 720, 220, COL.yellow, 28);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 6.2, 0.4)), '換魚看你：光從空氣進入水', 'Now the fish looks at you: light goes from air into water');
    top(c, fin(s, 5, 6.4, 0.4), '魚沿反向延長線看，看到的你在比較高的地方', 'Tracing the light back, the fish sees you higher up');
    rich(c, fin(s, 5, 10.8, 0.5), isEn()
      ? [['Air ', COL.white], ['(fast)', C_FAST], [' → water ', COL.white], ['(slow)', C_SLOW], [': toward the normal → you look ', COL.white], ['taller, bigger', C_VIR]]
      : [['光從空氣', COL.white], ['（快）', C_FAST], ['進入水', COL.white], ['（慢）', C_SLOW], ['偏向法線：魚看到的你', COL.white], ['變高、變大', C_VIR]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 檢查用（不影響畫面） ═══════════ */
  const r3 = v => +v.toFixed(3);
  const pathInfo = R => ({ S: { x: r3(R.S.x), y: r3(R.S.y) }, thFrom: r3(R.thA), thTo: r3(R.thB), snellErr: R.snellErr, dirErrDeg: R.dirErrDeg });
  window.OB2Coin = {
    refractDir, solvePath, imageOf, imagePair, meet, fit: FIT,
    geo: { EYE, RIM, CP, YS_FULL, F4, I4, F5, FE5, SRC5, I5, MAG5, MB_IMG, spearRoot: SP.root },
    check: () => {
      const depth = CP.y - YS_FULL, appDepth = IMG3.y - YS_FULL, pair = imagePair(CP, PF, 0.2);
      const errs = [];
      for (let f = 0.05; f <= 1.0001; f += 0.05) { const R = coinPath(ysOf(f)); if (!R.straight) errs.push({ snell: Math.abs(R.snellErr), dir: R.dirErrDeg }); }
      return {
        s1: { blockedBelowRimPx: r3(P1.rimGap), wallHit: { x: r3(P1.hit.x), y: r3(P1.hit.y) } },
        s2: { clearAboveRimPx: r3(-PF.rimGap), levelFracWhenSeen: r3(F_CLEAR), secondWhenSeen: r3(T_CLEAR), final: pathInfo(PF),
          maxSnellErrDuringPour: Math.max.apply(null, errs.map(e => e.snell)), maxDirErrDegDuringPour: Math.max.apply(null, errs.map(e => e.dir)) },
        s3: { image: { x: r3(IMG3.x), y: r3(IMG3.y) }, realDepth: r3(depth), apparentDepth: r3(appDepth), ratio: r3(appDepth / depth),
          ratioByTan: r3(Math.tan(PF.thA * DEG) / Math.tan(PF.thB * DEG)), nearVerticalLimit: V_WATER / V_AIR,
          inPlanePairImage: pair ? { x: r3(pair.x), y: r3(pair.y) } : null },
        s4: { path: pathInfo(R4), image: { x: r3(I4.x), y: r3(I4.y) }, realDepth: r3(F4.y - YW), apparentDepth: r3(I4.y - YW),
          spearLineMissPx: r3(MISS4), spearTipAfterMiss: (() => { const p = spearAt(TS.th1[1] + 0.3).tip; return { x: r3(p.x), y: r3(p.y), distToFish: r3(len(sub(p, F4))) }; })(),
          spearTipAfterHit: (() => { const p = spearAt(TS.th2[1] + 1).tip; return { x: r3(p.x), y: r3(p.y), distToFish: r3(len(sub(p, F4))) }; })() },
        s5: { path: pathInfo(R5), src: { x: r3(SRC5.x), y: r3(SRC5.y) }, image: { x: r3(I5.x), y: r3(I5.y) }, heightAbove: r3(YW - SRC5.y),
          imageHeightAbove: r3(YW - I5.y), mag: r3(MAG5), towardNormal: R5.thB < R5.thA, figImage: { left: r3(MB_IMG.left), top: r3(MB_IMG.top), H: r3(MB_IMG.H) } }
      };
    }
  };

  W5.register('ob2_coin', {
    canvas: 'cvs-ob2_coin',
    steps: STEPS,
    draw(c, s) {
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
