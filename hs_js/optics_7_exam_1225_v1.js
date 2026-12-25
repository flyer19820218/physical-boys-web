/* 物10 幾何光學（折射）：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。
   考題附圖裁自原卷切圖，去浮水印後改為粉筆色（assets/optics_7/）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  const FIG = (name, w, zh, en) => `<img class="exq-fig" src="assets/optics_7/${name}.png?v=20261225" style="max-width:${w}px" alt="${lang() === 'zh' ? zh : en}">`;

  const DATA = {
    tab2: [{
      id: '114-05', tag: L('114 學年度｜物理科第 5 題', '114 · Physics Q5'), ans: 'D', grid: 3,
      figure: () => FIG('q114_05_stem', 320, '挖去半圓的玻璃磚，光線自圓心 O 射出', 'glass block with a semicircular notch, ray from the centre O'),
      q: L('如圖所示，在一塊長方形玻璃磚上挖去一塊半圓形玻璃，並在半圓形的圓心處發出一條光線射向玻璃磚，則正確的光路圖為',
        'A semicircle is cut out of a rectangular glass block, and a ray leaves the centre of the semicircle toward the glass. Which ray diagram is correct?'),
      opts: ['a', 'b', 'c', 'd', 'e'].map(k => ({get zh() { return FIG('q114_05_' + k, 290, '光路圖 ' + k.toUpperCase(), 'ray diagram ' + k.toUpperCase()); }, get en() { return this.zh; }})),
      hint: L('從圓心射到圓弧，入射角是幾度？', 'A ray from the centre meets the arc at what angle of incidence?'),
      sol: [
        L('半徑方向的光線垂直打在圓弧面上，入射角 0°，不偏折。所以 (A)、(B)、(C) 不對。', 'A radial ray hits the arc along the normal and does not bend, ruling out (A), (B), (C).'),
        L('從上表面由玻璃射入空氣（光速變快），折射角大於入射角，光線偏離法線。', 'At the top face it goes from glass to air, where light is faster, so it bends away from the normal.'),
        L('(D) 偏離法線、(E) 偏向法線，故選 <b>D</b>。', '(D) bends away and (E) toward the normal. Choose <b>D</b>.')]
    }, {
      id: '113-05', tag: L('113 學年度｜物理科第 5 題', '113 · Physics Q5'), ans: 'B', own: true,
      figure: () => FIG('q113_05', 700, '兩個直角三角形玻璃塊與中間介質，右側九條可能光線', 'two right-angled glass prisms with a medium between and nine candidate rays'),
      q: L('兩塊完全相同的直角三角形玻璃塊，將其中一塊倒置，使其斜面互相平行，且兩平行斜面間的灰色區域填入某種均勻透明介質，如圖所示。以一道雷射光束由左方垂直入射，若不考慮所有的反射光線，則右方哪些線條是可能的折射光線？',
        'Two identical right-angled glass prisms are arranged with their sloping faces parallel, and the grey gap is filled with a uniform transparent medium. A laser beam enters from the left at normal incidence. Ignoring reflections, which rays on the right are possible?'),
      opts: [L('1、2、3 中的任一條都有可能', 'any of 1, 2, 3'), L('4、5、6 中的任一條都有可能', 'any of 4, 5, 6'), L('7、8、9 中的任一條都有可能', 'any of 7, 8, 9'), L('1、4、7 中的任一條都有可能', 'any of 1, 4, 7'), L('3、6、9 中的任一條都有可能', 'any of 3, 6, 9')],
      hint: L('中間那一層等於一塊斜放的平行板。', 'The middle layer acts like a tilted parallel slab.'),
      sol: [
        L('光在兩個互相平行的界面各折射一次，第二次把第一次的偏折轉回來，出射方向和入射方向平行。', 'The two parallel interfaces bend the ray in opposite ways, so it leaves parallel to its original direction.'),
        L('介質的折射率比玻璃大、小或相同，光線會往不同方向平移或不平移，但都是水平的。', 'Depending on the medium’s index the ray is shifted one way, the other, or not at all, but stays horizontal.'),
        L('水平的是 4、5、6，選 <b>B</b>。', 'The horizontal rays are 4, 5, 6. Choose <b>B</b>.')]
    }]
  };

  const CSS = `
  .scx{margin-top:22px;border:2px solid var(--rule-color);border-radius:12px;background:rgba(9,20,16,.34);padding:18px 22px;font-size:22px;line-height:1.75;overflow-wrap:anywhere;text-align:left}
  .scx>h3{margin:0 0 8px;font-size:28px;color:var(--chalk-yellow,#ffe066)}
  .scx b{color:var(--chalk-yellow,#ffe066)}
  .scx .exq-hint{color:var(--chalk-muted,#a3b8b0);margin:8px 0;font-size:22px}
  .scx .exq{border-top:2px dashed var(--rule-color);padding:18px 0 10px}
  .scx .exq p{margin:10px 0;font-size:22px}
  .scx .exq li{font-size:22px}
  .scx .exq-tag{display:inline-block;font-weight:700;background:#c084fc;color:#11261f;border-radius:16px;padding:1px 14px}
  .scx .exq-stem{border-left:4px solid var(--chalk-teal,#4dd2ff);padding-left:14px}
  .scx .exq-opts{display:grid;gap:8px;margin:12px 0}
  .scx .exq button{font:700 22px/1.6 'Noto Sans TC','JetBrains Mono',sans-serif;min-height:46px;border-radius:10px;border:2px solid var(--rule-color);background:transparent;color:var(--chalk-white,#f6f3ea);text-align:left;padding:6px 16px;cursor:pointer;touch-action:manipulation}
  .scx .exq button.sel{border-color:var(--chalk-yellow,#ffe066);background:rgba(255,224,102,.16)}
  .scx .exq button.right{border-color:var(--chalk-green,#33cc99);background:rgba(51,204,153,.22)}
  .scx .exq button.wrong{border-color:var(--chalk-coral,#ff8040);background:rgba(255,128,64,.2)}
  .scx .exq button.exq-check{border-color:var(--chalk-teal,#4dd2ff);color:var(--chalk-teal,#4dd2ff);text-align:center}
  .scx .exq-result{display:inline-block;margin-left:14px;font-weight:700;color:var(--chalk-yellow,#ffe066)}
  .scx .exq summary{color:var(--chalk-yellow,#ffe066);font-weight:700;min-height:44px;padding:5px 0;cursor:pointer;font-size:22px}
  .scx .exq ol{padding-inline-start:1.4em}
  .scx img.exq-fig{display:block;width:100%;height:auto;margin:12px auto}
  .scx .exq-opts.exq-g3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .scx .exq-opts.exq-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .scx .exq-table{border-collapse:collapse;margin:10px auto;max-width:100%;font-size:22px}
  .scx .exq-table th,.scx .exq-table td{border:2px solid var(--rule-color);padding:4px 14px;text-align:center}
  .scx .exq-table caption{color:var(--chalk-teal,#4dd2ff);font-weight:700;padding:4px}
  @media(max-width:640px){.scx{padding:14px 12px}.scx .exq-result{display:block;margin:6px 0}.scx .exq-opts.exq-g3,.scx .exq-opts.exq-g2{grid-template-columns:minmax(0,1fr)}}`;

  const picked = {}, checked = {};
  const lang = () => (/^en/i.test(document.documentElement.lang) ? 'en' : 'zh');
  const word = (zh, en) => (lang() === 'en' ? en : zh);
  const t = o => o[lang()];

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    if (q.extra) h += q.extra();
    if (q.figure) h += q.figure();
    h += `<p>${t(q.q)}</p><div class="exq-opts${q.grid ? ' exq-g' + q.grid : ''}">` + q.opts.map((o, i) => {
      const letter = LETTERS[i];
      let cls = sel.has(letter) ? 'sel' : '';
      if (done && q.ans.includes(letter)) cls += ' right';
      else if (done && sel.has(letter)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-opt="${letter}" aria-pressed="${sel.has(letter)}">(${letter}) ${t(o)}</button>`;
    }).join('') + '</div>';
    h += `<button type="button" class="exq-check">${word(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
    let msg = '';
    if (done) {
      const ok = [...sel].sort().join('') === q.ans;
      msg = (ok ? word('答對了！', 'Correct! ') : word('正確答案：', 'Answer: ') + q.ans.split('').join('、')) + (q.note ? t(q.note) : '');
    }
    h += `<span class="exq-result" role="status">${msg}</span>`;
    h += `<details><summary>${word('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${word('看解析', 'Show solution')}</summary>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.foot || (q.own ? OWN : OFFICIAL))}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${word('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${word('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.scx .exq button');
    if (!btn) return;
    const id = btn.closest('.exq').dataset.id, q = find(id);
    if (!q) return;
    const sel = picked[id];
    if (btn.dataset.opt) {
      const o = btn.dataset.opt;
      if (q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
      checked[id] = false;
    } else if (btn.classList.contains('exq-check')) {
      if (!sel.size) return;
      checked[id] = true;
    }
    const art = btn.closest('.exq'), open = [...art.querySelectorAll('details')].map(d => d.open);
    const box = document.createElement('div');
    box.innerHTML = card(q);
    const next = box.firstElementChild;
    next.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    art.replaceWith(next);
  });
  document.addEventListener('langchange', render);
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  window.HSXOptics7Exam = {data: DATA, render};
  render();
})();
