/* kinematics_lab_1223_v1.js ｜ 動手做「自己設定折返跑」（canvas #cvs-kxtlab，960×640）
   0～6 s 從 0 等速跑到 x1，6～10 s 等速跑到 x2（x2 ≤ x1）。滑桿與按鈕都畫在畫布裡。
   沒在播放就沒有 rAF；畫布被藏起來、分頁切走、或上方步驟動畫開始播，就自動暫停。 */
(function () {
  'use strict';
  const cv = document.getElementById('cvs-kxtlab'); if (!cv) return;
  const c = cv.getContext('2d'), K = KN, { COL, label, pill, rgba, clamp01 } = W5, W = 960, H = 640;
  cv.width = W; cv.height = H; cv.style.aspectRatio = '960 / 640'; cv.style.touchAction = 'none';

  const T1 = 6, T2 = 10, st = { x1: 12, x2: 4, t: 0, playing: false };
  const pos = t => t <= T1 ? st.x1 * t / T1 : st.x1 + (st.x2 - st.x1) * (t - T1) / (T2 - T1);
  const path = t => t <= T1 ? pos(t) : st.x1 + Math.abs(pos(t) - st.x1);

  const X = m => 52 + 28.4 * (m + 8), GY = 92, RB = 170, F1 = 142, F2 = 162, NY = 186, DY = 240;
  const GX = t => 92 + 45 * t, Y = m => 452 - 6.2 * (m + 8);
  const SL = { x1: { a: 98, b: 402, min: 5, max: 20 }, x2: { a: 558, b: 862, min: -5, max: 15 } }, SY = 538;
  const BT = { play: { x: 270, w: 210 }, reset: { x: 500, w: 190 } }, BY = 574, BH = 54;
  const sx = (s, v) => s.a + (s.b - s.a) * (v - s.min) / (s.max - s.min);
  const f1 = v => (v < -0.049 ? '−' : '') + Math.abs(v).toFixed(1), sg = v => (v > 0.049 ? '+' : '') + f1(v);

  function graph(t) {
    c.fillStyle = 'rgba(23,51,42,0.75)'; c.fillRect(GX(0), Y(22), GX(10) - GX(0), Y(-8) - Y(22));
    c.strokeStyle = 'rgba(163,184,176,0.2)'; c.lineWidth = 1.5;
    for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(GX(i), Y(22)); c.lineTo(GX(i), Y(-8)); c.stroke(); }
    for (let m = -5; m <= 20; m += 5) { c.beginPath(); c.moveTo(GX(0), Y(m)); c.lineTo(GX(10), Y(m)); c.stroke(); }
    W5.arrow(c, GX(0), Y(-8), GX(0), Y(22) - 10, COL.white, 4, 14); W5.arrow(c, GX(0), Y(0), GX(10) + 24, Y(0), COL.white, 4, 14);
    [0, 5, 10, 15, 20].forEach(m => label(c, '' + m, GX(0) - 12, Y(m), COL.white, 22, 'right', true));
    for (let i = 0; i <= 10; i += 2) label(c, '' + i, GX(i), Y(-8) + 18, COL.dim, 22, 'center', true);
    label(c, 'x (m)', GX(0) + 14, Y(22) + 4, COL.white, 22, 'left'); label(c, 't (s)', GX(10) + 22, Y(0) + 24, COL.white, 22, 'left');
    c.save(); c.lineJoin = c.lineCap = 'round';                /* 全程預覽（虛線）＋已跑過（實線） */
    c.setLineDash([4, 9]); c.lineWidth = 3; c.strokeStyle = rgba(K.POS, 0.55);
    c.beginPath(); c.moveTo(GX(0), Y(0)); c.lineTo(GX(T1), Y(st.x1)); c.lineTo(GX(T2), Y(st.x2)); c.stroke(); c.setLineDash([]);
    if (t > 0) [[13, 0.25], [6, 1]].forEach(q => { c.lineWidth = q[0]; c.strokeStyle = rgba(K.POS, q[1]); c.beginPath(); c.moveTo(GX(0), Y(0)); c.lineTo(GX(Math.min(t, T1)), Y(pos(Math.min(t, T1)))); if (t > T1) c.lineTo(GX(t), Y(pos(t))); c.stroke(); });
    c.strokeStyle = COL.coral; c.lineWidth = 4; c.beginPath(); c.arc(GX(T1), Y(st.x1), 14, 0, W5.TAU); c.stroke(); c.restore();
    label(c, st.x2 < st.x1 ? tr('折返點', 'turn') : tr('停在這裡', 'stops here'), GX(T1) + 24, Y(st.x1) - 10, COL.coral, 22, 'left');
    K.dot(c, GX(t), Y(pos(t)), 8);
  }
  function slider(id, name) {
    const s = SL[id], v = st[id], x = sx(s, v), lim = id === 'x2' ? Math.min(s.max, st.x1) : s.max;
    label(c, name + ' = ' + K.num(v) + ' m', (s.a + s.b) / 2, SY - 38, id === 'x1' ? COL.coral : K.POS, 26);
    c.save(); c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(163,184,176,0.25)'; c.beginPath(); c.moveTo(s.a, SY); c.lineTo(s.b, SY); c.stroke();
    c.strokeStyle = '#4a665c'; c.beginPath(); c.moveTo(s.a, SY); c.lineTo(sx(s, lim), SY); c.stroke();
    c.strokeStyle = id === 'x1' ? COL.coral : K.POS; c.beginPath(); c.moveTo(s.a, SY); c.lineTo(x, SY); c.stroke();
    c.fillStyle = 'rgba(6,16,12,0.45)'; c.beginPath(); c.arc(x + 1, SY + 3, 20, 0, W5.TAU); c.fill();
    c.fillStyle = COL.white; c.beginPath(); c.arc(x, SY, 19, 0, W5.TAU); c.fill(); c.lineWidth = 5; c.stroke(); c.restore();
    label(c, K.num(s.min), s.a - 30, SY, COL.dim, 22, 'right', true); label(c, K.num(s.max), s.b + 30, SY, COL.dim, 22, 'left', true);
  }
  function button(b, txt, color, solid) {
    c.save(); W5.rr(c, b.x, BY, b.w, BH, 14); c.fillStyle = solid ? color : COL.panel; c.fill(); c.lineWidth = 3; c.strokeStyle = color; c.stroke();
    c.font = W5.font(26); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = solid ? COL.deep : color; c.fillText(txt, b.x + b.w / 2 + 14, BY + BH / 2 + 1); c.restore();
  }
  function icon(b, kind, color, txt) {
    c.save(); c.font = W5.font(26); const x = b.x + b.w / 2 + 14 - c.measureText(txt).width / 2 - 28, y = BY + BH / 2; c.fillStyle = c.strokeStyle = color; c.lineWidth = 4;
    if (kind === 'play') { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 18, y); c.lineTo(x, y + 12); c.closePath(); c.fill(); }
    else if (kind === 'pause') { c.fillRect(x, y - 11, 6, 22); c.fillRect(x + 11, y - 11, 6, 22); }
    else { c.beginPath(); c.arc(x + 9, y, 9, -0.9, 4.2); c.stroke(); c.beginPath(); c.moveTo(x + 8, y - 16); c.lineTo(x + 20, y - 11); c.lineTo(x + 11, y - 1); c.closePath(); c.fill(); }
    c.restore();
  }

  function draw() {
    const t = st.t, x = pos(t), moving = st.playing && t > 0 && t < T2 && !(t > T1 && st.x1 === st.x2), back = t > T1 && st.x2 < st.x1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = COL.bg; c.fillRect(0, 0, W, H);
    K.street(c, GY, RB); c.fillStyle = 'rgba(168,84,58,0.55)'; c.fillRect(0, 117, W, 50); c.fillStyle = 'rgba(246,243,234,0.6)'; c.fillRect(0, 117, W, 2); c.fillRect(0, 152, W, 1);
    pill(c, tr('設定折返點和最後位置，再按播放', 'Set the turning point and final position, then play'), 480, 32, COL.white, 24);
    if (t > 0) K.trail(c, [[X(0), F1], [X(pos(Math.min(t, T1))), F1]], 6);
    if (back) K.trail(c, [[X(st.x1), F2], [X(x), F2]], 6);
    K.numline(c, { X, y: NY, from: -8, to: 22, step: 2, color: v => v === 0 ? COL.coral : COL.white });
    const foot = back ? F2 : F1;
    if (moving) K.run(c, X(x), foot, 76, back ? -1 : 1, x); else K.stand(c, X(x), foot, 78, back ? -1 : 1);
    K.dot(c, X(x), NY, 8);
    c.fillStyle = COL.coral; c.beginPath(); c.moveTo(X(0), NY + 43); c.lineTo(X(0), NY + 64); c.lineWidth = 3; c.strokeStyle = K.DISP; c.stroke();
    K.disp(c, X(0), DY, X(x), DY, 8);
    graph(t);

    K.panel(c, 632, 268, 298, 200, COL.dim);
    const row = (i, a, b, col) => { label(c, a, 652, 296 + i * 48, col, 26, 'left'); label(c, b, 912, 296 + i * 48, col, 28, 'right', true); };
    row(0, tr('時間 t', 'Time t'), t.toFixed(1) + ' s', COL.white); row(1, tr('位置 x', 'Position x'), f1(x) + ' m', K.POS);
    row(2, tr('路徑長 L', 'Path L'), path(t).toFixed(1) + ' m', K.PATH); row(3, tr('位移 Δx', 'Displ. Δx'), sg(x) + ' m', K.DISP);

    slider('x1', tr('折返點 x₁', 'Turning point x₁')); slider('x2', tr('最後位置 x₂', 'Final position x₂'));
    const p = st.playing ? tr('暫停', 'Pause') : tr('播放', 'Play'), r = tr('重置', 'Reset');
    button(BT.play, p, COL.yellow, true); icon(BT.play, st.playing ? 'pause' : 'play', COL.deep, p);
    button(BT.reset, r, COL.white, false); icon(BT.reset, 'reset', COL.white, r);
  }

  /* ── 播放 ── */
  let raf = 0, last = 0;
  const hidden = () => document.hidden || cv.offsetParent === null || W5.names().some(n => W5.info(n).running);
  function stop() { st.playing = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function frame(ts) {
    raf = 0; if (!st.playing) return;
    if (hidden()) { stop(); draw(); return; }
    st.t = Math.min(T2, st.t + (last ? Math.min(0.1, (ts - last) / 1000) : 0)); last = ts;
    if (st.t >= T2) st.playing = false;
    draw(); if (st.playing) raf = requestAnimationFrame(frame);
  }
  function play() { W5.stopAll(); if (st.t >= T2) st.t = 0; st.playing = true; last = 0; draw(); if (!raf) raf = requestAnimationFrame(frame); }
  function reset() { stop(); st.t = 0; draw(); }

  /* ── 手指／滑鼠：用 getBoundingClientRect 的比例換算，頁面縮放也準 ── */
  let drag = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  function hit(p) {
    for (const k in SL) if (p[0] > SL[k].a - 34 && p[0] < SL[k].b + 34 && Math.abs(p[1] - SY) < 32) return k;
    for (const k in BT) if (p[0] >= BT[k].x && p[0] <= BT[k].x + BT[k].w && p[1] >= BY - 3 && p[1] <= BY + BH + 8) return k;
    return null;
  }
  function set(id, px) {
    const s = SL[id]; let v = Math.round(s.min + (s.max - s.min) * clamp01((px - s.a) / (s.b - s.a)));
    if (id === 'x2') v = Math.min(v, st.x1);
    if (v !== st[id]) { st[id] = v; if (id === 'x1' && st.x2 > v) st.x2 = v; }
    reset();
  }
  cv.addEventListener('pointerdown', e => {
    if (e.button) return; const p = pt(e), h = hit(p); if (!h) return; e.preventDefault();
    if (SL[h]) { drag = h; try { cv.setPointerCapture(e.pointerId); } catch (_) {} set(h, p[0]); }
    else if (h === 'reset') reset(); else if (st.playing) { stop(); draw(); } else play();
  });
  cv.addEventListener('pointermove', e => { const p = pt(e); if (drag) { e.preventDefault(); set(drag, p[0]); } else cv.style.cursor = hit(p) ? 'pointer' : 'default'; });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
  document.addEventListener('visibilitychange', () => { if (document.hidden && st.playing) { stop(); draw(); } });
  document.addEventListener('langchange', draw);
  K.onload(draw); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
  K.lab = { get state() { return Object.assign({ x: pos(st.t), L: path(st.t), raf: !!raf }, st); }, seek(t) { stop(); st.t = Math.max(0, Math.min(T2, t)); draw(); } };   /* 檢查用 */
})();
