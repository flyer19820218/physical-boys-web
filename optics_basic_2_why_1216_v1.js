/* ==================================================================
   optics_basic_2_why_1216_v1.js ｜ 光學二 分頁 2「車子開進泥巴，為什麼會轉彎？」（折射成因）
   5 步：1 兩種路面　2 一邊先減速　3 車頭偏向法線　4 出泥巴偏離　5 垂直不轉彎
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→（有載入才用）AnimBar → 本檔
   註冊：W5.register('ob2_why', { canvas:'cvs-ob2_why', ... })；步驟鈕 btn-ob2_why-1～5
   ------------------------------------------------------------------
   俯視圖：上半＝柏油路（快）、下半＝爛泥巴（慢），界面是水平線 y＝IY，法線＝垂直界面的白色虛線。
   物理模型（運動學，不手寫角度）：
     車子只看「前軸」：左、右兩個前輪相距 w（輪距），兩輪都沿車頭方向 h 前進，
       各輪速度由它「自己」在哪一種路面決定（柏油 vF、泥巴 vS，vS／vF＝0.75，和光在水中／空氣中的速度比相同）。
     前軸中點 C 的速度＝(vL＋vR)/2 · h；車頭轉動的角速度 ω＝(vL − vR)/w（兩輪速度差讓車身繞前軸轉）。
       h＝(cosψ, sinψ)，右手方向 r＝(−sinψ, cosψ)；左輪＝C − r·w/2、右輪＝C ＋ r·w/2。
     每一步的車都用 simulate() 以 1 ms 小步長積分（Euler），每 0.01 s 存一筆，畫面只做插值（draw 仍是純函式）。
     由這個模型可推得 sin(折射角)／sin(入射角)＝v出／v入（輪子一前一後跨過界面的那段時間，車頭轉的量剛好如此），
       程式不套這條公式，只拿它在 OB2Why.check() 裡和積分結果比對（誤差應 < 0.2°）。
     畫面上的入射角、折射角＝車頭方向向量與法線的夾角（acos 內積），進場前與出場後各量一次，取整數度。
     第 3、4、5 步右側「換成一束光」的光線，直接用同一台車算出的進場／出場方向畫（不另外寫角度）。
     後輪與車身只是跟著前軸畫（簡化模型），不參與計算。
   顏色語意（沿用 optics_basic_1_reflect／optics_basic_2_mirror）：入射光＝黃 #ffe066、折射光＝珊瑚 #ff8040、
     法線＝白色虛線、入射角＝青 #4dd2ff、折射角＝綠 #33cc99；快＝綠標籤、慢＝珊瑚標籤（輪子外框與速度箭頭同色）；
     柏油路＝深灰藍、泥巴＝暗棕；車身＝淡藍（同 mirror 第 5 步的小車）。
   不畫人、不畫手。車只是比喻：第 3 步底部一行小字點出「光沒有輪子」。
   檢查用：window.OB2Why 匯出 simulate、各步的模擬結果、角度與 check()。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 時間 ── */
  const STEPS = [12, 15, 15, 15, 13];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_AI = COL.teal, C_AR = COL.green, C_DIM = COL.dim;
  const C_FAST = COL.green, C_SLOW = COL.coral, C_CAR = '#8ab4ff';
  const ASPH = '#2b3846', ASPH2 = '#33424f', MUD = '#4a3221', MUD2 = '#5a3f29', MUD3 = '#3a2618';

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508, NOTE_Y = 470;
  const IY = 267;                                                  /* 界面 */
  const WIDE = { x0: 20, x1: 940, y0: 86, y1: 448 };               /* 第 1、2 步：整片路面 */
  const ROADL = { x0: 20, x1: 600, y0: 86, y1: 448 };              /* 第 3～5 步：左邊路面 */
  const INSET = { x0: 616, x1: 940, y0: 86, y1: 448, cx: 778 };    /* 第 3～5 步：右邊「換成一束光」 */
  const RATIO = 0.75;                                              /* vS／vF（光：水中／空氣中 ≈ 0.75） */

  /* ═══════════ 向量 ═══════════ */
  const V2 = (x, y) => ({ x, y });
  const add = (a, b) => V2(a.x + b.x, a.y + b.y), sub = (a, b) => V2(a.x - b.x, a.y - b.y), mul = (a, k) => V2(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const hdg = psi => V2(Math.cos(psi), Math.sin(psi));
  const rightOf = psi => V2(-Math.sin(psi), Math.cos(psi));
  /* 與法線的夾角（度）：法線方向取「沿行進方向穿過界面」的那一邊 */
  const angN = h => Math.acos(Math.min(1, Math.abs(h.y))) / DEG;

  /* ═══════════ 運動學模擬（兩個前輪） ═══════════
     o：{ V 預定穿過界面的點, th 入射角(度), up 是否往上開（從泥巴出來）, w 輪距, vF, vS, back 起點離 V 多遠, T 模擬秒數 } */
  const speedAt = (y, o) => (y > IY ? o.vS : o.vF);
  function simulate(o) {
    const psi0 = (o.up ? -1 : 1) * (90 - o.th) * DEG;              /* 一律往右開 */
    const C0 = sub(o.V, mul(hdg(psi0), o.back));
    const dt = 0.001, REC = 0.01, nRec = Math.round(o.T / REC);
    const rec = [];
    let C = C0, psi = psi0, t = 0;
    const ev = { tL: null, tR: null, tC: null, xC: null };
    let pL = null, pR = null, pC = C.y > IY;
    const snap = () => {
      const r = rightOf(psi), Lw = sub(C, mul(r, o.w / 2)), Rw = add(C, mul(r, o.w / 2));
      rec.push({ x: C.x, y: C.y, psi, vL: speedAt(Lw.y, o), vR: speedAt(Rw.y, o) });
    };
    snap();
    for (let i = 1; i <= nRec; i++) {
      for (let k = 0; k < REC / dt - 1e-9; k++) {
        const r = rightOf(psi), Lw = sub(C, mul(r, o.w / 2)), Rw = add(C, mul(r, o.w / 2));
        const vL = speedAt(Lw.y, o), vR = speedAt(Rw.y, o);
        const sL = Lw.y > IY, sR = Rw.y > IY, sC = C.y > IY;
        if (pL !== null && sL !== pL && ev.tL === null) ev.tL = t;
        if (pR !== null && sR !== pR && ev.tR === null) ev.tR = t;
        if (sC !== pC && ev.tC === null) { ev.tC = t; ev.xC = C.x; }
        pL = sL; pR = sR; pC = sC;
        C = add(C, mul(hdg(psi), (vL + vR) / 2 * dt));
        psi += (vL - vR) / o.w * dt;
        t += dt;
      }
      snap();
    }
    const h1 = hdg(psi0), h2 = hdg(psi);
    return { o, rec, REC, C0, psi0, psi1: psi, h1, h2, th1: angN(h1), th2: angN(h2), ev, V: V2(ev.xC == null ? o.V.x : ev.xC, IY) };
  }
  /* 第 t 秒的狀態（t 超出範圍就夾住） */
  function stateAt(S, t) {
    const n = S.rec.length - 1, f = clamp01(t / (n * S.REC)) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
    const a = S.rec[i], b = S.rec[i + 1];
    const C = V2(lerp(a.x, b.x, k), lerp(a.y, b.y, k)), psi = lerp(a.psi, b.psi, k);
    const r = rightOf(psi), w = S.o.w;
    const Lw = sub(C, mul(r, w / 2)), Rw = add(C, mul(r, w / 2));
    return { C, psi, h: hdg(psi), r, Lw, Rw, vL: speedAt(Lw.y, S.o), vR: speedAt(Rw.y, S.o), w };
  }

  /* 各步的車（V＝預定穿越點；實際穿越點由模擬算出，存在 S.V） */
  const SIM1 = simulate({ V: V2(470, IY), th: 55, up: false, w: 56, vF: 70, vS: 70 * RATIO, back: 540, T: 7.0 });
  const SIM2 = simulate({ V: V2(430, IY), th: 55, up: false, w: 100, vF: 36, vS: 36 * RATIO, back: 179, T: 9.6 });
  const SIM3 = simulate({ V: V2(320, IY), th: 55, up: false, w: 56, vF: 90, vS: 90 * RATIO, back: 380, T: 10.5 });
  /* 第 4 步：從泥巴出來，入射角＝第 3 步算出的折射角（光路反過來走） */
  const SIM4 = simulate({ V: V2(290, IY), th: SIM3.th2, up: true, w: 56, vF: 90, vS: 90 * RATIO, back: 330, T: 10.5 });
  const SIM5 = simulate({ V: V2(300, IY), th: 0, up: false, w: 64, vF: 60, vS: 60 * RATIO, back: 300, T: 12.5 });

  /* ═══════════ 畫法 ═══════════ */
  /* 箭頭三角（在 p、朝 u） */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  /* 虛線段：從 p0 往 p1 長出 grow */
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
  /* 光束：segs＝[{p0,p1,col,arrow,fade}]，D＝光線前緣走了多遠（同 mirror 範本） */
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
      if (i < segs.length - 1) {                                     /* 穿過界面閃一下 */
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 24, COL.white, 0.7 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  /* 光束建立後沿路徑前進的亮點（純函式：只看 u） */
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02) return;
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
  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...]（與 mirror 範本同款） */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16;
    x = Math.max(w / 2 + 6, Math.min(954 - w / 2, x));                 /* 夾在畫布內 */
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
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  const deg = v => Math.round(v) + '°';

  /* 路面：上半柏油（深灰藍＋細碎石）、下半泥巴（暗棕＋泥塊），中間一條界面線；zoom＝紋理放大倍率 */
  function road(c, R, a, zoom) {
    if (a <= 0.02) return;
    zoom = zoom || 1;
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.clip();
      c.fillStyle = ASPH; c.fillRect(R.x0, R.y0, R.x1 - R.x0, IY - R.y0);
      c.fillStyle = MUD; c.fillRect(R.x0, IY, R.x1 - R.x0, R.y1 - IY);
      const W0 = R.x1 - R.x0;
      const nA = Math.round(W0 * (IY - R.y0) / (520 * zoom * zoom));
      for (let i = 0; i < nA; i++) {                              /* 柏油碎石 */
        const x = R.x0 + W5.hash(i * 1.37 + 3) * W0, y = R.y0 + W5.hash(i * 2.91 + 7) * (IY - R.y0);
        c.fillStyle = i % 3 ? 'rgba(200,215,228,0.13)' : ASPH2;
        c.beginPath(); c.arc(x, y, (1.2 + W5.hash(i * 5.3) * 1.8) * zoom, 0, TAU); c.fill();
      }
      const nM = Math.round(W0 * (R.y1 - IY) / (2600 * zoom * zoom));
      for (let i = 0; i < nM; i++) {                              /* 泥塊與水窪 */
        const x = R.x0 + W5.hash(i * 3.17 + 11) * W0, y = IY + 6 + W5.hash(i * 4.03 + 5) * (R.y1 - IY - 6);
        const rx = (7 + W5.hash(i * 1.9) * 15) * zoom, ry = rx * (0.45 + W5.hash(i * 2.3) * 0.25);
        c.fillStyle = i % 4 === 0 ? MUD3 : MUD2; c.globalAlpha = a * (i % 4 === 0 ? 0.85 : 0.6);
        c.beginPath(); c.ellipse(x, y, rx, ry, W5.hash(i * 7.7) * 0.6 - 0.3, 0, TAU); c.fill();
      }
      c.globalAlpha = a;
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(R.x0, IY); c.lineTo(R.x1, IY); c.stroke();
      c.restore();
      c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2;
      W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.stroke(); c.restore();
    });
  }
  function clipTo(c, R, fn) { c.save(); W5.rr(c, R.x0 + 1, R.y0 + 1, R.x1 - R.x0 - 2, R.y1 - R.y0 - 2, 13); c.clip(); fn(); c.restore(); }
  /* 法線（白色虛線），從 y0 長到 y1 */
  function normalLine(c, x, y0, y1, a, grow) { dash(c, V2(x, y0), V2(x, y1), C_NRM, a, grow == null ? 1 : grow, 2.5); }

  /* 輪胎痕：兩個前輪從第 0 秒到第 t 秒走過的路 */
  function tracks(c, S, t, a) {
    if (a <= 0.02 || t <= 0) return;
    const w = S.o.w, n = Math.max(2, Math.ceil(t / 0.04));
    M3.withA(c, a, () => {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      ['Lw', 'Rw'].forEach(k => {
        c.beginPath();
        for (let i = 0; i <= n; i++) { const p = stateAt(S, t * i / n)[k]; i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
        c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = Math.max(5, w * 0.13); c.stroke();
        c.strokeStyle = 'rgba(246,243,234,0.26)'; c.lineWidth = Math.max(2, w * 0.05); c.stroke();
      });
      c.restore();
    });
  }

  /* 俯視車：前軸中點 C、車頭朝 psi、輪距 w；前輪外框依所在路面變綠（快）／珊瑚（慢） */
  function drawCar(c, st, a) {
    if (a <= 0.02) return;
    const w = st.w;
    M3.withA(c, a, () => {
      c.save(); c.translate(st.C.x, st.C.y); c.rotate(st.psi);
      /* 影子 */
      c.fillStyle = 'rgba(11,26,21,0.45)'; W5.rr(c, -1.5 * w, -0.46 * w, 1.86 * w, 0.92 * w, 0.18 * w); c.fill();
      const tire = (x, y, ring) => {
        W5.rr(c, x - 0.17 * w, y - 0.075 * w, 0.34 * w, 0.15 * w, 0.04 * w); c.fillStyle = '#1e2329'; c.fill();
        if (ring) { c.lineWidth = Math.max(2.5, w * 0.035); c.strokeStyle = ring; c.stroke(); }
      };
      tire(-1.25 * w, -0.5 * w, null); tire(-1.25 * w, 0.5 * w, null);
      tire(0, -0.5 * w, st.vL >= st.vR && st.vL !== st.vR ? C_FAST : (st.vL < st.vR ? C_SLOW : (st.Lw.y > IY ? C_SLOW : C_FAST)));
      tire(0, 0.5 * w, st.vR > st.vL ? C_FAST : (st.vR < st.vL ? C_SLOW : (st.Rw.y > IY ? C_SLOW : C_FAST)));
      /* 車身 */
      W5.rr(c, -1.53 * w, -0.39 * w, 1.83 * w, 0.78 * w, 0.17 * w);
      c.fillStyle = C_CAR; c.fill(); c.lineWidth = Math.max(2, w * 0.03); c.strokeStyle = COL.white; c.stroke();
      /* 車頂、前後擋風玻璃 */
      W5.rr(c, -1.08 * w, -0.3 * w, 0.82 * w, 0.6 * w, 0.1 * w); c.fillStyle = '#a9c8ff'; c.fill();
      W5.rr(c, -0.27 * w, -0.3 * w, 0.17 * w, 0.6 * w, 0.06 * w); c.fillStyle = 'rgba(200,235,245,0.9)'; c.fill();
      W5.rr(c, -1.3 * w, -0.27 * w, 0.13 * w, 0.54 * w, 0.05 * w); c.fillStyle = 'rgba(200,235,245,0.65)'; c.fill();
      /* 車頭燈 */
      c.fillStyle = '#fff8e0';
      [-0.27, 0.27].forEach(y => { c.beginPath(); c.arc(0.24 * w, y * w, 0.05 * w, 0, TAU); c.fill(); });
      c.restore();
    });
  }
  /* 兩個前輪的速度箭頭（長度＝速度×K，綠＝快、珊瑚＝慢） */
  function speedArrows(c, st, K, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      [['Lw', st.vL], ['Rw', st.vR]].forEach(([k, v]) => {
        const p0 = add(st[k], mul(st.h, st.w * 0.22)), p1 = add(p0, mul(st.h, v * K));
        const col = st[k].y > IY ? C_SLOW : C_FAST;
        c.save(); c.globalAlpha *= 0.9; W5.arrow(c, p0.x, p0.y, p1.x, p1.y, 'rgba(11,26,21,0.9)', 9, 19); c.restore();
        W5.arrow(c, p0.x, p0.y, p1.x, p1.y, col, 5, 16);
      });
    });
  }
  /* 輪子碰到界面時閃一下 */
  function touchFlash(c, S, t, tEv, key, col) {
    if (tEv == null) return;
    const e = t - tEv; if (e < 0 || e > 0.9) return;
    const p = stateAt(S, tEv)[key];
    W5.glow(c, p.x, p.y, S.o.w * 0.6, col, 0.8 * (1 - e / 0.9));
  }
  /* 「柏油路 快」這種名稱＋標籤 */
  function surfTag(c, a, x, y, name, tag, col, size) {
    if (a <= 0.02) return;
    size = size || 26;
    const nw = W5.tw(c, name, size), tw2 = W5.tw(c, tag, 24) + 28, gap = 12, tot = nw + gap + tw2, x0 = x - tot / 2;
    T(c, a, name, x0, y, COL.white, size, 'left');
    P(c, a, tag, x0 + nw + gap, y, col, 24, 'left');
  }
  /* 有引線的標籤：先畫引線（之後車蓋在上面），回傳字卡框 */
  function leader(c, a, from, to, col) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(to.x, to.y); c.stroke(); c.restore();
      c.beginPath(); c.arc(to.x, to.y, 5, 0, TAU); c.fillStyle = col; c.fill();
    });
  }
  /* 轉向箭頭：繞前軸中點的一小段弧（順時針＝往右轉；dir＝+1／−1） */
  function turnArc(c, st, a, dir) {
    if (a <= 0.02) return;
    const R = st.w * 1.3, a0 = st.psi - dir * 0.42, a1 = st.psi + dir * 0.42;
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(st.C.x, st.C.y, R, a0, a1, dir < 0); c.stroke();
      const e = V2(st.C.x + R * Math.cos(a1), st.C.y + R * Math.sin(a1)), tg = V2(-Math.sin(a1) * dir, Math.cos(a1) * dir);
      head(c, e, tg, COL.white, 13); c.restore();
    });
  }

  /* 角度標示（車的路徑）：O＝穿越點，hIn／hOut＝進場／出場方向；up＝往上開 */
  function pathAngles(c, S, a1, a2, gA, gB, rad) {
    const O = S.V, up = S.o.up, nBack = V2(0, up ? 1 : -1), nFwd = V2(0, up ? -1 : 1);
    /* 路徑導引線（白色細線）：進場方向往回、出場方向往前 */
    M3.withA(c, Math.max(a1, a2) * 0.9, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.5; c.lineCap = 'round';
      const pA = sub(O, mul(S.h1, 150 * gA)), pB = add(O, mul(S.h2, 150 * gB));
      c.beginPath(); c.moveTo(pA.x, pA.y); c.lineTo(O.x, O.y); c.lineTo(pB.x, pB.y); c.stroke(); c.restore();
    });
    angArc(c, O, nBack, mul(S.h1, -1), rad, C_AI, a1, gA);
    angArc(c, O, nFwd, S.h2, rad, C_AR, a2, gB);
  }

  /* 右側「換成一束光」：上空氣（快）、下水（慢）；o＝{ S 車的模擬, title, a, D 光前緣, u 脈衝時間, aAng, gA, gB } */
  function lightInset(c, o) {
    const R = INSET, a = o.a; if (a <= 0.02) return;
    const S = o.S, O = V2(R.cx, IY), RL = 132, up = S.o.up;
    M3.withA(c, a, () => {
      c.save(); W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.clip();
      c.fillStyle = 'rgba(159,227,245,0.07)'; c.fillRect(R.x0, R.y0, R.x1 - R.x0, IY - R.y0);
      c.fillStyle = 'rgba(52,120,170,0.42)'; c.fillRect(R.x0, IY, R.x1 - R.x0, R.y1 - IY);
      c.strokeStyle = 'rgba(159,227,245,0.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(R.x0, IY); c.lineTo(R.x1, IY); c.stroke();
      c.restore();
      c.save(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2;
      W5.rr(c, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0, 14); c.stroke(); c.restore();
    });
    fitT(c, a, o.title, R.cx, R.y0 + 22, COL.white, 24, R.x1 - R.x0 - 24);
    normalLine(c, O.x, R.y0 + 44, R.y1 - 12, a * 0.9, 1);
    const pIn = sub(O, mul(S.h1, RL)), pOut = add(O, mul(S.h2, RL));
    const segs = [{ p0: pIn, p1: O, col: C_IN, arrow: 0.55 }, { p0: O, p1: pOut, col: C_OUT, arrow: 0.5, fade: true }];
    beam(c, segs, o.D, a);
    if (o.u > 0) pulses(c, segs, o.u, a);
    /* 介質名稱：放在沒有光線經過的角落 */
    T(c, a, L('空氣', 'Air'), up ? R.x0 + 16 : R.x1 - 16, IY - 32, C_DIM, 22, up ? 'left' : 'right');
    T(c, a, L('水', 'Water'), up ? R.x1 - 16 : R.x0 + 16, IY + 32, '#9fe3f5', 22, up ? 'right' : 'left');
    if (o.gA > 0 && S.th1 > 1) {
      const nBack = V2(0, up ? 1 : -1), nFwd = V2(0, up ? -1 : 1);
      angArc(c, O, nBack, mul(S.h1, -1), 62, C_AI, o.aAng, o.gA);
      angArc(c, O, nFwd, S.h2, 62, C_AR, o.aAng, o.gB);
      /* 數值放在弧外、緊靠法線、在光線那一側（不壓光線） */
      const sA = Math.sign(-S.h1.x) || 1, sB = Math.sign(S.h2.x) || 1;
      const qa = add(O, mul(nBack, 84)), qb = add(O, mul(nFwd, 84));
      T(c, o.aAng * clamp01(o.gA * 2 - 1), deg(S.th1), qa.x + sA * 8, qa.y, C_AI, 24, sA > 0 ? 'left' : 'right', true);
      T(c, o.aAng * clamp01(o.gB * 2 - 1), deg(S.th2), qb.x + sB * 8, qb.y, C_AR, 24, sB > 0 ? 'left' : 'right', true);
    }
  }

  /* ═══════════ 第 1 步：兩種路面 ═══════════ */
  function step1(c, s) {
    const u = s.u, R = WIDE, S = SIM1;
    road(c, R, fin(s, 1, 0, 0.8));
    const tc = Math.max(0, u - 5.0), st = stateAt(S, tc), aCar = fin(s, 1, 5.0, 0.6);
    clipTo(c, R, () => { tracks(c, S, tc, aCar * 0.8); drawCar(c, st, aCar); speedArrows(c, st, 0.9, aCar); });
    const gN = ease(seg(u, 3.6, 4.6)), aN = fin(s, 1, 3.6, 0.3);
    normalLine(c, S.V.x, R.y0 + 44, R.y1 - 14, aN, gN);
    T(c, fin(s, 1, 4.4, 0.5), L('法線（垂直界面）', 'Normal (perpendicular)'), S.V.x + 14, R.y0 + 24, COL.white, 22, 'left');
    T(c, fin(s, 1, 0.8, 0.5), L('界面', 'Boundary'), R.x0 + 16, IY - 20, COL.white, 22, 'left');
    surfTag(c, fin(s, 1, 1.2, 0.5), 790, 150, L('柏油路', 'Tarmac'), L('快', 'fast'), C_FAST, 28);
    surfTag(c, fin(s, 1, 2.0, 0.5), 790, 350, L('爛泥巴', 'Mud'), L('慢', 'slow'), C_SLOW, 28);
    T(c, fin(s, 1, 2.8, 0.5), L('像光在空氣中：光速快', 'Like light in air: fast'), 790, 196, C_DIM, 22);
    T(c, fin(s, 1, 3.2, 0.5), L('像光在水中：光速慢', 'Like light in water: slow'), 790, 396, C_DIM, 22);
    top(c, 0.3 + 0.7 * s.k, '俯視圖：上面柏油路，下面爛泥巴', 'Top view: tarmac above, mud below');
    rich(c, fin(s, 1, 9.0, 0.6), isEn()
      ? [['The car heads into the mud ', COL.white], ['at a slant', C_IN], [' — what happens?', COL.white]]
      : [['車子', COL.white], ['斜斜地', C_IN], ['開向泥巴地，接下來會怎樣？', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：一邊先減速（放大） ═══════════ */
  const T2 = { s: 0.0, stop: 9.6 };
  function step2(c, s) {
    const u = s.u, R = WIDE, S = SIM2, ev = S.ev, w = S.o.w;
    road(c, R, 1, 1.8);
    const tc = Math.min(Math.max(0, u - T2.s), T2.stop), st = stateAt(S, tc), moving = u < T2.s + T2.stop;
    const aArr = moving ? 1 : 1 - fin(s, 2, T2.stop, 0.5);
    normalLine(c, S.V.x, R.y0 + 14, R.y1 - 14, fin(s, 2, 0.3, 0.5) * 0.9, 1);
    T(c, fin(s, 2, 0.3, 0.5), L('法線', 'Normal'), S.V.x + 12, R.y0 + 24, COL.white, 22, 'left');
    /* 原來的方向（淡灰虛線）：兩輪都進泥巴後出現 */
    const tB = Math.max(ev.tL, ev.tR), aG = fin(s, 2, tB + 1.0, 0.5);
    /* 引線標籤（先畫，車蓋在上面） */
    const tA = Math.min(ev.tL, ev.tR);
    const aR = fin(s, 2, tA + 0.3, 0.4) * (1 - fin(s, 2, tB + 0.6, 0.5));
    const aLb = fin(s, 2, tA + 0.9, 0.4) * (1 - fin(s, 2, tB + 0.6, 0.5));
    const boxR = V2(190, 398), boxL = V2(760, 132);
    leader(c, aR, V2(boxR.x + 60, boxR.y - 20), st.Rw, C_SLOW);
    leader(c, aLb, V2(boxL.x - 60, boxL.y + 20), st.Lw, C_FAST);
    clipTo(c, R, () => {
      tracks(c, S, tc, 1);
      touchFlash(c, S, tc, ev.tR, 'Rw', C_SLOW);
      touchFlash(c, S, tc, ev.tL, 'Lw', C_SLOW);
      drawCar(c, st, 1);
      speedArrows(c, st, 2.6, aArr);
      const turning = st.vL !== st.vR ? 1 : 0;
      const aT = fin(s, 2, tA + 0.5, 0.4) * (1 - fin(s, 2, tB, 0.3)) * turning;
      turnArc(c, st, aT, 1);
      dash(c, S.V, add(S.V, mul(S.h1, 280)), COL.white, aG * 0.8, ease(seg(u, tB + 1.0, tB + 1.8)), 3, [10, 8]);
    });
    const gp = add(S.V, mul(S.h1, 280));
    T(c, aG, L('原來的方向', 'Original direction'), gp.x + 14, gp.y, C_DIM, 22, 'left');
    rich(c, aR, isEn() ? [['Right wheel in mud → ', COL.white], ['slow', C_SLOW]]
      : [['右前輪先進泥巴 → ', COL.white], ['變慢', C_SLOW]], boxR.x + 40, boxR.y, C_SLOW, 24, false);
    rich(c, aLb, isEn() ? [['Left wheel on tarmac → ', COL.white], ['fast', C_FAST]]
      : [['左前輪還在柏油路 → ', COL.white], ['仍然快', C_FAST]], boxL.x - 20, boxL.y, C_FAST, 24, false);
    const aBoth = fin(s, 2, tB + 0.6, 0.5);
    rich(c, aBoth, isEn() ? [['Both in mud: ', COL.white], ['equally slow', C_SLOW], [' → no turn', COL.white]]
      : [['兩輪都進泥巴：', COL.white], ['一樣慢', C_SLOW], [' → 不再轉', COL.white]], 745, 132, C_SLOW, 24, false);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, tA + 0.2, 0.4)), '放大看：哪個前輪先碰到泥巴？', 'Zoom in: which front wheel hits the mud first?');
    top(c, fin(s, 2, tA + 0.4, 0.4), '兩輪速度不同，車頭就被扭向一邊', 'Different wheel speeds twist the car around');
    rich(c, fin(s, 2, 12.0, 0.6), isEn()
      ? [['One side ', COL.white], ['slows first', C_SLOW], [', the other is still ', COL.white], ['fast', C_FAST], [' → the car turns', COL.white]]
      : [['一邊先', COL.white], ['變慢', C_SLOW], ['、一邊還', COL.white], ['很快', C_FAST], [' → 車頭轉向法線', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3、4 步共用：車走完全程 → 標角度 → 換成一束光 ═══════════ */
  function refractStep(c, s, S, n, txt) {
    const u = s.u, R = ROADL, ev = S.ev, up = S.o.up;
    road(c, R, 1, 1);
    const tc = Math.max(0, u - 0.3), st = stateAt(S, tc);
    normalLine(c, S.V.x, R.y0 + 44, R.y1 - 14, fin(s, n, 0.3, 0.5) * 0.9, 1);
    T(c, fin(s, n, 0.3, 0.5), L('法線', 'Normal'), S.V.x + 12, R.y0 + 24, COL.white, 22, 'left');
    P(c, fin(s, n, 0.5, 0.5), L('快', 'fast'), txt.fastAt.x, txt.fastAt.y, C_FAST, 24);
    P(c, fin(s, n, 0.5, 0.5), L('慢', 'slow'), txt.slowAt.x, txt.slowAt.y, C_SLOW, 24);
    const tAng = 7.4;
    const gA = ease(seg(u, tAng, tAng + 0.6)), gB = ease(seg(u, tAng + 0.8, tAng + 1.4));
    clipTo(c, R, () => {
      tracks(c, S, tc, 1);
      touchFlash(c, S, tc, up ? ev.tL : ev.tR, up ? 'Lw' : 'Rw', up ? C_FAST : C_SLOW);
      pathAngles(c, S, fin(s, n, tAng, 0.3), fin(s, n, tAng + 0.8, 0.3), gA, gB, 64);
      drawCar(c, st, 1);
      speedArrows(c, st, 0.75, 1);
    });
    /* 角度數值（由車頭方向向量算出） */
    rich(c, fin(s, n, tAng + 0.5, 0.4), isEn() ? [['incidence ', C_AI], [deg(S.th1), C_AI]] : [['入射角 ', C_AI], [deg(S.th1), C_AI]],
      txt.inAt.x, txt.inAt.y, C_AI, 24, false);
    rich(c, fin(s, n, tAng + 1.3, 0.4), isEn() ? [['refraction ', C_AR], [deg(S.th2), C_AR]] : [['折射角 ', C_AR], [deg(S.th2), C_AR]],
      txt.outAt.x, txt.outAt.y, C_AR, 24, false);
    /* 換成一束光 */
    const tL = 9.6;
    lightInset(c, { S, title: L(txt.lightZh, txt.lightEn), a: fin(s, n, tL, 0.5), D: (u - tL - 0.4) * 320,
      u: u - tL - 1.4, aAng: fin(s, n, tL + 1.3, 0.4), gA: ease(seg(u, tL + 1.3, tL + 1.8)), gB: ease(seg(u, tL + 1.9, tL + 2.4)) });
    const tW = 0.3 + Math.min(ev.tL, ev.tR);                       /* 第一個前輪碰到界面 */
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, n, tW, 0.3)), txt.top1[0], txt.top1[1]);
    top(c, fin(s, n, tW + 0.2, 0.3) * (1 - fin(s, n, tAng - 0.2, 0.4)), txt.top2[0], txt.top2[1]);
    top(c, fin(s, n, tAng, 0.4), '角度都從法線量起', 'Both angles are measured from the normal');
    rich(c, fin(s, n, 12.6, 0.6), isEn() ? txt.capEn : txt.capZh, 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：進泥巴 → 偏向法線 ═══════════ */
  const TXT3 = {
    fastAt: V2(540, 122), slowAt: V2(80, 420), inAt: V2(470, 206), outAt: V2(180, 330),
    lightZh: '換成一束光：空氣 → 水', lightEn: 'As light: air → water',
    top1: ['車子斜著開進泥巴，留下輪胎痕', 'The car drives into the mud at a slant'],
    top2: ['右前輪先進泥巴變慢，車頭轉向法線', 'The right wheel slows first; the car turns toward the normal'],
    capZh: [['進入', COL.white], ['慢', C_SLOW], ['的地方：', COL.white], ['折射角', C_AR], ['＜', COL.white], ['入射角', C_AI], ['，', COL.white], ['偏向法線', C_OUT]],
    capEn: [['Into the ', COL.white], ['slow', C_SLOW], [' side: ', COL.white], ['refraction', C_AR], [' < ', COL.white], ['incidence', C_AI], [', ', COL.white], ['toward the normal', C_OUT]]
  };
  function step3(c, s) {
    refractStep(c, s, SIM3, 3, TXT3);
    T(c, fin(s, 3, 13.2, 0.6), L('車只是比喻：光沒有輪子，是光速變慢使它偏向法線', 'Only an analogy: light has no wheels — its change of speed bends it'), 480, NOTE_Y, C_DIM, 22);
  }

  /* ═══════════ 第 4 步：出泥巴 → 偏離法線 ═══════════ */
  const TXT4 = {
    fastAt: V2(80, 120), slowAt: V2(540, 414), inAt: V2(440, 360), outAt: V2(160, 210),
    lightZh: '換成一束光：水 → 空氣', lightEn: 'As light: water → air',
    top1: ['反過來：車從泥巴開回柏油路', 'Reverse it: from the mud back onto tarmac'],
    top2: ['先出泥巴的左前輪先變快', 'The left wheel leaves the mud first and speeds up'],
    capZh: [['進入', COL.white], ['快', C_FAST], ['的地方：', COL.white], ['折射角', C_AR], ['＞', COL.white], ['入射角', C_AI], ['，', COL.white], ['偏離法線', C_FAST]],
    capEn: [['Into the ', COL.white], ['fast', C_FAST], [' side: ', COL.white], ['refraction', C_AR], [' > ', COL.white], ['incidence', C_AI], [', ', COL.white], ['away from the normal', C_FAST]]
  };
  function step4(c, s) { refractStep(c, s, SIM4, 4, TXT4); }

  /* ═══════════ 第 5 步：垂直進入，不轉彎 ═══════════ */
  function step5(c, s) {
    const u = s.u, R = ROADL, S = SIM5, ev = S.ev;
    road(c, R, 1, 1);
    const tc = Math.max(0, u - 0.3), st = stateAt(S, tc);
    normalLine(c, S.V.x, R.y0 + 44, R.y1 - 14, fin(s, 5, 0.3, 0.5) * 0.6, 1);
    clipTo(c, R, () => {
      tracks(c, S, tc, 1);
      touchFlash(c, S, tc, ev.tR, 'Rw', C_SLOW); touchFlash(c, S, tc, ev.tL, 'Lw', C_SLOW);
      drawCar(c, st, 1);
      /* 進泥巴後：淡綠虛線標出原本（快）的箭頭長度，看出箭頭變短 */
      if (st.Lw.y > IY) ['Lw', 'Rw'].forEach(k => {
        const p0 = add(st[k], mul(st.h, st.w * 0.22));
        dash(c, p0, add(p0, mul(st.h, S.o.vF * 1.5)), C_FAST, 0.85, 1, 2.5, [6, 5]);
      });
      speedArrows(c, st, 1.5, 1);
    });
    T(c, fin(s, 5, 0.3, 0.5), L('沿著法線開', 'Along the normal'), S.V.x + 14, R.y0 + 24, COL.white, 22, 'left');
    P(c, fin(s, 5, 0.5, 0.5), L('快', 'fast'), 530, 122, C_FAST, 24);
    P(c, fin(s, 5, 0.5, 0.5), L('慢', 'slow'), 530, 414, C_SLOW, 24);
    const tA = Math.min(ev.tL, ev.tR) + 0.3;
    fitT(c, fin(s, 5, tA + 0.2, 0.4), L('兩輪同時進泥巴', 'Both wheels at once'), 475, 300, COL.white, 24, 240);
    fitT(c, fin(s, 5, tA + 0.8, 0.4), L('箭頭一起變短＝變慢', 'Both arrows shrink'), 475, 336, C_SLOW, 24, 240);
    fitT(c, fin(s, 5, tA + 1.4, 0.4), L('不轉彎', 'No turn'), 475, 372, COL.white, 24, 240);
    const tL = 7.0;
    lightInset(c, { S, title: L('換成一束光：垂直射入水', 'As light: straight into water'), a: fin(s, 5, tL, 0.5), D: (u - tL - 0.4) * 320,
      u: u - tL - 1.4, aAng: 0, gA: 0, gB: 0 });
    T(c, fin(s, 5, tL + 1.6, 0.4), L('不偏折', 'Not bent'), INSET.cx + 64, IY + 60, C_OUT, 24);
    top(c, 0.3 + 0.7 * s.k, '車頭垂直界面開進泥巴', 'Driving into the mud head-on');
    rich(c, fin(s, 5, 10.4, 0.6), isEn()
      ? [['A speed change is needed to turn', COL.white], ['; head-on: only ', COL.white], ['slower', C_SLOW], [', ', COL.white], ['not bent', C_OUT]]
      : [['速度變了，才可能轉彎；', COL.white], ['垂直進入', C_IN], ['只', COL.white], ['變慢', C_SLOW], ['、', COL.white], ['不偏折', C_OUT]], 480, BOT_Y, COL.yellow);
  }

  /* 檢查用（不影響畫面） */
  const sinRule = S => {
    const vIn = S.o.up ? S.o.vS : S.o.vF, vOut = S.o.up ? S.o.vF : S.o.vS;
    const pred = Math.asin(Math.min(1, Math.sin(S.th1 * DEG) * vOut / vIn)) / DEG;
    return { th1: +S.th1.toFixed(3), th2: +S.th2.toFixed(3), th2bySinRule: +pred.toFixed(3), errDeg: +(S.th2 - pred).toFixed(3),
      sinRatio: +(Math.sin(S.th2 * DEG) / Math.sin(Math.max(1e-9, S.th1) * DEG)).toFixed(4), speedRatio: +(vOut / vIn).toFixed(4),
      shown: [deg(S.th1), deg(S.th2)], crossX: +S.V.x.toFixed(1), tWheels: [S.ev.tL, S.ev.tR].map(v => v == null ? null : +v.toFixed(3)) };
  };
  window.OB2Why = {
    simulate, stateAt, sims: { s1: SIM1, s2: SIM2, s3: SIM3, s4: SIM4, s5: SIM5 }, ratio: RATIO, fit: FIT,
    check: () => ({
      s2: sinRule(SIM2), s3: sinRule(SIM3), s4: sinRule(SIM4), s5: sinRule(SIM5),
      /* 第 3 步變慢 → 角度變小；第 4 步變快 → 角度變大；第 5 步不轉 */
      towardNormal: SIM3.th2 < SIM3.th1, awayFromNormal: SIM4.th2 > SIM4.th1, headOnTurnDeg: +(Math.abs(SIM5.psi1 - SIM5.psi0) / DEG).toFixed(4),
      /* 第 4 步出場角應回到第 3 步的入射角（光路可逆） */
      reversibleErrDeg: +(SIM4.th2 - SIM3.th1).toFixed(3)
    })
  };

  W5.register('ob2_why', {
    canvas: 'cvs-ob2_why',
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
  void win;
})();
