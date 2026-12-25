/* hs_chem_21 四座動手做：失誤偵探、畫滴定曲線、指示劑配對、親手滴一錠 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, rgba, clamp, num, fitText: t, line, dot, circ, box, burette, flask, drop, ripple, stand, plot, tint, css, CLEAR, IND, pHAcid, pHBase} = C21;
  const $ = id => document.getElementById(id);
  const ctx = i => $('lab' + i).getContext('2d');
  const clear = c => { c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, 360); };
  const f2 = v => num(v, 2);
  const resets = [], paints = [];
  document.addEventListener('motiontab', () => resets.forEach(f => f()));
  document.addEventListener('langchange', () => paints.forEach(f => f()));

  /* 一列按鈕：labels 可為函式（換語言時重寫） */
  function row(tab, labels, onPick) {
    const r = document.createElement('div'); r.className = 'lab-row'; r.setAttribute('role', 'group');
    const bs = labels.map((_, i) => {
      const x = document.createElement('button'); x.type = 'button'; x.onclick = () => onPick(i);
      r.appendChild(x); return x;
    });
    $('ctl' + tab).appendChild(r);
    return (sel, off) => bs.forEach((x, i) => {
      x.textContent = typeof labels[i] === 'function' ? labels[i]() : labels[i];
      if (sel !== undefined) x.setAttribute('aria-pressed', String(i === sel));
      x.disabled = !!(off && off(i));
    });
  }

  /* 二分法：pH 單調，找出到達 target 的滴入體積 */
  function volumeAt(f, target, rising, vmax) {
    let lo = 0, hi = vmax;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (rising ? f(m) < target : f(m) > target) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* ───────── 分頁 2：失誤偵探（數值為示意） ───────── */
  (() => {
    const c = ctx(2), TRUE_V = 20, CB = 0.1, VA = 25;
    const SLIP = [
      {n: () => tr('滴定管只用水洗', 'Water-rinsed burette'), v: 20.83, why: () => tr('管壁的水把 NaOH 稀釋，要用更多體積', 'Water dilutes the NaOH, so more volume is needed')},
      {n: () => tr('錐形瓶用待測酸潤洗', 'Flask rinsed with acid'), v: 20.50, why: () => tr('瓶壁多掛了酸，H⁺ 變多，NaOH 用更多', 'Extra acid clings to the flask, adding H⁺')},
      {n: () => tr('錐形瓶有蒸餾水', 'Water in flask'), v: 20.00, why: () => tr('水沒有帶來 H⁺，NaOH 用量不變', 'Water brings no H⁺, so the NaOH used is the same')},
      {n: () => tr('指示劑加 1 mL', '1 mL of indicator'), v: 20.30, why: () => tr('指示劑是弱酸，也要消耗 NaOH', 'The indicator is a weak acid and uses NaOH too')},
      {n: () => tr('尖嘴氣泡中途排出', 'Bubble leaves the tip'), v: 20.40, why: () => tr('一部分液體去填氣泡的位置，沒進錐形瓶', 'Some liquid fills the bubble space, not the flask')},
      {n: () => tr('終點俯視讀數', 'Read from above'), v: 19.85, why: () => tr('俯視看到的刻度偏上，數字偏小', 'Looking down you see a higher mark: a smaller number')}
    ];
    const S = {m: 0, guess: null};
    const truth = () => { const v = SLIP[S.m].v; return v > TRUE_V ? 0 : v < TRUE_V ? 1 : 2; };
    const sr1 = row(2, SLIP.slice(0, 3).map(s => s.n), i => { S.m = i; S.guess = null; paint(); });
    const sr2 = row(2, SLIP.slice(3).map(s => s.n), i => { S.m = i + 3; S.guess = null; paint(); });
    const gr = row(2, [() => tr('猜：偏高', 'Guess: high'), () => tr('猜：偏低', 'Guess: low'), () => tr('猜：不影響', 'Guess: no effect')], i => { S.guess = i; paint(); });

    /* 放大的一段滴定管：18～22 mL */
    function zoom(c, x, v, title, col) {
      const top = 92, bot = 312, Y = m => top + (m - 18) / 4 * (bot - top), half = 62, z = Y(v);
      t(c, title, x, 66, 24, col, 300);
      c.fillStyle = 'rgba(207,238,255,0.3)'; c.fillRect(x - half + 3, z, 2 * half - 6, bot + 16 - z);
      line(c, x - half, top - 14, x - half, bot + 16, rgba(w, 0.8), 3);
      line(c, x + half, top - 14, x + half, bot + 16, rgba(w, 0.8), 3);
      for (let i = 0; i <= 40; i++) {
        const m = 18 + i / 10, L = i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 15;
        line(c, x - half, Y(m), x - half + L, Y(m), rgba(w, 0.6), 1.5);
        if (i % 10 === 0) t(c, String(m), x - half - 10, Y(m), 22, d, 50, 'right');
      }
      c.save(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x - half + 3, z - 10); c.quadraticCurveTo(x, z + 10, x + half - 3, z - 10); c.stroke(); c.restore();
      line(c, x + half, z, x + half + 18, z, col, 2);
      t(c, f2(v), x + half + 24, z, 26, col, 100, 'left');
    }
    function paint() {
      const s = SLIP[S.m], done = S.guess !== null, right = done && S.guess === truth();
      sr1(S.m < 3 ? S.m : -1); sr2(S.m >= 3 ? S.m - 3 : -1); gr(done ? S.guess : -1);
      clear(c);
      t(c, tr('0.100 M NaOH 滴定 25.00 mL 鹽酸｜這次的失誤：', '0.100 M NaOH into 25.00 mL HCl. Slip: ') + s.n(), 480, 28, 26, y, 930);
      zoom(c, 200, TRUE_V, tr('正確操作 (mL)', 'Done properly (mL)'), b);
      if (done) {
        zoom(c, 520, s.v, tr('這次讀到 (mL)', 'This run (mL)'), o);
        const ca = CB * s.v / VA;
        t(c, tr('算出的鹽酸濃度', 'Computed HCl concentration'), 800, 130, 22, d, 280);
        t(c, num(ca, 4) + ' M', 800, 172, 30, o, 280);
        t(c, tr('正確值 ', 'True value ') + num(CB * TRUE_V / VA, 4) + ' M', 800, 214, 22, b, 280);
        t(c, [tr('偏高', 'Too high'), tr('偏低', 'Too low'), tr('不影響', 'No effect')][truth()], 800, 262, 34, y, 280);
        t(c, s.why(), 480, 344, 22, w, 930);
      } else {
        t(c, tr('先猜：算出的鹽酸濃度', 'Guess first: will the HCl result be'), 640, 184, 26, y, 520);
        t(c, tr('會偏高、偏低，還是不影響？', 'high, low or unchanged?'), 640, 224, 26, y, 520);
      }
      $('out2').textContent = !done ? '' : (right ? tr('猜對了！', 'Correct! ') : tr('再想想：', 'Not quite: ')) + tr('失誤時的讀數只用來示範方向，實際大小看操作。', 'The size of the error here is illustrative; only the direction is general.');
    }
    paints.push(paint);
    resets.push(() => { S.m = 0; S.guess = null; paint(); });
    paint();
  })();

  /* ───────── 分頁 3：自己畫滴定曲線（滑桿畫在圖下方） ───────── */
  (() => {
    const cv = $('lab3'), c = ctx(3), CONC = [0.05, 0.1, 0.2], VF = 25, VMAX = 60;
    const SOL = [{key: 'HCl', n: () => tr('鹽酸 HCl', 'HCl')}, {key: 'CH3COOH', n: () => tr('醋酸 CH₃COOH', 'CH₃COOH')}, {key: 'NH3', n: () => tr('氨水 NH₃', 'NH₃')}];
    const SL = {x0: 250, x1: 900, y: 334};
    const S = {a: 0, c: 1, v: 0, drag: false};
    const f = v => SOL[S.a].key === 'NH3' ? pHBase(CONC[S.c], VF, 0.1, v) : pHAcid(SOL[S.a].key, CONC[S.c], VF, 0.1, v);
    const sr = row(3, SOL.map(s => s.n), i => { S.a = i; S.v = 0; paint(); });
    const cr = row(3, CONC.map(v => v.toFixed(2) + ' M'), i => { S.c = i; S.v = 0; paint(); });
    const step = row(3, [() => tr('− 一滴', '− 1 drop'), () => tr('＋ 一滴', '+ 1 drop')], i => { S.v = clamp(Math.round((S.v + (i ? 0.05 : -0.05)) * 20) / 20, 0, VMAX); paint(); });
    function paint() {
      const p = f(S.v), eq = CONC[S.c] * VF / 0.1, base = SOL[S.a].key === 'NH3';
      sr(S.a); cr(S.c); step();
      clear(c);
      const P = plot(c, {x: 330, y: 254, wd: 580, ht: 200, vmax: VMAX, xl: base ? tr('加入 0.10 M HCl (mL)', '0.10 M HCl added (mL)') : tr('加入 0.10 M NaOH (mL)', '0.10 M NaOH added (mL)')});
      P.axes();
      if (S.v >= eq) { P.guide(eq, f(eq), g); t(c, tr('當量點 ', 'Equivalence ') + num(eq, 1) + ' mL, pH ' + num(f(eq), 1), P.X(eq) + (eq > 40 ? -12 : 12), base ? 80 : 232, 22, g, 300, eq > 40 ? 'right' : 'left'); }
      P.curve(f, S.v, y, 4);
      P.point(S.v, p, w);
      t(c, tr('瓶中 25 mL', '25 mL in flask'), 128, 34, 22, d, 230);
      flask(c, {x: 128, base: 196, wd: 150, ht: 140, level: 0.25 + 0.4 * S.v / VMAX});
      t(c, tr('已加 ', 'Added ') + f2(S.v) + ' mL', 128, 232, 24, w, 230);
      t(c, 'pH = ' + f2(p), 128, 268, 32, y, 230);
      t(c, tr('拖曳滴入', 'Drag to add'), SL.x0 - 24, SL.y, 22, b, 200, 'right');
      line(c, SL.x0, SL.y, SL.x1, SL.y, '#3c564d', 8);
      const hx = SL.x0 + (SL.x1 - SL.x0) * S.v / VMAX;
      line(c, SL.x0, SL.y, hx, SL.y, b, 8);
      circ(c, hx, SL.y, 15, w, 3, false, b);
      $('out3').textContent = S.v === 0 ? tr('起點 pH ', 'Starting pH ') + f2(p)
        : Math.abs(S.v - eq) <= 0.05 ? tr('正在當量點：一滴之差，pH 就跳很大。', 'At equivalence: one drop moves the pH a lot.')
        : S.v < eq ? tr('還沒到當量點，差 ', 'Before equivalence, short by ') + f2(eq - S.v) + ' mL' : tr('超過當量點 ', 'Past equivalence by ') + f2(S.v - eq) + ' mL';
    }
    const at = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 360 / r.height}; };
    const set = x => { S.v = Math.round(clamp((x - SL.x0) / (SL.x1 - SL.x0)) * VMAX * 10) / 10; paint(); };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { const q = at(e); if (Math.abs(q.y - SL.y) <= 26 && q.x >= SL.x0 - 24 && q.x <= SL.x1 + 24) { S.drag = true; cv.setPointerCapture(e.pointerId); set(q.x); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (S.drag) set(at(e).x); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { S.drag = false; }));
    paints.push(paint);
    resets.push(() => { S.a = 0; S.c = 1; S.v = 0; S.drag = false; paint(); });
    paint();
  })();

  /* ───────── 分頁 4：指示劑配對 ───────── */
  (() => {
    const c = ctx(4), EQ = 25, VMAX = 40, KEYS = ['pp', 'mo', 'lit'];
    const TYPE = [
      {n: () => tr('NaOH 滴鹽酸', 'NaOH into HCl'), f: v => pHAcid('HCl', 0.1, 25, 0.1, v), rising: true},
      {n: () => tr('NaOH 滴醋酸', 'NaOH into CH₃COOH'), f: v => pHAcid('CH3COOH', 0.1, 25, 0.1, v), rising: true},
      {n: () => tr('HCl 滴氨水', 'HCl into NH₃'), f: v => pHBase(0.1, 25, 0.1, v), rising: false}
    ];
    /* 看到變色就停手的 pH：酚酞在剛出現／剛消失粉紅處，其他取變色範圍中點 */
    const target = (key, rising) => key === 'pp' ? (rising ? 8.4 : 8.2) : (IND[key].lo + IND[key].hi) / 2;
    const S = {a: 0, i: 0, p: 0, run: false, raf: 0};
    const stop = () => { cancelAnimationFrame(S.raf); S.run = false; };
    const pick = () => { stop(); S.p = 0; paint(); };
    const ar = row(4, TYPE.map(x => x.n), i => { S.a = i; pick(); });
    const ir = row(4, KEYS.map(key => () => tr(IND[key].zh, IND[key].en)), i => { S.i = i; pick(); });
    const go = row(4, [() => tr('▶ 滴到變色', '▶ Titrate to colour change')], () => {
      stop(); S.p = 0; S.run = true; let start = null;
      const tick = ts => {
        if (start === null) start = ts;
        S.p = clamp((ts - start) / 4200); if (S.p >= 1) S.run = false;
        paint(); if (S.run) S.raf = requestAnimationFrame(tick);
      };
      S.raf = requestAnimationFrame(tick);
    });
    function paint() {
      const T = TYPE[S.a], key = KEYS[S.i], I = IND[key], end = volumeAt(T.f, target(key, T.rising), T.rising, VMAX);
      /* 越接近終點滴得越慢 */
      const v = end * (1 - Math.pow(1 - S.p, 2.4)), p = T.f(v), done = S.p >= 1;
      ar(S.a); ir(S.i); go();
      clear(c);
      stand(c, {rodX: 40, top: 24, base: 344, buretteX: 140, clampY: 70});
      const B = burette(c, {x: 140, top: 40, len: 150, used: v, open: S.run ? 0.8 : 0, marks: 10, side: 1});
      if (S.run) drop(c, 140, B.tipY, 322, (S.p * 40) % 1);
      flask(c, {x: 140, base: 344, wd: 128, ht: 96, level: 0.3 + 0.25 * v / VMAX, color: tint(key, p)});
      t(c, f2(v) + ' mL', 262, 290, 28, w, 150);
      t(c, 'pH ' + f2(p), 262, 328, 26, y, 150);
      const P = plot(c, {x: 410, y: 284, wd: 510, ht: 224, vmax: VMAX, xl: tr('滴入體積 (mL)', 'Volume added (mL)')});
      const band = tint(key, (I.lo + I.hi) / 2);
      c.fillStyle = css(band, 0.3); c.fillRect(P.X(0), P.Y(I.hi), 510, P.Y(I.lo) - P.Y(I.hi));
      P.axes();
      t(c, tr(I.zh + ' 變色範圍', I.en + ' range'), P.X(VMAX), P.Y((I.lo + I.hi) / 2), 22, w, 240, 'right');
      line(c, P.X(EQ), P.Y(0), P.X(EQ), P.Y(14), g, 2, true);
      t(c, tr('當量點', 'Equivalence'), P.X(EQ) - 8, T.rising ? P.Y(12.6) : P.Y(1.2), 22, g, 160, 'right');
      P.curve(T.f, v, y, 4);
      P.point(v, p, done ? o : w, done ? 9 : 7);
      if (done) {
        const err = end - EQ, ok = Math.abs(err) <= 0.1;
        $('out4').textContent = tr('終點 ', 'End point ') + f2(end) + ' mL，' + tr('當量點 ', 'equivalence ') + '25.00 mL，' + tr('差 ', 'difference ') + (err > 0 ? '+' : '') + f2(err) + ' mL → '
          + (ok ? (key === 'lit' ? tr('體積接近，但石蕊轉色慢、不易判斷，實際少用。', 'volume is close, but litmus changes too gradually to judge.') : tr('適合！', 'suitable!')) : tr('不適合，終點離當量點太遠。', 'unsuitable: far from equivalence.'));
      } else $('out4').textContent = S.run ? tr('滴定中…', 'Titrating…') : tr('選好組合和指示劑，按「滴到變色」。', 'Choose, then press Titrate.');
    }
    paints.push(paint);
    resets.push(() => { stop(); S.a = 0; S.i = 0; S.p = 0; paint(); });
    paint();
  })();

  /* ───────── 分頁 5：親手滴一錠 ───────── */
  (() => {
    const c = ctx(5), CB = 0.1, VW = 50;
    const TAB = [{m: 0.60, eq: 15.30}, {m: 0.80, eq: 27.40}, {m: 0.50, eq: 10.20}];
    const S = {i: 0, v: 0, p: 1, read: false, raf: 0};
    const stop = () => { cancelAnimationFrame(S.raf); S.p = 1; };
    const reset = () => { stop(); S.v = 0; S.read = false; paint(); };
    const tr1 = row(5, TAB.map((x, i) => () => tr(['藥錠甲 ', '藥錠乙 ', '藥錠丙 '][i], ['Tablet A ', 'Tablet B ', 'Tablet C '][i]) + x.m.toFixed(2) + ' g'), i => { S.i = i; reset(); });
    const add = row(5, ['＋5 mL', '＋1 mL', () => tr('＋1 滴', '+1 drop')], i => {
      if (S.read) return;
      stop(); S.from = S.v; S.v = Math.min(50, Math.round((S.v + [5, 1, 0.05][i]) * 100) / 100); S.p = 0;
      const dur = [900, 600, 450][i]; let start = null;
      const tick = ts => { if (start === null) start = ts; S.p = clamp((ts - start) / dur); paint(); if (S.p < 1) S.raf = requestAnimationFrame(tick); };
      S.raf = requestAnimationFrame(tick); paint();
    });
    const end = row(5, [() => tr('停止讀數', 'Stop and read'), () => tr('重做', 'Start over')], i => { if (i) reset(); else { stop(); S.read = true; paint(); } });
    function paint() {
      const T = TAB[S.i], mmol = CB * T.eq, shown = S.p < 1 ? S.from + (S.v - S.from) * Math.max(0, (S.p - 0.35) / 0.65) : S.v;
      const p = pHAcid('vitC', mmol / VW, VW, CB, shown);
      tr1(S.i); add(undefined, () => S.read || S.v >= 50); end(undefined, i => !i && (S.v === 0 || S.read));
      clear(c);
      stand(c, {rodX: 40, top: 24, base: 344, buretteX: 140, clampY: 70});
      const B = burette(c, {x: 140, top: 40, len: 150, used: shown, open: S.p < 1 ? 0.8 : 0, marks: 10, side: 1});
      const F = flask(c, {x: 140, base: 344, wd: 128, ht: 96, level: 0.3 + 0.25 * shown / 50, color: tint('pp', p), swirl: S.p < 1 ? 0.05 * Math.sin(S.p * 18) : 0});
      if (S.p < 1) { drop(c, 140, B.tipY, F.surfaceY, S.p * 1.6); ripple(c, 140, F.surfaceY, (S.p - 0.62) / 0.38); }
      t(c, tr('0.10 M NaOH', '0.10 M NaOH'), 262, 56, 22, d, 170);
      t(c, tr('滴定管讀數', 'Burette reading'), 420, 80, 24, b, 240);
      t(c, f2(S.v) + ' mL', 420, 130, 44, w, 240);
      t(c, tr('瓶中：藥錠粉末＋水＋酚酞', 'Flask: tablet powder, water, phenolphthalein'), 420, 196, 22, d, 260);
      t(c, p >= 8.4 ? tr('粉紅色不消失', 'The pink stays') : tr('仍是無色', 'Still colourless'), 420, 244, 30, p >= 8.4 ? k : w, 240);
      box(c, 580, 50, 360, 270, rgba(d, 0.6));
      if (!S.read) {
        t(c, tr('滴到剛好變粉紅就停手', 'Stop as soon as it turns pink'), 760, 140, 24, y, 330);
        t(c, tr('快到時改用一滴一滴', 'Single drops near the end'), 760, 186, 22, d, 330);
        $('out5').textContent = '';
      } else if (S.v < T.eq - 0.001) {
        t(c, tr('還沒到終點！', 'Not at the end point yet!'), 760, 150, 28, o, 330);
        t(c, tr('溶液仍是無色', 'The solution is still colourless'), 760, 196, 22, d, 330);
        $('out5').textContent = tr('按「重做」，這次滴到粉紅色不消失。', 'Start over and titrate until the pink stays.');
      } else {
        const molc = CB * S.v / 1000, mass = molc * 176, pct = mass / T.m * 100, over = S.v - T.eq;
        t(c, 'n = 0.10 × ' + num(S.v / 1000, 5), 760, 90, 22, w, 340);
        t(c, '  = ' + num(molc * 1000, 3) + ' × 10⁻³ mol', 760, 128, 22, w, 340);
        t(c, tr('質量 = n × 176 = ', 'mass = n × 176 = ') + num(mass, 3) + ' g', 760, 176, 22, w, 340);
        t(c, num(mass, 3) + ' ÷ ' + T.m.toFixed(2) + ' g', 760, 222, 22, w, 340);
        t(c, '= ' + num(pct, 1) + ' %', 760, 276, 36, y, 340);
        $('out5').textContent = over <= 0.101 ? tr('很準！終點抓得剛剛好。', 'Spot on!') : tr('滴過頭 ', 'Overshot by ') + f2(over) + tr(' mL，百分率算得偏高。', ' mL, so the percentage is too high.');
      }
    }
    paints.push(paint);
    resets.push(() => { S.i = 0; reset(); });
    paint();
  })();
})();
