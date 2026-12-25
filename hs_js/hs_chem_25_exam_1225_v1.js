/* 化14 物質性質、反應與鑑定：臺中一中科學班考題解析卡（原題、五選項）。樣式與行為照化2樣板。由原題文字整理。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('本題沒有官方公布答案，答案與解析為本站推導，請老師確認。', 'No official key was published; this answer is our own derivation.');
  const IMG = (f, zh) => () => `<img src="assets/hs_chem_25/${f}" alt="${zh}" loading="lazy" style="display:block;max-width:100%;height:auto;margin:12px auto;border-radius:12px;background:#f6f3ea">`;

  const DATA = {
    tab2: [
      {id: "112-1",
       tag: {"zh": "112 化學・第 1 題・單選", "en": "Year 112 · Q1 · single"},
       ans: "C",
       q: {"zh": "下列哪一項反應無法產生氫氣？", "en": "Which reaction cannot produce hydrogen?"},
       opts: [{"zh": "鋅與稀鹽酸反應", "en": "Zinc with dilute hydrochloric acid"}, {"zh": "水蒸氣通過灼熱的煤焦", "en": "Steam over red-hot coke"}, {"zh": "氧化鈉加水", "en": "Sodium oxide with water"}, {"zh": "電解濃食鹽水", "en": "Electrolysis of concentrated brine"}, {"zh": "氫化鈣加水", "en": "Calcium hydride with water"}],
       hint: {"zh": "哪一個反應前後沒有氧化數改變？", "en": "Which one has no change in oxidation number?"},
       sol: [{"zh": "Na₂O ＋ H₂O → 2NaOH，沒有氣體。", "en": "Na₂O + H₂O → 2NaOH, no gas."}, {"zh": "其他四個反應都放出 H₂。", "en": "The other four all release H₂."}]},
      {id: "111-17",
       tag: {"zh": "111 化學・第 17 題・多選", "en": "Year 111 · Q17 · multiple"},
       ans: "BC",
       multi: true,
       q: {"zh": "下列各組的二種物質混合，何者沒有反應產生？", "en": "Which mixtures give no reaction?"},
       opts: [{"zh": "NH₄Cl(aq) ＋ NaOH(aq)", "en": "NH₄Cl(aq) ＋ NaOH(aq)"}, {"zh": "Ni(s) ＋ Zn(NO₃)₂(aq)", "en": "Ni(s) ＋ Zn(NO₃)₂(aq)"}, {"zh": "CH₃OCH₃(l) ＋ Na(s)", "en": "CH₃OCH₃(l) ＋ Na(s)"}, {"zh": "NaHCO₃(s) ＋ H₂SO₄(aq)", "en": "NaHCO₃(s) ＋ H₂SO₄(aq)"}, {"zh": "Cl₂(g) ＋ KBr(aq)", "en": "Cl₂(g) ＋ KBr(aq)"}],
       hint: {"zh": "比活性；看有沒有 O-H。", "en": "Compare reactivity; look for an O-H bond."},
       sol: [{"zh": "(A) 生成 NH₃；(D) 生成 CO₂；(E) 置換出 Br₂。", "en": "(A) gives NH₃, (D) gives CO₂, (E) releases Br₂."}, {"zh": "(B) 鎳的活性比鋅小，換不出鋅。", "en": "(B) Nickel is less reactive than zinc."}, {"zh": "(C) 醚沒有 O-H，不與鈉反應。", "en": "(C) An ether has no O-H, so sodium does nothing."}]}
    ],
    tab3: [
      {id: "111-7",
       tag: {"zh": "111 化學・第 7 題・單選", "en": "Year 111 · Q7 · single"},
       ans: "D",
       stem: {"zh": "一瓶藥品標籤脫落，已知是 KCl、NH₄NO₃、CaCO₃、BaCl₂、CuSO₄ 其中一種。", "en": "A bottle lost its label. It is one of KCl, NH₄NO₃, CaCO₃, BaCl₂ or CuSO₄."},
       q: {"zh": "它是白色粉末、易溶於水；水溶液加入硝酸銀或稀硫酸都產生白色沉澱。此藥品最可能是哪一個？", "en": "It is a white, soluble powder whose solution gives a white precipitate with AgNO₃ and with dilute H₂SO₄. Which is it?"},
       opts: [{"zh": "KCl", "en": "KCl"}, {"zh": "NH₄NO₃", "en": "NH₄NO₃"}, {"zh": "CaCO₃", "en": "CaCO₃"}, {"zh": "BaCl₂", "en": "BaCl₂"}, {"zh": "CuSO₄", "en": "CuSO₄"}],
       hint: {"zh": "需要同時含有哪種陽離子和陰離子？", "en": "Which cation and which anion must it contain?"},
       sol: [{"zh": "加 AgNO₃ 生白色沉澱 → 含 Cl⁻（AgCl）。", "en": "White with AgNO₃ → Cl⁻ (AgCl)."}, {"zh": "加稀硫酸生白色沉澱 → 含 Ba²⁺（BaSO₄）。", "en": "White with H₂SO₄ → Ba²⁺ (BaSO₄)."}, {"zh": "所以是 BaCl₂。", "en": "So it is BaCl₂."}]}
    ],
    tab4: [
      {id: "115-4",
       tag: {"zh": "115 化學・第 4 題・單選", "en": "Year 115 · Q4 · single"},
       ans: "A",
       stem: {"zh": "化學反應可由反應前後的現象改變來判斷物質變化，但有時也可能被表面現象誤導。", "en": "Changes in appearance reveal reactions, but they can also mislead."},
       q: {"zh": "下列有關反應現象的說明，何者錯誤？", "en": "Which explanation is wrong?"},
       opts: [{"zh": "濃硝酸在室溫下可用鋁罐儲存，說明鋁與濃硝酸不反應", "en": "Aluminium can hold concentrated nitric acid, so they do not react"}, {"zh": "濃硫酸滴在蔗糖上使蔗糖發黑，說明濃硫酸具有脱水性", "en": "Sulfuric acid blackens sugar, showing it dehydrates"}, {"zh": "生石灰溶於水時溫度升高，說明此為放熱反應", "en": "Quicklime warms water, so the reaction is exothermic"}, {"zh": "透明玻璃瓶裝濃硝酸照光後變黃，說明濃硝酸不穩定", "en": "Nitric acid yellows in light, so it is unstable"}, {"zh": "CuSO₄ ＋ H₂S → CuS ＋ H₂SO₄ 生成黑色固體，說明 CuS 難溶於水也不溶於稀硫酸", "en": "Black CuS forms from CuSO₄ and H₂S, so CuS dissolves in neither water nor dilute acid"}],
       hint: {"zh": "「能儲存」和「完全沒反應」是同一件事嗎？", "en": "Is “can be stored” the same as “no reaction”?"},
       sol: [{"zh": "(A) 錯：鋁表面發生反應生成緻密氧化膜（鈍化），阻止繼續反應。", "en": "(A) Wrong: it reacts at once, forming a protective oxide film."}, {"zh": "其餘敘述的推論都正確。", "en": "The other inferences are sound."}]},
      {id: "111-18",
       tag: {"zh": "111 化學・第 18 題・多選", "en": "Year 111 · Q18 · multiple"},
       ans: "ACD",
       multi: true,
       q: {"zh": "下列有關試劑儲存處理以及簡單實驗室鑑別方法之敘述，哪些正確？", "en": "Which statements about storage and simple tests are correct?"},
       opts: [{"zh": "未用完之金屬鈉粒，應先以酒精處理，待完全作用後再倒入水槽", "en": "Leftover sodium should be reacted away with ethanol before going down the sink"}, {"zh": "可以利用含碘離子的水溶液檢驗澱粉的存在", "en": "A solution containing iodide ions can test for starch"}, {"zh": "透明玻璃瓶可用來儲存濃硫酸，卻不可用來儲存硝酸", "en": "A clear glass bottle suits concentrated sulfuric acid but not nitric acid"}, {"zh": "酸鹼滴定時，NaOH 標準溶液不可事先配製，主要因為 NaOH 會吸收空氣中的 CO₂", "en": "A standard NaOH solution should not be prepared long ahead because it absorbs CO₂"}, {"zh": "白磷易與空氣中的氧氣反應，所以常儲存於汽油中", "en": "White phosphorus reacts with air, so it is kept in petrol"}],
       hint: {"zh": "I₂ 和 I⁻ 一樣嗎？白磷能溶在汽油裡嗎？", "en": "Are I₂ and I⁻ the same? Does phosphorus dissolve in petrol?"},
       sol: [{"zh": "(A) 對：酒精與鈉反應溫和。", "en": "(A) True: ethanol reacts gently with sodium."}, {"zh": "(B) 錯：使澱粉變藍的是 I₂（在 KI 溶液中），單獨的 I⁻ 不行。", "en": "(B) False: starch needs I₂, not iodide alone."}, {"zh": "(C) 對：硝酸照光會分解。", "en": "(C) True: nitric acid decomposes in light."}, {"zh": "(D) 依官方答案為對：久置會吸收 CO₂ 而改變濃度，使用前要標定（說法偏絕對：密封並重新標定即可使用）。", "en": "(D) True per the key: CO₂ changes the concentration (phrased absolutely; a sealed, restandardised solution is usable)."}, {"zh": "(E) 錯：白磷保存在水中。", "en": "(E) False: it is kept under water."}]}
    ],
    tab5: [
      {id: "113-18",
       tag: {"zh": "113 化學・第 18 題", "en": "Year 113 · Q18"},
       ans: "E",
       own: true,
       stem: {"zh": "「化學多米諾實驗」利用反應產生氣體的壓力，使多個反應依次發生。E 裝有綠色的溴百里酚藍（pH<6.0 黃色、pH>7.6 藍色），F 裝有足量澄清石灰水，各裝置氣密良好。A～D 可裝：甲 碳酸氫鈉粉末、乙 鋁粉、丙 二氧化錳粉末、丁 碳酸鈣粉末、戊 鹽酸、己 3% 雙氧水、庚 氫氧化鈉水溶液。", "en": "A chemical domino uses gas pressure to trigger reactions in turn. E holds green bromothymol blue (yellow below pH 6.0, blue above 7.6); F holds limewater. A–D may hold: 甲 NaHCO₃, 乙 Al powder, 丙 MnO₂, 丁 CaCO₃, 戊 HCl, 己 3% H₂O₂, 庚 NaOH(aq)."},
       q: {"zh": "若反應啟動後，指示劑試管出現黃色（原題寫「F 試管」，依圖應為 E 試管），則 A～D 的藥品依序為何？", "en": "If the indicator turns yellow (the paper says tube F; the figure shows it must be E), what are A to D in order?"},
       figure: IMG("q113_18_apparatus.jpg", "化學多米諾裝置圖"),
       opts: [{"zh": "戊乙己甲", "en": "戊乙己甲"}, {"zh": "庚乙戊丁", "en": "庚乙戊丁"}, {"zh": "己丙戊乙", "en": "己丙戊乙"}, {"zh": "庚丙戊甲", "en": "庚丙戊甲"}, {"zh": "己丙戊甲", "en": "己丙戊甲"}],
       hint: {"zh": "黃色代表最後的氣體是酸性的；C 是液體、D 是固體。", "en": "Yellow means an acidic gas at the end; C is liquid, D solid."},
       sol: [{"zh": "A、B：己（雙氧水）滴入丙（MnO₂）產生 O₂。", "en": "A, B: H₂O₂ onto MnO₂ releases O₂."}, {"zh": "O₂ 的壓力把 C 的戊（鹽酸）壓進 D。", "en": "The O₂ pressure pushes HCl from C into D."}, {"zh": "D 放甲（NaHCO₃），與鹽酸產生 CO₂，使指示劑變黃、石灰水混濁。", "en": "NaHCO₃ in D releases CO₂: the indicator turns yellow and limewater clouds."}]},
      {id: "111-20",
       tag: {"zh": "111 化學・第 20 題・多選", "en": "Year 111 · Q20 · multiple"},
       ans: "BCDE",
       multi: true,
       stem: {"zh": "甲乙丙丁為四種實驗室常見氯化物，甲為家庭常用的調味料。（方程式皆未平衡）<br>I：Cl₂ ＋ NaOH → 甲 ＋ 乙 ＋ H₂O（常溫）<br>II：甲 ＋ H₂SO₄ → 丙 ＋ Na₂SO₄<br>III：CaCO₃ ＋ 丙 → 丁 ＋ CO₂ ＋ H₂O<br>IV：丁 ＋ NaOH → Ca(OH)₂ ＋ 甲", "en": "甲–丁 are common chlorine compounds; 甲 is a kitchen seasoning. (Unbalanced.)<br>I: Cl₂ + NaOH → 甲 + 乙 + H₂O (room temp.)<br>II: 甲 + H₂SO₄ → 丙 + Na₂SO₄<br>III: CaCO₃ + 丙 → 丁 + CO₂ + H₂O<br>IV: 丁 + NaOH → Ca(OH)₂ + 甲"},
       q: {"zh": "下列敘述哪些正確？", "en": "Which statements are correct?"},
       opts: [{"zh": "乙可能是 HCl", "en": "乙 may be HCl"}, {"zh": "四個方程式中，只有 I 是氧化還原反應", "en": "Only reaction I is a redox reaction"}, {"zh": "乙是 NaClO，是強氧化劑，可當漂白劑", "en": "乙 is NaClO, a strong oxidiser used as bleach"}, {"zh": "丙的水溶液是實驗室常見的單質子強酸", "en": "丙 in water is a common strong monoprotic acid"}, {"zh": "反應 III 不需要加熱，室溫下即能迅速發生", "en": "Reaction III is fast at room temperature without heating"}],
       hint: {"zh": "甲是食鹽，從它往前後推。", "en": "甲 is table salt; work outwards from it."},
       sol: [{"zh": "甲＝NaCl、乙＝NaClO、丙＝HCl、丁＝CaCl₂。", "en": "甲 = NaCl, 乙 = NaClO, 丙 = HCl, 丁 = CaCl₂."}, {"zh": "(A) 錯：鹼性溶液中生成的是 NaClO。", "en": "(A) False: in alkali the product is NaClO."}, {"zh": "(B)(C)(D)(E) 正確。", "en": "(B), (C), (D), (E) are true."}]}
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
  window.HSC25Exam = {data: DATA, render};
  render();
})();
