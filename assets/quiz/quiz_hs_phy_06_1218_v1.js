// Three original quantitative checks per topic. The shared renderer shuffles choices.
(()=>{
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,values,key,hz,he,sz,se)=>Q(P(zh,en),values.map(v=>P(v,v)),key,P(sz,se),P(hz,he));
  addStatic('hs_phy_06',{
    '#tab1':[
      q('半徑 3 m 的圓上，沿弧移動 4.5 m，轉角為何？','A point travels 4.5 m along a circle of radius 3 m. What angle does it sweep?',
        ['0.5 rad','1.5 rad','3.0 rad','4.5 rad'],1,
        '用半徑量弧長。','Divide the arc length by the radius.',
        'θ = s/r = 4.5/3 = 1.5 rad。','The angle is 4.5/3 = 1.5 rad.'),
      q('風扇每分鐘轉 120 圈，角速度大小為何？','A fan turns at 120 rpm. What is its angular speed?',
        ['2π rad/s','3π rad/s','4π rad/s','6π rad/s'],2,
        '先換成每秒圈數。','Convert to turns per second first.',
        '每秒 2 圈，每圈 2π rad，故 ω = 4π rad/s。','Two turns each second give 2 × 2π = 4π rad/s.'),
      q('圓盤每 2 s 轉一圈。距軸 0.5 m 處的速率約多少？','A disk rotates once every 2 s. Find the speed 0.5 m from its axis.',
        ['1.57 m/s','3.14 m/s','0.79 m/s','6.28 m/s'],0,
        '一圈路程為 2πr。','The path length per turn is 2πr.',
        'v = 2π × 0.5 / 2 ≈ 1.57 m/s。','Divide the circumference by 2 s to obtain 1.57 m/s.')
    ],
    '#tab2':[
      q('小球以 6 m/s 等速率繞圈，兩次速度方向相差 60°。速度變化量的大小為何？','A ball turns through 60° at a constant speed of 6 m/s. Find the magnitude of its velocity change.',
        ['0 m/s','3 m/s','9 m/s','6 m/s'],3,
        '兩速度向量移到同一起點後，三角形有兩邊等長。','Place both tails together. Two sides have equal lengths.',
        '夾角 60° 的等腰三角形為正三角形，第三邊也是 6 m/s。','The triangle is equilateral, so the third side is also 6 m/s.'),
      q('質量 2 kg 的球以 6 m/s 等速率繞半徑 3 m 的圓。徑向合力是多少？','A 2 kg ball moves at 6 m/s around a circle of radius 3 m. Find the inward net force.',
        ['12 N','18 N','24 N','36 N'],2,
        '先算向心加速度，再乘以質量。','Find inward acceleration, then multiply by mass.',
        'a = 36/3 = 12 m/s²，故合力 24 N。','The inward acceleration is 12 m/s², giving 24 N.'),
      q('同一剛性轉盤上，甲離軸 6 cm、乙離軸 18 cm。甲、乙向心加速度大小比為何？','On a rigid disk, A and B are 6 cm and 18 cm from the axis. What is the ratio of their inward accelerations, A to B?',
        ['3 : 1','1 : 3','1 : 9','9 : 1'],1,
        '同盤共用角速度。','The two points share an angular velocity.',
        '由 a = rω² 得 6：18 = 1：3。','Using a = rω² gives 6 to 18, or 1 to 3.')
    ],
    '#sv-tension':[
      q('1 kg 繩球在半徑 2 m 的鉛直圓最低點速率為 12 m/s。取 g = 10 m/s²，繩張力是多少？','A 1 kg ball on a cord passes the bottom of a vertical circle of radius 2 m at 12 m/s. Use g = 10 m/s². Find the tension.',
        ['82 N','72 N','62 N','92 N'],0,
        '最低點朝上為正。','At the bottom, inward is up.',
        'F − 10 = 144/2 = 72，故 F = 82 N。','F − 10 = 72, so F = 82 N.'),
      q('1 kg 繩球在半徑 1 m 的鉛直圓最高點速率為 5 m/s。取 g = 10 m/s²，繩張力是多少？','A 1 kg ball on a cord passes the top of a vertical circle of radius 1 m at 5 m/s. Use g = 10 m/s². Find the tension.',
        ['10 N','25 N','35 N','15 N'],3,
        '最高點的重力也朝向圓心。','At the top, gravity also points toward the center.',
        'F + 10 = 25，故 F = 15 N。','Both forces point inward, giving F = 25 − 10 = 15 N.'),
      q('輕繩拴住 0.5 kg 小球，無阻力繞完鉛直圓。取 g = 10 m/s²，最低點張力比最高點大多少？','A 0.5 kg ball on a light cord completes a vertical loop without drag. Use g = 10 m/s². How much greater is bottom tension than top tension?',
        ['20 N','30 N','40 N','60 N'],1,
        '上下速率平方之差為 4gr。','The squared speeds differ by 4gr.',
        '張力差為 4mg + 2mg = 6mg = 30 N。','The difference is 4mg + 2mg = 6mg = 30 N.')
    ],
    '#sv-loop':[
      q('輕繩長 0.9 m，取 g = 10 m/s²。小球繞完鉛直圓時，在最高點的最低速率為何？','A light cord is 0.9 m long. Use g = 10 m/s². What is the minimum speed at the top for a full vertical loop?',
        ['2 m/s','3 m/s','6 m/s','9 m/s'],1,
        '臨界時最高點張力為零。','At the threshold the tension at the top is zero.',
        'v = √(gr) = √9 = 3 m/s。','Gravity alone supplies the inward acceleration, so v = √9 = 3 m/s.'),
      q('繩球由最低點出發，繩長 0.5 m，忽略阻力。取 g = 10 m/s²，要完成鉛直圓至少多快？','A ball starts at the bottom on a 0.5 m cord with no drag. Use g = 10 m/s². Find the minimum speed for one full vertical circle.',
        ['2 m/s','3 m/s','4 m/s','5 m/s'],3,
        '爬升後還要保留最高點的最低速率。','Allow for both the climb and the minimum speed at the top.',
        '最低初速為 √(5gr) = √25 = 5 m/s。','The minimum launch speed is √(5gr) = √25 = 5 m/s.'),
      q('從最低點出發時，速率平方為 3gr。第一次鬆繩時，球比最低點高多少？','The squared launch speed at the bottom is 3gr. How high above the bottom does the cord first go slack?',
        ['2r/3','5r/4','4r/3','5r/3'],2,
        '令張力為零，求出 cos θ。','Set the tension to zero and solve for cos θ.',
        '0 = 3 − 2 + 3 cos θ，所以 h = r(1 − cos θ) = 4r/3。','With cos θ = −1/3, the rise is r(1 − cos θ) = 4r/3.')
    ],
    '#tab4':[
      q('簡諧運動 y = 3 sin(πt)，y 用 m、t 用 s。經過 0.5 s 的速度為何？','For y = 3 sin(πt) in metres and seconds, what is the velocity at t = 0.5 s?',
        ['3 m/s','−3 m/s','0 m/s','6 m/s'],2,
        '先判斷是否到了轉折點。','Check whether this is a turning point.',
        '此時 y = 3 m，位於最高點，速度為零。','The spot reaches its upper extreme at 3 m, so velocity is zero.'),
      q('角頻率為 3 rad/s 的簡諧振子位於 y = −2 m。加速度是多少？','An oscillator with angular frequency 3 rad/s is at y = −2 m. Find its acceleration.',
        ['+18 m/s²','−18 m/s²','+6 m/s²','−6 m/s²'],0,
        '加速度方向與位移相反。','Acceleration opposes displacement.',
        'a = −ω²y = −9 × (−2) = +18 m/s²。','Use a = −ω²y = −9 × (−2) = +18 m/s².'),
      q('振幅 5 cm、角頻率 2 rad/s 的簡諧運動，在離平衡點 3 cm 處速率為何？','An oscillator has amplitude 5 cm and angular frequency 2 rad/s. Find the speed 3 cm from equilibrium.',
        ['4 cm/s','6 cm/s','7 cm/s','8 cm/s'],3,
        '把振幅和位移平方相減。','Subtract squared displacement from squared amplitude.',
        'v = 2√(25 − 9) = 8 cm/s。','The speed is 2√(25 − 9) = 8 cm/s.')
    ],
    '#sv-spring':[
      q('鉛直彈簧掛上 2 kg 後靜止，伸長 0.20 m。取 g = 10 m/s²，彈簧常數是多少？','A 2 kg load stretches a vertical spring by 0.20 m at rest. Use g = 10 m/s². Find the spring constant.',
        ['125 N/m','100 N/m','150 N/m','200 N/m'],1,
        '先寫出靜止時向上、向下兩力平衡。','Balance the two forces at rest.',
        'k = mg/d = 20/0.20 = 100 N/m。','At equilibrium k = mg/d = 100 N/m.'),
      q('理想水平彈簧的 k = 16 N/m，質量為 1 kg。週期約為多少？','A horizontal ideal spring has k = 16 N/m and carries 1 kg. Estimate the period.',
        ['1.57 s','0.79 s','3.14 s','6.28 s'],0,
        '先求角頻率，再將 2π 除以角頻率。','Divide 2π by the angular frequency.',
        'ω = 4 rad/s，故 T = 2π/4 ≈ 1.57 s。','The angular frequency is 4 rad/s, so T ≈ 1.57 s.'),
      q('取向下為正。鉛直彈簧的 k = 50 N/m，1 kg 砝碼在平衡點下方 0.10 m，放手瞬間加速度為何？','Down is positive. A 1 kg mass on a vertical spring with k = 50 N/m is released 0.10 m below equilibrium. Find its initial acceleration.',
        ['+5 m/s²','+2 m/s²','−5 m/s²','−2 m/s²'],2,
        '位移已從平衡點量起。','The displacement is already measured from equilibrium.',
        'a = −kx/m = −50 × 0.1 = −5 m/s²，指向上。','The acceleration is −kx/m = −5 m/s², directed upward.')
    ],
    '#sv-pendulum':[
      q('擺角為 30° 時，代入小角度近似所需的弧度值是多少？','Which radian value represents 30° when testing the small-angle approximation?',
        ['π/2','π/3','π/4','π/6'],3,
        '180° 等於 π 弧度。','180° equals π radians.',
        '30 × π/180 = π/6，與正弦值 0.5 已有差距。','30 × π/180 = π/6, which already differs from its sine of 0.5.'),
      q('同一地點，小角度單擺週期由 1.0 s 增至 1.5 s。新擺長是原來幾倍？','At the same location, a small-angle pendulum period increases from 1.0 to 1.5 s. Find the ratio of new to old length.',
        ['1.25','1.50','2.25','3.00'],2,
        '週期與擺長的平方根成正比。','Period is proportional to the square root of length.',
        '擺長比等於週期比的平方，故為 1.5² = 2.25。','Square the period ratio to obtain 1.5² = 2.25.'),
      q('小角度單擺擺長 0.98 m，取 g = 9.8 m/s²。從最右端靜止釋放，第一次通過最低點約需多久？','A 0.98 m small-angle pendulum is released from its right extreme. Use g = 9.8 m/s². How long until the first passage through the bottom?',
        ['0.50 s','0.99 s','1.49 s','1.99 s'],0,
        '從端點到平衡位置只需一個週期的幾分之幾？','What fraction of a cycle takes the bob from an extreme to equilibrium?',
        'T ≈ 2π√0.1 ≈ 1.99 s。取四分之一週期，約 0.50 s。','The period is about 1.99 s. One quarter is about 0.50 s.')
    ]
  });
})();
