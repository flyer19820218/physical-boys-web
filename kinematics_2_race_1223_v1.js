/* ==================================================================
   kinematics_2_race_1223_v1.js ｜ 比快慢的兩種比法（race）
   4 步：1 固定 100 m 開跑　2 比時間　3 固定跑 10 s　4 比距離
   依賴：W5 → M3 → K2 → AnimBar。碼表以 2 倍速播放，三人位置一律由「距離 = 速率 × 碼表時間」算出。
   人物＝March running（腳底固定在地面線），外套換色分辨三人；速度線只在跑的時候出現。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2 || !window.M3) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));

  /* lane＝跑道順序；rank＝名次（兩種比法名次相同） */
  const R = [
    { zh: '小妤', en: 'Yu', col: C.a, time: 12, dist: 90, rank: 0 },
    { zh: '小杰', en: 'Jie', col: C.b, time: 13, dist: 80, rank: 2 },
    { zh: '小芳', en: 'Fang', col: C.c, time: 12.5, dist: 85, rank: 1 }
  ];
  const STEPS = [11, 9.5, 10, 11.5], STARTS = [0, 11, 20.5, 30.5], TOTAL = 42;
  const X0 = 160, PPM = 6.4, GY = [204, 308, 412], GO = 1.2, FAST = 2;

  /* ── 人物：外套換色、可拿掉速度線（只算一次） ── */
  M3.preload(['running']);
  const cache = {};
  function sprite(pose, col, lines) {
    const key = pose + col + lines; if (cache[key]) return cache[key];
    const im = M3.marchImg(pose); if (!im) return null;
    try {
      const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      const D = g.getImageData(0, 0, cv.width, cv.height), d = D.data, t = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gr = d[i + 1], b = d[i + 2], x = (i / 4) % cv.width, y = Math.floor(i / 4 / cv.width), lum = (r + gr + b) / 3;
        if (pose === 'running' && !lines && b >= r - 4 && lum > 95 && ((x < 175 && y > 78 && y < 226) || (x > 145 && x < 246 && y > 300))) { d[i + 3] = 0; continue; }
        if (b - r > 18 && gr - r < 0.46 * (b - r) && lum < 130) { const k = Math.min(1.15, lum / 85); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, t[j] * k); }
      }
      g.putImageData(D, 0, 0); cache[key] = cv;
    } catch (e) { cache[key] = im; }         /* 直接開檔案（file://）讀不到像素時，用原圖 */
    return cache[key];
  }
  /* 腳底永遠在 y；跑步時以腳底為支點上下伸縮 */
  function person(c, r, x, y, o) {
    const pose = o.pose || 'running', P = M3.MARCH[pose], im = sprite(pose, r.col, !!o.run); if (!im) return;
    const sc = o.sc || 0.25, st = o.run ? 1 + 0.05 * Math.sin(o.phase) : 1;
    K2.withA(c, o.a, () => {
      c.fillStyle = 'rgba(11,26,21,0.55)'; c.beginPath(); c.ellipse(x, y + 2, 34, 5, 0, 0, TAU); c.fill();
      c.save(); c.translate(x, y); c.scale(sc * (2 - st), sc * st); c.drawImage(im, -P.cx, -P.sole); c.restore();
    });
  }

  function watch(c, t, x, y, done, a) {
    K2.withA(c, a, () => {
      const col = done ? C.key : C.white;
      c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 3, 25, 0, TAU); c.stroke();
      c.fillStyle = col; c.fillRect(x - 5, y - 32, 10, 8);
      const g = TAU * t / 60 * 4 - Math.PI / 2;        /* 指針 15 s 一圈，看得出在走 */
      c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + 17 * Math.cos(g), y + 3 + 17 * Math.sin(g)); c.stroke();
      T(c, t.toFixed(1) + ' s', x + 150, y + 3, { align: 'right', size: 38, color: col });
    });
  }

  function track(c, a, finish) {
    K2.withA(c, a, () => {
      GY.forEach((y, i) => {
        K2.road(c, y, { x0: X0 - 60, x1: 850 });
        T(c, L(R[i].zh, R[i].en), 60, y - 40, { color: R[i].col, size: 28 });
      });
      c.lineWidth = 4; c.strokeStyle = C.white; c.beginPath(); c.moveTo(X0, 112); c.lineTo(X0, 426); c.stroke();
      if (finish) for (let y = 112, k = 0; y < 426; y += 10, k++) for (let j = 0; j < 2; j++) {
        c.fillStyle = (k + j) % 2 ? 'rgba(246,243,234,0.85)' : 'rgba(23,51,42,0.9)'; c.fillRect(X0 + 100 * PPM - 8 + j * 8, y, 8, Math.min(10, 426 - y));
      }
      for (let m = 0; m <= 100; m += 20) {
        const x = X0 + m * PPM;
        c.strokeStyle = C.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 430); c.lineTo(x, 440); c.stroke();
        T(c, m + (m === 100 ? ' m' : ''), x, 458, { color: C.muted, size: 22 });
      }
    });
  }

  function run(c, s, byDist) {
    const u = s.u, a = s.k, end = byDist ? 13 : 10, t = Math.max(0, Math.min(end, (u - GO) * FAST)), done = t >= end;
    T(c, byDist ? L('固定距離：每人都跑 100 m', 'Same distance: 100 m each') : L('固定時間：每人都跑 10 s', 'Same time: 10 s each'), 40, 68, { align: 'left', size: 28, color: C.key, a });
    watch(c, t, 650, 66, done, a);
    T(c, L('2 倍速', '2× speed'), 925, 69, { align: 'right', color: C.muted, a });
    track(c, a, byDist);
    R.forEach((r, i) => {
      const v = byDist ? 100 / r.time : r.dist / 10, m = Math.min(byDist ? 100 : r.dist, v * t), x = X0 + m * PPM, y = GY[i];
      const going = t > 0 && (byDist ? t < r.time : !done);
      person(c, r, x, y, { a, run: going, phase: u * 13 + i * 2 });
      if (byDist) {
        const tHit = GO + r.time / FAST;
        T(c, r.time + ' s', 930, y - 42, { align: 'right', size: 28, color: r.col, a: ease(seg(u, tHit, tHit + 0.25)) });
      } else T(c, Math.round(m) + ' m', x + 44, y - 42, { align: 'left', size: 32, color: r.col, a });
    });
    const uEnd = GO + end / FAST;
    if (byDist) T(c, L('跑完同樣的 100 m，花的時間不一樣', 'Same 100 m, different times'), 480, 506, { size: 28, a: fin(u, uEnd + 0.4) });
    else T(c, L('時間到！同樣 10 s，跑的距離不一樣', 'Time’s up! Same 10 s, different distances'), 480, 506, { size: 28, a: fin(u, uEnd + 0.3) });
  }

  /* 並列長條 → 依快慢換位 → 名次 → 結論 */
  function compare(c, s, byTime) {
    const u = s.u, mv = ease(seg(u, 2.9, 3.9)), grow = ease(seg(u, 0.6, 2.2)), RY = byTime ? [176, 274, 372] : [166, 260, 354], BX = 270;
    T(c, byTime ? L('距離一樣（100 m），比時間', 'Same distance (100 m): compare time') : L('時間一樣（10 s），比距離', 'Same time (10 s): compare distance'), 480, 64, { size: 30, color: C.key, a: s.k });
    R.forEach((r, i) => {
      const a = s.k * (i === 1 ? Math.abs(1 - 2 * mv) : 1);      /* 換位交錯時，小杰先淡出再出現，字不重疊 */
      const y = lerp(RY[i], RY[r.rank], mv), val = byTime ? r.time : r.dist, w = val * (byTime ? 38 : 5.6) * grow;
      K2.road(c, y, { x0: 166, x1: 254, a });
      person(c, r, 212, y, { a, sc: 0.235 });
      T(c, L(r.zh, r.en), 116, y - 38, { color: r.col, size: 28, a });
      K2.withA(c, a, () => { c.fillStyle = r.col; W5.rr(c, BX, y - 58, Math.max(8, w), 36, 8); c.fill(); });
      const sh = byTime ? (val * grow).toFixed(val % 1 ? 1 : 0) + ' s' : Math.round(val * grow) + ' m';
      T(c, sh, BX + w + 14, y - 39, { align: 'left', size: 32, color: r.col, a });
      const ka = fin(u, 4.1 + r.rank * 0.3);
      K2.withA(c, ka, () => {
        c.fillStyle = r.rank ? 'rgba(246,243,234,0.16)' : C.key; c.beginPath(); c.arc(50, y - 38, 22, 0, TAU); c.fill();
        T(c, String(r.rank + 1), 50, y - 37, { size: 26, color: r.rank ? C.white : '#17332a' });
      });
    });
    const yR = byTime ? 440 : 404;
    K2.withA(c, fin(u, 5.3), () => {
      const o = [R[0], R[2], R[1]], xs = [340, 480, 620];
      T(c, L('快', 'Fast'), 230, yR, { color: C.muted }); T(c, L('慢', 'Slow'), 730, yR, { color: C.muted });
      o.forEach((r, i) => { T(c, L(r.zh, r.en), xs[i], yR, { size: 32, color: r.col }); if (i) T(c, '>', xs[i] - 70, yR, { size: 32 }); });
    });
    if (byTime) T(c, L('時間越短，跑得越快', 'Less time means faster'), 480, 500, { size: 32, color: C.key, a: fin(u, 6.2) });
    else {
      T(c, L('距離越長，跑得越快', 'More distance means faster'), 480, 456, { size: 28, a: fin(u, 6.1) });
      T(c, L('快慢和「距離」、「時間」都有關', 'Speed depends on both distance and time'), 480, 508, { size: 32, color: C.key, a: fin(u, 7.6) });
    }
  }

  W5.register('race', {
    canvas: 'cvs-race', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) run(c, s, true); else if (s.n === 2) compare(c, s, true); else if (s.n === 3) run(c, s, false); else compare(c, s, false);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
