/* 物12 電磁感應、電動機與發電機｜隨堂選擇題 */
(()=>{'use strict';
  const {P,Q,addStatic}=window.LessonQuiz;
  const q=(zh,en,oz,oe,hz,he,sz,se)=>Q(P(zh,en),oz.map((z,i)=>P(z,oe[i])),0,P(sz,se),P(hz,he));
  addStatic('hs_phy_27',{
    '#tab1':[
      q('長 0.20 m 的導線通有 3.0 A 電流，與 0.50 T 的磁場垂直。所受磁力是多少？','A 0.20 m wire carrying 3.0 A is at right angles to a 0.50 T field. What is the force on it?',
        ['0.30 N','0.75 N','3.0 N','7.5 N'],['0.30 N','0.75 N','3.0 N','7.5 N'],
        '垂直時 F ＝ ILB。','At right angles F = ILB.',
        'F ＝ 3.0 × 0.20 × 0.50 ＝ 0.30 N。','F = 3.0 × 0.20 × 0.50 = 0.30 N.'),
      q('通電導線放在磁場中卻完全不受力，最可能的原因是什麼？','A live wire in a magnetic field feels no force at all. What is the likeliest reason?',
        ['導線和磁場方向互相平行','導線和磁場方向互相垂直','導線中的電流方向相反了','導線的材料是銅而不是鐵'],
        ['The wire runs along the field direction','The wire is at right angles to the field','The current in the wire is now reversed','The wire is made of copper, not of iron'],
        'F ＝ ILB sin θ，什麼時候是 0？','F = ILB sin θ. When is it zero?',
        '平行時 θ ＝ 0°，sin θ ＝ 0。電流反向只會讓力反向。','Parallel means θ = 0° and sin θ = 0. Reversing the current only reverses the force.'),
      q('兩條平行長導線通有方向相反的電流，兩導線之間的作用是什麼？','Two long parallel wires carry currents in opposite directions. What do they do to each other?',
        ['互相排斥','互相吸引','沒有作用力','一起向上移'],['They repel','They attract','No force acts','Both move up'],
        '同向和反向的結果相反。','Same and opposite directions give opposite results.',
        '反向電流互相排斥，同向電流互相吸引。','Opposite currents repel; parallel currents attract.')
    ],
    '#tab2':[
      q('磁鐵靜止放在線圈正中央。下列敘述何者正確？','A magnet rests at the centre of a coil. Which is correct?',
        ['磁通量很大，但沒有感應電流','磁通量很大，所以感應電流很大','磁通量是零，所以沒有感應電流','磁通量是零，但仍有感應電流'],
        ['The flux is large but no current is induced','The flux is large, so the current is large too','The flux is zero, so no current can be induced','The flux is zero but a current still flows'],
        '感應電流看磁通量「有沒有變」。','Induced current depends on whether the flux changes.',
        '磁通量最大但沒有改變，感應電流是 0。','The flux is at its maximum but not changing, so there is no current.'),
      q('磁鐵以 N 極朝向線圈靠近，線圈面對磁鐵的那一側會表現得像什麼？','A magnet approaches a coil, N pole first. How does the face of the coil toward it behave?',
        ['像 N 極，把磁鐵推開','像 S 極，把磁鐵吸入','像 N 極，把磁鐵吸入','像 S 極，把磁鐵推開'],
        ['Like an N pole, pushing it away','Like an S pole, pulling it in','Like an N pole, pulling it in','Like an S pole, pushing it away'],
        '冷次定律：反抗靠近。','Lenz\'s law opposes the approach.',
        '要反抗靠近，面對面的必須是同名極 N。','To oppose the approach the facing pole must also be N.'),
      q('面積 0.020 m² 的線圈面和 0.50 T 的磁場垂直，通過的磁通量是多少？','A coil of area 0.020 m² faces a 0.50 T field squarely. What is the flux through it?',
        ['0.010 Wb','0.025 Wb','0.040 Wb','25 Wb'],['0.010 Wb','0.025 Wb','0.040 Wb','25 Wb'],
        'θ 是磁場和法線的夾角。','θ is between the field and the normal.',
        'θ ＝ 0°，Φ ＝ BA ＝ 0.50 × 0.020 ＝ 0.010 Wb。','θ = 0°, so Φ = BA = 0.50 × 0.020 = 0.010 Wb.')
    ],
    '#tab3':[
      q('200 匝線圈中每匝的磁通量在 0.10 s 內改變 0.0030 Wb，平均感應電壓是多少？','In a 200-turn coil the flux through each turn changes by 0.0030 Wb in 0.10 s. What is the average emf?',
        ['6.0 V','0.60 V','0.030 V','60 V'],['6.0 V','0.60 V','0.030 V','60 V'],
        'ε ＝ N ΔΦ / Δt。','ε = N ΔΦ / Δt.',
        'ε ＝ 200 × 0.0030 ÷ 0.10 ＝ 6.0 V。','ε = 200 × 0.0030 ÷ 0.10 = 6.0 V.'),
      q('同一磁鐵用較快的速度穿過同一線圈，電壓－時間圖會怎樣改變？','The same magnet passes the same coil faster. How does the voltage–time graph change?',
        ['波峰變高，寬度變窄','波峰變高，寬度變寬','波峰不變，寬度變窄','波峰變低，寬度變寬'],
        ['Taller peaks, narrower pulse','Taller peaks but wider pulse','Same peaks but narrower pulse','Lower peaks and wider pulse'],
        '磁通量總改變量沒變，時間變短。','The total flux change is the same but the time is shorter.',
        '變化率變大，波峰變高；通過時間變短，圖形變窄。','A faster rate of change raises the peak, and the shorter time narrows the pulse.'),
      q('磁鐵穿過線圈時，電壓－時間圖為什麼先正後負（或先負後正）？','Why does the voltage swing one way and then the other as a magnet passes through a coil?',
        ['磁通量先增加後減少','磁鐵的速度先快後慢','線圈電阻先大後小','磁極在中途互相交換'],
        ['The flux first rises and then falls','The magnet speeds up and then slows','The coil resistance grows then shrinks','The poles swap over half way through'],
        '進入和離開時，磁通量怎麼變？','What does the flux do on the way in and on the way out?',
        '進入時磁通量增加，離開時減少，感應電壓方向相反。','The flux rises going in and falls going out, so the emf reverses.')
    ],
    '#tab4':[
      q('磁場 0.50 T，長 0.40 m 的金屬棒以 3.0 m/s 垂直切割磁力線，感應電壓是多少？','A 0.40 m bar cuts a 0.50 T field squarely at 3.0 m/s. What emf is induced?',
        ['0.60 V','0.20 V','1.5 V','6.0 V'],['0.60 V','0.20 V','1.5 V','6.0 V'],
        'ε ＝ BLv。','ε = BLv.',
        'ε ＝ 0.50 × 0.40 × 3.0 ＝ 0.60 V。','ε = 0.50 × 0.40 × 3.0 = 0.60 V.'),
      q('金屬棒沿光滑斜軌由靜止下滑，磁場垂直斜面，迴路有電阻。速率和加速度如何變化？','A bar slides from rest down smooth tilted rails, with the field at right angles to the slope and resistance in the loop. What happens?',
        ['速率漸增，加速度漸減到零','速率漸增，加速度保持固定','速率漸增，加速度漸漸變大','速率漸減，加速度漸減到零'],
        ['Speed rises; acceleration falls toward zero','Speed rises; acceleration stays the same','Speed rises; acceleration keeps on growing','Speed falls; acceleration falls toward zero'],
        '磁力和速率成正比。','The magnetic force is proportional to speed.',
        '越快磁力越大，合力越小，最後趨近終端速度。','The faster it goes the larger the drag and the smaller the net force, until it approaches terminal speed.'),
      q('上題中若只把迴路電阻加倍，終端速度變為原來的幾倍？','In the situation above, only the loop resistance is doubled. The terminal speed becomes how many times as large?',
        ['2 倍','4 倍','1/2 倍','1/4 倍'],['2 times','4 times','1/2 times','1/4 times'],
        'mg sin θ ＝ B²L²v/R。','mg sin θ = B²L²v/R.',
        'v ＝ mgR sin θ/(B²L²)，和 R 成正比。','v = mgR sin θ/(B²L²), proportional to R.')
    ],
    '#tab5':[
      q('直流電動機中換向器的作用是什麼？','What does the commutator do in a DC motor?',
        ['每半圈讓線圈電流反向','每半圈讓線圈轉向相反','讓線圈電流大小固定','讓磁場方向每圈反向'],
        ['Reverses the current each half turn','Reverses the rotation each half turn','Keeps the current at one fixed size','Reverses the field once every turn'],
        '要一直往同一方向轉，什麼必須改變？','To keep turning one way, what has to change?',
        '電流每半圈反向，力矩方向才能保持相同。','Reversing the current each half turn keeps the torque the same way.'),
      q('交流發電機的線圈轉到哪個位置時，感應電壓最大？','At what position of its coil does an AC generator give the greatest emf?',
        ['線圈面和磁場平行時','線圈面和磁場垂直時','通過線圈的磁通量最大時','線圈剛好停止轉動時'],
        ['Coil plane parallel to the field','Coil plane at right angles to the field','When the flux through it is greatest','At the instant it stops turning'],
        '看磁通量的變化率，不是大小。','Look at the rate of change of flux, not its size.',
        '線圈面平行磁場時磁通量是 0，但變化最快。','With the plane along the field the flux is zero but changing fastest.'),
      q('用手轉動一個小型直流馬達，兩端接燈泡，燈泡發亮。此時能量如何轉換？','A small DC motor is turned by hand with a lamp across its terminals, and the lamp lights. What is the energy change?',
        ['力學能轉成電能','電能轉成力學能','光能轉成電能','磁能憑空轉成電能'],
        ['Mechanical into electrical','Electrical into mechanical','Light energy into electrical','Magnetism into electrical'],
        '是誰在提供能量？','What is supplying the energy?',
        '手做的功經由電磁感應變成電能，馬達在當發電機。','The work done by your hand becomes electrical energy: the motor acts as a generator.')
    ]
  });
})();
