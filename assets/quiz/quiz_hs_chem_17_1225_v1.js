// 化學平衡與沉澱溶解：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const O = (...a) => a.map(([zh, en]) => P(zh, en));
  addStatic('hs_chem_17', {
    '#tab1': [
      Q(P("密閉容器中的可逆反應達到平衡時，下列何者正確？", "A reversible reaction in a closed vessel is at equilibrium. Which is true?"),
        O(["正、逆反應速率相等且不為零", "Both rates are equal, and not zero"], ["正、逆反應都已經停止不再進行", "Both reactions have stopped completely"], ["反應物與生成物的濃度必定相等", "Reactant and product levels are equal"], ["反應物已經全部轉變成了生成物", "All reactants have turned into products"]), 0,
        P("動態平衡：兩邊都在進行而且一樣快，濃度固定但不一定相等。", "Dynamic equilibrium: both proceed equally fast; concentrations are fixed, not necessarily equal."),
        P("「看起來沒變」是因為什麼互相抵消？", "What cancels out so nothing seems to change?")),
      Q(P("N₂(g) + 3H₂(g) ⇌ 2NH₃(g) 的平衡常數式為何？", "What is K for N₂ + 3H₂ ⇌ 2NH₃?"),
        O(["[NH₃]² ／ ([N₂][H₂]³)", "[NH₃]² / ([N₂][H₂]³)"], ["[N₂][H₂]³ ／ [NH₃]²", "[N₂][H₂]³ / [NH₃]²"], ["[NH₃] ／ ([N₂][H₂])", "[NH₃] / ([N₂][H₂])"], ["2[NH₃] ／ ([N₂]·3[H₂])", "2[NH₃] / ([N₂]·3[H₂])"]), 0,
        P("生成物在分子、反應物在分母，係數寫在次方。", "Products over reactants, coefficients as powers."),
        P("係數是乘在前面，還是寫在右上角？", "Do coefficients multiply, or become powers?")),
      Q(P("某反應 K = 50，此刻算得 Q = 5，反應會如何？", "K = 50 and at this moment Q = 5. What happens?"),
        O(["向右淨反應，直到 Q 等於 50", "Net forward until Q reaches 50"], ["向左淨反應，直到 Q 等於 50", "Net reverse until Q reaches 50"], ["向右淨反應，直到 K 降到 5", "Net forward until K falls to 5"], ["已經平衡，各濃度維持不變", "Already at equilibrium, no change"]), 0,
        P("Q < K，生成物還不夠，向右；K 在定溫下不變。", "Q < K means too few products, so it goes right; K stays fixed."),
        P("會改變的是 Q 還是 K？", "Which one changes, Q or K?"))
    ],
    '#tab2': [
      Q(P("2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O，加入 NaOH 後顏色如何？", "2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O. What colour after adding NaOH?"),
        O(["偏黃，因為平衡向左移動", "Yellower, as it shifts left"], ["偏橙，因為平衡向左移動", "Oranger, as it shifts left"], ["偏黃，因為平衡向右移動", "Yellower, as it shifts right"], ["偏橙，因為平衡向右移動", "Oranger, as it shifts right"]), 0,
        P("OH⁻ 中和 H⁺，平衡向左補回 H⁺，黃色的 CrO₄²⁻ 增加。", "OH⁻ removes H⁺, so it shifts left and yellow CrO₄²⁻ increases."),
        P("NaOH 會讓哪一種離子變少？", "Which ion does NaOH remove?")),
      Q(P("定溫下把下列平衡系的體積壓縮，哪一個不會移動？", "At constant T the volume is reduced. Which equilibrium does not shift?"),
        O(["H₂(g)＋I₂(g) ⇌ 2HI(g)", "H₂(g)+I₂(g) ⇌ 2HI(g)"], ["N₂(g)＋3H₂(g) ⇌ 2NH₃(g)", "N₂(g)+3H₂(g) ⇌ 2NH₃(g)"], ["2SO₂(g)＋O₂(g) ⇌ 2SO₃(g)", "2SO₂(g)+O₂(g) ⇌ 2SO₃(g)"], ["PCl₅(g) ⇌ PCl₃(g)＋Cl₂(g)", "PCl₅(g) ⇌ PCl₃(g)+Cl₂(g)"]), 0,
        P("兩邊氣體都是 2 莫耳，壓縮對兩邊的影響相同。", "Both sides have 2 moles of gas, so compression affects them equally."),
        P("數一數兩邊的氣體莫耳數。", "Count the gas moles on each side.")),
      Q(P("某放熱反應達平衡後升高溫度，下列何者正確？", "An exothermic equilibrium is heated. Which is true?"),
        O(["向左移動，而且 K 變小", "Shifts left and K gets smaller"], ["向右移動，而且 K 變大", "Shifts right and K gets larger"], ["向左移動，但是 K 不變", "Shifts left but K is unchanged"], ["向右移動，但是 K 不變", "Shifts right but K is unchanged"]), 0,
        P("升溫往吸熱方向（放熱反應的逆向）移動，K 隨之變小。", "Heating favours the endothermic (reverse) direction, lowering K."),
        P("哪一個方向會把多的熱吸掉？", "Which direction absorbs the extra heat?"))
    ],
    '#tab3': [
      Q(P("C(s) + CO₂(g) ⇌ 2CO(g) 的平衡常數式為何？", "What is K for C(s) + CO₂(g) ⇌ 2CO(g)?"),
        O(["[CO]² ／ [CO₂]", "[CO]² / [CO₂]"], ["[CO]² ／ [C]", "[CO]² / [C] "], ["2[CO] ／ [CO₂]", "2[CO] / [CO₂]"], ["[CO₂] ／ [CO]²", "[CO₂] / [CO]²"]), 0,
        P("純固體 C 不列入，CO 的係數 2 寫成次方。", "Solid C is left out; CO's coefficient becomes a power."),
        P("固體的濃度會隨用量改變嗎？", "Does a solid's concentration depend on its amount?")),
      Q(P("CaCO₃ 分解達平衡後，定溫下把容器體積加倍（固體仍有剩），新平衡時？", "CaCO₃ is at equilibrium; the volume doubles at constant T and solids remain. Then?"),
        O(["CO₂ 壓力不變，莫耳數變多", "Same CO₂ pressure, more moles"], ["CO₂ 壓力減半，莫耳數不變", "Half the pressure, same moles"], ["CO₂ 壓力不變，莫耳數不變", "Same CO₂ pressure, same moles"], ["CO₂ 壓力減半，莫耳數變多", "Half the pressure, more moles"]), 0,
        P("壓力由溫度決定；體積變大，要多分解一些才能維持同樣壓力。", "Temperature fixes the pressure, so more must decompose to fill the larger volume."),
        P("定溫下 K 有沒有變？", "Does K change at constant T?")),
      Q(P("對 CaCO₃ ⇌ CaO + CO₂ 的平衡系，哪個操作能讓 CO₂ 壓力變大？", "For CaCO₃ ⇌ CaO + CO₂, which change raises the CO₂ pressure?"),
        O(["升高系統的溫度", "Raise the temperature"], ["加入更多碳酸鈣", "Add much more CaCO₃"], ["移走一些氧化鈣", "Take away some CaO"], ["壓縮容器的體積", "Shrink the container"]), 0,
        P("只有溫度能改變 K，也就是平衡時的 CO₂ 壓力。", "Only temperature changes K, the equilibrium CO₂ pressure."),
        P("哪個操作會改變 K？", "Which change alters K?"))
    ],
    '#tab4': [
      Q(P("下列哪一對水溶液混合後，會同時生成兩種沉澱？", "Which pair of solutions gives two precipitates at once?"),
        O(["CuSO₄ 與 Ba(OH)₂", "CuSO₄ and Ba(OH)₂"], ["CuSO₄ 與 Ba(NO₃)₂", "CuSO₄ and Ba(NO₃)₂"], ["CuCl₂ 與 Ba(NO₃)₂", "CuCl₂ and Ba(NO₃)₂"], ["BaCl₂ 與 Na₂SO₄", "BaCl₂ and Na₂SO₄"]), 0,
        P("Ba(OH)₂ 那組生成 Cu(OH)₂ 和 BaSO₄ 兩種沉澱，其他組最多只有 BaSO₄。", "Cu(OH)₂ and BaSO₄ both precipitate; the other pairs give at most BaSO₄."),
        P("兩兩交換離子，看有幾種難溶。", "Swap partners and count the insoluble products.")),
      Q(P("Ba(OH)₂ 逐滴加入稀硫酸，燈泡亮度如何變化？", "Ba(OH)₂ is dripped into dilute sulfuric acid. How does the bulb change?"),
        O(["先變暗，再變亮", "Dims and then brightens"], ["先變亮，再變暗", "Brightens and then dims"], ["一直越來越亮", "Keeps getting brighter"], ["亮度始終不變", "Does not change at all"]), 0,
        P("生成 BaSO₄ 沉澱和水，離子先減少；過量後又增加。", "BaSO₄ and water form, removing ions; excess adds them back."),
        P("反應產物裡還有多少離子？", "How many ions do the products leave?")),
      Q(P("導電度最主要反映溶液中的什麼？", "What does conductivity mainly reflect?"),
        O(["能自由移動的離子多寡", "How many ions can move freely"], ["加入物質的總質量多寡", "The total mass that was added"], ["溶液裡水分子數量多寡", "The number of water molecules"], ["杯底沉澱固體數量多寡", "The amount of solid settled"]), 0,
        P("電流靠移動的離子傳送，沉澱中的離子無法移動。", "Moving ions carry the current; ions locked in solids cannot."),
        P("誰在搬運電荷？", "What carries the charge?"))
    ],
    '#tab5': [
      Q(P("AgCl 的 Ksp = 1.6×10⁻¹⁰，在純水中的溶解度為何？", "Ksp of AgCl is 1.6×10⁻¹⁰. Its solubility in water?"),
        O(["約 1.3×10⁻⁵ M", "about 1.3×10⁻⁵ M"], ["約 1.6×10⁻¹⁰ M", "about 1.6×10⁻¹⁰ M"], ["約 8.0×10⁻¹¹ M", "about 8.0×10⁻¹¹ M"], ["約 3.2×10⁻¹⁰ M", "about 3.2×10⁻¹⁰ M"]), 0,
        P("s² = 1.6×10⁻¹⁰，s = √(1.6×10⁻¹⁰) ≈ 1.3×10⁻⁵ M。", "s² = 1.6×10⁻¹⁰, so s ≈ 1.3×10⁻⁵ M."),
        P("兩種離子濃度都是 s。", "Both ion concentrations equal s.")),
      Q(P("在飽和 AgCl 溶液（杯底有固體）中加入 NaCl，會如何？", "NaCl is added to saturated AgCl with solid present. What happens?"),
        O(["固體變多，Ksp 不變", "More solid, same Ksp"], ["固體變少，Ksp 不變", "Less solid, same Ksp"], ["固體變多，Ksp 變小", "More solid, smaller Ksp"], ["固體變少，Ksp 變大", "Less solid, larger Ksp"]), 0,
        P("同離子 Cl⁻ 使平衡左移；定溫下 Ksp 不變。", "The common ion Cl⁻ shifts it left; Ksp is fixed at constant T."),
        P("增加的是哪一種離子？", "Which ion increased?")),
      Q(P("CaCO₃ 在下列哪一種液體中溶解量最多？", "In which liquid does the most CaCO₃ dissolve?"),
        O(["通入 CO₂ 的水", "Water bubbled with CO₂"], ["稀 Na₂CO₃ 溶液", "A dilute Na₂CO₃ solution"], ["稀 CaCl₂ 溶液", "A dilute CaCl₂ solution"], ["同樣體積的蒸餾水", "Pure water, same volume"]), 0,
        P("CO₂ 使 CO₃²⁻ 轉成 HCO₃⁻；另外兩種含同離子，反而溶得更少。", "CO₂ turns CO₃²⁻ into HCO₃⁻; the others share an ion and dissolve less."),
        P("哪一種會把離子從平衡裡拿走？", "Which one removes an ion from the equilibrium?"))
    ]
  });
})();
