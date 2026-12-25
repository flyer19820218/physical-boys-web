/* hs_phy_27：導體棒在磁場中運動（五步；純函式）。
   步驟 1～3 俯視水平軌道、磁場穿入紙面；步驟 4～5 斜軌、磁場垂直斜面向外。
   方向：俯視圖棒往右 → 棒中電流向上、電子向下、磁力向左。斜軌下滑 → 電流由遠端流向近端、磁力沿斜面向上；上滑時兩者都反過來。
   電流和速度成正比，所以電子走的距離由棒的位移決定（drift），棒停電子就停、棒反向電子就反向。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, clamp, ph, fade, font, fitText, line, dot, box, chip, wire, length, along, electron, resistor, odot} = P27;
  const {arrow} = W5;
  const BC = '#86d9c2', ROD = '#d9b27c';                        /* 磁場、金屬棒 */
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 56, 28, w, 880);
  const say = (c, zh, en, col = w, a = 1) => fade(c, a, () => fitText(c, tr(zh, en), 480, 462, 28, col, 900));
  const at = (u, t, k = 0.4) => clamp((u - t) / k);
  const poly = (c, pts, fill) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); };
  /* 長度小於 6px 就不畫（v＝0 時箭頭真的消失） */
  const vec = (c, x, z, dx, dz, col, lw = 6) => { const l = Math.hypot(dx, dz); if (l > 6) arrow(c, x, z, x + dx, z + dz, col, lw, Math.min(18, l * 0.7)); };

  function keys(c, cur) {
    electron(c, 40, 514, 9); fitText(c, tr('電子', 'Electrons'), 58, 515, 22, b, 140, 'left');
    if (cur) { arrow(c, 236, 514, 282, 514, r, 5, 15); fitText(c, tr('紅箭頭＝電流方向，與電子相反', 'Red arrow = current, opposite to electrons'), 296, 515, 22, r, 560, 'left'); }
  }
  /* 迴路長度會變：電子數固定、間距跟著伸縮；frac 是已走的比例 */
  function loop(c, pts, frac, n, rad = 7) {
    for (let i = 0; i < n; i++) { const q = along(pts, (((frac + i / n) % 1) + 1) % 1); electron(c, q[0], q[1], rad); }
  }
  /* 棒由 a 移到 z（迴路長 La → Lz）時電子走過的比例：∫ k dx / L */
  const drift = (La, Lz, k = 2) => k / 2 * Math.log(Lz / La);

  /* ── 俯視圖 ── */
  const XL = 130, XR = 850, ZT = 150, ZB = 370, X0 = 365;
  function bar(c, x, zt, zb, lw = 14) { line(c, x, zt - 9, x, zb + 9, '#7d6340', lw + 4); line(c, x, zt - 9, x, zb + 9, ROD, lw - 2); line(c, x - 3, zt - 6, x - 3, zb + 6, '#f7e3c0', 2.5); }
  const path = (x, xl, zt, zb) => [[xl, zb], [xl, zt], [x, zt], [x, zb], [xl, zb]];   /* 電子順時針：R 向上 → 上軌向右 → 棒向下 → 下軌向左 */
  function rails(c, xl, xr, zt, zb) { wire(c, [[xr, zt], [xl, zt], [xl, zb], [xr, zb]], '#c9d6d0', 6); }
  function top(c, x, swept) {
    c.fillStyle = 'rgba(134,217,194,0.10)'; c.fillRect(XL, ZT, Math.min(x, swept ? X0 : x) - XL, ZB - ZT);
    if (swept && x > X0) { c.fillStyle = 'rgba(255,224,102,0.24)'; c.fillRect(X0, ZT, x - X0, ZB - ZT); }
    for (let X = 190; X < XR; X += 70) [187, 260, 333].forEach(Z => odot(c, X, Z, X < x ? BC : 'rgba(134,217,194,0.32)', 10, true));
    rails(c, XL, XR, ZT, ZB);
    resistor(c, XL, 260, '', 52, 0, true); fitText(c, 'R', XL - 40, 260, 28, w, 50);
    loop(c, path(x, XL, ZT, ZB), drift(2 * (X0 - XL + ZB - ZT), 2 * (x - XL + ZB - ZT)), 14);
    bar(c, x, ZT, ZB);
  }
  const zoneB = c => { odot(c, 716, 112, BC, 11, true); fitText(c, tr('磁場穿入紙面', 'B into page'), 736, 113, 22, BC, 200, 'left'); };
  function dimH(c, x, X, z, s, col) { line(c, x, z - 9, x, z + 9, col, 2.5); line(c, X, z - 9, X, z + 9, col, 2.5); line(c, x, z, X, z, col, 2.5); fitText(c, s, (x + X) / 2, z + 21, 24, col, 200); }

  /* 1. 多掃過的面積 → 磁通量增加 → 電壓 */
  function s1(c, p, u) {
    title(c, '棒往右移，迴路圍住的磁場越來越多', 'As the rod moves right, the loop encloses more field');
    const x = X0 + 62 * clamp(u - 0.5, 0, 5.2);
    top(c, x, true); zoneB(c);
    c.save(); c.setLineDash([8, 8]); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, ZT + 6); c.lineTo(X0, ZB - 6); c.stroke(); c.restore();
    vec(c, x + 12, 223, 78, 0, w); fitText(c, 'v', x + 106, 223, 28, w, 40);
    line(c, 886, ZT, 886, ZB, w, 2.5); line(c, 877, ZT, 895, ZT, w, 2.5); line(c, 877, ZB, 895, ZB, w, 2.5); fitText(c, 'L', 912, 260, 28, w, 40);
    if (x > X0 + 70) { dimH(c, X0, x, 392, 'vΔt', y); }
    fade(c, at(u, 2.6), () => chip(c, tr('多出的面積 LvΔt', 'New area LvΔt'), (X0 + x) / 2, 297, y, 24, 200));
    fade(c, at(u, 3.8), () => { chip(c, tr('磁通量增加 ΔΦ ＝ BLvΔt', 'Flux gain ΔΦ = BLvΔt'), 330, 462, BC, 26, 400); });
    fade(c, at(u, 5.0), () => { arrow(c, 530, 462, 578, 462, w, 4, 14); chip(c, tr('電壓 ε ＝ ΔΦ/Δt ＝ BLv', 'emf ε = ΔΦ/Δt = BLv'), 758, 462, y, 26, 320); });
    keys(c);
  }

  /* 2. 給一個初速後放手：磁力和運動方向相反，棒慢下來 */
  function s2(c, p, u) {
    title(c, '推一下就放手：感應電流受磁力，方向和運動相反', 'Push and let go: the force on the current opposes the motion');
    const T = 7, t = clamp(u - 0.3, 0, 6.9), e = Math.exp(-t / T), x = 240 + 88 * T * (1 - e);
    top(c, x, false); zoneB(c);
    vec(c, x + 12, 223, 110 * e, 0, w); fitText(c, 'v', x + 12 + 110 * e + 18, 223, 28, w, 40);
    fade(c, at(u, 1.2), () => {
      arrow(c, x + 28, 354, x + 28, 250, r, 6, 17); chip(c, 'I', x + 58, 297, r, 26, 40);
      const m = (XL + x) / 2; arrow(c, m + 32, 126, m - 32, 126, r, 5, 15); arrow(c, m - 32, 394, m + 32, 394, r, 5, 15); arrow(c, XL + 34, 226, XL + 34, 294, r, 5, 15);
    });
    fade(c, at(u, 2.6), () => { vec(c, x - 12, 297, -130 * e, 0, y, 8); chip(c, tr('磁力 F', 'Force F'), x - 12 - 130 * e - 72, 297, y, 24, 120); });
    fade(c, at(u, 3.8), () => chip(c, tr('電流 I ＝ BLv/R', 'Current I = BLv/R'), 270, 462, r, 26, 340));
    fade(c, at(u, 5.0), () => { arrow(c, 414, 462, 462, 462, w, 4, 14); chip(c, tr('磁力 F ＝ ILB ＝ B²L²v/R', 'Force F = ILB = B²L²v/R'), 676, 462, y, 26, 390); });
    keys(c, true);
  }

  /* 3. 三條相同的軌道：v＝0、v、2v */
  function s3(c, p, u) {
    title(c, '外力拉著棒等速走：速度加倍，磁力也加倍', 'Pulled at steady speed: double the speed, double the force');
    const t = clamp(u - 0.6, 0, 5.2), xl = 170, xr = 750, hh = 80;
    fitText(c, tr('ε、I、F', 'ε, I, F'), 860, 104, 26, y, 160);
    [0, 1, 2].forEach(k => {
      const zt = 126 + k * 104, zb = zt + hh, z = zt + hh / 2, x = 270 + 36 * k * t;
      c.fillStyle = 'rgba(134,217,194,0.10)'; c.fillRect(xl, zt, x - xl, hh);
      for (let X = 200; X < xr; X += 50) odot(c, X, zt + 21, X < x ? BC : 'rgba(134,217,194,0.32)', 8, true);
      rails(c, xl, xr, zt, zb); resistor(c, xl, z, '', 30, 0, true);
      loop(c, path(x, xl, zt, zb), drift(2 * (100 + hh), 2 * (x - xl + hh)), 9, 6);
      bar(c, x, zt, zb, 11);
      fitText(c, ['v ＝ 0', 'v', '2v'][k], 78, z, 30, w, 110);
      vec(c, x + 10, z + 14, 50 * k, 0, w); vec(c, x - 10, z + 14, -55 * k, 0, y, 7);
      if (k) fitText(c, 'F', x - 10 - 55 * k - 16, z + 14, 24, y, 30);
      fade(c, at(u, 2.2 + k), () => chip(c, [tr('都是 0', 'All 0'), tr('各 1 倍', '1× each'), tr('各 2 倍', '2× each')][k], 860, z, [d, w, y][k], 26, 130));
    });
    fade(c, at(u, 5.2), () => fitText(c, tr('v 加倍 → ε 加倍 → I 加倍 → 磁力 F 加倍', 'v doubles → ε doubles → I doubles → force F doubles'), 480, 462, 28, y, 900));
    keys(c); arrow(c, 266, 514, 312, 514, w, 5, 15); fitText(c, tr('速度', 'Velocity'), 326, 515, 22, w, 120, 'left'); arrow(c, 482, 514, 436, 514, y, 5, 15); fitText(c, tr('磁力', 'Magnetic force'), 496, 515, 22, y, 200, 'left');
  }

  /* ── 斜軌（斜視）── q：沿斜面往下的距離；S 斜面向下、N 垂直斜面向外、D 由近端軌道到遠端軌道 */
  const A = 24 * Math.PI / 180, S = [Math.cos(A), Math.sin(A)], N = [Math.sin(A), -Math.cos(A)], D = [95, -35], O = [60, 215], QL = 500, BASE = 430;
  const pt = (q, k = 0, n = 0) => [O[0] + S[0] * q + D[0] * k + N[0] * n, O[1] + S[1] * q + D[1] * k + N[1] * n];
  const TAU0 = 1.05, P = 78, F0 = 80;                               /* 時間常數（秒）、終端速度×時間常數（px）、mg sinθ 箭頭長 */
  /* v：沿斜面向下為正，以終端速度為 1；磁力＝−v×F0 */
  function ramp(c, q, q0, v) {
    const vx = O[0] + (BASE - O[1]) / Math.tan(A), a0 = pt(0), a1 = pt(QL), e = [vx, BASE];
    poly(c, [a0, e, [O[0], BASE]], '#1b3f35'); poly(c, [a0, pt(0, 1), [e[0] + D[0], e[1] + D[1]], e], '#28574a');
    line(c, O[0], BASE, vx, BASE, d, 2.5);
    c.save(); c.strokeStyle = w; c.lineWidth = 2.5; c.beginPath(); c.arc(vx, BASE, 78, Math.PI, Math.PI + A); c.stroke(); c.restore(); fitText(c, 'θ', vx - 98, BASE - 19, 26, w, 40);
    [90, 215, 340, 465].forEach((k, i) => { const s = pt(k, 0.5), f = pt(k, 0.5, 84); dot(c, s[0], s[1], BC, 4); arrow(c, s[0], s[1], f[0], f[1], BC, 3, 13); if (!i) fitText(c, tr('磁場 B', 'Field B'), f[0] + 14, f[1] - 18, 24, BC, 130); });
    const n0 = pt(0), f0 = pt(0, 1), n1 = pt(q), f1 = pt(q, 1);
    wire(c, [pt(QL, 1), f0, n0, a1], '#c9d6d0', 6);
    c.save(); c.translate((n0[0] + f0[0]) / 2, (n0[1] + f0[1]) / 2); c.rotate(Math.atan2(D[1], D[0])); resistor(c, 0, 0, '', 38); c.restore();
    fitText(c, 'R', 88, 164, 28, w, 40);
    /* 下滑時電子：近端軌道向下 → 棒由近到遠 → 遠端軌道向上 → R */
    const L = k => 2 * k + 2 * Math.hypot(D[0], D[1]);
    loop(c, [n0, n1, f1, f0, n0], drift(L(q0), L(q)), 11);
    const r0 = pt(q, -0.1, 7), r1 = pt(q, 1.1, 7);
    line(c, r0[0], r0[1], r1[0], r1[1], '#7d6340', 18); line(c, r0[0], r0[1], r1[0], r1[1], ROD, 13); line(c, r0[0] + 2, r0[1] - 4, r1[0], r1[1] - 4, '#f7e3c0', 2.5); dot(c, r0[0], r0[1], '#f0cf9c', 7);
    /* 力：重力分力（綠）固定，磁力（黃）隨 v */
    const G = pt(q, 0.2, 7), M = pt(q, 0.72, 7), V = pt(q, 1.32, 7);
    vec(c, G[0], G[1], S[0] * F0, S[1] * F0, g, 7); vec(c, M[0], M[1], -S[0] * F0 * v, -S[1] * F0 * v, y, 7);
    vec(c, V[0], V[1], S[0] * 60 * v, S[1] * 60 * v, w, 5);
    if (Math.abs(v) > 0.15) { const k = 30 * v; fitText(c, 'v', V[0] + S[0] * k + N[0] * 22, V[1] + S[1] * k + N[1] * 22, 28, w, 30); }
    /* 棒中電流：下滑時由遠端到近端，上滑時相反；畫在不會和力箭頭交叉的那一側 */
    if (Math.abs(v) > 0.08) { const h = v > 0 ? 24 : -24, i0 = pt(q + h, v > 0 ? 1.1 : 0.15, 7), i1 = pt(q + h, v > 0 ? 0.42 : 0.95, 7); fade(c, clamp(Math.abs(v) * 3), () => arrow(c, i0[0], i0[1], i1[0], i1[1], r, 5, 15)); }
    line(c, 78, 372, 108, 372, g, 7); fitText(c, tr('重力分力 mg sinθ', 'mg sinθ (gravity)'), 122, 373, 24, g, 230, 'left');
    line(c, 78, 406, 108, 406, y, 7); fitText(c, tr('磁力', 'Magnetic force'), 122, 407, 24, y, 230, 'left');
  }
  const GX = 650, GW = 270, TM = 5.72;                               /* 圖的橫軸：TM 個時間常數 */
  const gx = t => GX + GW * t / TM;
  function curve(c, f, t, gz, col) { c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 90; i++) { const k = t * i / 90; i ? c.lineTo(gx(k), gz(f(k))) : c.moveTo(gx(k), gz(f(k))); } c.stroke(); c.restore(); dot(c, gx(t), gz(f(t)), col, 8); }

  /* 4. 由靜止下滑：v ＝ 1 − e^(−t) */
  function s4(c, p, u) {
    title(c, '越滑越快，磁力越大，直到和重力分力一樣大', 'Faster means more magnetic force, until it matches gravity’s pull');
    const t = clamp((u - 0.5) / TAU0, 0, TM), f = k => 1 - Math.exp(-k), v = f(t), q = 60 + P * (t - v), gz = k => 366 - 190 * k;
    ramp(c, q, 60, v);
    arrow(c, GX, 366, GX, 112, w, 3, 13); arrow(c, GX, 366, GX + GW + 18, 366, w, 3, 13); fitText(c, 'v', GX - 20, 122, 28, w, 30); fitText(c, 't', GX + GW + 14, 390, 28, w, 30);
    line(c, GX, gz(1), GX + GW, gz(1), y, 2.5, true); fitText(c, tr('終端速度', 'Terminal speed'), GX + GW, gz(1) - 20, 24, y, 180, 'right');
    const k = Math.min(t, 1.2); line(c, gx(0), gz(0), gx(k), gz(k), g, 3, true);
    fitText(c, tr('綠虛線：沒有磁場', 'Dashed: no field'), GX + GW - 6, 330, 22, g, 210, 'right');
    curve(c, f, t, gz, w);
    say(c, 'v 變大 → 電流變大 → 磁力變大，加速度變小', 'v grows → current grows → force grows, acceleration shrinks', w, at(u, 1) * (1 - at(u, 4.6, 0.3)));
    say(c, '合力 ＝ 0，等速下滑：終端速度 ＝ mgR sinθ ／ (B²L²)', 'Net force = 0, steady speed: terminal speed = mgR sinθ / (B²L²)', y, at(u, 5.0));
    keys(c, true);
  }

  /* 5. 衝上再滑下：向上為正時 v ＝ (v0＋1)e^(−t) − 1，同一條式子一路用到底，最高點斜率自然連續 */
  const V0 = 2, TOP = Math.log(1 + V0), HOLD = 1.5;
  function s5(c, p, u) {
    title(c, '衝上去再滑下來：磁力永遠和運動方向相反', 'Up and back down: the magnetic force always opposes the motion');
    const uTop = 0.4 + TOP * TAU0, t = clamp((u <= uTop ? u - 0.4 : Math.max(uTop, u - HOLD) - 0.4) / TAU0, 0, TM);
    const f = k => (V0 + 1) * Math.exp(-k) - 1, up = f(t), x = (V0 + 1) * (1 - Math.exp(-t)) - t, gz = k => 276 - 78 * k;
    const still = u >= uTop && u <= uTop + HOLD;
    ramp(c, 190 - P * x, 190, still ? 0 : -up);
    c.fillStyle = 'rgba(134,217,194,0.13)'; c.fillRect(GX, 112, gx(TOP) - GX, 262);
    arrow(c, GX, 374, GX, 98, w, 3, 13); arrow(c, GX, gz(0), GX + GW + 18, gz(0), w, 3, 13); fitText(c, 'v', GX - 20, 106, 28, w, 30); fitText(c, 't', GX + GW + 14, gz(0) - 22, 28, w, 30); fitText(c, '0', GX - 18, gz(0), 24, w, 30);
    fitText(c, tr('向上為正', 'Up is +'), GX + GW, 122, 22, d, 170, 'right');
    line(c, GX, gz(-1), GX + GW, gz(-1), y, 2.5, true); fitText(c, tr('終端速度（向下）', 'Terminal (down)'), GX + GW + 8, gz(-1) + 21, 22, y, 240, 'right');
    fitText(c, tr('上滑', 'Up'), (GX + gx(TOP)) / 2, 412, 22, w, 60); fitText(c, tr('下滑', 'Down'), (gx(TOP) + GX + GW) / 2, 412, 22, w, 80);
    if (u >= uTop) { fade(c, at(u, uTop), () => { const k = 0.85; line(c, gx(TOP - k), gz(k), gx(TOP + k), gz(-k), g, 3, true); }); }
    curve(c, f, t, gz, w);
    fade(c, at(u, uTop), () => { dot(c, gx(TOP), gz(0), g, 8); fitText(c, tr('最高點 a ＝ g sinθ', 'Top: a = g sinθ'), gx(TOP) + 18, 206, 24, g, 210, 'left'); });
    say(c, '上滑：磁力和重力分力都沿斜面向下，減得快', 'Going up: both forces point down the slope, so it slows quickly', w, at(u, 0.1, 0.3) * (1 - at(u, uTop - 0.25, 0.25)));
    say(c, '最高點：v ＝ 0，磁力 ＝ 0，但加速度 ＝ g sinθ，不是 0', 'At the top: v = 0 and magnetic force = 0, yet a = g sinθ, not 0', g, at(u, uTop, 0.25) * (1 - at(u, uTop + HOLD, 0.25)));
    say(c, '下滑：磁力改成沿斜面向上，速度趨近終端速度', 'Coming down: the force now points up the slope; speed nears terminal', y, at(u, uTop + HOLD + 0.3, 0.3));
    keys(c, true);
  }

  W5.register('rod', {canvas: 'cvs-rod', steps: [8, 8.5, 8, 8, 9], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
