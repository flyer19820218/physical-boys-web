/* ==================================================================
   work_2_kinetic_0101_v1.js ｜ 分頁一「動能對決台」的畫面（window.W2Kinetic.draw）
   依賴：work_2_common_0101_v1.js、work_2_person_0101_v1.js（騎士瑪爾斯）。
   只負責畫：質量、速率、煞車距離、停車時間全部由 work_2.html 的 K1／kCarA／kCarB 給，這裡不算物理。
   只比質量：三種車用同一個比例尺（每公尺 50 px）畫，一起往右開，路景以相同速度後退。
   只比速率：前輪壓到「起煞點」開始煞車；煞車痕＝前輪走過的距離，每公尺 4 px（車身另外放大畫）。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.W2A, { COL, TAU, cl, hash, rr } = A;
  const X0 = 190, X1 = 990, PXM = 4, LINE = 290;

  function wheel(c, x, y, r, ang, kind) {
    c.save(); c.translate(x, y); c.fillStyle = '#14191d'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = '#4b545c'; c.stroke();
    c.rotate(ang); c.fillStyle = kind === 'truck' ? '#aeb6bb' : '#c9d1d6'; c.beginPath(); c.arc(0, 0, r * 0.62, 0, TAU); c.fill();
    c.strokeStyle = '#59636b'; c.lineWidth = r * 0.16;
    if (kind === 'truck') { c.fillStyle = '#59636b'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(i * TAU / 6) * r * 0.4, Math.sin(i * TAU / 6) * r * 0.4, r * 0.09, 0, TAU); c.fill(); } }
    else for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 5) * r * 0.56, Math.sin(i * TAU / 5) * r * 0.56); c.stroke(); }
    c.fillStyle = '#59636b'; c.beginPath(); c.arc(0, 0, r * 0.17, 0, TAU); c.fill(); c.restore();
  }
  const shadow = (c, x, y, w) => { c.save(); c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(x + w / 2, y + 2, w * 0.54, 6, 0, 0, TAU); c.fill(); c.restore(); };

  /* 小客車：長 4.2 m、高 1.45 m；(x, y)＝車尾貼地點，s＝每公尺幾 px */
  const CAR = { L: 4.2, H: 1.45, ax: [0.85, 3.4], r: 0.33 };
  function car(c, x, y, s, col, o) {
    o = o || {}; shadow(c, x, y, CAR.L * s);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.save(); if (o.dive) { c.translate(CAR.ax[1], -0.3); c.rotate(o.dive); c.translate(-CAR.ax[1], 0.3); }
    const body = new Path2D('M.06 -.36 C-.02 -.6 .0 -.86 .1 -.92 C.35 -.98 .5 -1.0 .62 -1.02 C.9 -1.3 1.1 -1.44 1.45 -1.45 L2.2 -1.45 C2.6 -1.44 2.85 -1.2 3.12 -.98 C3.6 -.93 3.95 -.87 4.08 -.74 C4.2 -.62 4.22 -.45 4.16 -.32 C4.1 -.25 3.95 -.22 3.8 -.22 L.3 -.22 C.15 -.22 .1 -.27 .06 -.36 Z');
    const g = c.createLinearGradient(0, -1.45, 0, -0.2); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]);
    c.fillStyle = g; c.fill(body); c.lineWidth = 0.045; c.strokeStyle = '#0b1512'; c.stroke(body);
    c.fillStyle = '#16262c'; c.fill(new Path2D('M.86 -1.02 C1.08 -1.25 1.22 -1.34 1.48 -1.35 L1.78 -1.35 L1.78 -1.0 Z M1.88 -1.35 L2.18 -1.35 C2.46 -1.34 2.66 -1.18 2.86 -.99 L1.88 -1.0 Z'));
    c.fillStyle = 'rgba(190,230,240,.32)'; c.fill(new Path2D('M1.2 -1.02 L1.45 -1.34 L1.6 -1.34 L1.36 -1.02 Z M2.1 -1.0 L2.3 -1.33 L2.42 -1.27 L2.27 -1.0 Z'));
    c.strokeStyle = 'rgba(8,18,16,.55)'; c.lineWidth = 0.03; c.stroke(new Path2D('M1.83 -1.36 L1.83 -.36 M.9 -1.0 C.82 -.7 1.1 -.4 1.28 -.34 M2.92 -.96 C2.98 -.7 2.95 -.5 2.88 -.34'));
    c.stroke(new Path2D('M1.6 -.82 L1.75 -.82 M2.6 -.82 L2.75 -.82')); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0.25, -0.9, 3.6, 0.03);
    c.fillStyle = '#fff3bf'; c.fill(new Path2D('M3.86 -.78 C4.0 -.76 4.1 -.7 4.14 -.6 L3.88 -.62 Z')); c.fillStyle = o.brake ? '#ff3b30' : '#8f2a2a'; c.fill(new Path2D('M.07 -.86 L.3 -.88 L.27 -.68 L.04 -.66 Z')); c.restore();
    if (o.brake) A.glow(c, 0.08, -0.77, 0.75, '255,60,48', 0.75);
    c.fillStyle = '#0c1417'; CAR.ax.forEach(a => { c.beginPath(); c.arc(a, -0.33, 0.42, Math.PI, 0); c.fill(); });
    CAR.ax.forEach(a => wheel(c, a, -CAR.r, CAR.r, o.spin || 0)); c.restore();
  }
  /* 大卡車（廂型貨車）：長 6.4 m、高 2.7 m */
  const TRUCK = { L: 6.4, H: 2.7, r: 0.45 };
  function truck(c, x, y, s, o) {
    o = o || {}; shadow(c, x, y, TRUCK.L * s); c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#2a3338'; c.fillRect(0.1, -0.86, 6.1, 0.3);
    let g = c.createLinearGradient(0, -2.7, 0, -0.8); g.addColorStop(0, '#eef2ee'); g.addColorStop(1, '#b4c0bd'); c.fillStyle = g; c.strokeStyle = '#0b1512'; c.lineWidth = 0.05; rr(c, 0.05, -2.7, 4.45, 1.9, 0.08); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,60,60,.28)'; c.lineWidth = 0.03; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0.05 + i * 0.556, -2.64); c.lineTo(0.05 + i * 0.556, -0.86); c.stroke(); }
    c.fillStyle = '#2f9fcc'; c.fillRect(0.08, -1.95, 4.39, 0.4);
    const cab = new Path2D('M4.62 -.5 L4.62 -2.15 C4.62 -2.3 4.7 -2.36 4.82 -2.36 L5.55 -2.36 C5.8 -2.36 5.95 -2.25 6.04 -2.0 L6.26 -1.35 C6.34 -1.2 6.36 -1.1 6.36 -.95 L6.36 -.5 C6.36 -.42 6.3 -.38 6.22 -.38 L4.72 -.38 C4.66 -.38 4.62 -.42 4.62 -.5 Z');
    g = c.createLinearGradient(0, -2.4, 0, -0.4); g.addColorStop(0, '#6fdcff'); g.addColorStop(1, '#2585ad'); c.fillStyle = g; c.fill(cab); c.lineWidth = 0.05; c.stroke(cab); c.strokeStyle = '#0b1512'; c.stroke(cab);
    c.fillStyle = '#16262c'; c.fill(new Path2D('M5.0 -2.12 L5.5 -2.12 C5.7 -2.12 5.8 -2.05 5.87 -1.88 L6.05 -1.36 L5.0 -1.36 Z')); c.fillStyle = 'rgba(190,230,240,.3)'; c.fill(new Path2D('M5.2 -1.36 L5.45 -2.12 L5.6 -2.11 L5.36 -1.36 Z'));
    c.strokeStyle = 'rgba(8,18,16,.5)'; c.lineWidth = 0.035; c.stroke(new Path2D('M4.9 -2.2 L4.9 -.5 M5.02 -1.15 L5.2 -1.15')); c.fillStyle = '#20292d'; c.fillRect(6.1, -0.62, 0.3, 0.24); c.fillStyle = '#fff3bf'; c.fillRect(6.2, -0.98, 0.15, 0.2); c.fillStyle = '#8f2a2a'; c.fillRect(0.02, -0.84, 0.12, 0.22);
    c.fillStyle = '#0c1417'; [1.15, 5.45].forEach(a => { c.beginPath(); c.arc(a, -0.45, 0.55, Math.PI, 0); c.fill(); });
    [1.15, 5.45].forEach(a => wheel(c, a, -TRUCK.r, TRUCK.r, o.spin || 0, 'truck')); c.restore();
  }
  /* 腳踏車＋瑪爾斯：單位＝瑪爾斯的局部座標（全身 250）。原點＝五通下方地面 */
  const MU = 149;   /* 1 公尺＝149 單位 */
  function bike(c, x, y, s, turn) {
    const k = s / MU, R = 50, RX = -64, FX = 92, BB = [0, -43], SAD = [-26, -126], HB = [62, -150], CR = 22;
    c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(14, 4, 140, 11, 0, 0, TAU); c.fill();
    const foot = ph => { const a = turn + ph, px = BB[0] + Math.cos(a) * CR, py = BB[1] + Math.sin(a) * CR; return { px, py, at: [px - 11, py - 13], a: 0.12 + 0.1 * Math.sin(a) }; };
    const n = foot(0), f = foot(Math.PI);
    const line = (P, col, w) => { c.strokeStyle = '#0b1512'; c.lineWidth = w + 5; const go = () => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }; go(); c.strokeStyle = col; c.lineWidth = w; go(); };
    const crank = q => { line([BB, [q.px, q.py]], '#b9c2c7', 5); line([[q.px - 9, q.py], [q.px + 9, q.py]], '#4b545c', 5); };
    crank(f); root.W2Person.ride(c, { n, f, far: true });            /* 先畫一次：遠側的腿和手臂在車架後面 */
    [RX, FX].forEach(wx => {
      c.save(); c.translate(wx, -R); c.strokeStyle = '#0b1512'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R - 4, 0, TAU); c.stroke(); c.strokeStyle = '#5a656c'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#d5dcdf'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, R - 9, 0, TAU); c.stroke();
      c.rotate(turn * 2); c.strokeStyle = 'rgba(220,230,232,.75)'; c.lineWidth = 1.4; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 10) * (R - 10), Math.sin(i * TAU / 10) * (R - 10)); c.stroke(); } c.restore();
    });
    const RED = '#33cc99'; line([[RX, -R], BB, [-24, -112], [RX, -R]], RED, 6); line([BB, [66, -112], [-22, -106]], RED, 7); line([[FX, -R], [66, -112], [60, -138]], '#d5dcdf', 6); line([[-24, -112], [-27, -124]], '#d5dcdf', 5);
    line([[60, -138], [48, -150], [66, -154]], '#2a3338', 6); line([[-44, -127], [-10, -126]], '#2a3338', 9); c.fillStyle = '#b9c2c7'; c.beginPath(); c.arc(BB[0], BB[1], 11, 0, TAU); c.fill(); c.strokeStyle = '#0b1512'; c.lineWidth = 2; c.stroke();
    crank(n); root.W2Person.ride(c, { n, f, far: false });           /* 再畫一次：近側的腿跨過車架 */
    root.W2Person.helmet(c); c.restore();
  }
  const BIKE = { back: -114 / MU, front: 142 / MU, H: 1.72 };

  /* 路景：scroll＝已經後退多少 px。輪子貼在 road 上 */
  function scene(c, y0, y1, road, scroll, seed, pave) {
    c.save(); rr(c, X0, y0, X1 - X0, y1 - y0, 14); c.clip();
    const g = c.createLinearGradient(0, y0, 0, road); g.addColorStop(0, '#102a28'); g.addColorStop(1, '#1b4038'); c.fillStyle = g; c.fillRect(X0, y0, X1 - X0, y1 - y0);
    const wrap = (x, p) => ((x % p) + p) % p, P = 1100;
    c.fillStyle = '#17362f'; c.beginPath(); c.moveTo(X0, road); for (let x = X0; x <= X1 + 10; x += 10) { const u = x + scroll * 0.25 + seed * 300; c.lineTo(x, road - 48 - 16 * Math.sin(u / 90) - 9 * Math.sin(u / 41)); } c.lineTo(X1, road); c.fill();
    for (let i = 0; i < 9; i++) {
      const x = X0 - 90 + wrap(i * P / 9 + hash(i + seed * 20) * 50 - scroll, P), t = i % 3, by = road - 14;
      if (t === 0) { const w = 64 + 30 * hash(i + 5 + seed), h = 46 + 36 * hash(i + 9 + seed); c.fillStyle = '#23443d'; c.fillRect(x, by - h, w, h); c.fillStyle = '#2d554b'; c.fillRect(x - 3, by - h - 4, w + 6, 5); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 24); b++) { c.fillStyle = hash(i * 9 + a * 3 + b) > 0.55 ? 'rgba(255,224,102,.38)' : 'rgba(10,26,22,.7)'; c.fillRect(x + 9 + a * (w - 18) / 3, by - h + 10 + b * 23, 11, 12); } }
      else A.tree(c, x, by, 0.8 + 0.35 * hash(i + 2 + seed), 0.9);
    }
    c.fillStyle = '#3a4d47'; c.fillRect(X0, road - 14, X1 - X0, 4); c.fillStyle = '#4d625b'; c.fillRect(X0, road - 11, X1 - X0, 3);
    c.fillStyle = pave || '#2b3336'; c.fillRect(X0, road - 8, X1 - X0, 36); c.fillStyle = 'rgba(246,243,234,.3)'; c.fillRect(X0, road - 8, X1 - X0, 2); c.fillRect(X0, road + 26, X1 - X0, 2);
    return () => { c.restore(); c.save(); c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,.4)'; rr(c, X0, y0, X1 - X0, y1 - y0, 14); c.stroke(); c.restore(); };
  }
  const RED = ['#7df0c4', '#33cc99', '#1c7d5f'], BLUE = ['#9be8ff', '#4dd2ff', '#2380a5'];

  /* 左欄：哪一台、是什麼車、現在的動能 */
  function side(c, y0, tone, badge, name, K, k, now) {
    A.pill(c, badge, 12, y0 + 22, tone, 22, 'left'); A.label(c, name, 14, y0 + 62, COL.white, 22, 'left');
    A.label(c, now ? root.tr('現在動能 K', 'Energy K now') : root.tr('動能 K', 'Energy K'), 14, y0 + 104, COL.K, 22, 'left'); A.label(c, K, 14, y0 + 134, COL.K, 22, 'left'); A.hbar(c, 14, y0 + 156, 160, 20, k, COL.K);
  }
  /* s：{ mode, A, B, dA, dB, vA, vB, braked, t（秒，給行駛中的車輪和路景用） } */
  function draw(c, s) {
    const tr = root.tr, fmtJ = root.W2fmtJ, fmtX = root.W2fmtX, W = 1000, H = 460; A.clear(c, W, H);
    const mass = s.mode === 'mass', KE = (q, v) => 0.5 * q.m * v * v, KA = KE(s.A, s.A.v), KB = KE(s.B, s.B.v), mx = Math.max(KA, KB);
    const nA = KE(s.A, s.vA), nB = KE(s.B, s.vB), stop = s.braked && s.vA < 0.01 && s.vB < 0.01;
    A.pill(c, mass ? tr('兩車速率相同，只有質量不同', 'Same speed, different mass') : tr('兩車質量相同，只有速率不同', 'Same mass, different speed'), 190, 24, COL.yellow, 22, 'left');
    const rk = fmtX(KB / KA);
    A.pill(c, mass ? tr('質量 ' + fmtX(s.B.m / s.A.m) + ' → 動能 ' + rk, 'mass ' + fmtX(s.B.m / s.A.m) + ' → K ' + rk)
      : tr('速率 ' + fmtX(s.B.v / s.A.v) + ' → 動能 ' + rk, 'speed ' + fmtX(s.B.v / s.A.v) + ' → K ' + rk) + (stop ? tr(' → 煞車距離 ' + rk, ' → distance ' + rk) : ''), 990, 24, COL.K, 22, 'right');
    [[s.A, s.dA, s.vA, 50, 'A', COL.green, RED, nA], [s.B, s.dB, s.vB, 256, 'B', COL.teal, BLUE, nB]].forEach((q, i) => {
      const [v, d, vn, y0, id, tone, paint, K] = q, y1 = y0 + 198;
      side(c, y0, tone, (tr(id + '：', id + ': ')) + (mass ? v.m + ' kg' : v.v + ' m/s'), tr(v.name.zh, v.name.en), fmtJ(K) + ' J', K / mx, s.braked);
      if (mass) {
        const road = y1 - 34, S = 50, scroll = s.t * 150, done = scene(c, y0, y1, road, scroll, 0), mid = 520, spin = scroll / S / 0.35;
        c.fillStyle = 'rgba(255,224,102,.6)'; for (let k = 0; k < 9; k++) { const x = X0 - 100 + (((k * 110 - scroll) % 990) + 990) % 990; c.fillRect(x, road + 14, 56, 4); }
        let L, F, top;
        if (v.shape === 'bike') { bike(c, mid, road + 4, S, scroll / S * 1.45); L = mid + BIKE.back * S; F = mid + BIKE.front * S; top = road - 40; }
        else if (v.shape === 'car') { L = mid - CAR.L * S / 2; car(c, L, road + 4, S, paint, { spin }); F = L + CAR.L * S; top = road - 36; }
        else { L = mid - TRUCK.L * S / 2; truck(c, L, road + 4, S, { spin: scroll / S / 0.45 }); F = L + TRUCK.L * S; top = road - 66; }
        c.save(); c.lineCap = 'round'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(246,243,234,' + (0.34 - k * 0.06) + ')'; const u = ((s.t * 1.7 + k * 0.37) % 1) * 26; c.beginPath(); c.moveTo(L - 16 - u, road - 14 - k * 14); c.lineTo(L - 52 - u - k * 5, road - 14 - k * 14); c.stroke(); } c.restore();
        A.arrow(c, F + 14, top, F + 104, top, COL.teal, 6, 18); A.pill(c, vn.toFixed(0) + ' m/s', F + 116, top, COL.teal, 22, 'left'); done();
      } else {
        const road = y0 + 112, S = 28, done = scene(c, y0, y1, road, 0, i ? 2 : 1, '#59656a'), wf = CAR.ax[1] * S, x = LINE - wf + d * PXM, nose = x + CAR.L * S, front = LINE + d * PXM;
        /* 路面刻度：每格 10 m，從起煞點量起 */
        c.strokeStyle = 'rgba(246,243,234,.55)'; for (let m = 0; m <= 170; m += 10) { const X = LINE + m * PXM; c.lineWidth = m % 40 ? 2 : 3.5; c.beginPath(); c.moveTo(X, road + 28); c.lineTo(X, road + (m % 40 ? 19 : 13)); c.stroke(); }
        if (d > 0.05) {   /* 煞車痕：前輪從起煞點拖到現在的位置 */
          c.save(); c.fillStyle = '#080b0c'; c.fillRect(LINE, road + 2, d * PXM, 7); c.fillStyle = 'rgba(8,11,12,.75)'; c.fillRect(LINE + 3, road - 5, Math.max(0, d * PXM - 3), 4);
          c.fillStyle = 'rgba(255,255,255,.08)'; for (let X = LINE; X < front; X += 9) c.fillRect(X, road + 5, 4, 1.5); c.restore();
        }
        A.dash(c, LINE, y0 + (i ? 4 : 40), LINE, road + 30, COL.yellow, 3);
        const stopk = s.braked ? vn / v.v : 0;
        if (s.braked && vn > 0.05) for (let k = 0; k < 9; k++) { const u = (d * 0.35 + k / 9) % 1, a = 0.34 * (1 - u) * Math.min(1, stopk * 2); CAR.ax.forEach(ax => { c.fillStyle = 'rgba(214,222,220,' + a + ')'; c.beginPath(); c.arc(x + ax * S - 8 - u * 46 - hash(k) * 8, road - 3 - u * 16 * hash(k + 7), 4 + u * 11, 0, TAU); c.fill(); }); }
        car(c, x, road + 4, S, paint, { brake: s.braked, dive: s.braked ? 0.03 * Math.min(1, stopk * 3) : 0 });
        if (!s.braked) { c.strokeStyle = 'rgba(246,243,234,.4)'; c.lineWidth = 2.5; for (let k = 0; k < Math.min(3, 1 + s.B.v / 20 * i); k++) { c.beginPath(); c.moveTo(X0 + 8, road - 34 + k * 11); c.lineTo(X0 + 4 + (x - X0) * 0.8, road - 34 + k * 11); c.stroke(); } }
        if (vn > 0.3) {
          const L = Math.min(170, vn * 4), over = nose + 24 + L > 860, ay = over ? road - 58 : road - 22, ax = over ? Math.min(nose - 60, 866 - L) : nose + 12;
          A.arrow(c, ax, ay, ax + L, ay, COL.teal, 6, 18); A.pill(c, vn.toFixed(0) + ' m/s', ax + L + 10, ay, COL.teal, 22, 'left', 0, 986);
        } else if (nose < 800) A.pill(c, tr('已停止', 'stopped'), nose + 14, road - 22, COL.white, 22, 'left', 0, 986);
        else A.pill(c, tr('已停止', 'stopped'), 984, road - 60, COL.white, 22, 'right', 0, 986);
        if (d > 0.2) {
          const y = road + 58; c.strokeStyle = COL.white; c.lineWidth = 2; c.beginPath(); c.moveTo(LINE, y - 9); c.lineTo(LINE, y + 9); c.stroke();
          A.arrow(c, LINE, y, front, y, COL.white, 3, 12); A.pill(c, 'd = ' + d.toFixed(0) + ' m', front + 14, y, COL.white, 22, 'left', 0, 984);
        }
        if (!i) A.pill(c, tr('起煞點', 'brake here'), LINE, y0 + 24, COL.yellow, 22, 'center', 196);
        if (!i) A.label(c, tr('地面每格 10 m（車身放大畫）', 'Road marks: every 10 m (cars enlarged)'), 978, y0 + 24, COL.dim, 22, 'right');
        done();
      }
    });
  }
  root.W2Kinetic = { draw };
})(window);
