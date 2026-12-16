/* ==================================================================
   optics_basic_2_lab_snell_1216_v1.js ｜ 光學二 分頁 3「大角快、小角慢」（id=snell）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'snell', tab:'snell' }) → 桌台 #lab-snell；測試 window.OB2SnellLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540：左邊光路圖（x 14～626、y 14～442，水平界面 y＝IY＝240，入射點 O＝(320, 240)），
     右邊「相對光速」面板（上、下兩半各對齊一層介質：名稱、相對光速、光速條（長度∝相對光速）、快／慢）。
   學生可改（都在畫布內）：
     拖黃色光源把手（繞 O 轉，離 O 170 px）＝入射角 0°～80°（整數度）；
     圖下方兩排分段鈕：「上層：空氣／水／玻璃」「下層：空氣／水／玻璃／鑽石」，選了立刻重算。
   物理（複製自動畫 optics_basic_2_snell_1216_v1.js 的 MED、refractDir（向量式），不改原檔）：
     相對光速：空氣 1、水 0.75、玻璃 0.67、鑽石 0.41（畫面只寫「相對光速」，不寫折射率）。
     折射方向用向量式算，等同 sin(折射角)／sin(入射角)＝v下／v上；check() 另用 asin 獨立驗算。
     光從慢進快（v下 > v上）時，sin(折射角) 會 > 1 的入射角算不出折射光：把手上限＝算得出折射光的最大整數角
       （floor(asin(v上／v下))，最多 80°），停在上限時畫布寫灰色小字「再斜，光出不去，只能到這裡」；不畫反射光，
       不出現「全反射」「臨界角」。切換介質時角度超過新上限就夾回上限。
     角度取整數度；兩個角四捨五入後相同、實際卻不同（小角度、兩種介質光速接近）時改顯示到小數一位，避免「大角 4°、小角 4°」。
   顏色（同動畫）：入射黃、折射珊瑚、法線白虛線、入射角青、折射角綠；快＝綠、慢＝珊瑚；偏向法線＝珊瑚字、偏離法線＝綠字。
   光點沿光線跑，速度∝該層相對光速（慢的那層光點走得慢、排得密）。不畫人、不畫手。畫布字 ≥ 22px（面板裡的字用 fitT 量過，最後字級記在 OB2SnellLab.fit）。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral;

  /* ── 介質（複製自動畫） ── */
  const MED = {
    air:     { zh: '空氣', en: 'Air', v: 1 },
    water:   { zh: '水', en: 'Water', v: 0.75 },
    glass:   { zh: '玻璃', en: 'Glass', v: 0.67 },
    diamond: { zh: '鑽石', en: 'Diamond', v: 0.41 }
  };
  const TOPS = ['air', 'water', 'glass'], BOTS = ['air', 'water', 'glass', 'diamond'];
  const mName = k => T(MED[k].zh, MED[k].en);

  /* ── 版面 ── */
  const DIA = { x0: 14, x1: 626, y0: 14, y1: 442 };
  const PAN = { x0: 642, x1: 946, y0: 14, y1: 442 };
  const IY = 240, O = { x: 320, y: IY };
  const RL_IN = 170, RL_OUT = 180, ARC = 56;
  const TH_MAX = 80;
  const STRIP_Y = 450, ROW_A = 472, ROW_B = 516, SEG_X0 = 170, SEG_H = 38;
  const K_PULSE = 110, P_GAP = 0.85;                                /* 光點：相對光速 1 時 110 px/s、每 0.85 s 一顆 */
  const INIT = { th: 40, top: 'air', bot: 'water' };

  /* ═════ 向量、折射（複製自動畫） ═════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const angN = d => Math.acos(Math.min(1, Math.abs(d.y) / len(d))) / DEG;
  function refractDir(d, N, v1, v2) {
    const eta = v2 / v1, ci = -dot(N, d), k = 1 - eta * eta * (1 - ci * ci);
    if (k < 0) return null;
    return unit(add(mul(d, eta), mul(N, eta * ci - Math.sqrt(k))));
  }

  /* ═════ 解一個狀態 ═════ */
  const thMaxOf = (top, bot) => {
    const r = MED[top].v / MED[bot].v;
    return r >= 1 ? TH_MAX : Math.min(TH_MAX, Math.floor(Math.asin(r) / DEG + 1e-9));
  };
  function solve(top, bot, th) {
    const v1 = MED[top].v, v2 = MED[bot].v;
    const d = V2(Math.sin(th * DEG), Math.cos(th * DEG));          /* 由左上往右下 */
    const N = V2(0, -1);                                            /* 指向入射那一側（上） */
    const t = refractDir(d, N, v1, v2);
    const th2 = t ? angN(t) : null;
    const same = top === bot;
    let verdict = 'none';
    if (t && !same && th > 0) verdict = v2 < v1 ? 'toward' : 'away';
    let big = null;                                                 /* 'top'／'bot'：角度比較大的那一層 */
    if (t && Math.abs(th2 - th) > 1e-9) big = th > th2 ? 'top' : 'bot';
    const fast = v1 === v2 ? null : v1 > v2 ? 'top' : 'bot';
    return { top, bot, th, v1, v2, d, t, th1: th, th2, same, verdict, big, fast, thMax: thMaxOf(top, bot) };
  }
  const cur = S => solve(S.top, S.bot, S.th);
  /* 顯示的角度：整數度；四捨五入後相同、實際不同時改到小數一位 */
  function angStr(R) {
    const a = Math.round(R.th1), b = Math.round(R.th2);
    if (a === b && Math.abs(R.th1 - R.th2) > 0.05) return [R.th1.toFixed(1) + '°', R.th2.toFixed(1) + '°'];
    return [a + '°', b + '°'];
  }

  /* ═════ 畫法（複製自動畫／範本：head、dash、angArc、ray、fillMed、pill、fitT） ═════ */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function dash(c, p0, p1, col, a, lw, pat) {
    c.save(); c.globalAlpha *= a; c.setLineDash(pat || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.restore();
  }
  function angArc(c, Oc, ua, ub, rad, col) {
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl;
    c.save();
    c.fillStyle = W5.rgba(col, 0.22); c.beginPath(); c.moveTo(Oc.x, Oc.y); c.arc(Oc.x, Oc.y, rad, a1, a2, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(Oc.x, Oc.y, rad, a1, a2, dl < 0); c.stroke();
    c.restore();
  }
  function ray(c, p0, p1, col, arrowAt, fade, lw) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    const u = mul(v, 1 / L0);
    c.save(); c.lineCap = 'round'; c.lineWidth = lw || 4;
    let st = col;
    if (fade) { const g = c.createLinearGradient(p0.x, p0.y, p1.x, p1.y); g.addColorStop(0, col); g.addColorStop(0.7, col); g.addColorStop(1, W5.rgba(col, 0.08)); st = g; }
    c.strokeStyle = st; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    if (arrowAt != null && L0 > 40) head(c, add(p0, mul(u, arrowAt * L0)), u, col, 11);
    c.restore();
  }
  /* 介質底色（複製自動畫 fillMed，多一種鑽石：淡紫＋晶面線） */
  function fillMed(c, kind, x0, x1, y0, y1) {
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    if (kind === 'air') { c.fillStyle = 'rgba(159,227,245,0.06)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    else if (kind === 'water') {
      c.fillStyle = 'rgba(52,120,170,0.42)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.strokeStyle = 'rgba(159,227,245,0.10)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const yy = y0 + 18 + (y1 - y0 - 30) * (i + 0.5) / 6, xx = x0 + 30 + W5.hash(i * 3.1 + 2) * Math.max(10, x1 - x0 - 120);
        c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 22, yy - 5, xx + 44, yy); c.quadraticCurveTo(xx + 66, yy + 5, xx + 88, yy); c.stroke();
      }
    } else if (kind === 'glass') {
      c.fillStyle = 'rgba(150,215,200,0.30)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.strokeStyle = 'rgba(230,255,250,0.13)'; c.lineWidth = 10;
      for (let xx = x0 - 60; xx < x1; xx += 140) { c.beginPath(); c.moveTo(xx, y1); c.lineTo(xx + (y1 - y0) * 0.5, y0); c.stroke(); }
    } else {
      c.fillStyle = 'rgba(190,175,255,0.30)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.strokeStyle = 'rgba(245,240,255,0.14)'; c.lineWidth = 2;
      const hgt = y1 - y0;
      for (let xx = x0 - hgt; xx < x1 + hgt; xx += 70) {
        c.beginPath(); c.moveTo(xx, y1); c.lineTo(xx + hgt * 0.58, y0); c.stroke();
        c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx + hgt * 0.58, y1); c.stroke();
      }
    }
    c.restore();
  }
  function pill(c, str, x, y, col, align) {
    const w = W5.tw(c, str, 22) + 24, h = 34, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.restore();
    UI.lab(c, str, x0 + w / 2, y, col, 22);
    return { x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 };
  }
  const pillW = (c, str) => W5.tw(c, str, 22) + 24;
  const FIT = {};
  function fitT(c, str, x, y, col, size, maxW, align, mono) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s, mono) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s, mono)), maxW };
    return UI.lab(c, str, x, y, col, s, align, mono);
  }
  const isEn = () => T('zh', 'en') === 'en';

  /* ═════ 標籤擺放（同 mirror 範本：候選點裡挑不壓線、不壓字、不出光路圖的） ═════ */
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
  function scoreBox(bx, L, mg) {
    let s = 0;
    if (bx.x0 < DIA.x0 + 6 || bx.x1 > DIA.x1 - 6 || bx.y0 < DIA.y0 + 4 || bx.y1 > DIA.y1 - 4) s += 1000;
    s += L.segs.filter(sg => segHitsBox(sg[0], sg[1], bx.x0 - mg, bx.y0 - mg, bx.x1 + mg, bx.y1 + mg)).length;
    s += 100 * L.boxes.filter(b => boxHit(b, bx)).length;
    L.circ.forEach(q => { const dx = Math.max(bx.x0 - q.x, 0, q.x - bx.x1), dy = Math.max(bx.y0 - q.y, 0, q.y - bx.y1); if (Math.hypot(dx, dy) < q.r) s += 10; });
    return s;
  }
  function place(cands, w, h, L, name) {
    let best = null, bs = 1e9;
    for (const C of cands) {
      const bx = { x0: C.x - w / 2, x1: C.x + w / 2, y0: C.y - h / 2, y1: C.y + h / 2 }, sc = scoreBox(bx, L, 3);
      if (sc < bs) { bs = sc; best = C; } if (sc === 0) break;
    }
    if (bs > 0) L.bad.push(name + ':' + bs);
    L.boxes.push({ x0: best.x - w / 2 - 3, x1: best.x + w / 2 + 3, y0: best.y - h / 2 - 2, y1: best.y + h / 2 + 2 });
    return best;
  }
  /* 固定位置的字：記成方框，也檢查有沒有壓到線 */
  function fixed(L, bx, name) {
    const sc = scoreBox(bx, L, 2); if (sc > 0) L.bad.push(name + ':' + sc);
    L.boxes.push({ x0: bx.x0 - 3, x1: bx.x1 + 3, y0: bx.y0 - 2, y1: bx.y1 + 2 });
  }

  /* ═════ 把手 ═════ */
  const srcOf = th => sub(O, mul(V2(Math.sin(th * DEG), Math.cos(th * DEG)), RL_IN));
  function rangePts(m) { const o = []; for (let a = 0; a < m; a += 4) o.push(srcOf(a)); o.push(srcOf(m)); return o; }

  /* ═════ 畫布內操作列 ═════ */
  function segW(c) {
    const all = BOTS.map(mName);
    return Math.max(100, Math.ceil(Math.max.apply(null, all.map(s => W5.tw(c, s, 22)))) + 30);
  }
  const _mc = () => (segW._c || (segW._c = document.createElement('canvas').getContext('2d')));
  function sgd(S, row, c) {
    const w = segW(c || _mc()), A = row === 'top';
    return { x0: SEG_X0, y: A ? ROW_A : ROW_B, w, h: SEG_H, opts: (A ? TOPS : BOTS).map(mName),
      idx: (A ? TOPS : BOTS).indexOf(A ? S.top : S.bot), col: C_IN, label: A ? T('上層', 'Top') : T('下層', 'Bottom') };
  }

  /* ═════ 畫 ═════ */
  function draw(c, S) {
    const R = cur(S), m = R.thMax, src = srcOf(S.th), [s1, s2] = angStr(R);
    const L = { segs: [], boxes: [], circ: [], bad: [] };
    const tEnd = add(O, mul(R.t, RL_OUT));
    /* 光路圖：兩層介質 */
    c.save(); W5.rr(c, DIA.x0, DIA.y0, DIA.x1 - DIA.x0, DIA.y1 - DIA.y0, 14); c.clip();
    fillMed(c, S.top, DIA.x0, DIA.x1, DIA.y0, IY); fillMed(c, S.bot, DIA.x0, DIA.x1, IY, DIA.y1);
    c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(DIA.x0, IY); c.lineTo(DIA.x1, IY); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.4)'; c.lineWidth = 2; W5.rr(c, DIA.x0, DIA.y0, DIA.x1 - DIA.x0, DIA.y1 - DIA.y0, 14); c.stroke(); c.restore();
    /* 法線 */
    const nTop = V2(O.x, DIA.y0 + 12), nBot = V2(O.x, DIA.y1 - 10);
    dash(c, nTop, nBot, C_NRM, 0.9);
    L.segs.push([nTop, nBot], [V2(DIA.x0, IY), V2(DIA.x1, IY)]);
    /* 把手活動範圍（淡黃虛線弧）＋上限的擋板 */
    const rp = rangePts(m);
    c.save(); c.globalAlpha = 0.45; c.setLineDash([4, 6]); c.strokeStyle = C_IN; c.lineWidth = 2.5;
    c.beginPath(); rp.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); c.restore();
    for (let i = 1; i < rp.length; i++) L.segs.push([rp[i - 1], rp[i]]);
    if (m < TH_MAX) {
      const e = srcOf(m), u = unit(sub(e, O));
      const b = add(e, mul(V2(-Math.cos(m * DEG), Math.sin(m * DEG)), 22));   /* 沿弧再往前一點的位置畫灰色擋板 */
      const b0 = add(b, mul(u, -14)), b1 = add(b, mul(u, 14));
      c.save(); c.strokeStyle = C_DIM; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(b0.x, b0.y); c.lineTo(b1.x, b1.y); c.stroke(); c.restore();
      L.segs.push([b0, b1]);
    }
    /* 角度弧 */
    if (S.th > 0) angArc(c, O, V2(0, -1), mul(R.d, -1), ARC, C_AI);
    if (R.th2 > 1e-6) angArc(c, O, V2(0, 1), R.t, ARC + 8, C_AR);
    /* 光線 */
    ray(c, src, O, C_IN, 0.55);
    ray(c, O, tEnd, C_OUT, 0.5, true);
    W5.glow(c, O.x, O.y, 18, COL.white, 0.55);
    L.segs.push([src, O], [O, tEnd]);
    /* 光點：速度∝相對光速 */
    const sp1 = R.v1 * K_PULSE, sp2 = R.v2 * K_PULSE, T1 = RL_IN / sp1, T2 = RL_OUT / sp2;
    for (let tau = (S.ph % P_GAP + P_GAP) % P_GAP; tau < T1 + T2; tau += P_GAP) {
      let p, col, fa = 1;
      if (tau < T1) { p = add(src, mul(R.d, tau * sp1)); col = C_IN; }
      else { const f = (tau - T1) / T2; p = add(O, mul(R.t, (tau - T1) * sp2)); col = C_OUT; fa = 1 - clamp((f - 0.7) / 0.3, 0, 1); }
      W5.glow(c, p.x, p.y, 12, col, 0.75 * fa);
      c.save(); c.globalAlpha *= fa; c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); c.restore();
    }
    /* 把手 */
    const on = !!(S.drag && S.drag.what === 'th'), hov = S.hover === 'th';
    UI.handle(c, src.x, src.y, C_IN, null, null, on, hov, 'x');
    L.circ.push({ x: src.x, y: src.y, r: 26 });
    if (S.th > 0) L.circ.push({ x: O.x - 20, y: IY - 20, r: 30 });
    /* ── 固定位置的字 ── */
    const nl = T('法線', 'Normal');
    const nw = UI.lab(c, nl, O.x - 14, DIA.y1 - 26, COL.white, 22, 'right');      /* 法線名稱：下半、法線左邊（折射光只在右邊） */
    fixed(L, { x0: O.x - 14 - nw, x1: O.x - 14, y0: DIA.y1 - 39, y1: DIA.y1 - 13 }, 'normal');
    const tn = mName(S.top), bn = mName(S.bot);
    const tw1 = UI.lab(c, tn, DIA.x1 - 16, DIA.y0 + 28, COL.white, 24, 'right');
    fixed(L, { x0: DIA.x1 - 16 - tw1, x1: DIA.x1 - 16, y0: DIA.y0 + 13, y1: DIA.y0 + 43 }, 'topName');
    const bw1 = UI.lab(c, bn, DIA.x0 + 16, DIA.y1 - 26, COL.white, 24, 'left');
    fixed(L, { x0: DIA.x0 + 16, x1: DIA.x0 + 16 + bw1, y0: DIA.y1 - 41, y1: DIA.y1 - 11 }, 'botName');
    /* 角度（入射角在法線右邊、折射角在法線左邊：那兩塊沒有光線） */
    const ai = T('入射角 ', 'incidence ') + s1, ar = T('折射角 ', 'refraction ') + s2;
    fixed(L, pill(c, ai, O.x + 20, IY - 42, C_AI, 'left'), 'ai');
    fixed(L, pill(c, ar, O.x - 20, IY + 42, C_AR, 'right'), 'ar');
    /* 大角／小角＋快／慢 */
    if (R.big) {
      const tags = { top: R.big === 'top', bot: R.big === 'bot' };
      const tag = (isBig, x, y, align) => {
        const a = isBig ? T('大角', 'big angle') : T('小角', 'small angle'), b = isBig ? T('快', 'fast') : T('慢', 'slow');
        const col = isBig ? C_FAST : C_SLOW, aw = W5.tw(c, a, 22), bw = pillW(c, b), tot = aw + 10 + bw;
        const x0 = align === 'left' ? x : x - tot;
        UI.lab(c, a, x0, y, col, 22, 'left');
        pill(c, b, x0 + aw + 10, y, col, 'left');
        fixed(L, { x0, x1: x0 + tot, y0: y - 17, y1: y + 17 }, 'tag');
      };
      tag(tags.top, O.x + 20, IY - 92, 'left');
      tag(tags.bot, O.x - 20, IY + 92, 'right');
    } else {
      const msg = R.same ? T('同一種介質，不偏折', 'Same medium: no bend') : T('垂直射入，不偏折', 'Straight in: no bend');
      fixed(L, pill(c, msg, O.x - 20, IY + 92, COL.white, 'right'), 'none');
    }
    /* 光源名稱 */
    const sn = T('光源', 'Light'), sw = W5.tw(c, sn, 22) + 6, u = unit(sub(src, O)), pr = V2(-u.y, u.x);
    const cands = [];
    [44, 58].forEach(r0 => [add(src, mul(u, r0)), add(src, mul(pr, r0 + sw * 0.3)), add(src, mul(pr, -(r0 + sw * 0.3))),
      add(add(src, mul(u, r0)), mul(pr, sw * 0.6)), add(add(src, mul(u, r0)), mul(pr, -sw * 0.6))].forEach(q => cands.push(q)));
    const sp = place(cands, sw, 28, L, 'src');
    UI.lab(c, sn, sp.x, sp.y, C_IN, 22);
    /* 上限：灰色小字 */
    if (m < TH_MAX && S.th >= m) {
      const lines = isEn() ? ['Any steeper, light', 'can\'t get out'] : ['再斜，光出不去，', '只能到這裡'];
      const w = Math.max.apply(null, lines.map(s => W5.tw(c, s, 22))) + 6, h = lines.length * 28;
      const hc = [];
      [50, 70, 95].forEach(r0 => [-60, -30, 0, 30, -90].forEach(da => {
        const a = Math.atan2(u.y, u.x) + da * DEG; hc.push(add(src, V2(Math.cos(a) * (r0 + w / 2), Math.sin(a) * (r0 + h / 2))));
      }));
      hc.push(V2(DIA.x0 + 12 + w / 2, DIA.y0 + 16 + h / 2), V2(DIA.x0 + 12 + w / 2, src.y - 40 - h / 2), V2(DIA.x0 + 12 + w / 2, src.y + 50 + h / 2));
      const hp = place(hc, w, h, L, 'limit');
      lines.forEach((s, i) => UI.lab(c, s, hp.x - w / 2 + 3, hp.y - h / 2 + 14 + i * 28, C_DIM, 22, 'left'));
    }
    S._lay = L;
    /* ── 右邊：相對光速 ── */
    c.save(); W5.rr(c, PAN.x0, PAN.y0, PAN.x1 - PAN.x0, PAN.y1 - PAN.y0, 14); c.clip();
    fillMed(c, S.top, PAN.x0, PAN.x1, PAN.y0, IY); fillMed(c, S.bot, PAN.x0, PAN.x1, IY, PAN.y1);
    c.fillStyle = 'rgba(11,26,21,0.45)'; c.fillRect(PAN.x0, PAN.y0, PAN.x1 - PAN.x0, PAN.y1 - PAN.y0);
    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PAN.x0, IY); c.lineTo(PAN.x1, IY); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2; W5.rr(c, PAN.x0, PAN.y0, PAN.x1 - PAN.x0, PAN.y1 - PAN.y0, 14); c.stroke(); c.restore();
    const X0 = PAN.x0 + 16, X1 = PAN.x1 - 16, BAR = 190;
    const row = (k, layer, y) => {
      const v = MED[k].v, fastMe = R.fast == null ? null : R.fast === layer;
      const col = fastMe == null ? COL.white : fastMe ? C_FAST : C_SLOW;
      fitT(c, (layer === 'top' ? T('上層：', 'Top: ') : T('下層：', 'Bottom: ')) + mName(k), X0, y, COL.white, 24, X1 - X0, 'left');
      UI.lab(c, T('相對光速', 'Relative speed'), X0, y + 44, C_DIM, 22, 'left');
      UI.lab(c, String(v), X1, y + 44, COL.white, 24, 'right', true);
      c.save(); c.fillStyle = 'rgba(246,243,234,0.12)'; W5.rr(c, X0, y + 82, BAR, 14, 7); c.fill();
      c.fillStyle = col; W5.rr(c, X0, y + 82, BAR * v, 14, 7); c.fill(); c.restore();
      pill(c, fastMe == null ? T('一樣', 'same') : fastMe ? T('快', 'fast') : T('慢', 'slow'), X0 + BAR * v + 12, y + 89, col, 'left');
    };
    row(S.top, 'top', PAN.y0 + 40);
    row(S.bot, 'bot', IY + 40);
    fitT(c, T('口訣：大角快、小角慢', 'Rule: big angle = fast side'), (PAN.x0 + PAN.x1) / 2, PAN.y1 - 30, COL.yellow, 24, PAN.x1 - PAN.x0 - 24);
    /* ── 圖下方操作列 ── */
    c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fillRect(0, STRIP_Y, 960, 540 - STRIP_Y);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, STRIP_Y); c.lineTo(960, STRIP_Y); c.stroke(); c.restore();
    UI.segs(c, sgd(S, 'top', c));
    UI.segs(c, sgd(S, 'bot', c));
  }

  /* ═════ 指標 ═════ */
  function hit(S, x, y) {
    if (y >= STRIP_Y - 4) {
      const row = y < (ROW_A + ROW_B) / 2 ? 'top' : 'bot', i = UI.segHit(sgd(S, row), x, row === 'top' ? ROW_A : ROW_B);
      if (i >= 0) return { what: row, idx: i };
    }
    const hp = srcOf(S.th);
    if (Math.hypot(x - hp.x, y - hp.y) <= UI.HIT) return { what: 'th' };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.th, S.top, S.bot].join();
    if (d.what === 'top' || d.what === 'bot') {
      const i = UI.segHit(sgd(S, d.what), x, d.what === 'top' ? ROW_A : ROW_B);
      if (i >= 0) { if (d.what === 'top') S.top = TOPS[i]; else S.bot = BOTS[i]; }
      S.th = Math.min(S.th, thMaxOf(S.top, S.bot));                 /* 換介質：超過新上限就夾回 */
    } else if (d.what === 'th') {
      const dx = O.x - x, dy = O.y - y;
      let a = Math.atan2(dx, dy) / DEG;
      if (a < -90) a = 0;
      S.th = Math.round(clamp(a, 0, thMaxOf(S.top, S.bot)));
    }
    return [S.th, S.top, S.bot].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);
  function step(S, dt) { S.ph += dt; return true; }

  /* ═════ 結果框 ═════ */
  function result(S) {
    const R = cur(S), [s1, s2] = angStr(R);
    const vd = R.verdict === 'toward' ? `<b class="lw-p">${T('偏向法線', 'toward the normal')}</b>`
      : R.verdict === 'away' ? `<b class="lw-ok">${T('偏離法線', 'away from the normal')}</b>` : `<b>${T('不偏折', 'no bending')}</b>`;
    const l1 = T(`入射角 <b class="lw-c">${s1}</b> → 折射角 <b class="lw-ok">${s2}</b>　${vd}`,
      `Incidence <b class="lw-c">${s1}</b> → refraction <b class="lw-ok">${s2}</b>　${vd}`);
    let l2;
    const lay = k => (k === 'top' ? T('上層', 'top layer') : T('下層', 'bottom layer'));
    if (R.big) {
      const nm = mName(R.big === 'top' ? S.top : S.bot), bigS = R.big === 'top' ? s1 : s2;
      l2 = T(`大角在：<b class="lw-y">${lay(R.big)}</b>（${nm}，${bigS}），所以那一層光速比較<b class="lw-ok">快</b>`,
        `The big angle is in the <b class="lw-y">${lay(R.big)}</b> (${nm}, ${bigS}), so light is <b class="lw-ok">faster</b> there`);
    } else if (R.same) {
      l2 = T('同一種介質：兩個角一樣大、光速也一樣，光不轉彎', 'Same medium: both angles equal, same speed, the light goes straight');
    } else {
      l2 = T(`垂直射入：兩個角都是 0°，光不轉彎，只是進入${R.v2 < R.v1 ? '後變慢' : '後變快'}`,
        `Straight in: both angles are 0°, no bending; the light only ${R.v2 < R.v1 ? 'slows down' : 'speeds up'}`);
    }
    const l3 = T(`上層 ${mName(S.top)} 相對光速 <b class="lw-y">${R.v1}</b>、下層 ${mName(S.bot)} <b class="lw-y">${R.v2}</b>`,
      `Top: ${mName(S.top)}, relative speed <b class="lw-y">${R.v1}</b>; bottom: ${mName(S.bot)}, <b class="lw-y">${R.v2}</b>`);
    let l4 = '';
    if (R.thMax < TH_MAX && S.th >= R.thMax)
      l4 = T(`<span style="color:#a3b8b0">從${mName(S.top)}進${mName(S.bot)}（變快），入射角最多 ${R.thMax}°；再斜，光出不去。</span>`,
        `<span style="color:#a3b8b0">From ${mName(S.top)} into ${mName(S.bot)} (faster), incidence can be at most ${R.thMax}°; any steeper and the light can't get out.</span>`);
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>` + (l4 ? `<div>${l4}</div>` : '');
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, ph: 0 }, INIT);
  const api = make({
    key: 'snell', tab: 'snell',
    titleZh: '動手做：換兩種介質，大角在哪一邊？', titleEn: 'Try it: pick two media — which side has the big angle?',
    subZh: '拖黃色光源把手，改變入射角；用圖下方的按鈕換上層、下層的介質。比比看：哪一邊的角比較大？那一邊的光速是不是比較快？',
    subEn: 'Drag the yellow light-source handle to change the angle of incidence; use the buttons under the picture to change the top and bottom media. Which side has the bigger angle? Is light faster on that side?',
    tipZh: '選兩種介質、拖光線，看哪一邊的角比較大？', tipEn: 'Pick two media, drag the light: which side has the bigger angle?',
    init() { return fresh(); }, touchNone: true,
    controls() { return []; },
    pointer, step, draw, result,
    snapshot(S) { const R = cur(S), a = angStr(R); return { th: S.th, top: S.top, bot: S.bot, th1: R.th1, th2: +R.th2.toFixed(3), shown: a, verdict: R.verdict, big: R.big, fast: R.fast, thMax: R.thMax }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  /* ═════ 檢查 ═════ */
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    try {
      let errMax = 0, errAt = '', invMax = 0, bad = [], lim = [], n = 0, tie = [];
      TOPS.forEach(a => BOTS.forEach(b => {
        const m = thMaxOf(a, b), v1 = MED[a].v, v2 = MED[b].v;
        for (let th = 0; th <= m; th++) {
          const R = solve(a, b, th); n++;
          if (!R.t) { bad.push(a + '→' + b + th + '無折射光'); continue; }
          const pred = Math.asin(Math.sin(th * DEG) * v2 / v1) / DEG;
          const e = Math.abs(R.th2 - pred); if (e > errMax) { errMax = e; errAt = a + '→' + b + ' ' + th + '°'; }
          invMax = Math.max(invMax, Math.abs(Math.sin(th * DEG) / v1 - Math.sin(R.th2 * DEG) / v2));
          if (R.big && R.big !== R.fast) bad.push(a + '→' + b + th + '大角不在快的那層');
          if (th > 0 && a !== b && !R.big) bad.push(a + '→' + b + th + '沒有大小角');
          if ((a === b || th === 0) && (R.big || R.verdict !== 'none')) bad.push(a + '→' + b + th + '應不偏折');
          if (R.verdict === 'toward' && !(v2 < v1 && R.th2 < th)) bad.push(a + '→' + b + th + '偏向錯');
          if (R.verdict === 'away' && !(v2 > v1 && R.th2 > th)) bad.push(a + '→' + b + th + '偏離錯');
          const s = angStr(R); if (th > 0 && a !== b && s[0] === s[1]) tie.push(a + '→' + b + th);
        }
        /* 上限：m 算得出、m＋1 算不出（m＜80 時） */
        if (m < TH_MAX) { if (!(solve(a, b, m).t && !solve(a, b, m + 1).t)) lim.push(a + '→' + b + ':' + m); }
        else if (v2 > v1) lim.push(a + '→' + b + '應有上限');
      }));
      ok('每一組介質（3×4）× 每個入射角（每 1°）都畫得出折射光', bad.filter(s => /無折射光/.test(s)).length === 0, n + ' 組');
      ok('獨立驗算：向量式折射角和 asin(sin入射角 × v下/v上) 相差 < 1e-9°', errMax < 1e-9, errMax.toExponential(2) + '° @' + errAt);
      ok('口訣成立：sin入射角／v上 ＝ sin折射角／v下', invMax < 1e-12, invMax.toExponential(2));
      ok('大角那一層＝光速快的那一層；同種或 0° 不偏折；偏向／偏離與快慢一致', bad.length === 0, bad.slice(0, 6).join(' '));
      ok('慢進快的上限＝算得出折射光的最大整數角（再 +1° 就算不出）', lim.length === 0,
        lim.join(' ') || TOPS.map(a => BOTS.filter(b => thMaxOf(a, b) < TH_MAX).map(b => a + '→' + b + ' ' + thMaxOf(a, b) + '°').join('、')).filter(Boolean).join('；'));
      ok('畫面上的兩個角不會出現「一樣的數字卻分大小角」', tie.length === 0, tie.slice(0, 6).join(' '));
      /* 換介質時夾回上限 */
      const clampT = [];
      [['glass', 'diamond', 70, 'bot', 0, 42], ['air', 'air', 75, 'top', 1, 48], ['glass', 'diamond', 70, 'bot', 1, 63], ['air', 'air', 75, 'top', 2, 42], ['water', 'air', 48, 'top', 2, 42], ['glass', 'water', 63, 'bot', 0, 42]].forEach(q => {
        Object.assign(S, { top: q[0], bot: q[1], th: q[2] });
        const d = sgd(S, q[3]); move(S, { what: q[3] }, d.x0 + q[4] * (d.w + 8) + d.w / 2, d.y);
        if (S.th !== q[5] || S.th !== thMaxOf(S.top, S.bot)) clampT.push(q.join() + '→' + S.th);
      });
      ok('換介質時角度超過新上限就夾回（玻璃→鑽石 70° 改成空氣 → 42°…）', clampT.length === 0, clampT.join(' '));
      /* 拖把手：拖到範圍外會停在上限 */
      Object.assign(S, { top: 'water', bot: 'air', th: 10 });
      move(S, { what: 'th' }, O.x - 300, O.y - 10);
      const dragLim = S.th;
      move(S, { what: 'th' }, O.x + 100, O.y - 100);
      ok('拖把手：太斜停在上限（水→空氣 48°）、往右拖停在 0°', dragLim === 48 && S.th === 0, dragLim + '° / ' + S.th + '°');
      /* 結果框＝計算 */
      const tb = [];
      const en = isEn();
      [['air', 'water', 40], ['air', 'water', 0], ['water', 'water', 30], ['air', 'air', 70], ['water', 'air', 48], ['glass', 'diamond', 70],
        ['glass', 'air', 42], ['air', 'diamond', 80], ['glass', 'water', 4], ['water', 'glass', 1]].forEach(q => {
        Object.assign(S, { top: q[0], bot: q[1], th: q[2] });
        const R = cur(S), s = angStr(R), t = result(S).replace(/<[^>]+>/g, '');
        if (t.indexOf(en ? `Incidence ${s[0]} → refraction ${s[1]}` : `入射角 ${s[0]} → 折射角 ${s[1]}`) < 0) tb.push(q.join() + '角');
        const vw = R.verdict === 'toward' ? (en ? 'toward the normal' : '偏向法線') : R.verdict === 'away' ? (en ? 'away from the normal' : '偏離法線') : (en ? 'no bending' : '不偏折');
        if (t.indexOf(vw) < 0) tb.push(q.join() + R.verdict);
        if (R.big) { const w = R.big === 'top' ? (en ? 'big angle is in the top layer' : '大角在：上層') : (en ? 'big angle is in the bottom layer' : '大角在：下層'); if (t.indexOf(w) < 0) tb.push(q.join() + '大角'); }
        if (t.indexOf(String(R.v1)) < 0 || t.indexOf(String(R.v2)) < 0) tb.push(q.join() + '光速');
      });
      ok('結果框＝計算（角度、偏向／偏離／不偏折、大角在哪一層、相對光速）', tb.length === 0, tb.join(' '));
      /* 字：≥ 22px、不出畫布、不重疊、不壓線 */
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const c = cv.getContext('2d');
        let small = 0, outB = 0, ovl = [], lay = [], nDraw = 0;
        TOPS.forEach(a => BOTS.forEach(b => {
          const m = thMaxOf(a, b), ths = [0, 1, 2, 5, 10, 20, 30, 40, 50, 60, 70, 80].filter(x => x <= m).concat([m]);
          ths.forEach(th => {
            Object.assign(S, { top: a, bot: b, th, drag: null, hover: null, ph: 0.3 });
            W5.debug = true; W5.boxes = []; c.clearRect(0, 0, 960, 540); draw(c, S); W5.debug = false; nDraw++;
            if (S._lay.bad.length) lay.push(`${a}→${b}${th}:${S._lay.bad.join(',')}`);
            const B = W5.boxes.slice();
            B.forEach(bx => { if (bx.size < 22) small++; if (bx.x0 < 0 || bx.x1 > 960 || bx.y0 < 0 || bx.y1 > 540) outB++; });
            for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
              const p = B[i], q = B[j];
              if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) ovl.push(`${a}→${b}${th}:${p.str}／${q.str}`);
            }
          });
        }));
        ok('畫布字 ≥ 22px（' + nDraw + ' 個畫面）', small === 0, small);
        ok('畫布字不出畫布', outB === 0, outB);
        ok('畫布字不重疊', ovl.length === 0, ovl.slice(0, 4).join('；'));
        ok('標籤不壓到光線、法線、把手、範圍弧', lay.length === 0, lay.length + '：' + lay.slice(0, 8).join(' '));
      }
      Object.assign(S, INIT);
      ok('亂拖 400 次：角度、介質守住範圍', UI.fuzz(S, 400, pointer, s => Number.isInteger(s.th) && s.th >= 0 && s.th <= thMaxOf(s.top, s.bot) && TOPS.includes(s.top) && BOTS.includes(s.bot)) === 0);
      out.stats = { errMax: +errMax.toExponential(2), invMax: +invMax.toExponential(2),
        limits: TOPS.reduce((o, a) => { BOTS.forEach(b => { if (thMaxOf(a, b) < TH_MAX) o[a + '→' + b] = thMaxOf(a, b); }); return o; }, {}), fit: Object.assign({}, FIT) };
    } catch (e) { ok('例外', false, e && e.stack); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, stats: out.stats, results: out };
  }
  window.OB2SnellLab = { check, S: api.S, solve, thMaxOf, angStr, fit: FIT };
})();
