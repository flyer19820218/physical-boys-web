/* ==================================================================
   optics_6_spacing_1211_v1.js ｜ optics_6 分頁 4「亮帶間距由什麼決定」
   5 步：1 量間距　2 紅光換藍光　3 屏幕拉遠　4 兩縫靠近　5 合成公式
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ OW（optics_6_common）
   版面：上方＝裝置側視示意（雷射、雙縫 d、屏幕距離 L，比例放大）＋右邊數值欄；
         中間＝屏幕正面條紋放大圖（上一條淡色＝變化前、下一條＝現在）＋一把 mm 尺；
         下方＝Δy 量測括號、讀數、結論。
   物理：所有條紋、尺上讀數、數字都由同一組 (λ, L, d) 經 OW.spacing＝λL/d 算出。
         基準 λ＝650 nm、d＝0.30 mm、L＝1.5 m → Δy＝3.25 mm（顯示最多兩位小數）。
         第 2～4 步都從基準出發、一次只改一個量（和動手做「一次只動一根」一致）。
         第 5 步例題 λ＝600 nm、L＝2 m、d＝0.2 mm → Δy＝6×10⁻³ m＝6 mm。
   尺：固定 26 px／mm（全步驟不變，變化前後可直接比）；尺本身在靜態圖層只畫一次。
   效能（2 核心、無 GPU）：屏幕條紋用一維亮度表（800×4 小畫布）算一次、拉伸貼上，
         依 (λ, Δy) 快取；裝置側視的小屏幕用 OW.fringes（約 40 條）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OW) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const tx = OW.L, T = M3.T, P = M3.P, C = OW.C;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const ap = (u, a, d) => ease(clamp01((u - a) / (d || 0.5)));

  /* ── 物理量 ── */
  const BASE = { nm: 650, L: 1.5, d: 0.30 };
  const BLUE = 450, L2 = 3.0, D2 = 0.15;
  const EX = { nm: 600, L: 2, d: 0.2 };
  const dyMM = st => OW.spacing(st.nm * 1e-9, st.L, st.d * 1e-3) * 1000;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const f1 = v => { const t = r6(v).toFixed(2); return t.endsWith('0') ? t.slice(0, -1) : t; };
  const dyText = v => 'Δy ' + (Math.abs(+f1(v) - r6(v)) > 1e-9 ? '≈ ' : '= ') + f1(v) + ' mm';
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sci(v) {                                   /* 6e-7 → "6×10⁻⁷" */
    const e = Math.floor(Math.log10(Math.abs(v)) + 1e-9), m = +(v / Math.pow(10, e)).toPrecision(3);
    return m + '×10' + String(e).split('').map(ch => SUP[ch]).join('');
  }
  const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
  const rgbStr = (rgb, a) => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (a == null ? 1 : a) + ')';

  /* ── 版面 ── */
  const PXMM = 26, SX0 = 140, SX1 = 940, SW = SX1 - SX0, MID = 540;   /* 屏幕放大圖：1 mm＝26 px，中央 x＝540 */
  const RY0 = 218, RY1 = 252, MY0 = 262, MY1 = 354;                   /* 對照條（之前）、主條紋 */
  const RUY0 = 362, RUY1 = 408, BRY = 428, BLY = 452, BOT = 494, LCX = 76;
  const SIDE = 5;                                                      /* 側視小屏幕：1 mm＝5 px（示意） */
  const xOf = (m, dy) => MID + m * dy * PXMM;

  /* ═══════════ 條紋：一維亮度表 ═══════════ */
  const CACHE = new Map(), BG = [7, 19, 15];
  function stripCanvas(nm, dy) {
    const key = nm.toFixed(2) + '|' + dy.toFixed(4);
    let cv = CACHE.get(key);
    if (cv) return cv;
    if (CACHE.size > 32) CACHE.clear();
    cv = document.createElement('canvas'); cv.width = SW; cv.height = 4;
    const x = cv.getContext('2d'), img = x.createImageData(SW, 4), d = img.data, rgb = OW.lightRGB(nm);
    for (let i = 0; i < SW; i++) {
      const I = OW.doubleI((SX0 + i + 0.5 - MID) / PXMM, dy);
      const r = BG[0] + (rgb[0] - BG[0]) * I, g = BG[1] + (rgb[1] - BG[1]) * I, b = BG[2] + (rgb[2] - BG[2]) * I;
      for (let j = 0; j < 4; j++) { const k = (j * SW + i) * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255; }
    }
    x.putImageData(img, 0, 0); CACHE.set(key, cv);
    return cv;
  }
  function strip(c, st, y0, y1, a) {
    if (a <= 0.02) return;
    const cv = stripCanvas(st.nm, dyMM(st));
    c.save(); c.globalAlpha *= a; c.imageSmoothingEnabled = true;
    c.drawImage(cv, 0, 1, SW, 2, SX0, y0, SW, y1 - y0);
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,.45)'; c.strokeRect(SX0, y0, SW, y1 - y0);
    c.restore();
  }

  /* ═══════════ 靜態圖層：mm 尺（只畫一次） ═══════════ */
  let ST = null;
  function staticLayer() {
    if (ST) return ST;
    ST = document.createElement('canvas'); ST.width = 960; ST.height = 540;
    const c = ST.getContext('2d');
    c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, SX0 - 4, RY0 - 6, SW + 8, MY1 - RY0 + 12, 8); c.fill();
    const g = c.createLinearGradient(0, RUY0, 0, RUY1);
    g.addColorStop(0, '#f1ecdf'); g.addColorStop(1, '#d6cdb8');
    c.fillStyle = g; W5.rr(c, SX0, RUY0, SW, RUY1 - RUY0, 6); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.7)'; c.stroke();
    c.strokeStyle = '#1d3a30'; c.lineCap = 'butt';
    for (let h = -32; h <= 32; h++) {                 /* 每 0.5 mm 一刻 */
      const x = MID + h / 2 * PXMM;
      if (x < SX0 + 3 || x > SX1 - 3) continue;
      const len = h % 10 === 0 ? 20 : h % 2 === 0 ? 12 : 6;
      c.lineWidth = h % 10 === 0 ? 2.5 : 1.5;
      c.beginPath(); c.moveTo(x, RUY0); c.lineTo(x, RUY0 + len); c.stroke();
    }
    c.fillStyle = '#1d3a30'; c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    [-10, -5, 0, 5, 10].forEach(mm => c.fillText(mm < 0 ? '−' + (-mm) : String(mm), MID + mm * PXMM, RUY0 + 33));
    c.fillText('mm', SX1 - 26, RUY0 + 33);
    return ST;
  }

  /* ═══════════ 裝置側視示意 ═══════════ */
  /* o：{ ox, oy, k 縮放, beam 0..1, fan 0..1, hi 'nm'|'L'|'d', words 是否寫器材名稱 } */
  function device(c, st, o) {
    const k = o.k, cy = o.oy + 72 * k, lx0 = o.ox + 24 * k, lx1 = o.ox + 104 * k, px = o.ox + 184 * k;
    const sx = px + st.L * 160 * k, hd = st.d * 60 * k, ph = 42 * k, sw = 12 * k, rgb = OW.lightRGB(st.nm);
    const beam = o.beam == null ? 1 : o.beam, fan = o.fan == null ? 1 : o.fan;
    /* 光束 */
    if (beam > 0) {
      const front = lx1 + (px - 6 * k - lx1) * beam;
      c.fillStyle = rgbStr(rgb, 0.6); c.fillRect(lx1, cy - 10 * k, front - lx1, 20 * k);
    }
    /* 兩縫散開到屏幕的光 */
    if (fan > 0.02) {
      [cy - hd, cy + hd].forEach(y => {
        c.fillStyle = rgbStr(rgb, 0.16 * fan); c.beginPath();
        c.moveTo(px + 4 * k, y); c.lineTo(sx, cy - ph); c.lineTo(sx, cy + ph); c.closePath(); c.fill();
      });
    }
    /* 縫板（兩條縫） */
    const gp = 3 * k, parts = [[cy - ph, cy - hd - gp], [cy - hd + gp, cy + hd - gp], [cy + hd + gp, cy + ph]];
    parts.forEach(([a, b]) => {
      if (b - a < 1) return;
      const gr = c.createLinearGradient(px - 6 * k, 0, px + 6 * k, 0);
      gr.addColorStop(0, '#9fb3aa'); gr.addColorStop(1, '#5f736b');
      c.fillStyle = gr; c.fillRect(px - 6 * k, a, 12 * k, b - a);
    });
    if (beam >= 1) [cy - hd, cy + hd].forEach(y => W5.glow(c, px + 3 * k, y, 12 * k, hex(rgb), 0.8));
    /* 側視屏幕（條紋沿 y） */
    const dy = dyMM(st);
    OW.fringes(c, { x: sx, y: cy - ph, w: sw, h: 2 * ph, vertical: true, rgb, a: Math.max(0.25, fan), I: p => fan * OW.doubleI(p / (SIDE * k), dy) });
    /* 雷射本體 */
    const bh = 22 * k, bgd = c.createLinearGradient(0, cy - bh, 0, cy + bh);
    bgd.addColorStop(0, '#5b6d75'); bgd.addColorStop(1, '#2e3b42');
    c.fillStyle = bgd; W5.rr(c, lx0, cy - bh, lx1 - lx0, 2 * bh, 8 * k); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.45)'; c.stroke();
    c.fillStyle = rgbStr(rgb, 1); c.beginPath(); c.arc(lx1, cy, 4.5 * k, 0, TAU); c.fill();
    /* d、L 尺寸線 */
    const dCol = o.hi === 'd' ? COL.yellow : (o.dCol || COL.white), lCol = o.hi === 'L' ? COL.yellow : (o.lCol || COL.white);
    const bx = px + 16 * k;
    c.strokeStyle = dCol; c.lineWidth = 2.5; c.beginPath();
    c.moveTo(bx, cy - hd); c.lineTo(bx, cy + hd); c.moveTo(bx - 6, cy - hd); c.lineTo(bx + 6, cy - hd); c.moveTo(bx - 6, cy + hd); c.lineTo(bx + 6, cy + hd); c.stroke();
    const ly = cy + 54 * k;
    c.strokeStyle = lCol; c.beginPath();
    c.moveTo(px, ly); c.lineTo(sx + sw / 2, ly); c.moveTo(px, ly - 7); c.lineTo(px, ly + 7); c.moveTo(sx + sw / 2, ly - 7); c.lineTo(sx + sw / 2, ly + 7); c.stroke();
    return { cy, px, sx, sw, hd, ph, lx0, lx1, ly, bx, rgb };
  }
  /* 大示意圖（第 1～4 步）的文字 */
  function deviceWords(c, g, st, hi) {
    T(c, 1, tx('雷射', 'Laser'), (g.lx0 + g.lx1) / 2, g.cy + 40, COL.white, 22);
    T(c, 1, tx('雙縫', 'Double slit'), g.px, 80, COL.white, 22);
    T(c, 1, tx('屏幕', 'Screen'), g.sx + g.sw / 2, 80, COL.white, 22);
    T(c, 1, 'λ', (g.lx1 + g.px) / 2 - 4, g.cy - 26, hi === 'nm' ? COL.yellow : COL.white, 24, 'center', true);
    T(c, 1, 'd', g.bx + 18, g.cy, hi === 'd' ? COL.yellow : COL.white, 24, 'center', true);
    T(c, 1, 'L', (g.px + g.sx) / 2, g.ly, hi === 'L' ? COL.yellow : COL.white, 24, 'center', true);
  }
  /* 右側數值欄 */
  const RX0 = 730, RX1 = 944, ROWS = [['nm', 92], ['d', 136], ['L', 180]];
  function readouts(c, st, hi) {
    ROWS.forEach(([key, y]) => {
      const on = key === hi;
      if (on) {
        c.save(); c.fillStyle = 'rgba(255,224,102,0.12)'; W5.rr(c, RX0 + 8, y - 19, RX1 - RX0 - 16, 38, 10); c.fill();
        c.lineWidth = 2; c.strokeStyle = COL.yellow; c.stroke(); c.restore();
      }
      const str = key === 'nm' ? 'λ = ' + Math.round(st.nm) + ' nm' : key === 'd' ? 'd = ' + st.d.toFixed(2) + ' mm' : 'L = ' + st.L.toFixed(1) + ' m';
      T(c, 1, str, RX0 + 34, y, on ? COL.yellow : COL.white, 24, 'left', true);
      if (key === 'nm') { c.fillStyle = rgbStr(OW.lightRGB(st.nm)); c.beginPath(); c.arc(RX0 + 22, y, 7, 0, TAU); c.fill(); }
    });
  }
  function topPanels(c) {
    c.fillStyle = '#0f241d'; W5.rr(c, 16, 64, 704, 142, 12); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, RX0, 64, RX1 - RX0, 142, 12); c.fill();
    c.strokeStyle = 'rgba(163,184,176,0.35)'; c.stroke();
  }

  /* ═══════════ 量測：導引線、括號 ═══════════ */
  function guide(c, x, a) {
    if (a <= 0.02 || x < SX0 + 4 || x > SX1 - 4) return;
    M3.withA(c, a, () => {
      c.lineCap = 'round'; c.setLineDash([6, 5]);
      /* 尺上數字那一帶（RUY0+21～RUY1）留空，不壓字 */
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 5; c.beginPath();
      c.moveTo(x, MY1 - 6); c.lineTo(x, RUY0 + 20); c.moveTo(x, RUY1 + 2); c.lineTo(x, BRY); c.stroke();
      c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]);
    });
  }
  function bracket(c, x0, x1, a, name) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.strokeStyle = COL.yellow; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x0 + 2, BRY); c.lineTo(x1 - 2, BRY);
      c.moveTo(x0, BRY - 10); c.lineTo(x0, BRY + 10); c.moveTo(x1, BRY - 10); c.lineTo(x1, BRY + 10); c.stroke();
    });
    if (name) T(c, a, name, (x0 + x1) / 2, BLY, COL.yellow, 22, 'center', true);
  }
  /* 變化前的亮帶中心：淡色虛線，從對照條一路畫到尺 */
  function baseMarks(c, a) {
    if (a <= 0.02) return;
    const dy = dyMM(BASE);
    M3.withA(c, a, () => {
      c.setLineDash([5, 6]); c.lineWidth = 2;
      for (let m = -5; m <= 5; m++) {
        const x = xOf(m, dy); if (x < SX0 + 4 || x > SX1 - 4) continue;
        c.strokeStyle = 'rgba(246,243,234,0.55)'; c.beginPath(); c.moveTo(x, RY0); c.lineTo(x, MY1); c.stroke();
        c.strokeStyle = 'rgba(23,51,42,0.75)'; c.beginPath(); c.moveTo(x, RUY0); c.lineTo(x, RUY0 + 20); c.stroke();
      }
      c.setLineDash([]);
    });
  }
  function rowNames(c, ref, main, aRef) {
    if (ref) T(c, aRef == null ? 1 : aRef, ref, LCX, (RY0 + RY1) / 2, COL.dim, 22);
    T(c, 1, main, LCX, (MY0 + MY1) / 2, COL.white, 22);
    T(c, 1, tx('尺', 'Ruler'), LCX, (RUY0 + RUY1) / 2, COL.dim, 22);
  }
  function title(c, str) { P(c, 1, str, 480, 34, COL.white, 24); }

  /* ═══════════ 第 1 步：量間距 ═══════════ */
  function step1(c, s) {
    const u = s.u, st = BASE, dy = dyMM(st);
    topPanels(c);
    const g = device(c, st, { ox: 16, oy: 64, k: 1, beam: seg(u, 0.2, 1.0), fan: ap(u, 0.9, 0.6) });
    deviceWords(c, g, st, null);
    readouts(c, st, null);
    strip(c, st, MY0, MY1, ap(u, 1.2, 0.8));
    /* 亮帶編號 m */
    const aM = ap(u, 2.4, 0.5);
    for (let m = -4; m <= 4; m++) {
      const x = xOf(m, dy); if (x < SX0 + 10 || x > SX1 - 10) continue;
      T(c, aM, String(Math.abs(m)), x, (RY0 + RY1) / 2, m === 0 ? COL.yellow : COL.white, 22, 'center', true);
    }
    rowNames(c, tx('第 m 條', 'Order m'), tx('屏幕', 'Screen'), aM);
    /* 導引線＋括號：先量中央到第 1 條，再往外一格一格量 */
    for (let m = -3; m <= 3; m++) guide(c, xOf(m, dy), ap(u, 3.0 + (Math.abs(m) <= 1 ? 0 : (Math.abs(m) - 1) * 0.6 + 1.2), 0.4));
    bracket(c, xOf(0, dy), xOf(1, dy), ap(u, 3.4, 0.5), 'Δy');
    [[1, 2, 4.6], [-1, 0, 5.0], [2, 3, 5.4], [-2, -1, 5.8], [-3, -2, 6.2]].forEach(([a, b, t]) => bracket(c, xOf(a, dy), xOf(b, dy), ap(u, t, 0.4), 'Δy'));
    title(c, tx('量亮帶間距 Δy', 'Measure the fringe spacing Δy'));
    P(c, ap(u, 6.6, 0.5), dyText(dy), 290, BOT, COL.yellow, 26, 'center', true);
    M3.caption(c, ap(u, 7.4, 0.5), tx('中央往外，每條都等距', 'Equal steps from the centre out'), COL.yellow, 690, BOT, 24);
  }

  /* ═══════════ 第 2～4 步：一次只改一個量 ═══════════ */
  function change(c, s, key, to, ttl, cap) {
    const u = s.u, p = ease(seg(u, 1.2, 4.2)), st = Object.assign({}, BASE);
    st[key] = lerp(BASE[key], to, p);
    const dy = dyMM(st), dy0 = dyMM(BASE);
    topPanels(c);
    const g = device(c, st, { ox: 16, oy: 64, k: 1, hi: key });
    deviceWords(c, g, st, key);
    readouts(c, st, key);
    const aR = ap(u, 0.1, 0.5);
    strip(c, BASE, RY0, RY1, 0.6 * aR);
    strip(c, st, MY0, MY1, 1);
    baseMarks(c, aR);
    rowNames(c, tx('之前', 'Before'), tx('現在', 'Now'), aR);
    const aG = ap(u, 0.4, 0.5);
    for (let m = -4; m <= 4; m++) guide(c, xOf(m, dy), aG);
    bracket(c, xOf(0, dy), xOf(1, dy), aG, 'Δy');
    title(c, ttl);
    P(c, ap(u, 0.3, 0.5), u < 1.2 ? dyText(dy0) : 'Δy: ' + f1(dy0) + ' → ' + f1(dy) + ' mm', 290, BOT, COL.yellow, 26, 'center', true);
    M3.caption(c, ap(u, 5.0, 0.5), cap, COL.yellow, 690, BOT, 24);
  }
  const step2 = (c, s) => change(c, s, 'nm', BLUE, tx('紅光換藍光：λ ' + BASE.nm + ' → ' + BLUE + ' nm', 'Red to blue: λ ' + BASE.nm + ' → ' + BLUE + ' nm'),
    tx('λ 變短 → 條紋變密', 'Shorter λ → tighter fringes'));
  const step3 = (c, s) => change(c, s, 'L', L2, tx('屏幕拉遠：L ' + BASE.L.toFixed(1) + ' → ' + L2.toFixed(1) + ' m', 'Farther screen: L ' + BASE.L.toFixed(1) + ' → ' + L2.toFixed(1) + ' m'),
    tx('L 變 2 倍 → Δy 也變 2 倍', 'L × 2 → Δy × 2'));
  const step4 = (c, s) => change(c, s, 'd', D2, tx('兩縫靠近：d ' + BASE.d.toFixed(2) + ' → ' + D2.toFixed(2) + ' mm', 'Closer slits: d ' + BASE.d.toFixed(2) + ' → ' + D2.toFixed(2) + ' mm'),
    tx('d 變一半 → Δy 變 2 倍', 'd ÷ 2 → Δy × 2'));

  /* ═══════════ 第 5 步：合成公式＋例題 ═══════════ */
  const NUM = COL.yellow, DEN = COL.teal;
  function step5(c, s) {
    const u = s.u;
    /* 例題的三個量依序換上去（每換一個，右邊就寫出那一行） */
    const st = {
      nm: lerp(BASE.nm, EX.nm, ease(seg(u, 3.4, 4.0))),
      L: lerp(BASE.L, EX.L, ease(seg(u, 4.2, 4.8))),
      d: lerp(BASE.d, EX.d, ease(seg(u, 5.0, 5.6)))
    };
    const dy = dyMM(st);
    const aIn = ap(u, 0, 0.5);
    M3.withA(c, aIn, () => {
      c.fillStyle = '#0f241d'; W5.rr(c, 16, 64, 454, 192, 12); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, 480, 64, 464, 192, 12); c.fill();
      c.strokeStyle = 'rgba(163,184,176,0.35)'; c.stroke();
    });
    /* 小裝置圖：字母顏色＝公式裡的位置（分子黃、分母青） */
    let g = null;
    M3.withA(c, aIn, () => { g = device(c, st, { ox: 24, oy: 64, k: 0.6, lCol: NUM, dCol: DEN }); });
    if (g) {
      T(c, aIn, 'λ', (g.lx1 + g.px) / 2, g.cy - 22, NUM, 24, 'center', true);
      T(c, aIn, 'd', g.bx + 24, g.cy, DEN, 24, 'center', true);
      T(c, aIn, 'L', (g.px + g.sx) / 2, g.ly, NUM, 24, 'center', true);
    }
    /* 分式 */
    const FX = 180, FY = 210;
    T(c, ap(u, 0.4), 'Δy =', 30, FY, COL.white, 30, 'left', true);
    M3.withA(c, ap(u, 0.4), () => { c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(FX - 52, FY); c.lineTo(FX + 52, FY); c.stroke(); });
    T(c, ap(u, 0.9), 'λ × L', FX, FY - 26, NUM, 30, 'center', true);
    T(c, ap(u, 1.6), tx('分子：變大就變開', 'Top up → wider'), 252, FY - 26, NUM, 22, 'left');
    T(c, ap(u, 2.2), 'd', FX, FY + 26, DEN, 30, 'center', true);
    T(c, ap(u, 2.9), tx('分母：變大就變密', 'Bottom up → tighter'), 252, FY + 26, DEN, 22, 'left');
    /* 例題：單位換成公尺，逐步算 */
    const lam = EX.nm * 1e-9, dm = EX.d * 1e-3, res = r6(OW.spacing(lam, EX.L, dm) * 1e3) / 1e3;
    const LX = 500;
    T(c, ap(u, 4.0), 'λ = ' + EX.nm + ' nm = ' + sci(lam) + ' m', LX, 90, NUM, 24, 'left', true);
    T(c, ap(u, 4.8), 'L = ' + EX.L + ' m', LX, 124, NUM, 24, 'left', true);
    T(c, ap(u, 5.6), 'd = ' + EX.d + ' mm = ' + sci(dm) + ' m', LX, 158, DEN, 24, 'left', true);
    T(c, ap(u, 6.2), 'Δy = ' + sci(lam) + ' × ' + EX.L + ' ÷ (' + sci(dm) + ')', LX, 192, COL.white, 24, 'left', true);
    P(c, ap(u, 6.9), 'Δy = ' + sci(res) + ' m = ' + r6(res * 1000) + ' mm', LX, 232, COL.yellow, 24, 'left', true);
    /* 條紋與尺：算出來的和量到的對照 */
    strip(c, st, MY0, MY1, 1);
    rowNames(c, null, tx('屏幕', 'Screen'));
    const aG = ap(u, 7.5, 0.5);
    for (let m = -2; m <= 2; m++) guide(c, xOf(m, dy), aG);
    bracket(c, xOf(0, dy), xOf(1, dy), aG, 'Δy');
    title(c, tx('合成公式：Δy ＝ λL ÷ d', 'Put it together: Δy = λL ÷ d'));
    P(c, ap(u, 8.1, 0.5), dyText(dy), 290, BOT, COL.yellow, 26, 'center', true);
    M3.caption(c, ap(u, 8.7, 0.5), tx('算出來的＝尺上量到的', 'Calculated = measured'), COL.yellow, 690, BOT, 24);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('ospace', {
    canvas: 'cvs-ospace',
    steps: [10, 9, 9, 9, 11],
    draw(c, s) { c.drawImage(staticLayer(), 0, 0); STEPS[s.n](c, s); }
  });
})();
