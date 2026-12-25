/* 化7 動手做：① 切立方體看表面積倍數 ② 神祕反應找級數 ③ 自己配碘鐘。滑桿畫在圖下方。 */
(() => {
  'use strict';
  const W = 960, H = 540;
  const $ = id => document.getElementById(id);

  function makeLab(id, sliders, draw) {
    const cv = $(id), c = cv.getContext('2d');
    const txt = (s, x, y, col = '#f6f3ea', size = 24, align = 'center', max) => {
      c.font = `700 ${size}px "Noto Sans TC","JetBrains Mono",sans-serif`;
      while (max && size > 22 && c.measureText(s).width > max) c.font = `700 ${--size}px "Noto Sans TC","JetBrains Mono",sans-serif`;
      c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
    };
    const ball = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
    const X0 = 300, X1 = 880;
    const paint = () => {
      c.clearRect(0, 0, W, H); c.fillStyle = '#0d201a'; c.fillRect(0, 0, W, H);
      draw(c, txt, ball);
      sliders.forEach(s => {
        const x = X0 + (X1 - X0) * (s.v - s.min) / (s.max - s.min);
        txt(s.label(), 140, s.y, s.col, 24, 'center', 250);
        c.lineWidth = 8; c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
        c.strokeStyle = s.col; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(x, s.y); c.stroke();
        ball(x, s.y, 18, s.col);
      });
    };
    let drag = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height}; };
    const hit = p => sliders.find(s => Math.abs(p.y - s.y) < 26 && p.x > X0 - 30 && p.x < X1 + 30);
    const set = p => {
      const raw = drag.min + (drag.max - drag.min) * Math.max(0, Math.min(1, (p.x - X0) / (X1 - X0)));
      const v = Math.round(raw / drag.step) * drag.step;
      if (v !== drag.v) { drag.v = v; if (drag.onchange) drag.onchange(); paint(); }
    };
    cv.addEventListener('pointerdown', e => { const p = pos(e); drag = hit(p); if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
    cv.addEventListener('touchstart', e => { if (hit(pos(e.touches[0]))) e.preventDefault(); }, {passive: false});
    return paint;
  }

  const button = (row, fn, cls) => {
    const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls;
    b.addEventListener('click', fn); row.appendChild(b); return b;
  };

  /* ── ① 切立方體 ── */
  if ($('lab2')) {
    let show = false;
    const hide = () => { show = false; say(); };
    const A = {min: 1, max: 6, step: 1, v: 2, y: 410, col: '#4dd2ff', label: () => `a ＝ ${A.v}`, onchange: hide};
    const B = {min: 1, max: 6, step: 1, v: 2, y: 457, col: '#ff8040', label: () => `b ＝ ${B.v}`, onchange: hide};
    const C = {min: 1, max: 6, step: 1, v: 2, y: 504, col: '#33cc99', label: () => `c ＝ ${C.v}`, onchange: hide};
    const K = Math.sqrt(3) / 2;
    /* 等角投影的小長方體：(x,y,z) 起點與邊長，只畫看得到的三個面 */
    function block(c, ox, oy, x, y, z, dx, dy, dz) {
      const P = (i, j, k) => [ox + (i - j) * K, oy + (i + j) * 0.5 - k];
      const face = (pts, fill) => {
        c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath();
        c.fillStyle = fill; c.fill(); c.strokeStyle = '#f6f3ea'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke();
      };
      const X = x + dx, Y = y + dy, Z = z + dz;
      face([P(x, y, Z), P(X, y, Z), P(X, Y, Z), P(x, Y, Z)], '#d9a45f');
      face([P(X, y, z), P(X, Y, z), P(X, Y, Z), P(X, y, Z)], '#8d5f31');
      face([P(x, Y, z), P(X, Y, z), P(X, Y, Z), P(x, Y, Z)], '#b37c43');
    }
    const paint = makeLab('lab2', [A, B, C], (c, txt) => {
      const S = 130, a = A.v, b = B.v, cc = C.v;
      txt(tr('原來的立方體', 'Original cube'), 240, 36, '#ffe066', 26);
      txt(tr('切開後（拉開來看）', 'Cut and pulled apart'), 690, 36, '#ffe066', 26);
      block(c, 240, 205, 0, 0, 0, S, S, S);
      const g = 16, s = 110, dx = s / a, dy = s / b, dz = s / cc;
      const tx = s + g * (a - 1), ty = s + g * (b - 1), tz = s + g * (cc - 1);
      const ox = 690 - (tx - ty) * K / 2, oy = 215 - (tx + ty) / 4 + tz / 2;
      for (let k = 0; k < cc; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++)
        block(c, ox, oy, i * (dx + g), j * (dy + g), k * (dz + g), dx, dy, dz);
      const n = a * b * cc, r = (a + b + cc) / 3;
      txt(tr(`共 ${n} 塊`, `${n} piece${n > 1 ? 's' : ''}`), 690, 368, '#f6f3ea', 24);
      txt(show ? tr(`面積 ${+r.toFixed(2)} 倍`, `Area × ${+r.toFixed(2)}`) : tr('面積幾倍？', 'Area × ?'), 240, 368, show ? '#33cc99' : '#a3b8b0', 26);
    });
    const look = button($('out2').parentElement.querySelector('.lab-row') || (() => {
      const row = document.createElement('div'); row.className = 'lab-row'; $('out2').parentElement.appendChild(row); return row;
    })(), () => { show = true; say(); paint(); });
    function say() {
      const a = A.v, b = B.v, c = C.v, r = +((a + b + c) / 3).toFixed(2);
      look.textContent = tr('看答案', 'Reveal');
      $('out2').textContent = show ? tr(`(${a}＋${b}＋${c})/3 ＝ ${r} 倍；塊數是 ${a * b * c}，面積倍數不等於塊數。`, `(${a}+${b}+${c})/3 = ${r}; there are ${a * b * c} pieces, but the area does not grow that much.`)
        : tr('先猜：總表面積是原來的幾倍？', 'Guess first: how many times the original area?');
      if (show && a * b * c === 1) $('out2').textContent = tr('完全沒切，面積是 1 倍。', 'No cuts: the area is 1×.');
    }
    const redraw = () => { say(); paint(); };
    document.addEventListener('langchange', redraw); document.addEventListener('motiontab', redraw); redraw();
  }

  /* ── ② 神祕反應的級數 ── */
  if ($('lab3')) {
    const PUZZLES = [[2, 1], [1, 0], [1, 1], [0, 2], [2, 0], [1, 2]];
    let at = 0, gm = null, gn = null, checked = false, log = [[1, 1]];
    const record = () => {
      if (!log.some(([a, b]) => a === A.v && b === B.v)) log = log.concat([[A.v, B.v]]).slice(-5);
    };
    const A = {min: 1, max: 4, step: 1, v: 1, y: 440, col: '#4dd2ff', label: () => tr(`[A] ${A.v} 倍`, `[A] × ${A.v}`)};
    const B = {min: 1, max: 4, step: 1, v: 1, y: 500, col: '#ff8040', label: () => tr(`[B] ${B.v} 倍`, `[B] × ${B.v}`)};
    const rate = (a, b) => a ** PUZZLES[at][0] * b ** PUZZLES[at][1];
    const paint = makeLab('lab3', [A, B], (c, txt, ball) => {
      txt(tr('反應容器', 'Reaction vessel'), 190, 34, '#ffe066', 26);
      c.strokeStyle = 'rgba(246,243,234,.75)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(60, 70); c.lineTo(60, 370); c.quadraticCurveTo(60, 388, 80, 388); c.lineTo(300, 388); c.quadraticCurveTo(320, 388, 320, 370); c.lineTo(320, 70); c.stroke();
      c.fillStyle = 'rgba(77,210,255,.10)'; c.fillRect(63, 110, 254, 275);
      const place = (i, seed) => [80 + W5.hash(i + seed) * 220, 128 + W5.hash(i * 3 + seed + 7) * 240];
      for (let i = 0; i < A.v * 9; i++) ball(...place(i, 1), 9, '#4dd2ff');
      for (let i = 0; i < B.v * 9; i++) ball(...place(i, 101), 9, '#ff8040');
      txt(tr('量過的初速率（相對值）', 'Measured initial rates (relative)'), 650, 34, '#ffe066', 26, 'center', 560);
      txt('[A]', 450, 84, '#4dd2ff', 24); txt('[B]', 570, 84, '#ff8040', 24); txt(tr('速率', 'Rate'), 760, 84, '#f6f3ea', 24);
      log.forEach(([a, b], i) => {
        const y = 132 + i * 52, now = a === A.v && b === B.v;
        if (now) { c.fillStyle = 'rgba(255,224,102,.14)'; c.fillRect(390, y - 24, 520, 48); }
        txt(String(a), 450, y, '#4dd2ff'); txt(String(b), 570, y, '#ff8040'); txt(String(rate(a, b)), 760, y, now ? '#ffe066' : '#f6f3ea', 28);
      });
    });
    const row = $('row3'), M = [], N = [];
    const pick = (arr, key) => [0, 1, 2].forEach(v => arr.push(button(row, () => { if (key === 'm') gm = v; else gn = v; checked = false; redraw(); })));
    pick(M, 'm'); pick(N, 'n');
    const check = button(row, () => { if (gm === null || gn === null) return; checked = true; redraw(); });
    const next = button(row, () => { at = (at + 1) % PUZZLES.length; gm = gn = null; checked = false; A.v = B.v = 1; log = [[1, 1]]; redraw(); });
    A.onchange = B.onchange = () => { record(); say(); };
    function say() {
      M.forEach((b, v) => { b.textContent = `m＝${v}`; b.setAttribute('aria-pressed', String(gm === v)); });
      N.forEach((b, v) => { b.textContent = `n＝${v}`; b.setAttribute('aria-pressed', String(gn === v)); });
      check.textContent = tr('對答案', 'Check'); next.textContent = tr('換一題', 'New puzzle');
      const [m, n] = PUZZLES[at];
      $('out3').textContent = !checked ? tr('r ＝ k[A]ᵐ[B]ⁿ。一次只改一條滑桿，比較速率。', 'r = k[A]ᵐ[B]ⁿ. Change one slider at a time and compare.')
        : gm === m && gn === n ? tr(`答對了！m＝${m}、n＝${n}，總級數 ${m + n}。`, `Correct! m = ${m}, n = ${n}, overall order ${m + n}.`)
        : tr('還不對。固定 [B]、把 [A] 加倍，速率變幾倍？', 'Not yet. Keep [B], double [A]: how many times is the rate?');
    }
    function redraw() { say(); paint(); }
    document.addEventListener('langchange', redraw); document.addEventListener('motiontab', redraw); redraw();
  }

  /* ── ③ 碘鐘配藥（總體積 11 mL；k 取 3.125×10⁻³ M⁻¹s⁻¹，室溫固定） ── */
  if ($('lab4')) {
    const SPEED = 10;
    let t = 0, running = false, done = false, last = 0, raf = 0, log = [];
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    const reset = () => { stop(); t = 0; done = false; say(); };
    const I = {min: 1, max: 4, step: 1, v: 2, y: 400, col: '#4dd2ff', label: () => `NaI ${I.v} mL`, onchange: reset};
    const S = {min: 1, max: 4, step: 1, v: 2, y: 452, col: '#ff8040', label: () => `K₂S₂O₈ ${S.v} mL`, onchange: reset};
    const Th = {min: .5, max: 2, step: .5, v: 1, y: 504, col: '#33cc99', label: () => `Na₂S₂O₃ ${Th.v.toFixed(1)} mL`, onchange: reset};
    const total = () => 220 * Th.v / (I.v * S.v);
    const paint = makeLab('lab4', [I, S, Th], (c, txt) => {
      const blue = done, level = 150;
      c.fillStyle = blue ? '#1b2466' : 'rgba(190,230,255,.16)';
      c.beginPath(); c.moveTo(73, level); c.lineTo(73, 325); c.quadraticCurveTo(73, 340, 90, 340); c.lineTo(250, 340); c.quadraticCurveTo(267, 340, 267, 325); c.lineTo(267, level); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(246,243,234,.8)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(70, 80); c.lineTo(70, 325); c.quadraticCurveTo(70, 343, 90, 343); c.lineTo(250, 343); c.quadraticCurveTo(270, 343, 270, 325); c.lineTo(270, 80); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.ellipse(170, level, 97, 11, 0, 0, 7); c.stroke();
      txt(blue ? tr('藍黑色！', 'Blue-black!') : running ? tr('還是無色…', 'Still colourless…') : tr('尚未混合', 'Not mixed'), 170, 366, blue ? '#4dd2ff' : '#a3b8b0', 24);
      txt(`${(done ? total() : t).toFixed(0)} s`, 170, 44, '#ffe066', 40);
      txt(tr('這次的配方（總體積 11 mL）', 'This mix (11 mL in all)'), 635, 36, '#ffe066', 26, 'center', 600);
      const rows = [['NaI ＋ NaCl', `${I.v} ＋ ${4 - I.v} mL`], ['K₂S₂O₈ ＋ K₂SO₄', `${S.v} ＋ ${4 - S.v} mL`], [tr('Na₂S₂O₃ ＋ 水', 'Na₂S₂O₃ + water'), `${Th.v.toFixed(1)} ＋ ${(2 - Th.v).toFixed(1)} mL`], [tr('澱粉液', 'Starch'), '1 mL']];
      rows.forEach(([k, v], i) => { txt(k, 345, 84 + i * 36, '#f6f3ea', 23, 'left'); txt(v, 925, 84 + i * 36, '#f6f3ea', 23, 'right'); });
      c.strokeStyle = 'rgba(163,184,176,.4)'; c.beginPath(); c.moveTo(345, 224); c.lineTo(925, 224); c.stroke();
      txt(tr('紀錄', 'Record'), 345, 248, '#ffe066', 24, 'left');
      txt('NaI', 520, 248, '#4dd2ff', 23); txt('K₂S₂O₈', 630, 248, '#ff8040', 23); txt('Na₂S₂O₃', 750, 248, '#33cc99', 23); txt(tr('時間', 'Time'), 880, 248, '#f6f3ea', 23);
      log.forEach((r, i) => {
        const y = 280 + i * 29;
        txt(String(r[0]), 520, y, '#4dd2ff', 23); txt(String(r[1]), 630, y, '#ff8040', 23); txt(r[2].toFixed(1), 750, y, '#33cc99', 23); txt(`${r[3].toFixed(0)} s`, 880, y, '#f6f3ea', 23);
      });
    });
    const row = $('row4');
    const go = button(row, () => { if (running) return; t = 0; done = false; running = true; last = 0; say(); raf = requestAnimationFrame(tick); });
    const wipe = button(row, () => { log = []; reset(); paint(); });
    function tick(ts) {
      if (!running) return;
      if (!$('tab4').classList.contains('active') || document.hidden) { reset(); paint(); return; }
      t += last ? Math.min(.1, (ts - last) / 1000) * SPEED : 0; last = ts;
      if (t >= total()) {
        stop(); done = true;
        const r = [I.v, S.v, Th.v, total()];
        log = log.filter(q => q.slice(0, 3).join() !== r.slice(0, 3).join()).concat([r]).slice(-4);
        say();
      } else raf = requestAnimationFrame(tick);
      paint();
    }
    function say() {
      go.textContent = done ? tr('再混合一次', 'Mix again') : tr('混合', 'Mix'); go.disabled = running;
      wipe.textContent = tr('清除紀錄', 'Clear record');
      $('out4').textContent = done ? tr(`${total().toFixed(0)} 秒變色。只改一種藥水，再做一次比比看。`, `Colour after ${total().toFixed(0)} s. Change one solution and compare.`)
        : running ? tr('計時中：硫代硫酸根還沒用完。', 'Timing: thiosulfate is still left.') : tr('先預測幾秒會變色，再按「混合」。', 'Predict the time, then press Mix.');
    }
    const redraw = () => { say(); paint(); };
    document.addEventListener('langchange', redraw);
    document.addEventListener('motiontab', () => { if (running) reset(); redraw(); });
    redraw();
  }
})();
