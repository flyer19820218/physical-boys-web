// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_10',{
    '#tab1':[
      q('50 N 的力與水平成 60°，拉著箱子水平移動 4 m。拉力作功多少？','A 50 N force at 60° to the horizontal pulls a box 4 m horizontally. How much work does the pull do?',
        ['100 J', '200 J', '173 J', '150 J'],0,
        '只有水平分力作功。','Only the horizontal component does work.',
        'W = 50 × cos60° × 4 = 100 J。','W = 50 × cos60° × 4 = 100 J.'),
      q('等速圓周運動中，向心力對物體作的功是多少？','In uniform circular motion, how much work does the centripetal force do?',
        ['等於零', '為正值', '為負值', '等於 mv²'],0,
        '比較力與位移的方向。','Compare the force and displacement directions.',
        '向心力垂直於速度（位移），夾角 90°，作功為零。','The centripetal force is perpendicular to the velocity, so the angle is 90° and the work is zero.'),
      q('把 3 kg 的物體垂直舉高 2 m，重力作功多少？取 g = 9.8。','A 3 kg body is lifted 2 m vertically. How much work does gravity do? Take g = 9.8.',
        ['−58.8 J', '+58.8 J', '−19.6 J', '−29.4 J'],0,
        '重力與位移方向相反。','Gravity opposes the displacement.',
        'W = −mgh = −3 × 9.8 × 2 = −58.8 J。','W = −mgh = −3 × 9.8 × 2 = −58.8 J.')
    ],
    '#tab2':[
      q('k = 100 N/m 的彈簧由原長拉長 0.4 m，外力作功多少？','A spring with k = 100 N/m is stretched 0.4 m from its natural length. How much work does the outside force do?',
        ['8 J', '16 J', '20 J', '40 J'],0,
        '三角形面積。','A triangle’s area.',
        'W = ½kx² = ½ × 100 × 0.16 = 8 J。','W = ½kx² = ½ × 100 × 0.16 = 8 J.'),
      q('F-x 圖：0～2 m 力為 +10 N，2～5 m 力為 −4 N。總功是多少？','On an F–x graph the force is +10 N from 0 to 2 m and −4 N from 2 to 5 m. What is the total work?',
        ['8 J', '32 J', '20 J', '−12 J'],0,
        '分段算面積，注意正負。','Find each area with its sign.',
        '+10 × 2 = +20 J，−4 × 3 = −12 J，合計 8 J。','+10 × 2 = +20 J and −4 × 3 = −12 J, total 8 J.'),
      q('★ 力 F = 3x²（N），物體由 x = 0 移到 x = 2 m。力作功多少？','★ A force F = 3x² (N) acts as a body moves from x = 0 to x = 2 m. How much work does it do?',
        ['8 J', '12 J', '6 J', '24 J'],0,
        'W = ∫F dx。','W = ∫F dx.',
        '∫3x² dx = x³，從 0 到 2 得 8 J。','∫3x² dx = x³, which from 0 to 2 gives 8 J.')
    ],
    '#tab3':[
      q('2 kg 的物體速率由 3 m/s 增為 5 m/s，動能增加多少？','A 2 kg body speeds up from 3 m/s to 5 m/s. By how much does its kinetic energy increase?',
        ['16 J', '4 J', '8 J', '34 J'],0,
        '先分別算前後動能。','Find the kinetic energy before and after.',
        'ΔK = ½ × 2 × (25 − 9) = 16 J。','ΔK = ½ × 2 × (25 − 9) = 16 J.'),
      q('煞車力固定，車速變成原來的 3 倍，煞車距離變成原來的幾倍？','With a constant braking force, the car’s speed becomes 3 times larger. How many times longer is the stopping distance?',
        ['9 倍', '3 倍', '6 倍', '27 倍'],0,
        'd = K / F。','d = K / F.',
        'K 與 v² 成正比，所以距離變 9 倍。','K is proportional to v², so the distance is 9 times longer.'),
      q('★ 物體速率為光速的 10% 時，用 ½mv² 算動能的誤差約是多少？','★ At 10% of the speed of light, about how large is the error of ½mv² for kinetic energy?',
        ['約 0.8%', '約 8%', '約 80%', '約 0.008%'],0,
        '誤差很小。','The error is small.',
        'K = (γ − 1)mc²，γ ≈ 1.00504，與 0.005mc² 相差約 0.8%。','K = (γ − 1)mc² with γ ≈ 1.00504, differing from 0.005mc² by about 0.8%.')
    ],
    '#tab4':[
      q('2 kg 的物體從靜止受合力作功 25 J，末速是多少？','A 2 kg body at rest receives 25 J of net work. What is its final speed?',
        ['5 m/s', '12.5 m/s', '2.5 m/s', '25 m/s'],0,
        'ΣW = ½mv²。','ΣW = ½mv².',
        '25 = ½ × 2 × v²，v = 5 m/s。','25 = ½ × 2 × v² gives v = 5 m/s.'),
      q('2 kg 的物體初速 5 m/s，合力對它作功 −16 J，末速是多少？','A 2 kg body moves at 5 m/s and the net force does −16 J of work. What is its final speed?',
        ['3 m/s', '4 m/s', '9 m/s', '1 m/s'],0,
        '先算初動能。','Find the initial kinetic energy first.',
        'K₀ = 25 J，K = 9 J，v = 3 m/s。','K₀ = 25 J and K = 9 J, so v = 3 m/s.'),
      q('★ 同一個運動換到另一個慣性參考系，哪一項一定仍成立？','★ The same motion is viewed in another inertial frame. Which statement still holds for sure?',
        ['ΣW = ΔK 仍成立', 'W 的值保持不變', 'ΔK 的值保持不變', 'K 的值保持不變'],0,
        '功與動能的值會隨參考系改變。','Work and kinetic energy values change with the frame.',
        '功、動能的值會變，但在每個慣性系中 ΣW = ΔK 都成立。','The values of work and kinetic energy change, but ΣW = ΔK holds in every inertial frame.')
    ],
    '#tab5':[
      q('一台機器在 5 s 內作功 400 J，平均功率是多少？','A machine does 400 J of work in 5 s. What is its average power?',
        ['80 W', '2000 W', '405 W', '8 W'],0,
        'P = W / t。','P = W / t.',
        'P = 400 / 5 = 80 W。','P = 400 / 5 = 80 W.'),
      q('汽車引擎功率固定，速率變成 2 倍，牽引力變成多少？','The engine power is fixed and the car’s speed doubles. What happens to the pulling force?',
        ['變成 1/2', '變成 2 倍', '變成 1/4', '變成 4 倍'],0,
        'P = F v。','P = F v.',
        'P 固定，F 與 v 成反比，所以 F 變 1/2。','P is fixed, so F is inversely proportional to v and halves.'),
      q('1000 W 的電器連續使用 3 小時，用電幾度？','A 1000 W appliance runs for 3 hours. How many kilowatt-hours does it use?',
        ['3 度', '3000 度', '1000 度', '0.33 度'],0,
        '1 度 = 1 kWh。','1 度 = 1 kWh.',
        '1 kW × 3 h = 3 kWh。','1 kW × 3 h = 3 kWh.')
    ]
  });
})();
