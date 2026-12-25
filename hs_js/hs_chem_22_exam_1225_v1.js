/* 化11 氧化還原與電子守恆：臺中一中科學班考題解析卡（原題、五選項、含多選），寫法同化2。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜化學科第 ${n} 題${multi ? '（多選）' : '（單選）'}`, `${y} academic year · Chemistry Q${n} (${multi ? 'multiple answers' : 'single answer'})`);

  /* 115-9 的實驗流程圖（依原圖重畫） */
  const flow = () => {
    const en = (window.tr ? tr('zh', 'en') : 'zh') === 'en';
    const box = (x, y, w, h, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="#f6f3ea" stroke-width="3"/>` + s;
    const tx = (x, y, s) => `<text x="${x}" y="${y}">${s}</text>`;
    let s = '<svg viewBox="0 0 660 360" role="img" aria-label="flow chart">';
    s += box(12, 138, 150, 84, en ? tx(87, 175, 'Iodine') + tx(87, 207, 'solution') : tx(87, 175, '碘酒') + tx(87, 207, '水溶液'));
    s += '<path d="M162 180H190M190 92V268M190 92H368M190 268H368M416 92H450M450 40V144M450 40H566M450 144H566M416 268H450M450 216V320M450 216H566M450 320H566" stroke="#f6f3ea" stroke-width="3" fill="none"/>';
    const ex = en ? 'excess ' : '足量 ';
    s += tx(278, 78, ex + 'NaOH') + tx(278, 254, ex + 'NaHSO₃');
    s += tx(508, 28, 'H₂O₂') + tx(508, 132, 'HCl') + tx(508, 204, 'H₂O₂') + tx(508, 308, 'HCl');
    const cell = (x, y, c) => box(x, y - 24, 48, 48, tx(x + 24, y + 9, c));
    s += cell(368, 92, '甲') + cell(368, 268, '乙') + cell(566, 40, '丙') + cell(566, 144, '丁') + cell(566, 216, '戊') + cell(566, 320, '己');
    return s + '</svg>';
  };

  const STEM78 = L('「7～8 題為題組」有一化學離子方程式如右：FeS₂ + H⁺ + NO₃⁻ → Fe³⁺ + SO₄²⁻ + NO + H₂O。回答下列問題：',
    'Questions 7–8 share this ionic equation: FeS₂ + H⁺ + NO₃⁻ → Fe³⁺ + SO₄²⁻ + NO + H₂O.');
  const STEM46 = L('「4～6 題為題組」氧化還原滴定法是以氧化還原反應為基礎的滴定分析方法，可利用強氧化劑滴定還原物，或用強還原劑滴定氧化物。氧化還原反應中，可利用會產生明顯顏色變化的物質作為指示劑，藉以判定滴定終點，並非所有氧化還原反應皆需要加入指示劑，若氧化劑或還原劑本身有顏色變化，即可作為指示劑。今天小安在實驗室配置好 0.1M 的過錳酸鉀（KMnO₄）當作滴定液，滴定未知濃度的草酸鈉（Na₂C₂O₄）溶液，淨離子方程式如下：<br>2MnO₄⁻(aq) + 5C₂O₄²⁻(aq) + 16H⁺(aq) → 2Mn²⁺(aq) + 10CO₂(g) + 8H₂O(l)<br>MnO₄⁻ + C₂O₄²⁻ 之氧化還原反應在室溫下進行相當緩慢，因此在滴定前，C₂O₄²⁻ 溶液需先加熱至 80℃ 左右，以確定在滴定過程，反應已達平衡狀態，即使在高溫情況，反應開始時（開始滴定），仍進行緩慢，所幸生成之 Mn²⁺ 產物具有催化現象，且反應速率隨 Mn²⁺ 之增加而加快。任何反應可藉所形成之產物進行催化的現象，稱之為自身催化。',
    'Questions 4–6 share this passage. A redox titration uses a strong oxidiser to titrate a reducer, or a strong reducer to titrate an oxidiser. A species that changes colour clearly can serve as the indicator, so no separate indicator is always needed. Xiao-An prepares 0.1 M KMnO₄ and titrates sodium oxalate of unknown concentration:<br>2MnO₄⁻(aq) + 5C₂O₄²⁻(aq) + 16H⁺(aq) → 2Mn²⁺(aq) + 10CO₂(g) + 8H₂O(l)<br>This reaction is slow at room temperature, so the oxalate is first heated to about 80 °C to make sure equilibrium has been reached during the titration. Even when hot it starts slowly, but the Mn²⁺ formed is a catalyst and the rate rises with [Mn²⁺]. This is called autocatalysis.');
  const STEM1415 = L('「第 14 至 15 題為題組」溶氧（DO）指溶解於水中之氧氣濃度，溶氧量被視為是判斷水質好壞之主要指標，一般而言，濃度愈高代表水質狀況愈好。有一市售試劑內含有 1、2、3、4 號四瓶試劑，可做水中的溶氧量檢測，檢測步驟大致如下：<br>(1) 以 30 毫升樣品瓶取水樣 15 mL，加入 1、2 號試劑各 5 滴於水樣中，後有褐色沉澱產生。<br>(2) 立刻加採樣水至剛好滿杯，蓋好杯蓋，靜置使沉澱物下降。<br>(3) 約 10 分鐘後以滴管吸取上層溶液（勿吸取沉澱），使總體積剩下約 15 mL。加入 3 號試劑 5 滴，搖晃使沉澱物完全溶解，變成棕色溶液。<br>(4) 慢慢滴加 4 號試劑，直到水由棕色變成無色時，停止添加並記下總共滴數。<br>相關方程式：<br>2Mn²⁺ + 4OH⁻ + O₂ → 2MnO₂ + 2H₂O<br>MnO₂ + 3I⁻ + 4H⁺ → Mn²⁺ + I₃⁻ + 2H₂O<br>I₃⁻ + 2S₂O₃²⁻ → 3I⁻ + S₄O₆²⁻',
    'Questions 14–15 share this passage. Dissolved oxygen (DO) is a main indicator of water quality; higher is generally better. A test kit has reagents 1–4:<br>(1) Put 15 mL of the sample in a 30 mL bottle and add 5 drops each of reagents 1 and 2; a brown precipitate forms.<br>(2) At once fill the bottle completely with sample water, cap it and let the solid settle.<br>(3) After about 10 minutes draw off the upper solution (not the solid) until about 15 mL remains. Add 5 drops of reagent 3 and shake until the solid dissolves, giving a brown solution.<br>(4) Add reagent 4 drop by drop until the brown turns colourless, and count the drops.<br>Equations:<br>2Mn²⁺ + 4OH⁻ + O₂ → 2MnO₂ + 2H₂O<br>MnO₂ + 3I⁻ + 4H⁺ → Mn²⁺ + I₃⁻ + 2H₂O<br>I₃⁻ + 2S₂O₃²⁻ → 3I⁻ + S₄O₆²⁻');

  const DATA = {
    tab1: [{
      id: '111-11', tag: tag(111, 11, true), ans: 'BE',
      q: L('氧化還原反應為日常生活中常見的反應，請問下列哪些反應為氧化還原反應？', 'Redox reactions are common in daily life. Which of these are redox reactions?'),
      opts: [
        L('早餐店炸油條時，添加在麵團裡的碳酸氫銨遇熱分解產生二氧化碳', 'Ammonium bicarbonate in fried-dough batter decomposes on heating and gives CO₂'),
        L('漂白水不慎與鹽酸混合時產生氯氣', 'Bleach accidentally mixed with hydrochloric acid gives chlorine gas'),
        L('在小蘇打粉中加入酸會產生二氧化碳', 'Adding acid to baking soda gives CO₂'),
        L('實驗室中用已知濃度的氫氧化鈉去滴定市售醋酸以測定其醋酸含量', 'Titrating vinegar with NaOH of known concentration to find its acetic acid content'),
        L('市售水管清通劑成分是鋁與氫氧化鈉混合物，使用時倒入藥劑並小心加入水，此時產生氣體與放出大量的熱，以疏通阻塞物。', 'A drain cleaner of aluminium and NaOH: add water carefully and it gives off gas and much heat to clear the blockage.')],
      hint: L('看有沒有任何一個元素的氧化數改變。', 'Ask whether any element changes its oxidation number.'),
      sol: [
        L('(A) NH₄HCO₃ → NH₃ + CO₂ + H₂O，各元素的氧化數都沒變，是分解但不是氧化還原。', '(A) NH₄HCO₃ → NH₃ + CO₂ + H₂O: no oxidation number changes, so it is decomposition but not redox.'),
        L('(B) NaClO + 2HCl → NaCl + Cl₂ + H₂O：Cl 由 +1、−1 都變成 0，<b>是</b>。', '(B) NaClO + 2HCl → NaCl + Cl₂ + H₂O: chlorine goes from +1 and −1 to 0. <b>Yes</b>.'),
        L('(C)、(D) 是酸鹼反應，氧化數不變。', '(C) and (D) are acid–base reactions; oxidation numbers do not change.'),
        L('(E) 2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂：Al 由 0 到 +3，部分 H 由 +1 到 0，<b>是</b>。答案 (B)(E)。', '(E) 2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂: Al goes 0 to +3 and some H goes +1 to 0. <b>Yes</b>. Answer: (B)(E).')]
    }],
    metal: [{
      id: '112-04', tag: tag(112, 4, false), ans: 'D',
      q: L('下列為常見的金屬失去電子的相對難易順序：Ca＞Na＞Mg＞Al＞Mn＞Zn＞Fe＞Pb＞Cu＞Hg＞Ag。下表顯示將金屬 M 置於含其他金屬離子溶液內的情況；「＋」表示有反應，「－」表示無反應，試問何者可能為金屬 M？',
        'The ease with which common metals lose electrons is Ca > Na > Mg > Al > Mn > Zn > Fe > Pb > Cu > Hg > Ag. The table shows metal M placed in solutions of other metal ions: “+” means a reaction, “−” none. Which could M be?'),
      table: {zh: [['溶液中所含金屬離子', 'Ca²⁺', 'Al³⁺', 'Ag⁺', 'Cu²⁺', 'Na⁺', 'Pb²⁺'], ['金屬 M 有無反應', '－', '－', '＋', '＋', '－', '＋']],
        en: [['Metal ion in solution', 'Ca²⁺', 'Al³⁺', 'Ag⁺', 'Cu²⁺', 'Na⁺', 'Pb²⁺'], ['Does M react?', '−', '−', '+', '+', '−', '+']]},
      opts: [L('鉛', 'Lead'), L('銀', 'Silver'), L('銅', 'Copper'), L('鋅', 'Zinc'), L('汞', 'Mercury')],
      hint: L('M 能置換誰，就代表 M 比誰活潑。把「有反應」和「無反應」的分界找出來。', 'If M displaces an ion, M is more reactive than that metal. Find the boundary between + and −.'),
      sol: [
        L('有反應：Ag⁺、Cu²⁺、Pb²⁺，所以 M 比 Ag、Cu、Pb 活潑。', 'M reacts with Ag⁺, Cu²⁺ and Pb²⁺, so it is more reactive than Ag, Cu and Pb.'),
        L('無反應：Ca²⁺、Na⁺、Al³⁺，所以 M 不如 Ca、Na、Al 活潑。', 'No reaction with Ca²⁺, Na⁺ or Al³⁺, so M is less reactive than Ca, Na and Al.'),
        L('M 在 Al 和 Pb 之間（Mn、Zn、Fe），選項裡只有<b>鋅</b>。答案 (D)。', 'M lies between Al and Pb (Mn, Zn or Fe); the only such option is <b>zinc</b>. Answer: (D).')]
    }],
    agent: [{
      id: '115-09', tag: tag(115, 9, true), ans: 'CD', figure: flow,
      q: L('參考實驗流程圖，甲～己各欄中，何者可呈黃褐色？', 'In the flow chart, which of boxes 甲 to 己 can look yellow-brown?'),
      opts: [same('甲'), same('乙'), same('丁'), same('戊'), same('己')],
      hint: L('黃褐色是 I₂ 的顏色。追蹤每一格裡的碘是 I₂ 還是無色的離子。', 'Yellow-brown is the colour of I₂. Track whether iodine is I₂ or a colourless ion in each box.'),
      sol: [
        L('甲：I₂ 在鹼中自身氧化還原，3I₂ + 6OH⁻ → 5I⁻ + IO₃⁻ + 3H₂O，<b>無色</b>。', '甲: in base I₂ disproportionates, 3I₂ + 6OH⁻ → 5I⁻ + IO₃⁻ + 3H₂O: <b>colourless</b>.'),
        L('丁：甲加 HCl 變酸性，逆向生成 I₂：5I⁻ + IO₃⁻ + 6H⁺ → 3I₂ + 3H₂O，<b>黃褐色</b>。', '丁: adding HCl to 甲 reverses it, 5I⁻ + IO₃⁻ + 6H⁺ → 3I₂ + 3H₂O: <b>brown</b>.'),
        L('乙：NaHSO₃ 把 I₂ 還原成 I⁻，<b>無色</b>。戊：再加 H₂O₂，把 I⁻ 氧化回 I₂，<b>黃褐色</b>。', '乙: NaHSO₃ reduces I₂ to I⁻, <b>colourless</b>. 戊: H₂O₂ oxidises I⁻ back to I₂, <b>brown</b>.'),
        L('己：只加 HCl，沒有氧化劑，I⁻ 仍無色。丙是鹼性下再加 H₂O₂，不生成 I₂。答案 (C)(D)。', '己: HCl alone is no oxidiser, so I⁻ stays colourless. 丙 (H₂O₂ in base) gives no I₂. Answer: (C)(D).'),
        L('補充：本題不考慮碘酒中的乙醇與鹼性碘液的碘仿反應。', 'Note: the iodoform reaction of the ethanol in the tincture is ignored here.')]
    }],
    tab3: [{
      id: '115-07', tag: tag(115, 7, false), ans: 'D', stem: STEM78,
      q: L('上述方程式平衡後，將係數化為最簡單整數。總係數和為多少？', 'Balance the equation with the simplest whole numbers. What is the sum of all coefficients?'),
      opts: [same('17'), same('18'), same('19'), same('20'), same('21')],
      hint: L('FeS₂ 整個單位一次失去幾個電子？Fe 和兩個 S 都要算。', 'How many electrons does one whole FeS₂ lose? Count Fe and both S.'),
      sol: [
        L('Fe：+2 → +3，失 1e⁻；兩個 S：−1 → +6，失 14e⁻。一個 FeS₂ 共失 15e⁻。', 'Fe: +2 → +3 (1e⁻); two S: −1 → +6 (14e⁻). One FeS₂ loses 15e⁻.'),
        L('N：+5 → +2，得 3e⁻，所以 NO₃⁻ 係數是 5。', 'N: +5 → +2 gains 3e⁻, so the coefficient of NO₃⁻ is 5.'),
        L('FeS₂ + 4H⁺ + 5NO₃⁻ → Fe³⁺ + 2SO₄²⁻ + 5NO + 2H₂O', 'FeS₂ + 4H⁺ + 5NO₃⁻ → Fe³⁺ + 2SO₄²⁻ + 5NO + 2H₂O'),
        L('係數和 1 + 4 + 5 + 1 + 2 + 5 + 2 = <b>20</b>。答案 (D)。', 'Sum: 1 + 4 + 5 + 1 + 2 + 5 + 2 = <b>20</b>. Answer: (D).')]
    }, {
      id: '115-08', tag: tag(115, 8, true), ans: 'AC', stem: STEM78,
      q: L('有關此反應的敘述何者正確？', 'Which statements about this reaction are correct?'),
      opts: [
        L('1 莫耳的 FeS₂ 要完全反應需消耗 8 莫耳硝酸', '1 mol FeS₂ consumes 8 mol of nitric acid'),
        L('1 莫耳的 FeS₂ 要完全反應需消耗 5 莫耳硝酸', '1 mol FeS₂ consumes 5 mol of nitric acid'),
        L('硝酸中當氧化劑的比例為 5/8', 'The fraction of nitric acid acting as oxidiser is 5/8'),
        L('硝酸中當氧化劑的比例為 5/9', 'The fraction of nitric acid acting as oxidiser is 5/9'),
        L('FeS₂ 中 Fe 的氧化數為 +4', 'The oxidation number of Fe in FeS₂ is +4')],
      hint: L('把離子式寫回分子式：生成的 Fe³⁺ 還需要硝酸根來配對。', 'Write the molecular equation: the Fe³⁺ formed also needs nitrate ions.'),
      sol: [
        L('假設酸只有硝酸：FeS₂ + 8HNO₃ → Fe(NO₃)₃ + 2H₂SO₄ + 5NO + 2H₂O。', 'With nitric acid as the only acid: FeS₂ + 8HNO₃ → Fe(NO₃)₃ + 2H₂SO₄ + 5NO + 2H₂O.'),
        L('消耗 8 mol HNO₃，(A) 對、(B) 錯。', '8 mol HNO₃ are consumed: (A) true, (B) false.'),
        L('8 mol 中有 5 mol 變成 NO（當氧化劑），3 mol 仍是硝酸根，比例 5/8：(C) 對、(D) 錯。', 'Of the 8 mol, 5 become NO (oxidiser) and 3 stay as nitrate: fraction 5/8. (C) true, (D) false.'),
        L('FeS₂ 中 Fe 是 +2、S 是 −1，(E) 錯。答案 (A)(C)。', 'In FeS₂ Fe is +2 and S is −1: (E) false. Answer: (A)(C).')]
    }, {
      id: '113-11', tag: tag(113, 11, false), ans: 'A', own: true,
      q: L('白磷具有極強的毒性，可以使用硫酸銅水溶液進行解毒，其反應式如下：P + CuSO₄ + H₂O → Cu₃P + H₃PO₄ + H₂SO₄（未平衡）。將上式平衡後得到的最簡整係數，請問反應物的係數和減去生成物的係數和為多少？',
        'White phosphorus is highly toxic and can be detoxified with copper sulfate solution: P + CuSO₄ + H₂O → Cu₃P + H₃PO₄ + H₂SO₄ (unbalanced). With the simplest whole coefficients, what is (sum of reactant coefficients) − (sum of product coefficients)?'),
      opts: [same('24'), same('20'), same('16'), same('12'), same('8')],
      hint: L('磷一部分往下（Cu₃P），一部分往上（H₃PO₄）；銅也有改變。', 'Some P goes down (Cu₃P) and some up (H₃PO₄); copper changes too.'),
      sol: [
        L('Cu₃P 中 Cu 為 +1、P 為 −3；H₃PO₄ 中 P 為 +5。', 'In Cu₃P, Cu is +1 and P is −3; in H₃PO₄, P is +5.'),
        L('生成 1 個 Cu₃P 得電子：3 個 Cu 各 1e⁻ 加 P 的 3e⁻，共 6e⁻。生成 1 個 H₃PO₄ 失 5e⁻。比例 Cu₃P：H₃PO₄ = 5：6。', 'Each Cu₃P gains 6e⁻ (3 × 1 for Cu, 3 for P); each H₃PO₄ loses 5e⁻. So Cu₃P : H₃PO₄ = 5 : 6.'),
        L('11P + 15CuSO₄ + 24H₂O → 5Cu₃P + 6H₃PO₄ + 15H₂SO₄', '11P + 15CuSO₄ + 24H₂O → 5Cu₃P + 6H₃PO₄ + 15H₂SO₄'),
        L('(11 + 15 + 24) − (5 + 6 + 15) = 50 − 26 = <b>24</b>。答案 (A)。', '(11 + 15 + 24) − (5 + 6 + 15) = 50 − 26 = <b>24</b>. Answer: (A).')]
    }],
    tab4: [{
      id: '114-19', tag: tag(114, 19, true), ans: 'BD',
      q: L('Zn 與稀 HNO₃ 反應時，若兩者消耗的莫耳數比為 4：10，且反應後生成 Zn(NO₃)₂，則反應中生成的唯一還原產物可能是？',
        'Zinc reacts with dilute HNO₃ in a mole ratio of 4 : 10, forming Zn(NO₃)₂. Which could be the only reduction product?'),
      opts: [same('NO'), same('N₂O'), same('N₂'), same('NH₄NO₃'), same('NO₂')],
      hint: L('4 mol Zn 給幾個電子？10 mol HNO₃ 裡有幾個氮只當硝酸根？', 'How many electrons do 4 mol Zn give? How many of the 10 N stay as nitrate?'),
      sol: [
        L('4Zn 失 8e⁻；4Zn(NO₃)₂ 用掉 8 個硝酸根，剩下 2 個 N 可以被還原或組成產物。', '4Zn lose 8e⁻; 4Zn(NO₃)₂ use 8 nitrate, leaving 2 N for the products.'),
        L('N₂O：兩個 N 由 +5 → +1，共得 8e⁻。4Zn + 10HNO₃ → 4Zn(NO₃)₂ + N₂O + 5H₂O，<b>成立</b>。', 'N₂O: two N go +5 → +1, gaining 8e⁻. 4Zn + 10HNO₃ → 4Zn(NO₃)₂ + N₂O + 5H₂O <b>works</b>.'),
        L('NH₄NO₃：一個 N 由 +5 → −3 得 8e⁻，另一個留作硝酸根。4Zn + 10HNO₃ → 4Zn(NO₃)₂ + NH₄NO₃ + 3H₂O，<b>成立</b>。', 'NH₄NO₃: one N goes +5 → −3 (8e⁻), the other stays nitrate. 4Zn + 10HNO₃ → 4Zn(NO₃)₂ + NH₄NO₃ + 3H₂O <b>works</b>.'),
        L('NO、N₂、NO₂ 的比例分別是 3：8、5：12、1：4，都不是 4：10。答案 (B)(D)。', 'NO, N₂ and NO₂ need ratios 3 : 8, 5 : 12 and 1 : 4, none equal to 4 : 10. Answer: (B)(D).')]
    }, {
      id: '113-06', tag: tag(113, 6, false), ans: 'D', own: true,
      q: L('所謂自身氧化還原反應為氧化及還原均在同一反應物（同一原子）發生，即：一反應物兼為還原劑及氧化劑者，請問下列自身氧化還原反應中，氧化劑及還原劑的比例各為多少？P₄ + OH⁻ + H₂O → PH₃ + H₂PO₂⁻（未平衡）',
        'In a disproportionation the same reactant (same element) is both oxidised and reduced. In this one, what fractions act as oxidiser and as reducer? P₄ + OH⁻ + H₂O → PH₃ + H₂PO₂⁻ (unbalanced)'),
      opts: [
        L('氧化劑：75%、還原劑：25%', 'Oxidiser 75%, reducer 25%'),
        L('氧化劑：50%、還原劑：50%', 'Oxidiser 50%, reducer 50%'),
        L('氧化劑：33%、還原劑：67%', 'Oxidiser 33%, reducer 67%'),
        L('氧化劑：25%、還原劑：75%', 'Oxidiser 25%, reducer 75%'),
        L('氧化劑：17%、還原劑：83%', 'Oxidiser 17%, reducer 83%')],
      hint: L('求出兩種產物中 P 的氧化數，再用電子守恆。', 'Find the oxidation number of P in each product, then balance electrons.'),
      sol: [
        L('P₄ 的 P 為 0；PH₃ 中 −3（得 3e⁻）；H₂PO₂⁻ 中 +1（失 1e⁻）。', 'P is 0 in P₄, −3 in PH₃ (gains 3e⁻) and +1 in H₂PO₂⁻ (loses 1e⁻).'),
        L('電子守恆：當氧化劑的 P：當還原劑的 P = 1：3。', 'Electron balance: P as oxidiser : P as reducer = 1 : 3.'),
        L('P₄ + 3OH⁻ + 3H₂O → PH₃ + 3H₂PO₂⁻', 'P₄ + 3OH⁻ + 3H₂O → PH₃ + 3H₂PO₂⁻'),
        L('氧化劑占 <b>25%</b>、還原劑占 <b>75%</b>。答案 (D)。', 'Oxidiser <b>25%</b>, reducer <b>75%</b>. Answer: (D).')]
    }],
    kmno4: [{
      id: '113-04', tag: tag(113, 4, true), ans: 'BE', own: true, stem: STEM46,
      q: L('利用過錳酸鉀滴定草酸鈉的氧化還原實驗中，草酸鈉溶液經量測後為 200 毫升，且使用已標定過之過錳酸鉀滴定發現共需使用 100 毫升的過錳酸鉀才達到滴定終點，請問此氧化還原反應敘述，哪些正確？',
        'In the titration, 200 mL of sodium oxalate needs 100 mL of standardised KMnO₄ to reach the end point. Which statements are correct?'),
      opts: [
        L('草酸鈉溶液濃度為 0.25M', 'The sodium oxalate is 0.25 M'),
        L('過程中共有計 0.05 莫耳電子進行轉移', '0.05 mol of electrons is transferred'),
        L('此氧化還原反應若加入氫氧化鈉水溶液會可加速其反應進行', 'Adding NaOH solution would speed up this reaction'),
        L('此反應之滴定終點為產生粉紅色 Mn²⁺(aq) 則停止滴定', 'Stop when pink Mn²⁺(aq) is produced'),
        L('產生的二氧化碳約為 2.2 公克。', 'About 2.2 g of CO₂ is produced.')],
      hint: L('先算 MnO₄⁻ 的莫耳數，再用係數比和電子數。', 'Start from the moles of MnO₄⁻, then use the ratio and the electrons.'),
      sol: [
        L('n(MnO₄⁻) = 0.1 × 0.100 = 0.010 mol。n(C₂O₄²⁻) = 0.010 × 5/2 = 0.025 mol，濃度 0.025 ÷ 0.200 = 0.125 M，(A) 錯。', 'n(MnO₄⁻) = 0.010 mol; n(C₂O₄²⁻) = 0.025 mol, so 0.125 M. (A) false.'),
        L('每個 MnO₄⁻ 得 5e⁻：0.010 × 5 = 0.05 mol，<b>(B) 對</b>。', 'Each MnO₄⁻ gains 5e⁻: 0.05 mol. <b>(B) true</b>.'),
        L('反應需要 H⁺；加鹼會中和酸、改變產物，(C) 錯。', 'The reaction needs H⁺; base would neutralise it and change the product. (C) false.'),
        L('Mn²⁺ 幾乎無色；終點的粉紅色是多出一滴的 MnO₄⁻，(D) 錯。', 'Mn²⁺ is nearly colourless; the pink at the end point is a slight excess of MnO₄⁻. (D) false.'),
        L('n(CO₂) = 0.025 × 2 = 0.05 mol，質量 2.2 g，<b>(E) 對</b>。答案 (B)(E)。', 'n(CO₂) = 0.05 mol = 2.2 g. <b>(E) true</b>. Answer: (B)(E).'),
        L('補充：題組說加熱是為了「達平衡」，實際目的是<b>加快反應速率</b>。', 'Note: the passage says heating is to reach equilibrium; its real purpose is to <b>speed up the reaction</b>.')]
    }, {
      id: '113-05', tag: tag(113, 5, false), ans: 'C', own: true, stem: STEM46,
      q: L('呈上題，若已知過錳酸根在不同的酸鹼度下的氧化力及產物不同，分別如下：(1) 酸性環境下：MnO₄⁻（紫色）→ Mn²⁺（極淡粉紅色，接近無色）(2) 中性或弱鹼環境下：MnO₄⁻（紫色）→ MnO₂（褐色）(3) 強鹼環境下：MnO₄⁻（紫色）→ MnO₄²⁻（綠色）。試問若將環境改成弱鹼或強鹼進行滴定相同的草酸鈉溶液，則所需過錳酸鉀滴定各需多少毫升？',
        'Following Q4, permanganate gives different products: (1) acid: MnO₄⁻ (purple) → Mn²⁺ (nearly colourless); (2) neutral or weakly basic: → MnO₂ (brown); (3) strongly basic: → MnO₄²⁻ (green). If the same oxalate is titrated in weak or strong base, how many mL of KMnO₄ are needed?'),
      opts: [
        L('弱鹼：60、強鹼：20', 'Weak base 60, strong base 20'),
        L('弱鹼：133、強鹼：300', 'Weak base 133, strong base 300'),
        L('弱鹼：167、強鹼：500', 'Weak base 167, strong base 500'),
        L('弱鹼：233、強鹼：666', 'Weak base 233, strong base 666'),
        L('弱鹼：333、強鹼：766。', 'Weak base 333, strong base 766')],
      hint: L('草酸根要給的電子總數不變，改變的是每個 MnO₄⁻ 收幾個。', 'The oxalate gives the same total electrons; only what each MnO₄⁻ accepts changes.'),
      sol: [
        L('要轉移的電子固定是 0.05 mol。', 'The electrons to transfer are fixed at 0.05 mol.'),
        L('弱鹼：Mn +7 → +4，每個收 3e⁻，需 0.05 ÷ 3 mol，體積 ≈ <b>167 mL</b>。', 'Weak base: +7 → +4 (3e⁻), 0.05/3 mol, about <b>167 mL</b>.'),
        L('強鹼：Mn +7 → +6，每個收 1e⁻，需 0.05 mol，體積 <b>500 mL</b>。答案 (C)。', 'Strong base: +7 → +6 (1e⁻), 0.05 mol, <b>500 mL</b>. Answer: (C).')]
    }],
    iodine: [{
      id: '114-14', tag: tag(114, 14, false), ans: 'A', stem: STEM1415,
      q: L('在某次測量中，滴加 4 號試劑 12 滴後水由棕色變成無色，假設 4 號試劑中有效物質濃度為 0.05M，每滴體積為 0.05mL，請問水樣中的溶氧量為多少 mg/L？',
        'In one test, 12 drops of reagent 4 turn the water from brown to colourless. Reagent 4 is 0.05 M and each drop is 0.05 mL. What is the DO in mg/L?'),
      opts: [same('8'), same('16'), same('32'), same('64'), same('128')],
      hint: L('1 mol O₂ 最後對應幾 mol S₂O₃²⁻？水樣到底是多少 mL？', 'How many mol of S₂O₃²⁻ match 1 mol O₂? And what is the real sample volume?'),
      sol: [
        L('n(S₂O₃²⁻) = 0.05 M × (12 × 0.05 mL) = 0.030 mmol。', 'n(S₂O₃²⁻) = 0.05 M × (12 × 0.05 mL) = 0.030 mmol.'),
        L('n(O₂) = 0.030 ÷ 4 = 0.0075 mmol，質量 0.0075 × 32 = 0.24 mg。', 'n(O₂) = 0.030 ÷ 4 = 0.0075 mmol, i.e. 0.24 mg.'),
        L('氧氣在步驟 (2) 裝滿時就固定成沉澱，水樣是<b>整瓶 30 mL</b>；後來吸掉的是上層液，不是沉澱。', 'The oxygen was fixed when the bottle was full, so the sample is the <b>whole 30 mL</b>; only clear liquid was removed later.'),
        L('0.24 mg ÷ 0.030 L = <b>8 mg/L</b>。答案 (A)。', '0.24 mg ÷ 0.030 L = <b>8 mg/L</b>. Answer: (A).')]
    }, {
      id: '114-15', tag: tag(114, 15, true), ans: 'ABD', stem: STEM1415,
      q: L('關於本實驗的相關敘述，請問下列何者正確？', 'Which statements about this experiment are correct?'),
      opts: [
        L('步驟 (1) 中氧氣被 Mn²⁺ 還原為 MnO₂', 'In step (1) O₂ is reduced by Mn²⁺, giving MnO₂'),
        L('步驟 (2) 加至滿杯主要是為了避免空氣接觸到待測水樣', 'Filling the bottle in step (2) mainly keeps air away from the sample'),
        L('步驟 (3) 水溶液變為棕色應為產生 Mn²⁺ 所致', 'The brown colour in step (3) is due to Mn²⁺'),
        L('3 號試劑可能為 H₂SO₄', 'Reagent 3 could be H₂SO₄'),
        L('S₂O₃²⁻ 在反應過程中擔任氧化劑。', 'S₂O₃²⁻ acts as an oxidiser.')],
      hint: L('對照三條方程式，看每一步誰得電子、哪一步需要 H⁺。', 'Use the three equations: who gains electrons, and which step needs H⁺?'),
      sol: [
        L('(A) O₂ 得電子被還原，提供電子的是 Mn²⁺，同時生成 MnO₂。官方判為<b>對</b>（更嚴謹的說法：O₂ 被 Mn²⁺ 還原，Mn²⁺ 被氧化為 MnO₂）。', '(A) O₂ is reduced by Mn²⁺, which is itself oxidised to MnO₂. The key counts it <b>true</b> (strictly, the MnO₂ comes from Mn²⁺).'),
        L('(B) 滿杯蓋緊，空氣中的氧就進不去，<b>對</b>。', '(B) A full, capped bottle lets no oxygen in: <b>true</b>.'),
        L('(C) 棕色是 I₃⁻，Mn²⁺ 幾乎無色，錯。', '(C) The brown colour is I₃⁻; Mn²⁺ is nearly colourless: false.'),
        L('(D) 第二式需要 H⁺，3 號試劑可以是硫酸，<b>對</b>。', '(D) The second equation needs H⁺, so sulfuric acid fits: <b>true</b>.'),
        L('(E) S₂O₃²⁻ 變成 S₄O₆²⁻，S 的平均氧化數上升，是還原劑，錯。答案 (A)(B)(D)。', '(E) S₂O₃²⁻ → S₄O₆²⁻ raises the average oxidation number of S: it is a reducer. False. Answer: (A)(B)(D).')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const esc = s => s;

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    h += `<p>${esc(t(q.q))}</p>`;
    if (q.table) {
      h += '<div class="cmp-wrap"><table class="cmp">' + q.table[lang()].map((r, i) =>
        '<tr>' + r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';
    }
    if (q.figure) h += q.figure();
    if (q.opts.length) {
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
        msg = (ok ? tr('答對了！', 'Correct! ') : tr('正確答案：', 'Answer: ')) + (ok ? '' : q.ans.split('').join('、'));
      }
      h += `<span class="exq-result" role="status">${msg}</span>`;
    }
    h += `<details><summary>${tr('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${tr('看解析', 'Show solution')}</summary>`;
    if (q.answer) h += `<p><b>${t(q.answer)}</b></p>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${tr('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${tr('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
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
      if (q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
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
  window.HSC22Exam = {data: DATA, render};
  render();
})();
