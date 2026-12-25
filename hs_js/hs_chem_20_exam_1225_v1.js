/* 化9 酸鹼、pH 與鹽類：臺中一中科學班考題解析卡（原題、五選項、含多選）。版型照 hs_chem_02。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');

  const pipes = () => '<img src="assets/hs_chem_20/q113_20.png" alt="甲、乙、丙三杯溶液經分岔管路流入燒杯 1 到 4" width="436" height="470" loading="lazy">';

  const DATA = {
    tab3: [{
      id: '115-10', tag: L('115 學年度｜化學科第 10 題（多選）', '115 · Chemistry Q10 (multiple)'), ans: 'BCE',
      q: L('在 25°C 時小中以濃鹽酸配製甲、乙兩溶液，另以濃氫氧化鈉水溶液配製丙、丁兩溶液，其 pH 值如表所示。依據此表的資料，下列敘述哪些正確？',
        'At 25°C, solutions 甲 and 乙 are made from concentrated HCl, and 丙 and 丁 from concentrated NaOH. Their pH values are tabulated. Which statements are correct?'),
      table: {zh: [['溶液', '甲', '乙', '丙', '丁'], ['pH 值', '3', '5', '11', '12']], en: [['Solution', '甲', '乙', '丙', '丁'], ['pH', '3', '5', '11', '12']]},
      opts: [
        L('取甲溶液 1.0 毫升與乙溶液 1.0 毫升混合後，溶液 pH 值為 4', 'Mixing 1.0 mL of 甲 with 1.0 mL of 乙 gives pH 4'),
        L('取甲溶液 1.0 毫升與丙溶液 1.0 毫升混合後，溶液呈中性', 'Mixing 1.0 mL of 甲 with 1.0 mL of 丙 gives a neutral solution'),
        L('取乙溶液 1.0 毫升與丙溶液 1.0 毫升混合後，溶液呈鹼性', 'Mixing 1.0 mL of 乙 with 1.0 mL of 丙 gives a basic solution'),
        L('取乙溶液 1.0 毫升，加入純水 1000 毫升，其溶液將呈鹼性', 'Adding 1000 mL of pure water to 1.0 mL of 乙 makes it basic'),
        L('各取甲、乙、丙、丁四種溶液各 1.0 毫升，分別加入純水 1000 毫升，乙溶液的 pH 值變化最小', 'If 1.0 mL of each is diluted with 1000 mL of water, the pH of 乙 changes least')],
      hint: L('先把 pH 換成 [H⁺] 或 [OH⁻]，再用莫耳數比較。稀釋到很稀時想想水的解離。', 'Turn pH into [H⁺] or [OH⁻] and compare moles. At extreme dilution, remember water itself.'),
      sol: [
        L('甲 [H⁺] = 10⁻³ M、乙 10⁻⁵ M；丙 [OH⁻] = 10⁻³ M、丁 10⁻² M。', '甲 [H⁺] = 10⁻³ M, 乙 10⁻⁵ M; 丙 [OH⁻] = 10⁻³ M, 丁 10⁻² M.'),
        L('(A) 錯：[H⁺] = (10⁻³ + 10⁻⁵) ÷ 2 ≈ 5 × 10⁻⁴ M，pH ≈ 3.3。', '(A) False: [H⁺] ≈ 5 × 10⁻⁴ M, pH ≈ 3.3.'),
        L('(B) 對：H⁺ 與 OH⁻ 同為 10⁻⁶ mol，恰好中和。(C) 對：OH⁻ 10⁻⁶ mol 多於 H⁺ 10⁻⁸ mol。', '(B) True: 10⁻⁶ mol each. (C) True: 10⁻⁶ mol OH⁻ exceeds 10⁻⁸ mol H⁺.'),
        L('(D) 錯：酸再怎麼稀釋也只會趨近 7，仍偏酸。', '(D) False: dilution only brings an acid close to 7; it stays acidic.'),
        L('(E) 對：稀釋約 1000 倍，甲、丙、丁的 pH 約改變 3，乙只從 5 變成約 6.98，改變約 2。', '(E) True: 甲, 丙, 丁 change by about 3, while 乙 goes from 5 to about 6.98.')]
    }, {
      id: '112-02', tag: L('112 學年度｜化學科第 2 題（單選）', '112 · Chemistry Q2 (single)'), ans: 'B',
      q: L('下列有關酸鹼的敘述，何者正確？', 'Which statement about acids and bases is correct?'),
      opts: [
        L('純水不含任何離子，所以完全不導電', 'Pure water has no ions, so it cannot conduct at all'),
        L('檸檬汁與石灰水混合時會發生酸鹼中和的反應', 'Mixing lemon juice with limewater causes neutralization'),
        L('檸檬汁太酸，可以藉加入糖分予以中和並減低酸度', 'Sugar can neutralize sour lemon juice and lower its acidity'),
        L('稀釋後的檸檬汁中，其氫氧根濃度大於氫離子濃度', 'In diluted lemon juice [OH⁻] exceeds [H⁺]'),
        L('稀釋後的檸檬汁，pH 變小', 'Diluting lemon juice lowers its pH')],
      hint: L('糖改變的是味覺還是 [H⁺]？稀釋後的酸還是酸嗎？', 'Does sugar change the taste or [H⁺]? Is a diluted acid still an acid?'),
      sol: [
        L('(A) 錯：水有少量解離，含 H⁺ 與 OH⁻。(B) 對：檸檬酸與氫氧化鈣發生中和。', '(A) False: water ionizes slightly. (B) True: citric acid reacts with Ca(OH)₂.'),
        L('(C) 錯：糖不是鹼，只改變味覺。', '(C) False: sugar is not a base; it only changes the taste.'),
        L('(D)(E) 錯：稀釋後仍是酸性，[H⁺] 大於 [OH⁻]，pH 變大、趨近 7。', '(D)(E) False: it stays acidic with [H⁺] > [OH⁻]; pH rises towards 7.')]
    }],
    tab4: [{
      id: '111-04', tag: L('111 學年度｜化學科第 4 題（單選）', '111 · Chemistry Q4 (single)'), ans: 'A',
      q: L('下列水溶液濃度均為 0.1 M，請由高至低依序排列這些水溶液的 pH 值。<br>甲、CH₃COONH₄　乙、CH₃COONa　丙、NH₄Cl　丁、Na₂CO₃',
        'All solutions are 0.1 M. Arrange their pH from high to low.<br>甲 CH₃COONH₄　乙 CH₃COONa　丙 NH₄Cl　丁 Na₂CO₃'),
      opts: ['丁>乙>甲>丙', '丁>甲>乙>丙', '乙>丁>甲>丙', '甲>丁>丙>乙', '乙>甲>丁>丙'].map(same),
      hint: L('先分出鹼性、約中性、酸性。兩個鹼性的再比誰的陰離子搶 H⁺ 較強。', 'Sort into basic, near neutral and acidic, then compare which anion takes H⁺ more strongly.'),
      sol: [
        L('NH₄Cl 偏酸（丙最低）；CH₃COONH₄ 約中性（甲）。', 'NH₄Cl is acidic (lowest); CH₃COONH₄ is about neutral.'),
        L('CO₃²⁻ 的共軛酸 HCO₃⁻ 比 CH₃COOH 弱得多，所以 CO₃²⁻ 搶 H⁺ 的能力較強，Na₂CO₃ 鹼性較強。', 'HCO₃⁻ is a far weaker acid than CH₃COOH, so CO₃²⁻ is the stronger base.'),
        L('pH：丁（約 11.6）＞乙（約 8.9）＞甲（約 7）＞丙（約 5.1）。', 'pH: 丁 (≈11.6) > 乙 (≈8.9) > 甲 (≈7) > 丙 (≈5.1).')]
    }, {
      id: '113-20', tag: L('113 學年度｜化學科第 20 題（多選）', '113 · Chemistry Q20 (multiple)'), ans: 'ADE', own: true,
      q: L('實驗室中有三種不同的溶液：甲是純水，乙是醋酸溶液，而丙是氫氧化鈉溶液。乙和丙具有相同的莫耳濃度。當從這三種溶液中各取出等體積並倒入連接的管道系統中時，各燒杯的氫離子濃度排列如何？',
        '甲 is pure water, 乙 acetic acid and 丙 sodium hydroxide; 乙 and 丙 have equal molarity. Equal volumes are poured into the connected pipes. How do the hydrogen-ion concentrations in the beakers compare?'),
      figure: pipes,
      opts: [
        L('燒杯 2＞燒杯 3＞燒杯 4', 'Beaker 2 > 3 > 4'), L('燒杯 3＞燒杯 1＞燒杯 4', 'Beaker 3 > 1 > 4'), L('燒杯 2＞燒杯 3＞燒杯 1', 'Beaker 2 > 3 > 1'),
        L('燒杯 2＞燒杯 1＞燒杯 4', 'Beaker 2 > 1 > 4'), L('燒杯 1＞燒杯 3＞燒杯 4', 'Beaker 1 > 3 > 4')],
      hint: L('每個分岔平分流量。先寫出四個燒杯各裝了什麼，燒杯 3 要想到鹽類水解。', 'Each fork splits the flow equally. List what each beaker receives; beaker 3 involves hydrolysis.'),
      sol: [
        L('設每杯體積 V，分岔均分：燒杯 1 得甲 V/2；燒杯 2 得甲 V/2＋乙 V/2；燒杯 3 得乙 V/2＋丙 V/2；燒杯 4 得丙 V/2。', 'With volume V each and equal splitting: beaker 1 gets 甲; 2 gets 甲 + 乙; 3 gets 乙 + 丙; 4 gets 丙 (V/2 each share).'),
        L('燒杯 2 是稀醋酸（酸性）；燒杯 1 是純水（中性）。', 'Beaker 2 is dilute acetic acid; beaker 1 is pure water.'),
        L('燒杯 3 的醋酸與 NaOH 恰好中和成 CH₃COONa，水解呈弱鹼性；燒杯 4 是 NaOH，鹼性最強。', 'Beaker 3 becomes CH₃COONa (weakly basic by hydrolysis); beaker 4 is NaOH, the most basic.'),
        L('[H⁺]：2＞1＞3＞4，所以 (A)、(D)、(E) 正確。', '[H⁺]: 2 > 1 > 3 > 4, so (A), (D) and (E) are correct.')]
    }],
    tab5: [{
      id: '112-03', tag: L('112 學年度｜化學科第 3 題（單選）', '112 · Chemistry Q3 (single)'), ans: 'B',
      q: L('一般的胃痛大都與胃酸過多有關。在 NaOH、KOH、Ca(OH)₂、Mg(OH)₂ 四種物質中，只有一種物質不會傷害口腔、食道，因而適合用於胃藥。關於這一種物質的性質描述，下列何者正確？',
        'Stomach pain often involves excess acid. Of NaOH, KOH, Ca(OH)₂ and Mg(OH)₂, only one does not harm the mouth and gullet and suits an antacid. Which statement about it is correct?'),
      opts: [
        L('是兩性物質，可以當作鹼或酸', 'It is amphoteric, acting as base or acid'),
        L('在水中的溶解度是四種物質中最小', 'It is the least soluble of the four in water'),
        L('為共價化合物', 'It is a covalent compound'),
        L('1 莫耳物質可中和 1 莫耳鹽酸', '1 mol neutralizes 1 mol of HCl'),
        L('可作氧化劑', 'It can be an oxidizing agent')],
      hint: L('難溶的鹼，溶液裡的 OH⁻ 才少。化學式裡有幾個 OH？', 'A barely soluble base keeps [OH⁻] low. How many OH groups does it have?'),
      sol: [
        L('適合做胃藥的是 Mg(OH)₂。', 'The antacid is Mg(OH)₂.'),
        L('它的溶解度是四者中最小的，(B) 對。它是離子化合物，1 mol 可中和 2 mol HCl。', 'It is the least soluble, so (B) is true. It is ionic and 1 mol neutralizes 2 mol HCl.'),
        L('它不是兩性（兩性的例子是 Al(OH)₃），也不拿來當氧化劑。', 'It is not amphoteric (Al(OH)₃ is) and is not used as an oxidant.')]
    }, {
      id: '111-12', tag: L('111 學年度｜化學科第 12 題（多選）', '111 · Chemistry Q12 (multiple)'), ans: 'AC',
      q: L('下列有關酸與鹼的各項敘述，何者正確？', 'Which statements about acids and bases are correct?'),
      opts: [
        L('80°C 時的 pH = 7 水溶液為鹼性', 'At 80°C a solution of pH 7 is basic'),
        L('將 pH = 1 的鹽酸溶液 10 mL 與 pH = 14.0 的氫氧化鈉溶液 1 mL 混合後，溶液的 pH 值約為 1', 'Mixing 10 mL of pH 1 HCl with 1 mL of pH 14.0 NaOH gives pH about 1'),
        L('若 80°C 時水的離子積常數（Kw）為 1.0×10⁻¹³，在 80°C 時，甲溶液的 pH 值為 6.5，乙溶液的 [OH⁻] = 1.0×10⁻⁷ M，則 pH 值為甲＞乙', 'If Kw = 1.0×10⁻¹³ at 80°C, 甲 has pH 6.5 and 乙 has [OH⁻] = 1.0×10⁻⁷ M, then pH of 甲 > 乙'),
        L('市售小蘇打的水溶液為酸性', 'A baking-soda solution is acidic'),
        L('將酚酞指示劑滴入 pH 值為 12.0 的無色水溶液時，水溶液仍呈無色', 'Phenolphthalein added to a colorless pH 12.0 solution stays colorless')],
      hint: L('高溫時中性的 pH 小於 7。混合題先算 H⁺ 與 OH⁻ 的莫耳數。', 'At high temperature neutral pH is below 7. For mixing, count moles first.'),
      sol: [
        L('(A) 對：80°C 中性的 pH 小於 7，pH 7 代表 [OH⁻] 較多。', '(A) True: neutral pH at 80°C is below 7, so pH 7 has excess OH⁻.'),
        L('(B) 錯：H⁺ = 0.1 × 0.01 = 10⁻³ mol，OH⁻ = 1 × 0.001 = 10⁻³ mol，恰好中和。', '(B) False: 10⁻³ mol H⁺ and 10⁻³ mol OH⁻ neutralize exactly.'),
        L('(C) 對：依題目的 Kw，乙 [H⁺] = 10⁻¹³ ÷ 10⁻⁷ = 10⁻⁶ M，pH 6，小於甲的 6.5。', '(C) True: with the given Kw, 乙 has [H⁺] = 10⁻⁶ M, pH 6 < 6.5.'),
        L('(D) 錯：小蘇打水溶液呈弱鹼性。(E) 錯：pH 12 時酚酞呈紅色。', '(D) False: it is weakly basic. (E) False: phenolphthalein is red at pH 12.'),
        L('補充：實際 80°C 的 Kw 約 2.5×10⁻¹³；(C) 的 1.0×10⁻¹³ 是題目給定值（接近 60°C）。用實際值算，答案不變。', 'Note: the measured Kw at 80°C is about 2.5×10⁻¹³; 1.0×10⁻¹³ is the value given in the question (close to 60°C). The answer is unchanged either way.')]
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
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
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
  window.HSC20Exam = {data: DATA, render};
  render();
})();
