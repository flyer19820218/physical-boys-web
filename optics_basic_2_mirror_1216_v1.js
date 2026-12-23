/* ==================================================================
   optics_basic_2_mirror_1216_v1.js ｜ 光學二 分頁 1「凹凸面鏡」
   5 步：1 兩種曲面鏡　2 凸面鏡發散與成像　3 凹面鏡會聚　4 凹鏡成像　5 生活應用
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→（有載入才用）AnimBar → 本檔
   註冊：W5.register('ob2_mirror', { canvas:'cvs-ob2_mirror', ... })；步驟鈕 btn-ob2_mirror-1～5
   ------------------------------------------------------------------
   側視圖：主軸水平（第 5 步太陽能鍋是鏡面朝上、山路鏡是俯視圖），光從反光面那一側射來。
   物理模型（精確，不目測、不手繪角度）：
     曲面鏡＝一段圓弧，圓心 C、半徑 R、頂點 V；口徑 half（頂點上下各 half px）。
       凹面鏡：C 在反光面那一側；凸面鏡：C 在鏡子後面。
     每一條光線都先「解光線與圓的交點」求入射點 P，再取該點法線 n＝沿半徑方向（C 與 P 的連線），
       反射方向一律用 r＝d − 2(d·n)n 算（d＝入射方向單位向量）；入射角、反射角用 acos(內積) 算。
     焦點 F：程式只拿 R/2 當「標記位置」；光線本身不瞄準 F，而是照上式反射後自己通過 F 附近。
       為了讓光真的聚在一點，口徑取小（近軸：h/R ≤ 0.24），各光線與 F 的偏差 ≤ 約 5 px（見 OB2Mirror.check()）。
     第 2 步後半（凸鏡成像）：三條主要光線（① 平行主軸、② 射向曲率中心 C、③ 射到鏡心 V）都用上式反射；
       像＝第 1、3 條反射光「反向延長線」的交點（鏡後、F 與鏡面之間），第 2 條離該點的距離、倍率列在 check().s2img；
       物體由遠移到近，光線與像每一格重新計算：凸面鏡恆為正立、縮小的虛像。
     第 4 步成像：三條主要光線（平行主軸→過 F、過 F→平行主軸、射到鏡心 V→對稱反射）也都用上式反射；
       像的位置＝第 1、3 條反射光（或其反向延長線）的交點，第 2 條光線與該點的距離列在 check() 裡。
       物體從 F 外滑到 F 內，像由交點算出：F 外倒立實像、F 內正立放大虛像。
     第 5 步：山路鏡的視野扇形＝從駕駛眼睛射到鏡面各點的光線，用同一個反射公式算出反射方向，
       凸面鏡（法線向外散開）與同寬的平面鏡（法線都相同）比較；太陽能鍋、化妝鏡也用同一套函式。
   顏色語意（沿用 optics_basic_1_reflect）：入射光＝黃 #ffe066、反射光＝珊瑚 #ff8040、法線＝白色虛線、
     入射角＝青 #4dd2ff、反射角＝綠 #33cc99；反向延長線與虛像＝淡青虛線 #9fe3f5（並寫「虛像」）、
     虛焦點＝淡青空心圈；實像＝實線（淡珊瑚 #ffb08a）；物體＝白色實線箭頭；焦點 F＝黃色發光圈＋「F」。
   不畫手、不畫火柴人：第 5 步化妝鏡的人＝瑪爾斯全身側視圖 assets/characters/march/full_right_web_1216_v1.png，
     腳底貼地；鏡中虛像＝同一張圖的頭部，左右翻轉、依交點算出的倍率放大、半透明＋淡青虛線框。
   檢查用：window.OB2Mirror 匯出 reflect、各步的鏡子、焦點位置、成像交點與誤差（check()）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 時間 ── */
  const STEPS = [11, 24, 14, 15, 15];                 /* 第 2 步含「凸鏡成像」後半，延長為 24 秒 */
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;
  const C_VIR = '#9fe3f5', C_REAL = '#ffb08a', C_OBJ = COL.white;

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;

  /* ═══════════ 向量 ═══════════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));                      /* r＝d − 2(d·n)n */
  const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / DEG;
  /* 兩條直線 P1+s·r1、P2+t·r2 的交點 */
  function meet(P1, r1, P2, r2) {
    const den = cross(r1, r2); if (Math.abs(den) < 1e-9) return null;
    const s = cross(sub(P2, P1), r2) / den;
    return add(P1, mul(r1, s));
  }
  /* 點到直線（P + s·r）的距離 */
  const distLine = (Q, Pp, r) => Math.abs(cross(sub(Q, Pp), unit(r)));

  /* ═══════════ 曲面鏡（圓弧） ═══════════
     type 'concave'|'convex'；V 頂點；f 反光面朝向（從鏡面指向光來的那一側，單位向量）；R 半徑；half 口徑半寬 */
  function mirrorDef(type, V, f, R, half) {
    const cc = type === 'concave';
    const C = cc ? add(V, mul(f, R)) : sub(V, mul(f, R));
    return { type, V, f, R, half, C, t: V2(-f.y, f.x), F: add(V, mul(f, cc ? R / 2 : -R / 2)) };
  }
  /* 鏡面上側向位移 s（−half..half）的那一點 */
  function arcPt(M, s) {
    const ph = Math.asin(s / M.R), k = M.type === 'concave' ? -1 : 1;
    return add(M.C, add(mul(M.f, k * M.R * Math.cos(ph)), mul(M.t, M.R * Math.sin(ph))));
  }
  /* 入射點的法線（指向反光面那一側）＝沿半徑方向 */
  const normalAt = (M, Pp) => (M.type === 'concave' ? unit(sub(M.C, Pp)) : unit(sub(Pp, M.C)));
  /* 光線 O + t·d 打到鏡面的點（解與圓的交點，只取落在這段鏡面上的那一個） */
  function hitMirror(M, O, d) {
    const oc = sub(O, M.C), b = dot(oc, d), cq = dot(oc, oc) - M.R * M.R, disc = b * b - cq;
    if (disc < 0) return null;
    const sq = Math.sqrt(disc), ts = [-b - sq, -b + sq].filter(t => t > 1e-6).sort((p, q) => p - q);
    for (const t of ts) {
      const Pp = add(O, mul(d, t)), w = sub(Pp, M.C);
      const front = M.type === 'concave' ? dot(w, M.f) < 0 : dot(w, M.f) > 0;
      if (front && Math.abs(dot(w, M.t)) <= M.half + 0.5) return Pp;
    }
    return null;
  }
  /* 一次反射：從 O 沿 d 射向鏡面 → { O, d, P, n, r, ai, ar } */
  function bounce(M, O, d) {
    d = unit(d);
    const Pp = hitMirror(M, O, d); if (!Pp) return null;
    const n = normalAt(M, Pp), r = reflect(d, n);
    return { O, d, P: Pp, n, r, ai: angDeg(mul(d, -1), n), ar: angDeg(r, n) };
  }
  /* 平行主軸射來（側向位移 s）：起點在鏡前 back px */
  function parallelRay(M, s, back) {
    const O = add(add(M.V, mul(M.t, s)), mul(M.f, back));
    return bounce(M, O, mul(M.f, -1));
  }

  /* ═══════════ 畫法 ═══════════ */
  /* 曲面鏡：亮弧＝反光面；背後一條斜線帶＝不反光的背面 */
  function drawMirror(c, M, a, lw) {
    if (a <= 0.02) return;
    const cc = M.type === 'concave', toV = cc ? mul(M.f, -1) : M.f, th0 = Math.atan2(toV.y, toV.x), pm = Math.asin(M.half / M.R);
    const rIn = cc ? M.R : M.R - 12, rOut = cc ? M.R + 12 : M.R;
    M3.withA(c, a, () => {
      c.save();
      c.beginPath(); c.arc(M.C.x, M.C.y, rOut, th0 - pm, th0 + pm); c.arc(M.C.x, M.C.y, rIn, th0 + pm, th0 - pm, true); c.closePath();
      c.fillStyle = '#4f625a'; c.fill(); c.clip();
      const bx = M.V.x, by = M.V.y, ext = M.half + 40;
      c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      for (let k = -ext * 2; k <= ext * 2; k += 10) { c.moveTo(bx + k - ext, by - ext); c.lineTo(bx + k + ext, by + ext); }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = lw || 4.5; c.lineCap = 'round';
      c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
      c.beginPath(); c.arc(M.C.x, M.C.y, M.R, th0 - pm, th0 + pm); c.stroke(); c.restore();
    });
  }
  /* 平面鏡（第 5 步比較用，俯視）：一段直線＋背面 */
  function flatMirror(c, A, B, back, a) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      c.strokeStyle = '#4f625a'; c.lineWidth = 6; c.beginPath();
      c.moveTo(A.x + back.x * 5, A.y + back.y * 5); c.lineTo(B.x + back.x * 5, B.y + back.y * 5); c.stroke(); c.restore();
    });
  }
  /* 主軸（淡灰細虛線） */
  function axisLine(c, x0, x1, y, a) {
    M3.withA(c, a, () => {
      c.save(); c.setLineDash([12, 8]); c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    });
  }
  /* 箭頭三角（在 p、朝 u） */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  /* 光束：segs＝[{p0,p1,col,arrow(0..1),fade,lw}]，D＝光線前緣走了多遠（Infinity＝整條）；同 reflect 範本 */
  function beam(c, segs, D, a) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v); if (L0 < 0.5) return;
      const u = mul(v, 1 / L0), show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 3.5;
        let st = sg.col;
        if (sg.fade) {
          const g = c.createLinearGradient(sg.p0.x, sg.p0.y, sg.p1.x, sg.p1.y);
          g.addColorStop(0, sg.col); g.addColorStop(0.62, sg.col); g.addColorStop(1, W5.rgba(sg.col, 0.06)); st = g;
        }
        c.strokeStyle = st; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (sg.arrow !== false && show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 10);
        c.restore();
        if (show < L0 - 0.5) {
          W5.glow(c, q.x, q.y, 18, sg.col, 0.85 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.4, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1) {                                     /* 打到鏡面閃一下 */
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 24, COL.white, 0.7 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  /* 光束建立後沿路徑前進的亮點（純函式：只看 u） */
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02) return;
    gap = gap || 160;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 170) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], f = (pos - acc) / Ls[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          const fa = sg.fade ? 1 - clamp01((f - 0.6) / 0.4) : 1;
          W5.glow(c, p.x, p.y, 12, sg.col, 0.7 * a * fa);
          M3.withA(c, a * fa, () => { c.beginPath(); c.arc(p.x, p.y, 2.8, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  /* 虛線段（法線、反向延長線）：從 p0 往 p1 長出 grow */
  function dash(c, p0, p1, col, a, grow, lw, pat) {
    if (a <= 0.02 || grow <= 0) return;
    const q = add(p0, mul(sub(p1, p0), grow == null ? 1 : grow));
    c.save(); c.globalAlpha *= a; c.setLineDash(pat || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  /* 角度弧：從 ua 轉到 ub（兩個單位向量），半徑 rad */
  function angArc(c, O, ua, ub, rad, col, a, grow, lw) {
    if (a <= 0.02 || grow <= 0) return;
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl * grow;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = W5.rgba(col, 0.22); c.beginPath(); c.moveTo(O.x, O.y); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = lw || 3; c.beginPath(); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.stroke();
    c.restore();
  }
  /* 焦點標記：實焦點＝黃色發光實心圈；虛焦點＝淡青空心虛線圈 */
  function focusMark(c, Pp, a, virtual) {
    if (a <= 0.02) return;
    if (!virtual) W5.glow(c, Pp.x, Pp.y, 30, C_IN, 0.55 * a);
    M3.withA(c, a, () => {
      c.save(); c.lineWidth = 3;
      if (virtual) { c.setLineDash([4, 4]); c.strokeStyle = C_VIR; c.beginPath(); c.arc(Pp.x, Pp.y, 9, 0, TAU); c.stroke(); }
      else { c.fillStyle = C_IN; c.beginPath(); c.arc(Pp.x, Pp.y, 6.5, 0, TAU); c.fill(); c.strokeStyle = COL.white; c.beginPath(); c.arc(Pp.x, Pp.y, 11, 0, TAU); c.stroke(); }
      c.restore();
    });
  }
  /* 小圓點（C、V） */
  function dotMark(c, Pp, col, a, r) {
    M3.withA(c, a, () => { c.beginPath(); c.arc(Pp.x, Pp.y, r || 5, 0, TAU); c.fillStyle = col; c.fill(); });
  }
  /* 垂直箭頭（物體／像）：底在 base，尖端在 tip；dashed＝虛像 */
  function stick(c, base, tip, col, a, dashed, lw) {
    if (a <= 0.02 || len(sub(tip, base)) < 3) return;
    const u = unit(sub(tip, base)), e = sub(tip, mul(u, 12));
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = lw || 5; c.lineCap = 'round';
      if (dashed) c.setLineDash([8, 6]);
      c.beginPath(); c.moveTo(base.x, base.y); c.lineTo(e.x, e.y); c.stroke(); c.restore();
      c.save();
      if (dashed) { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tip.x, tip.y);
        c.lineTo(e.x - u.y * 9 - u.x * 2, e.y + u.x * 9 - u.y * 2); c.lineTo(e.x + u.y * 9 - u.x * 2, e.y - u.x * 9 - u.y * 2); c.closePath(); c.stroke(); }
      else head(c, sub(tip, mul(u, 6)), u, col, 12);
      c.restore();
    });
  }
  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...]（與 reflect 範本同款） */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16, x0 = x - w / 2;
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
  /* 固定寬度色塊裡的字：從 size 往下縮到放得進 maxW（最小 22px），最後字級記在 FIT */
  const FIT = {};
  function fitT(c, a, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s)), maxW };
    return T(c, a, str, x, y, col, s, align);
  }
  /* 找一個不壓到線的位置放字：cands＝候選中心點，segsL＝[[p0,p1],...]，mg＝與線的最小距離 */
  function segHitsBox(p0, p1, x0, y0, x1, y1) {
    let t0 = 0, t1 = 1; const dx = p1.x - p0.x, dy = p1.y - p0.y;
    const ps = [-dx, dx, -dy, dy], qs = [p0.x - x0, x1 - p0.x, p0.y - y0, y1 - p0.y];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(ps[i]) < 1e-9) { if (qs[i] < 0) return false; }
      else { const r = qs[i] / ps[i]; if (ps[i] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; }
    }
    return true;
  }
  function freeSpot(cands, w, h, segsL, mg) {
    mg = mg == null ? 5 : mg;
    for (const C of cands) {
      const x0 = C.x - w / 2 - mg, x1 = C.x + w / 2 + mg, y0 = C.y - h / 2 - mg, y1 = C.y + h / 2 + mg;
      if (!segsL.some(sg => segHitsBox(sg[0], sg[1], x0, y0, x1, y1))) return C;
    }
    return cands[cands.length - 1];
  }
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  const deg = v => Math.round(v) + '°';
  /* 入射＋反射兩段：b＝bounce 結果，outLen 反射光長度 */
  const pathOf = (b, outLen, fade) => [
    { p0: b.O, p1: b.P, col: C_IN, arrow: 0.5 },
    { p0: b.P, p1: add(b.P, mul(b.r, outLen)), col: C_OUT, arrow: 0.45, fade: fade !== false }
  ];

  /* ═══════════ 第 1 步：兩種曲面鏡 ═══════════ */
  const M1V = mirrorDef('convex', V2(330, 290), V2(-1, 0), 220, 110);
  const M1C = mirrorDef('concave', V2(890, 290), V2(-1, 0), 480, 110);
  const HS1 = [-70, -35, 35, 70];
  const R1V = HS1.map(s => parallelRay(M1V, s, 280));
  const R1C = HS1.map(s => parallelRay(M1C, s, 370));
  function step1(c, s) {
    const u = s.u, D = (u - 1.6) * 330;
    const aM = fin(s, 1, 0.2, 0.6);
    M3.withA(c, fin(s, 1, 0.2, 0.6) * 0.6, () => {           /* 中間分隔線 */
      c.save(); c.setLineDash([6, 10]); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(480, 96); c.lineTo(480, 470); c.stroke(); c.restore();
    });
    drawMirror(c, M1V, aM); drawMirror(c, M1C, aM);
    fitT(c, aM, L('凸面鏡', 'Convex mirror'), 300, 150, COL.white, 28, 172, 'left');
    T(c, aM, L('凹面鏡', 'Concave mirror'), 846, 150, COL.white, 28);
    T(c, fin(s, 1, 0.9, 0.5), L('向外凸，像湯匙的背面', 'Bulges out, like the back of a spoon'), 240, 466, C_DIM, 22);
    T(c, fin(s, 1, 1.1, 0.5), L('向內凹，像湯匙的內面', 'Caves in, like the inside of a spoon'), 720, 466, C_DIM, 22);
    const pV = R1V.map(b => pathOf(b, 150)), pC = R1C.map(b => pathOf(b, 330));
    pV.concat(pC).forEach(p => beam(c, p, D, 1));
    if (u > 3.6) pV.concat(pC).forEach(p => pulses(c, p, u - 3.6, fin(s, 1, 3.6, 0.5)));
    T(c, fin(s, 1, 4.2, 0.5), L('光被彈開', 'Light spreads out'), 36, 290, C_OUT, 26, 'left');
    T(c, fin(s, 1, 4.8, 0.5), L('光被彈攏', 'Light gathers in'), 600, 400, C_OUT, 26);
    top(c, fin(s, 1, 0.2, 0.5), '同樣的平行光，打到兩種曲面鏡', 'The same parallel light hits two curved mirrors');
    rich(c, fin(s, 1, 6.0, 0.6), isEn()
      ? [['Convex mirror ', COL.white], ['spreads', C_OUT], [' light; concave mirror ', COL.white], ['gathers', C_OUT], [' it', COL.white]]
      : [['凸面鏡把光', COL.white], ['彈開', C_OUT], ['，凹面鏡把光', COL.white], ['彈攏', C_OUT]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：凸面鏡發散與成像 ═══════════
     前半（0～12.4 秒）：平行光發散、虛焦點 F（原內容）；後半（12.6 秒起）：凸鏡成像（三條主要光線） */
  const M2 = mirrorDef('convex', V2(540, 290), V2(-1, 0), 380, 120);
  const HS2 = [-80, -40, 40, 80];
  const R2 = HS2.map(s => parallelRay(M2, s, 480));
  const OUT2 = 300;
  const DEMO2 = R2[3];                                   /* 標角度用的那一條（最上面那條，y＝210） */
  /* 後半：物體（白色箭頭，與第 4 步同款）在鏡前；遠＝2.2f、近＝0.7f（f＝R/2） */
  const OBJ2_H = 84, OX2_FAR = M2.V.x - 2.2 * (M2.R / 2), OX2_NEAR = M2.V.x - 0.7 * (M2.R / 2);
  const LEG2 = { x: 40, y: 384, dy: 32 };                /* 光線編號說明（左下）；第 3 條反射光遇到它就截短 */
  /* 三條主要光線（全部用反射公式），像點＝第 1、3 條反射光反向延長線的交點 */
  function rays2(ox) {
    const M = M2, tip = V2(ox, M.V.y - OBJ2_H);
    const r1 = bounce(M, tip, V2(1, 0));                 /* ① 平行主軸 */
    const r2 = bounce(M, tip, sub(M.C, tip));            /* ② 射向曲率中心 C */
    const r3 = bounce(M, tip, sub(M.V, tip));            /* ③ 射到鏡心 V */
    const I = meet(r1.P, r1.r, r3.P, r3.r);
    return { tip, r1, r2, r3, I, m: (M.V.y - I.y) / OBJ2_H, miss2: distLine(I, r2.P, r2.r), miss1F: distLine(M.F, r1.P, r1.r) };
  }
  const G2F = rays2(OX2_FAR), G2N = rays2(OX2_NEAR);
  /* 光線 P + t·r 進入矩形 box 前可走多長（沒碰到就回傳 maxL） */
  function lenToBox(Pp, r, box, maxL) {
    let lo = 0, hi = maxL;
    if (!segHitsBox(Pp, add(Pp, mul(r, maxL)), box.x0, box.y0, box.x1, box.y1)) return maxL;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (segHitsBox(Pp, add(Pp, mul(r, mid)), box.x0, box.y0, box.x1, box.y1)) hi = mid; else lo = mid; }
    return Math.max(60, lo - 8);
  }
  /* 置中的字，但整行夾在畫布左右邊界內；回傳實際中心 x */
  function Tin(c, a, str, x, y, col, size, xmin, xmax) {
    const w = W5.tw(c, str, size);
    xmin = xmin == null ? 16 : xmin; xmax = xmax == null ? 944 : xmax;
    const xc = Math.max(xmin + w / 2, Math.min(xmax - w / 2, x));
    T(c, a, str, xc, y, col, size);
    return xc;
  }
  const mStr = m => m.toFixed(2);
  function step2(c, s) {
    const u = s.u, M = M2, y0 = M.V.y;
    const a1 = 1 - fin(s, 2, 12.2, 0.6);                 /* 前半淡出 */
    const a2 = fin(s, 2, 12.6, 0.5);                     /* 後半淡入 */
    axisLine(c, 118, 940, M.V.y, fin(s, 2, 0.2, 0.5));
    T(c, fin(s, 2, 0.2, 0.5), L('主軸', 'Axis'), 84, M.V.y, C_DIM, 22);
    drawMirror(c, M, 1);
    T(c, 1, L('凸面鏡', 'Convex mirror'), M.V.x, 140, COL.white, 26);
    const aC = fin(s, 2, 0.6, 0.5);
    dotMark(c, M.C, C_DIM, aC);
    T(c, aC, 'C', M.C.x, M.C.y + 26, C_DIM, 24);
    /* C 第一次出現：補全名（C 在鏡後很靠右，全名寫在 C 的下一行、夾在畫布內）；後半只留 C */
    Tin(c, aC * a1, L('（曲率中心）', '(center of curvature)'), M.C.x, M.C.y + 56, C_DIM, 22);
    /* 法線：從圓心 C 經入射點 P 往外延伸（白色虛線；鏡後那段淡） */
    const b = DEMO2, gN = ease(seg(u, 4.4, 5.2)), aN = fin(s, 2, 4.4, 0.3) * a1;
    dash(c, M.C, b.P, C_NRM, 0.35 * aN, gN, 2);
    dash(c, b.P, add(b.P, mul(b.n, 130)), C_NRM, aN, gN, 2.5);
    const paths = R2.map(bb => pathOf(bb, OUT2));
    paths.forEach(p => beam(c, p, (u - 1.0) * 360, a1));
    if (u > 3.5) paths.forEach(p => pulses(c, p, u - 3.5, fin(s, 2, 3.5, 0.5) * a1));
    /* 入射角＝反射角（由向量算） */
    const aA = fin(s, 2, 5.2, 0.3) * a1, aB = fin(s, 2, 5.8, 0.3) * a1;
    angArc(c, b.P, b.n, mul(b.d, -1), 92, C_AI, aA, ease(seg(u, 5.2, 5.7)));
    angArc(c, b.P, b.n, b.r, 92, C_AR, aB, ease(seg(u, 5.8, 6.3)));
    rich(c, fin(s, 2, 6.2, 0.5) * a1, isEn()
      ? [['incidence ' + deg(b.ai), C_AI], [' = ', COL.white], ['reflection ' + deg(b.ar), C_AR]]
      : [['入射角 ' + deg(b.ai), C_AI], [' ＝ ', COL.white], ['反射角 ' + deg(b.ar), C_AR]], 770, 410, C_DIM, 24, false);
    T(c, fin(s, 2, 6.4, 0.5) * a1, L('白虛線＝法線（沿半徑，過 C）', 'White dashes = normal (through C)'), 770, 452, C_DIM, 22);
    /* 反向延長線（淡青虛線）交於鏡後的虛焦點 */
    const gE = ease(seg(u, 7.0, 8.2)), aE = fin(s, 2, 7.0, 0.3) * a1;
    R2.forEach(bb => {
      const t = (M.F.x + 26 - bb.P.x) / -bb.r.x;
      dash(c, bb.P, add(bb.P, mul(bb.r, -t)), C_VIR, aE, gE, 2.5, [7, 6]);
    });
    const aF = fin(s, 2, 8.2, 0.5);
    focusMark(c, M.F, aF, true);
    T(c, aF * a1, 'F', M.F.x, M.F.y - 30, C_VIR, 26);
    T(c, fin(s, 2, 8.6, 0.5) * a1, L('虛焦點（在鏡子後面）', 'Virtual focus (behind)'), 770, 150, C_VIR, 24);
    T(c, fin(s, 2, 9.2, 0.5) * a1, L('反射光好像從 F 射出來', 'Rays seem to come from F'), 770, 186, COL.white, 22);
    T(c, fin(s, 2, 3.6, 0.5) * a1, L('反射光散開', 'Rays spread out'), 150, 140, C_OUT, 24);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, 6.8, 0.4)), '凸面鏡：每一點都遵守反射定律', 'Convex mirror: every point obeys the law of reflection');
    top(c, fin(s, 2, 7.2, 0.5) * a1, '把反射光往鏡後反向延長', 'Extend the reflected rays back behind the mirror');
    rich(c, fin(s, 2, 10.2, 0.6) * a1, isEn()
      ? [['Convex mirror: parallel light ', COL.white], ['spreads out', C_OUT], [', as if from a ', COL.white], ['virtual focus', C_VIR]]
      : [['凸面鏡使平行光', COL.white], ['發散', C_OUT], ['，延長線交於鏡後的', COL.white], ['虛焦點', C_VIR]], 480, BOT_Y, COL.yellow);
    if (a2 > 0.02) step2Image(c, s, a2);
  }
  /* 第 2 步後半：凸鏡成像 */
  function step2Image(c, s, a2) {
    const u = s.u, M = M2, y0 = M.V.y;
    /* 物體：先在遠處（三條光線一條一條畫），再滑到近處（光線與像每一格重新計算） */
    const slide = ease(seg(u, 18.6, 20.0)), ox = lerp(OX2_FAR, OX2_NEAR, slide);
    const G = slide <= 0 ? G2F : slide >= 1 ? G2N : rays2(ox);
    const built = u >= 18.6;                             /* 開始移動後光線整條顯示 */
    /* 光線編號說明（左下）的範圍：第 3 條反射光不得穿過 */
    const legs = [
      [L('① 平行主軸 → 反射後延長線過 F', '① Parallel → extension passes F'), 13.2],
      [L('② 射向 C → 沿原路反射回去', '② Toward C → reflects straight back'), 14.0],
      [L('③ 射到鏡心 → 對稱反射', '③ To the center → mirror-image'), 14.8]
    ];
    const legW = Math.max.apply(null, legs.map(lg => W5.tw(c, lg[0], 22)));
    const legBox = { x0: 0, y0: LEG2.y - 40, x1: LEG2.x + legW + 40, y1: 540 };   /* 留 ≥ 25 px 空隙（反射光尾端淡出） */
    const segsAll = [];
    const rayList = [
      { b: G.r1, out: 260, t0: 13.2 },
      { b: G.r2, out: 0.55 * len(sub(G.r2.P, G.tip)), t0: 14.0 },
      { b: G.r3, out: lenToBox(G.r3.P, G.r3.r, legBox, 300), t0: 14.8 }
    ];
    const ps = rayList.map((ry, k) => {
      const bb = ry.b;
      const p = [{ p0: bb.O, p1: bb.P, col: C_IN, arrow: k === 1 ? 0.25 : 0.5 },
                 { p0: bb.P, p1: add(bb.P, mul(bb.r, ry.out)), col: C_OUT, arrow: k === 1 ? 0.7 : 0.45, fade: true }];
      segsAll.push([p[0].p0, p[0].p1], [p[1].p0, p[1].p1]);
      beam(c, p, built ? Infinity : (u - ry.t0) * 420, a2);
      return p;
    });
    if (u > 16.6) ps.forEach(p => pulses(c, p, u - 16.6, fin(s, 2, 16.6, 0.5) * a2 * 0.8));
    /* 反向延長線（淡青虛線）：① 過虛焦點 F、② 回到 C、③ 到像點 */
    const gE = built ? 1 : ease(seg(u, 16.4, 17.2)), aE = fin(s, 2, 16.4, 0.3) * a2;
    const ext = [
      [G.r1.P, add(G.r1.P, mul(G.r1.r, -(dot(sub(M.F, G.r1.P), mul(G.r1.r, -1)) + 24)))],
      [G.r2.P, M.C],
      [G.r3.P, add(G.r3.P, mul(G.r3.r, -(dot(sub(G.I, G.r3.P), mul(G.r3.r, -1)) + 24)))]
    ];
    ext.forEach(e => { dash(c, e[0], e[1], C_VIR, aE, gE, 2.5, [7, 6]); segsAll.push(e); });
    /* 物體（白色實線箭頭，同第 4 步） */
    const aO = fin(s, 2, 12.8, 0.5) * a2;
    stick(c, V2(ox, y0), G.tip, C_OBJ, aO, false);
    const oStr = L('物體', 'Object'), oW = W5.tw(c, oStr, 24) + 4;
    const oL = freeSpot([V2(ox, G.tip.y - 24), V2(ox - 44, G.tip.y - 20), V2(ox, G.tip.y - 60)], oW, 26, segsAll);
    T(c, aO, oStr, oL.x, oL.y, C_OBJ, 24);
    /* F 標字（後半）：避開光線與延長線 */
    const fL = freeSpot([V2(M.F.x, y0 - 28), V2(M.F.x + 26, y0 - 26), V2(M.F.x, y0 + 28), V2(M.F.x + 26, y0 + 28)], 20, 26, segsAll, 2);
    T(c, fin(s, 2, 12.6, 0.5) * a2, 'F', fL.x, fL.y, C_VIR, 26);
    /* 像：正立、縮小的虛像（淡青虛線箭頭），底在主軸、頂在交點 */
    const gI = built ? 1 : ease(seg(u, 17.2, 17.7)), aI = fin(s, 2, 17.2, 0.4) * a2;
    const base = V2(G.I.x, y0);
    stick(c, base, add(base, mul(sub(G.I, base), gI)), C_VIR, aI, true, 4);
    const vl = isEn() ? ['Upright, smaller', 'virtual image'] : ['正立縮小的虛像'];
    const mLine = L('像是物的 ' + mStr(G.m) + ' 倍', 'image = ' + mStr(G.m) + ' × object');
    const vw = Math.max(W5.tw(c, mLine, 22), Math.max.apply(null, vl.map(t => W5.tw(c, t, 24))));
    const mirX = arcPt(M, -M.half).x + 16;               /* 字不壓到鏡子（鏡子下緣最右＋背面） */
    const vx = Math.max(mirX + vw / 2, Math.min(944 - vw / 2, G.I.x));
    const aL = fin(s, 2, 17.5, 0.4) * a2;
    vl.forEach((t, k) => T(c, aL, t, vx, y0 + 62 + k * 30, C_VIR, 24));
    T(c, fin(s, 2, 17.7, 0.4) * a2, mLine, vx, y0 + 94 + (vl.length - 1) * 30, COL.white, 22);
    /* 右上：遠、近兩次的倍率紀錄（數字由交點算出） */
    const RX = 790, RXMIN = 640;                         /* 左界避開「凸面鏡」標題 */
    Tin(c, fin(s, 2, 17.9, 0.4) * a2, L('物遠 → 像 ' + mStr(G2F.m) + ' 倍', 'Far object → image ×' + mStr(G2F.m)), RX, 122, COL.white, 24, RXMIN);
    Tin(c, fin(s, 2, 20.2, 0.4) * a2, L('物近 → 像 ' + mStr(G2N.m) + ' 倍', 'Near object → image ×' + mStr(G2N.m)), RX, 158, COL.white, 24, RXMIN);
    Tin(c, fin(s, 2, 20.6, 0.4) * a2, L('像都在鏡面與 F 之間、都比物小', 'Smaller, between mirror and F'), RX, 194, C_VIR, 22, RXMIN);
    /* 光線編號說明（左下） */
    legs.forEach((lg, k) => T(c, (built ? 1 : fin(s, 2, lg[1], 0.4)) * a2, lg[0], LEG2.x, LEG2.y + k * LEG2.dy, COL.white, 22, 'left'));
    top(c, a2 * (1 - fin(s, 2, 18.2, 0.4)), '凸面鏡成像：用三條光線找出像', 'Convex mirror image: find it with three rays');
    top(c, fin(s, 2, 18.6, 0.5), '物體移近鏡子，再找一次像', 'Move the object closer and find the image again');
    rich(c, fin(s, 2, 21.0, 0.6), isEn()
      ? [['Convex mirror: always an ', COL.white], ['upright, smaller virtual image', C_VIR]]
      : [['凸面鏡：一定是', COL.white], ['正立、縮小的虛像', C_VIR]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：凹面鏡會聚、探照燈 ═══════════ */
  const M3M = mirrorDef('concave', V2(800, 290), V2(-1, 0), 480, 112);
  const HS3 = [-80, -40, 40, 80];
  const R3 = HS3.map(s => parallelRay(M3M, s, 740));
  const OUT3 = 380;
  const DEMO3 = R3[0];
  const HS3L = [-90, -45, 45, 90];                       /* 探照燈：從 F 射向鏡面這幾點 */
  const R3L = HS3L.map(s => bounce(M3M, M3M.F, sub(arcPt(M3M, s), M3M.F)));
  function step3(c, s) {
    const u = s.u, M = M3M, F = M.F;
    axisLine(c, 118, 940, M.V.y, fin(s, 3, 0.2, 0.5));
    T(c, fin(s, 3, 0.2, 0.5), L('主軸', 'Axis'), 84, M.V.y, C_DIM, 22);
    drawMirror(c, M, 1);
    T(c, 1, L('凹面鏡', 'Concave mirror'), M.V.x, 152, COL.white, 26);
    const aC = fin(s, 3, 0.6, 0.5);
    dotMark(c, M.C, C_DIM, aC);
    /* 第一段：平行光會聚到 F */
    const a1 = 1 - fin(s, 3, 7.4, 0.6), D = (u - 1.0) * 380;
    const paths = R3.map(b => pathOf(b, OUT3));
    paths.forEach(p => beam(c, p, D, a1));
    if (u > 4.1) paths.forEach(p => pulses(c, p, u - 4.1, fin(s, 3, 4.1, 0.5) * a1));
    const b = DEMO3, gN = ease(seg(u, 4.6, 5.3)), aN = fin(s, 3, 4.6, 0.3) * a1;
    dash(c, b.P, add(b.P, mul(b.n, 170)), C_NRM, aN, gN, 2.5);
    angArc(c, b.P, b.n, mul(b.d, -1), 92, C_AI, fin(s, 3, 5.3, 0.3) * a1, ease(seg(u, 5.3, 5.8)));
    angArc(c, b.P, b.n, b.r, 92, C_AR, fin(s, 3, 5.8, 0.3) * a1, ease(seg(u, 5.8, 6.3)));
    rich(c, fin(s, 3, 6.0, 0.5) * a1, isEn()
      ? [['incidence ' + deg(b.ai), C_AI], [' = ', COL.white], ['reflection ' + deg(b.ar), C_AR]]
      : [['入射角 ' + deg(b.ai), C_AI], [' ＝ ', COL.white], ['反射角 ' + deg(b.ar), C_AR]], 260, 150, C_DIM, 24, false);
    /* 焦點與焦距 */
    const aF = fin(s, 3, 3.9, 0.5);
    focusMark(c, F, aF, false);
    T(c, aF, 'F', F.x, F.y - 25, C_IN, 24);
    const aB = fin(s, 3, 4.6, 0.5);
    M3.withA(c, aB, () => {
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 2.5; c.beginPath();
      c.moveTo(F.x, 396); c.lineTo(F.x, 420); c.moveTo(M.V.x, 396); c.lineTo(M.V.x, 420);
      c.moveTo(F.x, 408); c.lineTo(M.V.x, 408); c.stroke(); c.restore();
    });
    T(c, aB, L('焦距 f', 'Focal length f'), (F.x + M.V.x) / 2, 436, COL.white, 24);
    T(c, fin(s, 3, 5.0, 0.5), L('F 約在 C 與鏡面的正中間', 'F is about halfway from C to the mirror'), 60, 420, C_DIM, 22, 'left');
    /* 第二段：燈放在 F → 反射光平行（探照燈） */
    const D2 = (u - 8.2) * 380, a2 = fin(s, 3, 7.9, 0.4);
    if (a2 > 0.02) {
      W5.glow(c, F.x, F.y, 46, C_IN, 0.6 * a2);
      M3.withA(c, a2, () => {
        c.save(); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(F.x, F.y, 10, 0, TAU); c.fill();
        c.strokeStyle = C_IN; c.lineWidth = 2.5; c.stroke(); c.restore();
      });
      const lp = R3L.map(bb => [
        { p0: F, p1: bb.P, col: C_IN, arrow: 0.55 },
        { p0: bb.P, p1: add(bb.P, mul(bb.r, (bb.P.x - 90) / -bb.r.x)), col: C_OUT, arrow: 0.5, fade: true }
      ]);
      lp.forEach(p => beam(c, p, D2, a2));
      if (u > 10.4) lp.forEach(p => pulses(c, p, u - 10.4, fin(s, 3, 10.4, 0.5)));
      T(c, fin(s, 3, 8.0, 0.4), L('燈泡', 'Bulb'), F.x - 26, F.y - 22, C_IN, 22, 'right');
    }
    /* C 補全名：靠左對齊，讓「C」正好在圓點下方；畫在光線之後（字的深色描邊蓋住淡出的光線尾巴） */
    T(c, aC, L('C（曲率中心）', 'C (center of curvature)'), M.C.x - 8, M.C.y + 26, C_DIM, 22, 'left');
    T(c, fin(s, 3, 3.9, 0.5) * a1, L('平行光反射後會聚到焦點 F', 'Parallel rays meet at the focus F'), 260, 110, C_IN, 24);
    top(c, (0.3 + 0.7 * s.k) * a1, '凹面鏡：平行光會聚', 'Concave mirror: parallel light converges');
    top(c, fin(s, 3, 8.0, 0.5), '反過來：從 F 發出的光，反射後變平行（探照燈）', 'Reverse it: light from F leaves parallel (searchlight)');
    rich(c, fin(s, 3, 11.4, 0.6), isEn()
      ? [['Concave: parallel light → ', COL.white], ['F', C_IN], ['; light from ', COL.white], ['F', C_IN], [' → parallel', COL.white]]
      : [['凹面鏡：平行光 → 會聚到 ', COL.white], ['F', C_IN], ['；從 ', COL.white], ['F', C_IN], [' 發出 → 平行射出', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：凹鏡成像（三條主要光線） ═══════════ */
  const M4 = mirrorDef('concave', V2(640, 270), V2(-1, 0), 340, 112);
  const OBJ_H = 40, OX_OUT = M4.V.x - 1.6 * (M4.R / 2), OX_IN = M4.V.x - 0.5 * (M4.R / 2);
  /* 三條主要光線（全部用反射公式），回傳像點＝第 1、3 條（或延長線）交點 */
  function rays4(ox) {
    const M = M4, tip = V2(ox, M.V.y - OBJ_H);
    const r1 = bounce(M, tip, V2(1, 0));                                    /* ① 平行主軸 */
    const inside = ox > M.F.x;
    const r2 = bounce(M, tip, inside ? sub(tip, M.F) : sub(M.F, tip));     /* ② 過 F（F 內：沿 F→物的方向） */
    const r3 = bounce(M, tip, sub(M.V, tip));                               /* ③ 射到鏡心 V */
    const I = meet(r1.P, r1.r, r3.P, r3.r);
    return { tip, r1, r2, r3, I, inside, miss2: distLine(I, r2.P, r2.r), miss1F: distLine(M.F, r1.P, r1.r) };
  }
  const G4O = rays4(OX_OUT), G4I = rays4(OX_IN);
  function step4(c, s) {
    const u = s.u, M = M4, y0 = M.V.y;
    axisLine(c, 40, 930, y0, 1);
    drawMirror(c, M, 1);
    T(c, 1, L("凹面鏡", "Concave mirror"), M.V.x - 24, 130, COL.white, 26, "right");
    focusMark(c, M.F, 1, false);
    /* 物體位置：F 外 → 滑到 F 內 */
    const slide = ease(seg(u, 7.3, 8.5)), ox = lerp(OX_OUT, OX_IN, slide);
    const phaseIn = u >= 8.5, G = phaseIn ? G4I : G4O;
    const tip = V2(ox, y0 - OBJ_H);
    /* 光線（各自的出現時間） */
    const T0 = phaseIn ? 8.7 : 1.0, dt = phaseIn ? 1.0 : 1.4;
    const aRays = phaseIn ? 1 : 1 - fin(s, 4, 6.8, 0.5);
    const outLen = phaseIn ? 230 : 0;
    const segsAll = [];
    [G.r1, G.r2, G.r3].forEach((b, k) => {
      let L2;
      if (!phaseIn) L2 = (b.P.x - 140) / -b.r.x;                            /* 實像：畫到像的左邊 */
      else L2 = outLen;
      const p = [{ p0: b.O, p1: b.P, col: C_IN, arrow: 0.5 }, { p0: b.P, p1: add(b.P, mul(b.r, L2)), col: C_OUT, arrow: phaseIn ? 0.45 : 0.25, fade: true }];
      segsAll.push([p[0].p0, p[0].p1], [p[1].p0, p[1].p1]);
      if (aRays > 0.02 && (phaseIn || u < 7.3)) {
        const Dk = (u - T0 - k * dt) * 400;
        beam(c, p, Dk, aRays);
      }
    });
    /* F 內：② 的入射光沿著「F→物」那條線（淡灰虛線標出它來自 F 的方向） */
    if (phaseIn) dash(c, M.F, G.tip, C_DIM, fin(s, 4, 9.7, 0.4) * 0.8, 1, 2, [5, 6]);
    /* F 內：反射光往鏡後反向延長（淡青虛線）交於一點 */
    if (phaseIn) {
      const gE = ease(seg(u, 11.6, 12.4)), aE = fin(s, 4, 11.6, 0.3);
      [G.r1, G.r2, G.r3].forEach(b => {
        const t = len(sub(G.I, b.P)) + 22;
        dash(c, b.P, sub(b.P, mul(b.r, t)), C_VIR, aE, gE, 2.5, [7, 6]);
        segsAll.push([b.P, sub(b.P, mul(b.r, t))]);
      });
    }
    /* 物體（白色實線箭頭） */
    stick(c, V2(ox, y0), tip, C_OBJ, fin(s, 4, 0.5, 0.5), false);
    const objLbl = freeSpot([V2(ox, tip.y - 22), V2(ox - 40, tip.y - 18), V2(ox, tip.y - 62), V2(ox - 60, y0 + 30), V2(ox - 84, y0 + 32), V2(ox + 40, y0 + 30), V2(ox, y0 + 26)], W5.tw(c, L('物體', 'Object'), 24) + 4, 26, segsAll);
    T(c, fin(s, 4, 0.5, 0.5), L('物體', 'Object'), objLbl.x, objLbl.y, C_OBJ, 24);
    /* F 標字：避開光線 */
    const fC = [V2(M.F.x, y0 - 26), V2(M.F.x, y0 + 28), V2(M.F.x - 22, y0 - 24), V2(M.F.x + 22, y0 - 24), V2(M.F.x - 22, y0 + 26), V2(M.F.x + 22, y0 + 26), V2(M.F.x, y0 + 46)];
    const fL = freeSpot(fC, 20, 26, segsAll, 2);
    T(c, 1, 'F', fL.x, fL.y, C_IN, 24);
    /* 像 */
    const base = V2(G.I.x, y0);
    if (!phaseIn) {
      const gI = ease(seg(u, 5.3, 6.1)), aI = 1 - fin(s, 4, 6.8, 0.5);
      stick(c, base, add(base, mul(sub(G.I, base), gI)), C_REAL, aI, false);
      const str = L('倒立實像', 'Inverted real image'), w = W5.tw(c, str, 24);
      const sp = freeSpot([V2(G.I.x, G.I.y + 44), V2(G.I.x - w / 2 - 20, y0 + 40), V2(G.I.x, G.I.y + 70)], w + 4, 28, segsAll);
      T(c, fin(s, 4, 5.8, 0.5) * aI, str, sp.x, sp.y, C_REAL, 24);
      T(c, fin(s, 4, 6.0, 0.5) * aI, L('（實線：光真的會聚在這）', '(solid: light really meets here)'), sp.x, sp.y + 32, C_DIM, 22);
    } else {
      const gI = ease(seg(u, 12.3, 13.0)), aI = fin(s, 4, 12.3, 0.4);
      stick(c, base, add(base, mul(sub(G.I, base), gI)), C_VIR, aI, true, 4);
      const vl = isEn() ? ['Upright, enlarged', 'virtual image'] : ['正立放大的虛像'];
      const vx = Math.min(G.I.x, 944 - Math.max.apply(null, vl.map(t => W5.tw(c, t, 24))) / 2);
      vl.forEach((t, k) => T(c, fin(s, 4, 12.6, 0.5), t, vx, y0 + 32 + k * 30, C_VIR, 24));
      T(c, fin(s, 4, 12.9, 0.5), L('（化妝鏡）', '(makeup mirror)'), vx, y0 + 34 + vl.length * 30, C_DIM, 22);
    }
    /* 光線編號說明（左上） */
    const aLeg = phaseIn ? fin(s, 4, 8.7, 0.4) : 1 - fin(s, 4, 6.8, 0.5);
    const legs = [
      [L('① 平行主軸 → 反射後過 F', '① Parallel to axis → through F'), phaseIn ? 8.7 : 1.0],
      [L('② 過 F → 反射後平行主軸', '② Through F → parallel'), phaseIn ? 9.7 : 2.4],
      [L('③ 射到鏡心 → 對稱反射', '③ To the center → mirror-image'), phaseIn ? 10.7 : 3.8]
    ];
    legs.forEach((lg, k) => T(c, fin(s, 4, lg[1], 0.4) * aLeg, lg[0], 40, 108 + k * 32, COL.white, 22, 'left'));
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, 6.9, 0.4)), '物體在 F 以外', 'Object outside F');
    top(c, fin(s, 4, 7.4, 0.5), '物體移到 F 以內', 'Object moved inside F');
    rich(c, fin(s, 4, 13.4, 0.6), isEn()
      ? [['Outside F: ', COL.white], ['inverted real image', C_REAL], ['　Inside F: ', COL.white], ['upright enlarged virtual image', C_VIR]]
      : [['F 外：', COL.white], ['倒立實像', C_REAL], ['　F 內：', COL.white], ['正立放大虛像', C_VIR]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 5 步：生活應用（三個小場景） ═══════════ */
  const PAN5 = [{ x0: 16, x1: 312 }, { x0: 328, x1: 624 }, { x0: 640, x1: 936 }];
  const PY0 = 82, PY1 = 476;
  function panel(c, p, a, title) {
    M3.withA(c, a, () => {
      W5.rr(c, p.x0, PY0, p.x1 - p.x0, PY1 - PY0, 14); c.fillStyle = 'rgba(11,26,21,0.55)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.28)'; c.stroke();
    });
    fitT(c, a, title, (p.x0 + p.x1) / 2, 106, COL.white, 24, p.x1 - p.x0 - 24);
  }
  function clipPanel(c, p, fn) { c.save(); W5.rr(c, p.x0 + 1, PY0 + 1, p.x1 - p.x0 - 2, PY1 - PY0 - 2, 13); c.clip(); fn(); c.restore(); }
  /* (A) 山路轉角：俯視 T 字路口 */
  const A5 = { cx: 164, curbY0: 124, roadY0: 164, roadY1: 224, vx0: 134, vx1: 194, blockY1: 400 };
  const MA = mirrorDef('convex', V2(164, 156), V2(0, 1), 40, 26);
  const EYE_A = V2(179, 350), RF_A = 132;                    /* 駕駛眼睛；視野扇形只畫 RF_A 長 */
  const RECT_A = { x0: 18, x1: 310, y0: 122, y1: 400 };
  function toRect(p, r) {                                   /* 從 p 沿 r 走到框邊的長度 */
    let t = 1e4;
    if (r.x > 1e-6) t = Math.min(t, (RECT_A.x1 - p.x) / r.x);
    if (r.x < -1e-6) t = Math.min(t, (RECT_A.x0 - p.x) / r.x);
    if (r.y > 1e-6) t = Math.min(t, (RECT_A.y1 - p.y) / r.y);
    if (r.y < -1e-6) t = Math.min(t, (RECT_A.y0 - p.y) / r.y);
    return Math.max(0, t);
  }
  const FAN_CVX = (() => {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const sv = lerp(-MA.half, MA.half, i / 16), Pp = arcPt(MA, sv), d = unit(sub(Pp, EYE_A));
      const r = reflect(d, normalAt(MA, Pp));
      pts.push({ P: Pp, r, Q: add(Pp, mul(r, Math.min(RF_A, toRect(Pp, r)))) });
    }
    return pts;
  })();
  const FLAT_A = (() => {                                   /* 同寬平面鏡（放在凸面鏡兩端的連線上） */
    const A = arcPt(MA, -MA.half), B = arcPt(MA, MA.half), n = V2(0, 1);
    return [A, B].map(Pp => { const r = reflect(unit(sub(Pp, EYE_A)), n); return { P: Pp, r, Q: add(Pp, mul(r, Math.min(RF_A, toRect(Pp, r)))) }; });
  })();
  function fanPoly(c, pts, fill, edge, a, grow, dashEdge) {
    if (a <= 0.02 || grow <= 0) return;
    const Q = pts.map(p => add(p.P, mul(sub(p.Q, p.P), grow)));
    M3.withA(c, a, () => {
      c.save(); c.beginPath(); c.moveTo(pts[0].P.x, pts[0].P.y);
      pts.forEach(p => c.lineTo(p.P.x, p.P.y)); for (let i = Q.length - 1; i >= 0; i--) c.lineTo(Q[i].x, Q[i].y);
      c.closePath(); c.fillStyle = fill; c.fill();
      c.strokeStyle = edge; c.lineWidth = 2.5; if (dashEdge) c.setLineDash([7, 6]);
      [0, pts.length - 1].forEach(i => { c.beginPath(); c.moveTo(pts[i].P.x, pts[i].P.y); c.lineTo(Q[i].x, Q[i].y); c.stroke(); });
      c.restore();
    });
  }
  /* 俯視小車：中心 (x,y)、朝 ang（弧度，0＝朝右）、車身色 */
  function carTop(c, x, y, ang, col, a) {
    M3.withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(ang);
      W5.rr(c, -21, -12, 42, 24, 6); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke();
      W5.rr(c, 4, -9, 10, 18, 3); c.fillStyle = 'rgba(200,235,245,0.85)'; c.fill();
      W5.rr(c, -16, -8, 7, 16, 2); c.fillStyle = 'rgba(200,235,245,0.6)'; c.fill();
      c.restore();
    });
  }
  function sceneA(c, s, a) {
    const u = s.u, p = PAN5[0];
    panel(c, p, a, L('山路轉角凸面鏡', 'Corner mirror (convex)'));
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, p.x0 + 2, A5.curbY0, p.x1 - p.x0 - 4, A5.blockY1 - A5.curbY0, 10); c.clip();
      c.fillStyle = '#5b6a63'; c.fillRect(p.x0, A5.curbY0, p.x1 - p.x0, A5.roadY0 - A5.curbY0);   /* 對面路肩 */
      c.fillStyle = '#4a5550'; c.fillRect(p.x0, A5.roadY0, p.x1 - p.x0, A5.roadY1 - A5.roadY0);
      c.fillRect(A5.vx0, A5.roadY1 - 1, A5.vx1 - A5.vx0, A5.blockY1 - A5.roadY1 + 1);
      c.strokeStyle = 'rgba(255,224,102,0.7)'; c.lineWidth = 2; c.setLineDash([12, 10]);
      c.beginPath(); c.moveTo(p.x0, (A5.roadY0 + A5.roadY1) / 2); c.lineTo(p.x1, (A5.roadY0 + A5.roadY1) / 2);
      c.moveTo(A5.cx, A5.roadY1 + 6); c.lineTo(A5.cx, A5.blockY1); c.stroke(); c.setLineDash([]);
      [[p.x0, A5.vx0], [A5.vx1, p.x1]].forEach(([x0, x1]) => {          /* 擋住視線的山壁樹林 */
        c.fillStyle = '#24533f'; c.fillRect(x0, A5.roadY1, x1 - x0, A5.blockY1 - A5.roadY1);
        for (let i = 0; i < 12; i++) {
          const tx = x0 + 14 + W5.hash(i * 3.3 + x0) * (x1 - x0 - 28), ty = A5.roadY1 + 22 + W5.hash(i * 7.1 + x0) * (A5.blockY1 - A5.roadY1 - 44);
          c.fillStyle = '#2f6b50'; c.beginPath(); c.arc(tx, ty, 11, 0, TAU); c.fill();
        }
      });
      c.restore();
    });
    T(c, a, L('擋住視線', 'Blocked'), (p.x0 + A5.vx0) / 2 + 2, 330, COL.white, 22);
    /* 視野扇形：平面鏡（淡白虛線）與凸面鏡（青） */
    const gP = ease(seg(u, 1.0, 1.8)), gC = ease(seg(u, 2.2, 3.2));
    fanPoly(c, FLAT_A, 'rgba(246,243,234,0.16)', 'rgba(246,243,234,0.8)', a, gP, true);
    fanPoly(c, FAN_CVX, 'rgba(77,210,255,0.26)', C_AI, a, gC, false);
    drawMirror(c, MA, a, 4);
    /* 來車：在橫向道路上往路口開（只在凸面鏡視野裡） */
    const cx2 = lerp(292, 240, ease(seg(u, 1.2, 5.0)));
    carTop(c, cx2, 209, Math.PI, '#ff8a8a', a);
    carTop(c, EYE_A.x, 372, -Math.PI / 2, '#8ab4ff', a);
    T(c, fin(s, 5, 1.6, 0.4) * a, L('平面鏡：視野窄', 'Plane: narrow view'), A5.cx, 432, C_DIM, 22);
    T(c, fin(s, 5, 3.0, 0.4) * a, L('凸面鏡：視野大', 'Convex: wide view'), A5.cx, 458, C_AI, 22);
  }
  /* (B) 太陽能鍋：鏡面朝上 */
  const MB = mirrorDef('concave', V2(476, 396), V2(0, -1), 250, 116);
  const POT = { x0: 446, x1: 506, y0: 255, y1: 285 };
  const HSB = [-106, -76, -46, 46, 76, 106];            /* 避開鍋子（含把手 436～516） */
  const RB = HSB.map(sv => parallelRay(MB, sv, 262));
  function rayToRect(Pp, r, R) {                        /* 光線打到鍋子（矩形）的距離；沒打到回傳 null */
    let best = null;
    [['x', R.x0], ['x', R.x1], ['y', R.y0], ['y', R.y1]].forEach(([k, v]) => {
      const dk = k === 'x' ? r.x : r.y; if (Math.abs(dk) < 1e-9) return;
      const t = (v - (k === 'x' ? Pp.x : Pp.y)) / dk; if (t <= 0) return;
      const q = add(Pp, mul(r, t));
      const ok = k === 'x' ? (q.y >= R.y0 - 0.1 && q.y <= R.y1 + 0.1) : (q.x >= R.x0 - 0.1 && q.x <= R.x1 + 0.1);
      if (ok && (best == null || t < best)) best = t;
    });
    return best;
  }
  const RB_HIT = RB.map(b => rayToRect(b.P, b.r, POT));
  function sceneB(c, s, a) {
    const u = s.u, p = PAN5[1], F = MB.F;
    panel(c, p, a, L('太陽能鍋（凹面鏡）', 'Solar cooker (concave)'));
    if (a <= 0.02) return;
    clipPanel(c, p, () => M3.ground(c, 430, { x0: p.x0 + 2, x1: p.x1 - 2, a }));
    M3.withA(c, a, () => {                                    /* 鏡架 */
      c.save(); c.strokeStyle = '#8c9c95'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
      c.moveTo(MB.V.x, MB.V.y + 10); c.lineTo(MB.V.x, 428); c.moveTo(MB.V.x - 40, 428); c.lineTo(MB.V.x + 40, 428); c.stroke(); c.restore();
      /* 太陽 */
      const sx = p.x1 - 40, sy = 146;
      W5.glow(c, sx, sy, 40, C_IN, 0.5);
      c.save(); c.fillStyle = C_IN; c.beginPath(); c.arc(sx, sy, 14, 0, TAU); c.fill(); c.restore();
    });
    drawMirror(c, MB, a, 4);
    const D = (u - 5.0) * 320;
    const paths = RB.map((b, i) => [
      { p0: b.O, p1: b.P, col: C_IN, arrow: 0.45 },
      { p0: b.P, p1: add(b.P, mul(b.r, RB_HIT[i] || 120)), col: C_OUT, arrow: 0.5 }
    ]);
    paths.forEach(pp => beam(c, pp, D, a));
    if (u > 7.0) paths.forEach(pp => pulses(c, pp, u - 7.0, fin(s, 5, 7.0, 0.5) * a, 150));
    /* 鍋子：放在 F，光到了就發熱 */
    const heat = fin(s, 5, 6.4, 1.0);
    if (heat > 0.02) W5.glow(c, F.x, F.y, 60, C_OUT, 0.45 * heat * a);
    M3.withA(c, a, () => {
      c.save();
      W5.rr(c, POT.x0, POT.y0, POT.x1 - POT.x0, POT.y1 - POT.y0, 6); c.fillStyle = '#6b7a74'; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke();
      c.fillStyle = '#8c9c95'; W5.rr(c, POT.x0 - 4, POT.y0 - 7, POT.x1 - POT.x0 + 8, 8, 3); c.fill(); c.stroke();
      c.fillRect(POT.x0 - 10, POT.y0 + 6, 10, 5); c.fillRect(POT.x1, POT.y0 + 6, 10, 5);
      if (heat > 0.02) {                                        /* 熱氣（波浪線） */
        c.globalAlpha *= heat; c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2.5; c.lineCap = 'round';
        [-14, 0, 14].forEach((dx, k) => {
          c.beginPath();
          for (let i = 0; i <= 12; i++) { const yy = POT.y0 - 14 - i * 3, xx = F.x + dx + Math.sin(i * 0.9 + u * 5 + k) * 3; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
          c.stroke();
        });
      }
      c.restore();
    });
    const aF = fin(s, 5, 6.6, 0.5) * a;
    focusMark(c, V2(F.x, F.y), aF * 0.9, false);
    const segsB = []; paths.forEach(pp => pp.forEach(sg => segsB.push([sg.p0, sg.p1])));
    const fL = freeSpot([V2(415, F.y), V2(537, F.y), V2(415, F.y + 28), V2(537, F.y + 28)], 18, 26, segsB, 3);
    T(c, aF, 'F', fL.x, fL.y, C_IN, 24);
    T(c, fin(s, 5, 6.8, 0.4) * a, L('陽光聚在焦點 F', 'Sunlight meets at F'), (p.x0 + p.x1) / 2, 454, C_IN, 22);
  }
  /* (C) 化妝鏡：瑪爾斯站著，臉在 F 以內 */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76, headW: 128, headH: 128 };
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG) { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  const C5 = { floor: 430, hgt: 250, eyeX: 715 };
  const FK = C5.hgt / FIG.h, EYE_C = V2(C5.eyeX, C5.floor - C5.hgt + FIG.eyeY * FK);
  const MC = mirrorDef('concave', V2(C5.eyeX + 45, EYE_C.y), V2(-1, 0), 200, 40);   /* f＝100，眼睛在 0.45f（F 以內） */
  const CROWN = V2(C5.eyeX, C5.floor - C5.hgt);
  const IMG_C = (() => {                                         /* 頭頂的像（第 1、3 條光線反向延長的交點） */
    const r1 = bounce(MC, CROWN, V2(1, 0)), r3 = bounce(MC, CROWN, sub(MC.V, CROWN));
    const I = meet(r1.P, r1.r, r3.P, r3.r);
    return { I, m: (I.y - EYE_C.y) / (CROWN.y - EYE_C.y), r1, r3 };
  })();
  function sceneC(c, s, a) {
    const u = s.u, p = PAN5[2];
    panel(c, p, a, L('化妝鏡（凹面鏡）', 'Makeup mirror (concave)'));
    if (a <= 0.02) return;
    clipPanel(c, p, () => M3.ground(c, C5.floor, { x0: p.x0 + 2, x1: p.x1 - 2, a }));
    const im = figImg(), left = C5.eyeX - FIG.eyeX * FK, topY = C5.floor - C5.hgt;
    /* 鏡架 */
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = '#8c9c95'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
      c.moveTo(MC.V.x + 10, MC.V.y + MC.half - 4); c.lineTo(MC.V.x + 10, C5.floor - 2);
      c.moveTo(MC.V.x - 18, C5.floor - 2); c.lineTo(MC.V.x + 38, C5.floor - 2); c.stroke(); c.restore();
    });
    drawMirror(c, MC, a, 4);
    /* 虛像：頭部左右翻轉、放大 m 倍（以主軸為中心），半透明＋淡青虛線框 */
    const gI = ease(seg(u, 9.6, 10.8)), aI = fin(s, 5, 9.6, 0.4) * a, m = IMG_C.m;
    if (im && aI > 0.02) {
      const sc = FK * m * lerp(0.5, 1, gI), Ix = IMG_C.I.x;
      const w = FIG.headW * sc, h = FIG.headH * sc, y0 = EYE_C.y - FIG.eyeY * sc;
      const x0 = Ix - (FIG.headW - FIG.eyeX) * sc;            /* 翻轉後眼睛在 Ix */
      M3.withA(c, aI * 0.6, () => {
        c.save(); c.translate(x0 + w, y0); c.scale(-1, 1);
        c.drawImage(im, 0, 0, FIG.headW, FIG.headH, 0, 0, w, h); c.restore();
      });
      M3.withA(c, aI, () => {
        c.save(); c.setLineDash([7, 5]); c.strokeStyle = C_VIR; c.lineWidth = 2.5;
        W5.rr(c, x0 - 4, y0 - 4, w + 8, h + 8, 10); c.stroke(); c.restore();
      });
      T(c, fin(s, 5, 10.4, 0.4) * a, L('虛像', 'Virtual'), x0 + w / 2, y0 + h + 22, C_VIR, 22);
    }
    /* 瑪爾斯（腳踩地） */
    if (im) M3.withA(c, a, () => {
      c.save(); c.globalAlpha *= 0.4; c.fillStyle = M3.INK; c.beginPath(); c.ellipse(left + 66 * FK, C5.floor + 3, 30, 6, 0, 0, TAU); c.fill(); c.restore();
      c.drawImage(im, left, topY, FIG.w * FK, FIG.h * FK);
    });
    const aF = fin(s, 5, 9.0, 0.4) * a;
    focusMark(c, MC.F, aF * 0.9, false);
    T(c, aF, 'F', MC.F.x, MC.F.y - 26, C_IN, 24);
    T(c, fin(s, 5, 9.2, 0.4) * a, L('臉在 F 以內', 'Face inside F'), 852, 330, COL.white, 22);
    T(c, fin(s, 5, 10.6, 0.4) * a, L('正立放大的虛像', 'Upright, enlarged'), (p.x0 + p.x1) / 2, 454, C_VIR, 22);
  }
  function step5(c, s) {
    const u = s.u;
    sceneA(c, s, fin(s, 5, 0.2, 0.6));
    sceneB(c, s, fin(s, 5, 4.4, 0.6));
    sceneC(c, s, fin(s, 5, 8.6, 0.6));
    top(c, 0.3 + 0.7 * s.k, '曲面鏡在生活中', 'Curved mirrors in daily life');
    rich(c, fin(s, 5, 12.0, 0.6), isEn()
      ? [['Convex: ', COL.white], ['wide view', C_AI], ['　Concave: ', COL.white], ['gathers light', C_IN], [', ', COL.white], ['enlarges close objects', C_VIR]]
      : [['凸面鏡：', COL.white], ['視野大', C_AI], ['　凹面鏡：', COL.white], ['聚光', C_IN], ['、', COL.white], ['近看放大', C_VIR]], 480, BOT_Y, COL.yellow);
    void u;
  }

  /* 檢查用（不影響畫面） */
  const focusErr = (M, rays) => rays.map(b => +distLine(M.F, b.P, b.r).toFixed(2));
  window.OB2Mirror = {
    reflect, angDeg, mirrorDef, bounce, arcPt, normalAt, meet,
    mirrors: { s1convex: M1V, s1concave: M1C, s2: M2, s3: M3M, s4: M4, s5road: MA, s5cooker: MB, s5makeup: MC },
    focus: { s2: M2.F, s3: M3M.F, s4: M4.F, s5cooker: MB.F, s5makeup: MC.F },
    fit: FIT,
    check: () => ({
      /* 反射定律：每條光線入射角＝反射角（差值應為 0） */
      lawMaxErr: Math.max.apply(null, [].concat(R1V, R1C, R2, R3, R3L, RB, [G4O.r1, G4O.r2, G4O.r3, G4I.r1, G4I.r2, G4I.r3, G2F.r1, G2F.r2, G2F.r3, G2N.r1, G2N.r2, G2N.r3]).map(b => Math.abs(b.ai - b.ar))),
      /* 第 2 步：反向延長線離虛焦點 F 的距離（px）；第 3 步：反射光離 F 的距離 */
      s2virtualF: focusErr(M2, R2), s3F: focusErr(M3M, R3),
      /* 第 2 步後半（凸鏡成像）：像點＝①③反向延長線交點；m＝像高／物高；miss2＝第 ② 條光線（延長線）離像點的距離（px）；
         miss1F＝第 ① 條延長線離虛焦點 F 的距離；between＝像在鏡面與 F 之間；sweep＝物體由遠滑到近（41 個位置）倍率的範圍 */
      s2img: (() => {
        const one = G => ({ obj: G.tip, I: { x: +G.I.x.toFixed(2), y: +G.I.y.toFixed(2) }, m: +G.m.toFixed(4), miss2: +G.miss2.toFixed(3), miss1F: +G.miss1F.toFixed(3),
          upright: G.I.y < M2.V.y, smaller: G.m < 1, virtual: G.I.x > M2.V.x, between: G.I.x > M2.V.x && G.I.x < M2.F.x,
          lawErr: Math.max(Math.abs(G.r1.ai - G.r1.ar), Math.abs(G.r2.ai - G.r2.ar), Math.abs(G.r3.ai - G.r3.ar)) });
        const sw = []; for (let i = 0; i <= 40; i++) sw.push(rays2(lerp(OX2_FAR, OX2_NEAR, i / 40)));
        return { far: one(G2F), near: one(G2N),
          sweep: { mMin: +Math.min.apply(null, sw.map(g => g.m)).toFixed(4), mMax: +Math.max.apply(null, sw.map(g => g.m)).toFixed(4),
            maxMiss2: +Math.max.apply(null, sw.map(g => g.miss2)).toFixed(3),
            allUprightSmallerBetween: sw.every(g => g.I.y < M2.V.y && g.m < 1 && g.I.x > M2.V.x && g.I.x < M2.F.x) } };
      })(),
      /* 第 3 步探照燈：反射光與主軸的夾角（度，應接近 0） */
      s3beamDeg: R3L.map(b => +(Math.atan2(b.r.y, -b.r.x) / DEG).toFixed(2)),
      s2angles: { ai: DEMO2.ai, ar: DEMO2.ar }, s3angles: { ai: DEMO3.ai, ar: DEMO3.ar },
      /* 第 4 步：像點、放大率、第 2 條光線偏差、第 1 條光線離 F */
      s4out: { obj: G4O.tip, I: G4O.I, m: (G4O.I.y - M4.V.y) / -OBJ_H, miss2: G4O.miss2, miss1F: G4O.miss1F, real: G4O.I.x < M4.V.x },
      s4in: { obj: G4I.tip, I: G4I.I, m: (G4I.I.y - M4.V.y) / -OBJ_H, miss2: G4I.miss2, miss1F: G4I.miss1F, virtual: G4I.I.x > M4.V.x },
      s5road: { convexEdgeDeg: [FAN_CVX[0], FAN_CVX[FAN_CVX.length - 1]].map(q => +(Math.atan2(q.r.y, q.r.x) / DEG).toFixed(1)),
        flatEdgeDeg: FLAT_A.map(q => +(Math.atan2(q.r.y, q.r.x) / DEG).toFixed(1)) },
      s5cooker: { hitsPot: RB_HIT.map(t => t != null), F: MB.F },
      s5makeup: { m: IMG_C.m, I: IMG_C.I, mirrorX: MC.V.x, F: MC.F, eye: EYE_C }
    })
  };

  W5.register('ob2_mirror', {
    canvas: 'cvs-ob2_mirror',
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
