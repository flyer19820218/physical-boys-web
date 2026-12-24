// 反應熱與黑斯定律：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  addStatic('hs_chem_07', {
    '#tab1': [
      Q(P("某反應的生成物總焓比反應物低 92 kJ，此反應的 ΔH 為何？", "The products of a reaction lie 92 kJ below the reactants. What is ΔH?"),
        [P("−92 kJ", "−92 kJ"), P("+92 kJ", "+92 kJ"), P("−46 kJ", "−46 kJ"), P("+184 kJ", "+184 kJ")], 0,
        P("生成物較低，差值為負：ΔH = −92 kJ。", "Products are lower, so ΔH = −92 kJ."),
        P("ΔH 是生成物減反應物。", "ΔH is products minus reactants.")),
      Q(P("關於吸熱反應，哪一個敘述正確？", "Which statement about an endothermic reaction is correct?"),
        [P("生成物焓較高，ΔH 為正值", "Products higher, ΔH positive"), P("生成物焓較低，ΔH 為正值", "Products lower, ΔH positive"), P("生成物焓較高，ΔH 為負值", "Products higher, ΔH negative"), P("生成物焓較低，ΔH 為負值", "Products lower, ΔH negative")], 0,
        P("吸熱代表生成物在較高的位置，ΔH 大於 0。", "Absorbing heat puts the products higher, so ΔH > 0."),
        P("想想能量階梯是往上還是往下。", "Is the step up or down?")),
      Q(P("1 mol 水蒸氣凝結成液態水，熱量變化為何？（生成液態水 ΔH = −286 kJ/mol，生成水蒸氣 −242 kJ/mol）", "What is ΔH when 1 mol steam condenses? (Formation: liquid −286, gas −242 kJ/mol)"),
        [P("−44 kJ", "−44 kJ"), P("+44 kJ", "+44 kJ"), P("−528 kJ", "−528 kJ"), P("+528 kJ", "+528 kJ")], 0,
        P("ΔH = (−286) − (−242) = −44 kJ，凝結放熱。", "ΔH = (−286) − (−242) = −44 kJ; condensation releases heat."),
        P("終點減起點：液態減氣態。", "Final minus initial: liquid minus gas."))
    ],
    '#tab2': [
      Q(P("2H₂(g) + O₂(g) → 2H₂O(l)，ΔH = −572 kJ。燃燒 0.5 mol H₂ 放熱多少？", "2H₂ + O₂ → 2H₂O(l), ΔH = −572 kJ. Heat released by 0.5 mol H₂?"),
        [P("143 kJ", "143 kJ"), P("286 kJ", "286 kJ"), P("572 kJ", "572 kJ"), P("1144 kJ", "1144 kJ")], 0,
        P("2 mol H₂ 放 572 kJ，0.5 mol 放 143 kJ。", "2 mol release 572 kJ, so 0.5 mol releases 143 kJ."),
        P("572 kJ 對應幾 mol 的 H₂？", "How many moles of H₂ give 572 kJ?")),
      Q(P("N₂(g) + 3H₂(g) → 2NH₃(g)，ΔH = −92 kJ。分解 1 mol NH₃ 的 ΔH 為何？", "N₂ + 3H₂ → 2NH₃, ΔH = −92 kJ. ΔH for decomposing 1 mol NH₃?"),
        [P("+46 kJ", "+46 kJ"), P("−46 kJ", "−46 kJ"), P("+92 kJ", "+92 kJ"), P("−92 kJ", "−92 kJ")], 0,
        P("倒寫得 +92 kJ（2 mol NH₃），1 mol 是 +46 kJ。", "Reversing gives +92 kJ for 2 mol, so +46 kJ per mole."),
        P("先倒寫，再看係數。", "Reverse first, then check the coefficient.")),
      Q(P("甲烷燃燒熱為 −890 kJ/mol。完全燃燒 8 g 甲烷（分子量 16）放熱多少？", "Methane: −890 kJ/mol. Heat from burning 8 g (M = 16)?"),
        [P("445 kJ", "445 kJ"), P("890 kJ", "890 kJ"), P("1780 kJ", "1780 kJ"), P("7120 kJ", "7120 kJ")], 0,
        P("8 ÷ 16 = 0.5 mol，0.5 × 890 = 445 kJ。", "8 ÷ 16 = 0.5 mol; 0.5 × 890 = 445 kJ."),
        P("先把公克換成莫耳。", "Convert grams to moles."))
    ],
    '#tab3': [
      Q(P("A → B，ΔH = −50 kJ；B → C，ΔH = +20 kJ。求 A → C 的 ΔH。", "A → B: −50 kJ. B → C: +20 kJ. Find ΔH for A → C."),
        [P("−30 kJ", "−30 kJ"), P("+30 kJ", "+30 kJ"), P("−70 kJ", "−70 kJ"), P("+70 kJ", "+70 kJ")], 0,
        P("(−50) + (+20) = −30 kJ。", "(−50) + (+20) = −30 kJ."),
        P("兩式相加時 ΔH 也相加。", "Add the equations and the ΔH values.")),
      Q(P("S + O₂ → SO₂，ΔH = −297 kJ；SO₂ + ½O₂ → SO₃，ΔH = −99 kJ。求 2S + 3O₂ → 2SO₃ 的 ΔH。", "S + O₂ → SO₂: −297 kJ. SO₂ + ½O₂ → SO₃: −99 kJ. Find ΔH for 2S + 3O₂ → 2SO₃."),
        [P("−792 kJ", "−792 kJ"), P("−396 kJ", "−396 kJ"), P("−693 kJ", "−693 kJ"), P("−495 kJ", "−495 kJ")], 0,
        P("相加得 −396 kJ（1 mol S），乘 2 是 −792 kJ。", "The sum is −396 kJ per mole S; doubled: −792 kJ."),
        P("先相加，再看目標式的係數。", "Add, then match the coefficients.")),
      Q(P("生成熱（kJ/mol）：CO₂ −394、H₂O(l) −286、C₂H₂(g) +227。C₂H₂ 的燃燒熱 ΔH 約為？", "Formation (kJ/mol): CO₂ −394, H₂O(l) −286, C₂H₂ +227. Combustion ΔH of C₂H₂?"),
        [P("−1301 kJ", "−1301 kJ"), P("−847 kJ", "−847 kJ"), P("−907 kJ", "−907 kJ"), P("−1074 kJ", "−1074 kJ")], 0,
        P("2(−394) + (−286) − (+227) = −1301 kJ。", "2(−394) + (−286) − (+227) = −1301 kJ."),
        P("C₂H₂ + 2.5O₂ → 2CO₂ + H₂O，生成物減反應物。", "C₂H₂ + 2.5O₂ → 2CO₂ + H₂O; products minus reactants."))
    ],
    '#tab4': [
      Q(P("乙醇（分子量 46）燃燒熱為 −1367 kJ/mol，每公克約放熱多少？", "Ethanol (M = 46) releases 1367 kJ/mol. About how much per gram?"),
        [P("29.7 kJ", "29.7 kJ"), P("13.7 kJ", "13.7 kJ"), P("46.0 kJ", "46.0 kJ"), P("62.9 kJ", "62.9 kJ")], 0,
        P("1367 ÷ 46 ≈ 29.7 kJ/g。", "1367 ÷ 46 ≈ 29.7 kJ/g."),
        P("每莫耳的熱量除以莫耳質量。", "Divide by the molar mass.")),
      Q(P("某液體燃料密度 0.80 g/mL，每公克放熱 30 kJ。每公升放熱多少？", "A liquid fuel has density 0.80 g/mL and gives 30 kJ/g. Heat per litre?"),
        [P("2.4 × 10⁴ kJ", "2.4 × 10⁴ kJ"), P("3.0 × 10⁴ kJ", "3.0 × 10⁴ kJ"), P("3.8 × 10⁴ kJ", "3.8 × 10⁴ kJ"), P("2.4 × 10¹ kJ", "2.4 × 10¹ kJ")], 0,
        P("1000 × 0.80 = 800 g，800 × 30 = 24000 kJ。", "1000 × 0.80 = 800 g; 800 × 30 = 24000 kJ."),
        P("1 L 有幾公克？", "How many grams are in 1 L?")),
      Q(P("某燃料放熱 2090 kJ，相當於多少 kcal？（1 kcal = 4.18 kJ）", "A fuel releases 2090 kJ. How many kcal? (1 kcal = 4.18 kJ)"),
        [P("500 kcal", "500 kcal"), P("418 kcal", "418 kcal"), P("873 kcal", "873 kcal"), P("209 kcal", "209 kcal")], 0,
        P("2090 ÷ 4.18 = 500 kcal。", "2090 ÷ 4.18 = 500 kcal."),
        P("kcal 是比較大的單位。", "The kcal is the larger unit."))
    ],
    '#tab5': [
      Q(P("3 mol 碳燃燒得到 1 mol CO 與 2 mol CO₂。共放熱多少？（生成 CO、CO₂ 每莫耳分別放熱 110、394 kJ）", "3 mol C gives 1 mol CO and 2 mol CO₂. Total heat? (110 and 394 kJ per mole)"),
        [P("898 kJ", "898 kJ"), P("614 kJ", "614 kJ"), P("1182 kJ", "1182 kJ"), P("504 kJ", "504 kJ")], 0,
        P("1 × 110 + 2 × 394 = 898 kJ。", "1 × 110 + 2 × 394 = 898 kJ."),
        P("各算各的，再相加。", "Compute each, then add.")),
      Q(P("1 mol 碳燃燒後放熱 252 kJ，產物只有 CO 與 CO₂。CO 有幾莫耳？（分別放熱 110、394 kJ）", "1 mol C releases 252 kJ, forming only CO and CO₂. Moles of CO? (110 and 394 kJ)"),
        [P("0.50 mol", "0.50 mol"), P("0.25 mol", "0.25 mol"), P("0.75 mol", "0.75 mol"), P("0.64 mol", "0.64 mol")], 0,
        P("110x + 394(1 − x) = 252，x = 0.50。", "110x + 394(1 − x) = 252 gives x = 0.50."),
        P("設 CO 為 x mol，CO₂ 就是 1 − x。", "Let CO = x and CO₂ = 1 − x.")),
      Q(P("1 mol 碳燃燒，若 CO 的比例增加，總放熱量如何改變？", "For 1 mol of carbon, what happens to the total heat if more CO forms?"),
        [P("變少，因為生成 CO 放熱較少", "Less, since CO releases less heat"), P("變多，因為生成 CO 用氧較少", "More, since CO uses less oxygen"), P("不變，因為碳的莫耳數沒有變", "Same, as moles of carbon are fixed"), P("不變，因為兩種產物都是氣體", "Same, since both products are gases")], 0,
        P("生成 CO 只放 110 kJ，比 CO₂ 的 394 kJ 少。", "Forming CO releases 110 kJ, less than 394 kJ."),
        P("比較兩條路每莫耳放的熱。", "Compare the heat of the two routes."))
    ]
  });
})();
