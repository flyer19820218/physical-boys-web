// 神經與生理｜臺中一中科學班歷屆試題 14 題（原題、原選項；113 學年度無官方答案）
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
  const img = (file, zh, en) => `<img src="assets/hs_bio_24/${file}" alt="${tr(zh, en)}">`;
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
      {id: "q115_15", tag: tag(115, 15, true), q: L("象鼻魚的耳鰾與內耳相連，因此耳鰾與聽覺有關，請問下列關於魚類聽覺的描述，哪些正確?", "The swim bladders of the elephantnose fish connect with the inner ear, so they relate to hearing. Which statements about fish hearing are correct?"), 
        opts: [L("聽覺受器應該可以感受疏密波的變化", "Hearing receptors should sense changes in compression waves"), L("若聽覺參與反射，則過程中不一定會有感覺神經元的參與", "If hearing takes part in a reflex, sensory neurons need not be involved"), L("聽覺傳導的中樞神經應該是大腦", "The central nervous system for hearing should be the cerebrum"), L("大腦可藉由運動神經元將訊號傳到肌肉", "The cerebrum can send signals to muscles through motor neurons"), L("聽到聲音決定逃跑時，中樞神經應該包括脊髓，因此是一種反射行為", "On deciding to flee after hearing a sound, the centre includes the spinal cord, so it is a reflex")],
        ans: "ACD", hint: L("「決定」逃跑是誰在做決定？", "Who “decides” to flee?"),
        sol: [L("(A) 對：聲音是疏密波。", "(A) True: sound is a compression wave."), L("(B) 錯：反射弧一定從受器經感覺神經元傳入。", "(B) False: every reflex arc starts with a sensory neuron."), L("(C)(D) 對：聽覺在大腦形成，大腦經運動神經元指揮肌肉。", "(C)(D) True: hearing is perceived in the cerebrum, which commands muscles through motor neurons."), L("(E) 錯：經過大腦思考決定的是有意識行為，不是反射。", "(E) False: a decision by the cerebrum is voluntary, not a reflex.")]},
      {id: "q115_16", tag: tag(115, 16, true), q: L("耳鰾其實是一種泳鰾，有的硬骨魚的泳鰾演化出呼吸的功能。下列關於魚類呼吸的描述，哪些正確?", "A swim bladder is sometimes used for breathing in bony fish. Which statements about fish respiration are correct?"), figure: () => fig(tr("<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>流向</th><th>位置</th><th>①</th><th>②</th><th>③</th><th>④</th><th>⑤</th></tr><tr><td>同向</td><td>水流 →</td><td>100</td><td>90</td><td>80</td><td>65</td><td>55</td></tr><tr><td>同向</td><td>血流 →</td><td>0</td><td>20</td><td>30</td><td>40</td><td>50</td></tr><tr><td>反向</td><td>水流 →</td><td>100</td><td>70</td><td>50</td><td>30</td><td>10</td></tr><tr><td>反向</td><td>血流 ←</td><td>90</td><td>60</td><td>40</td><td>20</td><td>0</td></tr></table></div>", "<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>Flow</th><th>Position</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>Same</td><td>water →</td><td>100</td><td>90</td><td>80</td><td>65</td><td>55</td></tr><tr><td>Same</td><td>blood →</td><td>0</td><td>20</td><td>30</td><td>40</td><td>50</td></tr><tr><td>Opposite</td><td>water →</td><td>100</td><td>70</td><td>50</td><td>30</td><td>10</td></tr><tr><td>Opposite</td><td>blood ←</td><td>90</td><td>60</td><td>40</td><td>20</td><td>0</td></tr></table></div>")), 
        opts: [L("魚類的呼吸構造是魚鰓", "The respiratory organ of fish is the gill"), L("魚鰓上遍布鰓絲，因此具有很大的氣體交換表面積", "Gills are covered in filaments, giving a large surface for gas exchange"), L("陸地的氧氣濃度遠大於水域，因此魚類在水面上不會窒息", "Air holds far more oxygen than water, so fish do not suffocate out of water"), L("鰓內具有密布的微血管，可快速交換氣體", "Gills have dense capillaries for fast gas exchange"), L("下圖是水流與微血管血流方向，數字代表氧氣分壓(代表濃度)，由圖中可看出水流與血流同向的氧氣交換效率，會比反向還要高", "The figure shows water and blood flow with O<sub>2</sub> partial pressures; same-direction flow exchanges O<sub>2</sub> more efficiently than opposite flow")],
        ans: "ABD", hint: L("比較兩種流法，血液最後各拿到多少？", "Compare how much the blood finally gets in each case."),
        sol: [L("(A)(B)(D) 對。", "(A)(B)(D) are correct."), L("(C) 錯：離水後鰓絲黏在一起，交換面積大減，會窒息。", "(C) False: out of water the filaments stick together and the fish suffocates."), L("(E) 錯：同向流血液最高到 50，反向流可到 90。", "(E) False: blood reaches only 50 with same-direction flow but 90 with opposite flow.")]},
      {id: "q115_17", tag: tag(115, 17, true), q: L("根據象鼻魚的聽覺研究，請選出下列哪些是正確的描述?", "From the study of elephantnose fish hearing, which descriptions are correct?"), 
        opts: [L("此圖在描述隨著音壓閾值的變化，聽覺頻率會如何改變", "The figure describes how audible frequency changes as the threshold changes"), L("假設100分貝以下算是聽得到的最低值，則正常象鼻魚的聽力頻率範圍包含100~4000Hz", "Taking levels below 100 dB as audible, a normal fish hears 100–4000 Hz"), L("無論耳鰾是否有氣，狀象鼻魚都是在500 Hz時聽力最佳", "With or without gas in the sacs, the fish hears best at 500 Hz"), L("只要單邊耳鰾有氣，狀象鼻魚就可以有正常聽力", "As long as one side has gas, the fish hears normally"), L("兩側耳鰾的氣都抽除時，狀象鼻魚會失去聽覺", "With gas removed from both sides, the fish loses its hearing")],
        ans: "CD", hint: L("誰是自變因（橫軸）？最低點在哪裡？", "Which is the independent variable? Where is the lowest point?"),
        sol: [L("(A) 錯：是「閾值隨頻率改變」，說反了。", "(A) False: it shows threshold changing with frequency, not the reverse."), L("(B) 錯：高頻端的閾值超過 100 dB。", "(B) False: at the high-frequency end the threshold exceeds 100 dB."), L("(C) 對：三條曲線最低點都在 500 Hz。", "(C) True: all three curves dip lowest at 500 Hz."), L("(D) 對：單邊抽氣的曲線和正常幾乎重合。(E) 錯：只是閾值升高。", "(D) True: one-side removal nearly overlaps normal. (E) False: thresholds rise but hearing remains.")]},
    ],
    tab2: [
      {id: "q112_14", tag: tag(112, 14, true), q: L("下列有關不同神經構造或功能的敘述，哪些正確？", "Which statements about nerve structure or function are correct?"), 
        opts: [L("神經纖維傳導速度：A型＞B型＞C型", "Conduction speed of fibres: type A > type B > type C"), L("神經纖維直徑：無脊椎動物＞脊椎動物", "Fibre diameter: invertebrates > vertebrates"), L("無脊椎動物的神經無髓鞘，脊椎動物的神經有髓鞘", "Invertebrate nerves lack myelin and vertebrate nerves all have it"), L("痛覺的神經傳導速度大於觸覺", "Pain signals travel faster than touch signals"), L("體溫越高，神經傳導速度越快", "The higher the body temperature, the faster nerves conduct")],
        ans: "AB", hint: L("找反例：表裡有沒有脊椎動物的無髓鞘神經？", "Look for a counterexample: any vertebrate fibre without myelin?"),
        sol: [L("(A)(B) 對：青蛙和貓都是 A＞B＞C；烏賊、螯蝦的直徑遠大於青蛙、貓。", "(A)(B) True: A > B > C in frog and cat; squid and crayfish fibres are far thicker."), L("(C) 錯：脊椎動物的 C 型纖維沒有髓鞘。", "(C) False: vertebrate C fibres lack myelin."), L("(D) 錯：痛覺走 Aδ、C，比觸覺的 Aβ 慢。", "(D) False: pain uses Aδ and C, slower than Aβ touch."), L("(E) 錯：表中各列的直徑、髓鞘也不同，不能單看體溫下結論。", "(E) False: rows also differ in diameter and myelin, so temperature alone cannot be judged.")]},
      {id: "q112_15", tag: tag(112, 15, true), q: L("根據表1提供的資訊，可推論何種神經組織的傳導速度最快？", "Using Table 1, which of the four nerve tissues below conducts fastest?"), figure: () => fig(tr("<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>神經組織</th><th>直徑(μm)</th><th>許旺細胞（構成髓鞘的細胞）</th></tr><tr><td>甲</td><td>18</td><td>有</td></tr><tr><td>乙</td><td>7</td><td>有</td></tr><tr><td>丙</td><td>19</td><td>無</td></tr><tr><td>丁</td><td>12</td><td>無</td></tr></table></div>", "<div class=\"cmp-wrap\"><table class=\"cmp\"><tr><th>Tissue</th><th>Diameter (μm)</th><th>Schwann cells (form myelin)</th></tr><tr><td>甲</td><td>18</td><td>yes</td></tr><tr><td>乙</td><td>7</td><td>yes</td></tr><tr><td>丙</td><td>19</td><td>no</td></tr><tr><td>丁</td><td>12</td><td>no</td></tr></table></div>")), 
        opts: [L("甲", "甲 (Jia)"), L("乙", "乙 (Yi)"), L("丙", "丙 (Bing)"), L("丁", "丁 (Ding)")],
        ans: "A", hint: L("有髓鞘的裡面，再比直徑。", "Among myelinated ones, compare diameter."),
        sol: [L("甲（18 μm、有髓鞘）和乙（7 μm、有髓鞘）：甲較粗。", "甲 (18 μm, myelinated) is thicker than 乙 (7 μm, myelinated)."), L("丙雖然 19 μm 但沒有髓鞘，速度遠不如有髓鞘的甲 → 選 (A)。", "丙 is 19 μm but unmyelinated, far slower than myelinated 甲 → (A).")]},
    ],
    tab3: [
      {id: "q114_11", tag: tag(114, 11, true), q: L("下列關於大腦與小腦的敘述，下列哪些正確？", "Which statements about the cerebrum and cerebellum are correct?"), 
        opts: [L("大腦區分左、右半球", "The cerebrum has left and right hemispheres"), L("大腦左、右半球功能相同", "The two hemispheres have identical functions"), L("小腦作用僅為運動與平衡", "The cerebellum only serves movement and balance"), L("大腦的質量比小腦大", "The cerebrum has more mass than the cerebellum"), L("大腦的細胞比小腦多", "The cerebrum has more cells than the cerebellum")],
        ans: "AD", hint: L("體積大不等於細胞多。", "Bigger does not mean more cells."),
        sol: [L("(A)(D) 對。", "(A)(D) are correct."), L("(B) 錯：左右半球有分工。(C) 錯：小腦也參與認知。", "(B) False: they specialise. (C) False: the cerebellum also serves cognition."), L("(E) 錯：神經元大部分在小腦。", "(E) False: most neurons are in the cerebellum.")]},
      {id: "q114_12", tag: tag(114, 12, true), q: L("功能性磁共振造影儀（fMRI）的分析、檢測結果，大腦、小腦的反應如何？", "What do the fMRI results show about the cerebrum and cerebellum?"), 
        opts: [L("字音判斷大腦有反應", "The cerebrum responds in sound judgement"), L("詞彙理解小腦有反應", "The cerebellum responds in word understanding"), L("語句理解小腦有反應", "The cerebellum responds in sentence understanding"), L("大腦與小腦在意識上有協同作用", "Cerebrum and cerebellum cooperate in conscious tasks"), L("大腦負責意識判斷，小腦負責平衡的功能", "The cerebrum handles judgement and the cerebellum only balance")],
        ans: "ABCD", hint: L("三種作業都同時掃到兩者。", "All three tasks scanned both."),
        sol: [L("(A)(B)(C)(D) 對：兩者在三種語言作業都有血液動力改變。", "(A)–(D) True: both show blood-flow changes in all three language tasks."), L("(E) 錯：正是文章要推翻的舊觀念。", "(E) False: the very old view the text overturns.")]},
      {id: "q114_13", tag: tag(114, 13, true), q: L("關於人與鼠的神經學相關研究，下列哪些正確？", "Which statements about the human–rat neural studies are correct?"), 
        opts: [L("目前利用誘導多能性幹細胞技術，已經能在體外培養一個具完整功能的人腦", "iPSC technology can already grow a fully functional human brain outside the body"), L("人類細胞培育的迷你腦可以和大鼠的腦融合而有功能", "A mini-brain grown from human cells can merge with a rat brain and function"), L("人類細胞培育的迷你腦和大鼠的腦融合後，可以藉由性狀轉換獲得大鼠的基因", "After merging, the mini-brain gains the rat’s genes through transformation"), L("實驗證明人類的迷你腦和大鼠的腦融合後，具有意識功能", "Experiments proved the merged mini-brain has consciousness"), L("iPS相比胚胎幹細胞，面臨的倫理道德爭議較小", "iPS cells raise fewer ethical disputes than embryonic stem cells")],
        ans: "BE", hint: L("「類器官」不是完整的腦；「會不會有意識」是問句。", "An organoid is not a whole brain, and consciousness is only asked as a question."),
        sol: [L("(B)(E) 對。", "(B)(E) are correct."), L("(A) 錯：只是腦皮質類器官。(C) 錯：沒有基因交換的敘述。(D) 錯：文章只提出疑問。", "(A) only a cortical organoid; (C) no gene transfer is described; (D) the text only raises the question.")]},
      {id: "q114_14", tag: tag(114, 14, true), q: L("下列關於腦的相關敘述，下列哪些正確？", "Which statements about the brain are correct?"), 
        opts: [L("「棲位再造」說明了人類利用工具後，大腦的意識範圍有所延伸", "“Niche construction” shows that after using tools the brain’s represented range extends"), L("所謂高山仰止簡單的解釋，就像一個人站上了桌子，視線所及的事物和站在地面時就不同", "“Looking up to a mountain” is like standing on a table: what you see differs from the ground"), L("靈長類使用工具後，大腦的反應區域會改變", "After primates use tools, the responding brain area changes"), L("現代人的祖先智人與尼安德塔人利用小腦的方式：大同小異", "Homo sapiens and Neanderthals used the cerebellum in much the same way"), L("人類左、右腦的演化，右腦維持空間的運算、左腦對於時間序列的判斷能力增強", "In human left–right brain evolution, the right keeps spatial work and the left sharpens time sequence")],
        ans: "ABCE", hint: L("哪一項和文章相反？", "Which one contradicts the text?"),
        sol: [L("(A)(C)(E) 對：原文直接描述。", "(A)(C)(E) True: stated in the text."), L("(B) 對：用比喻說明「站得不同，看到的範圍不同」（文章沒有原句，屬延伸推論）。", "(B) True: a metaphor for a changed range of view (not stated in the text; an extension)."), L("(D) 錯：文章說尼安德塔人缺少小腦配合。", "(D) False: the text says Neanderthals lacked cerebellar cooperation.")]},
    ],
    tab4: [
      {id: "q112_06", tag: tag(112, 6, true), q: L("本文所描述之生理特性，可套用於哪些畜產動物？", "To which farm animals does the physiology in the text apply?"), 
        opts: [L("乳牛", "Dairy cow"), L("山豬", "Wild boar"), L("綿羊", "Sheep"), L("鴨", "Duck"), L("梅花鹿", "Sika deer")],
        ans: "ACE", hint: L("誰會反芻？", "Who chews the cud?"),
        sol: [L("牛、羊、鹿是反芻動物 → (A)(C)(E)。", "Cattle, sheep and deer are ruminants → (A)(C)(E)."), L("豬是單胃動物；鴨是鳥類，不反芻。", "Pigs have one stomach; ducks are birds and do not ruminate.")]},
      {id: "q112_07", tag: tag(112, 7, true), q: L("以下哪些飼餵方式，較可能增加反芻動物的產乳量？", "Which feeding practices are more likely to raise a ruminant’s milk yield?"), 
        opts: [L("因為澱粉比纖維素容易分解，糧料以富含澱粉的穀物為主", "Since starch breaks down more easily than cellulose, feed mainly starchy grain"), L("穀精料與草料以適當比例混和飼餵", "Mix concentrate and roughage in a suitable ratio"), L("利用抗生素與其他藥物，消滅消化道中的細菌與原蟲", "Use antibiotics and drugs to wipe out bacteria and protozoa in the gut"), L("控制瘤胃的pH值維持在弱酸性", "Keep rumen pH weakly acidic"), L("避免或抑制反芻動物的反芻行為", "Avoid or suppress rumination")],
        ans: "BD", hint: L("要照顧誰？什麼環境牠們喜歡？", "Whom must you look after, and what do they like?"),
        sol: [L("(B)(D) 對：比例適當、pH 6.0～6.8。", "(B)(D) True: a proper ratio and pH 6.0–6.8."), L("(A) 錯：澱粉太多會產酸，pH 下降。", "(A) False: too much starch makes acid and drops pH."), L("(C)(E) 錯：微生物和反芻都是消化的關鍵。", "(C)(E) False: microbes and rumination are both essential.")]},
      {id: "q112_08", tag: tag(112, 8, true), q: L("有關調節反芻動物瘤胃的酸鹼值變化與相關生理效應，以下敘述哪些正確？", "Which statements about pH regulation in the rumen and its effects are correct?"), 
        opts: [L("唾液雖是接近酸鹼值中性的液體，但仍參與瘤胃酸鹼值的調節", "Saliva, though near neutral, still takes part in regulating rumen pH"), L("若食入澱粉含量較高的穀料，會使瘤胃的酸鹼值(pH值)增加", "Eating much starchy grain raises rumen pH"), L("瘤胃的酸鹼值越低，越有助於蛋白質的分解", "The lower the rumen pH, the better protein breaks down"), L("瘤胃內維持弱酸性，適合多種細菌與原蟲生存", "A weakly acidic rumen suits many bacteria and protozoa"), L("瘤胃與人體的胃類似，透過強酸殺死微生物", "Like the human stomach, the rumen kills microbes with strong acid")],
        ans: "AD", hint: L("穀料多 → 酸多 → pH 往哪邊走？", "More grain → more acid → pH goes which way?"),
        sol: [L("(A)(D) 對：唾液提供緩衝；弱酸性適合微生物。", "(A)(D) True: saliva buffers, and weak acidity suits microbes."), L("(B) 錯：pH 會下降。(C) 錯：越酸不代表越好。", "(B) False: pH falls. (C) False: more acid is not better."), L("(E) 錯：瘤胃是養微生物的地方。", "(E) False: the rumen is where microbes are raised.")]},
    ],
    tab5: [
      {id: "q113_24", tag: tag(113, 24, true), q: L("依據上述文章推論，浸泡於泳池中尿意較為頻繁，其可能原因為何？", "From the text, why might one need to urinate more often while soaking in a pool?"), 
        opts: [L("池水滲入身體，體液滲透壓下降，所以生理機制傾向多排尿，以回升滲透壓", "Pool water seeps into the body, lowering osmotic pressure, so more urine is passed to restore it"), L("排汗量較少，故尿意較頻繁", "Less sweating, so urination is more frequent"), L("浸泡於池水中，水壓使身體血壓上升，故生理機制傾向多排尿，以降低血壓", "Water pressure raises blood pressure, so more urine is passed to lower it"), L("池水滲入身體，體液滲透壓上升，所以生理機制傾向多排尿，以降低滲透壓", "Pool water seeps in, raising osmotic pressure, so more urine is passed to lower it"), L("浸泡於池水中，水壓使身體滲透壓下降，故生理機制傾向多排尿，以升高滲透壓", "Water pressure lowers osmotic pressure, so more urine is passed to raise it")],
        ans: "BC", hint: L("皮膚會讓池水大量滲進來嗎？水壓改變的是什麼？", "Does pool water soak through skin? What does water pressure change?"),
        sol: [L("(B) 對：泡在水裡排汗少，多的水由尿排出。", "(B) True: with little sweating, extra water leaves as urine."), L("(C) 對：水壓擠壓使血液回流、血壓上升，腎臟多排尿。", "(C) True: water pressure pushes blood inward, raising pressure, and the kidney passes more urine."), L("(A)(D) 錯：皮膚防水。(E) 錯：水壓不會改變體液濃度。", "(A)(D) False: skin is waterproof. (E) False: pressure does not change concentration.")], own: true},
      {id: "q113_25", tag: tag(113, 25, true), q: L("下列哪些正常的生理機制或形態構造有利排出滲透壓較高的尿？", "Which normal mechanism or structure helps excrete urine of higher osmotic pressure?"), 
        opts: [L("絲球體壓出蛋白質濃度更高的濾液", "The glomerulus filters fluid with more protein"), L("離開絲球體的小動脈(出球小動脈)舒張，管徑變大", "The arteriole leaving the glomerulus dilates"), L("集尿管回收更多的鹽類", "The collecting duct reabsorbs more salt"), L("腎小管減少葡萄糖的吸收", "The tubules reabsorb less glucose"), L("某動物其腎臟之髓質/皮質的比例較高（和比例較低的動物相比，可排出滲透壓更高的尿）", "An animal whose kidney has a higher medulla-to-cortex ratio")],
        ans: "E", hint: L("文章最後：什麼越長，尿越濃？它位在哪一層？", "What grows longer to concentrate urine, and in which layer?"),
        sol: [L("(E) 對：髓質厚 → 集尿管長 → 尿更濃。", "(E) True: thicker medulla → longer ducts → more concentrated urine."), L("(A) 錯：正常濾液不含蛋白質。(B) 錯：出球小動脈舒張會降低過濾壓。", "(A) filtrate normally lacks protein; (B) dilating it lowers filtration pressure."), L("(C) 錯：回收鹽會讓尿變淡。(D) 錯：正常應完全回收葡萄糖。", "(C) reclaiming salt dilutes urine; (D) glucose is normally all reabsorbed.")], own: true},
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
  window.HSB24Exam = {data: DATA, render};
  render();
})();
