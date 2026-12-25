// 病毒、細菌與共生：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_26', {
    '#tab1': [
      q("病毒合成自己的蛋白質時，使用的是？", "What does a virus use to build its proteins?",
        ["自己的核糖體", "宿主的核糖體", "自己的葉綠體", "空氣中的氮氣"], ["Its own ribosome", "The host ribosome", "Its own envelopes", "Nitrogen from air"], 1, "病毒沒有胞器。", "Viruses have no organelles.",
        "病毒借用宿主細胞的核糖體。", "Viruses borrow the host’s ribosomes."),
      q("快篩只出現控制線，代表？", "Only the control line appears. What does it mean?",
        ["結果為陰性", "結果為陽性", "這次測試無效", "抗體已經失效"], ["A negative result", "A positive result", "An invalid test", "Dead antibodies"], 0, "控制線代表什麼？", "What does the control line show?",
        "試劑有效，但沒有抓到目標物。", "The test worked but caught no target."),
      q("快篩大多選核衣殼蛋白當目標，主要原因是？", "Why do most rapid tests target the nucleocapsid protein?",
        ["受感染細胞中含量最高", "它是病毒唯一的蛋白質", "它負責結合人類的受體", "它突出在病毒套膜外面"], ["It is the most abundant", "It is the only protein", "It binds human receptors", "It sticks out of the virus"], 0, "量多比較好抓。", "More is easier to catch.",
        "含量高，低濃度檢體也測得到。", "Abundance lets dilute samples be detected."),
    ],
    '#tab2': [
      q("呼氣測試中，第一袋氣體的作用是？", "What is the first breath bag for?",
        ["當作比較基準", "殺死胃中細菌", "補充受試者氧氣", "測量肺活量"], ["A baseline value", "To kill the germ", "To give oxygen", "Lung capacity"], 0, "喝試劑之前呼的氣。", "It is taken before the reagent.",
        "作為對照，才知道 ¹³CO₂ 有沒有增加。", "Without a baseline you cannot see a rise in ¹³CO₂."),
      q("尿素水解酶的產物中，能中和胃酸的是？", "Which product of urease neutralises stomach acid?",
        ["二氧化碳氣體", "氨這種分子", "氧氣的分子", "葡萄糖分子"], ["CO₂ gas", "Ammonia", "Oxygen", "Glucose"], 1, "鹼性的那一個。", "The alkaline one.",
        "氨是鹼性。", "Ammonia is alkaline."),
      q("細菌和人體胃細胞相比，細菌缺少的是？", "Compared with a stomach cell, a bacterium lacks what?",
        ["細胞膜", "核糖體", "細胞核", "細胞質"], ["Membrane", "Ribosome", "Nucleus", "Cytosol"], 2, "原核生物。", "It is a prokaryote.",
        "細菌沒有核膜包住的細胞核。", "Bacteria have no membrane-bounded nucleus."),
    ],
    '#tab3': [
      q("VZV 潛伏的主要位置是？", "Where does VZV mainly stay latent?",
        ["背根神經節", "大腦皮質層", "呼吸道黏膜", "皮膚表皮層"], ["Dorsal root ganglion", "Outer layer of brain", "Lining of the airway", "Surface of the skin"], 0, "感覺神經細胞本體在哪？", "Where are sensory cell bodies?",
        "潛伏在脊髓背根的神經節。", "It hides in the dorsal root ganglia."),
      q("帶狀皰疹比較容易在什麼時候發作？", "When is shingles more likely to break out?",
        ["抵抗力下降時", "剛打完籃球時", "剛吃飽飯時", "身體最健康時"], ["When immunity is low", "Just after some sport", "Just after a big meal", "When one is very fit"], 0, "病毒等的是機會。", "The virus waits for a chance.",
        "細胞免疫功能低下時再活化。", "It reactivates when cellular immunity drops."),
      q("DNA 病毒 VZV 的 DNA 在哪裡複製？", "Where is the DNA of VZV copied?",
        ["細胞膜上", "高基氏體", "細胞核內", "血漿之中"], ["The membrane", "Golgi body", "The nucleus", "The plasma"], 2, "看圖 b。", "See panel b.",
        "經核孔進入細胞核複製。", "It enters through nuclear pores and is copied inside."),
    ],
    '#tab4': [
      q("沃爾巴克氏體傳給下一代的途徑是？", "How does Wolbachia reach the next generation?",
        ["經由精子", "經由卵子", "經由空氣", "經由食物"], ["Via sperm", "Via eggs", "Via air", "Via food"], 1, "誰給的細胞質最多？", "Who gives most of the cytoplasm?",
        "只經由雌性的卵傳遞。", "Only through the female’s eggs."),
      q("ZZ 的鼠婦感染沃爾巴克氏體後會？", "What happens to an infected ZZ pill bug?",
        ["長成雄性", "長成雌性", "失去性別", "變成昆蟲"], ["It grows up male", "It grows female", "It loses all sex", "It turns insect"], 1, "腺體發育被干擾。", "The gland is disrupted.",
        "雄性激素不足，發育成雌性。", "Without male hormone it develops as female."),
      q("蝴蝶決定子代性別的是？", "What decides the sex of butterfly offspring?",
        ["精子帶的染色體", "卵帶的染色體", "孵化時的溫度", "幼蟲吃的食物"], ["The sperm’s genes", "The egg’s genes", "The nest heat", "The larval diet"], 1, "ZW 是雌性。", "ZW is female.",
        "卵可能帶 Z 或 W，所以由卵決定。", "Eggs carry Z or W, so the egg decides."),
    ],
  });
})();
