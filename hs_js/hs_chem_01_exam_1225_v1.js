/* 化1 原子、同位素與週期表：臺中一中科學班考題解析卡。介面沿用化2 樣板（hs_chem_02_exam_1225_v1.js）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  // 115-11 題組附表：元素週期表前 54 號（照原題重畫）
  const ptable = () => {
    const rows = [
      [[1, 1], [2, 18]],
      [[3, 1], [4, 2], [5, 13], [6, 14], [7, 15], [8, 16], [9, 17], [10, 18]],
      [[11, 1], [12, 2], [13, 13], [14, 14], [15, 15], [16, 16], [17, 17], [18, 18]],
      Array.from({length: 18}, (_, i) => [19 + i, i + 1]),
      Array.from({length: 18}, (_, i) => [37 + i, i + 1])
    ];
    let s = '<svg viewBox="0 0 940 264" style="max-width:940px" role="img" aria-label="Periodic table, atomic numbers 1 to 54">';
    rows.forEach((row, r) => row.forEach(([z, g]) => {
      const x = 2 + (g - 1) * 52, y = 2 + r * 52;
      s += `<rect x="${x}" y="${y}" width="52" height="52" fill="none" stroke="#a3b8b0" stroke-width="2"/><text x="${x + 26}" y="${y + 35}">${z}</text>`;
    }));
    return s + '</svg>';
  };

  const CHLORINE = L(
    '【19-20 為題組】氯為自然界中常見的元素，氯有兩種同位素：<sup>35</sup>Cl（原子量 34.97）及 <sup>37</sup>Cl（原子量 36.97），在週期表中查到氯的原子量顯示為 35.46。氯通常以化合物的形式存在，實驗室中常見的氯化物有：NaCl、HCl、NaClO、CaCl<sub>2</sub>、HClO<sub>4</sub>、KClO<sub>3</sub>…等。',
    'Context (Q19–20): chlorine has two isotopes, <sup>35</sup>Cl (atomic mass 34.97) and <sup>37</sup>Cl (36.97). The periodic table lists chlorine as 35.46. It usually occurs in compounds such as NaCl, HCl, NaClO, CaCl<sub>2</sub>, HClO<sub>4</sub> and KClO<sub>3</sub>.');

  const DATA = {
    tab1: [{
      id: '114-04', tag: L('114 學年度｜化學科第 4 題', '114 · Chemistry Q4'), ans: 'E',
      q: L('常見的物質的分類包含：元素、化合物及混合物。某條件下，5 mL 的氣態物質 X 中含有 1.08×10<sup>10</sup> 個分子，而這些分子中含有 3.24×10<sup>10</sup> 個原子。則由以上條件，關於此氣態物質 X 的組成敘述正確的為何？',
        'Matter is classified as elements, compounds and mixtures. Under certain conditions, 5 mL of gas X holds 1.08×10<sup>10</sup> molecules containing 3.24×10<sup>10</sup> atoms. Which statement about X is correct?'),
      opts: [L('必定只可能為元素', 'It can only be an element'), L('必定只可能為化合物', 'It can only be a compound'),
        L('必定只可能為混合物', 'It can only be a mixture'), L('必不可能只為元素', 'It cannot be just an element'),
        L('可能為元素、化合物或混合物', 'It may be an element, a compound or a mixture')],
      hint: L('平均每個分子有幾個原子？想想看哪些氣體符合。', 'How many atoms per molecule on average? Which gases fit?'),
      sol: [
        L('3.24×10<sup>10</sup> ÷ 1.08×10<sup>10</sup> = 3，平均每個分子含 3 個原子。', '3.24×10<sup>10</sup> ÷ 1.08×10<sup>10</sup> = 3 atoms per molecule on average.'),
        L('元素可以：O<sub>3</sub>。化合物可以：CO<sub>2</sub>、H<sub>2</sub>O。', 'An element fits: O<sub>3</sub>. A compound fits: CO<sub>2</sub> or H<sub>2</sub>O.'),
        L('混合物也可以：等分子數的 O<sub>2</sub>（2 個原子）與 NH<sub>3</sub>（4 個原子），平均仍是 3。故選 <b>E</b>。', 'A mixture fits too: equal numbers of O<sub>2</sub> (2 atoms) and NH<sub>3</sub> (4 atoms) average 3. Choose <b>E</b>.')]
    }],
    tab4: [{
      id: '111-19', tag: L('111 學年度｜化學科第 19 題', '111 · Chemistry Q19'), ans: 'E', stem: CHLORINE,
      q: L('下列敘述何者<u>不正確</u>？', 'Which statement is <u>incorrect</u>?'),
      opts: [L('在自然界原子量為 35.46 之氯原子並不存在', 'No chlorine atom with atomic mass 35.46 exists in nature'),
        L('不論是 <sup>35</sup>Cl 或 <sup>37</sup>Cl 價電子均填入 M 殼層', 'In both <sup>35</sup>Cl and <sup>37</sup>Cl the valence electrons are in the M shell'),
        L('<sup>37</sup>Cl 與 <sup>35</sup>Cl 的化學性質相同', '<sup>37</sup>Cl and <sup>35</sup>Cl have the same chemical properties'),
        L('所有元素的質量數必為正整數', 'Every mass number is a positive integer'),
        L('自然界中存在的氯分子（Cl<sub>2</sub>）最接近其分子量之整數可能有 70、71 及 74', 'Natural Cl<sub>2</sub> molecules may have masses closest to the integers 70, 71 and 74')],
      hint: L('一個 Cl<sub>2</sub> 分子由兩個原子組成，把所有配法列出來。', 'A Cl<sub>2</sub> molecule has two atoms: list every pairing.'),
      sol: [
        L('35.46 是兩種同位素依含量算出的加權平均，沒有任何一個氯原子是這個質量。', '35.46 is the abundance-weighted average; no single atom has this mass.'),
        L('氯的電子排列是 2、8、7，價電子在 M 殼層；同位素只差中子數，化學性質相同。質量數＝質子數＋中子數，必為正整數。', 'Cl is 2, 8, 7, so valence electrons are in the M shell. Isotopes differ only in neutrons. Mass number = protons + neutrons.'),
        L('Cl<sub>2</sub> 的配法：35＋35 = 70、35＋37 = <b>72</b>、37＋37 = 74。不會出現 71，故選 <b>E</b>。', 'Pairings: 35+35 = 70, 35+37 = <b>72</b>, 37+37 = 74. There is no 71, so choose <b>E</b>.')]
    }, {
      id: '114-16', tag: L('114 學年度｜化學科第 16 題（多選）', '114 · Chemistry Q16 (multiple)'), ans: 'BE',
      q: L('核磁共振技術（NMR）是有機化學研究中相當重要的工具之一，特別是 H 譜和 C 譜。已知只有質子數或中子數為奇數的原子核才會出現 NMR 現象，試判斷下列哪些選項中的所有原子均可以產生 NMR 現象？',
        'NMR is an important tool in organic chemistry, especially for H and C spectra. Only nuclei with an odd number of protons or of neutrons show NMR. In which options can all the atoms show NMR?'),
      opts: [same('<sup>12</sup>C、<sup>13</sup>C、<sup>14</sup>C'), same('H、D、T'), same('<sup>18</sup>O、<sup>15</sup>N、<sup>24</sup>Mg'),
        same('<sup>31</sup>P、<sup>27</sup>Al、<sup>28</sup>Si'), L('第 9 族原子', 'Atoms of group 9')],
      hint: L('中子數＝質量數 − 原子序。質子、中子「都是偶數」的就不行。', 'Neutrons = mass number − atomic number. A nucleus with both even fails.'),
      sol: [
        L('<sup>12</sup>C（6、6）、<sup>14</sup>C（6、8）、<sup>18</sup>O（8、10）、<sup>24</sup>Mg（12、12）、<sup>28</sup>Si（14、14）的質子數與中子數都是偶數，所以 A、C、D 不合。', '<sup>12</sup>C (6, 6), <sup>14</sup>C (6, 8), <sup>18</sup>O (8, 10), <sup>24</sup>Mg (12, 12) and <sup>28</sup>Si (14, 14) are even–even, so A, C and D fail.'),
        L('H、D、T 都有 1 個質子（奇數）。', 'H, D and T each have 1 proton (odd).'),
        L('第 9 族是 Co（27）、Rh（45）、Ir（77）、Mt（109），原子序都是奇數。故選 <b>B、E</b>。', 'Group 9 is Co (27), Rh (45), Ir (77), Mt (109): all odd. Choose <b>B and E</b>.')]
    }],
    tab5: [{
      id: '114-17', tag: L('114 學年度｜化學科第 17 題（多選）', '114 · Chemistry Q17 (multiple)'), ans: 'CE',
      q: L('有關元素及週期表的敘述，下列何者正確？', 'Which statements about elements and the periodic table are correct?'),
      opts: [L('現行週期表是依各元素原子序由小到大的順序排列，而元素之原子量也隨原子序增加而變大', 'The table is ordered by atomic number, and atomic mass also rises as atomic number rises'),
        L('傳統上將週期表分為 A 族及 B 族，其中 A 族為 IA 至 VIIIA 族，B 族為 IB 族至 XB 族，兩者合計共 18 族', 'Traditionally there are A groups IA–VIIIA and B groups IB–XB, 18 groups in all'),
        L('Cu、Ag、Au 具有良好的導電性，為在週期表上同為 1B 族元素', 'Cu, Ag and Au conduct well and are all in group 1B'),
        L('Rn 為具有放射性之惰性氣體，無法與其他元素形成化合物', 'Rn is a radioactive noble gas that cannot form compounds'),
        L('目前週期表共有七個週期、118 個元素', 'The table now has 7 periods and 118 elements')],
      hint: L('比一比 Ar 和 K 的原子量；再數數看 B 族有幾個羅馬數字。', 'Compare the atomic masses of Ar and K; then count the B groups.'),
      sol: [
        L('原子量不一定隨原子序增加：Ar（39.95）比 K（39.10）大，Te 也比 I 大。', 'Mass does not always rise: Ar (39.95) is heavier than K (39.10), and Te is heavier than I.'),
        L('B 族是 IB 至 VIIIB（VIIIB 佔三行）。18 是直行數，傳統的族是 A、B 各 8 族。', 'B groups run IB–VIIIB (VIIIB covers three columns). There are 18 columns but 8 A and 8 B groups.'),
        L('氡可以形成化合物（例如 RnF<sub>2</sub>）。C、E 正確，故選 <b>C、E</b>。', 'Radon can form compounds (e.g. RnF<sub>2</sub>). Choose <b>C and E</b>.')]
    }, {
      id: '115-11', tag: L('115 學年度｜化學科第 11 題（多選）', '115 · Chemistry Q11 (multiple)'), ans: 'CE', figure: ptable,
      stem: L('「11~12 題為題組」下表為元素週期表的一部分，格中數字為原子序，原子序 1 號元素簡稱 1 號元素，原子序 2 號元素簡稱 2 號元素，以下題目將依此原則簡稱。',
        'Context (Q11–12): the table shows part of the periodic table; each number is an atomic number. “Element 1” means the element with atomic number 1, and so on.'),
      q: L('以下關於各個元素性質的敘述，哪些是正確的？', 'Which statements about the elements are correct?'),
      opts: [L('1 號元素以氣體形式存在，是自然界最輕的氣體，分子量最小，沸點最低', 'Element 1 exists as the lightest gas, with the smallest molecular mass and the lowest boiling point'),
        L('2 號元素以氣體形式存在，為常見的鈍氣，在大氣中佔有約 1％', 'Element 2 is a common noble gas making up about 1% of the air'),
        L('8 號元素為自然界中存量最多的元素', 'Element 8 is the most abundant element in nature'),
        L('13 號元素為常見的金屬元素，是自然界中存量最多的金屬元素，化性很活潑，很容易被氧化，因此很容易生鏽後一層一層剝落', 'Element 13 is the most abundant metal; being reactive, it rusts easily and flakes off layer by layer'),
        L('上表原子序 1~54 號元素中，35 號是唯一常溫下以液態存在的元素。', 'Among elements 1–54, element 35 is the only liquid at room temperature')],
      hint: L('沸點最低的氣體是誰？大氣中約 1% 的又是誰？', 'Which gas boils lowest? Which makes up about 1% of air?'),
      sol: [
        L('沸點最低的是氦（He），不是氫。大氣中約占 1% 的是氬（18 號），氦的含量極少。', 'Helium, not hydrogen, boils lowest. About 1% of air is argon (element 18); helium is scarce.'),
        L('鋁表面會生成緻密的氧化鋁薄膜保護內部，不會一層層剝落。', 'Aluminium forms a dense oxide film that protects it, so it does not flake away.'),
        L('氧是<b>地殼</b>中含量最多的元素，本題依此認定 C 正確（整個宇宙則以氫最多）。', 'Oxygen is the most abundant element in <b>Earth’s crust</b>, the sense meant by C (hydrogen leads in the universe).'),
        L('常溫 25 ℃ 時，1~54 號只有溴是液體（鎵熔點約 29.8 ℃，仍是固體）。故選 <b>C、E</b>。', 'At 25 °C only bromine is liquid (gallium melts near 29.8 °C). Choose <b>C and E</b>.')]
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
  window.HSC01Exam = {data: DATA, render};
  render();
})();
