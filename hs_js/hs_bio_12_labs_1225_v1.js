/* 生2 DNA 到蛋白質：動手做（猜離心帶、改一個字母、基因開不開）。 */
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
  const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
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
  const rr = (c, x, y, w, h, r, fill, stroke, lw = 2.5, dash) => {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; if (dash) c.setLineDash([8, 7]); c.stroke(); }
    c.restore();
  };

  /* ── lab2：猜離心帶（梅瑟生與史塔爾） ── */
  (() => {
    const HEAVY = '#ff8040', NEW = '#4dd2ff';
    const Y = {h: 350, m: 250, l: 150};
    const NAME = {h: ['重帶 ¹⁵N/¹⁵N', 'heavy ¹⁵N/¹⁵N'], m: ['中帶 ¹⁵N/¹⁴N', 'middle ¹⁵N/¹⁴N'], l: ['輕帶 ¹⁴N/¹⁴N', 'light ¹⁴N/¹⁴N']};
    let gen = 1, marks = new Set(), spun = false, model = 'semi';
    /* 各假說在第 n 代的 [帶的高度, 占比] 與每個分子的兩股（1＝舊、0＝新、0.x＝混合） */
    const bands = (m, n) => {
      const k = 2 ** n;
      if (m === 'semi') return [[Y.m, 2 / k], [Y.l, 1 - 2 / k]].filter(b => b[1] > 0);
      if (m === 'cons') return [[Y.h, 1 / k], [Y.l, 1 - 1 / k]];
      return [[Y.l + (Y.h - Y.l) / k, 1]];
    };
    const mols = (m, n) => [...Array(2 ** n)].map((_, i) =>
      m === 'semi' ? (i === 0 || i === 2 ** n - 1 ? [1, 0] : [0, 0]) : m === 'cons' ? (i === 0 ? [1, 1] : [0, 0]) : [1 / 2 ** n, 1 / 2 ** n]);
    const truth = () => new Set(gen === 1 ? ['m'] : ['m', 'l']);
    const strand = (c, x, y, h, old) => {
      line(c, x, y, x, y + h, NEW, 9);
      if (old >= 1) line(c, x, y, x, y + h, HEAVY, 9);
      else for (let j = 0; j < 4 && old > 0; j++) line(c, x, y + h * j / 4 + 3, x, y + h * j / 4 + 3 + Math.max(0, h * old / 4 - 4), HEAVY, 9);
    };
    lab(2, {
      draw(c) {
        txt(c, T(`第 ${gen} 代的 DNA 離心後，帶在哪裡？`, `Where are the bands for generation ${gen}?`), 250, 32, 26, '#4dd2ff', 'center', 470);
        /* 離心管 */
        c.save(); c.beginPath(); c.moveTo(196, 80); c.lineTo(196, 372); c.arc(250, 372, 54, Math.PI, 0, true); c.lineTo(304, 80);
        c.fillStyle = '#16352c'; c.fill(); c.strokeStyle = '#d9e2dd'; c.lineWidth = 4; c.stroke(); c.restore();
        for (const k of ['l', 'm', 'h']) {
          line(c, 312, Y[k], 330, Y[k], '#a3b8b0', 3);
          txt(c, T(...NAME[k]), 338, Y[k], 22, marks.has(k) ? '#ffe066' : '#a3b8b0', 'left', 200);
          if (marks.has(k)) rr(c, 204, Y[k] - 17, 92, 34, 10, null, '#ffe066', 3, true);
        }
        if (spun) bands(model, gen).forEach(([y, f]) => rr(c, 204, y - 11, 92, 22, 9, rgba(model === 'semi' ? '#f6f3ea' : '#f472b6', 0.3 + 0.7 * f)));
        txt(c, T('上：密度小', 'top: less dense'), 100, 100, 22, '#a3b8b0', 'center', 160);
        txt(c, T('下：密度大', 'bottom: denser'), 100, 420, 22, '#a3b8b0', 'center', 160);
        line(c, 560, 24, 560, 440, '#3b6e52', 2);
        const title = !spun ? T('按「離心」後顯示分子', 'Spin to see the molecules') : model === 'semi' ? T('半保留（實驗結果）', 'Semiconservative (observed)') : model === 'cons' ? T('假說：保留式', 'Idea: conservative') : T('假說：分散式', 'Idea: dispersive');
        txt(c, title, 760, 40, 26, !spun ? '#a3b8b0' : model === 'semi' ? '#33cc99' : '#f472b6', 'center', 370);
        if (spun) mols(model, gen).forEach(([a, b], i) => {
          const n = 2 ** gen, cols = Math.min(n, 4), row = Math.floor(i / cols), x = 760 + (i % cols - (cols - 1) / 2) * 84, y = n > 4 ? 90 + row * 140 : 130;
          strand(c, x - 11, y, 110, a); strand(c, x + 11, y, 110, b);
          for (let j = 1; j < 6; j++) line(c, x - 6, y + j * 18, x + 6, y + j * 18, '#d9e2dd', 3);
        });
        line(c, 610, 400, 650, 400, HEAVY, 9); txt(c, T('舊股 ¹⁵N', 'old ¹⁵N'), 662, 400, 22, '#f6f3ea', 'left', 120);
        line(c, 790, 400, 830, 400, NEW, 9); txt(c, T('新股 ¹⁴N', 'new ¹⁴N'), 842, 400, 22, '#f6f3ea', 'left', 110);
      },
      tap(x, y) {
        if (x < 180 || x > 545) return;
        const k = ['l', 'm', 'h'].find(k => Math.abs(y - Y[k]) < 48);
        if (!k) return;
        marks.has(k) ? marks.delete(k) : marks.add(k); spun = false; model = 'semi';
      },
      out() {
        if (!spun) return ['點離心管的高度做預測（可以選不只一條），再按「離心」。', 'Tap the heights you predict (one or more), then press Spin.'];
        if (model === 'cons') return ['保留式：舊的兩股永遠在一起，第 1 代就該出現重帶和輕帶。實驗沒有看到，排除。', 'Conservative: the two old strands stay together, so generation 1 should show heavy and light bands. It did not.'];
        if (model === 'disp') return gen === 1 ? ['分散式在第 1 代也是一條中帶，分不出來。換第 2 代看看。', 'Dispersive also gives one middle band at generation 1. Try generation 2.'] : ['分散式只會有一條帶，位置越來越高。實驗看到兩條，排除。', 'Dispersive predicts one band that creeps upward. Two were seen, so it is ruled out.'];
        const ok = marks.size === truth().size && [...truth()].every(k => marks.has(k));
        const why = gen === 1 ? ['第 1 代全部是一舊一新，只有中帶。', 'Generation 1 is all half old: one middle band.'] : gen === 2 ? ['第 2 代中帶和輕帶是 1：1。', 'Generation 2: middle and light, 1 : 1.'] : ['第 3 代中帶和輕帶是 1：3。', 'Generation 3: middle and light, 1 : 3.'];
        return [(ok ? '✓ 猜對了！' : '✗ 再看一次。') + why[0], (ok ? '✓ Correct! ' : '✗ Look again. ') + why[1]];
      },
      buttons: () => [
        ...[1, 2, 3].map(n => ({zh: `第 ${n} 代`, en: `Gen ${n}`, pressed: gen === n, on: () => { gen = n; marks = new Set(); spun = false; model = 'semi'; }})),
        {zh: '離心', en: 'Spin', off: !marks.size, on: () => { spun = true; model = 'semi'; }},
        {zh: '保留式會怎樣', en: 'If conservative', off: !spun, pressed: model === 'cons', on: () => { model = model === 'cons' ? 'semi' : 'cons'; }},
        {zh: '分散式會怎樣', en: 'If dispersive', off: !spun, pressed: model === 'disp', on: () => { model = model === 'disp' ? 'semi' : 'disp'; }}
      ]
    });
  })();

  /* ── lab4：改一個字母 ── */
  (() => {
    const ORIGINAL = 'AUGGCUGAGUGGAAAUAA';
    const TABLE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
    const AA = {F: ['苯丙', 'Phe'], L: ['白', 'Leu'], S: ['絲', 'Ser'], Y: ['酪', 'Tyr'], C: ['半胱', 'Cys'], W: ['色', 'Trp'], P: ['脯', 'Pro'], H: ['組', 'His'], Q: ['麩醯', 'Gln'], R: ['精', 'Arg'],
      I: ['異白', 'Ile'], M: ['甲硫', 'Met'], T: ['蘇', 'Thr'], N: ['天醯', 'Asn'], K: ['離', 'Lys'], V: ['纈', 'Val'], A: ['丙', 'Ala'], D: ['天冬', 'Asp'], E: ['麩', 'Glu'], G: ['甘', 'Gly']};
    const COL = {A: '#ff8040', U: '#f472b6', G: '#33cc99', C: '#4dd2ff'};
    const code = s => TABLE[[...s].reduce((n, b) => n * 4 + 'UCAG'.indexOf(b), 0)];
    const translate = s => {
      const list = [];
      if (s.slice(0, 3) !== 'AUG') return {list, stop: false};
      for (let i = 0; i + 3 <= s.length; i += 3) { const a = code(s.slice(i, i + 3)); if (a === '*') return {list, stop: true}; list.push(a); }
      return {list, stop: false};
    };
    let seq = ORIGINAL, sel = null, op = null, pos = -1, early = false;
    const tileW = () => 920 / Math.max(seq.length, 18);
    const change = (kind, b) => {
      const i = sel; if (i === null) return;
      pos = i; op = kind;
      seq = kind === 'sub' ? ORIGINAL.slice(0, i) + b + ORIGINAL.slice(i + 1) : kind === 'del' ? ORIGINAL.slice(0, i) + ORIGINAL.slice(i + 1) : ORIGINAL.slice(0, i + 1) + b + ORIGINAL.slice(i + 1);
      if (verdict().kind === 'nonsense' && kind === 'sub') early = true;
    };
    const verdict = () => {
      if (!op) return {kind: 'none'};
      const a = translate(ORIGINAL), b = translate(seq);
      if (seq === ORIGINAL) return {kind: 'same'};
      if (seq.slice(0, 3) !== 'AUG') return {kind: 'start'};
      if (op !== 'sub') return {kind: 'shift', stop: b.stop, n: b.list.length};
      if (a.list.join('') === b.list.join('') && b.stop) return {kind: 'silent'};
      if (b.stop && b.list.length < a.list.length) return {kind: 'nonsense', n: b.list.length};
      if (!b.stop) return {kind: 'nostop'};
      const i = b.list.findIndex((x, k) => x !== a.list[k]);
      return {kind: 'missense', from: a.list[i], to: b.list[i]};
    };
    const chain = (c, s, y, ref) => {
      const r = translate(s);
      r.list.forEach((a, i) => {
        const x = 130 + i * 112, diff = ref && ref[i] !== a;
        if (i) line(c, x - 62, y, x - 50, y, '#d9e2dd', 7);
        rr(c, x - 50, y - 26, 100, 52, 24, diff ? '#5a4a12' : '#17483a', diff ? '#ffe066' : '#33cc99', 3);
        txt(c, T(AA[a][0] + '胺酸', AA[a][1]), x, y, 22, '#f6f3ea', 'center', 92);
      });
      if (r.stop) txt(c, T('■ 停止', '■ stop'), 130 + r.list.length * 112 - 8, y, 24, '#ff4d4d', 'left', 110);
      else if (r.list.length) txt(c, T('…沒讀到停止', '…no stop yet'), 130 + r.list.length * 112 - 8, y, 22, '#ffe066', 'left', 150);
      else txt(c, T('找不到起始密碼子 AUG', 'no AUG start codon'), 480, y, 24, '#ff4d4d');
    };
    lab(4, {
      draw(c) {
        txt(c, T('原本的蛋白質', 'Original protein'), 40, 34, 24, '#a3b8b0', 'left', 300);
        chain(c, ORIGINAL, 82);
        txt(c, T('mRNA（5′→3′，點一個鹼基）', 'mRNA 5′→3′: tap a base'), 40, 148, 24, '#4dd2ff', 'left', 600);
        txt(c, T(`${early ? '✓' : '○'} 挑戰：換一個字母就提早停止`, `${early ? '✓' : '○'} Challenge: early stop with one swap`), 920, 148, 22, early ? '#33cc99' : '#ffe066', 'right', 340);
        const w = tileW();
        for (let i = 0; i < seq.length; i++) {
          const x = 20 + i * w, hot = (op === 'sub' && i === pos && seq !== ORIGINAL) || (op === 'ins' && i === pos + 1);
          rr(c, x + 2, 178, w - 4, 58, 9, hot ? '#5a4a12' : '#17332a', !op && sel === i ? '#ffe066' : COL[seq[i]], !op && sel === i ? 5 : 2.5);
          txt(c, seq[i], x + w / 2, 207, 28, COL[seq[i]]);
          if (op && sel === i) line(c, x + 6, 242, x + w - 6, 242, '#ffe066', 5);
        }
        for (let i = 0; i + 3 <= seq.length; i += 3) {
          const x = 20 + i * w;
          line(c, x + 6, 256, x + 3 * w - 6, 256, '#a3b8b0', 3); line(c, x + 6, 250, x + 6, 256, '#a3b8b0', 3); line(c, x + 3 * w - 6, 250, x + 3 * w - 6, 256, '#a3b8b0', 3);
          txt(c, String(i / 3 + 1), x + 1.5 * w, 278, 22, '#a3b8b0');
        }
        txt(c, T('改過之後的蛋白質', 'Protein after the change'), 40, 330, 24, '#a3b8b0', 'left', 400);
        chain(c, seq, 388, translate(ORIGINAL).list);
      },
      tap(x, y) {
        if (y < 165 || y > 260) return;
        const i = Math.floor((x - 20) / tileW());
        if (i < 0 || i >= seq.length) return;
        sel = Math.min(i, ORIGINAL.length - 1); seq = ORIGINAL; op = null; pos = -1;
      },
      out() {
        const v = verdict();
        if (v.kind === 'none') return sel === null ? ['先點一個鹼基。', 'Tap a base first.'] : [`選到第 ${sel + 1} 個字母 ${ORIGINAL[sel]}。要換成什麼？`, `Base ${sel + 1} (${ORIGINAL[sel]}) selected. Change it how?`];
        return {
          same: ['換成一樣的字母，等於沒改。', 'Same letter: nothing changed.'],
          start: ['起始密碼子被破壞，轉譯可能無法從這裡開始。', 'The start codon is lost, so translation may not begin here.'],
          silent: ['靜默突變：密碼子變了，胺基酸沒變。', 'Silent: the codon changed but not the amino acid.'],
          missense: v.from && [`錯義突變：${AA[v.from][0]}胺酸變成${AA[v.to][0]}胺酸。`, `Missense: ${AA[v.from][1]} becomes ${AA[v.to][1]}.`],
          nonsense: [`無義突變：提早停止，只剩 ${v.n} 個胺基酸。`, `Nonsense: early stop, only ${v.n} amino acid(s) left.`],
          nostop: ['終止密碼子不見了，肽鏈會繼續往下接。', 'The stop codon is gone, so the chain keeps growing.'],
          shift: ['讀框位移：從改動處往後，三個一組全部重分。', 'Frameshift: every group of three after the change is regrouped.']
        }[v.kind];
      },
      buttons: () => [
        ...['A', 'U', 'G', 'C'].map(b => ({zh: `換成 ${b}`, en: `To ${b}`, off: sel === null, on: () => change('sub', b)})),
        {zh: '刪掉', en: 'Delete', off: sel === null, on: () => change('del')},
        {zh: '後面插 A', en: 'Insert A', off: sel === null, on: () => change('ins', 'A')},
        {zh: '復原', en: 'Reset', off: sel === null, on: () => { seq = ORIGINAL; sel = null; op = null; pos = -1; }}
      ]
    });
  })();

  /* ── lab5：基因開不開（HIF-1α） ── */
  (() => {
    let o2 = true, vhl = true, open = true, won = false;
    const high = () => !o2 || !vhl;
    const on = () => high() && open;
    const chip = (c, x, y, label, col, w = 150) => { rr(c, x - w / 2, y - 24, w, 48, 22, '#17332a', col, 3); txt(c, label, x, y, 22, col, 'center', w - 14); };
    lab(5, {
      draw(c) {
        chip(c, 130, 40, o2 ? T('O₂ 充足', 'O₂ enough') : T('缺氧', 'low O₂'), o2 ? '#4dd2ff' : '#ff8040', 190);
        chip(c, 360, 40, vhl ? T('VHL 正常', 'VHL works') : T('VHL 失效', 'VHL broken'), vhl ? '#33cc99' : '#ff4d4d', 190);
        chip(c, 590, 40, open ? T('染色質打開', 'chromatin open') : T('染色質纏緊', 'chromatin tight'), open ? '#ffe066' : '#a3b8b0', 220);
        txt(c, T(`${won ? '✓' : '○'} 挑戰達成`, `${won ? '✓' : '○'} Challenge`), 850, 40, 24, won ? '#33cc99' : '#ffe066', 'center', 200);
        /* HIF-1α 的量 */
        txt(c, T('細胞中的 HIF-1α', 'HIF-1α in the cell'), 170, 108, 24, '#f472b6', 'center', 300);
        const n = high() ? 9 : 1;
        for (let i = 0; i < n; i++) { const x = 90 + (i % 3) * 80, y = 160 + Math.floor(i / 3) * 62; dot(c, x, y, 26, '#f472b6', '#ffd1ea'); txt(c, 'HIF', x, y, 22, '#3a0f26', 'center', 46); }
        if (!high()) { txt(c, T('VHL 認出 → 分解', 'VHL tags it → destroyed'), 170, 260, 22, '#33cc99', 'center', 300); txt(c, '· · ·', 170, 300, 40, '#a3b8b0'); }
        /* 細胞核與基因 */
        c.save(); c.beginPath(); c.ellipse(650, 270, 285, 160, 0, 0, Math.PI * 2); c.fillStyle = '#12302a'; c.fill(); c.strokeStyle = '#c084fc'; c.lineWidth = 5; c.stroke(); c.restore();
        txt(c, T('細胞核', 'nucleus'), 650, 140, 24, '#c084fc');
        if (open) {
          line(c, 400, 300, 900, 300, '#4dd2ff', 9); line(c, 400, 318, 900, 318, '#4dd2ff', 9);
          for (let x = 412; x < 900; x += 22) line(c, x, 303, x, 315, '#d9e2dd', 3);
          for (const x of [415, 885]) dot(c, x, 309, 24, '#8a6fbf', '#d9c6ff');
          rr(c, 640, 290, 200, 40, 8, '#6b5a17', '#ffe066', 3); txt(c, T('EPO 基因', 'EPO gene'), 740, 310, 24);
        } else {
          for (let i = 0; i < 7; i++) { const x = 480 + i * 56, y = 300 + (i % 2) * 22; dot(c, x, y, 34, '#8a6fbf', '#d9c6ff'); line(c, x - 30, y - 14, x + 30, y + 2, '#4dd2ff', 7); line(c, x - 30, y + 8, x + 30, y + 24, '#4dd2ff', 7); }
          txt(c, T('基因被包在裡面', 'gene is packed away'), 650, 372, 24, '#a3b8b0');
        }
        if (high()) { const y = open ? 266 : 222; dot(c, 560, y, 30, '#f472b6', '#ffd1ea'); txt(c, 'HIF', 560, y, 22, '#3a0f26', 'center', 52); dot(c, 614, y, 26, '#c084fc', '#eadbff'); txt(c, '1β', 614, y, 22, '#24103d'); }
        if (on()) {
          line(c, 750, 262, 850, 262, '#33cc99', 7); line(c, 850, 262, 832, 250, '#33cc99', 7); line(c, 850, 262, 832, 274, '#33cc99', 7);
          txt(c, T('轉錄中：mRNA', 'transcribing: mRNA'), 760, 222, 24, '#33cc99', 'center', 240);
        } else txt(c, T('✕ 沒有轉錄', '✕ not transcribed'), 760, 222, 24, '#ff4d4d', 'center', 240);
      },
      out() {
        if (on()) return o2 ? ['氧氣充足卻還是打開：VHL 認不出 HIF-1α，它一直累積。', 'On despite oxygen: without VHL, HIF-1α keeps piling up.'] : ['缺氧＋染色質打開：HIF-1α 累積、進核，基因打開。', 'Low oxygen and open chromatin: HIF-1α builds up and the gene turns on.'];
        if (high()) return ['HIF-1α 很多，但染色質纏緊，接不上 DNA，基因仍然不開。', 'Plenty of HIF-1α, but the chromatin is tight, so it cannot bind: still off.'];
        return ['氧氣充足、VHL 正常：HIF-1α 一做出來就被分解，基因不開。', 'Oxygen and working VHL: HIF-1α is destroyed as soon as it is made.'];
      },
      buttons: () => {
        const flip = f => () => { f(); if (o2 && on()) won = true; };
        return [
          {zh: '切換氧氣', en: 'Toggle O₂', on: flip(() => { o2 = !o2; })},
          {zh: '切換 VHL', en: 'Toggle VHL', on: flip(() => { vhl = !vhl; })},
          {zh: '切換染色質', en: 'Toggle chromatin', on: flip(() => { open = !open; })}
        ];
      }
    });
  })();
})();
