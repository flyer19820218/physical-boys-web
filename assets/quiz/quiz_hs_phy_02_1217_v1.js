// Original problems. Use numerical values in SI units unless otherwise indicated.
(() => {
  const {P,Q,addStatic}=window.LessonQuiz;
  function q(zh,en,choices,index,hint,tip,solution,why) {
    return Q(P(zh,en),choices.map(s=>P(s,s)),index,P(solution,why),P(hint,tip));
  }
  addStatic('hs_phy_02',{
    '#tab1':[
      q('位置 x = t² + 2t（SI）。連接 t = 1 s 與 1.2 s 的兩點，割線斜率是多少？',
        'For x = t² + 2t in SI units, find the secant slope from 1 to 1.2 s.',
        ['4.2 m/s','4.0 m/s','3.8 m/s','4.4 m/s'],0,
        '先算兩個位置，再除以 0.2 s。','Find both positions and divide their difference by 0.2 s.',
        '兩個位置為 3 和 3.84 m，斜率為 0.84 ÷ 0.2 = 4.2 m/s。','The positions are 3 and 3.84 m. The slope is 0.84 ÷ 0.2 = 4.2 m/s.'),
      q('在第 3 秒附近，位置變化量為 Δx = 8h − 2h²（SI），h 是相對於第 3 秒的時間差。求第 3 秒的瞬時速度。',
        'Near 3 s the displacement from that instant is Δx = 8h − 2h² in SI units, where h is the time increment. Find the velocity at 3 s.',
        ['6 m/s','8 m/s','4 m/s','0 m/s'],1,
        '先約去 h，再讓 h 趨近 0。','Cancel h before taking the limit.',
        '平均速度為 8 − 2h。無論從哪一側逼近，極限都是 8 m/s。','The average velocity 8 − 2h approaches 8 m/s from either side.'),
      q('一輛車的位置 x = 12t − t²（SI）。哪一時刻的位置圖切線與通過 t = 1 s、5 s 兩點的割線平行？',
        'For x = 12t − t² in SI units, when is the tangent parallel to the secant from 1 s to 5 s?',
        ['1 s','2 s','4 s','3 s'],3,
        '切線與割線平行時，兩者斜率相等。','Equate the two slopes.',
        '割線斜率為 (35 − 11) ÷ 4 = 6 m/s。瞬時速度為 12 − 2t，解得 t = 3 s。','The secant slope is (35 − 11) ÷ 4 = 6 m/s. Set 12 − 2t = 6 to get t = 3 s.')
    ],
    '#tab2':[
      q('初速度 −3 m/s。前 2 秒加速度 +4 m/s²，接著 3 秒為 −2 m/s²。第 5 秒的速度為何？',
        'Start at −3 m/s. Acceleration is +4 m/s² for 2 s and −2 m/s² for 3 s. Find the velocity at 5 s.',
        ['−1 m/s','+2 m/s','+1 m/s','−3 m/s'],0,
        '加速度圖的帶號面積給出速度變化量。','The signed acceleration area gives a change in velocity.',
        '速度變化量為 8 − 6 = 2 m/s，加上初速度得 −1 m/s。','The change is 8 − 6 = 2 m/s. Adding the initial velocity gives −1 m/s.'),
      q('兩車的加速度隨時間完全相同。A 比 B 落後 15 m，初速度比 B 多 3 m/s。經過幾秒並排？',
        'A starts 15 m behind B with 3 m/s greater velocity. They share the same acceleration at all times. When do they meet?',
        ['3 s','4 s','5 s','6 s'],2,
        '相同的加速度會讓速度差如何變化？','What happens to the velocity difference?',
        '速度差維持 3 m/s。初始間距除以接近速率，15 ÷ 3 = 5 s。','The velocity difference stays at 3 m/s. Closing 15 m takes 5 s.'),
      q('從 x = −2 m、v = 0 出發。前 2 秒 a = 3 m/s²，再等速 2 秒，最後以 a = −3 m/s² 走 2 秒。終點座標是多少？',
        'Start at x = −2 m at rest. Accelerate at 3 m/s² for 2 s, coast for 2 s, then accelerate at −3 m/s² for 2 s. Find the final position.',
        ['20 m','24 m','26 m','22 m'],3,
        '把三段位移加到初位置。','Add the three displacements to the initial position.',
        '速度依序為 0、6、6、0 m/s。終點為 −2 + 6 + 12 + 6 = 22 m。','Velocities are 0, 6, 6 and 0 m/s. The final position is −2 + 6 + 12 + 6 = 22 m.')
    ],
    '#tab3':[
      q('物體沿正向等加速，速度由 2 增至 14 m/s。時間過半時速度是多少？',
        'Velocity increases uniformly from 2 to 14 m/s. Find the speed at half time.',
        ['6 m/s','8 m/s','10 m/s','12 m/s'],1,
        '時間中點對應速度直線的中點。','Use the midpoint of the straight velocity graph.',
        '(2 + 14) ÷ 2 = 8 m/s。','The arithmetic mean is (2 + 14) ÷ 2 = 8 m/s.'),
      q('同樣從 2 等加速至 14 m/s。走完一半路程時，速率是多少？',
        'For the same uniform increase from 2 to 14 m/s, find the speed halfway along the path.',
        ['8 m/s','9 m/s','10 m/s','12 m/s'],2,
        '位移與速度平方的改變量成正比。','The change in squared speed is proportional to displacement.',
        '速率平方為 (2² + 14²) ÷ 2 = 100，故速率是 10 m/s。','Squared speed is (2² + 14²) ÷ 2 = 100. Take the positive root.'),
      q('車輛以定加速度減速至停止。前半段時間走了全程的多少？',
        'A car slows uniformly to rest. What fraction of the distance does it cover in the first half of the time?',
        ['3/4','1/4','1/2','2/3'],0,
        '速度圖的後半段形成相似的小三角形。','The second half of the velocity graph forms a similar triangle.',
        '後半段三角形的底與高各減半，面積剩四分之一，所以前半段走了四分之三。','Half the base and half the height give one quarter of the area in the second half, leaving three quarters in the first.')
    ],
    '#tab4':[
      q('向右為正。列車相對地面以 −15 m/s 行駛，乘客相對列車以 +2 m/s 行走。乘客對地速度為何？',
        'Right is positive. A train moves at −15 m/s relative to ground. A passenger walks at +2 m/s relative to the train. Find the ground velocity of the passenger.',
        ['−17 m/s','+13 m/s','−13 m/s','+17 m/s'],2,
        '地面看乘客，要把列車的速度加回來。','Add the train velocity to the walking velocity.',
        '−15 + 2 = −13 m/s，乘客相對地面向左。','−15 + 2 = −13 m/s, to the left relative to the ground.'),
      q('A、B 兩車對地速度分別為 +18、−12 m/s。坐在 A 車上觀察 B，測得的速度為何？',
        'A and B have ground velocities of +18 and −12 m/s. What is the velocity of B seen from A?',
        ['+30 m/s','−30 m/s','+6 m/s','−6 m/s'],1,
        '從被觀察者速度減去觀察者速度。','Subtract the observer velocity from the object velocity.',
        'v(B/A) = −12 − 18 = −30 m/s。','v(B/A) = −12 − 18 = −30 m/s.'),
      q('月台看列車向右等速行駛。乘客在車內由靜止向右等加速，4 秒後相對列車的速度為 6 m/s。月台看乘客的加速度為何？',
        'A train travels at constant velocity. A passenger accelerates uniformly from rest relative to the train to 6 m/s rightward in 4 s. Find the acceleration seen from the platform.',
        ['0.0 m/s²','1.0 m/s²','2.0 m/s²','1.5 m/s²'],3,
        '列車前後的速度項會相消。','The train velocity cancels in the difference.',
        '列車等速，兩個座標系量到的加速度相同，6 ÷ 4 = 1.5 m/s²。','Both frames measure 6 ÷ 4 = 1.5 m/s² because the train has constant velocity.')
    ],
    '#tab5':[
      q('A、B 兩車的位置差為 s = 27 − 10t + t²（SI）。在 0 至 6 秒內，兩車最短距離是多少？',
        'The signed gap is s = 27 − 10t + t² in SI units. Find the minimum distance for 0 ≤ t ≤ 6 s.',
        ['0 m','1 m','2 m','3 m'],2,
        '配方後確認頂點是否落在時間區間內。','Complete the square and check the time interval.',
        's = (t − 5)² + 2。在第 5 秒取得最小值 2 m，全程 A 都在前方。','The expression (t − 5)² + 2 stays positive and reaches 2 m at 5 s.'),
      q('初始領先 D 公尺，位置差 s = D − 6t + t²（SI）。若在 0 至 6 秒內只有一次並排且當時同速，D 為何？',
        'The gap is s = D − 6t + t² in SI units. The cars meet once in 0 to 6 s and have equal velocities then. Find D.',
        ['9 m','6 m','12 m','18 m'],0,
        '相切時位置差的最小值為零。','For tangency the minimum signed gap is zero.',
        's = (t − 3)² + D − 9。令最小值為 0，得到 D = 9 m。','The minimum of (t − 3)² + D − 9 is D − 9. Set it to zero.'),
      q('A 車位置為 7 + 4t，B 車位置為 12t − t²（SI），只觀察 0 至 6 秒。兩車共並排幾次？',
        'Positions are 7 + 4t and 12t − t² in SI units. How many meetings occur from 0 through 6 s?',
        ['0','1','2','3'],1,
        '代數解還要符合觀察區間。','Check each root against the time interval.',
        '相等時 (t − 1)(t − 7) = 0。只有第 1 秒符合題意。','The roots are 1 and 7 s. Only the first is in the observation window.')
    ]
  });
})();
