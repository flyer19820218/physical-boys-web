// 化2 莫耳與化學計量：每分頁 3 題原創隨堂練習（共 15 題）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));
  const n = a => [a, a];

  addStatic('hs_chem_02', {
    '#tab1': [
      q('9.0 g 的水（H₂O = 18）含有幾個水分子？', 'How many molecules are in 9.0 g of water (M = 18)?',
        ...n(['3×10²³', '6×10²³', '9×10²³', '2×10²³']), 0, '先求莫耳數。', 'Find moles first.',
        '9.0 ÷ 18 = 0.5 mol，0.5 × 6×10²³ = 3×10²³。', '0.5 mol × 6×10²³ = 3×10²³.'),
      q('下列何者含有的原子總數最多？', 'Which contains the most atoms?',
        ['0.3 mol 的 CH₄', '0.4 mol 的 CO₂', '0.6 mol 的 O₂', '1.0 mol 的 He'], ['0.3 mol of CH₄', '0.4 mol of CO₂', '0.6 mol of O₂', '1.0 mol of He'],
        0, '莫耳數乘上每個分子的原子數。', 'Multiply moles by atoms per molecule.',
        'CH₄：0.3×5＝1.5，大於 1.2、1.2、1.0。', 'CH₄: 0.3×5 = 1.5, above 1.2, 1.2 and 1.0.'),
      q('某氣體分子 1.5×10²³ 個重 11 g，其分子量為何？', '1.5×10²³ molecules of a gas weigh 11 g. Find its molar mass.',
        ...n(['22', '44', '66', '11']), 1, '1.5×10²³ 是幾莫耳？', 'How many moles is 1.5×10²³?',
        '0.25 mol 重 11 g，1 mol 重 44 g。', '0.25 mol weighs 11 g, so 1 mol weighs 44 g.')
    ],
    '#tab2': [
      q('某氧化物含硫 40%、氧 60%（S=32，O=16），實驗式為何？', 'An oxide is 40% S and 60% O (S 32, O 16). Empirical formula?',
        ...n(['SO', 'SO₂', 'SO₃', 'S₂O₃']), 2, '百分比除以原子量。', 'Divide by atomic mass.',
        '40/32 : 60/16 = 1.25 : 3.75 = 1 : 3。', '1.25 : 3.75 = 1 : 3.'),
      q('實驗式 CH₂、分子量 56 的化合物，分子式為何？', 'Empirical CH₂, molar mass 56. Molecular formula?',
        ...n(['C₂H₄', 'C₃H₆', 'C₄H₈', 'C₅H₁₀']), 2, 'CH₂ 的式量是 14。', 'CH₂ has formula mass 14.',
        '56 ÷ 14 = 4，故為 C₄H₈。', '56 ÷ 14 = 4, so C₄H₈.'),
      q('12.5 g 的 CuSO₄·5H₂O（式量 250）完全脫水後剩多少克？', 'What mass remains after fully dehydrating 12.5 g of CuSO₄·5H₂O (M 250)?',
        ...n(['4.5 g', '8.0 g', '9.0 g', '10.5 g']), 1, '無水硫酸銅式量 160。', 'Anhydrous CuSO₄ has M = 160.',
        '0.05 mol × 160 = 8.0 g。', '0.05 mol × 160 = 8.0 g.')
    ],
    '#tab3': [
      q('2H₂ + O₂ → 2H₂O 中，4 g 氫氣完全燃燒需幾克氧氣？', 'In 2H₂ + O₂ → 2H₂O, what mass of O₂ burns 4 g of H₂?',
        ...n(['8 g', '16 g', '32 g', '64 g']), 2, '先換成莫耳。', 'Convert to moles.',
        '2 mol H₂ 需 1 mol O₂＝32 g。', '2 mol H₂ needs 1 mol O₂ = 32 g.'),
      q('N₂ + 3H₂ → 2NH₃ 中，生成 6 mol NH₃ 需幾莫耳 H₂？', 'In N₂ + 3H₂ → 2NH₃, how much H₂ makes 6 mol NH₃?',
        ...n(['4 mol', '6 mol', '9 mol', '12 mol']), 2, '看係數比 3：2。', 'Use the ratio 3 : 2.',
        '6 × 3/2 = 9 mol。', '6 × 3/2 = 9 mol.'),
      q('A + 2B → C 中，7 g A 恰與 4 g B 反應。A、B 分子量比為何？', 'In A + 2B → C, 7 g of A reacts with 4 g of B. Molar mass ratio A : B?',
        ...n(['7 : 4', '7 : 2', '7 : 8', '14 : 4.5']), 1, '質量除以係數。', 'Divide mass by coefficient.',
        '7/1 : 4/2 = 7 : 2。', '7/1 : 4/2 = 7 : 2.')
    ],
    '#tab4': [
      q('3 mol H₂ 與 2 mol O₂ 反應生成水，最多得幾莫耳水？', '3 mol H₂ reacts with 2 mol O₂. Maximum water?',
        ...n(['2 mol', '3 mol', '4 mol', '5 mol']), 1, '比較莫耳數除以係數。', 'Compare moles ÷ coefficient.',
        'H₂ 為限量試劑，生成 3 mol 水。', 'H₂ is limiting: 3 mol of water.'),
      q('理論產量 80 g，實得 60 g，產率為何？', 'Theoretical yield 80 g, actual 60 g. Percent yield?',
        ...n(['60%', '75%', '80%', '133%']), 1, '實際 ÷ 理論。', 'Actual ÷ theoretical.',
        '60 ÷ 80 = 75%。', '60 ÷ 80 = 75%.'),
      q('敞口燒杯中 10 g CaCO₃ 與足量鹽酸完全反應，總質量減少多少？（CaCO₃=100）', '10 g of CaCO₃ reacts with excess HCl in an open beaker (M 100). Mass lost?',
        ...n(['2.2 g', '4.4 g', '5.6 g', '10 g']), 1, '跑掉的是 CO₂。', 'CO₂ escapes.',
        '0.1 mol CaCO₃ 放出 0.1 mol CO₂＝4.4 g。', '0.1 mol CO₂ = 4.4 g.')
    ],
    '#tab5': [
      q('CH₄ 與 H₂ 共 1 mol，完全燃燒耗 O₂ 1.4 mol。CH₄ 有幾莫耳？', 'CH₄ and H₂ total 1 mol and use 1.4 mol O₂. Moles of CH₄?',
        ...n(['0.4 mol', '0.5 mol', '0.6 mol', '0.7 mol']), 2, 'CH₄ 耗氧 2，H₂ 耗氧 0.5。', 'CH₄ uses 2, H₂ uses 0.5.',
        '2x + 0.5(1−x) = 1.4，x = 0.6。', '2x + 0.5(1−x) = 1.4, x = 0.6.'),
      q('1 mol 乙醇 C₂H₅OH 完全燃燒需幾莫耳 O₂？', 'How much O₂ burns 1 mol of ethanol C₂H₅OH?',
        ...n(['2 mol', '2.5 mol', '3 mol', '3.5 mol']), 2, '分子本身含有氧。', 'The molecule already holds oxygen.',
        'x + y/4 − z/2 = 2 + 1.5 − 0.5 = 3。', '2 + 1.5 − 0.5 = 3.'),
      q('Mg 與 Al 各 0.2 mol 與足量鹽酸反應，共生成幾莫耳 H₂？', '0.2 mol each of Mg and Al react with excess HCl. Total H₂?',
        ...n(['0.4 mol', '0.5 mol', '0.6 mol', '0.8 mol']), 1, 'Al 每莫耳放出 1.5 莫耳 H₂。', 'Each mol of Al gives 1.5 mol H₂.',
        '0.2 + 0.3 = 0.5 mol。', '0.2 + 0.3 = 0.5 mol.')
    ]
  });
})();
