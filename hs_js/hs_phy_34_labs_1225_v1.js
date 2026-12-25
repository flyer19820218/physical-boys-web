/* 物4 三座動手做：液深與器壁、潛到目標深度、猜磅秤讀數。滑桿直接畫在畫布裡。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {w, d, b, y, o, g, COL, rgba, clamp01, water, text, line, point, liquid, wall, ball, force, scale, arrow} = P34Art;
  const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
  const n0 = v => Math.round(v).toString();

  /* 一座實驗台：畫布、滑桿、按鈕。sliders 的 get/set 直接讀寫自己的狀態。 */
  function bench(key, sliders, draw, onChange) {
    const cv = $('lab-' + key + '-cv');
    if (!cv) return null;
    const c = cv.getContext('2d');
    const out = $('lab-' + key + '-out');
    let drag = null;
    const api = {c, out, render};
    function slider(s) {
      const v = s.get(), x = s.x + (v - s.min) / (s.max - s.min) * s.w;
      text(c, s.label(), s.x - 16, s.y, 22, w, 200, 'right');
      line(c, s.x, s.y, s.x + s.w, s.y, rgba(d, .45), 8);
      line(c, s.x, s.y, x, s.y, b, 8);
      point(c, x, s.y, y, 16);
      text(c, s.format(v), s.x + s.w + 28, s.y, 22, y, 150, 'left');
    }
    function render() {
      c.clearRect(0, 0, 960, 540); c.fillStyle = COL.bg; c.fillRect(0, 0, 960, 540);
      draw(c);
      sliders.forEach(slider);
    }
    const at = e => {
      const r = cv.getBoundingClientRect();
      return [(e.clientX - r.left) * 960 / r.width, (e.clientY - r.top) * 540 / r.height];
    };
    function move(e) {
      const [px] = at(e), s = drag;
      const raw = s.min + clamp((px - s.x) / s.w, 0, 1) * (s.max - s.min);
      s.set(+(Math.round(raw / s.step) * s.step).toFixed(2));
      onChange(); render();
    }
    cv.addEventListener('pointerdown', e => {
      const [px, py] = at(e);
      drag = sliders.find(s => Math.abs(py - s.y) < 24 && px > s.x - 24 && px < s.x + s.w + 24) || null;
      if (drag) { cv.setPointerCapture(e.pointerId); move(e); }
    });
    cv.addEventListener('pointermove', e => { if (drag) move(e); });
    cv.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('pointercancel', () => { drag = null; });
    document.addEventListener('langchange', render);
    return api;
  }
  const buttons = (key, fn) => document.querySelectorAll('#lab-' + key + ' [data-lab]').forEach(btn => btn.addEventListener('click', () => fn(btn.dataset.lab)));
  const press = (key, id, on) => document.querySelector('#lab-' + key + ' [data-lab="' + id + '"]')?.setAttribute('aria-pressed', String(on));

  /* ── 1. 同樣的底壓，不同的水重 ── */
  (() => {
    let shape = 0, h = 30, rho = 1, shown = false;
    const K = [0, .14, -.12];                       /* 每升高 1 cm，器寬改變幾 cm（底寬 10 cm、厚 10 cm） */
    const values = () => {
      const P = rho * h, F = P * 100, W = rho * 10 * (10 * h + K[shape] * h * h / 2);
      return {P, F, W};
    };
    const lab = bench('depth', [
      {x: 250, y: 455, w: 520, min: 10, max: 50, step: 1, get: () => h, set: v => h = v, label: () => tr('水深 h', 'Depth h'), format: v => v + ' cm'},
      {x: 250, y: 510, w: 520, min: .8, max: 1.4, step: .1, get: () => rho, set: v => rho = v, label: () => tr('液體密度', 'Density'), format: v => v.toFixed(1) + ' g/cm³'}
    ], c => {
      const cx = 250, base = 400, sx = 18, sy = 5.4;
      const half = cm => (10 + K[shape] * cm) * sx / 2;
      const top = base - h * sy;
      liquid(c, [[cx - half(0), base], [cx + half(0), base], [cx + half(h), top], [cx - half(h), top]], water, .35 + (rho - .8) * .5, [cx - half(h), cx + half(h), top]);
      wall(c, [[cx - half(52), base - 52 * sy], [cx - half(0), base], [cx + half(0), base], [cx + half(52), base - 52 * sy]]);
      line(c, cx, top, cx, base, y, 2, true);
      text(c, 'h = ' + h + ' cm', cx, (top + base) / 2, 24, y, 160);
      text(c, tr('底面積 100 cm²', 'Base 100 cm²'), cx, base + 24, 22, d, 260);
      const {P, F, W} = values();
      const bar = (x, v, col, label) => {
        const hh = shown ? Math.min(270, v / 8000 * 270) : 40;
        c.fillStyle = rgba(col, shown ? .85 : .2); c.fillRect(x - 55, 360 - hh, 110, hh);
        text(c, shown ? n0(v) + ' gw' : '?', x, 360 - hh - 20, 26, col, 160);
        text(c, label, x, 386, 22, w, 190);
      };
      bar(610, F, y, tr('底面受力 F', 'Bottom force F'));
      bar(820, W, b, tr('液體重量 W', 'Liquid weight W'));
      line(c, 520, 360, 910, 360, d, 2);
      text(c, tr('底壓 P = ρh = ', 'P = ρh = ') + (shown ? P.toFixed(0) + ' gf/cm²' : '?'), 715, 40, 26, w, 420);
    }, () => { shown = false; });
    if (!lab) return;
    function say() {
      const {F, W} = values(), diff = F - W;
      lab.out.textContent = !shown ? tr('先猜：F 比 W 大、小，還是一樣？', 'Guess first: is F bigger than W, smaller, or equal?')
        : Math.abs(diff) < 1 ? tr('F = W：直壁只有水平方向的力，不分擔重量。', 'F = W: vertical walls push only sideways.')
        : diff < 0 ? tr('F < W：斜壁向上托住 ' + n0(-diff) + ' gw。', 'F < W: the sloped walls carry ' + n0(-diff) + ' gw.')
        : tr('F > W：斜壁向下壓水 ' + n0(diff) + ' gw。', 'F > W: the walls push down with ' + n0(diff) + ' gw.');
    }
    const redraw = () => { [0, 1, 2].forEach(i => press('depth', 'shape' + i, i === shape)); say(); lab.render(); };
    buttons('depth', id => { if (id === 'show') shown = true; else { shape = +id.slice(5); shown = false; } redraw(); });
    $('lab-depth-cv').addEventListener('pointerup', say);
    $('lab-depth-cv').addEventListener('pointerdown', say);
    document.addEventListener('langchange', say);
    redraw();
  })();

  /* ── 2. 讓球剛好潛到目標深度（g = 10） ── */
  (() => {
    const TARGETS = [1.8, .8, 1.25, 5];
    let rho = .6, v = 3, ti = 0, time = null, raf = 0, last = 0;
    const acc = () => 10 * (1 / rho - 1);
    const deepest = () => v * v / (2 * acc());
    const total = () => 2 * v / acc();
    const lab = bench('buoy', [
      {x: 250, y: 455, w: 520, min: .3, max: .8, step: .05, get: () => rho, set: n => rho = n, label: () => tr('球的密度', 'Ball density'), format: n => n.toFixed(2) + ' g/cm³'},
      {x: 250, y: 510, w: 520, min: 2, max: 6, step: .5, get: () => v, set: n => v = n, label: () => tr('入水速度', 'Entry speed'), format: n => n.toFixed(1) + ' m/s'}
    ], c => {
      const target = TARGETS[ti], max = Math.max(2, target * 1.5), surf = 80, bottom = 405;
      const Y = m => surf + Math.min(m, max) / max * (bottom - surf);
      liquid(c, [[50, surf], [500, surf], [500, bottom], [50, bottom]], water, .34, [50, 500, surf]);
      line(c, 50, Y(target), 500, Y(target), y, 3, true);
      text(c, tr('目標 ', 'Target ') + target + ' m', 410, Y(target) - 18, 24, y, 170);
      const t = time == null ? 0 : time, depth = v * t - acc() * t * t / 2;
      ball(c, 260, time == null ? surf - 24 : Y(Math.max(0, depth)), 22, o);
      if (time == null) force(c, 260, surf + 2, 'down', 48, w, 'v', 'right');
      /* v–t 圖：向下為正 */
      const X = tt => 590 + tt / total() * 300, V = vv => 240 - vv / 6 * 130;
      arrow(c, 590, 390, 590, 80, d, 2, 10); arrow(c, 590, 240, 920, 240, d, 2, 10);
      text(c, tr('v（向下為正）', 'v (down +)'), 600, 56, 22, d, 220, 'left');
      text(c, 't', 932, 262, 22, d);
      if (time != null) {
        line(c, X(0), V(v), X(t), V(v - acc() * t), b, 5);
        point(c, X(t), V(v - acc() * t), y, 7);
      }
      text(c, tr('深度 ', 'Depth ') + (time == null ? '0.00' : Math.max(0, depth).toFixed(2)) + ' m', 110, 40, 26, w, 300);
    }, () => { stop(); time = null; });
    if (!lab) return;
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function say() {
      const target = TARGETS[ti];
      if (time == null || time < total()) { lab.out.textContent = tr('最深處要剛好在 ' + target + ' m。先算 v² ÷ 2a。', 'Make the deepest point exactly ' + target + ' m. Work out v² ÷ 2a.'); return; }
      const h = deepest(), hit = Math.abs(h - target) < .03;
      const res = tr('a = ' + acc().toFixed(1) + ' m/s²，最深 ' + h.toFixed(2) + ' m，水中共 ' + total().toFixed(2) + ' s。', 'a = ' + acc().toFixed(1) + ' m/s², depth ' + h.toFixed(2) + ' m, ' + total().toFixed(2) + ' s in water. ');
      lab.out.textContent = res + (hit ? tr('命中！', 'On target!') : h > target ? tr('太深了。', 'Too deep.') : tr('太淺了。', 'Too shallow.'));
    }
    function frame(ts) {
      const rate = Math.min(1, total() / 2);        /* 太快的情況放慢播放，至少看 2 秒 */
      if (last) time = Math.min(total(), time + Math.min(.05, (ts - last) / 1000) * rate);
      last = ts; lab.render();
      if (time < total() && !document.hidden) raf = requestAnimationFrame(frame); else { raf = 0; say(); }
    }
    buttons('buoy', id => {
      stop();
      if (id === 'target') { ti = (ti + 1) % TARGETS.length; time = null; lab.render(); say(); }
      else { time = 0; last = 0; say(); raf = requestAnimationFrame(frame); }
    });
    const halt = () => { if (raf) { stop(); time = null; lab.render(); say(); } };
    document.addEventListener('motiontab', halt);
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); });
    $('lab-buoy-cv').addEventListener('pointerdown', say);
    document.addEventListener('langchange', say);
    lab.render(); say();
  })();

  /* ── 3. 猜磅秤讀數（球 200 cm³、杯 100 gw、液體 800 cm³） ── */
  (() => {
    let mode = 'tied', rb = .6, rl = 1, shown = false;
    const state = () => {
      const m = 200 * rb, wl = 800 * rl, all = 100 + wl + m;
      let T = 0, read = all, sub = 1, where = 'mid';
      if (mode === 'tied') {
        if (rb < rl - 1e-9) T = 200 * (rl - rb); else where = rb > rl + 1e-9 ? 'bottom' : 'mid';
      } else if (mode === 'hung') {
        if (rb > rl + 1e-9) { T = 200 * (rb - rl); read = 100 + wl + 200 * rl; }
        else if (rb < rl - 1e-9) { where = 'top'; sub = rb / rl; }
      } else {
        if (rb < rl - 1e-9) { where = 'top'; sub = rb / rl; } else if (rb > rl + 1e-9) where = 'bottom';
      }
      return {m, wl, all, T, read, sub, where};
    };
    const lab = bench('scale', [
      {x: 250, y: 468, w: 520, min: .2, max: 2, step: .1, get: () => rb, set: v => rb = v, label: () => tr('球的密度', 'Ball density'), format: v => v.toFixed(1) + ' g/cm³'},
      {x: 250, y: 516, w: 520, min: .8, max: 1.2, step: .1, get: () => rl, set: v => rl = v, label: () => tr('液體密度', 'Liquid density'), format: v => v.toFixed(1) + ' g/cm³'}
    ], c => {
      const s = state(), cx = 280, left = 130, right = 430, base = 350, R = 44;
      const level = base - 190 - 30 * s.sub;
      const by = s.where === 'bottom' ? base - R : s.where === 'top' ? level + R * (2 * s.sub - 1) : (mode === 'hung' ? 270 : 240);
      liquid(c, [[left, base], [right, base], [right, level], [left, level]], water, .2 + (rl - .8) * .9, [left, right, level]);
      if (mode === 'tied') line(c, cx, base, cx + (s.T ? 0 : 36), s.T ? by + R : by + R * .6, s.T ? w : d, 3);
      if (mode === 'hung') {
        line(c, cx - 70, 40, cx + 70, 40, d, 8);
        if (s.T) line(c, cx, 40, cx, by - R, w, 3);
        else { line(c, cx, 40, cx + 30, level - 90, d, 3); line(c, cx + 30, level - 90, cx + 6, by - R, d, 3); }
      }
      ball(c, cx, by, R, o);
      wall(c, [[left, 80], [left, base], [right, base], [right, 80]]);
      scale(c, cx, base + 4, 340, shown ? n0(s.read) + ' gw' : '? gw');
      const row = (i, label, value, col = w) => text(c, label + '　' + value, 700, 90 + i * 62, 26, col, 440);
      row(0, tr('球重', 'Ball weight'), n0(s.m) + ' gw');
      row(1, tr('液重', 'Liquid weight'), n0(s.wl) + ' gw');
      row(2, tr('杯重', 'Cup weight'), '100 gw');
      row(3, tr('繩張力 T', 'Tension T'), shown ? n0(s.T) + ' gw' : '?', b);
      row(4, tr('磅秤讀數', 'Scale reading'), shown ? n0(s.read) + ' gw' : '?', y);
    }, () => { shown = false; });
    if (!lab) return;
    function say() {
      const s = state();
      lab.out.textContent = !shown ? tr('先心算讀數：哪些重量壓在磅秤上？', 'Predict the reading: what does the scale support?')
        : mode === 'hung' && s.T ? tr('上方的線分擔了 ' + n0(s.T) + ' gw，讀數 = 杯 + 液 + 浮力。', 'The thread carries ' + n0(s.T) + ' gw: reading = cup + liquid + buoyancy.')
        : mode === 'tied' && s.T ? tr('繩子是系統內部的力，讀數 = 杯 + 液 + 球。', 'The thread is internal: reading = cup + liquid + ball.')
        : tr('沒有外面的東西分擔重量，讀數 = 杯 + 液 + 球。', 'Nothing outside helps: reading = cup + liquid + ball.');
    }
    const redraw = () => { ['tied', 'hung', 'free'].forEach(m => press('scale', m, m === mode)); say(); lab.render(); };
    buttons('scale', id => { if (id === 'show') shown = true; else { mode = id; shown = false; } redraw(); });
    $('lab-scale-cv').addEventListener('pointerup', say);
    $('lab-scale-cv').addEventListener('pointerdown', say);
    document.addEventListener('langchange', say);
    redraw();
  })();
})();
