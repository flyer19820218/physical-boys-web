// 酸鹼、pH 與鹽類：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('hs_chem_20', {
    '#tab1': [
      Q(P("NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ 的正反應中，誰扮演酸？", "In NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, which acts as the acid going forward?"),
        [P("H₂O", "H₂O"), P("NH₃", "NH₃"), P("NH₄⁺", "NH₄⁺"), P("OH⁻", "OH⁻")], 0,
        P("H₂O 把 H⁺ 給了 NH₃，給出質子的是酸。", "H₂O donates H⁺ to NH₃, so it is the acid."),
        P("看誰少了一個 H⁺。", "Which one loses an H⁺?")),
      Q(P("HCO₃⁻ 的共軛鹼是哪一個？", "What is the conjugate base of HCO₃⁻?"),
        [P("CO₃²⁻", "CO₃²⁻"), P("H₂CO₃", "H₂CO₃"), P("OH⁻", "OH⁻"), P("CO₂", "CO₂")], 0,
        P("酸給出一個 H⁺ 後得到共軛鹼：HCO₃⁻ → CO₃²⁻。", "Removing one H⁺ gives the conjugate base CO₃²⁻."),
        P("共軛鹼比原物種少一個 H⁺。", "It has one H⁺ fewer.")),
      Q(P("0.1 M 鹽酸和 0.1 M 醋酸，哪一個敘述正確？", "Compare 0.1 M HCl and 0.1 M acetic acid. Which is correct?"),
        [P("鹽酸的 [H⁺] 較大，pH 較小", "HCl has higher [H⁺], lower pH"), P("兩者的 [H⁺] 相同，pH 相同", "Same [H⁺] and therefore same pH"), P("醋酸的 [H⁺] 較大，pH 較小", "Acetic has higher [H⁺], lower pH"), P("鹽酸的 [H⁺] 較大，pH 較大", "HCl has higher [H⁺], higher pH")], 0,
        P("鹽酸幾乎全部解離，醋酸只解離約 1.3%。", "HCl ionizes almost completely; acetic acid about 1.3%."),
        P("比較解離的程度。", "Compare how much each ionizes."))
    ],
    '#tab2': [
      Q(P("某溫度下 Kw = 1.0 × 10⁻¹³，純水的 [H⁺] 約為多少？", "If Kw = 1.0 × 10⁻¹³, what is [H⁺] in pure water?"),
        [P("3.2 × 10⁻⁷ M", "3.2 × 10⁻⁷ M"), P("1.0 × 10⁻⁷ M", "1.0 × 10⁻⁷ M"), P("1.0 × 10⁻¹³ M", "1.0 × 10⁻¹³ M"), P("5.0 × 10⁻⁷ M", "5.0 × 10⁻⁷ M")], 0,
        P("純水 [H⁺] = [OH⁻] = √Kw ≈ 3.2 × 10⁻⁷ M。", "In pure water [H⁺] = √Kw ≈ 3.2 × 10⁻⁷ M."),
        P("兩種離子一樣多，相乘等於 Kw。", "Both ions are equal and multiply to Kw.")),
      Q(P("25°C 時，0.01 M 鹽酸中的 [OH⁻] 是多少？", "At 25°C what is [OH⁻] in 0.01 M HCl?"),
        [P("1 × 10⁻¹² M", "1 × 10⁻¹² M"), P("1 × 10⁻² M", "1 × 10⁻² M"), P("1 × 10⁻⁷ M", "1 × 10⁻⁷ M"), P("1 × 10⁻¹⁶ M", "1 × 10⁻¹⁶ M")], 0,
        P("[OH⁻] = 10⁻¹⁴ ÷ 10⁻² = 10⁻¹² M。", "[OH⁻] = 10⁻¹⁴ ÷ 10⁻² = 10⁻¹² M."),
        P("定溫下乘積固定。", "The product is fixed at a given temperature.")),
      Q(P("80°C 的純水，哪一個敘述正確？", "Which statement about pure water at 80°C is correct?"),
        [P("pH 小於 7，仍是中性", "pH is below 7, still neutral"), P("pH 小於 7，呈現酸性", "pH is below 7, so acidic"), P("pH 等於 7，仍是中性", "pH equals 7, still neutral"), P("pH 大於 7，呈現鹼性", "pH is above 7, so basic")], 0,
        P("升溫使 Kw 變大，H⁺ 與 OH⁻ 同時增加且相等。", "Kw rises with heat; H⁺ and OH⁻ grow equally."),
        P("中性看的是兩種離子是否相等。", "Neutrality depends on equality of the ions."))
    ],
    '#tab3': [
      Q(P("pH 2 的鹽酸加水稀釋成原體積的 100 倍，pH 變成多少？", "Dilute pH 2 HCl to 100 times its volume. New pH?"),
        [P("4", "4"), P("2.02", "2.02"), P("0", "0"), P("200", "200")], 0,
        P("[H⁺] 變成 1/100，pH 增加 2。", "[H⁺] drops by 100, so pH rises by 2."),
        P("每稀釋 10 倍，pH 加 1。", "Each tenfold dilution adds 1.")),
      Q(P("pH 11 的 NaOH 溶液無限稀釋，pH 會趨近多少？", "Diluting pH 11 NaOH without limit, what does pH approach?"),
        [P("7", "7"), P("0", "0"), P("5", "5"), P("14", "14")], 0,
        P("鹼再稀也不會變酸，只會趨近中性。", "A base never turns acidic; it approaches neutral."),
        P("最後幾乎只剩水。", "In the end it is almost all water.")),
      Q(P("pH 1 鹽酸 10 mL 加 pH 13 NaOH 10 mL（25°C），混合後的 pH 是多少？", "Mix 10 mL pH 1 HCl with 10 mL pH 13 NaOH at 25°C. The pH is?"),
        [P("7", "7"), P("1", "1"), P("12", "12"), P("13", "13")], 0,
        P("兩邊各 0.001 mol，恰好中和。", "Each side has 0.001 mol; they neutralize exactly."),
        P("分別算莫耳數。", "Count moles on each side."))
    ],
    '#tab4': [
      Q(P("下列哪一種鹽的水溶液呈酸性？", "Which salt gives an acidic solution?"),
        [P("NH₄NO₃", "NH₄NO₃"), P("Na₂CO₃", "Na₂CO₃"), P("KNO₃", "KNO₃"), P("CH₃COOK", "CH₃COOK")], 0,
        P("NH₄⁺ 把 H⁺ 給水，NO₃⁻ 不反應。", "NH₄⁺ gives H⁺ to water; NO₃⁻ does not react."),
        P("找弱鹼的陽離子。", "Look for the cation of a weak base.")),
      Q(P("CH₃COONa 水溶液呈鹼性，是因為哪個離子和水反應？", "CH₃COONa solution is basic because which ion reacts with water?"),
        [P("CH₃COO⁻ 向水收 H⁺", "CH₃COO⁻ takes H⁺ from water"), P("CH₃COO⁻ 把 H⁺ 給水", "CH₃COO⁻ gives H⁺ to water"), P("Na⁺ 向水收走 OH⁻", "Na⁺ takes OH⁻ from water"), P("Na⁺ 把 OH⁻ 放出來", "Na⁺ releases OH⁻ into water")], 0,
        P("醋酸根收 H⁺ 變成醋酸，留下 OH⁻。", "Acetate takes H⁺ and leaves OH⁻ behind."),
        P("弱酸的陰離子會做什麼？", "What does a weak-acid anion do?")),
      Q(P("同為 0.1 M，下列何者 pH 最大？", "All 0.1 M: which has the highest pH?"),
        [P("Na₂CO₃", "Na₂CO₃"), P("NaHCO₃", "NaHCO₃"), P("NaCl", "NaCl"), P("NH₄Cl", "NH₄Cl")], 0,
        P("CO₃²⁻ 搶 H⁺ 的能力最強。", "CO₃²⁻ takes H⁺ most strongly."),
        P("比較哪個陰離子最會收 H⁺。", "Which anion is the best H⁺ taker?"))
    ],
    '#tab5': [
      Q(P("中和 0.2 mol 鹽酸，需要多少 mol 的 Mg(OH)₂？", "How many moles of Mg(OH)₂ neutralize 0.2 mol HCl?"),
        [P("0.1 mol", "0.1 mol"), P("0.2 mol", "0.2 mol"), P("0.4 mol", "0.4 mol"), P("0.05 mol", "0.05 mol")], 0,
        P("每個 Mg(OH)₂ 有 2 個 OH⁻。", "Each Mg(OH)₂ supplies 2 OH⁻."),
        P("先看化學式裡有幾個 OH。", "Count the OH groups.")),
      Q(P("Mg(OH)₂ 可以做胃藥，主要原因是什麼？", "Why can Mg(OH)₂ serve as an antacid?"),
        [P("難溶於水，溶液中 OH⁻ 很少", "Barely soluble, so little OH⁻"), P("它是弱酸，不含任何氫氧根", "It is a weak acid with no OH⁻"), P("極易溶於水，OH⁻ 濃度很高", "Very soluble, so lots of OH⁻"), P("遇到胃酸時完全不發生反應", "It does not react with acid")], 0,
        P("難溶使 OH⁻ 濃度低，遇酸才持續溶解。", "Low solubility keeps OH⁻ low; more dissolves as acid uses it."),
        P("想想傷人的是哪種離子。", "Which ion does the harm?")),
      Q(P("哪一種溶液滴入酚酞後會變成紅色？", "Which solution turns phenolphthalein red?"),
        [P("pH 12 的 NaOH 溶液", "NaOH solution of pH 12"), P("pH 2 的稀鹽酸溶液", "Dilute HCl solution of pH 2"), P("pH 7 的食鹽水溶液", "Salt water solution of pH 7"), P("pH 5 的稀醋酸溶液", "Dilute acetic acid of pH 5")], 0,
        P("酚酞在 pH 約 8.2 以上變色。", "Phenolphthalein changes above pH about 8.2."),
        P("酚酞只在鹼性一側變色。", "It only colors on the basic side."))
    ]
  });
})();
