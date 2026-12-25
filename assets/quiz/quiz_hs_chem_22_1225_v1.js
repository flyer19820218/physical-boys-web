/* 化11 氧化還原與電子守恆｜隨堂選擇題 */
(()=>{'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  addStatic('hs_chem_22',{
    '#tab1':[
      Q(P('下列哪一個反應是氧化還原反應？','Which of these is a redox reaction?'),
        [P('Zn + 2HCl → ZnCl₂ + H₂','Zn + 2HCl → ZnCl₂ + H₂'),P('KOH + HCl → KCl + H₂O','KOH + HCl → KCl + H₂O'),P('CaCO₃ → CaO + CO₂（加熱）','CaCO₃ → CaO + CO₂ (heat)'),P('CuO + 2HCl → CuCl₂ + H₂O','CuO + 2HCl → CuCl₂ + H₂O')],0,
        P('Zn 由 0 升到 +2、H 由 +1 降到 0；其他三個反應氧化數都沒變。','Zn goes 0 → +2 and H goes +1 → 0. No oxidation number changes in the others.'),
        P('找找看有沒有元素從化合物變成單質。','Look for an element that goes from a compound to the free element.')),
      Q(P('K₂Cr₂O₇ 中鉻的氧化數是多少？','What is the oxidation number of Cr in K₂Cr₂O₇?'),
        [P('+6','+6'),P('+3','+3'),P('+7','+7'),P('+12','+12')],0,
        P('2×(+1) + 2x + 7×(−2) = 0，所以 x = +6。','2×(+1) + 2x + 7×(−2) = 0, so x = +6.'),
        P('K 是 +1、O 是 −2，全部加起來為 0。','K is +1, O is −2, and the total is zero.')),
      Q(P('氫化鈉 NaH 中，氫的氧化數是多少？','What is the oxidation number of H in NaH?'),
        [P('−1','−1'),P('+1','+1'),P('0','0'),P('−2','−2')],0,
        P('金屬氫化物中，氫的吸引力比金屬大，電子歸氫，所以是 −1。','In a metal hydride H attracts electrons more than the metal, so it is −1.'),
        P('鈉一定是 +1。','Sodium is always +1.'))
    ],
    '#sub-metal':[
      Q(P('把銀片放進硫酸銅溶液，會看到什麼？','What happens when silver is put into copper sulfate solution?'),
        [P('沒有明顯變化','No visible change'),P('銀片析出紅銅','Red copper appears'),P('藍色逐漸變淡','The blue fades'),P('銀片冒出氫氣','Hydrogen bubbles')],0,
        P('銀比銅不活潑，沒辦法把電子交給銅離子。','Silver is less reactive than copper and cannot give it electrons.'),
        P('比一比銀和銅誰在活性序的前面。','Which comes first in the reactivity series, Ag or Cu?')),
      Q(P('反應 Mg + Cu²⁺ → Mg²⁺ + Cu 中，哪一個是氧化劑？','In Mg + Cu²⁺ → Mg²⁺ + Cu, which is the oxidising agent?'),
        [P('Cu²⁺','Cu²⁺'),P('Mg²⁺','Mg²⁺'),P('Mg','Mg'),P('Cu','Cu')],0,
        P('Cu²⁺ 得到電子、讓 Mg 被氧化，所以是氧化劑。','Cu²⁺ gains electrons and oxidises Mg.'),
        P('氧化劑是拿走電子的反應物。','The oxidiser is the reactant that takes electrons.'))
    ],
    '#sub-agent':[
      Q(P('下列哪一種含硫物質只能當還原劑？','Which sulfur species can act only as a reducing agent?'),
        [P('H₂S','H₂S'),P('SO₂','SO₂'),P('H₂SO₄','H₂SO₄'),P('HSO₃⁻','HSO₃⁻')],0,
        P('H₂S 的硫是最低的 −2，只能往上升。','S in H₂S is at its lowest, −2, so it can only rise.'),
        P('找硫的氧化數最低的。','Find the lowest oxidation number of S.')),
      Q(P('雙氧水讓紫色過錳酸鉀褪色時，雙氧水扮演什麼角色？','When H₂O₂ decolourises permanganate, what is its role?'),
        [P('還原劑，氧由 −1 升到 0','Reducer: O goes −1 to 0'),P('氧化劑，氧由 −1 降到 −2','Oxidiser: O goes −1 to −2'),P('催化劑，氧的氧化數不變','Catalyst: O stays at −1'),P('氧化劑，氧由 −1 升到 0','Oxidiser: O goes −1 to 0')],0,
        P('生成的 O₂ 中氧是 0，雙氧水失去電子，是還原劑。','Oxygen ends at 0 in O₂: H₂O₂ loses electrons and is the reducer.'),
        P('看產生的氣體是什麼。','What gas is given off?'))
    ],
    '#tab3':[
      Q(P('酸性溶液中 MnO₄⁻ 變成 Mn²⁺，半反應需要幾個電子？','How many electrons does MnO₄⁻ → Mn²⁺ need in acid?'),
        [P('5 個','5'),P('2 個','2'),P('3 個','3'),P('7 個','7')],0,
        P('Mn 由 +7 降到 +2，得到 5 個電子。','Mn falls from +7 to +2, gaining 5 electrons.'),
        P('算錳的氧化數前後差多少。','Compare the oxidation number of Mn before and after.')),
      Q(P('Cr₂O₇²⁻ + 14H⁺ + □e⁻ → 2Cr³⁺ + 7H₂O，□ 應填多少？','Cr₂O₇²⁻ + 14H⁺ + □e⁻ → 2Cr³⁺ + 7H₂O. What is □?'),
        [P('6','6'),P('3','3'),P('12','12'),P('14','14')],0,
        P('左邊電荷 −2 + 14 = +12，右邊 +6，要加 6 個電子。','Left charge is +12, right is +6, so add 6 electrons.'),
        P('讓兩邊的總電荷相等。','Make the total charge equal on both sides.')),
      Q(P('配平 Cu + NO₃⁻ + H⁺ → Cu²⁺ + NO + H₂O 後，H⁺ 的最簡係數是多少？','Balance Cu + NO₃⁻ + H⁺ → Cu²⁺ + NO + H₂O. What is the coefficient of H⁺?'),
        [P('8','8'),P('4','4'),P('2','2'),P('6','6')],0,
        P('3Cu + 2NO₃⁻ + 8H⁺ → 3Cu²⁺ + 2NO + 4H₂O。','3Cu + 2NO₃⁻ + 8H⁺ → 3Cu²⁺ + 2NO + 4H₂O.'),
        P('先讓銅失去的電子等於氮得到的電子。','First match electrons lost by Cu with those gained by N.'))
    ],
    '#tab4':[
      Q(P('1 mol 硝酸根還原成銨根，需要得到幾 mol 電子？','How many mol of electrons turn 1 mol of nitrate into ammonium?'),
        [P('8 mol','8 mol'),P('3 mol','3 mol'),P('5 mol','5 mol'),P('4 mol','4 mol')],0,
        P('氮由 +5 降到 −3，差 8。','N falls from +5 to −3, a change of 8.'),
        P('銨根中氮的氧化數是 −3。','N is −3 in ammonium.')),
      Q(P('0.3 mol 鋅和稀硝酸反應，若只生成 NO，可得幾 mol NO？','0.3 mol Zn reacts with dilute HNO₃ giving only NO. How much NO forms?'),
        [P('0.2 mol','0.2 mol'),P('0.3 mol','0.3 mol'),P('0.6 mol','0.6 mol'),P('0.1 mol','0.1 mol')],0,
        P('鋅給出 0.6 mol 電子，每個 NO 要 3 個，0.6 ÷ 3 = 0.2 mol。','Zn gives 0.6 mol e⁻; each NO takes 3, so 0.2 mol.'),
        P('用電子守恆，不必先配平整條式子。','Use electron conservation; no need to balance first.')),
      Q(P('反應 Cl₂ + 2NaOH → NaCl + NaClO + H₂O 中，Cl₂ 的角色是什麼？','In Cl₂ + 2NaOH → NaCl + NaClO + H₂O, what is the role of Cl₂?'),
        [P('同時是氧化劑和還原劑','Both oxidiser and reducer'),P('只有當氧化劑使用','Acts as the oxidiser only'),P('只有當還原劑使用','Acts as the reducer only'),P('沒有發生氧化或還原反應','Is neither oxidised nor reduced')],0,
        P('Cl 由 0 一半變 −1、一半變 +1，是自身氧化還原。','Cl goes from 0 to both −1 and +1: disproportionation.'),
        P('看兩種含氯產物的氧化數。','Check Cl in both products.'))
    ],
    '#sub-kmno4':[
      Q(P('用過錳酸鉀滴定草酸鈉，看到什麼就是滴定終點？','In a permanganate titration of oxalate, what marks the end point?'),
        [P('淡粉紅色出現且不退','A faint pink that stays'),P('紫色剛好完全消失掉','The purple just vanishes'),P('溶液整杯變成棕色','The solution turns brown'),P('氣泡剛好停止冒出','The bubbles just stop')],0,
        P('草酸根用完後，多出的一點過錳酸根讓溶液保持淡粉紅色。','Once oxalate is used up, a trace of extra permanganate stays pink.'),
        P('滴進去的過錳酸鉀是紫色的。','The titrant itself is purple.')),
      Q(P('滴定用掉 0.020 M 過錳酸鉀 20.0 mL，原有草酸根多少 mol？','20.0 mL of 0.020 M KMnO₄ is used. How many mol of oxalate were there?'),
        [P('1.0×10⁻³','1.0×10⁻³'),P('4.0×10⁻⁴','4.0×10⁻⁴'),P('1.6×10⁻⁴','1.6×10⁻⁴'),P('2.0×10⁻³','2.0×10⁻³')],0,
        P('n(MnO₄⁻) = 4.0×10⁻⁴ mol，再乘 5/2 得 1.0×10⁻³ mol。','n(MnO₄⁻) = 4.0×10⁻⁴ mol; times 5/2 gives 1.0×10⁻³ mol.'),
        P('係數比 MnO₄⁻：C₂O₄²⁻ = 2：5。','The ratio MnO₄⁻ : C₂O₄²⁻ is 2 : 5.'))
    ],
    '#sub-iodine':[
      Q(P('測溶氧時，1 mol O₂ 最後相當於多少 mol 硫代硫酸根？','In the DO test, how many mol of thiosulfate match 1 mol O₂?'),
        [P('4 mol','4 mol'),P('1 mol','1 mol'),P('2 mol','2 mol'),P('8 mol','8 mol')],0,
        P('1 O₂ → 2 MnO₂ → 2 I₃⁻ → 4 S₂O₃²⁻。','1 O₂ → 2 MnO₂ → 2 I₃⁻ → 4 S₂O₃²⁻.'),
        P('O₂ 得到 4 個電子。','An O₂ molecule takes 4 electrons.')),
      Q(P('碘滴定快到終點時加入澱粉，終點的現象是什麼？','With starch added near the end of an iodine titration, what marks the end point?'),
        [P('藍色剛好消失','Blue just vanishes'),P('藍色剛好出現','Blue just appears'),P('變成紫紅色','It turns magenta'),P('出現棕色沉澱','A brown solid forms')],0,
        P('碘被硫代硫酸鈉用完，澱粉失去藍色。','When thiosulfate has used up the iodine, the blue is gone.'),
        P('藍色代表碘還在。','Blue means iodine is still there.'))
    ]
  });
})();
