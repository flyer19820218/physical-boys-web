// 神經與生理：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_24', {
    '#tab1': [
      q("聽覺閾值曲線在某頻率最低，代表在該頻率？", "A threshold curve is lowest at one frequency. There hearing is?",
        ["聽覺最靈敏", "聽覺最遲鈍", "完全聽不到", "聲音最大聲"], ["Most sensitive", "Least sensitive", "Totally absent", "At its loudest"], 0, "只要很小的聲音就聽得到。", "Even a faint sound is heard.",
        "閾值越低越靈敏。", "The lower the threshold, the keener the ear."),
      q("魚鰓中血流與水流方向相反，好處是？", "What is the benefit of blood flowing against the water in gills?",
        ["全程維持氧濃度差", "讓血液流得比較慢", "減少鰓絲的表面積", "讓水溫可以升高些"], ["Keeps a gradient all along", "Makes the blood move slowly", "Shrinks the gill surface area", "Warms up the passing water"], 0, "看觀念小卡。", "See the concept card.",
        "水一路都比血含氧多。", "Water stays richer than blood throughout."),
      q("反射動作的訊息一定會經過？", "A reflex signal must pass through which of these?",
        ["感覺神經元", "大腦皮質區", "小腦的皮質", "胼胝體纖維"], ["A sensory neuron", "The brain cortex", "Cerebellar cortex", "Corpus callosum"], 0, "受器之後是誰？", "What follows the receptor?",
        "受器→感覺神經元→中樞→運動神經元→動器。", "Receptor → sensory neuron → centre → motor neuron → effector."),
    ],
    '#tab2': [
      q("髓鞘讓傳導變快的原因是？", "Why does myelin speed up conduction?",
        ["訊息在結間跳著傳", "讓神經纖維變更細", "提高動物體溫很多", "增加神經元的數目"], ["Signals leap between nodes", "It makes the fibre thinner", "It warms the body a lot", "It adds many more neurons"], 0, "像跳格子。", "Like hopping.",
        "跳躍傳導。", "This is saltatory conduction."),
      q("要研究「直徑」對速度的影響，應比較？", "To study the effect of diameter on speed, compare which?",
        ["只有直徑不同的兩條", "任意挑選的兩條神經", "不同動物且溫度不同", "一有髓鞘一沒有髓鞘"], ["Two that differ only in width", "Any two nerves picked at all", "Two species at two body heats", "One with myelin, one without"], 0, "控制變因。", "Control the variables.",
        "其他條件相同，只改直徑。", "Change only the diameter."),
      q("貓的痛覺主要由哪些纖維傳送？", "Which fibres mainly carry pain in the cat?",
        ["Aδ 與 C", "Aα 與 Aβ", "Aβ 與 Aγ", "Aα 與 B"], ["Aδ and C", "Aα and Aβ", "Aβ and Aγ", "Aα and B"], 0, "看文章最後一句。", "See the last sentence.",
        "痛覺來自 Aδ 和 C 纖維。", "Pain comes from Aδ and C fibres."),
    ],
    '#tab3': [
      q("成人腦中神經元數目最多的部位是？", "Which part of the adult brain has the most neurons?",
        ["大腦", "小腦", "腦幹", "脊髓"], ["Cerebrum", "Cerebellum", "Brainstem", "Spinal cord"], 1, "看文章最後一段。", "See the last paragraph.",
        "小腦雖小，神經元很多。", "The small cerebellum is packed with neurons."),
      q("fMRI 偵測的直接訊號是？", "What does fMRI detect directly?",
        ["血液動力的改變", "神經的電流大小", "腦細胞基因序列", "頭骨的硬度變化"], ["Blood-flow changes", "Nerve current size", "Genes of the cells", "Skull bone density"], 0, "看文章中的註解。", "See the note in the text.",
        "神經活動引發的血液變化。", "Blood changes caused by neural activity."),
      q("獼猴學會用耙子後，體覺接受範圍會？", "After a macaque learns the rake, its touch receptive range?",
        ["延伸到工具上", "只限於手掌心", "完全消失不見", "轉移到腳趾上"], ["Takes in the tool", "Stays in one palm", "Vanishes entirely", "Moves to the toes"], 0, "看附圖的中間那一格。", "See the middle panel.",
        "腦把工具當成手的延伸。", "The brain treats the tool as part of the arm."),
    ],
    '#tab4': [
      q("反芻動物能消化纖維素，主要靠？", "How can ruminants digest cellulose?",
        ["瘤胃中的微生物", "自己分泌的胃酸", "唾液中的澱粉酶", "膽汁裡面的鹽類"], ["Microbes in the rumen", "Their own gastric acid", "Saliva with amylase", "Salts found in the bile"], 0, "誰住在瘤胃？", "Who lives in the rumen?",
        "微生物發酵分解纖維素。", "Microbes ferment cellulose."),
      q("短時間餵大量穀料，瘤胃最可能？", "What likely happens after a big meal of grain?",
        ["酸鹼值下降", "酸鹼值升高", "纖維菌大增", "完全不變化"], ["The pH falls", "The pH rises", "Fibre germs boom", "Nothing changes"], 0, "澱粉發酵產酸。", "Fermenting starch makes acid.",
        "產酸多使 pH 下降，傷害分解纖維的菌。", "More acid lowers pH and harms fibre digesters."),
      q("反芻行為對瘤胃的幫助是？", "How does rumination help the rumen?",
        ["磨碎食物並增加唾液", "讓胃裡變得極度酸性", "殺死胃裡所有微生物", "減少食物的表面面積"], ["Grinds food, adds saliva", "Makes it strongly acidic", "Kills every microbe there", "Cuts down food surface"], 0, "看第二段。", "See paragraph two.",
        "顆粒變小、唾液緩衝增加。", "Smaller particles and more saliva buffer."),
    ],
    '#tab5': [
      q("正常情況下，下列哪一項不會出現在濾液中？", "Which is normally absent from the filtrate?",
        ["水和尿素", "蛋白質類", "葡萄糖類", "鈉鉀離子"], ["Plain water", "The protein", "The glucose", "Sodium ions"], 1, "太大過不去。", "Too big to pass.",
        "血球和蛋白質通常濾不過去。", "Cells and proteins are normally held back."),
      q("沙漠鼠的尿特別濃，最可能因為腎臟？", "A desert rodent makes very concentrated urine, likely because its kidney has?",
        ["髓質比例很高", "皮質比例很高", "沒有腎絲球體", "沒有集尿管路"], ["Much medulla", "A thick cortex", "No glomeruli", "No duct at all"], 0, "集尿管在哪一層？", "Where are the collecting ducts?",
        "髓質厚、集尿管長，回收水多。", "Long ducts in a thick medulla reclaim more water."),
      q("大量喝水後，腎臟通常會？", "After drinking a lot of water, the kidney usually?",
        ["減少回收水分", "增加回收水分", "停止過濾血液", "排出大量蛋白"], ["Reclaims less water", "Reclaims more water", "Stops filtering blood", "Excretes lots of protein"], 0, "要把多的水排掉。", "The surplus must leave.",
        "少回收水，尿多而淡。", "Less reabsorption gives more, dilute urine."),
    ],
  });
})();
