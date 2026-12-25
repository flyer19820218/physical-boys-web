/* 化8 化學平衡與沉澱溶解：臺中一中科學班考題解析卡（原題、五選項）。樣式與行為照化2樣板。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = OFFICIAL;

  const LC = L('題組：以下為化學平衡相關問題，請根據勒沙特列原理回答。', 'Context: answer these chemical equilibrium questions using Le Chatelier\'s principle.');
  const N2O4 = 'N₂O₄(g) ⇌ 2NO₂(g)';
  const CACO = 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)';

  const DATA = {
    tab2: [{
      id: '115-15', tag: L('115 學年度｜化學科第 15 題（多選）', '115 · Chemistry Q15 (multiple answers)'), ans: 'ABCDE', multi: true, stem: LC,
      q: L(N2O4 + '，ΔH ＞ 0，其中 N₂O₄(g) 無色，NO₂(g) 為紅棕色，今於密閉系統中加入 1 mole NO₂(g) 後達成上述平衡，關於此平衡系之各項操作後的系統顏色，哪些是正確的？',
        N2O4 + ', ΔH > 0. N₂O₄ is colourless and NO₂ red-brown. 1 mole of NO₂(g) is put in a closed system and reaches equilibrium. Which statements about the colour after each change are correct?'),
      opts: [
        L('定溫下加壓，則系統顏色變深', 'Compress at constant T: the colour deepens'),
        L('定溫下減壓，則系統顏色變淺', 'Decompress at constant T: the colour pales'),
        L('定容下升高溫度，則顏色變深', 'Heat at constant V: the colour deepens'),
        L('定溫定容下再加入 1 mole NO₂(g) 達平衡後，則顏色變深', 'Add 1 mole NO₂ at constant T, V: after equilibrium it is darker'),
        L('定溫定容下再加入 0.5 mole N₂O₄(g) 達平衡後，則顏色變深', 'Add 0.5 mole N₂O₄ at constant T, V: after equilibrium it is darker')],
      hint: L('顏色深淺只看 NO₂ 的濃度。每個選項都問自己：最後 [NO₂] 比原來大還是小？', 'Colour depends on [NO₂] only. For each change, is the final [NO₂] higher or lower than before?'),
      sol: [
        L('(A) 加壓＝壓縮體積：[NO₂] 先變大，平衡左移只抵消一部分，最後 [NO₂] 仍比原來大，顏色變深。<b>正確</b>。', '(A) Compressing raises [NO₂]; the left shift only partly undoes it, so it stays darker. <b>Correct</b>.'),
        L('(B) 減壓＝擴大體積：[NO₂] 先變小，右移只補回一部分，顏色變淺。<b>正確</b>。', '(B) Expanding lowers [NO₂]; the right shift restores only part, so it is paler. <b>Correct</b>.'),
        L('(C) ΔH ＞ 0，右向吸熱。升溫向右，NO₂ 增加，顏色變深。<b>正確</b>。', '(C) Forward is endothermic, so heating shifts right: darker. <b>Correct</b>.'),
        L('(D) 加入 NO₂，一部分結合成 N₂O₄，但最後 [NO₂] 仍比原來大。<b>正確</b>。', '(D) Some added NO₂ pairs up, but [NO₂] still ends higher. <b>Correct</b>.'),
        L('(E) 加入 N₂O₄，一部分分解出 NO₂，[NO₂] 變大。<b>正確</b>。', '(E) Some added N₂O₄ splits, raising [NO₂]. <b>Correct</b>.'),
        L('本題顏色以濃度判斷（從容器側面看）。答案 <b>(A)(B)(C)(D)(E)</b>。', 'Colour is judged by concentration (viewed from the side). Answer: <b>(A)(B)(C)(D)(E)</b>.')]
    }],
    tab3: [{
      id: '115-16', tag: L('115 學年度｜化學科第 16 題（多選）', '115 · Chemistry Q16 (multiple answers)'), ans: 'E', multi: true, stem: LC,
      q: L(CACO + '，ΔH ＞ 0，此反應需要加熱才能讓 CaCO₃(s) 進行分解，今於密閉系統中加入 1 mole CaCO₃(s) 並加熱分解達成上述平衡，關於此平衡系之各項操作後的系統壓力，哪些是正確的？',
        CACO + ', ΔH > 0. 1 mole of CaCO₃(s) is heated in a closed system until this equilibrium is reached. Which statements about the pressure after each change are correct?'),
      opts: [
        L('定溫下壓縮容器體積達新平衡，則系統壓力變大', 'Compress at constant T: the new pressure is larger'),
        L('定溫下擴大容器體積達新平衡，則系統壓力變小', 'Expand at constant T: the new pressure is smaller'),
        L('定溫定容下再加入 0.1 mole CaCO₃(s) 達平衡，則系統壓力變大', 'Add 0.1 mole CaCO₃ at constant T, V: the pressure rises'),
        L('定溫定容下再加入 0.1 mole CaO(s) 達平衡，則系統壓力變小', 'Add 0.1 mole CaO at constant T, V: the pressure falls'),
        L('定容下將系統升高溫度達新平衡，則系統壓力變大', 'Raise the temperature at constant V: the pressure rises')],
      hint: L('寫出 K：固體不列入，只剩 [CO₂]。K 只隨什麼改變？', 'Write K: solids are left out, leaving [CO₂]. What alone changes K?'),
      sol: [
        L('K ＝ [CO₂]，Kₚ ＝ CO₂ 的壓力。只要兩種固體都還在，定溫下壓力固定。', 'K = [CO₂] and Kₚ = P(CO₂): while both solids remain, pressure is fixed at constant T.'),
        L('(A)(B) 改體積後，反應左移或右移，把壓力帶回原值。<b>錯</b>。', '(A)(B) The reaction shifts until the pressure returns to its old value. <b>Wrong</b>.'),
        L('(C)(D) 固體量改變不影響平衡。<b>錯</b>。', '(C)(D) The amount of solid does not matter. <b>Wrong</b>.'),
        L('(E) 正反應吸熱，升溫使 K 變大，CO₂ 壓力變大。<b>正確</b>。答案 <b>(E)</b>。', '(E) Forward is endothermic, so heating raises K and the pressure. <b>Correct</b>. Answer: <b>(E)</b>.')]
    }, {
      id: '111-15', tag: L('111 學年度｜化學科第 15 題', '111 · Chemistry Q15'), ans: 'BD', multi: true,
      q: L('下列有關化學平衡的敘述何者正確？', 'Which statements about chemical equilibrium are correct?'),
      opts: [
        L('K₂Cr₂O₇ 溶於強酸溶液中，達平衡時溶液呈黃色', 'K₂Cr₂O₇ in strong acid: yellow at equilibrium'),
        L('K₂CrO₄ 溶於強鹼溶液中，達平衡時溶液呈黃色', 'K₂CrO₄ in strong base: yellow at equilibrium'),
        L('密閉容器內的 ' + N2O4 + ' 之平衡系中，於定溫時，縮小該密閉容器體積，則反應會向右移動以達新平衡', N2O4 + ', constant T: shrinking the vessel shifts it to the right'),
        L('密閉容器內的 ' + N2O4 + ' 之平衡系中，於定溫時，縮小該密閉容器體積，達新平衡時 NO₂ 的體積莫耳濃度比原平衡系大', N2O4 + ', constant T: after shrinking the vessel, [NO₂] ends higher than before'),
        L('密閉容器內的 ' + CACO + ' 之平衡系中，於定溫時，縮小該密閉容器體積，達新平衡時 CO₂ 的體積莫耳濃度會變大', CACO + ', constant T: after shrinking the vessel, [CO₂] ends higher')],
      hint: L('(A)(B) 想想酸鹼讓哪一邊變多；(C)(D) 分清楚「移動方向」和「最後濃度」；(E) 看 K。', '(A)(B): which side does acid or base favour? (C)(D): separate shift direction from final concentration. (E): look at K.'),
      sol: [
        L('(A) 強酸中以橙色的 Cr₂O₇²⁻ 為主。<b>錯</b>。(B) 強鹼中以黃色的 CrO₄²⁻ 為主。<b>正確</b>。', '(A) Strong acid favours orange Cr₂O₇²⁻. <b>Wrong</b>. (B) Strong base favours yellow CrO₄²⁻. <b>Correct</b>.'),
        L('(C) 壓縮後向氣體莫耳數少的左邊移動。<b>錯</b>。(D) 左移只抵消一部分，[NO₂] 仍比原來大。<b>正確</b>。', '(C) Compression shifts left, to fewer moles. <b>Wrong</b>. (D) The shift only partly undoes it, so [NO₂] stays higher. <b>Correct</b>.'),
        L('(E) K ＝ [CO₂]，定溫下不變。<b>錯</b>。答案 <b>(B)(D)</b>。', '(E) K = [CO₂] is unchanged at constant T. <b>Wrong</b>. Answer: <b>(B)(D)</b>.')]
    }],
    tab4: [{
      id: '111-03', tag: L('111 學年度｜化學科第 3 題', '111 · Chemistry Q3'), ans: 'E',
      q: L('在測定水溶液的導電裝置中，盛有硫酸銅溶液，通電時燈泡會發亮，若慢慢加入某物質，燈泡漸變暗，直到幾乎熄滅，再繼續加入該物質，燈泡又發亮，則所加入的物質可能為下列何者？',
        'A conductivity tester holds copper sulfate solution and the bulb glows. As a substance is slowly added the bulb dims until almost out, then brightens again as more is added. Which could it be?'),
      opts: [L('鋅粉', 'Zinc powder'), L('硝酸鉀', 'Potassium nitrate'), L('鹽酸', 'Hydrochloric acid'), L('碳酸鈣', 'Calcium carbonate'), L('氫氧化鋇', 'Barium hydroxide')],
      hint: L('要先暗：得讓兩種離子都離開溶液。', 'To dim, both ions must leave the solution.'),
      sol: [
        L('Ba(OH)₂ 和 CuSO₄ 生成 Cu(OH)₂ 和 BaSO₄ 兩種沉澱，離子越來越少，燈變暗；恰好完全反應時幾乎熄滅。', 'Ba(OH)₂ and CuSO₄ form two precipitates, Cu(OH)₂ and BaSO₄: ions vanish and the bulb dims to almost nothing at exact reaction.'),
        L('再加 Ba(OH)₂，多出的 Ba²⁺、OH⁻ 留在水中，燈又亮。', 'Extra Ba(OH)₂ leaves Ba²⁺ and OH⁻ in solution, so it brightens again.'),
        L('鋅粉只是把 Cu²⁺ 換成 Zn²⁺；硝酸鉀、鹽酸增加離子；碳酸鈣幾乎不溶。答案 <b>(E)</b>。', 'Zinc merely swaps Cu²⁺ for Zn²⁺; KNO₃ and HCl add ions; CaCO₃ barely dissolves. Answer: <b>(E)</b>.')]
    }],
    tab5: [{
      id: '115-02', tag: L('115 學年度｜化學科第 2 題（多選）', '115 · Chemistry Q2 (multiple answers)'), ans: 'ADE', multi: true,
      stem: L('題組：碳酸鎂在攀岩運動中常被用作止滑粉，以吸收汗水並增加摩擦力，然而市售碳酸鎂粉末常含有少量結晶水。（原子量 Mg = 24）',
        'Context: climbers use magnesium carbonate as chalk to absorb sweat; commercial powder often contains water of crystallisation. (Mg = 24)'),
      q: L('小中上網搜尋得知純碳酸鎂在水中的溶解度 s（單位 M（莫耳/公升））可由方程式 MgCO₃(s) → Mg²⁺ + CO₃²⁻ 計算求得，且已知 25 ℃ 時 s² = 4×10⁻⁶。下列敘述何者正確？',
        'The solubility s (in mol/L) of pure MgCO₃ follows from MgCO₃(s) → Mg²⁺ + CO₃²⁻, with s² = 4×10⁻⁶ at 25 ℃. Which statements are correct?'),
      opts: [
        L('25 ℃ 時 100 克水中能溶解的碳酸鎂質量小於 20 毫克', 'At 25 ℃, under 20 mg dissolves in 100 g of water'),
        L('酸性溶液中碳酸鎂的溶解度會下降', 'Its solubility falls in acidic solution'),
        L('水中加入碳酸鈉不影響碳酸鎂在水中的溶解度', 'Adding Na₂CO₃ does not affect its solubility'),
        L('25 ℃ 時碳酸鎂水溶液的 pH 值大於 7', 'At 25 ℃ its solution has pH above 7'),
        L('通入二氧化碳會增加碳酸鎂固體的溶解量', 'Bubbling CO₂ increases how much solid dissolves')],
      hint: L('先算 s，再把 100 克水看成約 0.1 L。式量 MgCO₃ = 84。', 'Find s, treat 100 g of water as about 0.1 L, and use M = 84.'),
      sol: [
        L('s = 2×10⁻³ M。0.1 L 溶 2×10⁻⁴ mol，× 84 = 0.0168 g = 16.8 mg ＜ 20 mg。(A) <b>正確</b>。', 's = 2×10⁻³ M, so 0.1 L holds 2×10⁻⁴ mol = 16.8 mg &lt; 20 mg. (A) <b>Correct</b>.'),
        L('(B) 酸的 H⁺ 把 CO₃²⁻ 拿走，平衡右移，溶解度上升。<b>錯</b>。(C) 同離子效應使溶解度下降。<b>錯</b>。', '(B) Acid removes CO₃²⁻, so solubility rises. <b>Wrong</b>. (C) The common ion lowers it. <b>Wrong</b>.'),
        L('(D) CO₃²⁻ 水解生成 OH⁻，pH ＞ 7。<b>正確</b>。', '(D) CO₃²⁻ hydrolyses to give OH⁻, so pH &gt; 7. <b>Correct</b>.'),
        L('(E) MgCO₃ + CO₂ + H₂O → Mg²⁺ + 2HCO₃⁻，溶解量增加。<b>正確</b>。答案 <b>(A)(D)(E)</b>。', '(E) MgCO₃ + CO₂ + H₂O → Mg²⁺ + 2HCO₃⁻: more dissolves. <b>Correct</b>. Answer: <b>(A)(D)(E)</b>.')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const esc = s => s;

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.multi || q.ans.length > 1;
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
      if (!q.multi && q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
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
  window.HSC17Exam = {data: DATA, render};
  render();
})();
