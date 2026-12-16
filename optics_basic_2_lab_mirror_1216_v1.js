/* ==================================================================
   optics_basic_2_lab_mirror_1216_v1.js ｜ 光學二 分頁 1「凹凸面鏡」（id=mirror）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'mirror', tab:'mirror' }) → 桌台 #lab-mirror；測試 window.OB2MirrorLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540：主軸水平（y＝250）；曲面鏡固定在右側（頂點 V＝(590, 250)、半徑 R＝340、口徑上下各 76 px），
     反光面朝左。凹面鏡：C 在 V 左邊 340 px、F 在 170 px；凸面鏡：C、F 在鏡子後面（右邊）。
   學生可改（都在畫布內）：
     拖物體（白色箭頭，高 38 px，同動畫）左右移動：只沿主軸，離鏡面 50～550 px（不能穿過鏡子）；
     「鏡子」分段鈕：凹面鏡／凸面鏡（物體位置保持）。
   物理（複製自動畫 optics_basic_2_mirror_1216_v1.js 的 mirrorDef／hitMirror／normalAt／bounce，不改原檔）：
     三條主要光線都從物體尖端出發，先解「光線與圓」的交點求入射點 P，法線 n 沿半徑（C 與 P 的連線），
     反射一律 r＝d − 2(d·n)n。① 平行主軸；② 過 F（凹鏡）／對準 F（凸鏡）；③ 射到鏡心 V。
     像點＝① 與 ③ 反射光（或反向延長線）的交點：交點在反射光的前方＝實像（光真的會聚），在後方＝虛像。
     正立／倒立看像點在主軸上方或下方；倍率＝像點離主軸的高度 ÷ 物高（±5% 內寫「和物差不多大」）。
     ② 打在鏡面口徑以外時不畫（光太斜，打不到這面鏡子），圖例寫明。② 畫出來時離像點的距離列在 check()。
     凹鏡物離 F 太近（|物距 − f| < 12 px）：① ③ 反射光幾乎平行、交點在極遠處 → 不畫像，標「平行光，不成像」，
       只畫反射光到畫布邊。像點在畫布外（離鏡子很遠、很大）：光線畫到畫布邊，標「像在畫面外」。
   顏色（同動畫）：入射光黃、反射光珊瑚、物體白色實線箭頭、實像淡珊瑚實線箭頭、
     虛像與反向延長線淡青虛線並標「虛像」、焦點 F（凹鏡）黃色發光圈／（凸鏡）淡青虛線圈、C 淡灰小點。畫布字 ≥ 22px。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_IN = COL.yellow, C_OUT = COL.coral, C_DIM = COL.dim, C_VIR = '#9fe3f5', C_REAL = '#ffb08a', C_OBJ = COL.white;

  /* ── 版面 ── */
  const VX = 590, AY = 250, RAD = 340, HALF = 76, OBJ_H = 38;
  const PMIN = 50, PMAX = 550, ZONE = 12;              /* 物距範圍；F 附近 ±12 px 視為「平行光，不成像」 */
  const STRIP_Y = 474, SEG = { x0: 420, y: 506, w: 120, h: 40 };
  const VIEW = { x0: 14, x1: 946, y0: 14, y1: STRIP_Y - 10 };   /* 像要整個落在這裡才畫 */
  const HAND_DY = 36;                                  /* 把手在物體尖端上方 36 px */
  const INIT = { p: 420, convex: false };

  /* ═════ 向量（複製自動畫） ═════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));                      /* r＝d − 2(d·n)n */
  const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / DEG;
  const distLine = (Q, Pp, r) => Math.abs(cross(sub(Q, Pp), unit(r)));
  /* 兩條直線 P1+s·r1、P2+t·r2 的交點，連同 s、t（s＞0＝在 P1 的反射光前方） */
  function meetST(P1, r1, P2, r2) {
    const den = cross(r1, r2); if (Math.abs(den) < 1e-12) return null;
    const w = sub(P2, P1), s = cross(w, r2) / den, t = cross(w, r1) / den;
    return { s, t, I: add(P1, mul(r1, s)) };
  }

  /* ═════ 曲面鏡（複製自動畫：圓弧、法線沿半徑） ═════ */
  function mirrorDef(type, V, f, R, half) {
    const cc = type === 'concave';
    const C = cc ? add(V, mul(f, R)) : sub(V, mul(f, R));
    return { type, V, f, R, half, C, t: V2(-f.y, f.x), F: add(V, mul(f, cc ? R / 2 : -R / 2)) };
  }
  const normalAt = (M, Pp) => (M.type === 'concave' ? unit(sub(M.C, Pp)) : unit(sub(Pp, M.C)));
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
  function bounce(M, O, d) {
    d = unit(d);
    const Pp = hitMirror(M, O, d); if (!Pp) return null;
    const n = normalAt(M, Pp), r = reflect(d, n);
    return { O, d, P: Pp, n, r, ai: angDeg(mul(d, -1), n), ar: angDeg(r, n) };
  }
  const MIR = {
    concave: mirrorDef('concave', V2(VX, AY), V2(-1, 0), RAD, HALF),
    convex: mirrorDef('convex', V2(VX, AY), V2(-1, 0), RAD, HALF)
  };
  const FOC = RAD / 2;

  /* ═════ 解一個狀態 ═════ */
  const CACHE = new Map();
  function solve(p, convex) {
    const key = (convex ? 'X' : 'C') + p;
    if (CACHE.has(key)) return CACHE.get(key);
    const M = convex ? MIR.convex : MIR.concave, ox = VX - p, tip = V2(ox, AY - OBJ_H);
    const r1 = bounce(M, tip, V2(1, 0));                                   /* ① 平行主軸 */
    const inF = !convex && ox > M.F.x;                                     /* 凹鏡：物在 F 內 */
    const r2 = bounce(M, tip, convex ? sub(M.F, tip) : inF ? sub(tip, M.F) : sub(M.F, tip));   /* ② 過 F／對準 F */
    const r3 = bounce(M, tip, sub(M.V, tip));                              /* ③ 射到鏡心 V */
    const zone = !convex && Math.abs(p - FOC) < ZONE;
    const res = { p, convex, M, ox, tip, r1, r2, r3, zone, pos: convex ? 'front' : zone ? 'atF' : inF ? 'in' : 'out' };
    const X = meetST(r1.P, r1.r, r3.P, r3.r);
    res.meet = X;
    if (zone || !X) { res.kind = 'par'; res.I = null; }
    else {
      res.kind = X.s > 0 && X.t > 0 ? 'real' : 'virtual';
      res.I = X.I; res.m = (AY - X.I.y) / OBJ_H; res.mag = Math.abs(res.m);
      res.upright = res.m > 0;
      res.size = Math.abs(res.mag - 1) <= 0.05 ? 'same' : res.mag > 1 ? 'big' : 'small';
      res.vis = X.I.x >= VIEW.x0 && X.I.x <= VIEW.x1 && X.I.y >= VIEW.y0 && X.I.y <= VIEW.y1;
      res.miss2 = r2 ? distLine(X.I, r2.P, r2.r) : null;
    }
    if (CACHE.size > 2000) CACHE.clear();
    CACHE.set(key, res);
    return res;
  }

  /* ═════ 畫法（複製自動畫：drawMirror、axisLine、head、focusMark、dotMark、stick） ═════ */
  function drawMirror(c, M) {
    const cc = M.type === 'concave', toV = cc ? mul(M.f, -1) : M.f, th0 = Math.atan2(toV.y, toV.x), pm = Math.asin(M.half / M.R);
    const rIn = cc ? M.R : M.R - 12, rOut = cc ? M.R + 12 : M.R;
    c.save();
    c.beginPath(); c.arc(M.C.x, M.C.y, rOut, th0 - pm, th0 + pm); c.arc(M.C.x, M.C.y, rIn, th0 + pm, th0 - pm, true); c.closePath();
    c.fillStyle = '#4f625a'; c.fill(); c.clip();
    const bx = M.V.x, by = M.V.y, ext = M.half + 40;
    c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
    for (let k = -ext * 2; k <= ext * 2; k += 10) { c.moveTo(bx + k - ext, by - ext); c.lineTo(bx + k + ext, by + ext); }
    c.stroke(); c.restore();
    c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
    c.beginPath(); c.arc(M.C.x, M.C.y, M.R, th0 - pm, th0 + pm); c.stroke(); c.restore();
  }
  function axisLine(c) {
    c.save(); c.setLineDash([12, 8]); c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(14, AY); c.lineTo(946, AY); c.stroke(); c.restore();
  }
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function focusMark(c, Pp, virtual) {
    if (!virtual) W5.glow(c, Pp.x, Pp.y, 30, C_IN, 0.55);
    c.save(); c.lineWidth = 3;
    if (virtual) { c.setLineDash([4, 4]); c.strokeStyle = C_VIR; c.beginPath(); c.arc(Pp.x, Pp.y, 9, 0, TAU); c.stroke(); }
    else { c.fillStyle = C_IN; c.beginPath(); c.arc(Pp.x, Pp.y, 6.5, 0, TAU); c.fill(); c.strokeStyle = COL.white; c.beginPath(); c.arc(Pp.x, Pp.y, 11, 0, TAU); c.stroke(); }
    c.restore();
  }
  function dotMark(c, Pp, col, r) { c.save(); c.beginPath(); c.arc(Pp.x, Pp.y, r || 5, 0, TAU); c.fillStyle = col; c.fill(); c.restore(); }
  function stick(c, base, tip, col, dashed, lw) {
    if (len(sub(tip, base)) < 3) return;
    const u = unit(sub(tip, base)), e = sub(tip, mul(u, 12));
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 5; c.lineCap = 'round';
    if (dashed) c.setLineDash([8, 6]);
    c.beginPath(); c.moveTo(base.x, base.y); c.lineTo(e.x, e.y); c.stroke(); c.restore();
    c.save();
    if (dashed) { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tip.x, tip.y);
      c.lineTo(e.x - u.y * 9 - u.x * 2, e.y + u.x * 9 - u.y * 2); c.lineTo(e.x + u.y * 9 - u.x * 2, e.y - u.x * 9 - u.y * 2); c.closePath(); c.stroke(); }
    else head(c, sub(tip, mul(u, 6)), u, col, 12);
    c.restore();
  }
  /* 光線段（實線，可在 arrowAt 處畫箭頭、尾端淡出） */
  function ray(c, p0, p1, col, arrowAt, fade, lw) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    const u = mul(v, 1 / L0);
    c.save(); c.lineCap = 'round'; c.lineWidth = lw || 3.5;
    let st = col;
    if (fade) { const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y); g.addColorStop(0, col); g.addColorStop(0.7, col); g.addColorStop(1, W5.rgba(col, 0.08)); st = g; }
    c.strokeStyle = st; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    if (arrowAt != null && L0 > 40) head(c, add(p0, mul(u, arrowAt * L0)), u, col, 10);
    c.restore();
  }
  function dash(c, p0, p1, col, lw, pat) {
    c.save(); c.setLineDash(pat || [7, 6]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.restore();
  }
  /* 從 P 沿 r 走到畫面（0..960 × 0..STRIP_Y）邊界的長度 */
  function toEdge(Pp, r) {
    let t = 1e5;
    if (r.x > 1e-9) t = Math.min(t, (960 - Pp.x) / r.x);
    if (r.x < -1e-9) t = Math.min(t, -Pp.x / r.x);
    if (r.y > 1e-9) t = Math.min(t, (STRIP_Y - Pp.y) / r.y);
    if (r.y < -1e-9) t = Math.min(t, -Pp.y / r.y);
    return Math.max(0, t);
  }
  /* 放字：候選中心點裡，挑第一個不壓到線、不壓到別的字、不出畫面的 */
  function segHitsBox(p0, p1, x0, y0, x1, y1) {
    let t0 = 0, t1 = 1; const dx = p1.x - p0.x, dy = p1.y - p0.y;
    const ps = [-dx, dx, -dy, dy], qs = [p0.x - x0, x1 - p0.x, p0.y - y0, y1 - p0.y];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(ps[i]) < 1e-9) { if (qs[i] < 0) return false; }
      else { const r = qs[i] / ps[i]; if (ps[i] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; }
    }
    return true;
  }
  const boxHit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  function place(cands, w, h, L, mg) {
    mg = mg == null ? 4 : mg;
    let best = null, bs = 1e9;
    for (const C of cands) {
      const bx = { x0: C.x - w / 2, x1: C.x + w / 2, y0: C.y - h / 2, y1: C.y + h / 2 };
      if (bx.x0 < 8 || bx.x1 > 952 || bx.y0 < 6 || bx.y1 > STRIP_Y - 4) continue;
      const sc = L.segs.filter(sg => segHitsBox(sg[0], sg[1], bx.x0 - mg, bx.y0 - mg, bx.x1 + mg, bx.y1 + mg)).length
        + 100 * L.boxes.filter(b => boxHit(b, bx)).length;
      if (sc < bs) { bs = sc; best = C; } if (sc === 0) break;
    }
    best = best || cands[0];
    L.boxes.push({ x0: best.x - w / 2 - 4, x1: best.x + w / 2 + 4, y0: best.y - h / 2 - 2, y1: best.y + h / 2 + 2 });
    return best;
  }
  function pillAt(c, str, x, y, col) {
    const w = W5.tw(c, str, 22) + 24, h = 36;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.restore();
    UI.lab(c, str, x, y, col, 22);
  }
  const sgd = S => Object.assign({}, SEG, { idx: S.convex ? 1 : 0, col: C_IN, label: T('鏡子', 'Mirror'), opts: [T('凹面鏡', 'Concave'), T('凸面鏡', 'Convex')] });

  function draw(c, S) {
    const R = solve(S.p, S.convex), M = R.M, tip = R.tip, base = V2(R.ox, AY);
    const L = { segs: [], boxes: [] };
    axisLine(c);
    /* 光線（只畫在畫面區，不壓到下方操作列） */
    c.save(); c.beginPath(); c.rect(0, 0, 960, STRIP_Y); c.clip();
    const list = [R.r1, R.r2, R.r3];
    list.forEach((b, k) => {
      if (!b) return;
      let Lout;
      if (R.kind === 'real' && R.vis) Lout = Math.min(toEdge(b.P, b.r), len(sub(R.I, b.P)) + 70);
      else if (R.kind === 'virtual') Lout = Math.min(toEdge(b.P, b.r), 240);
      else Lout = toEdge(b.P, b.r);
      const q = add(b.P, mul(b.r, Lout));
      ray(c, b.O, b.P, C_IN, 0.5);
      ray(c, b.P, q, C_OUT, R.kind === 'real' ? 0.3 : 0.45, true);
      L.segs.push([b.O, b.P], [b.P, q]);
      /* 反向延長（淡青虛線） */
      if (R.kind === 'virtual') {
        let back = R.vis ? len(sub(R.I, b.P)) + 22 : toEdge(b.P, mul(b.r, -1));
        if (S.convex && k === 0) back = Math.max(back, len(sub(M.F, b.P)) + 22);     /* ① 的延長線過 F */
        const e = sub(b.P, mul(b.r, back));
        dash(c, b.P, e, C_VIR, 2.5); L.segs.push([b.P, e]);
      }
    });
    /* ② 是沿著「過 F」那條線：凹鏡 F 內從 F 畫到物；凸鏡從入射點畫到鏡後的 F（淡灰虛線） */
    if (R.r2 && R.pos === 'in') { dash(c, M.F, tip, C_DIM, 2, [5, 6]); L.segs.push([M.F, tip]); }
    if (R.r2 && S.convex) { dash(c, R.r2.P, M.F, C_DIM, 2, [5, 6]); L.segs.push([R.r2.P, M.F]); }
    c.restore();
    /* F、C、鏡子 */
    focusMark(c, M.F, S.convex);
    dotMark(c, M.C, C_DIM, 5);
    drawMirror(c, M);
    L.boxes.push({ x0: VX - 16, x1: VX + 18, y0: AY - HALF - 6, y1: AY + HALF + 6 });   /* 字不壓到鏡子 */
    /* 像 */
    if (R.I && R.vis) {
      const ib = V2(R.I.x, AY);
      if (R.kind === 'real') stick(c, ib, R.I, C_REAL, false, 5); else stick(c, ib, R.I, C_VIR, true, 4);
      L.segs.push([ib, R.I]);
    }
    /* 物體＋把手 */
    stick(c, base, tip, C_OBJ, false, 5);
    L.segs.push([base, tip]);
    const hy = tip.y - HAND_DY, on = !!(S.drag && S.drag.what === 'obj'), hov = S.hover === 'obj';
    UI.handle(c, R.ox, hy, C_OBJ, T('物體', 'Object'), hy - 36, on, hov, 'lr');
    const nw = W5.tw(c, T('物體', 'Object'), 22);
    L.boxes.push({ x0: R.ox - 50, x1: R.ox + 50, y0: hy - 20, y1: hy + 20 }, { x0: R.ox - nw / 2 - 4, x1: R.ox + nw / 2 + 4, y0: hy - 52, y1: hy - 20 });
    /* 鏡子名稱（鏡子下方） */
    const mName = S.convex ? T('凸面鏡', 'Convex mirror') : T('凹面鏡', 'Concave mirror');
    const mw = W5.tw(c, mName, 24), my = AY + HALF + 32;
    UI.lab(c, mName, VX + 8, my, COL.white, 24);
    L.boxes.push({ x0: VX + 8 - mw / 2 - 4, x1: VX + 8 + mw / 2 + 4, y0: my - 17, y1: my + 17 });
    /* F、C 標字（避開光線） */
    const fc = S.convex ? C_VIR : C_IN;
    const around = P0 => [V2(P0.x, AY + 28), V2(P0.x, AY - 28), V2(P0.x + 24, AY + 26), V2(P0.x - 24, AY + 26), V2(P0.x + 24, AY - 26), V2(P0.x - 24, AY - 26), V2(P0.x, AY + 50), V2(P0.x, AY - 50)];
    const fP = place(around(M.F), 22, 26, L, 2); UI.lab(c, 'F', fP.x, fP.y, fc, 24);
    const cC = around(M.C).map(q => V2(Math.min(q.x, 936), q.y));
    const cP = place(cC, 22, 26, L, 2); UI.lab(c, 'C', cP.x, cP.y, C_DIM, 24);
    /* 像的標字／提示 */
    if (R.kind === 'par') {
      const str = T('平行光，不成像', 'Parallel light: no image'), w = W5.tw(c, str, 22) + 24;
      const sp = place([V2(220, AY + 150), V2(220, AY + 112), V2(300, AY + 175), V2(220, 90), V2(140, AY + 150)], w, 36, L, 4);
      pillAt(c, str, sp.x, sp.y, C_IN);
    } else if (!R.vis) {
      const left = R.kind === 'real';
      const str = left ? T('← 像在畫面外（很遠、很大）', '← Image off screen (far, large)') : T('像在畫面外（很遠、很大）→', 'Image off screen (far, large) →');
      const w = W5.tw(c, str, 22) + 24, x = left ? 14 + w / 2 : 946 - w / 2;
      const cands = left ? [V2(x, AY + 175), V2(x, AY + 140), V2(x, 60), V2(x, AY + 205)] : [V2(x, 40), V2(x, 80), V2(x, AY + 130), V2(x, AY + 175)];
      const sp = place(cands, w, 36, L, 4);
      pillAt(c, str, sp.x, sp.y, left ? C_REAL : C_VIR);
    } else {
      const str = R.kind === 'real' ? T('實像', 'Real image') : T('虛像', 'Virtual image'), col = R.kind === 'real' ? C_REAL : C_VIR;
      const w = W5.tw(c, str, 24) + 6, I = R.I, dn = I.y > AY;
      /* 候選：先貼著像的尖端外側，再往外、往兩旁找；離尖端較遠時畫一條細引線指回像 */
      const sg = dn ? 1 : -1, cands = [];
      const dxs = [0, w / 2 + 16, -(w / 2 + 16), w / 2 + 50, -(w / 2 + 50)];
      [28, 54, 82, 112, 142].forEach(dy => dxs.forEach(dx => cands.push(V2(I.x + dx, I.y + sg * dy))));
      [1, -1].forEach(k => cands.push(V2(I.x + k * (w / 2 + 18), (I.y + AY) / 2)));
      cands.push(V2(I.x, AY - sg * 30), V2(I.x, AY - sg * 58));
      const cc = cands.map(q => V2(clamp(q.x, 10 + w / 2, 950 - w / 2), q.y));
      const sp = place(cc, w, 28, L, 3);
      const gx = clamp(I.x, sp.x - w / 2, sp.x + w / 2), gy = clamp(I.y, sp.y - 14, sp.y + 14);
      if (Math.hypot(I.x - gx, I.y - gy) > 30) {
        c.save(); c.strokeStyle = W5.rgba(col, 0.75); c.lineWidth = 1.5; c.setLineDash([3, 4]);
        c.beginPath(); c.moveTo(gx, gy + (gy < I.y ? 4 : gy > I.y ? -4 : 0)); c.lineTo(I.x, I.y); c.stroke(); c.restore();
      }
      UI.lab(c, str, sp.x, sp.y, col, 24);
    }
    /* 圖例（三條主要光線）：挑一個角落，壓到最少的線 */
    const lg = [
      [T('① 平行主軸', '① Parallel to axis'), COL.white],
      R.r2 ? [S.convex ? T('② 對準 F', '② Aimed at F') : T('② 過 F', '② Through F'), COL.white] : [T('② 太斜，打不到鏡面', '② Too steep: misses mirror'), C_DIM],
      [T('③ 射向鏡心', '③ To mirror center'), COL.white]
    ];
    const lw = Math.max.apply(null, lg.map(q => W5.tw(c, q[0], 22))) + 28, lh = lg.length * 32 + 12;
    const corners = [V2(14, 14), V2(14, STRIP_Y - 10 - lh), V2(946 - lw, 14), V2(946 - lw, STRIP_Y - 10 - lh)];
    const lp = place(corners.map(q => V2(q.x + lw / 2, q.y + lh / 2)), lw, lh, L, 2);
    const lx = lp.x - lw / 2, ly = lp.y - lh / 2;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, lx, ly, lw, lh, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
    lg.forEach((q, i) => UI.lab(c, q[0], lx + 14, ly + 22 + i * 32, q[1], 22, 'left'));
    S._legend = { x0: lx, y0: ly, x1: lx + lw, y1: ly + lh, hits: L.segs.filter(sg => segHitsBox(sg[0], sg[1], lx, ly, lx + lw, ly + lh)).length };
    /* 下方操作列 */
    c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fillRect(0, STRIP_Y, 960, 540 - STRIP_Y);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, STRIP_Y); c.lineTo(960, STRIP_Y); c.stroke(); c.restore();
    UI.segs(c, sgd(S));
  }

  /* ═════ 指標 ═════ */
  function hit(S, x, y) {
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'mir', idx: si };
    const ox = VX - S.p, ty = AY - OBJ_H, hy = ty - HAND_DY;
    if (Math.hypot(x - ox, y - hy) <= UI.HIT || (Math.abs(x - ox) <= 26 && y >= ty - 12 && y <= AY + 14)) return { what: 'obj', off: x - ox };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.p, S.convex].join();
    if (d.what === 'mir') { const i = UI.segHit(sgd(S), x, SEG.y); if (i >= 0) S.convex = i === 1; }
    else if (d.what === 'obj') S.p = Math.round(clamp(VX - (x - d.off), PMIN, PMAX));
    return [S.p, S.convex].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  /* ═════ 結果框 ═════ */
  const fmtM = m => (m >= 10 ? m.toFixed(0) : m >= 1.995 ? m.toFixed(1) : m.toFixed(2));
  function words(R) {
    if (R.kind === 'par') return null;
    return {
      kind: R.kind === 'real' ? T('實像', 'real image') : T('虛像', 'virtual image'),
      ori: R.upright ? T('正立', 'upright') : T('倒立', 'inverted'),
      size: R.size === 'same' ? T('和物差不多大', 'about the same size') : R.size === 'big' ? T('放大', 'enlarged') : T('縮小', 'smaller')
    };
  }
  function cLine(R) {
    if (R.convex) return T('凸面鏡：物放在哪裡，都是正立、縮小的虛像；物越靠近鏡子，像越大一點，但還是比物小',
      'Convex mirror: wherever the object is, the image is upright, smaller and virtual; closer object → slightly bigger image, still smaller');
    if (R.kind === 'par') return T('物正好在 F：反射光彼此平行射出（像探照燈），交不到一點', 'Object right at F: the reflected rays leave parallel (like a searchlight) and never meet');
    if (R.pos === 'in') return T('物在 F 內：反射光散開，延長線在鏡子後面交於一點（化妝鏡）', 'Object inside F: the rays spread out; their extensions meet behind the mirror (makeup mirror)');
    if (R.size === 'same') return T('物在 C 附近 → 像和物差不多大', 'Object near C → image about the same size');
    if (R.p > RAD) return T('物在 C 外（比 C 離鏡子遠）→ 像比物小', 'Object beyond C (farther than C) → image smaller than the object');
    return T('物在 C 與 F 之間 → 像比物大', 'Object between C and F → image larger than the object');
  }
  function result(S) {
    const R = solve(S.p, S.convex), w = words(R);
    let l1;
    if (!w) l1 = T('像：<b class="lw-y">平行光，不成像</b>', 'Image: <b class="lw-y">parallel light, no image</b>');
    else {
      const kc = R.kind === 'real' ? 'lw-p' : 'lw-c';
      l1 = T(`像：<b class="lw-y">${w.ori}</b>、<b class="lw-y">${w.size}</b>的<b class="${kc}">${w.kind}</b>（像高約是物高的 <b>${fmtM(R.mag)}</b> 倍）`,
        `Image: <b class="lw-y">${w.ori}</b>, <b class="lw-y">${w.size}</b> <b class="${kc}">${w.kind}</b> (about <b>${fmtM(R.mag)}</b> × the object’s height)`);
      if (!R.vis) l1 += T('　<span class="lw-c">像在畫面外</span>', '　<span class="lw-c">off screen</span>');
    }
    let l2;
    if (S.convex) l2 = T('物的位置：在鏡子前方（凸面鏡的 F、C 都在鏡子後面）', 'Object: in front of the mirror (a convex mirror’s F and C are behind it)');
    else {
      const ps = R.pos === 'atF' ? T('正好在 F', 'right at F') : R.pos === 'in' ? T('在 F 內', 'inside F') : T('在 F 外', 'outside F');
      l2 = T(`物的位置：<b class="lw-y">${ps}</b>`, `Object: <b class="lw-y">${ps}</b>`);
    }
    return `<div>${l1}</div><div>${l2}</div><div><span class="lw-c">${cLine(R)}</span></div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null }, INIT);
  const api = make({
    key: 'mirror', tab: 'mirror',
    titleZh: '動手做：物體移一移，像怎麼變？', titleEn: 'Try it: move the object — how does the image change?',
    subZh: '用手拖物體（白色箭頭）左右移動，看三條主要光線怎麼反射、像在哪裡；再用圖下方的按鈕換成凸面鏡比一比。',
    subEn: 'Drag the object (white arrow) left and right; watch how the three main rays reflect and where the image forms. Then switch to the convex mirror with the buttons under the picture.',
    tipZh: '把物體拖到不同位置，看像怎麼變？', tipEn: 'Drag the object to different places: how does the image change?',
    init() { return fresh(); }, touchNone: true,
    controls() { return []; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const R = solve(S.p, S.convex); return { p: S.p, convex: S.convex, kind: R.kind, pos: R.pos, upright: R.upright, size: R.size, m: R.m == null ? null : +R.m.toFixed(3), vis: R.vis, ray2: !!R.r2 }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  /* ═════ 檢查 ═════ */
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    try {
      let lawMax = 0, nrmMax = 0, miss = [], bad = [], m2 = 0, m2p = null, ray4 = 0, nCase = 0, noR2 = [];
      const zoneP = [], parallelAt = [];
      [false, true].forEach(cv => {
        for (let p = PMIN; p <= PMAX; p++) {
          const R = solve(p, cv); nCase++;
          if (!R.r1 || !R.r3) { miss.push((cv ? '凸' : '凹') + p); continue; }
          [R.r1, R.r2, R.r3].forEach(b => {
            if (!b) return;
            lawMax = Math.max(lawMax, Math.abs(b.ai - b.ar));
            nrmMax = Math.max(nrmMax, Math.abs(cross(b.n, unit(sub(R.M.C, b.P)))));
          });
          if (!R.r2) noR2.push(p);
          if (R.kind === 'par') { zoneP.push(p); continue; }
          if (R.miss2 != null && R.vis && R.miss2 > m2) { m2 = R.miss2; m2p = (cv ? '凸' : '凹') + p; }
          /* 第四條光（打在鏡面上 h＝物高一半的點）也要經過像點附近 */
          const b4 = bounce(R.M, R.tip, sub(V2(R.M.V.x, AY - OBJ_H / 2), R.tip));
          if (b4 && R.vis) ray4 = Math.max(ray4, distLine(R.I, b4.P, b4.r));
          if (cv) { if (!(R.kind === 'virtual' && R.upright && R.size === 'small')) bad.push('凸' + p); }
          else {
            const exp = p > FOC ? 'real' : 'virtual';
            if (R.kind !== exp) bad.push('凹' + p + R.kind);
            if (R.kind === 'real' && R.upright) bad.push('凹' + p + '實像卻正立');
            if (R.kind === 'virtual' && !(R.upright && R.size === 'big')) bad.push('凹' + p + '虛像不是正立放大');
            if (R.kind === 'real' && p > RAD && R.size === 'big') bad.push('凹' + p + 'C外卻放大');
            if (R.kind === 'real' && p < RAD && R.size === 'small') bad.push('凹' + p + 'CF間卻縮小');
          }
        }
      });
      ok('每個位置（凹、凸，物距 50～550 px）① ③ 都打得到鏡面', miss.length === 0, miss.join(' ') || nCase + ' 組');
      ok('每一次反射：入射角＝反射角（r＝d−2(d·n)n）', lawMax < 1e-9, lawMax.toExponential(2));
      ok('法線沿半徑（與 C→P 平行）', nrmMax < 1e-12, nrmMax.toExponential(2));
      ok('凹鏡 F 外＝實像倒立、F 內＝虛像正立放大；凸鏡一律正立縮小虛像；C 外不放大、C～F 不縮小', bad.length === 0, bad.slice(0, 6).join(' '));
      ok('「平行光，不成像」區間＝|物距−f|<12 px', zoneP.length > 0 && zoneP.every(p => Math.abs(p - FOC) < ZONE) && zoneP.length === 23, zoneP[0] + '～' + zoneP[zoneP.length - 1]);
      /* 這個區間真的涵蓋「① ③ 反射光平行」的位置：區間兩側交點的前後（實／虛）已經不同 */
      const Ra = solve(Math.ceil(FOC - ZONE) - 1, false), Rb = solve(Math.floor(FOC + ZONE) + 1, false);
      let flip = null;
      for (let p = Math.ceil(FOC - ZONE); p <= FOC + ZONE; p += 0.25) { const M = MIR.concave, tip = V2(VX - p, AY - OBJ_H), X = meetST(bounce(M, tip, V2(1, 0)).P, bounce(M, tip, V2(1, 0)).r, bounce(M, tip, sub(M.V, tip)).P, bounce(M, tip, sub(M.V, tip)).r); const k = X && X.s > 0 ? 'R' : 'V'; if (flip == null) flip = { k, p }; else if (k !== flip.k && flip.at == null) flip.at = p; }
      ok('① ③ 反射光「平行」的位置落在這個區間內', Ra.kind === 'virtual' && Rb.kind === 'real' && flip && flip.at != null, '翻轉在物距 ' + (flip && flip.at) + ' px（f＝' + FOC + '）');
      /* 越靠近 F，像越遠、越大 */
      let monoBad = 0, prevD = null, prevM = null;
      for (let p = Math.floor(FOC + ZONE) + 1; p <= PMAX; p++) { const R = solve(p, false), d = VX - R.I.x; if (prevD != null && (d > prevD + 1e-9 || R.mag > prevM + 1e-9)) monoBad++; prevD = d; prevM = R.mag; }
      prevD = null; prevM = null;
      for (let p = Math.ceil(FOC - ZONE) - 1; p >= PMIN; p--) { const R = solve(p, false), d = R.I.x - VX; if (prevD != null && (d > prevD + 1e-9 || R.mag > prevM + 1e-9)) monoBad++; prevD = d; prevM = R.mag; }
      ok('凹鏡：物越靠近 F，像離鏡子越遠、越大（兩側都是）', monoBad === 0, monoBad);
      let cvBad = 0; prevM = null;
      for (let p = PMAX; p >= PMIN; p--) { const R = solve(p, true); if (prevM != null && R.mag < prevM - 1e-9) cvBad++; if (R.I.x < VX || R.I.x > MIR.convex.F.x) cvBad++; prevM = R.mag; }
      ok('凸鏡：像在鏡面與 F 之間；物越近，像越大（仍小於物）', cvBad === 0, cvBad);
      ok('② 畫出來時離像點 ≤ 6.5 px（口徑邊緣的球面像差）', m2 <= 6.5, m2.toFixed(2) + ' px @' + m2p);
      ok('獨立驗算：第四條光（打在鏡面半物高處）通過像點 ≤ 3 px（球面像差）', ray4 <= 3, ray4.toFixed(3) + ' px');
      const Rc = solve(RAD, false);
      ok('物在 C：倒立、和物差不多大的實像（±5%）', Rc.kind === 'real' && !Rc.upright && Rc.size === 'same', '倍率 ' + Rc.mag.toFixed(3));
      ok('② 打不到鏡面只發生在 F 附近（像在畫面外或極大）', noR2.every(p => { const R = solve(p, false); return R.kind === 'par' || !R.vis || R.mag > 2; }), noR2.length ? noR2[0] + '～' + noR2[noR2.length - 1] : '無');
      /* 結果框和計算一致 */
      const txtBad = [];
      [[460, false], [RAD, false], [250, false], [200, false], [FOC, false], [FOC + 11, false], [FOC - 11, false], [100, false], [50, false], [460, true], [60, true]].forEach(q => {
        Object.assign(S, { p: q[0], convex: q[1] }); const R = solve(q[0], q[1]), t = result(S).replace(/<[^>]+>/g, ''), w = words(R);
        if (!w) { if (!/平行光，不成像|parallel light, no image/.test(t)) txtBad.push(q.join()); return; }
        if (t.indexOf(w.kind) < 0 || t.indexOf(w.ori) < 0 || t.indexOf(w.size) < 0) txtBad.push(q.join());
        if (q[1] && !/正立、縮小的虛像|upright, smaller virtual image/.test(t)) txtBad.push(q.join() + '凸');
      });
      ok('結果框文字＝計算結果（實／虛、正／倒、大小、位置）', txtBad.length === 0, txtBad.join(' '));
      /* 字：≥ 22px、不出畫布、不重疊；圖例不壓到光線 */
      if (typeof document !== 'undefined') {
        const cvs = document.createElement('canvas'); cvs.width = 960; cvs.height = 540; const c = cvs.getContext('2d');
        let small = 0, outB = 0, ovl = [], lgHit = [], nDraw = 0;
        [false, true].forEach(cv => { for (let p = PMIN; p <= PMAX; p += 2) {
          W5.debug = true; W5.boxes = []; Object.assign(S, { p, convex: cv, drag: null, hover: null }); c.clearRect(0, 0, 960, 540); draw(c, S); W5.debug = false; nDraw++;
          const B = W5.boxes.slice();
          B.forEach(b => { if (b.size < 22) small++; if (b.x0 < 0 || b.x1 > 960 || b.y0 < 0 || b.y1 > 540) outB++; });
          for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
            const a = B[i], b = B[j];
            if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) ovl.push(`${cv ? '凸' : '凹'}${p}:${a.str}／${b.str}`);
          }
          if (S._legend.hits) lgHit.push((cv ? '凸' : '凹') + p);
        } });
        ok('畫布字 ≥ 22px（' + nDraw + ' 個畫面）', small === 0, small);
        ok('畫布字不出畫布', outB === 0, outB);
        ok('畫布字不重疊', ovl.length === 0, ovl.slice(0, 4).join('；'));
        ok('圖例不壓到光線', lgHit.length === 0, lgHit.length + ' 個：' + lgHit.slice(0, 8).join(' '));
      }
      Object.assign(S, INIT);
      ok('亂拖 400 次：物體不穿過鏡子、守住範圍', UI.fuzz(S, 400, pointer, s => s.p >= PMIN && s.p <= PMAX && typeof s.convex === 'boolean') === 0);
      out.stats = { miss2Max: +m2.toFixed(2), ray4Max: +ray4.toFixed(3), zone: [zoneP[0], zoneP[zoneP.length - 1]], parallelAt: flip && flip.at, magAtC: +Rc.mag.toFixed(3) };
    } catch (e) { ok('例外', false, e && e.stack); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, stats: out.stats, results: out };
  }
  window.OB2MirrorLab = { check, S: api.S, solve: (p, convex) => solve(p, convex) };
})();
