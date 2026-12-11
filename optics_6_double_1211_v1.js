/* ==================================================================
   optics_6_double_1211_v1.js ｜ optics_6 分頁 3「楊氏雙狹縫：光也會干涉」
   5 步：1 雷射過兩縫　2 兩個新波源　3 中央亮帶　4 暗帶與亮帶　5 找位置
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ OW（optics_6_common）
   示意圖（比例放大，畫面左下角註明）：λ＝20 px、d＝112 px、L＝320 px（縫板到屏幕）。
   物理（俯視）：
     兩條縫＝同步的兩個波源，位移 h_i ＝ a(r_i)·cos(k r_i − ωt)，a(r)＝√(2λ/(r+λ))；
     干涉場＝h_1＋h_2（逐點相加）。
     屏幕亮度用「精確」路程差 Δ(y)＝r₂−r₁ 算：I＝cos²(πΔ/λ)，所以亮暗位置和干涉場、
     第 4 步 P 點的讀數完全一致；第 4 步 P 的位置是由 Δ 反解（二分法），不是手放。
     第 5 步用遠場示意（兩光線平行）：小三角形 S₁S₂N 直角在 N，Δ＝d·sinθ；
     大三角形 M-O-P 直角在 O，tanθ＝y/L；兩者相似 → Δ/d ＝ y/MP ≈ y/L（θ 小時 MP ≈ L）。
   效能（2 核心、無 GPU）：干涉場在 160×202 的離屏畫布逐像素算；
     距離、相位索引、振幅只算一次存成陣列，每格只做查表相加；屏幕亮度表也只算一次；
     背景、縫板放在靜態圖層只畫一次。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OW) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const L = OW.L, T = M3.T, P = M3.P, fin = M3.fin, C = OW.C;
  const win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };
  const seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 版面 ── */
  const DX0 = 16, DX1 = 628, DY0 = 64, DY1 = 520;         /* 左邊示意圖區 */
  const PX0 = 642, PX1 = 944, PCX = (PX0 + PX1) / 2;      /* 右側說明欄 */
  const CY = 292, YT = 90, YB = 494;                      /* 中央線、縫板／屏幕上下緣 */
  const SLX = 190, SCX = 510, SCW = 24;                   /* 縫板 x、屏幕 x（屏幕前緣）、屏幕寬 */

  /* ── 物理量（畫布 px，示意） ── */
  const LAM = 20, HALF = 56, LL = SCX - SLX;              /* λ＝20、d＝112、L＝320 */
  const S1 = { x: SLX, y: CY - HALF }, S2 = { x: SLX, y: CY + HALF };
  const PER = 0.28, V = LAM / PER;
  const amp = r => Math.sqrt(2 * LAM / (r + LAM));
  const RED = [255, 77, 77];

  /* 屏幕上離中央 y（往上為正）那一點的精確路程差 Δ＝r₂−r₁ */
  const deltaAt = y => Math.hypot(LL, y + HALF) - Math.hypot(LL, y - HALF);
  function yOfDelta(D) {                                  /* Δ → y（二分法，Δ 隨 y 單調增加） */
    let a = 0, b = CY - YT;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (deltaAt(m) < D) a = m; else b = m; }
    return (a + b) / 2;
  }
  /* 屏幕亮度表（p＝相對中央的像素，往下為正；對稱） */
  const SH = CY - YT, SI = new Float32Array(2 * SH + 1), SRMAX = new Float32Array(2 * SH + 1);
  for (let p = -SH; p <= SH; p++) {
    const D = deltaAt(Math.abs(p));
    SI[p + SH] = Math.pow(Math.cos(Math.PI * D / LAM), 2);
    SRMAX[p + SH] = Math.hypot(LL, Math.abs(p) + HALF);
  }
  const sI = p => { const i = Math.round(p) + SH; return i < 0 || i >= SI.length ? 0 : SI[i]; };

  /* ═══════════ 干涉場（離屏、查表） ═══════════ */
  const FX0 = SLX, FY0 = YT, FW = SCX - SLX, FH = YB - YT, SC = 2, GW = FW / SC, GH = FH / SC;
  const NT = 256, COS = new Float32Array(NT);
  for (let i = 0; i < NT; i++) COS[i] = Math.cos(TAU * i / NT);
  let G = null;
  function initField() {
    const off = document.createElement('canvas'); off.width = GW; off.height = GH;
    const ox = off.getContext('2d'), img = ox.createImageData(GW, GH);
    const n = GW * GH, R1 = new Float32Array(n), R2 = new Float32Array(n), A1 = new Float32Array(n), A2 = new Float32Array(n);
    const I1 = new Int32Array(n), I2 = new Int32Array(n);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, x = FX0 + (i + 0.5) * SC, y = FY0 + (j + 0.5) * SC;
      const r1 = Math.hypot(x - S1.x, y - S1.y), r2 = Math.hypot(x - S2.x, y - S2.y);
      R1[k] = r1; R2[k] = r2; A1[k] = amp(r1); A2[k] = amp(r2);
      I1[k] = Math.round(r1 / LAM * NT); I2[k] = Math.round(r2 / LAM * NT);
    }
    /* 調色盤：波谷深紅褐 → 平衡 → 波峰亮紅（不用純黑） */
    const PAL = new Uint32Array(256), tr = [24, 12, 16], md = [62, 24, 30], cr = [255, 168, 150];
    for (let i = 0; i < 256; i++) {
      const v = (i - 128) / 127, e = v < 0 ? tr : cr, w = Math.min(1, Math.abs(v));
      const c3 = md.map((m, q) => Math.round(m + (e[q] - m) * w));
      PAL[i] = (255 << 24) | (c3[2] << 16) | (c3[1] << 8) | c3[0];
    }
    G = { off, ox, img, buf: new Uint32Array(img.data.buffer), R1, R2, A1, A2, I1, I2, PAL, n };
  }
  /* front：波前半徑（Infinity＝已傳滿） */
  function field(c, t, front, gain) {
    if (!G) initField();
    const { buf, R1, R2, A1, A2, I1, I2, PAL, n } = G;
    const pt = Math.round(t / PER * NT), soft = 1 / (0.5 * LAM), full = !isFinite(front);
    gain = gain || 150;
    for (let k = 0; k < n; k++) {
      let h;
      if (full) h = A1[k] * COS[(I1[k] - pt) & 255] + A2[k] * COS[(I2[k] - pt) & 255];
      else {
        h = 0;
        let w = (front - R1[k]) * soft; if (w > 0) h += (w > 1 ? 1 : w) * A1[k] * COS[(I1[k] - pt) & 255];
        w = (front - R2[k]) * soft; if (w > 0) h += (w > 1 ? 1 : w) * A2[k] * COS[(I2[k] - pt) & 255];
      }
      let q = (128 + h * gain) | 0; if (q < 0) q = 0; else if (q > 255) q = 255;
      buf[k] = PAL[q];
    }
    G.ox.putImageData(G.img, 0, 0);
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(G.off, FX0, FY0, FW, FH); c.restore();
  }
  function dimField(c, a) {
    if (a <= 0.01) return;
    c.fillStyle = 'rgba(15,36,29,' + a.toFixed(3) + ')'; c.fillRect(FX0, FY0, FW, FH);
  }

  /* ═══════════ 靜態圖層（只畫一次） ═══════════ */
  let ST = null;
  function staticLayer() {
    if (ST) return ST;
    ST = document.createElement('canvas'); ST.width = 960; ST.height = 540;
    const c = ST.getContext('2d');
    c.fillStyle = '#0f241d'; W5.rr(c, DX0, DY0, DX1 - DX0, DY1 - DY0, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, PX0, DY0, PX1 - PX0, DY1 - DY0, 14); c.fill();
    c.strokeStyle = 'rgba(163,184,176,0.35)'; c.stroke();
    return ST;
  }

  /* ═══════════ 器材 ═══════════ */
  /* 縫板（兩條細縫的開口寬 8 px） */
  function plate(c) {
    const g = 4, parts = [[YT, S1.y - g], [S1.y + g, S2.y - g], [S2.y + g, YB]];
    c.save();
    parts.forEach(([a, b]) => {
      const gr = c.createLinearGradient(SLX - 6, 0, SLX + 6, 0);
      gr.addColorStop(0, '#9fb3aa'); gr.addColorStop(1, '#5f736b');
      c.fillStyle = gr; c.fillRect(SLX - 6, a, 12, b - a);
    });
    c.restore();
  }
  function slitNames(c, a) {
    T(c, a, 'S₁', SLX - 16, S1.y - 2, C.w1, 24, 'right');
    T(c, a, 'S₂', SLX - 16, S2.y + 2, C.w2, 24, 'right');
  }
  /* 雷射＋光束（beam 0..1 是光束前緣走到哪） */
  const LXR = 124;
  function laser(c, a, beam, glowA) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      const front = LXR + (SLX - 6 - LXR) * clamp01(beam);
      if (beam > 0) {
        const hw = x => 22 + (80 - 22) * (x - LXR) / (SLX - LXR);
        const g = c.createLinearGradient(LXR, 0, SLX, 0);
        g.addColorStop(0, 'rgba(255,77,77,0.55)'); g.addColorStop(1, 'rgba(255,77,77,' + (0.30 * (glowA == null ? 1 : glowA) + 0.12).toFixed(3) + ')');
        c.fillStyle = g; c.beginPath();
        c.moveTo(LXR, CY - 22); c.lineTo(front, CY - hw(front)); c.lineTo(front, CY + hw(front)); c.lineTo(LXR, CY + 22); c.closePath(); c.fill();
      }
      const bg = c.createLinearGradient(0, CY - 34, 0, CY + 34);
      bg.addColorStop(0, '#5b6d75'); bg.addColorStop(1, '#2e3b42');
      c.fillStyle = bg; W5.rr(c, 30, CY - 34, LXR - 30, 68, 10); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.45)'; c.stroke();
      c.fillStyle = '#1d272c'; c.fillRect(LXR - 8, CY - 16, 10, 32);
      W5.glow(c, LXR, CY, 26, C.red, 0.8);
      c.fillStyle = '#ffb3b3'; c.beginPath(); c.arc(LXR, CY, 5, 0, TAU); c.fill();
    });
    T(c, a, L('紅色雷射', 'Red laser'), 77, CY + 60, C.red, 22);
  }
  /* 入射的平面波波前（光束裡的紅色直線，每 λ 一條） */
  function planeFronts(c, t, a) {
    if (a <= 0.02) return;
    const hw = x => 22 + (80 - 22) * (x - LXR) / (SLX - LXR), ph = t / PER;
    M3.withA(c, a, () => {
      c.strokeStyle = 'rgba(255,190,180,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let n = -12; n <= 0; n++) {
        const x = SLX + LAM * (n + (ph - Math.floor(ph)));
        if (x < LXR + 4 || x > SLX - 7) continue;
        c.beginPath(); c.moveTo(x, CY - hw(x) + 3); c.lineTo(x, CY + hw(x) - 3); c.stroke();
      }
    });
  }
  /* 屏幕（側視）；I(p) 已含想要的明暗 */
  function screen(c, I, a) {
    OW.fringes(c, { x: SCX, y: YT, w: SCW, h: YB - YT, vertical: true, mid: SH, I, rgb: RED, a: a == null ? 1 : a });
  }
  function screenName(c, a) { T(c, a, L('屏幕', 'Screen'), SCX + SCW / 2, 74, COL.white, 22); }
  function plateName(c, a) { T(c, a, L('雙狹縫', 'Double slit'), SLX, 74, COL.white, 22); }
  function notToScale(c) { T(c, 1, L('示意，比例放大', 'Not to scale'), 28, 504, COL.dim, 22, 'left'); }

  function titles(c, u, list) { list.forEach(it => P(c, win(u, it[0], it[1]), it[2], 480, 34, it[3] || COL.white, 24)); }

  /* 從縫畫到屏幕上一點的路徑（含深色描邊） */
  function ray(c, A, B, col, prog, a, lw) {
    if (a <= 0.02 || prog <= 0) return;
    const x = A.x + (B.x - A.x) * prog, y = A.y + (B.y - A.y) * prog;
    M3.withA(c, a, () => {
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = (lw || 4) + 4; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke();
      c.strokeStyle = col; c.lineWidth = lw || 4; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke();
    });
  }
  /* 屏幕上的點：亮度 I（0..1）決定紅色光暈 */
  function spot(c, x, y, I, a, name) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      W5.glow(c, x, y, 40, C.red, 0.95 * I);
      c.lineWidth = 4; c.strokeStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke();
      c.fillStyle = C.sum; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill();
    });
    if (name) T(c, a, name, x - 20, y - 20, COL.white, 24, 'right');
  }

  /* 右側：兩個波與相加（示意，等振幅；phi＝第二波落後的相位） */
  const PLX0 = 744, PLX1 = 928, PLS = 26, R1Y = 226, R2Y = 286, R3Y = 372, KX = 3 * Math.PI / (PLX1 - PLX0);
  function scope(c, a, phi, t, title) {
    if (a <= 0.02) return;
    const w = TAU * t / 2;
    const f1 = x => Math.cos(KX * (x - PLX0) - w), f2 = x => Math.cos(KX * (x - PLX0) - w - phi);
    T(c, a, title, PCX, 186, COL.dim, 22);
    M3.withA(c, a, () => {
      const tr = (f, y0, col, lw) => {
        c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
        for (let x = PLX0; x <= PLX1; x += 2) { const y = y0 - PLS * f(x); x === PLX0 ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      };
      [R1Y, R2Y, R3Y].forEach(y => { c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PLX0, y); c.lineTo(PLX1, y); c.stroke(); });
      tr(f1, R1Y, C.w1, 3); tr(f2, R2Y, C.w2, 3); tr(x => f1(x) + f2(x), R3Y, C.sum, 4);
    });
    T(c, a, L('波一', 'Wave 1'), 652, R1Y, C.w1, 22, 'left');
    T(c, a, L('波二', 'Wave 2'), 652, R2Y, C.w2, 22, 'left');
    T(c, a, L('相加', 'Sum'), 652, R3Y, C.sum, 22, 'left');
  }

  /* ═══════════ 第 1 步：雷射過兩縫 ═══════════ */
  const FVX = 690, FVY = 150, FVW = 200, FVH = 270, FVS = FVH / (YB - YT);
  function step1(c, s) {
    const u = s.u;
    const beam = seg(u, 0.2, 1.4), aGhost = win(u, 1.5, 5.6, 0.4), rv = ease(seg(u, 5.2, 6.2));
    /* 縫後：揭曉後兩縫各有一片淡淡散開的紅光（暗示「光會散開」） */
    if (rv > 0.02) M3.withA(c, rv * 0.5, () => {
      [S1, S2].forEach(S => {
        c.save(); c.beginPath(); c.rect(SLX, YT, FW, FH); c.clip();
        const g = c.createRadialGradient(S.x, S.y, 4, S.x, S.y, 330);
        g.addColorStop(0, 'rgba(255,77,77,0.55)'); g.addColorStop(1, 'rgba(255,77,77,0)');
        c.fillStyle = g; c.beginPath(); c.arc(S.x, S.y, 330, -Math.PI / 2, Math.PI / 2); c.fill(); c.restore();
      });
    });
    /* 猜想：光直直穿過兩縫，屏幕上只有兩條亮線 */
    if (aGhost > 0.02) M3.withA(c, aGhost, () => {
      c.setLineDash([10, 8]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,140,140,0.9)';
      [S1, S2].forEach(S => { c.beginPath(); c.moveTo(SLX + 8, S.y); c.lineTo(SCX - 4, S.y); c.stroke(); });
      c.setLineDash([]);
    });
    const ghostI = p => Math.max(Math.exp(-Math.pow((p + HALF) / 7, 2)), Math.exp(-Math.pow((p - HALF) / 7, 2)));
    screen(c, p => (1 - rv) * aGhost * ghostI(p) + rv * sI(p), 1);
    plate(c);
    laser(c, 1, beam, 1);
    slitNames(c, fin(s, 1, 1.2, 0.5));
    plateName(c, 1); screenName(c, 1); notToScale(c);
    titles(c, u, [[-1, 99, L('雷射照向兩條細縫', 'A laser shines on two slits')]]);
    /* 右欄：問題 → 屏幕正面（猜想 → 實際） */
    P(c, fin(s, 1, 1.8, 0.5), L('應該看到兩條亮線嗎？', 'Just two bright lines?'), PCX, 92, COL.white, 24);
    const aF = fin(s, 1, 2.4, 0.5);
    T(c, aF, L('屏幕正面', 'Screen, front view'), PCX, 132, COL.dim, 22);
    if (aF > 0.02) {
      const sc = p => p / FVS;
      OW.fringes(c, { x: FVX, y: FVY, w: FVW, h: FVH, vertical: true, mid: FVH / 2, rgb: RED, a: aF, I: p => ghostI(sc(p)) });
      if (rv > 0.02) OW.fringes(c, { x: FVX, y: FVY, w: FVW, h: FVH, vertical: true, mid: FVH / 2, rgb: RED, a: aF * rv, I: p => sI(sc(p)) });
    }
    T(c, aF * (1 - rv), L('猜：只有兩條亮線', 'Guess: two lines'), PCX, 452, COL.dim, 22);
    T(c, rv, L('實際：很多條亮暗相間', 'Really: many fringes'), PCX, 452, COL.yellow, 22);
    M3.caption(c, fin(s, 1, 7.0, 0.5), L('暗處明明兩縫都照得到？', 'Why any dark bands?'), COL.yellow, PCX, 494, 22);
  }

  /* ═══════════ 第 2 步：兩個新波源 ═══════════ */
  function step2(c, s) {
    const u = s.u, t = u, front = V * Math.max(0, u - 0.6);
    field(c, t, front);
    /* 屏幕：波傳到哪裡，哪裡才亮 */
    screen(c, p => sI(p) * clamp01((front - SRMAX[Math.round(p) + SH]) / (2 * LAM)), 1);
    plate(c);
    laser(c, 1, 1, 1); planeFronts(c, t, 1);
    /* 兩縫的閃光（同步） */
    const ph = 0.5 + 0.5 * Math.cos(TAU * t / PER), aS = fin(s, 2, 0.4, 0.4);
    if (aS > 0.02) M3.withA(c, aS, () => [S1, S2].forEach((S, i) => {
      W5.glow(c, S.x + 4, S.y, 24, C.red, 0.3 + 0.5 * ph);
      c.fillStyle = '#ffd6d0'; c.beginPath(); c.arc(S.x + 4, S.y, 6, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = i ? C.w2 : C.w1; c.stroke();
    }));
    slitNames(c, 1);
    plateName(c, 1); screenName(c, 1); notToScale(c);
    titles(c, u, [[-1, 99, L('每條縫變成一個新的波源', 'Each slit becomes a new source')]]);
    T(c, fin(s, 2, 0.6, 0.5), L('同一束光照亮兩條縫', 'One beam lights both slits'), PCX, 96, COL.white, 22);
    T(c, fin(s, 2, 1.4, 0.5), L('→ 兩個波源同步', '→ sources in step'), PCX, 136, C.sum, 22);
    T(c, fin(s, 2, 2.6, 0.5), L('半圓形波紋散開', 'Half-circle ripples spread'), PCX, 200, COL.white, 22);
    T(c, fin(s, 2, 3.6, 0.5), L('重疊處：兩波相加', 'Overlaps add up'), PCX, 240, COL.white, 22);
    const aK = fin(s, 2, 4.6, 0.5);
    M3.withA(c, aK, () => {
      c.fillStyle = 'rgb(255,168,150)'; c.fillRect(664, 292, 30, 22);
      c.fillStyle = 'rgb(24,12,16)'; c.fillRect(664, 336, 30, 22);
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.strokeRect(664, 292, 30, 22); c.strokeRect(664, 336, 30, 22);
    });
    T(c, aK, L('亮紅：波峰', 'Bright: crest'), 708, 303, COL.white, 22, 'left');
    T(c, aK, L('深色：波谷', 'Dark: trough'), 708, 347, COL.white, 22, 'left');
    M3.caption(c, fin(s, 2, 6.4, 0.5), L('和水波干涉同一回事', 'Same as water waves'), COL.yellow, PCX, 470, 24);
  }

  /* ═══════════ 第 3 步：中央亮帶 ═══════════ */
  const O = { x: SCX, y: CY };
  function step3(c, s) {
    const u = s.u, t = s.t;
    field(c, t, Infinity);
    dimField(c, 0.55 * fin(s, 3, 0, 0.6));
    screen(c, sI, 1);
    plate(c);
    laser(c, 1, 1, 1); planeFronts(c, t, 1);
    const pr = ease(seg(u, 0.5, 2.0));
    ray(c, S1, O, C.w1, pr, 1); ray(c, S2, O, C.w2, pr, 1);
    const aR = fin(s, 3, 2.0, 0.4);
    T(c, aR, 'r₁', 350, CY - HALF / 2 - 22, C.w1, 24, 'center', true);
    T(c, aR, 'r₂', 350, CY + HALF / 2 + 22, C.w2, 24, 'center', true);
    spot(c, O.x, O.y, 1, fin(s, 3, 0.2, 0.4), 'O');
    T(c, fin(s, 3, 6.0, 0.5), L('中央亮帶', 'Central'), SCX + SCW + 10, CY, C.bright, 22, 'left');
    slitNames(c, 1);
    plateName(c, 1); screenName(c, 1); notToScale(c);
    titles(c, u, [[-1, 99, L('屏幕正中央 O：到兩縫一樣遠', 'Centre O: same distance to both slits')]]);
    T(c, aR, 'r₁ ＝ r₂', PCX, 96, COL.white, 24, 'center', true);
    P(c, fin(s, 3, 2.8, 0.4), L('路程差 ＝ 0', 'Path difference = 0'), PCX, 140, C.sum, 24);
    scope(c, fin(s, 3, 3.6, 0.5), 0, t, L('O 點的兩個波', 'The two waves at O'));
    P(c, fin(s, 3, 5.2, 0.4), L('同相 → 疊成亮', 'In step → bright'), PCX, 470, C.sum, 24);
  }

  /* ═══════════ 第 4 步：暗帶與亮帶 ═══════════ */
  /* 路程差（以 λ 為單位）隨時間：每到 ½λ、1λ、1½λ 停一下 */
  function delta4(u) {
    const K = [[0.8, 0], [2.6, 0.5], [3.6, 0.5], [5.4, 1], [6.4, 1], [8.2, 1.5]];
    if (u <= K[0][0]) return 0;
    for (let i = 1; i < K.length; i++) {
      if (u <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * ease((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
    }
    return 1.5;
  }
  const MARKS = [[0, '0', C.bright], [0.5, '½λ', C.dark], [1, '1λ', C.bright], [1.5, '1½λ', C.dark]];
  function step4(c, s) {
    const u = s.u, t = s.t, D = delta4(u), yP = yOfDelta(D * LAM), Pp = { x: SCX, y: CY - yP };
    const I = Math.pow(Math.cos(Math.PI * D), 2);
    field(c, t, Infinity);
    dimField(c, 0.62);
    /* 屏幕：P 掃過的範圍（上下對稱）才亮出來，其餘只留淡淡的 */
    screen(c, p => sI(p) * (Math.abs(p) <= yP + 0.5 ? 1 : 0.12), 1);
    plate(c);
    laser(c, 1, 1, 1); planeFronts(c, t, 1);
    ray(c, S1, Pp, C.w1, 1, 1); ray(c, S2, Pp, C.w2, 1, 1);
    T(c, 1, 'r₁', 350, (S1.y + Pp.y) / 2 - 22, C.w1, 24, 'center', true);
    T(c, 1, 'r₂', 350, (S2.y + Pp.y) / 2 + 22, C.w2, 24, 'center', true);
    spot(c, Pp.x, Pp.y, I, 1, 'P');
    /* 屏幕右邊：已掃過的位置的路程差 */
    MARKS.forEach(([m, str, col]) => {
      const a = clamp01((D - m + 0.03) / 0.03);
      if (a <= 0.02) return;
      const y = CY - yOfDelta(m * LAM);
      M3.withA(c, a, () => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(SCX + SCW + 2, y); c.lineTo(SCX + SCW + 12, y); c.stroke(); });
      T(c, a, str, SCX + SCW + 16, y, col, 22, 'left', true);
    });
    slitNames(c, 1);
    plateName(c, 1); screenName(c, 1); notToScale(c);
    titles(c, u, [[-1, 99, L('P 往上移：路程差越來越大', 'Move P up: the path difference grows')]]);
    const near = m => clamp01(1 - Math.abs(D - m) / 0.04);
    const vCol = near(0.5) + near(1.5) > 0.5 ? C.dark : (near(0) + near(1) > 0.5 ? C.bright : COL.white);
    T(c, 1, L('路程差 r₂ − r₁', 'Path diff. r₂ − r₁'), PCX, 96, COL.dim, 22);
    P(c, 1, D.toFixed(2) + ' λ', PCX, 140, vCol, 26, 'center', true);
    scope(c, 1, TAU * D, t, L('P 點的兩個波', 'The two waves at P'));
    P(c, near(0) * fin(s, 4, 0.1, 0.3), L('同相 → 亮', 'In step → bright'), PCX, 470, C.bright, 24);
    P(c, near(0.5), L('波峰遇波谷 → 全暗', 'Crest + trough → dark'), PCX, 470, C.dark, 22);
    P(c, near(1), L('差 1λ，又同相 → 亮', '1λ: in step → bright'), PCX, 470, C.bright, 22);
    P(c, near(1.5), L('差 1½λ → 又暗', '1½λ → dark again'), PCX, 470, C.dark, 24);
  }

  /* ═══════════ 第 5 步：找位置 ═══════════ */
  const TH = 25 * Math.PI / 180, CT = Math.cos(TH), SN = Math.sin(TH);
  const M = { x: SLX, y: CY }, P5 = { x: SCX, y: CY - LL * Math.tan(TH) };
  const DEL = 2 * HALF * SN;                                         /* Δ ＝ d sinθ（遠場示意） */
  const N5 = { x: S2.x + DEL * CT, y: S2.y - DEL * SN };             /* S₁ 到 S₂ 光線的垂足 */
  function seg2(c, A, B, col, lw, prog, dash) {
    const x = A.x + (B.x - A.x) * prog, y = A.y + (B.y - A.y) * prog;
    c.save(); c.lineCap = 'round'; if (dash) c.setLineDash(dash);
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = lw + 4; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke(); c.restore();
  }
  function dimLine(c, x0, y0, x1, y1, a) {          /* 尺寸線（兩端短槓） */
    M3.withA(c, a, () => {
      const len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len * 8, ny = (x1 - x0) / len * 8;
      c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x0, y0); c.lineTo(x1, y1);
      c.moveTo(x0 - nx, y0 - ny); c.lineTo(x0 + nx, y0 + ny); c.moveTo(x1 - nx, y1 - ny); c.lineTo(x1 + nx, y1 + ny); c.stroke();
    });
  }
  function step5(c, s) {
    const u = s.u, t = s.t;
    if (u < 0.8) { field(c, t, Infinity); dimField(c, 0.62 + 0.38 * ease(u / 0.7)); }
    screen(c, sI, 0.35);
    plate(c);
    laser(c, 1 - fin(s, 5, 0, 0.6), 1, 1);
    /* 大三角形 M-O-P */
    const pM = ease(seg(u, 0.5, 1.6)), aTri = fin(s, 5, 1.6, 0.5);
    M3.withA(c, aTri, () => {
      c.fillStyle = 'rgba(255,224,102,0.12)'; c.beginPath(); c.moveTo(M.x, M.y); c.lineTo(SCX, CY); c.lineTo(P5.x, P5.y); c.closePath(); c.fill();
      c.strokeStyle = COL.white; c.lineWidth = 2; c.strokeRect(SCX - 14, CY - 14, 14, 14);
    });
    if (pM > 0) {
      /* 從 M 出發的兩條線：靠近縫的一小段畫淡虛線，讓出位置給小三角形 */
      const G0 = 56, Ma = { x: M.x + G0, y: CY }, Mb = { x: M.x + G0 * CT, y: M.y - G0 * SN };
      const pa = clamp01((pM * (SCX - SLX) - G0) / (SCX - SLX - G0));
      M3.withA(c, 0.45, () => { seg2(c, M, Ma, COL.white, 2, clamp01(pM * 6), [4, 5]); seg2(c, M, Mb, COL.white, 2, clamp01(pM * 6), [4, 5]); });
      if (pa > 0) {
        M3.withA(c, 0.85, () => seg2(c, Ma, { x: SCX, y: CY }, COL.white, 3, pa, [10, 8]));
        seg2(c, Mb, P5, COL.white, 4, pa);
      }
    }
    M3.withA(c, fin(s, 5, 0.4, 0.4), () => { c.fillStyle = COL.white; c.beginPath(); c.arc(M.x, M.y, 6, 0, TAU); c.fill(); });
    spot(c, P5.x, P5.y, 0.5, fin(s, 5, 1.2, 0.4), 'P');
    T(c, fin(s, 5, 1.2, 0.4), 'O', SCX - 18, CY + 24, COL.white, 24, 'right');
    /* 大三角形的 θ、L、y */
    const aA = fin(s, 5, 2.0, 0.4);
    M3.withA(c, aA, () => { c.strokeStyle = C.sum; c.lineWidth = 3; c.beginPath(); c.arc(M.x, M.y, 100, -TH, 0); c.stroke(); });
    T(c, aA, 'θ', M.x + 122 * Math.cos(TH / 2), M.y - 122 * Math.sin(TH / 2), C.sum, 26, 'center', true);
    M3.withA(c, aA * 0.6, () => { c.strokeStyle = COL.white; c.lineWidth = 1.5; c.setLineDash([3, 5]);
      c.beginPath(); c.moveTo(SCX, CY + 8); c.lineTo(SCX, 446); c.stroke(); c.setLineDash([]); });
    dimLine(c, SLX + 8, 446, SCX, 446, aA);
    T(c, aA, 'L', (SLX + SCX) / 2, 446, COL.white, 26, 'center', true);
    dimLine(c, SCX + SCW + 18, CY, SCX + SCW + 18, P5.y, aA);
    T(c, aA, 'y', SCX + SCW + 32, (CY + P5.y) / 2, COL.white, 26, 'left', true);
    P(c, fin(s, 5, 2.6, 0.4), L('θ 其實很小（放大畫）', 'Real θ is tiny (enlarged)'), 318, 128, COL.yellow, 22);
    /* 小三角形 S₁-S₂-N：兩條光線幾乎平行（屏幕很遠） */
    const pR = ease(seg(u, 3.0, 4.2)), RL = 150;
    [S1, S2].forEach((S, i) => {
      if (pR <= 0) return;
      const E = { x: S.x + RL * CT, y: S.y - RL * SN };
      c.save();
      const g = c.createLinearGradient(S.x, S.y, E.x, E.y);
      const col = i ? '255,128,64' : '77,210,255';
      g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(0.7, 'rgba(' + col + ',0.9)'); g.addColorStop(1, 'rgba(' + col + ',0)');
      c.lineCap = 'round'; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(S.x, S.y); c.lineTo(S.x + (E.x - S.x) * pR, S.y + (E.y - S.y) * pR); c.stroke();
      c.strokeStyle = g; c.lineWidth = 4; c.stroke(); c.restore();
    });
    const aD = fin(s, 5, 3.4, 0.4);
    dimLine(c, 112, S1.y, 112, S2.y, aD);
    T(c, aD, 'd', 94, CY, COL.white, 26, 'center', true);
    const aN = fin(s, 5, 4.4, 0.4);
    if (aN > 0.02) M3.withA(c, aN, () => {
      seg2(c, S1, N5, COL.white, 2.5, 1, [6, 5]);
      c.fillStyle = 'rgba(255,224,102,0.22)'; c.beginPath(); c.moveTo(S1.x, S1.y); c.lineTo(S2.x, S2.y); c.lineTo(N5.x, N5.y); c.closePath(); c.fill();
      /* N 的直角記號 */
      const q = 10, ux = CT, uy = -SN;
      const nx = (S1.x - N5.x) / Math.hypot(S1.x - N5.x, S1.y - N5.y), ny = (S1.y - N5.y) / Math.hypot(S1.x - N5.x, S1.y - N5.y);
      c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath();
      c.moveTo(N5.x - ux * q, N5.y - uy * q); c.lineTo(N5.x - ux * q + nx * q, N5.y - uy * q + ny * q); c.lineTo(N5.x + nx * q, N5.y + ny * q); c.stroke();
      c.lineCap = 'round'; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 11; c.beginPath(); c.moveTo(S2.x, S2.y); c.lineTo(N5.x, N5.y); c.stroke();
      c.strokeStyle = C.sum; c.lineWidth = 7; c.stroke();
      c.strokeStyle = C.sum; c.lineWidth = 3; c.beginPath(); c.arc(S1.x, S1.y, 26, Math.PI / 2 - TH, Math.PI / 2); c.stroke();
    });
    T(c, aN, 'Δ', (S2.x + N5.x) / 2 + 26 * SN + 8, (S2.y + N5.y) / 2 + 26 * CT, C.sum, 26, 'center', true);
    T(c, aN, 'θ', S1.x + 50 * Math.cos(Math.PI / 2 - TH / 2), S1.y + 50 * Math.sin(Math.PI / 2 - TH / 2), C.sum, 22, 'center', true);
    slitNames(c, 1);
    plateName(c, 1); screenName(c, 1); notToScale(c);
    titles(c, u, [[-1, 99, L('用 d sinθ 找亮帶位置', 'Locate fringes with d sinθ')]]);
    /* 右欄：推導（主線 d sinθ，小角度再換成 y） */
    T(c, aN, L('Δ ＝ 路程差', 'Δ = path difference'), PCX, 96, C.sum, 22);
    P(c, fin(s, 5, 5.2, 0.4), 'Δ ＝ d sinθ', PCX, 140, C.sum, 26, 'center', true);
    T(c, fin(s, 5, 6.0, 0.4), L('亮帶：d sinθ ＝ mλ', 'Bright: d sinθ = mλ'), PCX, 192, C.bright, 22);
    T(c, fin(s, 5, 6.8, 0.4), L('暗帶：d sinθ ＝ (m＋½)λ', 'Dark: d sinθ = (m + ½)λ'), PCX, 232, C.dark, 22);
    T(c, fin(s, 5, 7.6, 0.4), 'm = 0, 1, 2, …', PCX, 272, COL.dim, 22, 'center', true);
    T(c, fin(s, 5, 8.2, 0.4), L('θ 很小時才能用', 'Only for small θ'), PCX, 328, COL.white, 22);
    P(c, fin(s, 5, 8.4, 0.4), 'sinθ ≈ tanθ ＝ y / L', PCX, 370, COL.white, 22, 'center', true);
    P(c, fin(s, 5, 9.0, 0.4), 'y ≈ mλL / d', PCX, 424, C.bright, 24, 'center', true);
    P(c, fin(s, 5, 9.4, 0.4), 'y ≈ (m + ½)λL / d', PCX, 478, C.dark, 24, 'center', true);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('odouble', {
    canvas: 'cvs-odouble',
    steps: [10, 10, 9, 11, 11],
    draw(c, s) { c.drawImage(staticLayer(), 0, 0); STEPS[s.n](c, s); }
  });
})();
