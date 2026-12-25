/* 化13 有機化合物與聚合物：臺中一中科學班考題解析卡（原題、五選項）。樣式與行為照化2樣板。由原題文字整理。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('本題沒有官方公布答案，答案與解析為本站推導，請老師確認。', 'No official key was published; this answer is our own derivation.');
  const IMG = (f, zh) => () => `<img src="assets/hs_chem_27/${f}" alt="${zh}" loading="lazy" style="display:block;max-width:100%;height:auto;margin:12px auto;border-radius:12px;background:#f6f3ea">`;

  const DATA = {
    tab1: [
      {id: "113-19",
       tag: {"zh": "113 化學・第 19 題・多選", "en": "Year 113 · Q19 · multiple"},
       ans: "AC",
       multi: true,
       own: true,
       q: {"zh": "下圖是石油分餾塔的示意圖，下列敘述，何者正確？", "en": "The figure shows a petroleum fractionating tower. Which statements are correct?"},
       figure: IMG("q113_19_tower.jpg", "石油分餾塔示意圖"),
       opts: [{"zh": "石油分餾的原理是利用物質間作用力的差異進行分離", "en": "Fractionation separates by differences in intermolecular forces"}, {"zh": "分餾後的產物為純物質", "en": "Each fraction is a pure substance"}, {"zh": "分餾後的物質平均分子量以甲處最小", "en": "The average molar mass is smallest at 甲"}, {"zh": "裝置中的 X 之功用為使蒸氣回流，避免蒸氣過快上升", "en": "Part X makes vapour reflux and keeps it from rising too fast"}, {"zh": "石油分餾的過程屬於化學變化", "en": "Fractional distillation is a chemical change"}],
       hint: {"zh": "碳數越多，分子間作用力越大，沸點越高。", "en": "More carbons, stronger forces, higher boiling point."},
       sol: [{"zh": "(A) 對：沸點高低來自分子間作用力大小。", "en": "(A) True: boiling points reflect intermolecular forces."}, {"zh": "(B) 錯：每一餾分仍是多種烴（含異構物）的混合物。", "en": "(B) False: each fraction is a mixture, including isomers."}, {"zh": "(C) 對：最上面的甲沸點最低、碳數最少。", "en": "(C) True: the top fraction boils lowest and has the fewest carbons."}, {"zh": "(D) 泡罩主要是讓上升蒸氣與板上液體充分接觸、部分冷凝，反覆分離；「避免蒸氣過快上升」並非主要功用，故不選（此敘述有爭議，請老師斟酌）。", "en": "(D) Bubble caps mainly force vapour through the liquid so it partly condenses; slowing the vapour is not the point. Not chosen, though debatable."}, {"zh": "(E) 錯：只是汽化與凝結，是物理變化。", "en": "(E) False: only vaporising and condensing, a physical change."}]}
    ],
    tab2: [
      {id: "113-1",
       tag: {"zh": "113 化學・第 1 題・單選", "en": "Year 113 · Q1 · single"},
       ans: "B",
       own: true,
       stem: {"zh": "題組：萊克多巴胺（ractopamine）是一種瘦肉精，結構式如下圖。（C＝12、H＝1、O＝16、N＝14）", "en": "Context: ractopamine is a feed additive; its structure is shown. (C = 12, H = 1, O = 16, N = 14)"},
       q: {"zh": "依據萊克多巴胺的結構式寫出其分子式為何？", "en": "What is the molecular formula of ractopamine?"},
       figure: IMG("q113_01_structure.jpg", "萊克多巴胺結構式"),
       opts: [{"zh": "C₁₈H₂₁NO₃", "en": "C₁₈H₂₁NO₃"}, {"zh": "C₁₈H₂₃NO₃", "en": "C₁₈H₂₃NO₃"}, {"zh": "C₁₈H₂₅NO₃", "en": "C₁₈H₂₅NO₃"}, {"zh": "C₁₆H₂₁NO₃", "en": "C₁₆H₂₁NO₃"}, {"zh": "C₁₆H₁₉NO₃", "en": "C₁₆H₁₉NO₃"}],
       hint: {"zh": "先數碳：兩個苯環 12 個，中間鏈上幾個？", "en": "Count carbons first: two rings give 12; how many in the chain?"},
       sol: [{"zh": "碳：兩個苯環 6＋6，鏈上 6 個（含甲基），共 18。", "en": "C: 6 + 6 in the rings and 6 in the chain including CH₃, total 18."}, {"zh": "氫：苯環上 8 個、三個 -OH 共 3 個、NH 1 個、鏈上 CH、CH₂、CH、CH₃、CH₂、CH₂ 共 11 個，合計 23。", "en": "H: 8 on the rings, 3 on OH, 1 on NH and 11 on the chain: 23."}, {"zh": "用不飽和度驗算：(36＋2＋1−23)÷2＝8＝兩個苯環。", "en": "Check: (36 + 2 + 1 − 23)/2 = 8, the two benzene rings."}]}
    ],
    tab3: [
      {id: "115-18",
       tag: {"zh": "115 化學・第 18 題・多選", "en": "Year 115 · Q18 · multiple"},
       ans: "ABE",
       multi: true,
       q: {"zh": "以下關於有機化合物性質的敘述，哪些是正確的？", "en": "Which statements about organic compounds are correct?"},
       opts: [{"zh": "苯化學式為 C₆H₆，俗稱安息油，具有毒性，能誘發白血病", "en": "Benzene, C₆H₆, is toxic and can cause leukaemia"}, {"zh": "甲苯化學式為 C₆H₅CH₃，與苯性質相似，但毒性較低，可以代替苯作為有機溶劑", "en": "Toluene, C₆H₅CH₃, resembles benzene but is less toxic and can replace it as a solvent"}, {"zh": "甲醇的化學式為 CH₃OH，與乙醇性質相似，可以代替乙醇提供人們飲用", "en": "Methanol, CH₃OH, resembles ethanol and can be drunk in its place"}, {"zh": "甲酸化學式為 HCOOH，為最簡單的有機酸，且為強酸，因此能腐蝕皮膚", "en": "Formic acid, HCOOH, is the simplest organic acid and a strong acid"}, {"zh": "草酸化學式為 (COOH)₂，為最簡單的有機二元酸，有毒性，遇到 Ca²⁺ 能夠產生沉澱", "en": "Oxalic acid, (COOH)₂, is the simplest diacid, is toxic and precipitates with Ca²⁺"}],
       hint: {"zh": "有機酸幾乎都是弱酸；「性質相似」不代表能喝。", "en": "Organic acids are almost all weak; similar properties do not mean drinkable."},
       sol: [{"zh": "(A)(B) 對。", "en": "(A), (B) true."}, {"zh": "(C) 錯：甲醇有毒，誤飲會失明甚至死亡。", "en": "(C) False: methanol is poisonous and can blind or kill."}, {"zh": "(D) 錯：甲酸是弱酸（腐蝕性是另一回事）。", "en": "(D) False: formic acid is a weak acid, although corrosive."}, {"zh": "(E) 對：生成草酸鈣沉澱。", "en": "(E) True: calcium oxalate precipitates."}]},
      {id: "111-14",
       tag: {"zh": "111 化學・第 14 題・多選", "en": "Year 111 · Q14 · multiple"},
       ans: "BC",
       multi: true,
       stem: {"zh": "食品添加劑中，萊克多巴胺（瘦肉精）與塑化劑 DEHP 的結構式如下圖。", "en": "Structures of ractopamine and the plasticiser DEHP are shown."},
       q: {"zh": "下列關於萊克多巴胺與塑化劑 DEHP 的各項敘述，何者正確？", "en": "Which statements are correct?"},
       figure: IMG("q111_14_structures.jpg", "萊克多巴胺與 DEHP 結構式"),
       opts: [{"zh": "萊克多巴胺的結構具有酯基", "en": "Ractopamine has an ester group"}, {"zh": "萊克多巴胺的結構具有酚基、胺基與羥基", "en": "Ractopamine has phenol, amine and hydroxyl groups"}, {"zh": "DEHP 的結構具有酯基", "en": "DEHP has ester groups"}, {"zh": "DEHP 的結構具有酚基", "en": "DEHP has a phenol group"}, {"zh": "添加 15 克的萊克多巴胺於 1 公斤飼料中，則飼料中的萊克多巴胺濃度為 15 ppm", "en": "15 g in 1 kg of feed is 15 ppm"}],
       hint: {"zh": "-OH 接苯環是酚；苯環上掛的是 -COO- 還是 -OH？", "en": "OH on a ring is phenol; is the DEHP ring carrying COO or OH?"},
       sol: [{"zh": "萊克多巴胺：兩個酚基、一個胺基（-NH-）、一個醇的羥基，沒有酯基。", "en": "Ractopamine: two phenols, one amine, one alcohol OH, no ester."}, {"zh": "DEHP：苯環上兩個酯基，沒有 -OH。", "en": "DEHP: two ester groups on the ring, no OH."}, {"zh": "(E) 錯：15 g／1 kg＝15000 ppm。", "en": "(E) False: 15 g per kg is 15 000 ppm."}]},
      {id: "113-3",
       tag: {"zh": "113 化學・第 3 題・多選", "en": "Year 113 · Q3 · multiple"},
       ans: "BD",
       multi: true,
       own: true,
       stem: {"zh": "題組：萊克多巴胺（ractopamine）是一種瘦肉精，結構式如下圖。（C＝12、H＝1、O＝16、N＝14）", "en": "Context: ractopamine is a feed additive; its structure is shown. (C = 12, H = 1, O = 16, N = 14)"},
       q: {"zh": "已知每莫耳羥基（R-OH）可與金屬鈉反應產生 0.5 莫耳氫氣，且萊克多巴胺對水的溶解度為 4100 mg/L。下列敘述哪些正確？", "en": "Each mole of R-OH gives 0.5 mol H₂ with sodium; ractopamine dissolves 4100 mg/L in water. Which are correct?"},
       figure: IMG("q113_01_structure.jpg", "萊克多巴胺結構式"),
       opts: [{"zh": "3.01 公克萊克多巴胺溶於 200 毫升的水中可配得 0.05 M 溶液", "en": "3.01 g in 200 mL of water gives a 0.05 M solution"}, {"zh": "2 毫莫耳的萊克多巴胺與足量的金屬鈉反應可得 3 毫莫耳的氫氣", "en": "2 mmol with excess Na gives 3 mmol H₂"}, {"zh": "依據結構可以判斷萊克多巴胺具有強鹼性", "en": "Its structure shows it is a strong base"}, {"zh": "環與雙鍵各算 1 個不飽和度，可知萊克多巴胺不飽和度為 8", "en": "Counting rings and double bonds, its degree of unsaturation is 8"}, {"zh": "萊克多巴胺對水溶解度相對於食鹽較高", "en": "It is more soluble in water than table salt"}],
       hint: {"zh": "分子量 301；先把溶解度換成 200 mL 最多溶多少。", "en": "Molar mass 301; how much can 200 mL dissolve?"},
       sol: [{"zh": "(A) 錯：3.01 g 需溶於 200 mL，但最多只能溶 0.82 g。", "en": "(A) False: 200 mL dissolves at most 0.82 g."}, {"zh": "(B) 對：每分子 3 個 -OH，2×3×0.5＝3 mmol。", "en": "(B) True: 3 OH per molecule, 2 × 3 × 0.5 = 3 mmol."}, {"zh": "(C) 錯：胺是弱鹼。", "en": "(C) False: amines are weak bases."}, {"zh": "(D) 對：兩個苯環各 4，共 8。", "en": "(D) True: 4 per benzene ring."}, {"zh": "(E) 錯：食鹽約 360 g/L，遠大於 4.1 g/L。", "en": "(E) False: salt dissolves about 360 g/L."}]}
    ],
    tab4: [
      {id: "115-17",
       tag: {"zh": "115 化學・第 17 題・多選", "en": "Year 115 · Q17 · multiple"},
       ans: "ABD",
       multi: true,
       stem: {"zh": "曾經很長一段時間科學家認為實驗室無法人工合成有機化合物，直到 1828 年德國化學家烏拉（Wöhler）意外合成尿素。", "en": "For a long time organic compounds were thought impossible to make in the lab, until Wöhler made urea in 1828."},
       q: {"zh": "以下關於有機化合物結構的敘述，哪些是正確的？", "en": "Which statements about organic structures are correct?"},
       opts: [{"zh": "尿素的化學式為 CO(NH₂)₂", "en": "Urea is CO(NH₂)₂"}, {"zh": "C₅H₁₂ 共有 3 種同分異構物", "en": "C₅H₁₂ has 3 isomers"}, {"zh": "C₄H₈ 共有 3 種同分異構物", "en": "C₄H₈ has 3 isomers"}, {"zh": "蔗糖與麥芽糖互為同分異構物", "en": "Sucrose and maltose are isomers"}, {"zh": "澱粉與纖維素互為同分異構物", "en": "Starch and cellulose are isomers"}],
       hint: {"zh": "C₄H₈ 別忘了環；聚合物的 n 固定嗎？", "en": "Remember rings for C₄H₈; is n fixed in a polymer?"},
       sol: [{"zh": "(C) 錯：鏈狀烯與環烷合計不只 3 種（連順反共 6 種）。", "en": "(C) False: alkenes plus rings give more than 3 (6 counting cis/trans)."}, {"zh": "(D) 對：兩者都是 C₁₂H₂₂O₁₁。", "en": "(D) True: both are C₁₂H₂₂O₁₁."}, {"zh": "(E) 錯：n 不固定，分子式不一定相同。", "en": "(E) False: n varies, so formulas differ."}]},
      {id: "115-19",
       tag: {"zh": "115 化學・第 19 題・多選", "en": "Year 115 · Q19 · multiple"},
       ans: "ACE",
       multi: true,
       q: {"zh": "以下關於聚合物的敘述，哪些是正確的？", "en": "Which statements about polymers are correct?"},
       opts: [{"zh": "澱粉的單體為葡萄糖，遇到碘液會變為深藍色，可被唾液中的澱粉酶催化分解", "en": "Starch is made of glucose, turns dark blue with iodine and is digested by salivary amylase"}, {"zh": "纖維素的單體為果糖，聚合結構與澱粉不同，無法被唾液澱粉酶分解", "en": "Cellulose is made of fructose and cannot be digested by amylase"}, {"zh": "聚氯乙烯（PVC）屬於熱塑性塑膠，故可回收再重複使用", "en": "PVC is thermoplastic and can be recycled"}, {"zh": "HDPE 是具有優異耐熱性、耐化學性、高強度及硬度的熱固性塑膠", "en": "HDPE is a strong, heat-resistant thermosetting plastic"}, {"zh": "蛋白質由胺基酸聚合而成，遇到硝酸會變黃色，因此可以用硝酸檢驗蛋白質的存在", "en": "Protein is made of amino acids and turns yellow with nitric acid, a test for protein"}],
       hint: {"zh": "纖維素和澱粉的單體一樣嗎？聚乙烯加熱會軟化嗎？", "en": "Do cellulose and starch share a monomer? Does polyethylene soften on heating?"},
       sol: [{"zh": "(B) 錯：纖維素的單體也是葡萄糖。", "en": "(B) False: cellulose is also built from glucose."}, {"zh": "(D) 錯：聚乙烯是熱塑性塑膠。", "en": "(D) False: polyethylene is thermoplastic."}, {"zh": "(E) 對（黃蛋白反應；含苯環胺基酸的蛋白質才明顯）。", "en": "(E) True, the xanthoproteic test, clearest for proteins with aromatic amino acids."}]},
      {id: "114-2",
       tag: {"zh": "114 化學・第 2 題・單選", "en": "Year 114 · Q2 · single"},
       ans: "D",
       stem: {"zh": "題組：某一系列的 α-胺基酸，結構依規則變化，前四個如下圖。", "en": "Context: a series of α-amino acids changes regularly; the first four are shown."},
       q: {"zh": "請根據其變化模式，推導出第 10 個胺基酸的分子量為何？", "en": "Find the molar mass of the 10th amino acid."},
       figure: IMG("q114_02_series.jpg", "前四個胺基酸結構式"),
       opts: [{"zh": "131", "en": "131"}, {"zh": "173", "en": "173"}, {"zh": "187", "en": "187"}, {"zh": "201", "en": "201"}, {"zh": "215", "en": "215"}],
       hint: {"zh": "相鄰兩個只差一個 CH₂。", "en": "Neighbours differ by one CH₂."},
       sol: [{"zh": "第 1 個是甘胺酸 C₂H₅NO₂＝75。", "en": "The first is glycine, C₂H₅NO₂ = 75."}, {"zh": "每多一個多一個 CH₂（14）。", "en": "Each step adds CH₂ (14)."}, {"zh": "第 10 個＝75＋9×14＝201。", "en": "The 10th: 75 + 9 × 14 = 201."}]},
      {id: "114-3",
       tag: {"zh": "114 化學・第 3 題・單選", "en": "Year 114 · Q3 · single"},
       ans: "C",
       stem: {"zh": "題組：某一系列的 α-胺基酸，結構依規則變化，前四個如下圖。", "en": "Context: a series of α-amino acids changes regularly; the first four are shown."},
       q: {"zh": "隨著碳數增加，碳的質量百分比將趨近於某一極限值，此極限值約為多少？", "en": "As the chain grows, the mass percentage of carbon approaches what limit?"},
       figure: IMG("q114_02_series.jpg", "前四個胺基酸結構式"),
       opts: [{"zh": "18.7%", "en": "18.7%"}, {"zh": "65.7%", "en": "65.7%"}, {"zh": "85.7%", "en": "85.7%"}, {"zh": "90.2%", "en": "90.2%"}, {"zh": "95.4%", "en": "95.4%"}],
       hint: {"zh": "碳鏈很長時，整個分子幾乎都是 CH₂。", "en": "A very long chain is almost all CH₂."},
       sol: [{"zh": "n 很大時，-NH₂、-COOH 的影響可忽略。", "en": "For large n the end groups hardly matter."}, {"zh": "CH₂ 中碳佔 12÷14＝85.7%。", "en": "In CH₂ carbon is 12/14 = 85.7%."}]}
    ]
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
  window.HSC27Exam = {data: DATA, render};
  render();
})();
