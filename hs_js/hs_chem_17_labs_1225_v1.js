/* 化8 動手做：lab3 非均相平衡（體積、溫度、加固體）、lab4 導電度、lab5 溶度積。都是示意模型。 */
(() => {
  'use strict';
  const FONT = '"Noto Sans TC","JetBrains Mono",sans-serif';
  const C = {bg: '#0d201a', w: '#f6f3ea', d: '#a3b8b0', y: '#ffe066', b: '#4dd2ff', o: '#ff8040', g: '#33cc99'};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const txt = (c, s, x, y, col = C.w, size = 24, align = 'center', max) => {
    c.save(); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    let z = size; c.font = `700 ${z}px ${FONT}`;
    while (max && z > 22 && c.measureText(s).width > max) c.font = `700 ${--z}px ${FONT}`;
    c.fillText(s, x, y, max); c.restore();
  };
  const ball = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const line = (c, x1, y1, x2, y2, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const bounce = v => { const m = ((v % 2) + 2) % 2; return m > 1 ? 2 - m : m; };
  const now = () => performance.now() / 1000;
  const redrawOn = draw => { document.addEventListener('langchange', draw); document.addEventListener('motiontab', draw); };
  const buttons = (host, list) => list.map(([zh, en, fn]) => {
    const el = document.createElement('button'); el.type = 'button'; el.dataset.zh = zh; el.dataset.en = en; el.textContent = tr(zh, en);
    el.addEventListener('click', fn); host.appendChild(el); return el;
  });
  const relabel = els => els.forEach(el => { el.textContent = tr(el.dataset.zh, el.dataset.en); });

  /* ───────── lab3：CaCO₃(s) ⇌ CaO(s) + CO₂(g) ───────── */
  (() => {
    const cv = document.getElementById('lab3'), out = document.getElementById('out3'), host = document.getElementById('ctl3');
    if (!cv || !host) return;
    const c = cv.getContext('2d');
    // 800 ℃ 約 0.2 atm、900 ℃ 約 1 atm，中間照 ln P 對 1/T 成直線內插
    const Peq = t => Math.exp(Math.log(0.2) * (1 / (t + 273) - 1 / 1173) / (1 / 1073 - 1 / 1173));
    const st = {V: 1, T: 800, P: Peq(800), a: 0, b: 0, msg: 'idle'};
    const SL = [
      {k: 'V', y: 418, col: C.b, min: 0.5, max: 2, step: 0.05, name: () => tr('體積', 'Volume'), val: () => `${st.V.toFixed(2)} ${tr('倍', '×')}`},
      {k: 'T', y: 482, col: C.o, min: 750, max: 900, step: 10, name: () => tr('溫度', 'Temp.'), val: () => `${st.T} ℃`}
    ];
    const X0 = 240, X1 = 720;
    let drag = null, raf = 0, last = 0;

    function draw() {
      const t = now(), h = 112 * st.V, floor = 340, top = floor - h;
      c.clearRect(0, 0, 960, 520); c.fillStyle = C.bg; c.fillRect(0, 0, 960, 520);
      // 容器與活塞
      c.fillStyle = 'rgba(77,210,255,.07)'; c.fillRect(70, top, 420, h);
      line(c, 68, 70, 68, floor + 2, C.d, 5); line(c, 492, 70, 492, floor + 2, C.d, 5); line(c, 68, floor + 2, 492, floor + 2, C.d, 5);
      c.fillStyle = '#7f948c'; c.fillRect(72, top - 18, 416, 18);
      line(c, 280, top - 18, 280, Math.max(34, top - 66), '#7f948c', 12);
      line(c, 230, Math.max(34, top - 66), 330, Math.max(34, top - 66), C.w, 8);
      // CO₂ 分子：數目正比於 P×V
      const n = Math.round(clamp(st.P * st.V * 50, 1, 90));
      for (let i = 0; i < n; i++) {
        const x = 90 + bounce(rnd(i) * 2 + t * (0.11 + rnd(i + 40) * 0.12) * (rnd(i + 9) > .5 ? 1 : -1)) * 380;
        const y = top + 12 + bounce(rnd(i + 70) * 2 + t * (0.2 + rnd(i + 99) * 0.2)) * Math.max(4, h - 58);
        ball(c, x - 9, y, 6, C.o); ball(c, x + 9, y, 6, C.o); ball(c, x, y, 7, C.d);
      }
      // 固體：白＝CaCO₃、土黃＝CaO
      const chunks = (x0, num, col) => { for (let i = 0; i < num; i++) { const x = x0 + (i % 4) * 36, y = floor - 12 - Math.floor(i / 4) * 20; c.fillStyle = col; c.beginPath(); c.roundRect(x, y - 9, 30, 19, 6); c.fill(); } };
      chunks(90, 4 + st.a * 2, '#e9e6da'); chunks(330, 4 + st.b * 2, '#c9a46a');
      txt(c, 'CaCO₃(s)', 156, floor + 28, '#e9e6da', 24); txt(c, 'CaO(s)', 396, floor + 28, '#c9a46a', 24);
      // 加熱
      for (let i = 0; i < 7; i++) { const x = 225 + i * 18, hh = 10 + (st.T - 750) / 10 + Math.sin(t * 7 + i) * 3; c.fillStyle = C.o; c.beginPath(); c.moveTo(x - 7, floor + 44); c.quadraticCurveTo(x, floor + 44 - hh * 1.8, x + 7, floor + 44); c.fill(); }
      // 壓力計
      const gx = 730, gy = 196, R = 122, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, ang = p => a0 + (a1 - a0) * clamp(p / 2, 0, 1);
      txt(c, tr('CO₂ 壓力計', 'CO₂ pressure'), gx, 28, C.y, 28);
      c.strokeStyle = C.d; c.lineWidth = 6; c.beginPath(); c.arc(gx, gy, R, a0, a1); c.stroke();
      for (let i = 0; i <= 4; i++) { const a = ang(i / 2); line(c, gx + Math.cos(a) * (R - 14), gy + Math.sin(a) * (R - 14), gx + Math.cos(a) * R, gy + Math.sin(a) * R, C.w, 3); txt(c, String(i / 2), gx + Math.cos(a) * (R - 38), gy + Math.sin(a) * (R - 38), C.d, 22); }
      const goal = ang(Peq(st.T));
      line(c, gx + Math.cos(goal) * (R + 4), gy + Math.sin(goal) * (R + 4), gx + Math.cos(goal) * (R + 22), gy + Math.sin(goal) * (R + 22), C.g, 7);
      const a = ang(st.P); line(c, gx, gy, gx + Math.cos(a) * (R - 56), gy + Math.sin(a) * (R - 56), C.y, 7); ball(c, gx, gy, 11, C.y);
      txt(c, `${st.P.toFixed(2)} atm`, gx, gy + 96, C.w, 34);
      txt(c, tr(`綠色刻線＝${st.T} ℃ 的平衡壓力`, `Green mark: equilibrium at ${st.T} ℃`), gx, 342, C.g, 22, 'center', 420);
      // 滑桿
      SL.forEach(s => {
        const x = X0 + (X1 - X0) * (st[s.k] - s.min) / (s.max - s.min);
        txt(c, s.name(), 130, s.y, s.col, 26, 'center', 180);
        line(c, X0, s.y, X1, s.y, 'rgba(255,255,255,.2)', 8); line(c, X0, s.y, x, s.y, s.col, 8); ball(c, x, s.y, 18, s.col);
        txt(c, s.val(), 838, s.y, C.w, 26, 'center', 180);
      });
    }
    function say() {
      const p = st.P.toFixed(2), q = Peq(st.T).toFixed(2);
      const s = st.msg === 'idle' ? tr(`平衡中：壓力約 ${q} atm。`, `At equilibrium: about ${q} atm.`)
        : st.msg === 'solid' ? tr(`固體變多了，壓力還是 ${p} atm：固體不影響平衡。`, `More solid, still ${p} atm: solids do not shift it.`)
        : drag ? tr(`現在 ${p} atm。放開滑桿，看它往哪裡回。`, `Now ${p} atm. Let go and watch where it returns.`)
        : Math.abs(st.P - Peq(st.T)) > 0.008 ? tr(`${p} atm，正在移向 ${q} atm……`, `${p} atm, moving to ${q} atm…`)
        : st.msg === 'V' ? tr(`回到 ${q} atm：定溫下改體積，平衡壓力不變。`, `Back to ${q} atm: volume does not change it.`)
        : tr(`停在 ${q} atm：只有溫度改變了平衡壓力。`, `Settles at ${q} atm: only temperature changes it.`);
      if (out.textContent !== s) out.textContent = s;
    }
    const visible = () => cv.offsetParent !== null;
    function loop(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
      if (!drag) { const goal = Peq(st.T); st.P += (goal - st.P) * (1 - Math.exp(-dt / 0.9)); if (Math.abs(goal - st.P) < 0.002) st.P = goal; }
      draw(); say();
      raf = visible() ? requestAnimationFrame(loop) : 0;
    }
    const run = () => { if (!raf && visible()) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 520 / r.height}; };
    const set = p => {
      const s = drag, v = clamp(s.min + (p.x - X0) / (X1 - X0) * (s.max - s.min), s.min, s.max), nv = Math.round(v / s.step) * s.step;
      if (s.k === 'V') { if (nv !== st.V) { st.P = st.P * st.V / nv; st.V = +nv.toFixed(2); st.msg = 'V'; } }
      else if (nv !== st.T) { st.T = nv; st.msg = 'T'; }
      draw(); say(); run();
    };
    cv.addEventListener('pointerdown', e => {
      const p = pos(e); drag = SL.find(s => Math.abs(p.y - s.y) < 30 && p.x > X0 - 30 && p.x < X1 + 30) || null;
      if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); }
    });
    cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; say(); run(); }));
    cv.addEventListener('touchstart', e => { const p = pos(e.touches[0]); if (p.y > 385) e.preventDefault(); }, {passive: false});
    const els = buttons(host, [
      ['加一塊 CaCO₃', 'Add CaCO₃', () => { st.a = Math.min(4, st.a + 1); st.msg = 'solid'; say(); run(); }],
      ['加一塊 CaO', 'Add CaO', () => { st.b = Math.min(4, st.b + 1); st.msg = 'solid'; say(); run(); }],
      ['重來', 'Reset', () => { Object.assign(st, {V: 1, T: 800, P: Peq(800), a: 0, b: 0, msg: 'idle'}); draw(); say(); }]
    ]);
    const refresh = () => { relabel(els); draw(); say(); run(); };
    redrawOn(refresh); draw(); say();
  })();

  /* 逐份加入的共用流程：按鈕 → 滴落或撒下 → 落到液面才改變 */
  const portion = (cv, draw, done) => {
    let q = -1, t0 = 0;
    const tick = () => {
      q = (now() - t0) / 0.9;
      if (q >= 1) { q = -1; done(); draw(-1); return; }
      draw(q); requestAnimationFrame(tick);
    };
    return { busy: () => q >= 0, start: () => { if (q >= 0) return false; t0 = now(); q = 0; requestAnimationFrame(tick); return true; } };
  };
  const beaker = (c, x, y, w, h, level, liq) => {
    c.fillStyle = liq; c.fillRect(x + 3, y + h - level, w - 6, level - 3);
    line(c, x + 3, y + h - level, x + w - 3, y + h - level, 'rgba(230,245,255,.65)', 2);
    c.strokeStyle = 'rgba(230,245,255,.9)'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x, y + 8); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.stroke();
  };

  /* ───────── lab4：硫酸銅溶液加五種物質的導電度 ───────── */
  (() => {
    const cv = document.getElementById('lab4'), out = document.getElementById('out4'), host = document.getElementById('ctl4');
    if (!cv || !host) return;
    const c = cv.getContext('2d');
    const SUB = [
      {k: 'zn', zh: '鋅粉', en: 'Zn powder', solid: '#b9c2c9'},
      {k: 'kno3', zh: '硝酸鉀', en: 'KNO₃', solid: '#f1f1f1'},
      {k: 'hcl', zh: '鹽酸', en: 'HCl(aq)', col: 'rgba(190,225,255,.9)'},
      {k: 'caco3', zh: '碳酸鈣', en: 'CaCO₃', solid: '#fffbe8'},
      {k: 'baoh', zh: '氫氧化鋇', en: 'Ba(OH)₂', col: 'rgba(225,215,255,.95)'}
    ];
    const MAX = 8, st = {s: 4, n: 0};
    // 各離子：莫耳導電度（相對值）、顏色、標籤
    const ION = {Cu: [107, '#4da6ff', 'Cu²⁺'], SO4: [160, '#ffe066', 'SO₄²⁻'], Ba: [127, '#33cc99', 'Ba²⁺'], OH: [198, '#ff8040', 'OH⁻'], K: [74, '#c99bff', 'K⁺'], NO3: [71, '#ff9ecb', 'NO₃⁻'], H: [350, '#f6f3ea', 'H⁺'], Cl: [76, '#9be36a', 'Cl⁻'], Zn: [106, '#aab6c2', 'Zn²⁺']};
    const ions = (s, n) => {
      const m = {Cu: 5, SO4: 5};
      if (s === 'zn') { const r = Math.min(n, 5); m.Cu = 5 - r; m.Zn = r; }
      if (s === 'kno3') { m.K = n; m.NO3 = n; }
      if (s === 'hcl') { m.H = n; m.Cl = n; }
      if (s === 'baoh') { m.Cu = m.SO4 = Math.max(5 - n, 0); m.Ba = Math.max(n - 5, 0); m.OH = 2 * Math.max(n - 5, 0); }
      return m;
    };
    const cond = (s, n) => Object.entries(ions(s, n)).reduce((a, [k, v]) => a + v * ION[k][0], 0);
    const BASE = cond('baoh', 0), TOP = cond('hcl', MAX);
    const STEP = 410 / MAX;
    let pour;
    function draw(q = -1) {
      const sub = SUB[st.s], m = ions(sub.k, st.n), sig = cond(sub.k, st.n), lit = clamp(sig / 2700, 0, 1), t = now();
      c.clearRect(0, 0, 960, 460); c.fillStyle = C.bg; c.fillRect(0, 0, 960, 460);
      // 燈泡與電路
      const bx = 118, by = 66;
      if (lit > 0.01) { const g = c.createRadialGradient(bx, by, 8, bx, by, 30 + 60 * lit); g.addColorStop(0, `rgba(255,224,102,${0.35 + 0.6 * lit})`); g.addColorStop(1, 'rgba(255,224,102,0)'); c.fillStyle = g; ball(c, bx, by, 30 + 60 * lit, g); }
      ball(c, bx, by, 24, lit > 0.01 ? `rgba(255,236,150,${0.3 + 0.7 * lit})` : 'rgba(255,255,255,.1)');
      c.strokeStyle = C.w; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 24, 0, 7); c.stroke();
      line(c, 94, by, 62, by, C.d); line(c, 62, by, 62, 200, C.d); line(c, 62, 200, 96, 200, C.d); line(c, 96, 200, 96, 362, '#8c969c', 10);
      line(c, 142, by, 404, by, C.d); line(c, 404, by, 404, 200, C.d); line(c, 404, 200, 372, 200, C.d); line(c, 372, 200, 372, 362, '#8c969c', 10);
      const blue = m.Cu / 5;
      beaker(c, 74, 160, 322, 240, 180, `rgba(70,150,255,${0.05 + 0.33 * blue})`);
      // 沉澱與固體
      const solids = [];
      if (sub.k === 'baoh') for (let i = 0; i < Math.min(st.n, 5) * 8; i++) solids.push(i % 2 ? '#2f7fd6' : '#f4f4f4');
      if (sub.k === 'caco3') for (let i = 0; i < st.n * 5; i++) solids.push('#fffbe8');
      if (sub.k === 'zn') { for (let i = 0; i < Math.min(st.n, 5) * 6; i++) solids.push('#c8703a'); for (let i = 0; i < Math.max(st.n - 5, 0) * 6; i++) solids.push('#b9c2c9'); }
      solids.forEach((col, i) => ball(c, 118 + (i % 26) * 9.3 + rnd(i) * 3, 393 - Math.floor(i / 26) * 8 - rnd(i + 5) * 2, 4.6, col));
      // 離子：正離子往右側負極、負離子往左側正極緩慢漂移
      let id = 0;
      Object.entries(m).forEach(([k, v]) => { for (let i = 0; i < v; i++, id++) {
        const x = 116 + bounce(rnd(id) * 2 + t * (0.05 + rnd(id + 30) * 0.06) * (rnd(id + 3) > .5 ? 1 : -1)) * 236;
        const y = 236 + bounce(rnd(id + 60) * 2 + t * (0.05 + rnd(id + 90) * 0.07)) * 110;
        ball(c, x, y, 8, ION[k][1]);
      } });
      // 圖例
      let lx = 40; const keys = Object.entries(m).filter(([, v]) => v > 0).map(([k]) => k);
      if (!keys.length) txt(c, tr('幾乎沒有離子', 'Hardly any ions'), 235, 432, C.d, 24);
      else keys.forEach(k => { ball(c, lx, 432, 8, ION[k][1]); txt(c, ION[k][2], lx + 14, 432, C.w, 22, 'left'); lx += 98; });
      // 加入中
      if (q >= 0) {
        if (sub.col) { const CD = window.ChemDropper; CD.draw(c, {x: 235, y: 138, len: 46, fill: 0.7, col: sub.col, squeeze: CD.squeezeAt(q)}); CD.drip(c, {x: 235, tipY: 138, surfY: 220, col: sub.col, q}); }
        else for (let i = 0; i < 9; i++) { const p = clamp(q * 1.4 - i * 0.035, 0, 1); if (p < 1) ball(c, 214 + rnd(i) * 42, 112 + p * p * 108, 3.6, sub.solid); }
      }
      // 導電度圖
      const X = i => 500 + i * STEP, Y = v => 372 - v / TOP * 300;
      txt(c, tr('導電度（示意）', 'Conductivity (schematic)'), 705, 34, C.y, 26, 'center', 440);
      line(c, 500, 60, 500, 372, C.d); line(c, 500, 372, 920, 372, C.d);
      c.setLineDash([6, 8]); line(c, 500, Y(BASE), 912, Y(BASE), 'rgba(255,255,255,.25)', 2); c.setLineDash([]);
      for (let i = 1; i <= st.n; i++) line(c, X(i - 1), Y(cond(sub.k, i - 1)), X(i), Y(cond(sub.k, i)), C.g, 4);
      for (let i = 0; i <= st.n; i++) ball(c, X(i), Y(cond(sub.k, i)), i === st.n ? 10 : 5, i === st.n ? C.y : C.g);
      for (let i = 0; i <= MAX; i += 2) { line(c, X(i), 372, X(i), 380, C.d, 2); txt(c, String(i), X(i), 398, C.d, 22); }
      txt(c, tr(`加入份數：${st.n}　（${sub.zh}）`, `Portions: ${st.n}  (${sub.en})`), 705, 434, C.w, 24, 'center', 440);
    }
    function say() {
      const sub = SUB[st.s], n = st.n;
      let s;
      if (!n) s = tr(`已選 ${sub.zh}。先猜燈泡會變亮、變暗，還是差不多？`, `${sub.en} chosen. Brighter, dimmer or about the same?`);
      else if (sub.k === 'baoh') s = n < 5 ? tr('離子變成沉澱，燈泡變暗。', 'Ions turn into precipitate: dimmer.') : n === 5 ? tr('恰好完全反應：幾乎沒有離子，燈熄了。', 'Exact reaction: hardly any ions, bulb out.') : tr('過量的 Ba²⁺、OH⁻ 留在水中，燈又亮了。', 'Excess Ba²⁺ and OH⁻ remain: bright again.');
      else if (sub.k === 'zn') s = tr('Cu²⁺ 換成 Zn²⁺，離子數不變，亮度幾乎一樣。', 'Zn²⁺ replaces Cu²⁺: brightness barely changes.');
      else if (sub.k === 'caco3') s = tr('碳酸鈣幾乎不溶，亮度不變。', 'CaCO₃ barely dissolves: no change.');
      else s = tr('離子越來越多，燈泡越來越亮。', 'More ions, a brighter bulb.');
      out.textContent = s;
    }
    let raf = 0;
    pour = portion(cv, draw, () => { st.n++; say(); });
    const loop = () => { if (!pour.busy()) draw(); raf = cv.offsetParent !== null ? requestAnimationFrame(loop) : 0; };
    const run = () => { if (!raf && cv.offsetParent !== null) raf = requestAnimationFrame(loop); };
    const pick = i => { if (pour.busy()) return; st.s = i; st.n = 0; mark(); say(); draw(); run(); };
    const els = buttons(host, SUB.map((s, i) => [s.zh, s.en, () => pick(i)]).concat([
      ['＋ 加一份', '+ Add a portion', () => { if (st.n < MAX && pour.start()) run(); }],
      ['重來', 'Reset', () => pick(st.s)]
    ]));
    const mark = () => els.slice(0, SUB.length).forEach((el, i) => el.setAttribute('aria-pressed', String(i === st.s)));
    redrawOn(() => { relabel(els); say(); draw(); run(); });
    mark(); say(); draw();
  })();

  /* ───────── lab5：MgCO₃ 固體變多或變少（忽略水解的簡化模型） ───────── */
  (() => {
    const cv = document.getElementById('lab5'), out = document.getElementById('out5'), host = document.getElementById('ctl5');
    if (!cv || !host) return;
    const c = cv.getContext('2d');
    const K = 4e-6, TOTAL = 50, MG = 84 * 100;   // 100 mL 中，1 M 的 Mg²⁺ 相當於 8400 mg 的 MgCO₃
    const KIND = [
      {k: 'na', zh: '加 Na₂CO₃', en: 'Add Na₂CO₃', col: 'rgba(255,225,190,.95)'},
      {k: 'hcl', zh: '加鹽酸', en: 'Add HCl', col: 'rgba(190,225,255,.95)'},
      {k: 'co2', zh: '通入 CO₂', en: 'Bubble CO₂'}
    ];
    const MAX = 5, st = {s: 0, n: 0};
    const state = (s, n) => {
      let mg;
      if (s === 'na') { const x = 0.002 * n; mg = (-x + Math.sqrt(x * x + 4 * K)) / 2; }
      else mg = 2e-3 + (s === 'hcl' ? 1e-3 : 0.8e-3) * n;
      const diss = Math.min(TOTAL, mg * MG);
      mg = diss / MG;
      const solid = TOTAL - diss, co3 = solid > 0.01 ? K / mg : null;
      return {mg, co3, diss, solid};
    };
    const sci = v => `${(v * 1000).toFixed(v < 0.00095 ? 2 : 1)}×10⁻³ M`;
    let pour;
    function draw(q = -1) {
      const kind = KIND[st.s], s = state(kind.k, st.n), t = now();
      c.clearRect(0, 0, 960, 460); c.fillStyle = C.bg; c.fillRect(0, 0, 960, 460);
      beaker(c, 80, 150, 340, 260, 200, 'rgba(120,190,255,.12)');
      const grains = Math.round(s.solid * 3.2);
      for (let i = 0; i < grains; i++) ball(c, 96 + (i % 32) * 9.9 + rnd(i) * 3, 402 - Math.floor(i / 32) * 8 - rnd(i + 8) * 2, 4.8, '#f4f4f4');
      const nMg = Math.round(s.mg * 2500), nC = s.co3 == null ? Math.max(0, nMg - 3) : Math.round(s.co3 * 2500);
      const swim = (i, col) => ball(c, 104 + bounce(rnd(i) * 2 + t * (0.05 + rnd(i + 31) * 0.06) * (rnd(i + 4) > .5 ? 1 : -1)) * 292, 228 + bounce(rnd(i + 61) * 2 + t * (0.05 + rnd(i + 91) * 0.07)) * 116, 8, col);
      for (let i = 0; i < Math.min(nMg, 40); i++) swim(i, C.g);
      for (let i = 0; i < Math.min(nC, 40); i++) swim(i + 100, C.o);
      ball(c, 112, 434, 8, C.g); txt(c, 'Mg²⁺', 126, 434, C.w, 22, 'left'); ball(c, 212, 434, 8, C.o); txt(c, 'CO₃²⁻', 226, 434, C.w, 22, 'left'); ball(c, 322, 434, 6, '#f4f4f4'); txt(c, tr('固體', 'Solid'), 336, 434, C.w, 22, 'left');
      if (kind.k === 'co2') {
        line(c, 250, 70, 250, 372, 'rgba(230,245,255,.8)', 7); line(c, 250, 70, 320, 70, 'rgba(230,245,255,.8)', 7); txt(c, 'CO₂', 352, 70, C.y, 26);
        if (q >= 0) for (let i = 0; i < 12; i++) { const p = q * 1.6 - i * 0.05; if (p > 0 && p < 1) ball(c, 250 + Math.sin(p * 14 + i) * 14 + (rnd(i) - .5) * 16, 370 - p * 158, 5 + rnd(i + 2) * 3, 'rgba(230,245,255,.75)'); }
      } else if (q >= 0) { const CD = window.ChemDropper; CD.draw(c, {x: 250, y: 130, len: 46, fill: 0.7, col: kind.col, squeeze: CD.squeezeAt(q)}); CD.drip(c, {x: 250, tipY: 130, surfY: 210, col: kind.col, q}); }
      // 右側讀數
      txt(c, tr('100 mL 水、共 50 mg MgCO₃', '100 mL water, 50 mg MgCO₃'), 700, 36, C.y, 26, 'center', 480);
      [[tr('溶解的', 'Dissolved'), s.diss, C.g, 96], [tr('固體', 'Solid'), s.solid, '#f4f4f4', 156]].forEach(([n, v, col, y]) => {
        txt(c, n, 530, y, col, 24, 'center', 130); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(600, y - 15, 220, 30); c.fillStyle = col; c.fillRect(600, y - 15, 220 * v / TOTAL, 30);
        txt(c, `${v.toFixed(1)} mg`, 880, y, C.w, 24, 'center', 110);
      });
      txt(c, `[Mg²⁺] ＝ ${sci(s.mg)}`, 700, 226, C.g, 26, 'center', 470);
      txt(c, s.co3 == null ? tr('[CO₃²⁻]：固體溶完了', '[CO₃²⁻]: no solid left') : `[CO₃²⁻] ＝ ${sci(s.co3)}`, 700, 274, C.o, 26, 'center', 470);
      txt(c, s.co3 == null ? tr('沒有固體：Q ＜ Ksp', 'No solid: Q < Ksp') : '[Mg²⁺][CO₃²⁻] ＝ 4×10⁻⁶', 700, 330, C.y, 26, 'center', 470);
      txt(c, tr('示意：忽略水解與體積變化', 'Schematic: hydrolysis and volume ignored'), 700, 384, C.d, 22, 'center', 470);
      txt(c, tr(`加入份數：${st.n}`, `Portions: ${st.n}`), 700, 424, C.w, 24);
    }
    function say() {
      const kind = KIND[st.s], s = state(kind.k, st.n);
      out.textContent = !st.n ? tr(`已選「${kind.zh}」。固體會變多還是變少？`, `“${kind.en}” chosen. More solid or less?`)
        : kind.k === 'na' ? tr('同離子 CO₃²⁻ 變多，Mg²⁺ 沉回固體：固體變多。', 'The common ion pushes Mg²⁺ back: more solid.')
        : s.solid < 0.01 ? tr('固體完全溶解了。', 'The solid has completely dissolved.')
        : kind.k === 'hcl' ? tr('H⁺ 把 CO₃²⁻ 拿走，固體繼續溶解。', 'H⁺ removes CO₃²⁻, so more solid dissolves.')
        : tr('CO₂ 使 CO₃²⁻ 變成 HCO₃⁻，固體繼續溶解。', 'CO₂ turns CO₃²⁻ into HCO₃⁻: more dissolves.');
    }
    let raf = 0;
    pour = portion(cv, draw, () => { st.n++; say(); });
    const loop = () => { if (!pour.busy()) draw(); raf = cv.offsetParent !== null ? requestAnimationFrame(loop) : 0; };
    const run = () => { if (!raf && cv.offsetParent !== null) raf = requestAnimationFrame(loop); };
    const pick = i => { if (pour.busy()) return; st.s = i; st.n = 0; mark(); say(); draw(); run(); };
    const els = buttons(host, KIND.map((s, i) => [s.zh, s.en, () => pick(i)]).concat([
      ['＋ 加一份', '+ Add a portion', () => { if (st.n < MAX && pour.start()) run(); }],
      ['重來', 'Reset', () => pick(st.s)]
    ]));
    const mark = () => els.slice(0, KIND.length).forEach((el, i) => el.setAttribute('aria-pressed', String(i === st.s)));
    redrawOn(() => { relabel(els); say(); draw(); run(); });
    mark(); say(); draw();
  })();
})();
