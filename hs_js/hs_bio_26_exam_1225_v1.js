// 病毒、細菌與共生｜臺中一中科學班歷屆試題 15 題（原題、原選項；113 學年度無官方答案）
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
  const img = (file, zh, en) => `<img src="assets/hs_bio_26/${file}" alt="${tr(zh, en)}">`;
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
      {id: "q114_04", tag: tag(114, 4, true), q: L("下列關於SARS-CoV-2的核酸描述，哪些是正確的?", "Which statements about the nucleic acid of SARS-CoV-2 are correct?"), 
        opts: [L("這是一種同時具有DNA和RNA的病毒", "The virus has both DNA and RNA"), L("其核酸是雙股的", "Its nucleic acid is double-stranded"), L("其核酸可以直接轉譯成蛋白質", "Its nucleic acid can be translated directly into protein"), L("核酸在核衣殼蛋白之內", "The nucleic acid sits inside the nucleocapsid protein"), L("核衣殼蛋白是由病毒核酸轉譯而成", "Nucleocapsid protein is made by translating viral nucleic acid")],
        ans: "CDE", hint: L("「正單股」三個字裡藏了兩個答案。", "“Positive single strand” hides two answers."),
        sol: [L("(A)(B) 錯：只有 RNA，而且是單股（原文寫「鹼基對」，但既然是單股，實際上是約 3 萬個鹼基）。", "(A)(B) False: only RNA, single-stranded (the text says “base pairs”, but for one strand it is about 30,000 bases)."), L("(C) 對：正單股 RNA 可直接當 mRNA。", "(C) True: positive-sense RNA acts as mRNA."), L("(D) 對：圖一中 RNA 被 N 蛋白包著。", "(D) True: N protein wraps the RNA in Figure 1."), L("(E) 對：病毒蛋白都依照病毒 RNA 轉譯。", "(E) True: viral proteins are translated from viral RNA.")]},
      {id: "q114_05", tag: tag(114, 5, true), q: L("文中提到三種抗體，下列關於這些抗體可以結合的對象描述，哪些是正確的?", "The text mentions three antibodies. Which statements about what they bind are correct?"), 
        opts: [L("流動抗體可以與核衣殼蛋白結合", "The mobile antibody can bind nucleocapsid protein"), L("抗體Y可以與核衣殼蛋白結合", "Antibody Y can bind nucleocapsid protein"), L("抗體Y可以與流動抗體結合", "Antibody Y can bind the mobile antibody"), L("抗體X可以與核衣殼蛋白結合", "Antibody X can bind nucleocapsid protein"), L("抗體X可以與流動抗體結合", "Antibody X can bind the mobile antibody")],
        ans: "ABE", hint: L("控制線不管有沒有病毒都要出現。", "The control line must appear with or without virus."),
        sol: [L("(A)(B) 對：兩者都認目標（這裡用 N 蛋白），把它夾在中間。", "(A)(B) True: both recognise the target (N protein here) and sandwich it."), L("(C) 錯：Y 抓的是目標物；若直接抓流動抗體，沒有病毒也會顯色。", "(C) False: Y catches the target; if it caught the mobile antibody, a line would appear without virus."), L("(D) 錯、(E) 對：X 抓的是流動抗體本身，用來確認試劑有流過。", "(D) False, (E) True: X catches the mobile antibody itself to confirm the flow.")]},
      {id: "q114_06", tag: tag(114, 6, true), q: L("下列關於本文的描述，哪些是正確的?", "Which statements about the text are correct?"), 
        opts: [L("病毒套膜上的跨膜蛋白，常被當作快篩用的目標分析物", "Membrane protein on the viral envelope is often the rapid-test target"), L("病毒的棘狀蛋白會與人體的ACE2結合", "The viral spike protein binds human ACE2"), L("可以推論肺臟細胞上具有ACE2", "We can infer that lung cells carry ACE2"), L("奈米金的功能是可以與抗體結合", "The gold nanoparticles serve to bind antibodies"), L("受感染時，人體細胞內具有最多的病毒蛋白為棘狀蛋白", "In infection, spike is the most abundant viral protein inside human cells")],
        ans: "BC", hint: L("回文章找「含量最高」的是哪一種蛋白。", "Find which protein the text calls most abundant."),
        sol: [L("(A) 錯：常用的是核衣殼蛋白（和棘狀蛋白）。", "(A) False: the usual targets are nucleocapsid (and spike)."), L("(B)(C) 對：棘狀蛋白靠 ACE2 進入人肺細胞。", "(B)(C) True: spike uses ACE2 to enter human lung cells."), L("(D) 錯：奈米金的功能是聚集後顯色。", "(D) False: the gold is there to make a visible colour line."), L("(E) 錯：含量最高的是核衣殼蛋白。", "(E) False: nucleocapsid is the most abundant.")]},
      {id: "q114_07", tag: tag(114, 7, true), q: L("陽性代表檢體內具有病毒，陰性代表檢體內不具有病毒，請推論下列關於「偽陽性、偽陰性」的描述哪些正確?", "Positive means virus is in the sample, negative means it is not. Which statements about false positives and false negatives are correct?"), 
        opts: [L("偽陽性是沒有病毒卻驗出病毒蛋白", "A false positive detects viral protein when there is no virus"), L("測試線有反應、控制線沒反應是一種偽陽性", "Test line shows but control line does not: a false positive"), L("偽陰性是有病毒但驗不出病毒蛋白", "A false negative fails to detect viral protein although virus is present"), L("感染新冠肺炎初期可能出現偽陰性", "Early in COVID-19 infection a false negative may occur"), L("抗體Y與目標分析物的結合力太弱，會導致偽陽性", "If antibody Y binds the target too weakly, false positives result")],
        ans: "ACD", hint: L("控制線沒出現，這次測試還算數嗎？", "Without a control line, does the test count?"),
        sol: [L("(A)(C) 對：偽陽性、偽陰性的定義。", "(A)(C) True: these are the definitions."), L("(B) 錯：沒有控制線代表試劑無效，不能判讀。", "(B) False: no control line means an invalid test."), L("(D) 對：病毒量太少，可能抓不到。", "(D) True: too little virus may be missed."), L("(E) 錯：抓不牢會讓該出現的線不出現 → 偽陰性。", "(E) False: weak binding loses a line that should show → false negative.")]},
    ],
    tab2: [
      {id: "q111_03", tag: tag(111, 3, true), q: L("下列何者屬於幽門螺旋桿菌的特性？", "Which are features of Helicobacter pylori?"), 
        opts: [L("也能夠以鯨豚為宿主", "It can also use whales and dolphins as hosts"), L("以尿素水解酶的作用中和周圍環境的酸性", "It neutralises the surrounding acid through urease"), L("細胞具有核糖體以合成蛋白質", "Its cell has ribosomes to make protein"), L("人類共祖在非洲就已經受到其感染", "The common ancestors of humans were already infected in Africa"), L("演化上幽門螺旋桿菌最近的親戚，其宿主為貓科動物", "Its closest evolutionary relative infects cats")],
        ans: "BCDE", hint: L("分清楚三種螺旋桿菌各住在誰身上。", "Sort out which Helicobacter lives in whom."),
        sol: [L("(A) 錯：住鯨豚的是另一種 H. cetorum。", "(A) False: the one in whales is H. cetorum."), L("(B) 對：尿素分解出氨，中和胃酸。", "(B) True: ammonia from urea neutralises acid."), L("(C) 對：細菌是原核生物，有核糖體。", "(C) True: bacteria are prokaryotes with ribosomes."), L("(D)(E) 對：文章直接寫明。", "(D)(E) True: stated in the text.")]},
      {id: "q111_04", tag: tag(111, 4, true), q: L("下列哪些是歐洲冰人生存時，歐洲人體內的幽門螺旋桿菌類型？", "Which types of H. pylori existed in Europeans when the Iceman was alive?"), 
        opts: [L("東亞型", "East Asian"), L("AE1", "AE1"), L("AE2", "AE2"), L("莎湖型", "Sahul"), L("歐洲型", "European")],
        ans: "BCE", hint: L("AE1＋AE2 合起來是哪一型？什麼時候傳到歐洲？", "What do AE1 + AE2 form, and when did it reach Europe?"),
        sol: [L("文章：AE1、AE2 融合後最遲一萬年前傳入歐洲，冰人時代（5300 年前）歐洲有歐洲型；冰人本身帶 AE1。官方答案為 (B)(C)(E)。", "The text says fused AE1/AE2 reached Europe at least 10,000 years ago, and the Iceman carried AE1. The official key is (B)(C)(E)."), L("提醒：文章最後也說「很可能 AE2 進入歐洲的年代更晚」，因此 (C) 有討論空間。", "Note: the last paragraph also says AE2 may have entered Europe later, so (C) is debatable."), L("(A)(D) 是第一波往亞洲、大洋洲的類型。", "(A)(D) are types that went to Asia and Oceania.")]},
      {id: "q111_05", tag: tag(111, 5, true), q: L("有關「尿素呼氣測試法」及相關敘述何者正確？", "Which statements about the urea breath test are correct?"), 
        opts: [L("「受試者先呼一口氣體封入第一個袋中」步驟之目的為測試儀器靈敏度用", "The first bag, filled before drinking, is for testing instrument sensitivity"), L("若要治療因胃幽門螺旋桿菌引起的胃炎應使用抗生素治療", "Gastritis caused by H. pylori should be treated with antibiotics"), L("受試者呼出的13CO2是藉由擴散作用由胃送到肺", "The exhaled ¹³CO<sub>2</sub> travels from stomach to lungs by diffusion"), L("人體的胃部細胞不具尿素水解酶", "Human stomach cells have no urease"), L("幽門螺旋桿菌的尿素通道蛋白位於細菌的細胞壁上，以便運輸尿素進入細胞", "The urea channel protein sits on the bacterial cell wall to bring urea in")],
        ans: "BD", hint: L("第一袋是拿來「比較」的；氣體怎麼從胃到肺？", "The first bag is for comparison. How does gas get from stomach to lung?"),
        sol: [L("(A) 錯：是當對照（背景值）。", "(A) False: it is the baseline control."), L("(B) 對：細菌感染用抗生素。", "(B) True: bacteria are treated with antibiotics."), L("(C) 錯：CO<sub>2</sub> 進入血液後由循環系統運到肺，再擴散到肺泡。", "(C) False: CO<sub>2</sub> enters the blood, is carried to the lungs, then diffuses into alveoli."), L("(D) 對：所以驗到 ¹³CO<sub>2</sub> 就代表胃裡有這種菌。", "(D) True: so detected ¹³CO<sub>2</sub> points to the bacterium."), L("(E) 錯：通道蛋白在細胞膜上。", "(E) False: channel proteins are in the cell membrane.")]},
    ],
    tab3: [
      {id: "q111_06", tag: tag(111, 6, true), q: L("下列關於VZV及COVID-19病毒特性的敘述，何者正確？", "Which statements about VZV and the COVID-19 virus are correct?"), 
        opts: [L("具有自行增殖所需的酵素系統", "They have their own enzyme systems for multiplying"), L("不會感染細菌", "They do not infect bacteria"), L("在患者發病前已大量增殖，並破壞宿主細胞", "Before symptoms appear they have already multiplied greatly and damaged host cells"), L("兩者皆具有脂質的外套膜", "Both have a lipid envelope"), L("製造VZV活性減毒疫苗與對抗COVID-19的AZ(AstraZeneca)疫苗，兩者製造原理相同", "The live attenuated VZV vaccine and the AZ (AstraZeneca) COVID-19 vaccine work on the same manufacturing principle")],
        ans: "BCD", hint: L("兩張結構圖外圈是什麼？AZ 疫苗用的是什麼載體？", "What surrounds both viruses? What carrier does AZ use?"),
        sol: [L("(A) 錯：病毒要靠宿主。", "(A) False: viruses depend on the host."), L("(B) 對：它們感染的是人類細胞（需要特定受體）。", "(B) True: they infect human cells with specific receptors."), L("(C) 對：發病代表病毒已大量增殖。", "(C) True: symptoms follow heavy multiplication."), L("(D) 對：圖中都有套膜（lipid envelope）。", "(D) True: both figures show an envelope."), L("(E) 錯：AZ 是用腺病毒當載體送入基因，不是把新冠病毒減毒。", "(E) False: AZ uses an adenovirus vector carrying a gene, not a weakened coronavirus.")]},
      {id: "q111_07", tag: tag(111, 7, true), q: L("VZV感染人體後的增殖過程敘述，何者正確？", "Which statements about how VZV multiplies in the body are correct?"), 
        opts: [L("病毒顆粒可直接進入細胞膜", "The whole virus particle goes straight through the cell membrane"), L("病毒的DNA經由細胞核的核孔進入細胞", "Viral DNA enters the nucleus through nuclear pores"), L("病毒的DNA在細胞質複製", "Viral DNA is copied in the cytoplasm"), L("病毒的棘(spike)蛋白在細胞核製造", "The viral spike protein is made in the nucleus"), L("病毒顆粒離開宿主細胞與高基氏體的功能有關", "Release of virus particles involves the Golgi apparatus")],
        ans: "BE", hint: L("跟著圖 b 的箭頭走。", "Follow the arrows in panel b."),
        sol: [L("(A) 錯：是膜融合後脫去外殼再進入。", "(A) False: it fuses with the membrane and uncoats."), L("(B) 對、(C) 錯：DNA 由核孔進核內複製。", "(B) True, (C) false: DNA enters through pores and is copied in the nucleus."), L("(D) 錯：蛋白質由細胞質中的核糖體製造。", "(D) False: proteins are made by ribosomes in the cytoplasm."), L("(E) 對：圖中病毒經高基氏體、囊泡送出。", "(E) True: the figure shows exit via Golgi and vesicles.")]},
      {id: "q111_08", tag: tag(111, 8, true), q: L("參考人體脊髓與神經傳遞路徑圖，接觸VZV病毒後，病毒會侵犯何種部位？", "Using the figure of the spinal cord and nerve pathway, which parts can the virus invade after VZV exposure?"), figure: () => fig(img("fig_reflex.png", "人體脊髓與神經傳遞路徑圖（原試卷附圖）", "Spinal cord and nerve pathway (from the exam)").replace('<img ', '<img class="mid" '), tr("人體脊髓與神經傳遞路徑圖（原試卷附圖）", "Spinal cord and nerve pathway (from the exam)")), 
        opts: [L("A", "A"), L("C", "C"), L("D", "D"), L("F", "F"), L("G", "G")],
        ans: "BCDE", hint: L("嗜「神經」性：圖中哪一個不是神經？", "It is neurotropic: which label is not nervous tissue?"),
        sol: [L("病毒沿感覺神經（C）到背根神經節（D）潛伏。", "It travels along the sensory nerve (C) to the dorsal root ganglion (D)."), L("文章也說可逆行感染運動神經根（F）與脊髓（G）。", "The text says it can also reach motor nerve roots (F) and the spinal cord (G)."), L("A 是肌肉，不是神經。故選 (B)(C)(D)(E)。", "A is muscle, not nerve. So (B)(C)(D)(E).")]},
    ],
    tab4: [
      {id: "q111_09", tag: tag(111, 9, true), q: L("下列敘述，何者正確？", "Which statements are correct?"), 
        opts: [L("鼠婦最初的性別決定與人類相同", "Pill bugs’ original sex determination is the same as in humans"), L("沃爾巴克氏體感染鼠婦，會干擾產生荷爾蒙的腺體發育", "Wolbachia infection disrupts development of the hormone-producing gland"), L("具有ZZ染色體的鼠婦，若感染沃爾巴克氏體則會變成雄性", "A ZZ pill bug infected with Wolbachia becomes male"), L("若使用抗生素殺死鼠婦受精卵的沃爾巴克氏體，則此受精卵發育成雄性", "If antibiotics kill the Wolbachia in a fertilised egg, the egg develops into a male"), L("沃爾巴克氏體與粒線體在鼠婦世代的傳遞模式相同", "Wolbachia and mitochondria pass down the generations in the same way")],
        ans: "BDE", hint: L("粒線體是爸爸還是媽媽給的？", "Which parent gives you mitochondria?"),
        sol: [L("(A) 錯：鼠婦是 ZW 型，和人類相反。", "(A) False: pill bugs are ZW, unlike humans."), L("(B) 對、(C) 錯：干擾腺體，ZZ 會長成雌性。", "(B) True, (C) false: with the gland disrupted, ZZ grows up female."), L("(D) 對：在全是 ZZ 的族群裡，沒有細菌就照原本發育成雄性。", "(D) True: in the all-ZZ population, without the germ it develops as male."), L("(E) 對：兩者都經由卵（母系）傳遞。", "(E) True: both pass through the egg, from the mother.")]},
      {id: "q113_13", tag: tag(113, 13, true), q: L("哪些條件有利受沃巴赫菌感染的蝴蝶族群增加雌蟲比例？", "Which conditions help an infected butterfly population raise its proportion of females?"), 
        opts: [L("將雄性成蟲殺死", "Killing adult males"), L("影響染色體發育", "Affecting chromosome development"), L("抑制幼蟲雄性激素分泌", "Suppressing male hormone secretion in larvae"), L("即將孵化成雄性個體的蟲卵無法存活", "Eggs about to hatch as males cannot survive"), L("雌性幼蟲可食用無法孵化的蟲卵", "Female larvae can eat the unhatched eggs")],
        ans: "DE", hint: L("題目問的是「蝴蝶」，不是鼠婦。", "The question is about butterflies, not pill bugs."),
        sol: [L("(D) 對：雄性胚胎死亡，雌性比例上升。", "(D) True: male embryos die, raising the female share."), L("(E) 對：雌幼蟲多了一份食物，起點更好。", "(E) True: female larvae get extra food."), L("(B)(C) 是鼠婦的機制；(A) 不是沃巴赫菌造成蝴蝶雌性化的途徑。", "(B)(C) belong to pill bugs; (A) is not how Wolbachia acts on butterflies.")], own: true},
      {id: "q113_14", tag: tag(113, 14, false), q: L("哪個條件有利受沃巴赫菌感染的鼠婦族群增加雌蟲(包括變性蟲)比例？", "Which condition helps an infected pill bug population raise the proportion of females (including sex-changed ones)?"), 
        opts: [L("增加雌蟲交配機會", "Giving females more chances to mate"), L("影響染色體發育", "Affecting chromosome development"), L("抑制幼蟲雄性激素分泌", "Suppressing male hormone secretion in young"), L("殺死即將孵化成雄性個體的蟲卵", "Killing eggs about to hatch as males")],
        ans: "C", hint: L("雄鼠婦怎樣才能長成雄性？", "What does a male pill bug need to become male?"),
        sol: [L("文章：發育成雄性需要早期雄性激素增加，沃巴赫菌抑制它 → 選 (C)。", "Becoming male needs an early rise in male hormone, which Wolbachia suppresses → (C)."), L("(B) 是雄蟲稀少時把雌性轉成雄性；(D) 是蝴蝶的情況。", "(B) turns females into males when males are scarce; (D) is the butterfly case.")], own: true},
      {id: "q113_15", tag: tag(113, 15, true), q: L("依據上述文章推測，下列哪些情況有利沃巴赫菌和寄主間寄生關係的長期維持？", "From the text, which situations help the parasitic relationship last?"), 
        opts: [L("當雌性個體大增時，鼠婦族群中產生不易被變性的雄性個體", "When females greatly increase, males that resist sex change appear among pill bugs"), L("雌性個體大增時，雌鼠婦之Z型性染色體被誘導成W型", "When females increase, the females’ Z chromosome is induced to become W"), L("雌性個體大增時，雄性鼠婦可分辨出「變性蟲」而不予交配", "When females increase, male pill bugs can tell sex-changed bugs apart and refuse to mate"), L("即將孵化成雄性蝴蝶幼蟲的受精卵均受感染", "All eggs about to hatch into male butterflies are infected"), L("感染程度可改變族群內擇偶的模式", "The level of infection can change the mating pattern of the population")],
        ans: "AE", hint: L("長期維持的關鍵：雄性不能絕種，細菌也要傳得下去。", "To last, males must not vanish and the germ must still spread."),
        sol: [L("(A) 對：保留一些雄性可交配。", "(A) True: some males remain to mate."), L("(B) 錯：Z 變 W 只會讓雄性更少。", "(B) False: turning Z into W makes males even scarcer."), L("(C) 錯：帶菌者生不出後代，細菌就傳不下去。", "(C) False: the germ would lose its route to offspring."), L("(D) 錯：雄蝶全死，族群會滅絕。", "(D) False: with no males the population dies out."), L("(E) 對：改由雌蝶聚集、雄蝶挑選，讓少數雄蝶有更多交配機會。", "(E) True: females gathering lets the few males mate more.")], own: true},
      {id: "q113_16", tag: tag(113, 16, true), q: L("關於本文中的蝶和沃巴赫菌的敘述，下列何者必然不正確？", "About the butterflies and Wolbachia in the text, which statements must be wrong?"), 
        opts: [L("沃巴赫菌影響雄蝶的基因，使其增加交配次數", "Wolbachia changes male butterflies’ genes so that they mate more often"), L("沃巴赫菌使雌蝶更謹慎挑選交配對象", "Wolbachia makes female butterflies choose mates more carefully"), L("沃巴赫菌升高雄性幼蟲的死亡率", "Wolbachia raises the death rate of male larvae"), L("雄性幼蟲體內的沃巴赫菌來自母方", "The Wolbachia in male larvae comes from the mother"), L("以性染色體的性質來區分，蝶的精子有兩種", "By sex chromosomes, butterfly sperm come in two kinds")],
        ans: "ABE", hint: L("「必然不正確」：和文章或遺傳原理衝突。雄蝶是 ZZ。", "“Must be wrong” means it conflicts with the text or genetics. Male butterflies are ZZ."),
        sol: [L("(A) 必錯：帶菌的雄性胚胎活不到成蟲。", "(A) Wrong: infected male embryos never reach adulthood."), L("(B) 必錯：感染普遍時是雌蝶聚集等雄蝶挑。", "(B) Wrong: with infection, females gather and males choose."), L("(C)(D) 正確敘述：雄胚死亡；細菌由卵（母方）傳入。", "(C)(D) are true: male embryos die, and the germ comes through the egg."), L("(E) 必錯：ZZ 雄蝶的精子都帶 Z，只有一種。", "(E) Wrong: a ZZ male makes only Z sperm.")], own: true},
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
  window.HSB26Exam = {data: DATA, render};
  render();
})();
