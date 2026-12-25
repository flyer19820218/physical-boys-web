// 能量與代謝｜臺中一中科學班歷屆試題 18 題（原題、原選項；113 學年度無官方答案）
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
  const img = (file, zh, en) => `<img src="assets/hs_bio_17/${file}" alt="${tr(zh, en)}">`;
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
      {id: "q114_01", tag: tag(114, 1, true), q: L("圖中用虛線框起來的部分，是粒線體最主要的功能，請參考此圖以及文章，選出正確的描述有哪些？", "The part of the figure in the dashed box is the main job of a mitochondrion. Using the figure and the text, which statements are correct?"), figure: () => fig(img("fig_etc.png", "粒線體內膜上的電子傳遞鏈與 ANT", "Electron transport chain and ANT").replace('<img ', '<img class="mid" '), tr("粒線體內膜上的電子傳遞鏈與 ANT", "Electron transport chain and ANT")), 
        opts: [L("電子(e<sup>−</sup>)在複合體I、II、III、IV跳躍的過程，都會造成H<sup>+</sup>的移動", "Electrons hopping through complexes I, II, III and IV each cause H<sup>+</sup> to move"), L("虛線內顯示”有氧呼吸作用”的部分過程", "The boxed part shows part of aerobic respiration"), L("此反應會產生氧氣", "This reaction produces oxygen"), L("H<sup>+</sup>與產生ATP有關", "H<sup>+</sup> is involved in making ATP"), L("ATP產生的位置為粒線體的基質", "ATP is made in the mitochondrial matrix")],
        ans: "BDE", hint: L("看箭頭：哪一個複合體上方沒有往上的 H<sup>+</sup>？O<sub>2</sub> 是進去還是出來？", "Check the arrows: which complex has no upward H<sup>+</sup>? Does O<sub>2</sub> go in or come out?"),
        sol: [L("(A) 錯：圖中只有 I、III、IV 有 H<sup>+</sup> 打出去的箭頭，II 沒有。", "(A) False: only I, III and IV have H<sup>+</sup> arrows; II has none."), L("(B) 對：電子傳遞鏈是有氧呼吸的最後階段。", "(B) True: the chain is the final stage of aerobic respiration."), L("(C) 錯：O<sub>2</sub> 是被消耗、接收電子後變成水。", "(C) False: O<sub>2</sub> is consumed; it accepts electrons and becomes water."), L("(D) 對：H<sup>+</sup> 濃度差推動 ATP 合成酶。", "(D) True: the H<sup>+</sup> gradient drives ATP synthase."), L("(E) 對：ATP 合成酶的反應端朝向基質。", "(E) True: ATP synthase releases ATP into the matrix.")]},
      {id: "q114_02", tag: tag(114, 2, true), q: L("下圖為ANT作用的機制圖，請選出正確的描述有哪些？", "The figure shows how ANT works. Which statements are correct?"), figure: () => fig(img("fig_ant.png", "ANT 的兩種狀態", "The two states of ANT").replace('<img ', '<img class="mid" '), tr("ANT 的兩種狀態", "The two states of ANT")), 
        opts: [L("ANT位於粒線體外膜上", "ANT is in the outer mitochondrial membrane"), L("右邊的ANT是c-狀態", "The ANT on the right is in the c-state"), L("BA可以讓ANT維持在右邊的狀態", "BA can hold ANT in the right-hand state"), L("BA可以讓c-狀態的ANT無法變成m-狀態", "BA stops c-state ANT from becoming the m-state"), L("ANT作用目的之一是讓內外膜之間的ADP可以進入基質", "One purpose of ANT is to let ADP from the intermembrane space enter the matrix")],
        ans: "CE", hint: L("右圖的開口朝向哪一側？文章說 BA 綁的是哪一個狀態？", "Which side does the right-hand ANT open to? Which state does the text say BA binds?"),
        sol: [L("(A) 錯：ANT 在內膜上。", "(A) False: ANT is in the inner membrane."), L("(B) 錯：右邊開口朝基質，是 m-狀態。", "(B) False: the right-hand one opens to the matrix, so it is the m-state."), L("(C) 對：BA 與 m-狀態結合，讓它停住。", "(C) True: BA binds the m-state and locks it."), L("(D) 錯：被擋住的是 m → c，不是 c → m。", "(D) False: the blocked step is m → c, not c → m."), L("(E) 對：ADP 進基質、ATP 出去。", "(E) True: ADP goes into the matrix while ATP goes out.")]},
      {id: "q114_03", tag: tag(114, 3, true), q: L("依據上文以及上圖，哪些描述是正確的?", "Based on the text and figures, which statements are correct?"), 
        opts: [L("BA中毒時，人體內會產生過多乳酸，原因是進行乳酸發酵", "In BA poisoning the body makes too much lactic acid because of lactic acid fermentation"), L("BA造成器官衰竭的主因是缺氧", "BA mainly causes organ failure through lack of oxygen"), L("產生BA的細菌是一種會感染人體的病原體", "The bacterium that makes BA is a pathogen that infects the human body"), L("將食物充分煮沸可以有效避免BA中毒", "Boiling food thoroughly prevents BA poisoning"), L("BA因為是脂溶性，因此可以快速進入膜狀胞器內", "Being fat-soluble, BA quickly enters membrane-bounded organelles")],
        ans: "AE", hint: L("分清楚「缺氧」和「缺 ATP」，再分清楚細菌感染的對象是誰。", "Separate “no oxygen” from “no ATP”, and check what the bacterium actually infects."),
        sol: [L("(A) 對：細胞缺 ATP，只好大量做乳酸發酵。", "(A) True: starved of ATP, cells ferment heavily."), L("(B) 錯：氧氣沒有少，是 ATP 出不來。", "(B) False: oxygen is not lacking; ATP cannot get out."), L("(C) 錯：它是植物的病原菌；人是吃到毒素中毒，不是被細菌感染。", "(C) False: it is a plant pathogen; people are poisoned by the toxin, not infected."), L("(D) 錯：BA 耐熱。", "(D) False: BA survives heat."), L("(E) 對：親脂性高，容易穿過膜。", "(E) True: highly lipophilic molecules cross membranes easily.")]},
    ],
    tab2: [
      {id: "q112_04", tag: tag(112, 4, false), q: L("下左圖為加入定量酵素和受質後，酵素、受質、產物和酵素受質複合物隨時間的濃度變化狀況，下列哪條曲線最可能代表酵素受質複合物？", "A fixed amount of enzyme and substrate are mixed. The graph shows how enzyme, substrate, product and ES change with time. Which curve is most likely ES?"), figure: () => fig(img("fig_s4.png", "各成分濃度隨時間的變化", "Concentrations over time").replace('<img ', '<img class="narrow" '), tr("各成分濃度隨時間的變化", "Concentrations over time")), 
        opts: [L("甲", "Curve 甲 (Jia)"), L("乙", "Curve 乙 (Yi)"), L("丙", "Curve 丙 (Bing)"), L("丁", "Curve 丁 (Ding)")],
        ans: "C", hint: L("ES 一開始是 0；受質快用完時，它會怎樣？", "ES starts at zero. What happens as substrate runs out?"),
        sol: [L("甲從 0 一路上升後持平 → 產物。", "甲 rises from zero and levels off → product."), L("乙一開始最高、持續下降 → 受質。", "乙 starts highest and keeps falling → substrate."), L("丁先下降再回升 → 游離的酵素（被佔用後又放出來）。", "丁 falls then recovers → free enzyme (occupied, then released)."), L("丙從 0 快速上升、再慢慢下降 → 酵素受質複合物。選 (C)。", "丙 rises fast from zero then slowly declines → ES. Answer (C).")]},
      {id: "q112_05", tag: tag(112, 5, false), q: L("下右圖為加入可逆性抑制劑後，受質濃度和反應速率的關係（曲線Ⅰ未加任何抑制劑，●■◆▲表示反應達一半最大速率的標示）。下列有關不同曲線和抑制作用的配對何者最適當？", "The graph shows rate against substrate concentration with reversible inhibitors (curve I has none; ●■◆▲ mark half the maximum rate). Which matching fits best?"), figure: () => fig(img("fig_s5.png", "受質濃度與反應速率", "Rate against substrate concentration").replace('<img ', '<img class="narrow" '), tr("受質濃度與反應速率", "Rate against substrate concentration")), 
        opts: [L("Ⅱ：競爭性，Ⅲ：非競爭性，Ⅳ：不競爭性", "II competitive, III noncompetitive, IV uncompetitive"), L("Ⅱ：非競爭性，Ⅲ：競爭性，Ⅳ：不競爭性", "II noncompetitive, III competitive, IV uncompetitive"), L("Ⅱ：競爭性，Ⅲ：不競爭性，Ⅳ：非競爭性", "II competitive, III uncompetitive, IV noncompetitive"), L("Ⅱ：非競爭性，Ⅲ：不競爭性，Ⅳ：競爭性", "II noncompetitive, III uncompetitive, IV competitive")],
        ans: "A", hint: L("先找「最後追得上 I」的曲線，再比三個記號的左右位置。", "Find the curve that can still catch up with I, then compare where the markers sit left to right."),
        sol: [L("II 到高濃度時接近 I，半速記號 ■ 往右 → 競爭性。", "II approaches I at high [S] and its marker ■ is shifted right → competitive."), L("III、IV 的最大速率都比 I 低，屬於非競爭性或不競爭性。", "III and IV both have lower maxima, so they are noncompetitive or uncompetitive."), L("不競爭性的親合力上升，半速記號最靠左（▲ 在 IV 上）；非競爭性的半速受質濃度與 I 大致相同（◆ 在 III 上，接近 ●）。故 III 非競爭性、IV 不競爭性，選 (A)。", "Uncompetitive raises affinity, so its marker is furthest left (▲ on IV); noncompetitive keeps half-rate [S] close to curve I (◆ on III, near ●). So III is noncompetitive and IV uncompetitive: (A).")]},
    ],
    tab3: [
      {id: "q112_09", tag: tag(112, 9, true), q: L("除了以「產氧速率」作為光合作用效率的指標，還有哪些指標可用來評估光合作用效率？", "Apart from the rate of oxygen production, which other indicators can be used to assess photosynthetic efficiency?"), 
        opts: [L("產二氧化碳速率", "Rate of carbon dioxide production"), L("耗氧速率", "Rate of oxygen consumption"), L("耗二氧化碳速率", "Rate of carbon dioxide consumption"), L("醣類生成速率", "Rate of sugar production"), L("生物體的質量變化", "Change in the organism’s mass")],
        ans: "CD", hint: L("光合作用「用掉什麼、做出什麼」？", "What does photosynthesis use up and what does it make?"),
        sol: [L("(A)(B) 錯：產生 CO<sub>2</sub>、消耗 O<sub>2</sub> 是呼吸作用的指標。", "(A)(B) False: releasing CO<sub>2</sub> and using O<sub>2</sub> measure respiration."), L("(C)(D) 對：CO<sub>2</sub> 是原料、醣類是產物。", "(C)(D) True: CO<sub>2</sub> is a reactant and sugar a product."), L("(E) 官方答案不選：生物質量的變化還受呼吸消耗、吸水等影響，不能只代表光合作用。", "(E) Not chosen in the official key: mass also changes with respiration and water uptake, so it does not measure photosynthesis alone.")]},
      {id: "q112_10", tag: tag(112, 10, true), q: L("布萊克曼發現光合作用似乎包含兩個反應(A反應與B反應)，當光強度較高時，A反應所產生的產物過多，此時在低二氧化碳濃度下，B反應的反應速率限制了光合作用的整體效率。以下有關A反應與B反應的配對，哪些是正確的？", "Blackman found that photosynthesis seems to involve two reactions, A and B. In strong light the products of A pile up, and at low CO<sub>2</sub> the rate of B then limits the whole process. Which matchings are correct?"), 
        opts: [L("A反應：H2O → O2 +其他物質", "Reaction A: H<sub>2</sub>O → O<sub>2</sub> + other substances"), L("A反應：C6H12O6 →CO2 + H2O", "Reaction A: C₆H₁₂O₆ → CO<sub>2</sub> + H<sub>2</sub>O"), L("B反應：H2O → O2 +其他物質", "Reaction B: H<sub>2</sub>O → O<sub>2</sub> + other substances"), L("B反應：CO2 + H2O → C6H12O6", "Reaction B: CO<sub>2</sub> + H<sub>2</sub>O → C₆H₁₂O₆"), L("A反應：CO2 + H2O → C6H12O6", "Reaction A: CO<sub>2</sub> + H<sub>2</sub>O → C₆H₁₂O₆")],
        ans: "AD", hint: L("哪一個反應靠光？哪一個反應缺 CO<sub>2</sub> 就卡住？", "Which reaction depends on light? Which one stalls without CO<sub>2</sub>?"),
        sol: [L("A 是光越強做越多的反應 → 光反應：水分解放出 O<sub>2</sub>，(A) 對。", "A speeds up with light → the light reactions, splitting water to release O<sub>2</sub>: (A) true."), L("B 在 CO<sub>2</sub> 不足時卡住 → 固碳反應：CO<sub>2</sub> 做成醣，(D) 對。", "B stalls when CO<sub>2</sub> is short → carbon fixation: (D) true."), L("(B) 是呼吸作用；(C)(E) 把兩者配反了。", "(B) is respiration; (C) and (E) swap the two.")]},
      {id: "q112_11", tag: tag(112, 11, true), q: L("承上題，布萊克曼與其他科學家依據他們的實驗觀察，提出限制因子律(law of the limiting factor)：光合作用具有光與非光(例如：二氧化碳或溫度)兩類限制因子。以下哪些曲線範圍間，各是代表限制因子僅為光強度，或是僅為二氧化碳濃度？(提示：反應速率的快慢僅受「限制因子」調節，不受其他變因影響)", "Blackman and others proposed the law of the limiting factor: photosynthesis has light and non-light (such as CO<sub>2</sub> or temperature) limiting factors. Over which parts of the curves is the limiting factor only light, or only CO<sub>2</sub>? (Hint: the rate is set only by the limiting factor.)"), 
        opts: [L("限制因子為光強度：BC、DE與FG", "Light is limiting on BC, DE and FG"), L("限制因子為光強度：AB", "Light is limiting on AB"), L("限制因子為光強度：AB、AD、AF", "Light is limiting on AB, AD and AF"), L("限制因子為二氧化碳濃度：AB", "CO<sub>2</sub> is limiting on AB"), L("限制因子為二氧化碳濃度：BC、DE與FG", "CO<sub>2</sub> is limiting on BC, DE and FG")],
        ans: "AD", hint: L("往右加 CO<sub>2</sub> 有沒有用？換更強的光有沒有用？", "Does moving right (more CO<sub>2</sub>) help? Does switching to stronger light help?"),
        sol: [L("上升段（AB、BD、DF）：增加 CO<sub>2</sub> 就變快，三條弱中強光重疊 → CO<sub>2</sub> 是限制因子，(D) 對。", "Rising parts: more CO<sub>2</sub> speeds it up and the light curves overlap → CO<sub>2</sub> limits: (D) true."), L("水平段（BC、DE、FG）：加 CO<sub>2</sub> 沒用，換更強的光才升高 → 光是限制因子，(A) 對。", "Flat parts BC, DE, FG: CO<sub>2</sub> no longer helps, stronger light does → light limits: (A) true."), L("(B)(C)(E) 都把兩種情況說反了。", "(B), (C) and (E) swap the two cases.")]},
    ],
    tab4: [
      {id: "q113_19", tag: tag(113, 19, false), q: L("依據上述提示，淨初級生產量與生物量塔的單位應該為下列何選項？", "Following the text, which are the correct units for net primary production and for one layer of a biomass pyramid?"), 
        opts: [L("淨初級生產量：重量/面積；一層生物量塔：重量/面積*時間", "NPP: mass / area; one layer: mass / (area × time)"), L("淨初級生產量：重量/面積*時間；一層生物量塔：重量/面積", "NPP: mass / (area × time); one layer: mass / area"), L("淨初級生產量：重量*時間/面積；一層生物量塔：重量*時間/面積", "NPP: mass × time / area; one layer: mass × time / area"), L("淨初級生產量：重量/面積；一層生物量塔：重量/面積", "NPP: mass / area; one layer: mass / area")],
        ans: "B", hint: L("哪一個是「每段時間做多少」？", "Which one is “how much per unit time”?"),
        sol: [L("生產量是單位時間、單位面積做出的量 → 重量／面積×時間。", "Production is per unit time and area → mass/(area·time)."), L("生物量塔的一層是某時刻現存的乾重 → 重量／面積。選 (B)。", "A pyramid layer is the dry mass present now → mass/area. (B).")], own: true},
      {id: "q113_20", tag: tag(113, 20, true), q: L("關於光飽和點與補償點的敘述，下列哪些敘述正確？", "Which statements about the light saturation and compensation points are correct?"), 
        opts: [L("在合理的生活環境中陽性植物無光飽和點", "Within a reasonable living environment, sun plants have no light saturation point"), L("在相同溫度下，陰性植物之光補償點較低", "At the same temperature, shade plants have a lower compensation point"), L("光飽和點與補償點的單位為：二氧化碳產量/光量", "Both points are measured in CO<sub>2</sub> produced per unit of light"), L("單就光飽和點與補償點的觀點，原本生長於高緯度地區的陰、陽性植物若被移植至低緯度低區，則陰性植物會有較高的存活率", "Judging by these two points alone, if sun and shade plants from high latitudes are moved to low latitudes, the shade plants survive better"), L("在可存活的環境下，光補償點會隨溫度上升而上升", "Within survivable conditions, the compensation point rises with temperature")],
        ans: "ABE", hint: L("用文章自己的定義判斷；溫度升高，誰變快？", "Use the text’s own definitions. What speeds up when temperature rises?"),
        sol: [L("(A) 對：文中定義陽性植物是光越強、速率越高。", "(A) True: the text defines sun plants as speeding up with light."), L("(B) 對：陰性植物在弱光下就能收支平衡。", "(B) True: shade plants break even in dim light."), L("(C) 錯：兩個「點」都是光量，單位是光的單位。", "(C) False: both points are light levels, measured in light units."), L("(D) 錯：低緯度光強、溫度高，陰性植物並不占優勢。", "(D) False: low latitudes are bright and hot, which does not favour shade plants."), L("(E) 對：呼吸變快，要更多光才打平。（(D) 的判斷較有討論空間。）", "(E) True: faster respiration needs more light to break even. ((D) is the most debatable.)")], own: true},
      {id: "q113_21", tag: tag(113, 21, true), q: L("按文章內容推測，下列關於環境因子變化和光合、呼吸作用的交互的敘述哪些是正確的？", "Based on the text, which statements about how the environment affects photosynthesis and respiration are correct?"), 
        opts: [L("當高溫、高光量時，陽性植物較容易發生無淨初級生產量的情況", "In heat and strong light, sun plants are more likely to have zero net primary production"), L("當光量固定，氣溫上升，淨初級生產量會下降", "At fixed light, a rise in temperature lowers net primary production"), L("在地表環境光照量範圍內，陽性植物之粗初級生產量會隨光量上升而上升", "Within surface light levels, sun plants’ gross production rises with light"), L("在地表環境光照量範圍內，陰性植物之粗初級生產量會隨光量上升而上升", "Within surface light levels, shade plants’ gross production rises with light"), L("光合作用的速率亦可用葡萄糖產量來計量", "Photosynthesis rate can also be measured by glucose production")],
        ans: "BCE", hint: L("粗生產量看光；呼吸量看溫度。", "Gross production follows light; respiration follows temperature."),
        sol: [L("(A) 錯：陽性植物沒有飽和點，強光下光合很快。", "(A) False: sun plants do not saturate, so strong light keeps photosynthesis high."), L("(B) 對：呼吸隨溫度上升，淨值變小。", "(B) True: respiration rises with temperature, so net falls."), L("(C) 對：(D) 錯：陰性植物到飽和點就不再增加。", "(C) True; (D) false: shade plants stop rising at saturation."), L("(E) 對：葡萄糖是產物。", "(E) True: glucose is a product.")], own: true},
      {id: "q113_22", tag: tag(113, 22, true), q: L("以綠世界假說推測陸域與海域生物的特性，下列哪些是合理的敘述？", "Using the green world hypothesis to infer features of land and sea organisms, which statements are reasonable?"), 
        opts: [L("樹木較藻類更適合用於吸收固定二氧化碳，以降低大氣二氧化碳濃度", "Trees are better than algae for absorbing and fixing CO<sub>2</sub> to lower atmospheric CO<sub>2</sub>"), L("單位重量的海洋生產者可產生較多能量給消費者利用", "Marine producers, per unit mass, provide more energy to consumers"), L("消費者攝取等重之葡萄糖後，海洋消費者可獲得更多的能量", "After eating the same mass of glucose, marine consumers get more energy"), L("海洋生產者較陸域生產者更易被分解利用", "Marine producers are more easily broken down and used than land producers"), L("海洋生產者較陸域生產者有更多抵禦被消費者攝食的機制", "Marine producers have more defences against being eaten than land producers")],
        ans: "ABD", hint: L("為什麼海裡的生產者常被「吃光」，陸地的樹卻堆得很高？", "Why are sea producers eaten up while trees pile up on land?"),
        sol: [L("(A) 對：木材能長期儲存碳（本項著眼「長期固定」，較有討論空間）。", "(A) True: wood stores carbon for a long time (this rests on “long-term” storage, so it is debatable)."), L("(B) 對：單細胞藻類少有難消化的支持組織。", "(B) True: tiny algae have little indigestible support tissue."), L("(C) 錯：同樣是葡萄糖，能量一樣。", "(C) False: equal glucose holds equal energy."), L("(D) 對；(E) 錯：海洋生產者容易被吃、被分解，所以生物量累積少。", "(D) True; (E) false: they are easily eaten and decomposed, so little biomass builds up.")], own: true},
      {id: "q113_23", tag: tag(113, 23, true), q: L("關於綠世界與不綠世界的比較，下列哪些敘述正確？", "Comparing the green and non-green worlds, which statements are correct?"), 
        opts: [L("由「不綠世界」的生物量塔形態推估，其能量塔亦為倒置的形態", "From the shape of the non-green biomass pyramid, its energy pyramid is also inverted"), L("「不綠世界」的光補償點應較為恆定", "The compensation point in the non-green world should be steadier"), L("單位空間不綠世界的生物量應該較多", "Per unit area, the non-green world should have more biomass"), L("「不綠世界」的生產者應均為陰性植物", "All producers in the non-green world are shade plants"), L("「綠世界」生產者身上的死細胞比率應高於「不綠世界」", "Green-world producers should have a higher proportion of dead cells")],
        ans: "BE", hint: L("能量塔能倒置嗎？水溫變化大嗎？樹幹裡是什麼？", "Can an energy pyramid invert? Does water temperature swing much? What is inside a trunk?"),
        sol: [L("(A) 錯：能量塔一定正立。", "(A) False: energy pyramids are never inverted."), L("(B) 對：水溫穩定，呼吸速率穩定，補償點就穩定。", "(B) True: steady water temperature means steady respiration and compensation point."), L("(C) 錯：陸地森林的單位面積生物量多得多。", "(C) False: forests hold far more biomass per area."), L("(D) 錯：海水表層光很強，不會全是陰性植物。", "(D) False: surface waters are bright."), L("(E) 對：樹木的木質部、樹皮大多是死細胞。", "(E) True: much of a tree’s wood and bark is dead cells.")], own: true},
    ],
    tab5: [
      {id: "q111_16", tag: tag(111, 16, true), q: L("有關生物光伏電池中所利用的光自營性微生物，下列敘述那些正確?", "Which statements about the photoautotrophic microbes used in BPVs are correct?"), 
        opts: [L("適合作為BPV的可以是藍綠菌", "Cyanobacteria are suitable for BPVs"), L("家中種植的觀葉植物(例如：黃金葛)也適合作為BPV", "A house plant such as golden pothos is also suitable"), L("適合作為BPV的可以是原生生物界的生物", "Some protists are suitable"), L("BPV的微生物具有葉綠素", "The microbes used in BPVs have chlorophyll"), L("BPV接收的電子可能來自光合作用水的分解", "The electrons a BPV collects may come from the splitting of water in photosynthesis")],
        ans: "ACDE", hint: L("文章說的是「光自營性微生物」。", "The text says photoautotrophic microbes."),
        sol: [L("(A)(C) 對：藍綠菌（原核）和藻類（原生生物）都是能行光合作用的微生物。", "(A)(C) True: cyanobacteria and algae are photosynthetic microbes."), L("(B) 錯：黃金葛是大型植物，不是微生物。", "(B) False: pothos is a large plant, not a microbe."), L("(D) 對：光合作用需要葉綠素。", "(D) True: they photosynthesise with chlorophyll."), L("(E) 對：圖中水分解放出的電子流向電極。", "(E) True: the figure shows electrons from water reaching the electrode.")]},
      {id: "q111_17", tag: tag(111, 17, true), q: L("從上述文章可看出：", "From the text you can tell:"), 
        opts: [L("電池陽極添加硝化菌", "Nitrifying bacteria are added at the battery’s anode"), L("陽極可釋放電子", "The anode can release electrons"), L("電池陰極添加厭氧菌", "Anaerobic bacteria are added at the cathode"), L("陰極可吸收電子", "The cathode can absorb electrons"), L("陽極進行還原作用", "Reduction takes place at the anode")],
        ans: "ABCD", hint: L("放出電子是氧化，接收電子是還原。", "Releasing electrons is oxidation; gaining them is reduction."),
        sol: [L("(A)(C) 對：摘要直接寫明。", "(A)(C) True: stated in the abstract."), L("(B)(D) 對：陽極端送出電子、陰極端接收電子。", "(B)(D) True: electrons leave the anode and are taken up at the cathode."), L("(E) 錯：陽極進行的是氧化反應。", "(E) False: oxidation happens at the anode.")]},
      {id: "q111_18", tag: tag(111, 18, true), q: L("Sym是共生系統的簡稱，下列敘述哪些正確?", "“Sym” stands for a symbiotic system. Which statements are correct?"), 
        opts: [L("共生系統中會添加小球藻(Chlorella)和細菌共生", "Chlorella and bacteria are added to live together in the system"), L("小球藻在共生系統中會提供含氮養分", "Chlorella provides nitrogen nutrients in the system"), L("硝化菌在共生系統中提供含碳養分", "Nitrifying bacteria provide carbon nutrients"), L("添加細菌的共生系統，會促進產電效能", "A system with bacteria added generates more power"), L("此實驗設計的共生系統可以在野外持續運作超過4000小時", "This system can run continuously for over 4000 hours in the field")],
        ans: "AD", hint: L("分清楚「實驗室」和「野外」。", "Separate the laboratory from the field."),
        sol: [L("(A)(D) 對：加入共生菌後功率大幅提高。", "(A)(D) True: adding the bacteria raised power greatly."), L("(B)(C) 錯：藻類行光合作用提供有機碳；含氮廢物是硝化菌的原料。", "(B)(C) False: the alga supplies carbon; nitrogen waste feeds the nitrifiers."), L("(E) 錯：超過 4272 小時是一般條件的紀錄，野外實驗一週內就下降。", "(E) False: the 4272 hours was not in the field, where output fell within a week.")]},
      {id: "q111_19", tag: tag(111, 19, true), q: L("有關添加到共生系統中微生物的敘述，哪些正確?", "Which statements about the microbes added to the system are correct?"), 
        opts: [L("硝化菌可以將含氮廢物進行氧化作用", "Nitrifying bacteria can oxidise nitrogen waste"), L("厭氧菌會吸收電子將硝酸鹽還原", "Anaerobic bacteria take up electrons to reduce nitrate"), L("硫酸鹽吸收電子後可還原成硫化氫", "Sulfate can gain electrons and be reduced to hydrogen sulfide"), L("在此共生系統中具有物質循環的特性", "The system shows the cycling of materials"), L("在此共生系統中維持能量守恆", "Energy is conserved within the system")],
        ans: "ABCD", hint: L("這個盒子有沒有和外界交換能量？", "Does this box exchange energy with the outside?"),
        sol: [L("(A)(B)(C) 對：摘要寫的反應。", "(A)(B)(C) True: these are the reactions in the abstract."), L("(D) 對：藻類與細菌互相利用對方的產物。", "(D) True: alga and bacteria use each other’s products."), L("(E) 錯：系統不斷吸收光能、輸出電能，系統內的能量不是固定不變。", "(E) False: the system takes in light and puts out electricity, so energy inside it is not a closed total.")]},
      {id: "q111_20", tag: tag(111, 20, true), q: L("為了延長BPV在自然界接受太陽持續照射仍可進行發電，學姊在實驗共生系統中加入另一種微生物，有關此微生物的敘述，哪些正確?", "To keep a BPV working in nature under constant sunlight, the students added another microbe. Which statements about it are correct?"), 
        opts: [L("可以耐高溫", "It tolerates high temperature"), L("適合在鹼性環境中生存", "It suits alkaline surroundings"), L("原本生存的環境在溫泉附近", "It originally lived near hot springs"), L("可進行光合作用", "It can photosynthesise"), L("可進行固氮作用", "It can fix nitrogen")],
        ans: "ACD", hint: L("看摘要最後一句：hot spring algae、high-temperature、strong acid。", "Read the last sentence: hot spring algae, high temperature, strong acid."),
        sol: [L("(A)(C) 對：它是高溫溫泉的藻。", "(A)(C) True: it is a hot-spring alga."), L("(B) 錯：它生活在強酸環境。", "(B) False: it lives in strong acid."), L("(D) 對：藻類行光合作用。", "(D) True: algae photosynthesise."), L("(E) 錯：真核藻類不能固氮，文章也沒提。", "(E) False: eukaryotic algae cannot fix nitrogen.")]},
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
  window.HSB17Exam = {data: DATA, render};
  render();
})();
