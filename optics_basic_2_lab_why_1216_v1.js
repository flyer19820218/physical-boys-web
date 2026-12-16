/* ==================================================================
   optics_basic_2_lab_why_1216_v1.js ｜ 光學二 分頁 2「車子開進泥巴，為什麼會轉彎？」（id=why）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'why', tab:'why' }) → 桌台 #lab-why；測試 window.OB2WhyLab = { check(), S }
   ------------------------------------------------------------------
   俯視圖 960×540：左邊路面（x 14～636，上半柏油路＝快、下半泥巴＝慢，界面 y＝IY＝222），右邊「換成一束光」小圖。
   學生可改（都在畫布內）：
     拖車頭前的黃色把手（繞車的起點轉）＝入射角 0°～75°（0°＝沿法線）；起點固定在離界面 100 px 處；
     圖下方滑桿「泥巴有多慢」：泥巴輪速＝柏油的 0.90 ～ 0.50 倍（step 0.01，只標「相對」）；
     分段鈕「方向」：柏油→泥巴／泥巴→柏油（車改從泥巴那一側出發，即動畫第 3、4 步的兩種情形）。
     每次調整後車從起點重新開一次（約 2～5 秒，開完停住、留下輪胎痕與角度）；拖曳中車停在起點，淡虛線預告路線。
   物理（複製自動畫 optics_basic_2_why_1216_v1.js 的兩前輪運動學，不改原檔）：
     兩個前輪相距 w，都沿車頭方向前進；輪速由「自己」所在路面決定（柏油 vF、泥巴 vS＝r·vF）。
     前軸中點速度＝(vL＋vR)/2、車頭角速度＝(vL − vR)/w；1 ms 小步長積分。
     入射角、折射角＝出發時與開完時的車頭方向和法線的夾角（acos 內積），取整數度；畫面、小圖、結果框同一組數值。
     ※「泥巴→柏油」時，車頭太斜，先出泥巴的輪子加速會把車扭回泥巴（開不出來）；所以這個方向的最大入射角
       由模擬求出（二分法：最斜、且開得出來、出場角 ≤ 80° 的整數角），把手只能轉到那裡，結果框說明原因。
     check() 另用 sin 比值（sin 折射角／sin 入射角＝輪速比）獨立驗算積分結果；畫面不出現公式。
   顏色（同動畫）：入射＝黃、折射＝珊瑚、法線白虛線、入射角青、折射角綠；快＝綠、慢＝珊瑚；偏向法線＝珊瑚字、偏離＝綠字。
   不畫人、不畫手；小圖下方一行小字「車只是比喻」。畫布字 ≥ 22px（小圖標題用 fitT 量過，最後字級記在 OB2WhyLab.fit）。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral, C_CAR = '#8ab4ff';
  const ASPH = '#2b3846', ASPH2 = '#33424f', MUD = '#4a3221', MUD2 = '#5a3f29', MUD3 = '#3a2618';

  /* ── 版面 ── */
  const IY = 222;
  const ROAD = { x0: 14, x1: 636, y0: 14, y1: 442 };
  const INSET = { x0: 652, x1: 946, y0: 14, y1: 442, cx: 799 };
  const STRIP_Y = 452, ROW_A = 474, ROW_B = 514;
  const D0 = 100, SX = 92;                                      /* 起點離界面 100 px、x＝92 */
  const START = { f: { x: SX, y: IY - D0 }, r: { x: SX, y: IY + D0 } };
  const RH = 54;                                                /* 把手離起點 */
  const WB = 40, VF = 160, K_ARR = 0.33;                        /* 輪距、柏油輪速（px/s）、速度箭頭比例 */
  const TH_MAX = 75, EXIT_MAX = 80, R_FAST = 0.9, R_SLOW = 0.5;
  const SLD = { x0: 150, x1: 420, y: ROW_B, min: 0, max: 40, step: 1 };
  const INIT = { th: 45, slow: 15, rev: false };
  const BOX = { x0: ROAD.x0 + 8, x1: ROAD.x1 - 8, y0: ROAD.y0 + 8, y1: ROAD.y1 - 8 };   /* 車頭（鼻尖）離開這裡就停 */

  /* ═════ 向量（複製自動畫） ═════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const len = a => Math.hypot(a.x, a.y);
  const hdg = psi => V2(Math.cos(psi), Math.sin(psi));
  const rightOf = psi => V2(-Math.sin(psi), Math.cos(psi));
  const angN = h => Math.acos(Math.min(1, Math.abs(h.y))) / DEG;    /* 與法線（鉛直）的夾角 */
  const ratioOf = slow => +(R_FAST - slow / 100).toFixed(2);

  /* ═════ 運動學模擬（兩個前輪；複製自動畫 simulate，改成固定起點、開出路面就停） ═════ */
  const CACHE = new Map();
  function simulate(rev, th, r) {
    const key = (rev ? 'R' : 'F') + th + '|' + r.toFixed(2);
    if (CACHE.has(key)) return CACHE.get(key);
    const vF = VF, vS = VF * r, w = WB, speedAt = y => (y > IY ? vS : vF);
    const C0 = rev ? START.r : START.f, psi0 = (rev ? -1 : 1) * (90 - th) * DEG;
    const dt = 0.001, REC = 0.02, TMAX = 7.5;
    const rec = [];
    let C = V2(C0.x, C0.y), psi = psi0, t = 0;
    const ev = { tL: null, tR: null, tC: null, xC: null };
    let pL = null, pR = null, pC = C.y > IY;
    const snap = () => {
      const rr = rightOf(psi), Lw = sub(C, mul(rr, w / 2)), Rw = add(C, mul(rr, w / 2));
      rec.push({ x: C.x, y: C.y, psi, vL: speedAt(Lw.y), vR: speedAt(Rw.y) });
    };
    const inBox = () => { const n = add(C, mul(hdg(psi), w * 0.35)); return n.x >= BOX.x0 && n.x <= BOX.x1 && n.y >= BOX.y0 && n.y <= BOX.y1; };
    snap();
    let done = false;
    while (!done) {
      for (let k = 0; k < 20; k++) {
        const rr = rightOf(psi), Lw = sub(C, mul(rr, w / 2)), Rw = add(C, mul(rr, w / 2));
        const vL = speedAt(Lw.y), vR = speedAt(Rw.y);
        const sL = Lw.y > IY, sR = Rw.y > IY, sC = C.y > IY;
        if (pL !== null && sL !== pL && ev.tL === null) ev.tL = t;
        if (pR !== null && sR !== pR && ev.tR === null) ev.tR = t;
        if (sC !== pC && ev.tC === null) { ev.tC = t; ev.xC = C.x; }
        pL = sL; pR = sR; pC = sC;
        C = add(C, mul(hdg(psi), (vL + vR) / 2 * dt));
        psi += (vL - vR) / w * dt;
        t += dt;
      }
      snap();
      if (!inBox() || t >= TMAX - 1e-9) done = true;
    }
    const h1 = hdg(psi0), h2 = hdg(psi);
    const rr = rightOf(psi), Lw = sub(C, mul(rr, w / 2)), Rw = add(C, mul(rr, w / 2));
    const target = y => (rev ? y < IY : y > IY);                   /* 開完時在「另一邊」 */
    const crossed = ev.tL != null && ev.tR != null && ev.tC != null;
    const th2 = angN(h2);
    const out = target(C.y) && target(Lw.y) && target(Rw.y);
    const S = { rev, th, r, w, vF, vS, rec, REC, C0, psi0, psi1: psi, h1, h2, th1: angN(h1), th2, ev,
      V: V2(ev.xC == null ? C0.x : ev.xC, IY), dur: t, crossed, out, ok: crossed && out && th2 <= EXIT_MAX,
      tDone: crossed ? Math.max(ev.tL, ev.tR) : Infinity };
    if (CACHE.size > 700) CACHE.clear();
    CACHE.set(key, S);
    return S;
  }
  function stateAt(S, t) {
    const n = S.rec.length - 1, f = clamp01(t / (n * S.REC)) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
    const a = S.rec[i], b = S.rec[i + 1];
    const C = V2(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k), psi = a.psi + (b.psi - a.psi) * k;
    const r = rightOf(psi), w = S.w;
    const Lw = sub(C, mul(r, w / 2)), Rw = add(C, mul(r, w / 2));
    const sp = y => (y > IY ? S.vS : S.vF);
    return { C, psi, h: hdg(psi), r, Lw, Rw, vL: sp(Lw.y), vR: sp(Rw.y), w };
  }
  /* 「泥巴→柏油」最斜能開幾度（整數）：開得出來且出場角 ≤ 80°；用模擬二分 */
  const TMX = new Map();
  function thMaxRev(r) {
    const key = r.toFixed(2); if (TMX.has(key)) return TMX.get(key);
    let lo = 0, hi = TH_MAX;
    if (simulate(true, hi, r).ok) lo = hi;
    else { while (hi - lo > 1) { const m = (lo + hi) >> 1; if (simulate(true, m, r).ok) lo = m; else hi = m; } }
    TMX.set(key, lo); return lo;
  }
  const thEff = S => (S.rev ? Math.min(S.th, thMaxRev(ratioOf(S.slow))) : S.th);
  /* 「泥巴→柏油」同一入射角下，最慢還開得出來的泥巴（0.01 一格） */
  function slowestOk(th) {
    let lo = 0, hi = 40;                                           /* slow 值：0＝0.90 倍、40＝0.50 倍 */
    if (thMaxRev(ratioOf(hi)) >= th) return ratioOf(hi);
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (thMaxRev(ratioOf(m)) >= th) lo = m; else hi = m; }
    return ratioOf(lo);
  }
  const cur = S => simulate(S.rev, thEff(S), ratioOf(S.slow));

  /* ═════ 畫法（複製自動畫：路面、車、輪胎痕、速度箭頭、角度弧） ═════ */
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
  function angArc(c, O, ua, ub, rad, col) {
    const a1 = Math.atan2(ua.y, ua.x);
    let dl = Math.atan2(ub.y, ub.x) - a1;
    while (dl > Math.PI) dl -= TAU; while (dl <= -Math.PI) dl += TAU;
    const a2 = a1 + dl;
    c.save();
    c.fillStyle = W5.rgba(col, 0.22); c.beginPath(); c.moveTo(O.x, O.y); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(O.x, O.y, rad, a1, a2, dl < 0); c.stroke();
    c.restore();
  }
  function road(c, R) {
    c.save(); W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.clip();
    c.fillStyle = ASPH; c.fillRect(R.x0, R.y0, R.x1 - R.x0, IY - R.y0);
    c.fillStyle = MUD; c.fillRect(R.x0, IY, R.x1 - R.x0, R.y1 - IY);
    const W0 = R.x1 - R.x0;
    const nA = Math.round(W0 * (IY - R.y0) / 520);
    for (let i = 0; i < nA; i++) {
      const x = R.x0 + W5.hash(i * 1.37 + 3) * W0, y = R.y0 + W5.hash(i * 2.91 + 7) * (IY - R.y0);
      c.fillStyle = i % 3 ? 'rgba(200,215,228,0.13)' : ASPH2;
      c.beginPath(); c.arc(x, y, 1.2 + W5.hash(i * 5.3) * 1.8, 0, TAU); c.fill();
    }
    const nM = Math.round(W0 * (R.y1 - IY) / 2600);
    for (let i = 0; i < nM; i++) {
      const x = R.x0 + W5.hash(i * 3.17 + 11) * W0, y = IY + 6 + W5.hash(i * 4.03 + 5) * (R.y1 - IY - 6);
      const rx = 7 + W5.hash(i * 1.9) * 15, ry = rx * (0.45 + W5.hash(i * 2.3) * 0.25);
      c.fillStyle = i % 4 === 0 ? MUD3 : MUD2; c.globalAlpha = i % 4 === 0 ? 0.85 : 0.6;
      c.beginPath(); c.ellipse(x, y, rx, ry, W5.hash(i * 7.7) * 0.6 - 0.3, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(R.x0, IY); c.lineTo(R.x1, IY); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2;
    W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.stroke(); c.restore();
  }
  function clipRoad(c, fn) { c.save(); W5.rr(c, ROAD.x0 + 1, ROAD.y0 + 1, ROAD.x1 - ROAD.x0 - 2, ROAD.y1 - ROAD.y0 - 2, 13); c.clip(); fn(); c.restore(); }
  function tracks(c, S, t) {
    if (t <= 0) return;
    const w = S.w, n = Math.max(2, Math.ceil(t / 0.04));
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    ['Lw', 'Rw'].forEach(k => {
      c.beginPath();
      for (let i = 0; i <= n; i++) { const p = stateAt(S, t * i / n)[k]; i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = Math.max(5, w * 0.13); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.26)'; c.lineWidth = Math.max(2, w * 0.05); c.stroke();
    });
    c.restore();
  }
  function drawCar(c, st, a, ghost) {
    const w = st.w;
    c.save(); c.globalAlpha *= a; c.translate(st.C.x, st.C.y); c.rotate(st.psi);
    if (ghost) {
      W5.rr(c, -1.53 * w, -0.39 * w, 1.83 * w, 0.78 * w, 0.17 * w);
      c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke(); c.restore(); return;
    }
    c.fillStyle = 'rgba(11,26,21,0.45)'; W5.rr(c, -1.5 * w, -0.46 * w, 1.86 * w, 0.92 * w, 0.18 * w); c.fill();
    const tire = (x, y, ring) => {
      W5.rr(c, x - 0.17 * w, y - 0.075 * w, 0.34 * w, 0.15 * w, 0.04 * w); c.fillStyle = '#1e2329'; c.fill();
      if (ring) { c.lineWidth = Math.max(2.5, w * 0.035); c.strokeStyle = ring; c.stroke(); }
    };
    tire(-1.25 * w, -0.5 * w, null); tire(-1.25 * w, 0.5 * w, null);
    tire(0, -0.5 * w, st.Lw.y > IY ? C_SLOW : C_FAST);
    tire(0, 0.5 * w, st.Rw.y > IY ? C_SLOW : C_FAST);
    W5.rr(c, -1.53 * w, -0.39 * w, 1.83 * w, 0.78 * w, 0.17 * w);
    c.fillStyle = C_CAR; c.fill(); c.lineWidth = Math.max(2, w * 0.03); c.strokeStyle = COL.white; c.stroke();
    W5.rr(c, -1.08 * w, -0.3 * w, 0.82 * w, 0.6 * w, 0.1 * w); c.fillStyle = '#a9c8ff'; c.fill();
    W5.rr(c, -0.27 * w, -0.3 * w, 0.17 * w, 0.6 * w, 0.06 * w); c.fillStyle = 'rgba(200,235,245,0.9)'; c.fill();
    W5.rr(c, -1.3 * w, -0.27 * w, 0.13 * w, 0.54 * w, 0.05 * w); c.fillStyle = 'rgba(200,235,245,0.65)'; c.fill();
    c.fillStyle = '#fff8e0';
    [-0.27, 0.27].forEach(y => { c.beginPath(); c.arc(0.24 * w, y * w, 0.05 * w, 0, TAU); c.fill(); });
    c.restore();
  }
  function speedArrows(c, st) {
    [['Lw', st.vL], ['Rw', st.vR]].forEach(([k, v]) => {
      const p0 = add(st[k], mul(st.h, st.w * 0.22)), p1 = add(p0, mul(st.h, v * K_ARR));
      const col = st[k].y > IY ? C_SLOW : C_FAST;
      c.save(); c.globalAlpha *= 0.9; W5.arrow(c, p0.x, p0.y, p1.x, p1.y, 'rgba(11,26,21,0.9)', 8, 17); c.restore();
      W5.arrow(c, p0.x, p0.y, p1.x, p1.y, col, 4.5, 14);
    });
  }
  function pill(c, str, x, y, col) {
    const w = W5.tw(c, str, 22) + 24, h = 34;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.restore();
    UI.lab(c, str, x, y, col, 22);
  }
  /* 固定寬度裡的字：從 size 往下縮到放得進 maxW（最小 22px），最後字級記在 FIT */
  const FIT = {};
  function fitT(c, str, x, y, col, size, maxW, align) {
    let s = size;
    while (s > 22 && W5.tw(c, str, s) > maxW) s -= 1;
    FIT[str] = { size: s, w: Math.round(W5.tw(c, str, s)), maxW };
    return UI.lab(c, str, x, y, col, s, align);
  }
  const deg = v => Math.round(v) + '°';
  const isEn = () => T('zh', 'en') === 'en';

  /* ═════ 標籤擺放：避開車的路線、把手、法線、界面、角度弧、彼此 ═════ */
  function obstacles(S, R) {
    const pts = [], segs = [];
    for (let t = 0; t <= R.dur + 1e-9; t += 0.05) { const st = stateAt(R, t); pts.push({ x: st.C.x, y: st.C.y, r: R.w * 0.6 + 4 }); }
    const s0 = stateAt(R, 0), s1 = stateAt(R, R.dur);
    for (let k = 0; k <= 1.6 * R.w; k += 10) pts.push(Object.assign(sub(s0.C, mul(s0.h, k)), { r: R.w * 0.6 }));   /* 起點車身 */
    for (let k = 0; k <= 75; k += 10) pts.push(Object.assign(add(s1.C, mul(s1.h, k)), { r: 16 }));               /* 終點的速度箭頭 */
    const hp = handlePos(S); pts.push({ x: hp.x, y: hp.y, r: 28 });
    arcPts(S).forEach(p => pts.push({ x: p.x, y: p.y, r: 10 }));
    if (R.th1 > 0.5) pts.push({ x: R.V.x, y: IY, r: 50 });
    segs.push([V2(R.V.x, ROAD.y0), V2(R.V.x, ROAD.y1), 3], [V2(ROAD.x0, IY), V2(ROAD.x1, IY), 3]);
    if (R.th1 > 0.5) segs.push([R.V, sub(R.V, mul(R.h1, 170)), 3], [R.V, add(R.V, mul(R.h2, 170)), 3]);
    return { pts, segs, boxes: [] };
  }
  function score(b, ob) {
    let s = 0;
    if (b.x0 < ROAD.x0 + 6 || b.x1 > ROAD.x1 - 6 || b.y0 < ROAD.y0 + 6 || b.y1 > ROAD.y1 - 6) s += 100;
    ob.boxes.forEach(q => { if (b.x0 < q.x1 + 4 && q.x0 < b.x1 + 4 && b.y0 < q.y1 + 4 && q.y0 < b.y1 + 4) s += 20; });
    const dBox = (x, y) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
    ob.pts.forEach(p => { if (dBox(p.x, p.y) < p.r) s += 1; });
    ob.segs.forEach(([p, q, m]) => {
      const L = len(sub(q, p)), n = Math.max(1, Math.ceil(L / 6));
      for (let i = 0; i <= n; i++) { const x = p.x + (q.x - p.x) * i / n, y = p.y + (q.y - p.y) * i / n; if (dBox(x, y) < m) { s += 3; break; } }
    });
    return s;
  }
  function place(cands, w, h, ob) {
    let best = null;
    cands.forEach(p => {
      const b = { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - h / 2, y1: p.y + h / 2 }, s = score(b, ob);
      if (!best || s < best.s) best = { x: p.x, y: p.y, s, b };
    });
    ob.boxes.push(best.b);
    return best;
  }
  const ring = (P, rads, n, a0, a1) => {
    const out = []; rads.forEach(rd => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1)); out.push(V2(P.x + rd * Math.cos(a), P.y + rd * Math.sin(a))); } });
    return out;
  };
  const grid = (xs, ys) => { const o = []; ys.forEach(y => xs.forEach(x => o.push(V2(x, y)))); return o; };
  const LAY = new Map();
  function layout(c, S) {
    const R = cur(S), key = [S.rev, thEff(S), S.slow, isEn()].join();
    if (LAY.has(key)) return LAY.get(key);
    const ob = obstacles(S, R), L = {};
    const up = S.rev;                                              /* 往上開（泥巴→柏油） */
    /* 把手名稱 */
    const hp = handlePos(S), hn = T('車頭方向', 'Heading'), hw = W5.tw(c, hn, 22) + 8;
    L.hn = Object.assign(place(ring(hp, [44, 64, 90, 120], 16, 0, TAU * 15 / 16).map(p => V2(p.x + Math.sign(p.x - hp.x) * hw * 0.3, p.y)), hw, 30, ob), { str: hn });
    /* 角度 */
    const ai = T('入射角 ', 'incidence ') + deg(R.th1), ar = T('折射角 ', 'refraction ') + deg(R.th2);
    const wi = W5.tw(c, ai, 22) + 24, wr = W5.tw(c, ar, 22) + 24;
    const sideIn = up ? 1 : -1;                                     /* 入射那一側：+1＝界面下方 */
    const angC = (sg, w) => {
      const o = [];
      [96, 130, 170, 70, 200].forEach(dy => [0, w / 2 + 16, -(w / 2 + 16), w / 2 + 60, -(w / 2 + 60), w + 40, -(w + 40), w + 100, -(w + 100)].forEach(dx => o.push(V2(R.V.x + dx, IY + sg * dy))));
      return o;
    };
    if (R.th1 > 0.5) {
      L.ai = Object.assign(place(angC(sideIn, wi), wi, 34, ob), { str: ai });
      L.ar = Object.assign(place(angC(-sideIn, wr), wr, 34, ob), { str: ar });
    } else {
      L.ai = Object.assign(place(angC(sideIn, wi), wi, 34, ob), { str: ai });
      L.ar = Object.assign(place(angC(-sideIn, wr), wr, 34, ob), { str: ar });
    }
    /* 法線 */
    const nl = T('法線', 'Normal'), nw = W5.tw(c, nl, 22) + 6;
    L.nl = Object.assign(place([V2(R.V.x + 10 + nw / 2, ROAD.y0 + 26), V2(R.V.x - 10 - nw / 2, ROAD.y0 + 26), V2(R.V.x + 10 + nw / 2, ROAD.y1 - 26), V2(R.V.x - 10 - nw / 2, ROAD.y1 - 26),
      V2(R.V.x + 10 + nw / 2, IY - 120), V2(R.V.x + 10 + nw / 2, IY + 120), V2(R.V.x + 40 + nw / 2, ROAD.y0 + 26), V2(R.V.x + 40 + nw / 2, ROAD.y1 - 26)], nw, 30, ob), { str: nl });
    /* 路面名稱 */
    const tag = (name, t) => { const w1 = W5.tw(c, name, 22), w2 = W5.tw(c, t, 22) + 24; return { name, t, w1, w2, w: w1 + 10 + w2 }; };
    const ta = tag(T('柏油路', 'Tarmac'), T('快', 'fast')), tm = tag(T('泥巴', 'Mud'), T('慢', 'slow'));
    const xs = w => [ROAD.x1 - 16 - w / 2, ROAD.x1 - 120 - w / 2, 330, 230, ROAD.x0 + 16 + w / 2];
    L.ta = Object.assign(place(grid(xs(ta.w), [ROAD.y0 + 30, ROAD.y0 + 70, IY - 40, IY - 90]), ta.w, 34, ob), ta);
    L.tm = Object.assign(place(grid(xs(tm.w), [ROAD.y1 - 30, ROAD.y1 - 70, IY + 40, IY + 90]), tm.w, 34, ob), tm);
    L.bad = ['hn', 'ai', 'ar', 'nl', 'ta', 'tm'].filter(k => L[k].s > 0);
    if (LAY.size > 300) LAY.clear();
    LAY.set(key, L);
    return L;
  }

  /* ═════ 把手 ═════ */
  const startOf = S => (S.rev ? START.r : START.f);
  const dirOf = (rev, th) => V2(Math.sin(th * DEG), (rev ? -1 : 1) * Math.cos(th * DEG));
  const handlePos = S => add(startOf(S), mul(dirOf(S.rev, thEff(S)), RH));
  const maxOf = S => (S.rev ? thMaxRev(ratioOf(S.slow)) : TH_MAX);
  function arcPts(S) { const o = [], m = maxOf(S); for (let a = 0; a <= m; a += 5) o.push(add(startOf(S), mul(dirOf(S.rev, a), RH))); return o; }

  /* ═════ 右側「換成一束光」 ═════ */
  function inset(c, S, R, showOut) {
    const B = INSET, O = V2(B.cx, IY), RL = 120, up = S.rev;
    c.save(); W5.rr(c, B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0, 14); c.clip();
    c.fillStyle = 'rgba(159,227,245,0.07)'; c.fillRect(B.x0, B.y0, B.x1 - B.x0, IY - B.y0);
    c.fillStyle = 'rgba(52,120,170,0.42)'; c.fillRect(B.x0, IY, B.x1 - B.x0, B.y1 - IY);
    c.strokeStyle = 'rgba(159,227,245,0.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(B.x0, IY); c.lineTo(B.x1, IY); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2; W5.rr(c, B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0, 14); c.stroke(); c.restore();
    fitT(c, T('換成一束光', 'Now as a light ray'), B.cx, B.y0 + 26, COL.white, 24, B.x1 - B.x0 - 24);
    dash(c, V2(O.x, B.y0 + 50), V2(O.x, IY + 140), C_NRM, 0.9);
    /* 介質：放在沒有光線經過的角落 */
    UI.lab(c, T('光速快', 'Light: fast'), up ? B.x0 + 14 : B.x1 - 14, IY - 30, C_FAST, 22, up ? 'left' : 'right');
    UI.lab(c, T('光速慢', 'Light: slow'), up ? B.x1 - 14 : B.x0 + 14, IY + 30, C_SLOW, 22, up ? 'right' : 'left');
    const pIn = sub(O, mul(R.h1, RL)), pOut = add(O, mul(R.h2, RL));
    const nBack = V2(0, up ? 1 : -1), nFwd = V2(0, up ? -1 : 1);
    if (R.th1 > 0.5) {
      angArc(c, O, nBack, mul(R.h1, -1), 56, C_AI);
      if (showOut) angArc(c, O, nFwd, R.h2, 56, C_AR);
    }
    const ray = (p0, p1, col) => {
      c.save(); c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
      const u = mul(sub(p1, p0), 1 / RL); head(c, add(p0, mul(sub(p1, p0), 0.55)), u, col, 11); c.restore();
    };
    ray(pIn, O, C_IN);
    if (showOut) { ray(O, pOut, C_OUT); W5.glow(c, O.x, O.y, 18, COL.white, 0.6); }
    /* 角度數值：放在法線的另一側（不壓光線） */
    if (R.th1 > 0.5) {
      UI.lab(c, deg(R.th1), O.x + 10, IY + (up ? 84 : -84), C_AI, 24, 'left', true);
      if (showOut) UI.lab(c, deg(R.th2), O.x - 10, IY + (up ? -84 : 84), C_AR, 24, 'right', true);
    }
    if (showOut) {
      const v = verdict(R);
      UI.lab(c, v === 'toward' ? T('偏向法線', 'Toward the normal') : v === 'away' ? T('偏離法線', 'Away from the normal') : T('沒有轉彎', 'No turn'),
        B.cx, IY + 166, v === 'toward' ? C_OUT : v === 'away' ? C_FAST : COL.white, 24);
    }
    fitT(c, T('車只是比喻', 'The car is only a model'), B.cx, B.y1 - 22, C_DIM, 22, B.x1 - B.x0 - 20);
  }
  function verdict(R) {
    if (Math.abs(R.th2 - R.th1) < 1e-6) return 'none';
    return R.th2 < R.th1 ? 'toward' : 'away';
  }

  /* ═════ 畫布內操作（圖正下方） ═════ */
  const sld = S => Object.assign({}, SLD, { v: S.slow, col: C_SLOW, on: !!(S.drag && S.drag.what === 's'), ticks: [0, 10, 20, 30, 40],
    label: T('只慢一點', 'A bit slow'), val: T('很慢', 'Very slow') });
  function sgd(S, c) {
    const opts = [T('柏油→泥巴', 'Tarmac→Mud'), T('泥巴→柏油', 'Mud→Tarmac')];
    const cv = c || (typeof document !== 'undefined' ? (sgd._c || (sgd._c = document.createElement('canvas').getContext('2d'))) : null);
    const w = Math.ceil(Math.max.apply(null, opts.map(s => (cv ? W5.tw(cv, s, 22) : 120)))) + 30;
    return { x0: 946 - 2 * w - 8, y: ROW_B, w, h: 40, opts, idx: S.rev ? 1 : 0, col: C_IN };
  }

  function draw(c, S) {
    const R = cur(S), Lay = layout(c, S), dragging = !!(S.drag && (S.drag.what === 'th' || S.drag.what === 's'));
    const tc = dragging ? 0 : clamp(S.tc, 0, R.dur), st = stateAt(R, tc);
    const showOut = !dragging && tc >= R.tDone + 0.25;
    road(c, ROAD);
    dash(c, V2(R.V.x, ROAD.y0 + 8), V2(R.V.x, ROAD.y1 - 8), C_NRM, 0.9);
    clipRoad(c, () => {
      /* 把手的活動範圍（淡黃虛線弧） */
      const ap = arcPts(S); c.save(); c.globalAlpha = 0.45; c.setLineDash([4, 6]); c.strokeStyle = C_IN; c.lineWidth = 2.5;
      c.beginPath(); ap.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      const pe = add(startOf(S), mul(dirOf(S.rev, maxOf(S)), RH)); c.lineTo(pe.x, pe.y); c.stroke(); c.restore();
      /* 拖曳中：淡虛線預告路線 */
      if (dragging) {
        c.save(); c.globalAlpha = 0.5; c.setLineDash([8, 8]); c.strokeStyle = COL.white; c.lineWidth = 2.5; c.beginPath();
        R.rec.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); c.restore();
      }
      tracks(c, R, tc);
      /* 路徑導引線＋角度弧 */
      if (R.th1 > 0.5) {
        c.save(); c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.5; c.lineCap = 'round';
        const pA = sub(R.V, mul(R.h1, 150)); c.beginPath(); c.moveTo(pA.x, pA.y); c.lineTo(R.V.x, R.V.y);
        if (showOut) { const pB = add(R.V, mul(R.h2, 150)); c.lineTo(pB.x, pB.y); }
        c.stroke(); c.restore();
        angArc(c, R.V, V2(0, S.rev ? 1 : -1), mul(R.h1, -1), 44, C_AI);
        if (showOut) angArc(c, R.V, V2(0, S.rev ? -1 : 1), R.h2, 44, C_AR);
      }
      if (tc > 0.3) drawCar(c, stateAt(R, 0), 0.35, true);
      drawCar(c, st, 1);
      speedArrows(c, st);
    });
    /* 把手 */
    const hp = handlePos(S), on = !!(S.drag && S.drag.what === 'th'), hov = S.hover === 'th';
    UI.handle(c, hp.x, hp.y, C_IN, null, null, on, hov, 'x');
    UI.lab(c, Lay.hn.str, Lay.hn.x, Lay.hn.y, C_IN, 22);
    /* 標籤 */
    UI.lab(c, Lay.nl.str, Lay.nl.x, Lay.nl.y, COL.white, 22);
    [[Lay.ta, C_FAST], [Lay.tm, C_SLOW]].forEach(([q, col]) => {
      const x0 = q.x - q.w / 2;
      UI.lab(c, q.name, x0, q.y, COL.white, 22, 'left');
      pill(c, q.t, x0 + q.w1 + 10 + q.w2 / 2, q.y, col);
    });
    if (R.th1 > 0.5 || showOut) pill(c, Lay.ai.str, Lay.ai.x, Lay.ai.y, C_AI);
    if (showOut) pill(c, Lay.ar.str, Lay.ar.x, Lay.ar.y, C_AR);
    inset(c, S, R, showOut);
    /* 圖下方操作列 */
    c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fillRect(0, STRIP_Y, 960, 540 - STRIP_Y);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, STRIP_Y); c.lineTo(960, STRIP_Y); c.stroke(); c.restore();
    const r = ratioOf(S.slow);
    UI.lab(c, T(`泥巴有多慢（輪速＝柏油的 ${r.toFixed(2)} 倍）`, `Mud speed = ${r.toFixed(2)} × tarmac`), (SLD.x0 + SLD.x1) / 2, ROW_A, COL.white, 22);
    UI.slider(c, sld(S));
    const sg = sgd(S, c);
    UI.lab(c, T('方向', 'Direction'), sg.x0 + sg.w + 4, ROW_A, COL.white, 22);
    UI.segs(c, sg);
  }

  /* ═════ 指標 ═════ */
  function hit(S, x, y) {
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'dir', idx: si };
    if (UI.sliderHit(SLD, x, y)) return { what: 's' };
    const hp = handlePos(S);
    if (Math.hypot(x - hp.x, y - hp.y) <= UI.HIT) return { what: 'th' };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.th, S.slow, S.rev].join();
    if (d.what === 'dir') { const i = UI.segHit(sgd(S), x, ROW_B); if (i >= 0) S.rev = i === 1; }
    else if (d.what === 's') S.slow = clamp(Math.round(UI.sliderV(SLD, x)), 0, 40);
    else if (d.what === 'th') {
      const P = startOf(S), dx = x - P.x, dy = (S.rev ? -1 : 1) * (y - P.y);
      let a = Math.atan2(dx, dy) / DEG;
      if (a < -90) a = 0;
      S.th = Math.round(clamp(a, 0, maxOf(S)));
    }
    const ch = [S.th, S.slow, S.rev].join() !== before;
    if (ch) S.tc = 0;
    return ch;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);
  function step(S, dt) {
    if (S.drag && (S.drag.what === 'th' || S.drag.what === 's')) return false;
    const R = cur(S);
    if (S.tc >= R.dur + 0.3) return false;
    S.tc += dt; return true;
  }

  /* ═════ 結果框 ═════ */
  const VERD = v => (v === 'toward' ? `<b class="lw-p">${T('偏向法線', 'toward the normal')}</b>` : v === 'away' ? `<b class="lw-ok">${T('偏離法線', 'away from the normal')}</b>` : `<b>${T('沒有轉彎', 'no turn')}</b>`);
  function compare(S) {
    const th = thEff(S);
    const A = simulate(S.rev, th, R_FAST), rB = S.rev ? slowestOk(th) : R_SLOW, B = simulate(S.rev, th, rB);
    const ta = Math.abs(th - Math.round(A.th2)), tb = Math.abs(th - Math.round(B.th2));
    const more = Math.abs(B.th2 - B.th1) > Math.abs(A.th2 - A.th1) + 1e-6, less = Math.abs(B.th2 - B.th1) < Math.abs(A.th2 - A.th1) - 1e-6;
    return { th, A, B, rB, ta, tb, more, less };
  }
  function result(S) {
    const R = cur(S), th = thEff(S), r = ratioOf(S.slow), v = verdict(R), turn = Math.abs(th - Math.round(R.th2));
    let tn = '';
    if (v !== 'none') tn = turn >= 1 ? T(`（轉了 ${turn}°）`, ` (turned ${turn}°)`) : T('（轉不到 1°）', ' (less than 1°)');
    const l1 = T(`入射角 <b class="lw-c">${deg(R.th1)}</b> → 折射角 <b class="lw-ok">${deg(R.th2)}</b>　${VERD(v)}${tn}`,
      `Incidence <b class="lw-c">${deg(R.th1)}</b> → refraction <b class="lw-ok">${deg(R.th2)}</b>　${VERD(v)}${tn}`);
    const dir = S.rev ? T('泥巴 → 柏油（變快）', 'mud → tarmac (speeds up)') : T('柏油 → 泥巴（變慢）', 'tarmac → mud (slows down)');
    const l2 = T(`方向：<b class="lw-y">${dir}</b>　泥巴輪速＝柏油的 <b class="lw-y">${r.toFixed(2)}</b> 倍（相對）`,
      `Direction: <b class="lw-y">${dir}</b>　Mud wheel speed = <b class="lw-y">${r.toFixed(2)}</b> × tarmac (relative)`);
    const C = compare(S);
    let l3;
    if (th === 0) {
      l3 = T(`垂直${S.rev ? '開出來' : '開進去'}：泥巴只慢一點（0.90 倍）或很慢（${C.rB.toFixed(2)} 倍），折射角都是 ${deg(C.A.th2)}、${deg(C.B.th2)} → <span class="lw-c">不轉彎，只${S.rev ? '變快' : '變慢'}</span>`,
        `Head-on: a bit slow (0.90×) or very slow (${C.rB.toFixed(2)}×) mud, refraction ${deg(C.A.th2)} and ${deg(C.B.th2)} → <span class="lw-c">no turn, only ${S.rev ? 'faster' : 'slower'}</span>`);
    } else if (C.rB >= R_FAST - 1e-9) {
      l3 = T(`這麼斜，只有泥巴只慢一點（0.90 倍）時車才開得出來：折射角 ${deg(C.A.th2)}`, `This steep, the car only gets out when the mud is just a bit slow (0.90×): refraction ${deg(C.A.th2)}`);
    } else {
      const wz = C.more ? '轉得愈多' : C.less ? '轉得愈少' : '轉得一樣', we = C.more ? 'the more it turns' : C.less ? 'the less it turns' : 'it turns the same';
      const nm = S.rev ? T(`慢到 ${C.rB.toFixed(2)} 倍`, `as slow as ${C.rB.toFixed(2)}×`) : T('很慢（0.50 倍）', 'very slow (0.50×)');
      l3 = T(`同樣斜 ${th}° ${S.rev ? '開出來' : '開進去'}：泥巴只慢一點（0.90 倍）→ 折射角 ${deg(C.A.th2)}（轉 ${C.ta}°）；${nm} → 折射角 ${deg(C.B.th2)}（轉 ${C.tb}°）<br><span class="lw-c">泥巴愈慢，${wz}</span>`,
        `Same ${th}° ${S.rev ? 'out of' : 'into'} the mud: a bit slow (0.90×) → refraction ${deg(C.A.th2)} (turns ${C.ta}°); ${nm} → refraction ${deg(C.B.th2)} (turns ${C.tb}°)<br><span class="lw-c">The slower the mud, ${we}</span>`);
    }
    let l4 = '';
    if (S.rev) {
      const m = thMaxRev(r);
      if (m < TH_MAX) l4 = T(`<span style="color:#a3b8b0">從泥巴開出來，泥巴是 ${r.toFixed(2)} 倍時，車頭最斜只能 ${m}°：再斜，先出泥巴的輪子一加速，車就被扭回泥巴裡，開不出來。</span>`,
        `<span style="color:#a3b8b0">Leaving ${r.toFixed(2)}× mud, the heading can slant at most ${m}°: any steeper and the wheel that gets out first speeds up and twists the car back into the mud.</span>`);
    }
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>` + (l4 ? `<div>${l4}</div>` : '');
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, tc: 0 }, INIT);
  const api = make({
    key: 'why', tab: 'why',
    titleZh: '動手做：換個方向、換種泥巴，車頭轉多少？', titleEn: 'Try it: change the heading and the mud — how much does the car turn?',
    subZh: '拖車頭前的黃色把手，改變車開向界面的方向（入射角）；再拉圖下方「泥巴有多慢」，看車頭轉多少。也可以切換方向，讓車從泥巴開回柏油路。',
    subEn: 'Drag the yellow handle in front of the car to change the direction it heads for the boundary (angle of incidence). Then drag "mud speed" under the picture and see how much the car turns. You can also switch direction so the car drives out of the mud.',
    tipZh: '拖方向、拉泥巴的慢度，看車怎麼轉？', tipEn: 'Drag the heading, set how slow the mud is: how does the car turn?',
    init() { const S = fresh(); S.onStart = (s2, w) => { if (w === 'th' || w === 's') s2.tc = 0; }; return S; }, touchNone: true,
    controls() { return []; },
    pointer, step, draw, result,
    snapshot(S) { const R = cur(S); return { th: S.th, thEff: thEff(S), slow: S.slow, r: ratioOf(S.slow), rev: S.rev, th1: Math.round(R.th1), th2: Math.round(R.th2), verdict: verdict(R), tc: +S.tc.toFixed(2), dur: +R.dur.toFixed(2), thMax: maxOf(S) }; }
  });
  document.addEventListener('langchange', () => { try { LAY.clear(); api.relang(); } catch (_) {} });

  /* ═════ 檢查 ═════ */
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    const sinPred = R => { const k = R.rev ? 1 / R.r : R.r, s = Math.sin(R.th1 * DEG) * k; return s >= 1 ? 90 : Math.asin(s) / DEG; };
    try {
      let fail = [], errMax = 0, errAt = '', bad = [], n = 0;
      const rs = [0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5];
      rs.forEach(r => {
        for (let th = 0; th <= TH_MAX; th++) {
          const F = simulate(false, th, r); n++;
          if (!F.ok) { fail.push('進' + th + '/' + r); continue; }
          const e = Math.abs(F.th2 - sinPred(F)); if (e > errMax) { errMax = e; errAt = '進' + th + '°/' + r; }
          if (th === 0 ? Math.abs(F.th2) > 1e-9 || Math.abs(F.psi1 - F.psi0) > 1e-12 : !(F.th2 < F.th1)) bad.push('進' + th + '/' + r);
          if (Math.abs(F.th1 - th) > 1e-9) bad.push('入射' + th);
        }
        const m = thMaxRev(r);
        for (let th = 0; th <= m; th++) {
          const B = simulate(true, th, r); n++;
          if (!B.ok) { fail.push('出' + th + '/' + r); continue; }
          const e = Math.abs(B.th2 - sinPred(B)); if (e > errMax) { errMax = e; errAt = '出' + th + '°/' + r; }
          if (th === 0 ? Math.abs(B.th2) > 1e-9 : !(B.th2 > B.th1)) bad.push('出' + th + '/' + r);
        }
      });
      ok('每個入射角（0～75°、每 1°）× 9 種泥巴：車都開得過界面、兩輪都過去', fail.length === 0, fail.slice(0, 6).join(' ') || n + ' 組');
      ok('柏油→泥巴：折射角＜入射角（偏向法線）；泥巴→柏油：折射角＞入射角（偏離）；0° 完全不轉', bad.length === 0, bad.slice(0, 6).join(' '));
      ok('獨立驗算：積分出的折射角和「sin 比＝輪速比」相差 < 0.5°', errMax < 0.5, errMax.toFixed(3) + '° @' + errAt);
      /* 泥巴愈慢，轉得愈多（固定入射角） */
      let mono = [];
      [10, 30, 45, 60, 75].forEach(th => { let prev = -1; rs.forEach(r => { const R = simulate(false, th, r), t = R.th1 - R.th2; if (t < prev - 1e-9) mono.push('進' + th + '/' + r); prev = t; }); });
      [10, 20, 28].forEach(th => { let prev = -1; rs.forEach(r => { if (thMaxRev(r) < th) return; const R = simulate(true, th, r), t = R.th2 - R.th1; if (t < prev - 1e-9) mono.push('出' + th + '/' + r); prev = t; }); });
      ok('同一入射角：泥巴愈慢，轉得愈多（兩個方向都是）', mono.length === 0, mono.join(' '));
      /* 光路可逆：進泥巴的折射角當成出泥巴的入射角，出來的角度回到原來 */
      let rv = 0; [0.9, 0.75, 0.5].forEach(r => [20, 40, 60, 75].forEach(th => { const F = simulate(false, th, r), t2 = Math.round(F.th2); if (t2 <= thMaxRev(r)) { const B = simulate(true, t2, r); rv = Math.max(rv, Math.abs(B.th2 - sinPred(B)) + Math.abs(sinPred(B) - Math.asin(Math.sin(t2 * DEG) / r) / DEG)); } }));
      ok('光路可逆（出泥巴的角度與進泥巴一致，誤差 < 0.5°）', rv < 0.5, rv.toFixed(3));
      /* 泥巴→柏油的最大角：在最大角開得出來、再斜 3° 車被扭回泥巴 */
      const tm = rs.map(r => { const m = thMaxRev(r), B = simulate(true, Math.min(TH_MAX, m + 3), r); const e = B.rec[B.rec.length - 1]; return { r, m, back: m >= TH_MAX || (!B.out && e.y > IY) }; });
      ok('泥巴→柏油的最大角（模擬求出）：泥巴愈慢愈小；再斜 3° 車開不出泥巴', tm.every((q, i) => q.back && (i === 0 || q.m <= tm[i - 1].m)), tm.map(q => q.r + ':' + q.m + '°').join(' '));
      ok('每次開完都在 7.5 秒內（約 2～5 秒）', rs.every(r => [0, 40, 75].every(th => simulate(false, th, r).dur < 7.4)), [0, 75].map(th => simulate(false, th, 0.5).dur.toFixed(1) + 's').join('、'));
      /* 結果框文字＝計算 */
      const tb = [];
      [[0, 0, false], [30, 0, false], [30, 40, false], [60, 0, false], [60, 40, false], [75, 20, false], [0, 40, true], [30, 0, true], [30, 40, true], [60, 0, true], [75, 40, true]].forEach(q => {
        Object.assign(S, { th: q[0], slow: q[1], rev: q[2] });
        const R = cur(S), t = result(S).replace(/<[^>]+>/g, ''), v = verdict(R);
        const en = isEn();
        if (t.indexOf(en ? `Incidence ${deg(R.th1)} → refraction ${deg(R.th2)}` : `入射角 ${deg(R.th1)} → 折射角 ${deg(R.th2)}`) < 0) tb.push(q.join() + '角');
        const vw = en ? (v === 'toward' ? 'toward the normal' : v === 'away' ? 'away from the normal' : 'no turn') : (v === 'toward' ? '偏向法線' : v === 'away' ? '偏離法線' : '沒有轉彎');
        if (t.indexOf(vw) < 0) tb.push(q.join() + v);
        if (q[0] === 0 && v !== 'none') tb.push(q.join() + '0°卻轉');
        if (q[0] > 0 && !S.rev && t.indexOf(en ? 'The slower the mud, the more it turns' : '泥巴愈慢，轉得愈多') < 0) tb.push(q.join() + '比較');
      });
      ok('結果框＝計算（入射／折射角、偏向／偏離／沒有轉彎、泥巴愈慢轉得愈多）', tb.length === 0, tb.join(' '));
      /* 字：≥ 22px、不出畫布、不重疊；標籤不壓到車的路線 */
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const c = cv.getContext('2d');
        let small = 0, outB = 0, ovl = [], lay = [], nDraw = 0;
        [false, true].forEach(rev => [0, 10, 20, 30, 40].forEach(slow => [0, 5, 15, 30, 45, 60, 75].forEach(th => [0, 99].forEach(tc => {
          Object.assign(S, { th, slow, rev, tc, drag: null, hover: null });
          W5.debug = true; W5.boxes = []; c.clearRect(0, 0, 960, 540); draw(c, S); W5.debug = false; nDraw++;
          const L = layout(c, S); if (L.bad.length) lay.push(`${rev ? '出' : '進'}${thEff(S)}/${slow}:${L.bad.join(',')}`);
          const B = W5.boxes.slice();
          B.forEach(b => { if (b.size < 22) small++; if (b.x0 < 0 || b.x1 > 960 || b.y0 < 0 || b.y1 > 540) outB++; });
          for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
            const a = B[i], b = B[j];
            if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) ovl.push(`${rev ? '出' : '進'}${th}/${slow}:${a.str}／${b.str}`);
          }
        }))));
        ok('畫布字 ≥ 22px（' + nDraw + ' 個畫面）', small === 0, small);
        ok('畫布字不出畫布', outB === 0, outB);
        ok('畫布字不重疊', ovl.length === 0, ovl.slice(0, 4).join('；'));
        ok("標籤不壓到車的路線、把手、法線、角度弧", lay.length === 0, lay.length + "：" + [...new Set(lay)].slice(0, 40).join(" "));
      }
      Object.assign(S, INIT);
      ok('亂拖 400 次：角度、泥巴、方向守住範圍', UI.fuzz(S, 400, pointer, s => s.th >= 0 && s.th <= TH_MAX && s.slow >= 0 && s.slow <= 40 && typeof s.rev === 'boolean' && thEff(s) <= maxOf(s)) === 0);
      out.stats = { sinErrMax: +errMax.toFixed(3), sinErrAt: errAt, thMaxRev: tm.map(q => [q.r, q.m]), fit: Object.assign({}, FIT) };
    } catch (e) { ok('例外', false, e && e.stack); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, stats: out.stats, results: out };
  }
  window.OB2WhyLab = { check, S: api.S, simulate, thMaxRev, fit: FIT };
})();
