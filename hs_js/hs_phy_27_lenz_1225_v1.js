/* hs_phy_27：磁通量與冷次定律（五步；純函式）。
   磁鐵 N 在右、一路向右走。磁力線、磁通量、電流都出自同一個兩極模型：
   psi(dx, rho) ＝ 穿過「離磁鐵中心 dx、半徑 rho」圓面的向右淨磁通量（0..1）。
   正方向：磁通量向右為正；電流 I ＝ −dΦ/dt，負值＝線圈前半部向上、指針偏左。 */
(() => {
  'use strict';
  const {magnet, ring, galvo, w, d, b, y, g, r, TAU, clamp, ph, fade, fitText, line, dot, box, chip, wire, length, along, electron} = P27;
  const {arrow} = W5;
  const FLD = '#a9d8cc', IND = g, CU = '#e8a15a';
  const CX = 480, CZ = 212, R = 104, RX = 24, HP = 85, FAR = -330, NEAR = 150;   /* 線圈中心與半徑、磁鐵半長、起點與停格距離 */

  /* ── 物理 ── */
  const psi = (dx, rho, h = HP) => ((dx + h) / Math.hypot(dx + h, rho) - (dx - h) / Math.hypot(dx - h, rho)) / 2;
  const slope = (dx, rho = R, h = HP) => rho * rho * (Math.hypot(dx + h, rho) ** -3 - Math.hypot(dx - h, rho) ** -3) / 2;
  let SM = 0; for (let x = -300; x < 0; x++) SM = Math.max(SM, slope(x));
  /* 磁鐵在線圈右邊 off 處、相對速率 v 時的電流（−1..1） */
  const current = (off, v) => -slope(off) / SM * v;
  /* 起步加速後等速：位置 0..1 與速率 0..1 */
  const RAMP = 0.2;
  const run = q => (q < RAMP ? q * q / (2 * RAMP) : q - RAMP / 2) / (1 - RAMP / 2);
  const spd = q => q <= 0 ? 0 : Math.min(1, q / RAMP);

  /* ── 磁鐵的磁力線 ── psi＝k 的等值線，每條代表一樣多的磁通量；以磁鐵中心為原點、只存上半 */
  const KS = [0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86];
  const LINES = KS.map(k => {
    const top = HP * Math.sqrt(1 / (k * k) - 1), P = [];
    /* 由 N 極沿方位角掃出去，二分找 psi＝k */
    for (let i = 0; i <= 60; i++) {
      const a = Math.PI * i / 60, X = Math.cos(a), Z = Math.sin(a);
      if (i === 0 || i === 60) { P.push([i ? -HP : HP, 0]); continue; }
      let lo = 0, hi = 3000;
      for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; psi(m * X, m * Z) > k ? lo = m : hi = m; }
      P.push([lo * X, lo * Z]);
    }
    return {k, top, P};
  });
  function magLines(c, mx, al = 1) {
    const f = psi(mx - CX, R);
    c.save(); c.beginPath(); c.rect(0, 80, 960, 264); c.clip(); c.lineJoin = 'round';
    LINES.forEach(L => {
      const on = clamp((f - L.k) / 0.02 + 0.5);              /* 套住線圈＝淨穿過線圈 */
      [-1, 1].forEach(sg => {
        c.globalAlpha = al * (0.24 + 0.6 * on); c.strokeStyle = FLD; c.lineWidth = 2 + on;
        c.beginPath(); L.P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](mx + q[0], CZ + sg * q[1])); c.stroke();
        /* 磁力線出 N 入 S：外側最高點附近朝左 */
        if (L.top < 128 && L.top > 40) { c.fillStyle = FLD; const X = mx - 6, Z = CZ + sg * L.top; c.beginPath(); c.moveTo(X - 7, Z); c.lineTo(X + 7, Z - 7); c.lineTo(X + 7, Z + 7); c.fill(); }
      });
    });
    c.restore();
  }

  /* ── 線圈迴路 ── 電子路徑：左引線往上 → 後半往上 → 前半往下 → 右引線 → 檢流計（Φ 增加時就照這方向走） */
  const arc = (x, z, rz, rx, a0, a1, n = 24) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + rx * Math.cos(a), z + rz * Math.sin(a)]; });
  const EP = 0.16;
  const mk = (x, z, rz, rx, left, right) => {
    const back = arc(x, z, rz, rx, Math.PI / 2 + EP, Math.PI * 1.5), front = arc(x, z, rz, rx, -Math.PI / 2, Math.PI / 2 - EP);
    const A = [...left, back[0]], B = [front[front.length - 1], ...right];
    return {A, B, pts: [...left, ...back, ...front, ...right], l1: length(A), l2: length(A) + length(back)};
  };
  const GX = 480, GZ = 420;
  const MAIN = mk(CX, CZ, R, RX, [[GX - 48, GZ], [GX - 104, GZ], [GX - 104, 348], [CX - 8, 348]], [[CX + 8, 348], [GX + 104, 348], [GX + 104, GZ], [GX + 48, GZ]]);
  function electrons(c, C, travel, al, back, rad = 8, gap = 46) {
    const L = length(C.pts), n = Math.round(L / gap);
    fade(c, al, () => { for (let i = 0; i < n; i++) {
      const s = ((travel + i * L / n) % L + L) % L, isBack = s > C.l1 && s < C.l2;
      if (isBack !== back) continue;
      const q = along(C.pts, s / L); electron(c, q[0], q[1], rad);
    } });
  }
  const amt = I => clamp((Math.abs(I) - 0.03) * 5);        /* 沒有電流就不畫電子流 */
  const shut = (c, x, z, rz, wd = 9) => { c.fillStyle = W5.COL.bg; c.fillRect(x - wd / 2, z + rz - 9, wd, 22); };

  /* 主場景：先後半線圈，再磁鐵，再前半線圈 */
  function stage(c, mx, I) {
    const tr0 = 900 * psi(mx - CX, R);
    ring(c, CX, CZ, R, RX, 'back', CU); electrons(c, MAIN, tr0, amt(I), true);
    magLines(c, mx); magnet(c, mx, CZ, HP * 2, 52, true);
    ring(c, CX, CZ, R, RX, 'front', CU); shut(c, CX, CZ, R);
    wire(c, MAIN.A); wire(c, MAIN.B); electrons(c, MAIN, tr0, amt(I), false); galvo(c, GX, GZ, I * 0.8, 48);
  }
  /* 前半線圈旁的傳統電流箭頭；up＝向上 */
  function redArrow(c, up, al) {
    fade(c, al, () => {
      const P = arc(CX, CZ, R, RX + 17, up ? 0.8 : -0.8, up ? -0.8 : 0.8, 16), e = P[16], q = P[14];
      wire(c, P.slice(0, 16), r, 6); arrow(c, q[0], q[1], e[0], e[1], r, 6, 17);
      chip(c, tr('電流', 'Current'), 588, 122, r, 24, 110);
    });
  }
  function induced(c, left, al) {
    fade(c, al, () => {
      const s = left ? -1 : 1;
      [-66, 66].forEach(k => arrow(c, CX - s * 62, CZ + k, CX + s * 74, CZ + k, IND, 6, 17));
      chip(c, tr('感應磁場', 'Induced field'), CX - s * 158, CZ + 66, IND, 24, 180);
    });
  }
  function force(c, mx, s, al, cx) { fade(c, al, () => { arrow(c, mx + 45, CZ - 50, mx - 55, CZ - 50, y, 8, 21); chip(c, s, cx, CZ - 90, y, 24, 200); }); }
  const moving = (c, mx, al) => fade(c, al, () => { arrow(c, mx - 40, CZ + 46, mx + 40, CZ + 46, w, 4, 14); });

  /* 左下：磁通量；右下：結論 */
  function gauge(c, mx, word, col) {
    const f = psi(mx - CX, R) / psi(0, R);
    fitText(c, tr('穿過線圈的磁通量 Φ', 'Flux Φ through the coil'), 40, 384, 24, FLD, 310, 'left');
    box(c, 40, 406, 290, 26, d, '#13352e', 6, 2); if (f > 0.02) box(c, 43, 409, 284 * f, 20, null, FLD, 4);
    fitText(c, word, 40, 460, 26, col, 310, 'left');
  }
  const says = (c, a, al, s, al2, cols = [IND, y]) => { fade(c, al, () => fitText(c, a, 612, 396, 25, cols[0], 330, 'left')); fade(c, al2, () => fitText(c, s, 612, 446, 25, cols[1], 330, 'left')); };
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 54, 28, w, 880);
  function keys(c, field = true) {
    electron(c, 40, 514, 9); fitText(c, tr('電子', 'Electron'), 56, 515, 22, b, 100, 'left');
    arrow(c, 172, 514, 216, 514, r, 5, 14); fitText(c, tr('紅箭頭＝電流方向，與電子相反', 'Red = current, opposite to electrons'), 228, 515, 22, r, 400, 'left');
    if (field) { line(c, 690, 514, 730, 514, FLD, 3); fitText(c, tr('磁鐵的磁力線', "Magnet's field lines"), 742, 515, 22, FLD, 210, 'left'); }
  }
  const paused = (c, al) => fade(c, al, () => chip(c, tr('移動中定格', 'Freeze-frame'), 858, 312, w, 22, 150));

  /* 1. 磁通量：線圈在均勻磁場中轉動，數穿過的磁力線 */
  function s1(c, p) {
    title(c, '磁通量 Φ：穿過線圈的磁力線有多少', 'Magnetic flux Φ: how much field passes through the coil');
    const x0 = 290, z0 = 232, rad = 116, th = (ph(p, 0.14, 0.38) * 60 + ph(p, 0.54, 0.76) * 30) * Math.PI / 180;
    const co = Math.cos(th), si = Math.sin(th);
    /* 線圈繞「進出紙面」的軸轉；法線往下轉；靠近我們的一半往右下偏 */
    const half = (front) => {
      c.save(); c.strokeStyle = front ? CU : W5.mix(CU, W5.COL.bg, 0.45); c.lineWidth = 8; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40 * (front ? 1 : -1), C = Math.cos(a), S = Math.sin(a); c[i ? 'lineTo' : 'moveTo'](x0 + rad * (si * C + 0.27 * S), z0 + rad * (-co * C + 0.15 * S)); }
      c.stroke(); c.restore();
    };
    half(false);
    for (let i = 0; i < 8; i++) {
      const k = -112 + 32 * i, on = clamp((rad * co - Math.abs(k)) / 5 + 0.5);
      c.save(); c.globalAlpha = 0.28 + 0.72 * on; arrow(c, 60, z0 + k, 540, z0 + k, FLD, 2 + 1.5 * on, 13); c.restore();
      if (on > 0.5) dot(c, x0 - k * si / Math.max(co, 0.01), z0 + k, y, 6);
    }
    half(true);
    fitText(c, tr('磁場 B', 'Field B'), 548, z0 + 146, 24, FLD, 110, 'right');
    /* 法線與夾角 */
    const nl = 112, nx = x0 + nl * co, nz = z0 + nl * si;
    c.save(); c.strokeStyle = y; c.lineWidth = 3; if (th > 0.05) { c.beginPath(); c.arc(x0, z0, 58, 0, th); c.stroke(); } c.restore();
    arrow(c, x0, z0, nx, nz, w, 5, 16);
    if (th > 0.4) chip(c, 'θ', x0 + 88 * Math.cos(th / 2), z0 + 88 * Math.sin(th / 2), y, 24);
    chip(c, tr('線圈面的法線', 'Normal to coil'), nx + 102, nz, w, 22, 170);
    /* 右側對照：轉到哪、數到幾條 */
    const row = (z, a, n, f, al) => fade(c, al, () => {
      box(c, 612, z - 32, 316, 64, d, 'rgba(11,26,21,0.6)', 10, 2);
      fitText(c, a, 625, z, 24, y, 90, 'left'); fitText(c, n, 757, z, 24, FLD, 100); fitText(c, f, 869, z, 24, w, 106);
    });
    const L = n => tr('穿過 ' + n + ' 條', n + ' lines');
    row(138, 'θ＝0°', L(8), 'Φ＝BA', ph(p, 0.03, 0.1));
    row(226, 'θ＝60°', L(4), 'Φ＝½BA', ph(p, 0.38, 0.45));
    row(314, 'θ＝90°', L(0), 'Φ＝0', ph(p, 0.76, 0.83));
    fitText(c, 'Φ＝BA cosθ', 480, 428, 40, w, 500);
    fitText(c, tr('B：磁場　A：線圈面積　θ：磁場與線圈面「法線」的夾角', 'B: field   A: coil area   θ: angle between field and the normal'), 480, 486, 24, d, 880);
  }

  /* 2. 靠近 */
  function s2(c, p) {
    title(c, '磁鐵靠近：向右的磁通量增加，線圈就產生向左的磁場', 'Magnet approaches: rightward flux grows, coil pushes back');
    const q = clamp((p - 0.04) / 0.74), off = FAR + (FAR * -1 - NEAR) * run(q), mx = CX + off, I = current(off, spd(q));
    stage(c, mx, I); moving(c, mx, 1);
    induced(c, true, ph(p, 0.3, 0.4)); redArrow(c, true, ph(p, 0.45, 0.55)); force(c, mx, tr('磁鐵受力向左', 'Force'), ph(p, 0.62, 0.72), mx - 26);
    gauge(c, mx, tr('向右的 Φ 增加中', 'Rightward Φ is increasing'), w);
    says(c, tr('感應磁場向左，抵抗增加', 'Induced field points left'), ph(p, 0.32, 0.42), tr('線圈把磁鐵往左推開', 'Coil pushes magnet left'), ph(p, 0.64, 0.74));
    keys(c); paused(c, ph(p, 0.78, 0.82));
  }

  /* 3. 停在正中央 */
  function s3(c, p) {
    title(c, '停在正中央：磁通量最大，指針卻回到零', 'Stopped at the centre: most flux, yet the needle reads zero');
    const q = clamp((p - 0.04) / 0.46), off = -NEAR * run(1 - q) , mx = CX + off, I = p < 0.04 ? current(-NEAR, 1) * 1 : current(off, spd(1 - q)), still = ph(p, 0.52, 0.6);
    stage(c, mx, I); moving(c, mx, 1 - ph(p, 0.44, 0.5));
    gauge(c, mx, still > 0.5 ? tr('Φ 最大，但不再改變', 'Φ is largest, but steady') : tr('向右的 Φ 增加中', 'Rightward Φ is increasing'), still > 0.5 ? y : w);
    says(c, tr('磁通量沒有變化', 'Flux is not changing'), still, tr('就沒有感應電流', 'so no induced current'), ph(p, 0.62, 0.7), [w, y]);
    fade(c, still, () => { c.save(); c.strokeStyle = y; c.lineWidth = 4; c.beginPath(); c.arc(GX, GZ, 57, 0, TAU); c.stroke(); c.restore(); });
    keys(c);
  }

  /* 4. 穿出離開 */
  function s4(c, p) {
    title(c, '磁鐵離開：向右的磁通量減少，線圈就產生向右的磁場', 'Magnet leaves: rightward flux drops, coil tries to keep it');
    const q = clamp((p - 0.06) / 0.72), off = NEAR * run(q), mx = CX + off, I = current(off, spd(q));
    stage(c, mx, I); moving(c, mx, ph(p, 0.04, 0.1));
    induced(c, false, ph(p, 0.36, 0.46)); redArrow(c, false, ph(p, 0.68, 0.74)); force(c, mx, tr('磁鐵受力向左', 'Force'), ph(p, 0.74, 0.8), mx + 98);
    gauge(c, mx, p < 0.08 ? tr('Φ 最大', 'Φ is largest') : tr('向右的 Φ 減少中', 'Rightward Φ is decreasing'), w);
    says(c, tr('感應磁場向右，補回減少', 'Induced field points right'), ph(p, 0.38, 0.48), tr('線圈把磁鐵往左拉住', 'Coil pulls magnet left'), ph(p, 0.74, 0.8));
    keys(c); paused(c, ph(p, 0.78, 0.82));
  }

  /* 5. 兩張圖：等速穿過時，圖的橫軸正好對齊上方磁鐵中心的位置 */
  const K = 0.58, Z5 = 142, R5 = R * K, H5 = HP * K, X5 = 160, X6 = 800, GX5 = 896, GZ5 = 226;
  const MINI = mk(CX, Z5, R5, RX * K, [[GX5 - 30, 236], [CX - 6, 236]], [[CX + 6, 216], [GX5 - 30, 216]]);
  function s5(c, p) {
    title(c, '等速穿過線圈：看 Φ 的斜率，就知道電流', 'Steady pass through the coil: the slope of Φ gives the current');
    const mx = X5 + (X6 - X5) * clamp((p - 0.05) / 0.7), go = p > 0.05 && p < 0.75;
    const F = X => psi(X - CX, R5, H5) / psi(0, R5, H5), J = X => -slope((X - CX) / K) / SM, I = J(mx), al = go ? amt(I) : 0;
    ring(c, CX, Z5, R5, RX * K, 'back', CU, 6); electrons(c, MINI, 420 * F(mx), al, true, 6, 34);
    magnet(c, mx, Z5, H5 * 2, 36, true);
    ring(c, CX, Z5, R5, RX * K, 'front', CU, 6); shut(c, CX, Z5, R5, 7);
    wire(c, MINI.A, '#c9d6d0', 4); wire(c, MINI.B, '#c9d6d0', 4); electrons(c, MINI, 420 * F(mx), al, false, 6, 34);
    galvo(c, GX5, GZ5, I * 0.8, 36);
    const zP = 352, hP = 78, zI = 436, hI = 50;
    line(c, CX, 262, CX, 494, d, 2, true);
    if (mx < X6 - 1) { line(c, mx, Z5 + 24, mx, 494, 'rgba(255,217,90,0.45)', 2, true); }
    [[zP, 'Φ', FLD, 266, zP], [zI, 'I', r, zI - 58, zI + 58]].forEach(([z, s, col, t, e]) => {
      line(c, X5 - 20, e, X5 - 20, t, d, 2.5); arrow(c, X5 - 20, z, X6 + 40, z, d, 2.5, 12);
      fitText(c, s, X5 - 46, (t + e) / 2 , 30, col, 40); fitText(c, 't', X6 + 58, z, 26, d, 30);
    });
    const curve = (fn, z, h, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 4.5; c.lineJoin = 'round'; c.beginPath(); for (let X = X5; X <= mx; X += 2) c[X === X5 ? 'moveTo' : 'lineTo'](X, z - h * fn(X)); c.stroke(); c.restore(); dot(c, mx, z - h * fn(mx), y, 7); };
    curve(F, zP, hP, FLD); curve(J, zI, hI, r);
    const at = X => clamp((mx - X) / 25);
    fade(c, at(400), () => { fitText(c, tr('Φ 上升', 'Φ rising'), 330, 300, 24, FLD, 140); fitText(c, tr('I 為負：指針偏左', 'I < 0: needle left'), 366, 410, 22, r, 210, 'right'); });
    fade(c, at(CX), () => { dot(c, CX, zP - hP, y, 7); dot(c, CX, zI, y, 7); });
    fade(c, at(565), () => { fitText(c, tr('Φ 下降', 'Φ falling'), 630, 300, 24, FLD, 140); fitText(c, tr('I 為正：指針偏右', 'I > 0: needle right'), 598, 462, 22, r, 220, 'left'); });
    fade(c, ph(p, 0.76, 0.83), () => fitText(c, tr('正中央：Φ 最大、斜率是 0，所以 I＝0', 'At the centre: Φ is largest, its slope is 0, so I = 0'), 480, 517, 25, y, 880));
  }

  W5.register('lenz', {canvas: 'cvs-lenz', steps: [9, 9, 8, 9, 9], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
