/* ==================================================================
   optics_6_path_1211_v1.js ｜ optics_6 分頁 2「數一數：到兩個波源差幾個波長」
   5 步：1 一個波源　2 兩個波源　3 差整數個波長　4 差半個波長　5 腹線與節線
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ OW（optics_6_common）
   物理（俯視水波槽）：
     每個波源的水面位移 h_i ＝ a(r_i)·cos(k r_i − ωt)，a(r)＝√(2λ/(r+λ))（往外變淡）；
     水面 ＝ h_1 ＋ h_2（真的逐點相加）。兩波源同步，相距 d ＝ 2.5λ。
     P 點由 r_1、r_2 用距離公式反解（兩圓交點），所以路程、路程差、λ 格數彼此一致。
     腹線／節線：r_1 − r_2 ＝ Δ 的雙曲線（焦點＝兩波源），由公式算出來畫。
   效能（2 核心、無 GPU）：干涉場在 290×230 的離屏畫布逐像素算；
     每格的距離、相位索引、振幅只在第一次算好存成陣列，之後每格只做查表相加。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OW) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const L = OW.L, T = M3.T, P = M3.P, fin = M3.fin, C = OW.C;
  const win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 版面：左邊水波槽、右邊說明欄 ── */
  const TX = 20, TY = 64, TW = 580, TH = 460;            /* 水波槽（畫布座標） */
  const PX0 = 618, PX1 = 942, PCX = (PX0 + PX1) / 2;     /* 右側說明欄 */
  const SC = 2, GW = TW / SC, GH = TH / SC;              /* 干涉場解析度 290×230 */

  /* ── 物理量（畫布 px） ── */
  const LAM = 60, HALF = 75;                             /* λ＝60 px；d＝2·75＝150＝2.5λ */
  const SX = 120, CY = 294;
  const S1 = { x: SX, y: CY - HALF }, S2 = { x: SX, y: CY + HALF };
  const PER = 0.5, V = LAM / PER;                        /* 週期 0.5 s → 波速 120 px/s */
  const amp = r => Math.sqrt(2 * LAM / (r + LAM));
  const dist = (A, B) => Math.hypot(A.x - B.x, A.y - B.y);

  /* 給定 r1、r2 反解 P（取波源右側那個交點）：r1²−r2²＝4·HALF·Y */
  function pointAt(r1, r2) {
    const Y = (r1 * r1 - r2 * r2) / (4 * HALF);
    const X = Math.sqrt(r2 * r2 - (Y - HALF) * (Y - HALF));
    const p = { x: SX + X, y: CY + Y, r1, r2 };
    if (Math.abs(dist(p, S1) - r1) > 0.01 || Math.abs(dist(p, S2) - r2) > 0.01) console.warn('opath: P 點解錯', p);
    return p;
  }
  const PA = pointAt(5 * LAM, 5 * LAM);        /* 路程差 0 */
  const PB = pointAt(6 * LAM, 5 * LAM);        /* 路程差 1λ */
  const PH = pointAt(5.5 * LAM, 5 * LAM);      /* 路程差 ½λ */

  /* 雙曲線 r1 − r2 ＝ Δ 在 X（相對 SX）處的 Y（相對 CY）：a＝|Δ|/2，b²＝c²−a² */
  function hypY(delta, X) {
    if (Math.abs(delta) < 1e-9) return 0;
    const a = Math.abs(delta) / 2, b2 = HALF * HALF - a * a;
    return Math.sign(delta) * a * Math.sqrt(1 + X * X / b2);
  }

  /* ═══════════ 干涉場（離屏、查表） ═══════════ */
  const NT = 256, COS = new Float32Array(NT);
  for (let i = 0; i < NT; i++) COS[i] = Math.cos(TAU * i / NT);
  let G = null;
  function initField() {
    const off = document.createElement('canvas'); off.width = GW; off.height = GH;
    const ox = off.getContext('2d'), img = ox.createImageData(GW, GH);
    const n = GW * GH, R1 = new Float32Array(n), R2 = new Float32Array(n), A1 = new Float32Array(n), A2 = new Float32Array(n);
    const I1 = new Int32Array(n), I2 = new Int32Array(n);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, x = TX + (i + 0.5) * SC, y = TY + (j + 0.5) * SC;
      const r1 = Math.hypot(x - S1.x, y - S1.y), r2 = Math.hypot(x - S2.x, y - S2.y);
      R1[k] = r1; R2[k] = r2; A1[k] = amp(r1); A2[k] = amp(r2);
      I1[k] = Math.round(r1 / LAM * NT); I2[k] = Math.round(r2 / LAM * NT);
    }
    /* 調色盤：波谷深藍綠 → 靜水 → 波峰淡青白 */
    const PAL = new Uint32Array(256), tr = [9, 34, 46], md = [26, 80, 96], cr = [206, 240, 247];
    for (let i = 0; i < 256; i++) {
      const v = (i - 128) / 127, e = v < 0 ? tr : cr, w = Math.min(1, Math.abs(v));
      const c3 = md.map((m, q) => Math.round(m + (e[q] - m) * w));
      PAL[i] = (255 << 24) | (c3[2] << 16) | (c3[1] << 8) | c3[0];
    }
    G = { off, ox, img, buf: new Uint32Array(img.data.buffer), R1, R2, A1, A2, I1, I2, PAL, n };
  }
  /* o：{ two: 是否有第二個波源, front: 波前半徑（Infinity＝已傳滿）, gain } */
  function field(c, t, o) {
    if (!G) initField();
    const { buf, R1, R2, A1, A2, I1, I2, PAL, n } = G;
    const pt = Math.round(t / PER * NT), gain = o.gain || 110, two = !!o.two, f = o.front, soft = 1 / (0.4 * LAM);
    const full = !isFinite(f);
    for (let k = 0; k < n; k++) {
      let h;
      if (full) {
        h = A1[k] * COS[(I1[k] - pt) & 255];
        if (two) h += A2[k] * COS[(I2[k] - pt) & 255];
      } else {
        h = 0;
        let w = (f - R1[k]) * soft; if (w > 0) h += (w > 1 ? 1 : w) * A1[k] * COS[(I1[k] - pt) & 255];
        if (two) { w = (f - R2[k]) * soft; if (w > 0) h += (w > 1 ? 1 : w) * A2[k] * COS[(I2[k] - pt) & 255]; }
      }
      let q = (128 + h * gain) | 0; if (q < 0) q = 0; else if (q > 255) q = 255;
      buf[k] = PAL[q];
    }
    G.ox.putImageData(G.img, 0, 0);
    c.save(); c.imageSmoothingEnabled = true;
    W5.rr(c, TX, TY, TW, TH, 14); c.clip();
    c.drawImage(G.off, TX, TY, TW, TH);
    c.restore();
  }
  /* 某點的位移（和干涉場同一個公式，不含波前） */
  const hAt = (r, t) => amp(r) * Math.cos(TAU * (r / LAM - t / PER));

  /* ═══════════ 靜態圖層（只畫一次） ═══════════ */
  let ST = null;
  function staticLayer() {
    if (ST) return ST;
    ST = document.createElement('canvas'); ST.width = 960; ST.height = 540;
    const c = ST.getContext('2d');
    /* 水槽外框陰影 */
    c.fillStyle = '#0a1813'; W5.rr(c, TX - 8, TY - 8, TW + 16, TH + 16, 18); c.fill();
    /* 說明欄 */
    c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, PX0, TY, PX1 - PX0, TH, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.35)'; c.stroke();
    return ST;
  }
  function frame(c) {
    c.save(); W5.rr(c, TX, TY, TW, TH, 14); c.lineWidth = 4; c.strokeStyle = C.wall; c.stroke();
    W5.rr(c, TX - 5, TY - 5, TW + 10, TH + 10, 18); c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.4)'; c.stroke(); c.restore();
  }
  function clipTank(c, fn) { c.save(); W5.rr(c, TX, TY, TW, TH, 14); c.clip(); fn(); c.restore(); }

  /* ═══════════ 小工具 ═══════════ */
  function titles(c, u, list) { list.forEach(it => P(c, win(u, it[0], it[1]), it[2], 480, 34, it[3] || COL.white, 24)); }

  /* 波源：小棒點水（中心亮點＋隨相位閃動的光暈）；名牌在左邊 */
  function source(c, S, col, t, name, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      const ph = 0.5 + 0.5 * Math.cos(TAU * t / PER);
      W5.glow(c, S.x, S.y, 26, col, 0.25 + 0.45 * ph);
      c.fillStyle = '#e8f4f8'; c.beginPath(); c.arc(S.x, S.y, 8, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = col; c.stroke();
    });
    T(c, a, name, S.x - 22, S.y, col, 24, 'right');
  }
  function sources(c, t, two, a) {
    source(c, S1, C.w1, t, 'S₁', a);
    if (two) source(c, S2, C.w2, t, 'S₂', a);
  }

  /* 路徑：從波源 S 畫到 P，每 λ 一格（兩種深淺交錯）＋刻度數字；prog 0..1 是「數到哪裡」。
     side＝+1 數字放在路徑上方（左手邊法線朝上）、−1 放下方 */
  function path(c, S, Pp, col, prog, a, side) {
    if (a <= 0.02) return;
    const len = dist(S, Pp), ux = (Pp.x - S.x) / len, uy = (Pp.y - S.y) / len;
    let nx = uy, ny = -ux; if ((ny < 0) !== (side > 0)) { nx = -nx; ny = -ny; }
    const shown = len * clamp01(prog), nCell = Math.ceil(len / LAM - 1e-6);
    const at = d => [S.x + ux * d, S.y + uy * d];
    M3.withA(c, a, () => {
      c.lineCap = 'butt';
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(S.x, S.y); c.lineTo(...at(shown)); c.stroke();
      for (let i = 0; i < nCell; i++) {
        const d0 = i * LAM, d1 = Math.min(len, (i + 1) * LAM, shown);
        if (d1 <= d0) break;
        const half = (i + 1) * LAM > len + 1e-6;               /* 最後不足一格（半格） */
        c.strokeStyle = half ? C.sum : (i % 2 ? W5.mix(col, '#f6f3ea', 0.5) : col);
        c.lineWidth = 6; c.beginPath(); c.moveTo(...at(d0)); c.lineTo(...at(d1)); c.stroke();
      }
      /* 刻度 */
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 3;
      for (let i = 1; i * LAM <= shown + 0.01; i++) {
        const [x, y] = at(i * LAM);
        c.beginPath(); c.moveTo(x - nx * 9, y - ny * 9); c.lineTo(x + nx * 9, y + ny * 9); c.stroke();
      }
    });
    for (let i = 1; i * LAM <= shown + 0.01; i++) {
      const [x, y] = at(i * LAM);
      T(c, a, String(i), x + nx * 24, y + ny * 24, col, 22, 'center', true);
    }
    const rem = len - Math.floor(len / LAM + 1e-6) * LAM;
    if (rem > 1 && shown >= len - 0.5) {
      const [x, y] = at(len - rem / 2);
      T(c, a, '½', x + nx * 50, y + ny * 50, C.sum, 24, 'center');
    }
  }

  /* P 點：白圈＋依實際位移亮起的光暈 */
  function pMark(c, Pp, t, a, name) {
    if (a <= 0.02) return;
    const h = hAt(Pp.r1, t) + hAt(Pp.r2, t), hm = amp(Pp.r1) + amp(Pp.r2);
    M3.withA(c, a, () => {
      W5.glow(c, Pp.x, Pp.y, 34, C.sum, 0.85 * Math.abs(h) / hm);
      c.lineWidth = 4; c.strokeStyle = '#f6f3ea'; c.beginPath(); c.arc(Pp.x, Pp.y, 9, 0, TAU); c.stroke();
      c.fillStyle = C.sum; c.beginPath(); c.arc(Pp.x, Pp.y, 4, 0, TAU); c.fill();
    });
    T(c, a, name || 'P', Pp.x + 30, Pp.y, COL.white, 26, 'left');
  }

  /* 右側：P 點的振動小圖（波一、波二、相加；最右端＝現在） */
  const PLX0 = 712, PLX1 = 928, PLS = 40, ROW1 = 250, ROW2 = 316, ROW3 = 398, SPAN = 1.0;
  function trace(c, f, y0, col, lw) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
    for (let x = PLX0; x <= PLX1; x += 2) { const y = y0 - PLS * f(x); x === PLX0 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
  }
  function scope(c, Pp, t, a) {
    if (a <= 0.02) return;
    const tau = x => t - SPAN * (PLX1 - x) / (PLX1 - PLX0);
    const f1 = x => hAt(Pp.r1, tau(x)), f2 = x => hAt(Pp.r2, tau(x)), fs = x => f1(x) + f2(x);
    T(c, a, L('P 點怎麼振動', 'Motion at P'), PCX, 206, COL.dim, 22);
    M3.withA(c, a, () => {
      [ROW1, ROW2, ROW3].forEach(y => { c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(PLX0, y); c.lineTo(PLX1, y); c.stroke(); });
      trace(c, f1, ROW1, C.w1, 3); trace(c, f2, ROW2, C.w2, 3); trace(c, fs, ROW3, C.sum, 4);
      [[ROW1, f1, C.w1], [ROW2, f2, C.w2], [ROW3, fs, C.sum]].forEach(([y, f, col]) => {
        c.fillStyle = col; c.beginPath(); c.arc(PLX1, y - PLS * f(PLX1), 6, 0, TAU); c.fill();
      });
    });
    T(c, a, L('波一', 'Wave 1'), 628, ROW1, C.w1, 22, 'left');
    T(c, a, L('波二', 'Wave 2'), 628, ROW2, C.w2, 22, 'left');
    T(c, a, L('相加', 'Sum'), 628, ROW3, C.sum, 22, 'left');
  }
  /* 右側：兩條路徑長度與路程差 */
  function tally(c, a1, a2, aD, s1, s2, d, col) {
    T(c, a1, L('S₁ 到 P：', 'S₁ to P: ') + s1, PCX, 96, C.w1, 24);
    T(c, a2, L('S₂ 到 P：', 'S₂ to P: ') + s2, PCX, 130, C.w2, 24);
    P(c, aD, d, PCX, 166, col, 24);
  }

  /* ═══════════ 第 1 步：一個波源 ═══════════ */
  function step1(c, s) {
    const u = s.u, t = u;
    field(c, t, { two: false, front: V * u, gain: 170 });
    clipTank(c, () => {
      /* 沿水平射線標出波峰：r ＝ (vt mod λ) ＋ nλ */
      const base = ((V * t) % LAM + LAM) % LAM, aDot = fin(s, 1, 1.6, 0.5);
      for (let n = 0; n < 10; n++) {
        const r = base + n * LAM;
        if (r > V * u - 0.2 * LAM || r < 6) continue;
        M3.withA(c, aDot, () => { c.fillStyle = C.sum; c.beginPath(); c.arc(S1.x + r, S1.y, 6, 0, TAU); c.fill();
          c.lineWidth = 2; c.strokeStyle = '#0b1a15'; c.stroke(); });
      }
      /* 跟著波峰走的「波峰」名牌（約 2λ 處交棒）與 λ 標記（約 4.5λ 處交棒） */
      for (let n = 0; n < 10; n++) {
        const r = base + n * LAM, x = S1.x + r;
        const aC = fin(s, 1, 2.2, 0.5) * clamp01((LAM / 2 - Math.abs(r - 2.1 * LAM)) / 4);
        if (aC > 0.02) {
          M3.withA(c, aC, () => { c.lineWidth = 3; c.strokeStyle = '#f6f3ea'; c.beginPath(); c.arc(S1.x, S1.y, r, -1.05, -0.35); c.stroke(); });
          T(c, aC, L('波峰', 'Crest'), x, S1.y - 30, COL.white, 24);
        }
        const xm = r + LAM / 2;
        const aL = fin(s, 1, 3.6, 0.5) * clamp01((LAM / 2 - Math.abs(xm - 5 * LAM)) / 4);
        if (aL > 0.02) {
          M3.withA(c, aL, () => {
            W5.arrow(c, S1.x + xm, S1.y + 30, S1.x + r + 3, S1.y + 30, COL.yellow, 3, 11);
            W5.arrow(c, S1.x + xm, S1.y + 30, S1.x + r + LAM - 3, S1.y + 30, COL.yellow, 3, 11);
            c.strokeStyle = 'rgba(255,224,102,0.8)'; c.lineWidth = 2; c.setLineDash([4, 4]);
            c.beginPath(); c.moveTo(S1.x + r, S1.y + 6); c.lineTo(S1.x + r, S1.y + 40);
            c.moveTo(S1.x + r + LAM, S1.y + 6); c.lineTo(S1.x + r + LAM, S1.y + 40); c.stroke();
          });
          T(c, aL, 'λ', S1.x + xm, S1.y + 58, COL.yellow, 26, 'center', true);
        }
      }
    });
    frame(c);
    source(c, S1, C.w1, t, 'S₁', 1);
    titles(c, u, [[-1, 99, L('俯視水波槽：一個波源', 'Ripple tank from above: one source')]]);
    /* 右欄 */
    T(c, 1, L('小棒上下點水', 'A rod taps the water'), PCX, 100, COL.white, 22);
    const aK = fin(s, 1, 2.2, 0.5);
    M3.withA(c, aK, () => {
      c.lineWidth = 5; c.strokeStyle = '#cdeef6'; c.beginPath(); c.arc(652, 178, 13, 0, TAU); c.stroke();
      c.strokeStyle = '#0d2e3a'; c.beginPath(); c.arc(652, 228, 13, 0, TAU); c.stroke();
      c.lineWidth = 2; c.strokeStyle = '#a3b8b0'; c.beginPath(); c.arc(652, 228, 17, 0, TAU); c.stroke();
    });
    T(c, aK, L('亮圈：波峰（凸起）', 'Bright: crest (high)'), 678, 178, COL.white, 22, 'left');
    T(c, aK, L('暗圈：波谷（凹下）', 'Dark: trough (low)'), 678, 228, COL.white, 22, 'left');
    const aL = fin(s, 1, 3.6, 0.5);
    T(c, aL, L('λ 波長', 'λ wavelength'), PCX, 296, COL.yellow, 26);
    T(c, aL, L('相鄰兩個波峰的距離', 'crest-to-crest distance'), PCX, 334, COL.white, 22);
    T(c, fin(s, 1, 5.2, 0.5), L('波峰一圈圈往外傳', 'Crests spread outward'), PCX, 400, COL.dim, 22);
    M3.caption(c, fin(s, 1, 6.2, 0.5), L('每一圈相隔一個 λ', 'Rings are 1 λ apart'), COL.yellow, PCX, 470, 24);
  }

  /* ═══════════ 第 2 步：兩個波源 ═══════════ */
  function step2(c, s) {
    const u = s.u, t = u;
    field(c, t, { two: true, front: V * u, gain: 110 });
    const xl = 520 - SX;
    const aBig = fin(s, 2, 5.2, 0.5), aStill = fin(s, 2, 6.0, 0.5);
    P(c, aBig, L('起伏大', 'Big swings'), 520, CY + hypY(0, xl), C.sum, 22);
    P(c, aStill, L('幾乎不動', 'Almost still'), 520, CY + hypY(LAM / 2, xl), C.dark, 22);
    P(c, aStill, L('幾乎不動', 'Almost still'), 520, CY + hypY(-LAM / 2, xl), C.dark, 22);
    frame(c);
    sources(c, t, true, 1);
    /* d ＝ 2.5λ 標尺 */
    const aD = fin(s, 2, 0.8, 0.5);
    M3.withA(c, aD, () => {
      c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      c.moveTo(50, S1.y); c.lineTo(50, CY - 18); c.moveTo(50, CY + 18); c.lineTo(50, S2.y);
      c.moveTo(42, S1.y); c.lineTo(58, S1.y); c.moveTo(42, S2.y); c.lineTo(58, S2.y); c.stroke();
    });
    T(c, aD, '2.5λ', 52, CY, COL.white, 22, 'center', true);
    titles(c, u, [[-1, 99, L('兩個波源一起點水', 'Two sources tapping together')]]);
    T(c, 1, L('兩個波源同步點水', 'Both tap in step'), PCX, 100, COL.white, 22);
    T(c, aD, L('相距 d ＝ 2.5λ', 'Apart: d = 2.5λ'), PCX, 140, COL.white, 22);
    T(c, fin(s, 2, 4.4, 0.5), L('兩個波在水面上相加：', 'The waves add up:'), PCX, 214, COL.dim, 22);
    T(c, aBig, L('有些方向起伏很大', 'Big swings on some lines'), PCX, 262, C.sum, 22);
    T(c, aStill, L('有些方向幾乎不動', 'Almost still on others'), PCX, 306, C.dark, 22);
    M3.caption(c, fin(s, 2, 7.0, 0.5), L('關鍵：到兩個波源的距離', 'Key: the two distances'), COL.yellow, PCX, 460, 24);
  }

  /* ═══════════ 第 3 步：差整數個波長 ═══════════ */
  function step3(c, s) {
    const u = s.u, t = s.t;
    field(c, t, { two: true, front: Infinity });
    const aA = win(u, 0, 5.0, 0.3), aB = win(u, 5.3, 99, 0.3);
    const pA = clamp01((u - 0.4) / 2.0), pB = clamp01((u - 5.6) / 2.2);
    clipTank(c, () => {
      c.fillStyle = 'rgba(11,26,21,0.25)'; c.fillRect(TX, TY, TW, TH);
    });
    /* 情況 A：路程差 0 */
    path(c, S1, PA, C.w1, pA, aA, 1);
    path(c, S2, PA, C.w2, pA, aA, -1);
    /* 情況 B：路程差 1λ（A 的點留一個小黃點） */
    if (aB > 0.02) M3.withA(c, aB, () => { c.fillStyle = C.sum; c.beginPath(); c.arc(PA.x, PA.y, 6, 0, TAU); c.fill(); });
    path(c, S1, PB, C.w1, pB, aB, 1);
    path(c, S2, PB, C.w2, pB, aB, -1);
    frame(c);
    sources(c, t, true, 1);
    pMark(c, PA, t, aA * fin(s, 3, 0.2, 0.4)); pMark(c, PB, t, aB);
    titles(c, u, [
      [-1, 5.0, L('P 點到兩個波源一樣遠', 'P is equally far from both sources')],
      [5.3, 99, L('換一點 P：離 S₁ 多一個波長', 'New P: one λ farther from S₁')]
    ]);
    /* 右欄 */
    const dA = fin(s, 3, 2.5, 0.4) * aA, dB = fin(s, 3, 7.9, 0.4) * aB;
    tally(c, dA, dA, dA, '5λ', '5λ', L('路程差 ＝ 5λ − 5λ ＝ 0', 'Δ = 5λ − 5λ = 0'), C.sum);
    tally(c, dB, dB, dB, '6λ', '5λ', L('路程差 ＝ 6λ − 5λ ＝ 1λ', 'Δ = 6λ − 5λ = 1λ'), C.sum);
    scope(c, PA, t, fin(s, 3, 2.9, 0.5) * aA);
    scope(c, PB, t, aB * fin(s, 3, 5.5, 0.4));
    P(c, fin(s, 3, 3.4, 0.4) * aA, L('同時到波峰 → 振動最大', 'Crests together → biggest'), PCX, 478, C.sum, 22);
    P(c, fin(s, 3, 8.4, 0.4) * aB, L('同時到波峰 → 振動最大', 'Crests together → biggest'), PCX, 478, C.sum, 22);
  }

  /* ═══════════ 第 4 步：差半個波長 ═══════════ */
  function step4(c, s) {
    const u = s.u, t = s.t;
    field(c, t, { two: true, front: Infinity });
    const pH = clamp01((u - 0.5) / 2.2);
    clipTank(c, () => { c.fillStyle = 'rgba(11,26,21,0.25)'; c.fillRect(TX, TY, TW, TH); });
    path(c, S1, PH, C.w1, pH, 1, 1);
    path(c, S2, PH, C.w2, pH, 1, -1);
    frame(c);
    sources(c, t, true, 1);
    pMark(c, PH, t, fin(s, 4, 0.2, 0.4));
    titles(c, u, [[-1, 99, L('P 點到兩個波源差半個波長', 'P: paths differ by half a wavelength')]]);
    const d = fin(s, 4, 2.8, 0.4);
    tally(c, d, d, d, '5½λ', '5λ', L('路程差 ＝ 5½λ − 5λ ＝ ½λ', 'Δ = 5½λ − 5λ = ½λ'), C.dark);
    scope(c, PH, t, fin(s, 4, 3.2, 0.5));
    P(c, fin(s, 4, 4.2, 0.4), L('波峰碰波谷 → 幾乎不動', 'Crest + trough → still'), PCX, 478, C.dark, 22);
    T(c, fin(s, 4, 5.4, 0.5), L('兩個波都有到，只是互相抵消', 'Both waves arrive, but cancel'), 310, 500, COL.white, 22);
  }

  /* ═══════════ 第 5 步：腹線與節線 ═══════════ */
  const ANTI = [0, -1, 1, -2, 2].map(m => m * LAM);
  const NODE = [-0.5, 0.5, -1.5, 1.5].map(m => m * LAM);
  function hyper(c, delta, col, lw, dash, a) {
    if (a <= 0.02) return;
    clipTank(c, () => M3.withA(c, a, () => {
      c.lineCap = 'round'; c.lineJoin = 'round';
      const pts = [];
      for (let X = TX - SX - 4; X <= TX + TW - SX + 4; X += 3) pts.push([SX + X, CY + hypY(delta, X)]);
      c.strokeStyle = 'rgba(11,26,21,0.75)'; c.lineWidth = lw + 4; c.setLineDash(dash || []);
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.strokeStyle = col; c.lineWidth = lw; c.stroke();
    }));
  }
  function step5(c, s) {
    const u = s.u, t = s.t;
    field(c, t, { two: true, front: Infinity });
    clipTank(c, () => { c.fillStyle = 'rgba(11,26,21,' + (0.35 * fin(s, 5, 0.2, 0.6)).toFixed(3) + ')'; c.fillRect(TX, TY, TW, TH); });
    ANTI.forEach((dl, i) => hyper(c, dl, C.sum, 4, null, fin(s, 5, 0.5 + 0.45 * i, 0.4)));
    NODE.forEach((dl, i) => hyper(c, dl, C.dark, 4, [12, 9], fin(s, 5, 3.0 + 0.45 * i, 0.4)));
    frame(c);
    sources(c, t, true, 1);
    /* 前兩步的三個 P 點：剛好落在線上 */
    const aP = fin(s, 5, 5.4, 0.5);
    if (aP > 0.02) M3.withA(c, aP, () => [[PA, C.sum], [PB, C.sum], [PH, C.dark]].forEach(([p, col]) => {
      c.fillStyle = col; c.beginPath(); c.arc(p.x, p.y, 8, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#f6f3ea'; c.stroke();
    }));
    /* 線的名牌（下半部；上半部對稱） */
    const aL1 = fin(s, 5, 2.6, 0.4), aL2 = fin(s, 5, 4.9, 0.4), xr = 548 - SX;
    P(c, aL1, 'Δ = 0', 548, CY + hypY(0, xr), C.sum, 22);
    P(c, aL2, '½λ', 548, CY + hypY(LAM / 2, xr), C.dark, 22);
    P(c, aL1, '1λ', 548, CY + hypY(LAM, xr), C.sum, 22);
    const xb = (dl) => { const a = dl / 2, b2 = HALF * HALF - a * a, k = (TY + TH - 28 - CY) / a; return SX + Math.sqrt(b2 * (k * k - 1)); };
    P(c, aL2, '1½λ', xb(1.5 * LAM) - 34, TY + TH - 28, C.dark, 22);
    P(c, aL1, '2λ', xb(2 * LAM) - 30, TY + TH - 28, C.sum, 22);
    titles(c, u, [[-1, 99, L('把路程差一樣的點連起來', 'Join points with the same path difference')]]);
    /* 右欄：圖例＋結論 */
    M3.withA(c, aL1, () => { c.strokeStyle = C.sum; c.lineWidth = 5; c.beginPath(); c.moveTo(636, 100); c.lineTo(676, 100); c.stroke(); });
    T(c, aL1, L('腹線', 'Antinodal line'), 690, 100, C.sum, 24, 'left');
    T(c, aL1, 'Δ = 0, ±λ, ±2λ', PCX, 138, C.sum, 22, 'center', true);
    M3.withA(c, aL2, () => { c.strokeStyle = C.dark; c.lineWidth = 5; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(636, 190); c.lineTo(676, 190); c.stroke(); });
    T(c, aL2, L('節線', 'Nodal line'), 690, 190, C.dark, 24, 'left');
    T(c, aL2, 'Δ = ±½λ, ±1½λ', PCX, 228, C.dark, 22, 'center');
    const aC = fin(s, 5, 6.4, 0.5), aC2 = fin(s, 5, 7.4, 0.5);
    P(c, aC, 'Δ = mλ', PCX, 304, C.sum, 24);
    T(c, aC, L('振動最大', 'Biggest vibration'), PCX, 346, C.sum, 24);
    P(c, aC2, 'Δ = (m + ½)λ', PCX, 412, C.dark, 24);
    T(c, aC2, L('幾乎不動', 'Almost still'), PCX, 454, C.dark, 24);
    T(c, aC2, L('m ＝ 0, 1, 2, …', 'm = 0, 1, 2, …'), PCX, 496, COL.dim, 22);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('opath', {
    canvas: 'cvs-opath',
    steps: [9, 10, 11, 9, 11],
    draw(c, s) { c.drawImage(staticLayer(), 0, 0); STEPS[s.n](c, s); }
  });
})();
