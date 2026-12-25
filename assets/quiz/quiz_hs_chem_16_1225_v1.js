// 化7 反應速率與催化：每分頁 3 題原創隨堂練習（共 15 題）。
(() => {
  'use strict';
  const {P, Q, addStatic} = window.LessonQuiz;
  const q = (zh, en, oz, oe, key, hz, he, sz, se) =>
    Q(P(zh, en), oz.map((z, i) => P(z, oe[i])), key, P(sz, se), P(hz, he));
  const n = a => [a, a];

  addStatic('hs_chem_16', {
    '#tab1': [
      q('2H₂O₂ → 2H₂O ＋ O₂ 中，H₂O₂ 的消耗速率是 0.040 M/s，O₂ 的生成速率為何？', 'In 2H₂O₂ → 2H₂O + O₂, H₂O₂ is used at 0.040 M/s. How fast does O₂ form?',
        ...n(['0.020 M/s', '0.040 M/s', '0.080 M/s', '0.010 M/s']), 0, '看係數比 2：1。', 'Use the 2 : 1 ratio.',
        '每消耗 2 份 H₂O₂ 生成 1 份 O₂，所以是一半。', 'Two H₂O₂ give one O₂, so half as fast.'),
      q('N₂ ＋ 3H₂ → 2NH₃ 中，H₂ 的消耗速率是 0.30 M/s，NH₃ 的生成速率為何？', 'In N₂ + 3H₂ → 2NH₃, H₂ is used at 0.30 M/s. How fast does NH₃ form?',
        ...n(['0.20 M/s', '0.30 M/s', '0.45 M/s', '0.10 M/s']), 0, '先除以 H₂ 的係數。', 'Divide by the H₂ coefficient first.',
        '反應速率 0.30÷3＝0.10，NH₃ 是它的 2 倍。', 'Reaction rate 0.30 ÷ 3 = 0.10; NH₃ forms twice as fast.'),
      q('濃度–時間圖上，某一瞬間的反應速率要怎麼求？', 'On a concentration–time graph, how is the rate at one instant found?',
        ['看那一點切線斜率的大小', '看起點到該點連線的斜率', '把該點濃度除以經過時間', '算曲線下方所圍出的面積'],
        ['Slope of the tangent line there', 'Slope from the start up to there', 'Concentration divided by the time', 'Area enclosed under the curve'],
        0, '瞬間的速率只看那一點附近。', 'An instant looks only near that point.',
        '瞬時速率是該點切線的斜率（取大小）。', 'It is the size of the tangent’s slope.')
    ],
    '#tab2': [
      q('正立方體的每一邊都等分成 3 份，總表面積是原來的幾倍？', 'Each edge of a cube is cut into 3 equal parts. How many times is the total area?',
        ...n(['3', '6', '9', '27']), 0, '套用 (a＋b＋c)/3。', 'Use (a + b + c)/3.',
        '(3＋3＋3)/3＝3 倍；27 是塊數。', '(3 + 3 + 3)/3 = 3; 27 is the number of pieces.'),
      q('下列哪一種碰撞才可能發生反應？', 'Which collision can lead to reaction?',
        ['能量達活化能且方位正確', '能量很大但方位任意皆可', '方位正確但能量不必考慮', '只要兩個粒子互相接觸到'],
        ['Enough energy and right orientation', 'Very high energy, any orientation', 'Right orientation, whatever the energy', 'Any contact between the particles'],
        0, '有效碰撞有兩個條件。', 'There are two conditions.',
        '能量與方位兩個條件要同時滿足。', 'Both energy and orientation are needed.'),
      q('邊長 2 cm 的正立方體，三邊分別等分成 2、3、4 份，總表面積為何？', 'A 2 cm cube has its edges cut into 2, 3 and 4 parts. Total surface area?',
        ...n(['48 cm²', '72 cm²', '96 cm²', '216 cm²']), 1, '原表面積是 24 cm²。', 'The original area is 24 cm².',
        '24×(2＋3＋4)/3＝72 cm²。', '24 × (2 + 3 + 4)/3 = 72 cm².')
    ],
    '#tab3': [
      q('r ＝ k[A]²[B]，若 [A] 加倍、[B] 減半，速率變為原來的幾倍？', 'r = k[A]²[B]. If [A] doubles and [B] halves, the rate changes by what factor?',
        ...n(['1', '2', '4', '8']), 1, '分別算 A、B 的影響再相乘。', 'Multiply the two effects.',
        '2²×(1/2)＝2。', '2² × 1/2 = 2.'),
      q('某反應中只把 X 的濃度加倍，速率完全不變，X 的反應級數是多少？', 'Doubling only [X] leaves the rate unchanged. What is the order in X?',
        ...n(['0', '1', '2', '−1']), 0, '2 的幾次方等於 1？', 'Two to what power is 1?',
        '2⁰＝1，所以對 X 是零級。', '2⁰ = 1, so zero order in X.'),
      q('總級數為 2 的反應，速率常數 k 的單位是什麼？', 'For an overall second-order reaction, what is the unit of k?',
        ...n(['M²·s⁻¹', 'M·s⁻¹', 'M⁻¹·s⁻¹', 'M⁻²·s⁻¹']), 2, 'r 的單位是 M/s。', 'Rate is in M/s.',
        'k＝r÷M²，得 M⁻¹·s⁻¹。', 'k = r ÷ M², giving M⁻¹·s⁻¹.')
    ],
    '#tab4': [
      q('碘鐘實驗中，少量硫代硫酸根的作用是什麼？', 'What does the small amount of thiosulfate do in the iodine clock?',
        ['將 I₃⁻ 立刻還原回 I⁻', '和澱粉結合，形成藍黑色的物質', '當催化劑使主反應明顯加快', '提供主反應需要的氧化能力'],
        ['Reduces new I₃⁻ back to I⁻ at once', 'Binds starch to make blue-black', 'Catalyses the main reaction strongly', 'Supplies the main reaction’s oxidant'],
        0, '它讓溶液暫時保持無色。', 'It keeps the mixture colourless for a while.',
        '它持續消耗 I₃⁻，用完後才變色。', 'It removes I₃⁻ until it runs out.'),
      q('硫代硫酸根用量與總體積不變，變色時間由 60 秒變成 20 秒，平均速率變為幾倍？', 'With the same thiosulfate and volume, the time drops from 60 s to 20 s. The average rate is multiplied by?',
        ...n(['3', '1/3', '1', '9']), 0, '產物量固定，時間越短越快。', 'Same product, less time.',
        '速率和時間成反比：60÷20＝3。', 'Rate is inversely proportional to time: 60 ÷ 20 = 3.'),
      q('混合液中 S₂O₃²⁻ 初濃度 4.0×10⁻⁴ M，40 秒變色，S₂O₈²⁻ 的消耗速率為何？', 'Initial [S₂O₃²⁻] is 4.0×10⁻⁴ M and the colour appears at 40 s. Rate of S₂O₈²⁻ use?',
        ...n(['2.5×10⁻⁶ M/s', '5.0×10⁻⁶ M/s', '1.0×10⁻⁵ M/s', '2.0×10⁻⁵ M/s']), 1, 'S₂O₈²⁻ 消耗量是它的一半。', 'Half as much S₂O₈²⁻ is used.',
        '(4.0×10⁻⁴÷2)÷40＝5.0×10⁻⁶ M/s。', '(4.0×10⁻⁴ ÷ 2) ÷ 40 = 5.0×10⁻⁶ M/s.')
    ],
    '#tab5': [
      q('在反應中加入催化劑，下列何者一定改變？', 'Which must change when a catalyst is added?',
        ['活化能', '反應熱', '平衡常數', '生成物總量'], ['Activation energy', 'Heat of reaction', 'Equilibrium constant', 'Total product yield'],
        0, '催化劑換的是路徑。', 'A catalyst changes the path.',
        '催化劑提供活化能較低的路徑，其他三項不變。', 'It offers a lower-barrier path; the others stay.'),
      q('升高溫度使反應變快，最主要的原因是什麼？', 'What is the main reason heating speeds up a reaction?',
        ['超過活化能的分子比例增加', '反應的活化能大幅度地下降', '生成物和反應物能量差變大', '分子數目變多使濃度提高了'],
        ['More molecules exceed the barrier', 'The activation energy falls sharply', 'The energy gap of the reaction grows', 'More molecules, so more crowded'],
        0, '想想能量分布曲線。', 'Think of the energy distribution.',
        '門檻不變，跨得過門檻的分子變多。', 'The barrier is the same; more molecules clear it.'),
      q('2H₂O₂ → 2H₂O ＋ O₂ 中，氧的氧化數如何變化？', 'How does the oxidation number of oxygen change in 2H₂O₂ → 2H₂O + O₂?',
        ['部分由−1變−2，部分變 0', '全部由−2變成 0，沒有例外', '全部由−1變成−2，沒有例外', '部分由−2變−1，部分不改變'],
        ['Some −1 to −2, some −1 to 0', 'All of it goes from −2 to 0', 'All of it goes from −1 to −2', 'Some −2 to −1, the rest unchanged'],
        0, '先確定 H₂O₂ 中氧是多少。', 'Start with oxygen in H₂O₂.',
        'H₂O₂ 中氧是−1，水中是−2，O₂ 中是 0。', 'It is −1 in H₂O₂, −2 in water, 0 in O₂.')
    ]
  });
})();
