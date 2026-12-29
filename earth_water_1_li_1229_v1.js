/* earth_water_1｜實驗台 li「海冰和陸冰」的實景畫面（只換畫圖；流程、計時、水位公式沿用頁面的 LI／liH／liVol）。
   兩個一樣的透明盒（內寬 15 cm、28 px／cm）佔滿畫面；桌面、黏土、冰塊、尺都用同一個比例。
   狀態：pS／pL 放冰、hS／hL 水深、bt／pourB 洗瓶、tape 膠帶、lamp 檯燈、m 融化比例、why／loupe 放大鏡、seen.end 結尾。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.li || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const L_ = (zh, en) => tr(zh, en);
  const PX = 28, BW = 420, YB = 446, RIM = 8.9, DY = 26, X0 = { sea: 14, land: 492 }, RW = 36, CX = 481;   /* 盒寬、內底、盒高、盒子前後的斜投影、尺寬、中縫 */
  const BX = 502, S0 = LI.CUBE * PX, RED = '#f0483e', LX = { sea: 291, land: 795 }, LY = 134, LR = 118;
  const Y = h => YB - h * PX, clayW = h => liClayW(h) * PX;
  /* 盒子裡的點（x：px；h：cm；z：0 前面～1 後面）→ 螢幕 */
  const P = (k, x, h, z) => [X0[k] + x + (BW / 2 - x) * z * 0.07, Y(h) - DY * z];
  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const line = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
  const vg = (c, y0, y1, st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const hg = (c, x0, x1, st) => { const g = c.createLinearGradient(x0, 0, x1, 0); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const T = (c, s, x, y, col, z, m, al) => W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al);
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp01(a); f(); c.restore(); };
  const layer = f => { let m; return c => { if (!m) { m = document.createElement('canvas'); m.width = 1920; m.height = 1080; const g = m.getContext('2d'); g.scale(2, 2); f(g); } c.drawImage(m, 0, 0, 960, 540); }; };

  /* ═══ 靜態：牆、木桌、檯燈支架、盒子後壁、黏土 ═══ */
  const clayPt = k => ({ f: [P(k, 0, 0, 0), P(k, clayW(0), 0, 0), P(k, clayW(5), 5, 0), P(k, 0, 5, 0)], t: [P(k, 0, 5, 0), P(k, clayW(5), 5, 0), P(k, clayW(5), 5, 1), P(k, 0, 5, 1)], s: [P(k, clayW(0), 0, 0), P(k, clayW(0), 0, 1), P(k, clayW(5), 5, 1), P(k, clayW(5), 5, 0)] });
  const base = layer(g => {
    g.fillStyle = vg(g, 0, 400, [[0, '#10271f'], [1, '#1e4135']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = vg(g, 392, 540, [[0, '#5d422b'], [0.4, '#6b4c31'], [1, '#3f2c1d']]); g.fillRect(0, 392, 960, 148);
    g.fillStyle = 'rgba(255,226,180,0.22)'; g.fillRect(0, 392, 960, 2);
    for (let i = 0; i < 70; i++) { const y = 396 + 144 * Math.pow(hash(i), 1.2), x = hash(i + 50) * 960, w = 80 + hash(i + 90) * 260; g.strokeStyle = `rgba(32,20,11,${0.12 + 0.16 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 4 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
    /* 檯燈支架（立在兩盒中間的後面） */
    g.fillStyle = 'rgba(16,10,6,0.4)'; g.beginPath(); g.ellipse(CX + 6, 434, 74, 9, 0, 0, TAU); g.fill();
    g.fillStyle = hg(g, CX - 60, CX + 60, [[0, '#3b4b51'], [0.35, '#8fa3aa'], [1, '#33434a']]); g.beginPath(); g.ellipse(CX, 426, 60, 11, 0, 0, TAU); g.fill();
    g.fillStyle = hg(g, CX - 6, CX + 6, [[0, '#4a5b62'], [0.4, '#c6d3d7'], [1, '#3d4c53']]); g.fillRect(CX - 6, 40, 12, 386);
    ['sea', 'land'].forEach(k => {
      const x0 = X0[k];
      g.fillStyle = 'rgba(16,10,6,0.45)'; g.beginPath(); g.ellipse(x0 + BW / 2 + 6, YB + 8, BW / 2 + 16, 11, 0, 0, TAU); g.fill();
      /* 盒底、後壁、側壁 */
      g.fillStyle = 'rgba(200,232,240,0.16)'; poly(g, [P(k, 0, 0, 0), P(k, BW, 0, 0), P(k, BW, 0, 1), P(k, 0, 0, 1)]); g.fill();
      g.fillStyle = 'rgba(190,226,236,0.07)'; poly(g, [P(k, 0, 0, 1), P(k, BW, 0, 1), P(k, BW, RIM, 1), P(k, 0, RIM, 1)]); g.fill();
      g.strokeStyle = 'rgba(214,240,248,0.42)'; g.lineWidth = 2; g.stroke();
      /* 黏土 */
      const q = clayPt(k);
      g.fillStyle = vg(g, Y(5) - DY, Y(5), [[0, '#c9a077'], [1, '#d9b48a']]); poly(g, q.t); g.fill();
      g.fillStyle = '#8a6242'; poly(g, q.s); g.fill();
      g.save(); poly(g, q.f); g.clip(); g.fillStyle = vg(g, Y(5), YB, [[0, '#bd9066'], [0.5, '#a57a53'], [1, '#7d5a3c']]); g.fillRect(x0, Y(5) - 2, 240, 150);
      for (let i = 0; i < 240; i++) { g.fillStyle = hash(i + 1) < 0.5 ? 'rgba(86,56,34,0.28)' : 'rgba(240,208,164,0.26)'; g.beginPath(); g.ellipse(x0 + hash(i + 300) * 214, Y(5) + hash(i + 600) * 140, 1 + hash(i) * 3, 0.8 + hash(i + 9) * 1.4, hash(i + 2) * 3, 0, TAU); g.fill(); }
      for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(80,52,32,0.22)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x0 + 14 + hash(i + 40) * 180, Y(5) + 16 + hash(i + 44) * 112, 14, 6, hash(i) * 2 - 1, 0.2, 2.6); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(248,222,184,0.75)'; g.lineWidth = 2; line(g, [q.f[3], q.f[2], q.f[1]]);
    });
  });
  /* 盒子前面的玻璃和尺（蓋在水上） */
  const front = layer(g => ['sea', 'land'].forEach(k => {
    const x0 = X0[k], top = Y(RIM);
    g.strokeStyle = 'rgba(214,240,248,0.5)'; g.lineWidth = 2; line(g, [P(k, 0, RIM, 0), P(k, 0, RIM, 1)]); line(g, [P(k, BW, RIM, 0), P(k, BW, RIM, 1)]);
    g.strokeStyle = 'rgba(226,246,252,0.88)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.rect(x0 - 2.5, top, BW + 5, YB + 2.5 - top); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.10)'; poly(g, [[x0 + 250, top + 4], [x0 + 286, top + 4], [x0 + 190, YB - 4], [x0 + 154, YB - 4]]); g.fill();
    /* 尺：0 對齊盒子內底 */
    const x = x0 + BW + 6;
    g.fillStyle = hg(g, x, x + RW, [[0, '#f3d88e'], [0.5, '#e9c56c'], [1, '#c99d48']]); W5.rr(g, x, top - 8, RW, YB - top + 14, 3); g.fill(); g.strokeStyle = '#7a5a24'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = '#3d2c12'; for (let mm = 0; mm <= 88; mm++) { const y = Y(mm / 10), n = mm % 10 === 0 ? 14 : mm % 5 === 0 ? 10 : 6; g.lineWidth = mm % 5 === 0 ? 1.5 : 0.7; line(g, [[x, y], [x + n, y]]); }
    g.fillStyle = '#3d2c12'; g.font = W5.font(22); g.textAlign = 'right'; g.textBaseline = 'middle'; for (let cm = 0; cm <= 8; cm += 2) g.fillText(cm, x + RW - 4, Y(cm) - (cm ? 0 : 6));
  }));

  /* ═══ 冰塊（cx 中心、yb 底、s 邊長、m 融化程度：角越來越圓） ═══ */
  function cube(c, cx, yb, s, m) {
    if (s < 3) return;
    const x = cx - s / 2, y = yb - s, d = s * 0.1, r = s * (0.07 + 0.2 * m);
    c.fillStyle = '#e3f5fc'; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineJoin = 'round'; poly(c, [[x + r * 0.5, y + r * 0.4], [x + d * 1.3 + r * 0.4, y - d], [x + s - d * 1.3 - r * 0.4, y - d], [x + s - r * 0.5, y + r * 0.4]]); c.fill(); c.stroke();
    const g = c.createLinearGradient(x, y, x + s, yb); g.addColorStop(0, '#e9f8ff'); g.addColorStop(0.45, '#b9e0f3'); g.addColorStop(1, '#8cc6e4');
    c.fillStyle = g; W5.rr(c, x, y, s, s, r); c.fill();
    c.save(); W5.rr(c, x, y, s, s, r); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.42)'; poly(c, [[x, y + s * 0.62], [x + s * 0.58, y], [x + s * 0.8, y], [x, y + s * 0.86]]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.4; line(c, [[x + s * 0.62, y + s * 0.9], [x + s * 0.7, y + s * 0.62], [x + s * 0.9, y + s * 0.5]]); line(c, [[x + s * 0.7, y + s * 0.62], [x + s * 0.56, y + s * 0.5]]);
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + s * (0.2 + 0.6 * hash(i + 3)), y + s * (0.3 + 0.6 * hash(i + 30)), s * (0.012 + 0.018 * hash(i)), 0, TAU); c.fill(); }
    c.restore(); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2; W5.rr(c, x, y, s, s, r); c.stroke();
  }
  const SX = [268, 356], GX = [47, 135], PLATE = 178;          /* 冰的位置（盒內 px）、盤子高度 */
  const sNow = L => S0 * Math.cbrt(Math.max(0, 1 - L.m));
  function cubeAt(L, k, i) {
    const s = sNow(L), p = clamp01(k === 'sea' ? L.pS : L.pL), from = { x: CX + (k === 'sea' ? -131 : 43) + i * 88, y: PLATE - 4 };
    const to = k === 'sea' ? { x: X0.sea + SX[i], y: Y(L.hS) + s * LI.RHO } : { x: X0.land + GX[i], y: Y(5) };
    /* 先升起、往旁邊移、再放下去 */
    const u = ease(clamp01((p - 0.12) / 0.5)), v = ease(clamp01((p - 0.5) / 0.5)), up = 22 * ease(p / 0.2);
    return { x: lerp(from.x, to.x, u), y: lerp(from.y - up, to.y, v), s, p };
  }
  function plate(c, L) {
    const e = ease((L.pL - 0.45) / 0.5); if (e >= 1) return; const y = PLATE - e * 260;
    c.fillStyle = 'rgba(214,238,246,0.34)'; W5.rr(c, CX - 186, y - 7, 372, 11, 5); c.fill(); c.strokeStyle = 'rgba(236,250,255,0.9)'; c.lineWidth = 2; c.stroke();
  }
  function lampHead(c, k) {
    if (k > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = vg(c, 74, YB, [[0, `rgba(255,214,138,${0.34 * k})`], [1, `rgba(255,196,110,${0.10 * k})`]]); poly(c, [[CX - 62, 74], [CX + 62, 74], [950, YB], [12, YB]]); c.fill(); W5.glow(c, CX, 80, 110, '#ffd68a', 0.55 * k); c.restore(); }
    c.fillStyle = hg(c, CX - 76, CX + 76, [[0, '#1f7f78'], [0.3, '#5fd0c0'], [0.55, '#2f9f94'], [1, '#125450']]);
    c.beginPath(); c.moveTo(CX - 76, 74); c.bezierCurveTo(CX - 70, 30, CX - 38, 16, CX - 18, 14); c.lineTo(CX + 18, 14); c.bezierCurveTo(CX + 38, 16, CX + 70, 30, CX + 76, 74); c.closePath(); c.fill();
    c.fillStyle = '#d5e2e2'; W5.rr(c, CX - 14, 5, 28, 12, 4); c.fill();
    c.fillStyle = '#0f4440'; c.beginPath(); c.ellipse(CX, 74, 76, 10, 0, 0, TAU); c.fill();
    c.fillStyle = k > 0.05 ? W5.mix('#d8ddd2', '#fff2b8', k) : '#c4cdc6'; c.beginPath(); c.ellipse(CX, 76, 34, 9, 0, 0, TAU); c.fill();
  }

  /* ═══ 一個盒子裡的水、冰、膠帶 ═══ */
  function box(c, k, h, t, L) {
    const x0 = X0[k], w = clayW(h), wl = Y(h), melt = L.m > 0.005 && L.m < 0.995;
    const cubes = [0, 1].map(i => cubeAt(L, k, i)), inBox = cubes[0].p > 0.5, show = L.m < 0.999 && cubes[0].p > 0;
    /* 水面（從上面稍微看得到） */
    const top = [P(k, w, h, 0), P(k, BW, h, 0), P(k, BW, h, 1), P(k, w, h, 1)];
    c.fillStyle = 'rgba(44,128,190,0.5)'; poly(c, [P(k, clayW(0), 0, 1), P(k, w, h, 1), P(k, BW, h, 1), P(k, BW, 0, 1)]); c.fill();
    c.fillStyle = vg(c, wl - DY, wl, [[0, '#9adcf2'], [1, '#5fb9e0']]); c.save(); c.globalAlpha *= 0.85; poly(c, top); c.fill(); c.restore();
    /* 融水流進來的波紋 */
    if (k === 'land' && melt) { c.save(); poly(c, top); c.clip(); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.strokeStyle = `rgba(240,252,255,${0.8 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x0 + w + 4, wl - 9, 6 + 70 * u, 2 + 11 * u, 0, 0, TAU); c.stroke(); } c.restore(); }
    if (k === 'sea' && L.pS > 0.9 && L.pS < 1) { const u = (L.pS - 0.9) * 10; c.save(); poly(c, top); c.clip(); c.strokeStyle = `rgba(240,252,255,${0.9 * (1 - u)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x0 + 312, wl - 8, 90 + 70 * u, 8 + 8 * u, 0, 0, TAU); c.stroke(); c.restore(); }
    /* 黏土頂面的融水：一層薄薄的水，沿斜面流下 */
    if (k === 'land' && melt) {
      const a = clamp01(Math.min(L.m, 1 - L.m) * 14), q = (x, z) => P(k, x, 5, z);
      c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(120,206,244,0.6)'; poly(c, [q(6, 0.05), q(clayW(5), 0.05), q(clayW(5), 0.6), q(16, 0.6)]); c.fill();
      c.strokeStyle = '#8fdcff'; c.lineWidth = 7; c.lineCap = 'round'; line(c, [q(clayW(5) - 5, 0.1), [x0 + w + 1, wl]]);
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.setLineDash([9, 11]); c.lineDashOffset = -t * 46; line(c, [q(8, 0.12), q(clayW(5) - 5, 0.12), [x0 + w + 1, wl]]); c.restore();
    }
    if (show && inBox) cubes.forEach(q => cube(c, q.x, q.y, q.s, L.m));
    /* 前面的水：蓋住冰在水面下的部分 */
    c.fillStyle = vg(c, wl, YB, [[0, 'rgba(56,150,214,0.52)'], [1, 'rgba(20,92,156,0.66)']]); poly(c, [[x0 + w, wl], [x0 + BW, wl], [x0 + BW, YB], [x0 + clayW(0), YB]]); c.fill();
    c.strokeStyle = '#e4f8ff'; c.lineWidth = 3; line(c, [[x0 + w, wl], [x0 + BW, wl]]);
    /* 冰在水面下占的空間（虛線框，一直留到融化完） */
    if (k === 'sea' && L.pS >= 1 && L.m < 0.999) { c.save(); c.setLineDash([8, 6]); c.strokeStyle = C.yellow; c.lineWidth = 2.5; SX.forEach(x => c.strokeRect(x0 + x - S0 / 2, Y(LI.H1), S0, S0 * LI.RHO)); c.restore(); }
  }
  function tape(c, k, a) {
    if (a <= 0) return; const x1 = X0[k] + BW + 5, w = 78 * a, y = Y(LI.H1);      /* 膠帶的上緣＝開始的水面 */
    c.fillStyle = RED; c.fillRect(x1 - w, y, w, 8); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x1 - w, y, w, 2);
  }

  /* ═══ 洗瓶：放在桌子前面；拿起來時彎管伸進右盒 ═══ */
  function bottle(c, t, L) {
    const e = ease((LI.BOT.x - L.bt.x) / 8), x = lerp(BX, 800, e), yb = lerp(533, 176, e) - Math.sin(Math.PI * e) * 24, h = 88, w = 62 - 7 * L.bt.sq, y = yb - h;
    if (e < 0.05) { c.fillStyle = 'rgba(16,10,6,0.45)'; c.beginPath(); c.ellipse(x + 4, yb, 40, 6, 0, 0, TAU); c.fill(); }
    const tip = lerp(y + 6, 236, ease((e - 0.6) / 0.4)), nx = lerp(x + 34, 898, e);
    const tube = [[x, y - 8], [x, y - 24], [nx, y - 24], [nx, tip]];
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#6f8b92'; c.lineWidth = 9; line(c, tube); c.strokeStyle = '#eaf6f6'; c.lineWidth = 5; line(c, tube); c.lineCap = 'butt';
    c.fillStyle = 'rgba(232,244,244,0.9)'; W5.rr(c, x - w / 2, y, w, h, 14); c.fill();
    c.save(); W5.rr(c, x - w / 2 + 3, y + 3, w - 6, h - 6, 11); c.clip(); c.fillStyle = vg(c, y, yb, [[0, '#8fd2ee'], [1, '#3f97cc']]); c.fillRect(x - 40, y + 24 + 14 * L.hL / LI.H1 - 12, 80, h); c.restore();
    c.fillStyle = hg(c, x - w / 2, x + w / 2, [[0, 'rgba(255,255,255,0.1)'], [0.2, 'rgba(255,255,255,0.6)'], [0.38, 'rgba(255,255,255,0.05)'], [1, 'rgba(20,60,80,0.3)']]); W5.rr(c, x - w / 2, y, w, h, 14); c.fill();
    c.strokeStyle = 'rgba(246,252,252,0.9)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = C.coral; W5.rr(c, x - 17, y - 13, 34, 17, 5); c.fill();
    if (L.pourB) { const wl = Y(L.hL); c.strokeStyle = '#8fdcff'; c.lineWidth = 6; line(c, [[nx, tip], [nx + 4, tip + 16], [nx + 4, wl]]); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.setLineDash([8, 12]); c.lineDashOffset = -t * 130; line(c, [[nx + 4, tip + 16], [nx + 4, wl]]); c.setLineDash([]);
      for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i / 2) % 1; c.strokeStyle = `rgba(245,253,255,${1 - u})`; c.lineWidth = 2; c.beginPath(); c.ellipse(nx - 6, wl - 4, 4 + 24 * u, 1 + 5 * u, 0, 0, TAU); c.stroke(); } }
  }

  /* ═══ 放大鏡 ═══ */
  function lens(c, k, a, tx, ty, paint) {
    if (a <= 0.01) return; const x = LX[k], an = Math.atan2(ty - LY, tx - x);
    c.save(); c.globalAlpha *= a; const g = 0.42;
    c.fillStyle = 'rgba(255,224,102,0.13)'; c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 2; poly(c, [[x + LR * Math.cos(an - g), LY + LR * Math.sin(an - g)], [tx, ty], [x + LR * Math.cos(an + g), LY + LR * Math.sin(an + g)]]); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, LY, LR, 0, TAU); c.fillStyle = '#10251e'; c.fill(); c.save(); c.clip(); paint(); c.restore();
    c.strokeStyle = '#7a5a24'; c.lineWidth = 11; c.beginPath(); c.arc(x, LY, LR, 0, TAU); c.stroke(); c.strokeStyle = '#f0d190'; c.lineWidth = 5; c.stroke();
    c.restore();
  }
  /* 量水位：水面、膠帶上緣、尺（1 mm＝15 px） */
  function readLens(c, k, h) {
    const x = LX[k], Q = 150, yv = v => LY + 34 - (v - LI.H1) * Q, wl = yv(h), rx = x + 14, y0 = LY - LR, W = LR * 2;
    c.fillStyle = vg(c, y0, LY + LR, [[0, '#25483c'], [1, '#17332a']]); c.fillRect(x - LR, y0, W, W);
    c.fillStyle = vg(c, wl, LY + LR, [[0, '#4fb2e4'], [1, '#2273b0']]); c.fillRect(x - LR, wl, W, W); c.fillStyle = '#e9faff'; c.fillRect(x - LR, wl - 2, W, 5);
    c.fillStyle = 'rgba(232,248,253,0.75)'; c.fillRect(rx - 14, y0, 14, W);
    c.fillStyle = hg(c, rx, x + LR, [[0, '#f6dc96'], [1, '#d9b058']]); c.fillRect(rx, y0, LR, W);
    c.strokeStyle = '#3d2c12'; for (let mm = 24; mm <= 46; mm++) { const y = yv(mm / 10), n = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 34 : 20; c.lineWidth = mm % 5 === 0 ? 4 : 2; line(c, [[rx, y], [rx + n, y]]); }
    c.fillStyle = '#3d2c12'; c.font = W5.font(32); c.textAlign = 'left'; c.textBaseline = 'middle'; [3, 4].forEach(v => c.fillText(v, rx + 54, yv(v)));
    c.fillStyle = RED; c.fillRect(x - LR, yv(LI.H1), LR + 10, 20); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x - LR, yv(LI.H1), LR + 10, 3);
    /* 讀數線：水面對到尺上哪一格 */
    c.strokeStyle = '#0f6fb0'; c.lineWidth = 4; line(c, [[rx - 4, wl], [rx + 50, wl]]);
    const d = yv(LI.H1) - wl; if (d > 20) { c.strokeStyle = C.yellow; c.lineWidth = 5; W5.arrow(c, x - 52, yv(LI.H1) - 2, x - 52, wl + 4, C.yellow, 6, 18); }
  }
  /* 海冰：冰融化掉多少，融化的水就補滿水面下多少空間（冰塊畫成等寬，比例才看得懂） */
  function whyLens(c, L, t) {
    const x = LX.sea, m = L.m, wl = LY - 46, S = 128, sub = S * LI.RHO, cap = S - sub, left = 1 - m, W = LR * 2;
    c.fillStyle = vg(c, LY - LR, wl, [[0, '#20443a'], [1, '#3b6a63']]); c.fillRect(x - LR, LY - LR, W, W);
    c.fillStyle = vg(c, wl, LY + LR, [[0, '#3f9fd6'], [1, '#1b629f']]); c.fillRect(x - LR, wl, W, W);
    const by = wl + sub * left;
    c.fillStyle = '#7ff0ea'; c.fillRect(x - S / 2, by, S, sub - sub * left);
    if (left > 0.01) { const g = c.createLinearGradient(x - S / 2, 0, x + S / 2, 0); g.addColorStop(0, '#eefaff'); g.addColorStop(0.6, '#bfe3f4'); g.addColorStop(1, '#98cde8'); c.fillStyle = g; c.fillRect(x - S / 2, wl - cap * left, S, S * left); c.fillStyle = 'rgba(44,130,196,0.30)'; c.fillRect(x - S / 2, wl, S, sub * left); }
    c.fillStyle = '#e9faff'; c.fillRect(x - LR, wl - 2, LR - S / 2 + (left > 0.01 ? 0 : S), 4); c.fillRect(x + S / 2, wl - 2, LR, 4);
    c.setLineDash([10, 7]); c.strokeStyle = C.yellow; c.lineWidth = 4; c.strokeRect(x - S / 2, wl, S, sub); c.setLineDash([]);
    const z = (s, y, col) => { c.font = W5.font(24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
    if (left > 0.3) z(L_('冰', 'Ice'), wl + sub * left / 2, '#14405e');
    if (m > 0.3) z(L_('融化的水', 'Meltwater'), by + (sub - sub * left) / 2, '#0c4a4c');
  }

  /* ═══ 結尾小圖：北極浮冰／南極、格陵蘭陸冰 ═══ */
  const card = k => layer(g => {
    const x = LX[k] - (k === 'sea' ? 140 : 122), y = 8, w = 248, h = 150; g.save(); W5.rr(g, x, y, w, h, 14); g.clip();
    g.fillStyle = vg(g, y, y + 80, [[0, '#4f93bd'], [1, '#d3ebf1']]); g.fillRect(x, y, w, h);
    const sea = y + 72, ice = (p, q) => { g.fillStyle = q; poly(g, p.map(([a, b]) => [x + a, y + b])); g.fill(); };
    if (k === 'sea') {
      g.fillStyle = vg(g, sea, y + h, [[0, '#2f93c8'], [1, '#124a7c']]); g.fillRect(x, sea, w, h);
      [[12, 74], [100, 62], [176, 60]].forEach(([a, b], i) => { ice([[a, 72], [a + b, 72], [a + b - 6, 104 + i * 5], [a + b * 0.6, 112 + i * 5], [a + 8, 102 + i * 4]], '#84c5e2'); ice([[a - 2, 73], [a + 5, 64], [a + b * 0.45, 61], [a + b - 4, 64], [a + b + 2, 73]], '#f8fdff'); ice([[a - 2, 73], [a + b + 2, 73], [a + b, 77], [a, 77]], '#cfeaf5'); });
      g.fillStyle = 'rgba(235,250,255,0.8)'; g.fillRect(x, sea, 12, 2); g.fillRect(x + 88, sea, 11, 2); g.fillRect(x + 164, sea, 10, 2); g.fillRect(x + 238, sea, 12, 2);
    } else {
      g.fillStyle = vg(g, sea + 24, y + h, [[0, '#2f93c8'], [1, '#124a7c']]); g.fillRect(x, sea + 24, w, h);
      ice([[0, 150], [0, 74], [60, 66], [120, 74], [165, 90], [190, 104], [214, 150]], '#8a6242'); ice([[0, 150], [0, 100], [70, 96], [150, 112], [196, 150]], '#6d4c33');
      ice([[0, 76], [0, 26], [40, 20], [92, 28], [134, 46], [162, 70], [172, 93], [150, 86], [120, 75], [60, 67]], '#eef9ff'); ice([[0, 76], [0, 56], [60, 50], [120, 60], [166, 82], [172, 93], [150, 86], [120, 75], [60, 67]], '#b4daec');
      g.strokeStyle = 'rgba(110,170,200,0.7)'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) line(g, [[x + 70 + i * 20, y + 34 + i * 7], [x + 62 + i * 21, y + 50 + i * 7]]);
      g.fillStyle = 'rgba(235,250,255,0.8)'; g.fillRect(x + 183, sea + 24, 70, 2);
      W5.arrow(g, x + 166, y + 78, x + 212, y + 108, '#7fe3ff', 6, 17);
    }
    g.restore(); g.strokeStyle = C.white; g.lineWidth = 3; W5.rr(g, x, y, w, h, 14); g.stroke();
  });
  const cards = { sea: card('sea'), land: card('land') };

  function draw(c, t, dt, L) {
    const n = L.cur && L.cur.n, st = (v, on) => clamp01(v + (on ? 2.5 : -2.5) * dt);
    L.why = st(L.why, n === 'melt'); L.loupe = st(L.loupe, n === 'read'); L.endK = L.seen.end ? st(L.endK || 0, L.loupe < 0.3) : 0;
    c.save(); base(c);
    ['sea', 'land'].forEach(k => box(c, k, k === 'sea' ? L.hS : L.hL, t, L));
    front(c); ['sea', 'land'].forEach(k => tape(c, k, L.tape));
    lampHead(c, L.lamp); plate(c, L);
    ['sea', 'land'].forEach(k => [0, 1].forEach(i => { const q = cubeAt(L, k, i); if (q.p <= 0.5) cube(c, q.x, q.y, q.s, 0); }));
    /* 盒中的名稱 */
    T(c, L_('黏土＝陸地', 'Clay = land'), X0.land + 100, Y(1.6), C.white, 26, 184); T(c, L_('黏土＝陸地', 'Clay = land'), X0.sea + 100, Y(1.6), C.white, 26, 184);
    T(c, L_('水＝海', 'Water = sea'), X0.land + 312, Y(1.6), C.white, 26, 190);
    fade(c, L.m >= 0.999 ? 1 : 1 - L.pS * 6, () => T(c, L_('水＝海', 'Water = sea'), X0.sea + 312, Y(1.6), C.white, 26, 190));
    const calm = L.m > 0 || L.lamp > 0 ? 1 - ease(L.lamp * 2) : 1;
    /* 加水：左盒水面的高度拉到右盒比 */
    if (L.pL >= 1 && L.tape < 1) fade(c, 1 - L.tape, () => { c.setLineDash([12, 9]); c.strokeStyle = C.yellow; c.lineWidth = 3; line(c, [[X0.sea + BW - 34, Y(LI.H1)], [X0.land + BW, Y(LI.H1)]]); });
    if (L.pS >= 1 && L.m === 0) fade(c, calm, () => { const y = 250; c.strokeStyle = C.yellow; c.lineWidth = 3; SX.forEach(x => { const X = X0.sea + x; line(c, [[X, y + 18], [X, Y(LI.H1) + 24]]); W5.ball(c, X, Y(LI.H1) + 26, 6, C.yellow); });
      const s = L_('冰約有九成在水面下', 'About 90% of the ice is under water'); const z = fit(c, s, 26, 376); W5.pill(c, s, Math.min(X0.sea + 312, 430 - W5.tw(c, s, z) / 2 - 14), y, C.yellow, z); });
    if (L.tape > 0 && L.m === 0) fade(c, L.tape * calm, () => { const s = L_('紅膠帶＝開始的水面', 'Red tape = starting level'); c.strokeStyle = '#ff9b90'; c.lineWidth = 3; line(c, [[870, 196], [870, Y(LI.H1)]]); W5.pill(c, s, 906, 176, '#ffb0a6', fit(c, s, 26, 240), 'right'); });
    /* 融化中 */
    lens(c, 'sea', L.why, X0.sea + SX[0], Y(LI.H1) + 6, () => whyLens(c, L, t));
    fade(c, L.why * 2 - 1, () => {
      const done = L.m > 0.75, a = done ? L_('融化的水|剛好補滿|冰占的空間', 'Meltwater|just fills|that space') : L_('虛線框＝|冰在水面下|占的空間', 'Dashed box:|space the ice|took up|under water');
      a.split('|').forEach((s, i) => T(c, s, 86, 84 + i * 34, done ? '#7ff0ea' : C.yellow, 27, 148));
      T(c, L_('⏩ 時間快轉', '⏩ Fast-forward'), 940, 28, C.yellow, 24, 300, 'right');
      const s = L_('融化的水流進海裡', 'Meltwater runs into the sea'); c.strokeStyle = '#8fdcff'; c.lineWidth = 3; line(c, [[772, 196], [690, 316]]); W5.pill(c, s, 906, 176, '#a5e6ff', fit(c, s, 26, 300), 'right');
    });
    /* 量水位 → 結尾 */
    ['sea', 'land'].forEach(k => {
      const h = k === 'sea' ? L.hS : L.hL, sea = k === 'sea', x = sea ? 82 : 584, col = sea ? '#7fdcff' : C.yellow;
      lens(c, k, L.loupe, X0[k] + BW + 8, Y(h), () => readLens(c, k, h));
      if (L.endK > 0) fade(c, L.endK, () => { cards[k](c); const s = sea ? L_('北極海：浮冰', 'Arctic Ocean: sea ice') : L_('南極、格陵蘭：陸冰', 'Antarctica, Greenland: land ice'); W5.pill(c, s, sea ? LX.sea - 16 : 770, 186, C.white, fit(c, s, 26, 300)); });
      fade(c, Math.max(L.loupe, L.endK), () => { const d = Math.round((h - LI.H1) * 10), v = h.toFixed(1) + ' cm';
        T(c, sea ? v : L_('約 ', '≈ ') + v, x, 104, col, 36, 156); T(c, d ? L_(`上升約 ${d} mm`, `up ≈ ${d} mm`) : L_('沒有上升', 'No rise'), x, 143, col, 28, 156); });
    });
    /* 桌面前方：盒名、洗瓶 */
    T(c, L_('左盒：海冰（冰浮在水上）', 'Left: sea ice (floating)'), 222, 497, C.white, 30, 412);
    T(c, L_('右盒：陸冰（冰在黏土上）', 'Right: land ice (on the clay)'), 738, 497, C.white, 30, 412);
    bottle(c, t, L); c.restore();
  }
  const cfg = LABS.li.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: CX - 194, y: 84, w: 388, h: 106 };   /* 盤子上的冰 */
  cfg.flow[1].zone = { x: BX - 44, y: 412, w: 92, h: 126 };    /* 洗瓶 */
  cfg.flow[3].zone = { x: CX - 86, y: 3, w: 172, h: 92 };      /* 檯燈 */
  cfg.flow[4].zone = { x: 434, y: 186, w: 48, h: 268 };        /* 左邊的尺 */
})();
