// Three original quantitative high-school chemistry checks per tab (15 total).
// Option lengths balanced for mcq_check.cjs (0 violations).
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, optZh, optEn, key, hz, he, sz, se) =>
    Q(P(zh, en), optZh.map((z, i) => P(z, optEn[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_chem_01', {
    '#tab1': [
      q(
        '進行濾紙層析實驗時，展開劑前沿上升 8.0 cm，某色素色點上升 5.2 cm。此色素的滯留因子 Rf 為何？',
        'In paper chromatography, the solvent front travels 8.0 cm while a dye spot moves 5.2 cm. What is the Rf value of this dye?',
        ['0.65', '1.54', '0.52', '0.35'],
        ['0.65', '1.54', '0.52', '0.35'],
        0,
        'Rf = 色點移動距離 ÷ 展開劑前沿距離。',
        'Rf = distance moved by spot ÷ distance moved by solvent front.',
        'Rf = 5.2 / 8.0 = 0.65，且必介於 0 與 1 之間。',
        'Rf = 5.2 / 8.0 = 0.65, which must lie between 0 and 1.'
      ),
      q(
        '同一濾紙層析系統中，若將展開時間拉長，使展開劑前沿從 6.0 cm 增至 9.0 cm，該純色素的 Rf 值會如何變化？',
        'In the same chromatography system, extending the run moves the solvent front from 6.0 cm to 9.0 cm. How does Rf change?',
        ['保持不變，因為色點的距離等比例增加', '變為原本 1.5 倍，因展開距離變長', '變為原本 2/3，因展開劑分母變大', '趨近於 1.0，因色素快速追上前緣'],
        ['Stays constant as the spot scales up evenly', 'Becomes 1.5 times larger as distance grows', 'Drops to 2/3 because the denominator grows', 'Approaches 1.0 as the dye catches the front'],
        0,
        '想一想：Rf 是物質與溶劑系統的特徵常數嗎？',
        'Recall whether Rf is a characteristic constant for a given solute-solvent system.',
        '固定溶劑與溫度下，色點與前沿等比例前進，故 Rf 值保持不變。',
        'At fixed solvent and temperature, spot and front move proportionally, so Rf stays constant.'
      ),
      q(
        '實驗室有乙醇（沸點 78°C）與水（沸點 100°C）的均勻混合液，以及 KNO₃ 與 NaCl 的固體混合物，最適合分別採用何種方法分離？',
        'Which pair of separation methods best separates miscible ethanol (78°C)/water (100°C) and solid KNO₃/NaCl?',
        ['分餾法；再結晶法', '過濾法；分液萃取', '層析法；簡易蒸發', '傾析法；分餾法'],
        ['Fractional distillation; crystallize', 'Filtration; liquid-liquid extraction', 'Chromatography; simple evaporation', 'Decantation; fractional distillation'],
        0,
        '互溶液體看沸點差，固體混合物看溶解度隨溫度變化差異。',
        'Miscible liquids rely on boiling-point difference; solid salts rely on solubility-temperature curves.',
        '乙醇與水沸點不同適用分餾；KNO₃ 與 NaCl 溶解度對溫度斜率不同適用再結晶。',
        'Boiling-point difference suits fractional distillation; solubility-slope difference suits recrystallization.'
      )
    ],
    '#tab2': [
      q(
        '碳與氧形成甲、乙兩種化合物：甲中 12 g 碳與 16 g 氧結合，乙中 6 g 碳與 16 g 氧結合。若固定碳質量為 12 g，甲與乙含氧質量比為何？',
        'Carbon and oxygen form compounds A (12 g C with 16 g O) and B (6 g C with 16 g O). Fixing C at 12 g, what is the O mass ratio A : B?',
        ['1 : 2', '1 : 1', '2 : 1', '3 : 2'],
        ['1 : 2', '1 : 1', '2 : 1', '3 : 2'],
        0,
        '先把乙化合物的碳質量放大成 12 g，再比較氧的質量。',
        'Scale compound B so carbon is 12 g, then compare oxygen masses.',
        '乙中 12 g 碳對應 32 g 氧，故甲 : 乙含氧質量比 = 16 : 32 = 1 : 2（符合倍比定律）。',
        'In B, 12 g C combines with 32 g O, giving an O mass ratio of 16 : 32 = 1 : 2 (multiple proportions).'
      ),
      q(
        '下列哪一組物質最適合用來說明道耳頓的「倍比定律」？',
        'Which pair of substances properly illustrates Dalton’s Law of Multiple Proportions?',
        ['NO 與 NO₂', 'HCl 與 HBr', 'O₂ 與 O₃', 'CO 與 CH₄'],
        ['NO and NO₂', 'HCl and HBr', 'O₂ and O₃', 'CO and CH₄'],
        0,
        '倍比定律比較「同一對元素」組成的不同化合物。',
        'Multiple proportions compares different compounds made of the exact same two elements.',
        'NO 與 NO₂ 皆僅由 N、O 兩元素組成；HCl/HBr 含不同鹵素，O₂/O₃ 是同素異形體，CO/CH₄ 元素不同。',
        'NO and NO₂ are binary compounds of the same two elements; HCl/HBr differ in halogen, O₂/O₃ are allotropes, CO/CH₄ differ.'
      ),
      q(
        '同溫同壓下，20 mL 氫氣與 10 mL 氧氣完全反應生成 20 mL 水蒸氣。此實驗結果最直接支持哪一項推論？',
        'At constant T and P, 20 mL H₂ reacts completely with 10 mL O₂ to form 20 mL steam. What does this directly support?',
        ['氧氣為雙原子，同體積含同數分子', '氧原子在化學反應中可被切為兩半', '氣體反應前後的總體積皆嚴格守恆', '水蒸氣分子由一顆氫與一顆氧組成'],
        ['O₂ is diatomic; equal volumes hold equal molecules', 'Oxygen atoms split into two halves during reaction', 'Total gas volume is always conserved in reactions', 'Each steam molecule holds one H atom and one O atom'],
        0,
        '想想亞佛加厥如何化解「1 份氧變成 2 份水蒸氣」的矛盾。',
        'Recall how Avogadro resolved 1 volume of oxygen producing 2 volumes of steam.',
        '依亞佛加厥假說，體積比等於分子數比 2 : 1 : 2，1 個 O₂ 分子拆成 2 顆 O 原子分配給 2 個 H₂O，不須切割原子。',
        'Volume ratios equal molecule ratios 2 : 1 : 2; one O₂ splits into 2 O atoms for two H₂O molecules without splitting atoms.'
      )
    ],
    '#tab3': [
      q(
        '湯姆森以不同金屬製作陰極射線管的陰極，結果測得的荷質比 e/m 皆相同。這項證據主要說明什麼？',
        'Thomson measured the exact same charge-to-mass ratio e/m for cathode rays regardless of the cathode metal. What does this prove?',
        ['電子是各原子皆含有的基本粒子', '所有金屬原子的原子量完全相同', '陰極射線其實是不帶電的電磁波', '電子質量遠大於金屬原子的核重'],
        ['Electrons are universal constituents of all atoms', 'All metal atoms share the exact same atomic mass', 'Cathode rays are actually neutral electromagnetic waves', 'Electron mass far exceeds the metal nuclear mass'],
        0,
        '換不同元素當電極卻跑出完全一樣的帶負電粒子，代表什麼？',
        'If every element emits the identical negatively charged particle, what does that imply?',
        '不論陰極材質為何，射線荷質比 e/m 皆為 1.76×10¹¹ C/kg，證明電子是所有原子的共同組件。',
        'Identical e/m = 1.76×10¹¹ C/kg across all cathode metals proves electrons exist in every atom.'
      ),
      q(
        '拉塞福以 α 粒子撞擊極薄金箔時，約有萬分之一的粒子發生大角度偏折甚至反彈。這項現象最直接推翻了舊模型並證明了什麼？',
        'In Rutherford’s gold foil experiment, ~1 in 10,000 alpha particles deflected sharply or rebounded. What did this prove?',
        ['正電與絕大部分質量在極小核內', '原子是實心不可分割的帶電球體', '電子帶正電且均勻鑲嵌在最外層', '金箔原子之間緊密相貼毫無空隙'],
        ['Positive charge and mass concentrate in a tiny nucleus', 'Atoms are solid, indivisible uniformly charged spheres', 'Electrons are positive and embedded on the surface', 'Gold atoms touch tightly with no empty space inside'],
        0,
        '要讓高速帶正電的重粒子反彈，必須撞到極集中且帶同性電的質量中心。',
        'Rebounding a fast, heavy positive alpha particle requires a tiny, dense positive core.',
        '絕大多數穿過代表原子多為空曠空間；極少數大角度反彈證明正電荷與質量集中在極小的原子核。',
        'Most pass through (empty space), while rare sharp rebounds prove a tiny, dense, positive nucleus.'
      ),
      q(
        '★ 依據拉塞福散射公式 tan(θ/2) = kZe² / (bK)，若將靶材從鋁箔（Z=13）換成金箔（Z=79）且瞄準距 b 與動能 K 不變，散射角 θ 會如何變化？',
        '★ By tan(θ/2) = kZe² / (bK), replacing Al foil (Z=13) with Au foil (Z=79) at the same b and K makes scattering angle θ:',
        ['顯著變大，因庫侖斥力正比於核電荷 Z', '保持不變，因散射角只與瞄準距 b 有關', '顯著變小，因金原子核體積較大且鬆散', '固定為 90°，因 α 粒子電荷保持 +2e'],
        ['Increases sharply because repulsion scales with Z', 'Stays unchanged because θ depends only on impact b', 'Decreases sharply because gold nuclei are far looser', 'Stays fixed at 90° because alpha charge stays +2e'],
        0,
        '觀察公式中 Z 在分子還是分母。',
        'Check whether Z appears in the numerator or denominator of tan(θ/2).',
        'Z 在分子，Z 由 13 增至 79 使 tan(θ/2) 變大超過 6 倍，故散射角 θ 顯著變大。',
        'Z is in the numerator; raising Z from 13 to 79 increases tan(θ/2) over sixfold, increasing θ.'
      )
    ],
    '#tab4': [
      q(
        '某離子符號為 ⁵⁶₂₆Fe³⁺，下列關於此離子所含質子數、中子數與電子數的組合何者正確？',
        'For the ion ⁵⁶₂₆Fe³⁺, which combination of protons, neutrons, and electrons is correct?',
        ['質子 26、中子 30、電子 23', '質子 26、中子 56、電子 29', '質子 30、中子 26、電子 23', '質子 26、中子 30、電子 29'],
        ['26 protons, 30 neutrons, 23 electrons', '26 protons, 56 neutrons, 29 electrons', '30 protons, 26 neutrons, 23 electrons', '26 protons, 30 neutrons, 29 electrons'],
        0,
        '中子數 = A − Z；帶 +3 價表示失去了 3 顆電子。',
        'Neutrons = A − Z; a +3 charge means 3 electrons were lost.',
        'Z = 26（質子），N = 56 − 26 = 30（中子），失去 3 顆電子後餘 26 − 3 = 23 顆電子。',
        'Z = 26 protons, N = 56 − 26 = 30 neutrons, and 26 − 3 = 23 electrons.'
      ),
      q(
        '自然界中硼（B）有 ¹⁰B（質量 10.0 u，豐度 20%）與 ¹¹B（質量 11.0 u，豐度 80%）兩種同位素，則硼的平均原子量約為何？',
        'Natural boron consists of 20% ¹⁰B (10.0 u) and 80% ¹¹B (11.0 u). What is its average atomic mass?',
        ['10.8 u', '10.5 u', '10.2 u', '10.9 u'],
        ['10.8 u', '10.5 u', '10.2 u', '10.9 u'],
        0,
        '用天然豐度做加權平均：M = M₁f₁ + M₂f₂。',
        'Compute the abundance-weighted mean: M = M₁f₁ + M₂f₂.',
        'M = 10.0 × 0.20 + 11.0 × 0.80 = 2.0 + 8.8 = 10.8 u。',
        'M = 10.0 × 0.20 + 11.0 × 0.80 = 2.0 + 8.8 = 10.8 u.'
      ),
      q(
        '★ 自然界 ³⁵Cl 與 ³⁷Cl 的豐度比約為 3 : 1。若將氯氣（Cl₂）送入質譜儀分析，分子離子峰 m/z = 70、72、74 的強度比約為何？',
        '★ Natural ³⁵Cl : ³⁷Cl is about 3 : 1. In a mass spectrum of Cl₂ gas, what is the approximate intensity ratio of peaks at m/z = 70, 72, and 74?',
        ['9 : 6 : 1', '9 : 3 : 1', '3 : 2 : 1', '6 : 3 : 1'],
        ['9 : 6 : 1', '9 : 3 : 1', '3 : 2 : 1', '6 : 3 : 1'],
        0,
        '別忘了 m/z = 72 有 (35,37) 與 (37,35) 兩種排列！',
        'Remember m/z = 72 has two permutations: (35,37) and (37,35)!',
        '由 (3/4 + 1/4)² 展開得 (9/16) : 2(3/16) : (1/16) = 9 : 6 : 1。',
        'Expanding (3/4 + 1/4)² gives 9/16 : 6/16 : 1/16 = 9 : 6 : 1.'
      )
    ],
    '#tab5': [
      q(
        '莫斯利量測多種元素的特徵 X 射線頻率 ν 後，發現 √ν 與原子序 Z 成線性關係。這項發現徹底解決了週期表的哪項關鍵問題？',
        'Moseley found √ν scales linearly with Z for characteristic X-rays. What key periodic-table puzzle did this resolve?',
        ['依原子序排序，解釋 Ar/K 倒置', '證明所有元素的原子量皆必為整數倍數', '推翻電子存在並改以中子定化學性質', '發現每週期所含元素個數皆完全相同'],
        ['Ordered the table by Z, solving the Ar/K anomaly', 'Proved all atomic weights must be exact integers', 'Disproved electrons and linked chemistry to neutrons', 'Showed every period must hold the same element count'],
        0,
        'Ar (Z=18, 39.95) 比 K (Z=19, 39.10) 重，卻排在前面。',
        'Ar (Z=18, 39.95) is heavier than K (Z=19, 39.10) yet precedes it.',
        '莫斯利定律證明決定元素位置與化學週期性的是質子數 Z，因此 Ar(18) 理當排在 K(19) 之前。',
        'Moseley’s law proved proton number Z governs periodicity, placing Ar(18) before K(19).'
      ),
      q(
        '★ 依莫斯利定律 √ν = a(Z − 1)，若 X 元素的 K_α 特徵 X 射線頻率是 Y 元素的 4 倍，且 Y 為鈉（Z = 11），則 X 的原子序 Z 為何？',
        '★ By Moseley’s law √ν = a(Z − 1), if element X has 4 times the K_α X-ray frequency of sodium (Z = 11), what is Z of element X?',
        ['Z = 21（鈧 Sc）', 'Z = 22（鈦 Ti）', 'Z = 41（鈮 Nb）', 'Z = 44（釕 Ru）'],
        ['Z = 21 (Sc)', 'Z = 22 (Ti)', 'Z = 41 (Nb)', 'Z = 44 (Ru)'],
        0,
        '頻率變 4 倍代表 √ν 變 2 倍，注意要減 1（Z − 1）！',
        'Four times the frequency means √ν doubles—remember to use (Z − 1)!',
        '√(ν_X / ν_Y) = 2 = (Z_X − 1) / (11 − 1) = (Z_X − 1) / 10，故 Z_X − 1 = 20，Z_X = 21。',
        '√(ν_X / ν_Y) = 2 = (Z_X − 1)/(11 − 1), so Z_X − 1 = 20 and Z_X = 21.'
      ),
      q(
        '比較第三週期元素 Na (Z=11)、Al (Z=13)、Cl (Z=17) 與第四週期 K (Z=19) 的原子半徑大小順序，何者正確？',
        'Which ordering of atomic radius for Na (Z=11), Al (Z=13), Cl (Z=17), and K (Z=19) is correct?',
        ['K > Na > Al > Cl', 'Cl > Al > Na > K', 'Na > Al > Cl > K', 'K > Cl > Al > Na'],
        ['K > Na > Al > Cl', 'Cl > Al > Na > K', 'Na > Al > Cl > K', 'K > Cl > Al > Na'],
        0,
        '同週期右移有效核電荷增加（半徑變小）；跨到下一週期多一層電子（半徑驟增）。',
        'Across a period, higher Z_eff shrinks radius; moving down a period adds a shell and enlarges radius.',
        'K 有 4 層電子故最大；Na、Al、Cl 皆為 3 層，Z_eff 遞增使半徑遞減，故 K > Na > Al > Cl。',
        'K has 4 shells (largest); Na, Al, Cl have 3 shells with rising Z_eff, so K > Na > Al > Cl.'
      )
    ]
  });
})();
