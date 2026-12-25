/* 物11 動手做：神祕電池（lab1）、湊電阻（lab2）、三個空位（lab3）、故障偵探（lab4）、兩條電熱絲（lab5）。滑桿畫在圖裡。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const P = window.P23, {w: WHITE, d: DIM, y: YEL, b: TEAL, o: CORAL, g: GREEN, r: RED} = P;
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


  /* ── lab1：量兩次以上，讓預測線穿過紀錄點 ── */
  (() => {
    const cv = $('lab1'), out = $('out1'), ctl = $('ctl1');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const newCell = () => ({e: pick([3, 4.5, 6]), r: pick([0.5, 1, 1.5, 2])});
    let cell = newCell(), R = 4, ge = 2, gr = 0, pts = [];
    const now = () => { const I = cell.e / (R + cell.r); return {R, I, V: I * R}; };
    const paintSl = sliders(cv, c, [
      {y: 350, min: 1, max: 10, col: YEL, get: () => R, set: v => { R = v; }, label: () => tr('負載 R ', 'Load R ') + R + ' Ω'},
      {y: 402, min: 1, max: 6, step: 0.5, col: CORAL, get: () => ge, set: v => { ge = v; }, label: () => tr('猜 ε ', 'Guess ε ') + ge.toFixed(1) + ' V'},
      {y: 454, min: 0, max: 3, step: 0.5, col: TEAL, get: () => gr, set: v => { gr = v; }, label: () => tr('猜 r ', 'Guess r ') + gr.toFixed(1) + ' Ω'}
    ], draw);
    const X = I => 540 + 95 * I, Y = V => 270 - 36 * V;
    function draw() {
      bg(c);
      const m = now();
      P.wire(c, [[50, 80], [410, 80], [410, 220], [50, 220], [50, 80]]);
      P.wire(c, [[150, 220], [150, 280], [330, 280], [330, 220]]);
      ball(c, 150, 220, 6, WHITE); ball(c, 330, 220, 6, WHITE);
      c.save(); c.setLineDash([8, 7]); c.strokeStyle = DIM; c.lineWidth = 2; c.strokeRect(90, 34, 270, 92); c.restore();
      P.cell(c, 150, 80, false);
      P.resistor(c, 280, 80, 'r = ?', 42);
      txt(tr('電池內部', 'Inside the cell'), 225, 18, DIM, 22);
      P.resistor(c, 240, 220, '', 48);
      txt('R = ' + R + ' Ω', 240, 188, YEL, 24);
      P.meter(c, 50, 150, 'A', m.I / 4, '', 30);
      P.meter(c, 240, 280, 'V', m.V / 6, '', 30);
      txt(m.I.toFixed(2) + ' A', 92, 150, RED, 26, 'left', 130);
      txt(m.V.toFixed(2) + ' V', 345, 280, TEAL, 26, 'left', 120);
      /* V–I 圖 */
      P.line(c, X(0), Y(0), X(4) + 10, Y(0), WHITE, 3); P.line(c, X(0), Y(0), X(0), Y(6) - 8, WHITE, 3);
      for (let i = 1; i <= 4; i++) { P.line(c, X(i), Y(0), X(i), Y(6), 'rgba(255,255,255,.1)', 2); txt(String(i), X(i), Y(0) + 20, DIM, 22); }
      for (let v = 2; v <= 6; v += 2) { P.line(c, X(0), Y(v), X(4), Y(v), 'rgba(255,255,255,.1)', 2); txt(String(v), X(0) - 18, Y(v), DIM, 22); }
      txt(tr('端電壓 V', 'Terminal V'), X(0) + 10, 26, WHITE, 22, 'left', 200);
      txt('I (A)', X(4), Y(0) + 46, WHITE, 22);
      const Imax = gr > 0 ? Math.min(4, ge / gr) : 4;
      P.line(c, X(0), Y(ge), X(Imax), Y(ge - gr * Imax), CORAL, 3, true);
      pts.forEach(p => ball(c, X(p.I), Y(p.V), 8, YEL));
      paintSl();
      const solved = pts.length >= 2 && ge === cell.e && gr === cell.r;
      out.textContent = solved ? tr(`破解！ε ＝ ${ge.toFixed(1)} V，r ＝ ${gr.toFixed(1)} Ω。`, `Solved! ε = ${ge.toFixed(1)} V, r = ${gr.toFixed(1)} Ω.`)
        : pts.length < 2 ? tr(`已記錄 ${pts.length} 點。換 R 再量，至少要兩點。`, `${pts.length} point(s) recorded. Change R and record at least two.`)
        : tr('調整 ε 和 r，讓虛線穿過所有黃點。', 'Adjust ε and r until the dashed line passes through every dot.');
    }
    const a = button(ctl, () => { const m = now(); if (!pts.some(p => p.R === m.R)) pts.push(m); draw(); });
    const b = button(ctl, () => { cell = newCell(); pts = []; ge = 2; gr = 0; draw(); });
    listen(() => { a.textContent = tr('記錄這組讀數', 'Record reading'); b.textContent = tr('換一顆電池', 'New cell'); draw(); });
  })();

  /* ── lab2：湊出指定的電阻 ── */
  (() => {
    const cv = $('lab2'), out = $('out2'), ctl = $('ctl2');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const M = [{zh: '銅', en: 'copper', rho: 1.7e-8, col: '#d9814f'}, {zh: '鋁', en: 'aluminium', rho: 2.8e-8, col: '#c9d2da'}, {zh: '鎳鉻合金', en: 'nichrome', rho: 1.1e-6, col: '#8f9aa0'}];
    const res = (m, L, A) => M[m].rho * L / (A * 1e-6);
    const TARGET = [[2, 5, 1], [2, 4, 0.2], [0, 10, 0.5], [1, 5, 0.4], [2, 9, 1.5], [0, 6, 0.3]];
    let m = 0, L = 3, A = 1, k = 0;
    const paintSl = sliders(cv, c, [
      {y: 350, min: 0, max: 2, col: YEL, get: () => m, set: v => { m = v; }, label: () => tr('材料 ', '') + tr(M[m].zh, M[m].en)},
      {y: 402, min: 1, max: 10, col: CORAL, get: () => L, set: v => { L = v; }, label: () => tr('長度 ', 'Length ') + L + ' m'},
      {y: 454, min: 0.1, max: 2, step: 0.1, col: TEAL, get: () => A, set: v => { A = v; }, label: () => tr('截面積 ', 'Area ') + A.toFixed(1) + ' mm²'}
    ], draw);
    const show = v => v >= 1 ? v.toFixed(2) : v.toFixed(3);
    function draw() {
      bg(c);
      const goal = res(...TARGET[k]), R = res(m, L, A), ok = Math.abs(R - goal) / goal < 0.005;
      txt(tr('目標 ', 'Target ') + show(goal) + ' Ω', 250, 50, YEL, 40);
      txt(tr('現在 ', 'Now ') + show(R) + ' Ω', 710, 50, ok ? GREEN : WHITE, 40);
      const len = 80 + 76 * L, x0 = 480 - len / 2, th = 14 + 40 * Math.sqrt(A / 2), y = 170;
      c.fillStyle = M[m].col; c.fillRect(x0, y - th / 2, len, th);
      c.beginPath(); c.ellipse(x0 + len, y, th * 0.22, th / 2, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
      P.line(c, x0, y + 46, x0 + len, y + 46, DIM, 2); P.line(c, x0, y + 38, x0, y + 54, DIM, 2); P.line(c, x0 + len, y + 38, x0 + len, y + 54, DIM, 2);
      txt(L + ' m', 480, y + 72, DIM, 24);
      txt('R = ρ L / A　　ρ = ' + M[m].rho.toExponential(1).replace('e-8', '×10⁻⁸').replace('e-6', '×10⁻⁶') + ' Ω·m', 480, 290, WHITE, 24);
      paintSl();
      out.textContent = ok ? tr('命中目標！', 'You hit the target!') : R < goal ? tr('電阻太小：加長、變細，或換電阻率大的材料。', 'Too small: go longer, thinner, or use a higher-ρ material.') : tr('電阻太大：縮短、加粗，或換電阻率小的材料。', 'Too big: go shorter, thicker, or use a lower-ρ material.');
    }
    const b = button(ctl, () => { k = (k + 1) % TARGET.length; draw(); });
    listen(() => { b.textContent = tr('換一個目標', 'New target'); draw(); });
  })();

  /* ── lab3：三個空位，2、3、6 Ω 各只有一顆 ── */
  (() => {
    const cv = $('lab3'), out = $('out3'), ctl = $('ctl3');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const AT = [[330, 90], [220, 250], [440, 250]];
    let v = [0, 0, 0], hi = null, lo = null;
    const total = () => {
      const top = v[0], low = v[1] && v[2] ? v[1] + v[2] : 0;
      return top && low ? top * low / (top + low) : top || low || 0;
    };
    function draw() {
      bg(c);
      P.wire(c, [[40, 170], [110, 170]]); P.wire(c, [[550, 170], [620, 170]]);
      P.wire(c, [[110, 90], [550, 90], [550, 250], [110, 250], [110, 90]]);
      AT.forEach(([x, y], i) => {
        P.box(c, x - 62, y - 34, 124, 68, v[i] ? YEL : DIM, v[i] ? '#2c3a22' : W5.COL.bg, 10, 3);
        txt(v[i] ? v[i] + ' Ω' : tr('留空', 'empty'), x, y, v[i] ? YEL : DIM, 30, 'center', 110);
        txt(tr(['甲', '乙', '丙'][i], ['P', 'Q', 'R'][i]), x, y + 56, WHITE, 26);
      });
      const R = total();
      txt(tr('等效電阻', 'Total resistance'), 790, 80, DIM, 26, 'center', 300);
      txt(R ? R.toFixed(2) + ' Ω' : tr('斷路', 'Open'), 790, 135, R ? WHITE : CORAL, 46, 'center', 300);
      txt(tr('找到的最大', 'Largest found'), 790, 225, DIM, 24, 'center', 300);
      txt(hi ? hi.toFixed(2) + ' Ω' : '—', 790, 262, CORAL, 34);
      txt(tr('找到的最小', 'Smallest found'), 790, 325, DIM, 24, 'center', 300);
      txt(lo ? lo.toFixed(2) + ' Ω' : '—', 790, 362, TEAL, 34);
      txt(tr('2 Ω、3 Ω、6 Ω 各一顆；點空位更換', 'One each of 2, 3, 6 Ω; tap a slot'), 330, 400, WHITE, 24, 'center', 560);
      out.textContent = !R ? tr('甲放電阻，或乙、丙都放，電路才會通。', 'Fill P, or both Q and R, to close the circuit.')
        : hi && lo && Math.abs(hi - 9) < 0.01 && Math.abs(lo - 18 / 11) < 0.01 ? tr('最大和最小都找到了！想想甲分別放了什麼。', 'Both found! Think about what sat at P each time.')
        : tr('串聯會變大，並聯會變小。繼續試。', 'Series raises it, parallel lowers it. Keep trying.');
    }
    cv.addEventListener('pointerdown', e => {
      const p = pos(cv, e), i = AT.findIndex(([x, y]) => Math.abs(p.x - x) < 72 && Math.abs(p.y - y) < 48);
      if (i < 0) return;
      const free = [0, 2, 3, 6].filter(x => !x || !v.some((o, j) => j !== i && o === x));
      v[i] = free[(free.indexOf(v[i]) + 1) % free.length];
      const R = total();
      if (R) { hi = hi === null ? R : Math.max(hi, R); lo = lo === null ? R : Math.min(lo, R); }
      draw();
    });
    const b = button(ctl, () => { v = [0, 0, 0]; hi = lo = null; draw(); });
    listen(() => { b.textContent = tr('全部重來', 'Start over'); draw(); });
  })();

  /* ── lab4：故障偵探。串聯電路只有一處斷路 ── */
  (() => {
    const cv = $('lab4'), out = $('out4'), ctl = $('ctl4');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const NODE = [[120, 'P'], [300, 'Q'], [480, 'S'], [660, 'T'], [840, 'U']], Y0 = 110;
    const PART = [{zh: '開關', en: 'switch', x: 210}, {zh: '燈一', en: 'lamp 1', x: 390}, {zh: '燈二', en: 'lamp 2', x: 570}, {zh: '電阻', en: 'resistor', x: 750}];
    let bad = Math.floor(Math.random() * 4), sel = [], count = 0, guess = -1, bs = [];
    const read = () => sel.length < 2 ? null : (Math.min(...sel) <= bad && bad < Math.max(...sel) ? 3 : 0);
    function draw() {
      bg(c);
      const V = read(), done = guess === bad;
      P.wire(c, [[120, Y0], [840, Y0], [840, 290], [120, 290], [120, Y0]]);
      P.cell(c, 480, 290, true); txt('3.0 V', 480, 336, WHITE, 24);
      P.sw(c, 210, Y0, done && bad === 0 ? 0 : 1);
      P.bulb(c, 390, Y0, 0); P.bulb(c, 570, Y0, 0);
      P.resistor(c, 750, Y0, '', 48);
      PART.forEach((q, i) => txt(tr(q.zh, q.en), q.x, Y0 + 56, done && i === bad ? CORAL : WHITE, 24, 'center', 150));
      if (done) txt('✕', PART[bad].x, Y0 - 50, CORAL, 40);
      sel.forEach((n, i) => P.line(c, NODE[n][0], Y0, i ? 518 : 442, 405, i ? TEAL : RED, 3));
      NODE.forEach(([x, name], i) => {
        ball(c, x, Y0, 13, sel.includes(i) ? YEL : WHITE);
        txt(name, x, Y0 - 38, sel.includes(i) ? YEL : WHITE, 30);
      });
      P.meter(c, 480, 415, 'V', V === 3 ? 0.75 : 0, '', 40);
      txt(V === null ? tr('點兩個點', 'Tap two points') : V.toFixed(1) + ' V', 550, 415, V === 3 ? YEL : WHITE, 32, 'left', 250);
      txt(tr('量了 ', 'Readings: ') + count + tr(' 次', ''), 130, 415, DIM, 24, 'left', 250);
      out.textContent = done ? tr(`正確！壞的是${PART[bad].zh}。電源電壓全部落在斷口兩端。`, `Correct! The ${PART[bad].en} is broken: the whole source voltage sits across it.`)
        : guess >= 0 ? tr('再量量看：哪一段的電壓是 3.0 V？', 'Measure again: which section reads 3.0 V?')
        : tr('燈不亮，電路某處斷了。量電壓找出它。', 'The lamps are dark: something is open. Find it with the voltmeter.');
    }
    cv.addEventListener('pointerdown', e => {
      const p = pos(cv, e), i = NODE.findIndex(([x]) => Math.hypot(p.x - x, p.y - Y0) < 44);
      if (i < 0 || (sel.length === 1 && sel[0] === i)) return;
      if (sel.length === 2) sel = [];
      sel.push(i); if (sel.length === 2) count++;
      draw();
    });
    bs = PART.map((q, i) => button(ctl, () => { guess = i; draw(); }));
    const b = button(ctl, () => { bad = Math.floor(Math.random() * 4); sel = []; count = 0; guess = -1; draw(); });
    listen(() => { bs.forEach((x, i) => { x.textContent = tr('壞的是' + PART[i].zh, 'Broken: ' + PART[i].en); }); b.textContent = tr('換一題', 'New fault'); draw(); });
  })();

  /* ── lab5：兩條 22 Ω 電熱絲、三個開關、110 V ── */
  (() => {
    const cv = $('lab5'), out = $('out5'), ctl = $('ctl5');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const SW = [{x: 500, y: 230, v: false, name: 'S1'}, {x: 360, y: 310, v: true, name: 'S2'}, {x: 640, y: 150, v: true, name: 'S3'}];
    let on = [false, false, false], seen = new Set();
    /* 回傳各電熱絲功率；short 為電源短路 */
    function state() {
      const [s1, s2, s3] = on;
      if (s1 && s2 && s3) return {short: true, p: [0, 0]};
      if (s1 && !s2 && !s3) return {p: [137.5, 137.5]};
      if (s1) return {p: s2 ? [550, 0] : [0, 550]};
      return {p: [s2 ? 550 : 0, s3 ? 550 : 0]};
    }
    function draw() {
      bg(c);
      const S = state(), sum = S.p[0] + S.p[1];
      const rail = S.short ? RED : '#c9d6d0';
      P.wire(c, [[90, 70], [640, 70]], rail); P.wire(c, [[90, 390], [640, 390]], rail);
      P.wire(c, [[90, 70], [90, 390]], rail);
      P.wire(c, [[360, 70], [360, 390]]); P.wire(c, [[640, 70], [640, 390]]); P.wire(c, [[360, 230], [640, 230]]);
      ball(c, 90, 230, 36, W5.COL.bg);
      c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.beginPath(); c.arc(90, 230, 36, 0, 7); c.stroke(); c.restore();
      txt('~', 90, 228, WHITE, 40); txt('110 V', 90, 290, WHITE, 24);
      [[360, 70], [640, 70], [360, 230], [640, 230], [360, 390], [640, 390]].forEach(([x, y]) => ball(c, x, y, 6, WHITE));
      P.resistor(c, 360, 150, '', 48, S.p[0] / 550, true); P.resistor(c, 640, 310, '', 48, S.p[1] / 550, true);
      txt('R₁ 22 Ω', 335, 150, WHITE, 24, 'right', 170); txt('R₂ 22 Ω', 665, 310, WHITE, 24, 'left', 170);
      SW.forEach((q, i) => {
        c.save(); c.translate(q.x, q.y); if (q.v) c.rotate(Math.PI / 2); P.sw(c, 0, 0, on[i] ? 1 : 0); c.restore();
        const lab = q.name + (on[i] ? tr(' 通', ' on') : tr(' 斷', ' off'));
        if (i === 0) txt(lab, 500, 266, YEL, 24);
        else txt(lab, i === 1 ? 325 : 675, q.y, YEL, 24, i === 1 ? 'right' : 'left', 150);
      });
      const X = 860;
      txt(tr('總功率', 'Total power'), X, 90, DIM, 26, 'center', 180);
      txt(S.short ? tr('短路！', 'SHORT!') : (sum % 1 ? sum.toFixed(0) : sum) + ' W', X, 140, S.short ? RED : YEL, 42, 'center', 180);
      txt('R₁　' + Math.round(S.p[0]) + ' W', X, 220, WHITE, 24, 'center', 180);
      txt('R₂　' + Math.round(S.p[1]) + ' W', X, 260, WHITE, 24, 'center', 180);
      const all = [275, 550, 1100].filter(x => seen.has(x));
      txt(tr('找到的檔位', 'Levels found'), X, 340, DIM, 24, 'center', 180);
      txt(all.length ? all.join('・') : '—', X, 378, GREEN, 24, 'center', 190);
      txt(tr('點開關切換', 'Tap a switch'), 215, 440, DIM, 24);
      out.textContent = S.short ? tr('三個都接通，電源兩端直接相連：短路，保險絲會燒斷。', 'All three closed joins the supply to itself: a short circuit that blows the fuse.')
        : !sum ? tr('沒有完整的通路，兩條電熱絲都不發熱。', 'No complete path: neither wire heats.')
        : seen.size === 3 ? tr('三個檔位都找到了：串聯最小、並聯最大。', 'All three levels found: series is weakest, parallel strongest.')
        : tr('功率 ＝ V²/R總；總電阻越小，功率越大。', 'Power = V²/R: the smaller the total resistance, the more power.');
    }
    cv.addEventListener('pointerdown', e => {
      const p = pos(cv, e), i = SW.findIndex(q => Math.hypot(p.x - q.x, p.y - q.y) < 56);
      if (i < 0) return;
      on[i] = !on[i];
      const S = state(), sum = Math.round(S.p[0] + S.p[1]);
      if (!S.short && sum) seen.add(sum);
      draw();
    });
    const b = button(ctl, () => { on = [false, false, false]; seen = new Set(); draw(); });
    listen(() => { b.textContent = tr('全部斷開', 'Open all'); draw(); });
  })();
})();
