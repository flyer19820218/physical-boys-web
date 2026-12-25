/* 化13 有機化合物與聚合物：動手做（拼碳骨架、逐點數氫、串單體、苯環取代位置）。 */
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
  /* ── lab1：拼碳骨架 ── */
  (() => {
    const G = 84, CX = 330, CY = 250;
    const pos = ([i, j]) => [CX + i * G, CY + j * G];
    const key = p => p.join(',');
    const near = ([i, j]) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
    /* 樹的標準碼：以每個點為根取字典序最小者 */
    const canon = adj => { const go = (u, p) => '(' + adj[u].filter(v => v !== p).map(v => go(v, u)).sort().join('') + ')'; return adj.map((_, i) => go(i, -1)).sort()[0]; };
    const tree = edges => { const adj = [[]]; edges.forEach(([a, b]) => { while (adj.length <= Math.max(a, b)) adj.push([]); adj[a].push(b); adj[b].push(a); }); return canon(adj); };
    const ISO = {
      4: [[[[0,1],[1,2],[2,3]], '正丁烷', 'butane'], [[[0,1],[0,2],[0,3]], '2-甲基丙烷', '2-methylpropane']],
      5: [[[[0,1],[1,2],[2,3],[3,4]], '正戊烷', 'pentane'], [[[0,1],[1,2],[2,3],[1,4]], '2-甲基丁烷', '2-methylbutane'], [[[0,1],[0,2],[0,3],[0,4]], '2,2-二甲基丙烷', '2,2-dimethylpropane']],
      6: [[[[0,1],[1,2],[2,3],[3,4],[4,5]], '正己烷', 'hexane'], [[[0,1],[1,2],[2,3],[3,4],[1,5]], '2-甲基戊烷', '2-methylpentane'], [[[0,1],[1,2],[2,3],[3,4],[2,5]], '3-甲基戊烷', '3-methylpentane'],
          [[[0,1],[1,2],[2,3],[1,4],[2,5]], '2,3-二甲基丁烷', '2,3-dimethylbutane'], [[[0,1],[1,2],[2,3],[1,4],[1,5]], '2,2-二甲基丁烷', '2,2-dimethylbutane']]
    };
    let N = 4, cells = [[0, 0]], par = [], msg = ['點虛線圓點接上下一個碳。', 'Tap a dashed dot to add a carbon.'];
    const found = {4: [], 5: [], 6: []};
    const deg = i => par.reduce((s, [a, b]) => s + (a === i || b === i), 0);
    const slots = () => {
      if (cells.length >= N) return [];
      const used = new Set(cells.map(key)), m = new Map();
      cells.forEach((p, i) => { if (deg(i) < 4) near(p).forEach(q => { const [x, y] = pos(q); if (!used.has(key(q)) && x > 40 && x < 620 && y > 60 && y < 450 && !m.has(key(q))) m.set(key(q), {q, i}); }); });
      return [...m.values()];
    };
    const reset = () => { cells = [[0, 0]]; par = []; };
    lab(1, {
      draw(c) {
        txt(c, T(`用 ${N} 個碳拼烷類骨架（H 省略）`, `Build a C${N} alkane skeleton (H hidden)`), 320, 28, 24, '#4dd2ff', 'center', 600);
        slots().forEach(s => { const [x, y] = pos(s.q), [a, b] = pos(cells[s.i]); line(c, a, b, x, y, '#3b6e52', 2); dot(c, x, y, 17, null, '#ffe066', true); });
        par.forEach(([a, b]) => line(c, ...pos(cells[a]), ...pos(cells[b]), '#d9e2dd', 8));
        cells.forEach(p => { const [x, y] = pos(p); dot(c, x, y, 23, '#5a6b66', '#d9e2dd'); txt(c, 'C', x, y, 24); });
        line(c, 648, 20, 648, 480, '#3b6e52', 2);
        txt(c, T(`已收藏 ${found[N].length} / ${ISO[N].length}`, `Collected ${found[N].length} / ${ISO[N].length}`), 800, 40, 26, '#ffe066');
        found[N].forEach((k, i) => txt(c, T(ISO[N][k][1], ISO[N][k][2]), 800, 100 + i * 56, 24, '#33cc99', 'center', 290));
        txt(c, `${cells.length} / ${N} C`, 320, 478, 24, '#a3b8b0');
      },
      tap(x, y) {
        const s = slots().find(s => { const [a, b] = pos(s.q); return Math.hypot(a - x, b - y) < 34; });
        if (s) { par.push([s.i, cells.length]); cells.push(s.q); msg = cells.length === N ? ['拼好了，按「收藏」。', 'Done. Press Collect.'] : ['繼續接。', 'Keep going.']; }
      },
      out: () => msg,
      buttons: () => [
        ...[4, 5, 6].map(n => ({zh: `${n} 個碳`, en: `${n} carbons`, pressed: N === n, on: () => { N = n; reset(); msg = ['點虛線圓點接上下一個碳。', 'Tap a dashed dot to add a carbon.']; }})),
        {zh: '↶ 退一步', en: '↶ Undo', off: cells.length < 2, on: () => { cells.pop(); par.pop(); msg = ['退掉一個碳。', 'Removed one carbon.']; }},
        {zh: '清空', en: 'Clear', on: () => { reset(); msg = ['重新開始。', 'Start again.']; }},
        {zh: '收藏', en: 'Collect', off: cells.length < N, on: () => {
          const code = tree(par), k = ISO[N].findIndex(q => tree(q[0]) === code), name = ISO[N][k];
          if (found[N].includes(k)) msg = [`重複了！這個轉個方向就是 ${name[1]}。`, `Duplicate: turned around, this is ${name[2]}.`];
          else { found[N].push(k); msg = found[N].length === ISO[N].length ? [`${name[1]}。全部 ${ISO[N].length} 種都找到了！`, `${name[2]}. All ${ISO[N].length} found!`] : [`新的異構物：${name[1]}`, `New isomer: ${name[2]}`]; }
          reset();
        }}
      ]
    });
  })();

  /* ── lab2：逐點數氫 ── */
  (() => {
    const R = 80, hexa = (cx, cy) => [...Array(6).keys()].map(i => [cx + R * Math.sin(i * Math.PI / 3), cy - R * Math.cos(i * Math.PI / 3)]);
    const zig = (n, x0, y0, dx = 90) => [...Array(n).keys()].map(i => [x0 + i * dx, y0 + (i % 2 ? -48 : 48)]);
    const MOL = [
      {zh: '2-甲基丁烷', en: '2-methylbutane', p: [...zig(4, 340, 240), [430, 84]], e: ['C','C','C','C','C'], b: [[0,1],[1,2],[2,3],[1,4]]},
      {zh: '2-丁醇', en: 'butan-2-ol', p: [...zig(4, 340, 260), [430, 104]], e: ['C','C','C','C','O'], b: [[0,1],[1,2],[2,3],[1,4]]},
      {zh: '環己烯', en: 'cyclohexene', p: hexa(480, 230), e: Array(6).fill('C'), b: [[0,1],[1,2,2],[2,3],[3,4],[4,5],[5,0]]},
      {zh: '甲苯', en: 'toluene', p: [...hexa(440, 270), [440, 100]], e: Array(7).fill('C'), b: [[0,1,2],[1,2],[2,3,2],[3,4],[4,5,2],[5,0],[0,6]]},
      {zh: '乙酸', en: 'acetic acid', p: [[380, 290], [480, 230], [480, 110], [580, 290]], e: ['C','C','O','O'], b: [[0,1],[1,2,2],[1,3]]}
    ];
    let m = 0, seen = new Set(), last = -1;
    const nH = (M, i) => (M.e[i] === 'O' ? 2 : 4) - M.b.reduce((s, q) => s + (q[0] === i || q[1] === i ? (q[2] || 1) : 0), 0);
    const info = M => { const C = M.e.filter(e => e === 'C').length, O = M.e.length - C, H = M.e.reduce((s, _, i) => s + nH(M, i), 0); return {C, H, O, f: 'C' + C + 'H' + H + (O ? 'O' + (O > 1 ? O : '') : ''), d: (2 * C + 2 - H) / 2}; };
    const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
    const todo = M => M.e.map((e, i) => i).filter(i => M.e[i] === 'C');
    lab(2, {
      draw(c) {
        const M = MOL[m], I = info(M), done = todo(M).every(i => seen.has(i));
        txt(c, T(M.zh, M.en), 40, 36, 28, '#4dd2ff', 'left', 280);
        M.b.forEach(([a, b, o]) => {
          const [x, y] = M.p[a], [X, Y] = M.p[b]; line(c, x, y, X, Y, '#f6f3ea', 6);
          if (o === 2) { const L = Math.hypot(X - x, Y - y), dx = -(Y - y) / L * 13, dy = (X - x) / L * 13; line(c, x + dx + (X - x) * .12, y + dy + (Y - y) * .12, X + dx - (X - x) * .12, Y + dy - (Y - y) * .12, '#f6f3ea', 5); }
        });
        M.p.forEach(([x, y], i) => {
          if (M.e[i] === 'O') { const h = nH(M, i); dot(c, x, y, 27, '#0d201a'); txt(c, h ? 'OH' : 'O', x, y, 32, '#ff8040'); return; }
          dot(c, x, y, seen.has(i) ? 12 : 17, seen.has(i) ? '#33cc99' : null, seen.has(i) ? '#33cc99' : '#ffe066', !seen.has(i));
          if (seen.has(i)) { const cx = M.p.reduce((s, p) => s + p[0], 0) / M.p.length, cy = M.p.reduce((s, p) => s + p[1], 0) / M.p.length, d = Math.hypot(x - cx, y - cy) || 1, h = nH(M, i);
            txt(c, sub('C' + (h ? 'H' + (h > 1 ? h : '') : '')), x + (x - cx) / d * 46, y + (y - cy) / d * 40 + (Math.abs(x - cx) < 8 && y > cy ? 6 : 0), 26, '#33cc99'); }
        });
        txt(c, done ? T(`分子式 ${sub(I.f)}　不飽和度 ${I.d}`, `Formula ${sub(I.f)}, unsaturation ${I.d}`) : T(`已點 ${todo(M).filter(i => seen.has(i)).length} / ${todo(M).length} 個碳`, `${todo(M).filter(i => seen.has(i)).length} / ${todo(M).length} carbons tapped`), 480, 465, 30, done ? '#ffe066' : '#a3b8b0');
      },
      tap(x, y) { const M = MOL[m]; todo(M).forEach(i => { if (Math.hypot(M.p[i][0] - x, M.p[i][1] - y) < 36) { seen.add(i); last = i; } }); },
      out: () => {
        const M = MOL[m]; if (last < 0) return ['點一個端點或轉折點。', 'Tap an end or a corner.'];
        const h = nH(M, last), bonds = 4 - h;
        return [`這個碳已有 ${bonds} 條鍵，要補 ${h} 個 H。`, `This carbon has ${bonds} bonds, so add ${h} H.`];
      },
      buttons: () => MOL.map((M, i) => ({zh: M.zh, en: M.en, pressed: m === i, on: () => { m = i; seen = new Set(); last = -1; }}))
    });
  })();

  /* ── lab4：串單體 ── */
  (() => {
    const MON = [
      {zh: '葡萄糖', en: 'Glucose', M: 180, w: 1, col: '#ffe066', tag: 'Glc'},
      {zh: '甘胺酸', en: 'Glycine', M: 75, w: 1, col: '#4dd2ff', tag: 'Gly'},
      {zh: '丙胺酸', en: 'Alanine', M: 89, w: 1, col: '#f472b6', tag: 'Ala'},
      {zh: '乙烯', en: 'Ethene', M: 28, w: 0, col: '#33cc99', tag: 'C₂H₄'}
    ];
    let k = 0, n = 2, show = false;
    const mass = () => MON[k].M * n - 18 * MON[k].w * (n - 1);
    lab(4, {
      draw(c) {
        const m = MON[k], gap = 150, x0 = 480 - (n - 1) * gap / 2;
        txt(c, T(`${m.zh}（分子量 ${m.M}）串 ${n} 個`, `${n} × ${m.en} (M = ${m.M})`), 480, 34, 28, '#4dd2ff');
        for (let i = 0; i < n; i++) {
          const x = x0 + i * gap, y = 180;
          if (i) line(c, x - gap + 50, y, x - 50, y, '#f6f3ea', 8);
          c.save(); c.beginPath();
          for (let j = 0; j < 6; j++) c.lineTo(x + 52 * Math.cos(j * Math.PI / 3), y + 52 * Math.sin(j * Math.PI / 3));
          c.closePath(); c.fillStyle = '#17332a'; c.fill(); c.strokeStyle = m.col; c.lineWidth = 4; c.stroke(); c.restore();
          txt(c, m.tag, x, y, 24, m.col);
          if (i && m.w) { const wx = x - gap / 2; line(c, wx, y + 14, wx, 262, '#3b6e52', 2); dot(c, wx, 290, 30, 'rgba(77,210,255,.22)', '#4dd2ff'); txt(c, 'H₂O', wx, 290, 22); }
        }
        txt(c, m.w ? T(`脫去 ${n - 1} 個水`, `${n - 1} water released`) : T('加成聚合：沒有東西掉出來', 'Addition: nothing is released'), 480, 355, 28, '#f6f3ea');
        txt(c, show ? (m.w ? `${m.M} × ${n} − 18 × ${n - 1} = ${mass()}` : `${m.M} × ${n} = ${mass()}`) : T('分子量 ＝ ？（先猜猜看）', 'Molar mass = ? (guess first)'), 480, 420, 34, '#ffe066');
      },
      out: () => show ? [`產物分子量 ${mass()}`, `Product molar mass ${mass()}`] : ['先算一算，再按「看分子量」。', 'Work it out, then press Show.'],
      buttons: () => [
        ...MON.map((m, i) => ({zh: m.zh, en: m.en, pressed: k === i, on: () => { k = i; n = 2; show = false; }})),
        {zh: '＋串一個', en: '+ Add one', off: n >= 6, on: () => { n++; show = false; }},
        {zh: '－拿掉一個', en: '− Remove', off: n <= 2, on: () => { n--; show = false; }},
        {zh: '看分子量', en: 'Show mass', on: () => { show = true; }}
      ]
    });
  })();

  /* ── lab5：苯環上的兩個取代基 ── */
  (() => {
    const CX = 300, CY = 240, R = 110;
    const pt = (i, r) => [CX + r * Math.sin(i * Math.PI / 3), CY - r * Math.cos(i * Math.PI / 3)];
    const NAME = [['鄰', 'ortho'], ['間', 'meta'], ['對', 'para']];
    let sel = [], msg = ['點兩個位置放上 CH₃。', 'Tap two positions to add CH₃ groups.'];
    const found = new Set();
    const kind = () => { const d = Math.abs(sel[0] - sel[1]); return Math.min(d, 6 - d) - 1; };
    let judged = false;
    lab(5, {
      draw(c) {
        for (let i = 0; i < 6; i++) { line(c, ...pt(i, R), ...pt(i + 1, R), '#f6f3ea', 6); }
        c.save(); c.beginPath(); c.arc(CX, CY, R * 0.58, 0, Math.PI * 2); c.strokeStyle = '#f6f3ea'; c.lineWidth = 4; c.stroke(); c.restore();
        for (let i = 0; i < 6; i++) {
          if (sel.includes(i)) { line(c, ...pt(i, R), ...pt(i, R + 46), '#ffe066', 6); const [x, y] = pt(i, R + 78); txt(c, 'CH₃', x, y, 30, '#ffe066'); }
          else { const [x, y] = pt(i, R); dot(c, x, y, 16, '#0d201a', '#4dd2ff', true); }
        }
        line(c, 610, 30, 610, 430, '#3b6e52', 2);
        txt(c, T(`二甲苯：已找到 ${found.size} / 3`, `Xylenes found: ${found.size} / 3`), 785, 60, 26, '#4dd2ff', 'center', 320);
        NAME.forEach((n, i) => txt(c, found.has(i) ? T(`${n[0]}-二甲苯 ✓`, `${n[1]}-xylene ✓`) : '？', 785, 140 + i * 70, 28, found.has(i) ? '#33cc99' : '#a3b8b0', 'center', 320));
      },
      tap(x, y) {
        for (let i = 0; i < 6; i++) {
          const [a, b] = pt(i, R), [p, q] = pt(i, R + 78);
          if (Math.hypot(a - x, b - y) < 38 || (sel.includes(i) && Math.hypot(p - x, q - y) < 40)) {
            if (sel.includes(i)) sel = sel.filter(v => v !== i); else { if (sel.length === 2) sel = []; sel.push(i); }
            judged = false;
            msg = sel.length === 2 ? ['這是哪一種？按下面的鈕判斷。', 'Which is it? Choose below.'] : ['再點一個位置。', 'Tap one more position.'];
            return;
          }
        }
      },
      out: () => msg,
      buttons: () => [
        ...NAME.map((n, i) => ({zh: n[0] + '位', en: n[1], off: sel.length < 2 || judged, on: () => {
          const k = kind();
          if (i !== k) { msg = ['再看一次：兩個碳相隔幾個位置？', 'Look again: how far apart are the two carbons?']; return; }
          judged = true;
          msg = found.has(k) ? [`對，是${n[0]}位；但和收藏過的重複，轉一轉就一樣。`, `Right, ${n[1]}; but you already have it, just rotated.`] : [`對！${n[0]}-二甲苯。`, `Correct: ${n[1]}-xylene.`];
          found.add(k);
        }})),
        {zh: '清除', en: 'Clear', on: () => { sel = []; judged = false; msg = ['點兩個位置放上 CH₃。', 'Tap two positions to add CH₃ groups.']; }}
      ]
    });
  })();
})();
