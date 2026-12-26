// 基因與醫學：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_13', {
    '#tab1-a': [
      q("一個正常的血紅素 A 由哪四條鏈組成？", "Which four chains make haemoglobin A?",
        ["兩條 α、兩條 β", "兩條 α、兩條 γ", "兩條 β、兩條 δ", "四條 α 鏈"], ["two α, two β", "two α, two γ", "two β, two δ", "four α only"], 0, "看觀念小卡。", "See the card.",
        "HbA＝α₂β₂，是成人最主要的血紅素。", "HbA is α₂β₂, the main adult form."),
      q("父母各給一條 ––（兩個 α 都缺），孩子會是？", "A child receives –– from both parents. The result?",
        ["典型的帶因者", "重型 α 貧血", "輕型 α 貧血", "完全正常"], ["typical carrier", "severe α form", "mild α form", "fully normal"], 1, "數一數缺幾個。", "Count the lost genes.",
        "––/–– 四個全缺，屬重型。", "All four are lost: the severe form."),
      q("α 鏈不足時，血液中多出來的是什麼？", "With too few α chains, what is left over?",
        ["多餘的 δ 鏈", "多餘的 α 鏈", "多餘的 β 鏈", "多餘的血小板"], ["extra δ", "extra α", "extra β", "platelets"], 2, "α 的搭檔是誰？", "Who pairs with α?",
        "β 找不到 α 配對，四個抱成一團。", "Unpaired β chains join in fours."),
    ],
    '#tab1-b': [
      q("BCL11A 在出生後的作用是？", "What does BCL11A do after birth?",
        ["打開 α 鏈基因", "壓抑 γ 鏈基因", "打開 γ 鏈基因", "壓抑 β 鏈基因"], ["opens α gene", "shuts γ gene", "opens γ gene", "shuts β gene"], 1, "胎兒血紅素為何變少？", "Why does HbF fall?",
        "它抑制 γ 鏈製造，HbF 因此減少。", "It suppresses γ, so HbF falls."),
      q("破壞 BCL11A 後，乙型患者靠什麼送氧？", "After BCL11A is disrupted, what carries oxygen?",
        ["α₂γ₂ 胎兒型", "α₂β₂ 成人型", "γ₄ 四聚體型", "β₄ 四聚體型"], ["α₂γ₂ fetal", "α₂β₂ adult", "γ₄ tetramer", "β₄ tetramer"], 0, "β 鏈本來就缺。", "β is missing.",
        "γ 重新製造，和 α 組成 HbF。", "γ returns and joins α to form HbF."),
      q("瘧疾流行區地中海貧血基因較常見，主因是？", "Why is the gene commoner where malaria is?",
        ["蚊子直接改變人的基因", "帶因者較易存活生育", "重症者生育特別旺盛", "瘧原蟲提高人突變率"], ["mosquitoes edit genes", "carriers survive better", "severe cases breed more", "parasites add mutations"], 1, "天擇看的是後代數目。", "Selection counts offspring.",
        "帶因者抗瘧，留下的後代比例較高。", "Carriers resist malaria and leave more offspring."),
    ],
    '#tab2': [
      q("細菌的 spacer 來自哪裡？", "Where do bacterial spacers come from?",
        ["細菌自己的核糖體", "入侵病毒的 DNA", "人體細胞的 RNA", "培養基裡的蛋白"], ["ribosomes", "virus DNA", "human RNA", "food used"], 1, "像通緝照片。", "Like a wanted poster.",
        "病毒 DNA 片段被存進 CRISPR。", "Virus DNA pieces are stored in CRISPR."),
      q("要讓 Cas9 改切另一個基因，只需要換掉？", "To retarget Cas9, what do you change?",
        ["整個Cas9蛋白", "引導用的RNA", "被切的染色體", "細胞的核糖體"], ["Cas9 protein", "guide RNA only", "the chromosome", "the ribosome"], 1, "它靠配對找位置。", "It finds sites by pairing.",
        "引導 RNA 決定位置，Cas9 不必重做。", "The guide RNA sets the site."),
      q("「脫靶效應」指的是？", "What is an off-target effect?",
        ["剪到不該剪的位置", "完全沒有進入細胞", "只改到一個基因組", "病毒產生了抗藥性"], ["cutting wrong sites", "not entering cells", "editing just one time", "resisting all viruses"], 0, "靶是目標。", "Target means goal.",
        "序列相似的地方也可能被剪到。", "Similar sequences may also be cut."),
    ],
    '#tab3': [
      q("組蛋白乙醯化通常使基因？", "Histone acetylation usually makes a gene…",
        ["序列永久改變", "比較容易轉錄", "比較難被轉錄", "離開細胞核外"], ["changes sequence", "easier to copy", "harder to copy", "leaves nucleus"], 1, "DNA 變鬆。", "DNA loosens.",
        "DNA 纏繞變鬆，轉錄酵素較易靠近。", "Looser winding lets enzymes in."),
      q("p300 做乙醯化所需的乙醯基來自？", "Where does p300 get acetyl groups?",
        ["乙醯輔酶 A", "葡萄糖分子", "胺基酸序列", "引導用 RNA"], ["acetyl CoA", "raw glucose", "amino acid", "guide RNA"], 0, "脂肪酸氧化的產物。", "Product of fat oxidation.",
        "乙醯輔酶 A 提供乙醯基。", "Acetyl CoA donates the group."),
      q("若淋巴管生成過多，較可能有利於？", "Too much lymphatic growth favours…",
        ["淋巴水腫出現", "癌細胞的轉移", "脂質無法運送", "體液恆定增加"], ["lymphoedema", "cancer spreads", "less fat use", "better balance"], 1, "看第一段。", "See paragraph one.",
        "過多有利癌症轉移和發炎。", "Excess favours metastasis and inflammation."),
    ],
    '#tab4': [
      q("人類端粒的重複序列是？", "What is the human telomere repeat?",
        ["TTAGGC", "TTGGGG", "TTAGGG", "ATGATG"], ["TTAGGC", "TTGGGG", "TTAGGG", "ATGATG"], 2, "人與老鼠相同。", "Same as in mice.",
        "人與老鼠都是 TTAGGG。", "Humans and mice use TTAGGG."),
      q("端粒酶合成端粒時，模版在哪裡？", "Where is telomerase's template?",
        ["自己帶的 RNA", "另一股的 DNA", "組蛋白的表面", "細胞膜蛋白上"], ["own RNA part", "other strand", "histone face", "cell surface"], 0, "它是蛋白質加什麼？", "Protein plus what?",
        "端粒酶自帶一小段 RNA 當模版。", "It carries a short RNA template."),
      q("多數癌細胞能一直分裂，部分原因是？", "Why can many cancer cells keep dividing?",
        ["端粒酶活性提高", "DNA 不再複製", "染色體沒有末端", "端粒越長越衰老"], ["high telomerase", "no replication", "no chromosome ends", "long means old"], 0, "端粒沒有用完。", "Telomeres do not run out.",
        "端粒被持續補長。", "Telomeres keep being restored."),
    ],
    '#tab5': [
      q("有氧時，HIF-1α 會怎樣？", "With oxygen, what happens to HIF-1α?",
        ["進入核開啟基因", "被貼標籤後分解", "大量堆在細胞質", "變成血紅素單體"], ["enters nucleus", "gets destroyed", "piles up there", "becomes globin"], 1, "VHL 認得什麼？", "What does VHL see?",
        "掛上 −OH 被 VHL 認出而分解。", "Hydroxylated, recognised by VHL, destroyed."),
      q("VHL 壞掉的細胞，在有氧時會？", "A cell without working VHL, with oxygen, will…",
        ["HIF-1α 仍累積", "HIF-1α 全消失", "氧氣進不了細胞", "停止所有的轉錄"], ["keep HIF-1α", "lose HIF-1α", "block oxygen", "stop all RNA"], 0, "沒人認標籤了。", "Nobody reads the tag.",
        "認不出來就分解不了。", "Unrecognised means not destroyed."),
      q("抑制血管新生可以治療腫瘤，是因為？", "Why does blocking new vessels treat tumours?",
        ["讓端粒立刻變長", "切斷氧氣與養分", "增加紅血球數目", "使HIF-1α消失"], ["longer telomeres", "cuts off supply", "adds red cells", "removes HIF-1α"], 1, "腫瘤需要供應。", "Tumours need supply.",
        "沒有新血管，腫瘤得不到供應。", "Without vessels the tumour starves."),
    ],
  });
})();
