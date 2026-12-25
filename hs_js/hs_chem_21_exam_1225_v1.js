/* hs_chem_21 酸鹼滴定與指示劑：臺中一中科學班考題解析卡（原題、五選項、含多選）。卡片樣式與行為沿用化2。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');

  /* 113-8 的滴定曲線：依原卷座標重繪（實線、虛線、甲乙丙三點） */
  const fig113 = () => {
    const X = v => 90 + v * 6.5, Y = p => 440 - p * 30;
    /* 通過各資料點的平滑曲線（Catmull-Rom → Bézier） */
    const path = pts => {
      const P = pts.map(([v, p]) => [X(v), Y(p)]);
      let d = 'M' + P[0];
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
        const lo = Math.min(b[1], c[1]), hi = Math.max(b[1], c[1]), cl = z => Math.min(hi, Math.max(lo, z));
        d += `C${b[0] + (c[0] - a[0]) / 6},${cl(b[1] + (c[1] - a[1]) / 6)} ${c[0] - (e[0] - b[0]) / 6},${cl(c[1] - (e[1] - b[1]) / 6)} ${c}`;
      }
      return d;
    };
    const solid = [[0, 2.8], [3, 3.4], [7, 3.8], [15, 4.0], [24.5, 4.1], [35, 4.5], [42, 5.3], [46, 6.3], [48, 7.3], [50, 8.6], [52, 10.3], [55, 11.6], [60, 12.35], [68, 12.55], [77, 12.45]];
    const dash = [[0, 1.0], [10, 1.25], [25, 1.5], [40, 2.1], [46, 2.9], [49, 4.2], [51, 6.7], [52.5, 9.0], [55, 10.6], [60, 11.4], [68, 11.95], [77, 12.2]];
    let s = '<svg viewBox="0 0 680 500" role="img" aria-label="pH - NaOH (mL)">';
    s += `<path d="M${X(0)} 24V${Y(0)}H${X(80)}V24Z" stroke="#f6f3ea" stroke-width="3" fill="none"/>`;
    for (let p = 2; p <= 12; p += 2) s += `<path d="M${X(0)} ${Y(p)}h9" stroke="#f6f3ea" stroke-width="2" fill="none"/><text x="${X(0) - 26}" y="${Y(p) + 8}">${p}</text>`;
    for (const v of [20, 40, 60]) s += `<path d="M${X(v)} ${Y(0)}v-9" stroke="#f6f3ea" stroke-width="2" fill="none"/><text x="${X(v)}" y="475">${v}</text>`;
    s += `<path d="${path(solid)}" stroke="#ffe066" stroke-width="4" fill="none"/>`;
    s += `<path d="${path(dash)}" stroke="#4dd2ff" stroke-width="4" stroke-dasharray="7 7" fill="none"/>`;
    for (const [v, p] of [[24.5, 4.1], [50, 8.6], [51, 6.7]]) s += `<circle cx="${X(v)}" cy="${Y(p)}" r="8" fill="#f6f3ea"/>`;
    const arrow = (x, y, X2, Y2) => {
      const a = Math.atan2(Y2 - y, X2 - x), h = k => `${X2 - 14 * Math.cos(a + k)},${Y2 - 14 * Math.sin(a + k)}`;
      return `<path d="M${x} ${y}L${X2} ${Y2}" stroke="#f6f3ea" stroke-width="2.5" fill="none"/><path d="M${X2},${Y2}L${h(0.45)} ${h(-0.45)}Z" fill="#f6f3ea"/>`;
    };
    s += arrow(X(18), Y(6.0), X(23.5), Y(4.5)) + `<text x="${X(16)}" y="${Y(6.3)}">甲</text>`;
    s += arrow(X(40), Y(8.6), X(48.4), Y(8.6)) + `<text x="${X(36)}" y="${Y(8.6) + 8}">乙</text>`;
    s += arrow(X(62), Y(6.7), X(52.6), Y(6.7)) + `<text x="${X(66)}" y="${Y(6.7) + 8}">丙</text>`;
    s += `<text x="${X(0) - 24}" y="24">pH</text><text x="${X(77)}" y="475">NaOH (mL)</text></svg>`;
    return s;
  };

  /* 113 學年度第 7～9 題的題組說明（節錄文字；原卷的酚酞結構式與三張示意曲線省略） */
  const PASS = '<details class="exq-passage"><summary>PASS_TITLE</summary><p>PASS_BODY</p></details>';
  const passage = (title, body) => PASS.replace('PASS_TITLE', title).replace('PASS_BODY', body);
  const STEM113 = L(
    passage('題組說明（7～9 題共用，點開閱讀）', '酸鹼指示劑又稱 pH 指示劑，是酸鹼中和滴定的指示劑。這一類指示劑多為有色的有機弱酸或弱鹼，在達到一定 pH 值時會解離，與溶液中的 H⁺ 或 OH⁻ 離子結合改變形態，從而改變顏色。（解離方程式的例子：以 HIn 表示指示劑分子，HIn→H⁺＋In⁻）酚酞：pH＜0（橘色）、pH＝0～8.2（無色）、pH＝8.3～12（粉紅）、pH＞12（無色）。酸鹼滴定當酸鹼當量數相等時（可解離 H⁺ 之 mol＝可解離 OH⁻ 之 mol），稱為當量點，指示劑改變顏色的瞬間為滴定的終止點，稱為滴定終點，其中當量點與滴定終點不一定相同，但通常以滴定終點代表當量點。在滴定過程中，溶液的 pH 值恰等於 7 之點，又叫中性點。'),
    passage('Shared passage for Q7–9 (tap to read)', 'An acid–base (pH) indicator is usually a coloured weak organic acid or base that changes form, and colour, at certain pH values (e.g. HIn → H⁺ + In⁻). Phenolphthalein: pH < 0 orange, 0–8.2 colourless, 8.3–12 pink, > 12 colourless. The equivalence point is where moles of H⁺ and OH⁻ match; the end point is where the indicator changes colour. The two need not coincide, though the end point usually stands for the equivalence point. The point where pH is exactly 7 is the neutral point.'));

  const DATA = {
    tab2: [{
      id: '112-08', tag: L('112 學年度｜化學科第 8 題（多選）', '112 · Chemistry Q8 (multiple)'), ans: 'CE',
      q: L('用已標定之氫氧化鈉溶液來滴定未知濃度的鹽酸溶液時，下列情形：（甲）將標準鹼液濃度稀釋成一半、（乙）未在鹽酸溶液中加入額外的蒸餾水、（丙）以蒸餾水清洗過之滴定管，使用前未經過滴定液的潤洗、（丁）以蒸餾水清洗過之錐形瓶，使用前未經過被滴定液的潤洗、（戊）在錐形瓶中加入 1 mL 的指示劑，其中會降低實驗準確度的有哪幾項？',
        'Standardised NaOH is used to titrate HCl of unknown concentration. Cases: (甲) the standard base is diluted to half; (乙) no extra distilled water is added to the HCl; (丙) a water-washed burette is not rinsed with titrant; (丁) a water-washed flask is not rinsed with the acid; (戊) 1 mL of indicator is put in the flask. Which lower the accuracy?'),
      opts: [L('甲', '甲'), L('乙', '乙'), L('丙', '丙'), L('丁', '丁'), L('戊', '戊')],
      hint: L('每一項都問：它會不會讓「NaOH 的莫耳數」算錯？', 'For each case ask: does it make the moles of NaOH come out wrong?'),
      sol: [
        L('甲：稀釋後只要濃度仍然知道，只是滴的體積變成兩倍，<b>不影響</b>。', '甲: the diluted concentration is still known; only the volume doubles. <b>No effect</b>.'),
        L('乙、丁：瓶裡加不加水、有沒有用酸潤洗，前者不改變 H⁺ 莫耳數，後者「不潤洗」本來就是正確做法。', '乙, 丁: extra water does not change the moles of H⁺, and not rinsing the flask with acid is correct.'),
        L('丙：管壁的水把 NaOH 稀釋，用去的體積偏大，算出的鹽酸濃度偏高。', '丙: water dilutes the NaOH, so more is used and the HCl result is too high.'),
        L('戊：指示劑本身是弱酸或弱鹼，加到 1 mL 會消耗可觀的 NaOH。故選 <b>丙、戊（C、E）</b>。', '戊: an indicator is a weak acid or base; 1 mL uses a noticeable amount of NaOH. Answer <b>C and E</b>.')]
    }],
    tab4: [{
      id: '113-08', tag: L('113 學年度｜化學科第 8 題（多選・圖依原卷重繪）', '113 · Chemistry Q8 (multiple; figure redrawn)'), ans: 'BD', own: true,
      stem: STEM113,
      q: L('辰辰在實驗室發現兩瓶相同體積的酸性溶液，為了獲知兩瓶溶液的濃度及酸的強度，於是用 0.1M 的氫氧化鈉溶液分別對兩瓶酸進行滴定。以所加入氫氧化鈉溶液的體積（毫升）為 X 軸，溶液的 pH 值為 Y 軸，得到的滴定曲線如下圖所示。下列敘述，哪些正確？',
        'Two acid solutions of equal volume are each titrated with 0.1 M NaOH to find their concentrations and strengths. The curves (pH against NaOH volume) are shown. Which statements are correct?'),
      figure: fig113,
      opts: [L('實線的滴定曲線是強酸，虛線的滴定曲線是弱酸', 'The solid curve is the strong acid, the dashed one the weak acid'),
        L('圖中的乙、丙兩點分別代表這兩瓶酸溶液的滴定當量點', 'Points 乙 and 丙 are the equivalence points of the two acids'),
        L('兩瓶酸的濃度相差 2 倍', 'The two concentrations differ by a factor of 2'),
        L('兩種酸的滴定都適用酚酞當指示劑', 'Phenolphthalein suits both titrations'),
        L('達到中性點所需氫氧化鈉體積相同', 'Both need the same NaOH volume to reach the neutral point')],
      hint: L('先看起點 pH 判斷強弱，再看突躍在幾 mL。', 'Use the starting pH for strength and the leap position for volume.'),
      sol: [
        L('虛線起點 pH 約 1，是<b>強酸</b>；實線起點較高、有緩衝平台，是<b>弱酸</b>。(A) 錯。', 'The dashed curve starts near pH 1: <b>strong</b>. The solid one starts higher and has a plateau: <b>weak</b>. (A) is wrong.'),
        L('乙、丙都在各自突躍的正中央，是兩條曲線的當量點：弱酸偏鹼性，強酸約中性。(B) 對。', '乙 and 丙 sit mid-leap on each curve: basic for the weak acid, about neutral for the strong one. (B) is right.'),
        L('兩個當量點都約在 50 mL，體積又相同，濃度相同。(C) 錯。', 'Both equivalence points are near 50 mL with equal sample volumes, so the concentrations match. (C) is wrong.'),
        L('兩個突躍都跨過酚酞的變色範圍。(D) 對。', 'Both leaps cross the phenolphthalein range. (D) is right.'),
        L('弱酸在當量點之前就到 pH 7，強酸要到當量點才到，兩者體積不同。(E) 錯。故選 <b>B、D</b>。', 'The weak acid reaches pH 7 before equivalence, the strong one only at it. (E) is wrong. Answer <b>B and D</b>.')]
    }, {
      id: '113-09', tag: L('113 學年度｜化學科第 9 題（多選）', '113 · Chemistry Q9 (multiple)'), ans: 'CE', own: true,
      stem: STEM113,
      q: L('辰安在實驗室配置三杯濃度皆為 0.2M、體積皆為 20.0mL 的溶液，分別是（甲）HCl 水溶液、（乙）CH₃COOH 水溶液、（丙）HClO 水溶液。已知酸釋放氫離子的程度為（甲）＞（乙）＞（丙），以下選項，哪些正確？',
        'Three 20.0 mL solutions, each 0.2 M: (甲) HCl, (乙) CH₃COOH, (丙) HClO. The extent of releasing H⁺ is 甲 > 乙 > 丙. Which are correct?'),
      opts: [L('滴定達當量點時，三種溶液所需的 0.10M 氫氧化鈉水溶液之體積大小順序為（甲）＞（乙）＞（丙）', 'At equivalence the volumes of 0.10 M NaOH needed rank 甲 > 乙 > 丙'),
        L('滴定達當量點時，三種溶液的 pH 值大小相同', 'At equivalence the three have the same pH'),
        L('滴定達 pH＝7.0 時，三種溶液所需的 0.10M 氫氧化鈉水溶液之體積大小順序為（甲）＞（乙）＞（丙）', 'To reach pH 7.0 the volumes of 0.10 M NaOH rank 甲 > 乙 > 丙'),
        L('今天用一杯 0.1M 氨水分別滴定此三杯溶液，達當量點所需體積以丙杯最多', 'Titrated with 0.1 M ammonia, 丙 needs the largest volume'),
        L('同時將石蕊及酚酞指示劑加入溶液（乙），並滴入 0.1M 氫氧化鈉 40 毫升，溶液顏色將變成紫色', 'With litmus and phenolphthalein added to 乙, after 40 mL of 0.1 M NaOH the solution looks purple')],
      hint: L('當量點看莫耳數；pH 看生成的鹽會不會水解。', 'Equivalence depends on moles; pH depends on whether the salt hydrolyses.'),
      sol: [
        L('三杯都有 4 mmol 的酸，當量點都要 40 mL NaOH（氨水也一樣），(A)、(D) 錯。', 'Each cup holds 4 mmol of acid, so each needs 40 mL at equivalence (ammonia too). (A) and (D) are wrong.'),
        L('酸越弱，它的鹽水解越明顯，當量點 pH 越高。(B) 錯。', 'The weaker the acid, the more basic its salt, so the equivalence pH differs. (B) is wrong.'),
        L('到 pH 7 時：甲要 40 mL；乙略少於 40 mL；丙很弱，大約 10 mL 就到了。(C) 對。', 'To pH 7: 甲 needs 40 mL, 乙 slightly less, and the very weak 丙 only about 10 mL. (C) is right.'),
        L('乙加 40 mL NaOH 正好到當量點，pH 約 8.8：石蕊呈藍、酚酞呈粉紅，混合成紫色。(E) 對。故選 <b>C、E</b>。', 'With 40 mL, 乙 is at equivalence, pH about 8.8: litmus blue plus phenolphthalein pink look purple. (E) is right. Answer <b>C and E</b>.')]
    }],
    tab5: [{
      id: '111-10', tag: L('111 學年度｜化學科第 10 題', '111 · Chemistry Q10'), ans: 'C',
      q: L('維生素 C 溶於水為酸性，1mol 維生素 C 會和 1mol 的 OH⁻ 作用，其分子式為 C₆H₈O₆；大雄在實驗室中取一錠 0.80 克的市售維生素 C 藥丸，磨成粉後加入含有適量水的 500mL 的錐形瓶中，使其完全溶於水中，並以 0.10M NaOH(aq) 滴定之，結果達當量點時共耗去 NaOH(aq) 20.0mL，請問此市售的維生素 C 藥丸中含維生素 C 的重量百分率濃度為多少％？（假設市售維生素 C 藥丸的成分中，只有維生素 C 會與 NaOH(aq) 反應，其餘成分皆不反應）',
        'Vitamin C is acidic; 1 mol of C₆H₈O₆ reacts with 1 mol of OH⁻. A 0.80 g tablet is crushed, dissolved in water in a 500 mL flask and needs 20.0 mL of 0.10 M NaOH to reach equivalence. What is the mass percentage of vitamin C? (Nothing else in the tablet reacts.)'),
      opts: ['22 %', '35.2 %', '44 %', '70.4 %', '80 %'].map(same),
      hint: L('瓶子的 500 mL 和水量不影響 H⁺ 的莫耳數。', 'The 500 mL flask and the water do not change the moles of H⁺.'),
      sol: [
        L('NaOH 莫耳數 = 0.10 × 0.0200 = 2.0×10⁻³ mol，維生素 C 也是這麼多。', 'Moles of NaOH = 0.10 × 0.0200 = 2.0×10⁻³ mol, the same as vitamin C.'),
        L('C₆H₈O₆ = 176，質量 = 2.0×10⁻³ × 176 = 0.352 g。', 'M = 176, so mass = 2.0×10⁻³ × 176 = 0.352 g.'),
        L('0.352 ÷ 0.80 = <b>44 %</b>。', '0.352 ÷ 0.80 = <b>44 %</b>.')]
    }, {
      id: '113-07', tag: L('113 學年度｜化學科第 7 題', '113 · Chemistry Q7'), ans: 'B', own: true,
      q: L('已知維生素 C，又名抗壞血酸，是一種酸，分子式為 C₆H₈O₆，每莫耳維生素 C 會和 1 莫耳 OH⁻ 作用。某維生素 C 藥丸 0.88 克需用 100 毫升 0.01M 氫氧化鈉滴定。試問該維生素 C 藥丸含維生素 C 的重量百分率為何？',
        'Vitamin C (ascorbic acid, C₆H₈O₆) reacts with 1 mol of OH⁻ per mole. A 0.88 g tablet needs 100 mL of 0.01 M NaOH. What is its mass percentage of vitamin C?'),
      opts: ['10 %', '20 %', '30 %', '50 %', '75 %'].map(same),
      hint: L('體積先換成公升。', 'Convert the volume to litres first.'),
      sol: [
        L('NaOH = 0.01 × 0.100 = 1.0×10⁻³ mol。', 'NaOH = 0.01 × 0.100 = 1.0×10⁻³ mol.'),
        L('維生素 C 質量 = 1.0×10⁻³ × 176 = 0.176 g。', 'Vitamin C = 1.0×10⁻³ × 176 = 0.176 g.'),
        L('0.176 ÷ 0.88 = <b>20 %</b>。', '0.176 ÷ 0.88 = <b>20 %</b>.')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const esc = s => s;

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<div class="exq-stem">${t(q.stem)}</div>`;
    h += `<p>${esc(t(q.q))}</p>`;
    if (q.table) {
      h += '<div class="cmp-wrap"><table class="cmp">' + q.table[lang()].map((r, i) =>
        '<tr>' + r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';
    }
    if (q.figure) h += q.figure();
    if (q.opts.length) {
      h += '<div class="exq-opts">' + q.opts.map((o, i) => {
        const L_ = LETTERS[i];
        let cls = sel.has(L_) ? 'sel' : '';
        if (done && q.ans.includes(L_)) cls += ' right';
        else if (done && sel.has(L_)) cls += ' wrong';
        return `<button type="button" class="${cls}" data-opt="${L_}" aria-pressed="${sel.has(L_)}">(${L_}) ${t(o)}</button>`;
      }).join('') + '</div>';
      h += `<button type="button" class="exq-check">${tr(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
      let msg = '';
      if (done) {
        const ok = [...sel].sort().join('') === q.ans;
        msg = (ok ? tr('答對了！', 'Correct! ') : tr('正確答案：', 'Answer: ')) + (ok ? '' : q.ans.split('').join('、'));
      }
      h += `<span class="exq-result" role="status">${msg}</span>`;
    }
    h += `<details><summary>${tr('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${tr('看解析', 'Show solution')}</summary>`;
    if (q.answer) h += `<p><b>${t(q.answer)}</b></p>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${tr('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${tr('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.exq button');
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
  window.HSC21Exam = {data: DATA, render};
  render();
})();
