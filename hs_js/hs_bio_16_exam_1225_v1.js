// 植物與生態｜臺中一中科學班歷屆試題 19 題（原題、原選項；113 學年度無官方答案）
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => L(s, s);
  const LETTERS = 'ABCDE';
  const OFFICIAL = L('答案與臺中一中公布的官方答案相同。', 'Matches the official answer published by the school.');
  const OWN = L('113 學年度沒有公布官方答案，這是逐項推算的結果，待老師核對。', 'No official key was published for 2024 (ROC 113); this is our own working, pending the teacher’s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜生物科｜第 ${n} 題${multi ? '（複選）' : ''}`, `ROC ${y} · Biology · Q${n}${multi ? ' (multiple)' : ''}`);
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const img = (file, zh, en) => `<img src="assets/hs_bio_16/${file}" alt="${tr(zh, en)}">`;
  const fig = (body, cap) => `<figure class="exam-fig">${body}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const table = rows => '<div class="cmp-wrap"><table class="cmp">' + rows.map((r, i) =>
    '<tr>' + r.map(c => i ? (String(c).startsWith('~') ? `<td class="out">${c.slice(1)}</td>` : `<td>${c}</td>`) : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';

  /* ── 生詞 ── */
  document.addEventListener('click', e => {
    const t = e.target.closest('.term');
    if (!t) return;
    const open = t.getAttribute('aria-expanded') === 'true';
    const old = t.nextElementSibling;
    if (old && old.classList.contains('term-def')) old.remove();
    t.setAttribute('aria-expanded', String(!open));
    if (!open) {
      const d = document.createElement('span');
      d.className = 'term-def';
      d.textContent = L(t.dataset.dz, t.dataset.de);
      t.after(d);
    }
  });

  const GROUP = {};
  const DATA = {
    tab1: [
      {id: "q113_09", tag: tag(113, 9, true), q: L("下列哪些選項為水的重要特性？", "Which are important properties of water?"), 
        opts: [L("良好的溶質，可以讓很多生化反應順利進行", "A good solute that lets many biochemical reactions run smoothly"), L("建立細胞膜系的與正確的蛋白質構型", "Builds cell membrane systems and correct protein structure"), L("比熱小", "Has a low specific heat"), L("利用氫鍵造成表面張力", "Forms surface tension through hydrogen bonds"), L("具有輕微解離性", "Ionises slightly")],
        ans: "BDE", hint: L("溶質是「被溶的」，溶劑是「去溶別人的」。", "A solute is dissolved; a solvent does the dissolving."),
        sol: [L("(A) 錯：水是溶劑。", "(A) False: water is a solvent."), L("(B) 對：原文第一段。", "(B) True: stated in the first paragraph."), L("(C) 錯：水的比熱很大。", "(C) False: water’s specific heat is high."), L("(D)(E) 對。", "(D) and (E) are true.")], own: true},
      {id: "q113_10", tag: tag(113, 10, false), q: L("下列何者為這段文章的最佳標題？", "Which is the best title for this text?"), 
        opts: [L("仙人掌和多肉植物的抗旱機制", "How cacti and succulents resist drought"), L("蘚苔植物的抗旱機制", "How mosses resist drought"), L("植物抵抗無水環境的應用", "Applications of plant resistance to waterless conditions"), L("植物體內缺水時的反應", "How plants react to water loss inside their bodies")],
        ans: "D", hint: L("最佳標題要能包住每一段。", "The best title covers every paragraph."),
        sol: [L("(A)(B) 只講其中一類植物，(C) 只是最後一句。", "(A) and (B) cover only one group; (C) only the last sentence."), L("全文比較各種植物體內缺水時的反應 → (D)。", "The whole text compares reactions to internal water loss → (D).")], own: true},
      {id: "q113_11", tag: tag(113, 11, true), q: L("下列有關植物缺水抗性的敘述，哪些正確？", "Which statements about plant resistance to water loss are correct?"), 
        opts: [L("蘚苔植物對於體內缺水的耐受性較仙人掌和多肉植物佳", "Mosses tolerate internal water loss better than cacti and succulents"), L("蘚苔植物可長期存活於無水環境下", "Mosses can survive long in waterless conditions"), L("開花植物的種子與花粉在形成時保留了缺水抗性", "Flowering plants keep this resistance when forming seeds and pollen"), L("仙人掌和多肉植物對環境耐旱代表著可以忍受體內缺水", "Drought tolerance in cacti means they tolerate internal water loss"), L("細胞膜系互相黏合並自由包覆在蛋白質外圍，為蘚苔植物細胞缺水時的反應", "In dry moss cells, membranes stick together and freely coat proteins")],
        ans: "ABC", hint: L("找出把主詞和結果寫反的句子。", "Look for a sentence that swaps cause and result."),
        sol: [L("(A)(B)(C) 對：原文第二段。", "(A)(B)(C) True: second paragraph."), L("(D) 錯：仙人掌靠存水避免缺水，細胞本身不耐脫水。", "(D) False: cacti avoid drying by storing water; their cells do not tolerate it."), L("(E) 錯：是 LEA 蛋白包住膜系，讓膜「不會」黏在一起。", "(E) False: LEA proteins coat membranes so they do not stick together.")], own: true},
      {id: "q113_12", tag: tag(113, 12, true), q: L("下列有關植物缺水時的反應，哪些正確？", "Which are reactions of plants short of water?"), 
        opts: [L("誘導離層素的產生", "Abscisic acid is induced"), L("在細胞中累積某些胺基酸來保護蛋白質", "Certain amino acids accumulate to protect proteins"), L("醣類的累積可作為缺水時植物生長的能量", "Accumulated sugars fuel growth during drought"), L("仙人掌的種子與花粉因不具LEA蛋白，本身抗缺水能力差", "Cactus seeds and pollen lack LEA proteins and resist drought poorly"), L("種子休眠的過程與蘚苔植物抗缺水的反應相似", "Seed dormancy resembles the drought response of mosses")],
        ans: "ABE", hint: L("仙人掌也是開花植物。", "A cactus is a flowering plant too."),
        sol: [L("(A)(B)(E) 對。", "(A)(B)(E) are true."), L("(C) 錯：這些醣是用氫鍵保護構造，不是拿來生長。", "(C) False: the sugars protect structures through hydrogen bonds."), L("(D) 錯：仙人掌是開花植物，種子和花粉保留抗缺水能力。", "(D) False: as a flowering plant it keeps the ability in seeds and pollen.")], own: true},
      {id: "q115_09", tag: tag(115, 9, true), q: L("植物體可於細胞(或管路)內先吸收溶質提高溶質濃度後，水被動吸收至細胞(或管路)內產生的靜水壓。在植物體內靜水壓可漲開細胞壁，或是推動液體流動。依據此敘述，下列哪些現象是由靜水壓推動的", "Plants can first take up solutes into cells (or vessels); water then follows passively, producing hydrostatic pressure that stretches walls or pushes fluid. Which phenomena are driven by hydrostatic pressure?"), 
        opts: [L("植物根部主動吸收礦物質，水被動進入木質部，將水向上推升", "Roots actively take up minerals, water enters the xylem passively and is pushed upward"), L("草本植物細胞內產生壓力，以支持挺立植物體，而不枯萎", "Pressure inside herbaceous plant cells keeps the plant upright"), L("保衛細胞內產生壓力以撐開氣孔", "Pressure inside guard cells opens the stomata"), L("新生植物細胞內產生壓力撐開細胞壁，使植物細胞長大", "Pressure inside young cells stretches the wall so the cell grows"), L("莖彎向光線強的方向生長", "The stem bends toward the stronger light")],
        ans: "ABCD", hint: L("哪一項主要是荷爾蒙分布不均造成的？", "Which one mainly comes from uneven hormone distribution?"),
        sol: [L("(A)(B)(C)(D) 都是「溶質進去、水跟著進、產生壓力」。", "(A)–(D) all follow solute in → water in → pressure."), L("(E) 是向光性：生長素分布不均使兩側生長速度不同。", "(E) is phototropism: uneven auxin makes the two sides grow at different rates.")]},
    ],
    tab2: [
      {id: "q114_08", tag: tag(114, 8, true), q: L("下表為 BC 與 PC 的比較，哪些是正確的？", "The table compares BC and PC. Which rows are correct?"), figure: () => fig(tr("<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>比較項目</th><th>BC（細菌纖維素）</th><th>PC（植物纖維素）</th></tr><tr><td>(A) 具有纖維素</td><td>是</td><td>是</td></tr><tr><td>(B) 具有木質素</td><td>否</td><td>否</td></tr><tr><td>(C) 由植物產生</td><td>否</td><td>是</td></tr><tr><td>(D) 可誘導細胞分裂素</td><td>是</td><td>是</td></tr><tr><td>(E) 具有細胞分裂素</td><td>是</td><td>否</td></tr></table></div>", "<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>Item</th><th>BC (bacterial)</th><th>PC (plant)</th></tr><tr><td>(A) contains cellulose</td><td>yes</td><td>yes</td></tr><tr><td>(B) contains lignin</td><td>no</td><td>no</td></tr><tr><td>(C) made by plants</td><td>no</td><td>yes</td></tr><tr><td>(D) induces cytokinin</td><td>yes</td><td>yes</td></tr><tr><td>(E) contains cytokinin</td><td>yes</td><td>no</td></tr></table></div>")), 
        opts: [L("是否具有纖維素（BC：是；PC：是）", "Contains cellulose (BC yes; PC yes)"), L("是否具有木質素（BC：否；PC：否）", "Contains lignin (BC no; PC no)"), L("是否由植物產生（BC：否；PC：是）", "Made by plants (BC no; PC yes)"), L("是否可誘導細胞分裂素（BC：是；PC：是）", "Can induce cytokinin (BC yes; PC yes)"), L("是否具有細胞分裂素（BC：是；PC：否）", "Contains cytokinin (BC yes; PC no)")],
        ans: "ACE", hint: L("逐列回文章對照，PC 做不到什麼？", "Check each row against the text. What can PC not do?"),
        sol: [L("(A)(C)(E) 對。", "(A)(C)(E) are correct."), L("(B) 錯：文章推測 PC 含木質素。", "(B) False: the text suggests PC contains lignin."), L("(D) 錯：PC 無法誘導細胞分裂素。", "(D) False: PC cannot induce cytokinin.")]},
      {id: "q114_09", tag: tag(114, 9, true), q: L("下列哪些構造的癒合能力較佳?", "Which structures heal better?"), 
        opts: [L("木質部的導管", "Xylem vessels"), L("莖頂的生長點", "The growing point at the shoot tip"), L("根尖的生長點", "The growing point at the root tip"), L("維管束的形成層", "The cambium of vascular bundles"), L("葉片的葉肉組織", "Mesophyll tissue of the leaf")],
        ans: "BCD", hint: L("哪些地方本來就在不停分裂？", "Where do cells already keep dividing?"),
        sol: [L("(B)(C)(D) 是分生組織，癒合力強。", "(B)(C)(D) are meristems and heal well."), L("(A) 導管是死細胞；(E) 葉肉是非分生組織。", "(A) Vessels are dead cells; (E) mesophyll is not meristem.")]},
      {id: "q114_10", tag: tag(114, 10, true), q: L("請選出最可能符合內文的實驗結果有哪些？", "Which experimental results most likely match the text?"), figure: () => fig(img("fig_charts.png", "第 10 題的五張結果圖 (A)～(E)（原試卷附圖）", "The five result charts (A)–(E) for Q10 (from the exam)").replace('<img ', '<img class="mid" '), tr("第 10 題的五張結果圖 (A)～(E)（原試卷附圖）", "The five result charts (A)–(E) for Q10 (from the exam)")), 
        opts: [L("圖 (A)：覆蓋 BC 組癒合比例遠高於未覆蓋組", "Chart (A): BC-covered wounds heal far more often than uncovered ones"), L("圖 (B)：覆蓋 BC 組癒合比例遠高於覆蓋 PC 組", "Chart (B): BC-covered wounds heal far more often than PC-covered ones"), L("圖 (C)：覆蓋瓊脂組和覆蓋 BC 組一樣好", "Chart (C): agar does as well as BC"), L("圖 (D)：圓餅圖，覆蓋 BC 占 82%、未覆蓋 18%", "Chart (D): pie, BC 82% and uncovered 18%"), L("圖 (E)：圓餅圖，覆蓋 BC 與未覆蓋各 50%", "Chart (E): pie, BC and uncovered 50% each")],
        ans: "AB", hint: L("癒合比例是每一組各自計算的，適合畫圓餅嗎？", "Each group has its own healing rate. Does a pie suit that?"),
        sol: [L("(A)(B) 對：超過 80% 癒合，未覆蓋與 PC 都很低。", "(A)(B) True: over 80% heal with BC, few without it or with PC."), L("(C) 錯：瓊脂無法誘導再生。", "(C) False: agarose cannot induce regeneration."), L("(D)(E) 錯：兩組的癒合比例是各自獨立的百分比，不能合起來當成 100% 的圓餅。", "(D)(E) False: two separate group rates are not parts of one 100% pie.")]},
    ],
    tab3: [
      {id: "q114_15", tag: tag(114, 15, true), q: L("北美鵝掌楸與中國馬褂木，在分類上相同的階層？", "At which ranks are the tulip tree and the Chinese tulip tree the same?"), 
        opts: [L("綱", "Class"), L("目", "Order"), L("科", "Family"), L("屬", "Genus"), L("種", "Species")],
        ans: "ABCD", hint: L("看學名的兩個字。", "Look at the two words of the scientific name."),
        sol: [L("兩者學名第一個字都是 Liriodendron → 同屬，屬以上的科、目、綱也相同：(A)(B)(C)(D)。", "Both names begin with Liriodendron → same genus, hence same family, order and class: (A)–(D)."), L("第二個字不同 → 不同種。", "The second word differs → different species.")]},
      {id: "q114_16", tag: tag(114, 16, true), q: L("下列關於植物的敘述，哪些正確？", "Which statements about plants are correct?"), 
        opts: [L("植物纖維直徑越大，材質越硬", "The larger the fibre diameter, the harder the wood"), L("馬褂木適應低二氧化碳濃度的環境", "The Chinese tulip tree is adapted to low CO<sub>2</sub>"), L("松樹可以活數千年，主要的原因是細胞壽命很長", "Pines live thousands of years mainly because their cells are long-lived"), L("棕櫚樹細胞的壽命一般比楓樹長", "Palm cells generally live longer than maple cells"), L("顯微照片裡的棕屬植物細胞藉由形成層維持生生不息", "Cells of the palm in the micrograph are renewed endlessly by cambium")],
        ans: "BD", hint: L("軟木 28 奈米、硬木 16 奈米，誰比較硬？", "Softwood 28 nm, hardwood 16 nm: which is harder?"),
        sol: [L("(A) 錯：直徑大的反而是軟木。", "(A) False: softwood has the thicker fibres."), L("(B) 對：兩種鵝掌楸是二氧化碳下降時期存活、適應的樹種。", "(B) True: these trees survived and adapted as CO<sub>2</sub> changed."), L("(C)(E) 錯：松樹靠次生生長不斷換新細胞；棕櫚沒有次生生長。", "(C)(E) False: pines keep renewing cells by secondary growth; palms have none."), L("(D) 對：棕櫚的每個細胞終生活著。", "(D) True: each palm cell lives as long as the plant.")]},
      {id: "q114_17", tag: tag(114, 17, true), q: L("關於菟絲子的相關敘述，下列哪些正確？", "Which statements about dodder are correct?"), 
        opts: [L("菟絲子是植物，所以扮演生產者腳色", "Dodder is a plant, so it plays the producer’s role"), L("菟絲子照光才能產生葉綠體", "Dodder makes chloroplasts once it gets light"), L("菟絲子多寄生在矮小的植物身上", "Dodder mostly parasitises small plants"), L("所謂重寄生現象，指菟絲子寄生在無根藤上", "Hyperparasitism means dodder parasitising Cassytha"), L("菟絲子莖等構造皆可入藥，主續絕傷益腎氣", "Dodder stems and other parts can be used as medicine")],
        ans: "DE", hint: L("生產者是依「能不能自己製造養分」判定，不是依身分。", "Producers are defined by making their own food, not by being plants."),
        sol: [L("(A)(B) 錯：它沒有葉綠素、靠寄主養分，扮演消費者的角色。", "(A)(B) False: with no chlorophyll and living on a host, it acts as a consumer."), L("(C) 錯：寄主從草本到喬木都有。", "(C) False: hosts range from herbs to tall trees."), L("(D) 對：無根藤本身是半寄生植物。", "(D) True: Cassytha is itself a hemiparasite."), L("(E) 對：全株為草藥。", "(E) True: the whole plant is a herb.")]},
      {id: "q115_10", tag: tag(115, 10, true), q: L("被子植物的種子外有封閉構造，因此種子必由一個開裂的封閉構造內取出。依據此敘述，下列被子植物的構造何者為種子？", "Angiosperm seeds are enclosed, so a seed must be taken out of an opening enclosing structure. Which of these are seeds?"), 
        opts: [L("玉米粒", "A maize kernel"), L("草莓表面的顆粒", "The grains on a strawberry’s surface"), L("蓮蓬內的蓮子", "A lotus seed from inside the seed head"), L("未去殼的稻米", "Unhulled rice"), L("豌豆", "A pea")],
        ans: "CE", hint: L("有些看起來像種子的，其實是整顆果實。", "Some “seeds” are really whole fruits."),
        sol: [L("(A)(B)(D) 是果實（穎果、瘦果），果皮和種子黏在一起或包著種子。", "(A)(B)(D) are fruits (caryopses, achenes) with the fruit wall still on."), L("(C)(E) 是從果實（蓮蓬、豆莢）裡取出的種子。", "(C)(E) are seeds taken out of a fruit (seed head, pod).")]},
      {id: "q115_11", tag: tag(115, 11, true), q: L("下列關於植物演化的敘述哪些是正確的？", "Which statements about plant evolution are correct?"), 
        opts: [L("在植物演化過程中，維管束出現較孢子早", "Vascular tissue appeared earlier than spores"), L("在植物演化過程中，維管束出現較種子早", "Vascular tissue appeared earlier than seeds"), L("在植物演化過程中，子葉出現後所出繁衍出的所有物種，合稱為被子植物", "All species descended after cotyledons appeared are called angiosperms"), L("裸子植物和蕨類親緣關係較為接近，蘚苔和蕨類親緣關係較遠", "Gymnosperms are closer relatives of ferns than mosses are"), L("被子植物均有子房的構造", "All angiosperms have an ovary")],
        ans: "BDE", hint: L("蘚苔有孢子嗎？裸子植物的種子有子葉嗎？", "Do mosses have spores? Do gymnosperm seeds have cotyledons?"),
        sol: [L("(A) 錯：蘚苔有孢子但沒有維管束。", "(A) False: mosses have spores but no vascular tissue."), L("(B) 對：蕨類有維管束而沒有種子。", "(B) True: ferns have vascular tissue but no seeds."), L("(C) 錯：裸子植物也有子葉。", "(C) False: gymnosperms have cotyledons too."), L("(D) 對：蕨類和裸子植物同為維管束植物。", "(D) True: ferns and gymnosperms are both vascular plants."), L("(E) 對：子房是被子植物的特徵。", "(E) True: the ovary defines angiosperms.")]},
    ],
    tab4: [
      {id: "q114_18", tag: tag(114, 18, true), q: L("哪幾大類生物含有造礁生物？", "Which kingdoms include reef-building organisms?"), 
        opts: [L("動物界", "Animals"), L("植物界", "Plants"), L("原生生物界", "Protists"), L("原核生物界", "Prokaryotes"), L("菌物界", "Fungi")],
        ans: "AC", hint: L("珊瑚蟲和紅藻各屬哪一界？", "Which kingdoms hold coral polyps and red algae?"),
        sol: [L("珊瑚蟲 → 動物界；紅藻（珊瑚藻）在國高中的分類中屬原生生物界。", "Coral polyps → animals; red algae are classed as protists at this level."), L("故選 (A)(C)。", "So (A) and (C).")]},
      {id: "q114_19", tag: tag(114, 19, true), q: L("關於「藻礁（Algal Reef）」的敘述，下列哪些正確？", "Which statements about algal reefs are correct?"), 
        opts: [L("桃園藻礁最早可追溯至前寒武紀晚期", "The Taoyuan reef dates back to the late Precambrian"), L("無節珊瑚藻比較容易形成藻礁", "Nongeniculate coralline algae form algal reef more easily"), L("藻礁礁體內部以珊瑚礁為主，而外上半部則覆珊瑚藻", "Inside, the lower reef is mainly coral and the outer upper part is covered by coralline algae"), L("桃園藻礁的生物多樣性低、生產力不高", "The Taoyuan reef has low biodiversity and productivity"), L("石枝藻能將碳酸鈣累積在細胞壁內因此易形成礁石", "Lithothamnion deposits calcium carbonate in its cell walls, so it forms reef easily")],
        ans: "BCE", hint: L("分清「最早的化石」和「桃園礁體開始長的時間」。", "Separate the oldest fossil from when this reef began."),
        sol: [L("(A) 錯：5.8 億年是最早的珊瑚藻化石；桃園藻礁約 7500 年。", "(A) False: 580 million years is the oldest fossil; this reef is about 7,500 years old."), L("(B)(C)(E) 對。", "(B)(C)(E) are true."), L("(D) 錯：生物多樣性高、生產力高。", "(D) False: diversity and productivity are high.")]},
      {id: "q114_20", tag: tag(114, 20, true), q: L("下列哪兩個環境，是只能孕育殼狀珊瑚藻之最佳生長的場域？", "Which two environments best favour crustose coralline algae?"), 
        opts: [L("海流0.05公尺/秒鹽度33mg/L", "Current 0.05 m/s, salinity 33"), L("海流0.20公尺/秒鹽度32mg/L", "Current 0.20 m/s, salinity 32"), L("海流0.03公尺/秒鹽度24mg/L", "Current 0.03 m/s, salinity 24"), L("海流0.18公尺/秒鹽度32.5mg/L", "Current 0.18 m/s, salinity 32.5"), L("海流0.22公尺/秒，鹽度26mg/L", "Current 0.22 m/s, salinity 26")],
        ans: "BD", hint: L("模型裡殼狀珊瑚藻在「高營養鹽、高干擾」那一格。海流代表什麼？", "In the model they sit at high nutrient and high disturbance. What does current stand for?"),
        sol: [L("海流快＝干擾強，(A)(C) 先排除。", "A fast current means strong disturbance, which rules out (A) and (C)."), L("鹽度略低表示有淡水帶來營養鹽；太低（E）像河口，泥沙多，不適合。官方答案為 (B)(D)。", "Slightly lower salinity means river nutrients; far too low (E) is like a muddy estuary. The official key is (B)(D)."), L("提醒：文章沒有給鹽度的界線，(E) 的排除需要靠「河口泥沙」的推理。原卷鹽度單位寫作 mg/L。", "Note: the text gives no salinity limit, so ruling out (E) relies on the estuary-mud argument. The exam writes the salinity unit as mg/L.")]},
    ],
    tab5: [
      {id: "q115_18", tag: tag(115, 18, true), q: L("伏流水層被視為「生態過渡帶」。以下哪些特徵或描述符合生態過渡帶的定義？", "The hyporheic zone is seen as an ecotone. Which features or descriptions fit the definition of an ecotone?"), 
        opts: [L("其水化學與溫度與上下環境不同", "Its water chemistry and temperature differ from those above and below"), L("物種多樣性高，包含鄰近環境的生物", "High species diversity, including organisms from neighbouring environments"), L("只存在於水域環境，因而獨特", "It exists only in waters, which makes it unique"), L("是溪流與地下水之間的交界空間", "It is the boundary space between stream and groundwater"), L("溼地與針闊葉混生林也符合生態過渡帶", "Wetlands and mixed conifer–broadleaf forests also fit")],
        ans: "ABDE", hint: L("生態過渡帶只有水裡才有嗎？", "Do ecotones occur only in water?"),
        sol: [L("(A)(B)(D) 對：原文直接描述。", "(A)(B)(D) True: described in the text."), L("(C) 錯、(E) 對：陸地、水陸交界也有過渡帶。", "(C) False, (E) true: ecotones also occur on land and at land–water edges.")]},
      {id: "q115_19", tag: tag(115, 19, true), q: L("科學家在人工整治伏流水層的實驗中，觀察到污染物濃度的變化。以下哪些推論合理？", "Scientists saw changes in pollutant levels in restored hyporheic zones. Which inferences are reasonable?"), 
        opts: [L("污染物濃度降低主要是因為水流速度加快", "Pollutants fell mainly because water flowed faster"), L("多數污染物先被沉積物或生物膜吸附，再逐漸分解", "Most pollutants are first adsorbed by sediment or biofilm, then gradually broken down"), L("停留時間越長，污染物濃度降低幅度越大", "The longer the stay, the greater the drop in pollutants"), L("微生物活性提升，應可促進污染物分解", "More active microbes should speed pollutant breakdown"), L("污染物濃度降低與伏流水層長度無關", "The drop is unrelated to the length of the zone")],
        ans: "BCD", hint: L("比較 2.1 公尺和 4.5 公尺的數字。", "Compare the 2.1 m and 4.5 m figures."),
        sol: [L("(B)(C)(D) 對。", "(B)(C)(D) are reasonable."), L("(A)(E) 錯：水流慢、停留久才清得多；4.5 公尺（78%）優於 2.1 公尺（59%）。", "(A)(E) False: slower, longer passage removes more; 4.5 m (78%) beats 2.1 m (59%).")]},
      {id: "q115_20", tag: tag(115, 20, true), q: L("科學家以「益生菌補充」或「糞便移植」類比人工整治伏流水層。此類比的合理性在哪裡？", "Scientists compare artificial restoration with probiotics or faecal transplants. Why is the analogy reasonable?"), 
        opts: [L("都是透過外部介入恢復微生物群落", "Both restore microbial communities by outside intervention"), L("都能立即完全恢復原本功能", "Both fully restore the original function at once"), L("都需要時間讓微生物群落重新建立", "Both need time for the community to rebuild"), L("都能提升系統的多樣性與活性", "Both can raise diversity and activity"), L("都是永久性的解決方案。試題結束", "Both are permanent solutions")],
        ans: "ACD", hint: L("「立即」「永久」這種絕對的字要小心。", "Beware absolute words such as “at once” and “permanent”."),
        sol: [L("(A)(C)(D) 對。", "(A)(C)(D) are correct."), L("(B)(E) 錯：復原需要時間，環境再被破壞仍會失效。", "(B)(E) False: recovery takes time and can fail if damage recurs.")]},
    ],
  };

  const picked = {}, checked = {};
  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = /複選/.test(q.tag.zh);
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    h += `<p>${t(q.q)}</p>`;
    if (q.figure) h += q.figure();
    h += '<div class="exq-opts">' + q.opts.map((o, i) => {
      const L_ = LETTERS[i];
      let cls = sel.has(L_) ? 'sel' : '';
      if (done && q.ans.includes(L_)) cls += ' right';
      else if (done && sel.has(L_)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-opt="${L_}" aria-pressed="${sel.has(L_)}">(${L_}) ${t(o)}</button>`;
    }).join('') + '</div>';
    h += `<button type="button" class="exq-check">${tr(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
    let msg = '';
    if (done) {
      const ok = [...sel].sort().join('') === q.ans;
      msg = ok ? tr('答對了！', 'Correct!') : tr('正確答案：', 'Answer: ') + q.ans.split('').join('、');
    }
    h += `<span class="exq-result" role="status">${msg}</span>`;
    h += `<details><summary>${tr('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${tr('看解析', 'Show solution')}</summary>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${tr('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${tr('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + (GROUP[tab] ? GROUP[tab]() : '') + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.exq button');
    if (!btn) return;
    const id = btn.closest('.exq').dataset.id, q = find(id);
    if (!q) return;
    const sel = picked[id];
    if (btn.dataset.opt) {
      const o = btn.dataset.opt;
      if (!/複選/.test(q.tag.zh)) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
      checked[id] = false;
    } else if (btn.classList.contains('exq-check')) {
      if (!sel.size) return;
      checked[id] = true;
    }
    const art = btn.closest('.exq'), open = [...art.querySelectorAll('details')].map(d => d.open);
    const box = document.createElement('div');
    box.innerHTML = card(q);
    const next = box.firstElementChild;
    next.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    art.replaceWith(next);
  });
  document.addEventListener('langchange', render);
  window.HSB16Exam = {data: DATA, render};
  render();
})();
