// 植物與生態：每分頁原創隨堂練習。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));

  addStatic('hs_bio_16', {
    '#tab1': [
      q("下列哪一種做法屬於「耐脫水」而不是「存水」？", "Which is tolerating dryness rather than storing water?",
        ["仙人掌用莖儲水", "蘚苔乾掉後休眠", "多肉植物葉肥厚", "植物的葉變成針"], ["A cactus stores water", "A dried moss goes dormant", "A succulent has thick leaves", "A leaf turns into a spine"], 1, "細胞裡沒水也活著。", "Cells survive without water.",
        "蘚苔能忍受細胞脫水。", "Mosses tolerate drying of their cells."),
      q("LEA 蛋白在缺水時的主要功能是？", "What do LEA proteins mainly do in drought?",
        ["保護膜和蛋白質", "提供生長的能量", "幫根吸收更多水", "讓氣孔保持打開"], ["It shields membranes", "Supply energy to grow", "Make roots take more", "Hold stomata open"], 0, "看它包在誰外面。", "See what it wraps.",
        "避免膜黏合、蛋白質受損。", "They stop membranes sticking and proteins being damaged."),
      q("保衛細胞要撐開氣孔，細胞內應先發生？", "To open a stoma, what happens first in guard cells?",
        ["溶質濃度升高", "水分大量流失", "細胞壁被分解", "葉綠體全消失"], ["Solutes build up", "Water drains out", "The wall dissolves", "Chloroplasts vanish"], 0, "先有溶質，水才會進來。", "Solute first, then water.",
        "溶質增加使水進入，膨壓上升。", "More solute draws water in and raises turgor."),
    ],
    '#tab2': [
      q("下列哪一個實驗組，最能檢查「是否只要有東西蓋住就會癒合」？", "Which group best tests whether any cover would heal the wound?",
        ["只蓋細菌纖維素", "蓋上植物纖維素", "不蓋任何的東西", "只噴水不做覆蓋"], ["Cover with BC only", "Cover with PC only", "Cover with nothing", "Spray water only"], 1, "也有覆蓋、但沒有 BC 的活性。", "It covers but lacks BC’s activity.",
        "PC 同樣蓋住傷口卻不能癒合。", "PC covers the wound yet fails to heal it."),
      q("下列哪一個構造最缺乏分裂能力？", "Which structure can divide the least?",
        ["莖的生長點", "根的生長點", "木質部導管", "莖的形成層"], ["Shoot apex", "Root apex", "Xylem tube", "Stem ring"], 2, "它是死細胞。", "It is made of dead cells.",
        "導管成熟後是死細胞。", "Mature vessels are dead."),
      q("文章認為植物纖維素效果差，可能原因是？", "Why might plant cellulose work poorly?",
        ["含有其他的雜質", "完全沒有纖維素", "是由細菌所產生", "含有太多激素了"], ["It has impurities", "It has no cellulose", "Bacteria make it", "It is full of hormone"], 0, "看第三段。", "See paragraph three.",
        "可能含木質素、果膠等。", "It may contain lignin and pectin."),
    ],
    '#tab3': [
      q("兩種植物學名第一個字相同，代表它們至少同？", "Two plants share the first word of their names. They share at least the?",
        ["同一個屬", "同一個種", "同一個界", "同一個目"], ["Same genus", "Same species", "Same kingdom", "Same order"], 0, "學名＝屬名＋種小名。", "Name = genus + specific epithet.",
        "第一個字是屬名。", "The first word is the genus."),
      q("菟絲子在食物網中的角色最接近？", "What role does dodder play in a food web?",
        ["生產者", "消費者", "分解者", "清除者"], ["Producer", "Consumer", "Decomposer", "Scavenger"], 1, "它的養分從哪裡來？", "Where does its food come from?",
        "從活的寄主取得，屬消費者。", "It takes food from a living host."),
      q("下列哪一類植物有維管束、但沒有種子？", "Which group has vascular tissue but no seeds?",
        ["蘚苔類", "蕨類群", "裸子類", "被子類"], ["Mosses", "Ferns", "Pines", "Lilies"], 1, "用孢子繁殖的維管束植物。", "A vascular plant with spores.",
        "蕨類有維管束、以孢子繁殖。", "Ferns have vascular tissue and use spores."),
    ],
    '#tab4': [
      q("殼狀珊瑚藻能堆成礁，主要原因是？", "Why can crustose corallines pile up into reef?",
        ["碳酸鈣沉積在細胞壁內", "藻體向上分枝長得很高", "牠們是一群會游動的動物", "死亡後很快全部碎裂分解"], ["Lime is kept inside cell walls", "They branch and grow very tall", "They are animals that can swim", "They crumble quickly after death"], 0, "看文章最後一段。", "See the last paragraph.",
        "方解石存在細胞壁內，死後藻體仍能堆疊。", "Calcite in the walls lets dead thalli accumulate."),
      q("依相對優勢模型，營養鹽低、干擾弱的海域較適合？", "By the model, what suits low nutrient, low disturbance water?",
        ["大型海藻類", "造礁珊瑚類", "小型草皮藻", "浮游性細菌"], ["Large algae", "Reef corals", "Turf algae", "Plankton life"], 1, "看圖的左上角那一格。", "See the model figure.",
        "珊瑚與殼狀珊瑚藻在低營養、較低干擾時可共存占優勢。", "Corals dominate clear, calm, nutrient-poor water."),
      q("藻礁和珊瑚礁的主要差別在於？", "What mainly separates an algal reef from a coral reef?",
        ["主要造礁者不同", "是否含有碳酸鈣", "是否位於海水中", "能否讓生物居住"], ["Who builds the reef", "Whether it has lime", "Whether it is marine", "Whether life uses it"], 0, "名字就說了。", "The name says it.",
        "藻礁由藻類建造，珊瑚礁由珊瑚蟲建造。", "Algae build one, coral polyps the other."),
    ],
    '#tab5': [
      q("生態過渡帶的物種通常較多，主要因為？", "Why are ecotones often rich in species?",
        ["兼有兩邊來的生物", "那裡完全沒有污染", "只有一種強勢物種", "水溫變化特別劇烈"], ["Both sides meet there", "Nothing pollutes it", "One species rules it", "Its heat swings widely"], 0, "誰會經過這裡？", "Who passes through?",
        "鄰近環境的物種加上特有生物。", "Neighbouring species plus residents."),
      q("把彎曲溪流改成水泥直溝，最可能造成？", "What is likely if a winding stream becomes a concrete channel?",
        ["下雨時水流更湍急", "地下水補充量增加", "伏流水層生物變多", "乾季的水量更穩定"], ["Faster storm flows", "More groundwater", "Richer streambed life", "Steadier dry season"], 0, "水滲不下去。", "Water cannot sink in.",
        "無法下滲，逕流又快又急。", "Without infiltration, runoff is fast and violent."),
      q("伏流水層移除污染物，較長的區段效果較好的原因是？", "Why does a longer hyporheic path remove more pollutants?",
        ["停留與接觸時間較長", "水的比熱因此而變小", "污染物自己停止擴散", "微生物全部停止活動"], ["More time and contact", "Water loses its heat", "Pollutants stop moving", "All microbes stop work"], 0, "看 59% 和 78%。", "Compare 59% and 78%.",
        "有更多機會被吸附和分解。", "More chance to be adsorbed and broken down."),
    ],
  });
})();
