/* 物12 動手做：電流天平（lab1）、感應電流方向（lab2）、磁鐵穿線圈波形（lab3）、斜軌金屬棒（lab4）。滑桿畫在圖裡。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const P = window.P27, {w: WHITE, d: DIM, y: YEL, b: TEAL, o: CORAL, g: GREEN, r: RED} = P;
  const pen = c => (s, x, y, col = WHITE, size = 24, align = 'center', max = 900) => P.fitText(c, s, x, y, size, col, max, align);
  const ball = (c, x, y, r, col) => P.dot(c, x, y, col, r);
  const bg = c => { c.clearRect(0, 0, 960, 480); c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, 480); };
  const pos = (cv, e) => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 480 / r.height}; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  /* 滑桿：list = [{y,min,max,step,get,set,col,label}]，軌道固定在 X0~X1 */
  function sliders(cv, c, list, redraw, X0 = 340, X1 = 900) {
    const txt = pen(c);
    const paint = () => list.forEach(s => {
      const x = X0 + (X1 - X0) * (s.get() - s.min) / (s.max - s.min);
      txt(s.label(), 24, s.y, s.col, 24, 'left', X0 - 50);
      c.lineWidth = 8; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
      c.strokeStyle = s.col; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(x, s.y); c.stroke();
      ball(c, x, s.y, 18, s.col);
    });
    let drag = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 480 / r.height}; };
    const hit = p => list.find(s => Math.abs(p.y - s.y) < 28 && p.x > X0 - 30 && p.x < X1 + 30);
    const set = p => {
      const raw = drag.min + (p.x - X0) / (X1 - X0) * (drag.max - drag.min), st = drag.step || 1;
      const v = +(Math.max(drag.min, Math.min(drag.max, Math.round(raw / st) * st))).toFixed(2);
      if (v !== drag.get()) { drag.set(v); redraw(); }
    };
    cv.addEventListener('pointerdown', e => { const p = pos(e); drag = hit(p); if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
    cv.addEventListener('touchstart', e => { if (hit(pos(e.touches[0]))) e.preventDefault(); }, {passive: false});
    return paint;
  }
  const button = (host, fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); host.append(b); return b; };
  const listen = f => { document.addEventListener('langchange', f); document.addEventListener('motiontab', f); f(); };


  const arrowAt = (x1, y1, x2, y2, col, c, lw = 7) => W5.arrow(c, x1, y1, x2, y2, col, lw, lw * 2.6);

  /* ── lab1：電流天平 ── */
  (() => {
    const cv = $('lab1'), out = $('out1'), ctl = $('ctl1');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c), TARGET = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20];
    let I = 1, B = 0.2, dir = 1, mass = 12;
    const paintSl = sliders(cv, c, [
      {y: 390, min: 0, max: 5, step: 0.5, col: CORAL, get: () => I, set: v => { I = v; }, label: () => tr('電流 ', 'Current ') + I.toFixed(1) + ' A'},
      {y: 446, min: 0.1, max: 0.5, step: 0.1, col: TEAL, get: () => B, set: v => { B = v; }, label: () => tr('磁場 ', 'Field ') + B.toFixed(1) + ' T'}
    ], draw);
    function draw() {
      bg(c);
      const F = I * B * 0.1, W = mass * 0.01, net = W - dir * F, ok = Math.abs(net) < 1e-6;
      const t = Math.max(-0.16, Math.min(0.16, net * 1.4));        /* 正值：砝碼端下沉 */
      const PX = 480, PY = 120, ARM = 250, dx = Math.cos(t) * ARM, dy = Math.sin(t) * ARM;
      const lx = PX - dx, ly = PY - dy, rx = PX + dx, ry = PY + dy;
      P.line(c, PX, PY, PX, 330, DIM, 8); P.line(c, PX - 60, 330, PX + 60, 330, DIM, 8);
      P.line(c, lx, ly, rx, ry, WHITE, 9); ball(c, PX, PY, 11, YEL);
      /* 左端：磁鐵兩極間的導線（端視） */
      const wy = ly + 130;
      P.line(c, lx, ly, lx, wy - 20, WHITE, 3);
      P.box(c, lx - 190, wy - 45, 90, 90, null, P.NCOL, 6); txt('N', lx - 145, wy, WHITE, 32);
      P.box(c, lx + 100, wy - 45, 90, 90, null, P.SCOL, 6); txt('S', lx + 145, wy, WHITE, 32);
      for (const yy of [wy - 32, wy + 32]) arrowAt(lx - 92, yy, lx + 92, yy, 'rgba(125,212,196,.45)', c, 3);
      P.odot(c, lx, wy, RED, 20, dir > 0);
      if (F > 0) arrowAt(lx, wy + dir * 26, lx, wy + dir * (26 + 24 + F * 260), YEL, c);
      txt(tr('磁力', 'Magnetic force'), lx + 62, wy + dir * 74, YEL, 24);
      /* 右端：砝碼 */
      P.line(c, rx, ry, rx, ry + 70, WHITE, 3);
      P.box(c, rx - 48, ry + 70, 96, 60, DIM, '#3a4a46', 8);
      txt(mass + ' g', rx, ry + 100, WHITE, 28);
      txt(dir > 0 ? tr('電流穿入紙面', 'Current into the page') : tr('電流穿出紙面', 'Current out of the page'), 40, 34, RED, 24, 'left', 360);
      txt('L = 0.10 m', 920, 34, DIM, 24, 'right', 200);
      paintSl();
      const nums = tr(`磁力 ILB ＝ ${F.toFixed(2)} N，砝碼重 ＝ ${W.toFixed(2)} N。`, `ILB = ${F.toFixed(2)} N, weight = ${W.toFixed(2)} N.`);
      out.textContent = nums + (ok ? tr('平衡了！', ' Balanced!')
        : dir < 0 ? tr('磁力向上，和砝碼同一邊轉，怎樣都不會平衡。', ' The force points up and turns the beam the same way as the mass, so it can never balance.')
        : net > 0 ? tr('磁力不夠。', ' The force is too small.') : tr('磁力太大。', ' The force is too large.'));
    }
    const a = button(ctl, () => { dir = -dir; draw(); });
    const b = button(ctl, () => { let m; do { m = pick(TARGET); } while (m === mass); mass = m; draw(); });
    listen(() => { a.textContent = tr('電流反向', 'Reverse current'); b.textContent = tr('換一個砝碼', 'New mass'); draw(); });
  })();

  /* ── lab2：線圈前半部的電流往哪邊 ── */
  (() => {
    const cv = $('lab2'), out = $('out2'), ctl = $('ctl2');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    let q = {n: true, move: 1}, ans = null, t = 0, raf = 0;
    const truth = () => q.move === 0 ? 'none' : (q.n ? 1 : -1) * q.move > 0 ? 'up' : 'down';
    const CX = 620, CY = 220;
    function draw() {
      bg(c);
      const ease = t * t * (3 - 2 * t), shift = q.move === 1 ? ease * 130 - 65 : q.move === -1 ? 65 - ease * 130 : 0;
      const mx = 250 + (ans ? shift : (q.move === 1 ? -65 : q.move === -1 ? 65 : 0));
      P.ring(c, CX, CY, 130, 50, 'back', '#e8a15a', 12);
      P.magnet(c, mx, CY, 220, 70, q.n);
      P.ring(c, CX, CY, 130, 50, 'front', '#e8a15a', 12);
      if (!ans) {
        if (q.move) arrowAt(mx - q.move * 60, CY - 80, mx + q.move * 60, CY - 80, YEL, c);
        txt(q.move === 1 ? tr('磁鐵向右靠近', 'Magnet approaching') : q.move === -1 ? tr('磁鐵向左遠離', 'Magnet moving away') : tr('磁鐵停著不動', 'Magnet at rest'), mx, CY - 120, YEL, 28, 'center', 340);
      }
      txt('?', CX + 82, CY, ans ? 'rgba(0,0,0,0)' : RED, 44);
      if (ans) {
        const tv = truth();
        if (tv !== 'none') {
          const s = tv === 'up' ? -1 : 1;
          arrowAt(CX + 82, CY - s * 70, CX + 82, CY + s * 70, RED, c, 9);
          txt(tr('電流', 'Current'), CX + 100, CY, RED, 28, 'left', 140);
          arrowAt(mx - 40, CY + 84, mx - 40 + (q.move > 0 ? -90 : 90), CY + 84, TEAL, c);
          txt(q.move > 0 ? tr('線圈推它', 'Coil pushes it') : tr('線圈拉它', 'Coil pulls it'), mx - 40, CY + 122, TEAL, 24, 'center', 260);
        } else txt(tr('沒有電流', 'No current'), CX + 150, CY, WHITE, 28, 'center', 200);
      }
      txt(tr('線圈右側弧＝靠近你的前半部', 'The right-hand arc is the front half'), 930, 440, DIM, 24, 'right', 520);
      if (!ans) out.textContent = tr('線圈前半部的電流往哪邊？先猜再看。', 'Which way does the current flow on the front half? Predict first.');
      else {
        const tv = truth();
        const why = q.move === 0 ? tr('磁通量沒有改變。', 'The flux does not change.')
          : tr(`向${q.n ? '右' : '左'}的磁通量${q.move > 0 ? '增加' : '減少'}，感應磁場向${(q.n ? 1 : -1) * q.move > 0 ? '左' : '右'}。`,
               `The ${q.n ? 'rightward' : 'leftward'} flux ${q.move > 0 ? 'increases' : 'decreases'}, so the induced field points ${(q.n ? 1 : -1) * q.move > 0 ? 'left' : 'right'}.`);
        out.textContent = (ans === tv ? tr('答對了！', 'Correct! ') : tr('再看一次：', 'Look again: ')) + why;
      }
    }
    const answer = v => {
      if (ans) return;
      ans = v; t = 0; cancelAnimationFrame(raf);
      let t0 = null;
      const step = now => { t0 = t0 ?? now; t = Math.min(1, (now - t0) / 1600); draw(); if (t < 1) raf = requestAnimationFrame(step); };
      draw(); raf = requestAnimationFrame(step);
    };
    const up = button(ctl, () => answer('up')), down = button(ctl, () => answer('down')), none = button(ctl, () => answer('none'));
    const next = button(ctl, () => {
      const old = q; do { q = {n: pick([true, false]), move: pick([1, 1, -1, -1, 0])}; } while (q.n === old.n && q.move === old.move);
      ans = null; t = 0; cancelAnimationFrame(raf); draw();
    });
    listen(() => { up.textContent = tr('向上', 'Up'); down.textContent = tr('向下', 'Down'); none.textContent = tr('沒有電流', 'No current'); next.textContent = tr('換一題', 'Next'); draw(); });
  })();

  /* ── lab3：磁鐵穿過線圈的電壓波形 ── */
  (() => {
    const cv = $('lab3'), out = $('out3'), ctl = $('ctl3');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    let v = 1, N = 100, run = null, last = null, prev = null, raf = 0, now_t = -2;
    const paintSl = sliders(cv, c, [
      {y: 390, min: 1, max: 3, col: CORAL, get: () => v, set: x => { v = x; }, label: () => tr('磁鐵速率 ×', 'Speed ×') + v},
      {y: 446, min: 100, max: 300, step: 100, col: TEAL, get: () => N, set: x => { N = x; }, label: () => tr('匝數 ', 'Turns ') + N}
    ], draw);
    const PEAK = (() => { let m = 0; for (let x = 0; x < 3; x += 0.01) m = Math.max(m, x * Math.pow(1 + x * x, -2.5)); return m; })();
    const emf = (r, t) => { const x = r.v * t / 0.35; return r.N / 100 * r.v * x * Math.pow(1 + x * x, -2.5) / PEAK; };
    const GX = t => 650 + 140 * t, GY = e => 190 - 15 * e;
    function trace(r, to, col, lw) {
      c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
      for (let t = -2; t <= to + 1e-9; t += 0.01) t === -2 ? c.moveTo(GX(t), GY(emf(r, t))) : c.lineTo(GX(t), GY(emf(r, t)));
      c.stroke();
    }
    function draw() {
      bg(c);
      const r = run || last;
      /* 左側：磁鐵和線圈 */
      const turns = (run ? run.N : N) / 100, mx = 160 + Math.max(-105, Math.min(105, (run ? run.v * now_t : -2) * 130));
      for (let i = 0; i < turns; i++) P.ring(c, 160 + (i - (turns - 1) / 2) * 22, 190, 80, 26, 'back', '#e8a15a', 7);
      P.magnet(c, mx, 190, 96, 40, true);
      for (let i = 0; i < turns; i++) P.ring(c, 160 + (i - (turns - 1) / 2) * 22, 190, 80, 26, 'front', '#e8a15a', 7);
      txt(N + tr(' 匝', ' turns'), 160, 300, WHITE, 24);
      /* 右側：電壓－時間圖 */
      P.line(c, GX(-2), 190, GX(2) + 10, 190, WHITE, 3); P.line(c, GX(-2), 30, GX(-2), 350, WHITE, 3);
      txt(tr('電壓', 'Voltage'), GX(-2) + 12, 36, WHITE, 24, 'left', 160);
      txt(tr('時間', 'Time'), GX(2), 214, WHITE, 24, 'center', 100);
      if (prev) trace(prev, 2, 'rgba(255,255,255,.35)', 3);
      if (r) trace(r, run ? now_t : 2, YEL, 5);
      if (prev) txt(tr('灰線：上一次', 'Grey: last run'), GX(2), 36, DIM, 22, 'right', 260);
      paintSl();
      if (run) out.textContent = tr('磁鐵通過中……', 'Passing…');
      else if (!last) out.textContent = tr('先按「讓磁鐵通過」，再改一個條件做第二次。', 'Send the magnet through, then change one setting and run again.');
      else out.textContent = tr(`黃線：波峰 ${(last.N / 100 * last.v).toFixed(0)}、每半邊面積 ${(last.N / 100).toFixed(0)}（相對值）。面積只看匝數，不看快慢。`,
        `Yellow: peak ${(last.N / 100 * last.v).toFixed(0)}, area of each half ${(last.N / 100).toFixed(0)} (relative). Area depends on turns, not speed.`);
    }
    const go = button(ctl, () => {
      cancelAnimationFrame(raf);
      if (last) prev = last;
      run = {v, N}; now_t = -2;
      const end = 2 / run.v; let t0 = null;
      const step = ts => {
        t0 = t0 ?? ts; const u = (ts - t0) / 1000 / (2 * end);
        now_t = u >= 1 ? 2 : -end + 2 * end * u;
        if (u >= 1) { last = run; run = null; draw(); return; }
        draw(); raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    const clr = button(ctl, () => { cancelAnimationFrame(raf); run = last = prev = null; now_t = -2; draw(); });
    listen(() => { go.textContent = tr('讓磁鐵通過', 'Send magnet through'); clr.textContent = tr('清除波形', 'Clear'); draw(); });
  })();

  /* ── lab4：斜軌上的金屬棒 ── L＝1 m、θ＝30°、g＝10、磁場垂直斜面 */
  (() => {
    const cv = $('lab4'), out = $('out4'), ctl = $('ctl4');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c), TARGET = [1, 2, 3, 4, 6];
    let B = 1, R = 1, m = 0.1, goal = 4, t = 0, on = false, raf = 0;
    const reset = () => { cancelAnimationFrame(raf); on = false; t = 0; };
    const slide = (y, o) => ({y, ...o, set: v => { reset(); o.set(v); }});
    const paintSl = sliders(cv, c, [
      slide(360, {min: 1, max: 2, step: 0.5, col: TEAL, get: () => B, set: v => { B = v; }, label: () => tr('磁場 ', 'Field ') + B.toFixed(1) + ' T'}),
      slide(412, {min: 1, max: 4, col: CORAL, get: () => R, set: v => { R = v; }, label: () => tr('電阻 ', 'Resistance ') + R + ' Ω'}),
      slide(464, {min: 0.1, max: 0.4, step: 0.1, col: YEL, get: () => m, set: v => { m = v; }, label: () => tr('質量 ', 'Mass ') + m.toFixed(1) + ' kg'})
    ], draw);
    const vt = () => m * 5 * R / (B * B), tau = () => m * R / (B * B);
    const vel = s => vt() * (1 - Math.exp(-s / tau()));
    const dist = s => vt() * (s - tau() * (1 - Math.exp(-s / tau())));
    const GX = s => 560 + 56 * s, GY = v => 290 - 28 * v;
    function draw() {
      bg(c);
      const v = vel(t);
      /* 斜面（側看）：刻度往上坡移動代表棒子往下滑 */
      const x0 = 40, y0 = 90, cos = Math.cos(Math.PI / 6), sin = 0.5, L = 440;
      const at = s => [x0 + cos * s, y0 + sin * s];
      P.line(c, ...at(0), ...at(L), WHITE, 8);
      P.line(c, x0, y0 + sin * L, x0 + cos * L, y0 + sin * L, DIM, 3);
      txt('30°', x0 + cos * L - 110, y0 + sin * L - 24, DIM, 24);
      const off = (dist(t) * 30) % 55;
      for (let s = L - off; s > 0; s -= 55) { const [ax, ay] = at(s); P.line(c, ax, ay, ax - sin * 16, ay + cos * 16, DIM, 3); }
      const [rx, ry] = at(230), bx = rx + sin * 22, by = ry - cos * 22;
      ball(c, bx, by, 20, '#c9d2da');
      const G = 46 + m * 200, Fb = v / vt() * G;
      arrowAt(bx + cos * 26, by + sin * 26, bx + cos * (26 + G), by + sin * (26 + G), WHITE, c);
      if (Fb > 8) arrowAt(bx - cos * 26, by - sin * 26, bx - cos * (26 + Fb), by - sin * (26 + Fb), YEL, c);
      txt(tr('重力分力', 'Gravity'), 300, 188, WHITE, 24, 'left', 150);
      txt(tr('磁力', 'Magnetic'), 168, 112, YEL, 24, 'left', 130);
      arrowAt(56, 268, 56 + sin * 62, 268 - cos * 62, TEAL, c, 5);
      txt(tr('B 垂直斜面', 'B ⊥ slope'), 82, 268, TEAL, 24, 'left', 180);
      /* v–t 圖 */
      P.line(c, GX(0), GY(0), GX(6) + 8, GY(0), WHITE, 3); P.line(c, GX(0), GY(0), GX(0), 34, WHITE, 3);
      for (let k = 2; k <= 8; k += 2) { P.line(c, GX(0), GY(k), GX(6), GY(k), 'rgba(255,255,255,.1)', 2); txt(String(k), GX(0) - 18, GY(k), DIM, 22); }
      for (let k = 2; k <= 6; k += 2) txt(String(k), GX(k), GY(0) + 20, DIM, 22);
      txt('v (m/s)', GX(0) + 12, 30, WHITE, 22, 'left', 120); txt('t (s)', 928, GY(0) - 22, WHITE, 22);
      P.line(c, GX(0), GY(goal), GX(6), GY(goal), GREEN, 3, true);
      txt(tr('目標 ', 'Goal ') + goal, GX(6), GY(goal) - 18, GREEN, 24, 'right', 160);
      c.strokeStyle = YEL; c.lineWidth = 5; c.beginPath();
      for (let s = 0; s <= t + 1e-9; s += 0.02) s ? c.lineTo(GX(s), GY(vel(s))) : c.moveTo(GX(0), GY(0));
      c.stroke();
      paintSl();
      if (!on && !t) out.textContent = tr(`調整三個條件，讓終端速度剛好是 ${goal} m/s，再放開金屬棒。`, `Set the three sliders so the terminal speed is ${goal} m/s, then release the bar.`);
      else out.textContent = tr(`速率 ${v.toFixed(2)} m/s；終端速度 mgR sin30°/(B²L²) ＝ ${vt().toFixed(2)} m/s。`, `Speed ${v.toFixed(2)} m/s; terminal speed mgR sin30°/(B²L²) = ${vt().toFixed(2)} m/s.`)
        + (!on && Math.abs(vt() - goal) < 0.01 ? tr('達標！', ' On target!') : '');
    }
    const go = button(ctl, () => {
      reset(); on = true; let t0 = null;
      const step = ts => { t0 = t0 ?? ts; t = Math.min(6, (ts - t0) / 1000); if (t >= 6) on = false; draw(); if (on) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    });
    const nx = button(ctl, () => { reset(); let g; do { g = pick(TARGET); } while (g === goal); goal = g; draw(); });
    listen(() => { go.textContent = tr('放開金屬棒', 'Release the bar'); nx.textContent = tr('換一個目標', 'New goal'); draw(); });
  })();
})();
