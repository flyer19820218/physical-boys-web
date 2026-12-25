/* 物8 熱學：兩座動手做（分頁 2 王冠鑑定、分頁 3 猜平台長度）。滑桿畫在畫布裡。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, fitText: t, line, vec, box, dot, axes, rgba} = P35;
  const $ = id => document.getElementById(id);
  const clear = c => { c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, 400); };
  const paints = [];
  document.addEventListener('langchange', () => paints.forEach(f => f()));

  /* 畫布內滑桿 */
  function slider(c, s, label) {
    const x0 = 180, x1 = 780, x = x0 + (x1 - x0) * (s.v - s.min) / (s.max - s.min);
    line(c, x0, s.y, x1, s.y, rgba(d, .5), 8);
    line(c, x0, s.y, x, s.y, b, 8);
    dot(c, x, s.y, y, 17);
    t(c, label, 480, s.y - 34, 26, y, 700);
  }
  function drag(cv, sliders, onChange) {
    let cur = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    const set = x => {
      const s = cur, f = Math.max(0, Math.min(1, (x - 180) / 600));
      const v = Math.round((s.min + f * (s.max - s.min)) / s.step) * s.step;
      if (Math.abs(v - s.v) > 1e-9) { s.v = +v.toFixed(3); onChange(s); }
    };
    cv.addEventListener('pointerdown', e => {
      const [x, z] = pos(e);
      cur = sliders.find(s => Math.abs(z - s.y) < 30) || null;
      if (cur) { cv.setPointerCapture(e.pointerId); set(x); }
    });
    cv.addEventListener('pointermove', e => { if (cur) set(pos(e)[0]); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { cur = null; }));
  }
  function buttons(outId, list) {
    const row = document.createElement('div'); row.className = 'lab-row';
    const bs = list.map(([zh, en, fn]) => {
      const x = document.createElement('button'); x.type = 'button'; x.onclick = fn; row.appendChild(x);
      return {x, zh, en};
    });
    $(outId).parentNode.appendChild(row);
    return () => bs.forEach(b => { b.x.textContent = tr(b.zh, b.en); });
  }

  /* ── 分頁 2：王冠鑑定（600 g 王冠 150°C 丟進 100 g、20°C 的水） ── */
  (() => {
    const cv = $('lab2'); if (!cv) return;
    const c = cv.getContext('2d');
    const final = silver => { const C = (600 - silver) * .03 + silver * .05; return (C * 150 + 100 * 20) / (C + 100); };
    const s = {min: 0, max: 600, step: 50, v: 300, y: 350};
    let secret = 100, checked = false;

    function crown(x, z, col) {
      c.beginPath();
      [[0, 70], [0, 10], [30, 40], [60, 0], [90, 40], [120, 10], [120, 70]].forEach(([a, k], i) => c[i ? 'lineTo' : 'moveTo'](x + a, z + k));
      c.closePath(); c.fillStyle = rgba(col, .35); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    }
    function thermo(x, T, col, label) {
      const top = 60, h = 170, f = (T - 35) / 20;
      box(c, x - 14, top, 28, h, d, '#13352e', 14);
      c.fillStyle = col; c.fillRect(x - 7, top + h - 8 - f * (h - 24), 14, f * (h - 24));
      dot(c, x, top + h + 4, col, 20);
      t(c, label, x, 36, 24, col, 230);
      t(c, T.toFixed(1) + ' °C', x, top + h + 46, 30, col, 230);
    }
    function paint() {
      clear(c);
      const target = final(secret), mine = final(s.v), same = Math.abs(secret - s.v) < 1;
      crown(80, 95, y);
      t(c, tr('待測王冠 600 g', 'Crown, 600 g'), 140, 195, 24, w, 240);
      t(c, tr('150 °C → 水 100 g、20 °C', '150 °C into 100 g at 20 °C'), 140, 232, 22, d, 250);
      thermo(390, target, o, tr('量到的平衡溫度', 'Measured'));
      thermo(660, mine, b, tr('你的配方算出', 'Your recipe'));
      t(c, checked && same ? '✓' : '？', 830, 140, 80, checked && same ? g : d, 100);
      slider(c, s, tr('銀 ', 'Silver ') + s.v + tr(' g ｜ 金 ', ' g ｜ Gold ') + (600 - s.v) + ' g');
      const C = (600 - s.v) * .03 + s.v * .05;
      $('out2').textContent = !checked ? tr('熱容量 C = ', 'Heat capacity C = ') + C.toFixed(0) + ' cal/°C'
        : same ? tr('鑑定正確！這頂王冠摻了 ' + secret + ' g 的銀。', 'Correct! This crown has ' + secret + ' g of silver.')
          : tr(s.v < secret ? '溫度還太低：銀要再多一點。' : '溫度太高了：銀沒有那麼多。', s.v < secret ? 'Your temperature is too low: more silver.' : 'Too high: less silver.');
      relabel();
    }
    drag(cv, [s], () => { checked = false; paint(); });
    const relabel = buttons('out2', [
      ['鑑定', 'Check', () => { checked = true; paint(); }],
      ['換一頂王冠', 'Another crown', () => { const all = [0, 100, 200, 400, 500].filter(v => v !== secret); secret = all[Math.floor(Math.random() * all.length)]; checked = false; paint(); }]
    ]);
    paints.push(paint); paint();
  })();

  /* ── 分頁 3：猜平台長度（總質量 4 kg，冰量與火力可調） ── */
  (() => {
    const cv = $('lab3'); if (!cv) return;
    const c = cv.getContext('2d');
    const ice = {min: .2, max: 1.2, step: .2, v: 1, y: 72};
    const guess = {min: 0, max: 120, step: 4, v: 20, y: 380};
    const powers = [0.8, 1.2, 2.4];
    let P = 1.2, T = 0, raf = 0, last = 0;   /* T＝已播到第幾分鐘；0＝尚未播放 */
    const X = m => 180 + m * 5, Y = deg => 290 - deg * 3.6;
    const melt = () => ice.v * 80 / P;
    const temp = m => Math.max(0, m - melt()) * P / 4;

    function paint() {
      clear(c);
      slider(c, ice, tr('一開始的冰 ', 'Ice at start ') + ice.v.toFixed(1) + tr(' kg（冰＋水共 4 kg）', ' kg (ice + water: 4 kg)'));
      axes(c, 180, 290, 640, 170, '', '');
      t(c, tr('溫度 (°C)', 'T (°C)'), 165, 120, 22, d, 150, 'right');
      t(c, tr('時間 (分)', 't (min)'), 830, 292, 22, d, 120, 'left');
      [10, 20, 30].forEach(v => { line(c, 174, Y(v), 186, Y(v), d, 2); t(c, String(v), 160, Y(v), 22, d, 60, 'right'); });
      [20, 40, 60, 80, 100, 120].forEach(v => { line(c, X(v), 284, X(v), 296, d, 2); t(c, String(v), X(v), 314, 22, d, 70); });
      line(c, X(guess.v), 140, X(guess.v), 290, y, 3, true);
      if (T > 0) {
        const m = Math.min(T, melt());
        line(c, X(0), Y(0), X(m), Y(0), b, 7);
        if (T > melt()) line(c, X(melt()), Y(0), X(T), Y(temp(T)), o, 7);
        dot(c, X(T), Y(temp(T)), w, 8);
      }
      slider(c, guess, tr('我猜冰在第 ' + guess.v + ' 分鐘融完', 'My guess: ice gone at ' + guess.v + ' min'));
      const done = T >= 120, right = Math.abs(guess.v - melt()) <= 2;
      $('out3').textContent = !done ? tr('火力 ', 'Heating rate ') + P + ' kcal/min'
        : (right ? tr('猜對了！', 'Correct! ') : tr('差 ' + Math.abs(guess.v - melt()).toFixed(0) + ' 分鐘。', 'Off by ' + Math.abs(guess.v - melt()).toFixed(0) + ' min. '))
          + 't = ' + ice.v.toFixed(1) + ' × 80 ÷ ' + P + ' = ' + melt().toFixed(0) + tr(' 分鐘', ' min');
      relabel();
      rateBtns.forEach((x, i) => x.setAttribute('aria-pressed', String(powers[i] === P)));
    }
    const stop = () => { cancelAnimationFrame(raf); raf = 0; T = 0; };
    function tick(ts) {
      T = Math.min(120, T + (last ? Math.min(.1, (ts - last) / 1000) * 24 : .1)); last = ts;
      paint();
      raf = T < 120 ? requestAnimationFrame(tick) : 0;
    }
    drag(cv, [ice, guess], () => { stop(); paint(); });
    const list = powers.map(v => [v + ' kcal/min', v + ' kcal/min', () => { stop(); P = v; paint(); }]);
    list.push(['▶ 開始加熱', '▶ Heat', () => { stop(); last = 0; raf = requestAnimationFrame(tick); }]);
    const relabel = buttons('out3', list);
    const rateBtns = [...$('out3').parentNode.querySelectorAll('.lab-row button')].slice(0, 3);
    document.addEventListener('motiontab', () => { stop(); paint(); });
    paints.push(paint); paint();
  })();
})();
