/* ==================================================================
   optics_basic_3_common_1216_v1.js ｜ 光學三「透鏡與視力矯正」共用繪圖與計算（window.OB3）
   給 optics_basic_3_{shape,convex,concave,hyper,myopia}_1216_v1.js 與 optics_basic_3_lab_*_1216_v1.js 用。
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ 本檔
   ------------------------------------------------------------------
   座標：畫布 960×540；主軸 y＝AY；光由左向右；物距 u＝LX − 物體 x；像在鏡後為正（v>0）、鏡前為負（v<0）。
   物理（全部由同一組公式算，畫面不手寫位置）：
     薄透鏡：1/v ＝ 1/f − 1/u（凸 f>0、凹 f<0）；m ＝ −v/u（m<0 倒立、m>0 正立）；實像 v>0、虛像 v<0。
     三條特殊光線（凸、凹通用）：①平行主軸 → 折射後過（凸）或像從（凹）後焦點 F′；②過透鏡中心 → 直進；
       ③朝前焦點 F 去 → 折射後平行主軸。三條在鏡後交會＝實像；鏡前反向延長線交會＝虛像。
     真實光線（第 1 分頁、動手做）：traceLens 在兩個球面上各用一次司乃耳定律（n＝1.5）；雙凸／雙凹 R1＝−R2＝R 時 f＝R/(2(n−1))＝R。
     眼睛：paraxial（近軸）光線傳遞，薄透鏡處 斜率 ← 斜率 − 高度/f；眼鏡與水晶體各是一片薄透鏡，
       視網膜是橢圓弧；清楚＝焦點落在視網膜上；模糊光斑半徑＝邊緣光線打在視網膜上離主軸的距離。
   顏色語意（沿用光學一、二）：入射光＝黃、折射光＝珊瑚、焦點 F＝青、實像＝綠（實線）、虛像＝粉紅（虛線）、法線／主軸＝灰白虛線。
   檢查用：OB3.check() 驗算薄透鏡公式、三條光線交點、traceLens 的焦距、眼睛矯正解。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const OB3 = window.OB3 = {};
  const L = M3.L;

  OB3.AY = 285;                       /* 主軸 */
  const AY = OB3.AY;
  OB3.C = { ray: COL.yellow, out: COL.coral, F: COL.teal, real: COL.green, virt: COL.pink, dim: COL.dim, white: COL.white,
            glass: 'rgba(120,200,255,0.20)', glassEdge: '#a8e3ff' };
  OB3.L = L;
  OB3.TOP_Y = 56; OB3.BOT_Y = 505;
  const C = OB3.C;

  /* ─────────── 薄透鏡公式 ─────────── */
  OB3.thin = function (u, f) {
    if (Math.abs(u - f) < 1e-6) return { inf: true, v: Infinity, m: Infinity, real: false, up: false };
    const v = u * f / (u - f), m = -v / u;
    return { inf: false, v, m, real: v > 0, up: m > 0 };
  };

  /* ─────────── 小工具 ─────────── */
  const V = (x, y) => ({ x, y });
  const hyp = (a, b) => Math.hypot(a, b);
  function strokePts(c, pts, frac, col, lw, dash, alpha) {
    if (frac <= 0.001) return;
    let tot = 0; for (let i = 1; i < pts.length; i++) tot += hyp(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    let need = tot * Math.min(1, frac);
    c.save(); if (alpha != null) c.globalAlpha *= alpha;
    c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []);
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length && need > 0; i++) {
      const dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y, d = hyp(dx, dy);
      if (d <= need) { c.lineTo(pts[i].x, pts[i].y); need -= d; }
      else { c.lineTo(pts[i - 1].x + dx * need / d, pts[i - 1].y + dy * need / d); need = 0; }
    }
    c.stroke(); c.restore();
  }
  OB3.strokePts = strokePts;
  function chev(c, a, b, t, col) {
    const x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t), ang = Math.atan2(b.y - a.y, b.x - a.x);
    c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
    c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, -5.5); c.lineTo(-5, 5.5); c.closePath(); c.fill(); c.restore();
  }
  OB3.chev = chev;
  OB3.top = (c, a, zh, en) => M3.P(c, a, L(zh, en), 480, OB3.TOP_Y, COL.white, 24);
  /* 底部結論（多色字塊）；segs＝[[字, 色], …] */
  OB3.rich = function (c, a, segs, x, y, border, size) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0), w = tw + 28, h = size + 16;
    x = Math.max(w / 2 + 6, Math.min(954 - w / 2, x)); const x0 = x - w / 2;
    W5.glow(c, x, y, 200, border || COL.white, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border || COL.white; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle'; let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  };
  OB3.isEn = () => L('zh', 'en') === 'en';

  /* ─────────── 主軸、焦點記號 ─────────── */
  OB3.axis = function (c, a, x0, x1) {
    M3.withA(c, a, () => { c.save(); c.strokeStyle = 'rgba(163,184,176,0.5)'; c.lineWidth = 1.8; c.setLineDash([10, 7]);
      c.beginPath(); c.moveTo(x0 == null ? 24 : x0, AY); c.lineTo(x1 == null ? 936 : x1, AY); c.stroke(); c.restore(); });
  };
  /* 焦點記號：f>0 凸（兩側各一個 F，另畫 2F）；f<0 凹（兩側各一個 F）；o.two＝畫 2F；o.names＝只標一個字（預設 F） */
  OB3.focusMarks = function (c, a, LX, f, o) {
    o = o || {}; const af = Math.abs(f);
    M3.withA(c, a, () => {
      const dots = [[LX - af, 'F'], [LX + af, 'F']]; if (o.two && f > 0) dots.push([LX - 2 * af, '2F'], [LX + 2 * af, '2F']);
      dots.forEach(d => {
        const two = d[1] === '2F';
        c.save(); c.fillStyle = two ? COL.white : C.F; c.beginPath(); c.arc(d[0], AY, two ? 5 : 6.5, 0, TAU); c.fill(); c.restore();
        W5.label(c, d[1], d[0], AY + 28, two ? COL.white : C.F, 22);
      });
    });
  };

  /* ─────────── 透鏡外形 ─────────── */
  /* 示意外形：kind＝'convex'｜'concave'；hl 半高；s 凸透鏡中心突出量／凹透鏡中心薄度；o.edge 凹透鏡邊緣厚 */
  OB3.lensShape = function (c, a, x, kind, hl, s, o) {
    o = o || {}; s = s == null ? 16 : s;
    M3.withA(c, a, () => {
      c.save(); c.beginPath();
      if (kind === 'convex') {
        c.moveTo(x, AY - hl); c.quadraticCurveTo(x - 2 * s, AY, x, AY + hl); c.quadraticCurveTo(x + 2 * s, AY, x, AY - hl);
      } else {
        const e = o.edge || 22, w = s;
        c.moveTo(x - e, AY - hl); c.lineTo(x + e, AY - hl); c.quadraticCurveTo(x + e - 2 * (e - w), AY, x + e, AY + hl);
        c.lineTo(x - e, AY + hl); c.quadraticCurveTo(x - e + 2 * (e - w), AY, x - e, AY - hl);
      }
      c.closePath();
      const g = c.createLinearGradient(x - 30, 0, x + 30, 0);
      g.addColorStop(0, 'rgba(150,215,255,0.34)'); g.addColorStop(0.5, 'rgba(120,200,255,0.16)'); g.addColorStop(1, 'rgba(150,215,255,0.34)');
      c.fillStyle = g; c.fill(); c.lineWidth = 3.2; c.strokeStyle = C.glassEdge; c.stroke(); c.restore();
    });
  };
  /* 依焦距畫透鏡：同一片透鏡只有一種度數，所以「厚薄跟著焦距走」——焦距越短（度數越強）凸透鏡越厚、凹透鏡邊緣越厚。
     lensByF：實驗用（hl＝104）；glassByF：眼鏡用（hl＝62，焦距 300～1000 px，度數＝1e5/|f| 度）。 */
  OB3.lensByF = function (c, a, x, f, hl) {
    const af = Math.abs(f);
    if (f > 0) OB3.lensShape(c, a, x, 'convex', hl || 104, Math.max(9, Math.min(30, 1800 / af)));
    else OB3.lensShape(c, a, x, 'concave', hl || 104, 6, { edge: Math.max(10, Math.min(20, 1000 / af + 4)) });
  };
  OB3.glassByF = function (c, a, x, f) {
    const deg = 1e5 / Math.abs(f);
    if (f > 0) OB3.lensShape(c, a, x, 'convex', 62, Math.max(4, Math.min(20, 3 + deg / 16)));
    else OB3.lensShape(c, a, x, 'concave', 62, 3, { edge: Math.max(8, Math.min(26, 7 + deg / 20)) });
  };
  /* 簡化畫法：中軸線＋兩端箭頭（凸向外、凹向內） */
  OB3.lensSymbol = function (c, a, x, kind, hl) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = C.glassEdge; c.fillStyle = C.glassEdge; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, AY - hl); c.lineTo(x, AY + hl); c.stroke();
      [-1, 1].forEach(sg => {
        const y = AY + sg * hl, d = kind === 'convex' ? sg : -sg;      /* 箭頭朝向（y 方向） */
        c.beginPath(); c.moveTo(x, y + d * 2); c.lineTo(x - 10, y - d * 14); c.lineTo(x + 10, y - d * 14); c.closePath(); c.fill();
        c.save(); c.translate(0, 0); c.restore();
      });
      c.restore();
    });
  };

  /* ─────────── 蠟燭（物或像）：底在主軸，h 為帶號高度（上為正）；col 有值＝只畫輪廓（像）；dash＝虛線 ─────────── */
  OB3.candle = function (c, a, x, h, o) {
    o = o || {}; const A = Math.abs(h);
    if (a <= 0.02 || A < 1.5) return;
    const k = A / 54, bw = Math.max(3, 7 * k), fw = Math.max(2.5, 6.5 * k), sgn = h >= 0 ? -1 : 1;
    const p = t => AY + sgn * A * t;                                    /* t：0 底 → 1 火焰尖 */
    M3.withA(c, a, () => {
      c.save();
      if (o.col) { c.strokeStyle = o.col; c.fillStyle = W5.rgba(o.col, 0.28); c.lineWidth = 3; c.setLineDash(o.dash ? [7, 5] : []); }
      /* 蠟身 */
      c.beginPath(); c.rect(x - bw, Math.min(p(0), p(0.6)), 2 * bw, Math.abs(p(0.6) - p(0)));
      if (o.col) { c.fill(); c.stroke(); } else { c.fillStyle = '#efe6d2'; c.fill(); c.strokeStyle = '#b9a98a'; c.lineWidth = 2; c.stroke(); }
      /* 火焰 */
      c.beginPath(); c.moveTo(x, p(1)); c.quadraticCurveTo(x + fw * 1.7, p(0.8), x, p(0.6)); c.quadraticCurveTo(x - fw * 1.7, p(0.8), x, p(1)); c.closePath();
      if (o.col) { c.fill(); c.stroke(); } else { c.fillStyle = '#ffb347'; c.fill(); c.strokeStyle = '#ff7a2e'; c.lineWidth = 2; c.stroke(); }
      c.restore();
      if (!o.col && !o.noGlow) W5.glow(c, x, p(0.82), 38 * Math.max(0.6, k), '#ffb347', 0.32);
    });
  };

  /* ─────────── 三條特殊光線 ─────────── */
  /* 回傳每條光線的幾何：{hit, dir}；沒有（打不到透鏡）回 null */
  function rayGeom(k, LX, f, xo, H, hl) {
    const Tp = V(xo, AY - H);
    let hit, dir;
    if (k === 1) {
      hit = V(LX, Tp.y); const Fp = V(LX + f, AY);
      const dx = f > 0 ? Fp.x - hit.x : hit.x - Fp.x, dy = f > 0 ? Fp.y - hit.y : hit.y - Fp.y, d = hyp(dx, dy); dir = V(dx / d, dy / d);
    } else if (k === 2) {
      hit = V(LX, AY); const dx = LX - Tp.x, dy = AY - Tp.y, d = hyp(dx, dy); dir = V(dx / d, dy / d);
    } else {
      const Fo = V(LX - f, AY); if (Math.abs(Fo.x - Tp.x) < 1e-6) return null;
      const yh = Tp.y + (LX - Tp.x) * (Fo.y - Tp.y) / (Fo.x - Tp.x);
      hit = V(LX, yh); dir = V(1, 0);
    }
    if (Math.abs(hit.y - AY) > hl) return null;
    return { hit, dir, T: Tp };
  }
  OB3.rayGeom = rayGeom;
  /* o：{LX, f, xo, H(物高，上為正), a, gr:[g1,g2,g3]（各光線畫了幾成 0..1，預設全部）, which:[1,2,3], hl, xr, ext（虛像反向延長線 0..1）, hideBeyond} */
  OB3.principal = function (c, o) {
    const LX = o.LX, f = o.f, xo = o.xo, H = o.H, hl = o.hl || 160, xr = o.xr || 936, a = o.a == null ? 1 : o.a;
    const which = o.which || [1, 2, 3], im = OB3.thin(LX - xo, f);
    const tip = im.inf ? null : V(LX + im.v, AY - im.m * H);
    c.save(); c.beginPath(); c.rect(18, 92, 924, 362); c.clip();
    which.forEach((k, i) => {
      const g = o.gr ? o.gr[i] : 1; if (g <= 0.001) return;
      const R = rayGeom(k, LX, f, xo, H, hl); if (!R) return;
      const t = (xr - R.hit.x) / R.dir.x, end = V(xr, R.hit.y + R.dir.y * t);
      const pts = [R.T, R.hit, end];
      M3.withA(c, a, () => {
        strokePts(c, [R.T, R.hit], clamp01(g * 2), C.ray, 3.2);
        if (g > 0.5) strokePts(c, [R.hit, end], clamp01((g - 0.5) * 2), C.out, 3.2);
        if (g > 0.3) chev(c, R.T, R.hit, 0.55, C.ray);
        if (g > 0.8) chev(c, R.hit, end, (R.dir.x > 0.2 ? 0.16 : 0.1), C.out);
        if (im.v < 0 && tip && (o.ext == null ? 1 : o.ext) > 0.01) strokePts(c, [R.hit, tip], clamp01(o.ext == null ? 1 : o.ext), W5.rgba(C.out, 0.75), 2.4, [7, 6]);
      });
      void pts;
    });
    c.restore();
    return { im, tip };
  };

  /* ─────────── 真實光線追蹤（兩個球面各折射一次） ─────────── */
  /* lens：{xc, R1, R2, t（中心厚度）, n}；R1>0 左面向左鼓、R1<0 向右凹；R2<0 右面向右鼓、R2>0 向左凹 */
  OB3.mkLens = function (xc, R1, R2, t, n) { return { xc, R1, R2, t: t == null ? 8 : t, n: n || 1.5 }; };
  const sgn = v => (v < 0 ? -1 : 1);
  OB3.surfX = function (lens, side, h) {            /* 球面在高度 h（離主軸）的 x */
    const R = side === 1 ? lens.R1 : lens.R2, xv = side === 1 ? lens.xc - lens.t / 2 : lens.xc + lens.t / 2, cx = xv + R;
    return cx - sgn(R) * Math.sqrt(Math.max(0, R * R - h * h));
  };
  function hitSphere(P, d, cx, R, arcSign) {
    const ox = P.x - cx, oy = P.y - AY, b = ox * d.x + oy * d.y, c2 = ox * ox + oy * oy - R * R, disc = b * b - c2;
    if (disc < 0) return null;
    const s = Math.sqrt(disc), ts = [-b - s, -b + s].filter(t => t > 1e-6).sort((p, q) => p - q);
    for (const t of ts) { const px = P.x + d.x * t; if ((px - cx) * arcSign > 0) return { t, p: V(px, P.y + d.y * t), n: V((px - cx) / R, (P.y + d.y * t - AY) / R) }; }
    return null;
  }
  function refr(d, nrm, eta) {
    let nx = nrm.x, ny = nrm.y, ci = -(nx * d.x + ny * d.y);
    if (ci < 0) { nx = -nx; ny = -ny; ci = -ci; }
    const k = 1 - eta * eta * (1 - ci * ci); if (k < 0) return null;
    const q = eta * ci - Math.sqrt(k); return V(eta * d.x + q * nx, eta * d.y + q * ny);
  }
  /* 從點 P0 朝 d0（單位向量）射進透鏡；回傳 { pts:[P0, 入面, 出面], dir:出射方向 } 或 null（沒打到／全反射） */
  OB3.traceLens = function (lens, P0, d0) {
    const x1 = lens.xc - lens.t / 2, x2 = lens.xc + lens.t / 2, c1 = x1 + lens.R1, c2 = x2 + lens.R2;
    const h1 = hitSphere(P0, d0, c1, Math.abs(lens.R1), -sgn(lens.R1)); if (!h1) return null;
    const d1 = refr(d0, h1.n, 1 / lens.n); if (!d1) return null;
    const h2 = hitSphere(h1.p, d1, c2, Math.abs(lens.R2), -sgn(lens.R2)); if (!h2) return null;
    const d2 = refr(d1, h2.n, lens.n); if (!d2) return null;
    return { pts: [P0, h1.p, h2.p], dir: d2 };
  };
  /* 近軸焦距（從透鏡中心量；凸正、凹負）：用貼近主軸的真實光線量出來，畫焦點記號用 */
  OB3.lensF = function (lens) {
    const t = OB3.traceLens(lens, V(lens.xc - 400, AY - 2), V(1, 0)); if (!t) return Infinity;
    const sl = t.dir.y / t.dir.x, xf = t.pts[2].x + (AY - t.pts[2].y) / sl; return xf - lens.xc;
  };
  /* 離主軸 h 的那條光線的交點（從透鏡中心量）：球面像差讓邊緣光線交得比近軸早；畫焦點記號時取中等高度，畫面看起來最像「交在一點」 */
  OB3.lensFAt = function (lens, h) {
    const t = OB3.traceLens(lens, V(lens.xc - 400, AY - h), V(1, 0)); if (!t) return Infinity;
    const sl = t.dir.y / t.dir.x; return t.pts[2].x + (AY - t.pts[2].y) / sl - lens.xc;
  };
  /* 玻璃外形（用兩個真正的球面取樣） */
  OB3.lensGlass = function (c, a, lens, hl, o) {
    o = o || {};
    M3.withA(c, a, () => {
      c.save(); c.beginPath();
      for (let h = -hl; h <= hl + 0.01; h += 4) { const x = OB3.surfX(lens, 1, h), y = AY + h; if (h === -hl) c.moveTo(x, y); else c.lineTo(x, y); }
      for (let h = hl; h >= -hl - 0.01; h -= 4) c.lineTo(OB3.surfX(lens, 2, h), AY + h);
      c.closePath();
      const g = c.createLinearGradient(lens.xc - 34, 0, lens.xc + 34, 0);
      g.addColorStop(0, 'rgba(150,215,255,0.36)'); g.addColorStop(0.5, 'rgba(120,200,255,0.15)'); g.addColorStop(1, 'rgba(150,215,255,0.36)');
      c.fillStyle = g; c.fill(); c.lineWidth = o.lw || 3.2; c.strokeStyle = C.glassEdge; c.stroke(); c.restore();
    });
  };

  /* ─────────── 眼睛 ─────────── */
  /* 眼睛幾何：水晶體在 x＝EX，視網膜頂點在 EX＋Len；眼球是橢圓（垂直半徑 RV、水平半徑隨眼軸長度變） */
  const RV = 124;
  OB3.eyeGeom = function (EX, Len) {
    const rh = (Len + 46) / 2; return { EX, Len, cx: EX - 46 + rh, cy: AY, rh, rv: RV };
  };
  OB3.retinaX = (E, y) => E.cx + E.rh * Math.sqrt(Math.max(0, 1 - ((y - AY) / E.rv) ** 2));
  /* 光線 {x,y,s}（s＝斜率 dy/dx）依序穿過薄透鏡 elems:[{x,f}]，最後打到視網膜。回傳 { pts, hit, xf } */
  OB3.eyeRay = function (E, ray, elems) {
    let x = ray.x, y = ray.y, s = ray.s; const pts = [V(x, y)];
    elems.slice().sort((p, q) => p.x - q.x).forEach(e => {
      if (e.x <= x + 1e-9) return;
      y += s * (e.x - x); x = e.x; pts.push(V(x, y)); s = s - (y - AY) / e.f;
    });
    /* 與橢圓的交點（取右邊那個） */
    const A = (1 / E.rh ** 2) + (s * s) / E.rv ** 2, x0 = x - E.cx, y0 = y - AY;
    const B = 2 * (x0 / E.rh ** 2 + (s * y0) / E.rv ** 2), Cc = x0 * x0 / E.rh ** 2 + y0 * y0 / E.rv ** 2 - 1, disc = B * B - 4 * A * Cc;
    let hit; if (disc >= 0) { const dx = (-B + Math.sqrt(disc)) / (2 * A); hit = V(x + dx, y + s * dx); } else hit = V(x + 200, y + s * 200);
    pts.push(hit);
    const xf = Math.abs(s) > 1e-9 ? x + (AY - y) / s : Infinity;
    return { pts, hit, xf, s };
  };
  /* 平行光（遠處）或點光源（近處）打出一束光，回傳 { rays, xf（主軸交點）, blur（視網膜光斑半徑）} */
  OB3.eyeBundle = function (E, src, elems, heights) {
    const hs = heights || [-36, -18, 0, 18, 36], rays = [];
    hs.forEach(h => {
      let r;
      if (src.par) r = OB3.eyeRay(E, { x: src.x0, y: AY + h, s: 0 }, elems);
      else r = OB3.eyeRay(E, { x: src.x, y: AY, s: h / 100 * 0.18 }, elems);
      rays.push(r);
    });
    const xf = (() => { const r = rays.reduce((p, q) => (Math.abs(q.pts[0].y - AY) > Math.abs(p.pts[0].y - AY) ? q : p)); return r.xf; })();
    const blur = Math.max.apply(null, rays.map(r => Math.abs(r.hit.y - AY)));
    return { rays, xf, blur };
  };
  /* 解矯正鏡片的焦距（用二分法）：使光束的主軸交點落在視網膜上；glassX＝鏡片 x；回傳 f（凸正、凹負），|P|<1e-6 回 Infinity */
  OB3.solveGlass = function (E, src, fe, glassX) {
    const target = E.EX + E.Len;
    const xfOf = P => { const el = [{ x: E.EX, f: fe }]; if (Math.abs(P) > 1e-9) el.push({ x: glassX, f: 1 / P });
      return OB3.eyeBundle(E, src, el, [30]).xf; };
    let lo = -0.004, hi = 0.02;   /* 凹透鏡太強（P<-0.0045）時焦點會跑到無限遠再折回來，不是單調，所以下限取 -0.004 */
    /* 光焦度 P 越大（越凸）交點越靠前（x 越小）：xf 隨 P 遞減 */
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (xfOf(mid) > target) lo = mid; else hi = mid; }
    const P = (lo + hi) / 2; return Math.abs(P) < 1e-6 ? Infinity : 1 / P;
  };
  /* 畫眼球本體（不含光線）：o：{a, lensS（水晶體厚薄量）、label（標註 0..1）} */
  OB3.drawEye = function (c, E, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a;
    M3.withA(c, a, () => {
      c.save();
      c.beginPath(); c.ellipse(E.cx, E.cy, E.rh, E.rv, 0, 0, TAU);
      const g = c.createRadialGradient(E.cx, E.cy, 10, E.cx, E.cy, E.rh); g.addColorStop(0, 'rgba(120,200,255,0.10)'); g.addColorStop(1, 'rgba(120,200,255,0.04)');
      c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#d9cfc0'; c.stroke();
      /* 視網膜：右側弧 */
      c.beginPath(); c.ellipse(E.cx, E.cy, E.rh - 2, E.rv - 2, 0, -0.95, 0.95); c.lineWidth = 9; c.strokeStyle = '#ff6b8a'; c.lineCap = 'round'; c.stroke();
      /* 角膜（前凸） */
      c.beginPath(); c.moveTo(E.EX - 46, AY - 52); c.quadraticCurveTo(E.EX - 74, AY, E.EX - 46, AY + 52);
      c.lineWidth = 4; c.strokeStyle = 'rgba(168,227,255,0.8)'; c.stroke();
      /* 虹膜（瞳孔留空） */
      c.lineWidth = 8; c.strokeStyle = '#a4733c'; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(E.EX - 12, AY - 104); c.lineTo(E.EX - 12, AY - 38); c.moveTo(E.EX - 12, AY + 38); c.lineTo(E.EX - 12, AY + 104); c.stroke();
      c.restore();
      /* 水晶體：凸透鏡外形，厚薄 lensS */
      OB3.lensShape(c, 1, E.EX, 'convex', 40, o.lensS == null ? 11 : o.lensS);
    });
    if (o.label) {
      M3.T(c, o.label, L('水晶體', 'Lens'), E.EX + 4, AY - 126, C.glassEdge, 22);
      M3.T(c, o.label, L('視網膜', 'Retina'), E.cx + E.rh + 8, AY - 96, '#ff6b8a', 22, 'left');
    }
  };
  /* 視網膜上的光斑（放大小圖）：blur＝光斑半徑 px；sharp＝清楚閾值 */
  OB3.spot = function (c, a, x, y, R, blur, o) {
    o = o || {};
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = '#ff6b8a'; c.stroke();
      c.beginPath(); c.arc(x, y, R - 3, 0, TAU); c.clip();
      const r = Math.max(5, Math.min(R - 6, blur * 1.5)), sharp = blur < 2.5;
      const gr = c.createRadialGradient(x, y, 0, x, y, r);
      if (sharp) { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,224,102,0.95)'); gr.addColorStop(1, 'rgba(255,224,102,0)'); }
      else { gr.addColorStop(0, 'rgba(255,224,102,0.55)'); gr.addColorStop(0.7, 'rgba(255,224,102,0.30)'); gr.addColorStop(1, 'rgba(255,224,102,0)'); }
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.restore();
    });
  };


  /* ─────────── 眼睛場景（遠視、近視兩個分頁共用） ─────────── */
  OB3.lensS = fe => Math.max(6, Math.min(22, 11 * 210 / fe));          /* 水晶體越強（焦距越短）畫得越厚 */
  /* o：{ E, src（{par:true,x0} 或 {x}）, fe, glass:{x,f,a}|null, a, g（光線畫了幾成 0..1）, spotA, spotXY, labelA, focusA, tag }
     回傳 { xf, blur, rays } */
  /* glass.a（0..1）＝眼鏡「戴上」的程度：同一片眼鏡度數固定（f 不隨 a 改變），a 只決定鏡片的透明度，
     並讓「沒戴」與「戴上」兩組光線交叉淡化；光點的模糊程度也在兩者之間內插。 */
  OB3.eyeScene = function (c, o) {
    const E = o.E, a = o.a == null ? 1 : o.a, ga = o.glass ? Math.max(0, Math.min(1, o.glass.a)) : 0;
    const hasG = o.glass && ga > 0.02 && Math.abs(o.glass.f) < 1e9;
    const B0 = OB3.eyeBundle(E, o.src, [{ x: E.EX, f: o.fe }]);
    const B1 = hasG ? OB3.eyeBundle(E, o.src, [{ x: E.EX, f: o.fe }, { x: o.glass.x, f: o.glass.f }]) : B0;
    const g = o.g == null ? 1 : o.g;
    OB3.drawEye(c, E, { a, lensS: OB3.lensS(o.fe), label: o.labelA });
    if (hasG) OB3.glassByF(c, ga, o.glass.x, o.glass.f);
    const rays = (B, withG, al) => {
      if (al < 0.02) return;
      c.save(); c.beginPath(); c.rect(14, 90, 932, 366); c.clip();
      M3.withA(c, a * al, () => {
        B.rays.forEach(r => {
          const pts = r.pts, split = (withG && pts.length >= 4) ? 2 : 1;        /* 第一個透鏡之前＝黃；之後＝珊瑚 */
          const first = pts.slice(0, split + 1), rest = pts.slice(split);
          const len = q => q.reduce((s2, p, i) => s2 + (i ? hyp(p.x - q[i - 1].x, p.y - q[i - 1].y) : 0), 0);
          const L1 = len(first), L2 = len(rest), need = g * (L1 + L2);
          strokePts(c, first, Math.min(1, need / Math.max(1, L1)), C.ray, 2.8);
          if (need > L1) strokePts(c, rest, Math.min(1, (need - L1) / Math.max(1, L2)), C.out, 2.8);
          if (r.xf > r.hit.x + 6 && r.xf < 1200 && g > 0.98) strokePts(c, [r.hit, { x: r.xf, y: AY }], 1, W5.rgba(C.out, 0.6), 2, [6, 6]);
        });
      });
      c.restore();
    };
    rays(B0, false, hasG ? 1 - ga : 1); rays(B1, true, hasG ? ga : 0);
    const fa = o.focusA == null ? 1 : o.focusA;
    [[B0, hasG ? 1 - ga : 1], [B1, hasG ? ga : 0]].forEach(([B, al]) => {
      if (fa * al > 0.02 && B.xf > 0 && B.xf < 930) M3.withA(c, fa * al, () => {
        c.save(); c.fillStyle = C.F; c.beginPath(); c.arc(B.xf, AY, 6, 0, TAU); c.fill(); c.restore();
        W5.glow(c, B.xf, AY, 28, C.F, 0.5);
      });
    });
    const blur = hasG ? B0.blur * (1 - ga) + B1.blur * ga : B0.blur, B = hasG && ga >= 0.5 ? B1 : B0;
    if ((o.spotA == null ? 1 : o.spotA) > 0.02) {
      const sp = o.spotXY || { x: 872, y: 408 }, clear = blur < 2.5, sa = o.spotA == null ? 1 : o.spotA;
      OB3.spot(c, sa, sp.x, sp.y, 52, blur);
      M3.T(c, sa, L('視網膜上的光點', 'Spot on retina'), sp.x, sp.y - 70, COL.dim, 22);
      M3.P(c, sa, clear ? L('清楚', 'Sharp') : L('模糊', 'Blurry'), sp.x, sp.y + 78, clear ? C.real : COL.coral, 24);
    }
    return Object.assign({}, B, { blur });
  };

  /* ─────────── 驗算（OB3.check） ─────────── */
  OB3.check = function () {
    const out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const near = (p, q, e) => Math.abs(p - q) <= (e || 1e-6);
    try {
      /* 1 薄透鏡公式與三條光線交點 */
      let worst = 0;
      [[240, 80], [150, 80], [110, 80], [40, 80], [200, -80], [90, -80], [30, -80]].forEach(([u, f]) => {
        const LX = 420, H = 40, xo = LX - u, im = OB3.thin(u, f), tip = V(LX + im.v, AY - im.m * H);
        [1, 2, 3].forEach(k => {
          const R = rayGeom(k, LX, f, xo, H, 400); if (!R) return;
          /* 光線（含反向延長）上的點到像尖端的距離 */
          const t = (tip.x - R.hit.x) / R.dir.x, py = R.hit.y + R.dir.y * t; worst = Math.max(worst, Math.abs(py - tip.y));
        });
      });
      ok('三條特殊光線（含反向延長線）交在薄透鏡公式的像點（誤差 < 1e-6 px）', worst < 1e-6, worst);
      ok('u＝2f 倒立相等實像 v＝2f', near(OB3.thin(160, 80).v, 160) && near(OB3.thin(160, 80).m, -1));
      ok('u<f 凸透鏡：正立放大虛像', (() => { const t = OB3.thin(40, 80); return !t.real && t.up && t.m > 1; })());
      ok('凹透鏡任何物距：正立縮小虛像', [10, 60, 200, 500].every(u => { const t = OB3.thin(u, -80); return !t.real && t.up && t.m < 1 && t.m > 0; }));
      /* 2 traceLens：近軸光線的焦點≈ f＝R */
      const R = 260, lens = OB3.mkLens(330, R, -R, 24, 1.5);   /* 中心厚度要大於邊緣處兩個球面的下陷量，否則邊緣厚度變負 */
      const tr = OB3.traceLens(lens, V(100, AY - 6), V(1, 0)), x0 = tr.pts[2].x, s = tr.dir.y / tr.dir.x, xf = x0 + (AY - tr.pts[2].y) / s;
      ok('雙凸 R＝260：焦距約 260 px（厚透鏡略長，< 12 px），lensF 與手算一致', Math.abs(xf - 330 - 260) < 12 && Math.abs(OB3.lensF(lens) - (xf - 330)) < 1.5, [xf - 330, OB3.lensF(lens)]);
      const lc = OB3.mkLens(330, -R, R, 8, 1.5), tc = OB3.traceLens(lc, V(100, AY - 6), V(1, 0)), sc = tc.dir.y / tc.dir.x, xc = tc.pts[2].x + (AY - tc.pts[2].y) / sc;
      ok('雙凹：反向延長線交在透鏡前約 260 px', Math.abs(330 - xc - 260) < 3, 330 - xc);
      ok('平行光過凸透鏡越靠邊緣偏折越多（球面）', (() => { const a1 = OB3.traceLens(lens, V(100, AY - 20), V(1, 0)), a2 = OB3.traceLens(lens, V(100, AY - 60), V(1, 0)); return a2.dir.y / a2.dir.x > a1.dir.y / a1.dir.x; })());
      /* 3 眼睛 */
      const E = OB3.eyeGeom(560, 210), par = { par: true, x0: 120 };
      const norm = OB3.eyeBundle(E, par, [{ x: E.EX, f: 210 }]);
      ok('正常眼看遠：焦點落在視網膜上（光斑 < 2 px）', Math.abs(norm.xf - (E.EX + 210)) < 1 && norm.blur < 2, [norm.xf, norm.blur]);
      const my = OB3.eyeBundle(E, par, [{ x: E.EX, f: 140 }]);
      ok('近視（水晶體太強）：焦點在視網膜前方、光斑變大', my.xf < E.EX + 210 - 20 && my.blur > 8, [my.xf, my.blur]);
      const fg = OB3.solveGlass(E, par, 140, E.EX - 80), fixed = OB3.eyeBundle(E, par, [{ x: E.EX, f: 140 }, { x: E.EX - 80, f: fg }]);
      ok('近視：解出凹透鏡（f<0），戴上後焦點回到視網膜（< 1 px）', fg < 0 && Math.abs(fixed.xf - (E.EX + 210)) < 1, [fg, fixed.xf]);
      const hy = OB3.eyeBundle(E, par, [{ x: E.EX, f: 300 }]);
      ok('遠視（水晶體太弱）：焦點在視網膜後方', hy.xf > E.EX + 210 + 20, hy.xf);
      const fg2 = OB3.solveGlass(E, par, 300, E.EX - 80), fixed2 = OB3.eyeBundle(E, par, [{ x: E.EX, f: 300 }, { x: E.EX - 80, f: fg2 }]);
      ok('遠視：解出凸透鏡（f>0），戴上後焦點回到視網膜（< 1 px）', fg2 > 0 && Math.abs(fixed2.xf - (E.EX + 210)) < 1, [fg2, fixed2.xf]);
    } catch (e) { ok('例外', false, e && e.message); }
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  };
})();
