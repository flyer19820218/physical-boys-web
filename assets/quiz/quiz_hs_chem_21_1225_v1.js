/* hs_chem_21 酸鹼滴定與指示劑：隨堂練習（每分頁 3 題） */
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const S = s => P(s, s);
  addStatic('hs_chem_21', {
    '#tab1': [
      Q(P('中和 25 mL、0.20 M 的鹽酸，需要 0.10 M NaOH 多少毫升？', 'What volume of 0.10 M NaOH neutralises 25 mL of 0.20 M HCl?'),
        [S('25 mL'), S('50 mL'), S('40 mL'), S('75 mL')], 1,
        P('0.20 × 25 = 0.10 × V，V = 50 mL。', '0.20 × 25 = 0.10 × V, so V = 50 mL.'),
        P('兩邊的莫耳數要相等。', 'The moles on both sides must match.')),
      Q(P('體積、濃度相同的鹽酸和醋酸，用同一 NaOH 滴到當量點，用量如何？', 'Equal volumes and concentrations of HCl and CH₃COOH are titrated with the same NaOH. NaOH used?'),
        [P('鹽酸用得多', 'HCl needs more'), P('醋酸用得多', 'Acetic needs more'), P('兩者一樣多', 'Both need equal'), P('要看 Ka 值', 'It depends on Ka')], 2,
        P('兩者每分子都能給一個 H⁺，莫耳數相同。', 'Each gives one H⁺ per molecule and the moles are equal.'),
        P('弱酸最後也會全部解離。', 'A weak acid ionises completely as base is added.')),
      Q(P('20 mL、0.10 M 的 H₂SO₄，要用幾毫升 0.10 M NaOH 中和？', 'How much 0.10 M NaOH neutralises 20 mL of 0.10 M H₂SO₄?'),
        [S('10 mL'), S('20 mL'), S('30 mL'), S('40 mL')], 3,
        P('H₂SO₄ 每分子給 2 個 H⁺：2 × 0.10 × 20 = 0.10 × V。', 'Two H⁺ per molecule: 2 × 0.10 × 20 = 0.10 × V.'),
        P('先數一個分子給幾個 H⁺。', 'Count the H⁺ per molecule first.'))
    ],
    '#tab2': [
      Q(P('滴定管用蒸餾水洗後，直接裝 NaOH 滴定鹽酸，算出的鹽酸濃度會如何？', 'A water-rinsed burette is filled with NaOH directly. The HCl concentration found is…'),
        [P('偏高', 'Too high'), P('偏低', 'Too low'), P('不變', 'Unchanged'), P('忽高忽低', 'Random')], 0,
        P('NaOH 被稀釋，用去體積偏大，換算出的酸偏多。', 'The NaOH is diluted, more volume is used, so more acid is calculated.'),
        P('先想滴定液的體積變大還是變小。', 'Think whether the titrant volume goes up or down.')),
      Q(P('下列器材中，哪一個「不可以」用要裝的待測液潤洗？', 'Which item must NOT be rinsed with the sample solution?'),
        [P('滴定管', 'The burette'), P('錐形瓶', 'The flask'), P('移液管', 'The pipette'), P('吸量管', 'The measurer')], 1,
        P('錐形瓶潤洗會多留下溶質，莫耳數就不準了。', 'Rinsing the flask leaves extra solute, spoiling the moles.'),
        P('哪個器材不是用來量體積的？', 'Which one does not measure volume?')),
      Q(P('滴定結束讀滴定管時，視線由上往下俯視，讀到的體積會如何？', 'If the final burette reading is taken from above, the reading is…'),
        [P('偏大', 'Too big'), P('不變', 'Unchanged'), P('偏小', 'Too small'), P('加倍', 'Doubled')], 2,
        P('俯視看到較上方的刻度，滴定管上方數字較小。', 'You see a higher mark, and higher marks carry smaller numbers.'),
        P('滴定管的 0 在上面。', 'Zero is at the top of a burette.'))
    ],
    '#tab3': [
      Q(P('用 0.1 M NaOH 滴定 0.1 M 醋酸，當量點的 pH 最接近何者？', 'Titrating 0.1 M CH₃COOH with 0.1 M NaOH, the equivalence pH is closest to…'),
        [S('5.3'), S('7.0'), S('12.5'), S('8.7')], 3,
        P('生成的 CH₃COO⁻ 水解，溶液呈弱鹼性。', 'The CH₃COO⁻ formed hydrolyses, giving a weakly basic solution.'),
        P('想想生成的鹽是酸性還是鹼性。', 'Is the salt formed acidic or basic?')),
      Q(P('弱酸 HA 用 NaOH 滴到當量點體積的一半時，下列何者成立？', 'Half way to equivalence for a weak acid HA, which is true?'),
        [P('pH = pKa', 'pH = pKa'), P('pH = 7', 'pH = 7'), P('[HA] = 0', '[HA] = 0'), P('[A⁻] = 0', '[A⁻] = 0')], 0,
        P('此時 [HA] = [A⁻]，代入 Ka 式得 [H⁺] = Ka。', '[HA] = [A⁻], so [H⁺] = Ka.'),
        P('一半的酸變成了它的鹽。', 'Half of the acid has become its salt.')),
      Q(P('兩條滴定曲線起點 pH 分別為 1 和 3，酸的體積與當量點體積相同，可知什麼？', 'Two curves start at pH 1 and 3, with equal sample and equivalence volumes. So…'),
        [P('起點 1 的酸較濃', 'pH 1 acid: more concentrated'), P('起點 1 的酸較強', 'pH 1 acid is the stronger one'), P('起點 3 的酸較強', 'pH 3 acid is the stronger one'), P('兩者的強度一樣', 'Both acids are equally strong')], 1,
        P('濃度相同而起始 [H⁺] 較大，表示解離程度高。', 'Same concentration but more H⁺ at the start means more ionisation.'),
        P('當量點體積相同代表什麼相同？', 'What does an equal equivalence volume tell you?'))
    ],
    '#tab4': [
      Q(P('用鹽酸滴定氨水，最適合的指示劑是哪一種？', 'Which indicator suits titrating ammonia with HCl?'),
        [P('酚酞', 'Phenolphthalein'), P('石蕊', 'Litmus solution'), P('甲基橙', 'Methyl orange'), P('不必加', 'No indicator')], 2,
        P('當量點偏酸性，甲基橙的變色範圍落在突躍裡。', 'Equivalence is acidic, and methyl orange changes inside the leap.'),
        P('先判斷當量點偏酸還是偏鹼。', 'Is the equivalence point acidic or basic?')),
      Q(P('「滴定終點」指的是什麼？', 'What is the “end point” of a titration?'),
        [P('溶液變成中性', 'The solution is neutral'), P('酸鹼量剛相等', 'Acid and base are equal'), P('滴定液剛用完', 'The titrant has run out'), P('指示劑剛變色', 'The indicator changes')], 3,
        P('終點是看到變色而停手；當量點是莫耳數剛好。', 'The end point is where we see the change; equivalence is about moles.'),
        P('終點是由眼睛判斷的。', 'It is judged by eye.')),
      Q(P('用甲基橙做 NaOH 滴定醋酸，會發生什麼事？', 'Using methyl orange for NaOH into CH₃COOH…'),
        [P('很早就變色', 'Changes far too early'), P('很晚才變色', 'Changes far too late'), P('完全不變色', 'Never changes at all'), P('剛好就變色', 'Changes just in time')], 0,
        P('甲基橙 pH 3.1～4.4 就變色，離當量點還很遠。', 'It changes at pH 3.1–4.4, long before equivalence.'),
        P('比較變色範圍和當量點 pH。', 'Compare its range with the equivalence pH.'))
    ],
    '#tab5': [
      Q(P('1 莫耳維生素 C（C₆H₈O₆）與 NaOH 反應，用掉多少莫耳？', 'How many moles of NaOH react with 1 mol of vitamin C?'),
        [S('8 mol'), S('1 mol'), S('6 mol'), S('2 mol')], 1,
        P('題目給定 1 mol 維生素 C 只和 1 mol OH⁻ 作用。', '1 mol of vitamin C reacts with only 1 mol of OH⁻.'),
        P('分子裡的 H 不一定都能解離。', 'Not every H in the molecule ionises.')),
      Q(P('藥錠 0.44 g，用 0.10 M NaOH 12.5 mL 達終點。維生素 C 約占幾％？', 'A 0.44 g tablet needs 12.5 mL of 0.10 M NaOH. Percentage of vitamin C (M = 176)?'),
        [S('22%'), S('35%'), S('50%'), S('70%')], 2,
        P('1.25×10⁻³ mol × 176 = 0.22 g，0.22 ÷ 0.44 = 50%。', '1.25×10⁻³ × 176 = 0.22 g; 0.22 ÷ 0.44 = 50%.'),
        P('體積 → 莫耳 → 質量 → 百分率。', 'Volume → moles → mass → percentage.')),
      Q(P('若藥錠中另含檸檬酸，用同樣方法算出的維生素 C 百分率會如何？', 'If the tablet also contains citric acid, the calculated vitamin C percentage is…'),
        [P('偏低', 'Too low'), P('不變', 'No change'), P('變成零', 'Exactly 0'), P('偏高', 'Too high')], 3,
        P('檸檬酸也消耗 NaOH，被當成維生素 C 算進去。', 'Citric acid also uses NaOH and is counted as vitamin C.'),
        P('滴定分不出 H⁺ 來自哪一種酸。', 'Titration cannot tell which acid gave the H⁺.'))
    ]
  });
})();
