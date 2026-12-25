// 化13 有機化合物與聚合物：每分頁三題原創練習（選項順序由測驗元件打散）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const O = (...a) => a.map(([zh, en]) => P(zh, en));
  addStatic('hs_chem_27', {
    '#tab1': [
      Q(P("下列哪一個分子式符合開鏈烷類的通式？", "Which formula fits an open-chain alkane?"),
        O(["C₆H₁₄", "C₆H₁₄"], ["C₆H₁₂", "C₆H₁₂"], ["C₆H₁₀", "C₆H₁₀"], ["C₆H₆", "C₆H₆"]), 0,
        P("烷類是 CₙH₂ₙ₊₂，n＝6 時 H 為 14。", "Alkanes are CₙH₂ₙ₊₂, so 14 H for 6 C."),
        P("氫要比兩倍碳數多幾個？", "How many more H than twice C?")),
      Q(P("C₅H₁₂ 三種異構物中，沸點最低者的結構特徵是？", "What shape has the lowest-boiling C₅H₁₂ isomer?"),
        O(["支鏈最多、最接近球形", "most branched, nearly round"], ["只有一條支鏈、略彎曲", "one branch, slightly bent"], ["沒有支鏈、分子最細長", "no branches, long and thin"], ["三種結構的沸點相同", "all three boil the same"]), 0,
        P("支鏈越多、分子越接近球形，作用力越弱。", "More branching, rounder shape, weaker forces."),
        P("哪一種彼此貼得最少？", "Which touches its neighbours least?")),
      Q(P("下列哪一個和 1-丁烯是同分異構物？", "Which is an isomer of but-1-ene?"),
        O(["環丁烷", "cyclobutane"], ["環丙烷", "cyclopropane"], ["環戊烷", "cyclopentane"], ["甲基丙烷", "methylpropane"]), 0,
        P("環丁烷也是 C₄H₈。", "Cyclobutane is also C₄H₈."),
        P("先寫出每個分子式。", "Write every formula first."))
    ],
    '#tab2': [
      Q(P("鍵線式中的一個「轉折點」代表什麼？", "What does a corner in a bond-line drawing mean?"),
        O(["一個碳原子", "one carbon atom"], ["一個氫原子", "one hydrogen atom"], ["一個氧原子", "one oxygen atom"], ["一對電子", "one electron pair"]), 0,
        P("端點與轉折點都是碳。", "Ends and corners are carbons."),
        P("沒寫元素符號時預設是誰？", "Which element is left unwritten?")),
      Q(P("C₇H₈ 的不飽和度是多少？", "What is the unsaturation of C₇H₈?"),
        O(["4", "4"], ["3", "3"], ["5", "5"], ["7", "7"]), 0,
        P("(2×7＋2−8)÷2＝4，例如甲苯。", "(16 − 8)/2 = 4, for example toluene."),
        P("和同碳數的烷差幾個 H？", "How many H fewer than the alkane?")),
      Q(P("一個碳在鍵線式中連著 1 條單鍵和 1 條雙鍵，它帶幾個 H？", "A carbon has one single and one double bond. How many H?"),
        O(["1", "1"], ["0", "0"], ["2", "2"], ["3", "3"]), 0,
        P("已用掉 3 條鍵，剩 1 條。", "Three bonds used, one left."),
        P("碳總共要幾條鍵？", "How many bonds does carbon need?"))
    ],
    '#tab3': [
      Q(P("下列哪一對是「分子式相同、官能基不同」？", "Which pair has the same formula but different groups?"),
        O(["1-丁醇與乙醚", "butan-1-ol and diethyl ether"], ["乙醇與乙酸", "ethanol and ethanoic acid"], ["甲醇與甲醛", "methanol and formaldehyde"], ["苯與甲苯", "methylbenzene and benzene"]), 0,
        P("兩者都是 C₄H₁₀O。", "Both are C₄H₁₀O."),
        P("逐一寫分子式。", "Write out the formulas.")),
      Q(P("能使多倫試劑出現銀鏡的是哪一個？", "Which gives a silver mirror with Tollens’ reagent?"),
        O(["乙醛", "ethanal"], ["丙酮", "acetone"], ["乙醇", "ethanol"], ["甲烷", "methane"]), 0,
        P("醛基在鏈端，容易被氧化。", "The aldehyde group is easily oxidised."),
        P("誰的 C=O 在鏈端？", "Whose C=O is at the chain end?")),
      Q(P("分子中的 N 緊接著 C=O，這個官能基是什麼？", "N bonded directly to C=O is which group?"),
        O(["醯胺", "amide"], ["胺", "amine"], ["酯", "ester"], ["酮", "ketone"]), 0,
        P("-CONH- 是醯胺，近乎中性。", "-CONH- is an amide, nearly neutral."),
        P("看 N 的隔壁。", "Look at N’s neighbour."))
    ],
    '#tab4': [
      Q(P("100 個葡萄糖縮合成一條直鏈，會脫去幾個水？", "100 glucose units form one chain. How many water molecules leave?"),
        O(["99", "99"], ["100", "100"], ["101", "101"], ["50", "50"]), 0,
        P("n 個單體有 n−1 個連接處。", "n units have n − 1 links."),
        P("3 個珠子之間有幾段線？", "How many links join 3 beads?")),
      Q(P("聚乙烯是由乙烯經由什麼反應製成？", "How is polyethylene made from ethene?"),
        O(["雙鍵打開的加成聚合", "addition across double bonds"], ["脫去水分的縮合聚合", "condensation losing water"], ["醇和酸的酯化反應", "esterification with acid"], ["氫被換掉的取代反應", "substitution of hydrogen"]), 0,
        P("雙鍵打開相連，沒有小分子脫落。", "Double bonds open and join; nothing is lost."),
        P("有沒有掉出水？", "Is any water released?")),
      Q(P("2 個甘胺酸（分子量 75）結合成雙肽，分子量是多少？", "Two glycines (75 each) form a dipeptide of mass?"),
        O(["132", "132"], ["150", "150"], ["168", "168"], ["114", "114"]), 0,
        P("75×2−18＝132。", "75 × 2 − 18 = 132."),
        P("別忘了掉出的水。", "Do not forget the water."))
    ],
    '#tab5': [
      Q(P("苯的六個碳—碳鍵長度有何特徵？", "What about benzene’s six C–C bonds?"),
        O(["六個鍵全部一樣長", "all six are equal in length"], ["三長與三短交替排列", "three long and three short"], ["全部與單鍵一樣長", "all as long as single bonds"], ["全部與雙鍵一樣長", "all as short as double bonds"]), 0,
        P("電子平均分布在整個環上。", "The electrons are spread round the ring."),
        P("兩種畫法哪個才是真的？", "Which drawing is the real one?")),
      Q(P("苯在 FeBr₃ 催化下與 Br₂ 反應，主要是哪一類反應？", "Benzene and Br₂ with FeBr₃ undergo which reaction?"),
        O(["取代反應", "a substitution"], ["加成反應", "a ring addition"], ["聚合反應", "a polymerisation"], ["縮合反應", "a condensation"]), 0,
        P("H 被 Br 換掉，生成溴苯與 HBr。", "Br replaces H, giving bromobenzene and HBr."),
        P("反應後苯環還在嗎？", "Is the ring still there?")),
      Q(P("熱的酸性 KMnO₄ 可把甲苯氧化成什麼？", "Hot acidic KMnO₄ turns toluene into?"),
        O(["苯甲酸", "benzoic acid"], ["硝基苯", "nitrobenzene"], ["苯乙烷", "ethylbenzene"], ["苯甲胺", "benzylamine"]), 0,
        P("被氧化的是側鏈甲基，苯環保留。", "The methyl side chain is oxidised; the ring stays."),
        P("哪一部分比較容易被氧化？", "Which part is easier to oxidise?"))
    ]
  });
})();
