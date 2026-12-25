/* hs_phy_27：法拉第定律與電壓－時間圖（五步；純函式）。
   線圈只接電壓感測器：幾乎沒有電流，所以不畫電子流，磁鐵也不受磁煞車。
   所有曲線出自同一個兩極模型：F(x)＝磁鐵中心離線圈 x 時穿過線圈的磁通量，電壓 ε ＝ −N·F′(x)·v。
   正方向：沿磁鐵前進方向為正（N 極在前），所以進入時 ε 為負、離開時 ε 為正，與 lenz 一致。 */
(() => {
  'use strict';
  const {magnet, ring, NCOL, SCOL, w, d, y, g, clamp, fade, fitText, line, dot, box, chip, wire} = P27;
  const {arrow} = W5;
  const FLD = '#a9d8cc', CU = '#e8a15a', SCREEN = '#0b1c17';

  /* ── 物理 ── */
  const F = (x, R, h) => ((x + h) / Math.hypot(x + h, R) - (x - h) / Math.hypot(x - h, R)) / 2;
  const dF = (x, R, h) => R * R * (Math.hypot(x + h, R) ** -3 - Math.hypot(x - h, R) ** -3) / 2;
  const steepest = (R, h) => { let m = 0, at = 0; for (let x = 0; x < 300; x += 0.25) { const v = -dF(x, R, h); if (v > m) { m = v; at = x; } } return {m, at}; };

  /* ── 共用零件 ── */
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 54, 28, w, 880);
  /* 感測器螢幕 */
  const screen = (c, x, z, wd, ht) => box(c, x, z, wd, ht, d, SCREEN, 12, 2.5);
  /* 橫軸在 z、縱軸在 x；s 是縱軸名稱 */
  function axes(c, x, X, z, up, down, s, col) {
    line(c, x, z + down, x, z - up, d, 2.5); arrow(c, x, z, X, z, d, 2.5, 12);
    fitText(c, s, x - 20, z - up + 12, 28, col, 34); fitText(c, 't', X + 14, z, 24, d, 30);
  }
  /* 畫 fn(X) 從 a 到 now；電壓向上為正 */
  function plot(c, fn, z, a, now, col, pen = true, lw = 4.5) {
    if (now <= a) return;
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a, z - fn(a));
    for (let X = a + 1; X < now; X++) c.lineTo(X, z - fn(X));
    c.lineTo(now, z - fn(now)); c.stroke(); c.restore();
    if (pen) dot(c, now, z - fn(now), w, 7);
  }
  /* 直立線圈（n 匝）套著磁鐵；leads＝兩條引線的終點折線 */
  function coil(c, x, z, R, n, drawMagnet, leadL, leadR, lw = 7) {
    const rx = R * 0.23, gp = 14, xs = Array.from({length: n}, (_, i) => x + (i - (n - 1) / 2) * gp);
    xs.forEach(X => ring(c, X, z, R, rx, 'back', CU, lw));
    drawMagnet();
    xs.forEach(X => ring(c, X, z, R, rx, 'front', CU, lw));
    if (n === 1) { c.fillStyle = W5.COL.bg; c.fillRect(x - 4, z + R - 7, 8, 16); }
    const e = n === 1 ? 5 : 0;
    wire(c, [[xs[0] - e, z + R], ...leadL], '#c9d6d0', 4); wire(c, [[xs[n - 1] + e, z + R], ...leadR], '#c9d6d0', 4);
  }
  const law = 'ε＝−N ΔΦ/Δt';

  /* 1. 快與慢：以「磁鐵中心通過線圈」的時刻對齊，兩條曲線用同一把時間尺 */
  const A1 = {R: 62, h: 58, run: 260, v: 140, px: 210}, P1 = steepest(A1.R, A1.h);
  function s1(c, p, u) {
    title(c, '同一塊磁鐵、同一個線圈：慢慢穿過，再快快穿過', 'Same magnet, same coil: a slow pass, then a fast pass');
    const {R, h, run, v, px} = A1, X0 = 480, Z = 146, z0 = 366;
    const T = run / v, u1 = 0.4, u2 = u1 + 2 * T + 0.5, fast = u > u2 - 0.25, k = fast ? 2 : 1;
    const t = clamp(fast ? u - u2 : u - u1, 0, 2 * T / k) - T / k, mx = X0 + t * v * k, moving = Math.abs(t) < T / k;
    screen(c, 36, 232, 888, 276);
    coil(c, X0, Z, R, 1, () => magnet(c, mx, Z, h * 2, 46, true), [[X0 - 5, 232]], [[X0 + 5, 232]]);
    const col = fast ? y : g;
    if (moving) arrow(c, mx - 34 * k, Z + 44, mx + 34 * k, Z + 44, col, 5, 15);
    chip(c, fast ? tr('快：2v', 'Fast: 2v') : tr('慢：v', 'Slow: v'), 104, 98, col, 26, 150);
    axes(c, 84, 876, z0, 112, 112, 'ε', w); line(c, X0, z0 - 112, X0, z0 + 104, 'rgba(163,184,176,0.5)', 2, true);
    const E = q => X => -dF((X - X0) / px * v * q, R, h) / P1.m * q * 50;
    const end = q => X0 + T / q * px;
    fade(c, clamp((u - u1) * 4), () => plot(c, E(1), z0, X0 - T * px, fast ? end(1) : X0 + t * px, g, moving && !fast));
    if (u > u2) plot(c, E(2), z0, X0 - T / 2 * px, X0 + t * px, y, moving);
    const done1 = clamp((u - u1 - 1.35 * T) * 2.5), done2 = clamp((u - u2 - T * 0.85) * 2.5);
    fade(c, done1, () => fitText(c, tr('慢：矮而寬', 'Slow: low, wide'), 722, z0 - 40, 25, g, 220));
    fade(c, done2, () => fitText(c, tr('快：高而窄', 'Fast: tall, narrow'), 546, z0 - 104, 25, y, 230, 'left'));
    fitText(c, law, 200, z0 - 100, 28, w, 220);
    fade(c, clamp((u - u2 - T) * 2.5), () => {
      fitText(c, tr('速率 2 倍', 'Speed ×2'), 268, z0 + 62, 25, y, 260);
      fitText(c, tr('高度 2 倍、寬度剩一半', 'Height ×2, width halved'), 268, z0 + 100, 25, y, 330);
      fitText(c, tr('Φ 變化一樣多，時間只剩一半', 'Same change in Φ, half the time'), 700, z0 + 82, 25, w, 380);
    });
  }

  /* 2. 匝數加倍：兩塊磁鐵並肩同速 */
  const A2 = {R: 46, h: 43, run: 172, amp: 42, w: 200}, P2 = steepest(A2.R, A2.h);
  function s2(c, p, u) {
    title(c, '一樣快，線圈的匝數變成 2 倍', 'Same speed, twice as many turns');
    const {R, h, run, amp} = A2, X0 = 226, G0 = 694, f = clamp((u - 0.5) / 4.6), off = -run + 2 * run * f, moving = f > 0 && f < 1;
    const kx = A2.w / run, rows = [{z: 158, n: 2, q: 1, col: g, zh: 'N 匝', en: 'N turns', top: 88, ht: 142}, {z: 352, n: 4, q: 2, col: y, zh: '2N 匝', en: '2N turns', top: 244, ht: 216}];
    rows.forEach(o => {
      screen(c, 452, o.top, 472, o.ht);
      const zl = o.z + R + 14;
      coil(c, X0, o.z, R, o.n, () => magnet(c, X0 + off, o.z, h * 2, 38, true), [[X0 - (o.n - 1) * 7, zl + 14], [452, zl + 14]], [[X0 + (o.n - 1) * 7, zl], [452, zl]], 6);
      if (moving) arrow(c, X0 + off - 30, o.z + 34, X0 + off + 30, o.z + 34, w, 4, 14);
      chip(c, tr(o.zh, o.en), 98, o.z - 58, o.col, 25, 120);
      axes(c, 490, 898, o.z, o.q === 1 ? 60 : 96, o.q === 1 ? 60 : 96, 'ε', w);
    });
    /* 兩圖波峰在同一時刻 */
    const pk = P2.at * kx, E = q => X => -dF((X - G0) / kx, R, h) / P2.m * amp * q, now = G0 + off * kx;
    [-1, 1].forEach(sg => fade(c, clamp((now - G0 - sg * pk) / 20), () => line(c, G0 + sg * pk, sg < 0 ? rows[0].z : rows[0].z - amp, G0 + sg * pk, sg < 0 ? rows[1].z + 2 * amp : rows[1].z, 'rgba(244,239,226,0.6)', 2, true)));
    if (f > 0) rows.forEach(o => plot(c, E(o.q), o.z, G0 - A2.w, now, o.col, moving));
    rows.forEach((o, i) => fade(c, clamp((u - 4.2 - i * 0.7) * 2.5), () => {
      const X = G0 + pk + 72, H = amp * o.q;
      line(c, G0 + pk, o.z - H, X + 10, o.z - H, o.col, 2, true); arrow(c, X, o.z, X, o.z - H, o.col, 3, 11);
      fitText(c, tr(o.q + ' 倍高', '×' + o.q), X + 14, o.z - H / 2 - (o.q === 1 ? 6 : 0), 25, o.col, 90, 'left');
    }));
    fade(c, clamp((u - 5.6) * 2.5), () => fitText(c, tr('每一匝都出一份電壓：高度加倍；穿過的時間沒變：寬度不變', 'Every turn adds its share: height doubles. Same passing time: same width'), 480, 494, 26, w, 890));
  }

  /* 3. 一正一負：在最陡、中央、最陡三處定格，用切線讀斜率 */
  const A3 = {R: 44, h: 41, run: 180, kx: 2}, P3 = steepest(A3.R, A3.h);
  const STOPS = [[0.2, -180], [1.8, -P3.at], [2.8, -P3.at], [3.5, 0], [4.4, 0], [5.1, P3.at], [6.1, P3.at], [7.3, 180]];
  const at3 = u => { if (u <= STOPS[0][0]) return STOPS[0][1]; for (let i = 1; i < STOPS.length; i++) if (u < STOPS[i][0]) { const [a, A] = STOPS[i - 1], [z, Z] = STOPS[i]; return A + (Z - A) * (u - a) / (z - a); } return 180; };
  function s3(c, p, u) {
    title(c, '進入一個方向，離開換另一個方向', 'Entering gives one sign, leaving gives the other');
    const {R, h, run, kx} = A3, X0 = 480, Z = 128, off = at3(u), now = X0 + off * kx, a = X0 - run * kx;
    const zP = 312, hP = 90, zE = 410, hE = 58, Fm = F(0, R, h);
    screen(c, 36, 196, 888, 312);
    coil(c, X0, Z, R, 1, () => magnet(c, X0 + off, Z, h * 2, 36, true), [[X0 - 5, 196]], [[X0 + 5, 196]], 6);
    if (u > 0.2 && u < 7.3) arrow(c, X0 + off - 28, Z + 34, X0 + off + 28, Z + 34, w, 4, 14);
    const hold = [[1.8, 2.8], [3.5, 4.4], [5.1, 6.1]].reduce((m, [s, e]) => Math.max(m, clamp(Math.min(u - s, e - u) * 6)), 0);
    fade(c, hold, () => chip(c, tr('定格', 'Paused'), 868, 98, w, 22, 100));
    axes(c, 88, 876, zP, 102, 0, 'Φ', FLD); axes(c, 88, 876, zE, 66, 66, 'ε', y);
    const fP = X => F((X - X0) / kx, R, h) / Fm * hP, fE = X => -dF((X - X0) / kx, R, h) / P3.m * hE;
    /* 上下對齊線 */
    [-P3.at, 0, P3.at].forEach(q => fade(c, clamp((off - q + 3) / 4), () => { const X = X0 + q * kx; line(c, X, zP - fP(X), X, zE - fE(X), 'rgba(244,239,226,0.55)', 2, true); }));
    const tangent = (X, al) => fade(c, al, () => { const m = dF((X - X0) / kx, R, h) / kx / Fm * hP, L = 62 / Math.hypot(1, m); line(c, X - L, zP - fP(X) + m * L, X + L, zP - fP(X) - m * L, w, 4); });
    if (u > 0.2) { plot(c, fP, zP, a, now, FLD, false); plot(c, fE, zE, a, now, y, false); }
    if (u < 7.3) tangent(now, clamp((u - 0.2) * 4)); [-P3.at, 0, P3.at].forEach(q => tangent(X0 + q * kx, clamp((u - 7.3) * 3)));
    dot(c, now, zP - fP(now), w, 7); dot(c, now, zE - fE(now), w, 7);
    const s = (al, zh, en, x, z, col) => fade(c, al, () => fitText(c, tr(zh, en), x, z, 24, col, 250));
    const e1 = clamp((u - 1.7) * 3), e2 = clamp((u - 5) * 3);
    s(e1, '進入：Φ 增加', 'Entering: Φ rises', 236, 250, FLD); s(e1, '斜率為正，ε 為負', 'Slope +, so ε is −', 206, 462, y);
    s(e2, '離開：Φ 減少', 'Leaving: Φ falls', 726, 250, FLD); s(e2, '斜率為負，ε 為正', 'Slope −, so ε is +', 726, 446, y);
    fade(c, clamp((u - 3.4) * 3), () => fitText(c, tr('正中央：斜率 0，ε＝0', 'Centre: slope 0, ε = 0'), 480, 488, 24, w, 420));
  }

  /* 4. 面積一樣：把進入的半邊切成 6 塊，每塊代表一樣多的 ΔΦ */
  const A4 = {R: 32, h: 32, run: 130, K: 6}, P4 = steepest(A4.R, A4.h);
  const CUT = (() => { const {R, h, run, K} = A4, a = F(-run, R, h), z = F(0, R, h); return Array.from({length: K + 1}, (_, i) => { if (!i) return -run; if (i === K) return 0; let lo = -run, hi = 0; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; F(m, R, h) < a + (z - a) * i / K ? lo = m : hi = m; } return lo; }); })();
  function s4(c, p, u) {
    title(c, '一個矮而寬，一個高而窄：半邊面積誰比較大？', 'Low and wide, or tall and narrow: which half has more area?');
    const {R, h, run, K} = A4, Z = 116, z0 = 300;
    screen(c, 36, 176, 888, 332);
    [{x: 336, q: 1, wd: 250, col: g, zh: '慢', en: 'Slow'}, {x: 766, q: 2, wd: 125, col: y, zh: '快', en: 'Fast'}].forEach(o => {
      const f = clamp((u - 0.4) / (5 / o.q)), off = -run + 2 * run * f, kx = o.wd / run, now = o.x + off * kx, moving = f > 0 && f < 1;
      coil(c, o.x, Z, R, 1, () => magnet(c, o.x + off, Z, h * 2, 28, true), [[o.x - 5, 176]], [[o.x + 5, 176]], 5);
      if (moving) arrow(c, o.x + off - 15 * o.q, Z + 26, o.x + off + 15 * o.q, Z + 26, o.col, 4, 12);
      chip(c, tr(o.zh, o.en), o.q === 1 ? 76 : 551, o.q === 1 ? 98 : 112, o.col, 24, 80);
      axes(c, o.x - o.wd - 6, o.x + o.wd, z0, 100, 100, 'ε', w);
      const E = X => -dF((X - o.x) / kx, R, h) / P4.m * 47 * o.q;
      let n = 0;
      for (let i = 0; i < K; i++) {
        const a = o.x + CUT[i] * kx, e = Math.min(now, o.x + CUT[i + 1] * kx); if (e <= a) break;
        if (off >= CUT[i + 1] - 1e-6) n++;
        c.save(); c.fillStyle = o.col; c.globalAlpha = i % 2 ? 0.75 : 0.38; c.beginPath(); c.moveTo(a, z0);
        for (let X = a; X < e; X += 0.5) c.lineTo(X, z0 - E(X));
        c.lineTo(e, z0 - E(e)); c.lineTo(e, z0); c.fill(); c.restore();
      }
      if (f > 0) plot(c, E, z0, o.x - o.wd, now, o.col, moving, 4);
      fitText(c, tr('進入的半邊：' + n + ' 塊', 'Entering half: ' + n + (n === 1 ? ' block' : ' blocks')), o.x, 426, 25, o.col, 280);
    });
    fade(c, clamp((u - 5.6) * 2.5), () => fitText(c, tr('每塊面積相同，兩邊都是 6 塊：面積都等於 N × ΔΦ，和快慢無關', 'Equal blocks, 6 on each side: both areas are N × ΔΦ, at any speed'), 480, 474, 26, w, 850));
  }

  /* 5. 三個線圈：由靜止自由落下。s＝τ²（τ 為比例時間），速率 2τ */
  const A5 = {R: 40, h: 25, S: [80, 190, 300], end: 405, x: 154, z: 102}, TE = Math.sqrt(A5.end);
  const e5 = t => A5.S.map(q => -dF(t * t - q, A5.R, A5.h) * 2 * t), sum = t => e5(t).reduce((a, k) => a + k, 0);
  let M5 = 0; for (let t = 0; t <= TE; t += 0.02) M5 = Math.max(M5, Math.abs(sum(t)));
  const flat = (c, x, z, part, col) => { c.save(); c.translate(x, z); c.rotate(Math.PI / 2); ring(c, 0, 0, A5.R, 12, part, col, 7); c.restore(); };
  const warm = k => '#' + [1, 3, 5].map(i => Math.round(W5.lerp(parseInt(CU.slice(i, i + 2), 16), parseInt(y.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');   /* ring 只收 #rrggbb */
  function s5(c, p, u) {
    title(c, '磁鐵由靜止落下，依序穿過三個一樣的線圈', 'A magnet dropped from rest passes three identical coils');
    const {S, R, h, x, z} = A5, t = clamp((u - 0.5) / 5.6) * TE, mz = z + t * t, live = u > 0.5 && t < TE, now = e5(t);
    const zs = S.map(q => z + q), px = x + R, bus = x + R + 24, X0 = 316, X1 = 892, z0 = 268, kx = (X1 - X0) / TE, amp = 116;
    screen(c, 262, 84, 662, 424);
    const cols = now.map(k => warm(live ? clamp(Math.abs(k) / M5 * 1.6) : 0));
    zs.forEach((q, i) => flat(c, x, q, 'back', cols[i]));
    box(c, x - 14, mz - h, 28, h, null, SCOL, 4); box(c, x - 14, mz, 28, h, null, NCOL, 4); box(c, x - 14, mz - h, 28, 2 * h, w, null, 4, 2);
    fitText(c, 'S', x, mz - h / 2 + 1, 22, w, 28); fitText(c, 'N', x, mz + h / 2 + 1, 22, w, 28);
    zs.forEach((q, i) => { flat(c, x, q, 'front', cols[i]); c.fillStyle = W5.COL.bg; c.fillRect(px - 7, q - 4, 14, 8); fitText(c, '①②③'[i], 42, q, 28, w, 40); });
    /* 串聯、同繞向：每個線圈都由上端進、下端出 */
    const W = pts => wire(c, pts, '#c9d6d0', 4);
    W([[px, zs[0] - 5], [262, zs[0] - 5]]); W([[px, zs[0] + 5], [bus, zs[0] + 5], [bus, zs[1] - 5], [px, zs[1] - 5]]);
    W([[px, zs[1] + 5], [bus, zs[1] + 5], [bus, zs[2] - 5], [px, zs[2] - 5]]); W([[px, zs[2] + 5], [262, zs[2] + 5]]);
    if (live && t > 3) arrow(c, 84, mz - 1.6 * t, 84, mz + 1.6 * t, y, 5, 13);
    /* 圖 */
    axes(c, X0, X1 + 2, z0, 160, 130, 'ε', w);
    const fE = X => sum((X - X0) / kx) / M5 * amp, C = S.map(q => X0 + Math.sqrt(q) * kx), here = X0 + t * kx;
    C.forEach((X, i) => fade(c, clamp((here - X) / 15), () => { line(c, X, 134, X, 424, 'rgba(163,184,176,0.55)', 2, true); fitText(c, '①②③'[i], X, 114, 28, w, 40); }));
    if (u > 0.5) plot(c, fE, z0, X0, here, y, live);
    [0, 1].forEach(i => fade(c, clamp((here - C[i + 1]) / 20), () => { const m = (C[i] + C[i + 1]) / 2; arrow(c, m, 412, C[i] + 3, 412, w, 3, 11); arrow(c, m, 412, C[i + 1] - 3, 412, w, 3, 11); }));
    fade(c, clamp((here - C[2] - 30) / 20), () => fitText(c, tr('間隔變短', 'Shorter gaps'), C[0] - 16, 412, 24, w, 170, 'right'));
    fitText(c, tr('慢動作播放', 'Slow motion'), 342, 180, 23, d, 170, 'left');
    fitText(c, tr('幾乎沒有電流', 'Almost no current'), 336, 342, 22, d, 200, 'left'); fitText(c, tr('磁鐵近似自由落下', 'so nearly free fall'), 336, 374, 22, d, 200, 'left');
    fade(c, clamp((u - 6.2) * 2.5), () => fitText(c, tr('越落越快：波形一次比一次高，也一次比一次窄', 'Falling faster: each pulse is taller and narrower'), 593, 470, 26, y, 630));
  }

  W5.register('pulse', {canvas: 'cvs-pulse', steps: [9, 8, 9, 8.5, 8.5], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
