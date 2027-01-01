/* ==================================================================
   work_1_climb_0101_v1.js ｜ 分頁四 rpCanvas（直接舉起／斜面推上平台）與分頁六 pwCanvas（March 與 April 爬樓梯）
   純畫法：W1.ramp(c, s)、W1.race(c, s)；施力、路長、功率都由 work_1.html 傳進來。
   ================================================================== */
(function (W1) {
  'use strict';
  const { COL, L, ss, lerp, cl } = W1;

  /* s = { route, p, F, W, WEIGHT, HGT, done, routes:{key:{L,color,zh,en,F}}, geom(key) } */
  W1.ramp = function (c, s) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    const g = s.geom(s.route), GY = g.GY, TOP = g.TOP, PL = g.PLX, SC = 0.54, CW = 84, CH = 54, lift = s.route === 'lift', R = s.routes[s.route];
    W1.meter(c, 40, 40, 290, s.F / s.WEIGHT, R.color, L('施力計', 'Force meter'), Math.round(s.F) + ' N');
    W1.meter(c, 372, 40, 290, s.W / 900, COL.yellow, L('焦耳計', 'Joule meter'), Math.round(s.W) + ' J');

    /* 左側：三條路線對照表（跑完的才填上功） */
    const px = 30, py = 142, pw = 354; c.save(); W1.rr(c, px, py, pw, 124, 14); c.fillStyle = 'rgba(11,26,21,0.7)'; c.fill(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    ['lift', 'steep', 'gentle'].forEach((k, i) => {
      const y = py + 25 + i * 37, act = k === s.route, r = s.routes[k];
      if (act) { c.save(); W1.rr(c, px + 5, y - 17, pw - 10, 34, 9); c.fillStyle = 'rgba(246,243,234,0.13)'; c.fill(); c.restore(); }
      c.save(); c.globalAlpha = act ? 1 : 0.72; W1.text(c, L(r.zh, r.en), px + 14, y, r.color, 22, 'left'); W1.text(c, Math.round(r.F) + ' N', px + 266, y, r.color, 22, 'right'); W1.text(c, s.done[k] ? Math.round(r.F * r.L) + ' J' : '—', px + pw - 12, y, COL.yellow, 22, 'right'); c.restore();
    });

    /* 地面與卸貨平台 */
    W1.floor(c, GY, 30, 970);
    c.save(); const pg = c.createLinearGradient(0, TOP, 0, GY); pg.addColorStop(0, '#5b7469'); pg.addColorStop(1, '#30483f'); c.fillStyle = pg; c.fillRect(PL, TOP, 215, GY - TOP);
    c.strokeStyle = 'rgba(13,32,26,0.5)'; c.lineWidth = 2; for (let y = TOP + 30, r = 0; y < GY; y += 30, r++) { c.beginPath(); c.moveTo(PL, y); c.lineTo(PL + 215, y); for (let x = PL + (r % 2 ? 36 : 72); x < PL + 215; x += 72) { c.moveTo(x, y); c.lineTo(x, Math.min(GY, y + 30)); } c.stroke(); }
    c.fillStyle = '#d8b23c'; c.fillRect(PL, TOP, 215, 9); c.strokeStyle = '#c9d6cf'; c.lineWidth = 3; c.strokeRect(PL, TOP, 215, GY - TOP); c.restore();
    W1.line(c, [[PL + 188, GY], [PL + 188, TOP]], 'rgba(13,32,26,0.6)', 10); W1.arrow(c, PL + 188, GY - 3, PL + 188, TOP + 12, COL.pink, 6); W1.text(c, 'h = ' + s.HGT + ' m', PL + 172, (GY + TOP) / 2 + 6, COL.pink, 24, 'right');

    /* 沒選到的路線：淡虛線 */
    ['gentle', 'steep'].forEach(k => { if (k === s.route) return; const q = s.geom(k); c.save(); c.globalAlpha = 0.38; W1.line(c, [[q.x0, q.y0], [q.x1, q.y1]], s.routes[k].color, 4, [10, 8]); c.restore(); });

    const alen = 34 + 84 * (s.F / s.WEIGHT), fl = 'F = ' + Math.round(s.F) + ' N';
    if (lift) {
      /* March 站在平台上，用繩子一把一把把貨物直直拉上來；拉起的高度＝貨物底部離地的高度 */
      const x = PL - CW / 2 - 6, y = GY - s.HGT * 50 * s.p, rise = s.HGT * 50 * s.p, hy0 = TOP - 66;
      const px0 = PL + 10, ST = 30, u = rise / ST, hand = o => { const q = ((u + o) % 2 + 2) % 2; return q < 1 ? lerp(10, -ST + 10, q) : lerp(-ST + 10, 10, ss(q - 1)); };
      const far = [x, hy0 + hand(1)], near = [x, hy0 + hand(0)], out = q => ((u + q) % 2 + 2) % 2 >= 1 ? Math.sin(Math.PI * (((u + q) % 2 + 2) % 2 - 1)) * 5 : 0;
      const rope = (cc, P) => { W1.line(cc, P, '#4a3017', 6); W1.line(cc, P, '#d0a870', 3.6); W1.line(cc, P, 'rgba(90,58,26,0.7)', 3.6, [2, 6]); };
      const hb = y - CH - 12, ytop = Math.min(near[1], far[1]);
      if (hb > ytop) rope(c, [[x, hb], [x, ytop]]);
      W1.March.hoist(c, { px0, TOP, SC, near, far, u, out, on: s.p > 0 && s.p < 1 }, cc => { if (hb > ytop) rope(cc, [[x, Math.max(near[1], far[1])], [x, ytop - 4]]); rope(cc, [[x, ytop - 4], [x + 10, ytop - 8], [px0 - 6, TOP - 40], [px0 - 4, TOP - 4], ...(s.p > 0.01 ? [[px0 + 28, TOP - 3]] : [])]); for (let i = 0; i < Math.ceil(s.p * 4); i++) { cc.strokeStyle = '#4a3017'; cc.lineWidth = 5; cc.beginPath(); cc.ellipse(px0 + 44, TOP - 4 - i * 4, 17, 4, 0, 0, W1.TAU); cc.stroke(); cc.strokeStyle = '#d0a870'; cc.lineWidth = 3; cc.stroke(); } });
      if (s.p > 0.01) W1.line(c, [[x, GY], [x, y]], R.color, 4, [8, 7]);
      rope(c, [[x - 26, y - CH], [x, hb], [x + 26, y - CH]]);
      W1.crate(c, x - CW / 2, y, CW, CH, 0, s.WEIGHT + ' N');
      const ax = x - CW / 2 - 18; W1.arrow(c, ax, y - 2, ax, y - 2 - alen, COL.yellow, 8); W1.text(c, fl, ax - 16, y - alen / 2, COL.yellow, 24, 'right');
    } else {
      const th = Math.atan2(GY - TOP, PL - g.x0), Lp = g.L, S = Lp * s.p, ct = Math.cos(th), st = Math.sin(th);
      const at = q => q < 0 ? [g.x0 + q, GY] : q > Lp ? [PL + q - Lp, TOP] : [g.x0 + q * ct, GY - q * st];
      /* 木板斜面：止滑橫條、下方支柱 */
      c.save(); c.fillStyle = '#8a6034'; c.beginPath(); c.moveTo(g.x0 - 6, GY); c.lineTo(PL, TOP); c.lineTo(PL, TOP + 15 / ct); c.lineTo(g.x0 + 15 / st, GY); c.closePath(); c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke(); c.restore();
      [0.5, 0.78].forEach(k => { const a = at(Lp * k); W1.line(c, [[a[0], a[1] + 17], [a[0], GY]], '#6b4a27', 7); });
      W1.line(c, [[g.x0, GY], [PL, TOP]], R.color, 5); for (let q = 14; q < Lp - 6; q += 20) { const a = at(q); W1.line(c, [[a[0] + st * 1, a[1] + ct * 6], [a[0] + st * 5, a[1] + ct * 12]], '#5b3a18', 3); }
      /* 貨物：以後緣為準走完整條斜面；重心過了平台邊緣才翻平 */
      const o = S + CW - Lp, a = o <= CW / 2 ? th : th * (1 - ss((o - CW / 2) / (CW / 2))), rear = o <= CW / 2 ? at(S) : [PL - (CW - o) * Math.cos(a), TOP + (CW - o) * Math.sin(a)];
      W1.March.rampPush(c, { GY, SC, th, a, S, rear, at, sweat: s.F / 300 });
      W1.crate(c, rear[0], rear[1], CW, CH, a, s.WEIGHT + ' N');
      const fx = rear[0] + Math.cos(a) * (CW + 6) - Math.sin(a) * CH * 0.5, fy = rear[1] - Math.sin(a) * (CW + 6) - Math.cos(a) * CH * 0.5, ex = fx + Math.cos(a) * alen, ey = fy - Math.sin(a) * alen;
      W1.arrow(c, fx, fy, ex, ey, COL.yellow, 8);
      W1.text(c, fl, Math.min(ex, 915), ey - 24, COL.yellow, 24);
    }
    const eq = Math.round(s.F) + ' N × ' + R.L + ' m = ' + Math.round(s.F * R.L) + ' J';
    W1.cap(c, s.p > 0.999 ? (lift ? L('直接舉起：', 'Straight up: ') : L('沿斜面推：', 'Along the ramp: ')) + eq
      : lift ? L('路程最短（3 m），但要用 300 N 的力', 'Shortest path (3 m), but it takes the full 300 N')
      : L('路程變長（' + R.L + ' m），推力變小（' + Math.round(s.F) + ' N）', 'Longer path (' + R.L + ' m), smaller push (' + Math.round(s.F) + ' N)'));
  };

  /* s = { m, h, t1, t2, tSim, W, P1, P2 } */
  W1.race = function (c, s) {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    const GY = 342, H = 162, N = 10, RUN = 27, RISE = H / N, SC = 0.46, top = GY - H, pmax = Math.max(s.P1, s.P2, 1);
    W1.pill(c, L('計時 ', 'Clock ') + s.tSim.toFixed(1) + ' s', 60, 32, COL.yellow, 26, 'left');
    W1.pill(c, L('兩人作的功 W = ', 'Work done by both W = ') + Math.round(s.W) + ' J', 780, 32, COL.cyan, 24, 'right');
    W1.line(c, [[30, top], [970, top]], 'rgba(246,243,234,0.4)', 2, [8, 8]);

    function lane(X, prog, col, name, t, P, april) {
      const x1 = X + RUN / 2, x9 = X + N * RUN + 52;
      W1.stairs(c, x1, GY, N, RUN, RISE, X - 46, x9);
      /* 遠側扶手 */
      c.save(); c.globalAlpha = 0.5; for (let k = 0; k <= N; k += 2) { const x = X + k * RUN, y = GY - k * RISE; W1.line(c, [[x, y], [x, y - 46]], '#8aa79b', 3); } W1.line(c, [[X, GY - 46], [X + N * RUN, top - 46], [x9 - 4, top - 46]], '#8aa79b', 5); c.restore();
      W1.March.climb(c, { X, GY, SC, RUN, RISE, N, prog, t, april });
      W1.text(c, name, X + 98, GY + 31, col, 24, 'right'); W1.text(c, t + ' s', X + 114, GY + 31, COL.white, 24, 'left');
      /* 功率計：直立長條 */
      const mx = X + 368, mh = 150, k = (prog > 0 ? P : 0) / pmax; c.save(); W1.rr(c, mx - 17, GY - mh, 34, mh, 10); c.fillStyle = 'rgba(0,12,8,0.45)'; c.fill();
      if (k > 0) { W1.rr(c, mx - 14, GY - mh + 3, 28, mh - 6, 7); c.clip(); c.fillStyle = col; c.fillRect(mx - 14, GY - 3 - (mh - 6) * k, 28, (mh - 6) * k); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(mx - 11, GY - 3 - (mh - 6) * k, 6, (mh - 6) * k); }
      c.restore(); c.save(); W1.rr(c, mx - 17, GY - mh, 34, mh, 10); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2; c.stroke(); c.restore();
      W1.text(c, Math.round(P) + ' W', mx, GY - mh - 40, col, 24); W1.text(c, L('功率', 'Power'), mx, GY + 31, col, 22);
    }
    lane(84, cl(s.tSim / s.t1), COL.coral, 'March', s.t1, s.P1, false);
    lane(574, cl(s.tSim / s.t2), COL.pink, 'April', s.t2, s.P2, true);
    W1.text(c, 'h = ' + s.h + ' m', 34, top - 20, COL.white, 24, 'left');
    W1.cap(c, s.t1 === s.t2 ? L('體重、高度、時間都一樣：功一樣，功率也一樣', 'Same weight, height and time: same work, same power')
      : L('體重和高度一樣，功就一樣；越快爬完，功率越大', 'Same weight and height, same work; faster means more power'));
  };
})(window.W1);
