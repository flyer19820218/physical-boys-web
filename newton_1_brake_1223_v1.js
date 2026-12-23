/* newton_1｜brake：公車（車頭朝右）。步 1～3 鏡頭跟著車，窗外往左流；步 4 站在路邊看（鏡頭不動）。
   身體：腳跟著車，上半身相對車的位移＝½at²（慢動作），到身體能撐住的角度為止；頭的位移換成傾斜角。
   水面：和車的加速度 a 反向升高，斜率＝a／g。向右加速 → 左（後）側高；煞車 → 右（前）側高。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, GY = 448, ink = '#0b1a15';

  /* 公車：x＝車尾、地面 y；w 車長；車內地板高 fl */
  function bus(c, x, w, dist, brake, front) {
    const h = w * 0.5, y0 = GY - 26 - h, r = 25;
    if (!front) {
      const g = c.createLinearGradient(0, y0, 0, GY - 26); g.addColorStop(0, '#e9f0ee'); g.addColorStop(1, '#c9d8d4');
      c.fillStyle = COL.green; W5.rr(c, x, y0, w, h, 22); c.fill(); c.strokeStyle = '#1b6b52'; c.lineWidth = 3; c.stroke();
      const gi = c.createLinearGradient(0, y0, 0, GY); gi.addColorStop(0, '#2b4a52'); gi.addColorStop(1, '#223b41'); c.fillStyle = gi; W5.rr(c, x + 14, y0 + 20, w - 28, h - 46, 12); c.fill();
      return { x0: x + 14, x1: x + w - 14, y0: y0 + 20, fy: GY - 52 };
    }
    c.fillStyle = '#dbe3e6'; c.fillRect(x + 14, GY - 52, w - 28, 4);
    c.fillStyle = '#fff3b8'; W5.rr(c, x + w - 12, GY - 60, 10, 20, 4); c.fill();
    c.fillStyle = brake ? '#ff5a4a' : '#a02a2a'; W5.rr(c, x + 2, GY - 60, 9, 20, 4); c.fill(); if (brake) W5.glow(c, x + 5, GY - 50, 38, '#ff5a4a', 0.7);
    [0.2, 0.8].forEach(q => { c.fillStyle = ink; c.beginPath(); c.arc(x + w * q, GY - r, r + 5, Math.PI, 0); c.fill(); N1.wheel(c, x + w * q, GY - r, r, dist / r); });
  }
  function scenery(c, off, clip) {
    c.save(); if (clip) { c.beginPath(); c.rect(clip.x0, clip.y0, clip.x1 - clip.x0, clip.h); c.clip(); }
    const P = 190; for (let i = Math.floor((off - 60) / P); i * P - off < 1020; i++) { const x = i * P - off, y = GY - 60; c.fillStyle = '#4d6b52'; c.fillRect(x - 4, y - 160, 8, 220); c.fillStyle = '#3c8a63'; [[0, 186, 40], [-26, 160, 30], [26, 160, 30]].forEach(q => { c.beginPath(); c.arc(x + q[0], y - q[1], q[2], 0, 7); c.fill(); }); }
    c.restore();
  }
  /* 一杯水：a＝車的加速度（以 g 為單位，右為正）；水面以中點為軸傾斜，體積不變 */
  function glass(c, x, y, w, h, a) {
    const d = -a * w / 2, m = y - h * 0.55;            /* 左緣 m+d、右緣 m−d：a>0 時左邊 y 較小＝較高 */
    c.fillStyle = 'rgba(77,180,235,0.75)'; c.beginPath(); c.moveTo(x - w / 2, m + d); c.lineTo(x + w / 2, m - d); c.lineTo(x + w / 2, y - 4); c.lineTo(x - w / 2, y - 4); c.closePath(); c.fill();
    c.strokeStyle = '#d9f2fa'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, m + d); c.lineTo(x + w / 2, m - d); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.95)'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - w / 2 - 2, y - h); c.lineTo(x - w / 2 - 2, y); c.lineTo(x + w / 2 + 2, y); c.lineTo(x + w / 2 + 2, y - h); c.stroke();
  }
  const HP = 232, MAX = 0.36;
  const lean = (a, t) => (t <= 0 ? 0 : Math.asin(Math.min(Math.sin(MAX), 0.5 * a * t * t / HP)));

  function ride(c, s, o) {                               /* o:{off 已走 px, v, acc(g), tilt, brake} */
    const bx = 150, w = 660;
    scenery(c, o.off * 1.0); N1.floor(c, 0, 960, GY, { h: 22 });
    c.fillStyle = 'rgba(246,243,234,0.7)'; for (let i = Math.floor(o.off / 110); i * 110 - o.off < 960; i++) c.fillRect(i * 110 - o.off, GY + 10, 54, 4);
    const b = bus(c, bx, w, o.off, o.brake, false);
    /* 車窗：看得到外面的樹 */
    [[30, 176], [226, 196], [442, 176]].forEach(q => { const r = { x0: bx + q[0], x1: bx + q[0] + q[1], y0: b.y0 + 22, h: 112 }; c.fillStyle = '#6fa3ad'; c.fillRect(r.x0, r.y0, q[1], r.h); scenery(c, o.off, r); c.strokeStyle = '#dbe3e6'; c.lineWidth = 3; c.strokeRect(r.x0, r.y0, q[1], r.h); });
    /* 小桌與水杯 */
    const tx = bx + 500; c.fillStyle = '#a9763f'; c.fillRect(tx - 6, b.fy - 66, 12, 66); c.fillStyle = '#d9a566'; W5.rr(c, tx - 70, b.fy - 76, 140, 12, 4); c.fill();
    N1.stand(c, bx + 260, b.fy, HP, { tilt: o.tilt }); glass(c, tx, b.fy - 76, 92, 96, o.acc);
    bus(c, bx, w, o.off, o.brake, true);
    if (o.v > 3) N1.force(c, 836, 300, o.v * 0.5, 0, N1.VEL, L('車速', 'Speed'), { lx: 34, ly: -26 });
    return { mx: bx + 260, fy: b.fy, tx, gy: b.fy - 76 };
  }
  const tag = (c, a, zh, en, x, y, col, al) => N1.P(c, a, L(zh, en), x, y, col, 22, al);

  function step1(c, s) {
    const t0 = 1.6, A = 38, t = N1.run(s, 1, t0, 4.4), q = W5.ease(t / 0.7), e = N1.fin(s, 1, t0 + 1.9), p = ride(c, s, { off: 0.5 * A * t * t, v: A * t, acc: 0.42 * q, tilt: -lean(42, t) });
    if (t > 0) N1.vec(c, p.mx + 24, p.fy - 10, 64, 0, N1.VEL, { lw: 7, a: e });
    tag(c, e, '上半身維持靜止', 'Upper body stays at rest', 300, 118, COL.yellow); tag(c, e, '腳跟著車走', 'Feet go with the bus', p.mx - 26, p.fy - 14, N1.VEL, 'right'); tag(c, e, '水往後面升高', 'Water rises at the back', 690, 118, '#8fd4f5');
    N1.title(c, 1, L('公車突然起步', 'The bus starts suddenly'));
    N1.caption(c, N1.fin(s, 1, t0 + 3), L('腳被帶往前，上半身還靜止 → 往後仰', 'Feet carried forward, body still at rest → you tip back'));
  }
  function step2(c, s) {
    const V = 38 * 4.4, k = 1 - W5.ease(s.u / 1.2), o1 = 0.5 * 38 * 4.4 * 4.4, u = Math.min(s.u, 6);
    ride(c, s, { off: o1 + V * u, v: V, acc: 0.42 * k, tilt: -MAX * k });
    const e = N1.fin(s, 2, 1.8); tag(c, e, '身體直立', 'Upright', 300, 118, COL.yellow); tag(c, e, '水面水平', 'Water is level', 690, 118, '#8fd4f5');
    N1.title(c, 1, L('公車等速前進', 'The bus moves at constant velocity'));
    N1.caption(c, N1.fin(s, 2, 3.2), L('人、水和車一樣快，站得好好的', 'Rider, water and bus share the same velocity'));
  }
  function step3(c, s) {
    const V = 167, t0 = 1.4, A = 33, t = N1.run(s, 3, t0, 4.4), q = W5.ease(t / 0.6), e = N1.fin(s, 3, t0 + 1.9);
    const p = ride(c, s, { off: V * Math.min(s.u, t0) + V * t - 0.5 * A * t * t, v: V - A * t, acc: -0.42 * q, tilt: lean(42, t), brake: t > 0 });
    tag(c, e, '上半身維持原速', 'Upper body keeps its speed', 330, 118, COL.yellow); tag(c, e, '腳跟著車變慢', 'Feet slow with the bus', p.mx - 26, p.fy - 14, N1.VEL, 'right'); tag(c, e, '水往前面升高', 'Water rises at the front', 700, 118, '#8fd4f5');
    N1.title(c, 1, L('公車緊急煞車', 'The bus brakes hard'));
    N1.caption(c, N1.fin(s, 3, t0 + 3), L('腳跟著車變慢，上半身照舊往前 → 往前傾', 'Feet slow down, body carries on → you lurch forward'));
  }
  function step4(c, s) {
    const V = 96, A = 10.5, T = 4, t = N1.run(s, 4, 0.8, T), x = V * t - 0.5 * A * t * t, w = 460, bx = 30 + x, H = 172, px = q => 30 + V * q - 0.5 * A * q * q + 210;
    scenery(c, 60); N1.floor(c, 0, 960, GY, { h: 22 });
    const b = bus(c, bx, w, x, t > 0, false), mx = bx + 210, hx = 0.5 * A * t * t, ang = Math.asin(hx / H), v = V - A * t;
    N1.stand(c, mx, b.fy, H, { tilt: ang }); bus(c, bx, w, x, t > 0, true);
    const top = b.fy - H - 22, hd = q => 240 + V * q;
    for (let i = 0; i <= T; i++) if (t >= i - 0.001) { N1.dot(c, hd(i), top + 6, COL.yellow, { r: 6 }); N1.dot(c, px(i), GY + 11, N1.VEL, { r: 6 }); }
    if (t > 0) { N1.vec(c, mx + hx + 34, top + 36, V * 0.8, 0, COL.yellow, { lw: 7 }); N1.vec(c, mx + 34, b.fy - 12, v * 0.8, 0, N1.VEL, { lw: 7 }); }
    const e = N1.fin(s, 4, 2.4), f = N1.fin(s, 4, 5.0);
    N1.T(c, e, L('上半身：每秒一樣遠', 'Upper body: equal distances'), 24, 146, COL.yellow, 22, 'left'); N1.T(c, e, L('腳和車：越來越慢', 'Feet and bus: slowing'), 24, GY + 36, N1.VEL, 22, 'left');
    N1.panel(c, 596, 78, 340, 58, { a: f, col: COL.red }); N1.mark(c, 626, 107, false, 18, f); N1.T(c, f, L('有「往前的力」推他', 'A forward force acts'), 652, 107, COL.white, 22, 'left');
    N1.T(c, 1, L('站在路邊看（慢動作）', 'Seen from the roadside (slow)'), 24, 88, COL.dim, 22, 'left');
    N1.title(c, 1, L('沒有人推他，是車變慢了', 'Nobody pushed him: the bus slowed'));
    N1.caption(c, N1.fin(s, 4, 5.6), L('上半身想維持原來的速度，這就是慣性', 'The body keeps its velocity: inertia'), null, 510);
  }
  W5.register('n1brake', { canvas: 'cvs-n1brake', steps: [7, 6.5, 7, 7.5], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
