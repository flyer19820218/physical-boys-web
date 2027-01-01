/* ==================================================================
   work_4_incline_0101_v1.js ｜ 分頁四「把高度換成路」：斜面推升 vs 鉛直抬升、螺旋（捲起來的斜面）、樓梯與盤山公路
   純畫法：W4.incline(c, s)、W4.screw(c, s)、W4.apps(c, s)；力、功、進度都由 work_4.html 傳進來。
   ================================================================== */
(function (W4) {
  'use strict';
  const { COL, L, ss, lerp } = W4;

  /* s = { L 斜面長 m, h 高 m, W 物重, F 推力, pP 推的進度, lP 抬的進度, work 焦耳 } */
  W4.incline = function (c, s) {
    const GY = 350, M = 38, PL = 462, PR = 676, TOP = GY - s.h * M, SC = 0.5, CW = 72, CH = 50;
    W4.fit(c, L('同一個箱子、同一個高度：斜面推上去比較輕鬆，但路要走比較長', 'Same crate, same height: the ramp is easier, but the path is longer'), 24, 28, COL.white, 24, 'left', 912);
    /* 斜面照 L、h 的真實比例畫（1 m = 38 px）；滑桿可以調出 h ≥ L 這種搭不出來的斜面，那時角度停在 60° */
    const th = Math.asin(Math.min(s.h / s.L, Math.sin(Math.PI / 3))), ct = Math.cos(th), st = Math.sin(th), Lp = s.h * M / st, x0 = PL - Lp * ct;
    const at = q => q < 0 ? [x0 + q, GY] : q > Lp ? [PL + q - Lp, TOP] : [x0 + q * ct, GY - q * st];
    W4.floor(c, GY, 14, 946);

    /* 中間：卸貨平台（磚牆），兩邊共用，所以高度一定一樣 */
    c.save(); const pg = c.createLinearGradient(0, TOP, 0, GY); pg.addColorStop(0, '#5b7469'); pg.addColorStop(1, '#30483f'); c.fillStyle = pg; c.fillRect(PL, TOP, PR - PL, GY - TOP);
    c.beginPath(); c.rect(PL, TOP, PR - PL, GY - TOP); c.clip(); c.strokeStyle = 'rgba(13,32,26,0.5)'; c.lineWidth = 2; c.beginPath();
    for (let y = GY - 26, r = 0; y > TOP - 26; y -= 26, r++) { c.moveTo(PL, y); c.lineTo(PR, y); for (let x = PL + (r % 2 ? 28 : 56); x < PR; x += 56) { c.moveTo(x, y); c.lineTo(x, y + 26); } } c.stroke(); c.restore();
    c.fillStyle = '#d8b23c'; c.fillRect(PL, TOP, PR - PL, 8); c.strokeStyle = COL.line; c.lineWidth = 3; c.strokeRect(PL, TOP, PR - PL, GY - TOP);
    W4.dim(c, 632, GY - 2, 632, TOP + 10, COL.cyan); W4.text(c, `h = ${s.h} m`, 616, (GY + TOP) / 2 + 5, COL.cyan, 24, 'right');

    /* 左：木板斜面，黃線＝要走的路 L */
    c.save(); c.beginPath(); c.moveTo(x0, GY); c.lineTo(PL, TOP); c.lineTo(PL, GY); c.closePath(); c.fillStyle = 'rgba(255,224,102,0.09)'; c.fill(); c.restore();
    [0.45, 0.75].forEach(k => { const a = at(Lp * k); W4.line(c, [[a[0], a[1] + 12], [a[0], GY]], COL.line, 11); W4.line(c, [[a[0], a[1] + 12], [a[0], GY]], '#7a5429', 7); });
    c.save(); c.beginPath(); c.moveTo(x0, GY); c.lineTo(PL, TOP); c.lineTo(PL, TOP + 14 / ct); c.lineTo(x0 + 14 / st, GY); c.closePath(); c.fillStyle = '#8a6034'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke(); c.restore();
    for (let q = 16; q < Lp - 6; q += 22) { const a = at(q); if (a[1] + ct * 10 > GY - 3) continue; W4.line(c, [[a[0] + st * 3, a[1] + ct * 4], [a[0] + st * 9, a[1] + ct * 10]], '#4f3215', 3); }
    W4.line(c, [[x0, GY], [PL, TOP]], COL.yellow, 5);
    W4.text(c, `L = ${s.L} m`, Math.min((x0 + PL) / 2, PL - 60), GY + 30, COL.yellow, 24);

    /* 箱子：以後緣為準走完整條斜面，重心過了平台邊緣才翻平；March 在後面推 */
    const S = Lp * s.pP, o = S + CW - Lp, a = o <= CW / 2 ? th : th * (1 - ss((o - CW / 2) / (CW / 2))), rear = o <= CW / 2 ? at(S) : [PL - (CW - o) * Math.cos(a), TOP + (CW - o) * Math.sin(a)];
    W4.Person.rampPush(c, { GY, SC, th, a, S, rear, at, sweat: s.pP > 0 && s.pP < 1 ? s.F / 160 : 0 });
    W4.crate(c, rear[0], rear[1], CW, CH, a, '120 N', COL.cyan);
    const cs = Math.cos(a), sn = Math.sin(a), fl = 26 + s.F * 0.5, fx = rear[0] + cs * (CW + 5) - sn * CH * 0.5, fy = rear[1] - sn * (CW + 5) - cs * CH * 0.5;
    W4.arrow(c, fx, fy, fx + cs * fl, fy - sn * fl, COL.green, 8);
    W4.text(c, `F${L('推', 'push')} = ${s.F.toFixed(0)} N`, rear[0] - sn * CH + 20, Math.min(rear[1] - cs * CH, fy - sn * fl - 6) - 22, COL.green, 24, 'left');

    /* 右：March 站在平台上，用繩子把箱子直直拉上來 */
    const x = PR + CW / 2 + 8, rise = s.h * M * s.lP, y = GY - rise, px0 = PR - 10, hy0 = TOP - 33 * 1.85, ST = 28, u = rise / ST, on = s.lP > 0 && s.lP < 1;
    const hand = q => { const v = ((u + q) % 2 + 2) % 2; return v < 1 ? lerp(9, -ST + 9, v) : lerp(-ST + 9, 9, ss(v - 1)); }, out = q => { const v = ((u + q) % 2 + 2) % 2; return v >= 1 ? Math.sin(Math.PI * (v - 1)) * 5 : 0; };
    const far = [x, hy0 + hand(1)], near = [x, hy0 + hand(0)], hb = y - CH - 13, yt = Math.min(near[1], far[1]);
    if (s.lP > 0.01) W4.dash(c, x, GY, x, y, COL.coral, 4, [8, 7]);
    if (hb > yt) W4.rope(c, [[x, hb], [x, yt]], 4);
    W4.Person.hoist(c, { px0, TOP, SC, near, far, u, out, on }, cc => { if (hb > yt) W4.rope(cc, [[x, Math.max(near[1], far[1])], [x, yt - 3]], 4); W4.rope(cc, [[x, yt - 3], [x - 9, yt - 6], [px0 - 2, TOP - 30], [px0 - 14, TOP - 3]], 4); });
    W4.rope(c, [[x - 20, y - CH], [x, hb], [x + 20, y - CH]], 4); W4.crate(c, x - CW / 2, y, CW, CH, 0, '120 N', COL.coral);
    const ax = x + CW / 2 + 20, al = 26 + s.W * 0.5; W4.arrow(c, ax, y - 2, ax, y - 2 - al, COL.coral, 8); W4.text(c, `F${L('抬', 'lift')} = ${s.W} N`, ax + 18, y - al / 2 - 6, COL.coral, 24, 'left');

    W4.fit(c, L(`兩邊做的功都是 ${s.work} J —— 省下來的力，用長度補回去了`, `Both do ${s.work} J of work: the force you save is paid back in length`), 480, 418, COL.green, 24, 'center', 912);
  };

  /* ── 螺旋：把木條（直角三角形）捲到圓柱上，斜邊就變成螺紋 ── s = { prog 0..1 } */
  function thread(c, X, T, H, R, turns, total, col, w) {
    /* a＝從木條高的那一端算起已捲上的角度；正在捲入的那一點固定在圓柱左緣，先捲上的部分跟著圓柱轉過去 */
    const RY = R * 0.3, pitch = H / turns, seg = front => { const out = []; let cur = null; for (let a = 0; a <= total + 1e-6; a += 0.06) { const f = total - a - Math.PI / 2, on = Math.cos(f) > 0; if (on !== front) { cur = null; continue; } if (!cur) out.push(cur = []); cur.push([X + R * Math.sin(f), T + a / W4.TAU * pitch + RY * Math.cos(f)]); } return out.filter(q => q.length > 1); };
    seg(false).forEach(q => W4.line(c, q, 'rgba(255,224,102,0.22)', 2, [5, 6]));
    seg(true).forEach(q => { W4.line(c, q.map(p => [p[0], p[1] + 3]), 'rgba(8,20,15,0.75)', w + 4); W4.line(c, q, col, w); W4.line(c, q.map(p => [p[0], p[1] - w * 0.25]), 'rgba(255,255,255,0.5)', 1.4); });
  }
  const metal = (c, x0, x1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#46565a'); g.addColorStop(0.35, '#cfdadb'); g.addColorStop(0.6, '#93a3a6'); g.addColorStop(1, '#3a484b'); return g; };
  /* 真正的螺絲：牙距密或疏 */
  function bolt(c, x, y, h, R, n, col) {
    c.save(); c.lineJoin = 'round'; c.strokeStyle = COL.line; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - R, y); c.lineTo(x - R, y + h - 20); c.lineTo(x, y + h); c.lineTo(x + R, y + h - 20); c.lineTo(x + R, y); c.closePath(); c.fillStyle = metal(c, x - R, x + R); c.fill(); c.stroke();
    const p = (h - 22) / n; for (let i = 0; i < n; i++) { const yy = y + 8 + i * p; c.beginPath(); c.moveTo(x - R - 5, yy + p * 0.42 + 2); c.lineTo(x + R + 5, yy - 2); c.lineTo(x + R, yy + 4); c.lineTo(x - R, yy + p * 0.42 + 8); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.8; c.stroke(); }
    c.lineWidth = 3; c.beginPath(); c.moveTo(x - R - 12, y - 4); c.quadraticCurveTo(x, y - 26, x + R + 12, y - 4); c.lineTo(x + R, y + 3); c.lineTo(x - R, y + 3); c.closePath(); c.fillStyle = metal(c, x - R - 12, x + R + 12); c.fill(); c.stroke(); W4.line(c, [[x - 7, y - 13], [x + 7, y - 13]], COL.line, 4); c.restore();
  }
  W4.screw = function (c, s) {
    const p = s.prog, CX = 590, R = 36;
    W4.fit(c, L('螺旋就是「捲起來的斜面」：斜面愈緩、螺紋就愈密', 'A screw is a rolled-up incline: the gentler the slope, the finer the thread'), 24, 28, COL.white, 24, 'left', 912);
    const row = o => {
      const { by, tw, th, turns, col } = o, xr = CX - R, x0 = xr - tw, dx = tw * p, T = by - th;
      /* 原來的木條留一圈虛線 */
      if (p > 0.01) { c.save(); c.setLineDash([6, 7]); c.strokeStyle = 'rgba(255,224,102,0.32)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, by); c.lineTo(xr, by); c.lineTo(xr, T); c.closePath(); c.stroke(); c.restore(); }
      /* 圓柱 */
      const RY = R * 0.3; c.save(); c.beginPath(); c.moveTo(CX - R, T - 12); c.lineTo(CX - R, by + 12); c.ellipse(CX, by + 12, R, RY, 0, Math.PI, 0, true); c.lineTo(CX + R, T - 12); c.closePath(); c.fillStyle = metal(c, CX - R, CX + R); c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.ellipse(CX, T - 12, R, RY, 0, 0, W4.TAU); c.fillStyle = '#dbe5e4'; c.fill(); c.stroke();
      const m = turns * W4.TAU * p; W4.line(c, [[CX, T - 12], [CX + R * 0.8 * Math.sin(m), T - 12 + RY * 0.8 * Math.cos(m)]], '#46565a', 3); c.restore();   /* 頂面刻線：看得出圓柱在自轉 */
      if (p > 0) thread(c, CX, T, th, R, turns, turns * W4.TAU * p, col, 5);
      /* 木條：往右送進圓柱，已捲上的部分不再畫 */
      if (p < 0.999) { c.save(); c.beginPath(); c.rect(0, T - 12, xr, th + 24); c.clip(); c.translate(dx, 0); c.beginPath(); c.moveTo(x0, by); c.lineTo(xr, by); c.lineTo(xr, T); c.closePath(); c.fillStyle = '#7d5a2e'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
        c.clip(); for (let i = 1; i < 5; i++) W4.line(c, [[x0, by - th * i / 5], [xr, by - th * i / 5 + 2]], 'rgba(40,22,8,0.4)', 1.5); c.restore();
        c.save(); c.beginPath(); c.rect(0, T - 12, xr, th + 24); c.clip(); W4.line(c, [[x0 + dx, by], [xr + dx, T]], col, 6); c.restore(); }
      W4.text(c, o.name, 24, o.ny, col, 24, 'left'); W4.text(c, o.tag, CX + 130, T - 36, col, 22);
      if (p > 0.3) { const pt = th / turns, y1 = T + pt * 0.25, X = CX + R + 26; [y1, y1 + pt].forEach(y => W4.dash(c, CX + R + 4, y, X + 10, y, 'rgba(255,128,64,0.8)', 2, [5, 4])); if (pt > 24) W4.dim(c, X, y1, X, y1 + pt, COL.coral); else { W4.arrow(c, X, y1 - 20, X, y1 - 1, COL.coral, 3); W4.arrow(c, X, y1 + pt + 20, X, y1 + pt + 1, COL.coral, 3); } W4.text(c, L('螺距 d', 'pitch d'), X + 18, y1 + pt / 2, COL.coral, 22, 'left'); }
      bolt(c, 884, T - 8, th + 30, 13, turns === 6 ? 8 : 3, col);
    };
    row({ by: 178, tw: 372, th: 84, turns: 6, col: COL.yellow, ny: 84, name: L('緩斜面：斜邊長', 'Gentle: long slope'), tag: L('捲 6 圈 → 螺距小 → 省力', '6 turns → fine pitch → less force') });
    row({ by: 356, tw: 124, th: 84, turns: 2, col: COL.coral, ny: 262, name: L('陡斜面：斜邊短', 'Steep: short slope'), tag: L('捲 2 圈 → 螺距大 → 費力', '2 turns → coarse pitch → more force') });
    if (p > 0) W4.text(c, p < 0.99 ? L('捲動中……', 'winding…') : L('兩根柱子一樣高 —— 爬完的高度相同', 'Same cylinder, same height'), 24, 318, COL.white, 22, 'left');
    W4.fit(c, L('斜邊愈長愈緩 → 圈數愈多、螺距愈小 → 愈省力，但要轉愈多圈', 'Longer, gentler slope: more turns, finer pitch, less force'), 480, 418, COL.green, 24, 'center', 912);
  };

  /* ── 樓梯與盤山公路 ── s = { climb 樓梯進度 0..1, car 車在山路上的位置 0..1 } */
  W4.apps = function (c, s) {
    W4.fit(c, L('樓梯是切成一階一階的斜面；盤山公路是攤在山上的螺旋', 'Stairs are a chopped-up incline; a mountain road is a screw laid on a hill'), 24, 28, COL.white, 24, 'left', 912);
    W4.divider(c, 480, 66, 390);
    /* 左：樓梯 */
    const GY = 366, N = 12, RUN = 26, RISE = 15.5, X = 86, TOP = GY - N * RISE, xe = 462;
    W4.text(c, L('樓梯 = 斜面切成一階一階', 'Stairs = a chopped-up incline'), 24, 74, COL.yellow, 22, 'left'); W4.text(c, L('虛線就是它等效的斜坡', 'dashed = equivalent ramp'), 24, 106, COL.green, 22, 'left');
    const P = [[X + RUN / 2, GY]]; for (let k = 1; k <= N; k++) P.push([X + (k - 0.5) * RUN, GY - k * RISE], [X + (k + 0.5) * RUN, GY - k * RISE]); P[P.length - 1][0] = xe;
    c.save(); c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineTo(xe, GY); c.closePath(); const g = c.createLinearGradient(0, TOP, 0, GY); g.addColorStop(0, '#5b7469'); g.addColorStop(1, '#2c443b'); c.fillStyle = g; c.fill(); c.restore();
    /* 遠側扶手 */
    c.save(); c.globalAlpha = 0.6; for (let k = 0; k <= N; k += 2) { const x = X + k * RUN, y = GY - k * RISE; W4.line(c, [[x, y], [x, y - 48]], '#8aa79b', 3); } W4.line(c, [[X, GY - 48], [X + N * RUN, TOP - 48], [xe - 6, TOP - 48]], '#8aa79b', 5); c.restore();
    W4.line(c, [[20, GY], [X + RUN / 2, GY]], '#c9d6cf', 3); W4.line(c, P, COL.yellow, 4);
    W4.dash(c, X + RUN / 2, GY, X + (N + 0.5) * RUN, TOP, COL.green, 4, [9, 7]);
    W4.dim(c, 446, GY - 2, 446, TOP + 4, COL.cyan); W4.text(c, L('同樣的高度', 'same height'), 432, GY - 22, COL.cyan, 22, 'right');
    W4.Person.climb(c, { X, GY, SC: 0.44, RUN, RISE, N, prog: s.climb, t: 20 });

    /* 右：盤山公路——繞在圓錐形山上的螺線 */
    const M = { x: 706, base: 356, top: 146, R: 164, sq: 0.27 }, LAPS = 4;
    W4.text(c, L('盤山公路 = 繞在山上的螺旋', 'Mountain road = a screw on a hill'), 502, 74, COL.yellow, 22, 'left'); W4.text(c, L('繞到山的另一面就看不見了（淡虛線）', 'the far side of each lap is hidden'), 502, 106, COL.green, 22, 'left');
    const road = q => { const a = q * LAPS * W4.TAU + Math.PI / 2, r = M.R * (1 - q) * 0.93, y = M.base - (M.base - M.top - 10) * q; return { x: M.x + r * Math.cos(a), y: y + r * M.sq * Math.sin(a), front: Math.sin(a) > 0, a, r }; };
    const segs = front => { const out = []; let cur = null; for (let q = 0; q <= 1.0001; q += 0.0025) { const p = road(q); if (p.front !== front) { cur = null; continue; } if (!cur) out.push(cur = []); cur.push([p.x, p.y, q]); } return out.filter(q => q.length > 1); };
    c.save(); c.beginPath(); c.moveTo(M.x - M.R, M.base); c.lineTo(M.x - 13, M.top); c.lineTo(M.x + 13, M.top); c.lineTo(M.x + M.R, M.base); c.ellipse(M.x, M.base, M.R, M.R * M.sq, 0, 0, Math.PI); c.closePath();
    const mg = c.createLinearGradient(M.x - M.R, 0, M.x + M.R, 0); mg.addColorStop(0, '#3f7358'); mg.addColorStop(0.42, '#356049'); mg.addColorStop(1, '#1c3a2d'); c.fillStyle = mg; c.fill(); c.strokeStyle = '#8fb3a3'; c.lineWidth = 3; c.stroke(); c.clip();
    c.fillStyle = 'rgba(10,30,22,0.22)'; [[-70, 330, 62], [20, 300, 50], [80, 345, 58], [-20, 240, 34], [34, 220, 26]].forEach(r => { c.beginPath(); c.moveTo(M.x + r[0], r[1] - r[2]); c.lineTo(M.x + r[0] + r[2] * 0.6, r[1]); c.lineTo(M.x + r[0] + r[2] * 0.1, r[1] - 6); c.closePath(); c.fill(); }); c.restore();
    segs(false).forEach(q => W4.line(c, q, 'rgba(255,224,102,0.36)', 2.5, [5, 7]));
    segs(true).forEach(q => { W4.line(c, q, COL.line, 16); W4.line(c, q, '#59645f', 12); W4.line(c, q, COL.yellow, 3); });
    /* 樹：種在兩層路之間 */
    [[0.13, 0.36], [0.15, 0.16], [0.38, 0.30], [0.36, 0.12], [0.14, 0.26]].forEach(t => { const a = t[1] * W4.TAU, r = M.R * (1 - t[0]) * 0.86, x = M.x + r * Math.cos(a), y = M.base - (M.base - M.top - 10) * t[0] + r * M.sq * Math.sin(a) - 1; W4.line(c, [[x, y], [x, y - 6]], '#6b4a27', 4); c.beginPath(); c.moveTo(x, y - 25); c.lineTo(x + 8, y - 5); c.lineTo(x - 8, y - 5); c.closePath(); c.fillStyle = '#4fc08d'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 1.6; c.stroke(); });
    /* 山頂小屋 */
    c.strokeStyle = COL.line; c.lineWidth = 2; c.fillStyle = '#e8e0cf'; c.fillRect(M.x - 13, M.top - 16, 26, 18); c.strokeRect(M.x - 13, M.top - 16, 26, 18); c.fillStyle = '#7d5229'; c.fillRect(M.x - 4, M.top - 9, 8, 11); c.beginPath(); c.moveTo(M.x - 19, M.top - 15); c.lineTo(M.x, M.top - 31); c.lineTo(M.x + 19, M.top - 15); c.closePath(); c.fillStyle = COL.coral; c.fill(); c.stroke();
    /* 車：沿著山路往上開；繞到背面就跟著看不見 */
    const k = road(s.car), k2 = road(Math.min(1, s.car + 0.002)), dirx = k2.x >= k.x ? 1 : -1, sz = 0.72 + 0.28 * k.r / M.R;
    c.save(); c.globalAlpha = k.front ? 1 : 0.28; c.translate(k.x, k.y + 3); c.scale(dirx * sz, sz); c.rotate(Math.max(-0.5, Math.min(0.5, Math.atan2(k2.y - k.y, Math.abs(k2.x - k.x) + 1e-6)))); c.lineJoin = 'round'; c.strokeStyle = COL.line; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-19, -4); c.lineTo(-19, -12); c.lineTo(-13, -14); c.lineTo(-8, -23); c.lineTo(6, -23); c.lineTo(12, -14); c.lineTo(19, -12); c.lineTo(19, -4); c.closePath(); c.fillStyle = COL.coral; c.fill(); c.stroke();
    c.fillStyle = '#cfeefa'; c.beginPath(); c.moveTo(-10, -14); c.lineTo(-6, -20.5); c.lineTo(-1, -20.5); c.lineTo(-1, -14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1.5, -14); c.lineTo(1.5, -20.5); c.lineTo(5, -20.5); c.lineTo(9, -14); c.closePath(); c.fill();
    [-11, 11].forEach(x => { c.beginPath(); c.arc(x, -4, 5, 0, W4.TAU); c.fillStyle = '#1b2422'; c.fill(); c.stroke(); c.beginPath(); c.arc(x, -4, 2, 0, W4.TAU); c.fillStyle = '#c9d6cf'; c.fill(); }); c.restore();
    W4.dim(c, 908, M.base, 908, M.top, COL.cyan); c.save(); c.translate(932, (M.base + M.top) / 2); c.rotate(-Math.PI / 2); W4.text(c, L('爬上同樣的山頂', 'same summit'), 0, 0, COL.cyan, 22); c.restore();

    W4.fit(c, L('兩個都在做同一件事：把陡的高度，換成長一點但好走的路', 'Both trade a steep climb for a longer, easier path'), 480, 418, COL.green, 24, 'center', 912);
  };
})(window.W4);
