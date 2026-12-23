/* ==================================================================
   kinematics_2_uniform_1223_v1.js ｜ 等速度運動（uniform）
   4 步：1 每秒拍一張　2 相鄰殘影的位移都是 10 m　3 每個位置的速度箭頭都相同　4 彎道：等速率，但不是等速度
   依賴：W5 → K2 → AnimBar。車速固定 10 m/s＝36 km/hr；步驟 1～3 向東直線，步驟 4 俯視彎道。
   顏色（與 drive、instant 一致）：位移、速度 青｜速率、重點、時刻 黃｜車 綠｜否定 珊瑚
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [11, 13, 15, 17], STARTS = [0, 11, 24, 39], TOTAL = 56;
  const N = 5, GAP = 146, X = t => 112 + GAP * t;                             /* 每秒 10 m＝146 像素 */

  /* 路、每秒的殘影、標尺；t＝已經過幾秒，live＝目前位置再畫一台實車、bare＝不寫秒數 */
  function scene(c, y, t, live, bare) {
    K2.road(c, y, {});
    for (let i = 0; i <= N; i++) {
      const on = t >= i - 1e-9, x = X(i);
      c.strokeStyle = C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y + 26); c.stroke();
      T(c, 10 * i + ' m', x, y + 44, { size: 22, color: C.muted });
      if (on) { K2.car(c, x, y, { color: C.a, a: 0.42 }); if (!bare) T(c, i + L(' 秒', ' s'), x, y - 78, { size: 24, color: C.key }); }
    }
    if (live) K2.car(c, X(Math.max(0, t)), y, { color: C.a });
  }
  function camera(c, x, y, f) {                                               /* 相機；f＝閃光 0..1 */
    if (f > 0) W5.glow(c, x, y, 40 + 60 * f, '#ffffff', 0.7 * f);
    c.fillStyle = '#6fae9a'; W5.rr(c, x - 38, y - 22, 76, 50, 9); c.fill(); c.fillRect(x - 16, y - 32, 32, 12);
    c.fillStyle = '#17332a'; c.beginPath(); c.arc(x, y + 3, 18, 0, TAU); c.fill(); c.fillStyle = C.b; c.beginPath(); c.arc(x, y + 3, 10, 0, TAU); c.fill();
    c.fillStyle = f > 0.05 ? C.white : C.key; c.fillRect(x + 20, y - 16, 10, 8);
  }

  function snap(c, s) {
    const u = s.u, t = clamp01((u - 1) / 5.5) * N, i = Math.floor(t + 1e-9), f = u > 1 && u < 7.4 ? clamp01(1 - (t < N ? (t - i) * 1.1 : u - 6.5) / 0.35) : 0, y = 312;
    K2.withA(c, s.k, () => {
      camera(c, 150, 92, f);
      T(c, L('每過 1 秒，拍一張', 'One photo every second'), 216, 92, { size: 30, align: 'left' });
      c.fillStyle = '#17332a'; W5.rr(c, 650, 56, 270, 72, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
      T(c, L('時間', 'Time'), 672, 92, { align: 'left', color: C.muted }); T(c, (t < N ? t.toFixed(1) : N) + L(' 秒', ' s'), 898, 93, { align: 'right', size: 38, color: C.key });
      scene(c, y, u < 1 ? -1 : t, true);
      if (f > 0) K2.withA(c, f * 0.8, () => { c.strokeStyle = C.white; c.lineWidth = 4; W5.rr(c, X(i) - 62, y - 62, 124, 70, 10); c.stroke(); });
    });
    T(c, L('6 張照片疊在一起，看看間隔', 'Stack the 6 photos and look at the gaps'), 480, 436, { size: 32, a: fin(u, 7.4) });
  }

  /* 步驟 2：先標出每一秒的位移，再把五支箭頭搬下來對齊比長短 */
  function equal(c, s) {
    const u = s.u, y = 158, col = 200;
    scene(c, y, N, false);
    const mv = ease(seg(u, 4.6, 6.2));
    for (let i = 0; i < N; i++) {
      const g = ease(seg(u, 0.8 + i * 0.65, 1.4 + i * 0.65)), y0 = y + 86, y1 = 262 + i * 45, xs = lerp(X(i), col, mv), yy = lerp(y0, y1, mv);
      if (g > 0.15) W5.arrow(c, xs + 3, yy, xs + 3 + (GAP - 6) * g, yy, C.x, 8, 20);
      T(c, '10 m', lerp(X(i) + GAP / 2, col + GAP + 50, mv), lerp(y0 + 28, y1, mv), { size: 26, color: C.x, a: g >= 1 ? 1 : 0 });
      T(c, L('第 ' + (i + 1) + ' 秒', 'Second ' + (i + 1)), col - 22, y1, { size: 24, align: 'right', a: fin(u, 6.2) });
    }
    K2.withA(c, fin(u, 6.6), () => { c.save(); c.setLineDash([6, 6]); c.strokeStyle = C.key; c.lineWidth = 2; [col, col + GAP].forEach(x => { c.beginPath(); c.moveTo(x, 244); c.lineTo(x, 462); c.stroke(); }); c.restore(); });
    T(c, L('排在一起比：一樣長', 'Lined up: same length'), 690, 296, { size: 30, color: C.key, a: fin(u, 6.8) });
    T(c, L('每 1 秒的位移都是向東 10 m', 'Every second: 10 m east'), 690, 352, { size: 30, a: fin(u, 7.8) });
    T(c, L('相同時間，位移相等', 'Equal times, equal displacements'), 690, 414, { size: L(36, 28), color: C.x, a: fin(u, 8.8) });
  }

  /* 步驟 3：車再開一次，每秒留下當時的速度箭頭 */
  function arrows(c, s) {
    const u = s.u, t = clamp01((u - 1) / 5.5) * N, y = 268, len = 104, ya = y - 116;
    T(c, L('在每個位置，畫出當時的速度', 'Draw the velocity at each position'), 480, 70, { size: 30, a: fin(u, 0.2) });
    scene(c, y, N, false, true); K2.car(c, X(t), y, { color: C.a, a: fin(u, 0.5) });
    for (let i = 0; i <= N; i++) if (u > 1 && t >= i - 1e-9) { W5.arrow(c, X(i) - 40, ya, X(i) - 40 + len, ya, C.x, 9, 24); T(c, '10 m/s', X(i) + 12, ya - 28, { size: 24, color: C.x }); }
    K2.withA(c, fin(u, 0.5) * (1 - fin(u, 6.5)), () => W5.arrow(c, X(t) - 40, y - 78, X(t) - 40 + len, y - 78, C.white, 7, 22));   /* 跟著車走的箭頭 */
    [[40, L('箭頭長度都相同', 'Same length'), L('快慢不變', 'Speed is constant'), 7.2, C.key], [490, L('箭頭方向都相同', 'Same direction'), L('一直向東', 'Always east'), 8.4, C.a]].forEach(q => K2.withA(c, fin(u, q[3]), () => {
      c.fillStyle = '#17332a'; W5.rr(c, q[0], 342, 430, 100, 14); c.fill(); c.strokeStyle = W5.rgba(q[4], 0.6); c.lineWidth = 2; c.stroke();
      T(c, q[1], q[0] + 215, 370, { size: 28 }); T(c, q[2], q[0] + 215, 412, { size: 32, color: q[4] });
    }));
    T(c, L('大小、方向都不變＝等速度運動', 'Same size and direction = constant velocity'), 480, 490, { size: L(36, 32), color: C.x, a: fin(u, 9.8) });
  }

  /* 俯視小車：車頭朝 ang（0＝向右，逆時針為正） */
  function carTop(c, x, y, ang, sc, a) {
    K2.withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(Math.PI / 2 - ang); c.scale(sc, sc);
      c.fillStyle = '#0b1a15'; [[-20, -22], [14, -22], [-20, 10], [14, 10]].forEach(q => c.fillRect(q[0], q[1], 6, 13));
      c.fillStyle = C.a; W5.rr(c, -17, -32, 34, 64, 10); c.fill();
      c.fillStyle = '#17332a'; c.beginPath(); c.moveTo(-13, -10); c.lineTo(-10, -19); c.lineTo(10, -19); c.lineTo(13, -10); c.closePath(); c.fill(); c.fillRect(-11, 16, 22, 7);
      c.fillStyle = C.key; c.fillRect(-14, -32, 7, 5); c.fillRect(7, -32, 7, 5);
      c.restore();
    });
  }
  /* 彎道：先向東，再沿四分之一圓左轉向北。d＝沿路走的像素 */
  const CX = 190, CY = 176, R = 226, LEAD = 60, ARC = R * Math.PI / 2, STEP = 90;
  function at(d) {
    if (d <= LEAD) return { x: CX - LEAD + d, y: CY + R, a: 0 };
    if (d <= LEAD + ARC) { const a = (d - LEAD) / R; return { x: CX + R * Math.sin(a), y: CY + R * Math.cos(a), a }; }
    return { x: CX + R, y: CY - (d - LEAD - ARC), a: Math.PI / 2 };
  }
  function vec(c, p, len, a, w) { K2.withA(c, a, () => W5.arrow(c, p.x, p.y, p.x + len * Math.cos(p.a), p.y - len * Math.sin(p.a), C.x, w || 7, 19)); }
  function bend(c, s) {
    const u = s.u, t = N * seg(u, 1, 7.6), OX = 760, OY = 262;
    K2.withA(c, s.k, () => {
      const path = () => { c.beginPath(); c.moveTo(40, CY + R); c.lineTo(CX, CY + R); c.arc(CX, CY, R, Math.PI / 2, 0, true); c.lineTo(CX + R, 48); c.stroke(); };
      c.lineCap = 'butt'; c.strokeStyle = C.muted; c.lineWidth = 66; path(); c.strokeStyle = '#1d3a30'; c.lineWidth = 62; path();
      c.save(); c.setLineDash([14, 14]); c.strokeStyle = 'rgba(255,224,102,0.35)'; c.lineWidth = 2; path(); c.restore();
      T(c, L('從上往下看', 'Top view'), 56, 74, { align: 'left', size: 26, color: C.muted });
      for (let i = 0; i < N; i++) if (t > i + 0.02) { const p = at(i * STEP); carTop(c, p.x, p.y, p.a, 0.7, 0.4); }
      for (let i = 0; i < N; i++) if (t > i + 0.02) vec(c, at(i * STEP), 68, 0.75);
      const p = at(t * STEP); carTop(c, p.x, p.y, p.a, 0.7, 1); vec(c, p, 68, 1, 8);
      K2.gauge(c, 612, 166, 110, 36, { max: 80, step: 20 });
      c.fillStyle = '#17332a'; W5.rr(c, 738, 56, 182, 226, 14); c.fill(); c.strokeStyle = W5.rgba(C.x, 0.6); c.lineWidth = 2; c.stroke();
      T(c, L('速度箭頭', 'Velocity'), 829, 82, { size: 24, color: C.x });
      for (let i = 0; i < N; i++) if (t > i + 0.02) vec(c, { x: OX, y: OY, a: at(i * STEP).a }, 138, 0.35, 5);
      vec(c, { x: OX, y: OY, a: p.a }, 138, 1, 8);
    });
    T(c, L('時速表一直是 36：等速率', 'Always 36: constant speed'), 712, 324, { size: L(32, 28), color: C.key, a: fin(u, 8) });
    T(c, L('箭頭方向一直在變', 'But the direction keeps changing'), 712, 374, { size: L(32, 25), color: C.x, a: fin(u, 9.4) });
    T(c, L('所以不是等速度', 'Not constant velocity'), 712, 428, { size: L(40, 36), color: C.c, a: fin(u, 10.8) });
    T(c, L('等速度運動，一定走直線', 'Constant velocity means a straight line'), 480, 500, { size: 32, a: fin(u, 12.2) });
  }

  W5.register('uniform', {
    canvas: 'cvs-uniform', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) snap(c, s); else if (s.n === 2) equal(c, s); else if (s.n === 3) arrows(c, s); else bend(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
