// 能量與代謝：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_17', {
    '#tab1': [
      q("吃下邦克列酸後，細胞缺能量的直接原因是？", "Why are cells short of energy after bongkrekic acid?",
        ["ATP出不了粒線體", "氧氣無法送進血液中", "葡萄糖進不了細胞中", "細胞核停止進行複製"], ["ATP remains in the matrix", "Oxygen stays in the lungs", "Sugar stays in the blood", "DNA stays in the nucleus"], 0, "想想 ANT 搬什麼。", "Think about what ANT carries.",
        "ANT 卡住，ATP 出不來、ADP 進不去。", "With ANT jammed, ATP cannot exit and ADP cannot enter."),
      q("有氧呼吸中，最後接收電子的是？", "What finally accepts the electrons in aerobic respiration?",
        ["二氧化碳", "氧氣分子", "葡萄糖類", "乳酸分子"], ["Ozone", "Oxygen", "Sugars", "Lactic"], 1, "產物是水。", "The product is water.",
        "O₂ 接收電子和 H⁺ 形成水。", "O₂ takes electrons and H⁺ to form water."),
      q("下列哪一個複合體不會把 H⁺ 打到膜間腔？", "Which complex does not pump H⁺?",
        ["複合體 I", "複合體 II", "複合體 III", "複合體 IV"], ["Complex I", "Complex II", "Complex III", "Complex IV"], 1, "看觀念小卡。", "See the concept card.",
        "只有 I、III、IV 打 H⁺。", "Only I, III and IV pump H⁺."),
    ],
    '#tab2': [
      q("提高受質濃度就能追回最大速率的是哪一種抑制？", "Which inhibition can be overcome by adding more substrate?",
        ["非競爭性抑制", "競爭性的抑制", "不競爭性抑制", "不可逆性抑制"], ["Noncompetitive", "By competition", "Uncompetitive", "Irreversible"], 1, "誰在搶同一個位置？", "Which one fights for the same seat?",
        "受質多到一定程度，就能搶贏抑制劑。", "Enough substrate out-competes the inhibitor."),
      q("抑制劑只和哪一種對象結合，稱為不競爭性抑制？", "In uncompetitive inhibition the inhibitor binds only what?",
        ["游離的酵素分子", "游離的受質分子", "酵素受質複合物", "反應後的產物分子"], ["The free enzyme", "The substrate S", "The ES complex", "The product P"], 2, "看文章最後一段。", "See the last paragraph.",
        "只結合酵素受質複合物。", "It binds only the enzyme–substrate complex."),
      q("某抑制劑使最大速率下降、半速受質濃度不變，它是？", "An inhibitor lowers the maximum rate but not the half-rate [S]. It is?",
        ["競爭性抑制劑", "非競爭抑制劑", "不競爭抑制劑", "受質的類似物"], ["Competitive", "Noncompetitive", "Uncompetitive", "Substrate-like"], 1, "親合力沒有變。", "Affinity did not change.",
        "不影響親合力、只讓速率下降，是非競爭性。", "Unchanged affinity with a lower rate means noncompetitive."),
    ],
    '#tab3': [
      q("CO₂ 很充足但光很弱時，限制因子是？", "With plenty of CO₂ but dim light, what limits the rate?",
        ["光的強度", "二氧化碳", "氧氣濃度", "植株高度"], ["Light level", "CO₂ supply", "O₂ content", "Stem height"], 0, "缺什麼？", "What is scarce?",
        "最缺的是光。", "Light is the scarce one."),
      q("光合作用放出的氧氣主要來自？", "The oxygen released in photosynthesis mainly comes from?",
        ["二氧化碳", "水分子中", "葡萄糖中", "礦物質裡"], ["The CO₂", "The water", "The sugar", "The soil"], 1, "看反應 A。", "Look at reaction A.",
        "光反應分解水放出 O₂。", "The light reactions split water and release O₂."),
      q("曲線變平後，想再提高速率應該？", "Once the curve is flat, how can the rate rise?",
        ["繼續增加二氧化碳量", "增強目前缺的光照量", "抽走燒杯中部分的水", "把水溫降到接近零度"], ["Keep adding more CO₂", "Give more light here", "Take some water away", "Cool it to nearly zero"], 1, "平的代表 CO₂ 不缺了。", "Flat means CO₂ is no longer short.",
        "要增加限制因子才有用。", "Only raising the limiting factor helps."),
    ],
    '#tab4': [
      q("某森林一年固定 30 單位、自己呼吸用掉 18 單位，淨初級生產量是？", "A forest fixes 30 units a year and respires 18. Net primary production is?",
        ["48 單位", "30 單位", "18 單位", "12 單位"], ["48 units", "30 units", "18 units", "12 units"], 3, "淨＝粗－呼吸。", "Net = gross − respiration.",
        "30 − 18 ＝ 12。", "30 − 18 = 12."),
      q("下列哪一種生態塔絕對不會倒置？", "Which pyramid can never be inverted?",
        ["數量塔", "生物量塔", "能量塔", "個體塔"], ["Number", "Weight", "Energy", "Counts"], 2, "能量傳遞一定有損失。", "Energy is always lost.",
        "上一階的能量一定比下一階少。", "Each level receives less energy than the one below."),
      q("溫度升高、呼吸變快時，光補償點通常？", "When warmth speeds respiration, the compensation point usually?",
        ["往下降低", "往上升高", "變成是零", "完全不變"], ["Falls", "Rises", "Zeroes", "Stays"], 1, "要打平更高的支出。", "There is a bigger bill to cover.",
        "需要更多光才能抵消呼吸。", "More light is needed to offset respiration."),
    ],
    '#tab5': [
      q("電池中放出電子的那一極，進行的是？", "What happens at the electrode where electrons are released?",
        ["氧化反應", "還原反應", "中和反應", "沉澱反應"], ["Oxidation", "Reduction", "Condensing", "Depositing"], 0, "失去電子叫什麼？", "What is losing electrons called?",
        "失去電子是氧化。", "Losing electrons is oxidation."),
      q("下列哪一類生物最適合放進 BPV 當發電微生物？", "Which organism best suits a BPV?",
        ["麵包酵母菌", "藍綠菌細胞", "食用的香菇", "土裡的蚯蚓"], ["A baker’s yeast", "A cyanobacterium", "A shiitake fungus", "A garden earthworm"], 1, "要能行光合作用。", "It must photosynthesise.",
        "藍綠菌是行光合作用的微生物。", "Cyanobacteria are photosynthetic microbes."),
      q("BPV 相對於矽晶太陽能板的特點是？", "What sets a BPV apart from silicon panels?",
        ["光線變弱時仍可能發電", "完全不需要任何微生物", "只能在大太陽底下運作", "發電功率一定比較更高"], ["It may still work at night", "It needs no microbes at all", "It works only in bright sun", "It always gives more power"], 0, "看第一段。", "See the first paragraph.",
        "其他代謝途徑在暗處仍逸散電子。", "Other metabolic pathways still leak electrons in the dark."),
    ],
  });
})();
