/* 原子與週期表單元（atomics_1～4）歷屆會考題解析卡，2026-12-24。
 * 題目依 cap_exam_bank/ 的正考原卷；題本沒有附官方答案，答案由本站推導。
 * 卡片由這支腳本插在指定分頁的「補充」區塊之前；要在 lesson_quiz_static 之後載入。
 * 選項畫面順序與原卷的 (A)～(D) 相同（見 keep()）。
 * 為通過選項長度檢查而改過措辭的題目，標籤一律標「改寫」（AGENTS.md 3.4：措辭長度已授權）。 */
(() => {
  'use strict';
  const LQ = window.LessonQuiz; if (!LQ || !LQ.addStatic) return;
  const { Q, addStatic } = LQ;
  /* 英文版把代號甲乙丙丁寫成 P Q R S */
  const P = (zh, en) => [zh, en.replace(/[甲乙丙丁]/g, c => 'PQRS'['甲乙丙丁'.indexOf(c)])];
  const inPage = typeof document !== 'undefined'; // tools/qa/mcq_check.cjs 在 Node 裡讀題庫
  const lesson = inPage ? (location.pathname.match(/atomics_(\d)/) || [])[1] : null;

  const zhNo = (y, n) => P(`${y} 年會考｜自然第 ${n} 題`, `${y + 1911} CAP · Science Q${n}`);
  const adapted = (y, n) => P(`${y} 年會考｜自然第 ${n} 題改寫`, `${y + 1911} CAP · Science Q${n}, adapted`);
  const tbl = rows => `<div class="exq-tw"><table>${rows.map((r, i) => `<tr>${r.map(c => (i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table></div>`;
  const T = (zh, en) => P(tbl(zh), tbl(en));
  const same = a => a.map(x => P(x, x));

  /* 每題：[分頁序號(0 起), 標籤, 題幹, 附表或附圖(可省), 四個選項(原卷順序), 正解(0=A), 提示, 解析步驟] */
  const BANK = {
    1: [
      [0, adapted(104, 35),
        P('老師要學生分組，在小卡上分別寫出元素和化合物各一個例子。下列哪一組最符合要求？', 'Each group writes one element and one compound on a card. Which group meets the request?'),
        T([['組別', '寫的兩個例子'], ['第一組', '氧氣、臭氧'], ['第二組', '氮氣、氨氣'], ['第三組', '乙醇、乙酸'], ['第四組', '碳酸鈣、碳酸氫鈉']],
          [['Group', 'Two examples'], ['1', 'oxygen, ozone'], ['2', 'nitrogen, ammonia'], ['3', 'ethanol, acetic acid'], ['4', 'calcium carbonate, sodium hydrogen carbonate']]),
        [P('第一組', 'Group 1'), P('第二組', 'Group 2'), P('第三組', 'Group 3'), P('第四組', 'Group 4')], 1,
        P('看每一種物質含有幾種原子。', 'Count the kinds of atoms in each substance.'),
        [P('元素只含<b>一種</b>原子，化合物含<b>兩種以上</b>原子、而且比例固定。', 'An element has <b>one</b> kind of atom; a compound has <b>two or more</b> in a fixed ratio.'),
         P('氧氣和臭氧都是元素；氮氣是元素、氨氣是化合物；後兩組都是化合物。選 <b>B</b>。', 'Oxygen and ozone are both elements; nitrogen is an element and ammonia a compound; groups 3 and 4 are all compounds. Choose <b>B</b>.')]],
      [0, zhNo(114, 4),
        P('小志把物質分成元素、化合物和混合物三類，舉例如表。表中各例子所含原子種類多寡的比較，下列何者正確？', 'Substances are sorted into element, compound and mixture as in the table. Which comparison of the number of kinds of atoms is correct?'),
        T([['類別', '例子'], ['元素', '硫磺'], ['化合物', '笑氣'], ['混合物', '花岡岩']], [['Type', 'Example'], ['Element', 'sulfur'], ['Compound', 'laughing gas'], ['Mixture', 'granite']]),
        [P('笑氣＞硫磺', 'laughing gas &gt; sulfur'), P('硫磺＞笑氣', 'sulfur &gt; laughing gas'), P('硫磺＞花岡岩', 'sulfur &gt; granite'), P('三個例子都一樣多', 'all three are equal')], 0,
        P('笑氣是一氧化二氮。', 'Laughing gas is dinitrogen monoxide.'),
        [P('硫磺是元素，只有 1 種原子。', 'Sulfur is an element: 1 kind of atom.'),
         P('笑氣 N₂O 有氮、氧 2 種原子；花岡岩是混合物，含更多種。選 <b>A</b>。', 'N₂O has 2 kinds (N and O); granite, a mixture, has even more. Choose <b>A</b>.')]],
      [2, zhNo(115, 2),
        P('早在史前時代，人們就透過採礦、冶煉取得「它」來製造器具，對早期人類文明影響深遠。在自然界，它多數和其他元素結合成化合物。它有良好的導電性、導熱性和延展性，可拉成細絲、製成薄箔，電線、通訊電纜多以它為原料。「它」屬於下列何種物質？', 'Since prehistoric times people have mined and smelted “it” to make tools. In nature it is mostly combined with other elements. It conducts electricity and heat well, can be drawn into wire or beaten into foil, and is used for cables. What kind of substance is it?'),
        null,
        [P('化合物', 'Chemical compound'), P('聚合物', 'Organic polymer'), P('金屬元素', 'Metallic element'), P('非金屬元素', 'Nonmetal element')], 2,
        P('題目問的是「它」本身，不是它在礦石裡的樣子。', 'The question asks about “it” itself, not the form found in ores.'),
        [P('導電、導熱、延展性好，是<b>金屬</b>的特性。', 'Good conduction and ductility are properties of <b>metals</b>.'),
         P('礦石裡是化合物，冶煉出來的「它」是金屬元素（像銅）。選 <b>C</b>。', 'Ores hold compounds; smelting gives the metallic element (such as copper). Choose <b>C</b>.')]],
    ],
    2: [
      [0, adapted(107, 10),
        P('下表依年代列出四位科學家的學說或發現，甲～丁代表粒子或結構的名稱。甲、乙、丙、丁依序應為何？', 'The table lists four discoveries in order. 甲, 乙, 丙, 丁 stand for particles or structures. Name them in order.'),
        T([['科學家', '學說或發現'], ['道耳頓', '物質由不可再分割的「甲」組成'], ['湯姆森', '「甲」內含有帶電荷的「乙」'], ['拉塞福', '「甲」大部分是空的，質量集中在中心的「丙」，「丙」內有帶電荷的「丁」'], ['查兌克', '「丙」中有一種質量與「丁」接近的粒子，稱為中子']],
          [['Scientist', 'Idea or discovery'], ['Dalton', 'Matter is made of indivisible 甲'], ['Thomson', '甲 contains charged 乙'], ['Rutherford', '甲 is mostly empty; its mass is in the central 丙, which holds charged 丁'], ['Chadwick', '丙 also holds a particle of nearly the same mass as 丁: the neutron']]),
        [P('原子核、電子、原子、質子', 'nucleus, electron, atom, proton'), P('原子核、質子、電子、原子', 'nucleus, proton, electron, atom'), P('原子、質子、原子核、電子', 'atom, proton, nucleus, electron'), P('原子、電子、原子核、質子', 'atom, electron, nucleus, proton')], 3,
        P('道耳頓說的不可分割粒子是什麼？', 'What did Dalton call indivisible?'),
        [P('道耳頓：<b>原子</b>。湯姆森發現原子裡有<b>電子</b>。', 'Dalton: <b>atoms</b>. Thomson found <b>electrons</b> inside.'),
         P('拉塞福發現<b>原子核</b>，核內有<b>質子</b>。選 <b>D</b>。', 'Rutherford found the <b>nucleus</b>, holding <b>protons</b>. Choose <b>D</b>.')]],
      [0, adapted(112, 12),
        P('道耳頓提出原子說後，許多證據顯示原始的原子說需要修正。下列哪一項最可能是因為電子的發現而需要修正的內容？', 'Which part of Dalton’s theory had to change because of the discovery of the electron?'),
        null,
        [P('物質都是由原子組成，原子不可再分割', 'Matter is made of atoms, which cannot be divided'), P('相同元素的原子，有相同的質量和性質', 'Atoms of one element have the same mass and properties'), P('不同元素的原子，有不同的質量和性質', 'Atoms of different elements differ in mass and properties'), P('化學反應是原子的重新排列組合，形成新的物質', 'Reactions rearrange atoms into new substances')], 0,
        P('電子是從哪裡跑出來的？', 'Where do electrons come from?'),
        [P('電子是原子裡更小的粒子。', 'The electron is a smaller particle inside the atom.'),
         P('所以「原子不可再分割」要修正。選 <b>A</b>。', 'So “atoms cannot be divided” had to change. Choose <b>A</b>.')]],
      [2, adapted(113, 4),
        P('下表是元素週期表的一部分。下列哪一項資訊<b>無法</b>從表中知道？', 'Part of the periodic table is shown. Which information can <b>not</b> be found from it?'),
        P(tbl([['16 族', '17 族', '18 族'], ['', '', '2 He 氦 4.003'], ['', '9 F 氟 19.00', '10 Ne 氖 20.18'], ['', '17 Cl 氯 35.45', '18 Ar 氬 39.95'], ['', '35 Br 溴 79.90', '36 Kr 氪 83.80']].map(r => r.slice(1))),
          tbl([['Group 17', 'Group 18'], ['', '2 He 4.003'], ['9 F 19.00', '10 Ne 20.18'], ['17 Cl 35.45', '18 Ar 39.95'], ['35 Br 79.90', '36 Kr 83.80']])),
        [P('氯原子與氬原子的質子數各是多少', 'The proton numbers of Cl and of Ar atoms'), P('氖原子與氪原子是否有相似的化學性質', 'Whether Ne and Kr behave alike chemically'), P('氦與氪在自然界中含量何者比較多', 'Whether He or Kr is more common in nature'), P('1莫耳的Cl₂與Br₂何者質量比較大', 'Which is heavier, 1 mol Cl₂ or 1 mol Br₂')], 2,
        P('格子裡寫了哪些資料？', 'What does each cell record?'),
        [P('格子裡有原子序（＝質子數）和原子量；同一直行性質相似。', 'Cells give atomic number (= protons) and atomic mass; a column shares properties.'),
         P('沒有任何欄位記錄「自然界含量」。選 <b>C</b>。', 'Nothing records abundance. Choose <b>C</b>.')]],
      [2, zhNo(110, 26),
        P('下表為部分的元素週期表，兩人對表中同一個元素敘述如下。玉芬：此元素與 As 不同族、與 Ge 不同週期。小嵐：此元素與 Te 不同族、與 Cl 不同週期。此元素的原子序可能是多少？', 'Two students describe the same element in the table. Yu-fen: not in the same group as As, nor the same period as Ge. Xiao-lan: not in the same group as Te, nor the same period as Cl. Which atomic numbers are possible?'),
        P(tbl([['14 Si', '15 P', '16 S', '17 Cl'], ['32 Ge', '33 As', '34 Se', '35 Br'], ['50 Sn', '51 Sb', '52 Te', '53 I']]).replace(/th>/g, 'td>'), tbl([['14 Si', '15 P', '16 S', '17 Cl'], ['32 Ge', '33 As', '34 Se', '35 Br'], ['50 Sn', '51 Sb', '52 Te', '53 I']]).replace(/th>/g, 'td>')),
        [P('14 或 15', '14 or 15'), P('15 或 16', '15 or 16'), P('50 或 51', '50 or 51'), P('50 或 53', '50 or 53')], 3,
        P('先劃掉兩個直行、兩個橫列。', 'Cross out two columns and two rows first.'),
        [P('不同族：劃掉 As 那一行（P、As、Sb）和 Te 那一行（S、Se、Te）。', 'Remove As’s column (P, As, Sb) and Te’s column (S, Se, Te).'),
         P('不同週期：劃掉 Ge 那一列和 Cl 那一列，只剩 <b>Sn(50)</b> 和 <b>I(53)</b>。選 <b>D</b>。', 'Remove the rows of Ge and Cl; only <b>Sn (50)</b> and <b>I (53)</b> remain. Choose <b>D</b>.')]],
      [3, zhNo(115, 3),
        P('鈍氣又稱惰性氣體，是指氦(He)、氖(Ne)、氬(Ar)等元素，位於週期表中的第 18 族。這些元素具有下列何種性質？', 'The noble gases He, Ne, Ar and so on are in group 18. Which property do they share?'),
        null,
        [P('熔點均高於室溫', 'Melt above room temperature'), P('有相似的化學性質', 'Similar chemical properties'), P('有相似的物理性質', 'Similar physical properties'), P('均由雙原子所組成', 'All made of diatomic molecules')], 1,
        P('同一族的元素，什麼性質相似？', 'What do elements in one group share?'),
        [P('同族元素<b>化學性質相似</b>。', 'Elements in a group have <b>similar chemistry</b>.'),
         P('鈍氣常溫是氣體、由單一原子構成，熔點很低。選 <b>B</b>。', 'Noble gases are monatomic gases with very low melting points. Choose <b>B</b>.')]],
      [3, adapted(108, 15),
        P('消防人員說：「這輛槽車載運的物質為鈍氣，危險性較低。」這種物質最可能位在週期表的哪一區？', 'A firefighter says the tanker carries a noble gas. In which region of the periodic table is it?'),
        T([['區域', '範圍'], ['甲', '最上面的橫列（第 1 週期）'], ['乙', '硼到氖那一段（第 2 週期右側）'], ['丙', '最左邊的直行（H、Li、Na…）'], ['丁', '最右邊的直行（He、Ne、Ar…）']],
          [['Region', 'Where'], ['甲', 'top row (period 1)'], ['乙', 'B to Ne (right of period 2)'], ['丙', 'leftmost column (H, Li, Na…)'], ['丁', 'rightmost column (He, Ne, Ar…)']]),
        same(['甲', '乙', '丙', '丁']), 3,
        P('鈍氣是第幾族？', 'Which group are noble gases?'),
        [P('鈍氣是<b>第 18 族</b>。', 'Noble gases form <b>group 18</b>.'),
         P('第 18 族是最右邊的直行。選 <b>D</b>。', 'Group 18 is the rightmost column. Choose <b>D</b>.')]],
    ],
    3: [
      [0, adapted(104, 20),
        P('某原子由質子、電子與中子組成，表中列出部分資訊（未依順序）。判斷 ①～④ 填入的內容，何者合理？', 'An atom has protons, electrons and neutrons. The table is partly filled (in no set order). Which entry for ①–④ is reasonable?'),
        T([['粒子的名稱', '帶電情形', '在原子中的位置'], ['①', '', '④'], ['', '③', '位於原子核內'], ['②', '不帶電', '']], [['Particle', 'Charge', 'Position'], ['①', '', '④'], ['', '③', 'inside the nucleus'], ['②', 'no charge', '']]),
        [P('①：質子', '①: proton'), P('②：電子', '②: electron'), P('③：帶負電', '③: negative'), P('④：在核外', '④: outside')], 3,
        P('先找不帶電的那一個。', 'Start with the uncharged one.'),
        [P('不帶電的②是<b>中子</b>；另一個在核內的是<b>質子</b>，③是帶正電。', '② is the <b>neutron</b>; the other one in the nucleus is the <b>proton</b>, so ③ is positive.'),
         P('剩下①是<b>電子</b>，在原子核外。選 <b>D</b>。', '① is the <b>electron</b>, outside the nucleus. Choose <b>D</b>.')]],
      [0, zhNo(105, 37),
        P('表中列出氯原子(Cl)和氫離子(H⁺)的質子數、中子數、電子數和質量數（未依順序）。關於代號甲～丁，何者正確？', 'The table gives protons, neutrons, electrons and mass number of Cl and H⁺ in no set order. Which statement about 甲–丁 is correct?'),
        T([['代號', 'Cl', 'H⁺'], ['甲', '35', '1'], ['乙', '18', '0'], ['丙', '17', '1'], ['丁', '17', '0']], [['Row', 'Cl', 'H⁺'], ['甲', '35', '1'], ['乙', '18', '0'], ['丙', '17', '1'], ['丁', '17', '0']]),
        [P('甲為質子數', '甲 is the proton number'), P('乙為中子數', '乙 is the neutron number'), P('丙為電子數', '丙 is the electron number'), P('丁為質量數', '丁 is the mass number')], 1,
        P('H⁺ 沒有電子。', 'H⁺ has no electron.'),
        [P('質量數最大：甲。H⁺ 電子數 0、Cl 電子數 17：丁。', 'The largest is the mass number: 甲. Electrons (0 for H⁺, 17 for Cl): 丁.'),
         P('丙是質子數（17、1），乙是中子數（18、0）。選 <b>B</b>。', '丙 is protons (17, 1) and 乙 neutrons (18, 0). Choose <b>B</b>.')]],
      [1, adapted(108, 9),
        P('甲～丁四種粒子是原子或單原子離子，原子序與電子數如表。下列何者正確？', 'Four particles (atoms or single-atom ions) are listed. Which statement is correct?'),
        T([['粒子', '原子序', '電子數'], ['甲', '8', '8'], ['乙', '9', '10'], ['丙', '10', '10'], ['丁', '12', '10']], [['Particle', 'Atomic no.', 'Electrons'], ['甲', '8', '8'], ['乙', '9', '10'], ['丙', '10', '10'], ['丁', '12', '10']]),
        [P('甲、丙兩者呈電中性', 'Atoms 甲 and 丙 are neutral'), P('乙、丙是相同的原子', '乙 and 丙 are the same atom'), P('乙、丁的帶電量相同', '乙 and 丁 have equal charge'), P('甲、丁質子數大於電子數', '甲 and 丁: protons &gt; electrons')], 0,
        P('原子序就是質子數。', 'Atomic number = proton number.'),
        [P('甲 8＝8、丙 10＝10，都是電中性。', '甲 (8 = 8) and 丙 (10 = 10) are neutral.'),
         P('乙帶 1 個負電、丁帶 2 個正電。選 <b>A</b>。', '乙 is 1−, 丁 is 2+. Choose <b>A</b>.')]],
      [1, zhNo(109, 32),
        P('表中三種離子的中子數、電子數、質子數分別用不同的球表示（未依順序）。三種離子中有兩個是正離子、一個是負離子，負離子的電子數是多少？', 'For three ions, neutrons, electrons and protons are each shown by a different ball (in no set order). Two ions are positive and one negative. How many electrons does the negative ion have?'),
        T([['', '甲離子', '乙離子', '丙離子'], ['○', '18', '12', '12'], ['●', '17', '12', '11'], ['◐', '18', '10', '10']], [['', 'Ion 甲', 'Ion 乙', 'Ion 丙'], ['○', '18', '12', '12'], ['●', '17', '12', '11'], ['◐', '18', '10', '10']]),
        same(['10', '12', '17', '18']), 3,
        P('乙、丙是正離子時，哪一列比較少？', 'For ions 乙 and 丙 to be positive, which row is smaller?'),
        [P('乙、丙的 ◐ 最少（10），◐ 是電子，● 是質子。', '◐ is smallest for 乙 and 丙 (10): ◐ = electrons, ● = protons.'),
         P('甲的質子 17、電子 18，是負離子。選 <b>D</b>。', 'Ion 甲 has 17 protons and 18 electrons: negative. Choose <b>D</b>.')]],
      [1, adapted(110, 30),
        P('鐵原子(Fe)、鐵離子(Fe³⁺)和亞鐵離子(Fe²⁺)三種粒子中，下列數值的比較何者正確？', 'Compare Fe, Fe³⁺ and Fe²⁺. Which is correct?'),
        null,
        [P('Fe³⁺ 的質子數＞Fe 的電子數', 'protons of Fe³⁺ &gt; electrons of Fe'), P('Fe³⁺ 的電子數＞Fe 的質子數', 'electrons of Fe³⁺ &gt; protons of Fe'), P('Fe²⁺ 的電子數＞Fe 的電子數', 'electrons of Fe²⁺ &gt; electrons of Fe'), P('Fe²⁺ 電子數＞Fe³⁺ 電子數', 'Fe²⁺ has more electrons than Fe³⁺')], 3,
        P('形成離子時，質子數不變。', 'Protons do not change when ions form.'),
        [P('Fe 原子序 26：Fe 有 26 個電子，Fe²⁺ 有 24 個，Fe³⁺ 有 23 個。', 'Z = 26: Fe has 26 electrons, Fe²⁺ 24, Fe³⁺ 23.'),
         P('24＞23。選 <b>D</b>。', '24 &gt; 23. Choose <b>D</b>.')]],
      [1, zhNo(111, 31),
        P('某帶電離子含 X、Y、Z 三種粒子（質子、電子、中子，未依順序），數目依序為 Nx、Ny、Nz。已知 X 的質量最小，下列何者最合理？', 'An ion contains particles X, Y, Z (protons, electrons, neutrons in no set order), numbering Nx, Ny, Nz. X has the smallest mass. Which is most reasonable?'),
        null,
        [P('若為陽離子，且 Ny＞Nx＝Nz，則 Z 為質子', 'Positive ion with Ny &gt; Nx = Nz: Z is the proton'), P('若為陽離子，且 Ny＞Nx＝Nz，則 Z 為電子', 'Positive ion with Ny &gt; Nx = Nz: Z is the electron'), P('若為陰離子，且 Nx＝Ny＞Nz，則 Z 為質子', 'Negative ion with Nx = Ny &gt; Nz: Z is the proton'), P('若為陰離子，且 Nx＞Ny＝Nz，則 Z 為電子', 'Negative ion with Nx &gt; Ny = Nz: Z is the electron')], 2,
        P('質量最小的粒子是哪一個？', 'Which particle is the lightest?'),
        [P('X 質量最小，X 是<b>電子</b>，所以 Z 不可能是電子。', 'X is the <b>electron</b>, so Z cannot be.'),
         P('陰離子：電子多於質子。Nx＝Ny＞Nz 時，Z 為質子、Y 為中子。選 <b>C</b>。', 'Negative ion: more electrons than protons. With Nx = Ny &gt; Nz, Z is the proton and Y the neutron. Choose <b>C</b>.')]],
      [1, zhNo(114, 17),
        P('Ca 和 Cl 的原子序分別為 20、17，Ca²⁺ 和 Cl⁻ 的質子數和電子數如表。w、x、y、z 的大小比較，何者正確？', 'Ca and Cl have atomic numbers 20 and 17. Compare w, x, y, z in the table.'),
        T([['', 'Ca²⁺', 'Cl⁻'], ['質子數', 'w', 'x'], ['電子數', 'y', 'z']], [['', 'Ca²⁺', 'Cl⁻'], ['Protons', 'w', 'x'], ['Electrons', 'y', 'z']]),
        same(['w＞z', 'x＞y', 'x＞z', 'y＞w']), 0,
        P('先把四個數字算出來。', 'Work out all four numbers first.'),
        [P('w＝20、y＝18；x＝17、z＝18。', 'w = 20, y = 18; x = 17, z = 18.'),
         P('只有 w＞z 成立。選 <b>A</b>。', 'Only w &gt; z holds. Choose <b>A</b>.')]],
    ],
    4: [
      [1, adapted(109, 14),
        P('市售萘丸的主要成分是「萘」，可用來驅蟲。已知萘是一種有機烴類化合物，下列何者所含有的原子種類與萘完全相同？', 'Mothballs contain naphthalene, a hydrocarbon. Which substance has exactly the same kinds of atoms?'),
        null,
        same(['CO₂', 'C₆H₆', 'CH₂Cl₂', 'C₂H₅OH']), 1,
        P('「烴」只含哪兩種原子？', 'Which two kinds of atoms make up a hydrocarbon?'),
        [P('烴只含<b>碳</b>和<b>氫</b>。', 'A hydrocarbon has only <b>C</b> and <b>H</b>.'),
         P('只有 C₆H₆ 恰好是碳和氫。選 <b>B</b>。', 'Only C₆H₆ has exactly C and H. Choose <b>B</b>.')]],
      [1, adapted(113, 2),
        P('木糖醇是可代替蔗糖的食品添加物。要知道木糖醇是否和乙醇一樣是醇類，應查詢木糖醇的何項資訊？', 'Xylitol is a sugar substitute. To know whether it is an alcohol like ethanol, what should you look up?'),
        null,
        [P('一個分子的分子量是多少', 'The mass of one of its molecules'), P('組成的原子種類與排列方式', 'Which atoms it has and their arrangement'), P('原子總數是否超過1000個', 'Whether it has more than 1000 atoms'), P('氫和氧原子數比是否為1：1', 'Whether its ratio of H to O atoms is 1 : 1')], 1,
        P('醇類是看哪一個原子團？', 'Which group of atoms defines an alcohol?'),
        [P('醇類要看有沒有接在碳上的 <b>-OH</b>。', 'An alcohol has <b>-OH</b> bonded to carbon.'),
         P('必須知道原子種類和排列方式（示性式、結構式）。選 <b>B</b>。', 'You need the atoms and their arrangement. Choose <b>B</b>.')]],
      [3, zhNo(108, 27),
        P('部分防蚊產品以「敵避」為主要成分。敵避分子式為 C₁₂H₁₇NO，熔點 −45℃、沸點 290℃。在常溫常壓下，敵避屬於下列何種物質？', 'DEET (C₁₂H₁₇NO) melts at −45 °C and boils at 290 °C. What is it at room temperature and pressure?'),
        null,
        [P('液體聚合物', 'A liquid polymer'), P('液體化合物', 'A liquid compound'), P('固體聚合物', 'A solid polymer'), P('固體化合物', 'A crystal compound')], 1,
        P('室溫落在熔點和沸點之間嗎？', 'Is room temperature between the two points?'),
        [P('室溫高於熔點、低於沸點，所以是<b>液體</b>。', 'Above the melting point and below the boiling point: <b>liquid</b>.'),
         P('它由 4 種元素固定組成，分子不大，是化合物、不是聚合物。選 <b>B</b>。', 'A small molecule of four elements: a compound, not a polymer. Choose <b>B</b>.')]],
    ],
  };

  /* 和 lesson_quiz_static 的 order() 相同：把原卷第 pos 個選項放到它會顯示在第 pos 格的索引上 */
  function keep(key, opts, answer) {
    let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const a = [...Array(opts.length).keys()];
    for (let i = opts.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1103515245) + 12345 >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    const out = []; a.forEach((oi, pos) => { out[oi] = opts[pos]; });
    return [out, a[answer]];
  }

  const strip = s => s.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
  const quiz = (ln, id, [, , stem, , opts, answer, hint, steps]) => {
    const [o, a] = keep(`atomics_${ln}_exam:#${id}:0`, opts, answer), why = steps[steps.length - 1];
    return [Q(P(strip(stem[0]), strip(stem[1])), o.map(x => P(strip(x[0]), strip(x[1]))), a, P(strip(why[0]), strip(why[1])), P(strip(hint[0]), strip(hint[1])))];
  };
  if (!inPage) {
    Object.entries(BANK).forEach(([ln, rows]) => addStatic(`atomics_${ln}_exam`, Object.fromEntries(rows.map((r, i) => [`#ex-at${ln}-${i}`, quiz(ln, `ex-at${ln}-${i}`, r)]))));
    return;
  }

  const list = BANK[lesson]; if (!list) return;
  const panels = document.querySelectorAll('.panel');
  const en = () => document.documentElement.lang === 'en' || document.body.classList.contains('lang-en');
  const el = (tag, cls, pair) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pair) { e.dataset.zh = pair[0]; e.dataset.en = pair[1]; e.innerHTML = pair[en() ? 1 : 0]; } return e; };
  const style = document.createElement('style');
  style.textContent = `.exam{margin-top:22px;border:2px solid var(--rule-color);border-radius:12px;background:rgba(9,20,16,.34);padding:18px 22px;font-size:22px;line-height:1.75;overflow-wrap:anywhere;text-align:left}
.exam>h3{margin:0 0 8px;font-size:28px;color:var(--chalk-yellow)}.exam b{color:var(--chalk-yellow)}.exam p{margin:8px 0;font-size:22px}
.exq{border-top:2px dashed var(--rule-color);padding:18px 0 10px}.exq-tag{display:inline-block;font-weight:700;background:#c084fc;color:#11261f;border-radius:16px;padding:1px 14px;max-width:100%}
.exq-tw{overflow-x:auto}.exq table{border-collapse:collapse;margin:8px auto}.exq th,.exq td{border:1.5px solid var(--rule-color);padding:4px 14px;text-align:center;font-size:22px}.exq th{color:var(--chalk-yellow);background:rgba(255,224,102,.12)}
.exq .quiz-block{margin:12px 0;padding:0;background:none;border:0}.exq .quiz-block h3,.exq .quiz-stem{display:none}.exq .quiz-q{margin:0;padding:0;border:0}
.exq .quiz-options{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}.exq .quiz-options button{overflow-wrap:anywhere;min-width:0;min-height:44px}
.exq summary{color:var(--chalk-yellow);font-weight:700;min-height:44px;padding:5px 0;cursor:pointer}.exq ol{padding-inline-start:1.5em;margin:8px 0}.exq li{margin-bottom:10px;font-size:22px}
.exq details{border-left:4px solid var(--chalk-green);padding:0 14px;background:rgba(51,204,153,.06)}
@media(max-width:680px){.exam{padding:14px 12px}.exq .quiz-options{grid-template-columns:1fr}}`;
  document.head.append(style);

  const bank = {}, sections = {};
  list.forEach(([tab, tag, stem, extra, opts, answer, hint, steps], i) => {
    const panel = panels[tab]; if (!panel) return;
    let sec = sections[tab];
    if (!sec) {
      sec = sections[tab] = el('section', 'exam');
      sec.append(el('h3', '', P('會考題解析', 'Past exam practice')), el('p', '', P('先選答案，再展開「看解析」。答案與解析由本站推導。', 'Choose an answer first, then open the solution. Answers are worked out by this site.')));
      const notes = panel.querySelector('.v5-notes');
      if (notes) notes.before(sec); else panel.append(sec);
    }
    const art = el('article', 'exq'), id = `ex-at${lesson}-${i}`, host = el('div'), det = el('details'), ol = el('ol');
    host.id = id;
    art.append(el('div', 'exq-tag', tag), el('p', '', stem));
    if (extra) art.append(el('div', '', extra));
    steps.forEach(s => ol.append(el('li', '', s)));
    det.append(el('summary', '', P('看解析', 'Show solution')), ol);
    art.append(host, det); sec.append(art);
    bank['#' + id] = quiz(lesson, id, list[i]);
  });
  addStatic(`atomics_${lesson}_exam`, bank);
})();
