/* ==================================================================
   optics_6_single_1211_v1.js ｜ optics_6 分頁 5「一條縫也會產生亮帶和暗帶」（單狹縫繞射）
   5 步：1 寬縫像影子　2 窄縫散開　3 切兩半抵消　4 中央最寬　5 單縫比雙縫
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ OW（optics_6_common）

   第 1、2 步（俯視示意，比例放大，畫面左下角註明）：λ＝16 px、L＝320 px，縫寬 a 從 160 縮到 28。
     縫裡每 4 px 放一個小波源（惠更斯），屏幕和波場都是「逐個小波源相加」的結果：
       E(x,y) ＝ Σ w·e^{ikr}，w ＝ 4/√(λr)·(1＋cosφ)/2（寬縫時 |E|≈1，就是一般的光束）。
     預先把「中央 1 個、往外每加一對」的貢獻累加成 21 層（P[m]），任何縫寬 a＝4(2m＋1)
     都只要查兩層做線性內插；距離與 sin/cos 只算一次。屏幕亮度、亮區寬（亮度 ≥ 最亮的 ¼ 的範圍；幾何影子邊緣正好是 ¼）
     與右欄的兩張屏幕正面（寬縫對照／現在）全部由同一張表算出，所以會看到真的物理：
     縫寬大時亮區跟著變窄（像影子），窄到約 √(λL) 以下反而越來越寬。
   第 3 步（放大示意）：遠場的平行光線，a＝240 px、λ＝80 px，所以 sinθ＝λ/a＝1/3；
     8 個小波源，上半第 k 個與下半第 k 個相隔 a/2，路程差 (a/2)sinθ＝½λ（由幾何直接畫出）。
   第 4、5 步：橫軸以 λL/a 為單位，亮度用 OW.singleI(u)（u＝a·y/(λL)）；雙縫取 d＝a
     （OW.doubleI(u,1)），所以兩者的「路程差＝mλ」落在同一組位置，正好一暗一亮。
     條紋圖用 gamma 提亮暗處；亮度曲線是真實比例（另加放大 10 倍的虛線）。
   效能（2 核心、無 GPU）：波場在 160×202 離屏畫布逐像素查表；背景只畫一次；條紋用一維表。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OW) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const L = OW.L, T = M3.T, P = M3.P, fin = M3.fin, C = OW.C;
  const win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const RED = [255, 77, 77];

  /* ── 版面（同雙狹縫那支） ── */
  const DX0 = 16, DX1 = 628, DY0 = 64, DY1 = 520;
  const PX0 = 642, PX1 = 944, PCX = (PX0 + PX1) / 2;
  const CY = 292, YT = 90, YB = 494;
  const SLX = 190, SCX = 510, SCW = 24;

  /* ── 第 1、2 步的物理量（畫布 px，示意） ── */
  const LAM = 16, LL = SCX - SLX, KW = TAU / LAM;      /* λ＝16、L＝320 */
  const DS = 4, NM = 20;                                   /* 小波源間距 4 px；最多 41 個 */
  const A_WIDE = 160, A_NARROW = 28;
  const PER = 0.2, V = LAM / PER;                           /* 波速 80 px/s */
  const mOf = a => Math.max(0, Math.min(NM, (a / DS - 1) / 2));

  /* ═══════════ 惠更斯表：波場與屏幕（只算一次） ═══════════ */
  const FX0 = SLX, FY0 = YT, FW = SCX - SLX, FH = YB - YT, SC = 2, GW = FW / SC, GH = FH / SC, GN = GW * GH;
  const SH = CY - YT, SN = 2 * SH + 1;                     /* 屏幕：每 1 px 一格，j＝SH 是中央 */
  let H = null;
  function contrib(x, y, out, base) {                       /* 把 41 個波源依 |i| 分層加到 out[m] */
    for (let m = 0; m <= NM; m++) { out[base + 2 * m] = 0; out[base + 2 * m + 1] = 0; }
    const dx = x - SLX;
    for (let i = -NM; i <= NM; i++) {
      const dy = y - (CY + i * DS), r = Math.hypot(dx, dy);
      const w = DS / Math.sqrt(LAM * r) * (1 + dx / r) / 2, ph = KW * r, m = Math.abs(i);
      out[base + 2 * m] += w * Math.cos(ph); out[base + 2 * m + 1] += w * Math.sin(ph);
    }
    for (let m = 1; m <= NM; m++) { out[base + 2 * m] += out[base + 2 * m - 2]; out[base + 2 * m + 1] += out[base + 2 * m - 1]; }
  }
  function initH() {
    const tmp = new Float32Array(2 * (NM + 1));
    const FR = [], FI = [];
    for (let m = 0; m <= NM; m++) { FR.push(new Float32Array(GN)); FI.push(new Float32Array(GN)); }
    const DXc = new Float32Array(GN);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, x = FX0 + (i + 0.5) * SC, y = FY0 + (j + 0.5) * SC;
      contrib(x, y, tmp, 0); DXc[k] = x - SLX;
      for (let m = 0; m <= NM; m++) { FR[m][k] = tmp[2 * m]; FI[m][k] = tmp[2 * m + 1]; }
    }
    const SR = [], SI = [];
    for (let m = 0; m <= NM; m++) { SR.push(new Float32Array(SN)); SI.push(new Float32Array(SN)); }
    for (let j = 0; j < SN; j++) {
      contrib(SCX, YT + j, tmp, 0);
      for (let m = 0; m <= NM; m++) { SR[m][j] = tmp[2 * m]; SI[m][j] = tmp[2 * m + 1]; }
    }
    const off = document.createElement('canvas'); off.width = GW; off.height = GH;
    const ox = off.getContext('2d'), img = ox.createImageData(GW, GH);
    /* 調色盤：波谷深紅褐 → 平衡 → 波峰亮紅（不用純黑；同雙狹縫） */
    const PAL = new Uint32Array(256), tr = [24, 12, 16], md = [62, 24, 30], cr = [255, 168, 150];
    for (let i = 0; i < 256; i++) {
      const v = (i - 128) / 127, e = v < 0 ? tr : cr, w = Math.min(1, Math.abs(v));
      const c3 = md.map((q0, q) => Math.round(q0 + (e[q] - q0) * w));
      PAL[i] = (255 << 24) | (c3[2] << 16) | (c3[1] << 8) | c3[0];
    }
    H = { FR, FI, DXc, SR, SI, off, ox, img, buf: new Uint32Array(img.data.buffer), PAL, scr: new Float32Array(SN), scrA: -1, wideI: null };
    /* 第 2 步右欄的對照：寬縫（a＝10λ）的屏幕亮度，存一份固定的 */
    H.wideI = Float32Array.from(screenOf(A_WIDE).I); H.scrA = -1;
  }
  /* 縫寬 a 時的屏幕亮度（已除以最大值）與亮區寬（亮度 ≥ ¼ 最大值的最外兩點距離） */
  function screenOf(a) {
    if (H.scrA === a) return H.scrInfo;
    const mf = mOf(a), m0 = Math.min(NM - 1, Math.floor(mf)), f = mf - m0;
    const r0 = H.SR[m0], i0 = H.SI[m0], r1 = H.SR[m0 + 1], i1 = H.SI[m0 + 1], out = H.scr;
    let mx = 0;
    for (let j = 0; j < SN; j++) {
      const re = r0[j] + (r1[j] - r0[j]) * f, im = i0[j] + (i1[j] - i0[j]) * f, I = re * re + im * im;
      out[j] = I; if (I > mx) mx = I;
    }
    let lo = SH, hi = SH;
    for (let j = 0; j < SN; j++) { out[j] /= mx; }
    for (let j = 0; j < SN; j++) if (out[j] >= 0.25) { lo = j; break; }
    for (let j = SN - 1; j >= 0; j--) if (out[j] >= 0.25) { hi = j; break; }
    H.scrA = a; H.scrInfo = { I: out, w: hi - lo, amp: Math.sqrt(mx), lo: lo - SH, hi: hi - SH };
    return H.scrInfo;
  }
  const scrI = (info, p) => { const j = Math.round(p) + SH; return j < 0 || j >= SN ? 0 : info.I[j]; };

  /* 波場：縫寬 a、時間 t；front＝波前離縫板的距離（Infinity＝已傳滿） */
  function field(c, a, t, front) {
    if (!H) initH();
    const info = screenOf(a), mf = mOf(a), m0 = Math.min(NM - 1, Math.floor(mf)), f = mf - m0;
    const R0 = H.FR[m0], I0 = H.FI[m0], R1 = H.FR[m0 + 1], I1 = H.FI[m0 + 1], DXc = H.DXc, buf = H.buf, PAL = H.PAL;
    const w = TAU * t / PER, cw = Math.cos(w), sw = Math.sin(w), g = 105 / info.amp, full = !isFinite(front), soft = 1 / (0.5 * LAM);
    for (let k = 0; k < GN; k++) {
      const re = R0[k] + (R1[k] - R0[k]) * f, im = I0[k] + (I1[k] - I0[k]) * f;
      let h = (re * cw + im * sw) * g;
      if (!full) { const e = (front - DXc[k]) * soft; h *= e <= 0 ? 0 : e >= 1 ? 1 : e; }
      let q = (128 + h) | 0; if (q < 0) q = 0; else if (q > 255) q = 255;
      buf[k] = PAL[q];
    }
    H.ox.putImageData(H.img, 0, 0);
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(H.off, FX0, FY0, FW, FH); c.restore();
    return info;
  }

  /* ═══════════ 靜態圖層（只畫一次） ═══════════ */
  let ST = null, ST2 = null;
  function staticLayer() {                                  /* 第 1～3 步：左示意圖＋右說明欄 */
    if (ST) return ST;
    ST = document.createElement('canvas'); ST.width = 960; ST.height = 540;
    const c = ST.getContext('2d');
    c.fillStyle = '#0f241d'; W5.rr(c, DX0, DY0, DX1 - DX0, DY1 - DY0, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, PX0, DY0, PX1 - PX0, DY1 - DY0, 14); c.fill();
    c.strokeStyle = 'rgba(163,184,176,0.35)'; c.stroke();
    return ST;
  }
  function staticLayer2() {                                 /* 第 4、5 步：一整塊圖表區 */
    if (ST2) return ST2;
    ST2 = document.createElement('canvas'); ST2.width = 960; ST2.height = 540;
    const c = ST2.getContext('2d');
    c.fillStyle = '#0f241d'; W5.rr(c, DX0, 56, 960 - 2 * DX0, 464, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.stroke();
    return ST2;
  }

  /* ═══════════ 共用小件 ═══════════ */
  function titles(c, u, str, col) { P(c, 1, str, 480, 34, col || COL.white, 24); }
  function notToScale(c, x, y) { T(c, 1, L('示意，比例放大', 'Not to scale'), x == null ? 28 : x, y == null ? 504 : y, COL.dim, 22, 'left'); }
  function dimLine(c, x0, y0, x1, y1, a, col) {             /* 尺寸線（兩端短槓） */
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len * 8, ny = (x1 - x0) / len * 8;
      c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x0, y0); c.lineTo(x1, y1);
      c.moveTo(x0 - nx, y0 - ny); c.lineTo(x0 + nx, y0 + ny); c.moveTo(x1 - nx, y1 - ny); c.lineTo(x1 + nx, y1 + ny); c.stroke();
      c.strokeStyle = col || COL.white; c.lineWidth = 2.5; c.stroke();
    });
  }
  function seg2(c, A, B, col, lw, prog, dash) {
    if (prog <= 0) return;
    const x = A.x + (B.x - A.x) * prog, y = A.y + (B.y - A.y) * prog;
    c.save(); c.lineCap = 'round'; if (dash) c.setLineDash(dash);
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = lw + 4; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(x, y); c.stroke(); c.restore();
  }

  /* ── 第 1、2 步的器材 ── */
  function plate(c, a) {                                    /* 縫板（縫寬 a，中央在 CY） */
    const parts = [[YT, CY - a / 2], [CY + a / 2, YB]];
    c.save();
    parts.forEach(([y0, y1]) => {
      if (y1 - y0 < 1) return;
      const gr = c.createLinearGradient(SLX - 6, 0, SLX + 6, 0);
      gr.addColorStop(0, '#9fb3aa'); gr.addColorStop(1, '#5f736b');
      c.fillStyle = gr; c.fillRect(SLX - 6, y0, 12, y1 - y0);
    });
    c.restore();
  }
  const LXR = 124, BHW = 100;
  const bhw = x => 22 + (BHW - 22) * (x - LXR) / (SLX - LXR);
  function laser(c, beam) {
    const front = LXR + (SLX - 6 - LXR) * clamp01(beam);
    if (beam > 0) {
      const g = c.createLinearGradient(LXR, 0, SLX, 0);
      g.addColorStop(0, 'rgba(255,77,77,0.55)'); g.addColorStop(1, 'rgba(255,77,77,0.38)');
      c.fillStyle = g; c.beginPath();
      c.moveTo(LXR, CY - 22); c.lineTo(front, CY - bhw(front)); c.lineTo(front, CY + bhw(front)); c.lineTo(LXR, CY + 22); c.closePath(); c.fill();
    }
    const bg = c.createLinearGradient(0, CY - 34, 0, CY + 34);
    bg.addColorStop(0, '#5b6d75'); bg.addColorStop(1, '#2e3b42');
    c.fillStyle = bg; W5.rr(c, 30, CY - 34, LXR - 30, 68, 10); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.45)'; c.stroke();
    c.fillStyle = '#1d272c'; c.fillRect(LXR - 8, CY - 16, 10, 32);
    W5.glow(c, LXR, CY, 26, C.red, 0.8);
    c.fillStyle = '#ffb3b3'; c.beginPath(); c.arc(LXR, CY, 5, 0, TAU); c.fill();
    T(c, 1, L('紅色雷射', 'Red laser'), 77, CY + 60, C.red, 22);
  }
  function planeFronts(c, t) {                              /* 入射平面波的波前（每 λ 一條） */
    const ph = t / PER;
    c.save(); c.strokeStyle = 'rgba(255,190,180,0.8)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let n = -8; n <= 0; n++) {
      const x = SLX + LAM * (n + (ph - Math.floor(ph)));
      if (x < LXR + 4 || x > SLX - 7) continue;
      c.beginPath(); c.moveTo(x, CY - bhw(x) + 3); c.lineTo(x, CY + bhw(x) - 3); c.stroke();
    }
    c.restore();
  }
  function screen(c, info, a) {
    OW.fringes(c, { x: SCX, y: YT, w: SCW, h: YB - YT, vertical: true, mid: SH, I: p => (a == null ? 1 : a) * scrI(info, p), rgb: RED });
  }
  function names12(c) {
    T(c, 1, L('單狹縫', 'Single slit'), SLX, 74, COL.white, 22);
    T(c, 1, L('屏幕', 'Screen'), SCX + SCW / 2, 74, COL.white, 22);
  }
  /* 縫邊緣直直往前的「影子線」＋屏幕上亮區括號 */
  function shadowLines(c, a, al) {
    if (al <= 0.02) return;
    M3.withA(c, al, () => {
      c.setLineDash([8, 8]); c.lineWidth = 2.5; c.strokeStyle = 'rgba(246,243,234,0.85)';
      [CY - a / 2, CY + a / 2].forEach(y => { c.beginPath(); c.moveTo(SLX + 8, y); c.lineTo(SCX - 3, y); c.stroke(); });
      c.setLineDash([]);
    });
  }
  function slitDim(c, a, al) {
    dimLine(c, SLX - 22, CY - a / 2, SLX - 22, CY + a / 2, al);
    T(c, al, 'a', SLX - 34 - Math.max(0, 14 - a / 4), CY, COL.white, 26, 'right', true);
  }
  function brightDim(c, info, al) {
    const x = SCX + SCW + 16;
    dimLine(c, x, CY + info.lo, x, CY + info.hi, al, C.bright);
    T(c, al, L('亮區', 'Bright'), x + 14, CY, C.bright, 22, 'left');
  }

  /* ═══════════ 第 1 步：寬縫像影子 ═══════════ */
  const FVX = 693, FVW = 200, FVY = 196, FVH = 220, FVS = FVH / (YB - YT);
  function step1(c, s) {
    const u = s.u, t = u, a = A_WIDE;
    const beam = seg(u, 0.2, 1.4), front = V * Math.max(0, u - 1.4);
    const info = field(c, a, t, front);
    const sA = clamp01((front - LL) / (3 * LAM));
    screen(c, info, sA);
    plate(c, a); laser(c, beam); if (beam >= 1) planeFronts(c, t);
    shadowLines(c, a, fin(s, 1, 5.8, 0.5));
    slitDim(c, a, fin(s, 1, 0.8, 0.4));
    brightDim(c, info, fin(s, 1, 6.2, 0.5));
    names12(c); notToScale(c);
    titles(c, u, L('寬縫：屏幕上就像縫的影子', 'Wide slit: the screen shows its shadow'));
    /* 右欄 */
    T(c, fin(s, 1, 0.8, 0.4), L('縫寬 a 遠大於波長 λ', 'Slit a ≫ wavelength λ'), PCX, 96, COL.white, 22);
    P(c, fin(s, 1, 1.2, 0.4), 'a = ' + (a / LAM).toFixed(1) + ' λ', PCX, 138, COL.yellow, 24, 'center', true);
    const aF = fin(s, 1, 2.0, 0.5);
    T(c, aF, L('屏幕正面', 'Screen, front view'), PCX, 176, COL.dim, 22);
    if (aF > 0.02) OW.fringes(c, { x: FVX, y: FVY, w: FVW, h: FVH, vertical: true, mid: FVH / 2, rgb: RED, a: aF, I: p => sA * scrI(info, p / FVS) });
    T(c, fin(s, 1, 6.6, 0.5), L('亮區 ≈ 縫寬', 'Bright part ≈ slit width'), PCX, 446, C.bright, 22);
    M3.caption(c, fin(s, 1, 7.2, 0.5), L('像影子：光幾乎直直走', 'Straight, like a shadow'), COL.yellow, PCX, 494, 22);
  }

  /* ═══════════ 第 2 步：窄縫散開 ═══════════ */
  /* 第 2 步右欄：兩張屏幕正面並排（左＝寬縫固定對照，右＝現在） */
  const CMPW = 112, CMPX = [666, 806];
  const aOf2 = u => A_WIDE + (A_NARROW - A_WIDE) * ease(seg(u, 0.6, 7.4));
  function step2(c, s) {
    const u = s.u, t = s.t, a = aOf2(u);
    const info = field(c, a, t, Infinity);
    screen(c, info, 1);
    plate(c, a); laser(c, 1); planeFronts(c, t);
    shadowLines(c, a, 1);
    slitDim(c, a, 1);
    brightDim(c, info, 1);
    names12(c); notToScale(c);
    titles(c, u, L('把縫變窄：光反而散開', 'Narrow the slit: the light spreads out'));
    /* 右欄：讀數＋「亮區寬－縫寬」曲線（同一張表） */
    T(c, 1, L('把縫慢慢變窄', 'Slowly narrow the slit'), PCX, 96, COL.white, 22);
    P(c, 1, 'a = ' + (a / LAM).toFixed(1) + ' λ', PCX, 138, COL.yellow, 24, 'center', true);
    const aG = fin(s, 2, 0.3, 0.5), wide = { I: H.wideI };
    T(c, aG, L('屏幕正面', 'Screen, front view'), PCX, 176, COL.dim, 22);
    [[wide, L('寬縫 10λ', 'Wide 10λ'), COL.dim], [info, L('現在', 'Now'), C.bright]].forEach(([inf, name, col], i) => {
      if (aG <= 0.02) return;
      OW.fringes(c, { x: CMPX[i], y: FVY, w: CMPW, h: FVH, vertical: true, mid: FVH / 2, rgb: RED, a: aG, I: p => scrI(inf, p / FVS) });
      T(c, aG, name, CMPX[i] + CMPW / 2, FVY + FVH + 24, col, 22);
    });
    M3.caption(c, fin(s, 2, 7.6, 0.5), L('縫越窄，光散得越開', 'Narrower, more spread'), COL.yellow, PCX, 480, 24);
  }

  /* ═══════════ 第 3 步：切兩半抵消（放大示意，遠場平行光線） ═══════════ */
  const X3 = 196, A3T = 200, A3B = 440, A3 = A3B - A3T, LAM3 = 80, SIN3 = LAM3 / A3;
  const COS3 = Math.sqrt(1 - SIN3 * SIN3), DIR = { x: COS3, y: -SIN3 }, NRM = { x: SIN3, y: COS3 };
  const NSRC = 8, RAYL = 330;
  const srcY = j => A3T + (j + 0.5) * A3 / NSRC;
  const along = (p, d) => ({ x: p.x + DIR.x * d, y: p.y + DIR.y * d });
  const EA = { x: X3, y: A3T }, EB = { x: X3, y: A3B }, EN = along(EB, A3 * SIN3);  /* BN ＝ a sinθ */
  const PAIR0 = 3.8, PAIRD = 1.2;
  function step3(c, s) {
    const u = s.u, t = s.t;
    /* 入射光（從左邊來的平面波） */
    M3.withA(c, 1, () => {
      const g = c.createLinearGradient(30, 0, X3, 0);
      g.addColorStop(0, 'rgba(255,77,77,0.05)'); g.addColorStop(1, 'rgba(255,77,77,0.30)');
      c.fillStyle = g; c.fillRect(30, A3T, X3 - 36, A3);
      const ph = (t / 0.5) % 1;
      c.strokeStyle = 'rgba(255,190,180,0.45)'; c.lineWidth = 2.5;
      for (let n = 0; n < 4; n++) { const x = 40 + (n + ph) * 36; if (x > X3 - 10) continue; c.beginPath(); c.moveTo(x, A3T + 4); c.lineTo(x, A3B - 4); c.stroke(); }
    });
    /* 縫板 */
    c.save();
    [[96, A3T], [A3B, 500]].forEach(([y0, y1]) => {
      const gr = c.createLinearGradient(X3 - 7, 0, X3 + 7, 0); gr.addColorStop(0, '#9fb3aa'); gr.addColorStop(1, '#5f736b');
      c.fillStyle = gr; c.fillRect(X3 - 7, y0, 14, y1 - y0);
    });
    c.restore();
    T(c, 1, L('單縫（放大）', 'Slit (zoomed)'), X3, 78, COL.white, 22);
    /* 上半／下半 */
    const aH = fin(s, 3, 0.8, 0.5);
    M3.withA(c, aH, () => {
      c.setLineDash([6, 5]); c.strokeStyle = COL.white; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X3 - 26, (A3T + A3B) / 2); c.lineTo(X3 + 26, (A3T + A3B) / 2); c.stroke(); c.setLineDash([]);
    });
    dimLine(c, X3 - 40, A3T, X3 - 40, (A3T + A3B) / 2 - 4, aH, C.w1);
    dimLine(c, X3 - 40, (A3T + A3B) / 2 + 4, X3 - 40, A3B, aH, C.w2);
    T(c, aH, L('上半', 'Top'), X3 - 56, (A3T * 3 + A3B) / 4, C.w1, 22, 'right');
    T(c, aH, L('下半', 'Bottom'), X3 - 56, (A3T + A3B * 3) / 4, C.w2, 22, 'right');
    dimLine(c, 46, A3T, 46, A3B, fin(s, 3, 0.4, 0.4));
    T(c, fin(s, 3, 0.4, 0.4), 'a', 62, (A3T + A3B) / 2, COL.white, 26, 'left', true);
    /* 光線（往很遠的屏幕上 P 點，彼此平行） */
    const pR = ease(seg(u, 1.6, 2.8)), cur = Math.floor((u - PAIR0) / PAIRD), allDone = u >= PAIR0 + 4 * PAIRD;
    const pairState = k => (allDone || cur > k ? 2 : cur === k && u >= PAIR0 ? 1 : 0);   /* 0 未輪到、1 進行中、2 已抵消 */
    for (let j = 0; j < NSRC; j++) {
      const S = { x: X3, y: srcY(j) }, k = j % 4, st = pairState(k), E = along(S, (S.y - A3T) * SIN3 + RAYL);
      const col = j < 4 ? C.w1 : C.w2, al = st === 2 ? 0.28 : st === 1 ? 1 : 0.75, lw = st === 1 ? 4 : 2.5;
      M3.withA(c, al, () => seg2(c, S, E, col, lw, pR));
    }
    /* 波前（垂直於光線，過上邊緣 A）與邊緣路程差 BN ＝ a sinθ ＝ λ */
    /* 配對進行時，邊緣的 λ 構圖先淡下去，讓出位置給 ½λ */
    const pairOn = fin(s, 3, PAIR0 - 0.3, 0.4) * (1 - fin(s, 3, PAIR0 + 4 * PAIRD, 0.4));
    const aW = fin(s, 3, 2.8, 0.5), aWe = aW * (1 - 0.75 * pairOn);
    if (aW > 0.02) M3.withA(c, aWe, () => {
      seg2(c, EA, EN, COL.white, 2.5, 1, [7, 6]);
      seg2(c, EB, EN, C.sum, 7, 1);
      const q = 11; c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath();
      c.moveTo(EN.x - DIR.x * q, EN.y - DIR.y * q); c.lineTo(EN.x - DIR.x * q - NRM.x * q, EN.y - DIR.y * q - NRM.y * q);
      c.lineTo(EN.x - NRM.x * q, EN.y - NRM.y * q); c.stroke();
      /* θ：水平線與光線的夾角 */
      c.setLineDash([5, 5]); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.beginPath(); c.moveTo(EB.x, EB.y); c.lineTo(EB.x + 150, EB.y); c.stroke(); c.setLineDash([]);
      c.strokeStyle = C.sum; c.lineWidth = 3; c.beginPath(); c.arc(EB.x, EB.y, 120, -Math.asin(SIN3), 0); c.stroke();
    });
    T(c, aW, 'θ', EB.x + 138, EB.y - 22, C.sum, 24, 'center', true);
    T(c, aW * (1 - pairOn), 'λ', (EB.x + EN.x) / 2 + NRM.x * 22, (EB.y + EN.y) / 2 + NRM.y * 22, C.sum, 26, 'center', true);
    /* 小波源 */
    const aS = fin(s, 3, 0.2, 0.5);
    for (let j = 0; j < NSRC; j++) {
      const k = j % 4, st = pairState(k), y = srcY(j);
      M3.withA(c, aS, () => {
        const col = st === 2 ? '#7b8f87' : (j < 4 ? C.w1 : C.w2);
        if (st === 1) W5.glow(c, X3, y, 22, col, 0.7);
        c.fillStyle = col; c.beginPath(); c.arc(X3, y, 7, 0, TAU); c.fill();
        c.lineWidth = 2; c.strokeStyle = '#f6f3ea'; c.stroke();
      });
    }
    /* 進行中的那一對：從上面那個作垂線到下面那條光線，多出的一段 ＝ (a/2)sinθ ＝ ½λ */
    if (!allDone && cur >= 0 && cur < 4) {
      const v = cur, aP = win(u, PAIR0 + v * PAIRD, PAIR0 + (v + 1) * PAIRD, 0.2);
      const U = { x: X3, y: srcY(v) }, D = { x: X3, y: srcY(v + 4) }, F = along(D, (A3 / 2) * SIN3);
      if (aP > 0.02) M3.withA(c, aP, () => {
        seg2(c, U, F, COL.white, 2, 1, [5, 5]);
        seg2(c, D, F, C.sum, 8, 1);
        c.strokeStyle = COL.white; c.lineWidth = 2.5; c.beginPath();
        c.moveTo(U.x + 18, U.y); c.quadraticCurveTo(U.x + 52, (U.y + D.y) / 2, D.x + 18, D.y); c.stroke();
      });
      T(c, aP, '½λ', (D.x + F.x) / 2 + NRM.x * 30 + 8, (D.y + F.y) / 2 + NRM.y * 30, C.sum, 24, 'center', true);
    }
    T(c, fin(s, 3, 2.2, 0.5), L('平行光線 → 很遠的屏幕上 P 點', 'Parallel rays → point P far away'), 412, 476, COL.dim, 22);
    notToScale(c, 28, 504);
    titles(c, u, L('把縫切成上下兩半：一對一對抵消', 'Split the slit in half: pairs cancel'));
    /* 右欄 */
    T(c, fin(s, 3, 0.2, 0.4), L('縫上每一點都是小波源', 'Every point is a source'), PCX, 96, COL.white, 22);
    T(c, fin(s, 3, 3.0, 0.4), L('兩邊緣路程差 a sinθ ＝ λ', 'Edges: a sinθ = λ'), PCX, 138, C.sum, 22);
    const aSc = fin(s, 3, PAIR0, 0.4) * (1 - fin(s, 3, PAIR0 + 4 * PAIRD + 0.1, 0.4));
    if (aSc > 0.02) {
      const k = Math.max(0, Math.min(3, cur));
      scope3(c, aSc, t, L('第 ' + (k + 1) + ' 對：相差 ½λ', 'Pair ' + (k + 1) + ': ½λ apart'));
      P(c, aSc, L('波峰遇波谷 → 抵消', 'Crest meets trough → 0'), PCX, 446, C.dark, 22);
    }
    const aE = fin(s, 3, PAIR0 + 4 * PAIRD + 0.4, 0.4);
    P(c, aE, L('全部成對抵消', 'Every pair cancels'), PCX, 210, COL.white, 24);
    P(c, fin(s, 3, PAIR0 + 4 * PAIRD + 0.8, 0.4), L('→ P 是第一暗帶', '→ P: 1st dark band'), PCX, 266, C.dark, 24);
    P(c, fin(s, 3, PAIR0 + 4 * PAIRD + 1.2, 0.4), 'a sinθ = λ', PCX, 336, C.dark, 26, 'center', true);
    P(c, fin(s, 3, PAIR0 + 4 * PAIRD + 1.6, 0.4), 'y ≈ λL / a', PCX, 400, C.dark, 26, 'center', true);
  }
  /* 右欄小示波：上半第 k 個（青）、下半第 k 個（珊瑚，落後 ½λ）、相加（黃，平的） */
  const PLX0 = 744, PLX1 = 928, PLS = 24, R1Y = 222, R2Y = 282, R3Y = 362, KX = 3 * Math.PI / (PLX1 - PLX0);
  function scope3(c, a, t, title) {
    const w = TAU * t / 2;
    const f1 = x => Math.cos(KX * (x - PLX0) - w), f2 = x => Math.cos(KX * (x - PLX0) - w - Math.PI);
    T(c, a, title, PCX, 182, COL.white, 22);
    M3.withA(c, a, () => {
      const trc = (f, y0, col, lw) => {
        c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
        for (let x = PLX0; x <= PLX1; x += 2) { const y = y0 - PLS * f(x); x === PLX0 ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      };
      [R1Y, R2Y, R3Y].forEach(y => { c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PLX0, y); c.lineTo(PLX1, y); c.stroke(); });
      trc(f1, R1Y, C.w1, 3); trc(f2, R2Y, C.w2, 3); trc(x => f1(x) + f2(x), R3Y, C.sum, 4);
    });
    T(c, a, L('上', 'Top'), 656, R1Y, C.w1, 22, 'left');
    T(c, a, L('下', 'Bot'), 656, R2Y, C.w2, 22, 'left');
    T(c, a, L('相加', 'Sum'), 656, R3Y, C.sum, 22, 'left');
  }

  /* ═══════════ 第 4 步：中央最寬（OW.singleI） ═══════════ */
  const X40 = 480, US4 = 112, UM4 = 3.4, SY0 = 66, SY1 = 122, BY4 = 430, TY4 = 190, GAMMA = 0.45;
  const ux4 = v => X40 + v * US4, iy4 = I => BY4 - (BY4 - TY4) * I;
  /* 旁邊亮帶的最大亮度（數值找，不是寫死） */
  function lobePeak(a, b) { let best = 0, bu = a; for (let v = a; v <= b; v += 0.0005) { const I = OW.singleI(v); if (I > best) { best = I; bu = v; } } return { I: best, u: bu }; }
  const PK1 = lobePeak(1, 2), PK2 = lobePeak(2, 3);
  const pct = I => (100 * I).toFixed(1) + '%';
  function curve4(c, x0u, x1u, f, col, lw, dash, uMinAbs) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath(); let first = true;
    for (let v = x0u; v <= x1u + 1e-9; v += 0.02) {
      if (uMinAbs && Math.abs(v) < uMinAbs) { first = true; continue; }
      const X = ux4(v), Y = iy4(Math.min(1.02, f(v)));
      if (first) { c.moveTo(X, Y); first = false; } else c.lineTo(X, Y);
    }
    c.stroke(); c.restore();
  }
  function step4(c, s) {
    const u = s.u;
    titles(c, u, L('屏幕上的完整圖樣', 'The full pattern on the screen'));
    /* 條紋（正面，暗處提亮）：從中央往兩邊揭開 */
    const rS = UM4 * ease(seg(u, 0.2, 1.8));
    OW.fringes(c, { x: ux4(-UM4), y: SY0, w: 2 * UM4 * US4, h: SY1 - SY0, rgb: RED, gamma: GAMMA,
      I: p => (Math.abs(p / US4) <= rS ? OW.singleI(p / US4) : 0) });
    /* 座標軸 */
    const aAx = fin(s, 4, 1.4, 0.4);
    M3.withA(c, aAx, () => {
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ux4(-UM4) - 6, BY4); c.lineTo(ux4(UM4) + 6, BY4); c.stroke();
      c.strokeStyle = 'rgba(163,184,176,0.25)'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(ux4(-UM4), TY4); c.lineTo(ux4(UM4), TY4); c.stroke(); c.setLineDash([]);
    });
    T(c, aAx, '100%', ux4(-UM4) - 4, TY4, COL.dim, 22, 'right', true);
    T(c, aAx, '0', ux4(-UM4) - 4, BY4, COL.dim, 22, 'right', true);
    /* 亮度曲線（真實比例） */
    const rC = UM4 * ease(seg(u, 1.6, 3.6));
    if (rC > 0) curve4(c, -rC, rC, OW.singleI, C.bright, 4);
    /* 旁邊亮帶放大 10 倍（虛線） */
    const a10 = fin(s, 4, 4.6, 0.6);
    if (a10 > 0.02) M3.withA(c, a10, () => {
      curve4(c, 1, UM4, v => 10 * OW.singleI(v), 'rgba(255,224,102,0.8)', 2.5, [7, 6]);
      curve4(c, -UM4, -1, v => 10 * OW.singleI(v), 'rgba(255,224,102,0.8)', 2.5, [7, 6]);
    });
    T(c, a10, L('虛線：放大 10 倍', 'Dashed: × 10'), ux4(UM4), 236, COL.yellow, 22, 'right');
    /* 暗帶：u ＝ ±1、±2、±3 */
    const aD = fin(s, 4, 3.6, 0.5);
    for (let m = -3; m <= 3; m++) {
      if (!m) continue;
      M3.withA(c, aD, () => {
        c.strokeStyle = C.dark; c.lineWidth = 3; c.beginPath(); c.moveTo(ux4(m), BY4 - 8); c.lineTo(ux4(m), BY4 + 8); c.stroke();
        c.beginPath(); c.moveTo(ux4(m), SY1 + 2); c.lineTo(ux4(m), SY1 + 12); c.stroke();
      });
      T(c, aD, String(m), ux4(m), BY4 + 24, C.dark, 22, 'center', true);
    }
    T(c, aD, '0', X40, BY4 + 24, COL.white, 22, 'center', true);
    T(c, aD, L('暗帶：y ＝ m · λL/a', 'Dark: y = m · λL/a'), ux4(-UM4), 166, C.dark, 22, 'left');
    /* 亮度讀數（由 OW.singleI 數值找最大值） */
    const aP = fin(s, 4, 5.4, 0.5);
    T(c, aP, '100%', X40 + 18, TY4 + 4, C.bright, 22, 'left', true);
    [PK1, PK2].forEach((pk, i) => {
      const X = ux4(pk.u), Y = iy4(10 * pk.I);
      M3.withA(c, aP, () => { c.fillStyle = C.bright; c.beginPath(); c.arc(X, iy4(pk.I), 5, 0, TAU); c.fill(); });
      T(c, fin(s, 4, 5.4 + 0.5 * i, 0.5), pct(pk.I), X, Y - 24, C.bright, 22, 'center', true);
    });
    /* 寬度：中央 2λL/a、旁邊 λL/a */
    const aW = fin(s, 4, 6.6, 0.5), WY = 474;
    dimLine(c, ux4(-1), WY, ux4(1), WY, aW, C.bright);
    T(c, aW, '2λL/a', X40, WY + 24, C.bright, 22, 'center', true);
    dimLine(c, ux4(1), WY, ux4(2), WY, fin(s, 4, 7.0, 0.5), COL.white);
    T(c, fin(s, 4, 7.0, 0.5), 'λL/a', ux4(1.5), WY + 24, COL.white, 22, 'center', true);
    dimLine(c, ux4(-2), WY, ux4(-1), WY, fin(s, 4, 7.0, 0.5), COL.white);
    T(c, fin(s, 4, 7.0, 0.5), 'λL/a', ux4(-1.5), WY + 24, COL.white, 22, 'center', true);
    P(c, fin(s, 4, 7.8, 0.5), L('中央亮帶寬 ＝ 旁邊的 2 倍', 'Centre band = 2 × the others'), 230, 240, COL.yellow, 22);
    T(c, fin(s, 4, 8.2, 0.5), L('曲線：真實比例　條紋：暗處提亮', 'Curve: true scale; fringes boosted'), ux4(UM4), 166, COL.dim, 22, 'right');
  }

  /* ═══════════ 第 5 步：單縫比雙縫（d ＝ a，同一個橫軸） ═══════════ */
  const X50 = 556, US5 = 112, UM5 = 3.35;
  const ux5 = v => X50 + v * US5;
  const ROW = [
    { hy: 80, s0: 100, s1: 136, by: 228, ty: 150, I: v => OW.singleI(v), gam: GAMMA },
    { hy: 270, s0: 290, s1: 326, by: 418, ty: 340, I: v => OW.doubleI(v, 1), gam: 1 }
  ];
  function rowDraw(c, R, a) {
    if (a <= 0.02) return;
    OW.fringes(c, { x: ux5(-UM5), y: R.s0, w: 2 * UM5 * US5, h: R.s1 - R.s0, rgb: RED, gamma: R.gam, a, I: p => R.I(p / US5) });
    M3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ux5(-UM5), R.by); c.lineTo(ux5(UM5), R.by); c.stroke();
      c.strokeStyle = C.bright; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath();
      for (let v = -UM5; v <= UM5 + 1e-9; v += 0.02) { const X = ux5(v), Y = R.by - (R.by - R.ty) * R.I(v); v === -UM5 ? c.moveTo(X, Y) : c.lineTo(X, Y); }
      c.stroke();
    });
  }
  function icon(c, double, cy, a) {                         /* 左邊小示意：縫板＋兩條要比的光線 */
    M3.withA(c, a, () => {
      const x = 70, gaps = double ? [[cy - 30, cy - 22], [cy + 22, cy + 30]] : [[cy - 26, cy + 26]];
      const ends = double ? [cy - 26, cy + 26] : [cy - 26, cy + 26];
      c.fillStyle = '#8ea39a'; let y0 = cy - 62;
      gaps.forEach(([g0, g1]) => { c.fillRect(x - 5, y0, 10, g0 - y0); y0 = g1; }); c.fillRect(x - 5, y0, 10, cy + 62 - y0);
      [[ends[0], C.w1], [ends[1], C.w2]].forEach(([y, col]) => {
        c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + 6, y); c.lineTo(x + 70, cy - 46); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
      });
    });
  }
  function step5(c, s) {
    const u = s.u;
    titles(c, u, L('單縫和雙縫：同樣的 mλ，結論相反', 'Single vs double: same mλ, opposite result'));
    const a1 = fin(s, 5, 0.2, 0.6), a2 = fin(s, 5, 1.4, 0.6);
    rowDraw(c, ROW[0], a1); rowDraw(c, ROW[1], a2);
    icon(c, false, (ROW[0].s0 + ROW[0].by) / 2 + 8, a1);
    icon(c, true, (ROW[1].s0 + ROW[1].by) / 2 + 8, a2);
    T(c, a1, L('曲線＝真實比例', 'Curve: true scale'), ux5(UM5), 158, COL.dim, 22, 'right');
    /* 路程差 ＝ mλ 的位置（兩列共用） */
    const aL = ease(seg(u, 2.8, 4.6));
    for (let m = -3; m <= 3; m++) {
      const al = clamp01(aL * 4 - Math.abs(m) * 0.9);
      if (al <= 0.02) continue;
      M3.withA(c, al * 0.85, () => {
        c.setLineDash([6, 6]); c.strokeStyle = m ? 'rgba(246,243,234,0.7)' : 'rgba(255,224,102,0.7)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(ux5(m), ROW[0].s0 - 4); c.lineTo(ux5(m), ROW[1].by + 6); c.stroke(); c.setLineDash([]);
      });
      T(c, al, m ? Math.abs(m) + 'λ' : '0', ux5(m), 446, m ? COL.white : COL.yellow, 22, 'center', true);
    }
    T(c, ease(seg(u, 2.8, 3.4)), L('路程差', 'Path diff.'), 72, 446, COL.dim, 22);
    /* 標記：單縫 m≠0 → 暗（曲線落到 0）；雙縫 → 亮（曲線頂到 1） */
    const aM1 = fin(s, 5, 4.6, 0.5), aM2 = fin(s, 5, 5.8, 0.5);
    for (let m = -3; m <= 3; m++) {
      if (m) M3.withA(c, aM1, () => { c.lineWidth = 3.5; c.strokeStyle = C.dark; c.fillStyle = '#0f241d'; c.beginPath(); c.arc(ux5(m), ROW[0].by, 8, 0, TAU); c.fill(); c.stroke(); });
      M3.withA(c, aM2, () => { W5.glow(c, ux5(m), ROW[1].ty, 18, C.bright, 0.6); c.fillStyle = C.bright; c.beginPath(); c.arc(ux5(m), ROW[1].ty, 7, 0, TAU); c.fill(); });
    }
    /* 兩列的規則 */
    rule(c, aM1, ROW[0].hy, L('單縫：兩邊緣路程差 ＝ mλ（m≠0）', 'Single: edge to edge = mλ (m≠0)'), L('→ 暗', '→ dark'), C.dark);
    rule(c, aM2, ROW[1].hy, L('雙縫：兩縫路程差 ＝ mλ', 'Double: slit to slit = mλ'), L('→ 亮', '→ bright'), C.bright);
    T(c, fin(s, 5, 6.6, 0.5), L('單縫', 'Single'), 72, ROW[0].hy, COL.white, 22);
    T(c, fin(s, 5, 6.6, 0.5), L('雙縫', 'Double'), 72, ROW[1].hy, COL.white, 22);
    M3.caption(c, fin(s, 5, 7.6, 0.5), L('同樣的 mλ，結論相反：比的對象不同', 'Same mλ, opposite result: different paths compared'), COL.yellow, 480, 494, 22);
  }
  function rule(c, a, y, str, res, col) {
    if (a <= 0.02) return;
    const w1 = W5.tw(c, str, 22), w2 = W5.tw(c, res, 22) + 28, gap = 12, x0 = X50 - (w1 + gap + w2) / 2;
    T(c, a, str, x0, y, COL.white, 22, 'left');
    P(c, a, res, x0 + w1 + gap, y, col, 22, 'left');
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('osingle', {
    canvas: 'cvs-osingle',
    steps: [9, 10, 11, 10, 10],
    draw(c, s) { c.drawImage(s.n <= 3 ? staticLayer() : staticLayer2(), 0, 0); STEPS[s.n](c, s); }
  });
})();
