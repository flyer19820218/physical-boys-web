/* ==================================================================
   optics_basic_2_lab_mirage_1216_v1.js ｜ 光學二 分頁 5「蜃景」（id=mirage）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'mirage', tab:'mirage' }) → 桌台 #lab-mirage；測試 window.OB2MirageLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540：海面（上蜃景：下冷上熱）。左邊一艘船（桅頂離海面 90 px），右邊瑪爾斯（全身側視圖
     assets/characters/march/full_right_web_1216_v1.png，138×700、眼睛 (106,76)；面向左＝水平翻轉，身高 120 px、腳踩沙灘，
     眼睛離海面 107 px、x＝870，固定不動）。
   學生可改（都畫在畫布內、圖正下方）：
     「溫差」滑桿 0～10（相對，step 0.1；0＝空氣均勻）；「景物距離」分段鈕 近／遠（桅杆到眼睛的水平距離 520／740 px）。
   空氣模型（同動畫 optics_basic_2_mirage 的「水平分層、溫度愈高光速愈快」，比例由溫差決定，差異放大，畫面標「示意」）：
     海面～140 px 分 7 層（每層 20 px），光速由 1 線性升到 1＋0.4Δ（愈高愈暖）；140～146 px 一層薄薄的暖空氣（逆溫層），
     光速升到 1＋Δ；146 px 以上同溫（光速 1＋Δ）。Δ＝0.016 × 溫差（溫差 10 → 上下光速差 16%）。
     ※ 跟動畫不同的地方：動畫每層光速固定、光在界面上一折一折；這裡每層內光速隨高度均勻變化（＝把層切到極細的極限），
       光在層內走圓弧，跨過每個界面時 sin i₁ / v₁ ＝ sin i₂ / v₂ 照樣成立（光速在界面上連續）。
       原因：這裡的光線很平（離水平只有幾度），「每層光速固定」的模型會在每個界面都產生一串假的「貼著界面滑行再轉回」的解，
       同一個溫差會跳出好幾個像；改成層內線性後每條光唯一、隨溫差連續變化。
   光路（不手畫）：
     每條光的 Snell 不變量 c＝cosθ／v（θ 從水平量，＝sin i／v，i 從法線量）。層內光速 v＝a＋b·h → 光線是圓弧：
       水平位移 Δx＝(sinθ₀ − sinθ₁)／(c·b)；在 c·v＝1 的高度轉回（光「愈彎愈平，最後轉回」，畫面不寫全反射／臨界角）。
     「從桅頂（水線）射到眼睛」的光：在發射仰角上掃描＋二分法，條件＝走到眼睛的 x 時高度剛好等於眼睛高度。
       同一個點可能有兩條光到得了眼睛：一條在 140 px 以下就彎回（或直直上去），另一條在暖空氣層轉回。
       每一組（桅頂＋水線都有的那一類）組成一個「完整的船像」；畫面畫「最高的那個完整的像」（蜃景＝浮在空中最顯眼的那個）。
     虛像：眼睛沿最後一段光線方向反向延長到船所在的 x（淡青虛線），桅頂 → 像的上端、水線 → 像的下端；
       虛像（淡青虛線小船）照這兩點線性對應畫出（上端在下＝倒立，船畫成上下顛倒）。
     正立／倒立：比較兩個像點的高低；交叉：兩條光的折線（每段 ≤ 4 px）做線段交點（不含在眼睛會合的那一點）。
       check() 驗證「交叉 ⇔ 倒立」對每個溫差、兩種距離都成立，並用二分法找出翻轉的臨界溫差（近約 6.1、遠約 3.1）。
     另做一個獨立驗算：用光線方程 d/ds(n dr/ds)＝∇n（n＝1/v）的 RK4 數值積分，從同樣的發射角追到眼睛，和圓弧解比對。
   顏色：桅頂的光黃、水線的光珊瑚、反向延長與虛像淡青虛線、熱＝暖橘、冷＝冷藍、說明淡灰。畫布字 ≥ 22px。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_TOP = COL.yellow, C_BOT = COL.coral, C_VIR = '#9fe3f5', C_DIM = COL.dim;
  const HOT = '#ff9a4a', COLD = '#5aa8ea';

  /* ── 版面（畫布座標；h＝離海面高度，畫布 y＝G − h） ── */
  const G = 410, BEACH_X = 790, STRIP_Y = 474;
  const EYE_X = 870, FIG_H = 120;                                   /* 瑪爾斯身高 120 px → 眼睛離海面 107 px */
  const SHIP_H = 70, SHIP_K = 90 / 70, MAST_H = 90, MAST_DX = -12;  /* 船（區域座標同動畫）放大 1.2857 倍 → 桅頂 90 px */
  const DIST = [520, 740];                                          /* 近／遠：桅杆到眼睛的水平距離 */
  const SMAX = 10, DV = 0.016, LAM = 0.4;
  const HB = [0, 20, 40, 60, 80, 100, 120, 140, 146, 370], H_LID = 140;
  const SLD = { x0: 150, x1: 430, y: 506, min: 0, max: SMAX, step: 0.1 };
  const SEG = { x0: 720, y: 506, w: 104, h: 40 };
  const INIT = { s: 1, far: true };

  /* ═════ 瑪爾斯（同動畫：全身側視、面向左＝水平翻轉） ═════ */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106, eyeY: 76 };
  const FK = FIG_H / FIG.h, FIG_L = EYE_X - (FIG.w - FIG.eyeX) * FK, EYE_H = FIG_H - FIG.eyeY * FK;
  let FIG_IMG = null;
  function figImg() {
    if (!FIG_IMG && typeof Image !== 'undefined') { FIG_IMG = new Image(); FIG_IMG.src = FIG.src; }
    return FIG_IMG && FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null;
  }
  function drawFig(c) {
    const im = figImg(); if (!im) return;
    c.save(); c.globalAlpha = 0.4; c.fillStyle = M3.INK; c.beginPath(); c.ellipse(FIG_L + (FIG.w - 66) * FK, G + 3, 16, 4, 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(FIG_L + FIG.w * FK, G - FIG_H); c.scale(-1, 1); c.drawImage(im, 0, 0, FIG.w * FK, FIG_H); c.restore();
  }

  /* ═════ 船（複製自動畫 shipLocal：水線＝(0,0)、往上 y 為負、桅頂 h＝70） ═════ */
  function shipLocal(c, ghost) {
    const st = (fill, edge) => {
      if (ghost) { c.fillStyle = W5.rgba(C_VIR, 0.22); c.fill(); c.setLineDash([5, 4]); c.strokeStyle = C_VIR; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      else { c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); } }
    };
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-70, -22); c.lineTo(66, -22); c.lineTo(50, 0); c.lineTo(-58, 0); c.closePath(); st('#c95a4a', 'rgba(60,20,15,0.6)');
    c.beginPath(); c.rect(-70, -22, 136, 5); st('#f1efe6');
    c.beginPath(); c.rect(-40, -42, 56, 20); st('#e8e4d8', 'rgba(80,80,70,0.5)');
    c.beginPath(); c.rect(-30, -56, 34, 14); st('#d9d4c4', 'rgba(80,80,70,0.5)');
    c.beginPath(); c.rect(26, -46, 12, 24); st('#5d6e78');
    c.beginPath(); c.rect(-14, -70, 4, 14); st('#9aa6ab');
    if (!ghost) { c.fillStyle = '#4a6b8a'; [-32, -20, -8, 4].forEach(x => { c.fillRect(x, -36, 7, 6); }); }
    c.restore();
  }
  const srcX = far => EYE_X - DIST[far ? 1 : 0];
  const shipX = far => srcX(far) - MAST_DX * SHIP_K;                 /* 船的區域原點（桅杆對準光源 x） */

  /* ═════ 空氣：層內光速線性（Δ＝DV·溫差） ═════ */
  const gN = h => h <= H_LID ? LAM * h / H_LID : (h >= HB[8] ? 1 : LAM + (1 - LAM) * (h - H_LID) / (HB[8] - H_LID));
  function makeAir(s) { const D = DV * s; return { s, D, hb: HB, vb: HB.map(h => 1 + D * gN(h)), N: HB.length - 1 }; }
  const layerAt = (A, h) => { for (let i = 0; i < A.N; i++) if (h < A.hb[i + 1]) return i; return A.N - 1; };

  /* 追蹤：從 (x0, 高 h0) 以仰角 a（度，＞0 往上）出發，走到 x＝xEnd。
     回傳 st（'x' 到達／'ground' 打到海面／'top' 出上界）、h、sinT、up、peakH、pts（畫布座標折線）、bnd（每個界面的 {h, sin i／v}） */
  function trace(A, x0, h0, a, xEnd, keep) {
    let up = a >= 0, i = layerAt(A, h0), x = x0, h = h0;
    const vAt = (j, hh) => A.vb[j] + (A.vb[j + 1] - A.vb[j]) * (hh - A.hb[j]) / (A.hb[j + 1] - A.hb[j]);
    const c = Math.cos(a * DEG) / vAt(i, h0);
    let st = Math.abs(Math.sin(a * DEG)), peakH = null;
    const pts = keep ? [{ x, y: G - h }] : null, bnd = keep ? [] : null;
    const sinAt = v => { const q = c * v; return q >= 1 ? 0 : Math.sqrt(1 - q * q); };
    const hOf = (s, s2, upw, d) => {
      if (Math.abs(s) < 1e-12) return h + (upw ? 1 : -1) * d * st / Math.sqrt(1 - st * st);
      return A.hb[i] + (Math.sqrt(Math.max(0, 1 - s2 * s2)) / c - A.vb[i]) / s;
    };
    const sample = (s, upw, dx) => {
      if (!keep || !(dx > 0)) return;
      const n = Math.max(1, Math.ceil(dx / 4));
      for (let k = 1; k <= n; k++) { const d = dx * k / n, s2 = Math.abs(s) < 1e-12 ? st : (upw ? st - c * s * d : st + c * s * d); pts.push({ x: x + d, y: G - hOf(s, s2, upw, d) }); }
    };
    for (let it = 0; it < 200; it++) {
      const s = (A.vb[i + 1] - A.vb[i]) / (A.hb[i + 1] - A.hb[i]);
      let hT, sT, dx, turn = false;
      if (up) {
        if (c * A.vb[i + 1] < 1) { hT = A.hb[i + 1]; sT = sinAt(A.vb[i + 1]); } else { turn = true; sT = 0; hT = A.hb[i] + (1 / c - A.vb[i]) / s; }
        dx = Math.abs(s) < 1e-12 ? (st > 0 ? (hT - h) * Math.sqrt(1 - st * st) / st : Infinity) : (st - sT) / (c * s);
      } else {
        hT = A.hb[i]; sT = sinAt(A.vb[i]);
        dx = Math.abs(s) < 1e-12 ? (st > 0 ? (h - hT) * Math.sqrt(1 - st * st) / st : Infinity) : (sT - st) / (c * s);
      }
      if (x + dx >= xEnd) {
        const d = xEnd - x, s2 = Math.abs(s) < 1e-12 ? st : (up ? st - c * s * d : st + c * s * d);
        sample(s, up, d);
        return { st: 'x', h: hOf(s, s2, up, d), sinT: s2, up, peakH, pts, bnd, c, a };
      }
      sample(s, up, dx); x += dx; h = hT; st = sT;
      if (up && turn) { up = false; peakH = h; continue; }
      const j = up ? i + 1 : i - 1;
      if (j < 0) return { st: 'ground', pts, bnd, c, a };
      if (j >= A.N) return { st: 'top', pts, bnd, c, a };
      if (keep) bnd.push({ h, x, below: Math.sqrt(1 - st * st) / vAt(up ? i : j, h), above: Math.sqrt(1 - st * st) / vAt(up ? j : i, h) });
      i = j;
    }
    return { st: 'loop', pts, bnd, c, a };
  }

  /* 從 (xs, hs) 射到眼睛的所有光：掃描仰角＋二分法 */
  function rays(A, xs, hs) {
    const out = [], f = a => { const r = trace(A, xs, hs, a, EYE_X); return r.st === 'x' ? r.h - EYE_H : null; };
    const lo0 = -20, hi0 = 60, n = 640;
    let pa = null, pv = null;
    for (let k = 0; k <= n; k++) {
      const a = lo0 + (hi0 - lo0) * k / n, v = f(a);
      if (v != null && pv != null && v * pv <= 0) {
        let lo = pa, hi = a, flo = pv, ok = true;
        for (let q = 0; q < 56; q++) { const m = (lo + hi) / 2, fm = f(m); if (fm == null) { ok = false; break; } if (fm * flo <= 0) hi = m; else { lo = m; flo = fm; } }
        const am = (lo + hi) / 2, r = trace(A, xs, hs, am, EYE_X, true);
        if (ok && r.st === 'x' && Math.abs(r.h - EYE_H) < 1e-3) {
          const el = (r.up ? -1 : 1) * Math.asin(r.sinT);                  /* ＞0：從上方射進眼睛 */
          out.push({ a: am, el, r, err: Math.abs(r.h - EYE_H), lid: r.peakH != null && r.peakH >= H_LID - 1e-9, img: EYE_H + (EYE_X - xs) * Math.tan(el) });
        }
      }
      if (v != null) { pa = a; pv = v; } else { pa = null; pv = null; }
    }
    return out;
  }
  /* 兩條折線的第一個交點（不含在眼睛會合的最後 3 px） */
  function crossPt(P, Q) {
    const xMax = EYE_X - 3;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i], p1 = P[i + 1]; if (p0.x > xMax) break;
      for (let j = 0; j < Q.length - 1; j++) {
        const q0 = Q[j], q1 = Q[j + 1]; if (q0.x > xMax) break;
        if (q1.x < p0.x || q0.x > p1.x) continue;
        const rx = p1.x - p0.x, ry = p1.y - p0.y, sx = q1.x - q0.x, sy = q1.y - q0.y, den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((q0.x - p0.x) * sy - (q0.y - p0.y) * sx) / den, u = ((q0.x - p0.x) * ry - (q0.y - p0.y) * rx) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { const X = { x: p0.x + rx * t, y: p0.y + ry * t }; if (X.x <= xMax) return X; }
      }
    }
    return null;
  }
  /* 解一個狀態：桅頂、水線各自所有的光 → 組成完整的像 → 取最高的那個 */
  const CACHE = new Map();
  function solve(s, far) {
    const key = (far ? 'F' : 'N') + Math.round(s * 1000);
    if (CACHE.has(key)) return CACHE.get(key);
    const A = makeAir(s), xs = srcX(far);
    const RT = rays(A, xs, MAST_H), RB = rays(A, xs, 0.5);
    const best = arr => arr.reduce((m, o) => !m || o.el > m.el ? o : m, null);
    const cands = [];
    [false, true].forEach(lid => {
      const t = best(RT.filter(o => o.lid === lid)), b = best(RB.filter(o => o.lid === lid));
      if (t && b) cands.push({ lid, t, b, mid: (t.img + b.img) / 2 });
    });
    const P = cands.reduce((m, o) => !m || o.mid > m.mid ? o : m, null);
    let res = null;
    if (P) {
      const X = crossPt(P.t.r.pts, P.b.r.pts);
      res = { s, far, A, xs, lid: P.lid, t: P.t, b: P.b, nT: RT.length, nB: RB.length, upright: P.t.img > P.b.img, cross: X, imgT: P.t.img, imgB: P.b.img };
    }
    if (CACHE.size > 600) CACHE.clear();
    CACHE.set(key, res);
    return res;
  }

  /* ═════ 畫法 ═════ */
  function head(c, p, u, col, s) {
    s = s || 11;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function poly(c, pts, col, lw, arrows) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
    const Ls = [0]; for (let i = 1; i < pts.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const tot = Ls[Ls.length - 1];
    (arrows || []).forEach(f => {
      const L0 = tot * f; let k = 1; while (k < Ls.length - 1 && Ls[k] < L0) k++;
      const p0 = pts[k - 1], p1 = pts[k], dl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, t = (L0 - Ls[k - 1]) / dl;
      head(c, { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t }, { x: (p1.x - p0.x) / dl, y: (p1.y - p0.y) / dl }, col, 12);
    });
    c.restore();
  }
  function dashed(c, x0, y0, x1, y1, col, lw) {
    c.save(); c.setLineDash([9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore();
  }
  function pill(c, str, x, y, col, align) {
    const w = W5.tw(c, str, 22) + 24, h = 36, x0 = clamp(align === 'left' ? x : align === 'right' ? x - w : x - w / 2, 10, 950 - w);
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.restore();
    UI.lab(c, str, x0 + w / 2, y, col, 22);
    return { x0, x1: x0 + w };
  }
  function drawAir(c, S) {
    const k = S.s / SMAX;
    for (let i = 0; i < HB.length - 1; i++) {
      const yb = G - HB[i], yt = i === HB.length - 2 ? 0 : G - HB[i + 1];
      if (k <= 0) { c.fillStyle = 'rgba(143,179,166,0.08)'; c.fillRect(0, yt, 960, yb - yt); continue; }
      const al = 0.08 + 0.30 * k, gr = c.createLinearGradient(0, yb, 0, yt);
      const col = h => W5.mix(COLD, HOT, gN(Math.min(h, 370))).replace('rgb(', 'rgba(').replace(')', ',' + al + ')');
      gr.addColorStop(0, col(HB[i])); gr.addColorStop(1, col(HB[i + 1]));
      c.fillStyle = gr; c.fillRect(0, yt, 960, yb - yt);
    }
    c.save(); c.strokeStyle = 'rgba(246,243,234,' + (0.07 + 0.10 * k) + ')'; c.lineWidth = 1;
    for (let i = 1; i < HB.length - 1; i++) { c.beginPath(); c.moveTo(0, G - HB[i]); c.lineTo(960, G - HB[i]); c.stroke(); }
    c.restore();
  }
  function drawSea(c) {
    c.save();
    const g = c.createLinearGradient(0, G, 0, STRIP_Y);
    g.addColorStop(0, 'rgba(52,120,170,0.80)'); g.addColorStop(1, 'rgba(24,64,96,0.95)');
    c.fillStyle = g; c.fillRect(0, G, BEACH_X, STRIP_Y - G);
    c.strokeStyle = 'rgba(159,227,245,0.20)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const yy = G + 14 + (i % 3) * 16, xx = 30 + W5.hash(i * 3.1 + 2) * 640;
      c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 20, yy - 4, xx + 40, yy); c.quadraticCurveTo(xx + 60, yy + 4, xx + 80, yy); c.stroke();
    }
    c.strokeStyle = 'rgba(159,227,245,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, G); c.lineTo(BEACH_X, G); c.stroke();
    const sd = c.createLinearGradient(0, G, 0, STRIP_Y); sd.addColorStop(0, '#8a7650'); sd.addColorStop(1, '#3d3626');
    c.fillStyle = sd; c.beginPath(); c.moveTo(BEACH_X - 24, STRIP_Y); c.lineTo(BEACH_X, G); c.lineTo(960, G); c.lineTo(960, STRIP_Y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,214,150,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(BEACH_X, G); c.lineTo(960, G); c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.92)'; c.fillRect(0, STRIP_Y, 960, 540 - STRIP_Y);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.beginPath(); c.moveTo(0, STRIP_Y); c.lineTo(960, STRIP_Y); c.stroke();
    c.restore();
  }
  /* 虛像：桅頂 → imgT、水線 → imgB 線性對應（imgT＜imgB＝倒立，船畫成上下顛倒） */
  function drawGhost(c, R) {
    const xo = shipX(R.far), sy = (R.imgT - R.imgB) / SHIP_H;
    if (Math.abs(sy) < 1e-3) return;
    c.save(); c.beginPath(); c.rect(0, 0, 960, G); c.clip();
    c.translate(xo, G - R.imgB); c.scale(SHIP_K, sy); shipLocal(c, true); c.restore();
  }
  const sld = S => Object.assign({}, SLD, { v: S.s, col: HOT, on: !!(S.drag && S.drag.what === 's'), ticks: [0, 2, 4, 6, 8, 10],
    label: T('溫差', 'Temp. diff.'), val: T('相對 ', 'rel. ') + S.s.toFixed(1) });
  const sgd = S => Object.assign({}, SEG, { idx: S.far ? 1 : 0, col: C_TOP, label: T('景物距離', 'Distance'), opts: [T('近', 'Near'), T('遠', 'Far')] });

  function draw(c, S) {
    const R = solve(S.s, S.far);
    drawAir(c, S);
    drawSea(c);
    /* 冷熱標示 */
    if (S.s > 0) {
      UI.lab(c, T('上方暖：光速快', 'Warm above: light faster'), 944, 168, HOT, 22, 'right');
      UI.lab(c, T('下方冷：光速慢', 'Cold below: light slower'), 846, 386, COLD, 22, 'right');
    } else UI.lab(c, T('空氣溫度均勻', 'Air at one temperature'), 944, 168, C_DIM, 22, 'right');
    /* 真正的船 */
    c.save(); c.translate(shipX(S.far), G); c.scale(SHIP_K, SHIP_K); shipLocal(c, false); c.restore();
    UI.lab(c, T('真正的船', 'Real ship'), shipX(S.far), G + 34, COL.white, 22);
    drawFig(c);
    if (R) {
      const xs = R.xs, E = { x: EYE_X, y: G - EYE_H };
      /* 反向延長（淡青虛線）＋虛像 */
      drawGhost(c, R);
      dashed(c, E.x, E.y, xs, G - R.imgT, C_VIR, 2.5);
      dashed(c, E.x, E.y, xs, G - R.imgB, C_VIR, 2.5);
      /* 兩條光 */
      poly(c, R.b.r.pts, C_BOT, 3.5, [0.3, 0.78]);
      poly(c, R.t.r.pts, C_TOP, 3.5, [0.3, 0.78]);
      [[MAST_H, C_TOP], [0.5, C_BOT]].forEach(q => { W5.glow(c, xs, G - q[0], 16, q[1], 0.8); c.save(); c.beginPath(); c.arc(xs, G - q[0], 4.5, 0, TAU); c.fillStyle = q[1]; c.fill(); c.restore(); });
      [[R.imgT, C_TOP], [R.imgB, C_BOT]].forEach(q => { c.save(); c.beginPath(); c.arc(xs, G - q[0], 6, 0, TAU); c.fillStyle = '#11261f'; c.fill(); c.lineWidth = 3; c.strokeStyle = q[1]; c.stroke(); c.restore(); });
      W5.glow(c, E.x, E.y, 22, COL.white, 0.6);
      /* 虛像標籤：放在像的上方 */
      const yTop = G - Math.max(R.imgT, R.imgB);
      pill(c, R.upright ? T('虛像（正立）', 'Virtual image (upright)') : T('虛像（倒立）', 'Virtual image (upside down)'), shipX(S.far), Math.max(70, yTop - 30), C_VIR);
      /* 交叉點 */
      if (R.cross) {
        const X = R.cross;
        c.save(); c.beginPath(); c.arc(X.x, X.y, 11, 0, TAU); c.lineWidth = 3; c.strokeStyle = COL.white; c.stroke(); c.restore();
        UI.lab(c, T('交叉', 'Cross'), X.x, X.y + 32, COL.white, 22);
      }
    }
    /* 圖例＋示意說明（右上） */
    const lg = [[T('桅頂射出的光', 'From the mast top'), C_TOP, 'line'], [T('水線射出的光', 'From the waterline'), C_BOT, 'line'], [T('反向延長', 'Traced back'), C_VIR, 'dash']];
    const lw = Math.max.apply(null, lg.map(q => W5.tw(c, q[0], 22))) + 74, lx = 944 - lw;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, lx, 12, lw, 106, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.stroke(); c.restore();
    lg.forEach((q, i) => {
      const y = 33 + i * 32;
      if (q[2] === 'line') { c.save(); c.strokeStyle = q[1]; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 14, y); c.lineTo(lx + 50, y); c.stroke(); c.restore(); }
      else dashed(c, lx + 14, y, lx + 50, y, q[1], 3);
      UI.lab(c, q[0], lx + 62, y, q[1], 22, 'left');
    });
    UI.lab(c, T('（示意：差異放大）', '(schematic: differences exaggerated)'), 944, 136, C_DIM, 22, 'right');
    /* 畫布內操作 */
    UI.slider(c, sld(S));
    UI.segs(c, sgd(S));
  }

  /* ═════ 指標 ═════ */
  function hit(S, x, y) {
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'dist', idx: si };
    if (UI.sliderHit(SLD, x, y)) return { what: 's' };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.s, S.far].join();
    if (d.what === 'dist') { const i = UI.segHit(sgd(S), x, SEG.y); if (i >= 0) S.far = i === 1; }
    else if (d.what === 's') S.s = clamp(UI.sliderV(SLD, x), 0, SMAX);
    return [S.s, S.far].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  /* ═════ 結果框 ═════ */
  function result(S) {
    const R = solve(S.s, S.far), dist = S.far ? T('遠', 'far') : T('近', 'near');
    if (!R) return `<div>${T('這個溫差下找不到射進眼睛的光', 'No ray reaches the eye at this setting')}</div>`;
    const ori = R.upright ? `<b class="lw-ok">${T('正立', 'upright')}</b>` : `<b class="lw-p">${T('倒立', 'upside down')}</b>`;
    const crs = R.cross ? `<b class="lw-p">${T('交叉', 'cross')}</b>` : `<b class="lw-ok">${T('沒交叉', 'do not cross')}</b>`;
    let look;
    if (!R.upright) look = T('上下顛倒，浮在空中（下方仍看得到船本身）', 'upside down, floating in the air (the ship itself is still seen below)');
    else if (S.s <= 0) look = T('沒有被抬高：空氣均勻，光走直線，看到的就是船本身', 'not lifted: uniform air, light goes straight, you see the ship itself');
    else if (R.imgB > 3) look = T('被抬高，正立浮在海面上方', 'lifted up, upright and floating above the sea');
    else look = T('幾乎沒被抬高', 'hardly lifted');
    const l1 = T(`像：${ori}　兩條光在進眼睛前：${crs}`, `Image: ${ori}　The two rays ${crs} before the eye`);
    const l2 = T(`船看起來：<span class="lw-c">${look}</span>`, `The ship looks: <span class="lw-c">${look}</span>`);
    const l3 = T(`溫差：<b class="lw-y">${S.s.toFixed(1)}</b>（相對）　景物距離：<b class="lw-y">${dist}</b>`,
      `Temperature difference: <b class="lw-y">${S.s.toFixed(1)}</b> (relative)　Distance: <b class="lw-y">${dist}</b>`);
    let l4;
    if (S.o0 != null && S.o0 !== R.upright) l4 = R.upright
      ? T('剛才兩條光不再交叉 → 像翻回正立', 'The rays stopped crossing → the image turned upright again')
      : T('剛才兩條光開始在途中交叉 → 像翻成倒立', 'The rays now cross on the way → the image flipped upside down');
    else if (R.lid) l4 = T('光一路往上，到暖空氣層才轉回向下：上下兩條光交叉', 'The light climbs to the warm layer before turning down: the two rays cross');
    else if (S.s > 0) l4 = T('光往冷的一側（下方）彎，但兩條光一直保持上下順序', 'The light bends toward the cold side (down), but the two rays keep their order');
    else l4 = T('交叉＝倒立，沒交叉＝正立', 'Cross = upside down, no cross = upright');
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div><div>${l4}</div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, o0: null }, INIT);
  const api = make({
    key: 'mirage', tab: 'mirage',
    titleZh: '動手做：溫差拉大，船的像會翻過來嗎？', titleEn: 'Try it: a bigger temperature difference — does the ship flip?',
    subZh: '海面冷、上方暖。拉圖下方的「溫差」，看桅頂（黃）和水線（珊瑚）射出的兩條光怎麼彎、進眼睛前有沒有交叉；再切換「景物距離」比一比。',
    subEn: 'Cold sea, warm air above. Drag "Temp. diff." under the picture and watch how the rays from the mast top (yellow) and the waterline (coral) bend, and whether they cross before the eye. Then switch "Distance".',
    tipZh: '拉大溫差，看像怎麼變？', tipEn: 'Turn up the temperature difference: how does the image change?',
    init() { const S = fresh(); S.onStart = (s2, w) => { const R = solve(s2.s, s2.far); s2.o0 = R ? R.upright : null; }; return S; }, touchNone: true,
    preload() { return new Promise(res => { const im = figImg(); if (!im && FIG_IMG) { FIG_IMG.onload = res; FIG_IMG.onerror = res; } else res(); }); },
    controls() { return []; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const R = solve(S.s, S.far); return { s: S.s, far: S.far, upright: R && R.upright, cross: !!(R && R.cross), lid: R && R.lid, imgT: R && +R.imgT.toFixed(2), imgB: R && +R.imgB.toFixed(2) }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  /* ═════ 檢查 ═════ */
  /* 獨立驗算：光線方程 d/ds(n dr/ds)＝∇n（n＝1/v，只隨高度變），RK4，步長 0.25 px */
  function rk4(A, xs, hs, a, xEnd) {
    const vOf = h => { const i = layerAt(A, clamp(h, 0, 369.999)); return A.vb[i] + (A.vb[i + 1] - A.vb[i]) * (h - A.hb[i]) / (A.hb[i + 1] - A.hb[i]); };
    const nOf = h => 1 / vOf(h), dn = h => (nOf(h + 1e-3) - nOf(h - 1e-3)) / 2e-3;
    let st = [xs, hs, nOf(hs) * Math.cos(a * DEG), nOf(hs) * Math.sin(a * DEG)];   /* x, h, px＝n dx/ds, ph＝n dh/ds */
    const F = q => { const n = nOf(q[1]); return [q[2] / n, q[3] / n, 0, dn(q[1])]; };
    const ds = 0.25;
    for (let k = 0; k < 40000; k++) {
      const k1 = F(st), k2 = F(st.map((v, i) => v + k1[i] * ds / 2)), k3 = F(st.map((v, i) => v + k2[i] * ds / 2)), k4 = F(st.map((v, i) => v + k3[i] * ds));
      const nx = st.map((v, i) => v + ds / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      if (nx[0] >= xEnd) { const t = (xEnd - st[0]) / (nx[0] - st[0]); return st[1] + (nx[1] - st[1]) * t; }
      st = nx; if (st[1] < 0) return null;
    }
    return null;
  }
  function critical(far) {
    let prev = null;
    for (let s = 0; s <= SMAX + 1e-9; s += 0.1) {
      const R = solve(+s.toFixed(1), far); if (!R) continue;
      if (prev && prev.R.upright && !R.upright) {
        let lo = prev.s, hi = +s.toFixed(1);
        for (let q = 0; q < 24; q++) { const m = (lo + hi) / 2, Rm = solve(m, far); if (Rm && Rm.upright) lo = m; else hi = m; }
        return +((lo + hi) / 2).toFixed(3);
      }
      prev = { s: +s.toFixed(1), R };
    }
    return null;
  }
  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    try {
      let missing = [], mism = [], errMax = 0, snellMax = 0, rkMax = 0, nCase = 0;
      [false, true].forEach(far => {
        for (let k = 0; k <= 100; k++) {
          const s = k / 10, R = solve(s, far);
          if (!R) { missing.push((far ? '遠' : '近') + s); continue; }
          nCase++;
          if (!!R.cross === R.upright) mism.push((far ? '遠' : '近') + s);
          [R.t, R.b].forEach(o => {
            errMax = Math.max(errMax, o.err);
            o.r.bnd.forEach(q => { snellMax = Math.max(snellMax, Math.abs(q.below - q.above)); });
          });
          if (k % 10 === 0) [R.t, R.b].forEach((o, j) => { const h = rk4(R.A, R.xs, j ? 0.5 : MAST_H, o.r.a, EYE_X); rkMax = Math.max(rkMax, h == null ? 999 : Math.abs(h - EYE_H)); });
        }
      });
      ok('每個溫差（0～10、step 0.1）、近／遠都算得出兩條光與虛像', missing.length === 0, missing.join(' ') || nCase + ' 組');
      ok('交叉 ⇔ 倒立（線段交點與像的上下端一致）', mism.length === 0, mism.join(' '));
      ok('兩條光都剛好射進眼睛（誤差 < 0.001 px）', errMax < 1e-3, errMax.toExponential(2));
      ok('每個界面 sin i／v 兩側相等（逐層 Snell）', snellMax < 1e-9, snellMax.toExponential(2));
      ok('獨立驗算：RK4 光線方程追到眼睛的高度誤差 < 0.5 px', rkMax < 0.5, rkMax.toFixed(3));
      /* 光彎向較慢（較冷＝下方）的一側：折線每個轉角都往下彎 */
      let bendBad = 0;
      [3, 8].forEach(s => [false, true].forEach(far => { const R = solve(s, far); [R.t, R.b].forEach(o => { const P = o.r.pts; for (let i = 1; i < P.length - 1; i++) { const ax = P[i].x - P[i - 1].x, ay = P[i].y - P[i - 1].y, bx = P[i + 1].x - P[i].x, by = P[i + 1].y - P[i].y; if (ax * by - ay * bx < -1e-6) bendBad++; } }); }));
      ok('光一路彎向下方（較冷、光速較慢的一側）', bendBad === 0, bendBad);
      const R0 = solve(0, true);
      ok('溫差 0：直線、像＝船本身（正立、沒交叉）', R0 && R0.upright && !R0.cross && Math.abs(R0.imgT - MAST_H) < 0.05 && Math.abs(R0.imgB - 0.5) < 0.05, R0 && [R0.imgT.toFixed(2), R0.imgB.toFixed(2)]);
      const cN = critical(false), cF = critical(true);
      ok('近：小溫差正立、大溫差倒立，臨界溫差在 1～10 之間', cN != null && cN > 1 && cN < 10 && solve(10, false).upright === false, '臨界 ' + cN);
      ok('遠：小溫差正立、大溫差倒立，臨界溫差在 1～10 之間', cF != null && cF > 1 && cF < 10 && solve(10, true).upright === false, '臨界 ' + cF);
      ok('同樣溫差，遠的比近的先翻成倒立（臨界溫差較小）', cF != null && cN != null && cF < cN, `遠 ${cF}／近 ${cN}`);
      const Rup = solve(Math.max(0.5, cF - 0.5), true), Rup2 = solve(Math.max(0.5, cN - 0.5), false);
      ok('翻轉前：正立且被抬高（像的下端在海面上方）', Rup.upright && Rup.imgB > 10 && Rup2.upright && Rup2.imgB > 10, [Rup.imgB.toFixed(1), Rup2.imgB.toFixed(1)]);
      ok('倒立時：兩條光都到暖空氣層才轉回', [false, true].every(far => { for (let s = 0; s <= 10; s += 0.5) { const R = solve(s, far); if (!R.upright && !(R.t.lid && R.b.lid)) return false; } return true; }));
      let hiImg = 0; [false, true].forEach(far => { for (let s = 0; s <= 10; s += 0.1) { const R = solve(+s.toFixed(1), far); hiImg = Math.max(hiImg, R.imgT, R.imgB); } });
      ok('虛像都在畫布裡（最高 < 離海面 340 px）', hiImg < 340, hiImg.toFixed(1));
      /* 字：≥ 22px、不出畫布、不互相重疊（W5.debug 收集每一行字的框） */
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const c = cv.getContext('2d');
        let small = 0, outB = 0, ovl = [];
        [0, 2, 3.5, 6, 8, 10].forEach(s => [false, true].forEach(far => {
          W5.debug = true; W5.boxes = []; Object.assign(S, { s, far, drag: null, hover: null }); c.clearRect(0, 0, 960, 540); draw(c, S); W5.debug = false;
          const B = W5.boxes.slice();
          B.forEach(b => { if (b.size < 22) small++; if (b.x0 < 0 || b.x1 > 960 || b.y0 < 0 || b.y1 > 540) outB++; });
          for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
            const a = B[i], b = B[j];
            if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) ovl.push(`${s}${far ? '遠' : '近'}:${a.str}／${b.str}`);
          }
        }));
        ok('畫布字 ≥ 22px', small === 0, small);
        ok('畫布字不出畫布', outB === 0, outB);
        ok('畫布字不重疊', ovl.length === 0, ovl.slice(0, 4).join('；'));
      }
      Object.assign(S, INIT);
      ok('亂拖 400 次仍守住範圍', UI.fuzz(S, 400, pointer, s => s.s >= 0 && s.s <= SMAX && typeof s.far === 'boolean') === 0);
      out.critical = { near: cN, far: cF };
    } catch (e) { ok('例外', false, e && e.stack); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, critical: out.critical, results: out };
  }
  window.OB2MirageLab = { check, S: api.S, solve: (s, far) => solve(s, far) };
})();
