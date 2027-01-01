/* ==================================================================
   biology_intro｜學生實驗台：兩個錐形瓶，自己設計公平的實驗（2027-01-01） window.BioYeastLab
   操作：把材料拖到瓶口（或先點材料、再點瓶子）；水、糖、麵粉每瓶最多 2 份，酵母菌 1 份；套氣球 → 靜置觀察。
   可以做出不公平的設計，也看得到結果；老師講解模式不會動到這裡。

   結果只分四級（定性，不給數字）：
     沒有酵母菌 → 短時間內不膨脹；有酵母菌沒有水 → 不膨脹；有酵母菌＋水、沒有糖也沒有麵粉 → 幾乎不膨脹；
     有酵母菌＋水＋麵粉、沒加糖 → 會膨脹，但比較慢、比較小（麵粉裡只有少量糖，澱粉要先被酵素分解）；
     有酵母菌＋水＋糖 → 明顯膨脹。糖、水、麵粉 1 份或 2 份：酵母菌一樣多，短時間內看起來差不多。
   ================================================================== */
(function (root) {
  'use strict';
  const B = root.BioIntro, doc = root.document, cv = doc.getElementById('yeastLab'); if (!B || !cv) return;
  const { COL, TAU, tr, lerp, ease, seg, clamp } = B, $ = id => doc.getElementById(id);
  const KEYS = ['water', 'sugar', 'flour', 'yeast'], MAX = { water: 2, sugar: 2, flour: 2, yeast: 1 };
  const NAME = { water: ['水', 'water'], sugar: ['糖', 'sugar'], flour: ['麵粉', 'flour'], yeast: ['酵母菌', 'yeast'], balloon: ['氣球', 'balloon'] };
  const ITEMS = KEYS.concat('balloon');
  const RUN = 9;                                     /* 時間快轉的秒數 */
  const DUR = { water: 3, sugar: 2, flour: 2, yeast: 2, balloon: 0.9 };

  const blank = () => ({ n: { water: 0, sugar: 0, flour: 0, yeast: 0 }, cap: false, q: [], act: null, vol: 0, dry: [], rgb: [158, 212, 238], a: 0.4, sed: 0, mix: 0, wet: { water: 0, sugar: 0, flour: 0, yeast: 0 }, on: false, off: 0 });
  const S = { f: [blank(), blank()], phase: 'build', T: 0, t: 0, pick: '', drag: null, msg: null, wig: 0 };

  /* 氣體多寡：0 沒有、0.07 幾乎沒有、0.5 較少較慢、1 明顯 */
  function gas(n) { if (!n.yeast || !n.water) return 0; if (n.sugar) return 1; return n.flour ? 0.5 : 0.07; }
  const lv = n => { const g = gas(n); return g === 0 ? 0 : g < 0.1 ? 1 : g < 0.9 ? 2 : 3; };
  const OBS = [['沒有膨脹', 'flat'], ['幾乎沒有', 'almost flat'], ['膨脹較小', 'smaller'], ['明顯膨脹', 'inflated']];

  /* ───── 版面 ───── */
  const lay = s => (s.W < 900
    ? { x: [150, 450], y: 208, k: 0.98, bench: 420, name: 480, shelf: 506, item: 626, label: 656, is: 1.12, ix: i => 62 + i * 119, ck: [300, 96, 44], z: 27 }
    : { x: [290, 670], y: 160, k: 0.88, bench: 344, name: 398, shelf: 420, item: 500, label: 522, is: 0.94, ix: i => 160 + i * 160, ck: [480, 130, 52], z: 24 });
  const surf = (f, L) => L.y + (f.vol > 0.01 ? B.surfY(f.vol) : B.FLASK.base - f.dry.reduce((a, d) => a + d.h, 0)) * L.k;

  function drawItem(c, k, x, y, L, held) {
    if (k === 'water') { if (held) { B.waterBeaker(c, x, y + 36, 1.05); } else B.waterBeaker(c, x, y, L.is); }
    else if (k === 'balloon') { c.save(); c.translate(held ? x : x + 20 * L.is, held ? y : y - 48 * L.is); c.scale(held ? L.k : 0.5 * L.is, held ? L.k : 0.5 * L.is); if (!held) { c.translate(-26, 58); c.rotate(-1.35); } B.balloon(c, { g: held ? 0 : 0.1, side: 1, sway: held ? 0 : -1.4 }); c.restore(); }
    else if (held) B.spoon(c, x + 26, y, -0.05, k, 1, L.k); else B.jar(c, x, y, L.is, k);
  }
  function backdrop(c, s, L) {
    B.bench(c, s.W, s.H, L.bench);
    c.fillStyle = 'rgba(11,26,21,0.55)'; B.rr(c, 12, L.shelf, s.W - 24, s.H - L.shelf - 6, 14); c.fill(); c.strokeStyle = 'rgba(198,244,224,0.3)'; c.lineWidth = 2; c.stroke();
    ITEMS.forEach((k, i) => { drawItem(c, k, L.ix(i), L.item, L, false); B.text(c, tr(NAME[k][0], NAME[k][1][0].toUpperCase() + NAME[k][1].slice(1)), L.ix(i), L.label, COL.white, L.z); });
    [0, 1].forEach(i => B.text(c, i ? tr('右瓶', 'Right flask') : tr('左瓶', 'Left flask'), L.x[i], L.name, COL.white, L.z + 2));
  }

  /* ───── 每格 ───── */
  function step(f, dt) {
    if (!f.act && f.q.length) f.act = Object.assign(f.q.shift(), { p: 0 });
    const a = f.act; if (a) {
      a.p += dt / DUR[a.k];
      if (a.k === 'water') { const pr = seg(a.p, 0.24, 0.78); f.vol = a.v0 == null ? (a.v0 = f.vol) : a.v0 + pr; }
      if (a.p >= 1) {
        if (a.k === 'balloon') f.on = true;
        else { f.wet[a.k]++; if (a.k === 'water') f.vol = a.v0 + 1; else if (!f.vol) f.dry.push({ k: a.k, h: a.k === 'yeast' ? 6 : 13 }); else if (a.k === 'sugar') f.sed = 1; }
        f.act = null;
      }
    }
    const wet = f.vol > 0.02; let busy = !!f.act || f.q.length > 0;
    if (wet) { const z = B.mixColor(f.wet), e = 1 - Math.exp(-dt * 1.5); f.rgb = f.rgb.map((v, i) => lerp(v, z.rgb[i], e)); f.a = lerp(f.a, z.a, e); if (Math.abs(f.rgb[2] - z.rgb[2]) > 0.6 || Math.abs(f.a - z.a) > 0.005) busy = true; if (f.dry.length) { f.mix += dt / 1.6; busy = true; if (f.mix >= 1) { if (f.dry.some(d => d.k === 'sugar') && !f.wet.flour) f.sed = 0.6; f.dry = []; f.mix = 0; } } }
    if (f.sed > 0 && wet) { f.sed = Math.max(0, f.sed - dt / 4); busy = true; }
    return busy;
  }
  const inflate = n => { const g = gas(n); return g * ease(seg(S.T, g > 0.9 ? 0.8 : 1.6, RUN - 0.4)); };

  const st = B.stage({
    canvas: cv, size: w => (w < 560 ? { W: 600, H: 680 } : { W: 960, H: 540 }),
    frame(c, dt, s) {
      const L = lay(s); S.L = L; S.t += dt; let go = false;
      if (S.phase === 'run') { S.T += dt; go = true; if (S.T >= RUN) { S.T = RUN; S.phase = 'done'; paint(); } }
      if (S.phase === 'done' && S.f.some(f => gas(f.n) > 0)) go = true;
      S.f.forEach(f => { if (step(f, dt)) go = true; });
      B.blit(c, s, B.layer(s, 'lab', k => backdrop(k, s, L)));
      if (S.pick) { const i = ITEMS.indexOf(S.pick), x = L.ix(i); c.strokeStyle = COL.yellow; c.lineWidth = 4; B.rr(c, x - 56, L.shelf + 5, 112, s.H - L.shelf - 16, 12); c.stroke(); }
      S.f.forEach((f, i) => {
        const x = L.x[i], a = f.act, g = S.phase === 'build' ? 0 : inflate(f.n), run = S.phase !== 'build' && gas(f.n) > 0;
        const target = (S.pick || S.drag) && S.phase === 'build';
        if (target) { const hot = S.drag && S.drag.over === i; c.fillStyle = hot ? 'rgba(253,224,71,0.34)' : 'rgba(253,224,71,0.13)'; c.beginPath(); c.ellipse(x, L.y + (B.FLASK.base + 4) * L.k, 122 * L.k, 24 * L.k, 0, 0, TAU); c.fill(); c.strokeStyle = COL.yellow; c.lineWidth = hot ? 4 : 2.5; c.stroke(); }
        if (a && a.k !== 'water' && a.k !== 'balloon') B.powder(c, x, L.y - 24, surf(f, L), a.k, seg(a.p, 0.28, 0.76), S.t, L.k);
        const wig = S.wig > 0 && !f.cap ? Math.sin(S.wig * 26) * 3 * S.wig : 0;
        B.flask(c, x + wig, L.y, L.k, { vol: f.vol, rgb: f.rgb, a: f.a, dry: f.dry, dryA: 1 - f.mix, sed: f.wet.flour ? 0 : f.sed, t: S.t, gas: run ? (S.phase === 'run' ? clamp(gas(f.n) * seg(S.T, 0.2, 1.6), 0, 1) : 0.3 * gas(f.n)) : 0, foam: run ? 0.95 * g : 0, balloon: f.on ? { g: S.phase === 'build' ? 0 : g, side: i ? 1 : -1, sway: S.phase === 'run' ? Math.sin(S.t * 2.2 + i) * 0.03 : 0 } : null });
        if (a && a.k === 'water') B.pourWater(c, x, L.y, L.k, surf(f, L), a.p, a.from, S.t);
        else if (a && a.k === 'balloon') { const e = ease(a.p); c.save(); c.translate(lerp(a.from.x, x, e), lerp(a.from.y, L.y, e) - Math.sin(e * Math.PI) * 30); c.scale(L.k, L.k); B.balloon(c, { g: 0, side: i ? 1 : -1 }); c.restore(); }
        else if (a) { const e = a.p < 0.25 ? ease(a.p / 0.25) : a.p > 0.8 ? 1 - ease((a.p - 0.8) / 0.2) : 1, home = a.p > 0.5 ? { x: x - 130 * L.k, y: L.y - 80 * L.k } : a.from; c.save(); c.globalAlpha = a.p > 0.8 ? e : 1; B.spoon(c, lerp(home.x, x, e), lerp(home.y, L.y - 26, e), lerp(-0.05, 0.56, ease(seg(a.p, 0.25, 0.62))) * e, a.k, 1 - seg(a.p, 0.28, 0.76), L.k); c.restore(); }
      });
      if (S.phase !== 'build') { const k = L.ck; B.clock(c, k[0], k[1], k[2], 26 * S.T / RUN, 1); B.text(c, S.phase === 'run' ? tr('時間快轉中', 'Time-lapse') : tr('一段時間後', 'Later'), k[0], k[1] + k[2] + 26, COL.white, L.z); }
      if (S.drag && S.drag.moved) drawItem(c, S.drag.k, S.drag.x, S.drag.y, L, true);
      if (S.wig > 0) { S.wig = Math.max(0, S.wig - dt); go = true; }
      return go;
    }
  });

  /* ───── 操作 ───── */
  const say = (zh, en, tone) => { S.msg = { zh, en, tone: tone || '' }; paint(); };
  function add(k, i, from) {
    const f = S.f[i], L = S.L || lay(st);
    S.pick = '';
    if (S.phase === 'run') return say('時間快轉中，先看完結果。', 'Time-lapse is running. Watch the result first.');
    if (S.phase === 'done') return say('這一輪已經觀察完了。要改設計，先按「清空左瓶」或「清空右瓶」重新配一瓶。', 'This round is finished. To change the design, empty one flask and mix it again.', 'warn');
    if (k === 'balloon') { if (f.cap) return say('這一瓶已經套上氣球了。', 'This flask already has a balloon.'); f.cap = true; }
    else {
      if (f.cap) return say('瓶口套著氣球，材料放不進去。先點一下瓶子，把氣球拿下來。', 'The balloon blocks the opening. Tap the flask to take the balloon off first.', 'warn');
      if (f.n[k] >= MAX[k]) return say(k === 'yeast' ? '這一瓶已經加過酵母菌了。' : '這一瓶的' + NAME[k][0] + '已經加到上限（2 份）了。', k === 'yeast' ? 'This flask already has yeast.' : 'This flask already holds the maximum (2 portions) of ' + NAME[k][1] + '.', 'warn');
      f.n[k]++;
    }
    f.q.push({ k, from: from || { x: L.x[i] - 130 * L.k, y: L.y - 90 * L.k } }); S.msg = null; paint(); st.wake();
  }
  function uncap(i) { const f = S.f[i]; if (S.phase !== 'build' || !f.cap || f.act || f.q.length) return; f.cap = f.on = false; say('把氣球拿下來了，可以再加材料。', 'The balloon is off. You can add more.'); st.wake(); }
  const fresh = i => { S.f[i] = blank(); };
  function rewind() { S.phase = 'build'; S.T = 0; S.f.forEach(f => { f.cap = f.on = false; }); }
  function clear(i) {
    const was = S.phase; if (was !== 'build') rewind(); fresh(i); S.pick = '';
    if (was === 'build') say((i ? '右瓶' : '左瓶') + '清空了，重新加材料。', 'Emptied ' + (i ? 'the right flask' : 'the left flask') + '. Add materials again.');
    else say((i ? '右瓶' : '左瓶') + '清空了；另一瓶也照原來的配方重配一份新的，兩瓶才會同時開始。', 'Emptied ' + (i ? 'the right flask' : 'the left flask') + '. The other one is mixed fresh with the same recipe, so both start together.');
    st.wake();
  }
  function reset() { S.f = [blank(), blank()]; S.phase = 'build'; S.T = 0; S.pick = ''; S.msg = null; paint(); st.wake(); }
  function start() {
    if (S.phase !== 'build') return;
    if (S.f.some(f => f.act || f.q.length)) { cv.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return say('材料還沒加完，等一下再開始。', 'Still adding. Wait a moment, then start.'); }
    if (S.f.some(f => !KEYS.some(k => f.n[k]))) return say('還有空瓶子。先在兩個瓶子裡都加入材料。', 'One flask is still empty. Add materials to both flasks first.', 'warn');
    if (S.f.some(f => !f.cap)) { S.wig = 0.7; st.wake(); return say('先把兩個瓶口都套上氣球，才看得出有沒有產生氣體。', 'Put a balloon on both flasks first, or you cannot see whether gas is produced.', 'warn'); }
    S.phase = 'run'; S.T = 0; S.pick = ''; S.msg = null; paint(); cv.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); st.wake();
  }

  /* ───── 判讀 ───── */
  const list = (ks, en) => (en ? ks.map(k => NAME[k][1]).join(' and ') : ks.map(k => '「' + NAME[k][0] + '」').join('和'));
  function verdict() {
    const a = S.f[0].n, b = S.f[1].n, d = KEYS.filter(k => a[k] !== b[k]), la = lv(a), lb = lv(b), none = la < 2 && lb < 2;
    const why = (() => {
      if (!a.yeast && !b.yeast) return ['兩瓶都沒有酵母菌，短時間內氣球都不會膨脹。', 'Neither flask has yeast, so neither balloon inflates in this short time.'];
      const y = [a, b].filter(n => n.yeast);
      if (none && y.every(n => !n.water)) return ['有酵母菌的瓶子沒有加水：乾的酵母菌沒有開始活動，氣球沒有膨脹。', 'There is no water with the yeast. Dry yeast stays inactive, so no balloon inflates.'];
      if (none) return ['酵母菌缺少' + (y.some(n => n.water && !n.sugar && !n.flour) ? '糖和麵粉，沒有養分可用' : '需要的條件') + '，氣球幾乎沒有膨脹。', 'The yeast lacks ' + (y.some(n => n.water && !n.sugar && !n.flour) ? 'sugar and flour, so it has no nutrients to use' : 'what it needs') + '. The balloons barely change.'];
      return null;
    })();
    if (!d.length) return ['warn', '兩瓶完全一樣，沒辦法比較', 'The flasks are identical, so there is nothing to compare', (why ? why[0] : '兩個氣球都膨脹，而且差不多大。') + '兩瓶的條件都相同，看不出氣球膨脹和哪個條件有關。', (why ? why[1] : 'Both balloons inflate about equally.') + ' With identical conditions, you cannot tell what the inflation depends on.'];
    if (d.length > 1) return ['bad', '無法判斷是哪個條件造成的', 'You cannot tell which condition made the difference', (why ? why[0] : '') + '兩瓶同時差了 ' + d.length + ' 個條件：' + list(d) + '。就算氣球不一樣大，也不知道是哪一個造成的。再試一次，只留一個不同。', (why ? why[1] + ' ' : '') + 'The flasks differ in ' + d.length + ' conditions: ' + list(d, 1) + '. Even if the balloons differ, you cannot tell which one is responsible. Try again with only one difference.'];
    if (d[0] === 'yeast') {
      if (none) return ['warn', '只差酵母菌，但氣球都沒有明顯膨脹', 'Only yeast differs, but neither balloon really inflates', why[0] + '兩瓶都要先有水和養分（糖、麵粉），才能檢驗酵母菌。', why[1] + ' Give both flasks water and nutrients (sugar, flour) before testing the yeast.'];
      const e = b.yeast ? '右瓶' : '左瓶', o = b.yeast ? '左瓶' : '右瓶', ee = b.yeast ? 'right' : 'left', oe = b.yeast ? 'left' : 'right';
      return ['good', '公平的實驗！結果支持「酵母菌參與產生氣體」的假說', 'A fair test! It supports the hypothesis that yeast contributes to gas production', '實驗組（' + e + '，有酵母菌）氣球膨脹，對照組（' + o + '）沒有。操作變因：有沒有酵母菌；控制變因：其他條件都相同；應變變因：氣球膨脹的程度。', 'The balloon on the experimental group (' + ee + ', with yeast) inflates; the control (' + oe + ') does not. Manipulated: yeast or no yeast. Controlled: everything else. Responding: how much the balloon inflates.'];
    }
    const k = d[0]; if (why) return ['warn', '這一輪看不出差別', 'No difference to see this time', why[0] + '而且兩瓶差的是「' + NAME[k][0] + '」，不是酵母菌，沒有檢驗到我們的假說。', why[1] + ' Also, the flasks differ in ' + NAME[k][1] + ', not yeast, so this does not test our hypothesis.'];
    const cmp = la === lb ? ['兩個氣球都膨脹，而且差不多大。', 'Both balloons inflate about equally.'] : ['兩個氣球膨脹的程度不同。', 'The balloons inflate by different amounts.'];
    return ['warn', '只差一個條件，但檢驗的是「' + NAME[k][0] + '」', 'Only one difference, but it tests ' + NAME[k][1], cmp[0] + '這個設計比較的是' + NAME[k][0] + '的影響；兩瓶都有酵母菌，所以不能說明酵母菌的作用。', cmp[1] + ' This design compares the effect of ' + NAME[k][1] + '. Both flasks contain yeast, so it cannot show what yeast does.'];
  }

  /* ───── 結果框與設計表（DOM） ───── */
  function paint() {
    const box = $('labResult'), h = box.querySelector('b'), p = box.querySelector('span'); let v, tone = '';
    if (S.phase === 'done' && !S.msg) { v = verdict(); tone = v[0]; h.textContent = tr(v[1], v[2]); p.textContent = tr(v[3], v[4]); }
    else {
      h.textContent = ''; if (S.msg) { tone = S.msg.tone; p.textContent = tr(S.msg.zh, S.msg.en); }
      else if (S.phase === 'run') p.textContent = tr('靜置觀察中：看看瓶子裡有沒有氣泡，氣球有沒有變化。', 'Observing: look for bubbles in the flasks and changes in the balloons.');
      else if (S.pick) p.textContent = tr('選了「' + NAME[S.pick][0] + '」：再點一個瓶子。', 'Selected ' + NAME[S.pick][1] + '. Now tap a flask.');
      else if (S.f.every(f => f.cap)) p.textContent = tr('兩瓶都套好氣球了。你猜哪一個會膨脹？按「靜置觀察」看看。', 'Both balloons are on. Which one do you think will inflate? Press "Wait and observe".');
      else if (S.f.some(f => KEYS.some(k => f.n[k]))) p.textContent = tr('繼續加材料；兩瓶都配好後，把氣球套上瓶口。', 'Keep adding. When both mixtures are ready, put the balloons on.');
      else p.textContent = tr('把材料拖到瓶口上方就會加進去；也可以先點材料、再點瓶子。', 'Drag a material to the mouth of a flask to add it, or tap a material and then a flask.');
    }
    box.className = 'bi-result ' + tone;
    const tb = $('labTable'); tb.replaceChildren();
    const row = (cells, tag) => { const r = doc.createElement('tr'); cells.forEach((x, i) => { const n = doc.createElement(i ? tag : 'th'); n.textContent = x.t; if (x.c) n.className = x.c; r.append(n); }); tb.append(r); };
    const diff = k => S.f[0].n[k] !== S.f[1].n[k];
    row([{ t: '' }].concat(KEYS.map(k => ({ t: tr(NAME[k][0], NAME[k][1]), c: diff(k) ? 'diff' : '' })), { t: S.phase === 'done' ? tr('氣球', 'balloon') : tr('瓶口', 'mouth') }), 'th');
    S.f.forEach((f, i) => row([{ t: i ? tr('右瓶', 'Right') : tr('左瓶', 'Left') }].concat(KEYS.map(k => ({ t: k === 'yeast' ? (f.n[k] ? tr('有', 'yes') : tr('沒有', 'no')) : f.n[k] ? tr(f.n[k] + ' 份', '×' + f.n[k]) : '－', c: diff(k) ? 'diff' : '' })), { t: S.phase === 'done' ? tr(...OBS[lv(f.n)]) : f.cap ? tr('有氣球', 'capped') : tr('開著', 'open'), c: S.phase === 'done' ? 'obs' : '' }), 'td'));
    $('labRun').disabled = S.phase !== 'build';
  }

  /* ───── 指標：拖曳或點選（滑鼠、手指、觸控筆） ───── */
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * st.W, y: (e.clientY - r.top) / r.height * st.H }; };
  const itemAt = p => { const L = S.L || lay(st); if (p.y < L.shelf) return ''; let b = '', m = 1e9; ITEMS.forEach((k, i) => { const d = Math.abs(L.ix(i) - p.x); if (d < m) { m = d; b = k; } }); return m < 80 ? b : ''; };
  const flaskAt = p => { const L = S.L || lay(st); if (p.y > L.name + 24) return -1; for (let i = 0; i < 2; i++) if (Math.abs(p.x - L.x[i]) < 145 * L.k) return i; return -1; };
  /* 按在材料上才擋住捲動；按在其他地方仍可上下滑頁面 */
  cv.addEventListener('touchstart', e => { if (e.touches.length === 1 && itemAt(pos(e.touches[0]))) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', e => {
    if (e.button > 0 || S.drag) return; const p = pos(e), k = itemAt(p);
    if (k) { S.drag = { k, id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, over: -1, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 合成事件沒有 capture */ } st.wake(); }
  });
  cv.addEventListener('pointermove', e => {
    const d = S.drag, p = pos(e);
    if (!d) { cv.style.cursor = itemAt(p) ? 'grab' : flaskAt(p) >= 0 && (S.pick || S.f[flaskAt(p)].cap) ? 'pointer' : 'default'; return; }
    if (d.id !== e.pointerId) return;
    d.x = p.x; d.y = p.y; if (Math.hypot(p.x - d.x0, p.y - d.y0) > 12) d.moved = true; d.over = d.moved ? flaskAt(p) : -1; st.wake();
  });
  let eat = 0;
  const drop = (e, ok) => {
    const d = S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; eat = performance.now();
    if (!ok) { st.wake(); return; }
    if (!d.moved) { S.pick = S.pick === d.k ? '' : d.k; S.msg = null; paint(); } else if (d.over >= 0) add(d.k, d.over, { x: d.x, y: d.y });
    st.wake();
  };
  cv.addEventListener('pointerup', e => drop(e, true)); cv.addEventListener('pointercancel', e => drop(e, false));
  cv.addEventListener('click', e => { if (performance.now() - eat < 60) return; const i = flaskAt(pos(e)); if (i < 0) return; if (S.pick) add(S.pick, i); else uncap(i); });

  $('labRun').addEventListener('click', start); $('labClearL').addEventListener('click', () => clear(0)); $('labClearR').addEventListener('click', () => clear(1)); $('labReset').addEventListener('click', reset);
  B.onLang(paint); paint();
  root.BioYeastLab = { state: S, add, start, clear, reset, verdict, gas, layout: () => lay(st) };
})(window);
