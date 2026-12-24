// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_chem_08',{
    '#sub-kelvin':[
      q('定壓下的氣體，0°C 時體積 273 mL，27°C 時體積是多少？','A gas at constant pressure is 273 mL at 0°C. What is its volume at 27°C?',
        ['300 mL', '273 mL', '327 mL', '546 mL'],0,
        'V 與 T（K）成正比。','V is proportional to T (K).',
        'V = 273 × 300 / 273 = 300 mL。','V = 273 × 300 / 273 = 300 mL.'),
      q('一氣體在 27°C 時 6 L，定壓升溫到 327°C，體積是多少？','A gas is 6 L at 27°C. At constant pressure it is heated to 327°C. What is the volume?',
        ['12 L', '6.5 L', '8 L', '72 L'],0,
        '先把溫度換成 K。','Convert the temperatures to kelvin first.',
        '300 K 變成 600 K，T 加倍，V 也加倍為 12 L。','300 K becomes 600 K, so T doubles and V doubles to 12 L.'),
      q('★ 定容氣體溫度計在水的三相點壓力為 1.00 atm，量某物時壓力為 1.10 atm，溫度約是多少？','★ A constant-volume thermometer reads 1.00 atm at the triple point of water and 1.10 atm for a sample. About what temperature is that?',
        ['300 K', '273 K', '250 K', '330 K'],0,
        'T = 273.16 × P / P_tp。','T = 273.16 × P / P_tp.',
        'T = 273.16 × 1.10 ≈ 300 K。','T = 273.16 × 1.10 ≈ 300 K.')
    ],
    '#tab1':[
      q('4 L、1 atm 的氣體等溫壓縮到 1 L，壓力變成多少？','A gas at 4 L and 1 atm is compressed isothermally to 1 L. What is the new pressure?',
        ['4 atm', '2 atm', '0.25 atm', '8 atm'],0,
        'P V 是定值。','P V is constant.',
        '1 × 4 = P × 1，P = 4 atm。','1 × 4 = P × 1, so P = 4 atm.'),
      q('水深 20 m 處的氣泡體積為 10 mL，浮到水面時（1 atm）約為多少？取每 10 m 為 1 atm。','A bubble is 10 mL at 20 m depth. About what volume does it have at the surface (1 atm)? Use 1 atm per 10 m.',
        ['30 mL', '20 mL', '10 mL', '40 mL'],0,
        '20 m 深的總壓是 3 atm。','The total pressure at 20 m is 3 atm.',
        '3 × 10 = 1 × V，V = 30 mL。','3 × 10 = 1 × V, so V = 30 mL.'),
      q('★ 1 mol 理想氣體 300 K 等溫膨脹到體積變成 4 倍，作功約是多少？取 R = 8.31。','★ 1 mol of ideal gas expands isothermally at 300 K to four times its volume. About how much work does it do? Take R = 8.31.',
        ['3.46 kJ', '2.49 kJ', '1.73 kJ', '9.97 kJ'],0,
        'W = nRT ln(V₂/V₁)。','W = nRT ln(V₂/V₁).',
        'W = 8.31 × 300 × ln4 ≈ 3456 J ≈ 3.46 kJ。','W = 8.31 × 300 × ln 4 ≈ 3456 J ≈ 3.46 kJ.')
    ],
    '#sub-charles':[
      q('一個剛性容器內氣體 2.0 atm、300 K，加熱到 450 K，壓力是多少？','Gas in a rigid tank is 2.0 atm at 300 K. It is heated to 450 K. What is the pressure?',
        ['3.0 atm', '2.5 atm', '4.5 atm', '1.3 atm'],0,
        '定容時 P 與 T 成正比。','At constant volume P is proportional to T.',
        'P = 2.0 × 450 / 300 = 3.0 atm。','P = 2.0 × 450 / 300 = 3.0 atm.'),
      q('定壓下氣體的溫度由 27°C 升到 54°C，體積約變成原來的幾倍？','At constant pressure a gas is heated from 27°C to 54°C. About how many times larger is the volume?',
        ['1.09 倍', '2.00 倍', '1.50 倍', '1.90 倍'],0,
        '先換成 K 再相除。','Convert to kelvin before dividing.',
        '327 / 300 ≈ 1.09 倍。','327 / 300 ≈ 1.09.'),
      q('★ 理想氣體在 300 K 定壓下，體積膨脹係數 α = 1/V · dV/dT 約是多少？','★ For an ideal gas at 300 K and constant pressure, about what is the volume expansion coefficient α = (1/V) dV/dT?',
        ['3.3×10⁻³ 每 K', '3.7×10⁻³ 每 K', '1.0×10⁻² 每 K', '3.3×10⁻² 每 K'],0,
        'α = 1/T。','α = 1/T.',
        'α = 1/300 ≈ 3.3×10⁻³ 每 K。','α = 1/300 ≈ 3.3×10⁻³ per K.')
    ],
    '#tab3':[
      q('1 mol 理想氣體在 1 atm、300 K 的體積約是多少？取 R = 0.082。','About what volume does 1 mol of ideal gas occupy at 1 atm and 300 K? Take R = 0.082.',
        ['24.6 L', '22.4 L', '12.3 L', '30.0 L'],0,
        'V = nRT / P。','V = nRT / P.',
        'V = 0.082 × 300 / 1 = 24.6 L。','V = 0.082 × 300 / 1 = 24.6 L.'),
      q('6.0 L 的容器裝了 0.50 mol 氣體，溫度 300 K，壓力約是多少？取 R = 0.082。','A 6.0 L container holds 0.50 mol of gas at 300 K. About what is the pressure? Take R = 0.082.',
        ['2.1 atm', '1.2 atm', '4.1 atm', '0.5 atm'],0,
        'P = nRT / V。','P = nRT / V.',
        'P = 0.50 × 0.082 × 300 / 6.0 = 2.05 ≈ 2.1 atm。','P = 0.50 × 0.082 × 300 / 6.0 = 2.05 ≈ 2.1 atm.'),
      q('1 atm、300 K 下，哪一種氣體的密度最大？','At 1 atm and 300 K, which gas has the greatest density?',
        ['氬（M = 40）', '氦（M = 4）', '氮（M = 28）', '氧（M = 32）'],0,
        'ρ = PM / RT。','ρ = PM / RT.',
        'P、T 相同時，密度與莫耳質量成正比，氬的 M 最大。','At equal P and T, density is proportional to molar mass, and argon has the largest M.')
    ],
    '#tab4':[
      q('12.3 L、300 K 的容器內有 1 mol 氮與 2 mol 氧，總壓是多少？取 R = 0.082。','A 12.3 L container at 300 K holds 1 mol of N₂ and 2 mol of O₂. What is the total pressure? Take R = 0.082.',
        ['6 atm', '2 atm', '4 atm', '12 atm'],0,
        '總壓看總莫耳數 3 mol。','The total pressure depends on the 3 mol in total.',
        'P = 3 × 0.082 × 300 / 12.3 = 6 atm。','P = 3 × 0.082 × 300 / 12.3 = 6 atm.'),
      q('空氣中氧的莫耳分率約 0.21，總壓 1 atm，氧的分壓約是多少？','Oxygen is about 0.21 of the moles in air. At a total of 1 atm, about what is its partial pressure?',
        ['0.21 atm', '0.79 atm', '0.021 atm', '2.1 atm'],0,
        'Pᵢ = xᵢ P總。','Pᵢ = xᵢ P total.',
        'P = 0.21 × 1 = 0.21 atm。','P = 0.21 × 1 = 0.21 atm.'),
      q('★ 一混合氣體總壓 6 atm、總體積 12.3 L，其中氮的莫耳分率為 1/3。氮的分體積是多少？','★ A mixture is at 6 atm in 12.3 L, and N₂ is 1/3 of the moles. What is the partial volume of N₂?',
        ['4.1 L', '12.3 L', '2.0 L', '6.2 L'],0,
        'Vᵢ = xᵢ V總。','Vᵢ = xᵢ V total.',
        'Vᵢ = 12.3 / 3 = 4.1 L。','Vᵢ = 12.3 / 3 = 4.1 L.')
    ],
    '#tab5':[
      q('同溫同壓下，10 mL 甲烷完全燃燒需要多少 mL 氧氣？','At the same T and P, how much O₂ does 10 mL of methane need to burn completely?',
        ['20 mL', '10 mL', '30 mL', '50 mL'],0,
        '看反應式的係數。','Look at the coefficients.',
        'CH₄ : O₂ = 1 : 2，所以要 20 mL。','CH₄ : O₂ = 1 : 2, so 20 mL.'),
      q('甲烷與過量氧氣反應，回到室溫後氣體體積少了 30 mL，原有甲烷多少？','Methane burns in excess O₂. Back at room temperature the gas volume is 30 mL smaller. How much methane was there?',
        ['15 mL', '30 mL', '10 mL', '60 mL'],0,
        '每燒 1 份甲烷少幾份氣體？','How many volumes vanish per volume of methane?',
        '每 1 份少 2 份，30 ÷ 2 = 15 mL。','Each volume removes two: 30 ÷ 2 = 15 mL.'),
      q('10 g 純碳酸鈣與足量鹽酸反應，25°C、1 atm 下生成多少公升二氧化碳？','10 g of pure CaCO₃ reacts with excess acid. How many litres of CO₂ form at 25°C and 1 atm?',
        ['2.45 L', '2.24 L', '4.90 L', '24.5 L'],0,
        '先算碳酸鈣的莫耳數。','Find the moles of CaCO₃ first.',
        '10 ÷ 100 = 0.1 mol，0.1 × 24.5 = 2.45 L。','10 ÷ 100 = 0.1 mol; 0.1 × 24.5 = 2.45 L.')
    ]
  });
})();
