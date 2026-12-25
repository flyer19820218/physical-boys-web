// 生1 科學探究：實驗判讀｜臺中一中科學班歷屆試題 16 題（原題、原選項；113 學年度無官方答案）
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
  const img = (file, zh, en) => `<img src="assets/hs_bio_33/${file}" alt="${tr(zh, en)}">`;
  const fig = (body, cap) => `<figure class="exam-fig">${body}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const table = rows => '<div class="cmp-wrap"><table class="cmp">' + rows.map((r, i) =>
    '<tr>' + r.map(c => i ? (String(c).startsWith('~') ? `<td class="out">${c.slice(1)}</td>` : `<td>${c}</td>`) : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';

  function bars(list, max, title) {
    const w = 800 / list.length, py = v => 250 - v / max * 200;
    let s = `<svg viewBox="0 0 900 340" role="img" aria-label="${title}"><text x="450" y="30">${title}</text><line x1="70" y1="250" x2="880" y2="250" stroke="#a3b8b0" stroke-width="3"/>`;
    list.forEach((b, i) => {
      const x = 75 + i * w;
      s += `<rect x="${x + w * 0.18}" y="${py(b[1])}" width="${w * 0.64}" height="${250 - py(b[1])}" fill="#33cc99"/><text x="${x + w / 2}" y="${py(b[1]) - 10}">${b[1].toFixed(2)}%</text>` +
        b[0].split('|').map((p, j) => `<text x="${x + w / 2}" y="${282 + j * 28}">${p}</text>`).join('');
    });
    return s + '</svg>';
  }
  const fig4 = () => fig(bars([[tr('無菌水', 'Sterile|water'), 52.54], [tr('未處理|綠豆水', 'Bean|water'), 10.97], [tr('加入|螯合劑', '+ chelator'), 16.58], [tr('煮沸', 'Boiled'), 60.55], [tr('加入|活性碳', '+ char-|coal'), 64.10]], 80, tr('黴菌覆蓋率', 'Mould coverage')),
    tr('圖四：不同方式處理的綠豆發芽水之黴菌覆蓋率比較圖（一）', 'Fig. 4: mould coverage with bean sprout water treated in different ways (1)'));
  const fig3 = () => fig(bars([[tr('無菌水', 'Sterile'), 77.69], [tr('未處理', 'Bean|water'), 26.86], ['CO3kD', 35.88], ['CO10kD', 29.19], ['CO30kD', 30.42], ['CO50kD', 35.55], ['CO100kD', 40.83]], 90, tr('覆蓋率', 'Coverage')),
    tr('圖三：不同分子量範圍的綠豆發芽水之黴菌覆蓋率比較圖（CO 表示 cut off）', 'Fig. 3: coverage for bean sprout water in different molecular-mass ranges (CO = cut-off)'));

  function tables15() {
    const rep = tr('重複', 'Run'), avg = tr('平均', 'Mean'), sw = tr('無菌水', 'Sterile water'), seeds = [rep, sw, tr('綠豆水', 'Mung bean'), tr('黃豆水', 'Soybean'), tr('小麥水', 'Wheat')];
    return `<p><b>${tr('表十一：30℃ 時浸泡較短時間的綠豆發芽水之黴菌覆蓋率', 'Table 11: short soaks at 30℃')}</b></p>` + table([
      [rep, sw, '3hr', '6hr', '9hr', '12hr', '18hr', '24hr'],
      ['1', '~60.83%', '~56.81%', '~32.44%', '~22.74%', '30.85%', '~9.88%', '26.67%'],
      ['2', '77.79%', '77.28%', '57.32%', '67.25%', '24.58%', '22.13%', '31.85%'],
      ['3', '88.26%', '86.49%', '90.21%', '68.03%', '~60.58%', '37.15%', '44.02%'],
      [avg, '83.03%', '81.88%', '73.76%', '67.64%', '27.71%', '29.64%', '34.18%']]) +
      `<p><b>${tr('表十二：4℃ 泡 3 天時不同種子發芽水', 'Table 12: 3 days at 4℃, different seeds')}</b></p>` + table([seeds,
        ['1', '91.56%', '37.12%', '55.22%', '86.17%'], ['2', '90.32%', '35.50%', '72.20%', '68.78%'], ['3', '90.32%', '32.36%', '53.49%', '90.27%'], [avg, '90.73%', '34.99%', '60.30%', '81.74%']]) +
      `<p><b>${tr('表十三：4℃ 泡 7 天時不同種子發芽水', 'Table 13: 7 days at 4℃, different seeds')}</b></p>` + table([seeds,
        ['1', '76.15%', '45.76%', '26.41%', '27.99%'], ['2', '65.55%', '43.47%', '33.85%', '47.38%'], ['3', '69.42%', '56.27%', '~70.14%', '51.89%'], [avg, '70.37%', '48.50%', '30.13%', '42.42%']]) +
      `<p class="exq-hint">${tr('劃線的數值就是原卷上打斜線的格子。', 'Struck-through values are the cells crossed out on the paper.')}</p>`;
  }

  /* 整組共用的圖，放在該分頁第一題之前 */
  const GROUP = {
    tab1: () => '',
    tab4: () => fig(img('q112_12_plant.jpg', '菸草的電擊葉與系統葉', 'Shocked leaf and systemic leaf of a tobacco plant') +
      table([[tr('組別', 'Group'), tr('處理方法', 'Treatment')],
        [tr('7伏特實驗組(E7V)', 'E7V'), tr('以7伏特電擊10分鐘，電擊後3小時收樣。', '7 V for 10 min; sampled 3 h later.')],
        [tr('10伏特實驗組(E10V)', 'E10V'), tr('以10伏特電擊10分鐘，電擊後3小時收樣。', '10 V for 10 min; sampled 3 h later.')],
        [tr('對照組(C)', 'Control (C)'), tr('以銅線刺入菸草葉柄10分鐘，插線後3小時收樣。', 'Copper wire in the petiole for 10 min; sampled 3 h later.')],
        [tr('健康組(H)', 'Healthy (H)'), tr('不處理，與其餘組別同時收樣。', 'Untreated; sampled with the others.')]]) +
      img('q112_12_pr1.jpg', '電擊葉與系統葉的 PR1 基因表現量', 'PR1 expression in shocked and systemic leaves'), tr('題組 12～13 的附圖（左：電擊葉；右：系統葉）', 'Figures for Q12–13 (left: shocked leaf; right: systemic leaf)'))
  };
  const nacl = () => fig(img('q115_12_nacl.jpg', '圖一：不同濃度氯化鈉壓力對水熊蟲的影響', 'Fig. 1: effect of NaCl on tardigrades'),
    tr('圖一：(a) 四種氯化鈉濃度的半數隱生時間 BCT50；(b) 實驗 20 分鐘後的隱生百分率，推算半數隱生濃度 BCC50（括弧為 95% 信賴區間）；(c) 實驗 1 天後的正常活動率；(d) 實驗結束 7 天後的存活率。(a) 以 One Way ANOVA 分析，p &lt; 0.05 (*)、p &lt; 0.01 (**)。',
      'Fig. 1: (a) half cryptobiosis time BCT50 at four NaCl levels; (b) percentage in cryptobiosis after 20 min, giving BCC50 (95% CI in brackets); (c) normal activity after 1 day; (d) survival 7 days after. (a) one-way ANOVA, * p &lt; 0.05, ** p &lt; 0.01. Axis labels in the figure are in Chinese: 濃度 = concentration.'));
  const cu = () => fig(img('q115_12_cu.jpg', '圖二：不同濃度銅離子壓力對水熊蟲的影響', 'Fig. 2: effect of copper ions on tardigrades'),
    tr('圖二：(a) BCT50；(b) 實驗 20 分鐘後推算的 BCC50；(c) 實驗 1 天後推估的半數效應濃度 EC50；(d) 實驗結束 7 天後的存活率（原卷說明此處寫「氯化鈉」，依圖的橫軸是銅離子）。',
      'Fig. 2: (a) BCT50; (b) BCC50 after 20 min; (c) EC50 from activity after 1 day; (d) survival 7 days after (the paper’s caption says NaCl here, but the axis shows copper).'));
  GROUP.tab1 = () => `<p class="exq-hint">${tr('第 12～14 題共用圖一、圖二。', 'Q12–14 share Figures 1 and 2.')}</p>` + nacl() + cu();

  const DATA = {
    tab1: [
      {id: '115-01', tag: tag(115, 1), ans: 'C',
        q: L('科學家想測試白藜蘆醇對 HuH7 細胞的生長影響，因此需要調整出適當的細胞和藥物濃度。實驗材料如下：(1) HuH7 細胞養在 DMEM 培養基之中，並將其養成 5×10⁶ 個/ml 的濃度。(2) 白藜蘆醇（溶於 DMEM）的濃度為 10 μM。科學家希望在 500 μl 的 DMEM 中，具有 5 萬顆 HuH7 細胞，白藜蘆醇濃度為 1 μM。請問要如何利用實驗材料調配？（依序為細胞液、藥物、DMEM）',
          'To test resveratrol on HuH7 cells: cells are kept in DMEM at 5×10⁶ cells/ml and resveratrol (in DMEM) is 10 μM. The aim is 500 μl containing 50,000 cells and 1 μM resveratrol. Which mixture works? (cells, drug, DMEM)'),
        opts: [same('10 μl ＋ 50 μl ＋ 500 μl'), same('1 μl ＋ 50 μl ＋ 449 μl'), same('10 μl ＋ 50 μl ＋ 440 μl'), same('10 μl ＋ 1 μl ＋ 489 μl')],
        hint: L('先分開算：細胞要吸幾 μl？藥物要吸幾 μl？', 'Work out the cell volume and the drug volume separately.'),
        sol: [L('細胞液每 μl 有 5000 個，5 萬個需要 10 μl。', 'The stock has 5000 cells per μl, so 50,000 cells need 10 μl.'),
          L('10 μM × V ＝ 1 μM × 500 μl，V ＝ 50 μl。', '10 μM × V = 1 μM × 500 μl, so V = 50 μl.'),
          L('DMEM 補到 500 μl：500 − 10 − 50 ＝ 440 μl，選 (C)。', 'Top up with DMEM: 500 − 10 − 50 = 440 μl, so (C).')]},
      {id: '115-12', tag: tag(115, 12, 1), ans: 'DE',
        q: L('請判斷實驗結果中各個名詞的意義，下列敘述哪些正確？', 'Which statements about the terms in the results are correct?'),
        opts: [L('BCT50 的定義應為「使 50% 實驗總隻數的水熊蟲進入隱生狀態所需毒物濃度」', 'BCT50 is the concentration needed for 50% of the tardigrades to enter cryptobiosis'),
          L('R² 是相關係數，數值越接近 1，代表兩個變量呈現高度正相關', 'R² is the correlation coefficient; near 1 means a strong positive correlation'),
          L('要判斷 BCT50 時，可以觀察半數隱生時間 50 分鐘時的物質濃度', 'To find BCT50, look for the concentration at a half-time of 50 minutes'),
          L('要判斷 BCC50 時，可以觀察 50% 水熊蟲呈現隱生狀態時的物質濃度', 'To find BCC50, look for the concentration at which 50% are in cryptobiosis'),
          L('要判斷 EC50 時，可以觀察 50% 水熊蟲正常活動時的物質濃度', 'To find EC50, look for the concentration at which 50% still move normally')],
        hint: L('T 是 time，C 是 concentration。', 'T stands for time, C for concentration.'),
        sol: [L('(A)(C) 錯：BCT50 是「一半進入隱生所需的時間」，不是濃度，也和 50 分鐘無關。', '(A)(C) wrong: BCT50 is a time, not a concentration, and has nothing to do with 50 minutes.'),
          L('(B) 錯：R² 表示曲線和數據的貼合程度；下降的曲線也能有接近 1 的 R²。', '(B) wrong: R² measures fit; a falling curve can also have R² near 1.'),
          L('(D) 對：BCC50 是半數隱生濃度。(E) 對：本題的 EC50 是正常活動剩一半時的濃度。', '(D) right: BCC50 is the half cryptobiosis concentration. (E) right: here EC50 is where normal activity is halved.')]},
      {id: '115-13', tag: tag(115, 13, 1), ans: 'ABE',
        q: L('下列關於不同濃度氯化鈉壓力對水熊蟲的影響之描述，哪些正確？', 'Which descriptions of the effect of NaCl on tardigrades are correct?'),
        opts: [L('水熊蟲半數隱生時間隨氯化鈉濃度增加，極顯著下降', 'Half cryptobiosis time falls highly significantly as NaCl rises'),
          L('氯化鈉濃度增加，水熊蟲會越快進入隱生狀態', 'The more NaCl, the sooner tardigrades enter cryptobiosis'),
          L('0.64% 氯化鈉溶液可使所有水熊蟲進入隱生狀態', '0.64% NaCl puts all tardigrades into cryptobiosis'),
          L('水熊蟲在氯化鈉溶液的 EC50 是 100%', 'The EC50 in NaCl is 100%'),
          L('浸泡過 0.15% 氯化鈉環境後，一天之後 100% 水熊蟲可正常活動、七天之後有超過 80% 存活率', 'After 0.15% NaCl, 100% move normally after one day and over 80% survive seven days')],
        hint: L('BCC50 的 50 代表什麼？圖一 (c) 全部都在哪一條線上？', 'What does the 50 in BCC50 mean? Where do all points in Fig. 1(c) sit?'),
        sol: [L('(A)(B) 對：圖一 (a) 的時間由 100 分鐘降到 20 分鐘，標示 **。', '(A)(B) right: in Fig. 1(a) the time drops from 100 to 20 minutes, marked **.'),
          L('(C) 錯：0.64% 是讓「一半」進入隱生的濃度。', '(C) wrong: 0.64% is what puts half into cryptobiosis.'),
          L('(D) 錯：圖一 (c) 各濃度都 100% 正常活動，沒有降到一半，求不出 EC50；而且 EC50 是濃度，不是百分之百這種比例。', '(D) wrong: activity stays 100% at every level, so no EC50 can be found, and EC50 is a concentration.'),
          L('(E) 對：(c) 為 100%，(d) 超過 80%。', '(E) right: (c) shows 100% and (d) more than 80%.')]},
      {id: '115-14', tag: tag(115, 14, 1), ans: 'ABCD',
        q: L('比較水熊蟲在氯化鈉和銅離子的生存狀況，下列哪些正確？', 'Comparing tardigrades under NaCl and copper ions, which are correct?'),
        opts: [L('若比較實驗用的最低濃度，作者使用的銅離子濃度比氯化鈉濃度低 1500 倍', 'Comparing the lowest doses used, copper is 1500 times lower than NaCl'),
          L('0.15% 氯化鈉的 BCT50 比 1 ppm 銅離子的 BCT50 高', 'BCT50 at 0.15% NaCl is higher than at 1 ppm copper'),
          L('氯化鈉的 BCC50 比銅離子的 BCC50 高', 'BCC50 of NaCl is higher than that of copper'),
          L('銅離子比起氯化鈉，會對水熊蟲的正常活動百分率造成更不良的影響', 'Copper harms normal activity more than NaCl does'),
          L('經過 4 ppm 銅離子處理之後，一天之內水熊蟲會全部死亡', 'After 4 ppm copper, all tardigrades die within one day')],
        hint: L('先換成同一個單位：1% ＝ 10000 ppm。', 'Use one unit: 1% = 10,000 ppm.'),
        sol: [L('(A) 對：0.15% ＝ 1500 ppm，是 1 ppm 的 1500 倍。', '(A) right: 0.15% = 1500 ppm, 1500 times 1 ppm.'),
          L('(B) 對：約 100 分鐘大於約 70 分鐘。(C) 對：0.64% ＝ 6400 ppm，遠大於 1.98 ppm。', '(B) right: about 100 min against 70. (C) right: 0.64% = 6400 ppm, far above 1.98 ppm.'),
          L('(D) 對：氯化鈉各濃度活動率都是 100%，銅離子隨濃度下降。', '(D) right: activity stays 100% in NaCl but falls with copper.'),
          L('(E) 錯：1 天後量的是「正常活動率」，4 ppm 仍不是 0，而且不活動不等於死亡；存活率是 7 天後才量。', '(E) wrong: day 1 measures activity, not death, and it is not yet zero; survival was measured on day 7.')]}
    ],
    tab2: [
      {id: '111-11', tag: tag(111, 11), ans: 'D',
        q: L('請問把土司麵包放在電鍋中蒸 30 分鐘的目的為何？', 'Why was the toast steamed for 30 minutes?'),
        opts: [L('協助麵包發酵', 'To help the bread ferment'), L('將麵包水分烤乾', 'To dry out the bread'), L('提高麵包溫度，協助反應進行', 'To warm it so the reaction goes'), L('滅菌，避免其他細菌汙染', 'To sterilise it and avoid contamination'), L('增加吐司含水量，以利黴菌生長', 'To add water so mould grows')],
        hint: L('實驗要觀察的是「點上去的那種黴菌」。', 'The study follows only the mould that was added.'),
        sol: [L('高溫蒸氣殺死吐司原有的微生物，之後長出來的才能確定是接種的黑麴黴，選 (D)。', 'Steam kills microbes already on the toast, so later growth is the inoculated mould: (D).')]},
      {id: '111-12', tag: tag(111, 12, 1), ans: 'ABCD', figure: fig4,
        q: L('從右圖可以得知：', 'What can be learned from the chart?'),
        opts: [L('加入無菌水在此實驗中的意義是對照組', 'Sterile water serves as the control'), L('未經處理的綠豆水可以抑制黴菌生長', 'Untreated bean water inhibits mould'), L('以螯合劑處理過的綠豆水也能抑制黴菌生長', 'Chelator-treated bean water still inhibits mould'), L('煮沸的綠豆水抑制黴菌生長的效果不佳', 'Boiled bean water inhibits poorly'), L('覆蓋率越高表示抑制黴菌生長的效果越好', 'Higher coverage means better inhibition')],
        hint: L('每一組都和無菌水的 52.54% 比。', 'Compare every group with 52.54% for sterile water.'),
        sol: [L('(A) 對。(B) 對：10.97% 遠低於 52.54%。(C) 對：16.58% 仍遠低於對照組。', '(A) right. (B) right: 10.97% is far below 52.54%. (C) right: 16.58% is still far below the control.'),
          L('(D) 對：煮沸後 60.55%，沒有比無菌水少。(E) 錯：覆蓋率越高，表示黴菌長得越多、抑制越差。', '(D) right: boiled gives 60.55%, no lower than water. (E) wrong: higher coverage means weaker inhibition.')]},
      {id: '111-13', tag: tag(111, 13), ans: 'D',
        stem: L('承圖四。', 'Use Figure 4.'),
        q: L('由右圖結果推論，綠豆水抑制黴菌生長的物質的成分可能是：', 'From the results, what is the inhibiting substance likely to be?'),
        opts: [same('H⁺'), L('核酸類', 'Nucleic acid'), same('Ca²⁺'), L('蛋白質', 'Protein'), L('活性碳', 'Activated charcoal')],
        hint: L('哪一種處理讓抑菌效果消失？', 'Which treatments destroy the effect?'),
        sol: [L('加螯合劑去掉二價陽離子後仍有效，所以不像是 Ca²⁺。', 'It still works after chelation, so it is unlikely to be Ca²⁺.'),
          L('煮沸就失效，符合蛋白質遇高溫變性的特性，選 (D)。活性碳是用來吸附的處理，不是綠豆水的成分。', 'Boiling destroys it, as heat denatures proteins: (D). Charcoal is a treatment, not an ingredient.')]},
      {id: '111-14', tag: tag(111, 14, 1), ans: 'BCD', figure: fig3,
        stem: L('為了瞭解哪個範圍分子量的分子是主要抑制黴菌生長的成分進行實驗。實驗方法：(1) 把綠豆發芽水加入蛋白質濃縮管中，其濃縮的 cut off 分別為分子量 3、10、30、50 以及 100 kD。(2) 離心過濾使分子量小於 cut off 的物質通過半透膜。', 'To find the molecular-mass range of the inhibitor: (1) bean sprout water went into protein concentrator tubes with cut-offs of 3, 10, 30, 50 and 100 kD; (2) on spinning, molecules lighter than the cut-off passed the membrane.'),
        q: L('由右圖推斷，下列哪些 cut off 的綠豆水可以抑制黴菌的生長？', 'From the chart, which cut-off samples inhibit mould?'),
        opts: [same('CO1kD'), same('CO3kD'), same('CO10kD'), same('CO30kD'), same('CO200kD')],
        hint: L('沒有做過的條件，能下結論嗎？', 'Can you conclude anything about a condition never tested?'),
        sol: [L('CO3、CO10、CO30 的覆蓋率 35.88%、29.19%、30.42%，都遠低於無菌水 77.69%。', 'CO3, CO10 and CO30 give 35.88%, 29.19% and 30.42%, far below 77.69% for water.'),
          L('CO1kD 與 CO200kD 沒有做實驗，不能推論，選 (B)(C)(D)。', 'CO1kD and CO200kD were not tested, so choose (B)(C)(D).')]},
      {id: '111-15', tag: tag(111, 15, 1), ans: 'AC', figure: () => fig(tables15()),
        q: L('上表為一系列的實驗數據，有關上列數據的敘述，哪些正確？', 'Which statements about these data are correct?'),
        opts: [L('框框裡面畫斜線的表示實驗數據為極端值，不予採用', 'Crossed-out cells are outliers that were not used'),
          L('4℃、泡 7 天的綠豆水抑制黴菌生長的效果較泡 3 天者為佳', 'At 4℃, 7-day bean water inhibits better than 3-day'),
          L('30℃ 的水溫只要浸泡超過 12 小時，就可以對黴菌生長有明顯的抑制', 'At 30℃, soaking beyond 12 hours clearly inhibits mould'),
          L('4℃ 時泡 7 天，綠豆水抑制黴菌生長的效果較黃豆水、小麥水為佳', 'At 4℃ for 7 days, mung bean beats soybean and wheat'),
          L('抑制黴菌生長的成分普遍存在於各種種子中', 'The inhibitor is common to all kinds of seeds')],
        hint: L('不同表的數據，先和同一張表的無菌水比。', 'Compare each table with its own sterile water.'),
        sol: [L('(A) 對：平均值沒有把斜線格算進去。', '(A) right: the means leave out the crossed cells.'),
          L('(B) 錯：3 天是 34.99%／90.73%，約為對照的 0.39；7 天是 48.50%／70.37%，約 0.69，3 天較好。', '(B) wrong: relative to water, 3 days is 0.39 and 7 days 0.69, so 3 days is better.'),
          L('(C) 對：12、18、24 小時的覆蓋率約 28～34%，遠低於 83.03%。', '(C) right: 12, 18 and 24 h give about 28–34%, far below 83.03%.'),
          L('(D) 錯：7 天時覆蓋率綠豆 48.50% 最高（黃豆 30.13%、小麥 42.42%）。(E) 錯：只測了三種種子，不能推到所有種子。', '(D) wrong: at 7 days mung bean has the most mould. (E) wrong: three seeds cannot stand for all.')]}
    ],
    tab3: [
      {id: '111-01', tag: tag(111, 1, 1), ans: 'BCE',
        figure: () => fig(img('q111_01_temp.jpg', '溫度與蘋果的乙烯生成量', 'Ethylene from apples against temperature') + img('q111_01_co2.jpg', '二氧化碳濃度與蘋果的乙烯生成量', 'Ethylene against CO₂') + img('q111_01_o2.jpg', '氧氣濃度與蘋果的乙烯生成量', 'Ethylene against O₂'), tr('橫軸依序為溫度、二氧化碳濃度、氧氣濃度。', 'Horizontal axes: temperature, CO₂, O₂ (labels in Chinese).')),
        q: L('研究人員想瞭解影響貯藏蘋果的乙烯生成量的因素，於是測量溫度、氧氣濃度與二氧化碳濃度與乙烯生成量的數據如下圖，有關蘋果的乙烯生成量之影響因素之敘述，何者正確？', 'Researchers measured how temperature, oxygen and CO₂ affect ethylene from stored apples. Which statements are correct?'),
        opts: [L('乙烯生成量與溫度成正相關', 'Ethylene rises with temperature throughout'), L('氧氣濃度達 4% 左右，乙烯生成量大幅增加', 'Around 4% O₂, ethylene rises sharply'), L('二氧化碳濃度增加會降低乙烯生成量', 'More CO₂ lowers ethylene'), L('最佳的蘋果貯藏條件為低溫、高氧濃度、低二氧化碳濃度', 'Best storage: cold, high O₂, low CO₂'), L('若將蘋果的果皮塗抹均勻的蠟質，應可以降低蘋果的乙烯生成量', 'Coating apples evenly with wax should lower ethylene')],
        hint: L('要讓蘋果慢熟，就要讓乙烯越少越好。蠟會擋住什麼？', 'Slow ripening needs little ethylene. What does wax block?'),
        sol: [L('(A) 錯：30℃ 以後下降。(B) 對。(C) 對。', '(A) wrong: it drops after 30℃. (B) right. (C) right.'),
          L('(D) 錯：應為低溫、低氧、高二氧化碳。', '(D) wrong: it should be cold, low O₂ and high CO₂.'),
          L('(E) 對：蠟阻擋氣體進出，蘋果內部氧氣變少，乙烯生成量下降。', '(E) right: wax limits gas exchange, lowering internal O₂ and so ethylene.')]},
      {id: '111-02', tag: tag(111, 2, 1), ans: 'ABE',
        figure: () => fig(img('q111_02_ab.jpg', '附圖甲、乙：外加壓力下的長度、直徑與乙烯生成量', 'Figures 甲 and 乙: length, width and ethylene under pressure') + img('q111_02_c.jpg', '附圖丙：外加乙烯十小時後的長度與直徑', 'Figure 丙: length and width after 10 h of added ethylene'), tr('甲：長度與直徑變化；乙：乙烯生成量（曲線右側數字為外加壓力 kPa）；丙：外加乙烯（白：對照組，斜線：實驗組）。', '甲: elongation and radial expansion; 乙: ethylene (numbers = pressure in kPa); 丙: added ethylene (white = control, hatched = treated).')),
        q: L('科學家以玉米幼苗的根（Roots）與莖（Shoots）為材料，將其置於不同外加壓力的環境，測量其根莖的長度、直徑變化（附圖甲）及乙烯生成量（附圖乙）；若給予植物外加固定濃度的乙烯 10 個小時，觀察根莖的變化如附圖丙。有關本實驗結果之敘述，何者正確？', 'Maize roots and shoots were put under different external pressures, measuring length and width (甲) and ethylene output (乙). Separately, ethylene was added for 10 hours (丙). Which statements are correct?'),
        opts: [L('外加壓力會抑制根莖長度的生長', 'Pressure inhibits elongation of roots and shoots'), L('外加壓力會促進根莖直徑加粗', 'Pressure promotes thickening'), L('外加壓力會抑制玉米合成乙烯', 'Pressure inhibits ethylene synthesis'), L('乙烯會促進根的生長', 'Ethylene promotes root growth'), L('可推論當外加壓力給予玉米時，玉米根莖的長度與直徑變化受到乙烯的調節', 'It can be inferred that ethylene mediates the changes caused by pressure')],
        hint: L('先看甲，再看乙，最後用丙把兩者接起來。', 'Read 甲, then 乙, then use 丙 to link them.'),
        sol: [L('(A)(B) 對：壓力越大，伸長量越小、直徑增加越多。', '(A)(B) right: more pressure, less elongation and more thickening.'),
          L('(C) 錯：乙圖壓力越大乙烯越多。(D) 錯：丙圖加乙烯後根的伸長量變小。', '(C) wrong: ethylene rises with pressure. (D) wrong: added ethylene shortens root elongation.'),
          L('(E) 對：壓力使乙烯增加，單加乙烯也出現同樣的變化。', '(E) right: pressure raises ethylene, and ethylene alone produces the same changes.')]}
    ],
    tab4: [
      {id: '112-12', tag: tag(112, 12, 1), ans: 'AB',
        q: L('以此實驗結果中，若探討的操縱變因為「刺入銅線」，何者是最佳的實驗組與對照組？', 'If the independent variable is “inserting copper wire”, which groups make the best experimental and control pair?'),
        opts: [same('H'), same('C'), same('E7V'), same('E10V'), L('無', 'None')],
        hint: L('找出只差「有沒有插銅線」的兩組。', 'Find the two groups that differ only in the wire.'),
        sol: [L('C 插銅線但不通電，H 完全不處理，兩組只差銅線。', 'C has wire without current; H is untouched: only the wire differs.'),
          L('這時 C 是實驗組、H 是對照組，選 (A)(B)。同一個「C 組」在研究電擊時則是對照組。', 'Here C is the experimental group and H the control: (A)(B). In the shock study, C is the control.')]},
      {id: '112-13', tag: tag(112, 13, 1), ans: 'AE',
        q: L('有關本實驗的過程與發現，以下敘述哪些正確？', 'Which statements about the procedure and findings are correct?'),
        opts: [L('被電擊的葉子，其水楊酸標誌基因表現量增加', 'The shocked leaf expresses more of the salicylic acid marker gene'), L('電擊特定葉子後，不影響同一株植物的其他葉子', 'Shocking one leaf does not affect other leaves'), L('7 伏特與 10 伏特的電擊刺激，其效果是一樣的', 'The 7 V and 10 V shocks have the same effect'), L('操作方式為電擊 3 小時後，相隔 10 分鐘後取樣檢驗', 'Shock for 3 hours, then sample 10 minutes later'), L('電擊的部位是葉子中的葉柄，而不是葉片', 'The shock is applied to the petiole, not the blade')],
        hint: L('看示意圖的電極位置，再看兩張長條圖的 *。', 'Check where the electrodes are, then the * marks.'),
        sol: [L('(A) 對。(B) 錯：系統葉的 E10V 與 C 有顯著差異。', '(A) right. (B) wrong: in the systemic leaf E10V differs significantly from C.'),
          L('(C) 錯：電擊葉的 E7V 與 E10V 有顯著差異。(D) 錯：電擊 10 分鐘，3 小時後收樣。', '(C) wrong: E7V and E10V differ significantly. (D) wrong: 10 minutes of shock, sampled 3 hours later.'),
          L('(E) 對：電極接在葉柄上。', '(E) right: the electrodes are on the petiole.')]}
    ],
    tab5: [
      {id: '113-17', tag: tag(113, 17), ans: 'C', own: true,
        stem: L('閱讀五：影響族群群聚數量的因素（見本分頁文章）。', 'Reading 5: what affects flock size (see the article above).'),
        q: L('多數群聚的數量約為 110 隻，其最主要原因為何？', 'Why do most flocks hold about 110 birds?'),
        opts: [L('監視上空老鷹攻擊時間最短', 'Time watching for hawks is shortest'), L('打鬥時間最短', 'Fighting time is shortest'), L('覓食時間最長', 'Feeding time is longest'), L('群聚數量成常態分佈', 'Flock sizes follow a normal distribution')],
        hint: L('監視最短和打鬥最短，各出現在多大的群？', 'At what flock sizes would watching or fighting be shortest?'),
        sol: [L('群越大監視越少、打鬥越多，所以 (A) 出現在最大的群、(B) 出現在最小的群。', 'Watching falls and fighting rises with size, so (A) fits the largest flocks and (B) the smallest.'),
          L('約 110 隻時兩種代價加起來最少，覓食時間最長，選 (C)。(D) 只是描述分布，不是原因。', 'Around 110 the two costs together are least, so feeding is longest: (C). (D) describes, it does not explain.')]},
      {id: '113-18', tag: tag(113, 18), ans: 'B', own: true,
        q: L('限制族群難以超過 200 隻的最主要原因為何？', 'What mainly keeps flocks from exceeding 200?'),
        opts: [L('覓食時間太短', 'Feeding time is too short'), L('打鬥時間太長', 'Fighting takes too long'), L('監視上空老鷹攻擊時間太長', 'Watching for hawks takes too long'), L('覓食時間太長', 'Feeding time is too long')],
        hint: L('問的是「原因」：是什麼隨著鳥變多而增加？', 'It asks for the cause: what grows as birds are added?'),
        sol: [L('文章指出群越大，個體間競爭越激烈，打鬥時間隨之增加。', 'The passage says competition intensifies with size, so fighting time grows.'),
          L('覓食時間變短是打鬥變多造成的結果，因此主要原因選 (B)。', 'Shorter feeding is the result of more fighting, so the cause is (B).')]},
      {id: '112-01', tag: tag(112, 1), ans: 'D',
        figure: () => fig(img('q112_01_fig.jpg', '三種干擾頻率下各物種族群大小隨時間的變化', 'Population sizes over time at three disturbance frequencies') + img('q112_01_opts.jpg', '選項 (A) 到 (D) 的四張關係圖', 'Graphs for options A–D'), tr('上：三種干擾頻率（↑ 表示干擾，T1 表示特定時間）。下：四個選項的圖，橫軸是干擾發生頻率，縱軸是物種數。', 'Top: three disturbance frequencies (arrows = disturbances, T1 = a set time). Bottom: option graphs, frequency (x) against species number (y).')),
        q: L('群集的物種結構會因為自然或人為的「干擾」而發生變化，下圖為三種干擾發生頻率對群集物種結構的影響。根據此圖提供的資訊，干擾的發生頻率和群集的物種數目最可能呈現下列何種關係？', 'Natural or human disturbance changes a community. The figure shows three disturbance frequencies. Which relation between frequency and species number is most likely?'),
        opts: [L('圖 (A)：物種數隨頻率直線上升', 'Graph A: a straight rise'), L('圖 (B)：物種數隨頻率直線下降', 'Graph B: a straight fall'), L('圖 (C)：先降後升（中間最少）', 'Graph C: lowest in the middle'), L('圖 (D)：先升後降（中間最多）', 'Graph D: highest in the middle')],
        hint: L('數一數三張圖各出現幾種顏色。', 'Count the colours present in each panel.'),
        sol: [L('干擾很頻繁時只有 3 種（黃、橘、紅）；中等頻率時 5 種都出現過。', 'With frequent disturbance only three species appear; at intermediate frequency all five do.'),
          L('很少干擾時，到 T1 主要剩藍、綠兩種。兩端少、中間多，選 (D)。', 'With rare disturbance mainly blue and green remain at T1. Low at both ends, high in the middle: (D).')]}
    ]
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
  window.HSB33Exam = {data: DATA, render};
  render();
})();
