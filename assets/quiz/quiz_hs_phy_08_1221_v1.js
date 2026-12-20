// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_08',{
    '#tab1':[
      q('4 kg 的車以 +3 m/s 撞牆，再以 −2 m/s 彈回。動量變化是多少？','A 4 kg cart hits a wall at +3 m/s and rebounds at −2 m/s. What is its momentum change?',
        ['−20 kg·m/s','−4 kg·m/s','+20 kg·m/s','−8 kg·m/s'],0,
        '動量變化是末動量減初動量。','Momentum change is final minus initial.',
        'Δp = 4 × (−2) − 4 × (+3) = −20 kg·m/s。','Δp = 4 × (−2) − 4 × (+3) = −20 kg·m/s.'),
      q('兩個物體的動量大小相同，質量比為 1 : 4。動能比 K₁ : K₂ 是多少？','Two bodies have equal momentum magnitude and a mass ratio of 1 : 4. What is K₁ : K₂?',
        ['4 : 1','1 : 4','2 : 1','1 : 1'],0,
        '用 K = p² / 2m，p 相同時 K 與 m 成反比。','Use K = p² / 2m. At equal p, K is inversely proportional to m.',
        'K 與 1/m 成正比，所以 K₁ : K₂ = 4 : 1。','K is proportional to 1/m, so K₁ : K₂ = 4 : 1.'),
      q('動量 12 kg·m/s 的物體以 3 N 的定力煞車到停止，需要多少時間？','A body with 12 kg·m/s of momentum is stopped by a steady 3 N force. How long does it take?',
        ['4 s','2 s','6 s','36 s'],0,
        '力乘時間等於動量變化。','Force times time equals the momentum change.',
        't = Δp / F = 12 / 3 = 4 s。','t = Δp / F = 12 / 3 = 4 s.')
    ],
    '#tab2':[
      q('0.2 kg 的球以 30 m/s 飛來，被球棒打回，反向速率 20 m/s，接觸 0.01 s。平均力約多大？','A 0.2 kg ball arrives at 30 m/s and leaves the bat at 20 m/s in the opposite direction after 0.01 s of contact. What is the average force?',
        ['1000 N','400 N','600 N','2000 N'],0,
        '先用反向速度算 Δp，再除以時間。','Find Δp with opposite signs, then divide by the time.',
        'Δp = 0.2 × (−20 − 30) = −10 N·s，|F| = 10 / 0.01 = 1000 N。','Δp = 0.2 × (−20 − 30) = −10 N·s, so |F| = 10 / 0.01 = 1000 N.'),
      q('一個三角形的力脈衝，峰值 200 N，持續 0.05 s。衝量是多少？','A triangular force pulse peaks at 200 N and lasts 0.05 s. What is the impulse?',
        ['5 N·s','10 N·s','2.5 N·s','7 N·s'],0,
        '衝量是 F-t 圖的面積。','Impulse is the area under the F-t graph.',
        'J = ½ × 0.05 × 200 = 5 N·s。','J = ½ × 0.05 × 200 = 5 N·s.'),
      q('忽略重力，同一個人落地時屈膝，停下時間由 0.1 s 變為 0.4 s。平均力變成原來的多少？','Ignoring gravity, a person lands and bends the knees so the stopping time goes from 0.1 s to 0.4 s. What happens to the average force?',
        ['原來的 1/4','原來的 1/2','原來的 2 倍','原來的 4 倍'],0,
        'Δp 相同，力與時間成反比。','Δp is fixed, so force is inversely proportional to time.',
        'F = Δp / Δt，時間變 4 倍，平均力變 1/4。','F = Δp / Δt, so four times the time gives one quarter of the force.')
    ],
    '#tab3':[
      q('靜止的 3 kg A 與 1 kg B 被彈簧推開，B 的速度是 +6 m/s。A 的速度是多少？','A 3 kg block A and a 1 kg block B at rest are pushed apart by a spring. B moves at +6 m/s. What is A’s velocity?',
        ['−2 m/s','−6 m/s','−3 m/s','−18 m/s'],0,
        '總動量一開始是零，之後仍為零。','Total momentum starts at zero and stays zero.',
        '3 v + 1 × 6 = 0，所以 v = −2 m/s。','3v + 1 × 6 = 0, so v = −2 m/s.'),
      q('2 kg 的車以 +4 m/s 撞上靜止的 6 kg 車並黏在一起。共同速度是多少？','A 2 kg cart at +4 m/s hits a 6 kg cart at rest and they stick. What is the common velocity?',
        ['+1 m/s','+2 m/s','+4 m/s','+0.5 m/s'],0,
        '碰前總動量等於碰後總動量。','Total momentum before equals total momentum after.',
        '2 × 4 = (2 + 6) v，所以 v = 1 m/s。','2 × 4 = (2 + 6) v, so v = 1 m/s.'),
      q('靜止的 2 kg 物體裂成兩塊 1 kg。其中一塊速度是 (+3, +4) m/s，另一塊的速率是多少？','A 2 kg body at rest splits into two 1 kg pieces. One has velocity (+3, +4) m/s. What is the other piece’s speed?',
        ['5 m/s','7 m/s','3 m/s','4 m/s'],0,
        'x、y 分量的總動量都必須是零。','Both momentum components must total zero.',
        '另一塊速度為 (−3, −4) m/s，速率是 5 m/s。','The other piece has velocity (−3, −4) m/s, so its speed is 5 m/s.')
    ],
    '#tab4':[
      q('1 kg 的物體在 x = 0，3 kg 的物體在 x = 4 m。質心的位置在哪裡？','A 1 kg mass is at x = 0 and a 3 kg mass is at x = 4 m. Where is the center of mass?',
        ['x = 3 m','x = 2 m','x = 1 m','x = 4 m'],0,
        '位置要用質量加權平均。','Weight each position by its mass.',
        'x = (1 × 0 + 3 × 4) / 4 = 3 m。','x = (1 × 0 + 3 × 4) / 4 = 3 m.'),
      q('2 kg 的物體以 +3 m/s、1 kg 的物體以 −3 m/s 運動。質心速度是多少？','A 2 kg body moves at +3 m/s and a 1 kg body at −3 m/s. What is the velocity of the center of mass?',
        ['+1 m/s','0 m/s','+3 m/s','−1 m/s'],0,
        '質心速度等於總動量除以總質量。','The CM velocity is total momentum divided by total mass.',
        'v = (2 × 3 + 1 × (−3)) / 3 = +1 m/s。','v = (2 × 3 + 1 × (−3)) / 3 = +1 m/s.'),
      q('忽略空氣阻力，煙火在最高點爆成很多塊。爆炸後它們的質心怎麼運動？','Ignoring air resistance, a firework bursts into many pieces at its peak. How does the center of mass move afterward?',
        ['沿原本的拋物線','改為鉛直落下','改為水平等速走','跟著最重的碎片'],0,
        '爆炸的力是內力，外力只有重力。','The blast forces are internal; only gravity is external.',
        '質心的加速度只由外力決定，所以軌跡不變。','Only external forces set the CM acceleration, so its path is unchanged.')
    ],
    '#tab5':[
      q('50 kg 的人站在無摩擦的冰上，以 +10 m/s 丟出 1 kg 的物品。人的速度是多少？','A 50 kg person on frictionless ice throws a 1 kg object at +10 m/s. What is the person’s velocity?',
        ['−0.2 m/s','−10 m/s','−0.5 m/s','−2 m/s'],0,
        '丟出前後的總動量都是零。','Total momentum is zero before and after.',
        '50 v + 1 × 10 = 0，所以 v = −0.2 m/s。','50v + 1 × 10 = 0, so v = −0.2 m/s.'),
      q('火箭的噴氣相對火箭速率是 3000 m/s，每秒噴出 2 kg。推力是多少？','A rocket’s exhaust leaves at 3000 m/s relative to it, at 2 kg per second. What is the thrust?',
        ['6000 N','1500 N','3000 N','12000 N'],0,
        '推力等於噴氣速率乘每秒噴出的質量。','Thrust equals exhaust speed times mass flow rate.',
        'F = u × dm/dt = 3000 × 2 = 6000 N。','F = u × dm/dt = 3000 × 2 = 6000 N.'),
      q('★ 噴氣速率 2000 m/s，質量比 m₀ / m = e（約 2.718）。忽略重力與阻力，末速增量是多少？','★ The exhaust speed is 2000 m/s and m₀ / m = e (about 2.718). Ignoring gravity and drag, what is the speed gain?',
        ['2000 m/s','5436 m/s','736 m/s','4000 m/s'],0,
        'ln e = 1。','ln e = 1.',
        'Δv = u ln(m₀ / m) = 2000 × 1 = 2000 m/s。','Δv = u ln(m₀ / m) = 2000 × 1 = 2000 m/s.')
    ]
  });
})();
