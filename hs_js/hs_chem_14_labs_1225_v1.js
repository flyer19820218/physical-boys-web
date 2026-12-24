/* 兩座動手做：碳六十數邊（分頁 3）、固體鑑定台（分頁 5） */
(() => {
  'use strict';
  const {COL, rgba, label, pill, glow, ball, rr} = W5;
  const $ = id => document.getElementById(id);
  const clear = c => { c.fillStyle = COL.bg; c.fillRect(0, 0, 960, 420); };
  const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));
  const resets = [];
  $('mode-student').addEventListener('click', () => resets.forEach(f => f()));
  document.addEventListener('motiontab', () => resets.forEach(f => f()));

  /* ── 碳六十 ── */
  (() => {
    const cv = $('lab3'), c = cv.getContext('2d');
    const S = {rx: 0.35, ry: 0.5, mark: null, pent: true};
    let drag = null;
    function paint() {
      clear(c);
      C14.drawC60(c, 300, 210, 190, S.rx, S.ry, {pent: S.pent, mark: S.mark});
      const n = S.mark === 'ph' ? 60 : S.mark === 'hh' ? 30 : null;
      label(c, tr('12 個五邊形、20 個六邊形', '12 pentagons, 20 hexagons'), 725, 80, COL.white, 26);
      label(c, tr('全部共 90 條邊', '90 edges in total'), 725, 130, COL.dim, 24);
      if (n) {
        label(c, S.mark === 'ph' ? tr('五邊形接六邊形', 'Pentagon–hexagon') : tr('六邊形接六邊形', 'Hexagon–hexagon'), 725, 215, COL.yellow, 26);
        pill(c, S.mark === 'ph' ? '12 × 5 = 60' : '90 − 60 = 30', 725, 275, COL.yellow, 32, 'center', true);
      } else label(c, tr('選一種邊點亮它', 'Pick an edge type'), 725, 245, COL.teal, 26);
      label(c, tr('手指拖曳可以轉動', 'Drag to rotate'), 725, 370, COL.dim, 22);
      $('out3').textContent = n ? tr('點亮了 ' + n + ' 條邊', n + ' edges lit') : '';
      press('c60-ph', S.mark === 'ph'); press('c60-hh', S.mark === 'hh'); press('c60-pent', S.pent);
    }
    cv.style.touchAction = 'none';
    cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!drag) return;
      S.ry += (e.clientX - drag[0]) * 0.008; S.rx += (e.clientY - drag[1]) * 0.008;
      drag = [e.clientX, e.clientY]; paint();
    });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
    $('c60-ph').onclick = () => { S.mark = S.mark === 'ph' ? null : 'ph'; paint(); };
    $('c60-hh').onclick = () => { S.mark = S.mark === 'hh' ? null : 'hh'; paint(); };
    $('c60-pent').onclick = () => { S.pent = !S.pent; paint(); };
    resets.push(() => { Object.assign(S, {rx: 0.35, ry: 0.5, mark: null, pent: true}); paint(); });
    document.addEventListener('langchange', paint);
    paint();
  })();

  /* ── 固體鑑定台 ── */
  (() => {
    const c = $('lab5').getContext('2d');
    const JARS = [
      {mp: 734, solid: false, sol: true, water: true, type: 'ionic', zh: '溴化鉀 KBr', en: 'potassium bromide, KBr'},
      {mp: 186, solid: false, sol: true, water: false, type: 'mol', zh: '蔗糖', en: 'sucrose'},
      {mp: 1710, solid: false, sol: false, water: false, type: 'net', zh: '二氧化矽 SiO₂', en: 'silicon dioxide, SiO₂'},
      {mp: 420, solid: true, sol: false, water: false, type: 'metal', zh: '鋅 Zn', en: 'zinc, Zn'}
    ];
    const NAME = [['甲', 'A'], ['乙', 'B'], ['丙', 'C'], ['丁', 'D']];
    const S = {jar: 0, done: JARS.map(() => ({})), last: null, guess: JARS.map(() => null)};
    function bulb(x, y, on) {
      if (on) glow(c, x, y, 62, COL.yellow, 0.75);
      c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2);
      c.fillStyle = on ? COL.yellow : '#23403a'; c.fill();
      c.lineWidth = 3; c.strokeStyle = COL.white; c.stroke();
      c.fillStyle = COL.dim; c.fillRect(x - 12, y + 24, 24, 14);
    }
    function wire(pts) {
      c.strokeStyle = COL.dim; c.lineWidth = 4; c.beginPath();
      pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    }
    function crystals(x, y, n) {
      for (let i = 0; i < n; i++) ball(c, x + (i % 5) * 20 - 40 + (Math.floor(i / 5) % 2) * 9, y - Math.floor(i / 5) * 17, 10, COL.white);
    }
    function paint() {
      const J = JARS[S.jar], D = S.done[S.jar];
      clear(c);
      label(c, tr(NAME[S.jar][0] + ' 瓶', 'Jar ' + NAME[S.jar][1]), 270, 38, COL.teal, 28);
      if (S.last === 'water') {
        c.fillStyle = rgba(COL.teal, 0.22); c.fillRect(162, 210, 216, 150);
        c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.moveTo(160, 170); c.lineTo(160, 362); c.lineTo(380, 362); c.lineTo(380, 170); c.stroke();
        if (!J.sol) crystals(270, 345, 12);
        else for (let i = 0; i < 16; i++) ball(c, 180 + (i % 4) * 58 + (i % 3) * 6, 232 + Math.floor(i / 4) * 34, 8, J.type === 'ionic' ? (i % 2 ? COL.coral : COL.teal) : COL.white);
        c.fillStyle = COL.dim; c.fillRect(196, 185, 14, 130); c.fillRect(330, 185, 14, 130);
        wire([[203, 185], [203, 100], [246, 100]]); wire([[294, 100], [337, 100], [337, 185]]);
        bulb(270, 100, J.water);
      } else if (S.last === 'solid') {
        crystals(270, 300, 20);
        wire([[220, 280], [150, 280], [150, 120], [246, 120]]); wire([[294, 120], [390, 120], [390, 280], [320, 280]]);
        bulb(270, 120, J.solid);
      } else {
        if (S.last === 'mp') { glow(c, 270, 330, 80, COL.coral, 0.6); pill(c, J.mp + ' °C', 270, 130, COL.coral, 34, 'center', true); }
        crystals(270, 300, 20);
        c.fillStyle = COL.dim; rr(c, 180, 322, 180, 16, 6); c.fill();
      }
      const rows = [
        [tr('熔點', 'Melting point'), D.mp ? J.mp + ' °C' : '？'],
        [tr('固體導電', 'Solid conducts'), D.solid ? (J.solid ? tr('會亮', 'yes') : tr('不亮', 'no')) : '？'],
        [tr('溶解與導電', 'In water'), D.water ? (!J.sol ? tr('不溶', 'insoluble') : J.water ? tr('溶，燈亮', 'dissolves, lit') : tr('溶，燈不亮', 'dissolves, dark')) : '？']
      ];
      rows.forEach((r, i) => {
        const y = 80 + i * 70;
        c.fillStyle = 'rgba(77,210,255,0.08)'; rr(c, 500, y - 28, 420, 56, 10); c.fill();
        label(c, r[0], 520, y, COL.dim, 24, 'left');
        label(c, r[1], 900, y, r[1] === '？' ? COL.dim : COL.yellow, 26, 'right');
      });
      const g = S.guess[S.jar], all = D.mp && D.solid && D.water;
      let msg = all ? tr('三項都測完了，下面選一類', 'All tested: choose a type below') : tr('三種測試都做完再判斷', 'Run all three tests first');
      let col = COL.teal;
      if (g && all) {
        if (g === J.type) { msg = tr('答對了！它是' + J.zh, 'Correct! It is ' + J.en); col = COL.green; }
        else { msg = tr('再想想：比一比熔點和導電', 'Not yet: compare the results'); col = COL.coral; }
      }
      $('out5').textContent = msg;
      $('out5').style.color = col;
      JARS.forEach((_, i) => press('jar-' + i, i === S.jar));
      ['mp', 'solid', 'water'].forEach(k => press('test-' + k, S.last === k));
      ['ionic', 'mol', 'net', 'metal'].forEach(k => { press('guess-' + k, g === k); $('guess-' + k).disabled = !all; });
    }
    JARS.forEach((_, i) => { $('jar-' + i).onclick = () => { S.jar = i; S.last = null; paint(); }; });
    ['mp', 'solid', 'water'].forEach(k => { $('test-' + k).onclick = () => { S.last = k; S.done[S.jar][k] = true; paint(); }; });
    ['ionic', 'mol', 'net', 'metal'].forEach(k => { $('guess-' + k).onclick = () => { S.guess[S.jar] = k; paint(); }; });
    resets.push(() => { S.jar = 0; S.last = null; S.done = JARS.map(() => ({})); S.guess = JARS.map(() => null); paint(); });
    document.addEventListener('langchange', paint);
    paint();
  })();
})();
