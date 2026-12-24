/* 臺中一中科學班考題卡（原題五選項，含多選）。答案已與官方答案核對（111、112、114、115）。 */
(() => {
  'use strict';
  const IMG = 'assets/hs_chem_14/';
  const P = (zh, en) => ({zh, en});
  const table = () => {
    const rows = [
      [P('物質', 'Substance'), P('甲', 'W'), P('乙', 'X'), P('丙', 'Y'), P('丁', 'Z')],
      [P('熔點（°C）', 'm.p. (°C)'), P('3550', '3550'), P('801', '801'), P('324', '324'), P('146', '146')],
      [P('化學鍵型', 'Bonding'), P('共價鍵', 'covalent'), P('離子鍵', 'ionic'), P('同時具有離子鍵和共價鍵', 'ionic and covalent'), P('共價鍵', 'covalent')],
      [P('對水溶解度', 'In water'), P('不溶於水', 'insoluble'), P('易溶於水', 'soluble'), P('易溶於水', 'soluble'), P('易溶於水', 'soluble')],
      [P('導電狀況', 'Conduction'), P('不易導電', 'poor'), P('固態不導電，水溶液可導電', 'solid no; solution yes'), P('固態不導電，水溶液可導電', 'solid no; solution yes'), P('水溶液不導電', 'solution no')]
    ];
    return l => '<div class="cmp-wrap"><table class="cmp">' + rows.map((r, i) =>
      '<tr>' + r.map(x => (i ? '<td>' : '<th>') + x[l] + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table></div>';
  };
  const GROUP = P('題組：共價鍵是藉由兩原子間共用價電子而形成。在金屬與非金屬反應中，金屬原子有失去電子的趨勢，非金屬有得到電子的趨勢，兩者可形成離子化合物。非金屬與非金屬原子相互作用時，因原子間對電子吸引力相當，若電子沒有被轉移而是被兩原子共用，則形成分子化合物，又稱共價化合物。',
    'Group stem: a covalent bond forms when two atoms share valence electrons. Metals tend to lose electrons and non-metals to gain them, forming ionic compounds. Two non-metals attract electrons comparably; if electrons are shared rather than transferred, a molecular (covalent) compound forms.');

  const Q = {
    'ex-112-06': {
      tag: P('112 學年度｜化學第 6 題（單選）', 'AY112 · Chemistry Q6 (one answer)'), group: GROUP,
      stem: P('有四種原子：甲、乙、丙、丁，其原子序分別為 6、8、11、17。若兩種原子進行反應形成化合物，則其原子間的鍵結，下列何者<b>錯誤</b>？',
        'Atoms W, X, Y, Z have atomic numbers 6, 8, 11 and 17. Which description of the bond between them is <b>wrong</b>?'),
      opts: [P('甲和乙屬於共價鍵', 'W and X: covalent'), P('乙和丙屬於共價鍵', 'X and Y: covalent'), P('丙和丙屬於金屬鍵', 'Y and Y: metallic'), P('丁和丁屬於共價鍵', 'Z and Z: covalent'), P('丙和丁屬於離子鍵', 'Y and Z: ionic')],
      key: 'B',
      hint: P('先把原子序換成元素，再分金屬、非金屬。', 'Turn each number into an element, then sort metal / non-metal.'),
      sol: [P('6、8、11、17 依序是 C、O、Na、Cl；只有 Na 是金屬。', '6, 8, 11, 17 are C, O, Na, Cl; only Na is a metal.'),
        P('O 與 Na 是非金屬配金屬，形成 Na₂O，屬於<b>離子鍵</b>。所以 (B) 錯誤。', 'O with Na is non-metal with metal (Na₂O): <b>ionic</b>. So (B) is wrong.')]
    },
    'ex-112-07': {
      tag: P('112 學年度｜化學第 7 題（單選）', 'AY112 · Chemistry Q7 (one answer)'),
      stem: P('下列物質中，哪一組化學鍵類型完全相同？', 'Which pair has exactly the same types of chemical bonds?'),
      opts: [P('Ca(OH)₂ 和 CaCl₂', 'Ca(OH)₂ and CaCl₂'), P('H₂SO₄ 和 S₈', 'H₂SO₄ and S₈'), P('HNO₃ 和 KNO₃', 'HNO₃ and KNO₃'), P('He 和 Hg', 'He and Hg'), P('NH₃ 和 NH₄Cl', 'NH₃ and NH₄Cl')],
      key: 'B',
      hint: P('每一種物質把「有哪幾種鍵」全部寫出來再比。', 'List every bond type in each substance before comparing.'),
      sol: [P('(A) Ca(OH)₂：離子＋共價；CaCl₂：只有離子。(C) HNO₃：只有共價；KNO₃：離子＋共價。', '(A) Ca(OH)₂ ionic + covalent; CaCl₂ ionic only. (C) HNO₃ covalent; KNO₃ ionic + covalent.'),
        P('(D) He 原子間沒有化學鍵；Hg 是金屬鍵。(E) NH₃ 只有共價；NH₄Cl 有離子＋共價。', '(D) He has no chemical bond; Hg is metallic. (E) NH₃ covalent; NH₄Cl ionic + covalent.'),
        P('(B) H₂SO₄ 是分子，S₈ 也是分子，都<b>只有共價鍵</b>。', '(B) H₂SO₄ and S₈ are molecules with <b>covalent bonds only</b>.')]
    },
    'ex-114-12': {
      tag: P('114 學年度｜化學第 12 題（單選）', 'AY114 · Chemistry Q12 (one answer)'),
      stem: P('C<sub>60</sub> 是目前已知對稱性最高的球狀分子，結構如下圖，請問 C<sub>60</sub> 中五邊形與六邊形共用的邊有幾個？', 'C<sub>60</sub> is a highly symmetric spherical molecule, shown below. How many edges are shared between a pentagon and a hexagon?'),
      figure: () => '<img src="' + IMG + 'q114_12.png" alt="C60">',
      opts: [P('12', '12'), P('20', '20'), P('30', '30'), P('60', '60'), P('90', '90')],
      key: 'D',
      hint: P('C₆₀ 有 12 個五邊形。兩個五邊形會不會相鄰？', 'C₆₀ has 12 pentagons. Do any two touch?'),
      sol: [P('每個五邊形都被六邊形包圍，五邊形彼此不相鄰。', 'Each pentagon is surrounded by hexagons; pentagons never touch.'),
        P('所以五邊形的每一條邊都和六邊形共用：12 × 5 = <b>60</b>。選 (D)。', 'So every pentagon edge is shared with a hexagon: 12 × 5 = <b>60</b>. Choose (D).')]
    },
    'ex-114-09': {
      tag: P('114 學年度｜化學第 9 題（單選）', 'AY114 · Chemistry Q9 (one answer)'),
      stem: P('冰中的每個水分子均可跟周圍四個水分子形成四個氫鍵，假設熔化熱是用來打斷冰中的氫鍵，且打斷冰內的每一個氫鍵需要 3 × 10<sup>−20</sup> J。冰的熔化熱為 340 J/g。請問冰變成水時有多少百分比的氫鍵被打斷？',
        'In ice each water molecule forms four H-bonds with four neighbours. Assume the heat of fusion only breaks H-bonds and each needs 3 × 10<sup>−20</sup> J. The heat of fusion of ice is 340 J/g. What percentage of H-bonds is broken on melting?'),
      opts: [P('8.5%', '8.5%'), P('17%', '17%'), P('34%', '34%'), P('68%', '68%'), P('91.5%', '91.5%')],
      key: 'B',
      hint: P('一條氫鍵是幾個分子共用的？取 N_A = 6 × 10²³。', 'How many molecules share one H-bond? Take N_A = 6 × 10²³.'),
      sol: [P('取 1 mol 冰＝18 g，熔化吸熱 340 × 18 = 6120 J。', 'Take 1 mol ice = 18 g: melting absorbs 340 × 18 = 6120 J.'),
        P('每條氫鍵兩分子共用，1 mol 冰有 4 ÷ 2 = 2 mol 氫鍵，全部打斷要 2 × 6 × 10²³ × 3 × 10⁻²⁰ = 36000 J。', 'Each bond is shared, so there are 4 ÷ 2 = 2 mol of H-bonds: 2 × 6 × 10²³ × 3 × 10⁻²⁰ = 36000 J.'),
        P('6120 ÷ 36000 = <b>17%</b>。選 (B)。忘了除以 2 就會算成 8.5%。', '6120 ÷ 36000 = <b>17%</b>, choice (B). Forgetting to halve gives 8.5%.')]
    },
    'ex-111-16': {
      tag: P('111 學年度｜化學第 16 題（多選）', 'AY111 · Chemistry Q16 (multiple answers)'),
      stem: P('下表所列為甲、乙、丙和丁等四種物質的相關資料。', 'The table lists data for four substances W, X, Y and Z.'),
      figure: table(),
      after: P('已知甲、乙、丙和丁各可能為下列物質之一：石墨、金剛石、氯化鈉、醋酸鈉、氯化氫、碘、葡萄糖。下列選項哪些正確？', 'Each is one of: graphite, diamond, sodium chloride, sodium acetate, hydrogen chloride, iodine, glucose. Which statements are correct?'),
      opts: [P('甲為金剛石', 'W is diamond'), P('乙為氯化氫', 'X is hydrogen chloride'), P('丙為氯化鈉', 'Y is sodium chloride'), P('丁為碘', 'Z is iodine'), P('乙和丙均為電解質', 'X and Y are both electrolytes')],
      key: 'AE',
      hint: P('先找「同時有兩種鍵」的那一個，再看誰的水溶液不導電。', 'Find the one with two bond types, then the one whose solution will not conduct.'),
      sol: [P('甲：熔點極高、不溶、不易導電 → 金剛石。石墨會導電，排除。', 'W: very high m.p., insoluble, poor conductor → diamond (graphite would conduct).'),
        P('乙：離子鍵、801°C → 氯化鈉。丙：兩種鍵 → 醋酸鈉（原子團內是共價鍵）。', 'X: ionic, 801 °C → NaCl. Y: two bond types → sodium acetate.'),
        P('丁：易溶、水溶液不導電、146°C → 葡萄糖；碘難溶於水。', 'Z: soluble, non-conducting solution, 146 °C → glucose; iodine is barely soluble.'),
        P('乙、丙水溶液可導電且是化合物，都是電解質。選 <b>(A)(E)</b>。', 'X and Y are compounds whose solutions conduct: electrolytes. Choose <b>(A)(E)</b>.')]
    },
    'ex-115-12': {
      tag: P('115 學年度｜化學第 12 題（多選）', 'AY115 · Chemistry Q12 (multiple answers)'),
      group: P('題組：下表為元素週期表的一部分，格中數字為原子序，原子序 1 號元素簡稱 1 號元素，2 號簡稱 2 號元素，依此類推。', 'Group stem: part of the periodic table; numbers are atomic numbers, and element number 1 is called “element 1”, and so on.'),
      stem: P('元素之間會因個別性質的差異，以不同的化學鍵形成化合物，在金屬與非金屬反應中，金屬原子有失去電子的趨勢，而非金屬有得到電子的趨勢，兩者可以離子鍵結合形成離子化合物。而非金屬與非金屬原子相互作用時，因原子間對電子吸引力相當，電子被兩原子共用而形成共價鍵，此化合物則稱為分子化合物，以下關於各種化合物或元素的性質敘述哪些是正確的？',
        'Elements combine through different bonds. Metals tend to lose and non-metals to gain electrons, forming ionic compounds; two non-metals share electrons, forming covalent bonds and molecular compounds. Which statements are correct?'),
      figure: () => '<img class="wide" src="' + IMG + 'q115_12.png" alt="periodic table">',
      opts: [P('6 號元素間均以共價鍵形成各種同素異形體，其同素異形體均為共價網狀固體，熔沸點均極高', 'All allotropes of element 6 are covalent network solids with very high melting points'),
        P('1 號元素與 6 號元素能以共價鍵結合形成許多有機化合物，為有機化合物主要成分元素', 'Elements 1 and 6 bond covalently into many organic compounds'),
        P('11 號與 17 號元素能以離子鍵形成離子化合物，對水溶解度很大，為強電解質', 'Elements 11 and 17 form a very soluble ionic compound, a strong electrolyte'),
        P('1 號與 11 號元素能以離子鍵形成離子化合物，其中 1 號元素氧化數為 +1', 'Elements 1 and 11 form an ionic compound in which element 1 is +1'),
        P('8 號與 9 號元素能以共價鍵形成分子化合物，其中 8 號元素氧化數為 +2', 'Elements 8 and 9 form a molecular compound in which element 8 is +2')],
      key: 'BCE',
      hint: P('兩個「陷阱」：碳六十是哪一類固體？NaH 的氫拿到還是失去電子？', 'Two traps: what kind of solid is C₆₀? Does H gain or lose an electron in NaH?'),
      sol: [P('(A) 錯：C₆₀ 是一顆顆分子堆成的分子固體。', '(A) wrong: C₆₀ is a molecular solid.'),
        P('(B) 對：碳和氫是有機物的主要成分。(C) 對：NaCl 是易溶的強電解質。', '(B) right. (C) right: NaCl is a soluble strong electrolyte.'),
        P('(D) 錯：NaH 中鈉是 +1，氫是 <b>−1</b>。(E) 對：OF₂ 中氟是 −1，氧是 +2。', '(D) wrong: in NaH hydrogen is <b>−1</b>. (E) right: in OF₂ oxygen is +2.'),
        P('選 <b>(B)(C)(E)</b>。', 'Choose <b>(B)(C)(E)</b>.')]
    }
  };

  const LETTER = 'ABCDE';
  const state = {};
  function render(id) {
    const q = Q[id], el = document.getElementById(id);
    if (!el) return;
    const l = LANG, multi = q.key.length > 1;
    const S = state[id] || (state[id] = {pick: [], sent: false, open: false});
    el.innerHTML = '<div class="exq-tag">' + q.tag[l] + '</div>' +
      (q.group ? '<p class="exq-hint">' + q.group[l] + '</p>' : '') +
      (q.figure && !q.after ? '' : '') +
      '<p class="stem">' + q.stem[l] + '</p>' +
      (q.figure ? q.figure(l) : '') +
      (q.after ? '<p class="stem">' + q.after[l] + '</p>' : '') +
      '<div class="opts">' + q.opts.map((o, i) => {
        const ch = LETTER[i], on = S.pick.includes(ch);
        const cls = !S.sent ? '' : q.key.includes(ch) ? 'right' : on ? 'wrong' : '';
        return '<button type="button" class="' + cls + '" data-ch="' + ch + '" aria-pressed="' + on + '">(' + ch + ') ' + o[l] + '</button>';
      }).join('') + '</div>' +
      (multi ? '<button type="button" class="send">' + (S.sent ? tr('重新作答', 'Try again') : tr('送出答案', 'Check answer')) + '</button>' : '') +
      '<output aria-live="polite">' + (!S.sent ? '' : S.pick.slice().sort().join('') === q.key
        ? tr('答對了！', 'Correct!') : tr('還沒全對，正確答案：', 'Not quite. Answer: ') + q.key.split('').map(x => '(' + x + ')').join('')) + '</output>' +
      '<details' + (S.open ? ' open' : '') + '><summary>' + tr('看解析', 'Show solution') + '</summary><p class="exq-hint">' + tr('提示：', 'Hint: ') + q.hint[l] + '</p><ol>' +
      q.sol.map(s => '<li>' + s[l] + '</li>').join('') + '</ol></details>';
    el.querySelectorAll('.opts button').forEach(b => b.addEventListener('click', () => {
      const ch = b.dataset.ch;
      if (multi) {
        if (S.sent) return;
        S.pick = S.pick.includes(ch) ? S.pick.filter(x => x !== ch) : [...S.pick, ch];
      } else { S.pick = [ch]; S.sent = true; }
      render(id);
    }));
    const send = el.querySelector('.send');
    if (send) send.addEventListener('click', () => {
      if (S.sent) { S.sent = false; S.pick = []; } else if (S.pick.length) S.sent = true;
      render(id);
    });
    el.querySelector('details').addEventListener('toggle', e => { S.open = e.target.open; });
  }
  const all = () => Object.keys(Q).forEach(render);
  document.addEventListener('langchange', all);
  all();
})();
