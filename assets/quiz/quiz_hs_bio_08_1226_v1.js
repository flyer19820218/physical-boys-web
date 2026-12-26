// 酵素與細胞能量：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_08', {
    '#tab1': [
      q("受質已經很多，想再加快反應，該增加什麼？", "Substrate is plentiful. To speed up, add more…",
        ["酵素的量", "受質的量", "產物的量", "水的體積"], ["enzymes", "substrate", "product", "solvent"], 0, "誰被占滿了？", "What is fully occupied?",
        "酵素已全部占滿，增加酵素才能提高上限。", "All enzymes are busy; more enzyme raises the ceiling."),
      q("加很多受質就能恢復最大速率，是哪一型抑制？", "Extra substrate restores Vmax. Which inhibition?",
        ["非競爭型抑制", "競爭型抑制劑", "反競爭型抑制", "不可逆型抑制"], ["allosteric", "competitive", "uncompetitive", "irreversible"], 1, "誰和受質搶位置？", "Which one competes for the site?",
        "競爭型和受質搶活化位，受質多就搶得贏。", "A competitive inhibitor is outcompeted by substrate."),
      q("反競爭型抑制劑會接在哪裡？", "An uncompetitive inhibitor binds to…",
        ["只接游離酵素E", "只接ES複合體", "只接受質分子S", "只接產物分子P"], ["free enzyme only", "the ES complex", "substrate only", "product only"], 1, "名字裡的「反」。", "It waits for the substrate.",
        "受質先接上，抑制劑才有地方可接。", "It binds only after the substrate has."),
    ],
    '#tab2': [
      q("電子傳遞鏈最後接住電子的是？", "What accepts electrons at the end of the chain?",
        ["二氧化碳", "氧氣", "氮氣", "氫氣"], ["CO₂", "O₂", "N₂", "H₂"], 1, "吸進來的氣體。", "The gas you breathe in.",
        "O₂ 接住電子和 H⁺ 生成水。", "O₂ takes electrons and H⁺ to form water."),
      q("H⁺ 在哪裡濃度較高，才能推動 ATP 合酶？", "Where must H⁺ be concentrated to drive ATP synthase?",
        ["粒線體基質", "內外膜之間", "細胞核內部", "高基氏體內"], ["in the matrix", "between layers", "in the nucleus", "in the Golgi"], 1, "H⁺ 被打到哪邊？", "Where is H⁺ pumped?",
        "膜間隙的 H⁺ 流回基質時推動合酶。", "H⁺ flows back from the intermembrane space."),
      q("膜讓 H⁺ 直接漏回基質，會怎樣？", "If H⁺ leaks straight back, what happens?",
        ["耗氧停止，ATP 增加", "照樣耗氧，ATP 很少", "耗氧停止，ATP 很少", "照樣耗氧，ATP 增加"], ["no O₂ use, more ATP", "O₂ used, little ATP", "no O₂ use, little ATP", "O₂ used, more ATP"], 1, "H⁺ 繞過了合酶。", "H⁺ bypasses synthase.",
        "能量變成熱，沒有用來做 ATP。", "The energy leaves as heat."),
    ],
    '#tab3': [
      q("糖解作用在細胞的哪裡進行？", "Where does glycolysis take place?",
        ["粒線體基質", "細胞質裡面", "粒線體內膜", "細胞核裡面"], ["in the matrix", "the cytoplasm", "inner membrane", "in the nucleus"], 1, "沒有粒線體也能做。", "No mitochondria needed.",
        "糖解在細胞質，有氧無氧都能做。", "It runs in the cytoplasm with or without O₂."),
      q("發酵讓細胞缺氧時能繼續糖解，關鍵是？", "Fermentation keeps glycolysis going because it…",
        ["再生出 NAD⁺", "做出大量 ATP", "放出很多氧氣", "分解掉粒線體"], ["regenerates NAD⁺", "makes much ATP", "releases oxygen", "breaks mitochondria"], 0, "糖解需要什麼空車？", "What empty carrier is needed?",
        "NADH 變回 NAD⁺，糖解才能再做。", "NADH returns to NAD⁺."),
      q("哪一種發酵會放出二氧化碳？", "Which fermentation releases carbon dioxide?",
        ["乳酸發酵", "酒精發酵", "兩種都會", "兩種都不"], ["lactic only", "alcohol only", "both of them", "neither one"], 1, "麵團為何膨脹？", "Why does dough rise?",
        "酒精發酵由丙酮酸脫去一個 CO₂。", "Alcoholic fermentation removes one CO₂."),
    ],
    '#tab4': [
      q("光合作用放出的氧氣來自？", "Where does the released oxygen come from?",
        ["二氧化碳", "水分子", "葡萄糖", "ATP 分子"], ["CO₂", "H₂O", "sugar", "ATP"], 1, "被拆開的是誰？", "What gets split?",
        "光系統拆水，氧原子結合成 O₂。", "Water is split and its oxygen leaves."),
      q("光反應的產物中，送去做糖的是？", "Which light-reaction products go on to make sugar?",
        ["ATP 和 NADPH", "O₂ 和 H₂O", "CO₂ 和葡萄糖", "ADP 和 NADP⁺"], ["ATP and NADPH", "O₂ and water", "CO₂ and glucose", "ADP and NADP⁺"], 0, "一個供能、一個供電子。", "Energy and electrons.",
        "卡爾文循環用 ATP 與 NADPH 還原碳。", "The Calvin cycle uses ATP and NADPH."),
      q("照光時，H⁺ 會累積在葉綠體的哪裡？", "In light, where does H⁺ accumulate?",
        ["類囊體腔", "基質之中", "外膜上面", "細胞質裡"], ["thylakoid lumen", "in the stroma", "outer membrane", "in the cytoplasm"], 0, "扁扁的囊裡。", "Inside the flat sacs.",
        "類囊體腔的 H⁺ 流回基質時做 ATP。", "H⁺ returns to the stroma to make ATP."),
    ],
    '#tab5': [
      q("卡爾文循環中固定 CO₂ 的酵素是？", "Which enzyme fixes CO₂?",
        ["ATP 合酶", "RuBisCO", "DNA 聚合酶", "唾液澱粉酶"], ["ATPase", "RuBisCO", "DNA pol", "amylase"], 1, "名字裡有 RuB。", "Its name starts with Ru.",
        "RuBisCO 把 CO₂ 接到 RuBP。", "RuBisCO attaches CO₂ to RuBP."),
      q("植物在光補償點時，淨產氧量是？", "At the light compensation point, net O₂ output is…",
        ["最大值", "等於零", "最小值", "固定上升"], ["maximum", "is zero", "minimum", "rising"], 1, "收支打平。", "Income equals spending.",
        "光合放氧等於呼吸耗氧。", "Release equals consumption."),
      q("光很強但曲線已經持平，最可能提高速率的是？", "Strong light, curve flat. What may raise the rate?",
        ["把光照強度再加倍", "提高 CO₂ 濃度", "把整片葉子都遮起來", "移除葉片全部水分"], ["brighter light", "add more CO₂", "shade a leaf", "dry the leaf"], 1, "光已經不缺。", "Light is not scarce.",
        "此時限制因子常是 CO₂ 或溫度。", "CO₂ or temperature usually limits here."),
    ],
  });
})();
