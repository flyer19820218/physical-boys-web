// 生1 科學探究：實驗判讀：每分頁 3 題原創隨堂練習（共 15 題）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));
  const n = a => [a, a];

  addStatic('hs_bio_33', {
    '#tab1': [
      q('20 μM 藥物原液要配成 200 μl、2 μM，需取原液多少？', 'How much 20 μM stock makes 200 μl at 2 μM?',
        ...n(['10 μl', '20 μl', '40 μl', '50 μl']), 1, '用 C₁V₁＝C₂V₂。', 'Use C₁V₁ = C₂V₂.',
        '20 × V ＝ 2 × 200，V ＝ 20 μl。', '20 × V = 2 × 200, so V = 20 μl.'),
      q('細胞液為 2×10⁶ 個/ml，要取 1×10⁴ 個細胞需吸多少？', 'Stock has 2×10⁶ cells/ml. Volume holding 1×10⁴ cells?',
        ...n(['2 μl', '5 μl', '20 μl', '50 μl']), 1, '先換成每 μl 幾個。', 'Find cells per μl.',
        '每 μl 有 2000 個，1×10⁴ ÷ 2000 ＝ 5 μl。', '2000 per μl, so 10⁴ ÷ 2000 = 5 μl.'),
      q('甲藥的 EC50 是 2 ppm，乙藥是 8 ppm，可推論什麼？', 'Drug A has EC50 2 ppm, drug B 8 ppm. What follows?',
        ['甲藥較低濃度就見效', '乙藥較低濃度就見效', '兩藥的效果一樣強', '甲藥一定毒死全部'], ['A acts at lower doses', 'B acts at lower doses', 'Both are equally strong', 'A surely kills them all'],
        0, 'EC50 越小代表什麼？', 'What does a small EC50 mean?',
        '達到一半效應所需濃度越低，藥效越強。', 'A lower half-effect concentration means a stronger drug.')
    ],
    '#tab2': [
      q('研究光照對發芽率的影響，下列何者是操縱變因？', 'Studying light and germination, which is the independent variable?',
        ['有沒有照光', '種子的品種', '澆水的多寡', '發芽的百分率'], ['Light or darkness', 'The type of seeds', 'Amount of watering', 'Germination rate'],
        0, '哪一項是故意改變的？', 'Which one is changed on purpose?',
        '照光與否是故意改變的條件。', 'Light is what the experimenter changes.'),
      q('實驗中設置「只加無菌水」的組別，主要目的是什麼？', 'Why include a group given only sterile water?',
        ['增加黴菌的數量', '提供比較的基準', '讓吐司保持濕潤', '減少重複的次數'], ['To grow more mould', 'To give a baseline', 'To keep toast moist', 'To cut down on repeats'],
        1, '沒有它還能說「比較少」嗎？', 'Without it, can you say “less”?',
        '對照組是判斷有沒有效果的基準。', 'The control is the baseline for judging an effect.'),
      q('甲組覆蓋率 30%（對照 90%），乙組 40%（對照 50%），何者抑菌較強？', 'A: 30% (control 90%). B: 40% (control 50%). Which inhibits more?',
        ['甲組較強', '乙組較強', '兩組相同', '無法比較'], ['Group A is stronger', 'Group B is stronger', 'Both are the same', 'Cannot be compared'],
        0, '各自除以自己的對照組。', 'Divide each by its own control.',
        '甲剩 1/3，乙剩 4/5，甲組較強。', 'A keeps 1/3 and B keeps 4/5, so A is stronger.')
    ],
    '#tab3': [
      q('要讓採收後的香蕉慢一點熟，下列哪種做法最合理？', 'Which best slows the ripening of picked bananas?',
        ['和熟蘋果放一起', '放在溫暖的地方', '除去袋內的乙烯', '通入更多的氧氣'], ['Store near ripe apples', 'Keep them somewhere warm', 'Remove ethylene from bag', 'Pump in more oxygen gas'],
        2, '什麼氣體催熟？', 'Which gas ripens fruit?',
        '乙烯促進成熟，除去它可延緩。', 'Ethylene ripens fruit, so removing it delays ripening.'),
      q('乙烯和多數植物激素相比，最特別的地方是什麼？', 'What sets ethylene apart from most plant hormones?',
        ['它只在根部作用', '它是氣體型激素', '它是一種蛋白質', '它需要光才產生'], ['It acts only in roots', 'It is a gas in the air', 'It is a kind of protein', 'It needs light to form'],
        1, '想想為什麼會影響旁邊的水果。', 'Why does it affect nearby fruit?',
        '乙烯是氣體，可經由空氣影響鄰近果實。', 'As a gas it reaches neighbouring fruit through the air.'),
      q('A 處理後激素增加且葉子掉落，要確認激素是原因，下一步做什麼？', 'Treatment A raises a hormone and leaves fall. How test the hormone as cause?',
        ['不做 A，只施加該激素', '把 A 處理的時間加倍', '換另一種植物做 A', '只記錄掉落的葉片數'], ['Apply only the hormone', 'Double the time of A', 'Do A on another plant', 'Just count fallen leaves'],
        0, '要把 A 和激素拆開。', 'Separate A from the hormone.',
        '單獨給激素也落葉，才支持它是原因。', 'If the hormone alone drops leaves, it supports causation.')
    ],
    '#tab4': [
      q('要知道「肥料」對株高的影響，兩組最好差在哪裡？', 'To test fertiliser on height, how should two groups differ?',
        ['只有施肥與否不同', '施肥和日照都不同', '施肥和品種都不同', '完全沒有任何不同'], ['Only the fertiliser', 'Fertiliser and light', 'Fertiliser and variety', 'Nothing whatsoever'],
        0, '最佳對照只差幾項？', 'How many differences?',
        '只差施肥，高度差異才能歸因於它。', 'Only then can height differences be credited to fertiliser.'),
      q('打針實驗中，對照組「打生理食鹽水」是為了排除什麼？', 'Why inject the control group with saline?',
        ['藥物本身的作用', '打針動作的影響', '動物體重的差異', '實驗室的溫度差'], ['The action of the drug', 'The effect of injecting', 'The animals’ body mass', 'The room temperature'],
        1, '就像插銅線但不通電。', 'Like inserting wire with no current.',
        '兩組都打針，差別就只剩藥物。', 'Both are injected, so only the drug differs.'),
      q('兩長條高度不同，但圖上沒有標示顯著差異，應如何描述？', 'Two bars differ but carry no significance mark. What to say?',
        ['證實高的一組較強', '目前不能說有差異', '兩組數值完全相同', '實驗一定做錯了'], ['The taller one is stronger', 'No difference is shown yet', 'Their values are identical', 'The experiment is faulty'],
        1, '* 代表什麼？', 'What does * stand for?',
        '沒有通過檢定，就不能宣稱兩組有差。', 'Without passing the test, no difference can be claimed.')
    ],
    '#tab5': [
      q('某鳥群中每隻鳥抬頭警戒的時間變短，最可能的原因是什麼？', 'Each bird in a flock spends less time looking up. Why most likely?',
        ['群內的鳥變多了', '掠食者突然變多', '食物完全吃光了', '群內的鳥變少了'], ['The flock got larger', 'Predators increased', 'Their food ran out', 'The flock got smaller'],
        0, '很多雙眼睛一起看。', 'Many eyes watch together.',
        '鳥多時警戒可以分攤。', 'In a bigger flock the watching is shared.'),
      q('一片森林每年都發生大火，最容易占優勢的是哪類植物？', 'A forest burns every year. Which plants most likely dominate?',
        ['生長快速的草本', '生長緩慢的大樹', '耐陰的林下植物', '百年才開花的樹'], ['Fast-growing herbs', 'Slow-growing trees', 'Shade-loving plants', 'Rare-blooming trees'],
        0, '一年內能完成什麼？', 'What can finish within a year?',
        '干擾太頻繁，只有快速生長者來得及。', 'With frequent fire only fast growers keep up.'),
      q('依中度干擾的觀念，下列何處物種數可能最多？', 'By the intermediate disturbance idea, where are species richest?',
        ['每週翻耕的田地', '偶有倒木的森林', '天天踩踏的小徑', '剛鋪好的水泥地'], ['A field ploughed weekly', 'A forest with treefall', 'A path walked on daily', 'Freshly laid concrete'],
        1, '頻率不高也不低。', 'Neither too often nor never.',
        '偶爾倒木開出空隙，先驅種與耐陰種可並存。', 'Occasional gaps let pioneers and shade species coexist.')
    ]
  });
})();
