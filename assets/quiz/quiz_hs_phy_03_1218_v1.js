// Original numerical exercises. All projectiles are point masses in a uniform gravitational field.
(() => {
  'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  function q(zh,en,choices,index,hint,tip,solution,why) {
    return Q(P(zh,en),choices.map(s=>P(s,s)),index,P(solution,why),P(hint,tip));
  }
  addStatic('hs_phy_03',{
    '#tab1':[
      q('向右為正 x，向上為正 y。球速 12 m/s，從正 y 軸向右偏 30°。水平分量為何？',
        'Right is +x and up is +y. A ball moves at 12 m/s, 30° to the right of +y. Find its x component.',
        ['3 m/s','6 m/s','9 m/s','12 m/s'],1,
        '水平邊是這個角的對邊。','The horizontal side is opposite the given angle.',
        'vₓ = 12 sin 30° = 6 m/s。','The horizontal component is 12 sin 30° = 6 m/s.'),
      q('速度從正 x 軸逆時針轉 120°，速率為 8 m/s。求 (vₓ, vᵧ)，單位為 m/s。',
        'Velocity is 120° counterclockwise from +x at 8 m/s. Find (vₓ, vᵧ) in m/s.',
        ['(+4, +4√3)','(−4, −4√3)','(−4, +4√3)','(+4, −4√3)'],2,
        '在第二象限，哪個分量為負？','Which component is negative in quadrant II?',
        'cos 120° = −1/2，sin 120° = √3/2，乘上 8 得 (−4, 4√3)。','Multiply (−1/2, √3/2) by 8 to get (−4, 4√3).'),
      q('速率為 13 m/s，水平分量為 −5 m/s，物體正在下降。取向上為正，求鉛直分量。',
        'Speed is 13 m/s. The x component is −5 m/s and the object is descending. With up positive, find the y component.',
        ['−12 m/s','+12 m/s','−18 m/s','+18 m/s'],0,
        '先用平方和求大小，再決定正負。','Use the sum of squares, then assign the sign.',
        'vᵧ² = 13² − 5² = 144，向下取負根，得 −12 m/s。','The square is 169 − 25 = 144. Descent gives the negative root, −12 m/s.')
    ],
    '#tab2':[
      q('質點在 2 秒內由 (1, 5) m 移至 (7, −3) m，平均速度為何？單位為 m/s。',
        'A particle goes from (1, 5) m to (7, −3) m in 2 s. Find its average velocity in m/s.',
        ['(+6, −8)','(−3, +4)','(+4, +1)','(+3, −4)'],3,
        '終點減起點，再除以時間。','Subtract the initial position from the final one, then divide by time.',
        '位移是 (6, −8) m，除以 2 s 得 (3, −4) m/s。','Divide (6, −8) m by 2 s to get (3, −4) m/s.'),
      q('位置 r(t) = (3t, t²)（SI）。求 t = 2 s 時的瞬時速率。',
        'For r(t) = (3t, t²) in SI units, find the instantaneous speed at 2 s.',
        ['4 m/s','5 m/s','6 m/s','7 m/s'],1,
        '先分別求兩個方向的瞬時速度。','Find each instantaneous component first.',
        'v = (3, 2t)，代入得 (3, 4) m/s，速率為 √(9 + 16) = 5 m/s。','At 2 s, v = (3, 2t) gives (3, 4) m/s. Its magnitude is 5 m/s.'),
      q('物體先向東走 6 m，再向北走 8 m，共花 5 s。平均速率減去平均速度大小是多少？',
        'An object travels 6 m east and 8 m north in 5 s. Subtract the magnitude of average velocity from average speed.',
        ['0.4 m/s','0.6 m/s','0.8 m/s','1.0 m/s'],2,
        '分別計算路程與位移大小。','Compare path length and displacement magnitude.',
        '路程為 14 m，位移大小為 10 m，差為 (14 − 10)/5 = 0.8 m/s。','The path is 14 m and the displacement magnitude is 10 m. Divide the 4 m difference by 5 s.')
    ],
    '#tab3':[
      q('球從 45 m 高處以 12 m/s 水平拋出。忽略空氣阻力，取 g = 10 m/s²。水平射程多少？',
        'A ball leaves a 45 m ledge horizontally at 12 m/s. Ignore drag and take g = 10 m/s². Find its range.',
        ['36 m','45 m','54 m','60 m'],0,
        '先由高度決定飛行時間。','Use the drop to find flight time.',
        '45 = 5T²，得 T = 3 s，因此 R = 12 × 3 = 36 m。','Solve 45 = 5T² for T = 3 s. The range is 12 × 3 = 36 m.'),
      q('球水平飛出 8 m 時已下降 5 m。忽略空氣阻力，取 g = 10 m/s²，水平初速是多少？',
        'A horizontal shot drops 5 m while advancing 8 m. Ignore drag and take g = 10 m/s². Find its launch speed.',
        ['4 m/s','5 m/s','6 m/s','8 m/s'],3,
        '注意 5 m 是下降量。','Use 5 m as the vertical drop.',
        '由 5 = 5t² 得 t = 1 s，故 u = 8 ÷ 1 = 8 m/s。','The drop gives 5 = 5t², hence t = 1 s and u = 8 m/s.'),
      q('球從 20 m 高處以 15 m/s 水平拋出。忽略空氣阻力，取 g = 10 m/s²。落地前一瞬間的速率為何？',
        'Launch a ball horizontally at 15 m/s from 20 m up. Ignore drag and take g = 10 m/s². Find the speed just before impact.',
        ['15 m/s','20 m/s','25 m/s','35 m/s'],2,
        '先找落地時的鉛直速度，再合成。','Combine the horizontal and vertical velocities at impact.',
        '經過 2 s，鉛直分量為 −20 m/s。速率為 √(15² + 20²) = 25 m/s。','After 2 s the vertical component is −20 m/s. The magnitude is √(15² + 20²) = 25 m/s.')
    ],
    '#tab4':[
      q('球以 (12, 16) m/s 斜向上拋。忽略空氣阻力，取 g = 10 m/s²。最高點的速率是多少？',
        'Launch velocity is (12, 16) m/s with y up. Ignore drag and take g = 10 m/s². Find the speed at the peak.',
        ['12 m/s','16 m/s','20 m/s','28 m/s'],0,
        '哪一個速度分量恆定？','Which component stays constant?',
        '到頂時 vᵧ = 0，水平分量仍為 12 m/s。','At the peak the vertical component vanishes and the horizontal component remains 12 m/s.'),
      q('球以 20 m/s、仰角 30° 飛出並回到同一高度。忽略空氣阻力，取 g = 10 m/s²。射程為何？',
        'A ball launches at 20 m/s and 30° and lands at launch height. Ignore drag and take g = 10 m/s². Find the range.',
        ['10√3 m','20√3 m','30√3 m','40√3 m'],1,
        '兩倍角是 60°。','The double angle is 60°.',
        'R = 20² sin 60° ÷ 10 = 20√3 m。','The range is 400 sin 60° divided by 10, giving 20√3 m.'),
      q('出手速度為 (8, 10) m/s，向上為正。忽略空氣阻力，取 g = 10 m/s²。球前進 12 m 時，比出手點高多少？',
        'Launch velocity is (8, 10) m/s with y up. Ignore drag and take g = 10 m/s². How far above release is the ball after moving 12 m horizontally?',
        ['1.25 m','2.50 m','5.00 m','3.75 m'],3,
        '先用水平速度算到達時刻。','Use the horizontal speed to find the time.',
        't = 12/8 = 1.5 s。鉛直位移為 10 × 1.5 − 5 × 1.5² = 3.75 m。','At t = 12/8 = 1.5 s the rise is 15 − 5 × 1.5² = 3.75 m.')
    ],
    '#tab5':[
      q('河寬 80 m，流速 3 m/s，船對水速率為 4 m/s。選擇最快過河的航向，順流漂移多少？',
        'An 80 m river flows at 3 m/s. The boat makes 4 m/s through the water. Find downstream drift for the fastest crossing.',
        ['40 m','60 m','80 m','90 m'],1,
        '船頭對準正對岸，先求時間。','Point straight across and find the crossing time.',
        '過河需 80/4 = 20 s，漂移 3 × 20 = 60 m。','Crossing takes 80/4 = 20 s. The current carries the boat 60 m.'),
      q('河寬 120 m，流速 5 m/s，船對水速率為 13 m/s。船保持固定方向直達正對岸，需要多久？',
        'A river is 120 m wide and flows at 5 m/s. The boat makes 13 m/s through the water. How long does a direct crossing take?',
        ['10 s','12 s','15 s','24 s'],0,
        '分配 5 m/s 的上游分量抵消水流。','Allocate a 5 m/s upstream component.',
        '過河分量為 √(13² − 5²) = 12 m/s，時間為 120/12 = 10 s。','The cross-stream component is √(13² − 5²) = 12 m/s. Divide 120 by 12 to get 10 s.'),
      q('以東、北為正 x、正 y。甲對地速度 (6, 2) m/s，乙對地速度 (2, 5) m/s。從乙看甲，速率為何？',
        'East and north are +x and +y. Ground velocities are (6, 2) m/s for A and (2, 5) m/s for B. How fast does A move relative to B?',
        ['3 m/s','4 m/s','5 m/s','7 m/s'],2,
        '先作向量相減，再取大小。','Subtract the velocity vectors before finding the magnitude.',
        '甲對乙為 (6 − 2, 2 − 5) = (4, −3) m/s，大小為 5 m/s。','Subtract B from A to get (4, −3) m/s. Its magnitude is 5 m/s.')
    ]
  });
})();
