// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const en2=v=>v.replace(/(\d(?:\/\d)?) 倍/,'$1×').replace('約 ','about ').replace('，三條路徑相同',', same for all three paths').replace('，斜面最大',', largest on the ramp').replace('大小 ','magnitude ').replace('，指向中心',', toward the center').replace('，背離中心',', away from the center');
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,en2(v))),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_11',{
    '#tab1':[
      q('把 3 kg 的物體由地面緩慢舉高 2 m，重力位能增加多少？（g = 9.8 m/s²）','A 3 kg object is lifted slowly 2 m from the ground. How much does its gravitational potential energy increase? (g = 9.8 m/s²)',
        ['58.8 J','29.4 J','19.6 J','44.1 J'],0,
        '用 U = m g h。','Use U = m g h.',
        'U = 3 × 9.8 × 2 = 58.8 J。','U = 3 × 9.8 × 2 = 58.8 J.'),
      q('以桌面為位能零點，4 kg 的物體在桌面下 0.5 m 處，位能是多少？','With the tabletop as the zero level, what is the potential energy of a 4 kg object 0.5 m below the table?',
        ['−19.6 J','+19.6 J','−9.8 J','−39.2 J'],0,
        '在零點下方，h 為負。','Below the zero level, h is negative.',
        'U = 4 × 9.8 × (−0.5) = −19.6 J。','U = 4 × 9.8 × (−0.5) = −19.6 J.'),
      q('2 kg 的球從地面分別沿斜面、樓梯、彎曲軌道到達 1.5 m 高，重力做的功是多少？','A 2 kg ball goes from the ground to a height of 1.5 m along a ramp, stairs or a curve. How much work does gravity do?',
        ['−29.4 J，三條路徑相同','−29.4 J，斜面最大','−58.8 J，三條路徑相同','−14.7 J，三條路徑相同'],0,
        '重力是保守力，功只看高度差。','Gravity is conservative, so its work depends only on the height change.',
        'W = −m g Δh = −2 × 9.8 × 1.5 = −29.4 J，與路徑無關。','W = −m g Δh = −2 × 9.8 × 1.5 = −29.4 J, independent of path.')
    ],
    '#tab2':[
      q('彈簧 k = 200 N/m 被壓縮 0.3 m，儲存的彈力位能是多少？','A spring with k = 200 N/m is compressed 0.3 m. How much elastic potential energy does it store?',
        ['9 J','18 J','6 J','60 J'],0,
        '用 U = ½ k x²。','Use U = ½ k x².',
        'U = ½ × 200 × 0.09 = 9 J。','U = ½ × 200 × 0.09 = 9 J.'),
      q('同一條彈簧的壓縮量變成 2 倍，彈力位能變成原來的幾倍？','The compression of a spring doubles. By what factor does its elastic potential energy grow?',
        ['4 倍','2 倍','8 倍','3 倍'],0,
        'U 與 x 的平方成正比。','U is proportional to x squared.',
        '2² = 4，位能變 4 倍。','2² = 4, so the energy is 4 times larger.'),
      q('k = 200 N/m 的彈簧壓縮 0.4 m，放開後推出 2 kg 的滑塊（無摩擦）。離開彈簧時速率是多少？','A spring with k = 200 N/m is compressed 0.4 m and releases a 2 kg block on a frictionless floor. What is the speed when it leaves the spring?',
        ['4 m/s','8 m/s','2 m/s','16 m/s'],0,
        '彈力位能全部變成動能。','All the elastic energy becomes kinetic energy.',
        '½ × 200 × 0.16 = 16 J = ½ × 2 × v²，v = 4 m/s。','½ × 200 × 0.16 = 16 J = ½ × 2 × v², so v = 4 m/s.')
    ],
    '#tab3':[
      q('物體從 5 m 高的光滑斜面頂端靜止滑下，到底端速率約是多少？','An object slides from rest down a smooth ramp 5 m high. About what is its speed at the bottom?',
        ['9.9 m/s','4.9 m/s','7.0 m/s','19.8 m/s'],0,
        'm g h = ½ m v²，質量會約掉。','m g h = ½ m v², and m cancels.',
        'v = √(2 × 9.8 × 5) = 9.9 m/s。','v = √(2 × 9.8 × 5) = 9.9 m/s.'),
      q('光滑圓環半徑 R = 1 m，滑車要剛好通過最高點，起點至少要離最低點多高？','A smooth loop has radius R = 1 m. How high above the bottom must a cart start to just pass the top?',
        ['2.5 m','2 m','3 m','1.5 m'],0,
        '最高點 v² = g R，再用力學能守恆。','At the top v² = g R; then use conservation of energy.',
        'm g h = m g(2R) + ½ m g R，h = 2.5R = 2.5 m。','m g h = m g(2R) + ½ m g R, so h = 2.5R = 2.5 m.'),
      q('物體從 5 m 高的光滑斜面滑下，進入 μ = 0.5 的粗糙水平面。它在水平面上滑多遠才停？','An object slides down a smooth ramp 5 m high onto a rough floor with μ = 0.5. How far does it slide on the floor?',
        ['10 m','5 m','2.5 m','20 m'],0,
        '位能全部變成摩擦生熱：m g h = μ m g d。','All the potential energy becomes heat: m g h = μ m g d.',
        'd = h / μ = 5 / 0.5 = 10 m。','d = h / μ = 5 / 0.5 = 10 m.')
    ],
    '#tab4':[
      q('用準確的位能公式，質量 m 的物體從地表升高 h = R（到離地心 2R）時，位能增加多少？','Using the exact potential energy, how much does the energy of a mass m increase when it rises from the surface by h = R (to 2R from the center)?',
        ['½ m g R','m g R','2 m g R','¼ m g R'],0,
        'ΔU = GMm(1/R − 1/2R)，並用 GM = gR²。','ΔU = GMm(1/R − 1/2R), with GM = gR².',
        'ΔU = GMm / 2R = ½ m g R，只有 mgh 估計值的一半。','ΔU = GMm / 2R = ½ m g R, only half of the mgh estimate.'),
      q('物體從離地心 2R 處靜止落向地面（忽略大氣），到地表的速率約是多少？（R = 6371 km，GM/R = 62.5 km²/s²）','A body falls from rest at 2R from Earth’s center to the surface (no air). About what speed does it reach? (R = 6371 km, GM/R = 62.5 km²/s²)',
        ['7.9 km/s','11.2 km/s','5.6 km/s','15.8 km/s'],0,
        '½ v² = GM(1/R − 1/2R) = GM/2R。','½ v² = GM(1/R − 1/2R) = GM/2R.',
        'v = √(GM/R) ≈ 7.9 km/s。','v = √(GM/R) ≈ 7.9 km/s.'),
      q('★ 位能 U = −GMm/r。力與 U 的關係 F = −dU/dr 給出什麼？','★ With U = −GMm/r, what does F = −dU/dr give?',
        ['大小 GMm/r²，指向中心','大小 GMm/r²，背離中心','大小 GMm/r，指向中心','大小 GMm/r³，指向中心'],0,
        '對 r 微分，再看正負號。','Differentiate with respect to r and check the sign.',
        'dU/dr = +GMm/r²，所以 F = −GMm/r²，負號表示指向中心。','dU/dr = +GMm/r², so F = −GMm/r²; the minus sign means toward the center.')
    ],
    '#tab5':[
      q('1 g 的質量完全轉換成能量，約是多少焦耳？（c = 3×10⁸ m/s）','If 1 g of mass is converted entirely to energy, about how many joules are released? (c = 3×10⁸ m/s)',
        ['9×10¹³ J','9×10¹⁰ J','3×10⁵ J','9×10¹⁶ J'],0,
        '先把 1 g 換成 kg。','Convert 1 g to kg first.',
        'E = 10⁻³ × 9×10¹⁶ = 9×10¹³ J。','E = 10⁻³ × 9×10¹⁶ = 9×10¹³ J.'),
      q('1 kg 汽油燃燒釋放約 4.6×10⁷ J，質量少了多少？','Burning 1 kg of gasoline releases about 4.6×10⁷ J. How much mass is lost?',
        ['約 5×10⁻¹⁰ kg','約 5×10⁻³ kg','約 5×10⁻⁷ kg','約 5×10⁻¹⁵ kg'],0,
        'Δm = E / c²。','Δm = E / c².',
        'Δm = 4.6×10⁷ / 9×10¹⁶ ≈ 5×10⁻¹⁰ kg。','Δm = 4.6×10⁷ / 9×10¹⁶ ≈ 5×10⁻¹⁰ kg.'),
      q('★ 物體以 v = 0.8c 運動時，相對論動能 K = (γ − 1)mc² 是多少？','★ A body moves at v = 0.8c. What is its relativistic kinetic energy K = (γ − 1)mc²?',
        ['(2/3) m c²','0.32 m c²','(1/3) m c²','(3/4) m c²'],0,
        'γ = 1 / √(1 − 0.64)。','γ = 1 / √(1 − 0.64).',
        'γ = 5/3，K = (2/3) m c²，比 ½mv² = 0.32 mc² 大得多。','γ = 5/3, so K = (2/3) m c², far above ½mv² = 0.32 mc².')
    ]
  });
})();
