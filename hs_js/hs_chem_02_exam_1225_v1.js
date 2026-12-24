/* 化2 莫耳與化學計量：臺中一中科學班考題解析卡（原題、五選項、含多選）。本檔是高中考題卡樣板。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const table = rows => ({zh: rows.zh, en: rows.en, type: 'table'});

  const graph = () => {
    const X = n => 80 + n * 100, Y = n => 470 - n * 80;
    let s = '<svg viewBox="0 0 660 520" role="img" aria-label="n(O2) - n(X)">';
    for (let i = 0; i <= 5; i++) {
      s += `<path d="M${X(i)} ${Y(0)}V${Y(5)}M${X(0)} ${Y(i)}H${X(5)}" stroke="#a3b8b0" stroke-opacity=".3" stroke-dasharray="5 5" fill="none"/>`;
      s += `<text x="${X(i)}" y="500">${i}</text>` + (i ? `<text x="52" y="${Y(i) + 8}">${i}</text>` : '');
    }
    s += `<path d="M${X(0)} ${Y(5) - 10}V${Y(0)}H${X(5) + 10}" stroke="#f6f3ea" stroke-width="3" fill="none"/>`;
    s += `<path d="M${X(0)} ${Y(0)}L${X(2)} ${Y(5)}" stroke="#ff8040" stroke-width="5"/>`;
    s += `<path d="M${X(0)} ${Y(0)}L${X(5)} ${Y(5)}" stroke="#ffe066" stroke-width="5"/>`;
    s += `<path d="M${X(0)} ${Y(0)}L${X(5)} ${Y(2.5)}" stroke="#4dd2ff" stroke-width="5"/>`;
    s += `<text x="${X(2) - 72}" y="${Y(4)}">B</text><text x="${X(5) + 24}" y="${Y(5) + 8}">C</text><text x="${X(5) + 24}" y="${Y(2.5) + 8}">A</text>`;
    s += '<text x="92" y="36">n(O₂) / mol</text><text x="610" y="476">n(X)</text></svg>';
    return s;
  };

  const PERC = L(
    '過碳酸鈉具有去汙、除味、殺菌和漂白等功效，用途廣泛且不會汙染環境。某生嘗試自己合成過碳酸鈉，他秤取 1.0 莫耳碳酸鈉粉末加入 1.0 公升濃度為 34% 的過氧化氫溶液（比重 1.11）中，靜置一段時間後，待結晶析出並過濾，即產生過碳酸鈉固體（2Na₂CO₃·3H₂O₂）。<br>反應式 (I)：2Na₂CO₃ + 3H₂O₂ → 2Na₂CO₃·3H₂O₂<br>溶於水的反應式 (II)：2Na₂CO₃·3H₂O₂ → 4Na⁺ + 2CO₃²⁻ + 3H₂O + 3/2 O₂',
    'Sodium percarbonate cleans, deodorises, disinfects and bleaches. A student adds 1.0 mol of Na₂CO₃ powder to 1.0 L of 34% H₂O₂ solution (specific gravity 1.11), waits for crystals, and filters off sodium percarbonate (2Na₂CO₃·3H₂O₂).<br>(I) 2Na₂CO₃ + 3H₂O₂ → 2Na₂CO₃·3H₂O₂<br>(II) in water: 2Na₂CO₃·3H₂O₂ → 4Na⁺ + 2CO₃²⁻ + 3H₂O + 3/2 O₂');

  const DATA = {
    tab1: [{
      id: '114-07', tag: L('114 學年度｜化學科第 7 題', '114 · Chemistry Q7'), ans: 'D',
      q: L('某化合物由碳、氫、氮三種元素組成，已知其一個分子中含有 10 個原子，且一個分子共有 26 個電子，試問此化合物 10 個分子重約多少克？',
        'A compound of C, H and N has 10 atoms and 26 electrons per molecule. About how much do 10 molecules weigh?'),
      opts: ['7.5×10⁻²³ g', '9.7×10⁻²³ g', '4.8×10⁻²² g', '7.5×10⁻²² g', '9.7×10⁻²² g'].map(same),
      hint: L('中性分子的電子數＝各原子的原子序總和。C 為 6、H 為 1、N 為 7。', 'Electrons in a neutral molecule equal the sum of atomic numbers: C 6, H 1, N 7.'),
      sol: [
        L('設分子式 CₓHᵧN<sub>z</sub>：x + y + z = 10，6x + y + 7z = 26。', 'Let CₓHᵧN<sub>z</sub>: x + y + z = 10 and 6x + y + 7z = 26.'),
        L('兩式相減得 5x + 6z = 16，正整數解只有 x = 2、z = 1，故 y = 7：分子式 C₂H₇N。', 'Subtracting gives 5x + 6z = 16; the only positive solution is x = 2, z = 1, so y = 7: C₂H₇N.'),
        L('分子量 = 24 + 7 + 14 = 45。10 個分子的質量 = 45 × 10 ÷ (6×10²³) = <b>7.5×10⁻²² g</b>。', 'M = 45. Mass of 10 molecules = 45 × 10 ÷ (6×10²³) = <b>7.5×10⁻²² g</b>.')]
    }],
    tab2: [{
      id: '112-05', tag: L('112 學年度｜化學科第 5 題', '112 · Chemistry Q5'), ans: 'B',
      q: L('吸菸有害健康，點燃的香菸會產生尼古丁、焦油及一氧化碳等有害物質。尼古丁是導致菸癮的主要原因，並會使心跳加快、血壓上升。已知尼古丁的組成百分比為 C：74.1%、H：8.6%，其餘為 N，若尼古丁的莫耳質量為 162 克，則一個尼古丁分子中的氮原子個數為多少？',
        'Smoking harms health. Nicotine causes addiction, raises heart rate and blood pressure. It is 74.1% C and 8.6% H by mass, the rest N, with molar mass 162 g. How many N atoms are in one molecule?'),
      opts: ['1', '2', '3', '4', '5'].map(same),
      hint: L('不必先求分子式，直接算 1 莫耳尼古丁裡有幾克氮。', 'No formula needed: find the grams of nitrogen in 1 mol.'),
      sol: [
        L('氮的百分比 = 100 − 74.1 − 8.6 = 17.3%。', 'Nitrogen percentage = 100 − 74.1 − 8.6 = 17.3%.'),
        L('1 莫耳尼古丁含氮 162 × 17.3% ≈ 28 g。', '1 mol contains 162 × 17.3% ≈ 28 g of N.'),
        L('28 ÷ 14 = <b>2</b>，即一個分子有 2 個氮原子。', '28 ÷ 14 = <b>2</b> nitrogen atoms per molecule.')]
    }, {
      id: '115-01', tag: L('115 學年度｜化學科第 1 題', '115 · Chemistry Q1'), ans: 'C',
      stem: L('題組：碳酸鎂在攀岩運動中常被用作止滑粉，以吸收汗水並增加摩擦力，然而市售碳酸鎂粉末常含有少量結晶水。（原子量 Mg = 24）',
        'Context: climbers use magnesium carbonate as chalk to absorb sweat; commercial powder often contains water of crystallisation. (Mg = 24)'),
      q: L('小中取某含有結晶水的碳酸鎂 MgCO₃·nH₂O 樣品 2.76 克進行加熱分解，當溫度升高到 200℃ 時樣品完全失去結晶水，剩餘固體質量為 1.68 克。試求出 n = ？',
        'A 2.76 g sample of MgCO₃·nH₂O is heated. At 200 °C all water of crystallisation is gone and 1.68 g of solid remains. Find n.'),
      opts: ['1', '2', '3', '4', '5'].map(same),
      hint: L('減少的質量就是水。', 'The mass lost is water.'),
      sol: [
        L('MgCO₃ 式量 = 84，1.68 g 是 0.02 mol。', 'M(MgCO₃) = 84, so 1.68 g is 0.02 mol.'),
        L('水的質量 = 2.76 − 1.68 = 1.08 g，即 1.08 ÷ 18 = 0.06 mol。', 'Water = 2.76 − 1.68 = 1.08 g = 0.06 mol.'),
        L('n = 0.06 ÷ 0.02 = <b>3</b>。', 'n = 0.06 ÷ 0.02 = <b>3</b>.')]
    }],
    tab3: [{
      id: '113-17', tag: L('113 學年度｜化學科第 17 題（多選）', '113 · Chemistry Q17 (multiple)'), ans: 'BC', own: true,
      q: L('已知甲和乙兩種物質可以完全反應生成丙和丁，其反應式為：甲＋3 乙→2 丙＋丁。在適當的條件下使其充分反應，經過一段時間後，測得相關資料如表所示，下列敘述，何者正確？',
        'Substances A and B react completely: A + 3B → 2C + D. After some time the data below were measured. Which statements are correct?'),
      table: {
        zh: [['物質', '甲', '乙', '丙', '丁'], ['反應前質量 (g)', '50', '30', '5', '15'], ['反應後質量 (g)', '15', '0', '45', '？']],
        en: [['Substance', 'A', 'B', 'C', 'D'], ['Mass before (g)', '50', '30', '5', '15'], ['Mass after (g)', '15', '0', '45', '?']]
      },
      opts: [L('表格中的「？」＝25', '“?” = 25'), L('表格中的「？」＝40', '“?” = 40'),
        L('分子量比－甲：乙：丙：丁＝7：2：4：5', 'Molar mass ratio A:B:C:D = 7:2:4:5'),
        L('分子量比－甲：乙：丙：丁＝3：2：2：5', 'Molar mass ratio A:B:C:D = 3:2:2:5'),
        L('將 14 克的甲與 18 克的乙混合後充分反應，可以得到 20 克的丙', '14 g of A with 18 g of B gives 20 g of C')],
      hint: L('先算每種物質「改變了」多少克，再用質量守恆。', 'Find how many grams each substance changed, then use mass conservation.'),
      sol: [
        L('甲消耗 35 g、乙消耗 30 g、丙生成 40 g；由質量守恆，丁生成 35 + 30 − 40 = 25 g，「？」= 15 + 25 = <b>40</b>。', 'A used 35 g, B used 30 g, C formed 40 g; so D formed 25 g and “?” = 15 + 25 = <b>40</b>.'),
        L('分子量比 = 質量 ÷ 係數：35/1：30/3：40/2：25/1 = <b>7：2：4：5</b>。', 'Molar mass ratio = mass ÷ coefficient: 35 : 10 : 20 : 25 = <b>7:2:4:5</b>.'),
        L('反應質量比 甲：乙 = 35：30 = 7：6。14 g 甲只需 12 g 乙（乙過量），生成丙 14 × 40/35 = 16 g，不是 20 g。', 'Reacting mass ratio A:B = 7:6. 14 g of A needs only 12 g of B and gives 16 g of C, not 20 g.')]
    }],
    tab4: [{
      id: '114-18', tag: L('114 學年度｜化學科第 18 題（多選）', '114 · Chemistry Q18 (multiple)'), ans: 'BE',
      q: L('有一化學反應式：a 甲(aq) + b 乙(aq) → c 丙(s)，其中甲、乙、丙為三種化合物代號，a、b、c 為平衡係數。若以 1M 甲溶液和 2M 乙溶液進行多次反應，得到附表的數據。根據表中的數據，試問下列敘述，哪些正確？',
        'a A(aq) + b B(aq) → c C(s). Reactions of 1 M A with 2 M B gave the data below. Which statements are correct?'),
      table: {
        zh: [['次別', '1M 甲 (mL)', '2M 乙 (mL)', '丙沉澱 (g)'], ['實驗一', '10', '3', '0.40'], ['實驗二', '10', '6', '0.80'], ['實驗三', '10', '9', '1.00'], ['實驗四', '10', '12', '1.00']],
        en: [['Run', '1 M A (mL)', '2 M B (mL)', 'C solid (g)'], ['1', '10', '3', '0.40'], ['2', '10', '6', '0.80'], ['3', '10', '9', '1.00'], ['4', '10', '12', '1.00']]
      },
      opts: [L('實驗一至三的三個實驗中，乙均先用盡', 'B runs out first in all of runs 1–3'),
        L('7.5 mL 的乙溶液，恰可與 10 mL 甲溶液完全反應', '7.5 mL of B exactly reacts with 10 mL of A'),
        L('甲、乙的係數比 a：b＝3：2', 'a : b = 3 : 2'),
        L('若改用 0.3M 甲溶液 20 mL，則需 2M 乙溶液 2 mL，才能恰好完全反應', '20 mL of 0.3 M A needs exactly 2 mL of 2 M B'),
        L('若取足夠的 2M 乙溶液與 20 mL 的 0.3M 甲溶液完全反應，則可得 0.6 g 的丙沉澱', 'Excess 2 M B with 20 mL of 0.3 M A gives 0.6 g of C')],
      hint: L('實驗一、二每加 3 mL 乙多 0.40 g。要幾 mL 才會到 1.00 g？', 'Each 3 mL of B adds 0.40 g. How many mL reach 1.00 g?'),
      sol: [
        L('0.40 g 對 3 mL 乙，故 1.00 g 對應 <b>7.5 mL</b> 乙，此時恰好反應。實驗三的乙（9 mL）已過量，是甲先用盡。', '1.00 g needs <b>7.5 mL</b> of B. In run 3 (9 mL) B is already in excess, so A runs out.'),
        L('甲 10 mmol 對乙 2 × 7.5 = 15 mmol，a：b = 2：3。', 'A 10 mmol reacts with B 15 mmol: a : b = 2 : 3.'),
        L('0.3M × 20 mL = 6 mmol 甲，需乙 9 mmol = 4.5 mL，不是 2 mL。', '6 mmol of A needs 9 mmol of B = 4.5 mL, not 2 mL.'),
        L('10 mmol 甲得 1.00 g，6 mmol 甲得 <b>0.60 g</b>。', '10 mmol of A gives 1.00 g, so 6 mmol gives <b>0.60 g</b>.')]
    }, {
      id: '113-15', tag: L('113 學年度｜化學科第 15 題', '113 · Chemistry Q15'), ans: 'C', own: true,
      q: L('有甲、乙、丙等三個燒杯，甲燒杯盛有氯化鈣溶液、乙燒杯盛有氫氧化鈉溶液、丙燒杯盛有鹽酸，此三燒杯的重量完全相同。今將質量相同的粉末 X 分別倒入甲、乙、丙等三個燒杯中，已知粉末 X 為限量試劑，待粉末 X 反應完全後，重新將三個燒杯進行秤重，此時三燒杯的重量大小為甲＞乙＞丙，則粉末 X 可能為下列何種物質？',
        'Three beakers of equal weight hold CaCl₂ solution (P), NaOH solution (Q) and hydrochloric acid (R). Equal masses of powder X, the limiting reagent, are added to each. Afterwards the weights are P > Q > R. What could X be?'),
      opts: [L('碳酸鈉', 'Sodium carbonate'), L('碳酸氫鈉', 'Sodium hydrogencarbonate'), L('碳酸氫銨', 'Ammonium hydrogencarbonate'), L('硫酸銨', 'Ammonium sulfate'), L('碳酸鈣', 'Calcium carbonate')],
      hint: L('燒杯敞口：跑掉的氣體愈多，秤起來愈輕。', 'The beakers are open: the more gas escapes, the lighter the beaker.'),
      sol: [
        L('最後重量 = 原重 + X 的質量 − 逸出氣體的質量。甲 > 乙 > 丙表示逸出量：甲 < 乙 < 丙。', 'Final weight = start + mass of X − gas lost, so gas lost must be P < Q < R.'),
        L('NH₄HCO₃：甲中不放氣體；乙中遇 NaOH 放出 NH₃（每莫耳 17 g）；丙中遇鹽酸放出 CO₂（每莫耳 44 g），符合，選 <b>C</b>。', 'NH₄HCO₃: no gas in P; NH₃ (17 g/mol) leaves Q; CO₂ (44 g/mol) leaves R. So choose <b>C</b>.'),
        L('本題按「NH₃ 完全逸出」的理想情況判斷。其他選項都至少有兩杯逸出量相同，或順序不符。', 'This assumes all NH₃ escapes. Every other option leaves two beakers equal or in the wrong order.')]
    }, {
      id: '111-01', tag: L('111 學年度｜化學科第 1 題', '111 · Chemistry Q1'), ans: 'C', stem: PERC,
      q: L('根據以上關於過碳酸鈉的敘述及方程式，請判斷下列五項陳述，何者正確？', 'Based on the description and equations, which statement is correct?'),
      opts: [L('過碳酸鈉溶於水呈中性', 'Its solution is neutral'), L('過碳酸鈉是一種混合物', 'It is a mixture'),
        L('在硬水中置入過碳酸鈉粉末可使硬水軟化', 'Adding the powder softens hard water'),
        L('過碳酸鈉因為含有碳酸鈉所以屬於一種強氧化劑', 'It is a strong oxidiser because it contains Na₂CO₃'),
        L('過碳酸鈉是一種含有結晶水的物質', 'It contains water of crystallisation')],
      hint: L('看反應式 (II)：溶於水後放出哪些離子？', 'Look at equation (II): which ions are released?'),
      sol: [
        L('溶於水產生 CO₃²⁻，它會和硬水中的 Ca²⁺、Mg²⁺ 生成沉澱，使硬水軟化，選 <b>C</b>。', 'CO₃²⁻ precipitates Ca²⁺ and Mg²⁺, softening the water: <b>C</b>.'),
        L('CO₃²⁻ 使溶液呈鹼性；它有固定組成；氧化力來自 H₂O₂；晶體中結合的是 H₂O₂ 而不是 H₂O。', 'The solution is basic; the composition is fixed; oxidising power comes from H₂O₂; the crystal holds H₂O₂, not H₂O.')]
    }, {
      id: '111-02', tag: L('111 學年度｜化學科第 2 題', '111 · Chemistry Q2'), ans: 'D', stem: PERC,
      q: L('某生實驗完畢後，計算出過碳酸鈉晶體的產率為 80%，請問該反應產生的過碳酸鈉晶體共有多少克？（H = 1，C = 12，O = 16，Na = 23）',
        'The yield of sodium percarbonate crystals is 80%. How many grams were made? (H = 1, C = 12, O = 16, Na = 23)'),
      opts: ['1539.2', '251.2', '166.4', '125.6', '83.2'].map(same),
      hint: L('兩種反應物都給了量，先找限量試劑。', 'Both reactants are given: find the limiting one first.'),
      sol: [
        L('H₂O₂：1000 mL × 1.11 × 34% ≈ 377 g ≈ 11.1 mol，遠多於需要量，所以 Na₂CO₃（1.0 mol）是限量試劑。', 'H₂O₂ is about 11.1 mol, far in excess, so Na₂CO₃ (1.0 mol) is limiting.'),
        L('2 mol Na₂CO₃ 生成 1 mol 2Na₂CO₃·3H₂O₂，故理論產量 0.5 mol；式量 314，即 157 g。', 'Theoretical yield is 0.5 mol of product (M = 314), i.e. 157 g.'),
        L('157 × 80% = <b>125.6 g</b>。', '157 × 80% = <b>125.6 g</b>.')]
    }],
    tab5: [{
      id: '114-01', tag: L('114 學年度｜化學科第 1 題', '114 · Chemistry Q1'), ans: 'E', figure: graph,
      q: L('下圖的橫座標表示可燃氣體 X（X = A、B、C）在完全燃燒時所消耗的莫耳數，縱座標則表示其完全燃燒時消耗的氧氣莫耳數。已知 A 和 B 是兩種可燃氣體，而 C 為 A 與 B 的混合氣體。請根據圖中的數據，求出 C 氣體中 A 與 B 的莫耳數比（n<sub>A</sub>：n<sub>B</sub>）為何？',
        'The graph shows moles of O₂ used against moles of gas X burned (X = A, B, C). C is a mixture of A and B. Find n<sub>A</sub> : n<sub>B</sub> in C.'),
      opts: ['1：1', '2：1', '1：2', '1：3', '3：1'].map(same),
      hint: L('斜率就是「1 莫耳氣體要用幾莫耳氧」。', 'Each slope is the moles of O₂ per mole of gas.'),
      sol: [
        L('由圖：A 每莫耳耗氧 0.5，B 耗氧 2.5，C 耗氧 1。', 'From the graph: A uses 0.5, B uses 2.5 and C uses 1 mol of O₂ per mole.'),
        L('設 C 中 A 的莫耳分率為 a：0.5a + 2.5(1 − a) = 1，得 a = 0.75。', 'Let the mole fraction of A be a: 0.5a + 2.5(1 − a) = 1, so a = 0.75.'),
        L('n<sub>A</sub>：n<sub>B</sub> = 0.75：0.25 = <b>3：1</b>。', 'n<sub>A</sub> : n<sub>B</sub> = <b>3 : 1</b>.')]
    }, {
      id: '115-06', tag: L('115 學年度｜化學科第 6 題', '115 · Chemistry Q6'), ans: 'B',
      q: L('小中想分析某鋁鎂合金的成分比例，已知鋁和鎂都可以和鹽酸反應產生氫氣（未平衡反應式如式 1 和式 2）。如果用等重量的純鎂片和鋁鎂合金，分別和過量的鹽酸反應，再測量在相同條件下所收集到的氫氣體積比，應可決定出其成分比例。若所測得的氫氣體積比（純鎂：鋁鎂合金）為 5：6，則該合金（只含鋁和鎂）中，鎂所占的重量百分比為何？（Mg = 24，Al = 27）<br>式 1：Al(s) + HCl(aq) → AlCl₃(aq) + H₂(g)<br>式 2：Mg(s) + HCl(aq) → MgCl₂(aq) + H₂(g)',
        'Equal masses of pure Mg and of an Al–Mg alloy react with excess HCl. Under the same conditions the H₂ volumes (Mg : alloy) are 5 : 6. What is the mass percentage of Mg in the alloy? (Mg = 24, Al = 27)<br>(1) Al(s) + HCl(aq) → AlCl₃(aq) + H₂(g)<br>(2) Mg(s) + HCl(aq) → MgCl₂(aq) + H₂(g)  (unbalanced)'),
      opts: ['20', '40', '60', '70', '80'].map(same),
      hint: L('先平衡：1 mol Mg 放出 1 mol H₂，1 mol Al 放出 1.5 mol H₂。同條件下體積比＝莫耳數比。', 'Balance first: 1 mol Mg gives 1 mol H₂; 1 mol Al gives 1.5 mol H₂.'),
      sol: [
        L('各取 1 g。純鎂放出 1/24 mol H₂。', 'Take 1 g of each. Pure Mg gives 1/24 mol H₂.'),
        L('合金中鎂 x g、鋁 (1 − x) g：x/24 + (1 − x)/27 × 1.5 = x/24 + (1 − x)/18。', 'Alloy with x g Mg: H₂ = x/24 + (1 − x)/18.'),
        L('此值 = (6/5) × (1/24) = 1/20。兩邊乘 72：3x + 4(1 − x) = 3.6，x = 0.4，即 <b>40%</b>。', 'Set equal to (6/5)(1/24) = 1/20: 3x + 4(1 − x) = 3.6, x = 0.4, i.e. <b>40%</b>.')]
    }, {
      id: '112-09', tag: L('112 學年度｜化學科第 9 題（多選）', '112 · Chemistry Q9 (multiple)'), ans: 'BCE',
      q: L('某些只含 C、H、O 三種元素的有機化合物，當 1 莫耳的該化合物完全燃燒時，所需氧的莫耳數及所產生水的莫耳數，均與 1 莫耳的甲烷完全燃燒時相同。下列化合物中，哪些能滿足上述條件？',
        'For some compounds of C, H and O, burning 1 mol needs the same O₂ and gives the same water as burning 1 mol of methane. Which qualify?'),
      opts: ['HCOOH', 'HCOOCH₃', 'CH₃COOH', 'C₂H₅COOH', 'H₂C(COOH)₂'].map(same),
      hint: L('甲烷：CH₄ + 2O₂ → CO₂ + 2H₂O。先用水量篩選 H 原子數。', 'CH₄ + 2O₂ → CO₂ + 2H₂O. Screen by the number of H atoms first.'),
      sol: [
        L('要生成 2 mol 水，分子須含 4 個 H：B、C（C₂H₄O₂）與 E（C₃H₄O₄）。', 'Two moles of water need 4 H atoms: B, C (C₂H₄O₂) and E (C₃H₄O₄).'),
        L('耗氧 = x + y/4 − z/2：C₂H₄O₂ 為 2 + 1 − 1 = 2；C₃H₄O₄ 為 3 + 1 − 2 = 2。', 'O₂ = x + y/4 − z/2: 2 for C₂H₄O₂ and 2 for C₃H₄O₄.'),
        L('故選 <b>B、C、E</b>。', 'Choose <b>B, C and E</b>.')]
    }, {
      id: '112-N1', tag: L('112 學年度｜化學科非選第 1 題', '112 · Chemistry written Q1'), ans: '', own: true,
      q: L('取若干量的硫化氫（H₂S）經燃燒後得 SO₂、SO₃ 及水蒸氣之混合氣體共 73.6 克，將此混合氣體通過裝有無水硫酸銅的 U 型管完全吸收水蒸氣後，U 型管內皆變為五水合硫酸銅且質量為 40.0 克，則燃燒後之混合氣體含 SO₂ 的重量有若干克？（沒有計算過程不給分）',
        'Burning H₂S gives 73.6 g of SO₂, SO₃ and water vapour. Anhydrous CuSO₄ in a U-tube absorbs all the water and becomes 40.0 g of CuSO₄·5H₂O. What mass of SO₂ is in the mixture? (Show your work.)'),
      opts: [], answer: L('SO₂ 質量為 19.2 g', 'Mass of SO₂ = 19.2 g'),
      hint: L('40.0 g 是「吸水後的晶體」總質量，不是水的質量。', '40.0 g is the mass of the hydrated crystals, not of the water.'),
      sol: [
        L('CuSO₄·5H₂O 式量 250，40.0 g = 0.16 mol，含水 0.16 × 5 = 0.8 mol = 14.4 g。', 'M = 250, so 40.0 g = 0.16 mol, holding 0.8 mol (14.4 g) of water.'),
        L('H₂S 有 2 個 H，故 H₂S 為 0.8 mol，硫原子也是 0.8 mol。', 'Each H₂S gives one H₂O, so H₂S = S = 0.8 mol.'),
        L('SO₂ + SO₃ = 73.6 − 14.4 = 59.2 g。設 SO₂ 有 n mol：64n + 80(0.8 − n) = 59.2，n = 0.3。', 'SO₂ + SO₃ = 59.2 g. 64n + 80(0.8 − n) = 59.2, so n = 0.3.'),
        L('SO₂ 質量 = 0.3 × 64 = <b>19.2 g</b>。', 'Mass of SO₂ = 0.3 × 64 = <b>19.2 g</b>.')]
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
  window.HSC02Exam = {data: DATA, render};
  render();
})();
