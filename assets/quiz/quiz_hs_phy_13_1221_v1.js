// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_13',{
    '#tab1':[
      q('質量 5×10⁻²⁶ kg 的分子以 400 m/s 垂直撞牆後彈性反彈，動量改變量大小是多少？','A 5×10⁻²⁶ kg molecule hits a wall perpendicularly at 400 m/s and rebounds elastically. What is the size of its momentum change?',
        ['4.0×10⁻²³ kg·m/s', '2.0×10⁻²³ kg·m/s', '8.0×10⁻²³ kg·m/s', '1.0×10⁻²³ kg·m/s'],0,
        '撞前撞後方向相反。','The direction reverses.',
        'Δp = 2 m v = 2 × 5×10⁻²⁶ × 400 = 4.0×10⁻²³ kg·m/s。','Δp = 2 m v = 2 × 5×10⁻²⁶ × 400 = 4.0×10⁻²³ kg·m/s.'),
      q('分子在邊長 0.2 m 的方盒內以 vₓ = 400 m/s 來回，每秒撞同一面牆幾次？','A molecule with vₓ = 400 m/s moves back and forth in a cubic box of side 0.2 m. How many times per second does it hit one wall?',
        ['1000 次', '2000 次', '500 次', '4000 次'],0,
        '往返一趟是 2L。','A round trip is 2L.',
        '往返時間 2L / vₓ = 0.4 / 400 = 1/1000 s，所以每秒 1000 次。','The round trip takes 2L / vₓ = 0.4 / 400 = 1/1000 s, so 1000 hits per second.'),
      q('體積與溫度不變，分子數變成 3 倍，氣體壓力變成原來的幾倍？','At fixed volume and temperature the number of molecules triples. How many times larger is the pressure?',
        ['3 倍', '9 倍', '6 倍', '1/3 倍'],0,
        '每秒撞牆次數也變 3 倍。','The hit rate also triples.',
        'P ∝ N，所以壓力變 3 倍。','P ∝ N, so the pressure becomes 3 times larger.')
    ],
    '#tab2':[
      q('某氣體 ρ = 0.9 kg/m³、v_rms = 500 m/s，壓力是多少？','A gas has ρ = 0.9 kg/m³ and v_rms = 500 m/s. What is its pressure?',
        ['7.5×10⁴ Pa', '2.3×10⁵ Pa', '1.1×10⁵ Pa', '3.8×10⁴ Pa'],0,
        'P = ⅓ρv²。','P = ⅓ρv².',
        'P = ⅓ × 0.9 × 500² = 7.5×10⁴ Pa。','P = ⅓ × 0.9 × 500² = 7.5×10⁴ Pa.'),
      q('密度不變，方均根速率變成原來的 2 倍，壓力變成原來的幾倍？','At fixed density the rms speed doubles. How many times larger is the pressure?',
        ['4 倍', '2 倍', '8 倍', '√2 倍'],0,
        'P 與 v² 成正比。','P is proportional to v².',
        'P = ⅓ρv²，v 加倍則 P 變 4 倍。','P = ⅓ρv², so doubling v makes P four times larger.'),
      q('★ 為什麼三個方向的 vₓ² 都等於 v² / 3？','★ Why is vₓ² equal to v² / 3 in each direction?',
        ['運動方向沒有偏好', '容器剛好是正方體', '只沿三軸運動', '三方向速率相同'],0,
        '想想 v² = vₓ² + vᵧ² + v_z²。','Think of v² = vₓ² + vᵧ² + v_z².',
        '方向機率均等，三項平均相等，各占 v² 的 1/3，與容器形狀無關。','All directions are equally likely, so the three terms average equally at 1/3 of v², whatever the container shape.')
    ],
    '#tab3':[
      q('300 K 時氦分子與氮分子的平均平動動能比是多少？','What is the ratio of mean translational energy of helium to nitrogen molecules at 300 K?',
        ['1：1', '7：1', '1：7', '2：1'],0,
        'K̄ 只由溫度決定。','K̄ depends on temperature only.',
        'K̄ = 3/2 kT，與分子種類無關，比值 1 : 1。','K̄ = 3/2 kT, independent of the kind of molecule, so the ratio is 1 : 1.'),
      q('氣體由 200 K 升到 800 K，分子的方均根速率變成原來的幾倍？','A gas is heated from 200 K to 800 K. How many times larger does its rms speed become?',
        ['2 倍', '4 倍', '√2 倍', '16 倍'],0,
        'v ∝ √T。','v ∝ √T.',
        'T 變 4 倍，v 變 √4 = 2 倍。','T becomes 4 times larger, so v becomes √4 = 2 times larger.'),
      q('★ 室溫下 1 mol 氧氣（雙原子分子）的總動能（含轉動）約是 5/2 RT。300 K 時最接近多少？','★ At room temperature 1 mol of oxygen (diatomic) has total kinetic energy (including rotation) of about 5/2 RT. What is it at 300 K?',
        ['6.2 kJ', '3.7 kJ', '7.5 kJ', '2.5 kJ'],0,
        'R = 8.31。','R = 8.31.',
        '5/2 × 8.31 × 300 ≈ 6.2 kJ，比只算平移的 3.7 kJ 大。','5/2 × 8.31 × 300 ≈ 6.2 kJ, larger than the 3.7 kJ of translation alone.')
    ],
    '#tab4':[
      q('氧（M = 32 g/mol）在 300 K 的 v_rms 約是 484 m/s。同溫的氦（M = 4）約是多少？','Oxygen (M = 32 g/mol) has v_rms of about 484 m/s at 300 K. About what is it for helium (M = 4) at the same temperature?',
        ['1368 m/s', '968 m/s', '1710 m/s', '242 m/s'],0,
        'M 差 8 倍。','M differs by a factor of 8.',
        'v ∝ 1/√M，484 × √8 ≈ 1368 m/s。','v ∝ 1/√M, so 484 × √8 ≈ 1368 m/s.'),
      q('某氣體在 T₁ 時 v_rms = 300 m/s，要使 v_rms 變成 600 m/s，絕對溫度要變成原來的幾倍？','A gas has v_rms = 300 m/s at T₁. By what factor must the absolute temperature rise to give 600 m/s?',
        ['4 倍', '2 倍', '√2 倍', '8 倍'],0,
        'v ∝ √T。','v ∝ √T.',
        'v 變 2 倍，T 要變 2² = 4 倍。','v doubles, so T must become 2² = 4 times larger.'),
      q('★ 空氣的 γ = 1.4，v_rms 約是聲速的幾倍？','★ For air with γ = 1.4, about how many times larger than the speed of sound is v_rms?',
        ['1.46 倍', '0.68 倍', '2.14 倍', '3.00 倍'],0,
        'v_rms / v聲 = √(3 / γ)。','v_rms / v = √(3 / γ).',
        '√(3 / 1.4) = √2.14 = 1.46。','√(3 / 1.4) = √2.14 = 1.46.')
    ],
    '#tab5':[
      q('麥克斯威爾分布中，v_p、v̄、v_rms 三個速率由小到大的順序是？','In the Maxwell distribution, what is the order of v_p, the mean and v_rms from smallest to largest?',
        ['v_p、v̄、v_rms', 'v_rms、v̄、v_p', 'v̄、v_p、v_rms', 'v_p、v_rms、v̄'],0,
        '比值是 1 : 1.128 : 1.225。','The ratio is 1 : 1.128 : 1.225.',
        '三者比為 1 : 1.128 : 1.225，所以最可能速率最小、方均根最大。','The ratio is 1 : 1.128 : 1.225, so the most probable speed is smallest and v_rms largest.'),
      q('氣體溫度升高時，速率分布曲線會怎麼變？','How does the speed distribution curve change when the gas temperature rises?',
        ['峰值降低、右移、變寬', '峰值升高、右移、變窄', '峰值降低、左移、變寬', '峰值不變、只右移'],0,
        '曲線下面積永遠是 1。','The area under the curve is always 1.',
        '分子總數不變，曲線右移變寬，峰值因此降低。','The number of molecules is fixed, so the curve shifts right and widens, lowering the peak.'),
      q('★ 氮在 300 K 超過 1000 m/s 的分子約占 1.1%，600 K 約占 13.2%。高速分子增加約幾倍？','★ About 1.1% of nitrogen molecules exceed 1000 m/s at 300 K and about 13.2% at 600 K. By roughly what factor do the fast ones increase?',
        ['12 倍', '2 倍', '4 倍', '30 倍'],0,
        '13.2 ÷ 1.1。','13.2 ÷ 1.1.',
        '13.2 / 1.1 ≈ 12，溫度只升 2 倍，高速尾巴卻增加約 12 倍。','13.2 / 1.1 ≈ 12: T only doubles, yet the fast tail grows about 12-fold.')
    ]
  });
})();
