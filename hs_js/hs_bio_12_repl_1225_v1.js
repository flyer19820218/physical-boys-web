/* hs_bio_12 ｜ 第 2 支動畫：半保留複製與梅瑟生—史塔爾實驗（零件來自 hs_bio_12_dna_1225_v1.js 的 Bio12）
   舊股骨架＝珊瑚橘、新股骨架＝天藍，和「動手做｜猜離心帶」一致。
   上方舊股由左到右是 5′→3′，下方舊股相反；叉往右開 → 下方的新股連續、上方的新股分段。 */
(() => {
  'use strict';
  if (!window.W5 || !window.Bio12) return;
  const { COL, TAU, ease, lerp, seg, clamp01, mix, rgba, rr, label, ball, glow, arrow } = W5;
  const { BASE, PHOS, INK, DARK, PAIR, SEQ, PUR, NH, V, poly, solid, glyph, basePts, hbonds, fade } = Bio12;
  const OLD = '#ff8040', NEW = '#4dd2ff', HEL = '#a9b8c9', POL = '#a5b86a', PI = Math.PI;
  const N = SEQ.length, D = 60;
  const bEnd = b => (PUR(b) ? 57 : 44);
  const A = i => SEQ[i], B = i => PAIR[SEQ[i]];

  /* ── 一股 DNA ── 
     s.dir：+1 鹼基朝下（磷酸在左）、-1 鹼基朝上（磷酸在右）；X(q)、Y(q) 可用小數位置 */
  function tube(c, pts, color, w) {
    const run = (dy, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy))); c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    run(0, w + 4, mix(color, DARK, 0.62)); run(0, w, color); run(-w * 0.2, w * 0.28, mix(color, '#ffffff', 0.6)); c.restore();
  }
  function unit(c, x, y, dir, b, color, hw, ph) {
    const M = (px, py) => [x + dir * px, y + dir * py];
    solid(c, basePts(b, hw, 8, bEnd(b)).map(p => M(p[0], p[1])), 4, BASE[b]);
    const t = M(0, bEnd(b) - (PUR(b) ? 15 : 17)); glyph(c, b, t[0], t[1], 24, 1);
    solid(c, V.map(v => M(v[0] * 11, v[1] * 11)), 2, color);
    if (ph) ball(c, ph[0], ph[1], 7.5, PHOS);
  }
  function strand(c, o) {                              /* o: X Y dir seq color from to hw join */
    if (o.to < o.from) return;
    const a = o.dir > 0 ? o.from - 0.5 : o.from - (o.join ? 0.5 : 0), z = o.dir > 0 ? o.to : o.to + 0.5, pts = [];
    for (let q = a; q < z; q += 0.25) pts.push([o.X(q), o.Y(q)]);
    pts.push([o.X(z), o.Y(z)]); tube(c, pts, o.color, 10);
    for (let i = o.from; i <= o.to; i++) { const q = i - 0.5 * o.dir; unit(c, o.X(i), o.Y(i), o.dir, o.seq(i), o.color, o.hw || 15, [o.X(q), o.Y(q)]); }
  }
  function bonds(c, x, y, i, a, g) {                   /* y＝上股糖的高度，兩糖相距 2D */
    hbonds(c, x, y + bEnd(A(i)) + 2, y + 2 * D - bEnd(B(i)) - 1, NH(A(i)), g == null ? 1 : g, 9, 2.8, a);
  }
  const ends = (c, xl, xr, y, l, r, a) => fade(c, a, () => { label(c, l, xl, y, COL.white, 26); label(c, r, xr, y, COL.white, 26); });

  /* 蛋白質：幾個圓瓣合成一塊，有光澤 */
  function protein(c, x, y, lobes, color, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    const path = g => { c.beginPath(); lobes.forEach(([lx, ly, r]) => { c.moveTo(lx + r + g, ly); c.arc(lx, ly, r + g, 0, TAU); }); };
    path(3); c.fillStyle = mix(color, DARK, 0.6); c.fill();
    const h = Math.max(...lobes.map(l => l[1] + l[2])), q = c.createLinearGradient(-40, -h, 30, h);
    q.addColorStop(0, mix(color, '#ffffff', 0.35)); q.addColorStop(0.5, color); q.addColorStop(1, mix(color, DARK, 0.4));
    path(0); c.fillStyle = q; c.fill(); c.restore();
  }
  const HELI = [[0, -52, 27], [0, 52, 27], [14, -18, 28], [14, 18, 28]];
  const POLY = [[-22, -50, 30], [22, -46, 32], [-26, 0, 32], [26, 4, 32], [-18, 48, 30], [22, 46, 28], [0, -24, 28], [0, 26, 28]];

  /* ── 第 1、2 步：複製叉 ── */
  const X44 = q => 106 + 44 * q;
  const YC = 275, T0 = YC - D, T1 = 104, B1 = 446;
  const opened = (F, q) => ease(clamp01((F - q) / 2.6));
  function fork(c, F) {
    const yt = q => lerp(T0, T1, opened(F, q)), yb = q => 2 * YC - yt(q);
    for (let i = 0; i < N; i++) { const o = opened(F, i); if (o < 0.25) hbonds(c, X44(i), yt(i) + bEnd(A(i)) + 2, yb(i) - bEnd(B(i)) - 1, NH(A(i)), 1, 9, 2.8, 1 - o * 4); }
    strand(c, { X: X44, Y: yt, dir: 1, seq: A, color: OLD, from: 0, to: N - 1 });
    strand(c, { X: X44, Y: yb, dir: -1, seq: B, color: OLD, from: 0, to: N - 1 });
    label(c, '5′', 52, yt(0), COL.white, 26); label(c, '3′', 52, yb(0), COL.white, 26);
    label(c, '3′', 912, yt(17), COL.white, 26); label(c, '5′', 912, yb(17), COL.white, 26);
  }
  function helicase(c, F, lift) {
    const x = X44(F - 0.7); if (x > 1040) return;
    protein(c, x, YC - lift, HELI, HEL, 0.9);
    label(c, tr('解旋酶', 'Helicase'), x + 44, YC - 118 - lift, HEL, 24, 'left');
  }
  const F1 = u => lerp(-0.6, 12, ease(seg(u, 1.4, 6.9)));
  function step1(c, u) {
    const F = F1(u); fork(c, F);
    /* 拆開瞬間的小火花 */
    if (u > 1.4 && u < 6.9) { const k = F % 1; glow(c, X44(Math.floor(F) - 0.2), YC, 40, COL.white, 0.35 * Math.sin(PI * clamp01(k))); }
    const e = ease(seg(u, 0.1, 1.2)); helicase(c, F, (1 - e) * 150);
    fade(c, seg(u, 6.9, 7.3), () => { label(c, tr('舊股', 'Old strand'), 260, 206, OLD, 26); label(c, tr('舊股', 'Old strand'), 260, 346, OLD, 26); });
  }

  const F2 = u => 12 + 9.8 * seg(u, 0.2, 4.6);
  const tLead = i => 0.9 + i * 0.31;
  const FRAG = [[5, 0, 1.0], [11, 6, 2.85], [17, 12, 4.75]];                 /* 起點、終點、開始時間（往左接＝5′→3′） */
  const tLag = (f, i) => f[2] + 0.35 + (f[0] - i) * 0.26;
  const SEAL = [6.75, 7.2];
  function incoming(c, u, t, x, y, dir, b, sgn) {      /* 飛進來的核苷酸：從兩股之間的空處轉進定位 */
    const e = ease(seg(u, t - 0.5, t)); if (e <= 0 || e >= 1) return;
    c.save(); c.translate(lerp(x + sgn * 95, x, e), lerp(YC, y, e)); c.rotate((1 - e) * sgn * 0.9); c.scale(lerp(0.45, 1, e), lerp(0.45, 1, e));
    tube(c, [[0, 0], [-22 * dir, 0]], NEW, 10); unit(c, 0, 0, dir, b, NEW, 15, [-22 * dir, 0]); c.restore();
  }
  function step2(c, u) {
    const F = F2(u), yN1 = T1 + 2 * D, yN2 = B1 - 2 * D;
    /* 聚合酶在 DNA 後面，兩個都跟著接的位置走 */
    const goL = seg(u, 0.1, 0.8), xL = lerp(X44(-3), X44(clamp01((u - tLead(0)) / (tLead(17) - tLead(0))) * 17), ease(goL)) + 700 * Math.pow(seg(u, 6.25, 7.1), 2);
    let xG = X44(5);
    FRAG.forEach((f, k) => { const p = X44(lerp(f[0], f[1], seg(u, tLag(f, f[0]), tLag(f, f[1])))); if (k === 0) xG = p; else xG = lerp(xG, p, ease(seg(u, f[2] - 0.15, f[2] + 0.3))); });
    const yG = T1 + D - 260 * (1 - ease(seg(u, 0.2, 1))) - 300 * Math.pow(seg(u, 6.5, 7.2), 2);
    protein(c, xG, yG, POLY, POL, 0.85); protein(c, xL, B1 - D, POLY, POL, 0.85);
    fork(c, F);
    /* 連續的新股 */
    let n = -1; for (let i = 0; i < N; i++) if (u >= tLead(i)) n = i;
    for (let i = 0; i <= n; i++) bonds(c, X44(i), yN2, i, 1, seg(u, tLead(i), tLead(i) + 0.2));
    strand(c, { X: X44, Y: () => yN2, dir: 1, seq: A, color: NEW, from: 0, to: n });
    /* 分段的新股 */
    [2, 1, 0].forEach(k => {                          /* 右邊的先畫，接頭的磷酸才不會被蓋住 */
      const f = FRAG[k]; let m = 99; for (let i = f[0]; i >= f[1]; i--) if (u >= tLag(f, i)) m = i;
      for (let i = f[0]; i >= m; i--) bonds(c, X44(i), T1, i, 1, seg(u, tLag(f, i), tLag(f, i) + 0.2));
      if (m < 99) strand(c, { X: X44, Y: () => yN1, dir: -1, seq: B, color: NEW, from: m, to: f[0], join: k > 0 && u >= SEAL[k - 1] });
    });
    SEAL.forEach((t, k) => { const h = Math.sin(PI * seg(u, t - 0.25, t + 0.5)); if (h > 0) glow(c, X44(5.75 + 6 * k), yN1, 46, COL.white, 0.9 * h); });
    helicase(c, F, 0);
    /* 方向箭頭跟著長 */
    const yaT = 252, yaB = 299, gl = seg(u, tLead(0), tLead(17));
    if (gl > 0.05) arrow(c, X44(0) - 10, yaB, lerp(X44(0), X44(17) + 10, gl), yaB, NEW, 4, 16);
    FRAG.forEach(f => { const g = seg(u, tLag(f, f[0]), tLag(f, f[1])); if (g > 0.12) arrow(c, X44(f[0]) + 14, yaT, lerp(X44(f[0]), X44(f[1]) - 8, g), yaT, NEW, 4, 16); });
    for (let i = 0; i < N; i++) incoming(c, u, tLead(i), X44(i), yN2, 1, A(i), 1);
    FRAG.forEach(f => { for (let i = f[0]; i >= f[1]; i--) incoming(c, u, tLag(f, i), X44(i), yN1, -1, B(i), -1); });
    fade(c, seg(u, 6.3, 6.7), () => {
      label(c, tr('連續', 'continuous'), 480, yaB, COL.white, 24); label(c, tr('分段', 'in pieces'), 480, yaT, COL.white, 24);
    });
    ends(c, 52, 912, yN1, '3′', '5′', seg(u, 6.3, 6.7)); ends(c, 52, 912, yN2, '5′', '3′', seg(u, 6.3, 6.7));
    if (xL < 1000) fade(c, goL, () => label(c, tr('DNA 聚合酶', 'DNA polymerase'), Math.max(120, xL < 850 ? Math.min(840, xL) : xL), 477, '#c9da90', 22));
  }

  /* ── 第 3 步 ── */
  function daughters(c, m) {
    const X = q => lerp(106, 80, m) + lerp(44, 34, m) * q, hw = lerp(15, 13, m), xl = lerp(52, 40, m), xr = lerp(912, 708, m);
    const put = (y, up, dn) => {
      for (let i = 0; i < N; i++) bonds(c, X(i), y, i, 1);
      strand(c, { X, Y: () => y, dir: 1, seq: A, color: up, from: 0, to: N - 1, hw });
      strand(c, { X, Y: () => y + 2 * D, dir: -1, seq: B, color: dn, from: 0, to: N - 1, hw });
      ends(c, xl, xr, y, '5′', '3′', 1); ends(c, xl, xr, y + 2 * D, '3′', '5′', 1);
    };
    put(T1, OLD, NEW); put(B1 - 2 * D, NEW, OLD); return X;
  }
  function step3(c, u) {
    const m = ease(seg(u, 0.1, 1.4)), X = daughters(c, m);
    const tag = (y, old, t) => { const e = ease(seg(u, t, t + 0.5)); fade(c, e, () => label(c, old ? tr('舊股', 'Old strand') : tr('新股', 'New strand'), lerp(960, 750, e), y, old ? OLD : NEW, 28, 'left')); };
    tag(T1, true, 1.4); tag(T1 + 2 * D, false, 1.7); tag(B1 - 2 * D, false, 2.0); tag(B1, true, 2.3);
    /* 同一個位置上下對照：序列一樣 */
    const s = seg(u, 2.8, 5.4);
    if (s > 0 && s < 1) { const x = X(lerp(0, 17, s)); c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; for (const y of [T1 - 16, B1 - 2 * D - 16]) { rr(c, x - 20, y, 40, 2 * D + 32, 12); c.stroke(); } c.restore(); }
    fade(c, seg(u, 2.8, 3.3), () => label(c, tr('兩個 DNA 的鹼基序列相同', 'Both DNA molecules have the same sequence'), 369, YC, COL.white, 25));
  }

  /* ── 第 4、5 步的零件 ── */
  function mini(c, x, y, L, h, ca, cb, ph) {           /* 小雙螺旋：兩股各一色，右手螺旋 */
    const n = 30, w = Math.max(3, h * 0.32), P = (sg, i) => [x - L / 2 + L * i / n, y - sg * h * Math.cos(i / n * TAU * 1.5 + ph)], Z = (sg, i) => sg * Math.sin(i / n * TAU * 1.5 + ph);
    c.save(); c.lineCap = 'round';
    for (const front of [false, true]) {
      for (const [sg, col] of [[1, ca], [-1, cb]]) for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
        if ((Z(sg, i + 0.5) >= 0) !== front) continue; const a = P(sg, i), b = P(sg, i + 1);
        c.lineCap = pass ? 'round' : 'butt'; c.strokeStyle = pass ? mix(col, DARK, front ? 0 : 0.35) : DARK; c.lineWidth = pass ? w : w + 2.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      }
      if (!front) for (let i = 1; i < n; i += 2) { const a = P(1, i), b = P(-1, i); if (Math.abs(a[1] - b[1]) < h * 0.6) continue; c.strokeStyle = 'rgba(217,226,221,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    }
    c.restore();
  }
  function germ(c, x, y, a, ca, cb, ph) {              /* 大腸桿菌：桿狀，裡面一個 DNA */
    c.save(); c.translate(x, y); c.rotate(a);
    rr(c, -34, -16, 68, 32, 16); const g = c.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, '#cfe3b4'); g.addColorStop(0.5, '#8fae76'); g.addColorStop(1, '#54704a');
    c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#33492f'; c.stroke(); rr(c, -26, -10, 52, 20, 10); c.fillStyle = 'rgba(13,32,26,0.72)'; c.fill();
    mini(c, 0, 0, 44, 6.5, ca, cb, ph); c.restore();
  }
  function flask(c, x, tint) {                         /* 錐形瓶：瓶口 y=112，瓶底 y=372 */
    const P = [[-27, 112], [-27, 190], [-118, 350], [-104, 372], [104, 372], [118, 350], [27, 190], [27, 112]];
    const wall = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(x + p[0], p[1]) : c.moveTo(x + p[0], p[1]))); };
    c.save(); wall();
    c.fillStyle = 'rgba(217,226,221,0.07)'; c.fill(); c.save(); c.clip();
    const g = c.createLinearGradient(0, 215, 0, 372); g.addColorStop(0, rgba(tint, 0.2)); g.addColorStop(1, rgba(tint, 0.4)); c.fillStyle = g; c.fillRect(x - 120, 215, 240, 160);
    c.fillStyle = rgba(tint, 0.5); c.beginPath(); c.ellipse(x, 215, 44, 6, 0, 0, TAU); c.fill(); c.restore();
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(217,226,221,0.75)'; wall(); c.stroke();
    c.beginPath(); c.ellipse(x, 112, 30, 7, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 38, 232); c.lineTo(x - 90, 325); c.stroke(); c.restore();
  }
  /* 離心管：下面密度大；LV＝三種 DNA 停的高度 */
  const LV = { l: 205, m: 270, h: 335 };
  function tubeBody(c, x) {
    const w = 52; c.save(); c.beginPath(); c.moveTo(x - w, 122); c.lineTo(x - w, 372); c.arc(x, 372, w, PI, 0, true); c.lineTo(x + w, 122);
    const g = c.createLinearGradient(0, 145, 0, 424); g.addColorStop(0, 'rgba(120,160,190,0.10)'); g.addColorStop(1, 'rgba(120,160,190,0.48)');
    c.save(); c.clip(); c.fillStyle = g; c.fillRect(x - w, 145, 2 * w, 290); c.restore();
    c.lineWidth = 4; c.strokeStyle = 'rgba(217,226,221,0.8)'; c.stroke(); c.beginPath(); c.ellipse(x, 122, w + 3, 9, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w + 13, 160); c.lineTo(x - w + 13, 360); c.stroke(); c.restore();
  }
  /* 一群 DNA 從散開到停成一條帶 */
  function band(c, x, y, ca, cb, g, seed) {
    if (g > 0) { c.save(); c.globalAlpha *= g; const q = c.createLinearGradient(0, y - 19, 0, y + 19); q.addColorStop(0, 'rgba(246,243,234,0)'); q.addColorStop(0.5, 'rgba(246,243,234,0.4)'); q.addColorStop(1, 'rgba(246,243,234,0)'); c.fillStyle = q; c.fillRect(x - 49, y - 19, 98, 38); c.restore(); }
    for (let i = 0; i < 4; i++) {
      const fx = x + (i % 2 ? 22 : -22), fy = y + (i < 2 ? -6 : 7), sx = x + (W5.hash(seed + i) - 0.5) * 48, sy = 165 + (i + W5.hash(seed + i + 9)) * 50;
      mini(c, lerp(sx, fx, g), lerp(sy, fy, g), 36, 5, ca, cb, i * 1.3 + 2 * g);
    }
  }

  /* ── 第 4 步 ── */
  const GERMS = [[-62, 346, .06], [58, 346, -.08], [-52, 306, -.1], [44, 304, .1], [-2, 326, 0], [-24, 268, .12], [30, 262, -.12], [0, 230, 0]];
  function step4(c, u) {
    const f1 = 160, f2 = 430, tx = 680;
    flask(c, f1, OLD); flask(c, f2, NEW);
    /* 1 → 2 → 4 → 8：從母細胞的位置分開 */
    const g = [seg(u, 0.7, 1.3), seg(u, 1.4, 2.0), seg(u, 2.1, 2.7)].map(ease);
    const pos = (i, lv) => { if (lv < 0) return GERMS[4]; const par = i % (1 << lv), a = pos(par, lv - 1), b = GERMS[i], e = g[lv]; return [0, 1, 2].map(k => lerp(a[k], b[k], e)); };
    for (let i = 7; i >= 0; i--) {
      if ((i >= 4 && g[2] <= 0) || (i >= 2 && g[1] <= 0) || (i >= 1 && g[0] <= 0)) continue;
      const p = pos(i, 2); if (i === 7 && u > 3.2) continue;
      germ(c, f1 + p[0], p[1], p[2], OLD, OLD, i);
    }
    if (u > 3.2) {                                     /* 取一些菌換到 ¹⁴N */
      const a = ease(seg(u, 3.2, 3.8)), b = ease(seg(u, 3.7, 4.5)), d = ease(seg(u, 4.4, 5.1));
      germ(c, lerp(f1, f2, b), lerp(lerp(230, 88, a), 325, d), lerp(0, PI / 2, a) - lerp(0, PI / 2, d), OLD, OLD, 7);
    }
    label(c, tr('重氮 ¹⁵N 培養液', 'Heavy ¹⁵N medium'), f1, 404, OLD, 24);
    fade(c, seg(u, 2.2, 2.7), () => label(c, tr('養很多代，DNA 變重', 'Many generations'), f1, 438, COL.white, 22));
    label(c, tr('普通 ¹⁴N 培養液', 'Normal ¹⁴N medium'), f2, 404, NEW, 24);
    fade(c, seg(u, 4.9, 5.3), () => label(c, tr('之後的新股是輕的', 'New strands are light'), f2, 438, COL.white, 22));
    /* 對照用離心管 */
    const s = ease(seg(u, 5.4, 7.4)); tubeBody(c, tx);
    fade(c, seg(u, 5.0, 5.3), () => { band(c, tx, LV.l, NEW, NEW, s, 3); band(c, tx, LV.h, OLD, OLD, s, 20); });
    label(c, tr('離心管（示意）', 'Centrifuge tube (schematic)'), tx + (LANG === 'en' ? 62 : 0), 88, COL.dim, 22);
    fade(c, seg(u, 7.2, 7.6), () => {
      label(c, tr('輕 ¹⁴N/¹⁴N', 'Light ¹⁴N/¹⁴N'), tx + 68, LV.l - 14, NEW, 24, 'left'); label(c, tr('浮得高', 'sits higher'), tx + 68, LV.l + 18, COL.white, 24, 'left');
      label(c, tr('重 ¹⁵N/¹⁵N', 'Heavy ¹⁵N/¹⁵N'), tx + 68, LV.h - 14, OLD, 24, 'left'); label(c, tr('沉得低', 'sits lower'), tx + 68, LV.h + 18, COL.white, 24, 'left');
    });
  }

  /* ── 第 5 步 ── */
  function step5(c, u) {
    /* 左：¹⁵N/¹⁵N 拆成兩股，各配一條新的 ¹⁴N */
    const x0 = 165, e = ease(seg(u, 0.8, 2.2)), nw = ease(seg(u, 1.6, 2.8));
    label(c, tr('原來的 DNA', 'Original DNA'), x0, 92, COL.white, 24); mini(c, x0, 140, 190, 19, OLD, OLD, 0.4);
    label(c, '¹⁵N/¹⁵N', x0, 186, OLD, 24);
    if (u > 0.5) arrow(c, 52, 212, 52, lerp(216, 282, ease(seg(u, 0.5, 1))), COL.white, 4, 14);
    fade(c, seg(u, 0.6, 1), () => label(c, tr('在 ¹⁴N 複製一次', 'Copy once in ¹⁴N'), 74, 244, COL.white, 22, 'left'));
    if (e > 0) for (const k of [0, 1]) {
      const y = lerp(140, 312 + 64 * k, e); c.save(); c.beginPath(); c.rect(x0 - 110, 0, 220, 480); c.clip();
      half(c, x0, y, 190, 19, OLD, k ? -1 : 1, 0.4, 1); if (nw > 0) { c.save(); c.beginPath(); c.rect(x0 - 100, y - 30, 200 * nw, 60); c.clip(); mini(c, x0, y, 190, 19, k ? NEW : OLD, k ? OLD : NEW, 0.4); c.restore(); } c.restore();
    }
    fade(c, seg(u, 2.6, 3), () => label(c, tr('兩個都是 ¹⁵N/¹⁴N', 'Both are ¹⁵N/¹⁴N'), x0, 430, COL.white, 24));
    /* 中：實驗結果；右：保留式的預測 */
    const a = 420, b = 725, s = ease(seg(u, 3.2, 4.8)), q = ease(seg(u, 4.8, 6.2));
    tubeBody(c, a); tubeBody(c, b);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2; c.setLineDash([5, 6]); for (const y of [LV.l, LV.m, LV.h]) for (const x of [a, b]) { c.beginPath(); c.moveTo(x - 50, y); c.lineTo(x + 62, y); c.stroke(); } c.restore();
    label(c, tr('實驗結果', 'Observed'), a, 88, COL.white, 26); label(c, tr('「保留式」的預測', 'If conservative'), b, 88, COL.dim, 26);
    fade(c, seg(u, 2.8, 3.2), () => band(c, a, LV.m, OLD, NEW, s, 5));
    fade(c, seg(u, 4.4, 4.8), () => { band(c, b, LV.l, NEW, NEW, q, 3); band(c, b, LV.h, OLD, OLD, q, 20); });
    fade(c, seg(u, 4.6, 5), () => { label(c, tr('中帶', 'Middle'), a + 70, LV.m - 14, COL.yellow, 26, 'left'); label(c, tr('只有一條', 'one band'), a + 70, LV.m + 18, COL.white, 22, 'left'); });
    fade(c, seg(u, 6, 6.4), () => { label(c, tr('輕帶', 'Light'), b + 76, LV.l, NEW, 26, 'left'); label(c, tr('重帶', 'Heavy'), b + 76, LV.h, OLD, 26, 'left'); });
    /* 打叉：兩筆依序畫上去 */
    const k1 = ease(seg(u, 6.6, 6.9)), k2 = ease(seg(u, 6.9, 7.2)), r = 62;
    c.save(); c.lineCap = 'round';
    for (const [col, lw] of [[DARK, 18], [COL.red, 11]]) { c.strokeStyle = col; c.lineWidth = lw; if (k1 > 0) { c.beginPath(); c.moveTo(b - r, LV.m - r); c.lineTo(b - r + 2 * r * k1, LV.m - r + 2 * r * k1); c.stroke(); } if (k2 > 0) { c.beginPath(); c.moveTo(b + r, LV.m - r); c.lineTo(b + r - 2 * r * k2, LV.m - r + 2 * r * k2); c.stroke(); } }
    c.restore();
    fade(c, seg(u, 7.1, 7.5), () => { label(c, tr('不符合', 'Does not match'), b, 450, COL.red, 26); label(c, tr('符合半保留', 'Fits semiconservative'), a, 450, COL.green, 26); });
  }
  function half(c, x, y, L, h, col, sg, ph) {          /* 只有一股的小螺旋 */
    const n = 30; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, cl] of [[h * 0.32 + 2.5, DARK], [h * 0.32, col]]) { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= n; i++) { const px = x - L / 2 + L * i / n, py = y - sg * h * Math.cos(i / n * TAU * 1.5 + ph); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.restore();
  }

  /* 場景交接：上一景往左滑出、下一景從右滑入 */
  function slide(c, u, prev, next) {
    const e = ease(seg(u, 0, 0.6));
    if (e < 1) { c.save(); c.translate(-980 * e, 0); prev(); c.restore(); }
    c.save(); c.translate(980 * (1 - e), 0); next(); c.restore();
  }

  const TOP = [
    ['打開雙股', 'Opening the double strand'],
    ['照著舊股配新股', 'Building new strands on the old ones'],
    ['一舊一新', 'One old, one new'],
    ['用重氮標記舊 DNA', 'Labelling the old DNA with heavy nitrogen'],
    ['複製一次之後', 'After one round of replication']
  ];
  const KEY = [
    ['解旋酶往前走，氫鍵斷開，兩股分開成叉', 'Helicase moves along, hydrogen bonds break, and a fork opens'],
    ['新股只朝 5′→3′ 接：一股連續，另一股分段做再接起來', 'New DNA grows only 5′→3′: one continuous, one in pieces, then joined'],
    ['半保留複製：每個 DNA 都留一股舊的、配一股新的', 'Semiconservative replication: each DNA keeps one old strand'],
    ['離心後，重的 DNA 沉得低，輕的浮得高', 'After spinning, heavy DNA sits lower and light DNA sits higher'],
    ['排除保留式；分散式要看第二代（下面動手做）', 'Conservative is ruled out; dispersive needs generation 2 (try it below)']
  ];
  W5.register('repl', {
    canvas: 'cvs-repl',
    steps: [8, 9, 7, 9, 9],
    draw(c, s) {
      const u = s.u; Bio12.backdrop(c);
      if (s.n === 1) step1(c, u); else if (s.n === 2) step2(c, u); else if (s.n === 3) step3(c, u);
      else if (s.n === 4) slide(c, u, () => step3(c, 7), () => step4(c, u));
      else slide(c, u, () => step4(c, 9), () => step5(c, u));
      Bio12.caption(c, TOP[s.n - 1], KEY[s.n - 1]);
    }
  });
})();
