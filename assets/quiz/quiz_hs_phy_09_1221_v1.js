// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>Array.isArray(v)?P(v[0],v[1]):P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_09',{
    '#tab1':[
      q('4 kg 的車以 +6 m/s 彈性碰撞靜止的 4 kg 車。碰後靜止車（B）的速度是多少？','A 4 kg cart at +6 m/s collides elastically with a 4 kg cart at rest. What is the velocity of the cart that was at rest?',
        ['+6 m/s','+3 m/s','0 m/s','−6 m/s'],0,
        '質量相同時，兩車的速度會互換。','With equal masses the two velocities swap.',
        'v₁′ = 0，v₂′ = +6 m/s。','v₁′ = 0 and v₂′ = +6 m/s.'),
      q('2 kg 的物體以 +3 m/s 彈性碰撞靜止的 6 kg 物體。碰後 2 kg 物體的速度是多少？','A 2 kg body at +3 m/s collides elastically with a 6 kg body at rest. What is the 2 kg body’s velocity afterward?',
        ['−1.5 m/s','+1.5 m/s','0 m/s','−3 m/s'],0,
        '輕的撞重的，會被彈回。','A light body hitting a heavy one bounces back.',
        'v₁′ = (2 − 6) × 3 ÷ 8 = −1.5 m/s。','v₁′ = (2 − 6) × 3 ÷ 8 = −1.5 m/s.'),
      q('一維彈性碰撞前，兩物體接近的速度是 8 m/s。碰後兩物體遠離的速度是多少？','Before a 1-D elastic collision the bodies approach at 8 m/s. At what speed do they separate afterward?',
        ['8 m/s','4 m/s','0 m/s','16 m/s'],0,
        '彈性碰撞中，相對速度的大小不變。','In an elastic collision the size of the relative velocity is unchanged.',
        '接近速度等於遠離速度，都是 8 m/s。','Approach speed equals separation speed, 8 m/s.')
    ],
    '#tab2':[
      q('球從 0.8 m 落下，彈起 0.2 m。恢復係數 e 是多少？','A ball dropped from 0.8 m rebounds to 0.2 m. What is the restitution coefficient e?',
        ['0.5','0.25','0.75','0.2'],0,
        '高度比是 e² ，不是 e。','The height ratio is e², not e.',
        'e = √(0.2 ÷ 0.8) = 0.5。','e = √(0.2 ÷ 0.8) = 0.5.'),
      q('e = 0.6 的球從 1.0 m 落下，第一次彈起的高度是多少？','A ball with e = 0.6 is dropped from 1.0 m. How high is its first rebound?',
        ['0.36 m','0.60 m','0.40 m','0.64 m'],0,
        '彈起高度是原高度乘上 e²。','The rebound height is the original height times e².',
        'h′ = e² h = 0.36 × 1.0 = 0.36 m。','h′ = e² h = 0.36 × 1.0 = 0.36 m.'),
      q('3 kg 以 +4 m/s 撞靜止的 1 kg，兩者黏在一起。損失的動能是多少？','A 3 kg body at +4 m/s hits a 1 kg body at rest and they stick. How much kinetic energy is lost?',
        ['6 J','4 J','12 J','3 J'],0,
        '先用動量守恆求共同速度，再比較動能。','Find the common velocity from momentum, then compare kinetic energies.',
        'v = 12 ÷ 4 = 3 m/s；K 由 24 J 降為 18 J，損失 6 J。','v = 12 ÷ 4 = 3 m/s; K falls from 24 J to 18 J, a loss of 6 J.')
    ],
    '#tab3':[
      q('4 kg 以 +3 m/s、2 kg 以 −3 m/s 相向運動。質心速度是多少？','A 4 kg body at +3 m/s and a 2 kg body at −3 m/s move toward each other. What is the CM velocity?',
        ['+1 m/s','−1 m/s','0 m/s','+3 m/s'],0,
        '質心速度是總動量除以總質量。','CM velocity is total momentum divided by total mass.',
        'v_cm = (12 − 6) ÷ 6 = +1 m/s。','v_cm = (12 − 6) ÷ 6 = +1 m/s.'),
      q('3 kg 與 6 kg 兩個物體的折合質量 μ 是多少？','What is the reduced mass μ of a 3 kg and a 6 kg body?',
        ['2 kg','4.5 kg','9 kg','3 kg'],0,
        'μ = m₁m₂ ÷ (m₁ + m₂)。','μ = m₁m₂ ÷ (m₁ + m₂).',
        'μ = 18 ÷ 9 = 2 kg。','μ = 18 ÷ 9 = 2 kg.'),
      q('兩個 2 kg 的物體，其中一個以 4 m/s 撞靜止的另一個並黏住（e = 0）。損失的動能是多少？','A 2 kg body at 4 m/s hits another 2 kg body at rest and sticks (e = 0). How much kinetic energy is lost?',
        ['8 J','16 J','4 J','12 J'],0,
        '損失 = ½ μ v²(1 − e²)，μ = 1 kg。','Loss = ½ μ v²(1 − e²) with μ = 1 kg.',
        'ΔK = ½ × 1 × 16 × 1 = 8 J。','ΔK = ½ × 1 × 16 × 1 = 8 J.')
    ],
    '#tab4':[
      q('3 kg 的物體以 2 m/s 繞半徑 0.5 m 的圓運動。角動量是多少？','A 3 kg body moves at 2 m/s on a circle of radius 0.5 m. What is its angular momentum?',
        ['3 kg·m²/s','6 kg·m²/s','12 kg·m²/s','1.5 kg·m²/s'],0,
        '圓周運動中 L = m v r。','On a circle L = m v r.',
        'L = 3 × 2 × 0.5 = 3 kg·m²/s。','L = 3 × 2 × 0.5 = 3 kg·m²/s.'),
      q('轉動慣量 5 kg·m² 的轉盤以 4 rad/s 旋轉。角動量是多少？','A wheel with I = 5 kg·m² spins at 4 rad/s. What is its angular momentum?',
        ['20 kg·m²/s','9 kg·m²/s','1.25 kg·m²/s','0.8 kg·m²/s'],0,
        'L = Iω。','L = Iω.',
        'L = 5 × 4 = 20 kg·m²/s。','L = 5 × 4 = 20 kg·m²/s.'),
      q('2 kg 的物體以 5 m/s 沿直線運動，直線離 O 點的垂直距離是 0.4 m。對 O 的角動量是多少？','A 2 kg body moves at 5 m/s on a straight line 0.4 m from point O. What is its angular momentum about O?',
        ['4.0 kg·m²/s','10 kg·m²/s','25 kg·m²/s','0.8 kg·m²/s'],0,
        '直線運動的 L = m v d，d 是垂直距離。','On a straight line L = m v d, with d the perpendicular distance.',
        'L = 2 × 5 × 0.4 = 4 kg·m²/s。','L = 2 × 5 × 0.4 = 4 kg·m²/s.')
    ],
    '#tab5':[
      q('滑冰者的 I = 3 kg·m²、ω = 2 rad/s。收手後 I = 1.5 kg·m²，角速度是多少？','A skater has I = 3 kg·m² and ω = 2 rad/s. After pulling in, I = 1.5 kg·m². What is the new angular speed?',
        ['4 rad/s','1 rad/s','3 rad/s','8 rad/s'],0,
        '外力矩為零時，Iω 不變。','With no external torque Iω is constant.',
        'ω′ = 3 × 2 ÷ 1.5 = 4 rad/s。','ω′ = 3 × 2 ÷ 1.5 = 4 rad/s.'),
      q('外力矩為零時，下列哪個量保持不變？','With zero external torque, which quantity stays constant?',
        [['角動量','Angular momentum'],['動能','Kinetic energy'],['轉動慣量','Moment of inertia'],['角速度','Angular speed']],0,
        '外力矩決定角動量是否改變。','External torque decides whether angular momentum changes.',
        '外力矩為零，角動量守恆；其他量可以改變。','With zero external torque L is conserved; the others can change.'),
      q('I = 6 kg·m² 的轉盤以 5 rad/s 旋轉，與靜止的 I = 4 kg·m² 轉盤黏合。共同角速度是多少？','A disc with I = 6 kg·m² spins at 5 rad/s and sticks to a disc with I = 4 kg·m² at rest. What is the common angular speed?',
        ['3 rad/s','2 rad/s','5 rad/s','1.2 rad/s'],0,
        '黏合前後角動量相等。','Angular momentum is equal before and after sticking.',
        '30 = (6 + 4) ω′，ω′ = 3 rad/s。','30 = (6 + 4) ω′, so ω′ = 3 rad/s.')
    ]
  });
})();
