// Original exercises. The common renderer shuffles the options and retains the choice on language changes.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,options,key,hz,he,sz,se)=>Q(P(zh,en),options.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_04',{
    '#tab1':[
      q('6 kg 的 A 在光滑 30° 斜面上，以輕繩跨過理想定滑輪連接懸掛的 B。要由靜止保持平衡，B 的質量是多少？',
        'A 6 kg block A on a smooth 30° incline is connected over an ideal fixed pulley to a hanging mass B. What mass B keeps the system at rest?',
        ['2 kg','3 kg','4 kg','6 kg'],1,
        '比較 B 的重量和 A 沿坡的重力分量。','Compare the weight of B with the downhill component of A.',
        '令 a = 0，得到 B 的質量為 6 sin 30° = 3 kg。','For zero acceleration the hanging mass is 6 sin 30° = 3 kg.'),
      q('光滑 30° 斜面上的 4 kg 木塊以輕繩經理想定滑輪連接 1 kg 懸塊。懸塊向下為正，取 g = 10 m/s²，求懸塊加速度。',
        'A 4 kg block on a smooth 30° incline is linked by an ideal fixed pulley to a hanging 1 kg mass. Take down as positive for that mass and g = 10 m/s². Find its acceleration.',
        ['+2 m/s²','−1 m/s²','+1 m/s²','−2 m/s²'],3,
        '先算 10 N 減去沿坡分力，再除以總質量。','Subtract the downhill force from 10 N and divide by total mass.',
        'a = (10 − 20) / 5 = −2 m/s²，懸塊加速度向上。','The result (10 − 20) / 5 = −2 m/s² means upward acceleration.'),
      q('3 kg 的懸塊只有重力和繩張力，正向下加速 2 m/s²。取 g = 10 m/s²，繩張力是多少？',
        'A hanging 3 kg mass accelerates down at 2 m/s² under gravity and tension alone. Use g = 10 m/s². Find the tension.',
        ['24 N','26 N','30 N','36 N'],0,
        '向下加速時，哪個力較大？','Which force is larger for downward acceleration?',
        '向下為正，30 − T = 3 × 2，得到 T = 24 N。','Taking down as positive gives 30 − T = 3 × 2, so T = 24 N.')
    ],
    '#tab2':[
      q('一條不可伸長的繩有兩段鉛直支撐動滑輪，繞過定滑輪後自由端下降 48 cm。動滑輪上升多少？',
        'Two vertical strands of an inextensible cord support a moving pulley. The free end drops 48 cm over a fixed pulley. How far does the moving pulley rise?',
        ['12 cm','16 cm','24 cm','48 cm'],2,
        '兩段支撐繩合計縮短 48 cm。','The two supporting lengths shorten by 48 cm in total.',
        '兩段繩各縮短 24 cm，輪軸也上升 24 cm。','Each support shortens by 24 cm, so the axle rises 24 cm.'),
      q('兩段鉛直繩支撐理想動滑輪，下掛 4 kg 負載，正以 2 m/s² 向上加速。取 g = 10 m/s²，每段繩張力是多少？',
        'An ideal moving pulley carries 4 kg and accelerates upward at 2 m/s². Two vertical strands of one light cord support it. Use g = 10 m/s². What is the tension per strand?',
        ['16 N','20 N','24 N','48 N'],2,
        '向上的總拉力有兩份 T。','The total upward force is twice the tension.',
        '2T − 40 = 4 × 2，故 T = 24 N。','From 2T − 40 = 4 × 2, each tension is 24 N.'),
      q('本頁理想滑輪組中，動滑輪負載 M = 4 kg，自由端 m = 3 kg。取 g = 10 m/s²，M 向上的加速度是多少？',
        'For the ideal two-strand system shown, M = 4 kg on the moving pulley and m = 3 kg at the free end. Use g = 10 m/s². Find the upward acceleration of M.',
        ['1.25 m/s²','2.50 m/s²','2.86 m/s²','5.00 m/s²'],0,
        '若 M 向上加速度為 a，自由端向下為 2a。','If M accelerates up at a, the free end accelerates down at 2a.',
        '2T − 40 = 4a，30 − T = 6a。消去 T 得 20 = 16a，所以 a = 1.25 m/s²。','Eliminate T from 2T − 40 = 4a and 30 − T = 6a to obtain 20 = 16a, or a = 1.25 m/s².')
    ],
    '#tab3':[
      q('一物體在斜面仰角 30° 時恰要下滑。靜摩擦係數最接近多少？',
        'A block is just about to slide down a 30° incline under gravity. Estimate the static friction coefficient.',
        ['0.50','0.58','0.87','1.73'],1,
        '在臨界點令沿坡分力等於最大靜摩擦力。','Equate the downhill component to limiting friction.',
        'μₛ = sin 30° / cos 30° = tan 30° ≈ 0.58。','The ratio of weight components gives tan 30° ≈ 0.58.'),
      q('水平面上的箱子重 80 N，受到仰角 30°、大小 40 N 的拉力。若 μₛ = 0.60，箱子所受的最大靜摩擦力是多少？',
        'A box weighing 80 N is pulled at 30° above the horizontal with 40 N. If μₛ = 0.60, what is the maximum static friction?',
        ['20 N','24 N','36 N','48 N'],2,
        '拉力有一部分向上，先求正向力。','The pull has an upward component. Find the normal force first.',
        'N = 80 − 40 sin 30° = 60 N，最大靜摩擦力為 0.60 × 60 = 36 N。','The normal force is 80 − 20 = 60 N. The friction limit is 0.60 × 60 = 36 N.'),
      q('箱子沿斜面下滑。已知 sin θ = 0.6、cos θ = 0.8、μₖ = 0.25。取 g = 10 m/s²，求下滑加速度。',
        'A box slides downhill with sin θ = 0.6, cos θ = 0.8 and μₖ = 0.25. Use g = 10 m/s². Find the downhill acceleration.',
        ['2 m/s²','3 m/s²','6 m/s²','4 m/s²'],3,
        '將沿坡重力分量減掉動摩擦力。','Subtract kinetic friction from the downhill weight component.',
        'a = 10 × (0.6 − 0.25 × 0.8) = 4 m/s²。','The mass cancels, giving 10 × (0.6 − 0.25 × 0.8) = 4 m/s².')
    ],
    '#tab4':[
      q('列車水平向右等加速，擺球穩定偏向左方。水平偏移 12 cm，鉛直落差 16 cm。取 g = 10 m/s²，求車廂加速度大小。',
        'A bob is steady inside a train accelerating horizontally right. Its offset is 12 cm left and 16 cm down. Use g = 10 m/s². Find the train acceleration magnitude.',
        ['5.0 m/s²','6.0 m/s²','7.5 m/s²','8.0 m/s²'],2,
        '偏角由鉛直線量起，取水平距離除以鉛直距離。','The angle is measured from vertical. Divide offset by drop.',
        'A = g tan θ = 10 × 12 / 16 = 7.5 m/s²。','A = g tan θ = 10 × 12 / 16 = 7.5 m/s².'),
      q('車廂水平向右加速 7.5 m/s²，2 kg 懸球相對車廂靜止。取 g = 10 m/s²，繩張力是多少？',
        'A train accelerates right at 7.5 m/s². A suspended 2 kg bob is steady relative to it. Use g = 10 m/s². Find the tension.',
        ['25 N','15 N','20 N','35 N'],0,
        '張力的水平和鉛直分量互相垂直。','The horizontal and vertical tension components are perpendicular.',
        '兩分量各為 15 N、20 N，故 T = √(15² + 20²) = 25 N。','The components are 15 N and 20 N, giving T = √(15² + 20²) = 25 N.'),
      q('向右為正。車廂以 4 m/s² 向左加速。在車廂參考系中，3 kg 的球要加入多少水平慣性力？',
        'Right is positive. A carriage accelerates left at 4 m/s². What horizontal inertial force must be included for a 3 kg ball in the carriage frame?',
        ['−12 N','−24 N','+24 N','+12 N'],3,
        '慣性力的方向與參考系的加速度相反。','The inertial force opposes the acceleration of the frame.',
        '−mA = −3 × (−4) = +12 N，指向右。','The inertial force is −3 × (−4) = +12 N, to the right.')
    ],
    '#tab5':[
      q('5 m 均勻梯重 200 N，底離光滑牆 3 m、頂高 4 m。無人攀爬且保持靜止，牆推力為何？',
        'A uniform 5 m ladder weighing 200 N rests against a smooth wall with its foot 3 m out and top 4 m up. With no climber, what force does the wall exert?',
        ['60 N','75 N','80 N','90 N'],1,
        '以梯腳取矩，重力的力臂是 1.5 m。','Take moments about the foot. The weight has a 1.5 m lever arm.',
        '4R = 200 × 1.5，解得 R = 75 N。','The moment balance 4R = 200 × 1.5 gives R = 75 N.'),
      q('本頁的梯子和人滿足 R = 75 + 90s（N，s 以 m 計）。若地面正向力為 800 N，μₛ 降至 0.30，最多能沿梯爬多遠？',
        'The ladder requires R = 75 + 90s in newtons with s in metres. The floor normal is 800 N. If μₛ falls to 0.30, how far up the ladder can the person climb?',
        ['1.83 m','2.00 m','2.67 m','2.72 m'],0,
        '用最大靜摩擦力代入 R。','Substitute the limiting friction for R.',
        '上限為 240 N，故 s = (240 − 75) / 90 ≈ 1.83 m。','The limit is 240 N, so s = (240 − 75) / 90 ≈ 1.83 m.'),
      q('均勻橋板長 6 m、重 180 N，兩鉛直吊索位於 x = 1 m 和 5 m。改由 450 N 的人從中央走向右端，左索剛鬆時 x 為何？位置從左端量起。',
        'A uniform 6 m deck weighs 180 N with vertical cables at x = 1 m and 5 m from the left. A 450 N person walks from the center to the right. At what x does the left cable go slack?',
        ['5.0 m','5.6 m','5.8 m','6.0 m'],2,
        '以右吊點取矩，左索張力設為零。','Take moments at the right cable with zero left tension.',
        '180 × 2 = 450(x − 5)，解得 x = 5.8 m。','Balance the moments: 180 × 2 = 450(x − 5), so x = 5.8 m.')
    ]
  });
})();
