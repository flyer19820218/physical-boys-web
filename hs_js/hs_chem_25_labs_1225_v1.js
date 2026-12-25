/* 化14 物質性質、反應與鑑定：動手做（鹵素置換、無名白粉鑑定台、化學骨牌）。 */
(() => {
  'use strict';
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const T = (zh, en) => (lang() === 'en' ? en : zh);
  const FONT = s => `700 ${s}px "Noto Sans TC","JetBrains Mono",sans-serif`;
  const txt = (c, s, x, y, size = 24, col = '#f6f3ea', align = 'center', max = 900) => {
    c.save(); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col;
    do { c.font = FONT(size); if (c.measureText(s).width <= max || size <= 22) break; size--; } while (size >= 22);
    c.fillText(s, x, y, max); c.restore();
  };
  const line = (c, x, y, X, Y, col = '#a3b8b0', w = 4) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.restore(); };
  const dot = (c, x, y, r, fill, stroke, dash) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; if (dash) c.setLineDash([5, 5]); c.stroke(); } c.restore(); };
  const clear = c => { c.fillStyle = '#0d201a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); };
  /* 一座動手做：buttons() 回傳 [{zh,en,on,pressed,off}]；draw(c) 畫面；out() 回傳 [zh,en]；tap(x,y) 點畫布 */
  function lab(n, o) {
    const cv = document.getElementById('lab' + n); if (!cv) return;
    const c = cv.getContext('2d'), out = document.getElementById('out' + n), ctl = document.getElementById('ctl' + n);
    function paint() {
      clear(c); o.draw(c);
      const m = o.out(); out.textContent = T(m[0], m[1]);
      const list = o.buttons();
      while (ctl.children.length < list.length) { const b = document.createElement('button'); b.type = 'button'; ctl.appendChild(b); }
      while (ctl.children.length > list.length) ctl.lastChild.remove();
      list.forEach((q, i) => {
        const b = ctl.children[i];
        b.dataset.zh = q.zh; b.dataset.en = q.en; b.textContent = T(q.zh, q.en); b.disabled = !!q.off;
        if (q.pressed != null) b.setAttribute('aria-pressed', String(q.pressed)); else b.removeAttribute('aria-pressed');
        b.onclick = () => { q.on(); paint(); };
      });
    }
    cv.addEventListener('click', e => {
      if (!o.tap) return;
      const r = cv.getBoundingClientRect();
      o.tap((e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height); paint();
    });
    ['langchange', 'motiontab'].forEach(ev => document.addEventListener(ev, paint));
    if (document.fonts) document.fonts.ready.then(paint);
    paint();
  }
  const tube = (c, x, y, h, liq, top) => {          /* 試管：(x,y) 管口中心 */
    const r = 48;
    c.save();
    const path = () => { c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, y + h - r); c.arc(x, y + h - r, r, Math.PI, 0, true); c.lineTo(x + r, y); };
    path(); c.save(); c.clip();
    if (liq) { c.fillStyle = liq; c.fillRect(x - r, y + h * 0.5, 2 * r, h); }
    if (top) { c.fillStyle = top; c.fillRect(x - r, y + h * 0.28, 2 * r, h * 0.22); }
    c.restore(); path(); c.strokeStyle = '#d9e2dd'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(x, y, r, 10, 0, 0, Math.PI * 2); c.stroke(); c.restore();
  };

  /* ── lab1：鹵素置換 ── */
  (() => {
    const X = ['Cl', 'Br', 'I'], SALT = ['KCl', 'KBr', 'KI'];
    const HEX = {Cl: 'rgba(190,220,80,.45)', Br: 'rgba(240,110,30,.85)', I: 'rgba(170,80,220,.85)'};
    let a = 0, b = 1, pick = null, right = 0, total = 0, done = new Set();
    const react = () => a < b;
    lab(1, {
      draw(c) {
        txt(c, T(`${X[a]}₂ ＋ ${SALT[b]} 溶液，加正己烷振盪`, `${X[a]}₂ + ${SALT[b]}(aq), shaken with hexane`), 480, 36, 28, '#4dd2ff');
        const shown = pick !== null, top = shown ? HEX[react() ? X[b] : X[a]] : 'rgba(220,235,240,.16)';
        tube(c, 330, 90, 320, 'rgba(150,200,235,.22)', top);
        txt(c, T('正己烷層', 'hexane'), 210, 210, 24, '#a3b8b0', 'right'); txt(c, T('水層', 'water'), 210, 300, 24, '#a3b8b0', 'right');
        line(c, 220, 210, 278, 210, '#3b6e52', 2); line(c, 220, 300, 278, 300, '#3b6e52', 2);
        if (shown) {
          txt(c, react() ? T('會反應', 'Reaction') : T('不反應', 'No reaction'), 660, 150, 34, react() ? '#ffe066' : '#a3b8b0');
          txt(c, react() ? `${X[a]}₂ + 2${X[b]}⁻ → 2${X[a]}⁻ + ${X[b]}₂` : T(`上層仍是 ${X[a]}₂ 的顏色`, `the colour is still ${X[a]}₂`), 660, 220, 28, '#f6f3ea', 'center', 520);
          txt(c, T('氧化力：Cl₂ ＞ Br₂ ＞ I₂', 'Oxidising: Cl₂ > Br₂ > I₂'), 660, 300, 26, '#33cc99', 'center', 520);
        } else txt(c, T('上層會是什麼顏色？', 'What colour will the top be?'), 660, 220, 30, '#ffe066', 'center', 520);
        txt(c, T(`預測正確 ${right} / ${total}`, `Correct ${right} / ${total}`), 480, 450, 24, '#a3b8b0');
      },
      out: () => pick === null ? ['先預測：會不會反應？', 'Predict: will it react?'] : pick === react() ? ['預測正確！', 'Correct!'] : ['和你想的不一樣，比一比氧化力。', 'Not as predicted; compare oxidising strength.'],
      buttons: () => {
        const set = (i, j) => () => { a = i; b = j; pick = null; };
        const guess = v => () => { pick = v; const k = a + '-' + b; if (!done.has(k)) { done.add(k); total++; if (v === react()) right++; } };
        return [
          ...X.map((x, i) => ({zh: x + '₂', en: x + '₂', pressed: a === i, on: set(i, b)})),
          ...SALT.map((s, j) => ({zh: s, en: s, pressed: b === j, on: set(a, j)})),
          {zh: '會反應', en: 'Reacts', off: pick !== null, on: guess(true)},
          {zh: '不反應', en: 'No reaction', off: pick !== null, on: guess(false)}
        ];
      }
    });
  })();

  /* ── lab3：無名白粉鑑定台 ── */
  (() => {
    const TEST = [['加水', 'Water'], ['加稀鹽酸', 'Dilute HCl'], ['加 AgNO₃', 'AgNO₃'], ['加 BaCl₂', 'BaCl₂'], ['焰色', 'Flame']];
    const none = ['無明顯變化', 'no visible change'], dry = ['不溶於水，沒有溶液可測', 'insoluble: no solution to test'];
    const white = {p: '#eef2ee'}, flame = col => ({f: col});
    const R = (zh, en, look) => ({zh, en, look: look || {}});
    const S = [
      {n: 'NaCl', r: [R('溶解', 'dissolves'), R(...none), R('白色沉澱', 'white precipitate', white), R(...none), R('黃色火焰', 'yellow flame', flame('#ffd23c'))]},
      {n: 'KCl', r: [R('溶解', 'dissolves'), R(...none), R('白色沉澱', 'white precipitate', white), R(...none), R('紫色火焰', 'violet flame', flame('#b685ff'))]},
      {n: 'Na₂CO₃', r: [R('溶解', 'dissolves'), R('冒出氣泡', 'fizzes', {b: 1}), R('淡黃白色沉澱', 'pale precipitate', {p: '#e8e2b8'}), R('白色沉澱（可溶於酸）', 'white precipitate (dissolves in acid)', white), R('黃色火焰', 'yellow flame', flame('#ffd23c'))]},
      {n: 'CaCO₃', r: [R('不溶', 'does not dissolve', {s: 1}), R('冒出氣泡、固體消失', 'fizzes and dissolves', {b: 1}), R(...dry, {s: 1}), R(...dry, {s: 1}), R('磚紅色火焰', 'brick-red flame', flame('#e8633a'))]},
      {n: 'K₂SO₄', r: [R('溶解', 'dissolves'), R(...none), R(...none), R('白色沉澱（不溶於酸）', 'white precipitate (acid-insoluble)', white), R('紫色火焰', 'violet flame', flame('#b685ff'))]},
      {n: 'BaSO₄', r: [R('不溶', 'does not dissolve', {s: 1}), R('不溶、無氣泡', 'no fizz, stays solid', {s: 1}), R(...dry, {s: 1}), R(...dry, {s: 1}), R('淡黃綠色火焰', 'faint yellow-green flame', flame('#b8dd6a'))]}
    ];
    let k = 2, used = [], last = -1, guessed = -1, round = 0;
    lab(3, {
      draw(c) {
        txt(c, T(`第 ${round + 1} 瓶白色粉末`, `Mystery bottle ${round + 1}`), 200, 36, 28, '#4dd2ff');
        const look = last < 0 ? {s: 1} : S[k].r[last].look;
        if (look.f) {
          c.save(); c.fillStyle = look.f; c.beginPath(); c.moveTo(200, 90); c.bezierCurveTo(285, 210, 260, 300, 200, 300); c.bezierCurveTo(140, 300, 115, 210, 200, 90); c.fill(); c.restore();
          c.fillStyle = '#5a6b66'; c.fillRect(180, 300, 40, 120); c.fillRect(140, 420, 120, 16);
        } else {
          tube(c, 200, 90, 320, 'rgba(150,200,235,.28)');
          if (look.s || look.p) { c.fillStyle = look.p || '#e9ede9'; c.beginPath(); c.ellipse(200, 385, 40, 22, 0, 0, Math.PI * 2); c.fill(); }
          if (look.b) for (let i = 0; i < 16; i++) dot(c, 170 + (i * 37) % 62, 260 + (i * 53) % 130, 5 + i % 3, null, '#f6f3ea');
        }
        line(c, 390, 20, 390, 480, '#3b6e52', 2);
        txt(c, T('試驗紀錄', 'Test record'), 670, 40, 28, '#ffe066');
        used.forEach((t, i) => { const r = S[k].r[t]; txt(c, T(`${TEST[t][0]}：${r.zh}`, `${TEST[t][1]}: ${r.en}`), 410, 96 + i * 52, 24, i === used.length - 1 ? '#f6f3ea' : '#a3b8b0', 'left', 535); });
        if (guessed >= 0) txt(c, guessed === k ? T(`答對了，是 ${S[k].n}！用了 ${used.length} 個試驗`, `It is ${S[k].n}! ${used.length} tests used`) : T(`不是 ${S[guessed].n}，再看看紀錄`, `Not ${S[guessed].n}; check the record`), 670, 420, 28, guessed === k ? '#33cc99' : '#ff8040', 'center', 540);
      },
      out: () => last < 0 ? ['可能是 NaCl、KCl、Na₂CO₃、CaCO₃、K₂SO₄、BaSO₄ 其中一種。', 'It is one of NaCl, KCl, Na₂CO₃, CaCO₃, K₂SO₄ or BaSO₄.'] : [`${TEST[last][0]}：${S[k].r[last].zh}`, `${TEST[last][1]}: ${S[k].r[last].en}`],
      buttons: () => [
        ...TEST.map((t, i) => ({zh: t[0], en: t[1], pressed: last === i, on: () => { last = i; if (!used.includes(i)) used.push(i); }})),
        ...S.map((s, i) => ({zh: '是 ' + s.n, en: s.n + '?', off: !used.length || guessed === k, on: () => { guessed = i; }})),
        {zh: '換一瓶', en: 'Next bottle', on: () => { round++; k = [2, 4, 1, 3, 0, 5][round % 6]; used = []; last = -1; guessed = -1; }}
      ]
    });
  })();

  /* ── lab5：化學骨牌 ── */
  (() => {
    const A = [['雙氧水', 'H₂O₂'], ['稀硫酸', 'dil. H₂SO₄']], B = [['二氧化錳', 'MnO₂'], ['鋅粒', 'zinc'], ['銅片', 'copper']];
    const C = [['稀鹽酸', 'dil. HCl'], ['食鹽水', 'NaCl(aq)']], D = [['大理石', 'marble'], ['銅片', 'copper'], ['小蘇打', 'NaHCO₃']];
    const GROUP = [A, B, C, D];
    let sel = [1, 2, 1, 1], at = 0;
    const gas1 = () => (sel[0] === 0 && sel[1] === 0 ? 'O₂' : sel[0] === 1 && sel[1] === 1 ? 'H₂' : null);
    const gas2 = () => (gas1() && sel[2] === 0 && sel[3] !== 1 ? 'CO₂' : null);
    const stage = () => [
      gas1() ? [`A 滴進 B，產生 ${gas1()}`, `A meets B and releases ${gas1()}`, true] : ['A 和 B 幾乎不產生氣體，骨牌停在這裡。', 'A and B give almost no gas. The line stops here.', false],
      [`${gas1()} 的壓力把 C 的${C[sel[2]][0]}壓進 D`, `${gas1()} pushes ${C[sel[2]][1]} from C into D`, true],
      gas2() ? ['D 冒出 CO₂', 'D releases CO₂', true] : ['D 沒有冒出氣體，骨牌停在這裡。', 'No gas in D. The line stops here.', false],
      ['石灰水變混濁，成功！', 'The limewater turns cloudy. Success!', true]
    ];
    const reach = () => (at === 0 ? 0 : at);
    lab(5, {
      draw(c) {
        const s = at ? stage()[at - 1] : null;
        [['A／B', 130], ['C', 350], ['D', 570], ['E', 790]].forEach(([name, x], i) => {
          const lit = i < reach(), bad = lit && !stage()[i][2];
          if (i) line(c, x - 172, 130, x - 48, 130, i < reach() ? '#4dd2ff' : '#3b6e52', 6);
          const liq = i === 3 ? (at === 4 ? 'rgba(235,240,235,.85)' : 'rgba(150,200,235,.28)') : i === 1 ? (at >= 2 ? 'rgba(150,200,235,.1)' : 'rgba(150,200,235,.35)') : i === 2 && at >= 2 ? 'rgba(150,200,235,.35)' : i === 0 && at ? 'rgba(150,200,235,.28)' : null;
          tube(c, x, 110, 210, liq);
          if (i === 0 || i === 2) { c.fillStyle = i === 0 ? (sel[1] === 0 ? '#6b5a50' : sel[1] === 1 ? '#b9c4c4' : '#d9824a') : (sel[3] === 1 ? '#d9824a' : '#e9ede9'); c.beginPath(); c.ellipse(x, 296, 34, 16, 0, 0, Math.PI * 2); c.fill(); }
          if (lit && !bad && (i === 0 || i === 2)) for (let j = 0; j < 12; j++) dot(c, x - 28 + (j * 37) % 58, 180 + (j * 29) % 90, 5, null, '#f6f3ea');
          txt(c, name, x, 78, 28, bad ? '#ff8040' : lit ? '#ffe066' : '#a3b8b0');
          const lab_ = i === 0 ? [A[sel[0]], B[sel[1]]] : i === 1 ? [C[sel[2]]] : i === 2 ? [D[sel[3]]] : [['澄清石灰水', 'limewater']];
          lab_.forEach((q, j) => txt(c, T(q[0], q[1]), x, 354 + j * 34, 24, '#f6f3ea', 'center', 200));
        });
        txt(c, s ? T(s[0], s[1]) : T('選好四樣藥品，按「推倒第一張」', 'Choose four chemicals, then push the first domino'), 480, 448, 28, s ? (s[2] ? '#33cc99' : '#ff8040') : '#ffe066');
      },
      out: () => at ? stage()[at - 1].slice(0, 2) : ['目標：讓 E 的石灰水變混濁。', 'Goal: cloud the limewater in E.'],
      buttons: () => [
        ...GROUP.map((g, i) => ({zh: `${'ABCD'[i]}：${g[sel[i]][0]} ⇄`, en: `${'ABCD'[i]}: ${g[sel[i]][1]} ⇄`, on: () => { sel[i] = (sel[i] + 1) % g.length; at = 0; }})),
        {zh: at ? '推倒下一張' : '推倒第一張', en: at ? 'Next domino' : 'Push', off: at === 4 || (at > 0 && !stage()[at - 1][2]), on: () => { at++; }},
        {zh: '立起來重排', en: 'Reset', off: !at, on: () => { at = 0; }}
      ]
    });
  })();
})();
